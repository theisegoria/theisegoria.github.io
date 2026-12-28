'use strict';
module.exports = (M, { ok, near }) => {
  const PI = Math.PI, rad = (d) => (d * PI) / 180, len = (a) => Math.hypot(...a), sub = (a, b) => a.map((x, i) => x - b[i]);
  const home = [0.1, -0.5, 0.86].map((x, _, a) => (x * M.RE) / Math.hypot(...a)), AE = [[20, 64], [118, 30], [236, 26], [318, 40], [70, 14], [172, 46], [280, 58], [350, 16]], S = AE.map(([a, e]) => M.satAt(home, a, e));
  // satellites stand on the orbit sphere at the asked direction
  S.forEach((s, i) => { near(len(s), M.RS, 1e-7); near(M.elev(home, s), AE[i][1], 1e-7); });
  // Newton's method finds place and clock to a millimeter, from the center of the Earth, for 4 to 8 satellites and any clock error
  for (const n of [4, 5, 6, 8]) for (const dt of [-200, 0, 80, 5000]) { const q = M.solve(S.slice(0, n), M.ranges(home, S.slice(0, n), dt)); ok(q && len(sub(q.x, home)) < 1e-6, 'place to a millimeter'); near(q.dt, dt, 1e-6); ok(q.k <= 7, 'few steps'); }
  // the wrong clock: no common point for four, always one for three; the mismatch vanishes only at the right correction
  { const r = M.ranges(home, S.slice(0, 4), 80), miss = (b, k) => M.place(S.slice(0, k), r.slice(0, k).map((x) => x - M.C * b), home).miss; near(miss(80, 4), 0, 1e-7); for (const b of [-200, 0, 60, 100, 200]) ok(miss(b, 4) > 0.5, `mismatch at ${b}`); for (const b of [-200, 0, 200]) near(miss(b, 3), 0, 1e-6); near(M.C * 80, 23.98, 0.005); }
  near(M.C * 1000, 299.8, 0.05); near((M.RS - M.RE) / M.C / 1000, 67.34, 0.005);
  // the one-dimensional example
  near((20324 + 29724 - 50000) / 2, 24, 1e-12); near(24 / M.C, 80.06, 0.01);
  // dilution of precision: the reference sky, turning the sky, one more satellite, brute-force scatter
  const ref = [[0, 90], [0, 0], [120, 0], [240, 0]].map(([a, e]) => M.aim(a, e)), d = M.dop(ref); near(d.p, Math.sqrt(8 / 3), 1e-12); near(d.Q[0][0], 2 / 3, 1e-12); near(d.Q[2][2], 4 / 3, 1e-12);
  const sky = [[12, 63], [176, 36], [262, 74], [96, 44], [140, 21]], P = (t, k = 5) => M.dop(sky.slice(0, k).map(([a, e]) => M.aim(a + t, e))); for (const t of [17, 90, 211]) { near(P(t).p, P(0).p, 1e-10); near(P(t).v, P(0).v, 1e-10); } ok(P(0, 5).p <= P(0, 4).p + 1e-12, 'one more satellite never hurts');
  ok(M.dop(ref.slice(0, 3)) === null, 'three are too few');
  { let seed = 5; const u = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) + 0.5) / 4294967296, g = () => Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * PI * u()), U = sky.map(([a, e]) => M.aim(a, e)), G = U.map((q) => [-q[0], -q[1], -q[2], 1]); let s = 0, z = 0; const N = 40000; for (let i = 0; i < N; i++) { const x = M.lsq(G, U.map(() => 3 * g())); s += x[0] ** 2 + x[1] ** 2 + x[2] ** 2; z += x[2] ** 2; } near(Math.sqrt(s / N) / (3 * P(0).p), 1, 0.02); near(Math.sqrt(z / N) / (3 * P(0).v), 1, 0.02); }
  for (const e of M.eig([[4, 1, 0.5], [1, 3, -0.7], [0.5, -0.7, 2]])) near(4 * e.v[0] + e.v[1] + 0.5 * e.v[2], e.l * e.v[0], 1e-9);
  // walls: the skyline against a march along the ray
  for (const k of [1, 2]) for (let a = 3; a < 360; a += 17) for (const e of [15, 40, 60, 75]) { const q = M.aim(a, e); let hit = false; for (let t = 0.02; t < 80; t += 0.02) { const x = q[0] * t, y = q[1] * t, z = M.EYE + q[2] * t; if (M.BOX[k].some(([x0, x1, y0, y1, h]) => x > x0 && x < x1 && y > y0 && y < y1 && z < h)) { hit = true; break; } } const s = M.skyline(k, a); if (Math.abs(s - e) > 0.3) ok(hit === e < s, `wall at ${a}, ${e}`); }
  near(M.skyline(0, 90), 0, 1e-12);
  // clocks: the source's numbers
  near(M.perDay(M.rate(M.RS).net), 38.57, 0.005); near(M.perDay(M.rate(M.RS).height), 45.79, 0.005); near(M.perDay(M.rate(M.RS).speed), -7.21, 0.005); near(M.rate(26561.75).net * 1e10, 4.4647, 5e-4);
  near(M.drift(M.RS, 24), 11.56, 0.005); near(M.cancel, 9545, 1); near(M.rate(M.cancel).net, 0, 1e-24); near(M.speed(M.RS), 3.874, 5e-4); near(M.period(M.RS), 11 + 58 / 60, 0.01); near(M.wobble(M.RS, 0.01), 22.9, 0.05);
  // the speed part is v^2 / 2c^2; the height part is the difference of potentials
  near(M.rate(20000).speed, -(M.speed(20000) ** 2) / (2 * M.CK ** 2), 1e-24); near(M.rate(20000).height + M.GM / (20000 * M.CK ** 2), M.PHI0, 1e-24); near(M.rate(1e12).net, M.PHI0, 1e-15);
  // on a mountain: g h / c^2 for one kilometer, in ns a day
  near((9.81 * 1000) / 299792458 ** 2 * 86400 * 1e9, 9.4, 0.05);
};
