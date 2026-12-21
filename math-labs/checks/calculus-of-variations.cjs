// Checks for the calculus of variations models (topics/calculus-of-variations.js): cycloid descent times,
// Dido's problem and its multiplier, the length-preserving second variation, and the catenoid between two rings.
module.exports = (M, { ok, near }) => {
  const g = M.GRAV;
  // the cycloid through (pi r, 2r) is reached at th = pi, after pi sqrt(r/g) seconds
  { const r = 0.7, C = M.cycloidThrough(Math.PI * r, 2 * r); near(C.th, Math.PI, 1e-9); near(C.r, r, 1e-9); near(C.T, Math.PI * Math.sqrt(r / g), 1e-9); }
  // the numerical descent time along the cycloid agrees with th sqrt(r/g), and along a line with the closed form
  for (const [X, Y] of [[2, 1], [1, 1.5], [3.6, 0.6]]) {
    const C = M.cycloidThrough(X, Y), tc = M.travel(C.p, C.dp).T; near(tc, C.T, 1e-5);
    const tl = M.travel((s) => [s * X, s * Y], () => [X, Y]).T; near(tl, M.lineTime(X, Y), 1e-5);
    ok(tc < tl, 'cycloid beats the straight line');
    // no quadratic Bezier wire beats the cycloid
    ok([[0.1, 0.9], [0.3, 1.3], [0.05, 0.4], [0.5, 0.5]].every(([a, b]) => { const B = M.bez([a * X, b * Y], X, Y); return M.travel(B.p, B.dp).T > tc - 1e-6; }), 'Bezier wires are slower');
  }
  // tautochrone: from any start on an inverted cycloid, the time to the bottom is pi sqrt(r/g); here: start at rest at the cusp
  { const r = 1.3, C = M.cycloidThrough(Math.PI * r, 2 * r); near(C.T, Math.PI * Math.sqrt(r / g), 1e-9); }
  // Dido: length and area of the arc, R recovered from the length, multiplier dA/dl = R
  for (const R of [1.05, 1.3, 2.2]) {
    near(M.arcR(M.arcLen(R)), R, 1e-9);
    near(M.lengthOf(M.arcDY(R)), M.arcLen(R), 1e-6);
    near(M.simpson(M.arcY(R), -1, 1, 2000), M.arcArea(R), 1e-6);
    const h = 1e-5, dAdl = (M.arcArea(R + h) - M.arcArea(R - h)) / (M.arcLen(R + h) - M.arcLen(R - h)); near(dAdl, R, 1e-5);
  }
  // the semicircle limit: length pi, area pi/2
  near(M.arcLen(1), Math.PI, 1e-12); near(M.arcArea(1), Math.PI / 2, 1e-12);
  // length-preserving variations keep the length and lose area quadratically (second variation negative)
  { const R = M.arcR(2.6);
    for (const shape of [0, 1, 2]) {
      const a = M.isoTrial(R, shape, 0.1), b = M.isoTrial(R, shape, 0.05);
      ok(Math.abs(a.dLen) < 1e-9, 'length preserved'); ok(a.dA < 0 && b.dA < 0, 'area decreases');
      const q = (e) => (M.isoTrial(R, shape, e).dA + M.isoTrial(R, shape, -e).dA) / 2; near(q(0.03) / q(0.015), 4, 0.05);
    }
    ok(M.parabolaOfLength(2.6).area < M.arcArea(R) && M.tentOfLength(2.6).area < M.parabolaOfLength(2.6).area, 'arc beats parabola beats tent'); }
  // catenoid: critical u* solves u tanh u = 1, h_max = 0.6627; both branches satisfy c cosh(h/c) = 1
  near(M.USTAR * Math.tanh(M.USTAR), 1, 1e-12); near(M.HMAX, 0.662743, 1e-5);
  for (const h of [0.2, 0.45, 0.6]) { const s = M.catSolve(h); near(s.stable * Math.cosh(h / s.stable), 1, 1e-9); near(s.unstable * Math.cosh(h / s.unstable), 1, 1e-9); ok(s.stable > s.unstable, 'stable film has the wider neck'); ok(M.catArea(s.stable, h) < M.catArea(s.unstable, h), 'stable film has less area'); }
  ok(M.catSolve(0.7) === null, 'no catenoid beyond h_max');
  // catenoid area formula against direct integration of 2 pi r sqrt(1 + r'^2)
  { const h = 0.4, c = M.catSolve(h).stable, A = M.simpson((z) => 2 * Math.PI * c * Math.cosh(z / c) * Math.cosh(z / c), -h, h, 2000); near(A, M.catArea(c, h), 1e-8); }
  // Goldschmidt crossover: the stable catenoid stops being the global minimum near h = 0.5277
  { let lo = 0.3, hi = M.HMAX; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (M.catArea(M.catSolve(m).stable, m) < M.GOLD) lo = m; else hi = m; } near(lo, 0.5277, 2e-4); }
  // least action for the oscillator: the k = 1 coefficient changes sign at the conjugate point T = pi
  near(M.actionCoef(Math.PI, 1), 0, 1e-12); ok(M.actionCoef(3 * Math.PI / 2, 1) < 0 && M.actionCoef(3 * Math.PI / 2, 2) > 0, 'saddle past the conjugate point');
};
