// Checks for the numerical analysis models (topics/numerical-analysis.js): stability factors, cancellation,
// Chebyshev interpolation, the rounding model, orders of convergence of root finders, and Gauss-Legendre quadrature.
module.exports = (M, { ok, near }) => {
  // stability: Euler factor -1 at h = 0.4, RK4 boundary |R(z)| = 1 at z = -2.7853, implicit Euler always inside
  near(M.RE(-5 * 0.4), -1, 1e-12); near(Math.abs(M.RK(-5 * M.RK4_LIMIT)), 1, 1e-9);
  ok([0.1, 0.5, 2, 50].every((h) => Math.abs(M.RB(-5 * h)) < 1), 'implicit Euler is A-stable on the negative axis');
  near(M.RK(-0.1), Math.exp(-0.1), 1e-7);   // local error O(z^5)
  // cancellation: the stable form is accurate; the direct one loses everything at x = 1e-16
  near(M.stable(1e-8), 0.5 - 1.25e-9, 1e-15); ok(M.direct(1e-16) === 0 && M.relErr(1e-16) === 1, 'total cancellation');
  // Runge: equispaced interpolation diverges, Chebyshev converges like 1.22^-n
  { const e10 = M.maxErr(M.interp(10, false)), e20 = M.maxErr(M.interp(20, false)), c10 = M.maxErr(M.interp(10, true)), c20 = M.maxErr(M.interp(20, true)); ok(e20 > e10 && e10 > 1.5, 'Runge divergence'); ok(c20 < c10 && c20 < 0.03, 'Chebyshev convergence'); near(Math.log(c10 / c20) / 10, Math.log((1 + Math.sqrt(26)) / 5), 0.06); }
  // rounding model: |fl(x) - x| <= u |x| with u = 2^-p; fl is idempotent; ties go to even
  for (const p of [2, 3, 5, 8, 24]) { const u = 2 ** -p; let worst = 0; for (let i = 0; i < 4000; i++) { const x = 0.25 + 7.7 * i / 4000 + 1e-7; worst = Math.max(worst, Math.abs(M.fl(x, p) - x) / x); ok(M.fl(M.fl(x, p), p) === M.fl(x, p), 'idempotent'); } ok(worst <= u + 1e-15 && worst > 0.7 * u, `unit roundoff 2^-${p}`); }
  ok(M.fl(5.3, 3) === 5 && M.fl(4.5, 3) === 4 && M.fl(5.5, 3) === 6 && M.fl(7.9, 3) === 8, 'round to nearest, ties to even');
  ok(M.floatsIn(1, 1.99, 4).length === 8 && M.ulpAt(3, 4) === 0.25, 'spacing 2^(e-p+1)');
  ok(M.fl(0.1, 53) === 0.1 && M.fl(1 / 3, 24) === Math.fround(1 / 3), 'agrees with binary64 and binary32');
  // root finding: orders 1 (bisection), 2 (Newton), 1.618 (secant) at simple roots, Newton linear with ratio 2/3 at a triple root
  for (const F of M.RF) near(F.f(F.r), 0, 1e-12);
  { const F = M.RF[0]; near(M.orderEst(M.newton(F, 3, 40).map((x) => Math.abs(x - F.r))), 2, 0.15); near(M.orderEst(M.secant(F, 3, 3.1, 40).map((x) => Math.abs(x - F.r))), (1 + Math.sqrt(5)) / 2, 0.2); }
  { const F = M.RF[1], e = M.bisection(F, 40).map((x) => Math.abs(x - F.r)); ok(e.every((x, k) => x <= 2 ** -(k + 1) + 1e-15), 'bisection error <= (b-a)/2^(k+1)'); near(M.orderEst(M.newton(F, 3, 40).map((x) => Math.abs(x - F.r))), 2, 0.2); }
  { const F = M.RF[2], xs = M.newton(F, 2, 30), e = xs.map((x) => Math.abs(x - 1)); near(e[10] / e[9], 2 / 3, 1e-9); }
  // Gauss-Legendre: n = 2 nodes +-1/sqrt3, n = 3 weights 5/9, 8/9; weights sum to 2; exact to degree 2n - 1 but not 2n
  { const G = M.gaussLegendre(2); near(G.x[1], 1 / Math.sqrt(3), 1e-14); near(G.w[0], 1, 1e-14); }
  { const G = M.gaussLegendre(3); near(G.x[2], Math.sqrt(0.6), 1e-14); near(G.w[0], 5 / 9, 1e-14); near(G.w[1], 8 / 9, 1e-14); }
  for (let n = 1; n <= 10; n++) {
    const G = M.gaussLegendre(n); near(G.w.reduce((a, b) => a + b, 0), 2, 1e-12);
    for (let d = 0; d <= 2 * n - 1; d++) near(M.gaussQ((x) => x ** d, n), d % 2 ? 0 : 2 / (d + 1), 1e-12);
    ok(Math.abs(M.gaussQ((x) => x ** (2 * n), n) - 2 / (2 * n + 1)) > 1e-6, `not exact for degree 2n, n = ${n}`);
    // nodes are separated by the cumulative weights (each rectangle of the figure contains its node)
    let c = -1; ok(G.x.every((x, i) => { const ok1 = x > c && x < c + G.w[i]; c += G.w[i]; return ok1; }), 'Chebyshev-Markov-Stieltjes separation');
  }
  near(M.gaussQ(Math.exp, 5), Math.E - 1 / Math.E, 1e-9); near(M.trapQ((x) => 1 + 3 * x, 3), 2, 1e-12); near(M.trapQ((x) => x * x, 3), 1, 1e-12);
  ok(Math.abs(M.trapQ(Math.exp, 11) - M.QF[0].I) > 1e-3 && Math.abs(M.gaussQ(Math.exp, 5) - M.QF[0].I) < 1e-9, 'Gauss beats the trapezoid rule');
};
