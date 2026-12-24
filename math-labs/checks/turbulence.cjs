'use strict';
module.exports = (M, { ok, near }) => {
  // 1. pipe friction: laminar law from the parabola, published smooth-pipe values, the measured critical number
  { let q = 0; const n = 2000; for (let i = 0; i < n; i++) { const r = (i + 0.5) / n; q += (M.lamProfile(r) * 2 * r) / n; } near(q, 1, 1e-6); const h = 1e-6; near((8 * ((M.lamProfile(1 - h) - M.lamProfile(1)) / h) * 2) / 1000, M.fLam(1000), 1e-6); }
  near(M.fTurb(1e4), 0.0309, 2e-4); near(M.fTurb(1e5), 0.018, 1e-4); near(M.fTurb(1e6), 0.0116, 1e-4); near(M.blasius(1e4) / M.fTurb(1e4), 1, 0.03);
  { const f = M.fTurb(5e4); near(1 / Math.sqrt(f), 2 * Math.log10(5e4 * Math.sqrt(f)) - 0.8, 1e-9); }
  ok(M.turbFrac(1700) === 0 && M.turbFrac(3000) === 1 && M.turbFrac(2300) > M.turbFrac(2040), 'turbulent fraction rises through the transition');
  { let q = 0; const n = 800; for (let i = 0; i < n; i++) { const r = (i + 0.5) / n; q += (M.turbProfile(r, 1e4) * 2 * r) / n; } near(q, 1, 1e-3); ok(M.turbProfile(0, 1e4) > 1.15 && M.turbProfile(0, 1e4) < 1.35, 'flat turbulent profile'); }
  // 2. the box: spectrum against the energy on the grid, incompressible, curl, a steady balance, small eddies turn faster, closed surfaces
  const S = M.boxStats(), U = M.boxField(0, false), n = M.NB, id = (x, y, z) => (((x + n) % n) * n + ((y + n) % n)) * n + ((z + n) % n);
  { let e = 0; for (const a of U) for (let i = 0; i < a.length; i++) e += (a[i] * a[i]) / 2 / a.length; near(e, S.e, 1e-4); near(S.e, 2.633, 0.01); }
  for (const [x, y, z, a, b, c, d] of M.boxModes().slice(0, 40)) { const [e, f] = M.frame(x, y, z); near(e[0] * x + e[1] * y + e[2] * z, 0, 1e-12); near(f[0] * x + f[1] * y + f[2] * z, 0, 1e-12); near(e[0] * f[0] + e[1] * f[1] + e[2] * f[2], 0, 1e-12); ok([a, b, c, d].every(Number.isFinite), 'finite modes'); }
  { const V = M.boxField(1.5, false), W = M.boxField(1.5, true), h = (2 * Math.PI) / n, d = (f, a) => (8 * (f[id(9 + (a === 0), 20 + (a === 1), 33 + (a === 2))] - f[id(9 - (a === 0), 20 - (a === 1), 33 - (a === 2))]) - (f[id(9 + 2 * (a === 0), 20 + 2 * (a === 1), 33 + 2 * (a === 2))] - f[id(9 - 2 * (a === 0), 20 - 2 * (a === 1), 33 - 2 * (a === 2))])) / (12 * h); near(d(V[0], 0) + d(V[1], 1) + d(V[2], 2), 0, 5e-3); near(d(V[1], 0) - d(V[0], 1), W[2][id(9, 20, 33)], 5e-3); near(d(V[2], 1) - d(V[1], 2), W[0][id(9, 20, 33)], 5e-3); }
  ok(S.Rl > 40 && S.Rl < 55 && M.BOX.km * S.eta > 1.1, 'resolved down to the smallest scales'); near(S.eps, 1, 0.1);   // the flow is stirred at rate 1, so the loss must balance it
  { const a = M.bandShare(1.5), b = M.bandShare(6); ok(a.se > 4 * b.se && b.sd > 2.5 * a.sd, 'energy in the large eddies, loss in the small'); ok((Math.PI / 6 / b.u) < 0.6 * (Math.PI / 1.5 / a.u), 'small eddies turn faster'); }
  { const a = M.boxField(5, true, 32, 0.25, [0.5, 0.25, 0.125]), b = M.boxField(5, true, 16, 0.125, [0.5, 0.25, 0.125]); near(a[1][(3 * 32 + 5) * 32 + 7], b[1][(3 * 16 + 5) * 16 + 7], 1e-5); }   // two cuts of the box agree where they overlap
  { const w = M.boxField(4), F = w[0].map((v, i) => Math.hypot(v, w[1][i], w[2][i])), N = M.nets(F, 4), E = new Map(); for (let t = 0; t < N.tri.length; t += 3) for (let q = 0; q < 3; q++) { const a = N.tri[t + q], b = N.tri[t + ((q + 1) % 3)], k = a < b ? a * 1e6 + b : b * 1e6 + a; E.set(k, (E.get(k) || 0) + (a < b ? 1 : -1)); } ok(N.tri.length > 3000 && [...E.values()].every((v) => v === 0), 'closed surface'); }
  { const K = M.kolmogorov(1e-6, 1e-2); near(K.eta, 1e-4, 1e-15); near((K.eta * K.v) / 1e-6, 1, 1e-9); near(K.eta / K.v, K.tau, 1e-12); }
  // 3. the wall: u+ = y+ close in, the logarithm far out, no slip, and the friction speed solves its equation
  near(M.uPlus(0), 0, 1e-12); near(M.uPlus(1), 1, 0.01); near(M.uPlus(3) / 3, 1, 0.06); near(M.uPlus(300), M.logLaw(300), 0.05); near(M.uPlus(1000) - M.uPlus(100), Math.log(10) / 0.41, 0.1); near(M.uPlus(10), 8.5, 0.5);
  for (const U of [0.05, 0.5, 5]) { const u = M.uTau(U, 0.05); near((u * M.uPlus((0.05 * u) / M.NU)) / U, 1, 1e-9); ok(u / U > 0.03 && u / U < 0.07, 'friction speed is a few percent of the stream'); }
};
