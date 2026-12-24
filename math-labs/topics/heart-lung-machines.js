'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  /* ---------------- models (no DOM) ----------------
   * Circuit: a roller pump (6 inch raceway, 1/2 inch tubing) displaces a volume per turn fixed by its geometry; blood drains
   *   from the right atrium by gravity; the patient's veins are a compliance, so volume is conserved between veins and reservoir.
   * Oxygenator: 1.8 m2 of hollow fibers of 300 um outer diameter; hemoglobin binds oxygen at a sharp front that moves out from
   *   each fiber into the blood around it; the stirring factor is fixed by one published point (305 mL/min at 5 L/min).
   * Heat exchanger: counterflow, effectiveness from the number of transfer units; a body of two compartments.
   */
  const MMHG = 133.322, RHO = 1055, GR = 9.80665, MU = 0.0025, BSA = 1.9;
  const LMIN = 1e-3 / 60;                                                  // m3/s in one L/min
  // roller pump, lengths in mm: raceway radius, roller radius, tube wall
  const PUMP = { Rw: 76.2, rr: 25, wall: 2.38 };
  function tubeArea(ID, s) { return (PI * (ID - s) * s) / 2 + (PI * s * s) / 4; }   // lumen of a tube squashed to an inner gap s at constant perimeter
  function stroke(ID) {                                                     // mL per turn, two rollers
    const { Rw, rr, wall } = PUMP, OD = ID + 2 * wall, Rc = Rw - OD / 2, d = Rw - 2 * wall - rr, fm = Math.asin(rr / d), A0 = tubeArea(ID, ID);
    let lost = 0; const N = 4000;
    for (let i = 0; i < N; i++) { const f = -fm + (2 * fm * (i + 0.5)) / N, rho = d * Math.cos(f) + Math.sqrt(Math.max(0, rr * rr - d * d * Math.sin(f) ** 2)), s = clamp(Rw - rho - 2 * wall, 0, ID); lost += (A0 - tubeArea(ID, s)) * Rc * ((2 * fm) / N); }
    return (A0 * TAU * Rc - 2 * lost) / 1000;
  }
  const SV12 = stroke(12.7);
  const pumpFlow = (rpm, ID = 12.7) => ((ID === 12.7 ? SV12 : stroke(ID)) * rpm) / 1000;   // L/min
  function tubeDrop(Q, Dm, Lm) {                                            // mmHg; friction factor 64/Re or Blasius, whichever is larger
    if (Q <= 0) return 0; const V = (Q * LMIN) / ((PI * Dm * Dm) / 4), Re = (RHO * V * Dm) / MU, f = Math.max(64 / Re, 0.3164 * Math.pow(Re, -0.25));
    return (f * (Lm / Dm) * 0.5 * RHO * V * V) / MMHG;
  }
  const canID = (fr) => fr / 3 - 1.1;                                       // mm: outer diameter Fr/3, wall 0.55 mm
  function cannulaDrop(Q, fr) { const d = canID(fr) / 1000, V = (Q * LMIN) / ((PI * d * d) / 4); return (1.9 * 0.5 * RHO * V * V) / MMHG; }
  function jet(Q, fr) { const d = canID(fr) / 1000; return (Q * LMIN) / ((PI * d * d) / 4); }
  const head = (hcm) => (RHO * GR * hcm) / 100 / MMHG;                      // mmHg from h centimeters of blood
  const venLoss = (Q) => tubeDrop(Q, 0.0127, 1.8) + 18 * (Q / 5) ** 2;      // half-inch line and two-stage cannula
  function drain(h, cvp) { let a = 0, b = 15; const P = head(h) + Math.max(0, cvp); for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (venLoss(m) < P) a = m; else b = m; } return a; }
  const CV = 100, V0 = 1500, RPM0 = 100, H0 = 25, SVR = 14;                 // venous compliance mL/mmHg, reservoir at the default setting, mmHg per L/min
  const CVP0 = venLoss(pumpFlow(RPM0)) - head(H0);
  function circuit(rpm, h, fr) {
    const Q = pumpFlow(rpm), need = venLoss(Q) - head(h), cvp = Math.max(0, need), Vr = V0 - CV * (cvp - CVP0);
    const map = cvp + SVR * Q, dC = cannulaDrop(Q, fr), dT = tubeDrop(Q, 0.009525, 1.8), dF = 3 * Q, dO = 25 * Q;
    const pF = map + dC + dT, pO = pF + dF, pP = pO + dO;
    return { Q, CI: Q / BSA, cvp, need, Vr, empty: Vr <= 0, low: Vr < 400, map, dC, dT, dF, dO, line: pO, pump: pP, qmax: drain(h, 0), jet: jet(Q, fr), pRes: -head(h) };
  }
  // reservoir volume after a sudden change from the default setting; stops when it runs dry
  function reservoirRun(rpm, h, tEnd = 4, n = 480) {
    const Q = pumpFlow(rpm), dt = tEnd / n, out = [[0, V0]]; let V = V0;
    const f = (x) => { const c = CVP0 + (V0 - x) / CV, q = drain(h, c); return ((c <= 0 ? Math.min(q, Q) : q) - Q) * 1000; };   // veins drained flat give up no more than returns to them
    for (let i = 1; i <= n; i++) { const k1 = f(V), k2 = f(V + (dt * k1) / 2); V += dt * k2; if (V <= 0) { out.push([i * dt, 0]); break; } out.push([i * dt, V]); }
    return out;
  }
  // blood oxygen: Severinghaus curve; content in mL O2 per mL of blood
  const HUF = 1.34, ALPHA = 3.0e-5, DO2 = 1.6e-9, PFRONT = 100;
  const sat = (P) => (P <= 0 ? 0 : 1 / (1 + 23400 / (P * P * P + 150 * P)));
  const content = (P, Hb) => (HUF * Hb * sat(P)) / 100 + ALPHA * P;
  const inv = (fn, y, a, b) => { for (let i = 0; i < 70; i++) { const m = (a + b) / 2; if (fn(m) < y) a = m; else b = m; } return (a + b) / 2; };
  const FIB = { A: 1.8, d: 300e-6, id: 200e-6, eps: 0.45 };
  FIB.a = FIB.d / 2; FIB.b = FIB.a / Math.sqrt(1 - FIB.eps); FIB.Vb = (FIB.A * FIB.eps * FIB.d) / (4 * (1 - FIB.eps));   // sleeve of blood around a fiber; blood held in the bundle (m3)
  FIB.length = FIB.A / (PI * FIB.d);
  const mGeo = (R) => { const a = FIB.a; return 0.5 * R * R * Math.log(R / a) - (R * R - a * a) / 4; };
  const tauD = (() => { const { a, b } = FIB, l = Math.log(b / a); return ((b ** 4 * l) / 2 - ((b * b - a * a) * (3 * b * b - a * a)) / 8) / (b * b - a * a); })();
  // mean excess of oxygen pressure over the front's, in the sleeve already filled (quasi-steady logarithmic profile)
  const shell = (R) => { const a = FIB.a, l = Math.log(R / a), w = R * R - a * a; return l < 1e-9 ? 0.5 : (w / 2 - a * a * l) / (w * l); };
  function oxygenate(tRes, FiO2, Hb, Sv, mix) {
    const Pg = FiO2 * 713, Pv = inv(sat, Sv, 1, 120), cv = content(Pv, Hb), Cneed = content(PFRONT, Hb) - cv, dP = Pg - PFRONT, K = (mix * DO2 * ALPHA * dP) / Cneed;
    const tc = mGeo(FIB.b) / K, area = FIB.b ** 2 - FIB.a ** 2;
    let R = FIB.b, c, P, F = 1;
    if (tRes < tc) { R = inv(mGeo, K * tRes, FIB.a, FIB.b); F = (R * R - FIB.a ** 2) / area; c = cv + F * (content(PFRONT + dP * shell(R), Hb) - cv); P = inv((p) => content(p, Hb), c, 1, 800); }
    else { P = Pg - dP * (1 - shell(FIB.b)) * Math.exp((-(tRes - tc) * mix * DO2) / tauD); c = content(P, Hb); }
    return { R, c, P, S: sat(P), cv, Pv, tc, Pg, F };
  }
  const tRes = (Q) => FIB.Vb / (Q * LMIN);
  const uptake = (Q, FiO2, Hb, Sv, mix) => { const o = oxygenate(tRes(Q), FiO2, Hb, Sv, mix); return Q * 1000 * (o.c - o.cv); };   // mL O2/min
  const MIX = inv((m) => uptake(5, 1, 12, 0.65, m), 305, 1, 12);
  // heat exchanger and body
  const CB = 4000, CW = 4180, QW = 12, HXA = 0.22;                          // J per L K of blood and water, water flow L/min, metal area m2
  const effNTU = (N, r) => (Math.abs(1 - r) < 1e-9 ? N / (1 + N) : (1 - Math.exp(-N * (1 - r))) / (1 - r * Math.exp(-N * (1 - r))));
  const UA = (() => { const C = (5 * CB) / 60, r = (5 * CB) / (QW * CW); return C * inv((N) => effNTU(N, r), 0.55, 0.01, 20); })();   // W/K, from an effectiveness of 0.55 at 5 L/min
  function exchanger(Q, Tv, Tw) {
    const Cb = (Q * CB) / 60, Cw = (QW * CW) / 60, r = Cb / Cw, N = UA / Cb, e = effNTU(N, r), q = e * Cb * (Tw - Tv), Ta = Tv + q / Cb, Two = Tw - q / Cw;
    // profiles from the blood inlet (s = 0) to its outlet (s = 1), water the other way
    const prof = (s) => { const k = N * (1 - r), d0 = Two - Tv, x = Math.abs(k) < 1e-9 ? N * s * d0 : (d0 * (1 - Math.exp(-k * s))) / (1 - r); return [Tv + x, Two + r * x]; };
    return { e, q, Ta, Two, N, r, Cb, Cw, prof };
  }
  const BODY = { m: 75, c: 3470, core: 0.6, fp: 0.15, M37: 84 };
  const metab = (Tc) => BODY.M37 * Math.pow(0.93, 37 - Tc);
  const venT = (Tc, Tp) => (1 - BODY.fp) * Tc + BODY.fp * Tp;
  function bodyRun(Q, Tw, T0, tEnd = 60, n = 240) {
    const Cc = BODY.m * BODY.c * BODY.core, Cp = BODY.m * BODY.c * (1 - BODY.core), dt = (tEnd * 60) / n;
    const f = ([Tc, Tp]) => { const X = exchanger(Q, venT(Tc, Tp), Tw); return [(X.Cb * (1 - BODY.fp) * (X.Ta - Tc) + metab(Tc)) / Cc, (X.Cb * BODY.fp * (X.Ta - Tp)) / Cp]; };
    const out = [], rec = (i, y) => { const Tv = venT(y[0], y[1]), X = exchanger(Q, Tv, Tw); out.push({ t: (i * tEnd) / n, Tc: y[0], Tp: y[1], Tv, Ta: X.Ta }); };
    let y = [T0, T0]; rec(0, y);
    const ad = (u, k, h) => [u[0] + h * k[0], u[1] + h * k[1]];
    for (let i = 1; i <= n; i++) { const a = f(y), b = f(ad(y, a, dt / 2)), c = f(ad(y, b, dt / 2)), d = f(ad(y, c, dt)); y = [0, 1].map((k) => y[k] + (dt / 6) * (a[k] + 2 * b[k] + 2 * c[k] + d[k])); rec(i, y); }
    return out;
  }
  const M = { stroke, tubeArea, pumpFlow, tubeDrop, cannulaDrop, jet, canID, head, venLoss, drain, circuit, reservoirRun, sat, content, FIB, mGeo, shell, oxygenate, tRes, uptake, MIX, effNTU, exchanger, bodyRun, metab, venT, UA, BODY, CB, CW, QW, HXA, BSA, CVP0, V0, CV, SVR, PUMP, HUF, ALPHA, DO2, PFRONT, tauD };
  (window.LabModels = window.LabModels || {})['heart-lung-machines'] = M;

  /* ---------------- shapes shared by the scenes ---------------- */
  // Catmull-Rom through points, n samples per span
  const spline = (P, n = 10) => { const out = [], at = (i) => P[clamp(i, 0, P.length - 1)]; for (let i = 0; i + 1 < P.length; i++) for (let k = 0; k < n; k++) { const t = k / n, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); out.push([0, 1, 2].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t))); } out.push(P[P.length - 1].slice()); return out; };
  // distances for organic solids: a blend of rounded bars and ellipsoids, meshed by surface nets
  const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
  const bar = (p, a, b, ra, rb) => { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = p[0] - a[0], py = p[1] - a[1], pz = p[2] - a[2], t = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz + 1e-12), 0, 1); return Math.hypot(px - t * bx, py - t * by, pz - t * bz) - (ra + (rb - ra) * t); };
  const ell = (p, c, r) => { const x = (p[0] - c[0]) / r[0], y = (p[1] - c[1]) / r[1], z = (p[2] - c[2]) / r[2], k0 = Math.hypot(x, y, z), k1 = Math.hypot(x / r[0], y / r[1], z / r[2]); return k1 < 1e-9 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1; };
  const pipe = (p, P, r) => { let d = 1e9; for (let i = 0; i + 1 < P.length; i++) { const ra = typeof r === 'function' ? r(i / (P.length - 1)) : r, rb = typeof r === 'function' ? r((i + 1) / (P.length - 1)) : r; d = Math.min(d, bar(p, P[i], P[i + 1], ra, rb)); } return d; };
  function nets(f, lo, hi, N) {
    const sz = [0, 1, 2].map((k) => hi[k] - lo[k]), h = Math.max(...sz) / N, n = sz.map((s) => Math.ceil(s / h) + 1), [n0, n1, n2] = n, F = new Float32Array(n0 * n1 * n2), id = (i, j, k) => (i * n1 + j) * n2 + k;
    for (let i = 0; i < n0; i++) for (let j = 0; j < n1; j++) for (let k = 0; k < n2; k++) F[id(i, j, k)] = f([lo[0] + i * h, lo[1] + j * h, lo[2] + k * h]);
    const vid = new Int32Array(F.length).fill(-1), P = [], I = [], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    for (let i = 0; i + 1 < n0; i++) for (let j = 0; j + 1 < n1; j++) for (let k = 0; k + 1 < n2; k++) {
      const c = [0, 1, 2, 3, 4, 5, 6, 7].map((q) => F[id(i + (q >> 2), j + ((q >> 1) & 1), k + (q & 1))]); let neg = 0; for (const x of c) if (x < 0) neg++; if (neg === 0 || neg === 8) continue;
      let s = [0, 0, 0], m = 0; for (const [a, b] of E) if (c[a] < 0 !== c[b] < 0) { const t = c[a] / (c[a] - c[b]); s[0] += lerp(a >> 2, b >> 2, t); s[1] += lerp((a >> 1) & 1, (b >> 1) & 1, t); s[2] += lerp(a & 1, b & 1, t); m++; }
      vid[id(i, j, k)] = P.length / 3; P.push(lo[0] + (i + s[0] / m) * h, lo[1] + (j + s[1] / m) * h, lo[2] + (k + s[2] / m) * h);
    }
    const quad = (a, b, c, d, fl) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (fl) I.push(a, c, b, a, d, c); else I.push(a, b, c, a, c, d); };
    for (let i = 1; i + 1 < n0; i++) for (let j = 1; j + 1 < n1; j++) for (let k = 1; k + 1 < n2; k++) {
      const o = F[id(i, j, k)] < 0;
      if (o !== F[id(i + 1, j, k)] < 0) quad(vid[id(i, j - 1, k - 1)], vid[id(i, j, k - 1)], vid[id(i, j, k)], vid[id(i, j - 1, k)], !o);
      if (o !== F[id(i, j + 1, k)] < 0) quad(vid[id(i - 1, j, k - 1)], vid[id(i - 1, j, k)], vid[id(i, j, k)], vid[id(i, j, k - 1)], !o);
      if (o !== F[id(i, j, k + 1)] < 0) quad(vid[id(i - 1, j - 1, k)], vid[id(i, j - 1, k)], vid[id(i, j, k)], vid[id(i - 1, j, k)], !o);
    }
    const Nn = new Float32Array(P.length), e = h * 0.35;
    for (let q = 0; q < P.length; q += 3) {
      let p = [P[q], P[q + 1], P[q + 2]], g = [0, 0, 1];
      for (let it = 0; it < 3; it++) { g = [0, 1, 2].map((k) => { const a = p.slice(), b = p.slice(); a[k] += e; b[k] -= e; return (f(a) - f(b)) / (2 * e); }); if (it < 2) { const v = f(p), l2 = g[0] ** 2 + g[1] ** 2 + g[2] ** 2 + 1e-9, st = clamp(v / l2, -h, h); p = p.map((x, k) => x - st * g[k]); } }
      const l = Math.hypot(...g) || 1; P[q] = p[0]; P[q + 1] = p[1]; P[q + 2] = p[2]; Nn[q] = g[0] / l; Nn[q + 1] = g[1] / l; Nn[q + 2] = g[2] / l;
    }
    return { pos: new Float32Array(P), nor: Nn, idx: I };
  }
  const netMesh = (S, N, mat, colour) => {
    const TH = S.THREE, g = new TH.BufferGeometry(); g.setAttribute('position', new TH.BufferAttribute(N.pos, 3)); g.setAttribute('normal', new TH.BufferAttribute(N.nor, 3)); g.setIndex(N.idx);
    if (colour) { const C = new Float32Array(N.pos.length); for (let q = 0; q < C.length; q += 3) { const c = colour([N.pos[q], N.pos[q + 1], N.pos[q + 2]]); C[q] = c.r; C[q + 1] = c.g; C[q + 2] = c.b; } g.setAttribute('color', new TH.BufferAttribute(C, 3)); }
    const m = new TH.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; return m;
  };
  const onSurface = (f, p, lift = 0) => { let q = p.slice(); for (let it = 0; it < 14; it++) { const e = 0.004, g = [0, 1, 2].map((k) => { const a = q.slice(), b = q.slice(); a[k] += e; b[k] -= e; return (f(a) - f(b)) / (2 * e); }), l2 = g[0] ** 2 + g[1] ** 2 + g[2] ** 2 + 1e-9, v = f(q) - lift; q = q.map((x, k) => x - clamp(v / l2, -0.08, 0.08) * g[k]); } return q; };
  // many thin round fibers in one mesh: paths are lists of points
  function bundle(S, paths, r, k, mat) {
    const TH = S.THREE, P = [], Nn = [], I = [];
    for (const pa of paths) {
      if (pa.length < 2) continue; const base = P.length / 3;
      for (let i = 0; i < pa.length; i++) {
        const a = pa[Math.max(0, i - 1)], b = pa[Math.min(pa.length - 1, i + 1)], t = new TH.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), u = Math.abs(t.z) < 0.9 ? new TH.Vector3(0, 0, 1) : new TH.Vector3(1, 0, 0), n = u.sub(t.clone().multiplyScalar(u.dot(t))).normalize(), bb = t.clone().cross(n);
        for (let j = 0; j < k; j++) { const c = Math.cos((TAU * j) / k), s = Math.sin((TAU * j) / k), x = n.x * c + bb.x * s, y = n.y * c + bb.y * s, z = n.z * c + bb.z * s; P.push(pa[i][0] + r * x, pa[i][1] + r * y, pa[i][2] + r * z); Nn.push(x, y, z); }
        if (i) for (let j = 0; j < k; j++) { const q = base + (i - 1) * k, w = base + i * k, j2 = (j + 1) % k; I.push(q + j, q + j2, w + j, w + j, q + j2, w + j2); }
      }
    }
    const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new TH.BufferAttribute(new Float32Array(Nn), 3)); g.setIndex(I);
    const m = new TH.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; return m;
  }
  // blood in a clear tube: a colored core whose faint streaks drift along it, inside a clear wall
  let streakImg = null;
  function streaks(S) {
    if (!streakImg) {
      const w = 256, h = 32, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'), im = g.createImageData(w, h);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = i / w, y = j / h, a = 0.5 + 0.5 * Math.sin(TAU * (2 * x + 0.35 * Math.sin(TAU * y))) * Math.sin(TAU * (y * 2 + x)), b = 0.5 + 0.5 * Math.sin(TAU * (5 * x + y)), v = 176 + 79 * clamp(0.65 * a + 0.35 * b, 0, 1), k = 4 * (j * w + i); im.data[k] = im.data[k + 1] = im.data[k + 2] = v; im.data[k + 3] = 255; }
      g.putImageData(im, 0, 0); streakImg = cv;
    }
    const t = new S.THREE.CanvasTexture(streakImg); t.wrapS = t.wrapT = S.THREE.RepeatWrapping; t.colorSpace = S.THREE.SRGBColorSpace; return t;
  }
  function bloodTube(S, group, colour, ri, ro) {
    const TH = S.THREE, tex = streaks(S), core = S.mat(colour, { rough: 0.3, coat: 0.6 }); core.map = tex;
    const wall = S.mat('#ffffff', { opacity: 0.1, rough: 0.06, coat: 1, coatRough: 0.04 }); wall.side = TH.FrontSide;
    const a = new TH.Mesh(new TH.BufferGeometry(), core), b = new TH.Mesh(new TH.BufferGeometry(), wall); a.castShadow = true; group.add(a, b);
    let len = 1;
    return {
      set(P) { const c = new TH.CatmullRomCurve3(P.map((p) => new TH.Vector3(...p)), false, 'centripetal'); len = c.getLength(); const n = Math.max(24, Math.round(len * 14)); a.geometry.dispose(); b.geometry.dispose(); a.geometry = new TH.TubeGeometry(c, n, ri, 12, false); b.geometry = new TH.TubeGeometry(c, n, ro, 14, false); tex.repeat.set(len / 0.9, 1); tex.needsUpdate = true; },
      flow(d) { tex.offset.x -= d / 0.9; }, core, mesh: a,
    };
  }
  const lathe = (S, pts, mat, o = {}) => { const g = new S.THREE.LatheGeometry(pts.map(([r, z]) => new S.THREE.Vector2(Math.max(1e-4, r), z)), o.seg ?? 64, o.p0 ?? 0, o.pl ?? TAU).rotateX(PI / 2); const m = new S.THREE.Mesh(g, mat); m.castShadow = o.shadow !== false && !(mat.transmission > 0.5) && mat.opacity >= 0.6; m.receiveShadow = true; return m; };
  const cyl = (S, a, b, r, mat, r2 = r, seg = 32) => { const TH = S.THREE, A = new TH.Vector3(...a), B = new TH.Vector3(...b), d = B.clone().sub(A), m = new TH.Mesh(new TH.CylinderGeometry(r2, r, d.length(), seg), mat); m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new TH.Vector3(0, 1, 0), d.normalize()); m.castShadow = true; m.receiveShadow = true; return m; };
  const rbox = (S, w, d, h, r, mat) => { const TH = S.THREE, s = new TH.Shape(), x = w / 2 - r, y = d / 2 - r; s.absarc(x, y, r, 0, PI / 2); s.absarc(-x, y, r, PI / 2, PI); s.absarc(-x, -y, r, PI, 1.5 * PI); s.absarc(x, -y, r, 1.5 * PI, TAU); const e = Math.min(0.03, h * 0.2), m = new TH.Mesh(new TH.ExtrudeGeometry(s, { depth: h - 2 * e, bevelEnabled: true, bevelThickness: e, bevelSize: e, bevelOffset: -e, bevelSegments: 3, curveSegments: 10 }), mat); m.position.z = e; m.castShadow = true; m.receiveShadow = true; const g = new TH.Group(); g.add(m); return g; };

  /* the heart and its great vessels, seen from the front; 1 unit = 10 cm, origin near the middle of the right atrium's height */
  const AO = spline([[0.02, 0.1, 0.26], [-0.05, 0.03, 0.5], [-0.05, 0.02, 0.78], [0.06, 0.12, 0.99], [0.22, 0.28, 0.98], [0.3, 0.46, 0.78], [0.3, 0.57, 0.4], [0.27, 0.6, -0.05]], 4);
  const PT = spline([[0.1, -0.24, 0.24], [0.15, -0.2, 0.46], [0.2, -0.06, 0.64], [0.26, 0.1, 0.7]], 3);
  const PAR = spline([[0.2, 0.02, 0.68], [0.0, 0.24, 0.66], [-0.3, 0.3, 0.62], [-0.58, 0.3, 0.58]], 3), PAL = spline([[0.24, 0.06, 0.7], [0.45, 0.2, 0.7], [0.66, 0.27, 0.68]], 3);
  const SVC = [[-0.4, 0.1, 0.24], [-0.36, 0.12, 0.62], [-0.33, 0.13, 1.02]], IVC = [[-0.4, 0.12, -0.2], [-0.38, 0.17, -0.6]];
  const BR = [[[0.0, 0.08, 1.0], [-0.1, 0.06, 1.2], [-0.2, 0.05, 1.32]], [[0.1, 0.16, 1.04], [0.12, 0.15, 1.34]], [[0.2, 0.26, 1.04], [0.28, 0.26, 1.34]]];
  const heartParts = (p) => {
    const lv = smin(bar(p, [0.12, 0.1, 0.12], [0.44, -0.1, -0.5], 0.35, 0.13), ell(p, [0.2, 0.06, -0.02], [0.4, 0.36, 0.42]), 0.12);
    let rv = bar(p, [-0.2, -0.1, -0.16], [0.08, -0.22, 0.24], 0.25, 0.15); rv = smin(rv, bar(p, [-0.2, -0.1, -0.24], [0.34, -0.14, -0.46], 0.2, 0.09), 0.2);
    let ra = ell(p, [-0.42, 0.06, 0.03], [0.21, 0.24, 0.33]); ra = smin(ra, ell(p, [-0.24, -0.14, 0.32], [0.17, 0.1, 0.11]), 0.12);
    let la = ell(p, [0.06, 0.38, 0.3], [0.36, 0.19, 0.24]); la = smin(la, ell(p, [0.46, 0.0, 0.34], [0.14, 0.12, 0.1]), 0.14); la = Math.min(la, bar(p, [0.28, 0.36, 0.38], [0.58, 0.38, 0.45], 0.07, 0.065), bar(p, [0.28, 0.36, 0.22], [0.58, 0.36, 0.16], 0.07, 0.065), bar(p, [-0.2, 0.42, 0.38], [-0.56, 0.44, 0.38], 0.07, 0.065));
    const ao = Math.min(pipe(p, AO, (u) => 0.135 - 0.025 * u), pipe(p, BR[0], 0.058), pipe(p, BR[1], 0.042), pipe(p, BR[2], 0.045));
    const pa = smin(pipe(p, PT, 0.13), Math.min(pipe(p, PAR, 0.09), pipe(p, PAL, 0.09)), 0.05), ve = Math.min(pipe(p, SVC, 0.1), pipe(p, IVC, 0.115));
    return { lv, rv, ra, la, ao, pa, ve };
  };
  // the anterior interventricular groove, where the left anterior descending artery runs to the apex
  const IVG = [[0.29, -0.26, 0.3], [0.29, -0.33, 0.14], [0.31, -0.33, -0.06], [0.37, -0.3, -0.28], [0.45, -0.24, -0.5]];
  const heartF = (p) => { const q = heartParts(p); let d = smin(q.lv, q.rv, 0.07); d = smin(d, smin(q.ra, q.la, 0.06), 0.05); d = smin(d, q.ao, 0.05); d = smin(d, q.pa, 0.05); d = smin(d, q.ve, 0.06); const g = pipe(p, IVG, 0); return g < 0.2 ? d + 0.022 * Math.exp(-((g / 0.055) ** 2)) : d; };
  M.heartF = heartF; M.heartParts = heartParts; M.onSurface = (p, l) => onSurface(heartF, p, l);
  let heartNet = null;
  function buildHeart(S) {
    const TH = S.THREE, g = new TH.Group(), C = (h) => new TH.Color(h), n3 = S.noise.fbm3;
    heartNet ??= nets(heartF, [-0.78, -0.55, -0.78], [0.76, 0.76, 1.42], 96);
    const cl = { lv: C('#8c2a26'), rv: C('#96302a'), ra: C('#7a2830'), la: C('#7c2c2f'), ao: C('#d9a08e'), pa: C('#b98d9b'), ve: C('#5d5f86') }, fat = C('#e2bd6c');
    const col = (p) => {
      const q = heartParts(p), out = new TH.Color(0, 0, 0); let w = 0; for (const k in cl) { const a = Math.exp(-Math.max(-0.05, q[k]) / 0.018); out.r += cl[k].r * a; out.g += cl[k].g * a; out.b += cl[k].b * a; w += a; } out.multiplyScalar(1 / w);
      const n = n3(p[0] * 9 + 5, p[1] * 9, p[2] * 9, 4), vent = Math.min(q.lv, q.rv), av = Math.exp(-((vent - Math.min(q.ra, q.la)) ** 2) / 0.004), iv = Math.exp(-((pipe(p, IVG, 0) / 0.075) ** 2)) * 1.15 * smooth(-0.6, -0.25, p[2]), root = Math.exp(-((vent - Math.min(q.ao, q.pa)) ** 2) / 0.0022);
      out.lerp(fat, clamp((0.95 * av + 0.75 * iv + 0.7 * root) * smooth(0.36, 0.62, n + 0.12), 0, 0.85) * (vent < 0.08 ? 1 : 0.1));
      return out.multiplyScalar(0.86 + 0.28 * n3(p[0] * 30, p[1] * 30, p[2] * 30 + 7, 3));
    };
    g.add(netMesh(S, heartNet, S.mat('#ffffff', { vertexColors: true, rough: 0.42, coat: 0.7, coatRough: 0.22 }), col));
    const art = S.mat('#c9281f', { rough: 0.35, coat: 0.6 }), vein = S.mat('#4a4f86', { rough: 0.35, coat: 0.6 }), run = (P, r, m, lift = 0.004) => { const pts = spline(P, 6).map((p) => onSurface(heartF, p, lift)); g.add(new TH.Mesh(new TH.TubeGeometry(new TH.CatmullRomCurve3(pts.map((p) => new TH.Vector3(...p))), 70, r, 8, false), m)); };
    run(IVG, 0.02, art);                                                                                                                      // left anterior descending
    run([[0.29, -0.33, 0.12], [0.4, -0.3, -0.02], [0.52, -0.18, -0.18]], 0.013, art); run([[0.3, -0.33, -0.02], [0.43, -0.28, -0.2], [0.5, -0.18, -0.34]], 0.012, art);   // diagonals, over the left ventricle
    run([[-0.05, -0.25, 0.29], [-0.17, -0.24, 0.19], [-0.3, -0.21, 0.07], [-0.42, -0.19, -0.05], [-0.42, -0.1, -0.22], [-0.36, 0.0, -0.36]], 0.019, art);              // right coronary, in the groove beside the right atrium
    run([[-0.37, -0.2, 0.01], [-0.24, -0.29, -0.2], [0.02, -0.28, -0.4]], 0.013, art);                                                         // acute marginal
    run(IVG.map(([x, y, z]) => [x + 0.045, y, z - 0.02]).slice(0, 4), 0.016, vein);                                                            // great cardiac vein beside it
    return g;
  }

  /* ================= 1. the circuit (3D) ================= */
  // the pump tube between its raceway and the rollers: wall points and outward normals along the path, in the pump's own plane
  const RW = PUMP.Rw / 100, RR = PUMP.rr / 100, WL = PUMP.wall / 100, IDT = 0.127, ODT = IDT + 2 * WL, RD = RW - 2 * WL - RR, TH0 = 195 * DEG, TH1 = -15 * DEG, LEAD = 0.9;
  const bootPath = (() => { const out = [], nl = 26, na = 120; for (let i = 0; i < nl; i++) { const s = LEAD * (1 - i / nl); out.push([RW * Math.cos(TH0) - s * Math.sin(TH0), RW * Math.sin(TH0) + s * Math.cos(TH0), Math.cos(TH0), Math.sin(TH0)]); } for (let i = 0; i <= na; i++) { const a = lerp(TH0, TH1, i / na); out.push([RW * Math.cos(a), RW * Math.sin(a), Math.cos(a), Math.sin(a)]); } for (let i = 1; i <= nl; i++) { const s = (LEAD * i) / nl; out.push([RW * Math.cos(TH1) + s * Math.sin(TH1), RW * Math.sin(TH1) - s * Math.cos(TH1), Math.cos(TH1), Math.sin(TH1)]); } return out; })();
  // thickness left for the tube at each path point when the rotor stands at angle psi
  function squash(q, psi) { let t = ODT; for (const a of [psi, psi + PI]) { const wx = q[0] - RD * Math.cos(a), wy = q[1] - RD * Math.sin(a), wn = wx * q[2] + wy * q[3], disc = wn * wn - wx * wx - wy * wy + RR * RR; if (disc > 0) { const s = wn - Math.sqrt(disc); if (s > 0 && s < t) t = s; } } return t; }
  Object.assign(M, { bootPath, squash, SCENE: { RW, RR, WL, ODT, RD } });
  const PT0 = [0.25, -0.7, 1.15], PE2 = [0, 0.57, 0.8216], PN = [0, -0.8216, 0.57];
  const pumpW = (a, b, c) => [PT0[0] + a, PT0[1] + b * PE2[1] + c * PN[1], PT0[2] + b * PE2[2] + c * PN[2]];
  // reservoir: inner radius against height, and the level for a volume (1 cubic unit is 1 liter)
  const RES = [[0.07, 1.3], [0.46, 1.46], [0.63, 1.62], [0.83, 3.12]];
  const resR = (z) => { for (let i = 1; i < RES.length; i++) if (z <= RES[i][1]) return lerp(RES[i - 1][0], RES[i][0], (z - RES[i - 1][1]) / (RES[i][1] - RES[i - 1][1])); return RES[3][0]; };
  const resLevel = (V) => { let z = 1.3, s = 0; const dz = 0.002; while (s < V && z < 3.1) { s += PI * resR(z) ** 2 * dz; z += dz; } return z; };
  const VEN = '#5c0f1f', ART = '#c8141b';

  function buildCircuit(S, st) {
    const TH = S.THREE, root = new TH.Group(); S.add(root);
    const steel = S.mat('#c9ced4', { metal: 0.95, rough: 0.22 }), dark = S.mat('#3b4048', { rough: 0.45, coat: 0.4 }), paint = S.mat('#dfe5ea', { rough: 0.34, coat: 0.7 }), cap = S.mat('#8fb3c9', { rough: 0.35, coat: 0.7 }), black = S.mat('#24272c', { rough: 0.5 }), clear = S.mat('#f2f8fb', { glass: true, thickness: 0.03, ior: 1.2 }), sock = S.mat('#e9eef0', { rough: 0.95, coat: 0 });
    const add = (m, x = 0, y = 0, z = 0) => { m.position.x += x; m.position.y += y; m.position.z += z; root.add(m); return m; };
    // rolling base and its two masts
    add(rbox(S, 6.3, 2.8, 0.12, 0.18, paint), 0.55, -0.42, 0);
    for (const [x, y] of [[-2.3, -1.5], [3.4, -1.5], [-2.3, 0.66], [3.4, 0.66]]) { root.add(cyl(S, [x, y, -0.02], [x, y, -0.1], 0.07, steel)); root.add(cyl(S, [x - 0.05, y, -0.19], [x + 0.05, y, -0.19], 0.11, black)); }
    root.add(cyl(S, [-0.68, 0.5, 0.12], [-0.68, 0.5, 3.3], 0.055, steel)); root.add(cyl(S, [2.78, 0.58, 0.12], [2.78, 0.58, 3.3], 0.055, steel));
    const ring = (x, z, r) => { const m = new TH.Mesh(new TH.TorusGeometry(r, 0.03, 12, 60), steel); m.castShadow = true; add(m, x, 0, z); };
    ring(-1.6, 3.06, 0.9); root.add(cyl(S, [-0.68, 0.5, 3.06], [-0.82, 0.42, 3.06], 0.035, steel)); ring(2, 2.2, 0.665); root.add(cyl(S, [2.78, 0.58, 2.2], [2.55, 0.37, 2.2], 0.035, steel)); ring(3.35, 2.86, 0.375); root.add(cyl(S, [2.78, 0.58, 2.86], [3.08, 0.26, 2.86], 0.03, steel));
    // reservoir: clear shell, lid with ports, defoaming sock, blood
    root.add(((m) => { m.position.x = -1.6; return m; })(lathe(S, [...RES.map(([r, z]) => [r + 0.028, z - 0.01])], clear)));
    add(cyl(S, [0, 0, 3.12], [0, 0, 3.24], 0.93, cap), -1.6); add(cyl(S, [0, 0, 3.24], [0, 0, 3.29], 0.8, cap), -1.6); root.add(cyl(S, [-1.6, 0, 1.12], [-1.6, 0, 1.31], 0.095, cap));
    for (const [x, y] of [[-1.5, -0.05], [-1.95, 0.12], [-1.72, -0.42], [-1.25, 0.35]]) root.add(cyl(S, [x, y, 3.28], [x, y, 3.42], x === -1.5 ? 0.095 : 0.055, x === -1.5 ? cap : paint));
    add(cyl(S, [0, 0, 2.62], [0, 0, 3.1], 0.36, sock), -1.7, 0.08);
    st.bloodV = S.mat(VEN, { rough: 0.25, coat: 0.8 }); st.level = lathe(S, [[0.001, 1.3], [0.06, 1.3], [0.001, 1.31]], st.bloodV); st.level.position.x = -1.6; root.add(st.level);
    { const seg = []; for (let k = 1; k <= 12; k++) { const z = resLevel(k * 0.25), r = resR(z) + 0.034, w = k % 2 ? 0.1 : 0.2; for (let i = 0; i < 4; i++) { const a = -1.05 + (w * i) / 4, b = -1.05 + (w * (i + 1)) / 4; seg.push([[-1.6 + r * Math.cos(a), r * Math.sin(a), z], [-1.6 + r * Math.cos(b), r * Math.sin(b), z]]); } } S.lines(seg, { c: 'ink', opacity: 0.75, w: 1.6 }); }
    // oxygenator: pleated steel heat exchanger below, fiber bundle above, in one clear housing
    { const g = new TH.Group(); g.position.x = 2; root.add(g);
      g.add(cyl(S, [0, 0, 1.12], [0, 0, 1.3], 0.64, cap), cyl(S, [0, 0, 2.72], [0, 0, 2.86], 0.64, cap), cyl(S, [0, 0, 2.86], [0, 0, 2.93], 0.4, cap), cyl(S, [0, 0, 1.0], [0, 0, 1.12], 0.1, cap), cyl(S, [0, 0, 2.93], [0, 0, 3.04], 0.05, cap));
      g.add(lathe(S, [[0.615, 1.3], [0.615, 2.72]], clear));
      const pl = new TH.Shape(); for (let i = 0; i <= 120; i++) { const a = (TAU * i) / 120, r = i % 2 ? 0.55 : 0.42; i ? pl.lineTo(r * Math.cos(a), r * Math.sin(a)) : pl.moveTo(r, 0); } const pm = new TH.Mesh(new TH.ExtrudeGeometry(pl, { depth: 0.44, bevelEnabled: false }), S.mat('#b9c0c8', { metal: 0.9, rough: 0.28, flat: true })); pm.position.z = 1.3; pm.castShadow = true; g.add(pm);
      g.add(cyl(S, [0, 0, 1.74], [0, 0, 1.8], 0.585, cap)); st.fib = S.mat('#b5262a', { rough: 0.55, coat: 0.3 }); g.add(cyl(S, [0, 0, 1.8], [0, 0, 2.72], 0.53, st.fib));
      const paths = []; for (let i = 0; i < 84; i++) for (const sg of [1, -1]) { const a0 = (TAU * (i + (sg > 0 ? 0 : 0.5))) / 84, p = []; for (let k = 0; k <= 8; k++) { const a = a0 + sg * 0.42 * (k / 8 - 0.5); p.push([(sg > 0 ? 0.553 : 0.541) * Math.cos(a), (sg > 0 ? 0.553 : 0.541) * Math.sin(a), 1.8 + (0.92 * k) / 8]); } paths.push(p); }
      g.add(bundle(S, paths, 0.0085, 4, S.mat('#f6ebe4', { rough: 0.5, coat: 0.3 })));
      g.add(cyl(S, [0.6, 0, 2.55], [0.72, 0, 2.55], 0.075, cap));
      for (const [y, c] of [[0.22, '#2c62b4'], [-0.22, '#b7432c']]) { const s = -Math.sqrt(0.62 ** 2 - y * y) * 0; g.add(cyl(S, [y, 0.55, 1.21], [y, 0.78, 1.21], 0.06, steel)); const c3 = new TH.CatmullRomCurve3([[y, 0.74 + s, 1.21], [y, 0.92, 1.12], [y, 0.96, 0.8], [y, 0.9, 0.12]].map((p) => new TH.Vector3(...p))); const m = new TH.Mesh(new TH.TubeGeometry(c3, 30, 0.075, 12), S.mat(c, { rough: 0.5 })); m.castShadow = true; g.add(m); } }
    { const c3 = new TH.CatmullRomCurve3([[2, 0, 3.0], [2.02, 0.02, 3.2], [2.3, 0.35, 3.32], [2.62, 0.66, 3.2], [2.78, 0.72, 3.02]].map((p) => new TH.Vector3(...p))), m = new TH.Mesh(new TH.TubeGeometry(c3, 40, 0.032, 10), S.mat('#3f9a63', { rough: 0.4 })); m.castShadow = true; root.add(m); add(rbox(S, 0.42, 0.24, 0.5, 0.05, paint), 2.78, 0.76, 2.54); }
    // arterial line filter: clear housing round a pleated screen
    { const g = new TH.Group(); g.position.x = 3.35; root.add(g); g.add(lathe(S, [[0.07, 2.42], [0.1, 2.5], [0.33, 2.64], [0.35, 2.72], [0.35, 3.12], [0.28, 3.26], [0.06, 3.33]], clear)); const p = new TH.Shape(); for (let i = 0; i <= 72; i++) { const a = (TAU * i) / 72, r = i % 2 ? 0.25 : 0.19; i ? p.lineTo(r * Math.cos(a), r * Math.sin(a)) : p.moveTo(r, 0); }
      const m = new TH.Mesh(new TH.ExtrudeGeometry(p, { depth: 0.42, bevelEnabled: false }), S.mat('#d86a62', { rough: 0.7, coat: 0.1, flat: true })); m.position.z = 2.7; m.castShadow = true; g.add(m, cyl(S, [0, 0, 2.66], [0, 0, 2.7], 0.26, cap), cyl(S, [0, 0, 3.12], [0, 0, 3.16], 0.26, cap), cyl(S, [0, 0, 3.31], [0, 0, 3.42], 0.04, cap), cyl(S, [-0.46, 0, 3.05], [-0.33, 0, 3.05], 0.07, cap), cyl(S, [0, 0, 2.32], [0, 0, 2.46], 0.075, cap)); }
    // roller pump
    { const g = new TH.Group(); g.position.set(...PT0); g.quaternion.setFromRotationMatrix(new TH.Matrix4().makeBasis(new TH.Vector3(1, 0, 0), new TH.Vector3(...PE2), new TH.Vector3(...PN))); root.add(g);
      const s = new TH.Shape(), X = 1.02, Y = 0.98, r = 0.16, xb = 0.526; s.moveTo(xb, -Y); s.lineTo(X - r, -Y); s.absarc(X - r, -Y + r, r, -PI / 2, 0); s.lineTo(X, Y - r); s.absarc(X - r, Y - r, r, 0, PI / 2); s.lineTo(-X + r, Y); s.absarc(-X + r, Y - r, r, PI / 2, PI); s.lineTo(-X, -Y + r); s.absarc(-X + r, -Y + r, r, PI, 1.5 * PI); s.lineTo(-xb, -Y); s.lineTo(RW * Math.cos(TH0), RW * Math.sin(TH0)); s.absarc(0, 0, RW, TH0, TH1, true); s.lineTo(xb, -Y);
      const h = new TH.Mesh(new TH.ExtrudeGeometry(s, { depth: 0.36, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelOffset: -0.02, bevelSegments: 2, curveSegments: 60 }), paint); h.position.z = 0.0; h.castShadow = h.receiveShadow = true; g.add(h);
      const bp = rbox(S, 2.04, 1.96, 0.07, 0.16, dark); bp.position.z = -0.09; g.add(bp); g.add(cyl(S, [0, 0, -0.09], [0, 0, -0.62], 0.5, dark, 0.5, 48));
      const cl = rbox(S, 1.1, 0.12, 0.05, 0.03, steel); cl.position.set(0, -0.9, 0.31); g.add(cl); for (const a of [-0.0, 0.62, -0.62]) { if (a) { g.add(cyl(S, [a * 0.86, -0.9, 0.33], [a * 0.86, -0.9, 0.4], 0.035, black)); } } g.add(cyl(S, [0, -0.9, -0.02], [0, -0.9, 0.4], 0.04, black));
      const rot = new TH.Group(); g.add(rot); st.rot = rot;
      for (const z of [0.045, 0.375]) { const a = rbox(S, 2 * RD + 0.24, 0.3, 0.05, 0.13, steel); a.position.z = z - 0.025; rot.add(a); }
      st.rollers = [1, -1].map((q) => { const k = new TH.Group(); k.position.set(q * RD, 0, 0); k.add(cyl(S, [0, 0, 0.075], [0, 0, 0.345], RR, S.mat('#eef1f3', { metal: 0.9, rough: 0.12 }), RR, 56)); for (let i = 0; i < 3; i++) k.add(cyl(S, [0.17 * Math.cos((TAU * i) / 3), 0.17 * Math.sin((TAU * i) / 3), 0.34], [0.17 * Math.cos((TAU * i) / 3), 0.17 * Math.sin((TAU * i) / 3), 0.349], 0.035, black)); rot.add(k); return k; });
      rot.add(cyl(S, [0, 0, 0.0], [0, 0, 0.43], 0.14, steel), cyl(S, [0, 0, 0.42], [0, 0, 0.5], 0.17, black, 0.15)); for (const q of [1, -1]) rot.add(cyl(S, [q * RD, 0, 0.39], [q * RD, 0, 0.43], 0.05, black), cyl(S, [0, q * 0.12, 0.05], [0, q * 0.46, 0.05], 0.025, steel), cyl(S, [0, q * 0.49, 0.04], [0, q * 0.49, 0.38], 0.05, S.mat('#e8e2d2', { rough: 0.5 })));
      // the flexible tube
      const K = 20, n = bootPath.length, geo = new TH.BufferGeometry(), P = new Float32Array(n * K * 3), C = new Float32Array(n * K * 3), I = []; for (let i = 0; i + 1 < n; i++) for (let j = 0; j < K; j++) { const a = i * K + j, b = i * K + ((j + 1) % K); I.push(a, b, a + K, b, b + K, a + K); }
      geo.setAttribute('position', new TH.BufferAttribute(P, 3)); geo.setAttribute('color', new TH.BufferAttribute(C, 3)); geo.setIndex(I); const bm = new TH.Mesh(geo, S.mat('#ffffff', { vertexColors: true, rough: 0.22, coat: 1, coatRough: 0.06 })); bm.castShadow = bm.receiveShadow = true; bm.frustumCulled = false; g.add(bm);
      const cb = new TH.Color(VEN), cw = new TH.Color('#e9c9c4');
      st.setRotor = (psi) => { rot.rotation.z = psi; st.rollers.forEach((k) => { k.rotation.z = -psi * (RW / RR); }); for (let i = 0; i < n; i++) { const q = bootPath[i], t = squash(q, psi), w = (PI * (ODT - t)) / 2 + t, x = q[0] - (q[2] * t) / 2, y = q[1] - (q[3] * t) / 2, f = clamp((t - 2 * WL) / IDT, 0, 1), cr = lerp(cw.r, cb.r, smooth(0, 0.45, f)), cg = lerp(cw.g, cb.g, smooth(0, 0.45, f)), cc = lerp(cw.b, cb.b, smooth(0, 0.45, f)); for (let j = 0; j < K; j++) { const e = (TAU * j) / K, u = (t / 2) * Math.sin(e), k = (i * K + j) * 3; P[k] = x + q[2] * u; P[k + 1] = y + q[3] * u; P[k + 2] = 0.21 + (w / 2) * Math.cos(e); C[k] = cr; C[k + 1] = cg; C[k + 2] = cc; } } geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; geo.computeVertexNormals(); }; st.setRotor(0.5);
      add(rbox(S, 0.8, 0.62, 0.74, 0.08, paint), 0.25, -0.16, 0.12); }
    // tubing that never moves
    const mk = (c, half) => bloodTube(S, root, c, half ? 0.0635 : 0.0476, half ? 0.0875 : 0.0714);
    st.tubes = {}; const eL = pumpW(-0.4185, -1.043, 0.21), eR = pumpW(0.4185, -1.043, 0.21);
    st.tubes.a = mk(VEN, true); st.tubes.a.set([[-1.6, 0, 1.2], [-1.6, -0.04, 0.86], [-1.5, -0.32, 0.45], [-1.15, -0.95, 0.26], [-0.62, -1.5, 0.23], [-0.27, -1.58, 0.29], eL]);
    st.tubes.b = mk(VEN, false); st.tubes.b.set([eR, [0.77, -1.58, 0.29], [1.12, -1.5, 0.23], [1.6, -0.95, 0.26], [1.9, -0.32, 0.45], [2, -0.04, 0.78], [2, 0, 1.06]]);
    st.tubes.c = mk(ART, false); st.tubes.c.set([[2.7, 0, 2.55], [2.84, -0.01, 2.57], [2.88, -0.02, 2.7], [2.82, -0.02, 2.88], [2.84, 0, 3.02], [2.93, 0, 3.05]]);
    st.tubes.v = mk(VEN, true); st.tubes.r = mk(ART, false);
    // operating table and the heart on it: this group rides up and down
    root.add(cyl(S, [0.25, 1.12, -0.28], [0.25, 1.12, 1.9], 0.19, dark)); st.inner = cyl(S, [0.25, 1.12, 0], [0.25, 1.12, 1], 0.14, steel); root.add(st.inner);
    const pat = new TH.Group(); root.add(pat); st.pat = pat; { const t = rbox(S, 1.62, 1.86, 0.1, 0.1, steel); t.position.set(0.25, 0.4, -0.885); pat.add(t); const d = rbox(S, 1.6, 1.8, 0.06, 0.12, S.mat('#2f7f86', { rough: 0.95, coat: 0, sheen: 0.4, sheenColour: '#9fd6da' })); d.position.set(0.25, 0.4, -0.78); pat.add(d); }
    const H = buildHeart(S); H.position.x = 0.25; pat.add(H); st.heart = H;
    const cu = (P, r, m) => { const c = new TH.CatmullRomCurve3(P.map((p) => new TH.Vector3(...p))), q = new TH.Mesh(new TH.TubeGeometry(c, 40, r, 12), m); q.castShadow = true; H.add(q); return q; };
    for (const s of [1, -1]) { H.add(cyl(S, [-0.05 + s * 0.079, 0.12, 0.62], [-0.05 + s * 0.079, -0.2, 0.62], 0.021, steel)); cu([[-0.05 + s * 0.079, -0.2, 0.62], [-0.06 + s * 0.06, -0.34, 0.65], [-0.1 - s * 0.03, -0.56, 0.74], [-0.13 - s * 0.075, -0.86, 0.88]], 0.017, steel); const o = new TH.Mesh(new TH.TorusGeometry(0.055, 0.015, 10, 28), steel); o.position.set(-0.135 - s * 0.085, -0.925, 0.91); o.rotation.x = 1.1; o.castShadow = true; H.add(o); }
    H.add(cyl(S, [-0.085, -0.45, 0.655], [-0.085, -0.45, 0.74], 0.028, steel));
    const ivory = S.mat('#f3efe4', { rough: 0.35, coat: 0.8 }), blue = S.mat('#3b67b8', { rough: 0.5 }); cu([[-0.18, -0.1, 0.26], [-0.26, -0.21, 0.38], [-0.38, -0.36, 0.5], [-0.52, -0.48, 0.58]], 0.066, ivory);
    const pur = (p, n, r) => { const o = new TH.Mesh(new TH.TorusGeometry(r, 0.009, 8, 30), blue); o.position.set(...p); o.quaternion.setFromUnitVectors(new TH.Vector3(0, 0, 1), new TH.Vector3(...n).normalize()); H.add(o); }; pur([-0.262, -0.213, 0.38], [-0.5, -0.65, 0.6], 0.088);
    st.can = null; st.setCan = (fr) => { if (st.can) { H.remove(st.can); st.can.geometry.dispose(); } st.can = cu([[-0.005, 0.03, 0.86], [0.03, -0.09, 0.93], [0.12, -0.26, 1.02], [0.26, -0.38, 1.12], [0.42, -0.42, 1.18]], fr / 600, ivory); }; pur([0.035, -0.105, 0.935], [0.35, -0.8, 0.45], 0.058);
    // moving parts of the layout
    st.place = (zH, fr) => {
      pat.position.z = zH; const zb = zH - 0.9; st.inner.scale.y = Math.max(0.05, zb - 1.7); st.inner.position.z = (zb + 1.7) / 2; if (st.fr !== fr) { st.fr = fr; st.setCan(fr); }
      st.tubes.v.set([[-0.27, -0.48, zH + 0.58], [-0.62, -0.6, zH + 0.6], [-1.05, -0.52, zH + 0.4], [-1.38, -0.32, Math.max(3.95, zH - 0.15)], [-1.49, -0.1, 3.72], [-1.5, -0.05, 3.4]]);
      st.tubes.r.set([[3.35, 0, 2.34], [3.37, -0.02, 2.14], [3.56, -0.06, 1.98], [3.84, -0.1, 2.08], [3.95, -0.12, 2.5], [3.95, -0.14, Math.max(2.9, zH * 0.55 + 1.1)], [3.7, -0.2, zH + 0.62], [2.9, -0.32, zH + 1.24], [1.7, -0.42, zH + 1.36], [0.98, -0.43, zH + 1.26], [0.66, -0.42, zH + 1.18]]);
    };
    st.setLevel = (V) => { const z = resLevel(Math.max(0, V)); st.level.geometry.dispose(); const pts = [[0.001, 1.301]]; for (const [r, h] of RES) if (h < z) pts.push([r, h]); pts.push([resR(z), z]); pts.push([0.001, z]); st.level.geometry = new TH.LatheGeometry(pts.map(([r, h]) => new TH.Vector2(r, h)), 64).rotateX(PI / 2); st.level.visible = V > 0.01; };
    return root;
  }
  const zHeart = (h) => 2.45 + h / 10;
  const RA0 = 0.03;

  D['hl-circuit'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, fr = [18, 20, 22, 24][Math.round(v.can)];
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2); st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2); st.leg = L.h('div', '', st.frame);
      }
      const C = circuit(v.rpm, v.h, fr); st.C = C; st.fr0 = fr; st.v = v;
      const side = () => {
        L.setText(st.cap1, T(tx`A bypass circuit at one scale. Dark venous blood falls from the right atrium into the reservoir; the roller pump squeezes it through the heat exchanger and the fiber bundle, then the filter, and bright blood enters the aorta beyond the clamp. ${st.flat ? '' : 'Drag the gold ball to raise or lower the table. '}The patient is reduced to the heart and great vessels, shown upright; the lines are shortened, the pump is slowed four times, and the cardioplegia line, suckers and vent are left out.`, tx`一つの縮尺で描いた体外循環の回路です。暗い静脈血が右心房から貯血槽へ落ち、ローラーポンプがそれを熱交換器と繊維の束、次にフィルターへと押し出し、明るい血液が鉗子より先の大動脈に入ります。${st.flat ? '' : '金色の球をドラッグすると手術台が上下します。'}患者は心臓と大血管だけで表し、立てて描いています。回路の管は短くし、ポンプは 4 分の 1 の速さにし、心筋保護液の回路、吸引、ベントは省いています。`));
        L.setText(st.cap2, T(tx`Pressure round the loop, measured from the level of the heart. The pump supplies it all; the oxygenator, the line and above all the narrow tip of the aortic cannula spend most of it before the blood reaches the patient.`, tx`回路を一周する圧力を、心臓の高さを基準に示しています。圧力はすべてポンプが与え、血液が患者に届く前に、人工肺、送血回路、そして何より細い送血カニューレの先端が、その大部分を使います。`));
        L.setText(st.cap3, T(tx`Blood in the reservoir after a sudden change from \(100\) rpm and \(25\) cm. When the pump takes more than gravity delivers, the level falls until the veins and the pump agree again, or until the reservoir runs dry.`, tx`\(100\) rpm、\(25\) cm から急に条件を変えた後の、貯血槽の血液量です。重力で落ちてくる量よりポンプが多く送ると、静脈とポンプが再びつり合うまで、あるいは貯血槽が空になるまで、液面は下がります。`));
        st.g2.replaceChildren(); st.g3.replaceChildren();
        const y = [C.cvp, C.pRes, C.pump, C.line, C.line - C.dF, C.map + C.dC, C.map, C.cvp], top = Math.max(360, Math.ceil(C.pump / 50) * 50 + 40);
        const f = L.fig(st.g2, { x: [0, 7], y: [-60, top], aspect: 0.62, maxH: 300, ylabel: 'mmHg', ticksX: [] });
        f.rect(0, 300, 7, top - 300, { c: 'c2', fo: 0.08, nostroke: true, fill: true, layer: 'under' }); f.hline(0, { c: 'muted', w: 1 });
        const seg = (i, c) => f.line([[i, y[i]], [i + 1, y[i + 1]]], { c, w: 2.6 }); [0, 1, 2].forEach((i) => seg(i, 'c1')); [3, 4, 5, 6].forEach((i) => seg(i, 'c2')); y.forEach((q, i) => f.dot(i, q, { c: i < 3 ? 'c1' : i === 7 ? 'c1' : 'c2', r: 3.6 }));
        const nm = [T('right atrium', '右心房'), T('reservoir', '貯血槽'), T('pump', 'ポンプ'), T('oxygenator', '人工肺'), T('filter', 'フィルター'), T('line', '送血回路'), T('aorta', '大動脈')];
        nm.forEach((s, i) => f.text(i, y[i], s, { small: true, anchor: i === 0 ? 'start' : i < 2 ? 'middle' : i === 2 || i === 4 ? 'end' : 'start', dy: i === 1 ? 17 : i === 0 ? -9 : i === 4 ? 17 : -8, dx: i === 2 ? -7 : i === 4 ? 4 : i > 2 ? 5 : 2 }));
        const g = L.fig(st.g3, { x: [0, 4], y: [0, 3], aspect: 0.5, maxH: 250, xlabel: T('time (min)', '時間（分）'), ylabel: T('reservoir (L)', '貯血槽（L）') }), R = reservoirRun(v.rpm, v.h);
        g.rect(0, 0, 4, 0.4, { c: 'c2', fo: 0.12, nostroke: true, fill: true, layer: 'under' }); g.text(3.95, 0.12, T('air could enter', '空気が入る危険'), { small: true, anchor: 'end' }); g.line(R.map(([t, V]) => [t, V / 1000]), { c: 'c1', w: 2.6 }); g.dot(R[R.length - 1][0], R[R.length - 1][1] / 1000, { c: 'hl', r: 5 });
        st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('venous blood', '静脈血') }, { c: 'c2', label: T('arterial blood', '動脈血') }, { c: 'c2', kind: 'fill', label: T('unsafe range', '危険な範囲') }]);
        ctx.readout([
          { k: T('pump flow, per m² of body surface', 'ポンプ流量、体表面積 1 m² あたり'), v: tx`\(${fmt(C.empty ? 0 : C.Q, 2)}\ \mathrm{L/min},\ ${fmt(C.empty ? 0 : C.CI, 2)}\)`, tone: 'key' },
          { k: T('siphon head', '落差による圧'), v: tx`\(${fmt(head(v.h), 1)}\ \mathrm{mmHg}\)` },
          { k: T('aortic pressure', '大動脈圧'), v: tx`\(${fmt(C.empty ? 0 : C.map, 0)}\ \mathrm{mmHg}\)` },
          { k: T('line pressure after the oxygenator', '人工肺の後の回路内圧'), v: tx`\(${fmt(C.empty ? 0 : C.line, 0)}\ \mathrm{mmHg}\)`, tone: C.line > 300 ? 'warn' : undefined },
          { k: T('drop and speed in the cannula', 'カニューレの圧損失と流速'), v: tx`\(${fmt(C.dC, 0)}\ \mathrm{mmHg},\ ${fmt(C.jet, 1)}\ \mathrm{m/s}\)`, tone: C.dC > 100 ? 'warn' : undefined },
          { k: T('reservoir settles at', '貯血槽の落ち着く量'), v: C.empty ? T('empty', '空') : tx`\(${fmt(C.Vr / 1000, 2)}\ \mathrm{L}\)`, tone: C.low ? 'warn' : 'good' },
        ], C.empty ? T('Gravity cannot deliver what the pump asks for. The missing blood stays in the patient’s veins, the reservoir runs dry, and the pump has to stop before it pushes air.', 'ポンプが求める量を、重力だけでは送れません。足りない血液は患者の静脈にとどまり、貯血槽は空になり、空気を送り出す前にポンプを止めなければなりません。')
          : C.dC > 100 ? T('The jet through this cannula costs more than the 100 mmHg usually allowed. A larger cannula carries the same flow at a fraction of the pressure.', 'このカニューレを通る噴流は、ふつう許される 100 mmHg より大きな圧力を使います。太いカニューレなら、同じ流量をずっと小さな圧力で送れます。')
            : C.need < 0 ? T('The siphon could carry more than the pump takes, so the great veins are drained almost flat and the reservoir holds the blood.', '落差で送れる量がポンプの流量を上回るので、大静脈はほとんどつぶれるまで空になり、血液は貯血槽にたまります。')
              : T('No pump pulls on the veins: only the height of the table draws the blood down. Lower the table and blood stays behind in the patient, and the reservoir pays for it.', '静脈を引くポンプはありません。血液を落とすのは手術台の高さだけです。台を下げると血液は患者の側に残り、その分だけ貯血槽が減ります。'));
      };
      side();
      L.view3d(ctx, v, {
        host: st.v3, aspect: 1.24, maxH: 760, camera: [2.75, -15.7, 7.8], target: [0.74, -0.2, 3.58], fov: 32.5,
        label: T('3D model of a heart-lung machine connected to a heart. Drag to rotate; drag the gold ball to change the height of the table.', '心臓につながれた人工心肺装置の 3D 模型。ドラッグで回転し、金色の球で手術台の高さを変えられます。'),
        init(S) {
          st.flat = false; S.backdrop(); st.fr = null; buildCircuit(S, st); st.S = S; st.zH = zHeart(v.h); st.Vs = st.C.Vr / 1000;
          st.han = S.handle([1.2, -0.62, st.zH - 0.84], { plane: [[0, -1, 0], [1.2, -0.62, 0]], r: 0.1, c: 'hl', bounds: [1.2, 1.2, -9, 9, zHeart(10) - 0.84, zHeart(40) - 0.84], onDrag: (q) => { ctx.set('h', clamp(Math.round((q.z + 0.84 - 2.45) * 10), 10, 40)); return [1.2, -0.62, q.z]; } });
          const lab = (s, p, to) => S.label(s, p, { small: true, align: 'middle', to });
          st.lb = { ven: lab(T('venous line', '脱血回路'), [0, 0, 0], [0, 0, 0]), ao: lab(T('aortic cannula', '送血カニューレ'), [0, 0, 0], [0, 0, 0]), cl: lab(T('clamp', '遮断鉗子'), [0, 0, 0], [0, 0, 0]) };
          lab(T('reservoir', '貯血槽'), [-2.55, -0.3, 1.45], [-2.2, -0.4, 1.95]); lab(T('roller pump', 'ローラーポンプ'), [0.25, -1.7, -0.12], [0.25, -1.3, 0.62]); lab(T('heat exchanger', '熱交換器'), [3.05, -0.5, 1.2], [2.45, -0.4, 1.5]); lab(T('oxygenator', '人工肺'), [1.02, -0.4, 2.72], [1.55, -0.42, 2.5]); lab(T('filter', 'フィルター'), [3.95, -0.3, 3.55], [3.6, -0.25, 3.05]);
          let psi = 0.5;
          S.animate((dt) => {
            const d = Math.min(dt, 0.05), C2 = st.C, k = S.reduced() ? 1 : 1 - Math.exp(-d * 3), run = !(C2.empty && st.Vs <= 0.02);
            st.Vs = lerp(st.Vs, Math.max(0, C2.Vr) / 1000, S.reduced() ? 1 : 1 - Math.exp(-d * 1.2)); st.zH = lerp(st.zH, zHeart(st.v.h), k); if (Math.abs(st.zH - st.zP) > 1e-3 || st.fr !== st.fr0) { st.zP = st.zH; st.place(st.zH, st.fr0); st.lbs(); }
            if (Math.abs(st.Vs - (st.Vp ?? -1)) > 2e-3) { st.Vp = st.Vs; st.setLevel(st.Vs); }
            if (S.reduced()) return false;
            if (run) { psi -= d * ((st.v.rpm * TAU) / 60 / 4); st.setRotor(psi); const u = (Q, D0) => ((Q * LMIN) / ((PI * D0 * D0) / 4)) * 10 / 4; for (const [n, D0] of [['v', 0.0127], ['a', 0.0127], ['b', 0.0095], ['c', 0.0095], ['r', 0.0095]]) st.tubes[n].flow(d * u(C2.Q, D0)); }
            return true;
          });
          st.lbs = () => { const z = st.zH; st.lb.ven.set([-1.75, -0.6, z + 0.35]).point([-1.12, -0.5, z + 0.34]); st.lb.ao.set([1.15, -0.6, z + 1.55]).point([0.55, -0.41, z + 1.12]); st.lb.cl.set([-0.55, -0.9, z + 1.25]).point([0.14, -0.84, z + 0.86]); };
          st.zP = st.zH; st.place(st.zH, st.fr0); st.lbs(); st.setLevel(st.Vs);
        },
        update(S) { if (st.han) st.han.at([1.2, -0.62, zHeart(v.h) - 0.84]); if (S.reduced()) { st.zH = zHeart(v.h); st.Vs = Math.max(0, st.C.Vr) / 1000; st.place(st.zH, st.fr0); st.lbs(); st.setLevel(st.Vs); } S.invalidate(); },
        fallback() {
          st.flat = true; side(); st.v3.replaceChildren(); const zH = 3.2 + (v.h - 10) / 18;
          const f = L.fig(st.v3, { x: [-2.8, 4.4], y: [-0.2, 6.6], equal: true, axes: false, grid: false, maxH: 520 }), z = resLevel(Math.max(0, C.Vr) / 1000);
          f.poly([[-2.45, 3.1], [-2.2, 1.6], [-1.65, 1.3], [-1.55, 1.3], [-1, 1.6], [-0.75, 3.1]], { c: 'ink', w: 2 }); f.poly([[-1.6 - resR(z), z], [-2.2, 1.6], [-1.65, 1.3], [-1.55, 1.3], [-1, 1.6], [-1.6 + resR(z), z]], { c: 'c1', w: 1, fo: 0.5 });
          f.circle(0.25, 0.9, 0.76, { c: 'ink', w: 2 }); for (const s of [1, -1]) f.circle(0.25 + s * 0.4, 0.9 + s * 0.24, 0.25, { c: 'muted', fill: true, fo: 0.5 }); f.rect(1.45, 1.2, 1.1, 1.6, { c: 'ink', w: 2 }); f.rect(1.55, 1.8, 0.9, 0.9, { c: 'c2', fill: true, fo: 0.35 }); f.rect(1.55, 1.3, 0.9, 0.4, { c: 'c3', fill: true, fo: 0.35 }); f.rect(3.05, 2.4, 0.6, 0.8, { c: 'ink', w: 2 });
          f.circle(0.25, zH + 0.3, 0.6, { c: 'c2', w: 2, fo: 0.2, fill: true }); f.line([[-0.2, zH + 0.3], [-1.6, zH + 0.6], [-1.6, 3.1]], { c: 'c1', w: 4 }); f.line([[-1.6, 1.3], [-1.6, 0.9], [-0.5, 0.9]], { c: 'c1', w: 4 }); f.line([[1.0, 0.9], [2, 0.9], [2, 1.2]], { c: 'c1', w: 4 }); f.line([[2.55, 2.6], [2.8, 2.6], [2.8, 3], [3.05, 3]], { c: 'c2', w: 4 }); f.line([[3.35, 2.4], [3.35, 2.1], [4, 2.1], [4, zH + 1.3], [0.4, zH + 1.3], [0.4, zH + 0.85]], { c: 'c2', w: 4 });
          f.text(-1.6, 3.3, T('reservoir', '貯血槽'), { small: true }); f.text(0.25, -0.05, T('roller pump', 'ローラーポンプ'), { small: true }); f.text(2, 2.95, T('oxygenator', '人工肺'), { small: true }); f.text(3.4, 3.35, T('filter', 'フィルター'), { small: true, anchor: 'start' }); f.text(0.25, zH + 0.3, T('heart', '心臓'), { small: true });
        },
      });
    },
  };

  /* ================= 2. the oxygenator (3D) ================= */
  // the can: 1 unit = 2.5 cm; bundle between RI and RO, height 2 HB; a wedge facing the reader is left out
  const RI = 0.8, RO = 1.6, HB = 1.3, W0 = -150 * DEG, W1 = -40 * DEG;
  const bloodCol = (S, s) => new S.THREE.Color('#470a18').lerp(new S.THREE.Color('#d81e22'), clamp((s - 0.65) / 0.34, 0, 1) ** 1.9);
  // the window on a few fibers: hexagonal packing with the bundle's own porosity; 0.42 units = 150 micrometers
  const FA = 0.42, PITCH = Math.sqrt((PI * FA * FA) / (1 - FIB.eps) / (Math.sqrt(3) / 2)), COLX = (PITCH * Math.sqrt(3)) / 2, KU = FA / FIB.a;
  const LAT = (() => { const out = []; for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) { const z = (j + (i % 2 ? 0.5 : 0)) * PITCH; out.push([i * COLX, z]); } return out; })();
  const near = (x, z) => { let b = 1e9, q = LAT[0]; for (const p of LAT) { const d = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (d < b) { b = d; q = p; } } return [Math.sqrt(b), q]; };
  // carries a straight lane round the fibers: discs open up in the plane without ever overlapping
  const around = (x, z, a = 0.5, b = PITCH / 2) => { const [r, q] = near(x, z); if (r >= b || r < 1e-6) return [x, z]; const s = Math.sqrt(a * a + r * r * (1 - (a * a) / (b * b))) / r; return [q[0] + (x - q[0]) * s, q[1] + (z - q[1]) * s]; };
  Object.assign(M, { LAT, around, PITCH, FA });
  const XW = 3.34, ZW = 1.56;

  function buildCan(S, st) {
    const TH = S.THREE, g = new TH.Group(); S.add(g);
    const cap = S.mat('#8fb3c9', { rough: 0.35, coat: 0.7 }), pot = S.mat('#e8d9b4', { rough: 0.45, coat: 0.5 }), clear = S.mat('#f2f8fb', { glass: true, thickness: 0.05, ior: 1.2 }), fiber = S.mat('#f7f3ea', { rough: 0.42, coat: 0.4 }), slot = S.mat('#c9d3da', { rough: 0.4 });
    const part = (pts, mat, r0 = W1, r1 = W0 + TAU, seg = 60) => { const geo = new TH.LatheGeometry(pts.map(([r, z]) => new TH.Vector2(r, z)), seg, 0, r1 - r0).rotateX(PI / 2).rotateZ(r0 + PI / 2); const m = new TH.Mesh(geo, mat); m.castShadow = !(mat.transmission > 0.5); m.receiveShadow = true; g.add(m); return m; };
    // shell, potting rings with the wedge cut out, bottom cap
    part([[1.86, -HB - 0.2], [1.86, HB + 0.2]], clear);
    for (const s of [1, -1]) { const a = s * HB, b = s * (HB + 0.2); part([[RI, a], [1.84, a], [1.84, b], [RI, b], [RI, a]], pot); for (const f of [W0, W1]) { const m = new TH.Mesh(new TH.PlaneGeometry(1.84 - RI, 0.2), pot); m.material.side = TH.DoubleSide; const u = new TH.Vector3(Math.cos(f), Math.sin(f), 0); m.quaternion.setFromRotationMatrix(new TH.Matrix4().makeBasis(u, new TH.Vector3(0, 0, 1), new TH.Vector3(Math.sin(f), -Math.cos(f), 0))); m.position.set((u.x * (1.84 + RI)) / 2, (u.y * (1.84 + RI)) / 2, (a + b) / 2); g.add(m); } }
    g.add(cyl(S, [0, 0, -HB - 0.52], [0, 0, -HB - 0.2], 1.92, cap, 1.92, 72)); g.add(cyl(S, [0, 0, -HB - 0.62], [0, 0, -HB - 0.52], 1.5, cap, 1.7, 72));
    // core: a slotted post with venous blood rising inside
    st.core = S.mat('#470a18', { rough: 0.3, coat: 0.7 }); g.add(cyl(S, [0, 0, -HB - 0.2], [0, 0, HB + 0.18], RI - 0.06, st.core, RI - 0.06, 56));
    { const im = new TH.InstancedMesh(new TH.BoxGeometry(0.1, 0.07, 2 * HB), slot, 26), mx = new TH.Matrix4(); for (let i = 0; i < 26; i++) { const a = (TAU * i) / 26; mx.makeRotationZ(a); mx.setPosition((RI - 0.05) * Math.cos(a), (RI - 0.05) * Math.sin(a), 0); im.setMatrixAt(i, mx); } im.castShadow = true; g.add(im); }
    g.add(cyl(S, [0, 0, HB + 0.18], [0, 0, HB + 0.24], RI + 0.02, slot, RI + 0.02, 48));
    // the outer face of the bundle: blood behind two crossed layers of fibers, stopped at the cut
    st.outer = S.mat('#d81e22', { rough: 0.35, coat: 0.6 }); part([[RO - 0.05, -HB], [RO - 0.05, HB]], st.outer);
    const paths = []; for (let i = 0; i < 150; i++) for (const sg of [1, -1]) { const a0 = (TAU * i) / 150 + (sg > 0 ? 0 : 0.02); let cur = []; const R = sg > 0 ? RO - 0.018 : RO - 0.05, lo = W1 + 0.012, hi = W0 + TAU - 0.012; for (let k = 0; k <= 22; k++) { let a = a0 + sg * 0.5 * (k / 22 - 0.5); while (a < lo - 0.3) a += TAU; while (a > lo - 0.3 + TAU) a -= TAU; if (a >= lo && a <= hi) cur.push([R * Math.cos(a), R * Math.sin(a), -HB + (2 * HB * k) / 22]); else { if (cur.length > 1) paths.push(cur); cur = []; } } if (cur.length > 1) paths.push(cur); }
    g.add(bundle(S, paths, 0.016, 5, fiber));
    // the two cut faces: blood that brightens outward, with fibers standing in it
    st.faces = [];
    const cols = []; for (const f of [W0, W1]) {
      const u = [Math.cos(f), Math.sin(f)], geo = new TH.PlaneGeometry(RO - RI, 2 * HB, 40, 1), P = geo.attributes.position; for (let i = 0; i < P.count; i++) { const r = P.getX(i) + (RO + RI) / 2, z = P.getY(i); P.setXYZ(i, r * u[0], r * u[1], z); }
      geo.setAttribute('color', new TH.BufferAttribute(new Float32Array(P.count * 3), 3)); geo.computeVertexNormals(); const m = new TH.Mesh(geo, S.mat('#ffffff', { vertexColors: true, rough: 0.4, coat: 0.5 })); m.receiveShadow = true; g.add(m); st.faces.push(m);
      const nrm = f === W0 ? [-Math.sin(f), Math.cos(f)] : [Math.sin(f), -Math.cos(f)];   // into the wedge
      for (let i = 0; i < 10; i++) { const r = RI + 0.06 + i * 0.076; cols.push([[r * u[0] + 0.012 * nrm[0], r * u[1] + 0.012 * nrm[1], -HB], [r * u[0] + 0.012 * nrm[0], r * u[1] + 0.012 * nrm[1], HB]]); }
    }
    g.add(bundle(S, cols, 0.017, 10, fiber));
    // open fiber ends on the upper potting face
    { const pts = []; for (let i = -24; i <= 24; i++) for (let j = -28; j <= 28; j++) { const x = (i + (j % 2 ? 0.5 : 0)) * 0.082, y = j * 0.071, r = Math.hypot(x, y); let a = Math.atan2(y, x); if (a < W1) a += TAU; if (r > RI + 0.07 && r < RO + 0.02 && a > W1 + 0.035 && a < W0 + TAU - 0.035) pts.push([x, y]); }
      const mx = new TH.Matrix4(); for (const [r0, r1, m, dz] of [[0.013, 0.028, fiber, 0.004], [0, 0.0145, S.mat('#4d5a52', { rough: 0.9, coat: 0 }), 0.003]]) { const im = new TH.InstancedMesh(r0 ? new TH.RingGeometry(r0, r1, 14) : new TH.CircleGeometry(r1, 12), m, pts.length); pts.forEach(([x, y], i) => { mx.makeTranslation(x, y, HB + 0.2 + dz); im.setMatrixAt(i, mx); }); im.receiveShadow = true; g.add(im); } }
    // gas cap lifted off, ports
    const top = new TH.Group(); top.position.z = 0.95; g.add(top); top.add(lathe(S, [[1.92, HB + 0.2], [1.92, HB + 0.42], [1.7, HB + 0.56], [0.24, HB + 0.7], [0.2, HB + 0.74], [0.2, HB + 1.05], [0.14, HB + 1.05], [0.14, HB + 0.68], [1.66, HB + 0.5], [1.82, HB + 0.4], [1.82, HB + 0.2], [1.92, HB + 0.2]], cap, { seg: 72 }));
    const t0 = [Math.cos(0.12), Math.sin(0.12)]; g.add(cyl(S, [1.8 * t0[0], 1.8 * t0[1], 0.75], [2.3 * t0[0], 2.3 * t0[1], 0.75], 0.19, cap));
    st.arr = { vin: S.arrow([0, 0, -3.0], [0, 0, 0.95], { c: '#6d1226', r: 0.075, add: false }), aout: S.arrow([2.35 * t0[0], 2.35 * t0[1], 0.75], [0.95, 0.11, 0], { c: '#d81e22', r: 0.075, add: false }), gin: S.arrow([0, 0, HB + 2.75], [0, 0, -0.68], { c: 'c3', r: 0.06, add: false }), gas: [150, 95, 30, 210].map((a) => S.arrow([1.2 * Math.cos(a * DEG), 1.2 * Math.sin(a * DEG), HB + 0.98], [0, 0, -0.66], { c: 'c3', r: 0.035, add: false })) };
    g.add(st.arr.vin, st.arr.aout, st.arr.gin, ...st.arr.gas); g.add(cyl(S, [0, 0, -HB - 0.95], [0, 0, -HB - 0.6], 0.2, cap));
    g.add(cyl(S, [-1.7, 0.5, -HB - 0.36], [-2.2, 0.66, -HB - 0.36], 0.09, cap)); const go = S.arrow([-2.24, 0.67, -HB - 0.36], [-0.7, 0.22, 0], { c: 'c3', r: 0.05, add: false }); g.add(go);
    return g;
  }
  function buildFibers(S, st) {
    const TH = S.THREE, g = new TH.Group(); S.add(g);
    // the blood slab, painted on its front face, with real depth behind
    const w = 512, h = 224; st.cv = document.createElement('canvas'); st.cv.width = w; st.cv.height = h; st.tex = new TH.CanvasTexture(st.cv); st.tex.colorSpace = TH.SRGBColorSpace;
    // the outline of the blood: a rectangle whose long edges are notched by the fibers that straddle them
    const hole = new TH.Shape(), edge = LAT.filter(([, z]) => Math.abs(z - ZW) < FA).sort((p, q) => p[0] - q[0]), dz = edge.length ? edge[0][1] - ZW : 0, hw = Math.sqrt(FA * FA - dz * dz), an = Math.asin(dz / FA);
    hole.moveTo(-XW, -ZW); for (const [x] of edge) { hole.lineTo(x - hw, -ZW); hole.absarc(x, -ZW - dz, FA, PI - an, an, true); } hole.lineTo(XW, -ZW); hole.lineTo(XW, ZW); for (const [x] of edge.slice().reverse()) { hole.lineTo(x + hw, ZW); hole.absarc(x, ZW + dz, FA, -an, -PI + an, true); } hole.lineTo(-XW, ZW); hole.lineTo(-XW, -ZW);
    for (const [x, z] of LAT) if (Math.abs(z) + FA < ZW) { const p = new TH.Path(); p.absarc(x, z, FA - 0.004, 0, TAU, true); hole.holes.push(p); }
    const fg = new TH.ShapeGeometry(hole, 40), uv = fg.attributes.uv, pp = fg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (pp.getX(i) + XW) / (2 * XW), (pp.getY(i) + ZW) / (2 * ZW)); fg.rotateX(PI / 2);
    const fm = new TH.Mesh(fg, S.mat('#ffffff', { map: st.tex, rough: 0.32, coat: 0.7 })); fm.receiveShadow = true; g.add(fm);
    { const eg = new TH.ExtrudeGeometry(hole, { depth: 1.55, bevelEnabled: false, curveSegments: 24 }).rotateX(PI / 2); eg.translate(0, 1.56, 0); const m = new TH.Mesh(eg, S.mat('#6a1220', { rough: 0.35, coat: 0.6 })); m.castShadow = m.receiveShadow = true; g.add(m); }
    // hollow fibers, cut at the front, standing proud of the blood; the rows that the window would cut are left out
    const n3 = S.noise.fbm3, bump = S.canvasTexture(256, 256, (u, v) => { const q = 255 * clamp(0.75 + 1.4 * (n3(u * 60, v * 60, 1, 2) - 0.5), 0, 1); return [q, q, q]; }, { linear: true }); bump.wrapT = TH.RepeatWrapping; bump.repeat.set(4, 3);
    const wall = S.mat('#f4efe3', { rough: 0.6, coat: 0.15, bumpMap: bump, bumpScale: 0.8 }), fl = LAT.filter(([, z]) => Math.abs(z) < ZW + 0.2), RiF = (FA * FIB.id) / FIB.d;
    const prof = [[RiF, 1.58], [RiF, -0.14], [RiF + 0.02, -0.16], [FA - 0.02, -0.16], [FA, -0.14], [FA, 1.58]], fgm = new TH.LatheGeometry(prof.map(([r, y]) => new TH.Vector2(r, y)), 56), im = new TH.InstancedMesh(fgm, wall, fl.length), mx = new TH.Matrix4(); wall.side = TH.DoubleSide; fl.forEach(([x, z], i) => { mx.makeTranslation(x, 0, z); im.setMatrixAt(i, mx); }); im.castShadow = im.receiveShadow = true; g.add(im);
    const gasM = new TH.InstancedMesh(new TH.CircleGeometry(RiF, 40).rotateX(PI / 2), S.mat('#cfe9dd', { rough: 0.9, coat: 0 }), fl.length); fl.forEach(([x, z], i) => { mx.makeTranslation(x, 1.2, z); gasM.setMatrixAt(i, mx); }); g.add(gasM); st.fl = fl;
    // red cells: biconcave discs (Evans and Fung's profile), drawn larger than life
    const cell = []; const K = 14; for (let i = 0; i <= K; i++) { const x = Math.sin(((PI / 2) * i) / K), t = 0.5 * Math.sqrt(Math.max(0, 1 - x * x)) * (0.207161 + 2.002558 * x * x - 1.122762 * x ** 4); cell.push([x, t]); } const cg = new TH.LatheGeometry([...cell.map(([r, y]) => new TH.Vector2(r, y)), ...cell.slice(0, -1).reverse().map(([r, y]) => new TH.Vector2(r, -y))].reverse(), 20);
    const NC = 210; st.cells = L.seq(NC, (i) => ({ x: -XW + ((i * 0.8191725134) % 1) * 2 * XW, z: -ZW + 0.06 + ((i * 0.6710436067) % 1) * (2 * ZW - 0.12), a: ((i * 0.5497004779) % 1) * TAU, b: ((i * 0.3819660113 + 0.2) % 1) * PI, w: 0.6 + ((i * 0.7548776662) % 1) }));
    st.ci = new TH.InstancedMesh(cg, S.mat('#ffffff', { rough: 0.28, coat: 0.6 }), NC); st.ci.castShadow = true; st.ci.frustumCulled = false; g.add(st.ci);
    const NO = 150; st.ox = L.seq(NO, (i) => ({ k: i % fl.length, a: ((i * 0.7548776662) % 1) * TAU, u: (i * 0.5698402910) % 1 })); st.oi = new TH.InstancedMesh(new TH.SphereGeometry(0.03, 12, 10), S.mat('#dff8ff', { rough: 0.2, glow: 0.35, glowColour: '#9fe6ff' }), NO); st.oi.frustumCulled = false; g.add(st.oi);
    return g;
  }

  D['hl-oxygenator'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, zoom = Math.round(v.view) === 1, SV = 0.65;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame);
        const row = L.h('div', 'lab-row', st.frame); st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row); st.cap2 = L.h('p', 'lab-cap', st.c1); st.g2 = L.h('div', '', st.c1); st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2); st.leg = L.h('div', '', st.frame);
      }
      const TR = tRes(v.Q), O = oxygenate(TR, v.f, v.hb, SV, MIX), up = v.Q * 1000 * (O.c - O.cv); st.TR = TR; st.v = v; st.zoom = zoom;
      st.at = (s) => oxygenate(Math.max(1e-6, TR * s), v.f, v.hb, SV, MIX);
      const cap = (z) => L.setText(st.cap1, z
        ? T(tx`A window on the bundle, cut across the fibers. Oxygen fills each hollow fiber, crosses the porous wall and is caught by the first hemoglobin that still has room, so a sharp bright front moves out from every fiber as the blood travels from left to right. The seven rows stand for the whole path of about sixty; red cells and oxygen molecules are drawn far larger than life.`, tx`繊維を横切って切った、束の一部の窓です。酸素は中空の繊維を満たし、多孔質の壁を通り、まだ空きのある最初のヘモグロビンに捕まります。そのため、血液が左から右へ進むにつれ、くっきりした明るい前線がどの繊維からも外へ広がります。7 列で、約 60 列ある全体の道のりを表しています。赤血球と酸素分子は、実際よりはるかに大きく描いています。`)
        : T(tx`A membrane oxygenator with a wedge cut out and its gas cap lifted. Venous blood rises in the core and pushes outward between the fibers; oxygen enters the open fiber ends at the top and runs down inside. The two never mix. The bundle has its true size, 8 cm across and 6.5 cm tall, for \(1.8\ \mathrm{m^2}\) of wall; the fibers are drawn several times too thick.`, tx`くさび形に切り取り、ガス側のふたを持ち上げた膜型人工肺です。静脈血は中心を上がり、繊維の間を外へ押し出されます。酸素は上の面に開いた繊維の端から入り、中を下ります。両者が混ざることはありません。束は実際の大きさ、直径 8 cm、高さ 6.5 cm で、壁の面積は \(1.8\ \mathrm{m^2}\) です。繊維は実際より数倍太く描いています。`)); cap(zoom || st.flat);
      L.setText(st.cap2, T(tx`Hemoglobin saturation along the way through the bundle, averaged over the blood between the fibers. It bends over as the front has farther to go.`, tx`束を通る道のりに沿ったヘモグロビンの酸素飽和度を、繊維の間の血液で平均して示しています。前線が遠ざかるほど、伸びは鈍ります。`));
      L.setText(st.cap3, T(tx`Oxygen taken up each minute against blood flow. Drag the gold point. The ring marks a published test of an oxygenator of this size, \(305\) mL/min at \(5\) L/min, which fixes the one free number in the model.`, tx`血流量に対する、1 分あたりの酸素の取り込みです。金色の点をドラッグしてください。丸印は、この大きさの人工肺の公表された試験値、\(5\) L/min で \(305\) mL/min を示し、モデルのただ一つの自由な数はこの点で決めています。`));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const f = L.fig(st.g2, { x: [0, 100], y: [50, 102], aspect: 0.56, maxH: 260, xlabel: T('way through the bundle (%)', '束の中の道のり（%）'), ylabel: T('saturation (%)', '飽和度（%）') });
      const pts = L.sample(0, 1, 60, (s) => [100 * s, 100 * (s < 1e-4 ? SV : st.at(s).S)]); f.area(pts, { c: 'c2', fo: 0.12, base: 50 }); f.line(pts, { c: 'c2', w: 2.6 }); f.dot(100, 100 * O.S, { c: 'hl', r: 5.5 }); if (O.tc < TR) { f.vline((100 * O.tc) / TR, { c: 'muted', dash: '4 4' }); f.text((100 * O.tc) / TR, 56, T('fronts meet', '前線が出会う'), { small: true, anchor: O.tc / TR > 0.5 ? 'end' : 'start', dx: O.tc / TR > 0.5 ? -6 : 6, c: 'muted' }); }
      const g = L.fig(st.g3, { x: [0, 7.4], y: [0, 420], aspect: 0.56, maxH: 260, xlabel: T('blood flow (L/min)', '血流量（L/min）'), ylabel: T('oxygen (mL/min)', '酸素（mL/min）') });
      g.line(L.sample(0.3, 7.2, 70, (q) => uptake(q, v.f, v.hb, SV, MIX)), { c: 'c2', w: 2.6 }); g.line(L.sample(0, 7.2, 2, (q) => q * 1000 * (content(713, v.hb) - content(O.Pv, v.hb))), { c: 'c3', w: 1.6, dash: '5 4' }); g.hline(250, { c: 'c1', w: 1.4, dash: '4 4' }); g.text(0.1, 250, T('a resting adult uses', '安静時の成人の消費'), { small: true, anchor: 'start', dy: -6 }); g.dot(5, 305, { c: 'ink', r: 5, hollow: true });
      g.handle(v.Q, Math.min(410, up), { c: 'hl', axis: 'x', bounds: [1, 7, 0, 420], label: T('blood flow', '血流量'), onDrag: (x) => ctx.set('Q', clamp(Math.round(x * 10) / 10, 1, 7)) });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c2', label: T('this oxygenator', 'この人工肺') }, { c: 'c3', dash: true, label: T('every hemoglobin filled', 'すべてのヘモグロビンが満たされた場合') }, { c: 'c1', dash: true, label: T('oxygen use of a resting adult', '安静時の成人の酸素消費') }]);
      ctx.readout([
        { k: T('oxygen taken up', '取り込む酸素'), v: tx`\(${fmt(up, 0)}\ \mathrm{mL/min}\)`, tone: 'key' },
        { k: T('saturation: in, out', '飽和度：入口、出口'), v: tx`\(${fmt(100 * SV, 0)}\%,\ ${fmt(100 * O.S, 1)}\%\)`, tone: O.S > 0.95 ? 'good' : 'warn' },
        { k: T('oxygen pressure at the outlet', '出口の酸素分圧'), v: tx`\(${fmt(O.P, 0)}\ \mathrm{mmHg}\)` },
        { k: T('time in the bundle', '束の中にいる時間'), v: tx`\(${fmt(TR, 2)}\ \mathrm{s}\)` },
        { k: T('time for the fronts to meet', '前線が出会うまでの時間'), v: tx`\(${fmt(O.tc, 2)}\ \mathrm{s}\)` },
        { k: T('fibers, end to end', '繊維をつないだ長さ'), v: tx`\(${fmt(FIB.length / 1000, 2)}\ \mathrm{km}\)` },
      ], O.F < 0.999 ? T('The blood leaves before the fronts have met: a dark core slips through between the fibers. Slower flow, richer gas or less hemoglobin to fill would each let the fronts close.', '前線が出会う前に血液が出ていくので、暗い部分が繊維の間をすり抜けます。流れを遅くする、酸素の濃いガスを使う、満たすべきヘモグロビンが少ない、のどれでも前線は閉じます。')
        : T('The fronts meet before the blood leaves, so every hemoglobin is full. What is added after that only dissolves in the plasma: the oxygen pressure climbs steeply and the oxygen carried hardly changes.', '血液が出る前に前線が出会うので、ヘモグロビンはすべて満たされます。その後に加わる分は血漿に溶けるだけです。酸素分圧は急に上がりますが、運ばれる酸素はほとんど増えません。'));
      const wide = (ctx.host.clientWidth || 900) > 560, camA = wide ? [-1.0, -11.6, 5.2] : [-1.1, -14.5, 6.4], tgA = [0.15, 0, 0.74], camB = wide ? [-1.5, -9.7, 2.6] : [-1.5, -13.4, 3.2], tgB = [0, 0.3, 0];
      L.view3d(ctx, v, {
        host: st.v3, aspect: wide ? 0.62 : 0.98, maxH: 560, camera: zoom ? camB : camA, target: zoom ? tgB : tgA, fov: 32,
        label: T('3D model of a hollow-fiber oxygenator, whole or seen at the scale of a single fiber. Drag to rotate.', '中空糸型人工肺の 3D 模型。全体、または繊維 1 本の大きさで表示します。ドラッグで回転できます。'),
        init(S) {
          S.backdrop(); st.flat = false; st.A = buildCan(S, st); st.B = buildFibers(S, st); st.mode = null; const lab = (s, p, to) => S.label(s, p, { small: true, align: 'middle', to });
          st.la = [lab(T('gas cap', 'ガス側のふた'), [-1.9, -0.6, 3.05], [-1.35, -1.1, 2.66]), lab(T('open fiber ends', '繊維の開いた端'), [2.35, -0.5, 2.0], [1.05, 0.75, HB + 0.2]), lab(T('core', '中心'), [-2.75, -1.2, -0.35], [-0.5, -0.62, -0.2]), lab(T('fibers and blood', '繊維と血液'), [2.55, -1.6, -0.75], [1.02, -0.86, -0.5]), lab(T('venous blood in', '静脈血の入口'), [1.05, -0.4, -2.75], [0.08, 0, -2.6]), lab(T('arterial blood out', '動脈血の出口'), [2.95, 0, 1.2], [2.9, 0.2, 0.8]), lab(T('oxygen in', '酸素の入口'), [0.85, 0, HB + 2.5], [0.05, 0, HB + 2.55])];
          st.lb = [lab(T('hollow fiber', '中空の繊維'), [-1.9, -0.3, 2.35], [-2 * COLX + 0.1, -0.16, PITCH + 0.36]), lab(T('gas', 'ガス'), [0.3, -0.4, 2.35], [0.02, 0, PITCH + 0.05]), lab(T('bright front', '明るい前線'), [-0.55, -0.4, -2.15], [2, 0, 0]), lab(T('blood in', '血液の入口'), [-3.9, -0.3, 0.45], [-3.9, 0, 0.06])];
          st.flowArr = S.arrow([-4.4, -0.05, 0], [0.8, 0, 0], { c: '#6d1226', r: 0.06, add: false }); st.flowOut = S.arrow([3.5, -0.05, 0], [0.8, 0, 0], { c: '#d81e22', r: 0.06, add: false }); st.B.add(st.flowArr, st.flowOut);
          const TH = S.THREE, mx = new TH.Matrix4(), q = new TH.Quaternion(), e = new TH.Euler(), sc = new TH.Vector3(0.1, 0.1, 0.1), s0 = new TH.Vector3(0, 0, 0), s1 = new TH.Vector3(1, 1, 1), ps = new TH.Vector3(), dk = new TH.Color('#64142a'), br = new TH.Color('#f03a32'), rAt = (x) => st.Rx[clamp(Math.round(((x + XW) / (2 * XW)) * (st.Rx.length - 1)), 0, st.Rx.length - 1)];
          st.move = (dt) => {
            const sp = (2 * XW) / (st.TR * 6);                                             // the crossing takes six times as long as in life
            st.cells.forEach((c, i) => { c.x += dt * sp; if (c.x > XW - 0.04) c.x -= 2 * XW - 0.08; c.a += dt * c.w; const [x, z] = around(c.x, c.z, 0.535), r = near(x, z)[0]; ps.set(x, -0.075, z); const out = r < FA + 0.09 || Math.abs(x) > XW - 0.08 || Math.abs(z) > ZW - 0.08; e.set(0.5 + 0.7 * Math.sin(c.a), c.b + 0.4 * Math.sin(c.a * 0.7), 0.9 * Math.cos(c.a)); q.setFromEuler(e); mx.compose(ps, q, out ? s0 : sc); st.ci.setMatrixAt(i, mx); st.ci.setColorAt(i, r < rAt(x) ? br : dk); }); st.ci.instanceMatrix.needsUpdate = true; st.ci.instanceColor.needsUpdate = true;
            st.ox.forEach((o, i) => { const f0 = st.fl[o.k], R = Math.max(FA + 0.03, rAt(f0[0])); o.u += dt * 0.32; if (o.u > 1) { o.u -= 1; o.a += 2.4; } const r = 0.08 + (R - 0.08) * o.u, x = f0[0] + r * Math.cos(o.a), z = f0[1] + r * Math.sin(o.a); ps.set(x, r < FA + 0.02 ? -0.19 : -0.05, z); const hid = Math.abs(x) > XW - 0.03 || Math.abs(z) > ZW - 0.03; mx.compose(ps, q.identity(), hid ? s0 : s1); st.oi.setMatrixAt(i, mx); }); st.oi.instanceMatrix.needsUpdate = true;
          };
          S.animate((dt) => { if (S.reduced()) return false; if (st.zoom) st.move(Math.min(dt, 0.05)); return st.zoom; });
        },
        update(S) {
          st.Rx = L.seq(121, (i) => { const o = st.at(i / 120), k = (o.R - FIB.a) / (FIB.b - FIB.a); return o.F > 0.999 ? 9 : FA + k * (PITCH / Math.sqrt(3) - FA); }); st.Rx[0] = FA;
          const sR = (r) => (r * r - RI * RI) / (RO * RO - RI * RI);
          for (const m of st.faces) { const P = m.geometry.attributes.position, C = m.geometry.attributes.color; for (let i = 0; i < P.count; i++) { const s = clamp(sR(Math.hypot(P.getX(i), P.getY(i))), 1e-4, 1), c = bloodCol(S, st.at(s).S); C.setXYZ(i, c.r, c.g, c.b); } C.needsUpdate = true; }
          st.outer.color.copy(bloodCol(S, O.S));
          const w = st.cv.width, h = st.cv.height, cx = st.cv.getContext('2d'), im = cx.createImageData(w, h), a = [84, 16, 34], b = [214, 40, 40];
          for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = -XW + ((i + 0.5) / w) * 2 * XW, z = ZW - ((j + 0.5) / h) * 2 * ZW, r = near(x, z)[0], R = st.Rx[Math.min(120, Math.floor(((x + XW) / (2 * XW)) * 121))], t = smooth(0.014, -0.014, r - R), ed = Math.exp(-(((r - R) / 0.02) ** 2)) * 46, k = 4 * (j * w + i); im.data[k] = lerp(a[0], b[0], t) + ed; im.data[k + 1] = lerp(a[1], b[1], t) + ed; im.data[k + 2] = lerp(a[2], b[2], t) + ed * 0.8; im.data[k + 3] = 255; }
          cx.putImageData(im, 0, 0); st.tex.needsUpdate = true; st.move(0);
          { const xf = -COLX, R = Math.min(st.Rx[Math.round(((xf + 0.2 + XW) / (2 * XW)) * 120)], 0.6); st.lb[2].point([xf + R * Math.cos(-1.1), -0.02, -0.5 * PITCH + R * Math.sin(-1.1)]); }
          if (st.mode !== zoom) { st.mode = zoom; st.A.visible = !zoom; st.B.visible = zoom; st.la.forEach((l) => l.show(!zoom)); st.lb.forEach((l) => l.show(zoom)); S.look(zoom ? camB : camA, zoom ? tgB : tgA, true); S.fitStage(); S.settle(1500); S.animate(S.tick); }
          S.invalidate();
        },
        fallback() {
          st.flat = true; cap(true); st.v3.replaceChildren(); const f2 = L.fig(st.v3, { x: [-XW, XW], y: [-ZW, ZW], equal: true, axes: false, grid: false, maxH: 340 }), Rx = L.seq(121, (i) => { const o = st.at(Math.max(1e-4, i / 120)), k = (o.R - FIB.a) / (FIB.b - FIB.a); return o.F > 0.999 ? 9 : FA + k * (PITCH / Math.sqrt(3) - FA); });
          f2.raster((x, z) => (near(x, z)[0] < Rx[clamp(Math.floor(((x + XW) / (2 * XW)) * 121), 0, 120)] ? [214, 40, 40] : [84, 16, 34]), { res: 3 }); for (const [x, z] of LAT) if (Math.abs(z) + FA < ZW + 0.2) { f2.circle(x, z, FA, { c: 'plate', fill: 'plate', fo: 1, w: 1 }); f2.circle(x, z, (FA * 2) / 3, { c: 'c3', fill: true, fo: 0.35, w: 1.2 }); }
        },
      });
    },
  };

  /* ================= 3. the heat exchanger and the body (3D) ================= */
  const TSTOP = [[4, [38, 60, 140]], [15, [44, 98, 190]], [24, [112, 170, 216]], [30, [250, 240, 222]], [34, [244, 158, 96]], [37, [214, 62, 44]], [42, [120, 10, 24]]];
  const tRGB = (t) => { t = clamp(t, 4, 42); for (let i = 1; i < TSTOP.length; i++) if (t <= TSTOP[i][0]) { const k = (t - TSTOP[i - 1][0]) / (TSTOP[i][0] - TSTOP[i - 1][0]); return TSTOP[i - 1][1].map((x, q) => lerp(x, TSTOP[i][1][q], k)); } return TSTOP[6][1]; };
  const HH = 1.3, RC = 0.62, RS0 = 0.78, RS1 = 1.36, RSH = 1.48, NP = 44, X0 = -148 * DEG, X1 = -38 * DEG;
  const fold = (a) => { const c = Math.cos(NP * a), s = 0.5 + (Math.asin(0.96 * c) / Math.asin(0.96)) * 0.5; return lerp(RS0, RS1, s); };
  const bodyF = (p) => {
    const q = [Math.abs(p[0]), p[1], p[2]];
    let d = ell(p, [0, 0.01, 1.02], [0.36, 0.2, 0.42]); d = smin(d, ell(p, [0, 0, 0.62], [0.27, 0.17, 0.36]), 0.16); d = smin(d, ell(p, [0, 0.02, 0.3], [0.32, 0.2, 0.26]), 0.16);
    d = smin(d, bar(p, [0, 0.02, 1.36], [0, 0, 1.6], 0.1, 0.09), 0.1); d = smin(d, ell(p, [0, -0.01, 1.84], [0.155, 0.19, 0.225]), 0.06); d = smin(d, ell(p, [0, -0.12, 1.72], [0.09, 0.09, 0.1]), 0.05);
    let a = bar(q, [0.36, 0.02, 1.28], [0.5, 0.05, 0.72], 0.105, 0.07); a = smin(a, bar(q, [0.5, 0.05, 0.72], [0.57, -0.04, 0.24], 0.072, 0.045), 0.04); a = smin(a, ell(q, [0.59, -0.06, 0.08], [0.035, 0.075, 0.13]), 0.05); d = smin(d, a, 0.07);
    let l = bar(q, [0.17, 0.01, 0.2], [0.18, 0, -0.72], 0.17, 0.1); l = smin(l, bar(q, [0.18, 0.02, -0.74], [0.19, 0.05, -1.55], 0.105, 0.058), 0.06); l = smin(l, ell(q, [0.185, 0.06, -1.02], [0.09, 0.1, 0.27]), 0.08); l = smin(l, ell(q, [0.2, -0.08, -1.66], [0.075, 0.2, 0.06]), 0.07); return smin(d, l, 0.09);
  };
  const periph = (p) => Math.max(smooth(0.3, 0.4, Math.abs(p[0])) * smooth(1.25, 0.35, p[2]), smooth(0.25, -1.0, p[2]));   // 0 in the trunk and head, 1 at hands and feet
  let bodyNet = null;

  function buildExchanger(S, st) {
    const TH = S.THREE, g = new TH.Group(); g.position.set(-2.05, 0, 0); S.add(g); st.gx = g;
    const cap = S.mat('#8fb3c9', { rough: 0.35, coat: 0.7 }), clear = S.mat('#f2f8fb', { glass: true, thickness: 0.05, ior: 1.2 }), steel = S.mat('#c9ced4', { metal: 0.95, rough: 0.22 });
    const vc = (geo, mat) => { geo.setAttribute('color', new TH.BufferAttribute(new Float32Array(geo.attributes.position.count * 3), 3)); const m = new TH.Mesh(geo, mat); m.receiveShadow = true; g.add(m); return m; };
    // the pleated sheet, outside the wedge
    const na = 900, nz = 26, a0 = X1, a1 = X0 + TAU, P = [], I = []; for (let i = 0; i <= na; i++) { const a = lerp(a0, a1, i / na), r = fold(a); for (let j = 0; j <= nz; j++) P.push(r * Math.cos(a), r * Math.sin(a), -HH + (2 * HH * j) / nz); } for (let i = 0; i < na; i++) for (let j = 0; j < nz; j++) { const q = i * (nz + 1) + j; I.push(q, q + nz + 1, q + 1, q + 1, q + nz + 1, q + nz + 2); }
    const sg = new TH.BufferGeometry(); sg.setAttribute('position', new TH.BufferAttribute(new Float32Array(P), 3)); sg.setIndex(I); sg.computeVertexNormals(); st.sheet = vc(sg, S.mat('#ffffff', { vertexColors: true, metal: 0.55, rough: 0.3, coat: 0.4 })); st.sheet.castShadow = true;
    // the two cut faces: water inside the sheet, blood outside it
    st.cut = []; for (const a of [X0, X1]) { const rs = fold(a); for (const [r0, r1, k] of [[RC, rs - 0.012, 'w'], [rs + 0.012, RSH - 0.01, 'b']]) { const n = 24, Q = [], J = []; for (let j = 0; j <= n; j++) { const z = -HH + (2 * HH * j) / n; Q.push(r0 * Math.cos(a), r0 * Math.sin(a), z, r1 * Math.cos(a), r1 * Math.sin(a), z); if (j) { const q = 2 * (j - 1); J.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } } const c = new TH.BufferGeometry(); c.setAttribute('position', new TH.BufferAttribute(new Float32Array(Q), 3)); c.setIndex(J); c.computeVertexNormals(); const m = vc(c, S.mat('#ffffff', { vertexColors: true, rough: 0.45, coat: 0.5 })); m.userData.k = k; st.cut.push(m); } }
    // section across the top: a star of water inside a ring of blood
    const star = []; for (let i = 0; i <= na; i++) { const a = lerp(a0, a1, i / na), r = fold(a); star.push([r * Math.cos(a), r * Math.sin(a)]); }
    const arc = (r, f, t, n = 80) => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(f, t, i / n); return [r * Math.cos(a), r * Math.sin(a)]; }), flat = (pts, m) => { const s = new TH.Shape(pts.map(([x, y]) => new TH.Vector2(x, y))), q = new TH.Mesh(new TH.ShapeGeometry(s), m); q.position.z = HH; q.receiveShadow = true; g.add(q); return q; };
    st.topW = S.mat('#ffffff', { rough: 0.3, coat: 0.7 }); st.topB = S.mat('#ffffff', { rough: 0.3, coat: 0.7 }); flat([...star, ...arc(RC, a1, a0)], st.topW); flat([...arc(RSH - 0.01, a0, a1), ...star.slice().reverse()], st.topB);
    { const pa = [star.map(([x, y]) => [x, y, HH + 0.004])]; g.add(bundle(S, pa, 0.012, 5, steel)); }
    // inner post, clear shell, end caps
    g.add(cyl(S, [0, 0, -HH], [0, 0, HH + 0.05], RC, cap, RC, 56));
    { const geo = new TH.LatheGeometry([[RSH + 0.02, -HH], [RSH + 0.02, HH + 0.02]].map(([r, z]) => new TH.Vector2(r, z)), 72, 0, a1 - a0).rotateX(PI / 2).rotateZ(a0 + PI / 2); g.add(new TH.Mesh(geo, clear)); }
    g.add(cyl(S, [0, 0, -HH - 0.26], [0, 0, -HH], RSH + 0.08, cap, RSH + 0.08, 72));
    // ports: water in at the bottom, out through the post; blood in at the top edge, out at the bottom edge
    st.bead = S.points(L.seq(110, () => [0, 0, 0]), { colours: L.seq(110, () => new TH.Color(1, 1, 1)), r: 0.036, max: 110, rough: 0.35, add: false }); g.add(st.bead);
    st.pt = L.seq(110, (i) => ({ w: i < 45, a: 0, f: (i * 0.8191725134) % 1, q: (i * 0.6710436067) % 1, side: (i * 0.5497004779) % 1 > 0.5 ? 1 : 0 }));
    return g;
  }
  D['hl-heat-exchanger'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, warm = Math.round(v.start) === 1, T0 = warm ? 28 : 37;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); st.bar = L.h('div', '', st.frame);
        const row = L.h('div', 'lab-row', st.frame); st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row); st.cap2 = L.h('p', 'lab-cap', st.c1); st.g2 = L.h('div', '', st.c1); st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2); st.leg = L.h('div', '', st.frame);
      }
      const R = bodyRun(v.Q, v.Tw, T0), at = R[clamp(Math.round((v.t / 60) * 240), 0, 240)], X = exchanger(v.Q, at.Tv, v.Tw), gap = Math.abs(X.Ta - at.Tv); st.at = at; st.X = X; st.v = v;
      const rate = (at.t < 60 ? (R[Math.min(240, Math.round(at.t * 4) + 1)].Tc - at.Tc) * 4 : 0);
      L.setText(st.cap1, T(tx`Left: a heat exchanger with a wedge cut out. Blood runs down between the outer folds of a thin steel sheet, water runs up inside them, and every surface is colored by its temperature. Right: the patient, drawn much smaller, the trunk at core temperature and the limbs lagging behind. The sheet has fewer, coarser folds than a real one.`, tx`左：くさび形に切り取った熱交換器です。血液は薄い鋼のひだの外側を下り、水は内側を上り、どの面もその温度で色をつけています。右：ずっと小さい縮尺で描いた患者で、体幹は深部体温を示し、手足は遅れてついてきます。ひだは実物より少なく、粗く描いています。`));
      L.setText(st.cap2, T(tx`The body over an hour. Drag the gold point through time. The core follows the blood within minutes; muscle and limbs, which get little flow, take far longer.`, tx`1 時間にわたる体の温度です。金色の点をドラッグして時間を動かしてください。深部は数分で血液を追いますが、流れの少ない筋肉と手足は、はるかに長くかかります。`));
      L.setText(st.cap3, T(tx`Along the exchanger at this moment. Because the streams run in opposite directions, the gap between them stays open from end to end.`, tx`この瞬間の、熱交換器に沿った温度です。2 つの流れが逆向きなので、温度の差は端から端まで残ります。`));
      st.bar.replaceChildren(); { const b = L.h('div', '', st.bar); b.style.cssText = 'max-width:26rem;margin:.35rem 0 .6rem'; const s = L.h('div', '', b); s.style.cssText = `height:10px;border-radius:5px;background:linear-gradient(90deg,${L.seq(20, (i) => `rgb(${tRGB(15 + (27 * i) / 19).map(Math.round).join(',')})`).join(',')})`; const r = L.h('div', '', b); r.style.cssText = 'display:flex;justify-content:space-between;font:var(--t-label,13px)/1.6 var(--f-ui,sans-serif);color:var(--ink-soft,inherit)'; for (const t of [15, 24, 33, 42]) L.h('span', '', r, `${t} °C`); }
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const f = L.fig(st.g2, { x: [0, 60], y: [14, 43], aspect: 0.62, maxH: 290, xlabel: T('time (min)', '時間（分）'), ylabel: '°C' });
      f.hline(37, { c: 'muted', dash: '4 4', w: 1.2 }); f.hline(v.Tw, { c: 'c3', dash: '2 4', w: 1.4 }); f.text(1, v.Tw, T('water', '水'), { small: true, anchor: 'start', dy: v.Tw < 17 ? -6 : 15, c: 'c3' });
      const ln = (k, o) => f.line(R.map((q) => [q.t, q[k]]), o); ln('Ta', { c: 'c2', w: 2 }); ln('Tp', { c: 'c1', w: 2.2, dash: '6 4' }); ln('Tc', { c: 'c1', w: 2.8 }); f.dot(at.t, at.Ta, { c: 'c2', r: 4 }); f.dot(at.t, at.Tp, { c: 'c1', r: 4 });
      f.handle(at.t, at.Tc, { c: 'hl', axis: 'x', bounds: [0, 60, 0, 50], label: T('time', '時間'), onDrag: (x) => ctx.set('t', clamp(Math.round(x), 0, 60)) });
      const g = L.fig(st.g3, { x: [0, 100], y: [14, 43], aspect: 0.62, maxH: 290, xlabel: T('way of the blood through the exchanger (%)', '血液が熱交換器を進む道のり（%）'), ylabel: '°C' });
      g.line(L.sample(0, 1, 40, (s) => [100 * s, X.prof(s)[0]]), { c: 'c2', w: 2.8 }); g.line(L.sample(0, 1, 40, (s) => [100 * s, X.prof(s)[1]]), { c: 'c3', w: 2.8 }); g.arrow([42, X.prof(0.42)[0]], [50, X.prof(0.5)[0]], { c: 'c2', w: 2.8 }); g.arrow([58, X.prof(0.58)[1]], [50, X.prof(0.5)[1]], { c: 'c3', w: 2.8 });
      g.dot(0, at.Tv, { c: 'c2', r: 4 }); g.dot(100, X.Ta, { c: 'c2', r: 4 }); g.dot(100, v.Tw, { c: 'c3', r: 4 });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('core', '深部') }, { c: 'c1', dash: true, label: T('muscle and limbs', '筋肉と手足') }, { c: 'c2', label: T('blood; to the patient on the left graph', '血液（左の図では患者へ送る血液）') }, { c: 'c3', label: T('water', '水') }]);
      const hot = X.Ta > 37.005, big = gap > 10;
      ctx.readout([
        { k: T('blood from and to the patient', '患者からの血液と患者への血液'), v: tx`\(${fmt(at.Tv, 1)},\ ${fmt(X.Ta, 1)}\ ^\circ\mathrm{C}\)`, tone: hot ? 'warn' : undefined },
        { k: T('step in the oxygenator', '人工肺での温度差'), v: tx`\(${fmt(gap, 1)}\ ^\circ\mathrm{C}\)`, tone: big ? 'warn' : 'good' },
        { k: T('heat removed', '取り除く熱'), v: tx`\(${fmt(-X.q / 1000, 2)}\ \mathrm{kW}\)`, tone: 'key' },
        { k: T(tx`effectiveness \(\varepsilon\)`, tx`有効度 \(\varepsilon\)`), v: fmt(X.e, 2) },
        { k: T('core, limbs', '深部、手足'), v: tx`\(${fmt(at.Tc, 1)},\ ${fmt(at.Tp, 1)}\ ^\circ\mathrm{C}\)` },
        { k: T('core changes by', '深部の変化'), v: tx`\(${fmt(rate, 2)}\ ^\circ\mathrm{C/min}\)` },
      ], big ? T('The step between venous and arterial blood is over 10 °C, the limit in the published guidelines: gas dissolved in one temperature of blood can come out as bubbles in another.', '静脈血と動脈血の温度差が、公表された指針の上限である 10 °C を超えています。ある温度の血液に溶けていた気体が、別の温度で気泡になって出てくるおそれがあります。')
        : hot ? T('The blood going to the patient is above 37 °C. The guidelines keep it below that, because the brain, first in line, would be overheated while the rest of the body is still cold.', '患者へ送る血液が 37 °C を超えています。指針ではこれを下回るように保ちます。体のほかの部分がまだ冷たいうちに、最初に血液を受ける脳が温まりすぎるからです。')
          : Math.abs(at.Tc - at.Tp) > 2 ? T('Core and limbs differ by more than two degrees. Stop now and the two will drift together: the core temperature moves back after the machine has been turned off.', '深部と手足の差が 2 度を超えています。ここで止めると両者は近づいていき、装置を止めた後に深部の温度が戻っていきます。')
            : T('Core and limbs now agree to within two degrees, so the core temperature will hardly move when the exchange of heat stops.', '深部と手足の差は 2 度以内です。熱のやり取りを止めても、深部の温度はほとんど動きません。'));
      const wide = (ctx.host.clientWidth || 900) > 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: wide ? 0.6 : 0.95, maxH: 540, camera: wide ? [-0.4, -10.4, 4.1] : [-0.4, -14.6, 5.4], target: [0.12, 0, 0.12], fov: 32,
        label: T('3D model of a pleated heat exchanger beside a figure of the patient, colored by temperature. Drag to rotate.', 'ひだ状の熱交換器と患者の体の 3D 模型。温度で色をつけています。ドラッグで回転できます。'),
        init(S) {
          S.backdrop(); st.flat = false; const TH = S.THREE; buildExchanger(S, st);
          bodyNet ??= nets(bodyF, [-0.74, -0.42, -1.82], [0.74, 0.36, 2.16], 104); const BX = 2.35; st.body = netMesh(S, bodyNet, S.mat('#ffffff', { vertexColors: true, rough: 0.55, coat: 0.25 }), () => new TH.Color(1, 1, 1)); st.body.position.x = BX; S.add(st.body); S.add(((m) => m)(cyl(S, [BX, 0, -1.82], [BX, 0, -1.73], 0.62, S.mat('#dfe5ea', { rough: 0.4 }), 0.62, 56)));
          st.w = new Float32Array(bodyNet.pos.length / 3); for (let i = 0; i < st.w.length; i++) st.w[i] = periph([bodyNet.pos[3 * i], bodyNet.pos[3 * i + 1], bodyNet.pos[3 * i + 2]]);
          const G = new TH.Group(); S.add(G); st.tv = bloodTube(S, G, '#ffffff', 0.075, 0.1); st.ta = bloodTube(S, G, '#ffffff', 0.075, 0.1); st.ti = bloodTube(S, G, '#ffffff', 0.09, 0.12); st.to = bloodTube(S, G, '#ffffff', 0.09, 0.12); const cap = S.mat('#8fb3c9', { rough: 0.35, coat: 0.7 });
          st.tv.set([[BX - 0.08, -0.19, 1.12], [BX - 0.12, -0.5, 1.3], [BX - 0.7, -0.55, 1.75], [0.9, -0.2, 2.2], [-0.35, 0.1, 1.95], [-0.62, 0.12, 1.25], [-0.62, 0.02, 1.0], [-0.52 - 0.05, 0, 1.0]].slice(0, 6).concat([[-0.52, 0.1, 0.98]])); st.ta.set([[-0.52, 0.1, -1.05], [-0.1, 0, -1.1], [0.55, -0.35, -0.9], [1.05, -0.62, -0.1], [1.45, -0.66, 0.75], [BX - 0.35, -0.55, 1.1], [BX + 0.04, -0.2, 1.14]]);
          st.ti.set([[-4.3, 0.2, -1.43], [-3.9, 0.1, -1.43], [-3.55, 0.05, -1.43]]); st.to.set([[-2.05, 0, 1.34], [-2.05, 0, 1.75], [-2.3, 0.1, 2.15], [-3.0, 0.25, 2.3], [-3.7, 0.35, 2.3]]);
          for (const [a, b] of [[[-0.6, 0.09, 0.98], [-0.46, 0.1, 0.98]], [[-0.6, 0.09, -1.05], [-0.46, 0.1, -1.05]], [[-3.62, 0.05, -1.43], [-3.4, 0.05, -1.43]], [[-2.05, 0, 1.32], [-2.05, 0, 1.5]]]) S.add(cyl(S, a, b, 0.13, cap));
          const lab = (s, p, to) => S.label(s, p, { small: true, align: 'middle', to }); lab(T('water in', '水の入口'), [-4.0, 0, -1.0], [-3.9, 0.1, -1.36]); lab(T('water out', '水の出口'), [-3.4, 0.2, 2.72], [-3.3, 0.3, 2.38]); lab(T('steel folds', '鋼のひだ'), [-0.95, 0.4, 2.0], [-1.35, 0.75, HH]); st.l1 = lab('', [0.95, -0.2, 2.62], [0.9, -0.2, 2.28]); st.l2 = lab('', [0.3, -0.5, -1.55], [0.4, -0.3, -1.0]); st.l3 = lab('', [BX + 0.95, 0, 1.5], [BX + 0.25, -0.1, 1.15]); st.l4 = lab('', [BX + 1.05, 0, -0.5], [BX + 0.25, 0, -0.9]);
          S.animate((dt) => { if (S.reduced()) return false; const d = Math.min(dt, 0.05); st.flow(d); return true; });
          const col = new TH.Color(); st.cT = (t, o = col) => { const c = tRGB(t); return o.setRGB(c[0] / 255, c[1] / 255, c[2] / 255, TH.SRGBColorSpace); };
          st.flow = (d) => { const P = [], C = [], sp = 0.12 + 0.1 * st.v.Q; for (const p of st.pt) { p.f = (p.f + d * (p.w ? 0.34 : sp * 0.7)) % 1; const a = p.side ? X0 : X1, nx = p.side ? -Math.sin(a) : Math.sin(a), ny = p.side ? Math.cos(a) : -Math.cos(a), rs = fold(a), r = p.w ? lerp(RC + 0.05, rs - 0.06, p.q) : lerp(rs + 0.05, RSH - 0.06, p.q), z = p.w ? lerp(-HH + 0.05, HH - 0.05, p.f) : lerp(HH - 0.05, -HH + 0.05, p.f), s = (HH - z) / (2 * HH); P.push([r * Math.cos(a) + 0.02 * nx, r * Math.sin(a) + 0.02 * ny, z]); C.push(st.cT(st.X.prof(s)[p.w ? 1 : 0], new TH.Color()).lerp(new TH.Color(1, 1, 1), 0.45)); } st.bead.update(P, C); const k = d * 0.55; st.tv.flow(k); st.ta.flow(k); st.ti.flow(k); st.to.flow(k); };
        },
        update(S) {
          const X2 = st.X, a2 = st.at, TH = S.THREE, c = new TH.Color(), paint = (m, fn) => { const P = m.geometry.attributes.position, C = m.geometry.attributes.color; for (let i = 0; i < P.count; i++) { st.cT(fn(P.getX(i), P.getY(i), P.getZ(i), i), c); C.setXYZ(i, c.r, c.g, c.b); } C.needsUpdate = true; };
          const pr = L.seq(41, (i) => X2.prof(i / 40)), P2 = (z, k) => pr[clamp(Math.round(((HH - z) / (2 * HH)) * 40), 0, 40)][k];
          paint(st.sheet, (x, y, z) => (P2(z, 0) + P2(z, 1)) / 2); for (const m of st.cut) paint(m, (x, y, z) => P2(z, m.userData.k === 'w' ? 1 : 0)); st.cT(pr[0][1], st.topW.color); st.cT(pr[0][0], st.topB.color);
          paint(st.body, (x, y, z, i) => lerp(a2.Tc, a2.Tp, st.w[i])); st.cT(a2.Tv, st.tv.core.color); st.cT(X2.Ta, st.ta.core.color); st.cT(v.Tw, st.ti.core.color); st.cT(X2.Two, st.to.core.color);
          st.l1.set(null, T(tx`from the patient, \(${fmt(a2.Tv, 1)}\) °C`, tx`患者から \(${fmt(a2.Tv, 1)}\) °C`)); st.l2.set(null, T(tx`to the patient, \(${fmt(X2.Ta, 1)}\) °C`, tx`患者へ \(${fmt(X2.Ta, 1)}\) °C`)); st.l3.set(null, T(tx`core \(${fmt(a2.Tc, 1)}\) °C`, tx`深部 \(${fmt(a2.Tc, 1)}\) °C`)); st.l4.set(null, T(tx`limbs \(${fmt(a2.Tp, 1)}\) °C`, tx`手足 \(${fmt(a2.Tp, 1)}\) °C`));
          st.flow(0); S.invalidate();
        },
        fallback() {
          st.flat = true; L.setText(st.cap1, T('Left: the heat exchanger, drawn as side-by-side layers. Blood runs down and water runs up, each colored by its temperature. Right: the patient, with the trunk at core temperature and the limbs lagging behind.', '左：熱交換器を、並んだ層として描いています。血液は下へ、水は上へ流れ、それぞれの温度で色をつけています。右：患者です。体幹は深部体温を示し、手足は遅れてついてきます。')); st.v3.replaceChildren(); const f2 = L.fig(st.v3, { x: [-3.4, 3.4], y: [-1.9, 2.2], equal: true, axes: false, grid: false, maxH: 360 });
          f2.raster((x, z) => { if (Math.abs(z) < HH && x > -3.0 && x < -1.0) { const s = (HH - z) / (2 * HH), k = Math.floor((x + 3) / 0.25) % 2; return tRGB(X.prof(s)[k]); } return bodyF([x - 2, 0, z]) < 0 ? tRGB(lerp(at.Tc, at.Tp, periph([x - 2, 0, z]))) : null; }, { res: 2 });
          f2.rect(-3, -HH, 2, 2 * HH, { c: 'ink', w: 2 }); f2.text(-2, 1.5, T('blood down, water up', '血液は下へ、水は上へ'), { small: true });
        },
      });
    },
  };
})();
