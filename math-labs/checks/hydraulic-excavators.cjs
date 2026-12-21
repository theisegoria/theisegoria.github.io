// Hydraulic excavators: forward and inverse kinematics agree; the four-bar joint keeps its link lengths; each cylinder
// length depends on its own joint only, and lengths are monotone over the strokes with sensible closed/open ratios;
// virtual work: the cylinder force equals the joint torque from summed moments of the weights about the pin, divided by
// the lever arm, and the lever arm equals the perpendicular distance from the pin to the cylinder line; potential energy
// is linear in payload; digging force at relief scales with pressure; the hydraulic power balance closes exactly;
// worked examples are reproduced.
module.exports = (M, { ok, near }) => {
  const D = Math.PI / 180, G = M.G, g = M.GEO;
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], len = (a) => Math.hypot(a[0], a[1]), cross = (a, b) => a[0] * b[1] - a[1] * b[0];
  // IK then FK returns the target, and the bucket line has the requested angle
  for (const [x, z, ph] of [[7, 0.3, -90], [5.5, -2, -120], [8, 2.5, -60], [6, 4, -40]]) {
    const q = M.ik(x, z, ph * D); ok(q !== null, 'reachable target'); const P = M.fk(...q);
    near(P.tip[0], x, 1e-9); near(P.tip[1], z, 1e-9); near(Math.atan2(P.tip[1] - P.W[1], P.tip[0] - P.W[0]), ph * D, 1e-9);
    near(len(sub(P.B1, P.B0)), g.L1, 1e-12); near(len(sub(P.W, P.B1)), g.L2, 1e-12);
    near(len(sub(P.J, P.A)), g.side, 1e-9); near(len(sub(P.J, P.Bk)), g.hlink, 1e-9);
  }
  ok(M.ik(20, 0, -90 * D) === null, 'out of reach');
  // each cylinder depends on its own joint only
  { const a = M.cylLengths(0.3, -1.4, -1.0), b = M.cylLengths(0.5, -1.4, -1.0), c = M.cylLengths(0.3, -1.2, -1.0), d = M.cylLengths(0.3, -1.4, -0.6);
    near(a.arm, b.arm, 1e-12); near(a.bucket, b.bucket, 1e-12); near(a.boom, c.boom, 1e-12); near(a.bucket, c.bucket, 1e-12); near(a.boom, d.boom, 1e-12); near(a.arm, d.arm, 1e-12); }
  // monotone over the strokes, and closed length long enough to hold the stroke
  for (const [i, k, lim] of [[0, 'boom', g.q1], [1, 'arm', g.q2], [2, 'bucket', g.q3]]) {
    let prev = null, sgn = 0, mono = true; for (let a = lim[0]; a <= lim[1]; a += 1) { const q = [10 * D, -90 * D, -70 * D]; q[i] = a * D; const Lk = M.cylLengths(...q)[k]; if (prev !== null) { const s = Math.sign(Lk - prev); if (sgn === 0) sgn = s; else if (s !== 0 && s !== sgn) mono = false; } prev = Lk; }
    ok(mono, `${k} cylinder length is monotone over its stroke`);
    const [lo, hi] = M.STROKE[k]; ok(hi / lo > 1.25 && hi / lo < 1.75, `${k} cylinder open/closed ratio is buildable`);
  }
  // virtual work against direct moments: boom torque about B0 from all weights, divided by the boom cylinder's
  // perpendicular distance from B0
  { const q = M.ik(7, 0.3, -90 * D), pay = 1500, P = M.fk(...q), S = M.statics(q, pay);
    const W = [[g.m.boom, P.cg.boom], [g.m.arm, P.cg.arm], [g.m.bucket + pay, P.cg.bucket]];
    const tauBoom = W.reduce((a, [m, c]) => a + m * G * (c[0] - P.B0[0]), 0);
    const u = sub(P.bRod, P.C0), lever = cross(sub(P.bRod, P.B0), u) / len(u);
    near(S.boom.dL, Math.abs(lever), 1e-6); near(S.boom.dV, tauBoom, 1e-3); near(S.boom.F, tauBoom / Math.abs(lever), 1e-2);
    const tauArm = W.slice(1).reduce((a, [m, c]) => a + m * G * (c[0] - P.B1[0]), 0); near(S.arm.dV, tauArm, 1e-3);
    const tauBkt = (g.m.bucket + pay) * G * (P.cg.bucket[0] - P.W[0]); near(S.bucket.dV, tauBkt, 1e-3);
    // payload enters linearly
    const S0 = M.statics(q, 0), S2 = M.statics(q, 3000); near(S2.boom.F - S.boom.F, S.boom.F - S0.boom.F, 1e-3);
    // worked example
    near(q[0] / D, 23.28, 0.01); near(q[1] / D, -82.11, 0.01); near(q[2] / D, -31.17, 0.01);
    near(S.boom.F / 1000, 388.2, 0.1); near(S.boom.p / 1e6, 17.16, 0.01); near(S.arm.F / 1000, -66.2, 0.1); near(S.arm.p / 1e6, 9.16, 0.01); ok(S.arm.side === 'rod' && S.boom.side === 'cap', 'boom pushes, arm pulls');
    near(S.bucket.F / 1000, -12.6, 0.1); near(S0.boom.p / 1e6, 10.14, 0.01); near(S.boom.p, S.boom.F / M.area('boom').cap, 1e-6); }
  // areas
  near(M.area('boom').cap, 2 * Math.PI * 0.06 * 0.06, 1e-12); near(M.area('arm').ann, Math.PI * (0.0675 ** 2 - 0.0475 ** 2), 1e-12);
  // digging forces: linear in pressure; worked examples; ISO lever arm equals the perpendicular distance
  near(M.bucketForce(-60 * D, 30e6) / M.bucketForce(-60 * D, 15e6), 2, 1e-12);
  near(M.bucketForce(-60 * D, 34.3e6) / 1000, 78.3, 0.05);
  { let best = [0, 0]; for (let c = g.q3[0]; c <= g.q3[1]; c += 0.5) { const F = M.bucketForce(c * D, 34.3e6); if (F > best[1]) best = [c, F]; } near(best[1] / 1000, 118.6, 0.05); }
  { let best = [0, 0]; for (let b = g.q2[0]; b <= g.q2[1]; b += 0.5) { const F = M.armForce(b * D, -60 * D, 34.3e6); if (F > best[1]) best = [b, F]; } near(best[1] / 1000, 100.3, 0.05); near(best[0], -48, 0.6); }
  { const P = M.fk(0, -70 * D, -50 * D), u = sub(P.aRod, P.aBase), lever = Math.abs(cross(sub(P.aRod, P.B1), u) / len(u)); near(M.armForce(-70 * D, -50 * D, 1e7), (1e7 * M.area('arm').cap * lever) / len(sub(P.tip, P.B1)), 1e-3); }
  { const R = M.reachCurl(6.5, -2, -60 * D); ok(!R.clamped, 'default digging pose reachable'); near(M.armForce(R.q[1], -60 * D, 34.3e6) / 1000, 98.1, 0.05); const E = M.envelope(-60 * D); ok(E.length === 164, 'envelope closes four edges'); }
  // hydraulics: power balance and worked example
  for (const [F, Q] of [[150, 120], [50, 200], [300, 40]]) {
    const A = M.circuit(F, Q, false), B = M.circuit(F, Q, true);
    near(A.Pin, A.Puse + A.thr + A.rel, 1e-6); near(B.Pin, B.Puse + B.thr, 1e-6); ok(B.eff > A.eff, 'load sensing wastes less'); near(A.v * A.A, Q / 60000, 1e-12); near(A.pL * 1e6 * A.A, F * 1000, 1e-6);
  }
  { const A = M.circuit(150, 120, false), B = M.circuit(150, 120, true); near(A.pL, 13.263, 1e-3); near(A.v, 0.1768, 1e-4); near(A.Pin / 1000, 148.63, 0.01); near(A.thr / 1000, 42.07, 0.01); near(A.rel / 1000, 80.03, 0.01); near(A.eff, 0.1785, 1e-4); near(B.Pin / 1000, 30.53, 0.01); near(B.eff, 0.869, 1e-3); }
  ok(M.circuit(400, 120, false).stall && M.circuit(400, 120, false).Puse === 0, 'overload stalls at the relief pressure');
};
