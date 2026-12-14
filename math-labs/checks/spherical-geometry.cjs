// Spherical geometry. (1) Girard's area alpha + beta + gamma - pi agrees with the Van Oosterom and Strackee formula, which uses
// no angles, on random triangles; the octant has area pi/2; the spherical laws of cosines (for sides and for angles) hold;
// equilateral triangles have the closed-form angle cos A = cos s / (1 + cos s) and tend to the Euclidean area (sqrt 3 / 4) s^2;
// counting points of a Fibonacci lattice gives each double lune the area 4 alpha, the triangle the area E, and shows the
// lunes cover everything once except the triangle and its antipode, three times. Hammer's projection is invertible and
// equal-area (Jacobian cos phi, ellipse area 4 pi). (2) Great-circle distance by haversine equals the central angle of the
// vectors, London to New York is 5570 km on a 6371 km sphere, the rhumb line is never shorter and its formula matches the
// length of the sampled loxodrome, the two coincide on the equator and on meridians, Clairaut's cos(phi) sin(theta) is
// constant along great circles, and Mercator's y has dy/dphi = sec(phi) with gd its inverse. (3) Counts V, E, F of the five
// Platonic solids and the truncated icosahedron, V - E + F = 2, spherical tilings of total area 4 pi with angle sums 2 pi at
// every vertex, and Descartes' total defect 4 pi, also after a vertex is moved.
module.exports = (M, { ok, near, values }) => {
  const PI = Math.PI, DEG = PI / 180;
  let seed = 12345; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const rpt = () => { const z = 2 * rnd() - 1, a = 2 * PI * rnd(), r = Math.sqrt(1 - z * z); return [r * Math.cos(a), r * Math.sin(a), z]; };

  // 1. Girard against an angle-free formula, on 300 random triangles
  let gOK = true, lcOK = true, dualOK = true;
  for (let i = 0; i < 300; i++) {
    const A = rpt(), B = rpt(), C = rpt(), t = M.triangle(A, B, C);
    if (Math.abs(t.det) < 1e-3) continue;
    if (Math.abs(t.E - t.Eoost) > 1e-9) gOK = false;
    if (Math.abs(Math.cos(t.a) - M.lawCos(t.b, t.c, t.al)) > 1e-9) lcOK = false;
    if (Math.abs(Math.cos(t.al) - (-Math.cos(t.be) * Math.cos(t.ga) + Math.sin(t.be) * Math.sin(t.ga) * Math.cos(t.a))) > 1e-9) dualOK = false;
  }
  ok(gOK, 'Girard: alpha + beta + gamma - pi equals 2 atan(|A.(BxC)| / (1 + A.B + B.C + C.A))');
  ok(lcOK && dualOK, 'the spherical law of cosines for sides and its dual for angles');
  { const t = M.triangle([1, 0, 0], [0, 1, 0], [0, 0, 1]); near(t.al, PI / 2, 1e-12); near(t.be, PI / 2, 1e-12); near(t.E, PI / 2, 1e-12); }
  // equilateral triangles
  for (const sd of [10, 45, 90, 110]) {
    const s = sd * DEG, P = M.equilateral(s), t = M.triangle(...P);
    near(t.a, s, 1e-9); near(t.b, s, 1e-9); near(t.c, s, 1e-9); near(t.al, M.equiAngle(s), 1e-9);
  }
  near(M.equiAngle(PI / 2), PI / 2, 1e-12);
  { const s = 0.004, t = M.triangle(...M.equilateral(s)); near(t.E / ((Math.sqrt(3) / 4) * s * s), 1, 1e-4); }
  ok(M.equiAngle(2 * PI / 3 - 1e-7) > PI - 2e-3 && M.equiAngle(119 * DEG) < 172 * DEG, 'an equilateral triangle of side 120 degrees degenerates to a hemisphere');
  // the lune proof, by counting points
  { const P = [M.unit([0.9, 0.1, 0.3]), M.unit([0.1, 0.8, 0.2]), M.unit([0.2, 0.3, 0.9])], t = M.triangle(...P), c = M.coverage(...P, 120000);
    near(c.lune[0], 4 * t.al, 0.01); near(c.lune[1], 4 * t.be, 0.01); near(c.lune[2], 4 * t.ga, 0.01);
    near(c.tri, t.E, 0.005); near(c.three, 2 * t.E, 0.01); near(c.once + c.three, 4 * PI, 1e-9);
    near(c.lune[0] + c.lune[1] + c.lune[2], 4 * PI + 4 * t.E, 0.02); }
  // Hammer: inverse and equal area
  let hInv = true, jac = true;
  for (let i = 0; i < 200; i++) {
    const lon = (2 * rnd() - 1) * 3.1, lat = (2 * rnd() - 1) * 1.5, [x, y] = M.hammer(lon, lat), back = M.hammerInv(x, y);
    if (!back || Math.abs(back[0] - lon) > 1e-9 || Math.abs(back[1] - lat) > 1e-9) hInv = false;
    const h = 1e-6, a = M.hammer(lon + h, lat), b = M.hammer(lon - h, lat), c = M.hammer(lon, lat + h), d = M.hammer(lon, lat - h);
    const J = ((a[0] - b[0]) * (c[1] - d[1]) - (a[1] - b[1]) * (c[0] - d[0])) / (4 * h * h);
    if (Math.abs(J - Math.cos(lat)) > 1e-5) jac = false;
  }
  ok(hInv, 'Hammer projection: the inverse recovers longitude and latitude');
  ok(jac, 'Hammer projection is equal-area: its Jacobian is cos(latitude)');
  { let n = 0, tot = 0; const k = 0.01; for (let x = -2.9; x <= 2.9; x += k) for (let y = -1.5; y <= 1.5; y += k) { tot++; if (M.hammerInv(x + k / 2, y + k / 2)) n++; } near(n * k * k, 4 * PI, 0.02); }

  // 2. routes on the Earth
  const C = M.CITY;
  for (const [a, b] of M.ROUTES) {
    const r = M.route(C[a].lat, C[a].lon, C[b].lat, C[b].lon);
    near(r.theta, M.arc(M.fromLL(C[a].lon, C[a].lat), M.fromLL(C[b].lon, C[b].lat)), 1e-12);
    ok(r.rhumb >= r.gc - 1e-9, `the rhumb line is never shorter (${a}-${b})`);
    const P = M.rhumbLL(C[a].lat, C[a].lon, C[b].lat, C[b].lon, 20000).map(([lo, la]) => M.fromLL(lo, la));
    near(M.pathLength(P, M.RE) / r.rhumb, 1, 1e-6);
    near(M.pathLength(r.path, M.RE) / r.gc, 1, 1e-3);
    const G = M.gcPath(M.fromLL(C[a].lon, C[a].lat), M.fromLL(C[b].lon, C[b].lat), 400);
    let cl = true; for (let i = 1; i < 399; i++) { const ll = M.toLL(G[i]), th = M.courseAt(G[i], G[i + 1]); if (Math.abs(Math.cos(ll[1] * DEG) * Math.sin(th) - r.clairaut) > 2e-3) cl = false; }
    ok(cl, `Clairaut: cos(phi) sin(course) is constant along the great circle ${a}-${b}`);
  }
  { const r = M.route(C.lon.lat, C.lon.lon, C.nyc.lat, C.nyc.lon); near(r.gc, 5570, 5); }
  { const e = M.route(0, 10, 0, 70); near(e.gc, e.rhumb, 1e-6); near(e.gc, M.RE * 60 * DEG, 1e-6); const m = M.route(-20, 30, 50, 30); near(m.gc, m.rhumb, 1e-6); near(m.gc, M.RE * 70 * DEG, 1e-6); }
  { const p = M.route(30, 0, 30, 90); near(p.rhumb, M.RE * Math.cos(30 * DEG) * PI / 2, 1e-6); ok(p.gc < p.rhumb, 'along a parallel the great circle is shorter'); near(p.course0, Math.atan(2), 1e-9); }
  { const phi = 0.7, h = 1e-6; near((M.merc(phi + h) - M.merc(phi - h)) / (2 * h), 1 / Math.cos(phi), 1e-6); near(M.gd(M.merc(phi)), phi, 1e-12); }

  // 3. polyhedra on the sphere
  const counts = [0, 1, 2, 3, 4, 5].map((k) => { const S = M.solid(k); return [S.V.length, S.E.length, S.F.length]; });
  values(counts.flat(), [4, 6, 4, 8, 12, 6, 6, 12, 8, 20, 30, 12, 12, 30, 20, 60, 90, 32]);
  ok(counts.every(([v, e, f]) => v - e + f === 2), 'V - E + F = 2 for all six solids');
  { const S = M.solid(5), n5 = S.F.filter((f) => f.length === 5).length, n6 = S.F.filter((f) => f.length === 6).length; values([n5, n6], [12, 20]); }
  let tilOK = true, defOK = true;
  for (let k = 0; k <= 5; k++) {
    const S = M.solid(k), st = M.tilingStats(S.V, S.F), d = M.flatDefects(S.V, S.F);
    if (Math.abs(st.total - 4 * PI) > 1e-9 || st.angSum.some((a) => Math.abs(a - 2 * PI) > 1e-9) || Math.abs(st.allAngles - 2 * PI * st.V) > 1e-9) tilOK = false;
    const tot = d.vertex.reduce((s, x) => s + x, 0) + d.centre.reduce((s, x) => s + x, 0);
    if (Math.abs(tot - 4 * PI) > 1e-9 || (k < 5 && d.vertex.some((x) => Math.abs(x - 4 * PI / S.V.length) > 1e-9)) || d.centre.some((x) => Math.abs(x) > 1e-9)) defOK = false;
  }
  ok(tilOK, 'every spherical tiling has area 4 pi and angle sum 2 pi at each vertex');
  ok(defOK, 'Descartes: the angle defects of each solid total 4 pi (4 pi / V at each vertex of a Platonic solid)');
  near(M.flatDefects(M.solid(0).V, M.solid(0).F).vertex[0], PI, 1e-12);
  { const S = M.solid(3), V = S.V.map((p) => p.slice()); V[0] = M.slerp(V[0], V[1], 0.2); const st = M.tilingStats(V, S.F), d = M.flatDefects(V, S.F);
    near(st.total, 4 * PI, 1e-9); ok(st.angSum.every((a) => Math.abs(a - 2 * PI) < 1e-9), 'angle sums stay 2 pi after moving a vertex');
    near(d.vertex.reduce((s, x) => s + x, 0) + d.centre.reduce((s, x) => s + x, 0), 4 * PI, 1e-9); ok(d.centre.some((x) => Math.abs(x) > 1e-6), 'bent faces carry defects at their centres'); }
  near(M.tilingStats(M.solid(1).V, M.solid(1).F).areas[0], 4 * PI / 6, 1e-12);
};
