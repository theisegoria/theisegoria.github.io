// Canonical transformations. (1) Elliptic integrals by the AGM against known values; the pendulum's action from the
// closed form J = (8/pi)[E(k) - (1 - k^2)K(k)] equals the measured phase-space area / 2 pi and the quadrature of p dq;
// omega = dE/dJ equals pi / 2K(k) and the period of the integrated orbit is 4K(k); the separatrix has J = 8/pi;
// small swings give J = E, omega = 1; the oscillator's (q, p) -> (theta, J) map has unit Jacobian (it is canonical) and
// the angle advances uniformly in time. (2) A slowly lengthened or shortened pendulum keeps its action to a fraction of
// a percent while its energy changes by the predicted factor, its small-swing amplitude scales as l^{-3/4}, and a
// sudden change breaks the invariance. (3) Hamilton-Jacobi: in a uniform field the action along each ray matches the
// closed form, rays and fronts of constant W meet at right angles, |grad W| = sqrt(2(E - V)) along the rays (eikonal),
// and the rays stay inside the parabola of safety, touching it; in the lens case the fronts start straight.
module.exports = (M, { ok, near }) => {
  // 1. action-angle
  near(M.ellipKE(0)[0], Math.PI / 2, 1e-14); near(M.ellipKE(0)[1], Math.PI / 2, 1e-14);
  near(M.ellipKE(Math.SQRT1_2)[0], 1.854074677301372, 1e-12); near(M.ellipKE(Math.SQRT1_2)[1], 1.350643881047675, 1e-12);
  for (const E of [0.2, 1.0, 1.8]) {
    const A = M.action(1, E), O = M.orbit(1, E, 2000), areaJ = M.area(O.pts.slice(0, 2000)) / (2 * Math.PI);
    near(areaJ, A.J, 2e-5);
    const qm = A.qmax, N = 20000; let s = 0; for (let i = 0; i < N; i++) { const q = qm * Math.sin(((i + 0.5) / N) * Math.PI / 2), dq = qm * Math.cos(((i + 0.5) / N) * Math.PI / 2) * (Math.PI / 2) / N; s += Math.sqrt(Math.max(0, 2 * (E - 1 + Math.cos(q)))) * dq; }
    near((2 / Math.PI) * s, A.J, 2e-6);
    const h = 1e-5; near((2 * h) / (M.action(1, E + h).J - M.action(1, E - h).J), A.w, 1e-6);
    const end = O.pts[O.pts.length - 1]; ok(Math.hypot(end[0] - qm, end[1]) < 1e-6, `pendulum orbit closes after 4K(k) (E = ${E})`);
    near(M.energyOfAction(1, A.J), E, 1e-9);
  }
  near(M.J_SEP, M.action(1, 2 - 1e-13).J, 1e-4);
  near(M.action(1, 1e-6).J, 1e-6, 1e-11); near(M.action(1, 1e-6).w, 1, 1e-6);
  ok(M.action(1, 1.9).w < M.action(1, 1).w && M.action(1, 1).w < M.action(1, 0.1).w, 'pendulum frequency falls with amplitude');
  { // the oscillator map (q, p) -> (theta, J) is canonical: unit Jacobian, measured numerically along the flow
    const tj = (q, p) => { const a = M.angleOf(0, q, p, 20000); return [a.theta, a.J]; }, q = 0.7, p = -0.4, e = 1e-4;
    const a = tj(q + e, p), b = tj(q - e, p), c = tj(q, p + e), d = tj(q, p - e);
    const det = ((a[0] - b[0]) / (2 * e)) * ((c[1] - d[1]) / (2 * e)) - ((c[0] - d[0]) / (2 * e)) * ((a[1] - b[1]) / (2 * e));
    near(Math.abs(det), 1, 2e-3); }
  { const O = M.orbit(1, 1.2, 240), A = M.action(1, 1.2);
    for (const j of [30, 77, 150]) near(M.angleOf(1, O.pts[j][0], O.pts[j][1], 24000).theta, (A.w * A.T * j) / 240, 2e-3); }

  // 2. adiabatic invariance
  for (const [ratio, th0] of [[0.4, 20], [2.5, 30], [4, 10]]) {
    const R = M.adiabatic(1, ratio, 40, th0), S = R.samples, end = S[S.length - 1];
    ok(Math.abs(end.J / R.J0 - 1) < 5e-3, `slow change keeps the action (l1/l0 = ${ratio}: ${(end.J / R.J0).toFixed(4)})`);
    const Jmax = Math.max(...S.map((s) => s.J)), Jmin = Math.min(...S.map((s) => s.J)); ok(Jmax / Jmin < 1.025, 'action stays nearly constant throughout');
    if (th0 <= 10) { const last = S.filter((s) => s.t > R.tEnd - 1.1 * R.T0 * Math.sqrt(ratio)), amp = Math.max(...last.map((s) => Math.abs(s.th))) * 180 / Math.PI; near(amp / (th0 * ratio ** -0.75), 1, 0.01); near(end.E / R.E0, ratio ** -0.5, 0.01); }
  }
  { const R = M.adiabatic(1, 0.4, 0.5, 20), end = R.samples[R.samples.length - 1]; ok(Math.abs(end.J / R.J0 - 1) > 0.03, `a sudden change does not keep the action (${(end.J / R.J0).toFixed(3)})`); }
  { const A = M.pendAction(2, 0.05, 0), w = Math.sqrt(M.G / 2); near(A.J / (A.E / w), 1, 2e-3); }

  // 3. Hamilton-Jacobi
  const v = 1.2, fam = M.rayFamily(0, { g: 1, v, n: 64, tMax: 4, h: 0.005, box: null });
  for (const i of [5, 20, 40]) { const r = fam.rays[i], a = -Math.PI / 2 + (2 * Math.PI * (i + 0.5)) / 64; near(r[300][4], M.Wuniform(v, 1, a, 300 * 0.005), 1e-9); }
  { const levels = []; for (let w = 0.25; w <= 3; w += 0.25) levels.push(w);
    const fr = M.fronts(fam, levels, true), worst = M.orthogonality(fr, (p) => Math.abs(p[1] - M.envelope(v, 1, p[0])) < 0.12);
    ok(worst < 0.02, `rays cross the fronts at right angles (worst |cos| ${worst.toExponential(1)})`); }
  { let worst = 0; for (const r of fam.rays) for (let i = 1; i < r.length; i++) { const a = r[i - 1], b = r[i], ds = Math.hypot(b[0] - a[0], b[1] - a[1]), ym = (a[1] + b[1]) / 2; worst = Math.max(worst, Math.abs((b[4] - a[4]) / ds - Math.sqrt(Math.max(0, v * v - 2 * ym)))); } ok(worst < 1e-3, `eikonal |grad W| = sqrt(2(E - V)) (worst ${worst.toExponential(1)})`); }
  { let over = 0, touch = 0; for (const r of fam.rays) for (const z of r) { const d = z[1] - M.envelope(v, 1, z[0]); over = Math.max(over, d); if (Math.abs(d) < 2e-3) touch++; }
    ok(over < 1e-6, 'no ray crosses the parabola of safety'); ok(touch > 20, 'the rays touch the envelope'); }
  { const fl = M.rayFamily(1, { V0: -0.5, xc: 0, yc: 0, w: 0.6, n: 21, x0: -2.6, y0: -1.6, y1: 1.6, tMax: 5, h: 0.01, box: null }), f0 = M.fronts(fl, [0.3], false)[0];
    ok(f0.pts.every((p) => Math.abs(p[0] - f0.pts[0][0]) < 1e-6), 'far from the lens the first front is a straight line');
    const P = fl.rays.map((r) => r[r.length - 1]); ok(Math.abs(P[3][1]) < Math.abs(fl.rays[3][0][1]), 'a well focuses the beam'); }
};
