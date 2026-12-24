// Blood flow: stroke volume of the inflow, periodicity and mean of the windkessel, exponential diastole, volume balance; Moens-Korteweg and the
// d'Alembert solution (wave equations, fork conditions, energy split); Womersley profile against Poiseuille, its own equation and the inviscid
// limit; Young-Tsai against a hand calculation; the coronary bed keeps its flow until it is fully open.
module.exports = (M, { ok, near }) => {
  for (const [hr, sv] of [[50, 90], [70, 75], [140, 50]]) { let a = 0; const T = 60 / hr, n = 20000; for (let i = 0; i < n; i++) a += (M.inflow(((i + 0.5) * T) / n, hr, sv) * T) / n; near(a, sv, 1e-3); }
  for (const [hr, sv, C, R] of [[70, 75, 1.5, 1], [100, 60, 0.5, 1.6], [50, 95, 2.4, 0.7]]) {
    const W = M.windkessel(hr, sv, C, R), Q = (hr * sv) / 60; near(W.pc[0], W.pc[W.pc.length - 1], 1e-8); near(W.mean, (R + M.ZC) * Q, 0.02 * W.mean * 0.02 + 0.05);
    let o = 0; const n = W.out.length - 1; for (let i = 0; i < n; i++) o += ((W.out[i] + W.out[i + 1]) / 2) * (W.Tb / n); near(o, sv, 0.02);                              // what goes in comes out
    const a = W.at(W.ts + 0.1), b = W.at(W.ts + 0.3); near(b.P / a.P, Math.exp(-0.2 / (R * C)), 2e-5); ok(W.sys > W.dia && W.dia > 0, 'ordered pressures');
  }
  { const W = M.windkessel(70, 75, 1.5, 1), S = M.windkessel(70, 75, 0.6, 1); near(W.sys, 117, 0.5); near(W.dia, 71, 0.5); near(W.mean, 92.8, 0.1); near(W.stored, 50, 0.2); near(S.sys, 141, 0.5); near(S.dia, 49.6, 0.5); near(S.mean, W.mean, 0.01); ok(M.windkessel(70, 75, 1.5, 1.5).pp - W.pp < 1 && M.windkessel(70, 75, 1.5, 1.5).dia > W.dia + 30, 'resistance lifts, compliance spreads'); }
  near(M.lvVolume(0, 70, 75), 120, 1e-6); near(M.lvVolume(M.ejection(70), 70, 75), 45, 1e-6); near(M.lvVolume(0.857142, 70, 75), 120, 0.01);
  // wave
  near(M.waveSpeed(5e5, 0.0012, 0.01), 5.32, 1e-3); near(M.waveSpeed(2e6, 0.0012, 0.01) / M.waveSpeed(5e5, 0.0012, 0.01), 2, 1e-12); near(M.reflect(1), 0, 1e-15); near(M.reflect(0.7), 0.1765, 1e-4);
  { const c = 5.32, G = 0.3, h = 1e-6; for (const [x, t] of [[0.2, 0.055], [0.45, 0.115], [0.52, 0.14]]) { const p = (a, b) => M.pulse(a, b, c, G).p, u = (a, b) => M.pulse(a, b, c, G).u, px = (p(x + h, t) - p(x - h, t)) / (2 * h), pt = (p(x, t + h) - p(x, t - h)) / (2 * h), ux = (u(x + h, t) - u(x - h, t)) / (2 * h), ut = (u(x, t + h) - u(x, t - h)) / (2 * h); near((M.RHO * ut + px) / M.TUBE.P, 0, 1e-3); near((pt + M.RHO * c * c * ux) / M.TUBE.P, 0, 1e-2); } }
  for (const b of [0.5, 0.7, 1.6]) { const G = M.reflect(b), c = 5; for (const t of [0.13, 0.14, 0.15]) { const A = M.pulse(M.TUBE.L, t, c, G), B = M.beyond(0, t, c, G); near(A.p, B.p, 1e-9); near(A.u, (b * B.p) / (M.RHO * c), 1e-12); } near(G * G + b * (1 + G) ** 2, 1, 1e-12); }   // pressure and flow continuous, energy conserved
  { const c = 5.32, m = M.cellPath(0.12, c, 0, 0.2).slice(-1)[0][1] - 0.12, u = M.TUBE.P / (M.RHO * c); ok(m > u * M.TUBE.W && m < u * M.TUBE.W * 1.3, 'a cell is carried a little more than the area under the pulse'); ok(m < 0.03, 'centimeters, not decimeters'); }
  // Womersley
  near(M.womersley(0, 0, 0.01), 1, 1e-6); near(M.womersley(0.5, 0, 0.01), 0.75, 1e-6); near(M.womersley(1, 0.7, 12), 0, 1e-9); near(M.j0(1e-6)[0], 1, 1e-9); near(M.alpha(0.012, 70), 16.7, 0.05);
  { const al = 20; near(M.womersley(0, Math.PI / 2, al), 4 / (al * al), 4e-4 * 0.05); near(M.womersley(0, 0, al) * al * al, 0, 0.01); }                                    // plug core, a quarter of a cycle late
  { const al = 6, y = 0.6, h = 1e-3, ph = 0.4, u = (a, b) => M.womersley(a, b, al), lap = (u(y + h, ph) - 2 * u(y, ph) + u(y - h, ph)) / (h * h) + (u(y + h, ph) - u(y - h, ph)) / (2 * h * y), ut = (u(y, ph + h) - u(y, ph - h)) / (2 * h); near(al * al * ut, 4 * Math.cos(ph) + lap, 1e-3); }
  // stenosis: hand calculation at 55%, 10 mm, 50 mL/min
  { const V = 50e-6 / 60 / (Math.PI * 0.0015 ** 2), k = 0.45, a = 1 / (k * k), La = 0.83 * 0.01 + 1.64 * 0.00135, visc = ((32 * La) / 0.003) * (a * a - 1) * 0.004 * V / 0.003 / 133.322, turb = 0.76 * 1060 * (a - 1) ** 2 * V * V / 133.322, d = M.ytDrop(50, 0.55, 0.01); near(d.visc, visc, 1e-9); near(d.turb, turb, 1e-9); near(d.total, 4.39, 0.01); }
  near(M.ytDrop(100, 0.5, 0.01).turb / M.ytDrop(50, 0.5, 0.01).turb, 4, 1e-9); near(M.ytDrop(100, 0.5, 0.01).visc / M.ytDrop(50, 0.5, 0.01).visc, 2, 1e-9); near(M.ytDrop(100, 0, 0.01).total, 0, 1e-12);
  { let p = 1e9; for (let s = 0; s <= 90; s += 5) { const h = M.coronary(s / 100, 0.01, true), r = M.coronary(s / 100, 0.01, false); ok(h.Q <= p + 1e-9 && r.Q <= h.Q + 1e-6, 'flow falls with narrowing; rest never exceeds exertion'); p = h.Q; near(r.Pd, 90 - M.ytDrop(r.Q, s / 100, 0.01).total, 1e-6); } }
  { const r = M.coronary(0.55, 0.01, false), h = M.coronary(0.55, 0.01, true); near(r.Q, 50, 1e-9); near(r.ratio, 0.951, 1e-3); near(h.Q, 140, 0.1); near(h.ratio, 0.79, 1e-3); near(h.Vt, 1.63, 0.005); near(h.Rbed, 85 / 180, 1e-6); ok(M.coronary(0.7, 0.01, false).Q === 50 && M.coronary(0.8, 0.01, false).Q < 40, 'resting flow holds to about three quarters of the diameter'); ok(M.coronary(0.5, 0.01, true).Q < 160, 'flow in exertion suffers from about half'); }
  { const C = M.coronary(0.55, 0.01, true), a = M.axial(0.55, 10, C); near(a[0][1], 90, 0.01); near(a[a.length - 1][1], C.Pd, 0.01); const C3 = M.coronary(0.3, 0.01, true), b = M.axial(0.3, 10, C3); ok(Math.min(...b.map((q) => q[1])) < C3.Pd - 0.3, 'behind a mild narrowing part of the pressure comes back'); }
};
