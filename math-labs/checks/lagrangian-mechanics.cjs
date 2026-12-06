// Lagrangian mechanics: the bead on a spinning hoop keeps its Jacobi integral but not its energy (unless the hoop is still);
// its equation of motion is the Euler-Lagrange equation of the stated Lagrangian; the hoop's force equals m a - m g with
// a from finite differences of the integrated path in the room, and has no component along the wire; equilibria sit where
// U_eff' = 0 and small oscillations about them have the predicted periods, including omega = Omega sin theta* beyond the
// pitchfork. Normal modes solve K v = omega^2 M v, are M-orthonormal, give omega^2 = g/l + (k a^2/m){0,1,3} for three
// identical pendulums and {0,2} for two; the modal solution matches direct RK4 integration; two identical pendulums hand
// over all their energy in half a beat period; total energy is conserved. Central forces: the apsidal angle is pi for
// every Kepler orbit and pi/2 for every harmonic one, tends to pi/sqrt(n+2) for near-circular orbits, and agrees with
// RK4 integration of the Cartesian equations; the Kepler radial period is 2 pi a^(3/2); the turning points satisfy E = U;
// fixing the apsides reproduces them; the circular radius is where U' = 0.
module.exports = (M, { ok, near }) => {
  const PI = Math.PI, TAU = 2 * PI, G = M.G;
  // 1. Jacobi integral conserved, energy not (and conserved when Omega = 0)
  for (const [R, Om, th0] of [[0.25, 9, 0.35], [0.2, 4, 1.2], [0.4, 12, 2.6], [0.1, 0, 1.0]]) {
    const run = M.hoopRun(R, Om, th0, 0, 10, 0.001), h0 = M.hoopJacobi(th0, 0, R, Om), sc = G * R + R * R * Om * Om;
    let dh = 0, Emin = Infinity, Emax = -Infinity;
    for (let i = 0; i <= run.n; i += 7) { dh = Math.max(dh, Math.abs(M.hoopJacobi(run.th[i], run.w[i], R, Om) - h0)); const E = M.hoopEnergy(run.th[i], run.w[i], R, Om); Emin = Math.min(Emin, E); Emax = Math.max(Emax, E); }
    ok(dh < 1e-8 * sc, `Jacobi integral drifts by ${dh}`);
    if (Om > 0) ok(Emax - Emin > 1e-3 * G * R, 'the motor changes the bead energy'); else near(Emax - Emin, 0, 1e-8 * sc);
  }
  // 2. the equation of motion is the Euler-Lagrange equation: R^2 theta'' = dL/dtheta (dL/dthetadot = R^2 thetadot)
  for (const [R, Om] of [[0.25, 9], [0.33, 3.1]]) for (const th of [-2.4, -0.7, 0.3, 1.1, 2.9]) {
    const e = 1e-6, dLdq = (M.hoopLagrangian(th + e, 0.7, R, Om) - M.hoopLagrangian(th - e, 0.7, R, Om)) / (2 * e);
    near(M.hoopAcc(th, R, Om), dLdq / (R * R), 1e-6);
  }
  // 3. constraint force = m a - m g, a from the integrated motion in the room; no component along the wire
  { const R = 0.3, Om = 8.5, run = M.hoopRun(R, Om, 2.2, 0, 4, 0.0005), m = M.BEAD, dt = run.dt;
    const P = (i) => M.hoopPos(run.th[i], Om * i * dt, R);
    for (const i of [900, 2300, 5100, 7300]) {
      const a = [0, 1, 2].map((j) => (P(i + 1)[j] - 2 * P(i)[j] + P(i - 1)[j]) / (dt * dt)), N = a.map((x, j) => m * x + (j === 2 ? m * G : 0));
      const th = run.th[i], phi = Om * i * dt, F = M.hoopForces(th, run.w[i], R, Om);
      near(F.Nth, 0, 1e-12);
      const er = [Math.sin(th) * Math.cos(phi), Math.sin(th) * Math.sin(phi), -Math.cos(th)], ep = [-Math.sin(phi), Math.cos(phi), 0], et = [Math.cos(th) * Math.cos(phi), Math.cos(th) * Math.sin(phi), Math.sin(th)];
      const dot = (u, w) => u[0] * w[0] + u[1] * w[1] + u[2] * w[2];
      near(dot(N, er), F.Nr, 2e-5); near(dot(N, ep), F.Nphi, 2e-5); near(dot(N, et), 0, 2e-5);
    }
  }
  // 4. equilibria and small-oscillation periods (bottom below Omega_c, theta* above it)
  for (const [R, Om] of [[0.25, 4], [0.25, 9], [0.15, 14]]) {
    const eq = M.hoopEquilibria(R, Om).filter((e) => e.stable)[0], e = 1e-6;
    near((M.hoopU(eq.th + e, R, Om) - M.hoopU(eq.th - e, R, Om)) / (2 * e), 0, 1e-6);
    const run = M.hoopRun(R, Om, eq.th + 0.002, 0, 12, 0.001), cr = [];
    for (let i = 1; i <= run.n; i++) if ((run.th[i - 1] - eq.th) < 0 && (run.th[i] - eq.th) >= 0) { const f = (eq.th - run.th[i - 1]) / (run.th[i] - run.th[i - 1]); cr.push((i - 1 + f) * run.dt); }
    const Tm = (cr[cr.length - 1] - cr[0]) / (cr.length - 1);
    near(Tm / (TAU / Math.sqrt(eq.w2)), 1, 2e-3);
    if (Om * Om > G / R) near(Math.sqrt(eq.w2), Om * Math.sin(Math.acos(G / (R * Om * Om))), 1e-12);
  }
  // 5. normal modes: eigen-residuals, M-orthonormality, known spectra
  for (const [n, k, a, mu] of [[2, 4, 0.6, 1.5], [3, 6, 0.4, 0.7], [3, 2, 0.9, 2], [2, 0, 0.5, 1]]) {
    const s = M.modes(n, k, a, mu);
    for (let j = 0; j < n; j++) {
      const v = s.V[j];
      for (let i = 0; i < n; i++) near(s.K[i].reduce((p, x, q) => p + x * v[q], 0), s.w2[j] * s.Md[i] * v[i], 1e-9);
      for (let q = 0; q < n; q++) near(v.reduce((p, x, i) => p + x * s.Md[i] * s.V[q][i], 0), j === q ? 1 : 0, 1e-10);
    }
  }
  { const k = 5, a = 0.5, s = M.modes(3, k, a, 1), kap = k * a * a; [0, 1, 3].forEach((lam, j) => near(s.w2[j], G + kap * lam, 1e-10)); near(s.V[2][1] / s.V[2][0], -2, 1e-9); near(s.V[1][1], 0, 1e-9); }
  { const s = M.modes(2, 3, 0.7, 1); near(s.w2[0], G, 1e-10); near(s.w2[1], G + 2 * 3 * 0.49, 1e-10); }
  // 6. modal solution = direct integration
  for (const [n, k, a, mu, th0] of [[2, 4, 0.6, 1.5, [0.1, 0]], [3, 6, 0.4, 0.7, [0.05, -0.02, 0.08]]]) {
    const s = M.modes(n, k, a, mu), T = 7.3, A = M.modeState(s, th0, T), B = M.modesRk4(s, th0, T, 1e-3);
    for (let i = 0; i < n; i++) { near(A.th[i], B.th[i], 1e-7); near(A.thd[i], B.thd[i], 1e-6); }
    const E0 = M.pendEnergies(s, th0, th0.map(() => 0)).reduce((p, x) => p + x, 0);
    for (const t of [1.3, 4.4, 9.9]) { const S = M.modeState(s, th0, t); near(M.pendEnergies(s, S.th, S.thd).reduce((p, x) => p + x, 0), E0, 1e-12); }
  }
  // 7. two identical pendulums: complete hand-over at half the beat period
  { const s = M.modes(2, 3, 0.5, 1), tb = PI / (s.w[1] - s.w[0]), th0 = [0.1, 0];
    const E0 = M.pendEnergies(s, th0, [0, 0]).reduce((p, x) => p + x, 0);
    let best = 0; for (let t = tb - 2; t <= tb + 2; t += 0.002) { const S = M.modeState(s, th0, t); best = Math.max(best, M.pendEnergies(s, S.th, S.thd)[1] / E0); }
    ok(best > 0.995, `second pendulum takes ${best} of the energy`);
    const S0 = M.modeState(s, th0, 0); near(M.pendEnergies(s, S0.th, S0.thd)[1] / E0, 0.5 * 0.5 * s.ka * 0.01 / E0, 1e-12); }
  // 8. Bertrand: Kepler and harmonic apsidal angles at every energy; near-circular limit
  for (const de of [0.02, 0.2, 0.45]) near(M.cfHalf(-1, M.cfEc(-1) + de).dphi, PI, 1e-9);
  for (const de of [0.05, 0.6, 2.4]) near(M.cfHalf(2, M.cfEc(2) + de).dphi, PI / 2, 1e-9);
  for (const n of [-1.6, -0.5, 0, 0.7, 3]) near(M.cfHalf(n, M.cfEc(n) + 1e-7).dphi, PI / Math.sqrt(n + 2), 2e-4);
  ok(Math.abs(M.cfHalf(0.5, M.cfEc(0.5) + 1).dphi - PI / Math.sqrt(2.5)) > 0.05, 'a non-closing exponent really precesses');
  // Kepler: half the radial period is pi a^(3/2), a = -1/(2E)
  for (const de of [0.1, 0.3]) { const E = -0.5 + de, H = M.cfHalf(-1, E); near(H.Th, PI * (-1 / (2 * E)) ** 1.5, 1e-8); near(H.rmin + H.rmax, -1 / E, 1e-10); }
  // 9. turning points, circular radius, fixed apsides
  for (const [n, de] of [[-1.5, 0.05], [0, 0.8], [1.3, 1.7], [3, 0.4]]) {
    const E = M.cfEc(n) + de, tp = M.cfTurning(n, E); near(M.cfU(tp.rmin, n), E, 1e-10); near(M.cfU(tp.rmax, n), E, 1e-10);
    const s = M.cfFixedApsides(n, tp.rmin, tp.rmax); near(s.l, 1, 1e-8); near(s.E, E, 1e-8);
    const e = 1e-6, rc = M.cfRc(n, 1.3); near((M.cfU(rc + e, n, 1.3) - M.cfU(rc - e, n, 1.3)) / (2 * e), 0, 1e-6);
  }
  // 10. the quadrature against RK4 on x'' = -r^(n-2) x, started at pericentre, stopped when r stops growing
  for (const [n, de] of [[0.5, 0.6], [-1.4, 0.03], [3, 1.2]]) {
    const E = M.cfEc(n) + de, H = M.cfHalf(n, E), r0 = H.rmin;
    const res = M.cfRk4(n, [r0, 0, 0, 1 / r0], 1e-4, 2e6, (s, nx) => (s[0] * s[2] + s[1] * s[3]) > 0 && (nx[0] * nx[2] + nx[1] * nx[3]) <= 0);
    const p = res.s, ang = Math.atan2(p[1], p[0]), a = ang < 0 ? ang + TAU : ang;
    near(Math.hypot(p[0], p[1]), H.rmax, 2e-4 * H.rmax); near(a, H.dphi % TAU, 2e-3);
    near(res.i * 1e-4, H.Th, 3e-3);
  }
};
