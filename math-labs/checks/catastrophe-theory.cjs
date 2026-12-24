'use strict';
module.exports = (M, { ok, near }) => {
  const rng = (() => { let s = 7; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); })();
  // 1. the cusp surface: Cardano roots solve the cubic, their number changes exactly at 4a^3 = 27b^2
  for (let i = 0; i < 300; i++) {
    const a = -2 + 5 * rng(), b = -3 + 6 * rng(), r = M.equilibria(a, b);
    r.forEach((x) => near(M.dV(x, a, b), 0, 1e-9)); ok(r.length === (M.disc(a, b) > 0 ? 3 : 1), 'number of equilibria');
  }
  near(M.foldB(3), 2, 1e-12); near(M.disc(2, M.foldB(2)), 0, 1e-9);
  // jumps at the folds, hysteresis: with a = 3 up at b = 2 (from -1 to 2), down at b = -2
  near(M.follow(-1.2, 3, 1.999), M.equilibria(3, 1.999)[0], 1e-9); near(M.follow(-1.01, 3, 2.001), M.equilibria(3, 2.001)[0], 1e-9);
  near(M.V(-1, 3, 2) - M.V(2, 3, 2), M.jumpLoss(3), 1e-12); near(M.jumpLoss(3), 6.75, 1e-12);
  { const s = M.sweepB(2, 3, 6000); near(s.area, 2 * M.jumpLoss(2), 0.01); ok(s.path.find((p, i) => i && p[1] - s.path[i - 1][1] > 0.5)[0] > 1.08, 'the jump waits for the fold'); near(M.sweepB(-0.5, 3, 2000).area, 0, 1e-6); }
  // 2. Zeeman's machine: derivatives of the energy, closed-form cusps, a closed symmetric curve, two rests inside and one outside
  for (let i = 0; i < 40; i++) { const t = -3 + 6 * rng(), x = 2.5 + 2.6 * rng(), y = -1.5 + 3 * rng(), h = 1e-5, [, d, c] = M.zE(t, x, y); if (Math.abs(M.band(t, x, y)[0] - 2) < 1e-3) continue; near(d, (M.zE(t + h, x, y)[0] - M.zE(t - h, x, y)[0]) / (2 * h), 1e-6); near(c, (M.zE(t + h, x, y)[1] - M.zE(t - h, x, y)[1]) / (2 * h), 1e-6); }
  near(3 * M.ZM.cusp1 ** 2 - 7 * M.ZM.cusp1 - 4, 0, 1e-12); near(5 * M.ZM.cusp2 ** 2 - 27 * M.ZM.cusp2 + 12, 0, 1e-12);
  near(M.zE(Math.PI, M.ZM.cusp1, 0)[2], 0, 1e-12); near(M.zE(0, M.ZM.cusp2, 0)[2], 0, 1e-12);
  const C = M.zCurve(); ok(C.length === 360, 'curve found at every peg angle');
  for (let i = 1; i < 180; i++) { if (i % 9) continue; const p = C[i], q = C[360 - i]; near(p[0], q[0], 1e-6); near(p[1], -q[1], 1e-6); const e = M.zE(p[2], p[0], p[1]); near(e[1], 0, 1e-8); near(e[2], 0, 1e-7); }
  near(C[1][0], M.ZM.cusp2, 2e-3); near(C[179][0], M.ZM.cusp1, 2e-3);
  const stable = (x, y) => M.zEq(x, y).filter((r) => r[1]).length;
  ok(stable(3.6, 0) === 2 && stable(3.6, 0.6) === 2 && stable(2.7, 0) === 1 && stable(5, 0) === 1 && stable(3.6, 1.5) === 1, 'two rests inside the diamond, one outside');
  { let t = M.zFollow(1, 3.6, -1.7), jumps = []; for (let i = 1; i <= 680; i++) { const y = -1.7 + i / 200, u = M.zFollow(t, 3.6, y); if (Math.abs(M.wrap(u - t)) > 0.6) jumps.push(y); t = u; } ok(jumps.length === 1 && jumps[0] > 0.5, 'one jump, on the far side'); }
  // 3. the cup: reflection law, nephroid and cardioid, stationary path length, rays in pairs
  for (let i = 0; i < 25; i++) {
    const d = -1.45 + 2.9 * rng(), R = M.ray(Math.PI + d, 0, 0), k = R.K; near((k[0] ** 2 + k[1] ** 2 - 0.25) ** 3, (27 / 64) * k[1] ** 2, 1e-12); near(R.r[0] * R.Q[0] + R.r[1] * R.Q[1], -R.c, 1e-12);
    const S = M.ray(Math.PI + 1.6 * d, 1, 0), X = S.K[0] + 1 / 3, Y = S.K[1]; near(Math.hypot(X, Y), (2 / 3) * (1 + Math.cos(Math.atan2(Y, X))), 1e-9);   // r = 2a(1 + cos t), a = 1/3, from the cusp at (-1/3, 0)
  }
  near(M.ray(Math.PI, 0.5, 0).K[0], -0.4, 1e-12);
  for (const s of [0, 0.4, 1]) for (let i = 0; i < 12; i++) { const X = [-0.8 + 1.2 * rng(), -0.5 + rng()]; if (Math.hypot(...X) > 0.9) continue; for (const q of M.raysThrough(X, s, 0)) { const h = 1e-5; near((M.pathLen(q.d + h, X, s, 0) - M.pathLen(q.d - h, X, s, 0)) / (2 * h), 0, 1e-7); } }
  ok(M.raysThrough([-0.52, 0], 0, 0).length === 3 && M.raysThrough([-0.48, 0], 0, 0).length === 1, 'three rays inside the tip, one outside');
};
