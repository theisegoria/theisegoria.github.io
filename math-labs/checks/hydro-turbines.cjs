// Hydroelectric power: Pelton momentum balance (power = force x bucket speed, energy balance of jet = shaft + leaving
// water + bucket loss), efficiency peak at phi = 1/2 with value Cv^2 (1 + k cos b2) / 2, zero at stall and runaway; the
// spear area formula; specific speed scaling laws and its dimensionless form; dam thrust as an integral of pressure;
// Korteweg wave speed limits; MOC reproduces the Joukowsky rise for fast closure and conserves the steady state.
module.exports = (M, { ok, near }) => {
  const { G, RHO, PEL } = M;
  for (const [H, phi, s] of [[400, 0.47, 0.7], [120, 0.3, 1], [900, 0.62, 0.25]]) {
    const W = M.pelton(H, phi, s);
    near(W.V1, 0.98 * Math.sqrt(2 * G * H), 1e-9); near(W.P, W.F * W.u, 1e-6); near(W.Tq * W.om, W.P, 1e-6);
    // energy: jet power = shaft power + kinetic energy of leaving water + loss in the bucket (relative speed lost)
    const ke2 = 0.5 * RHO * W.Q * (W.c2u ** 2 + W.c2a ** 2), loss = 0.5 * RHO * W.Q * (W.w1 ** 2 - W.w2 ** 2);
    near(W.Pjet, W.P + ke2 + loss, 1e-6 * W.Pjet);
    near(W.etaH, W.P / (RHO * G * W.Q * H), 1e-12); near(W.n, (60 * W.u) / (Math.PI * PEL.D), 1e-9);
  }
  { const k = 1 + PEL.k * Math.cos(PEL.beta2); let best = [0, 0]; for (let p = 0.01; p < 1; p += 0.001) { const e = M.pelton(400, p, 0.7).etaH; if (e > best[1]) best = [p, e]; } near(best[0], 0.5, 1.5e-3); near(best[1], (0.98 ** 2 * k) / 2, 1e-6); }
  near(M.pelton(400, 1, 0.7).P, 0, 1e-6); near(M.pelton(400, 0, 0.7).P, 0, 1e-9); ok(M.pelton(400, 0.05, 0.7).Tq > M.pelton(400, 0.5, 0.7).Tq, 'torque is largest when the runner is slow');
  // at phi = 1/2 the leaving water's forward speed is u (1 - k cos b2): small
  { const W = M.pelton(400, 0.5, 0.7); near(W.c2u, W.u * (1 - PEL.k * Math.cos(PEL.beta2)), 1e-9); ok(Math.abs(W.c2u) < 0.15 * W.u, 'water leaves with little forward speed at the best ratio'); }
  // spear valve: area rises with opening, full opening gives a 160 mm jet, flow scales as d^2 and power with H^1.5
  { ok(M.spearArea(0.2) < M.spearArea(0.5) && M.spearArea(0.5) < M.spearArea(1), 'more opening, more area'); near(M.pelton(400, 0.47, 1).dj, 0.16, 2e-4);
    near(M.pelton(900, 0.47, 0.7).P / M.pelton(400, 0.47, 0.7).P, 1.5 ** 3, 1e-9); near(M.pelton(400, 0.47, 0.7).P, 4.5637e6, 1e3); }
  // specific speed: N_s for geometrically similar machines (n D / sqrt(H) and Q / (D^2 sqrt(H)) fixed) does not change
  { const base = M.specific(100, 50, 214.29); const k = 2; const H2 = 100 * 1.7, D2 = k, n2 = 214.29 * Math.sqrt(H2 / 100) / D2, Q2 = 50 * D2 * D2 * Math.sqrt(H2 / 100); near(M.specific(H2, Q2, n2).Ns, base.Ns, 1e-9);
    near(base.Om / base.Ns, (2 * Math.PI / 60) * Math.sqrt(1000 / RHO) / G ** 1.25, 1e-12); near(M.specific(100, 50, M.synch(14)).Ns, 142.4, 0.05); }
  ok(M.classify(400, 20) === 'pelton' && M.classify(400, 50) === 'pelton-multi' && M.classify(100, 150) === 'francis' && M.classify(20, 600) === 'kaplan' && M.classify(1000, 600) === 'none' && M.classify(20, 20) === 'none', 'classification by Ns and head');
  near(M.synch(1), 3000, 1e-12); near(M.synch(14), 3000 / 14, 1e-12);
  near(M.runnerD('pelton', 30, 400, 600), (60 * 0.46 * Math.sqrt(2 * G * 400)) / (Math.PI * 600), 1e-12); near(M.runnerD('francis', M.specific(100, 50, M.synch(14)).Ns, 100, M.synch(14)), 2.621, 2e-3);
  // dam: thrust = integral of rho g z over depth, at the centroid of the pressure triangle
  for (const h of [10, 60, 150]) { let F = 0, Mm = 0; const n = 4000; for (let i = 0; i < n; i++) { const y = ((i + 0.5) / n) * h, p = RHO * G * (h - y); F += p * (h / n); Mm += p * y * (h / n); } const Th = M.thrust(h); near(F / Th.F, 1, 1e-6); near(Mm / F, Th.y, 1e-4 * h); near(Th.M, Th.F * Th.y, 1e-6 * Th.M); }
  // wave speed: rigid pipe gives the sound speed in water; a stiff thick pipe approaches it; our steel pipe about 1024 m/s
  near(M.waveSpeed({ ...M.PIPE, E: 1e30 }), Math.sqrt(2.2e9 / RHO), 1e-6); near(M.waveSpeed(), 1023.5, 0.1); ok(M.waveSpeed({ ...M.PIPE, e: 0.01 }) < M.waveSpeed(), 'thinner walls, slower waves');
  // water hammer: steady state is preserved with the valve held open; a fast frictionless closure gives exactly a v0 / g
  { const S = M.hammer(100, 3, 1e9, { tEnd: 3 }); ok(S.hist.every((q) => Math.abs(q[1] - S.Hv0) < 1e-6), 'steady flow stays steady'); }
  // (the first surge, before the reflection returns, is the Joukowsky rise; later the downsurge reaches the vapor pressure)
  { const first = (S) => Math.max(...S.hist.filter((q) => q[0] < S.Tr).map((q) => q[1]));
    const S = M.hammer(100, 4, 0.01, { f: 0 }); near(first(S) - 100, (S.a * 4) / G, 1e-6); const S2 = M.hammer(80, 2.5, 0.01, { f: 0, N: 40 }); near(first(S2) - 80, (S2.a * 2.5) / G, 1e-6);
    ok(S.cav && Math.abs(Math.min(...S.hist.map((q) => q[1])) - S.HV) < 1e-9, 'downsurge stops at the vapor pressure'); ok(S.Hmin.every((x) => x >= S.HV - 1e-9), 'no head below the vapor pressure anywhere'); }
  { const fast = M.hammer(100, 4, 0.5), slow = M.hammer(100, 4, 5), slower = M.hammer(100, 4, 9); ok(fast.Hpeak > slow.Hpeak && slow.Hpeak > slower.Hpeak, 'slower closure, smaller rise'); ok(slow.Hpeak - slow.Hv0 < slow.dHm, 'Michaud is an upper estimate'); near(Math.max(...fast.hist.filter((q) => q[0] < fast.Tr).map((q) => q[1])), 516.9, 0.2); ok(fast.Hpeak > 600 && fast.cav, 'cavity collapse spikes above the first surge'); near(slow.Hpeak - slow.Hv0, 52.1, 0.2); ok(!slow.cav, 'slow closure does not cavitate'); }
  // frictionless instantaneous closure: the head at the valve alternates between H0 + dH and H0 - dH with period 4L/a
  { const S = M.hammer(500, 1, 1e-6, { f: 0, tEnd: 4.5 }), Tr = S.Tr, at = (t) => S.hist[Math.round(t / S.dt)][1]; near(at(0.5 * Tr), 500 + S.dHj, 1e-6); near(at(1.5 * Tr), 500 - S.dHj, 1e-6); near(at(2.5 * Tr), 500 + S.dHj, 1e-6); }
};
