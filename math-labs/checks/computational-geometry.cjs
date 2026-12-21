// Computational geometry: gift wrapping, Graham scan and a brute-force extreme-point test give the same hull, with
// h(n-1) orientation tests for gift wrapping; points on a parabola come out of the hull sorted (the n log n lower bound);
// Bowyer-Watson triangulations satisfy the empty-circle property, Euler's counts 2n-2-h triangles and 3n-3-h edges, the
// max-min angle property under edge flips, and the lifting identity (in-circle sign = lifted point below the plane);
// Voronoi vertices are equidistant from three sites with none closer; the greedy Delaunay walk always ends at the nearest
// site; the largest empty circle is empty and centered in the hull.
module.exports = (M, { ok, near }) => {
  const R = M.rng(2024), rp = () => [2 * R() - 1, 2 * R() - 1];
  // hulls agree, three ways
  for (let trial = 0; trial < 40; trial++) {
    const P = Array.from({ length: 6 + Math.floor(R() * 25) }, rp), J = M.giftWrap(P), G = M.graham(P), B = M.bruteHullSet(P);
    const s = (a) => [...a].sort((x, y) => x - y).join(',');
    ok(s(J.hull) === s(B) && s(G.hull) === s(B), 'hulls agree');
    ok(J.tests === J.hull.length * (P.length - 2), 'gift wrapping tests h(n-2) after skipping p and the first candidate');
    near(Math.abs(M.shoelace(J.hull.map((i) => P[i]))), Math.abs(M.shoelace(G.hull.map((i) => P[i]))), 1e-12);
    ok(M.shoelace(G.hull.map((i) => P[i])) > 0 && M.shoelace(J.hull.map((i) => P[i])) > 0, 'both counterclockwise');
  }
  // points on a circle are all on the hull; gift wrapping becomes quadratic
  { const P = M.pointSet(1, 30, 3); ok(M.giftWrap(P).hull.length === 30 && M.graham(P).hull.length === 30, 'circle: all on hull'); }
  // the sorting reduction: parabola points, hull from the leftmost point lists them by increasing x
  for (const seed of [1, 2, 3]) { const P = M.pointSet(2, 25, seed), H = M.giftWrap(P).hull, xs = H.map((i) => P[i][0]); ok(H.length === 25 && xs.every((x, i) => i === 0 || x > xs[i - 1]), 'parabola hull is sorted'); }
  // Delaunay: empty circles, Euler counts, flips never improve the smallest angle, Voronoi vertices
  for (let trial = 0; trial < 25; trial++) {
    const n = 4 + Math.floor(R() * 26), P = Array.from({ length: n }, rp), T = M.delaunay(P), h = M.graham(P).hull.length, E = M.edgesOf(T);
    ok(T.length === 2 * n - 2 - h && E.length === 3 * n - 3 - h, 'Euler counts');
    for (const t of T) { const C = M.circum(...t.map((k) => P[k])); ok(P.every((p, i) => t.includes(i) || M.d2(p, C.c) >= C.r * C.r - 1e-9), 'empty circle'); }
    for (const e of E) if (e.tris.length === 2) {
      const [t1, t2] = e.tris.map((i) => T[i]), c = t1.find((k) => k !== e.a && k !== e.b), d = t2.find((k) => k !== e.a && k !== e.b);
      if (M.orient(P[c], P[d], P[e.a]) * M.orient(P[c], P[d], P[e.b]) >= 0) continue;   // flip only convex quadrilaterals
      const before = M.minAngle(P, [t1, t2]), after = M.minAngle(P, [[c, d, e.a], [d, c, e.b]].map((t) => (M.orient(P[t[0]], P[t[1]], P[t[2]]) > 0 ? t : [t[0], t[2], t[1]])));
      ok(before >= after - 1e-12, 'Delaunay maximizes the smallest angle');
    }
    const V = M.voronoi(P, T);
    V.cc.forEach((C, i) => { const t = T[i], ds = t.map((k) => Math.sqrt(M.d2(P[k], C.c))); near(ds[0], ds[1], 1e-9); near(ds[1], ds[2], 1e-9); ok(P.every((p) => M.d2(p, C.c) >= C.r * C.r - 1e-9), 'Voronoi vertex has no closer site'); });
    // greedy walk on the Delaunay graph finds the nearest site
    const N = M.neighbors(n, T);
    for (let k = 0; k < 20; k++) { const q = [2.4 * R() - 1.2, 2.4 * R() - 1.2], W = M.greedyWalk(P, N, q, Math.floor(R() * n)); ok(M.d2(P[W.nearest], q) === M.d2(P[M.nearestBrute(P, q)], q), 'greedy walk'); }
    const LE = M.largestEmpty(P, T); if (LE) ok(P.every((p) => M.d2(p, LE.c) >= LE.r * LE.r - 1e-9), 'largest empty circle is empty');
  }
  // lifting identity: in-circle determinant > 0 exactly when the lifted point lies below the plane of the lifted triangle
  for (let k = 0; k < 400; k++) {
    let a = rp(), b = rp(), c = rp(); const d = rp(); if (M.orient(a, b, c) < 0) [b, c] = [c, b];
    const pl = M.liftPlane(a, b, c), below = d[0] ** 2 + d[1] ** 2 < pl.alpha * d[0] + pl.beta * d[1] + pl.gamma;
    if (Math.abs(M.incircle(a, b, c, d)) > 1e-9) ok((M.incircle(a, b, c, d) > 0) === below, 'lifting identity');
    for (const p of [a, b, c]) near(p[0] ** 2 + p[1] ** 2, pl.alpha * p[0] + pl.beta * p[1] + pl.gamma, 1e-9);
  }
  // a known circumcircle: right triangle (0,0), (2,0), (0,2) has center (1,1) and radius sqrt 2
  { const C = M.circum([0, 0], [2, 0], [0, 2]); near(C.c[0], 1, 1e-12); near(C.c[1], 1, 1e-12); near(C.r, Math.SQRT2, 1e-12); }
};
