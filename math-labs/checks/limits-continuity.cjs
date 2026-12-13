// Continuity and the Riemann integral. Images of intervals: x^3 - 3x on closed and open intervals (extreme values at the
// turning points +-1 and at the ends, attained or not), the fractional part (sup 1 never attained, gaps), 1/x (unbounded
// when the interval reaches 0) and sin(1/x) ([-1,1] near 0, a closed interval away from it), all compared with dense
// sampling; solutions of f(x) = c satisfy the equation and their number matches a sign-change count. Uniform continuity:
// the best delta for x^2, 1/x and sqrt x agrees with a brute-force scan, the uniform delta equals the closed forms
// R - sqrt(R^2 - eps), eps/(R(R - eps)) and eps^2, and the Lipschitz-pruned scan for sin(x^2) agrees with a fine grid.
// Darboux sums: U - L = 1.6/n (smooth, 4 | n), 0.5/n (step), the sums bracket the integral, Thomae's smallest
// denominators agree with brute-force enumeration of fractions, U_n -> 0 for Thomae, U - L = 1 for Dirichlet.
module.exports = (M, { ok, near, values }) => {
  // 1. images
  { const im = M.image(0, -0.6, 2, false); ok(im.length === 1 && im[0].hc && im[0].lc, 'closed interval: both extremes attained'); near(im[0].hi, 2, 1e-12); near(im[0].lo, -2, 1e-12); near(im[0].xh, 2, 1e-12); near(im[0].xl, 1, 1e-12); }
  { const im = M.image(0, -0.6, 2, true)[0]; ok(!im.hc && im.lc, 'open (-0.6, 2): sup 2 approached at the end, min -2 attained at 1'); }
  { const im = M.image(0, -1.5, 1.5, true)[0]; ok(im.hc && im.lc, 'open (-1.5,1.5) contains both turning points'); near(im.hi - im.lo, 4, 1e-12); }
  { const im = M.image(1, 0, 2, false); ok(im.length === 1 && im[0].lo === 0 && Math.abs(im[0].hi - 1) < 1e-12 && im[0].lc && !im[0].hc, 'frac on [0,2]: [0,1), sup not attained'); }
  { const im = M.image(1, 0.8, 1.2, false); ok(im.length === 2, 'frac on [0.8,1.2] has a gap'); near(im[0].hi, 0.2, 1e-12); near(im[1].lo, 0.8, 1e-12); ok(M.solve(1, 0.5, 0.8, 1.2, false).n === 0, 'no solution of frac x = 0.5 between f(a) = 0.8 and f(b) = 0.2'); }
  { const im = M.image(2, -1, 1, false); ok(im[0].lo === -Infinity && im[im.length - 1].hi === Infinity, '1/x on [-1,1] is unbounded'); ok(im.some((iv) => iv.lo === 0 && iv.hi === 0), 'f(0) = 0 is in the image'); }
  { const im = M.image(2, 0.5, 2, true)[0]; near(im.lo, 0.5, 1e-12); near(im.hi, 2, 1e-12); ok(!im.lc && !im.hc, '1/x on (0.5,2): (0.5,2)'); }
  { const im = M.image(3, 0, 1, true); ok(im.length === 1 && im[0].lo === -1 && im[0].hi === 1 && im[0].lc && im[0].hc, 'sin(1/x) on (0,1): [-1,1] attained'); near(Math.sin(1 / im[0].xh), 1, 1e-12); near(Math.sin(1 / im[0].xl), -1, 1e-12); ok(im[0].xh > 0 && im[0].xh < 1 && im[0].xl > 0 && im[0].xl < 1, 'attaining points lie in I'); }
  { const im = M.image(3, -1, -0.2, false); ok(im[0].xh < 0 || im[0].xl < 0, 'negative side'); }
  // dense sampling: every sampled value lies in the computed image, and the image's ends are approached
  const inImg = (im, y) => im.some((iv) => (y > iv.lo - 1e-9 && y < iv.hi + 1e-9));
  for (const [fi, a, b, open] of [[0, -1.7, 0.4, false], [0, 0.3, 1.9, true], [1, -1.3, 0.7, false], [1, 0.25, 0.75, true], [2, -2, -0.3, false], [2, 0.2, 1.7, true], [3, 0.1, 0.9, false], [3, -2, -0.05, true], [3, 0.3, 2, false]]) {
    const im = M.image(fi, a, b, open), f = M.FE[fi].f; let lo = Infinity, hi = -Infinity, bad = 0;
    for (let i = 1; i < 200000; i++) { const x = a + ((b - a) * i) / 200000, y = f(x); if (!inImg(im, y)) bad++; lo = Math.min(lo, y); hi = Math.max(hi, y); }
    ok(bad === 0, `sampled values lie in the image (${fi}, ${a}, ${b})`);
    near(hi, im[im.length - 1].hi, 2e-4); near(lo, im[0].lo, 2e-4);
  }
  // solutions
  for (const c of [-2.5, -1.3, 0, 0.7, 1.999, 2.6]) { const s = M.solve(0, c, -2, 2, false); for (const x of s.xs) near(x ** 3 - 3 * x, c, 1e-9); let ch = 0; for (let i = 0; i < 40000; i++) { const x0 = -2 + (i - 0.37) * 1e-4, x1 = x0 + 1e-4; if ((x0 ** 3 - 3 * x0 - c) * (x1 ** 3 - 3 * x1 - c) < 0) ch++; } if (Math.abs(c) < 1.99) ok(ch === s.n, `cubic root count at c = ${c}`); }
  values(M.solve(0, 1, -0.6, 2, false).xs.map((x) => Math.round(x * 1e6)), [-347296, 1879385]);
  for (const c of [-0.9, 0.3, 0.99]) { const s = M.solve(3, c, 0.05, 2, false); for (const x of s.xs) near(Math.sin(1 / x), c, 1e-9); let ch = 0; for (let i = 0; i < 400000; i++) { const x0 = 0.05 + i * (1.95 / 400000), x1 = x0 + 1.95 / 400000; if ((Math.sin(1 / x0) - c) * (Math.sin(1 / x1) - c) < 0) ch++; } ok(ch === s.n, `sin(1/x) root count at c = ${c}`); }
  ok(M.solve(3, 0.4, -0.5, 0.5, false).n === Infinity, 'infinitely many solutions near 0');
  // 2. uniform continuity
  const brute = (fi, x0, eps, R) => { const F = M.FU[fi], [lo, hi] = F.dom(R), f0 = F.f(x0); let best = Infinity; for (let i = 1; i <= 400000; i++) { const s = i * 1e-5; for (const x of [x0 + s, x0 - s]) if (x >= lo && x <= hi && Math.abs(F.f(x) - f0) >= eps) best = Math.min(best, s); if (best < Infinity) break; } return best; };
  for (const [fi, x0, eps, R] of [[0, 1.3, 0.4, 3], [0, 0.2, 0.3, 2], [1, 0.6, 0.5, 3], [1, 2.2, 0.2, 2], [2, 0.05, 0.3, 4], [2, 2.5, 0.6, 4], [3, 1.7, 0.25, 3], [3, 3.6, 0.5, 4]]) {
    const d = M.deltaAt(fi, x0, eps, R).d, bf = brute(fi, x0, eps, R); ok(Number.isFinite(d) === Number.isFinite(bf), 'finite delta agrees'); if (Number.isFinite(d)) near(d, bf, 1.1e-5);
  }
  for (const [eps, R] of [[0.4, 3], [0.1, 4], [1, 1]]) { const C = M.deltaCurve(0, eps, R, 2000); near(C.inf, R - Math.sqrt(R * R - eps), 1e-12); near(Math.min(...C.pts.map((p) => p[1])), C.inf, 1e-3); near(M.deltaAt(0, Math.sqrt(R * R - eps), eps, R).d, C.inf, 1e-9); }
  for (const [eps, R] of [[0.4, 3], [0.2, 1.5], [0.9, 4]]) { const C = M.deltaCurve(1, eps, R, 4000); near(C.inf, eps / (R * (R - eps)), 1e-12); near(Math.min(...C.pts.map((p) => p[1])), C.inf, 1e-3 * C.inf + 1e-9); }
  ok(M.uniformDelta(1, 1, 1) === Infinity, '1/x on [1,3] with eps = 1: every delta works');
  for (const R of [1, 2.5, 4]) { const C = M.deltaCurve(2, 0.3, R, 3000); near(C.inf, 0.09, 1e-12); near(Math.min(...C.pts.map((p) => p[1])), 0.09, 1e-9); }
  { const a = M.deltaCurve(3, 0.3, 2).inf, b = M.deltaCurve(3, 0.3, 4).inf; ok(b < a, 'sin(x^2): the uniform delta shrinks as R grows'); ok(b * 2 * 4 > 0.3 * 0.9, 'and stays above eps / sup|f\'|'); }
  // 3. Darboux sums
  for (const n of [4, 8, 20, 64, 120]) { const r = M.darboux(0, n); near(r.U - r.L, 1.6 / n, 1e-12); ok(r.L <= 0.5 && r.U >= 0.5, 'sums bracket 1/2'); }
  for (const n of [1, 7, 33, 100]) { const r = M.darboux(1, n); near(r.U - r.L, 0.5 / n, 1e-12); ok(r.L <= M.FD[1].I + 1e-12 && r.U >= M.FD[1].I - 1e-12, 'step: sums bracket the integral'); }
  for (const n of [1, 5, 12, 37]) for (let k = 0; k < n; k++) { let best = Infinity; for (let q = 1; q <= n; q++) for (let p = 0; p <= q; p++) if (p * n >= k * q && p * n <= (k + 1) * q) best = Math.min(best, q); ok(best === M.minDen(k, n), `smallest denominator in [${k}/${n}, ${k + 1}/${n}]`); }
  near(M.thomae(6, 8), 0.25, 1e-15);
  { const u = [1, 10, 40, 120].map((n) => M.darboux(2, n).U); ok(u[0] === 1 && u[1] > u[2] && u[2] > u[3] && u[3] < 0.13 && M.darboux(2, 1000).U < 0.04, 'Thomae: U_n decreases towards 0'); ok(M.darboux(2, 120).L === 0, 'Thomae: L = 0'); }
  for (const n of [1, 9, 120]) { const r = M.darboux(3, n); near(r.U, 1, 1e-12); near(r.L, 0, 1e-12); }
};
