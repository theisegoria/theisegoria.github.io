// Root systems and reflection groups. Rank 2: the Weyl groups of A1xA1, A2, B2, G2 have orders 4, 6, 8, 12 and as many
// roots; every generic direction gives two simple roots whose Cartan matrix is the textbook one up to order, at the
// angles 90, 120, 135, 150 degrees, and every root is an integer combination of the simple roots with coefficients of one
// sign; a point in a chamber has |W| images, one on a mirror |W|/2. Rank 3: A3, B3, H3 have orders 24, 48, 120 and
// 6, 9, 15 mirrors; all 21 Wythoff polyhedra have the published vertex, edge and face counts, satisfy V - E + F = 2,
// are convex (every vertex on the inner side of every face plane) with planar faces and V = |W|/|W_J|; the uniform
// choice of seed gives equal edge lengths. Dynkin diagrams: det of the Cartan matrices of A_n, B_n, C_n, D_n, E6-8, F4,
// G2 are n+1, 2, 2, 4, 3, 2, 1, 1, 1; affine diagrams have det 0 and a positive null vector with the published marks;
// the positive root counts are n(n+1)/2, n^2, n^2, n(n-1), 36, 63, 120, 24, 6; the Gram spectrum of A_n is
// 2 - 2 cos(k pi/(n+1)); det of the star T(p, q, r) matches pq + qr + rp - pqr.
module.exports = (M, { ok, near, values }) => {
  const PI = Math.PI;
  // 1. rank 2
  const want = { A1A1: [4, 90, [[2, 0], [0, 2]]], A2: [6, 120, [[2, -1], [-1, 2]]], B2: [8, 135, null], G2: [12, 150, null] };
  M.RANK2.forEach((R, si) => {
    const [order, deg] = want[R.key];
    for (const dir of [7, 20, 101, 213, 344]) {
      const r = M.rank2(si, dir);
      ok(r.order === order && r.roots.length === order, `${R.key}: |W| = |Phi| = ${order}`);
      ok(r.simple.length === 2 && r.nPos === order / 2, `${R.key}: two simple roots, half the roots positive`);
      near(r.theta * 180 / PI, deg, 1e-9);
      near(4 * Math.cos(r.theta) ** 2, Math.round(4 * Math.cos(r.theta) ** 2), 1e-9);
      near(r.A[0][1] * r.A[1][0], Math.round(4 * Math.cos(r.theta) ** 2), 1e-12);
      // every positive root is a non-negative integer combination of the simple roots
      const [a, b] = r.simple, det = a[0] * b[1] - a[1] * b[0];
      for (const x of r.pos) { const c1 = (x[0] * b[1] - x[1] * b[0]) / det, c2 = (a[0] * x[1] - a[1] * x[0]) / det; ok(c1 > -1e-9 && c2 > -1e-9 && Math.abs(c1 - Math.round(c1)) < 1e-9 && Math.abs(c2 - Math.round(c2)) < 1e-9, 'positive roots are N-combinations of simple roots'); }
      // the Cartan matrix up to the order of the simple roots
      const A = r.A, sorted = [A[0][1], A[1][0]].sort((p, q) => p - q).join(',');
      ok(sorted === { A1A1: '0,0', A2: '-1,-1', B2: '-2,-1', G2: '-3,-1' }[R.key], `${R.key} Cartan entries`);
      // the reflections permute the roots
      for (const s of r.simple) for (const x of r.roots) { const y = M.reflect(x, s); ok(r.roots.some((z) => Math.hypot(z[0] - y[0], z[1] - y[1]) < 1e-9), 'roots closed under reflection'); }
    }
    const r = M.rank2(si, 20), gen = [0.9, 0.37], sn = M.snapToMirrors(gen, r.pos, 1e-3);
    ok(M.orbitWords(sn.p, r.simple).length === order, 'generic point: |W| images');
    const u = M.unit(r.pos[0]), onM = [-u[1] * 1.3, u[0] * 1.3];
    ok(M.orbitWords(onM, r.simple).length === order / 2, 'point on a mirror: |W|/2 images');
  });

  // 2. rank 3 reflection groups and Wythoff polyhedra
  const ord = { A3: 24, B3: 48, H3: 120 }, mir = { A3: 6, B3: 9, H3: 15 };
  const VEF = {
    A3: { 4: [4, 6, 4], 2: [6, 12, 8], 1: [4, 6, 4], 6: [12, 18, 8], 3: [12, 18, 8], 5: [12, 24, 14], 7: [24, 36, 14] },
    B3: { 4: [6, 12, 8], 2: [12, 24, 14], 1: [8, 12, 6], 6: [24, 36, 14], 3: [24, 36, 14], 5: [24, 48, 26], 7: [48, 72, 26] },
    H3: { 4: [20, 30, 12], 2: [30, 60, 32], 1: [12, 30, 20], 6: [60, 90, 32], 3: [60, 90, 32], 5: [60, 120, 62], 7: [120, 180, 62] },
  };
  M.GROUPS3.forEach((Gd, gi) => {
    const G = M.group3(gi);
    ok(G.order === ord[G.key], `${G.key} has order ${ord[G.key]}`);
    ok(G.mirrors.length === mir[G.key] && G.roots.length === 2 * mir[G.key], `${G.key} has ${mir[G.key]} mirrors`);
    for (const g of G.G) { near(Math.abs(M.matMul(g, g.map((r, i) => g.map((s) => s[i])))[0][0]), 1, 1e-9); }
    for (let code = 1; code < 8; code++) {
      const b = [(code >> 2) & 1, (code >> 1) & 1, code & 1], W = M.wythoff(gi, b), [V, E, F] = VEF[G.key][code];
      ok(W.V === V && W.E === E && W.F === F, `${G.key} ${M.POLY[G.key][code][0]}: V, E, F = ${V}, ${E}, ${F} (got ${W.V}, ${W.E}, ${W.F})`);
      ok(W.V - W.E + W.F === 2, 'Euler characteristic 2');
      const J = [0, 1, 2].filter((k) => !b[k]); ok(W.V === G.order / M.parabolic(gi, J), 'V = |W| / |W_J|');
      // convexity and planarity
      let worst = -1, flat = 0;
      for (const fc of W.faces) { const d = M.dot(fc.normal, W.verts[fc.ids[0]]); for (const id of fc.ids) flat = Math.max(flat, Math.abs(M.dot(fc.normal, W.verts[id]) - d)); for (const p of W.verts) worst = Math.max(worst, M.dot(fc.normal, p) - d); }
      ok(worst < 1e-9 && flat < 1e-9, `${G.key} ${code}: convex with planar faces`);
      // uniform seed: all edges equal
      const len = W.edges.map(([p, q]) => Math.hypot(...W.verts[p].map((z, k) => z - W.verts[q][k])));
      near(Math.max(...len) - Math.min(...len), 0, 1e-9);
      ok(W.verts.every((p) => Math.abs(M.nrm(p) - 1) < 1e-12), 'vertices on the unit sphere');
    }
  });
  // the edge of the uniform icosahedron on the unit sphere: 1/sin(2 pi/5)
  { const W = M.wythoff(2, [0, 0, 1]), [p, q] = W.edges[0]; near(Math.hypot(...W.verts[p].map((z, k) => z - W.verts[q][k])), 1 / Math.sin(2 * PI / 5), 1e-12); }

  // 3. Dynkin diagrams
  const base = { n: 2, mult: 1, mpos: 1, dir: 0, bp: 0, bl: 1, cyc: 0 };
  const A = (o) => M.analyse(M.diagram({ ...base, ...o }));
  for (let n = 2; n <= 8; n++) {
    const a = A({ n }); ok(a.det === n + 1 && a.cls === 'finite' && a.name.tex === `A_{${n}}` && a.nPos === n * (n + 1) / 2, `A_${n}`);
    a.vals.forEach((l, k) => near(l, 2 - 2 * Math.cos((k + 1) * PI / (n + 1)), 1e-9));
    if (n >= 3) { const b = A({ n, mult: 2, mpos: n - 1, dir: 0 }), c = A({ n, mult: 2, mpos: n - 1, dir: 1 }); ok(b.det === 2 && c.det === 2 && b.name.tex === `B_{${n}}` && c.name.tex === `C_{${n}}` && b.nPos === n * n && c.nPos === n * n, `B_${n}, C_${n}`); }
    if (n >= 3) { const d = A({ n, bp: n - 1, bl: 1 }); ok(d.det === 4 && d.name.tex === `D_{${n + 1}}` && d.nPos === (n + 1) * n, `D_${n + 1}`); }
    if (n >= 3) { const t = A({ n, cyc: 1 }); ok(t.det === 0 && t.cls === 'affine' && t.coef.every((x) => Math.abs(x - 1) < 1e-9), 'cycle: affine A~ with all marks 1'); }
  }
  const E = { 6: [5, 3, 36, 51840], 7: [6, 2, 63, 2903040], 8: [7, 1, 120, 696729600] };
  for (const k of [6, 7, 8]) { const a = A({ n: E[k][0], bp: 3, bl: 1 }); ok(a.det === E[k][1] && a.nPos === E[k][2] && a.W === E[k][3] && a.name.tex === `E_{${k}}`, `E_${k}`); near(a.h, { 6: 12, 7: 18, 8: 30 }[k], 1e-12); }
  { const f4 = A({ n: 4, mult: 2, mpos: 2 }), g2 = A({ n: 2, mult: 3, mpos: 1 }); ok(f4.det === 1 && f4.nPos === 24 && f4.W === 1152 && g2.det === 1 && g2.nPos === 6 && g2.W === 12, 'F4 and G2'); values(f4.coef, [2, 3, 4, 2]); values(g2.coef, [2, 3]); }
  // affine diagrams: det 0, and the published marks
  const aff = [[{ n: 8, bp: 3, bl: 1 }, [2, 4, 6, 5, 4, 3, 2, 1, 3]], [{ n: 5, bp: 3, bl: 2 }, [1, 2, 3, 2, 1, 2, 1]], [{ n: 7, bp: 4, bl: 1 }, [1, 2, 3, 4, 3, 2, 1, 2]], [{ n: 5, mult: 2, mpos: 3 }, [1, 2, 3, 4, 2]], [{ n: 3, mult: 3, mpos: 2 }, [1, 2, 3]], [{ n: 4, mult: 2, mpos: 3, bp: 2, bl: 1 }, [1, 2, 2, 2, 1]]];
  for (const [o, marks] of aff) { const a = A(o); ok(a.det === 0 && a.cls === 'affine' && a.name, 'affine'); values(a.coef.map((x) => Math.round(x * 1e9) / 1e9), marks); near(a.q, 0, 1e-9); }
  // E10 = T(2, 3, 7) is indefinite; det of stars against pq + qr + rp - pqr
  { const e10 = A({ n: 8, bp: 3, bl: 2 }); ok(e10.cls === 'indefinite' && e10.q < 0, 'T(3,3,6) is indefinite with q < 0'); }
  for (let n = 3; n <= 8; n++) for (let bp = 2; bp < n; bp++) for (let bl = 1; bl <= 3; bl++) { const a = M.analyse(M.diagram({ ...base, n, bp, bl }), false); ok(a.det === M.detT(bp, n - bp + 1, bl + 1), `det T(${bp}, ${n - bp + 1}, ${bl + 1})`); }
  // the sign of the smallest eigenvalue agrees with det for every star (det > 0 iff finite)
  for (let n = 3; n <= 8; n++) for (let bp = 2; bp < n; bp++) for (let bl = 1; bl <= 3; bl++) { const a = M.analyse(M.diagram({ ...base, n, bp, bl }), false); ok((a.det > 0) === (a.cls === 'finite') && (a.det === 0) === (a.cls === 'affine'), 'stars: det sign decides the type'); }
};
