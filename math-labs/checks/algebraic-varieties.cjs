// Algebraic varieties: the singular points of y^2 = (x + a)(x^2 - b) satisfy f = f_x = f_y = 0 and exist exactly on the
// discriminant 4b(a^2 - b)^2 = 0, which agrees with the general cubic discriminant; node, isolated point and cusp are told
// apart by p''; the drawn real points lie on the curve. The surface mesher puts every vertex on F = t, its normals are
// grad F / |grad F|, its triangles face F > t, nothing lies outside the clipping ball and the cut edge is on the sphere;
// the cone point and the four Cayley nodes are mesh vertices; the Cayley critical points are found again by solving
// grad F = 0 from random starts; plane sections lie on both the plane and the surface and match the closed-form conic.
// Bezout: the intersections of a line or circle with a conic or cubic, counted with multiplicity in the complex
// projective plane, always number mn; each one satisfies both equations; known tangencies, points at infinity and the
// circular points come out with the right multiplicities; random real configurations have non-real points in pairs.
module.exports = (M, { ok, near }) => {
  const PI = Math.PI;
  let seed = 11; const rnd = () => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return seed / 4294967296; };

  // 1. plane cubics
  for (let i = 0; i < 40; i++) {
    const a = Math.round((4 * rnd() - 2) * 10) / 10, b = Math.round((5 * rnd() - 1) * 100) / 100;
    near(M.discCubic(a, -b, -a * b), M.cubicDisc(a, b), 1e-9);            // p = x^3 + a x^2 - b x - ab
    ok((M.cubicSingular(a, b).length > 0) === (Math.abs(M.cubicDisc(a, b)) < 1e-12), 'singular exactly on the discriminant');
    for (const piece of M.cubicCurve(a, b, 3.4, 40)) for (const q of piece.pts) near(M.cubicF(a, b, q[0], q[1]), 0, 1e-9);
  }
  for (const [a0, b0, type] of [[1, 0, 'node'], [-1, 0, 'isolated'], [-1.5, 2.25, 'node'], [0.7, 0.49, 'isolated'], [0, 0, 'cusp'], [-1, 1, 'node']]) {
    const [a, b] = M.snapAB(a0, b0 + 3e-9), s = M.cubicSingular(a, b);
    ok(s.length === 1 && s[0].type === type, `(${a0}, ${b0}) should be a ${type}`);
    near(M.cubicF(a, b, s[0].x, s[0].y), 0, 1e-12);
    const g = M.cubicGrad(a, b, s[0].x, s[0].y); near(g[0], 0, 1e-9); near(g[1], 0, 1e-12);
    ok(M.cubicKind(a, b) === type, 'kind agrees');
  }
  // the worked example: y^2 = (x - 1)^2 (x + 1), node at (1, 0) with tangent slopes +-sqrt 2
  { const s = M.cubicSingular(-1, 1)[0]; near(s.x, 1, 1e-12); near(s.pp, 4, 1e-12); near(s.slope, Math.SQRT2, 1e-12); near(M.cubicP(-1, 1, -1 / 3), 32 / 27, 1e-12); }
  ok(M.cubicSingular(-1, 1.01).length === 0 && M.cubicKind(-1, 1.01) === 'two' && M.cubicKind(1, -0.5) === 'one', 'off the discriminant the curve is smooth');
  // gradient is perpendicular to the drawn curve (finite differences along a branch)
  { const pts = M.cubicCurve(0.5, 1.5, 3.4, 400).find((p) => !p.closed).pts; for (const i of [450, 520, 600, 700]) { const p = pts[i], q = pts[i + 1], g = M.cubicGrad(0.5, 1.5, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2), t = [q[0] - p[0], q[1] - p[1]]; near((g[0] * t[0] + g[1] * t[1]) / (Math.hypot(...g) * Math.hypot(...t)), 0, 1e-3); } }

  // 2. surfaces
  const meshStats = (si, t, q) => {
    const S = M.SURF[si], m = M.surfMesh(si, t, q); let maxF = 0, maxR = 0, minDot = 1, rim = 0, wrong = 0;
    for (let i = 0; i < m.pos.length; i += 3) {
      const x = m.pos[i], y = m.pos[i + 1], z = m.pos[i + 2], g = S.G(x, y, z), gm = Math.hypot(g[0], g[1], g[2]);
      maxF = Math.max(maxF, Math.abs(S.F(x, y, z) - t) / Math.max(gm, 0.05)); const rr = Math.hypot(x, y, z); maxR = Math.max(maxR, rr); if (Math.abs(rr - M.RCLIP) < 1e-5) rim++;
      if (gm > 1e-3) minDot = Math.min(minDot, (m.nrm[i] * g[0] + m.nrm[i + 1] * g[1] + m.nrm[i + 2] * g[2]) / gm);
    }
    for (let i = 0; i < m.pos.length; i += 9) {
      const p = m.pos, ux = p[i + 3] - p[i], uy = p[i + 4] - p[i + 1], uz = p[i + 5] - p[i + 2], wx = p[i + 6] - p[i], wy = p[i + 7] - p[i + 1], wz = p[i + 8] - p[i + 2];
      const g = S.G((p[i] + p[i + 3] + p[i + 6]) / 3, (p[i + 1] + p[i + 4] + p[i + 7]) / 3, (p[i + 2] + p[i + 5] + p[i + 8]) / 3);
      if ((uy * wz - uz * wy) * g[0] + (uz * wx - ux * wz) * g[1] + (ux * wy - uy * wx) * g[2] < -1e-12) wrong++;
    }
    return { m, maxF, maxR, minDot, rim, wrong };
  };
  const hasVertex = (m, p) => { for (let i = 0; i < m.pos.length; i += 3) if (Math.hypot(m.pos[i] - p[0], m.pos[i + 1] - p[1], m.pos[i + 2] - p[2]) < 1e-6) return true; return false; };
  for (const [si, t] of [[0, 0], [0, 0.3], [0, -0.5], [1, 0], [1, 0.2], [1, -0.4], [2, 0], [2, -0.3]]) {
    const st = meshStats(si, t, 10);
    ok(st.m.tris > 3000, 'mesh is not empty');
    ok(st.maxF < 2e-5, `vertices lie on F = t (distance ${st.maxF})`);       // positions are stored in single precision
    ok(st.minDot > 0.99999, `normals are grad F / |grad F| (${st.minDot})`);
    ok(st.maxR < M.RCLIP + 1e-5 && st.rim > 300, 'clipped to the ball, with the cut edge on the sphere');
    ok(st.wrong === 0, 'every triangle faces the side F > t');
  }
  { const cone = M.surfMesh(0, 0, 10); ok(hasVertex(cone, [0, 0, 0]), 'the cone point is a vertex');
    ok(!hasVertex(M.surfMesh(0, 0.2, 10), [0, 0, 0]), 'no vertex at the origin on a smooth level');
    const cay = M.surfMesh(1, 0, 10); for (const p of [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]]) ok(hasVertex(cay, p), 'each Cayley node is a vertex'); }
  // the Cayley cubic: grad F = 0 solved by Newton from random starts finds the origin and the four nodes, and nothing else
  { const S = M.SURF[1], found = [];
    const solve3 = (A, b) => { const d = A[0][0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1]) - A[0][1] * (A[1][0] * A[2][2] - A[1][2] * A[2][0]) + A[0][2] * (A[1][0] * A[2][1] - A[1][1] * A[2][0]); if (Math.abs(d) < 1e-12) return null; const c = (k) => { const B = A.map((r, i) => r.map((x, j) => (j === k ? b[i] : x))); return (B[0][0] * (B[1][1] * B[2][2] - B[1][2] * B[2][1]) - B[0][1] * (B[1][0] * B[2][2] - B[1][2] * B[2][0]) + B[0][2] * (B[1][0] * B[2][1] - B[1][1] * B[2][0])) / d; }; return [c(0), c(1), c(2)]; };
    for (let k = 0; k < 300; k++) {
      let p = [5 * rnd() - 2.5, 5 * rnd() - 2.5, 5 * rnd() - 2.5], good = true;
      for (let it = 0; it < 60; it++) { const g = S.G(p[0], p[1], p[2]), H = [[2, -2 * p[2], -2 * p[1]], [-2 * p[2], 2, -2 * p[0]], [-2 * p[1], -2 * p[0], 2]], d = solve3(H, g); if (!d) { good = false; break; } p = [p[0] - d[0], p[1] - d[1], p[2] - d[2]]; }
      const g = S.G(p[0], p[1], p[2]); if (!good || !(Math.hypot(...g) < 1e-10)) continue;
      if (!found.some((f) => Math.hypot(f[0] - p[0], f[1] - p[1], f[2] - p[2]) < 1e-6)) found.push(p);
    }
    ok(found.length === 5, `five real critical points (found ${found.length})`);
    for (const c of S.crit) { ok(found.some((f) => Math.hypot(f[0] - c.p[0], f[1] - c.p[1], f[2] - c.p[2]) < 1e-8), 'listed critical point is found'); near(S.F(...c.p), c.val, 1e-12); const g = S.G(...c.p); near(Math.hypot(...g), 0, 1e-12); }
    ok(M.surfSingular(1, 0).pts.length === 4 && M.surfSingular(1, -1).pts.length === 1 && M.surfSingular(1, 0.5).pts.length === 0, 'Cayley: 4 nodes at t = 0, 1 point at t = -1');
    ok(M.surfSingular(2, 0).line && !M.surfSingular(2, 0.02).line && M.surfSingular(0, 0).pts.length === 1, 'Whitney line and cone point');
    // the edge of the tetrahedron through two nodes lies on the Cayley cubic
    for (const s of [-2, -0.3, 0.4, 1.7]) near(S.F(1, s, s), 0, 1e-12);
    // on the Whitney umbrella the gradient vanishes all along the z axis
    for (const z of [-2, -0.5, 0, 1.3]) { near(M.SURF[2].F(0, 0, z), 0, 1e-15); near(Math.hypot(...M.SURF[2].G(0, 0, z)), 0, 1e-15); } }
  // plane sections
  for (const [si, t, deg, h] of [[0, 0, 25, 0.8], [0, 0.4, 70, 0.5], [1, 0, 40, 0.3], [2, 0, 0, 1], [1, 0.3, 90, -0.6]]) {
    const sl = M.sliceCurve(si, t, deg * PI / 180, h, 120), S = M.SURF[si]; let cnt = 0;
    for (const ln of sl.lines) for (const q of ln) { const p = M.planePoint(sl.fr, q[0], q[1]); near(S.F(...p) - t, 0, 1e-6); near(p[0] * sl.fr.n[0] + p[2] * sl.fr.n[2], h, 1e-12); ok(Math.hypot(...p) <= M.RCLIP * 1.001, 'inside the ball'); cnt++; }
    ok(cnt > 50, 'section is not empty');
  }
  { // horizontal sections of the quadric are circles of radius sqrt(t + h^2)
    const sl = M.sliceCurve(0, 0.44, 0, 1.2, 120); for (const ln of sl.lines) for (const q of ln) near(Math.hypot(q[0], q[1]), Math.sqrt(0.44 + 1.44), 1e-6);
    ok(M.conicSlice(0, 25 * PI / 180, 0.8).type === 'ellipse' && M.conicSlice(0, 45 * PI / 180, 0.8).type === 'parabola' && M.conicSlice(0, 60 * PI / 180, 0.8).type === 'hyperbola', 'conic sections of the cone');
    ok(M.conicSlice(0, 30 * PI / 180, 0).type === 'point' && M.conicSlice(0, 60 * PI / 180, 0).type === 'lines' && M.conicSlice(0, PI / 4, 0).type === 'double', 'planes through the vertex');
    ok(M.conicSlice(0.5, 60 * PI / 180, 0.5).type === 'lines' && M.conicSlice(-0.5, 30 * PI / 180, 0.5).type === 'point' && M.conicSlice(-1, 0, 0.5).type === 'empty', 'tangent planes of the hyperboloids');
    // the closed form agrees with the equation restricted to the plane
    for (let k = 0; k < 20; k++) { const t = 2 * rnd() - 1, phi = rnd() * PI / 2, h = 3 * rnd() - 1.5, c = M.conicSlice(t, phi, h), fr = M.planeFrame(phi, h), u = 4 * rnd() - 2, v = 4 * rnd() - 2, p = M.planePoint(fr, u, v); near(c.A * u * u + v * v + c.Bc * u + c.C0, M.SURF[0].F(...p) - t, 1e-10); } }

  // 3. Bezout
  const cabs = (z) => Math.hypot(z[0], z[1]);
  const total = (r) => r.pts.reduce((s, p) => s + p.mult, 0);
  for (let k = 0; k < 120; k++) {
    const kind = k % 2, ci = k % 4 === 3 ? 3 : Math.floor(rnd() * 4), A = { kind, px: 6 * rnd() - 3, py: 6 * rnd() - 3, ang: rnd() * PI, rad: 0.3 + 2.7 * rnd() }, r = M.bezout(A, ci), mn = (kind + 1) * M.CURVES[ci].deg;
    ok(!r.common && total(r) === mn, `Bezout total ${total(r)} should be ${mn}`);
    ok(r.realAffine + r.realInf + r.complexAffine + r.complexInf === mn, 'the four classes add up');
    ok((r.complexAffine + r.complexInf) % 2 === 0, 'non-real intersections come in conjugate pairs');
    for (const p of r.pts) {
      const sc = Math.max(cabs(p.X), cabs(p.Y), cabs(p.Z), 1), Fh = M.curveFh(ci, p.X, p.Y, p.Z);
      ok(cabs(Fh) < 1e-6 * sc ** M.CURVES[ci].deg, 'each intersection lies on the fixed curve');
      // and on the movable one
      if (kind === 0) { const s = Math.sin(A.ang), c = Math.cos(A.ang), e = [s * (p.X[0] - A.px * p.Z[0]) - c * (p.Y[0] - A.py * p.Z[0]), s * (p.X[1] - A.px * p.Z[1]) - c * (p.Y[1] - A.py * p.Z[1])]; ok(cabs(e) < 1e-7 * sc, 'on the line'); }
      else { const dx = M.cx.sub(p.X, [A.px * p.Z[0], A.px * p.Z[1]]), dy = M.cx.sub(p.Y, [A.py * p.Z[0], A.py * p.Z[1]]), e = M.cx.sub(M.cx.add(M.cx.mul(dx, dx), M.cx.mul(dy, dy)), M.cx.mul([A.rad * A.rad, 0], M.cx.mul(p.Z, p.Z))); ok(cabs(e) < 1e-7 * sc * sc, 'on the circle'); }
    }
  }
  const B = (A, ci) => M.bezout(A, ci);
  { let r = B({ kind: 0, px: 0, py: -1, ang: 0 }, 0); ok(r.pts.length === 1 && r.pts[0].mult === 2 && r.realAffine === 2, 'tangent at the vertex of the parabola: one point, twice');
    r = B({ kind: 0, px: 1, py: 0, ang: PI / 2 }, 0); ok(r.realAffine === 1 && r.realInf === 1, 'vertical line and parabola: one intersection at infinity');
    r = B({ kind: 0, px: 0, py: -2, ang: 0 }, 0); ok(r.realAffine === 0 && r.complexAffine === 2, 'line below the parabola: a complex pair');
    r = B({ kind: 0, px: 0, py: 2, ang: 0 }, 1); ok(r.realAffine === 1 && r.realInf === 1, 'horizontal line and hyperbola'); near(r.pts.find((p) => !p.atInfinity).x[0], 0.5, 1e-9);
    r = B({ kind: 0, px: 0, py: 0, ang: 0 }, 1); ok(r.realInf === 2 && r.pts.length === 1 && r.pts[0].mult === 2, 'an asymptote is tangent at infinity');
    r = B({ kind: 1, px: 1.5, py: 0, rad: 1.5 }, 2); ok(r.realAffine === 2 && r.complexInf === 2, 'two circles: two real points and the two circular points');
    for (const p of r.pts.filter((q) => q.atInfinity)) { const w = M.cx.div(p.Y, p.X); near(w[0], 0, 1e-9); near(Math.abs(w[1]), 1, 1e-9); }
    for (const p of r.pts.filter((q) => !q.atInfinity)) { near(p.x[0], 4 / 3, 1e-9); near(Math.abs(p.y[0]), 2 * Math.sqrt(5) / 3, 1e-9); }
    r = B({ kind: 1, px: 3, py: 0, rad: 1 }, 2); ok(r.realAffine === 2 && r.pts.some((p) => p.mult === 2 && !p.atInfinity && Math.abs(p.x[0] - 2) < 1e-9), 'externally tangent circles touch at (2, 0), counted twice');
    r = B({ kind: 1, px: 3, py: 3, rad: 0.5 }, 2); ok(r.realAffine === 0 && r.complexAffine === 2 && r.complexInf === 2, 'disjoint circles');
    r = B({ kind: 1, px: 0, py: 0, rad: 2 }, 2); ok(r.common && r.total === Infinity, 'the same circle twice is a common component');
    r = B({ kind: 0, px: 0, py: 0, ang: PI / 4 }, 3); ok(r.pts.length === 1 && r.pts[0].mult === 3, 'a tangent to a branch at the node meets with multiplicity 3');
    r = B({ kind: 0, px: 0, py: 0, ang: PI / 3 }, 3); ok(r.pts.length === 2 && r.pts.some((p) => p.mult === 2 && Math.abs(p.x[0]) < 1e-7) && r.pts.some((p) => p.mult === 1 && Math.abs(p.x[0] - 2) < 1e-7), 'a line through the node: twice there, once at x = m^2 - 1');
    r = B({ kind: 0, px: 0, py: 0.3, ang: 0 }, 3); ok(r.realAffine === 3, 'the default line meets the nodal cubic three times');
    r = B({ kind: 0, px: 0, py: 1.2, ang: 0 }, 3); ok(r.realAffine === 1 && r.complexAffine === 2, 'higher up: one real and a complex pair'); }
  // the roots of G are the roots of a polynomial of the right degree
  { const { g, d } = M.bezoutForm({ kind: 1, px: 0.3, py: -0.4, rad: 1.1 }, 3); ok(d === 6 && g.length === 7, 'circle against cubic: degree 6');
    const z = M.polyRoots([-6, 11, -6, 1]).map((w) => w[0]).sort((a, b) => a - b); near(z[0], 1, 1e-9); near(z[1], 2, 1e-9); near(z[2], 3, 1e-9); }
  // the drawn fixed curves satisfy their equations
  for (let ci = 0; ci < 4; ci++) for (const ln of M.curveBPts(ci, 4.6)) for (const q of ln) near(M.curveF(ci, q[0], q[1]), 0, 1e-8);
};
