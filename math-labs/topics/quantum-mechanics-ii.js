'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  // numbers for TeX: fixed decimals, never an exponent
  const fmt = (x, d = 3) => { if (!Number.isFinite(x)) return '\\infty'; const a = Number(x.toFixed(d)); return (a < 0 ? '-' : '') + String(Math.abs(a)); };
  const sig = (x, s = 3) => { if (!Number.isFinite(x) || x === 0) return fmt(x, 0); const e = Math.floor(Math.log10(Math.abs(x))); if (e >= -3 && e <= 4) return fmt(x, Math.max(0, s - 1 - e)); const m = x / 10 ** e; return `${m.toFixed(s - 1)}\\times10^{${e}}`; };

  /* ---------------- models (no DOM) ----------------
   * Units for the electron labs: lengths in nm, energies in eV, times in fs. CE = hbar^2/2m_e = 0.0380998 eV nm^2,
   * HB = hbar = 0.6582120 eV fs, so a free electron has E = CE k^2 and its phase turns as exp(-i E t / HB).
   * 1. Finite square well V = -V0 for |x| < a (a = w/2), 0 outside. With k = sqrt(E+V0)/sqrt(CE), kappa = sqrt(-E)/sqrt(CE),
   *    z = ka, eta = kappa a, continuity of psi'/psi at x = a gives eta = z tan z (even states) or eta = -z cot z (odd), and
   *    z^2 + eta^2 = z0^2, z0 = a sqrt(V0/CE). On [n pi/2, (n+1) pi/2) the n-th branch rises from 0 to infinity, so state n
   *    exists exactly when n pi/2 < z0 and is found by bisection. E_n = -V0 eta_n^2/z0^2. As z0 -> infinity, z_n -> (n+1) pi/2,
   *    the infinite well. fdLevels diagonalises a finite-difference Hamiltonian (Sturm bisection) as an independent check.
   * 2. Rectangular barrier V0 on [0, a]. For each k the exact scattering state is e^{ikx} + r e^{-ikx}, A e^{qx} + B e^{-qx},
   *    t e^{ikx}, q = sqrt(V0 - E)/sqrt(CE) (imaginary above the barrier). A Gaussian packet
   *    psi(x,0) = (2 pi s^2)^{-1/4} exp(-(x-x0)^2/4s^2 + i k0 x) has phi(k) = (2s^2/pi)^{1/4} exp(-s^2 (k-k0)^2 - i k x0), and
   *    psi(x,t) = (2 pi)^{-1/2} int phi(k) psi_k(x) exp(-i CE k^2 t/HB) dk is the exact solution of the time-dependent
   *    Schroedinger equation. Its transmitted probability tends to int |phi|^2 T(k) dk. splitStep evolves the same packet
   *    on a grid with the split-step Fourier method, and the checks compare the two.
   * 3. Harmonic oscillator, hbar = m = omega = 1: H0 = p^2/2 + x^2/2, x = (a + a^dagger)/sqrt 2. The perturbation lambda V,
   *    V = x^4, x^2 or x, is built as a matrix in the oscillator basis and H0 + lambda V is diagonalised (Jacobi, split by
   *    parity when V is even). Perturbation theory: E1 = V_nn, E2 = sum_{m != n} |V_mn|^2/(n - m). Closed forms:
   *    x^4: E1 = (3/4)(2n^2 + 2n + 1), E2 = -(34 n^3 + 51 n^2 + 59 n + 21)/8; x^2: exact (n + 1/2) sqrt(1 + 2 lambda);
   *    x: exact n + 1/2 - lambda^2/2. */
  const CE = 0.0380998, HB = 0.6582120;

  /* ===== 1. finite well ===== */
  const branch = (n, z) => (n % 2 === 0 ? z * Math.tan(z) : -z / Math.tan(z));
  function wellLevels(z0) {
    const out = [];
    for (let n = 0; n * PI / 2 < z0; n++) {
      let lo = (n * PI) / 2, hi = Math.min(((n + 1) * PI) / 2, z0);
      const g = (z) => branch(n, z) - Math.sqrt(Math.max(0, z0 * z0 - z * z));
      for (let i = 0; i < 200 && hi - lo > 1e-15 * (1 + hi); i++) { const m = 0.5 * (lo + hi); if (g(m) < 0) lo = m; else hi = m; }
      const z = 0.5 * (lo + hi), eta = Math.sqrt(Math.max(0, z0 * z0 - z * z));
      out.push({ n, z, eta, even: n % 2 === 0, eps: -(eta * eta) / (z0 * z0) });
    }
    return out;
  }
  const boundCount = (z0) => (z0 <= 0 ? 0 : Math.ceil((2 * z0) / PI - 1e-12));
  // normalised eigenfunction (units nm^-1/2) for a well of half-width a; lv from wellLevels
  function wellState(lv, a) {
    const k = lv.z / a, ka = lv.z, kap = Math.max(lv.eta, 1e-12) / a;
    const edge = lv.even ? Math.cos(ka) : Math.sin(ka);
    const inside = lv.even ? a + Math.sin(2 * ka) / (2 * k) : a - Math.sin(2 * ka) / (2 * k);
    const tail = (edge * edge) / kap, N = 1 / Math.sqrt(inside + tail);
    const psi = (x) => {
      const ax = Math.abs(x);
      if (ax <= a) return N * (lv.even ? Math.cos(k * x) : Math.sin(k * x));
      return N * edge * Math.exp(-kap * (ax - a)) * (lv.even || x > 0 ? 1 : -1);
    };
    return { psi, N, k, kap, pOut: tail / (inside + tail), depth: 1 / kap };
  }
  // finite differences, dimensionless (a = 1, energies in units CE/a^2): H = -d2/dx2 - z0^2 [|x| < 1] on [-R, R], Dirichlet
  function fdLevels(z0, n = 3000, R) {
    R = R || 1 + 12 / Math.max(0.3, Math.min(z0, 3));
    const h = (2 * R) / (n + 1), off = -1 / (h * h), d = new Float64Array(n);
    for (let i = 0; i < n; i++) { const x = -R + (i + 1) * h; d[i] = 2 / (h * h) - (Math.abs(x) < 1 ? z0 * z0 : 0); }
    const count = (lam) => { let q = 1, c = 0; for (let i = 0; i < n; i++) { q = d[i] - lam - (i ? (off * off) / q : 0); if (q === 0) q = 1e-300; if (q < 0) c++; } return c; };
    const nb = count(0), out = [];
    for (let j = 0; j < nb; j++) { let lo = -z0 * z0 - 1, hi = 0; for (let i = 0; i < 80; i++) { const m = 0.5 * (lo + hi); if (count(m) > j) hi = m; else lo = m; } out.push(0.5 * (lo + hi)); }
    return out;   // eigenvalues -eta^2, ascending
  }

  /* ===== 2. barrier and packet ===== */
  const cx = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1]], sub: (a, b) => [a[0] - b[0], a[1] - b[1]],
    mul: (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]],
    div: (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; },
    exp: (a) => { const m = Math.exp(a[0]); return [m * Math.cos(a[1]), m * Math.sin(a[1])]; },
    sc: (a, s) => [a[0] * s, a[1] * s], abs2: (a) => a[0] * a[0] + a[1] * a[1],
  };
  function barrierAmp(E, V0, a) {
    if (Math.abs(E - V0) < 1e-9 * Math.max(1, V0)) E = V0 + 1e-9 * Math.max(1, V0);
    const k = Math.sqrt(E / CE), q = E < V0 ? [Math.sqrt((V0 - E) / CE), 0] : [0, Math.sqrt((E - V0) / CE)], ik = [0, k];
    const eika = cx.exp([0, k * a]), eqa = cx.exp(cx.sc(q, a)), emqa = cx.exp(cx.sc(q, -a));
    const ikq = cx.div(ik, q), qik = cx.div(q, ik);
    const Ap = cx.sc(cx.mul(cx.mul(eika, cx.add([1, 0], ikq)), emqa), 0.5), Bp = cx.sc(cx.mul(cx.mul(eika, cx.sub([1, 0], ikq)), eqa), 0.5);
    const den = cx.add(cx.mul(Ap, cx.add([1, 0], qik)), cx.mul(Bp, cx.sub([1, 0], qik)));
    const t = cx.div([2, 0], den), A = cx.mul(t, Ap), B = cx.mul(t, Bp), r = cx.sub(cx.add(A, B), [1, 0]);
    return { k, q, t, r, A, B, T: cx.abs2(t), R: cx.abs2(r) };
  }
  // closed form transmission
  function transmission(E, V0, a) {
    if (E <= 0) return 0;
    if (Math.abs(E - V0) < 1e-12) return 1 / (1 + (V0 * a * a) / (4 * CE));
    if (E < V0) { const s = Math.sinh(Math.sqrt((V0 - E) / CE) * a); return 1 / (1 + (V0 * V0 * s * s) / (4 * E * (V0 - E))); }
    const s = Math.sin(Math.sqrt((E - V0) / CE) * a); return 1 / (1 + (V0 * V0 * s * s) / (4 * E * (E - V0)));
  }
  const resonances = (V0, a, Emax) => { const out = []; for (let n = 1; ; n++) { const E = V0 + (CE * n * n * PI * PI) / (a * a); if (E > Emax) break; out.push(E); } return out; };
  function makePacket(E0, V0, a, s, Nk = 180) {
    const k0 = Math.sqrt(E0 / CE), x0 = -(4 * s + 2), v = (2 * CE * k0) / HB;
    const tf = (2 * Math.abs(x0) + a) / v, sf = s * Math.hypot(1, (CE * tf) / (HB * s * s));
    const X = Math.abs(x0) + a + 3.5 * sf;
    const kl = Math.max(0.05, k0 - 3.6 / s), kh = k0 + 3.6 / s, dk = (kh - kl) / (Nk - 1);
    const ks = new Float64Array(Nk), wr = new Float64Array(Nk), wi = new Float64Array(Nk), amps = [];
    const pre = Math.pow((2 * s * s) / PI, 0.25) / Math.sqrt(2 * PI);
    let Tavg = 0, norm = 0;
    for (let j = 0; j < Nk; j++) {
      const k = kl + j * dk, wt = (j === 0 || j === Nk - 1 ? 0.5 : 1) * dk, g = pre * Math.exp(-s * s * (k - k0) ** 2) * wt;
      ks[j] = k; wr[j] = g * Math.cos(-(k - k0) * x0); wi[j] = g * Math.sin(-(k - k0) * x0);
      const am = barrierAmp(CE * k * k, V0, a); amps.push(am);
      const p = Math.sqrt((2 * s * s) / PI) * Math.exp(-2 * s * s * (k - k0) ** 2) * wt; norm += p; Tavg += p * am.T;
    }
    return { E0, V0, a, s, k0, x0, v, tf, sf, X, ks, wr, wi, amps, Tavg: Tavg / norm, norm, Emean: CE * (k0 * k0 + 1 / (4 * s * s)) };
  }
  // basis table psi_k(x_j) for a list of positions
  function packetTable(P, xs) {
    const Nk = P.ks.length, Nx = xs.length, br = new Float64Array(Nk * Nx), bi = new Float64Array(Nk * Nx);
    for (let j = 0; j < Nk; j++) {
      const k = P.ks[j], m = P.amps[j];
      for (let i = 0; i < Nx; i++) {
        const x = xs[i]; let z;
        if (x < 0) z = cx.add(cx.exp([0, k * x]), cx.mul(m.r, cx.exp([0, -k * x])));
        else if (x <= P.a) z = cx.add(cx.mul(m.A, cx.exp(cx.sc(m.q, x))), cx.mul(m.B, cx.exp(cx.sc(m.q, -x))));
        else z = cx.mul(m.t, cx.exp([0, k * x]));
        br[j * Nx + i] = z[0]; bi[j * Nx + i] = z[1];
      }
    }
    return { xs, Nx, br, bi };
  }
  function packetFrame(P, tab, t, re, im) {
    const Nk = P.ks.length, Nx = tab.Nx; re = re || new Float64Array(Nx); im = im || new Float64Array(Nx); re.fill(0); im.fill(0);
    for (let j = 0; j < Nk; j++) {
      const ph = (-CE * P.ks[j] * P.ks[j] * t) / HB, c = Math.cos(ph), sn = Math.sin(ph), ar = P.wr[j] * c - P.wi[j] * sn, ai = P.wr[j] * sn + P.wi[j] * c, o = j * Nx;
      for (let i = 0; i < Nx; i++) { const br = tab.br[o + i], bi = tab.bi[o + i]; re[i] += ar * br - ai * bi; im[i] += ar * bi + ai * br; }
    }
    return { re, im };
  }
  // radix-2 FFT in place
  function fft(re, im, inv) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let len = 2; len <= n; len <<= 1) {
      const ang = ((inv ? 2 : -2) * PI) / len, wr = Math.cos(ang), wi = Math.sin(ang);
      for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let j = 0; j < len / 2; j++) { const a = i + j, b = a + len / 2, xr = re[b] * cr - im[b] * ci, xi = re[b] * ci + im[b] * cr; re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi; const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr; } }
    }
    if (inv) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
  }
  // split-step Fourier: psi on x_j = xmin + j dx (n a power of 2), V(x_j) in eV; returns the state after `steps` of dt fs
  function splitStep(re, im, V, dx, dt, steps) {
    const n = re.length, kin = new Float64Array(n * 2), half = new Float64Array(n * 2);
    for (let j = 0; j < n; j++) { const k = ((j < n / 2 ? j : j - n) * 2 * PI) / (n * dx), ph = (-CE * k * k * dt) / HB; kin[2 * j] = Math.cos(ph); kin[2 * j + 1] = Math.sin(ph); const pv = (-V[j] * dt) / (2 * HB); half[2 * j] = Math.cos(pv); half[2 * j + 1] = Math.sin(pv); }
    const mulBy = (tab) => { for (let j = 0; j < n; j++) { const c = tab[2 * j], s = tab[2 * j + 1], r = re[j], i = im[j]; re[j] = r * c - i * s; im[j] = r * s + i * c; } };
    for (let s = 0; s < steps; s++) { mulBy(half); fft(re, im, false); mulBy(kin); fft(re, im, true); mulBy(half); }
    return { re, im };
  }

  /* ===== 3. oscillator and perturbation theory ===== */
  const MODES = ['x4', 'x2', 'x1'];
  function pertMatrix(mode, N) {
    const M = N + 5, X = Array.from({ length: M }, () => new Float64Array(M));
    for (let n = 0; n + 1 < M; n++) { X[n][n + 1] = X[n + 1][n] = Math.sqrt((n + 1) / 2); }
    const mm = (A, B) => { const C = Array.from({ length: M }, () => new Float64Array(M)); for (let i = 0; i < M; i++) for (let k = Math.max(0, i - 4); k < Math.min(M, i + 5); k++) { const a = A[i][k]; if (a) for (let j = Math.max(0, k - 4); j < Math.min(M, k + 5); j++) C[i][j] += a * B[k][j]; } return C; };
    const p = mode === 2 ? 1 : mode === 1 ? 2 : 4;
    let P = X; for (let e = 1; e < p; e++) P = mm(P, X);
    return Array.from({ length: N }, (_, i) => Float64Array.from(P[i].subarray(0, N)));
  }
  function jacobi(A0) {
    const n = A0.length, A = A0.map((r) => Float64Array.from(r)), V = Array.from({ length: n }, (_, i) => { const r = new Float64Array(n); r[i] = 1; return r; });
    for (let sweep = 0; sweep < 60; sweep++) {
      let off = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += A[i][j] * A[i][j];
      if (off < 1e-26) break;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
        const apq = A[p][q]; if (Math.abs(apq) < 1e-300) continue;
        const th = (A[q][q] - A[p][p]) / (2 * apq), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
        for (let k = 0; k < n; k++) { const akp = A[k][p], akq = A[k][q]; A[k][p] = c * akp - s * akq; A[k][q] = s * akp + c * akq; }
        for (let k = 0; k < n; k++) { const apk = A[p][k], aqk = A[q][k]; A[p][k] = c * apk - s * aqk; A[q][k] = s * apk + c * aqk; }
        for (let k = 0; k < n; k++) { const vkp = V[k][p], vkq = V[k][q]; V[k][p] = c * vkp - s * vkq; V[k][q] = s * vkp + c * vkq; }
      }
    }
    const idx = Array.from({ length: n }, (_, i) => i).sort((i, j) => A[i][i] - A[j][j]);
    return { vals: idx.map((i) => A[i][i]), vecs: idx.map((i) => Float64Array.from(V.map((r) => r[i]))) };
  }
  const NBASIS = 64;
  const vCache = {};
  const pertV = (mode) => (vCache[mode] ||= pertMatrix(mode, mode === 2 ? 44 : NBASIS));
  // eigenpairs of H0 + lam V, sorted; vecs are in the full oscillator basis
  function oscLevels(mode, lam, want = 8) {
    const V = pertV(mode), N = V.length, groups = mode === 2 ? [Array.from({ length: N }, (_, i) => i)] : [0, 1].map((p) => Array.from({ length: N / 2 }, (_, i) => 2 * i + p));
    const all = [];
    for (const g of groups) {
      const H = g.map((i) => Float64Array.from(g.map((j) => (i === j ? i + 0.5 : 0) + lam * V[i][j])));
      const r = jacobi(H);
      r.vals.forEach((e, m) => { const v = new Float64Array(N); g.forEach((i, a) => { v[i] = r.vecs[m][a]; }); all.push({ e, v }); });
    }
    all.sort((p, q) => p.e - q.e);
    // fix the sign so the largest-overlap component is positive at its unperturbed partner
    return all.slice(0, want).map((s, n) => { if (s.v[n] < 0) s.v = s.v.map((x) => -x); return s; });
  }
  function ptCoeffs(mode, n) {
    const V = pertV(mode); let e2 = 0;
    for (let m = 0; m < V.length; m++) if (m !== n) e2 += (V[m][n] * V[m][n]) / (n - m);
    return { e0: n + 0.5, e1: V[n][n], e2 };
  }
  const ptClosed = (mode, n) => mode === 0 ? { e1: 0.75 * (2 * n * n + 2 * n + 1), e2: -(34 * n ** 3 + 51 * n * n + 59 * n + 21) / 8 } : mode === 1 ? { e1: n + 0.5, e2: -(n + 0.5) / 2 } : { e1: 0, e2: -0.5 };
  const exactClosed = (mode, n, lam) => mode === 1 ? (n + 0.5) * Math.sqrt(1 + 2 * lam) : mode === 2 ? n + 0.5 - (lam * lam) / 2 : NaN;
  function hermiteFns(nmax, x) {
    const out = new Float64Array(nmax + 1); out[0] = Math.pow(PI, -0.25) * Math.exp(-(x * x) / 2);
    if (nmax > 0) out[1] = Math.SQRT2 * x * out[0];
    for (let n = 1; n < nmax; n++) out[n + 1] = Math.sqrt(2 / (n + 1)) * x * out[n] - Math.sqrt(n / (n + 1)) * out[n - 1];
    return out;
  }
  const potV = (mode, x) => (mode === 0 ? x ** 4 : mode === 1 ? x * x : x);
  const curveCache = {};
  const LGRID = Array.from({ length: 41 }, (_, i) => i / 40);
  function oscCurves(mode) {
    return (curveCache[mode] ||= LGRID.map((lam) => oscLevels(mode, lam, 5).map((s) => s.e)));
  }

  const M = { CE, HB, branch, wellLevels, boundCount, wellState, fdLevels, cx, barrierAmp, transmission, resonances, makePacket, packetTable, packetFrame, fft, splitStep, pertMatrix, jacobi, oscLevels, ptCoeffs, ptClosed, exactClosed, hermiteFns, potV };
  (window.LabModels = window.LabModels || {})['quantum-mechanics-ii'] = M;

  /* helpers for figures */
  // split a polyline into runs inside [y0, y1], with points interpolated on the boundary
  function clipRuns(pts, y0, y1) {
    const runs = []; let cur = [];
    const inside = (p) => Number.isFinite(p[1]) && p[1] >= y0 && p[1] <= y1;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[i - 1];
      if (inside(p)) {
        if (!cur.length && q && Number.isFinite(q[1])) { const yb = q[1] > y1 ? y1 : y0, f = (yb - q[1]) / (p[1] - q[1]); cur.push([q[0] + f * (p[0] - q[0]), yb]); }
        cur.push(p);
      } else if (cur.length) {
        if (Number.isFinite(p[1])) { const pr = cur[cur.length - 1], yb = p[1] > y1 ? y1 : y0, f = (yb - pr[1]) / (p[1] - pr[1]); cur.push([pr[0] + f * (p[0] - pr[0]), yb]); }
        runs.push(cur); cur = [];
      }
    }
    if (cur.length > 1) runs.push(cur);
    return runs.filter((r) => r.length > 1);
  }
  const bisect = (f, lo, hi, it = 70) => { let flo = f(lo); for (let i = 0; i < it; i++) { const m = 0.5 * (lo + hi), fm = f(m); if ((fm < 0) === (flo < 0)) { lo = m; flo = fm; } else hi = m; } return 0.5 * (lo + hi); };

  /* ================= 1. bound states of a finite well ================= */
  const ZBANDS = [2.5, 4, 6, 8, 11, 14, 17.5], YBANDS = [0.25, 0.5, 1, 2, 3, 5, 7.5, 10.5], XW = 1.6;
  const piTick = (m) => (m === 1 ? 'π/2' : m === 2 ? 'π' : m % 2 ? `${m}π/2` : `${m / 2}π`);
  D['qmtwo-finite-well'] = {
    render(ctx, v) {
      const V0 = v.V0, w = v.w, a = w / 2, z0 = a * Math.sqrt(V0 / CE), lv = wellLevels(z0), N = lv.length;
      const sts = lv.map((s) => wellState(s, a)), En = lv.map((s) => V0 * s.eps);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`The matching conditions drawn in the plane of \(z=ka\) and \(\eta=\kappa a\). Even states must lie on the blue branches \(\eta=z\tan z\), odd states on the orange branches \(\eta=-z\cot z\), and every state on the circle \(z^2+\eta^2=z_0^2\) set by the well. Each crossing is a bound state. A new branch starts at every multiple of \(\pi/2\), so there are \(\lceil 2z_0/\pi\rceil\) of them. Drag the gold point on the circle to change the depth.`, tx`接続条件を \(z=ka\) と \(\eta=\kappa a\) の平面に描いたものです。偶の状態は青い枝 \(\eta=z\tan z\) の上に、奇の状態はオレンジの枝 \(\eta=-z\cot z\) の上に、そしてどの状態も井戸で決まる円 \(z^2+\eta^2=z_0^2\) の上になければなりません。交点の一つ一つが束縛状態です。\(\pi/2\) の倍数ごとに新しい枝が始まるので、束縛状態は \(\lceil 2z_0/\pi\rceil\) 個あります。円の上の金色の点をドラッグすると深さが変わります。`));
      const Zm = ZBANDS.find((z) => z >= z0 * 1.1) || z0 * 1.1, stp = Zm > 9 ? 2 : 1, tks = [[0, '0']];
      for (let m = stp; (m * PI) / 2 <= Zm; m += stp) tks.push([(m * PI) / 2, piTick(m)]);
      const g = L.fig(c1, { x: [0, Zm], y: [0, Zm], equal: true, maxH: 400, xlabel: tx`\(z=ka\)`, ylabel: tx`\(\eta=\kappa a\)`, ticksX: tks, ticksY: tks });
      for (let n = 0; (n * PI) / 2 < Zm; n++) {
        const lo = (n * PI) / 2, hi = ((n + 1) * PI) / 2, top = 1.04 * Zm;
        const zEnd = Math.min(Zm, bisect((z) => branch(n, z) - top, lo + 1e-9, hi - 1e-9));
        g.line(L.sample(lo + 1e-6, zEnd, 140, (z) => [z, Math.min(branch(n, z), top)]), { c: n % 2 ? 'c2' : 'c1', w: 2 });
        if (hi < Zm) g.vline(hi, { c: 'muted', dash: '3 4', w: 1 });
      }
      g.line(L.sample(0, PI / 2, 180, (t) => [z0 * Math.cos(t), z0 * Math.sin(t)]), { c: 'ink', w: 2.2 });
      lv.forEach((s) => { g.dot(s.z, s.eta, { c: s.even ? 'c1' : 'c2', r: 5.5, layer: 'over' }); if (N <= 8) g.text(s.z, s.eta, String(s.n), { small: true, dx: 8, dy: s.n % 2 ? 14 : -8, layer: 'over' }); });
      const ang = 0.68;
      g.handle(z0 * Math.cos(ang), z0 * Math.sin(ang), { c: 'hl', bounds: [0, Zm, 0, Zm], label: T('well depth (radius of the circle)', '井戸の深さ（円の半径）'), onDrag: (x, y) => { const r = Math.hypot(x, y); ctx.set('V0', clamp(Math.round(CE * (r / a) ** 2 * 20) / 20, 0.1, 10)); } });

      L.h('p', 'lab-cap', c2, T(tx`The well with its levels. Each eigenfunction is drawn on its own energy, even ones blue and odd ones orange. Outside the well the wave decays like \(e^{-\kappa(|x|-a)}\): the shaded lobes are the probability of finding the electron inside the walls, where classical mechanics forbids it. Dashed lines are the levels of an infinitely deep well of the same width. Drag the gold corner to change the width and the depth.`, tx`井戸と準位です。各固有関数を、それぞれのエネルギーの高さに描いています（偶は青、奇はオレンジ）。井戸の外では波は \(e^{-\kappa(|x|-a)}\) のように減衰します。網かけの部分は、古典力学では入れないはずの壁の中に電子が見つかる確率です。破線は、同じ幅で無限に深い井戸の準位です。金色の角をドラッグすると幅と深さが変わります。`));
      const Yb = YBANDS.find((y) => y >= V0 * 1.02) || 10.5, ylo = -Yb * 1.04, yhi = Yb * 0.34;
      const f = L.fig(c2, { x: [-XW, XW], y: [ylo, yhi], aspect: 0.92, maxH: 430, xlabel: T(tx`position \(x\) (nm)`, tx`位置 \(x\)（nm）`), ylabel: T('energy (eV)', 'エネルギー（eV）') });
      f.rect(-XW, -V0, XW - a, V0, { c: 'muted', fill: true, fo: 0.15, nostroke: true, layer: 'under' });
      f.rect(a, -V0, XW - a, V0, { c: 'muted', fill: true, fo: 0.15, nostroke: true, layer: 'under' });
      for (let n = 0; n < 60; n++) { const Ei = -V0 + CE * (((n + 1) * PI) / w) ** 2; if (Ei > yhi * 0.95) break; f.seg([-a, Ei], [a, Ei], { c: 'muted', dash: '3 3', w: 1.2 }); }
      const gaps = []; for (let n = 1; n < N; n++) gaps.push(En[n] - En[n - 1]);
      gaps.push(yhi - En[N - 1]);
      const pmax = Math.max(...sts.map((s) => s.N)), A = (0.48 * Math.min(...gaps)) / pmax;
      const show = N <= 9 ? lv.map((s) => s.n) : [0, 1, 2, 3, 4, 5, N - 1];
      lv.forEach((s, n) => { if (!show.includes(n)) f.seg([-a, En[n]], [a, En[n]], { c: s.even ? 'c1' : 'c2', w: 1.3, op: 0.8 }); });
      for (const n of show) {
        const s = lv[n], col = s.even ? 'c1' : 'c2', E = En[n], ps = sts[n].psi;
        f.seg([-XW, E], [XW, E], { c: col, w: 1, op: 0.45, dash: '1 3' });
        const left = L.sample(-XW, -a, 90, (x) => [x, E + A * ps(x)]), right = L.sample(a, XW, 90, (x) => [x, E + A * ps(x)]);
        f.area(left, { c: col, fo: 0.32, base: E }); f.area(right, { c: col, fo: 0.32, base: E });
        f.line(L.sample(-XW, XW, 360, (x) => [x, E + A * ps(x)]), { c: col, w: 2 });
        if (N <= 9) f.text(-XW, E, tx`\(n=${n}\)`, { small: true, anchor: 'start', dx: 4, dy: 16, c: col });
      }
      f.line([[-XW, 0], [-a, 0], [-a, -V0], [a, -V0], [a, 0], [XW, 0]], { c: 'ink', w: 2.2 });
      f.handle(a, -V0, { c: 'hl', bounds: [0.05, 1, -10, -0.1], label: T('corner of the well: width and depth', '井戸の角：幅と深さ'), onDrag: (x, y) => { ctx.set('w', clamp(Math.round(2 * x * 100) / 100, 0.1, 2), true); ctx.set('V0', clamp(Math.round(-y * 20) / 20, 0.1, 10)); } });
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`even states, \(\eta=z\tan z\)`, tx`偶の状態、\(\eta=z\tan z\)`) }, { c: 'c2', label: T(tx`odd states, \(\eta=-z\cot z\)`, tx`奇の状態、\(\eta=-z\cot z\)`) }, { c: 'ink', label: T(tx`circle \(z^2+\eta^2=z_0^2\) and the potential`, tx`円 \(z^2+\eta^2=z_0^2\) とポテンシャル`) }, { c: 'muted', dash: true, label: T('infinite well of the same width', '同じ幅の無限に深い井戸') }, { c: 'muted', kind: 'fill', label: T('walls, classically forbidden', '壁（古典的には入れない領域）') }]);
      const top = sts[N - 1], Einf0 = CE * (PI / w) ** 2;
      ctx.readout([
        { k: T(tx`well strength \(z_0=\frac{w}{2}\sqrt{2mV_0}/\hbar\)`, tx`井戸の強さ \(z_0=\frac{w}{2}\sqrt{2mV_0}/\hbar\)`), v: fmt(z0, 3), tone: 'key' },
        { k: T(tx`bound states \(\lceil 2z_0/\pi\rceil\)`, tx`束縛状態の数 \(\lceil 2z_0/\pi\rceil\)`), v: String(N), tone: 'key' },
        { k: T(tx`ground state above the floor, and \(\pi^2\hbar^2/2mw^2\) for the infinite well`, tx`底から測った基底状態と、無限に深い井戸の \(\pi^2\hbar^2/2mw^2\)`), v: tx`\(${fmt(En[0] + V0, 3)}\) eV, \(${fmt(Einf0, 3)}\) eV` },
        { k: T(tx`top state \(n=${N - 1}\): binding energy and depth \(1/\kappa\)`, tx`一番上の状態 \(n=${N - 1}\)：束縛エネルギーと侵入長 \(1/\kappa\)`), v: tx`\(${fmt(-En[N - 1], 3)}\) eV, \(${fmt(top.depth, 3)}\) nm` },
        { k: T(tx`probability outside the well, \(n=${N - 1}\)`, tx`井戸の外にいる確率（\(n=${N - 1}\)）`), v: fmt(top.pOut, 3), tone: top.pOut > 0.3 ? 'warn' : undefined },
      ], N === 1 && z0 < 0.6
        ? T(tx`A weak well still binds one even state, however shallow: in one dimension the circle always meets the first branch. Here \(\eta\approx z_0^2\), so the binding energy falls like \(V_0^2w^2\) and the state spreads far into the walls.`, tx`一次元では、どんなに浅い井戸でも偶の状態を一つは束縛します。円が必ず最初の枝と交わるからです。ここでは \(\eta\approx z_0^2\) なので、束縛エネルギーは \(V_0^2w^2\) のように小さくなり、状態は壁の奥まで広がります。`)
        : T(tx`Only \(z_0\) matters: halve the width and quadruple the depth and the picture on the left is unchanged. As \(z_0\) grows the crossings slide up to \(z=(n+1)\pi/2\) and the levels approach the dashed infinite-well ones from below, because the wave leaking into the walls has more room.`, tx`効いてくるのは \(z_0\) だけです。幅を半分にして深さを 4 倍にしても、左の図は変わりません。\(z_0\) が大きくなると交点は \(z=(n+1)\pi/2\) に向かって上がり、準位は破線の無限に深い井戸の準位に下から近づきます。壁にしみ出す波のおかげで、井戸が実質的に広くなっているからです。`));
    },
  };

  /* ================= 2. tunnelling of a wave packet ================= */
  const NXP = 420, NTP = 96, EMAX = 8.6, DUR = 6;
  function packetRun(v) {
    const P = makePacket(v.E, v.V0, v.a, v.s), x0 = -P.X, x1 = P.X + P.a, dx = (x1 - x0) / (NXP - 1);
    const xs = Float64Array.from({ length: NXP }, (_, i) => x0 + i * dx), tab = packetTable(P, xs);
    const rho = new Float32Array(NTP * NXP), PL = [], PR = [], PB = [], re = new Float64Array(NXP), im = new Float64Array(NXP);
    // Simpson nodes on the three regions [x0, 0], [0, a], [a, x1] for the probabilities
    const seg = (lo, hi, m) => { const h = (hi - lo) / m, pts = [], wts = []; for (let i = 0; i <= m; i++) { pts.push(lo + i * h); wts.push((h / 3) * (i === 0 || i === m ? 1 : i % 2 ? 4 : 2)); } return { pts, wts }; };
    const SL = seg(x0, 0, 300), SB = seg(0, P.a, 16), SR = seg(P.a, x1, 300), ix = [...SL.pts, ...SB.pts, ...SR.pts];
    const itab = packetTable(P, ix), ire = new Float64Array(ix.length), iim = new Float64Array(ix.length), o1 = SL.pts.length, o2 = o1 + SB.pts.length;
    let pmax = 0, p0max = 0;
    for (let j = 0; j < NTP; j++) {
      const t = (j * P.tf) / (NTP - 1); packetFrame(P, tab, t, re, im);
      for (let i = 0; i < NXP; i++) { const p = re[i] * re[i] + im[i] * im[i]; rho[j * NXP + i] = p; if (p > pmax) pmax = p; if (j === 0 && p > p0max) p0max = p; }
      packetFrame(P, itab, t, ire, iim);
      const sum = (o, S) => S.wts.reduce((acc, w, i) => acc + w * (ire[o + i] ** 2 + iim[o + i] ** 2), 0);
      PL.push([t, sum(0, SL)]); PB.push([t, sum(o1, SB)]); PR.push([t, sum(o2, SR)]);
    }
    return { P, x0, x1, dx, xs, tab, rho, pmax, p0max, PL, PR, PB };
  }
  D['qmtwo-tunneling'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const key = [v.E, v.V0, v.a, v.s].join('|');
      if (st.key !== key) { st.run = packetRun(v); st.key = key; }
      const R = st.run, P = R.P, E0 = v.E, V0 = v.V0, a = v.a;
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      // energy picture
      L.h('p', 'lab-cap', c1, T(tx`An electron wave packet of central energy \(E_0=${fmt(E0, 2)}\) eV meets a barrier \(${fmt(V0, 2)}\) eV high and \(${fmt(a, 2)}\) nm wide (violet, drawn to scale). The filled curve is \(|\psi(x,t)|^2\) and the thin line \(\mathrm{Re}\,\psi\), both drawn on the line \(E=E_0\).`, tx`中心エネルギー \(E_0=${fmt(E0, 2)}\) eV の電子の波束が、高さ \(${fmt(V0, 2)}\) eV、幅 \(${fmt(a, 2)}\) nm の障壁（紫、正しい縮尺）に当たります。塗りつぶした曲線が \(|\psi(x,t)|^2\)、細い線が \(\mathrm{Re}\,\psi\) で、どちらも \(E=E_0\) の線の上に描いています。`));
      const Ytop = Math.max(V0, E0) * 1.6;
      const fa = L.fig(c1, { x: [R.x0, R.x1], y: [0, Ytop], aspect: 0.42, maxH: 230, xlabel: T(tx`position \(x\) (nm)`, tx`位置 \(x\)（nm）`), ylabel: T('energy (eV)', 'エネルギー（eV）') });
      fa.rect(0, 0, a, V0, { c: 'c4', fill: true, fo: 0.45, w: 1.5 });
      fa.text(a, V0, tx`\(V_0\)`, { small: true, anchor: 'start', dx: 6, dy: 4, c: 'c4' });
      fa.hline(E0, { c: 'hl', dash: '5 4', w: 1.2 });
      fa.text(R.x0, E0, tx`\(E_0\)`, { small: true, anchor: 'start', dx: 4, dy: -6, c: 'hl' });
      const S1 = (0.6 * (Ytop - E0)) / R.p0max, S2 = (0.5 * Math.min(E0, Ytop - E0)) / Math.sqrt(R.p0max);
      // space-time
      L.h('p', 'lab-cap', c1, T(tx`The whole history at once: \(|\psi|^2\) over position and time (colour \(\propto\sqrt{|\psi|^2}\), so the weak transmitted packet shows). The dashed line is the classical path at the group velocity \(v_g=${fmt(P.v, 3)}\) nm/fs. Press Play to run the clock.`, tx`全体の歴史を一度に見ます。位置と時間に対する \(|\psi|^2\) です（弱い透過波束も見えるよう、色は \(\sqrt{|\psi|^2}\) に比例させています）。破線は群速度 \(v_g=${fmt(P.v, 3)}\) nm/fs で進む古典的な経路です。再生を押すと時計が進みます。`));
      const fb = L.fig(c1, { x: [R.x0, R.x1], y: [0, P.tf * 1.1], aspect: 0.5, maxH: 270, xlabel: T(tx`position \(x\) (nm)`, tx`位置 \(x\)（nm）`), ylabel: T(tx`time \(t\) (fs)`, tx`時間 \(t\)（fs）`) });
      const rho = R.rho, pm = R.pmax, x0 = R.x0, dx = R.dx, tf = P.tf;
      fb.raster((x, t) => {
        const fi = clamp((x - x0) / dx, 0, NXP - 1.001), fj = clamp((t / tf) * (NTP - 1), 0, NTP - 1.001), i = Math.floor(fi), j = Math.floor(fj), u = fi - i, w = fj - j;
        const p = (1 - w) * ((1 - u) * rho[j * NXP + i] + u * rho[j * NXP + i + 1]) + w * ((1 - u) * rho[(j + 1) * NXP + i] + u * rho[(j + 1) * NXP + i + 1]);
        return Math.sqrt(Math.max(0, p) / pm);
      }, { cmap: 'seq', res: 3 });
      fb.rect(0, 0, a, tf * 1.1, { c: 'c4', fill: true, fo: 0.55, nostroke: true });
      const tHit = Math.abs(P.x0) / P.v;
      fb.seg([P.x0, 0], [0, tHit], { c: 'ink', dash: '4 4', w: 1.2, op: 0.7 });
      st.ah = L.h('div', '', c1);
      // T(E)
      L.h('p', 'lab-cap', c2, T(tx`Transmission \(T(E)\) for this barrier (blue). Below \(V_0\) it falls off like \(e^{-2\kappa a}\); above it, it oscillates and touches 1 at the resonances \(E_n=V_0+n^2\pi^2\hbar^2/2ma^2\) (open circles), where a whole number of half-wavelengths fits across the barrier. Orange: the packet's spread of energies. Drag the gold point to change \(E_0\).`, tx`この障壁の透過率 \(T(E)\)（青）です。\(V_0\) より下では \(e^{-2\kappa a}\) のように減り、上では振動しながら、障壁の幅に半波長がちょうど整数個入る共鳴 \(E_n=V_0+n^2\pi^2\hbar^2/2ma^2\)（白丸）で 1 に達します。オレンジは波束がもつエネルギーの広がりです。金色の点をドラッグすると \(E_0\) が変わります。`));
      const fc = L.fig(c2, { x: [0, EMAX], y: [0, 1.12], aspect: 0.56, maxH: 260, xlabel: T('energy (eV)', 'エネルギー（eV）'), ylabel: tx`\(T\)` });
      const dist = []; let dmax = 0;
      for (let j = 0; j < P.ks.length; j++) { const k = P.ks[j], E = CE * k * k, d = Math.exp(-2 * P.s * P.s * (k - P.k0) ** 2) / (2 * CE * k); dist.push([E, d]); dmax = Math.max(dmax, d); }
      fc.area(dist.filter((p) => p[0] <= EMAX).map(([E, d]) => [E, (0.42 * d) / dmax]), { c: 'c2', fo: 0.3, base: 0 });
      fc.vline(V0, { c: 'c4', dash: '4 3' });
      fc.text(V0, 1.06, tx`\(V_0\)`, { small: true, anchor: 'start', dx: 4, c: 'c4' });
      fc.line(L.sample(0.002, EMAX, 700, (E) => [E, transmission(E, V0, a)]), { c: 'c1', w: 2.4 });
      for (const Er of resonances(V0, a, EMAX)) fc.dot(Er, 1, { c: 'c3', r: 4.5, hollow: true });
      const T0 = transmission(E0, V0, a);
      fc.dot(P.Emean, P.Tavg, { c: 'c2', r: 4.5, layer: 'over' });
      fc.handle(E0, T0, { c: 'hl', axis: 'x', bounds: [0.5, 8, 0, 1.1], label: T('packet energy', '波束のエネルギー'), onDrag: (x) => ctx.set('E', clamp(Math.round(x * 20) / 20, 0.5, 8)) });
      // probabilities against time
      L.h('p', 'lab-cap', c2, T(tx`Where the electron is, against time: the probability left of the barrier, inside it, and right of it. The right-hand share settles at \(\int|\phi(k)|^2T(k)\,dk\) (dashed), the transmission averaged over the packet's energies.`, tx`電子がどこにいるかを時間に対して表します。障壁の左、中、右にいる確率です。右側の割合は、波束のエネルギーについて平均した透過率 \(\int|\phi(k)|^2T(k)\,dk\)（破線）に落ち着きます。`));
      const fd = L.fig(c2, { x: [0, tf], y: [0, 1.16], aspect: 0.48, maxH: 220, xlabel: T(tx`time \(t\) (fs)`, tx`時間 \(t\)（fs）`), ylabel: T('probability', '確率') });
      fd.hline(P.Tavg, { c: 'c1', dash: '5 4', w: 1.2 }); fd.hline(1 - P.Tavg, { c: 'c2', dash: '5 4', w: 1.2 });
      fd.line(R.PL, { c: 'c2', w: 2.2 }); fd.line(R.PR, { c: 'c1', w: 2.2 }); fd.line(R.PB, { c: 'c4', w: 1.6 });
      const re = new Float64Array(NXP), im = new Float64Array(NXP);
      const drawAt = (tau) => {
        packetFrame(P, R.tab, tau, re, im);
        fa.clear('over');
        const dens = [], rep = [];
        for (let i = 0; i < NXP; i++) { const x = R.xs[i]; dens.push([x, Math.min(Ytop, E0 + S1 * (re[i] * re[i] + im[i] * im[i]))]); rep.push([x, clamp(E0 + S2 * re[i], 0, Ytop)]); }
        fa.line(rep, { c: 'c3', w: 1, op: 0.75, layer: 'over' });
        fa.area(dens, { c: 'c1', fo: 0.35, base: E0, layer: 'over' }); fa.line(dens, { c: 'c1', w: 2, layer: 'over' });
        fb.clear('over'); fb.seg([R.x0, tau], [R.x1, tau], { c: 'hl', w: 2, layer: 'over' });
        fd.clear('over'); fd.vline(tau, { c: 'hl', dash: '4 3', layer: 'over' });
        const j = clamp(Math.round((tau / tf) * (NTP - 1)), 0, NTP - 1);
        fd.dot(tau, R.PR[j][1], { c: 'c1', r: 4, layer: 'over' }); fd.dot(tau, R.PL[j][1], { c: 'c2', r: 4, layer: 'over' });
      };
      st.anim = L.animator(st.ah, (dt, t, lab) => {
        const tau = clamp(t / DUR, 0, 1) * tf; drawAt(tau);
        lab.textContent = T(`t = ${tau.toFixed(1)} fs`, `t = ${tau.toFixed(1)} fs`);
        return t < DUR;
      }, { autoplay: false, once: true, initialT: 99, playLabel: T('Play', '再生') });
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`\(|\psi|^2\), \(T(E)\), probability on the right`, tx`\(|\psi|^2\)、\(T(E)\)、右側にいる確率`) }, { c: 'c2', label: T('energy spread of the packet, probability on the left', '波束のエネルギーの広がり、左側にいる確率') }, { c: 'c4', kind: 'fill', label: T('barrier, probability inside it', '障壁、その中にいる確率') }, { c: 'c3', label: T(tx`\(\mathrm{Re}\,\psi\), resonances`, tx`\(\mathrm{Re}\,\psi\)、共鳴`) }, { c: 'hl', kind: 'dot', label: T('current energy and time', '現在のエネルギーと時刻') }]);
      const last = NTP - 1, Tf = R.PR[last][1], Rf = R.PL[last][1], below = E0 < V0;
      const qa = Math.sqrt(Math.abs(V0 - E0) / CE) * a;
      ctx.readout([
        { k: below ? T(tx`decay across the barrier \(\kappa a\)`, tx`障壁をはさんだ減衰 \(\kappa a\)`) : T(tx`phase across the barrier \(k'a\)`, tx`障壁をはさんだ位相 \(k'a\)`), v: fmt(qa, 3) },
        { k: T(tx`\(T(E_0)\) at the central energy`, tx`中心エネルギーでの \(T(E_0)\)`), v: tx`\(${sig(T0, 3)}\)` },
        { k: T(tx`packet average \(\int|\phi|^2T\,dk\)`, tx`波束での平均 \(\int|\phi|^2T\,dk\)`), v: tx`\(${sig(P.Tavg, 3)}\)`, tone: 'key' },
        { k: T(tx`transmitted at \(t=${fmt(tf, 1)}\) fs, from \(\psi\)`, tx`\(t=${fmt(tf, 1)}\) fs での透過確率（\(\psi\) から）`), v: tx`\(${sig(Tf, 3)}\)`, tone: 'good' },
        { k: T('reflected, and the total', '反射確率と合計'), v: tx`\(${fmt(Rf, 3)},\ ${fmt(Rf + Tf + R.PB[last][1], 3)}\)` },
      ], below
        ? T(tx`Below the barrier the electron has no classical way through, yet a fraction \(${sig(P.Tavg, 2)}\) of the packet appears on the far side.${P.Tavg > T0 ? ' The faster parts of the packet tunnel more easily, so the transmitted packet is shifted to higher energy and the average exceeds \\(T(E_0)\\).' : ''} Widen the barrier by \(0.1\) nm and \(T\) falls by about \(e^{-0.2\kappa}\).`, tx`障壁より低いエネルギーでは、古典的には向こう側へ行く道はありません。それでも波束の \(${sig(P.Tavg, 2)}\) が反対側に現れます。${P.Tavg > T0 ? '波束の中でも速い成分ほどトンネルしやすいので、透過した波束は高いエネルギー側にずれ、平均は \\(T(E_0)\\) より大きくなります。' : ''}障壁を \(0.1\) nm 広げると、\(T\) はおよそ \(e^{-0.2\kappa}\) 倍になります。`)
        : T(tx`Above the barrier a classical particle always passes, but the wave is partly reflected at both edges. The two reflections cancel when a whole number of half-wavelengths fits across, \(k'a=n\pi\), and the barrier becomes transparent. A narrow packet has a wide spread of energies, which smears these resonances out.`, tx`障壁より上では古典的な粒子は必ず通り抜けますが、波は両方の端で一部が反射されます。障壁の幅に半波長がちょうど整数個入る \(k'a=n\pi\) のとき、2 つの反射が打ち消し合い、障壁は透明になります。幅の狭い波束はエネルギーの広がりが大きいので、この共鳴はぼやけます。`));
    },
  };

  /* ================= 3. the oscillator and perturbation theory ================= */
  const PERT = [[tx`\lambda x^4`, 'an anharmonic', '非調和な'], [tx`\lambda x^2`, 'a stiffer spring', 'ばねを硬くする'], [tx`\lambda x`, 'a constant force', '一定の力の']];
  D['qmtwo-perturbation'] = {
    render(ctx, v) {
      const mode = clamp(Math.round(v.mode), 0, 2), lam = v.lam, n = clamp(Math.round(v.n), 0, 4);
      const lv = oscLevels(mode, lam, 6), cur = lv[n], pc = ptCoeffs(mode, n), curves = oscCurves(mode);
      const E1 = pc.e0 + lam * pc.e1, E2 = E1 + lam * lam * pc.e2, NB = cur.v.length;
      const Vx = (x) => 0.5 * x * x + lam * potV(mode, x);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`The potential \(\tfrac12x^2+${PERT[mode][0]}\) (violet; the bare oscillator dashed) with its five lowest levels, computed exactly by diagonalising \(H\) in ${NB} oscillator states. The state \(n=${n}\) is drawn on its level (blue), over the unperturbed \(\psi_${n}\) (dashed). Units \(\hbar=m=\omega=1\).`, tx`ポテンシャル \(\tfrac12x^2+${PERT[mode][0]}\)（紫、摂動のない振動子は破線）と、下から 5 つの準位です。準位は \(H\) を振動子の状態 ${NB} 個で対角化して厳密に求めています。状態 \(n=${n}\) をその準位の高さに描き（青）、摂動のない \(\psi_${n}\)（破線）と重ねています。単位は \(\hbar=m=\omega=1\) です。`));
      const XM = 4.3, ymin = mode === 2 ? Math.min(-0.2, -0.5 * lam * lam - 0.25) : -0.2, ymax = lv[4].e + 1.3;
      const fp = L.fig(c1, { x: [-XM, XM], y: [ymin, ymax], aspect: 0.68, maxH: 330, xlabel: tx`\(x\)`, ylabel: T('energy', 'エネルギー') });
      for (const r of clipRuns(L.sample(-XM, XM, 300, (x) => [x, 0.5 * x * x]), ymin, ymax)) fp.line(r, { c: 'muted', dash: '4 4', w: 1.2 });
      for (const r of clipRuns(L.sample(-XM, XM, 400, (x) => [x, Vx(x)]), ymin, ymax)) fp.line(r, { c: 'c4', w: 2.2 });
      const xmin = mode === 2 ? -lam : 0;
      lv.slice(0, 5).forEach((s, j) => {
        const xl = bisect((x) => Vx(x) - s.e, -XM * 3, xmin), xr = bisect((x) => Vx(x) - s.e, xmin, XM * 3);
        fp.seg([Math.max(xl, -XM), s.e], [Math.min(xr, XM), s.e], { c: j === n ? 'hl' : 'muted', w: j === n ? 2.4 : 1.4 });
      });
      const gap = Math.min(lv[n + 1].e - cur.e, n > 0 ? cur.e - lv[n - 1].e : Infinity);
      const pts = [], p0 = [];
      let amax = 0;
      for (let i = 0; i <= 300; i++) { const x = -XM + (2 * XM * i) / 300, H = hermiteFns(NB - 1, x); let s = 0; for (let k = 0; k < NB; k++) s += cur.v[k] * H[k]; pts.push([x, s]); p0.push([x, H[n]]); amax = Math.max(amax, Math.abs(s), Math.abs(H[n])); }
      const A = (0.45 * gap) / amax;
      fp.line(p0.map(([x, y]) => [x, cur.e + A * y]), { c: 'c1', dash: '4 3', w: 1.3, op: 0.7 });
      fp.line(pts.map(([x, y]) => [x, cur.e + A * y]), { c: 'c1', w: 2.2 });
      // components
      L.h('p', 'lab-cap', c1, T(tx`The perturbed state as a vector in the oscillator basis: the amplitudes \(c_k=\langle k^{(0)}|${n}\rangle\). Since \(x=(a+a^\dagger)/\sqrt2\), ${mode === 0 ? tx`\(x^4\) moves \(n\) by \(0,\pm2,\pm4\)` : mode === 1 ? tx`\(x^2\) moves \(n\) by \(0,\pm2\)` : tx`\(x\) moves \(n\) by \(\pm1\)`}, so first order admixes only those neighbours.`, tx`摂動を受けた状態を、振動子の基底でのベクトルとして表したもので、振幅は \(c_k=\langle k^{(0)}|${n}\rangle\) です。\(x=(a+a^\dagger)/\sqrt2\) なので、${mode === 0 ? tx`\(x^4\) は \(n\) を \(0,\pm2,\pm4\) だけ動かし` : mode === 1 ? tx`\(x^2\) は \(n\) を \(0,\pm2\) だけ動かし` : tx`\(x\) は \(n\) を \(\pm1\) だけ動かし`}、1 次ではそれらの隣だけが混ざります。`));
      const KB = 14; let cm = 0; for (let k = 0; k < KB; k++) if (k !== n) cm = Math.max(cm, Math.abs(cur.v[k]));
      const yb = cm > 0.8 ? 1.08 : Math.max(0.05, 1.3 * cm), yt = [1, 0.5, 0.25, 0.2, 0.1, 0.05].find((q) => q <= yb * 0.95) || 0.05;
      const fbar = L.fig(c1, { x: [-0.7, KB - 0.3], y: [-yb, yb], aspect: 0.34, maxH: 160, xlabel: tx`\(k\)`, ylabel: tx`\(c_k\)`, ticksX: Array.from({ length: KB }, (_, k) => [k, String(k)]), ticksY: [[-yt, '−' + yt], [0, '0'], [yt, String(yt)]] });
      fbar.hline(0, { c: 'muted' });
      for (let k = 0; k < KB; k++) {
        const c = cur.v[k], cc = clamp(c, -yb, yb); if (Math.abs(c) < 2e-4 * yb) continue;
        fbar.rect(k - 0.33, Math.min(0, cc), 0.66, Math.max(Math.abs(cc), 0.004 * yb), { c: k === n ? 'hl' : c > 0 ? 'pos' : 'neg', fill: true, fo: 0.9, nostroke: true });
        if (Math.abs(c) > yb) fbar.text(k + 0.4, cc * 0.6, tx`\(c_${k}=${fmt(c, 3)}\)`, { small: true, anchor: 'start', dx: 4 });
      }
      // E(lambda)
      L.h('p', 'lab-cap', c2, T(tx`Energies against \(\lambda\): exact (solid) for \(n=0\) to \(4\), and for \(n=${n}\) the perturbation series cut after first order (orange dashed) and second order (teal dotted). Drag the gold point along the exact curve.`, tx`\(\lambda\) に対するエネルギーです。実線が \(n=0\) から \(4\) の厳密な値で、\(n=${n}\) については、摂動級数を 1 次で打ち切ったもの（オレンジの破線）と 2 次で打ち切ったもの（青緑の点線）も描いています。金色の点を厳密な曲線に沿ってドラッグしてください。`));
      const yTop = curves[curves.length - 1][Math.min(4, n + 2)] * 1.08 + 0.3, yBot = mode === 2 ? -0.15 : 0;
      const fe = L.fig(c2, { x: [0, 1], y: [yBot, yTop], aspect: 0.92, maxH: 470, xlabel: tx`\(\lambda\)`, ylabel: tx`\(E_n\)` });
      for (let j = 0; j < 5; j++) if (j !== n) for (const r of clipRuns(LGRID.map((l, i) => [l, curves[i][j]]), yBot, yTop)) fe.line(r, { c: 'muted', w: 1.4 });
      const lam1 = L.sample(0, 1, 200, (l) => [l, pc.e0 + l * pc.e1]), lam2 = L.sample(0, 1, 200, (l) => [l, pc.e0 + l * pc.e1 + l * l * pc.e2]);
      for (const r of clipRuns(lam1, yBot, yTop)) fe.line(r, { c: 'c2', w: 2, dash: '6 4' });
      for (const r of clipRuns(lam2, yBot, yTop)) fe.line(r, { c: 'c3', w: 2.2, dash: '2 3' });
      fe.line(LGRID.map((l, i) => [l, curves[i][n]]), { c: 'c1', w: 2.8 });
      for (let j = 0; j < 5; j++) { const yl = curves[curves.length - 1][j]; if (yl < yTop * 0.97) fe.text(1, yl, tx`\(n=${j}\)`, { small: true, anchor: 'end', dx: -4, dy: j === n ? 16 : -6, c: j === n ? 'c1' : 'muted' }); }
      fe.vline(lam, { c: 'hl', dash: '4 3', w: 1 });
      fe.handle(lam, cur.e, { c: 'hl', axis: 'x', bounds: [0, 1, yBot, yTop], label: T(tx`perturbation strength`, tx`摂動の強さ`), onDrag: (x) => ctx.set('lam', clamp(Math.round(x * 100) / 100, 0, 1)) });
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`exact energy and state \(n=${n}\)`, tx`状態 \(n=${n}\) の厳密なエネルギーと波動関数`) }, { c: 'c2', dash: true, label: T(tx`first order \(E^{(0)}+\lambda E^{(1)}\)`, tx`1 次 \(E^{(0)}+\lambda E^{(1)}\)`) }, { c: 'c3', dash: true, label: T(tx`second order, \(+\lambda^2E^{(2)}\)`, tx`2 次、\(+\lambda^2E^{(2)}\)`) }, { c: 'c4', label: T('potential', 'ポテンシャル') }, { c: 'pos', kind: 'fill', label: T(tx`\(c_k>0\), \(c_k<0\) in the other colour`, tx`\(c_k>0\)（\(c_k<0\) はもう一方の色）`) }]);
      const err1 = E1 - cur.e, err2 = E2 - cur.e;
      ctx.readout([
        { k: T(tx`exact \(E_${n}\) at \(\lambda=${fmt(lam, 2)}\)`, tx`\(\lambda=${fmt(lam, 2)}\) での厳密な \(E_${n}\)`), v: fmt(cur.e, 5), tone: 'key' },
        { k: T(tx`coefficients \(E^{(1)}=\langle${n}|V|${n}\rangle\), \(E^{(2)}=\sum_{m\ne${n}}\frac{|V_{m${n}}|^2}{${n}-m}\)`, tx`係数 \(E^{(1)}=\langle${n}|V|${n}\rangle\)、\(E^{(2)}=\sum_{m\ne${n}}\frac{|V_{m${n}}|^2}{${n}-m}\)`), v: tx`\(${fmt(pc.e1, 4)},\ ${fmt(pc.e2, 4)}\)` },
        { k: T('first order, and its error', '1 次とその誤差'), v: tx`\(${fmt(E1, 4)}\ (${err1 >= 0 ? '+' : ''}${fmt(err1, 4)})\)` },
        { k: T('second order, and its error', '2 次とその誤差'), v: tx`\(${fmt(E2, 4)}\ (${err2 >= 0 ? '+' : ''}${fmt(err2, 4)})\)`, tone: Math.abs(err2) < 1e-3 ? 'good' : Math.abs(err2) > Math.abs(err1) ? 'warn' : undefined },
        { k: T(tx`weight of the unperturbed state \(|c_${n}|^2\)`, tx`摂動のない状態の重み \(|c_${n}|^2\)`), v: fmt(cur.v[n] ** 2, 4) },
      ], mode === 2
        ? T(tx`A constant force only shifts the parabola, to centre \(-\lambda\) and floor \(-\lambda^2/2\), so every level drops by exactly \(\lambda^2/2\). First order gives nothing, because \(\langle n|x|n\rangle=0\), and second order is already exact.`, tx`一定の力は放物線を、中心 \(-\lambda\)、底 \(-\lambda^2/2\) へずらすだけなので、どの準位もちょうど \(\lambda^2/2\) だけ下がります。\(\langle n|x|n\rangle=0\) なので 1 次の補正は 0 で、2 次ですでに厳密になります。`)
        : mode === 1
          ? T(tx`A stiffer spring has the exact answer \((n+\tfrac12)\sqrt{1+2\lambda}\). Its series \(1+\lambda-\lambda^2/2+\cdots\) converges only for \(|\lambda|<\tfrac12\), where the square root has its branch point at \(\lambda=-\tfrac12\); the truncations stay good well inside that radius.`, tx`ばねを硬くした場合の厳密な答えは \((n+\tfrac12)\sqrt{1+2\lambda}\) です。その級数 \(1+\lambda-\lambda^2/2+\cdots\) は、平方根の分岐点 \(\lambda=-\tfrac12\) で決まる \(|\lambda|<\tfrac12\) でしか収束しません。その半径の十分内側では打ち切りもよい近似です。`)
          : T(tx`For \(x^4\) the coefficients of the ground state are \(\tfrac34,-\tfrac{21}8,\tfrac{333}{16},\dots\) and grow like a factorial: the series has zero radius of convergence, because for \(\lambda<0\) the well is not bounded below. Second order still wins at small \(\lambda\), and loses to first order as \(\lambda\) grows.`, tx`\(x^4\) の場合、基底状態の係数は \(\tfrac34,-\tfrac{21}8,\tfrac{333}{16},\dots\) と階乗のように増えます。\(\lambda<0\) では井戸が下に有界でなくなるので、級数の収束半径は 0 です。それでも小さい \(\lambda\) では 2 次が勝ち、\(\lambda\) が大きくなると 1 次に負けます。`));
    },
  };
})();
