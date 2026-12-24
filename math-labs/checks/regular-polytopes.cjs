// Checks for the regular polytope models (topics/regular-polytopes.js): the five corners that close, their nets folded all the way,
// the ruffled corners, the six 4-polytopes from their coordinates, shadows, and sections against known volumes.
module.exports = (M, { ok, near, values }) => {
  const { dot, add, len, cross, unit } = M, PI = Math.PI, dist = (a, b) => len(add(a, b, -1));
  // 1. five solids with their counts, Descartes' total defect, Euler, and the classical dihedral angles
  const known = { '3,3': [4, 6, 4, Math.acos(1 / 3)], '4,3': [8, 12, 6, PI / 2], '3,4': [6, 12, 8, Math.acos(-1 / 3)], '5,3': [20, 30, 12, Math.acos(-1 / Math.sqrt(5))], '3,5': [12, 30, 20, Math.acos(-Math.sqrt(5) / 3)] };
  let solids = 0, flat = 0;
  for (let p = 3; p <= 6; p++) for (let q = 3; q <= 6; q++) { const c = M.corner(p, q); if (c.type > 0) { solids++; const k = known[p + ',' + q]; values([c.V, c.E, c.F], k.slice(0, 3)); near(c.dih, k[3], 1e-12); near(c.V * c.gap, 4 * PI, 1e-9); ok(c.V - c.E + c.F === 2, 'Euler'); } else if (c.type === 0) { flat++; near(c.gap, 0, 1e-12); } else ok(c.gap < -0.1, 'overfull'); }
  ok(solids === 5 && flat === 3, 'five solids, three tilings');
  // the wedge starts as the defect and closes exactly at the solid's fold; every corner of the folded net lands on one sphere
  for (const key of Object.keys(known)) {
    const [p, q] = key.split(',').map(Number), c = M.corner(p, q), r = PI - c.dih;
    near(M.openGap(p, q, 0), c.gap, 1e-9); near(M.openGap(p, q, r), 0, 1e-6); ok(M.openGap(p, q, r / 2) > 0.1, 'still open half way');
    const F = M.foldNet(p, q, r, M.NETS[key]), pts = []; F.forEach((f) => f.pts.forEach((x) => { if (!pts.some((y) => dist(x, y) < 1e-7)) pts.push(x); }));
    ok(F.length === c.F && pts.length === c.V, `net of {${key}} closes: ${F.length} faces, ${pts.length} corners`);
    const o = pts.reduce((s, x) => add(s, x), [0, 0, 0]).map((x) => x / pts.length), R = pts.map((x) => dist(x, o)); near(Math.max(...R) - Math.min(...R), 0, 1e-9);
    // no two faces pass through one another at any stage: edges of one, drawn in a little, never cross another
    const small = (f) => f.pts.map((x) => add(f.ctr, add(x, f.ctr, -1), 0.965));
    const pierce = (a, b, P, n) => { const da = dot(add(a, P[0], -1), n), db = dot(add(b, P[0], -1), n); if (da * db > 0 || Math.abs(da - db) < 1e-12) return false; const x = add(a, add(b, a, -1), da / (da - db)); return P.every((u, i) => dot(cross(add(P[(i + 1) % P.length], u, -1), add(x, u, -1)), n) >= 0); };
    let hits = 0; for (let s = 0; s <= 20; s++) { const G = M.foldNet(p, q, r * s / 20, M.NETS[key]), Q = G.map(small); for (let i = 0; i < G.length; i++) for (let j = 0; j < G.length; j++) if (i !== j) Q[i].forEach((a, k) => { if (pierce(a, Q[i][(k + 1) % p], Q[j], G[j].n)) hits++; }); }
    ok(hits === 0, `net of {${key}} folds without collision`);
  }
  // 2. overfull corners: rigid faces, a closed ring, and no two faces crossing
  const arcsCross = (a, b, c, d) => { let x = cross(cross(a, b), cross(c, d)); if (len(x) < 1e-9) return false; x = unit(x); const on = (y, u, v) => Math.abs(Math.acos(Math.min(1, dot(u, y))) + Math.acos(Math.min(1, dot(y, v))) - Math.acos(dot(u, v))) < 1e-7; return [x, x.map((t) => -t)].some((y) => on(y, a, b) && on(y, c, d)); };
  for (const [p, q] of [[4, 5], [5, 4], [6, 4], [4, 6], [5, 5], [5, 6], [6, 6]]) for (let k = 0; k <= 10; k++) {
    const u = M.ruffle(p, q, k / 10).u; let bad = dist(u[0], u[q]) > 1e-6 ? 1 : 0;
    for (let i = 0; i < q; i++) { if (Math.abs(Math.acos(dot(u[i], u[i + 1])) - PI * (p - 2) / p) > 1e-6) bad++; for (let j = i + 2; j < q; j++) if (!(i === 0 && j === q - 1) && arcsCross(u[i], u[i + 1], u[j], u[j + 1])) bad++; }
    ok(bad === 0, `ruffle {${p},${q}} at ${k / 10}`);
  }
  // 3. the six 4-polytopes: counts, Euler, equal edges, r cells round every edge
  for (let k = 0; k < 6; k++) {
    const P = M.polytope(k); values([P.V.length, P.E.length, P.F.length, P.N.length], Array.from(M.COUNTS[k]));
    ok(P.V.length - P.E.length + P.F.length - P.N.length === 0, 'Euler in 4D');
    const L = P.E.map(([a, b]) => dist(P.V[a], P.V[b])); near(Math.max(...L) - Math.min(...L), 0, 1e-12);
    const [a, b] = P.E[0]; ok(P.C.filter((c) => c.includes(a) && c.includes(b)).length === M.SYMBOL[k][2], `cells round an edge, ${k}`);
    ok(P.F[0].length === M.SYMBOL[k][0], 'face sides');
  }
  // 4. shadows: both turns keep length, and the painted cell flattens at cos(alpha) = h/d; near and far enlargements
  { const v = [0.3, -0.5, 0.7, 0.2], w = M.turn4(v, 1.1, 2.3); near(len(w), len(v), 1e-12); const x = M.turn4(M.turn4(v, 1.1, 0), 0, 2.3), y = M.turn4(M.turn4(v, 0, 2.3), 1.1, 0); near(dist(x, y), 0, 1e-12); near(dist(x, w), 0, 1e-12); }
  for (let k = 0; k < 6; k++) for (const d of [1.5, 2, 4]) { const h = M.polytope(k).h; near(M.shadowRatio(k, Math.acos(h / d), d), 0, 1e-9); near(M.shadowRatio(k, 0, d), (d / (d - h)) ** 3, 1e-7); near(M.shadowRatio(k, PI, d), -((d / (d + h)) ** 3), 1e-7); }
  // 5. sections: Euler, the volume under the profile equals the known hypervolume whichever way it falls, and named middle slices
  for (let k = 0; k < 6; k++) for (const dir of [0, 1]) {
    const R = M.profile(k, dir), n = R.pts.length - 1; let I = 0; for (let i = 0; i < n; i++) I += (R.pts[i][1] + R.pts[i + 1][1]) / 2 / n;
    ok(Math.abs(I * R.depth / M.HYPER[k] - 1) < 3e-4, `4-volume of ${k} from slices, direction ${dir}: ${I * R.depth} against ${M.HYPER[k]}`);
    const P = M.placed(k, dir), S = M.slice(P, P.wMin + 0.37 * (P.wMax - P.wMin)); ok(S.corners - S.segs.length + S.faces.length === 2, 'section is a convex polyhedron');
  }
  { const S = M.slice(M.placed(1, 0), 0); near(S.vol, 4 / 3, 1e-6); near(M.slice(M.placed(3, 0), 0).vol, 2, 1e-5); near(M.slice(M.placed(2, 0), 0).vol / M.polytope(2).edge ** 3, Math.SQRT2 / 3, 1e-6); }
  { const S = M.slice(M.placed(1, 0), 0.75); ok(S.faces.length === 4 && S.corners === 4, 'a tesseract enters corner first as a tetrahedron'); near(S.vol, Math.SQRT2 / 12 * (Math.SQRT2 * 0.5) ** 3, 1e-9); }
};
