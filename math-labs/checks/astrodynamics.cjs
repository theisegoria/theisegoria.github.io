// Astrodynamics: LEO to GEO Hohmann costs 3.893 km/s and takes 5.28 h; the closed-form burns agree with vis-viva and with
// a numerically integrated transfer orbit (energy -mu/2a conserved, apoapsis speed v_a after half a period); Kepler's
// equation puts the spacecraft at apoapsis at half the period; the Hohmann / bi-elliptic crossover (11.9388) and the
// Hohmann peak (15.5817) are found by root-finding; bi-elliptic with rb = r2 is Hohmann and with rb -> infinity is
// (sqrt2 - 1)(1 + 1/sqrt R); the plane-change formula is the law of cosines and equals the 3D vector difference; the
// combined burn is cheaper than separate ones; launch azimuth and rotation boost; a flyby integrated by RK4 keeps |vinf|
// and turns by 2 asin(1/e); the Sun-frame energy change is V_p . dvinf; the rocket equation.
module.exports = (M, { ok, near }) => {
  const PI = Math.PI, D = PI / 180, mu = M.MU;
  // LEO -> GEO Hohmann
  const h = M.hohmann(6678, 42164);
  near(h.dv, 3.8926, 5e-4);
  near(h.tof / 3600, 5.275, 5e-3);
  ok(Math.abs(h.tof / 3600 - 5.3) < 0.05, 'transfer time about 5.3 h');
  near(h.dv1, Math.sqrt(mu / 6678) * (Math.sqrt((2 * 42164) / (6678 + 42164)) - 1), 1e-12);
  near(h.vp * 6678, h.va * 42164, 1e-6);                                   // angular momentum at the apsides
  // vis-viva against an integrated orbit: start at perigee with v_p, integrate half a period
  {
    const N = 20000, dt = h.tof / N, tr = M.rk4([6678, 0, 0, h.vp], mu, dt, N), E0 = M.energy(tr[0], mu);
    near(E0, -mu / (2 * h.a), 1e-9);
    let drift = 0; for (let i = 0; i <= N; i += 500) drift = Math.max(drift, Math.abs(M.energy(tr[i], mu) - E0));
    ok(drift < 1e-7, 'integrated orbit energy conserved, drift ' + drift);
    const end = tr[N]; near(Math.hypot(end[0], end[1]), 42164, 0.05); near(Math.hypot(end[2], end[3]), h.va, 1e-6);
    for (const i of [3000, 9000, 15000]) { const s = tr[i], r = Math.hypot(s[0], s[1]); near(Math.hypot(s[2], s[3]), M.visViva(r, h.a), 1e-6); }
  }
  // Kepler's equation
  { const e = h.e, P = M.ellPos(h.a, e, h.tof); near(P.x, -42164, 1e-6); near(P.r, 42164, 1e-6); near(P.v, h.va, 1e-9);
    for (const Mm of [0.3, 2, 4, 6]) { const E = M.kepler(Mm, 0.7); near(E - 0.7 * Math.sin(E), Mm, 1e-12); }
    const q = M.ellPos(h.a, e, 4000), r3 = M.rk4([6678, 0, 0, h.vp], mu, 4000 / 4000, 4000)[4000]; near(q.x, r3[0], 1e-3); near(q.y, r3[1], 1e-3); }
  // crossover and peak by root-finding
  near(M.crossover(), 11.93876547, 1e-6);
  near(M.hohmannPeak(), 15.5817, 2e-4);
  ok(M.hohmannNorm(12) > M.biInfNorm(12) && M.hohmannNorm(11.5) < M.biInfNorm(11.5), 'limit curve crosses Hohmann between 11.5 and 12');
  // bi-elliptic limits
  for (const R of [3, 8, 20]) {
    near(M.biNorm(R, 1), M.hohmannNorm(R), 1e-12);
    near(M.biNorm(R, 1e7), M.biInfNorm(R), 1e-3);
  }
  ok(M.biNorm(20, 3) < M.hohmannNorm(20) && M.biNorm(6.31, 3) > M.hohmannNorm(6.31), 'bi-elliptic wins at R = 20, loses at R = 6.31');
  for (const k of [1.2, 2, 5]) ok(M.biNorm(16, k) < M.hohmannNorm(16), 'beyond 15.58 every bi-elliptic transfer wins, k = ' + k);
  ok(M.biNorm(13, 2) > M.hohmannNorm(13) && M.biNorm(13, 1e4) < M.hohmannNorm(13), 'between 11.94 and 15.58 only a distant rb wins');
  // mission bookkeeping
  { const m = M.mission(6678, 42164, false, 3); near(m.burns[0].dv + m.burns[1].dv, h.dv, 1e-12); near(M.missionAt(m, m.tof).r, 42164, 1e-6);
    const b = M.mission(6678, 133560, true, 3); near(b.burns.reduce((s, q) => s + Math.abs(q.dv), 0), b.dv, 1e-12); near(M.missionAt(b, b.legs[0].dur).r, 3 * 133560, 1e-4); near(M.missionAt(b, b.tof).r, 133560, 1e-4); }
  // plane change: law of cosines, 2 v sin(di/2), 3D vectors
  for (const [v1, v2, di] of [[7.7, 7.7, 28.5 * D], [1.608, 3.075, 28.5 * D], [3, 2, 60 * D]]) {
    const a = [v1, 0, 0], b = [v2 * Math.cos(di), 0, v2 * Math.sin(di)];
    near(M.combined(v1, v2, di), Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), 1e-12);
    ok(M.combined(v1, v2, di) <= Math.abs(v2 - v1) + M.planeChange(Math.min(v1, v2), di) + 1e-12, 'combined burn no dearer than separate ones');
  }
  near(M.combined(7.7, 7.7, 40 * D), M.planeChange(7.7, 40 * D), 1e-12);
  near(M.planeChange(7.72583947913639, 28.5 * D), 3.8035, 1e-3);
  { const g = M.gto(6678, 42164, 28.5 * D, 0); near(g.total, 4.2560, 1e-3); const a = M.bestSplit(6678, 42164, 28.5 * D); ok(a > 1.5 * D && a < 3 * D, 'best perigee share near 2.2 deg'); ok(M.gto(6678, 42164, 28.5 * D, a).total < g.total, 'split lowers the total'); }
  // launch azimuth and rotation
  near(M.azimuth(28.5 * D, 28.5 * D), PI / 2, 1e-9);
  near(Math.sin(M.azimuth(51.6 * D, 28.5 * D)), Math.cos(51.6 * D) / Math.cos(28.5 * D), 1e-12);
  ok(Number.isNaN(M.azimuth(20 * D, 28.5 * D)), 'inclination below latitude unreachable');
  near(M.rotBoost(0), 0.4651, 1e-12); near(M.rotBoost(28.5 * D) * 1000, 408.7, 0.1);
  // flyby: start on the model's hyperbola far out, integrate with RK4 through periapsis and out again
  {
    const vinf = 5.6, rp = 4 * M.RJ, F = M.flyby(vinf, rp), H = M.hyperbola(vinf, rp, PI, 1), T = H.tOfR(5000 * M.RJ);
    const vel = (t) => { const e = 1, p = H.at(t + e), m = H.at(t - e); return [(p[0] - m[0]) / (2 * e), (p[1] - m[1]) / (2 * e)]; };
    let s = [...H.at(-T), ...vel(-T)], t = -T, rmin = Infinity;
    const vInf = (q) => Math.sqrt(2 * M.energy(q, M.MUJ));
    near(vInf(s), vinf, 1e-6);
    while (t < T) { const r = Math.hypot(s[0], s[1]), v = Math.hypot(s[2], s[3]), dt = Math.min(T - t, (0.004 * r) / v); s = M.rk4(s, M.MUJ, dt, 1)[1]; t += dt; rmin = Math.min(rmin, r); }
    near(vInf(s), vinf, 1e-6);                                                  // |vinf| the same out as in
    const pe = H.at(T); near(Math.hypot(s[0] - pe[0], s[1] - pe[1]) / Math.hypot(pe[0], pe[1]), 0, 1e-5);
    near(rmin / rp, 1, 2e-3);
    const v0 = vel(-T), turn = Math.acos((v0[0] * s[2] + v0[1] * s[3]) / (Math.hypot(...v0) * Math.hypot(s[2], s[3])));
    ok(Math.abs(turn - F.delta) < 0.03, 'integrated turn ' + (turn / D).toFixed(2) + ' vs ' + (F.delta / D).toFixed(2));
    near(Math.sin(F.delta / 2), 1 / F.e, 1e-12);
    near(Math.hypot(...H.at(0)), rp, 1e-6); near(Math.hypot(...H.at(1e5)), Math.hypot(...H.at(-1e5)), 1e-3);
  }
  ok(M.flyby(5.6, 2 * M.RJ).delta > M.flyby(5.6, 8 * M.RJ).delta && M.flyby(4, 4 * M.RJ).delta > M.flyby(8, 4 * M.RJ).delta, 'closer and slower passes turn more');
  // Sun-frame energy
  for (const [phi, s] of [[PI, 1], [2.2, 1], [2.2, -1], [0.4, -1]]) {
    const A = M.assist(13.07, 5.6, phi, 4 * M.RJ, s);
    near(A.dE, A.dKE, 1e-9);
    near(Math.hypot(...A.vo), Math.hypot(...A.vi), 1e-12);
    near(A.dv, 2 * 5.6 * Math.sin(A.delta / 2), 1e-12);
  }
  { const A = M.assist(13.07, 5.6, PI, 4 * M.RJ, 1); near(A.sout, 17.639, 1e-3); ok(A.sout < Math.SQRT2 * 13.07, 'Hohmann arrival still bound after the flyby'); }
  // rocket equation
  near(M.massRatio(h.dv, 320), 3.4571, 1e-3);
  near(Math.log(M.massRatio(2, 300) * M.massRatio(1.5, 300)), Math.log(M.massRatio(3.5, 300)), 1e-12);
};
