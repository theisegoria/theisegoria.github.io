// Roller coasters: closed circuit, energy balance, forces of straight, valley and crest; loops against the rule of six weights,
// sqrt(5gR) and the Euler spiral; the banked turn, the roll about the heart and the free-fall hill against closed forms.
module.exports = (M, { ok, near }) => {
  const g = 9.81;
  ok(M.plan.gap < 0.02, 'the plan closes'); near(M.plan.turn, 2 * Math.PI, 1e-3);
  { const C = M.circuit({ H: 32, a: 17, b: 11, c: 9 }); ok(C.stall === null, 'the default train completes the circuit'); near(C.vmax, 22.8, 0.15); ok(C.vmax < Math.sqrt(2 * g * 28 + 9), 'never faster than energy allows');
    let prev = 1e9, rises = 0; for (let i = C.iTop + 1; i < M.NQ; i++) { const e = C.z[i] + C.v[i] ** 2 / (2 * g); if (e > prev + 1e-9) rises++; prev = e; } ok(rises === 0, 'the energy line never rises');
    for (const F of C.F.filter((_, i) => i % 37 === 0)) { near(M.dot(F.t, F.u), 0, 1e-9); near(M.dot(F.t, F.b), 0, 1e-9); near(M.dot(F.u, F.u), 1, 1e-9); }
    ok(C.maxLat < 0.75, `banking keeps the side push small (${C.maxLat.toFixed(2)})`); let jump = 0; for (let i = C.iTop + 5; i < M.NQ - 3; i++) jump = Math.max(jump, Math.abs(C.nor[i + 1] - C.nor[i]) / C.ds[i]); ok(jump < 0.45, `no jump in the force (${jump.toFixed(2)} per meter)`); ok(C.min < 0 && C.max < 4, 'floats somewhere, stays under four weights'); }
  ok(M.circuit({ H: 30, a: 30, b: 8, c: 7 }).stall !== null, 'a hill as high as the first crest stops the train'); ok(M.circuit({ H: 30, a: 20, b: 8, c: 7 }).stall === null, 'a lower one does not');
  // loops
  for (const [D, v] of [[20, 24], [14, 20], [28, 30]]) { const c = M.loop(0, D, v), t = M.loop(1, D, v); near(c.top.z, D, 0.01 * D); near(t.top.z, D, 0.01 * D); near(c.pts[400].z, 0, 0.01); near(t.pts[400].z, 0, 0.01); near(1 + c.jump - (v * v - 2 * g * D) / (g * D / 2) + 1, 6, 1e-9); near(c.fMax - c.fTop, 6, 0.05); ok(t.fMax < 0.75 * c.fMax && t.fTop > c.fTop, 'the teardrop is gentler below and firmer on top'); let j = 0; for (let i = 1; i <= 400; i++) j = Math.max(j, Math.abs(t.pts[i].f - t.pts[i - 1].f)); ok(j < 0.2, 'the push of the teardrop has no jump'); }
  near(M.vHold(0, 20), Math.sqrt(5 * g * 10), 1e-9); near(M.loop(0, 20, M.vHold(0, 20)).fTop, 0, 0.01); near(M.loop(1, 20, M.vHold(1, 20)).fTop, 0, 0.02); ok(M.loop(0, 20, 19).fell, 'below sqrt(2 g D) the train does not reach the top');
  near(M.EUL.z / M.EUL.x > 1 ? M.halfLen(20) / (2 * Math.PI) : 0, 6.3, 0.02);
  // turn
  { const t = M.turnF(18, 0); near(M.turnF(18, t.best).side, 0, 1e-12); near(M.turnF(18, t.best).seat, t.total, 1e-12); near(t.best, 56.33, 0.01); const q = M.turnF(18, 45); near(q.seat ** 2 + q.side ** 2, t.total ** 2, 1e-12); }
  // roll about the heart: always one weight; about an axis r below: extra r w^2 / g in the middle; ends at rest after one full turn
  for (const u of [0, 0.2, 0.37, 0.5, 0.8]) { const r = M.rollF(18, 0, u); near(Math.hypot(r.seat, r.side), 1, 1e-12); } { const r = M.rollF(18, 1, 0.5); near(r.seat, -1 - r.w ** 2 / g, 1e-12); near(r.w * 180 / Math.PI, 289, 1); }
  near(M.rollAng(1), 2 * Math.PI, 1e-12); for (const u of [0.1, 0.4, 0.7]) { const h = 1e-5; near((M.rollAng(u + h) - M.rollAng(u - h)) / (2 * h), M.rollW(u), 1e-6); near((M.rollW(u + h) - M.rollW(u - h)) / (2 * h), M.rollA(u), 1e-5); }
  // hill: free fall at the design speed over 48 m, 1 - (v/vd)^2 at the top, smooth joints, level at the ends
  for (const x of [-23, -10, 0, 7, 22]) near(M.hillF(16, x).seat, 0, 2e-3); near(M.hillF(20, 0).seat, 1 - (20 / 16) ** 2, 1e-3); near(M.hillF(10, 0).seat, 1 - (10 / 16) ** 2, 1e-3); near(M.hillZ(24 - 1e-6), M.hillZ(24 + 1e-6), 1e-4); near((M.hillZ(24.01) - M.hillZ(24)) / 0.01, (M.hillZ(24) - M.hillZ(23.99)) / 0.01, 2e-3); near((M.hillZ(60) - M.hillZ(59.9)) / 0.1, 0, 5e-3);
};
