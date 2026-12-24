'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, G = 9.81;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
  const tm = (x, d) => String(fmt(x, d)).replace(/−/g, '-');

  /* ---------------- models (no DOM, SI units) ----------------
   * A five-story steel frame of laboratory size: rigid floors of mass m, four thin steel strips per story clamped at both
   * ends, so each story has stiffness k = 4 * 12 E I / h^3 = 4 E b t^3 / h^3. Modal damping. Undamped modes in closed form
   * when all stories are alike, by Jacobi rotations otherwise. The ground record is synthetic: Kanai-Tajimi firm-ground noise.
   * Isolated tower: the same frame on a slab that slides on spherical dishes of radius R with Coulomb friction mu.
   * Tuned mass damper: two masses, Den Hartog.
   */
  const TW = { N: 5, m: 2.0, h: 0.25, b: 0.04, t: 0.0013, E: 200e9, plate: 0.01, mb: 8.4 };
  const seqOf = (n, f) => Array.from({ length: n }, (_, i) => f(i)), zerosOf = (n) => seqOf(n, () => new Array(n).fill(0));
  const maxAbs = (f) => f.reduce((p, q) => Math.max(p, Math.abs(q)), 0);
  const storyK = (t = TW.t) => (4 * TW.E * TW.b * t ** 3) / TW.h ** 3;
  function stiffness(k) { const n = k.length, K = zerosOf(n); for (let i = 0; i < n; i++) { K[i][i] += k[i]; if (i > 0) { K[i - 1][i - 1] += k[i]; K[i - 1][i] -= k[i]; K[i][i - 1] -= k[i]; } } return K; }
  // eigenpairs of a symmetric matrix by cyclic Jacobi rotations, ascending
  function jacobi(A0) {
    const n = A0.length, A = A0.map((r) => r.slice()), V = zerosOf(n); for (let i = 0; i < n; i++) V[i][i] = 1;
    for (let s = 0; s < 60; s++) {
      let off = 0; for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += A[p][q] ** 2;
      if (off < 1e-18) break;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
        if (Math.abs(A[p][q]) < 1e-300) continue;
        const th = (A[q][q] - A[p][p]) / (2 * A[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s2 = t * c;
        for (let k = 0; k < n; k++) { const a = A[k][p], b = A[k][q]; A[k][p] = c * a - s2 * b; A[k][q] = s2 * a + c * b; }
        for (let k = 0; k < n; k++) { const a = A[p][k], b = A[q][k]; A[p][k] = c * a - s2 * b; A[q][k] = s2 * a + c * b; }
        for (let k = 0; k < n; k++) { const a = V[k][p], b = V[k][q]; V[k][p] = c * a - s2 * b; V[k][q] = s2 * a + c * b; }
      }
    }
    return A.map((r, i) => ({ l: r[i], v: V.map((x) => x[i]) })).sort((a, b) => a.l - b.l);
  }
  // modes of the frame: circular frequency, shape scaled to 1 at the roof, participation factor, effective mass
  const modeCache = new Map();
  function modes(soft = 1) {
    if (modeCache.has(soft)) return modeCache.get(soft);
    const k0 = storyK(), k = seqOf(TW.N, (i) => (i === 0 ? soft * k0 : k0)), K = stiffness(k);
    const out = jacobi(K.map((r) => r.map((x) => x / TW.m))).map(({ l, v }) => { const s = v[TW.N - 1], phi = v.map((x) => x / s), a = phi.reduce((q, x) => q + x, 0), b = phi.reduce((q, x) => q + x * x, 0); return { w: Math.sqrt(l), f: Math.sqrt(l) / TAU, phi, gamma: a / b, meff: (TW.m * a * a) / b }; });
    const r = { k, K, modes: out }; modeCache.set(soft, r); return r;
  }
  const exactF = (n, N = TW.N) => (2 * Math.sqrt(storyK() / TW.m) * Math.sin(((2 * n - 1) * PI) / (2 * (2 * N + 1)))) / TAU;
  // steady state under table motion u0 sin(2 pi f t): each floor's displacement relative to the table, in phase and in quadrature
  function steady(f, zeta, soft, u0) {
    const w = TAU * f, re = new Array(TW.N).fill(0), im = new Array(TW.N).fill(0);
    for (const q of modes(soft).modes) { const a = q.w * q.w - w * w, b = 2 * zeta * q.w * w, d = a * a + b * b, s = q.gamma * u0 * w * w; for (let i = 0; i < TW.N; i++) { re[i] += (q.phi[i] * s * a) / d; im[i] -= (q.phi[i] * s * b) / d; } }
    return { re, im, amp: re.map((x, i) => Math.hypot(x, im[i])), drift: re.map((x, i) => Math.hypot(x - (i ? re[i - 1] : 0), im[i] - (i ? im[i - 1] : 0))) };
  }
  // synthetic record: 10 ms samples of ground acceleration (peak 1), and the velocity and displacement it integrates to
  let recCache = null;
  function record() {
    if (recCache) return recCache;
    const dt = 0.01, n = 2401, wg = 15, zg = 0.6, wf = 3.0, zf = 0.6, a = new Float64Array(n), comps = [];
    let seed = 1481; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let k = 0; k < 260; k++) {
      const f = 0.12 * Math.pow(20 / 0.12, (k + rnd()) / 260), df = (f * Math.log(20 / 0.12)) / 260, w = TAU * f, x = w / wg, y = w / wf;
      const kt = (1 + 4 * zg * zg * x * x) / ((1 - x * x) ** 2 + 4 * zg * zg * x * x), cp = y ** 4 / ((1 - y * y) ** 2 + 4 * zf * zf * y * y);
      comps.push([Math.sqrt(kt * cp * df), w, TAU * rnd()]);
    }
    const env = (t) => (t < 2 ? (t / 2) ** 2 : t < 9 ? 1 : Math.exp(-0.28 * (t - 9)));
    for (let i = 0; i < n; i++) { const t = i * dt; let s = 0; for (const [A, w, p] of comps) s += A * Math.sin(w * t + p); a[i] = s * env(t); }
    // take out the constant and the ramp of acceleration that would leave the ground moving or displaced at the end
    const integ = (f) => { const g = new Float64Array(n); for (let i = 1; i < n; i++) g[i] = g[i - 1] + ((f[i] + f[i - 1]) * dt) / 2; return g; };
    const E = (n - 1) * dt; let v = integ(a), d = integ(v); const c1 = (6 * d[n - 1]) / E ** 2 - (2 * v[n - 1]) / E, c2 = (6 * v[n - 1]) / E ** 2 - (12 * d[n - 1]) / E ** 3;
    for (let i = 0; i < n; i++) a[i] -= c1 + c2 * i * dt;
    const pk = maxAbs(a); for (let i = 0; i < n; i++) a[i] /= pk;
    v = integ(a); d = integ(v);
    return (recCache = { dt, n, a, v, d, T: E });
  }
  // one oscillator under the record (relative displacement), exact for acceleration that is linear between samples
  function sdof(w, z, a, dt) {
    const n = a.length, u = new Float64Array(n), ud = new Float64Array(n), r = Math.sqrt(1 - z * z), wd = w * r, e = Math.exp(-z * w * dt), s = Math.sin(wd * dt), c = Math.cos(wd * dt), q = z / r, k = w * w;
    const A = e * (q * s + c), B = (e * s) / wd, C = (1 / k) * ((2 * z) / (w * dt) + e * (((1 - 2 * z * z) / (wd * dt) - q) * s - (1 + (2 * z) / (w * dt)) * c)), Dd = (1 / k) * (1 - (2 * z) / (w * dt) + e * (((2 * z * z - 1) / (wd * dt)) * s + ((2 * z) / (w * dt)) * c));
    const A1 = -e * (w / r) * s, B1 = e * (c - q * s), C1 = (1 / k) * (-1 / dt + e * ((w / r + z / (dt * r)) * s + c / dt)), D1 = (1 / (k * dt)) * (1 - e * (q * s + c));
    for (let i = 1; i < n; i++) { const p0 = -a[i - 1], p1 = -a[i]; u[i] = A * u[i - 1] + B * ud[i - 1] + C * p0 + Dd * p1; ud[i] = A1 * u[i - 1] + B1 * ud[i - 1] + C1 * p0 + D1 * p1; }
    return { u, ud };
  }
  // response of the clamped tower to the record scaled to peak pga (m/s^2): floor displacements relative to the table, absolute accelerations
  const quakeCache = new Map();
  function quake(zeta, soft, pga) {
    const key = [zeta, soft, pga].join(); if (quakeCache.has(key)) return quakeCache.get(key);
    const R = record(), a = R.a.map((x) => x * pga), N = TW.N, u = seqOf(N, () => new Float64Array(R.n)), acc = seqOf(N, () => new Float64Array(R.n));
    for (const q of modes(soft).modes) { const r = sdof(q.w, zeta, a, R.dt); for (let i = 0; i < R.n; i++) { const A = -q.gamma * (2 * zeta * q.w * r.ud[i] + q.w * q.w * r.u[i]); for (let j = 0; j < N; j++) { u[j][i] += q.gamma * q.phi[j] * r.u[i]; acc[j][i] += q.phi[j] * A; } } }
    const out = { u, acc, ug: R.d.map((x) => x * pga), ag: a, dt: R.dt, n: R.n }; if (quakeCache.size > 40) quakeCache.clear(); quakeCache.set(key, out); return out;
  }
  // the roof pulled aside by p and let go: static shape under a force at the roof, then free decay in every mode
  function pullShape(soft) { const k = modes(soft).k, s = []; let x = 0; for (let i = 0; i < TW.N; i++) { x += 1 / k[i]; s.push(x); } return s.map((v) => v / x); }
  function release(p, zeta, soft, t) {
    const s = pullShape(soft), out = new Array(TW.N).fill(0), r = Math.sqrt(1 - zeta * zeta);
    for (const q of modes(soft).modes) { const c = q.phi.reduce((a, x, i) => a + x * s[i], 0) / q.phi.reduce((a, x) => a + x * x, 0), wd = q.w * r, g = p * c * Math.exp(-zeta * q.w * t) * (Math.cos(wd * t) + (zeta / r) * Math.sin(wd * t)); for (let i = 0; i < TW.N; i++) out[i] += g * q.phi[i]; }
    return out;
  }
  /* ---------- the tower on sliding dishes ---------- */
  const RIM = 0.1, VS = 0.0015;     // travel to the rim (m); speed over which friction reaches its full value (m/s)
  const isoCache = new Map();
  function isolated(R, mu, pga, zeta = 0.02) {
    const key = [R, mu, pga, zeta].join(); if (isoCache.has(key)) return isoCache.get(key);
    const Rc = record(), N = TW.N, m = TW.m, mb = TW.mb, W = (N * m + mb) * G, { k, modes: Mo } = modes(1);
    // damping matrix with ratio zeta in every fixed-base mode
    const C = zerosOf(N); for (const q of Mo) { const gm = m * q.phi.reduce((a, x) => a + x * x, 0), c = (2 * zeta * q.w * m * m) / gm; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) C[i][j] += c * q.phi[i] * q.phi[j]; }
    const nS = 2 * (N + 1), h = 0.0005, sub = Math.round(Rc.dt / h), kr = 4e5, x = new Float64Array(nS), F = new Float64Array(N);
    const acc = (y, ag, dy) => {      // y = [slab, floors relative to the slab, and their velocities]
      for (let i = 0; i < N; i++) { const lo = i ? y[i] : 0; let f = k[i] * (y[i + 1] - lo) - (i < N - 1 ? k[i + 1] * (y[i + 2] - y[i + 1]) : 0); for (let j = 0; j < N; j++) f += C[i][j] * y[N + 2 + j]; F[i] = f; }
      let S = 0; for (let i = 0; i < N; i++) S += F[i];         // the frame's pull on the slab
      const ub = y[0], vb = y[N + 1], over = Math.abs(ub) - RIM, stop = over > 0 ? kr * over * Math.sign(ub) + 600 * vb : 0;
      const fr = mu * W * Math.tanh(vb / VS) + (W * ub) / R + stop, ab = (S - fr) / mb - ag;
      for (let i = 0; i <= N; i++) dy[i] = y[N + 1 + i];
      dy[N + 1] = ab; for (let i = 0; i < N; i++) dy[N + 2 + i] = -F[i] / m - ab - ag;
      return fr;
    };
    const u = seqOf(N + 1, () => new Float64Array(Rc.n)), a = seqOf(N + 1, () => new Float64Array(Rc.n)), force = new Float64Array(Rc.n), k1 = new Float64Array(nS), k2 = new Float64Array(nS), k3 = new Float64Array(nS), k4 = new Float64Array(nS), z = new Float64Array(nS);
    let hit = false, slid = 0;
    const store = (i) => { const ag = Rc.a[i] * pga, fr = acc(x, ag, k1); u[0][i] = x[0]; a[0][i] = k1[N + 1] + ag; for (let j = 0; j < N; j++) { u[j + 1][i] = x[0] + x[j + 1]; a[j + 1][i] = k1[N + 2 + j] + k1[N + 1] + ag; } force[i] = fr / W; };
    store(0);
    for (let i = 1; i < Rc.n; i++) {
      for (let s = 0; s < sub; s++) {
        const a0 = pga * lerp(Rc.a[i - 1], Rc.a[i], s / sub), a1 = pga * lerp(Rc.a[i - 1], Rc.a[i], (s + 1) / sub), am = (a0 + a1) / 2, x0 = x[0];
        acc(x, a0, k1); for (let j = 0; j < nS; j++) z[j] = x[j] + (h / 2) * k1[j];
        acc(z, am, k2); for (let j = 0; j < nS; j++) z[j] = x[j] + (h / 2) * k2[j];
        acc(z, am, k3); for (let j = 0; j < nS; j++) z[j] = x[j] + h * k3[j];
        acc(z, a1, k4); for (let j = 0; j < nS; j++) x[j] += (h / 6) * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]);
        slid += Math.abs(x[0] - x0); if (Math.abs(x[0]) > RIM) hit = true;
      }
      store(i);
    }
    let drift = 0; for (let j = 0; j < N; j++) for (let i = 0; i < Rc.n; i++) drift = Math.max(drift, Math.abs(u[j + 1][i] - u[j][i]));
    const out = { u, a, force, hit, slid, W, ug: Rc.d.map((q) => q * pga), ag: Rc.a.map((q) => q * pga), dt: Rc.dt, n: Rc.n, umax: maxAbs(u[0]), aRoof: maxAbs(a[N]), drift };
    if (isoCache.size > 30) isoCache.clear(); isoCache.set(key, out); return out;
  }
  const swingT = (R) => TAU * Math.sqrt(R / G);
  /* ---------- tuned mass damper ---------- */
  const TB = { Ts: 6.8, zs: 0.01, m: 660e3, xst: 0.006, stop: 1.5 };     // building period, its own damping, the ball, static sway of the top, travel to the bumper
  const lenOf = (Tp) => (G * Tp * Tp) / (4 * PI * PI), perOf = (len) => TAU * Math.sqrt(len / G);
  // harmonic force on the building: motion of the top (X) and of the ball relative to it (Y), in units of the static sway;
  // g and f are the driving frequency and the ball's own frequency over the building's
  function tmd(g, f, mu, zd, zs = TB.zs) {
    const a = f * f - g * g, b = 2 * zd * f * g, dr = 1 - g * g, di = 2 * zs * g, n2 = a * a + b * b;
    if (n2 < 1e-24) return { X: [0, 0], Y: [-1 / (mu * g * g), 0], x: 0, y: 1 / (mu * g * g) };          // an undamped ball driven at its own period holds the tower still
    const yr = (g * g * a) / n2, yi = (-g * g * b) / n2, Dr = dr - mu * g * g * (1 + yr), Di = di - mu * g * g * yi, q = Dr * Dr + Di * Di;
    const X = [Dr / q, -Di / q], Y = [X[0] * yr - X[1] * yi, X[0] * yi + X[1] * yr];
    return { X, Y, x: Math.hypot(...X), y: Math.hypot(...Y) };
  }
  const bare = (g, zs = TB.zs) => 1 / Math.hypot(1 - g * g, 2 * zs * g);
  const hartog = (mu) => ({ f: 1 / (1 + mu), z: Math.sqrt((3 * mu) / (8 * (1 + mu))), peak: Math.sqrt(1 + 2 / mu) });
  function fixedPoints(mu, f) { const s = (1 + f * f + mu * f * f) / (2 + mu), p = (2 * f * f) / (2 + mu), r = Math.sqrt(Math.max(0, s * s - p)); return [Math.sqrt(s - r), Math.sqrt(s + r)]; }
  function peakOf(f, mu, zd, zs = TB.zs) { let best = [0, 0]; for (let g = 0.6; g <= 1.4; g += 0.0005) { const x = tmd(g, f, mu, zd, zs).x; if (x > best[1]) best = [g, x]; } return best; }
  /* ---------- geometry of the moving parts, shared by the drawing and the checks ---------- */
  // height of a story of strip length h whose top has moved sideways by d (clamped S-shape, strip length kept)
  const storyH = (d, h) => h - (0.6 * d * d) / h;
  // hinged slider on a dish of effective radius R: the slab has slid u; hinge height hc above the sliding face. Returns the rise of the slab, the tilt, and the contact point
  function sliderPose(u, R, hc) { const th = Math.asin(u / R), up = R * (1 - Math.cos(th)); return { th, up, x: u + hc * Math.sin(th), z: up + hc * (1 - Math.cos(th)) }; }
  // the ball (m): parallel cables of free length len, so it moves on an arc without turning; eight dampers from the cradle ring to the floor
  const BG = { r: 2.75, ring: 2.775, zRing: -1.0, zl: -0.7, rc: 2.96, rf: 6.6, zf: -5.94, body: 3.5, rod: 4.6, pin: 0.3, opening: 5.2 };
  function ballPose(Y, len) {
    const dz = len * (1 - Math.sqrt(1 - (Y / len) ** 2));
    const dampers = seqOf(8, (i) => { const a = (i * PI) / 4, p = [BG.rf * Math.cos(a), BG.rf * Math.sin(a), BG.zf], t = [(BG.ring + 0.22) * Math.cos(a) + Y, (BG.ring + 0.22) * Math.sin(a), BG.zRing - 0.12 + dz], d = t.map((c, k) => c - p[k]), l = Math.hypot(...d); return { p, t, l, u: d.map((c) => c / l) }; });
    return { dz, dampers };
  }
  const M = { storyH, sliderPose, ballPose, BG, TW, TB, RIM, storyK, modes, exactF, steady, record, sdof, quake, pullShape, release, isolated, swingT, tmd, bare, hartog, fixedPoints, peakOf, lenOf, perOf, jacobi, stiffness, maxAbs };
  (window.LabModels = window.LabModels || {})['earthquake-resistant-buildings'] = M;

  /* ---------------- 3D parts (scene unit: 100 mm) ---------------- */
  const U = 10, PW = 3, PD = 2, PT = 0.1, SH = 2.5, PITCH = SH + PT, YS = [-0.7, 0.7];
  // a rounded, chamfered plate lying in x-y, from z = 0 to z = t
  function plateGeo(TH, w, d, t, r = 0.1, bev = 0.014) {
    const a = w / 2 - bev, b = d / 2 - bev, q = Math.min(r, a, b), s = new TH.Shape();
    s.moveTo(-a + q, -b); s.lineTo(a - q, -b); s.absarc(a - q, -b + q, q, -PI / 2, 0); s.lineTo(a, b - q); s.absarc(a - q, b - q, q, 0, PI / 2); s.lineTo(-a + q, b); s.absarc(-a + q, b - q, q, PI / 2, PI); s.lineTo(-a, -b + q); s.absarc(-a + q, -b + q, q, PI, 1.5 * PI);
    return new TH.ExtrudeGeometry(s, { depth: t - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: 8 }).translate(0, 0, bev);
  }
  // n copies of one part; put(i, x, y, z, ry) moves one, done() shows them
  function copies(S, geo, mat, n, parent, o = {}) {
    const TH = S.THREE, im = new TH.InstancedMesh(geo, mat, n), mx = new TH.Matrix4(), q = new TH.Quaternion(), e = new TH.Euler(), p = new TH.Vector3(), one = new TH.Vector3(1, 1, 1);
    im.castShadow = o.shadow !== false; im.receiveShadow = true; im.frustumCulled = false;
    im.put = (i, x, y, z, rx = 0, ry = 0, rz = 0) => { im.setMatrixAt(i, mx.compose(p.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), one)); return im; };
    im.done = () => { im.instanceMatrix.needsUpdate = true; return im; };
    for (let i = 0; i < n; i++) im.put(i, 0, 0, -1e4); im.done(); parent.add(im); return im;
  }
  const materials = (S) => ({
    alu: S.mat('#c9ced4', { metal: 0.92, rough: 0.34, coat: 0.1 }), steel: S.mat('#9aa3ad', { metal: 0.95, rough: 0.24, coat: 0.1 }), dark: S.mat('#2b3037', { rough: 0.45, metal: 0.3 }), brass: S.mat('#c99a45', { metal: 0.95, rough: 0.26, coat: 0.2 }),
    paint: S.mat('#3f4f5e', { rough: 0.42, coat: 0.6 }), strip: S.mat('#b4bec9', { metal: 0.78, rough: 0.3, coat: 0.15 }), screw: S.mat('#4a5058', { metal: 0.9, rough: 0.32 }), rubber: S.mat('#1d1f22', { rough: 0.85, coat: 0 }),
  });
  /* The tower: six plates, four spring-steel strips clamped to their ends, a brass weight on each floor. pose(x, z0, soft) takes
     the sideways position of each plate; every strip keeps its length, so a leaning story also loses a little height. */
  function buildTower(S, parent, mt, tags) {
    const TH = S.THREE, N = TW.N, plates = copies(S, plateGeo(TH, PW, PD, PT), mt.alu, N + 1, parent);
    const clampG = plateGeo(TH, 0.46, PT, 0.07, 0.02, 0.012).rotateX(PI / 2).rotateZ(PI / 2);       // thickness along x, from 0 to 0.07
    const clamps = copies(S, clampG, mt.steel, 4 * (N + 1), parent), screws = copies(S, new TH.CylinderGeometry(0.034, 0.034, 0.04, 14).rotateZ(PI / 2), mt.screw, 8 * (N + 1), parent, { shadow: false });
    const weights = copies(S, new TH.LatheGeometry([[0, 0], [0.335, 0], [0.35, 0.015], [0.35, 0.105], [0.335, 0.12], [0.09, 0.12], [0.09, 0.15], [0, 0.15]].map(([a, b]) => new TH.Vector2(a, b)), 40).rotateX(PI / 2), mt.brass, N, parent);
    const flags = copies(S, plateGeo(TH, 0.9, 0.012, PT, 0.004, 0.003), S.mat('#ffffff', { rough: 0.5, coat: 0.3 }), N, parent, { shadow: false });
    tags.forEach((c, i) => flags.setColorAt(i, S.colour(c))); if (flags.instanceColor) flags.instanceColor.needsUpdate = true;
    const K = 14, per = N * (K + 1), geo = new TH.BufferGeometry(), nV = 4 * 8 * per, pos = new Float32Array(nV * 3), nor = new Float32Array(nV * 3), idx = [];
    for (let s = 0; s < 4; s++) for (let fc = 0; fc < 4; fc++) { const base = (s * 4 + fc) * 2 * per; for (let i = 0; i < per - 1; i++) { const a = base + 2 * i; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    geo.setIndex(idx); geo.setAttribute('position', new TH.BufferAttribute(pos, 3)); geo.setAttribute('normal', new TH.BufferAttribute(nor, 3));
    const strips = new TH.Mesh(geo, mt.strip); strips.frustumCulled = false; strips.castShadow = true; strips.receiveShadow = true; parent.add(strips);
    const zAt = new Array(N + 1).fill(0);
    const pose = (x, z0 = 0, soft = 1) => {
      let z = z0; const th = seqOf(N, (i) => U * TW.t * Math.cbrt(i === 0 ? soft : 1));
      const zs = [z]; for (let i = 1; i <= N; i++) { const d = x[i] - x[i - 1]; z += PT + storyH(d, SH); zs.push(z); }
      for (let i = 0; i <= N; i++) {
        zAt[i] = zs[i]; plates.put(i, x[i], 0, zs[i]); let c = 0;
        for (const sx of [-1, 1]) for (const y of YS) { const xf = x[i] + sx * (PW / 2 + 0.016); clamps.put(4 * i + c, xf, y, zs[i] + PT / 2, 0, 0, sx > 0 ? 0 : PI); for (const k of [0, 1]) screws.put(8 * i + 2 * c + k, xf + sx * 0.085, y + (k ? 0.13 : -0.13), zs[i] + PT / 2); c++; }
        if (i) { weights.put(i - 1, x[i], 0, zs[i] + PT); flags.put(i - 1, x[i], -PD / 2 - 0.006, zs[i]); }
      }
      [plates, clamps, screws, weights, flags].forEach((m) => m.done());
      let v = 0; const put = (px, py, pz, nx, ny, nz) => { pos[v] = px; pos[v + 1] = py; pos[v + 2] = pz; nor[v] = nx; nor[v + 1] = ny; nor[v + 2] = nz; v += 3; };
      for (const sx of [-1, 1]) for (const y of YS) for (let fc = 0; fc < 4; fc++) for (let i = 0; i < N; i++) for (let k = 0; k <= K; k++) {
        const s = k / K, zl = zs[i] + PT, H = zs[i + 1] - zl, d = x[i + 1] - x[i], cx = x[i] + d * s * s * (3 - 2 * s) + sx * (PW / 2 + 0.0075), cz = zl + H * s - (k === 0 ? 0.05 : 0) + (k === K ? 0.05 : 0), sl = (6 * d * s * (1 - s)) / H, q = 1 / Math.hypot(1, sl), t2 = th[i] / 2, w2 = (U * TW.b) / 2;
        if (fc < 2) { const g = fc ? 1 : -1; put(cx + g * t2, y - w2, cz, g * q, 0, -g * sl * q); put(cx + g * t2, y + w2, cz, g * q, 0, -g * sl * q); }
        else { const g = fc === 2 ? -1 : 1; put(cx - t2, y + g * w2, cz, 0, g, 0); put(cx + t2, y + g * w2, cz, 0, g, 0); }
      }
      geo.attributes.position.needsUpdate = true; geo.attributes.normal.needsUpdate = true; geo.computeBoundingSphere(); S.invalidate();
      return zs;
    };
    return { pose, zAt };
  }
  // the shaking table: a carriage on two rails, driven along x by a motor and a screw; move(x) slides it and turns the screw to match
  function buildTable(S, mt, len, carL, depth = 3.4) {
    const TH = S.THREE, root = new TH.Group(), car = new TH.Group(); root.add(car); S.add(root);
    const add = (geo, m, x, y, z, p = root) => { const q = new TH.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; p.add(q); return q; };
    add(plateGeo(TH, len, depth + 0.5, 0.35, 0.12, 0.03), mt.paint, 0, 0, -0.95);
    const nf = Math.max(2, Math.round(len / 5) + 1), feet = copies(S, new TH.CylinderGeometry(0.24, 0.28, 0.16, 28).rotateX(PI / 2), mt.rubber, 2 * nf, root); for (let i = 0; i < nf; i++) for (const s of [0, 1]) feet.put(2 * i + s, -len / 2 + 0.5 + (i * (len - 1)) / (nf - 1), (s ? 1 : -1) * (depth / 2 - 0.1), -1.03); feet.done();
    const yr = depth / 2 - 0.55, rail = new TH.Shape([[-0.12, 0], [0.12, 0], [0.12, 0.08], [0.07, 0.13], [0.12, 0.18], [0.12, 0.26], [-0.12, 0.26], [-0.12, 0.18], [-0.07, 0.13], [-0.12, 0.08]].map(([a, b]) => new TH.Vector2(a, b))), rg = new TH.ExtrudeGeometry(rail, { depth: len - 0.4, bevelEnabled: false }).rotateX(PI / 2).rotateZ(PI / 2).translate(-(len - 0.4) / 2, 0, 0);
    for (const s of [-1, 1]) add(rg, mt.steel, 0, s * yr, -0.6);
    // bearing blocks hang over the rails: two cheeks and a bridge, clear of the rail by 0.02
    const bs = new TH.Shape([[-0.27, 0.07], [-0.14, 0.07], [-0.14, 0.28], [0.14, 0.28], [0.14, 0.07], [0.27, 0.07], [0.27, 0.4], [-0.27, 0.4]].map(([a, b]) => new TH.Vector2(a, b))), bg = new TH.ExtrudeGeometry(bs, { depth: 0.7, bevelEnabled: false }).rotateX(PI / 2).rotateZ(PI / 2).translate(-0.35, 0, 0);
    for (const s of [-1, 1]) for (const e of [-1, 1]) add(bg, mt.dark, e * (carL / 2 - 0.55), s * yr, -0.6, car);
    add(plateGeo(TH, carL, depth, 0.2, 0.12, 0.02), mt.alu, 0, 0, -0.2, car);
    const nx = Math.floor((carL - 0.5) / 0.5), ny = Math.floor((depth - 0.5) / 0.5), holes = copies(S, new TH.CircleGeometry(0.045, 14), mt.rubber, (nx + 1) * (ny + 1), car, { shadow: false }); let h = 0; for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) holes.put(h++, (i - nx / 2) * 0.5, (j - ny / 2) * 0.5, 0.003); holes.done();
    // screw, end bearings, nut and motor
    const zc = -0.4, screw = new TH.Group(); screw.position.set(0, 0, zc); root.add(screw); const ls = len - 1.1;
    add(new TH.CylinderGeometry(0.075, 0.075, ls, 20).rotateZ(PI / 2), mt.steel, 0, 0, 0, screw);
    const pitch = 0.25, turns = Math.floor(ls / pitch) - 1, th = S.tube(seqOf(turns * 12 + 1, (i) => { const a = (i / 12) * TAU; return [-(turns * pitch) / 2 + (i / 12) * pitch, 0.085 * Math.cos(a), 0.085 * Math.sin(a)]; }), { r: 0.022, radial: 5, segments: turns * 12, add: false }); th.material = mt.steel; screw.add(th);
    for (const s of [-1, 1]) add(plateGeo(TH, 0.3, 0.6, 0.38, 0.05, 0.02), mt.dark, s * (ls / 2 + 0.05), 0, -0.6);
    add(plateGeo(TH, 0.7, 0.5, 0.33, 0.06, 0.02), mt.brass, 0, 0, -0.53, car);
    const xm = -len / 2; add(new TH.CylinderGeometry(0.1, 0.1, 0.75, 20).rotateZ(PI / 2), mt.steel, xm + 0.1, 0, zc); add(plateGeo(TH, 0.12, 0.8, 0.8, 0.03, 0.02), mt.alu, xm - 0.07, 0, -0.8);
    add(new TH.CylinderGeometry(0.32, 0.32, 0.95, 40).rotateZ(PI / 2), mt.dark, xm - 0.6, 0, zc); add(new TH.CylinderGeometry(0.29, 0.29, 0.2, 40).rotateZ(PI / 2), mt.steel, xm - 1.17, 0, zc);
    return { root, car, move(x) { car.position.x = x; screw.rotation.x = (TAU * x) / pitch; } };
  }
  // columns of the lab: a 3D view beside its graphs, built once
  const isFlat = (st) => !!st.flat || !!st.__v3fallback || /[?&]flat\b/.test(location.search);
  function frameOf(ctx, make) { const st = ctx.state; if (!st.frame || !st.frame.isConnected) { st.anim?.stop(); st.anim = null; ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); make(st); } return st; }

  /* ================= 1. the tower on a shaking table ================= */
  const TAGS = ['c1', 'c1', 'c1', 'c1', 'c2'], AMP = 0.004, PGA1 = 0.3 * G;
  // amplitude spectrum of the record on the frequency axis of the response curve, once
  let recSpec = null;
  const specOf = () => { if (recSpec) return recSpec; const R = record(), out = []; for (let i = 0; i <= 150; i++) { const f = 0.5 + (15.5 * i) / 150; let a = 0, b = 0; for (let k = 0; k < R.n; k += 2) { a += R.a[k] * Math.cos(TAU * f * k * R.dt); b += R.a[k] * Math.sin(TAU * f * k * R.dt); } out.push([f, Math.hypot(a, b)]); } const sm = out.map((p, i) => { let s = 0, c = 0; for (let j = Math.max(0, i - 3); j <= Math.min(150, i + 3); j++) { s += out[j][1] ** 2; c++; } return [p[0], Math.sqrt(s / c)]; }), m = Math.max(...sm.map((p) => p[1])); return (recSpec = sm.map((p) => [p[0], p[1] / m])); };
  D['eb-shake'] = {
    three: true,
    render(ctx, v) {
      const st = frameOf(ctx, (s) => {
        const row = L.h('div', 'lab-row is-wide', s.frame); s.c1 = L.h('div', 'lab-col', row); s.c2 = L.h('div', 'lab-col', row);
        s.cap1 = L.h('p', 'lab-cap', s.c1); s.v3 = L.h('div', '', s.c1); s.bar = L.h('div', '', s.c1);
        s.cap2 = L.h('p', 'lab-cap', s.c2); s.g2 = L.h('div', '', s.c2); s.cap3 = L.h('p', 'lab-cap', s.c2); s.g3 = L.h('div', '', s.c2); s.leg = L.h('div', '', s.frame);
      });
      const drive = Math.round(v.drive), z = v.zeta / 100, soft = v.soft / 100, f0 = v.f, Mo = modes(soft).modes, N = TW.N, w = TAU * f0, S1 = steady(f0, z, soft, AMP), Q = drive === 1 ? quake(z, soft, PGA1) : null;
      if (st.pull === undefined) st.pull = 0.1;
      const slow = Math.min(1, 0.7 / f0), tEnd = drive === 0 ? 3 / f0 : drive === 1 ? 20 : 4;
      // floor positions in metres: [table, floors 1..N relative to the table]
      const at = (t) => {
        if (drive === 0) { const s = Math.sin(w * t), c = Math.cos(w * t); return [AMP * s, ...S1.re.map((a, i) => a * s + S1.im[i] * c)]; }
        if (drive === 1) { const q = Math.min(Q.n - 1.001, t / Q.dt), i = Math.floor(q), e = q - i; return [lerp(Q.ug[i], Q.ug[i + 1], e), ...Q.u.map((a) => lerp(a[i], a[i + 1], e))]; }
        return [0, ...release(st.pull, z, soft, t)];
      };
      L.setText(st.cap1, drive === 2 && !isFlat(st)
        ? T(tx`Drag the gold point on the roof to pull the tower aside, and let go. Each floor is a rigid plate with a brass weight; the thin steel strips at its corners do all the bending. True scale: the model is 1.3 m tall.`, tx`屋上の金色の点をドラッグして塔を横に引き、手を離してください。各階は真鍮のおもりを載せた硬い板で、曲がるのは四隅の薄い鋼の板ばねだけです。実寸どおりで、模型の高さは 1.3 m です。`)
        : T(tx`A five-story model frame, 1.3 m tall, on a shaking table. Rigid floors, each with a brass weight, stand on thin steel strips that do all the bending. The sway is drawn to true scale.`, tx`振動台の上の、高さ 1.3 m の 5 階建て模型骨組です。真鍮のおもりを載せた硬い床が、薄い鋼の板ばねの上に立ち、曲がるのは板ばねだけです。揺れの大きさは実寸どおりです。`));
      L.setText(st.cap2, drive === 1 ? T(tx`Sway of the roof when the table moves \(\pm4\) mm at a steady frequency (log scale). Gray: how the shaking is spread over frequency, height arbitrary.`, tx`振動台が一定の振動数で \(\pm4\) mm 動くときの屋上の揺れ（対数目盛）です。灰色は、地震動が各振動数に含まれる度合いで、高さは任意です。`) : T(tx`Sway of the roof when the table moves \(\pm4\) mm at a steady frequency (log scale). Each peak is a natural mode.${drive === 0 ? ' Drag the gold point.' : ''}`, tx`振動台が一定の振動数で \(\pm4\) mm 動くときの屋上の揺れ（対数目盛）です。山の一つ一つが固有モードです。${drive === 0 ? '金色の点をドラッグしてください。' : ''}`));
      L.setText(st.cap3, T('Sideways position of the table and of each floor, one trace per floor, all to one scale.', '振動台と各階の横方向の位置です。1 階ごとに 1 本の線で、縮尺はすべて同じです。'));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const lg = (x) => Math.log10(Math.max(0.02, 1e3 * x)), roof = (f) => steady(f, z, soft, AMP).amp[N - 1];
      const f = L.fig(st.g2, { x: [0.5, 16], y: [-1, 2.45], aspect: 0.56, maxH: 260, xlabel: T(tx`table frequency \(f\) (Hz)`, tx`振動台の振動数 \(f\)（Hz）`), ylabel: 'mm', ticksX: [[2, '2'], [4, '4'], [6, '6'], [8, '8'], [10, '10'], [12, '12'], [14, '14'], [16, '16']], ticksY: [[-1, '0.1'], [0, '1'], [1, '10'], [2, '100']] });
      if (drive === 1) f.area(specOf().map(([a, b]) => [a, -1 + 2.2 * b]), { c: 'muted', fo: 0.22, base: -1, w: 1, layer: 'under' });
      const near = Mo.reduce((b, q, i) => (Math.abs(Math.log(q.f / f0)) < Math.abs(Math.log(Mo[b].f / f0)) ? i : b), 0);
      Mo.forEach((q, i) => { f.vline(q.f, { c: 'muted', dash: '3 4', w: 1, layer: 'under' }); f.text(q.f, -0.86, String(i + 1), { small: true, c: 'muted', dx: 8, layer: 'main' }); });
      f.line([...L.sample(0.5, 16, 260, (x) => [x, lg(roof(x))]), ...Mo.map((q) => [q.f, lg(roof(q.f))])].sort((a, b) => a[0] - b[0]), { c: 'c2', w: 2.4 });
      if (drive === 0) f.handle(f0, lg(roof(f0)), { c: 'hl', axis: 'x', bounds: [0.5, 16, -1, 3], label: T('table frequency', '振動台の振動数'), onDrag: (x) => ctx.set('f', clamp(Math.round(x * 20) / 20, 0.5, 16)) });
      // traces
      const tt = L.seq(drive === 1 ? 1001 : 361, (i, n = drive === 1 ? 1000 : 360) => (tEnd * i) / n), P = tt.map(at), big = Math.max(1e-6, ...P.flat().map(Math.abs)), sc = 0.92 / big;
      const g = L.fig(st.g3, { x: [0, tEnd], y: [-1, N + 1], aspect: 0.82, maxH: 340, grid: false, xlabel: T(tx`time (s)`, tx`時間（s）`), ticksY: [[0, T('table', '台')], ...L.seq(N, (i) => [i + 1, i === N - 1 ? T('roof', '屋上') : String(i + 1)])] });
      for (let i = 0; i <= N; i++) { g.hline(i, { c: 'muted', w: 0.7, op: 0.5, layer: 'under' }); g.line(tt.map((t, k) => [t, i + sc * P[k][i]]), { c: i === 0 ? 'ink' : i === N ? 'c2' : 'c1', w: i === 0 ? 1.4 : 1.7 }); }
      const mk = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200].filter((m) => m * 1e-3 * sc < 0.85).pop() ?? 0.1, xb = tEnd * 0.985; g.seg([xb, N - 0.02], [xb, N - 0.02 + mk * 1e-3 * sc], { c: 'ink', w: 3 }); g.text(xb, N - 0.02 + (mk * 1e-3 * sc) / 2, `${mk} mm`, { small: true, anchor: 'end', dx: -7, dy: 4, layer: 'main' });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c2', label: T('roof', '屋上') }, { c: 'c1', label: T('floors 1 to 4', '1 階から 4 階の床') }, { c: 'ink', label: T('table', '振動台') }, ...(drive === 1 ? [{ c: 'muted', kind: 'fill', label: T('spectrum of the shaking', '地震動のスペクトル') }] : [])]);
      // the drawing itself
      st.show = (t) => {
        const p = at(t); g.clear('over'); g.vline(clamp(drive === 0 ? t % tEnd : t, 0, tEnd), { c: 'hl', w: 1.6, layer: 'over' });
        if (st.tower) { const zs = st.tower.pose([0, ...p.slice(1).map((x) => x * U)], 0.02, soft); st.table.move(p[0] * U); st.ls.point([(p[0] + (p[3] + p[4]) / 2) * U + PW / 2, -0.9, (zs[3] + zs[4] + PT) / 2]); st.hd.at([p[N] * U, -PD / 2 - 0.1, zs[N] + PT / 2]); }
        if (st.stick) { const k = 1 / (TW.h + TW.plate); st.stick.clear('over'); const X = [p[0], ...p.slice(1).map((x) => x + p[0])]; for (let i = 0; i <= N; i++) st.stick.seg([X[i] * k - 0.6, i], [X[i] * k + 0.6, i], { c: i === N ? 'c2' : i ? 'c1' : 'ink', w: 5, layer: 'over' }); for (let i = 0; i < N; i++) for (const s of [-0.55, 0.55]) st.stick.line(L.sample(0, 1, 12, (q) => [lerp(X[i], X[i + 1], q * q * (3 - 2 * q)) * k + s, i + q]), { c: 'muted', w: 2, layer: 'over' }); }
      };
      // readouts
      let dr, roofMax;
      if (drive === 0) { dr = S1.drift; roofMax = S1.amp[N - 1]; } else { const T1 = P.map((p) => p.slice(1)); dr = L.seq(N, (i) => Math.max(...T1.map((p) => Math.abs(p[i] - (i ? p[i - 1] : 0))))); roofMax = Math.max(...T1.map((p) => Math.abs(p[N - 1]))); }
      const worst = dr.indexOf(Math.max(...dr)), sig = L.seq(N, (i) => (3 * TW.E * TW.t * Math.cbrt(i ? 1 : soft) * dr[i]) / TW.h ** 2 / 1e6), smax = Math.max(...sig);
      ctx.readout([
        { k: T('natural frequencies', '固有振動数'), v: tx`\(${Mo.slice(0, 3).map((q) => tm(q.f, 2)).join(',\\ ')}\ \mathrm{Hz}\)` },
        { k: T('largest sway of the roof', '屋上の揺れの最大'), v: tx`\(${tm(roofMax * 1e3, 1)}\ \mathrm{mm}\)`, tone: 'key' },
        { k: drive === 0 ? T('roof over table', '屋上と台の比') : T('damping per cycle, mode 1', '1 周期ごとの減衰（1 次）'), v: drive === 0 ? tx`\(\times${tm(roofMax / AMP, 1)}\)` : tx`\(-${tm(100 * (1 - Math.exp((-TAU * z) / Math.sqrt(1 - z * z))), 1)}\,\%\)` },
        { k: T('largest story drift', '最大の層間変形'), v: tx`\(${tm(dr[worst] * 1e3, 1)}\ \mathrm{mm}\)${T(` (story ${worst + 1})`, `（${worst + 1} 階）`)}` },
        { k: T('bending stress in the strips', '板ばねの曲げ応力'), v: tx`\(${tm(smax, 0)}\ \mathrm{MPa}\)`, tone: smax > 1100 ? 'warn' : undefined },
      ], drive === 0
        ? (Math.abs(f0 / Mo[near].f - 1) < 0.03 ? T(`The table is in step with mode ${near + 1}: ${near === 0 ? 'every floor swings the same way, the roof most of all.' : `the tower bends into ${near + 1} alternating pieces, with floors in between that hardly move.`}`, `振動台が ${near + 1} 次モードに同調しています。${near === 0 ? 'すべての階が同じ向きに揺れ、屋上が最も大きく動きます。' : `塔は ${near + 1} つの部分に分かれて交互に曲がり、その間にほとんど動かない所ができます。`}`)
          : f0 < Mo[0].f ? T('Below its first natural frequency the tower mostly rides along with the table.', '1 次の固有振動数より低いところでは、塔はおおむね振動台と一緒に動きます。') : T('Between two peaks the modes partly cancel, and the frame moves far less.', '2 つの山の間ではモードどうしが打ち消し合い、骨組の動きはずっと小さくなります。'))
        : drive === 1 ? (soft < 0.8 ? T('A weak ground story takes nearly all the bending. In a real street this is the building with an open shop or garage at the bottom.', '弱い 1 階に変形がほとんど集中します。実際の街では、1 階が店舗や駐車場で開け放たれた建物にあたります。') : T('The tower picks its own frequencies out of the jumble of the shaking: the roof trace is nearly a clean wave at mode 1.', '塔は、地震動の雑多な揺れの中から自分の固有振動数を選び出します。屋上の線は、ほぼきれいな 1 次モードの波になります。'))
        : T('After the release the higher modes die first, because they go through more cycles each second. What is left is mode 1, shrinking by the same fraction every cycle.', '手を離すと、1 秒あたりの振動回数が多い高次モードから先に消えます。残るのは 1 次モードで、1 周期ごとに同じ割合で小さくなります。'));
      // initial still: the moment of largest roof sway
      let t0 = 0; if (drive < 2) { let b = -1; tt.forEach((t, k) => { const a = Math.abs(P[k][N]); if (a > b) { b = a; t0 = t; } }); }
      const keep = st.anim && st.key === drive ? st.anim.t : null; st.anim?.stop(); st.bar.replaceChildren(); st.key = drive;
      const lab3 = (t, lab) => { lab.textContent = drive === 0 ? (slow < 0.99 ? T(`slowed ${fmt(1 / slow, 1)} times`, `${fmt(1 / slow, 1)} 倍に遅くして表示`) : T('real speed', '実際の速さ')) : `${fmt(Math.min(t, tEnd), 1)} s`; };
      let ph = L.reduced() || keep === null ? t0 : keep;
      st.anim = L.animator(st.bar, (dt, t, lab) => {
        if (drive === 0) { ph += dt * slow; st.show(ph); lab3(ph, lab); return true; }
        const s = drive === 2 && st.held ? 0 : dt === 0 && L.reduced() ? t0 : t; st.show(s); lab3(s, lab); return s < tEnd;
      }, { autoplay: true, once: drive > 0, initialT: drive === 0 ? ph : keep !== null && drive === 1 ? Math.min(keep, tEnd - 0.01) : 0, duration: tEnd });
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 1.25 : 1.24, maxH: 640, camera: [13.5, -27.5, 12.5], target: [0.35, 0, 6.05], fov: 31, maxPolar: 1.56,
        label: T('3D model of a five-story steel frame on a shaking table. Drag to rotate.', '振動台に載った 5 階建て鋼製骨組の 3D 模型。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; S.backdrop(); const mt = materials(S);
          st.table = buildTable(S, mt, 7.4, 4.6); st.tower = buildTower(S, st.table.car, mt, TAGS); S._floorZ = -1.12;
          st.hd = S.handle([0, -PD / 2 - 0.1, 13], { c: 'hl', r: 0.17, plane: [[0, 1, 0], [0, -PD / 2 - 0.1, 0]], bounds: [-1.2, 1.2, -9, 9, 0, 20], onDrag: (q) => { st.pull = clamp(q.x / U, -0.12, 0.12); st.held = true; st.anim.t = 0; st.show(0); return st.hd.position.clone(); } });
          const up = () => { if (!st.held) return; st.held = false; ctx.redraw(); if (st.anim) { st.anim.t = 0; if (!L.reduced()) st.anim.play(); } };
          S.canvas.addEventListener('pointerup', up); S.canvas.addEventListener('pointercancel', up);
          st.ls = S.label(T('thin steel strips', '薄い鋼の板ばね'), [3.4, -1, 8.9], { small: true, to: [1.52, -0.9, 9.0] }); S.label(T('carriage on rails', 'レール上の台車'), [3.6, -1.7, 1.2], { small: true, to: [2.0, -1.7, -0.08] });
        },
        update() { st.hd.enable(Math.round(v.drive) === 2); st.show(drive === 0 ? ph : drive === 2 ? 0 : L.reduced() ? t0 : Math.min(st.anim.t, tEnd)); },
        fallback() { st.flat = true; if (!st.stick || !st.stickHost?.isConnected) { st.v3.replaceChildren(); st.stickHost = L.h('div', '', st.v3); st.stick = L.fig(st.stickHost, { x: [-2.2, 2.2], y: [-0.4, 5.4], equal: true, axes: false, grid: false, maxH: 420 }); } st.show(drive === 0 ? ph : L.reduced() ? t0 : 0); },
      });
    },
  };

  /* ================= 2. the same tower on sliding dishes ================= */
  const XF = -3.7, XI = 2.7, BX = [-1.32, 1.32], SLR = 0.2, H0 = 0.1, PADH = 0.62, ZB = 0.12, HC = 0.28;      // tower centers, dish centers, slider radius, dish floor, slider plus housing, base plate, height of the hinge
  D['eb-isolation'] = {
    three: true,
    render(ctx, v) {
      const st = frameOf(ctx, (s) => {
        s.cap1 = L.h('p', 'lab-cap', s.frame); s.v3 = L.h('div', '', s.frame); s.bar = L.h('div', '', s.frame);
        const row = L.h('div', 'lab-row is-wide', s.frame); s.c1 = L.h('div', 'lab-col', row); s.c2 = L.h('div', 'lab-col', row);
        s.cap2 = L.h('p', 'lab-cap', s.c1); s.g2 = L.h('div', '', s.c1); s.cap3 = L.h('p', 'lab-cap', s.c2); s.g3 = L.h('div', '', s.c2); s.leg = L.h('div', '', s.frame);
      });
      const R = v.R, mu = v.mu, pga = v.pga * G, close = Math.round(v.view) === 1, I = isolated(R, mu, pga), Q = quake(0.02, 1, pga), N = TW.N, tEnd = 20;
      const at = (a, t) => { const q = Math.min(I.n - 1.001, t / I.dt), i = Math.floor(q); return lerp(a[i], a[i + 1], q - i); };
      L.setText(st.cap1, close && !isFlat(st)
        ? T(tx`One bearing, seen by an observer riding on the table. The slab hangs on a hinged steel slider with a low-friction pad; the slider climbs the polished dish whichever way it goes, so the weight above always pushes it back to the middle.`, tx`振動台に乗った人から見た、1 つの支承です。床板は、低摩擦のパッドが付いた、首の振れる鋼のスライダーに載っています。磨かれた皿の上をどちらへ動いてもスライダーは登ることになるので、上の重さがいつもそれを中央へ押し戻します。`)
        : T(tx`Two identical towers on one shaking table, drawn to true scale. The left one is bolted to a steel block. The right one stands on four shallow steel dishes and is free to slide. Both feel the same synthetic earthquake.`, tx`1 台の振動台に載った同じ 2 つの塔で、実寸どおりです。左は鋼の台座にボルトで固定され、右は 4 枚の浅い鋼の皿に載っていて自由に滑ります。どちらも同じ合成地震動を受けます。`));
      L.setText(st.cap2, T(tx`Acceleration of the two roofs, in units of \(g\). This is what throws people and furniture about.`, tx`2 つの屋上の加速度を \(g\) 単位で表しています。人や家具を投げ飛ばすのは、この加速度です。`));
      L.setText(st.cap3, T(tx`The bearings’ pull on the slab, over the weight, against how far it has slid. Drag the points: friction \(\mu\) sets the width of the loop, the dish radius \(R\) its slope \(1/R\).`, tx`支承が床板を引く力（重さとの比）と、床板が滑った距離です。点をドラッグしてください。摩擦係数 \(\mu\) がループの幅を、皿の半径 \(R\) が傾き \(1/R\) を決めます。`));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const top = Math.max(0.3, maxAbs(Q.acc[N - 1]) / G, I.aRoof / G) * 1.08, step = 4;
      const f = L.fig(st.g2, { x: [0, tEnd], y: [-top, top], aspect: 0.56, maxH: 290, xlabel: T('time (s)', '時間（s）'), ylabel: tx`\(a/g\)` });
      const curve = (a) => { const p = []; for (let i = 0; i <= tEnd / I.dt; i += step / 2) p.push([i * I.dt, a[i] / G]); return p; };
      f.line(curve(Q.acc[N - 1]), { c: 'c2', w: 1.2, op: 0.9 }); f.line(curve(I.a[N]), { c: 'c1', w: 2 });
      const yl = Math.max(0.12, (mu + RIM / R) * 1.2, Math.min(3 * (mu + RIM / R), maxAbs(I.force) * 1.1)), g = L.fig(st.g3, { x: [-118, 118], y: [-yl, yl], aspect: 0.85, maxH: 290, xlabel: T('slid (mm)', '滑った距離（mm）'), ylabel: tx`\(F/W\)` });
      for (const s of [-1, 1]) { g.vline(s * RIM * 1e3, { c: 'muted', dash: '4 4' }); g.line([[-100, s * mu - 0.1 / R], [100, s * mu + 0.1 / R]], { c: 'muted', w: 1.1, dash: '5 4' }); }
      g.text(97, -yl * 0.9, T('rim', '縁'), { small: true, anchor: 'end', c: 'muted' });
      const lp = []; for (let i = 0; i <= tEnd / I.dt; i++) lp.push([I.u[0][i] * 1e3, clamp(I.force[i], -yl, yl)]); g.line(lp, { c: 'c1', w: 1.3, op: 0.8 });
      g.handle(0, mu, { c: 'c3', axis: 'y', bounds: [-118, 118, 0.01, 0.15], label: T('friction', '摩擦係数'), onDrag: (x, y) => ctx.set('mu', clamp(Math.round(y * 200) / 200, 0.01, 0.15)) });
      g.handle(100, mu + RIM / R, { c: 'hl', axis: 'y', bounds: [-118, 118, mu + 0.02, mu + 0.4], label: T('dish radius', '皿の半径'), onDrag: (x, y) => ctx.set('R', clamp(Math.round((RIM / Math.max(0.02, y - mu)) * 20) / 20, 0.5, 3)) });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c2', label: T('bolted tower', '固定した塔') }, { c: 'c1', label: T('tower on dishes', '皿に載せた塔') }, { c: 'muted', dash: true, label: T(tx`\(\pm\mu+u/R\)`, tx`\(\pm\mu+u/R\)`) }]);
      st.show = (t) => {
        f.clear('over'); f.vline(clamp(t, 0, tEnd), { c: 'hl', w: 1.6, layer: 'over' });
        const ug = at(I.ug, t), us = at(I.u[0], t), xf = [0, ...Q.u.map((a) => at(a, t) * U)], xi = I.u.map((a) => at(a, t) * U);
        g.clear('over'); g.dot(us * 1e3, clamp(at(I.force, t), -yl, yl), { c: 'c1', r: 6, layer: 'over' });
        if (st.iso) st.iso.pose(ug * U, xf, xi, close);
        if (st.stick) { const s = st.stick, k = 1 / (TW.h + TW.plate); s.clear('over'); const tower = (X, x0, z0, c) => { for (let i = 0; i <= N; i++) s.seg([x0 + X[i] / U * k - 0.6, z0 + i], [x0 + X[i] / U * k + 0.6, z0 + i], { c, w: 5, layer: 'over' }); for (let i = 0; i < N; i++) for (const e of [-0.55, 0.55]) s.line(L.sample(0, 1, 10, (q) => [x0 + e + (lerp(X[i], X[i + 1], q * q * (3 - 2 * q)) / U) * k, z0 + i + q]), { c: 'muted', w: 2, layer: 'over' }); }; const b = ug * k; s.rect(b - 3.2, -0.5, 6.4, 0.25, { c: 'ink', fo: 0.5, layer: 'over' }); tower(xf, b - 1.7, 0, 'c2'); tower(xi, b + 1.7, 0, 'c1'); for (const e of [-0.45, 0.45]) { s.line(L.sample(-0.45, 0.45, 20, (q) => [b + 1.7 + e + q, -0.25 + (q * q) / (2 * R * k)]), { c: 'muted', w: 2, layer: 'over' }); s.dot(b + 1.7 + e + us * k, -0.14, { c: 'hl', r: 4, layer: 'over' }); } }
      };
      const aF = maxAbs(Q.acc[N - 1]) / G; let dF = 0; for (let j = 0; j < N; j++) for (let i = 0; i < Q.n; i++) dF = Math.max(dF, Math.abs(Q.u[j][i] - (j ? Q.u[j - 1][i] : 0)));
      ctx.readout([
        { k: T(tx`sliding period \(2\pi\sqrt{R/g}\)`, tx`滑りの周期 \(2\pi\sqrt{R/g}\)`), v: tx`\(${tm(swingT(R), 2)}\ \mathrm{s}\)`, tone: 'key' },
        { k: T('peak roof acceleration: bolted, sliding', '屋上の最大加速度：固定、滑り'), v: tx`\(${tm(aF, 2)}\,g,\ ${tm(I.aRoof / G, 2)}\,g\)`, tone: I.aRoof / G < aF / 2 ? 'good' : undefined },
        { k: T('largest story drift: bolted, sliding', '最大の層間変形：固定、滑り'), v: tx`\(${tm(dF * 1e3, 1)},\ ${tm(I.drift * 1e3, 1)}\ \mathrm{mm}\)` },
        { k: T('farthest slide', '滑った最大距離'), v: tx`\(${tm(Math.min(I.umax, RIM) * 1e3, 0)}\ \mathrm{mm}\)`, tone: I.hit ? 'warn' : undefined },
        { k: T('energy lost to friction, over the weight', '摩擦で失われたエネルギー（重さとの比）'), v: tx`\(${tm(mu * I.slid * 1e3, 0)}\ \mathrm{mm}\)` },
      ], I.hit ? T('The slider has run out of dish and struck the rim, and the blow travels up the tower as a sharp spike. A real isolated building needs a clear gap all round, wide enough for the worst case.', 'スライダーが皿の端まで来て縁に当たり、その衝撃が鋭い山となって塔を伝わります。実際の免震建物には、最悪の場合にも足りるだけのすき間が周囲に必要です。')
        : mu >= 0.09 ? T('High friction keeps the slab close to home, but the sudden grabs and releases shake the floors above.', '摩擦が大きいと床板はあまり動きませんが、急に止まったり滑り出したりするたびに、上の階が揺さぶられます。')
          : T(tx`The tower’s own period is \(${tm(1 / modes(1).modes[0].f, 2)}\) s, right where the shaking is strongest. The dishes give it a much longer one, and the price is the distance it slides.`, tx`塔そのものの周期は \(${tm(1 / modes(1).modes[0].f, 2)}\) s で、ちょうど地震動の強いところにあります。皿はそれをずっと長い周期に変えます。その代わりに、滑る距離が必要になります。`));
      let t0 = 0, b = -1; for (let i = 0; i <= tEnd / I.dt; i++) { const a = Math.abs(Q.u[N - 1][i]) * 1.5 + Math.abs(I.u[0][i]); if (a > b) { b = a; t0 = i * I.dt; } }
      const keep = st.anim ? st.anim.t : 0; st.anim?.stop(); st.bar.replaceChildren();
      st.anim = L.animator(st.bar, (dt, t, lab) => { const s = L.reduced() && dt === 0 && t === 0 ? t0 : Math.min(t, tEnd); st.show(s); lab.textContent = `${fmt(s, 1)} s`; return t < tEnd; }, { autoplay: true, once: true, initialT: keep >= tEnd ? 0 : keep, duration: tEnd });
      const phone = (ctx.host.clientWidth || 900) < 560, q = phone ? 1.28 : 1, far = [[-0.1 + 8.1 * q, -37 * q, 6.6 + 8.4 * q], [-0.1, 0, 6.6]], view = close ? [[5.6, -8.6, 3.6], [XI + BX[1] * 0.35, -0.5, 0.75]] : far;
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 1.0 : 0.66, maxH: 600, camera: far[0], target: far[1], fov: 27, minDistance: 6, maxPolar: 1.56,
        label: T('3D model of two steel frames on a shaking table, one bolted down and one on sliding bearings. Drag to rotate.', '振動台に載った 2 つの鋼製骨組の 3D 模型。片方は固定、片方は滑り支承の上にあります。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; S.backdrop(); S._floorZ = -1.12; const TH = S.THREE, mt = materials(S), tb = buildTable(S, mt, 15, 11.6, 5.7), car = tb.car;
          const put = (geo, m, x, y, z, p = car) => { const q = new TH.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; p.add(q); return q; };
          const lift = ZB + H0 + PADH + 0.2;                                          // the isolated tower's own base stands this high
          put(plateGeo(TH, 3.5, 2.5, 0.16, 0.12, 0.02), mt.steel, XF, 0, 0); put(plateGeo(TH, 3.1, 2.1, lift - 0.16, 0.08, 0.03), mt.paint, XF, 0, 0.16);
          const bolt = copies(S, new TH.CylinderGeometry(0.09, 0.09, 0.09, 6).rotateX(PI / 2), mt.screw, 8, car, { shadow: false }); [[-1.62, -1.12], [1.62, -1.12], [-1.62, 1.12], [1.62, 1.12]].forEach(([a, c], i) => bolt.put(i, XF + a, c, 0.2)); [[-2.5, -2.5], [2.5, -2.5], [-2.5, 2.5], [2.5, 2.5]].forEach(([a, c], i) => bolt.put(4 + i, XI + a, c, ZB + 0.04)); bolt.done();
          put(plateGeo(TH, 5.4, 5.4, ZB, 0.14, 0.02), mt.paint, XI, 0, 0);
          const gF = new TH.Group(), gI = new TH.Group(); car.add(gF, gI); gF.position.x = XF; gI.position.x = XI;
          const fixed = buildTower(S, gF, mt, L.seq(5, () => 'c2')), free = buildTower(S, gI, mt, L.seq(5, () => 'c1'));
          const slab = put(plateGeo(TH, 3.5, 3.5, 0.2, 0.14, 0.02), mt.alu, 0, 0, 0, gI);
          const lat = (p, n = 56) => new TH.LatheGeometry(p.map(([a, c]) => new TH.Vector2(a, c)), n).rotateX(PI / 2);
          const spots = BX.flatMap((x) => BX.map((y) => [x, y]));
          const body = copies(S, lat([[1, 0], [1, 1]]), mt.dark, 4, gI), bowl = copies(S, lat([[0, 0], [1, 1]]), S.mat('#dfe5ea', { metal: 1, rough: 0.09, coat: 0 }), 4, gI, { shadow: false });
          const slider = copies(S, lat([[0, 0.03], [SLR, 0.03], [SLR, 0.17], [0.17, 0.2], [0.15, 0.28], [0, 0.34]], 40), mt.brass, 4, gI), pad = copies(S, lat([[0, 0.0], [SLR - 0.006, 0.0], [SLR - 0.006, 0.032], [0, 0.032]], 40), S.mat('#e9e5da', { rough: 0.6, coat: 0 }), 4, gI, { shadow: false });
          const hous = copies(S, lat([[0.16, 0.3], [0.3, 0.28], [0.33, 0.3], [0.33, 0.44], [0.42, 0.48], [0.42, PADH], [0, PADH]], 44), mt.steel, 4, gI);
          let Rk = 0; const dish = (Ru) => {
            const rc = RIM * U + SLR + (HC * RIM * U) / Ru, Rd = Ru + HC, zc = (r) => H0 + Rd - Math.sqrt(Rd * Rd - r * r), ze = zc(rc), arc = L.seq(21, (i) => [(rc * i) / 20, zc((rc * i) / 20)]);
            body.geometry.dispose(); body.geometry = lat([[0, 0], [1.31, 0], [1.31, ze + 0.1], [1.3, ze + 0.115], [rc + 0.015, ze + 0.115], [rc, ze + 0.1], [rc, ze - 0.004]], 72); bowl.geometry.dispose(); bowl.geometry = lat(arc, 72);
            spots.forEach(([x, y], i) => { body.put(i, x, y, ZB); bowl.put(i, x, y, ZB + 0.001); }); body.done(); bowl.done();
          };
          st.iso = {
            setR(r) { if (r !== Rk) { Rk = r; dish(r * U); } },
            pose(ug, xf, xi, near) {
              tb.move(ug); tb.root.position.x = near ? -ug : 0; const u = clamp(xi[0], -RIM * U, RIM * U), { th, up, x: sx, z: sz } = sliderPose(u, Rk * U, HC);
              fixed.pose(xf, lift); const z = ZB + H0 + up; slab.position.set(u, 0, z + PADH); free.pose(xi.map((x) => x - xi[0] + u), z + PADH + 0.2);
              spots.forEach(([x, y], i) => { slider.put(i, x + sx, y, ZB + H0 + sz, 0, -th); pad.put(i, x + sx, y, ZB + H0 + sz, 0, -th); hous.put(i, x + u, y, z); }); slider.done(); pad.done(); hous.done();
              st.lb?.forEach((q) => q.show(!near)); st.lc?.forEach((q) => q.show(near)); st.lc?.[1].set([XI + BX[1] + u + 1.9, -3.2, 0.95]); st.lc?.[1].point([XI + BX[1] + u + 0.2, BX[0] - 0.02, z + 0.1]);
            },
          };
          const lb = (s, p, to) => S.label(s, p, { small: true, align: 'middle', to });
          st.lb = [lb(T('bolted down', '固定'), [XF - 3.6, -1, 4.6], [XF - 1.55, -1, 1.02]), lb(T('free to slide', '自由に滑る'), [XI + 4.3, -1.7, 4.4], [XI + 1.9, -1.75, 0.95])];
          st.lc = [lb(T('polished steel dish', '磨いた鋼の皿'), [XI - 3.0, -2.2, 1.5], [XI + BX[0] - 0.7, BX[0] - 0.2, ZB + H0 + 0.03]), lb(T('hinged slider', '首の振れるスライダー'), [0, 0, 0], [0, 0, 0])];
        },
        update(S) {
          st.iso.setR(R); if (st.lastView !== close) { if (st.lastView !== undefined || close) S.look(view[0], view[1], true); st.lastView = close; }
          st.show(L.reduced() ? t0 : Math.min(st.anim.t, tEnd));
        },
        fallback() { st.flat = true; if (!st.stick || !st.stickHost?.isConnected) { st.v3.replaceChildren(); st.stickHost = L.h('div', '', st.v3); st.stick = L.fig(st.stickHost, { x: [-4.2, 4.2], y: [-0.7, 5.3], equal: true, axes: false, grid: false, maxH: 400 }); } st.show(L.reduced() ? t0 : Math.min(st.anim.t, tEnd)); },
      });
    },
  };

  /* ================= 3. the pendulum near the top of a tower (scene unit: 1 m) ================= */
  const BR = 2.75, NPL = 41, PLT = 0.125, ZTOP = 17.2, ZFL = -6.4, RC = 2.96, FLOORS = [-6.4, -2.2, 2.0, 6.2, 10.4, 14.6], ZL = -0.7;   // ball radius, plates, plate thickness, cable tops, damper floor, cable circle; cables end at ZL
  D['eb-tuned-mass'] = {
    three: true,
    render(ctx, v) {
      const st = frameOf(ctx, (s) => {
        const row = L.h('div', 'lab-row is-wide', s.frame); s.c1 = L.h('div', 'lab-col', row); s.c2 = L.h('div', 'lab-col', row);
        s.cap1 = L.h('p', 'lab-cap', s.c1); s.v3 = L.h('div', '', s.c1); s.bar = L.h('div', '', s.c1);
        s.cap2 = L.h('p', 'lab-cap', s.c2); s.g2 = L.h('div', '', s.c2); s.cap3 = L.h('p', 'lab-cap', s.c2); s.g3 = L.h('div', '', s.c2); s.leg = L.h('div', '', s.frame);
      });
      const len = v.len, zd = v.zd / 100, mu = v.mu / 100, Tf = v.Tf, fr = TB.Ts / perOf(len), g0 = TB.Ts / Tf, R0 = tmd(g0, fr, mu, zd), H = hartog(mu), w = TAU / Tf, xa = R0.x * TB.xst, ya = R0.y * TB.xst, xb = bare(g0) * TB.xst;
      const phX = Math.atan2(R0.X[1], R0.X[0]), phY = Math.atan2(R0.Y[1], R0.Y[0]), over = ya > TB.stop, yd = Math.min(ya, TB.stop);
      L.setText(st.cap1, T(tx`A 660-tonne steel ball, 5.5 m across, hung through the upper floors of a very tall tower; ${isFlat(st) ? 'here in section.' : 'the near side is cut away.'} ${isFlat(st) ? '' : 'Drag the gold point to slide the tuning frame along the cables: only the part below it swings. '}${isFlat(st) ? 'The sway of the tower is drawn four times too large.' : 'The sway is to true scale, and the people are 1.7 m tall.'}`, tx`超高層の塔の上層階に吊られた、直径 5.5 m、660 トンの鋼の球です。${isFlat(st) ? 'ここでは断面図で示します。' : '手前側は切り取っています。'}${isFlat(st) ? '' : '金色の点をドラッグすると、ケーブルに沿って調整枠が動きます。振れるのは枠より下の部分だけです。'}${isFlat(st) ? '塔の揺れは 4 倍に誇張しています。' : '揺れは実寸どおりで、人の身長は 1.7 m です。'}`));
      L.setText(st.cap2, T(tx`How far the top of the tower sways for the same wind, pushed at different periods. Without the ball there is one tall peak; with it, two low ones. Drag the point.`, tx`同じ強さの風がさまざまな周期で押したときの、塔の頂部の揺れです。球がなければ高い山が 1 つ、球があれば低い山が 2 つになります。点をドラッグしてください。`));
      L.setText(st.cap3, T('Two periods of steady motion. When the tuning is right, the ball swings a quarter of a period behind the tower, so its pull is always against the tower’s velocity.', '定常な揺れの 2 周期分です。調整が合っていると、球は塔より 4 分の 1 周期遅れて振れるので、球が引く力はいつも塔の速度と逆向きになります。'));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const cm = (x) => x * TB.xst * 100, f = L.fig(st.g2, { x: [5.4, 8.6], y: [0, 32], aspect: 0.72, maxH: 300, xlabel: T(tx`period of the gusts (s)`, tx`風の周期（s）`), ylabel: 'cm' });
      f.line(L.sample(5.4, 8.6, 400, (t) => [t, cm(bare(TB.Ts / t))]), { c: 'muted', w: 1.8, dash: '5 4' });
      f.line(L.sample(5.4, 8.6, 400, (t) => [t, Math.min(33, cm(tmd(TB.Ts / t, fr, mu, zd).x))]), { c: 'c1', w: 2.6 });
      f.vline(perOf(len), { c: 'c3', dash: '3 3', w: 1.3, layer: 'under' }); f.text(perOf(len), 30.5, T('ball', '球'), { small: true, c: 'c3', dx: 5, anchor: 'start', layer: 'main' });
      f.handle(Tf, clamp(cm(R0.x), 0, 32), { c: 'hl', axis: 'x', bounds: [5.4, 8.6, 0, 32], label: T('period of the gusts', '風の周期'), onDrag: (x) => ctx.set('Tf', clamp(Math.round(x * 50) / 50, 5.4, 8.6)) });
      const yl = Math.max(20, ya * 100, xb * 100) * 1.15, g = L.fig(st.g3, { x: [0, 2 * Tf], y: [-yl, yl], aspect: 0.5, maxH: 220, xlabel: T('time (s)', '時間（s）'), ylabel: 'cm' });
      g.line(L.sample(0, 2 * Tf, 160, (t) => [t, ya * 100 * Math.cos(w * t + phY)]), { c: 'c2', w: 2 }); g.line(L.sample(0, 2 * Tf, 160, (t) => [t, xa * 100 * Math.cos(w * t + phX)]), { c: 'c1', w: 2.6 });
      if (over) for (const s of [-1, 1]) g.hline(s * 150, { c: 'c2', dash: '3 3', w: 1.2 });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('top of the tower, with the ball', '塔の頂部（球あり）') }, { c: 'muted', dash: true, label: T('top of the tower, without it', '塔の頂部（球なし）') }, { c: 'c2', label: T('ball, relative to the tower', '塔に対する球の動き') }, { c: 'c3', dash: true, label: T('the ball’s own period', '球そのものの周期') }]);
      st.show = (t) => {
        const X = xa * Math.cos(w * t + phX), Y = yd * Math.cos(w * t + phY), tt = ((t % (2 * Tf)) + 2 * Tf) % (2 * Tf);
        g.clear('over'); g.dot(tt, X * 100, { c: 'c1', r: 5, layer: 'over' }); g.dot(tt, clamp(ya * 100 * Math.cos(w * t + phY), -yl, yl), { c: 'c2', r: 5, layer: 'over' });
        st.ball3?.(X, Y, len);
        if (st.stick) { const s = st.stick; s.clear('over'); const b = X * 4; for (const z of FLOORS) { s.seg([b - 11, z], [b - 5, z], { c: 'muted', w: 3, layer: 'over' }); s.seg([b + 5, z], [b + 11, z], { c: 'muted', w: 3, layer: 'over' }); } for (const e of [-11, 11]) s.seg([b + e, -7], [b + e, 18], { c: 'ink', w: 4, layer: 'over' }); for (const e of [-1, 1]) { s.seg([b + e * RC, ZTOP], [b + e * RC, len + ZL], { c: 'muted', w: 2, layer: 'over' }); s.seg([b + e * RC, len + ZL], [b + Y + e * RC, ZL], { c: 'muted', w: 2, layer: 'over' }); } s.seg([b - 3.6, len + ZL], [b + 3.6, len + ZL], { c: 'c3', w: 5, layer: 'over' }); s.circle(b + Y, 0, BR, { c: 'hl', fill: 'hl', fo: 0.85, layer: 'over' }); }
      };
      const lag = ((((phX - phY) * 180) / PI) % 360 + 360) % 360, pk = peakOf(fr, mu, zd)[1];
      ctx.readout([
        { k: T('sway of the top: with, without', '頂部の揺れ：球あり、球なし'), v: tx`\(${tm(xa * 100, 1)},\ ${tm(xb * 100, 1)}\ \mathrm{cm}\)`, tone: 'key' },
        { k: T('swing of the ball', '球の振れ'), v: tx`\(\pm${tm(ya, 2)}\ \mathrm{m}\)`, tone: over ? 'warn' : undefined },
        { k: T(tx`period of the ball \(2\pi\sqrt{\ell/g}\)`, tx`球の周期 \(2\pi\sqrt{\ell/g}\)`), v: tx`\(${tm(perOf(len), 2)}\ \mathrm{s}\)` },
        { k: T('ball behind tower', '塔に対する球の遅れ'), v: tx`\(${tm(lag, 0)}^\circ\)`, tone: Math.abs(lag - 90) < 12 ? 'good' : undefined },
        { k: T('worst peak: now, best possible', '最悪の山：現在、最良'), v: tx`\(${tm(pk * TB.xst * 100, 1)},\ ${tm(peakOf(H.f, mu, H.z)[1] * TB.xst * 100, 1)}\ \mathrm{cm}\)` },
        { k: T(tx`best \(\ell\) and \(\zeta_d\) for this ball`, tx`この球に最良の \(\ell\) と \(\zeta_d\)`), v: tx`\(${tm(lenOf(TB.Ts / H.f), 2)}\ \mathrm{m},\ ${tm(H.z * 100, 1)}\,\%\)` },
      ], over ? T('The ball now reaches the bumper ring that limits its travel to 1.5 m, and this simple theory no longer holds. More damping, or better tuning, keeps it clear.', '球が、動きを 1.5 m までに抑えるバンパーの輪に届きました。この簡単な理論はもう成り立ちません。減衰を増やすか、調整を合わせれば、当たらずにすみます。')
        : zd < 0.02 ? T('With almost no damping the ball cancels the sway at its own period, and builds two sharp new peaks on either side of it. A tower meets gusts of many periods, so this is a bad bargain.', '減衰がほとんどないと、球は自分の周期では揺れを打ち消しますが、その両側に鋭い山が 2 つできます。塔はさまざまな周期の風を受けるので、これは割に合いません。')
          : Math.abs(perOf(len) - TB.Ts / H.f) > 0.25 ? T('The ball is out of tune: the tower’s own peak grows back. A few percent in period is enough to spoil it, which is why the cables carry an adjustable frame.', '球の調整がずれていて、塔本来の山が戻ってきています。周期が数パーセントずれるだけで効果が失われるので、ケーブルには位置を変えられる枠が付いています。')
            : T('Near the best setting the two peaks have equal height. The ball does not stop the wind; it takes the energy out of the building and turns it into heat in the oil of its dampers.', '最良の設定に近いと、2 つの山の高さがそろいます。球は風を止めるのではなく、建物からエネルギーを受け取り、ダンパーの油の中で熱に変えます。'));
      const t0 = ((-phY + TAU) % TAU) / w; let tp = st.tp ?? t0; st.anim?.stop(); st.bar.replaceChildren();
      st.anim = L.animator(st.bar, (dt, t, lab) => { tp += 3 * dt; st.tp = tp; st.show(L.reduced() && dt === 0 ? t0 : tp); lab.textContent = T('three times real speed', '実際の 3 倍の速さ'); return true; }, { autoplay: true });
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 1.25 : 1.3, maxH: 680, camera: [12, -33.5, 8.8], target: [0, 0.2, 3.75], fov: 37, minPolar: 0.95, maxPolar: 1.56,
        label: T('3D cutaway of the top of a tall building with a pendulum ball hanging inside. Drag to rotate.', '高層建築の頂部の 3D 断面模型。内部に振り子の球が吊られています。ドラッグで回転できます。'),
        init(S) { st.flat = false; S.backdrop(); buildTop(S, st, ctx); const c = S.controls, a0 = c.getAzimuthalAngle(); c.minAzimuthAngle = a0 - 0.95; c.maxAzimuthAngle = a0 + 0.75; },
        update() { st.show(L.reduced() ? t0 : tp); },
        fallback() { st.flat = true; if (!st.stick || !st.stickHost?.isConnected) { st.v3.replaceChildren(); st.stickHost = L.h('div', '', st.v3); st.stick = L.fig(st.stickHost, { x: [-14, 14], y: [-8, 19], equal: true, axes: false, grid: false, maxH: 460 }); } st.show(L.reduced() ? t0 : tp); },
      });
    },
  };
  function buildTop(S, st, ctx) {
    const TH = S.THREE, top = new TH.Group(), swing = new TH.Group(); S.add(top); top.add(swing);
    const conc = S.mat('#c9c5bd', { rough: 0.85, coat: 0 }), carpet = S.mat('#8e8577', { rough: 0.95, coat: 0 }), colM = S.mat('#7f8890', { rough: 0.4, metal: 0.55 }), glassM = S.mat('#9fc4cf', { opacity: 0.28, rough: 0.08, coat: 1 }), railM = S.mat('#cfd5da', { metal: 0.95, rough: 0.2 }), mull = S.mat('#56616b', { metal: 0.7, rough: 0.35 });
    const gold = S.mat('#d9a441', { metal: 0.72, rough: 0.33, coat: 0.5 }), goldD = S.mat('#b98428', { metal: 0.75, rough: 0.38, coat: 0.3 }), cab = S.mat('#d8b25c', { metal: 0.8, rough: 0.35 }), steel = S.mat('#aab2ba', { metal: 0.95, rough: 0.2 }), red = S.mat('#a8452f', { rough: 0.4, coat: 0.7 }), frameM = S.mat('#2f7d78', { rough: 0.4, coat: 0.6 });
    const add = (geo, m, x, y, z, p = top, sh = true) => { const q = new TH.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = sh; q.receiveShadow = true; p.add(q); return q; };
    const box = (w, d, h, m, x, y, z, p = top) => add(new TH.BoxGeometry(w, d, h), m, x, y, z + h / 2, p);
    // floors: slabs with an octagonal opening, the near side cut away at y = -2 so the ball stands clear
    const HX = 11, HY = 11, OP = 5.2, YC = -1.4, oct = (r) => L.seq(8, (i) => [r * Math.cos(PI / 8 + (i * PI) / 4) / Math.cos(PI / 8), r * Math.sin(PI / 8 + (i * PI) / 4) / Math.cos(PI / 8)]);
    const slabShape = () => {      // counter-clockwise: right edge up, back, left edge down, then round the opening
      const o = oct(OP), s = new TH.Shape(), x0 = OP; s.moveTo(x0, YC); s.lineTo(HX, YC); s.lineTo(HX, HY); s.lineTo(-HX, HY); s.lineTo(-HX, YC); s.lineTo(-x0, YC);
      const pts = o.filter((p) => p[1] > YC).sort((a, b) => Math.atan2(b[1], b[0]) - Math.atan2(a[1], a[0])).map((p) => p); // from angle pi down to 0
      const ang = (p) => { let a = Math.atan2(p[1], p[0]); if (a < -PI / 2) a += TAU; return a; }; pts.sort((a, b) => ang(b) - ang(a)); pts.filter((p) => !(Math.abs(Math.abs(p[0]) - OP) < 1e-6 && p[1] < YC)).forEach((p) => s.lineTo(p[0], p[1])); s.closePath(); return s;
    };
    const full = new TH.Shape([[-HX, YC], [HX, YC], [HX, HY], [-HX, HY]].map(([a, b]) => new TH.Vector2(a, b)));
    const base = new TH.Shape([[-HX, -7.8], [HX, -7.8], [HX, HY], [-HX, HY]].map(([a, b]) => new TH.Vector2(a, b))), ext = (s, t) => new TH.ExtrudeGeometry(s, { depth: t, bevelEnabled: false });
    FLOORS.forEach((z, i) => { add(ext(i === 0 ? base : slabShape(), 0.42), conc, 0, 0, z - 0.42); add(ext(i === 0 ? base : slabShape(), 0.03), carpet, 0, 0, z, top, false); });
    add(ext(full, 0.5), conc, 0, 0, 18.0);
    // glass balustrades round the openings, with a steel handrail
    const o8 = oct(OP + 0.12), edges = L.seq(8, (i) => [o8[i], o8[(i + 1) % 8]]).map(([a, b]) => { let [p, q] = [a, b]; const cut = (p1, q1) => [p1[0] + ((q1[0] - p1[0]) * (YC - p1[1])) / (q1[1] - p1[1]), YC]; if (p[1] < YC && q[1] < YC) return null; if (p[1] < YC) p = cut(p, q); if (q[1] < YC) q = cut(q, p); return [p, q]; }).filter(Boolean);
    FLOORS.slice(1, 5).forEach((z) => edges.forEach(([a, b]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), th = Math.atan2(b[1] - a[1], b[0] - a[0]), cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2; const gl = box(l - 0.06, 0.03, 0.95, glassM, cx, cy, z + 0.08); gl.rotation.z = th; gl.castShadow = false; const rl = add(new TH.CylinderGeometry(0.04, 0.04, l, 10).rotateZ(PI / 2), railM, cx, cy, z + 1.08); rl.rotation.z = th; }));
    // columns, facade
    for (const [x, y] of [[-9.4, 9.4], [9.4, 9.4], [-9.4, 1.6], [9.4, 1.6]]) box(1.5, 1.5, 25.2, colM, x, y, -7.0);
    add(new TH.PlaneGeometry(2 * HX, 25).rotateX(PI / 2), glassM, 0, HY + 0.08, 5.6, top, false);
    for (const s of [-1, 1]) add(new TH.PlaneGeometry(HY - YC, 25).rotateX(PI / 2).rotateZ(PI / 2), glassM, s * (HX + 0.08), (HY + YC) / 2, 5.6, top, false);
    const mg = new TH.BoxGeometry(0.12, 0.22, 25), mv = copies(S, mg, mull, 10 + 2 * 6, top, { shadow: false }); let k = 0; for (let i = 0; i <= 9; i++) mv.put(k++, -HX + (i * 2 * HX) / 9, HY + 0.14, 5.6); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) mv.put(k++, s * (HX + 0.14), HY - (i * (HY - YC)) / 5, 5.6, 0, 0, PI / 2); mv.done();
    // the beams the cables hang from
    for (const y of [-RC * 0.72, RC * 0.72]) box(2 * HX - 1.5, 0.5, 0.52, colM, 0, y, ZTOP + 0.28); box(7, 7, 0.28, colM, 0, 0, ZTOP);
    // the ball: 41 round plates cut to a sphere, stacked and welded
    const prof = [[0, -(NPL * PLT) / 2]]; for (let i = 0; i < NPL; i++) { const z0 = -(NPL * PLT) / 2 + i * PLT, zm = z0 + PLT / 2, r = Math.sqrt(BR * BR - zm * zm), e = 0.014; prof.push([r - e, z0], [r, z0 + e], [r, z0 + PLT - e], [r - e, z0 + PLT]); } prof.push([0, (NPL * PLT) / 2]);
    const crisp = (p, n) => { const g = new TH.LatheGeometry(p.map(([a, b]) => new TH.Vector2(a, b)), n).toNonIndexed(); return g.rotateX(PI / 2); };
    const bg = crisp(prof, 96); { const q = bg.attributes.position, nn = bg.attributes.normal, a = new TH.Vector3(), b = new TH.Vector3(), c = new TH.Vector3(); for (let i = 0; i < q.count; i += 3) { a.fromBufferAttribute(q, i); b.fromBufferAttribute(q, i + 1); c.fromBufferAttribute(q, i + 2); const f = b.clone().sub(a).cross(c.clone().sub(a)); if (f.lengthSq() < 1e-14) continue; f.normalize(); for (const [j, p] of [[i, a], [i + 1, b], [i + 2, c]]) { const h = Math.hypot(p.x, p.y), fh = Math.hypot(f.x, f.y); if (h > 1e-6 && fh > 1e-6) nn.setXYZ(j, (p.x / h) * fh, (p.y / h) * fh, f.z); else nn.setXYZ(j, f.x, f.y, f.z); } } }
    add(bg, gold, 0, 0, 0, swing);
    // the cradle: a ring below the equator on eight curved ribs that meet under the ball
    const az = L.seq(8, (i) => PI / 8 + (i * PI) / 4), zr = -1.0, rib = (a) => S.sweep((u) => { const t0 = Math.asin(zr / 2.95), t = lerp(t0, -PI / 2 + 0.2, u), r = 2.95; return [r * Math.cos(t) * Math.cos(a), r * Math.cos(t) * Math.sin(a), r * Math.sin(t)]; }, () => [[-0.09, -0.16], [0.09, -0.16], [0.09, 0.16], [-0.09, 0.16]], { n: 20, up: [Math.cos(a), Math.sin(a), 0], c: '#b98428', caps: true, add: false });
    az.forEach((a) => { const r = rib(a); r.material = goldD; r.material.side = TH.DoubleSide; r.castShadow = true; swing.add(r); });
    const rr = 2.95 * Math.cos(Math.asin(zr / 2.95)); add(new TH.TorusGeometry(rr + 0.02, 0.13, 14, 96), goldD, 0, 0, zr, swing); add(new TH.CylinderGeometry(0.78, 0.6, 0.3, 40).rotateX(PI / 2), goldD, 0, 0, -3.0, swing); add(new TH.CylinderGeometry(0.3, 0.3, 1.5, 32).rotateX(PI / 2), steel, 0, 0, -3.85, swing);
    // cables: straight from the beams to the tuning frame, then hanging to the ring
    const cg = new TH.CylinderGeometry(0.055, 0.055, 1, 14).translate(0, 0.5, 0), cabs = new TH.InstancedMesh(cg, cab, 16), lug = copies(S, new TH.BoxGeometry(0.3, 0.3, 0.5), goldD, 8, swing); cabs.castShadow = true; cabs.frustumCulled = false; top.add(cabs); az.forEach((a, i) => lug.put(i, RC * Math.cos(a), RC * Math.sin(a), zr + 0.1, 0, 0, a)); lug.done();
    const mx = new TH.Matrix4(), q = new TH.Quaternion(), up = new TH.Vector3(0, 1, 0), A = new TH.Vector3(), B = new TH.Vector3(), sc = new TH.Vector3();
    const span = (im, i, a, b) => { A.set(...a); B.set(...b).sub(A); const l = B.length(); im.setMatrixAt(i, mx.compose(A, q.setFromUnitVectors(up, B.normalize()), sc.set(1, l, 1))); };
    // the tuning frame: a square of beams that grips the cables, and four guides
    const fr = new TH.Group(); top.add(fr); const e = 3.35; for (const s of [-1, 1]) { box(2 * e + 0.36, 0.36, 0.42, frameM, 0, s * e, -0.21, fr); box(0.36, 2 * e - 0.36, 0.42, frameM, s * e, 0, -0.21, fr); } az.forEach((a) => { const x = RC * Math.cos(a), y = RC * Math.sin(a); if (Math.abs(x) > Math.abs(y)) box(e - Math.abs(x) + 0.12, 0.34, 0.34, frameM, Math.sign(x) * (Math.abs(x) + e - 0.0) / 2, y, -0.17, fr); else box(0.34, e - Math.abs(y) + 0.12, 0.34, frameM, x, Math.sign(y) * (Math.abs(y) + e) / 2, -0.17, fr); });
    for (const x of [-e, e]) for (const y of [-e, e]) add(new TH.CylinderGeometry(0.07, 0.07, 10.2, 12).rotateX(PI / 2), steel, x, y, ZTOP - 5.1);
    // eight oil dampers from the cradle ring down to the floor, each a body and a rod on two pins
    const da = L.seq(8, (i) => (i * PI) / 4), bodyG = new TH.CylinderGeometry(0.17, 0.17, 1, 22).translate(0, 0.5, 0), bodies = new TH.InstancedMesh(bodyG, red, 8), rods = new TH.InstancedMesh(new TH.CylinderGeometry(0.075, 0.075, 1, 16).translate(0, 0.5, 0), steel, 8), pinB = copies(S, new TH.SphereGeometry(0.2, 20, 14), steel, 8, top), foot = copies(S, new TH.BoxGeometry(0.7, 0.5, 0.28), colM, 8, top), pinT = copies(S, new TH.SphereGeometry(0.17, 20, 14), steel, 8, top);
    [bodies, rods].forEach((m) => { m.castShadow = true; m.frustumCulled = false; top.add(m); }); const Rf = BG.rf, zf = BG.zf; da.forEach((a, i) => { pinB.put(i, Rf * Math.cos(a), Rf * Math.sin(a), zf); foot.put(i, Rf * Math.cos(a), Rf * Math.sin(a), ZFL + 0.17, 0, 0, a); }); pinB.done(); foot.done();
    // the bumper ring round the pin under the ball: the pin can travel 1.5 m
    add(new TH.TorusGeometry(TB.stop + 0.3 + 0.16, 0.16, 16, 80), red, 0, 0, -4.3); for (let i = 0; i < 8; i++) { const a = PI / 8 + (i * PI) / 4, r = TB.stop + 0.46; add(new TH.CylinderGeometry(0.09, 0.09, 2.0, 12).rotateX(PI / 2), steel, r * Math.cos(a), r * Math.sin(a), ZFL + 1.0); }
    // visitors on the balconies, for scale
    const coat = ['#7a3b3b', '#2f4b6e', '#4d5a3c', '#8a6a3a', '#51415f'], man = new TH.LatheGeometry([[0, 0], [0.14, 0.0], [0.15, 0.05], [0.13, 0.75], [0.19, 0.85], [0.21, 1.25], [0.16, 1.42], [0.06, 1.46], [0.055, 1.5], [0, 1.5]].map(([a, b]) => new TH.Vector2(a, b)), 20).rotateX(PI / 2).scale(1.1, 0.75, 1), skin = S.mat('#c99d7c', { rough: 0.7, coat: 0 });
    [[-6.3, 0.2, 1], [6.2, 2.2, 2], [6.6, 3.0, 2], [-3.4, 6.2, 1], [3.0, 6.4, 1], [-6.4, 3.4, 3], [2.2, 6.3, 3], [-1.0, 6.2, 2]].forEach(([x, y, fl], i) => { add(man, S.mat(coat[i % 5], { rough: 0.8, coat: 0 }), x, y, FLOORS[fl] + 0.03).rotation.z = Math.atan2(-y, -x) + PI / 2; add(new TH.SphereGeometry(0.115, 18, 12).scale(1, 1, 1.15), skin, x, y, FLOORS[fl] + 1.63); });
    S._floorZ = -7.3;
    st.hf = S.handle([e, -e - 0.3, 11.7], { c: 'hl', r: 0.34, plane: [[0, 1, 0], [0, -e - 0.3, 0]], bounds: [e, e, -9, 9, 8, 15], onDrag: (p) => { const l = clamp(Math.round((p.z - ZL) * 20) / 20, 9, 15); ctx.set('len', l); return [e + st.X, -e - 0.3, l + ZL]; } });
    const lb = (s, p, to) => S.label(s, p, { small: true, to });
    const l1 = lb(T('tuning frame', '調整枠'), [-9.6, -3, 13.4], [-2.4, -3.4, 11.7]); const l2 = lb(T('oil dampers', 'オイルダンパー'), [8.4, -5, -2.6], [3.93, -3.93, -4.54]); lb(T('bumper ring', 'バンパーの輪'), [-9.6, -3, -4.0], [-1.7, -0.9, -4.2]);
    st.X = 0;
    st.ball3 = (X, Y, len) => {
      st.X = X; top.position.x = X; const { dz, dampers } = ballPose(Y, len); swing.position.set(Y, 0, dz); fr.position.z = len + ZL;
      az.forEach((a, i) => { const x = RC * Math.cos(a), y = RC * Math.sin(a); span(cabs, i, [x, y, ZTOP], [x, y, len + ZL]); span(cabs, 8 + i, [x, y, len + ZL], [x + Y, y, ZL + dz]); }); cabs.instanceMatrix.needsUpdate = true;
      dampers.forEach(({ p, t, l, u }, i) => { const on = (s) => [p[0] + u[0] * s, p[1] + u[1] * s, p[2] + u[2] * s]; pinT.put(i, ...t); span(bodies, i, p, on(BG.body)); span(rods, i, on(l - BG.rod), t); }); bodies.instanceMatrix.needsUpdate = true; rods.instanceMatrix.needsUpdate = true; pinT.done(); { const q = dampers[7]; l2.point([q.p[0] + 1.75 * q.u[0] + X, q.p[1] + 1.75 * q.u[1], q.p[2] + 1.75 * q.u[2]]); }
      st.hf.at([e + X, -e - 0.3, len + ZL]); l1.point([-2.4 + X, -3.4, len + ZL]); l1.set([-9.6, -3, len + ZL + 1.9]); S.invalidate();
    };
  }
})();
