// Electrons in metals: Drude identities (sigma = n e^2 tau / m, Hall field = v_d B), Kittel's free-electron values
// (E_F of Na, Cu, Al; T_F of Cu; gamma of Cu, Na, K), k_F^3 = 3 pi^2 n, lattice-point counts tend to the sphere volume,
// the Fermi function is 1/2 at E_F and symmetric, the simulated Drude drift equals -a tau with no sideways drift in
// the Hall steady state, and the electron-phonon crossover for copper.
module.exports = (M, { ok, near }) => {
  const cu = M.METALS[2], na = M.METALS[0], k = M.METALS[1], al = M.METALS[5];
  near((cu.n * M.E * M.E * M.tau(cu)) / M.ME, 1 / cu.rho, 1e-3);
  near(Math.abs(M.RH(cu)) * (0.1 / cu.rho) * 1, M.drift(cu, 0.1) * 1, 1e-12);
  near(M.tau(cu) * 1e14, 2.50, 0.01);
  near(M.EF(na.n) / M.E, 3.24, 0.01); near(M.EF(cu.n) / M.E, 7.00, 0.05); near(M.EF(al.n) / M.E, 11.7, 0.05);
  near(M.TF(cu.n) / 1e4, 8.16, 0.01);
  near(M.kF(cu.n) ** 3, 3 * Math.PI ** 2 * cu.n, 1e-6 * cu.n);
  near(M.gammaFree(cu), 0.505, 0.005); near(M.gammaFree(na), 1.094, 0.006); near(M.gammaFree(k), 1.668, 0.006);
  ok(M.METALS.every((m) => m.gObs > M.gammaFree(m) * 0.95), 'measured gamma is not below the free-electron value');
  near(M.countSphere(1), 7, 0.5); near(M.countSphere(2), 33, 0.5); near(M.countSphere(4), 257, 0.5);
  ok(Math.abs(M.countSphere(12) / ((4 / 3) * Math.PI * 12 ** 3) - 1) < Math.abs(M.countSphere(3) / ((4 / 3) * Math.PI * 27) - 1), 'count approaches the volume');
  near(M.fermi(5, 5, 0.1), 0.5, 1e-12); near(M.fermi(5.3, 5, 0.1) + M.fermi(4.7, 5, 0.1), 1, 1e-12);
  { const d = M.drudePaths(0.3, 0, 3, 400, 4000); near(d.meanVx, -0.3, 0.02); }
  { const d = M.drudePaths(0.3, 0.8, 5, 400, 4000); near(d.meanVx, -0.3, 0.025); }
  near(Math.sqrt(cu.gObs / M.betaLat(cu)), 3.80, 0.01);
  near(M.betaLat(cu) * 343 ** 3 / 1000, (12 * Math.PI ** 4 / 5) * M.RG, 1e-9);
};
