// Checks for the differential forms models (topics/differential-forms.js): line integrals of exact and closed forms,
// Stokes on a disk and a cap, d(df) = 0 around squares, winding numbers and the cut, and flux through caps in space.
module.exports = (M, { ok, near }) => {
  const TAU = 2 * Math.PI;
  // d theta once around the unit circle gives 2 pi; an exact form gives 0 around any closed loop
  const loopInt = (F, c, r) => M.simpson((t) => { const x = c[0] + r * Math.cos(t), y = c[1] + r * Math.sin(t), v = F(x, y); return v[0] * (-r * Math.sin(t)) + v[1] * (r * Math.cos(t)); }, 0, TAU, 1200);
  near(loopInt(M.FIELDS[2].F, [0.1, 0.2], 0.8), TAU, 1e-9);
  near(loopInt(M.FIELDS[2].F, [1.2, 0.3], 0.5), 0, 1e-9);
  near(loopInt(M.FIELDS[0].F, [0.3, -0.4], 1.1), 0, 1e-9);
  near(loopInt(M.FIELDS[1].F, [0.3, -0.4], 1.1), 2 * Math.PI * 1.21, 1e-9);
  // Stokes on the disk and on the spherical cap over the same loop
  for (const [c, r, h] of [[[0, 0], 0.8, 0.6], [[0.4, -0.3], 1.1, 1.2]]) { near(M.circ(c, r), M.flux(c, r), 1e-5); near(M.capFlux(c, r, h), M.circ(c, r), 1e-4); }
  // d(df) = 0: the circulation of df around any square vanishes; with the extra part k (x dy - y dx)/2 it is k h^2
  for (let fi = 0; fi < 3; fi++) {
    const sq0 = M.squareEdges(M.omegaD(fi, 0), [0.3, -0.2], 0.9);
    near(sq0.total, 0, 1e-10);
    // each edge telescopes: integral of df along AB is f(B) - f(A)
    const f = M.POT[fi].f, [A, B] = sq0.corners; near(sq0.edges[0], f(B[0], B[1]) - f(A[0], A[1]), 1e-10);
    near(M.squareEdges(M.omegaD(fi, 1.4), [-0.5, 0.6], 1.2).total, 1.4 * 1.44, 1e-9);
    const [m1, m2] = M.mixed(fi, 0.37, -0.81); near(m1, m2, 1e-6);
    near(M.dOmega(fi, -0.7, 0.2, 0.5), -0.7, 1e-5);
  }
  // winding numbers of the preset loops, and the signed cut crossings agree with them for any cut direction
  const W = M.PRESETS.map((P) => Math.round(M.windInt(M.loopPts(P)) / TAU));
  ok(W.join() === '1,2,0,-1', `preset winding numbers ${W}`);
  M.PRESETS.forEach((P, i) => { const pts = M.loopPts(P); near(M.windInt(pts), TAU * W[i], 1e-9); for (const al of [0.3, 2, 4.4]) ok(M.cutCrossings(pts, al).reduce((s, q) => s + q.s, 0) === W[i], `cut crossings ${i} ${al}`); });
  // the branch of theta lies in [alpha, alpha + 2 pi)
  ok([[1, 0], [-1, 0.01], [0, -1], [-0.5, -0.5]].every(([x, y]) => { const b = M.branch(x, y, 3.5); return b >= 3.5 && b < 3.5 + TAU; }), 'branch range');
  // flux through paraboloid caps: curl A gives pi R^2 for every height; div F = 2 adds twice the signed volume
  for (const [R, h] of [[1, 0.7], [1.3, -0.6], [0.8, 1.4]]) {
    near(M.domeFlux(0, R, h), Math.PI * R * R, 1e-8);
    near(M.domeFlux(1, R, h), Math.PI * R * R * (1 + h), 1e-8);
    near(M.domeFlux(1, R, h) - M.domeFlux(1, R, 0), M.divF3[1] * M.capVolume(R, h), 1e-8);
  }
  near(M.circA(1.2), Math.PI * 1.44, 1e-10);
  // the fields: curl A has zero divergence (central differences)
  const div = (F, x, y, z, e = 1e-5) => (F(x + e, y, z)[0] - F(x - e, y, z)[0] + F(x, y + e, z)[1] - F(x, y - e, z)[1] + F(x, y, z + e)[2] - F(x, y, z - e)[2]) / (2 * e);
  near(div(M.FIELD3[0], 0.3, -0.7, 0.4), 0, 1e-8); near(div(M.FIELD3[1], 0.3, -0.7, 0.4), 2, 1e-8);
};
