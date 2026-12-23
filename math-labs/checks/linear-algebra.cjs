// Linear algebra: coordinates, signed volume and eigenvalues, powers of a symmetric matrix, least squares, singular values,
// rank and nullity, similarity, and the Cayley-Hamilton theorem, each against an independent computation.
module.exports = (M, { ok, near }) => {
  const vec = (a, b, t = 1e-10) => a.forEach((x, i) => near(x, b[i], t));
  const I = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  // small deterministic pseudo-random matrices, given by columns
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 4 - 2, rm = () => [0, 1, 2].map(() => [rnd(), rnd(), rnd()]);

  // 1. coordinates: B [v]_B = v for the page's basis (1, 0), (0.5, 1) and v = (1, 1)
  vec(M.apply(M.inv2([1, 0.5, 0, 1]), [1, 1]), [0.5, 1]);
  vec(M.apply(M.inv2([2, 0, 0, 1]), [1, 1]), [0.5, 1]);
  vec(M.mul2([1, 0.5, 0, 1], M.inv2([1, 0.5, 0, 1])), [1, 0, 0, 1]);

  // 2. determinant: product rule, column swap, triangular matrices, and the eigen-directions
  for (let i = 0; i < 6; i++) { const A = rm(), B = rm(); near(M.det3(M.mulM(A, B)), M.det3(A) * M.det3(B), 1e-9); near(M.det3([A[1], A[0], A[2]]), -M.det3(A), 1e-12); M.mulM(A, M.inv3(A)).forEach((c, j) => vec(c, I[j], 1e-8)); }
  const page = { a: 1.5, d: 0.7, c: 0.4, p: -0.5, q: 0.4, k: 1.2 }, A0 = M.detCols(page);
  near(M.det3(A0), 1.26, 1e-12); near(M.det3(M.detCols({ ...page, c: -2, p: 1.5, q: -1.5 })), 1.26, 1e-12);
  vec(M.mulV(A0, [0.6, 0.8, 1]), [0.72, 0.96, 1.2]);
  M.detCols(page, 0).forEach((c, j) => vec(c, I[j]));
  for (const v of [page, { a: 2, d: -1, c: 0.7, p: 1.1, q: -0.4, k: 0.5 }, { a: 1, d: 1, c: 0, p: 0.5, q: 0.2, k: 2 }]) {
    const C = M.detCols(v), E = M.eigenTri(C); let n = 0, prod = 1;
    E.forEach((e) => { prod *= e.l ** e.alg; e.basis.forEach((u) => { n++; vec(M.mulV(C, u), u.map((x) => e.l * x), 1e-9); near(Math.hypot(...u), 1, 1e-12); }); });
    ok(n === 3, 'three independent eigen-directions'); near(prod, M.det3(C), 1e-9);
  }
  ok(M.eigenTri(M.detCols({ a: 1, d: 1, c: 0.7, p: 0.4, q: 0.3, k: 1 })).flatMap((e) => e.basis).length === 1, 'the unit shear has a single eigen-direction');

  // 3. symmetric 2 x 2: eigenvectors, and A^n v by components against repeated multiplication
  { const q = Math.PI / 6, S = M.symMat(1.2, 0.5, q), u = [Math.cos(q), Math.sin(q)], w = [-Math.sin(q), Math.cos(q)];
    near(S[1], S[2], 1e-12); vec(M.apply(S, u), u.map((x) => 1.2 * x)); vec(M.apply(S, w), w.map((x) => 0.5 * x));
    let p = [-0.35, 1]; const c1 = p[0] * u[0] + p[1] * u[1], c2 = p[0] * w[0] + p[1] * w[1]; near(c1, 0.197, 5e-4); near(c2, 1.041, 5e-4);
    for (let i = 1; i <= 8; i++) { p = M.apply(S, p); vec(p, [1.2 ** i * c1 * u[0] + 0.5 ** i * c2 * w[0], 1.2 ** i * c1 * u[1] + 0.5 ** i * c2 * w[1]], 1e-10); }
    near(1.2 ** 3 * c1, 0.340, 5e-4); near(0.5 ** 3 * c2, 0.130, 5e-4); near(1.2 ** 8 * c1, 0.847, 5e-4); near(0.5 ** 8 * c2, 0.004, 5e-4); }

  // 4. least squares: the worked example, the normal equation, and no nearby line does better
  { const F = M.lsq([0.6, 2.4, 1.8]); near(F.x0, 1, 1e-12); near(F.x1, 0.6, 1e-12); vec(F.p, [1, 1.6, 2.2]); vec(F.e, [-0.4, 0.8, -0.4]); near(F.e2, 0.96, 1e-12); vec(F.atb, [4.8, 6]); }
  for (const b of [[0.6, 2.4, 1.8], [3, 0, 2.2], [1, 1.5, 2]]) {
    const F = M.lsq(b), cost = (x0, x1) => b.reduce((s, y, t) => s + (y - x0 - x1 * t) ** 2, 0);
    near(F.e[0] + F.e[1] + F.e[2], 0, 1e-12); near(F.e[1] + 2 * F.e[2], 0, 1e-12);
    ok([[1e-2, 0], [-1e-2, 0], [0, 1e-2], [0, -1e-2], [1e-2, -1e-2]].every(([h, k]) => cost(F.x0 + h, F.x1 + k) > F.e2), 'the fit is a minimum');
  }
  near(M.lsq([1, 1.5, 2]).e2, 0, 1e-24);

  // 5. singular values: the largest and smallest stretch over the unit circle, the determinant, and the page's matrix
  { const S = M.svdMat(2, 0.5, 0.7, 0.35), r = Array.from({ length: 3601 }, (_, i) => Math.hypot(...M.apply(S, [Math.cos(i * Math.PI / 3600), Math.sin(i * Math.PI / 3600)])));
    near(Math.max(...r), 2, 1e-5); near(Math.min(...r), 0.5, 1e-5); near(M.det2(S), 1, 1e-12);
    const A1 = M.svdMat(2, 0, 0.7, 0.35), D = S.map((x, i) => x - A1[i]), d = Array.from({ length: 3601 }, (_, i) => Math.hypot(...M.apply(D, [Math.cos(i * Math.PI / 3600), Math.sin(i * Math.PI / 3600)]))); near(Math.max(...d), 0.5, 1e-5); near(M.det2(A1), 0, 1e-12); }
  { const G = M.mul2([3, 4, 0, 5], [3, 0, 4, 5]); vec(G, [25, 20, 20, 25]); vec(M.apply(G, [1, 1]), [45, 45]); vec(M.apply(G, [1, -1]), [5, -5]); }

  // 6. rank and nullity: every setting adds to 3, kernel vectors are killed, sliding along the kernel keeps the image
  for (const dep of [0, 1]) for (const al of [-1.5, 0, 0.6]) for (const be of [-0.5, 0, 1.2]) for (const de of [0, 0.4, 1]) {
    const C = M.rankMatrix(dep, al, be, de), r = M.rank3(C), K = M.kernel(C);
    ok(r + K.length === 3, 'rank + nullity = 3'); ok(r === (dep ? (de ? 2 : 1) : de ? 3 : 2), 'the rank the controls promise');
    K.forEach((k) => { vec(M.mulV(C, k), [0, 0, 0], 1e-9); const x = [0.75, 0.35, 0.6]; vec(M.mulV(C, x.map((t, i) => t + 0.7 * k[i])), M.mulV(C, x), 1e-9); });
    ok((Math.abs(M.det3(C)) < 1e-9) === (r < 3), 'the determinant vanishes exactly when the rank drops');
  }
  vec(M.mulV(M.rankMatrix(0, 0.6, -0.5, 0), [0.6, -0.5, -1]), [0, 0, 0], 1e-12);
  vec(M.mulV(M.rankMatrix(1, 0.6, -0.5, 0), [0.6, -1, 0]), [0, 0, 0], 1e-12); vec(M.mulV(M.rankMatrix(1, 0.6, -0.5, 0), [-0.5, 0, -1]), [0, 0, 0], 1e-12);
  ok(M.kernel([[1, 0], [0, 1], [2, 3], [4, 5]]).length === 2, 'a 2 x 4 matrix of rank 2 has nullity 2');

  // 7. similarity: trace and determinant are invariant, an eigenbasis makes the matrix diagonal, powers go through
  M.MAPS.forEach(({ M: A, eig }) => {
    const P = [1.4, -0.4, 0.3, 1.2], B = M.inBasis(A, P); near(B[0] + B[3], A[0] + A[3], 1e-12); near(M.det2(B), M.det2(A), 1e-12);
    vec(M.mul2(B, B), M.inBasis(M.mul2(A, A), P), 1e-10);
    eig.forEach(([l, e]) => vec(M.apply(A, e), e.map((x) => l * x), 1e-12));
    if (eig.length === 2) vec(M.inBasis(A, [eig[0][1][0], eig[1][1][0], eig[0][1][1], eig[1][1][1]]), [eig[0][0], 0, 0, eig[1][0]], 1e-12);
    const disc = (A[0] + A[3]) ** 2 - 4 * M.det2(A); ok(eig.length === (disc < -1e-12 ? 0 : disc < 1e-12 ? 1 : 2), 'as many real eigen-directions as the discriminant allows');
  });
  vec(M.apply(M.inv2([1, -1, 1, 1]), M.apply(M.MAPS[0].M, [1, 0])), [1, -0.25], 1e-12);

  // 8. Cayley-Hamilton: p(A) = 0, the characteristic polynomial, the inverse formula, and the adjugate identity of the proof
  const lin = (terms) => [0, 1, 2].map((j) => [0, 1, 2].map((i) => terms.reduce((s, [k, X]) => s + k * X[j][i], 0)));
  for (const A of [M.chMatrix(0, 1.2, -0.8, 0.5), M.chMatrix(1, 0.4, 1.1, -0.9), M.chMatrix(2, 1.1, 0, -0.6), rm(), rm()]) {
    const { t, s, d } = M.charPoly(A), A2 = M.mulM(A, A), A3 = M.mulM(A2, A);
    lin([[1, A3], [-t, A2], [s, A], [-d, I]]).forEach((c) => vec(c, [0, 0, 0], 1e-9));
    lin([[1, A2], [-t, A], [s, I]]).forEach((c, j) => vec(c, M.adj3(A)[j], 1e-9));
    for (const x of [-1.3, 0.2, 2]) { const X = lin([[x, I], [-1, A]]); near(M.det3(X), x ** 3 - t * x * x + s * x - d, 1e-9); M.mulM(X, M.adj3(X)).forEach((c, j) => vec(c, I[j].map((y) => y * M.det3(X)), 1e-8)); }
  }
  { const p = M.charPoly(M.chMatrix(0, 1.2, -0.8, 0.5)); near(p.t, 0.9, 1e-12); near(p.s, -0.76, 1e-12); near(p.d, -0.48, 1e-12); }
  { const p = M.charPoly(M.chMatrix(1, 0.4, 1.1, -0.9)); near(p.t, -0.1, 1e-12); near(p.d, -0.9 * (0.16 + 1.21), 1e-12); }
  ok(M.kernel(lin([[1, M.chMatrix(2, 1.1, 0, -0.6)], [-1.1, I]]), 1e-7).length === 1, 'the double eigenvalue has a single eigenvector');
  { const A = [2, 1, 1, 1], A2 = M.mul2(A, A); vec(A2, [5, 3, 3, 2]); vec(M.mul2(A2, A), A.map((x, i) => 8 * x - 3 * [1, 0, 0, 1][i])); vec(M.inv2(A), [1, -1, -1, 2], 1e-12); }
};
