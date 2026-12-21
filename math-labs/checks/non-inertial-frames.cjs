// Rotating frames. (1) A puck on a turning disc: Newton's law in the turning frame, with the Coriolis and centrifugal
// accelerations, integrated numerically, reproduces the ground-frame straight line rotated into the disc frame; the Jacobi
// integral v'^2/2 - Omega^2 r'^2/2 is conserved; the Coriolis acceleration is perpendicular to v'; the exit time puts the
// puck on the rim; with Omega = 0 the two frames agree. (2) Foucault: the closed form e^{-i Oz t}(A e^{iwt} + B e^{-iwt})
// solves the linearised equations; the measured azimuth of the swing turns at -Oz; periods of 23.93 h at the pole and
// 31.8 h at Paris, none at the equator. (3) Tides: the lunar equilibrium tide scale 0.357 m and the solar/lunar ratio
// 0.46; the exact tidal acceleration tends to its quadrupole form; the tide repeats every half lunar day; a declined
// Moon gives a diurnal inequality and an equatorial Moon does not.
module.exports = (M, { ok, near }) => {
  // 1. the merry-go-round
  for (const [om, r0, u, a] of [[0.8, 0, 2, 0], [0.8, 2.6, 2.5, 0.3], [1.3, 1.2, 1.1, 2.4], [0.4, 0.5, 4, 4.0]]) {
    const C = M.carousel(om, r0, u, a), T = C.t1, Z = M.discODE(om, r0, u, a, T, 2e-4);
    let worst = 0;
    for (let i = 0; i < Z.length; i += 250) { const t = (T * i) / (Z.length - 1), p = C.disc(t); worst = Math.max(worst, Math.hypot(p[0] - Z[i][0], p[1] - Z[i][1])); }
    ok(worst < 1e-8, `turning-frame equation matches the rotated straight line (om ${om}, worst ${worst.toExponential(1)})`);
    const J = Z.map((z) => M.jacobi(om, z)); ok(Math.max(...J) - Math.min(...J) < 1e-9, 'Jacobi integral conserved in the turning frame');
    const iv = Math.round(0.4 * (Z.length - 1)), v = C.discVel((T * iv) / (Z.length - 1)), dv = Z[iv];
    near(v[0], dv[2], 1e-6); near(v[1], dv[3], 1e-6);
    const ac = M.coriolis(om, v); near(ac[0] * v[0] + ac[1] * v[1], 0, 1e-12);
    near(Math.hypot(...C.ground(T)), M.RD, 1e-9);
  }
  { const C = M.carousel(0, 1, 2, 1.0); for (const t of [0.2, 0.7]) { const a = C.disc(t), b = C.ground(t); near(a[0], b[0], 1e-12); near(a[1], b[1], 1e-12); } }
  // launched radially from the centre: the trail is the spiral r = u t, angle -Omega t
  { const C = M.carousel(0.8, 0, 2, 0); near(C.t1, 1.5, 1e-12); const p = C.disc(1.5); near(Math.atan2(p[1], p[0]), -1.2, 1e-12); }

  // 2. Foucault
  for (const mode of [0, 1]) for (const Oz of [0.02, -0.05, 0.08]) {
    const F = M.foucault(Oz, mode), y = M.foucaultODE(Oz, mode, 60), p = F.at(60);
    ok(Math.hypot(p[0] - y[0], p[1] - y[1]) < 1e-6, `Foucault closed form solves the equations (mode ${mode}, Oz ${Oz})`);
  }
  { const Oz = 0.03, F = M.foucault(Oz, 0), Tsw = (2 * Math.PI) / F.w;
    for (const k of [10, 25]) { const az = M.swingAzimuth(F, (k - 0.25) * Tsw, (k + 0.25) * Tsw), want = -Oz * k * Tsw;
      const d = Math.abs(((az - want + Math.PI / 2) % Math.PI + Math.PI) % Math.PI - Math.PI / 2); ok(d < 2e-3, `swing plane turns at -Omega sin(lat) (after ${k} swings, error ${d.toExponential(1)})`); } }
  near(M.precessPeriod(90), 23.9345, 1e-3); near(M.precessPeriod(48.85), 31.79, 0.01); near(M.precessRate(0), 0, 1e-12); near(M.precessRate(-30), -7.5205, 1e-3);

  // 3. tides
  near(M.tideAmp(3.844e8 / M.RE), 0.3568, 5e-4);
  near(M.tideAmp(M.sunDist, M.SUN_RATIO) / M.tideAmp(3.844e8 / M.RE), 0.459, 3e-3);
  for (const d of [20, 60, 200]) {
    const m = [d, 0], a = M.tidalAcc([1, 0], m), q = M.tidalAccQuad([1, 0], m);
    near(a[0], 1 / (d - 1) ** 2 - 1 / (d * d), 1e-15); ok(Math.abs(a[0] / q[0] - 1) < 2.2 / d, `tidal acceleration tends to its quadrupole form (d = ${d})`);
    const s = M.tidalAcc([0, 1], m); ok(s[1] < 0 && Math.abs(s[1] * d ** 3 + 1) < 2 / d, 'squeezed across the Moon direction at half the stretch');
  }
  { const h = (t) => M.tideHeight(t, 0, 0, 60.3, 0); near(h(0), M.tideAmp(60.3), 1e-12); near(h(M.LUNAR_DAY_H / 2), h(0), 1e-12); near(h(M.LUNAR_DAY_H / 4), -M.tideAmp(60.3) / 2, 1e-12); }
  { const highs = (dec) => { const out = []; let prev = -1, pp = -1; for (let i = 0; i <= 4800; i++) { const t = i * 0.01, y = M.tideHeight(t, 0.785, dec, 60.3, 0); if (i > 1 && prev > pp && prev >= y) out.push(prev); pp = prev; prev = y; } return out; };
    const a = highs(0), b = highs(0.35); ok(Math.abs(a[0] - a[1]) < 1e-6, 'equatorial Moon: the two daily highs are equal'); ok(Math.abs(b[0] - b[1]) > 0.05, 'declined Moon: diurnal inequality'); }
  { const s = M.tideHeight(0, 0, 0, 60.3, 1), n = M.tideHeight(0, 0, 0, 60.3, 2); near(s - n, 1.5 * M.tideAmp(M.sunDist, M.SUN_RATIO), 1e-12); }
};
