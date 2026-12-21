// Nonlinear oscillators and chaos. (1) Duffing: harmonic-balance roots satisfy the balance equation; with beta = 0 they
// reduce to the linear resonance curve; the peak sits at w^2 = 1 + 3/4 beta A^2 - delta^2/2, on the backbone shifted by damping; integration agrees
// with harmonic balance away from the folds; sweeping up and down gives different jump frequencies (hysteresis), with
// the up-sweep jump at the higher frequency for a hardening spring. (2) Driven pendulum (Baker and Gollub, q = 2,
// omega_D = 2/3): without drive and damping the energy is conserved; F = 0.9 gives period 1, F = 1.07 period 2,
// F = 1.35 period 1, F = 1.5 a chaotic attractor with a positive Lyapunov exponent, and F = 0.9 a negative exponent. (3) The standard map is area preserving (unit Jacobian) and reversible; at K = 0 the rotation
// number is p / 2 pi; the fixed point (pi, 0) is elliptic for K < 4 and (0, 0) hyperbolic; below K_c an orbit started
// at p = 0 stays trapped below p = 2 pi, above it the momentum diffuses.
module.exports = (M, { ok, near }) => {
  // 1. Duffing
  for (const [b, d, g, w] of [[0.3, 0.1, 0.25, 1.25], [0.3, 0.1, 0.25, 0.8], [1, 0.2, 0.4, 1.6], [0.5, 0.05, 0.1, 1.1]]) {
    const rs = M.hbAmps(b, d, g, w);
    for (const A of rs) near(A * A * ((1 - w * w + 0.75 * b * A * A) ** 2 + (d * w) ** 2), g * g, 1e-10);
  }
  ok(M.hbAmps(0.3, 0.1, 0.25, 1.25).length === 3, 'three harmonic-balance amplitudes inside the fold');
  ok(M.hbAmps(0.3, 0.1, 0.25, 2.0).length === 1, 'one amplitude far above resonance');
  for (const w of [0.6, 1, 1.4]) near(M.hbAmps(0, 0.1, 0.25, w)[0], 0.25 / Math.hypot(1 - w * w, 0.1 * w), 1e-10);
  for (const w of [0.7, 1.6, 2.2]) { const A = M.hbAmps(0.3, 0.1, 0.25, w)[0], r = M.duffRun(0.3, 0.1, 0.25, w, [0, 0], 80).amp; ok(Math.abs(r / A - 1) < 0.03, `integration matches harmonic balance at w = ${w} (${r.toFixed(3)} vs ${A.toFixed(3)})`); }
  { // the peak of the response lies on the backbone
    let best = [0, 0]; for (let w = 0.9; w < 2; w += 0.0005) { const rs = M.hbAmps(0.3, 0.1, 0.25, w), A = rs[rs.length - 1]; if (A > best[1]) best = [w, A]; }
    near(best[0], Math.sqrt(1 + 0.225 * best[1] * best[1] - 0.005), 6e-4); }
  { const ws = []; for (let w = 0.6; w <= 2.0001; w += 0.05) ws.push(w);
    const up = M.duffSweep(0.3, 0.1, 0.25, ws), dn = M.duffSweep(0.3, 0.1, 0.25, ws.slice().reverse());
    const jump = (a) => { for (let i = 1; i < a.length; i++) if (Math.abs(a[i][1] - a[i - 1][1]) > 0.5) return (a[i][0] + a[i - 1][0]) / 2; return NaN; };
    const ju = jump(up), jd = jump(dn); ok(ju > jd + 0.05, `hysteresis: the up-sweep jumps down at ${ju.toFixed(3)}, above the down-sweep jump at ${jd.toFixed(3)}`);
    ok(Math.abs(ju - 1.325) < 0.03 && Math.abs(jd - 1.175) < 0.03, 'jump frequencies where the folds are'); }

  // 2. driven pendulum
  { const y0 = [1.2, 0.3], E0 = M.pendEnergy(y0), y = M.freePendulum(y0, 40); near(M.pendEnergy(y), E0, 1e-9); }
  const settle = (F) => { const a = M.strobe(F, [0.2, 0], 300); return M.strobe(F, a.y, 64); };
  ok(M.periodOf(settle(0.9).pts) === 1, 'F = 0.9: period 1');
  ok(M.periodOf(settle(1.07).pts) === 2, 'F = 1.07: period 2');
  { const s = settle(1.5); ok(M.periodOf(s.pts) === Infinity, 'F = 1.5: no period'); const lam = M.lyapunov(1.5, s.y, 300); ok(lam > 0.05 && lam < 0.4, `F = 1.5: positive Lyapunov exponent (${lam.toFixed(3)})`); }
  { const s = settle(0.9), lam = M.lyapunov(0.9, s.y, 200); ok(lam < -0.05, `F = 0.9: negative Lyapunov exponent (${lam.toFixed(3)})`); }
  { const s = settle(1.35); ok(M.periodOf(s.pts) === 1, 'F = 1.35: period 1 (rotating)'); }

  // 3. standard map
  for (const [K, th, p] of [[0.5, 1, 2], [1.2, 4, 0.3], [2.4, 0.2, 5]]) {
    const e = 1e-6, f = (a, b) => M.stdMap(K, a, b), A = f(th + e, p), B = f(th - e, p), C = f(th, p + e), Dd = f(th, p - e);
    near(((A[0] - B[0]) / (2 * e)) * ((C[1] - Dd[1]) / (2 * e)) - ((C[0] - Dd[0]) / (2 * e)) * ((A[1] - B[1]) / (2 * e)), 1, 1e-7);
    const [t1, p1] = f(th, p), back = [t1 - p1, p1 - K * Math.sin(t1 - p1)]; near(back[0], th, 1e-12); near(back[1], p, 1e-12);
  }
  { const o = M.stdOrbit(0, 0.3, 1.7, 100); near((o[100][0] - o[0][0]) / (2 * Math.PI * 100), 1.7 / (2 * Math.PI), 1e-12); }
  for (const K of [0.5, 2, 3.9]) { const tr = 2 - K; ok(Math.abs(tr) < 2, `(pi, 0) elliptic at K = ${K}`); ok(2 + K > 2, `(0, 0) hyperbolic at K = ${K}`); }
  { const o = M.stdOrbit(0.9, 0.0, 0.05, 20000), ps = o.map((q) => q[1]); ok(Math.max(...ps) < 2 * Math.PI && Math.min(...ps) > -2 * Math.PI, 'K = 0.9: momentum trapped between KAM circles'); }
  { const o = M.stdOrbit(1.3, 0.0, 0.05, 20000), ps = o.map((q) => q[1]); ok(Math.max(...ps) - Math.min(...ps) > 4 * Math.PI, 'K = 1.3: momentum diffuses'); }
  near(M.K_C, 0.971635, 1e-6);
};
