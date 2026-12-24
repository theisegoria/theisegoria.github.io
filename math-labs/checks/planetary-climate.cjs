// Planetary climate: balance temperatures of three planets and their stability; Planck flux against Stefan and Boltzmann; the standard
// atmosphere; the escape height and the logarithmic forcing against the published fit; Budyko's model: published constants, global
// budget, the edge of the ice, the fold, runaway and hysteresis.
module.exports = (M, { ok, near }) => {
  near(M.balanceT(1, 0.3, 0), 254.6, 0.1); near(M.balanceT(1, 0.3, 0.39), 288, 0.5); near(M.balanceT(1.524, 0.25, 0), 210, 1); near(M.absorbed(0.723, 0.76), 156, 1); near(1 - M.absorbed(0.723, 0.76) / (M.SIG * 737 ** 4), 0.9907, 2e-4);
  near(M.balanceT(4, 0.3, 0.2) / M.balanceT(1, 0.3, 0.2), 0.5, 1e-12); near(M.emitted(M.balanceT(0.7, 0.5, 0.6), 0.6), M.absorbed(0.7, 0.5), 1e-9);
  for (const T0 of [40, 200, 350, 900]) near(M.relax(T0, 1, 0.3, 0.39, 60), M.balanceT(1, 0.3, 0.39), 0.01);
  { const Te = M.balanceT(1, 0.3, 0.39), tau = M.HEAT / (4 * M.emitted(Te, 0.39) / Te) / M.YEAR; near((M.relax(Te + 0.5, 1, 0.3, 0.39, tau) - Te) / 0.5, Math.exp(-1), 0.01); ok(tau > 1.5 && tau < 2.5, 'a couple of years'); }
  // infrared
  { let s = 0; for (let n = 1; n < 4000; n++) s += M.planck(n, 288.15); near(s / (M.SIG * 288.15 ** 4), 1, 1e-4); }
  near(M.airT(11), 216.65, 1e-9); near(M.airP(11), 22632, 5); near(M.airP(5), 54020, 60); for (const z of [0.5, 4, 10.9, 12, 19]) near(M.heightOf(M.airP(z)), z, 2e-3);
  near(M.depth(730, 560, M.emitP(730, 560)), 1, 1e-9); near(M.emitZ(730, 280), 6.2, 0.05); near(M.emitZ(730, 560), 8.6, 0.05); near(M.airT(M.emitZ(730, 280)) - M.airT(M.emitZ(730, 560)), 15.9, 0.3); ok(M.emitZ(667.5, 280) > 20 && M.emitZ(790, 280) === 0, 'stratosphere at the center, ground in the window');
  near(M.escaping(790, 1), M.planck(790, 288.15), 1e-3); near(M.escaping(667.5, 5000), M.planck(667.5, 216.65), 1e-6); near(M.escaping(667.5, 560), M.escaping(667.5, 280), 1e-6);
  for (const k of [-2, -1, 1, 2, 3, 4]) near(M.force(280 * 2 ** k) / (5.35 * Math.log(2 ** k)), 1, 0.06); near(M.force(560), 3.85, 0.05);
  near(2 * M.AT.l * Math.LN2 * (M.planck(667.5, 288.15) - M.planck(667.5, 216.65)) / M.force(560), 1, 0.05);
  // ice
  { const n = 20000; let s = 0, m = 0; const e = 0.8, Q = 343; for (let i = 0; i < n; i++) { const y = (i + 0.5) / n; s += M.sun(y) / n; m += M.tempAt(y, e, Q) / n; } near(s, 1, 1e-8); near(m, M.meanT(e, Q), 0.01); }
  near(M.meanT(1, 343), 16.4, 0.05); near(M.meanT(0, 343), -37.7, 0.05); const deg = (e) => (Math.asin(e) * 180) / Math.PI, e1 = M.settle(0.9, 343); near(deg(e1), 71.6, 0.1); near(M.edgeT(e1, 343), -10, 1e-3); near(M.meanT(e1, 343), 14.9, 0.05); near(M.balanceQ(e1), 343, 1e-2);
  near(deg(M.fold.eta), 37.5, 0.2); near(M.fold.Q / 343, 0.95, 1e-3); near(M.balanceQ(0) / 343, 1.096, 1e-3);
  near(M.settle(Math.sin((16 * Math.PI) / 180), 343), e1, 1e-3); near(M.settle(Math.sin((12 * Math.PI) / 180), 343), 0, 1e-9);
  near(M.settle(e1, 343 * 0.948), 0, 1e-9); near(M.settle(0, 343 * 1.09), 0, 1e-9); ok(M.settle(0, 343 * 1.1) > 0.999, 'once thawed the ice goes entirely'); ok(M.settle(e1, 343 * 0.952) > M.fold.eta, 'just above the fold open water survives');
};
