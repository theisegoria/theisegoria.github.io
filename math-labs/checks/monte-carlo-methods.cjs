// Monte Carlo methods: the generator is uniform with the right mean and variance; the two pi estimators are unbiased with
// their exact per-sample variances and the error shrinks as 1/sqrt(N); Metropolis and Wolff reproduce Onsager's
// spontaneous magnetization and the exact critical temperature, and Wolff decorrelates faster than Metropolis at T_c;
// the autocorrelation time of an AR(1) series matches (1+rho)/(2(1-rho)); the normal tail matches tabulated values and
// the importance-sampling variance formula matches simulation and is minimized near mu = a.
module.exports = (M, { ok, near }) => {
  const u = M.rng(7); let s = 0, s2 = 0; const n = 200000;
  for (let i = 0; i < n; i++) { const x = u(); s += x; s2 += x * x; }
  near(s / n, 0.5, 0.004); near(s2 / n - (s / n) ** 2, 1 / 12, 0.002);
  near(M.SIG_HIT ** 2, 16 * (Math.PI / 4) * (1 - Math.PI / 4), 1e-12); near(M.SIG_MEAN, 0.89278, 1e-4);
  // the spread of 40 independent estimates at N = 10^4 matches sigma / sqrt(N) for both estimators
  for (const [meth, sig] of [[0, M.SIG_HIT], [1, M.SIG_MEAN]]) {
    const ests = Array.from({ length: 40 }, (_, j) => M.piRun(meth, 1e4, 900 + j).est), m = ests.reduce((a, b) => a + b) / 40;
    const sd = Math.sqrt(ests.reduce((a, b) => a + (b - m) ** 2, 0) / 39);
    near(m, Math.PI, 4 * sig / Math.sqrt(4e5)); near(sd / (sig / 100), 1, 0.35);
  }
  { const r = M.piRun(0, 1e5, 3); near(r.at(50), r.est, 1e-12); ok(M.gridN(40) === 10000 && M.gridN(60) === 1e6, 'slider grid'); }
  // Ising
  near(M.TC, 2.269185, 1e-6); near(M.onsagerM(2.0), 0.911319, 1e-6); ok(M.onsagerM(2.3) === 0, 'no order above Tc');
  for (const algo of [0, 1]) {
    const r = M.ising(1.9, 16, algo, 1500, 11, 'cold'), mm = r.m.slice(300).reduce((a, b) => a + b) / 1200;
    near(mm, M.onsagerM(1.9), 0.015);
    const e = r.e.slice(300).reduce((a, b) => a + b) / 1200; ok(e < -1.8 && e > -1.9, 'energy per spin near the exact -1.84 at T = 1.9');
  }
  { const hot = M.ising(4.5, 16, 0, 1200, 5), mm = hot.m.slice(200).reduce((a, b) => a + b) / 1000; ok(mm < 0.12, 'disordered at high temperature'); }
  { const a0 = M.autocorr(M.ising(M.TC, 16, 0, 4000, 21, 'cold').m.slice(300), 1500).tau, a1 = M.autocorr(M.ising(M.TC, 16, 1, 4000, 21, 'cold').m.slice(300), 1500).tau;
    ok(a0 > 5 * a1, `Wolff decorrelates faster at Tc (${a0.toFixed(1)} vs ${a1.toFixed(1)})`); }
  { const r = M.rng(3), rho = 0.9, x = [0]; for (let i = 1; i < 200000; i++) { const g = Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()); x.push(rho * x[i - 1] + Math.sqrt(1 - rho * rho) * g); }
    near(M.autocorr(x, 400).tau, (1 + rho) / (2 * (1 - rho)), 1.2); }
  // normal tail and importance sampling
  near(M.Qn(0), 0.5, 1e-7); near(M.Qn(1.96), 0.0249979, 1e-6); near(M.Qn(4) / 3.16712418e-5, 1, 1e-5); near(M.Qn(6) / 9.86587645e-10, 1, 1e-5); near(M.Qn(8) / 6.22096057e-16, 1, 1e-5);
  near(M.isVar(4, 0), M.Qn(4) * (1 - M.Qn(4)), 1e-12);
  { const runs = Array.from({ length: 60 }, (_, j) => M.isRun(3, 3, 400, 50 + j).est), m = runs.reduce((a, b) => a + b) / 60, sd = Math.sqrt(runs.reduce((a, b) => a + (b - m) ** 2, 0) / 59);
    near(m / M.Qn(3), 1, 0.05); near(sd / (Math.sqrt(M.isVar(3, 3)) / 20), 1, 0.3); }
  { const mb = M.bestMu(4); ok(Math.abs(mb - 4.12) < 0.01 && M.isRel(4, mb) < M.isRel(4, mb - 0.2) && M.isRel(4, mb) < M.isRel(4, mb + 0.2), 'variance minimized near mu = a'); }
};
