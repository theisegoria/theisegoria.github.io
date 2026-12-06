// Linear operators: Gram-Schmidt gives orthonormal Q and upper triangular R with QR = A and |det A| = r11 r22 r33, and
// detects dependence; Jacobi diagonalises symmetric matrices (Q^T S Q diagonal, Q orthogonal, a known spectrum); the
// cubic eigenvalue solver agrees with traces, determinants and triangular matrices, and real eigenvectors satisfy
// Av = lambda v; the quadric mesh lies on x^T S x = 1 inside the ball with normals along Sx, and the ellipsoid's
// extreme radii are the semi-axes 1/sqrt(mu); the closed-form smallest singular value agrees with brute force, is the
// distance to the spectrum for a normal matrix and vanishes at eigenvalues; the numerical range of a symmetric matrix
// is [lambda_min, lambda_max] and that of the 2x2 Jordan block (padded with 0) is the disc of radius 1/2; the matrix
// exponential agrees with its power series, solves X' = AX, and tends to the Jordan form e^{lambda t}[[1, ct], [0, 1]].
module.exports = (M, { ok, near }) => {
  let seed = 7; const rnd = () => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return seed / 4294967296; };
  const rv = () => [0, 1, 2].map(() => Math.round((6 * rnd() - 3) * 10) / 10);

  // 1. Gram-Schmidt
  for (let n = 0; n < 30; n++) {
    const cols = [rv(), rv(), rv()], d = M.det3(...cols);
    if (Math.abs(d) < 0.05) continue;
    const g = M.gramSchmidt(cols);
    ok(g.rank === 3, 'independent columns give rank 3');
    near(M.orthErr(g.Q), 0, 1e-12);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
      let s = 0; for (let k = 0; k < 3; k++) s += g.Q[k][i] * g.R[k][j];   // (QR)_{ij} with q_k as columns
      near(s, cols[j][i], 1e-12);
      if (i > j) near(g.R[i][j], 0, 1e-15);
    }
    ok(g.R[0][0] > 0 && g.R[1][1] > 0 && g.R[2][2] > 0, 'positive diagonal');
    near(g.R[0][0] * g.R[1][1] * g.R[2][2], Math.abs(d), 1e-10);
  }
  { const g = M.gramSchmidt([[1, 2, 0], [2, 4, 0], [0, 1, 1]]); ok(g.rank === 2 && g.Q[1] === null && g.R[1][1] === 0, 'a2 = 2 a1 is detected'); }
  { const g = M.gramSchmidt([[3, 0, 4], [1, 1, 0], [0, 0, 1]]); near(g.R[0][0], 5, 1e-12); near(g.R[0][1], 0.6, 1e-12); near(g.R[1][1], Math.sqrt(2 - 0.36), 1e-12); }

  // 2. symmetric eigenproblem
  { const j = M.jacobi([[2, 1, 0], [1, 2, 1], [0, 1, 2]]); near(j.vals[0], 2 + Math.SQRT2, 1e-12); near(j.vals[1], 2, 1e-12); near(j.vals[2], 2 - Math.SQRT2, 1e-12); }
  for (let n = 0; n < 20; n++) {
    const a = rv(), b = rv(), S = [[a[0], b[0], b[1]], [b[0], a[1], b[2]], [b[1], b[2], a[2]]], j = M.jacobi(S);
    const Q = [0, 1, 2].map((i) => [0, 1, 2].map((k) => j.vecs[k][i])), D = M.matMul(M.transpose(Q), M.matMul(S, Q));
    for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) near(D[i][k], i === k ? j.vals[i] : 0, 1e-10);
    near(j.vals[0] + j.vals[1] + j.vals[2], a[0] + a[1] + a[2], 1e-10);
    near(j.vals[0] * j.vals[1] * j.vals[2], M.detM(S), 1e-9);
    ok(j.vals[0] >= j.vals[1] && j.vals[1] >= j.vals[2], 'sorted');
  }

  // 3. eigenvalues of general matrices
  { const e = M.eig3([[3, 1, 2], [0, -1, 5], [0, 0, 0.5]]).map((x) => x.re).sort((a, b) => b - a); near(e[0], 3, 1e-10); near(e[1], 0.5, 1e-10); near(e[2], -1, 1e-10); }
  { const r = M.cubicRoots(-6, 11, -6).map((x) => x[0]); near(r[0], 3, 1e-12); near(r[1], 2, 1e-12); near(r[2], 1, 1e-12); }
  { const r = M.cubicRoots(0, 1, 0); near(r[0][0], 0, 1e-12); near(Math.abs(r[1][1]), 1, 1e-12); }   // x^3 + x: 0, +-i
  for (let n = 0; n < 20; n++) {
    const v = { a11: rv()[0], a22: rv()[0], a33: rv()[0], a12: rv()[0], a13: rv()[0], a23: rv()[0], g: Math.round(rnd() * 20) / 10 };
    const { S, A } = M.specMatrices(v), e = M.eig3(A), cp = M.charPoly(A);
    for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) near(S[i][k], (A[i][k] + A[k][i]) / 2, 1e-14);
    near(e.reduce((s, x) => s + x.re, 0), cp.tr, 1e-8);
    let pr = [1, 0]; for (const x of e) pr = [pr[0] * x.re - pr[1] * x.im, pr[0] * x.im + pr[1] * x.re]; near(pr[0], cp.det, 1e-7); near(pr[1], 0, 1e-7);
    for (const x of e) if (x.vec) { const Av = M.matVec(A, x.vec); for (let i = 0; i < 3; i++) near(Av[i], x.re * x.vec[i], 1e-6); }
    // the quadric only sees S: x^T A x = x^T S x
    const x = M.unit(rv()); near(M.dot(x, M.matVec(A, x)), M.dot(x, M.matVec(S, x)), 1e-12);
  }

  // 4. the quadric mesh
  for (const S of [[[1, 0.3, 0], [0.3, 0.5, 0.1], [0, 0.1, 0.25]], [[1, 0.2, 0], [0.2, 0.6, 0], [0, 0, -0.5]], [[0.8, 0, 0], [0, -0.4, 0.2], [0, 0.2, -1]]]) {
    const m = M.quadricMesh(S, 3, 3); let maxErr = 0, maxR = 0, minDot = 1;
    ok(m.pos.length > 0 && m.pos.length % 9 === 0, 'triangles');
    for (let i = 0; i < m.pos.length; i += 3) {
      const p = [m.pos[i], m.pos[i + 1], m.pos[i + 2]], n = [m.nrm[i], m.nrm[i + 1], m.nrm[i + 2]], r = M.nrm(p), q = M.dot(p, M.matVec(S, p));
      maxR = Math.max(maxR, r); if (r < 2.999) maxErr = Math.max(maxErr, Math.abs(q - 1));
      minDot = Math.min(minDot, M.dot(n, M.unit(M.matVec(S, p))));
    }
    ok(maxErr < 1e-5, 'mesh vertices lie on x^T S x = 1'); ok(maxR < 3 + 1e-4, 'mesh inside the ball'); ok(minDot > 0.99999, 'normals along Sx');
  }
  { const S = [[4, 0, 0], [0, 1, 0], [0, 0, 0.25]], m = M.quadricMesh(S, 3, 4); let lo = 9, hi = 0; for (let i = 0; i < m.pos.length; i += 3) { const r = Math.hypot(m.pos[i], m.pos[i + 1], m.pos[i + 2]); lo = Math.min(lo, r); hi = Math.max(hi, r); } near(lo, 0.5, 1e-6); near(hi, 2, 1e-6); }

  // 5. pseudospectra: closed-form sigma_min against the 6x6 real embedding of (A - zI)*(A - zI)
  const brute = (A, x, y) => {
    const R = A.map((row, i) => row.map((v, j) => v - (i === j ? x : 0))), I = [[-y, 0, 0], [0, -y, 0], [0, 0, -y]];
    const BR = [0, 1, 2].map((i) => [0, 1, 2].map((j) => { let s = 0; for (let k = 0; k < 3; k++) s += R[k][i] * R[k][j] + I[k][i] * I[k][j]; return s; }));
    const BI = [0, 1, 2].map((i) => [0, 1, 2].map((j) => { let s = 0; for (let k = 0; k < 3; k++) s += R[k][i] * I[k][j] - I[k][i] * R[k][j]; return s; }));
    const E = [0, 1, 2, 3, 4, 5].map((i) => [0, 1, 2, 3, 4, 5].map((j) => (i < 3 ? (j < 3 ? BR[i][j] : -BI[i][j - 3]) : (j < 3 ? BI[i - 3][j] : BR[i - 3][j - 3]))));
    return Math.sqrt(Math.max(0, M.jacobi(E).vals[5]));
  };
  for (let n = 0; n < 40; n++) {
    const A = [rv(), rv(), rv()], x = 4 * rnd() - 2, y = 4 * rnd() - 2;
    near(M.sigmaMin(A, x, y), brute(A, x, y), 1e-7);
  }
  { const A = [[2, 0, 0], [0, -1, 0], [0, 0, 0.5]]; for (const [x, y] of [[0.3, 0.4], [1.8, -0.2], [-3, 1]]) near(M.sigmaMin(A, x, y), Math.min(...[2, -1, 0.5].map((l) => Math.hypot(x - l, y))), 1e-10); }
  { const { A } = M.specMatrices({ a11: 1, a22: 0.4, a33: -0.5, a12: 0.3, a13: 0, a23: 0.2, g: 0.3 }); for (const e of M.eig3(A)) ok(M.sigmaMin(A, e.re, e.im) < 1e-6, 'sigma_min vanishes at an eigenvalue'); }

  // 6. numerical range
  { const S = [[2, 1, 0], [1, 2, 1], [0, 1, 2]], W = M.numRange(S, 60); for (const p of W) near(p[1], 0, 1e-9); near(Math.max(...W.map((p) => p[0])), 2 + Math.SQRT2, 1e-9); near(Math.min(...W.map((p) => p[0])), 2 - Math.SQRT2, 1e-9); }
  { const W = M.numRange([[0, 1, 0], [0, 0, 0], [0, 0, 0]], 72); for (const p of W) near(Math.hypot(p[0], p[1]), 0.5, 1e-9); }
  { const { A } = M.specMatrices({ a11: 2, a22: 0.5, a33: -1, a12: 0, a13: 0, a23: 0, g: 0.6 }), W = M.numRange(A, 90); for (const e of M.eig3(A)) { let inside = true; for (let k = 0; k < W.length; k++) { const a = W[k], b = W[(k + 1) % W.length]; if ((b[0] - a[0]) * (e.im - a[1]) - (b[1] - a[1]) * (e.re - a[0]) < -1e-7) inside = false; } ok(inside, 'eigenvalues lie in W(A)'); } }

  // 7. matrix exponential of [[lambda, c], [0, lambda + delta]]
  const series = (A, t) => { let term = [[1, 0], [0, 1]], sum = [[1, 0], [0, 1]]; for (let k = 1; k < 60; k++) { term = [[(term[0][0] * A[0][0] + term[0][1] * A[1][0]) * t / k, (term[0][0] * A[0][1] + term[0][1] * A[1][1]) * t / k], [(term[1][0] * A[0][0] + term[1][1] * A[1][0]) * t / k, (term[1][0] * A[0][1] + term[1][1] * A[1][1]) * t / k]]; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) sum[i][j] += term[i][j]; } return sum; };
  for (const [lam, del, c, t] of [[-0.4, 0.3, 1, 2], [0.2, -0.7, 1.5, 1.3], [-1, 0, 2, 3], [0.1, 1e-7, 1, 4], [-0.5, 0, 0, 2]]) {
    const E = M.expm2(lam, del, c, t), Sx = series([[lam, c], [0, lam + del]], t);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) near(E[i][j], Sx[i][j], 1e-9);
    const h = 1e-5, Ep = M.expm2(lam, del, c, t + h), Em = M.expm2(lam, del, c, t - h);
    near((Ep[0][1] - Em[0][1]) / (2 * h), lam * E[0][1] + c * E[1][1], 1e-6);   // (AE)_{12}
  }
  near(M.expm2(-0.3, 1e-9, 1.2, 2.5)[0][1], 1.2 * 2.5 * Math.exp(-0.75), 1e-8);
  ok(Math.abs(M.expm2(-0.3, 0.05, 1, 2.5)[0][1] - 2.5 * Math.exp(-0.75)) > Math.abs(M.expm2(-0.3, 0.01, 1, 2.5)[0][1] - 2.5 * Math.exp(-0.75)), 'converges to t e^{lambda t} as delta -> 0');
  { const i = M.jordanInfo(-0.4, 0, 1); ok(i.defective && i.v2 === null && i.cond === Infinity, 'Jordan block at delta = 0'); near(i.w[1], 1, 1e-15); }
  { const i = M.jordanInfo(-0.4, 1, 1); near(i.angle, 45, 1e-12); near(i.cond, 1 / Math.tan(Math.PI / 8), 1e-12); ok(M.jordanInfo(0, 0, 0).scalar, 'lambda I is not defective'); }
  near(M.norm2x2([[1, 1], [0, 1]]), (1 + Math.sqrt(5)) / 2, 1e-12);
  { const tr = M.trajectory(-0.4, 0.3, 1, [1, 1], 3.3); for (const p of tr.filter((_, k) => k % 37 === 0)) { const q = M.flow2(-0.4, 0.3, 1, p, 0.5), r = M.flow2(-0.4, 0.3, 1, q, -0.5); near(r[0], p[0], 1e-9); near(r[1], p[1], 1e-9); } }
};
