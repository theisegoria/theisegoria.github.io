// Power transformers: limb fluxes sum to zero and the yokes satisfy flux continuity; the EMF equation V = 4.44 f N Phi
// and the worked example; turns ratio and ampere-turn balance; taps; transmission loss is 3 I^2 R, scales as 1/V^2 and
// reproduces the worked example; core steel: the loop area equals the hysteresis plus eddy energy per cycle, losses
// scale as f B^1.6 and f^2 d^2 B^2, and the third harmonic grows near saturation.
module.exports = (M, { ok, near }) => {
  for (let th = 0; th < 360; th += 7) { const E = M.trafo(th, 0, 1); near(E.sum, 0, 1e-15); near(E.yokeR, E.phi[0] + E.phi[1], 1e-15); near(E.phi[0] ** 2 + E.phi[1] ** 2 + E.phi[2] ** 2, 1.5 * E.Phim ** 2, 1e-15); }
  { const E = M.trafo(30, 0, 1); near(E.vt, 14.1026, 1e-4); near(E.Phim, 0.06348, 1e-5); near(4.44 * 50 * 780 * E.Phim, 11000, 15); near(E.Bp, 1.587, 1e-3); near(E.phi[0], 0.05498, 1e-5); near(E.phi[1], 0, 1e-15); near(E.phi[2], -0.05498, 1e-5);
    near(E.V2ph, 239.74, 0.01); near(E.V2l, 415.25, 0.01); near(E.I1l, 52.486, 1e-3); near(E.I1w, 30.303, 1e-3); near(E.I2, 1390.4, 0.1); near(E.AT1, E.AT2, 1e-9); near(E.AT1, 23636.4, 0.1); near(E.V2l * E.I2 * Math.sqrt(3), 1e6, 1e-6); }
  near(M.trafo(0, 2, 1).V2l, 395.47, 0.01); near(M.trafo(0, -2, 1).V2l, 437.10, 0.01); ok(M.trafo(0, 1).Bp < M.trafo(0, 0).Bp && M.trafo(0, -1).Bp > M.trafo(0, 0).Bp, 'more turns, less flux');
  // transmission
  { const r = M.line(500, 330, 200); near(r.R, 7, 1e-12); near(r.I, 920.8, 0.1); near(r.loss / 1e6, 17.81, 0.01); near(r.frac, 0.0356, 1e-4);
    near(M.line(500, 500, 200).I, 607.7, 0.1); near(M.line(500, 500, 200).loss / 1e6, 7.76, 0.01); near(M.line(500, 132, 200).I, 2302.0, 0.1); near(M.line(500, 132, 200).frac, 0.2226, 1e-4); near(M.line(500, 11, 200).I / 1000, 27.62, 0.01);
    near(M.line(800, 165, 150).loss / M.line(800, 330, 150).loss, 4, 1e-9); near(M.line(1000, 220, 300).loss / M.line(500, 220, 300).loss, 4, 1e-9); near(M.line(500, 220, 400).loss / M.line(500, 220, 200).loss, 2, 1e-9);
    near(r.delivered + r.loss, 5e8, 1e-3); }
  // core steel
  near(M.Han(1.9), 1000, 1e-9); ok(M.Han(1.0) > 14 && M.Han(1.0) < 17 && M.Han(1.7) > 30 && M.Han(1.7) < 40 && M.Han(1.8) > 100, 'magnetization curve has realistic values for grain-oriented steel');
  for (const [Bp, f, t] of [[1.6, 50, 0.27], [1.8, 60, 0.35], [1.2, 400, 0.18]]) {
    const C = M.core(Bp, f, t), n = 20000; let area = 0;
    for (let k = 0; k < n; k++) { const w0 = (k / n) * 2 * Math.PI, w1 = ((k + 1) / n) * 2 * Math.PI; area += 0.5 * (C.H(w0) + C.H(w1)) * (C.B(w1) - C.B(w0)); }
    near((area * f) / M.STEEL.rho, C.Pt, 1e-4 * C.Pt);
    near(C.Pe, (Math.PI ** 2 * M.STEEL.sigma * (t * 1e-3) ** 2 * f * f * Bp * Bp) / (6 * M.STEEL.rho), 1e-12);
  }
  { const a = M.core(1.6, 50, 0.27), b = M.core(1.6, 100, 0.27), c = M.core(1.6, 50, 0.54), d = M.core(0.8, 50, 0.27);
    near(b.Ph / a.Ph, 2, 1e-12); near(b.Pe / a.Pe, 4, 1e-12); near(c.Pe / a.Pe, 4, 1e-12); near(a.Ph / d.Ph, Math.pow(2, 1.6), 1e-12);
    near(a.Ph, 0.5096, 1e-4); near(a.Pe, 0.2090, 1e-4); near(a.ipk, 0.0999, 2e-4); near(a.irms, 0.0711, 2e-4); near(a.Hq, 21.87, 0.01);
    ok(M.core(1.8, 50, 0.27).h3 > 0.3 && a.h3 < 0.01, 'third harmonic grows near saturation'); near(M.core(1.8, 50, 0.27).ipk / a.ipk, 3.82, 0.02); near(M.core(1.6, 400, 0.27).Pe, 13.38, 0.01); }
};
