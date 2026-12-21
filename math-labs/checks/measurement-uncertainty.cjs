// Measurement and uncertainty: the pendulum (K(0) = pi/2, the large-amplitude series, the worked example, Monte Carlo
// against linear propagation, the systematic bias ~ theta^2/8); least squares (exact on noiseless data, the closed-form
// covariance of the worked example, residuals orthogonal to 1 and x, the Delta chi^2 = 2.30 ellipse holding 68% of
// repeats); chi-squared (tabulated quantiles, mean nu, p uniform under the true model, overfitting and underfitting).
module.exports = (M, { ok, near }) => {
  const PI = Math.PI, DEG = PI / 180;
  // the pendulum
  near(M.ellK(0), PI / 2, 1e-14); near(M.ellK(Math.SQRT1_2), 1.8540746773013719, 1e-12);
  for (const a of [2, 5, 10]) { const r = M.period(1, a * DEG) / M.period(1, 1e-9); near(r, 1 + (a * DEG) ** 2 / 16 + (11 / 3072) * (a * DEG) ** 4, 1e-7); }
  near(M.period(1, 1e-9), 2 * PI * Math.sqrt(1 / M.G0), 1e-12);
  { const P = M.pendulum(1, 0.002, 10, 0.1, 10 * DEG); near(P.Tt, 2.0109, 1e-4); near(P.sT, 0.0141421, 1e-6); near(P.rT, 0.014065, 1e-5); near(P.sg, 0.1387, 1e-4); near(P.gNom, 9.7627, 1e-4); near(P.bias / M.G0, -((10 * DEG) ** 2) / 8, 2e-4); near(P.mcSd / P.sg, 1, 0.04); near(P.mcMean, P.gNom, 0.01); }
  { const P = M.pendulum(0.5, 0.01, 40, 0.05, 3 * DEG); ok(P.rL > P.rT, 'with many swings timed, the length dominates'); near(Math.hypot(P.rL, P.rT) * P.gNom, P.sg, 1e-12); }
  ok(Math.abs(M.pendulum(1, 0.002, 50, 0.1, 30 * DEG).bias) > M.pendulum(1, 0.002, 50, 0.1, 30 * DEG).sg, 'a wide swing makes the systematic error dominate');
  // least squares
  { const xs = M.loads(8), ys = xs.map((x) => 2 + 12 * x), F = M.lineFit(xs, ys, xs.map(() => 1)); near(F.a, 2, 1e-12); near(F.b, 12, 1e-12); near(F.chi2, 0, 1e-20);
    near(F.sb, 1 / Math.sqrt(17.357142857142858), 1e-12); near(F.sb, 0.2400, 1e-4); near(F.sa, 0.7488, 1e-4); near(F.rho, -0.8815, 1e-4); near(F.cab, -2.75 * F.vb, 1e-12); }
  { const d = M.springData(10, 0.8, 5), F = M.lineFit(d.xs, d.ys, d.ss); let s0 = 0, s1 = 0; d.xs.forEach((x, i) => { const r = d.ys[i] - F.a - F.b * x; s0 += r; s1 += r * x; }); near(s0, 0, 1e-9); near(s1, 0, 1e-9); ok(F.nu === 8, "two parameters fitted"); }
  { const d = M.springData(8, 1, 7), F = M.lineFit(d.xs, d.ys, d.ss), Ft = { ...F, a: M.SPRING.a, b: M.SPRING.b }; let inn = 0, K = 3000; const sa = [], sb = [];
    for (let k = 0; k < K; k++) { const e = M.springData(8, 1, 5000 + k), G = M.lineFit(e.xs, e.ys, e.ss); if (M.inEllipse(Ft, G.a, G.b, 2.2958)) inn++; sa.push(G.a); sb.push(G.b); }
    near(inn / K, 0.6827, 0.025); near(M.sd(sa), F.sa, 0.04); near(M.sd(sb), F.sb, 0.012); near(M.mean(sb), M.SPRING.b, 0.02);
    const E = M.ellipse(F, 1); ok(E.every(([a, b]) => Math.abs(a - F.a) <= F.sa * 1.0001 && Math.abs(b - F.b) <= F.sb * 1.0001), 'the Delta chi^2 = 1 ellipse fits inside the one-sigma box');
    near(Math.max(...E.map((p) => p[0])) - F.a, F.sa, 2e-3); }
  // chi-squared
  near(M.chi2cdf(3.841458820694124, 1), 0.95, 1e-10); near(M.chi2cdf(18.307038053275146, 10), 0.95, 1e-10); near(M.chi2cdf(2, 2), 1 - Math.exp(-1), 1e-12); near(M.chi2cdf(2, 20), 1.11418e-7, 1e-11);
  { let m = 0; const h = 0.01; for (let x = h / 2; x < 80; x += h) m += x * M.chi2pdf(x, 9) * h; near(m, 9, 1e-3); near(M.gammaln(5), Math.log(24), 1e-10); }
  { let lowP = 0, K = 400; const ps = []; for (let s = 1; s <= K; s++) { const b = M.ballData(12, s), F = M.polyFit(b.xs, b.ys, b.xs.map(() => M.BALL.sig), 2); ps.push(F.p); if (F.p < 0.05) lowP++; } near(lowP / K, 0.05, 0.03); near(M.mean(ps), 0.5, 0.05); }
  { const b = M.ballData(12, 3), s = b.xs.map(() => 0.02), F1 = M.polyFit(b.xs, b.ys, s, 1), F2 = M.polyFit(b.xs, b.ys, s, 2), F5 = M.polyFit(b.xs, b.ys, s, 5);
    ok(F1.red > 100 && F1.p < 1e-12, 'a straight line underfits the parabola'); near(F2.chi2, 7.547, 1e-3); near(F2.p, 0.580, 1e-3); ok(F5.chi2 < F2.chi2 && F5.red < 1, 'more parameters always lower chi^2');
    const half = M.polyFit(b.xs, b.ys, s.map((x) => x / 2), 2); near(half.chi2, 4 * F2.chi2, 1e-9); ok(half.p < 1e-3, 'halved error bars reject the right model'); }
  { const xs = [0, 0.3, 0.7, 1, 1.4], ys = xs.map((t) => 1 - 2 * t + 0.5 * t ** 3), F = M.polyFit(xs, ys, xs.map(() => 0.1), 3); xs.forEach((t) => near(F.f(t), 1 - 2 * t + 0.5 * t ** 3, 1e-9)); near(F.chi2, 0, 1e-15); }
};
