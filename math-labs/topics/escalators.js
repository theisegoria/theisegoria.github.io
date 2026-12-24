'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, G = 9.80665, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), rad = (d) => (d * PI) / 180;

  /* ---------------- models (no DOM) ----------------
   * Steps are fixed to an endless chain every PITCH = 0.4 m. On a slope theta each step sits PITCH sin(theta) above
   * the last (the riser) and PITCH cos(theta) further on (the exposed tread).
   * Each step has a chain wheel and a trailing wheel set b behind and c below it. For the tread to stay level the
   * trailing wheel needs its own track, the chain track shifted by (-b, -c); measured square to the slope the two
   * tracks are c cos(theta) - b sin(theta) apart.
   * Chain path: flat, an arc of radius R up to theta, a straight, an arc back to level, flat; then round a wheel
   * and back underneath.
   * Capacity: v / PITCH steps a second, k people on each. Power: mass flow x g x rise / efficiency, plus idling.
   */
  const PITCH = 0.4, HALF = 0.375;
  const riser = (thetaDeg) => PITCH * Math.sin(rad(thetaDeg));
  const going = (thetaDeg) => PITCH * Math.cos(rad(thetaDeg));
  const trackGap = (b, c, thetaDeg) => c * Math.cos(rad(thetaDeg)) - b * Math.sin(rad(thetaDeg));
  function chainPath(thetaDeg, H = 3, R = 1.5, L1 = 2.6, L2 = 2.0, ds = 0.02) { const th = rad(thetaDeg), Ls = (H - 2 * R * (1 - Math.cos(th))) / Math.sin(th), segs = [[L1, 0], [R * th, 1 / R], [Ls, 0], [R * th, -1 / R], [L2, 0]], pts = []; let x = -L1, z = 0, a = 0, s = 0; pts.push({ x, z, a, s });
    for (const [len, k] of segs) { const n = Math.max(1, Math.round(len / ds)), h = len / n; for (let i = 0; i < n; i++) { const am = a + (k * h) / 2; x += Math.cos(am) * h; z += Math.sin(am) * h; a += k * h; s += h; pts.push({ x, z, a, s }); } }
    const top = pts[pts.length - 1], Lup = top.s, Lsemi = PI * HALF, total = 2 * Lup + 2 * Lsemi;
    const at = (q) => { q = ((q % total) + total) % total; if (q <= Lup) { const i = Math.min(pts.length - 2, Math.floor((q / Lup) * (pts.length - 1))), p0 = pts[i], p1 = pts[i + 1], u = (q - p0.s) / (p1.s - p0.s || 1); return { x: p0.x + (p1.x - p0.x) * u, z: p0.z + (p1.z - p0.z) * u, tan: p0.a + (p1.a - p0.a) * u, ang: 0, zone: 0 }; }
      if (q <= Lup + Lsemi) { const u = (q - Lup) / Lsemi, b = PI / 2 - u * PI; return { x: top.x + HALF * Math.cos(b), z: top.z - HALF + HALF * Math.sin(b), tan: -u * PI, ang: -u * PI, zone: 1 }; }
      if (q <= 2 * Lup + Lsemi) { const r = at(2 * Lup + Lsemi - q); return { x: r.x, z: r.z - 2 * HALF, tan: r.tan + PI, ang: -PI + r.tan, zone: 2, slope: r.tan }; }
      const u = (q - 2 * Lup - Lsemi) / Lsemi, b = -PI / 2 - u * PI; return { x: pts[0].x + HALF * Math.cos(b), z: pts[0].z - HALF + HALF * Math.sin(b), tan: -PI - u * PI, ang: -PI - u * PI, zone: 3 }; };
    return { pts, Lup, total, at, top, Ls }; }
  const capacity = (v, k, fill = 1) => (v / PITCH) * k * 3600 * fill;                                  // people per hour
  const liftPower = (perHour, H, eta = 0.8) => ((perHour / 3600) * 75 * G * H) / eta;                  // W
  const idlePower = (H) => 600 + 300 * H;
  const rideTime = (H, v, thetaDeg) => H / (v * Math.sin(rad(thetaDeg)));
  const M = { PITCH, riser, going, trackGap, chainPath, capacity, liftPower, idlePower, rideTime };
  (window.LabModels = window.LabModels || {}).escalators = M;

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

  /* ================= 1. the loop of steps (3D) ================= */
  /* Meters. A step's frame has its origin on the axle of the chain wheels: the tread is 120 above it, from 320 behind to
   * 80 ahead; the trailing wheels are 200 behind and 200 below. While treads stay level, the back edge of the next tread
   * moves round a step on a circle of one pitch, so the riser is an arc of that radius and the two never touch. */
  const TB = 0.08, TZ = 0.12, GAP = 0.005, MAXT = rad(36);
  const STEP = (() => { const r = PITCH - GAP, P = [[TB, TZ], [TB, TZ - 0.03]], a = (t) => [TB - r * Math.cos(t), TZ - r * Math.sin(t)]; P.push([-0.18, TZ - 0.035]); const e = a(MAXT); P.push([e[0] + 0.03, e[1] + 0.02], [e[0] + 0.02, e[1]]); for (let i = 12; i >= 0; i--) P.push(a((MAXT * i) / 12)); return P; })();
  // turn of the step (clockwise) when its axle has gone an angle a round the end wheel: held back while the lifted edge of the
  // tread would rise through the floor plate, as the trailing wheels' own track holds it in a real machine
  const turnAt = (a, lever) => { const d = HALF * (1 - Math.cos(a)) + TZ + 0.004, m = Math.hypot(lever, TZ); return d >= m ? a : Math.min(a, Math.asin(d / m) - Math.atan2(TZ, lever)); };
  // the loop, with the upper flat adjusted so that it holds a whole number of steps
  function loopOf(thetaDeg) { const p0 = chainPath(thetaDeg), n = Math.round(p0.total / PITCH), path = chainPath(thetaDeg, 3, 1.5, 2.6, 2 + (n * PITCH - p0.total) / 2); const pose = (q) => { const c = path.at(q), t = ((q % path.total) + path.total) % path.total, semi = PI * HALF; let w = 0; if (c.zone === 1) w = turnAt((t - path.Lup) / HALF, 0.32); else if (c.zone === 2) w = PI; else if (c.zone === 3) { const b = PI - (t - 2 * path.Lup - semi) / HALF; w = TAU - turnAt(b, TB); } return { x: c.x, z: c.z, w, zone: c.zone }; }; const place = (p, [a, b]) => { const c = Math.cos(p.w), s = Math.sin(p.w); return [p.x + a * c + b * s, p.z - a * s + b * c]; }; return { path, n, pose, place }; }
  const LINKS = 9, TEETH = 53;                                                                          // chain pitch 400 / 9 mm; 53 teeth of it fit the 375 mm wheel to 3 parts in 10 000
  Object.assign(M, { STEP, loopOf, turnAt, HALF });

  function buildEsc(S, thetaDeg) {
    const W = workshop(S), TH = W.TH, g = new TH.Group(), K = loopOf(thetaDeg), { path, n } = K, topX = path.top.x, topZ = path.top.z, X0 = path.pts[0].x;   // travel toward +x and up
    const M0 = buildEsc.mats && buildEsc.for === S ? buildEsc.mats : (buildEsc.for = S, buildEsc.mats = { alu: S.mat('#c4c8cd', { metal: 0.92, rough: 0.36 }), dark: S.mat('#33373c', { metal: 0.6, rough: 0.5, coat: 0.2 }), glass: S.mat('#cfe2ea', { rough: 0.04, coat: 1, opacity: 0.17 }), rubber: S.mat('#17181b', { rough: 0.55, coat: 0.25 }), yellow: S.mat('#e3b100', { rough: 0.55, coat: 0.1 }), steel: S.mat('#aeb4bb', { metal: 0.95, rough: 0.34 }), paint: S.mat('#35684f', { rough: 0.4, coat: 0.6 }), truss: S.mat('#7d858e', { metal: 0.35, rough: 0.55, coat: 0.2 }), stone: S.mat('#cfc9bd', { rough: 0.6, coat: 0.15 }), cut: S.mat('#77726a', { rough: 1, coat: 0 }), roller: S.mat('#e7e2d3', { rough: 0.5 }), cloth: S.mat('#ffffff', { vertexColors: true, rough: 0.85, coat: 0 }), c1: S.mat('c1', { rough: 0.45, coat: 0.3 }), c2: S.mat('c2', { rough: 0.45, coat: 0.3 }) }), Q = M0;
    const box = (m, x0, x1, y0, y1, z0, z1, o) => W.block(m, x1 - x0, y1 - y0, z1 - z0, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], o), XZ = (geo, y) => geo.rotateX(PI / 2).translate(0, y, 0);
    // passenger run sampled between two x values; ribbons and bars follow it
    const run = (x0, x1, k = 3) => path.pts.filter((q, i) => (i % k === 0 || i === path.pts.length - 1) && q.x >= x0 && q.x <= x1), beam = (m, P, y0, y1, z0, z1) => W.put(m, W.loft(P.map((q) => [[q.x, y0, q.z + z0], [q.x, y1, q.z + z0], [q.x, y1, q.z + z1], [q.x, y0, q.z + z1]]), { crease: 30 }));
    const CB0 = X0 + 0.75, CB1 = topX - 0.75, F0 = 0.142, F1 = topZ + 0.142;
    /* floors, plates and combs */
    for (const [x0, x1, z] of [[X0 - 1.75, X0 - 0.75, F0], [topX + 1.35, topX + 2.35, F1]]) { box(Q.stone, x0, x1, -1.15, 1.15, z - 0.05, z); box(Q.cut, x0, x1, -1.15, 1.15, z - 0.34, z - 0.05); }
    for (const [x0, x1, z, s] of [[X0 - 0.75, CB0 - 0.12, F0, 1], [CB1 + 0.12, topX + 1.35, F1, -1]]) { box(Q.steel, x0, x1, -0.7, 0.7, z - 0.012, z); for (let x = x0 + 0.04; x < x1 - 0.02; x += 0.05) box(Q.alu, x, x + 0.02, -0.66, 0.66, z, z + 0.003); const xe = s > 0 ? x1 : x0; W.put(Q.yellow, XZ(W.extrude([[xe, z - 0.012], [xe, z], [xe + s * 0.1, z - 0.008], [xe + s * 0.12, z - 0.013]], 1.0), 0.5)); }
    /* balustrades: deck, glass, handrail round the newels; the near skirt is left off */
    const B0 = X0 + 0.42, B1 = topX - 0.42, HR = 0.36, HZ = 1.08;
    for (const y of [-0.64, 0.64]) {
      const P = run(B0 - 0.36, B1 + 0.36); beam(Q.alu, P, y - 0.055, y + 0.055, y > 0 ? 0.17 : 0.17, 0.25); if (y > 0) beam(Q.steel, P, 0.525, 0.535, -0.02, 0.18);
      const G = run(B0, B1), rows = G.map((q) => [q.x, q.z]), up = [...rows.map(([x, z]) => [x, z + HZ - 0.03]), ...L.seq(13, (i) => { const a = PI / 2 - (PI * (i + 1)) / 14; return [B1 + (HR - 0.03) * Math.cos(a), topZ + HZ - HR + (HR - 0.03) * Math.sin(a)]; }), [B1 + 0.05, topZ + 0.25], ...rows.slice().reverse().map(([x, z]) => [x, z + 0.25]), [B0 - 0.05, 0.25], ...L.seq(13, (i) => { const a = -PI / 2 - (PI * (i + 1)) / 14; return [B0 + (HR - 0.03) * Math.cos(a), HZ - HR + (HR - 0.03) * Math.sin(a)]; })]; W.put(Q.glass, XZ(new TH.ShapeGeometry(W.shape(up)), y));
      const rail = [[B0 + 0.12, y, HZ - 2 * HR - 0.04], ...L.seq(15, (i) => { const a = -PI / 2 - (PI * i) / 14; return [B0 + HR * Math.cos(a), y, HZ - HR + HR * Math.sin(a)]; }), ...G.slice(1, -1).map((q) => [q.x, y, q.z + HZ]), ...L.seq(15, (i) => { const a = PI / 2 - (PI * i) / 14; return [B1 + HR * Math.cos(a), y, topZ + HZ - HR + HR * Math.sin(a)]; }), [B1 - 0.12, y, topZ + HZ - 2 * HR - 0.04]]; W.put(Q.rubber, W.loft(rail.map((p, i) => { const a = rail[Math.max(0, i - 1)], b = rail[Math.min(rail.length - 1, i + 1)], m = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, nx = -(b[2] - a[2]) / m, nz = (b[0] - a[0]) / m; return L.seq(14, (k) => { const t = (TAU * k) / 14, u = 0.022 * Math.sin(t), w = 0.04 * Math.cos(t); return [p[0] + nx * u, p[1] + w, p[2] + nz * u]; }); }), { crease: 70 }));
    }
    /* the truss behind and below the steps: chords, posts and diagonals, and cross-members under the return run */
    { const P = run(-99, 99, 20), lo = -1.12, hi = 0.0, y = 0.8; const T = [{ x: X0 - 0.75, z: 0 }, ...P.slice(1, -1), { x: topX + 1.35, z: topZ }]; for (const z of [lo, hi]) for (let i = 1; i < T.length; i++) W.bar(Q.truss, [T[i - 1].x, y, T[i - 1].z + z], [T[i].x, y, T[i].z + z], 0.034, { seg: 10 }); const posts = []; for (let i = 0; i < T.length; i++) if (!posts.length || T[i].x - posts[posts.length - 1].x > 0.8 || i === T.length - 1) posts.push(T[i]); posts.forEach((q, i) => { W.bar(Q.truss, [q.x, y, q.z + lo], [q.x, y, q.z + hi], 0.024, { seg: 10 }); W.bar(Q.truss, [q.x, -0.72, q.z + lo], [q.x, y, q.z + lo], 0.024, { seg: 10 }); if (i) { const r = posts[i - 1]; W.bar(Q.truss, [r.x, y, r.z + lo], [q.x, y, q.z + hi], 0.02, { seg: 8 }); } }); for (let i = 1; i < T.length; i++) W.bar(Q.truss, [T[i - 1].x, -0.72, T[i - 1].z + lo], [T[i].x, -0.72, T[i].z + lo], 0.03, { seg: 10 }); }
    /* the two tracks, as the wheels trace them: chain wheels blue, trailing wheels red */
    const trace = (pt) => { const P = []; for (let i = 0; i < 420; i++) { const p = K.place(K.pose((path.total * i) / 420), pt); P.push(p); } return P; };
    for (const [m, pt, y] of [[Q.c1, [0, 0], -0.60], [Q.c2, [-0.2, -0.2], -0.545], [Q.c1, [0, 0], 0.60], [Q.c2, [-0.2, -0.2], 0.5]]) W.pipe(m, trace(pt).map(([x, z]) => [x, y, z]), 0.011, { closed: true, seg: 840, radial: 6 });
    /* drive: motor and gearbox in the upper landing, a chain to the main shaft */
    const DX = topX + 0.86, DZ = topZ - 0.5, WZ = topZ - HALF; W.turn(Q.paint, [[0, 0], [0.12, 0], [0.15, 0.02], [0.15, 0.4], [0.12, 0.44], [0, 0.44]], [DX + 0.04, -0.42, DZ], 'y', { seg: 40 }); for (let i = 0; i < 9; i++) W.rod(Q.paint, 0.162, 0.008, [DX + 0.04, -0.36 + 0.04 * i, DZ], 'y', { seg: 40 }); W.block(Q.paint, 0.36, 0.34, 0.36, [DX, 0.18, DZ], { b: 0.03 }); W.rod(Q.steel, 0.03, 0.4, [DX, 0.5, DZ], 'y', { seg: 20 }); box(Q.dark, DX - 0.25, DX + 0.25, -0.45, 0.4, DZ - 0.24, DZ - 0.18);
    { const r1 = 0.24, r2 = 0.09, dx = DX - topX, dz = DZ - WZ, d = Math.hypot(dx, dz), base = Math.atan2(dz, dx), o = Math.acos((r1 - r2) / d), P = []; for (let i = 0; i <= 12; i++) { const a = base + o + ((TAU - 2 * o) * i) / 12; P.push([topX + r1 * Math.cos(a), 0.68, WZ + r1 * Math.sin(a)]); } for (let i = 0; i <= 8; i++) { const a = base - o + (2 * o * i) / 8; P.push([DX + r2 * Math.cos(a), 0.68, DZ + r2 * Math.sin(a)]); } P.push(P[0].slice()); for (let i = 1; i < P.length; i++) W.bar(Q.dark, P[i - 1], P[i], 0.016, { seg: 8 }); }
    W.flush(g);
    const gear = (m, r, N, y, w, mat) => { const P = []; for (let i = 0; i < N; i++) for (const [a, q] of [[-0.18, -1], [0.18, -1], [0.36, 0.35], [0.64, 0.35]]) P.push([(r + q * 0.012) * Math.cos((TAU * (i + a)) / N), (r + q * 0.012) * Math.sin((TAU * (i + a)) / N)]); const H = L.seq(6, (k) => L.seq(24, (i) => [r * 0.58 * Math.cos((TAU * k) / 6) + r * 0.2 * Math.cos((TAU * i) / 24), r * 0.58 * Math.sin((TAU * k) / 6) + r * 0.2 * Math.sin((TAU * i) / 24)])); W.put(mat, W.extrude(P, w, { holes: H, crease: 25 }).rotateX(PI / 2), [0, y + w / 2, 0]); };
    const wheels = [[topX, WZ, -(PI / 2 + path.Lup / HALF)], [X0, -HALF, PI / 2 - (2 * path.Lup + PI * HALF) / HALF]].map(([x, z, off]) => { const w = new TH.Group(); for (const y of [-0.57, 0.57]) gear(w, HALF, TEETH, y, 0.02, Q.steel); W.rod(Q.steel, 0.05, 1.24, null, 'y', { seg: 28 }); w.position.set(x, 0, z); W.flush(w); g.add(w); return { w, off }; });
    { const m = new TH.Group(); gear(m, 0.24, 32, 0.68, 0.02, Q.dark); W.flush(m); wheels[0].w.add(m); } const pin = new TH.Group(); gear(pin, 0.09, 12, 0.68, 0.02, Q.dark); W.flush(pin); pin.position.set(DX, 0, DZ); g.add(pin);
    /* one step, repeated: ribbed tread and riser, yellow edges, side frames, four wheels */
    const inst = (m, count) => { const parts = W.flush(new TH.Group()).map((q) => { const im = new TH.InstancedMesh(q.geometry, q.material, count); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; g.add(im); return im; }); return parts; };
    W.put(Q.alu, XZ(W.extrude(STEP, 0.96, { crease: 20 }), 0.48)); for (let i = 0; i < 31; i++) box(Q.dark, -0.27, 0.055, -0.442 + 0.0295 * i - 0.004, -0.442 + 0.0295 * i + 0.004, TZ - 0.004, TZ + 0.0035); for (const y of [-0.47, 0.47]) box(Q.yellow, -0.312, TB - 0.002, y - 0.02, y + 0.02, TZ - 0.004, TZ + 0.004); box(Q.yellow, -0.312, -0.272, -0.45, 0.45, TZ - 0.004, TZ + 0.004);
    for (const y of [-0.45, 0.45]) W.put(Q.truss, XZ(W.extrude([[0.06, 0.088], [-0.26, 0.085], [-0.232, -0.105], [-0.222, -0.225], [-0.178, -0.225], [-0.05, -0.04], [0.035, -0.035]], 0.02), y + 0.01));
    W.rod(Q.steel, 0.014, 1.22, [0, 0, 0], 'y', { seg: 12 }); for (const y of [-0.585, 0.585]) W.rod(Q.roller, 0.04, 0.022, [0, y + Math.sign(y) * 0.018, 0], 'y', { seg: 20 }); for (const y of [-0.5, 0.5]) { W.rod(Q.roller, 0.04, 0.03, [-0.2, y, -0.2], 'y', { seg: 20 }); W.rod(Q.steel, 0.012, 0.09, [-0.2, y, -0.2], 'y', { seg: 10 }); }
    const steps = inst(null, n), nl = n * LINKS; W.block(Q.dark, 0.052, 0.006, 0.02, [0, -0.012, 0]); W.block(Q.dark, 0.052, 0.006, 0.02, [0, 0.012, 0]); const links = inst(null, nl * 2);
    const people = CROWD.map(([c, o], i) => { const m = new TH.Mesh(figure(W, S, c, o), Q.cloth); m.castShadow = m.receiveShadow = true; g.add(m); return m; }), folk = [[0, 3, -0.24], [1, 9, 0.24], [2, 14, -0.22], [3, 14, 0.25], [1, 21, -0.24], [0, 27, 0.2]].map(([k, at, y], i) => { const m = i < 4 ? people[k] : people[k].clone(); if (i >= 4) g.add(m); return { m, at, y }; });
    S.add(g);
    const MX = new TH.Matrix4(), E = new TH.Euler(), QN = new TH.Quaternion(), PV = new TH.Vector3(), ONE = new TH.Vector3(1, 1, 1), put = (im, i, x, y, z, w) => { QN.setFromEuler(E.set(0, w, 0)); im.setMatrixAt(i, MX.compose(PV.set(x, y, z), QN, ONE)); };
    // people stand on the steps between the combs, and come and go on the landing plates
    const LEAD = 1.0, per = Math.ceil((path.Lup + 2 * LEAD) / PITCH);
    const set = (s) => { for (let i = 0; i < n; i++) { const p = K.pose(s + i * PITCH); for (const im of steps) put(im, i, p.x, 0, p.z, p.w); } const pl = PITCH / LINKS; for (let i = 0; i < nl; i++) { const a = path.at(s + i * pl), b = path.at(s + (i + 1) * pl), w = -Math.atan2(b.z - a.z, b.x - a.x); for (const [k, y] of [[0, -0.57], [1, 0.57]]) for (const im of links) put(im, i + k * nl, (a.x + b.x) / 2, y, (a.z + b.z) / 2, w); } for (const im of [...steps, ...links]) im.instanceMatrix.needsUpdate = true;
      wheels.forEach(({ w, off }) => { w.rotation.y = s / HALF + off; }); pin.rotation.y = ((s / HALF) * 32) / 12;
      folk.forEach(({ m, at, y }) => { const q = ((((s + at * PITCH) % (per * PITCH)) + per * PITCH) % (per * PITCH)) - LEAD, c = clamp(q, 0, path.Lup), p = path.at(Math.min(c, path.Lup - 1e-6)), x = p.x + (q - c) - 0.12, e = clamp(Math.min(q + LEAD, path.Lup + LEAD - q) / 0.35, 0, 1), sz = e * e * (3 - 2 * e); m.visible = sz > 0.02; m.scale.setScalar(Math.max(0.02, sz)); m.position.set(x, y, p.z + (x + 0.13 < CB0 || x - 0.1 > CB1 ? 0.146 : TZ + 0.004)); }); };
    const free = () => { S.scene.remove(g); g.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); }); };
    return { g, K, set, free };
  }
  function drawPair(host, thetaDeg) {
    const th = rad(thetaDeg), dx = PITCH * Math.cos(th), dz = PITCH * Math.sin(th), f = L.fig(host, { x: [-0.75, 0.6], y: [-0.4, 0.56], equal: true, maxH: 380, axes: false, grid: false }), mm = (q) => fmt(q * 1000, 0);
    for (const [x, z] of [[-dx, -dz], [0, 0], [dx, dz]]) f.poly(STEP.map(([a, b]) => [a + x, b + z]), { c: 'ink', fill: 'muted', fo: 0.4, w: 1.4 });
    f.line([[-dx * 1.2, -dz * 1.2], [dx * 1.2, dz * 1.2]], { c: 'c1', w: 2 }); for (const [x, z] of [[-dx, -dz], [0, 0], [dx, dz]]) f.dot(x, z, { c: 'c1', r: 4.5 });
    const x0 = -0.315, z1 = TZ + dz, x1 = x0 + dx; f.line([[x0, TZ], [x0, z1]], { c: 'c2', w: 2.6 }); f.line([[x0, z1], [x1, z1]], { c: 'c3', w: 2.6 }); f.seg([x0, TZ], [x1, z1], { c: 'hl', w: 2.4 });
    f.text(x0 - 0.03, (TZ + z1) / 2, tx`\(${mm(dz)}\ \mathrm{mm}\)`, { small: true, anchor: 'end' }); f.text((x0 + x1) / 2, z1 + 0.04, tx`\(${mm(dx)}\ \mathrm{mm}\)`, { small: true, anchor: 'middle' }); f.text(dx * 0.62 + 0.06, dz * 0.62 - 0.12, tx`\(400\ \mathrm{mm}\)`, { small: true, anchor: 'start' });
  }
  D['escalator-loop'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
      if (!st.frame || !st.frame.isConnected) { ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); const row = L.h('div', 'lab-row', st.frame); st.c2 = L.h('div', 'lab-col', row); st.c3 = L.h('div', 'lab-col', row); st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2); st.cap3 = L.h('p', 'lab-cap', st.c3); st.g3 = L.h('div', '', st.c3); st.leg = L.h('div', '', st.frame); }
      const path = chainPath(v.th), nst = Math.round(path.total / PITCH); st.p = v;
      L.setText(st.cap1, T(tx`An escalator with its near skirt and truss removed. The steps are fixed at equal spacing to a pair of endless chains that run up the slope, round a driven wheel at the top, back down underneath and round an idle wheel at the bottom. The chain wheels of each step follow the blue track and its trailing wheels the red one, so on the way up every tread stays level; underneath, the steps hang upside down. At each end the steps sink to the same height and slide under a comb in the floor as one flat belt.`, tx`手前のスカートとトラスを取り外した、エスカレーターです。踏段は、等間隔で、輪になった一対の鎖に固定されています。鎖は斜面を上がり、上端で駆動される車を回り、下を通って戻り、下端で従動の車を回ります。踏段の鎖側の車輪は青い軌道を、後ろの車輪は赤い軌道をたどるので、上りの間、踏面は常に水平です。下では、踏段は逆さまにつり下がっています。両端では、踏段が同じ高さに沈み、一枚の平らな帯として、床のくしの下に滑り込みます。`));
      L.setText(st.cap2, T(tx`Height of each step above the one before it, along the passenger run. The chain bends through an arc from level to \(${fmt(v.th, 0)}\)°, so the risers grow gradually from nothing to \(${fmt(riser(v.th) * 1000, 0)}\) mm and shrink again at the top. Drag the gold point to change the slope.`, tx`乗客が乗る区間に沿った、一つ前の踏段との高さの差です。鎖は、水平から \(${fmt(v.th, 0)}\)° まで弧を描いて曲がるので、蹴上げはゼロから \(${fmt(riser(v.th) * 1000, 0)}\) mm まで徐々に大きくなり、上端で再び小さくなります。金色の点をドラッグして、傾きを変えてください。`));
      L.setText(st.cap3, T(tx`Three steps on the slope, to scale. Along the chain (blue) they are always \(400\) mm apart. The slope splits that distance (gold) into a riser (red) and the tread left showing (green). The face of each riser is an arc of radius \(400\) mm, because that is the path the next tread takes past it as the stairs form.`, tx`斜面にある三つの踏段で、寸法は正確です。鎖（青）に沿った間隔は、常に \(400\) mm です。斜面は、その距離（金色）を、蹴上げ（赤）と、見えている踏面（緑）に分けます。蹴上げの面は、半径 \(400\) mm の弧です。階段ができていくとき、隣の踏面がその前を通る道筋が、この弧だからです。`));
      st.g2.replaceChildren(); st.g3.replaceChildren(); drawPair(st.g3, v.th);
      const g = L.fig(st.g2, { x: [0, path.Lup], y: [0, 300], aspect: 0.72, maxH: 380, pad: { l: 44, r: 20, t: 14, b: 44 }, xlabel: T('distance along the chain (m)', '鎖に沿った距離（m）'), ylabel: T('riser (mm)', '蹴上げ（mm）') });
      g.hline(240, { c: 'muted', dash: '5 4' }); g.line(path.pts.map((q) => [q.s, PITCH * Math.sin(q.a) * 1000]), { c: 'c1', w: 2.8 });
      g.handle(path.Lup / 2, riser(v.th) * 1000, { c: 'hl', axis: 'y', bounds: [0, path.Lup, PITCH * Math.sin(rad(20)) * 1000, PITCH * Math.sin(rad(35)) * 1000], label: T('slope', '傾き'), onDrag: (x, y) => ctx.set('th', clamp(Math.round((Math.asin(clamp(y / 1000 / PITCH, 0, 1)) * 180) / PI), 20, 35)) });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('riser along the run; chain and its track', '区間に沿った蹴上げ、鎖とその軌道') }, { c: 'c2', label: T('riser; trailing-wheel track', '蹴上げ、後ろの車輪の軌道') }, { c: 'c3', label: T('tread showing', '見えている踏面') }, { c: 'muted', dash: true, label: T('largest riser the standards allow', '規格で認められる最大の蹴上げ') }]);
      ctx.readout([
        { k: T('riser on the slope', '斜面での蹴上げ'), v: tx`\(${fmt(riser(v.th) * 1000, 0)}\ \mathrm{mm}\)`, tone: 'key' },
        { k: T('tread showing on the slope', '斜面で見える踏面の奥行き'), v: tx`\(${fmt(going(v.th) * 1000, 0)}\ \mathrm{mm}\ \text{${T('of', '（全体は')}}\ 400${T('', tx`\text{）}`)}\)` },
        { k: T('steps in the loop', '輪の中の踏段の数'), v: tx`\(${nst}\)` },
        { k: T('steps carrying passengers at once', '同時に乗客を運べる踏段の数'), v: tx`\(${Math.round(path.Lup / PITCH)}\)` },
        { k: T('a step goes round the loop in', '踏段が輪を一周する時間'), v: tx`\(${fmt(path.total / v.v, 0)}\ \mathrm{s}\)` },
        { k: T('ride from floor to floor', '床から床まで乗っている時間'), v: tx`\(${fmt(path.Lup / v.v, 0)}\ \mathrm{s}\)` },
      ], T('More than half the steps are out of sight at any moment, coming back underneath. An escalator is a conveyor belt whose surface happens to fold into stairs.', 'どの瞬間にも、踏段の半分以上は見えないところにあり、下を通って戻っています。エスカレーターは、表面がたまたま階段に折りたたまれるベルトコンベヤーです。'));
      const phone = (ctx.host.clientWidth || 900) < 560, view = (th) => { const w = (loopOf(th).path.top.x + 7) / 15; return { pos: phone ? [2.6 - 13.5 * w, -20.5 * w, 1.6 + 10 * w] : [2.9 - 5.9 * w, -16.6 * w, 1.5 + 5.6 * w], tgt: [loopOf(th).path.top.x / 2 - 1.05, 0, phone ? 1.35 : 1.5] }; }, vw = view(v.th);
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.8 : 0.52, maxH: 580, camera: vw.pos, target: vw.tgt, fov: 30, keyDir: [-0.35, -0.9, 1.05],
        label: T('3D escalator with its loop of steps exposed. Drag to rotate.', '踏段の輪が見えるエスカレーターの 3D 表示。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; S.backdrop(); st.th = st.p.th; st.es = buildEsc(S, st.th); st.s = 0.13; S._floorZ = -1.2;
          const lab = (s2, o) => S.label(s2, [0, 0, 0], { small: true, to: [0, 0, 0], ...o }); st.labs = [lab(T('drive wheel', '駆動輪')), lab(T('motor', 'モーター')), lab(T('comb', 'くし')), lab(T('returning steps', '戻る踏段')), lab(T('handrail', '手すり'))];
          st.tag = () => { const p = st.es.K.path, X = p.top.x, m = p.pts[Math.floor(p.pts.length * 0.5)], r = p.pts[Math.floor(p.pts.length * 0.4)]; [[[X - 1.0, -0.7, p.top.z - 2.1], [X, -0.6, p.top.z - 0.375]], [[X + 1.2, -0.7, p.top.z - 1.7], [X + 0.9, -0.42, p.top.z - 0.5]], [[-3.5, -0.7, 1.5], [-1.9, -0.3, 0.14]], [[r.x + 0.75, -0.7, r.z - 1.95], [r.x, -0.5, r.z - 0.85]], [[m.x - 1.9, -0.64, m.z + 2.0], [m.x + 0.55, 0.64, m.z + 1.09 + 0.55 * Math.tan(rad(st.th))]]].forEach(([a, b], i) => { st.labs[i].set(a); st.labs[i].point(b); }); }; st.tag();
          const draw = (dt) => { st.s += dt * st.p.v; st.es.set(st.s); }; st.draw = draw; draw(0);
          S.animate((dt) => { if (S.reduced()) return false; draw(Math.min(0.05, dt || 0.016)); return true; });
        },
        update(S) { if (st.th !== st.p.th) { st.es.free(); st.th = st.p.th; st.es = buildEsc(S, st.th); st.tag(); const q = view(st.th); S.look(q.pos, q.tgt, true); } st.draw(0); S.invalidate(); },
        fallback() { st.flat = true; st.v3.replaceChildren(); const K = loopOf(st.p.th), p = K.path, f2 = L.fig(st.v3, { x: [-3.6, p.top.x + 1.2], y: [-1.3, 4.6], equal: true, maxH: 420, axes: false, grid: false }); for (let i = 0; i < K.n; i++) { const q = K.pose(0.13 + i * PITCH); f2.poly(STEP.map((a) => K.place(q, a)), { c: 'ink', fill: 'muted', fo: 0.45, w: 0.9 }); } const c = (pt) => L.seq(241, (i) => K.place(K.pose((p.total * i) / 240), pt)); f2.line(c([0, 0]), { c: 'c1', w: 1.8 }); f2.line(c([-0.2, -0.2]), { c: 'c2', w: 1.4 }); f2.line(p.pts.map((q) => [q.x, q.z + 1.08]), { c: 'ink', w: 4 }); },
      });
    },
  };

  /* ================= 2. two tracks keep the treads level ================= */
  D['two-tracks'] = {
    render(ctx, v) {
      const path = chainPath(v.th, 3, 1.5, 1.6, 1.2), gapS = trackGap(v.b / 1000, v.c / 1000, v.th), b = v.b / 1000, c = v.c / 1000, s0 = clamp(v.pos, 0, 1) * (path.Lup - 1.2) + 0.6;
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Side view of the bottom of the passenger run. Each step rides on two pairs of wheels: one pair on the chain (blue track) and a trailing pair set \(${fmt(v.b, 0)}\) mm behind and \(${fmt(v.c, 0)}\) mm lower (red track). A tread stays level only if both wheels rise by the same amount at the same moment, so the red track is an exact copy of the blue one, moved back and down by those two distances. Drag the gold point to move the steps.`, tx`乗客が乗る区間の下端を、横から見た図です。それぞれの踏段は、二組の車輪に載っています。一組は鎖の上（青い軌道）にあり、もう一組は、\(${fmt(v.b, 0)}\) mm 後ろ、\(${fmt(v.c, 0)}\) mm 下にあります（赤い軌道）。踏面が水平を保つのは、両方の車輪が同時に同じだけ上がるときだけです。そのため、赤い軌道は、青い軌道をその二つの距離だけ後ろと下にずらした、正確な写しです。金色の点をドラッグして、踏段を動かしてください。`));
      const a = L.fig(c1, { x: [-1.7, 3.3], y: [-0.7, 2.6], equal: true, aspect: 0.66, maxH: 350, xlabel: T('along the floor (m)', '床に沿った距離（m）'), ylabel: T('height (m)', '高さ（m）') });
      a.line(path.pts.map((q) => [q.x, q.z]), { c: 'c1', w: 2 }); a.line(path.pts.map((q) => [q.x - b, q.z - c]), { c: 'c2', w: 2 });
      for (let k = -3; k <= 4; k++) { const q = path.at(clamp(s0 + k * PITCH, 0, path.Lup)); a.poly([[q.x, q.z + 0.1], [q.x, q.z], [q.x - b, q.z - c], [q.x - Math.min(b, 0.23), q.z + 0.1]], { c: 'muted', fill: 'none', w: 1.4 }); a.poly(STEP.map((s) => [q.x + s[0], q.z + s[1]]), { c: 'ink', fill: 'muted', fo: 0.45, w: 1.2 }); a.dot(q.x, q.z, { c: 'c1', r: 3.5 }); a.dot(q.x - b, q.z - c, { c: 'c2', r: 3.5 }); }
      { const q = path.at(s0); a.handle(q.x - 0.12, q.z + 0.12, { c: 'hl', bounds: [-1.7, 3.3, -0.7, 2.6], label: T('position of the steps', '踏段の位置'), onDrag: (x) => { let bi = 0, bd = 1e9; path.pts.forEach((p2, i) => { const d = Math.abs(p2.x - 0.12 - x); if (d < bd) { bd = d; bi = i; } }); ctx.set('pos', clamp(Math.round(((path.pts[bi].s - 0.6) / (path.Lup - 1.2)) * 50) / 50, 0, 1)); } }); }
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Distance between the two tracks, measured square to the chain, along the run. On the level they are \(${fmt(v.c, 0)}\) mm apart, one above the other. On the slope the offset backward works against the offset downward and they close to \(${fmt(gapS * 1000, 0)}\) mm. Where the curve reaches zero the tracks cross.`, tx`二つの軌道の間隔を、鎖に直角な向きに測り、区間に沿って描いています。水平な部分では、一方がもう一方の真下に \(${fmt(v.c, 0)}\) mm 離れています。斜面では、後ろへのずれが下へのずれを打ち消す向きに働き、間隔は \(${fmt(gapS * 1000, 0)}\) mm まで縮まります。曲線がゼロに達するところで、軌道は交差します。`));
      const f = L.fig(c2, { x: [0, path.Lup], y: [-120, Math.max(200, v.c * 1.15) * 1.3], aspect: 0.66, maxH: 350, pad: { l: 44, r: 24, t: 14, b: 44 }, xlabel: T('distance along the chain (m)', '鎖に沿った距離（m）'), ylabel: T('gap between tracks (mm)', '軌道の間隔（mm）') });
      f.hline(0, { c: 'muted' }); f.line(path.pts.map((q) => [q.s, (c * Math.cos(q.a) - b * Math.sin(q.a)) * 1000]), { c: 'c3', w: 2.8 }); f.seg([s0, -120], [s0, v.c * 1.12], { c: 'muted', w: 1.2, dash: '4 3' }); { const q = path.at(s0); f.dot(s0, (c * Math.cos(q.tan) - b * Math.sin(q.tan)) * 1000, { c: 'hl', r: 5.5 }); }
      L.legend(ctx.host, [{ c: 'c1', label: T('track of the chain wheels', '鎖の車輪の軌道') }, { c: 'c2', label: T('track of the trailing wheels', '後ろの車輪の軌道') }, { c: 'c3', label: T('gap between them', '二つの間隔') }]);
      ctx.readout([
        { k: T('gap on the level', '水平な部分での間隔'), v: tx`\(${fmt(v.c, 0)}\ \mathrm{mm}\)` },
        { k: T('gap on the slope', '斜面での間隔'), v: tx`\(${fmt(gapS * 1000, 0)}\ \mathrm{mm}\)`, tone: 'key' },
        { k: T('tracks would cross at a slope of', '軌道が交差する傾き'), v: tx`\(${fmt((Math.atan(c / b) * 180) / PI, 1)}^\circ\)`, tone: gapS < 0 ? 'warn' : 'good' },
        { k: T('riser on the slope', '斜面での蹴上げ'), v: tx`\(${fmt(riser(v.th) * 1000, 0)}\ \mathrm{mm}\)` },
      ], T(gapS < 0 ? 'The trailing track has passed through the chain track. It can be built, with the two tracks side by side at different widths, but the wheels now carry the step from the opposite side.' : 'With one track the steps would tilt with the slope, like the links of a bicycle chain. The second track, never parallel to the first, is the whole invention.', gapS < 0 ? '後ろの軌道が、鎖の軌道を通り抜けています。二つの軌道を幅の違う位置に並べれば作れますが、車輪は、踏段を反対側から支えることになります。' : '軌道が一つなら、踏段は、自転車のチェーンのこまのように、斜面とともに傾きます。一つ目と決して平行にならない二つ目の軌道こそが、発明のすべてです。'));
    },
  };

  /* ================= 3. how many people, how much power ================= */
  D['escalator-capacity'] = {
    render(ctx, v) {
      const k = [1, 1.5, 2][v.w], cap = capacity(v.v, k), real = capacity(v.v, k, v.fill / 100), Pl = liftPower(real, v.H), Pi = idlePower(v.H), t = rideTime(v.H, v.v, 30), onb = (real / 3600) * t;
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`People carried an hour against the speed of the steps, for three widths of step that hold one, one and a half and two people. A step passes every \(${fmt((PITCH / v.v) * 1000, 0)}\) ms, so the count is simply steps a second times people a step. The dashed line is what is carried in practice, with \(${fmt(v.fill, 0)}\) per cent of the places taken. Drag the gold point.`, tx`1 時間に運べる人数を、踏段の速さに対して描いています。1 人、1.5 人、2 人が乗れる、三通りの幅の踏段です。踏段は \(${fmt((PITCH / v.v) * 1000, 0)}\) ms ごとに通過するので、人数は、毎秒の踏段の数に 1 段あたりの人数を掛けただけです。破線は、場所の \(${fmt(v.fill, 0)}\) % が埋まった場合に、実際に運べる人数です。金色の点をドラッグしてください。`));
      const a = L.fig(c1, { x: [0.3, 0.9], y: [0, 18], aspect: 0.7, maxH: 350, xlabel: T('speed of the steps (m/s)', '踏段の速さ（m/s）'), ylabel: T('people an hour (thousands)', '1 時間あたりの人数（千人）') });
      [1, 1.5, 2].forEach((kk) => a.line([[0.3, capacity(0.3, kk) / 1000], [0.9, capacity(0.9, kk) / 1000]], { c: kk === k ? 'c1' : 'muted', w: kk === k ? 2.8 : 1.3 })); a.line([[0.3, capacity(0.3, k, v.fill / 100) / 1000], [0.9, capacity(0.9, k, v.fill / 100) / 1000]], { c: 'c1', w: 1.8, dash: '5 4' });
      a.handle(v.v, cap / 1000, { c: 'hl', axis: 'x', bounds: [0.3, 0.9, 0, 18], label: T('speed', '速さ'), onDrag: (x) => ctx.set('v', clamp(Math.round(x * 20) / 20, 0.3, 0.9)) });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Power drawn against the number of people carried, for a rise of \(${fmt(v.H, 1)}\) m. An escalator with nobody on it still has to drag its chain, steps and handrails round (the flat part). Each passenger then adds the work of lifting their own weight. Going down, the same passengers give that work back and the motor has to brake.`, tx`消費する電力を、運ぶ人数に対して、高さ \(${fmt(v.H, 1)}\) m の場合について描いています。誰も乗っていないエスカレーターも、鎖、踏段、手すりを回し続けなければなりません（平らな部分）。乗客 1 人ごとに、その人の体重を持ち上げる仕事が加わります。下りでは、同じ乗客がその仕事を戻し、モーターはブレーキをかけなければなりません。`));
      const b = L.fig(c2, { x: [0, 18], y: [-30, 60], aspect: 0.7, maxH: 350, xlabel: T('people an hour (thousands)', '1 時間あたりの人数（千人）'), ylabel: T('motor power (kW)', 'モーターの電力（kW）') });
      b.hline(0, { c: 'muted' }); b.line([[0, Pi / 1000], [18, (Pi + liftPower(18000, v.H)) / 1000]], { c: 'c2', w: 2.8 }); b.line([[0, Pi / 1000], [18, (Pi - liftPower(18000, v.H) * 0.64) / 1000]], { c: 'c3', w: 2 }); b.dot(real / 1000, (Pi + Pl) / 1000, { c: 'hl', r: 6 });
      L.legend(ctx.host, [{ c: 'c1', label: T('every place taken; as used', 'すべての場所が埋まった場合、実際の利用') }, { c: 'muted', label: T('other widths', 'ほかの幅') }, { c: 'c2', label: T('going up', '上り') }, { c: 'c3', label: T('going down', '下り') }]);
      ctx.readout([
        { k: T('steps passing a second', '毎秒通過する踏段'), v: tx`\(${fmt(v.v / PITCH, 2)}\)` },
        { k: T('people an hour: every place taken, as used', '1 時間の人数：すべての場所、実際の利用'), v: tx`\(${fmt(cap, 0)},\ ${fmt(real, 0)}\)`, tone: 'key' },
        { k: T('on the escalator at one time', '同時に乗っている人数'), v: tx`\(${fmt(onb, 0)}\)` },
        { k: T('power: idling, lifting the passengers', '電力：空転、乗客の持ち上げ'), v: tx`\(${fmt(Pi / 1000, 1)},\ ${fmt(Pl / 1000, 1)}\ \mathrm{kW}\)` },
        { k: T('energy per passenger', '乗客 1 人あたりのエネルギー'), v: tx`\(${fmt(((Pi + Pl) / Math.max(real, 1)) * 1, 1)}\ \mathrm{Wh}\)`, tone: 'good' },
        { k: T('lifts needed to match it (13 people, 40 s a trip)', '同じ人数を運ぶエレベーターの台数（13 人、1 往復 40 秒）'), v: tx`\(${fmt(real / ((13 * 3600) / 40), 1)}\)` },
      ], T('An escalator never makes anyone wait, which is why it out-carries lifts over short rises. Its weakness is the idling: at night, an empty escalator spends as much as a kettle left on, so modern ones slow down or stop when nobody approaches.', 'エスカレーターは、誰も待たせません。短い高さでは、エレベーターより多くの人を運べるのはこのためです。弱点は空転です。夜間、誰も乗っていないエスカレーターは、つけっぱなしの電気ケトルと同じ程度の電力を使います。そのため、最近のものは、誰も近づかないときに減速したり、止まったりします。'));
    },
  };
})();
