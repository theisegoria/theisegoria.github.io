// Classical field theory. (1) Beads on a string: the closed-form frequencies 2c/a sin(k pi/2(N+1)) are eigenvalues of the
// stiffness operator with the sine mode shapes; they converge to the string's k pi c/l with relative error ~ (k pi/(N+1))^2/24;
// the guitar string has f1 = 329.7 Hz; the bead motion conserves energy; the continuous plucked string returns to its triangle
// after one period 2l/c and has energy T h^2/(2 l xp (1 - xp)). (2) Noether: d/dt of the energy (and momentum) in a window
// equals the flux in minus the flux out; a right-moving pulse has P = E/c and E = sqrt(pi) T A^2/(2 sigma); a standing wave
// has zero flux at its nodes. (3) Klein-Gordon chain: the driven steady state solves the equation of motion inside, below
// and above the band; the band edges; group velocity from the derivative; v_p v_g -> c^2 in the long-wave limit.
module.exports = (M, { ok, near }) => {
  const S = M.STR;
  near(S.c / (2 * S.l), 329.7, 0.05);
  for (const N of [3, 8, 17]) {
    const B = M.beads(N);
    for (const k of [1, Math.ceil(N / 2), N]) {
      const sh = M.modeShape(N, k), Ky = M.stiff(N, sh), w = B.omega[k - 1];
      ok(Ky.every((v, j) => Math.abs(v - B.m * w * w * sh[j]) < 1e-6 * B.m * w * w), `N=${N}, k=${k}: closed-form frequency is an eigenvalue`);
    }
    ok(B.omega.every((w, i) => i === 0 || w > B.omega[i - 1]) && B.omega[N - 1] < (2 * S.c) / B.a, `N=${N}: frequencies increase and stay below 2c/a`);
  }
  for (const N of [10, 30, 100]) { const B = M.beads(N), err = 1 - B.omega[0] / B.omegaC[0], pred = (Math.PI / (N + 1)) ** 2 / 24; ok(Math.abs(err / pred - 1) < 0.02, `N=${N}: continuum-limit error ${err.toExponential(2)} ~ (pi/(N+1))^2/24`); }
  { const N = 12, B = M.beadMotion(N, 0.3, 0.004), E0 = M.beadEnergy(N, B.y0, new Array(N).fill(0)).E;
    for (const t of [1e-4, 7.7e-4, 3.1e-3]) { const s = B.at(t); near(M.beadEnergy(N, s.y, s.v).E / E0, 1, 1e-10); }
    const s0 = B.at(0); ok(s0.y.every((y, j) => Math.abs(y - B.y0[j]) < 1e-15) && s0.v.every((v) => v === 0 || Math.abs(v) < 1e-12), 'modal sum reproduces the pluck at t = 0'); }
  { const T1 = (2 * S.l) / S.c;
    for (const x of [0.1, 0.33, 0.8]) near(M.stringAt(x, T1, 0.33, 0.004), M.pluckAt(x, 0.33, 0.004), 1e-12);
    near(M.stringAt(0.33, T1 / 2, 0.33, 0.004), -M.pluckAt(1 - 0.33, 0.33, 0.004), 1e-12);
    // energy of the continuum pluck by quadrature of T y_x^2 / 2
    const h = 0.004, xp = 0.33, n = 20000; let U = 0; for (let i = 0; i < n; i++) { const x = (i + 0.5) / n, d = (M.pluckAt(x + 0.5 / n, xp, h) - M.pluckAt(x - 0.5 / n, xp, h)) / (S.l / n); U += 0.5 * S.T * d * d * (S.l / n); }
    near(U / M.pluckEnergy(xp, h), 1, 1e-3); }

  // 2. Noether currents
  for (const mode of [0, 1, 2]) for (const t of [2e-4, 7e-4, 1.2e-3]) {
    const F = M.noetherField(mode, 0.002, 0.03), b = M.balance(F, 0.35, 0.8, t);
    ok(Math.abs(b.dEdt - b.flux) <= 1e-4 * (Math.abs(b.flux) + 1) , `mode ${mode}, t=${t}: dE/dt = S(x1) - S(x2) (${b.dEdt.toFixed(4)} vs ${b.flux.toFixed(4)})`);
    ok(Math.abs(b.dPdt - b.pflux) <= 1e-4 * (Math.abs(b.pflux) + 1e-3), `mode ${mode}, t=${t}: dP/dt = Pi(x1) - Pi(x2)`);
  }
  { const A = 0.002, sig = 0.03, F = M.noetherField(0, A, sig), E = M.integ((x) => F.eps(x, 0), -0.5, 1.2, 4000), P = M.integ((x) => F.P(x, 0), -0.5, 1.2, 4000);
    near(E / ((Math.sqrt(Math.PI) * M.NOE.T * A * A) / (2 * sig)), 1, 1e-6); near((P * F.c) / E, 1, 1e-9);
    for (const x of [0.25, 0.3, 0.37]) near(F.S(x, 1e-4), F.c * F.eps(x, 1e-4), 1e-9 * (1 + F.c * F.eps(x, 1e-4))); }
  { const F = M.noetherField(2, 0.002, 0.03), lam = (2 * Math.PI) / F.k; for (const t of [1e-4, 5e-4]) ok(Math.abs(F.S(lam / 2, t)) < 1e-9 && Math.abs(F.S(lam, t)) < 1e-9, 'standing wave: no flux through a node');
    near(M.integ((x) => F.P(x, 3e-4), 0, 2 * lam, 4000), 0, 1e-12); }

  // 3. Klein-Gordon chain
  for (const [Om, w0, wc] of [[3, 5.63, 10], [12, 5.63, 10], [19, 5.63, 10], [25, 5.63, 10], [7, 0, 4], [9, 8, 2]]) {
    const r = M.kgResidual(Om, w0, wc, 0.3, 6, 0.41, 2e-4), s = M.kgSolve(Om, w0, wc), [lo, hi] = M.kgBand(w0, wc);
    ok(Math.abs(r) < 2e-5 * (1 + Om * Om), `Omega=${Om}: the driven steady state solves the chain (residual ${r.toExponential(1)})`);
    ok((s.kind === 'wave') === (Om >= lo && Om <= hi) && (s.kind !== 'below' || (s.zr > 0 && s.zr < 1)) && (s.kind !== 'above' || (s.zr < 0 && s.zr > -1)), `Omega=${Om}: regime ${s.kind} matches the band [${lo.toFixed(2)}, ${hi.toFixed(2)}]`);
  }
  for (const k of [0.2, 1.1, 2.5]) { const h = 1e-6; near(M.kgVg(k, 5.63, 10), (M.kgOmega(k + h, 5.63, 10) - M.kgOmega(k - h, 5.63, 10)) / (2 * h), 1e-6); }
  { const w0 = 5.63, wc = 10, k = 0.004, vp = M.kgOmega(k, w0, wc) / k, vg = M.kgVg(k, w0, wc); near((vp * vg) / (wc * wc), 1, 1e-5); }
  near(M.kgBand(5.63, 10)[1], Math.sqrt(5.63 ** 2 + 400), 1e-12);
};
