// Angular momentum and spin. Wigner's d-matrix: d^{1/2} is the textbook rotation matrix [[c, -s], [s, c]] of half angles;
// every d^j(beta) is orthogonal (rows and columns are unit vectors), is a one-parameter group d(a) d(b) = d(a + b), returns
// as (-1)^{2j} I after 2 pi and as the identity after 4 pi, and its first row is the binomial law; the mean of J_z' is
// m cos beta and its variance (j(j+1) - m^2) sin^2(beta)/2, the same as the classical cone with the arcsine density
// (checked by integrating the density). Stern-Gerlach chains: z, then x, then z passes 1/4 into the down spot, and with no
// middle analyzer none. Clebsch-Gordan: published values (1/sqrt2 for the triplet and singlet, 1/sqrt3 and -1/sqrt3 for
// two spin-1, sqrt(2/3) for 1 x 1/2), every M block is an orthogonal matrix, the coupled vectors are eigenvectors of the
// J^2 matrix built from ladder operators with eigenvalue J(J+1), the count (2j1+1)(2j2+1) = sum (2J+1), <J^2> of a product
// state, and the stretched-state formula C(2j1, j1+m1) C(2j2, j2+m2) / C(2J, J+M).
module.exports = (M, { ok, near }) => {
  const PI = Math.PI, D = PI / 180;
  // 1. spin 1/2 and the rotation matrix of half angles
  for (const b of [0.3, 1.7, 3.0, 5.9]) {
    near(M.wignerd(0.5, 0.5, 0.5, b), Math.cos(b / 2), 1e-12); near(M.wignerd(0.5, -0.5, 0.5, b), Math.sin(b / 2), 1e-12);
    near(M.wignerd(0.5, 0.5, -0.5, b), -Math.sin(b / 2), 1e-12); near(M.wignerd(0.5, -0.5, -0.5, b), Math.cos(b / 2), 1e-12);
  }
  // spin 1: d^1_{00} = cos b, d^1_{10} = -sin b / sqrt 2, d^1_{11} = (1 + cos b)/2, d^1_{1,-1} = (1 - cos b)/2
  for (const b of [0.4, 2.2]) {
    near(M.wignerd(1, 0, 0, b), Math.cos(b), 1e-12); near(M.wignerd(1, 1, 0, b), -Math.sin(b) / Math.SQRT2, 1e-12);
    near(M.wignerd(1, 1, 1, b), (1 + Math.cos(b)) / 2, 1e-12); near(M.wignerd(1, 1, -1, b), (1 - Math.cos(b)) / 2, 1e-12);
  }
  // 2. orthogonality, group law, 2 pi and 4 pi
  const mm = (A, B) => A.map((r, i) => B[0].map((_, k) => r.reduce((s, x, l) => s + x * B[l][k], 0)));
  for (const j of [0.5, 1, 1.5, 2, 3.5, 6]) {
    const A = M.dMatrix(j, 0.83), B = M.dMatrix(j, 1.94), C = M.dMatrix(j, 0.83 + 1.94), AB = mm(A, B);
    let e1 = 0, e2 = 0;
    const AtA = mm(A.map((_, i) => A.map((r) => r[i])), A);
    AtA.forEach((r, i) => r.forEach((x, k) => { e1 = Math.max(e1, Math.abs(x - (i === k ? 1 : 0))); }));
    AB.forEach((r, i) => r.forEach((x, k) => { e2 = Math.max(e2, Math.abs(x - C[i][k])); }));
    ok(e1 < 1e-10, `d^${j} orthogonal, error ${e1}`); ok(e2 < 1e-10, `d^${j}(a) d^${j}(b) = d^${j}(a+b), error ${e2}`);
    const sg = Math.round(2 * j) % 2 ? -1 : 1, R2 = M.dMatrix(j, 2 * PI), R4 = M.dMatrix(j, 4 * PI);
    R2.forEach((r, i) => r.forEach((x, k) => near(x, i === k ? sg : 0, 1e-9)));
    R4.forEach((r, i) => r.forEach((x, k) => near(x, i === k ? 1 : 0, 1e-9)));
    // the binomial law and the moments
    for (const b of [0.5, 1.3, 2.9]) {
      for (const mp of M.mValues(j)) near(M.wignerd(j, mp, j, b) ** 2, M.topLaw(j, mp, b), 1e-10);
      for (const m of M.mValues(j)) {
        near(M.probs(j, m, b).reduce((s, p) => s + p, 0), 1, 1e-10);
        near(M.meanJz(j, m, b), m * Math.cos(b), 1e-10);
        near(M.varJz(j, m, b), M.varClassical(j, m, b), 1e-9);
      }
    }
  }
  // 3. the classical cone: integrate the arcsine density (substitution z = c + A cos phi) and compare moments
  {
    const cl = M.classical(4, 2, 1.1); let s0 = 0, s1 = 0, s2 = 0; const N = 200000;
    for (let i = 0; i < N; i++) { const ph = PI * (i + 0.5) / N, z = cl.c + cl.A * Math.cos(ph), w = cl.density(z) * cl.A * Math.sin(ph) * (PI / N); s0 += w; s1 += w * z; s2 += w * z * z; }
    near(s0, 1, 1e-6); near(s1, 2 * Math.cos(1.1), 1e-6); near(s2 - s1 * s1, M.varJz(4, 2, 1.1), 1e-5);
    ok(M.classical(4, 2, 1.1).density(cl.c + cl.A * 1.01) === 0, 'classical density vanishes outside the cone');
  }
  // 4. Stern-Gerlach chains
  { const a = M.chain(0.5, true, 90 * D, true, 0); near(a.p2, 0.5, 1e-12); near(a.final[1], 0.25, 1e-12); near(a.final[0], 0.25, 1e-12);
    const b = M.chain(0.5, false, 0, true, 0); near(b.final[1], 0, 1e-12); near(b.final[0], 1, 1e-12);
    const c = M.chain(0.5, false, 0, true, 60 * D); near(c.final[0], Math.cos(30 * D) ** 2, 1e-12);
    const d = M.chain(1, true, 90 * D, true, 0); near(d.final[2], 0.25 * 0.25, 1e-12); near(d.total, 0.25, 1e-12);
    ok(Math.abs(M.chain(1.5, true, 120 * D, false, 33 * D).final.reduce((s, x) => s + x, 0) - M.chain(1.5, true, 120 * D, false, 33 * D).p2) < 1e-12, 'what passes analyzer 2 all lands'); }
  // 5. Clebsch-Gordan: published values
  const v = (...a) => M.cg(...a).v;
  near(v(0.5, 0.5, 0.5, -0.5, 1, 0), 1 / Math.SQRT2, 1e-14); near(v(0.5, 0.5, 0.5, -0.5, 0, 0), 1 / Math.SQRT2, 1e-14);
  near(v(0.5, -0.5, 0.5, 0.5, 0, 0), -1 / Math.SQRT2, 1e-14);
  near(v(1, 1, 1, -1, 0, 0), 1 / Math.sqrt(3), 1e-14); near(v(1, 0, 1, 0, 0, 0), -1 / Math.sqrt(3), 1e-14); near(v(1, 0, 1, 0, 1, 0), 0, 1e-14);
  near(v(1, 1, 1, -1, 1, 0), 1 / Math.SQRT2, 1e-14); near(v(1, 0, 1, 0, 2, 0), Math.sqrt(2 / 3), 1e-14);
  near(v(1, 0, 0.5, 0.5, 1.5, 0.5), Math.sqrt(2 / 3), 1e-14); near(v(1, 1, 0.5, -0.5, 1.5, 0.5), Math.sqrt(1 / 3), 1e-14);
  near(v(1, 1, 0.5, -0.5, 0.5, 0.5), Math.sqrt(2 / 3), 1e-14); near(v(1, 0, 0.5, 0.5, 0.5, 0.5), -Math.sqrt(1 / 3), 1e-14);
  ok(M.cgTeX(M.cg(1, 0, 1, 0, 0, 0)) === '-\\sqrt{\\tfrac{1}{3}}' && M.cgTeX(M.cg(1, 1, 1, 1, 2, 2)) === '1' && M.cgTeX(M.cg(1.5, 0.5, 1.5, -0.5, 0, 0)) === '-\\tfrac{1}{2}', 'exact forms ' + M.cgTeX(M.cg(1.5, 0.5, 1.5, -0.5, 0, 0)));
  // 6. orthogonality of every M block, eigenvectors of J^2, counting, <J^2>, stretched states
  for (const [j1, j2] of [[0.5, 0.5], [1, 0.5], [1, 1], [1.5, 1], [2, 1.5], [2.5, 2], [3, 3]]) {
    const Js = M.allowedJ(j1, j2);
    near(M.dimCount(j1, j2), (2 * j1 + 1) * (2 * j2 + 1), 1e-12);
    let cnt = 0; for (const m1 of M.mValues(j1)) for (const m2 of M.mValues(j2)) { const J = M.shellJ(j1, m1, j2, m2); if (Math.abs(J - Js[0]) < 1e-9) cnt++; }
    near(cnt, 2 * Js[0] + 1, 1e-12);
    const { basis, M: J2 } = M.j2Matrix(j1, j2); let worst = 0, worstO = 0;
    for (const J of Js) for (let Mv = -J; Mv <= J + 1e-9; Mv++) {
      const vec = basis.map(([a, b]) => M.cg(j1, a, j2, b, J, Mv).v);
      const Av = J2.map((r) => r.reduce((s, x, i) => s + x * vec[i], 0));
      Av.forEach((x, i) => { worst = Math.max(worst, Math.abs(x - J * (J + 1) * vec[i])); });
      for (const J2b of Js) if (J2b <= J && J2b >= Math.abs(Mv) - 1e-9) { const w = basis.map(([a, b]) => M.cg(j1, a, j2, b, J2b, Mv).v); const d = vec.reduce((s, x, i) => s + x * w[i], 0); worstO = Math.max(worstO, Math.abs(d - (J2b === J ? 1 : 0))); }
    }
    ok(worst < 1e-10, `CG columns are J^2 eigenvectors for ${j1} x ${j2}, error ${worst}`);
    ok(worstO < 1e-12, `CG columns orthonormal for ${j1} x ${j2}, error ${worstO}`);
    for (const m1 of M.mValues(j1)) for (const m2 of M.mValues(j2)) {
      const rowSq = Js.map((J) => M.cg(j1, m1, j2, m2, J, m1 + m2).v ** 2);
      near(rowSq.reduce((s, x) => s + x, 0), 1, 1e-12);
      near(Js.reduce((s, J, i) => s + rowSq[i] * J * (J + 1), 0), M.j2Product(j1, m1, j2, m2), 1e-10);
      const Jm = j1 + j2, c = M.cg(j1, m1, j2, m2, Jm, m1 + m2);
      near(Number(c.n) / Number(c.d), (M.binom(2 * j1, j1 + m1) * M.binom(2 * j2, j2 + m2)) / M.binom(2 * Jm, Jm + m1 + m2), 1e-12);
    }
  }
  // the vector model's angle: two spin-1/2 in the triplet, cos = 1/3 (70.53 degrees)
  near(M.vecAngle(0.5, 0.5, 1) / D, Math.acos(1 / 3) / D, 1e-10);
};
