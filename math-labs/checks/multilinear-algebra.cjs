// Multilinear algebra: the components of u ^ v are the signed areas of the three coordinate shadows (shoelace), they are
// antisymmetric and bilinear, star(u ^ v) = u x v, and |u ^ v|^2 = |u|^2|v|^2 - (u.v)^2 (Lagrange). u ^ v ^ w = det, and
// the Laplace terms b12 w3 - b13 w2 + b23 w1 add up to it. Pluecker coordinates satisfy the Pluecker relation
// p12 p34 - p13 p24 + p14 p23 = 0 in R^4, and the Cauchy-Binet formula |v1 ^ ... ^ vk|^2 = det(Gram). Lambda^k A is the k-th
// compound matrix: it maps wedges to wedges, is functorial (Cauchy-Binet), and det Lambda^k A = (det A)^C(n-1, k-1)
// (Sylvester-Franke); Lambda^n A = det A. det((1-t)I + tA) is the quadratic of the model, and its zeros are real zeros.
// The SVD reconstructs M, its factors are orthonormal, truncation errors equal the singular-value tails (Eckart-Young),
// and the sampled matrices have the ranks their formulas force (separable bump 1, plus sign 2, Cauchy kernel full).
// The W tensor: T_eps is a sum of two simple tensors, ||T_eps - W|| = eps sqrt(3 + eps^2), hyperdet(T_eps) = eps^2,
// hyperdet(W) = 0, every flattening of W has rank 2 (so W is not simple), and a simple tensor has hyperdet 0.
module.exports = (M, { ok, near, values }) => {
  const rnd = (() => { let s = 2468; return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; })();
  const rv = (n = 3) => Array.from({ length: n }, () => 3 * rnd() - 1.5);
  // 1. bivectors and trivectors in R^3
  for (let it = 0; it < 40; it++) {
    const u = rv(), v = rv(), w = rv(), x = rv(), a = 2 * rnd() - 1, b = M.wedge2(u, v);
    [[0, 1], [0, 2], [1, 2]].forEach((pr, k) => near(M.shadow(u, v, pr), b[k], 1e-12));
    M.wedge2(v, u).forEach((y, k) => near(y, -b[k], 1e-12));
    M.wedge2(u, u).forEach((y) => near(y, 0, 1e-15));
    const lin = M.wedge2(M.add(M.mul(u, a), x), v), sep = M.add(M.mul(b, a), M.wedge2(x, v));
    lin.forEach((y, k) => near(y, sep[k], 1e-12));
    const cr = M.cross(u, v), hs = M.hodge2(b);
    hs.forEach((y, k) => near(y, cr[k], 1e-12));
    near(M.norm(b), M.lagrange(u, v), 1e-9);
    near(M.dot(cr, u), 0, 1e-12);
    const d = M.det3(u, v, w), t = M.laplaceTerms(b, w);
    near(t[0] + t[1] + t[2], d, 1e-12);
    near(M.detN([[u[0], v[0], w[0]], [u[1], v[1], w[1]], [u[2], v[2], w[2]]]), d, 1e-12);
    near(M.wedgeK([u, v, w])[0], d, 1e-12);
    M.wedgeK([u, v]).forEach((y, k) => near(y, b[k], 1e-12));
    // swapping two vectors flips the trivector; a repeated vector kills it
    near(M.det3(v, u, w), -d, 1e-12); near(M.det3(u, v, u), 0, 1e-12);
  }
  // Pluecker relation and the Gram determinant in R^4 and R^5
  for (let it = 0; it < 20; it++) {
    const p = M.wedgeK([rv(4), rv(4)]); // order 12 13 14 23 24 34
    near(p[0] * p[5] - p[1] * p[4] + p[2] * p[3], 0, 1e-10);
    const vs = [rv(5), rv(5), rv(5)], q = M.wedgeK(vs), G = vs.map((a) => vs.map((b) => M.dot(a, b)));
    near(q.reduce((s, x) => s + x * x, 0), M.detN(G), 1e-8);
    values([q.length], [M.binom(5, 3)]);
  }
  values([1, 2, 3, 4, 5].map((k) => M.binom(5, k)), [5, 10, 10, 5, 1]);
  ok(M.wedgeK([[1, 2, 3], [2, 4, 6]]).every((x) => Math.abs(x) < 1e-12), 'parallel vectors have zero wedge');

  // 2. induced maps
  for (let it = 0; it < 20; it++) {
    const A = [rv(), rv(), rv()], B = [rv(), rv(), rv()], u = rv(), v = rv();
    const C2 = M.compound(A, 2), lhs = M.wedge2(M.apply(A, u), M.apply(A, v)), rhs = M.apply(C2, M.wedge2(u, v));
    lhs.forEach((y, k) => near(y, rhs[k], 1e-10));
    const CAB = M.compound(M.matmul(A, B), 2), CACB = M.matmul(C2, M.compound(B, 2));
    CAB.forEach((r, i) => r.forEach((y, j) => near(y, CACB[i][j], 1e-9)));
    const dA = M.detN(A);
    near(M.detN(C2), dA * dA, 1e-8 * (1 + dA * dA));
    near(M.compound(A, 3)[0][0], dA, 1e-10);
    near(M.detN(M.matmul(A, B)), dA * M.detN(B), 1e-9);
    const A4 = [rv(4), rv(4), rv(4), rv(4)], d4 = M.detN(A4);
    near(M.detN(M.compound(A4, 2)), d4 ** 3, 1e-7 * (1 + Math.abs(d4 ** 3)));
    // the area ratio of any parallelogram in the plane is det A
    const A2 = [rv(2), rv(2)], p = rv(2), q = rv(2), pq = p[0] * q[1] - p[1] * q[0], Ap = M.apply(A2, p), Aq = M.apply(A2, q);
    near(Ap[0] * Aq[1] - Ap[1] * Aq[0], M.det2(A2) * pq, 1e-12);
    for (const t of [0, 0.3, 0.71, 1]) near(M.pathDet(A2, t), M.det2(M.lerpI(A2, t)), 1e-12);
    for (const z of M.pathZeros(A2)) near(M.det2(M.lerpI(A2, z)), 0, 1e-9);
    if (M.det2(A2) < 0) ok(M.pathZeros(A2).some((z) => z > 0 && z < 1), 'a path from I to a map with det < 0 crosses det = 0');
  }
  values(M.pathZeros([[-1, 0], [0, 1]]), [0.5]);
  near(M.det2(M.matmul(M.rot(0.7), [[1.5, 0], [0, 1]])), 1.5, 1e-12);

  // 3. rank and the SVD
  const Mr = Array.from({ length: 7 }, () => rv(5)), sv = M.svd(Mr);
  near(M.frob(M.msub(Mr, M.truncate(sv, 5))), 0, 1e-10);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { near(M.dot(sv.v[i], sv.v[j]), i === j ? 1 : 0, 1e-10); near(M.dot(sv.u[i], sv.u[j]), i === j ? 1 : 0, 1e-10); }
  for (let k = 0; k <= 5; k++) near(M.frob(M.msub(Mr, M.truncate(sv, k))), M.tailError(sv.s, k), 1e-9);
  ok(sv.s.every((x, i) => i === 0 || x <= sv.s[i - 1] + 1e-12), 'singular values sorted');
  near(sv.s.reduce((a, x) => a + x * x, 0), M.frob(Mr) ** 2, 1e-9);
  // the singular values of [[3, 0], [4, 5]] are sqrt(45) and sqrt(5)
  values(M.svd([[3, 0], [4, 5]]).s.map((x) => Math.round(x * x * 1e9) / 1e9), [45, 5]);
  values([0, 1, 3].map((k) => M.numRank(M.matrixSVD(k).sv)), [1, 2, 5]);
  ok(M.matrixSVD(2).sv.s.at(-1) > 0, 'the Cauchy kernel matrix is invertible');
  for (const k of [0, 1, 2, 3]) { const { M: A, sv: s } = M.matrixSVD(k); near(M.frob(M.msub(A, M.truncate(s, M.NG))), 0, 1e-9); }
  // a random rank-1 perturbation does not beat the truncated SVD (Eckart-Young)
  { const { M: A, sv: s } = M.matrixSVD(3), best = M.tailError(s.s, 1);
    for (let it = 0; it < 30; it++) { const x = Array.from({ length: M.NG }, () => rnd() - 0.5), y = Array.from({ length: M.NG }, () => rnd() - 0.5);
      const c = x.reduce((acc, xi, i) => acc + xi * A[i].reduce((t, aij, j) => t + aij * y[j], 0), 0) / (M.dot(x, x) * M.dot(y, y));
      ok(M.frob(M.msub(A, M.outer(x, y, c))) >= best - 1e-9, 'no rank-one matrix beats sigma_1 u1 v1'); } }

  // the W tensor and its border rank
  for (const e of [1, 0.5, 0.1, 0.02, 1e-3]) {
    const Te = M.Teps(e);
    near(M.tnorm(M.tadd(Te, M.W3, -1)), e * Math.sqrt(3 + e * e), 1e-9);
    near(M.hyperdet(Te), e * e, 1e-9);
  }
  near(M.hyperdet(M.W3), 0, 1e-15);
  values(M.flattenings(M.W3).map(M.flatRank), [2, 2, 2]);
  const s1 = M.outer3([1, 2], [-1, 3], [0.5, 2]);
  near(M.hyperdet(s1), 0, 1e-12);
  values(M.flattenings(s1).map(M.flatRank), [1, 1, 1]);
  // a generic rank-2 tensor a^3 + b^3 has hyperdet = det[a b]^6 > 0
  const a = [1, 2], b = [3, -1], g = M.tadd(M.outer3(a, a, a), M.outer3(b, b, b));
  near(M.hyperdet(g), (a[0] * b[1] - a[1] * b[0]) ** 6, 1e-6);
  // a real tensor of real rank 3: e111 + e122 - e212 + e221 (the 'imaginary' rotation tensor) has negative hyperdet
  const r3 = [[[1, 0], [0, 1]], [[0, -1], [1, 0]]];
  ok(M.hyperdet(r3) < 0, 'a tensor with negative hyperdeterminant');
};
