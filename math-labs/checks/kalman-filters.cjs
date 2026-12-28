'use strict';
module.exports = (M, { ok, near }) => {
  // two readings of one number: the worked example, and the reference 0.8944
  { const f = M.fuse1(2, 11, 1, 9); near(f.s, Math.sqrt(0.8), 1e-12); near(f.x, 9.4, 1e-12); near(f.w2, 0.8, 1e-12); }
  // the matrix rule: symmetric, positive definite, below both covariances in every direction, and the minimum-variance combination
  for (const [s1, s2, a] of [[2, 1, Math.PI / 3], [0.2, 3, 0], [3, 0.4, Math.PI / 2], [1.3, 1.3, 0.7]]) {
    const A = M.camCov(s1), B = M.radCov(s2, a), F = M.fuse(A, [1, 2, 3], B, [-1, 0.5, 2]);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) near(F.P[i][j], F.P[j][i], 1e-12);
    ok(M.eig(F.P)[2].l > 0, 'fused covariance is positive definite');
    for (const C of [A, B]) ok(M.eig(C.map((r, i) => r.map((x, j) => x - F.P[i][j])))[2].l > -1e-12, 'fused covariance lies below each input');
    // gain form: x1 + K (x2 - x1), P = (I - K) P1 with K = P1 (P1 + P2)^-1
    const K = M.mm(A, M.inv(A.map((r, i) => r.map((x, j) => x + B[i][j])))), d = [-2, -1.5, -1], x = M.mv(K, d).map((e, i) => e + [1, 2, 3][i]); x.forEach((e, i) => near(e, F.x[i], 1e-9));
    const P = A.map((r, i) => r.map((v, j) => v - M.mm(K, A)[i][j])); P.forEach((r, i) => r.forEach((v, j) => near(v, F.P[i][j], 1e-9)));
  }
  // with the radar at 90 degrees the two weak directions meet: the one-dimensional rule along the camera's line
  near(Math.sqrt(M.eig(M.fuse(M.camCov(2), [0, 0, 0], M.radCov(1, Math.PI / 2), [0, 0, 0]).P)[0].l), Math.sqrt(0.8), 1e-9);
  // eigenvectors really diagonalize
  { const C = [[4, 1, 0.5], [1, 3, -0.7], [0.5, -0.7, 2]]; for (const e of M.eig(C)) M.mv(C, e.v).forEach((x, i) => near(x, e.l * e.v[i], 1e-9)); }
  // prediction without acceleration: 1 m and 0.5 m/s after 4 s; then the fix with R = 4
  { const p = M.predict([0, 0], [[1, 0], [0, 0.25]], 4, 0); near(Math.sqrt(p.P[0][0]), Math.sqrt(5), 1e-12); const u = M.update(p.x, p.P, 1, 4); near(u.K[0], 5 / 9, 1e-12); near(u.P[0][0], 20 / 9, 1e-12); }
  // prediction is a semigroup: two steps of 1 s equal one step of 2 s
  { const a = M.predict([1, 2], [[3, 0.4], [0.4, 1]], 2, 0.7), b0 = M.predict([1, 2], [[3, 0.4], [0.4, 1]], 1, 0.7), b = M.predict(b0.x, b0.P, 1, 0.7); near(a.x[0], b.x[0], 1e-12); for (const [i, j] of [[0, 0], [0, 1], [1, 1]]) near(a.P[i][j], b.P[i][j], 1e-12); }
  // steady state: closed form, the iteration, the least of the fixed-gain errors, and the ratio for a wanted gain
  near(M.steady(1, 4).Pm, 2.5616, 5e-5); near(M.steady(1, 4).K, 0.3904, 5e-5);
  for (const [Q, R] of [[1, 4], [0.01, 100], [50, 0.2]]) { const s = M.steady(Q, R); near(M.gains(Q, R, 1e6, 4000).at(-1), s.K, 1e-9); near(M.fixedErr(s.K, Q, R), s.P, 1e-9 * Math.max(1, s.P)); for (const k of [0.8 * s.K, Math.min(1, 1.2 * s.K)]) ok(M.fixedErr(k, Q, R) > s.P, 'the steady gain is the best fixed gain'); near(s.K ** 2 / (1 - s.K) / (Q / R), 1, 1e-9); }
  // a long simulated walk reproduces the error formula, and its innovations are white
  { const n = 60000, w = M.walk(1, 4, n, 5); for (const K of [0.12, 0.3904, 0.8]) near(M.rms(M.follow(w.z, K, w.z[0]), w.x, 100) ** 2 / M.fixedErr(K, 1, 4), 1, 0.04);
    let e = 0; const inn = w.z.map((z) => { const d = z - e; e += 0.3903882 * d; return d; }).slice(200), v = inn.reduce((s, x) => s + x * x, 0) / inn.length; for (const lag of [1, 2, 5]) { let c = 0; for (let i = lag; i < inn.length; i++) c += inn[i] * inn[i - lag]; near(c / inn.length / v, 0, 0.02); } near(v, 2.5616 + 4, 0.15); }
  // the flight: better than its fixes, honest about its errors, and unsure during a gap
  { let f = 0, r = 0, nis = 0, n = 0; for (let s = 1; s <= 12; s++) for (const a of M.flight(M.WAY, 1, 3.16, 0, s).slice(9)) { n++; a.post.forEach((p, k) => { f += (p.x[0] - a.truth[k]) ** 2; r += (a.z[k] - a.truth[k]) ** 2; nis += a.e[k] ** 2 / 3; }); } ok(f < 0.62 * r, 'the filter beats the raw fixes in mean square'); ok(nis / n > 0.8 && nis / n < 1.25, 'normalized innovations are near one'); }
  { const run = M.flight(M.WAY, 1, 3.16, 8), sd = (i) => Math.sqrt(run[i].post[0].P[0][0]); for (let i = M.GAP0; i < M.GAP0 + 8; i++) ok(sd(i) > sd(i - 1), 'doubt grows without fixes'); ok(sd(M.GAP0 + 8) < 0.25 * sd(M.GAP0 + 7), 'the first fix after the gap is believed'); ok(run[M.GAP0 + 8].K > 0.95, 'gain near one after the gap'); }
};
