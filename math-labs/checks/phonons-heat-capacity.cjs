// Phonons: diatomic-chain limits (zone center, zone edge, no gap for equal masses, long-wave sound speed), the modes
// satisfy the equations of motion, the optical mode keeps the center of mass still; Debye and Einstein limits
// (Dulong-Petit, T^3 law, 1 - x^2/12, 1 - 1/(20 t^2)), C = dU/dT, Planck integral pi^4/15, radiation constant,
// copper's worked numbers and the photon catch-up temperature (3 n k / a)^(1/3).
module.exports = (M, { ok, near }) => {
  const PI = Math.PI;
  for (const mu of [1, 1.5, 2, 3.7, 5]) {
    const d0 = M.disp(0, mu), d1 = M.disp(PI, mu);
    near(d0.wa, 0, 1e-12); near(d0.wo, Math.sqrt(2 * (1 + 1 / mu)), 1e-12);
    near(d1.wa, Math.sqrt(2 / mu), 1e-9); near(d1.wo, Math.sqrt(2), 1e-9);
    const q = 1e-4; near(M.disp(q, mu).wa / q, Math.sqrt(1 / (2 * (1 + mu))), 1e-6);
    for (const qq of [0.3, 1.1, 2.2, 3.0]) for (const br of [0, 1]) ok(M.residual(qq, mu, br) < 1e-10, 'mode solves the equations of motion');
    const m0 = M.mode(1e-6, mu, 1); near(m0.u[0] + mu * m0.v[0], 0, 1e-6);
    ok(M.disp(2.2, mu).wa < M.disp(2.2, mu).wo, 'acoustic below optical');
  }
  near(M.disp(PI, 1).wa, M.disp(PI, 1).wo, 1e-6);   // equal masses: the gap closes
  { const d = M.disp(PI / 2, 2); near(d.wa, (Math.sqrt(5) - 1) / 2, 1e-12); near(d.wo, (Math.sqrt(5) + 1) / 2, 1e-12); near(M.groupV(PI / 2, 2, 0), 0.3618, 1e-4); }
  { const m = M.mode(PI, 2, 0); ok(Math.hypot(...m.u) < 1e-9, 'zone-edge acoustic: light atoms at rest'); const o = M.mode(PI, 2, 1); ok(Math.hypot(...o.v) < 1e-9, 'zone-edge optical: heavy atoms at rest'); }
  // heat capacities
  near(M.cDeb(50), 1 - 1 / (20 * 2500), 2e-7); near(M.cEin(50), 1 - 1 / (12 * 2500), 2e-7);
  near(M.cDeb(0.01) * 3 * M.RGAS, ((12 * PI ** 4) / 5) * M.RGAS * 1e-6, 1e-9);
  near(((12 * PI ** 4) / 5) * M.RGAS, 1943.77, 0.01);
  ok(M.cEin(0.05) < 1e-5 && M.cDeb(0.05 / M.TH_E * 1) > 1e-4, 'Einstein freezes out exponentially, Debye only as a power');
  for (const t of [0.05, 0.2, 0.7, 2]) { const h = 1e-4; near((M.uDeb(t + h) - M.uDeb(t - h)) / (2 * h), 3 * M.cDeb(t), 2e-5); }
  near(M.simpson((x) => (x < 1e-9 ? 0 : x ** 3 / Math.expm1(x)), 0, 60, 4000), PI ** 4 / 15, 1e-8);
  near(M.planckFrac(1e3), 1, 1e-12); ok(M.planckFrac(1) < 0.036 && M.planckFrac(1) > 0.033, 'small cutoff keeps little of the spectrum');
  near(M.A_RAD * 1e16, 7.5657, 1e-3);
  // copper
  { const cu = M.MATS[3]; near(M.cDeb(10 / 343) * 3 * M.RGAS, 0.04817, 1e-4); near(M.cDeb(100 / 343) * 3 * M.RGAS, 14.77, 0.01); near(M.cDeb(300 / 343) * 3 * M.RGAS, 23.39, 0.01);
    near(M.vDebye(cu), 2625, 1); near(M.uPhonon(300, cu) / 1e8, 6.674, 0.002); near(M.uPhoton(300) * 1e6, 6.128, 0.002); near(M.planckFrac(343 / 300), 0.0488, 2e-4);
    near(M.uPhonon(1, cu) / M.uPhoton(1), 1.5 * (M.C0 / M.vDebye(cu)) ** 3, 1e9);
    const Tc = M.crossT(cu); ok(Math.abs(Tc / Math.cbrt((3 * cu.n * M.KB) / M.A_RAD) - 1) < 0.01, 'photon catch-up temperature'); }
};
