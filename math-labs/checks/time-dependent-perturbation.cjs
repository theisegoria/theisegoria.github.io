// Time-dependent perturbations: the Bloch-vector rotation matches an RK4 solution of the Schrodinger equation and the
// Rabi formula, stays on the unit sphere and gives a full inversion at t = pi/Omega on resonance; first order agrees with
// the exact two-level answer when Omega t << 1; the sinc^2 peak has area 2 pi t; for a level coupled to a quasi-continuum
// the exact decay follows 1 - e^{-Gamma t} with Gamma = 2 pi V^2 rho and the eigenvector weights sum to one; the hydrogen
// radial integral for 2p-1s is 128 sqrt(6)/243, A(2p->1s) = 6.2649e8 /s, tau(2p) = 1.596 ns, tau(3p) = 5.27 ns,
// tau(3s) = 158 ns, Lyman alpha 121.567 nm, H alpha 656.47 nm, and Delta l = 0 rates vanish.
module.exports = (M, { ok, near }) => {
  const TAU = 2 * Math.PI;
  for (const [om, de, t] of [[1, 0.5, 0.3], [0.7, -1.2, 1.7], [2, 0, 0.25], [0.3, 2.5, 3.1]]) {
    const Om = TAU * om, De = TAU * de, r = M.bloch(Om, De, t), x = M.rabiRK4(Om, De, t);
    near(Math.hypot(...r), 1, 1e-12);
    near((1 + r[2]) / 2, M.rabiP(Om, De, t), 1e-12);
    near(x.pe, M.rabiP(Om, De, t), 1e-9);
    near(x.pg + x.pe, 1, 1e-9);
  }
  near(M.rabiP(TAU, 0, 0.5), 1, 1e-12);                                   // pi-pulse for Omega/2pi = 1 MHz
  near(Math.max(...Array.from({ length: 2001 }, (_, i) => M.rabiP(TAU, TAU, i * 0.002))), 0.5, 1e-5);   // Pmax = Omega^2/(Omega^2 + Delta^2)
  // weak drive: first order (Omega/2)^2 sin^2(De t/2)/(De/2)^2
  { const Om = 0.02, De = 1.3, t = 2.2, p1 = (Om / 2) ** 2 * M.sinc2(De, t); near(M.rabiP(Om, De, t) / p1, 1, 1e-3); }
  // area of the resonance peak: int sin^2(w t/2)/(w/2)^2 dw = 2 pi t
  for (const t of [3, 10]) { const W = 4000 / t, N = 400000, h = (2 * W) / N; let s = 0; for (let i = 0; i <= N; i++) s += (i === 0 || i === N ? 0.5 : 1) * M.sinc2(-W + i * h, t); near((s * h) / (TAU * t), 1, 2e-3); }
  // quasi-continuum: eigen-decomposition and exponential decay
  for (const [V, d] of [[0.03, 0.1], [0.05, 0.08]]) {
    const eps = M.ladder(d), sp = M.spectrum(V, eps), G = M.gamma(V, d);
    ok(sp.E.length === eps.length + 1, 'one more eigenvalue than levels');
    near(sp.w.reduce((a, b) => a + b, 0), 1, 1e-9);
    near(M.survival(sp, 0), 1, 1e-9);
    for (const t of [5, 15, 30]) { const pe = 1 - M.survival(sp, t); ok(Math.abs(pe - (1 - Math.exp(-G * t))) < 0.02, `exponential decay ${V} ${t}`); }
    // short times: first order agrees with exact
    near((1 - M.survival(sp, 0.2)) / M.firstOrder(V, eps, 0.2), 1, 0.01);
  }
  // hydrogen
  near(M.radialIntegral(2, 1, 1, 0), (128 * Math.sqrt(6)) / 243, 1e-9);
  near(M.einsteinA(2, 1, 1, 0) / 6.2649e8, 1, 2e-3);
  near(M.lifetime(2, 1) * 1e9, 1.596, 0.005);
  near(M.lifetime(3, 1) * 1e9, 5.27, 0.02);
  near(M.lifetime(3, 0) * 1e9, 158.4, 1);
  near(M.einsteinA(3, 1, 2, 0) / 2.245e7, 1, 3e-3);
  near(M.wavelength(2, 1), 121.567, 0.005);
  near(M.wavelength(3, 2), 656.47, 0.02);
  ok(M.einsteinA(2, 0, 1, 0) === 0 && M.einsteinA(3, 2, 1, 0) === 0 && M.lifetime(2, 0) === Infinity, 'selection rules');
  // orthonormality of the radial functions
  for (const [n, l] of [[1, 0], [3, 1], [5, 3]]) { const N = 8000, R = 12 * n * n + 30, h = R / N; let s = 0; for (let i = 0; i <= N; i++) { const r = i * h; s += (i % 2 ? 4 : i === 0 || i === N ? 1 : 2) * (M.radial(n, l, r) * r) ** 2; } near((s * h) / 3, 1, 1e-6); }
};
