'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180, ARC = PI / 648000, SB = 5.670374e-8;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t, ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

  /* ---------------- models (no DOM) ----------------
   * Lengths in meters. Telescope frame: x along the line of sight, y across, z up; primary vertex at the origin.
   * Optics: the published three-mirror prescription (radii of curvature, conic constants, spacings) of a 6.6 m f/20
   * anastigmat with a flat fourth mirror; rays are traced exactly, conic by conic.
   * Mirror: 18 hexagons, 1.32 m across flats, in two rings. Image: the coherent sum of 18 closed-form hexagon transforms.
   * Shield: gray specular sheets with open wedge gaps. For each gap, rays with the cosine law are followed bounce by
   * bounce to give the shares absorbed by either sheet and lost to space; the sheet temperatures solve a linear balance.
   */
  const PM = { x0: 0, R: 15.8797, K: -0.9967 }, SM = { x0: 7.169, R: 1.7789, K: -1.6598 }, TM = { x0: -0.7963, R: 3.0162, K: -0.6595 }, FM = { x0: 1.0478 };
  const FIELD = -7.8 / 60 * DEG, XF = -1.9655;
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], along = (a, d, t) => [a[0] + d[0] * t, a[1] + d[1] * t, a[2] + d[2] * t];
  function hitConic(p, d, s) {
    const X = p[0] - s.x0, k = 1 + s.K, a = d[1] * d[1] + d[2] * d[2] + k * d[0] * d[0], b = 2 * (p[1] * d[1] + p[2] * d[2]) - 2 * s.R * d[0] + 2 * k * X * d[0], c = p[1] * p[1] + p[2] * p[2] - 2 * s.R * X + k * X * X;
    const disc = b * b - 4 * a * c; if (disc < 0) return null;
    let best = null;
    for (const sg of [-1, 1]) { const t = Math.abs(a) < 1e-14 ? -c / b : (-b + sg * Math.sqrt(disc)) / (2 * a), q = along(p, d, t); if (t > 1e-9 && (!best || Math.abs(q[0] - s.x0) < Math.abs(best.q[0] - s.x0))) best = { t, q }; }
    const g = [-2 * s.R + 2 * k * (best.q[0] - s.x0), 2 * best.q[1], 2 * best.q[2]], n = Math.hypot(...g); best.n = g.map((v) => v / n); return best;
  }
  const mirror = (d, n) => { const c = 2 * dot(d, n); return [d[0] - c * n[0], d[1] - c * n[1], d[2] - c * n[2]]; };
  // a ray that would cross the primary's vertex plane at (y, z), from a star at field angle fz (and fy), started on one plane wavefront
  function trace(y, z, fz = FIELD, fy = 0, xs = 11, xf = XF) {
    let d = [-1, -fy, -fz]; const m = Math.hypot(...d); d = d.map((v) => v / m);
    let p = [xs, y + fy * xs, z + fz * xs]; p = along(p, d, -dot([p[0] - xs, p[1] - fy * xs, p[2] - fz * xs], d));
    const pts = [p], seg = [];
    for (const s of [PM, SM, TM]) { const h = hitConic(p, d, s); if (!h) return null; seg.push(h.t); p = h.q; d = mirror(d, h.n); pts.push(p); }
    let t = (FM.x0 - p[0]) / d[0]; seg.push(t); p = along(p, d, t); pts.push(p); d = [-d[0], d[1], d[2]];
    t = (xf - p[0]) / d[0]; seg.push(t); p = along(p, d, t); pts.push(p);
    return { pts, seg, len: seg.reduce((a, b) => a + b, 0), d };
  }
  const focalLength = (da = 1e-5) => (trace(0, 0, FIELD + da).pts[5][2] - trace(0, 0, FIELD - da).pts[5][2]) / (2 * da);
  // the segments: ring positions, column c, wing side w (0 center, +1 or -1)
  const F2F = 1.32, PITCH = 1.3265, SIDE = F2F / Math.sqrt(3);
  const SEG = []; for (let c = -2; c <= 2; c++) for (let j = -3; j <= 3; j++) { const y = c * PITCH * Math.sqrt(3) / 2, z = (j + (Math.abs(c) % 2 ? 0.5 : 0)) * PITCH, r = Math.hypot(y, z); if (r > 0.1 && r < 2.9) SEG.push({ y, z, c, w: Math.abs(c) === 2 ? Math.sign(c) : 0 }); }
  const HEXA = (Math.sqrt(3) / 2) * F2F * F2F, sag = (r) => r * r / (PM.R * (1 + Math.sqrt(1 - (1 + PM.K) * r * r / (PM.R * PM.R))));
  // secondary-mirror tripod: the lower pair and the mirror are one rigid frame turning about P; the upper strut has two links
  const TR = { P: [0.5, -2.99], U: [0.6, 3.5], hub: [7.42, 0], att: [-0.1, 0.85], a: 2.95, beta: 60 * DEG, yb: 1.72 };
  TR.Lu = Math.hypot(TR.hub[0] + TR.att[0] - TR.U[0], TR.hub[1] + TR.att[1] - TR.U[1]);
  const rot2 = (v, b) => [v[0] * Math.cos(b) - v[1] * Math.sin(b), v[0] * Math.sin(b) + v[1] * Math.cos(b)];
  function tripod(open) {                       // open 0 (stowed) to 1 (deployed); returns [x, z] points
    const be = TR.beta * (1 - open), h = rot2([TR.hub[0] - TR.P[0], TR.hub[1] - TR.P[1]], be), hub = [TR.P[0] + h[0], TR.P[1] + h[1]];
    const at = (r) => { const q = rot2(r, be); return [hub[0] + q[0], hub[1] + q[1]]; }, tip = at(TR.att);
    const dx = tip[0] - TR.U[0], dz = tip[1] - TR.U[1], d = Math.hypot(dx, dz), a = TR.a, b = TR.Lu - a, c = (a * a - b * b + d * d) / (2 * d), e = Math.sqrt(Math.max(0, a * a - c * c));
    return { be, hub, tip, knee: [TR.U[0] + (dx / d) * c + (dz / d) * e, TR.U[1] + (dz / d) * c - (dx / d) * e], at, lower: at([0, -0.3]) };
  }
  const HINGE = { x: -0.2, y: 1.85, fold: 110 * DEG };
  const wingPoint = (x, y, sgn, open) => { const f = HINGE.fold * (1 - open) * sgn, dx = x - HINGE.x, dy = y - sgn * HINGE.y; return [HINGE.x + dx * Math.cos(f) - dy * Math.sin(f), sgn * HINGE.y + dx * Math.sin(f) + dy * Math.cos(f)]; };
  // the deployment, step by step: s runs from 0 to 7
  const STEPS = 7, TOWER = 1.2, PAL = { xf: 1.55, xa: -2.3, z: -5.62, len: 8.2, w: 1.9 }, SH = { hx: 10.6, hy: 7.08, z: -5.0 };
  function state(s) {
    const q = (k) => ease(s - k), t = clamp(s - 3, 0, 1);
    return { s, fore: ease(clamp(s, 0, 1) * 2), aft: ease(clamp(s, 0, 1) * 2 - 1), tower: q(1), port: ease(clamp(s - 2, 0, 1) * 2), star: ease(clamp(s - 2, 0, 1) * 2 - 1), tens: Array.from({ length: 5 }, (_, i) => ease(t * 5 - i)), sm: q(4), wp: q(5), ws: q(6) };
  }
  // overall width (y) and length (x) of everything that sticks out
  function extent(s) {
    const q = state(s), W = (o) => Math.max(1.91, wingPoint(sag(3.06), 3.06, 1, o)[1], wingPoint(0.08, 1.54, 1, o)[1]), y = Math.max(W(q.wp), 1.7 + (SH.hy - 1.7) * q.port), y2 = Math.max(W(q.ws), 1.7 + (SH.hy - 1.7) * q.star);
    const px = (o) => Math.cos((1 - o) * PI / 2), xf = Math.max(PAL.xf + 0.2, PAL.xf + (SH.hx - PAL.xf) * px(q.fore), tripod(q.sm).hub[0] + 0.2), xa = Math.min(PAL.xa - 0.2, PAL.xa - (SH.hx + PAL.xa) * px(q.aft));
    const open = SEG.filter((g) => g.w === 0 || (g.w > 0 ? q.wp : q.ws) > 0.999).length;
    return { width: y + y2, length: xf - xa, xf, xa, open, area: open * HEXA };
  }

  /* the image: segment k has wavefront W = 2 p_k + s_k . (x - c_k), so its light lands at angle s_k with phase 2 p_k */
  const V6 = Array.from({ length: 6 }, (_, i) => [SIDE * Math.cos(i * PI / 3), SIDE * Math.sin(i * PI / 3)]);
  const sinc = (x) => (Math.abs(x) < 1e-6 ? 1 - x * x / 6 : Math.sin(x) / x);
  // transform of the unit-weight hexagon at spatial frequency (kx, ky) in rad/m: three rhombi
  function hexFT(kx, ky) {
    let s = 0; for (let i = 0; i < 6; i += 2) { const a = V6[i], b = V6[(i + 2) % 6], ka = (kx * a[0] + ky * a[1]) / 2, kb = (kx * b[0] + ky * b[1]) / 2; s += sinc(ka) * sinc(kb) * Math.cos(ka + kb); }
    return s / 3;
  }
  // unit-variance errors for 18 segments, fixed once: [tilt y, tilt z, piston]
  const ERR = (() => {
    let sd = 20220203; const u = () => ((sd = (Math.imul(sd, 1103515245) + 12345) >>> 0) / 4294967296), g = () => Math.sqrt(-2 * Math.log(u() + 1e-12)) * Math.cos(TAU * u());
    for (let i = 0; i < 20; i++) u();
    // the spots start as a loose hexagonal cluster (another segment's place, plus some scatter), so that all eighteen can be told apart
    const e = SEG.map((_, i) => { const q = SEG[(i * 7 + 5) % 18]; return [q.y + 0.24 * g(), q.z + 0.24 * g(), g()]; });
    for (const c of [0, 1, 2]) { const m = e.reduce((a, q) => a + q[c], 0) / 18; e.forEach((q) => { q[c] -= m; }); }
    const rt = Math.sqrt(e.reduce((a, q) => a + q[0] * q[0] + q[1] * q[1], 0) / 18), rp = Math.sqrt(e.reduce((a, q) => a + q[2] * q[2], 0) / 18);
    return e.map((q) => [q[0] / rt, q[1] / rt, q[2] / rp]);
  })();
  // spots in arcseconds and mirror pistons in meters, for rms errors tilt (arcsec, of the spots) and pist (nm)
  const errors = (tilt, pist, over = {}) => SEG.map((g, i) => (over[i] ? { ...over[i] } : { sy: ERR[i][0] * tilt, sz: ERR[i][1] * tilt, p: ERR[i][2] * pist * 1e-9 }));
  function psf(e, lam, uy, uz) {                // intensity at angle (uy, uz) arcsec; 1 = perfect peak
    const k = TAU / lam * ARC; let re = 0, im = 0;
    for (let i = 0; i < 18; i++) { const q = e[i], A = hexFT(k * (uy - q.sy), k * (uz - q.sz)); if (Math.abs(A) < 1e-7) continue; const ph = TAU / lam * 2 * q.p - k * (uy * SEG[i].y + uz * SEG[i].z); re += A * Math.cos(ph); im += A * Math.sin(ph); }
    return (re * re + im * im) / 324;
  }
  function pistonStats(e, lam) {                // Strehl of the pistons alone, and the wavefront error in nm rms
    let re = 0, im = 0, m = 0, s = 0; for (const q of e) { const ph = 2 * TAU * q.p / lam; re += Math.cos(ph); im += Math.sin(ph); m += 2 * q.p; } m /= 18; for (const q of e) s += (2 * q.p - m) ** 2;
    return { strehl: (re * re + im * im) / 324, wfe: Math.sqrt(s / 18) * 1e9 };
  }
  // the same image on an n by n grid of half-width W arcsec: the hexagon transform from a table, the phases as products of row and column factors
  const TB = 60, TN = 481; let tab = null;
  function imageGrid(e, lam, W, n) {
    if (!tab) { tab = new Float32Array(TN * TN); for (let j = 0; j < TN; j++) for (let i = 0; i < TN; i++) tab[j * TN + i] = hexFT(-TB + 2 * TB * i / (TN - 1), -TB + 2 * TB * j / (TN - 1)); }
    const k = TAU / lam * ARC, re = new Float64Array(n * n), im = new Float64Array(n * n), sc = (TN - 1) / (2 * TB), u = (i) => -W + 2 * W * i / (n - 1), a = new Float32Array(n * n);
    for (let m = 0; m < 18; m++) {
      const q = e[m], ph = 2 * TAU / lam * q.p, C = new Float64Array(n), Sn = new Float64Array(n); for (let i = 0; i < n; i++) { const x = -k * u(i) * SEG[m].y; C[i] = Math.cos(x); Sn[i] = Math.sin(x); }
      for (let j = 0; j < n; j++) {
        const y = (k * (u(j) - q.sz) + TB) * sc; if (y < 0 || y >= TN - 1) continue; const jy = Math.floor(y), fy = y - jy, x = ph - k * u(j) * SEG[m].z, c = Math.cos(x), s = Math.sin(x);
        for (let i = 0; i < n; i++) { const xx = (k * (u(i) - q.sy) + TB) * sc; if (xx < 0 || xx >= TN - 1) continue; const ix = Math.floor(xx), fx = xx - ix, o = jy * TN + ix, A = (tab[o] * (1 - fx) + tab[o + 1] * fx) * (1 - fy) + (tab[o + TN] * (1 - fx) + tab[o + TN + 1] * fx) * fy; re[j * n + i] += A * (c * C[i] - s * Sn[i]); im[j * n + i] += A * (s * C[i] + c * Sn[i]); }
      }
    }
    let mx = 0; for (let i = 0; i < n * n; i++) { a[i] = (re[i] * re[i] + im[i] * im[i]) / 324; if (a[i] > mx) mx = a[i]; } return { a, n, W, mx };
  }
  const meanStrehl = (sig, lam) => { const f = 4 * PI * sig * 1e-9 / lam, x = Math.exp(-f * f); return x + (1 - x) / 18; };
  // full width at half maximum of the perfect image, along direction a
  function fwhm(lam, a = 0) { const e = errors(0, 0); let lo = 0, hi = 0.4 * lam / 2e-6; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (psf(e, lam, m * Math.cos(a), m * Math.sin(a)) > 0.5) lo = m; else hi = m; } return 2 * lo; }

  /* ---------- the sunshield ---------- */
  const SUN = 1361, ALS = 0.54, EPS = 0.6, G0 = 0.05, HW = 7;    // solar flux, sunlit-face absorptance and emittance, center gap, half-width
  function bounce(x0, src, u, th, eps, keep) {      // one ray in the gap: lower sheet y = 0, upper sheet y = G0 + x tan(th), symmetry plane x = 0, open edge x = HW
    const t = Math.tan(th), c = Math.cos(th), s = Math.sin(th), cu = Math.sqrt(1 - u * u);
    let x = x0, y = src ? G0 + x0 * t : 0, dx = src ? u * c + cu * s : u, dy = src ? u * s - cu * c : cu, side = src, w = 1, self = 0, other = 0, n = 0; const path = keep ? [[x, y]] : null;
    for (let i = 0; i < 6000 && w > 1e-5; i++) {
      let b = Infinity, what = -1;
      if (dx > 1e-12) { b = (HW - x) / dx; what = 3; } else if (dx < -1e-12) { b = -x / dx; what = 2; }
      if (side !== 0 && dy < -1e-12) { const q = -y / dy; if (q > 1e-10 && q < b) { b = q; what = 0; } }
      if (side !== 1) { const den = dy - t * dx; if (den > 1e-12) { const q = (G0 + t * x - y) / den; if (q > 1e-10 && q < b) { b = q; what = 1; } } }
      x += b * dx; y += b * dy; path?.push([x, y]);
      if (what === 3) return { esc: w, self, other, n, path };
      if (what === 2) { dx = -dx; side = -1; continue; }
      n++; const ab = eps * w; if (what === src) self += ab; else other += ab; w -= ab;
      if (what === 0) dy = -dy; else { const vn = dx * s - dy * c; dx -= 2 * vn * s; dy += 2 * vn * c; }
      side = what;
    }
    return { esc: 0, self, other, n, path };
  }
  const gapMemo = new Map();
  function gapShares(th, eps, M = 36, K = 60) {
    const key = th.toFixed(5) + '|' + eps.toFixed(4) + '|' + M; if (gapMemo.has(key)) return gapMemo.get(key);
    const out = [0, 1].map((src) => { let e = 0, s = 0, o = 0, n = 0; for (let i = 0; i < M; i++) for (let k = 0; k < K; k++) { const r = bounce((i + 0.5) / M * HW, src, -1 + 2 * (k + 0.5) / K, th, eps); e += r.esc; s += r.self; o += r.other; n += r.n; } const z = e + s + o; return { esc: e / z, self: s / z, other: o / z, n: n / (M * K) }; });
    gapMemo.set(key, out); if (gapMemo.size > 60) gapMemo.delete(gapMemo.keys().next().value); return out;
  }
  function solve(N, Glist, eps) {                   // balance of N sheets; Glist[i] = shares of the gap between sheets i and i + 1
    const A = Array.from({ length: N }, () => new Array(N).fill(0)), b = new Array(N).fill(0);
    for (let i = 0; i < N; i++) {
      if (i === 0) { A[0][0] += EPS; b[0] += ALS * SUN; } else { A[i][i] += eps * (1 - Glist[i - 1][1].self); A[i][i - 1] -= eps * Glist[i - 1][0].other; }
      if (i === N - 1) A[i][i] += eps; else { A[i][i] += eps * (1 - Glist[i][0].self); A[i][i + 1] -= eps * Glist[i][1].other; }
    }
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const f = A[j][i] / A[i][i]; for (let k = i; k < N; k++) A[j][k] -= f * A[i][k]; b[j] -= f * b[i]; }
    const X = new Array(N); for (let i = N - 1; i >= 0; i--) { let s = b[i]; for (let k = i + 1; k < N; k++) s -= A[i][k] * X[k]; X[i] = s / A[i][i]; }
    const sides = Glist.slice(0, N - 1).map((g, i) => eps * (X[i] * g[0].esc + X[i + 1] * g[1].esc));
    return { T: X.map((x) => Math.pow(x / SB, 0.25)), front: EPS * X[0], sides, up: eps * X[N - 1], inn: ALS * SUN };
  }
  const shield = (N, deg, eps) => { const g = gapShares(deg * DEG, eps); return solve(N, Array.from({ length: Math.max(0, N - 1) }, () => g), eps); };
  // sealed stack: infinite parallel sheets, exchange factor eps / (2 - eps), nothing lost sideways
  const sealed = (N, eps) => { const g = [{ esc: 0, self: (1 - eps) / (2 - eps), other: 1 / (2 - eps) }, { esc: 0, self: (1 - eps) / (2 - eps), other: 1 / (2 - eps) }]; return solve(N, Array.from({ length: Math.max(0, N - 1) }, () => g), eps); };
  const M = { trace, hitConic, focalLength, SEG, sag, tripod, TR, wingPoint, HINGE, state, extent, HEXA, F2F, PITCH, hexFT, errors, psf, imageGrid, pistonStats, meanStrehl, fwhm, bounce, gapShares, solve, shield, sealed, PM, SM, TM, FIELD, SB, SUN, ALS, EPS, HW, G0, ARC, ERR };
  (window.LabModels = window.LabModels || {})['space-telescopes'] = M;

  /* ---------------- shared 3D parts ---------------- */
  const mats = (S) => ({
    gold: S.mat('#ffc94f', { metal: 0.92, rough: 0.17, coat: 0.35 }), back: S.mat('#8f959c', { metal: 0.85, rough: 0.42 }), black: S.mat('#24272c', { metal: 0.25, rough: 0.5, coat: 0.25 }),
    steel: S.mat('#b9bfc6', { metal: 0.92, rough: 0.28 }), foil: S.mat('#c9a24a', { metal: 0.9, rough: 0.34 }), silver: S.mat('#f1f3f7', { metal: 0.6, rough: 0.24, coat: 0.35 }), purple: S.mat('#c9b0e4', { metal: 0.55, rough: 0.26, coat: 0.35 }),
    cell: S.mat('#1c2747', { metal: 0.35, rough: 0.2, coat: 0.9 }), white: S.mat('#e9ebee', { rough: 0.45 }),
  });
  // many round rods in one draw call: set(i, a, b, r)
  function rods(S, n, mat, seg = 10) {
    const TH = S.THREE, im = new TH.InstancedMesh(new TH.CylinderGeometry(1, 1, 1, seg), mat, n), M4 = new TH.Matrix4(), Q = new TH.Quaternion(), up = new TH.Vector3(0, 1, 0), A = new TH.Vector3(), B = new TH.Vector3(), C = new TH.Vector3(), Sc = new TH.Vector3();
    im.frustumCulled = false; im.castShadow = true; im.receiveShadow = true;
    im.put = (i, a, b, r) => { A.set(...a); B.set(...b); C.subVectors(B, A); const len = C.length() || 1e-6; Q.setFromUnitVectors(up, C.divideScalar(len)); A.add(B).multiplyScalar(0.5); M4.compose(A, Q, Sc.set(r, len, r)); im.setMatrixAt(i, M4); };
    im.fill = (list, r) => { list.forEach((q, i) => im.put(i, q[0], q[1], q[2] ?? r)); im.count = list.length; im.instanceMatrix.needsUpdate = true; return im; };
    return im;
  }
  // join the plain meshes that sit directly in a rigid group, one mesh per material, so that detail costs few draw calls
  function bake(TH, group, keep = []) {
    const by = new Map();
    for (const m of [...group.children]) if (m.isMesh && !m.isInstancedMesh && !keep.includes(m) && !Array.isArray(m.material)) { const k = m.material; if (!by.has(k)) by.set(k, []); by.get(k).push(m); }
    for (const [mat, list] of by) {
      if (list.length < 2) continue; const P = [], N = [], I = []; let base = 0; const v = new TH.Vector3(), nm = new TH.Matrix3();
      for (const m of list) { m.updateMatrix(); nm.getNormalMatrix(m.matrix); const g = m.geometry, p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrix); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); } if (g.index) for (let i = 0; i < g.index.count; i++) I.push(base + g.index.getX(i)); else for (let i = 0; i < p.count; i++) I.push(base + i); base += p.count; group.remove(m); g.dispose(); }
      const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new TH.Float32BufferAttribute(N, 3)); g.setIndex(I); const q = new TH.Mesh(g, mat); q.castShadow = q.receiveShadow = true; group.add(q);
    }
  }
  // one hexagonal mirror segment in its own frame: normal +x, flat edges at top and bottom, front face dished to radius R
  function hexGeometry(TH, f2f, thick, R, dish = 1) {
    const nr = 5, ns = 6, pos = [], nor = [], idx = [], sd = f2f / Math.sqrt(3), bv = 0.014;
    const rim = (a) => { const k = Math.floor(a), f = a - k, p = [sd * Math.cos(k * PI / 3), sd * Math.sin(k * PI / 3)], q = [sd * Math.cos((k + 1) * PI / 3), sd * Math.sin((k + 1) * PI / 3)]; return [lerp(p[0], q[0], f), lerp(p[1], q[1], f)]; };
    const N = ns * 5, push = (x, y, z, n) => { pos.push(x, y, z); nor.push(...n); return pos.length / 3 - 1; };
    const front = (y, z) => { const x = dish * (y * y + z * z) / (2 * R), m = Math.hypot(1, dish * y / R, dish * z / R); return [x, [1 / m, -dish * y / R / m, -dish * z / R / m]]; };
    const c0 = push(front(0, 0)[0], 0, 0, front(0, 0)[1]); let prev = null;
    for (let r = 1; r <= nr; r++) { const ring = []; for (let i = 0; i < N; i++) { const [y, z] = rim((i / N) * 6).map((v) => v * (r / nr) * (1 - bv / (f2f / 2))), [x, n] = front(y, z); ring.push(push(x, y, z, n)); } for (let i = 0; i < N; i++) { const j = (i + 1) % N; if (!prev) idx.push(c0, ring[i], ring[j]); else idx.push(prev[i], ring[i], ring[j], prev[i], ring[j], prev[j]); } prev = ring; }
    for (let k = 0; k < 6; k++) {
      const m = (k + 0.5) * PI / 3, n = [0, Math.cos(m), Math.sin(m)], bn = [0.7071, n[1] * 0.7071, n[2] * 0.7071], a = rim(k), b = rim(k + 0.99999), s = 1 - bv / (f2f / 2), ex = front(...a)[0];
      const q = [push(ex, a[0] * s, a[1] * s, bn), push(ex, b[0] * s, b[1] * s, bn), push(ex - bv, a[0], a[1], bn), push(ex - bv, b[0], b[1], bn)]; idx.push(q[0], q[2], q[3], q[0], q[3], q[1]);
      const w = [push(ex - bv, a[0], a[1], n), push(ex - bv, b[0], b[1], n), push(-thick, a[0], a[1], n), push(-thick, b[0], b[1], n)]; idx.push(w[0], w[2], w[3], w[0], w[3], w[1]);
      const e = [push(-thick, 0, 0, [-1, 0, 0]), push(-thick, a[0], a[1], [-1, 0, 0]), push(-thick, b[0], b[1], [-1, 0, 0])]; idx.push(e[0], e[2], e[1]);
    }
    const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new TH.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
  }
  const THK = 0.06, FRAME = -0.36;                 // mirror thickness; plane of the frame the actuators stand on
  // six actuator struts under a segment (in the segment's own frame): frame nodes at radius 0.2, mirror pads at radius 0.4
  const HEXAPOD = Array.from({ length: 6 }, (_, k) => { const p = (Math.floor((k + 1) / 2) * 120 + (k % 2 ? -7 : 7)) * DEG, b = (Math.floor(k / 2) * 120 + 60 + (k % 2 ? 9 : -9)) * DEG; return { pad: [-THK, 0.4 * Math.cos(p), 0.4 * Math.sin(p)], foot: [0.2 * Math.cos(b), 0.2 * Math.sin(b)] }; });
  // the segmented primary as three groups (center, two wings); each wing group turns about its hinge
  function buildPrimary(S, parent, MT, o = {}) {
    const TH = S.THREE, geo = hexGeometry(TH, 1.3, THK, PM.R, o.dish ?? 1), groups = {}, M4 = new TH.Matrix4(), Q = new TH.Quaternion(), X = new TH.Vector3(1, 0, 0);
    for (const w of [0, 1, -1]) {
      const g = new TH.Group(), list = SEG.map((s, i) => ({ ...s, i })).filter((s) => s.w === w); parent.add(g); if (w) g.position.set(HINGE.x, w * HINGE.y, 0);
      const inner = new TH.Group(); if (w) inner.position.set(-HINGE.x, -w * HINGE.y, 0); g.add(inner);
      const im = new TH.InstancedMesh(geo, [MT.gold], list.length); im.material = MT.gold; im.castShadow = im.receiveShadow = true; im.frustumCulled = false; inner.add(im);
      const legs = rods(S, list.length * 6, MT.steel, 8), feet = rods(S, list.length * 2, MT.back, 14); inner.add(legs, feet);
      const place = (get) => {
        list.forEach((s, k) => {
          const e = get ? get(s.i) : null, r = Math.hypot(s.y, s.z), x0 = o.flat ? 0 : sag(r), n = new TH.Vector3(1, -(o.flat ? 0 : s.y / PM.R) + (e ? e.ty : 0), -(o.flat ? 0 : s.z / PM.R) + (e ? e.tz : 0)).normalize();
          Q.setFromUnitVectors(X, n); const p = new TH.Vector3(x0 + (e ? e.dx : 0), s.y, s.z); M4.compose(p, Q, new TH.Vector3(1, 1, 1)); im.setMatrixAt(k, M4);
          HEXAPOD.forEach((h, j) => { const a = new TH.Vector3(...h.pad).applyMatrix4(M4), f = [FRAME, s.y + h.foot[0], s.z + h.foot[1]]; legs.put(k * 6 + j, [a.x, a.y, a.z], f, 0.017); });
          const b = new TH.Vector3(-THK - 0.03, 0, 0).applyMatrix4(M4), b2 = new TH.Vector3(-THK, 0, 0).applyMatrix4(M4); feet.put(2 * k, [b.x, b.y, b.z], [b2.x, b2.y, b2.z], 0.42); feet.put(2 * k + 1, [FRAME, s.y, s.z], [FRAME - 0.05, s.y, s.z], 0.24);
        });
        for (const m of [im, legs, feet]) m.instanceMatrix.needsUpdate = true;
      };
      place(o.get); groups[w] = { g, im, list, place };
      // black composite frame behind this part: a triangular lattice through the segment centers
      const nodes = list, F = []; const fx = FRAME - 0.03;
      for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) if (Math.hypot(nodes[i].y - nodes[j].y, nodes[i].z - nodes[j].z) < 1.4) F.push([[fx, nodes[i].y, nodes[i].z], [fx, nodes[j].y, nodes[j].z], 0.055]);
      if (w) { for (const s of list) F.push([[fx, s.y, s.z], [fx, w * 1.92, s.z], 0.04], [[fx, w * 1.92, s.z], [HINGE.x, w * HINGE.y, s.z], 0.035]); F.push([[HINGE.x, w * HINGE.y, -1.92], [HINGE.x, w * HINGE.y, 1.92], 0.04], [[fx, w * 1.92, -1.3265], [fx, w * 1.92, 1.3265], 0.05], [[fx, w * 2.72, -1.3265], [fx, w * 2.72, 1.3265], 0.04]); for (const s of list) F.push([[fx, s.y, s.z], [fx, w * 2.72, s.z], 0.04]); }
      else for (const y of [-1, 1]) for (const z of [-1, 1]) F.push([[fx, y * 1.1488, z * 1.98975], [HINGE.x, y * HINGE.y, z * 1.86], 0.045]);
      if (F.length) inner.add(rods(S, F.length, MT.black, 8).fill(F));
    }
    return groups;
  }
  // sunshield outline (unit scale 1): a long kite-like hexagon with scalloped edges; f in [0, 1] runs round it
  const CORN = [[1, 0.17], [0.03, 1], [-1, 0.17], [-1, -0.17], [0.03, -1], [1, -0.17]];
  function outline(f) {
    f = ((f % 1) + 1) % 1; const W = [0.24, 0.24, 0.02, 0.24, 0.24, 0.02]; let k = 0; while (f > W[k] && k < 5) { f -= W[k]; k++; }
    const t = clamp(f / W[k], 0, 1), a = CORN[k], b = CORN[(k + 1) % 6], d = (k === 2 || k === 5) ? 0.004 : 0.055 * 4 * t * (1 - t), x = lerp(a[0], b[0], t), y = lerp(a[1], b[1], t);
    return [x * (1 - d), y * (1 - d)];
  }
  const outArea = (() => { let a = 0; const n = 2000; for (let i = 0; i < n; i++) { const p = outline(i / n), q = outline((i + 1) / n); a += (p[0] * q[1] - p[1] * q[0]) / 2; } return Math.abs(a) * SH.hx * SH.hy; })();
  M.sheetArea = outArea; M.outline = outline;

  /* the whole telescope: bus, pallets, booms, five sheets, tower, mirrors, tripod, instruments; set(s) poses it */
  function buildTelescope(S) {
    const TH = S.THREE, MT = mats(S), root = new TH.Group(), tel = new TH.Group(); root.add(tel); S.add(root);
    const mesh = (g, m, p, par = root) => { const q = new TH.Mesh(g, m); if (p) q.position.set(...p); q.castShadow = q.receiveShadow = true; par.add(q); return q; };
    const box = (s, m, p, par) => mesh(new TH.BoxGeometry(...s), m, p, par);
    const cyl = (r, h, m, p, par, seg = 40, r2 = r) => { const g = new TH.CylinderGeometry(r2, r, h, seg); g.rotateX(PI / 2); return mesh(g, m, p, par); };
    // spacecraft bus under the shield: octagonal body, thrusters, solar array on an accordion, dish antenna
    const oct = new TH.CylinderGeometry(1.5, 1.5, 0.95, 8); oct.rotateX(PI / 2); oct.rotateZ(PI / 8); mesh(oct, MT.silver, [-0.35, 0, -6.35]);
    for (let k = 0; k < 8; k++) { const a = k * PI / 4; const pn = box([0.03, 0.82, 0.62], k % 2 ? MT.white : MT.foil, [-0.35 + 1.4 * Math.cos(a), 1.4 * Math.sin(a), -6.35]); pn.rotation.z = a; }
    cyl(0.62, 0.22, MT.steel, [-0.35, 0, -6.93], root, 48, 0.78);
    const panels = Array.from({ length: 5 }, () => { const g = new TH.Group(); root.add(g); const p = box([1.14, 2.1, 0.035], MT.cell, [-0.57, 0, 0], g); void p; for (const y of [-1.05, 0, 1.05]) box([1.14, 0.03, 0.05], MT.steel, [-0.57, y, 0], g); for (let c = 1; c < 6; c++) box([0.012, 2.08, 0.042], MT.steel, [-0.19 * c, 0, 0], g); return g; });
    const dish = new TH.Group(); dish.position.set(0.75, -0.95, -7.05); root.add(dish); { const g = new TH.SphereGeometry(0.42, 32, 12, 0, TAU, 0, 0.75); g.rotateX(-PI / 2); const m = mesh(g, MT.white, [0, 0, 0.33], dish); m.material.side = TH.DoubleSide; } root.add(rods(S, 1, MT.steel).fill([[[0.6, -0.75, -6.8], [0.75, -0.95, -7.08], 0.035]]));
    // pallets that carry the folded sheets; each turns about a hinge on the bus deck
    box([PAL.xf - PAL.xa + 0.1, 1.7, 0.1], MT.black, [(PAL.xf + PAL.xa) / 2, 0, PAL.z - 0.2]);
    const pallet = (x, sg) => { const g = new TH.Group(); g.position.set(x, 0, PAL.z); root.add(g); const a = sg; box([PAL.len, PAL.w, 0.05], MT.foil, [a * PAL.len / 2, 0, -0.09], g); for (const y of [-1, 1]) box([PAL.len, 0.06, 0.2], MT.steel, [a * PAL.len / 2, y * (PAL.w / 2 - 0.03), -0.06], g); for (let k = 0; k <= 8; k++) box([0.05, PAL.w - 0.12, 0.13], MT.steel, [a * (0.05 + (PAL.len - 0.1) * k / 8), 0, -0.05], g); const bars = rods(S, 5, MT.steel, 10); g.add(bars); return { g, bars, sg }; };
    const fore = pallet(PAL.xf, 1), aft = pallet(PAL.xa, -1);
    // telescoping side booms, five tubes each
    const booms = [1, -1].map(() => { const t = [0.13, 0.112, 0.094, 0.076, 0.058].map((r, i) => { const g = new TH.CylinderGeometry(r, r, 1.42, 20); return mesh(g, i % 2 ? MT.steel : MT.white, [0.3, 0, -5.64]); }); const b = rods(S, 1, MT.steel, 8); root.add(b); return { t, b }; });
    // the five sheets
    const NU = 14, NV = 120, sheets = Array.from({ length: 5 }, (_, i) => { const m = S.surface(() => [0, 0, 0], { u: [0, 1], v: [0, 1], nu: NU, nv: NV, add: false }); m.material = i === 0 ? MT.purple : MT.silver; MT.silver.side = MT.purple.side = TH.DoubleSide; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; root.add(m); return m; });
    // tower: two telescoping tubes
    cyl(0.4, 0.9, MT.black, [-0.62, 0, -5.45]); const mast = cyl(0.32, 1.9, MT.steel, [-0.62, 0, 0]);
    // telescope: primary, box frame behind it, instruments, optics nose, tripod
    const prim = buildPrimary(S, tel, MT);
    const bx = [], Y = 1.12, X1 = -0.47, X2 = -0.98, Z = [-2.7, -1.35, 0, 1.35, 2.7];
    for (const y of [-Y, Y]) { bx.push([[X1, y, -2.7], [X1, y, 2.7], 0.06], [[X2, y, -2.7], [X2, y, 2.7], 0.06]); Z.forEach((z, i) => { bx.push([[X1, y, z], [X2, y, z], 0.045]); if (i) bx.push([[X1, y, Z[i - 1]], [X2, y, z], 0.035]); }); }
    Z.forEach((z) => { if (Math.abs(z) > 1.2) { bx.push([[X1, -Y, z], [X1, Y, z], 0.05], [[X2, -Y, z], [X2, Y, z], 0.05]); } });
    bx.push([[X2, -Y, -2.7], [X2, Y, -1.35], 0.035], [[X2, -Y, 2.7], [X2, Y, 1.35], 0.035]);
    for (const y of [-Y, Y]) for (const x of [X1, X2]) bx.push([[x, y, -2.7], [-0.62 + (x - X2 > 0.1 ? 0.22 : -0.22), y * 0.2, -3.62], 0.05]);
    for (const s of SEG) if (s.w === 0 && Math.abs(s.z) < 2.7) bx.push([[FRAME - 0.03, s.y, s.z], [X1, clamp(s.y, -Y, Y), s.z], 0.04]);
    tel.add(rods(S, bx.length, MT.black, 8).fill(bx)); cyl(0.36, 0.1, MT.steel, [-0.62, 0, -3.66], tel);
    // instrument box, open on the -y side so that the light can be seen reaching the detectors
    const I0 = -2.2, I1 = -1.05, IY = 0.93, IZ = 1.05; box([0.04, 2 * IY, 2 * IZ], MT.foil, [I0, 0, 0], tel); box([I1 - I0, 0.04, 2 * IZ], MT.foil, [(I0 + I1) / 2, IY, 0], tel); for (const z of [-IZ, IZ]) box([I1 - I0, 2 * IY, 0.04], MT.foil, [(I0 + I1) / 2, 0, z], tel);
    box([0.16, 0.5, 0.42], MT.black, [XF - 0.09, 0, -0.302], tel); box([0.012, 0.34, 0.3], MT.cell, [XF - 0.004, 0, -0.302], tel);
    { const fr = []; for (const y of [-IY]) for (const z of [-IZ, IZ]) fr.push([[I0, y, z], [I1, y, z], 0.035]); for (const x of [I0, I1]) fr.push([[x, -IY, -IZ], [x, -IY, IZ], 0.035]); for (const z of [-0.85, 0.85]) for (const y of [-0.8, 0.8]) fr.push([[I1, y, z], [X2, y * 1.4, z * 1.59], 0.03]); tel.add(rods(S, fr.length, MT.steel, 8).fill(fr)); }
    // optics nose through the central hole: third mirror at the back, flat fourth mirror near the front; its near side is cut away
    const nose = new TH.Group(); tel.add(nose); { const x0 = -0.88, x1 = 1.42, h0 = 0.42, h1 = 0.3, w0 = 0.42, w1 = 0.27, P = (x, y, z) => [x, y, z], q = [[P(x0, -w0, h0), P(x0, w0, h0), P(x1, w1, h1), P(x1, -w1, h1)], [P(x0, -w0, -h0), P(x1, -w1, -h1), P(x1, w1, -h1), P(x0, w0, -h0)], [P(x0, w0, h0), P(x0, w0, -h0), P(x1, w1, -h1), P(x1, w1, h1)]];
      const pos = [], id = []; q.forEach((f, i) => { f.forEach((v) => pos.push(...v)); id.push(4 * i, 4 * i + 1, 4 * i + 2, 4 * i, 4 * i + 2, 4 * i + 3); }); const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setIndex(id); g.computeVertexNormals(); const nm = MT.black.clone(); nm.side = TH.DoubleSide; mesh(g, nm, null, nose);
      const e = []; for (const z of [1, -1]) e.push([[x0, -w0, z * h0], [x1, -w1, z * h1], 0.02]); e.push([[x0, -w0, -h0], [x0, -w0, h0], 0.02], [[x1, -w1, -h1], [x1, -w1, h1], 0.02], [[x1, w1, -h1], [x1, w1, h1], 0.02], [[x1, -w1, -h1], [x1, w1, -h1], 0.02], [[x1, -w1, h1], [x1, w1, h1], 0.02], [[x1, -w1, 0.02], [x1, w1, 0.02], 0.014]); nose.add(rods(S, e.length, MT.black, 8).fill(e)); }
    // a black collar closes the central hole round the nose, and radiator panels sit on the instrument box
    { const sh = new TH.Shape(Array.from({ length: 6 }, (_, k) => new TH.Vector2(0.75 * Math.cos(k * PI / 3), 0.75 * Math.sin(k * PI / 3)))), h = new TH.Path([[-0.4, -0.4], [-0.4, 0.4], [0.4, 0.4], [0.4, -0.4]].map((p) => new TH.Vector2(...p))); sh.holes.push(h); const g = new TH.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: false }); g.applyMatrix4(new TH.Matrix4().makeBasis(new TH.Vector3(0, 1, 0), new TH.Vector3(0, 0, 1), new TH.Vector3(1, 0, 0))); mesh(g, MT.black, [-0.12, 0, 0], tel);
      for (const z of [-0.5, 0.5]) { box([0.95, 0.03, 0.86], MT.white, [(I0 + I1) / 2, IY + 0.035, z], tel); box([0.03, 1.66, 0.86], MT.white, [I0 - 0.035, 0, z], tel); } box([0.95, 1.6, 0.03], MT.white, [(I0 + I1) / 2, 0, IZ + 0.035], tel); }
    const disc = (r, ry, mat, R, sg) => { const g = new TH.CircleGeometry(1, 48), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getX(i) * r, z = p.getY(i) * ry; p.setXYZ(i, sg * (y * y + z * z) / (2 * R), y, z); } g.computeVertexNormals(); return new TH.Mesh(g, mat); };
    const gd = MT.gold.clone(); gd.side = TH.DoubleSide;
    { const t = disc(0.364, 0.258, gd, TM.R, 1); t.position.set(TM.x0 + 0.005, 0, 0.18); nose.add(t); const b = new TH.CylinderGeometry(1, 1, 0.05, 40); b.rotateZ(PI / 2); b.scale(1, 0.364, 0.258); mesh(b, MT.back, [TM.x0 - 0.03, 0, 0.18], nose); const f = disc(0.09, 0.09, gd, 1e6, 1); f.position.set(FM.x0 - 0.003, 0, 0); nose.add(f); const fb = new TH.CylinderGeometry(0.095, 0.095, 0.07, 32); fb.rotateZ(PI / 2); mesh(fb, MT.back, [FM.x0 + 0.036, 0, 0], nose); nose.add(rods(S, 2, MT.back).fill([[[FM.x0 + 0.04, 0, -0.08], [FM.x0 + 0.04, 0, -0.31], 0.02], [[FM.x0 + 0.04, 0.08, 0], [FM.x0 + 0.04, 0.31, 0], 0.02]])); }
    const sm = new TH.Group(); tel.add(sm); { const f = disc(0.369, 0.369, gd, SM.R, 1); f.position.set(-0.251, 0, 0); sm.add(f); const g = new TH.CylinderGeometry(0.375, 0.375, 0.1, 48); g.rotateZ(PI / 2); mesh(g, MT.back, [-0.17, 0, 0], sm); const h = new TH.CylinderGeometry(0.3, 0.2, 0.26, 32); h.rotateZ(PI / 2); mesh(h, MT.black, [0.01, 0, 0], sm); sm.add(rods(S, 4, MT.black).fill([[[0, 0, 0.1], [TR.att[0], 0, TR.att[1]], 0.05], [[0.04, 0, 0.1], [TR.att[0] - 0.02, 0, TR.att[1] - 0.25], 0.03], [[0, -0.3, -0.3], [0, 0, -0.05], 0.05], [[0, 0.3, -0.3], [0, 0, -0.05], 0.05]])); }
    const struts = rods(S, 4, MT.black, 16), joints = new TH.InstancedMesh(new TH.SphereGeometry(0.095, 20, 14), MT.steel, 6); joints.frustumCulled = false; tel.add(struts, joints);
    tel.add(rods(S, 8, MT.black, 10).fill([[[-0.39, 0, 1.99], [-0.25, 0, TR.U[1]], 0.055], [[-0.47, -1.12, 2.7], [-0.25, 0, TR.U[1]], 0.045], [[-0.47, 1.12, 2.7], [-0.25, 0, TR.U[1]], 0.045], [[-0.27, 0, TR.U[1]], [TR.U[0], 0, TR.U[1]], 0.06], ...[-1, 1].flatMap((y) => [[[-0.45, y * 1.1, -2.66], [-0.25, y * TR.yb, TR.P[1]], 0.06], [[-0.27, y * TR.yb, TR.P[1]], [TR.P[0], y * TR.yb, TR.P[1]], 0.06]])]));
    bake(TH, root, [mast, ...booms.flatMap((b) => b.t), ...sheets]); for (const g of [tel, nose, sm, fore.g, aft.g, ...panels]) bake(TH, g);
    const M4 = new TH.Matrix4(), api = { root, tel, prim, MT, sm };
    api.set = (s) => {
      const q = state(s); api.q = q;
      const dz = -TOWER * (1 - q.tower); tel.position.z = dz; const top = -3.7 + dz, bot = -5.35; mast.position.z = top - 0.95; void bot;
      // solar array: an accordion of five panels, opened soon after launch
      { const al = lerp(86, 6, ease(clamp(s, 0, 1) * 3)) * DEG; let x = -1.72, z = -6.3; panels.forEach((g, i) => { const a = i % 2 ? al : -al; g.position.set(x, 0, z); g.rotation.y = a; x -= 1.14 * Math.cos(a); z += 1.14 * Math.sin(a) + 0; }); }
      for (const [p, o] of [[fore, q.fore], [aft, q.aft]]) { p.g.rotation.y = -p.sg * (1 - o) * PI / 2; const e = o * (SH.hx - (p.sg > 0 ? PAL.xf : -PAL.xa) - PAL.len), a = p.sg; const X = a * (PAL.len + e), Yb = lerp(0.6, SH.hy * 0.17, o), zt = 0.06 + 1.1 * q.tens[4]; p.bars.fill([[[a * (PAL.len - 1.2), -0.6, 0.02], [X, -Yb, 0.04], 0.035], [[a * (PAL.len - 1.2), 0.6, 0.02], [X, Yb, 0.04], 0.035], [[X, -Yb, 0.04], [X, Yb, 0.04], 0.03], [[X, -Yb, 0.04], [X, -Yb, 0.04 + zt], 0.025], [[X, Yb, 0.04], [X, Yb, 0.04 + zt], 0.025]]); }
      booms.forEach(({ t, b }, k) => { const sg = k ? -1 : 1, o = k ? q.star : q.port; t.forEach((c, i) => { c.position.y = sg * (0.9 + i * lerp(0.02, 1.36, o)); }); const tip = sg * (0.9 + 4 * lerp(0.02, 1.36, o) + 0.72); b.fill([[[0.3, tip, -5.68], [0.3, tip, lerp(-5.45, -4.45, Math.max(0, o - 1 + q.tens[4]))], 0.04]]); });
      const any = Math.max(q.port, q.star);
      sheets.forEach((m, i) => {
        m.visible = s > 1.98; const k = q.tens[i], shr = 1 - 0.018 * i, off = i - 2;
        m.update((u, v) => {
          const p = outline(v), r = lerp(0.06, 1, u), ph = Math.atan2(p[1] * SH.hy, p[0] * SH.hx + 0.62), wy = p[1] >= 0 ? q.port : q.star, xi = -0.62 + 0.47 * Math.cos(ph), yi = 0.47 * Math.sin(ph);
          const ax = lerp(xi, p[0] * SH.hx * shr, u), y0 = lerp(yi, p[1] * SH.hy * shr, u), ay = yi + (y0 - yi) * lerp(0.05, 1, wy), loose = 1 - k;
          const w = 0.05 * Math.sin(ax * 5.1) * Math.cos(ay * 3.3) + 0.035 * Math.sin(ax * 2.3 - ay * 4.7), pleat = (1 - wy) * 0.09 * Math.sin(y0 * 9);
          const sep = lerp(0.03, G0 + 0.21 * r, k), z = SH.z + off * sep + loose * (0.55 * w * r - 0.22 * r * r * (1 - Math.abs(ay) / 12)) + pleat * r;
          return [ax, ay, z];
        });
      });
      void any;
      for (const w of [1, -1]) prim[w].g.rotation.z = w * HINGE.fold * (1 - (w > 0 ? q.wp : q.ws));
      const t = tripod(q.sm); api.t = t; sm.position.set(t.hub[0], 0, t.hub[1]); sm.rotation.y = -t.be;
      const lo = t.lower; struts.fill([[[TR.P[0], -TR.yb, TR.P[1]], [lo[0], -0.3, lo[1]], 0.052], [[TR.P[0], TR.yb, TR.P[1]], [lo[0], 0.3, lo[1]], 0.052], [[TR.U[0], 0, TR.U[1]], [t.knee[0], 0, t.knee[1]], 0.052], [[t.knee[0], 0, t.knee[1]], [t.tip[0], 0, t.tip[1]], 0.045]]);
      [[TR.P[0], -TR.yb, TR.P[1]], [TR.P[0], TR.yb, TR.P[1]], [TR.U[0], 0, TR.U[1]], [t.knee[0], 0, t.knee[1]], [t.tip[0], 0, t.tip[1]], [t.tip[0], 0, t.tip[1]]].forEach((p, i) => { M4.makeTranslation(...p); joints.setMatrixAt(i, M4); }); joints.instanceMatrix.needsUpdate = true;
      S.invalidate();
    };
    return api;
  }

  /* ================= 1. unfolding the telescope (3D) ================= */
  const NAME = () => [T('sunshield pallets swing down', 'サンシールドの台を下ろす'), T('tower rises', '塔が伸びる'), T('side booms pull out the sheets', '横のブームが膜を引き出す'), T('five sheets are tightened', '5 枚の膜を張る'), T('secondary mirror swings out', '副鏡が前へ出る'), T('first mirror wing swings out', '1 枚目の主鏡の翼が開く'), T('second mirror wing swings out', '2 枚目の主鏡の翼が開く')];
  const DAY = [3, 4, 6, 8, 10, 12, 13];
  // sample rays: three in every segment
  const RAYS = SEG.flatMap((g, i) => [[0.2, 0.32], [-0.36, -0.02], [0.18, -0.34]].map(([a, b]) => ({ i, w: g.w, t: trace(g.y + a, g.z + b) })));
  const atLen = (r, len) => { let k = 0; while (k < r.seg.length - 1 && len > r.seg[k]) { len -= r.seg[k]; k++; } const a = r.pts[k], b = r.pts[k + 1], f = clamp(len / r.seg[k], 0, 1); return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)]; };
  const planOutline = (s) => {                      // everything seen from the nose of the rocket, as closed polygons and lines in (x, y)
    const q = state(s), P = [], px = (o) => Math.cos((1 - o) * PI / 2);
    if (s > 2) P.push({ k: 'shield', pts: L.seq(121, (i) => { const [a, b] = outline(i / 120), y = b * SH.hy; return [a * SH.hx, Math.sign(y) * (Math.min(Math.abs(y), 0.7) + Math.max(0, Math.abs(y) - 0.7) * lerp(0.04, 1, y > 0 ? q.port : q.star))]; }) });
    for (const [x, sg, o] of [[PAL.xf, 1, q.fore], [PAL.xa, -1, q.aft]]) { const l = Math.max(0.2, PAL.len * px(o)); P.push({ k: 'pallet', pts: [[x, -PAL.w / 2], [x + sg * l, -PAL.w / 2], [x + sg * l, PAL.w / 2], [x, PAL.w / 2]] }); }
    const face = (y0, y1, w, o) => { const n = 12, f = L.seq(n + 1, (i) => { const y = lerp(y0, y1, i / n); return w ? wingPoint(sag(Math.abs(y)), y, w, o) : [sag(Math.abs(y)), y]; }), b = L.seq(n + 1, (i) => { const y = lerp(y1, y0, i / n); return w ? wingPoint(-0.42, y, w, o) : [-0.42, y]; }); return [...f, ...b]; };
    P.push({ k: 'mirror', pts: face(-1.7, 1.7, 0) }, { k: 'mirror', pts: face(1.75, 3.06, 1, q.wp) }, { k: 'mirror', pts: face(-1.75, -3.06, -1, q.ws) });
    const t = tripod(q.sm), sm = [t.at([-0.25, 0.37]), t.at([-0.25, -0.37])].map((p) => p[0]); P.push({ k: 'sm', pts: [[Math.min(...sm) - 0.03, -0.37], [Math.max(...sm) + 0.03, -0.37], [Math.max(...sm) + 0.03, 0.37], [Math.min(...sm) - 0.03, 0.37]] });
    P.push({ k: 'strut', line: [[TR.P[0], -TR.yb], [t.lower[0], -0.3]] }, { k: 'strut', line: [[TR.P[0], TR.yb], [t.lower[0], 0.3]] }, { k: 'strut', line: [[TR.U[0], 0], [t.knee[0], 0], [t.tip[0], 0]] });
    return P;
  };
  M.planOutline = planOutline; M.RAYS = RAYS;
  function drawPlan(host, s) {
    const z = ease(s), x0 = lerp(-0.37, 0, z), hw = lerp(3.4, 11.4, z), hh = lerp(2.75, 7.7, z), f = L.fig(host, { x: [x0 - hw, x0 + hw], y: [-hh, hh], equal: true, maxH: 330, xlabel: T('along the line of sight (m)', '視線の方向（m）'), ylabel: T('across (m)', '横方向（m）') });
    const col = { shield: ['c3', 0.2], pallet: ['muted', 0.35], mirror: ['hl', 0.75], sm: ['hl', 0.9] };
    f.circle(-0.37, 0, 2.285, { c: 'c2', w: 2.2, dash: '6 4', fill: 'c2', fo: 0.06 });
    for (const p of planOutline(s)) { if (p.line) f.line(p.line, { c: 'ink', w: 1.6 }); else f.poly(p.pts, { c: p.k === 'mirror' || p.k === 'sm' ? 'ink' : col[p.k][0], w: 1, fill: col[p.k][0], fo: col[p.k][1] }); }
    f.text(-0.37, 2.285, T('rocket fairing, 4.57 m', 'ロケットの収納部、4.57 m'), { small: true, dy: -7, c: 'c2' });
  }
  function drawPath(host, on) {
    const f = L.fig(host, { x: [-3, 9.4], y: [-3.7, 3.9], equal: true, axes: false, grid: false, maxH: 330 });
    const pr = (sg) => L.sample(0.72, 3.3, 24, (r) => [sag(r), sg * r]);
    f.line(pr(1), { c: 'hl', w: 4 }); f.line(pr(-1), { c: 'hl', w: 4 });
    f.line(L.sample(-0.369, 0.369, 12, (r) => [SM.x0 + r * r / (2 * SM.R), r]), { c: 'hl', w: 4 }); f.line(L.sample(-0.08, 0.44, 12, (r) => [TM.x0 + r * r / (2 * TM.R), r]), { c: 'hl', w: 4 }); f.seg([FM.x0, -0.09], [FM.x0, 0.085], { c: 'hl', w: 4 });
    f.rect(XF - 0.12, -0.55, 0.12, 0.5, { c: 'c1', fill: 'c1', fo: 0.7 });
    for (const h of [3.05, 2.1, 1.2, -1.2, -2.1, -3.05]) { const t = trace(0, h); f.line(t.pts.map((p) => [Math.min(p[0], 9.4), p[2]]), { c: on ? 'c2' : 'muted', w: on ? 1.5 : 1, op: on ? 0.85 : 0.35 }); }
    f.text(0.55, 3.45, T('1: primary', '1：主鏡'), { small: true, anchor: 'start' }); f.text(SM.x0 + 0.1, 0.62, T('2: secondary', '2：副鏡'), { small: true, dy: -4 }); f.text(TM.x0 - 0.05, 0.75, '3', { small: true }); f.text(FM.x0 + 0.05, 0.42, '4', { small: true }); f.text(XF - 0.05, -0.95, T('camera', 'カメラ'), { small: true });
  }
  D['st-unfold'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, s = v.s, ph = ctx.host.clientWidth < 560;
      if (!st.frame || !st.frame.isConnected) {
        st.anim?.stop(); ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host);
        st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); st.bar = L.h('div', '', st.frame);
        const row = L.h('div', 'lab-row', st.frame); st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap2 = L.h('p', 'lab-cap', st.c1); st.g2 = L.h('div', '', st.c1); st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
        st.v = { ...v }; st.anim = L.animator(st.bar, (dt, t, lab) => {
          if (dt > 0) { let q = Number(st.v.s) + dt * 0.42; if (st.rewind) { q = 0; st.rewind = false; } st.acc = (st.acc ?? st.v.s) + 0; st.v = { ...st.v, s: q }; st.pose?.(Math.min(q, STEPS)); if (Math.abs(q - st.drawn) > 0.06 || q >= STEPS) ctx.set('s', Math.min(q, STEPS)); if (q >= STEPS) { st.rewind = true; return false; } }
          lab.textContent = T(`mission day ${DAY[clamp(Math.floor(st.v?.s ?? 0), 0, 6)]}`, `打ち上げから ${DAY[clamp(Math.floor(st.v?.s ?? 0), 0, 6)]} 日目`); return true;
        }, { autoplay: false, playLabel: T('Unfold', '展開する') });
        st.v = v; if (v.s >= STEPS) st.rewind = true;
      }
      if (!(st.anim && Math.abs((st.v?.s ?? 0) - s) < 0.02)) { st.rewind = s >= STEPS; } st.v = { ...v }; st.drawn = s;
      const E = extent(s), k = clamp(Math.floor(s), 0, 6), ready = s > 4.999, light = Math.round(v.light) === 1 && ready;
      L.setText(st.cap1, T(tx`A telescope with the proportions of the James Webb, true to scale. Drag the gold point: it sits on whatever is moving, and pulls it open. Once the secondary mirror is out, starlight (moving dots) follows the traced path: primary, secondary, then through the hole to a third and a fourth mirror and back to the camera. The near sides of the instrument box and of the black nose are left off so that you can see in.`, tx`ジェイムズ・ウェッブ宇宙望遠鏡の寸法に合わせた望遠鏡で、縮尺は正確です。金色の点は、いま動いている部分に付いています。ドラッグすると開きます。副鏡が前に出ると、星の光（動く点）が光線追跡した道をたどります。主鏡、副鏡、中央の穴を通って第 3 の鏡と第 4 の鏡、そしてカメラです。中が見えるように、観測装置の箱と黒い鼻の手前の面は外してあります。`));
      if (!st.v3.querySelector('.lab3d') && st.__flat) L.setText(st.cap1, T(tx`A telescope with the proportions of the James Webb, seen from the side at the chosen step.`, tx`ジェイムズ・ウェッブ宇宙望遠鏡の寸法に合わせた望遠鏡を、選んだ段階で横から見た図です。`));
      L.setText(st.cap2, T(tx`Seen from the nose of the rocket. The dashed circle is the room inside the fairing. Everything starts inside it, and the finished telescope is nearly five times as long as the circle is wide.`, tx`ロケットの先端から見た図です。破線の円は収納部の内側の広さです。すべてはこの中から始まり、完成した望遠鏡の長さは円の直径の 5 倍近くになります。`));
      L.setText(st.cap3, T(tx`The path of the light, traced through the real prescription. The star is \(0.13^\circ\) off the axis, so that the light returning from mirror 4 slips past mirror 3.`, tx`実際の光学設計で追跡した光の道です。星は軸から \(0.13^\circ\) ずれています。そのため、4 番目の鏡から戻る光が 3 番目の鏡の横をすり抜けます。`));
      st.g2.replaceChildren(); st.g3.replaceChildren(); drawPlan(st.g2, s); drawPath(st.g3, light);
      const wEff = E.open === 18 ? 6.13 : E.open === 12 ? 3.83 : 5.0;
      ctx.readout([
        { k: T('step', '段階'), v: s >= STEPS ? T('fully open', '展開完了') : s <= 0 ? T('folded for launch', '打ち上げ時の折りたたみ') : NAME()[k], tone: 'key' },
        { k: T('day of the flight', '打ち上げからの日数'), v: s <= 0 ? '0' : String(DAY[k]) },
        { k: T('length and width', '長さと幅'), v: tx`\(${fmt(E.length, 1)}\times${fmt(E.width, 1)}\ \mathrm{m}\)` },
        { k: T('mirror segments in place', '所定の位置にある鏡'), v: tx`\(${ready ? E.open : 0}\ /\ 18\)` },
        { k: T('mirror area', '鏡の面積'), v: tx`\(${fmt(ready ? E.area : 0, 1)}\ \mathrm{m^2}\)` },
        { k: T(tx`blur across, \(\lambda/D\) at \(2\ \mu\mathrm{m}\)`, tx`横方向のぼけ \(\lambda/D\)（\(2\ \mu\mathrm{m}\)）`), v: ready ? tx`\(${fmt(2e-6 / wEff / ARC, 3)}''\)` : T('no image yet', 'まだ像はない') },
      ], !ready ? T('Nothing can be seen yet: without the secondary mirror the gathered light never turns back toward the camera.', 'まだ何も見えません。副鏡がなければ、集めた光がカメラの方へ折り返さないからです。')
        : E.open < 18 ? T('The center twelve segments already work as a telescope. The wings add half as much area again and make the image sharper from side to side.', '中央の 12 枚だけでも、すでに望遠鏡として働きます。翼が加わると面積は 1.5 倍になり、横方向の像が鋭くなります。')
          : T('All the dots left on one flat wavefront, and all of them reach the camera together: every route through the four mirrors has the same length. That is what focus means.', 'すべての点は 1 枚の平らな波面から同時に出発し、同時にカメラに着きます。4 枚の鏡を通るどの道も同じ長さなのです。これが「焦点が合う」ということです。'));
      L.view3d(ctx, v, {
        host: st.v3, aspect: ph ? 0.95 : 0.62, maxH: 600, camera: [24, -23, 11], target: [0.5, 0, -1.7], fov: ph ? 37 : 24.5, envIntensity: 0.92, keyIntensity: 1.4, maxDistance: 60,
        label: T('3D model of a folding space telescope. Drag to rotate; drag the gold point to unfold it.', '折りたたみ式の宇宙望遠鏡の 3D 模型。ドラッグで回転、金色の点をドラッグすると展開します。'),
        init(S) {
          S.backdrop(); st.tm = buildTelescope(S);
          st.rays = S.lines([], { c: 'c2', w: 1.6, opacity: S.dark ? 0.55 : 0.6 }); st.tm.tel.add(st.rays);
          const NF = 7, n = RAYS.length * NF, SP = RAYS[0].t.len + 1.5; st.dots = S.points(L.seq(n, () => [0, 0, 0]), { c: S.dark ? '#ffd27a' : '#e8590c', r: 0.055, glow: 1.1, coat: 0 }); st.dots.castShadow = false; st.tm.tel.add(st.dots);
          const Z0 = [0, 0, 0]; st.run = (t) => { const P = [], R = []; const q = st.tm.q; for (let f = 0; f < NF; f++) for (const r of RAYS) { const ok = st.light && (r.w === 0 || (r.w > 0 ? q.wp : q.ws) > 0.999), l = ((t + f / NF) % 1) * SP; P.push(ok ? atLen(r.t, Math.min(l, r.t.len)) : Z0); R.push(ok && l < r.t.len ? 0.042 : 0.0001); } st.dots.update(P, undefined, R); };
          // the gold handle rides on the moving part; its path is sampled for each step
          const grip = (x) => { const k2 = clamp(Math.floor(x - 1e-9), 0, 6), q = state(x), dz = -TOWER * (1 - q.tower), a = (o) => (1 - o) * PI / 2;
            if (k2 === 0) return x < 0.5 ? [PAL.xf + PAL.len * Math.cos(a(q.fore)) + 0.1, 0, PAL.z + PAL.len * Math.sin(a(q.fore)) + 0.1] : [PAL.xa - PAL.len * Math.cos(a(q.aft)) - 0.1, 0, PAL.z + PAL.len * Math.sin(a(q.aft)) + 0.1];
            if (k2 === 1) return [0.45, 0, 3.55 + dz]; if (k2 === 2) return x < 2.5 ? [0.3, 1.72 + 5.44 * q.port, -5.2] : [0.3, -1.72 - 5.44 * q.star, -5.2];
            if (k2 === 3) return [0.3, -7.05, -5.35 + 1.0 * (x - 3)]; if (k2 === 4) { const t = tripod(q.sm); return [t.hub[0] + 0.25, 0, t.hub[1]]; }
            const w = k2 === 5 ? 1 : -1, o = w > 0 ? q.wp : q.ws, p = wingPoint(sag(3.06) + 0.1, w * 3.0, w, o); return [p[0], p[1], 0]; };
          M.grip = grip; st.grip = grip;
          st.h = S.handle(grip(st.v.s), { r: 0.24, facing: true, onDrag: (p) => {
            const cam = S.camera, pr = (q) => { const c = new S.THREE.Vector3(...q).project(cam); return [c.x * (cam.aspect || 1.6), c.y]; }, m = pr([p.x, p.y, p.z]); let best = st.v.s, bd = Infinity; const x0 = st.v.s, lo = Math.max(0, Math.min(x0 - 0.35, Math.floor(x0 + 1e-6) - 0.02)), hi = Math.min(STEPS, Math.max(x0 + 0.35, Math.ceil(x0 - 1e-6) + 0.02));
            for (let i = 0; i <= 120; i++) { const x = lerp(lo, hi, i / 120), c = pr(grip(x)), d = Math.hypot(c[0] - m[0], c[1] - m[1]) + 0.02 * Math.abs(x - x0); if (d < bd) { bd = d; best = x; } }
            ctx.set('s', best); return grip(st.v.s);
          } });
          const lab = (t, p, to, par) => { const l = S.label(t, p, { small: true, align: 'middle', to }); l.base = [p, to, par]; return l; };
          st.labs = [lab(T('primary mirror', '主鏡'), [0.4, 0.6, 5.1], [0.35, 0.6, 3.1], 1), lab(T('secondary mirror', '副鏡'), [8.3, 0, 2.0], [7.3, 0, 0.36], 2), lab(T('sunshield', 'サンシールド'), [-7.6, -3.2, -3.1], [-6.6, -2.4, -4.6], 3), lab(T('camera', 'カメラ'), [-4.4, -0.9, 1.9], [XF, -0.2, -0.2], 4), lab(T('spacecraft body', '衛星本体'), [0.6, -3.4, -8.4], [0, -1.4, -6.4], 5)];
          st.pose = (x) => { st.tm.set(x); const q = st.tm.q, dz = -TOWER * (1 - q.tower), t = st.tm.t; st.h.at(grip(x));
            st.labs[0].set([0.4, 0.6, 5.1 + dz]).point([0.35, 0.6, 3.1 + dz]); st.labs[1].set([t.hub[0] + 0.9, 0, t.hub[1] + 1.7 + dz]).point([t.at([-0.2, 0.37])[0], 0, t.at([-0.2, 0.37])[1] + dz]); st.labs[2].show(x > 2.9); st.labs[4].show(x < 2.2); st.labs[3].show(x > 4.9).set([-4.4, -0.9, 1.9 + dz]).point([XF, -0.25, -0.2 + dz]);
            st.light = st.want && x > 4.999; const segs = []; if (st.light) for (const [j, r] of RAYS.entries()) if (j % 3 === 0 && (r.w === 0 || (r.w > 0 ? q.wp : q.ws) > 0.999)) for (let i = 0; i < 5; i++) segs.push([r.t.pts[i], r.t.pts[i + 1]]); st.rays.update(segs); st.run(st.tt ?? 0.32); };
          S.animate((dt) => { if (S.reduced() || !st.light) return false; st.tt = ((st.tt ?? 0.32) + Math.min(dt, 0.05) * 0.07) % 1; st.run(st.tt); return true; });
        },
        update(S) { st.want = Math.round(st.v.light) === 1; st.pose(st.v.s); if (st.light && !S.reduced()) S.animate(S.tick); },
        fallback() {
          st.__flat = true; st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-11.2, 11.2], y: [-7.6, 5.2], equal: true, axes: false, grid: false, maxH: 420 }), q = state(s), dz = -TOWER * (1 - q.tower), t = tripod(q.sm);
          f.rect(-1.85, -6.85, 3, 0.95, { c: 'muted', fill: 'muted', fo: 0.4 }); f.rect(-1.0, -5.9, 0.7, 2.2 + dz, { c: 'muted', fill: 'muted', fo: 0.3 }); for (const [x, sg, o] of [[PAL.xf, 1, q.fore], [PAL.xa, -1, q.aft]]) f.seg([x, PAL.z], [x + sg * PAL.len * Math.sin(o * PI / 2), PAL.z + PAL.len * Math.cos(o * PI / 2)], { c: 'muted', w: 6 });
          if (s > 2) for (let i = 0; i < 5; i++) { const e = (i - 2) * lerp(0.02, 0.26, q.tens[i]); f.line([[-SH.hx * (1 - 0.018 * i), SH.z + e], [0, SH.z + (i - 2) * 0.05], [SH.hx * (1 - 0.018 * i), SH.z + e]], { c: 'c3', w: 2 }); }
          f.line(L.sample(-3.3, 3.3, 30, (r) => [sag(Math.abs(r)), r + dz]), { c: 'hl', w: 5 }); f.rect(-2.2, -1.05 + dz, 1.15, 2.1, { c: 'c2', fill: 'c2', fo: 0.2 }); f.line([[TR.P[0], TR.P[1] + dz], [t.lower[0], t.lower[1] + dz]], { c: 'ink', w: 3 }); f.line([[TR.U[0], TR.U[1] + dz], [t.knee[0], t.knee[1] + dz], [t.tip[0], t.tip[1] + dz]], { c: 'ink', w: 3 }); const a = t.at([-0.25, 0.37]), b = t.at([-0.25, -0.37]); f.seg([a[0], a[1] + dz], [b[0], b[1] + dz], { c: 'hl', w: 5 });
          L.setText(st.cap1, T(tx`A telescope with the proportions of the James Webb, seen from the side at the chosen step. The mirror wings fold toward and away from you, so they do not show here; the plan below has them.`, tx`ジェイムズ・ウェッブ宇宙望遠鏡の寸法に合わせた望遠鏡を、選んだ段階で横から見た図です。主鏡の翼は手前と奥へ折れるので、ここには現れません。下の平面図に描いてあります。`));
        },
      });
    },
  };

  /* ================= 2. eighteen segments become one mirror (3D + image) ================= */
  const XP = 2.5e5, XT = 5e4;                          // drawn magnification of pistons and of tilts
  const lookup = (g, x, y) => { const u = clamp((x + g.W) / (2 * g.W), 0, 1) * (g.n - 1), v = clamp((y + g.W) / (2 * g.W), 0, 1) * (g.n - 1), i = Math.min(g.n - 2, Math.floor(u)), j = Math.min(g.n - 2, Math.floor(v)), a = u - i, b = v - j, k = j * g.n + i; return (g.a[k] * (1 - a) + g.a[k + 1] * a) * (1 - b) + (g.a[k + g.n] * (1 - a) + g.a[k + g.n + 1] * a) * b; };
  const heat = (t) => { t = clamp(t, 0, 1); const s = [[4, 6, 16], [58, 18, 78], [168, 44, 70], [244, 134, 40], [255, 226, 140], [255, 255, 246]], q = t * 5, i = Math.min(4, Math.floor(q)), f = q - i; return [0, 1, 2].map((c) => lerp(s[i][c], s[i + 1][c], f)); };
  D['st-phasing'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, ph = ctx.host.clientWidth < 560, lam = v.lam * 1e-6, sel = Math.round(v.seg) - 1; st.over = st.over ?? {}; st.v = v;
      if (!st.frame || !st.frame.isConnected) {
        st.anim?.stop(); ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row', st.frame); st.a = L.h('div', 'lab-col', row); st.b = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.a); st.v3 = L.h('div', '', st.a); st.cap2 = L.h('p', 'lab-cap', st.b); st.img = L.h('div', '', st.b); st.bar = L.h('div', '', st.frame);
        st.cap3 = L.h('p', 'lab-cap', st.frame); st.g = L.h('div', '', st.frame); st.leg = L.h('div', '', st.frame);
        st.anim = L.animator(st.bar, (dt, t, lab) => {
          const w = st.v; if (dt > 0) { st.clock = (st.clock ?? 0) + dt; if (st.clock > 0.07) { const d = Math.min(st.clock, 0.15); st.clock = 0;
            if (w.tilt > 1e-3 || Object.keys(st.over).length) { st.over = Object.fromEntries(Object.entries(st.over).map(([k, q]) => [k, { sy: q.sy * 0.8, sz: q.sz * 0.8, p: q.p }]).filter(([, q]) => Math.hypot(q.sy, q.sz) > 0.004)); ctx.set('tilt', Math.max(0, w.tilt - (0.25 + 0.75 * w.tilt) * d)); } else if (w.pist > 0) ctx.set('pist', Math.max(0, w.pist - (60 + 0.45 * w.pist) * d)); else return false; } }
          lab.textContent = w.tilt > 1e-3 ? T('stacking the 18 spots', '18 個の点を重ねる') : w.pist > 0 ? T('leveling the segments', '鏡の高さをそろえる') : T('one mirror', '1 枚の鏡になった'); return true;
        }, { autoplay: false, playLabel: T('Align', 'そろえる') });
      }
      const e = errors(v.tilt, v.pist, st.over), ps = pistonStats(e, lam), far = Math.max(...e.map((q) => Math.max(Math.abs(q.sy), Math.abs(q.sz)))), W = Math.max(0.42 * Math.max(1, v.lam / 2), 1.08 * far + 0.42 * v.lam / 2), g = imageGrid(e, lam, W, clamp(Math.round(2 * W / (0.021 * v.lam)), 130, 340));
      const stage = far > 0.12 ? 0 : ps.strehl < 0.6 ? 1 : 2;
      L.setText(st.cap1, st.__flat ? T(tx`The eighteen segments face on. Color shows how far each is too far forward (warm) or back (cool). The ringed segment is the one you control.`, tx`正面から見た 18 枚の鏡です。色は、それぞれが前へ出すぎ（暖色）か、引っこみすぎ（寒色）かを示します。輪で囲んだ鏡を操作できます。`)
        : T(tx`The mirror, with its errors made visible: steps are drawn 250,000 times too large and tilts 50,000 times. Drag the gold point to slide the chosen segment in and out. Turn the model round to see the six actuators behind each segment.`, tx`ずれが見えるようにした鏡です。段差は 25 万倍、傾きは 5 万倍に拡大して描いています。金色の点をドラッグすると、選んだ鏡を前後に動かせます。模型を回すと、それぞれの鏡の裏にある 6 本のアクチュエーターが見えます。`));
      L.setText(st.cap2, T(tx`One star as this mirror shows it, computed from the wave. Brightness is stretched so that faint light shows. The view zooms in as the spots gather. Drag the gold ring to tilt the chosen segment.`, tx`この鏡が映す 1 つの星を、波として計算した像です。弱い光も見えるように明るさを引き伸ばしています。点が集まるにつれて拡大されます。金色の輪をドラッグすると、選んだ鏡が傾きます。`));
      L.setText(st.cap3, T(tx`Peak brightness of the stacked image against the height error of the segments, as a share of the perfect peak. The curve is the average over random errors; the dot is this mirror.`, tx`重ねた像の中心の明るさを、鏡の高さの誤差に対して描いています。完全な像の中心を 1 としています。曲線はでたらめな誤差についての平均、点はこの鏡です。`));
      st.img.replaceChildren(); const f = L.fig(st.img, { x: [-W, W], y: [-W, W], equal: true, maxH: 430, xlabel: T('angle on the sky (arcsec)', '空の上の角度（秒角）'), grid: false });
      f.svg.querySelectorAll('.lab-zero').forEach((q) => q.remove()); const mx = Math.max(g.mx, 1e-6); f.raster((x, y) => heat(Math.pow(lookup(g, x, y) / mx, 0.36)), { res: 3 });
      const q = e[sel]; f.handle(q.sy, q.sz, { c: 'hl', r: 7, label: T('spot of the chosen segment', '選んだ鏡の点'), bounds: [-3.4, 3.4, -3.4, 3.4], onDrag: (x, y) => { st.over = { ...st.over, [sel]: { ...e[sel], sy: x, sz: y } }; ctx.redraw(); } });
      st.g.replaceChildren(); const c = L.fig(st.g, { x: [0, 600], y: [0, 1.2], aspect: 0.3, maxH: 230, xlabel: T(tx`rms height error of the segments (nm)`, tx`鏡の高さの誤差、二乗平均平方根（nm）`), ylabel: T('peak', '中心の明るさ') });
      c.line(L.sample(0, 600, 160, (x) => [x, meanStrehl(x, lam)]), { c: 'c1', w: 2.4 }); c.hline(1 / 18, { c: 'muted', dash: '4 4' }); c.text(592, 1 / 18, ph ? '1/18' : T('18 beams that ignore each other: 1/18', '18 本の光がばらばらのとき：1/18'), { small: true, anchor: 'end', dy: -6, c: 'muted' });
      const sg = ps.wfe / 2; c.vline(lam * 1e9 / (4 * PI), { c: 'c2', dash: '5 4' }); c.text(lam * 1e9 / (4 * PI), 0.93, tx`\(\lambda/4\pi\)`, { small: true, anchor: 'start', dx: 6, c: 'c2' }); c.dot(clamp(sg, 0, 600), ps.strehl, { c: 'hl', r: 6 });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('average for random errors', 'でたらめな誤差についての平均') }, { c: 'hl', kind: 'dot', label: T('this mirror, all spots stacked', 'この鏡（すべての点を重ねた場合）') }]);
      const w1 = fwhm(lam);
      ctx.readout([
        { k: T('height error', '高さの誤差'), v: tx`\(${fmt(sg, 0)}\ \mathrm{nm}\)`, tone: 'key' },
        { k: T('peak brightness (Strehl ratio)', '中心の明るさ（ストレール比）'), v: far > 0.02 ? T('not stacked', '重なっていない') : fmt(ps.strehl, 3), tone: far > 0.02 ? 'warn' : ps.strehl > 0.8 ? 'good' : undefined },
        { k: T('width of the perfect image', '完全な像の幅'), v: tx`\(${fmt(w1, 3)}''\)` },
        { k: T('width from one segment', '鏡 1 枚の像の幅'), v: tx`\(${fmt(0.886 * lam / F2F / ARC, 2)}''\)` },
      ], [T('Every segment is a telescope of its own, and each throws its own picture of the star in its own direction.', 'どの鏡もそれだけで 1 台の望遠鏡で、それぞれが自分の向きに星の像を映しています。'), T('The spots lie on top of each other, but the waves from different segments still arrive out of step. The picture is no sharper than one segment could make it: broad, and broken into speckles.', '点は重なりましたが、違う鏡から来る波の足並みはまだそろっていません。像の鋭さは鏡 1 枚分のままで、広がった斑点になっています。'), T('Now the waves add crest on crest. The core has shrunk to a fifth of its width, and the six long spikes come from the hexagonal edges.', '波の山と山が重なりました。中心は 5 分の 1 の幅に縮み、六角形の縁から 6 本の長い光の筋が出ています。')][stage]);
      L.view3d(ctx, v, {
        host: st.v3, aspect: ph ? 0.9 : 1.02, maxH: 520, camera: [10.6, -12, 5], target: [-0.1, 0, 0], fov: 26.5, envIntensity: 0.95, keyIntensity: 1.5,
        label: T('3D model of an 18-segment mirror with exaggerated errors. Drag to rotate.', 'ずれを拡大して描いた 18 枚の鏡の 3D 模型。ドラッグで回転します。'),
        init(S) {
          S.backdrop(); const MT = mats(S), g3 = new S.THREE.Group(); S.add(g3); st.pr = buildPrimary(S, g3, MT, { dish: 1 });
          for (const w of [1, -1]) st.pr[w].g.rotation.z = 0;
          const ring = new S.THREE.Mesh(new S.THREE.TorusGeometry(0.76, 0.028, 10, 6), S.mat('hl', { glow: 0.5 })); ring.geometry.rotateY(PI / 2); st.ring = ring; g3.add(ring);
          st.h = S.handle([1, 0, 0], { r: 0.13, plane: [[0, 1, 0], [0, 0, 0]], onDrag: (p) => { const g4 = SEG[st.sel], x0 = sag(Math.hypot(g4.y, g4.z)), pz = clamp((p.x - x0 - 0.55) / XP, -1.1e-6, 1.1e-6); st.over = { ...st.over, [st.sel]: { ...st.e[st.sel], p: pz } }; ctx.redraw(); return [x0 + 0.55 + pz * XP, g4.y, g4.z]; } });
          st.stem = rods(S, 1, S.mat('hl', { rough: 0.3 }), 12); g3.add(st.stem);
          st.lab = S.label('', [0, 0, 0], { small: true, align: 'middle', dy: -20 });
        },
        update(S) {
          const e2 = st.e = errors(st.v.tilt, st.v.pist, st.over); st.sel = Math.round(st.v.seg) - 1; const g4 = SEG[st.sel], r = Math.hypot(g4.y, g4.z), x0 = sag(r);
          const get = (i) => ({ dx: e2[i].p * XP, ty: (e2[i].sy * ARC / 2) * XT, tz: (e2[i].sz * ARC / 2) * XT }); for (const w of [0, 1, -1]) st.pr[w].place(get);
          const d = get(st.sel), n = new S.THREE.Vector3(1, -g4.y / PM.R + d.ty, -g4.z / PM.R + d.tz).normalize(); st.ring.position.set(x0 + d.dx + 0.03, g4.y, g4.z); st.ring.quaternion.setFromUnitVectors(new S.THREE.Vector3(1, 0, 0), n);
          st.h.setPlane([0, 1, 0], [0, g4.y, 0]); st.h.at([x0 + 0.55 + d.dx, g4.y, g4.z]); st.stem.fill([[[x0 + d.dx + 0.02, g4.y, g4.z], [x0 + 0.5 + d.dx, g4.y, g4.z], 0.018]]); st.lab.set([x0 + 0.62 + d.dx, g4.y, g4.z], `${Math.abs(e2[st.sel].p) < 5e-10 ? '' : e2[st.sel].p > 0 ? '+' : '−'}${Math.abs(e2[st.sel].p * 1e9).toFixed(0)} nm`); S.invalidate();
        },
        fallback() {
          if (!st.__flat) { st.__flat = true; setTimeout(() => ctx.redraw()); } st.v3.replaceChildren(); const h = L.fig(st.v3, { x: [-3.5, 3.5], y: [-3.6, 3.6], equal: true, axes: false, grid: false, maxH: 420 });
          SEG.forEach((s, i) => { const P = V6.map((q) => [-(s.y + q[0] * 0.97), s.z + q[1] * 0.97]), k = clamp(e[i].p / 6e-7, -1, 1); h.poly(P, { c: i === sel ? 'hl' : 'ink', w: i === sel ? 3 : 1, fill: k >= 0 ? 'pos' : 'neg', fo: 0.08 + 0.8 * Math.abs(k) }); });
        },
      });
    },
  };

  /* ================= 3. the sunshield (3D) ================= */
  const tK = (T0) => clamp(Math.log(T0 / 35) / Math.log(400 / 35), 0, 1);
  D['st-sunshield'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, ph = ctx.host.clientWidth < 560, N = Math.round(v.n), R = shield(N, v.th, v.eps), C = sealed(N, v.eps); st.v = v; st.R = R; st.x0 = st.x0 ?? 1.2;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame);
        const row = L.h('div', 'lab-row', st.frame); st.a = L.h('div', 'lab-col', row); st.b = L.h('div', 'lab-col', row);
        st.cap2 = L.h('p', 'lab-cap', st.a); st.g2 = L.h('div', '', st.a); st.cap3 = L.h('p', 'lab-cap', st.b); st.g3 = L.h('div', '', st.b); st.leg = L.h('div', '', st.frame);
      }
      L.setText(st.cap1, st.__flat ? T(tx`The sheets from the side, colored by temperature. Sunlight comes from below, the telescope is above. The gaps are stretched.`, tx`横から見た膜です。色は温度を表します。日光は下から来て、望遠鏡は上にあります。隙間は引き伸ばして描いています。`)
        : T(tx`The shield from its long side, to scale, colored by temperature. Sunlight comes from below; the telescope sits above, in the shade. Orange arrows are heat leaving sideways between the sheets. Drag the gold point to open or close the fan.`, tx`長い側から見たサンシールドです。縮尺は正確で、色は温度を表します。日光は下から来て、望遠鏡は上の日陰にあります。オレンジの矢印は、膜の間から横へ逃げる熱です。金色の点をドラッグすると、膜の扇が開いたり閉じたりします。`));
      L.setText(st.cap2, T(tx`Temperature of each sheet, counted from the sunny side. The hollow points are the same sheets sealed at the edges, so that no heat can slip out.`, tx`日の当たる側から数えた、それぞれの膜の温度です。白抜きの点は、端をふさいで熱が横へ逃げられないようにした場合です。`));
      L.setText(st.cap3, T(tx`One gap in cross-section, heights stretched. A heat ray leaves the warmer sheet at the gold point (at most its first 88 bounces are drawn). Because the sheets open outward, every bounce turns the ray toward the edge, and most of its energy reaches space before it is absorbed.`, tx`隙間 1 つの断面です。高さは引き伸ばしています。熱線が、金色の点で暖かい方の膜を出ます（描くのは最初の 88 回の反射までです）。膜は外へ向かって開いているので、跳ね返るたびに向きが端の方へ変わり、エネルギーの多くは吸収される前に宇宙へ出ます。`));
      st.g2.replaceChildren(); const f = L.fig(st.g2, { x: [0.5, Math.max(5, N) + 0.5], y: [0, 470], aspect: 0.7, maxH: 300, xlabel: T('sheet', '膜の番号'), ylabel: T('temperature (K)', '温度（K）'), ticksX: L.seq(Math.max(5, N), (i) => [i + 1, String(i + 1)]) });
      f.hline(50, { c: 'c1', dash: '5 4' }); f.text(0.62, 50, T('needed: below 50 K', '必要：50 K 以下'), { small: true, anchor: 'start', dy: -6, c: 'c1' });
      f.line(C.T.map((t, i) => [i + 1, t]), { c: 'muted', w: 1.6, dash: '5 4' }); C.T.forEach((t, i) => f.dot(i + 1, t, { c: 'muted', r: 4, hollow: true })); f.line(R.T.map((t, i) => [i + 1, t]), { c: 'c2', w: 2.4 }); R.T.forEach((t, i) => { f.dot(i + 1, t, { c: i === N - 1 ? 'hl' : 'c2', r: i === N - 1 ? 6 : 4.5 }); if (i > 0 || N === 1) f.text(i + 1, t, `${Math.round(t)}`, { small: true, dy: i === N - 1 ? 18 : -10 }); });
      st.g3.replaceChildren(); const th = v.th * DEG, top = G0 + HW * Math.tan(th), g = L.fig(st.g3, { x: [0, HW + 0.7], y: [-0.14 * top, top * 1.16], aspect: 0.7, maxH: 300, xlabel: T('distance from the middle (m)', '中央からの距離（m）'), ylabel: T('height (m)', '高さ（m）') });
      g.line([[0, 0], [HW, 0]], { c: 'c2', w: 4 }); g.line([[0, G0], [HW, top]], { c: 'c1', w: 4 });
      const u0 = -0.35, B = bounce(st.x0, 0, u0, th, v.eps, true); if (B.path) { const end = B.path[B.path.length - 1], pr = B.path[B.path.length - 2] || end, ex = B.esc > 0 ? 0.55 : 0, sl = (end[1] - pr[1]) / Math.max(1e-6, end[0] - pr[0]); const many = B.path.length > 90; g.line(B.path.slice(0, 90), { c: 'hl', w: many ? 1 : 1.8 }); if (ex && !many) g.arrow(end, [end[0] + ex, clamp(end[1] + sl * ex, -0.1 * top, top * 1.12)], { c: 'hl', w: 2 }); }
      g.handle(st.x0, 0, { c: 'hl', axis: 'x', bounds: [0.2, 6.6, 0, 0], label: T('where the ray starts', '熱線の出発点'), onDrag: (x) => { st.x0 = x; ctx.redraw(); } }); g.text(HW - 0.1, 0, T('warmer sheet', '暖かい方の膜'), { small: true, anchor: 'end', dy: 16 }); g.text(0.25, top, T('cooler sheet', '冷たい方の膜'), { small: true, anchor: 'start', dy: 4 });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c2', label: T('open at the edges', '端が開いている') }, { c: 'muted', dash: true, label: T('sealed at the edges', '端をふさいだ場合') }, { c: 'hl', label: T('a heat ray', '熱線') }]);
      const G = N > 1 ? gapShares(th, v.eps)[0] : null, A = outArea;
      ctx.readout([
        { k: T('coldest sheet', 'いちばん冷たい膜'), v: tx`\(${fmt(R.T[N - 1], 0)}\ \mathrm{K}\)`, tone: 'key' }, { k: T('sunny sheet', '日の当たる膜'), v: tx`\(${fmt(R.T[0], 0)}\ \mathrm{K}\)` },
        { k: T('sunlight taken in', '吸収する日光'), v: tx`\(${fmt(R.inn * A / 1000, 0)}\ \mathrm{kW}\)` }, { k: T('heat sent toward the telescope', '望遠鏡の側へ出る熱'), v: tx`\(${R.up * A >= 1 ? fmt(R.up * A, 1) : Number((R.up * A).toPrecision(2))}\ \mathrm{W}\)`, tone: R.T[N - 1] < 50 ? 'good' : 'warn' },
        ...(G ? [{ k: T('heat rays that escape sideways', '横へ逃げる熱線の割合'), v: tx`\(${fmt(100 * G.esc, 0)}\%\)` }, { k: T('bounces of this ray', 'この熱線の反射回数'), v: String(B.n) }] : []),
      ], N === 1 ? T('One sheet stops the sunlight but gets as hot as boiling water, and it glows straight at the telescope.', '1 枚だけでも日光はさえぎれます。しかし膜そのものが沸騰した湯ほどに熱くなり、その熱がまっすぐ望遠鏡へ向かいます。') : v.th < 0.3 ? T('Parallel sheets are only insulation. Heat that crosses into a gap has nowhere to go but the next sheet.', '平行な膜は、ただの断熱材です。隙間に入った熱は、次の膜へ行くしかありません。') : T('Each gap throws most of its heat out to the side, so each sheet passes on only a small part of what it received. Five small parts multiplied together leave almost nothing.', 'どの隙間も熱のほとんどを横へ捨てるので、膜が次へ渡すのは受け取った熱のごく一部です。小さな割合を 5 回掛け合わせると、ほとんど何も残りません。'));
      L.view3d(ctx, v, {
        host: st.v3, aspect: ph ? 0.95 : 0.6, maxH: 600, camera: [18, -29, 5.6], target: [0, 0, 1.9], fov: ph ? 40 : 28,
        label: T('3D model of a sunshield with sheets colored by temperature. Drag to rotate.', '温度で色分けしたサンシールドの 3D 模型。ドラッグで回転します。'),
        init(S) {
          S.backdrop(); const TH = S.THREE, MT = mats(S);
          st.col = (t) => { const k = tK(t), c = S.cols, a = [c.c1, c.c4, c.c2, c.hl], q = k * 3, i = Math.min(2, Math.floor(q)); return a[i].clone().lerp(a[i + 1], q - i); };
          st.sh = L.seq(7, () => { const m = S.surface(() => [0, 0, 0], { u: [0, 1], v: [0, 1], nu: 12, nv: 140, add: false, c: '#ffffff', metal: 0.45, rough: 0.5, coat: 0 }); m.castShadow = true; m.receiveShadow = false; S.add(m); return m; });
          // the telescope, standing on its tower in the shade, and the spacecraft body in the sun
          const tel = new TH.Group(); S.add(tel); st.tel = tel; const inner = new TH.Group(); tel.add(inner); buildPrimary(S, inner, MT);
          const mk = (g, m, p, par) => { const q = new TH.Mesh(g, m); q.position.set(...p); q.castShadow = q.receiveShadow = true; par.add(q); return q; }; const c1 = new TH.CylinderGeometry(0.32, 0.36, 2.2, 32); c1.rotateX(PI / 2); mk(c1, MT.steel, [-0.62, 0, -4.5], inner); mk(new TH.BoxGeometry(1.2, 1.86, 2.1), MT.foil, [-1.6, 0, 0], inner); mk(new TH.BoxGeometry(0.5, 2.3, 5.5), MT.black, [-0.74, 0, 0], inner);
          const nz = new TH.CylinderGeometry(0.34, 0.5, 1.9, 4); nz.rotateY(PI / 4); nz.rotateZ(-PI / 2); mk(nz, MT.black, [0.45, 0, 0], inner);
          const t = tripod(1), hx = 7.42; inner.add(rods(S, 3, MT.black, 12).fill([[[TR.P[0], -TR.yb, TR.P[1]], [t.lower[0], -0.3, t.lower[1]], 0.055], [[TR.P[0], TR.yb, TR.P[1]], [t.lower[0], 0.3, t.lower[1]], 0.055], [[TR.U[0], 0, TR.U[1]], [t.tip[0], 0, t.tip[1]], 0.055]])); const sc = new TH.CylinderGeometry(0.37, 0.3, 0.3, 40); sc.rotateZ(PI / 2); mk(sc, MT.back, [hx - 0.1, 0, 0], inner); inner.add(rods(S, 6, MT.black, 10).fill([[[hx, 0, 0.1], [t.tip[0], 0, t.tip[1]], 0.05], [[hx, -0.3, -0.3], [hx, 0, 0], 0.05], [[hx, 0.3, -0.3], [hx, 0, 0], 0.05], [[-0.6, 0, 2.7], [TR.U[0], 0, TR.U[1]], 0.06], [[-0.6, -1.1, -2.7], [TR.P[0], -TR.yb, TR.P[1]], 0.06], [[-0.6, 1.1, -2.7], [TR.P[0], TR.yb, TR.P[1]], 0.06]]));
          st.bus = new TH.Group(); S.add(st.bus); const oc = new TH.CylinderGeometry(1.5, 1.5, 0.95, 8); oc.rotateX(PI / 2); oc.rotateZ(PI / 8); mk(oc, MT.silver, [-0.35, 0, 0], st.bus); mk(new TH.BoxGeometry(5.4, 2.1, 0.05), MT.cell, [-4.6, 0, 0.1], st.bus);
          bake(TH, inner); bake(TH, st.bus);
          st.ar = L.seq(6, () => [1, -1].map(() => S.arrow([0, 0, 0], [0, 1, 0], { c: 'c2', r: 0.05, glow: 0.35 }))); st.sun = L.seq(9, (i) => S.arrow([-8 + 2 * i, (i % 3 - 1) * 2.2, -4.6], [0, 0, 1.6], { c: 'hl', r: 0.06, glow: 0.7, noShadow: true }));
          st.h = S.handle([0, -7, 0], { r: 0.2, plane: [[0, 1, 0], [0, -7.1, 0]], onDrag: (p) => { const n = Math.round(st.v.n); ctx.set('th', Math.atan(Math.max(0, (p.z / Math.max(1, n - 1) - G0) / HW)) / DEG); return [0.25, -7.15, st.zt]; } });
          st.lt = S.label('', [0, 0, 0], { small: true, align: 'end' }); st.lb = S.label('', [0, 0, 0], { small: true, align: 'end' }); S.label(T('sunlight', '日光'), [9.3, 2, -4.4], { small: true, c: 'hl' });
        },
        update(S) {
          const r = st.R, n = r.T.length, t = Math.tan(st.v.th * DEG), z = (i, rr) => i * (G0 + rr * HW * t);
          st.sh.forEach((m, i) => { m.visible = i < n; if (i >= n) return; const c = st.col(r.T[i]), s = 1 - 0.018 * i; m.material.color.copy(c); m.material.emissive.copy(c); m.material.emissiveIntensity = 0.05 + 0.35 * tK(r.T[i]); m.update((u, q) => { const p = outline(q), rr = lerp(0.06, 1, u), ph = Math.atan2(p[1] * SH.hy, p[0] * SH.hx + 0.62); return [lerp(-0.62 + 0.47 * Math.cos(ph), p[0] * SH.hx * s, u), lerp(0.47 * Math.sin(ph), p[1] * SH.hy * s, u), z(i, rr) + 0.02 * Math.sin(p[0] * 9 + i) * rr * (1 - rr)]; }); });
          const zc = z(n - 1, 0.12), zt = z(n - 1, 1); st.zt = zt; st.tel.position.z = Math.max(zt * 0.55, zc) + 5.0; st.bus.position.z = -0.95;
          st.ar.forEach((pair, i) => pair.forEach((a, k) => { const on = i < n - 1; a.visible = on; if (!on) { a.set([0, 0, 0], [0, 0, 0]); return; } const sg = k ? -1 : 1, w = clamp(0.5 + 0.55 * Math.log10(Math.max(0.3, r.sides[i]) / 0.3), 0.35, 1.9), y = sg * SH.hy * (1 - 0.018 * i) * 0.985, zz = (z(i, 1) + z(i + 1, 1)) / 2; a.set([1.1, y, zz], [0, sg * w, 0.35 * w * (i - (n - 2) / 2) * t * 4]); }));
          st.h.at([0.25, -7.15, zt]); st.h.enable(n > 1); st.lt.set([-SH.hx * (1 - 0.018 * (n - 1)) - 0.1, -1, z(n - 1, 1) + 0.25], `${Math.round(r.T[n - 1])} K`); st.lb.show(n > 1).set([-SH.hx - 0.1, -1, -0.35], `${Math.round(r.T[0])} K`); S.invalidate();
        },
        fallback() {
          if (!st.__flat) { st.__flat = true; setTimeout(() => ctx.redraw()); } st.v3.replaceChildren(); const h = L.fig(st.v3, { x: [-8.4, 8.4], y: [-1.2, Math.max(1.5, (N - 1) * (G0 + HW * Math.tan(v.th * DEG) * 1.6)) + 0.5], equal: true, axes: false, grid: false, maxH: 340 }), t = Math.tan(v.th * DEG) * 1.6;
          R.T.forEach((q, i) => { const k = tK(q), z = i * (G0 + HW * t); h.line([[-HW, z], [0, i * G0], [HW, z]], { c: k > 0.75 ? 'hl' : k > 0.5 ? 'c2' : k > 0.25 ? 'c4' : 'c1', w: 4 }); h.text(HW + 0.1, z, `${Math.round(q)} K`, { small: true, anchor: 'start', dy: 4 }); }); for (let i = -3; i <= 3; i++) h.arrow([i * 2, -1.1], [i * 2, -0.3], { c: 'hl', w: 2 });
          L.setText(st.cap1, T(tx`The sheets from the side, colored by temperature. Sunlight comes from below, the telescope is above. The gaps are stretched.`, tx`横から見た膜です。色は温度を表します。日光は下から来て、望遠鏡は上にあります。隙間は引き伸ばして描いています。`));
        },
      });
    },
  };
})();
