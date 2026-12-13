// Metric spaces: l^p norms (exact values, ordering ||x||_inf <= ||x||_p <= ||x||_1, limit p -> inf), points of the 3D
// unit sphere satisfy sum |x_i|^p = 1, Minkowski holds for p >= 1 and fails for p = 1/2 at (1,0),(0,1);
// unit-ball area and volume against pi, 4 pi / 3, 2, 4/3 and the cube; Banach: the rotate-and-shrink orbit has
// d(x_n, x*) = q^n d(x_0, x*) exactly, the nonlinear map's fixed point is fixed, its Lipschitz constant is q, and the
// a priori bound holds; exact rationals: sqrt 2 truncations within 10^-n, convergents p/q of sqrt 2 with p^2-2q^2=+-1,
// usual tail diameter 1/(q_n q_n+1) and 3-adic gaps >= 1, Leibniz error below 4/(2n+3),
// |sum 3^k + 1/2|_3 = 3^-(n+1), the ultrametric inequality, and tail diameters of the eventually constant sequence.
module.exports = (M, { ok, near }) => {
  near(M.pnorm([3, 4], 2), 5, 1e-12); near(M.pnorm([3, -4], 1), 7, 1e-12); near(M.pnorm([3, -4], Infinity), 4, 1e-12);
  near(M.pnorm([1, 1], 0.5), 4, 1e-12); near(M.pnorm([2, -1, 2], 3), 17 ** (1 / 3), 1e-12);
  near(M.pnorm([0.3, -0.7, 0.2], 400), 0.7, 2e-3);
  let s = 11; const r = () => { s = (s * 48271) % 2147483647; return (s / 2147483647) * 4 - 2; };
  for (let i = 0; i < 200; i++) {
    const x = [r(), r(), r()], p = 1 + Math.abs(r()) * 3, q = p + 0.5 + Math.abs(r());
    ok(M.pnorm(x, Infinity) <= M.pnorm(x, q) + 1e-12 && M.pnorm(x, q) <= M.pnorm(x, p) + 1e-12 && M.pnorm(x, p) <= M.pnorm(x, 1) + 1e-12, 'p-norms decrease in p');
    const a = [r(), r()], b = [r(), r()], ab = [a[0] + b[0], a[1] + b[1]];
    ok(M.pnorm(ab, p) <= M.pnorm(a, p) + M.pnorm(b, p) + 1e-12, 'Minkowski for p >= 1');
  }
  near(M.pnorm([1, 1], 0.5), 4, 1e-12); ok(M.pnorm([1, 1], 0.5) > M.pnorm([1, 0], 0.5) + M.pnorm([0, 1], 0.5), 'triangle inequality fails for p = 1/2');
  for (const p of [0.5, 1, 1.7, 2, 3.5, 8]) for (const [u, w] of [[0.3, 0.2], [2.1, -0.9], [-1, 1.2], [0, 0]]) {
    const P = M.ballPoint(u, w, p); near(Math.abs(P[0]) ** p + Math.abs(P[1]) ** p + Math.abs(P[2]) ** p, 1, 1e-10);
    const r2 = Math.hypot(...P), [lo, hi] = M.radiusRange(p, 3); ok(r2 >= lo - 1e-9 && r2 <= hi + 1e-9, 'Euclidean radius within its range');
  }
  for (const p of [0.5, 1, 2, 5]) M.ballCurve(p, 360).forEach((P) => near(M.pnorm(P, p), 1, 1e-10));
  near(M.gamma(5), 24, 1e-10); near(M.gamma(0.5), Math.sqrt(Math.PI), 1e-12);
  near(M.area2(2), Math.PI, 1e-12); near(M.area2(1), 2, 1e-12); near(M.vol3(2), (4 * Math.PI) / 3, 1e-12); near(M.vol3(1), 4 / 3, 1e-12);
  near(M.area2(0.5), 2 / 3, 1e-12); near(M.vol3(400), 8, 0.05); ok(M.vol3(3) > M.vol3(2) && M.vol3(2) > M.vol3(1.5), 'volume grows with p');
  // Banach
  for (const [q, th] of [[0.8, 0.6], [0.5, 2], [0.95, 0.1]]) {
    const m = M.makeMap(0, q, th), xs = M.fixedPoint(m), O = M.orbit(m, [1.8, 1.2], 30), d0 = Math.hypot(1.8 - xs[0], 1.2 - xs[1]);
    near(xs[0], M.C0[0], 1e-12); near(xs[1], M.C0[1], 1e-12);
    O.forEach((x, k) => near(Math.hypot(x[0] - xs[0], x[1] - xs[1]), q ** k * d0, 1e-12));
  }
  for (const q of [0.3, 0.6, 0.8, 0.95]) {
    const m = M.makeMap(1, q, 0), xs = M.fixedPoint(m), fx = m.f(xs);
    near(fx[0], xs[0], 1e-12); near(fx[1], xs[1], 1e-12);
    const L = M.lipEstimate(m); ok(L <= q + 1e-9 && L > q * 0.99, 'Lipschitz constant of the cosine map is q');
    const O = M.orbit(m, [-2, 2], 40), d01 = Math.hypot(O[1][0] - O[0][0], O[1][1] - O[0][1]);
    O.forEach((x, k) => ok(Math.hypot(x[0] - xs[0], x[1] - xs[1]) <= (q ** k * d01) / (1 - q) + 1e-12, 'a priori bound'));
    const n = M.aprioriSteps(q, d01, 1e-6), xn = O[Math.min(n, 40)]; if (n <= 40) ok(Math.hypot(xn[0] - xs[0], xn[1] - xs[1]) <= 1e-6, 'a priori step count suffices');
  }
  near(M.aprioriSteps(0.5, 1, 1e-6), 21, 0.5);
  // completeness
  ok(M.isqrt(2n * 10n ** 40n) === 141421356237309504880n, 'isqrt of 2e40');
  for (let n = 0; n < 20; n++) { const a = M.sqrt2trunc(n), x = Number(a[0]) / Number(a[1]); ok(x <= Math.SQRT2 + 1e-15 && Math.SQRT2 - x < 10 ** -n + 1e-15, 'sqrt 2 truncation within 10^-n'); }
  { const A = M.terms(0, 24);
    A.forEach((a, n) => { const d = a[0] * a[0] - 2n * a[1] * a[1]; ok(d === 1n || d === -1n, 'Pell: p^2 - 2q^2 = +-1'); ok(Math.abs(Number(a[0]) / Number(a[1]) - Math.SQRT2) < 1 / Number(a[1]) ** 2 + 1e-15, '|p/q - sqrt 2| < 1/q^2'); });
    for (let n = 0; n + 1 < A.length; n++) { near(M.absR(M.rsub(A[n + 1], A[n])), 1 / (Number(A[n][1]) * Number(A[n + 1][1])), 1e-15); ok(M.abs3(M.rsub(A[n + 1], A[n])) >= 1, 'consecutive convergents are 3-adically at least 1 apart'); }
    const t = M.tailDiam(M.distMatrix(A, 0)); for (let n = 0; n + 1 < A.length; n++) near(t[n], 1 / (Number(A[n][1]) * Number(A[n + 1][1])), 1e-15);
    near(M.nEps(t, 0.01), 3, 0.5); }
  M.terms(1, 24).forEach((a, n) => { const x = Number(a[0]) / Number(a[1]); ok(Math.abs(x - Math.PI) < 4 / (2 * n + 3), 'Leibniz alternating-series error'); });
  M.terms(2, 20).forEach((a, n) => near(M.abs3(M.rsub(a, M.rat(-1n, 2n))), 3 ** -(n + 1), 1e-15));
  near(M.abs3(M.rat(18n)), 1 / 9, 1e-15); near(M.abs3(M.rat(1n, 9n)), 9, 1e-12); near(M.abs3(M.rat(5n, 7n)), 1, 1e-15);
  { const A = M.terms(1, 12), m3 = M.METRICS[1]; for (const x of A) for (const y of A) for (const z of A.slice(0, 5)) ok(m3(x, z) <= Math.max(m3(x, y), m3(y, z)) + 1e-15, 'ultrametric inequality'); }
  { const td = M.terms(3, 12), Dm = M.distMatrix(td, 2), t = M.tailDiam(Dm); ok(t[4] === 0 && t[3] === 1, 'discrete tail diameter vanishes from the constant tail'); near(M.nEps(t, 0.5), 4, 0.5); }
  { const t = M.tailDiam(M.distMatrix(M.terms(2, 16), 0)); ok(t.every((x, k) => k === 15 || x > 1), 'sum of powers of 3 is not Cauchy in R'); }
  { const t = M.tailDiam(M.distMatrix(M.terms(0, 16), 1)); ok(M.nEps(t, 0.5) === null, 'convergents not 3-adically Cauchy'); }
};
