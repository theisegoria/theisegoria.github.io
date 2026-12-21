// Checks for the stochastic processes models (topics/stochastic-processes.js), experiments 4 to 6:
// the error function, the reflection principle, first-passage densities, the stationary Ornstein-Uhlenbeck
// process and its AR(1) form, and Levy's midpoint construction of the Brownian bridge.
module.exports = (M, { ok, near }) => {
  // erf against published values
  near(M.erf(0.5), 0.5204998778130465, 1e-12); near(M.erf(1), 0.8427007929497149, 1e-12); near(M.erf(2.5), 0.9995930479825550, 1e-12); near(M.erf(3.5), 0.9999992569016276, 1e-12);
  near(M.Phi(1.959963984540054), 0.975, 1e-10);
  // reflection principle: P(M_1 >= 1) = 2(1 - Phi(1)) = 0.3173; the survival integrates the max density
  near(M.maxSurvival(1, 1), 0.31731050786291415, 1e-10);
  const integ = (f, a, b, n = 4000) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return s * h / 3; };
  near(integ((m) => M.maxDensity(m, 1), 1.3, 12), M.maxSurvival(1.3, 1), 1e-9);
  // the first-passage density integrates to P(tau_a <= t) = P(M_t >= a)
  near(integ((s) => M.hitDensity(0.8, s), 1e-9, 2, 20000), M.maxSurvival(0.8, 2), 1e-5);
  // simulated maxima agree with the law within sampling error (and the grid bias is small and downward)
  const mx = M.maxima(4000, 1024, 2026), frac = (a) => mx.filter((m) => m >= a).length / mx.length;
  for (const a of [0.5, 1, 1.5]) { const p = M.maxSurvival(a, 1), se = Math.sqrt(p * (1 - p) / 4000); ok(Math.abs(frac(a) - p) < 4 * se + 0.03, `max survival at ${a}`); }
  // reflection keeps the path up to tau and mirrors it after: the endpoint becomes 2a - B_1
  const B = M.brownian(10, 5), [i, R] = M.reflect(B, 0.4);
  if (i >= 0) { ok(B.slice(0, i).every((x, j) => x === R[j]), 'unchanged before tau'); near(R[R.length - 1], 0.8 - B[B.length - 1], 1e-12); ok(B[i] >= 0.4 && (i === 0 || B[i - 1] < 0.4), 'first passage index'); }
  // Ornstein-Uhlenbeck: stationary variance sigma^2 / 2 theta, lag correlation exp(-theta tau)
  const X = M.ouStationary(1.2, 0.9, 0.02, 200000, 11), s0 = M.lagStats(X, 0), s1 = M.lagStats(X, 25);
  near(s0.varX, 0.81 / 2.4, 0.02);
  near(s1.corr, Math.exp(-1.2 * 0.5), 0.02);
  near(M.ouCorr(2, 0.35), Math.exp(-0.7), 1e-15);
  // Levy construction: endpoints fixed, 2^k + 1 points, midpoint variance (t - s)/4 gives bridge variance t(1 - t)
  const lv = M.levy(6, 0.7, 3);
  ok(lv[6].length === 65 && lv[6][0] === 0 && lv[6][64] === 0.7, 'bridge endpoints');
  ok(lv[5].every((y, j) => y === lv[6][2 * j]), 'each level keeps the previous points');
  const E = M.bridgeVarEmp(3000, 4, 101);
  [4, 8, 12].forEach((j) => near(E[j], M.bridgeVar(j / 16), 0.03));
  near(M.bridgeVar(0.5), 0.25, 1e-15);
};
