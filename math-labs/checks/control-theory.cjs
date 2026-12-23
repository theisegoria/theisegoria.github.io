// Checks for the control theory models (topics/control-theory.js): Lyapunov Gramians and the rank tests,
// the Riccati solver against the closed-form LQR of the double integrator, and the cart-pole physics and its LQR.
module.exports = (M, { ok, near }) => {
  const A = [[-1, 0.8], [0, -2]];
  // Lyapunov solutions satisfy A W + W A' + B B' = 0
  { const G = M.ssModel(30, 60), W = G.Wc, B = G.B;
    const R = [[0, 0], [0, 0]].map((r, i) => r.map((_, j) => A[i][0] * W[0][j] + A[i][1] * W[1][j] + W[i][0] * A[j][0] + W[i][1] * A[j][1] + B[i] * B[j]));
    R.flat().forEach((x) => near(x, 0, 1e-12)); ok(G.ec.l[0] > 0 && G.eo.l[0] > 0, 'generic B, C: controllable and observable'); }
  // B along an eigenvector (e1 for -1, or (-0.8, 1) for -2) loses controllability: det[B AB] = 0, Wc singular
  for (const beta of [0, 180 - Math.atan2(1, 0.8) * 180 / Math.PI]) { const G = M.ssModel(beta, 60); near(G.detC, 0, 1e-12); near(G.ec.l[0], 0, 1e-12); }
  // C perpendicular to an eigenvector loses observability
  for (const gamma of [90, Math.atan2(0.8, 1) * 180 / Math.PI]) { const G = M.ssModel(30, gamma); near(G.detO, 0, 1e-12); near(G.eo.l[0], 0, 1e-12); }
  // the Riccati flow converges to the closed form for the double integrator
  for (const [q, qv] of [[1, 0], [4, 1], [0.1, 0], [25, 2]]) {
    const C = M.care([[0, 1], [0, 0]], [0, 1], [[q, 0], [0, qv]], 1), F = M.lqr2(q, qv);
    C.P.flat().forEach((x, i) => near(x, F.P.flat()[i], 1e-7)); C.K.forEach((x, i) => near(x, F.K[i], 1e-7));
  }
  // with no velocity weight the optimal damping is 1/sqrt(2) and the natural frequency q^(1/4)
  for (const q of [0.1, 1, 10, 100]) { const F = M.lqr2(q, 0); near(F.zeta, Math.SQRT1_2, 1e-12); near(F.wn, Math.pow(q, 0.25), 1e-12); }
  // the simulated cost equals x0' P x0
  { const F = M.lqr2(2, 0.5), s = M.simLQR(F.K, 1.2, -0.4, 2, 0.5, 30, 0.002), J = F.P[0][0] * 1.44 + 2 * F.P[0][1] * 1.2 * -0.4 + F.P[1][1] * 0.16; near(s.J, J, 1e-4 * J); }
  // cart-pole: the upright linearization has open-loop poles 0, 0 and +-sqrt((M+m)g/(M l))
  { const { M: Mc, m, l, g } = M.CP, a = Math.sqrt((Mc + m) * g / (Mc * l)), ev = M.eigs(M.cpLin().A).map((z) => z[0]).sort((x, y) => x - y);
    near(ev[0], -a, 1e-8); near(ev[3], a, 1e-8); near(ev[1], 0, 1e-6); near(ev[2], 0, 1e-6); }
  // the LQR gain stabilizes the linearization and satisfies the Riccati equation
  for (const lr of [-2, -1, 0, 1]) {
    const { A: Ac, B } = M.cpLin(), G = M.cpGain(lr), Acl = Ac.map((r, i) => r.map((x, j) => x - B[i] * G.K[j]));
    ok(M.eigs(Acl).every((z) => z[0] < -1e-3), `closed loop stable, log R = ${lr}`);
    const P = G.P, Rr = Math.pow(10, lr), PB = P.map((r) => r.reduce((s, x, k) => s + x * B[k], 0));
    const Q = [[1, 0, 0, 0], [0, 0, 0, 0], [0, 0, 10, 0], [0, 0, 0, 0]];
    let res = 0; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = Q[i][j] - PB[i] * PB[j] / Rr; for (let k = 0; k < 4; k++) s += Ac[k][i] * P[k][j] + P[i][k] * Ac[k][j]; res = Math.max(res, Math.abs(s)); }
    ok(res < 1e-6 * Math.max(1, ...P.flat().map(Math.abs)), `Riccati residual, log R = ${lr}`);
  }
  // with no control the pole falls; with LQR it is balanced again within 8 s from 12 degrees
  ok(M.simCart(5, -1, false).fell, 'uncontrolled pendulum falls');
  for (const lr of [-2, -1, 0]) { const s = M.simCart(12, lr, true); ok(!s.fell && Math.abs(s.out.at(-1)[2]) < 0.2 * Math.PI / 180, `balanced, log R = ${lr}`); }
  // the free cart-pole conserves energy (frictionless, point mass on a massless rod)
  { const { M: Mc, m, l, g } = M.CP, E = (s) => 0.5 * (Mc + m) * s[1] ** 2 + m * l * s[1] * s[3] * Math.cos(s[2]) + 0.5 * m * l * l * s[3] ** 2 + m * g * l * Math.cos(s[2]);
    const Pm = (s) => (Mc + m) * s[1] + m * l * s[3] * Math.cos(s[2]);
    let s = [0, 0.3, 0.4, -0.5]; const E0 = E(s), P0 = Pm(s), h = 0.001;
    for (let i = 0; i < 2000; i++) { const ad = (a, b, c) => a.map((x, j) => x + c * b[j]), k1 = M.cpDeriv(s, 0), k2 = M.cpDeriv(ad(s, k1, h / 2), 0), k3 = M.cpDeriv(ad(s, k2, h / 2), 0), k4 = M.cpDeriv(ad(s, k3, h), 0); s = s.map((x, j) => x + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j])); }
    near(E(s), E0, 1e-9);
    // with no force the total horizontal momentum is conserved too
    near(Pm(s), P0, 1e-9);
  }
  // the rig's pinion rolls on the rack without slipping, and no tooth ever cuts into another
  { const { RIG, GEAR: G } = M, z = RIG.teeth, yM = RIG.yRack - RIG.r;
    near(M.pinionAngle(0.7) - M.pinionAngle(0), 0.7 / RIG.r, 1e-12); near(RIG.pitch * z, 2 * Math.PI * RIG.r, 1e-12);
    const area = (P) => P.reduce((s, a, i) => { const b = P[(i + 1) % P.length]; return s + a[0] * b[1] - a[1] * b[0]; }, 0);
    const depth = (P, q) => { const sg = Math.sign(area(P)); let m = Infinity; P.forEach((a, i) => { const b = P[(i + 1) % P.length], ex = b[0] - a[0], ey = b[1] - a[1]; m = Math.min(m, sg * ((q[1] - a[1]) * ex - (q[0] - a[0]) * ey) / Math.hypot(ex, ey)); }); return -m; };
    const dense = (P) => P.flatMap((a, i) => { const b = P[(i + 1) % P.length]; return [0, 1, 2, 3, 4, 5, 6, 7].map((k) => [a[0] + (b[0] - a[0]) * k / 8, a[1] + (b[1] - a[1]) * k / 8]); });
    let gap = Infinity;
    for (let s = 0; s < 40; s++) {
      const x = RIG.pitch * s / 40, ph = M.pinionAngle(x);
      const rack = [-2, -1, 0, 1, 2, 3].map((k) => [[-G.hb, G.yRoot], [G.hb, G.yRoot], [G.ht, G.yTip], [-G.ht, G.yTip]].map(([a, b]) => [a + k * RIG.pitch, b]));
      for (let i = 0; i < z; i++) { const a = 2 * Math.PI * i / z + ph, T = [[a - G.wr, G.rr], [a - G.wa, G.ra], [a + G.wa, G.ra], [a + G.wr, G.rr]].map(([t, r]) => [x + r * Math.cos(t), yM + r * Math.sin(t)]); for (const Rk of rack) { dense(T).forEach((q) => { gap = Math.min(gap, depth(Rk, q)); }); dense(Rk).forEach((q) => { gap = Math.min(gap, depth(T, q)); }); } }
    }
    ok(gap > 0 && gap < 0.0006, `gear teeth clear by ${(gap * 1000).toFixed(3)} mm`); }
  // the cost bowl is cut at a level set, and the closed loop only ever runs downhill in it
  for (const [q, qv, x0, v0] of [[1, 0, 1.5, 0], [100, 4, -2, 2], [0.1, 4, 2, 2]]) {
    const F = M.lqr2(q, qv), V0 = F.P[0][0] * x0 * x0 + 2 * F.P[0][1] * x0 * v0 + F.P[1][1] * v0 * v0, B = M.bowl(F.P, V0);
    for (let k = 0; k < 12; k++) near(B.V(...B.polar(1, k * Math.PI / 6)) / B.rim, 1, 1e-9);
    ok(B.rim > V0, 'the start is inside the bowl');
    const s = M.simLQR(F.K, x0, v0, q, qv, 6), Vs = s.out.map((r) => B.V(r[1], r[2])); ok(Vs.every((x, i) => !i || x <= Vs[i - 1] + 1e-12), `cost-to-go decreases, q = ${q}`);
  }
};
