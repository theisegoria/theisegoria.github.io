// Electromagnetic waves in matter: the Fresnel coefficients conserve energy (R + T = 1 for s and p), give
// ((n1 - n2)/(n1 + n2))^2 at normal incidence, R_p = 0 at Brewster's angle, R = 1 beyond the critical angle with the
// textbook phase shift, and the Stokes relation t t' = 1 - r^2. The Lorentz oscillator has eps(0) = 1 + wp^2/w0^2,
// n^2 - k^2 = eps', 2 n k = eps'', the f-sum rule int w eps'' dw = pi wp^2 / 2, and obeys Kramers-Kronig numerically.
// The Drude metal approaches the good-conductor skin depth and the Hagen-Rubens reflectance at low frequency, reflects
// below the plasma frequency and turns transparent above it; the free-electron plasma energies are the textbook ones.
module.exports = (M, { ok, near }) => {
  const PI = Math.PI, DEG = PI / 180;
  // 1. Fresnel
  for (const [n1, n2] of [[1, 1.5], [1.33, 1], [1, 2.4], [1.5, 1.2]]) {
    near(M.fresnel(n1, n2, 0).Rs, ((n1 - n2) / (n1 + n2)) ** 2, 1e-12);
    near(M.fresnel(n1, n2, 0).Rp, M.fresnel(n1, n2, 0).Rs, 1e-12);
    for (const a of [5, 20, 33, 47, 60, 75, 85]) {
      const F = M.fresnel(n1, n2, a * DEG);
      if (!F.tir) {
        near(F.Rs + F.Ts, 1, 1e-12); near(F.Rp + F.Tp, 1, 1e-12);
        near(n1 * Math.sin(a * DEG), n2 * Math.sin(F.tht), 1e-12);
        // Stokes: t t' = 1 - r^2 with the reverse coefficients from n2 to n1 at the refraction angle
        const B = M.fresnel(n2, n1, F.tht); near(F.ts[0] * B.ts[0], 1 - F.rs[0] ** 2, 1e-12); near(F.tp[0] * B.tp[0], 1 - F.rp[0] ** 2, 1e-12);
      } else {
        near(F.Rs, 1, 1e-12); near(F.Rp, 1, 1e-12);
        const nn = n2 / n1, s = Math.sin(a * DEG), c = Math.cos(a * DEG);
        near(Math.tan(-M.arg(F.rs) / 2), Math.sqrt(s * s - nn * nn) / c, 1e-9);
      }
    }
    near(M.fresnel(n1, n2, M.brewster(n1, n2)).Rp, 0, 1e-24);
    if (n1 > n2) { const tc = M.critical(n1, n2); ok(!M.fresnel(n1, n2, tc - 1e-6).tir && M.fresnel(n1, n2, tc + 1e-6).tir, 'TIR begins at the critical angle'); }
  }
  near(M.fresnel(1, 1.5, 0).Rs, 0.04, 1e-12);
  near(M.brewster(1, 1.5) / DEG, 56.30993247402022, 1e-9);
  // 2. Lorentz
  for (const [wp, g] of [[0.7, 0.12], [1.2, 0.05], [0.4, 0.4]]) {
    near(M.lorentzEps(1e-9, wp, g)[0], 1 + wp * wp, 1e-9);
    for (const w of [0.3, 0.95, 1.4, 2.1]) { const q = M.lorentzN(w, wp, g); near(q.n * q.n - q.k * q.k, q.eps[0], 1e-12); near(2 * q.n * q.k, q.eps[1], 1e-12); ok(q.k >= 0, 'absorbing, not amplifying'); }
    // f-sum rule (midpoint rule to a cutoff, plus the 1/w^2 tail of w eps'' ~ wp^2 g / w^2)
    const Wc = 400, N = 400000; let s = 0; for (let i = 0; i < N; i++) { const w = ((i + 0.5) * Wc) / N; s += w * M.lorentzEps(w, wp, g)[1] * (Wc / N); }
    near((s + (wp * wp * g) / Wc) / ((PI * wp * wp) / 2), 1, 2e-3);
    // Kramers-Kronig at w = 0.6: eps'(w) - 1 = (2/pi) P int w' eps''(w') / (w'^2 - w^2) dw' (subtraction of the pole)
    const w0 = 0.6, e0 = M.lorentzEps(w0, wp, g)[1], f = (x) => (x * M.lorentzEps(x, wp, g)[1] - w0 * e0) / (x * x - w0 * w0);
    let kk = 0; const h = 2e-4, top = 300; for (let x = h / 2; x < top; x += h) kk += f(x) * h;
    kk += (w0 * e0) * (Math.log((top - w0) / (top + w0)) / (2 * w0));   // principal value of int w0 e0/(x^2 - w0^2) over (0, top)
    near(1 + (2 / PI) * kk, M.lorentzEps(w0, wp, g)[0], 5e-3);
  }
  { const o = M.oscillator(1, 0.1); near(o.phi, PI / 2, 1e-12); near(o.amp, 10, 1e-9); ok(M.oscillator(0.2, 0.1).phi < 0.05 && M.oscillator(3, 0.1).phi > PI - 0.05, 'in phase below, opposite above'); }
  // 3. Drude metals
  const [cu, al, na] = M.METALS;
  near(cu.Ep, 10.8, 0.05); near(al.Ep, 15.8, 0.1); near(na.Ep, 6.05, 0.05);
  near(cu.g * 2.5e-14, 1, 0.05);                       // copper relaxation time about 25 fs
  for (const m of M.METALS) {
    for (const f of [60, 1e6, 1e9]) { const d = M.drude(m, f); near(d.delta / d.deltaGood, 1, 1e-3); near((1 - d.R) / Math.sqrt((8 * M.EPS0 * 2 * PI * f) / m.sigma), 1, 2e-3); }
    ok(M.drude(m, 0.3 * m.fp).R > 0.9, 'reflects below the plasma frequency');
    ok(M.drude(m, 2 * m.fp).R < 0.03, 'transparent above it');
    const d = M.drude(m, 2 * m.fp); near(d.n, Math.sqrt(1 - 0.25), 1e-3);
  }
  near(M.drude(cu, 60).delta * 1000, 8.43, 0.03);     // 8.4 mm at mains frequency
  near(M.drude(cu, 2.45e9).delta * 1e6, 1.317, 0.01);   // 1.3 micrometres in a microwave oven
};
