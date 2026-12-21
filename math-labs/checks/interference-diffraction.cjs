// Interference and diffraction. Bessel approximations against their power series and their known zeros; the grating
// factor peaks at N^2 (normalized 1) on the orders, vanishes at the first zero phi = 2 pi / N and its width matches
// lambda / (N d cos theta); the sodium doublet needs lambda/dlambda = 987 and at 600 lines/mm in second order the lines
// are 3.5 arcmin apart; Fraunhofer first zeros at lambda/a (square), 1.2197 lambda/D (Airy), narrower for the annulus,
// fringes at lambda/2s for two holes; 83.78% of the Airy power and 90.28% of the slit power lie in the central lobe;
// Fresnel on axis: 4 sin^2(pi N_F / 2) behind a hole and exactly 1 behind a disk (Poisson spot), and the hole pattern
// tends to the Airy pattern as N_F -> 0.
module.exports = (M, { ok, near }) => {
  const series = (x, nu) => { let s = 0; for (let k = 0; k < 60; k++) { let f = 1; for (let j = 1; j <= k; j++) f *= j; let g = 1; for (let j = 1; j <= k + nu; j++) g *= j; s += ((-1) ** k * (x / 2) ** (2 * k + nu)) / (f * g); } return s; };
  for (const x of [0.3, 1, 2.5, 3.2, 6, 9.5]) { near(M.J0(x), series(x, 0), 2e-7); near(M.J1(x), series(x, 1), 2e-7); }
  near(M.J0(2.404825558), 0, 2e-7); near(M.J1(3.831705970), 0, 2e-7); near(M.J1(-1), -M.J1(1), 1e-15);
  // grating factor
  for (const N of [2, 7, 100]) {
    near(M.gratingFactor(N, 2 * Math.PI * 3), 1, 1e-9); near(M.gratingFactor(N, (2 * Math.PI) / N), 0, 1e-12);
    // sum of phasors equals the closed form
    const phi = 0.37; let re = 0, im = 0; for (let k = 0; k < N; k++) { re += Math.cos(k * phi); im += Math.sin(k * phi); }
    near((re * re + im * im) / (N * N), M.gratingFactor(N, phi), 1e-12);
  }
  // line half-width: the first zero sits lambda/(N d cos theta) from the peak
  { const lam = 589, d = 1e6 / 600, N = 600, th = M.orderAngle(2, lam, d), w = M.lineHalfWidth(lam, N, d, th);
    near(M.gratingI(Math.sin(th + w), lam, N, d, 0.4 * d), 0, 2e-5);
    near(th * 180 / Math.PI, 44.98, 0.02);
    const sep = M.orderAngle(2, M.NA_D[1][0], d) - M.orderAngle(2, M.NA_D[0][0], d); near(sep * 180 * 60 / Math.PI, 3.49, 0.02);
    near(M.dispersion(2, d, th) * 0.597, sep, 2e-5); }
  near(M.resolvingNeeded(), 987.09, 0.05);
  ok(M.orderAngle(3, 589, 1e6 / 600) === null, 'third order of sodium is beyond 90 degrees at 600 lines/mm');
  // Fraunhofer first zeros (f in units of 1/a)
  near(M.firstZero(0), 1, 2e-4); near(M.firstZero(1), 5, 2e-4); near(M.firstZero(2), 1.21967, 2e-4); near(M.firstZero(4), 0.5, 2e-4);
  ok(M.firstZero(3) < M.firstZero(2), 'the obstructed aperture has a narrower central disk');
  near(M.encircled(2, M.firstZero(2)), 1 - M.J0(3.8317) ** 2 - M.J1(3.8317) ** 2, 2e-3);
  near(M.encircled(2, M.firstZero(2)), 0.8378, 2e-3);
  near(M.slitLobe(), 0.9028, 1e-3);
  ok(M.encircled(3, M.firstZero(3)) < M.encircled(2, M.firstZero(2)), 'the annulus puts less power in the central disk');
  near(M.fraun(2, 1, 0, 0), 1, 1e-12); near(M.fraun(3, 1, 0, 0), 1, 1e-12);
  // Fresnel on axis
  const a = 1e-3, lam = 633e-9;
  for (const z of [0.3, 0.79, 1.58, 3.2]) {
    const NF = (a * a) / (lam * z);
    near(M.fresnelI(0, a, lam, z, 0), M.onAxisHole(NF), 3e-3);
    near(M.fresnelI(1, a, lam, z, 0), 1, 2e-3);
  }
  near(M.onAxisHole(1), 4, 1e-12); near(M.onAxisHole(2), 0, 1e-12);
  // far field limit: at N_F = 0.05 the hole's profile is the Airy pattern, first zero at r = 1.22 lambda z / (2a)
  { const z = (a * a) / (lam * 0.05), r1 = (1.21967 * lam * z) / (2 * a);
    near(M.fresnelI(0, a, lam, z, r1) / M.fresnelI(0, a, lam, z, 0), 0, 2e-3);
    near(M.fresnelI(0, a, lam, z, r1 / 2) / M.fresnelI(0, a, lam, z, 0), M.jinc(Math.PI * 1.21967 / 2) ** 2, 3e-3); }
  // Babinet: hole + disk amplitudes add to the open beam
  { const U = M.fresnelU(a, lam, 1, 0.8e-3); near(M.fresnelI(1, a, lam, 1, 0.8e-3), (1 - U[0]) ** 2 + U[1] ** 2, 1e-12); }
};
