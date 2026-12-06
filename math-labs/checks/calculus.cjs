// Calculus: the largest delta agrees with closed forms (x^2: min(sqrt(a^2+eps)-|a|, |a|-sqrt(a^2-eps)); the jump
// with L = 1/2: delta = 2(eps - 1/2), none for eps <= 1/2; sin(1/x) at 0: none for eps <= 1 + |L|, every delta beyond;
// x sin(1/x) at 0: delta >= eps, none when |L| >= eps; sin x / x at 0: f(delta) = 1 - eps and delta ~ sqrt(6 eps)) and
// with a brute-force scan. Bisection converges to sqrt 2, and for the jump to 0 where no solution exists. Derivatives
// agree with central differences, D(h) for x^3/3 - x equals x0^2 - 1 + x0 h + h^2/3, the mean value points satisfy
// f'(c) = D, the corner interval has none, one-sided slopes at the corners are -2 and 2. Riemann sums: the left sum of
// cos has the closed form h sin(nh/2) cos((n-1)h/2)/sin(h/2), errors match the Euler-Maclaurin leading terms and
// halve (left) or quarter (midpoint, trapezoid) when n doubles, erf matches published values, and A' = f (FTC).
module.exports = (M, { ok, near, values }) => {
  // 1. limits
  for (const [a, eps] of [[1, 0.3], [1.5, 0.05], [-0.7, 0.2], [0.4, 0.5], [0, 0.25], [-1.2, 1.1]]) {
    const R = M.deltaMax(0, a, a * a, eps), r = Math.abs(a), want = Math.min(Math.sqrt(a * a + eps) - r, a * a >= eps ? r - Math.sqrt(a * a - eps) : Infinity);
    near(R.delta, want, 1e-9);
  }
  ok(M.deltaMax(0, 1, 1.4, 0.3).none && !M.deltaMax(0, 1, 1.2, 0.3).none, 'x^2 at 1: L = 1.4 is too far for eps = 0.3, L = 1.2 is not');
  for (const eps of [0.55, 0.7, 1.2]) near(M.deltaMax(2, 0, 0.5, eps).delta, 2 * (eps - 0.5), 1e-9);
  for (const [L, eps] of [[0.5, 0.5], [0.5, 0.3], [0, 0.9], [1, 0.4]]) ok(M.deltaMax(2, 0, L, eps).none, `jump: no delta (L = ${L}, eps = ${eps})`);
  for (const L of [0, 0.4, -0.3]) { ok(M.deltaMax(3, 0, L, 1 + Math.abs(L) - 0.01).none, 'sin(1/x): none below 1 + |L|'); ok(M.deltaMax(3, 0, L, 1 + Math.abs(L) + 0.01).all, 'sin(1/x): every delta above 1 + |L|'); }
  for (const eps of [0.05, 0.2, 0.6]) { const R = M.deltaMax(4, 0, 0, eps); ok(R.delta >= eps - 1e-12, 'x sin(1/x): delta >= eps'); near(Math.abs(M.FL[4].f(R.xs)), eps, 1e-9); }
  ok(M.deltaMax(4, 0, 0.2, 0.2).none && !M.deltaMax(4, 0, 0.19, 0.2).none, 'x sin(1/x): none exactly when |L| >= eps');
  for (const eps of [0.1, 0.01, 0.001]) { const d = M.deltaMax(1, 0, 1, eps).delta; near(Math.sin(d) / d, 1 - eps, 1e-12); }
  near(M.deltaMax(1, 0, 1, 1e-4).delta / Math.sqrt(6e-4), 1, 1e-4);
  // brute force: the nearest x != a (on a fine grid) with |f(x) - L| >= eps
  const brute = (fi, a, L, eps) => { let best = Infinity; for (let i = 1; i <= 300000; i++) { const s = i * 1e-5; for (const x of [a + s, a - s]) { const y = M.FL[fi].f(x); if (Number.isFinite(y) && Math.abs(y - L) >= eps) best = Math.min(best, s); } if (best < Infinity) break; } return best; };
  for (const [fi, a, eps] of [[1, 0.6, 0.05], [2, -0.3, 0.2], [3, 0.4, 0.3], [3, -0.25, 0.5], [4, 0.15, 0.04], [4, -0.5, 0.1]]) {
    const L = M.limitAt(fi, a).ref, R = M.deltaMax(fi, a, L, eps); near(R.delta, brute(fi, a, L, eps), 1.1e-5);
  }
  { const [p, q] = M.bisect(0, 40).at(-1); near(p, Math.SQRT2, 1e-11); near(q - p, 2 / 2 ** 40, 1e-20); }
  { const it = M.bisect(2, 40), [p, q] = it.at(-1); near(q, 0, 1e-15); ok(Math.abs(M.FL[2].f(p) - 0.5) > 0.49 && Math.abs(M.FL[2].f(q) - 0.5) > 0.49, 'bisection on the jump converges to 0, where f never equals 1/2'); }
  for (const fi of [1, 3, 4]) { const [p, q] = M.bisect(fi, 50).at(-1); near(M.FL[fi].f((p + q) / 2), M.BIS[fi].c, 1e-9); }
  // 2. derivatives
  for (let fi = 0; fi < 3; fi++) for (const x of [-2.1, -0.7, 0.3, 1.6]) { const F = M.FD[fi], e = 1e-5; near(F.d(x), (F.f(x + e) - F.f(x - e)) / (2 * e), 1e-8); near(F.d2(x), (F.d(x + e) - F.d(x - e)) / (2 * e), 1e-7); }
  for (const [x0, h] of [[-1.2, 2], [0.5, -0.3], [1.7, 0.01]]) near(M.dq(0, x0, h), x0 * x0 - 1 + x0 * h + h * h / 3, 1e-12);
  for (const fi of [1, 2]) { const x0 = 0.4, F = M.FD[fi]; near((M.dq(fi, x0, 1e-3) - F.d(x0)) / 1e-3, F.d2(x0) / 2, 2e-3); }
  { const r = M.mvtPoints(0, -1.2, 0.8); near(r.m, 1.44 - 1 - 2.4 + 4 / 3, 1e-12); values(r.cs.map((c) => Math.round(c * 1e6)), [-611010, 611010]); }
  for (const [fi, a, b] of [[1, -1.5, 0.3], [2, 0.2, 2.4], [3, 1.2, 2.5], [0, 0.5, 2.2]]) { const r = M.mvtPoints(fi, a, b); ok(r.cs.length > 0, 'mean value point exists'); for (const c of r.cs) { ok(c > a && c < b, 'c lies inside'); near(M.FD[fi].d(c), r.m, 1e-8); } }
  ok(M.mvtPoints(3, 0.5, 1.5).cs.length === 0, 'corner inside: no mean value point');
  values(M.oneSided(3, 1), [-2, 2]); values(M.oneSided(3, -1), [-2, 2]);
  values(M.turning(0).map((t) => Math.round(t * 1e9) / 1e9), [-1, 1]);
  values(M.turning(3).map((t) => Math.round(t * 1e9) / 1e9 + 0), [-1, 0, 1]);
  // 3. integrals
  for (const [X, n] of [[3, 8], [2.2, 5], [4, 64]]) { const h = X / n; near(M.riemann(0, X, n, 0), (h * Math.sin((n * h) / 2) * Math.cos(((n - 1) * h) / 2)) / Math.sin(h / 2), 1e-12); }
  near(M.erf(1), 0.8427007929497149, 1e-15); near(M.erf(0.5), 0.5204998778130465, 1e-15); near(M.erf(2.5), 0.9995930479825550, 1e-13); near(M.erf(3), 0.9999779095030014, 1e-15); near(M.erf(-1.7), -0.9837904585907746, 1e-15);
  for (let fi = 0; fi < 3; fi++) for (const X of [1, 2.5, 4]) {
    const F = M.FI[fi], I = F.A(X);
    near(M.riemann(fi, X, 4000, 2), I, 1e-7);
    for (let r = 0; r < 4; r++) { const e1 = M.riemann(fi, X, 64, r) - I, e2 = M.riemann(fi, X, 128, r) - I, lead = M.leadingError(fi, X, 128, r); near(e1 / e2, r < 2 ? 2 : 4, 0.03); near(e2 / lead, 1, r < 2 ? 0.01 : 0.003); }
    const e = 1e-5; near((F.A(X + e) - F.A(X - e)) / (2 * e), F.f(X), 1e-8);
  }
  near(M.riemann(3, 3, 6, 2), 1.5, 1e-12); near(M.riemann(3, 3, 7, 2) - 1.5, 1.5 / 7, 1e-12);
  { const F = M.FI[3], e = 1e-6; near((F.A(2) - F.A(2 - e)) / e, 1, 1e-6); near((F.A(2 + e) - F.A(2)) / e, -0.5, 1e-6); }
};
