'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * Compressor: T2 = T1 (1 + (PR^((g-1)/g) - 1) / eta_c). Intercooler: T3 = T2 - eps (T2 - T1).
   * Density ratio = PR T1 / T3. Work per kg dh = cp (T2 - T1) = 0.85 U^2 with U the tip speed of the wheel.
   * Engine: 2.0 litre four-stroke, volumetric efficiency 0.9, air-fuel ratio 14.7, 34 per cent of the fuel's
   * 43 MJ/kg reaching the crankshaft.
   * Turbine: expansion ratio ER = 1 + (m_exhaust / (0.085 size))^2, power = m cp_e T_e eta_t (1 - ER^-((ge-1)/ge)).
   * Rotor inertia 3e-5 size^5 kg m^2, compressor wheel 50 size mm. A wastegate holds boost at its setting.
   */
  const T1 = 298, CP = 1005, GA = 1.4, CPE = 1150, GE = 1.33, TEX = 1100, ETAT = 0.665, ETAC = 0.72, RHO1 = 1.184, VD = 0.002;
  const compT = (pr, eta = ETAC, t1 = T1) => t1 * (1 + (pr ** ((GA - 1) / GA) - 1) / eta);
  const coolT = (pr, eps, eta = ETAC) => { const t2 = compT(pr, eta); return t2 - eps * (t2 - T1); };
  const densityRatio = (pr, eps = 0, eta = ETAC) => (pr * T1) / coolT(pr, eps, eta);
  const work = (pr, eta = ETAC) => CP * (compT(pr, eta) - T1);                                        // J/kg
  const tipSpeed = (pr) => Math.sqrt(work(pr) / 0.85);
  const shaftRpm = (pr, size = 1) => (tipSpeed(pr) / (PI * 0.05 * size)) * 60;
  const prFromOmega = (om, size = 1) => { const U = (om * 0.05 * size) / 2; return (1 + (ETAC * 0.85 * U * U) / (CP * T1)) ** (GA / (GA - 1)); };
  const airflow = (rpm, pr, eps = 0.7) => 0.9 * VD * (rpm / 120) * RHO1 * densityRatio(pr, eps);        // kg/s
  const enginePower = (m) => (m / 14.7) * 43e6 * 0.34;                                                 // W
  const expansion = (m, size) => 1 + ((m * (1 + 1 / 14.7)) / (0.085 * size)) ** 2;
  const turbineP = (m, size) => m * (1 + 1 / 14.7) * CPE * TEX * ETAT * (1 - expansion(m, size) ** (-(GE - 1) / GE));
  const compP = (m, pr) => m * work(pr);
  function steadyPR(rpm, size, target) { const f = (pr) => { const m = airflow(rpm, pr); return turbineP(m, size) - compP(m, pr); }; if (f(target) >= 0) return target; let a = 1, b = target; for (let i = 0; i < 50; i++) { const c = (a + b) / 2; if (f(c) > 0) a = c; else b = c; } return (a + b) / 2; }
  const inertia = (size) => 3e-5 * size ** 5;
  function spool(rpm, size, target, tEnd = 6, dt = 0.002) { let om = (20000 * TAU) / 60 / size, t = 0, t90 = Infinity; const I = inertia(size), tr = [], goal = steadyPR(rpm, size, target);
    while (t <= tEnd) { const pr = Math.min(target, prFromOmega(om, size)), m = airflow(rpm, pr), net = pr >= target ? Math.min(0, turbineP(m, size) - compP(m, pr)) : turbineP(m, size) - compP(m, pr); om = Math.max(1, om + (net / (I * om)) * dt); t += dt; if (t90 === Infinity && pr - 1 >= 0.9 * (goal - 1)) t90 = t; if (Math.round(t / dt) % 10 === 0) tr.push([t, pr - 1]); }
    return { tr, t90, goal }; }
  const M = { T1, compT, coolT, densityRatio, work, tipSpeed, shaftRpm, prFromOmega, airflow, enginePower, expansion, turbineP, compP, steadyPR, inertia, spool };
  (window.LabModels = window.LabModels || {}).turbochargers = M;

  /* ================= 1. the turbocharger (3D) ================= */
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
  /* 1 unit = 20 mm for the unit whose compressor wheel is 50 mm across. The shaft is the x axis, compressor at -x, turbine at
   * +x, and the rotor turns from +y toward +z. Each wheel is given in its own (xi, r) half plane, xi measured from the back of
   * the wheel outward: hub and shroud lines, and the angle beta of the blade to that plane; the wrap angle follows from
   * d theta = tan(beta) dm / r. */
  const XC = -1.25, XT = 1.25, mix = (a, b, t) => a + (b - a) * t, sm = (t) => { const u = clamp(t, 0, 1); return u * u * (3 - 2 * u); }, S2 = (s) => Math.sin((s * PI) / 2), C2 = (s) => Math.cos((s * PI) / 2), dg = PI / 180;
  function wheelMap(o) { const NS = 40, NH = 8, th = []; for (let j = 0; j <= NH; j++) { const h = j / NH, col = [0]; let p = o.at(0, h); for (let i = 1; i <= NS; i++) { const s = i / NS, q = o.at(s, h); col.push(col[i - 1] - (Math.tan(o.beta(s - 0.5 / NS, h)) * Math.hypot(q[0] - p[0], q[1] - p[1])) / ((q[1] + p[1]) / 2)); p = q; } th.push(col); }
    const theta = (s, h) => { const a = clamp(s, 0, 1) * NS, b = clamp(h, 0, 1) * NH, i = Math.min(NS - 1, Math.floor(a)), j = Math.min(NH - 1, Math.floor(b)), f = a - i, g = b - j; return mix(mix(th[j][i], th[j][i + 1], f), mix(th[j + 1][i], th[j + 1][i + 1], f), g); }; return { ...o, theta }; }
  const line = (hub, shr) => (s, h) => { const a = hub(s), b = shr(s); return [mix(a[0], b[0], h), mix(a[1], b[1], h)]; };
  const CW = wheelMap({ n: 6, at: line((s) => [1.15 * (1 - S2(s)), 0.3 + 0.95 * (1 - C2(s))], (s) => [1.15 - 0.98 * S2(s), 0.95 + 0.3 * (1 - C2(s))]), beta: (s, h) => mix(mix(36, 61, h), 38, sm(s)) * dg });
  const TW = wheelMap({ n: 11, at: line((s) => [1.05 * (1 - C2(s)), 1.15 - 0.82 * S2(s)], (s) => [0.36 + 0.69 * (1 - C2(s)), 1.15 - 0.15 * S2(s)]), beta: (s, h) => mix(28, 57, h) * sm((s - 0.28) / 0.72) * dg });
  // scroll radius at an angle A round the shaft (0 at the top, falling in the direction of the flow)
  const AC = (A) => { const a0 = PI / 2 - 0.35, u = ((a0 - A) % TAU + TAU) % TAU, full = TAU - 0.35; return u <= full ? 0.8 * Math.sqrt(mix(0.075, 1, u / full)) : mix(0.8, 0.8 * Math.sqrt(0.075), sm((u - full) / 0.35)); };
  const AT = (A) => { const u = (-A % TAU + TAU) % TAU, full = TAU - 0.35; return u <= full ? 0.76 * Math.sqrt(mix(1, 0.085, u / full)) : mix(0.76 * Math.sqrt(0.085), 0.76, sm((u - full) / 0.35)); };
  const RCC = 2.27, rcT = (a) => 1.34 + Math.sqrt(Math.max(0, a * a - 0.04));
  const secC = (a) => { const w = 0.13, c0 = -Math.acos(clamp((0.19 - a) / a, -1, 1)), out = [[3.0, 1.07], [2.7, 1.0], [1.3, 0.985]]; for (let i = 0; i <= 8; i++) { const q = CW.at(i / 8, 1); out.push([q[0] + 0.02 * S2(i / 8), q[1] + 0.03]); } for (let i = 0; i <= 26; i++) { const p = mix(c0, PI, i / 26); out.push([a + a * Math.cos(p), RCC + a * Math.sin(p)]); } out.push([0, RCC + a + 0.18]); for (let i = 0; i <= 20; i++) { const p = mix(1.75, -0.87, i / 20); out.push([a + (a + w) * Math.cos(p), RCC + (a + w) * Math.sin(p)]); } out.push([Math.max(1.45, a + (a + w) * 0.645 + 0.15), 1.14], [2.55, 1.13], [2.6, 1.2], [2.74, 1.2], [2.8, 1.14], [2.99, 1.14]); return out; };
  const secT = (a) => { const w = 0.16, rc = rcT(a), c0 = Math.atan2(1.34 - rc, 0.2), pe = Math.asin(clamp((1.92 - rc) / (a + w), -0.75, 0.78)), ps = PI + Math.min(0.6, Math.asin(clamp((rc - 1.36) / (a + w), 0, 1))), out = [[2.6, 1.72], [1.34, 1.72], [1.22, 1.62], [1.2, 1.1]]; for (let i = 0; i <= 8; i++) { const q = TW.at(1 - i / 8, 1); out.push([q[0] + 0.03, q[1] + 0.03]); } out.push([0.4, 1.34]); for (let i = 1; i <= 26; i++) { const p = mix(c0, PI - c0, i / 26); out.push([0.2 + a * Math.cos(p), rc + a * Math.sin(p)]); } out.push([0, 1.27], [-0.14, 1.27]); for (let i = 0; i <= 22; i++) { const p = mix(ps, pe, i / 22); out.push([0.2 + (a + w) * Math.cos(p), rc + (a + w) * Math.sin(p)]); } out.push([Math.max(1.16, 0.22 + (a + w) * Math.cos(pe)), 1.9], [2.42, 1.9], [2.44, 2.08], [2.6, 2.08]); return out; };
  // share of the exhaust that has to go round the turbine for the wheels to be in balance at the boost reached
  function bypass(rpm, size, target) { const pr = steadyPR(rpm, size, target), m = airflow(rpm, pr), need = compP(m, pr); if (pr < target - 1e-9 || turbineP(m, size) <= need) return 0; let a = 0, b = m; for (let i = 0; i < 50; i++) { const c = (a + b) / 2; if (turbineP(c, size) < need) a = c; else b = c; } return 1 - (a + b) / 2 / m; }
  Object.assign(M, { CW, TW, AC, AT, secC, secT, bypass });
  function buildTurbo(S) {
    const TH = S.THREE, G3 = solids(S), { crease, fromTri, turn, face, plate, block, bar, hex, at, loft, mesh, spin } = G3, root = new TH.Group();
    const alu = S.mat('#c2c7cc', { metal: 0.85, rough: 0.44, coat: 0 }), milled = S.mat('#e2e6ea', { metal: 1, rough: 0.2, coat: 0 }), iron = S.mat('#7c6a5d', { metal: 0.65, rough: 0.6, coat: 0 }), core = S.mat('#6a6f75', { metal: 0.8, rough: 0.55, coat: 0 }), alloy = S.mat('#b09a80', { metal: 1, rough: 0.3, coat: 0 }), steel = S.mat('#d9dde1', { metal: 1, rough: 0.16, coat: 0 }), bronze = S.mat('#c08a45', { metal: 1, rough: 0.28, coat: 0 }), zinc = S.mat('#cbb878', { metal: 0.9, rough: 0.3, coat: 0.2 }), cut = S.mat('#c0563f', { rough: 0.62, coat: 0.1 }), cutC = S.mat('#cf7a58', { rough: 0.62, coat: 0.1 }), dark = S.mat('#33373c', { metal: 0.6, rough: 0.45, coat: 0.2 });
    /* ---- housings: a meridian section that changes as the scroll grows, swept through the three quarters that are kept ---- */
    const put = (sgn, x0) => ([xi, r], A) => [x0 + sgn * xi, r * Math.sin(A), r * Math.cos(A)];
    const housing = (sec, rad, map, mat, cutM) => { const As = []; for (let i = 0; i <= 96; i++) As.push(-PI / 2 - (1.5 * PI * i) / 96); mesh(loft(As.map((A) => sec(rad(A)).map((p) => map(p, A))), { crease: 40 }), mat, root); for (const A of [As[0], 0]) { const pts = sec(rad(A)), tri = TH.ShapeUtils.triangulateShape(pts.map((p) => new TH.Vector2(p[0], p[1])), []), pos = []; for (const t of tri) for (const q of t) pos.push(...map(pts[q], A)); mesh(at(crease(fromTri(pos)), { p: A === 0 ? [0, -0.004, 0] : [0, 0, 0.004] }), cutM, root, { cast: false }); } };
    housing(secC, AC, put(-1, XC), alu, cutC); housing(secT, AT, put(1, XT), iron, cut);
    const mid = [[-1.13, 0.36], [-1.13, 1.3], [-1.25, 1.32], [-1.25, 2.6], [-1.08, 2.6], [-1.08, 1.55], [-0.78, 1.12], [-0.45, 0.95], [0.4, 0.95], [0.62, 1.12], [1.06, 1.14], [1.06, 1.24], [1.24, 1.24], [1.24, 0.36], [0.95, 0.36], [0.9, 0.3], [0.34, 0.3], [0.34, 0.66], [-0.34, 0.66], [-0.34, 0.3], [-0.86, 0.3], [-0.92, 0.42], [-1.1, 0.42], [-1.13, 0.36]];
    mesh([turn(mid, { a0: 0, a1: 1.5 * PI, seg: 72 }), at(turn([[0.8, 0], [0.8, 0.26], [1.35, 0.24], [1.4, 0.42], [1.5, 0.42], [1.5, 0.12], [1.3, 0.1]], { seg: 32 }), { r: [0, -PI / 2, -0.0], p: [0, 0.42, 0.06] }), at(turn([[0.7, 0.36], [1.55, 0.34], [1.6, 0.6], [1.74, 0.6], [1.74, 0.3], [1.5, 0.28]], { seg: 36 }), { r: [0, PI / 2, 0] })], core, root);
    mesh([at(face(mid, 0), { p: [0, -0.005, 0] }), at(face(mid, 1.5 * PI), { p: [0, 0, 0.005] })], cut, root, { cast: false });

    /* ---- pipes: compressor outlet rising at the back, exhaust inlet with its flange from below ---- */
    const pipe = (pts, r, w) => { const c = new TH.CatmullRomCurve3(pts.map(G3.V3), false, 'centripetal'), n = 30, F = c.computeFrenetFrames(n), ring = (i, q) => Array.from({ length: 40 }, (_, j) => { const p = c.getPointAt(i / n), a = (TAU * j) / 40; return p.clone().addScaledVector(F.normals[i], q * Math.cos(a)).addScaledVector(F.binormals[i], q * Math.sin(a)).toArray(); }); return loft([...Array.from({ length: n + 1 }, (_, i) => ring(i, r)), ...Array.from({ length: n + 1 }, (_, i) => ring(n - i, r + w))], { crease: 40 }); };
    const cx = XC - 0.8, ty = rcT(0.76), txc = XT + 0.2;
    mesh([pipe([[cx, RCC, -0.35], [cx, RCC, 0.3], [cx, RCC, 1.2], [cx, RCC, 2.55]], 0.8, 0.13), at(turn([[2.28, 0.92], [2.3, 0.99], [2.4, 0.99], [2.42, 0.92]], { seg: 48 }), { r: [0, -PI / 2, 0], p: [cx, RCC, 0] })], alu, root);
    mesh([pipe([[txc, 0.02, ty], [txc, 0.8, ty], [txc, 1.7, ty], [txc, 2.75, ty]], 0.76, 0.16), at(plate([[-1.3, -1.15], [1.3, -1.15], [1.3, 1.15], [-1.3, 1.15]], 0.3, { r: 0.35, bevel: 0.04, holes: [[0, 0, 0.76]] }), { p: [txc, 2.8, ty], r: [PI / 2, 0, 0] })], iron, root);
    mesh([[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => at(hex(0.17, 0.15, { stud: 0.2 }), { p: [txc + a * 1.0, 2.65, ty + b * 0.85], r: [0, 0, -PI / 2] })), steel, root);
    // clamp bolts of the cover, spread round the part that is kept
    mesh([[0.35, 0.95, 2.5, 3.3, 4.1].map((A) => at(hex(0.12, 0.1), { p: [-1.08, 2.42 * Math.sin(A), 2.42 * Math.cos(A)] }))], steel, root);

    /* ---- rotor: both wheels, shaft, thrust collar and nut; the two floating bearings stand still ---- */
    const rotor = new TH.Group(); root.add(rotor); const P3 = (W, map, s, h, th) => { const [xi, r] = W.at(s, h), q = map([xi, r], 0); return [q[0], r * Math.cos(th), r * Math.sin(th)]; };
    const blade = (W, map, s0, thick) => { const ns = 26, nh = 7, G = (i, j, e) => { const s = mix(s0, 1, i / ns), h = j / nh, r = W.at(s, h)[1], b = W.beta(s, h), t = thick(s, h) / (r * Math.cos(b)); return P3(W, map, s, h * 1.0 - (j === 0 ? 0.012 : 0), W.theta(s, h) + (e * t) / 2); }, out = [], q = (a, b, c, d) => out.push(...a, ...b, ...c, ...a, ...c, ...d); for (let i = 0; i < ns; i++) for (let j = 0; j < nh; j++) { q(G(i, j, 1), G(i + 1, j, 1), G(i + 1, j + 1, 1), G(i, j + 1, 1)); q(G(i, j, -1), G(i, j + 1, -1), G(i + 1, j + 1, -1), G(i + 1, j, -1)); } for (let i = 0; i < ns; i++) q(G(i, nh, 1), G(i + 1, nh, 1), G(i + 1, nh, -1), G(i, nh, -1)); for (const i of [0, ns]) for (let j = 0; j < nh; j++) q(G(i, j, 1), G(i, j + 1, 1), G(i, j + 1, -1), G(i, j, -1)); return crease(fromTri(out), 40); };
    const hubProf = (W, map, extra) => { const p = []; for (let i = 0; i <= 24; i++) { const q = W.at(i / 24, 0); p.push([map(q, 0)[0], q[1]]); } return extra(p); }, mc = put(-1, XC - 0.02), mt = put(1, XT + 0.03);
    const full = blade(CW, mc, 0, (s, h) => mix(0.05, 0.026, h)), half = blade(CW, mc, 0.36, (s, h) => mix(0.05, 0.026, h));
    mesh([spin(6, (a) => at(full, { r: [a, 0, 0] })), spin(6, (a) => at(half, { r: [a + PI / 6, 0, 0] })), turn(hubProf(CW, mc, (p) => [[p[0][0] - 0.06, 0.15], [p[0][0] - 0.05, 0.27], ...p, [XC + 0.02, 1.25], [XC + 0.05, 0.9], [XC + 0.1, 0.4], [XC + 0.1, 0.15]]), { seg: 72 })], milled, rotor);
    mesh([spin(11, (a) => at(blade(TW, mt, 0, (s, h) => mix(0.085, 0.036, h)), { r: [a, 0, 0] })), turn(hubProf(TW, mt, (p) => [[XT + 0.0, 0.15], [XT + 0.0, 0.86], ...p.filter((q) => q[1] < 0.93), [p[24][0] + 0.12, 0.3], [p[24][0] + 0.2, 0.22], [p[24][0] + 0.22, 0]]), { seg: 72 }), at(hex(0.2, 0.16), { p: [XT + 1.26, 0, 0] })], alloy, rotor);
    mesh([turn([[XC - 1.55, 0], [XC - 1.55, 0.13], [XC - 1.0, 0.14], [-0.95, 0.14], [-0.95, 0.19], [XT + 0.02, 0.19]], { seg: 32 }), at(hex(0.24, 0.2), { p: [XC - 1.2, 0, 0], r: [0, 0, PI] }), turn([[-1.16, 0.15], [-1.16, 0.34], [-1.02, 0.34], [-1.02, 0.25], [-0.96, 0.25], [-0.96, 0.15]], { seg: 40 }), turn([[1.0, 0.19], [1.0, 0.34], [1.05, 0.34], [1.05, 0.3], [1.1, 0.3], [1.1, 0.34], [1.18, 0.34], [1.18, 0.19]], { seg: 40 })], steel, rotor);
    // a painted blade tip lets the eye follow the turning
    for (const x of [-0.62, 0.62]) mesh([turn([[x - 0.24, 0.205], [x - 0.24, 0.285], [x - 0.22, 0.293], [x + 0.22, 0.293], [x + 0.24, 0.285], [x + 0.24, 0.205], [x - 0.24, 0.205]], { seg: 48 })], bronze, root); mesh([spin(6, (a) => [-0.62, 0.62].map((x) => at(turn([[0.29, 0.045], [0.2955, 0.045], [0.2955, 0]], { seg: 14 }), { r: [0, -PI / 2, 0], p: [x, 0, 0] })).map((g) => at(g, { r: [a, 0, 0] })))], dark, root);
    mesh([turn([[-1.01, 0.26], [-1.01, 0.42], [-0.94, 0.42], [-0.94, 0.26], [-1.01, 0.26]], { seg: 40 })], bronze, root);

    /* ---- wastegate: a flap over a port in the outlet chamber, its spindle and crank, and the pressure can that pulls it ---- */
    const WX = XT + 1.2, FA = PI - 0.42, FR = 1.4, fy = FR * Math.sin(FA), fz = FR * Math.cos(FA), SZ = fz + 0.48, SX = WX + 0.2, PY = -3.45, ARM = 0.72, flap = new TH.Group(), crank = new TH.Group(); flap.position.set(SX, 0, SZ); crank.position.set(SX, 0, SZ); root.add(flap, crank);
    mesh(at(turn([[-0.004, 0], [-0.004, 0.17], [0.012, 0.23], [0.012, 0.18]], { seg: 32 }), { p: [WX, fy, fz] }), dark, root);
    mesh([at(turn([[0.02, 0], [0.02, 0.27], [0.1, 0.27], [0.12, 0.2], [0.18, 0.1], [0.18, 0]], { seg: 40 }), { p: [-0.2, fy, fz - SZ] }), bar([[-0.05, fy, fz - SZ], [0.06, fy, (fz - SZ) * 0.5], [0, fy, 0]], () => [0.07, 0.1], { n: 12, k: 14, p: 3 }), at(turn([[-0.14, 0], [-0.14, 0.12], [0.14, 0.12], [0.14, 0]], { seg: 24 }), { p: [0, fy, 0], r: [0, 0, PI / 2] })], alloy, flap);
    mesh(at(turn([[PY - 0.06, 0], [PY - 0.06, 0.085], [fy, 0.085], [fy, 0]], { seg: 20 }), { r: [0, 0, PI / 2] }), steel, crank); mesh(at(turn([[-2.6, 0.1], [-2.6, 0.2], [-1.6, 0.24], [-1.5, 0.24]], { seg: 28 }), { r: [0, 0, PI / 2], p: [SX, 0, SZ] }), iron, root);
    mesh([at(plate([[-0.16, 0.14], [-0.12, -ARM - 0.1], [0.12, -ARM - 0.1], [0.16, 0.14]], 0.08, { r: 0.1, bevel: 0.015 }), { p: [0, PY, 0], r: [PI / 2, 0, 0] })], dark, crank);
    const can = [[-3.25, 0], [-3.25, 0.2], [-3.2, 0.46], [-3.1, 0.56], [-2.84, 0.58], [-2.83, 0.66], [-2.75, 0.66], [-2.74, 0.58], [-2.3, 0.56], [-2.2, 0.48], [-2.16, 0.2], [-2.05, 0.18], [-2.05, 0.09]], ZR = SZ - ARM;
    mesh([at(turn(can, { seg: 56, crease: 26 }), { p: [0, PY, ZR] }), at(turn([[0.5, 0.1], [0.85, 0.09], [0.86, 0.11], [0.92, 0.08], [0.92, 0]], { seg: 20 }), { p: [-3.05, PY, ZR], r: [0, -PI / 2 + 0.5, 0] })], zinc, root);
    mesh([at(plate([[-2.14, -0.6], [-2.06, -0.6], [-2.06, 0.6], [-2.14, 0.6]], 1.1, { r: 0.02, bevel: 0.01 }), { p: [0, PY + 0.05, ZR], r: [PI / 2, 0, 0] }), bar([[-2.1, PY + 0.52, ZR + 0.2], [-2.02, PY + 0.66, ZR + 0.32], [-1.95, -2.68, -1.14]], () => [0.05, 0.2], { n: 14, k: 14, p: 5 })], dark, root);
    const rod = new TH.Group(); root.add(rod); mesh([turn([[0, 0.05], [1, 0.05]], { seg: 18 })], steel, rod); const eye = mesh([at(turn([[-0.09, 0], [-0.09, 0.13], [0.09, 0.13], [0.09, 0]], { seg: 24 }), { r: [0, 0, PI / 2] })], zinc, root);
    S.add(root);
    // the flap swings by q radians; the crank is on the same spindle, and the rod's far end slides along the axis of the can
    const pose = (ang, q) => { rotor.rotation.x = ang; flap.rotation.y = -q; crank.rotation.y = -q; const px = SX + ARM * Math.sin(q), pz = SZ - ARM * Math.cos(q), L0 = SX + 2.6, xe = px - Math.sqrt(L0 * L0 - (pz - ZR) ** 2); eye.position.set(px, PY, pz); rod.position.set(xe, PY, ZR); rod.rotation.y = -Math.asin((pz - ZR) / L0); rod.scale.x = L0; };
    /* ---- gas: points carried along the passages; inside a wheel they stay between two blades and turn with it ---- */
    const NC = 130, NH = 130, seq = (i, k) => (i * k) % 1, air = Array.from({ length: NC }, (_, i) => ({ g: 0, k: 0.75 + 0.5 * seq(i, 0.3719), h: 0.08 + 0.84 * seq(i, 0.8191725), th: TAU * seq(i, 0.6710436), rho: 0.25 + 0.5 * seq(i, 0.5497005), ps: TAU * seq(i, 0.2470191), x: -5.7 + 1.3 * seq(i, 0.7548777) })), gas = Array.from({ length: NH }, (_, i) => ({ g: 0, k: 0.75 + 0.5 * seq(i, 0.4142135), h: 0.08 + 0.84 * seq(i, 0.8191725), ue: 0.25 + 5.6 * seq(i, 0.6710436), rho: 0.72 * Math.sqrt(seq(i, 0.5497005)), ps: TAU * seq(i, 0.2470191), z: -3.7 + 1.2 * seq(i, 0.7548777), by: seq(i, 0.7320508) }));
    const snap = (rel, n, off) => (Math.round((rel - off) / (TAU / n)) * TAU) / n + off, polar = (x, r, th) => [x, r * Math.cos(th), r * Math.sin(th)];
    function stepAir(p, dt, v, ang) { const d = dt * v * p.k; if (p.g === 0) { p.x += 2.6 * d; const q = CW.at(0, p.h); if (p.x < XC - 1.17) return polar(p.x, q[1], p.th); p.g = 1; p.s = 0; p.a0 = p.th - ang - CW.theta(0, p.h); p.a1 = snap(p.a0, 12, PI / 12); }
      if (p.g === 1) { p.s += 1.15 * d; const s = Math.min(1, p.s), q = CW.at(s, p.h), th = ang + CW.theta(s, p.h) + mix(p.a0, p.a1, sm(s / 0.3)); if (p.s < 1) return polar(XC - 0.02 - q[0], q[1], th); p.g = 2; p.th = th; p.r = 1.25; p.xi = 0.02 + q[0]; }
      if (p.g === 2) { p.r += 1.5 * d; p.th += (1.8 * 1.5 * d) / p.r; if (p.r < 2.05) return polar(XC - p.xi, p.r, p.th); p.g = 3; p.f = 0; p.A = PI / 2 - p.th; }
      if (p.g === 3) { const u = ((PI / 2 - 0.35 - p.A) % TAU + TAU) % TAU, full = TAU - 0.35, a = AC(p.A); p.f = Math.min(1, p.f + 1.6 * d); p.ps += 1.6 * d; if (u < full && !(p.f > 0.4 && u < 0.05)) { const du = (2.9 * d) / RCC; p.A -= Math.min(du, full - u + 1e-6); const xi = mix(p.xi, a + p.rho * a * Math.cos(p.ps), sm(p.f)), r = mix(2.05, RCC + p.rho * a * Math.sin(p.ps), sm(p.f)); return [XC - xi, r * Math.sin(p.A), r * Math.cos(p.A)]; } p.g = 4; p.z = 0; }
      p.z += 2.9 * d; const y = RCC + p.rho * 0.8 * Math.sin(p.ps), x = cx - p.rho * 0.8 * Math.cos(p.ps); if (p.z > 3.4) { p.g = 0; p.x = -5.7; p.th = (p.th * 1.7 + 1.3) % TAU; } return [x, y, p.z]; }
    function stepGas(p, dt, v, ang, share) { const d = dt * v * p.k; if (p.g === 0) { p.z += 2.7 * d; if (p.z < 0) return [txc + p.rho * 0.76 * Math.cos(p.ps), -p.z, ty + p.rho * 0.76 * Math.sin(p.ps)]; p.g = 1; p.u = 0; p.round = p.by < share; }
      if (p.g === 1) { const end = p.round ? TAU - FA : p.ue, A = -p.u, a = AT(A), rc = rcT(a), r = rc + p.rho * a * Math.sin(p.ps), xi = 0.2 + p.rho * a * Math.cos(p.ps); if (p.u < end) { p.u += (2.7 * d) / rc; return [XT + xi, r * Math.sin(A), r * Math.cos(A)]; } p.r = r; p.xi = xi; p.th = PI / 2 - A; p.f = 0; p.g = p.round ? 5 : 2; p.from = [XT + xi, r * Math.sin(A), r * Math.cos(A)]; }
      if (p.g === 2) { p.f += 1.7 * d; const f = Math.min(1, p.f), r = mix(p.r, 1.16, f), q = TW.at(0, p.h); p.th += (1.9 * 1.7 * (p.r - 1.16) * d) / r; if (p.f < 1) return polar(XT + mix(p.xi, q[0] + 0.03, sm(f * 1.4)), r, p.th); p.g = 3; p.s = 0; p.a0 = p.th - ang - TW.theta(0, p.h); p.a1 = snap(p.a0, 11, PI / 11); }
      if (p.g === 3) { p.s += 1.25 * d; const s = Math.min(1, p.s), q = TW.at(s, p.h), th = ang + TW.theta(s, p.h) + mix(p.a0, p.a1, sm(s / 0.25)); if (p.s < 1) return polar(XT + 0.03 + q[0], q[1], th); p.g = 4; p.th = th; p.x = XT + 0.03 + q[0]; p.r = q[1]; p.r1 = 0.35 + 1.15 * p.h; }
      if (p.g === 5) { p.f += 1.4 * d; const f = Math.min(1, p.f); if (p.f < 1) return [mix(p.from[0], WX + 0.12, sm(f)), mix(p.from[1], fy, sm(f * 1.6)), mix(p.from[2], fz, sm(f * 1.6))]; p.g = 4; p.x = WX + 0.12; p.r = FR; p.r1 = 1.45; p.th = PI / 2 - FA; }
      p.x += 2.5 * d; p.r += (p.r1 - p.r) * Math.min(1, 1.4 * d); if (p.x > 5.3) { p.g = 0; p.z = -3.7; p.by = (p.by * 1.618 + 0.271) % 1; } return polar(p.x, p.r, p.th); }
    const pa = S.points(air.map(() => [0, 0, 0]), { c: 'c1', r: 0.058, max: NC }), pg = S.points(gas.map(() => [0, 0, 0]), { c: 'c2', r: 0.058, max: NH }); pa.castShadow = pg.castShadow = false;
    // in the quarter of the scrolls that is cut away the points fade out: there is no passage left to draw them in
    const seen = (q) => (q[1] < 0 && q[2] > 0 ? 1 - sm(Math.min(-q[1], q[2]) / 0.35) : 1);
    function flow(dt, v, ang, share) { const A = air.map((p) => stepAir(p, dt, v, ang)), B = gas.map((p) => stepGas(p, dt, v, ang, share)), R = 0.058; pa.update(A, null, air.map((p, i) => R * (p.g === 3 ? seen(A[i]) : 1))); pg.update(B, null, gas.map((p, i) => R * (p.g === 1 ? seen(B[i]) : 1))); }
    return { root, pose, flow, plane: G3.plane, cx, txc, ty, port: [WX, fy, fz], pin: [SX, PY, ZR] };
  }
  D['turbo-cutaway'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx; const small = (ctx.host.clientWidth || 900) < 560;
      if (!st.frame || !st.frame.isConnected) { ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); const row = L.h('div', 'lab-row', st.frame); st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row); st.cap2 = L.h('p', 'lab-cap', st.c1); st.g2 = L.h('div', '', st.c1); st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2); st.leg = L.h('div', '', st.frame); }
      const target = 1 + v.boost, pr = steadyPR(v.rpm, v.size, target), rpmT = shaftRpm(pr, v.size), m = airflow(v.rpm, pr), m0 = airflow(v.rpm, 1), by = bypass(v.rpm, v.size, target); st.spin = rpmT; st.m = m; st.by = by;
      L.setText(st.cap1, T(tx`A turbocharger with a quarter of each housing cut away (cut faces red) and its motion slowed 3000 times. Exhaust from the engine (red) enters the iron scroll on the right from behind, is squeezed inward through the turbine wheel and leaves along the axis, having given up part of its energy. The turbine drives, through a shaft the thickness of a pencil, the aluminum compressor wheel on the left, here \(${fmt(50 * v.size, 0)}\) mm across. It draws fresh air in along the axis (blue) and flings it outward into its own scroll at higher pressure. When the pressure is high enough it pushes out the rod of the can in front, which opens a flap and lets exhaust round the turbine.`, tx`それぞれのハウジングの 4 分の 1 を切り取り（切り口は赤）、動きを 3000 分の 1 に遅くしたターボチャージャーです。エンジンからの排気（赤）は、右側の鋳鉄の渦巻き室に後ろから入り、タービンホイールを通って内側へ絞られ、エネルギーの一部を渡して、軸に沿って出ていきます。タービンは、鉛筆ほどの太さの軸を介して、左側のアルミニウムのコンプレッサーホイール（ここでは直径 \(${fmt(50 * v.size, 0)}\) mm）を回します。コンプレッサーは、新しい空気を軸に沿って吸い込み（青）、外側へ飛ばして、自分の渦巻き室に高い圧力で送ります。圧力が十分に高くなると、手前の缶からロッドが押し出され、弁が開いて、排気の一部がタービンを迂回します。`));
      L.setText(st.cap2, T(tx`Boost against engine speed at full throttle, for this turbocharger (blue) and for ones 30 per cent smaller and larger (gray). At low speed the engine makes too little exhaust to drive the turbine hard. Boost then climbs steeply, and at \(${fmt(v.boost, 1)}\) bar the wastegate opens and holds it there. Drag the gold point.`, tx`全開時の過給圧を、エンジンの回転数に対して描いています。青はこのターボ、灰色は 30 % 小さいものと大きいものです。低回転では、エンジンの排気が少なく、タービンを強く回せません。その後、過給圧は急に上がり、\(${fmt(v.boost, 1)}\) bar でウェイストゲートが開いて、そこに保ちます。金色の点をドラッグしてください。`));
      L.setText(st.cap3, T('Power the compressor needs (blue) and power the turbine would make if all the exhaust went through it (red). Up to the threshold the two are equal, and that balance sets the boost. Beyond it the exhaust could do more than is wanted, and the wastegate sends the surplus round the turbine.', 'コンプレッサーが必要とする仕事率（青）と、排気がすべてタービンを通った場合にタービンが出す仕事率（赤）です。過給圧が設定値に達するまで、二つは等しく、その釣り合いで過給圧が決まります。それより上では、排気が必要以上の仕事をしてしまうので、ウェイストゲートが余りをタービンの外へ逃がします。'));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const g = L.fig(st.g2, { x: [1000, 6500], y: [0, 2.4], aspect: 0.66, maxH: 330, xlabel: T('engine speed (rpm)', 'エンジンの回転数（rpm）'), ylabel: T('boost above the air outside (bar)', '大気より高い過給圧（bar）') });
      [v.size * 0.7, v.size * 1.3].forEach((s) => g.line(L.sample(1000, 6500, 111, (q) => steadyPR(q, s, target) - 1), { c: 'muted', w: 1.3 })); const xs = L.seq(111, (i) => 1000 + 50 * i), prs = xs.map((q) => steadyPR(q, v.size, target)); g.line(xs.map((q, i) => [q, prs[i] - 1]), { c: 'c1', w: 2.8 });
      g.handle(v.rpm, pr - 1, { c: 'hl', axis: 'x', bounds: [1000, 6500, 0, 2.4], label: T('engine speed', 'エンジンの回転数'), onDrag: (x) => ctx.set('rpm', clamp(Math.round(x / 100) * 100, 1000, 6500)) });
      { const need = xs.map((q, i) => compP(airflow(q, prs[i]), prs[i]) / 1000), can = xs.map((q, i) => turbineP(airflow(q, prs[i]), v.size) / 1000), top = Math.max(4, need[need.length - 1] * 2.3), h = L.fig(st.g3, { x: [1000, 6500], y: [0, top], aspect: 0.66, maxH: 330, xlabel: T('engine speed (rpm)', 'エンジンの回転数（rpm）'), ylabel: T('power on the shaft (kW)', '軸の仕事率（kW）') });
        h.poly([...xs.map((q, i) => [q, Math.min(can[i], 3 * top)]), ...xs.map((q, i) => [q, need[i]]).reverse()], { c: 'c2', fill: 'c2', fo: 0.12, w: 0, layer: 'under' }); h.line(xs.map((q, i) => [q, can[i]]), { c: 'c2', w: 2.2 }); h.line(xs.map((q, i) => [q, need[i]]), { c: 'c1', w: 2.8 }); h.vline(v.rpm, { c: 'muted', dash: '4 4' }); h.dot(v.rpm, compP(m, pr) / 1000, { c: 'hl', r: 6 }); }
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('this turbocharger; compressor', 'このターボ、コンプレッサー') }, { c: 'muted', label: T('smaller and larger', '小さいものと大きいもの') }, { c: 'c2', label: T('turbine, with all the exhaust', '排気がすべて通る場合のタービン') }]);
      ctx.readout([
        { k: T('boost', '過給圧'), v: tx`\(${fmt(pr - 1, 2)}\ \mathrm{bar}\)`, tone: 'key' },
        { k: T('wastegate', 'ウェイストゲート'), v: by > 0.005 ? T(tx`open: \(${fmt(by * 100, 0)}\ \%\) of the exhaust goes round`, tx`開：排気の \(${fmt(by * 100, 0)}\ \%\) が迂回`) : T('shut', '閉じている') },
        { k: T('shaft speed', '軸の回転数'), v: tx`\(${fmt(rpmT / 1000, 0)}\,000\ \mathrm{rpm}\)` },
        { k: T('speed of the compressor blade tips', 'コンプレッサーの羽根の先端の速さ'), v: tx`\(${fmt(tipSpeed(pr), 0)}\ \mathrm{m/s}\)` },
        { k: T('air into the engine', 'エンジンに入る空気'), v: tx`\(${fmt(m * 1000, 0)}\ \mathrm{g/s}\ (\times${fmt(m / m0, 2)})\)` },
        { k: T('engine power: with boost, without', 'エンジンの出力：過給あり、過給なし'), v: tx`\(${fmt(enginePower(m) / 1000, 0)},\ ${fmt(enginePower(m0) / 1000, 0)}\ \mathrm{kW}\)`, tone: 'good' },
      ], T(tx`The wheels spin \(${fmt(rpmT / v.rpm, 0)}\) times as fast as the engine, on a film of the engine’s own oil. One end sits in fresh air and the other, a hand’s breadth away, in gas at a red heat.`, tx`ホイールは、エンジンの \(${fmt(rpmT / v.rpm, 0)}\) 倍の速さで、エンジン自身の油の膜の上で回ります。一方の端は新しい空気の中に、手のひらの幅ほど離れたもう一方の端は、赤熱したガスの中にあります。`));
      const VW = small ? { cam: [6.4, -18.6, 12.2], tgt: [-0.25, -0.35, 0.1], fov: 30 } : { cam: [6.2, -18.2, 11.8], tgt: [-0.15, -0.3, -0.2], fov: 23.5 };
      L.view3d(ctx, v, {
        host: st.v3, aspect: small ? 1.0 : 0.66, maxH: 620, camera: VW.cam, target: VW.tgt, fov: VW.fov,
        label: T('3D turbocharger with its housings cut away. Drag to rotate.', 'ハウジングを切り取ったターボチャージャーの 3D 表示。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; S.backdrop(); if (S.key?.shadow) S.key.shadow.normalBias = 0.03; const tb = buildTurbo(S), at2 = tb.plane(VW.cam, VW.tgt, VW.fov); st.ang = 0.4; st.q = 0;
          const mk = (en, ja, p, to, align) => S.label(T(en, ja), p, { small: true, to, align });
          if (small) { mk('compressor', 'コンプレッサー', at2(-0.96, 0.62), [XC - 0.62, -0.45, 0.82]); mk('turbine', 'タービン', at2(0.52, -0.62), [XT + 0.95, -0.62, 0.5]); mk('bearings', '軸受', at2(-0.14, 0.9), [0.62, -0.12, 0.27]); mk('air in', '吸気', at2(-0.98, -0.3), [-4.9, -0.2, 0.0]); mk('exhaust in', '排気の入口', at2(0.62, 0.62), [tb.txc + 1.25, 2.8, tb.ty + 0.6]); mk('wastegate', 'ウェイストゲート', at2(-0.3, -0.9), [-2.4, tb.pin[1] - 0.4, tb.pin[2] - 0.3]); }
          else { mk('compressor', 'コンプレッサー', at2(-1.24, 0.6), [XC - 0.62, -0.45, 0.82]); mk('turbine', 'タービン', at2(0.86, -0.72), [XT + 0.95, -0.62, 0.5]); mk('bearings', '軸受', at2(0.06, 0.88), [0.62, -0.12, 0.27]); mk('air in', '吸気', at2(-1.42, 0.3), [-5.0, -0.2, 0.3]); mk('air to the engine', 'エンジンへの空気', at2(-0.86, 0.95), [tb.cx, tb.ty + 0.1, 2.75], 'end'); mk('exhaust in', '排気の入口', at2(1.06, 0.72), [tb.txc + 1.25, 2.8, tb.ty + 0.6]); mk('exhaust out', '排気の出口', at2(1.12, 0.28), [4.4, -0.5, 0.9]); mk('wastegate can', 'ウェイストゲートの缶', at2(-1.18, -0.86), [-2.7, tb.pin[1] - 0.45, tb.pin[2] - 0.3]); }
          const draw = (dt) => { st.ang += (dt * st.spin * TAU) / 60 / 3000; st.q += (0.62 * Math.sqrt(st.by) - st.q) * Math.min(1, 5 * dt); tb.pose(st.ang, st.q); tb.flow(dt, 0.5 + 2.2 * st.m, st.ang, st.by); };
          st.draw = draw; for (let i = 0; i < 260; i++) { st.ang += 0.03 * 5; tb.flow(0.03, 1.1, st.ang, st.by); } st.q = 0.62 * Math.sqrt(st.by); draw(0);
          S.animate((dt) => { if (S.reduced()) return false; draw(Math.min(0.05, dt || 0.016)); return true; });
        },
        update(S) { if (S.reduced()) st.q = 0.62 * Math.sqrt(st.by); st.draw(0); S.invalidate(); },
        fallback() { st.flat = true; st.v3.replaceChildren(); const f2 = L.fig(st.v3, { x: [-3, 3], y: [-2, 2], equal: true, maxH: 300, axes: false, grid: false }); f2.circle(-1.05, 0, 1.6, { c: 'c1', fill: 'c1', fo: 0.2, w: 1.6 }); f2.circle(1.05, 0, 1.5, { c: 'c2', fill: 'c2', fo: 0.2, w: 1.6 }); f2.seg([-1.5, 0], [1.5, 0], { c: 'ink', w: 4 }); },
      });
    },
  };

  /* ================= 2. pressure is not density ================= */
  D['boost-density'] = {
    render(ctx, v) {
      const t2 = compT(v.pr, v.eta), t3 = coolT(v.pr, v.eps, v.eta), d0 = densityRatio(v.pr, 0, v.eta), d1 = densityRatio(v.pr, v.eps, v.eta);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Temperature of the air leaving the compressor against how much it has been compressed. Squeezing a gas heats it, and an imperfect compressor heats it more: the gray curve is a perfect one, the red one is \(${fmt(v.eta * 100, 0)}\) per cent efficient. The blue curve is the same air after an intercooler has taken out \(${fmt(v.eps * 100, 0)}\) per cent of the heat it gained. Drag the gold point.`, tx`コンプレッサーを出る空気の温度を、圧縮の度合いに対して描いています。気体は、圧縮すると熱くなり、不完全なコンプレッサーではさらに熱くなります。灰色の曲線は完全な場合、赤は効率 \(${fmt(v.eta * 100, 0)}\) % の場合です。青い曲線は、インタークーラーが、得た熱の \(${fmt(v.eps * 100, 0)}\) % を取り除いた後の同じ空気です。金色の点をドラッグしてください。`));
      const a = L.fig(c1, { x: [1, 3.5], y: [0, 260], aspect: 0.7, maxH: 350, xlabel: T('pressure ratio', '圧力比'), ylabel: T('air temperature (°C)', '空気の温度（°C）') });
      a.line(L.sample(1, 3.5, 60, (q) => compT(q, 1) - 273), { c: 'muted', w: 1.4 }); a.line(L.sample(1, 3.5, 60, (q) => Math.min(260, compT(q, v.eta) - 273)), { c: 'c2', w: 2.6 }); a.line(L.sample(1, 3.5, 60, (q) => coolT(q, v.eps, v.eta) - 273), { c: 'c1', w: 2.6 });
      a.handle(v.pr, Math.min(260, t2 - 273), { c: 'hl', axis: 'x', bounds: [1, 3.5, 0, 260], label: T('pressure ratio', '圧力比'), onDrag: (x) => ctx.set('pr', clamp(Math.round(x * 20) / 20, 1, 3.5)) });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`How much more air the engine swallows on each stroke, against pressure ratio. An engine burns fuel in proportion to the mass of air in its cylinders, and that depends on density, not pressure. If the air stayed cool, density would follow the dashed line. Hot from the compressor (red) it falls well short; the intercooler (blue) recovers most of the gap.`, tx`エンジンが 1 行程で吸い込む空気がどれだけ増えるかを、圧力比に対して描いています。エンジンが燃やせる燃料は、シリンダーの中の空気の質量に比例し、それは圧力ではなく密度で決まります。空気が冷たいままなら、密度は破線に従います。コンプレッサーから出た熱い空気（赤）は、それを大きく下回ります。インタークーラー（青）が、その差のほとんどを取り戻します。`));
      const b = L.fig(c2, { x: [1, 3.5], y: [1, 3.5], aspect: 0.7, maxH: 350, xlabel: T('pressure ratio', '圧力比'), ylabel: T('density ratio', '密度比') });
      b.line([[1, 1], [3.5, 3.5]], { c: 'muted', dash: '5 4' }); b.line(L.sample(1, 3.5, 60, (q) => densityRatio(q, 0, v.eta)), { c: 'c2', w: 2.6 }); b.line(L.sample(1, 3.5, 60, (q) => densityRatio(q, v.eps, v.eta)), { c: 'c1', w: 2.6 }); b.dot(v.pr, d1, { c: 'hl', r: 6 });
      L.legend(ctx.host, [{ c: 'c2', label: T('straight from the compressor', 'コンプレッサーから直接') }, { c: 'c1', label: T('after the intercooler', 'インタークーラーの後') }, { c: 'muted', label: T('perfect compressor; no heating at all', '完全なコンプレッサー、まったく温まらない場合') }]);
      ctx.readout([
        { k: T('leaves the compressor at', 'コンプレッサーの出口温度'), v: tx`\(${fmt(t2 - 273, 0)}\ ^\circ\mathrm{C}\)`, tone: t2 - 273 > 180 ? 'warn' : undefined },
        { k: T('leaves the intercooler at', 'インタークーラーの出口温度'), v: tx`\(${fmt(t3 - 273, 0)}\ ^\circ\mathrm{C}\)` },
        { k: T('density: without, with intercooler', '密度：インタークーラーなし、あり'), v: tx`\(\times${fmt(d0, 2)},\ \times${fmt(d1, 2)}\)`, tone: 'key' },
        { k: T('the intercooler adds', 'インタークーラーによる増加'), v: tx`\(${fmt(100 * (d1 / d0 - 1), 0)}\ \%\)`, tone: 'good' },
        { k: T('work to compress each kilogram', '1 kg を圧縮する仕事'), v: tx`\(${fmt(work(v.pr, v.eta) / 1000, 0)}\ \mathrm{kJ}\)` },
      ], T('Cooler charge is also safer charge: gasoline and air that start hotter are more likely to ignite by themselves before the spark, which is the limit on how much boost an engine can use.', '冷たい混合気は、安全な混合気でもあります。最初から熱いガソリンと空気は、点火の前にひとりでに燃えやすくなります。これが、エンジンが使える過給圧の限界を決めます。'));
    },
  };

  /* ================= 3. turbo lag ================= */
  D['turbo-lag'] = {
    render(ctx, v) {
      const target = 1 + v.boost, sp = spool(v.rpm, v.size, target), sm = spool(v.rpm, v.size * 0.7, target), lg = spool(v.rpm, v.size * 1.3, target);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Boost against time after the throttle is opened wide at \(${fmt(v.rpm, 0)}\) rpm. Nothing connects the turbine to the crankshaft: the wheels must be spun up by the exhaust, and the exhaust is weak until there is boost. So the rise starts slowly and feeds on itself. The gray curves are turbochargers 30 per cent smaller and larger.`, tx`毎分 \(${fmt(v.rpm, 0)}\) 回転でスロットルを全開にした後の過給圧を、時間に対して描いています。タービンは、クランク軸とはつながっていません。ホイールは排気で回さなければならず、過給がかかるまで排気は弱いままです。そのため、立ち上がりは遅く始まり、自らを強めていきます。灰色の曲線は、30 % 小さいターボと大きいターボです。`));
      const a = L.fig(c1, { x: [0, 4], y: [0, v.boost * 1.15], aspect: 0.7, maxH: 350, xlabel: T('time since the throttle opened (s)', 'スロットルを開けてからの時間（秒）'), ylabel: T('boost (bar)', '過給圧（bar）') });
      a.hline(v.boost, { c: 'muted', dash: '5 4' }); [sm, lg].forEach((s) => a.line(s.tr.filter((q) => q[0] <= 4), { c: 'muted', w: 1.3 })); a.line(sp.tr.filter((q) => q[0] <= 4), { c: 'c1', w: 2.8 }); if (sp.t90 < 4) a.seg([sp.t90, 0], [sp.t90, v.boost * 1.02], { c: 'c2', dash: '4 3', w: 1.4 });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Time to reach nine tenths of the final boost against the size of the turbocharger, at this engine speed (blue) and at 1000 rpm more and less. The inertia of the wheels goes as the fifth power of their size, so a turbocharger big enough to feed the engine at full speed is slow to wake at low speed. Drag the gold point.`, tx`最終的な過給圧の 10 分の 9 に達するまでの時間を、ターボの大きさに対して描いています。青はこのエンジン回転数、灰色は毎分 1000 回転高い場合と低い場合です。ホイールの慣性は大きさの 5 乗に比例するので、高回転でエンジンに十分な空気を送れる大きなターボは、低回転では立ち上がりが遅くなります。金色の点をドラッグしてください。`));
      const b = L.fig(c2, { x: [0.6, 1.6], y: [0, 4], aspect: 0.7, maxH: 350, xlabel: T('size of the turbocharger (1 = this engine’s usual)', 'ターボの大きさ（1 = このエンジンの標準）'), ylabel: T('time to 90 % of boost (s)', '90 % に達する時間（秒）') });
      [v.rpm - 1000, v.rpm + 1000].filter((q) => q >= 1000).forEach((r) => b.line(L.sample(0.6, 1.6, 21, (q) => spool(r, q, target, 4.8, 0.004).t90), { c: 'muted', w: 1.3 })); b.line(L.sample(0.6, 1.6, 41, (q) => spool(v.rpm, q, target, 4.8, 0.004).t90), { c: 'c1', w: 2.8 });
      b.handle(v.size, Math.min(4, sp.t90), { c: 'hl', axis: 'x', bounds: [0.6, 1.6, 0, 4], label: T('size', '大きさ'), onDrag: (x) => ctx.set('size', clamp(Math.round(x * 20) / 20, 0.6, 1.6)) });
      L.legend(ctx.host, [{ c: 'c1', label: T('this turbocharger and engine speed', 'このターボとエンジン回転数') }, { c: 'muted', label: T('others; boost asked for', 'ほかの場合、求める過給圧') }, { c: 'c2', dash: true, label: T('90 % reached', '90 % に達した時刻') }]);
      ctx.readout([
        { k: T('boost reached in the end', '最終的に達する過給圧'), v: tx`\(${fmt(sp.goal - 1, 2)}\ \mathrm{bar}\)`, tone: sp.goal < target - 1e-6 ? 'warn' : 'good' },
        { k: T('time to 90 % of it', 'その 90 % に達する時間'), v: sp.t90 < 6 ? tx`\(${fmt(sp.t90, 2)}\ \mathrm{s}\)` : T('over 6 s', '6 秒以上'), tone: 'key' },
        { k: T('inertia of the rotor', '回転体の慣性'), v: tx`\(${fmt(inertia(v.size) * 1e5, 1)}\times10^{-5}\ \mathrm{kg\,m^2}\)` },
        { k: T('energy stored in it at full boost', '最大過給時に蓄えられるエネルギー'), v: tx`\(${fmt((0.5 * inertia(v.size) * ((shaftRpm(sp.goal, v.size) * TAU) / 60) ** 2) / 1000, 1)}\ \mathrm{kJ}\)` },
        { k: T('same change with a smaller, larger unit', '小さいもの、大きいものでの同じ変化'), v: tx`\(${sm.t90 < 6 ? fmt(sm.t90, 2) : '>6'},\ ${lg.t90 < 6 ? fmt(lg.t90, 2) : '>6'}\ \mathrm{s}\)` },
      ], T(sp.goal < target - 1e-6 ? 'At this speed the engine cannot supply enough exhaust to reach the boost asked for, however long it waits. This is below the turbocharger’s threshold.' : 'Engineers fight the delay with lighter wheels, two scrolls, variable vanes, two turbochargers of different sizes, or an electric motor on the shaft.', sp.goal < target - 1e-6 ? 'この回転数では、どれだけ待っても、求める過給圧に達するだけの排気をエンジンが供給できません。ターボが働き始める回転数より下です。' : '技術者は、軽いホイール、二つに分けた渦巻き室、可変の羽根、大きさの違う二つのターボ、軸に付けた電動モーターなどで、この遅れを減らします。'));
    },
  };
})();
