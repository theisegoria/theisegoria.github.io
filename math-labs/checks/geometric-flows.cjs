// Geometric flows. (1) Curve shortening: a circle keeps r^2 = r0^2 - 2t; every embedded curve loses area at the constant rate
// 2 pi, so it vanishes at A0 / 2 pi; its length falls, its roundness 4 pi A / L^2 tends to 1, its total curvature stays 2 pi and
// it never crosses itself. (2) Mean curvature flow: a sphere keeps R^2 = R0^2 - 4t; a cylinder-like neck closes with r^2 falling
// at the rate 2; thin necks pinch, thick ones do not, and a fat dumbbell inside a sphere is gone before the sphere is.
// (3) Ricci flow: a round sphere stays round; area falls at the rate 8 pi; the integral of K stays 4 pi; the least
// curvature never falls, and the normalized curvature tends to 1 everywhere; |d rho / ds| stays below 1, so the surface can be drawn in space.
module.exports = (M, { ok, near }) => {
  const PI = Math.PI;
  { const C = M.shorten(M.polar(Array(90).fill(1.3)), { frames: 40 }); let bad = 0;
    for (const f of C.F.slice(0, 36)) for (let i = 0; i < f.x.length; i += 20) bad = Math.max(bad, Math.abs(Math.hypot(f.x[i], f.y[i]) - Math.sqrt(C.A0 / PI - 2 * f.t)));
    ok(bad < 0.01, `circle: r^2 = r0^2 - 2t (worst ${bad.toFixed(4)})`); near(C.T, C.A0 / (2 * PI), 1e-12); }
  M.SHAPES.forEach((S, k) => {
    const C = M.shorten(M.smooth(S, 16), { n: k === 2 ? 300 : 180 }); let worst = 0, grow = 0, turn = 0;
    C.F.slice(0, -3).forEach((f, i, a) => { worst = Math.max(worst, Math.abs(f.A - (C.A0 - 2 * PI * f.t)) / C.A0); if (i && f.L > a[i - 1].L + 1e-9) grow++; let s = 0; const n = f.x.length; for (let j = 0; j < n; j++) { const p = (j + n - 1) % n, q = (j + 1) % n; s += (f.k[j] * (Math.hypot(f.x[j] - f.x[p], f.y[j] - f.y[p]) + Math.hypot(f.x[q] - f.x[j], f.y[q] - f.y[j]))) / 2; } turn = Math.max(turn, Math.abs(s - 2 * PI)); });
    ok(worst < 0.02, `shape ${k}: area falls at the rate 2 pi (worst ${(100 * worst).toFixed(2)}% of A0)`); ok(grow === 0, `shape ${k}: length never grows`); ok(turn < 1e-9, `shape ${k}: total curvature 2 pi`);
    const e = C.F[C.F.length - 4]; ok(e.R > 0.995 && C.F[0].R < 0.75, `shape ${k}: roundness ${C.F[0].R.toFixed(2)} to ${e.R.toFixed(4)}`);
    ok([0, 20, 50, 80].every((i) => !M.crosses(Array.from(C.F[i].x, (x, j) => [x, C.F[i].y[j]]))), `shape ${k}: stays embedded`);
  });
  // 2. the sphere
  { const px = [], pr = []; for (let i = 0; i <= 600; i++) { px.push(-1.2 * Math.cos((PI * i) / 600)); pr.push(1.2 * Math.sin((PI * i) / 600)); }
    const [x, r] = M.lay(px, pr, 200), B = M.flowBody(x, r, 0); ok(B.end === 'point', 'a sphere shrinks to a point'); near(B.tEnd, 0.36, 0.004);
    const f = M.bodyAt(B, 0.2); ok(f.x.every((v, i) => Math.abs(Math.hypot(v, f.r[i]) - Math.sqrt(1.44 - 0.8)) < 0.008), 'sphere: R^2 = R0^2 - 4t'); ok(f.H.every((h) => Math.abs(h * 0.8 / 2 - 1) < 0.03), 'sphere: H = 2/R'); }
  { const D = M.dumbbell(0.3, 0.2), F = D.bodies[0].F, a = F.find((f) => f.w < 0.09), b = F[F.length - 1];
    ok(D.pinch && D.bodies.length === 3 && D.bodies[1].end === 'point' && D.bodies[2].end === 'point', 'a thin neck pinches and both halves shrink to points');
    const s1 = (F[0].w ** 2 - a.w ** 2) / (a.t - F[0].t), s2 = (a.w ** 2 - b.w ** 2) / (b.t - a.t); ok(s1 < s2 && s2 < 2 && s2 > 1.4, `the square of the neck falls ever faster, toward the rate 2 of a cylinder (${s1.toFixed(2)}, ${s2.toFixed(2)})`); ok(D.bodies[2].tEnd > D.bodies[1].tEnd, 'the larger bell lasts longer');
    ok(D.tEnd < HLsphere(M) , 'gone before an enclosing sphere'); }
  function HLsphere(m) { return (m.HL * m.HL) / 4 + 0.6; }
  ok(!M.dumbbell(0.95, 0).pinch, 'a thick neck fills out instead of pinching'); ok(M.dumbbell(0.2, 0).tP < M.dumbbell(0.4, 0).tP, 'thinner necks pinch sooner');
  // 3. Ricci flow
  { // exact round sphere: w = log(sech y) solves the flow with rho^2 scaled by 1 - 2t
    const n = 400, h = 9 / (n - 1), w = Float64Array.from({ length: n }, (_, i) => -Math.log(Math.cosh(-4.5 + h * i))), K = M.curvY(w, h); ok(K.slice(20, -20).every((k) => Math.abs(k - 1) < 1e-3), 'round sphere has K = 1'); near(M.areaY(w, h) / (4 * PI), 1, 1e-3); }
  for (const [s, neck, lop] of [[0, 0.3, 0], [1, 0.35, 0], [0, 0.4, 0.5]]) {
    const R = M.ricci(s, neck, lop); let ar = 0, gb = 0, up = 0, vm = 0, last = -Infinity;
    R.F.forEach((f, i, a) => { ar = Math.max(ar, Math.abs(f.A - (R.A0 - 8 * PI * f.t)) / R.A0); let g = 0; for (let j = 0; j < R.n; j++) g += 2 * PI * R.h * f.K[j] * f.rho[j] ** 2 * (j === 0 || j === R.n - 1 ? 0.5 : 1); gb = Math.max(gb, Math.abs(g / (4 * PI) - 1)); let lo = Infinity; for (let j = 0; j < R.n; j++) if (f.rho[j] > 0.04 * Math.sqrt(f.A)) lo = Math.min(lo, f.K[j]); if (lo < last - 1e-3) up++; last = lo; vm = Math.max(vm, f.vmax); });
    ok(ar < 0.01, `Ricci ${s}: area falls at the rate 8 pi (worst ${(100 * ar).toFixed(2)}%)`); ok(gb < 0.01, `Ricci ${s}: the integral of K stays 4 pi (${gb.toExponential(1)})`);
    ok(up === 0, `Ricci ${s}: the least curvature never falls (${up})`); ok(vm < 1.002, `Ricci ${s}: |d rho/ds| stays at most 1 (${vm.toFixed(4)})`);
    const e = R.F[R.F.length - 1]; ok(R.F[0].lo < -0.3 && Math.abs(e.lo - 1) < 0.05 && Math.abs(e.hi - 1) < 0.05, `Ricci ${s}: normalized K from [${R.F[0].lo.toFixed(2)}, ${R.F[0].hi.toFixed(2)}] to [${e.lo.toFixed(3)}, ${e.hi.toFixed(3)}]`);
  }
};
