// Checks for the optimal transport models (topics/optimal-transport.js): sand plans on a line, the transport linear program
// with its prices and its entropic version, and the balancing of a city among bakeries.
module.exports = (M, { ok, near }) => {
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  // ridges have mass 1; a ridge moved without change of shape costs its shift to the power p
  for (const v of [{ c: 5, w: 1.4 }, { c: 6, w: 1.2, two: 1 }]) near(M.quantile(M.target(v)).mass, 1, 1e-6);
  for (const p of [0.5, 1, 2]) { near(M.wasserstein({ c: M.SRC.c + 3, w: M.SRC.w }, p), 3 ** p, 1e-6); near(M.cost(M.planOf(0, { c: M.SRC.c + 3, w: M.SRC.w }), p), 3 ** p, 1e-6); }
  // two raised-cosine ridges: W2 squared = shift^2 + (difference of widths)^2 times the variance of the unit ridge, 1/3 - 2/pi^2
  { const v = { c: 6, w: 1 }, k = 1 / 3 - 2 / Math.PI ** 2; near(M.wasserstein(v, 2), (6 - M.SRC.c) ** 2 + (M.SRC.w - 1) ** 2 * k, 1e-4); }
  // convex cost: keeping the order wins. Equal cost per meter: a tie when everything moves right. Concave cost: leaving the shared sand wins.
  for (const c of [3.6, 4.4, 5.2]) { const v = { c, w: 1.5 }, P = [0, 1, 2].map((k) => M.planOf(k, v)), C = (p) => P.map((q) => M.cost(q, p));
    { const [a, b, d] = C(2); ok(a < b && a < d, 'order wins for the square'); } { const [a, b, d] = C(1); near(a, c - M.SRC.c, 0.02); near(d, a, 0.02); if (c > 5) near(b, a, 0.02); } { const [a, b, d] = C(0.5); ok(d < a && d < b, `leaving the shared sand wins for the square root, c = ${c}`); } }
  // against a linear program on 30 grains: the order-keeping cost is the true least cost
  { const v = { c: 5.6, w: 1.1, two: 1 }, N = 30, A = M.quantile(M.source), B = M.quantile(M.target(v)), a = Array.from({ length: N }, (_, i) => A.q((i + 0.5) / N)), b = Array.from({ length: N }, (_, i) => B.q((i + 0.5) / N)), c = a.map((x) => b.map((y) => (x - y) ** 2)), one = new Array(N).fill(1); near(M.planCost(M.solveLP(c, one, one).x, c), sum(a.map((x, i) => (x - b[i]) ** 2)), 1e-8); }
  // slices keep their mass, end on the target profile, and never cut through each other or the resting sand on the way
  for (const plan of [0, 1, 2]) for (const v of [{ c: 4.6, w: 1.4 }, { c: 7.4, w: 0.9 }, { c: 6, w: 1.2, two: 1 }]) {
    const P = M.planOf(plan, v), g = M.target(v); let worst = Infinity;
    for (let i = 0; i <= 60; i++) { const S = P.slices.map((c) => M.sliceAt(P, c, i / 60));
      S.forEach((s, k) => near(sum(s.h.map((h, j) => h * (s.x[j + 1] - s.x[j]))), P.moved / M.NS, 1e-3 * P.moved + (v.two ? 0.02 : 0)));
      const up = 2.4, box = S.map((s) => ({ a: s.x[0], b: s.x[M.NC], lo: Math.min(...s.b) * up + s.z, hi: Math.max(...s.h.map((h, j) => h + s.b[j])) * up + s.z }));
      if (plan === 0) for (let k = 0; k + 1 < S.length; k++) worst = Math.min(worst, S[k + 1].x[0] - S[k].x[M.NC] + 1e-6);
      else { ok(S.filter((s) => s.z > 0.02).length <= 1, 'one slice in the air at a time'); const f = S.findIndex((s) => s.z > 0.02 && s.s > 1e-6 && s.s < 1 - 1e-6); if (f >= 0) box.forEach((q, l) => { if (l !== f) worst = Math.min(worst, Math.max(Math.max(box[f].a, q.a) - Math.min(box[f].b, q.b), box[f].lo - q.hi)); }); } }
    ok(worst > (plan ? -0.05 : -1e-6), `slices keep clear (plan ${plan}): ${worst}`);
    if (!v.two) M.planOf(plan, v).slices.forEach((c) => { const s = M.sliceAt(P, c, 1); s.h.forEach((h, j) => { const x = (s.x[j] + s.x[j + 1]) / 2; near(h + s.b[j], g(x), 0.05); }); });
  }

  // the program: marginals, optimality by the prices, and agreement with brute force over all assignments
  { const c = M.costs(M.FAC, M.SHOP), R = M.solveLP(c, M.SUP, M.DEM); M.SUP.forEach((s, i) => near(sum(R.x[i]), s, 1e-9)); M.DEM.forEach((d, j) => near(sum(R.x.map((r) => r[j])), d, 1e-9));
    c.forEach((r, i) => r.forEach((z, j) => { ok(z - R.u[i] - R.v[j] > -1e-9, 'prices never beat a road'); if (R.x[i][j] > 1e-9) near(z - R.u[i] - R.v[j], 0, 1e-9); near(R.x[i][j], Math.round(R.x[i][j]), 1e-9); }));
    near(sum(M.SUP.map((s, i) => s * R.u[i])) + sum(M.DEM.map((d, j) => d * R.v[j])), M.planCost(R.x, c), 1e-9); ok(R.x.flat().filter((z) => z > 1e-9).length <= 8, 'at most m + n - 1 routes');
    // entropy: marginals hold, cost rises with eps from the optimum to the independent plan
    let last = M.planCost(R.x, c) - 1e-9; for (const e of [0.1, 0.3, 1, 3, 10]) { const S = M.sinkhorn(c, M.SUP, M.DEM, e), z = M.planCost(S.x, c); M.SUP.forEach((s, i) => near(sum(S.x[i]), s, 1e-5)); M.DEM.forEach((d, j) => near(sum(S.x.map((r) => r[j])), d, 1e-6)); ok(z >= last, 'cost rises with eps'); last = z; }
    near(M.planCost(M.sinkhorn(c, M.SUP, M.DEM, 1e4).x, c), M.planCost(M.independent(M.SUP, M.DEM), c), 0.05); near(M.planCost(M.sinkhorn(c, M.SUP, M.DEM, 0.05, 20000).x, c), M.planCost(R.x, c), 0.15); }
  { const r = M.rng(5), perm = (a) => (a.length < 2 ? [a] : a.flatMap((x, i) => perm([...a.slice(0, i), ...a.slice(i + 1)]).map((q) => [x, ...q]))); for (let t = 0; t < 6; t++) { const c = Array.from({ length: 5 }, () => Array.from({ length: 5 }, () => 10 * r())), one = [1, 1, 1, 1, 1]; near(M.planCost(M.solveLP(c, one, one).x, c), Math.min(...perm([0, 1, 2, 3, 4]).map((q) => sum(q.map((j, i) => c[i][j])))), 1e-9); } }

  // the city: shares meet the capacities, the prices prove that the cost is least, round 0 is the nearest bakery
  for (const sq of [0, 1]) for (const f of [0.1, 0.25, 0.5]) { const B = M.balance(M.BAK, M.caps(f), sq, 14), h = B.hist.at(-1); ok(h.off < 0.004, `balanced to ${h.off}`); near(M.dual(B, 14), h.tot, 0.01 * h.tot); ok(h.tot >= B.hist[0].tot - 1e-12, 'fair shares cost more walking'); for (let i = 0; i < 1936; i += 37) { const d = B.C.map((c) => c[i]); near(d[B.hist[0].own[i]], Math.min(...d), 1e-12); } }
  // with squared distance the border between two bakeries is a straight line across the line that joins them
  { const B = M.balance([[2, 5], [8, 5]], [0.3, 0.7], 1, 20), h = B.hist.at(-1); let a = 0, b = 10; h.own.forEach((o, i) => { const x = M.blockAt(i)[0]; if (o === 0) a = Math.max(a, x); else b = Math.min(b, x); }); ok(a < b, 'straight border'); near((a + b) / 2, 5 + (h.w[1] - h.w[0]) / 12, 0.25); }
};
