// Homology. (1) Integer homology of the torus, Klein bottle, projective plane and Moebius band built from an n x n
// triangulated square: the published groups for every n (invariance under refinement), d1 d2 = 0, Euler characteristic
// V - E + F equal to the alternating sum of Betti numbers, the torsion generator of the Klein bottle and the projective plane
// (a cycle whose double is the boundary of all triangles), the Smith normal form of a textbook matrix, and the
// identifications of the immersions in space (Klein figure-eight, Boy's surface: w and -w agree on |w| = 1). (2) The long
// exact sequence of an annulus relative to its boundary circles and to three points: groups computed from the relative chain
// complex, exactness through the alternating sum of ranks, and the class of a chain read off by the model. (3) Mayer-Vietoris on
// marching-tetrahedra meshes: the Betti numbers of the sphere, torus and genus-2 surface, chi(X) = chi(U) + chi(V) - chi(U n V),
// and the rank of the connecting map read from both ends of the sequence.
module.exports = (M, { ok, near, values }) => {
  const want = [[1, 2, [], 1], [1, 1, [2], 0], [1, 0, [2], 0], [1, 1, [], 0]];
  for (let k = 0; k < 4; k++) for (const n of [3, 4, 5, 6]) {
    const cx = M.squareComplex(k, n), H = M.homologyZ(cx), [b0, b1, t, b2] = want[k];
    ok(H.b0 === b0 && H.b1 === b1 && H.b2 === b2 && JSON.stringify(H.tors1) === JSON.stringify(t), `${M.KINDS[k]} n=${n}: H = (${H.b0}, ${H.b1}+${H.tors1}, ${H.b2})`);
    ok(cx.V - cx.E + cx.F === b0 - b1 + b2, `${M.KINDS[k]} n=${n}: chi = V - E + F`);
    if (n === 3) {
      let worst = 0;
      for (let i = 0; i < cx.V; i++) for (let j = 0; j < cx.F; j++) { let s = 0; for (let e = 0; e < cx.E; e++) s += cx.d1[i][e] * cx.d2[e][j]; worst = Math.max(worst, Math.abs(s)); }
      ok(worst === 0, `${M.KINDS[k]}: d1 d2 = 0`);
      for (const g of M.generators(k, n)) ok(M.matVec(cx.d1, M.chainOf(cx, g.paths)).every((x) => x === 0), `${M.KINDS[k]}: generator ${g.name} is a cycle`);
    }
  }
  // torsion: the boundary of all triangles is exactly twice the torsion loop (Klein b, projective plane c) and 0 on the torus
  for (const [k, gi] of [[1, 1], [2, 0]]) {
    const cx = M.squareComplex(k, 4), b = M.chainOf(cx, M.generators(k, 4)[gi].paths), fb = M.fundamentalBoundary(cx);
    ok(fb.every((x, i) => Math.abs(x) === Math.abs(2 * b[i])) && fb.some((x) => x !== 0), `${M.KINDS[k]}: the boundary of all triangles is twice the torsion loop`);
  }
  ok(M.fundamentalBoundary(M.squareComplex(0, 5)).every((x) => x === 0), 'torus: the sum of all triangles is a 2-cycle');
  // Moebius band: the boundary circle is twice the core in homology (their difference 2c - dM is a boundary over Q and Z)
  { const cx = M.squareComplex(3, 3), [core, bd] = M.generators(3, 3).map((g) => M.chainOf(cx, g.paths)), fb = M.fundamentalBoundary(cx);
    ok(fb.every((x, i) => x === bd[i] - 2 * core[i] || x === 2 * core[i] - bd[i]), 'Moebius: boundary circle - 2 core = boundary of all triangles'); }
  // Smith normal form of a textbook example
  values(M.smith([[2, 4, 4], [-6, 6, 12], [10, -4, -16]]), [2, 6, 12]);
  values(M.smith([[1, 2], [3, 4]]), [1, 2]);
  values(M.smith([[0, 0], [0, 0]]), []);
  // identifications of the immersions
  { let worst = 0;
    for (const t of [0.1, 0.33, 0.7]) { const a = M.embed(1, 0, t), b = M.embed(1, 1, 1 - t); worst = Math.max(worst, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])); }
    for (const a0 of [0.2, 1.3, 2.9, 4.4]) { const p = M.boy(Math.cos(a0), Math.sin(a0)), q = M.boy(-Math.cos(a0), -Math.sin(a0)); worst = Math.max(worst, Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])); }
    for (const s of [0.15, 0.6]) { const a = M.embed(2, s, 0), b = M.embed(2, 1 - s, 1); worst = Math.max(worst, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])); }
    ok(worst < 1e-9, `Klein bottle and Boy's surface respect the gluing (worst ${worst.toExponential(1)})`); }

  // 2. the long exact sequence of the pair (annulus, A)
  for (const mode of [0, 1]) {
    const P = M.pairHomology(mode), G = M.GROUPS[mode].ranks;
    const got = [P.X.b2, P.rel.b2, P.A.b1, P.X.b1, P.rel.b1, P.A.b0, P.X.b0, P.rel.b0];
    values(got, [...G]);
    ok(G.reduce((s, r, i) => s + (i % 2 ? -r : r), 0) === 0, `mode ${mode}: ranks of the exact sequence alternate to zero`);
  }
  { const c = M.relClass(0, 200, 30, 0, 0, 1); values(c.cls, [1]); values(c.bdA, [-1, 1]); }
  { const c = M.relClass(1, 90, 330, 1, 0, 2); values(c.cls, [1, 0, 1]); values(c.bdA, [-1, 0, 1]); ok(c.bdA.reduce((a, b) => a + b, 0) === 0, 'i_* of the connecting map is zero'); }
  { const c = M.relClass(1, 210, 210, -2, 1, 1); values(c.cls, [-2, 0, 0]); ok(c.lift === -2, 'a closed loop lifts to its winding number'); }

  // 3. Mayer-Vietoris
  for (let k = 0; k < 3; k++) {
    const full = M.mesh(k).full;
    values(full.b, [...M.MVS[k].betti]);
    for (const c of [M.CUT[k][0], -0.35, 0, 0.6, M.CUT[k][1]]) {
      const R = M.mayerVietoris(k, c);
      ok(R.X.chi === R.U.chi + R.V.chi - R.W.chi, `${M.MVS[k].name} c=${c}: chi(X) = chi(U) + chi(V) - chi(U n V)`);
      ok(R.ranks.d2 === R.ranks.d2b && R.ranks.d2 === 1, `${M.MVS[k].name} c=${c}: the connecting map H2(X) -> H1(U n V) has rank 1 from both ends`);
      ok(R.W.b[0] >= 1 && R.U.b[2] === 0 && R.V.b[2] === 0, `${M.MVS[k].name} c=${c}: proper pieces with boundary`);
    }
  }
  { const R = M.mayerVietoris(1, 0); values(R.W.b, [2, 2, 0]); values(R.U.b, [1, 1, 0]); ok(R.ranks.phi0 === 1 && R.ranks.d1 === 1, 'torus cut through the hole: two collar circles, d1 of rank 1'); }
  { const R = M.mayerVietoris(2, 0); values(R.W.b, [1, 1, 0]); values(R.U.b, [1, 2, 0]); ok(R.ranks.phi1 === 0, 'double torus at the waist: the collar circle dies in H1(U) + H1(V)'); }
};
