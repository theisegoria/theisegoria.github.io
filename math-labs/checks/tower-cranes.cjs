// Tower cranes: the load chart is a curve of constant moment capped by the hoist; the balancing counterweight makes the two
// extreme mast moments equal and opposite; the simulated pendulum has period 2 pi sqrt(l/g), reproduces the closed-form swing
// left by one ramp, and loses it when the ramp lasts a whole period; the zero-vibration shaper cancels the residual swing and
// both moves cover the same distance; the mast's chord forces add up to the axial load and the bending couple; the wind moment
// scales with U^2 and its derivative is the shear; worked examples are reproduced.
module.exports = (M, { ok, near }) => {
  const C = M.CR, g = M.G, TAU = 2 * Math.PI;
  // load chart
  for (const r of [20, 25, 33, 47.5, 60]) near((M.rated(r) + M.hookMass()) * r, C.Mrated, 1e-9);
  for (const r of [2.5, 10, 19.5]) near(M.rated(r), 8, 1e-12);
  near(M.rated(60), 2.1, 1e-12); near(M.rated(30), 5.05, 1e-12);
  // moments and the balancing counterweight; worked example 1
  { const m = M.moments(20, 6, 23); near(m.net, 50.5, 1e-9); near(m.netkNm, 495.405, 1e-6); }
  near(M.moments(20, 8, 23).net, 90.5, 1e-9); near(M.moments(60, 2.1, 23).net, 90.5, 1e-9); near(M.moments(2.5, 0, 23).net, -84.375, 1e-9);
  { const cw = M.balancedCw(); near(cw, 23.245, 1e-9); near(M.moments(20, 8, cw).net, -M.moments(C.rMin, 0, cw).net, 1e-9); }
  { const a = M.moments(30, 3, 20), b = M.moments(30, 3, 21); near(a.net - b.net, C.xCw, 1e-12); }
  // pendulum: period, one ramp, whole-period ramp
  for (const [l, v, ta] of [[30, 1, 4], [12, 0.6, 1.5], [55, 1.2, 6]]) {
    const s = M.swing(l, v, ta, 1e6, false, { tEnd: ta + 2.2 * TAU * Math.sqrt(l / g), every: 0.01, dt: 0.002 });
    near(s.Tp, TAU * Math.sqrt(l / g), 1e-12);
    const amp = Math.max(...s.out.filter((q) => q.t > ta).map((q) => Math.abs(q.th)));
    near(amp, M.rampAmp(l, v, ta), 2e-3 * M.rampAmp(l, v, ta));
  }
  { const l = 20, Tp = TAU * Math.sqrt(l / g); ok(M.rampAmp(l, 1, Tp) < 1e-12 && M.rampAmp(l, 1, 2 * Tp) < 1e-12, 'a ramp of whole periods leaves no swing'); }
  // the zero-vibration shaper; equal distances; worked example 2
  for (const [l, v, ta] of [[30, 1, 4], [15, 0.8, 2], [50, 1.4, 1]]) {
    const A = M.swing(l, v, ta, 20, false), B = M.swing(l, v, ta, 20, true);
    ok(B.res.A < 2e-3 * M.rampAmp(l, v, ta), 'shaped move leaves no swing');
    near(A.out[A.out.length - 1].x, 20, 1e-6); near(B.out[B.out.length - 1].x, 20, 1e-6); near(B.tMove - A.tMove, B.Tp / 2, 1e-9);
  }
  { const A = M.swing(30, 1, 4, 20, false), B = M.swing(30, 1, 4, 20, true); near(30 * M.rampAmp(30, 1, 4), 1.3917, 1e-3); near(30 * A.res.A, 1.490, 2e-3); near(A.tMove, 24, 1e-12); near(B.tMove, 29.494, 1e-3); }
  // mast: statics of the section
  for (const [z, U, H, Mc, oos] of [[0, 20, 40, 500, false], [15, 30, 50, -400, false], [5, 45, 40, 0, true]]) {
    const R = M.mast(z, U, H, Mc, oos);
    near(2 * R.lee + 2 * R.wind, R.W, 1e-6); near((R.lee - R.wind) * C.a, R.M, 1e-6); near(R.sigma, R.lee / C.chordA, 1e-6);
  }
  { const a = M.mast(10, 15, 40, 0, false), b = M.mast(10, 30, 40, 0, false); near(b.Mw / a.Mw, 4, 1e-9); near(M.mast(0, 0, 40, 650, false).M, 650e3, 1e-6); }
  { const h = 0.01, z = 12, a = M.mast(z - h, 25, 45, 0, false), b = M.mast(z + h, 25, 45, 0, false), c = M.mast(z, 25, 45, 0, false); near((b.Mw - a.Mw) / (2 * h), -c.Fw, 2e-3 * c.Fw); }
  near(M.windAt(40, 20, 40), 20, 1e-12); ok(M.windAt(10, 20, 40) < M.windAt(30, 20, 40), 'wind grows with height');
  // worked example 3
  { const R = M.mast(0, 20, 40, 500, false); near(R.q, 254.28, 0.01); near(R.Ftop / 1000, 21.156, 1e-3); near(R.Mw / 1000, 1073.2, 0.1); near(R.lee / 1000, 598.0, 0.1); near(R.wind / 1000, -276.0, 0.1); near(R.sigma / 1e6, 135.9, 0.1); }
  near(M.mast(0, 45, 40, 500, false).lee / 1000, 1809.0, 0.5); near(M.mast(0, 45, 40, 500, true).lee / 1000, 501.5, 0.1); near(C.fy * C.chordA / 1000, 1562, 1e-9);
};
