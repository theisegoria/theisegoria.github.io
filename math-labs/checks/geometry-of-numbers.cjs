// Geometry of numbers. Lagrange-Gauss reduction keeps |det| and changes the basis by integer matrices; its output is
// reduced (|b1| <= |b2|, |b1.b2| <= |b1|^2/2), b1 is a shortest vector found again by brute force, tau lies in the
// fundamental domain of SL2(Z), the orthogonality defect is at most 2/sqrt 3 and lambda_1^2 <= (2/sqrt 3) det with equality
// for the hexagonal lattice. Every prime p = 1 mod 4 up to 400 comes out as a^2 + b^2. Minkowski: the folded pieces of K/2
// have total area area(K)/4; they overlap exactly when K holds a nonzero lattice point; above 4 det the witness p - q is a
// nonzero lattice vector inside K. Packings: published densities pi/6, pi sqrt3/8, pi/sqrt18, kissing numbers 6, 8, 12, 12,
// Voronoi cells (cube, truncated octahedron, rhombic and trapezo-rhombic dodecahedra) with the right face and vertex counts,
// Euler's formula, volume equal to the volume per sphere, and HCP is not a lattice.
module.exports = (M, { ok, near }) => {
  let seed = 7; const rnd = () => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return seed / 4294967296; };
  const cr = (a, b) => a[0] * b[1] - a[1] * b[0], dt = (a, b) => a[0] * b[0] + a[1] * b[1], ln = (a) => Math.hypot(a[0], a[1]);
  const isInt = (x) => Math.abs(x - Math.round(x)) < 1e-6;

  // 1. Lagrange-Gauss reduction on random bases
  let maxHermite = 0;
  for (let it = 0; it < 300; it++) {
    const b1 = [8 * rnd() - 4, 6 * rnd() - 3], b2 = [8 * rnd() - 4, 6 * rnd() - 3], d = cr(b1, b2);
    if (Math.abs(d) < 0.3) continue;
    const g = M.gauss(b1, b2);
    for (const s of g.states) {
      near(Math.abs(cr(s.b1, s.b2)), Math.abs(d), 1e-9);
      // each basis is an integer combination of the original one
      for (const w of [s.b1, s.b2]) { const c = [cr(w, b2) / d, cr(b1, w) / d]; ok(isInt(c[0]) && isInt(c[1]), 'reduction is an integer change of basis'); }
    }
    ok(ln(g.b1) <= ln(g.b2) + 1e-9 && Math.abs(dt(g.b1, g.b2)) <= dt(g.b1, g.b1) / 2 + 1e-9, 'output is Lagrange-Gauss reduced');
    const sh = M.shortest(b1, b2, ln(g.b1) + 0.5);
    near(ln(sh.p), ln(g.b1), 1e-9);
    const t = M.tauOf(g.b1, g.b2); ok(Math.abs(t[0]) <= 0.5 + 1e-9 && Math.hypot(t[0], t[1]) >= 1 - 1e-9, 'tau in the fundamental domain');
    ok(M.defect(g.b1, g.b2) <= 2 / Math.sqrt(3) + 1e-9, 'orthogonality defect at most 2/sqrt 3');
    maxHermite = Math.max(maxHermite, dt(g.b1, g.b1) / Math.abs(d));
  }
  ok(maxHermite <= 2 / Math.sqrt(3) + 1e-9, 'Hermite bound in the plane');
  { const g = M.gauss([7, 3 * Math.sqrt(3)], [4, 2 * Math.sqrt(3)]); near(dt(g.b1, g.b1) / Math.abs(cr(g.b1, g.b2)), 2 / Math.sqrt(3), 1e-9); near(ln(g.b1), 2, 1e-9); }
  // the default basis of the experiment: five steps to (0.3, 1.0), (1.2, 0.1)
  { const g = M.gauss([3.9, 1.3], [2.7, 1.2]); ok(g.states.length === 6, 'five steps'); near(g.b1[0], 0.3, 1e-9); near(g.b1[1], 1, 1e-9); near(g.b2[0], 1.2, 1e-9); near(g.b2[1], 0.1, 1e-9);
    ok(g.states.filter((s) => s.op === 'swap').length === 3, 'three swaps'); }
  // an already reduced basis is left alone
  ok(M.gauss([1, 0], [0.3, 1.2]).states.length === 1, 'reduced input: no steps');

  // 2. sums of two squares
  const isPrime = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  for (let p = 3; p < 400; p++) if (isPrime(p)) {
    if (p % 4 === 3) { ok(M.sqrtMinus1(p) === null, '-1 is not a square mod p = 3 mod 4'); continue; }
    const t = M.twoSquares(p); ok(t.a * t.a + t.b * t.b === p && (t.u * t.u + 1) % p === 0, `${p} = a^2 + b^2`);
  }
  { const t = M.twoSquares(13); ok(t.a === 2 && t.b === 3 && t.u === 5, '13 = 2^2 + 3^2 with u = 5'); }

  // 3. Minkowski's theorem, folded
  for (let it = 0; it < 160; it++) {
    const b1 = [4 * rnd() - 2, 4 * rnd() - 2], b2 = [4 * rnd() - 2, 4 * rnd() - 2]; if (Math.abs(cr(b1, b2)) < 0.4) continue;
    const a = 0.4 + 3 * rnd(), b = 0.3 + 2 * rnd(), ang = Math.PI * rnd(), K = M.ellipsePoly(a, b, ang, 360), F = M.fold(b1, b2, K);
    if (!F) continue;
    near(F.total, M.polyArea(K) / 4, 1e-9 * (1 + M.polyArea(K)));
    const pts = M.latticePts(b1, b2, Math.max(a, b) + 0.1).filter((q) => q.i || q.j);
    // skip configurations with a lattice point on the boundary, where the strict and weak tests disagree
    if (pts.some((q) => Math.abs(M.ellipseVal(a, b, ang, q.p) - 1) < 2e-3)) continue;
    const hasPoint = pts.some((q) => M.inPoly(K, q.p, 1e-9));
    ok(hasPoint === F.overlaps.length > 0, 'the pieces overlap exactly when K holds a nonzero lattice point');
    if (M.polyArea(K) > 4 * Math.abs(cr(b1, b2))) {
      ok(hasPoint && F.witness, 'area above 4 det forces a point');
      const w = F.witness.lp, d = cr(b1, b2), c = [cr(w, b2) / d, cr(b1, w) / d];
      ok(isInt(c[0]) && isInt(c[1]) && Math.hypot(...w) > 1e-6 && M.inPoly(K, w, -1e-9), 'witness is a nonzero lattice vector in K');
      ok(M.inPoly(K, [2 * F.witness.p[0], 2 * F.witness.p[1]], -1e-9) && M.inPoly(K, [-2 * F.witness.q[0], -2 * F.witness.q[1]], -1e-9), '2p and -2q lie in K');
    }
  }
  // the square lattice and a disc: radius 0.99 holds no nonzero point; radius 1.13 has area just above 4 and holds four
  { const mk = M.minkowski([1, 0], [0, 1], 0.99, 0.99, 0); ok(mk.inside.length === 0 && mk.F.overlaps.length === 0, 'unit square lattice, disc of radius 0.99: empty');
    const mk2 = M.minkowski([1, 0], [0, 1], 1.13, 1.13, 0); ok(mk2.ratio > 1 && mk2.inside.length === 4, 'radius 1.13: area above 4, four points'); }

  // 4. sphere packings
  const want = [[Math.PI / 6, 6, 6, 8], [Math.PI * Math.sqrt(3) / 8, 8, 14, 24], [Math.PI / Math.sqrt(18), 12, 12, 14], [Math.PI / Math.sqrt(18), 12, 12, 14]];
  M.PK.forEach((P, i) => {
    near(M.density(P), want[i][0], 1e-12);
    for (const k of [0, 1, 2]) {
      const kz = M.kissing(P, k); near(kz.d, 1, 1e-12); ok(kz.n === want[i][1], `${P.key}: kissing number ${want[i][1]}`);
      const v = M.voronoi(P, k); ok(v.faces.length === want[i][2] && v.verts.length === want[i][3], `${P.key}: Voronoi faces and vertices`);
      ok(v.verts.length - v.edges.length + v.faces.length === 2, 'Euler formula for the cell');
      near(v.volume, M.volPerSite(P), 1e-9);
      // the inscribed ball of radius 1/2 touches exactly the faces cut by nearest neighbours
      ok(v.faces.filter((f) => Math.abs(f.dist - 0.5) < 1e-9).length === want[i][1], 'the ball touches one face per contact');
    }
  });
  near(M.voronoi(M.PK[1], 0).faces.filter((f) => Math.abs(f.dist - 1 / Math.sqrt(3)) < 1e-9).length, 6, 1e-12);
  // HCP is not a lattice: twice the A -> B vector is not a site, while in FCC the sites are closed under addition
  { const P = M.PK[3], ab = [0.5, Math.sqrt(3) / 6, P.dz], two = [2 * ab[0], 2 * ab[1], 2 * ab[2]];
    const isSite = (Q, p) => M.layerSites(Q, Math.round(p[2] / Q.dz), p[0], p[1], 1e-6).length === 1;
    ok(isSite(P, ab) && !isSite(P, two), 'HCP: B site, but 2(A -> B) is a hollow');
    ok(isSite(M.PK[2], two), 'FCC: 2(A -> B) is a site'); }
};
