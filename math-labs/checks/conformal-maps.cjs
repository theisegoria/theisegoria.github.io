// Conformal maps and analytic continuation. Schwarz-Christoffel: the series map agrees with a quadrature of
// (1 - t^n)^(-2/n) along a ray, its vertex f(1) equals B(1/n, 1 - 2/n)/n (for the square Gamma(1/4)^2/(4 sqrt(2 pi)) =
// 1.3110287771461), it commutes with rotation by 2 pi/n, and Newton's inverse inverts it. Riemann maps: F(0) = w0 and
// F'(0) > 0; conformal radius 2y for the half-plane and 2 cos y for the strip of width pi; Koebe's function attains
// the quarter bound (R = 1, distance 1/4), and R/4 <= dist <= R for every domain and many centres. Flow: the flat plate
// has Kutta circulation 4 pi sin(alpha) and C_L = 2 pi sin(alpha) with chord 4, the Kutta condition makes dW/dzeta
// vanish at zeta = 1, stagnation points are zeros of dW, and the corner flow has speed (pi/theta) r^(pi/theta - 1).
// Continuation: once round 0, log gains 2 pi i, sqrt changes sign; cube root returns after three turns; a step of
// more than 60 degrees on |z| = 1 leaves the disc of convergence; the lacunary chain never crosses |z| = 1.
module.exports = (M, { ok, near, values }) => {
  const { add, sub, mul, abs } = M;
  // Schwarz-Christoffel vertex by quadrature: t = 1 - s^6 removes the endpoint singularity
  const vertexQuad = (n) => { const N = 4000, h = 1 / N; let s = 0; for (let i = 0; i <= N; i++) { const x = i * h, s6 = x ** 6, g = x === 0 ? 0 : (-Math.expm1(n * Math.log1p(-s6))) ** (-2 / n) * 6 * x ** 5; s += (i === 0 || i === N ? 1 : i % 2 ? 4 : 2) * g; } return (s * h) / 3; };
  for (const n of [3, 4, 6]) near(M.scVertex(n), vertexQuad(n), 2e-6);
  near(M.scVertex(4), 1.3110287771461, 1e-10);
  near(M.gamma(0.5), Math.sqrt(Math.PI), 1e-12); near(M.gamma(5), 24, 1e-9);
  // series against quadrature along a ray: f(z) = z int_0^1 (1 - t^n z^n)^(-2/n) dt
  for (const [n, z] of [[3, [0.5, 0.3]], [4, [0.7, -0.2]], [6, [-0.4, 0.62]]]) {
    const N = 2000; let s = [0, 0];
    for (let i = 0; i <= N; i++) { const t = i / N, g = M.cpow(M.sub([1, 0], M.cpow(M.mul([t, 0], z), n)), -2 / n); s = add(s, M.mul(g, [(i === 0 || i === N ? 1 : i % 2 ? 4 : 2) / (3 * N), 0])); }
    const q = M.mul(z, s), f = M.scMap(n, z); near(f[0], q[0], 1e-9); near(f[1], q[1], 1e-9);
    const w = [Math.cos((2 * Math.PI) / n), Math.sin((2 * Math.PI) / n)], a = M.scMap(n, M.mul(w, z)), b = M.mul(w, f); near(a[0], b[0], 1e-12); near(a[1], b[1], 1e-12);
    const back = M.scInv(n, f); near(back[0], z[0], 1e-9); near(back[1], z[1], 1e-9);
  }
  // Riemann maps: normalization and conformal radii
  for (let di = 0; di < M.DOMS.length; di++) for (const a of [[0, 0], [0.3, 0.2], [-0.5, 0.4], [0.1, -0.85]]) {
    const R = M.riemannMap(di, a), F0 = R.F([0, 0]), d0 = R.dF([0, 0]);
    near(F0[0], R.w0[0], 1e-9); near(F0[1], R.w0[1], 1e-9); near(d0[1], 0, 1e-9); ok(d0[0] > 0, 'F\'(0) > 0'); near(d0[0], R.R, 1e-8);
    ok(R.d <= R.R * (1 + 1e-9) && R.d >= R.R / 4 * (1 - 1e-9), `Koebe quarter and Schwarz bounds for domain ${di}`);
    ok(M.DOMS[di].inside(R.w0), 'the centre lies in the domain');
    const back = M.DOMS[di].inv(R.w0); near(back[0], a[0], 1e-8); near(back[1], a[1], 1e-8);
  }
  for (const y of [0.3, 1, 2.5]) near(M.riemannMap(0, M.DOMS[0].inv([0.7, y])).R, 2 * y, 1e-9);
  for (const y of [0, 0.4, 1.2]) near(M.riemannMap(1, M.DOMS[1].inv([-1.3, y])).R, 2 * Math.cos(y), 1e-9);
  { const K = M.riemannMap(2, [0, 0]); near(K.R, 1, 1e-12); near(K.d, 0.25, 1e-12); const tip = M.DOMS[2].f([-1 + 1e-9, 0]); near(tip[0], -0.25, 1e-8); }
  // conformality: the derivative of F at a point matches a difference quotient in two directions
  { const R = M.riemannMap(4, [0.2, 0.3]), z = [0.35, -0.4], h = 1e-6, d = R.dF(z);
    for (const e of [[1, 0], [0, 1]]) { const q = M.div(sub(R.F(add(z, [h * e[0], h * e[1]])), R.F(sub(z, [h * e[0], h * e[1]]))), [2 * h * e[0], 2 * h * e[1]]); near(q[0], d[0], 1e-5); near(q[1], d[1], 1e-5); } }
  // flow: the flat plate, the Kutta condition, stagnation points and the corner
  for (const deg of [2, 5, 10]) {
    const al = (deg * Math.PI) / 180, fm = M.flowModel(1, { mux: 0, muy: 0, aoa: deg, gam: 1 });
    near(fm.GK, 4 * Math.PI * Math.sin(al), 1e-12); near(fm.chord, 4, 1e-9); near(fm.CL, 2 * Math.PI * Math.sin(al), 1e-9);
  }
  { const fm = M.flowModel(1, { mux: -0.1, muy: 0.12, aoa: 6, gam: 1 }); near(abs(fm.dW([1, 0])), 0, 1e-12);
    fm.stag.forEach((s) => near(abs(fm.dW(s)), 0, 1e-10));
    near(abs(fm.dW([400, 300])), 1, 1e-3);
    const f0 = M.flowModel(1, { mux: -0.1, muy: 0.12, aoa: 6, gam: 0 }); ok(abs(f0.dW([1, 0])) > 0.1, 'without circulation the flow does not leave the trailing edge smoothly'); }
  { const p = M.jouk([Math.cos(1.1), Math.sin(1.1)]); near(p[0], 2 * Math.cos(1.1), 1e-12); near(p[1], 0, 1e-12); }
  for (const th of [60, 90, 270, 360]) {
    const fm = M.flowModel(0, { wedge: th }), k = th / 180, zeta = [0.5, 0.8], r = abs(zeta) ** k;
    near(M.speedZ(fm, zeta), (1 / k) * r ** (1 / k - 1), 1e-12);
    const z = fm.F(zeta), back = fm.inv(z); near(back[0], zeta[0], 1e-9); near(back[1], zeta[1], 1e-9);
  }
  // analytic continuation
  const c1 = M.chain(0, 360, 1, 45); near(c1.val[0], 0, 1e-12); near(c1.val[1], 2 * Math.PI, 1e-12); ok(c1.reached && c1.sheet === 1, 'log gains 2 pi i');
  const c2 = M.chain(1, 360, 1, 40); near(c2.val[0], -1, 1e-12); near(c2.val[1], 0, 1e-12);
  const c3 = M.chain(1, 720, 1, 40); near(c3.val[0], 1, 1e-12);
  const c4 = M.chain(2, 1080, 1, 30); near(c4.val[0], 1, 1e-11); near(c4.val[1], 0, 1e-11);
  const c5 = M.chain(2, 360, 1, 30); near(c5.val[0], Math.cos((2 * Math.PI) / 3), 1e-12); near(c5.val[1], Math.sin((2 * Math.PI) / 3), 1e-12);
  ok(!M.chain(0, 360, 1, 80).reached && M.chain(0, 360, 1, 59).reached, 'a 60 degree step is the limit on |z| = 1');
  near(M.chain(0, 360, 1, 80).maxRatio, 2 * Math.sin((72 * Math.PI) / 360), 1e-12);
  for (const [ang, rad] of [[540, 1.8], [-300, 0.45], [200, 0.7]]) { const c = M.chain(0, ang, rad, 30); near(c.val[0], Math.log(rad), 1e-11); near(c.val[1], (ang * Math.PI) / 180, 1e-11); }
  { const c = M.chain(1, 0, 1.6, 30); near(c.val[0], Math.sqrt(1.6), 1e-12); ok(!M.chain(1, 0, 2.2, 30).reached, 'from 1 the series for sqrt z reaches only |z - 1| < 1'); }
  { let s = 0; for (let k = 0; k < 10; k++) s += 0.5 ** (2 ** k); near(M.lacunary([0.5, 0])[0], s, 1e-15);
    const L = M.chain(3, 30, 1.5, 45); ok(!L.reached && L.discs.every((d) => abs(d.c) < 1 && Math.abs(d.R - (1 - abs(d.c))) < 1e-12), 'the lacunary chain stays inside the unit disc');
    values(M.chain(3, 0, 0.75, 45).discs.map((d) => d.c[0]), [0, 0.5, 0.75]); }
};
