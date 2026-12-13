// Inequalities. (1) Jensen: for f = x^2 the gap equals the weighted variance exactly; on random points and weights the gap is
// nonnegative for the three convex choices and nonpositive for sqrt x, the sin 2x choice produces both signs, and the
// tangent-line bound f(x) >= f(xbar) + f'(xbar)(x - xbar) holds at every point for the convex choices. For -ln x the gap is
// ln(AM/GM). The nearest-point barycentric weights reproduce an interior point and sum to 1. (2) Hoelder: the closed-form
// maximizer x* lies on the l^p unit sphere and attains <x*, y> = ||y||_q, no random point of the sphere exceeds it, p = 2
// gives x* = y/|y| (Cauchy-Schwarz), p = 1 gives the vertex of the octahedron and max |y_i|; Young's inequality has zero gap
// on b = a^(p-1) and a positive gap off it, and the area under a^(p-1) from 0 to a is a^p/p by quadrature. (3) Power means:
// M_-1, M_0, M_1, M_2 are the harmonic, geometric, arithmetic and quadratic means, M_p increases with p, tends to min and
// max, and AM^2 - GM^2 = ((a-b)/2)^2; the pinwheel's four rectangles plus the hole tile the square of side a+b exactly once.
module.exports = (M, { ok, near }) => {
  let seed = 12345; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  // 1. Jensen
  for (let k = 0; k < 20; k++) {
    const xs = [0.1 + 3.1 * rnd(), 0.1 + 3.1 * rnd(), 0.1 + 3.1 * rnd()], ws = [rnd(), rnd(), rnd()];
    const J = M.jensen(0, xs, ws);
    near(J.gap, J.variance, 1e-12);
    const w = M.normW(ws);
    near(w[0] + w[1] + w[2], 1, 1e-12);
    const am = xs.reduce((s, x, i) => s + w[i] * x, 0), gm = Math.exp(xs.reduce((s, x, i) => s + w[i] * Math.log(x), 0));
    near(M.jensen(2, xs, ws).gap, Math.log(am / gm), 1e-12);
  }
  let convexOK = true, concaveOK = true, pos = 0, neg = 0, tangentOK = true;
  for (let k = 0; k < 400; k++) {
    const xs = [0.1 + 3.1 * rnd(), 0.1 + 3.1 * rnd(), 0.1 + 3.1 * rnd()], ws = [rnd(), rnd(), rnd()];
    for (const m of [0, 1, 2]) {
      const J = M.jensen(m, xs, ws);
      if (J.gap < -1e-12) convexOK = false;
      for (const x of xs) if (M.FN[m].f(x) < J.fbar + J.slope * (x - J.xbar) - 1e-12) tangentOK = false;
    }
    if (M.jensen(3, xs, ws).gap > 1e-12) concaveOK = false;
    const g = M.jensen(4, xs, ws).gap; if (g > 1e-6) pos++; if (g < -1e-6) neg++;
  }
  ok(convexOK, 'Jensen: the gap is nonnegative for x^2, e^x and -ln x');
  ok(tangentOK, 'Jensen: the tangent line at xbar lies below every point of a convex graph');
  ok(concaveOK, 'Jensen: the gap is nonpositive for the concave sqrt x');
  ok(pos > 10 && neg > 10, 'Jensen: for sin 2x, which is neither convex nor concave, the gap takes both signs');
  {
    const A = [0, 0], B = [4, 0], C = [0, 3], lam = M.baryClosest([1, 1], A, B, C);
    near(lam[0] + lam[1] + lam[2], 1, 1e-12); near(lam[1] * 4, 1, 1e-12); near(lam[2] * 3, 1, 1e-12);
    const out = M.baryClosest([5, -1], A, B, C); ok(out[1] === 1 && out[0] === 0 && out[2] === 0, 'a point beyond a vertex snaps to that vertex');
  }

  // 2. Hoelder and Young
  for (const p of [1.25, 1.5, 2, 3, 4.5, 8]) {
    const q = M.conj(p);
    near(1 / p + 1 / q, 1, 1e-12);
    for (let k = 0; k < 6; k++) {
      const y = [rnd() * 4 - 2, rnd() * 4 - 2, rnd() * 4 - 2], xs = M.holderMax(y, p), ny = M.lpNorm(y, q);
      near(M.lpNorm(xs, p), 1, 1e-9);
      near(M.dot(xs, y), ny, 1e-9);
      let worst = -Infinity;
      for (let j = 0; j < 300; j++) { const x = M.ballPoint([rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1], p); worst = Math.max(worst, M.dot(x, y)); }
      ok(worst <= ny + 1e-9 && worst > 0.6 * ny, `Hoelder: no point of the l^${p} sphere beats x*, and random points come near`);
    }
  }
  {
    const y = [1, -2, 2], xs = M.holderMax(y, 2);
    near(xs[0], 1 / 3, 1e-12); near(xs[1], -2 / 3, 1e-12); near(xs[2], 2 / 3, 1e-12); near(M.dot(xs, y), 3, 1e-12);
    const v = M.holderMax([0.5, -1.7, 1.2], 1); ok(v[0] === 0 && v[1] === -1 && v[2] === 0, 'p = 1: the maximizer is the vertex -e_2');
    near(M.lpNorm([0.5, -1.7, 1.2], Infinity), 1.7, 1e-12); near(M.lpNorm([3, 4, 0], 2), 5, 1e-12); near(M.lpNorm([1, -2, 3], 1), 6, 1e-12);
  }
  for (const p of [1.3, 2, 3.5]) {
    for (const a of [0.2, 0.55, 0.9]) {
      near(M.youngGap(a, M.youngCurve(a, p), p), 0, 1e-12);
      ok(M.youngGap(a, 0.5 * M.youngCurve(a, p) + 0.05, p) > 1e-6, 'Young: strictly positive off the curve');
      const n = 4000; let area = 0; for (let i = 0; i < n; i++) area += M.youngCurve((i + 0.5) * a / n, p) * a / n;
      near(area, a ** p / p, 1e-5);
    }
  }

  // 3. Power means and the pinwheel
  for (const [a, b] of [[2.6, 1.2], [0.3, 2.9], [1, 1], [2, 0.5]]) {
    near(M.powerMean([a, b], -1), (2 * a * b) / (a + b), 1e-12);
    near(M.powerMean([a, b], 0), Math.sqrt(a * b), 1e-12);
    near(M.powerMean([a, b], 1e-7), Math.sqrt(a * b), 1e-6);
    near(M.powerMean([a, b], 1), (a + b) / 2, 1e-12);
    near(M.powerMean([a, b], 2), Math.sqrt((a * a + b * b) / 2), 1e-12);
    near(((a + b) / 2) ** 2 - a * b, ((a - b) / 2) ** 2, 1e-12);
    near(M.powerMean([a, b], 400), Math.max(a, b), 3e-3 * Math.max(a, b));
    near(M.powerMean([a, b], -400), Math.min(a, b), 3e-3 * Math.max(a, b));
    let mono = true, prev = -Infinity; for (let t = -8; t <= 8.0001; t += 0.05) { const m = M.powerMean([a, b], t); if (m < prev - 1e-12) mono = false; prev = m; }
    ok(mono, 'M_p is nondecreasing in p');
    // the four turned rectangles and the hole cover each grid point of the square exactly once
    const R = M.pinwheel(a, b, 1), H = M.hole(a, b), s = a + b, n = 60; let bad = 0;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const pt = [((i + 0.5) * s) / n + 1e-7, ((j + 0.5) * s) / n + 2e-7];
      const cover = R.filter((poly) => M.inPoly(pt, poly)).length + (Math.abs(a - b) > 0 && M.inPoly(pt, H) ? 1 : 0);
      if (cover !== 1) bad++;
    }
    ok(bad === 0, `the pinwheel for a = ${a}, b = ${b} tiles the square of side a + b`);
  }
  const w3 = M.powerMean([1, 2, 4], 0, [1, 1, 1]); near(w3, 2, 1e-12);
  near(M.powerMean([1, 4], 0, [3, 1]), Math.sqrt(2), 1e-12);
};
