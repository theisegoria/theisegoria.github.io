// Checks for the differential geometry models (topics/differential-geometry.js): Clairaut's relation on the torus,
// fundamental forms of the graph, Frenet frames, principal curvatures and Euler's formula, Gauss-Bonnet on the sphere.
module.exports = (M, { ok, near }) => {
  // geodesics on the torus conserve Clairaut's constant rho^2 u'
  const G = M.geodesic(0, 0.35, 0.6, 30);
  const c = G.map(([, v, up]) => M.rho(v) ** 2 * up);
  ok(Math.max(...c.map((x) => Math.abs(x - c[0]))) < 1e-6, 'Clairaut constant conserved');
  near(M.Kt(0), 1 / (M.Tr * (M.TR + M.Tr)), 1e-12); near(M.Kt(Math.PI), -1 / (M.Tr * (M.TR - M.Tr)), 1e-12);
  // the graph z = (x^2 + b y^2)/2: K = b at the origin and K = b / (1 + x^2 + b^2 y^2)^2
  for (const [b, x, y] of [[0.4, 0, 0], [-0.7, 0.3, -0.5], [1, 0.8, 0.2]]) near(M.gaussQuantities(b, x, y).Kp, b / (1 + x * x + b * b * y * y) ** 2, 1e-12);
  // helix: constant curvature a/(a^2+b^2) and torsion b/(a^2+b^2); frame orthonormal and right-handed
  for (const t of [-3, 0.4, 5]) {
    const F = M.frenet(M.SPACE[0].r, t), d = M.HA * M.HA + M.HB * M.HB;
    near(F.kap, M.HA / d, 1e-6); near(F.tau, M.HB / d, 1e-4);
    near(M.dot3(F.T, F.N), 0, 1e-9); near(M.dot3(F.N, F.B), 0, 1e-9); near(M.dot3(M.cross(F.T, F.N), F.B), 1, 1e-9);
  }
  // Viviani's curve lies on the sphere of radius 1.6 and its torsion is not identically 0 (not a plane curve)
  ok([0.3, 2, 5, 9].every((t) => { const p = M.SPACE[2].r(t); return Math.abs(Math.hypot(p[0] + 0.8, p[1], p[2]) - 1.6) < 1e-12; }), "Viviani's curve on a sphere");
  ok(Math.abs(M.frenet(M.SPACE[2].r, 1).tau) > 0.05, 'Viviani torsion nonzero');
  // Frenet-Serret: dT/ds = kappa N, checked by finite differences along the trefoil
  { const r = M.SPACE[1].r, t = 1.1, h = 1e-4, F = M.frenet(r, t), Tp = M.frenet(r, t + h).T, Tm = M.frenet(r, t - h).T;
    const dTds = [0, 1, 2].map((i) => (Tp[i] - Tm[i]) / (2 * h) / F.speed); [0, 1, 2].forEach((i) => near(dTds[i], F.kap * F.N[i], 2e-3)); }
  // principal curvatures: sphere-like ellipsoid point values, torus K = cos v /(r (R + r cos v)), K = k1 k2, Euler's formula endpoints
  { const Q = M.forms(M.SURF[1].x, 0.7, 0.9); near(Q.K, Math.cos(0.9) / (0.6 * (1.5 + 0.6 * Math.cos(0.9))), 1e-5); near(Q.K, Q.k1 * Q.k2, 1e-9); near(Math.abs(Q.k2), 1 / 0.6, 1e-4); }
  { const Q = M.forms(M.SURF[2].x, 0.3, 0); near(Q.K, -1 / (0.8 * 0.8), 1e-4); }   // hyperboloid x^2+y^2-z^2 = a^2 at its waist: K = -1/a^2
  { const Q = M.forms(M.SURF[0].x, 0, 0); near(Math.abs(Q.K), 1.6 * 1.6 / (1.1 * 1.1 * 0.8 * 0.8), 1e-4); }   // ellipsoid at (a,0,0): K = a^2/(b^2 c^2)
  near(M.euler(2, -1, 0), 2, 1e-12); near(M.euler(2, -1, Math.PI / 2), -1, 1e-12); near(M.euler(2, -1, Math.atan(Math.sqrt(2))), 0, 1e-12);
  { const Q = M.forms(M.SURF[1].x, 2, -1.2); near(M.dot3(Q.e1, Q.e2), 0, 1e-9); near(M.dot3(Q.e1, Q.n), 0, 1e-6); }
  // Gauss-Bonnet on the unit sphere: the octant triangle has three right angles and excess pi/2; random triangles agree with Van Oosterom-Strackee
  { const A = [1, 0, 0], B = [0, 1, 0], C = [0, 0, 1], a = M.triAngles(A, B, C); a.forEach((x) => near(x, Math.PI / 2, 1e-12)); near(M.triExcess(A, B, C), Math.PI / 2, 1e-12); }
  for (const [A, B, C] of [[[1, 0.2, 0.1], [0.1, 1, 0.3], [0.2, 0.1, 1]], [[0.9, -0.4, 0.2], [-0.3, 0.8, 0.5], [0.1, -0.2, 1]]]) {
    const a = M.triAngles(M.unit(A), M.unit(B), M.unit(C)); near(a[0] + a[1] + a[2] - Math.PI, M.triExcess(M.unit(A), M.unit(B), M.unit(C)), 1e-10);
  }
  { const P = M.slerp([1, 0, 0], [0, 1, 0], 0.5); near(P[0], Math.SQRT1_2, 1e-12); near(P[1], Math.SQRT1_2, 1e-12); }
};
