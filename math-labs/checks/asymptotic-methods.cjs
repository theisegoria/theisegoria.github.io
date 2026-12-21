// Asymptotic methods. (1) Lanczos ln Gamma against published values (ln 100! = 363.73937555556347, Gamma(1/2) = sqrt pi,
// 10! exactly); the Laplace integral computed by quadrature equals n!/(n^(n+1) e^-n); Stirling's relative error times 12n
// tends to 1, and with K correction terms the error falls like n^-(K+1). (2) Airy: Ai(0) = 0.355028053887817,
// Ai(1) = 0.135292416312881, Ai(-1) = 0.535560883292352, Ai(2) = 0.0349241304232744; Ai'(0) = -0.258819403792807 by a
// difference quotient; Ai solves Ai'' = x Ai; phi'(t0) = 0 at the saddles and phi(sqrt x) = -(2/3) x^{3/2}; Im phi is
// constant and Re phi decreases away from the saddle along each steepest descent branch; integrating e^phi along the
// steepest descent paths (one saddle for x > 0, two for x < 0) reproduces Ai; the saddle approximations have the published
// relative errors (about 5/72 zeta at x > 0). (3) F(1) = e E1(1) = 0.596347362323194 (Gompertz's constant), e^10 E1(10) =
// 0.0915633339397881; the error of every partial sum is below the first omitted term and has the alternating sign
// (-1)^N; the optimal N is within one of x and its error is below the smallest term.
module.exports = (M, { ok, near, values }) => {
  // 1. Gamma and Stirling
  near(M.lgamma(101), 363.73937555556347, 1e-10);
  near(Math.exp(M.lgamma(0.5)), Math.sqrt(Math.PI), 1e-13);
  near(Math.exp(M.lgamma(11)), 3628800, 1e-6);
  for (const n of [3, 10, 40]) near(M.laplaceIntegral(n), Math.exp(M.lgamma(n + 1) - (n + 1) * Math.log(n) + n), 1e-9 * Math.exp(M.lgamma(n + 1) - (n + 1) * Math.log(n) + n));
  { const n = 1000, r = -12 * n * M.relErr(n, 0); ok(Math.abs(r - 1) < 2e-3, `12 n times Stirling's relative error tends to 1 (${r})`); }
  for (const K of [0, 1, 2]) { const r = M.relErr(20, K) / M.relErr(40, K), want = 2 ** (K + 1); ok(Math.abs(r / want - 1) < 0.15, `with ${K} corrections the error falls like n^-${K + 1} (ratio ${r.toFixed(3)} vs ${want})`); }
  near(Math.exp(M.lnStirling(10, 1)), 3628684.7488972126, 1e-4);

  // 2. Airy
  near(M.airy(0), 0.3550280538878172, 1e-12); near(M.airy(1), 0.1352924163128814, 1e-12);
  near(M.airy(-1), 0.5355608832923521, 1e-12); near(M.airy(2), 0.03492413042327438, 1e-13);
  { const h = 1e-4; near((M.airy(h) - M.airy(-h)) / (2 * h), -0.2588194037928068, 1e-7);
    for (const x of [-3, 0.5, 2.5]) near((M.airy(x + 1e-3) - 2 * M.airy(x) + M.airy(x - 1e-3)) / 1e-6, x * M.airy(x), 2e-5); }
  for (const x of [3, -2]) M.saddles(x).forEach((t) => { const d = M.dphi(t, x); ok(Math.hypot(d[0], d[1]) < 1e-12, `phi'(t0) = 0 at the saddle (${t})`); });
  near(M.phi([Math.sqrt(3), 0], 3)[0], -(2 / 3) * 3 ** 1.5, 1e-12);
  for (const x of [2, -3]) {
    const t0 = x > 0 ? [Math.sqrt(x), 0] : [0, Math.sqrt(-x)], P = M.sdPath(t0, x), im0 = M.phi(t0, x)[1];
    ok(P.every((q) => Math.abs(M.phi(q, x)[1] - im0) < 1e-6), `x = ${x}: Im phi is constant along the steepest descent path`);
    const i0 = P.findIndex((q) => q[0] === t0[0] && q[1] === t0[1]), re = P.map((q) => M.phi(q, x)[0]);
    ok(re.every((r, i) => (i < i0 ? r <= re[i + 1] + 1e-12 : i === i0 || r <= re[i - 1] + 1e-12)), `x = ${x}: Re phi falls monotonically away from the saddle`);
  }
  for (const x of [0.7, 2, 4.5, -1.5, -4]) { const s = M.contourPaths(x, { box: 9, h: 0.002, smax: 14 }).reduce((a, p) => a + M.pathIntegral(p, x)[0], 0); near(s, M.airy(x), 2e-6 * Math.max(1, 1 / Math.abs(M.airy(x)) * 0) + 2e-7); }
  { const z = (2 / 3) * 5 ** 1.5, rel = M.airyAsym(5) / M.airy(5) - 1; ok(Math.abs(rel - 5 / (72 * z)) < 0.001, `Ai(5): saddle error ${rel.toFixed(5)} is about 5/72 zeta`); }
  ok(Math.abs(M.airyAsym(-5) / M.airy(-5) - 1) < 0.01, 'two-saddle formula within 1% at x = -5');

  // 3. the divergent series
  near(M.Fx(1), 0.5963473623231940, 1e-13); near(M.Fx(10), 0.09156333393978808, 1e-14); near(M.Fx(0.5), Math.exp(0.5) * 0.5597735947761608, 1e-13);
  for (const x of [3, 7.5, 12]) for (let N = 1; N <= 25; N++) {
    const e = M.Fx(x) - M.partial(N, x);
    if (!(Math.abs(e) < Math.abs(M.term(N, x)) && Math.sign(e) === (N % 2 ? -1 : 1))) { ok(false, `x = ${x}, N = ${N}: error ${e} vs first omitted term ${M.term(N, x)}`); }
  }
  ok(true, 'every partial-sum error is below the first omitted term with sign (-1)^N');
  for (const x of [5, 10, 15]) { const o = M.optimalN(x, 40); ok(Math.abs(o.N - x) <= 1.5, `x = ${x}: optimal N = ${o.N} is close to x`); ok(o.err < Math.min(...Array.from({ length: 40 }, (_, k) => Math.abs(M.term(k, x)))), `x = ${x}: optimal error below the smallest term`); }
  values([M.optimalN(10, 40).N], [10]);
};
