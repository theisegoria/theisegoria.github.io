// Checks for the functional-analysis models (topics/functional-analysis.js): p-norm ordering and limits,
// equicontinuity and the diagonal argument, Riesz-Markov recovery of distribution functions, compactness in l^2.
module.exports = (M, { ok, near }) => {
  // p-norms: the worked example, monotone decrease in p, and the limit p -> infinity
  near(M.pn3([3, -4, 0], 1), 7, 1e-12); near(M.pn3([3, -4, 0], 2), 5, 1e-12); near(M.pn3([3, -4, 0], 4), 337 ** 0.25, 1e-12); near(M.inf3([3, -4, 0]), 4, 1e-12);
  ok([0.5, 1, 1.5, 2, 3, 5, 8].every((p, i, a) => i === 0 || M.pn3([0.3, -1.3, 0.7], p) <= M.pn3([0.3, -1.3, 0.7], a[i - 1]) + 1e-12), 'p-norm decreases in p');
  near(M.pn3([0.3, -1.3, 0.7], 400), 1.3, 5e-3);
  // the Lipschitz family is bounded by 1 with slopes at most L, so omega(delta) <= L delta
  { const F = M.family(0, 3), h = M.XG[1]; ok(F.every((f) => f.every((y, i) => Math.abs(y) <= 1 && (i === 0 || Math.abs(y - f[i - 1]) <= 3 * h + 1e-12))), 'bounded, 3-Lipschitz');
    ok(M.modulus(F, 0.1) <= 0.3 + 1e-9, 'omega(0.1) <= 0.3');
    const s1 = M.spread(F, M.diagonal(F, 1)), s6 = M.spread(F, M.diagonal(F, 6)); ok(s6 < 0.5 * s1, `diagonal survivors close up: ${s1} -> ${s6}`);
    const sel = M.diagonal(F, 3); ok(sel.length === 50 && sel.every((j, i) => i === 0 || j > sel[i - 1]), 'three halvings keep 50 in index order'); }
  // powers and fast sines are not equicontinuous, and their survivors stay apart
  { const P = M.family(1, 0); ok(M.modulus(P, 0.02) > 1.9, 'steps: omega(0.02) near 2'); ok(M.spread(P, M.diagonal(P, 6)) > 1, 'step survivors stay apart'); ok(M.spread(P, M.diagonal(P, 2)) > 1, 'step survivors stay apart early'); }
  { const Sn = M.family(2, 0); ok(M.modulus(Sn, 0.05) > 1.9, 'sin: omega near 2'); }
  // ||x^n - x^2n|| = 1/4 exactly, the worked example
  { for (const n of [5, 40, 150]) near(Math.max(...M.XG.map((x) => x ** n - x ** (2 * n))), 0.25, 2e-3); }
  // Cantor function values and self-similarity, and the dyadic points
  near(M.cantorF(1 / 3), 0.5, 1e-12); near(M.cantorF(2 / 3), 0.5, 1e-12); near(M.cantorF(0.25), 1 / 3, 1e-9); near(M.cantorF(2 / 9), 0.25, 1e-12); near(M.cantorF(7 / 9), 0.75, 1e-12);
  for (const x of [0.1, 0.27, 0.31]) near(M.cantorF(x / 3), M.cantorF(x) / 2, 1e-9);
  near(M.XG[M.DYAD[0]], 0.5, 1e-12); near(M.XG[M.DYAD[2]], 0.75, 1e-12);
  // Riesz-Markov: l(1) = mu([0,1]) = 1, l(phi_{t,e}) lies between F(t) and F(t+e) and tends to F(t)
  for (const Ms of M.MEAS) near(Ms.ell(() => 1), 1, 1e-9);
  near(M.MEAS[1].ell((x) => x), 0.5, 1e-9); near(M.MEAS[1].ell((x) => x * x), 0.3, 1e-9); near(M.MEAS[2].ell((x) => x), 0.5, 1e-9);
  for (const [mi, t] of [[1, 0.5], [2, 0.4], [3, 0.3], [0, 0.6], [3, 0.7]]) { const Ms = M.MEAS[mi], e = 0.1, val = Ms.ell(M.ramp(t, e)); ok(Ms.F(t) - 1e-6 <= val && val <= Ms.F(t + e) + 1e-6, `ramp value between F(t) and F(t+e), measure ${mi}`); near(Ms.ell(M.ramp(t, 1e-4)), Ms.F(t), 2e-3); }
  near(M.MEAS[1].ell(M.ramp(0.5, 1e-6)), 0.5, 6e-4); near(M.MEAS[1].F(0.6), 0.648, 1e-12);
  // l^2: orthonormal basis vectors are sqrt 2 apart; Hilbert cube tails are below 1/N; the diagonal subsequence is close
  near(M.dist(M.ebasis(3), M.ebasis(7)), Math.SQRT2, 1e-12); near(M.l2(M.ebasis(12)), 1, 1e-12);
  near(M.cubeTail(10), Math.PI ** 2 / 6 - [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].reduce((s, n) => s + 1 / (n * n), 0), 1e-9); near(M.cubeTail(0), Math.PI ** 2 / 6, 1e-9);
  ok([1, 2, 5, 10, 20].every((N) => M.cubeTail(N) < 1 / N), 'tail below 1/N');
  ok(M.HSEQ.every((x) => x.every((y, n) => Math.abs(y) <= 1 / (n + 1))), 'sequence lies in the Hilbert cube');
  { let sp = 0; for (const a of M.HSEL) for (const b of M.HSEL) sp = Math.max(sp, M.dist(M.HSEQ[a], M.HSEQ[b])); let typ = 0; for (let j = 1; j < 40; j++) typ += M.dist(M.HSEQ[j], M.HSEQ[j - 1]) / 39; ok(sp < 0.6 * typ, `diagonal subsequence is tight: ${sp} vs typical ${typ}`); }
};
