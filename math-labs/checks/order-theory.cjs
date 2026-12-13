// Order and lattices. (1) Meets and joins in D(n) are gcd and lcm. The searches for a pentagon N5 and a diamond M3 agree,
// on every divisor lattice up to 360 and on M3, N5, the partition lattice of a 4-set and the subspace lattice of F_2^3, with
// brute-force tests of the distributive and modular laws (Dedekind's and Birkhoff's theorems). The Mobius function
// mu(1, n) of D(n) is the classical Mobius function, and the published values mu = 2, 1, -6, -8 hold for M3, N5,
// Pi_4 = (-1)^3 3! and the subspaces of F_2^3 = (-1)^3 2^3. Sizes (Bell number 15, Gaussian binomials 1 + 7 + 7 + 1) and
// maximal chains (multinomials for D(n), 4! 3! / 2^3 = 18 for Pi_4, 7 * 3 = 21 complete flags in F_2^3). Birkhoff's
// representation: in D(n) the map to sets of join-irreducibles is injective and sends meet and join to intersection and
// union. (2) Mobius inversion on the Boolean lattice agrees with direct counting for every N <= 300 and every S, and gives
// N phi(30)/30 at multiples of 30. (3) Dilworth and Mirsky on random point sets and on permutations (height = longest
// increasing subsequence, width = longest decreasing subsequence), and n <= w h.
module.exports = (M, { ok, near, values }) => {
  // 1. divisor lattices: meet and join
  for (const n of [12, 36, 60, 72, 90, 210, 360]) {
    const Lt = M.divisorLattice(n); let good = Lt.isLattice;
    for (let i = 0; i < Lt.n; i++) for (let j = 0; j < Lt.n; j++) { const a = Lt.vals[i], b = Lt.vals[j]; if (Lt.vals[Lt.meet[i][j]] !== M.gcd(a, b) || Lt.vals[Lt.join[i][j]] !== M.lcm(a, b)) good = false; }
    ok(good, `meet = gcd and join = lcm in D(${n})`);
  }
  // Dedekind and Birkhoff against brute force
  let agree = true, allDist = true;
  for (let n = 2; n <= 360; n++) {
    const Lt = M.divisorLattice(n), c = M.classify(Lt), dB = M.isDistributiveBrute(Lt), mB = M.isModularBrute(Lt);
    if ((c === 0) !== dB || (c <= 1) !== mB) agree = false;
    if (!dB) allDist = false;
  }
  ok(agree && allDist, 'every divisor lattice up to 360 is distributive, and the N5/M3 search agrees with brute force');
  const cls = [M.M3, M.N5, M.PART, M.SUB].map((Lt) => [M.classify(Lt), M.isDistributiveBrute(Lt), M.isModularBrute(Lt)]);
  ok(JSON.stringify(cls) === JSON.stringify([[1, false, true], [2, false, false], [2, false, false], [1, false, true]]), 'M3 and subspaces of F_2^3 are modular but not distributive; N5 and Pi_4 are not modular');
  ok(M.findM3(M.PART) !== null && M.findN5(M.SUB) === null, 'Pi_4 contains a diamond as well; the subspace lattice contains no pentagon');
  // Mobius function
  let muOK = true; for (let n = 1; n <= 240; n++) { const Lt = M.divisorLattice(n); if (M.mobius(Lt, 0, Lt.n - 1) !== M.mobiusN(n)) muOK = false; }
  ok(muOK, 'mu(1, n) in D(n) is the classical Mobius function for n <= 240');
  values([M.M3, M.N5, M.PART, M.SUB].map((Lt) => M.mobius(Lt, Lt.bottom, Lt.top)), [2, 1, -6, -8]);
  { const Lt = M.divisorLattice(360); let s = 0, okk = true; for (let i = 0; i < Lt.n; i++) for (let j = 0; j < Lt.n; j++) { if (!Lt.leq[i][j]) continue; s = 0; for (let k = 0; k < Lt.n; k++) if (Lt.leq[i][k] && Lt.leq[k][j]) s += M.mobius(Lt, i, k); if (s !== (i === j ? 1 : 0)) okk = false; } ok(okk, 'sum of mu over every interval of D(360) is the Kronecker delta'); }
  // sizes, ranks and maximal chains
  values([M.PART.n, M.SUB.n], [15, 16]);
  const rankCounts = (Lt) => { const c = []; Lt.rank.forEach((r) => { c[r] = (c[r] || 0) + 1; }); return c; };
  values(rankCounts(M.PART), [1, 6, 7, 1]); values(rankCounts(M.SUB), [1, 7, 7, 1]);
  values([M.countMaximalChains(M.PART), M.countMaximalChains(M.SUB), M.countMaximalChains(M.M3), M.countMaximalChains(M.N5)], [18, 21, 3, 2]);
  const fact = (k) => (k <= 1 ? 1 : k * fact(k - 1));
  for (const n of [12, 60, 72, 210, 360]) { const f = M.factor(n), want = fact(f.reduce((s, x) => s + x[1], 0)) / f.reduce((s, x) => s * fact(x[1]), 1); near(M.countMaximalChains(M.divisorLattice(n)), want, 1e-9); }
  // Birkhoff's representation for D(n)
  for (const n of [60, 72, 360]) {
    const Lt = M.divisorLattice(n), J = M.joinIrreducibles(Lt), rep = (x) => J.filter((j) => Lt.leq[j][x]);
    const key = (S) => S.join(','), keys = new Set(Array.from({ length: Lt.n }, (_, x) => key(rep(x))));
    let hom = true;
    for (let x = 0; x < Lt.n; x++) for (let y = 0; y < Lt.n; y++) {
      const a = rep(x), b = rep(y);
      if (key(rep(Lt.meet[x][y])) !== key(a.filter((j) => b.includes(j)))) hom = false;
      if (key(rep(Lt.join[x][y])) !== key([...new Set([...a, ...b])].sort((p, q) => p - q))) hom = false;
    }
    ok(J.length === M.bigOmega(n) && J.every((j) => M.factor(Lt.vals[j]).length === 1) && keys.size === Lt.n && hom, `Birkhoff: D(${n}) is the lattice of down-sets of its ${J.length} prime powers`);
  }

  // 2. Mobius inversion on the Boolean lattice: inclusion and exclusion
  let incl = true;
  for (const n of [3, 4]) for (let N = 1; N <= 300; N += n === 3 ? 1 : 7) for (let S = 0; S < 1 << n; S++) if (M.exactly(N, S, n) !== M.exactlyBrute(N, S, n)) incl = false;
  ok(incl, 'Mobius inversion over the Boolean lattice equals direct counting');
  values([30, 60, 210, 300].map((N) => M.exactly(N, 0, 3)), [8, 16, 56, 80]);
  near(M.exactly(210, 0, 4), 48, 1e-9); // phi(210)
  { let d = true; for (let S = 0; S < 16; S++) for (let T = 0; T < 16; T++) { if ((S & T) !== S) continue; let s = 0; for (let U = 0; U < 16; U++) if ((S & U) === S && (U & T) === U) s += M.muBool(S, U); if (s !== (S === T ? 1 : 0)) d = false; } ok(d, 'the Boolean Mobius function inverts zeta'); }
  for (const n of [3, 4]) { const P = Array.from({ length: 1 << n }, (_, S) => M.vpos(S, n).map((x) => x.toFixed(4)).join()); ok(new Set(P).size === 1 << n, `the ${n}-cube drawing puts every subset at its own point`); ok(M.cubeEdges(n).length === n * 2 ** (n - 1), 'edges of the n-cube'); }

  // 3. Dilworth and Mirsky
  let dil = true, mir = true, prod = true;
  for (let seed = 1; seed <= 40; seed++) for (const shape of [0, 1, 2, 3]) for (const n of [5, 11, 18, 24]) {
    const P = M.makePoints(n, shape, seed), po = M.posetOf(P);
    const cov = po.chains.flat().sort((a, b) => a - b);
    if (po.chains.length !== po.width || po.antichain.length !== po.width || !M.isAntichain(po, po.antichain) || !po.chains.every((c) => M.isChain(po, c)) || cov.length !== n || cov.some((x, i) => x !== i)) dil = false;
    for (let k = 1; k <= po.height; k++) if (!M.isAntichain(po, P.map((_, i) => i).filter((i) => po.level[i] === k))) mir = false;
    if (po.longest.length !== po.height || !M.isChain(po, po.longest)) mir = false;
    if (n > po.width * po.height) prod = false;
    if (shape === 3) { const s = P.map((p) => p[1]); if (M.lis(s) !== po.height || M.lis(s.map((x) => -x)) !== po.width) dil = false; }
  }
  ok(dil, 'Dilworth: a chain cover and an antichain of the same size w, on 640 point sets; for permutations w is the longest decreasing run');
  ok(mir, 'Mirsky: the levels are antichains and the longest chain has one element in each');
  ok(prod, 'n <= w h on every sample');
  // the animation: gluing the first k matching edges always leaves n - k chains
  let glue = true;
  for (let seed = 1; seed <= 20; seed++) { const po = M.posetOf(M.makePoints(16, seed % 4, seed)); for (let k = 0; k <= po.matchEdges.length; k++) { const C = M.partialChains(po, k); if (C.length !== 16 - k || !C.every((c) => M.isChain(po, c))) glue = false; } }
  ok(glue, 'each glued link merges two chains into one chain');
  // a brute-force check of width and height on small sets
  let small = true;
  for (let seed = 1; seed <= 30; seed++) {
    const P = M.makePoints(8, 0, seed), po = M.posetOf(P); let bw = 0, bh = 0;
    for (let mask = 1; mask < 256; mask++) { const S = []; for (let i = 0; i < 8; i++) if (mask & (1 << i)) S.push(i); if (M.isAntichain(po, S)) bw = Math.max(bw, S.length); if (M.isChain(po, S)) bh = Math.max(bh, S.length); }
    if (bw !== po.width || bh !== po.height) small = false;
  }
  ok(small, 'width and height agree with exhaustive search over all subsets of 8 points');
};
