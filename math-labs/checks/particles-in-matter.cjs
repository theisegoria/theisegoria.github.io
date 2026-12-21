// Particles in matter: the Bethe formula reproduces the PDG minimum-ionizing values (water 1.981, silicon 1.664,
// lead 1.122 MeV cm^2/g) near beta*gamma = 3 to 4, scales as z^2, and the density-effect parameters reproduce PDG's C-bar;
// proton CSDA ranges in water match NIST PSTAR (7.718, 15.77, 25.96 g/cm^2 at 100, 150, 200 MeV) and follow the
// Bragg-Kleeman power law; the Bragg peak sits just before the range; the shower gamma profile is normalized with its
// maximum at (a-1)/b, Molière radii match PDG; Cherenkov angles, thresholds and the cone geometry are exact.
module.exports = (M, { ok, near }) => {
  const [W, Si, Pb] = M.MATS, mu = M.HEAVY[0], pr = M.HEAVY[3];
  // minimum ionizing, published values (PDG Atomic and Nuclear Properties)
  for (const [m, v] of [[W, 1.981], [Si, 1.664], [Pb, 1.122]]) { const mi = M.minIonizing(mu.M, m); near(mi.S / v, 1, 0.015); ok(mi.bg > 2.5 && mi.bg < 4.2, 'minimum near beta gamma 3.5'); }
  // Sternheimer C-bar = 2 ln(I/hw_p) + 1 against PDG's tabulated 6.2018 (Pb) and 4.4355 (Si)
  near(M.sternheimer(Pb).Cb, 6.2018, 2e-3); near(M.sternheimer(Si).Cb, 4.4355, 2e-3);
  // density effect is continuous and vanishes below x0
  { const s = M.sternheimer(W); near(M.delta(10 ** (s.x0 - 1e-9), W), 0, 1e-6); near(M.delta(10 ** (s.x1 - 1e-9), W), M.delta(10 ** (s.x1 + 1e-9), W), 1e-6); ok(M.delta(0.5, W) === 0, 'no density effect at low speed'); }
  // 1/beta^2 at low speed, z^2 scaling, and the relativistic rise without density effect is larger
  { const a = M.bethe(0.2, pr.M, 1, W), b = M.bethe(0.2, M.HEAVY[4].M, 2, W) / 4; near(a / b, 1, 0.01); ok(M.bethe(0.1, pr.M, 1, W) > 3 * M.bethe(0.2, pr.M, 1, W), 'steep 1/beta^2 rise'); }
  // proton ranges against NIST PSTAR (I = 75 eV there, 79.7 eV here: ranges about 1 percent longer)
  for (const [E, R] of [[100, 7.718], [150, 15.77], [200, 25.96], [250, 37.94]]) { const r = M.protonRange(E); ok(r / R > 0.995 && r / R < 1.025, `PSTAR range ${E}`); }
  { const p = Math.log(M.protonRange(200) / M.protonRange(100)) / Math.LN2; ok(p > 1.7 && p < 1.82, 'Bragg-Kleeman exponent'); }
  near(M.protonRange(M.energyForRange(12)), 12, 1e-6);
  // stopping power against PSTAR at 10 and 100 MeV (45.67 and 7.289 MeV cm^2/g)
  near(M.bethe(M.bgOfT(10, pr.M), pr.M, 1, W) / 45.67, 1, 0.02); near(M.bethe(M.bgOfT(100, pr.M), pr.M, 1, W) / 7.289, 1, 0.015);
  // Bragg peak just before the range, well above the entrance dose
  for (const E of [70, 150, 230]) { const B = M.braggCurve(E, 240); ok(B.peakDepth < B.R && B.peakDepth > 0.95 * B.R, `peak before R at ${E}`); ok(B.ratio > 2.5 && B.ratio < 7, 'peak to entrance'); }
  // showers: profile normalized, maximum at (a-1)/b, containment monotone, Heitler depth, Molière radius (PDG: Pb 1.602, PbWO4 1.959 cm)
  for (const [E, m, ph] of [[10, 0, false], [100, 1, true], [3, 3, false]]) {
    const S = M.shower(E, m, ph); let I = 0; const h = 0.01; for (let t = h / 2; t < 200; t += h) I += S.prof(t) * h;
    near(I, 1, 2e-3); near(S.tmax, (S.a - 1) / S.b, 1e-12);
    let best = 0, arg = 0; for (let t = 0.01; t < 60; t += 0.01) if (S.prof(t) > best) { best = S.prof(t); arg = t; }
    near(arg, S.tmax, 0.02); near(S.contained(S.t95), 0.95, 2e-3); near(S.heitlerX, Math.log((E * 1000) / S.Ec), 1e-12);
  }
  near(M.shower(10, 0, false).RM, 1.602, 0.01); near(M.shower(10, 1, false).RM, 1.959, 0.01);
  near(Math.exp(M.lgamma(5)), 24, 1e-9); near(M.gammaP(1, 2), 1 - Math.exp(-2), 1e-12);
  // Cherenkov: angle, saturation, threshold, yield
  const L0 = M.LIGHT;
  near(M.cherenkov(1e4, L0[1].M, 1.333).theta, Math.acos(1 / 1.333), 1e-6);
  for (const P of L0) { const pt = M.cherenkov(1, P.M, 1.333).thresholdP; ok(!M.cherenkov(pt * 0.999, P.M, 1.333).on && M.cherenkov(pt * 1.001, P.M, 1.333).on, 'threshold'); }
  near(M.cherenkov(1, L0[1].M, 1.333).theta * 180 / Math.PI, 41.03, 0.02);
  near(M.cherenkov(1e4, L0[0].M, 1.333).yieldPerCm, 369.81 * (1239.84198 / 300 - 1239.84198 / 600) * (1 - 1 / 1.333 ** 2), 1e-6);
  // cone geometry: a vertical track's floor hits lie between (h - ell) tan(theta) and h tan(theta)
  { const th = 0.6, h = M.coneHits([0, 0, 1.7], [0, 0, -1], th, 0.6, 5).filter((x) => x.floor), rr = h.map((x) => Math.hypot(x.p[0], x.p[1]));
    ok(h.length > 0 && Math.min(...rr) >= 1.1 * Math.tan(th) - 1e-9 && Math.max(...rr) <= 1.7 * Math.tan(th) + 1e-9, 'ring radii');
    h.forEach((x) => near(Math.hypot(x.p[0] - x.from[0], x.p[1] - x.from[1]) / (x.from[2] - x.p[2]), Math.tan(th), 1e-9)); }
};
