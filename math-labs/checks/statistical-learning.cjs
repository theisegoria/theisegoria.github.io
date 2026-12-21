// Statistical learning: Legendre recurrence and orthonormality, the pseudo-inverse (least squares normal equations,
// interpolation at the threshold, minimum norm beyond it), the exact bias-variance formulas against a Monte Carlo
// estimate, training error = (n - d - 1) sigma^2 / n for an unbiased fit; ridge and lasso in 2D (KKT, soft-thresholding
// for orthogonal predictors, corners), lasso and ridge paths (KKT, end points), SVM dual feasibility and KKT.
module.exports = (M, { ok, near }) => {
  // Legendre polynomials
  near(M.legendre(0.3, 3)[3], 0.5 * (5 * 0.027 - 3 * 0.3), 1e-14);
  { const n = 4000; let s = 0; for (let i = 0; i < n; i++) { const x = -1 + (2 * (i + 0.5)) / n, f = M.feat(x, 5); s += (f[3] * 4) * (f[3] * 4) * (2 / n); } near(s, 1, 1e-5); }
  // least squares and minimum norm
  { const y = M.XS.map((x) => Math.cos(2 * x)), d = 5, b = M.fitCoef(d, y), r = M.XS.map((x, i) => y[i] - M.evalFit(b, x));
    for (let k = 0; k <= d; k++) near(M.XS.reduce((s, x, i) => s + M.feat(x, d)[k] * r[i], 0), 0, 1e-9); }   // X^T r = 0
  { const y = M.XS.map((x, i) => M.ftrue(x) + 0.25 * M.ZS[i]);
    for (const d of [14, 20, 40]) { const b = M.fitCoef(d, y); ok(M.XS.every((x, i) => Math.abs(M.evalFit(b, x) - y[i]) < 1e-6), `degree ${d} interpolates`); }
    // minimum norm: adding a null-space vector only increases the norm
    const d = 20, b = M.fitCoef(d, y), X = M.XS.map((x) => M.feat(x, d)), z = M.feat(0.123, d).map((v, k) => v + (k % 3) - 1);
    const Pz = M.fitCoef(d, X.map((row) => row.reduce((s, v, k) => s + v * z[k], 0))), nz = z.map((v, k) => v - Pz[k]);
    near(X.reduce((s, row) => s + Math.abs(row.reduce((t, v, k) => t + v * nz[k], 0)), 0), 0, 1e-7);
    near(b.reduce((s, v, k) => s + v * nz[k], 0), 0, 1e-7); }
  // exact errors
  const E = M.errTable();
  ok(E.length === M.DMAX + 1, 'error table covers every degree');
  for (const d of [2, 6, 10]) near(E[d].trVar1 * M.NPT, M.NPT - d - 1, 1e-6);   // trace of I - H
  for (const d of [14, 30, 60]) near(M.expectedTrain(d, 0.3), 0, 1e-10);
  { const d = 6, s = 0.25, ft = M.XT.map(M.ftrue), r = M.mulberry(5), G = M.pinv(d); let acc = 0, NS = 3000;
    for (let k = 0; k < NS; k++) { const y = M.XS.map((x) => M.ftrue(x) + s * M.gauss(r)), b = G.map((row) => row.reduce((a, g, i) => a + g * y[i], 0)); acc += M.XT.reduce((a, x, t) => a + (M.evalFit(b, x) - ft[t]) ** 2, 0) / M.XT.length; }
    near(acc / NS / M.expectedTest(d, s), 1, 0.03); }
  { let best = 0; for (let d = 0; d < 14; d++) if (M.expectedTest(d, 0.25) < M.expectedTest(best, 0.25)) best = d; ok(best === 6, 'best classical degree'); near(M.expectedTest(6, 0.25), 0.0898, 2e-4);
    ok(M.expectedTest(14, 0.25) > 500 && M.expectedTest(60, 0.25) < M.expectedTest(6, 0.25), 'double descent: spike at the threshold, then below the classical optimum'); }
  // ridge and lasso in 2D
  { const r = M.ridge2([1.6, 0.7], 0.5, 0.8); near(Math.hypot(...r.b), 0.8, 1e-9);
    const A = [[1, 0.5], [0.5, 1]], g = [A[0][0] * (r.b[0] - 1.6) + A[0][1] * (r.b[1] - 0.7), A[1][0] * (r.b[0] - 1.6) + A[1][1] * (r.b[1] - 0.7)];
    near(g[0] + r.lam * r.b[0], 0, 1e-8); near(g[1] + r.lam * r.b[1], 0, 1e-8); }
  { for (const t of [0.4, 1, 1.5]) { const b = M.lasso2([1.5, 0.6], 0, t).b, lam = Math.max(0, (2.1 - t) / 2), st = (z) => Math.sign(z) * Math.max(0, Math.abs(z) - lam);
      if (t < 0.9) { near(b[0], t, 1e-12); near(b[1], 0, 1e-15); } else { near(b[0], st(1.5), 1e-9); near(b[1], st(0.6), 1e-9); } } }
  { const b = M.lasso2([1.6, 0.7], 0.5, 0.85).b; ok(b[1] === 0 && Math.abs(b[0] - 0.85) < 1e-12, 'corner solution below t = 0.9'); const b2 = M.lasso2([1.6, 0.7], 0.5, 0.95).b; ok(b2[1] > 0, 'off the corner above t = 0.9'); }
  // paths
  { const P = M.paths(), X = M.PATHDATA.X, y = M.PATHDATA.y;
    ok(P.lasso[0].b.every((v) => v === 0), 'lasso starts at zero at lambda_max');
    for (const k of [30, 60, 90]) { const e = P.lasso[k], r = y.map((v, i) => v - X[i].reduce((s, x, j) => s + x * e.b[j], 0));
      for (let j = 0; j < M.PP; j++) { const gj = X.reduce((s, row, i) => s + row[j] * r[i], 0); if (e.b[j] !== 0) near(gj, e.lam * Math.sign(e.b[j]), 1e-6); else ok(Math.abs(gj) <= e.lam + 1e-6, 'lasso KKT for a zero coefficient'); } }
    near(Math.hypot(...M.ridgeAt(1e-9)) / Math.hypot(...P.ols), 1, 1e-9);
    ok(Math.hypot(...M.ridgeAt(1e6)) < 0.01, 'ridge shrinks to zero');
    ok(M.pathAt(P.ridge, 0.3).every((v) => v !== 0), 'ridge keeps every coefficient'); }
  // SVM
  for (const [C, map] of [[1, 1], [1000, 1], [1, 0]]) {
    const m = M.svm(M.SVDATA, C, map);
    near(m.al.reduce((s, a, i) => s + a * m.Y[i], 0), 0, 1e-9);
    ok(m.al.every((a) => a >= -1e-12 && a <= C + 1e-9), 'box constraints');
    M.SVDATA.forEach((p, i) => { const f = p.c * m.dec(p.x, p.y); if (m.al[i] < 1e-8) ok(f >= 1 - 1e-3, 'non-support vectors lie outside the margin'); else if (m.al[i] < C - 1e-8) near(f, 1, 1e-3); else ok(f <= 1 + 1e-3, 'bound support vectors are inside the margin'); });
  }
  { const m = M.svm(M.SVDATA, 1, 1); ok(m.acc === 1 && m.sv.length === 10, 'lifted data separate with ten support vectors'); near(m.margin, 0.7892, 2e-3); const lv = M.level(m.w, m.b, 0, 1); near(lv.r, 0.9836, 2e-3); }
  { const m = M.svm(M.SVDATA, 1, 0); ok(m.acc < 0.8, 'no straight line separates a disc from a ring'); }
};
