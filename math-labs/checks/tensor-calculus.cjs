// Tensor calculus: v_i = v.e_i equals g_ij v^j and rebuilds v with the dual basis; e^i.e_j = delta; v_i v^i = |v|^2;
// a (1,1) tensor keeps its trace and determinant and a vector its length under random changes of basis; Christoffel symbols
// from finite differences of the metric reproduce the polar values Gamma^r_thth = -r, Gamma^th_rth = 1/r (others 0) and the
// sphere's -sin cos and cot; the integrated parallel transport round a latitude turns by 2 pi (1 - cos theta0), whatever the
// starting vector, keeps g_ab V^a V^b, and its end vector makes the angle 2 pi (1 - cos theta0) mod 2 pi with the start
// vector in 3D; along the equator nothing turns; on the unrolled tangent cone the transported vector is constant; the
// covariant derivative of a constant field in polar coordinates vanishes while its partial derivatives do not.
module.exports = (M, { ok, near }) => {
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  // 1. covariant, contravariant, dual
  let seed = 7; const rnd = () => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return seed / 4294967296; };
  for (let t = 0; t < 12; t++) {
    const [e1, e2] = M.basis(0.5 + 2 * rnd(), 0.5 + 2 * rnd(), 25 + 130 * rnd()), v = [5 * rnd() - 2.5, 5 * rnd() - 2.5];
    const g = M.metric(e1, e2), up = M.contra(v, e1, e2), dn = M.cov(v, e1, e2), low = M.lower(g, up);
    near(low[0], dn[0], 1e-10); near(low[1], dn[1], 1e-10);
    near(up[0] * e1[0] + up[1] * e2[0], v[0], 1e-10); near(up[0] * e1[1] + up[1] * e2[1], v[1], 1e-10);
    const [d1, d2] = M.dual(e1, e2);
    near(M.dot(d1, e1), 1, 1e-10); near(M.dot(d1, e2), 0, 1e-10); near(M.dot(d2, e1), 0, 1e-10); near(M.dot(d2, e2), 1, 1e-10);
    near(dn[0] * d1[0] + dn[1] * d2[0], v[0], 1e-10); near(dn[0] * d1[1] + dn[1] * d2[1], v[1], 1e-10);
    near(dn[0] * up[0] + dn[1] * up[1], M.dot(v, v), 1e-10);
    // raising with g^ij undoes lowering
    const gi = M.inv2(g), back = M.mv2(gi, dn); near(back[0], up[0], 1e-9); near(back[1], up[1], 1e-9);
  }
  // the worked example of the page
  { const e1 = [2, 0], e2 = [1, 1], v = [3, 2], up = M.contra(v, e1, e2), dn = M.cov(v, e1, e2), [d1, d2] = M.dual(e1, e2);
    near(up[0], 0.5, 1e-12); near(up[1], 2, 1e-12); near(dn[0], 6, 1e-12); near(dn[1], 5, 1e-12); near(d1[0], 0.5, 1e-12); near(d1[1], -0.5, 1e-12); near(d2[0], 0, 1e-12); near(d2[1], 1, 1e-12); }
  // 2. invariants under a change of basis
  for (let t = 0; t < 10; t++) {
    const A = [[4 * rnd() - 2, 4 * rnd() - 2], [4 * rnd() - 2, 4 * rnd() - 2]], P = [[1 + rnd(), rnd() - 0.5], [rnd() - 0.5, 1 + rnd()]];
    const B = M.mixedTransform(A, P);
    near(M.trace2(B), M.trace2(A), 1e-10); near(M.det2(B), M.det2(A), 1e-10);
    ok(Math.abs(B[0][1] - A[0][1]) > 1e-6 || Math.abs(B[0][0] - A[0][0]) > 1e-6, 'components do change under a change of basis');
    // a vector's length: components v' = P^-1 v, metric g' = P^T g P
    const v = [rnd() - 0.5, rnd() - 0.5], vp = M.mv2(M.inv2(P), v), gp = M.mm2([[P[0][0], P[1][0]], [P[0][1], P[1][1]]], P);
    near(M.dot(vp, M.mv2(gp, vp)), M.dot(v, v), 1e-10);
  }
  // 3. Christoffel symbols from finite differences of the metric
  for (const [r, th] of [[0.5, 0.3], [1.8, 2], [3, 4.4]]) {
    const G = M.christoffel(M.polarMetric, [r, th]);
    near(G[0][1][1], -r, 1e-7); near(G[1][0][1], 1 / r, 1e-7); near(G[1][1][0], 1 / r, 1e-7);
    near(G[0][0][0], 0, 1e-8); near(G[0][0][1], 0, 1e-8); near(G[1][0][0], 0, 1e-8); near(G[1][1][1], 0, 1e-8); near(G[0][1][0], 0, 1e-8);
  }
  for (const th of [0.3, 0.9, 1.5, 2.6]) {
    const G = M.christoffel(M.sphereMetric, [th, 1.1]);
    near(G[0][1][1], -Math.sin(th) * Math.cos(th), 1e-8); near(G[1][0][1], 1 / Math.tan(th), 1e-7); near(G[1][1][0], 1 / Math.tan(th), 1e-7); near(G[0][0][0], 0, 1e-8);
  }
  // 4. holonomy of the integrated transport
  for (const d of [10, 30, 50, 60, 89, 120, 170]) {
    const th0 = d * DEG, Om = TAU * (1 - Math.cos(th0));
    for (const psi of [0, 1.1, 4]) {
      const R = M.transportLoop(th0, psi);
      near(R.holonomy, Om, 1e-6);
      ok(R.normDev < 1e-8, 'parallel transport keeps the length');
      const V0 = M.vec3(th0, 0, R.samples[0].V), V1 = M.vec3(th0, 0, R.Vend), a = M.angleAbout(V0, V1, M.spherePt(th0, 0));
      const want = ((Om % TAU) + TAU) % TAU; near(Math.min(Math.abs(a - want), TAU - Math.abs(a - want)), 0, 1e-6);
      near(Math.hypot(...V1), Math.hypot(...V0), 1e-8);
      // transported vectors stay tangent to the sphere
      for (const s of R.samples) { const w = M.vec3(th0, s.phi, s.V), p = M.spherePt(th0, s.phi); near(w[0] * p[0] + w[1] * p[1] + w[2] * p[2], 0, 1e-12); }
    }
  }
  { const R = M.transportLoop(PI / 2, 0.7); near(R.holonomy, TAU, 1e-9); for (const s of R.samples) { near(s.a, R.samples[0].a, 1e-9); near(s.b, R.samples[0].b, 1e-9); } }
  // the worked example: theta0 = 60 deg reverses the vector; 45 deg gives 105.4 deg
  near(M.transportLoop(PI / 3, 0).holonomy, PI, 1e-6); near(M.transportLoop(PI / 4, 0).holonomy / DEG, 105.44, 0.01);
  // 5. the unrolled tangent cone: a e_theta + b e_phi is the same vector all the way round, and the arc has length 2 pi sin theta0
  for (const d of [20, 50, 75, 110, 160]) {
    const th0 = d * DEG, R = M.transportLoop(th0, 0.4), W = (s) => { const q = M.devPoint(th0, s.phi); return [s.a * q.eth[0] + s.b * q.eph[0], s.a * q.eth[1] + s.b * q.eph[1]]; };
    const w0 = W(R.samples[0]); for (const s of R.samples) { const w = W(s); near(w[0], w0[0], 1e-7); near(w[1], w0[1], 1e-7); }
    let len = 0, prev = M.devPoint(th0, 0).p; for (let i = 1; i <= 2000; i++) { const p = M.devPoint(th0, (i / 2000) * TAU).p; len += Math.hypot(p[0] - prev[0], p[1] - prev[1]); prev = p; }
    near(len, TAU * Math.sin(th0), 1e-5);
  }
  // 6. a constant field in polar coordinates
  for (const [r, th, f] of [[2, PI / 6, 0], [0.7, 2.2, 1], [2.9, 5.5, 2.6]]) {
    const n = M.nablaTheta(r, th, f), nr = M.nablaR(r, th, f);
    near(n.nab[0], 0, 1e-7); near(n.nab[1], 0, 1e-7); near(nr[0], 0, 1e-7); near(nr[1], 0, 1e-7);
    ok(Math.abs(n.dV[0]) + Math.abs(n.dV[1]) > 1e-3, 'partial derivatives of the components are not zero');
    const Tp = M.polarT(r, th, f), Tc = M.cartTensor(f);
    near(M.trace2(Tp), M.trace2(Tc), 1e-10); near(M.det2(Tp), M.det2(Tc), 1e-10); near(M.det2(Tc), 1, 1e-12);
    // lowering an index with diag(1, r^2) gives a symmetric tensor
    near(Tp[0][1], r * r * Tp[1][0], 1e-10);
  }
  { const n = M.nablaTheta(2, PI / 6, 0), V = M.polarV(2, PI / 6, 0), Tp = M.polarT(2, PI / 6, 0);
    near(V[0], Math.cos(PI / 6), 1e-12); near(V[1], -0.25, 1e-12); near(n.dV[0], -0.5, 1e-8); near(n.corr[0], 0.5, 1e-7);
    near(Tp[0][0], 1.625, 1e-12); near(Tp[1][1], 0.875, 1e-12); near(Tp[0][1], -1.299038, 1e-6); near(Tp[1][0], -0.3247595, 1e-6); }
};
