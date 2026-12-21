// Kinetic theory: the Maxwell-Boltzmann density is normalized and has the textbook mean, r.m.s. and most probable speeds;
// published values (nitrogen mean free path at 1 atm, argon and nitrogen viscosity and conductivity) are reproduced;
// Chapman-Enskog over elementary viscosity is 15 pi/32; lambda scales as T/p and transport is pressure independent in the
// continuum limit and goes to the diffuse free-molecular values as p -> 0. The hard-sphere simulation conserves energy
// with fixed walls, relaxes from equal speeds to flatness 5/3, heats on compression and obeys pV ~ NkT; the Lorentz-gas
// flight has mean free path 1/(n sigma) and exponential free paths.
module.exports = (M, { ok, near }) => {
  const { kB, GAS } = M, N2 = GAS[1], Ar = GAS[2];
  for (const [g, T] of [[N2, 300], [GAS[0], 77], [GAS[3], 1000]]) {
    let I = 0, m1 = 0, m2 = 0, best = [0, 0]; const s = M.speeds(g.m, T), vmax = 8 * s.vp, n = 20000, dv = vmax / n;
    for (let i = 0; i < n; i++) { const v = (i + 0.5) * dv, f = M.mbPdf(v, g.m, T); I += f * dv; m1 += v * f * dv; m2 += v * v * f * dv; if (f > best[1]) best = [v, f]; }
    near(I, 1, 1e-9); near(m1 / s.vbar, 1, 1e-8); near(Math.sqrt(m2) / s.vrms, 1, 1e-8); near(best[0] / s.vp, 1, 1e-3);
  }
  { const s = M.speeds(N2.m, 300); near(s.vp, 422.0, 0.1); near(s.vbar, 476.2, 0.1); near(s.vrms, 516.8, 0.1); }
  { const S = M.gasState(N2, 101325, 300); near(S.lam * 1e9, 67.3, 0.1); near(S.n / 1e25, 2.446, 1e-3); near(S.z / 1e9, 7.08, 0.01); near(S.eta * 1e6, 17.9, 1e-9); near(S.kappa * 1e3, 25.2, 0.1); near(S.eta / S.etaEl, (15 * Math.PI) / 32, 1e-12);
    near(M.gasState(N2, 50662.5, 300).lam / S.lam, 2, 1e-12); near(M.gasState(N2, 101325, 600).lam / S.lam, 2, 1e-12); }
  { const S = M.gasState(Ar, 101325, 300); near(S.kappa * 1e3, 17.7, 0.1); near(S.eta * 1e6, 22.7, 1e-9); }
  ok(Math.abs(N2.d * 1e9 - 0.37) < 0.005 && Math.abs(Ar.d * 1e9 - 0.36) < 0.005 && Math.abs(GAS[0].d * 1e9 - 0.216) < 0.003, 'hard-sphere diameters match tabulated values');
  // viscosity: independent of pressure in the continuum, free-molecular limit rho vbar U / 4
  near(M.gasState(N2, 1e5, 300).eta, M.gasState(N2, 10, 300).eta, 1e-15);
  { const P = M.plates(Ar, 1e-3, 300, 1); near(P.eta / (2 * P.zeta), (P.rho * P.vbar) / 4, 1e-15); near(P.zeta / P.lam, 0.982, 1e-3); const g = Ar.gamma; near(P.kappa / (2 * P.zt), ((g + 1) / (g - 1)) * 1e-3 * P.vbar / (8 * 300), 1e-12); }
  { const P = M.plates(N2, 10 ** 1.5, 300, 1e-3); near(P.tauRatio, 0.7025, 1e-3); near(P.eta * P.tauRatio / 1e-3, 0.01258, 1e-4); ok(M.plates(N2, 1e5, 300, 1e-3).tauRatio > 0.999 && M.plates(N2, 0.01, 300, 1e-3).tauRatio < 0.002, 'continuum and free-molecular limits'); }
  // the simulated gas
  { const G = M.makeGas(300, 0.05, 7), e0 = G.energy(); near(G.moments().kurt, 1, 1e-12); for (let i = 0; i < 1200; i++) G.step(0.004); near(G.energy(), e0, 1e-9);
    const k = []; for (let i = 0; i < 1500; i++) { G.step(0.004); if (i % 50 === 0) k.push(G.moments().kurt); } const mk = k.reduce((a, b) => a + b, 0) / k.length; near(mk, 5 / 3, 0.07);
    G.pressure(); for (let i = 0; i < 2000; i++) G.step(0.004); const pr = G.pressure() / ((G.N * G.moments().v2) / (3 * G.h)); ok(pr > 1.03 && pr < 1.25, 'wall pressure near NkT/V, slightly above it for finite spheres');
    const T0 = G.moments().v2; while (G.h > 0.5 + 1e-9) G.step(0.004, 0.5); for (let i = 0; i < 400; i++) G.step(0.004, 0.5); const r = G.moments().v2 / T0; ok(r > 1.6 && r < 1.9, 'slow compression to half the volume heats the gas by about 2^(2/3), a little more since the spheres fill part of it'); }
  // Lorentz gas
  { const F = M.lorentzFlight(1, 0.3, 16, 1500, 3); ok(F.paths.length === 1500, 'every path found'); near(F.mean, 1, 0.06);
    const frac = F.paths.filter((x) => x > 1).length / F.paths.length; near(frac, Math.exp(-1), 0.04); const f2 = F.paths.filter((x) => x > 2).length / F.paths.length; near(f2, Math.exp(-2), 0.03); }
};
