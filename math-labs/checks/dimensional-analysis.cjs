// Dimensional analysis. (1) The pendulum: K(1/sqrt 2) = Gamma(1/4)^2 / (4 sqrt pi) (published value 1.854074677301372),
// Phi(0+) = 2 pi, T/T0 = 1.180340599 at 90 degrees, the AGM period agrees with the period found by integrating
// theta'' = -sin theta with RK4, the small-amplitude series holds to O(theta^6), energy is conserved along the swing,
// periods scale as sqrt(L/g) and do not depend on the mass. (2) Buckingham pi: every basis group is dimensionless (D x = 0),
// the number of basis groups is n - rank D for all four problems, the null space computed by elimination has the same
// dimension and is spanned by the basis, and the water-wave matrix has rank 2. (3) Ships: Froude scaling makes the Froude
// numbers equal and divides the Reynolds number by lambda^{3/2} (same water); the ITTC line gives 0.003 at Re = 1e7; the
// Kelvin crest curves are stationary points of the phase with phase 2 pi n, and their envelope makes the angle
// arcsin(1/3) = 19.47 degrees with the track; the transverse wavelength on the track is 2 pi U^2/g.
module.exports = (M, { ok, near, values }) => {
  // 1. pendulum
  near(M.ellipK(Math.SQRT1_2), 1.854074677301372, 1e-13);
  near(M.ellipK(0), Math.PI / 2, 1e-15);
  near(M.Phi(1e-9), 2 * Math.PI, 1e-12);
  near(M.Phi(Math.PI / 2) / (2 * Math.PI), 1.180340599016096, 1e-12);
  for (const d of [10, 45, 90, 135, 170]) {
    const th = (d * Math.PI) / 180, rk = M.periodRK(th, 5e-4);
    ok(Math.abs(rk - M.Phi(th)) < 1e-7, `RK4 period at ${d} degrees (${rk}) equals 4K(sin theta0/2) (${M.Phi(th)})`);
  }
  { const th = 0.2, err = Math.abs(M.Phi(th) - M.PhiSeries(th)); ok(err < 2 * Math.PI * th ** 6 * 0.01 && err > 0, `series to theta^4 is accurate to O(theta^6) (error ${err})`); }
  { const sw = M.swing(2.0, 3 * M.Phi(2.0), 600), e0 = M.energy(2.0, 0); ok(sw.every((p) => Math.abs(M.energy(p[1], p[2]) - e0) < 1e-8), 'energy is conserved along the RK4 swing');
    ok(Math.abs(sw[600][1] - 2.0) < 1e-6, 'after three periods the pendulum is back at its amplitude'); }
  near(M.period(4, 9.81, 1) / M.period(1, 9.81, 1), 2, 1e-12);
  near(M.period(1, 1.62, 1) / M.period(1, 9.81, 1), Math.sqrt(9.81 / 1.62), 1e-12);
  ok(M.bobRadius(8) / M.bobRadius(1) > 1.999 && M.bobRadius(8) / M.bobRadius(1) < 2.001, 'bob radius scales as the cube root of the mass');

  // 2. null spaces
  M.PROBS.forEach((P, i) => {
    const D = M.dimMatrix(P), r = M.rank(D), n = P.vars.length;
    ok(P.basis.every((x) => M.matVec(D, x).every((d) => d === 0)), `problem ${i}: basis groups are dimensionless`);
    ok(P.basis.length === n - r, `problem ${i}: ${P.basis.length} groups = n - r = ${n} - ${r}`);
    const N = M.nullBasis(D); ok(N.length === n - r && N.every((x) => M.matVec(D, x).every((d) => Math.abs(d) < 1e-12)), `problem ${i}: elimination null space has dimension n - r`);
    ok(M.rank(N.concat(P.basis)) === n - r, `problem ${i}: the basis spans the null space`);
  });
  values([0, 1, 2, 3].map((i) => M.rank(M.dimMatrix(M.PROBS[i]))), [3, 3, 3, 2]);
  values(M.combo(M.PROBS[1], 1, 2), [1, 1, 0, 0, -2]);

  // 3. ships
  { const Us = 9.26, lam = 25, Um = M.froudeSpeed(Us, lam); near(M.froude(Um, 150 / lam), M.froude(Us, 150), 1e-12);
    near(M.reynolds(Us, 150, 1e-6) / M.reynolds(Um, 150 / lam, 1e-6), lam ** 1.5, 1e-9); }
  near(M.ittc(1e7), 0.003, 1e-15);
  { const U = 1.7, l0 = M.lambda0(U), h = 1e-6;
    for (const [n, t] of [[1, 0.3], [2, -0.7], [3, 1.1]]) {
      const [x, y] = M.crest(n, l0, t), ph = M.kelvinPhase(x, y, t, U), dph = (M.kelvinPhase(x, y, t + h, U) - M.kelvinPhase(x, y, t - h, U)) / (2 * h);
      ok(Math.abs(ph - 2 * Math.PI * n) < 1e-9 && Math.abs(dph) < 1e-6, `Kelvin crest n = ${n}: phase 2 pi n and stationary in the wave angle`);
    }
    let mx = 0; for (let i = 1; i < 20000; i++) { const t = (i / 20000) * (Math.PI / 2), [x, y] = M.crest(1, l0, t); mx = Math.max(mx, y / x); }
    near(Math.atan(mx), M.WEDGE, 1e-7); near((M.WEDGE * 180) / Math.PI, 19.47122063449069, 1e-10);
    near(M.crest(4, l0, 0)[0], 4 * 2 * Math.PI * U * U / 9.81, 1e-12); }
  near(M.wigley(0, 0, 2, 0.2, 0.125), 0.1, 1e-15); ok(M.wigley(1, -0.05, 2, 0.2, 0.125) === 0 && M.wigley(0.3, -0.125, 2, 0.2, 0.125) === 0, 'the Wigley hull closes at the bow and at the keel');
};
