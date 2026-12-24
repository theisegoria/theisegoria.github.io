// Heart-lung machines: the roller pump's volume per turn against published tubing capacities; siphon and drainage balance; blood volume is
// conserved between veins and reservoir and the transient settles on the equilibrium; rollers never cut the raceway or the tube wall and one
// always closes the tube; oxygen curve at standard points; the front obeys its own differential equation, conserves oxygen and is continuous
// where fronts meet; the published 305 mL/min; counterflow effectiveness limits, energy balance and profiles; body energy balance.
module.exports = (M, { ok, near }) => {
  // pump: 3/8 inch tubing carries about 4400 mL/min at 160 to 170 turns a minute (Ghosh, Falter and Perrino); half inch gives about 45 mL a turn
  const s38 = M.stroke(9.525), s12 = M.stroke(12.7); ok(s38 * 160 < 4420 && s38 * 170 > 4400, '3/8 inch stroke matches the published flow'); near(s12, 45.8, 0.1); near(M.pumpFlow(100), 4.58, 0.01);
  near(M.tubeArea(12.7, 12.7), (Math.PI * 12.7 ** 2) / 4, 1e-9); near(M.tubeArea(12.7, 0), 0, 1e-12); ok(M.tubeArea(12.7, 6) < M.tubeArea(12.7, 9), 'squeezing empties the tube');
  // geometry of the head over a whole turn
  { const { SCENE: S, bootPath: B, squash } = M; let worst = 9, thin = 9; for (let k = 0; k < 720; k++) { const psi = (k * Math.PI) / 720, t = B.map((q) => squash(q, psi)); worst = Math.min(worst, ...t); thin = Math.min(thin, 1); ok(Math.min(...t) < 2 * S.WL + 0.0016, 'one roller always closes the tube'); }
    ok(worst > 2 * S.WL - 1e-9, 'the wall of the tube is never cut'); near(S.RD + S.RR + 2 * S.WL, S.RW, 1e-12); ok(Math.max(...B.map((q) => squash(q, 0.3))) <= S.ODT + 1e-12, 'never thicker than itself'); }
  // siphon: drain() returns the flow at which losses use up the head
  near(M.head(100), 77.6, 0.05); for (const h of [10, 25, 40]) near(M.venLoss(M.drain(h, 0)), M.head(h), 1e-6);
  { const V = (6.6 / 60e3) / (Math.PI * 0.05 ** 2 / 4); near(M.tubeDrop(6.6, 0.05, 1), (32 * 0.0025 * V) / 0.05 ** 2 / 133.322, 1e-9); }                         // laminar: Hagen-Poiseuille
  near(M.cannulaDrop(4, 20) / M.cannulaDrop(2, 20), 4, 1e-9); near(M.canID(22), 6.2333, 1e-3);
  // equilibrium, conservation, and the worked example
  { const C = M.circuit(100, 25, 22); near(C.Vr, 1500, 1e-9); near(C.CI, 2.413, 1e-3); near(C.map, 68.5, 0.1); near(C.line, 162.9, 0.1); near(C.dC, 47.1, 0.1); near(C.jet, 2.504, 1e-3); near(M.circuit(100, 25, 18).dC, 123.4, 0.1); near(C.dO / C.Q, 25, 1e-9); }
  for (const [n, h] of [[100, 15], [110, 30], [120, 25], [80, 20]]) { const C = M.circuit(n, h, 22); near(C.Vr + M.CV * C.cvp, M.V0 + M.CV * M.CVP0, 1e-6); if (C.need > 0) near(M.drain(h, C.cvp), C.Q, 1e-6); const R = M.reservoirRun(n, h, 60, 6000); near(R[R.length - 1][1], C.Vr, 3); }
  ok(M.circuit(140, 25, 22).empty && M.reservoirRun(140, 25).slice(-1)[0][1] === 0, 'too fast a pump empties the reservoir'); ok(M.circuit(100, 10, 22).Vr < M.circuit(100, 25, 22).Vr, 'lower table, less in the reservoir');
  // oxygen: 97.5% at 100 mmHg, half at 26.9 mmHg, 75% near 40
  near(M.sat(100), 0.977, 2e-3); near(M.sat(26.86), 0.5, 2e-3); near(M.sat(40), 0.75, 6e-3); near(M.content(100, 15), 0.1994, 5e-4);
  const F = M.FIB; near(F.length, 1909.9, 0.1); near(F.Vb * 1e6, 110.45, 0.01); near(1 - F.a ** 2 / F.b ** 2, F.eps, 1e-12);
  { const a = F.a, h = 1e-9, R = 1.25 * a; near((M.mGeo(R + h) - M.mGeo(R - h)) / (2 * h) / (R * Math.log(R / a)), 1, 1e-5); near(M.mGeo(a), 0, 1e-20); }          // R ln(R/a) dR is what the front has to pay
  near(M.uptake(5, 1, 12, 0.65, M.MIX), 305, 1e-6); near(M.MIX, 1.81, 0.01);
  { let p = 0; for (let q = 0.5; q <= 7; q += 0.25) { const u = M.uptake(q, 1, 12, 0.65, M.MIX); ok(u > p, 'more flow, more oxygen'); p = u; } for (const f of [0.3, 0.6, 1]) { const o = M.oxygenate(1, f, 10, 0.65, M.MIX), a = M.oxygenate(o.tc * (1 - 1e-7), f, 10, 0.65, M.MIX), b = M.oxygenate(o.tc * (1 + 1e-7), f, 10, 0.65, M.MIX); near(a.c, b.c, 1e-6); near(M.content(a.P, 10), a.c, 1e-9); } }
  { const o = M.oxygenate(M.tRes(4.5), 0.8, 10, 0.65, M.MIX); near(o.tc, 1.70, 0.005); near(M.tRes(4.5), 1.473, 1e-3); near(o.S, 0.996, 1e-3); near(o.P, 187, 0.5); near(o.F, 0.92, 0.006); near(M.uptake(4.5, 0.8, 10, 0.65, M.MIX), 230, 0.5); }
  ok(M.oxygenate(1e-7, 1, 12, 0.65, M.MIX).S < 0.66 && M.oxygenate(60, 1, 12, 0.65, M.MIX).P > 712, 'limits: untouched blood, and blood at the pressure of the gas');
  { let bad = 0; for (let i = 0; i < 4000; i++) { const x = ((i * 0.8191725) % 1) * 6.4 - 3.2, z = ((i * 0.6710436) % 1) * 2.8 - 1.4, q = M.around(x, z, 0.5), d = Math.min(...M.LAT.map((p) => Math.hypot(p[0] - q[0], p[1] - q[1]))); if (d < 0.5 - 1e-9) bad++; } ok(bad === 0, 'red cells never enter a fiber'); near((Math.PI * M.FA ** 2) / (M.PITCH ** 2 * Math.sqrt(3) / 2), 0.55, 1e-9); }
  // heat exchanger
  near(M.effNTU(1, 1), 0.5, 1e-12); near(M.effNTU(2, 1 - 1e-7), 2 / 3, 1e-6); near(M.effNTU(1.5, 0), 1 - Math.exp(-1.5), 1e-12); ok(M.effNTU(40, 0.4) > 0.999999, 'an endless exchanger is perfect');
  for (const [Q, Tv, Tw] of [[5, 37, 20], [3, 28, 40], [6, 32, 15]]) { const X = M.exchanger(Q, Tv, Tw); near(X.Cb * (X.Ta - Tv), X.Cw * (Tw - X.Two), 1e-8); near(X.prof(0)[0], Tv, 1e-9); near(X.prof(1)[0], X.Ta, 1e-9); near(X.prof(0)[1], X.Two, 1e-9); near(X.prof(1)[1], Tw, 1e-9); const s = 0.4, h = 1e-5, g = X.prof(s); near((X.prof(s + h)[0] - X.prof(s - h)[0]) / (2 * h) / (X.N * (g[1] - g[0])), 1, 1e-6); }
  { const X = M.exchanger(4.5, 37, 20); near(X.e, 0.59, 1e-3); near(X.Ta, 26.98, 0.01); near(-X.q / 1000, 3.007, 1e-3); near(X.N, 1.018, 1e-3); near(M.exchanger(5, 37, 20).e, 0.55, 1e-9); }
  // body: worked example, energy balance over the hour, approach to the water, slower need for oxygen
  { const R = M.bodyRun(4.5, 20, 37), at = (t) => R[t * 4]; near(at(10).Tc, 29.85, 0.01); near(at(10).Tp, 34.37, 0.01); near(at(20).Tc, 25.90, 0.01); near(at(20).Tp, 31.87, 0.01);
    let E = 0; for (let i = 0; i < R.length - 1; i++) { const f = (r) => M.exchanger(4.5, r.Tv, 20).q + M.metab(r.Tc); E += ((f(R[i]) + f(R[i + 1])) / 2) * 15; } const z = R[R.length - 1], B = M.BODY; near((B.m * B.c * (B.core * (z.Tc - 37) + (1 - B.core) * (z.Tp - 37))) / E, 1, 2e-3); }
  near(M.metab(27) / M.metab(37), 0.484, 1e-3); ok(M.bodyRun(4.5, 39, 28).slice(-1)[0].Tc > 37, 'warm water rewarms');
};
