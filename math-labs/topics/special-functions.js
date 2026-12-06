'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  // numbers for TeX: fixed decimals, no exponent, no negative zero
  const fmt = (x, d = 3) => { if (!Number.isFinite(x)) return '\\infty'; const a = Number(x.toFixed(d)); return a === 0 ? '0' : (a < 0 ? '-' : '') + String(Math.abs(a)); };

  /* ---------------- models (no DOM) ----------------
   * 1. Sturm-Liouville: -y'' = lam rho(x) y on [0, 1], y(0) = 0, and at x = 1 a fixed end y = 0, a free end y' = 0 or a
   *    spring y' + h y = 0. Densities: uniform, the ramp 1 + kap x, and the inverse square (1 + kap x)^(-2), whose
   *    eigenvalues are known in closed form, kap^2/4 + (n pi kap / ln(1 + kap))^2. Eigenvalues are found by the scaled
   *    Pruefer angle: y = r sin(theta), y' = k r cos(theta) with k = sqrt(max(lam, 1)), so
   *    theta' = k cos^2(theta) + (lam rho / k) sin^2(theta), theta(0) = 0. A zero of y is a crossing of a multiple of pi,
   *    which is how the n-th eigenfunction is found and why it has n - 1 interior zeros.
   * 2. Orthogonal polynomials, orthonormal for their weights: Legendre (1 on [-1, 1]), Chebyshev (1/sqrt(1 - x^2)) and
   *    Hermite (exp(-x^2) on the line). Coefficients c_k = <f, phi_k>_w by Gauss-Legendre quadrature on pieces cut at the
   *    target's kinks, partial sums S_N = sum_{k <= N} c_k phi_k, and the weighted error from Parseval.
   * 3. Bessel functions: J_m from the periodic integral J_m(x) = (1/2pi) int_0^{2pi} cos(m t - x sin t) dt (the trapezoid rule
   *    is exact to rounding), J_nu for non-integer order from its power series, Y_m from its integral representation, the
   *    zeros j_{m,n} and the zero curves j_{nu,n}, the asymptotic form sqrt(2/(pi x)) cos(x - m pi/2 - pi/4), and the
   *    orthogonality of J_m(j_{mn} r) with weight r; real spherical harmonics from the associated Legendre functions.
   */

  /* ---- 1. Sturm-Liouville ---- */
  const DENS = ['uniform', 'ramp', 'inverse'];
  const rho = (dens, kap, x) => (dens === 1 ? 1 + kap * x : dens === 2 ? 1 / ((1 + kap * x) * (1 + kap * x)) : 1);
  const rhoMax = (dens, kap) => (dens === 1 ? 1 + kap : 1);
  // int_0^1 sqrt(rho) dx, the optical length that sets the high modes
  const sqrtRhoInt = (dens, kap) => (dens === 0 || kap < 1e-9 ? 1 : dens === 1 ? (2 * (Math.pow(1 + kap, 1.5) - 1)) / (3 * kap) : Math.log(1 + kap) / kap);
  const kOf = (lam) => Math.sqrt(Math.max(lam, 1));
  // the angle theta(1) must reach for the n-th eigenvalue
  const bcPhase = (bc, h, lam) => (bc === 0 ? PI : bc === 1 ? PI / 2 : PI / 2 + Math.atan(h / kOf(lam)));
  const target = (n, bc, h, lam) => (n - 1) * PI + bcPhase(bc, h, lam);
  const stepsFor = (lam, dens, kap) => Math.ceil(80 + 14 * Math.sqrt(Math.max(lam, 1) * rhoMax(dens, kap)));
  function prufer(lam, dens, kap, N) {
    N = N || stepsFor(lam, dens, kap);
    const k = kOf(lam), hh = 1 / N, q = lam / k;
    const f = (x, t) => { const c = Math.cos(t), s = Math.sin(t); return k * c * c + q * rho(dens, kap, x) * s * s; };
    let th = 0;
    for (let i = 0; i < N; i++) {
      const x = i * hh, k1 = f(x, th), k2 = f(x + hh / 2, th + (hh / 2) * k1), k3 = f(x + hh / 2, th + (hh / 2) * k2), k4 = f(x + hh, th + hh * k3);
      th += (hh / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
    }
    return th;
  }
  // the n-th eigenvalue: theta(1; lam) = target, bracketed then solved by the Illinois variant of regula falsi
  function slEigen(n, P, lo0 = 0) {
    const g = (lam) => prufer(lam, P.dens, P.kap) - target(n, P.bc, P.h, lam);
    const S = sqrtRhoInt(P.dens, P.kap);
    let lo = lo0, glo = g(lo);
    if (glo > 0) { lo = 0; glo = g(0); }
    let hi = Math.max(lo + 1, Math.pow((n * PI) / S, 2) * 1.3 + 5), ghi = g(hi);
    while (ghi < 0) { lo = hi; glo = ghi; hi *= 1.6; ghi = g(hi); }
    let side = 0, m = lo;
    for (let it = 0; it < 80; it++) {
      m = (lo * ghi - hi * glo) / (ghi - glo);
      const gm = g(m);
      if (Math.abs(gm) < 1e-12 || hi - lo < 1e-12 * Math.max(1, hi)) break;
      if ((gm < 0) === (glo < 0)) { lo = m; glo = gm; if (side === -1) ghi /= 2; side = -1; } else { hi = m; ghi = gm; if (side === 1) glo /= 2; side = 1; }
    }
    return m;
  }
  function slEigenvalues(P, count = 8) {
    const out = []; let lo = 0;
    for (let n = 1; n <= count; n++) { const l = slEigen(n, P, lo); out.push(l); lo = l + 1e-9; }
    return out;
  }
  // the shot: y'' = -lam rho y, y(0) = 0, y'(0) = 1, sampled at M + 1 equally spaced points
  function shoot(lam, dens, kap, M = 200) {
    const sub = Math.max(2, Math.ceil(stepsFor(lam, dens, kap) / M)), N = M * sub, hh = 1 / N;
    let y = 0, z = 1; const out = [[0, 0, 1]];
    const a = (x) => -lam * rho(dens, kap, x);
    for (let i = 0; i < N; i++) {
      const x = i * hh;
      const k1y = z, k1z = a(x) * y, k2y = z + (hh / 2) * k1z, k2z = a(x + hh / 2) * (y + (hh / 2) * k1y);
      const k3y = z + (hh / 2) * k2z, k3z = a(x + hh / 2) * (y + (hh / 2) * k2y), k4y = z + hh * k3z, k4z = a(x + hh) * (y + hh * k3y);
      y += (hh / 6) * (k1y + 2 * k2y + 2 * k3y + k4y); z += (hh / 6) * (k1z + 2 * k2z + 2 * k3z + k4z);
      if ((i + 1) % sub === 0) out.push([(i + 1) * hh, y, z]);
    }
    return out;
  }
  const missOf = (sh, bc, h) => { const e = sh[sh.length - 1]; return bc === 0 ? e[1] : bc === 1 ? e[2] : e[2] + h * e[1]; };
  const interiorZeros = (sh) => { const z = []; for (let i = 1; i + 1 < sh.length; i++) { const a = sh[i][1], b = sh[i + 1][1]; if (a === 0 || a * b < 0) { const t = a === 0 ? 0 : a / (a - b); const x = sh[i][0] + t * (sh[i + 1][0] - sh[i][0]); if (x < 1 - 1e-6) z.push(x); } } return z; };
  // Simpson on the shot grid
  const simpson = (vals, hgrid) => { let s = vals[0] + vals[vals.length - 1]; for (let i = 1; i + 1 < vals.length; i++) s += (i % 2 ? 4 : 2) * vals[i]; return (s * hgrid) / 3; };
  // Gram matrices of the first K eigenfunctions, with the weight rho and without it, both normalised to unit diagonal
  function slGram(P, eig, K = 6, M = 400) {
    const fs = eig.slice(0, K).map((l) => shoot(l, P.dens, P.kap, M).map((p) => p[1]));
    const w = Array.from({ length: M + 1 }, (_, i) => rho(P.dens, P.kap, i / M));
    const ip = (a, b, wt) => simpson(a.map((x, i) => x * b[i] * (wt ? w[i] : 1)), 1 / M);
    const mk = (wt) => { const G = fs.map((a) => fs.map((b) => ip(a, b, wt))); return G.map((r, i) => r.map((x, j) => x / Math.sqrt(G[i][i] * G[j][j]))); };
    return { W: mk(true), U: mk(false) };
  }
  // the closed form for the inverse-square density with both ends fixed
  const invSqEigen = (n, kap) => (kap * kap) / 4 + Math.pow((n * PI * kap) / Math.log(1 + kap), 2);
  // the uniform string with a spring at x = 1: k cos k + h sin k = 0, the n-th positive root, lam = k^2
  function robinUniform(n, h) {
    let lo = (n - 0.5) * PI, hi = n * PI;           // k cos k + h sin k changes sign on this interval when h > 0
    const g = (k) => k * Math.cos(k) + h * Math.sin(k);
    if (h === 0) return lo * lo;
    for (let it = 0; it < 200; it++) { const m = (lo + hi) / 2; if ((g(m) < 0) === (g(lo) < 0)) lo = m; else hi = m; }
    const k = (lo + hi) / 2; return k * k;
  }

  /* ---- 2. orthogonal polynomials ---- */
  function gaussLegendre(n) {
    const x = new Float64Array(n), w = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      let z = Math.cos((PI * (i + 0.75)) / (n + 0.5)), p1 = 0, p2 = 0, pp = 0;
      for (let it = 0; it < 100; it++) {
        p1 = 1; p2 = 0;
        for (let j = 1; j <= n; j++) { const p3 = p2; p2 = p1; p1 = ((2 * j - 1) * z * p2 - (j - 1) * p3) / j; }
        pp = (n * (z * p1 - p2)) / (z * z - 1);
        const dz = p1 / pp; z -= dz; if (Math.abs(dz) < 1e-16) break;
      }
      p1 = 1; p2 = 0; for (let j = 1; j <= n; j++) { const p3 = p2; p2 = p1; p1 = ((2 * j - 1) * z * p2 - (j - 1) * p3) / j; }
      pp = (n * (z * p1 - p2)) / (z * z - 1);
      x[i] = z; w[i] = 2 / ((1 - z * z) * pp * pp);
    }
    return { x, w };
  }
  const GL = gaussLegendre(48);
  const KMAX = 40;
  const BASIS = ['legendre', 'chebyshev', 'hermite'];
  const HS = 3;                                       // Hermite: the target on [-1, 1] is stretched to [-3, 3]
  // orthonormal basis values phi_0..phi_K at x (Hermite: phi_k exp(-x^2/2), the Hermite functions, when fn is true)
  function basisVals(b, x, K = KMAX, out = new Float64Array(K + 1), fn = false) {
    if (b === 0) { let p0 = 1, p1 = x; out[0] = Math.SQRT1_2; if (K > 0) out[1] = Math.sqrt(1.5) * x; for (let k = 1; k < K; k++) { const p2 = ((2 * k + 1) * x * p1 - k * p0) / (k + 1); p0 = p1; p1 = p2; out[k + 1] = Math.sqrt((2 * k + 3) / 2) * p2; } return out; }
    if (b === 1) { let t0 = 1, t1 = x; out[0] = 1 / Math.sqrt(PI); const s = Math.sqrt(2 / PI); if (K > 0) out[1] = s * x; for (let k = 1; k < K; k++) { const t2 = 2 * x * t1 - t0; t0 = t1; t1 = t2; out[k + 1] = s * t2; } return out; }
    let h0 = Math.pow(PI, -0.25) * (fn ? Math.exp(-x * x / 2) : 1), h1 = Math.SQRT2 * x * h0; out[0] = h0; if (K > 0) out[1] = h1;
    for (let k = 1; k < K; k++) { const h2 = Math.sqrt(2 / (k + 1)) * x * h1 - Math.sqrt(k / (k + 1)) * h0; h0 = h1; h1 = h2; out[k + 1] = h2; }
    return out;
  }
  const weight = (b, x) => (b === 0 ? 1 : b === 1 ? 1 / Math.sqrt(Math.max(1e-12, 1 - x * x)) : Math.exp(-x * x));
  const TARGETS = ['points', 'abs', 'step', 'runge'];
  const UPTS = [-1, -0.5, 0, 0.5, 1];
  // the target as a function of u in [-1, 1]; pts are the five handle values for the first one
  function targetU(t, u, pts) {
    u = clamp(u, -1, 1);
    if (t === 1) return Math.abs(u);
    if (t === 2) return u > 0 ? 1 : u < 0 ? -1 : 0;
    if (t === 3) return 1 / (1 + 25 * u * u);
    const i = Math.min(3, Math.floor((u + 1) * 2)), s = (u - UPTS[i]) * 2;
    return pts[i] + (pts[i + 1] - pts[i]) * s;
  }
  const targetX = (b, t, x, pts) => targetU(t, b === 2 ? x / HS : x, pts);
  // coefficients c_0..c_K and the weighted norm |f|^2, by Gauss-Legendre on pieces that end at the kinks
  function coeffs(b, t, pts, K = KMAX) {
    const c = new Float64Array(K + 1), phi = new Float64Array(K + 1);
    let nrm = 0;
    const add = (a, z, map) => {             // integrate over [a, z] in the variable s, x = map(s) returns [x, jacobian * weight]
      const m = (a + z) / 2, r = (z - a) / 2;
      for (let i = 0; i < GL.x.length; i++) {
        const s = m + r * GL.x[i], [x, jw, ph] = map(s), f = targetX(b, t, x, pts), wq = GL.w[i] * r * jw;
        if (ph) for (let k = 0; k <= K; k++) phi[k] = ph(k); else basisVals(b, x, K, phi, b === 2);
        for (let k = 0; k <= K; k++) c[k] += wq * f * phi[k];
        nrm += wq * f * f;
      }
    };
    if (b === 0) { for (let p = 0; p < 4; p++) add(UPTS[p], UPTS[p + 1], (s) => [s, 1]); }
    else if (b === 1) {
      // x = cos(theta), dx / sqrt(1 - x^2) = d theta, phi_k(cos theta) = sqrt(2/pi) cos(k theta)
      const br = [0, PI / 3, PI / 2, (2 * PI) / 3, PI];
      for (let p = 0; p < 4; p++) add(br[p], br[p + 1], (s) => [Math.cos(s), 1, (k) => (k === 0 ? 1 / Math.sqrt(PI) : Math.sqrt(2 / PI) * Math.cos(k * s))]);
    } else {
      // the Hermite functions carry exp(-x^2/2); the other half of the weight goes on f
      const br = [-9, -3, -1.5, 0, 1.5, 3, 9];
      for (let p = 0; p < 6; p++) add(br[p], br[p + 1], (s) => [s, Math.exp(-s * s / 2)]);
    }
    if (b === 2) { // |f|^2 with the full weight: recompute, since add() put only half of it on f
      nrm = 0; const br = [-9, -3, -1.5, 0, 1.5, 3, 9];
      for (let p = 0; p < 6; p++) { const m = (br[p] + br[p + 1]) / 2, r = (br[p + 1] - br[p]) / 2; for (let i = 0; i < GL.x.length; i++) { const x = m + r * GL.x[i], f = targetX(b, t, x, pts); nrm += GL.w[i] * r * Math.exp(-x * x) * f * f; } }
    }
    return { c, nrm };
  }
  function partialSum(b, c, N, x, buf = new Float64Array(KMAX + 1)) { basisVals(b, x, N, buf, false); let s = 0; for (let k = 0; k <= N; k++) s += c[k] * buf[k]; return s; }
  const l2Error = (c, nrm, N) => { let s = nrm; for (let k = 0; k <= N; k++) s -= c[k] * c[k]; return Math.sqrt(Math.max(0, s)); };
  // classical (unnormalised) polynomials, for the formulas the reader knows
  function legendreP(n, x) { let p0 = 1, p1 = x; if (n === 0) return 1; for (let k = 1; k < n; k++) { const p2 = ((2 * k + 1) * x * p1 - k * p0) / (k + 1); p0 = p1; p1 = p2; } return p1; }
  function chebT(n, x) { let t0 = 1, t1 = x; if (n === 0) return 1; for (let k = 1; k < n; k++) { const t2 = 2 * x * t1 - t0; t0 = t1; t1 = t2; } return t1; }
  function hermiteH(n, x) { let h0 = 1, h1 = 2 * x; if (n === 0) return 1; for (let k = 1; k < n; k++) { const h2 = 2 * x * h1 - 2 * k * h0; h0 = h1; h1 = h2; } return h1; }

  /* ---- 3. Bessel functions, drum modes, spherical harmonics ---- */
  function besselJ(m, x) {
    const N = 96; let s = 0;
    for (let i = 0; i < N; i++) { const t = (TAU * i) / N; s += Math.cos(m * t - x * Math.sin(t)); }
    return s / N;
  }
  const ZC = new Map();
  function besselZeros(m, count) {
    const key = m + ':' + count; if (ZC.has(key)) return ZC.get(key);
    const z = []; let a = m === 0 ? 0.5 : m, fa = besselJ(m, a);
    for (let x = a + 0.05; z.length < count; x += 0.05) {
      const fb = besselJ(m, x);
      if (fa * fb < 0) { let lo = x - 0.05, hi = x, flo = fa; for (let k = 0; k < 60; k++) { const mid = (lo + hi) / 2, fm = besselJ(m, mid); if ((fm < 0) === (flo < 0)) { lo = mid; flo = fm; } else hi = mid; } z.push((lo + hi) / 2); }
      fa = fb;
    }
    ZC.set(key, z); return z;
  }
  // squared norm of J_m(j r) on [0, 1] with weight r is J_{m+1}(j)^2 / 2; this is the same with the angular factor cos(m theta)
  const modeNorm = (m, j) => (m === 0 ? PI : PI / 2) * Math.pow(besselJ(m + 1, j), 2);
  // log Gamma (Lanczos, g = 7), for Bessel functions of non-integer order
  const LC = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  function lgamma(z) {
    if (z < 0.5) return Math.log(PI / Math.abs(Math.sin(PI * z))) - lgamma(1 - z);
    z -= 1; let a = LC[0]; const t = z + 7.5; for (let i = 1; i < 9; i++) a += LC[i] / (z + i);
    return 0.5 * Math.log(TAU) + (z + 0.5) * Math.log(t) - t + Math.log(a);
  }
  // J_nu(x) for nu >= 0: the integral for integer orders, the power series otherwise (accurate to about 1e-9 for x <= 20)
  function besselJnu(nu, x) {
    if (Math.abs(nu - Math.round(nu)) < 1e-12) return besselJ(Math.round(nu), x);
    if (x <= 0) return 0;
    let term = Math.exp(nu * Math.log(x / 2) - lgamma(nu + 1)), s = term; const q = -(x * x) / 4;
    for (let k = 1; k < 300; k++) { term *= q / (k * (k + nu)); s += term; if (Math.abs(term) < 1e-17 * Math.max(1e-300, Math.abs(s)) && k > x) break; }
    return s;
  }
  const GL16 = gaussLegendre(16), GL40 = gaussLegendre(40);
  const glInt = (f, a, b, G) => { const m = (a + b) / 2, r = (b - a) / 2; let s = 0; for (let i = 0; i < G.x.length; i++) s += G.w[i] * f(m + r * G.x[i]); return s * r; };
  // Y_m(x), integer m >= 0, x > 0: (1/pi) int_0^pi sin(x sin t - m t) dt - (1/pi) int_0^inf (e^{mt} + (-1)^m e^{-mt}) e^{-x sinh t} dt
  function besselY(m, x) {
    let a = 0; for (let k = 0; k < 4; k++) a += glInt((t) => Math.sin(x * Math.sin(t) - m * t), (k * PI) / 4, ((k + 1) * PI) / 4, GL40);
    let T = 1; while (x * Math.sinh(T) - m * T < 45) T += 0.5;
    const sg = m % 2 ? -1 : 1; let b = 0;
    for (let t0 = 0; t0 < T; t0 += 0.5) b += glInt((t) => (Math.exp(m * t - x * Math.sinh(t)) + sg * Math.exp(-m * t - x * Math.sinh(t))), t0, Math.min(T, t0 + 0.5), GL16);
    return (a - b) / PI;
  }
  const besselAsym = (m, x) => Math.sqrt(2 / (PI * x)) * Math.cos(x - (m * PI) / 2 - PI / 4);
  // zeros j_{nu,n} for nu on a grid, followed by continuity (each zero increases with nu)
  function zeroCurves(nuMax = 6, xMax = 20, dnu = 0.1) {
    const out = [];
    for (let k = 0; k <= Math.round(nuMax / dnu); k++) {
      const nu = k * dnu, zs = []; let a = Math.max(0.05, nu * 0.9), fa = besselJnu(nu, a);
      for (let x = a + 0.05; x <= xMax + 1e-9; x += 0.05) { const fb = besselJnu(nu, x); if (fa * fb < 0) { let lo = x - 0.05, hi = x, flo = fa; for (let it = 0; it < 40; it++) { const mid = (lo + hi) / 2, fm = besselJnu(nu, mid); if ((fm < 0) === (flo < 0)) { lo = mid; flo = fm; } else hi = mid; } zs.push((lo + hi) / 2); } fa = fb; }
      out.push({ nu, zs });
    }
    return out;
  }
  // Gram matrices of J_m(j_{mn} r), n = 1..K, on [0, 1] with the weight r and without it, normalised to unit diagonal
  function besselGram(m, K = 6) {
    const z = besselZeros(m, K), G = gaussLegendre(60);
    const ip = (a, b, wt) => { let s = 0; for (let i = 0; i < 60; i++) { const r = (G.x[i] + 1) / 2; s += 0.5 * G.w[i] * (wt ? r : 1) * besselJ(m, a * r) * besselJ(m, b * r); } return s; };
    const mk = (wt) => { const M0 = z.map((a) => z.map((b) => ip(a, b, wt))); return M0.map((row, i) => row.map((x, j) => x / Math.sqrt(M0[i][i] * M0[j][j]))); };
    return { W: mk(true), U: mk(false), z };
  }
  // associated Legendre P_l^m(x), no Condon-Shortley phase, m >= 0
  function assocP(l, m, x) {
    let pmm = 1; const s = Math.sqrt(Math.max(0, 1 - x * x));
    for (let i = 1; i <= m; i++) pmm *= (2 * i - 1) * s;
    if (l === m) return pmm;
    let p1 = x * (2 * m + 1) * pmm; if (l === m + 1) return p1;
    let p0 = pmm;
    for (let ll = m + 2; ll <= l; ll++) { const p2 = ((2 * ll - 1) * x * p1 - (ll + m - 1) * p0) / (ll - m); p0 = p1; p1 = p2; }
    return p1;
  }
  const factRatio = (l, m) => { let r = 1; for (let k = l - m + 1; k <= l + m; k++) r /= k; return r; };   // (l-m)!/(l+m)!
  const ylmNorm = (l, m) => Math.sqrt(((2 * l + 1) / (4 * PI)) * factRatio(l, m)) * (m === 0 ? 1 : Math.SQRT2);
  // the real spherical harmonic N P_l^m(cos theta) cos(m phi), normalised on the sphere
  const ylm = (l, m, th, ph) => ylmNorm(l, m) * assocP(l, m, Math.cos(th)) * (m === 0 ? 1 : Math.cos(m * ph));
  function legendreZeros(l, m) { // zeros of P_l^m(cos theta) for theta in (0, pi)
    const z = [], n = 2000; let a = 1e-9, fa = assocP(l, m, Math.cos(a));
    for (let i = 1; i <= n; i++) { const b = (PI * i) / n - (i === n ? 1e-9 : 0), fb = assocP(l, m, Math.cos(b)); if (fa * fb < 0) { let lo = a, hi = b, flo = fa; for (let k = 0; k < 60; k++) { const mid = (lo + hi) / 2, fm = assocP(l, m, Math.cos(mid)); if ((fm < 0) === (flo < 0)) { lo = mid; flo = fm; } else hi = mid; } z.push((lo + hi) / 2); } a = b; fa = fb; }
    return z;
  }

  const M = { DENS, rho, rhoMax, sqrtRhoInt, bcPhase, target, prufer, slEigen, slEigenvalues, shoot, missOf, interiorZeros, slGram, invSqEigen, robinUniform,
    gaussLegendre, basisVals, weight, targetU, targetX, coeffs, partialSum, l2Error, legendreP, chebT, hermiteH, KMAX, HS,
    besselJ, besselZeros, modeNorm, lgamma, besselJnu, besselY, besselAsym, zeroCurves, besselGram, assocP, ylmNorm, ylm, legendreZeros };
  (window.LabModels = window.LabModels || {})['special-functions'] = M;

  /* ================= 1. Sturm-Liouville problems by shooting ================= */
  const kx = (k) => (Math.abs(k - 1) < 1e-9 ? 'x' : fmt(k, 1) + 'x');
  const RHO_TEX = [tx`\rho(x)=1`, (k) => tx`\rho(x)=1+${kx(k)}`, (k) => tx`\rho(x)=(1+${kx(k)})^{-2}`];
  const rhoTex = (dens, kap) => (dens === 0 || kap < 1e-9 ? RHO_TEX[0] : RHO_TEX[dens](kap));
  const BC_TEX = [tx`y(1)=0`, tx`y'(1)=0`, (h) => tx`y'(1)+${fmt(h, 1)}\,y(1)=0`];
  const bcTex = (bc, h) => (bc === 2 ? BC_TEX[2](h) : BC_TEX[bc]);
  const BC_NAME = [['fixed end', '固定端'], ['free end', '自由端'], ['end on a spring', 'ばねにつながれた端']];
  const NMODES = 8;
  D['specfn-sturm-shooting'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const P = { dens: clamp(Math.round(v.dens), 0, 2), kap: Math.round(v.kap * 10) / 10, bc: clamp(Math.round(v.bc), 0, 2), h: Math.round(v.h * 10) / 10 };
      const n = clamp(Math.round(v.n), 1, NMODES), key = [P.dens, P.kap, P.bc, P.h].join(':');
      if (st.key !== key) { st.key = key; st.eig = slEigenvalues(P, NMODES + 1); st.gram = slGram(P, st.eig); st.curve = null; st.trial = null; }
      const eig = st.eig, lam = eig[n - 1], S0 = sqrtRhoInt(P.dens, P.kap);
      if (st.trial == null || st.trialN !== n) { st.trialN = n; st.trial = Math.pow((Math.sqrt(eig[n - 1]) + Math.sqrt(eig[n])) / 2, 2); }
      const smax = (Math.sqrt(eig[NMODES - 1]) / PI) * 1.07 + 0.15;
      if (!st.curve) st.curve = L.sample(0.02, smax, 150, (s) => { const l = (s * PI) ** 2; return [s, prufer(l, P.dens, P.kap) / PI]; });
      const ef = shoot(lam, P.dens, P.kap), amp = Math.max(...ef.map((p) => Math.abs(p[1]))), sc = 1 / amp;
      const zeros = interiorZeros(ef), YMAX = 1.32, clip = (y) => clamp(y, -YMAX, YMAX);

      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The string \(-y''=\lambda\rho(x)\,y\), held at \(x=0\), with a ${BC_NAME[P.bc][0]} at \(x=1\). Every shot leaves \(x=0\) with the same slope \(y'(0)=1\); only \(\lambda\) changes. Blue: the eigenfunction \(y_${n}\) with its ${n - 1} interior zeros. Orange: the shot at the trial \(\lambda\). The shaded strip is the density.`, tx`弦 \(-y''=\lambda\rho(x)\,y\) を \(x=0\) で固定し、\(x=1\) を${BC_NAME[P.bc][1]}にしたものです。どの試し打ちも \(x=0\) から同じ傾き \(y'(0)=1\) で出発し、変わるのは \(\lambda\) だけです。青は固有関数 \(y_${n}\) で、内部の零点が ${n - 1} 個あります。オレンジは試しの \(\lambda\) での試し打ちです。陰をつけた帯は密度です。`));
      const g1 = L.h('div', '', c1), ah = L.h('div', '', c1);
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The Prüfer angle \(\theta(1;\lambda)\), defined by \(y=r\sin\theta\), climbs steadily as \(\lambda\) grows; \(y\) has a zero each time \(\theta\) passes a multiple of \(\pi\). An eigenvalue is a crossing of a dashed level, where the boundary condition at \(x=1\) holds. Drag the gold point to shoot by hand.`, tx`プリューファー角 \(\theta(1;\lambda)\)（\(y=r\sin\theta\) で定めます）は、\(\lambda\) とともに単調に増えます。\(\theta\) が \(\pi\) の倍数を通るたびに \(y\) に零点が一つできます。固有値は破線の高さを横切るところで、そこで \(x=1\) の境界条件が満たされます。金色の点をドラッグすると、手で試し打ちができます。`));
      const g2 = L.h('div', '', c2), g3 = L.h('div', '', c2), leg = L.h('div', '', ctx.host);

      // the string
      const f = L.fig(g1, { x: [-0.04, 1.06], y: [-1.95, 1.45], aspect: 0.8, maxH: 440, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
      const rmax = Math.max(...L.sample(0, 1, 40, (x) => rho(P.dens, P.kap, x)).map((q) => q[1]));
      f.area(L.sample(0, 1, 80, (x) => [x, -1.9 + (0.42 * rho(P.dens, P.kap, x)) / rmax]), { base: -1.9, c: 'c3', fo: 0.35 });
      f.text(0.03, -1.9 + 0.5, tx`\(${rhoTex(P.dens, P.kap)}\)`, { anchor: 'start', small: true, layer: 'main' });
      f.hline(0, { c: 'muted', w: 1 });
      f.seg([-0.008, -1.35], [-0.008, 1.35], { c: 'ink', w: 3 });
      const yEnd = clip(ef[ef.length - 1][1] * sc);
      if (P.bc === 0) { f.seg([1, -1.35], [1, 1.35], { c: 'ink', w: 3 }); }
      else if (P.bc === 1) { f.seg([1.012, -1.35], [1.012, 1.35], { c: 'muted', w: 2 }); f.circle(1.0, yEnd, 0.028, { c: 'ink', w: 1.6 }); }
      else { const zz = L.seq(13, (i) => [1 + (i % 2 ? 0.022 : -0.022) * (i > 0 && i < 12 ? 1 : 0), yEnd + ((-1.35 - yEnd) * i) / 12]); f.line(zz, { c: 'ink', w: 1.4 }); f.seg([0.96, -1.35], [1.04, -1.35], { c: 'ink', w: 2.4 }); }
      f.line(ef.map((p) => [p[0], clip(p[1] * sc)]), { c: 'c1', w: 2.8 });
      for (const z of zeros) f.dot(z, 0, { c: 'c1', r: 4.5, hollow: true, layer: 'main' });
      if (zeros.length) f.text(zeros[0], 0, T(`${zeros.length} zero${zeros.length > 1 ? 's' : ''}`, `零点 ${zeros.length} 個`), { dy: 18, anchor: 'start', dx: 4, small: true, layer: 'main' });
      const drawShot = (l, o) => { const sh = shoot(l, P.dens, P.kap, 160); f.line(sh.map((p) => [p[0], clip(p[1] * sc)]), o); return sh; };
      const trialShot = drawShot(st.trial, { c: 'c2', w: 2, layer: 'over' });

      // the Pruefer angle
      const phi = (l) => bcPhase(P.bc, P.h, l);
      const fp = L.fig(g2, { x: [0, smax], y: [0, NMODES + 0.6], aspect: 0.72, maxH: 340, xlabel: tx`\(\sqrt{\lambda}/\pi\)`, ylabel: tx`\(\theta(1;\lambda)/\pi\)` });
      for (let k = 1; k <= NMODES; k++) { const yv = (target(k, P.bc, P.h, eig[k - 1])) / PI; fp.seg([0, yv], [smax, yv], { c: 'muted', w: 1, dash: '4 4' }); }
      fp.line(st.curve, { c: 'c4', w: 2.6 });
      eig.slice(0, NMODES).forEach((l, i) => { const s = Math.sqrt(l) / PI, yv = target(i + 1, P.bc, P.h, l) / PI; fp.dot(s, yv, { c: 'c1', r: i + 1 === n ? 6 : 3.6, layer: 'main' }); });
      fp.text(Math.sqrt(lam) / PI, target(n, P.bc, P.h, lam) / PI, tx`\(\lambda_${n}\)`, { anchor: 'end', dx: -8, dy: -8, small: true, layer: 'main' });
      const sTr = Math.sqrt(st.trial) / PI, thTr = prufer(st.trial, P.dens, P.kap) / PI;
      fp.handle(sTr, thTr, { c: 'hl', axis: 'x', bounds: [0.05, smax - 0.02, 0, NMODES + 0.6], label: T('trial eigenvalue', '試しの固有値'), onDrag: (x) => {
        let l = (x * PI) ** 2;
        const near = eig.slice(0, NMODES).findIndex((e) => Math.abs(Math.sqrt(e) / PI - x) < 0.035);
        if (near >= 0) { l = eig[near]; st.trial = l; st.trialN = near + 1; ctx.set('n', near + 1); return; }
        st.trial = l; ctx.redraw();
      } });

      // orthogonality: two Gram matrices
      const G = st.gram, K = G.W.length;
      const fg = L.fig(g3, { x: [-0.2, 2 * K + 2.2], y: [-0.25, K + 1.25], equal: true, axes: false, grid: false, maxH: 190 });
      const grid = (M0, x0, title) => {
        for (let i = 0; i < K; i++) for (let j = 0; j < K; j++) { const val = M0[i][j], c = val >= 0 ? 'pos' : 'neg'; fg.rect(x0 + j, K - 1 - i, 1, 1, { c, fill: c, fo: Math.min(1, Math.abs(val)) * 0.92, nostroke: true }); }
        fg.rect(x0, 0, K, K, { c: 'muted', w: 1 });
        fg.text(x0 + K / 2, K, title, { dy: -6, small: true, layer: 'main' });
      };
      grid(G.W, 0, T(tx`\(\int\rho\,y_iy_j\)`, tx`\(\int\rho\,y_iy_j\)`));
      grid(G.U, K + 2, T(tx`\(\int y_iy_j\) (no weight)`, tx`\(\int y_iy_j\)（重みなし）`));
      const offW = Math.max(...G.W.flatMap((r, i) => r.filter((_, j) => j !== i).map(Math.abs))), offU = Math.max(...G.U.flatMap((r, i) => r.filter((_, j) => j !== i).map(Math.abs)));

      // shooting by bisection, animated
      st.anim = L.animator(ah, (dt, t, lab) => {
        const steps = 9, k = Math.min(steps, Math.floor(t / 0.55));
        f.clear('over'); fp.clear('over');
        if (k >= steps) { drawShot(st.trial, { c: 'c2', w: 2, layer: 'over' }); lab.textContent = T(`λ${n} found`, `λ${n} が見つかりました`); return false; }
        let lo = n === 1 ? 0.25 * eig[0] : eig[n - 2], hi = eig[n]; const g = (l) => prufer(l, P.dens, P.kap) - target(n, P.bc, P.h, l);
        const hist = [];
        for (let i = 0; i <= k; i++) { const mid = (lo + hi) / 2; hist.push(mid); if (i < k) { if (g(mid) < 0) lo = mid; else hi = mid; } }
        hist.forEach((l, i) => drawShot(l, { c: i === hist.length - 1 ? 'c2' : 'muted', w: i === hist.length - 1 ? 2.2 : 1, op: i === hist.length - 1 ? 1 : 0.35 + (0.5 * i) / hist.length, layer: 'over' }));
        fp.rect(Math.sqrt(lo) / PI, 0, (Math.sqrt(hi) - Math.sqrt(lo)) / PI, NMODES + 0.6, { c: 'c2', fill: 'c2', fo: 0.12, nostroke: true, layer: 'over' });
        const l = hist[hist.length - 1];
        fp.dot(Math.sqrt(l) / PI, prufer(l, P.dens, P.kap) / PI, { c: 'c2', r: 5, layer: 'over' });
        lab.textContent = T(`bisection step ${k + 1}: λ = ${fmt(l, 3)}`, `二分法 ${k + 1} 回目：λ = ${fmt(l, 3)}`);
        return true;
      }, { autoplay: false, once: true, initialT: 99, playLabel: T('Shoot', '試し打ち') });

      L.legend(leg, [{ c: 'c1', label: T(tx`eigenfunction \(y_${n}\), scaled to height 1`, tx`固有関数 \(y_${n}\)（高さ 1 に拡大縮小）`) }, { c: 'c2', label: T(tx`shot at the trial \(\lambda\), same scale`, tx`試しの \(\lambda\) での試し打ち（同じ縮尺）`) }, { c: 'c4', label: T(tx`Prüfer angle \(\theta(1;\lambda)\)`, tx`プリューファー角 \(\theta(1;\lambda)\)`) }, { c: 'c3', kind: 'fill', label: T('density', '密度') }, { c: 'pos', kind: 'fill', label: T('positive overlap', '正の重なり') }, { c: 'neg', kind: 'fill', label: T('negative overlap', '負の重なり') }]);
      const wkb = Math.pow(((n - 1) * PI + phi(lam)) / S0, 2), miss = missOf(trialShot, P.bc, P.h), trZ = interiorZeros(trialShot).length;
      ctx.readout([
        { k: T(tx`eigenvalue \(\lambda_${n}\)`, tx`固有値 \(\lambda_${n}\)`), v: tx`\(${fmt(lam, 4)}\)`, tone: 'key' },
        { k: T(tx`asymptotic \(\bigl((n-1)\pi+\varphi\bigr)^2/\bigl(\int_0^1\!\sqrt\rho\bigr)^2\)`, tx`漸近形 \(\bigl((n-1)\pi+\varphi\bigr)^2/\bigl(\int_0^1\!\sqrt\rho\bigr)^2\)`), v: tx`\(${fmt(wkb, 3)}\ \ (${fmt((100 * (wkb - lam)) / lam, 2)}\,\%)\)` },
        { k: T('interior zeros', '内部の零点'), v: tx`\(${zeros.length}=n-1\)` },
        { k: T(tx`trial \(\lambda\), its zeros, the miss at \(x=1\)`, tx`試しの \(\lambda\)、その零点、\(x=1\) でのずれ`), v: tx`\(${fmt(st.trial, 3)}\), \(${trZ}\), \(${fmt(miss, 4)}\)`, tone: Math.abs(st.trial - lam) < 1e-9 ? 'good' : 'warn' },
        { k: T('largest off-diagonal overlap: weighted, unweighted', '非対角の最大の重なり：重みあり、重みなし'), v: tx`\(${fmt(offW, 5)}\), \(${fmt(offU, 3)}\)` },
      ], P.dens === 0 || P.kap < 1e-9
        ? T(tx`Uniform string: \(y_n=\sin(\sqrt{\lambda_n}\,x)\), and ${P.bc === 0 ? tx`\(\lambda_n=n^2\pi^2\)` : P.bc === 1 ? tx`\(\lambda_n=(n-\tfrac12)^2\pi^2\)` : tx`\(\sqrt\lambda\cot\sqrt\lambda=-h\)`}. With constant density the weight is invisible, so both Gram matrices are the identity.`, tx`一様な弦では \(y_n=\sin(\sqrt{\lambda_n}\,x)\) で、${P.bc === 0 ? tx`\(\lambda_n=n^2\pi^2\)` : P.bc === 1 ? tx`\(\lambda_n=(n-\tfrac12)^2\pi^2\)` : tx`\(\sqrt\lambda\cot\sqrt\lambda=-h\)`} です。密度が一定なら重みは見えないので、二つのグラム行列はどちらも単位行列です。`)
        : T(tx`The eigenfunctions are orthogonal with the weight \(\rho\) (left matrix, the identity to quadrature accuracy) but not without it (right). They crowd toward the heavy end: the local wavelength is \(2\pi/\sqrt{\lambda\rho(x)}\).`, tx`固有関数は重み \(\rho\) について直交しますが（左の行列、求積の精度で単位行列）、重みなしでは直交しません（右）。固有関数は重い側に詰まります。局所的な波長は \(2\pi/\sqrt{\lambda\rho(x)}\) だからです。`));
    },
  };

  /* ================= 2. orthogonal polynomials and series ================= */
  const BNAME = [['Legendre', 'ルジャンドル'], ['Chebyshev', 'チェビシェフ'], ['Hermite', 'エルミート']];
  const PHI_TEX = [tx`\varphi_k=\sqrt{\tfrac{2k+1}{2}}\,P_k`, tx`\varphi_k=\sqrt{\tfrac{2}{\pi}}\,T_k\ (k\ge1)`, tx`\varphi_k=H_k/\sqrt{2^kk!\sqrt\pi}`];
  const W_TEX = [tx`w(x)=1`, tx`w(x)=1/\sqrt{1-x^2}`, tx`w(x)=e^{-x^2}`];
  const TNAME = [['your curve', 'あなたの曲線'], [tx`\(|x|\)`, tx`\(|x|\)`], [tx`\(\operatorname{sign}x\)`, tx`\(\operatorname{sign}x\)`], [tx`\(1/(1+25x^2)\)`, tx`\(1/(1+25x^2)\)`]];
  const DEFAULT_PTS = [0.15, -0.55, 0.85, 0.05, 0.6];
  D['specfn-orthogonal-series'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const b = clamp(Math.round(v.basis), 0, 2), t = clamp(Math.round(v.tgt), 0, 3), N = clamp(Math.round(v.N), 0, KMAX);
      if (!st.pts) st.pts = DEFAULT_PTS.slice();
      const pts = st.pts, { c, nrm } = coeffs(b, t, pts), sx = b === 2 ? HS : 1, X0 = b === 2 ? -4.6 : -1, X1 = -X0;
      const err = l2Error(c, nrm, N), buf = new Float64Array(KMAX + 1);
      const fT = (x) => targetX(b, t, x, pts), SN = (x, k) => partialSum(b, c, k, x, buf);
      let maxE = 0; for (let i = 0; i <= 400; i++) { const x = -sx + (2 * sx * i) / 400; if (t === 2 && Math.abs(x) < 1e-9) continue; maxE = Math.max(maxE, Math.abs(SN(x, N) - fT(x))); }

      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The target \(f\) (black) and its ${BNAME[b][0]} partial sum \(S_N=\sum_{k\le N}c_k\varphi_k\) with \(N=${N}\) (blue). The shaded hump is the weight \(${W_TEX[b]}\): the series is the best fit in the norm that weight defines.${t === 0 ? ' Drag the five gold points to reshape the target.' : ''}${b === 2 ? tx` The target is stretched to \([-3,3]\) and held constant beyond. Where \(e^{-x^2}\) is negligible the norm does not see the error, so far out the partial sum is free to wander.` : ''}`, tx`目標の関数 \(f\)（黒）と、その${BNAME[b][1]}部分和 \(S_N=\sum_{k\le N}c_k\varphi_k\)（\(N=${N}\)、青）です。陰をつけた山は重み \(${W_TEX[b]}\) で、級数はこの重みが定めるノルムでの最良の近似です。${t === 0 ? '金色の 5 点をドラッグすると目標の形が変わります。' : ''}${b === 2 ? tx`目標は \([-3,3]\) に引き伸ばし、その外では一定にしています。\(e^{-x^2}\) が無視できるところではノルムは誤差を見ないので、遠くでは部分和は自由にさまよいます。` : ''}`));
      const g1 = L.h('div', '', c1), ah = L.h('div', '', c1);
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The coefficients \(c_k=\int f\,\varphi_k\,w\,dx\) on a logarithmic scale, in the orthonormal basis \(${PHI_TEX[b]}\). Their decay is the smoothness of \(f\): a kink gives a power law, a jump a slower one, and a function analytic near the interval a straight line on this scale.`, tx`係数 \(c_k=\int f\,\varphi_k\,w\,dx\) を対数目盛りで描いています。基底は正規直交化した \(${PHI_TEX[b]}\) です。係数の減り方は \(f\) の滑らかさそのものです。折れ目があればべき乗で、跳びがあればもっとゆっくり減り、区間の近くで解析的な関数ならこの目盛りで直線になります。`));
      const g2 = L.h('div', '', c2), leg = L.h('div', '', ctx.host);

      const f = L.fig(g1, { x: [X0, X1], y: [-1.75, 1.6], aspect: 0.78, maxH: 440, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
      // the weight, scaled into a strip at the bottom
      const wcap = b === 1 ? 4 : 1;
      f.area(L.sample(b === 1 ? -0.999 : X0, b === 1 ? 0.999 : X1, 240, (x) => [x, -1.72 + (0.55 * Math.min(wcap, weight(b, x))) / wcap]), { base: -1.72, c: 'c3', fo: 0.3 });
      f.text(b === 0 ? X0 + 0.04 * (X1 - X0) : 0, -1.72 + (b === 2 ? 0.66 : 0.62), tx`\(${W_TEX[b]}\)`, { anchor: b === 0 ? 'start' : 'middle', small: true, layer: 'main' });
      if (b !== 2) { f.vline(-1, { c: 'muted', w: 1, dash: '3 4' }); f.vline(1, { c: 'muted', w: 1, dash: '3 4' }); }
      f.hline(0, { c: 'muted', w: 1 });
      const tPts = t === 2 ? [L.sample(X0, -1e-9, 120, (x) => [x, fT(x)]), L.sample(1e-9, X1, 120, (x) => [x, fT(x)])] : [L.sample(X0, X1, 400, (x) => [x, fT(x)])];
      for (const tp of tPts) f.line(tp, { c: 'ink', w: 2.2 });
      const drawS = (k, o) => f.line(L.sample(X0, X1, 360, (x) => [x, clamp(SN(x, k), -1.7, 1.58)]), o);
      drawS(N, { c: 'c1', w: 2.8, layer: 'over' });
      if (t === 0) UPTS.forEach((u, i) => f.handle(u * sx, pts[i], { c: 'hl', axis: 'y', bounds: [u * sx, u * sx, -1.2, 1.2], label: T(`target point ${i + 1}`, `目標の点 ${i + 1}`), onDrag: (x, y) => { st.pts[i] = Math.round(clamp(y, -1.2, 1.2) * 100) / 100; ctx.redraw(); } }));

      // the coefficients
      const LO = -6, fc = L.fig(g2, { x: [-0.8, KMAX + 0.8], y: [LO, 0.6], aspect: 0.86, maxH: 440, xlabel: tx`\(k\)`, ylabel: tx`\(\log_{10}|c_k|\)` });
      const bars = (upto, hlk) => { for (let k = 0; k <= KMAX; k++) { const a = Math.abs(c[k]); if (a < Math.pow(10, LO)) continue; const top = Math.min(0.6, Math.log10(a)); fc.rect(k - 0.36, LO, 0.72, top - LO, { c: k === hlk ? 'hl' : k <= upto ? 'c1' : 'muted', fill: k === hlk ? 'hl' : k <= upto ? 'c1' : 'muted', fo: k <= upto ? 0.85 : 0.35, nostroke: true, layer: 'over' }); } };
      bars(N, -1);
      fc.vline(N + 0.5, { c: 'c2', w: 1.4, dash: '4 3' });
      fc.text(N + 0.5, 0.6, tx`\(N=${N}\)`, { anchor: N > KMAX - 8 ? 'end' : 'start', dx: N > KMAX - 8 ? -5 : 5, dy: 14, small: true, layer: 'main' });
      // reference decay rates: k^-2 for a kink, k^-1 for a jump (through the first non-zero tail coefficient)
      const showRef = t !== 3 && b !== 2;
      if (showRef) { const p = t === 2 ? 1 : 2; let ref = 0; for (let k = 6; k <= KMAX; k++) ref = Math.max(ref, Math.abs(c[k]) * Math.pow(k, p)); if (ref > 0) fc.line(L.sample(4, KMAX, 60, (k) => [k, Math.log10(ref / Math.pow(k, p))]), { c: 'c2', w: 1.4, dash: '6 4' }); }

      st.anim = L.animator(ah, (dt, tt, lab) => {
        const k = Math.min(N, Math.floor(tt / 0.4));
        f.clear('over'); fc.clear('over');
        drawS(k, { c: 'c1', w: 2.8, layer: 'over' }); bars(k, k < N ? k : -1);
        lab.textContent = T(`N = ${k}, error ${fmt(l2Error(c, nrm, k), 4)}`, `N = ${k}、誤差 ${fmt(l2Error(c, nrm, k), 4)}`);
        return k < N;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Add terms', '項を加える') });

      L.legend(leg, [{ c: 'ink', label: T(tx`target \(f\)`, tx`目標 \(f\)`) }, { c: 'c1', label: T(tx`partial sum \(S_N\)`, tx`部分和 \(S_N\)`) }, { c: 'c3', kind: 'fill', label: T('weight', '重み') }, ...(showRef ? [{ c: 'c2', dash: true, label: T(tx`envelope \(C\,k^{-${t === 2 ? 1 : 2}}\) (${t === 2 ? 'jump' : 'kink'})`, tx`包絡線 \(C\,k^{-${t === 2 ? 1 : 2}}\)（${t === 2 ? '跳び' : '折れ目'}）`) }] : [])]);
      const sumSq = c.slice(0, N + 1).reduce((s, q) => s + q * q, 0);
      ctx.readout([
        { k: T(tx`basis, weight`, tx`基底、重み`), v: T(BNAME[b][0], BNAME[b][1]) + tx`, \(${W_TEX[b]}\)` },
        { k: T(tx`last coefficient \(c_N\)`, tx`最後の係数 \(c_N\)`), v: tx`\(${Math.abs(c[N]) < 5e-7 ? '0' : fmt(c[N], 5)}\)` },
        { k: T(tx`Bessel: \(\sum_{k\le N}c_k^2\le\|f\|_w^2\)`, tx`ベッセル：\(\sum_{k\le N}c_k^2\le\|f\|_w^2\)`), v: tx`\(${fmt(sumSq, 5)}\le${fmt(nrm, 5)}\)` },
        { k: T(tx`weighted error \(\|f-S_N\|_w\)`, tx`重みつき誤差 \(\|f-S_N\|_w\)`), v: tx`\(${fmt(err, 5)}\)`, tone: 'key' },
        { k: T(b === 2 ? tx`largest error on \([-3,3]\)` : tx`largest error on \([-1,1]\)`, b === 2 ? tx`\([-3,3]\) での最大誤差` : tx`\([-1,1]\) での最大誤差`), v: tx`\(${fmt(maxE, 4)}\)`, tone: t === 2 ? 'warn' : undefined },
      ], t === 2 ? T(tx`A jump: the series converges in the mean, the error norm falls like \(N^{-1/2}\) or slower, but the overshoot beside the jump does not shrink in height. It is the Gibbs phenomenon again, in a polynomial basis.`, tx`跳びがあると、級数は平均の意味では収束し、誤差のノルムは \(N^{-1/2}\) 程度かそれより遅く減りますが、跳びのそばの行き過ぎの高さは小さくなりません。多項式の基底で起こるギブス現象です。`)
        : t === 3 ? (b === 1 ? T(tx`The Runge function is analytic on \([-1,1]\) with poles at \(\pm i/5\), so its Chebyshev coefficients fall geometrically, like \(\varrho^{-k}\) with \(\varrho=(1+\sqrt{26})/5\approx1.22\): a straight line here.`, tx`ルンゲ関数は \([-1,1]\) 上で解析的で、極は \(\pm i/5\) にあるので、チェビシェフ係数は \(\varrho=(1+\sqrt{26})/5\approx1.22\) として \(\varrho^{-k}\) のように幾何級数的に減ります。この図では直線です。`) : T('A smooth target: the coefficients fall faster than any power, and a handful of terms already hold almost all of the norm.', '滑らかな目標です。係数はどんなべき乗よりも速く減り、わずかな項でノルムのほとんどが尽くされます。'))
          : T(tx`Odd coefficients vanish for an even target, since \(\varphi_k(-x)=(-1)^k\varphi_k(x)\). Every term added lowers the weighted error: \(\|f-S_N\|_w^2=\|f\|_w^2-\sum_{k\le N}c_k^2\), Parseval's identity for a truncated series.`, tx`偶関数の目標では奇数番目の係数が 0 になります。\(\varphi_k(-x)=(-1)^k\varphi_k(x)\) だからです。項を一つ加えるごとに重みつき誤差は下がります。\(\|f-S_N\|_w^2=\|f\|_w^2-\sum_{k\le N}c_k^2\) は、打ち切った級数でのパーセバルの等式です。`));
    },
  };

  /* ================= 3. spherical harmonics and Bessel functions (3D) ================= */
  const SX = 0.2, SV = 0.5, SZ = 1.0, XMAX = 20, NUMAX = 6;    // the Bessel surface: x in [0, 20], nu in [0, 6]
  const phiTex = (m) => (m === 0 ? '' : m === 1 ? tx`\cos\varphi` : tx`\cos ${m}\varphi`);
  const phaseTex = (m) => (m === 0 ? tx`x-\pi/4` : m === 1 ? tx`x-\pi/2-\pi/4` : tx`x-${m}\pi/2-\pi/4`);
  const besEqTex = (m) => (m === 0 ? tx`x^2y''+xy'+x^2y=0` : tx`x^2y''+xy'+(x^2-${m * m})y=0`);
  let ZCURVES = null;
  const zeroCurvesCached = () => ZCURVES || (ZCURVES = zeroCurves(NUMAX, XMAX, 0.1));
  function sphereState(v, st) {
    const l = clamp(Math.round(v.l), 0, 6), m = Math.min(clamp(Math.round(v.m), 0, 6), l);
    let ymax = 0; for (let i = 0; i <= 400; i++) ymax = Math.max(ymax, Math.abs(ylm(l, m, (PI * i) / 400, 0)));
    const pr = st.probe || (st.probe = [55 * DEG, 20 * DEG]);
    return { l, m, ymax, zeros: legendreZeros(l, m), probe: pr, yp: ylm(l, m, pr[0], pr[1]) };
  }
  function besselState(v) {
    const m = clamp(Math.round(v.m), 0, 6), xq = clamp(v.xq, 0.5, XMAX), zs = besselZeros(m, 8).filter((z) => z <= XMAX);
    return { m, xq, zs, J: besselJ(m, xq), Y: besselY(m, xq), A: besselAsym(m, xq), gram: besselGram(m, 6) };
  }
  function spherePanels(st, s, ctx) {
    st.g2.replaceChildren(); st.g2b.replaceChildren();
    const nP = (th) => (ylmNorm(s.l, s.m) * assocP(s.l, s.m, Math.cos(th))) / (s.ymax || 1);
    const fa = L.fig(st.g2, { x: [0, PI], y: [-1.12, 1.12], aspect: 0.52, maxH: 250, piX: true, xlabel: tx`\(\theta\)`, ylabel: tx`\(P_${s.l}^${s.m}(\cos\theta)\)` });
    fa.hline(0, { c: 'muted', w: 1 });
    fa.line(L.sample(0, PI, 200, (th) => [th, nP(th)]), { c: 'c1', w: 2.6 });
    s.zeros.forEach((z) => fa.dot(z, 0, { c: 'c1', r: 4.5, hollow: true, layer: 'main' }));
    fa.vline(s.probe[0], { c: 'hl', w: 1.6, dash: '4 3' });
    const fb = L.fig(st.g2b, { x: [0, TAU], y: [0, PI], aspect: 0.5, maxH: 240, xlabel: tx`\(\varphi\)`, ylabel: tx`\(\theta\)`, ticksX: [[0, '0'], [PI, 'π'], [TAU, '2π']], ticksY: [[0, 'π'], [PI / 2, 'π/2'], [PI, '0']] });
    fb.raster((x, y) => ylm(s.l, s.m, PI - y, x) / (s.ymax || 1), { cmap: 'div', res: 4 });
    s.zeros.forEach((z) => fb.hline(PI - z, { c: 'ink', w: 1.4 }));
    for (let i = 0; i < 2 * s.m; i++) fb.vline(((2 * i + 1) * PI) / (2 * s.m), { c: 'ink', w: 1.4 });
    fb.handle(s.probe[1], PI - s.probe[0], { c: 'hl', label: T('probe direction', 'プローブの方向'), bounds: [0, TAU, 0.02, PI - 0.02], onDrag: (x, y) => { st.probe = [PI - y, x]; ctx.redraw(); } });
  }
  function besselPanels(st, b, ctx) {
    st.g2.replaceChildren(); st.g2b.replaceChildren();
    const fa = L.fig(st.g2, { x: [0, XMAX], y: [-1.15, 1.15], aspect: 0.56, maxH: 260, xlabel: tx`\(x\)` });
    fa.hline(0, { c: 'muted', w: 1 });
    const clipY = (y) => (y < -1.15 ? NaN : y);
    fa.line(L.sample(0.6, XMAX, 240, (x) => [x, besselAsym(b.m, x)]), { c: 'c4', w: 1.6, dash: '5 4' });
    const yPts = L.sample(0.25, XMAX, 260, (x) => [x, besselY(b.m, x)]), segs = []; let cur = [];
    for (const q of yPts) { if (Number.isFinite(clipY(q[1]))) cur.push(q); else if (cur.length) { segs.push(cur); cur = []; } }
    if (cur.length) segs.push(cur); segs.forEach((sg) => fa.line(sg, { c: 'c3', w: 2 }));
    fa.line(L.sample(0, XMAX, 300, (x) => [x, besselJ(b.m, x)]), { c: 'c1', w: 2.6 });
    b.zs.forEach((z) => fa.dot(z, 0, { c: 'c1', r: 4, hollow: true, layer: 'main' }));
    fa.vline(b.xq, { c: 'hl', w: 1.4, dash: '4 3' });
    fa.handle(b.xq, b.J, { c: 'hl', axis: 'x', bounds: [0.5, XMAX, -1.15, 1.15], label: T('point x', '点 x'), onDrag: (x) => ctx.set('xq', Math.round(clamp(x, 0.5, XMAX) * 10) / 10) });
    const G = b.gram, K = G.W.length, fg = L.fig(st.g2b, { x: [-0.2, 2 * K + 2.2], y: [-0.25, K + 1.25], equal: true, axes: false, grid: false, maxH: 180 });
    const grid = (M0, x0, title) => {
      for (let i = 0; i < K; i++) for (let j = 0; j < K; j++) { const val = M0[i][j], c = val >= 0 ? 'pos' : 'neg'; fg.rect(x0 + j, K - 1 - i, 1, 1, { c, fill: c, fo: Math.min(1, Math.abs(val)) * 0.92, nostroke: true }); }
      fg.rect(x0, 0, K, K, { c: 'muted', w: 1 }); fg.text(x0 + K / 2, K, title, { dy: -6, small: true, layer: 'main' });
    };
    grid(G.W, 0, tx`\(\int_0^1 R_aR_b\,r\,dr\)`); grid(G.U, K + 2, T(tx`\(\int_0^1 R_aR_b\,dr\) (no weight)`, tx`\(\int_0^1 R_aR_b\,dr\)（重みなし）`));
  }
  D['specfn-harmonics-bessel'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2); st.cap3 = L.h('p', 'lab-cap', st.c2); st.g2b = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const kind = Math.round(v.kind) === 1 ? 1 : 0;
      st.ctx = ctx; st.kind = kind;
      if (kind === 0) {
        const s = sphereState(v, st); st.s = s;
        L.setText(st.cap1, T(tx`The real spherical harmonic \(Y_{${s.l}}^{${s.m}}\propto P_${s.l}^${s.m}(\cos\theta)${phiTex(s.m)}\), drawn as the surface at distance \(|Y|\) from the centre in each direction and coloured by its sign. It is an eigenfunction of the Laplacian on the sphere with eigenvalue \(-l(l+1)=${-s.l * (s.l + 1)}\). Drag the gold probe; the arrow's length is \(|Y|\) in that direction.`, tx`実球面調和関数 \(Y_{${s.l}}^{${s.m}}\propto P_${s.l}^${s.m}(\cos\theta)${phiTex(s.m)}\) を、各方向に中心から距離 \(|Y|\) の曲面として描き、符号で色分けしています。球面上のラプラシアンの固有関数で、固有値は \(-l(l+1)=${-s.l * (s.l + 1)}\) です。金色のプローブをドラッグしてください。矢印の長さがその方向の \(|Y|\) です。`));
        L.setText(st.cap2, T(tx`The polar factor. Its ${s.zeros.length} zero${s.zeros.length === 1 ? '' : 's'} inside \((0,\pi)\) are the nodal circles of latitude; there are always \(l-m\) of them.`, tx`極角方向の因子です。\((0,\pi)\) の内部にある ${s.zeros.length} 個の零点が緯線の節円で、その数はいつも \(l-m\) 個です。`));
        L.setText(st.cap3, T(tx`The same function on a map of the sphere, \(\varphi\) across and \(\theta\) down: \(l-m\) nodal latitudes and \(2m\) nodal meridians, which are \(m\) great circles through the poles. Drag the gold point.`, tx`同じ関数を球面の地図に描いたもので、横が \(\varphi\)、縦が \(\theta\) です。節線は \(l-m\) 本の緯線と \(2m\) 本の経線、つまり極を通る \(m\) 本の大円です。金色の点をドラッグしてください。`));
        spherePanels(st, s, ctx);
        st.leg.replaceChildren();
        L.legend(st.leg, [{ c: 'pos', kind: 'fill', label: T(tx`\(Y>0\)`, tx`\(Y>0\)`) }, { c: 'neg', kind: 'fill', label: T(tx`\(Y<0\)`, tx`\(Y<0\)`) }, { c: 'ink', label: T('nodal lines', '節線') }, { c: 'hl', kind: 'dot', label: T('probe', 'プローブ') }]);
        ctx.readout([
          { k: tx`\((l,m)\)`, v: tx`\((${s.l},${s.m})\)` },
          { k: T(tx`eigenvalue of \(\Delta_{S^2}\)`, tx`\(\Delta_{S^2}\) の固有値`), v: tx`\(-l(l+1)=${-s.l * (s.l + 1)}\)`, tone: 'key' },
          { k: T('nodal latitudes, nodal great circles, nodal regions', '節線の緯線、節線の大円、節領域'), v: tx`\(${s.l - s.m}\), \(${s.m}\), \(${s.m === 0 ? s.l + 1 : 2 * s.m * (s.l - s.m + 1)}\)` },
          { k: T(tx`\(Y\) at the probe \((\theta,\varphi)\)`, tx`プローブ \((\theta,\varphi)\) での \(Y\)`), v: T(tx`\(${fmt(s.yp, 4)}\) at \((${fmt(s.probe[0] / DEG, 0)}^\circ,${fmt(s.probe[1] / DEG, 0)}^\circ)\)`, tx`\((${fmt(s.probe[0] / DEG, 0)}^\circ,${fmt(s.probe[1] / DEG, 0)}^\circ)\) で \(${fmt(s.yp, 4)}\)`) },
          { k: T(tx`normalisation \(\int|Y|^2d\Omega\)`, tx`規格化 \(\int|Y|^2d\Omega\)`), v: tx`\(1\)` },
        ], s.m === 0 ? T(tx`With \(m=0\) the function depends on \(\theta\) only: \(Y_l^0=\sqrt{(2l+1)/4\pi}\,P_l(\cos\theta)\), the Legendre polynomial of the second experiment, now on the sphere.`, tx`\(m=0\) なら関数は \(\theta\) だけによります。\(Y_l^0=\sqrt{(2l+1)/4\pi}\,P_l(\cos\theta)\) で、第 2 の実験のルジャンドル多項式が球面の上に現れています。`)
          : T(tx`Separating \(\Delta_{S^2}Y=-\lambda Y\) as \(\Theta(\theta)\cos m\varphi\) gives the associated Legendre equation for \(\Theta\); it has a solution regular at both poles only when \(\lambda=l(l+1)\) with \(l\ge m\). That is where the integer \(l\) comes from.`, tx`\(\Delta_{S^2}Y=-\lambda Y\) を \(\Theta(\theta)\cos m\varphi\) と変数分離すると、\(\Theta\) についてルジャンドルの陪微分方程式が得られます。両極で正則な解をもつのは \(\lambda=l(l+1)\)、\(l\ge m\) のときだけです。整数 \(l\) はここから来ます。`));
      } else {
        const b = besselState(v); st.b = b;
        L.setText(st.cap1, T(tx`The surface \(z=J_\nu(x)\) over the plane of the argument \(x\in[0,20]\) and the order \(\nu\in[0,6]\), with the zero curves \(x=j_{\nu,n}\) drawn on it. Each order stays near zero until \(x\approx\nu\), then oscillates with a slowly shrinking amplitude. Orange: \(J_${b.m}\). Violet: the asymptotic form \(\sqrt{2/\pi x}\,\cos(${phaseTex(b.m)})\). Drag the gold point along the orange curve.`, tx`偏角 \(x\in[0,20]\) と次数 \(\nu\in[0,6]\) の平面の上の曲面 \(z=J_\nu(x)\) で、零点の曲線 \(x=j_{\nu,n}\) を描き込んでいます。どの次数も \(x\approx\nu\) まではほぼ 0 で、そこからゆっくり小さくなる振幅で振動します。オレンジは \(J_${b.m}\)、紫は漸近形 \(\sqrt{2/\pi x}\,\cos(${phaseTex(b.m)})\) です。オレンジの曲線に沿って金色の点をドラッグしてください。`));
        L.setText(st.cap2, T(tx`Bessel's equation \(${besEqTex(b.m)}\) has two solutions: \(J_${b.m}\) (blue), regular at \(0\), and \(Y_${b.m}\) (teal), which goes to \(-\infty\) there. Far out both approach the dashed asymptotic wave, a quarter period apart, and the zeros (hollow dots) become spaced by \(\pi\).`, tx`ベッセルの方程式 \(${besEqTex(b.m)}\) には二つの解があります。\(0\) で正則な \(J_${b.m}\)（青）と、そこで \(-\infty\) に向かう \(Y_${b.m}\)（青緑）です。遠くではどちらも破線の漸近波に近づき、互いに 4 分の 1 周期ずれ、零点（白抜きの点）の間隔は \(\pi\) に近づきます。`));
        L.setText(st.cap3, T(tx`Orthogonality of \(R_n(r)=J_${b.m}(j_{${b.m}n}r)\), \(n=1,\dots,6\), on \([0,1]\): with the weight \(r\) the Gram matrix is the identity, without it it is not. These are the radial modes of the circular membrane; the drum itself is the subject of the linear waves page.`, tx`\([0,1]\) 上での \(R_n(r)=J_${b.m}(j_{${b.m}n}r)\)（\(n=1,\dots,6\)）の直交性です。重み \(r\) をつけるとグラム行列は単位行列になり、重みなしではなりません。これらは円形の膜の動径方向のモードです。太鼓そのものは線形波動のページで扱っています。`));
        besselPanels(st, b, ctx);
        st.leg.replaceChildren();
        L.legend(st.leg, [{ c: 'c1', label: T(tx`\(J_m\), and the zeros \(j_{mn}\)`, tx`\(J_m\) と零点 \(j_{mn}\)`) }, { c: 'c3', label: tx`\(Y_m\)` }, { c: 'c4', dash: true, label: T('asymptotic form', '漸近形') }, { c: 'c2', label: T(tx`\(J_m\) on the surface`, tx`曲面上の \(J_m\)`) }, { c: 'pos', kind: 'fill', label: T('positive overlap', '正の重なり') }, { c: 'neg', kind: 'fill', label: T('negative overlap', '負の重なり') }]);
        const offU = Math.max(...b.gram.U.flatMap((r, i) => r.filter((_, j) => j !== i).map(Math.abs))), offW = Math.max(...b.gram.W.flatMap((r, i) => r.filter((_, j) => j !== i).map(Math.abs)));
        const sp = b.zs.length > 1 ? b.zs[b.zs.length - 1] - b.zs[b.zs.length - 2] : NaN;
        ctx.readout([
          { k: T(tx`\(J_${b.m}(x),\ Y_${b.m}(x)\) at \(x=${fmt(b.xq, 1)}\)`, tx`\(x=${fmt(b.xq, 1)}\) での \(J_${b.m}(x),\ Y_${b.m}(x)\)`), v: tx`\(${fmt(b.J, 5)},\ ${fmt(b.Y, 5)}\)`, tone: 'key' },
          { k: T('asymptotic form, its error', '漸近形とその誤差'), v: tx`\(${fmt(b.A, 5)},\ ${fmt(b.A - b.J, 5)}\)`, tone: Math.abs(b.A - b.J) < 0.01 ? 'good' : 'warn' },
          { k: T('first zeros', '最初の零点'), v: tx`\(${b.zs.slice(0, 4).map((z) => fmt(z, 4)).join(',\\ ')}\)` },
          { k: T(tx`last zero spacing in view, vs \(\pi\)`, tx`表示内の最後の零点間隔と \(\pi\)`), v: tx`\(${fmt(sp, 4)}\ \text{vs}\ ${fmt(PI, 4)}\)` },
          { k: T('largest off-diagonal overlap: weight r, no weight', '非対角の最大の重なり：重み r、重みなし'), v: tx`\(${fmt(offW, 6)}\), \(${fmt(offU, 3)}\)` },
        ], b.xq < b.m ? T(tx`Here \(x<m\): inside the turning point \(J_m\) behaves like \((x/2)^m/m!\) and is tiny, and the asymptotic form, built for \(x\gg m\), is not yet valid.`, tx`ここでは \(x<m\) です。転回点の内側では \(J_m\) は \((x/2)^m/m!\) のようにふるまって非常に小さく、\(x\gg m\) のための漸近形はまだ使えません。`)
          : T(tx`The Wronskian \(J_mY_m'-J_m'Y_m=2/(\pi x)\) never vanishes, so \(J_m\) and \(Y_m\) are independent everywhere; their zeros interlace, as Sturm's comparison theorem promises.`, tx`ロンスキアン \(J_mY_m'-J_m'Y_m=2/(\pi x)\) は決して 0 にならないので、\(J_m\) と \(Y_m\) は至るところで独立です。スツルムの比較定理が約束するとおり、二つの零点は交互に並びます。`));
      }

      const drawFlat = () => {
        st.v3.replaceChildren();
        if (st.kind === 1) {
          const b = st.b, ff = L.fig(st.v3, { x: [0, XMAX], y: [0, NUMAX], aspect: 0.62, maxH: 440, xlabel: tx`\(x\)`, ylabel: tx`\(\nu\)` });
          ff.raster((x, y) => besselJnu(y, x) / 0.6, { cmap: 'div', res: 4 });
          for (let n = 0; n < 8; n++) { const pts = zeroCurvesCached().filter((q) => q.zs[n] !== undefined).map((q) => [q.zs[n], q.nu]); if (pts.length > 1) ff.line(pts, { c: 'ink', w: 1.3 }); }
          ff.hline(b.m, { c: 'c2', w: 2 });
          L.setText(st.cap1, T(tx`\(J_\nu(x)\) as a map over the argument \(x\) and the order \(\nu\), warm where positive and cool where negative, with the zero curves \(x=j_{\nu,n}\) and the order \(m=${b.m}\) in orange.`, tx`\(J_\nu(x)\) を偏角 \(x\) と次数 \(\nu\) の上の地図として描き、正を暖色、負を寒色にしています。零点の曲線 \(x=j_{\nu,n}\) と次数 \(m=${b.m}\)（オレンジ）を描き込んでいます。`));
        } else {
          const s = st.s, ff = L.fig(st.v3, { x: [-1.1, 1.1], y: [-1.1, 1.1], equal: true, maxH: 440, xlabel: tx`\(x\)`, ylabel: tx`\(z\)` });
          for (const sg of [1, -1]) ff.line(L.sample(0, PI, 240, (th) => { const y = ylm(s.l, s.m, th, sg > 0 ? 0 : PI), r = Math.abs(y) / s.ymax; return [sg * r * Math.sin(th), r * Math.cos(th)]; }), { c: 'c1', w: 2.4 });
          L.setText(st.cap1, T(tx`The section of the surface \(r=|Y_{${s.l}}^{${s.m}}|\) by the plane \(y=0\).`, tx`曲面 \(r=|Y_{${s.l}}^{${s.m}}|\) を平面 \(y=0\) で切った断面です。`));
        }
      };

      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.95 : 0.86, maxH: 560, camera: [2.6, -3.1, 1.7], target: [0, 0, 0], fov: 34,
        label: T('3D spherical harmonic or Bessel surface. Drag to rotate, drag the gold handle to move the probe.', '3D の球面調和関数またはベッセル関数の曲面。ドラッグで回転、金色のハンドルでプローブを動かせます。'),
        init(S) {
          st.flat = false; st.S = S; st.shown = -1;
          const TH = S.THREE;
          st.gSph = new TH.Group(); st.gBes = new TH.Group(); S.add(st.gSph); S.add(st.gBes);
          // the sphere
          st.lobe = S.surface(() => [0, 0, 0], { u: [0, PI], v: [0, TAU], nu: 90, nv: 120, rough: 0.38, coat: 0.5, add: false });
          st.gSph.add(st.lobe);
          st.axisL = S.lines([[[0, 0, -1.25], [0, 0, 1.25]]], { c: 'muted', opacity: 0.7, w: 1.2, add: false }); st.gSph.add(st.axisL);
          st.equ = S.lines(L.seq(96, (i) => [[1.2 * Math.cos((TAU * i) / 96), 1.2 * Math.sin((TAU * i) / 96), 0], [1.2 * Math.cos((TAU * (i + 1)) / 96), 1.2 * Math.sin((TAU * (i + 1)) / 96), 0]]), { c: 'muted', opacity: 0.5, w: 1, add: false }); st.gSph.add(st.equ);
          st.ray = S.arrow([0, 0, 0], [0.3, 0, 0.3], { c: 'ink', r: 0.014, add: false }); st.gSph.add(st.ray);
          st.zLab = S.label(tx`\(z\)`, [0, 0, 1.36], { math: true, c: 'muted' });
          st.probeH = S.handle([0, 0, 1.2], { c: 'hl', r: 0.05, sphere: [[0, 0, 0], 1.2], label: T('probe', 'プローブ'), onDrag: (q) => {
            const th = Math.acos(clamp(q.z / 1.2, -1, 1)), ph = (Math.atan2(q.y, q.x) + TAU) % TAU; st.probe = [th, ph]; st.ctx.redraw();
          } });
          // the Bessel surface z = J_nu(x)
          const cmap = (z) => S.cmap.div(z / 0.6);
          st.bsurf = S.surface((x, nu) => [x * SX, nu * SV, besselJnu(nu, x) * SZ], { u: [0, XMAX], v: [0, NUMAX], nu: 160, nv: 48, colour: (x, nu, p) => cmap(p[2] / SZ), rough: 0.45, coat: 0.4, add: false });
          st.gBes.add(st.bsurf);
          const zsegs = [];
          for (let n = 0; n < 8; n++) { const zc = zeroCurvesCached().filter((q) => q.zs[n] !== undefined); for (let i = 0; i + 1 < zc.length; i++) zsegs.push([[zc[i].zs[n] * SX, zc[i].nu * SV, 0.004], [zc[i + 1].zs[n] * SX, zc[i + 1].nu * SV, 0.004]]); }
          st.zlines = S.lines(zsegs, { c: 'ink', opacity: 0.85, w: 1.6, add: false }); st.gBes.add(st.zlines);
          st.bcurve = S.tube([[0, 0, 0], [1, 0, 0]], { r: 0.016, c: 'c2', add: false }); st.gBes.add(st.bcurve);
          st.basym = S.lines([], { c: 'c4', opacity: 0.95, w: 2, add: false }); st.gBes.add(st.basym);
          st.bLabs = [S.label(tx`\(x\)`, [XMAX * SX + 0.15, -0.1, 0], { math: true, c: 'muted' }), S.label(tx`\(\nu\)`, [-0.15, NUMAX * SV + 0.1, 0], { math: true, c: 'muted' })];
          st.bH = S.handle([1, 0, 0], { c: 'hl', r: 0.05, plane: [[0, 1, 0], [0, 0, 0]], label: tx`\(x\)`, onDrag: (q) => {
            const x = Math.round(clamp(q.x / SX, 0.5, XMAX) * 10) / 10, m = st.b.m; st.ctx.set('xq', x);
            return [x * SX, m * SV, besselJ(m, x) * SZ];
          } });
        },
        update(S) {
          if (st.shown !== st.kind) {
            st.shown = st.kind; const sp = st.kind === 0;
            st.gSph.visible = sp; st.gBes.visible = !sp; st.probeH.enable(sp); st.bH.enable(!sp); st.zLab.show(sp); st.bLabs.forEach((q) => q.show(!sp));
            const narrow = (st.v3.clientWidth || 900) < 520;
            S.look(sp ? (narrow ? [3.1, -3.7, 2.0] : [2.6, -3.1, 1.7]) : narrow ? [0.6, -6.6, 4.4] : [0.4, -4.6, 3.2], sp ? [0, 0, 0] : [2, 1.5, -0.1], true);
            setTimeout(() => S.fitStage(), 0);
          }
          if (st.kind === 0) {
            const s = st.s, key = s.l + ':' + s.m, cP = S.colour('pos'), cN = S.colour('neg');
            if (st.lkey !== key) {
              st.lkey = key;
              st.lobe.update((th, ph) => { const r = Math.abs(ylm(s.l, s.m, th, ph)) / s.ymax; return [r * Math.sin(th) * Math.cos(ph), r * Math.sin(th) * Math.sin(ph), r * Math.cos(th)]; }, (th, ph) => (ylm(s.l, s.m, th, ph) >= 0 ? cP : cN));
            }
            const [th, ph] = s.probe, dir = [Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th)], len = Math.abs(s.yp) / s.ymax;
            st.ray.set([0, 0, 0], dir.map((q) => q * Math.max(len, 0.001)));
            st.probeH.at(dir.map((q) => q * 1.2));
          } else {
            const b = st.b;
            if (st.bm !== b.m) {
              st.bm = b.m;
              st.bcurve.update(L.sample(0, XMAX, 300, (x) => [x * SX, b.m * SV + 0.002, besselJ(b.m, x) * SZ + 0.006]));
              const pts = L.sample(Math.max(1.5, b.m + 1), XMAX, 200, (x) => [x * SX, b.m * SV, Math.max(-1.2, Math.min(1.2, besselAsym(b.m, x))) * SZ + 0.01]);
              st.basym.update(pts.slice(0, -1).map((q, i) => [q, pts[i + 1]]));
              st.bH.setPlane([0, 1, 0], [0, b.m * SV, 0]);
            }
            st.bH.at([b.xq * SX, b.m * SV, b.J * SZ]);
          }
          S.invalidate();
        },
        fallback() { st.flat = true; setTimeout(drawFlat, 0); },
      });
      if (st.flat) drawFlat();
    },
  };
})();
