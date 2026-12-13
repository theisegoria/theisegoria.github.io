// The mean value theorem and Taylor's theorem. Mean value points: the quartic on [-2, 2] has m = 0.3 and c = 0, +-sqrt 2;
// every reported c satisfies f'(c) = m and lies inside; the cusp |x|^(2/3) has none on [-1, 1] and c = (2/(3m))^3 on
// [0.1, 2]; the sawtooth gives every point without a jump, none with one; the semicircle on [-2, 2] gives c = 0; the
// shear g_1 vanishes at both ends. Taylor: Maclaurin coefficients of e^x (1/k!), ln(1+x) ((-1)^(k-1)/k) and
// 1/(1+x^2) (1, 0, -1, 0, ...); the derivatives of e^(-1/x^2) agree with high-precision values and with central
// differences; |R_n| never exceeds the Lagrange bound; the Lagrange point xi reproduces R_n; the root test recovers the
// radii 1 + a and sqrt(1 + a^2). Cauchy and L'Hopital: the ratios tend to the published limits, the small-t series
// match the direct formulas, every Cauchy point solves f'(c) g(x) = g'(c) f(x) and lies in (0, x), and f'/g' for
// t^2 sin(1/t) over sin t takes values near -1 and +1 arbitrarily close to 0.
module.exports = (M, { ok, near, values }) => {
  // 1. mean value theorem
  { const r = M.mvtPoints(0, -2, 2); near(r.m, 0.3, 1e-12); values(r.cs.map((c) => Math.round(c * 1e9) / 1e9 + 0), [-1.414213562, 0, 1.414213562]); }
  for (const [fi, a, b] of [[0, -1.7, 0.9], [1, -3, 3], [1, -0.4, 2.2], [4, -1.5, 1.9], [2, 0.3, 2.4]]) {
    const r = M.mvtPoints(fi, a, b); ok(r.cs.length > 0, `mean value point exists (${fi}, ${a}, ${b})`);
    for (const c of r.cs) { ok(c > a && c < b, 'c lies inside (a, b)'); near(M.FM[fi].d(c), r.m, 1e-9); }
    near(M.shear(fi, a, r.m, 1, b), 0, 1e-12);
  }
  ok(M.mvtPoints(2, -1, 1).cs.length === 0 && !M.mvtPoints(2, -1, 1).H.diff, 'cusp inside: no point c, not differentiable');
  { const r = M.mvtPoints(2, 0.1, 2); values(r.cs.map((c) => Math.round(c * 1e8)), [Math.round(((2 / 3) / r.m) ** 3 * 1e8)]); }
  ok(M.mvtPoints(3, 0.2, 0.8).all, 'sawtooth without a jump: every point');
  ok(!M.mvtPoints(3, 0.5, 1.5).all && !M.mvtPoints(3, 0.5, 1.5).H.diff, 'sawtooth with an inner jump: none');
  { const h = M.hypotheses(3, 0.2, 1); ok(!h.cont && h.diff, 'jump at b: not continuous on [a, b], differentiable on (a, b)'); const h0 = M.hypotheses(3, 0, 0.9); ok(h0.cont && h0.diff, 'jump at a is harmless (right-continuous)'); }
  values(M.mvtPoints(4, -2, 2).cs.map((c) => Math.round(c * 1e9) + 0), [0]);

  // 2. Taylor
  values(M.taylorCoeffs(0, 0, 6).map((c, k) => Math.round(c * M.fact(k) * 1e12) / 1e12), [1, 1, 1, 1, 1, 1, 1]);
  { const c = M.taylorCoeffs(2, 0, 8); for (let k = 1; k <= 8; k++) near(c[k], (k % 2 ? 1 : -1) / k, 1e-12); }
  values(M.taylorCoeffs(3, 0, 8).map((c) => Math.round(c * 1e12) / 1e12 + 0), [1, 0, -1, 0, 1, 0, -1, 0, 1]);
  values(M.taylorCoeffs(4, 0, 10).map((c) => c + 0), new Array(11).fill(0));
  // high-precision derivatives of e^(-1/x^2) (mpmath, 60 digits)
  near(M.deriv(4, 1, 1) / (2 * Math.exp(-1)), 1, 1e-13);
  near(M.deriv(4, 2, 1) / (-2 * Math.exp(-1)), 1, 1e-13); // f'' = (4/x^6 - 6/x^4) e^(-1/x^2)
  for (const t of [0.4, 0.9, -1.3, 2.2]) for (const k of [3, 8, 14]) { const e = 1e-5 * Math.abs(t); near(M.deriv(4, k, t), (M.deriv(4, k - 1, t + e) - M.deriv(4, k - 1, t - e)) / (2 * e), 2e-6 * Math.max(1, Math.abs(M.deriv(4, k, t)))); }
  for (const fi of [0, 1, 3]) for (const k of [1, 4, 9]) { const t = 0.7, e = 1e-5; near(M.deriv(fi, k, t), (M.deriv(fi, k - 1, t + e) - M.deriv(fi, k - 1, t - e)) / (2 * e), 1e-6 * Math.max(1, Math.abs(M.deriv(fi, k, t)))); }
  for (const [fi, a] of [[0, 0], [1, 0.5], [2, 0], [3, 0.5], [4, 1]]) for (const n of [1, 3, 6, 10]) for (const x of [a - 0.6, a + 0.4, a + 0.9]) {
    if (fi === 2 && x <= -1) continue;
    const c = M.taylorCoeffs(fi, a, n), R = M.FT[fi].f(x) - M.horner(c, x - a);
    ok(Math.abs(R) <= M.lagrangeBound(fi, n, a, x) * (1 + 1e-9) + 1e-15, `|R_n| <= Lagrange bound (${fi}, n=${n}, x=${x})`);
  }
  for (const [fi, a, n, x] of [[0, 0, 4, 1.5], [2, 0, 3, 0.8], [3, 0.5, 5, 1.2]]) {
    const r = M.lagrangeXi(fi, n, a, x); ok(r && r.xi > Math.min(a, x) && r.xi < Math.max(a, x), 'xi lies between a and x');
    near(M.deriv(fi, n + 1, r.xi) * (x - a) ** (n + 1) / M.fact(n + 1), M.FT[fi].f(x) - M.horner(M.taylorCoeffs(fi, a, n), x - a), 1e-10);
  }
  { const a = 0.5, c = M.taylorCoeffs(2, a, 40); near(Math.abs(c[39] / c[40]), 40 / 39 * 1.5, 1e-9); near(M.FT[2].R(a), 1.5, 1e-15); }
  { const a = 1, c = M.taylorCoeffs(3, a, 23); const root = Math.max(...[20, 21, 22, 23].map((k) => Math.abs(c[k]) ** (1 / k))); near(1 / root, Math.SQRT2, 0.06); }
  near(M.horner(M.taylorCoeffs(0, 0, 20), 1), Math.E, 1e-15);

  // 3. Cauchy and L'Hopital
  for (let pi = 0; pi < 5; pi++) { const P = M.PAIRS[pi]; near(P.f(1e-3) / P.g(1e-3), P.L, 2e-3); if (pi < 4) near(P.df(1e-3) / P.dg(1e-3), P.L, 2e-3); }
  near(M.tms(0.09), 0.09 - Math.sin(0.09), 1e-12); near(M.tmt(0.09), Math.tan(0.09) - 0.09, 1e-12); near(M.emx(0.09), Math.expm1(0.09) - 0.09, 1e-12); near(M.omc(0.5), 1 - Math.cos(0.5), 1e-16);
  near(M.tms(0.1001), M.tms(0.0999), 1e-5); near(M.PAIRS[1].f(1e-4) / M.PAIRS[1].g(1e-4), 1 / 6, 1e-8);
  for (const [pi, x] of [[0, 1.5], [1, 2.2], [2, 1.1], [3, 2], [4, 0.5]]) {
    const P = M.PAIRS[pi], r = M.cauchyPoints(pi, x); ok(r.cs.length > 0, `Cauchy point exists (pair ${pi})`);
    near(r.slope, P.f(x) / P.g(x), 1e-15);
    for (const c of r.cs.slice(0, 10)) { ok(c > 0 && c < x, 'c in (0, x)'); near(P.df(c) * P.g(x) - P.dg(c) * P.f(x), 0, 1e-9); }
  }
  // pair 0 with x small: c / x -> 1/2? For f = 1 - cos t, g = t^2 the condition sin c / (2c) = (1 - cos x)/x^2 forces c ~ x/sqrt 2.
  { const x = 0.01, c = M.cauchyPoints(0, x).cs[0]; near(c / x, 1 / Math.SQRT2, 1e-4); }
  { const P = M.PAIRS[4]; for (const k of [50, 500]) { near(P.df(1 / (2 * k * Math.PI)) / P.dg(1 / (2 * k * Math.PI)), -1, 1e-3); near(P.df(1 / ((2 * k + 1) * Math.PI)) / P.dg(1 / ((2 * k + 1) * Math.PI)), 1, 1e-3); } ok(M.cauchyPoints(4, 0.5).cs.length >= 50, 'infinitely many Cauchy points for t^2 sin(1/t) over sin t'); }
};
