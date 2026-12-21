// Linear models: the worked example (beta = (1, 0.5), SST = SSR + SSE = 0.5 + 1.5, leverages 5/6, 1/3, 5/6); the hat matrix is
// symmetric, idempotent with trace 2, and its residuals are orthogonal to 1 and x; published t and F quantiles and the F tail
// in closed form for d1 = 2; the simulated slopes have the Gauss-Markov variances (OLS sd 0.110, end points 0.157 for n = 10)
// and 95% intervals cover about 95%; ANOVA splits SST exactly, its F matches the worked example and has mean d2/(d2 - 2) under H0.
module.exports = (M, { ok, near }) => {
  const F = M.fitLine([1, 2, 3], [1, 3, 2]);
  near(F.b0, 1, 1e-12); near(F.b1, 0.5, 1e-12); near(F.sst, 2, 1e-12); near(F.ssr, 0.5, 1e-12); near(F.sse, 1.5, 1e-12); near(F.r2, 0.25, 1e-12);
  [5 / 6, 1 / 3, 5 / 6].forEach((h, i) => near(F.lev[i], h, 1e-12));
  for (const x of M.DESIGNS) {
    const H = M.hat(x); let tr = 0;
    for (let i = 0; i < 3; i++) { tr += H[i][i]; for (let j = 0; j < 3; j++) { near(H[i][j], H[j][i], 1e-12); let s = 0; for (let k = 0; k < 3; k++) s += H[i][k] * H[k][j]; near(s, H[i][j], 1e-12); } }
    near(tr, 2, 1e-12);
    const G = M.fitLine(x, [0.7, -1.3, 2.9]); near(G.e.reduce((s, e) => s + e, 0), 0, 1e-12); near(G.e.reduce((s, e, i) => s + e * x[i], 0), 0, 1e-12); near(G.sst, G.ssr + G.sse, 1e-12);
  }
  near(M.tQ(0.975, 10), 2.228139, 1e-5); near(M.tQ(0.975, 8), 2.306004, 1e-5); near(M.fQ(0.95, 2, 27), 3.354131, 1e-5); near(M.fQ(0.95, 3, 36), 2.866266, 1e-5);
  for (const [Fv, d2] of [[3, 6], [5, 27], [1.2, 40]]) near(1 - M.fCdf(Fv, 2, d2), Math.pow(1 + (2 * Fv) / d2, -d2 / 2), 1e-10);
  near(M.tCdf(0, 7), 0.5, 1e-12); near(M.tCdf(1, 1), 0.75, 1e-10);
  { let s = 0; const N = 4000; for (let i = 0; i < N; i++) { const t = -12 + (24 * (i + 0.5)) / N; s += M.tPdf(t, 6) * (24 / N); } near(s, 1, 2e-3); }
  { const E = M.experiments(10, 1, 9, 1); near(E.sxx, 82.5, 1e-9); near(E.sdOLS, 0.1101, 1e-4); near(E.sdEnd, 0.1571, 1e-4);
    near(M.sd(E.out.map((o) => o.b1)) / E.sdOLS, 1, 0.06); near(M.sd(E.out.map((o) => o.end)) / E.sdEnd, 1, 0.06);
    const cov = E.out.filter((o) => o.cover).length / E.out.length; ok(cov > 0.93 && cov < 0.97, 'about 95% coverage'); near(E.out.reduce((s, o) => s + o.b1, 0) / E.out.length, 0.5, 0.012); }
  { const A = M.anova([[4, 5, 6], [5, 6, 7], [6, 7, 8]]); near(A.ssb, 6, 1e-12); near(A.ssw, 6, 1e-12); near(A.F, 3, 1e-12); near(A.p, 0.125, 1e-10); near(A.Fc, 5.143253, 1e-5); }
  { const Z = M.noise(3, 10, 4), gr = Z.map((z, g) => z.map((q) => [5, 6, 7][g] + 1.4 * q)), A = M.anova(gr); near(A.sst, A.ssb + A.ssw, 1e-9);
    const gr2 = Z.map((z, g) => z.map((q) => [3, 9, 7][g] + 1.4 * q)); near(M.anova(gr2).ssw, A.ssw, 1e-9); }
  { let s = 0; const K = 4000; for (let seed = 1; seed <= K; seed++) { const Z = M.noise(3, 10, seed); s += M.anova(Z).F; } near(s / K, 27 / 25, 0.06); }
};
