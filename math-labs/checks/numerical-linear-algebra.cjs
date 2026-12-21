// Numerical linear algebra: t-digit elimination without pivoting fails on the epsilon matrix while partial pivoting and a
// Givens rotation stay at the unit roundoff; the error without pivoting scales like u/epsilon; the conditioning model has
// singular values 1 and 1/kappa and its amplification spans [1/kappa, kappa] with both ends attained; the worked example
// (rows (1,1), (1,1.001)) has kappa = 4002 and amplification 2829; conjugate gradients finishes the 3 x 3 problem in three
// steps with A-conjugate directions, never exceeds the Chebyshev bound, and steepest descent never beats its own bound.
module.exports = (M, { ok, near }) => {
  // pivoting
  { const s = M.solve2(1e-5, 4, 0); ok(s.x[0] === 0 && s.x[1] === 1, 'no pivoting at t = 4, eps = 1e-5 gives x = (0, 1)'); near(s.l, 1e5, 1e-9); near(s.U[2], -1e5, 1e-9); }
  for (const t of [3, 4, 6, 8, 10]) for (const le of [-1, -2.5, -4, -7, -11]) {
    const e = Math.pow(10, le), ex = M.exact2(e), u = M.unitRound(t);
    ok(M.relErr(M.solve2(e, t, 1).x, ex) <= Math.max(6 * u, 2 * e), `partial pivoting accurate at t=${t}, eps=1e${le}`);
    ok(M.relErr(M.solve2(e, t, 2).x, ex) <= Math.max(8 * u, 2 * e), `rotation accurate at t=${t}, eps=1e${le}`);
    ok(M.solve2(e, t, 1).growth <= 1 + 1e-12 && M.solve2(e, t, 2).growth <= Math.SQRT2 + 1e-9, 'pivoted and orthogonal growth stay O(1)');
  }
  { const t = 8, u = M.unitRound(t); let big = 0, n = 0;
    for (let j = 0; j <= 40; j++) { const e = Math.pow(10, -5 + j / 20), r = M.relErr(M.solve2(e, t, 0).x, M.exact2(e)); n++; ok(r < 50 * u / e, `no-pivot error at most about u/eps at eps=${e}`); if (r > 0.02 * u / e) big++; }
    ok(big > n / 2, 'no-pivot error is typically of order u/eps'); }
  near(M.solve2(1e-3, 6, 0).growth, 999, 1e-9);
  near(M.exact2(1e-2)[0], 1 / 0.99, 1e-15);
  // conditioning
  for (const k of [1, 7.5, 100, 1000]) {
    const C = M.cond2(k, 0.7), s = M.svals(C.A); near(s[0], 1, 1e-12); near(s[1], 1 / k, 1e-9 / Math.min(1, 1 / k));
    near(M.amplification(C, C.u1, C.u2.map((q) => 0.1 * q)), k, 1e-9 * k);
    near(M.amplification(C, C.u2, C.u1.map((q) => 0.1 * q)), 1 / k, 1e-9);
    for (let j = 0; j < 12; j++) { const a = 0.9 * j, b = [Math.cos(a), Math.sin(a)], db = [0.05 * Math.cos(2.3 * j), 0.05 * Math.sin(2.3 * j)], am = M.amplification(C, b, db); ok(am <= k * (1 + 1e-9) && am >= (1 / k) * (1 - 1e-9), 'amplification within [1/kappa, kappa]'); }
    const x = C.solve([0.3, -0.8]); const Ax = [C.A[0][0] * x[0] + C.A[0][1] * x[1], C.A[1][0] * x[0] + C.A[1][1] * x[1]]; near(Ax[0], 0.3, 1e-9); near(Ax[1], -0.8, 1e-9);
  }
  { const s = M.svals([[1, 1], [1, 1.001]]); near(s[0] / s[1], 4002.00075, 1e-3); }
  { const rb = 0.001 / Math.hypot(2, 2.001), rx = Math.hypot(1, 1) / Math.hypot(1, 1); near(rx / rb, 2829.134, 1e-2); }
  // conjugate gradients and steepest descent
  for (const k of [2, 25, 400]) {
    const P = M.problem3(k), x0 = M.onLevel(P, 0.6, 0.4), z = [0, 0, 0];
    near(M.dot(x0, M.matvec(P.A, x0)), 4, 1e-9);
    const [az, el] = M.levelAngles(P, x0); near(az, 0.6, 1e-9); near(el, 0.4, 1e-9);
    const C = M.cg(P.A, z, x0, 3, z), S = M.sd(P.A, z, x0, 40, z);
    ok(C.E[C.E.length - 1] < 1e-10, `CG solves the 3 x 3 problem in three steps (kappa ${k})`);
    const p0 = C.X[1].map((v, i) => v - C.X[0][i]), p1 = C.X[2].map((v, i) => v - C.X[1][i]);
    near(M.dot(p0, M.matvec(P.A, p1)) / Math.sqrt(M.dot(p0, M.matvec(P.A, p0)) * M.dot(p1, M.matvec(P.A, p1))), 0, 1e-9);
    S.E.forEach((e, j) => ok(e <= M.boundSD(k, j) * (1 + 1e-9) + 1e-14, 'steepest descent within its bound'));
    const r0 = M.matvec(P.A, x0), r1x = M.matvec(P.A, S.X[1]); near(M.dot(r0, r1x) / (Math.hypot(...r0) * Math.hypot(...r1x)), 0, 1e-9);
  }
  for (const k of [10, 100, 1000]) {
    const B = M.bigProblem(k), C = M.cg(B.A, B.b, B.x0, 120, B.xs), S = M.sd(B.A, B.b, B.x0, 120, B.xs);
    ok(C.E.every((e, j) => e <= M.boundCG(k, j) * (1 + 1e-6) + 1e-13), `CG within the Chebyshev bound (kappa ${k})`);
    ok(C.E.every((e, j) => j === 0 || e <= C.E[j - 1] * (1 + 1e-9) + 1e-15), 'CG error decreases monotonically');
    ok(S.E.every((e, j) => e <= M.boundSD(k, j) * (1 + 1e-9)), 'steepest descent within its bound');
    ok(C.E[60] < S.E[60], 'CG beats steepest descent');
  }
  near(Math.log(1e6) / Math.log(101 / 99), 690.8, 0.1);
  near(Math.log(2e6) / Math.log(11 / 9), 72.30, 0.01);
};
