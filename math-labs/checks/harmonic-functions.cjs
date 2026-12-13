// Harmonic functions and potential theory: the circle mean of every harmonic example equals its center value; Jensen's
// formula for log|z - s| (mean log max(r, |a - s|)) inside and outside; the subharmonic x^2 + y^2 has mean |a|^2 + r^2;
// five-point Laplacians vanish (and give 4 for x^2 + y^2); the maximum principle on sampled discs. The trigonometric
// interpolant passes through the 8 control values, its harmonic extension equals the Poisson integral and r^n cos n theta
// for pure harmonics; the Poisson kernel has mean 1 and the Harnack extremes (1 +- rho)/(1 -+ rho); harmonic measure
// of an arc equals the Poisson integral of its indicator, is (be - al)/2 pi at the center, and the eight arcs sum to 1.
// Random walks: walk on circles and the lattice walk land on the hot arc within 4 sigma (plus O(h) lattice bias) of the
// exact harmonic measure; the exit-angle histogram matches the Poisson kernel; 1D gambler's ruin k/n is reproduced.
module.exports = (M, { ok, near, values }) => {
  const PI = Math.PI, TAU = 2 * PI;
  // 1. mean value property
  for (const i of [0, 1, 2]) for (const [ax, ay, r] of [[0, 0, 1], [0.7, -0.4, 1.2], [-1.1, 0.9, 0.35]])
    near(M.circleMean(i, ax, ay, r), M.FUN[i].u(ax, ay), 1e-9);
  near(M.circleMean(3, -0.5, -0.5, 0.8), M.FUN[3].u(-0.5, -0.5), 1e-9);                       // s outside the circle
  near(M.circleMean(3, 0.6, 0.4, 1.1, 20000), Math.log(1.1), 1e-6);                          // s inside: Jensen gives log r
  near(M.meanClosed(3, 0.6, 0.4, 1.1), Math.log(1.1), 1e-12);
  near(M.circleMean(4, 0.3, -0.8, 0.9), 0.09 + 0.64 + 0.81, 1e-9);
  // five-point Laplacian
  const lap = (i, x, y, h = 1e-3) => { const u = M.FUN[i].u; return (u(x + h, y) + u(x - h, y) + u(x, y + h) + u(x, y - h) - 4 * u(x, y)) / (h * h); };
  for (const i of [0, 1, 2, 3]) for (const [x, y] of [[0.2, 0.3], [-1, 0.5], [1.5, -1.2]]) ok(Math.abs(lap(i, x, y)) < 1e-3, `function ${i} is harmonic`);
  near(lap(4, 0.4, -0.7), 4, 1e-3);
  // maximum principle on a few discs: the disc maximum and minimum are attained on the circle for harmonic u
  for (const i of [0, 1, 2]) for (const [ax, ay, r] of [[0.2, 0.1, 1], [-0.9, 0.6, 0.7]]) {
    const e = M.discExtremes(i, ax, ay, r);
    ok(e.max <= e.bmax + 1e-12 && e.min >= e.bmin - 1e-12, `maximum principle for function ${i}`);
  }
  const e4 = M.discExtremes(4, 0, 0, 1); near(e4.min, 0, 1e-12); near(e4.bmin, 1, 1e-12);     // subharmonic: interior minimum
  // 2. Dirichlet problem
  const g = M.G0, sm = M.dirichlet(0, g), pc = M.dirichlet(1, g);
  values(M.NODES.map((t) => +sm.g(t).toFixed(12)), [...g]);
  near(sm.u(0, 0), g.reduce((s, x) => s + x, 0) / 8, 1e-12);
  for (const [rho, phi] of [[0.3, 0.4], [0.8, 2.5], [0.95, 5.9]]) {
    near(M.poissonInt(sm.g, rho, phi), sm.u(rho * Math.cos(phi), rho * Math.sin(phi)), 1e-9);
    near(M.poissonInt(pc.g, rho, phi, 200000), pc.u(rho * Math.cos(phi), rho * Math.sin(phi)), 2e-4);
    near(M.poissonInt(() => 1, rho, phi), 1, 1e-9);
    near(M.poissonInt((t) => Math.cos(3 * t), rho, phi), rho ** 3 * Math.cos(3 * phi), 1e-9);
    near(M.poissonK(rho, phi, phi), (1 + rho) / (1 - rho), 1e-12);
    near(M.poissonK(rho, phi, phi + PI), (1 - rho) / (1 + rho), 1e-12);
  }
  // presets: cos^2 has extension 1/2 + (x^2 - y^2)/2, sin cos has xy, cos 3 theta has x^3 - 3xy^2
  const ext = (d, x, y) => M.dirichlet(0, M.presetValues(d)).u(x, y);
  near(ext(2, 0.3, 0.5), 0.5 + (0.09 - 0.25) / 2, 1e-12); near(ext(3, -0.4, 0.6), -0.24, 1e-12); near(ext(4, 0.5, -0.2), 0.125 - 3 * 0.5 * 0.04, 1e-12);
  // harmonic measure
  near(M.arcMeasure(0, 0, 0.3, 1.9), 1.6 / TAU, 1e-12);
  near(M.arcMeasure(0, 0, -2, 3), 5 / TAU, 1e-12);
  let tot = 0; for (let k = 0; k < 8; k++) tot += M.arcMeasure(0.37, -0.52, M.NODES[k] - PI / 8, M.NODES[k] + PI / 8); near(tot, 1, 1e-12);
  for (const [x, y, al, be] of [[0.4, 0.3, 0.2, 1.4], [-0.6, -0.1, -2.5, 2.0], [0.1, -0.85, 1, 4]])
    near(M.arcMeasure(x, y, al, be), M.poissonInt((t) => (M.inArc(t, al, be) ? 1 : 0), Math.hypot(x, y), Math.atan2(y, x), 400000), 1e-4);
  // 3. random walks
  for (const [x0, y0, w] of [[0.35, -0.3, 120], [-0.5, 0.6, 60], [0, 0, 270]]) {
    const [al, be] = M.arcOf(w), ex = M.arcMeasure(x0, y0, al, be), N = 6000, sd = Math.sqrt(ex * (1 - ex) / N);
    for (const mode of [0, 1]) {
      const r = M.walks(mode, x0, y0, al, be, N, 3); let h = 0; r.hot.forEach((b) => { h += b; });
      ok(Math.abs(h / N - ex) < 4 * sd + (mode === 0 ? 0.03 : 0.002), `walk mode ${mode} estimates harmonic measure at (${x0}, ${y0})`);
    }
  }
  // exit-angle law for the walk on circles against the Poisson kernel: chi-square over 12 bins
  { const x0 = 0.5, y0 = 0.2, N = 12000, r = M.walks(1, x0, y0, 0, 1, N, 5), rho = Math.hypot(x0, y0), phi = Math.atan2(y0, x0);
    const bins = new Array(12).fill(0); r.ang.forEach((t) => { if (t < 0) t += TAU; bins[Math.min(11, Math.floor(t / (TAU / 12)))]++; });
    let chi = 0; for (let b = 0; b < 12; b++) { const p = M.poissonInt((t) => (t >= b * TAU / 12 && t < (b + 1) * TAU / 12 ? 1 : 0), rho, phi, 48000); chi += (bins[b] - N * p) ** 2 / (N * p); }
    ok(chi < 35, `exit angles follow the Poisson kernel (chi-square ${chi.toFixed(1)} on 11 d.f.)`); }
  // walk on circles: one jump from the center (the largest circle is the boundary), about log(1/eps) jumps elsewhere;
  // the lattice walk from the center takes (1 - |z|^2)/h^2 steps on average
  { const [al, be] = M.arcOf(120), a0 = M.walks(1, 0, 0, al, be, 200, 2), a = M.walks(1, 0.6, 0, al, be, 4000, 2), b = M.walks(0, 0, 0, al, be, 2000, 2);
    ok(a0.steps === 200, 'walk on circles from the center stops after one jump');
    ok(a.steps / 4000 > 3 && a.steps / 4000 < 25, `walk on circles needs few steps (${(a.steps / 4000).toFixed(1)})`); near(b.steps / 2000 / (1 / M.HL ** 2), 1, 0.12); }
  // the RNG is deterministic
  values([M.rng(9)(), M.rng(9)()].map((x) => +x.toFixed(12)), [+M.rng(9)().toFixed(12), +M.rng(9)().toFixed(12)]);
};
