// Martingales. (1) u = log(|x|/a)/log(R/a) is harmonic (five-point Laplacian vanishes) with boundary values 0 and 1, and the
// share of simulated Brownian paths that reach the outer circle first matches it; |x|^2/2 has Laplacian 2, and the mean
// simulated exit time of the disc matches (R^2 - |x0|^2)/2. (2) Doubling strategy: the n + 1 histories have total
// probability 1, their mean equals 1 - (2q)^n (zero for a fair coin at every n), the duration formula matches the
// histories, and at roulette odds the mean is negative and decreasing in n. (3) Polya's urn: the one-step conditional
// mean of the red fraction equals the fraction (martingale), the beta-binomial law sums to 1 and is uniform from (1, 1),
// the Beta density integrates to 1 with mean r/(r+b), and simulated urns match the exact mean and variance
// Var X_inf * n/(n+r+b).
module.exports = (M, { ok, near }) => {
  // 1. harmonic function of the annulus and Brownian exits
  const a = 0.5, R = 2, U = (x, y) => M.uAnn(Math.hypot(x, y), a, R), h = 1e-3;
  for (const [x, y] of [[1, 0.3], [-0.7, 1.1], [0.2, -1.5]]) {
    const lap = (U(x + h, y) + U(x - h, y) + U(x, y + h) + U(x, y - h) - 4 * U(x, y)) / (h * h);
    ok(Math.abs(lap) < 1e-4, `u is harmonic at (${x}, ${y}): Laplacian ${lap.toExponential(1)}`);
  }
  near(M.uAnn(a, a, R), 0, 1e-12); near(M.uAnn(R, a, R), 1, 1e-12); near(M.uAnn(1, 0.5, 2), 0.5, 1e-12);
  { const sim = M.exitSim(0, a, R, 1, 0.3, 2000, 0.001, 3), fr = M.sideFrac(sim), u = M.uAnn(Math.hypot(1, 0.3), a, R), se = Math.sqrt(u * (1 - u) / 2000);
    ok(Math.abs(fr - u) < 3.5 * se + 0.01, `annulus: share reaching the outer circle ${fr.toFixed(3)} against u(x0) = ${u.toFixed(3)}`); }
  { const sim = M.exitSim(1, 0, R, 0.6, -0.8, 1500, 0.001, 5), mt = M.meanTau(sim), e = M.eTau(1, R);
    ok(Math.abs(mt - e) < 0.07 * e, `disc: mean exit time ${mt.toFixed(3)} against (R^2 - |x0|^2)/2 = ${e}`);
    ok(sim.res.every((q) => Math.abs(Math.hypot(q.x, q.y) - R) < 1e-12), 'disc: every exit point lies on the rim'); }
  { const V = (x, y) => (x * x + y * y) / 2, x = 0.4, y = -0.9; near((V(x + h, y) + V(x - h, y) + V(x, y + h) + V(x, y - h) - 4 * V(x, y)) / (h * h), 2, 1e-5); }

  // 2. the doubling strategy
  for (const p of [0.5, 18 / 37, 18 / 38]) for (const n of [1, 4, 10, 17]) {
    const Hs = M.histories(p, n), tot = Hs.reduce((s, x) => s + x.prob, 0), mean = Hs.reduce((s, x) => s + x.prob * x.w[n], 0);
    const dur = Hs.reduce((s, x) => s + x.prob * (x.j === 0 ? n : x.j), 0);
    near(tot, 1, 1e-12); near(mean, M.meanStopped(p, n), 1e-9); near(dur, M.meanDuration(p, n), 1e-12);
  }
  ok([1, 5, 12, 20].every((n) => Math.abs(M.meanStopped(0.5, n)) < 1e-12), 'fair doubling: E X_{tau ^ n} = 0 for every n');
  ok(M.histories(0.5, 12).every((x) => x.j === 0 || x.w[12] === 1), 'every winning history ends exactly 1 ahead');
  { const m = [1, 5, 10, 20].map((n) => M.meanStopped(18 / 37, n)); ok(m.every((x, i) => x < 0 && (i === 0 || x < m[i - 1])), 'roulette doubling: mean negative and decreasing in n'); }
  near(M.meanStopped(18 / 37, 10), 1 - (38 / 37) ** 10, 1e-12);
  { const s = M.simDoubling(0.5, 3, 200000, 9); ok(Math.abs(s) < 0.06, `fair doubling, n = 3: simulated mean ${s.toFixed(3)} near 0`); }

  // 3. Polya's urn
  for (const [Rr, N] of [[1, 2], [3, 7], [5, 9]]) near((Rr / N) * ((Rr + 1) / (N + 1)) + (1 - Rr / N) * (Rr / (N + 1)), Rr / N, 1e-15);
  for (const [r, b, n] of [[1, 1, 7], [2, 3, 12], [5, 1, 20]]) {
    let s = 0, m = 0; for (let k = 0; k <= n; k++) { const q = M.betaBinom(k, n, r, b); s += q; m += q * (r + k) / (r + b + n); }
    near(s, 1, 1e-10); near(m, r / (r + b), 1e-10);
  }
  ok([0, 1, 2, 3, 4, 5].every((k) => Math.abs(M.betaBinom(k, 5, 1, 1) - 1 / 6) < 1e-12), 'from one ball of each color the red count is uniform');
  for (const [r, b] of [[1, 1], [2, 3], [6, 2]]) { let s = 0, m = 0; const n = 20000; for (let i = 0; i < n; i++) { const x = (i + 0.5) / n, f = M.betaPdf(x, r, b); s += f / n; m += x * f / n; } near(s, 1, 1e-4); near(m, r / (r + b), 1e-4); }
  { const r = 2, b = 3, U2 = M.polya(r, b, 200, 6000, 4);
    for (const n of [10, 200]) { const xs = Array.from({ length: 6000 }, (_, k) => U2.x(k, n)), mu = xs.reduce((s, x) => s + x, 0) / 6000, va = xs.reduce((s, x) => s + (x - mu) ** 2, 0) / 5999;
      ok(Math.abs(mu - 0.4) < 0.01, `Polya: mean of X_${n} ${mu.toFixed(4)} stays 0.4`); ok(Math.abs(va / M.varAt(r, b, n) - 1) < 0.08, `Polya: variance of X_${n} ${va.toFixed(4)} against ${M.varAt(r, b, n).toFixed(4)}`); } }
  near(M.varLimit(2, 3), 0.04, 1e-15);
};
