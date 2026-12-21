// Fourier transform. (1) The closed-form transforms of the five families match numerical integration; the closed-form spreads
// match numerical second moments of |f|^2 and (via Plancherel, int xi^2 |fhat|^2 = int |f'|^2/4 pi^2) of |fhat|^2; the Gaussian
// sits on the bound 1/(4 pi), the tent at sqrt(6/5) and the exponential at sqrt 2 times it, and Plancherel holds numerically.
// (2) Poisson summation: both sides agree to 1e-13 for several s and x, and Jacobi's theta identity holds. (3) The FFT is
// unitary up to scaling (discrete Parseval), J1 matches tabulated values, and the FFT diffraction pattern matches the exact
// transforms of all four apertures to 1% of the peak, with F(0, 0) equal to the area.
module.exports = (M, { ok, near }) => {
  const PI = Math.PI;
  // 1. transforms and spreads
  const BR = [[], (s) => [-s / 2, s / 2], (s) => [-s, 0, s], () => [0], []];
  for (const sh of [0, 1, 2, 3, 4]) for (const s of [0.5, 1.3]) {
    const c = 1.7, br = BR[sh].length === undefined ? [] : typeof BR[sh] === 'function' ? BR[sh](s) : [];
    for (const xi of [0, 0.37, 1.2]) { const a = M.ftNumeric((x) => M.fx(sh, s, c, x), xi, 14 * s + 4, br), b = M.fhat(sh, s, c, xi); near(a[0], b[0], 2e-6); near(a[1], b[1], 2e-6); }
    const R = 14 * s + 4, n2 = M.integrate((x) => { const v = M.fx(sh, s, c, x); return v[0] ** 2 + v[1] ** 2; }, -R, R, 4000, br);
    const x2 = M.integrate((x) => { const v = M.fx(sh, s, c, x); return x * x * (v[0] ** 2 + v[1] ** 2); }, -R, R, 4000, br);
    const [sx, sk] = M.spreads(sh, s, c);
    near(Math.sqrt(x2 / n2), sx, 1e-6);
    const K = 40 / s, h2 = M.integrate((k) => { const v = M.fhat(sh, s, c, k); return v[0] ** 2 + v[1] ** 2; }, -K, K, 8000);
    if (sh !== 1) near(h2, n2, 2e-4 * n2); // Plancherel (the box's tail 1/xi^2 is cut off, checked separately below)
    if (sh !== 1) { const d = 1e-5, fp = M.integrate((x) => { const a = M.fx(sh, s, c, x + d), b = M.fx(sh, s, c, x - d); return ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2) / (4 * d * d); }, -R, R, 4000, br); near(Math.sqrt(fp / (4 * PI * PI) / n2), sk, 1e-4 * sk); }
  }
  { const s = 1, K = 2000, h2 = M.integrate((k) => M.fhat(1, s, 0, k)[0] ** 2, -K, K, 400000); ok(Math.abs(h2 - s) < 2e-3 && h2 < s, `box: Plancherel up to the 1/xi^2 tail (${h2.toFixed(5)})`); ok(M.spreads(1, 1, 0)[1] === Infinity, 'box has infinite sigma_xi'); }
  near(M.spreads(0, 0.7, 0).reduce((a, b) => a * b), M.BOUND, 1e-15);
  near(M.spreads(2, 1.9, 0).reduce((a, b) => a * b) / M.BOUND, Math.sqrt(1.2), 1e-12);
  near(M.spreads(3, 0.4, 0).reduce((a, b) => a * b) / M.BOUND, Math.SQRT2, 1e-12);
  near(M.spreads(4, 1, 2).reduce((a, b) => a * b) / M.BOUND, Math.sqrt(5), 1e-12);
  ok([0, 1, 2, 3, 4].every((sh) => { const p = M.spreads(sh, 1.1, 2.5); return p[0] * p[1] >= M.BOUND * (1 - 1e-12); }), 'uncertainty bound holds for every family');
  for (const sh of [0, 1, 2, 3, 4]) near(M.spreads(sh, M.sOfSigma(sh, 0.3), 1)[0], 0.3, 1e-12);
  // 2. Poisson summation
  for (const s of [0.2, 0.6, 1, 2.4]) for (const x of [0, 0.13, 0.5, -0.37]) near(M.periodized(s, x, 40), M.dual(s, x, 40), 1e-13);
  for (const t of [0.1, 0.5, 1, 3.7]) near(M.theta(t, 200), M.theta(1 / t, 200) / Math.sqrt(t), 1e-12);
  near(M.periodized(0.6, 0, 1), 1.00032441108, 1e-10);
  ok(Math.abs(M.dual(0.6, 0, 3) - M.dual(0.6, 0, 40)) > 1e-8 && Math.abs(M.periodized(0.6, 0, 1) - M.periodized(0.6, 0, 40)) < 1e-14, 'narrow Gaussian: space side fast, frequency side slow');
  // 3. FFT and diffraction
  { const n = 64, re = new Float64Array(n), im = new Float64Array(n); let e = 0; for (let i = 0; i < n; i++) { re[i] = Math.sin(i * 1.3) + (i % 5) * 0.2; im[i] = Math.cos(i * 0.7); e += re[i] ** 2 + im[i] ** 2; }
    const r0 = Float64Array.from(re), i0 = Float64Array.from(im); M.fft1(re, im); let E = 0; for (let i = 0; i < n; i++) E += re[i] ** 2 + im[i] ** 2; near(E / n, e, 1e-9);
    let d0 = 0; for (let i = 0; i < n; i++) d0 += r0[i] * Math.cos((-2 * PI * 3 * i) / n) - i0[i] * Math.sin((-2 * PI * 3 * i) / n); near(re[3], d0, 1e-9);
    M.fft1(re, im, true); for (let i = 0; i < n; i++) { near(re[i] / n, r0[i], 1e-12); near(im[i] / n, i0[i], 1e-12); } }
  near(M.J1(1), 0.4400505857449335, 1e-12); near(M.J1(3.8317059702075125), 0, 1e-10); near(M.J1(10), 0.04347274616886144, 1e-12);
  for (const sh of [0, 1, 2, 3]) {
    const d = M.diffraction(sh, 1), F0 = d.at(0, 0);
    near(d.ex, d.ek, 1e-10);
    near(F0, M.apertureArea(sh, 1), sh === 1 || sh === 2 ? 1e-12 : 3e-3);
    let mx = 0; for (let a = -44; a <= 44; a += 4) for (let b = -44; b <= 44; b += 4) mx = Math.max(mx, Math.abs(d.at(a, b) - M.apertureFT(sh, 1, a * d.dk, b * d.dk)));
    ok(mx < 0.01 * F0, `aperture ${sh}: FFT matches the exact transform (max error ${(mx / F0).toExponential(2)} of the peak)`);
  }
  { const d = M.diffraction(0, 1); let k = 1; while (d.at(k, 0) > 0) k++; const a = d.at(k - 1, 0), b = d.at(k, 0), z = (k - 1 + a / (a - b)) * d.dk; ok(Math.abs(z - 1.2197) < 0.01, `first dark ring of the Airy pattern at 1.2197/D (FFT: ${z.toFixed(4)})`); }
};
