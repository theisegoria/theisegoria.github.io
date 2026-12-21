// Dynamical systems. (1) Logistic map: the superstable parameters R_n of the 2^n cycles start at R_0 = 2 and
// R_1 = 1 + sqrt 5, and the ratios of their gaps tend to Feigenbaum's delta = 4.669201...; the Lyapunov exponent at r = 4
// is ln 2 and at r = 2 the orbit is superstable (lambda = -infinity in the limit); r = 3.2 has period 2 and r = 3.5 period 4.
// (2) Linearization: the trace-determinant classification on known matrices, and the experiment's matrix really has the
// trace and determinant it is built from. (3) Van der Pol: for small mu the limit cycle has amplitude 2 and period
// 2 pi (1 + mu^2/16) + O(mu^4); for large mu the period approaches the relaxation formula. (4) Lorenz: C+- are equilibria,
// the Hopf value is 470/19 for sigma = 10, b = 8/3, and the real part of the complex pair at C+- changes sign there;
// the eigenvalues found satisfy the characteristic polynomial.
module.exports = (M, { ok, near }) => {
  // 1. Feigenbaum
  const F = M.feigenbaum(8);
  near(F.R[0], 2, 1e-12); near(F.R[1], 1 + Math.sqrt(5), 1e-12);
  ok(F.R.every((r, i) => i === 0 || r > F.R[i - 1]), 'superstable parameters increase');
  near(F.delta, 4.669201609, 2e-3);
  ok(Math.abs(F.ratios[F.ratios.length - 1] - 4.669201609) < Math.abs(F.ratios[0] - 4.669201609), 'the gap ratios approach delta');
  ok(F.R[8] < 3.5699456719 && F.R[8] > 3.5699, 'superstable parameters accumulate at r_infinity = 3.56994567');
  near(M.lyap(4, 0.3141, 300, 20000), Math.log(2), 0.02);
  ok(M.lyap(2.9) < 0 && M.lyap(3.9) > 0.3, 'Lyapunov exponent negative at r = 2.9, positive at r = 3.9');
  ok(M.period(3.2, 0.3) === 2 && M.period(3.5, 0.3) === 4 && M.period(2.8, 0.3) === 1, 'periods 1, 2, 4 at r = 2.8, 3.2, 3.5');
  // 2. Classification
  ok(M.classify(-1, 2) === 'stable spiral' && M.classify(1, -1) === 'saddle' && M.classify(-3, 2) === 'stable node' && M.classify(0, 1) === 'center' && M.classify(3, 1) === 'unstable node', 'trace-determinant classification');
  for (const [tau, det] of [[-0.6, 1.2], [2.1, -1.4], [0, 2.5]]) {
    const A = M.linA(tau, det);
    near(A[0][0] + A[1][1], tau, 1e-12); near(A[0][0] * A[1][1] - A[0][1] * A[1][0], det, 1e-12);
    const e = M.linEig(tau, det);
    near(e.re[0] + e.re[1], tau, 1e-12);
  }
  // 3. Van der Pol
  { const c = M.vdpCycle(0.1); near(c.amp, 2, 0.01); near(c.period, M.vdpPeriodSmall(0.1), 2e-3); }
  { const c = M.vdpCycle(0.3); near(c.period, M.vdpPeriodSmall(0.3), 5e-3); }
  { const c = M.vdpCycle(5); ok(Math.abs(c.period - M.vdpPeriodLarge(5)) / c.period < 0.06, `relaxation period at mu = 5: ${c.period} vs ${M.vdpPeriodLarge(5)}`); near(c.amp, 2.02, 0.03); }
  // 4. Lorenz
  near(M.hopfR(), 470 / 19, 1e-12);
  for (const r of [5, 28]) for (const p of M.lorenzFixed(r)) { const d = M.lorenzF(r)(p); near(Math.hypot(...d), 0, 1e-9); }
  { const a = M.lorenzEig(470 / 19 - 0.02), b = M.lorenzEig(470 / 19 + 0.02); ok(a.re < 0 && b.re > 0 && a.im > 9, 'complex pair at C+- crosses the imaginary axis at r_H'); }
  { const r = 28, e = M.lorenzEig(r), s = 10, b = 8 / 3;
    const P = (re, im) => { // evaluate lambda^3 + (s+b+1) lambda^2 + b(s+r) lambda + 2 s b (r-1) at re + i im
      const l = [re, im], m = (u, w) => [u[0] * w[0] - u[1] * w[1], u[0] * w[1] + u[1] * w[0]];
      const l2 = m(l, l), l3 = m(l2, l);
      return [l3[0] + (s + b + 1) * l2[0] + b * (s + r) * l[0] + 2 * s * b * (r - 1), l3[1] + (s + b + 1) * l2[1] + b * (s + r) * l[1]]; };
    near(Math.hypot(...P(e.real, 0)), 0, 1e-6); near(Math.hypot(...P(e.re, e.im)), 0, 1e-6);
    near(e.real, -13.8546, 1e-3); }
  { const zm = M.zMaxima(M.lorenzOrbit(28, [1, 1, 20], 20000, 0.01).slice(2000)); ok(zm.length > 100 && Math.min(...zm) > 28 && Math.max(...zm) < 49, 'Lorenz map maxima lie in (28, 49) at r = 28'); }
};
