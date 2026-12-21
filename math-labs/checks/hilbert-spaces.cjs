// Hilbert spaces. (1) The three bases are orthonormal under the quadrature; the Fourier coefficients of sgn x are 4/(k pi)
// for odd k; Legendre c_1^2 = 3/2 and c_3^2 = 7/32; Haar is exact for sgn x from N = 2; residuals are nonnegative and
// non-increasing (Bessel) and the tent's Fourier residual falls like N^-3. (2) The Nystrom eigenpairs satisfy A v = lambda v,
// approach 1/(k pi)^2 and 1/((k - 1/2) pi)^2 at rate 1/n^2, the trace is 1/6 + 1/(12 n^2) for the bridge, Mercer with all
// terms reproduces K on the grid, and the Hilbert-Schmidt sum is 1/90. (3) The closed-form pairing matches quadrature, and
// Parseval sums the pairings to 1/(b - a).
module.exports = (M, { ok, near }) => {
  const PI = Math.PI;
  // 1. orthonormality of the first 40 functions of each basis
  for (const kind of [0, 1, 2]) {
    const rows = M.QX.map((x) => M.basisRow(kind, x, 40)); let worst = 0;
    for (let i = 0; i < 40; i++) for (let j = i; j < 40; j++) { let s = 0; for (let q = 0; q < M.QX.length; q++) s += M.QW[q] * rows[q][i] * rows[q][j]; worst = Math.max(worst, Math.abs(s - (i === j ? 1 : 0))); }
    ok(worst < 1e-9, `basis ${kind} orthonormal (worst ${worst.toExponential(2)})`);
  }
  near(M.normSq(M.fnStep), 2, 1e-12); near(M.normSq(M.fnTent), 2 / 3, 1e-12);
  { const c = M.coeffs(0, M.fnStep); for (const k of [1, 2, 3, 5, 9]) { near(c[2 * k], k % 2 ? 4 / (k * PI) : 0, 1e-10); near(c[2 * k - 1], 0, 1e-10); } }
  { const c = M.coeffs(1, M.fnStep); near(c[1] ** 2, 1.5, 1e-10); near(c[3] ** 2, 7 / 32, 1e-10); near(c[2], 0, 1e-10); }
  { const c = M.coeffs(2, M.fnStep), R = M.residuals(2, c); near(c[1], -Math.SQRT2, 1e-12); ok(R[2] < 1e-12 && R[1] > 1.99, 'Haar is exact for sgn x from N = 2'); }
  for (const f of [M.fnStep, M.fnTent, M.polygon([0.15, 0.62, 0.9, 0.55, -0.1, -0.55, -0.35, 0.3, 0.75])]) for (const kind of [0, 1, 2]) {
    const nf = M.normSq(f), R = M.residuals(nf, M.coeffs(kind, f));
    ok(R.every((r, i) => r >= 0 && (i === 0 || r <= R[i - 1] + 1e-12)), `Bessel: residuals decrease (basis ${kind})`);
  }
  { const nf = M.normSq(M.fnTent), R = M.residuals(nf, M.coeffs(0, M.fnTent)); const r1 = R[9] / R[17], r2 = R[17] / R[33]; ok(r1 > 6 && r1 < 10 && r2 > 6 && r2 < 10, `tent: Fourier residual ~ N^-3 (${r1.toFixed(2)}, ${r2.toFixed(2)})`); }
  { const R = M.residuals(2, M.coeffs(0, M.fnStep)); near(R[11], 2 - (16 / PI ** 2) * (1 + 1 / 9 + 1 / 25), 1e-10); }
  // the projection reproduces f at a point of continuity as N grows (tent, Legendre)
  { const c = M.coeffs(1, M.fnTent); near(M.project(1, c, 64, 0.5), 0.5, 2e-3); }
  // 2. compact operators
  for (const ker of [0, 1]) {
    const s = M.nystrom(ker, 32);
    for (let k = 0; k < 4; k++) { let r = 0; for (let i = 0; i < 32; i++) { let av = 0; for (let j = 0; j < 32; j++) av += s.A[i][j] * s.U[k][j]; r = Math.max(r, Math.abs(av - s.lam[k] * s.U[k][i])); } ok(r < 1e-12, `A u = lambda u (ker ${ker}, k ${k + 1})`); }
    { let d = 0; for (let i = 0; i < 32; i++) d += s.U[0][i] * s.U[1][i]; near(d / 32, 0, 1e-12); let e = 0; for (let i = 0; i < 32; i++) e += s.U[2][i] ** 2; near(e / 32, 1, 1e-12); }
    ok(s.lam.every((l, i) => l > 0 && (i === 0 || l <= s.lam[i - 1])), 'eigenvalues positive and sorted');
    const e24 = M.nystrom(ker, 24).lam[0] / M.exactLam(ker, 1) - 1, e48 = M.nystrom(ker, 48).lam[0] / M.exactLam(ker, 1) - 1;
    ok(Math.abs(e48) < 2e-3 && Math.abs(e24 / e48 - 4) < 0.3, `lambda_1 converges at rate 1/n^2 (ker ${ker}: ratio ${(e24 / e48).toFixed(3)})`);
    const s64 = M.nystrom(ker, 64); for (let k = 1; k <= 3; k++) near(s64.lam[k - 1] / M.exactLam(ker, k), 1, 2e-3);
    near(s.lam.reduce((a, b) => a + b, 0), M.nystromTrace(ker, 32), 1e-12);
    near(M.mercer(s, 32, s.xs[5], s.xs[20]), M.KER[ker](s.xs[5], s.xs[20]), 1e-12);
    near(M.extend(s, 0, s.xs[9]), s.U[0][9], 1e-12);
    near(M.extend(s64, 1, 0.37), M.exactFn(ker, 2, 0.37), 2e-2);
  }
  near(M.nystromTrace(0, 24), 1 / 6 + 1 / (12 * 24 * 24), 1e-14);
  { let hs = 0; for (let k = 1; k <= 200000; k++) hs += M.exactLam(0, k) ** 2; near(hs, 1 / 90, 1e-12); let tr = 0; for (let k = 1; k <= 2000000; k++) tr += M.exactLam(1, k); near(tr, 0.5, 1e-6); }
  // 3. weak convergence
  for (const [n, a, b] of [[1, 0, 1], [7, 0.2, 0.55], [30, 0.13, 0.91], [2, 0.4, 0.45]]) near(M.pairing(n, a, b), M.pairingQuad(n, a, b), 1e-10);
  near(M.pairing(7, 0.2, 0.55), -0.220490, 1e-6);
  near(M.parsevalPartial(0.2, 0.55, 200000), M.gNormSq(0.2, 0.55), 2e-5);
  ok(M.parsevalPartial(0.1, 0.8, 50) < M.gNormSq(0.1, 0.8), 'Bessel for the pairings');
  { const p = [10, 100, 1000].map((n) => Math.abs(M.pairing(n + 1, 0.13, 0.62))); ok(p[2] < p[1] && p[1] < p[0], 'pairings tend to 0'); }
  near(M.inner((x) => M.en(5, (x + 1) / 2), (x) => M.en(5, (x + 1) / 2)) / 2, 1, 1e-10);
};
