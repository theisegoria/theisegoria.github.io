// Relativistic quantum mechanics: boosts preserve E^2 - p^2c^2 and the sign of E, v_group v_phase = c^2 with v_group < c,
// the worked example (pc = 1 MeV electron brought to rest by eta = 1.4242); the Dirac and Weyl matrices satisfy
// {g^mu, g^nu} = 2 eta^{mu nu} I, are traceless, gamma^5 squares to I and anticommutes with every gamma^mu; the spinor
// rotation gives -i Sigma_3 at pi, -I at 2 pi and I at 4 pi; the Dirac hydrogen levels reproduce the Bohr levels, the
// leading-order fine structure, the 10.95 GHz n = 2 splitting of hydrogen and the 132.28 keV 1s binding of U91+.
module.exports = (M, { ok, near }) => {
  // mass shell and boosts
  for (const [px, py, s] of [[1, 0, 1], [-0.7, 1.3, 1], [2.1, -0.4, -1], [0, 0, -1], [0.3, 2.2, 1]]) {
    const E = M.energy(px, py, M.MC2, s);
    near(M.invariant(E, px, py), M.MC2 ** 2, 1e-12);
    for (const eta of [-2, -0.6, 0.35, 1.7]) {
      const [Eb, pb] = M.boost(E, px, eta);
      near(M.invariant(Eb, pb, py), M.MC2 ** 2, 1e-9);
      ok(Math.sign(Eb) === Math.sign(E), 'boosts never change the sign of the energy');
    }
    if (Math.hypot(px, py) > 0) { near(M.vGroup(E, px, py) * M.vPhase(E, px, py), 1, 1e-12); ok(M.vGroup(E, px, py) < 1 && M.vPhase(E, px, py) > 1, 'group velocity below c, phase velocity above'); }
    ok(Math.sign(M.kgDensity(E)) === s, 'Klein-Gordon density has the sign of E');
  }
  { const E = M.energy(1, 0); near(E, 1.1229960, 1e-6); const eta = Math.atanh(1 / E); near(eta, 1.42422, 1e-5); const [Eb, pb] = M.boost(E, 1, eta); near(Eb, M.MC2, 1e-12); near(pb, 0, 1e-12); }
  // Clifford algebra in both representations
  for (const rep of [0, 1]) {
    const g = M.gammas(rep);
    for (let mu = 0; mu < 4; mu++) {
      for (let nu = 0; nu < 4; nu++) { const target = M.eye(mu === nu ? 2 * M.ETA[mu] : 0); near(M.maxAbs(M.madd(M.anti(g[mu], g[nu]), target, -1)), 0, 1e-12); }
      const t = M.trace(g[mu]); near(Math.hypot(t[0], t[1]), 0, 1e-12);
      const g5 = M.gamma5(rep); near(M.maxAbs(M.anti(g5, g[mu])), 0, 1e-12);
    }
    const g5 = M.gamma5(rep); near(M.maxAbs(M.madd(M.mm(g5, g5), M.eye(1), -1)), 0, 1e-12);
    // spinor rotation
    near(M.maxAbs(M.madd(M.spinRot(2 * Math.PI, rep), M.eye(-1), -1)), 0, 1e-12);
    near(M.maxAbs(M.madd(M.spinRot(4 * Math.PI, rep), M.eye(1), -1)), 0, 1e-12);
    const Spi = M.spinRot(Math.PI, rep); near(Spi[0][0][1], -1, 1e-12); near(Spi[1][1][1], 1, 1e-12); near(Spi[0][0][0], 0, 1e-12);
    const a = 0.73, b = 1.91, Sab = M.mm(M.spinRot(a, rep), M.spinRot(b, rep)); near(M.maxAbs(M.madd(Sab, M.spinRot(a + b, rep), -1)), 0, 1e-12);
  }
  // gamma^0 differs between representations, but gamma^1 is the same
  ok(M.maxAbs(M.madd(M.gammas(0)[0], M.gammas(1)[0], -1)) > 0.5, 'Dirac and Weyl gamma^0 differ');
  // fine structure
  near(M.binding(1, 0.5, 1), 13.60587, 1e-4);
  near(M.split2p(1), 4.52841e-5, 2e-9);
  near(M.split2p(1) / M.H_EV / 1e9, 10.9496, 1e-3);
  near(M.binding(1, 0.5, 92) / 1e3, 132.28, 0.01);
  for (const [n, j] of [[1, 0.5], [2, 0.5], [2, 1.5], [3, 2.5], [4, 1.5]]) {
    const ex = M.diracE(n, j, 1) - M.bohrE(n, 1), pa = M.pauliShift(n, j, 1);
    ok(Math.abs(ex / pa - 1) < 2e-4, `leading-order fine structure for n=${n}, j=${j}`);
  }
  near((M.MC2eV - M.diracE(2, 0.5, 1)) / (M.MC2eV * M.ALPHA ** 2 / 8), 1, 1e-4);
  near(M.diracE(1, 0.5, 137), M.MC2eV * Math.sqrt(1 - (137 * M.ALPHA) ** 2), 1e-6);
  ok(M.split2p(92) > 1.3 * M.MC2eV * (92 * M.ALPHA) ** 4 / 32, 'higher orders matter for heavy ions');
  ok(M.diracE(2, 1.5, 50) > M.diracE(2, 0.5, 50) && M.diracE(3, 2.5, 50) > M.diracE(3, 1.5, 50), 'larger j lies higher');
};
