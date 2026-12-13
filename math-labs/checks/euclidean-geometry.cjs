// Euclidean geometry: for many triangles the centroid, circumcenter and orthocenter are collinear with |GH| = 2|OG|,
// H is the intersection of the altitudes, the nine points lie on the circle of center (O + H)/2 and radius R/2, Euler's
// |OI|^2 = R(R - 2r) and |OH|^2 = 9R^2 - (a^2 + b^2 + c^2), Feuerbach tangency |NI| = R/2 - r and |N I_a| = R/2 + r_a,
// and the 3-4-5 and 13-14-15 triangles give R = 5/2, r = 1 and R = 65/8, r = 4. Inversion is an involution, sends
// lines and circles to the analytic images it claims (sampled points land on them), and preserves the crossing angle,
// computed independently on both sides. Steiner chains satisfy (R - r)^2 - d^2 = 4 R r tan^2(pi/n) and every link
// touches its neighbors and both boundary circles. Isometries: two reflections give a rotation by twice the angle
// between the mirrors (or a translation by twice their distance), three give a reflection or a glide, and the
// classification's center, axis and glide reproduce the composite map.
module.exports = (M, { ok, near, values }) => {
  const P = (x, y) => [x, y], d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 8 - 4;
  const tris = [[P(0, 0), P(4, 0), P(0, 3)], [P(-3.2, -1.8), P(3.4, -1.8), P(-0.8, 2.6)], [P(-3, -1), P(3, -1), P(2.5, 0.2)]];
  for (let i = 0; i < 40; i++) tris.push([P(rnd(), rnd()), P(rnd(), rnd()), P(rnd(), rnd())]);
  let tested = 0;
  for (const [A, B, C] of tris) {
    const Z = M.centers(A, B, C); if (!Z || Z.K < 0.3) continue; tested++;
    const sc = Math.max(1, Z.R);
    near(Math.abs((Z.G[0] - Z.O[0]) * (Z.H[1] - Z.O[1]) - (Z.G[1] - Z.O[1]) * (Z.H[0] - Z.O[0])), 0, 1e-8 * sc * sc);
    near(d(Z.G, Z.H), 2 * d(Z.O, Z.G), 1e-8 * sc);
    // H lies on all three altitudes: (H - A) . (C - B) = 0, etc.
    const alt = (X, Y, W) => (Z.H[0] - X[0]) * (W[0] - Y[0]) + (Z.H[1] - X[1]) * (W[1] - Y[1]);
    near(alt(A, B, C), 0, 1e-8 * sc * sc); near(alt(B, C, A), 0, 1e-8 * sc * sc); near(alt(C, A, B), 0, 1e-8 * sc * sc);
    [...Z.mids, ...Z.feet, ...Z.eul].forEach((Q) => near(d(Q, Z.N), Z.R / 2, 1e-8 * sc));
    near(Z.OI ** 2, Z.R * (Z.R - 2 * Z.r), 1e-8 * sc * sc);
    near(Z.OH ** 2, 9 * Z.R ** 2 - (Z.a ** 2 + Z.b ** 2 + Z.c ** 2), 1e-7 * sc * sc);
    near(Z.NI, Z.R / 2 - Z.r, 1e-8 * sc);
    Z.ex.forEach((E, i) => near(d(Z.N, E), Z.R / 2 + Z.exr[i], 1e-8 * sc));
    near(Z.ang[0] + Z.ang[1] + Z.ang[2], Math.PI, 1e-12);
    ok(Z.R >= 2 * Z.r - 1e-12, 'Euler inequality R >= 2r');
  }
  ok(tested >= 30, 'enough random triangles were tested');
  const T345 = M.centers(P(0, 0), P(4, 0), P(0, 3));
  near(T345.R, 2.5, 1e-12); near(T345.r, 1, 1e-12); near(Math.hypot(...T345.H), 0, 1e-12);
  const T13 = M.centers(P(0, 0), P(14, 0), P(5, 12));
  near(T13.R, 65 / 8, 1e-12); near(T13.r, 4, 1e-12); near(T13.K, 84, 1e-12); values(T13.exr.map((x) => Math.round(x * 1e9) / 1e9), [14, 10.5, 12]);
  ok(M.centers(P(0, 0), P(1, 1), P(2, 2)) === null, 'collinear points give no triangle');
  // inversion
  const c = P(0.3, -0.2), k = 1.3;
  for (const Q of [P(1, 2), P(-2, 0.4), P(0.5, 0.1)]) { const Q2 = M.invPt(M.invPt(Q, c, k), c, k); near(Q2[0], Q[0], 1e-12); near(Q2[1], Q[1], 1e-12); near(d(Q, c) * d(M.invPt(Q, c, k), c), k * k, 1e-12); }
  const objs = [{ kind: 'circle', c: P(1.6, 0.9), r: 0.7 }, { kind: 'circle', c: P(-1, 0.5), r: 2 }, { kind: 'circle', c: P(1.3, -0.2), r: 1 }, { kind: 'line', n: [0.6, 0.8], d: 1.1 }, { kind: 'line', n: [0.6, 0.8], d: 0.6 * 0.3 + 0.8 * -0.2 }];
  const kinds = objs.map((o) => M.invObj(o, c, k).kind);
  values(kinds, ['circle', 'circle', 'line', 'circle', 'line']);
  objs.forEach((o) => {
    const im = M.invObj(o, c, k);
    for (let i = 0; i < 12; i++) {
      const t = (i + 0.37) * 0.5;
      const Q = o.kind === 'circle' ? [o.c[0] + o.r * Math.cos(t), o.c[1] + o.r * Math.sin(t)] : [o.n[0] * o.d - o.n[1] * (t - 3), o.n[1] * o.d + o.n[0] * (t - 3)];
      if (d(Q, c) < 1e-6) continue;
      near(M.onCurve(im, M.invPt(Q, c, k)), 0, 1e-9);
    }
  });
  // conformality: angle at X equals angle at X'
  for (const [o1, o2] of [[objs[0], { kind: 'line', n: [Math.cos(0.35), Math.sin(0.35)], d: 1.3 }], [objs[1], objs[3]], [objs[0], objs[1]]]) {
    const Xs = M.meet(o1, o2); ok(Xs.length === 2, 'the test curves cross');
    Xs.forEach((X) => near(M.crossAngle(M.invObj(o1, c, k), M.invObj(o2, c, k), M.invPt(X, c, k)), M.crossAngle(o1, o2, X), 1e-9));
  }
  // a circle orthogonal to the circle of inversion is mapped to itself
  const orth = M.invCircle(P(2, 1), Math.sqrt(5 - 1.69), P(0, 0), 1.3); near(orth.c[0], 2, 1e-12); near(orth.c[1], 1, 1e-12); near(orth.r, Math.sqrt(5 - 1.69), 1e-12);
  // Steiner chains
  for (const [n, e, th] of [[3, 0, 0], [5, 0.5, 0.4], [7, 0.6, 1.1], [12, 0.9, 2.5]]) {
    const S = M.steiner(n, e, th);
    near(S.steinerLHS, S.steinerRHS, 1e-10);
    near(Math.sin(Math.PI / n), (1 - S.a) / (1 + S.a), 1e-12);
    S.chain.forEach((C, j) => {
      const Nx = S.chain[(j + 1) % n];
      near(d(C.c, Nx.c), C.r + Nx.r, 1e-9);
      near(d(C.c, [0, 0]), 1 - C.r, 1e-9);
      near(d(C.c, S.inner.c), S.inner.r + C.r, 1e-9);
    });
    const h = S.handle(th); near(S.angleOf(h), Math.atan2(Math.sin(th), Math.cos(th)), 1e-9);
  }
  // isometries
  const r2 = M.composeMirrors([[20, 0.5], [55, -0.3]]).kind;
  ok(r2.type === 'rotation', 'two crossing mirrors give a rotation'); near(r2.theta, 70 * Math.PI / 180, 1e-12);
  const t2 = M.composeMirrors([[30, 0.4], [30, 1.5]]).kind;
  ok(t2.type === 'translation', 'parallel mirrors give a translation'); near(Math.hypot(...t2.vec), 2.2, 1e-12);
  const t2b = M.composeMirrors([[30, 0.4], [210, 1.5]]).kind; near(Math.hypot(...t2b.vec), 2 * 1.9, 1e-12);
  ok(M.composeMirrors([[40, 1], [40, 1]]).kind.type === 'identity', 'a reflection is an involution');
  ok(M.composeMirrors([[10, 0], [70, 0], [130, 0]]).kind.type === 'reflection', 'three concurrent mirrors give a reflection');
  ok(M.composeMirrors([[0, 0], [0, 1], [0, 2.5]]).kind.type === 'reflection', 'three parallel mirrors give a reflection');
  const gl = M.composeMirrors([[90, 0.5], [0, -1], [0, 1]]).kind;
  ok(gl.type === 'glide', 'reflection then translation along the mirror is a glide'); near(Math.abs(gl.glide), 4, 1e-12); near(Math.abs(gl.axis.d), 0.5, 1e-12);
  for (const lines of [[[0, -2], [15, 0.6], [90, -0.2]], [[33, 1.1], [101, -0.7], [250, 0.25]], [[12, 0.3], [64, -1.2]]]) {
    const C = M.composeMirrors(lines), K = C.kind;
    if (K.type === 'rotation') { const R = M.applyIso(C.F, K.center); near(d(R, K.center), 0, 1e-12); }
    else {
      // rebuild the glide reflection from axis and glide and compare it with the composite on test points
      const rebuilt = M.composeIso({ A: [[1, 0], [0, 1]], b: [K.axis.u[0] * K.glide, K.axis.u[1] * K.glide] }, M.reflection(Math.atan2(K.axis.n[1], K.axis.n[0]) * 180 / Math.PI, K.axis.d));
      for (const Q of [P(0, 0), P(1, 2), P(-3, 1)]) { const a = M.applyIso(C.F, Q), b = M.applyIso(rebuilt, Q); near(a[0], b[0], 1e-12); near(a[1], b[1], 1e-12); }
    }
    // isometry: distances preserved
    near(d(M.applyIso(C.F, P(1, 0)), M.applyIso(C.F, P(-2, 3))), d(P(1, 0), P(-2, 3)), 1e-12);
  }
};
