// Density matrices and decoherence: rho from r has unit trace, eigenvalues (1 +- |r|)/2 (checked against the 2x2
// characteristic polynomial), purity and entropy limits; every chord decomposition reproduces r with endpoints on the
// sphere and nonnegative weights, the 0-degree chord is the eigen-decomposition; Bloch equations solved in closed form
// agree with a numerical integration, T2 <= 2 T1; the environment factor equals the overlap of explicitly evolved
// environment states, its short-time Gaussian, a single spin's exact revival, and polarization p = 1 gives no decoherence.
module.exports = (M, { ok, near }) => {
  for (const r of [[0.5, 0.2, 0.55], [0, 0, 0], [0.3, -0.6, -0.2], [0, 0.8, 0.6]]) {
    const q = M.rho(r), R = M.norm(r);
    near(q.p00 + q.p11, 1, 1e-15);
    // eigenvalues of [[p00, x - iy], [x + iy, p11]]/...: lambda^2 - lambda + (p00 p11 - |rho01|^2) = 0
    const det = q.p00 * q.p11 - (q.re01 ** 2 + q.im01 ** 2), disc = Math.sqrt(1 - 4 * det);
    near(q.lp, (1 + disc) / 2, 1e-12); near(q.lm, (1 - disc) / 2, 1e-12);
    near(q.purity, q.lp ** 2 + q.lm ** 2, 1e-12); near(q.purity, q.p00 ** 2 + q.p11 ** 2 + 2 * (q.re01 ** 2 + q.im01 ** 2), 1e-12);
    for (const chi of [0, 0.4, 1.2, Math.PI / 2, 2.5]) {
      const C = M.chord(r, chi);
      if (R < 1e-12) continue;
      near(M.norm(C.Pp), 1, 1e-12); near(M.norm(C.Pm), 1, 1e-12); ok(C.wp >= 0 && C.wm >= 0, 'weights are probabilities');
      for (let i = 0; i < 3; i++) near(C.wp * C.Pp[i] + C.wm * C.Pm[i], r[i], 1e-12);
    }
    if (R > 1e-12 && R < 1) { const C = M.chord(r, 0); near(C.wp, q.lp, 1e-12); near(C.wm, q.lm, 1e-12); near(Math.abs(C.Pp[0] * r[0] + C.Pp[1] * r[1] + C.Pp[2] * r[2]), R, 1e-12); }
  }
  near(M.rho([0, 0, 0]).S, 1, 1e-15); near(M.rho([0, 0.6, 0.8]).S, 0, 1e-15); near(M.rho([0, 0, 0]).purity, 0.5, 1e-15);
  { const C = M.chord([0.3, 0.1, 0.2], Math.PI / 2); near(C.wp, 0.5, 1e-12); }   // a chord at right angles to r has r at its midpoint
  // Bloch equations: closed form against RK4 of x' = -D y - x/T2, y' = D x - y/T2, z' = (1 - z)/T1
  for (const [T1, Tp, det, r0] of [[60, 40, 0.05, [1, 0, 0]], [20, 1e9, 0.2, [0.6, 0, -0.8]], [100, 15, 0, [0, 0, -1]]]) {
    const T2 = M.T2of(T1, Tp), D = 2 * Math.PI * det, f = (s) => [-D * s[1] - s[0] / T2, D * s[0] - s[1] / T2, (1 - s[2]) / T1];
    let s = r0.slice(); const h = 0.01, tEnd = 50;
    for (let k = 0; k < tEnd / h; k++) { const a = f(s), b = f(s.map((x, i) => x + (h / 2) * a[i])), c = f(s.map((x, i) => x + (h / 2) * b[i])), d = f(s.map((x, i) => x + h * c[i])); s = s.map((x, i) => x + (h / 6) * (a[i] + 2 * b[i] + 2 * c[i] + d[i])); }
    const e = M.bloch(r0, T1, Tp, det, tEnd); for (let i = 0; i < 3; i++) near(s[i], e[i], 1e-8);
    ok(T2 <= 2 * T1 + 1e-9, 'T2 never exceeds 2 T1');
    ok(M.norm(M.bloch(r0, T1, Tp, det, 20 * T1 + 20 * T2)) > 0.999, 'relaxation ends in the pure ground state');
  }
  near(M.T2of(60, Infinity), 120, 1e-12); near(M.T2of(60, 40), 30, 1e-12);
  // environment: explicit environment states. Spin k starts as a|up> + b|down> with |a|^2 - |b|^2 = p; conditional on the
  // qubit it evolves with exp(-+ i g_k t sigma_z); the product of overlaps <E1|E0> must equal the model's factor (up to conjugation)
  for (const [N, p, t] of [[1, 0, 0.7], [6, 0, 0.6], [6, 0.6, 1.3], [12, 0.3, 0.25]]) {
    const g = M.couplings(N), a = Math.sqrt((1 + p) / 2), b = Math.sqrt((1 - p) / 2);
    let re = 1, im = 0;
    for (const gk of g) { const ph = 2 * gk * t, ore = a * a * Math.cos(ph) + b * b * Math.cos(ph), oim = a * a * Math.sin(ph) - b * b * Math.sin(ph), r2 = re * ore - im * oim; im = re * oim + im * ore; re = r2; }
    const F = M.envFactor(g, t, p); near(F[0], re, 1e-12); near(F[1], im, 1e-12);
  }
  { const g = M.couplings(1); near(Math.hypot(...M.envFactor(g, Math.PI / (2 * g[0]))), 1, 1e-12); near(Math.hypot(...M.envFactor(g, Math.PI / (4 * g[0]))), 0, 1e-12); }
  { const g = M.couplings(40); for (const t of [0.02, 0.05]) near(Math.log(Math.hypot(...M.envFactor(g, t))) / -((t / M.tauD(g)) ** 2), 1, 0.02); ok(Math.hypot(...M.envFactor(g, 1)) < 1e-6, 'a large environment wipes out the coherence'); }
  { const g = M.couplings(20); for (const t of [0.3, 1, 3]) near(Math.hypot(...M.envFactor(g, t, 1)), 1, 1e-12); }
  { const g = M.couplings(6); ok(M.couplings(6).every((x, i) => x === g[i]) && g.every((x) => x >= 0.2 && x <= 1), 'couplings are fixed and in range'); near(M.tauD(g), 0.4184, 1e-4); }
};
