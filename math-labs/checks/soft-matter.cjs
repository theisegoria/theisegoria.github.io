// Soft matter: the bond sampler reproduces the Langevin mean, the Langevin function's limits and inverse, the sampled
// chain's bond lengths; Hamaker sphere-sphere limits (Derjaguin near contact, -16 A a^6 / 9 r^6 far away), Debye length,
// CCC bisection against the analytic Derjaguin flat-plate result, W = 1 with no interaction and W >> 1 below the CCC,
// Schulze-Hardy z^-6 for tanh -> 1; Maier-Saupe T_NI = 0.22019 z and S = 0.4290, two solvers agreeing, and the
// Lebwohl-Lasher energy, order tensor and a short Monte Carlo run on both sides of the transition.
module.exports = (M, { ok, near }) => {
  // polymers
  for (const x of [0.3, 1, 3.2, 8]) { const n = 40000; let s = 0; for (let i = 0; i < n; i++) s += M.cosBond((i + 0.5) / n, x); near(s / n, M.langevin(x), 2e-5); }
  near(M.langevin(1e-4) / 1e-4, 1 / 3, 1e-8); near(M.langevin(50), 1 - 1 / 50, 1e-12); near(M.langevin(2.4293), 0.604, 5e-4);
  for (const y of [0.1, 0.5, 0.9, 0.99]) near(M.langevin(M.invLangevin(y)), y, 1e-10);
  ok(M.cosBond(0, 5) >= -1 - 1e-12 && M.cosBond(1 - 1e-12, 5) <= 1 + 1e-9, 'sampled cosines stay in [-1, 1]');
  { const P = M.chain(2.4); ok(P.length === M.NB + 1, 'chain has N + 1 joints'); for (let i = 1; i < P.length; i++) near(Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2]), 1, 1e-12); }
  { let prev = -Infinity; for (const x of [0, 0.5, 2, 5, 12]) { const e = M.chain(x)[M.NB][0]; ok(e > prev, 'the same random numbers give an extension that grows with the force'); prev = e; } }
  near(M.forcePN(1, 100e-9), 0.041164, 1e-5); near(M.rubber(1), 0, 1e-15); near((M.rubber(1 + 1e-6) - M.rubber(1)) / 1e-6, 3, 1e-5);
  // colloids
  const a = M.COL.a, A = M.COL.A;
  near(M.VvdW(1e-12) / ((-A * a) / (12 * 1e-12)), 1, 1e-3);
  { const r = 60 * a; near(M.VvdW(r - 2 * a) / ((-16 * A * a ** 6) / (9 * r ** 6)), 1, 3e-3); }
  near(1e9 / M.kappa(0.1, 1), 0.9614, 2e-3);       // Debye length of 0.1 M NaCl at 25 C is about 0.96 nm
  near(1e9 / M.kappa(0.001, 1), 9.614, 0.02);
  for (const z of [1, 2, 3]) { const b = M.barrier(0.025, M.ccc(0.025, z), z); ok(Math.abs(b.v) < 1e-3, 'barrier vanishes at the CCC'); }
  near(M.ccc(0.025, 1) * 1000, 143.0, 0.5); near(M.ccc(0.025, 2) * 1000, 29.01, 0.1); near(M.ccc(0.025, 3) * 1000, 9.43, 0.05);
  ok(M.log10W(0.025, 0.001, 1) > 12 && Math.abs(M.log10W(0.025, 1, 1)) < 0.3, 'stable at low salt, fast coagulation at high salt');
  { // with the interaction switched off W = 2a * integral of dr / r^2 = 1
    const saveA = M.COL.A; M.COL.A = 0; const lw = M.log10W(1e-12, 1, 1); M.COL.A = saveA; near(10 ** lw, 2 * a * (1 / (2 * a + M.COL.hmin) - 1 / (2002 * a)), 1e-6); }
  { // Derjaguin limit: the bisection with plate-like potentials reproduces kh = 1 and the analytic CCC
    const psi = 0.025, z = 1, cA = M.cccDerjaguin(psi, z), k = M.kappa(cA, z), g = Math.tanh((z * 1.602176634e-19 * psi) / (4 * M.KT));
    const B = 32 * Math.PI * M.COL.epsr * 8.8541878128e-12 * a * (M.KT / (z * 1.602176634e-19)) ** 2 * g * g, V = (h) => B * Math.exp(-k * h) - (A * a) / (12 * h);
    near(V(1 / k) / (B * Math.exp(-1)), 0, 1e-9); near((V(1.0001 / k) - V(0.9999 / k)) / V(1.5 / k), 0, 1e-6); }
  near(M.cccDerjaguin(10, 2) / M.cccDerjaguin(10, 1), 1 / 64, 1e-6);   // Schulze-Hardy when tanh -> 1
  near(M.cccDerjaguin(10, 3) / M.cccDerjaguin(10, 1), 1 / 729, 1e-7);
  near(M.cccDerjaguin(1e-5, 2) / M.cccDerjaguin(1e-5, 1), 1 / 4, 1e-4);  // and z^-2 at low potential
  // nematics: Maier-Saupe
  near(M.MS_C.T / 6, 0.220194, 2e-6); near(M.MS_C.S, 0.42903, 2e-5); near(M.MS_C.m, 1.94842, 2e-5);
  near(M.msFree(M.MS_C.S, M.MS_C.T), M.msFree(0, M.MS_C.T), 1e-7);
  for (const t of [0.5, 0.9, 1.2, 1.3]) near(M.msOrder(t), M.msOrderFree(t), 3e-3);
  near(M.msOrder(1.0), 0.7471, 2e-4); near(M.msOrder(1.35), 0, 1e-12); near(M.msOrder(0.05), 1, 0.02);
  // Lebwohl-Lasher
  { const s = M.llNew(1, true); near(M.llEnergy(s), -3, 1e-12); near(M.llOrder(s).S, 1, 1e-12); near(Math.abs(M.llOrder(s).n[2]), 1, 1e-9); }
  { const s = M.llNew(3, false), o = M.llOrder(s); ok(o.S < 0.12, 'random rods are nearly isotropic'); near(o.Q[0] + o.Q[3] + o.Q[5], 0, 1e-12); }
  { const e = M.sym3([2, 0, 0, 1, 0, -3]); near(e.lam, 2, 1e-12); }
  { const s = M.llNew(11, true); for (let i = 0; i < 150; i++) M.llSweep(s, 0.6); const S = M.llOrder(s).S; ok(Math.abs(S - M.mcEq(0.6)) < 0.03, 'ordered start at T = 0.6 matches the table'); }
  { const s = M.llNew(12, true); for (let i = 0; i < 250; i++) M.llSweep(s, 1.5); ok(M.llOrder(s).S < 0.12, 'order melts above the transition'); }
  ok(M.T_NI_MC < M.MS_C.T && Math.abs(M.mcEq(M.T_NI_MC) - 0.35) < 0.08, 'simulated transition below mean field');
};
