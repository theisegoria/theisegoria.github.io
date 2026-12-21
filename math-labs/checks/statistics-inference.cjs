// Checks for the statistics models (topics/statistics-inference.js): published t, chi-squared and F quantiles,
// densities that integrate to 1 and match their CDFs, simulated sampling distributions, the bootstrap, Fisher's geometry.
module.exports = (M, { ok, near }) => {
  // published critical values (two-sided t, upper chi-squared and F)
  near(M.probit(0.975), 1.959964, 1e-6);
  near(M.tq(0.975, 1), 12.706205, 1e-5); near(M.tq(0.975, 2), 4.302653, 1e-6); near(M.tq(0.975, 9), 2.262157, 1e-6); near(M.tq(0.975, 10), 2.228139, 1e-6);
  near(M.chi2q(0.95, 1), 3.841459, 1e-6); near(M.chi2q(0.95, 10), 18.307038, 1e-5); near(M.chi2q(0.05, 4), 0.710723, 1e-6);
  near(M.fq(0.95, 3, 10), 3.708265, 1e-5); near(M.fq(0.95, 1, 5), 6.607891, 1e-5);
  // F(1, nu) is t_nu squared, and chi-squared with 2 degrees of freedom is exponential with mean 2
  near(M.fq(0.95, 1, 7), M.tq(0.975, 7) ** 2, 1e-6);
  for (const x of [0.3, 1, 4.5]) near(M.chi2cdf(x, 2), 1 - Math.exp(-x / 2), 1e-12);
  // densities integrate to 1 and their integrals reproduce the CDFs (Simpson's rule)
  const simpson = (f, a, b, N = 4000) => { const h = (b - a) / N; let s = f(a) + f(b); for (let i = 1; i < N; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return s * h / 3; };
  near(simpson((t) => M.tpdf(t, 5), -60, 60, 20000), 1, 1e-4);
  near(simpson((x) => M.chi2pdf(x, 6), 0, 80), 1, 1e-8);
  near(simpson((x) => M.fpdf(x, 4, 9), 0, 1.5), M.fcdf(1.5, 4, 9), 1e-7);
  near(simpson((t) => M.tpdf(t, 3), -2, 1.2), M.tcdf(1.2, 3) - M.tcdf(-2, 3), 1e-8);
  // t tends to the normal as the degrees of freedom grow
  ok(Math.abs(M.tpdf(1, 4000) - Math.exp(-0.5) / Math.sqrt(2 * Math.PI)) < 1e-4, 't density approaches the normal');
  // simulated sampling distributions match their exact moments and tail areas
  { const v = M.simStats(1, 6, 0, 20000, 11), [m, s2] = M.meanVar(v); ok(Math.abs(m - 5) < 0.1 && Math.abs(s2 - 10) < 0.5, 'chi-squared(5) mean 5, variance 10'); }
  { const v = M.simStats(0, 8, 0, 20000, 12), c = M.tq(0.975, 7), fr = Array.from(v).filter((x) => Math.abs(x) > c).length / v.length; ok(Math.abs(fr - 0.05) < 0.006, `t(7) two-sided 5% tail, got ${fr}`); }
  { const v = M.simStats(2, 9, 13, 20000, 13), [m] = M.meanVar(v); ok(Math.abs(m - 12 / 10) < 0.04, 'F(8,12) mean d2/(d2-2) = 1.2'); }
  // bootstrap of the mean: centred on the sample mean, variance tends to the plug-in variance over n
  { const x = [1, 2, 6], b = M.bootstrap(x, 60000, M.mean, 5), [m, v] = M.meanVar(b); ok(Math.abs(m - 3) < 0.02, 'bootstrap mean centred on 3'); ok(Math.abs(v - 14 / 9) < 0.03, `bootstrap variance 14/9, got ${v}`); }
  { const x = [0.4, 1.1, 2.3, 0.8, 5.2], b = M.bootstrap(x, 2000, M.median, 9); ok(Array.from(b).every((q) => x.includes(q)), 'bootstrap medians of an odd sample are sample values'); }
  near(M.median([3, 1, 2, 10]), 2.5, 1e-12); near(M.quantileOf([0, 1, 2, 3, 4], 0.25), 1, 1e-12);
  // Fisher's geometry: t = sqrt(n-1) cot(theta), and |r|^2 = (n-1) s^2
  { const d = M.decompose([1, 2, 6]); near(d.xb, 3, 1e-12); near(d.rn ** 2, 14, 1e-12); near(d.s, Math.sqrt(7), 1e-12); near(d.t, Math.sqrt(2) / Math.tan(d.theta), 1e-12); near(d.t, 3 / Math.sqrt(7 / 3), 1e-12); }
  for (const x of [[0.3, -1.2, 2.2], [-0.5, -0.4, -2.0], [1, 1.5, 0.2, -0.3, 2.1]]) { const d = M.decompose(x); near(d.t, Math.sqrt(x.length - 1) / Math.tan(d.theta), 1e-10); }
  // the cone |t| <= t* holds about the level's share of normal samples of three
  { const r = M.rng(77), ts = M.tq(0.975, 2); let k = 0; const N = 30000; for (let i = 0; i < N; i++) if (Math.abs(M.decompose([M.gauss(r), M.gauss(r), M.gauss(r)]).t) > ts) k++; ok(Math.abs(k / N - 0.05) < 0.005, `cone rejects 5%, got ${k / N}`); }
};
