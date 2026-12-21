// Markov chains. (1) Two-state chain: pi = (q/(p+q), p/(p+q)) is stationary and the gap shrinks by 1 - p - q per step.
// (2) Gambler's ruin: h_i solves h_i = a h_{i+1} + (1-a) h_{i-1} with h_0 = 0, h_N = 1, and equals i/N for a fair game.
// (3) Classification: the presets have the classes, closedness and periods they are built to have, and an eps > 0
// self-loop destroys periodicity. (4) Polya: P(S_2 = 0) = 1/2, 1/4, 1/6 in dimensions 1, 2, 3; P(S_4 = 0) in 2D is (3/8)^2;
// the expected number of visits in 3D converges to Watson's 1.516386..., so the return probability is 0.340537...;
// in 1D and 2D G(n) keeps growing like sqrt(2n/pi) and (ln n)/pi. (5) PageRank: the Google matrix is stochastic, pi G = pi,
// and the distance to pi contracts by at least alpha per step; a long run of the surfer visits pages in proportion to pi.
module.exports = (M, { ok, near }) => {
  // 1. two-state chain
  for (const [p, q] of [[0.2, 0.4], [0.7, 0.9], [0.05, 0.95]]) {
    const P = [[1 - p, p], [q, 1 - q]], pi = [q / (p + q), p / (p + q)], w = M.vecMat(pi, P);
    near(w[0], pi[0], 1e-12); near(w[1], pi[1], 1e-12);
    const s = M.seriesA(1, p, q, 6); near(s[6] - pi[0], (1 - pi[0]) * (1 - p - q) ** 6, 1e-12);
  }
  // 2. gambler's ruin
  for (const [a, N] of [[0.5, 8], [0.45, 10], [0.6, 7]]) {
    near(M.ruinH(a, N, 0), 0, 1e-12); near(M.ruinH(a, N, N), 1, 1e-12);
    for (let i = 1; i < N; i++) near(M.ruinH(a, N, i), a * M.ruinH(a, N, i + 1) + (1 - a) * M.ruinH(a, N, i - 1), 1e-12);
  }
  near(M.ruinH(0.5, 8, 3), 3 / 8, 1e-12);
  // 3. classification
  { const C = M.classify(M.preset(0, 0)); ok(C.classes.length === 3 && C.closed.join() === 'false,true,true' && C.period.join() === '1,1,2', 'preset 0: transient {1,2}, aperiodic {3,4}, period-2 {5,6}'); }
  { const C = M.classify(M.preset(0, 0.2)); ok(C.classes.length === 2 && C.closed.filter(Boolean).length === 1, 'preset 0 with a bridge: {1,2,5,6} becomes one transient class'); }
  ok(M.classify(M.preset(1, 0)).period.join() === '2' && M.classify(M.preset(1, 0.1)).period.join() === '1', 'cycle of six: period 2, aperiodic once lazy');
  { const C = M.classify(M.preset(3, 0)); ok(C.period[C.cls[0]] === 3 && C.closed[C.cls[0]] && !C.closed[C.cls[3]], 'preset 3: closed 3-cycle, transient {4,5,6}'); }
  { const C = M.classify(M.preset(2, 0)), D2 = M.classify(M.preset(2, 0.1)); ok(C.closed.filter(Boolean).length === 2 && D2.classes.length === 1, 'absorbing ends, and irreducible once they leak'); }
  // 4. Polya
  near(M.u2k(1, 1), 0.5, 1e-12); near(M.u2k(2, 1), 0.25, 1e-12); near(M.u2k(3, 1), 1 / 6, 1e-12); near(M.u2k(2, 2), 9 / 64, 1e-12);
  near(M.u2k(3, 2), 15 / 216, 1e-12);   // P(S_4 = 0) in 3D = (6!/(2!2!) ... ) = 90 / 1296
  near(M.G3inf(), 1.516386059, 2e-6);
  near(1 - 1 / M.G3inf(), 0.340537330, 2e-6);
  ok(Math.abs(M.Gpartial(1, 4000) / Math.sqrt(2 * 4000 / Math.PI) - 1) < 0.01, 'G_1(n) ~ sqrt(2n/pi)');
  ok(Math.abs(M.Gpartial(2, 4000) - M.Gpartial(2, 400) - Math.log(10) / Math.PI) < 0.01, 'G_2 grows like (ln n)/pi');
  { let ret = 0; for (let s = 1; s <= 200; s++) ret += M.walk(3, 2000, s).returns > 0 ? 1 : 0; ok(Math.abs(ret / 200 - 0.34) < 0.09, `3D walks returning within 2000 steps: ${ret}/200`); }
  // 5. PageRank
  for (const a of [0.5, 0.85, 0.95]) {
    const G = M.google(a); ok(G.every((r) => Math.abs(r.reduce((s, x) => s + x, 0) - 1) < 1e-12), 'Google matrix rows sum to 1');
    const pi = M.stationary(G), w = M.vecMat(pi, G);
    near(Math.max(...w.map((x, i) => Math.abs(x - pi[i]))), 0, 1e-12);
    let mu = [0, 0, 0, 0, 1, 0], worst = 0;
    for (let n = 0; n < 30; n++) { const nx = M.vecMat(mu, G); worst = Math.max(worst, M.tv(nx, pi) / Math.max(1e-300, M.tv(mu, pi)) - a); mu = nx; }
    ok(worst < 1e-9, `distance to pi contracts by at least alpha = ${a}`);
  }
  { const G = M.google(0.85), pi = M.stationary(G), fr = M.surf(G, 200000, 11, 0); ok(fr.every((x, i) => Math.abs(x - pi[i]) < 0.006), 'ergodic averages approach PageRank'); }
};
