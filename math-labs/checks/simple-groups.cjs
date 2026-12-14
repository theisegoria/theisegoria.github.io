// Simple groups and composition series. (1) The rotation group of the icosahedron has 60 elements, and its classes found by
// actual conjugation have sizes 1, 12, 12, 15, 20 and agree with the trace classes; the action on the five frames of
// perpendicular edge axes is an injective homomorphism onto the 60 even permutations of 5 points (A5), and of the unions
// of classes containing the identity only those of size 1 and 60 have order dividing 60. Permutation A5 has the same class
// sizes. (2) Subgroup counts 6, 8, 10, 6, 30 for Z/12, Z/30, D4, Q8, S4; composition series 3, 6, 7, 3, 3, all with the same
// multiset of factors (Jordan-Holder) whose product is |G|. (3) Derived series orders S3 6,3,1; D4 8,2,1; Q8 8,2,1;
// A4 12,4,1; S4 24,12,4,1; A5 60; S5 120,60; every quotient abelian; in these groups the commutators fill G'.
module.exports = (M, { ok, near, values }) => {
  // 1. the icosahedral group
  const G = M.ICO_G;
  ok(G.length === 60, 'the icosahedron has 60 rotations');
  const keyOf = new Map(G.map((g, i) => [M.mkey(g), i]));
  const inv = (g) => [0, 1, 2].map((i) => [0, 1, 2].map((j) => g[j][i]));
  let closed = true; for (const a of G) for (const b of G) if (!keyOf.has(M.mkey(M.mmul(a, b)))) closed = false;
  ok(closed, 'the rotations are closed under composition');
  const seen = new Set(), sizes = []; let traceAgree = true;
  G.forEach((g, i) => {
    if (seen.has(i)) return;
    const cl = new Set(); for (const h of G) cl.add(keyOf.get(M.mkey(M.mmul(M.mmul(h, g), inv(h)))));
    const t = M.classOfTrace(M.trace(g)); for (const j of cl) { seen.add(j); if (M.classOfTrace(M.trace(G[j])) !== t) traceAgree = false; }
    sizes.push(cl.size);
  });
  values(sizes.sort((a, b) => a - b), [1, 12, 12, 15, 20]);
  ok(traceAgree, 'conjugacy classes are the trace classes');
  const perms = G.map((g) => M.framePerm(g)), pk = new Set(perms.map((p) => p.join(',')));
  ok(pk.size === 60 && perms.every((p) => M.isEven(p)), 'the action on the five frames is injective with even image: A5');
  let hom = true; for (let i = 0; i < 60; i += 7) for (let j = 0; j < 60; j += 3) { const ab = M.framePerm(M.mmul(G[i], G[j])); if (ab.join(',') !== M.mul(perms[i], perms[j]).join(',')) hom = false; }
  ok(hom, 'g -> permutation of frames is a homomorphism');
  const div = []; for (let m = 0; m < 16; m++) { const u = M.unionSize(m); if (60 % u === 0) div.push(u); }
  values(div.sort((a, b) => a - b), [1, 60]);
  // the element chooser: every (axis, power) lands in the class its trace says
  let elOK = true; for (let ax = 0; ax < 62; ax++) for (let pw = 1; pw <= 4; pw++) { const E = M.element(ax, pw); if (M.classOfTrace(M.trace(E.M)) !== E.cl || !keyOf.has(M.mkey(E.M))) elOK = false; }
  ok(elOK, 'every chosen rotation is in the group and in its class');
  const A5 = M.group('A5');
  values(M.classes(A5).map((c) => c.length).sort((a, b) => a - b), [1, 12, 12, 15, 20]);
  values(M.classes(M.group('S5')).map((c) => c.length).sort((a, b) => a - b), [1, 10, 15, 20, 20, 24, 30]);

  // 2. subgroup lattices and composition series
  const want = { Z12: [6, 3], Z30: [8, 6], D4: [10, 7], Q8: [6, 3], S4: [30, 3] };
  M.CS_KEYS.forEach((k, gi) => {
    const d = M.csData(gi), fs = d.series.map((ch) => M.factorsOf(d.subs, ch).slice().sort((a, b) => a - b).join(','));
    ok(d.subs.length === want[k][0] && d.series.length === want[k][1], `${k}: ${d.subs.length} subgroups, ${d.series.length} composition series`);
    ok(new Set(fs).size === 1 && d.series.every((ch) => M.factorsOf(d.subs, ch).reduce((a, b) => a * b, 1) === d.G.n), `${k}: Jordan-Holder, same factors in every series`);
    ok(d.subs.every((S) => d.G.n % S.length === 0), `${k}: Lagrange`);
  });
  const fS4 = M.csData(4).series.map((ch) => M.factorsOf(M.csData(4).subs, ch).join(','));
  ok(fS4.every((f) => f === '2,2,3,2'), 'S4: factors 2, 2, 3, 2 in that order in every series');
  // normality is not transitive in D4
  { const d = M.csData(2), G4 = d.G; const refl = d.subs.find((S) => S.length === 2 && !d.normal[d.subs.indexOf(S)]);
    const K = d.subs.find((S) => S.length === 4 && M.isSubset(refl, S));
    ok(refl && K && M.isNormalIn(G4, refl, K) && M.isNormalIn(G4, K, M.range(8)) && !M.isNormalIn(G4, refl, M.range(8)), 'D4: normal in normal is not normal'); }

  // 3. derived series
  const orders = M.DS_KEYS.map((k, gi) => M.dsData(gi).terms.map((S) => S.length));
  values(orders.flat(), [6, 3, 1, 8, 2, 1, 8, 2, 1, 12, 4, 1, 24, 12, 4, 1, 60, 120, 60]);
  ok(M.DS_KEYS.map((k, gi) => M.dsData(gi).solvable).join(',') === 'true,true,true,true,true,false,false', 'S3, D4, Q8, A4, S4 solvable; A5, S5 not');
  let abel = true, fill = true;
  M.DS_KEYS.forEach((k, gi) => {
    const d = M.dsData(gi), Gr = d.G;
    d.terms.forEach((S, t) => {
      const next = t + 1 < d.terms.length ? d.terms[t + 1] : S, nx = new Set(next);
      for (const a of S) for (const b of S) if (!nx.has(M.comm(Gr, a, b))) abel = false;
      if (M.commSet(Gr, S).size !== next.length) fill = false;
    });
  });
  ok(abel, 'every quotient of the derived series is abelian');
  ok(fill, 'in these groups the set of commutators of each term is the next term');
  near(M.trace(M.rotM([0, 0, 1], (2 * Math.PI) / 5)), M.PHI, 1e-12);
};
