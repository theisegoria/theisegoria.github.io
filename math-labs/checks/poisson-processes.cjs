// Poisson processes and queues. (1) Superposition and thinning: the kept stream has mean gap 1/Lambda and coefficient of
// variation 1 (exponential), the gap covering a uniform inspection time has mean 2/Lambda (length bias), and counts in
// unit windows have variance equal to the mean (Poisson). (2) Erlang C reduces to rho for one server and matches a
// direct sum of the M/M/c stationary law; M/M/1 has L = rho/(1-rho); the simulated queue's time-average number matches
// Little's law lambda W on the same run and the Erlang value. (3) Birth-death chains: generator rows sum to zero,
// detailed balance holds for the stationary law, M/M/infinity is Poisson(rho), the numerical forward equations conserve
// probability and match the exact binomial-plus-Poisson transient law, and the mean relaxes as rho + (n0 - rho) e^{-mu t}.
module.exports = (M, { ok, near }) => {
  // 1. streams
  { const S = M.streams(1, 0.5, 0.6, 3, 20000), g = M.gaps(S.K), m = g.reduce((s, x) => s + x, 0) / g.length, v = g.reduce((s, x) => s + (x - m) ** 2, 0) / g.length;
    near(S.Lam, 0.9, 1e-12);
    ok(Math.abs(m * S.Lam - 1) < 0.03, `thinned superposition: mean gap ${m.toFixed(4)} against 1/Lambda`);
    ok(Math.abs(Math.sqrt(v) / m - 1) < 0.04, 'thinned superposition: gaps have coefficient of variation 1');
    const cg = M.coverGaps(S.K, 20000, 5), mc = cg.reduce((s, x) => s + x, 0) / cg.length;
    ok(Math.abs(mc * S.Lam / 2 - 1) < 0.04, `inspection paradox: covering gap mean ${mc.toFixed(3)} against 2/Lambda = ${(2 / S.Lam).toFixed(3)}`);
    const nW = Math.floor(S.K[S.K.length - 1]), cnt = new Array(nW).fill(0); S.K.forEach((t) => { if (t < nW) cnt[Math.floor(t)]++; });
    const cm = cnt.reduce((s, x) => s + x, 0) / nW, cv = cnt.reduce((s, x) => s + (x - cm) ** 2, 0) / nW;
    ok(Math.abs(cv / cm - 1) < 0.08, `counts in unit windows: variance/mean ${(cv / cm).toFixed(3)} near 1`);
    ok(S.M.every((x, i) => i === 0 || x[0] >= S.M[i - 1][0]), 'the merged stream is sorted'); }
  // 2. queues
  for (const [lam, mu] of [[0.5, 1], [2, 3], [0.9, 1]]) { const q = M.mmc(lam, mu, 1), r = lam / mu; near(q.Pw, r, 1e-12); near(q.L, r / (1 - r), 1e-10); }
  for (const [lam, mu, c] of [[2.4, 1, 3], [3, 1, 4], [1.5, 0.8, 2]]) {
    const a = lam / mu, rho = a / c, pi = []; let s = 0; for (let n = 0; n < 400; n++) { let w = 1; for (let k = 1; k <= n; k++) w *= a / Math.min(k, c); pi.push(w); s += w; }
    const P = pi.map((x) => x / s), Pw = P.slice(c).reduce((x, y) => x + y, 0), Ln = P.reduce((x, y, n) => x + n * y, 0), q = M.mmc(lam, mu, c);
    near(q.Pw, Pw, 1e-9); near(q.L, Ln, 1e-8); near(q.L, lam * q.W, 1e-12); ok(rho < 1 && q.stable, 'stable queue');
  }
  near(M.mmc(2.4, 1, 3).L, 4.98876, 1e-4);
  ok(!M.mmc(3, 1, 3).stable, 'rho = 1 is not stable');
  { const cu = M.simQueue(2.4, 1, 3, 6000, 4), st = M.littleStats(cu, 100, 6000), th = M.mmc(2.4, 1, 3);
    ok(Math.abs(st.L - st.lamHat * st.W) / st.L < 0.02, `Little's law on one run: ${st.L.toFixed(3)} against ${(st.lamHat * st.W).toFixed(3)}`);
    ok(Math.abs(st.L / th.L - 1) < 0.08, `M/M/3 time average ${st.L.toFixed(3)} against Erlang ${th.L.toFixed(3)}`);
    ok(cu.every((q) => q.start >= q.a && q.d > q.start), 'service starts after arrival'); }
  // 3. birth-death chains
  { const Q = M.generator(0, 3, 1, 30); ok(Q.every((row) => Math.abs(row.reduce((a, b) => a + b, 0)) < 1e-12), 'generator rows sum to zero'); }
  for (const [mode, lam, mu] of [[0, 4, 1], [1, 0.6, 1], [0, 2, 0.5]]) {
    const pi = M.stationary(mode, lam, mu, 60);
    for (let n = 0; n < 20; n++) near(lam * pi[n], (mode === 0 ? (n + 1) * mu : mu) * pi[n + 1], 1e-12);
  }
  { const pi = M.stationary(0, 4, 1, 60); for (const n of [0, 3, 4, 9]) near(pi[n], M.poissonPmf(n, 4), 1e-12); }
  { const F = M.bdSolve(0, 4, 1, 12, 60, 4, 0.005, 0.05);
    ok(F.every((p) => Math.abs(p.reduce((a, b) => a + b, 0) - 1) < 1e-9), 'forward equations conserve probability');
    for (const i of [10, 30, 80]) { const t = i * 0.05; let worst = 0; for (let n = 0; n <= 40; n++) worst = Math.max(worst, Math.abs(F[i][n] - M.mminf(12, 4, 1, t, n)));
      ok(worst < 1e-6, `M/M/infinity at t = ${t}: numerical law matches binomial plus Poisson (${worst.toExponential(1)})`);
      near(F[i].reduce((s, x, n) => s + n * x, 0), 4 + 8 * Math.exp(-t), 1e-6); } }
  { const F = M.bdSolve(1, 0.5, 2, 0, 60, 10, 0.005, 0.05), last = F[F.length - 1]; let tv = 0; for (let n = 0; n <= 60; n++) tv += Math.abs(last[n] - 0.75 * 0.25 ** n); ok(tv / 2 < 0.01, 'M/M/1 relaxes to the geometric law'); }
};
