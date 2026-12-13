// Modules over a PID. (1) Smith normal form over Z: the published example [[2,4,4],[-6,6,12],[10,-4,-16]] -> diag(2,6,12);
// for the presets and 300 seeded random integer matrices of shapes 3x3, 2x3, 3x2 and 2x2, U A V = D with U, V unimodular, D
// diagonal, nonnegative, d_1 | d_2 | ..., and d_k = Delta_k / Delta_{k-1} computed independently from all k x k minors; every
// recorded step keeps U A V = M and leaves the determinantal divisors unchanged. Z/6+Z/10+Z/15 = Z/30+Z/30 (order 900),
// Z/3+Z/4+Z/5 = Z/60 (Chinese remainder theorem), and the number of abelian groups of order 8, 72 and 360 is 3, 6 and 6
// (products of partition numbers; 16 gives 4 with three generators), counted from the Smith forms of all diagonal presentations. (2) For every 2x2 lattice
// with entries in [-3, 3], the half-open fundamental parallelogram holds |det A| integer points, one in each class, and the
// order of a class agrees with the least n with n x in the lattice, found by brute force. (3) Q[x]-modules: the
// characteristic polynomial (Faddeev-LeVerrier) is the product of the invariant factors and agrees with a cofactor
// determinant; m(A) = 0 while (m/p)(A) != 0 for each prime factor p; dim ker d(A) = sum_i deg gcd(d, d_i) for every divisor d;
// the rational canonical form has the same kernel dimensions; ann(v) kills v, divides m and has degree dim Q[x] v; and a
// vector with deg ann(v) = 3 exists exactly when there is a single invariant factor.
module.exports = (M, { ok, near, values }) => {
  let seed = 12345; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));

  // 1. Smith normal form
  values(M.snf([[2, 4, 4], [-6, 6, 12], [10, -4, -16]]).d, [2, 6, 12]);
  const checkSnf = (A) => {
    const s = M.snf(A), m = A.length, n = A[0].length, r = Math.min(m, n);
    ok(Math.abs(M.det(s.U)) === 1 && Math.abs(M.det(s.V)) === 1, 'U and V are unimodular');
    const P = M.mul(M.mul(s.U, A), s.V);
    ok(P.every((row, i) => row.every((x, j) => x === s.D[i][j] && (i === j || x === 0))), 'U A V is the diagonal D');
    ok(s.d.every((x, i) => x >= 0 && (i === 0 || (s.d[i - 1] === 0 ? x === 0 : x % s.d[i - 1] === 0))), 'd_1 | d_2 | ... and all d_i >= 0');
    const Dl = M.detDivisors(A);
    for (let k = 0; k < r; k++) { const prev = k ? Dl[k - 1] : 1; ok(prev === 0 ? s.d[k] === 0 : s.d[k] === Dl[k] / prev, `d_${k + 1} = Delta_${k + 1}/Delta_${k}`); }
    return s;
  };
  M.PRE1.forEach(checkSnf);
  for (let t = 0; t < 300; t++) {
    const m = ri(2, 3), n = ri(2, 3), A = Array.from({ length: m }, () => Array.from({ length: n }, () => ri(-9, 9)));
    if (t % 7 === 0) A[m - 1] = A[0].map((x) => 2 * x); // force some singular cases
    checkSnf(A);
  }
  M.SNF1.forEach((run, i) => {
    const D0 = M.detDivisors(M.PRE1[i]);
    for (const s of run.steps) {
      const P = M.mul(M.mul(s.U, M.PRE1[i]), s.V);
      ok(P.every((row, a) => row.every((x, b) => x === s.M[a][b])), 'every step keeps U A V = M');
      values(M.detDivisors(s.M), Array.from(D0));
    }
    ok(run.steps.length - 1 <= 18, 'the presets fit the step slider');
  });
  values(M.snf([[6, 0, 0], [0, 10, 0], [0, 0, 15]]).d, [1, 30, 30]);
  ok(M.groupOrder([[6, 0, 0], [0, 10, 0], [0, 0, 15]]) === 900, 'Z/6+Z/10+Z/15 has order 900');
  values(M.quotient([[3, 0, 0], [0, 4, 0], [0, 0, 5]]).tors, [60]);
  values(M.quotient([[1, 2, 3], [4, 5, 6], [7, 8, 9]]).tors, [3]); ok(M.quotient([[1, 2, 3], [4, 5, 6], [7, 8, 9]]).rank === 1, 'the 1..9 matrix leaves one free Z');
  // number of abelian groups of order n from all diagonal presentations
  const nGroups = (N) => { const seen = new Set(); for (let a = 1; a <= N; a++) if (N % a === 0) for (let b = 1; b <= N / a; b++) if ((N / a) % b === 0) seen.add(M.quotient([[a, 0, 0], [0, b, 0], [0, 0, N / a / b]]).tors.join(',')); return seen.size; };
  values([8, 16, 72, 360, 30].map(nGroups), [3, 4, 6, 6, 1]); // 16: partitions of 4 into at most 3 parts, since only 3 generators

  // 2. lattices in Z^2
  let lat = 0;
  for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) for (let c = -3; c <= 3; c++) for (let d = -3; d <= 3; d++) {
    const A = M.latMat(a, b, c, d), dt = M.det(A); if (!dt) continue; lat++;
    const pts = M.halfOpenPoints(A), info = M.latInfo(A);
    ok(pts.length === Math.abs(dt) && info.d1 * info.d2 === Math.abs(dt), `fundamental domain of ${a},${b},${c},${d} holds |det| points`);
    ok(new Set(pts.map((p) => M.classOf(info, p).join(','))).size === pts.length, 'its points lie in distinct classes');
    const x = [ri(-6, 6), ri(-4, 4)], k0 = M.classOf(info, x).join(',');
    ok(M.classOf(info, [x[0] + a, x[1] + c]).join(',') === k0 && M.classOf(info, [x[0] - 2 * b, x[1] - 2 * d]).join(',') === k0, 'classes are invariant under the lattice');
    let n = 1; while (!M.inLattice(A, [n * x[0], n * x[1]])) n++;
    ok(M.orderOf(info, x) === n, `the order of ${x} mod the lattice is the least n with n x in it`);
  }
  ok(lat > 1500, 'all non-degenerate small lattices were tested');
  { const info = M.latInfo(M.latMat(2, 0, 0, 0)); ok(M.orderOf(info, [0, 1]) === Infinity && M.orderOf(info, [1, 0]) === 2, 'degenerate lattice: Z/2 + Z'); }

  // 3. Q[x]-modules
  const cofactorCharPoly = (A) => {
    // det(xI - A) for 3x3 by expansion with polynomial entries
    const E = A.map((r, i) => r.map((x, j) => (i === j ? [-x, 1] : [-x])));
    const m2 = (p, q, r, s) => { const a = M.pMul(p, s), b = M.pMul(q, r), n = Math.max(a.length, b.length); return Array.from({ length: n }, (_, k) => (a[k] || 0) - (b[k] || 0)); };
    const add = (p, q, sg) => { const n = Math.max(p.length, q.length); return Array.from({ length: n }, (_, k) => (p[k] || 0) + sg * (q[k] || 0)); };
    let s = [0];
    for (let j = 0; j < 3; j++) { const c = [0, 1, 2].filter((k) => k !== j); s = add(s, M.pMul(E[0][j], m2(E[1][c[0]], E[1][c[1]], E[2][c[0]], E[2][c[1]])), j % 2 ? -1 : 1); }
    while (s.length > 1 && !s[s.length - 1]) s.pop(); return s;
  };
  values(M.charPoly([[0, 0, -5], [1, 0, 2], [0, 1, 0]]), [5, -2, 0, 1]);
  for (const P of M.PRE3) {
    const chi = M.charPoly(P.A), prod = P.inv.reduce((acc, e) => M.pMul(acc, M.polyOf(P, e)), [1]);
    ok(M.pEq(chi, prod), 'the characteristic polynomial is the product of the invariant factors');
    ok(M.pEq(chi, cofactorCharPoly(P.A)), 'Faddeev-LeVerrier agrees with the cofactor expansion');
    const top = M.minExp(P), m = M.polyOf(P, top), zero = (B) => B.every((r) => r.every((x) => x === 0));
    ok(zero(M.pEvalMat(m, P.A)), 'm(A) = 0');
    top.forEach((k, i) => { if (!k) return; const e = top.slice(); e[i]--; ok(!zero(M.pEvalMat(M.polyOf(P, e), P.A)), 'no proper divisor of m kills A'); });
    ok(P.inv.every((e, i) => i === 0 || e.every((k, j) => k >= P.inv[i - 1][j])), 'invariant factors divide each other');
    const R = M.rationalForm(P);
    ok(M.pEq(M.charPoly(R), chi), 'the rational canonical form has the same characteristic polynomial');
    for (const dv of M.divisors(P)) {
      ok(M.kerDim(P, dv.p) === M.kerDimPredicted(P, dv.e), 'dim ker d(A) = sum deg gcd(d, d_i)');
      ok(M.kerDim({ ...P, A: R }, dv.p) === M.kerDim(P, dv.p), 'A and its rational canonical form have the same kernels dimensions');
    }
    let maxDeg = 0;
    for (let t = 0; t < 120; t++) {
      const v = [ri(-3, 3), ri(-3, 3), ri(-3, 3)], an = M.annVec(P, v);
      ok(an && M.mulVec(M.pEvalMat(an.p, P.A), v).every((x) => x === 0), 'ann(v) kills v');
      ok(M.pDeg(an.p) === M.krylovDim(P.A, v), 'deg ann(v) = dim Q[x] v');
      ok(an.e.every((k, i) => k <= top[i]), 'ann(v) divides m');
      maxDeg = Math.max(maxDeg, M.pDeg(an.p));
    }
    ok((maxDeg === 3) === (P.inv.length === 1), 'a generating vector exists exactly when there is one invariant factor');
    ok(maxDeg === M.pDeg(m), 'some vector has annihilator m');
  }
};
