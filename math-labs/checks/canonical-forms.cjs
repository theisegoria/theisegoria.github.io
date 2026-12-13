// Canonical forms: the partition enumerator gives p(n) = 1, 2, 3, 5, 7, 11, 15 for n = 1..7 (the number of nilpotent
// similarity classes); exact ranks recover every nilpotent Jordan type of size <= 6, also after conjugating by an integer
// unimodular matrix; the six presets have the stated types. Faddeev-LeVerrier (independent of the Jordan data) gives chi
// for J, R and the conjugated matrices; Cayley-Hamilton chi(A) = 0 and m(A) = 0, while m/(t - lambda) (A) != 0 for every
// eigenvalue (minimality); the invariant factors divide one another, multiply to chi and end in m; a companion matrix
// has its polynomial as chi and is cyclic (dim span{I, C, ...} = degree); J and R have the same ranks of (A - lambda I)^k.
// The chain on R^3: N^3 = 0, dim ker N^k = 1, 2, 3 for one block; A^m c agrees with the matrix power; heights.
module.exports = (M, { ok, near, values }) => {
  const key = (A) => A.map((r) => r.join(',')).join(';');
  const same = (A, B) => A.length === B.length && A.every((r, i) => r.every((x, j) => Math.abs(x - B[i][j]) < 1e-9));
  values([1, 2, 3, 4, 5, 6, 7].map((n) => M.partitions(n).length), [1, 2, 3, 5, 7, 11, 15]);
  // a unimodular integer matrix and its inverse: products of elementary shears
  function unimod(n, seed) {
    let P = M.eye(n), Q = M.eye(n), s = seed;
    for (let t = 0; n > 1 && t < 3 * n; t++) {
      s = (s * 1103515245 + 12345) % 2147483648; const i = s % n; s = (s * 1103515245 + 12345) % 2147483648; let j = s % n; if (j === i) j = (i + 1) % n;
      const a = (s >> 8) % 3 === 0 ? -1 : 1, E = M.eye(n), F = M.eye(n); E[i][j] = a; F[i][j] = -a;
      P = M.mmul(P, E); Q = M.mmul(F, Q);
    }
    return [P, Q];
  }
  let types = 0;
  for (let n = 1; n <= 6; n++) for (const part of M.partitions(n)) {
    const J = M.jordanMatrix([{ lam: 0, blocks: part }]);
    ok(same(M.blocksFromRanks(M.rankSeq(J, 0)).map((x) => [x]), part.map((x) => [x])), `ranks recover the type ${part}`);
    values(M.rankSeq(J, 0), [...M.ranksFromBlocks(part, n)]);
    const [P, Q] = unimod(n, 17 * n + part.length), A = M.mmul(M.mmul(P, M.jordanMatrix([{ lam: 2, blocks: part }])), Q);
    ok(same(M.mmul(P, Q), M.eye(n)), 'P Q = I');
    values(M.blocksFromRanks(M.rankSeq(A, 2)), [...part]);
    values(M.charPolyFL(A), [...M.fromFactors([[2, n]])]);
    types++;
  }
  ok(types === 1 + 2 + 3 + 5 + 7 + 11, 'every nilpotent type up to size 6 was checked');
  // the presets
  const want = [[[1, [3, 2, 1]]], [[1, [2, 2, 2]]], [[0, [6]]], [[1, [2, 1]], [2, [3]]], [[2, [4, 1, 1]]], [[0, [1, 1]], [1, [1, 1, 1]], [2, [1]]]];
  M.PRESETS.forEach((A, i) => {
    const jt = M.jordanType(A);
    values(jt.map((e) => e.lam), want[i].map((w) => w[0]));
    jt.forEach((e, k) => values(e.blocks, want[i][k][1]));
    ok(A.every((r, a) => r.every((x, b) => b >= a || x === 0)), 'presets are upper triangular');
  });
  // Cayley-Hamilton, minimality, invariant factors, companion matrices, for every lab setting
  let cases = 0;
  for (let la = 0; la < 4; la++) for (let pa = 0; pa < M.PARTS_A.length; pa++) for (const lb of [0, 3]) for (let pb = 0; pb < M.PARTS_B.length; pb++) {
    const jd = M.labData({ la, pa, lb, pb }), n = jd.reduce((s, e) => s + e.blocks.reduce((a, b) => a + b, 0), 0);
    const J = M.jordanMatrix(jd), R = M.rcf(jd), chi = M.fromFactors(M.charFactors(jd)), m = M.fromFactors(M.minFactors(jd));
    values(M.charPolyFL(J), [...chi]); values(M.charPolyFL(R), [...chi]);
    ok(M.isZero(M.polyAt(chi, J)) && M.isZero(M.polyAt(chi, R)), 'Cayley-Hamilton');
    ok(M.isZero(M.polyAt(m, J)) && M.isZero(M.polyAt(m, R)), 'm(A) = 0');
    for (const e of jd) {
      const q = M.fromFactors(M.minFactors(jd).map(([l, x]) => [l, l === e.lam ? x - 1 : x]));
      ok(!M.isZero(M.polyAt(q, J)) && !M.isZero(M.polyAt(q, R)), 'a proper divisor of m does not kill A');
      values(M.rankSeq(J, e.lam), [...M.rankSeq(R, e.lam)]);
    }
    const inv = M.invariantFactors(jd).map(M.fromFactors);
    values(inv.reduce((a, b) => M.pmul(a, b), [1]), [...chi]); values(inv.at(-1), [...m]);
    for (let i = 0; i + 1 < inv.length; i++) ok(M.invariantFactors(jd)[i].every(([l, e]) => M.invariantFactors(jd)[i + 1].some(([l2, e2]) => l2 === l && e2 >= e)), 'd_i divides d_{i+1}');
    values([M.krylovDims(J)[n], M.krylovDims(R)[n]], [m.length - 1, m.length - 1]);
    cases++;
  }
  ok(cases === 4 * 11 * 2 * 7, 'all settings of the third experiment');
  for (const p of [[6, -5, 1], [-2, 0, 0, 1], [1, 4, 6, 4, 1], [0, 3, -1, -2, 0, 1]]) {
    const C = M.companion(p);
    values(M.charPolyFL(C), p); ok(M.isZero(M.polyAt(p, C)), 'p(C(p)) = 0');
    values([M.krylovDims(C)[C.length]], [C.length]);
  }
  // the chain on R^3
  values([0, 1, 2, 3].map((k) => 3 - M.rank(M.mpow(M.nilChain(0), k))), [0, 1, 2, 3]);
  values([0, 1, 2, 3].map((k) => 3 - M.rank(M.mpow(M.nilChain(1), k))), [0, 2, 3, 3]);
  ok(M.isZero(M.mpow(M.nilChain(0), 3)) && !M.isZero(M.mpow(M.nilChain(0), 2)), 'one block of size 3: N^3 = 0, N^2 != 0');
  values([M.height(0, [1, 0, 0]), M.height(0, [0.5, -1, 0]), M.height(0, [0, 0, 2]), M.height(1, [0, 0, 2]), M.height(1, [0, 1, 0]), M.height(2, [1, 1, 1])], [1, 2, 3, 1, 2, 1]);
  for (const [blk, lam, c, m] of [[0, 1.3, [0.4, -1, 2], 5], [1, -0.7, [1, 2, -1], 4], [0, 0.5, [0, 0, 1], 6]]) {
    const A = M.madd(M.eye(3).map((r) => r.map((x) => x * lam)), M.nilChain(blk)), P = M.mpow(A, m);
    const want2 = P.map((r) => r[0] * c[0] + r[1] * c[1] + r[2] * c[2]);
    M.powA(blk, lam, c, m).forEach((x, i) => near(x, want2[i], 1e-9));
  }
  // (J_3(lambda)^m)_{13} = C(m, 2) lambda^{m-2}
  near(M.mpow(M.jblock(2, 3), 6)[0][2], 15 * 2 ** 4, 1e-9);
  const p = M.toSpace([0.3, -1.2, 0.8]), back = M.toChain(p); [0.3, -1.2, 0.8].forEach((x, i) => near(back[i], x, 1e-12));
  ok(key(M.rcf([{ lam: 1, blocks: [2, 1] }])) === key([[1, 0, 0], [0, 0, -1], [0, 1, 2]]), 'R for J_2(1) + J_1(1) is C(t-1) + C((t-1)^2)');
};
