// Molecular physics: the LCAO integrals against numerical quadrature and their limits, the H2+ LCAO minimum
// (2.49 a0, 1.76 eV), the cloud sampler's sign and node; Morse levels, the number of bound levels, D_e = we^2/4wexe,
// the curvature of the well matching the harmonic frequency, the exact classical motion conserving energy and turning
// at the turning points; rovibrational lines from term values, the band gap, combination differences and the HCl isotope shift.
module.exports = (M, { ok, near }) => {
  // overlap S by direct quadrature in prolate spheroidal coordinates: S = (R^3/4) int int e^{-R mu} (mu^2 - nu^2) / pi * pi ... checked on a grid
  for (const R of [0.8, 2, 3.5]) {
    let S = 0, J = 0; const n = 400;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const mu = 1 + ((i + 0.5) / n) * 14, nu = -1 + ((j + 0.5) / n) * 2, w = (14 / n) * (2 / n) * ((R ** 3) / 8) * (mu * mu - nu * nu) * 2 * Math.PI;
      const ra = (R / 2) * (mu + nu), rb = (R / 2) * (mu - nu), a = Math.exp(-ra) / Math.sqrt(Math.PI), b = Math.exp(-rb) / Math.sqrt(Math.PI);
      S += w * a * b; J += (w * a * a) / rb;
    }
    const E = M.lcao(R); near(S, E.S, 2e-3); near(J, E.J, 2e-3);
  }
  { const E = M.lcao(1e-4); near(E.S, 1, 1e-6); const F = M.lcao(30); ok(Math.abs(F.dEb) < 1e-6 && Math.abs(F.dEa) < 1e-6, 'far apart both orbitals return to H + p'); near(F.J * 30, 1, 1e-9); }
  { const b = M.bondMin(); near(b.R, 2.4928, 1e-3); near(b.De * M.EH, 1.764, 2e-3); ok(M.lcao(b.R).dEa > 0, 'antibonding is repulsive at the bonding minimum'); for (const R of [1, 2, 3, 5]) ok(M.lcao(R).dEa > -M.lcao(R).dEb, 'antibonding is raised more than bonding is lowered'); }
  { const R = 2.5; near(M.psi(0, 0, 0, R, false) ** 2, (2 * M.phi1s(R / 2) ** 2) / (1 + M.lcao(R).S), 1e-15); ok(M.psi(0, 0, 0, R, false) ** 2 > 1.3 * M.phi1s(R / 2) ** 2, 'bonding piles density up at the midpoint');
    let nb = 0; const h = 0.05; for (let i = -120; i < 120; i++) for (let j = -120; j < 120; j++) { const x = (i + 0.5) * h, rho = (j + 0.5) * h; if (rho <= 0) continue; nb += M.psi(x, rho, 0, R, false) ** 2 * 2 * Math.PI * rho * h * h; } near(nb, 1, 2e-3);
    near(M.psi(0, 0.7, -0.2, R, true), 0, 1e-15); near(M.psi(0.4, 0.2, 0.1, R, true), -M.psi(-0.4, 0.2, 0.1, R, true), 1e-15); near(M.psi(0.4, 0.2, 0.1, R, false), M.psi(-0.4, 0.2, 0.1, R, false), 1e-15); }
  { const c = M.cloud(2.5, 1, 4000); near(c.P.length, 4000, 0.5); ok(c.P.every((p, i) => Math.sign(p[0]) === -c.sg[i] || Math.abs(p[0]) < 1e-9), 'antibonding sign is negative on the B side');
    const frac = c.sg.filter((s) => s > 0).length / 4000; ok(Math.abs(frac - 0.5) < 0.04, 'antibonding lobes are equally weighted');
    const cb = M.cloud(2.5, 0, 6000), mx = cb.P.reduce((a, p) => a + p[0] * p[0], 0) / 6000; ok(mx > 1 && mx < 3.5, 'bonding cloud spread along the axis is atomic-sized'); }
  // Morse
  for (const m of M.MOL) {
    const O = M.morse(m); near(O.DeCm, m.we * m.we / (4 * m.wexe), 1e-9);
    { const q = m.we / (2 * m.wexe); ok(O.G(O.vmax) < O.DeCm && O.vmax + 0.5 < q && O.vmax + 1.5 >= q && O.dG(O.vmax - 1) > 0 && O.dG(O.vmax + 1) < 0, 'levels exist while v + 1/2 < we / 2wexe, all below the limit'); }
    near(O.dG(0), m.we - 2 * m.wexe, 1e-9); near(O.G(2) - O.G(0) - 2 * O.dG(0), -2 * m.wexe, 1e-9);
    // curvature at the bottom equals the harmonic force constant mu w^2: V'' = 2 De a^2
    const h = 1e-5, Vpp = (O.V(m.re + h) - 2 * O.V(m.re) + O.V(m.re - h)) / (h * h), Hpp = (O.harm(m.re + h) - 2 * O.harm(m.re) + O.harm(m.re - h)) / (h * h); near(Vpp / Hpp, 1, 1e-4);
    // h c wexe = hbar^2 a^2 / (2 mu) (Morse relation)
    near((6.62607015e-34 * 2.99792458e10 * m.wexe), ((1.054571817e-34 * O.a * 1e10) ** 2) / (2 * O.mu), 1e-6 * 6.62607015e-34 * 2.99792458e10 * m.wexe);
    // exact classical motion: starts at the inner turning point, reaches the outer one half a period later, conserves energy
    const E = O.G(Math.min(3, O.vmax)) * M.EVCM, tp = O.turn(E), P = O.period(E);
    near(O.rAt(E, 0), tp[0], 1e-9); near(O.rAt(E, P / 2), tp[1], 1e-9); near(O.rAt(E, P), tp[0], 1e-9);
    const t = 0.31 * P, dt = P * 1e-6, r = O.rAt(E, t), vel = ((O.rAt(E, t + dt) - O.rAt(E, t - dt)) / (2 * dt)) * 1e-10, ke = (0.5 * O.mu * vel * vel) / 1.602176634e-19; near(ke + O.V(r), E, 1e-6 * E);
    ok(O.period(O.G(Math.min(10, O.vmax)) * M.EVCM) > O.period(O.G(0) * M.EVCM), 'the period lengthens up the well');
  }
  { const O = M.morse(M.MOL[1]); near(O.vmax, 27, 0.5); near(O.De, 5.250, 1e-3); near(O.a, 1.752, 1e-3); near(O.dG(0), 2885.31, 0.01); near(O.G(2) - O.G(0), 5664.98, 0.01); }
  near(M.morse(M.MOL[0]).vmax, 17, 0.5); near(M.morse(M.MOL[2]).vmax, 81, 0.5);
  // rovibrational band
  { const m = M.MOL[1], c = M.constants(m, m.m2), S = M.rovib(m, 300), L0 = S.lines.filter((l) => l.iso === 0), R = (J) => L0.find((l) => l.br === 'R' && l.J === J).nu, P = (J) => L0.find((l) => l.br === 'P' && l.J === J).nu;
    near(c.rho, 1, 1e-12); near(R(0), 2905.57, 0.01); near(P(1), 2864.43, 0.01);
    // combination differences: R(J-1) - P(J+1) depends on the lower state only (rigid part 4 B0 (J + 1/2))
    for (const J of [2, 5, 8]) { const d = R(J - 1) - P(J + 1), F0 = (j) => c.F(0, j); near(d, F0(J + 1) - F0(J - 1), 1e-9); const d1 = R(J) - P(J), F1 = (j) => c.F(1, j); near(d1, F1(J + 1) - F1(J - 1), 1e-9); }
    near(M.bondLength(c.Be, c.mu), m.re, 2e-3);
    const pops = S.pops; near(pops.reduce((a, b) => a + b, 0), 1, 1e-9); const jm = pops.indexOf(Math.max(...pops)); ok(Math.abs(jm - M.Jpeak(c.B(0), 300)) < 1, 'population peaks near sqrt(kT/2hcB) - 1/2');
    const c37 = M.constants(m, 36.96590259); near(c37.nu0 - c.nu0, -2.11, 0.02); ok(S.lines.filter((l) => l.iso === 1).every((l) => l.I < 0.33 * L0.find((q) => q.br === l.br && q.J === l.J).I + 1e-12), 'H37Cl lines are about a third as strong');
    let sR = 0, sP = 0; for (const l of L0) (l.br === 'R' ? (sR += l.I) : (sP += l.I)); near(sR + sP, 0.7576, 1e-6); ok(sR > sP, 'the R branch is the stronger (Honl-London J + 1 against J)');
  }
  { const m = M.MOL[2], c = M.constants(m, m.m2); near(c.nu0, 2143.24, 0.01); near(M.bondLength(c.B(0), c.mu), 1.1309, 2e-4); }
};
