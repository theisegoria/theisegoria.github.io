'use strict';
module.exports = (M, { ok, near }) => {
  const m = M.EM.m, day = M.EM.day;
  // 1. Lagrange points: published Earth-Moon positions and Jacobi constants; the force vanishes at all five; L4 is an equilateral triangle
  const P = M.lagrange(m); near(P[0][0], 0.836915, 2e-6); near(P[1][0], 1.155682, 2e-6); near(P[2][0], -1.005063, 2e-6);
  for (const mu of [m, 0.1, 0.4]) M.lagrange(mu).forEach((p) => { const a = M.acc([p[0], p[1], 0, 0, 0, 0], mu); near(a[3], 0, 1e-9); near(a[4], 0, 1e-9); });
  near(Math.hypot(P[3][0] + m, P[3][1]), 1, 1e-12); near(Math.hypot(P[3][0] - 1 + m, P[3][1]), 1, 1e-12);
  { const C = M.jacobiL(0.1); ok(C[0] > C[1] && C[1] > C[2] && C[2] > C[3], 'the passes open in the order L1, L2, L3'); near(C[3], 3 - 0.09, 1e-12); }
  { const h = 1e-5, x = 0.4, y = 0.3, a = M.acc([x, y, 0, 0, 0, 0], 0.1); near(a[3], -(M.U(x + h, y, 0.1) - M.U(x - h, y, 0.1)) / (2 * h), 1e-8); near(a[4], -(M.U(x, y + h, 0.1) - M.U(x, y - h, 0.1)) / (2 * h), 1e-8); }
  // 2. the Jacobi constant is conserved and the path never climbs above the water level
  { const v = Math.sqrt(2 * M.omega(-0.6, -0.4, 0.1) - 3.3), p = M.path([-0.6, -0.4, 0, v * Math.cos(0.26), v * Math.sin(0.26), 0], 0.1, 15); near(M.jacobi(p.end, 0.1), 3.3, 1e-6); ok(p.pts.every((q) => M.U(q[1], q[2], 0.1) < -1.65 + 1e-7), 'the craft stays in the water'); }
  { const z = M.path([1, 0, 0, 0, 0, 0], 0, 2 * Math.PI, { tol: 1e-12 }).end; near(z[0], 1, 1e-9); near(z[1], 0, 1e-9); }   // a circular orbit stands still in the turning frame
  // 3. Trojans: critical mass ratio, characteristic equation, Jupiter's 147-year libration, the tadpole limit
  near(27 * M.routh * (1 - M.routh), 1, 1e-12); near(M.routh, 0.0385209, 1e-7); ok(M.l4modes(M.routh * 0.999).grow === 0 && M.l4modes(M.routh * 1.01).grow > 0, 'stability changes at the critical ratio');
  { const q = M.l4modes(9.5388e-4); near(11.862 / q.slow, 147.4, 0.3); near(q.slow ** 2 + q.fast ** 2, 1, 1e-12); near((q.slow * q.fast) ** 2, 6.75 * 9.5388e-4 * (1 - 9.5388e-4), 1e-12); }
  near(M.ringH(M.tadpoleEdge), M.ringH(Math.PI), 1e-12); near((M.tadpoleEdge * 180) / Math.PI, 23.906, 1e-3);
  { const h = 1e-5; near((M.ringH(Math.PI / 3 + h) - M.ringH(Math.PI / 3 - h)) / (2 * h), 0, 1e-9); }
  const swing = (deg, cor, mu, orbits) => { let s = [-mu + Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180), 0, 0], hi = 0, r = 0; for (let i = 0; i < orbits * 314; i++) { s = M.rk4(s, mu, 0.02, cor); let a = (Math.atan2(s[1], s[0] + mu) * 180) / Math.PI; if (a < 0) a += 360; hi = Math.max(hi, a); r = Math.max(r, Math.abs(Math.hypot(s[0] + mu, s[1]) - 1)); } return [hi, r]; };
  ok(swing(27, 1, 1e-5, 260)[0] < 179 && swing(20, 1, 1e-5, 260)[0] > 200, 'tadpole on one side of the limit, horseshoe on the other'); ok(swing(50, 1, 9.54e-4, 30)[1] < 0.05 && swing(50, 0, 9.54e-4, 1.5)[1] > 0.15, 'without the Coriolis force the asteroid slides off');
  // 4. the door and the halo family: energy at the door, orbits that close, the 6.5-day member
  near(M.door(0), 0, 1e-12); ok(M.door(0.02) > M.door(0.01) && M.door(0.01) > 0, 'the door widens with energy');
  { const s = M.doorState(0.012, 0.4, -20); near(M.jacobi(s, m), M.C1 - 0.012, 1e-12); const w = M.door(0.012); near(2 * M.omega(M.EML[0][0], w, m), M.C1 - 0.012, 1e-10); }
  for (const k of [0, 8, 16, 24, 31]) { const h = M.halo(k, 240), a = h.pts[0], b = h.pts[240]; for (let i = 1; i < 7; i++) near(b[i], a[i], 3e-6); near(M.jacobi(h.pts[100].slice(1), m), h.C, 1e-9); }
  { const h = M.halo(31); near(h.P * day, (29.5306 * 2) / 9, 0.05); ok(h.rp * M.EM.LD > 3000 && h.rp * M.EM.LD < 3600 && h.ra * M.EM.LD > 69000 && h.ra * M.EM.LD < 73000, 'size of the 6.5-day orbit'); }
};
