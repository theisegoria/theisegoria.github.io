// Relativistic kinematics: two-body momenta (pi -> mu nu 29.79 MeV, K -> mu nu 235.5 MeV, Lambda -> p pi 100.6 MeV),
// four-momentum conservation and invariant mass after the boost, lab energy linear in cos(theta*), largest lab angle,
// massless daughters can go backward; thresholds (antiproton 6 m_p kinetic, Z on electrons 8.1 PeV), s for fixed
// target and collider from four-vectors; Dalitz plot: sum rule, collinear boundary, momenta close, density uniform.
module.exports = (M, { ok, near }) => {
  const { MASS } = M, PI = Math.PI;
  near(M.pstar(MASS.pi, MASS.mu, 0) * 1000, 29.79, 0.01); near(M.pstar(MASS.K, MASS.mu, 0) * 1000, 235.53, 0.01); near(M.pstar(MASS.Lam, MASS.p, MASS.pi) * 1000, 100.58, 0.02);
  for (let di = 0; di < M.DECAYS.length; di++) for (const P of [0, 0.4, 1, 4.5]) for (const [ts, ps] of [[0.3, 0.2], [1.2, -2], [2.9, 1]]) {
    const d = M.decay(di, P, ts, ps), Dk = M.DECAYS[di];
    near(M.minv(d.q1, d.q2), Dk.M, 1e-9);                                         // invariant mass of the pair
    near(d.q1[0] + d.q2[0], Math.sqrt(P * P + Dk.M * Dk.M), 1e-9); near(d.q1[1] + d.q2[1], P, 1e-9); near(d.q1[2] + d.q2[2], 0, 1e-12);
    near(d.q1[0] ** 2 - d.q1[1] ** 2 - d.q1[2] ** 2 - d.q1[3] ** 2, Dk.m[0] ** 2, 1e-9);   // daughters stay on shell
    near(d.q1[0], d.gamma * (d.E1s + d.beta * d.p * Math.cos(ts)), 1e-9);
  }
  // Lambda at 1 GeV/c: worked example and the largest lab angles, which the scan over theta* must reach but not pass
  { const d = M.decay(0, 1, PI / 3, PI / 2); near(d.gamma, 1.3429, 1e-4); near(d.q1[0], 1.3123, 1e-4); near(d.th1 * 180 / PI, 5.45, 0.01); near(d.th2 * 180 / PI, 45.15, 0.01); near(d.max1 * 180 / PI, 6.87, 0.01); near(d.max2 * 180 / PI, 53.51, 0.01);
    let m1 = 0, m2 = 0; for (let t = 0; t <= 180; t += 0.05) { m1 = Math.max(m1, M.labAngle(0, 1, t * PI / 180, 1)); m2 = Math.max(m2, M.labAngle(0, 1, t * PI / 180, 2)); }
    near(m1, d.max1, 2e-4); near(m2, d.max2, 2e-4); }
  ok(M.decay(1, 3, 0, 0).max2 === null && M.labAngle(1, 3, 0, 2) > 3.1, 'a massless neutrino can always go backward');
  ok(M.decay(0, 0.05, 1, 0).max1 === null, 'slow parent: the proton can go backward');
  // thresholds
  { const R = M.REACTIONS[0], E = M.thresholdFixed(R); near(E, 7 * MASS.p, 1e-12); near(E - MASS.p, 6 * MASS.p, 1e-12); near(M.thresholdCollider(R), 2 * MASS.p, 1e-12); near(Math.sqrt(M.sFixed(MASS.p, MASS.p, E)), 4 * MASS.p, 1e-12); }
  { const R = M.REACTIONS[3]; near(M.thresholdFixed(R) / 1e6, 8.136, 0.002); near(M.thresholdCollider(R), MASS.Z / 2, 1e-12); }
  // s from four-vectors agrees with the closed forms
  { const E = 12, pa = [E, Math.sqrt(E * E - MASS.p ** 2), 0, 0], pb = [MASS.p, 0, 0, 0], pc = [E, -Math.sqrt(E * E - MASS.p ** 2), 0, 0];
    near(M.minv(pa, pb) ** 2, M.sFixed(MASS.p, MASS.p, E), 1e-9); near(M.minv(pa, pc) ** 2, M.sCollider(E), 1e-9); }
  ok(M.thresholdFixed(M.REACTIONS[2]) > M.REACTIONS[2].fin.reduce((a, b) => a + b, 0) - MASS.p, 'pi p -> K Lambda needs more than the mass difference');
  // Dalitz plot
  { const D = M.DAL, S = D.M ** 2 + D.m.reduce((a, m) => a + m * m, 0); near(S, 3.77830, 2e-5);
    const C = M.config(0.8, 1.5); near(C.z, S - 2.3, 1e-12); near(C.p[0], 0.3491, 2e-4); near(C.p[1], 0.5205, 2e-4); near(C.p[2], 0.7126, 2e-4);
    const ang = Math.acos(C.cos12), v1 = [C.p[0], 0], v2 = [C.p[1] * Math.cos(ang), C.p[1] * Math.sin(ang)]; near(Math.hypot(v1[0] + v2[0], v1[1] + v2[1]), C.p[2], 1e-9);
    // on the boundary the momenta are collinear
    for (const x of [0.6, 1.2, 2.4]) { const r = M.yRange(x); for (const y of r) { const B = M.config(x, y); ok(Math.abs(Math.abs(B.cos12) - 1) < 1e-6, 'collinear on the boundary'); } }
    ok(M.yRange(0.8)[0] < 1.5 && 1.5 < M.yRange(0.8)[1], 'worked-example point is allowed'); ok(!M.inside(0.3, 0.3) && !M.inside(2.9, 2.9) && M.inside(1.2, 1.2), 'inside test');
    // pure phase space fills the region uniformly: equal areas get equal counts
    const ev = M.dalitzEvents(6000, 0, 11), left = ev.filter((e) => e[0] < e[1]).length; near(left / ev.length, 0.5, 0.025);
    const x0 = (D.m[0] + D.m[1]) ** 2, x1 = (D.M - D.m[2]) ** 2; let area = 0, inBand = 0; const nx = 600;
    for (let i = 0; i < nx; i++) { const x = x0 + (x1 - x0) * (i + 0.5) / nx, r = M.yRange(x); if (r) { area += r[1] - r[0]; if (x < 1.2) inBand += r[1] - r[0]; } }
    near(ev.filter((e) => e[0] < 1.2).length / ev.length, inBand / area, 0.02);
    const evR = M.dalitzEvents(6000, 1, 11), near0 = (e) => Math.abs(e[0] - MASS.Kst ** 2) < 0.05 || Math.abs(e[1] - MASS.Kst ** 2) < 0.05;
    ok(evR.filter(near0).length / evR.length > 2 * ev.filter(near0).length / ev.length, 'the resonance concentrates events in its band'); }
};
