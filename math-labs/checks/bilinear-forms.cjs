// Bilinear and quadratic forms. 2 x 2 eigenvalues against trace, determinant and A v = l v. Sylvester's law of inertia:
// for random symmetric A and random invertible P, P^T A P has the same signature as A (2 x 2 closed form, 3 x 3 Jacobi),
// and Lagrange's completing of squares (symmetric elimination, with the x_i -> x_i + x_j trick when the diagonal vanishes)
// produces pivots with the eigenvalues' sign counts, including forms like 2xy whose diagonal is zero. Quadric patches:
// every sampled point lies on l . x^2 = c and inside the ball, every signature gets its textbook name, and the patches
// reach the ball's edge. Slices: conic points satisfy the equation. Conjugate bases: P^T A P is diagonal and
// q(u) q(w) = det A det[u w]^2, so the sign of the product never changes. Gram-Schmidt: B(e_i, e_j) = diag(eps),
// G = R^T diag(eps) R, |det[e1 e2]| = 1/sqrt|det A| (Apollonius), it reduces to the Euclidean process for A = I, and
// it fails exactly on null vectors (Minkowski light-like v1).
module.exports = (M, { ok, near, values }) => {
  let seed = 7; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648) * 2 - 1;
  // eigenvalues of 2 x 2 symmetric matrices
  for (let k = 0; k < 40; k++) {
    const a = 2 * rnd(), b = 2 * rnd(), c = 2 * rnd(), E = M.eig2(a, b, c);
    near(E.l1 + E.l2, a + c, 1e-12); near(E.l1 * E.l2, a * c - b * b, 1e-12);
    const u = [Math.cos(E.al), Math.sin(E.al)];
    near(a * u[0] + b * u[1], E.l1 * u[0], 1e-10); near(b * u[0] + c * u[1], E.l1 * u[1], 1e-10);
  }
  // Sylvester in 2 x 2: congruence keeps the sign counts, similarity-free
  for (let k = 0; k < 200; k++) {
    const A = [2 * rnd(), 2 * rnd(), 2 * rnd()], p1 = [2 * rnd(), 2 * rnd()], p2 = [2 * rnd(), 2 * rnd()];
    if (Math.abs(M.det2(p1, p2)) < 0.05 || Math.abs(A[0] * A[2] - A[1] * A[1]) < 0.02) continue;
    const C = M.congruence(A, p1, p2), e = M.eig2(...A), f = M.eig2(...C);
    values(M.signature([f.l1, f.l2], 1e-9), [...M.signature([e.l1, e.l2], 1e-9)]);
    near(C[0] * C[2] - C[1] * C[1], (A[0] * A[2] - A[1] * A[1]) * M.det2(p1, p2) ** 2, 1e-9);
  }
  // Sylvester in 3 x 3, and Lagrange pivots against eigenvalue signs
  const sym3 = () => { const A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; for (let i = 0; i < 3; i++) for (let j = i; j < 3; j++) A[i][j] = A[j][i] = Math.round(4 * rnd()); return A; };
  let tested = 0;
  for (let k = 0; k < 300 && tested < 120; k++) {
    const A = sym3(), ev = M.jacobiEig(A);
    if (ev.some((x) => Math.abs(x) < 1e-6 && Math.abs(x) > 1e-12)) continue;
    const P = [[rnd(), rnd(), rnd()], [rnd(), rnd(), rnd()], [rnd(), rnd(), rnd()]];
    const dP = P[0][0] * (P[1][1] * P[2][2] - P[1][2] * P[2][1]) - P[0][1] * (P[1][0] * P[2][2] - P[1][2] * P[2][0]) + P[0][2] * (P[1][0] * P[2][1] - P[1][1] * P[2][0]);
    if (Math.abs(dP) < 0.1) continue;
    const C = M.matMul(M.matMul(M.transpose(P), A), P), sA = [...M.signature(ev, 1e-7)];
    values(M.signature(M.jacobiEig(C), 1e-7), sA);
    values(M.signature(M.lagrange3(A), 1e-7), sA);
    tested++;
  }
  ok(tested >= 100, 'enough random 3 x 3 congruences tested');
  values(M.signature(M.lagrange3([[0, 1, 0], [1, 0, 0], [0, 0, 0]]), 1e-9), [1, 1, 1]);   // 2xy: zero diagonal, signature (1,1,1)
  values(M.signature(M.lagrange3([[0, 1, 1], [1, 0, 1], [1, 1, 0]]), 1e-9), [1, 2, 0]);   // eigenvalues 2, -1, -1
  values(M.jacobiEig([[2, 1, 0], [1, 2, 1], [0, 1, 2]]).map((x) => Math.round(x * 1e9) / 1e9), [Math.round((2 + Math.SQRT2) * 1e9) / 1e9, 2, Math.round((2 - Math.SQRT2) * 1e9) / 1e9]);
  // quadrics: names, points on the surface and inside the ball, edge reached
  const NAMES = [
    [[1, 1, 1], 1, 'ellipsoid'], [[1, 1, -1], 1, 'hyp1'], [[1, -1, -1], 1, 'hyp2'], [[1, 1, -1], -1, 'hyp2'], [[1, -1, -1], -1, 'hyp1'],
    [[1, 1, -1], 0, 'cone'], [[-1, -1, 1], 0, 'cone'], [[1, 1, 0], 1, 'ecyl'], [[1, -1, 0], 1, 'hcyl'], [[1, 0, 0], 1, 'planes2'],
    [[-1, -1, -1], 1, 'empty'], [[1, 1, 1], -1, 'empty'], [[1, 1, 1], 0, 'point'], [[1, 1, 0], 0, 'line'], [[1, -1, 0], 0, 'planesX'],
    [[0, 1, 0], 0, 'plane'], [[0, 0, 0], 0, 'all'], [[0, 0, 0], 1, 'empty'], [[0.25, 2, -0.5], 1, 'hyp1'], [[-2, 0.25, 0], -1, 'hcyl'],
  ];
  for (const [l, c, key] of NAMES) {
    const Q = M.quadric(l, c);
    ok(Q.key === key, `${l} = ${c} is ${key}, got ${Q.key}`);
    let worst = 0, far = 0;
    for (const fn of Q.patches) for (let i = 0; i <= 24; i++) for (let j = 0; j <= 24; j++) {
      const p = fn(i / 24, j / 24), val = l[0] * p[0] ** 2 + l[1] * p[1] ** 2 + l[2] * p[2] ** 2;
      worst = Math.max(worst, Math.abs(val - c)); ok(Math.hypot(...p) <= M.RB + 1e-9, 'inside the ball'); far = Math.max(far, Math.hypot(...p));
    }
    if (Q.patches.length) near(worst, 0, 1e-9);
    if (['hyp1', 'hyp2', 'cone', 'ecyl', 'hcyl', 'planes2', 'planesX', 'plane'].includes(key)) near(far, M.RB, 1e-9);
  }
  values(M.quadric([1, 1, -1], 1).sig, [2, 1, 0]); values(M.quadric([0, -2, 0.5], 1).sig, [1, 1, 1]);
  // slices of the quadric: conic points satisfy the equation, and the kinds are right
  for (const [l1, l2, d, kind] of [[1, 2, 1, 'ellipse'], [1, -1, 0.5, 'hyperbola'], [1, -1, -0.5, 'hyperbola'], [1, 0, 1, 'lines-parallel'], [1, 1, 0, 'point'], [1, -2, 0, 'lines-crossing'], [0, 1, 0, 'line-double'], [-1, -1, 1, 'empty'], [0, 0, 0, 'all'], [0.25, 0.25, 9, 'ellipse']]) {
    const C = M.conic2(l1, l2, d, 2.2);
    ok(C.kind === kind, `conic ${l1},${l2},${d} is ${kind}, got ${C.kind}`);
    for (const cv of C.curves) for (const p of cv) { near(l1 * p[0] ** 2 + l2 * p[1] ** 2, d, 1e-9); ok(Math.hypot(...p) <= 2.2 + 1e-9, 'conic inside its disc'); }
  }
  // conjugate bases diagonalize, and the product of the entries keeps the sign of det A
  for (const A of [[1, 0.8, -0.6], [1.6, 0.6, 0.7], [-1, 0.3, -2], [0.5, 1.5, 0.5], [1, 1, 1]]) {
    const dA = A[0] * A[2] - A[1] * A[1];
    for (const s of M.sweep(A, 180)) {
      const r = (s.th * Math.PI) / 180, u = [Math.cos(r), Math.sin(r)], w = M.conjDir(A, u);
      near(M.B2(A, u, w), 0, 1e-12); near(s.d1 * s.d2, dA * s.det ** 2, 1e-12); ok(s.det >= -1e-15, 'det[u w] >= 0');
    }
  }
  const nd = M.nullDirs([1, 0.8, -0.6]); ok(nd.length === 2, 'an indefinite form has two null lines');
  nd.forEach((d) => near(M.q2([1, 0.8, -0.6], d), 0, 1e-12));
  ok(M.nullDirs([1.6, 0.6, 0.7]).length === 0, 'a definite form has none');
  // Gram-Schmidt
  for (let k = 0; k < 100; k++) {
    const A = [2 * rnd(), 2 * rnd(), 2 * rnd()], v1 = [2 * rnd(), 2 * rnd()], v2 = [2 * rnd(), 2 * rnd()], dA = A[0] * A[2] - A[1] * A[1];
    if (Math.abs(dA) < 0.05) continue;
    const G = M.gramSchmidt(A, v1, v2);
    if (G.fail) continue;
    near(M.q2(A, G.e1), G.eps1, 1e-9); near(M.q2(A, G.e2), G.eps2, 1e-9); near(M.B2(A, G.e1, G.e2), 0, 1e-9);
    near(Math.abs(M.det2(G.e1, G.e2)), 1 / Math.sqrt(Math.abs(dA)), 1e-9);
    const R = G.R, eps = [G.eps1, G.eps2];
    near(eps[0] * R[0][0] ** 2, M.q2(A, v1), 1e-9); near(eps[0] * R[0][0] * R[0][1], M.B2(A, v1, v2), 1e-9); near(eps[0] * R[0][1] ** 2 + eps[1] * R[1][1] ** 2, M.q2(A, v2), 1e-9);
    ok(eps[0] * eps[1] === Math.sign(dA), 'the product of the signs is the sign of det A');
  }
  const Gi = M.gramSchmidt([1, 0, 1], [3, 4], [1, 0]);
  near(Gi.e1[0], 0.6, 1e-12); near(Gi.e1[1], 0.8, 1e-12); near(Gi.e2[0], 0.8, 1e-12); near(Gi.e2[1], -0.6, 1e-12);
  ok(M.gramSchmidt([1, 0, -1], [1, 1], [0, 1]).fail === 1, 'a light-like v1 stops Gram-Schmidt');
  const Gm = M.gramSchmidt([1, 0, -1], [2, 1], [0, 1]);   // a boost: e2 = (b, a)/sqrt(a^2 - b^2)
  near(Gm.e2[0], 1 / Math.sqrt(3), 1e-12); near(Gm.e2[1], 2 / Math.sqrt(3), 1e-12); ok(Gm.eps1 === 1 && Gm.eps2 === -1, 'timelike then spacelike');
};
