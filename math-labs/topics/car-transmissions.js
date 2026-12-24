'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, G = 9.80665, clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * Differential: the two half-shaft speeds average to the carrier speed, wL + wR = 2 wc, and an open differential
   * sends equal torque to each side. In a turn of radius R (to the centre of the axle) with track t the wheels
   * need wc (1 -/+ t / 2R).
   * Car: 1300 kg, wheel radius 0.31 m, CdA 0.65 m^2, rolling coefficient 0.012, front-drive traction limit.
   * Engine torque 200 - 60 ((rpm - 4000) / 3000)^2 N m between 1000 and 6500 rpm.
   * Stepped box: ratios GEARS with a final drive; a shift takes a time during which a manual sends no torque and a
   * dual-clutch box keeps sending it. CVT: belt on two cone pulleys, centre distance C, fixed belt length.
   */
  const TRACK = 1.5, RW = 0.31, MASS = 1300, CDA = 0.65, CRR = 0.012, RHOA = 1.2, GEARS = [3.45, 1.94, 1.29, 0.97, 0.8], RED = 6500, IDLE = 1000, FLIM = 0.9 * MASS * G * 0.6;
  const wheelSpeeds = (wc, R, t = TRACK) => ({ inner: wc * (1 - t / (2 * R)), outer: wc * (1 + t / (2 * R)) });
  const spiderSpin = (wOuter, wInner, nSide = 16, nSpider = 10) => ((wOuter - wInner) / 2) * (nSide / nSpider);
  const openTorque = (Tin, gripLow, gripHigh) => { const each = Math.min(Tin / 2, gripLow, gripHigh); return { each, total: 2 * each }; };
  const torque = (rpm) => 200 - 60 * ((clamp(rpm, IDLE, RED) - 4000) / 3000) ** 2;
  const power = (rpm) => (torque(rpm) * rpm * TAU) / 60;                                              // W
  const peakPowerRpm = (() => { let b = 0, at = 0; for (let r = 1000; r <= 6500; r += 10) if (power(r) > b) { b = power(r); at = r; } return at; })();
  const speedAt = (rpm, g, fd) => ((rpm * TAU) / 60 / (g * fd)) * RW;                                 // m/s
  const rpmAt = (v, g, fd) => ((v / RW) * g * fd * 60) / TAU;
  const force = (rpm, g, fd, eta = 0.95) => (torque(rpm) * g * fd * eta) / RW;
  const resist = (v) => CRR * MASS * G + 0.5 * RHOA * CDA * v * v;
  function accel(mode, fd = 3.9, ts = 0.5, vEnd = 100 / 3.6, dt = 0.005) { let v = 0, t = 0, gi = 0, hold = 0; const tr = [[0, 0]]; const pk = peakPowerRpm;
    while (v < vEnd && t < 60) { let F;
      if (mode === 'cvt') { const need = (pk * TAU) / 60 * RW / Math.max(v, 0.1) / 5.2, i = clamp(need, 0.4, 2.5), rpm = clamp(rpmAt(v, i, 5.2), 2500, RED); F = Math.min(FLIM, (torque(rpm) * i * 5.2 * 0.88) / RW); }
      else { let rpm = rpmAt(v, GEARS[gi], fd); if (rpm >= RED && gi < GEARS.length - 1) { gi++; hold = ts; rpm = rpmAt(v, GEARS[gi], fd); } F = Math.min(FLIM, force(Math.max(rpm, 2500), GEARS[gi], fd)); if (hold > 0) { hold -= dt; if (mode === 'manual') F = 0; } }
      v += ((F - resist(v)) / MASS) * dt; t += dt; if (Math.round(t / dt) % 10 === 0) tr.push([t, v * 3.6]); }
    return { t, tr }; }
  function topSpeed(fd) { let best = 0; for (const g of GEARS) for (let rpm = 2000; rpm <= RED; rpm += 20) { const v = speedAt(rpm, g, fd); if (force(rpm, g, fd) >= resist(v) && v > best) best = v; } return best; }
  const CC = 0.16;
  const beltLen = (r1, r2, C = CC) => 2 * C + PI * (r1 + r2) + (r2 - r1) ** 2 / C;
  const BELT = beltLen(0.052, 0.052);
  function pulleys(ratio) { let a = 0.01, b = 0.1; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (beltLen(m, m * ratio) < BELT) a = m; else b = m; } const r1 = (a + b) / 2; return { r1, r2: r1 * ratio }; }
  const M = { TRACK, RW, MASS, GEARS, RED, FLIM, wheelSpeeds, spiderSpin, openTorque, torque, power, peakPowerRpm, speedAt, rpmAt, force, resist, accel, topSpeed, beltLen, BELT, pulleys, CC };
  (window.LabModels = window.LabModels || {})['car-transmissions'] = M;

  /* ================= 1. the differential (3D) ================= */
  /* ---------------- solids ----------------
   * A small modeler for machined, cast and pressed parts. Every solid is a triangle list whose normals are smoothed only
   * across edges flatter than a crease angle, so a turned face stays round and a machined edge stays an edge. Solids that
   * share a material and move together are merged into one mesh. */
  const solids = (S) => {
    const TH = S.THREE, V2 = (p) => new TH.Vector2(p[0], p[1]), V3 = (p) => new TH.Vector3(p[0], p[1], p[2]);
    const fromTri = (pos) => { const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.BufferAttribute(new Float32Array(pos), 3)); return g; };
    const crease = (geo, deg = 32) => {
      const g = geo.index ? geo.toNonIndexed() : geo, P = g.attributes.position.array, n = P.length / 3, fn = new Float32Array(n), un = new Float32Array(n), N = new Float32Array(3 * n), next = new Int32Array(n).fill(-1), head = new Map(), c0 = Math.cos((deg * Math.PI) / 180), key = new Int32Array(n);
      for (let t = 0; t < n / 3; t++) { const a = 9 * t, ux = P[a + 3] - P[a], uy = P[a + 4] - P[a + 1], uz = P[a + 5] - P[a + 2], vx = P[a + 6] - P[a], vy = P[a + 7] - P[a + 1], vz = P[a + 8] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1; fn[3 * t] = x; fn[3 * t + 1] = y; fn[3 * t + 2] = z; un[3 * t] = x / l; un[3 * t + 1] = y / l; un[3 * t + 2] = z / l; }
      for (let i = 0; i < n; i++) { const k = (Math.round(P[3 * i] * 5000) * 73856093) ^ (Math.round(P[3 * i + 1] * 5000) * 19349663) ^ (Math.round(P[3 * i + 2] * 5000) * 83492791); key[i] = k; const h = head.get(k); if (h !== undefined) next[i] = h; head.set(k, i); }
      for (let i = 0; i < n; i++) { const t = 3 * ((i / 3) | 0); let x = 0, y = 0, z = 0; for (let j = head.get(key[i]); j >= 0; j = next[j]) { const s = 3 * ((j / 3) | 0); if (un[s] * un[t] + un[s + 1] * un[t + 1] + un[s + 2] * un[t + 2] < c0 || Math.abs(P[3 * j] - P[3 * i]) + Math.abs(P[3 * j + 1] - P[3 * i + 1]) + Math.abs(P[3 * j + 2] - P[3 * i + 2]) > 1e-3) continue; x += fn[s]; y += fn[s + 1]; z += fn[s + 2]; } const l = Math.hypot(x, y, z); if (l > 1e-12) { N[3 * i] = x / l; N[3 * i + 1] = y / l; N[3 * i + 2] = z / l; } else { N[3 * i] = un[t]; N[3 * i + 1] = un[t + 1]; N[3 * i + 2] = un[t + 2]; } }
      const out = new TH.BufferGeometry(); out.setAttribute('position', new TH.BufferAttribute(P, 3)); out.setAttribute('normal', new TH.BufferAttribute(N, 3)); return out;
    };
    const quad = (o, a, b, c, d) => { o.push(...a, ...b, ...c, ...a, ...c, ...d); };
    // rings of equal length joined in turn; o.caps closes the ends, o.open leaves each ring open
    const loft = (rings, o = {}) => { const out = [], m = rings[0].length, w = o.open ? m - 1 : m; for (let i = 0; i + 1 < rings.length; i++) for (let j = 0; j < w; j++) { const k = (j + 1) % m; quad(out, rings[i][j], rings[i + 1][j], rings[i + 1][k], rings[i][k]); } if (o.caps) for (const [r, f] of [[rings[0], 0], [rings[rings.length - 1], 1]]) { const c = [0, 1, 2].map((q) => r.reduce((s, p) => s + p[q], 0) / m); for (let j = 0; j < m; j++) { const a = r[j], b = r[(j + 1) % m]; out.push(...c, ...(f ? a : b), ...(f ? b : a)); } } return crease(fromTri(out), o.crease); };
    // a profile [[x, r], ...] turned about the x axis from a0 to a1, angle 0 along +z and rising toward +y
    const turn = (prof, o = {}) => { const a0 = o.a0 ?? 0, a1 = o.a1 ?? 2 * Math.PI, k = o.seg ?? 64, out = [], at = (p, j) => { const a = a0 + ((a1 - a0) * (j % (a1 - a0 > 6.283 ? k : k + 1))) / k; return [p[0], p[1] * Math.sin(a), p[1] * Math.cos(a)]; }; for (let i = 0; i + 1 < prof.length; i++) for (let j = 0; j < k; j++) { const a = at(prof[i], j), b = at(prof[i + 1], j), c = at(prof[i + 1], j + 1), d = at(prof[i], j + 1); if (prof[i + 1][1] > 1e-7) out.push(...a, ...b, ...c); if (prof[i][1] > 1e-7) out.push(...a, ...c, ...d); } return crease(fromTri(out), o.crease); };
    // the flat face a cut leaves on a turned part: the closed profile laid in the half plane at angle a
    const face = (prof, a) => { const v = prof.map(V2), out = []; for (const [i, j, k] of TH.ShapeUtils.triangulateShape(v, [])) for (const q of [i, j, k]) out.push(prof[q][0], prof[q][1] * Math.sin(a), prof[q][1] * Math.cos(a)); return crease(fromTri(out)); };
    const round = (pts, r) => { const n = pts.length, sh = new TH.Shape(); pts.forEach((p, i) => { const a = V2(pts[(i + n - 1) % n]), b = V2(p), c = V2(pts[(i + 1) % n]), q = Math.min(p[2] ?? r, 0.49 * a.distanceTo(b), 0.49 * b.distanceTo(c)), s = b.clone().add(a.sub(b).setLength(q)), e = b.clone().add(c.sub(b).setLength(q)); if (i) sh.lineTo(s.x, s.y); else sh.moveTo(s.x, s.y); if (q > 1e-5) sh.quadraticCurveTo(b.x, b.y, e.x, e.y); }); sh.closePath(); return sh; };
    // a flat outline (list of points, corner radius r, or a Shape) pushed to thickness d along z, centered, with beveled edges
    const plate = (pts, d, o = {}) => { const sh = Array.isArray(pts) ? round(pts, o.r ?? 0) : pts, b = o.bevel ?? 0.02; (o.holes || []).forEach((h) => { if (h.length === 3 && !Array.isArray(h[0])) { const p = new TH.Path(); p.absarc(h[0], h[1], h[2], 0, 2 * Math.PI, true); sh.holes.push(p); } else sh.holes.push(round(h, o.hr ?? 0.1)); }); return crease(new TH.ExtrudeGeometry(sh, { depth: Math.max(1e-4, d - 2 * b), bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: o.bs ?? 2, curveSegments: o.cs ?? 10 }).translate(0, 0, -d / 2 + b), o.crease ?? 38); };
    const block = (w, d, h, r = 0.06, b = 0.03) => plate([[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]], h, { r, bevel: b });
    // a bar or hose through points; r is a number, or a function of the fraction along it that may give two half-widths; o.p > 2 squares the section off
    const bar = (pts, r, o = {}) => { const c = new TH.CatmullRomCurve3(pts.map(V3), !!o.closed, 'centripetal'), n = o.n ?? pts.length * 10, m = o.k ?? 16, F = c.computeFrenetFrames(n, !!o.closed), R = typeof r === 'function' ? r : () => r, e = 2 / (o.p ?? 2), pw = (t) => Math.sign(t) * Math.abs(t) ** e, rings = []; for (let i = 0; i <= n; i++) { const p = c.getPointAt(i / n), q = R(i / n), ry = q[1] ?? q, rx = q[0] ?? q; rings.push(Array.from({ length: m }, (_, j) => { const a = (2 * Math.PI * (j + 0.5)) / m, x = rx * pw(Math.cos(a)), y = ry * pw(Math.sin(a)); return [p.x + x * F.normals[i].x + y * F.binormals[i].x, p.y + x * F.normals[i].y + y * F.binormals[i].y, p.z + x * F.normals[i].z + y * F.binormals[i].z]; })); } return loft(rings, { caps: !o.closed, crease: o.crease ?? 50 }); };
    const hex = (r, h, o = {}) => { const a = turn([[0, 0], [0, r * 1.18], [h * 0.12, r * 1.18], [h * 0.12, r]], { seg: 28, crease: 20 }), b = turn([[h * 0.12, r], [h * 0.86, r], [h, r * 0.84], [h, 0]], { seg: 6, crease: 20 }); return merge(o.stud ? [a, b, turn([[h, r * 0.5], [h + o.stud, r * 0.5], [h + o.stud + 0.03, r * 0.42], [h + o.stud + 0.03, 0]], { seg: 18, crease: 20 })] : [a, b]); };
    // moved copy: p position, r Euler angles (applied x, then y, then z), s scale, or m a Matrix4
    const at = (g, o = {}) => { const M = o.m ? o.m.clone() : new TH.Matrix4().compose(V3(o.p ?? [0, 0, 0]), new TH.Quaternion().setFromEuler(new TH.Euler(...(o.r ?? [0, 0, 0]), 'ZYX')), typeof o.s === 'number' ? new TH.Vector3(o.s, o.s, o.s) : V3(o.s ?? [1, 1, 1])); const h = g.clone().applyMatrix4(M); if (M.determinant() < 0) for (const q of [h.attributes.position.array, h.attributes.normal.array]) for (let i = 0; i < q.length; i += 9) for (let k = 0; k < 3; k++) { const t = q[i + 3 + k]; q[i + 3 + k] = q[i + 6 + k]; q[i + 6 + k] = t; } return h; };
    // the frame whose x axis runs from a toward b (z axis kept as near `up` as it can be), as a Matrix4
    const along = (a, b, up = [0, 0, 1]) => { const x = V3(b).sub(V3(a)).normalize(), z = V3(up); z.addScaledVector(x, -z.dot(x)); if (z.lengthSq() < 1e-9) z.set(0, 1, 0).addScaledVector(x, -x.y); z.normalize(); return new TH.Matrix4().makeBasis(x, z.clone().cross(x), z).setPosition(V3(a)); };
    const merge = (list) => { const l = list.flat(9).filter(Boolean), n = l.reduce((s, g) => s + g.attributes.position.count, 0), P = new Float32Array(3 * n), N = new Float32Array(3 * n); let k = 0; for (const g of l) { P.set(g.attributes.position.array, k); N.set(g.attributes.normal.array, k); k += g.attributes.position.array.length; } const out = new TH.BufferGeometry(); out.setAttribute('position', new TH.BufferAttribute(P, 3)); out.setAttribute('normal', new TH.BufferAttribute(N, 3)); return out; };
    const mesh = (list, mat, parent, o = {}) => { const m = new TH.Mesh(Array.isArray(list) ? merge(list) : list, mat); m.castShadow = o.cast ?? true; m.receiveShadow = o.receive ?? true; parent?.add(m); return m; };
    const spin = (k, f) => Array.from({ length: k }, (_, i) => f((2 * Math.PI * i) / k, i));
    // points on the picture plane of a view: u and v run from the target, in units of half the frame's height
    const plane = (cam, tgt, fov) => { const d = V3(tgt).sub(V3(cam)), r = d.clone().cross(new TH.Vector3(0, 0, 1)).normalize(), u = r.clone().cross(d).normalize(), h = d.length() * Math.tan((fov * Math.PI) / 360); return (a, b) => V3(tgt).addScaledVector(r, a * h).addScaledVector(u, b * h).toArray(); };
    return { plane, crease, loft, turn, face, round, plate, block, bar, hex, at, along, merge, mesh, spin, fromTri, V3 };
  };
  /* Bevel gears with their apex at the origin and the axis along +x. A tooth is an involute tooth of the equivalent spur
   * gear on the back cone (Tredgold), shrunk toward the apex along the cone; spiral teeth follow a logarithmic spiral.
   * z teeth, delta pitch cone angle, A outer cone distance, F face width, ha and hd in modules, sp = signed tan(spiral angle). */
  const inv = (a) => Math.tan(a) - a, ALPHA = (22.5 * PI) / 180;
  function bevelSpec(o) { const rp = o.A * Math.sin(o.delta), m = (2 * rp) / o.z, rv = rp / Math.cos(o.delta), rb = rv * Math.cos(ALPHA), zv = o.z / Math.cos(o.delta);
    const half = (h) => { const r = Math.max(rv + h, rb), t = (PI / (2 * zv)) * (1 - (o.backlash ?? 0.03)) + inv(ALPHA) - inv(Math.acos(Math.min(1, rb / r))); return Math.max(0.004, t) / Math.cos(o.delta); };
    return { ...o, m, rp, half, ha: o.ha * m, hd: o.hd * m, twist: (q) => (o.sp ? (o.sp * Math.log(q / (1 - o.F / o.A / 2))) / Math.sin(o.delta) : 0) }; }
  // cone distance fraction q, height h above the pitch cone, angle f round the axis -> point (x, y, z)
  const bevelPoint = (g, q, h, f) => { const x = q * (g.A * Math.cos(g.delta) - h * Math.sin(g.delta)), r = q * (g.A * Math.sin(g.delta) + h * Math.cos(g.delta)); return [x, r * Math.sin(f), r * Math.cos(f)]; };
  // which tooth space a point lies in: how far (as an angle) it is inside a tooth's flank, negative when clear
  function bevelInside(g, p) { const r = Math.hypot(p[1], p[2]), s = p[0] * Math.cos(g.delta) + r * Math.sin(g.delta), q = s / g.A, h = (-p[0] * Math.sin(g.delta) + r * Math.cos(g.delta)) / q; if (q > 1 || q < 1 - g.F / g.A || h > g.ha) return -1; const f = Math.atan2(p[1], p[2]) - (g.phase ?? 0) - g.twist(q), st = TAU / g.z, d = Math.abs(((f % st) + 1.5 * st) % st - st / 2); return h < -g.hd ? 1 : g.half(h) - d; }
  // tooth numbers: 39 : 10 is the 3.9 final drive of the next experiment; 16 and 10 are the gears inside the cage
  const AI = 1.4, DS = Math.atan2(16, 10), DR = Math.atan2(39, 10), RR = 2.25, AR = RR / Math.sin(DR);
  const GR = { side: bevelSpec({ z: 16, delta: DS, A: AI, F: 0.52, ha: 0.85, hd: 1.35 }), spider: bevelSpec({ z: 10, delta: PI / 2 - DS, A: AI, F: 0.52, ha: 1.15, hd: 1.05, phase: PI / 10 }), ring: bevelSpec({ z: 39, delta: DR, A: AR, F: 0.66, ha: 0.55, hd: 1.45, sp: Math.tan((35 * PI) / 180), phase: 1.5 * PI }), pinion: bevelSpec({ z: 10, delta: PI / 2 - DR, A: AR, F: 0.66, ha: 1.25, hd: 0.75, sp: -Math.tan((35 * PI) / 180), phase: PI / 10 }) };
  Object.assign(M, { GR, bevelPoint, bevelInside });
  function buildDiff(S, small) {
    const TH = S.THREE, G3 = solids(S), { turn, face, plate, hex, at, loft, mesh, spin } = G3, root = new TH.Group();
    const steel = S.mat('#cfd4d9', { metal: 1, rough: 0.24, coat: 0 }), gear = S.mat('#9ba1a8', { metal: 1, rough: 0.3, coat: 0 }), cast = S.mat('#777b80', { metal: 0.8, rough: 0.56, coat: 0 }), bronze = S.mat('#c08a45', { metal: 1, rough: 0.27, coat: 0 }), blue = S.mat('#3d6fbd', { metal: 0.7, rough: 0.27, coat: 0.7 }), red = S.mat('#bd4632', { metal: 0.6, rough: 0.28, coat: 0.7 }), dark = S.mat('#33373c', { metal: 0.6, rough: 0.42, coat: 0.2 }), cut = S.mat('#c0563f', { rough: 0.62, coat: 0.1 }), white = S.mat('#f3f1ea', { rough: 0.5, coat: 0.2 });
    // the toothed cone of a gear, then rings [x, r] that carry its blank round to the back and into the bore
    const bevel = (g, front, back, n) => { const H = [-g.hd, -0.55 * g.hd, 0, 0.5 * g.ha, g.ha], F = (q) => { const out = []; for (let k = 0; k < g.z; k++) { const c = (g.phase ?? 0) + g.twist(q) + (TAU * k) / g.z; H.forEach((h) => out.push([h, c - g.half(h)])); H.slice().reverse().forEach((h) => out.push([h, c + g.half(h)])); } return out; }, q0 = 1 - g.F / g.A, plain = (x, r, q) => F(q).map(([, f]) => [x, r * Math.sin(f), r * Math.cos(f)]);
      return loft([...front.map(([x, r]) => plain(x, r, q0)), ...Array.from({ length: n + 1 }, (_, i) => { const q = q0 + ((1 - q0) * i) / n; return F(q).map(([h, f]) => bevelPoint(g, q, h, f)); }), ...back.map(([x, r]) => plain(x, r, 1))], { crease: 28 }); };
    const toY = (s) => new TH.Matrix4().makeBasis(new TH.Vector3(0, s, 0), new TH.Vector3(0, 0, s), new TH.Vector3(1, 0, 0));   // gear axis x to +y or -y, its angle 0 to +x
    const LEN = small ? { l: 3.5, r: 3.1, p: 1.3 } : { l: 4.7, r: 4.0, p: 2.1 };

    /* ---- cage: two end walls with bearing seats, joined by two ribs that carry the cross pin; ring gear bolted on ---- */
    const cage = new TH.Group(); root.add(cage); const XF = -1.36, XR = XF - 0.4 - AR * Math.cos(DR);        // back of the ring gear, axis of the drive shaft
    { const wallL = [[-1.16, 0.4], [-1.16, 1.2], [-1.1, 1.42], [-1.1, 1.7], [-1.16, 1.98], [XF, 2.0], [XF, 1.66], [-1.42, 1.62], [-1.42, 0.92], [-1.5, 0.78], [-1.56, 0.62], [-2.42, 0.6], [-2.45, 0.57], [-2.45, 0.4], [-1.16, 0.4]], wallR = [[1.16, 0.4], [1.16, 1.2], [1.1, 1.42], [1.1, 1.66], [1.2, 1.7], [1.34, 1.62], [1.44, 1.3], [1.46, 0.92], [1.5, 0.78], [1.56, 0.62], [2.12, 0.6], [2.15, 0.57], [2.15, 0.4], [1.16, 0.4]];
      const rib = [[-1.14, 1.4], [1.14, 1.4], [1.14, 1.68], [0.5, 1.72], [-0.5, 1.72], [-1.14, 1.68], [-1.14, 1.4]], w = 0.38;
      mesh([turn(wallL, { seg: 96 }), turn(wallR, { seg: 96 }), [PI / 2, 1.5 * PI].map((a) => [turn(rib, { a0: a - w, a1: a + w, seg: 18 }), face(rib, a - w), face(rib, a + w), at(turn([[1.3, 0.24], [1.3, 0.4], [1.74, 0.38], [1.78, 0.34], [1.78, 0.24]], { seg: 36 }), { r: [0, 0, a === PI / 2 ? PI / 2 : -PI / 2] })])], cast, cage);
      mesh([at(turn([[-1.8, 0], [-1.8, 0.18], [-1.77, 0.21], [1.77, 0.21], [1.8, 0.18], [1.8, 0]], { seg: 32 }), { r: [0, 0, PI / 2] })], steel, cage);
      const g = GR.ring, back = g.A * Math.cos(DR) + 0.4, root0 = bevelPoint(g, 1, -g.hd, 0), toe = bevelPoint(g, 1 - g.F / g.A, -g.hd, 0);
      const rg = bevel(g, [[back, 1.68], [toe[0] + 0.12, 1.64], [toe[0], toe[2] - 0.05]], [[root0[0] + 0.1, root0[2] + 0.02], [back, root0[2] - 0.06], [back, 1.68]], 12);
      mesh(at(rg, { p: [XR, 0, 0] }), gear, cage); mesh(spin(10, (a) => at(hex(0.085, 0.09), { p: [-1.16, 1.84 * Math.sin(a), 1.84 * Math.cos(a)] })), dark, cage); }

    /* ---- the two small gears on the cross pin ---- */
    const spiders = [1, -1].map((s) => { const g = GR.spider, hold = new TH.Group(), hx = g.A * Math.cos(g.delta), e = bevelPoint(g, 1, -g.hd, 0), t = bevelPoint(g, 1 - g.F / g.A, -g.hd, 0); hold.matrixAutoUpdate = false; hold.matrix.copy(toY(s)); cage.add(hold); const sp = new TH.Group(); hold.add(sp); mesh(bevel(g, [[t[0] + 0.05, 0.225], [t[0] - 0.02, 0.225], [t[0] - 0.02, t[2] - 0.03]], [[e[0] + 0.05, e[2]], [hx + 0.13, 0.62], [hx + 0.17, 0.4], [hx + 0.17, 0.225]], 4), bronze, sp); return { sp, s }; });

    /* ---- side gears, half-shafts and the flanges that carry the wheels ---- */
    const sides = [-1, 1].map((s) => { const g = GR.side, sh = new TH.Group(), col = s < 0 ? blue : red, e = bevelPoint(g, 1, -g.hd, 0), t = bevelPoint(g, 1 - g.F / g.A, -g.hd, 0), L0 = s < 0 ? LEN.l : LEN.r, mir = (list) => list.map((q) => at(q, { s: [s, 1, 1] }));
      mesh(mir([bevel(g, [[t[0] + 0.1, 0.33], [t[0] + 0.0, 0.36], [t[0] - 0.01, t[2] - 0.04]], [[e[0] + 0.07, e[2] - 0.02], [1.12, 0.98], [1.13, 0.6], [1.13, 0.385]], 4), turn([[1.12, 0.36], [1.12, 0.385], [1.5, 0.385], [1.52, 0.36]], { seg: 40 })]), col, sh);
      const spl = (x0, x1, r) => loft([x0, x1].map((x) => spin(28, (a) => [[r, a - 0.075], [r + 0.035, a - 0.045], [r + 0.035, a + 0.045], [r, a + 0.075]]).flat().map(([q, a]) => [x, q * Math.sin(a), q * Math.cos(a)])), { caps: true, crease: 30 });
      mesh(mir([spl(0.42, 0.78, 0.3), turn([[0.76, 0], [0.76, 0.33], [1.6, 0.33], [1.66, 0.29], [L0 - 0.55, 0.29], [L0 - 0.4, 0.36], [L0 - 0.18, 0.5], [L0 - 0.18, 0]], { seg: 48 })]), steel, sh);
      mesh(mir([turn([[L0 - 0.19, 0], [L0 - 0.19, 0.98], [L0 - 0.16, 1.02], [L0 - 0.03, 1.02], [L0, 0.98], [L0, 0.42], [L0 + 0.12, 0.4], [L0 + 0.14, 0.36], [L0 + 0.14, 0.3], [L0 + 0.02, 0.26], [L0 + 0.02, 0]], { seg: 72 })]), col, sh);
      mesh(mir([...spin(5, (a) => at(turn([[L0 - 0.27, 0], [L0 - 0.27, 0.11], [L0 - 0.19, 0.11], [L0 - 0.01, 0.075], [L0 + 0.36, 0.075], [L0 + 0.39, 0.05], [L0 + 0.39, 0]], { seg: 18 }), { p: [0, 0.72 * Math.sin(a), 0.72 * Math.cos(a)] }))]), steel, sh);
      // painted marks that show how fast each side turns
      mesh(mir([-1, 1].map((q) => at(plate([[-0.055, 0.46], [0.055, 0.46], [0.055, 0.96], [-0.055, 0.96]], 0.012, { r: 0.02, bevel: 0 }), { m: new TH.Matrix4().makeBasis(new TH.Vector3(0, 1, 0), new TH.Vector3(0, 0, 1), new TH.Vector3(1, 0, 0)).setPosition(L0 + (q > 0 ? 0.004 : -0.194), 0, 0) })).concat([turn([[2.72, 0.293], [2.74, 0.296], [L0 - 0.7, 0.296], [L0 - 0.68, 0.293]], { a0: -0.32, a1: 0.32, seg: 6 })])), white, sh);
      root.add(sh); return sh; });

    /* ---- taper roller bearings on the cage, their outer rings cut in half ---- */
    for (const [x, s] of [[-1.98, -1], [1.84, 1]]) { const pr = (list) => list.map(([a, r]) => [x + s * a, r]), out = pr([[-0.22, 0.9], [0.24, 0.98], [0.24, 1.08], [-0.22, 1.08], [-0.22, 0.9]]), inn = turn(pr([[-0.24, 0.61], [-0.24, 0.72], [-0.18, 0.72], [-0.17, 0.68], [0.17, 0.76], [0.18, 0.82], [0.26, 0.82], [0.26, 0.61]]), { seg: 64 });
      mesh([inn], steel, cage); mesh([turn(out, { a0: 0, a1: PI, seg: 48 })], steel, root); mesh([face(out, 0), face(out, PI)], cut, root, { cast: false });
      const rol = new TH.Group(); root.add(rol); mesh(spin(17, (a) => at(at(turn([[-0.16, 0], [-0.16, 0.085], [0.16, 0.1], [0.16, 0]], { seg: 14 }), { r: [0, -0.2, 0], p: [0, 0, 0.8] }), { r: [-a, 0, 0] })).map((g) => at(g, { s: [s, 1, 1], p: [x, 0, 0] })), steel, rol); (root.userData.rollers ||= []).push(rol); }

    /* ---- drive shaft: spiral pinion, two bearings, the flange of the propeller shaft ---- */
    const drive = new TH.Group(); drive.position.x = XR; root.add(drive);
    { const g = GR.pinion, e = bevelPoint(g, 1, -g.hd, 0), t = bevelPoint(g, 1 - g.F / g.A, -g.hd, 0), hold = new TH.Group(); hold.matrixAutoUpdate = false; hold.matrix.copy(toY(-1)); drive.add(hold); const x0 = e[0], xe = x0 + LEN.p;
      mesh([bevel(g, [[t[0], 0.0], [t[0] - 0.01, t[2] - 0.03]], [[x0 + 0.05, e[2]], [x0 + 0.12, 0.42], [x0 + 0.14, 0.4]], 12)], gear, hold); mesh([turn([[x0 + 0.13, 0], [x0 + 0.13, 0.4], [x0 + 0.62, 0.4], [x0 + 0.64, 0.34], [xe - 0.1, 0.34], [xe - 0.1, 0]], { seg: 48 })], steel, hold);
      const br = (x, s) => { const q = (l) => l.map(([a, r]) => [x + s * a, r]); mesh([turn(q([[-0.2, 0.4], [-0.2, 0.5], [0.2, 0.56], [0.2, 0.4], [-0.2, 0.4]]), { seg: 48 }), spin(15, (a) => at(at(turn([[-0.13, 0], [-0.13, 0.07], [0.13, 0.08], [0.13, 0]], { seg: 12 }), { p: [0, 0, 0.6] }), { r: [-a, 0, 0] })).map((h) => at(h, { p: [x, 0, 0] }))], steel, hold); const oc = q([[-0.17, 0.665], [0.17, 0.695], [0.17, 0.83], [-0.17, 0.83], [-0.17, 0.665]]), fix = new TH.Group(); fix.matrixAutoUpdate = false; fix.matrix.copy(toY(-1)).setPosition(XR, 0, 0); root.add(fix); mesh(turn(oc, { a0: 0, a1: PI, seg: 40 }), steel, fix); mesh([face(oc, 0), face(oc, PI)], cut, fix, { cast: false }); }; br(x0 + 0.38, -1); if (!small) br(x0 + 1.25, 1);
      mesh([turn([[xe - 0.42, 0.34], [xe - 0.42, 0.46], [xe - 0.12, 0.5], [xe - 0.1, 0.8], [xe + 0.04, 0.8], [xe + 0.05, 0.77], [xe + 0.05, 0.3], [xe - 0.02, 0.28], [xe - 0.02, 0]], { seg: 6 * 10 }), spin(4, (a) => at(hex(0.07, 0.07), { p: [xe + 0.05, 0.6 * Math.sin(a), 0.6 * Math.cos(a)] }))], dark, hold); mesh(at(hex(0.2, 0.12), { p: [xe - 0.02, 0, 0] }), steel, hold); }
    S.add(root);
    // angles of cage, left and right shaft; every gear follows from its tooth numbers
    const pose = (c, l, r) => { cage.rotation.x = c; sides[0].rotation.x = l; sides[1].rotation.x = r; const b = (r - c) * 1.6; spiders.forEach((p) => { p.sp.rotation.x = -b * 1; }); drive.rotation.y = 3.9 * c; root.userData.rollers.forEach((q) => { q.rotation.x = 0.42 * c; }); };
    return { root, pose, plane: G3.plane, XR, LEN };
  }
  D['differential'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx; const small = (ctx.host.clientWidth || 900) < 560;
      if (!st.frame || !st.frame.isConnected) { ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); const row = L.h('div', 'lab-row', st.frame); st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row); st.cap2 = L.h('p', 'lab-cap', st.c1); st.g2 = L.h('div', '', st.c1); st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2); st.leg = L.h('div', '', st.frame); }
      const wc = v.v / 3.6 / RW, ws = wheelSpeeds(wc, v.R), ice = v.ice > 0, wL = ice ? 2 * wc : ws.inner, wR = ice ? 0 : ws.outer, rpm = (w) => (w * 60) / TAU; st.w = { wc, wL, wR };
      L.setText(st.cap1, T(tx`An open differential lifted out of its housing, in slow motion. The drive shaft turns the large ring gear, 39 teeth to its own 10, and with it the cage bolted to it. Through the windows of the cage you can see two small bronze gears on a cross pin. Those two mesh with a gear on the end of each half-shaft (blue to the left wheel, red to the right). Driving straight, the small gears do not turn on their pin and everything goes round as one. In a corner they roll, letting one shaft run ahead of the cage by exactly as much as the other falls behind: watch the white marks. The shafts are shortened.`, tx`ハウジングから取り出したオープンデフ（差動装置）を、スローモーションで示しています。駆動軸（10 枚歯）が大きなリングギア（39 枚歯）を回し、それと一緒に、ボルトで固定されたかごが回ります。かごの窓からは、十字の軸に付いた二つの小さな青銅色の歯車が見えます。この二つは、それぞれの車軸の端にある歯車（青が左輪、赤が右輪）とかみ合っています。直進中、小さな歯車は軸の上で回らず、全体が一体となって回ります。カーブでは小さな歯車が転がり、一方の車軸がかごより進んだ分だけ、もう一方が遅れます。白い印に注目してください。車軸は短くしてあります。`));
      L.setText(st.cap2, T(tx`Speed of each driven wheel against the radius of the turn, at \(${fmt(v.v, 0)}\) km/h. The wheel on the outside has further to go and must turn faster; the inside one slower. Their average (dashed) is always the speed of the cage. Drag the gold point.`, tx`それぞれの駆動輪の回転数を、カーブの半径に対して、時速 \(${fmt(v.v, 0)}\) km の場合について描いています。外側の車輪は長い距離を進むので速く、内側は遅く回らなければなりません。その平均（破線）は、常にかごの回転数です。金色の点をドラッグしてください。`));
      L.setText(st.cap3, T('The same speeds as a balance beam. The line always passes through the speed of the cage in the middle, so when one end goes up the other comes down by as much.', '同じ回転数を、てんびんのように描いています。線は、いつも中央のかごの回転数を通ります。そのため、一方の端が上がると、もう一方は同じだけ下がります。'));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const g = L.fig(st.g2, { x: [3, 40], y: [0, rpm(wc) * 1.55], aspect: 0.66, maxH: 330, xlabel: T('radius of the turn (m)', 'カーブの半径（m）'), ylabel: T('wheel speed (rpm)', '車輪の回転数（rpm）') });
      g.hline(rpm(wc), { c: 'muted', dash: '5 4' }); g.line(L.sample(3, 40, 80, (R) => rpm(wheelSpeeds(wc, R).inner)), { c: 'c1', w: 2.6 }); g.line(L.sample(3, 40, 80, (R) => rpm(wheelSpeeds(wc, R).outer)), { c: 'c2', w: 2.6 });
      g.handle(v.R, rpm(ws.outer), { c: 'hl', axis: 'x', bounds: [3, 40, 0, rpm(wc) * 1.55], label: T('radius of the turn', 'カーブの半径'), onDrag: (x) => ctx.set('R', clamp(Math.round(x), 3, 40)) });
      { const b = L.fig(st.g3, { x: [0.25, 3.4], y: [0, rpm(wc) * 2.5], aspect: 0.66, maxH: 330, ylabel: T('speed (rpm)', '回転数（rpm）'), ticksX: [[1, T('left wheel', '左輪')], [2, T('cage', 'かご')], [3, T('right wheel', '右輪')]] }), y = [rpm(wL), rpm(wc), rpm(wR)];
        [1, 2, 3].forEach((k) => b.seg([k, 0], [k, rpm(wc) * 2.2], { c: 'muted', w: 1.2, op: 0.7 })); b.seg([1, y[1]], [3, y[1]], { c: 'muted', w: 1.4, dash: '5 4' }); b.seg([1, y[0]], [3, y[2]], { c: 'ink', w: 2.6 }); b.dot(1, y[0], { c: 'c1', r: 6 }); b.dot(2, y[1], { c: 'ink', r: 5 }); b.dot(3, y[2], { c: 'c2', r: 6 });
        y.forEach((q, k) => b.text(k + 1, q, fmt(q, 0), { small: true, dx: k === 2 ? 10 : k === 1 ? 6 : -10, dy: k === 1 ? -11 : 4, anchor: k === 2 || k === 1 ? 'start' : 'end' })); }
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T(ice ? 'left wheel (on ice)' : 'inside wheel (left)', ice ? '左輪（氷の上）' : '内側の車輪（左）') }, { c: 'c2', label: T(ice ? 'right wheel' : 'outside wheel (right)', ice ? '右輪' : '外側の車輪（右）') }, { c: 'muted', dash: true, label: T('cage', 'かご') }]);
      ctx.readout([
        { k: T('cage and ring gear', 'かごとリングギア'), v: tx`\(${fmt(rpm(wc), 0)}\ \mathrm{rpm}\)` },
        { k: T('left wheel, right wheel', '左輪、右輪'), v: tx`\(${fmt(rpm(wL), 0)},\ ${fmt(rpm(wR), 0)}\ \mathrm{rpm}\)`, tone: 'key' },
        { k: T('difference', '差'), v: tx`\(${fmt(rpm(Math.abs(wR - wL)), 0)}\ \mathrm{rpm}\ (${fmt((100 * Math.abs(wR - wL)) / (2 * wc), 0)}\ \%)\)` },
        { k: T('small gears turn on their pin at', '小さな歯車が軸の上で回る速さ'), v: tx`\(${fmt(rpm(Math.abs(spiderSpin(wR, wL))), 0)}\ \mathrm{rpm}\)` },
        { k: T('torque to each wheel', 'それぞれの車輪へのトルク'), v: T(ice ? 'only what the ice can take' : 'half each', ice ? '氷が受けられる分だけ' : '半分ずつ'), tone: ice ? 'warn' : 'good' },
      ], T(ice ? 'With one wheel on ice the cage turns but the gripping wheel does not. The spinning wheel takes all the motion, and because the two torques are always equal, the wheel with grip gets no more push than the ice can resist.' : 'The differential splits torque equally whatever the speeds. That is what lets a car corner without scrubbing a tire, and also what strands it when one wheel loses grip.', ice ? '片方の車輪が氷の上にあると、かごは回っても、グリップしている車輪は回りません。空転する車輪がすべての動きを受け持ちます。二つのトルクは常に等しいので、グリップしている車輪には、氷が支えられる以上の力は伝わりません。' : 'デフは、回転数にかかわらず、トルクを等しく分けます。そのおかげで、車はタイヤを引きずらずに曲がれます。同時に、片方の車輪がグリップを失うと動けなくなる原因でもあります。'));
      const VW = small ? { cam: [7.2, -13.6, 8.6], tgt: [-0.35, -0.75, -0.05], fov: 28 } : { cam: [8.4, -16.4, 9.4], tgt: [-0.3, -0.95, 0], fov: 18.5 };
      L.view3d(ctx, v, {
        host: st.v3, aspect: small ? 0.92 : 0.56, maxH: 560, camera: VW.cam, target: VW.tgt, fov: VW.fov,
        label: T('3D open differential. Drag to rotate.', 'オープンデフの 3D 表示。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; S.backdrop(); if (S.key?.shadow) S.key.shadow.normalBias = 0.03; const df = buildDiff(S, small), at2 = df.plane(VW.cam, VW.tgt, VW.fov), XR = df.XR, N = df.LEN; st.a = { c: 0.35, l: 0.35, r: 0.35 };
          let lg; const mk = (en, ja, p, to, align) => S.label(T(en, ja), p, { small: true, to, align });
          if (small) { mk('ring gear', 'リングギア', at2(-0.72, 0.86), [XR + 0.62, -0.7, 2.05]); mk('cage', 'かご', at2(0.6, 0.62), [1.27, -0.5, 1.6]); lg = mk('small gears', '小さな歯車', at2(-0.1, 0.88), [0, 0, 0]); mk('drive shaft', '駆動軸', at2(-0.28, -0.88), [XR + 0.1, -3.4, -0.1]); mk('to left wheel', '左輪へ', at2(-0.98, 0.42), [-N.l, 0, 0.98]); mk('to right wheel', '右輪へ', at2(0.62, -0.72), [N.r, -0.4, -0.86], 'middle'); }
          else { mk('ring gear', 'リングギア', at2(-0.72, 0.86), [XR + 0.62, -0.7, 2.05]); mk('cage', 'かご', at2(0.72, 0.6), [1.27, -0.5, 1.6]); lg = mk('small gears', '小さな歯車', at2(0.08, 0.88), [0, 0, 0]); mk('drive shaft', '駆動軸', at2(-0.36, -0.86), [XR + 0.1, -3.6, -0.2]); mk('to left wheel', '左輪へ', at2(-1.62, 0.66), [-N.l, 0, 0.98]); mk('to right wheel', '右輪へ', at2(1.42, -0.86), [N.r, -0.5, -0.86], 'middle'); }
          const draw = (dt) => { const q = st.w, k = 1.5 / Math.max(q.wc, 1e-6), a = st.a; a.c += q.wc * k * dt; a.l += q.wL * k * dt; a.r += q.wR * k * dt; const d = a.r + a.l - 2 * a.c; a.r -= d / 2; a.l -= d / 2; df.pose(a.c, a.l, a.r); const e = -0.45 * Math.cos(a.c) + 0.9 * Math.sin(a.c) > 0 ? a.c : a.c + PI, f = e + 0.4 * Math.sign(Math.cos(e)); lg.point([0.12, 1.12 * Math.cos(f), 1.12 * Math.sin(f)]); };   // the small gear that faces the reader
          st.draw = draw; draw(0);
          S.animate((dt) => { if (S.reduced()) return false; draw(Math.min(0.05, dt || 0.016)); return true; });
        },
        update(S) { st.draw(0); S.invalidate(); },
        fallback() { st.flat = true; st.v3.replaceChildren(); const f2 = L.fig(st.v3, { x: [-7, 7], y: [-4, 4], equal: true, maxH: 300, axes: false, grid: false }); f2.rect(-1.25, -1.25, 2.5, 2.5, { c: 'ink', fill: 'grid', fo: 0.4, w: 1.4 }); f2.rect(-1.6, -2.3, 0.4, 4.6, { c: 'ink', fill: 'ink', fo: 0.5 }); f2.seg([-6, 0], [-0.9, 0], { c: 'c1', w: 5 }); f2.seg([0.9, 0], [6, 0], { c: 'c2', w: 5 }); f2.rect(-6.2, -1.7, 0.8, 3.4, { c: 'ink', fill: 'ink', fo: 0.8 }); f2.rect(5.4, -1.7, 0.8, 3.4, { c: 'ink', fill: 'ink', fo: 0.8 }); },
      });
    },
  };

  /* ================= 2. gears: manual and dual-clutch ================= */
  D['gearbox'] = {
    render(ctx, v) {
      const gi = clamp(Math.round(v.gear), 1, 5) - 1, man = accel('manual', v.fd, v.ts), dct = accel('dct', v.fd, v.ts), vt = topSpeed(v.fd);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Push at the driven wheels against road speed in each of five gears, with the force that air and tires resist with (dashed). An engine gives much the same torque at any speed, so a low gear, which turns the wheels slowly, multiplies it into a large push over a short range of speed, and each higher gear trades push for range. The car stops gaining speed where push meets resistance. Drag the gold point to change gear.`, tx`駆動輪を押す力を、5 段それぞれについて、速度に対して描いています。破線は、空気とタイヤの抵抗です。エンジンのトルクは、どの回転数でもほぼ同じです。車輪をゆっくり回す低いギアは、トルクを大きな力に変えますが、使える速度の範囲は狭くなります。ギアを上げるごとに、力と引き換えに範囲が広がります。押す力と抵抗が等しくなるところで、車はそれ以上加速しません。金色の点をドラッグして、ギアを変えてください。`));
      const a = L.fig(c1, { x: [0, 220], y: [0, 10], aspect: 0.7, maxH: 350, xlabel: T('road speed (km/h)', '速度（km/h）'), ylabel: T('push at the wheels (kN)', '車輪を押す力（kN）') });
      a.hline(FLIM / 1000, { c: 'muted', dash: '2 4' }); a.line(L.sample(0, 220, 80, (q) => resist(q / 3.6) / 1000), { c: 'c2', w: 2, dash: '5 4' });
      GEARS.forEach((g, i) => a.line(L.seq(41, (k) => { const r = IDLE + ((RED - IDLE) * k) / 40; return [speedAt(r, g, v.fd) * 3.6, force(r, g, v.fd) / 1000]; }).filter((q) => q[0] <= 220), { c: i === gi ? 'c1' : 'muted', w: i === gi ? 2.8 : 1.4 }));
      GEARS.forEach((g, i) => a.text(speedAt(IDLE, g, v.fd) * 3.6, force(IDLE, g, v.fd) / 1000, String(i + 1), { small: true, c: i === gi ? 'c1' : 'muted', anchor: 'end', dx: -5, dy: 5 })); a.text(216, FLIM / 1000, T('grip of the tires', 'タイヤのグリップ'), { small: true, anchor: 'end', dy: -6, c: 'muted' });
      a.handle(speedAt(4000, GEARS[gi], v.fd) * 3.6, force(4000, GEARS[gi], v.fd) / 1000, { c: 'hl', axis: 'x', bounds: [0, 220, 0, 10], label: T('gear', 'ギア'), onDrag: (x) => { let b = 0, bd = 1e9; GEARS.forEach((g, i) => { const d = Math.abs(speedAt(4000, g, v.fd) * 3.6 - x); if (d < bd) { bd = d; b = i; } }); ctx.set('gear', b + 1); } });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Speed against time from rest, flat out, changing up at the red line. With one clutch (red) the engine is disconnected for \(${fmt(v.ts, 1)}\) s at every change and the car coasts. A dual-clutch box (blue) has the next gear already engaged on a second shaft and swaps clutches, so the push never stops.`, tx`停止状態から全開で加速し、レッドゾーンでシフトアップしたときの、速度と時間の関係です。クラッチが一つの場合（赤）、変速のたびにエンジンが \(${fmt(v.ts, 1)}\) 秒間切り離され、車は惰性で進みます。デュアルクラッチ式（青）は、次のギアを第二の軸ですでにかみ合わせていて、クラッチを切り替えるだけなので、押す力が途切れません。`));
      const b = L.fig(c2, { x: [0, Math.ceil(man.t + 1)], y: [0, 110], aspect: 0.7, maxH: 350, xlabel: T('time (s)', '時間（秒）'), ylabel: T('speed (km/h)', '速度（km/h）') });
      b.hline(100, { c: 'muted', dash: '4 4' }); b.line(man.tr, { c: 'c2', w: 2.4 }); b.line(dct.tr, { c: 'c1', w: 2.8 });
      L.legend(ctx.host, [{ c: 'c1', label: T('selected gear; dual clutch', '選んだギア、デュアルクラッチ') }, { c: 'c2', label: T('resistance; single clutch', '抵抗、クラッチ一つ') }, { c: 'muted', label: T('other gears; grip limit', 'ほかのギア、グリップの限界') }]);
      ctx.readout([
        { k: T('gear ' + (gi + 1) + ': overall ratio', (gi + 1) + ' 速：総減速比'), v: tx`\(${fmt(GEARS[gi], 2)}\times${fmt(v.fd, 2)}=${fmt(GEARS[gi] * v.fd, 2)}\)` },
        { k: T('speed at the red line', 'レッドゾーンでの速度'), v: tx`\(${fmt(speedAt(RED, GEARS[gi], v.fd) * 3.6, 0)}\ \mathrm{km/h}\)`, tone: 'key' },
        { k: T('push at peak torque', '最大トルクでの押す力'), v: tx`\(${fmt(force(4000, GEARS[gi], v.fd) / 1000, 2)}\ \mathrm{kN}\)` },
        { k: T('engine speed at 100 km/h in fifth', '5 速、時速 100 km での回転数'), v: tx`\(${fmt(rpmAt(100 / 3.6, GEARS[4], v.fd), 0)}\ \mathrm{rpm}\)` },
        { k: T('0 to 100 km/h: single, dual clutch', '時速 0 から 100 km：クラッチ一つ、デュアル'), v: tx`\(${fmt(man.t, 1)},\ ${fmt(dct.t, 1)}\ \mathrm{s}\)`, tone: 'good' },
        { k: T('top speed', '最高速度'), v: tx`\(${fmt(vt * 3.6, 0)}\ \mathrm{km/h}\)` },
      ], T('In first gear the engine could push harder than the tires can grip, so the start is limited by the road, not the gearbox.', '1 速では、エンジンはタイヤがグリップできる以上の力を出せるので、発進を制限するのは変速機ではなく路面です。'));
    },
  };

  /* ================= 3. the CVT ================= */
  D['cvt-variator'] = {
    render(ctx, v) {
      const p = pulleys(v.ratio), cvt = accel('cvt'), dct = accel('dct', 3.9, 0.3), pk = peakPowerRpm;
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`A continuously variable transmission, seen end on (top) and cut along its shafts (below). Each pulley is a pair of cones that can be squeezed together or let apart, so that the belt (black) rides nearer the rim or nearer the hub. The belt has a fixed length, so as the driving pulley (blue) grows the driven one (red) must shrink, and every ratio between the two extremes is available. Drag the gold point.`, tx`無段変速機（CVT）を、軸方向から見た図（上）と、軸に沿って切った図（下）です。それぞれのプーリーは一対の円すいで、押し合わせたり離したりすることで、ベルト（黒）が縁の近くや軸の近くを走ります。ベルトの長さは一定なので、駆動側のプーリー（青）が大きくなると、従動側（赤）は小さくならなければならず、両端の間のあらゆる変速比が使えます。金色の点をドラッグしてください。`));
      const a = L.fig(c1, { x: [-10.5, 26.5], y: [-23.5, 10.5], equal: true, maxH: 460, axes: false, grid: false });
      const r1 = p.r1 * 100, r2 = p.r2 * 100, C = CC * 100, th = Math.asin((r2 - r1) / C), RO = 7.8, HB = 1.7, TA = Math.tan((11 * PI) / 180);
      a.circle(0, 0, RO, { c: 'muted', fill: 'grid', fo: 0.25, w: 1 }); a.circle(C, 0, RO, { c: 'muted', fill: 'grid', fo: 0.25, w: 1 }); a.circle(0, 0, r1, { c: 'c1', fill: 'c1', fo: 0.3, w: 2 }); a.circle(C, 0, r2, { c: 'c2', fill: 'c2', fo: 0.3, w: 2 }); a.circle(0, 0, 1.4, { c: 'ink', fill: 'plate', fo: 1, w: 1.2 }); a.circle(C, 0, 1.4, { c: 'ink', fill: 'plate', fo: 1, w: 1.2 });
      for (const s of [-1, 1]) a.seg([-r1 * Math.sin(th), s * r1 * Math.cos(th)], [C - r2 * Math.sin(th), s * r2 * Math.cos(th)], { c: 'ink', w: 4 });
      a.line(L.seq(40, (i) => { const u = PI / 2 + th + ((PI - 2 * th) * i) / 39; return [r1 * Math.cos(u), r1 * Math.sin(u)]; }), { c: 'ink', w: 4 }); a.line(L.seq(40, (i) => { const u = -PI / 2 - th + ((PI + 2 * th) * i) / 39; return [C + r2 * Math.cos(u), r2 * Math.sin(u)]; }), { c: 'ink', w: 4 });
      // the same two pulleys cut along their shafts: cone faces 11 degrees off square, the belt wedged where the gap equals its width
      const Y0 = -17.5, gapAt = (r, rb) => HB + (r - rb) * TA; a.seg([-10.3, -11.3], [26.3, -11.3], { c: 'muted', w: 0.8, dash: '3 4' });
      [[0, r1, 'c1'], [C, r2, 'c2']].forEach(([x, rb, c]) => { for (const q of [-1, 1]) a.poly([[x - RO, Y0 + q * (gapAt(RO, rb) + 0.35)], [x - RO, Y0 + q * gapAt(RO, rb)], [x - 1.4, Y0 + q * gapAt(1.4, rb)], [x + 1.4, Y0 + q * gapAt(1.4, rb)], [x + RO, Y0 + q * gapAt(RO, rb)], [x + RO, Y0 + q * (gapAt(RO, rb) + 0.35)], [x + 2.6, Y0 + q * (gapAt(2.6, rb) + 1.5)], [x + 2.6, Y0 + q * 5.2], [x - 2.6, Y0 + q * 5.2], [x - 2.6, Y0 + q * (gapAt(2.6, rb) + 1.5)]], { c, fill: c, fo: 0.3, w: 1.6 });
        for (const q of [-1, 1]) a.poly([[x + q * (rb - 1.1), Y0 - gapAt(rb - 1.1, rb)], [x + q * rb, Y0 - HB], [x + q * rb, Y0 + HB], [x + q * (rb - 1.1), Y0 + gapAt(rb - 1.1, rb)]], { c: 'ink', fill: 'ink', fo: 0.85, w: 1 }); a.rect(x - 1.4, Y0 - 5.6, 2.8, 11.2, { c: 'ink', fill: 'plate', fo: 1, w: 1.2 }); a.seg([x, Y0 - 6], [x, Y0 + 6], { c: 'muted', w: 0.9, dash: '8 3 2 3' }); });
      a.handle(0, r1, { c: 'hl', axis: 'y', bounds: [-10.5, 26.5, 2.5, 9], label: T('driving pulley', '駆動側のプーリー'), onDrag: (x, y) => { let b = v.ratio, bd = 1e9; for (let q = 0.4; q <= 2.501; q += 0.05) { const d = Math.abs(pulleys(q).r1 * 100 - y); if (d < bd) { bd = d; b = q; } } ctx.set('ratio', Math.round(b * 20) / 20); } });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Engine speed against road speed, accelerating flat out. A box with fixed gears (red) drags the engine up and down through its range, passing its best speed only for a moment in each gear. The CVT (blue) lets the engine climb to \(${fmt(pk, 0)}\) rpm, where it makes most power, and holds it there while the ratio does all the changing.`, tx`全開で加速するときのエンジンの回転数を、速度に対して描いています。段のある変速機（赤）は、エンジンを回転数の範囲の中で上下させ、最も良い回転数は、それぞれのギアで一瞬通過するだけです。CVT（青）は、エンジンを最大出力が出る毎分 \(${fmt(pk, 0)}\) 回転まで上げ、そこに保ったまま、変速比だけを変えていきます。`));
      const b = L.fig(c2, { x: [0, 160], y: [0, 7.8], aspect: 0.92, maxH: 460, xlabel: T('road speed (km/h)', '速度（km/h）'), ylabel: T('engine speed (thousand rpm)', 'エンジンの回転数（千 rpm）') });
      b.hline(pk / 1000, { c: 'muted', dash: '4 4' }); const saw = []; GEARS.forEach((g, i) => { const v0 = i === 0 ? 0 : speedAt(RED, GEARS[i - 1], 3.9) * 3.6, v1 = Math.min(160, speedAt(RED, g, 3.9) * 3.6); saw.push([v0, Math.max(1, rpmAt(v0 / 3.6, g, 3.9) / 1000)], [v1, rpmAt(v1 / 3.6, g, 3.9) / 1000]); }); b.line(saw, { c: 'c2', w: 2 });
      b.line(L.sample(0, 160, 160, (q) => { const need = ((pk * TAU) / 60) * RW / Math.max(q / 3.6, 0.1) / 5.2, i = clamp(need, 0.4, 2.5); return clamp(rpmAt(q / 3.6, i, 5.2), 2500, RED) / 1000; }), { c: 'c1', w: 2.8 });
      L.legend(ctx.host, [{ c: 'c1', label: T('driving pulley; CVT', '駆動側のプーリー、CVT') }, { c: 'c2', label: T('driven pulley; five fixed gears', '従動側のプーリー、5 段の変速機') }, { c: 'muted', dash: true, label: T('speed of most power', '最大出力の回転数') }]);
      ctx.readout([
        { k: T('ratio (engine turns per turn out)', '変速比（出力 1 回転あたりの入力の回転）'), v: tx`\(${fmt(v.ratio, 2)}\)`, tone: 'key' },
        { k: T('belt runs at radius: driving, driven', 'ベルトが走る半径：駆動側、従動側'), v: tx`\(${fmt(r1 * 10, 0)},\ ${fmt(r2 * 10, 0)}\ \mathrm{mm}\)` },
        { k: T('length of the belt', 'ベルトの長さ'), v: tx`\(${fmt(BELT * 1000, 0)}\ \mathrm{mm}\)` },
        { k: T('span of ratios', '変速比の幅'), v: tx`\(2.5/0.4=${fmt(2.5 / 0.4, 2)}\)` },
        { k: T('most power, at', '最大出力とその回転数'), v: tx`\(${fmt(power(pk) / 1000, 0)}\ \mathrm{kW},\ ${fmt(pk, 0)}\ \mathrm{rpm}\)` },
        { k: T('0 to 100 km/h: CVT, dual clutch', '時速 0 から 100 km：CVT、デュアルクラッチ'), v: tx`\(${fmt(cvt.t, 1)},\ ${fmt(dct.t, 1)}\ \mathrm{s}\)`, tone: 'good' },
      ], T('The CVT keeps the engine at its best speed but loses more in the belt, about 12 per cent here against 5 for gears, so the two finish close together. Its real gain is in ordinary driving, where it can hold the engine at its most economical speed.', 'CVT は、エンジンを最も良い回転数に保ちますが、ベルトでの損失が大きく、ここでは歯車の 5 % に対して約 12 % です。そのため、両者の結果は近くなります。本当の利点は普段の走行にあり、エンジンを最も燃費の良い回転数に保てます。'));
    },
  };
})();
