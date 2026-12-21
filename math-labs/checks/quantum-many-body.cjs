// Many-body quantum physics: Bose functions against their series and zeta values; the uniform gas (T_c = 0.4361 e_F,
// Sommerfeld, the T = 0 Fermi energy 3/5, the classical limit, E = 0.770 N kT (T/T_c)^{3/2} below T_c, particle number
// conserved by every mu); the trap (T_c in nK, N_th = N (T/T_c)^3, phase-space density zeta(3/2), the line density
// integrates to N, continuity at T_c); two particles (normalization, the Pauli hole, numerics against the closed form,
// the x0 -> 0 limits 1 and 3, and indistinguishability fading as the packets separate).
module.exports = (M, { ok, near }) => {
  const { polylog, polylogSeries, ZETA } = M, PI = Math.PI;
  // Bose functions: the expansion near z = 1 matches the series, and g_s(1) = zeta(s)
  for (const s of [1.5, 2.5, 3]) { near(polylog(s, 1), ZETA[s], 1e-12); for (const z of [0.6, 0.8, 0.95, 0.999]) near(polylog(s, z), polylogSeries(s, z, 400000), 2e-6); }
  near(polylog(3, 0.5), 0.5372131936080402, 1e-12); near(polylog(1.5, 0.3), 0.3 + 0.09 / 2 ** 1.5 + 0.027 / 3 ** 1.5 + 0.0081 / 8 + 0.00243 / 5 ** 1.5 + 0.000729 / 6 ** 1.5 + 0.0002187 / 7 ** 1.5, 2e-5);
  // the uniform gas
  near(M.TC, 0.436066, 1e-5);
  for (const t of [0.02, 0.04, 0.06]) near(M.fermi(t).mu, 1 - (PI * PI * t * t) / 12 - (PI ** 4 * t ** 4) / 80, 5e-7);   // Sommerfeld to fourth order
  near(M.fermi(0.02).E, 0.6 + (PI * PI * 0.02 * 0.02) / 4, 5e-5);                    // E/N = (3/5) e_F (1 + 5 pi^2 t^2 / 12)
  for (const t of [0.3, 0.8, 1.5]) { const F = M.fermi(t), B = M.bose(t), C = M.boltz(t); near(M.fdInt(F.mu, t), 1, 1e-9); near(C.E, 1.5 * t, 1e-12); ok(F.E > C.E && C.E > B.E, 'fermions carry more energy than a classical gas, bosons less'); if (t > M.TC) near((3 * Math.sqrt(PI) / 4) * t ** 1.5 * polylog(1.5, B.z), 1, 1e-9); }
  { const t = 0.3, B = M.bose(t); near(B.n0, 1 - (t / M.TC) ** 1.5, 1e-12); near(B.E / t, 1.5 * (ZETA[2.5] / ZETA[1.5]) * (t / M.TC) ** 1.5, 1e-9); near(1.5 * ZETA[2.5] / ZETA[1.5], 0.770, 1e-3); }
  // hot and dilute: mu/kT differs from the classical value by the first virial correction, +z/2^{3/2} for fermions, -z/2^{3/2} for bosons
  { const t = 8, F = M.fermi(t), C = M.boltz(t), B = M.bose(t); near((F.mu - C.mu) / t, C.z / 2 ** 1.5, 2e-4); near((C.mu - B.mu) / t, C.z / 2 ** 1.5, 2e-4); }
  ok(M.bose(M.TC * 1.0001).z > 0.999 && M.bose(0.5).mu < 0, 'mu of the Bose gas reaches zero at T_c and is negative above it');
  near(M.occ(0, 0.5, 0.5, 0.1), 0.5, 1e-12); near(M.occ(1, 1, 0, 1), 1 / (Math.E - 1), 1e-12);
  // the trap
  { const S = M.trap(1e5, 150, 100); near(S.TcnK, 209.507, 0.01); near(S.frac, 1 - (150 / S.TcnK) ** 3, 1e-12); near(S.Nth, S.kTw ** 3 * ZETA[3], 1e-6 * S.N); near(S.psd, ZETA[1.5], 1e-12); near(S.aho * 1e6, 1.0784, 1e-3); near(S.sigma * 1e6, 6.029, 2e-3);
    let tot = 0; const h = S.sigma / 80; for (let x = -14 * S.sigma; x < 14 * S.sigma; x += h) tot += (M.lineTh(S, x + h / 2) + M.line0(S, x + h / 2)) * h; near(tot / S.N, 1, 1e-5); }
  { const S = M.trap(1e5, 400, 100); ok(S.N0 === 0 && S.z < 1 && S.psd < ZETA[1.5], 'no condensate above T_c'); near(S.kTw ** 3 * polylog(3, S.z), 1e5, 1); }
  { const a = M.trap(2e5, 100, 100), b = M.trap(1e5, 100, 100); near(a.TcnK / b.TcnK, Math.cbrt(2), 1e-12); const c = M.trap(1e5, 100, 200); near(c.TcnK / b.TcnK, 2, 1e-12); }
  { const Tc = M.trap(1e5, 1, 100).TcnK, lo = M.trap(1e5, Tc * 0.9999, 100), hi = M.trap(1e5, Tc * 1.0001, 100); ok(lo.frac < 1e-3 && hi.z > 0.995, 'condensate fraction continuous at T_c'); }
  // two particles
  for (const [x0, th] of [[1.2, PI / 2], [0.4, 0.7], [1.8, 0]]) {
    const P = M.packets(x0, th);
    near(P.ov2, Math.exp(-2 * x0 * x0), 1e-12);
    near(M.joint(2, 0.37, 0.37, P), 0, 1e-15); near(M.joint(1, 0.37, -0.81, P), M.joint(1, -0.81, 0.37, P), 1e-15); near(M.joint(2, 0.37, -0.81, P), M.joint(2, -0.81, 0.37, P), 1e-15);
    for (const s of [0, 1, 2]) { const R = M.separation(s, x0, th, 241, 9, 220, 7.5); near(R.norm, 1, 1e-6); near(R.msep, M.msepExact(s, x0, th), 2e-4); }
  }
  near(M.msepExact(0, 1.2, PI / 2), 1, 1e-12); near(M.msepExact(1, 1.2, PI / 2), 0.69385, 1e-4); near(M.msepExact(2, 1.2, PI / 2), 1.34257, 1e-4);
  near(M.msepExact(2, 1e-3, 0.4), 3, 1e-5); near(M.msepExact(1, 1e-3, 0.4), 1, 1e-5);
  ok(Math.abs(M.msepExact(1, 3, 0) - M.msepExact(0, 3, 0)) < 1e-5 && Math.abs(M.msepExact(2, 3, 0) - M.msepExact(0, 3, 0)) < 1e-5 && Math.abs(M.msepExact(2, 1, 0) - M.msepExact(0, 1, 0)) > 0.1, 'far apart, bosons and fermions look distinguishable');
  for (const th of [0, 0.5, 1.3, PI / 2]) near(M.msepExact(0, 1.5, th), 1 + 4 * 1.5 * 1.5 * Math.cos(th) ** 2, 1e-12);
};
