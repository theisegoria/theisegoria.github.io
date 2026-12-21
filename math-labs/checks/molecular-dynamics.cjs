// Molecular dynamics: Lennard-Jones forces are minus the gradient of the energy and sum to zero; velocity Verlet keeps
// the energy drift bounded and scaling roughly as dt^2, and is time-reversible; g(r) tends to 1 at large r and peaks
// near 2^(1/6) sigma; the Plummer sampler reproduces E = -1/4 and the half-mass radius 0.769 in Henon units; leapfrog
// conserves momentum to rounding and energy to O(dt^2); modified wavenumbers expand as k^2(1 - (kh)^2/12) and
// k^2(1 - (kh)^4/90); the wave errors converge at orders 2 and 4 and the spectral error reaches rounding.
module.exports = (M, { ok, near }) => {
  // forces against a numerical gradient for a small random cluster
  { const S = M.ljInit(16, 0.6, 1, 3), n = 16, fx = new Float64Array(n), fy = new Float64Array(n), gx = new Float64Array(n), gy = new Float64Array(n);
    M.ljForces(S.x, S.y, n, S.Lb, fx, fy); const h = 1e-6;
    for (const i of [0, 5, 11]) { S.x[i] += h; const up = M.ljForces(S.x, S.y, n, S.Lb, gx, gy).U; S.x[i] -= 2 * h; const dn = M.ljForces(S.x, S.y, n, S.Lb, gx, gy).U; S.x[i] += h; near(fx[i], -(up - dn) / (2 * h), 1e-5 * Math.max(1, Math.abs(fx[i]))); }
    near(fx.reduce((a, b) => a + b, 0), 0, 1e-9); near(fy.reduce((a, b) => a + b, 0), 0, 1e-9); }
  near(M.ljU(Math.pow(2, 1 / 6)) + 4 * (Math.pow(2.5, -12) - Math.pow(2.5, -6)), -1, 1e-12); near(M.ljU(3), 0, 1e-15);
  // energy drift against time step
  { const e = [0.0025, 0.005, 0.01].map((dt) => M.ljRun({ n: 64, rho: 0.6, T0: 1, dt, tEnd: 6 }).dEmax);
    ok(e[0] < e[1] && e[1] < e[2], 'smaller steps conserve energy better'); ok(e[2] / e[1] > 2.2 && e[2] / e[1] < 8, `drift ratio for doubled step ${(e[2] / e[1]).toFixed(2)}`); }
  // time reversibility: run forward, reverse the velocities, run back
  { const S = M.ljInit(25, 0.5, 1, 7), n = 25, fx = new Float64Array(n), fy = new Float64Array(n), x0 = Float64Array.from(S.x), dt = 0.004;
    const step = (k) => { M.ljForces(S.x, S.y, n, S.Lb, fx, fy); for (let s = 0; s < k; s++) { for (let i = 0; i < n; i++) { S.vx[i] += 0.5 * dt * fx[i]; S.vy[i] += 0.5 * dt * fy[i]; S.x[i] += dt * S.vx[i]; S.y[i] += dt * S.vy[i]; } M.ljForces(S.x, S.y, n, S.Lb, fx, fy); for (let i = 0; i < n; i++) { S.vx[i] += 0.5 * dt * fx[i]; S.vy[i] += 0.5 * dt * fy[i]; } } };
    step(300); for (let i = 0; i < n; i++) { S.vx[i] = -S.vx[i]; S.vy[i] = -S.vy[i]; } step(300);
    let d = 0; for (let i = 0; i < n; i++) d = Math.max(d, Math.abs(S.x[i] - x0[i])); ok(d < 1e-8, `returns to its start (${d.toExponential(1)})`); }
  // structure
  { const r = M.ljRun({ rho: 0.7, T0: 1, dt: 0.005 }), pk = r.g.reduce((a, b) => (b[1] > a[1] ? b : a)), far = r.g.filter((p) => p[0] > 3.2);
    near(pk[0], Math.pow(2, 1 / 6), 0.1); ok(pk[1] > 2, 'first shell'); near(far.reduce((a, p) => a + p[1], 0) / far.length, 1, 0.12); ok(r.g.filter((p) => p[0] < 0.8).every((p) => p[1] === 0), 'no overlaps'); }
  // Plummer sphere
  { let E = 0, rh = 0; const k = 10;
    for (let s = 1; s <= k; s++) { const pl = M.plummer(500, s), P = Float64Array.from(pl.p.flat()), V = Float64Array.from(pl.v.flat()); E += M.nbEnergy(P, V, 0).E / k; rh += M.lagr(P, [0.5])[0] / k; }
    near(E, -0.25, 0.012); near(rh, M.PLUMMER_RH, 0.03); near(M.PLUMMER_RH, 0.76857, 1e-4); }
  { const a = M.nbRun({ n: 64, dt: 0.02, tEnd: 4 }), b = M.nbRun({ n: 64, dt: 0.01, tEnd: 4 });
    ok(Math.hypot(...a.mom) < 1e-13, 'momentum conserved'); near(a.ts[0][4], 1, 1e-9); const q = a.maxErr / b.maxErr; ok(q > 2.5 && q < 6.5, `leapfrog energy error ratio ${q.toFixed(2)}`); }
  // modified wavenumbers and convergence
  { const h = 0.01, k = 3; near(M.kmod2(1, k, h) / (k * k), 1 - (k * h) ** 2 / 12, 1e-8); near(M.kmod2(2, k, h) / (k * k), 1 - (k * h) ** 4 / 90, 1e-9); near(M.kmod2(0, k, h), 9, 1e-15); }
  { const t = 1.3 * 2 * Math.PI, e = (s, N) => M.waveErr(s, N, 0.4, t);
    near(Math.log2(e(1, 128) / e(1, 256)), 2, 0.15); near(Math.log2(e(2, 64) / e(2, 128)), 4, 0.3); ok(e(0, 64) < 1e-13, 'spectral error at rounding'); ok(e(0, 24) < e(2, 24) && e(2, 24) < e(1, 24), 'spectral < 4th < 2nd'); }
  near(M.exactWave(1.234, 0, 0.4), M.pulse(1.234, 0.4), 1e-15);
};
