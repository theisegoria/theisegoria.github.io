// Differentiation in several variables: exact gradients agree with central differences; the remainder of the linear
// approximation is exactly h^2/4 for (x^2 - y^2)/4, falls like h^2 (order 2) for sin x cos y where the Hessian is non-zero
// and like h^3 at the origin where it vanishes, and stays h/sqrt 2 for xy/r at the origin (partials exist, no derivative);
// the implicit branch of the unit circle is sqrt(1 - x^2) with slope -x/y and curvature 1, it stops at the vertical
// tangents x = +-1, and the box of the theorem really contains exactly one point of the curve on each vertical line;
// the vertical tangents of y^2 = x^3 - x + c are the roots of x^3 - x + c, and the critical levels +-2/(3 sqrt 3) give a node;
// for the three maps the signed area ratio of a small disc tends to det DF, the frozen-Jacobian iteration finds F^-1(q) for
// every q in the guaranteed disc and fails to be promised at the fold, polar coordinates have det = r, z^2 has det 4|z|^2,
// and the image of the fold parabola of the cusp map is the cusp 27 v^2 = -4 u^3.
module.exports = (M, { ok, near }) => {
  const PI = Math.PI;
  let seed = 11; const rnd = () => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return seed / 4294967296; };
  // 1. gradients
  for (let t = 0; t < 20; t++) {
    const a = 3 * rnd() - 1.5, b = 3 * rnd() - 1.5;
    for (const k of [0, 1, 2]) { const g = M.FNS[k].g(a, b), gn = M.gradNum(k, a, b); near(g[0], gn[0], 1e-6); near(g[1], gn[1], 1e-6); }
  }
  near(M.gradNum(2, 0, 0)[0], 0, 1e-12); near(M.gradNum(2, 0, 0)[1], 0, 1e-12);
  // 2. remainders: exact for the quadratic, order 2 for a generic point, order 3 where the Hessian vanishes, order 1 for the cone
  for (const h of [1, 0.3, 0.01]) near(M.remainder(1, 0.7, -0.4, h), h * h / 4, 1e-12);
  { const o = M.order(0, 0.6, 0.4, 0.01); near(o, 2, 0.02); }
  { const H = M.FNS[0].H(0.6, 0.4), h = 0.002, E = M.remainder(0, 0.6, 0.4, h, 40);
    // the quadratic Taylor term max over the square: max |(H11 X^2 + 2 H12 XY + H22 Y^2)/2| with |X|,|Y| <= h
    let m = 0; for (let i = 0; i <= 40; i++) for (let j = 0; j <= 40; j++) { const X = h * (i / 20 - 1), Y = h * (j / 20 - 1); m = Math.max(m, Math.abs(H[0][0] * X * X + 2 * H[0][1] * X * Y + H[1][1] * Y * Y) / 2); }
    near(E / m, 1, 0.01); }
  near(M.order(0, 0, 0, 0.01), 3, 0.02);
  for (const h of [1, 0.1, 0.001]) near(M.remainder(2, 0, 0, h) / h, Math.SQRT1_2, 1e-12);
  ok(M.remainder(2, 0.5, 0.3, 0.001) / 0.001 < 0.01, 'xy/r is differentiable away from the origin');
  // 3. the circle: branch, slope, curvature, the end at the vertical tangents
  { const br = M.branch(0, 0.6, 0.8);
    ok(!!br, 'a branch exists at (0.6, 0.8)');
    for (const [x, y] of br.pts) near(y, Math.sqrt(1 - x * x), 1e-9);
    near(Math.min(...br.pts.map((q) => q[0])), -1, 0.03); near(Math.max(...br.pts.map((q) => q[0])), 1, 0.03);
    ok(br.ends[0] === 'turn' && br.ends[1] === 'turn', 'the circle branch stops at vertical tangents');
    near(M.slope(0, 0.6, 0.8), -0.75, 1e-12); near(M.slope2(0, 0.6, 0.8), -1 / 0.8 ** 3, 1e-12);
    ok(M.branch(0, 1, 0) === null, 'no y = g(x) at (1, 0)'); }
  // slope from the implicit formula equals the difference quotient of the traced branch
  for (const [k, px, py] of [[1, 1.2, Math.sqrt(1.2 ** 3 - 1.2)], [2, 1.2, 0.3], [0, -0.3, -0.5]]) {
    const br = M.branch(k, px, py), i = br.pts.findIndex((q) => q[0] === px && q[1] === py), A = br.pts[i - 1], B = br.pts[i + 1];
    near((B[1] - A[1]) / (B[0] - A[0]), M.slope(k, px, py), 1e-3);
    for (const q of br.pts) near(M.CURVES[k].F(q[0], q[1]), br.c, 1e-9);
  }
  // 4. the box of the theorem: every vertical line through it meets the curve exactly once inside
  for (const [k, px, py] of [[0, 0.6, 0.8], [1, 1.3, 1.0], [2, -1.1, 0.4], [0, 0.95, 0.2]]) {
    const box = M.iftBox(k, px, py), c = M.CURVES[k].F(px, py);
    ok(box && box.a > 0 && box.b > 0, 'box exists');
    for (let i = 0; i <= 20; i++) {
      const x = px - box.a + (2 * box.a * i) / 20;
      const n = M.sliceRoots(k, x, c, 4000, py - box.b - 0.2, py + box.b + 0.2).filter((y) => y >= py - box.b && y <= py + box.b).length;
      ok(n === 1, `one crossing in the box at x = ${x.toFixed(3)} (found ${n})`);
    }
  }
  // the box shrinks towards a vertical tangent
  ok(M.iftBox(0, 0.99, Math.sqrt(1 - 0.99 ** 2)).a < M.iftBox(0, 0.6, 0.8).a, 'box shrinks near the vertical tangent');
  // 5. vertical tangents of the cubic family y^2 = x^3 - x + c, and the critical levels
  for (const c of [0, -0.2, 0.25, 0.6]) {
    const vt = M.vertTangents(1, c);
    const want = []; for (let i = 0; i <= 4000; i++) { const x = -2.00037 + i / 1000, x2 = x + 0.001, f = (s) => s * s * s - s + c; if (f(x) * f(x2) < 0) want.push(x); }
    ok(vt.length === want.length, `vertical tangents for c = ${c}: ${vt.length} vs ${want.length}`);
    for (const q of vt) { near(q.p[1], 0, 1e-9); near(q.p[0] ** 3 - q.p[0] + c, 0, 1e-9); }
  }
  { const cs = 2 / (3 * Math.sqrt(3)), x = 1 / Math.sqrt(3); near(M.CURVES[1].F(x, 0), cs, 1e-12); const G = M.CURVES[1].G(x, 0); near(G[0], 0, 1e-12); near(G[1], 0, 1e-12);
    const vt = M.vertTangents(1, cs - 1e-9); ok(vt.some((q) => q.singular && Math.abs(q.p[0] - x) < 0.01), 'the node is found and marked singular'); }
  // lemniscate: vertical tangents at x^2 = 1 +- sqrt(1 + c)
  { const c = -0.5, vt = M.vertTangents(2, c), xs = vt.map((q) => Math.abs(q.p[0])).sort((u, w) => u - w);
    ok(xs.length === 4, 'four vertical tangents on the two ovals'); near(xs[0], Math.sqrt(1 - Math.sqrt(0.5)), 1e-7); near(xs[3], Math.sqrt(1 + Math.sqrt(0.5)), 1e-7); }
  // 6. Jacobians and area
  for (let t = 0; t < 10; t++) {
    const k = t % 3, Mp = M.MAPS[k], [x0, x1, y0, y1] = Mp.dom, p = [x0 + 0.2 + (x1 - x0 - 0.4) * rnd(), y0 + 0.2 + (y1 - y0 - 0.4) * rnd()];
    const J = Mp.J(p[0], p[1]), e = 1e-6;
    for (const j of [0, 1]) { const pp = p.slice(), pm = p.slice(); pp[j] += e; pm[j] -= e; const a = Mp.F(...pp), b = Mp.F(...pm); near(J[0][j], (a[0] - b[0]) / (2 * e), 1e-6); near(J[1][j], (a[1] - b[1]) / (2 * e), 1e-6); }
    near(M.imageArea(k, p, 1e-3) / (PI * 1e-6), M.det2(J), 2e-3 * (1 + Math.abs(M.det2(J))));
  }
  near(M.det2(M.MAPS[2].J(1.7, 0.4)), 1.7, 1e-12); near(M.det2(M.MAPS[1].J(0.6, -0.8)), 4, 1e-12); near(M.det2(M.MAPS[0].J(-0.3, 0.5)), 3 * 0.25 - 0.3, 1e-12);
  // the polar image of the disc |(r, theta) - (1, 0)| <= d has area exactly pi d^2 (the integral of r over a disc centred at r = 1)
  near(M.imageArea(2, [1, 0], 0.4), PI * 0.16, 2e-5);
  // 7. the frozen-Jacobian iteration and the guaranteed disc
  for (const [k, p, d] of [[0, [0.6, 0.5], 0.2], [1, [0.8, 0.6], 0.3], [2, [1.4, 0.7], 0.4]]) {
    const Mp = M.MAPS[k], Fp = Mp.F(...p), rho = M.guaranteed(k, p, d);
    ok(rho > 0, 'a guaranteed radius exists');
    for (let j = 0; j < 8; j++) {
      const th = (j / 8) * 2 * PI, q = [Fp[0] + 0.98 * rho * Math.cos(th), Fp[1] + 0.98 * rho * Math.sin(th)], it = M.chord(k, p, q, 200), x = it.pts[it.pts.length - 1];
      ok(it.ok, 'converges for targets in the guaranteed disc');
      ok(Math.hypot(x[0] - p[0], x[1] - p[1]) <= d + 1e-9, 'the preimage lies in the disc');
      const Fx = Mp.F(...x); near(Fx[0], q[0], 1e-8); near(Fx[1], q[1], 1e-8);
    }
    ok(M.kappa(k, p, d) < 1, 'kappa < 1');
  }
  // the derivative of the inverse is the inverse of the derivative: difference quotients of F^-1 computed by the iteration
  { const k = 0, p = [0.6, 0.5], Fp = M.MAPS[0].F(...p), e = 1e-5, Ai = M.inv2(M.MAPS[0].J(...p));
    for (const j of [0, 1]) { const qp = Fp.slice(), qm = Fp.slice(); qp[j] += e; qm[j] -= e; const a = M.chord(k, p, qp, 200).pts.at(-1), b = M.chord(k, p, qm, 200).pts.at(-1); near((a[0] - b[0]) / (2 * e), Ai[0][j], 1e-5); near((a[1] - b[1]) / (2 * e), Ai[1][j], 1e-5); } }
  // on the fold nothing is guaranteed, and the iteration from a singular point is refused
  ok(M.guaranteed(0, [-0.75, 0.5], 0.2) === 0, 'no guarantee on the fold');
  ok(M.chord(0, [-0.75, 0.5], [0, 0]).singular === true, 'singular Jacobian on the fold');
  ok(Math.abs(M.det2(M.MAPS[0].J(-0.75, 0.5))) < 1e-12, 'x = -3y^2 is the fold');
  // the cusp: the image of the fold parabola satisfies 27 v^2 = -4 u^3
  for (const y of [-0.6, -0.2, 0.3, 0.7]) { const [u, w] = M.MAPS[0].F(-3 * y * y, y); near(27 * w * w, -4 * u * u * u, 1e-12); }
  // polar coordinates are not one to one although det DF = r is non-zero: theta and theta + 2 pi share an image
  { const a = M.MAPS[2].F(1.2, -2.5), b = M.MAPS[2].F(1.2, -2.5 + 2 * PI); near(a[0], b[0], 1e-12); near(a[1], b[1], 1e-12); }
  // 8. contour + chain: the unit circle comes back as one closed polyline of length 2 pi
  { const lines = M.levelCurve(0, 0); ok(lines.length === 1, 'one polyline'); const ln = lines[0]; let len = 0; for (let i = 1; i < ln.length; i++) len += Math.hypot(ln[i][0] - ln[i - 1][0], ln[i][1] - ln[i - 1][1]); near(len, 2 * PI, 2e-3); }
};
