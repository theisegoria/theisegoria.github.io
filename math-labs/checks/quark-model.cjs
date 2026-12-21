// Quark model: SU(3) characters have the Weyl dimension, products of triplets decompose as 8+1, 6+3bar, 10+8+8+1 and
// 15+6bar+3+3, with the central weight of three quarks shared 1+2+2+1; charges follow Q = I3 + Y/2; pion-nucleon amplitudes
// stay on the unitarity circle, reach f = i at the Delta mass, and give sigma(pi+p) = 3 sigma(pi-p) and 9:1:2 when the
// I = 1/2 wave vanishes; the Clebsch-Gordan rows are orthonormal; neutral kaon probabilities add up to the surviving
// fraction, the K0 -> K0bar probability peaks at 0.279 near 4.74 tau_S, and the CP asymmetry vanishes with eta.
module.exports = (M, { ok, near }) => {
  const PI = Math.PI;
  // characters and dimensions
  for (const [p, q] of [[0, 0], [1, 0], [0, 1], [1, 1], [2, 0], [3, 0], [2, 1], [2, 2], [4, 1]]) near(M.total(M.irrepChar(p, q)), M.dimPQ(p, q), 1e-12);
  ok([...M.irrepChar(1, 1).values()].every((m) => m > 0), 'octet multiplicities positive');
  near(M.irrepChar(1, 1).get('0,0'), 2, 1e-12); near(M.irrepChar(3, 0).get('0,0'), 1, 1e-12); near(M.irrepChar(2, 2).get('0,0'), 3, 1e-12);
  const dims = (i) => M.decompose(M.charOf(M.productStates(M.PRODS[i]))).map((r) => `${r.p},${r.q}`).join(' ');
  ok(dims(0) === '1,1 0,0', '3 x 3bar = 8 + 1'); ok(dims(1) === '2,0 0,1', '3 x 3 = 6 + 3bar');
  ok(dims(2) === '3,0 1,1 1,1 0,0', '3 x 3 x 3 = 10 + 8 + 8 + 1');
  { const d = M.decompose(M.charOf(M.productStates(M.PRODS[3]))); near(d.reduce((s, r) => s + r.dim, 0), 27, 1e-12); ok(d.map((r) => r.dim).sort((a, b) => b - a).join(',') === '15,6,3,3', '3 x 3 x 3bar = 15 + 6bar + 3 + 3'); }
  { const d = M.decompose(M.charOf(M.productStates(M.PRODS[2]))); ok(d.map((r) => r.char.get('0,0') || 0).join('+') === '1+2+2+1', 'center of 3 x 3 x 3 shared 1+2+2+1'); }
  near(M.charOf(M.productStates(M.PRODS[2])).get('0,0'), 6, 1e-12);
  near(M.charge(1, 3), 1, 1e-12); near(M.charge(3, 3), 2, 1e-12); near(M.charge(0, -6), -1, 1e-12); near(M.charge(1, 1), 2 / 3, 1e-12);   // uud, uuu, sss, u
  // pion-nucleon
  near(M.K0, 227.169, 5e-3);
  { const X = M.piN(M.MD, 0); near(X.f3[0], 0, 1e-12); near(X.f3[1], 1, 1e-12); near(X.plus, 189.63, 0.02); near(X.el / X.plus, 1 / 9, 1e-12); near(X.cex / X.plus, 2 / 9, 1e-12); }
  for (const W of [1120, 1200, 1300, 1420]) { const X = M.piN(W, 0); near(X.ratio, 3, 1e-9); near(Math.hypot(X.f3[0], X.f3[1] - 0.5), 0.5, 1e-12); }
  { const X = M.piN(1300, 15); near(X.el + X.cex, X.minus, 1e-12); ok(Math.abs(X.ratio - 3) > 0.05, 'an I = 1/2 phase breaks the 3:1 ratio'); }
  { let best = [0, 0]; for (let W = 1150; W < 1300; W += 0.05) { const s = M.piN(W, 0).plus; if (s > best[1]) best = [W, s]; } near(best[0], 1221.4, 0.2); near(best[1], 198.8, 0.1); }
  near(M.CG.mp32 ** 2 + M.CG.mp12 ** 2, 1, 1e-12); near(M.CG.zn32 ** 2 + M.CG.zn12 ** 2, 1, 1e-12); near(M.CG.mp32 * M.CG.zn32 + M.CG.mp12 * M.CG.zn12, 0, 1e-12);
  // neutral kaons
  near(M.XK, 0.47394, 1e-4); near(1 / M.GL, 571.37, 0.05);
  for (const t of [0, 1, 4.7, 12, 19]) near(M.pSame(t) + M.pFlip(t), 0.5 * (Math.exp(-t) + Math.exp(-M.GL * t)), 1e-12);
  near(M.pFlip(0), 0, 1e-15);
  { let b = [0, 0]; for (let t = 0; t < 20; t += 0.001) { const v = M.pFlip(t); if (v > b[1]) b = [t, v]; } near(b[0], 4.741, 0.002); near(b[1], 0.27923, 1e-4); }
  for (const t of [3, 12, 18]) near(M.asym(t, 0, 0.75), 0, 1e-15);
  { const eta = 2.232e-3, tc = M.crossT(eta); near(Math.exp(-tc), eta * eta * Math.exp(-M.GL * tc), 1e-15); near(tc, 12.231, 2e-3); }
  { let mx = 0; for (let t = 8; t < 16; t += 0.01) mx = Math.max(mx, Math.abs(M.asym(t, 2.232e-3, 43.4 * PI / 180))); ok(mx > 0.6 && mx < 1, 'large but bounded asymmetry near the crossing'); }
  { const eta = 2.232e-3, phi = 43.4 * PI / 180, tc = M.crossT(eta); near(M.asym(tc, eta, phi), -Math.cos(M.XK * tc - phi), 1e-9); }   // equal terms: A = -cos
};
