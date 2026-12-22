// Category theory. (1) Associativity and units for all 27 triples of the sample functions, and the old page's values
// g(f(1)) = 4, f(g(1)) = 3. (2) Functor counts: C(7,3) = 35 from the 3-chain to the 5-chain, sum of squares 55 for the
// fork and the cofork, and direct counts by down-sets in the divisors of 12. (3) The diagonal, the swap and the
// projection are natural for all 27 functions; sorting commutes with the C(5,3) = 10 monotone ones only and adding 1
// with 3; by the Yoneda lemma X x X = Hom(2, X) has exactly 2^2 = 4 natural endomorphisms, found here by brute force.
// (4) The computed limits and colimits satisfy the universal property: cones from T are counted by brute force and equal
// |L|^|T|, cocones equal |T|^|Q|. (5) The right adjoint of every monotone map of chains with F(0) = 0 exists, satisfies
// the adjunction, and preserves the unit, counit and triangle laws; without F(0) = 0 no map of chains is a right adjoint.
// (6) Natural transformations y(E) => G are the edges; homomorphism counts agree with traces and degree sums.
module.exports = (M, { ok, near, values }) => {
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const tuples = (n, k) => { let out = [[]]; for (let i = 0; i < k; i++) out = out.flatMap((t) => range(n).map((x) => [...t, x])); return out; };
  // 1
  near(M.chain3(0, 1, 2, 1)[2], 4); near(M.FNS[0].f(M.FNS[1].f(1)), 3); near(M.chain3(0, 1, 2, 1.5)[3], 25);
  let assoc = true; const cmp = (g, f) => (x) => g(f(x));
  for (const [a, b, c] of tuples(3, 3)) for (const x of [-2, -0.75, 0, 1.25, 2]) { const [f, g, h] = [a, b, c].map((i) => M.FNS[i].f); if (cmp(h, cmp(g, f))(x) !== cmp(cmp(h, g), f)(x) || M.chain3(a, b, c, x)[3] !== h(g(f(x)))) assoc = false; }
  ok(assoc, 'associativity');
  // paths in the graph A -> B -> C -> D: powers of the adjacency matrix
  { const n = 4, A = range(n).map((i) => range(n).map((j) => (j === i + 1 ? 1 : 0))); let P = range(n).map((i) => range(n).map((j) => (i === j ? 1 : 0))), s = 0; for (let k = 0; k < n; k++) { s += P.flat().reduce((u, v) => u + v, 0); P = P.map((r) => range(n).map((j) => r.reduce((u, v, m) => u + v * A[m][j], 0))); } near(M.freeArrows(4), s); }
  // 2
  values(M.SRC.map((S) => M.countFunctors(S, M.TGT[0])), [35, 55, 55]);
  { const Q = M.TGT[1], down = range(6).map((b) => range(6).filter((a) => Q.leq(a, b)).length), up = range(6).map((b) => range(6).filter((a) => Q.leq(b, a)).length);
    values(M.SRC.map((S) => M.countFunctors(S, Q)), [range(6).reduce((s, b) => s + down[b] * up[b], 0), up.reduce((s, x) => s + x * x, 0), down.reduce((s, x) => s + x * x, 0)]);
    let cov = true; for (const [a, b] of tuples(6, 2)) { const is = a !== b && Q.leq(a, b) && !range(6).some((c) => c !== a && c !== b && Q.leq(a, c) && Q.leq(c, b)); if (is !== Q.cov.some(([x, y]) => x === a && y === b)) cov = false; } ok(cov, 'the drawn edges are the covering relations of D(12)'); }
  ok(M.isFunctor(M.SRC[0], M.TGT[0], [0, 2, 4]) && M.isFunctor(M.SRC[0], M.TGT[0], [1, 1, 1]) && !M.isFunctor(M.SRC[0], M.TGT[0], [4, 2, 0]), 'doubling and the constant are functors, reversal is not');
  // 3
  values(range(5).map((e) => M.commuting(e)), [27, 27, 27, 10, 3]);
  { let mono = true; for (const f of M.allMaps3()) if ((M.failures(3, f).length === 0) !== (f[0] <= f[1] && f[1] <= f[2])) mono = false; ok(mono, 'sorting commutes exactly with monotone maps'); }
  { // families on the two-element set that commute with all four functions 2 -> 2
    const D2 = tuples(2, 2), idx = ([a, b]) => 2 * a + b, fs = tuples(2, 2); let n = 0;
    for (const eta of tuples(4, 4)) if (fs.every((f) => D2.every((p) => { const l = D2[eta[idx(p)]].map((x) => f[x]), r = D2[eta[idx(p.map((x) => f[x]))]]; return l[0] === r[0] && l[1] === r[1]; }))) n++;
    near(n, 4); }
  // 4
  let lim = true, colim = true;
  for (let seed = 1; seed <= 20; seed++) for (const k of [1, 2, 4, 5]) {
    const [f, g] = M.sampleMaps(k, seed), U = M.universal(k, f, g), t = 2;
    if (k === 1) { const cones = tuples(4, t).filter((u) => u.every((x) => f[x] === g[x])).length; if (cones !== M.homsWithTwo(true, U.n)) lim = false; }
    if (k === 2) { let c = 0; for (const u of tuples(4, t)) for (const w of tuples(3, t)) if (u.every((x, i) => f[x] === g[w[i]])) c++; if (c !== M.homsWithTwo(true, U.n)) lim = false; }
    if (k === 4) { const c = tuples(t, 4).filter((h) => f.every((x, s) => h[x] === h[g[s]])).length; if (c !== M.homsWithTwo(false, U.n)) colim = false; }
    if (k === 5) { let c = 0; for (const h of tuples(t, 4)) for (const l of tuples(t, 3)) if (f.every((x, s) => h[x] === l[g[s]])) c++; if (c !== M.homsWithTwo(false, U.n)) colim = false; }
  }
  ok(lim, 'maps into the equalizer and pullback are the cones, by brute force'); ok(colim, 'maps out of the coequalizer and pushout are the cocones, by brute force');
  values([0, 1, 2, 3, 4, 5].map((k) => M.universal(k, ...M.sampleMaps(k, 1)).n), [12, 2, 5, 7, 2, 4]);
  // 5
  { let good = true, laws = true, none = true, total = 0; const leqAll = (G) => G.every((u, i) => !i || G[i - 1] <= u);
    for (const F of tuples(5, 3)) { if (!(F[0] <= F[1] && F[1] <= F[2])) continue; total++;
      const G = M.rightAdjoint(F, 5);
      if (F[0] === 0) { if (!M.isAdjoint(F, G) || !leqAll(G)) good = false;
        for (let p = 0; p < 3; p++) if (p > G[F[p]] || F[G[F[p]]] !== F[p]) laws = false;
        for (let q = 0; q < 5; q++) if (F[G[q]] > q || G[F[G[q]]] !== G[q]) laws = false; }
      else if (tuples(3, 5).some((H) => M.isAdjoint(F, H))) none = false; }
    near(total, 35); ok(good, 'right adjoints exist when F(0) = 0'); ok(laws, 'unit, counit and triangle identities'); ok(none, 'no right adjoint when the bottom is not preserved'); }
  values(M.rightAdjoint(M.FP[0], 9), range(9).map((q) => Math.floor(q / 2)));
  { const F = M.FP[1], G = M.rightAdjoint(F, 9), cols = F.reduce((s, v) => s + 9 - v, 0), rows = G.reduce((s, u) => s + u + 1, 0); near(cols, rows); }
  // 6
  for (const G of M.GR) {
    const n = G.V.length, A = range(n).map((i) => range(n).map((j) => G.E.filter(([s, t]) => s === i && t === j).length)), mul = (X, Y) => X.map((r) => range(n).map((j) => r.reduce((u, v, m) => u + v * Y[m][j], 0)));
    const A2 = mul(A, A), A3 = mul(A2, A), tr = range(n).reduce((s, i) => s + A3[i][i], 0);
    values([M.homGraph(M.PROBE.V, G), M.homGraph(M.PROBE.E, G), M.homGraph(M.PROBE.P2, G), M.homGraph(M.PROBE.C3, G)], [n, G.E.length, A2.flat().reduce((u, v) => u + v, 0), tr]);
    near(M.naturalTriples(G).length, G.E.length);
  }
  { const c = (G) => [M.homGraph(M.PROBE.V, G), M.homGraph(M.PROBE.E, G), M.homGraph(M.PROBE.P2, G)].join(); ok(c(M.GR[1]) === c(M.GR[2]) && M.homGraph(M.PROBE.C3, M.GR[1]) !== M.homGraph(M.PROBE.C3, M.GR[2]), 'the 4-cycle and the triangle with a loop agree on small probes and differ on the triangle'); }
};
