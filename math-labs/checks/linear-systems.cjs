// Solving linear systems. (1) Every swing of a plane keeps the common point, or the common line; the last state is square to the
// axes; Cramer's rule agrees with substitution; the clipped sheets lie on their planes. (2) The reduction is exact, ends in reduced
// echelon form, keeps every solution at every step, and gives the ranks and answers quoted on the page. (3) The amounts really lead
// to the target; the closed loop at q = 0; the numbers of the worked example.
module.exports = (M, { ok, near }) => {
  const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
  for (const d of [4, 1.5, -3]) {
    const P = M.planes(0, d), K = M.swings(P).length, X = M.meet3(P); ok(K === 6, 'six swings');
    for (let k = 0; k <= K; k += 0.25) for (const r of M.planesAt(P, k)) near(dot(r.slice(0, 3), X), r[3], 1e-10);
    M.planesAt(P, K).forEach((r, i) => r.slice(0, 3).forEach((x, j) => (i === j ? ok(Math.abs(x) > 0.1, 'pivot') : near(x, 0, 1e-12))));
    for (const r of P) for (const q of M.sheet(r, 2.4)) { near(dot(r.slice(0, 3), q), r[3], 1e-9); ok(q.every((x) => Math.abs(x) < 2.4 + 1e-6), 'inside the cube'); }
  }
  { const X = M.meet3(M.planes(0, 4)); near(X[0], 1, 1e-12); near(X[1], 1, 1e-12); near(X[2], -1, 1e-12); }
  for (const d of [-1, 2]) { const P = M.planes(1, d), K = M.swings(P).length, l = M.meet2(P[0], P[1]); for (let k = 0; k <= K; k += 0.5) M.planesAt(P, k).slice(0, 2).forEach((r) => [-1, 0, 2].forEach((t) => near(dot(r.slice(0, 3), l.p.map((x, i) => x + t * l.u[i])), r[3], 1e-9))); const z = M.planesAt(P, K)[2]; near(Math.hypot(z[0], z[1], z[2]), 0, 1e-12); near(z[3], d + 1, 1e-12); }
  const want = [{ rank: 3, free: 0, c: true }, { rank: 3, free: 1, c: true }, { rank: 3, free: 1, c: true }, { rank: 2, free: 1, c: false }], sols = [[[1, 2, 3]], [[1, 5, 3, 4], [2, 10, 6, 8]], [[170, 70, 120, 0], [400, 300, 350, 230]], []];
  M.SYS.forEach((s, i) => {
    const R = M.reduce(s.M); ok(R.rank === want[i].rank && R.n - R.rank === want[i].free && R.consistent === want[i].c, `system ${i}: rank and kind`); ok(R.steps.length <= 13, 'fits the slider');
    for (const st of R.steps) { for (const x of sols[i]) for (const r of st.M) near(dot(r.slice(0, -1).map(M.val), x), M.val(r.at(-1)), 1e-9); }
    const F = R.steps.at(-1).M; for (const [a, b] of R.piv) F.forEach((r, j) => near(M.val(r[b]), j === a ? 1 : 0, 1e-12)); // pivot columns are unit columns
  });
  { const F = M.reduce(M.SYS[1].M).steps.at(-1).M; near(M.val(F[0][3]), -1 / 4, 1e-12); near(M.val(F[1][3]), -5 / 4, 1e-12); near(M.val(F[2][3]), -3 / 4, 1e-12); }
  { const x = M.weights(0.8, [1, 1, 0.6]); near(x[2], 0.75, 1e-12); near(x[1], 0.3393, 5e-5); near(x[0], 0.8852, 5e-5); near(M.weights(0.05, [1, 1, 0.6])[2], 12, 1e-9); }
  for (const q of [0.8, -0.3, 0.05]) for (const b of [[1, 1, 0.6], [-0.4, 1.2, -0.9]]) { const x = M.weights(q, b), a = M.a3(q); for (let i = 0; i < 3; i++) near(x[0] * M.A1[i] + x[1] * M.A2[i] + x[2] * a[i], b[i], 1e-9); }
  ok(M.weights(0, [1, 1, 0.6]) === null, 'off the plane: none'); { const u = M.weights(0, [1, 1, 0], 0), w = M.weights(0, [1, 1, 0], 2); near(w[0] - u[0], 1, 1e-12); near(w[1] - u[1], -1, 1e-12); }
  for (let i = 0; i < 3; i++) near(0.5 * M.A1[i] - 0.5 * M.A2[i] + M.a3(0)[i], 0, 1e-12); near(M.det3(M.A1, M.A2, M.a3(0.8)), 1.4 * 1.4 * 0.8, 1e-12);
};
