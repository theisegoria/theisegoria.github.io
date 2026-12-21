// Path integrals: the free two-leg action and its stationary point; the y-integral of exp(iS/h) approaches the Fresnel
// value sqrt(pi h/2) e^{i pi/4}; composing short-time kernels is exact for a free particle and converges to Mehler's
// propagator as 1/N^2 for the oscillator; Mehler composes with itself (semigroup) and satisfies the Schroedinger equation;
// the two-corner action is stationary on the classical trajectory, free and in gravity; patch weights fall off the path.
module.exports = (M, { ok, near }) => {
  near(M.S1(0.5, 1), 0.5, 1e-15); near(M.S1(1.2, 1), 1.48, 1e-12); near(M.S1(1.2, 1) - M.S1(0.5, 1), 2 * 0.7 ** 2, 1e-12);
  { const s = M.spiral(0.2, 1, 40000, 12); near(Math.hypot(...s.total), s.exact, 6e-3); near(Math.atan2(s.total[1], s.total[0]), Math.PI / 4, 0.02); near(s.exact, Math.sqrt(0.1 * Math.PI), 1e-12);
    const t = M.spiral(0.2, 1); near(Math.hypot(...t.total), 0.588, 2e-3); }
  // free particle: composing short-time kernels (no potential) reproduces the exact free propagator for any N
  { const free = (e) => ({ a: 1 / (2 * e), b: -1 / e, g: 1 / (2 * e), m: 1 / Math.sqrt(2 * Math.PI * e), p: -Math.PI / 4 });
    let K = free(0.25); for (let i = 1; i < 4; i++) K = M.compose(free(0.25), K); const E = free(1);
    near(K.a, E.a, 1e-12); near(K.b, E.b, 1e-12); near(K.g, E.g, 1e-12); near(K.m, E.m, 1e-12); near(K.p, E.p, 1e-12); }
  // oscillator: second-order convergence and agreement with Mehler
  { const e8 = M.kerr(1.2, 8, 0.5), e16 = M.kerr(1.2, 16, 0.5), e32 = M.kerr(1.2, 32, 0.5); near(e8 / e16, 4, 0.05); near(e16 / e32, 4, 0.02); ok(M.kerr(1.2, 64, 0.5) < 3e-4, 'converges');
    near(M.kerr(1.2, 4, 0.5), 0.0653, 2e-4); near(M.kerr(1.2, 16, 0.5), 0.00409, 2e-5);
    const z = M.evalK(M.mehler(1.2), 1, 0.5); near(z[0], 0.1952, 1e-4); near(z[1], -0.3642, 1e-4); near(M.mehler(1.2).m, 0.41323, 1e-5); }
  // Mehler semigroup: K(T1+T2) = K(T2) o K(T1)
  { const A = M.compose(M.mehler(0.7), M.mehler(0.5)), B = M.mehler(1.2); near(A.a, B.a, 1e-12); near(A.b, B.b, 1e-12); near(A.g, B.g, 1e-12); near(A.m, B.m, 1e-12); near(((A.p - B.p) % (2 * Math.PI)), 0, 1e-12); }
  // Mehler solves i dK/dT = -1/2 K'' + 1/2 x^2 K at a sample point
  { const K = (Tt, x) => M.evalK(M.mehler(Tt), x, 0.4), Tt = 0.9, x = 0.7, d = 1e-4;
    const dT = K(Tt + d, x).map((u, i) => (u - K(Tt - d, x)[i]) / (2 * d)), xx = K(Tt, x + d).map((u, i) => (u - 2 * K(Tt, x)[i] + K(Tt, x - d)[i]) / (d * d)), k0 = K(Tt, x);
    const lhs = [-dT[1], dT[0]], rhs = [-0.5 * xx[0] + 0.5 * x * x * k0[0], -0.5 * xx[1] + 0.5 * x * x * k0[1]]; near(lhs[0], rhs[0], 1e-5); near(lhs[1], rhs[1], 1e-5); }
  // two corners: stationary point, classical trajectory, actions, gradient zero
  for (const grav of [false, true]) {
    const [a, b] = M.stat3(grav), d = 1e-6; near(a, M.classical3(grav, 1 / 3), 1e-12); near(b, M.classical3(grav, 2 / 3), 1e-12);
    near((M.S3(a + d, b, grav) - M.S3(a - d, b, grav)) / (2 * d), 0, 1e-6); near((M.S3(a, b + d, grav) - M.S3(a, b - d, grav)) / (2 * d), 0, 1e-6);
    ok(M.S3(a + 0.3, b - 0.2, grav) > M.S3(a, b, grav), 'stationary point is a minimum');
  }
  near(M.S3(1 / 3, 2 / 3, false), 0.5, 1e-12); near(M.S3(1.3, 0.2, false), 5.31, 1e-12); near(M.S3(1, 4 / 3, true), -23 / 6, 1e-12);
  { const dS = M.S3(1 / 3 + 0.4, 2 / 3 - 0.3, false) - 0.5; near(dS, 3 * (0.16 + 0.12 + 0.09), 1e-12); }
  near(M.patch(1.3, 0.2, 0.5, false), 0.378, 2e-3); ok(M.patch(1.3, 0.2, 0.1, false) < 0.02, 'far patch cancels for small h'); ok(M.patch(1 / 3, 2 / 3, 0.5, false) > 0.99, 'classical patch is coherent');
};
