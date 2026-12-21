// Feynman diagrams: the angular distribution of e+e- -> mu+mu- integrates to the total cross section, QED gives 86.8 nb/s
// at alpha = 1/137 and no asymmetry, the Z peak is near 2 nb with A_FB changing sign across it; Mott reduces to Rutherford at
// small angles and vanishes at 180 deg for beta -> 1; Rutherford scales as Z^2/sin^4; Compton kinematics and the Compton edge
// of 662 keV, Klein-Nishina integrates to its closed form, reduces to Thomson (0.665 b) at low energy and to 0.256 b at 662 keV.
module.exports = (M, { ok, near }) => {
  const PI = Math.PI;
  for (const [rs, ew] of [[20, 1], [58, 1], [91.1876, 1], [120, 1], [35, 0]]) {
    let s = 0; const n = 4000; for (let i = 0; i < n; i++) { const c = -1 + (2 * (i + 0.5)) / n; s += M.eeDiff(rs, c, ew) * 2 * PI * (2 / n); }
    near(s / M.eeCoef(rs, ew).sig, 1, 1e-6);
    let fb = 0; for (let i = 0; i < n; i++) { const c = -1 + (2 * (i + 0.5)) / n; fb += Math.sign(c) * M.eeDiff(rs, c, ew) * 2 * PI * (2 / n); }
    near(fb / M.eeCoef(rs, ew).sig, M.eeCoef(rs, ew).afb, 1e-6);
  }
  near(M.eeCoef(10, 0).qed * 100 * (128.9 / 137.036) ** 2, 86.8, 0.1); near(M.eeCoef(35, 0).afb, 0, 1e-15);
  { const k = M.eeCoef(M.MZ, 1); near(k.sig, 1.983, 0.005); near(Math.sqrt(k.ab2), M.MZ / M.GZ, 1e-9); }
  ok(M.eeCoef(58, 1).afb < -0.3 && M.eeCoef(130, 1).afb > 0.5, 'A_FB negative below the Z and positive above');
  // Mott and Rutherford
  near(M.mott(100, 79, 0.02) / M.ruth(100, 79, 0.02), 1, 1e-4); ok(M.mott(1e4, 79, PI) / M.ruth(1e4, 79, PI) < 1e-8, 'no backscattering at beta -> 1');
  near(M.mottF(0.01, PI), 1 - M.kin(0.01).beta ** 2, 1e-12);
  near(M.ruth(100, 79, PI / 2), 1.2810, 1e-3); near(M.ruth(50, 2, 1) / M.ruth(50, 1, 1), 4, 1e-12);
  near(M.ruth(5, 6, 0.4) / M.ruth(5, 6, 0.8), Math.sin(0.4) ** 4 / Math.sin(0.2) ** 4, 1e-9);
  near(M.qT(100, PI / 2), 2 * M.kin(100).p * Math.SQRT1_2, 1e-12);
  // Compton
  const k = 662 / (M.ME * 1000);
  near(662 * M.eRatio(k, PI / 2), 288.39, 0.02); near(M.edge(662), 477.65, 0.02);
  near(M.kn(1e-9, 0.7) / M.thomson(0.7), 1, 1e-6); near(M.SIGT, 0.66525, 1e-4); near(M.sigKN(1e-5) / M.SIGT, 1, 1e-4);
  for (const kap of [0.05, 0.5, 1.2955, 5, 40]) { let s = 0; const n = 6000; for (let i = 0; i < n; i++) { const t = (PI * (i + 0.5)) / n; s += M.kn(kap, t) * 2 * PI * Math.sin(t) * (PI / n); } near(s / 100 / M.sigKN(kap), 1, 1e-6); }
  near(M.sigKN(k), 0.25614, 2e-4);
  ok(M.sigKN(10) < M.sigKN(1) && M.sigKN(1) < M.sigKN(0.1), 'Klein-Nishina falls with energy');
};
