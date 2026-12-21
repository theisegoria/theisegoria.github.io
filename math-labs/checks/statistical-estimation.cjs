// Estimation and testing. (1) The normal MLE maximizes the log-likelihood (gradient zero, perturbations lower it), the
// profile log-likelihoods equal the maximized log-likelihood, the observed information is the curvature (n/s^2 and
// 2n/s^2), the LR interval endpoints sit at Delta = -1.92, and the joint region curve lies on Delta = -ln 20.
// (2) Fisher information by quadrature: 1 (normal), 1 (Laplace), 1/2 (Cauchy); simulated n Var of the mean is 1 for normal
// data and 2 for Laplace, of the median near pi/2 for normal and near the bound for Laplace; Cauchy means do not settle.
// (3) Phi and its inverse agree, size and power formulas match numerical integration, the ROC of the LR test dominates
// the competing test, and the AUCs equal Phi(m/sqrt 2) and (2/pi) arctan(sigma_1).
module.exports = (M, { ok, near }) => {
  const xs = [0.3, -1.2, 0.8, 1.9, -0.4, 0.1, 0.65, -0.9, 1.1, 0.0], E = M.mle(xs), h = 1e-5;
  near((M.loglik(xs, E.m + h, E.s) - M.loglik(xs, E.m - h, E.s)) / (2 * h), 0, 1e-6);
  near((M.loglik(xs, E.m, E.s + h) - M.loglik(xs, E.m, E.s - h)) / (2 * h), 0, 1e-6);
  ok([[0.1, 0], [-0.1, 0], [0, 0.1], [0, -0.1], [0.05, 0.05]].every(([a, b]) => M.loglik(xs, E.m + a, E.s + b) < M.loglik(xs, E.m, E.s)), 'the MLE is a maximum');
  for (const mu of [-0.5, 0.2, 1.3]) { let best = -Infinity; for (let s = 0.2; s < 5; s += 0.0005) best = Math.max(best, M.delta(E, xs, mu, s)); near(best, M.profMu(E, mu), 1e-5); }
  for (const s of [0.6, 1.0, 1.7]) near(M.delta(E, xs, E.m, s), M.profSig(E, s), 1e-12);
  const k = 1e-3;
  near(-(M.profMu(E, E.m + k) + M.profMu(E, E.m - k)) / (k * k), E.n / E.s ** 2, 1e-3);
  near(-(M.profSig(E, E.s + k) + M.profSig(E, E.s - k)) / (k * k), (2 * E.n) / E.s ** 2, 1e-3);
  const I = M.intervals(E), z2 = 1.959963984540054 ** 2 / 2;
  for (const x of I.lrMu) near(M.profMu(E, x), -z2, 1e-9);
  for (const x of I.lrSig) near(M.profSig(E, x), -z2, 1e-9);
  ok(I.lrSig[1] - E.s > E.s - I.lrSig[0], 'the LR interval for sigma is skewed to the right');
  ok(M.region(E).every(([mu, s]) => Math.abs(M.delta(E, xs, mu, s) + Math.log(20)) < 1e-6), 'the joint region curve has 2(l^ - l) = 2 ln 20');
  { const E1 = { n: 10, m: 0, s: 1 }, J = M.intervals(E1); near(J.lrMu[1], Math.sqrt(Math.exp(3.841458820694124 / 10) - 1), 1e-9); ok(Math.abs(J.lrSig[0] - 0.68) < 0.01 && Math.abs(J.lrSig[1] - 1.67) < 0.01, `n = 10: sigma LR interval [${J.lrSig[0].toFixed(3)}, ${J.lrSig[1].toFixed(3)}]`); }

  // 2. Fisher information and the bound
  near(M.fisherLoc(0), 1, 1e-3); near(M.fisherLoc(1), 1, 2e-3); near(M.fisherLoc(2), 0.5, 1e-3);
  { const S = M.simEstimators(0, 40, 3000, 2), v = S.map((a) => 40 * M.variance(a)); ok(Math.abs(v[0] - 1) < 0.08, `normal: n Var(mean) ${v[0].toFixed(3)} near the bound 1`); ok(Math.abs(v[1] - Math.PI / 2) < 0.15, `normal: n Var(median) ${v[1].toFixed(3)} near pi/2`); ok(v[0] < v[2] && v[2] < v[1], 'normal: mean < interquartile mean < median'); }
  { const S = M.simEstimators(1, 80, 3000, 3), v = S.map((a) => 80 * M.variance(a)); ok(Math.abs(v[0] - 2) < 0.16, `Laplace: n Var(mean) ${v[0].toFixed(3)} near 2`); ok(v[1] < 1.25 && v[1] < v[0], `Laplace: the median ${v[1].toFixed(3)} approaches the bound 1`); }
  { const S = M.simEstimators(2, 100, 2000, 4), q = (a) => { const s = a.slice().sort((x, y) => x - y); return s[Math.floor(0.75 * s.length)] - s[Math.floor(0.25 * s.length)]; };
    ok(Math.abs(q(S[0]) - 2) < 0.25, `Cauchy: the mean of 100 is still standard Cauchy (IQR ${q(S[0]).toFixed(3)} near 2)`); ok(100 * M.variance(S[1]) < 3.2, 'Cauchy: the median has finite variance near pi^2/4'); }

  // 3. Neyman-Pearson
  for (const p of [0.001, 0.05, 0.5, 0.9, 0.999]) near(M.Phi(M.Phinv(p)), p, 1e-7);
  near(M.Phi(1.959963984540054), 0.975, 1e-7);
  { const R = M.np(0, 0.5, 9, 1.6448536269514722); near(R.a, 0.05, 1e-6); near(R.pw, 0.4424, 2e-4); near(R.pw2, 0.3230, 2e-4); near(R.auc, M.Phi(1.5 / Math.SQRT2), 1e-12); }
  { const d = 2, c = 1.5, R = M.np(1, d, 1, c); let a = 0, b = 0; const N = 200000, X = 30; for (let i = 0; i < N; i++) { const x = -X + ((i + 0.5) * 2 * X) / N, w = (2 * X) / N; if (Math.abs(x) > c) { a += Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI) * w; b += Math.exp(-x * x / (2 * d * d)) / (d * Math.sqrt(2 * Math.PI)) * w; } } near(R.a, a, 1e-6); near(R.pw, b, 1e-6); }
  for (const [kind, d, n] of [[0, 0.5, 9], [0, 1, 1], [1, 2, 1], [1, 3.5, 1]]) {
    const rc = M.roc(kind, d, n); ok(rc.every((q) => q[1] >= q[2] - 1e-9), `kind ${kind}, d ${d}: the LR test dominates the competing test`);
    let auc = 0; for (let i = 1; i < rc.length; i++) auc += 0.5 * (rc[i][1] + rc[i - 1][1]) * (rc[i][0] - rc[i - 1][0]);
    near(auc, kind === 0 ? M.Phi((d * Math.sqrt(n)) / Math.SQRT2) : (2 / Math.PI) * Math.atan(d), 2e-3);
  }
};
