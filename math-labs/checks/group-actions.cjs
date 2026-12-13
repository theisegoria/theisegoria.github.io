// Group actions and the Sylow theorems: the cube's rotation group has 24 elements of the five known kinds (1, 6, 3, 8, 6)
// and closes under multiplication; its five subgroups have orders 12, 8, 6, 4, 3; orbit-stabilizer |H| = |Hx| |H_x| holds
// for every subgroup, object type and object, every coset-table column is a coset sending x to its header; T splits the
// vertices into the two inscribed tetrahedra. Burnside's count equals brute-force listing for necklaces, bracelets and
// die colorings, and matches the closed forms and published values (OEIS A000031, A000029, A047729: 1, 10, 57, 240).
// Class equations of S4, A4, Q8, SL(2,3), C7 x| C3 and D_n; Sylow counts n_p for all twelve groups against the known
// values, with n_p = 1 mod p and n_p | m; p-groups have a non-trivial centre; conjugation is transitive on Syl_p.
module.exports = (M, { ok, near, values }) => {
  const key = (m) => m.flat().join(',');
  ok(M.ROT.length === 24 && new Set(M.ROT.map(key)).size === 24, 'the cube has 24 rotations');
  ok(M.ROT.every((a) => M.ROT.some((b) => key(b) === key(M.mul3(a, a)))) && M.ROT.every((a) => M.ROT.every((b) => M.ROT.some((c) => key(c) === key(M.mul3(a, b))))), 'O is closed under multiplication');
  const kinds = {}; M.ROT.forEach((m) => { const k = M.rotKind(m); kinds[k] = (kinds[k] || 0) + 1; });
  values([kinds.e, kinds.f90, kinds.f180, kinds.v120, kinds.e180], [1, 6, 3, 8, 6]);
  values(M.SUBH.map((H) => H.length), [24, 12, 8, 6, 4, 3]);
  values([M.FACES.length, M.EDGES.length, M.VERTS.length], [6, 12, 8]);
  // the die: opposite faces add to 7
  M.FACES.forEach((f, i) => { const j = M.objIndex(M.FACES, f.map((x) => -x)); ok(i + j + 2 === 7, 'opposite faces of a die add to 7'); });
  // orbit-stabilizer everywhere, and the coset table
  for (const H of M.SUBH) for (let t = 0; t < 3; t++) M.OBJS[t].forEach((x, xi) => {
    const tab = M.cosetTable(H, M.OBJS[t], xi);
    ok(tab.orbit.length * tab.stab.length === H.length, 'orbit-stabilizer');
    ok(tab.columns.every((c) => c.els.every((g) => M.objIndex(M.OBJS[t], M.app3(g, x)) === c.y)), 'each column sends x to its header');
    ok(new Set(tab.columns.flatMap((c) => c.els.map(key))).size === H.length, 'the columns partition H');
  });
  values([0, 1, 2].map((t) => M.cosetTable(M.SUBH[0], M.OBJS[t], 0).stab.length), [4, 2, 3]);
  values(M.orbitsOf(M.SUBH[1], M.VERTS).map((o) => o.length), [4, 4]);
  values(M.orbitsOf(M.SUBH[2], M.FACES).map((o) => o.length).sort((a, b) => a - b), [2, 4]);
  values(M.orbitsOf(M.SUBH[5], M.EDGES).map((o) => o.length), [3, 3, 3, 3]);
  // Burnside against brute force and closed forms
  for (const [mode, n, k] of [[0, 6, 2], [1, 6, 2], [0, 8, 2], [1, 8, 3], [0, 7, 3], [1, 12, 2], [0, 5, 4], [2, 6, 2], [2, 6, 3], [2, 6, 4]]) {
    const B = M.burnside(mode, n, k), reps = M.listOrbits(B.G, n, k, 1e6);
    ok(Number.isInteger(B.N) && reps.length === B.N, `Burnside equals listing for mode ${mode}, n ${n}, k ${k}`);
    near(reps.reduce((s, r) => s + r.size, 0), k ** n, 1e-9);
    near(B.N, mode === 0 ? M.necklaceCount(n, k) : mode === 1 ? M.braceletCount(n, k) : M.dieCount(k), 1e-9);
  }
  // OEIS A000031 (binary necklaces), A000029 (binary bracelets), A047729 (die face colorings)
  values([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => M.burnside(0, n, 2).N), [2, 3, 4, 6, 8, 14, 20, 36, 60, 108, 188, 352]);
  values([3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => M.burnside(1, n, 2).N), [4, 6, 8, 13, 18, 30, 46, 78, 126, 224]);
  values([1, 2, 3, 4].map((k) => M.burnside(2, 6, k).N), [1, 10, 57, 240]);
  // class equations
  const ce = (gi) => M.analyse(gi).classes.map((c) => c.length);
  values(ce(10), [1, 3, 6, 6, 8]); values(ce(4), [1, 3, 4, 4]); values(ce(2), [1, 1, 2, 2, 2]); values(ce(11), [1, 1, 4, 4, 4, 4, 6]);
  values(ce(9), [1, 3, 3, 7, 7]); values(ce(3), [1, 2, 2, 5]); values(ce(5), [1, 1, 2, 2, 3, 3]); values(ce(7), [1, 1, 2, 2, 2, 4, 4]);
  values(M.GROUPS.map((_, gi) => M.analyse(gi).n), [6, 8, 8, 10, 12, 12, 12, 16, 20, 21, 24, 24]);
  ok(M.analyse(6).ord.filter((o) => o === 4).length === 6 && M.analyse(2).ord.filter((o) => o === 2).length === 1, 'Dic3 has six elements of order 4, Q8 one involution');
  // Sylow counts: n_p for each group and prime
  const NP = { 0: [3, 1], 1: [1], 2: [1], 3: [5, 1], 4: [1, 4], 5: [3, 1], 6: [3, 1], 7: [1], 8: [5, 1], 9: [7, 1], 10: [3, 4], 11: [1, 4] };
  for (const gi of Object.keys(NP).map(Number)) {
    const A = M.analyse(gi);
    values(A.primes.map((p) => M.sylow(A, p).np), NP[gi]);
    for (const p of A.primes) {
      const S = M.sylow(A, p);
      ok(S.np % p === 1 && S.m % S.np === 0 && S.subs.every((P) => P.length === S.size), 'Sylow III and |P| = p^a');
      // every element of p-power order lies in some Sylow p-subgroup
      ok(A.ord.every((o, i) => { let k = o; while (k % p === 0) k /= p; return k !== 1 || S.subs.some((P) => P.includes(i)); }), 'p-elements lie in Sylow subgroups');
      // transitivity: the orbit of P_1 under conjugation is all of Syl_p
      const reach = new Set(); for (let g = 0; g < A.n; g++) reach.add(S.act(g)[0]); ok(reach.size === S.np, 'conjugation is transitive');
    }
    if (A.primes.length === 1) ok(A.center > 1, 'a p-group has a non-trivial centre');
  }
};
