// Compact objects: the Fermi-sphere mean kinetic energy has the limits 3x^2/10 and 3x/4; Landau's estimate gives a maximum
// mass of 1.75 Msun for mu_e = 2, scaling as mu_e^-2, above the Chandrasekhar 5.83/mu_e^2 = 1.456; light white dwarfs obey
// R ~ M^(-1/3) and no equilibrium exists above M_L. The TOV equations for an ideal neutron gas reproduce the
// Oppenheimer-Volkoff limit 0.71 Msun near 9.2 km, the SLy equation of state peaks near 2.05 Msun (Read et al. 2009),
// Newtonian stars of the same matter have no maximum below the neutron Chandrasekhar mass, and GR agrees with Newton at low
// compactness. Pulsar spin-down reproduces the Crab's 3.8e12 G, 1260 yr and 4.5e38 erg/s, and the pulse-width geometry
// closes: the beam edge sits exactly at the 10% intensity level.
module.exports = (M, { ok, near }) => {
  for (const x of [1e-3, 0.01, 0.05]) near(M.avgKin(x) / (0.3 * x * x), 1, 0.01);
  for (const x of [200, 1000]) near(M.avgKin(x) / (0.75 * x), 1, 0.01);
  near(M.avgKin(0.019999), M.avgKin(0.020001), 1e-6);   // series and closed form join
  near(M.landauMass(2), 1.7466, 0.002);
  near(M.landauMass(2.15) / M.landauMass(2), (2 / 2.15) ** 2, 1e-9);
  near(M.chandraMass(2), 1.456, 0.003);
  ok(M.landauMass(2) > M.chandraMass(2), 'the uniform-sphere estimate overshoots the exact limit');
  { const r1 = M.radiusOf(M.xEq(0.004, 2), 0.004, 2), r2 = M.radiusOf(M.xEq(0.032, 2), 0.032, 2); near(r1 / r2, 2, 0.02); }
  ok(!Number.isFinite(M.xEq(1.8, 2)) && Number.isFinite(M.xEq(1.7, 2)), 'equilibrium exists only below M_L');
  { const x = M.xEq(1, 2), h = 1e-5; near((M.energyPer(x * (1 + h), 1, 2) - M.energyPer(x * (1 - h), 1, 2)) / (2 * h * x), 0, 1e-6); }
  // neutron stars
  { const cv = M.curves(1); near(cv.max.M, 0.71, 0.01); near(cv.max.R, 9.2, 0.25); }
  { const cv = M.curves(0); near(cv.max.M, 2.05, 0.03); ok(cv.max.R > 9.5 && cv.max.R < 10.5, 'SLy maximum-mass radius near 10 km'); }
  { const cv = M.curves(1); let up = true; for (let i = 1; i < cv.nw.length; i++) if (cv.nw[i].M < cv.nw[i - 1].M) up = false; ok(up, 'Newtonian neutron-gas mass rises monotonically'); ok(cv.nw[cv.nw.length - 1].M < 5.73, 'below the neutron Chandrasekhar mass'); }
  { const E = M.EOS[1], g = M.star(E, 10 ** 13.5, true), n = M.star(E, 10 ** 13.5, false); ok(g.comp < 0.02, 'low compactness'); near(g.M / n.M, 1, 0.08); }
  { const s = M.star(M.EOS[0], 1e15, true, true); near(s.prof[s.prof.length - 1][3], 1, 1e-9); ok(s.prof.every((p, i) => i === 0 || p[1] <= s.prof[i - 1][1] + 1e-12), 'pressure falls outward'); }
  near(M.redshift(0), 0, 1e-15); near(M.redshift(4 / 9), 2, 1e-12);   // Buchdahl compactness gives z = 2
  // pulsars
  near(M.bField(0.0334, 4.21e-13) / 3.795e12, 1, 0.005);
  near(M.ageYr(0.0334, 4.21e-13), 1257, 3);
  near(M.edot(0.0334, 4.21e-13) / 4.457e38, 1, 0.005);
  { const al = 0.7, ze = 0.9, rho = 0.3, W = M.pulseWidth(al, ze, rho) * Math.PI / 180; near(M.cosPsi(W / 2, al, ze), Math.cos(rho), 1e-12); near(M.intensity(W / 2, al, ze, rho) - Math.exp(-Math.log(10) * ((Math.PI - rho) / rho) ** 2), 0.1, 1e-9); }
  ok(Number.isNaN(M.pulseWidth(0.3, 0.9, 0.2)) && Number.isFinite(M.pulseWidth(0.3, 0.45, 0.2)), 'the beam misses when |alpha - zeta| > rho');
  near(M.beamRho(1) * 180 / Math.PI, 1.5 * Math.sqrt(3e7 / (2.99792458e10 / (2 * Math.PI))) * 180 / Math.PI, 1e-9);
};
