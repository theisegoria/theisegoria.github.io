// Jet engines: ISA values; the cycle satisfies the shaft power balances and the burner energy balance, and its
// efficiencies obey eta_o = eta_th eta_p = F V0 / (fuel power); in the loss-free limit a turbojet conserves total enthalpy and expands isentropically; raising the bypass ratio at fixed core lowers fuel use; the design point
// and the worked examples are reproduced; Brayton: ideal efficiency, maximum-work pressure ratio (T2 = T4), first law,
// T-s loop closes on the low-pressure isobar; stage: Euler work both ways, de Haller, reaction 0.5 for a symmetric stage.
module.exports = (M, { ok, near }) => {
  const { GC, CPC, CPT, HPR } = M, k = (GC - 1) / GC;
  near(M.isa(0).T, 288.15, 1e-9); near(M.isa(0).p, 101325, 1e-6); near(M.isa(11000).T, 216.65, 1e-9); near(M.isa(11000).p, 22632, 2); near(M.isa(10668).p, 23842, 25); near(M.isa(20000).p, 5474.9, 6);
  for (const o of [{ alt: 0, M0: 0, bpr: 5.5, fpr: 1.65, opr: 32, T4: 1600 }, { alt: 10668, M0: 0.8, bpr: 5.5, fpr: 1.667, opr: 33.47, T4: 1400 }, { alt: 11000, M0: 0.85, bpr: 9, fpr: 1.5, opr: 40, T4: 1650 }]) {
    const C = M.cycle(o);
    ok(C.ok, 'cycle runs');
    // shaft balances: turbine work equals compressor work over the mechanical efficiency
    near(0.99 * (1 + C.f) * CPT * (C.Tt4 - C.Tt45), CPC * (C.Tt3 - C.Tt25), 1e-6);
    near(0.99 * (1 + C.f) * CPT * (C.Tt45 - C.Tt5), CPC * (C.Tt25 - C.Tt2) + o.bpr * CPC * (C.Tt13 - C.Tt2), 1e-6);
    // burner: fuel energy raises the enthalpy
    near(C.f * 0.995 * HPR, (1 + C.f) * CPT * C.Tt4 - CPC * C.Tt3, 1e-3);
    ok(C.pt3 > C.pt25 && C.pt25 > C.pt13 && C.pt13 > C.pt2 && C.pt4 < C.pt3 && C.pt45 < C.pt4 && C.pt5 < C.pt45, 'pressures ordered through the engine');
    near(C.pt4 / C.pt3, 0.95, 1e-12); near(C.Tt13 / C.Tt2, Math.pow(o.fpr, k / 0.9), 1e-12);
    near(C.etaO, C.etaTh * C.etaP, 1e-12);
    if (o.M0 > 0) { near(C.etaO, C.V0 / (C.tsfc * HPR), 1e-9); ok(C.etaP > 0.5 && C.etaP < 1 && C.etaTh > 0.3 && C.etaTh < 0.6, 'efficiencies in a realistic range'); }
    near(C.Fs * (1 + o.bpr), (1 + C.f) * C.V9 - C.V0 + o.bpr * (C.V19 - C.V0), 1e-9);
  }
  // loss-free turbojet: the fuel's energy is the rise in total enthalpy from inlet to exhaust, expansion is isentropic,
  // and thermal efficiency rises with pressure ratio
  { const I = { ef: 1, ec: 1, et: 1, pid: 1, pib: 1, etab: 1, etam: 1, pin: 1 }, t = (opr) => M.cycle({ alt: 11000, M0: 0.8, bpr: 0, fpr: 1.2, opr, T4: 1500, ...I }), C = t(20);
    near((1 + C.f) * CPT * C.Tt5, C.f * HPR + CPC * C.Tt2, 1e-3); near(C.pt5 / C.pt4, Math.pow(C.Tt5 / C.Tt4, M.GT / (M.GT - 1)), 1e-12); near(C.pt2 / C.p0, Math.pow(1 + 0.2 * 0.64, 3.5), 1e-12);
    ok(t(10).etaTh < t(20).etaTh && t(20).etaTh < t(40).etaTh, 'ideal thermal efficiency rises with pressure ratio'); ok(C.etaTh > M.cycle({ alt: 11000, M0: 0.8, bpr: 0, fpr: 1.2, opr: 20, T4: 1500 }).etaTh, 'losses cost efficiency'); }
  // bypass ratio lowers specific fuel consumption at cruise for the same core
  { const t = (b) => M.cycle({ alt: 10668, M0: 0.8, bpr: b, fpr: 1.6, opr: 32, T4: 1500 }); ok(t(1).tsfc > t(3).tsfc && t(3).tsfc > t(5.5).tsfc, 'TSFC falls with bypass ratio'); ok(t(1).Fs > t(5.5).Fs, 'specific thrust falls with bypass ratio'); ok(t(5.5).etaP > t(1).etaP, 'propulsive efficiency rises with bypass ratio'); }
  // the engine: design point and worked examples
  { const E = M.engine(1600, false); near(E.fpr, 1.65, 1e-9); near(E.opr, 32, 1e-9); near(E.N1, 5000, 1e-9); near(E.N2, 14500, 1e-9); near(E.mdot, 355, 1e-9); near(E.thrust / 1000, 118.6, 0.1); }
  { const E = M.engine(1500, false); near(E.thrust / 1000, 107.9, 0.1); near(E.fpr, 1.603, 2e-3); near(E.opr, 28.0, 0.05); near(E.V19, 282, 1); near(E.V9, 477, 1); near(E.mdot, 344, 1); near(E.fuel, 1.166, 5e-3); near(E.tsfc * 1e6, 10.8, 0.05); near(E.N1, 4841, 1); near(E.N2, 14040, 1);
    const cold = 5.5 * E.V19 / (5.5 * E.V19 + (1 + E.f) * E.V9); ok(cold > 0.72 && cold < 0.8, 'about three quarters of static thrust from the bypass stream'); }
  { const E = M.engine(1400, true); near(E.thrust / 1000, 24.1, 0.1); near(E.opr, 33.5, 0.05); near(E.tsfc * 1e6, 18.7, 0.05); near(E.etaTh, 0.442, 2e-3); near(E.etaP, 0.670, 2e-3); near(E.etaO, 0.296, 2e-3); ok(!E.limited && M.engine(1600, true).limited, 'corrected-speed ceiling reached only at the top of the range'); }
  ok(M.engine(1200, false).ok && M.engine(1200, true).ok, 'lowest throttle setting still runs');
  for (const c of [false, true]) { let prev = 0; for (let T4 = 1200; T4 <= 1600; T4 += 50) { const E = M.engine(T4, c); ok(E.thrust > prev, 'thrust rises with turbine inlet temperature'); prev = E.thrust; } }
  // Brayton
  for (const [r, T3] of [[10, 1400], [30, 1600], [45, 1800]]) {
    const I = M.brayton(r, T3, 1); near(I.eta, 1 - Math.pow(r, -k), 1e-12); near(I.eta, 1 - I.T1 / I.T2, 1e-12); near(I.s[1], 0, 1e-8); near(I.s[3], I.s[2], 1e-8);
    const B = M.brayton(r, T3, 0.88); near(B.w, B.q - CPC * (B.T4 - B.T1), 1e-6); ok(B.eta < I.eta && B.s[1] > 0 && B.s[3] > B.s[2], 'losses create entropy and cost efficiency');
    near(B.T1 * Math.exp(B.s[3] / CPC), B.T4, 1e-6); near(B.T2 * Math.exp((B.s[2] - B.s[1]) / CPC), B.T3, 1e-6);
  }
  { const T3 = 1600, eta = 0.9, B = M.brayton(30, T3, eta); near(B.T2, 814.1, 0.1); near(B.T4, 704.9, 0.1); near(B.w / 1000, 370.8, 0.1); near(B.eta, 0.4697, 1e-4); near(B.bwr, 0.5876, 1e-4); near(B.rOpt, 13.89, 0.01);
    let best = [0, 0]; for (let r = 2; r <= 60; r += 0.01) { const w = M.brayton(r, T3, eta).w; if (w > best[1]) best = [r, w]; } near(best[0], B.rOpt, 0.02); near(best[1] / 1000, 404.0, 0.1);
    const I = M.brayton(M.brayton(30, T3, 1).rOpt, T3, 1); near(I.T2, I.T4, 1e-6); near(I.rOpt, Math.pow(T3 / 288.15, 1.75), 1e-9); }
  ok(M.brayton(60, 900, 0.7).w < 0, 'a poor cycle cannot drive its own compressor');
  // compressor stage
  { const S = M.stage(300, 160, 15, 45); near(S.ct1, 42.87, 0.01); near(S.b1 / (Math.PI / 180), 58.11, 0.01); near(S.ct2, 140, 1e-9); near(S.dh, 300 * 160 * (Math.tan(S.b1) - Math.tan(S.b2)), 1e-6); near(S.dh / 1000, 29.14, 0.01); near(S.dT, 29.01, 0.01); near(S.pr, 1.3547, 1e-4); near(S.dH, Math.cos(S.b1) / Math.cos(S.b2), 1e-12); near(S.dH, 0.7472, 1e-4); near(S.R, 0.6952, 1e-4); near(S.phi, 160 / 300, 1e-12);
    near(S.c2 * S.c2 - S.c1 * S.c1 + S.w1 * S.w1 - S.w2 * S.w2, 2 * S.dh, 1e-6); near(Math.log(32) / Math.log(1.3), 13.2, 0.1); }
  { const U = 280, cx = 150, a1 = 25, S0 = M.stage(U, cx, a1, a1); near(S0.R, 0.5, 1e-12); near(S0.a2, S0.b1, 1e-12); near(S0.dH, S0.dHs, 1e-12); }
  ok(M.stage(300, 160, 15, 62).dh < 0 || M.stage(300, 160, 15, 62).dh < M.stage(300, 160, 15, 45).dh, 'less turning, less work'); ok(M.stage(300, 160, 15, 30).dH < 0.72, 'too much turning breaks the de Haller limit');
  // blade sections are closed and have the requested chord
  { const s = M.section(0.9, 0.3, 0.2, 0.08, 6); ok(s.length === 12, 'section has 2k points'); const xs = s.map((p) => Math.hypot(p[0], p[1])); ok(Math.max(...xs) < 0.115 && Math.max(...xs) > 0.085, 'section spans half a chord either side of mid-chord'); }
};
