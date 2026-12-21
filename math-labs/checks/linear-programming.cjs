// Linear programming: the simplex method reaches the vertex optimum (checked against brute-force vertex enumeration)
// and its final tableau carries an optimal dual (b.y = c.x*, A^T y >= c, y >= 0); Dantzig's rule takes 2^n - 1 pivots on
// the Klee-Minty cube; the polytope obeys Euler's formula V - E + F = 2; the workshop LP satisfies strong duality,
// complementary slackness and the shadow-price derivative; Edmonds-Karp's max flow equals the minimum over all cuts,
// and on bipartite networks equals n minus Hall's deficiency (Konig-Ore).
module.exports = (M, { ok, near }) => {
  const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
  // simplex against vertex enumeration, many objectives, both rules
  for (const k of [0, 1]) {
    const P = M.POLY[k], poly = M.polytope(P.A, P.b);
    ok(poly.V.length - poly.edges.length + poly.faces.length === 2, `Euler formula ${k}`);
    const objs = k === 1 ? [P.c, [1, 1, 1], [0, 0, 1]] : [[3, 2, 4], [1, 1, 1], [-1, 2, 0.5], [0.3, -2, 1], [2.5, 0.1, 0.1]];
    for (const c of objs) for (const rule of [0, 1]) {
      const R = M.simplex(P.A, P.b, c, rule), best = Math.max(...poly.V.map((x) => dot(c, x)));
      near(R.value, best, 1e-9 * (1 + Math.abs(best)));
      near(dot(P.b, R.y), R.value, 1e-9 * (1 + Math.abs(best)));
      ok(R.y.every((q) => q >= -1e-12), 'dual feasible y >= 0');
      ok([0, 1, 2].every((j) => P.A.reduce((s, row, i) => s + row[j] * R.y[i], 0) >= c[j] - 1e-9), 'dual feasible A^T y >= c');
      for (let i = 1; i < R.obj.length; i++) ok(R.obj[i] >= R.obj[i - 1] - 1e-12, 'objective never decreases');
    }
  }
  near(M.simplex(M.POLY[0].A, M.POLY[0].b, [3, 2, 4], 0).value, 26, 1e-12);
  // Klee-Minty: Dantzig's rule visits every vertex
  for (let n = 2; n <= 7; n++) { const K = M.kleeMinty(n), R = M.simplex(K.A, K.b, K.c, 0); ok(R.pivots === 2 ** n - 1, `KM pivots ${n}`); near(R.value, 5 ** n, 1e-9); }
  // workshop: strong duality, complementary slackness, shadow price as a derivative
  for (const [b1, b2, c1] of [[18, 10, 4], [18, 24, 4], [30, 6, 7], [9, 20, 1.5], [24, 12, 2.5]]) {
    const R = M.primalDual(b1, b2, c1);
    near(R.primal, R.dual, 1e-9);
    ok(R.slack.every((s) => s >= -1e-9) && R.surplus.every((s) => s >= -1e-9), 'both feasible');
    near(R.slack[0] * R.y[0] + R.slack[1] * R.y[1], 0, 1e-9); near(R.surplus[0] * R.x[0] + R.surplus[1] * R.x[1], 0, 1e-9);
    const h = 1e-3; near((M.primalDual(b1 + h, b2, c1).primal - R.primal) / h, R.y[0], 1e-6);
  }
  near(M.primalDual(18, 10, 4).y[0], 1.25, 1e-12); near(M.primalDual(18, 10, 4).y[1], 0.25, 1e-12);
  // max-flow min-cut against brute force over all 2^5 cuts
  for (let cap = 1; cap <= 14; cap++) {
    const N = M.network(0, cap), F = M.maxflow(7, N.edges, N.s, N.t);
    let minCut = Infinity;
    for (let mask = 0; mask < 32; mask++) { const S = [true, ...[0, 1, 2, 3, 4].map((i) => !!(mask & (1 << i))), false]; minCut = Math.min(minCut, N.edges.filter((e) => S[e[0]] && !S[e[1]]).reduce((a, e) => a + e[2], 0)); }
    ok(F.value === minCut && F.cutCap === minCut, `max flow = min cut at cap ${cap}`);
    // conservation at inner nodes
    for (let v = 1; v < 6; v++) near(N.edges.reduce((a, e, i) => a + (e[1] === v ? F.flow[i] : 0) - (e[0] === v ? F.flow[i] : 0), 0), 0, 1e-12);
  }
  ok(M.maxflow(7, M.network(0, 9).edges, 0, 6).value === 17, 'pipes 17');
  for (const k of [1, 2]) { const N = M.network(k), F = M.maxflow(12, N.edges, 0, 11); ok(F.value === 5 - M.hallDeficiency(N.adjW).deficiency, `Konig-Ore ${k}`); }
};
