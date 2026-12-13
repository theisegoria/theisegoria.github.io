// Smooth manifolds: the two stereographic charts invert each other's inverse and land on the unit sphere; the transition
// sigma_S o sigma_N^{-1} is w -> 1/conj(w) on the overlap, with Jacobian (by finite differences) of determinant -1/|w|^4;
// the inverse chart is conformal with factor 2/(1+|w|^2); circles on the sphere go to the predicted circles, and to lines
// through the pole of projection. The torus map: |F_theta| = R + r cos phi, |F_phi| = r, F_theta . F_phi = 0, dF_p(v)
// equals the derivative of F along any curve with velocity v (secants of bent curves converge at rate h), the area is
// 4 pi^2 R r, and dF drops to rank 1 on phi = pi exactly when R = r. Vector fields: every field is tangent and vanishes at
// its listed zeros; the pushforward of d/du by sigma_N^{-1} equals the dipole field; the indices are the known ones
// (centres, sources, saddles, the double zero), add up to chi = 2 on the sphere and 0 on the torus for every beta, and
// the winding of a test loop equals the sum of the indices it encloses.
module.exports = (M, { ok, near, values }) => {
  const rnd = (() => { let s = 12345; return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; })();
  const randSphere = () => { const z = 2 * rnd() - 1, a = 2 * Math.PI * rnd(), r = Math.sqrt(1 - z * z); return [r * Math.cos(a), r * Math.sin(a), z]; };
  // 1. the atlas
  for (let i = 0; i < 40; i++) {
    const p = randSphere();
    if (Math.abs(p[2]) > 0.98) continue;
    const w = M.stereoN(p), w2 = M.stereoS(p);
    near(M.norm(M.invN(w)), 1, 1e-12); near(M.norm(M.invS(w2)), 1, 1e-12);
    near(M.norm(M.sub(M.invN(w), p)), 0, 1e-12); near(M.norm(M.sub(M.invS(w2), p)), 0, 1e-12);
    const tr = M.transition(w), s = w[0] ** 2 + w[1] ** 2;
    near(tr[0], w2[0], 1e-10); near(tr[1], w2[1], 1e-10);
    // 1/conj(w) as a complex number
    near(w[0] / s, w2[0], 1e-10); near(-(-w[1]) / s, w2[1], 1e-10);
    // finite-difference Jacobian of the transition against the formula, and its determinant -1/|w|^4
    const h = 1e-6, J = M.transitionJac(w);
    const du = M.transition([w[0] + h, w[1]]), dm = M.transition([w[0] - h, w[1]]), dv = M.transition([w[0], w[1] + h]), dn = M.transition([w[0], w[1] - h]);
    near((du[0] - dm[0]) / (2 * h), J[0][0], 1e-5 * (1 + Math.abs(J[0][0]))); near((dv[0] - dn[0]) / (2 * h), J[0][1], 1e-5 * (1 + Math.abs(J[0][1])));
    near((du[1] - dm[1]) / (2 * h), J[1][0], 1e-5 * (1 + Math.abs(J[1][0]))); near((dv[1] - dn[1]) / (2 * h), J[1][1], 1e-5 * (1 + Math.abs(J[1][1])));
    near(M.det2(J), -1 / (s * s), 1e-9 * (1 + 1 / (s * s)));
    // conformality: the inverse chart stretches both coordinate directions by 2/(1+|w|^2) and keeps them perpendicular
    const a = M.mul(M.sub(M.invN([w[0] + h, w[1]]), M.invN([w[0] - h, w[1]])), 1 / (2 * h)), b = M.mul(M.sub(M.invN([w[0], w[1] + h]), M.invN([w[0], w[1] - h])), 1 / (2 * h));
    near(M.norm(a), M.conformal(w), 1e-6); near(M.norm(b), M.conformal(w), 1e-6); near(M.dot(a, b), 0, 1e-6);
  }
  // circles on the sphere and their images
  for (const [lat, lon, al] of [[30, 20, 40], [-50, 100, 25], [10, -60, 70], [0, 0, 90], [60, 45, 30], [-20, 170, 70]]) {
    const L = lat * Math.PI / 180, O = lon * Math.PI / 180, A = al * Math.PI / 180, circ = M.sphereCircle(L, O, A), c = M.latlon(L, O), d = Math.cos(A);
    for (const [chart, f] of [['N', M.stereoN], ['S', M.stereoS]]) {
      const im = M.chartImage(c, d, chart);
      for (let k = 0; k < 12; k++) {
        const q = circ((2 * Math.PI * k) / 12); near(M.dot(q, c), d, 1e-12);
        const pole = chart === 'N' ? 1 : -1; if (Math.abs(q[2] - pole) < 1e-6) continue;
        const w = f(q);
        if (im.line) near(im.a[0] * w[0] + im.a[1] * w[1], im.b, 1e-9 * (1 + Math.hypot(...w)));
        else near(Math.hypot(w[0] - im.c[0], w[1] - im.c[1]), im.R, 1e-9 * (1 + im.R));
      }
    }
  }
  ok(M.chartImage(M.latlon(Math.PI / 6, 0.3), Math.cos(Math.PI / 3), 'N').line === true, 'a circle through N maps to a line in chart N');
  ok(M.chartImage(M.latlon(-Math.PI / 4, 1), Math.cos(Math.PI / 4), 'S').line === true && M.chartImage(M.latlon(-Math.PI / 4, 1), Math.cos(Math.PI / 4), 'N').line === false, 'a circle through S maps to a line in chart S only');
  // the latitude circle z = z0 has image radius sqrt((1+z0)/(1-z0)) in chart N
  for (const z0 of [-0.6, 0, 0.3, 0.8]) near(M.chartImage([0, 0, 1], z0, 'N').R, Math.sqrt((1 + z0) / (1 - z0)), 1e-12);

  // 2. the torus and the pushforward
  for (const [R, r] of [[2, 1], [3, 1], [1.5, 0.5], [1, 1]]) {
    const Tq = M.torus(R, r);
    for (let i = 0; i < 12; i++) {
      const th = 2 * Math.PI * rnd(), ph = 2 * Math.PI * rnd();
      near(M.norm(Tq.Fth(th, ph)), Math.abs(R + r * Math.cos(ph)), 1e-12); near(M.norm(Tq.Fph(th, ph)), r, 1e-12); near(M.dot(Tq.Fth(th, ph), Tq.Fph(th, ph)), 0, 1e-12);
      const back = Tq.coords(Tq.F(th, ph)); if (R > r) { near(Math.cos(back[0]), Math.cos(th), 1e-9); near(Math.cos(back[1]), Math.cos(ph), 1e-9); near(Math.sin(back[1]), Math.sin(ph), 1e-9); }
      const v = [2 * rnd() - 1, 2 * rnd() - 1], w = M.dF(Tq, th, ph, v);
      // the bent curves have the same velocity: their secants converge to dF_p(v), with error of order h
      for (const k of [0, 0.8, -1.4]) {
        const g = M.curveK([th, ph], v, k);
        const e1 = M.norm(M.sub(M.secant(Tq, g, 1e-3), w)), e2 = M.norm(M.sub(M.secant(Tq, g, 5e-4), w));
        ok(e1 < 0.02 && e2 < 0.6 * e1 + 1e-9, 'secants converge to dF_p(v) at rate h');
      }
    }
    near(M.torusArea(Tq), 4 * Math.PI * Math.PI * R * r, 1e-9 * R * r);
    values([M.rankDF(Tq, 0), M.rankDF(Tq, Math.PI)], [2, R === r ? 1 : 2]);
  }

  // 3. vector fields and Poincare-Hopf
  const N = [0, 0, 1];
  for (let mode = 0; mode < 6; mode++) {
    for (let i = 0; i < 30; i++) {
      const p = mode < 4 ? randSphere() : M.T3.F(2 * Math.PI * rnd(), 2 * Math.PI * rnd());
      near(M.dot(M.field(mode, 0.7, p), M.surfNormal(mode, p)), 0, 1e-12);
    }
    for (const z of M.ZEROS[mode]) near(M.norm(M.field(mode, 0.3, z.p)), 0, 1e-12);
  }
  // the dipole field is the pushforward of d/du through sigma_N^{-1}
  for (let i = 0; i < 10; i++) {
    const w = [4 * rnd() - 2, 4 * rnd() - 2], h = 1e-6, push = M.mul(M.sub(M.invN([w[0] + h, w[1]]), M.invN([w[0] - h, w[1]])), 1 / (2 * h));
    near(M.norm(M.sub(push, M.baseField(3, M.invN(w)))), 0, 1e-6);
  }
  near(M.norm(M.field(3, 0, [0, 0, -1])), 2, 1e-12);
  const expect = [[1, 1], [1, 1], [1, 1, 1, 1, -1, -1], [2], [], [1, 1, -1, -1]];
  for (let mode = 0; mode < 6; mode++) for (const beta of [0, 0.5, Math.PI / 2, 2.4]) {
    const idx = M.ZEROS[mode].map((z) => M.indexAt(mode, beta, z));
    values(idx, expect[mode]);
    near(idx.reduce((s, k) => s + k, 0), M.CHI[mode], 1e-9);
  }
  // test loops: the winding equals the sum of the enclosed indices, and is 0 around a point with no zero
  near(M.winding(2, 0.3, N, 0.5).w, -1, 1e-9);
  near(M.winding(3, 1.1, N, 0.9).w, 2, 1e-9);
  near(M.winding(1, 0, M.latlon(0.2, 1), 0.4).w, 0, 1e-9);
  near(M.winding(5, 0.6, M.T3.F(0, 0.4), 0.6).w, 1, 1e-9);
  near(M.winding(4, 0.9, M.T3.F(1, 2), 1.2).w, 0, 1e-9);
  // a big loop round N in mode 2 encloses N (-1) and the four equatorial zeros (+4): winding 3
  const big = M.winding(2, 0, N, Math.PI / 2 + 0.3);
  near(big.w, M.enclosed(2, N, Math.PI / 2 + 0.3).reduce((s, z) => s + z.i, 0), 1e-9);
  near(big.w, 3, 1e-9);
  for (let i = 0; i < 20; i++) {
    const mode = Math.floor(rnd() * 6), c = mode < 4 ? randSphere() : M.T3.F(2 * Math.PI * rnd(), 2 * Math.PI * rnd()), rho = 0.2 + 1.2 * rnd(), W = M.winding(mode, 0.4, c, rho);
    if (W.minMag < 0.05) continue;
    ok(W.w === M.enclosed(mode, c, rho).reduce((s, z) => s + z.i, 0), `winding equals enclosed index sum (mode ${mode})`);
  }
};
