// Ordinary differential equations. Experiment 1: for every kind of root pair and every kind of forcing (sinusoid,
// resonance, constant, constant with 0 as a single or double root) the closed-form solution satisfies the equation
// (second differences), meets both initial conditions, agrees with RK4, and the usual-basis constants reproduce it; the
// steady-state amplitude is F/|P(i w)| and the resonant particular solution grows like F t/(2w).
// Experiment 2: the closed-form e^{tA} equals the defining series, satisfies d/dt e^{tA} = A e^{tA}, the group law
// e^{(s+t)A} = e^{sA} e^{tA} and det e^{tA} = e^{t tr A}; eigenvectors are eigenvectors; the classification of
// textbook matrices is right.
// Experiment 3: phi and psi solve the homogeneous equation with the right initial values; the step response satisfies
// h' = g; the closed-form forced response equals the convolution integral computed numerically; and the numerical
// Laplace transform of the solution equals Y(s) from the algebra, for step, impulse and pulse forcing.
module.exports = (M, { ok, near }) => {
  let seed = 7; const rnd = () => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return seed / 4294967296; };
  const r05 = (x) => Math.round(x * 20) / 20;

  // ---------- 1. y'' + p y' + q y = F cos(wt)
  const cases = [[-0.4, 2, 0, 0], [-0.5, -1.5, 0, 0], [-1, 0, 0, 0], [0, 1.5, 0, 0], [0.2, 1, 0, 0], [-0.3, 2, 1, 1.2], [0, 1.5, 0.8, 1.5],
    [-0.6, 0, 1.2, 0], [-1, -1, 1, 0], [0, 0, 1, 0], [-0.75, -0.25, 2, 2.5], [0.5, -1.5, 0.7, 0.9]];
  for (let i = 0; i < 20; i++) cases.push([r05(-2 + 3 * rnd()), r05(-2 + 5 * rnd()), r05(3 * rnd()), r05(3 * rnd())]);
  for (const [sr, si, F, w] of cases) {
    const R = M.rootsSR(sr, si), S = M.solve(R, F, w, 0.7, -0.4), h = 1e-3;
    near(S.y(0), 0.7, 1e-12); near(S.dy(0), -0.4, 1e-12);
    for (const t of [0.3, 1.1, 2.7, 4.4]) {
      const ypp = (S.y(t + h) - 2 * S.y(t) + S.y(t - h)) / (h * h), yp = (S.y(t + h) - S.y(t - h)) / (2 * h);
      const scale = Math.max(1, Math.abs(S.y(t)), Math.abs(ypp));
      near((ypp + R.p * yp + R.q * S.y(t) - F * Math.cos(w * t)) / scale, 0, 2e-5);
      near(S.dy(t), yp, 1e-5 * Math.max(1, Math.abs(yp)));
      near(S.yhStd(t), S.yh(t), 1e-9 * Math.max(1, Math.abs(S.yh(t))));
    }
    const x = M.rk4((t, u) => [u[1], F * Math.cos(w * t) - R.p * u[1] - R.q * u[0]], [0.7, -0.4], 0, 3, 3000);
    near(x[0], S.y(3), 1e-7 * Math.max(1, Math.abs(x[0])));
  }
  // steady-state amplitude and the resonant growth
  { const P = M.particular(0.6, 4, 2, 1.5); near(P.amp, 2 / Math.hypot(4 - 2.25, 0.9), 1e-12); near(Math.hypot(P.A, P.B), P.amp, 1e-12);
    const Q = M.particular(0, 2.25, 1, 1.5); ok(Q.kind === 'resonant', 'w = 1.5 is a root of r^2 + 2.25'); near(Q.yp(2 * Math.PI / 1.5 * 10.25) / (2 * Math.PI / 1.5 * 10.25), 1 / 3, 1e-9);
    ok(M.particular(0, 0, 1, 0).kind === 'parabola' && M.particular(1, 0, 1, 0).kind === 'ramp', 'constant forcing with 0 a double or single root'); }
  ok(M.caseKey(M.rootsSR(-1, 0)) === 'critical' && M.caseKey(M.rootsSR(-1, -0.5)) === 'over' && M.caseKey(M.rootsSR(-0.2, 1)) === 'under' && M.caseKey(M.rootsSR(0, 2)) === 'undamped' && M.caseKey(M.rootsSR(0.5, -1.5)) === 'grow', 'damping classes');
  // rootsSR and rootsPQ agree
  for (const [sr, si] of [[-0.4, 2], [-0.5, -1.5], [-1, 0]]) { const A = M.rootsSR(sr, si), B = M.rootsPQ(A.p, A.q); ok(A.kind === B.kind, 'same kind'); near(A.a, B.a, 1e-12); }

  // ---------- 2. the matrix exponential
  const mats = [[[1, 1], [2, 0]], [[-0.5, -2], [1.5, -0.5]], [[0, 1], [-4, 0]], [[-1, 1], [0, -1]], [[2, 0], [0, 2]], [[0, 1], [0, 0]], [[1, 2], [2, 4]], [[0.3, -1.7], [2.2, -2.9]]];
  for (let i = 0; i < 12; i++) mats.push([[r05(6 * rnd() - 3), r05(6 * rnd() - 3)], [r05(6 * rnd() - 3), r05(6 * rnd() - 3)]]);
  for (const A of mats) {
    for (const t of [0.4, 1, 1.7]) {
      const E = M.expm2(A, t), S = M.expmSeries(A, t, 80), sc = Math.max(1, ...E.flat().map(Math.abs));
      E.forEach((r, i) => r.forEach((x, j) => near(x / sc, S[i][j] / sc, 1e-10)));
      const tr = A[0][0] + A[1][1]; near((E[0][0] * E[1][1] - E[0][1] * E[1][0]) / Math.exp(tr * t), 1, 1e-10);
      const hh = 1e-5, Ep = M.expm2(A, t + hh), Em = M.expm2(A, t - hh), AE = M.mm(A, E);
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) near(((Ep[i][j] - Em[i][j]) / (2 * hh)) / sc, AE[i][j] / sc, 1e-6);
      const P = M.mm(M.expm2(A, 0.3), M.expm2(A, t)), Q = M.expm2(A, t + 0.3); P.forEach((r, i) => r.forEach((x, j) => near(x / sc, Q[i][j] / sc, 1e-10)));
    }
    const ev = M.eig2(A);
    if (!ev.complex) ev.vecs.forEach((u, i) => { const Au = M.mv(A, u); near(Au[0], ev.lam[i] * u[0], 1e-9); near(Au[1], ev.lam[i] * u[1], 1e-9); });
    else { near(2 * ev.re, A[0][0] + A[1][1], 1e-9); near(ev.re * ev.re + ev.im * ev.im, A[0][0] * A[1][1] - A[0][1] * A[1][0], 1e-9); }
  }
  const cls = (A) => { const e = M.eig2(A); return M.classify(e.tr, e.det, e.star); };
  ok(cls([[1, 1], [2, 0]]) === 'saddle' && cls([[-0.5, -2], [1.5, -0.5]]) === 'spiral-s' && cls([[0, 1], [-4, 0]]) === 'centre' && cls([[-1, 1], [0, -1]]) === 'degen-s'
    && cls([[2, 0], [0, 2]]) === 'star-u' && cls([[1, 2], [2, 4]]) === 'line' && cls([[0, 1], [0, 0]]) === 'zero' && cls([[-3, 0], [0, -1]]) === 'node-s' && cls([[0.3, 0.1], [0.1, 0.3]]) === 'node-u', 'trace-determinant classes');
  // the centre is periodic: e^{TA} = I with T = 2 pi / 2
  { const E = M.expm2([[0, 1], [-4, 0]], Math.PI); near(E[0][0], 1, 1e-12); near(E[0][1], 0, 1e-12); near(E[1][1], 1, 1e-12); }

  // ---------- 3. the Laplace transform
  for (const [p, q] of [[0.8, 4], [3, 2], [2, 1], [0.2, 9.5], [4, 0.5]]) {
    const R = M.rootsPQ(p, q), B = M.basis(R), h = 1e-3;
    near(B.phi(0), 1, 1e-12); near(B.psi(0), 0, 1e-12); near(B.dphi(0), 0, 1e-12); near(B.dpsi(0), 1, 1e-12);
    for (const t of [0.5, 2.2]) for (const fn of [B.phi, B.psi]) near((fn(t + h) - 2 * fn(t) + fn(t - h)) / (h * h) + p * (fn(t + h) - fn(t - h)) / (2 * h) + q * fn(t), 0, 1e-5);
    for (const kind of [0, 1, 2]) {
      const Md = M.laplaceSolve(p, q, kind, 3, 1.3, 0.5, -0.7);
      for (const t of [0.8, 1.9, 2.4, 5.5]) near(Md.conv(t, 800), Md.yzs(t), 1e-9);
      if (kind === 0) { near((Md.h(2 + 1e-5) - Md.h(2 - 1e-5)) / 2e-5, Md.g(2), 1e-7); near(Md.y(400), 3 / q, 1e-6); }
      for (const s of [0.7, 1.5, 3]) near(M.laplaceNum(Md.y, s, 70, 28000, [1.3, 2.3]), Md.Ys(s), 2e-6);
    }
  }
  // the impulse makes y' jump by K and leaves y continuous
  { const Md = M.laplaceSolve(1, 4, 1, 2.5, 2, 0.3, 0.2), e = 1e-7; near(Md.y(2 + e) - Md.y(2 - e), 0, 1e-6);
    const d = (t) => (Md.y(t + e) - Md.y(t - e)) / (2 * e); near(d(2 + 1e-4) - d(2 - 1e-4), 2.5, 2e-3); }
};
