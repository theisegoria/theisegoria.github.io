// Checks for the spline models (topics/splines.js): de Casteljau against Bernstein sums, the least-bending property and the
// fading influence of the draftsman's strip, B-spline identities and knot collisions, and Catmull-Clark subdivision.
module.exports = (M, { ok, near }) => {
  const near3 = (a, b, t) => a.forEach((x, i) => near(x, b[i], t));
  // repeated averaging equals the Bernstein sum, for every degree
  for (const n of [2, 3, 4, 5]) for (const t of [0, 0.23, 0.5, 0.81, 1]) { const P = M.PRESET[n], w = P.map((_, i) => M.bernstein(n, i, t)); near(w.reduce((a, b) => a + b), 1, 1e-12); near3(M.bezier(P, t), [0, 1, 2].map((k) => P.reduce((s, p, i) => s + w[i] * p[k], 0)), 1e-12); }
  // the last segment of the triangle is the tangent: velocity = n times that segment, and it matches a difference quotient
  { const P = M.PRESET[4], t = 0.37, R = M.casteljau(P, t), s = R[3], v = M.velocity(P, t), h = 1e-5, a = M.bezier(P, t - h), b = M.bezier(P, t + h); near3(v, s[1].map((x, k) => 4 * (x - s[0][k])), 1e-12); near3(v, b.map((x, k) => (x - a[k]) / (2 * h)), 1e-7); }
  // the two halves trace the same curve
  { const P = M.PRESET[5], [A, B] = M.split(P, 0.3); for (const u of [0, 0.4, 1]) { near3(M.bezier(A, u), M.bezier(P, 0.3 * u), 1e-12); near3(M.bezier(B, u), M.bezier(P, 0.3 + 0.7 * u), 1e-12); } }
  // each halving brings the polygon about four times closer
  for (const n of [2, 3, 5]) { const g = [2, 3, 4, 5].map((k) => M.polyGap(M.PRESET[n], k)); near(g[1] / g[2], 4, 0.35); near(g[2] / g[3], 4, 0.2); }
  // a parabola: the gap to its polygon is known exactly at t = 1/2 of a symmetric arch
  near(M.bezier([[0, 0, 0], [1, 2, 0], [2, 0, 0]], 0.5)[1], 1, 1e-14);

  // the strip passes through the ducks, with continuous slope and bending, and no bending at its ends
  { const s = M.natural(M.YD), h = 1e-7; M.YD.forEach((y, i) => near(s.f(i), y, 1e-12)); near(s.M[0], 0, 1e-15); near(s.M[8], 0, 1e-15); for (let i = 1; i < 8; i++) { near(s.df(i - h), s.df(i + h), 1e-5); near(s.d2(i - h), s.d2(i + h), 1e-5); }
    let e = 0; const N = 8000; for (let i = 0; i < N; i++) e += s.d2(8 * (i + 0.5) / N) ** 2 * 8 / N; near(e, s.energy, 1e-5 * s.energy);
    // Holladay: any other smooth curve through the same ducks bends more. Add bumps that vanish at every duck.
    for (const a of [0.02, -0.05, 0.1]) { let q = 0; for (let i = 0; i < N; i++) { const x = 8 * (i + 0.5) / N; q += (s.d2(x) - a * Math.PI ** 2 * Math.sin(Math.PI * x) * Math.sin(Math.PI * x / 8) ** 0) ** 2 * 8 / N; } ok(q > s.energy, 'least bending'); near(q - s.energy, a * a * Math.PI ** 4 * 4, 1e-3); } }
  // moving one duck moves every span, but the effect shrinks by 2 - sqrt(3) from knot to knot and changes sign
  { const c = M.cardinal(20, 41), r = -(2 - Math.sqrt(3)); for (const k of [2, 3, 4, 5]) near(c.df(20 + k + 1) / c.df(20 + k), r, 1e-6); near(c.M[23] / c.M[22], r, 1e-6); }

  // B-splines: partition of unity, support on four spans, agreement of de Boor's averages with the basis sum
  for (const p of [0, 0.4, 1]) { const U = M.knotsOf(p), S = M.bspline(M.YB, p); for (const x of [0, 0.3, 1.7, 3.2, 4.4, 5.9, 7.99]) { const N = Array.from({ length: M.NB }, (_, i) => M.basis(U, i, 3, x)); near(N.reduce((a, b) => a + b), 1, 1e-12); ok(N.filter((v) => v > 1e-12).length <= 4, 'at most four at once'); near(S.f(x), N.reduce((s, v, i) => s + v * M.YB[i], 0), 1e-12); } }
  { const U = M.knotsOf(0); near(M.basis(U, 5, 3, 4), 2 / 3, 1e-12); near(M.basis(U, 5, 3, 3), 1 / 6, 1e-12); near(M.basis(U, 5, 3, 1.999), 0, 1e-12); near(M.basis(U, 5, 3, 6.001), 0, 1e-12); }
  // placing the control points on a line over the Greville points gives that line back, whatever the knots
  for (const p of [0, 0.7, 1]) { const xi = M.greville(M.knotsOf(p)), S = M.bspline(xi.map((x) => 2 * x - 3), p); for (const x of [0.5, 3.3, 4, 6.2]) near(S.f(x), 2 * x - 3, 1e-12); }
  // moving one control point leaves the rest of the curve exactly where it was
  { const a = M.bspline(M.YB, 0), y = M.YB.slice(); y[4] += 1; const b = M.bspline(y, 0), [lo, hi] = M.support(a.U, 4); near(hi - lo, 4, 1e-12); for (let x = 0; x <= 8; x += 0.05) (x <= lo + 1e-6 || x >= hi - 1e-6) ? near(a.f(x), b.f(x), 1e-12) : ok(b.f(x) > a.f(x), 'moved inside'); }
  // second derivative: a polygon that matches a difference quotient; three equal knots make a corner on the control point
  { const S = M.bspline(M.YB, 0.3), h = 1e-4; for (const x of [0.6, 2.5, 4.4, 6.6]) near((S.f(x + h) - 2 * S.f(x) + S.f(x - h)) / (h * h), S.d2(x), 1e-5); const K = M.bspline(M.YB, 1); near(K.f(4), M.YB[5], 1e-12); near(K.xi[5], 4, 1e-12); ok(Math.abs(K.df(4 + 1e-6) - K.df(4 - 1e-6)) > 0.3, 'a corner'); const J = M.bspline(M.YB, 0); near(J.df(4 + 1e-6), J.df(4 - 1e-6), 1e-4); }
  // the ducks never touch each other or the strip, for any duck lifted anywhere in its range
  { const { gap, len, hw } = M.DUCK; let clear = Infinity, apart = Infinity;
    for (let sel = 0; sel < 9; sel++) for (let l = -1; l <= 1.001; l += 0.25) { const y = M.YD.slice(); y[sel] = Math.max(-1.35, Math.min(1.35, y[sel] + l)); const s = M.natural(y), B = y.map((v, i) => { const d = M.duckDir(s, i), P = []; for (let a = 0; a <= 10; a++) for (const w of [-1, 0, 1]) { const u = gap + len * a / 10; P.push([i + d[0] * u - d[1] * w * hw, v + d[1] * u + d[0] * w * hw]); } return P; });
      B.forEach((P, i) => { for (let x = -0.5; x <= 8.5; x += 0.05) { const f = s.f(x); for (const p of P) clear = Math.min(clear, Math.hypot(p[0] - x, p[1] - f)); } for (let j = i + 1; j < 9; j++) for (const p of P) for (const q of B[j]) apart = Math.min(apart, Math.hypot(p[0] - q[0], p[1] - q[1])); }); }
    ok(clear > 0.04, `ducks clear of the strip by ${clear.toFixed(3)}`); ok(apart > 0.05, `ducks apart by ${apart.toFixed(3)}`); }

  // Catmull-Clark: counts, Euler characteristic, and a fixed number of irregular vertices
  [[0, 2], [1, 0], [2, 2]].forEach(([c, chi]) => { let irr = null; for (let k = 0; k < 4; k++) { const T = M.topo(c, k), V = T.nv, E = T.edges.length, F = T.f.length; near(V - E + F, chi, 1e-12); T.edges.forEach((e) => ok(e[2].length === 2, 'closed surface')); const val = M.valences(T); near(val.reduce((s, n) => s + 4 - n, 0), 4 * chi, 1e-12); const q = val.filter((n) => n !== 4).length; if (k) near(q, irr, 1e-12); irr = q; if (k) near(F, 4 * M.topo(c, k - 1).f.length, 1e-12); } });
  near(M.valences(M.topo(0, 0)).filter((n) => n === 3).length, 8, 1e-12);
  // the faces of every cage are wound outward: positive enclosed volume
  M.CAGES.forEach((m) => { let vol = 0; m.f.forEach((q) => [[0, 1, 2], [0, 2, 3]].forEach(([a, b, c]) => { const [p, r, s] = [m.v[q[a]], m.v[q[b]], m.v[q[c]]]; vol += (p[0] * (r[1] * s[2] - r[2] * s[1]) - p[1] * (r[0] * s[2] - r[2] * s[0]) + p[2] * (r[0] * s[1] - r[1] * s[0])) / 6; })); ok(vol > 0.5, `volume ${vol.toFixed(2)}`); const dir = new Set(); m.f.forEach((q) => q.forEach((a, k) => { const key = a + '>' + q[(k + 1) % 4]; ok(!dir.has(key), 'consistent winding'); dir.add(key); })); });
  // limit points do not move under further rounds; a flat regular grid rule (9/16, 3/32, 1/64) reproduces cubic B-splines
  [0, 1, 2].forEach((c) => { const T0 = M.topo(c, 0), V0 = M.CAGES[c].v, V1 = M.refine(T0, V0), T1 = M.topo(c, 1); for (let i = 0; i < V0.length; i++) near3(M.limitPoint(T0, V0, i), M.limitPoint(T1, V1, i), 1e-10); });
  // a corner of the cube is pulled exactly halfway to the center: (9 + 4 - 1)/24 = 1/2
  { const a = 1.25, p = M.limitPoint(M.topo(0, 0), M.CAGES[0].v, 7); near3(p, [a / 2, a / 2, a / 2], 1e-12); }
  // the mesh closes on the finished surface about four times faster per round
  [0, 1].forEach((c) => { const g = [2, 3, 4].map((k) => M.maxGap(c, M.CAGES[c].v, k)); ok(g[0] / g[1] > 3 && g[1] / g[2] > 3 && g[1] / g[2] < 6, `rounds: ${g.map((x) => x.toFixed(4))}`); });
};
