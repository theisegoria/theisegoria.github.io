// Cone dimensions: the slant height, sector angle 2 pi r / l and sector area pi r l (also as the integral of 2 pi rho ds);
// the volume as the integral of slice areas; every stage of the unrolling is an isometry of the flat sector (generators
// keep their length, the rim keeps its arc length, the first fundamental form is ds^2 + s^2 da^2, nothing goes below the
// table, it starts as the closed cone and ends flat); disc stacks bracket pi r^2 h / 3 with error O(1/n) and the midpoint
// stack with O(1/n^2); the frustum formula is the difference of two cones and similar cones scale as k, k^2, k^3; three
// funnel-fuls fill the cylinder and the funnel depth is the cube root of what is left; the best sector angle is
// 2 pi sqrt(2/3) by numerical maximisation; the largest cone in a sphere has h = 4R/3 and 8/27 of its volume; the
// geodesic length from the net equals the numerically minimised path on the cone; the lasso exists below 30 degrees.
module.exports = (M, { ok, near }) => {
  const PI = Math.PI, TAU = 2 * PI, r = (d) => d * PI / 180;
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  // 1. the triangle, the sector and the integrals
  near(M.slant(3, 4), 5, 1e-12); near(M.sectorAngle(3, 4), r(216), 1e-12); near(M.lateral(3, 4), 15 * PI, 1e-12); near(M.volume(3, 4), 12 * PI, 1e-12); near(M.totalArea(3, 4), 24 * PI, 1e-12);
  for (const [rr, hh] of [[3, 4], [1, 8], [4, 1], [2.35, 5.1]]) {
    const l = M.slant(rr, hh), th = M.sectorAngle(rr, hh);
    near(th * l, TAU * rr, 1e-12);                                         // the arc of the sector is the circumference
    near(M.sectorArea(l, th), M.lateral(rr, hh), 1e-10);                   // (theta/2) l^2 = pi r l
    near(M.lateralIntegral(rr, hh), M.lateral(rr, hh), 1e-8);
    near(M.volumeIntegral(rr, hh), M.volume(rr, hh), 1e-5);
    near(Math.tan(M.halfAngle(rr, hh)), rr / hh, 1e-12);
    ok(l > hh && l > rr, 'the slant height is the hypotenuse');
  }
  // 2. the unrolling is isometric at every stage
  for (const [rr, hh] of [[3, 4], [1, 8], [4, 1], [2.2, 3.3]]) for (const u of [0, 0.1, 0.3, 0.45, 0.7, 0.93, 1]) {
    const g = M.stage(rr, hh, u), l = g.l, N = 4000;
    for (const a of [-0.5, -0.21, 0, 0.37, 0.5]) near(dist(M.netPoint(rr, hh, u, 0, a * g.theta), M.netPoint(rr, hh, u, l, a * g.theta)), l, 1e-9);
    let arc = 0, zmin = 1e9;
    for (let i = 0; i < N; i++) arc += dist(M.netPoint(rr, hh, u, l, (-0.5 + i / N) * g.theta), M.netPoint(rr, hh, u, l, (-0.5 + (i + 1) / N) * g.theta));
    near(arc, TAU * rr, 1e-4);
    const e = 1e-5;
    for (const [s, a] of [[0.3 * l, 0.1 * g.theta], [0.8 * l, -0.4 * g.theta], [l, 0.49 * g.theta]]) {
      const p = M.netPoint(rr, hh, u, s, a), ps = M.netPoint(rr, hh, u, s - e, a), pa = M.netPoint(rr, hh, u, s, a - e);
      const ds = [0, 1, 2].map((k) => (p[k] - ps[k]) / e), da = [0, 1, 2].map((k) => (p[k] - pa[k]) / e);
      near(Math.hypot(...ds), 1, 1e-4); near(Math.hypot(...da), s, 1e-3); near(ds[0] * da[0] + ds[1] * da[1] + ds[2] * da[2], 0, 1e-3);
      const n = M.netNormal(rr, hh, u, s, a); near(Math.hypot(...n), 1, 1e-12); near(n[0] * ds[0] + n[1] * ds[1] + n[2] * ds[2], 0, 1e-4); near(n[0] * da[0] + n[1] * da[1] + n[2] * da[2], 0, 1e-3);
    }
    for (let i = 0; i <= 60; i++) for (let j = 0; j <= 12; j++) zmin = Math.min(zmin, M.netPoint(rr, hh, u, l * j / 12, (-0.5 + i / 60) * g.theta)[2]);
    ok(zmin > -1e-9, 'the sheet never goes below the table');
    near(dist(M.netPoint(rr, hh, u, l, 0), [rr, 0, 0]), 0, 1e-9);           // the hinge point stays where the rim touches the base
  }
  { const rr = 3, hh = 4, g = M.stage(rr, hh, 0);
    for (const [s, a] of [[1, 0.2], [3.3, -1.1], [5, 1.7]]) { const p = M.netPoint(rr, hh, 0, s, a); near(Math.hypot(p[0], p[1]), rr * (1 - p[2] / hh), 1e-9); }  // closed: on the cone
    near(dist(M.netPoint(rr, hh, 0, 2, g.theta / 2), M.netPoint(rr, hh, 0, 2, -g.theta / 2)), 0, 1e-9);                                                       // the seam is shut
    ok(dist(M.netPoint(rr, hh, 0.6, 2, g.theta / 2), M.netPoint(rr, hh, 0.6, 2, -g.theta / 2)) > 0.5, 'and open later');
    const apex = M.netPoint(rr, hh, 1, 0, 0); near(apex[0], rr + 5, 1e-9);
    for (const [s, a] of [[1, 0.2], [3.3, -1.1], [5, 1.7]]) { const p = M.netPoint(rr, hh, 1, s, a); near(p[2], 0, 1e-9); near(dist(p, apex), s, 1e-9); near(Math.atan2(p[1], apex[0] - p[0]), a, 1e-9); }     // flat: the polar sector itself
    near(M.stage(rr, hh, M.UA).rho, Math.asin(0.6) + PI / 2, 1e-12);       // end of the tip: lying on a generator
  }
  // 3. disc stacks
  for (const [rr, hh] of [[3, 6], [2, 5]]) {
    const V = M.volume(rr, hh);
    for (const n of [1, 2, 8, 37, 60, 500]) {
      const up = M.discSum(rr, hh, n, 'upper'), lo = M.discSum(rr, hh, n, 'lower'), mid = M.discSum(rr, hh, n, 'mid');
      near(up, M.discSumClosed(rr, hh, n, 'upper'), 1e-8 * V); near(lo, M.discSumClosed(rr, hh, n, 'lower'), 1e-8 * V); near(mid, M.discSumClosed(rr, hh, n, 'mid'), 1e-8 * V);
      ok(lo < V && V < up, 'the volume lies between the stacks');
      near(up - lo, PI * rr * rr * hh / n, 1e-8 * V);
      near(up - V, PI * rr * rr * hh * (1 / (2 * n) + 1 / (6 * n * n)), 1e-8 * V);
      near((V - mid) / V, 1 / (4 * n * n), 1e-9);
    }
    near((M.discSum(rr, hh, 4000) - V) * 4000, PI * rr * rr * hh / 2, 0.01 * V);     // error times n tends to pi r^2 h / 2
    ok((M.discSum(rr, hh, 20) - V) / (M.discSum(rr, hh, 40) - V) > 1.9 && (M.discSum(rr, hh, 20) - V) / (M.discSum(rr, hh, 40) - V) < 2.1, 'first order');
    for (const z of [0, 1, 2.5]) near(M.sliceArea(rr, hh, z), PI * rr * rr * (1 - z / hh) ** 2, 1e-12);
  }
  // 4. frustum and similar cones
  for (const [R, H, z] of [[3, 6, 3], [3, 6, 0.3], [3, 6, 5.7], [2, 7, 4.4]]) {
    const c = M.cutCone(R, H, z);
    near(c.frustum, M.volume(R, H) - M.volume(c.rt, H - z), 1e-10);
    near(c.frustum + c.top, M.volume(R, H), 1e-10);
    near(c.top / M.volume(R, H), c.k ** 3, 1e-12); near(c.topLateral / M.lateral(R, H), c.k ** 2, 1e-12); near(M.slant(c.rt, H * c.k) / M.slant(R, H), c.k, 1e-12);
    near(c.frustumLateral + c.topLateral, M.lateral(R, H), 1e-10);
  }
  near(M.frustum(3, 1.5, 3), 15.75 * PI, 1e-10); near(M.frustum(2, 0, 5), M.volume(2, 5), 1e-12); near(M.frustum(2, 2, 5), PI * 4 * 5, 1e-12);
  ok(M.frustum(3, 1, 4) < 4 * (M.baseArea(3) + M.baseArea(1)) / 2, 'the average of the end areas overestimates');
  // 5. pouring
  { const R = 3, H = 6, V = M.volume(R, H);
    near(M.pourState(R, H, 3).level, H, 1e-12); near(M.pourState(R, H, 1).level, H / 3, 1e-12);
    for (const p of [0, 0.4, 1, 1.73, 2.999, 3]) {
      const s = M.pourState(R, H, p), inFunnel = M.volume(R * s.depth / H, s.depth), waiting = Math.max(0, 3 - s.index) * V;
      near(PI * R * R * s.level + inFunnel + waiting, 3 * V, 1e-9);                  // water is conserved
    }
    near(M.pourState(R, H, 0.5).depth, H * Math.cbrt(0.5), 1e-12); near(M.pourState(R, H, 0.875).depth, H / 2, 1e-12); ok(!M.pourState(R, H, 2).pouring && M.pourState(R, H, 2.5).pouring, 'stream'); }
  // 6. the best sector, by numerical maximisation
  { const t = M.argmax((x) => M.sectorVolume(1, x), 0.1, TAU - 0.01);
    near(t, TAU * Math.sqrt(2 / 3), 1e-6); near(t, M.THETA_OPT, 1e-6); near(t * 180 / PI, 293.9388, 1e-3);
    const c = M.sectorCone(2.5, t); near(c.h, 2.5 / Math.sqrt(3), 1e-6); near(c.V, TAU * 2.5 ** 3 / (9 * Math.sqrt(3)), 1e-9); near(Math.tan(M.halfAngle(c.r, c.h)), Math.SQRT2, 1e-5);
    near(M.sectorVolume(1, 1.2), M.sectorArea(1, 1.2) ** 2 * Math.sqrt(1 - (1.2 / TAU) ** 2) / (3 * PI), 1e-12);
    for (const x of [0.5, 2, 3]) near(M.twoConeVolume(1, x), M.twoConeVolume(1, TAU - x), 1e-12);
    const t2 = M.argmax((x) => M.twoConeVolume(1, x), PI, TAU - 0.01);
    near(t2 * 180 / PI, 243.355, 0.01); ok(M.twoConeVolume(1, t2) > M.twoConeVolume(1, PI) && M.twoConeVolume(1, PI) > M.sectorVolume(1, M.THETA_OPT), 'two cones beat one, and the even split is not the best'); }
  // 7. the largest cone in a sphere
  { const Rs = 1.7, hc = M.argmax((x) => M.inscribedCone(Rs, x).V, 0.01, 2 * Rs - 0.01);
    near(hc, 4 * Rs / 3, 1e-6); near(M.inscribedCone(Rs, hc).V / (4 * PI * Rs ** 3 / 3), 8 / 27, 1e-9); near(M.inscribedCone(Rs, hc).r, Rs * Math.sqrt(8) / 3, 1e-6); }
  // 8. geodesics: the net's straight line against a path minimised on the cone itself
  // the path as a graph s(phi) over equally spaced phi: relax each s_i by guarded Newton steps until the
  // polygon on the cone is as short as it can be
  const minimise = (alpha, Lg, A, B, N = 32) => {
    const P = M.naivePath(A[0], A[1], B[0], B[1], N).map((q) => q.slice());
    const X = (q) => M.conePoint(alpha, Lg, q[0], q[1]);
    const cost = (i, s) => dist(X(P[i - 1]), X([s, P[i][1]])) + dist(X([s, P[i][1]]), X(P[i + 1]));
    for (let it = 0; it < 5000; it++) for (let i = 1; i < N; i++) {
      const e = 1e-4, s = P[i][0], f0 = cost(i, s), fp = cost(i, s + e), fm = cost(i, s - e), d1 = (fp - fm) / (2 * e), d2 = (fp - 2 * f0 + fm) / (e * e);
      if (d2 > 1e-9) { const sn = Math.max(1e-3, s - d1 / d2); if (cost(i, sn) <= f0) P[i][0] = sn; }
    }
    return M.pathLength(alpha, Lg, P);
  };
  for (const [al, A, B] of [[20, [3.3, r(-135)], [1.7, r(-20)]], [35, [3.5, 0.2], [3.5, 2.6]], [12, [2, 1], [3.8, -1.9]], [50, [1.2, 0], [3.9, 3]]]) {
    const alpha = r(al), exact = M.geoLength(alpha, A[0], A[1], B[0], B[1]);
    const gp = M.geoPath(alpha, A[0], A[1], B[0], B[1], 600);
    near(M.pathLength(alpha, 4, gp), exact, 1e-4);                           // the carried-back segment has the net's length
    near(gp[0][0], A[0], 1e-12); near(gp[600][0], B[0], 1e-9); near(M.wrap(gp[600][1] - B[1]), 0, 1e-9);
    const num = minimise(alpha, 4, A, B);
    near(num, exact, 2e-3 * exact);                                        // a 32-chord polygon is a little short of the curve
    ok(M.pathLength(alpha, 4, M.naivePath(A[0], A[1], B[0], B[1], 600)) > exact + 1e-3, 'the constant-rate path is longer');
    const q = M.conePoint(alpha, 4, 2.2, 0.7); near(Math.hypot(q[0], q[1]), (4 * Math.cos(alpha) - q[2]) * Math.tan(alpha), 1e-12);
  }
  near(M.geoLength(Math.asin(0.25), 4, 0, 4, PI), 8 * Math.sin(PI / 8), 1e-12);  // radius 1, slant 4: half-way round is 45 degrees on the net
  near(M.geoLength(r(20), 3, 0, 2, r(120)), 1.98729, 1e-4);
  // 9. the lasso
  ok(M.lasso(r(29.9), 2).holds && !M.lasso(r(30.1), 2).holds && !M.lasso(r(30), 2).holds, 'the lasso holds below 30 degrees');
  { const a = Math.asin(0.25), s = 4, l = M.lasso(a, s); near(l.theta, PI / 2, 1e-12); near(l.length, 4 * Math.SQRT2, 1e-12); near(l.closest, 4 * Math.SQRT1_2, 1e-12);
    const path = M.lassoPath(a, s, 0.3, 2000); near(M.pathLength(a, 4, path), l.length, 1e-4); near(path[0][0], s, 1e-9); near(path[2000][0], s, 1e-9); near(Math.abs(M.wrap(path[2000][1] - path[0][1])), 0, 1e-9);
    near(Math.min(...path.map((q) => q[0])), l.closest, 1e-6); ok(l.length < TAU * s * Math.sin(a), 'shorter than the circle through the knot'); }
  // 10. picking: a ray aimed at a point of the cone returns it
  { const alpha = r(25), p = M.conePoint(alpha, 4, 2.4, -1.1), o = [3, -14, 6], hit = M.rayCone(alpha, 4, o, [p[0] - o[0], p[1] - o[1], p[2] - o[2]]);
    near(hit[0], 2.4, 1e-9); near(hit[1], -1.1, 1e-9); ok(M.rayCone(alpha, 4, o, [0, 0, 1]) === null, 'a ray that misses'); }
};
