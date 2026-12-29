// Maxwell's equations. (1) Face by face and edge by edge the integrals of the four fields agree with the charge, flux or current
// inside, which are found from overlaps alone; the numbers of the worked example. (2) The bag always carries the full current; B in the
// gap follows from the displacement current alone; the capacitor numbers. (3) The staggered grid agrees with the exact pulse on both
// sides and in a medium, its crest moves at 1/sqrt(eps mu), and only u = c satisfies both loop laws.
module.exports = (M, { ok, near }) => {
  const { EPS0, MU0, C0, Ra, Q0, GB, IB, CAP } = M, V = (4 / 3) * Math.PI * Ra ** 3;
  near(1 / Math.sqrt(EPS0 * MU0) / C0, 1, 1e-9);
  const size = [Q0 / EPS0, 1e-3, GB * 1e-3, MU0 * IB];
  for (let law = 0; law < 4; law++) for (const x of [0, 0.011, 0.02, 0.0315, 0.045]) for (const s of [0.005, 0.016, 0.03]) near(M.sum(M.parts(law, x, s, 20)) / size[law], M.rhs(law, x, s) / size[law], 6e-4);
  // the overlaps, counted on a fine lattice
  for (const [x, s] of [[0.02, 0.02], [0.012, 0.03]]) { let a = 0, b = 0; const n = 120, h = s / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const u = x - s / 2 + (i + 0.5) * h, w = -s / 2 + (j + 0.5) * h; if (u * u + w * w < Ra * Ra) a++; const r2 = Ra * Ra - u * u - w * w; if (r2 > 0) b += 2 * Math.min(s / 2, Math.sqrt(r2)); } near((a * h * h) / M.shareDisc(x, s), 1, 3e-3); near((b * h * h) / M.shareBall(x, s), 1, 1e-3); }
  near(M.shareBall(0, 0.05) / V, 1, 1e-6); near(M.shareDisc(0, 0.05) / (Math.PI * Ra * Ra), 1, 1e-4);
  near(V * 1e6, 33.51, 5e-3); near((Q0 * 1e9 * 1e-6) / V, 0.298, 5e-4); near(M.rhs(0, 0, 0.01), 33.7, 0.05); near(M.rhs(2, 0, 0.02), -0.02, 1e-12); near(M.sum(M.parts(2, 0, 0.02)), -0.02, 1e-6);
  // divided by the volume or area, small boxes give the divergence and the curl
  for (const s of [0.002, 0.008]) { near(M.sum(M.parts(0, 0.008, s)) / s ** 3 / (Q0 / V / EPS0), 1, 1e-9); near(M.sum(M.parts(3, 0.008, s)) / s ** 2 / ((MU0 * IB) / (Math.PI * Ra * Ra)), 1, 1e-9); }
  // the field is continuous where it must be: E at the surface of the ball, B normal to the magnet
  { const a = M.FIELD[0]([Ra * 0.99999, 0, 0])[0], b = M.FIELD[0]([Ra * 1.00001, 0, 0])[0]; near(a / b, 1, 1e-4); const n = [0.6, 0, 0.8], d = (k) => { const F = M.FIELD[1](n.map((q) => q * Ra * k)); return F[0] * n[0] + F[2] * n[2]; }; near(d(0.99999), d(1.00001), 1e-4); }

  for (const zone of [0, 1, 2]) for (const rho of [0.02, 0.05, 0.0999, 0.12]) { const X = M.crossing(zone, rho, 1e-3); near(X.total * 1e3, 1, 1e-12); if (zone === 1) near((MU0 * X.disp) / (2 * Math.PI * rho) / M.bGap(rho, 1e-3), 1, 1e-9); }
  { const X = M.crossing(1, 0.05, 1e-3); near(X.disp * 1e3, 0.25, 1e-12); near(X.plate * 1e3, 0.75, 1e-12); const A = Math.PI * CAP.R ** 2, g = 1e-3 / (EPS0 * A); near(A, 0.03142, 5e-6); near(g / 1e9, 3.59, 6e-3); near(g * 1e-6 * CAP.d, 35.9, 0.06); near(M.bWire(0.12, 1e-3) * 1e9, 1.67, 4e-3); near((1e-3 / CAP.C) * 1e-6, g * 1e-6 * CAP.d, 1e-9); ok(Math.abs(5e-5 / M.bWire(0.12, 1e-3) / 30000 - 1) < 0.02, 'thirty thousand times'); }

  for (const [t, w, er] of [[8e-9, 0.8e-9, 1], [12e-9, 0.4e-9, 2.25], [14e-9, 1.2e-9, 9], [2e-9, 0.8e-9, 1]]) {
    const g = M.yee(t, w, er), v = C0 / Math.sqrt(er), E0 = (MU0 * v) / 2; for (let x = -3.55; x < 3.6; x += 0.1) { const q = M.exact(x, t, w, er); near(g.E(x) / E0, q.E / E0, 0.02); near(g.B(x) / (MU0 / 2), q.B / (MU0 / 2), 0.02); near(g.E(x), g.E(-x), 1e-6 * E0); }
    if (t > 7e-9 && v * (t - 2.5 * w) < 4.2) near(M.crest(g) / (t - 2.5 * w) / v, 1, 3e-3);
  }
  // the exact pulse satisfies both curl equations away from the sheet
  for (const er of [1, 4]) for (const x of [0.7, -1.1]) { const w = 0.8e-9, v = C0 / Math.sqrt(er), t = 2.5 * w + Math.abs(x) / v + 0.3 * w, h = 1e-4, k = h / v, f = (a, b) => M.exact(a, b, w, er), dt = (q) => (f(x, t + k)[q] - f(x, t - k)[q]) / (2 * k), dx = (q) => (f(x + h, t)[q] - f(x - h, t)[q]) / (2 * h); near(dt('B') / dx('E'), 1, 1e-5); near((EPS0 * er * MU0 * dt('E')) / dx('B'), 1, 1e-5); }
  near(EPS0 * MU0 * 1e17, 1.1126, 1e-4); near(MU0 / 2 * 1e6, 0.628, 5e-4); near((MU0 * C0) / 2, 188, 0.5); near((MU0 * C0) / 3, 126, 0.5);
};
