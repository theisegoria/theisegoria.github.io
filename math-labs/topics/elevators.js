'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, G = 9.80665, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), rad = (d) => (d * PI) / 180;

  /* ---------------- models (no DOM) ----------------
   * Car of mass MC with rated load Q; counterweight MC + k Q. Out-of-balance force (L - k Q) g.
   * Motor power going up at speed v: F v / eta when the motor drives, F v eta when the load drives the motor.
   * Traction (Euler-Eytelwein): ropes do not slip while T1 / T2 <= exp(f alpha), with f = mu / sin(gamma / 2)
   * for a V groove of angle gamma and alpha the angle of wrap.
   * Safety gear: ropes part with the car descending at rated speed; it falls freely until the governor trips at
   * trip x rated speed, then wedges grip the rails and slow it at a fixed deceleration.
   */
  const MC = 1200, Q = 1000, ETA = 0.85;
  const cwMass = (k) => MC + k * Q;
  const unbalance = (load, k) => (load - k * Q) * G;                                                 // N, positive = car side heavier
  const motorPower = (load, k, v, up = true) => { const F = (up ? 1 : -1) * unbalance(load, k); return F >= 0 ? (F * v) / ETA : F * v * ETA; };
  const drumPower = (load, v) => ((MC + load) * G * v) / ETA;
  const tripEnergy = (load, k, h) => { const F = unbalance(load, k); return F >= 0 ? (F * h) / ETA : F * h * ETA; };   // J for one trip up
  const grooveF = (mu, gammaDeg) => mu / Math.sin(rad(gammaDeg) / 2);
  const tractionLimit = (mu, gammaDeg, wrapDeg) => Math.exp(grooveF(mu, gammaDeg) * rad(wrapDeg));
  function tensionRatio(load, k, acc = 0) { const car = MC + load, cw = cwMass(k); return car >= cw ? (car * (G + acc)) / (cw * (G - acc)) : (cw * (G + acc)) / (car * (G - acc)); }
  function fall(vr, trip, decelG, m = MC + Q, mu = 0.3) { const vt = trip * vr, t1 = (vt - vr) / G, d1 = (vt * vt - vr * vr) / (2 * G), a = decelG * G, t2 = vt / a, d2 = (vt * vt) / (2 * a), N = (m * (G + a)) / (4 * mu); const tr = []; for (let i = 0; i <= 40; i++) { const t = (t1 * i) / 40; tr.push([t, vr + G * t]); } for (let i = 1; i <= 40; i++) { const t = (t2 * i) / 40; tr.push([t1 + t, vt - a * t]); } return { vt, t1, d1, t2, d2, total: d1 + d2, N, tr }; }
  const wedgeLocks = (wedgeDeg, mu) => Math.tan(rad(wedgeDeg)) < mu;
  const freeFallSpeed = (h) => Math.sqrt(2 * G * h);
  const M = { MC, Q, ETA, cwMass, unbalance, motorPower, drumPower, tripEnergy, grooveF, tractionLimit, tensionRatio, fall, wedgeLocks, freeFallSpeed, G };
  (window.LabModels = window.LabModels || {}).elevators = M;

  /* ---------------- solid modelling: parts are gathered by material and drawn in one call each ---------------- */
  function workshop(S) {
    const TH = S.THREE, bins = new Map(), V = (p) => new TH.Vector3(p[0], p[1], p[2] || 0);
    const place = (geo, p, r, s) => geo.applyMatrix4(new TH.Matrix4().compose(V(p || [0, 0, 0]), new TH.Quaternion().setFromEuler(new TH.Euler(...(r || [0, 0, 0]))), V(s || [1, 1, 1])));
    // smooth normals only across edges flatter than the crease angle, so chamfers and corners stay crisp
    const crease = (geo, deg = 32) => {
      const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, n = p.count, c = Math.cos((deg * Math.PI) / 180), fn = new Float32Array(n), F = new Float32Array(n), out = new Float32Array(n * 3), map = new Map(), A = new TH.Vector3(), B = new TH.Vector3(), C = new TH.Vector3();
      const key = (i) => Math.round(p.getX(i) * 2e4) + ',' + Math.round(p.getY(i) * 2e4) + ',' + Math.round(p.getZ(i) * 2e4);
      for (let i = 0; i < n; i += 3) { A.fromBufferAttribute(p, i); B.fromBufferAttribute(p, i + 1); C.fromBufferAttribute(p, i + 2); B.sub(A); C.sub(A); B.cross(C); fn[i] = B.x; fn[i + 1] = B.y; fn[i + 2] = B.z; F[i] = B.length() || 1e-12; for (let k = 0; k < 3; k++) { const q = key(i + k); let l = map.get(q); if (!l) map.set(q, (l = [])); l.push(i); } }
      for (let i = 0; i < n; i += 3) for (let k = 0; k < 3; k++) { const l = map.get(key(i + k)); let x = 0, y = 0, z = 0; for (const j of l) if ((fn[i] * fn[j] + fn[i + 1] * fn[j + 1] + fn[i + 2] * fn[j + 2]) / (F[i] * F[j]) >= c) { x += fn[j]; y += fn[j + 1]; z += fn[j + 2]; } const m = Math.hypot(x, y, z) || 1, o = (i + k) * 3; out[o] = x / m; out[o + 1] = y / m; out[o + 2] = z / m; }
      g.setAttribute('normal', new TH.BufferAttribute(out, 3)); return g;
    };
    const merge = (list) => {
      let nv = 0, ni = 0, v = 0, k = 0; const col = list.some((g) => g.attributes.color); list.forEach((g) => { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; });
      const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), C = col ? new Float32Array(nv * 3).fill(1) : null, I = new Uint32Array(ni);
      list.forEach((g) => { const a = g.attributes, c = a.position.count; if (!a.normal) g.computeVertexNormals(); P.set(a.position.array.subarray(0, c * 3), v * 3); N.set(g.attributes.normal.array.subarray(0, c * 3), v * 3); if (a.uv) U.set(a.uv.array.subarray(0, c * 2), v * 2); if (a.color) C.set(a.color.array.subarray(0, c * 3), v * 3); if (g.index) for (let i = 0; i < g.index.count; i++) I[k++] = g.index.getX(i) + v; else for (let i = 0; i < c; i++) I[k++] = i + v; v += c; });
      const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.BufferAttribute(P, 3)); g.setAttribute('normal', new TH.BufferAttribute(N, 3)); g.setAttribute('uv', new TH.BufferAttribute(U, 2)); if (C) g.setAttribute('color', new TH.BufferAttribute(C, 3)); g.setIndex(new TH.BufferAttribute(I, 1)); return g;
    };
    const put = (mat, geo, p, r, s) => { if (p || r || s) place(geo, p, r, s); if (!bins.has(mat)) bins.set(mat, []); bins.get(mat).push(geo); return geo; };
    const flush = (parent, o = {}) => { const made = []; bins.forEach((list, mat) => { const m = new TH.Mesh(merge(list), mat); m.castShadow = o.cast !== false && (mat.opacity ?? 1) >= 0.6; m.receiveShadow = true; if (o.order !== undefined) m.renderOrder = o.order; parent.add(m); made.push(m); }); bins.clear(); return made; };
    // a surface through a grid of points fn(i, j), i = 0..nu, j = 0..nv, with uv from uvf(i, j)
    const grid = (nu, nv, fn, uvf) => { const P = [], U = [], I = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const p = fn(i, j); P.push(p[0], p[1], p[2]); const u = uvf ? uvf(i, j, p) : [i / nu, j / nv]; U.push(u[0], u[1]); } for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; I.push(a, b, a + 1, b, b + 1, a + 1); } const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; };
    // a solid lofted through closed sections of equal length, ends capped, corners creased
    const loft = (secs, o = {}) => { const m = secs[0].length, P = [], I = []; secs.forEach((s) => s.forEach((q) => P.push(q[0], q[1], q[2]))); for (let i = 0; i + 1 < secs.length; i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + ((j + 1) % m), c = a + m, d = b + m; I.push(a, c, b, b, c, d); } if (o.caps !== false) for (const e of [0, secs.length - 1]) { const s = secs[e], ctr = s.reduce((q, r) => [q[0] + r[0] / m, q[1] + r[1] / m, q[2] + r[2] / m], [0, 0, 0]), k = P.length / 3; P.push(...ctr); for (let j = 0; j < m; j++) { const a = e * m + j, b = e * m + ((j + 1) % m); if (e) I.push(k, a, b); else I.push(k, b, a); } } const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(P, 3)); g.setIndex(I); return crease(g, o.crease ?? 32); };
    const shape = (pts, holes) => { const s = new TH.Shape(pts.map((q) => new TH.Vector2(q[0], q[1]))); (holes || []).forEach((h) => s.holes.push(new TH.Path(h.map((q) => new TH.Vector2(q[0], q[1]))))); return s; };
    const extrude = (pts, depth, o = {}) => crease(new TH.ExtrudeGeometry(shape(pts, o.holes), { depth, bevelEnabled: !!o.bevel, bevelSize: o.bevel || 0, bevelThickness: o.bevel || 0, bevelOffset: -(o.bevel || 0), bevelSegments: o.bs ?? 3, curveSegments: 12 }), o.crease ?? 32);
    const rrect = (w, d, r, k = 6) => { const P = []; for (const [sx, sy, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= k; i++) { const a = ((a0 + i / k) * Math.PI) / 2; P.push([sx * (w / 2 - r) + r * Math.cos(a), sy * (d / 2 - r) + r * Math.sin(a)]); } return P; };
    // a block centered at p with sizes w (x), d (y), h (z), vertical edges rounded by r and top and bottom edges by b
    const block = (mat, w, d, h, p, o = {}) => { const b = o.b ?? 0, g = o.r || b ? place(extrude(rrect(w, d, Math.max(o.r ?? b, b, 1e-4), o.k ?? 5), h - 2 * b, { bevel: b, bs: o.bs ?? 2 }), [0, 0, -h / 2 + b]) : new TH.BoxGeometry(w, d, h); return put(mat, g, p, o.rot); };
    const AX = { x: [0, 0, -Math.PI / 2], y: [0, 0, 0], z: [Math.PI / 2, 0, 0] };
    const rod = (mat, r, len, p, ax = 'z', o = {}) => put(mat, place(new TH.CylinderGeometry(o.r2 ?? r, r, len, o.seg ?? 28, 1, !!o.open), null, AX[ax]), p, o.rot);
    // from a to b, a round bar
    const bar = (mat, a, b, r, o = {}) => { const A = V(a), D = V(b).sub(A), len = D.length(), g = new TH.CylinderGeometry(o.r2 ?? r, r, len, o.seg ?? 12); g.applyQuaternion(new TH.Quaternion().setFromUnitVectors(new TH.Vector3(0, 1, 0), D.normalize())); return put(mat, g, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, ((a[2] || 0) + (b[2] || 0)) / 2]); };
    // a turned part: profile [radius, height] about an axis
    const turn = (mat, prof, p, ax = 'z', o = {}) => put(mat, crease(place(new TH.LatheGeometry(prof.map((q) => new TH.Vector2(Math.max(1e-5, q[0]), q[1])), o.seg ?? 40), null, AX[ax]), o.crease ?? 35), p, o.rot, o.scale);
    const pipe = (mat, pts, r, o = {}) => put(mat, new TH.TubeGeometry(new TH.CatmullRomCurve3(pts.map(V), !!o.closed, 'centripetal'), o.seg ?? pts.length * 6, r, o.radial ?? 10, !!o.closed), o.p, o.rot);
    const ball = (mat, r, p, s, o = {}) => put(mat, new TH.SphereGeometry(r, o.seg ?? 28, o.rows ?? 18), p, o.rot, s);
    return { TH, put, place, crease, merge, flush, grid, loft, extrude, shape, rrect, block, rod, bar, turn, pipe, ball };
  }
  // Catmull-Rom through points, k steps a span; the ends may be given phantom neighbors
  const spline = (P, k = 10, a = null, b = null) => { const e = P.length - 1, Q = [a || P[0].map((q, d) => 2 * q - P[1][d]), ...P, b || P[e].map((q, d) => 2 * q - P[e - 1][d])], out = []; for (let i = 1; i + 2 < Q.length; i++) for (let j = 0; j < k; j++) { const t = j / k, p = Q[i - 1], q = Q[i], r = Q[i + 1], s = Q[i + 2]; out.push(q.map((_, d) => 0.5 * (2 * q[d] + (r[d] - p[d]) * t + (2 * p[d] - 5 * q[d] + 4 * r[d] - s[d]) * t * t + (3 * q[d] - p[d] - 3 * r[d] + s[d]) * t * t * t))); } out.push(P[e].slice()); return out; };
  const table = (X, x) => { if (x <= X[0][0]) return X[0][1]; for (let i = 1; i < X.length; i++) if (x <= X[i][0]) { const u = (x - X[i - 1][0]) / (X[i][0] - X[i - 1][0]); return X[i - 1][1] + (X[i][1] - X[i - 1][1]) * u; } return X[X.length - 1][1]; };

  /* A standing figure 1.72 m tall, facing +x, feet at z = 0, painted part by part; c = [skin, hair, top, legs, shoes] */
  function figure(W, S, c, o = {}) {
    const TH = W.TH, list = [], add = (geo, col) => { const q = new TH.Color(col), n = geo.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[3 * i] = q.r; a[3 * i + 1] = q.g; a[3 * i + 2] = q.b; } geo.setAttribute('color', new TH.BufferAttribute(a, 3)); list.push(geo); };
    const oval = (rows, k = 18) => W.loft(rows.map(([z, dx, wy, x0 = 0]) => L.seq(k, (i) => { const a = (TAU * i) / k, c1 = Math.cos(a), s1 = Math.sin(a); return [x0 + dx * Math.sign(c1) * Math.abs(c1) ** 0.85, wy * Math.sign(s1) * Math.abs(s1) ** 0.85, z]; })), { crease: 60 });
    const limb = (pts, r) => W.grid(pts.length - 1, 10, (i, j) => { const a = (TAU * j) / 10; return [pts[i][0] + r[i] * Math.cos(a), pts[i][1] + r[i] * Math.sin(a), pts[i][2]]; }), orb = (r, p, s) => W.place(new TH.SphereGeometry(r, 16, 12), p, null, s);
    for (const s of [1, -1]) {
      add(orb(1, [0.045, s * 0.085, 0.045], [0.135, 0.047, 0.05]), c[4]);
      add(limb([[0.0, s * 0.085, 0.05], [-0.005, s * 0.087, 0.3], [0.005, s * 0.088, 0.47], [0.008, s * 0.09, 0.66], [0, s * 0.088, 0.88]], o.skirt ? [0.04, 0.052, 0.05, 0.06, 0.07] : [0.056, 0.064, 0.066, 0.08, 0.092]), o.skirt ? c[0] : c[3]);
      add(limb([[0.0, s * 0.19, 1.425], [-0.012, s * 0.225, 1.36], [-0.02, s * 0.245, 1.16], [0.0, s * 0.25, 1.1], [0.05, s * 0.24, 0.9]], [0.02, 0.05, 0.043, 0.04, 0.03]), c[2]); add(orb(0.042, [0.062, s * 0.238, 0.85], [0.9, 0.62, 1.25]), c[0]);
    }
    add(oval(o.skirt ? [[0.56, 0.15, 0.2], [0.75, 0.13, 0.18], [0.93, 0.115, 0.165], [1.04, 0.095, 0.14]] : [[0.8, 0.09, 0.15], [0.88, 0.112, 0.168], [0.97, 0.105, 0.158], [1.04, 0.098, 0.146]]), c[3]);
    add(oval([[0.93, 0.112, 0.166], [1.04, 0.1, 0.148], [1.14, 0.103, 0.15], [1.27, 0.118, 0.178], [1.37, 0.108, 0.196], [1.43, 0.082, 0.17], [1.468, 0.058, 0.09]]), c[2]);
    add(limb([[0, 0, 1.44], [0.004, 0, 1.5], [0.01, 0, 1.56]], [0.058, 0.05, 0.05]), c[0]); add(orb(1, [0.018, 0, 1.625], [0.094, 0.075, 0.112]), c[0]); add(orb(0.016, [0.112, 0, 1.612], [1, 0.8, 1.2]), c[0]);
    add(orb(1, [-0.004, 0, 1.652], o.skirt ? [0.1, 0.087, 0.1] : [0.097, 0.081, 0.093]), c[1]); if (o.skirt) add(orb(1, [-0.045, 0, 1.56], [0.058, 0.08, 0.115]), c[1]);
    return W.merge(list);
  }
  const CROWD = [[['#c99a76', '#2b2019', '#33548c', '#2c3440', '#1c1a18'], {}], [['#e3b896', '#5a3a22', '#a34a34', '#3b3f4a', '#2a211c'], { skirt: 1 }], [['#8a5c3f', '#17110e', '#8a7d63', '#33373d', '#1d1a18'], {}], [['#dcae8a', '#1d1713', '#4c7568', '#4a4038', '#231d19'], {}]];

  /* ================= 1. car and counterweight (3D) ================= */
  /* A three-stop traction lift for 13 people in section, in meters: storeys 3.2, car 1.6 x 1.4 inside with a 1.1 m door,
   * five ropes from the car over a 640 mm driving sheave and a 480 mm deflector to the counterweight. */
  const FLOORS = [0, 3.2, 6.4], TOP = 10, CX = -0.35, WX = 0.95, SH = { x: CX + 0.32, z: 11.02, r: 0.32 }, DF = { x: WX - 0.24, z: 10.52, r: 0.24 }, HITCH = 2.98, CWH = 2.62, cwAt = (z) => -0.72 + (FLOORS[2] - z);
  // angle at which the ropes leave the sheave for the deflector: the outer common tangent of the two circles
  const LEAVE = (() => { const dx = DF.x - SH.x, dz = DF.z - SH.z; return Math.acos((SH.r - DF.r) / Math.hypot(dx, dz)) + Math.atan2(dz, dx); })(), SLAB = 95;                // kg of one cast-iron filler
  // a trip of d meters at rated speed v with 1 m/s^2 of acceleration: duration, and distance gone at time t
  function trip(d, v, a = 1) { const vm = Math.min(v, Math.sqrt(a * d)), ta = vm / a, tc = (d - vm * ta) / vm, T1 = 2 * ta + tc; return { T: T1, vm, at: (t) => { t = clamp(t, 0, T1); return t < ta ? (a * t * t) / 2 : t < ta + tc ? (vm * ta) / 2 + vm * (t - ta) : d - (a * (T1 - t) ** 2) / 2; } }; }
  Object.assign(M, { FLOORS, SH, DF, LEAVE, HITCH, CWH, cwAt, trip, SLAB });

  function buildShaft(S) {
    const W = workshop(S), TH = W.TH, g = new TH.Group();                                              // 1 unit = 1 m
    const conc = S.mat('#b9b4aa', { rough: 0.95, coat: 0 }), cut = S.mat('#77726a', { rough: 1, coat: 0 }), plaster = S.mat('#ebe7de', { rough: 0.9, coat: 0 }), stone = S.mat('#6f7276', { rough: 0.45, coat: 0.3 }), floorM = S.mat('#c9b493', { rough: 0.5, coat: 0.35 }), steel = S.mat('#c6cace', { metal: 1, rough: 0.3 }), dark = S.mat('#43474d', { metal: 0.7, rough: 0.5, coat: 0.2 }), rail = S.mat('#9aa0a7', { metal: 0.95, rough: 0.34 }), brushed = S.mat('#d3d6da', { metal: 0.9, rough: 0.36 }), paint = S.mat('#35684f', { rough: 0.4, coat: 0.6 }), red = S.mat('#bd3b26', { rough: 0.42, coat: 0.5 }), yellow = S.mat('#d9a520', { rough: 0.5, coat: 0.3 }), iron = S.mat('#565a60', { metal: 0.55, rough: 0.62, coat: 0 }), oak = S.mat('#a9764a', { rough: 0.5, coat: 0.4 }), lamp = S.mat('#fff4dc', { glow: S.dark ? 1.1 : 0.7, glowColour: '#ffeec8', coat: 0 }), leaf = S.mat('#4d7a46', { rough: 0.7, coat: 0.2 }), pot = S.mat('#ded8cc', { rough: 0.6 }), rubber = S.mat('#22242a', { rough: 0.8, coat: 0 });
    const Y0 = -1.02, Y1 = 1.15, XL = -4.9, box = (m, x0, x1, y0, y1, z0, z1, o) => W.block(m, x1 - x0, y1 - y0, z1 - z0, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], o);
    // masonry standing on the cutting plane shows a darker cut face
    const mas = (m, x0, x1, y0, y1, z0, z1) => { box(m, x0, x1, y0, y1, z0, z1); if (Math.abs(y0 - Y0) < 1e-6) W.put(cut, new TH.PlaneGeometry(x1 - x0, z1 - z0).rotateX(PI / 2), [(x0 + x1) / 2, Y0 - 0.002, (z0 + z1) / 2]); };
    /* shaft, storeys, lobbies */
    mas(conc, -1.53, 1.43, Y0, Y1 + 0.18, -1.45, -1.25); mas(conc, 1.25, 1.43, Y0, Y1 + 0.18, -1.25, TOP); mas(conc, -1.53, -1.35, Y0, Y1 + 0.18, -1.25, 0); box(conc, -1.35, 1.25, Y1, Y1 + 0.18, -1.25, TOP);
    // the slab over the shaft, with slots for the ropes
    for (const [x0, x1] of [[-1.53, CX - 0.1], [CX + 0.1, WX - 0.1], [WX + 0.1, 1.43]]) mas(conc, x0, x1, Y0, Y1 + 0.18, TOP, TOP + 0.2); for (const x of [CX, WX]) box(conc, x - 0.1, x + 0.1, 0.14, Y1 + 0.18, TOP, TOP + 0.2);
    FLOORS.forEach((z, i) => {
      mas(conc, XL, -1.35, Y0, Y1 + 0.18, z - 0.26, z - 0.03); box(floorM, XL, -1.35, Y0, Y1, z - 0.03, z); W.put(cut, new TH.PlaneGeometry(-1.35 - XL, 0.03).rotateX(PI / 2), [(XL - 1.35) / 2, Y0 - 0.002, z - 0.015]);
      const zt = i < 2 ? FLOORS[i + 1] - 0.26 : TOP; box(plaster, XL, -1.53, Y1, Y1 + 0.18, z, zt); box(stone, XL, -1.53, Y1 - 0.015, Y1, z, z + 0.1);
      mas(plaster, -1.53, -1.35, Y0, -0.55, z, zt); box(plaster, -1.53, -1.35, 0.55, Y1, z, zt); box(plaster, -1.53, -1.35, -0.55, 0.55, z + 2.1, zt);
      for (const s of [1, -1]) box(brushed, -1.56, -1.34, s > 0 ? 0.55 : -0.61, s > 0 ? 0.61 : -0.55, z, z + 2.16, { b: 0.008 }); box(brushed, -1.56, -1.34, -0.61, 0.61, z + 2.1, z + 2.16, { b: 0.008 }); box(steel, -1.36, -1.2, -0.62, 0.62, z - 0.05, z, {});
      box(brushed, -1.548, -1.53, 0.74, 0.86, z + 0.95, z + 1.25, { b: 0.006 }); W.rod(lamp, 0.026, 0.014, [-1.555, 0.8, z + 1.16], 'x', { seg: 20 }); W.rod(lamp, 0.026, 0.014, [-1.555, 0.8, z + 1.05], 'x', { seg: 20 });
      for (const x of [-4.1, -2.6]) W.rod(lamp, 0.13, 0.02, [x, 0.25, zt - 0.012], 'z', { seg: 28 });
    });
    mas(conc, XL, -1.35, Y0, Y1 + 0.18, TOP, TOP + 0.2);
    { const cv = document.createElement('canvas'); cv.width = 768; cv.height = 256; const q = cv.getContext('2d'); q.clearRect(0, 0, 768, 256); q.fillStyle = '#8f8a80'; q.font = '600 236px system-ui, sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; ['1', '2', '3'].forEach((s, i) => q.fillText(s, 128 + 256 * i, 138)); const t = new TH.CanvasTexture(cv); t.colorSpace = TH.SRGBColorSpace; t.anisotropy = 8; const m = S.mat('#ffffff', { map: t, opacity: 0.99, rough: 1, coat: 0 }); FLOORS.forEach((z, i) => W.put(m, W.grid(1, 1, (a, b) => [-3.95 + 1.15 * a, Y1 - 0.004, z + 1.05 + 1.15 * b], (a, b) => [(i + a) / 3, b]))); }
    // a bench and a plant for scale
    box(oak, -4.5, -3.1, 0.62, 1.04, FLOORS[0] + 0.4, FLOORS[0] + 0.46, { b: 0.012 }); for (const x of [-4.35, -3.25]) box(dark, x - 0.02, x + 0.02, 0.66, 1.0, 0, 0.4); { const px = -4.45, py = 0.72, z = FLOORS[1]; W.turn(pot, [[0, 0], [0.13, 0], [0.18, 0.36], [0.17, 0.38], [0.155, 0.36], [0, 0.34]], [px, py, z], 'z', { seg: 32 }); for (let i = 0; i < 34; i++) { const a = i * 2.39996, e = 0.35 + 0.95 * ((i * 0.6180339) % 1), l = 0.3 + 0.34 * ((i * 0.754877) % 1), tip = [px + l * Math.cos(e) * Math.cos(a), py + 0.75 * l * Math.cos(e) * Math.sin(a), z + 0.42 + 0.42 * ((i * 0.5497) % 1) + l * Math.sin(e)], b0 = [px, py, z + 0.34 + 0.3 * ((i * 0.5497) % 1)]; W.bar(leaf, b0, tip, 0.005, { seg: 5 }); W.put(leaf, new TH.SphereGeometry(1, 10, 6), tip, [0, -e * 0.6, a], [0.11, 0.045, 0.012]); } }
    /* rails: T sections with the blade toward the car, on brackets */
    const tee = (x, y, s, k, z1) => { const P = [[-0.045, 0], [0.045, 0], [0.045, 0.009], [0.008, 0.012], [0.008, 0.062], [-0.008, 0.062], [-0.008, 0.012], [-0.045, 0.009]].map(([a, b]) => [a * k, -s * b * k]); W.put(rail, W.extrude(P, z1 + 1.2), [x, y, -1.22]); };
    tee(CX, 1.02, 1, 1.2, 9.7); tee(CX, -1.0, -1, 1.2, 9.7); tee(WX, 0.72, 1, 1, 9.7); tee(WX, -0.72, -1, 1, 9.7); for (let z = -0.5; z < 9.6; z += 1.6) { box(dark, CX - 0.09, CX + 0.09, 1.02, Y1, z, z + 0.06); for (const y of [0.72, -0.72]) box(dark, WX + 0.02, 1.25, y - 0.03, y + 0.03, z, z + 0.05); }
    /* pit: buffers */
    for (const [x, y, h] of [[CX - 0.02, 0.42, 0.62], [CX - 0.02, -0.42, 0.62], [WX, 0, 0.42]]) { W.turn(yellow, [[0, 0], [0.12, 0], [0.12, 0.03], [0.07, 0.04], [0.07, h * 0.55], [0, h * 0.55]], [x, y, -1.25], 'z', { seg: 28 }); W.rod(steel, 0.036, h * 0.45, [x, y, -1.25 + h * 0.74], 'z', { seg: 20 }); W.turn(rubber, [[0, 0], [0.075, 0], [0.075, 0.03], [0.05, 0.05], [0, 0.05]], [x, y, -1.25 + h - 0.05], 'z', { seg: 24 }); }
    /* machine room: beams, gearless motor with its brake, deflector, governor, controller */
    const zM = TOP + 0.2; for (const y of [-0.3, 0.62]) { box(dark, -0.62, 1.24, y - 0.055, y + 0.055, zM, zM + 0.018); box(dark, -0.62, 1.24, y - 0.055, y + 0.055, zM + 0.142, zM + 0.16); box(dark, -0.62, 1.24, y - 0.008, y + 0.008, zM + 0.018, zM + 0.142); }
    const mz = SH.z; W.turn(paint, [[0, 0], [0.3, 0], [0.34, 0.03], [0.34, 0.5], [0.31, 0.55], [0.18, 0.57], [0.17, 0.62], [0, 0.62]], [SH.x, 0.15, mz], 'y', { seg: 64 }); for (let i = 0; i < 40; i++) { const a = (TAU * i) / 40; if (Math.sin(a) < -0.72) continue; W.block(paint, 0.03, 0.4, 0.008, [SH.x + 0.35 * Math.cos(a), 0.42, mz + 0.35 * Math.sin(a)], { rot: [0, -a, 0] }); }
    for (const y of [0.24, 0.6]) { box(paint, SH.x - 0.3, SH.x + 0.3, y - 0.03, y + 0.03, zM + 0.16, mz - 0.1, {}); } box(paint, SH.x - 0.34, SH.x + 0.34, 0.18, 0.66, zM + 0.16, zM + 0.2, { b: 0.006 }); box(paint, SH.x - 0.11, SH.x + 0.11, 0.3, 0.52, mz + 0.32, mz + 0.45, { b: 0.015 });
    box(paint, SH.x - 0.07, SH.x + 0.07, -0.33, -0.27, zM + 0.16, mz + 0.05, { b: 0.01 }); W.rod(paint, 0.09, 0.07, [SH.x, -0.3, mz], 'y', { seg: 36 }); W.rod(steel, 0.05, 0.6, [SH.x, -0.08, mz], 'y', { seg: 28 });
    for (const s of [1, -1]) box(red, SH.x + s * 0.27 - 0.045, SH.x + s * 0.27 + 0.045, -0.235, -0.115, mz - 0.09, mz + 0.09, { b: 0.01 });
    for (const y of [-0.3, 0.3]) { box(dark, DF.x - 0.05, DF.x + 0.05, y > 0 ? 0.12 : -0.17, y > 0 ? 0.16 : -0.13, zM + 0.16, DF.z + 0.06, {}); } W.rod(steel, 0.035, 0.36, [DF.x, 0, DF.z], 'y', { seg: 24 }); box(dark, DF.x - 0.06, DF.x + 0.06, -0.36, 0.68, zM + 0.16, zM + 0.19);
    box(S.mat('#d8dadd', { rough: 0.45, coat: 0.5 }), -2.35, -1.75, 0.62, 1.02, zM, zM + 1.5, { b: 0.02 }); box(dark, -2.3, -1.8, 0.612, 0.62, zM + 0.1, zM + 1.4); for (let i = 0; i < 4; i++) W.rod(i ? lamp : red, 0.018, 0.02, [-2.2 + 0.1 * i, 0.605, zM + 1.25], 'y', { seg: 16 });
    const GV = { x: -1.12, y: -0.84, r: 0.13, zt: zM + 0.3, zb: -0.86 }; box(dark, GV.x - 0.12, GV.x + 0.12, GV.y + 0.05, GV.y + 0.09, zM, GV.zt + 0.02, {}); W.rod(steel, 0.02, 0.2, [GV.x, GV.y + 0.02, GV.zt], 'y', { seg: 20 }); box(dark, GV.x - 0.03, 1.2, GV.y + 0.05, GV.y + 0.07, GV.zb - 0.02, GV.zb + 0.02);
    W.flush(g);
    const spin = (x, y, z) => { const m = new TH.Group(); m.position.set(x, y, z); g.add(m); return m; };
    // grooved wheels: rim with five V grooves for the ropes, web with lightening holes
    const wheel = (m, r, mat, w = 0.2, holes = 6) => { const G = [[r - 0.06, -w / 2], [r + 0.012, -w / 2], [r + 0.012, -0.078]]; for (let k = -2; k <= 2; k++) G.push([r + 0.012, 0.03 * k - 0.0125], [r - 0.008, 0.03 * k], [r + 0.012, 0.03 * k + 0.0125]); G.push([r + 0.012, 0.078], [r + 0.012, w / 2], [r - 0.06, w / 2], [r - 0.06, -w / 2]); W.turn(mat, G, null, 'y', { seg: 72, crease: 20 }); const C = L.seq(64, (i) => [(r - 0.05) * Math.cos((TAU * i) / 64), (r - 0.05) * Math.sin((TAU * i) / 64)]), H = L.seq(holes, (k) => L.seq(20, (i) => [r * 0.52 * Math.cos((TAU * k) / holes) + r * 0.17 * Math.cos((TAU * i) / 20), r * 0.52 * Math.sin((TAU * k) / holes) + r * 0.17 * Math.sin((TAU * i) / 20)])); W.put(mat, W.extrude(C, 0.04, { holes: H }).rotateX(PI / 2), [0, 0.02, 0]); W.rod(mat, r * 0.26, w * 0.9, [0, 0, 0], 'y', { seg: 32 }); W.flush(m); };
    const sheave = spin(SH.x, 0, SH.z), defl = spin(DF.x, 0, DF.z); wheel(sheave, SH.r, steel); wheel(defl, DF.r, rail, 0.18, 5); W.rod(red, 0.27, 0.03, [0, -0.175, 0], 'y', { seg: 56 }); for (let k = 0; k < 6; k++) W.rod(steel, 0.013, 0.02, [0.2 * Math.cos((TAU * k) / 6), -0.198, 0.2 * Math.sin((TAU * k) / 6)], 'y', { seg: 12 }); W.flush(sheave);
    const gov = [GV.zt, GV.zb].map((z, i) => { const m = spin(GV.x, GV.y, z); W.turn(i ? dark : red, [[0, -0.02], [GV.r + 0.012, -0.02], [GV.r + 0.012, -0.011], [GV.r - 0.004, 0], [GV.r + 0.012, 0.011], [GV.r + 0.012, 0.02], [0, 0.02]], null, 'y', { seg: 44 }); for (const s of [1, -1]) W.block(i ? dark : yellow, 0.05, 0.016, 0.03, [s * 0.07, -0.028, 0], { b: 0.004 }); W.flush(m); return m; });
    /* the car: cabin with its near wall left off, sling, guide shoes, safety gear */
    const car = new TH.Group(); g.add(car); const cb = (m, x0, x1, y0, y1, z0, z1, o) => box(m, x0, x1, y0, y1, z0, z1, o);
    cb(dark, -1.12, 0.4, -0.82, 0.86, -0.12, -0.03); cb(stone, -1.12, 0.4, -0.82, 0.86, -0.03, 0); cb(brushed, -1.14, 0.4, -0.82, 0.86, 2.34, 2.42, { b: 0.01 }); cb(plaster, -1.1, 0.37, -0.8, 0.83, 2.325, 2.34);
    for (const x of [-0.72, 0.02]) for (const y of [-0.35, 0.4]) W.rod(lamp, 0.085, 0.016, [x, y, 2.322], 'z', { seg: 28 });
    for (let i = 0; i < 3; i++) cb(oak, -1.02 + 0.465 * i, -0.565 + 0.465 * i, 0.83, 0.86, 0.09, 2.3, { b: 0.006 }); cb(brushed, -1.1, 0.4, 0.835, 0.86, 0, 2.34); for (let i = 0; i < 3; i++) cb(brushed, 0.37, 0.4, -0.8 + 0.547 * i, -0.262 + 0.547 * i, 0.09, 2.3, { b: 0.006 }); cb(dark, 0.38, 0.4, -0.82, 0.86, 0, 2.34); cb(steel, -1.1, 0.37, 0.815, 0.83, 0, 0.08); cb(steel, 0.355, 0.37, -0.8, 0.83, 0, 0.08);
    W.bar(steel, [-0.95, 0.78, 0.92], [0.24, 0.78, 0.92], 0.018, { seg: 16 }); for (const x of [-0.8, 0.1]) W.bar(steel, [x, 0.78, 0.92], [x, 0.83, 0.92], 0.012); W.bar(steel, [0.32, -0.7, 0.92], [0.32, 0.7, 0.92], 0.018, { seg: 16 }); for (const y of [-0.55, 0.55]) W.bar(steel, [0.32, y, 0.92], [0.37, y, 0.92], 0.012);
    cb(brushed, -1.12, -1.09, -0.82, -0.55, 0, 2.34); cb(brushed, -1.12, -1.09, 0.55, 0.86, 0, 2.34); cb(brushed, -1.12, -1.09, -0.55, 0.55, 2.1, 2.34); cb(dark, -1.085, -1.075, 0.62, 0.78, 0.8, 1.5); for (let i = 0; i < 3; i++) W.rod(lamp, 0.018, 0.01, [-1.072, 0.7, 1.0 + 0.13 * i], 'x', { seg: 16 }); cb(steel, -1.2, -1.12, -0.62, 0.62, -0.05, 0);
    for (const s of [1, -1]) { const y = s > 0 ? 0.915 : -0.89; cb(dark, CX - 0.07, CX + 0.07, y - 0.012, y + 0.012, -0.36, 2.94); cb(dark, CX - 0.07, CX - 0.055, y - s * 0.03 - 0.018, y - s * 0.03 + 0.018, -0.36, 2.94); cb(dark, CX + 0.055, CX + 0.07, y - s * 0.03 - 0.018, y - s * 0.03 + 0.018, -0.36, 2.94); for (const z of [-0.2, 2.86]) cb(rubber, CX - 0.055, CX + 0.055, y + s * 0.012 - (s < 0 ? 0.045 : 0), y + s * 0.012 + (s > 0 ? 0.045 : 0), z - 0.07, z + 0.07, { b: 0.008 }); cb(red, CX - 0.13, CX + 0.13, y - 0.05, y + 0.05, -0.56, -0.34, { b: 0.012 }); for (const q of [1, -1]) W.put(steel, W.extrude([[0.018, 0], [0.05, 0], [0.032, 0.17], [0.018, 0.17]].map(([a, b]) => [q * a, b]), 0.05).rotateX(PI / 2), [CX, y - s * 0.02 + 0.045 * (s > 0 ? 1.4 : -0.4), -0.54]); }
    for (const x of [CX - 0.1, CX + 0.07]) { cb(dark, x, x + 0.03, -0.9, 0.925, 2.78, 2.94); cb(dark, x, x + 0.03, -0.9, 0.925, -0.34, -0.2); } cb(steel, CX - 0.07, CX + 0.07, -0.1, 0.1, 2.88, HITCH - 0.02, { b: 0.006 }); W.bar(red, [CX - 0.1, -0.93, -0.45], [GV.x + GV.r, GV.y, -0.45], 0.014, { seg: 12 });
    W.flush(car);
    const doorM = S.mat('#c3c7cc', { metal: 0.92, rough: 0.33 }), mkDoors = (parent, x, z) => [1, -1].map((s) => { const m = new TH.Group(); parent.add(m); m.position.set(x, 0, z); W.block(doorM, 0.03, 0.548, 2.08, [0, s * 0.275, 1.045], { b: 0.004 }); W.flush(m); m.userData.s = s; return m; }), carDoors = mkDoors(car, -1.16, 0), landing = FLOORS.map((z) => mkDoors(g, -1.31, z));
    const skins = CROWD.map(([c, o]) => figure(W, S, c, o)), cloth = S.mat('#ffffff', { vertexColors: true, rough: 0.85, coat: 0 }), SPOT = L.seq(15, (i) => [-0.83 + 0.45 * (i % 3) + 0.04 * Math.sin(i * 5.1), -0.6 + 0.3 * Math.floor(i / 3) + 0.03 * Math.sin(i * 3.7), PI + 0.5 * Math.sin(i * 2.3)]);
    const crowd = skins.map((geo, k) => { const own = SPOT.filter((_, i) => i < 13 && i % 4 === k), im = new TH.InstancedMesh(geo, cloth, own.length); own.forEach(([x, y, r], i) => im.setMatrixAt(i, new TH.Matrix4().compose(new TH.Vector3(x, y, 0), new TH.Quaternion().setFromAxisAngle(new TH.Vector3(0, 0, 1), r), new TH.Vector3(1, 1, 0.94 + 0.09 * ((i * 3 + k) % 3) / 2)))); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; car.add(im); return im; });
    const wait = (k, x, y, z, r) => { const m = new TH.Mesh(skins[k], cloth); m.position.set(x, y, z); m.rotation.z = r; m.castShadow = m.receiveShadow = true; g.add(m); }; wait(1, -2.25, 0.2, FLOORS[1], 0.25); wait(2, -2.7, -0.35, FLOORS[2], -0.1); wait(3, -2.35, 0.05, FLOORS[0], 0.12);
    /* the counterweight: a frame loaded with cast-iron slabs */
    const cw = new TH.Group(); g.add(cw); for (const y of [0.55, -0.55]) box(dark, WX - 0.05, WX + 0.05, y - 0.03, y + 0.03, 0, CWH - 0.06); box(dark, WX - 0.09, WX + 0.09, -0.58, 0.58, 0, 0.1); box(dark, WX - 0.09, WX + 0.09, -0.58, 0.58, CWH - 0.16, CWH - 0.06); box(steel, WX - 0.06, WX + 0.06, -0.1, 0.1, CWH - 0.06, CWH, { b: 0.006 }); for (const y of [0.6, -0.6]) for (const z of [0.12, CWH - 0.2]) box(rubber, WX - 0.045, WX + 0.045, y - 0.03, y + 0.03, z - 0.06, z + 0.06, { b: 0.006 }); W.flush(cw);
    const slabG = W.crease(W.place(W.extrude(W.rrect(0.24, 1.02, 0.03), 0.05, { bevel: 0.006 }), [0, 0, 0.006])), slabs = new TH.InstancedMesh(slabG, iron, 26); for (let i = 0; i < 26; i++) slabs.setMatrixAt(i, new TH.Matrix4().makeTranslation(WX, 0, 0.1 + 0.066 * i)); slabs.castShadow = slabs.receiveShadow = true; slabs.frustumCulled = false; cw.add(slabs);
    /* ropes: five over the sheave and the deflector; their hanging parts change length as the car moves */
    const ropeM = S.mat('#3b3f45', { metal: 0.7, rough: 0.45, coat: 0 }), RY = L.seq(5, (k) => 0.03 * (k - 2)), rr = 0.0095;
    for (const y of RY) { const P = []; for (let i = 0; i <= 24; i++) { const a = PI + ((LEAVE - PI) * i) / 24; P.push([SH.x + SH.r * Math.cos(a), y, SH.z + SH.r * Math.sin(a)]); } for (let i = 0; i <= 14; i++) { const a = LEAVE + ((0 - LEAVE) * i) / 14; P.push([DF.x + DF.r * Math.cos(a), y, DF.z + DF.r * Math.sin(a)]); } W.pipe(ropeM, P, rr, { seg: 110, radial: 8 }); } W.flush(g);
    const hang = new TH.InstancedMesh(new TH.CylinderGeometry(rr, rr, 1, 8).rotateX(PI / 2), ropeM, 10); hang.frustumCulled = false; hang.castShadow = true; g.add(hang);
    const MX = new TH.Matrix4(), setRopes = (z) => { const a = z + HITCH, b = cwAt(z) + CWH; RY.forEach((y, k) => { MX.makeScale(1, 1, SH.z - a).setPosition(CX, y, (SH.z + a) / 2); hang.setMatrixAt(k, MX); MX.makeScale(1, 1, DF.z - b).setPosition(WX, y, (DF.z + b) / 2); hang.setMatrixAt(5 + k, MX); }); hang.instanceMatrix.needsUpdate = true; };
    const govR = S.mat('c2', { rough: 0.5, coat: 0.2 }); for (const s of [1, -1]) W.rod(govR, 0.009, GV.zt - GV.zb, [GV.x + s * GV.r, GV.y, (GV.zt + GV.zb) / 2], 'z', { seg: 8 }); for (const [z, s] of [[GV.zt, 1], [GV.zb, -1]]) W.pipe(govR, L.seq(17, (i) => [GV.x + GV.r * Math.cos((PI * i) / 16), GV.y, z + s * GV.r * Math.sin((PI * i) / 16)]), 0.009, { seg: 40, radial: 8 }); W.flush(g);
    // the traveling cable: a loop of fixed length between the car floor and half-way up the back wall
    const cable = S.polyline([[0, 0, 0], [0, 0, 1]], { c: S.dark ? '#7b828c' : '#2a2d33', opacity: 1, w: 2.4, add: false }); g.add(cable); const setCable = (z) => { const zc = z - 0.12, zw = 4.7, zb = (zc + zw - 6.5) / 2, r = 0.19, y0 = 0.72, P = [[-0.95, y0, zc]]; for (let i = 0; i <= 14; i++) { const a = PI + (PI * i) / 14; P.push([-0.95, y0 + r + r * Math.cos(a), zb + r + r * Math.sin(a)]); } P.push([-0.95, y0 + 2 * r, zw]); cable.update(P); };
    S.add(g);
    return { car, cw, sheave, defl, gov, GV, crowd, slabs, setRopes, setCable, carDoors, landing };
  }
  D['elevator-shaft'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
      if (!st.frame || !st.frame.isConnected) { ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); st.row = L.h('div', 'lab-row is-wide', st.frame); st.c1 = L.h('div', 'lab-col', st.row); st.c2 = L.h('div', 'lab-col', st.row); st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1); st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2); st.leg = L.h('div', '', st.frame); }
      const load = v.n * 75, k = v.k / 100, F = unbalance(load, k), Pu = motorPower(load, k, v.v, true), Pd = motorPower(load, k, v.v, false), rise = FLOORS[2]; st.p = { n: v.n, k, v: v.v };
      L.setText(st.cap1, T(tx`A traction lift and its shaft cut open. The car (left) and a counterweight of iron slabs (right) hang from opposite ends of the same steel ropes, which pass over a grooved wheel driven by the motor at the top. Nothing winds up: the wheel only shifts rope from one side to the other, and the motor lifts only the difference between the two weights. The thin red loop is the governor rope, which trips the red safety gear under the car if it ever moves too fast. Ropes are drawn twice as thick as life.`, tx`昇降路を切り開いて見せた、トラクション式のエレベーターです。かご（左）と、鉄の板を重ねたつり合いおもり（右）が、同じ鋼のロープの両端につり下げられています。ロープは、最上部でモーターが回す溝付きの車にかかっています。何も巻き取りません。車は、ロープを一方からもう一方へ送るだけで、モーターが持ち上げるのは、二つの重さの差だけです。細い赤い輪は調速機のロープで、かごが速く動きすぎると、かごの下の赤い非常止め装置を作動させます。ロープは実物の 2 倍の太さで描いています。`));
      L.setText(st.cap2, T(tx`Power the motor needs to raise the car at \(${fmt(v.v, 1)}\) m/s against the load in it. With a counterweight equal to the car plus \(${fmt(v.k, 0)}\) per cent of its rated load (blue), the motor works hardest with the car full, does nothing at the balance point, and below it is driven by the falling counterweight and gives power back. The gray line is the same car wound up on a drum with no counterweight. Drag the gold point.`, tx`かごを \(${fmt(v.v, 1)}\) m/s で上げるのにモーターが必要とする仕事率を、かごの中の荷重に対して描いています。つり合いおもりが、かごの重さに定格荷重の \(${fmt(v.k, 0)}\) % を加えたものであるとき（青）、モーターは満員のときに最も働き、つり合う点では何もせず、それより下では、下がるつり合いおもりに回されて電力を戻します。灰色の線は、つり合いおもりなしでドラムに巻き上げる場合です。金色の点をドラッグしてください。`));
      st.g2.replaceChildren();
      const ymax = Math.max(48, Math.ceil((drumPower(1000, v.v) / 1000) * 1.18 / 10) * 10), ymin = Math.min(-12, -Math.ceil((Math.abs(motorPower(0, k, v.v)) / 1000) * 1.1 / 5) * 5), g = L.fig(st.g2, { x: [0, 1000], y: [ymin, ymax], aspect: 0.95, maxH: 440, pad: { l: 44, r: 26, t: 14, b: 44 }, xlabel: T('load in the car (kg)', 'かごの中の荷重（kg）'), ylabel: T('motor power going up (kW)', '上昇時のモーターの仕事率（kW）'), ticksX: [0, 250, 500, 750, 1000].map((q) => [q, String(q)]) });
      g.hline(0, { c: 'muted' }); g.line(L.sample(0, 1000, 40, (q) => drumPower(q, v.v) / 1000), { c: 'muted', w: 1.4 }); g.line(L.sample(0, 1000, 100, (q) => motorPower(q, k, v.v) / 1000), { c: 'c1', w: 2.8 }); g.seg([k * Q, ymin], [k * Q, ymax * 0.88], { c: 'c3', w: 1.4, dash: '4 3' });
      g.handle(load, Pu / 1000, { c: 'hl', axis: 'x', bounds: [0, 975, ymin, ymax], label: T('passengers', '乗客'), onDrag: (x) => ctx.set('n', clamp(Math.round(x / 75), 0, 13)) });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('with the counterweight', 'つり合いおもりがある場合') }, { c: 'muted', label: T('wound on a drum', 'ドラムに巻き上げる場合') }, { c: 'c3', dash: true, label: T('balance point', 'つり合う点') }]);
      ctx.readout([
        { k: T('car and passengers', 'かごと乗客'), v: tx`\(${fmt(MC + load, 0)}\ \mathrm{kg}\)` },
        { k: T('counterweight', 'つり合いおもり'), v: tx`\(${fmt(cwMass(k), 0)}\ \mathrm{kg}\)` },
        { k: T('out of balance', 'つり合いの差'), v: tx`\(${fmt(Math.abs(F) / G, 0)}\ \mathrm{kg}\ \text{${T(F >= 0 ? 'on the car side' : 'on the counterweight side', F >= 0 ? 'かご側が重い' : 'おもり側が重い')}}\)`, tone: 'key' },
        { k: T('motor power: going up, going down', 'モーターの仕事率：上昇、下降'), v: tx`\(${fmt(Pu / 1000, 1)},\ ${fmt(Pd / 1000, 1)}\ \mathrm{kW}\)` },
        { k: T('the same on a drum', 'ドラム式での同じ値'), v: tx`\(${fmt(drumPower(load, v.v) / 1000, 1)}\ \mathrm{kW}\)` },
        { k: T('energy to climb ' + rise + ' m', rise + ' m 上がるエネルギー'), v: tx`\(${fmt(tripEnergy(load, k, rise) / 3600, 1)}\ \mathrm{Wh}\)`, tone: 'good' },
      ], T('Lifts spend most of their lives nearly empty or half full, so the counterweight is set to balance a car a little under half loaded. The fullest and the emptiest trips then ask the same of the motor.', 'エレベーターは、ほとんどの時間を、空に近いか半分程度の荷重で動いています。そのため、つり合いおもりは、定格の半分より少し少ない荷重のかごとつり合うように決められます。こうすると、満員のときと空のときで、モーターにかかる負担が同じになります。'));
      const phone = (ctx.host.clientWidth || 900) < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 1.5 : 1.42, maxH: 800, camera: [-11.6, -29.5, 9.6], target: [-1.62, 0, 5.12], fov: 26, keyDir: [-0.5, -0.95, 0.95],
        label: T('3D lift shaft in section with car, counterweight and machine. Drag to rotate.', 'かご、つり合いおもり、巻上機が見えるエレベーターの昇降路の 3D 断面。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; S.backdrop(); st.sh = buildShaft(S); st.from = 0; st.to = 2; st.t = S.reduced() ? 99 : 0; st.z = 0; st.stops = 0; S._floorZ = -1.47;
          const lab = (s2, p, to, o) => S.label(s2, p, { small: true, to, ...o });
          lab(T('motor and sheave', 'モーターと綱車'), [-2.6, -0.6, 12.0], [-0.16, -0.12, 11.16], { align: 'end' }); lab(T('governor rope', '調速機ロープ'), [-2.7, -1.0, 10.75], [-1.25, -0.84, 9.7], { align: 'end' }); st.lc = lab(T('counterweight', 'つり合いおもり'), [2.05, -1, 6], [1.1, -0.5, 6]); st.ls = lab(T('safety gear', '非常止め装置'), [2.05, -1, -0.4], [-0.25, -0.95, -0.45]); lab(T('buffer', '緩衝器'), [2.05, -1, -1.1], [0.98, -0.05, -0.95]);
          const NEXT = [2, 1, 0, 2, 0, 1];
          const draw = (dt) => { const m = st.sh, q = st.p; st.t += dt; const run = trip(Math.abs(FLOORS[st.to] - FLOORS[st.from]) || 0.01, q.v), dir = Math.sign(FLOORS[st.to] - FLOORS[st.from]), tm = st.t; if (S.reduced()) { st.z = FLOORS[1]; } else st.z = FLOORS[st.from] + dir * run.at(tm);
            // doors: open for a second after the car stops, wait, close, then the next trip
            const sm = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, td = tm - run.T - 0.25, op = S.reduced() ? 1 : sm(td / 0.9) - sm((td - 2.3) / 1.0); if (!S.reduced() && td > 3.6) { st.from = st.to; st.stops++; st.to = NEXT[(st.stops + NEXT.length - 1) % NEXT.length]; if (st.to === st.from) st.to = (st.from + 1) % 3; st.t = 0; }
            const here = S.reduced() ? 1 : st.to; m.carDoors.forEach((d) => { d.position.y = d.userData.s * 0.53 * op; }); m.landing.forEach((pr, i) => pr.forEach((d) => { d.position.y = d.userData.s * 0.53 * (i === here ? op : 0); }));
            m.car.position.z = st.z; const zc = cwAt(st.z); m.cw.position.z = zc; m.sheave.rotation.y = st.z / SH.r; m.defl.rotation.y = st.z / DF.r; m.gov.forEach((w) => { w.rotation.y = -st.z / m.GV.r; }); m.setRopes(st.z); m.setCable(st.z);
            m.crowd.forEach((im, i) => { let c = 0; for (let j = i; j < q.n; j += 4) c++; im.count = Math.min(c, im.instanceMatrix.count); im.visible = c > 0; }); m.slabs.count = Math.min(26, Math.round(cwMass(q.k) / SLAB));
            const ls = clamp(zc + 1.0, 0.4, 7.5); st.lc.set([2.05, -1, ls]); st.lc.point([1.08, -0.5, zc + 0.75]); st.ls.set([2.05, -1, Math.abs(st.z - 0.45 - ls) < 0.8 ? ls - 0.8 : Math.max(-0.45, st.z - 0.45)]); st.ls.point([-0.22, -0.95, st.z - 0.45]); };
          st.draw = draw; draw(0);
          S.animate((dt) => { if (S.reduced()) return false; draw(Math.min(0.05, dt || 0.016)); return true; });
        },
        update(S) { st.draw(0); S.invalidate(); },
        fallback() { st.flat = true; st.v3.replaceChildren(); const f2 = L.fig(st.v3, { x: [-5, 2.2], y: [-1.6, 11.8], equal: true, maxH: 560, axes: false, grid: false }); f2.rect(-1.45, -1.35, 2.8, 11.4, { c: 'ink', fill: 'none', w: 1.6 }); FLOORS.forEach((z) => f2.rect(-4.9, z - 0.26, 3.45, 0.26, { c: 'ink', fill: 'muted', fo: 0.4, w: 1 })); f2.rect(-1.12, 3.2, 1.52, 2.42, { c: 'c1', fill: 'c1', fo: 0.3 }); f2.rect(0.82, cwAt(3.2), 0.26, CWH, { c: 'ink', fill: 'ink', fo: 0.7 }); f2.circle(SH.x, SH.z, SH.r, { c: 'ink', fill: 'muted', fo: 0.6, w: 1.6 }); f2.circle(DF.x, DF.z, DF.r, { c: 'ink', fill: 'muted', fo: 0.6, w: 1.4 }); f2.line([[CX, 3.2 + HITCH], [CX, SH.z]], { c: 'ink', w: 1.8 }); f2.line([[SH.x + SH.r * Math.cos(LEAVE), SH.z + SH.r * Math.sin(LEAVE)], [DF.x + DF.r * Math.cos(LEAVE), DF.z + DF.r * Math.sin(LEAVE)]], { c: 'ink', w: 1.8 }); f2.line([[WX, DF.z], [WX, cwAt(3.2) + CWH]], { c: 'ink', w: 1.8 }); },
      });
    },
  };

  /* ================= 2. why the ropes do not slip ================= */
  D['rope-traction'] = {
    render(ctx, v) {
      const load = v.load, k = 0.45, lim = tractionLimit(v.mu, v.gamma, v.wrap), act = tensionRatio(load, k, v.acc), full = tensionRatio(1.25 * Q, k, v.acc), empty = tensionRatio(0, k, v.acc), worst = Math.max(full, empty);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The largest ratio between the pull on the two sides of the wheel that friction can hold, against the angle of rope in contact with it. Friction on a wrapped rope multiplies round the wheel, so the limit grows exponentially with the angle. The blue curve is for a V groove of \(${fmt(v.gamma, 0)}\)°, which wedges the rope and raises the effective friction to \(${fmt(grooveF(v.mu, v.gamma), 2)}\); the gray curve is a plain round groove. Drag the gold point.`, tx`車の両側の引く力の比のうち、摩擦で支えられる最大の比を、ロープが車に接している角度に対して描いています。巻き付いたロープの摩擦は、車に沿って掛け算で増えるので、限界は角度とともに指数関数的に大きくなります。青い曲線は \(${fmt(v.gamma, 0)}\)° の V 溝の場合で、溝がロープを挟み込んで、実効的な摩擦係数を \(${fmt(grooveF(v.mu, v.gamma), 2)}\) に上げます。灰色の曲線は、単純な丸溝の場合です。金色の点をドラッグしてください。`));
      const a = L.fig(c1, { x: [90, 270], y: [1, 4.4], aspect: 0.7, maxH: 350, pad: { l: 44, r: 24, t: 14, b: 44 }, xlabel: T('angle of wrap (degrees)', '巻き付き角（度）'), ylabel: T('ratio of pulls that holds', '支えられる引く力の比') });
      a.hline(worst, { c: 'c2', dash: '5 4' }); a.line(L.sample(90, 270, 60, (q) => Math.min(4, Math.exp(v.mu * rad(q)))), { c: 'muted', w: 1.4 }); a.line(L.sample(90, 270, 60, (q) => Math.min(4, tractionLimit(v.mu, v.gamma, q))), { c: 'c1', w: 2.8 });
      a.handle(v.wrap, Math.min(4, lim), { c: 'hl', axis: 'x', bounds: [90, 270, 1, 4], label: T('angle of wrap', '巻き付き角'), onDrag: (x) => ctx.set('wrap', clamp(Math.round(x / 5) * 5, 90, 270)) });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The ratio the ropes actually have to hold against the load in the car, while it accelerates at \(${fmt(v.acc, 1)}\) m/s². It is worst at the two ends: an empty car, where the counterweight is much the heavier, and an overloaded one. The ropes grip as long as the red curve stays under the dashed limit.`, tx`かごが \(${fmt(v.acc, 1)}\) m/s² で加速しているときに、ロープが実際に支えなければならない比を、かごの中の荷重に対して描いています。最も厳しいのは両端です。つり合いおもりのほうがずっと重くなる空のかごと、荷重を超えたかごです。赤い曲線が破線の限界より下にある限り、ロープは滑りません。`));
      const b = L.fig(c2, { x: [0, 1250], y: [1, 4.4], aspect: 0.7, maxH: 350, pad: { l: 44, r: 24, t: 14, b: 44 }, xlabel: T('load in the car (kg)', 'かごの中の荷重（kg）'), ylabel: T('ratio of pulls needed', '必要な引く力の比') });
      b.hline(Math.min(4, lim), { c: 'c1', dash: '5 4' }); b.line(L.sample(0, 1250, 126, (q) => Math.min(4, tensionRatio(q, k, v.acc))), { c: 'c2', w: 2.8 }); b.dot(load, Math.min(4, act), { c: 'hl', r: 6 });
      L.legend(ctx.host, [{ c: 'c1', label: T('limit of grip, V groove', 'グリップの限界、V 溝') }, { c: 'muted', label: T('round groove', '丸溝') }, { c: 'c2', label: T('ratio needed; worst case', '必要な比、最も厳しい場合') }]);
      ctx.readout([
        { k: T('friction as the rope feels it', 'ロープが感じる摩擦係数'), v: tx`\(${fmt(grooveF(v.mu, v.gamma), 2)}\)` },
        { k: T('largest ratio the wheel can hold', '車が支えられる最大の比'), v: tx`\(${fmt(lim, 2)}\)`, tone: 'key' },
        { k: T('needed at this load', 'この荷重で必要な比'), v: tx`\(${fmt(act, 2)}\)` },
        { k: T('needed empty, and at 125 % load', '空のとき、125 % 荷重のときに必要な比'), v: tx`\(${fmt(empty, 2)},\ ${fmt(full, 2)}\)` },
        { k: T('margin in the worst case', '最も厳しい場合の余裕'), v: tx`\(\times${fmt(lim / worst, 2)}\)`, tone: lim > worst ? 'good' : 'warn' },
      ], T(lim > worst ? 'The ropes hold in every case. The same limit is also a safety feature: if the counterweight lands on its buffer the ropes go slack on that side and the wheel can no longer lift the car into the roof.' : 'The ropes would slip. More wrap, a sharper groove or a lighter car against its counterweight is needed.', lim > worst ? 'どの場合でも、ロープは滑りません。この限界は、安全のための仕組みでもあります。つり合いおもりが緩衝器に着くと、その側のロープがたるみ、車はもう、かごを天井まで持ち上げることができません。' : 'ロープが滑ります。巻き付き角を増やすか、溝を鋭くするか、つり合いおもりに対してかごを軽くする必要があります。'));
    },
  };

  /* ================= 3. the safety gear ================= */
  D['safety-gear'] = {
    render(ctx, v) {
      const f = fall(v.vr, v.trip, v.dg), locks = wedgeLocks(v.wedge, v.mu), tmax = (f.t1 + f.t2) * 1.15;
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Speed of a full car after every rope has parted while it was descending at \(${fmt(v.vr, 1)}\) m/s. It falls freely (red) until a governor, a small wheel turned by its own rope, senses \(${fmt(v.trip * 100, 0)}\) per cent of rated speed and locks. The car, still moving, pulls on the stopped rope, which lifts wedges under the car into the gap beside each guide rail. They jam, and friction on the rails brings the car to rest (blue). Drag the gold point.`, tx`毎秒 \(${fmt(v.vr, 1)}\) m で下降中に、すべてのロープが切れた後の、満員のかごの速さです。かごは自由落下し（赤）、専用のロープで回される小さな車である調速機が、定格速度の \(${fmt(v.trip * 100, 0)}\) % を検出して固定されるまで続きます。まだ動いているかごが、止まったロープを引き、それがかごの下のくさびを、ガイドレールの脇のすき間に引き上げます。くさびは食い込み、レールとの摩擦がかごを止めます（青）。金色の点をドラッグしてください。`));
      const a = L.fig(c1, { x: [0, tmax], y: [0, f.vt * 1.25], aspect: 0.7, maxH: 350, xlabel: T('time since the ropes parted (s)', 'ロープが切れてからの時間（秒）'), ylabel: T('downward speed (m/s)', '下向きの速さ（m/s）') });
      a.hline(v.vr, { c: 'muted', dash: '4 4' }); a.line(f.tr.slice(0, 41), { c: 'c2', w: 2.8 }); a.line(f.tr.slice(40), { c: 'c1', w: 2.8 }); a.line([[f.t1, f.vt], [tmax, f.vt + G * (tmax - f.t1)]].map((q) => [q[0], Math.min(f.vt * 1.25, q[1])]), { c: 'muted', w: 1.2 });
      a.handle(f.t1 + f.t2 / 2, f.vt / 2, { c: 'hl', axis: 'x', bounds: [f.t1, tmax, 0, f.vt * 1.25], label: T('how hard the wedges grip', 'くさびの効きの強さ'), onDrag: (x) => { const t2 = Math.max(0.02, 2 * (x - f.t1)); ctx.set('dg', clamp(Math.round((f.vt / t2 / G) * 20) / 20, 0.2, 2.5)); } });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Whether a wedge pulls itself in. Once it touches the rail, friction with the rail drags it further up its sloping seat, squeezing it harder. That happens only if the slope is gentler than the friction: a wedge angle below the curve grips harder the more the car pulls, and one above it is squeezed out. Each wedge then presses on the rail with the force shown.`, tx`くさびが自分で食い込むかどうかを示します。くさびがレールに触れると、レールとの摩擦が、くさびを傾いた座に沿ってさらに引き上げ、より強く締め付けます。これは、傾きが摩擦より緩やかなときだけ起こります。曲線より下のくさびの角度では、かごが引くほど強く食い込み、上では押し出されます。そのとき、それぞれのくさびは、図に示した力でレールを押します。`));
      const b = L.fig(c2, { x: [0.1, 0.6], y: [0, 38], aspect: 0.7, maxH: 350, pad: { l: 44, r: 24, t: 14, b: 44 }, xlabel: T('friction between wedge and rail', 'くさびとレールの間の摩擦係数'), ylabel: T('wedge angle (degrees)', 'くさびの角度（度）') });
      b.area(L.sample(0.1, 0.6, 50, (q) => (Math.atan(q) * 180) / PI), { c: 'c3', fo: 0.14, base: 0 }); b.line(L.sample(0.1, 0.6, 50, (q) => (Math.atan(q) * 180) / PI), { c: 'c3', w: 2.6 }); b.text(0.5, 6, T('self-locking', '自分で食い込む'), { small: true, anchor: 'middle' }); b.text(0.22, 30, T('slips out', '押し出される'), { small: true, anchor: 'middle' }); b.dot(v.mu, v.wedge, { c: 'hl', r: 6 });
      L.legend(ctx.host, [{ c: 'c2', label: T('free fall', '自由落下') }, { c: 'c1', label: T('gripping the rails', 'レールをつかんでいる') }, { c: 'muted', label: T('rated speed; with no safety gear', '定格速度、非常止め装置がない場合') }, { c: 'c3', label: T('steepest wedge that locks', '食い込む最も急なくさび') }]);
      ctx.readout([
        { k: T('governor trips at', '調速機が作動する速さ'), v: tx`\(${fmt(f.vt, 2)}\ \mathrm{m/s}\)` },
        { k: T('fall before it trips', '作動するまでの落下'), v: tx`\(${fmt(f.d1 * 100, 0)}\ \mathrm{cm},\ ${fmt(f.t1 * 1000, 0)}\ \mathrm{ms}\)`, tone: 'key' },
        { k: T('slide on the rails', 'レール上を滑る距離'), v: tx`\(${fmt(f.d2 * 100, 0)}\ \mathrm{cm}\ \text{${T('at', '、減速')}}\ ${fmt(v.dg, 2)}\,g\)`, tone: v.dg > 1 ? 'warn' : 'good' },
        { k: T('total, from break to rest', '切れてから止まるまでの合計'), v: tx`\(${fmt(f.total * 100, 0)}\ \mathrm{cm}\)` },
        { k: T('each of 4 wedge faces presses with', '4 つのくさびの面それぞれが押す力'), v: tx`\(${fmt(fall(v.vr, v.trip, v.dg, MC + Q, v.mu).N / 1000, 1)}\ \mathrm{kN}\)` },
        { k: T('this wedge', 'このくさび'), v: T(locks ? 'locks itself' : 'is pushed back out', locks ? '自分で食い込む' : '押し出される'), tone: locks ? 'good' : 'warn' },
      ], T('The safety gear needs no power and no signal: gravity trips it and the car’s own motion applies it. Passengers standing in the car feel their weight rise by the deceleration shown, which standards keep under about one \(g\).', '非常止め装置には、電力も信号も要りません。重力が作動させ、かご自身の動きが効かせます。かごの中に立っている乗客は、図に示した減速の分だけ体重が増えたように感じます。規格は、これを約 1 \(g\) 以下に抑えています。'));
    },
  };
})();
