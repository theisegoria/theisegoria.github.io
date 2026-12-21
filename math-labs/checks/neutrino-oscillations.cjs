// Neutrino oscillations: two-flavor probability and its first maximum, the flavor-sphere precession reproduces it and keeps
// unit length; the PMNS matrix is unitary, probabilities from each flavor add to 1 for neutrinos and antineutrinos, survival
// is CP-blind, CPT holds (P(a->b) = Pbar(b->a)), the Jarlskog invariant matches its closed form, and with theta13 = 0 the
// e-mu sector reduces to the two-flavor formula; MSW: resonance at x = cos 2theta gives maximal mixing, the dense and
// vacuum limits of P_ee, and the published solar numbers (P_ee ~ 0.33 for boron-8, ~0.56 for pp).
module.exports = (M, { ok, near }) => {
  const PI = Math.PI, N = M.NUFIT;
  near(M.firstMax(2.5e-3), 495.94, 0.01); near(M.P2(PI / 4, 2.5e-3, M.firstMax(2.5e-3)), 1, 1e-12); near(M.P2(0.3, 1e-3, 0), 0, 1e-15);
  for (const [th, LE] of [[0.3, 200], [0.7, 777], [1.2, 1500]]) { const s = M.bloch(th, 2.5e-3, LE); near(Math.hypot(...s), 1, 1e-12); near((1 - s[2]) / 2, M.P2(th, 2.5e-3, LE), 1e-12); }
  for (const d of [0, 1.1, PI, 4.7]) {
    const U = M.pmns(N.s12, N.s23, N.s13, d);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { let re = 0, im = 0; for (let k = 0; k < 3; k++) { re += U[i][k][0] * U[j][k][0] + U[i][k][1] * U[j][k][1]; im += U[i][k][1] * U[j][k][0] - U[i][k][0] * U[j][k][1]; } near(re, i === j ? 1 : 0, 1e-12); near(im, 0, 1e-12); }
    for (const ord of [0, 1]) for (const LE of [300, 2700, 40000]) for (const anti of [false, true]) for (let a = 0; a < 3; a++) {
      const m = M.masses(ord); near(M.prob3(U, a, 0, LE, m, anti) + M.prob3(U, a, 1, LE, m, anti) + M.prob3(U, a, 2, LE, m, anti), 1, 1e-12);
    }
    const m = M.masses(0); near(M.prob3(U, 1, 1, 500, m) - M.prob3(U, 1, 1, 500, m, true), 0, 1e-12);
    near(M.prob3(U, 1, 0, 500, m), M.prob3(U, 0, 1, 500, m, true), 1e-12);
    const s12 = Math.sqrt(N.s12), c12 = Math.sqrt(1 - N.s12), s23 = Math.sqrt(N.s23), c23 = Math.sqrt(1 - N.s23), s13 = Math.sqrt(N.s13), c13 = Math.sqrt(1 - N.s13);
    near(Math.abs(M.jarlskog(U)), Math.abs(s12 * c12 * s23 * c23 * s13 * c13 * c13 * Math.sin(d)), 1e-12);
  }
  { const U = M.pmns(0.3, 0.5, 0, 0), th = Math.asin(Math.sqrt(0.3)), m = [0, 7.5e-5, 2.5e-3]; for (const LE of [1000, 15000, 33000]) near(M.prob3(U, 0, 1, LE, m) + M.prob3(U, 0, 2, LE, m), M.P2(th, 7.5e-5, LE), 1e-12); }
  { const U = M.pmns(N.s12, N.s23, N.s13, 3 * PI / 2), m = M.masses(0); ok(M.prob3(U, 1, 0, 295 / 0.6, m) > M.prob3(U, 1, 0, 295 / 0.6, m, true), 'delta = 270 deg favours neutrino appearance'); near(M.prob3(U, 1, 0, 295 / 0.6, m), 0.0606, 3e-4); }
  // MSW
  const th = Math.asin(Math.sqrt(0.307));
  { const mm = M.matter(th, Math.cos(2 * th)); near(mm.c2m, 0, 1e-12); near(mm.thm, PI / 4, 1e-12); }
  near(M.matter(th, 0).thm, th, 1e-12); ok(M.matter(th, 1e4).thm > PI / 2 - 1e-3, 'dense matter: theta_m -> 90 deg');
  near(M.pee(th, 0), 1 - 0.5 * Math.sin(2 * th) ** 2, 1e-12); near(M.pee(th, 1e6), 0.307, 1e-5);
  near(M.pee(th, M.xOf(10, 100, 7.5e-5)), 0.3316, 2e-4); near(M.pee(th, M.xOf(0.3, 100, 7.5e-5)), 0.5641, 2e-4);
  near(M.rhoRes(th, 10, 7.5e-5), 18.97, 0.02); ok(M.gammaAd(th, 10, 7.5e-5) > 1000, 'solar passage adiabatic');
  near(M.xOf(10, M.rhoRes(th, 10, 7.5e-5), 7.5e-5), Math.cos(2 * th), 1e-12);
};
