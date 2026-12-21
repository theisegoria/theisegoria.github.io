// Complex analysis. (1) Conformality: z^k turns two directions at z0 != 0 into directions at the same angle, and at
// z0 = 0 multiplies the angle by k. (2) Residue theorem: the contour integral of 1/(z-a) + 2/(z-b) is 2 pi i times the
// enclosed residues, 0 when none is enclosed. (3) Harmonic functions: the mean over a circle equals the value at the
// center (not when the circle encloses the pole of 1/z), and the gradients of u and v are orthogonal and equally long.
// (4) Cauchy's integral formula: n!/(2 pi i) times the integral of f/(z - z0)^(n+1) gives f^(n)(z0) inside and 0 outside,
// for e^z, a cubic and sin z. Cauchy estimates hold. (5) Argument principle: the winding number of f(gamma) is N - P,
// and when Rouche's ratio is below 1 it equals the degree of the comparison function. (6) Real integrals by the upper
// semicircle: segment + arc = 2 pi i sum Res for every R past the poles, and the totals are pi, pi/sqrt2, pi e^-k, pi/2.
module.exports = (M, { ok, near }) => {
  // 1. conformal
  for (const k of [2, 3, 4]) {
    near(M.angleOut(k, [0.8, 0.5], 0.35, 0.35 + 1.0), 1.0, 1e-4);
    near(M.angleOut(k, [0, 0], 0.35, 0.35 + 0.5), (k * 0.5) % (2 * Math.PI), 1e-4);
  }
  // 2. residues
  { const m = M.residueModel({ radius: 1, pole: 0.4, cx: 0, cy: 0 }); near(m.I[0], 0, 1e-6); near(m.I[1], 2 * Math.PI, 1e-6); }
  { const m = M.residueModel({ radius: 1.8, pole: 0.4, cx: 0, cy: 0 }); near(m.I[1], 6 * Math.PI, 1e-6); }
  { const m = M.residueModel({ radius: 0.4, pole: 1.5, cx: -1, cy: -1 }); near(Math.hypot(...m.I), 0, 1e-6); }
  // 3. harmonic
  for (const fn of [0, 1, 2]) { const h = M.harmonicSetup({ fn, phase: 30, px: 0.9, py: 0.6 }); near(h.mean, h.w[0], 1e-9); near(h.gu[0] * h.gv[0] + h.gu[1] * h.gv[1], 0, 1e-12); near(Math.hypot(...h.gu), Math.hypot(...h.gv), 1e-12); }
  { const h = M.harmonicSetup({ fn: 3, phase: 0, px: 0.1, py: 0.1 }); ok(h.encl && Math.abs(h.mean - h.w[0]) > 1, 'the mean value property fails round the pole of 1/z'); }
  // 4. Cauchy's integral formula and estimates
  for (const k of [0, 1, 2]) for (const n of [0, 1, 2]) {
    const zin = [0.5, 0.3], I = M.cauchy(k, 1.2, zin, n), tr = M.ENTIRE[k].d[n](zin);
    near(Math.hypot(I[0] - tr[0], I[1] - tr[1]), 0, 1e-9);
    const zout = [1.5, -0.6], J = M.cauchy(k, 1.2, zout, n);
    near(Math.hypot(...J), 0, 1e-9);
  }
  { // the derivatives used are right: compare with finite differences
    const h = 1e-4, z = [0.3, -0.7];
    for (const k of [0, 1, 2]) { const E = M.ENTIRE[k], fp = M.div(M.sub(E.f(M.add(z, [h, 0])), E.f(M.sub(z, [h, 0]))), [2 * h, 0]), d1 = E.d[1](z); near(Math.hypot(fp[0] - d1[0], fp[1] - d1[1]), 0, 1e-6); }
  }
  for (const R of [0.5, 1, 2, 3]) ok(M.maxMod(0, R) * 2 / R ** 2 >= 1 - 1e-12, `Cauchy estimate for (e^z)'' at R = ${R}`);
  near(M.maxMod(0, 2), Math.exp(2), 1e-9);
  // 5. argument principle and Rouche
  const zs = [[0.8, 0.6], [-0.95, 0.35], [0.25, -1.05]], ps = [[-0.35, -0.35]];
  for (const R of [0.3, 0.6, 1.1, 1.3, 2]) {
    const f = M.ratF(zs, ps), N = zs.filter((a) => M.cabs(a) < R).length, P = ps.filter((a) => M.cabs(a) < R).length;
    near(M.winding(f, R), N - P, 1e-6);
    if (M.rouche(f, 2, R) < 1) ok(N - P === 2, 'Rouche: N - P equals 2 when |f - z^2| < |z^2| on the circle');
  }
  ok(M.rouche(M.ratF(zs, ps), 2, 2.2) < 1, 'Rouche applies on |z| = 2.2');
  near(M.winding(M.ratF(zs, []), 1.5), 3, 1e-6);
  // 6. real integrals
  const exact = [Math.PI, Math.PI / Math.SQRT2, Math.PI * Math.exp(-1), Math.PI / 2];
  for (let kind = 0; kind < 4; kind++) for (const R of [1.5, 4, 9]) {
    const s = M.semicircle(kind, R, 1, 2400);
    near(s.total[0], s.twoPiI[0], 1e-6); near(s.total[1], s.twoPiI[1], 1e-6);
    near(s.twoPiI[0], exact[kind], 1e-6);
    ok(Math.hypot(...s.arc) <= s.ml + 1e-9, 'ML bound on the arc');
  }
  ok(Math.hypot(...M.semicircle(0, 9).arc) < 0.4 && Math.hypot(...M.semicircle(1, 9).arc) < 0.01, 'the arc integral vanishes as R grows');
  near(M.semicircle(2, 6, 2).twoPiI[0], Math.PI * Math.exp(-2), 1e-6);
};
