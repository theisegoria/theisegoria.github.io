// Checks for the probability models (topics/probability-inference.js): binomial sums and Berry-Esseen,
// dependent dice, generating functions and extinction, the Galton board and the Poisson limit.
module.exports = (M, { ok, near }) => {
  // binomial pmf: total 1, mean np, variance npq
  for (const [n, p] of [[20, 0.5], [13, 0.1], [60, 0.85]]) {
    const b = M.binPmf(n, p), mean = b.reduce((s, x, k) => s + k * x, 0), m2 = b.reduce((s, x, k) => s + k * k * x, 0);
    near(b.reduce((s, x) => s + x, 0), 1, 1e-12); near(mean, n * p, 1e-9); near(m2 - mean * mean, n * p * (1 - p), 1e-8);
  }
  // P(S_20 <= 12) = 0.8684 and the continuity-corrected normal value 0.8682 quoted in the text
  near(M.binPmf(20, 0.5).slice(0, 13).reduce((s, x) => s + x, 0), 0.8684120178, 1e-9); near(M.Phi(2.5 / Math.sqrt(5)), 0.86822, 1e-4);
  // Berry-Esseen: the exact Kolmogorov distance never exceeds the bound, and it shrinks like 1/sqrt(n)
  ok([0.1, 0.3, 0.5, 0.75].every((p) => { for (let n = 2; n <= 60; n++) if (M.kolmogorov(n, p) > M.beBound(n, p)) return false; return true; }), 'Berry-Esseen bound holds');
  ok(M.kolmogorov(60, 0.5) < M.kolmogorov(15, 0.5) && M.kolmogorov(60, 0.5) * Math.sqrt(60) < 0.5, 'Kolmogorov distance decays like n^-1/2');
  // dependent dice: uniform marginals, covariance (35/12) w, and the variance formula against the joint law
  for (const w of [-1, -0.35, 0, 0.5, 1]) {
    const P = M.joint(w);
    ok(P.every((row) => Math.abs(row.reduce((s, x) => s + x, 0) - 1 / 6) < 1e-12) && [0, 1, 2, 3, 4, 5].every((j) => Math.abs(P.reduce((s, row) => s + row[j], 0) - 1 / 6) < 1e-12), `uniform marginals at w = ${w}`);
    let exy = 0; P.forEach((row, x) => row.forEach((pr, y) => { exy += (x + 1) * (y + 1) * pr; }));
    near(exy - 12.25, (35 / 12) * w, 1e-12);
    for (const b of [-2, -0.5, 1, 1.5]) {
      const d = M.sumDist(w, b), mean = d.reduce((s, [z, pr]) => s + z * pr, 0), vr = d.reduce((s, [z, pr]) => s + (z - mean) ** 2 * pr, 0);
      near(mean, M.moments(w, b).mean, 1e-12); near(vr, M.moments(w, b).var, 1e-10);
    }
  }
  near(M.moments(-1, 1).var, 0, 1e-12); near(M.moments(0.5, 1).var, 35 / 4, 1e-12);
  // P(X = Y) = 7/12 at w = 0.5
  near(M.joint(0.5).reduce((s, row, i) => s + row[i], 0), 7 / 12, 1e-12);
  // generating functions: G(1) = 1, G'(1) = m, the offspring laws sum to 1 with mean m
  for (let law = 0; law < 3; law++) for (const m of [0.4, 1, 1.5, 2]) {
    near(M.LAWS[law].G(1, m), 1, 1e-12);
    near((M.LAWS[law].G(1, m) - M.LAWS[law].G(1 - 1e-6, m)) / 1e-6, m, 1e-4);
    let tot = 0, mean = 0; for (let k = 0; k < 200; k++) { const pk = M.LAWS[law].pk(k, m); tot += pk; mean += k * pk; }
    near(tot, 1, 1e-9); near(mean, m, 1e-7);
  }
  // extinction: closed forms are fixed points, q = 1 when m <= 1, the cobweb G_n(0) increases to q, E[Z_n] = m^n
  near(M.extinction(1, 1.5), 1 / 9, 1e-12); near(M.extinction(2, 1.6), 1 / 1.6, 1e-12); near(M.extinction(0, 2), 0.2031878700, 1e-9);
  for (let law = 0; law < 3; law++) for (const m of [1.2, 1.8]) { const q = M.extinction(law, m); near(M.LAWS[law].G(q, m), q, 1e-10); ok(q < 1, 'supercritical lines can survive'); }
  ok([0, 1, 2].every((law) => M.extinction(law, 0.8) === 1 && M.extinction(law, 1) === 1), 'subcritical and critical lines die out');
  ok([0, 1, 2].every((law) => { let prev = 0; for (let n = 1; n <= 30; n++) { const s = M.Gn(law, 1.7, n); if (s < prev - 1e-15 || s > M.extinction(law, 1.7) + 1e-12) return false; prev = s; } return Math.abs(prev - M.extinction(law, 1.7)) < 1e-4; }), 'G_n(0) increases to q');
  { const r = (law, m, n) => { const h = 1e-5; return (M.Gn(law, m, n, 1) - M.Gn(law, m, n, 1 - h)) / h; }; near(r(0, 1.3, 4), 1.3 ** 4, 2e-3); near(r(2, 0.7, 5), 0.7 ** 5, 1e-4); }
  // simulated trees: the average of Z_3 over many trees is near m^3
  { let s = 0; for (let seed = 1; seed <= 400; seed++) s += M.tree(0, 1.5, 3, seed).sizes[3]; near(s / 400, 3.375, 0.45); }
  // Galton board: N balls conserved, the empirical mean near np, Poisson limit within Le Cam's bound, worked example 0.029
  { const g = M.galton(10, 0.5, 400, 3); near(g.counts.reduce((s, c) => s + c, 0), 400, 0.5); near(g.counts.reduce((s, c, k) => s + c * k, 0) / 400, 5, 0.35); near(g.path.length, 10, 0.5); }
  for (const [n, p] of [[10, 0.1], [16, 0.05], [5, 0.3]]) ok(M.tvPoisson(n, p) <= n * p * p + 1e-12, `Le Cam bound at n = ${n}, p = ${p}`);
  near(M.tvPoisson(10, 0.1), 0.02931, 1e-4);
  ok(M.tvNormal(16, 0.5) < M.tvNormal(4, 0.5) && M.tvPoisson(16, 0.05) < M.tvNormal(16, 0.05), 'normal improves with n; Poisson wins for rare deflections');
};
