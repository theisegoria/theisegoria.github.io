'use strict';
(() => {
  const L = window.Lab, T = L.T, clamp = L.clamp, tx = String.raw;
  const D = (window.LabDefs = window.LabDefs || {});
  const PI = Math.PI, TAU = 2 * PI;
  const nt = (x, d = 3) => (Math.abs(x) < 0.5 * 10 ** -d ? (0).toFixed(d) : x.toFixed(d));

  /* ================= linear algebra: tridiagonal systems a x[i-1] + b x[i] + c x[i+1] = d ================= */
  function tri(a, b, c, ds) {
    const n = b.length, g = new Float64Array(n), out = ds.map((d) => Float64Array.from(d)); let q = b[0];
    for (const x of out) x[0] /= q;
    for (let i = 1; i < n; i++) { g[i] = c[i - 1] / q; q = b[i] - a[i] * g[i]; for (const x of out) x[i] = (x[i] - a[i] * x[i - 1]) / q; }
    for (let i = n - 2; i >= 0; i--) for (const x of out) x[i] -= g[i + 1] * x[i + 1];
    return out;
  }
  function cyclic(a, b, c, ds) {   // the periodic system, by the Sherman-Morrison formula
    const n = b.length, al = a[0], be = c[n - 1], ga = -b[0], bb = Float64Array.from(b), u = new Float64Array(n);
    bb[0] = b[0] - ga; bb[n - 1] = b[n - 1] - (al * be) / ga; u[0] = ga; u[n - 1] = be;
    const sol = tri(a, bb, c, [...ds, u]), z = sol.pop(), f = 1 + z[0] + (al * z[n - 1]) / ga;
    return sol.map((x) => { const k = (x[0] + (al * x[n - 1]) / ga) / f; for (let i = 0; i < n; i++) x[i] -= k * z[i]; return x; });
  }

  /* ================= 1. curve shortening in the plane =================
   * X_t = X_uu / |X_u|^2: the normal part is the curvature vector, and the tangential part only keeps the points evenly spread.
   * Each step is implicit, with |X_u| taken from the step before. */
  // one step of size dt and two of size dt/2, combined so that the first-order error in time cancels
  const twice = (step, U, dt) => { const a = step(U, dt), b = step(step(U, dt / 2), dt / 2); return b.map((v, j) => v.map((q, i) => 2 * q - a[j][i])); };
  const area2 = (x, y) => { let s = 0; for (let i = 0, n = x.length; i < n; i++) { const j = (i + 1) % n; s += x[i] * y[j] - x[j] * y[i]; } return s / 2; };
  const length2 = (x, y) => { let s = 0; for (let i = 0, n = x.length; i < n; i++) { const j = (i + 1) % n; s += Math.hypot(x[j] - x[i], y[j] - y[i]); } return s; };
  function curvature2(x, y) {
    const n = x.length, k = new Float64Array(n);
    for (let i = 0; i < n; i++) { const a = (i + n - 1) % n, b = (i + 1) % n, ux = x[i] - x[a], uy = y[i] - y[a], vx = x[b] - x[i], vy = y[b] - y[i]; k[i] = (2 * Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy)) / (Math.hypot(ux, uy) + Math.hypot(vx, vy)); }
    return k;
  }
  function even(pts, n) {   // n points at equal arc length round a closed polygon
    const m = pts.length, s = [0]; for (let i = 0; i < m; i++) { const a = pts[i], b = pts[(i + 1) % m]; s.push(s[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
    const x = new Float64Array(n), y = new Float64Array(n); let j = 0;
    for (let i = 0; i < n; i++) { const t = (s[m] * i) / n; while (s[j + 1] < t) j++; const f = (t - s[j]) / (s[j + 1] - s[j]), a = pts[j], b = pts[(j + 1) % m]; x[i] = a[0] + (b[0] - a[0]) * f; y[i] = a[1] + (b[1] - a[1]) * f; }
    return [x, y];
  }
  const smooth = (P, k = 24) => { const n = P.length, out = []; for (let i = 0; i < n; i++) { const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n], d = P[(i + 2) % n]; for (let j = 0; j < k; j++) { const t = j / k, f = (q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3); out.push([f(0), f(1)]); } } return out; };
  const crosses = (P) => { const n = P.length, o = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) { if (i === 0 && j === n - 1) continue; const a = P[i], b = P[(i + 1) % n], c = P[j], d = P[(j + 1) % n]; if (o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0) return true; } return false; };
  function shorten(pts, { n = 180, frames = 96, eps = 0.005 } = {}) {
    let [x, y] = even(pts, n); if (area2(x, y) < 0) { x.reverse(); y.reverse(); }
    const A0 = area2(x, y), TT = A0 / TAU, F = [{ t: 0, x, y }]; let t = 0, k = 1;
    const a = new Float64Array(n), b = new Float64Array(n), c = new Float64Array(n);
    const step = ([px, py], dt) => {
      for (let i = 0; i < n; i++) { const p = (i + n - 1) % n, q = (i + 1) % n, h2 = ((px[i] - px[p]) ** 2 + (py[i] - py[p]) ** 2 + (px[q] - px[i]) ** 2 + (py[q] - py[i]) ** 2) / 2, m = dt / h2; a[i] = c[i] = -m; b[i] = 1 + 2 * m; }
      return cyclic(a, b, c, [px, py]);
    };
    while (k < frames - 1) {
      const dt = eps * area2(x, y) / TAU, [X, Y] = twice(step, [x, y], dt);
      while (k < frames - 1) { const u = k / (frames - 1), tk = TT * (1 - (1 - u) ** 2); if (tk > t + dt) break; const f = (tk - t) / dt; F.push({ t: tk, x: x.map((v, i) => v + (X[i] - v) * f), y: y.map((v, i) => v + (Y[i] - v) * f) }); k++; }
      x = X; y = Y; t += dt; if (dt < 1e-9 * TT) break;
    }
    let cx = 0, cy = 0; for (let i = 0; i < n; i++) { cx += x[i] / n; cy += y[i] / n; }
    while (F.length < frames) F.push({ t: TT * (1 - (1 - F.length / (frames - 1)) ** 2), x: new Float64Array(n).fill(cx), y: new Float64Array(n).fill(cy) });
    for (const f of F) { f.A = area2(f.x, f.y); f.L = length2(f.x, f.y); f.k = curvature2(f.x, f.y); f.R = f.L > 1e-9 ? (4 * PI * f.A) / f.L ** 2 : 1; }
    return { F, T: TT, A0, n };
  }
  const polar = (rs) => rs.map((r, i) => [r * Math.cos((TAU * i) / rs.length), r * Math.sin((TAU * i) / rs.length)]);
  function spiral() {   // a thick arm wound one and a half times
    const c = [], w = 0.15, n = 46, a0 = 0.6, a1 = 3.35 * PI; for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n, r = 0.12 + 0.148 * a; c.push([r * Math.cos(a), r * Math.sin(a)]); }
    const off = (s) => c.map((p, i) => { const q = c[Math.max(0, i - 1)], u = c[Math.min(n, i + 1)], l = Math.hypot(u[0] - q[0], u[1] - q[1]), k = w * Math.sqrt(Math.max(0, 1 - (1 - Math.min(1, i / 1.6, (n - i) / 1.6)) ** 2)) || 0.001; return [p[0] + (s * k * (u[1] - q[1])) / l, p[1] - (s * k * (u[0] - q[0])) / l]; });
    return [...off(1), ...off(-1).reverse()].filter((p, i, P) => Math.hypot(p[0] - P[(i + 1) % P.length][0], p[1] - P[(i + 1) % P.length][1]) > 0.02);
  }
  const SHAPES = [polar([1.62, 0.95, 0.55, 1.05, 1.5, 1.1, 0.5, 0.75, 1.45, 1.2]), polar([1.65, 0.62, 1.65, 0.62, 1.65, 0.62, 1.65, 0.62, 1.65, 0.62]), spiral()];

  /* ================= profiles of revolution shared by experiments 2 and 3 =================
   * r(xi)^2 = (1 - xi^2) g(xi), x = HL xi: round at both poles. */
  const HL = 2.3;
  const profile = (shape, neck, lop = 0) => (xi) => {
    const g = shape === 1 ? neck * neck + 1.25 * Math.cos(1.25 * PI * xi) ** 2 : neck * neck + 4 * (1 + lop * xi) * xi * xi;
    return Math.sqrt(Math.max(0, (1 - xi * xi) * g));
  };

  /* ================= 2. mean curvature flow of a surface of revolution =================
   * The profile (x, r) moves by X_t = X_uu/|X_u|^2 + (r_u/r) X_u/|X_u|^2 - e_r/r, whose normal part is the mean curvature
   * kappa + N_r/r. Points sit half a step off the poles, so nothing is ever divided by zero. */
  function mcfStep([x, r], dt) {
    const n = x.length, a = new Float64Array(n), b = new Float64Array(n), c = new Float64Array(n), a2 = new Float64Array(n), b2 = new Float64Array(n), c2 = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const xl = i ? x[i - 1] : x[0], rl = i ? r[i - 1] : -r[0], xr = i < n - 1 ? x[i + 1] : x[n - 1], rr = i < n - 1 ? r[i + 1] : -r[n - 1];
      const q = ((xr - x[i]) ** 2 + (rr - r[i]) ** 2 + (x[i] - xl) ** 2 + (r[i] - rl) ** 2) / 2, m = dt / q, wl = (r[i] + rl) / (2 * r[i]), wr = (r[i] + rr) / (2 * r[i]);
      a[i] = -m * wl; c[i] = -m * wr; b[i] = 1 + m * (wl + wr);
      const xu2 = ((xr - xl) / 2) ** 2; a2[i] = -m; c2[i] = -m; b2[i] = 1 + 2 * m + (m * xu2) / (r[i] * r[i]);
      if (i === 0) { b2[i] += m; } if (i === n - 1) { b2[i] += m; }   // ghost point r -> -r across the pole
    }
    return [tri(a, b, c, [x])[0], tri(a2, b2, c2, [r])[0]];
  }
  function meanCurv(x, r) {   // principal curvatures and their sum, positive on a sphere
    const n = x.length, H = new Float64Array(n), A2 = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const xl = i ? x[i - 1] : x[0], rl = i ? r[i - 1] : -r[0], xr = i < n - 1 ? x[i + 1] : x[n - 1], rr = i < n - 1 ? r[i + 1] : -r[n - 1];
      const ux = x[i] - xl, ur = r[i] - rl, vx = xr - x[i], vr = rr - r[i], l1 = Math.hypot(ux, ur), l2 = Math.hypot(vx, vr);
      const k1 = (-2 * Math.atan2(ux * vr - ur * vx, ux * vx + ur * vr)) / (l1 + l2), k2 = (xr - xl) / (Math.hypot(xr - xl, rr - rl) * r[i]); H[i] = k1 + k2; A2[i] = k1 * k1 + k2 * k2;
    }
    return { H, A2 };
  }
  function lay(px, pr, n) {   // n points at half steps of a weighted arc length, denser where the body is thin
    const m = px.length, s = new Float64Array(m); for (let i = 1; i < m; i++) s[i] = s[i - 1] + Math.hypot(px[i] - px[i - 1], pr[i] - pr[i - 1]) / (0.3 + (pr[i] + pr[i - 1]) / 2);
    const x = new Float64Array(n), r = new Float64Array(n); let j = 0;
    for (let i = 0; i < n; i++) { const t = (s[m - 1] * (i + 0.5)) / n; while (j < m - 2 && s[j + 1] < t) j++; const f = (t - s[j]) / (s[j + 1] - s[j]); x[i] = px[j] + (px[j + 1] - px[j]) * f; r[i] = pr[j] + (pr[j + 1] - pr[j]) * f; }
    return [x, r];
  }
  const waist = (r) => { let best = -1; for (let i = 2; i < r.length - 2; i++) if (r[i] <= r[i - 1] && r[i] < r[i + 1] && (best < 0 || r[i] < r[best])) best = i; if (best < 0) return -1; let a = 0, b = 0; r.forEach((q, i) => { if (i < best) a = Math.max(a, q); else b = Math.max(b, q); }); return Math.min(a, b) > 1.02 * r[best] ? best : -1; };
  function flowBody(x, r, t0, { cut = 0.03, eps = 0.012, keep = 6 } = {}) {   // until the waist closes or the whole body is gone
    const F = []; let t = t0, k = 0, w = waist(r);
    for (;;) {
      const { H, A2 } = meanCurv(x, r); let m = 0, big = 0; for (let i = 0; i < x.length; i++) { m = Math.max(m, A2[i]); big = Math.max(big, r[i]); }
      w = waist(r); const end = w >= 0 && r[w] < cut ? 'pinch' : big < 0.03 ? 'point' : null;
      if (k % keep === 0 || end) F.push({ t, x, r, H, w: w >= 0 ? r[w] : NaN, wx: w >= 0 ? x[w] : NaN, big });
      if (end || k > 6000) return { F, end, tEnd: t + (end === 'pinch' ? (r[w] * r[w]) / 2 : (big * big) / 4), iw: w };
      const dt = eps / Math.max(m, 1e-6); [x, r] = twice(mcfStep, [x, r], dt); t += dt; k++;
    }
  }
  function dumbbell(neck, lop, n = 380) {
    const f = profile(0, neck, lop), px = [], pr = []; for (let i = 0; i <= 2400; i++) { const a = (PI * i) / 2400; px.push(-HL * Math.cos(a)); pr.push(f(-Math.cos(a))); }
    const [x, r] = lay(px, pr, n), one = flowBody(x, r, 0), out = { bodies: [one], pinch: one.end === 'pinch', tP: one.end === 'pinch' ? one.tEnd : NaN, x0: px, r0: pr };
    if (out.pinch) {
      const L0 = one.F[one.F.length - 1], w = one.iw, part = (X, R) => { const [a, b] = lay(X, R, 150); return flowBody(a, b, one.tEnd, { cut: 0.012 }); };
      out.bodies.push(part([L0.x[0] - (L0.r[0] ** 2) / 2, ...L0.x.slice(0, w + 1), L0.x[w]], [0, ...L0.r.slice(0, w + 1), 0]), part([L0.x[w], ...L0.x.slice(w), L0.x[n - 1] + (L0.r[n - 1] ** 2) / 2], [0, ...L0.r.slice(w), 0]));
    }
    out.tEnd = Math.max(...out.bodies.map((b) => b.tEnd)); return out;
  }
  // the state of one body at time t, interpolated between stored frames
  function bodyAt(B, t) {
    const F = B.F; if (t < F[0].t - 1e-12 || t > B.tEnd) return null; let a = 0, b = F.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (F[m].t <= t) a = m; else b = m; }
    const P = F[a], Q = F[b], f = Q.t > P.t ? clamp((t - P.t) / (Q.t - P.t), 0, 1) : 0, mix = (u, v) => u.map((q, i) => q + (v[i] - q) * f);
    return { x: mix(P.x, Q.x), r: mix(P.r, Q.r), H: mix(P.H, Q.H), w: P.w + (Q.w - P.w) * f, wx: P.wx + (Q.wx - P.wx) * f, big: P.big + (Q.big - P.big) * f };
  }

  /* ================= 3. Ricci flow of a sphere of revolution =================
   * In the conformal coordinate y (dy = ds/rho) the metric is rho^2 (dy^2 + dphi^2). With w = log rho the curvature is
   * K = -w_yy / rho^2 and the Ricci flow g_t = -2 K g becomes w_t = e^{-2w} w_yy, with slopes +1 and -1 at the two poles. */
  function conformal(shape, neck, lop, n = 360, tip = 0.012) {
    const f = profile(shape, neck, lop), M = 6000, Y = [0], W = [], XI = []; let pr = null, y = 0;
    for (let i = 0; i <= M; i++) {
      const p = -13 + (26 * i) / M, a = PI / (1 + Math.exp(-p)), xi = -Math.cos(a), r = Math.max(f(xi), 1e-12), x = HL * xi;
      if (pr) { const ds = Math.hypot(x - pr[0], r - pr[1]); y += (2 * ds) / (r + pr[1]); Y.push(y); } pr = [x, r]; W.push(Math.log(r)); XI.push(x);
    }
    let i0 = 0, i1 = M; while (Math.exp(W[i0]) < tip) i0++; while (Math.exp(W[i1]) < tip) i1--;
    const w = new Float64Array(n), h = (Y[i1] - Y[i0]) / (n - 1); let j = i0;
    for (let i = 0; i < n; i++) { const t = Y[i0] + h * i; while (j < i1 - 1 && Y[j + 1] < t) j++; w[i] = W[j] + ((W[j + 1] - W[j]) * (t - Y[j])) / (Y[j + 1] - Y[j]); }
    return { w, h, x0: XI[i0] };
  }
  const areaY = (w, h) => { let s = 0; const n = w.length; for (let i = 0; i < n; i++) s += Math.exp(2 * w[i]) * (i === 0 || i === n - 1 ? 0.5 : 1); return TAU * h * s + PI * (Math.exp(2 * w[0]) + Math.exp(2 * w[n - 1])); };
  function curvY(w, h) { const n = w.length, K = new Float64Array(n); for (let i = 0; i < n; i++) { const a = i ? w[i - 1] : w[1] - 2 * h, b = i < n - 1 ? w[i + 1] : w[n - 2] - 2 * h; K[i] = -(a - 2 * w[i] + b) / (h * h) / Math.exp(2 * w[i]); } return K; }
  function ricci(shape, neck, lop, { n = 360, frames = 90, eps = 0.006 } = {}) {
    const C = conformal(shape, neck, lop, n), h = C.h, A0 = areaY(C.w, h), TT = A0 / (8 * PI), F = [{ t: 0, w: C.w }]; let w = C.w, t = 0, k = 1;
    const a = new Float64Array(n), b = new Float64Array(n), c = new Float64Array(n), d = new Float64Array(n);
    const step = ([p], dt) => {
      for (let i = 0; i < n; i++) { const m = (dt * Math.exp(-2 * p[i])) / (h * h); a[i] = i === n - 1 ? -2 * m : -m; c[i] = i === 0 ? -2 * m : -m; b[i] = 1 + 2 * m; d[i] = p[i] - (i === 0 || i === n - 1 ? 2 * m * h : 0); }
      return tri(a, b, c, [d]);
    };
    while (k < frames) {
      const dt = eps * (TT - t), [W] = twice(step, [w], dt);
      while (k < frames) { const u = (0.95 * k) / (frames - 1), tk = TT * (1 - (1 - u) ** 2); if (tk > t + dt) break; const f = (tk - t) / dt; F.push({ t: tk, w: w.map((v, i) => v + (W[i] - v) * f) }); k++; }
      w = W; t += dt;
    }
    for (const f of F) {   // curvature, area, and the surface of revolution in space that carries the metric
      f.K = curvY(f.w, h); f.A = areaY(f.w, h); f.rho = f.w.map(Math.exp); f.x = new Float64Array(n); f.s = new Float64Array(n); f.vmax = 0;
      for (let i = 1; i < n; i++) { const v = (f.w[i] - f.w[i - 1]) / h, r = Math.exp((f.w[i] + f.w[i - 1]) / 2); if (f.rho[i] > 0.05) f.vmax = Math.max(f.vmax, Math.abs(v)); f.x[i] = f.x[i - 1] + h * r * Math.sqrt(Math.max(0, 1 - v * v)); f.s[i] = f.s[i - 1] + h * r; }
      let m = 0, g = 0; for (let i = 0; i < n; i++) { const q = f.rho[i] ** 2; m += q * f.x[i]; g += q; } const c0 = m / g; f.x = f.x.map((v) => v - c0);
      f.lo = Infinity; f.hi = -Infinity; for (let i = 0; i < n; i++) if (f.rho[i] > 0.04 * Math.sqrt(f.A)) { const q = (f.K[i] * f.A) / (4 * PI); f.lo = Math.min(f.lo, q); f.hi = Math.max(f.hi, q); }
    }
    return { F, T: TT, A0, h, n };
  }
  const M = { tri, cyclic, area2, length2, curvature2, even, smooth, crosses, shorten, SHAPES, polar, profile, mcfStep, meanCurv, lay, waist, flowBody, dumbbell, bodyAt, conformal, areaY, curvY, ricci, HL };
  (window.LabModels = window.LabModels || {})['geometric-flows'] = M;

  /* ================= drawing helpers ================= */
  const BONE = '#ece6d9', isFlat = () => /[?&]flat\b/.test(location.search);
  // curvature coloring: bone where flat, the warm token where the curvature is positive, the cool one where it is negative
  const heat = (S, v) => { v = clamp(v, -1, 1); return S.colour(BONE).clone().lerp(S.cols[v >= 0 ? 'pos' : 'neg'], Math.abs(v) ** 0.8 * 0.92); };
  // a closed-in-v sheet with its own normals and vertex colors
  function skin(S, nu, nv, o = {}) {
    const THREE = S.THREE, n = (nu + 1) * (nv + 1), pos = new Float32Array(3 * n), nor = new Float32Array(3 * n), col = new Float32Array(3 * n), idx = [];
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const q = i * (nv + 1) + j; idx.push(q, q + nv + 1, q + 1, q + nv + 1, q + nv + 2, q + 1); }
    const geo = new THREE.BufferGeometry(); geo.setIndex(idx); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const m = new THREE.Mesh(geo, S.mat('#ffffff', { vertexColors: true, side: THREE.FrontSide, rough: 0.36, coat: 0.55, ...o })); m.castShadow = true;
    m.set = (f) => {   // f(i, j) -> [point, normal, color]; row colors may be shared
      let k = 0; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++, k += 3) { const [p, q, c] = f(i, j); pos[k] = p[0]; pos[k + 1] = p[1]; pos[k + 2] = p[2]; nor[k] = q[0]; nor[k + 1] = q[1]; nor[k + 2] = q[2]; col[k] = c.r; col[k + 1] = c.g; col[k + 2] = c.b; }
      geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = geo.attributes.color.needsUpdate = true; geo.computeBoundingSphere(); m.visible = true; S.invalidate(); return m;
    };
    S.add(m); return m;
  }
  const NV = 96, CS = Array.from({ length: NV + 1 }, (_, j) => [Math.cos((TAU * j) / NV), Math.sin((TAU * j) / NV)]);
  // a surface of revolution about the x-axis from a profile sampled off the poles; the poles are added
  function lathe(S, mesh, nu, x, r, colour, sc = 1) {
    const n = x.length, X = new Float64Array(nu + 1), R = new Float64Array(nu + 1), C = [], NX = new Float64Array(nu + 1), NR = new Float64Array(nu + 1);
    for (let i = 0; i <= nu; i++) {
      if (i === 0) { X[0] = x[0] - (x[1] - x[0]) / 8; R[0] = 0; C.push(colour(0)); } else if (i === nu) { X[nu] = x[n - 1] + (x[n - 1] - x[n - 2]) / 8; R[nu] = 0; C.push(colour(n - 1)); }
      else { const t = ((i - 1) / (nu - 2)) * (n - 1), a = Math.min(n - 2, Math.floor(t)), f = t - a; X[i] = x[a] + (x[a + 1] - x[a]) * f; R[i] = r[a] + (r[a + 1] - r[a]) * f; C.push(colour(a, f)); }
    }
    for (let i = 0; i <= nu; i++) { const a = Math.max(0, i - 1), b = Math.min(nu, i + 1), dx = X[b] - X[a], dr = R[b] - R[a], l = Math.hypot(dx, dr) || 1; NX[i] = -dr / l; NR[i] = dx / l; }
    NX[0] = -1; NR[0] = 0; NX[nu] = 1; NR[nu] = 0;
    mesh.set((i, j) => [[X[i] * sc, -R[i] * CS[j][0] * sc, R[i] * CS[j][1] * sc], [NX[i], -NR[i] * CS[j][0], NR[i] * CS[j][1]], C[i]]);
  }
  function frameN(ctx, k) {
    const st = ctx.state; if (st.frame && st.frame.isConnected) return;
    ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host);
    st.cap0 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); st.ah = L.h('div', '', st.frame);
    const row = L.h('div', 'lab-row', st.frame); st.cap = []; st.g = [];
    for (let i = 0; i < k; i++) { const c = L.h('div', 'lab-col', row); st.cap.push(L.h('p', 'lab-cap', c)); st.g.push(L.h('div', '', c)); }
    st.leg = L.h('div', '', st.frame);
  }
  const legend = (st, items) => { st.leg.replaceChildren(); L.legend(st.leg, items); };
  const phone = (ctx) => ctx.host.clientWidth < 560;
  // a Play bar that runs the time slider from 0 to 1 and redraws only the moving parts
  function player(ctx, st, redraw, secs, play) {
    st.anim?.stop(); st.ah.replaceChildren();
    st.anim = L.animator(st.ah, (dt, t, lab) => {
      if (t > 0) { st.now = Math.min(1, t / secs); ctx.set('t', st.now, true); redraw(); }
      lab.textContent = `${Math.round(100 * st.now)}%`; return t < secs;
    }, { autoplay: false, once: true, duration: secs, playLabel: play });
  }

  /* ================= 1. curve shortening (3D: the history as a surface) ================= */
  const HT = 3.1;
  D['gf-curve-shortening'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, sh = clamp(Math.round(v.shape), 0, 2); frameN(ctx, 2); st.now = clamp(v.t, 0, 1);
      if (st.sh !== sh) { st.sh = sh; st.P = SHAPES[sh].map((p) => p.slice()); st.C = null; }
      st.C ||= shorten(smooth(st.P, sh === 2 ? 8 : 16), { n: sh === 2 ? 300 : 180 });
      const C = st.C, flat = st.flat || isFlat(), nF = C.F.length;
      const at = (s) => { const u = (1 - Math.sqrt(Math.max(0, 1 - s))) * (nF - 1), a = Math.min(nF - 2, Math.floor(u)), f = u - a, P = C.F[a], Q = C.F[a + 1], mix = (k) => P[k].map((q, i) => q + (Q[k][i] - q) * f); return { x: mix('x'), y: mix('y'), k: mix('k'), A: P.A + (Q.A - P.A) * f, L: P.L + (Q.L - P.L) * f, R: P.R + (Q.R - P.R) * f }; };
      L.setText(st.cap0, flat ? T('The curve at eleven equal steps of time, drawn one above another.', '等間隔の 11 の時刻での曲線を上へずらして重ねたものです。')
        : T('The whole history at once: the curve at each moment is the horizontal slice at that height, and the surface closes like a dome at the moment the curve vanishes. Color shows the curvature: warm where the curve moves inward, cool where it moves outward. Dark lines mark equal steps of time. Drag the gold bead up and down.',
          '全体の歴史を一度に見た図です。各時刻の曲線はその高さでの水平な切り口で、曲線が消える瞬間に曲面はドームのように閉じます。色は曲率で、暖色の部分は内側へ、寒色の部分は外側へ動きます。濃い線は等間隔の時刻です。金色の玉を上下にドラッグしてください。'));
      L.setText(st.cap[0], sh === 2 ? T(tx`The same flow seen from above. Every point of the gold curve moves at the velocity \(\kappa N\) (arrows). The tips of the arm, where \(\kappa\) is large, retreat fastest, and the spiral unwinds without ever touching itself.`, tx`同じ流れを上から見た図です。金色の曲線の各点は速度 \(\kappa N\)（矢印）で動きます。\(\kappa\) の大きい腕の先端が最も速く縮み、渦は自分自身に触れることなくほどけます。`)
        : T(tx`The same flow seen from above. Every point of the gold curve moves at the velocity \(\kappa N\) (arrows). Drag the blue points to redraw the starting curve.`, tx`同じ流れを上から見た図です。金色の曲線の各点は速度 \(\kappa N\)（矢印）で動きます。青い点をドラッグすると最初の曲線を描き直せます。`));
      L.setText(st.cap[1], T(tx`Area falls along a straight line, at the rate \(2\pi\) for every closed curve, so it reaches zero at \(T=A_0/2\pi\). The roundness \(4\pi A/L^2\) is \(1\) only for a circle.`, tx`面積はどの閉曲線でも速さ \(2\pi\) で直線的に減り、\(T=A_0/2\pi\) で 0 になります。丸さ \(4\pi A/L^2\) が \(1\) になるのは円だけです。`));
      const drawPlan = () => {
        st.g[0].replaceChildren(); const f = L.fig(st.g[0], { x: [-1.95, 1.95], y: [-1.85, 1.85], equal: true, axes: false, grid: false, maxH: 430 }), q = at(st.now), pts = (F) => Array.from(F.x, (x, i) => [x, F.y[i]]);
        for (let i = 0; i < 10; i++) f.line(pts(at(i / 10)), { closed: true, c: 'c1', w: i ? 0.9 : 1.8, op: i ? 0.42 : 0.9, layer: 'under' });
        const n = q.x.length, m = 30, R = Math.sqrt(Math.max(q.A, 0) / PI);
        if (st.now < 0.985) {
          f.poly(pts(q), { c: 'hl', fill: 'hl', fo: 0.12, w: 3 });
          for (let i = 0; i < m; i++) { const j = Math.floor((i * n) / m), a = (j + n - 1) % n, b = (j + 1) % n, tx0 = q.x[b] - q.x[a], ty0 = q.y[b] - q.y[a], l = Math.hypot(tx0, ty0), s = clamp(q.k[j] * R * 0.16, -0.42, 0.42); if (Math.abs(s) > 0.05) f.arrow([q.x[j], q.y[j]], [q.x[j] - (s * ty0) / l, q.y[j] + (s * tx0) / l], { c: s > 0 ? 'pos' : 'neg', w: 1.7 }); }
        } else f.dot(q.x[0], q.y[0], { c: 'hl', r: 4, layer: 'main' });
        if (sh < 2) st.P.forEach((p, i) => f.handle(p[0], p[1], { c: 'c1', r: 6, bounds: [-1.85, 1.85, -1.75, 1.75], label: T(`control point ${i + 1}`, `制御点 ${i + 1}`), onDrag: (x, y) => { const N = st.P.map((z) => z.slice()); N[i] = [x, y]; const S2 = smooth(N, 8); if (crosses(S2) || Math.abs(area2(S2.map((z) => z[0]), S2.map((z) => z[1]))) < 0.4) return; st.P = N; st.C = null; ctx.redraw(); } }));
      };
      const drawArea = () => {
        st.g[1].replaceChildren(); const f = L.fig(st.g[1], { x: [0, 1], y: [0, 1.05], aspect: 0.78, maxH: 400, xlabel: tx`\(t/T\)` }), q = at(st.now);
        f.line([[0, 1], [1, 0]], { c: 'c1', w: 2.6 }); f.line(L.sample(0, 0.996, 160, (s) => [s, at(s).R]), { c: 'c3', w: 2.6 });
        f.text(0.6, 0.4, tx`\(A/A_0\)`, { anchor: 'start', dx: 8, dy: -6, c: 'c1', layer: 'main' }); f.text(0.99, at(0.9).R, tx`\(4\pi A/L^2\)`, { anchor: 'end', dy: 22, c: 'c3', layer: 'main' });
        f.vline(st.now, { c: 'hl', w: 1.4, dash: '3 3' }); f.dot(st.now, Math.min(q.R, 1), { c: 'c3', r: 5, layer: 'main' });
        f.handle(st.now, 1 - st.now, { c: 'hl', r: 8, axis: 'x', label: T('time', '時刻'), onDrag: (x) => ctx.set('t', x) });
      };
      const read = () => {
        const q = at(st.now); let m = 0; for (const k of q.k) m = Math.max(m, Math.abs(k));
        ctx.readout([
          { k: T(tx`lifetime \(T=A_0/2\pi\)`, tx`寿命 \(T=A_0/2\pi\)`), v: `\\(${nt(C.T)}\\)`, tone: 'key' }, { k: T('area now', '現在の面積'), v: `\\(${nt(q.A)}\\)` }, { k: T('length now', '現在の長さ'), v: `\\(${nt(q.L)}\\)` },
          { k: T(tx`roundness \(4\pi A/L^2\)`, tx`丸さ \(4\pi A/L^2\)`), v: `\\(${nt(Math.min(q.R, 1))}\\)`, tone: q.R > 0.99 ? 'good' : undefined }, { k: T('largest curvature', '最大の曲率'), v: st.now > 0.999 ? `\\(\\infty\\)` : `\\(${nt(m, 2)}\\)` },
        ], T('Grayson proved in 1987 that every closed curve in the plane that does not cross itself becomes convex, then round, and only then disappears.', '自分自身と交わらない平面の閉曲線は、まず凸になり、次に丸くなり、それからはじめて消えます。1987 年にグレイソンが証明しました。'));
      };
      st.C3 = { C, at };
      const place = () => { const S = st.S3; if (!S || st.flat) return; const { C: K, at: A } = st.C3, z = HT * st.now;
        if (st.drawn !== K) {
          st.drawn = K; const n = K.n, nu = K.F.length - 1; st.dome.forEach((m, i) => { m.visible = i === (n === 300 ? 1 : 0); });
          st.dome[n === 300 ? 1 : 0].set((i, j) => {
            const F = K.F[i], q = (n - j) % n, a = (q + n - 1) % n, b = (q + 1) % n, h = HT * (F.t / K.T), last = i === nu; let ux = F.x[b] - F.x[a], uy = F.y[b] - F.y[a]; const l = Math.hypot(ux, uy) || 1; ux /= l; uy /= l;
            // outward normal of the sheet (x, y, c t): the curve moves inward at speed kappa, the sheet rises at c = HT / T
            const c = HT / K.T, k = F.k[q], N = last ? [0, 0, 1] : [uy * c, -ux * c, k], nl = Math.hypot(...N) || 1, R = Math.sqrt(Math.max(F.A, 1e-9) / PI);
            return [[F.x[q], F.y[q], h], N.map((e) => e / nl), heat(S, last ? 0.4 : (k * R) / 2.4)];
          });
          const seg = []; for (let i = 0; i < 10; i++) { const q = A(i / 10); for (let j = 0; j < n; j++) { const b = (j + 1) % n, w = 1.003; seg.push([[q.x[j] * w, q.y[j] * w, (HT * i) / 10], [q.x[b] * w, q.y[b] * w, (HT * i) / 10]]); } } st.rings.update(seg);
        }
        const q = A(Math.min(st.now, 0.9985)), P = []; for (let j = 0; j < q.x.length; j += 2) P.push([q.x[j], q.y[j], z]); st.ring.update(P);
        let b = 0; for (let j = 1; j < q.x.length; j++) if (q.x[j] * 0.5 - q.y[j] * 0.86 > q.x[b] * 0.5 - q.y[b] * 0.86) b = j; st.hdl.at([q.x[b], q.y[b], z]); S.invalidate(); };
      const drawFlat = () => { st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-2.4, 2.4], y: [-0.8, 3.7], equal: true, axes: false, grid: false, maxH: 430 }); for (let i = 0; i <= 10; i++) { const s = Math.min(i / 10, 0.995), q = at(s); f.line(Array.from(q.x, (x, j) => [x, 0.4 * q.y[j] + 3.1 * s]), { closed: true, c: 'c1', w: 1.6 }); } const q = at(Math.min(st.now, 0.995)); f.line(Array.from(q.x, (x, j) => [x, 0.4 * q.y[j] + 3.1 * st.now]), { closed: true, c: 'hl', w: 3 }); };
      const redraw = () => { drawPlan(); drawArea(); read(); if (st.flat) drawFlat(); else place(); };
      player(ctx, st, redraw, 7, T('Let it shrink', '縮ませる'));
      legend(st, [{ c: 'hl', label: T('the curve now', '現在の曲線') }, { c: 'c1', label: T(tx`earlier and later curves; area \(A/A_0\)`, tx`前後の曲線、面積 \(A/A_0\)`) }, { c: 'c3', label: T(tx`roundness \(4\pi A/L^2\)`, tx`丸さ \(4\pi A/L^2\)`) }, { c: 'pos', kind: 'fill', label: tx`\(\kappa>0\)` }, { c: 'neg', kind: 'fill', label: tx`\(\kappa<0\)` }]);
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone(ctx) ? 0.95 : 0.62, maxH: 580, camera: phone(ctx) ? [4.2, -7.6, 5.0] : [3.9, -6.9, 4.5], target: [0, 0, 1.42], fov: 31,
        label: T('The history of a shrinking curve as a dome in space, time upward. Drag to rotate; drag the gold bead to change the time.', '縮む曲線の歴史を、時間を上向きにとってドームとして描いた図。ドラッグで回転し、金色の玉で時刻を変えられます。'),
        init(S) {
          st.flat = false; st.S3 = S; st.drawn = null; S._floorZ = -0.02;
          st.dome = [180, 300].map((n) => skin(S, 95, n)); st.rings = S.lines([], { c: '#5d5249', opacity: 1, w: 1.2 });
          st.ring = S.tube([[0, 0, 0], [0, 0, 0.01], [0, 0.01, 0]], { c: 'hl', r: 0.028, closed: true, segments: 420, radial: 10 });
          st.hdl = S.handle([0, 0, 0], { c: 'hl', r: 0.085, facing: true, onDrag: (q) => { ctx.set('t', clamp(q.z / HT, 0, 1)); return st.hdl.position.toArray(); } }); st.hdl.castShadow = false;
          place(); S.fitStage?.();
        },
        update() { place(); }, fallback() { st.flat = true; setTimeout(drawFlat, 0); },
      });
      drawPlan(); drawArea(); read(); if (st.flat) drawFlat();
    },
  };

  /* ================= 2. the neckpinch (3D) ================= */
  const NU = 150;
  D['gf-neckpinch'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, neck = clamp(v.neck, 0.15, 1), lop = clamp(v.lop, 0, 0.5); frameN(ctx, 3); st.now = clamp(v.t, 0, 1);
      const key = `${neck},${lop}`; if (st.key !== key) { st.key = key; st.B = dumbbell(neck, lop); }
      const B = st.B, one = B.bodies[0], flat = st.flat || isFlat(), tOf = (s) => s * B.tEnd;
      const live = (t) => (B.pinch && t >= B.tP ? B.bodies.slice(1) : [one]).map((b) => bodyAt(b, Math.max(t, b.F[0].t))).filter(Boolean);
      L.setText(st.cap0, T(tx`A dumbbell whose surface moves inward at every point with speed equal to its mean curvature \(H\). Warm color marks a large \(H\). ${flat ? '' : 'The gold ring sits on the waist, and the thin outline is the starting shape. '}The neck is thin, so it shrinks faster than the bells${B.pinch ? ', and here it closes first' : '; here it is thick enough to fill out first'}.`,
        tx`表面の各点が、平均曲率 \(H\) に等しい速さで内側へ動くダンベルです。暖色は \(H\) の大きいところです。${flat ? '' : '金色の輪は首にあり、細い線は最初の形です。'}首は細いので球の部分より速く縮み${B.pinch ? '、この場合は先に閉じます' : 'ますが、この場合は太いので先にくぼみが消えます'}。`));
      L.setText(st.cap[0], T('The profile, seen from the side. Drag the gold point to set the starting width of the neck.', '横から見た輪郭です。金色の点をドラッグすると、最初の首の太さが変わります。'));
      L.setText(st.cap[1], T(tx`Squared radius of the neck and of the widest place. A cylinder loses \(r^2\) at the rate \(2\), a sphere at the rate \(4\): the short dashed lines have those slopes.`, tx`首と最も太いところの半径の 2 乗です。円柱では \(r^2\) が速さ \(2\) で、球では速さ \(4\) で減ります。短い破線はその傾きです。`));
      L.setText(st.cap[2], B.pinch ? T(tx`The neck under a microscope that zooms in as the pinch nears: lengths divided by \(\sqrt{2(T-t)}\), with \(T\) the pinch time. Every neck flattens toward the same picture, the cylinder of radius \(1\).`, tx`くびれが近づくにつれて倍率を上げる顕微鏡で見た首です。くびれの時刻を \(T\) として、長さを \(\sqrt{2(T-t)}\) で割っています。どの首も同じ絵、半径 \(1\) の円柱に近づきます。`)
        : T(tx`The whole body under a microscope: lengths divided by \(2\sqrt{T-t}\), with \(T\) the moment it vanishes. Without a pinch the limit is the sphere of radius \(1\).`, tx`全体を顕微鏡で見た図です。消える時刻を \(T\) として、長さを \(2\sqrt{T-t}\) で割っています。くびれが起きなければ、極限は半径 \(1\) の球です。`));
      const drawProfile = () => {
        st.g[0].replaceChildren(); const f = L.fig(st.g[0], { x: [-2.5, 2.5], y: [-1.5, 1.5], equal: true, axes: false, grid: false, maxH: 300 }), up = (X, R) => Array.from(X, (x, i) => [x, R[i]]), loop = (X, R) => [...up(X, R), ...up(X, R).reverse().map((p) => [p[0], -p[1]])];
        f.seg([-2.45, 0], [2.45, 0], { c: 'muted', w: 1, dash: '6 3 1 3' }); f.poly(loop(B.x0.filter((_, i) => i % 12 === 0), B.r0.filter((_, i) => i % 12 === 0)), { c: 'muted', w: 1.3, fill: false, fo: 0 });
        for (const b of live(tOf(st.now))) if (b.big > 0.02) f.poly(loop(b.x, b.r), { c: 'c1', w: 2.4, fill: 'c1', fo: 0.16 });
        const w0 = one.F[0]; f.handle(Number.isFinite(w0.wx) ? w0.wx : 0, neck, { c: 'hl', r: 8, axis: 'y', bounds: [-2, 2, 0.15, 1], label: T('starting radius of the neck', '首の最初の半径'), onDrag: (_, y) => ctx.set('neck', y) });
      };
      const series = () => { const a = [], b = []; for (const F of one.F) { if (F.w > 0) a.push([F.t, F.w ** 2]); b.push([F.t, F.big ** 2]); } if (B.pinch) { a.push([B.tP, 0]); for (let i = 0; i <= 60; i++) { const t = B.tP + ((B.tEnd - B.tP) * i) / 60; b.push([t, i === 60 ? 0 : Math.max(0, ...live(t).map((q) => q.big ** 2))]); } } else b.push([B.tEnd, 0]); return { a, b }; };
      const Se = (st.serK === key ? st.ser : ((st.serK = key), (st.ser = series())));
      const drawR = () => {
        st.g[1].replaceChildren(); const top = Math.max(...Se.b.map((p) => p[1])) * 1.06, f = L.fig(st.g[1], { x: [0, B.tEnd * 1.03], y: [0, top], aspect: 0.72, maxH: 300, xlabel: tx`\(t\)`, ylabel: tx`\(r^2\)` });
        f.line(Se.b, { c: 'c1', w: 2.5 }); f.line(Se.a, { c: 'c2', w: 2.5 }); const e = B.tEnd, h = 0.3 * e; f.seg([e - h, 4 * h], [e, 0], { c: 'muted', w: 1.4, dash: '5 4' });
        if (B.pinch) { const g = Math.min(0.5 * B.tP, 0.05); f.seg([B.tP - g, 2 * g], [B.tP, 0], { c: 'muted', w: 1.6, dash: '5 4' }); f.vline(B.tP, { c: 'c2', w: 1.2 }); f.text(B.tP, top, T('pinch', 'くびれ'), { anchor: 'start', dx: 6, dy: 16, small: true, c: 'c2', layer: 'main' }); }
        f.vline(tOf(st.now), { c: 'hl', w: 1.8, dash: '3 3' });
      };
      const drawZoom = () => {
        st.g[2].replaceChildren(); const f = L.fig(st.g[2], { x: [-3, 3], y: [0, 2.4], aspect: 0.72, maxH: 300, xlabel: B.pinch ? tx`\(x/\sqrt{2(T-t)}\)` : tx`\(x/2\sqrt{T-t}\)`, ylabel: '' });
        const TT = B.pinch ? B.tP : B.tEnd, t = Math.min(tOf(st.now), 0.985 * TT), one2 = (s, o) => { const b = bodyAt(one, s), q = B.pinch ? Math.sqrt(2 * (TT - s)) : 2 * Math.sqrt(TT - s); let c = b.wx; if (!Number.isFinite(c)) { let m = 0, g = 0; b.r.forEach((r, i) => { m += b.x[i] * r * r; g += r * r; }); c = m / g; } f.line(Array.from(b.x, (x, i) => [(x - c) / q, b.r[i] / q]).filter((p) => Math.abs(p[0]) < 3.2), o); };
        if (B.pinch) f.hline(1, { c: 'muted', w: 1.6, dash: '6 4' }); else f.line(L.sample(-1, 1, 120, (x) => [x, Math.sqrt(1 - x * x)]), { c: 'muted', w: 1.6, dash: '6 4' });
        for (const s of [0, 0.5, 0.9]) one2(s * TT, { c: 'c1', w: 1.1, op: 0.45 }); one2(t, { c: 'c2', w: 2.6 });
      };
      const read = () => {
        const t = tOf(st.now), bs = live(t), w = B.pinch && t >= B.tP ? NaN : bs[0]?.w; let H = 0; for (const b of bs) for (const h of b.H) H = Math.max(H, h);
        ctx.readout([
          { k: T(tx`time \(t\)`, tx`時刻 \(t\)`), v: `\\(${nt(t, 4)}\\)` }, { k: T('neck radius', '首の半径'), v: Number.isFinite(w) ? `\\(${nt(w)}\\)` : B.pinch ? T('closed', '閉じた') : T('no neck left', '首は消えた') },
          { k: T('widest radius', '最大の半径'), v: `\\(${nt(Math.max(0, ...bs.map((b) => b.big)))}\\)` }, { k: T(tx`largest \(H\)`, tx`最大の \(H\)`), v: `\\(${H > 200 ? '>200' : nt(H, 1)}\\)` },
          { k: T('the neck pinches at', '首が閉じる時刻'), v: B.pinch ? `\\(${nt(B.tP, 4)}\\)` : T('never', '閉じない'), tone: B.pinch ? 'warn' : 'good' }, { k: T('everything is gone at', 'すべてが消える時刻'), v: `\\(${nt(B.tEnd, 4)}\\)` },
        ], B.pinch ? T(tx`At the pinch the curvature is infinite and the flow stops making sense. Here the two halves are cut apart and capped, and each goes on by itself to a round point.`, tx`くびれの瞬間に曲率は無限大になり、流れは意味を失います。ここでは 2 つに切り離して端をふさぎ、それぞれがそのまま丸い点へ縮んでいきます。`)
          : T('With so thick a neck the dent fills out, the body becomes convex, and by a theorem of Huisken (1984) a convex body shrinks to a round point.', 'これだけ首が太いとくぼみは埋まって凸になり、ホイスケンの定理（1984 年）により、凸な曲面は丸い点へ縮みます。'));
      };
      st.cur = { B, live, tOf, neck };
      const place = () => {
        const S = st.S3; if (!S || st.flat) return; const c = st.cur, t = c.tOf(Math.min(st.now, 0.9995)), bs = c.live(t);
        st.body.forEach((m, i) => { const b = bs[i]; if (!b || b.big < 0.012) { m.visible = false; return; } lathe(S, m, NU, b.x, b.r, (a, f = 0) => heat(S, clamp(Math.log(Math.max(b.H[a], 1.2) / 1.2) / 2.1, 0, 1))); });
        if (st.ghost !== c.B) { st.ghost = c.B; const s = [], X = c.B.x0, R = c.B.r0, k = 40; for (const a of [0, PI / 2, PI, -PI / 2]) for (let i = 0; i + k < X.length; i += k) s.push([[X[i], R[i] * Math.cos(a), R[i] * Math.sin(a)], [X[i + k], R[i + k] * Math.cos(a), R[i + k] * Math.sin(a)]]); st.wire.update(s); }
        const b = bs[0], w = b && Number.isFinite(b.w) && !(c.B.pinch && t >= c.B.tP); st.ring.visible = !!w; if (w) st.ring.update(L.sample(0, TAU, 60, (a) => [b.wx, (b.w + 0.012) * Math.cos(a), (b.w + 0.012) * Math.sin(a)]).slice(0, -1)); S.invalidate();
      };
      const drawFlat = () => { st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-2.6, 2.6], y: [-1.4, 1.4], equal: true, axes: false, grid: false, maxH: 380 }); for (const b of live(tOf(st.now))) { const n = b.x.length; for (let i = 0; i < n; i += 5) f.line(L.sample(0, TAU, 40, (a) => [b.x[i] + 0.22 * b.r[i] * Math.cos(a), b.r[i] * Math.sin(a)]), { c: 'c1', w: 0.9, op: 0.5 }); } };
      const redraw = () => { drawProfile(); drawR(); drawZoom(); read(); if (st.flat) drawFlat(); else place(); };
      player(ctx, st, redraw, 9, T('Let it flow', '流す'));
      legend(st, [{ c: 'c2', label: T('the neck', '首') }, { c: 'c1', label: T('the whole body; its widest place', '全体、および最も太いところ') }, { c: 'muted', label: T('starting shape', '最初の形') }, { c: 'muted', dash: true, label: T('exact cylinder and sphere', '厳密な円柱と球') }]);
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone(ctx) ? 0.72 : 0.5, maxH: 540, camera: phone(ctx) ? [2.4, -8.4, 3.6] : [2.1, -7.2, 3.1], target: [0, 0, -0.08], fov: 28,
        label: T('A dumbbell shrinking by its mean curvature. Drag to rotate.', '平均曲率で縮むダンベル。ドラッグで回転します。'),
        init(S) {
          st.flat = false; st.S3 = S; st.ghost = null; S.backdrop(); S._floorZ = -1.42;
          st.body = [0, 1].map(() => skin(S, NU, NV)); st.wire = S.lines([], { c: 'muted', opacity: 1, w: 1.4 });
          st.ring = S.tube([[0, 0, 0], [0, 0, 0.01], [0, 0.01, 0]], { c: 'hl', r: 0.024, closed: true, segments: 120, radial: 12, metal: 0.6 });
          { const t = st.now; st.now = 0; place(); S.fitStage?.(); st.now = t; place(); }
        },
        update() { place(); }, fallback() { st.flat = true; setTimeout(drawFlat, 0); },
      });
      drawProfile(); drawR(); drawZoom(); read(); if (st.flat) drawFlat();
    },
  };

  /* ================= 3. Ricci flow of a lumpy sphere (3D) ================= */
  D['gf-ricci'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, shape = clamp(Math.round(v.shape), 0, 2), neck = clamp(v.neck, 0.2, 0.8), zoom = Math.round(v.scale) === 0; frameN(ctx, 2); st.now = clamp(v.t, 0, 1);
      const key = `${shape},${neck}`; if (st.key !== key) { st.key = key; st.R = ricci(shape === 1 ? 1 : 0, neck, shape === 2 ? 0.6 : 0); }
      const R = st.R, nF = R.F.length, flat = st.flat || isFlat(), SMAX = 0.9975;
      // the slider runs through 0 <= t/T <= 0.9975
      const at = (s) => { const u = clamp(((1 - Math.sqrt(1 - s * SMAX)) / 0.95) * (nF - 1), 0, nF - 1), a = Math.min(nF - 2, Math.floor(u)), f = u - a, P = R.F[a], Q = R.F[a + 1], mix = (k) => P[k].map((q, i) => q + (Q[k][i] - q) * f), m1 = (k) => P[k] + (Q[k] - P[k]) * f; return { x: mix('x'), rho: mix('rho'), K: mix('K'), s: mix('s'), A: m1('A'), lo: m1('lo'), hi: m1('hi'), t: m1('t') }; };
      L.setText(st.cap0, T(tx`A sphere with lumps, each piece of which grows or shrinks at the rate \(-K\): warm places (\(K>0\)) shrink, cool ones (\(K<0\)) grow. ${zoom ? 'The picture is enlarged as it goes so that the total area looks constant.' : 'The picture is to scale, so the whole surface shrinks away.'}${flat ? '' : ' The drawn net moves with the surface: its cells change size but keep their shape.'}`,
        tx`でこぼこの球面で、各部分は割合 \(-K\) で伸び縮みします。暖色の部分（\(K>0\)）は縮み、寒色の部分（\(K<0\)）は広がります。${zoom ? '全体の面積が一定に見えるように、図は途中で拡大しています。' : '図は実寸なので、曲面全体が縮んで消えていきます。'}${flat ? '' : '描いた網は曲面とともに動き、網目の大きさは変わりますが形は変わりません。'}`));
      L.setText(st.cap[0], T(tx`Gaussian curvature along a meridian from pole to pole, times \(A/4\pi\), so that a round sphere reads \(1\). Pale: the start. The curve flattens as heat spreads out along a rod.`, tx`極から極までの経線に沿ったガウス曲率に \(A/4\pi\) を掛けたもので、丸い球面なら \(1\) です。淡い線は最初の状態です。棒の中を熱が広がるように、曲線は平らになります。`));
      L.setText(st.cap[1], T(tx`Largest and smallest value of the same quantity as time passes. The area falls at the rate \(8\pi\) for every sphere, lumpy or not, and reaches zero at \(T=A_0/8\pi\).`, tx`同じ量の最大値と最小値の時間変化です。面積は、でこぼこの有無によらず、どの球面でも速さ \(8\pi\) で減り、\(T=A_0/8\pi\) で 0 になります。`));
      const lim = (() => { let lo = 0, hi = 1; R.F.forEach((f) => { lo = Math.min(lo, f.lo); hi = Math.max(hi, f.hi); }); return [lo, hi]; })(), y0 = Math.max(-7, lim[0] - 0.6), y1 = Math.min(9, lim[1] + 0.5);
      const drawK = () => {
        st.g[0].replaceChildren(); const f = L.fig(st.g[0], { x: [0, 1], y: [y0, y1], aspect: 0.72, maxH: 330, xlabel: T('place along the meridian', '経線上の位置'), ylabel: tx`\(KA/4\pi\)` });
        const ln = (q) => { const m = q.s[q.s.length - 1], out = []; for (let i = 0; i < q.s.length; i++) if (q.rho[i] > 0.04 * Math.sqrt(q.A)) out.push([q.s[i] / m, (q.K[i] * q.A) / (4 * PI)]); return out; };
        f.hline(1, { c: 'muted', w: 1.4, dash: '5 4' }); f.line(ln(at(0)), { c: 'c1', w: 1.6, op: 0.4 }); f.line(ln(at(st.now)), { c: 'c1', w: 2.7 });
      };
      const drawT = () => {
        st.g[1].replaceChildren(); const f = L.fig(st.g[1], { x: [0, 1], y: [y0, y1], aspect: 0.72, maxH: 330, xlabel: tx`\(t/T\)`, ylabel: tx`\(KA/4\pi\)` });
        f.hline(1, { c: 'muted', w: 1.4, dash: '5 4' }); f.line(R.F.map((q) => [q.t / R.T, q.hi]), { c: 'pos', w: 2.6 }); f.line(R.F.map((q) => [q.t / R.T, q.lo]), { c: 'neg', w: 2.6 });
        const q = at(st.now), s = q.t / R.T; f.vline(s, { c: 'hl', w: 1.4, dash: '3 3' }); f.dot(s, clamp(q.hi, y0, y1), { c: 'pos', r: 5, layer: 'main' }); f.handle(s, clamp(q.lo, y0, y1), { c: 'hl', r: 8, axis: 'x', label: T('time', '時刻'), onDrag: (x) => ctx.set('t', x / SMAX) });
      };
      const read = () => {
        const q = at(st.now); let w = Infinity; const n = q.rho.length; for (let i = 5; i < n - 5; i++) if (q.rho[i] < q.rho[i - 1] && q.rho[i] <= q.rho[i + 1]) w = Math.min(w, q.rho[i]);
        const sc = Math.sqrt(R.A0 / q.A);
        ctx.readout([
          { k: T(tx`time \(t/T\)`, tx`時刻 \(t/T\)`), v: `\\(${nt(q.t / R.T)}\\)` }, { k: T(tx`area \(A=A_0-8\pi t\)`, tx`面積 \(A=A_0-8\pi t\)`), v: `\\(${nt(q.A, 2)}\\)` },
          { k: T(tx`total curvature \(\int K\,dA\)`, tx`全曲率 \(\int K\,dA\)`), v: tx`\(4\pi\)`, tone: 'good' }, { k: T(tx`range of \(KA/4\pi\)`, tx`\(KA/4\pi\) の範囲`), v: `\\(${nt(q.lo, 2)}\\ \\ldots\\ ${nt(q.hi, 2)}\\)`, tone: 'key' },
          { k: T('narrowest waist, at constant area', '最も細い首（面積を一定にしたとき）'), v: Number.isFinite(w) ? `\\(${nt(w * sc)}\\)` : T('none left', 'もうない') },
        ], shape === 0 ? T('This is the dumbbell of experiment 2. There the neck closed, because it curves tightly round its axis. Here only the curvature inside the surface counts, and on a neck that is negative, so the neck opens.', '実験 2 と同じダンベルです。そこでは首が軸のまわりに強く曲がっているために閉じました。ここで効くのは曲面の内側の曲率だけで、首ではそれが負なので、首は開いていきます。')
          : T('Hamilton (1988) and Chow (1991) proved that Ricci flow, rescaled to constant area, makes every surface of this kind perfectly round.', 'この種の曲面は、面積が一定になるように縮尺したリッチ流によって、必ず完全に丸くなります。ハミルトン（1988 年）とチャウ（1991 年）が証明しました。'));
      };
      st.cur = { R, at, zoom };
      const place = () => {
        const S = st.S3; if (!S || st.flat) return; const c = st.cur, q = c.at(st.now), sc = c.zoom ? Math.sqrt(c.R.A0 / q.A) : 1, fit = 1.02 * Math.sqrt(22 / c.R.A0);
        lathe(S, st.body, NU, q.x, q.rho, (a) => heat(S, clamp(((q.K[a] * q.A) / (4 * PI)) / 2.6, -1, 1)), sc * fit);
        const s = [], n = q.x.length, k = sc * fit * 1.003, hy = c.R.h, step = Math.max(1, Math.round((TAU / 24) / hy)), mid = Math.floor(n / 2);
        for (let i = mid % step; i < n; i += step) if (q.rho[i] > 0.02) for (let j = 0; j < 72; j++) { const a = (TAU * j) / 72, b = (TAU * (j + 1)) / 72; s.push([[q.x[i] * k, q.rho[i] * Math.cos(a) * k, q.rho[i] * Math.sin(a) * k], [q.x[i] * k, q.rho[i] * Math.cos(b) * k, q.rho[i] * Math.sin(b) * k]]); }
        for (let j = 0; j < 24; j++) { const a = (TAU * j) / 24; for (let i = 0; i + 3 < n; i += 3) s.push([[q.x[i] * k, q.rho[i] * Math.cos(a) * k, q.rho[i] * Math.sin(a) * k], [q.x[i + 3] * k, q.rho[i + 3] * Math.cos(a) * k, q.rho[i + 3] * Math.sin(a) * k]]); }
        st.net.update(s); S.invalidate();
      };
      const drawFlat = () => { st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-2.6, 2.6], y: [-1.5, 1.5], equal: true, axes: false, grid: false, maxH: 380 }), q = at(st.now), sc = zoom ? Math.sqrt(R.A0 / q.A) : 1; for (let i = 0; i < q.x.length; i += 6) f.line(L.sample(0, TAU, 40, (a) => [(q.x[i] + 0.22 * q.rho[i] * Math.cos(a)) * sc, q.rho[i] * Math.sin(a) * sc]), { c: q.K[i] > 0 ? 'pos' : 'neg', w: 0.9, op: 0.6 }); };
      const redraw = () => { drawK(); drawT(); read(); if (st.flat) drawFlat(); else place(); };
      player(ctx, st, redraw, 8, T('Let it flow', '流す'));
      legend(st, [{ c: 'pos', label: T(tx`largest curvature; \(K>0\), shrinking`, tx`最大の曲率、\(K>0\) で縮む`) }, { c: 'neg', label: T(tx`smallest curvature; \(K<0\), growing`, tx`最小の曲率、\(K<0\) で広がる`) }, { c: 'c1', label: T('curvature along the meridian now', '現在の経線に沿った曲率') }, { c: 'muted', dash: true, label: T('a round sphere', '丸い球面') }]);
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone(ctx) ? 0.74 : 0.52, maxH: 540, camera: phone(ctx) ? [2.6, -8.2, 3.6] : [2.3, -7.1, 3.1], target: [0, 0, -0.05], fov: 29,
        label: T('A lumpy surface becoming round under Ricci flow, colored by its curvature. Drag to rotate.', 'リッチ流で丸くなっていくでこぼこの曲面。色は曲率です。ドラッグで回転します。'),
        init(S) { st.flat = false; st.S3 = S; S.backdrop(); S._floorZ = -1.62; st.body = skin(S, NU, NV); st.net = S.lines([], { c: '#6a5f56', opacity: 1, w: 1 }); { const t = st.now; st.now = 0; place(); S.fitStage?.(); st.now = t; place(); } },
        update() { place(); }, fallback() { st.flat = true; setTimeout(drawFlat, 0); },
      });
      drawK(); drawT(); read(); if (st.flat) drawFlat();
    },
  };
})();
