// Circuits: nodal analysis (Kirchhoff's current law at every node, Kirchhoff's voltage law round loops, power balance,
// linearity, the bridge balance condition, series and parallel limits, the worked example, a symmetric G); transients
// (63.2% at tau, the initial tangent, heat in R equals the stored energy, explicit Euler converges at first order);
// RLC (f0, Q, phi = 0 and V_L = V_C = Q V at resonance, the half-power width f0/Q exactly, phasors close).
module.exports = (M, { ok, near }) => {
  const PI = Math.PI, TAU = 2 * PI;
  // the bridge
  for (const Rs of [[100, 220, 330, 470, 150], [47, 1000, 10, 820, 33], [500, 500, 500, 500, 500]]) {
    const V = 9, S = M.bridge(V, ...Rs), I = S.I;
    near(S.Is - I[0] - I[1], 0, 1e-15); near(I[0] - I[2] - I[4], 0, 1e-15); near(I[1] + I[4] - I[3], 0, 1e-15); near(I[2] + I[3] - S.Is, 0, 1e-15);   // KCL at A, B, C, ground
    near(I[0] * Rs[0] + I[4] * Rs[4] - I[1] * Rs[1], 0, 1e-12); near(I[2] * Rs[2] - I[4] * Rs[4] - I[3] * Rs[3], 0, 1e-12); near(I[0] * Rs[0] + I[2] * Rs[2], V, 1e-12);   // KVL round three loops
    near(S.Ps, S.P, 1e-12);
    near(S.G[0][1], S.G[1][0], 1e-18);
    const S2 = M.bridge(2 * V, ...Rs); S2.I.forEach((x, k) => near(x, 2 * I[k], 1e-14));
  }
  { const S = M.bridge(9, 100, 220, 330, 470, 150); near(S.v[2], 6.7487, 1e-4); near(S.v[3], 6.4394, 1e-4); near(S.I[4] * 1000, 2.0620, 1e-4); near(S.Is * 1000, 34.152, 1e-3); near(S.Req, 263.53, 0.01); near(S.balance, 726, 1e-12); }
  { const S = M.bridge(5, 100, 220, 330, 726, 150); near(S.I[4], 0, 1e-15); near(S.Req, (430 * 946) / (430 + 946), 1e-9); }    // balanced: R5 carries nothing
  { const S = M.bridge(1, 100, 200, 300, 400, 1e12); near(S.Req, (400 * 600) / 1000, 1e-6); const T = M.bridge(1, 100, 200, 300, 400, 1e-4); near(T.Req, (100 * 200) / 300 + (300 * 400) / 700, 1e-3); }
  { const N = M.nodal(4, [[0, 1, 10], [1, 2, 20], [2, 3, 30]], { 0: 6, 3: 0 }); near(N.v[1], 5, 1e-12); near(N.v[2], 3, 1e-12); N.I.forEach((x) => near(x, 0.1, 1e-14)); }   // a divider chain
  // transients
  { const X = M.transient(0, 1000, 100e-6, 0, 9); near(X.tau, 0.1, 1e-15); near(X.vC(X.tau), 9 * (1 - Math.exp(-1)), 1e-12); near(X.vC(X.tau) / 9, 0.6321, 1e-4); near(X.vC(5 * X.tau) / 9, 0.99326, 1e-5); near(X.E, 4.05e-3, 1e-12);
    const h = 1e-7; near((X.vC(h) - X.vC(0)) / h * X.tau, 9, 1e-4);                                   // the initial tangent reaches V at t = tau
    let q = 0; const dt = X.tau / 4000; for (let t = dt / 2; t < 30 * X.tau; t += dt) q += X.i(t) ** 2 * 1000 * dt; near(q, X.E, 1e-8);   // heat in R = stored energy
    near(X.vR(0.03) + X.vC(0.03), 9, 1e-12); }
  { const X = M.transient(1, 2000, 50e-6, 0, 6); near(X.vC(X.tau * Math.LN2), 3, 1e-12); near(X.vC(0), 6, 1e-15); near(X.i(0), -3e-3, 1e-15); }
  { const X = M.transient(2, 1000, 0, 0.2, 9); near(X.tau, 2e-4, 1e-15); near(X.i(1e9), 9e-3, 1e-15); near(X.vL(0), 9, 1e-15); near(X.vL(X.tau) + 1000 * X.i(X.tau), 9, 1e-12); near(X.E, 0.5 * 0.2 * 81e-6, 1e-15); }
  { const e = (h) => Math.abs(M.eulerRC(1, 1, h, 1).at(-1)[1] - (1 - Math.exp(-1))); const r = e(0.01) / e(0.005); near(r, 2, 0.02); ok(e(0.5) > e(0.1), 'larger steps, larger error'); }
  // RLC
  { const R = 20, Lh = 0.05, C = 2e-6, f0 = 1 / (TAU * Math.sqrt(Lh * C)), Z = M.rlc(R, Lh, C, f0); near(f0, 503.2921, 1e-4); near(Z.Q, 7.90569, 1e-5); near(Z.phi, 0, 1e-12); near(Z.Z, R, 1e-9); near(Z.I, 0.5, 1e-12); near(Z.VL, Z.Q * 10, 1e-9); near(Z.VC, Z.VL, 1e-9); near(Z.bw, 63.662, 1e-3);
    const [a, b] = M.halfPower(Z.Q); near((b - a) * f0, f0 / Z.Q, 1e-9); near(a * b, 1, 1e-12); near(M.rlc(R, Lh, C, a * f0).I, 0.5 / Math.SQRT2, 1e-12); near(M.rlc(R, Lh, C, b * f0).P, Z.P / 2, 1e-12);
    for (const u of [0.5, 0.9, 1.3, 2.4]) { const Y = M.rlc(R, Lh, C, u * f0); near(Math.hypot(Y.VR, Y.VL - Y.VC), 10, 1e-9); near(Math.tan(Y.phi), (Y.VL - Y.VC) / Y.VR, 1e-9); ok(Y.I < Z.I, 'the current peaks at f0'); ok((u > 1) === (Y.phi > 0), 'inductive above resonance'); } }
  { let best = [0, 0]; for (let f = 100; f < 1500; f += 0.05) { const I = M.rlc(5, 0.02, 1e-6, f).I; if (I > best[1]) best = [f, I]; } near(best[0], 1 / (TAU * Math.sqrt(0.02e-6)), 0.05); }
  { const x = M.solve([[2, 1], [1, 3]], [3, 5]); near(x[0], 0.8, 1e-14); near(x[1], 1.4, 1e-14); }
};
