// Checks for the measure theory models (topics/measure-theory.js): sums, the Cantor set, convergence theorems, Fubini.
module.exports = (M, { ok, near }) => {
  // simple-function integrals increase to 2/3, with error below 2^-n
  for (let n = 0; n < 10; n++) ok(M.sIntegral(n + 1) >= M.sIntegral(n) && 2 / 3 - M.sIntegral(n) <= 2 ** -n && 2 / 3 - M.sIntegral(n) >= 0, `simple functions at level ${n}`);
  near(M.sIntegral(12), 2 / 3, 3e-4);
  // layer-cake formula: integral of fB equals the integral over y of the measure of {fB >= y}
  near(M.simpson((y) => M.meas(M.superlevel(M.fB, y)), 0, 1, 400), M.INT, 2e-3);
  // Cantor set: 2^n intervals of length 3^-n, total (2/3)^n, endpoints and 1/4 survive every stage
  for (const n of [0, 3, 7]) { const iv = M.cantorIntervals(n); near(iv.length, 2 ** n, 0.5); near(M.meas(iv), (2 / 3) ** n, 1e-12); }
  ok([1 / 4, 3 / 4, 1 / 3, 2 / 9].every((x) => M.cantorIntervals(10).some(([a, b]) => x >= a - 1e-12 && x <= b + 1e-12)), '1/4, 3/4, 1/3 and 2/9 lie in the Cantor set');
  ok(!M.cantorIntervals(2).some(([a, b]) => 0.5 >= a && 0.5 <= b), '1/2 is removed at the first stage');
  // Cantor function: c(1/4) = 1/3, c(3/4) = 2/3, c(1/3) = 1/2, monotone, and c(x/3) = c(x)/2
  near(M.cantorFn(0.25), 1 / 3, 1e-9); near(M.cantorFn(0.75), 2 / 3, 1e-9); near(M.cantorFn(1 / 3 + 1e-13), 0.5, 1e-6);
  { let good = true, prev = 0; for (let i = 0; i <= 2000; i++) { const c = M.cantorFn(i / 2000); if (c < prev - 1e-12) good = false; prev = c; } ok(good, 'the Cantor function is nondecreasing'); }
  for (const x of [0.1, 0.37, 0.8]) near(M.cantorFn(x / 3), M.cantorFn(x) / 2, 1e-9);
  near(M.simpson((x) => M.cantorFn(x), 0, 1, 6000), 0.5, 2e-3);   // symmetry c(1-x) = 1 - c(x) gives mean 1/2
  ok(M.ternary(0.25, 6) === '020202', '1/4 = 0.0202..._3');
  // convergence theorems: closed-form integrals against quadrature
  for (const n of [1, 3, 10]) near(M.simpson((x) => M.SEQ[0].f(n, x), 1e-12, 1, 200000), M.SEQ[0].I(n), 2e-3);
  for (const n of [1, 2, 5]) near(M.simpson((x) => M.SEQ[2].f(n, x), 0, 60, 20000), M.SEQ[2].I(n), 1e-6);
  ok([1, 2, 7, 30].every((n) => { for (let i = 0; i <= 400; i++) { const x = i * 0.05; if (Math.abs(M.SEQ[2].f(n, x)) > M.SEQ[2].g(x) + 1e-15) return false; } return true; }), '|e^{-x} cos(x/n)| <= e^{-x}');
  ok(M.SEQ[0].f(4, 0.01) === 4 && M.SEQ[0].f(5, 0.01) === 5 && M.SEQ[0].f(20, 0.01) === 10, 'min(n, x^{-1/2}) increases to x^{-1/2}');
  near(M.simpson((x) => M.SEQ[3].f(4, x), 0, 12, 24000), 1, 1e-3);
  // Fubini: slice integrals match quadrature, both orders agree for x e^{-xy}, and differ by pi/2 for the counterexample
  for (const y of [0.1, 0.5, 1]) near(M.simpson((x) => M.FUB[0].f(x, y), 0, 1, 2000), M.FUB[0].Fx(y), 1e-9);
  near(M.simpson(M.FUB[0].Fx, 0, 1, 2000), M.FUB[0].Ix, 1e-8); near(M.simpson(M.FUB[0].Fy, 0, 1, 2000), M.FUB[0].Iy, 1e-8);
  for (const y of [0.3, 0.7]) near(M.simpson((x) => M.FUB[1].f(x, y), 0, 1, 4000), M.FUB[1].Fx(y), 1e-6);
  for (const x of [0.4, 0.9]) near(M.simpson((y) => M.FUB[1].f(x, y), 0, 1, 4000), M.FUB[1].Fy(x), 1e-6);
  near(M.simpson(M.FUB[1].Fx, 0, 1, 2000), -Math.PI / 4, 1e-9); near(M.FUB[1].Iy - M.FUB[1].Ix, Math.PI / 2, 1e-12);
};
