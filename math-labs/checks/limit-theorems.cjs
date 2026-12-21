// Limit theorems. (1) Typewriter intervals tile [0, 1] at each level; P and E of each sequence match quadrature in omega;
// every omega is hit once per level by the typewriter (no a.s. convergence) and the spike misses omega = 0.3 from n = 4 on.
// (2) erf, lgamma and the third moment 12/e - 2 against reference values; phi(t/sqrt n)^n -> e^{-t^2/2}; binomial and gamma
// CDFs against direct sums; the Kolmogorov distance for n = 1 coin is Phi(1) - 1/2, lies under Berry-Esseen and times sqrt n
// approaches the lattice constant 1/sqrt(2 pi) ~ 0.3989. (3) Hoeffding sums: the closed geometric tail equals the long sum;
// simulated means of coin paths have the right variance; Cauchy running means keep their spread.
module.exports = (M, { ok, near }) => {
  const PI = Math.PI;
  // 1. modes
  for (const k of [0, 1, 3, 5]) { let tot = 0; for (let j = 0; j < 2 ** k; j++) { const [a, b, kk] = M.interval(2 ** k + j); ok(kk === k && Math.abs(a - j / 2 ** k) < 1e-15, 'interval index'); tot += b - a; } near(tot, 1, 1e-12); }
  for (const type of [0, 1, 2, 3, 4]) for (const n of [1, 6, 13, 40]) {
    const eps = type === 3 ? 0.4 / (M.level(n) + 1) : 0.5, N = 200000; let P = 0, E = 0;
    for (let i = 0; i < N; i++) { const w = (i + 0.5) / N, d = Math.abs(M.fval(type, n, w) - M.limitVal(type, w)); if (d > eps) P++; E += d; }
    const m = M.metrics(type, n, eps);
    near(E / N, m.E, 1e-3 * Math.max(1, m.E)); near(P / N, m.P, 2e-3);
  }
  ok([0.1, 0.3, 0.77, 0.999].every((w) => { for (let k = 0; k < 6; k++) { let c = 0; for (let j = 0; j < 2 ** k; j++) if (M.fval(0, 2 ** k + j, w) === 1) c++; if (c !== 1) return false; } return true; }), 'typewriter hits every omega exactly once per level');
  ok(M.lastMiss(1, 0.3, 64) === 3 && M.lastMiss(3, 0.3, 64) === M.lastMiss(0, 0.3, 64), 'spike misses 0.3 last at n = 3; fading and plain typewriter hit the same n');
  ok(M.lastMiss(0, 0.3, 64) >= 32 && M.lastMiss(4, 0.3, 64) === 64, 'typewriter and alternating paths keep missing');
  // 2. characteristic functions and Berry-Esseen
  near(M.erf(0.5), 0.5204998778130465, 1e-14); near(M.erf(1.7), 0.9837904585907746, 1e-14); near(M.erf(3.2), 0.9999939742388483, 1e-14); near(M.Phi(1.959963984540054), 0.975, 1e-12);
  near(M.lgamma(10), Math.log(362880), 1e-12); near(M.lgamma(0.5), 0.5 * Math.log(PI), 1e-12);
  { let s = 0; const h = 2e-5; for (let x = h / 2; x < 50; x += h) s += Math.abs(x - 1) ** 3 * Math.exp(-x) * h; near(s, M.rho3(1, 0), 1e-6); }
  near(M.rho3(0, 0.5), 1, 1e-15);
  for (const dist of [0, 1]) for (const t of [0.5, 1, 2]) { const z = M.phiN(dist, 0.3, 4000, t); near(z[0], Math.exp((-t * t) / 2), 0.02 * t ** 3 / Math.sqrt(4000) + 1e-3); }
  near(M.phiN(0, 0.5, 10, 1)[0], Math.cos(1 / Math.sqrt(10)) ** 10, 1e-14);
  { const n = 15, p = 0.3, pm = M.binomPmf(n, p); near(pm.reduce((a, b) => a + b, 0), 1, 1e-13); near(pm[4], 1365 * 0.3 ** 4 * 0.7 ** 11, 1e-14); }
  { let s = 0; const h = 1e-4; for (let x = h / 2; x < 7; x += h) s += M.gammaPdf(5, x) * h; near(s, M.gammaCdf(5, 7), 1e-6); near(M.gammaCdf(1, 2), 1 - Math.exp(-2), 1e-15); }
  near(M.kolmogorov(0, 0.5, 1).d, M.Phi(1) - 0.5, 1e-14);
  for (const [dist, p] of [[0, 0.5], [0, 0.2], [0, 0.9], [1, 0]]) for (const n of [1, 3, 10, 40, 150]) { const d = M.kolmogorov(dist, p, n).d; ok(d <= M.beBound(dist, p, n) && d > 0, `Berry-Esseen holds (dist ${dist}, p ${p}, n ${n})`); }
  { const a = M.kolmogorov(0, 0.5, 1600).d * 40; ok(Math.abs(a - 1 / Math.sqrt(2 * PI)) < 0.01, `coin: sqrt(n) distance -> 1/sqrt(2 pi) (${a.toFixed(4)})`); }
  { const d1 = M.kolmogorov(1, 0, 25).d, d2 = M.kolmogorov(1, 0, 100).d; ok(Math.abs(d1 / d2 - 2) < 0.15, `exponential: distance halves when n quadruples (${(d1 / d2).toFixed(3)})`); }
  // 3. strong law
  near(M.unionTailInf(1, 0.1), M.unionTail(1, 20000, 0.1), 1e-6); near(M.unionTailInf(1, 0.1), 399.00083333298664, 1e-6);
  { const Mp = 400, K = 1000, m = M.runningMeans(0, Mp, K, 5); let s2 = 0; for (let i = 0; i < Mp; i++) s2 += m[i * K + K - 1] ** 2; near((s2 / Mp) * K, 1, 0.15);
    const m1 = M.runningMeans(1, Mp, K, 5); let u2 = 0; for (let i = 0; i < Mp; i++) u2 += m1[i * K + K - 1] ** 2; near((u2 / Mp) * K, 1 / 3, 0.06);
    const ex = M.lastExits(m, Mp, K, 0.1); ok([...ex].filter((e) => e === K).length / Mp < 0.02, 'coin paths are almost all inside 0.1 at k = 1000'); }
  { const Mp = 400, K = 1000, m = M.runningMeans(2, Mp, K, 9); let c = 0; for (let i = 0; i < Mp; i++) if (Math.abs(m[i * K + K - 1]) > 1) c++; near(c / Mp, 0.5, 0.08); }
  ok(M.runningMeans(0, 3, 50, 4).every((v, i, a) => v === M.runningMeans(0, 3, 50, 4)[i]), 'simulation is reproducible from its seed');
};
