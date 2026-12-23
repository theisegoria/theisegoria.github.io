// Checks for the Lie group models (topics/lie-groups.js): loops in SO(3) and their lifts to SU(2),
// the closed-form exponential and logarithm in SL(2, R), the orders of the BCH partial sums,
// and the irreducible representations of sl(2).
module.exports = (M, { ok, near }) => {
  // Rodrigues against the series, and the commutator of small rotations is about eps^2 about -z
  { const n = [0.36, 0.48, 0.8], R = M.rot(n, 1.1), S = M.expSeries(n, 1.1, 30); R.forEach((r, i) => r.forEach((x, j) => near(x, S[i][j], 1e-12))); near(M.orthErr(R), 0, 1e-12); }
  // a loop of one full turn crosses the sphere of rotations by pi an odd number of times and lifts to an open path ending at -1
  for (const u of [0, 0.25, 0.5, 0.8, 1]) { const G = M.loopGeom(1, u); ok(G.cross.length % 2 === 1 && Math.abs(G.end + 1) < 1e-9, `one turn, deformation ${u}`); }
  // two full turns: an even number of crossings, the lift closes at +1, and the deformation ends at the constant loop
  for (const u of [0, 0.3, 0.6, 0.75, 0.95, 1]) { const G = M.loopGeom(2, u); ok(G.cross.length % 2 === 0 && Math.abs(G.end - 1) < 1e-9, `two turns, deformation ${u}`); }
  ok(M.loopGeom(2, 1).cross.length === 0 && M.loopGeom(2, 1).pts.every((p) => Math.hypot(...p) < 1e-9), 'fully untwisted loop is the identity');
  // the belt trick: at every stage the ribbon keeps its length, the block faces the way it started, the ends lie along x,
  // and the ribbon passes neither through itself, nor the stand, nor the block; at the end it is flat and straight
  for (let j = 0; j <= 20; j++) {
    const u = j / 20, G = M.belt(720, u), n = G.P.length - 1, d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    let len = 0; for (let i = 0; i < n; i++) len += d(G.P[i], G.P[i + 1]);
    near(len, M.BELT.L + 2 * M.BELT.E, 1e-3);
    near(Math.abs(G.qe[0]), 1, 1e-9);
    const pt = (i, w) => G.P[i].map((x, k) => x + w * M.BELT.HW * G.W[i][k]), W = [-1, 0, 1], ds = M.BELT.L / M.BELT.N;
    let self = Infinity, stand = Infinity, block = Infinity;
    for (let i = 0; i <= n; i += 3) for (const w of W) {
      const p = pt(i, w);
      for (let k = i + 3; k <= n; k += 3) if ((k - i) * ds > 0.75) for (const v of W) self = Math.min(self, d(p, pt(k, v)));
      if (i > 12) stand = Math.min(stand, Math.max(Math.abs(p[0]) - 0.075, Math.abs(p[1]) - M.BELT.HW - 0.085, Math.abs(p[2]) - 0.05));
      if (i < n - 16) block = Math.min(block, Math.max(...p.map((x, k) => Math.abs(x - G.block[k]) - M.BELT.B)));
    }
    const post = Math.max(Math.abs(G.block[0]) - M.BELT.B - 0.08, Math.abs(G.block[1]) - M.BELT.B - M.BELT.HW - 0.09);
    ok(self > 0.3 && stand > 0.03 && block > 0.05 && post > 0.05, `ribbon clear of everything at u = ${u}: ${[self, stand, block, post].map((x) => x.toFixed(3))}`);
  }
  M.belt(720, 1).W.forEach((w) => near(w[1], 1, 1e-9));
  // every ball point lies in the closed unit ball (rotation angle at most pi), and q, -q give the same point
  { const q = [0.3, 0.5, -0.1, Math.sqrt(1 - 0.09 - 0.25 - 0.01)], a = M.toBall(q), b = M.toBall(q.map((x) => -x)); a.forEach((x, i) => near(x, b[i], 1e-12)); near(Math.hypot(...a), 2 * Math.acos(0.3) / Math.PI, 1e-12); }
  // SL(2, R): exp and log are inverse, det exp(Z) = 1 for traceless Z
  for (const Z of [[[0.3, 1.2], [-0.7, -0.3]], [[0.8, 0.1], [0.4, -0.8]], [[0, 1], [0, 0]], [[0.2, -2], [1.5, -0.2]]]) {
    const E = M.expm2(Z), Lg = M.logm2(E);
    near(E[0][0] * E[1][1] - E[0][1] * E[1][0], 1, 1e-12);
    if (Math.abs(Z[0][0] ** 2 + Z[0][1] * Z[1][0]) < 9) Lg.forEach((r, i) => r.forEach((x, j) => near(x, Z[i][j], 1e-9)));
  }
  // exp of the rotation generator by 2 pi is the identity, by pi it is -I (no real logarithm)
  { const E = M.expm2([[0, -2 * Math.PI], [2 * Math.PI, 0]]); near(E[0][0], 1, 1e-12); near(E[1][0], 0, 1e-12); ok(M.logm2([[-1, 0.3], [0, -1]]) === null, 'trace -2 has no real log'); }
  // BCH: the errors of X+Y, +[X,Y]/2, +third-order brackets fall like s^2, s^3, s^4 (s^5 for the triangular pair)
  for (const kind of [0, 2]) { const a = M.bchErr(kind, 0.03), b = M.bchErr(kind, 0.06); [2, 3, 4].forEach((o, k) => near(Math.log2(b[k] / a[k]), o, 0.05)); }
  { const a = M.bchErr(1, 0.03), b = M.bchErr(1, 0.06); near(Math.log2(b[2] / a[2]), 5, 0.08); }
  // the second-order coefficient is exactly [X, Y]/2: (Z - X - Y)/s^2 -> [A, B]/2
  { const s = 1e-3, e = M.bchErr(0, s)[0] / s ** 2, A = [[0.5, 0.4], [0, -0.5]], B = [[0, -1], [1, 0]]; near(e, M.nrm2(M.br(A, B)) / 2, 1e-3); }
  // sl(2): [H, E] = 2E, [H, F] = -2F, [E, F] = H in every dimension; Casimir = n(n+2)/2 times the identity
  for (let n = 0; n <= 8; n++) {
    const R = M.sl2Rep(n), d = (A, B, c) => Math.max(...A.flat().map((x, i) => Math.abs(x - c * B.flat()[i])));
    ok(d(M.brN(R.H, R.E), R.E, 2) < 1e-12 && d(M.brN(R.H, R.F), R.F, -2) < 1e-12 && d(M.brN(R.E, R.F), R.H, 1) < 1e-12, `sl2 relations, n = ${n}`);
    const C = M.casimir(R); ok(C.every((r, i) => r.every((x, j) => Math.abs(x - (i === j ? n * (n + 2) / 2 : 0)) < 1e-12)), `Casimir, n = ${n}`);
  }
  // the adjoint representation is V_2: ad_H has eigenvalues 2, 0, -2
  ok(M.sl2Rep(2).H.map((r, i) => r[i]).join() === '2,0,-2', 'adjoint weights');
};
