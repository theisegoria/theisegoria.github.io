// Suspension bridges: the deck-loaded cable is the parabola with H = wL^2/8f and the self-weight cable is the exact catenary;
// the two agree to second order in the sag ratio (gap ~ f n^2 / 3); the arc length matches the closed form and the
// series L(1 + 8/3 n^2 - 32/5 n^4); the saddle balances; antisymmetric modes are taut-string modes with f1 = sqrt(g/8f);
// Irvine's symmetric root passes 2 pi at lambda^2 = 4 pi^2 and tends to pi and 8.9868 in the limits, and the symmetric
// shape satisfies its own differential equation; flutter onset is where the net damping changes sign, the simulated energy
// grows exactly when the net damping is negative, and the thin plate is aerodynamically damped at every speed.
module.exports = (M, { ok, near }) => {
  const PI = Math.PI;
  // parabola
  for (const [L, n, w] of [[1280, 0.11, 200], [500, 0.08, 90]]) {
    const c = M.cableShape(L, n * L, 0, w);
    near(c.H, (w * L * L) / (8 * n * L), 1e-9);
    near(c.tanTh, 4 * n, 1e-12);
    near(c.Tmax, c.H * Math.sqrt(1 + 16 * n * n), 1e-6);
    near(c.len, M.parabolaLength(L, n), 1e-3 * L * 1e-3);
    ok(Math.abs(M.lengthSeries(L, n) - M.parabolaLength(L, n)) < 40 * n ** 6 * L, 'length series error is sixth order');
  }
  // catenary: the RK4 cable with all load on the arc matches the exact catenary of the same span and sag
  {
    const L = 1000, f = 110, w = 150, c = M.cableShape(L, f, 1, w), a = M.catenaryA(L, f);
    near(c.H, a * w, 1e-6 * a * w);
    for (const x of [100, 250, 400, 500]) near(c.at(x), a * (Math.cosh(x / a) - 1), 2e-3);
    near(c.tanTh, Math.sinh(L / (2 * a)), 1e-6);
  }
  // parabola and catenary agree to second order: max gap / f -> n^2 / 3
  const gapRatio = (n) => {
    const L = 1000, f = n * L, a = M.catenaryA(L, f); let g = 0;
    for (let i = 0; i <= 2000; i++) { const x = (L / 2) * (i / 2000); g = Math.max(g, Math.abs(a * (Math.cosh(x / a) - 1) - (4 * f * x * x) / (L * L))); }
    return g / f;
  };
  near(gapRatio(0.02) / (0.02 ** 2 / 3), 1, 0.01);
  near(gapRatio(0.04) / gapRatio(0.02), 4, 0.05);
  // mixed loading lies between the two
  { const L = 800, f = 80, w = 100, h0 = M.cableShape(L, f, 0, w).H, h5 = M.cableShape(L, f, 0.5, w).H, h1 = M.cableShape(L, f, 1, w).H; ok(h0 < h5 && h5 < h1, 'H increases with the cable-weight share'); }
  // saddle: horizontal balance and tower load
  { const g = M.geom(1280, 0.11), c = M.cableShape(1280, g.f, 0, 200), s = M.saddle(c, g); near(s.Tb / Math.sqrt(1 + g.tanB ** 2), c.H, 1e-9); near(s.V, c.H * (4 * 0.11 + g.tanB), 1e-6); }
  // modes: antisymmetric = taut string, f1 = sqrt(g / 8f)
  for (const [L, n] of [[853, 0.083], [1500, 0.1]]) {
    const md = M.modes(L, n, 0), a1 = md.vert.find((q) => !q.sym);
    near(a1.f, Math.sqrt(9.81 / (8 * n * L)), 1e-12);
    const anti = md.vert.filter((q) => !q.sym); anti.forEach((q, i) => near(q.f, (i + 1) * a1.f, 1e-12));
    ok(md.l2 > 4 * PI * PI && !md.vert[0].sym, 'lowest vertical mode antisymmetric when lambda^2 > 4 pi^2');
  }
  // Irvine's symmetric root
  near(M.symRoot(4 * PI * PI, 1), 2 * PI, 1e-9);
  near(M.symRoot(1e-4, 1), PI, 1e-3);
  near(M.symRoot(1e12, 1), 2 * 4.493409457909064, 1e-6);
  ok(M.symRoot(30, 1) < 2 * PI && M.symRoot(50, 1) > 2 * PI, 'crossover at 4 pi^2');
  // symmetric shape solves v'' + b^2 v = lambda^2 * integral(v)  (unit span, unnormalised)
  {
    const l2 = 120, b = M.symRoot(l2, 1), v = (x) => 1 - Math.tan(b / 2) * Math.sin(b * x) - Math.cos(b * x);
    let I = 0; const N = 4000; for (let i = 0; i < N; i++) I += v((i + 0.5) / N) / N;
    const h = 1e-4; for (const x of [0.2, 0.5, 0.8]) { const d2 = (v(x + h) - 2 * v(x) + v(x - h)) / (h * h); near(d2 + b * b * v(x), b * b * 1, 1e-4 * b * b); }
    near(b * b, (l2 * I) / 1, 2e-3 * b * b);
  }
  // torsion ratio and lambda for the deck stiffness
  { const md = M.modes(853, 0.083, 0.5); near(md.ct / md.cv, Math.sqrt(3), 1e-12); near(md.l2t, md.l2 / 1.5, 1e-12); }
  // flutter
  const Uc = M.onset(0, 0.005);
  near(M.zetaNet(Uc, 0, 0.005), 0, 1e-9);
  ok(M.zetaNet(Uc - 1, 0, 0.005) > 0 && M.zetaNet(Uc + 1, 0, 0.005) < 0, 'net damping changes sign at onset');
  near(M.reducedSpeed(Uc), M.FL.V0 + (4 * M.mu * 0.005) / M.FL.slope, 1e-9);
  ok(M.onset(0, 0.01) > Uc, 'more damping raises the onset');
  const th = M.theodorsen(1e-9), thInf = M.theodorsen(1e9); near(th.F, 1, 1e-6); near(thInf.F, 0.5, 1e-6); near(thInf.G, 0, 1e-6);
  for (let K = 0.05; K < 20; K *= 1.3) ok(M.A2plate(K) < 0, 'thin plate damped at K = ' + K.toFixed(2));
  ok(!Number.isFinite(M.onset(1, 0.002)), 'no single-mode flutter for the thin plate');
  // energy growth sign follows the net damping; RK4 agrees with the closed form
  for (const z of [0.004, -0.003]) {
    const sim = M.simulate(z, 2, 40), w = 2 * PI * M.FL.f0, E = (q) => q[2] * q[2] + w * w * q[1] * q[1];
    const e0 = E(sim[0]), e1 = E(sim[sim.length - 1]);
    ok(Math.sign(e1 - e0) === -Math.sign(z), 'energy grows iff damping negative');
    near(sim[sim.length - 1][1], M.theta(40, z, 2), 2e-6);
  }
};
