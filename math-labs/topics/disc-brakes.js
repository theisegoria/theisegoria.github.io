'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, G = 9.80665, clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * Hydraulics: pedal force x lever ratio x booster gain on a master cylinder gives line pressure; that pressure on a
   * caliper piston clamps two pads, each with friction mu, at an effective radius on the disc.
   *   torque per front wheel = 2 mu p A_cal r_eff. The front axle does 70 per cent of the braking.
   * Heat: each front disc takes 35 per cent of the kinetic energy; cooling is exponential with time constant TAU_C.
   * Pad friction fades linearly from 0.4 at 400 C to 0.2 at 700 C.
   * Tyre: mu(s) = D sin(C atan(B s)) for slip s between 0 (rolling) and 1 (locked).
   * Stop: one wheel carrying a quarter of the car, I w' = mu N r - T, v' = -mu g, with or without an ABS that
   * releases pressure above 20 per cent slip and reapplies it below 12.
   */
  const MASS = 1300, RW = 0.31, REFF = 0.12, BOOST = 4, FRONT = 0.7, MDISC = 6, CIRON = 460, TAU_C = 120, IW = 1.2;
  const linePressure = (pedal, ratio, mcMm) => (pedal * ratio * BOOST) / (PI * (mcMm / 2000) ** 2);              // Pa
  const clampForce = (p, calMm) => p * PI * (calMm / 2000) ** 2;                                                 // N on each pad
  const wheelTorque = (p, calMm, mu) => 2 * mu * clampForce(p, calMm) * REFF;
  const brakeForce = (p, calMm, mu) => ((2 * wheelTorque(p, calMm, mu)) / RW) / FRONT;                           // whole car, N
  const decel = (p, calMm, mu, grip = 1) => Math.min(brakeForce(p, calMm, mu) / MASS, grip * G);
  const stopEnergy = (kmh, mass = MASS) => 0.5 * mass * (kmh / 3.6) ** 2;
  const discRise = (kmh, mass = MASS, mdisc = MDISC) => (0.5 * FRONT * stopEnergy(kmh, mass)) / (mdisc * CIRON);
  const padMu = (Tc) => (Tc <= 400 ? 0.4 : Tc >= 700 ? 0.2 : 0.4 - (0.2 * (Tc - 400)) / 300);
  function repeatStops(kmh, gap, n = 10, mdisc = MDISC, Ta = 20) { let Tc = Ta; const tr = [[0, Tc]], peaks = []; for (let i = 0; i < n; i++) { Tc += discRise(kmh, MASS, mdisc); peaks.push(Tc); tr.push([i * gap, Tc]); for (let k = 1; k <= 20; k++) { const t = (gap * k) / 20; tr.push([i * gap + t, Ta + (Tc - Ta) * Math.exp(-t / TAU_C)]); } Tc = Ta + (Tc - Ta) * Math.exp(-gap / TAU_C); } return { tr, peaks, steady: Ta + discRise(kmh, MASS, mdisc) / (1 - Math.exp(-gap / TAU_C)) }; }
  const ROADS = [{ D: 1.0, B: 12, C: 1.6 }, { D: 0.7, B: 10, C: 1.7 }, { D: 0.15, B: 20, C: 1.5 }];
  const tyreMu = (s, road) => { const r = ROADS[road]; return r.D * Math.sin(r.C * Math.atan(r.B * clamp(s, 0, 1))); };
  const peakSlip = (road) => Math.tan(PI / (2 * ROADS[road].C)) / ROADS[road].B;
  function stop(kmh, road, abs, dt = 0.001) { let v = kmh / 3.6, w = v / RW, x = 0, t = 0, Tq = 0, k = 0, sSum = 0, n = 0; const N = (MASS * G) / 4, Td = 3000, tr = [];
    while (v > 0.3 && t < 60) { const s = clamp((v - w * RW) / Math.max(v, 0.5), 0, 1), mu = tyreMu(s, road); if (abs && v > 2) { if (s > 0.2) Tq -= 40000 * dt; else if (s < 0.12) Tq += 15000 * dt; } else Tq += 15000 * dt; Tq = clamp(Tq, 0, Td);
      w = clamp(w + ((mu * N * RW - Tq) / IW) * dt, 0, v / RW); v -= mu * G * dt; x += v * dt; t += dt; sSum += s; n++; if (k++ % 10 === 0) tr.push({ t, v: v * 3.6, vw: w * RW * 3.6, s }); }
    return { x, t, tr, meanSlip: sSum / n }; }
  const idealStop = (kmh, road) => (kmh / 3.6) ** 2 / (2 * tyreMu(peakSlip(road), road) * G);
  const M = { MASS, RW, REFF, BOOST, FRONT, linePressure, clampForce, wheelTorque, brakeForce, decel, stopEnergy, discRise, padMu, repeatStops, tyreMu, peakSlip, stop, idealStop, ROADS };
  (window.LabModels = window.LabModels || {})['disc-brakes'] = M;

  /* ================= 1. pedal to pad (3D) ================= */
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
  // 1 unit = 100 mm. Disc 290 mm across and 24 mm thick, pads and piston centered on the model's effective radius.
  // The brake turns on the x axis; the pedal box lies along x beside it, its real distance shortened.
  const CLEAR = 0.005;                                             // gap at each pad with the brake released: 0.5 mm
  // travel of the master cylinder's piston that fills two front calipers across that gap, and the lever angle that gives it
  const mcTravel = (cal, mc) => 2 * 2 * CLEAR * (cal / mc) ** 2;   // units of 100 mm; the piston crosses both gaps
  const PEDAL = 3.0, ROD = 1.25;
  function pedalAngle(travel, ratio) { const a = PEDAL / ratio, end = (q) => { const x = -a * Math.sin(q), z = a - a * Math.cos(q); return -(x - Math.sqrt(ROD * ROD - z * z) + ROD); }; let q0 = 0, q1 = 0.1, e0 = -travel, e1 = end(q1) - travel; for (let k = 0; k < 20 && Math.abs(e1) > 1e-12 && e1 !== e0; k++) { const q = q1 - (e1 * (q1 - q0)) / (e1 - e0); q0 = q1; e0 = e1; q1 = q; e1 = end(q) - travel; } return q1; }
  M.mcTravel = mcTravel; M.pedalAngle = pedalAngle; M.PEDAL = PEDAL; M.ROD = ROD; M.CLEAR = CLEAR;
  function buildBrake(S, small) {
    const TH = S.THREE, G3 = solids(S), { turn, face, plate, block, bar, hex, at, along, mesh, spin, V3 } = G3, root = new TH.Group();
    const iron = S.mat('#8d9197', { metal: 0.9, rough: 0.5, coat: 0 }), swept = S.mat('#c4c8cd', { metal: 1, rough: 0.27, coat: 0 }), cast = S.mat('#6f7276', { metal: 0.8, rough: 0.6, coat: 0 }), body = S.mat('#b9bdc1', { metal: 0.75, rough: 0.46, coat: 0.25 }), steel = S.mat('#dfe3e7', { metal: 1, rough: 0.16, coat: 0 }), zinc = S.mat('#c9c2a8', { metal: 0.9, rough: 0.34, coat: 0 });
    const lining = S.mat('#4a3f38', { rough: 0.95, coat: 0 }), plateM = S.mat('#33363b', { metal: 0.3, rough: 0.5, coat: 0.3 }), rubber = S.mat('#262729', { rough: 0.7, coat: 0 }), black = S.mat('#2c2f34', { metal: 0.3, rough: 0.34, coat: 0.9 }), cut = S.mat('#c0563f', { rough: 0.62, coat: 0.1 }), fluid = S.mat('#e09a22', { rough: 0.12, coat: 1, coatRough: 0.05 }), bracket = S.mat('#7d838b', { metal: 0.7, rough: 0.4, coat: 0.3 }), milk = S.mat('#ebe6d6', { rough: 0.42, coat: 0.5 });
    const RE = REFF * 10, HT = 0.12, LIN = 0.11, BACK = 0.055;

    /* ---- disc: two faces, curved cooling vanes between them, a deep hat and the hub it is bolted to ---- */
    const disc = new TH.Group(); root.add(disc);
    { const ring = (x0, x1, r0, r1) => turn([[x0, r0], [x0, r1 - 0.012], [x0 + 0.012, r1], [x1 - 0.012, r1], [x1, r1 - 0.012], [x1, r0], [x0, r0]], { seg: 128 }), lane = (x) => turn([[x, 0.955], [x, 1.425]], { seg: 128 });
      mesh([ring(-HT, -0.05, 0.9, 1.45), ring(0.05, HT, 0.9, 1.45)], iron, disc); mesh([lane(HT + 0.0015), lane(-HT - 0.0015)], swept, disc);
      const vane = plate([...Array.from({ length: 9 }, (_, i) => { const r = 0.93 + (0.5 * i) / 8, a = 0.5 * (r - 0.93); return [r * Math.sin(a) - 0.022, r * Math.cos(a)]; }), ...Array.from({ length: 9 }, (_, i) => { const r = 1.43 - (0.5 * i) / 8, a = 0.5 * (r - 0.93); return [r * Math.sin(a) + 0.022, r * Math.cos(a)]; })], 0.11, { r: 0, bevel: 0 });
      mesh([spin(40, (a) => at(at(vane, { m: new TH.Matrix4().makeBasis(new TH.Vector3(0, 1, 0), new TH.Vector3(0, 0, 1), new TH.Vector3(1, 0, 0)) }), { r: [a, 0, 0] })), turn([[-0.62, 0.34], [-0.62, 0.74], [-0.58, 0.8], [-0.12, 0.83], [-0.1, 0.92], [-0.05, 0.92], [-0.05, 0.8], [-0.1, 0.75], [-0.53, 0.72], [-0.54, 0.34], [-0.62, 0.34]], { seg: 96 })], iron, disc);
      mesh([turn([[-0.54, 0.0], [-0.54, 0.7], [-0.42, 0.7], [-0.36, 0.5], [-0.3, 0.42], [-0.05, 0.42], [-0.05, 0.0]], { seg: 64 }), turn([[-0.62, 0.0], [-0.72, 0.0], [-0.72, 0.29], [-0.7, 0.32], [-0.6, 0.33]], { seg: 48 }), spin(5, (a) => [at(turn([[-0.62, 0], [-0.62, 0.062], [-0.98, 0.062], [-1.0, 0.045], [-1.0, 0]], { seg: 18 }), { p: [0, 0.54 * Math.sin(a), 0.54 * Math.cos(a)] }), at(hex(0.09, 0.08), { p: [-0.42, 0.54 * Math.sin(a), 0.54 * Math.cos(a)] })])], zinc, disc);
      mesh([turn([[0.5, 0.0], [0.5, 0.17], [0.74, 0.17], [0.76, 0.15], [0.76, 0]], { seg: 32 }), at(hex(0.2, 0.14), { p: [0.52, 0, 0] })], steel, disc); }

    /* ---- hub carrier and the fixed bracket the caliper slides on (its near half is cut away) ---- */
    mesh([turn([[-0.02, 0.3], [-0.02, 0.5], [0.06, 0.56], [0.38, 0.56], [0.46, 0.5], [0.46, 0.2]], { seg: 64 }), bar([[0.2, 0.1, 0.35], [0.3, 0.42, 0.5], [0.4, 0.78, 0.72], [0.42, 0.9, 0.98]], (u) => [0.13, 0.2 - 0.04 * u], { n: 20, k: 18, p: 3 }), bar([[0.22, 0, -0.35], [0.3, 0, -0.75], [0.36, 0, -1.02]], (u) => [0.13, 0.22 - 0.05 * u], { n: 14, k: 18, p: 3 }), at(turn([[-0.12, 0.09], [-0.12, 0.17], [0.12, 0.17], [0.12, 0.09], [-0.12, 0.09]], { seg: 28 }), { p: [0.37, 0, -1.08], r: [0, 0, PI / 2] })], cast, root);
    mesh([at(plate([[0.32, 0.86], [0.5, 0.86], [0.5, 1.38], [0.36, 1.5], [-0.34, 1.5], [-0.42, 1.42], [-0.42, 1.18], [-0.26, 1.18], [-0.24, 1.3], [0.3, 1.3]], 0.24, { r: 0.05, bevel: 0.025 }), { p: [0, 0.94, 0], r: [PI / 2, 0, 0] }), at(turn([[0.44, 0], [0.44, 0.13], [0.74, 0.12], [0.76, 0.09], [0.76, 0]], { seg: 28 }), { p: [0, 0.96, 1.36] })], iron, root);
    mesh(at(hex(0.12, 0.1), { p: [0.52, 0.92, 0.98] }), zinc, root);

    /* ---- pads: whole, so that their shape shows ---- */
    const padIn = new TH.Group(), padOut = new TH.Group(), sector = (r0, r1, h, n = 14) => [...Array.from({ length: n + 1 }, (_, i) => { const a = -h + (2 * h * i) / n; return [r1 * Math.sin(a), r1 * Math.cos(a)]; }), ...Array.from({ length: n + 1 }, (_, i) => { const a = h - (2 * h * i) / n; return [r0 * Math.sin(a) * 1.04, r0 * Math.cos(a)]; })];
    root.add(padIn, padOut); const yz = new TH.Matrix4().makeBasis(new TH.Vector3(0, 1, 0), new TH.Vector3(0, 0, 1), new TH.Vector3(1, 0, 0));
    for (const [g, s] of [[padIn, 1], [padOut, -1]]) { const halves = [-1, 1].map((q) => sector(0.985, 1.41, 0.2, 8).map(([y, z]) => { const a = Math.atan2(y, z) + q * 0.212, r = Math.hypot(y, z); return [r * Math.sin(a), r * Math.cos(a)]; }));
      mesh(halves.map((h) => at(at(plate(h, LIN, { r: 0, bevel: 0.012 }), { m: yz }), { p: [s * LIN / 2, 0, 0] })), lining, g); mesh([at(at(plate(sector(0.95, 1.44, 0.46), BACK, { r: 0.04, bevel: 0.01 }), { m: yz }), { p: [s * (LIN + BACK / 2), 0, 0] }), [-1, 1].map((q) => at(block(BACK, 0.14, 0.14, 0.03, 0.01), { p: [s * (LIN + BACK / 2), q * 0.68, 1.18], r: [-q * 0.5, 0, 0] }))], plateM, g); }

    /* ---- caliper: a hollow casting cut through the axis of its piston; rebuilt when the piston changes size ---- */
    const caliper = new TH.Group(); root.add(caliper); const piston = new TH.Group(), oil = new TH.Mesh(new TH.BufferGeometry(), fluid); caliper.add(piston); let live = [];
    const X0 = 0.44, XB = 1.02, X1 = 1.2, PL = 0.6;
    const setCal = (mm) => { for (const m of live) { m.geometry.dispose(); m.parent?.remove(m); } live = []; const r = mm / 200, R = r + 0.115, half = { a0: 0, a1: PI, seg: 40 }, zc = { p: [0, 0, RE] };
      const cup = [[X0, r + 0.003], [X0, R], [X1 - 0.09, R], [X1, R - 0.09], [X1, 0.055], [XB, 0.055], [XB, r + 0.003], [X0, r + 0.003]], groove = [[X0 + 0.13, r], [X0 + 0.13, r + 0.035], [X0 + 0.18, r + 0.035], [X0 + 0.18, r], [X0 + 0.13, r]];
      const top = RE + R, C = [[X0 + 0.02, 1.52], [-0.2855, 1.52], [-0.2855, 0.98, 0.03], [-0.44, 0.95, 0.06], [-0.5, 1.05, 0.05], [-0.52, 1.54, 0.12], [-0.4, 1.69, 0.08], [0.3, 1.7, 0.1], [X1 - 0.12, Math.max(top, 1.56) + 0.02, 0.05], [X1 - 0.12, top - 0.1], [X0 + 0.02, top - 0.1]];
      live.push(mesh([at(turn(cup, half), zc), at(plate(C, 0.74, { r: 0.03, bevel: 0.03, crease: 50 }), { p: [0, 0.38, 0], r: [PI / 2, 0, 0] }), at(block(0.2, 0.34, 0.3, 0.08, 0.03), { p: [0.92, 0.82, 1.4] }), at(block(0.32, 0.42, 0.22, 0.08, 0.03), { p: [0.92, 0.6, 1.36] })], body, caliper));
      live.push(mesh([at(at(face(cup, 0), zc), { p: [0, -0.004, 0] }), at(at(face(cup, PI), zc), { p: [0, -0.004, 0] }), at(plate(C, 0.004, { r: 0.03, bevel: 0 }), { p: [0, -0.003, 0], r: [PI / 2, 0, 0] })], cut, caliper, { cast: false }));
      live.push(mesh([at(turn(groove, half), zc), at(at(face(groove, 0), zc), { p: [0, -0.009, 0] }), at(at(face(groove, PI), zc), { p: [0, -0.009, 0] }), at(turn([[0.6, 0.09], [0.62, 0.12], [0.66, 0.085], [0.7, 0.12], [0.74, 0.085], [0.78, 0.12], [0.82, 0.09]], { seg: 24, crease: 60 }), { p: [0, 0.96, 1.36] })], rubber, caliper));
      live.push(mesh([at(hex(0.1, 0.09), { p: [1.02, 0.96, 1.36] })], zinc, caliper));
      // hollow steel piston, open toward the pad, with the groove for its dust boot
      live.push(mesh(turn([[0, 0.62 * r], [0, r - 0.01], [0.01, r], [0.05, r], [0.055, r - 0.02], [0.09, r - 0.02], [0.095, r], [PL - 0.015, r], [PL, r - 0.015], [PL, 0], [PL - 0.09, 0], [PL - 0.09, 0.66 * r], [0, 0.62 * r]], { seg: 64 }), steel, piston));
      live.push(mesh(turn([[0.052, r - 0.018], [0.03, r + 0.02], [0.06, r + 0.05], [0.09, r + 0.02], [0.115, r + 0.055], [0.135, r + 0.04], [0.135, r + 0.09]], { a0: 0, a1: PI, seg: 40, crease: 60 }), rubber, piston));
      oil.geometry.dispose(); oil.geometry = G3.merge([at(turn([[0, 0], [0, r], [1, r], [1, 0]], half), {}), at(face([[0, 0], [0, r], [1, r], [1, 0]], 0), {}), at(face([[0, 0], [0, r], [1, r], [1, 0]], PI), {})]); };
    piston.position.z = RE; oil.position.set(0, -0.002, RE); oil.receiveShadow = true; caliper.add(oil);
    // the drilled inlet, full of fluid, and the banjo bolt of the hose
    mesh([turn([[XB - 0.001, 0], [XB - 0.001, 0.053], [X1 + 0.001, 0.053], [X1 + 0.001, 0]], { a0: 0, a1: PI, seg: 20 }), face([[XB - 0.001, 0], [XB - 0.001, 0.053], [X1 + 0.001, 0.053], [X1 + 0.001, 0]], 0), face([[XB - 0.001, 0], [XB - 0.001, 0.053], [X1 + 0.001, 0.053], [X1 + 0.001, 0]], PI)].map((g) => at(g, { p: [0, -0.003, RE] })), fluid, caliper);
    mesh([at(turn([[X1, 0], [X1, 0.1], [X1 + 0.03, 0.12], [X1 + 0.13, 0.12], [X1 + 0.16, 0.1], [X1 + 0.16, 0]], { seg: 32 }), { p: [0, 0, RE] }), at(hex(0.085, 0.09), { p: [X1 + 0.16, 0, RE] })], zinc, caliper);

    /* ---- pedal box: master cylinder cut open, booster, push rod, pedal ---- */
    const box = new TH.Group(); root.add(box); box.position.set(...(small ? [-0.05, 0, 3.35] : [2.75, 0, 0.72])); const mcP = new TH.Group(), oil2 = new TH.Mesh(new TH.BufferGeometry(), fluid), pedal = new TH.Group(), coil = new TH.Mesh(new TH.BufferGeometry(), steel); box.add(mcP, oil2, pedal, coil); oil2.position.y = -0.002; coil.castShadow = true; let live2 = [], live3 = [];
    const ML = 1.55, M0 = 0.14, MP = 0.62, half = { a0: 0, a1: PI, seg: 40 };
    const setMc = (mm) => { for (const m of live2) { m.geometry.dispose(); m.parent?.remove(m); } live2 = []; const r = mm / 200, w = [[0, 0], [0, r + 0.07], [0.02, r + 0.09], [1.3, r + 0.09], [1.32, 0.36], [1.42, 0.36], [1.42, 0.2], [ML, 0.2], [ML, r + 0.002], [M0, r + 0.002], [M0, 0]];
      live2.push(mesh([turn(w, half), at(turn([[0, 0.05], [0, 0.085], [0.13, 0.075], [0.13, 0.05]], { seg: 24 }), { p: [0.42, 0.02, r + 0.06], r: [0, -PI / 2, 0] }), at(turn([[0, 0.05], [0, 0.085], [0.13, 0.075], [0.13, 0.05]], { seg: 24 }), { p: [1.02, 0.02, r + 0.06], r: [0, -PI / 2, 0] })], body, box)); live2.push(mesh([face(w, 0), face(w, PI)].map((g) => at(g, { p: [0, -0.004, 0] })), cut, box, { cast: false }));
      live2.push(mesh(turn([[0, 0], [0, 0.62 * r], [0.05, 0.62 * r], [0.05, r * 0.98], [0.09, r * 0.98], [0.09, 0.62 * r], [0.4, 0.62 * r], [0.4, r * 0.98], [0.56, r * 0.98], [0.57, r * 0.9], [MP, r * 0.9], [MP, 0]], { seg: 48 }), steel, mcP)); live2.push(mesh([turn([[0.02, 0.62 * r], [-0.01, r], [0.05, r], [0.05, 0.62 * r]], { seg: 40 }), turn([[0.36, 0.62 * r], [0.33, r], [0.4, r], [0.4, 0.62 * r]], { seg: 40 })], rubber, mcP));
      const f = [[0, 0], [0, r], [1, r], [1, 0]]; oil2.geometry.dispose(); oil2.geometry = G3.merge([turn(f, half), face(f, 0), face(f, PI)]); box.userData.r = r; };
    const setCoil = (x0, x1) => { const r = 0.66 * box.userData.r, n = 90; coil.geometry.dispose(); coil.geometry = bar(Array.from({ length: n + 1 }, (_, i) => { const u = i / n, a = u * TAU * 5; return [x0 + 0.012 + (x1 - x0 - 0.024) * u, r * Math.cos(a) - 0.0, r * Math.sin(a)]; }), 0.0115, { n: 150, k: 8 }); };
    { const w = [[-0.001, 0], [-0.001, 0.035], [M0 + 0.001, 0.035], [M0 + 0.001, 0]]; mesh([turn(w, half), face(w, 0), face(w, PI)].map((g) => at(g, { p: [0, -0.003, 0] })), fluid, box); }
    // booster: two pressed shells crimped together, with the vacuum port
    mesh([turn([[1.44, 0.2], [1.44, 0.42], [1.5, 0.62], [1.62, 0.98], [1.7, 1.08], [1.92, 1.1], [1.93, 1.15], [1.99, 1.15], [2.0, 1.1], [2.1, 1.07], [2.24, 0.96], [2.3, 0.7], [2.32, 0.34], [2.42, 0.32], [2.58, 0.27], [2.6, 0.14]], { seg: 96, crease: 26 })], black, box);
    mesh(at(turn([[0, 0.06], [0.06, 0.06], [0.07, 0.045], [0.2, 0.045], [0.21, 0.055], [0.25, 0.04], [0.25, 0]], { seg: 20 }), { p: [1.6, -0.35, 0.66], r: [0, -PI + 0.5, 0] }), milk, box);
    mesh([[-1, 1].map((q) => at(hex(0.075, 0.06, { stud: 0.09 }), { p: [1.42, q * 0.26, 0.16], r: [0, PI, 0] })), [-1, 1].map((q) => at(hex(0.075, 0.06, { stud: 0.06 }), { p: [2.36, q * 0.5, 0.52] }))], zinc, box);
    // fluid reservoir above the cylinder
    mesh([at(plate([[0.2, -0.3], [1.24, -0.3], [1.24, 0.3], [0.2, 0.3]], 0.34, { r: 0.12, bevel: 0.05, bs: 3 }), { p: [0, 0.02, 0.5] }), at(plate([[0.3, -0.24], [0.92, -0.24], [0.92, 0.24], [0.3, 0.24]], 0.14, { r: 0.12, bevel: 0.03 }), { p: [0, 0.02, 0.72] })], milk, box);
    mesh([at(turn([[0, 0], [0, 0.17], [0.02, 0.185], [0.1, 0.185], [0.12, 0.165], [0.12, 0]], { seg: 12, crease: 20 }), { p: [0.6, 0.02, 0.785], r: [0, -PI / 2, 0] })], black, box);
    // push rod and the bracket that carries the pedal's pivot; the pedal is rebuilt when its lever ratio changes
    const rod = mesh([turn([[0, 0.045], [ROD - 0.2, 0.045], [ROD - 0.2, 0.075], [ROD - 0.1, 0.075], [ROD - 0.09, 0.05]], { seg: 24 }), [-0.075, 0.075].map((y) => at(plate([[ROD - 0.13, -0.06], [ROD + 0.07, -0.06], [ROD + 0.07, 0.06], [ROD - 0.13, 0.06]], 0.025, { r: 0.05, bevel: 0.005 }), { p: [0, y, 0], r: [PI / 2, 0, 0] })), at(turn([[-0.11, 0], [-0.11, 0.035], [0.11, 0.035], [0.11, 0]], { seg: 18 }), { p: [ROD, 0, 0], r: [0, 0, PI / 2] })], zinc, box); const XQ = 2.5 + ROD;
    mesh([at(plate([[2.33, 0.2], [2.5, 0.3], [XQ - 0.25, 0.4], [XQ + 0.15, 0.36], [XQ + 0.17, 1.08], [XQ - 0.1, 1.14], [2.5, 0.92], [2.33, 0.95]], 0.05, { r: 0.12, bevel: 0.014, holes: [[[2.62, 0.45], [XQ - 0.34, 0.53], [XQ - 0.34, 0.97], [2.62, 0.78]]], hr: 0.12 }), { p: [0, 0.2, 0], r: [PI / 2, 0, 0] }), at(block(0.05, 1.12, 1.3, 0.12, 0.012), { p: [2.345, 0, 0.32], r: [0, 0, 0] })], bracket, box);
    const setRatio = (ratio) => { for (const m of live3) { m.geometry.dispose(); m.parent?.remove(m); } live3 = []; const a = PEDAL / ratio; pedal.position.set(XQ, 0, a); const pm = new TH.Matrix4().makeBasis(new TH.Vector3(0, 1, 0), new TH.Vector3(-0.3, 0, 0.954), new TH.Vector3(0.954, 0, 0.3)).setPosition(0.08, 0, -PEDAL);   // rib normal toward the foot
      live3.push(mesh([bar([[0, 0, 0.12], [0, 0, -a], [0, 0, -1.5], [0.16, 0, -2.3], [0.1, 0, -PEDAL + 0.1]], (u) => [0.035, 0.12 - 0.035 * u], { n: 44, k: 16, p: 5 }), at(turn([[-0.12, 0.05], [-0.12, 0.11], [0.12, 0.11], [0.12, 0.05]], { seg: 28 }), { r: [0, 0, PI / 2] }), at(plate([[-0.36, -0.24], [0.36, -0.24], [0.36, 0.24], [-0.36, 0.24]], 0.035, { r: 0.06, bevel: 0.01 }), { m: pm })], black, pedal));
      const ribs = Array.from({ length: 7 }, (_, i) => at(block(0.62, 0.035, 0.03, 0.012, 0.008), { p: [0, -0.18 + 0.06 * i, 0.055] }));
      live3.push(mesh([at(plate([[-0.38, -0.26], [0.38, -0.26], [0.38, 0.26], [-0.38, 0.26]], 0.05, { r: 0.07, bevel: 0.018 }), { p: [0, 0, 0.03] }), ribs].flat().map((g) => at(g, { m: pm })), rubber, pedal));
      live3.push(mesh(at(turn([[-0.3, 0], [-0.3, 0.05], [0.18, 0.05], [0.18, 0.08], [0.21, 0.08], [0.21, 0]], { seg: 20 }), { r: [0, 0, PI / 2] }), zinc, pedal)); };

    /* ---- brake line: steel pipe from the master cylinder, then a rubber hose that follows the wheel ---- */
    { const b = box.position, pipe = small ? [[b.x, 0, b.z], [b.x - 0.35, 0, b.z], [b.x - 0.62, 0.3, b.z - 0.25], [b.x - 0.45, 0.75, b.z - 0.9], [1.0, 0.9, 2.35], [1.9, 0.7, 2.1]] : [[b.x, 0, b.z], [b.x - 0.22, 0, b.z], [b.x - 0.42, 0, b.z - 0.12], [b.x - 0.46, 0, b.z - 0.5], [b.x - 0.42, 0, b.z - 1.0]], e = pipe[pipe.length - 1], h = small ? [e, [2.15, 0.6, 1.95], [2.2, 0.3, 1.5], [1.95, 0.05, 1.22], [X1 + 0.2, 0, RE]] : [e, [b.x - 0.42, 0, b.z - 1.35], [b.x - 0.62, 0, b.z - 1.62], [b.x - 0.98, 0, b.z - 1.3], [b.x - 1.02, 0, b.z - 0.5], [b.x - 1.12, 0, RE - 0.12], [X1 + 0.12, 0, RE - 0.02]];
      mesh([bar(pipe, 0.028, { n: 90, k: 12 }), at(hex(0.07, 0.1), { p: [b.x - 0.1, 0, b.z] })], zinc, root); mesh(bar(small ? h : [...h.slice(0, -1), [X1 + 0.08, 0, RE - 0.14]], 0.055, { n: 110, k: 14 }), rubber, root);
      const q = V3(h[1]).sub(V3(h[0])).normalize(); mesh([at(turn([[-0.12, 0.03], [-0.12, 0.065], [-0.02, 0.065], [0, 0.085], [0.12, 0.085], [0.14, 0.06], [0.14, 0.03]], { seg: 6, crease: 20 }), { m: along(e, V3(e).add(q).toArray(), [1, 0.2, 0]) })], zinc, root); }
    S.add(root);
    let last = {};
    /* everything from the model: brake force 0 (released) to 1 (gap just taken up), then held */
    const pose = (v, ang, q) => {
      if (last.cal !== v.cal) setCal(v.cal); if (last.mc !== v.mc) setMc(v.mc); if (last.ratio !== v.ratio) setRatio(v.ratio); if (last.mc !== v.mc) last.xm = undefined; Object.assign(last, { cal: v.cal, mc: v.mc, ratio: v.ratio });
      const gap = CLEAR * (1 - q), tr = mcTravel(v.cal, v.mc) * q, th = pedalAngle(tr, v.ratio), a = PEDAL / v.ratio; disc.rotation.x = ang;
      // the disc and the bracket stay where they are; the piston pushes the inner pad in, the body slides the other way
      padIn.position.x = HT + gap; padOut.position.x = -HT - gap; caliper.position.x = -gap + 0.0; const xp = HT + gap + LIN + BACK - caliper.position.x; piston.position.x = xp; oil.position.x = xp + PL; oil.scale.x = Math.max(0.004, XB - xp - PL);
      const rest = 0.92, xm = rest - tr; mcP.position.x = xm; oil2.position.x = M0; oil2.scale.x = xm + 0.02 - M0; if (Math.abs((last.xm ?? 9) - xm) > 1e-4) { setCoil(M0, xm); } last.xm = xm; pedal.rotation.y = th; const pin = [XQ - a * Math.sin(th), 0, a - a * Math.cos(th)], x0 = pin[0] - Math.sqrt(ROD * ROD - pin[2] ** 2); rod.position.set(x0, 0, 0); rod.rotation.y = -Math.asin(pin[2] / ROD);
      return { pedalPad: [XQ - PEDAL * Math.sin(th), a - PEDAL * Math.cos(th)], th };
    };
    return { root, pose, box, plane: G3.plane, RE, X1 };
  }
  D['brake-caliper'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx; const small = (ctx.host.clientWidth || 900) < 560;
      if (!st.frame || !st.frame.isConnected) { ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); const row = L.h('div', 'lab-row', st.frame); st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row); st.cap2 = L.h('p', 'lab-cap', st.c1); st.g2 = L.h('div', '', st.c1); st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2); st.leg = L.h('div', '', st.frame); }
      const p = linePressure(v.pedal, v.ratio, v.mc), Fc = clampForce(p, v.cal), Tq = wheelTorque(p, v.cal, v.mu), a = decel(p, v.cal, v.mu), raw = brakeForce(p, v.cal, v.mu) / MASS; st.a = a; st.p = v; st.Fc = Fc;
      L.setText(st.cap1, T(tx`The whole path from foot to disc, with the master cylinder and the caliper cut open (cut faces red). The pedal pushes the master cylinder's piston through the booster. Fluid (amber) carries the pressure through the hose to a piston \(${fmt(v.cal, 0)}\) mm across, which presses the inner pad against the disc. The caliper is free to slide, so the same pressure pulls it the other way and its outer finger presses the second pad against the far face. The arrows show the push of the foot (blue) and the grip of the pads (red), each to its own scale. One of the two brake circuits is drawn, and the pipe is shortened.`, tx`足からディスクまでの全体を、マスターシリンダーとキャリパーを切り開いて示しています（切り口は赤）。ペダルは、倍力装置を通してマスターシリンダーのピストンを押します。液（琥珀色）が、ホースを通して圧力を直径 \(${fmt(v.cal, 0)}\) mm のピストンに伝え、内側のパッドをディスクに押し付けます。キャリパーは自由に滑るので、同じ圧力で反対側に引かれ、外側の爪が二つ目のパッドを反対の面に押し付けます。矢印は、足が押す力（青）とパッドが挟む力（赤）で、縮尺はそれぞれ異なります。二つあるブレーキ系統のうち一つだけを描き、配管は短くしてあります。`));
      L.setText(st.cap2, T(tx`How hard the car slows against the push on the pedal. The line is straight because every stage multiplies: lever, booster, the ratio of the two piston areas, and the friction of the pads. It stops rising at about 1 \(g\), where dry tires run out of grip. Drag the gold point.`, tx`車の減速の強さを、ペダルを踏む力に対して描いています。てこ、倍力装置、二つのピストンの面積の比、パッドの摩擦と、どの段階も掛け算なので、線はまっすぐです。乾いた路面でタイヤのグリップが尽きる約 1 \(g\) で、それ以上は上がりません。金色の点をドラッグしてください。`));
      L.setText(st.cap3, T('The force at each stage, on a scale where every step upward multiplies by ten. The lever multiplies it once, the booster again, and the larger piston in the caliper once more.', '各段階での力を、一目盛り上がるごとに 10 倍になる目盛りで示しています。まずてこが、次に倍力装置が、最後にキャリパーの大きなピストンが力を大きくします。'));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const g = L.fig(st.g2, { x: [0, 400], y: [0, 1.6], aspect: 0.66, maxH: 330, xlabel: T('push on the pedal (N)', 'ペダルを踏む力（N）'), ylabel: T('slowing (× gravity)', '減速（重力の倍数）') });
      g.hline(1, { c: 'muted', dash: '5 4' }); g.line(L.sample(0, 400, 80, (q) => brakeForce(linePressure(q, v.ratio, v.mc), v.cal, v.mu) / MASS / G), { c: 'muted', w: 1.3 }); g.line(L.sample(0, 400, 200, (q) => decel(linePressure(q, v.ratio, v.mc), v.cal, v.mu) / G), { c: 'c1', w: 2.8 });
      g.handle(v.pedal, a / G, { c: 'hl', axis: 'x', bounds: [0, 400, 0, 1.6], label: T('push on the pedal', 'ペダルを踏む力'), onDrag: (x) => ctx.set('pedal', clamp(Math.round(x / 10) * 10, 20, 400)) });
      { const F = [v.pedal, v.pedal * v.ratio, v.pedal * v.ratio * BOOST, Fc], nm = [T('foot', '足'), T('push rod', '押し棒'), T('after booster', '倍力装置の後'), T('each pad', '各パッド')], c = ['c1', 'muted', 'muted', 'c2'], h = L.fig(st.g3, { x: [0.4, 4.6], y: [1, 5], aspect: 0.66, maxH: 330, ylabel: T('force', '力'), ticksX: nm.map((s, k) => [k + 1, s]), ticksY: [[1, '10 N'], [2, '100 N'], [3, '1 kN'], [4, '10 kN'], [5, '100 kN']], pad: { l: 58, r: 12, t: 14, b: 30 } });
        F.forEach((f, k) => { const y = Math.log10(f); h.rect(k + 0.7, 1, 0.6, y - 1, { c: c[k], fill: c[k], fo: 0.32, w: 1.4 }); h.text(k + 1, y, f >= 1000 ? `${fmt(f / 1000, 1)} kN` : `${fmt(f, 0)} N`, { dy: -7, small: true }); if (k) h.text(k + 0.5, Math.log10(Math.sqrt(F[k] * F[k - 1])), tx`\(\times${fmt(f / F[k - 1], 1)}\)`, { small: true, c: 'muted', dy: 4 }); }); }
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('slowing of the car', '車の減速') }, { c: 'muted', label: T('what the brakes ask for', 'ブレーキが求める減速') }, { c: 'muted', dash: true, label: T('limit of grip', 'グリップの限界') }]);
      const tr = mcTravel(v.cal, v.mc) * 100;
      ctx.readout([
        { k: T('pressure in the brake line', 'ブレーキ配管の圧力'), v: tx`\(${fmt(p / 1e5, 0)}\ \mathrm{bar}\)`, tone: 'key' },
        { k: T('each pad is pressed with', 'それぞれのパッドを押す力'), v: tx`\(${fmt(Fc / 1000, 1)}\ \mathrm{kN}\)` },
        { k: T('force multiplied from foot to pad', '足からパッドまでの力の倍率'), v: tx`\(\times${fmt(Fc / v.pedal, 0)}\)` },
        { k: T('the pedal moves, to close gaps of 0.5 mm at the pads', 'パッドの 0.5 mm のすき間を詰めるためのペダルの動き'), v: tx`\(${fmt(2 * PEDAL * 100 * Math.sin(pedalAngle(tr / 100, v.ratio) / 2), 0)}\ \mathrm{mm}\)` },
        { k: T('braking torque on one front wheel', '前輪一つのブレーキトルク'), v: tx`\(${fmt(Tq, 0)}\ \mathrm{N\,m}\)` },
        { k: T('the car slows at', '車の減速'), v: tx`\(${fmt(a / G, 2)}\,g\)`, tone: raw > G ? 'warn' : 'good' },
        { k: T('from 100 km/h it stops in', '時速 100 km から止まるまでの距離'), v: tx`\(${fmt((100 / 3.6) ** 2 / (2 * a), 0)}\ \mathrm{m}\)` },
      ], T(raw > G ? 'The brakes are asking for more than the tires can give. Without anti-lock control the wheels would stop turning and slide.' : 'The foot moves a long way with a small force; the pads move half a millimeter with an enormous one. The hydraulics give out as much work as they take in; only the booster adds some.', raw > G ? 'ブレーキは、タイヤが出せる以上の力を求めています。アンチロック制御がなければ、車輪は回転を止めて滑ります。' : '足は、小さな力で長い距離を動きます。パッドは、非常に大きな力で 0.5 ミリメートルだけ動きます。油圧の部分は、受け取った分だけの仕事を出します。仕事を足しているのは、倍力装置だけです。'));
      const VW = small ? { cam: [6.6, -17.5, 7.6], tgt: [1.52, 0, 1.56], fov: 24 } : { cam: [6.2, -15.6, 6.4], tgt: [2.72, 0, 0.12], fov: 17.5 };
      L.view3d(ctx, v, {
        host: st.v3, aspect: small ? 1.28 : 0.53, maxH: 560, camera: VW.cam, target: VW.tgt, fov: VW.fov,
        label: T('3D brake system from pedal to disc, cut open. Drag to rotate.', 'ペダルからディスクまでを切り開いたブレーキの 3D 表示。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; S.backdrop(); if (S.key?.shadow) S.key.shadow.normalBias = 0.02; const bk = buildBrake(S, small), b = bk.box.position, at2 = bk.plane(VW.cam, VW.tgt, VW.fov); st.w = 14; st.ang = 0.2; st.ph = 0;
          const foot = S.arrow([0, 0, 0], [-1, 0, 0], { c: 'c1', r: 0.045, head: 0.24 }), inA = S.arrow([0, 0, 0], [-1, 0, 0], { c: 'c2', r: 0.045, head: 0.22 }), outA = S.arrow([0, 0, 0], [1, 0, 0], { c: 'c2', r: 0.045, head: 0.22 });
          const mk = (en, ja, p, to, align) => S.label(T(en, ja), p, { small: true, to, align }); let lp;
          if (small) { mk('disc', 'ディスク', at2(-0.72, -0.86), [0.12, -0.6, -0.95]); mk('pads', 'パッド', at2(-0.74, -0.02), [0.2, -0.45, 1.2], 'middle'); mk('caliper', 'キャリパー', at2(0.32, -0.36), [0.95, 0, 0.96]); mk('master cylinder', 'マスターシリンダー', at2(-0.72, 0.9), [b.x + 0.75, 0, b.z - 0.16]); mk('booster', '倍力装置', at2(0.0, 0.93), [b.x + 1.9, -0.5, b.z + 0.95]); lp = mk('pedal', 'ペダル', at2(0.62, -0.28), [0, 0, 0]); }
          else { mk('disc', 'ディスク', at2(-1.62, -0.72), [0.12, -0.75, -0.95]); mk('pads', 'パッド', at2(-1.66, 0.36), [-0.02, -0.4, 1.36], 'middle'); mk('caliper', 'キャリパー', at2(-0.86, 0.9), [0.25, 0, 1.6]); mk('piston', 'ピストン', at2(-0.38, 0.72), [0.55, -0.24, 1.3]); mk('hose', 'ホース', at2(-0.62, -0.78), [b.x - 1.0, 0, b.z - 1.3]); mk('master cylinder', 'マスターシリンダー', at2(0.12, -0.38), [b.x + 0.62, 0, b.z - 0.2], 'middle'); mk('fluid', '液', at2(0.06, 0.9), [b.x + 0.55, 0, b.z + 0.7]); mk('booster', '倍力装置', at2(0.98, -0.62), [b.x + 1.95, -0.7, b.z - 0.86], 'middle'); lp = mk('pedal', 'ペダル', at2(1.5, 0.12), [0, 0, 0]); }
          // one stop, at half speed: roll, press the pedal, slow at the model's rate until the wheel stands still, release
          const T0 = 1.4, UP = 0.35, HOLD = 1.3, ease = (x) => { const u = clamp(x, 0, 1); return u * u * (3 - 2 * u); };
          const draw = (dt) => { st.ph += dt; const on = ease((st.ph - T0) / UP), rel = st.rest === undefined ? 0 : ease((st.rest - HOLD) / 0.4), q = on * (1 - rel); if (st.ph > T0) st.w = Math.max(0, st.w - (st.a / RW) * 0.5 * on * dt); else if (st.w < 14) st.w = Math.min(14, st.w + 30 * dt); if (st.w === 0) st.rest = (st.rest || 0) + dt; if (st.rest > HOLD + 0.8) { st.ph = 0; st.rest = undefined; }
            st.ang += st.w * 0.5 * dt; st.show(q); };
          st.show = (q) => { const r = bk.pose(st.p, st.ang, q), fl = q * (0.3 + (small ? 0.2 : 0.5) * clamp(st.p.pedal / 400, 0, 1)), cl = q * (0.3 + 0.75 * clamp(st.Fc / 30000, 0, 1)), px = b.x + r.pedalPad[0] + 0.2, pz = b.z + r.pedalPad[1]; foot.set([px + fl, 0, pz], [-fl, 0, 0]); { const s = PEDAL / st.p.ratio + 0.55; lp.point([b.x + 2.5 + ROD - s * Math.sin(r.th) + 0.03, -0.04, b.z + PEDAL / st.p.ratio - s * Math.cos(r.th)]); } inA.set([0.31 + cl, -0.5, 1.2], [-cl, 0, 0]); outA.set([-0.53 - cl, -0.3, 1.24], [cl, 0, 0]); };
          st.draw = draw; if (S.reduced()) st.show(1); else draw(0);
          S.animate((dt) => { if (S.reduced()) return false; draw(Math.min(0.05, dt || 0.016)); return true; });
        },
        update(S) { if (S.reduced()) st.show(1); else st.draw(0); S.invalidate(); },
        fallback() { st.flat = true; st.v3.replaceChildren(); const f2 = L.fig(st.v3, { x: [-2, 2], y: [-2, 2.2], equal: true, maxH: 320, axes: false, grid: false }); f2.circle(0, 0, 1.45, { c: 'ink', fill: 'grid', fo: 0.6, w: 1.6 }); f2.circle(0, 0, 0.8, { c: 'ink', fill: 'none', w: 1.4 }); f2.rect(-0.75, 0.75, 1.5, 0.95, { c: 'c2', fill: 'c2', fo: 0.5 }); },
      });
    },
  };

  /* ================= 2. where the energy goes ================= */
  D['brake-heat'] = {
    render(ctx, v) {
      const rise = discRise(v.kmh, MASS, v.md), rs = repeatStops(v.kmh, v.gap, 10, v.md), hot = rs.peaks[rs.peaks.length - 1], E = stopEnergy(v.kmh);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Temperature of a front disc through ten hard stops from \(${fmt(v.kmh, 0)}\) km/h, one every \(${fmt(v.gap, 0)}\) s. Each stop turns the car's energy of motion into heat in a few seconds, and the disc can only shed it slowly to the passing air. If the next stop comes before the disc has cooled, the temperature ratchets upward toward the dashed level.`, tx`時速 \(${fmt(v.kmh, 0)}\) km からの強い制動を、\(${fmt(v.gap, 0)}\) 秒ごとに 10 回繰り返したときの、前輪のディスクの温度です。1 回の制動で、車の運動エネルギーが数秒で熱に変わります。ディスクは、その熱を、流れる空気にゆっくりとしか逃がせません。ディスクが冷える前に次の制動が来ると、温度は破線の高さに向かって段々に上がります。`));
      const ymax = Math.max(800, Math.ceil(hot / 100) * 100 + 100), a = L.fig(c1, { x: [0, 10 * v.gap], y: [0, ymax], aspect: 0.7, maxH: 350, xlabel: T('time (s)', '時間（秒）'), ylabel: T('disc temperature (°C)', 'ディスクの温度（°C）') });
      a.rect(0, 400, 10 * v.gap, ymax - 400, { c: 'c2', fill: 'c2', fo: 0.08, nostroke: true, layer: 'under' }); a.hline(Math.min(ymax, rs.steady), { c: 'muted', dash: '5 4' }); a.line(rs.tr.map((q) => [q[0], Math.min(ymax, q[1])]), { c: 'c1', w: 2.6 }); a.text(10 * v.gap * 0.98, 430, T('pads begin to fade', 'パッドの効きが落ち始める'), { small: true, anchor: 'end' });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Temperature rise of the disc in one stop against the speed it stops from. Energy of motion goes as the square of the speed, so stopping from twice as fast heats the disc four times as much. Drag the gold point.`, tx`1 回の制動でのディスクの温度上昇を、制動を始める速度に対して描いています。運動エネルギーは速度の 2 乗に比例するので、2 倍の速度から止まると、ディスクは 4 倍温まります。金色の点をドラッグしてください。`));
      const b = L.fig(c2, { x: [0, 250], y: [0, 500], aspect: 0.7, maxH: 350, xlabel: T('speed before braking (km/h)', '制動前の速度（km/h）'), ylabel: T('rise in one stop (K)', '1 回の制動での上昇（K）') });
      b.line(L.sample(0, 250, 80, (q) => Math.min(500, discRise(q, MASS, v.md))), { c: 'c2', w: 2.8 });
      b.handle(v.kmh, Math.min(500, rise), { c: 'hl', axis: 'x', bounds: [30, 250, 0, 500], label: T('speed', '速度'), onDrag: (x) => ctx.set('kmh', clamp(Math.round(x / 10) * 10, 30, 250)) });
      L.legend(ctx.host, [{ c: 'c1', label: T('disc temperature', 'ディスクの温度') }, { c: 'muted', dash: true, label: T('where repeated stops settle', '繰り返しで落ち着く温度') }, { c: 'c2', label: T('rise in one stop; fade zone', '1 回の制動での上昇、効きが落ちる範囲') }]);
      ctx.readout([
        { k: T('energy of motion', '運動エネルギー'), v: tx`\(${fmt(E / 1000, 0)}\ \mathrm{kJ}\)` },
        { k: T('into each front disc', '前輪のディスク一つあたり'), v: tx`\(${fmt((0.35 * E) / 1000, 0)}\ \mathrm{kJ}\)` },
        { k: T('rise in one stop', '1 回の制動での上昇'), v: tx`\(${fmt(rise, 0)}\ \mathrm{K}\)`, tone: 'key' },
        { k: T('after ten stops', '10 回の制動の後'), v: tx`\(${fmt(hot, 0)}\ ^\circ\mathrm{C}\)`, tone: hot > 400 ? 'warn' : 'good' },
        { k: T('pad friction then', 'そのときのパッドの摩擦係数'), v: tx`\(${fmt(padMu(hot), 2)}\)`, tone: padMu(hot) < 0.4 ? 'warn' : undefined },
        { k: T('average heating power in a 4 s stop', '4 秒の制動での平均の発熱'), v: tx`\(${fmt(E / 4000, 0)}\ \mathrm{kW}\)` },
      ], T(hot > 400 ? 'Hot enough for the resin in the pads to break down. The friction falls, the pedal has to be pushed harder for the same slowing, and the heat keeps coming.' : 'The disc has time to cool between stops. Brakes are sized by how much heat they can hold and shed, not by how hard they can squeeze.', hot > 400 ? 'パッドの樹脂が分解するほどの高温です。摩擦が下がり、同じ減速を得るにはペダルを強く踏まなければならず、熱は生じ続けます。' : 'ディスクには、制動の間に冷える時間があります。ブレーキの大きさは、どれだけ強く挟めるかではなく、どれだけの熱を蓄え、逃がせるかで決まります。'));
    },
  };

  /* ================= 3. anti-lock ================= */
  D['abs-slip'] = {
    render(ctx, v) {
      const road = v.road, on = stop(v.kmh, road, true), off = stop(v.kmh, road, false), ps = peakSlip(road), cur = v.abs > 0 ? on : off;
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Grip of a tire against how much it is slipping: 0 is rolling freely, 100 per cent is locked and sliding. Grip is greatest at about \(${fmt(ps * 100, 0)}\) per cent slip and falls beyond it, so past the peak a wheel that slows further is held back less by the road and stops turning within a few hundredths of a second. The gold point is the average slip during this stop.`, tx`タイヤのグリップを、滑りの度合いに対して描いています。0 は自由に転がっている状態、100 % はロックして滑っている状態です。グリップは約 \(${fmt(ps * 100, 0)}\) % の滑りで最大になり、それを超えると下がります。そのため、頂点を過ぎてさらに遅くなった車輪は、路面から受ける力が減り、100 分の数秒で回転が止まります。金色の点は、この制動での平均の滑りです。`));
      const a = L.fig(c1, { x: [0, 100], y: [0, 1.1], aspect: 0.7, maxH: 350, xlabel: T('slip (%)', '滑り（%）'), ylabel: T('grip (friction coefficient)', 'グリップ（摩擦係数）') });
      a.rect(12, 0, 8, 1.1, { c: 'c3', fill: 'c3', fo: 0.14, nostroke: true, layer: 'under' }); [0, 1, 2].filter((r) => r !== road).forEach((r) => a.line(L.sample(0, 100, 120, (q) => tyreMu(q / 100, r)), { c: 'muted', w: 1.3 })); a.line(L.sample(0, 100, 160, (q) => tyreMu(q / 100, road)), { c: 'c1', w: 2.8 }); a.dot(cur.meanSlip * 100, tyreMu(cur.meanSlip, road), { c: 'hl', r: 6 });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Speed of the car (blue) and of the rim of its wheel (red) through a full-force stop, ${v.abs > 0 ? 'with' : 'without'} anti-lock control. With it, a valve lets pressure out of the brake whenever the wheel slows much faster than the car and lets it back in when the wheel recovers, many times a second, holding the tire in the shaded band of slip. Without it the wheel locks at once and the car slides.`, tx`全力で制動したときの、車の速度（青）と車輪の外周の速度（赤）です。アンチロック制御は${v.abs > 0 ? 'あり' : 'なし'}です。制御があると、車輪が車よりずっと速く減速するたびに弁がブレーキの圧力を抜き、車輪が回復すると圧力を戻します。これを毎秒何回も繰り返し、タイヤを滑りの網かけの範囲に保ちます。制御がないと、車輪はすぐにロックし、車は滑ります。`));
      const tmax = Math.max(on.t, off.t) * 1.05, b = L.fig(c2, { x: [0, tmax], y: [0, v.kmh * 1.08], aspect: 0.7, maxH: 350, xlabel: T('time (s)', '時間（秒）'), ylabel: T('speed (km/h)', '速度（km/h）') });
      b.line((v.abs > 0 ? off : on).tr.map((q) => [q.t, q.v]), { c: 'muted', w: 1.3 }); b.line(cur.tr.map((q) => [q.t, q.vw]), { c: 'c2', w: 1.6 }); b.line(cur.tr.map((q) => [q.t, q.v]), { c: 'c1', w: 2.8 });
      L.legend(ctx.host, [{ c: 'c1', label: T('this road; car', 'この路面、車') }, { c: 'c2', label: T('wheel', '車輪') }, { c: 'muted', label: T('other roads; the car the other way', 'ほかの路面、もう一方の場合の車') }, { c: 'c3', label: T('band the control aims for', '制御が狙う範囲') }]);
      ctx.readout([
        { k: T('best grip, at slip', '最大のグリップとその滑り'), v: tx`\(${fmt(tyreMu(ps, road), 2)},\ ${fmt(ps * 100, 0)}\ \%\)` },
        { k: T('grip when locked', 'ロックしたときのグリップ'), v: tx`\(${fmt(tyreMu(1, road), 2)}\)` },
        { k: T('stops in, with anti-lock', '停止距離（制御あり）'), v: tx`\(${fmt(on.x, 1)}\ \mathrm{m}\)`, tone: 'key' },
        { k: T('stops in, wheels locked', '停止距離（車輪ロック）'), v: tx`\(${fmt(off.x, 1)}\ \mathrm{m}\)`, tone: 'warn' },
        { k: T('best possible', '理想的な停止距離'), v: tx`\(${fmt(idealStop(v.kmh, road), 1)}\ \mathrm{m}\)` },
        { k: T('still doing, where the other has stopped', 'もう一方が止まった地点での速度'), v: tx`\(${fmt(Math.sqrt(Math.max(0, 1 - on.x / off.x)) * v.kmh, 0)}\ \mathrm{km/h}\)` },
      ], T('The shorter stop is the lesser gain. A locked wheel slides the same in every direction and cannot steer; a wheel kept turning can still pull the car sideways round an obstacle.', '停止距離が短くなることは、利点の小さいほうです。ロックした車輪はどの向きにも同じように滑り、かじが利きません。回り続ける車輪は、障害物をよけるために車を横に引くことができます。'));
    },
  };
})();
