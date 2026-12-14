// Riemannian geometry. (1) The geodesic equation solved extrinsically (no tangential acceleration on a level set) agrees
// with the geodesic equation in the torus chart with the closed-form Christoffel symbols, which the numerical Christoffel
// symbols of the chart also reproduce. On the sphere of radius R every first conjugate point is at distance pi R (the
// antipode), and on the ellipsoid the Jacobi field J'' + K J = 0 matches the spreading of neighboring geodesics measured
// directly. Gauss-Bonnet: the total curvature is 4 pi for the sphere and the ellipsoid and 0 for the torus. Clairaut: on
// the torus, a surface of revolution, the angular momentum x y' - y x' is conserved along a geodesic. Curvature at the
// ellipsoid's vertex is a^2/(b^2 c^2). (2) Holonomy of parallel transport round a latitude circle is 2 pi (1 - sin phi),
// the enclosed area of the unit sphere, and round a cone 2 pi (1 - sin alpha); the geodesic curvature integral and the
// holonomy add up to 2 pi (Gauss-Bonnet for the cap). (3) On a graph surface the curvature of a Gaussian bump at its top is
// A^2/w^4 and of the saddle A x y E is -A^2; the scalar Jacobi equation predicts the focal point of the beam where the
// neighboring geodesics actually cross; a bump and a dimple have identical geodesics; the flat plane keeps f = 1; the
// saddle only spreads.
module.exports = (M, { ok, near, values }) => {
  // 1. Christoffel symbols of the torus chart, numerical against closed form
  const T2 = M.surface(2);
  for (const [u, v] of [[0.3, 0.8], [-1.2, 2.4], [2.0, -0.4]]) {
    const G = M.christoffel(T2, u, v), Gc = M.torusGamma(v);
    near(G[0][0][1], Gc.uuv, 1e-5); near(G[1][0][0], Gc.vuu, 1e-5);
    ok(Math.abs(G[0][0][0]) < 1e-6 && Math.abs(G[1][1][1]) < 1e-6, 'Gamma^u_uu = Gamma^v_vv = 0 on the torus');
  }
  // extrinsic geodesic against the chart geodesic with Christoffel symbols
  for (const [u0, v0, th] of [[0.3, 0.8, 0.6], [1.0, 2.5, 2.2], [-0.5, -1.0, 4.0]]) {
    const F = M.frame(T2, u0, v0), ray = M.shoot(T2, F.p, M.dirVec(F, th), 3, 0.01), y = M.torusChartGeodesic(u0, v0, th, 3);
    const q = T2.X(y[0], y[1]), p = ray.pts[ray.pts.length - 1];
    ok(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) < 1e-6, `torus geodesic from (${u0}, ${v0}): extrinsic and Christoffel forms agree`);
  }
  // Clairaut: x y' - y x' is constant along a torus geodesic
  { const F = M.frame(T2, 0.4, 1.1), ray = M.shoot(T2, F.p, M.dirVec(F, 0.9), 6, 0.01), Lz = [];
    for (let i = 1; i + 1 < ray.pts.length; i += 25) { const a = ray.pts[i - 1], b = ray.pts[i + 1], p = ray.pts[i]; Lz.push((p[0] * (b[1] - a[1]) - p[1] * (b[0] - a[0])) / (2 * ray.h)); }
    ok(Math.max(...Lz) - Math.min(...Lz) < 1e-4, 'Clairaut: angular momentum is conserved along a torus geodesic'); }
  // the sphere: all conjugate points at distance pi R, at the antipode
  { const F = M.fan(0, 30, 20, 48, 4.5);
    ok(F.rays.every((r) => Math.abs(r.tc - Math.PI * 1.25) < 1e-4), 'sphere: first conjugate distance pi R in every direction');
    ok(F.rays.every((r) => Math.hypot(r.cp[0] + F.p[0], r.cp[1] + F.p[1], r.cp[2] + F.p[2]) < 1e-3), 'sphere: every conjugate point is the antipode');
    near(F.K0, 1 / 1.5625, 1e-9); }
  // the ellipsoid: Jacobi field against the measured spreading of neighboring geodesics
  { const S = M.surface(1), F = M.frame(S, 0.4, 0.5), th = 1.1, d = 1e-5, T = 3.2;
    const r0 = M.shoot(S, F.p, M.dirVec(F, th), T, 0.005), rp = M.shoot(S, F.p, M.dirVec(F, th + d), T, 0.005), rm = M.shoot(S, F.p, M.dirVec(F, th - d), T, 0.005);
    let worst = 0;
    for (let i = 40; i < r0.pts.length; i += 40) { const a = rp.pts[i], b = rm.pts[i], sep = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / (2 * d); worst = Math.max(worst, Math.abs(sep - Math.abs(r0.J[i]))); }
    ok(worst < 2e-4, `ellipsoid: |J(t)| equals the measured spreading of neighboring geodesics (worst ${worst.toExponential(1)})`);
    const [a, b, c] = M.ELL[1]; near(M.gaussK(S, [a, 0, 0]), (a * a) / (b * b * c * c), 1e-12); near(M.gaussK(S, [0, 0, c]), (c * c) / (a * a * b * b), 1e-12); }
  // torus curvature at the outer and inner equator
  near(M.gaussK(T2, [M.TOR.R + M.TOR.r, 0, 0]), 1 / (M.TOR.r * (M.TOR.R + M.TOR.r)), 1e-12);
  near(M.gaussK(T2, [M.TOR.R - M.TOR.r, 0, 0]), -1 / (M.TOR.r * (M.TOR.R - M.TOR.r)), 1e-12);
  // Gauss-Bonnet
  near(M.totalCurvature(0, 160) / (4 * Math.PI), 1, 1e-3); near(M.totalCurvature(1, 160) / (4 * Math.PI), 1, 1e-3); near(M.totalCurvature(2, 160), 0, 1e-6);

  // 2. holonomy
  for (const phi of [0.15, 0.5, 0.9, 1.3]) {
    near(M.holonomyNumeric(0, phi, 1, 1440), M.holonomyClosed(phi), 1e-4);
    near(M.holonomyNumeric(0, phi, 1, 1440) + M.geodesicCurvatureIntegral(0, phi), 2 * Math.PI, 1e-4);
  }
  for (const [al, d] of [[0.3, 0.6], [0.3, 1.9], [1.1, 1.2]]) near(M.holonomyNumeric(1, al, d, 1440), 2 * Math.PI * (1 - Math.sin(al)), 1e-4);
  ok(Math.abs(M.holonomyNumeric(1, 0.5, 0.5) - M.holonomyNumeric(1, 0.5, 2.0)) < 1e-6, 'cone holonomy does not depend on the loop size');
  // transport preserves length and stays tangent
  { const lp = M.sphereLoop(0.6, 400), V = M.transport(lp.nrm, [0, 1, 0]);
    ok(V.every((w, i) => Math.abs(Math.hypot(...w) - 1) < 1e-12 && Math.abs(w[0] * lp.nrm[i][0] + w[1] * lp.nrm[i][1] + w[2] * lp.nrm[i][2]) < 1e-9), 'parallel transport keeps length and tangency'); }

  // 3. Jacobi fields of the beam
  near(M.Kgraph(M.graphH(0, 0.8)(0, 0)), 0.64 / 0.75 ** 4, 1e-12);
  near(M.Kgraph(M.graphH(3, 0.7)(0, 0)), -0.49, 1e-12);
  for (const A of [0.5, 0.8, 1.1]) {
    const B = M.beam(0, A, 0);
    ok(Number.isFinite(B.sJ) && Math.abs(B.sJ - B.sMeas) < 2e-3, `bump A = ${A}: focal point from f'' + K f = 0 (${B.sJ.toFixed(3)}) is where neighbors cross (${B.sMeas.toFixed(3)})`);
    let worst = 0; B.meas.forEach((y, i) => { worst = Math.max(worst, Math.abs(y - B.central.f[i])); });
    ok(worst < 1e-3, `bump A = ${A}: the scalar Jacobi equation tracks the measured separation`);
  }
  { const b0 = M.beam(0, 0.9, 0.3), b1 = M.beam(1, 0.9, 0.3);
    ok(b0.rays.every((r, i) => r.length === b1.rays[i].length && r.every((p, j) => Math.abs(p[0] - b1.rays[i][j][0]) + Math.abs(p[1] - b1.rays[i][j][1]) < 1e-12)), 'a bump and a dimple have the same geodesics'); }
  { const B = M.beam(2, 0.8, 0); ok(B.central.f.every((y) => Math.abs(y - 1) < 1e-12) && !Number.isFinite(B.sJ), 'the flat plane keeps f = 1'); }
  { const B = M.beam(3, 1.0, 0); ok(B.central.K.every((k) => k <= 1e-12), 'the saddle has K <= 0 along the central ray');
    ok(B.central.f.every((y, i, a) => i === 0 || y >= a[i - 1] - 1e-12) && B.central.f[B.central.f.length - 1] > 2, 'negative curvature only spreads the beam'); }
};
