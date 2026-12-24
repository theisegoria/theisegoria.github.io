// Buildings in earthquakes: story stiffness and exact shear-frame frequencies, orthogonal modes, effective masses that add up
// to the whole, steady motion against a direct solution of the equations; the record starts and ends at rest; the exact
// recurrence against Runge-Kutta; isolation in the limits of a locked slab, a frictionless pendulum and a table too gentle
// to slide, with an energy balance; Den Hartog's fixed points, optimum and equal peaks; the published pendulum of a tall tower.
module.exports = (M, { ok, near }) => {
  const G = 9.81, PI = Math.PI, { TW } = M;
  near(M.storyK(), (4 * 12 * TW.E * (TW.b * TW.t ** 3 / 12)) / TW.h ** 3, 1e-6); near(M.storyK(), 4499.456, 1e-3);
  const { modes: Mo, K } = M.modes(1);
  Mo.forEach((q, i) => near(q.f, M.exactF(i + 1), 1e-9));
  near(Mo[0].f, 2.1486, 1e-4); near(Mo[4].f, 14.486, 1e-3);
  for (const soft of [1, 0.4]) {
    const R = M.modes(soft); near(R.modes.reduce((s, q) => s + q.meff, 0), TW.N * TW.m, 1e-9);
    for (let a = 0; a < 5; a++) for (let b = 0; b < a; b++) near(R.modes[a].phi.reduce((s, x, i) => s + x * R.modes[b].phi[i], 0), 0, 1e-9);
    near(R.modes.reduce((s, q) => s + q.gamma * q.phi[4], 0), 1, 1e-9);
    R.modes.forEach((q) => { let r = 0; for (let i = 0; i < 5; i++) { let s = 0; for (let j = 0; j < 5; j++) s += R.K[i][j] * q.phi[j]; r = Math.max(r, Math.abs(s - q.w * q.w * TW.m * q.phi[i])); } near(r / R.K[0][0], 0, 1e-9); });
  }
  near(Mo[0].meff / (TW.N * TW.m), 0.8795, 1e-4);
  Mo.forEach((q, i) => { let s = 0; for (let j = 1; j < 5; j++) if (q.phi[j] * q.phi[j - 1] < 0) s++; ok(s === i, 'mode n changes sign n - 1 times'); });
  // steady state: slow shaking is quasi-static, very fast shaking leaves the floors still in space, resonance is gamma / (2 zeta)
  { const S = M.steady(0.02, 0.02, 1, 0.004); near(S.amp[4] / 0.004, Mo.reduce((s, q) => s + q.gamma * q.phi[4] * (0.02 / q.f) ** 2, 0), 1e-7);
    const F = M.steady(400, 0.02, 1, 0.004); F.re.forEach((x) => near(x / 0.004, -1, 0.01));
    near(M.steady(Mo[0].f, 0.02, 1, 0.004).amp[4] / 0.004, Mo[0].gamma / 0.04, 0.05); near(M.steady(2.15, 0.02, 1, 0.004).amp[4] * 1e3, 125.2, 0.1); }
  ok(M.steady(M.modes(0.4).modes[0].f, 0.02, 0.4, 0.004).drift[0] > 1.6 * M.steady(Mo[0].f, 0.02, 1, 0.004).drift[0], 'a soft story gathers the drift');
  // record: peak one, at rest at both ends
  const Rc = M.record(); near(M.maxAbs(Rc.a), 1, 1e-12); near(Rc.v[Rc.n - 1], 0, 1e-9); near(Rc.d[Rc.n - 1], 0, 1e-6); ok(M.maxAbs(Rc.d) * G < 0.5 && M.maxAbs(Rc.v) * G > 0.4 && M.maxAbs(Rc.v) * G < 1.4, 'ground motion of a realistic size');
  // a very stiff oscillator feels the ground acceleration, a very soft one stays still in space
  { const w = 2 * PI * 60, r = M.sdof(w, 0.05, Rc.a, Rc.dt); near(M.maxAbs(r.u) * w * w, 1, 0.06); const s = M.sdof(2 * PI / 200, 0.05, Rc.a, Rc.dt); near(M.maxAbs(s.u) / M.maxAbs(Rc.d), 1, 0.05); }
  // the exact recurrence against fourth-order Runge-Kutta with ten substeps
  { const w = 2 * PI / 0.7, z = 0.05, r = M.sdof(w, z, Rc.a, Rc.dt); let u = 0, v = 0, e = 0; const h = Rc.dt / 10; for (let i = 1; i < 1200; i++) { for (let s = 0; s < 10; s++) { const a = (q) => Rc.a[i - 1] + (Rc.a[i] - Rc.a[i - 1]) * q, f = (x, y, q) => -a(q) - 2 * z * w * y - w * w * x, q0 = s / 10, qm = (s + 0.5) / 10, q1 = (s + 1) / 10; const k1 = v, l1 = f(u, v, q0), k2 = v + h / 2 * l1, l2 = f(u + h / 2 * k1, v + h / 2 * l1, qm), k3 = v + h / 2 * l2, l3 = f(u + h / 2 * k2, v + h / 2 * l2, qm), k4 = v + h * l3, l4 = f(u + h * k3, v + h * l3, q1); u += h / 6 * (k1 + 2 * k2 + 2 * k3 + k4); v += h / 6 * (l1 + 2 * l2 + 2 * l3 + l4); } e = Math.max(e, Math.abs(u - r.u[i])); } ok(e < 1e-7, 'recurrence agrees with Runge-Kutta'); }
  // release: starts from the static shape, and mode 1 loses the right fraction per cycle
  { const s = M.pullShape(1); near(s[4], 1, 1e-12); near(s[0], 0.2, 1e-12); const r0 = M.release(0.1, 0.03, 1, 0); r0.forEach((x, i) => near(x, 0.1 * s[i], 1e-12)); const Td = 1 / (Mo[0].f * Math.sqrt(1 - 0.03 ** 2)); near(M.release(0.1, 0.03, 1, 4 + Td)[4] / M.release(0.1, 0.03, 1, 4)[4], Math.exp((-2 * PI * 0.03) / Math.sqrt(1 - 0.03 ** 2)), 2e-3); }
  // isolation
  { const W = (5 * TW.m + TW.mb) * G, hold = M.isolated(1, 0.15, 0.02 * G), fixed = M.quake(0.02, 1, 0.02 * G); ok(hold.umax < 2e-3, 'weak shaking does not slide the slab'); near(hold.u[5].reduce((a, x) => Math.max(a, Math.abs(x)), 0) / M.maxAbs(fixed.u[4]), 1, 0.25);
    near(hold.W, W, 1e-9); near(M.swingT(1), 2.00607, 1e-5); near(M.swingT(4) / M.swingT(1), 2, 1e-12);
    const I = M.isolated(1, 0.03, 0.3 * G), Q = M.quake(0.02, 1, 0.3 * G); near(I.umax * 1e3, 74.1, 0.2); near(I.aRoof / G, 0.312, 0.002); near(M.maxAbs(Q.acc[4]) / G, 1.53, 0.005); near(I.drift * 1e3, 3.03, 0.02); ok(!I.hit, 'stays on the dish');
    // while it slides without touching the rim, the force stays inside the friction band around the pendulum line
    for (let i = 0; i < I.n; i += 7) ok(Math.abs(I.force[i] - I.u[0][i] / 1) <= 0.03 + 1e-9, 'force within the friction band');
    // energy: work done by the ground on the whole ends as friction, damping and what is left; friction heat is mu W times the path
    let loop = 0; for (let i = 1; i < I.n; i++) loop += ((I.force[i] + I.force[i - 1]) / 2) * (I.u[0][i] - I.u[0][i - 1]); near(loop / (0.03 * I.slid), 1, 0.03);
    const B = M.isolated(1, 0.03, 0.5 * G); ok(B.hit && B.aRoof > 2 * G, 'striking the rim is violent'); }
  // tuned mass damper: all damping values share two points; at the best tuning they are level; the best damping makes them the peaks
  for (const mu of [0.01, 0.03, 0.08]) {
    const H = M.hartog(mu), P = M.fixedPoints(mu, H.f); near(H.f, 1 / (1 + mu), 1e-12);
    P.forEach((g) => { const a = M.tmd(g, H.f, mu, 0.02, 0).x; near(M.tmd(g, H.f, mu, 0.1, 0).x / a, 1, 1e-9); near(M.tmd(g, H.f, mu, 0.6, 0).x / a, 1, 1e-9); near(a / H.peak, 1, 1e-9); });
    near(M.peakOf(H.f, mu, H.z, 0)[1] / H.peak, 1, 0.004);
    for (const [df, dz] of [[1.02, 1], [0.98, 1], [1, 1.35], [1, 0.7]]) ok(M.peakOf(H.f * df, mu, H.z * dz, 0)[1] > M.peakOf(H.f, mu, H.z, 0)[1], 'any other setting has a higher peak');
  }
  near(M.tmd(1, 1, 0.01, 0, 0).x, 0, 1e-9); near(M.tmd(0.9, 1.3, 1e-9, 0.05).x, M.bare(0.9), 1e-6); near(M.tmd(0.8, 1, 0.05, 1e7).x, 1 / Math.hypot(1 - 0.64 * 1.05, 2 * 0.01 * 0.8), 1e-4);
  near(M.lenOf(6.8), 11.49, 0.005); near(M.perOf(M.lenOf(6.8)), 6.8, 1e-12); near(M.lenOf(6.8 * 1.01), 11.72, 0.005);
  { const f = 6.8 / M.perOf(11.7), r = M.tmd(1, f, 0.01, 0.06); near(r.x * 0.6, 5.87, 0.01); near(r.y * 0.006, 0.488, 1e-3); near(M.bare(1) * 0.6, 30, 1e-9); near(M.peakOf(f, 0.01, 0.06)[1] * 0.6, 7.0, 0.02); near(M.tmd(1, f, 0.01, 0).x * 0.6, 1.09, 0.01); near(M.peakOf(f, 0.01, 0)[1] * 0.6, 31.7, 0.5); near(M.peakOf(6.8 / M.perOf(9), 0.01, 0.06)[1] * 0.6, 19.8, 0.05); }
  // moving parts over a whole cycle: strips keep their length, sliders stay on the dish and inside its rim, cables and damper rods keep
  // theirs, and nothing meets anything else
  for (let d = -0.9; d <= 0.9; d += 0.1) { const h = 2.5, H = M.storyH(d, h); let len = 0, x0 = 0, z0 = 0; for (let i = 1; i <= 2000; i++) { const s = i / 2000, x = d * s * s * (3 - 2 * s), z = H * s; len += Math.hypot(x - x0, z - z0); x0 = x; z0 = z; } near(len / h, 1, 2e-3); }
  for (const R of [5, 10, 30]) for (let u = -1; u <= 1.0001; u += 0.1) { const hc = 0.28, p = M.sliderPose(u, R, hc), Rd = R + hc; near(Rd - Math.sqrt(Rd * Rd - p.x * p.x), p.z, 1e-12); near(p.up, R - Math.sqrt(R * R - u * u), 1e-12); near(p.up, (u * u) / (2 * R), 0.012 * Math.abs(u) ** 4 / R + 1e-9 + 0.01 * (5 / R) ** 3); ok(Math.abs(p.x) + 0.2 <= 1 + 0.2 + (hc * 1) / R + 1e-9, 'slider inside the rim'); }
  for (const len of [9, 11.7, 15]) for (let Y = -1.5; Y <= 1.5001; Y += 0.25) { const B = M.BG, p = M.ballPose(Y, len); near(Math.hypot(Y, len - p.dz), len, 1e-12); ok(B.rc + 0.2 + Math.abs(Y) < B.opening, 'ball and cradle clear the opening');
    p.dampers.forEach((q) => { near(Math.hypot(...q.u), 1, 1e-12); const lap = B.body - (q.l - B.rod); ok(q.l - B.rod > 0.2 && lap > 0.4, 'rod stays inside its damper body'); ok(q.l > B.body + 0.1, 'damper is never pushed solid'); const s = (-4.3 - q.p[2]) / q.u[2]; ok(Math.hypot(q.p[0] + s * q.u[0], q.p[1] + s * q.u[1]) > 1.96 + 0.16 + 0.17, 'dampers clear the bumper ring'); }); ok(Math.abs(Y) + B.pin <= M.TB.stop + 0.3 + 1e-9, 'pin inside the bumper ring'); }
};
