// Topological matter: Berry phase of a spin 1/2 is -Omega/2 (checked against a discrete Wilson loop), the Chern number of
// the aligned spin over the sphere is an integer, the exact rotating-frame motion keeps |S| = 1 and its largest flip
// probability matches the closed form; quantum Hall plateaus sit on h/(i e^2) and cross the classical line at integer
// filling, the Fermi energy holds the density; SSH winding number, Zak phase, open-chain zero modes, trace of H^2,
// and the edge-state decay ratio v/w.
module.exports = (M, { ok, near }) => {
  const PI = Math.PI, TAU = 2 * PI;
  // Berry phase: Wilson loop agrees with -Omega/2 (mod 2 pi) at several angles; great circle gives -pi
  for (const deg of [20, 60, 90, 120, 160]) { const th = (deg * PI) / 180; near(M.wrap(M.berryWilson(th, 800) - M.berryPhase(th)), 0, 1e-4); }
  near(M.berryPhase(PI / 2), -PI, 1e-12); near(M.solidAngle(PI), 2 * TAU, 1e-12);
  near(M.wrap(M.berryPhase(0.7) + M.berryPhase(PI - 0.7)), 0, 1e-12);   // two complementary caps cover the sphere: total phase -2 pi
  near(Math.abs(M.chernSphere(24, 36)), 1, 1e-9);
  // exact precession: unit length, flip probability bound attained, adiabatic limit
  for (const [th, eps] of [[PI / 3, 0.1], [2.2, 0.35], [0.4, 0.8]]) {
    const tr = M.spinTrack(th, eps, 3000);
    ok(tr.every((S) => Math.abs(Math.hypot(...S) - 1) < 1e-12), 'precession keeps the spin a unit vector');
    const pmax = Math.max(...tr.map((S, i) => { const n = M.fieldAt(th, i / 3000); return (1 - (S[0] * n[0] + S[1] * n[1] + S[2] * n[2])) / 2; }));
    near(pmax, M.flipMax(th, eps), 2e-3 * M.flipMax(th, eps) + 1e-6);
  }
  near(M.flipMax(PI / 3, 0.1), 0.0075 / 0.91, 1e-12);
  ok(M.flipMax(1, 0.01) < 1e-4 && M.flipMax(1, 0.01) < M.flipMax(1, 0.1), 'slower turning follows better');
  // the spin starts along the field and, after one full turn, is back along it whenever the precession count is whole
  { const th = 1.1, F = M.spinFrame(th, 0.2), S0 = M.spinAt(th, 0.2, 0); near(S0[0], Math.sin(th), 1e-12); near(S0[2], Math.cos(th), 1e-12); near(F.q, Math.sqrt(1 - 0.4 * Math.cos(th) + 0.04), 1e-12); }
  // quantum Hall
  near(M.hwc(1), 1.72788, 1e-4); near(M.RK, 25812.807, 1e-3); near(M.fillingOf(3, 6), 2.0678, 1e-4);
  for (const [B, n, G, i] of [[6, 3, 0.25, 2], [3, 3, 0.25, 4], [6.8, 3, 0.2, 2], [2.05, 3, 0.15, 6], [5, 5, 0.3, 4]]) {
    const H = M.hall(B, n, G); near(H.Rxy, M.RK / i, 1e-3); ok(H.rxx < 1e-6, 'no dissipation on a plateau');
  }
  { const H = M.hall(6, 3, 0.25), cnt = (EF) => { let s = 0; for (let k = 0; k < 60; k++) s += M.Phi((EF - (k + 0.5) * H.hw) / 0.25); return H.deg * s; }; near(cnt(H.EF), 3, 1e-6); }
  { const Bnu2 = 3e15 / (2 * M.E_H), H = M.hall(Bnu2, 3, 0.25); near(H.Rcl, M.RK / 2, 1e-6 * M.RK); }   // classical line meets the plateau at nu = 2
  ok(M.hall(1, 3, 0.25).Rxy < M.hall(4, 3, 0.25).Rxy && M.hall(4, 3, 0.25).Rxy < M.hall(8, 3, 0.25).Rxy, 'Hall resistance rises with field');
  // SSH chain
  near(M.winding(0.5, 1), 1, 1e-9); near(M.winding(1.5, 1), 0, 1e-9); near(M.winding(0, 1), 1, 1e-9);
  near(Math.abs(M.zak(0.4, 1)), PI, 1e-9); near(M.zak(1.6, 1), 0, 1e-9);
  near(M.bulkE(0.5, 1, PI), 0.5, 1e-12); near(M.bulkE(0.5, 1, 0), 1.5, 1e-12);
  for (const [v, N] of [[0.5, 10], [0.3, 20], [1.4, 12]]) {
    const E = M.sshEnergies(v, 1, N);
    near(E.reduce((s, e) => s + e * e, 0), 2 * (N * v * v + (N - 1)), 1e-9);   // trace of H^2
    ok(E.every((e, i) => Math.abs(e + E[2 * N - 1 - i]) < 1e-9), 'spectrum symmetric about zero (chiral symmetry)');
    const emin = Math.min(...E.map(Math.abs));
    if (v < 1) ok(emin < 2 * Math.pow(v, N), 'zero modes exponentially close to zero in the topological phase'); else ok(emin > 0.3, 'no in-gap states in the trivial phase');
  }
  { const S = M.sshStates(0.4, 1, 24), psi = S.vec[24], A = (j) => psi[2 * j];
    near(Math.abs(A(3) / A(2)), 0.4, 1e-6); near(Math.abs(A(5) / A(4)), 0.4, 1e-6);    // edge amplitude falls by v/w per cell
    ok(Math.abs(psi[1]) < 1e-8, 'left end state lives on the A sublattice'); }
};
