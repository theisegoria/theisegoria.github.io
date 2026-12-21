// Black holes: circular orbits are extrema of the effective potential, the ISCO at 6M with E = sqrt(8/9), a circular
// orbit stays circular under integration, the radial period of a nearly circular orbit and its precession, energy
// conservation along an integrated orbit; exact light deflection against the weak and strong-field limits and against
// the integrated ray, b_c = 3 sqrt 3; Hawking temperature, lifetime and the scaling laws in SI.
module.exports = (M, { ok, near }) => {
  // effective potential and circular orbits
  for (const Lm of [3.7, 4, 5]) { const c = M.circular(Lm), h = 1e-5;
    for (const r of [c.stable, c.unstable]) near((M.veff(r + h, Lm) - M.veff(r - h, Lm)) / (2 * h), 0, 1e-8);
    ok(M.veff(c.stable + 0.1, Lm) > M.veff(c.stable, Lm) && M.veff(c.unstable + 0.1, Lm) < M.veff(c.unstable, Lm), 'minimum stable, maximum unstable'); }
  { const c = M.circular(Math.sqrt(12)); near(c.stable, 6, 1e-6); near(c.unstable, 6, 1e-6); near(Math.sqrt(M.veff(6, Math.sqrt(12))), Math.sqrt(8 / 9), 1e-12); }
  ok(M.circular(3.4) === null, 'no circular orbits below L = sqrt(12) M');
  near(M.veff(4, 4), 1, 1e-12);
  { const o = M.orbit(4, 12, 6 * Math.PI); ok(o.fate === 'bound' && Math.max(...o.pts.map((p) => Math.abs(p[0] - 12))) < 1e-6, 'a circular orbit stays circular'); }
  { // nearly circular: radial period in phi is 2 pi / sqrt(1 - 6M/r)
    const r = 12, Lm = Math.sqrt((r * r) / (r - 3)), o = M.orbit(Lm, r * 0.999, 8 * Math.PI, 0.002);
    near((o.apo[1] - o.apo[0]) / (2 * Math.PI / Math.sqrt(1 - 6 / r)), 1, 2e-3);
    near(M.precessCircular(r), 2 * Math.PI * (Math.SQRT2 - 1), 1e-12); }
  { // energy conservation: (dr/dtau)^2 + V = E^2 along the integrated path
    const Lm = 4, o = M.orbit(Lm, 8, 4 * Math.PI, 0.004), tau = M.properTimes(o, Lm), i = 1200, dr = (o.pts[i + 1][0] - o.pts[i - 1][0]) / (tau[i + 1] - tau[i - 1]);
    near(dr * dr + M.veff(o.pts[i][0], Lm), o.E2, 2e-5);
    near(o.peri[0] - 2 * Math.PI, 2.8135, 2e-3); near(Math.max(...o.pts.map((p) => p[0])), 20.94, 0.01); }
  ok(M.orbit(3.2, 10).fate === 'plunge', 'below the ISCO angular momentum the particle plunges');
  ok(M.orbit(4.5, 5.0).fate !== 'bound', 'released inside the barrier peak, the orbit is not bound');
  { const o = M.orbit(6, 200 / 3); ok(o.peri.length > 0, 'weak field orbit'); }
  near(M.precessWeak(1000) / ((6 * Math.PI) / 1e6), 1, 1e-12);
  // light
  near(M.BC, 3 * Math.sqrt(3), 1e-15);
  near(M.deflection(1e4) / (4 / 1e4), 1, 5e-4);
  near(M.deflection(60), M.deflectionWeak(60), 3e-5);
  near(M.deflection(M.BC * (1 + 1e-5)), M.deflectionStrong(M.BC * (1 + 1e-5)), 1e-3);
  near(M.deflection(6), 1.71938831, 1e-6);
  for (const b of [5.3, 7, 12, 25]) near(M.deflectionFast(b), M.deflection(b), 2e-5);
  { const r = M.lightRay(8); ok(r.fate === 'escape', 'b = 8 escapes'); near(r.phiEnd - Math.PI, M.deflection(8), 3e-3); }
  ok(M.lightRay(5.1).fate === 'capture' && M.lightRay(5.3).fate === 'escape', 'capture exactly below b_c');
  near(1 / M.turnU(M.BC * (1 + 1e-9)), 3, 1e-3);
  // Hawking radiation
  near(M.hawkingT(M.MSUN), 6.1687e-8, 1e-11);
  near(M.evapTime(M.MSUN) / M.YR / 2.097e67, 1, 1e-3);
  near(M.hawkingT(1e12) * 1e12, M.hawkingT(1) , 1e-6 * M.hawkingT(1));
  near(M.evapTime(2e10) / M.evapTime(1e10), 8, 1e-9);
  near(M.hawkingPower(1e12) * M.evapTime(1e12) / (1e12 * M.C ** 2), 1 / 3, 1e-12);   // P t_ev = M c^2 / 3: the power climbs as the hole shrinks
  near(M.massForT(M.TCMB) / 4.5016e22, 1, 1e-3);
  near(M.massForTime(M.AGE) / 1.7294e11, 1, 1e-3);
  near(M.schwarzschildR(M.MSUN), 2954.0, 0.5);
};
