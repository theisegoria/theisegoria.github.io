// Polarization and coherence: wave plates are unitary and keep S1^2+S2^2+S3^2 = S0^2; a quarter-wave plate gives psi = phi,
// chi = theta - phi; a half-wave plate rotates linear light to 2 phi - theta; two quarter-wave plates make a half-wave plate;
// crossed polarizers pass nothing and Malus's law holds; the worked example is reproduced. Calcite: n(0) = no, n(90) = ne,
// the walk-off vanishes on and across the axis, its maximum agrees with the closed form at tan th = ne/no, and the ray is
// normal to the index ellipse. Michelson: visibility 1 at zero path, the Gaussian law, the sodium beat minimum of 1/3,
// and the closed-form intensity agrees with a brute-force sum over the spectrum.
module.exports = (M, { ok, near }) => {
  const D = Math.PI / 180;
  for (const [th, G, phi] of [[30, 0.25, 20], [12, 0.37, 141], [77, 0.81, 5], [0, 0.5, 90]]) {
    const B = M.bench(th, G, phi); near(B.S0, 1, 1e-12); near(B.S1 ** 2 + B.S2 ** 2 + B.S3 ** 2, B.S0 ** 2, 1e-12);
    const W = M.retarder(2 * Math.PI * G, phi * D), U = M.mm(W, [[M.C.conj(W[0][0]), M.C.conj(W[1][0])], [M.C.conj(W[0][1]), M.C.conj(W[1][1])]]);
    near(U[0][0][0], 1, 1e-12); near(U[1][1][0], 1, 1e-12); near(Math.hypot(...U[0][1]), 0, 1e-12);
  }
  for (const [th, phi] of [[30, 20], [70, 40], [5, 40]]) { const B = M.bench(th, 0.25, phi); near(B.psi / D, phi, 1e-9); near(B.chi / D, th - phi, 1e-9); }
  for (const [th, phi] of [[10, 40], [30, 75], [60, 100]]) { const B = M.bench(th, 0.5, phi); near(Math.abs(B.chi), 0, 1e-9); const want = (((2 * phi - th) % 180) + 180) % 180; near(B.psi / D, want, 1e-9); }
  { const q = M.retarder(Math.PI / 2, 0.3), H = M.mm(q, q), h = M.retarder(Math.PI, 0.3); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { near(H[i][j][0], h[i][j][0], 1e-12); near(H[i][j][1], h[i][j][1], 1e-12); } }
  { const E = M.mv(M.polarizer(Math.PI / 2), M.linear(0)); near(M.C.abs2(E[0]) + M.C.abs2(E[1]), 0, 1e-24);
    const a = 0.7, E2 = M.mv(M.polarizer(a), M.linear(0)); near(M.C.abs2(E2[0]) + M.C.abs2(E2[1]), Math.cos(a) ** 2, 1e-12); }
  { const B = M.bench(45, 0.25, 0); near(B.S3, 1, 1e-12); const f0 = M.field(B.E, 0), f1 = M.field(B.E, -0.1); ok(f0[0] * f1[1] - f0[1] * f1[0] > 0, 'S3 > 0 turns x towards y as time goes on'); }
  { const B = M.bench(30, 0.25, 20); near(B.E[0][0], 0.925, 1e-3); near(B.E[0][1], -0.059, 1e-3); near(B.E[1][0], 0.337, 1e-3); near(B.E[1][1], 0.163, 1e-3); near(B.S1, 0.720, 1e-3); near(B.S2, 0.604, 1e-3); near(B.S3, 0.342, 1e-3); near(B.ratio, 0.176, 1e-3); }
  // calcite
  near(M.uniaxial(0).n, M.CAL.no, 1e-12); near(M.uniaxial(90).n, M.CAL.ne, 1e-12); near(M.uniaxial(0).rho, 0, 1e-12); near(M.uniaxial(90).rho, 0, 1e-12);
  { const u = M.uniaxial(44.6); near(u.n, 1.5665, 1e-4); near(u.rhoDeg, 6.23, 0.005); near(20 * Math.tan(u.rho), 2.18, 0.005); }
  { const w = M.walkMax(); near(w.th / D, 41.87, 0.01); near(w.rho / D, 6.26, 0.005); let best = 0; for (let t = 0; t <= 90; t += 0.01) best = Math.max(best, M.uniaxial(t).rho); near(best, w.rho, 1e-6); }
  for (const t of [20, 44.6, 70]) { // the ray is normal to the ellipse k_c^2/no^2 + k_p^2/ne^2 = 1 at k = n (cos t, sin t)
    const u = M.uniaxial(t), th = t * D, kc = u.n * Math.cos(th), kp = u.n * Math.sin(th); near(kc * kc / M.CAL.no ** 2 + kp * kp / M.CAL.ne ** 2, 1, 1e-12);
    near(Math.atan2(kp / M.CAL.ne ** 2, kc / M.CAL.no ** 2), u.thr, 1e-12); }
  { const X = M.crystal(44.6, 20, 0, 30); near(X.Ie, 0.75, 1e-12); near(X.Io + X.Ie, 1, 1e-12); }
  // Michelson
  for (const s of M.SRC) near(M.visibility(s, 0), 1, 1e-12);
  { const s = M.SRC[2], Lc = M.lineParams(s)[0].Lc; near(Lc, 29.81, 0.01); for (const d of [5, 13.15, 20, 30]) near(M.visibility(s, d), Math.exp(-(Math.PI ** 2 / (4 * Math.LN2)) * (d / Lc) ** 2), 1e-12); near(M.visibility(s, 0.4412 * Lc), 0.5, 1e-3); }
  { const s = M.SRC[1], P = M.lineParams(s), beat = 1 / Math.abs(P[0].sig - P[1].sig); near(beat, 588.6, 0.5); near(M.visibility(s, beat / 2), 1 / 3, 1e-3); near(M.visibility(s, beat), 1, 1e-3); }
  for (const [k, d] of [[1, 37.3], [2, 9.1], [3, 1.3], [3, 2.2]]) near(M.intensity(M.SRC[k], d), M.intensitySum(M.SRC[k], d), 1e-6);
  { const s = M.SRC[3]; let lo = 9, hi = -9; for (let d = -0.5; d <= 0.5; d += 0.001) { const I = M.intensity(s, d); lo = Math.min(lo, I); hi = Math.max(hi, I); } ok(hi > 1.99 && lo < 0.3, 'white-light fringes are deep at zero path'); ok(M.visibility(s, 8) < 0.01, 'and gone 8 micrometres away'); }
};
