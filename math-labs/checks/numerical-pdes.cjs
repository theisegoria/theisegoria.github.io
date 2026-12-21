// Numerical PDEs: the Thomas solver; von Neumann factors of the three heat schemes (explicit unstable exactly when
// r > 1/2, implicit ones unconditionally stable) and the explicit scheme moving a discrete sine mode by exactly G per step;
// the worked example (1.4^67 ~ 6e9); the Fourier-series exact solution; advection schemes exact at nu = 1, mass
// conserving, |G| <= 1 iff nu <= 1, and the upwind / Lax-Wendroff amplitudes of the example; P1 finite elements on the
// structured mesh give the five-point stencil (4, -1, zero on diagonals), a symmetric K, the worked-example center
// deflections, O(h^2) convergence to the series value 0.0736714, and a patch load of total 1.
module.exports = (M, { ok, near }) => {
  // tridiagonal solver
  { const a = [0, 1, -2, 0.5, 1], b = [4, 5, 6, 4, 3], c = [1, -1, 2, 1, 0], d = [1, 2, 3, 4, 5], x = M.thomas(a, b, c, d);
    for (let i = 0; i < 5; i++) near((i ? a[i] * x[i - 1] : 0) + b[i] * x[i] + (i < 4 ? c[i] * x[i + 1] : 0), d[i], 1e-12); }
  // amplification factors
  for (const r of [0.1, 0.25, 0.5, 0.51, 1, 3]) {
    near(M.heatG(0, r, Math.PI), 1 - 4 * r, 1e-12);
    ok((Math.abs(M.heatG(0, r, Math.PI)) <= 1 + 1e-12) === (r <= 0.5), 'explicit scheme stable exactly when r <= 1/2');
    for (let k = 0; k <= 20; k++) { const th = (Math.PI * k) / 20; ok(M.heatG(1, r, th) > 0 && M.heatG(1, r, th) <= 1, 'backward Euler 0 < G <= 1'); ok(Math.abs(M.heatG(2, r, th)) <= 1 + 1e-12, 'Crank-Nicolson |G| <= 1'); }
    for (const s of [0, 1, 2]) near(M.heatRfromG(s, M.heatG(s, r, Math.PI)), r, 1e-9);
  }
  near(M.heatG(2, 0.2, 0.3), M.heatGexact(0.2, 0.3), 5e-4);
  // a discrete sine mode is multiplied by exactly G each step
  for (const s of [0, 1, 2]) {
    const k = 3, r = 0.4, th = k * Math.PI * M.DX; let u = Array.from({ length: M.NX + 1 }, (_, j) => Math.sin(k * Math.PI * j * M.DX));
    for (let n = 0; n < 10; n++) u = M.heatStep(u, r, s);
    near(u[5], M.heatG(s, r, th) ** 10 * Math.sin(k * Math.PI * 5 * M.DX), 1e-12);
  }
  ok(Math.max(...M.heatRun(0.45, 0, 0.1).U.at(-1).map(Math.abs)) < 1, 'explicit r = 0.45 stays bounded');
  ok(Math.max(...M.heatRun(0.6, 0, 0.1).U.at(-1).map(Math.abs)) > 100, 'explicit r = 0.6 blows up');
  { const run = M.heatRun(3, 1, 0.05); ok(Math.max(...run.U.at(-1).map(Math.abs)) < 1, 'backward Euler r = 3 bounded'); near(run.U.at(-1)[10], M.heatExact(0.5, run.t), 0.05); }
  { const run = M.heatRun(0.4, 2, 0.05); near(run.U.at(-1)[10], M.heatExact(0.5, run.t), 0.01); }
  near(1.4 ** 67, 6.3e9, 0.2e9); near(Math.round(0.1 / (0.6 * 0.0025)), 67, 0.5);
  near(M.heatExact(0.5, 1e-6), 1, 0.01); near(M.heatExact(0.5, 0.2), (4 / Math.PI) * (Math.cos(0.3 * Math.PI) - Math.cos(0.7 * Math.PI)) / 2 * Math.exp(-(Math.PI ** 2) * 0.2), 1e-4);
  // advection
  for (const s of [0, 1, 2]) for (const shape of [0, 1]) {
    const run = M.advRun(1, s, shape), u0 = run.U[0], u1 = run.U.at(-1);
    near(Math.max(...u1.map((v, j) => Math.abs(v - u0[j]))), 0, 1e-12);
    const r2 = M.advRun(0.6, s, shape), m0 = r2.U[0].reduce((a, b) => a + b, 0), m1 = r2.U.at(-1).reduce((a, b) => a + b, 0); near(m1, m0, 1e-9);
    for (const nu of [0.3, 0.8, 1]) for (let k = 1; k <= 20; k++) ok(M.advAbsG(s, nu, (Math.PI * k) / 20) <= 1 + 1e-12, 'stable for nu <= 1');
    ok(Math.max(...[5, 10, 15, 20].map((k) => M.advAbsG(s, 1.1, (Math.PI * k) / 20))) > 1, 'unstable for nu > 1');
  }
  { const th = (2 * Math.PI) / 20; near(M.advAbsG(0, 0.5, th), 0.987688, 1e-6); near(M.advAbsG(0, 0.5, th) ** 40, 0.60925, 1e-4); near(M.advAbsG(2, 0.5, th), 0.999775, 1e-6); near(M.advAbsG(2, 0.5, th) ** 40, 0.99106, 1e-4); }
  ok(M.advPhase(2, 0.5, 2.5) < 1 && M.advPhase(2, 0.5, 0.2) > 0.99, 'Lax-Wendroff short waves lag');
  ok(Math.max(...M.advRun(1.2, 0, 1).U.at(-1).map(Math.abs)) > 10, 'CFL violation blows up');
  // finite elements
  { const s = M.femSolve(6, 1, 0.5, 0.5), id = s.mesh.id, row = s.K[id(3, 3)];
    near(row.get(id(3, 3)), 4, 1e-12); for (const [a, b] of [[4, 3], [2, 3], [3, 4], [3, 2]]) near(row.get(id(a, b)), -1, 1e-12);
    near(row.get(id(4, 4)) || 0, 0, 1e-12); near(row.get(id(2, 2)) || 0, 0, 1e-12);
    let sym = 0; s.K.forEach((r, i) => r.forEach((v, j) => { sym = Math.max(sym, Math.abs(v - (s.K[j].get(i) || 0))); })); near(sym, 0, 1e-12);
    ok(s.nnz <= 5 * s.mesh.N, 'at most five nonzeros per row'); }
  const conv = M.convergence();
  near(conv[1].u, 0.0703125, 1e-9); near(conv[2].u, 0.0727826287, 1e-8); near(conv[3].u, 0.0734457666, 1e-8);
  for (let i = 2; i < conv.length; i++) { const ratio = conv[i - 1].err / conv[i].err; ok(ratio > 3.6 && ratio < 4.4, 'center error falls like h^2'); }
  near(M.seriesCenter(), M.UNIFORM_CENTER, 1e-7);
  { const s = M.femSolve(16, 0, 0.5, 0.5); near(s.F.reduce((a, b) => a + b, 0), 1, 5e-3); ok(s.U(8, 8) > s.U(4, 8) && s.U(4, 8) > 0, 'patch load: deflection largest under the load'); }
};
