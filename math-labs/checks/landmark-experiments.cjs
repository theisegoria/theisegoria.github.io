// Landmark experiments: Millikan's published slope gives h = 6.57e-27 erg s (and 6.61e-34 J s with today's e), the sodium
// work function 1.81 eV, the retarding-curve model 1 - x + x ln x (ends, smoothness, monotone), a least-squares fit that
// recovers the line; Franck-Hertz maxima spaced by the excitation energy, no current below the retarding energy, the
// 253.7 nm line; Compton's shift h/mc = 0.02426 A, energy and momentum conserved in the collision, the shift independent
// of the incident wavelength, and Compton's 1923 measurements within their errors of the theory.
module.exports = (M, { ok, near }) => {
  const DEG = Math.PI / 180;
  // Millikan 1916
  near(M.millikanH(), 6.57e-27, 0.01e-27);
  near(M.QE * M.MIL.slope, 6.6138e-34, 0.001e-34);
  ok(Math.abs(M.QE * M.MIL.slope / M.H - 1) < 0.005, "Millikan's slope is within half a percent of today's h/e");
  near(M.MIL.slope * M.MIL.nu0, 1.812, 0.001);
  near(M.CL / M.MIL.nu0 * 1e10, 6829, 1);   // Millikan rounded to 6800 A
  near(M.collect(0, 2), 1, 1e-15); near(M.collect(2, 2), 0, 1e-15); near(M.collect(-1, 2), 1, 1e-15); near(M.collect(1, 0), 0, 1e-15);
  near((M.collect(1.999999, 2) - M.collect(1.999998, 2)) / 1e-6, 0, 1e-4);
  { let prev = 2, mono = true; for (let V = 0; V <= 2; V += 0.01) { const c = M.collect(V, 2); if (c > prev + 1e-15) mono = false; prev = c; } ok(mono, 'the retarding curve falls monotonically'); }
  { const xs = M.MIL.lines.map((l) => M.nuOf(l)), F = M.lineFit(xs, xs.map(M.millikanV0)); near(F.b, M.MIL.slope, 1e-24); near(-F.a / F.b, M.MIL.nu0, 1e3); }
  near(M.millikanV0(M.nuOf(2535)), 3.07, 0.01);
  // Franck-Hertz
  { const pk = M.fhPeaks(1.5, 2.0); ok(pk.length >= 4, 'several maxima below 30 V');
    for (let i = 1; i < pk.length; i++) near(pk[i] - pk[i - 1], M.FH.Ea, 0.1);
    const fl = M.fhFalls(1.5, 2.0); ok(fl.length === pk.length, 'one fall after each maximum');
    for (let i = 1; i < fl.length; i++) near(fl[i] - fl[i - 1], M.FH.Ea, 0.015);
    fl.forEach((u, i) => near(u, 2.0 + (i + 1) * M.FH.Ea, 0.05)); fl.forEach((u, i) => ok(u > pk[i], 'each maximum comes before its fall'));
    const pk2 = M.fhPeaks(1.5, 0.5); near(pk[0] - pk2[0], 1.5, 0.02); }
  near(M.fhCollect(0.4, 1.5), 0, 1e-5);
  near(M.fhCollect(3.5, 1.5, 4.886, 0.01), 1, 1e-6);
  near(M.fhCollect(5.5, 1.5, 4.886, 0.01), 0, 1e-6);
  near(M.fhCollect(7.5, 1.5, 4.886, 0.01), 1, 1e-6);
  near(M.erf(1), 0.8427007929, 2e-7); near(M.erf(-0.5), -0.5204998778, 2e-7);
  { const P = M.fhPath(12); ok(P.n === 2, 'two collisions at 12 eV'); near(P.r, 12 - 2 * 4.886, 1e-12); near(P.xs[0], 4.886 / 12, 1e-12); }
  near(M.HC / M.FH.Ea / 10, 253.75, 0.1);
  ok(Math.abs(M.FH.published - M.FH.Ea) < 0.05, 'Franck and Hertz 4.9 V agrees with 4.886 eV');
  // Compton
  near(M.LC, 0.0242631, 1e-6); near(M.shift(Math.PI / 2), M.LC, 1e-12); near(M.shift(Math.PI), 2 * M.LC, 1e-12);
  for (const d of [30, 90, 135]) near(M.shift(d * DEG), 0.0484 * Math.sin(d * DEG / 2) ** 2, 2e-4);
  for (const [lam0, d] of [[0.708, 90], [0.022, 135], [1.542, 60]]) {
    const C = M.compton(lam0, d * DEG), th = d * DEG, phi = C.phi;
    near(C.E0, C.E1 + C.K, 1e-9 * C.E0);
    // momentum (in eV/c): along the beam and across it
    const pe = Math.sqrt((C.K + M.MEC2) ** 2 - M.MEC2 ** 2);
    near(C.E0, C.E1 * Math.cos(th) + pe * Math.cos(phi), 1e-7 * C.E0);
    near(0, C.E1 * Math.sin(th) - pe * Math.sin(phi), 1e-7 * C.E0);
  }
  near(M.compton(0.708, 1).dl, M.compton(0.209, 1).dl, 1e-15);
  ok(Math.abs(M.COMPTON.at90 - M.COMPTON.lam0 - M.LC) < 0.003, 'Compton 1923: 0.022 A at 90 degrees against 0.0243 A');
  M.COMPTON.gamma.forEach(([d, l]) => ok(Math.abs(l - M.COMPTON.gamma0 - M.shift(d * DEG)) < 0.006, `gamma-ray shift at ${d} degrees`));
  near(M.bragg(0.708) / DEG, 6.71, 0.01);
  near(M.formC(0), 6, 1e-12);
  { const S = M.spectrum(0.708, Math.PI / 2); ok(S.f(0.708) > 0.3 && S.f(S.l1) > 0.3, 'both lines visible at 90 degrees'); }
};
