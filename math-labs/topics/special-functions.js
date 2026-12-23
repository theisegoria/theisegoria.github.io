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
  // Gram matrices of the first K eigenfunctions, with the weight rho and without it, both normalized to unit diagonal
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
  // classical (unnormalized) polynomials, for the formulas the reader knows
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
  // Gram matrices of J_m(j_{mn} r), n = 1..K, on [0, 1] with the weight r and without it, normalized to unit diagonal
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
  // the real spherical harmonic N P_l^m(cos theta) cos(m phi), normalized on the sphere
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

  // the ink of a figure is black on the light theme and white on the dark one; captions name it accordingly
  const inkName = (i) => { const p = L.colours().plate; return (0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2] < 128 ? ['white', '白'] : ['black', '黒'])[i]; };

  /* ================= 1. Sturm-Liouville problems by shooting ================= */
  const kx = (k) => (Math.abs(k - 1) < 1e-9 ? 'x' : fmt(k, 1) + 'x');
  const RHO_TEX = [tx`\rho(x)=1`, (k) => tx`\rho(x)=1+${kx(k)}`, (k) => tx`\rho(x)=(1+${kx(k)})^{-2}`];
  const rhoTex = (dens, kap) => (dens === 0 || kap < 1e-9 ? RHO_TEX[0] : RHO_TEX[dens](kap));
  const BC_TEX = [tx`y(1)=0`, tx`y'(1)=0`, (h) => tx`y'(1)+${fmt(h, 1)}\,y(1)=0`];
  const bcTex = (bc, h) => (bc === 2 ? BC_TEX[2](h) : BC_TEX[bc]);
  const BC_NAME = [['fixed end', '固定端'], ['free end', '自由端'], ['end on a spring', 'ばねにつながれた端']];
  const NMODES = 8;
  // aim a scene from direction dir at tgt, at least D away and far enough for a width that needs D = W / (width : height)
  const lookFit = (S, dir, tgt, D, W) => { const c = S.canvas, asp = (c.clientWidth || 2) / (c.clientHeight || 1), d = Math.max(D, W / asp) / Math.hypot(...dir); S.look(tgt.map((t, i) => t + dir[i] * d), tgt, true); };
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
      const f = L.fig(g1, { x: [-0.09, 1.06], y: [-1.95, 1.45], aspect: 0.8, maxH: 440, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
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
      if (zeros.length) f.text(zeros[0], 0, T(`${zeros.length} zero${zeros.length > 1 ? 's' : ''}`, `零点 ${zeros.length} 個`), { dy: -9, anchor: 'start', dx: 8, small: true, layer: 'main' });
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
        if (k >= steps) { drawShot(st.trial, { c: 'c2', w: 2, layer: 'over' }); L.setText(lab, T(tx`\(\lambda_${n}\) found`, tx`\(\lambda_${n}\) が見つかりました`)); return false; }
        let lo = n === 1 ? 0.25 * eig[0] : eig[n - 2], hi = eig[n]; const g = (l) => prufer(l, P.dens, P.kap) - target(n, P.bc, P.h, l);
        const hist = [];
        for (let i = 0; i <= k; i++) { const mid = (lo + hi) / 2; hist.push(mid); if (i < k) { if (g(mid) < 0) lo = mid; else hi = mid; } }
        hist.forEach((l, i) => drawShot(l, { c: i === hist.length - 1 ? 'c2' : 'muted', w: i === hist.length - 1 ? 2.2 : 1, op: i === hist.length - 1 ? 1 : 0.35 + (0.5 * i) / hist.length, layer: 'over' }));
        fp.rect(Math.sqrt(lo) / PI, 0, (Math.sqrt(hi) - Math.sqrt(lo)) / PI, NMODES + 0.6, { c: 'c2', fill: 'c2', fo: 0.12, nostroke: true, layer: 'over' });
        const l = hist[hist.length - 1];
        fp.dot(Math.sqrt(l) / PI, prufer(l, P.dens, P.kap) / PI, { c: 'c2', r: 5, layer: 'over' });
        L.setText(lab, T(tx`bisection step \(${k + 1}\): \(\lambda=${fmt(l, 3)}\)`, tx`二分法 \(${k + 1}\) 回目：\(\lambda=${fmt(l, 3)}\)`));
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
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The target \(f\) (${inkName(0)}) and its ${BNAME[b][0]} partial sum \(S_N=\sum_{k\le N}c_k\varphi_k\) with \(N=${N}\) (blue). The shaded strip at the bottom is the weight \(${W_TEX[b]}\): the series is the best fit in the norm that weight defines.${t === 0 ? ' Drag the five gold points to reshape the target.' : ''}${b === 2 ? tx` The target is stretched to \([-3,3]\) and held constant beyond. Where \(e^{-x^2}\) is negligible the norm does not see the error, so far out the partial sum is free to wander.` : ''}`, tx`目標の関数 \(f\)（${inkName(1)}）と、その${BNAME[b][1]}部分和 \(S_N=\sum_{k\le N}c_k\varphi_k\)（\(N=${N}\)、青）です。下の陰をつけた帯は重み \(${W_TEX[b]}\) で、級数はこの重みが定めるノルムでの最良の近似です。${t === 0 ? '金色の 5 点をドラッグすると目標の形が変わります。' : ''}${b === 2 ? tx`目標は \([-3,3]\) に引き伸ばし、その外では一定にしています。\(e^{-x^2}\) が無視できるところではノルムは誤差を見ないので、遠くでは部分和は自由にさまよいます。` : ''}`));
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
      fc.text(N + 0.5, 0.6, tx`\(N=${N}\)`, { anchor: N > KMAX - 8 ? 'end' : 'start', dx: N > KMAX - 8 ? -5 : 5, dy: N < 6 ? 34 : 14, small: true, layer: 'main' });
      // reference decay rates: k^-2 for a kink, k^-1 for a jump (through the first non-zero tail coefficient)
      const showRef = t !== 3 && b !== 2;
      if (showRef) { const p = t === 2 ? 1 : 2; let ref = 0; for (let k = 6; k <= KMAX; k++) ref = Math.max(ref, Math.abs(c[k]) * Math.pow(k, p)); if (ref > 0) fc.line(L.sample(4, KMAX, 60, (k) => [k, Math.log10(ref / Math.pow(k, p))]), { c: 'c2', w: 1.4, dash: '6 4' }); }

      st.anim = L.animator(ah, (dt, tt, lab) => {
        const k = Math.min(N, Math.floor(tt / 0.4));
        f.clear('over'); fc.clear('over');
        drawS(k, { c: 'c1', w: 2.8, layer: 'over' }); bars(k, k < N ? k : -1);
        L.setText(lab, T(tx`\(N=${k}\), error \(${fmt(l2Error(c, nrm, k), 4)}\)`, tx`\(N=${k}\)、誤差 \(${fmt(l2Error(c, nrm, k), 4)}\)`));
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
  const BFLOOR = -0.5;                                         // the table under it, below the lowest trough (-0.403)
  const phiTex = (m) => (m === 0 ? '' : m === 1 ? tx`\cos\varphi` : tx`\cos ${m}\varphi`);
  const phaseTex = (m) => (m === 0 ? tx`x-\pi/4` : m === 1 ? tx`x-\pi/2-\pi/4` : tx`x-${m}\pi/2-\pi/4`);
  const besEqTex = (m) => (m === 0 ? tx`x^2y''+xy'+x^2y=0` : tx`x^2y''+xy'+(x^2-${m * m})y=0`);
  let ZCURVES = null;
  const zeroCurvesCached = () => ZCURVES || (ZCURVES = zeroCurves(NUMAX, XMAX, 0.1));
  function sphereState(v, st) {
    const l = clamp(Math.round(v.l), 0, 6), m = Math.min(clamp(Math.round(v.m), 0, 6), l);
    let ymax = 0; for (let i = 0; i <= 400; i++) ymax = Math.max(ymax, Math.abs(ylm(l, m, (PI * i) / 400, 0)));
    const pr = st.probe || (st.probe = [48 * DEG, 330 * DEG]);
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
        L.setText(st.cap1, T(tx`The real spherical harmonic \(Y_{${s.l}}^{${s.m}}\propto P_${s.l}^${s.m}(\cos\theta)${phiTex(s.m)}\), drawn as the surface at distance \(|Y|\) from the center in each direction and colored by its sign. It is an eigenfunction of the Laplacian on the sphere with eigenvalue \(-l(l+1)=${-s.l * (s.l + 1)}\). The thin circles on the faint sphere are the directions where \(Y=0\). Drag the gold probe over that sphere: the small dot at the end of its line is where the surface lies in that direction.`, tx`実球面調和関数 \(Y_{${s.l}}^{${s.m}}\propto P_${s.l}^${s.m}(\cos\theta)${phiTex(s.m)}\) を、各方向に中心から距離 \(|Y|\) の曲面として描き、符号で色分けしています。球面上のラプラシアンの固有関数で、固有値は \(-l(l+1)=${-s.l * (s.l + 1)}\) です。淡い球の上の細い円は \(Y=0\) となる方向です。金色のプローブを球の上でドラッグしてください。線の先の小さな点が、その方向での曲面の位置です。`));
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
          { k: T(tx`normalization \(\int|Y|^2d\Omega\)`, tx`規格化 \(\int|Y|^2d\Omega\)`), v: tx`\(1\)` },
        ], s.m === 0 ? T(tx`With \(m=0\) the function depends on \(\theta\) only: \(Y_l^0=\sqrt{(2l+1)/4\pi}\,P_l(\cos\theta)\), the Legendre polynomial of the second experiment, now on the sphere.`, tx`\(m=0\) なら関数は \(\theta\) だけによります。\(Y_l^0=\sqrt{(2l+1)/4\pi}\,P_l(\cos\theta)\) で、第 2 の実験のルジャンドル多項式が球面の上に現れています。`)
          : T(tx`Separating \(\Delta_{S^2}Y=-\lambda Y\) as \(\Theta(\theta)\cos m\varphi\) gives the associated Legendre equation for \(\Theta\); it has a solution regular at both poles only when \(\lambda=l(l+1)\) with \(l\ge m\). That is where the integer \(l\) comes from.`, tx`\(\Delta_{S^2}Y=-\lambda Y\) を \(\Theta(\theta)\cos m\varphi\) と変数分離すると、\(\Theta\) についてルジャンドルの陪微分方程式が得られます。両極で正則な解をもつのは \(\lambda=l(l+1)\)、\(l\ge m\) のときだけです。整数 \(l\) はここから来ます。`));
      } else {
        const b = besselState(v); st.b = b;
        L.setText(st.cap1, T(tx`The surface \(z=J_\nu(x)\) over the plane of the argument \(x\in[0,20]\) and the order \(\nu\in[0,6]\), with the zero curves \(x=j_{\nu,n}\) drawn on it. Each order stays near zero until the dashed turning line \(x=\nu\), then oscillates with a slowly shrinking amplitude. Orange: \(J_${b.m}\). Violet: the asymptotic form \(\sqrt{2/\pi x}\,\cos(${phaseTex(b.m)})\). Drag the gold point along the orange curve.`, tx`変数 \(x\in[0,20]\) と次数 \(\nu\in[0,6]\) の平面の上の曲面 \(z=J_\nu(x)\) で、零点の曲線 \(x=j_{\nu,n}\) を描き込んでいます。どの次数も破線の転回線 \(x=\nu\) まではほぼ 0 で、そこからゆっくり小さくなる振幅で振動します。オレンジは \(J_${b.m}\)、紫は漸近形 \(\sqrt{2/\pi x}\,\cos(${phaseTex(b.m)})\) です。オレンジの曲線に沿って金色の点をドラッグしてください。`));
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
          L.setText(st.cap1, T(tx`\(J_\nu(x)\) as a map over the argument \(x\) and the order \(\nu\), warm where positive and cool where negative, with the zero curves \(x=j_{\nu,n}\) and the order \(m=${b.m}\) in orange.`, tx`\(J_\nu(x)\) を変数 \(x\) と次数 \(\nu\) の上の地図として描き、正を暖色、負を寒色にしています。零点の曲線 \(x=j_{\nu,n}\) と次数 \(m=${b.m}\)（オレンジ）を描き込んでいます。`));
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
          const none = [[0, 0, 0], [0, 0, 0.01]], rod = (o) => { const m = S.tube(none, { radial: 8, add: false, ...o }); m.castShadow = false; st.gSph.add(m); return m; };
          st.gSph.add(S.arrow([0, 0, -1.34], [0, 0, 2.72], { c: 'muted', r: 0.008, metal: 0.75, rough: 0.28, add: false, noShadow: true }));
          // the reference sphere: a faint shell whose nodal circles are drawn in ink, l - m latitudes and m great circles
          st.shell = S.surface((u, w) => [1.2 * Math.cos(u) * Math.cos(w), 1.2 * Math.sin(u) * Math.cos(w), 1.2 * Math.sin(w)], { u: [0, TAU], v: [-PI / 2, PI / 2], nu: 120, nv: 60, c: S.dark ? 'muted' : '#ffffff', opacity: S.dark ? 0.12 : 0.14, rough: 0.05, coat: 0.2, glass: true, thickness: 0.04, ior: 1.1, add: false }); st.shell.userData.noOcclude = true; st.shell.material.specularIntensity = S.dark ? 0.3 : 0.45; st.shell.material.clearcoat = 0.1; st.shell.castShadow = false; st.gSph.add(st.shell); S.backdrop(); S.studio?.addGlass(st.shell);
          st.nodes = L.seq(12, () => rod({ c: 'ink', r: 0.0065, closed: true }));
          st.ray = rod({ c: 'hl', r: 0.0125 });
          st.tip = S.sphere([0, 0, 0], 0.036, { c: 'ink', add: false }); st.gSph.add(st.tip);
          st.zLab = S.label(tx`\(z\)`, [0, 0, 1.38], { math: true, c: 'muted', dx: 9, dy: 9 });
          st.pLab = S.label(T('probe', 'プローブ'), [0, 0, 1.4], { small: true, align: 'middle', dy: 8 });
          st.probeH = S.handle([0, 0, 1.2], { c: 'hl', r: 0.05, sphere: [[0, 0, 0], 1.2], onDrag: (q) => {
            const th = Math.acos(clamp(q.z / 1.2, -1, 1)), ph = (Math.atan2(q.y, q.x) + TAU) % TAU; st.probe = [th, ph]; st.ctx.redraw();
          } });
          // the Bessel surface z = J_nu(x)
          const cmap = (z) => S.cmap.div(Math.sign(z) * Math.min(1, Math.abs(z) / 0.5) ** 0.85);
          const gx = (u) => XMAX * (0.25 * u + 0.75 * u * u), gn = (w) => NUMAX * Math.pow(w, 2.2);
          st.bsurf = S.surface((u, w) => [gx(u) * SX, gn(w) * SV, besselJnu(gn(w), gx(u)) * SZ], { u: [0, 1], v: [0, 1], nu: 190, nv: 70, colour: (u, w, p) => cmap(p[2] / SZ), rough: 0.55, coat: 0.3, coatRough: 0.45, add: false });
          st.gBes.add(st.bsurf);
          const zsegs = [];
          for (let n = 0; n < 8; n++) { const zc = zeroCurvesCached().filter((q) => q.zs[n] !== undefined); for (let i = 0; i + 1 < zc.length; i++) zsegs.push([[zc[i].zs[n] * SX, zc[i].nu * SV, 0.004], [zc[i + 1].zs[n] * SX, zc[i + 1].nu * SV, 0.004]]); }
          st.zlines = S.lines(zsegs, { c: 'ink', opacity: 0.85, w: 1.6, add: false }); st.gBes.add(st.zlines);
          st.bcurve = S.tube([[0, 0, 0], [1, 0, 0]], { r: 0.016, c: 'c2', add: false }); st.gBes.add(st.bcurve);
          st.basym = S.lines([], { c: 'c4', opacity: 0.95, w: 2, add: false }); st.gBes.add(st.basym);
          // the turning line x = nu, and a ruler for x on the table under the surface and one for nu along its edge x = 0, where J_nu = 0
          const tl = L.sample(0.02, NUMAX, 90, (q) => [q * SX, q * SV, besselJnu(q, q) * SZ + 0.004]);
          st.turn = S.lines(tl.slice(1).map((p, i) => [tl[i], p]).filter((_, i) => i % 4 < 2), { c: 'ink', opacity: 0.9, w: 2, add: false }); st.gBes.add(st.turn);
          const zf = BFLOOR + 0.002, tk = [[[0, -0.08, zf], [XMAX * SX, -0.08, zf]], [[-0.06, 0, 0], [-0.06, NUMAX * SV, 0]]], bl = (t, p, o) => S.label(t, p, { small: true, c: 'muted', align: 'middle', dx: 0, dy: 8, occlude: true, ...o });
          st.bLabs = [bl(tx`\(x\)`, [2 * SX, -0.42, zf], { math: true, small: false }), bl(tx`\(\nu\)`, [-0.42, 5 * SV, 0], { math: true, small: false }), bl(tx`\(x=\nu\)`, [3.4 * SX, 6.1 * SV, 0.62], { math: true, small: false, c: 'ink', occlude: false, to: [5.6 * SX, 5.6 * SV, besselJnu(5.6, 5.6) * SZ] })];
          for (let k = 0; k <= 20; k += 5) { tk.push([[k * SX, -0.08, zf], [k * SX, -0.16, zf]]); st.bLabs.push(bl(String(k), [k * SX, -0.27, zf])); }
          for (let k = 0; k <= 6; k += 2) { tk.push([[-0.06, k * SV, 0], [-0.14, k * SV, 0]]); if (k) st.bLabs.push(bl(String(k), [-0.24, k * SV, 0])); }
          // heights are read at the near right corner, where the sheet is low
          const xh = XMAX * SX + 0.1; tk.push([[xh, -0.08, zf], [xh, -0.08, 1.06 * SZ]]);
          for (const k of [0, 0.5, 1]) { tk.push([[xh, -0.08, k * SZ], [xh + 0.07, -0.08, k * SZ]]); st.bLabs.push(bl(String(k), [xh + 0.12, -0.08, k * SZ], { align: undefined, dx: 0, dy: 8, occlude: false })); }
          st.bLabs.push(bl(tx`\(J_\nu(x)\)`, [xh, -0.08, 1.16 * SZ], { math: true, small: false, dy: 4, occlude: false }));
          st.gBes.add(S.lines(tk, { c: 'muted', opacity: 0.9, w: 1.3, add: false }));
          st.bH = S.handle([1, 0, 0], { c: 'hl', r: 0.065, plane: [[0, 1, 0], [0, 0, 0]], label: tx`\(x\)`, onDrag: (q) => {
            const x = Math.round(clamp(q.x / SX, 0.5, XMAX) * 10) / 10, m = st.b.m; st.ctx.set('xq', x);
            return [x * SX, m * SV, besselJ(m, x) * SZ];
          } });
        },
        update(S) {
          if (st.shown !== st.kind) {
            st.shown = st.kind; const sp = st.kind === 0;
            st.gSph.visible = sp; st.gBes.visible = !sp; st.probeH.enable(sp); st.bH.enable(!sp); st.zLab.show(sp); st.pLab.show(sp); st.bLabs.forEach((q) => q.show(!sp));
            if (sp) lookFit(S, [0.59, -0.71, 0.39], [0, 0, 0.05], 5, 5); else lookFit(S, [-0.17, -0.72, 0.67], [2.02, 1.4, 0.1], 7.2, 11.1);
            S._floorZ = sp ? undefined : BFLOOR;
            st.lobe.castShadow = false;                      // the glass sphere stands clear of any table; the sheet of Bessel functions stands on one
            S.controls.maxPolarAngle = sp ? PI : 1.5;        // the table is not seen from below
            S.studio?.setAO?.(sp);                           // on an open sheet ambient occlusion only adds grain
            setTimeout(() => S.fitStage(), 0);
          }
          if (st.kind === 0) {
            const s = st.s, key = s.l + ':' + s.m, cP = S.colour('pos'), cN = S.colour('neg');
            if (st.lkey !== key) {
              st.lkey = key;
              st.lobe.update((th, ph) => { const r = Math.abs(ylm(s.l, s.m, th, ph)) / s.ymax; return [r * Math.sin(th) * Math.cos(ph), r * Math.sin(th) * Math.sin(ph), r * Math.cos(th)]; }, (th, ph) => (ylm(s.l, s.m, th, ph) >= 0 ? cP : cN));
              let used = 0; const R = 1.2, NP = 120, ring = (f) => { st.nodes[used].visible = true; st.nodes[used++].update(L.seq(NP, (i) => f((TAU * i) / NP))); };
              for (const t0 of s.zeros) ring((a) => [R * Math.sin(t0) * Math.cos(a), R * Math.sin(t0) * Math.sin(a), R * Math.cos(t0)]);
              for (let k = 0; k < s.m; k++) { const f0 = ((k + 0.5) * PI) / s.m; ring((a) => [R * Math.sin(a) * Math.cos(f0), R * Math.sin(a) * Math.sin(f0), R * Math.cos(a)]); }
              st.nodes.slice(used).forEach((m) => { m.visible = false; });
            }
            const [th, ph] = s.probe, dir = [Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th)], len = Math.abs(s.yp) / s.ymax;
            st.ray.update([dir.map((q) => q * len), dir.map((q) => q * 1.2)]); st.pLab.set(dir.map((q) => q * 1.42));
            st.tip.at(dir.map((q) => q * len));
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

  /* ---------------- models for experiments 4 to 6 (no DOM) ----------------
   * 4. The plucked string u_tt = u_xx on [0, 1], fixed ends, released from rest from a profile f: the Sturm-Liouville
   *    eigenfunctions sin(n pi x) give u = sum b_n sin(n pi x) cos(n pi t) with b_n = 2 int f sin(n pi x) dx. The exact
   *    solution is d'Alembert's 0.5 (F(x - t) + F(x + t)) with F the odd 2-periodic extension of f. Mode energies
   *    (n pi b_n)^2 / 4 add up to the energy 0.5 int f'^2 dx (Parseval for f').
   * 5. The Gamma function in the complex plane: Lanczos (g = 7) with complex arithmetic and the reflection formula,
   *    Stirling's approximation, and the checks |Gamma(iy)|^2 = pi / (y sinh pi y), |Gamma(1/2 + iy)|^2 = pi / cosh(pi y).
   * 6. Airy functions: Ai tabulated on [-14, 8] by RK4 for y'' = x y, integrated from the asymptotic series at x = 8 toward
   *    smaller x (the direction in which Ai grows and Bi decays, so the integration is stable); its zeros a_n give the
   *    quantum bouncer's levels E_n = -a_n, against the WKB levels (3 pi / 2 (n - 1/4))^(2/3).
   */
  /* ---- 4. plucked string ---- */
  const PW = 0.15;                                          // half-width of the block and the bump
  const PKIND = ['pluck', 'block', 'bump'];
  const pluckA = (kind, a) => (kind === 2 ? clamp(a, PW, 1 - PW) : clamp(a, 0.02, 0.98));
  function profile(kind, a, x) {
    a = pluckA(kind, a);
    if (x <= 0 || x >= 1) return 0;
    if (kind === 0) return x <= a ? x / a : (1 - x) / (1 - a);
    if (kind === 1) return x >= a - PW && x <= a + PW ? 1 : 0;
    if (x < a - PW || x > a + PW) return 0;
    const s = Math.sin((PI * (x - a + PW)) / (2 * PW)); return s * s;
  }
  function stringCoeffs(kind, a, K = 80) {
    a = pluckA(kind, a);
    const b = new Float64Array(K + 1);
    for (let n = 1; n <= K; n++) {
      const w = n * PI;
      if (kind === 0) b[n] = (2 * Math.sin(w * a)) / (w * w * a * (1 - a));
      else if (kind === 1) { const l = Math.max(0, a - PW), r = Math.min(1, a + PW); b[n] = (2 / w) * (Math.cos(w * l) - Math.cos(w * r)); }
      else {   // f = (1 - cos(k (x - l))) / 2 on [l, l + 2 PW] with k = pi / PW: b_n = (cos w l - cos w r) k^2 / (w (k^2 - w^2))
        const l = a - PW, r = a + PW, k = PI / PW;
        if (Math.abs(w - k) > 1e-9) b[n] = ((Math.cos(w * l) - Math.cos(w * r)) * k * k) / (w * (k * k - w * w));
        else { let s = 0; for (let j = 0; j < 6; j++) s += glInt((x) => profile(2, a, x) * Math.sin(w * x), l + (j * 2 * PW) / 6, l + ((j + 1) * 2 * PW) / 6, GL40); b[n] = 2 * s; }
      }
    }
    return b;
  }
  const stringNorm2 = (kind, a) => (kind === 0 ? 1 / 3 : kind === 1 ? Math.min(1, pluckA(1, a) + PW) - Math.max(0, pluckA(1, a) - PW) : (3 * PW) / 4);   // int f^2
  const stringEnergy = (kind, a) => (kind === 0 ? 1 / (2 * pluckA(0, a) * (1 - pluckA(0, a))) : kind === 2 ? (PI * PI) / (8 * PW) : Infinity);   // 0.5 int f'^2
  const modeEnergy = (b, n) => Math.pow(n * PI * b[n], 2) / 4;
  function oddExt(kind, a, x) { let y = ((x % 2) + 2) % 2; return y <= 1 ? profile(kind, a, y) : -profile(kind, a, 2 - y); }
  const stringExact = (kind, a, x, t) => 0.5 * (oddExt(kind, a, x - t) + oddExt(kind, a, x + t));
  function stringSum(b, N, x, t) { let s = 0; for (let n = 1; n <= N; n++) s += b[n] * Math.sin(n * PI * x) * Math.cos(n * PI * t); return s; }
  const stringL2Err = (b, N, kind, a) => { let s = stringNorm2(kind, a); for (let n = 1; n <= N; n++) s -= b[n] * b[n] / 2; return Math.sqrt(Math.max(0, s)); };

  /* ---- 5. the Gamma function in the complex plane ---- */
  const cadd = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const cdiv = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
  const cexp = (a) => { const e = Math.exp(a[0]); return [e * Math.cos(a[1]), e * Math.sin(a[1])]; };
  const clog = (a) => [Math.log(Math.hypot(a[0], a[1])), Math.atan2(a[1], a[0])];
  const csin = (a) => [Math.sin(a[0]) * Math.cosh(a[1]), Math.cos(a[0]) * Math.sinh(a[1])];
  const cabs = (a) => Math.hypot(a[0], a[1]);
  function cgamma(z) {
    if (z[0] < 0.5) {
      const s = csin([PI * z[0], PI * z[1]]);
      if (cabs(s) < 1e-300 || (Math.abs(z[1]) < 1e-14 && Math.abs(z[0] - Math.round(z[0])) < 1e-12)) return [Infinity, 0];
      return cdiv([PI, 0], cmul(s, cgamma([1 - z[0], -z[1]])));
    }
    const w = [z[0] - 1, z[1]]; let a = [LC[0], 0];
    for (let i = 1; i < 9; i++) a = cadd(a, cdiv([LC[i], 0], [w[0] + i, w[1]]));
    const t = [w[0] + 7.5, w[1]], e = cmul([w[0] + 0.5, w[1]], clog(t)), p = cexp([e[0] - t[0], e[1] - t[1]]), r = Math.sqrt(TAU);
    return cmul([r * p[0], r * p[1]], a);
  }
  const gammaR = (x) => cgamma([x, 0])[0];
  // Stirling: Gamma(z) ~ sqrt(2 pi / z) (z / e)^z, for Re z > 0
  const cstirling = (z) => { const lz = clog(z), e = cmul([z[0] - 0.5, z[1]], lz); return cexp([e[0] - z[0] + 0.5 * Math.log(TAU), e[1] - z[1]]); };

  /* ---- 6. Airy functions ---- */
  const AX0 = -14, AX1 = 8, AH = 0.002;
  let ATAB = null;
  function airyAsymPos(x) {           // Ai(x), Ai'(x) for large x from the asymptotic series (u_k, v_k recurrences)
    const z = (2 / 3) * Math.pow(x, 1.5); let u = 1, su = 1, sv = 1;
    for (let k = 1; k < 12; k++) { u *= ((6 * k - 5) * (6 * k - 3) * (6 * k - 1)) / ((2 * k - 1) * 216 * k); const v = (-(6 * k + 1) / (6 * k - 1)) * u, sg = k % 2 ? -1 : 1; su += (sg * u) / Math.pow(z, k); sv += (sg * v) / Math.pow(z, k); }
    const e = Math.exp(-z) / (2 * Math.sqrt(PI));
    return [(e * su) / Math.pow(x, 0.25), -e * Math.pow(x, 0.25) * sv];
  }
  function airyTable() {
    if (ATAB) return ATAB;
    const n = Math.round((AX1 - AX0) / AH), Y = new Float64Array(n + 1), DY = new Float64Array(n + 1);
    let [y, d] = airyAsymPos(AX1); Y[n] = y; DY[n] = d;
    const h = -AH;
    for (let i = n; i > 0; i--) {
      const x = AX0 + i * AH;
      const k1y = d, k1d = x * y;
      const k2y = d + 0.5 * h * k1d, k2d = (x + 0.5 * h) * (y + 0.5 * h * k1y);
      const k3y = d + 0.5 * h * k2d, k3d = (x + 0.5 * h) * (y + 0.5 * h * k2y);
      const k4y = d + h * k3d, k4d = (x + h) * (y + h * k3y);
      y += (h / 6) * (k1y + 2 * k2y + 2 * k3y + k4y); d += (h / 6) * (k1d + 2 * k2d + 2 * k3d + k4d);
      Y[i - 1] = y; DY[i - 1] = d;
    }
    return (ATAB = { Y, DY });
  }
  // Ai(x) by cubic Hermite interpolation of the table (values and slopes); the asymptotic series beyond x = 8
  function airyAi(x) {
    if (x >= AX1) return airyAsymPos(x)[0];
    const { Y, DY } = airyTable(), u = (Math.max(AX0, x) - AX0) / AH, i = Math.min(Y.length - 2, Math.floor(u)), s = u - i;
    const h00 = (1 + 2 * s) * (1 - s) * (1 - s), h10 = s * (1 - s) * (1 - s), h01 = s * s * (3 - 2 * s), h11 = s * s * (s - 1);
    return h00 * Y[i] + h10 * AH * DY[i] + h01 * Y[i + 1] + h11 * AH * DY[i + 1];
  }
  function airyAiP(x) {
    if (x >= AX1) return airyAsymPos(x)[1];
    const { Y, DY } = airyTable(), u = (Math.max(AX0, x) - AX0) / AH, i = Math.min(Y.length - 2, Math.floor(u)), s = u - i;
    return ((6 * s * s - 6 * s) * (Y[i] - Y[i + 1])) / AH + (3 * s * s - 4 * s + 1) * DY[i] + (3 * s * s - 2 * s) * DY[i + 1];
  }
  let AZ = null;
  function airyZeros(count = 6) {            // a_1 > a_2 > ... (negative), by bracketing on the table and Newton
    if (AZ && AZ.length >= count) return AZ.slice(0, count);
    const z = []; let a = 0, fa = airyAi(0);
    for (let x = -0.01; x > AX0 + 0.5 && z.length < Math.max(count, 8); x -= 0.01) {
      const fb = airyAi(x);
      if (fa * fb < 0) { let r = x + 0.005; for (let k = 0; k < 30; k++) { const dr = airyAi(r) / airyAiP(r); r -= dr; if (Math.abs(dr) < 1e-14) break; } z.push(r); }
      a = x; fa = fb;
    }
    AZ = z; return z.slice(0, count);
  }
  const bouncerE = (n) => -airyZeros(n)[n - 1];
  const wkbE = (n) => Math.pow(1.5 * PI * (n - 0.25), 2 / 3);
  const airyWKB = (x) => (x < 0 ? Math.sin((2 / 3) * Math.pow(-x, 1.5) + PI / 4) / (Math.sqrt(PI) * Math.pow(-x, 0.25)) : Math.exp((-2 / 3) * Math.pow(x, 1.5)) / (2 * Math.sqrt(PI) * Math.pow(x, 0.25)));
  // the neutron above a mirror: length scale (hbar^2 / (2 m^2 g))^(1/3) and energy scale m g l0
  const HBAR = 1.054571817e-34, MN = 1.67492749804e-27, G0 = 9.80665, EV = 1.602176634e-19;
  const NL0 = Math.cbrt((HBAR * HBAR) / (2 * MN * MN * G0)), NE0 = MN * G0 * NL0;

  Object.assign(M, { PW, profile, stringCoeffs, stringNorm2, stringEnergy, modeEnergy, oddExt, stringExact, stringSum, stringL2Err,
    cmul, cdiv, cgamma, gammaR, cstirling, airyAi, airyAiP, airyZeros, bouncerE, wkbE, airyWKB, NL0, NE0, EV });

  /* ================= 4. the plucked string: eigenfunction expansion ================= */
  const KSTR = 80;
  const DECAY = [2, 1, 3];
  D['specfn-plucked-string'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const kind = clamp(Math.round(v.kind), 0, 2), a = pluckA(kind, v.a), N = clamp(Math.round(v.N), 1, 60), t0 = clamp(v.t, 0, 2);
      const b = stringCoeffs(kind, a, KSTR), err = stringL2Err(b, N, kind, a), Etot = stringEnergy(kind, a);
      let EN = 0; for (let n = 1; n <= N; n++) EN += modeEnergy(b, n);
      let bmax = 0; for (let n = 1; n <= KSTR; n++) bmax = Math.max(bmax, Math.abs(b[n]));
      const missing = []; for (let n = 1; n <= 24; n++) if (Math.abs(b[n]) < 1e-9 * bmax) missing.push(n);

      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The string at time \(t\) (period \(2\)): the exact motion \(u=\tfrac12\bigl(F(x-t)+F(x+t)\bigr)\) in ${inkName(0)}, and the sum of the first \(N=${N}\) modes \(\sum b_n\sin(n\pi x)\cos(n\pi t)\) in blue. ${kind === 0 ? 'Drag the gold point to move where the string is plucked.' : 'Drag the gold point to move the shape along the string.'} Heights are scaled; a real pluck is a few millimeters on a string tens of centimeters long.`, tx`時刻 \(t\)（周期 \(2\)）での弦です。${inkName(1)}は厳密な運動 \(u=\tfrac12\bigl(F(x-t)+F(x+t)\bigr)\)、青は最初の \(N=${N}\) 個のモードの和 \(\sum b_n\sin(n\pi x)\cos(n\pi t)\) です。${kind === 0 ? '金色の点をドラッグすると、はじく位置が変わります。' : '金色の点をドラッグすると、形が弦に沿って動きます。'}高さは拡大しています。実際のはじきは、長さ数十センチの弦の上で数ミリです。`));
      const g1 = L.h('div', '', c1), ah = L.h('div', '', c1);
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The coefficients \(|b_n|\) on a logarithmic scale; blue bars are the modes in the sum. Hollow orange marks are harmonics the initial shape does not excite at all: for a pluck at \(a\), every \(n\) with \(na\) a whole number.`, tx`係数 \(|b_n|\) を対数目盛りで描いています。青い棒が和に入っているモードです。オレンジの白抜きの印は、初期の形がまったく励起しない倍音です。位置 \(a\) ではじいたときは、\(na\) が整数になるすべての \(n\) です。`));
      const g2 = L.h('div', '', c2), leg = L.h('div', '', ctx.host);

      const f = L.fig(g1, { x: [0, 1], y: [-1.25, 1.25], aspect: 0.72, maxH: 420, xlabel: tx`\(x\)`, ylabel: tx`\(u\)` });
      f.hline(0, { c: 'muted', w: 1 });
      f.seg([0, -0.3], [0, 0.3], { c: 'ink', w: 5, layer: 'main' }); f.seg([1, -0.3], [1, 0.3], { c: 'ink', w: 5, layer: 'main' });
      const draw = (t) => {
        f.line(L.sample(0, 1, 361, (x) => [x, stringExact(kind, a, x, t)]), { c: 'ink', w: 2.2, layer: 'over' });
        f.line(L.sample(0, 1, 361, (x) => [x, clamp(stringSum(b, N, x, t), -1.24, 1.24)]), { c: 'c1', w: 2.6, layer: 'over' });
      };
      draw(t0);
      f.handle(a, kind === 0 ? 1 : 1.12, { c: 'hl', axis: 'x', bounds: kind === 2 ? [PW, 1 - PW, 0, 1.2] : [0.05, 0.95, 0, 1.2], label: T('pluck position', 'はじく位置'), onDrag: (x) => ctx.set('a', Math.round(clamp(x, 0.05, 0.95) * 100) / 100) });

      const LO = -5.5, fc = L.fig(g2, { x: [0.2, 40.8], y: [LO, 0.5], aspect: 0.72, maxH: 420, xlabel: tx`\(n\)`, ylabel: tx`\(\log_{10}|b_n|\)` });
      const bars = (upto, hl) => {
        for (let n = 1; n <= 40; n++) {
          const q = Math.abs(b[n]);
          if (q < 1e-9 * bmax) { fc.dot(n, LO + 0.18, { c: 'c2', r: 3.2, hollow: true, layer: 'over' }); continue; }
          const top = Math.min(0.5, Math.log10(q)), on = n <= upto, c = n === hl ? 'hl' : on ? 'c1' : 'muted';
          fc.rect(n - 0.36, LO, 0.72, top - LO, { c, fill: c, fo: on ? 0.85 : 0.35, nostroke: true, layer: 'over' });
        }
      };
      bars(N, -1);
      fc.seg([N + 0.5, LO], [N + 0.5, 0.5], { c: 'c2', w: 1.4, dash: '4 3' });
      fc.text(N + 0.5, 0.5, tx`\(N=${N}\)`, { anchor: N > 30 ? 'end' : 'start', dx: N > 30 ? -5 : 5, dy: N < 6 ? 34 : 14, small: true, layer: 'main' });
      // the envelope C n^-p through the largest of n^p |b_n|
      const p = DECAY[kind]; let ref = 0; for (let n = 1; n <= 40; n++) ref = Math.max(ref, Math.abs(b[n]) * Math.pow(n, p));
      fc.line(L.sample(1, 40, 80, (n) => [n, Math.max(LO, Math.log10(ref / Math.pow(n, p)))]), { c: 'c4', w: 1.4, dash: '6 4' });

      st.anim = L.animator(ah, (dt, tt, lab) => {
        const t = t0 + tt * 0.25;
        f.clear('over'); draw(t);
        L.setText(lab, tx`\(t=${(t % 2).toFixed(2)}\)`);
        return tt < 32;
      }, { autoplay: false, once: true, initialT: 0, playLabel: T('Release the string', '弦を放す') });

      L.legend(leg, [{ c: 'ink', label: T('exact motion (d\u2019Alembert)', '厳密な運動（ダランベール）') }, { c: 'c1', label: T(tx`first \(N\) modes`, tx`最初の \(N\) 個のモード`) }, { c: 'c4', dash: true, label: T(tx`envelope \(C\,n^{-${p}}\)`, tx`包絡線 \(C\,n^{-${p}}\)`) }, { c: 'c2', kind: 'dot', label: T('harmonics not excited', '励起されない倍音') }]);
      let maxE = 0; for (let i = 1; i < 400; i++) { const x = i / 400; maxE = Math.max(maxE, Math.abs(stringSum(b, N, x, t0) - stringExact(kind, a, x, t0))); }
      ctx.readout([
        { k: T(tx`fundamental \(b_1\), second \(b_2\)`, tx`基本音 \(b_1\)、第 2 倍音 \(b_2\)`), v: tx`\(${fmt(b[1], 4)},\ ${fmt(b[2], 4)}\)` },
        { k: T(tx`harmonics with \(b_n=0\), \(n\le24\)`, tx`\(b_n=0\) の倍音（\(n\le24\)）`), v: missing.length ? tx`\(${missing.join(',\\ ')}\)` : T('none', 'なし') },
        { k: T(tx`mean error \(\|f-S_N\|\) at \(t=0\)`, tx`\(t=0\) での平均誤差 \(\|f-S_N\|\)`), v: tx`\(${fmt(err, 5)}\)`, tone: 'key' },
        { k: T(tx`largest error at \(t=${fmt(t0, 2)}\)`, tx`\(t=${fmt(t0, 2)}\) での最大誤差`), v: tx`\(${fmt(maxE, 4)}\)`, tone: kind === 1 ? 'warn' : undefined },
        { k: T(tx`energy in the first \(N\) modes`, tx`最初の \(N\) 個のモードのエネルギー`), v: Number.isFinite(Etot) ? tx`\(${fmt((100 * EN) / Etot, 2)}\%\) of \(${fmt(Etot, 4)}\)` : T(tx`\(${fmt(EN, 3)}\), total infinite`, tx`\(${fmt(EN, 3)}\)、全体は無限大`) },
      ], kind === 0 ? T(tx`A kink makes \(b_n\) fall like \(n^{-2}\): the series converges uniformly, and the kinks travel unchanged at speed \(1\), which is why a plucked string never rounds off in this ideal model.`, tx`折れ目があると \(b_n\) は \(n^{-2}\) のように減ります。級数は一様に収束し、折れ目は速さ \(1\) で形を変えずに進みます。この理想的なモデルではじいた弦の角が丸まらないのはそのためです。`)
        : kind === 1 ? T(tx`A jump makes \(b_n\) fall only like \(n^{-1}\): the series converges in the mean but overshoots by about \(9\%\) of the jump beside each edge however large \(N\) is (Gibbs), and the energy \(\tfrac12\int f'^2\,dx\) is infinite.`, tx`跳びがあると \(b_n\) は \(n^{-1}\) のようにしか減りません。級数は平均の意味では収束しますが、\(N\) をどれほど大きくしても、各縁のそばで跳びの約 \(9\%\) だけ行き過ぎます（ギブス現象）。エネルギー \(\tfrac12\int f'^2\,dx\) は無限大です。`)
          : T(tx`The bump has a continuous slope, so \(b_n\) falls like \(n^{-3}\) and a handful of modes carry almost all of the energy.`, tx`こぶは傾きが連続なので、\(b_n\) は \(n^{-3}\) のように減り、わずかなモードがエネルギーのほとんどを担います。`));
    },
  };

  /* ================= 5. the Gamma function over the complex plane (3D) ================= */
  const GX0 = -4.5, GX1 = 4.5, GY0 = -3, GY1 = 3, GCLIP = 6, GSX = 0.42, GSY = 0.42, GSZ = 0.32;
  const gval = (rec, x, y) => { const g = cgamma([x, y]); return rec ? (Number.isFinite(g[0]) ? cdiv([1, 0], g) : [0, 0]) : g; };
  const gmod = (rec, x, y) => { const g = gval(rec, x, y), m = cabs(g); return Number.isFinite(m) ? m : Infinity; };
  /* The relief of |f| over the rectangle, built as a solid block: the surface with exact normals, colored by phase; flat cut
     faces where it would pass the cut height; side walls; a base slab. The grid is graded toward 0, -1, ..., -4 and toward the real
     axis, because the tower at -k is only 1 / (6 k!) wide at the cut (0.007 for k = 4) and an even grid would miss it. */
  const gcut = (rec) => (rec ? 2 : GCLIP), gsz = (rec) => (rec ? 0.25 : GSZ), glev = (rec) => (rec ? [0.5, 1, 1.5] : [1, 2, 3, 4, 5]);   // cut height, scale and level lines of the two views
  const GSLAB = 0.1;                                        // thickness of the slab under height 0, in scene units
  const graded = (hi, cap) => { const a = [0]; let d = 0.003; while (d < hi - 0.4 * cap) { a.push(d); d += Math.min(cap, d * 0.24); } a.push(hi); return a; };
  const GXS = (() => {
    const o = new Set(), h = graded(0.5, 0.06), put = (x) => { if (x > GX0 - 1e-9 && x < GX1 + 1e-9) o.add(Number(x.toFixed(6))); };
    for (let k = -4; k <= 0; k++) for (const d of h) { put(k - d); put(k + d); }
    for (let i = 1; i <= 67; i++) put(0.5 + (4 * i) / 67);
    return [...o].sort((a, b) => a - b);
  })();
  const GYS = (() => { const h = graded(GY1, 0.06); return [...h.slice(1).reverse().map((d) => -d), ...h]; })();
  // psi = Gamma'/Gamma: shifted to Re z >= 8 by the recurrence, then the asymptotic series
  function cdigamma(z) {
    let w = [z[0], z[1]], s = [0, 0];
    while (w[0] < 8) { const q = cdiv([1, 0], w); s = [s[0] - q[0], s[1] - q[1]]; w = [w[0] + 1, w[1]]; }
    const i = cdiv([1, 0], w), i2 = cmul(i, i), l = clog(w);
    let t = [1 / 252, 0]; t = cmul(i2, t); t = [1 / 120 - t[0], -t[1]]; t = cmul(i2, t); t = [1 / 12 - t[0], -t[1]]; t = cmul(i2, t);
    return [s[0] + l[0] - i[0] / 2 - t[0], s[1] + l[1] - i[1] / 2 - t[1]];
  }
  M.cdigamma = cdigamma;
  function relief(rec, tint) {
    const CL = gcut(rec), SZ0 = gsz(rec), nx = GXS.length, ny = GYS.length, hh = new Float64Array(nx * ny), ZC = CL * SZ0;
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) hh[i * ny + j] = gmod(rec, GXS[i], GYS[j]);
    const surf = { p: [], n: [], c: [], i: [] }, cap = { p: [], n: [] }, wall = { p: [], n: [] }, id = new Map(), lines = [];
    // one vertex of the surface; at a cut the height is CL exactly
    const vert = (key, x, y, h) => {
      const got = id.get(key); if (got !== undefined) return got;
      const g = gval(rec, x, y), q = cdigamma([x, y]), sg = rec ? -1 : 1, z = Math.min(h, CL);
      let nxv = 0, nyv = 0; if (Number.isFinite(q[0]) && h > 0) { nxv = (-sg * h * q[0] * SZ0) / GSX; nyv = (sg * h * q[1] * SZ0) / GSY; }
      const len = Math.hypot(nxv, nyv, 1), col = tint(Math.atan2(g[1], g[0])), k = surf.p.length / 3;
      surf.p.push(x * GSX, y * GSY, z * SZ0); surf.n.push(nxv / len, nyv / len, 1 / len); surf.c.push(col.r, col.g, col.b);
      id.set(key, k); return k;
    };
    const cutT = (h0, h1) => { const w = (h) => 1 / Math.max(h, 1e-9); return (w(h0) - 1 / CL) / (w(h0) - w(h1)); };   // 1 / h is nearly linear at a pole
    const tri = (A, B, C) => {
      const P = [A, B, C], up = P.map((q) => q.h > CL), n = up.filter(Boolean).length;
      const low = [], high = [];
      for (let k = 0; k < 3; k++) {
        const a = P[k], b = P[(k + 1) % 3];
        (up[k] ? high : low).push(a);
        if (n % 3 && up[k] !== up[(k + 1) % 3]) {
          const [p, q] = a.k < b.k ? [a, b] : [b, a], t = cutT(p.h, q.h), c = { k: p.k * 4 + (q.k - p.k === 1 ? 1 : q.k - p.k === ny ? 2 : q.k - p.k === ny + 1 ? 3 : 0) + 1e7, x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t, h: CL };
          low.push(c); high.push(c);
        }
      }
      if (low.length > 2) {
        const v = low.map((q) => vert(q.k, q.x, q.y, q.h));
        for (let k = 1; k + 1 < v.length; k++) surf.i.push(v[0], v[k], v[k + 1]);
        for (let k = 1; k + 1 < low.length; k++) for (const L0 of glev(rec)) {
          const T3 = [low[0], low[k], low[k + 1]], e = [];
          for (let m = 0; m < 3; m++) { const a = T3[m], b = T3[(m + 1) % 3]; if ((a.h > L0) !== (b.h > L0)) { const t = (L0 - a.h) / (b.h - a.h); e.push([(a.x + (b.x - a.x) * t) * GSX, (a.y + (b.y - a.y) * t) * GSY, L0 * SZ0]); } }
          if (e.length === 2) lines.push(e);
        }
      }
      for (let k = 1; k + 1 < high.length; k++) for (const q of [high[0], high[k], high[k + 1]]) { cap.p.push(q.x * GSX, q.y * GSY, ZC); cap.n.push(0, 0, 1); }
    };
    const at = (i, j) => ({ k: i * ny + j, x: GXS[i], y: GYS[j], h: hh[i * ny + j] });
    for (let i = 0; i + 1 < nx; i++) for (let j = 0; j + 1 < ny; j++) { const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1); if ((i + j) % 2) { tri(a, b, c); tri(a, c, d); } else { tri(a, b, d); tri(b, c, d); } }
    // the four walls, from the edge of the surface (or of a cut face) down to the bottom of the slab, and the bottom
    const side = (pts, n) => {
      for (let k = 0; k + 1 < pts.length; k++) {
        const a = pts[k], b = pts[k + 1], run = [a];
        if ((a.h > CL) !== (b.h > CL)) { const t = cutT(a.h, b.h); run.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, h: CL }); }
        run.push(b);
        for (let m = 0; m + 1 < run.length; m++) {
          const [p, q] = [run[m], run[m + 1]], P0 = [p.x * GSX, p.y * GSY, Math.min(p.h, CL) * SZ0], Q0 = [q.x * GSX, q.y * GSY, Math.min(q.h, CL) * SZ0], P1 = [P0[0], P0[1], -GSLAB], Q1 = [Q0[0], Q0[1], -GSLAB];
          wall.p.push(...P1, ...Q1, ...Q0, ...P1, ...Q0, ...P0); for (let s = 0; s < 6; s++) wall.n.push(...n);
        }
      }
    };
    side(GXS.map((_, i) => at(i, 0)), [0, -1, 0]); side(GXS.map((_, i) => at(nx - 1 - i, ny - 1)), [0, 1, 0]);
    side(GYS.map((_, j) => at(nx - 1, j)), [1, 0, 0]); side(GYS.map((_, j) => at(0, ny - 1 - j)), [-1, 0, 0]);
    return { surf, cap, wall, lines };
  }
  // the slice Im z = y as pieces that stop where the relief is cut
  function sliceRuns(rec, y) {
    const CL = gcut(rec), SZ0 = gsz(rec), runs = []; let cur = [], prev = null;
    for (const x of GXS) {
      const h = gmod(rec, x, y), p = { x, h };
      if (prev && (prev.h > CL) !== (h > CL)) { const a = 1 / Math.max(prev.h, 1e-9), b = 1 / Math.max(h, 1e-9), t = (a - 1 / CL) / (a - b); cur.push([(prev.x + (x - prev.x) * t) * GSX, y * GSY, CL * SZ0]); if (h > CL) { runs.push(cur); cur = []; } }
      if (h <= CL) cur.push([x * GSX, y * GSY, h * SZ0]);
      prev = p;
    }
    if (cur.length) runs.push(cur);
    return runs.filter((q) => q.length > 1);
  }
  Object.assign(M, { relief, sliceRuns, GAMMA3D: { GSX, GSY, GCLIP, gcut, gsz } });
  D['specfn-gamma'] = {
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
      st.ctx = ctx;
      const rec = Math.round(v.view) === 1, zx = clamp(v.zx, GX0, GX1), zy = clamp(v.zy, GY0, GY1);
      const g = gval(rec, zx, zy), mg = cabs(g), pole = !Number.isFinite(mg);
      st.g = { rec, zx, zy };
      const nm = rec ? tx`1/\Gamma` : tx`\Gamma`;
      L.setText(st.cap1, T(rec ? tx`The height \(|1/\Gamma(z)|\) over the plane of \(z=x+iy\), as a solid block colored by the phase of \(1/\Gamma\) with level lines every \(0.5\) and cut flat at height \(${gcut(1)}\) (pale faces). \(1/\Gamma\) is entire: where \(\Gamma\) has poles it has simple zeros, the sharp pits at \(0,-1,-2,\dots\). The orange curve is the slice at \(y=${fmt(zy, 2)}\); drag the gold point over the surface.` : tx`The height \(|\Gamma(z)|\) over the plane of \(z=x+iy\), as a solid block colored by phase, with level lines at heights \(1\) to \(5\) and a flat cut at height \(${GCLIP}\) (pale faces). The towers stand on the poles \(0,-1,-2,\dots\) and get thinner like the residues \(1/k!\); the last is drawn a little thicker than it is. The orange curve is the slice at \(y=${fmt(zy, 2)}\); drag the gold point over the surface.`,
        rec ? tx`平面 \(z=x+iy\) の上の高さ \(|1/\Gamma(z)|\) を中の詰まった模型にし、\(1/\Gamma\) の位相で色分けして、\(0.5\) ごとに等高線を引き、高さ \(${gcut(1)}\) で平らに切っています（淡い面）。\(1/\Gamma\) は整関数で、\(\Gamma\) の極のところに単純な零点をもちます。\(0,-1,-2,\dots\) の鋭いくぼみがそれです。オレンジの曲線は \(y=${fmt(zy, 2)}\) での断面です。金色の点を曲面の上でドラッグしてください。` : tx`平面 \(z=x+iy\) の上の高さ \(|\Gamma(z)|\) を中の詰まった模型にし、\(\Gamma\) の位相で色分けしています。高さ \(1\) から \(5\) に等高線を引き、高さ \(${GCLIP}\) で平らに切っています（淡い面）。塔が立っているのは極 \(0,-1,-2,\dots\) で、留数 \(1/k!\) のように細くなっていきます（最後の塔は実際より少し太く描いています）。オレンジの曲線は \(y=${fmt(zy, 2)}\) での断面です。金色の点を曲面の上でドラッグしてください。`));
      L.setText(st.cap2, T(tx`The phase portrait of \(${nm}\) over the same rectangle, real part across and imaginary part up. One full turn of hue is one turn of the argument, light and dark bands step by factors of two in modulus, and all the colors meet at each ${rec ? 'zero' : 'pole'} (circles). Drag the gold point.`, tx`同じ長方形の上での \(${nm}\) の位相の図で、横が実部、縦が虚部です。色相の一周が偏角の一周、明暗の帯は絶対値の 2 倍ごとの変化で、${rec ? '零点' : '極'}（丸印）にはすべての色が集まります。金色の点をドラッグしてください。`));
      L.setText(st.cap3, T(rec ? tx`Slices along horizontal lines: \(1/\Gamma(x)\) on the real axis (${inkName(0)}) and \(|1/\Gamma(x+iy)|\) at \(y=${fmt(zy, 2)}\) (orange).` : tx`Slices along horizontal lines: \(\Gamma(x)\) on the real axis (${inkName(0)}, with the factorials \((n-1)!\) as dots), \(|\Gamma(x+iy)|\) at \(y=${fmt(zy, 2)}\) (orange) and Stirling's \(\sqrt{2\pi/x}\,(x/e)^x\) (violet, dashed). Off the axis the poles smooth out.`,
        rec ? tx`水平線に沿った断面です。実軸上の \(1/\Gamma(x)\)（${inkName(1)}）と、\(y=${fmt(zy, 2)}\) での \(|1/\Gamma(x+iy)|\)（オレンジ）です。` : tx`水平線に沿った断面です。実軸上の \(\Gamma(x)\)（${inkName(1)}、点は階乗 \((n-1)!\)）、\(y=${fmt(zy, 2)}\) での \(|\Gamma(x+iy)|\)（オレンジ）、スターリングの \(\sqrt{2\pi/x}\,(x/e)^x\)（紫の破線）です。実軸を離れると極はならされます。`));

      // the phase portrait with a handle
      st.g2.replaceChildren(); st.g2b.replaceChildren();
      const fp = L.fig(st.g2, { x: [GX0, GX1], y: [GY0, GY1], equal: true, maxH: 320, xlabel: tx`\(\operatorname{Re}z\)` });
      fp.raster((x, y) => { const q = gval(rec, x, y); return Number.isFinite(q[0]) ? L.cmaps.phase(Math.atan2(q[1], q[0]), cabs(q)) : [255, 255, 255]; }, { res: 3 });
      for (let k = 0; k >= -4; k--) fp.dot(k, 0, { c: 'ink', r: 3, hollow: !rec, layer: 'main' });
      fp.handle(zx, zy, { c: 'hl', label: tx`\(z\)`, bounds: [GX0, GX1, GY0, GY1], onDrag: (x, y) => { ctx.set('zx', Math.round(x * 20) / 20, true); ctx.set('zy', Math.round(y * 20) / 20); } });
      // the slice
      const fs = L.fig(st.g2b, { x: [GX0, GX1], y: rec ? [-2.5, 2.5] : [-6, 6], aspect: 0.58, maxH: 260, xlabel: tx`\(x\)` });
      fs.hline(0, { c: 'muted', w: 1 });
      const YM = rec ? 2.5 : 6, segs = []; let cur = [];
      for (const q of L.sample(GX0, GX1, 900, (x) => [x, rec ? 1 / gammaR(x) : gammaR(x)])) { if (Number.isFinite(q[1]) && Math.abs(q[1]) <= YM) cur.push(q); else if (cur.length) { segs.push(cur); cur = []; } }
      if (cur.length) segs.push(cur); segs.forEach((sg) => fs.line(sg, { c: 'ink', w: 2 }));
      if (!rec) { for (let k = 0; k >= -4; k--) fs.seg([k, -YM], [k, YM], { c: 'muted', w: 1, dash: '3 4' }); fs.line(L.sample(0.35, 4.02, 160, (x) => [x, Math.min(YM, cabs(cstirling([x, 0])))]), { c: 'c4', w: 1.6, dash: '5 4' }); for (let k = 1; k <= 4; k++) fs.dot(k, gammaR(k), { c: 'ink', r: 3.5, layer: 'main' }); }
      let run = []; const flush = () => { if (run.length > 1) fs.line(run, { c: 'c2', w: 2.4 }); run = []; };
      for (let i = 0; i <= 1200; i++) { const x = GX0 + ((GX1 - GX0) * i) / 1200, h = gmod(rec, x, zy); if (h <= YM) run.push([x, h]); else flush(); } flush();
      if (mg <= YM) fs.dot(zx, mg, { c: 'hl', r: 5.5, layer: 'over' });

      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'ink', label: T(rec ? tx`\(1/\Gamma(x)\), real axis` : tx`\(\Gamma(x)\), real axis`, rec ? tx`実軸上の \(1/\Gamma(x)\)` : tx`実軸上の \(\Gamma(x)\)`) }, { c: 'c2', label: T(tx`slice at \(\operatorname{Im}z=${fmt(zy, 2)}\)`, tx`\(\operatorname{Im}z=${fmt(zy, 2)}\) での断面`) }, ...(rec ? [] : [{ c: 'c4', dash: true, label: T('Stirling', 'スターリング') }]), { c: 'hl', kind: 'dot', label: tx`\(z\)` }]);
      const omz = cgamma([1 - zx, -zy]), refl = cmul(cmul(cgamma([zx, zy]), omz), csin([PI * zx, PI * zy])), reflErr = cabs([refl[0] - PI, refl[1]]);
      const stErr = zx > 0.2 ? cabs(cdiv(cstirling([zx, zy]), cgamma([zx, zy]))) - 1 : NaN;
      const gTex = pole ? tx`\infty` : tx`${fmt(g[0], 4)}${g[1] < 0 ? '-' : '+'}${fmt(Math.abs(g[1]), 4)}\,i`;
      ctx.readout([
        { k: tx`\(z\)`, v: tx`\(${fmt(zx, 2)}${zy < 0 ? '-' : '+'}${fmt(Math.abs(zy), 2)}\,i\)` },
        { k: tx`\(${nm}(z)\)`, v: tx`\(${gTex}\)`, tone: 'key' },
        { k: T('modulus, argument', '絶対値、偏角'), v: pole ? tx`\(\infty\)` : tx`\(${fmt(mg, 4)}\), \(${fmt(Math.atan2(g[1], g[0]) / DEG, 1)}^\circ\)` },
        { k: T(tx`reflection \(\Gamma(z)\Gamma(1-z)\sin\pi z=\pi\), error`, tx`反転公式 \(\Gamma(z)\Gamma(1-z)\sin\pi z=\pi\) の誤差`), v: Number.isFinite(reflErr) ? tx`\(${reflErr < 1e-12 ? '<10^{-12}' : fmt(reflErr, 12)}\)` : '\u2013', tone: 'good' },
        { k: T('Stirling, relative error', 'スターリング、相対誤差'), v: Number.isFinite(stErr) ? tx`\(${fmt(100 * stErr, 3)}\%\)` : T(tx`for \(\operatorname{Re}z>0\) only`, tx`\(\operatorname{Re}z>0\) のみ`) },
      ], zx > 0 && !rec ? T(tx`For \(\operatorname{Re}z>0\), \(|\Gamma(x+iy)|\le\Gamma(x)\): the integral \(\int_0^\infty t^{x-1}e^{-t}t^{iy}\,dt\) only gains cancellation from the factor \(t^{iy}\). Along vertical lines \(|\Gamma|\) dies like \(\sqrt{2\pi}\,|y|^{x-1/2}e^{-\pi|y|/2}\).`, tx`\(\operatorname{Re}z>0\) では \(|\Gamma(x+iy)|\le\Gamma(x)\) です。積分 \(\int_0^\infty t^{x-1}e^{-t}t^{iy}\,dt\) は、因子 \(t^{iy}\) によって打ち消し合いが増えるだけだからです。垂直線に沿って \(|\Gamma|\) は \(\sqrt{2\pi}\,|y|^{x-1/2}e^{-\pi|y|/2}\) のように消えていきます。`)
        : T(tx`\(\Gamma\) never vanishes, so \(1/\Gamma\) is entire, with simple zeros at \(0,-1,-2,\dots\). The reflection formula carries values from the right half-plane to the left: that is how the poles appear, as the zeros of \(\sin\pi z\).`, tx`\(\Gamma\) は決して 0 にならないので、\(1/\Gamma\) は整関数で、\(0,-1,-2,\dots\) に単純な零点をもちます。反転公式は右半平面の値を左半平面へ運びます。極は \(\sin\pi z\) の零点としてこうして現れます。`));

      const drawFlat = () => {
        st.v3.replaceChildren();
        const ff = L.fig(st.v3, { x: [GX0, GX1], y: [GY0, GY1], equal: true, maxH: 440, xlabel: tx`\(\operatorname{Re}z\)`, ylabel: tx`\(\operatorname{Im}z\)` });
        ff.raster((x, y) => Math.min(gcut(rec), gmod(rec, x, y)) / gcut(rec), { cmap: 'seq', res: 4 });
        ff.dot(zx, zy, { c: 'hl', r: 5, layer: 'over' });
        L.setText(st.cap1, T(tx`The modulus \(|${nm}(x+iy)|\) as a map, cut off at \(${gcut(rec)}\): the stronger the color, the larger the value.`, tx`絶対値 \(|${nm}(x+iy)|\) を地図として描き、\(${gcut(rec)}\) で切っています。色が濃いほど値は大きくなります。`));
      };
      const H = (x, y) => Math.min(gcut(st.g.rec), gmod(st.g.rec, x, y)) * gsz(st.g.rec);
      const narrow = (ctx.host.clientWidth || 900) < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: narrow ? 0.95 : 0.8, maxH: 540, camera: narrow ? [-1.7, -7.6, 4.6] : [-1.35, -5.75, 3.5], target: narrow ? [0.05, 0, 0.45] : [0, -0.05, 0.6], fov: 34, maxPolar: 1.5,
        label: T('3D modulus surface of the Gamma function. Drag to rotate, drag the gold point to move z.', 'ガンマ関数の絶対値の 3D 曲面。ドラッグで回転、金色の点で z を動かせます。'),
        init(S) {
          st.flat = false; st.key = undefined; st.sy = undefined; S._floorZ = -GSLAB; S.studio?.setAO?.(false);     // the colors are data: no grain over them
          const TH = S.THREE, plaster = new TH.Color(S.dark ? '#c4bdaf' : '#e9e3d6'), line = new TH.Color('#2a251e');
          st.tint = (arg) => S.cmap.phase(arg, 1.5).lerp(plaster, 0.16);
          st.runs = L.seq(7, () => S.tube([[0, 0, 0], [1, 0, 0]], { r: 0.021, c: 'c2', radial: 12 }));
          const part = (o, c = plaster) => { const m = new TH.Mesh(new TH.BufferGeometry(), S.mat(c, o)); m.castShadow = st.runs[0].castShadow; return S.add(m); };
          st.surf = part({ vertexColors: true, rough: 0.5, coat: 0.25, coatRough: 0.45 }); st.cap = part({ rough: 0.8, coat: 0 }, new TH.Color(S.dark ? '#b3ab9b' : '#d9d1c0')); st.wall = part({ rough: 0.75, coat: 0 });
          // the tower at -4 is 0.014 wide at the cut, less than a pixel: a rod with the same phases round it, never thinner than 0.013 scene units, keeps it whole
          { const K = 16, top = GCLIP * GSZ, r = (h) => Math.max(0.0065, GSX / (24 * h)); st.spike = S.sweep((u) => [-4 * GSX, 0, GSZ + (top - GSZ) * u], (u) => S.ring(r(1 + (GCLIP - 1) * u), K), { n: 24, up: [1, 0, 0], colour: (u, j) => st.tint((-TAU * j) / K), rough: 0.5, coat: 0.25, coatRough: 0.45, caps: true }); }
          st.level = S.lines([], { c: new TH.Color('#ffffff'), opacity: 0.85, w: 1.2 });
          st.real = S.lines([], { c: line, opacity: 0.85, w: 1.6 });
          // a ruler on the table along two edges of the block
          const x1 = GX1 * GSX, x0 = GX0 * GSX, y0 = GY0 * GSY, z = -GSLAB + 0.002, tk = [], every = narrow ? 2 : 1;
          tk.push([[GX0 * GSX, y0 - 0.05, z], [x1, y0 - 0.05, z]], [[x0 - 0.05, y0, z], [x0 - 0.05, -y0, z]]);
          for (let k = -4; k <= 4; k++) { tk.push([[k * GSX, y0 - 0.05, z], [k * GSX, y0 - 0.12, z]]); if (k % every === 0) S.label(String(k).replace('-', '\u2212'), [k * GSX, y0 - 0.2, z], { small: true, c: 'muted', align: 'middle', dx: 0, dy: 8 }); }
          for (let k = -3; k <= 3; k++) { tk.push([[x0 - 0.05, k * GSY, z], [x0 - 0.12, k * GSY, z]]); if (k % 2 === 0) S.label(String(k).replace('-', '\u2212'), [x0 - 0.21, k * GSY, z], { small: true, c: 'muted', align: 'middle', dx: 0, dy: 8, occlude: true }); }
          S.lines(tk, { c: 'muted', opacity: 0.9, w: 1.3 });
          S.label(tx`\(\operatorname{Re}z\)`, [x1 - 0.1, y0 - 0.36, z], { math: true, c: 'muted', align: 'middle', dx: 0, dy: 12 });
          S.label(tx`\(\operatorname{Im}z\)`, [x0 - 0.42, 1 * GSY, z], { math: true, c: 'muted', align: 'middle', dx: 0, dy: 8, occlude: true });
          st.h = S.handle([0, 0, 0], { c: 'hl', r: 0.075, plane: [[0, 0, 1], [0, 0, 0]], label: tx`\(z\)`, onDrag: (q) => {
            const x = Math.round(clamp(q.x / GSX, GX0, GX1) * 20) / 20, y = Math.round(clamp(q.y / GSY, GY0, GY1) * 20) / 20;
            st.ctx.set('zx', x, true); st.ctx.set('zy', y);
            return [x * GSX, y * GSY, H(x, y)];
          } });
        },
        update(S) {
          const G = st.g, key = G.rec ? 1 : 0;
          if (st.key !== key) {
            st.key = key; st.sy = undefined;
            // Gamma: from the front, a little to the left; 1 / Gamma: from above, into the valley
            if (G.rec) lookFit(S, [-0.13, -0.5, 0.86], [0, -0.1, 0.1], 6.4, 9.2); else lookFit(S, [-0.21, -0.87, 0.45], [0, -0.05, 0.55], 6.5, 9.4);
            const R = relief(G.rec, st.tint), TH = S.THREE;
            for (const [m, o] of [[st.surf, R.surf], [st.cap, R.cap], [st.wall, R.wall]]) {
              const g = new TH.BufferGeometry(); m.geometry.dispose();
              g.setAttribute('position', new TH.Float32BufferAttribute(o.p, 3)); g.setAttribute('normal', new TH.Float32BufferAttribute(o.n, 3));
              if (o.c) g.setAttribute('color', new TH.Float32BufferAttribute(o.c, 3)); if (o.i) g.setIndex(o.i);
              m.geometry = g; m.visible = o.p.length > 0;
            }
            st.level.update(R.lines); st.spike.visible = !G.rec;
            const thin = (p) => p[0] / GSX < -2.5 && Math.abs(p[0] / GSX - Math.round(p[0] / GSX)) < 0.06 && !G.rec;   // the line would hide the two thinnest towers
            st.real.update(sliceRuns(G.rec, 0).flatMap((q) => q.slice(1).map((p, i) => [q[i], p])).filter(([p, q]) => !thin(p) && !thin(q)));
          }
          if (st.sy !== G.zy) { st.sy = G.zy; const R = sliceRuns(G.rec, G.zy); st.runs.forEach((t, i) => t.update(R[i] || [])); }
          const hz = H(G.zx, G.zy);
          st.h.at([G.zx * GSX, G.zy * GSY, hz]); st.h.setPlane([0, 0, 1], [0, 0, hz]);
          S.invalidate();
        },
        fallback() { st.flat = true; setTimeout(drawFlat, 0); },
      });
      if (st.flat) drawFlat();
    },
  };

  /* ================= 6. Airy functions and the quantum bouncer ================= */
  const AIMAX = 0.5357;                                   // the largest value of Ai, at x = -1.0188
  D['specfn-airy'] = {
    render(ctx, v) {
      const E = clamp(v.E, 0.2, 10), wkb = Math.round(v.wkb) === 1, Z = airyZeros(6), lev = Z.map((q) => -q);
      const miss = airyAi(-E);
      let n0 = 0; for (let i = 1; i < lev.length; i++) if (Math.abs(lev[i] - E) < Math.abs(lev[n0] - E)) n0 = i;
      const nodes = lev.filter((q) => q < E - 1e-9).length;   // zeros of Ai(z - E) in z > 0
      const ZM = 12, YM = 11.2, A = 0.95 / AIMAX;

      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`A particle above a mirror at \(z=0\) in uniform gravity, in units of \(\ell_0\) and \(mg\ell_0\): the potential \(V=z\) (gray), the energy \(E\) (gold, dashed; drag it), and the one solution that decays upward, \(\psi(z)=\operatorname{Ai}(z-E)\), drawn on its energy line. Classically the particle turns back at \(z=E\). ${wkb ? 'Violet, dashed: the WKB approximation, which fails at the turning point.' : ''}`, tx`一様な重力のもとで、\(z=0\) の鏡の上にある粒子です。単位は \(\ell_0\) と \(mg\ell_0\) です。ポテンシャル \(V=z\)（灰色）、エネルギー \(E\)（金色の破線、ドラッグできます）、そして上に向かって減衰するただ一つの解 \(\psi(z)=\operatorname{Ai}(z-E)\) をエネルギーの線の上に描いています。古典的には粒子は \(z=E\) で折り返します。${wkb ? '紫の破線は WKB 近似で、転回点で破綻します。' : ''}`));
      const g1 = L.h('div', '', c1);
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The value at the mirror, \(\psi(0)=\operatorname{Ai}(-E)\), as a function of \(E\). The mirror demands \(\psi(0)=0\), so the allowed energies are \(E_n=-a_n\), minus the zeros of \(\operatorname{Ai}\)${wkb ? tx`; the violet ticks are the WKB values \(\bigl(\tfrac{3\pi}{2}(n-\tfrac14)\bigr)^{2/3}\)` : ''}.`, tx`鏡の位置での値 \(\psi(0)=\operatorname{Ai}(-E)\) を \(E\) の関数として描いています。鏡は \(\psi(0)=0\) を要求するので、許されるエネルギーは \(\operatorname{Ai}\) の零点の符号を変えた \(E_n=-a_n\) です${wkb ? tx`。紫の目盛りは WKB の値 \(\bigl(\tfrac{3\pi}{2}(n-\tfrac14)\bigr)^{2/3}\) です` : ''}。`));
      const g2 = L.h('div', '', c2), leg = L.h('div', '', ctx.host);

      const f = L.fig(g1, { x: [-1, ZM], y: [0, YM], aspect: 0.82, maxH: 440, xlabel: tx`\(z/\ell_0\)`, ylabel: tx`\(E/mg\ell_0\)` });
      f.rect(-1, 0, 1, YM - 1, { c: 'muted', fill: 'muted', fo: 0.35, nostroke: true, layer: 'under' });
      f.seg([0, 0], [0, YM - 1], { c: 'ink', w: 3 });
      f.line([[0, 0], [YM, YM]], { c: 'muted', w: 2 });
      lev.forEach((q, i) => { if (q < YM - 0.3) { f.seg([0, q], [q, q], { c: 'c1', w: 1, op: 0.45 }); f.text(-0.52, q, tx`\(E_${i + 1}\)`, { dy: 5, small: true, c: 'c1', layer: 'main' }); } });
      f.seg([0, E], [ZM, E], { c: 'hl', w: 1.4, dash: '5 4' });
      f.line(L.sample(0, ZM, 480, (z) => [z, E + A * airyAi(z - E)]), { c: 'c1', w: 2.6 });
      if (wkb) for (const [lo, hi] of [[0, E - 0.35], [E + 0.35, ZM]]) if (hi > lo) f.line(L.sample(lo, hi, 300, (z) => [z, E + clamp(A * airyWKB(z - E), -1.6, 1.6)]), { c: 'c4', w: 1.5, dash: '5 4' });
      f.dot(E, E, { c: 'ink', r: 4, hollow: true, layer: 'main' });
      if (Math.abs(miss) > 0.01) f.seg([0, E], [0, E + A * miss], { c: 'c2', w: 5, layer: 'over' });
      f.handle(Math.min(ZM - 0.8, E + 1.6), E, { c: 'hl', axis: 'y', bounds: [0, ZM, 0.2, 10], label: T('energy', 'エネルギー'), onDrag: (x, y) => ctx.set('E', Math.round(clamp(y, 0.2, 10) * 100) / 100) });

      const fm = L.fig(g2, { x: [0, 10], y: [-0.62, 0.62], aspect: 0.82, maxH: 440, xlabel: tx`\(E\)`, ylabel: tx`\(\operatorname{Ai}(-E)\)` });
      fm.hline(0, { c: 'muted', w: 1 });
      fm.line(L.sample(0, 10, 400, (e) => [e, airyAi(-e)]), { c: 'c1', w: 2.4 });
      lev.forEach((q, i) => { if (q < 10) { fm.dot(q, 0, { c: 'c1', r: 4.5, hollow: true, layer: 'main' }); fm.text(q, 0, tx`\(E_${i + 1}\)`, { dx: 9, dy: i % 2 ? 19 : -9, anchor: 'start', small: true, c: 'c1', layer: 'main' }); } });
      if (wkb) for (let n = 1; n <= 6; n++) { const w = wkbE(n); if (w < 10) fm.seg([w, -0.09], [w, 0.09], { c: 'c4', w: 2 }); }
      fm.seg([E, -0.62], [E, 0.62], { c: 'hl', w: 1.2, dash: '4 3' });
      fm.handle(E, miss, { c: 'hl', axis: 'x', bounds: [0.2, 10, -0.62, 0.62], label: T('energy', 'エネルギー'), onDrag: (x) => ctx.set('E', Math.round(clamp(x, 0.2, 10) * 100) / 100) });

      L.legend(leg, [{ c: 'c1', label: T(tx`\(\psi=\operatorname{Ai}(z-E)\) and the levels \(E_n\)`, tx`\(\psi=\operatorname{Ai}(z-E)\) と準位 \(E_n\)`) }, { c: 'muted', label: tx`\(V=z\)` }, ...(wkb ? [{ c: 'c4', dash: true, label: T('WKB', 'WKB') }] : []), { c: 'c2', label: T(tx`miss at the mirror, \(\psi(0)\)`, tx`鏡でのずれ \(\psi(0)\)`) }]);
      const En = lev[n0], Ew = wkbE(n0 + 1), peV = (q) => (q * NE0) / EV * 1e12;
      ctx.readout([
        { k: T(tx`miss at the mirror \(\psi(0)=\operatorname{Ai}(-E)\)`, tx`鏡でのずれ \(\psi(0)=\operatorname{Ai}(-E)\)`), v: tx`\(${fmt(miss, 5)}\)`, tone: Math.abs(miss) < 2e-3 ? 'good' : 'warn' },
        { k: T(tx`nearest level \(E_${n0 + 1}=-a_${n0 + 1}\)`, tx`最も近い準位 \(E_${n0 + 1}=-a_${n0 + 1}\)`), v: tx`\(${fmt(En, 5)}\)`, tone: 'key' },
        { k: T(tx`WKB \(E_${n0 + 1}\), relative error`, tx`WKB の \(E_${n0 + 1}\)、相対誤差`), v: tx`\(${fmt(Ew, 4)}\), \(${fmt((100 * (Ew - En)) / En, 2)}\%\)` },
        { k: T(tx`nodes of \(\psi\) above the mirror`, tx`鏡より上の \(\psi\) の節`), v: tx`\(${nodes}\)` },
        { k: T(tx`neutron: \(E_${n0 + 1}\), turning height`, tx`中性子：\(E_${n0 + 1}\)、折り返しの高さ`), v: tx`\(${fmt(peV(En), 3)}\ \text{peV}\), \(${fmt(En * NL0 * 1e6, 1)}\ \mu\text{m}\)` },
      ], Math.abs(miss) < 2e-3 ? T(tx`An eigenstate: \(\psi\) vanishes at the mirror and has \(${n0}\) node${n0 === 1 ? '' : 's'} above it, as Sturm's theorem demands of the level \(E_${n0 + 1}\). Inside the classically forbidden region \(z>E\) it still decays smoothly; the particle is found there with small but nonzero probability.`, tx`固有状態です。\(\psi\) は鏡で 0 になり、その上に \(${n0}\) 個の節をもちます。スツルムの定理が第 \(${n0 + 1}\) 準位に求めるとおりです。古典的に禁止された領域 \(z>E\) でも滑らかに減衰していて、粒子は小さいながら 0 でない確率でそこに見つかります。`)
        : T(tx`Not an eigenstate: the decaying solution does not reach zero at the mirror (orange bar). Drag the energy until the bar vanishes; that happens only at the zeros of \(\operatorname{Ai}\).`, tx`固有状態ではありません。減衰する解は鏡のところで 0 になっていません（オレンジの棒）。棒が消えるまでエネルギーをドラッグしてください。それが起こるのは \(\operatorname{Ai}\) の零点だけです。`));
    },
  };
})();
