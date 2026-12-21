// Checks for the graph theory models (topics/graph-theory.js): Dijkstra on the page's network, Euler trails and
// Hamiltonian cycles, maximum matchings with Koenig and Hall, and the Platonic solids as planar graphs.
module.exports = (M, { ok, near }) => {
  // Dijkstra: traffic weight 1, no shortcut gives d(T) = 12 (the page's worked example)
  { const E = M.SE.map(([a, b, w, city]) => [a, b, w, city]); const R = M.dijkstra(9, E, 0); ok(R.dist[8] === 12, 'd(S,T) = 12'); ok(R.dist.every((d, i) => i === 0 || E.some(([a, b, w]) => (a === i && R.dist[b] + w === d) || (b === i && R.dist[a] + w === d))), 'Bellman equations hold'); }
  // Euler: Koenigsberg has four odd vertices and no trail; one extra bridge gives a trail; the octahedron has a circuit
  const K = M.EG[0]; ok(M.eulerTrail(4, K.E) === null && M.degrees(4, K.E).join() === '3,3,5,3', 'Koenigsberg');
  for (const [g, x] of [[0, true], [1, false], [1, true], [2, false], [3, false]]) {
    const G = M.EG[g], E = G.E.concat(x ? [G.extra] : []), n = G.P.length, odd = M.degrees(n, E).filter((d) => d % 2).length, T = M.eulerTrail(n, E);
    ok((T !== null) === (odd === 0 || odd === 2), `Euler's criterion, graph ${g}`);
    if (T) { ok(new Set(T.edges).size === E.length && T.edges.length === E.length, 'every edge once'); ok(T.edges.every((ei, k) => { const [a, b] = E[ei]; return (a === T.verts[k] && b === T.verts[k + 1]) || (b === T.verts[k] && a === T.verts[k + 1]); }), 'consecutive edges'); ok(T.closed === (odd === 0) && (T.closed ? T.verts[0] === T.verts[T.verts.length - 1] : true), 'closed iff all even'); }
  }
  // Hamilton: house, octahedron and Koenigsberg are Hamiltonian; the Petersen graph is not (and is 3-regular with 15 edges)
  for (const g of [0, 1, 2]) { const G = M.EG[g], H = M.hamiltonCycle(G.P.length, G.E); ok(H.cycle && new Set(H.cycle).size === G.P.length, `Hamiltonian ${g}`); }
  { const G = M.EG[3]; ok(M.hamiltonCycle(10, G.E).cycle === null && G.E.length === 15 && M.degrees(10, G.E).every((d) => d === 3), 'Petersen'); }
  // matchings: Koenig (max matching = min cover, and the cover covers every edge); Hall violators have |N(S)| = |S| - 1
  const sizes = M.MPRESET.map((E) => { const m = M.maxMatching(6, 6, E), cov = new Set([...m.cover.L.map((i) => 'L' + i), ...m.cover.R.map((i) => 'R' + i)]);
    ok(cov.size === m.size, 'Koenig'); ok(E.every(([l, r]) => cov.has('L' + l) || cov.has('R' + r)), 'cover covers');
    ok(m.mL.every((r, l) => r < 0 || E.some(([a, b]) => a === l && b === r)), 'matching uses edges');
    const h = M.hallViolator(6, 6, E, m); if (h) { ok(h.N.length === h.S.length - 1, 'deficiency 1'); ok(E.filter(([l]) => h.S.includes(l)).every(([, r]) => h.N.includes(r)), 'N(S) is the neighborhood'); } else ok(m.size === 6, 'perfect');
    return m.size; });
  ok(sizes.join() === '6,6,5', 'preset matching sizes');
  // brute force check of the maximum on preset 2: no 6 edges with distinct ends
  { const E = M.MPRESET[2]; let best = 0; const rec = (i, usedL, usedR, c) => { if (c > best) best = c; for (let j = i; j < E.length; j++) { const [l, r] = E[j]; if (!(usedL >> l & 1) && !(usedR >> r & 1)) rec(j + 1, usedL | 1 << l, usedR | 1 << r, c + 1); } }; rec(0, 0, 0, 0); ok(best === 5, 'brute-force maximum'); }
  // Platonic solids: V, E, F, Euler's formula, regular degrees, E <= 3V - 6, chromatic numbers 4, 2, 3, 3, 4
  const want = [[4, 6, 4, 3, 4], [8, 12, 6, 3, 2], [6, 12, 8, 4, 3], [20, 30, 12, 3, 3], [12, 30, 20, 5, 4]];
  M.SOLIDS.forEach((s, i) => {
    const [V, E, F, d, chi] = want[i], n = s.V.length;
    ok(n === V && s.edges.length === E && s.faces.length === F && V - E + F === 2, `V, E, F of solid ${i}`);
    ok(M.degrees(n, s.edges).every((x) => x === d) && E <= 3 * V - 6, 'regular, E <= 3V - 6');
    ok(M.chromatic(n, s.edges).k === chi, `chromatic number of solid ${i}`);
    for (let seed = 0; seed < 6; seed++) { const c = M.greedyColor(n, s.edges, M.shuffleOrder(n, seed)); ok(s.edges.every(([a, b]) => c[a] !== c[b]) && Math.max(...c) + 1 <= d + 1, 'greedy is proper and uses at most D + 1'); }
    // Tutte's drawing has no crossing edges, and its interior vertices are barycenters of their neighbors
    const Q = M.PREP[i].Q; let cross = 0;
    s.edges.forEach((e, a) => s.edges.forEach((g, b) => { if (b > a && !e.some((x) => g.includes(x)) && M.segX(Q[e[0]], Q[e[1]], Q[g[0]], Q[g[1]])) cross++; }));
    ok(cross === 0, `planar drawing of solid ${i}`);
    const outer = new Set(s.faces[0].v); for (let v = 0; v < n; v++) if (!outer.has(v)) { const nb = s.edges.filter((e) => e.includes(v)).map((e) => (e[0] === v ? e[1] : e[0])); near(Q[v][0], nb.reduce((t, w) => t + Q[w][0], 0) / nb.length, 1e-6); }
    // orientation puts face 0 on top
    const P3 = M.PREP[i].P3, top = Math.max(...P3.map((p) => p[2])); ok(s.faces[0].v.every((v) => Math.abs(P3[v][2] - top) < 1e-9), 'face 0 on top');
  });
};
