// Radiation and antennas: the Lienard-Wiechert solver satisfies the retardation condition, reduces to Coulomb's law for a
// charge at rest and to the boosted Coulomb field for uniform motion (pointing at the present position); in the shell the
// field is transverse and scales as 1/R; the beaming angle and Larmor factor match their closed forms; the thin dipole
// reproduces 73.1 ohms and D = 1.64 at half a wavelength, 1.5 and 20 pi^2 (L/lambda)^2 when short, 2.41 at a full wave and
// the 3.30 maximum near 1.27 wavelengths; the array factor has unit peak at the steering angle, N - 1 nulls per period,
// a -13 dB first sidelobe for large N, the 0.886 lambda / (N d) beamwidth and grating lobes exactly where predicted.
module.exports = (M, { ok, near }) => {
  const PI = Math.PI, DEG = PI / 180;
  for (const [mode, b, tau] of [[0, 0.6, 0.3], [1, 0.8, 0.5], [2, 0.7, 0.3]]) {
    const tr = M.traj(mode, b, tau);
    for (const [x, y, t] of [[3, 2, 4], [-2.5, 1, 1.2], [0.4, -3, 6], [5, 0.3, 2]]) { const s = M.retardedTime(tr, x, y, t); near(t - s, Math.hypot(x - tr.x(s), y), 1e-9); ok(s < t, 'retarded time is earlier'); }
    // the trajectory is continuous with matching velocity
    for (const t of [0, tau]) { near(tr.x(t - 1e-7), tr.x(t + 1e-7), 1e-6); near(tr.v(t - 1e-7), tr.v(t + 1e-7), 1e-5); near((tr.x(t + 0.2 + 1e-6) - tr.x(t + 0.2 - 1e-6)) / 2e-6, tr.v(t + 0.2), 1e-5); }
  }
  // at rest: Coulomb
  { const F = M.fieldAt(M.traj(1, 0.5, 0.3), 3, 4, -1); near(F.ex, 3 / 125, 1e-12); near(F.ey, 4 / 125, 1e-12); }
  // uniform motion: field of a boosted charge, radial from the present position
  for (const b of [0.3, 0.6, 0.85]) {
    const tr = M.traj(0, b, 0.3), t = -2, x = 1.2, y = 1.7, F = M.fieldAt(tr, x, y, t), dx = x - b * t, r = Math.hypot(dx, y), mag = (1 - b * b) / (r * r * Math.pow(1 - b * b * (y / r) ** 2, 1.5));
    near(F.ex, (mag * dx) / r, 1e-9); near(F.ey, (mag * y) / r, 1e-9);
  }
  // outside the light sphere of a stop the field still points at the extrapolated position; inside, at the resting charge
  { const b = 0.6, tau = 0.3, tr = M.traj(0, b, tau), t = 4, Fo = M.fieldAt(tr, 3, 4.2, t), Fi = M.fieldAt(tr, 1, 1.5, t);
    near(Fo.ex * 4.2 - Fo.ey * (3 - b * t), 0, 1e-9); near(Fi.ex * 1.5 - Fi.ey * (1 - (b * tau) / 2), 0, 1e-9); near(Math.hypot(Fi.ex, Fi.ey), 1 / ((1 - 0.09) ** 2 + 2.25), 1e-9); }
  // in the shell: radiation part transverse, and proportional to 1/R along a ray
  { const tr = M.traj(1, 0.2, 0.4), dir = [Math.cos(1.1), Math.sin(1.1)], at = (t) => { const R = t - 0.2; return M.fieldAt(tr, R * dir[0] + tr.x(0.2), R * dir[1], t); };
    const A = at(3), B = at(6); near(A.s, 0.2, 1e-6); near(B.s, 0.2, 1e-6);
    const nA = [dir[0], dir[1]]; near((A.rad[0] * nA[0] + A.rad[1] * nA[1]) / Math.hypot(...A.rad), 0, 1e-6);
    near((Math.hypot(...A.rad) * A.R) / (Math.hypot(...B.rad) * B.R), 1, 1e-6); near((Math.hypot(...A.vel) * A.R ** 2) / (Math.hypot(...B.vel) * B.R ** 2), 1, 1e-6); }
  // a field line of a charge at rest is straight
  { const pts = M.fieldLine(M.traj(1, 0.5, 0.3), -1, 0.7, [-7, 7, -4.4, 4.4]), e = pts.at(-1); near(Math.atan2(e[1], e[0]), 0.7, 1e-6); }
  near(M.larmor(2, 0.6), ((2 / 3) * 4) / 0.64 ** 3, 1e-12); near(M.larmor(1.5, 0), 1.5, 1e-12);
  for (const b of [0.1, 0.3, 0.6, 0.9]) { const th = M.beamPeakAngle(b); let best = 0, arg = 0; for (let a = 0.001; a < PI; a += 0.0005) { const g = M.beamPattern(a, b); if (g > best) { best = g; arg = a; } } near(arg, th, 6e-4); }
  near(M.beamPeakAngle(0.3) / DEG, 53.687, 1e-2); near(M.beamPeakAngle(0), PI / 2, 1e-12);
  // dipoles
  { const h = M.dipole(0.5); near(h.Rm, 73.13, 0.02); near(h.Rin, 73.13, 0.02); near(h.D, 1.6409, 2e-4); near(h.hpbw / DEG, 78.08, 0.05); ok(h.lobes === 1, 'half-wave has one lobe'); }
  { const s = M.dipole(0.02); near(s.D, 1.5, 2e-3); near(s.hpbw / DEG, 90, 0.1); near(s.Rin / (20 * PI * PI * 0.02 ** 2), 1, 2e-3); }
  near(M.dipole(1).D, 2.411, 2e-3); near(M.dipole(1).hpbw / DEG, 47.8, 0.2);
  { let best = [0, 0]; for (let l = 1; l <= 1.5; l += 0.01) { const d = M.dipole(l); if (Math.abs(d.thMax - PI / 2) < 2e-3 && d.D > best[1]) best = [l, d.D]; } ok(best[0] > 1.255 && best[0] < 1.285, 'broadside maximum near 1.27 wavelengths'); near(best[1], 3.296, 0.005); }
  near(M.dipoleF(PI / 2, 0.5), 1, 1e-12); near(M.dipoleF(0, 0.5), 0, 1e-12); near(M.dipoleF(1e-4, 1.5), 0, 1e-3);
  near(M.dipoleCurrent(0.25, 0.5), 0, 1e-12); near(M.dipoleCurrent(0, 0.5), 1, 1e-12); near(M.dipoleCurrent(0, 1), 0, 1e-12);
  // arrays
  for (const [N, d, s] of [[8, 0.5, 20], [16, 0.5, -35], [5, 0.8, 0]]) {
    const th0 = s * DEG; near(M.af(th0, N, d, th0), 1, 1e-12);
    for (let th = -PI / 2; th <= PI / 2; th += 0.01) ok(Math.abs(M.af(th, N, d, th0)) <= 1 + 1e-12, 'array factor never exceeds one');
    for (let m = 1; m < N; m++) { const u = Math.sin(th0) + m / (N * d); if (Math.abs(u) < 1) near(M.af(Math.asin(u), N, d, th0), 0, 1e-9); }
  }
  near(M.arrayHpbw(8, 0.5, 0) / DEG, (0.886 / 4) / DEG, 0.15); near(M.arrayHpbw(8, 0.5, 20 * DEG) / DEG, 13.65, 0.02); near(M.arrayHpbw(8, 0.5, 60 * DEG) / DEG, 28.85, 0.05);
  { let mx = 0; for (let th = 0.0325; th < 0.06; th += 1e-5) mx = Math.max(mx, M.af(th, 64, 0.5, 0) ** 2); near(10 * Math.log10(mx), -13.26, 0.03); }
  ok(M.gratingLobes(0.5, 20 * DEG).length === 0, 'no grating lobe at half-wave spacing'); ok(M.gratingLobes(0.74, 20 * DEG).length === 0 && M.gratingLobes(0.75, 20 * DEG).length === 1, 'grating lobe appears just above 0.745 wavelengths');
  { const g = M.gratingLobes(1, 20 * DEG); ok(g.length === 1, 'one grating lobe at one wavelength'); near(g[0] / DEG, -41.146, 1e-2); near(M.af(g[0], 8, 1, 20 * DEG), 1, 1e-9); }
  // the summed field really is strongest along the steering direction
  { const N = 8, d = 0.5, th0 = 25 * DEG, rms = (th) => { let s = 0; for (let k = 0; k < 40; k++) s += M.arrayField(40 * Math.sin(th), 40 * Math.cos(th), (k / 40) * 2 * PI, N, d, th0) ** 2; return Math.sqrt(s / 40); };
    let best = 0, arg = 0; for (let a = -80; a <= 80; a += 0.5) { const q = rms(a * DEG); if (q > best) { best = q; arg = a; } } near(arg, 25, 1.01); near(rms(th0) / rms(th0 + 0.886 / (2 * N * d * Math.cos(th0))), Math.SQRT2, 0.06); }
};
