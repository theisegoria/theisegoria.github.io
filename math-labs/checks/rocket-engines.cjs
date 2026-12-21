// Rocket engines: area-Mach relation (sonic throat, minimum at M = 1, both branches invert), choked mass flow
// identity, thrust coefficient (vacuum limit, optimum at pe = pa, momentum term from the exhaust speed), 1976 Standard
// Atmosphere published values, Prandtl-Meyer maximum, oblique shock reduces to a Mach wave, the nozzle contour hits its
// throat and exit; Tsiolkovsky (single stage ceiling, identical stages, infinite-stage limit, the equal split is optimal);
// turbopump balances (GG fraction proportional to pressure, closed-cycle power balance, limits) and worked examples.
module.exports = (M, { ok, near }) => {
  const g = M.GAS.g, G0 = M.G0;
  // area-Mach
  near(M.areaRatio(1), 1, 1e-12); near(M.areaRatio(2, 1.4), 1.6875, 1e-4); near(M.areaRatio(3, 1.4), 4.2346, 1e-4);
  for (const ar of [1.5, 4, 25, 80]) { near(M.areaRatio(M.machFromArea(ar, true)), ar, 1e-7); near(M.areaRatio(M.machFromArea(ar, false)), ar, 1e-7); ok(M.machFromArea(ar, true) > 1 && M.machFromArea(ar, false) < 1, 'two branches'); }
  ok(M.areaRatio(0.999) > 1 && M.areaRatio(1.001) > 1, 'the throat is the minimum area');
  near(M.pRatio(1), Math.pow(2 / (g + 1), g / (g - 1)), 1e-12); near(M.pRatio(1, 1.4), 0.528282, 1e-6); near(M.machFromP(M.pRatio(3.2)), 3.2, 1e-9);
  // choked flow: mdot = pc At / c* equals rho* a* At at the throat
  { const pc = 7e6, At = 0.02, R = M.GAS.R, Tc = M.GAS.Tc, Ts = Tc * M.tRatio(1), ps = pc * M.pRatio(1), rho = ps / (R * Ts), a = Math.sqrt(g * R * Ts); near((pc * At) / M.cstar(), rho * a * At, 1e-6); }
  // thrust coefficient: vacuum limit with infinite expansion, and the optimum at pe = pa
  near(M.cfMom(0), Math.sqrt(((2 * g * g) / (g - 1)) * Math.pow(2 / (g + 1), (g + 1) / (g - 1))), 1e-12);
  { const pc = 20e6, pa = 101325, e0 = M.epsOpt(pc, pa); near(pc * M.pRatio(M.machFromArea(e0)), pa, 1e-3); ok(M.cf(e0, pc, pa) > M.cf(e0 * 1.1, pc, pa) && M.cf(e0, pc, pa) > M.cf(e0 / 1.1, pc, pa), 'CF is greatest at pe = pa');
    let best = [0, 0]; for (let e = 3; e < 60; e += 0.01) { const c = M.cf(e, pc, pa); if (c > best[1]) best = [e, c]; } near(best[0], e0, 0.02); }
  { const N = M.nozzle(30, 20e6, 0); near(N.Ve, M.cstar() * M.cfMom(N.pe / N.pc), 1e-6); near(N.F, N.mdot * N.Ve + (N.pe - N.pa) * N.eps * Math.PI * N.rt * N.rt, 1e-3); }
  // US Standard Atmosphere 1976
  near(M.atm(0).p, 101325, 1e-6); near(M.atm(11000).p, 22632.06, 0.05); near(M.atm(20000).p, 5474.89, 0.05); near(M.atm(32000).p, 868.02, 0.05); near(M.atm(47000).p, 110.91, 0.02); near(M.atm(71000).p, 3.9564, 0.002); near(M.atm(32000).T, 228.65, 1e-9);
  // Prandtl-Meyer and the oblique shock
  near(M.nu(1e6, 1.4) / (Math.PI / 180), 130.45, 0.01); near(M.nu(2, 1.4) / (Math.PI / 180), 26.38, 0.01); near(M.shockAngle(3, 1), Math.asin(1 / 3), 1e-12);
  // contour: throat radius and exit radius
  { const P = M.contour(30, 1); near(Math.min(...P.map((q) => q[1])), 1, 1e-9); near(P[P.length - 1][1], Math.sqrt(30), 1e-9); near(P[P.length - 1][0], M.bellLength(30, 1), 1e-9); near(M.radiusAt(P, 0), 1, 1e-9); }
  // worked example of lab 1
  { const N = M.nozzle(30, 20e6, 0); near(M.cstar(), 2307.0, 0.1); near(N.mdot, 467.4, 0.1); near(N.Me, 4.039, 1e-3); near(N.pe / 1000, 60.24, 0.01); near(N.Cf, 1.7073, 1e-4); near(N.Isp, 401.6, 0.05); near(N.F / 1e6, 1.841, 1e-3); ok(N.mode === 'over' && !N.sep, 'overexpanded without separation');
    const V = M.nozzle(30, 20e6, 86000); near(V.Cf, 1.8593, 1e-4); near(V.Isp, 437.4, 0.05); near(M.epsOpt(20e6, 101325), 20.01, 0.01); near(M.nozzle(80, 20e6, 86000).Isp, 455.7, 0.05); ok(M.nozzle(80, 20e6, 0).sep, 'a long bell separates at sea level'); }
  // rocket equation and staging
  { const c = 350 * G0, s = 0.08, pi = 0.02;
    near(M.dvSingle(c, s, pi), c * Math.log(1 / (s + (1 - s) * pi)), 1e-9); near(M.dvStages(c, s, pi, 1), M.dvSingle(c, s, pi), 1e-9);
    near(M.dvSingle(c, s, 1e-12), c * Math.log(1 / s), 1e-3); ok(M.dvSingle(c, s, 1e-9) < c * Math.log(1 / s), 'single-stage ceiling');
    near(M.dvStages(c, s, pi, 2000), M.dvInfinite(c, s, pi), 2); ok(M.dvStages(c, s, pi, 2) > M.dvSingle(c, s, pi) && M.dvStages(c, s, pi, 3) > M.dvStages(c, s, pi, 2) && M.dvInfinite(c, s, pi) > M.dvStages(c, s, pi, 3), 'more stages, more delta-v');
    near(M.dvStages(c, 0, pi, 3), c * Math.log(1 / pi), 1e-9);
    let best = [0, 0]; for (let l = pi + 1e-4; l < 1; l += 1e-4) { const d = M.dvTwoSplit(c, s, pi, l); if (d > best[1]) best = [l, d]; } near(best[0], Math.sqrt(pi), 2e-4); near(best[1], M.dvStages(c, s, pi, 2), 1e-3);
    near(M.dvSingle(c, s, pi) / 1000, 7.959, 1e-3); near(M.dvStages(c, s, pi, 2) / 1000, 10.710, 1e-3); near(M.dvStages(c, s, pi, 3) / 1000, 11.424, 1e-3); near(M.dvInfinite(c, s, pi) / 1000, 12.353, 1e-3);
    const B = M.burn(c, s, pi, 2); near(B.v, M.dvStages(c, s, pi, 2), 1e-6); near(B.pts[B.pts.length - 1][0], 1, 1e-12); }
  // turbopump cycles
  { near(M.CYC.vSpec, 0.0027690, 1e-7); near(M.pumpWork(1e6), 3955.7, 0.5);
    const a = M.cycle(0, 10e6), b = M.cycle(0, 20e6); near(b.f / a.f, 2, 1e-9); near(a.f, 0.0251, 1e-4); near(a.Isp, 412.24, 0.01); ok(a.Isp < a.Ic && a.Id < a.Ic, 'the dump costs impulse');
    const s20 = M.cycle(1, 20e6); near(0.214 * 8050 * 1000 * 0.8 * (1 - Math.pow(s20.PR, -0.27)), M.pumpWork(1.19 * 20e6) * s20.PR, 1e-3); near(s20.PR, 1.487, 1e-3); near(s20.pump / 1e6, 35.39, 0.01); near(s20.Isp, s20.Ic, 1e-12);
    near(M.pcMax(1, 1000) / 1e6, 25.68, 0.01); near(M.pcMax(2) / 1e6, 6.11, 0.01); ok(!M.cycle(1, 26e6).ok && M.cycle(1, 25e6).ok, 'staged combustion limit'); ok(M.pcMax(1, 1200) > M.pcMax(1, 900), 'a hotter turbine reaches higher');
    ok(M.closedPR(1, 0.27, 0.5) === null, 'no balance when the turbine cannot pay'); }
};
