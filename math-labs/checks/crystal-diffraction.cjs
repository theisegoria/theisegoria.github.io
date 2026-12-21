// Crystal diffraction: every Bravais cell's primitive volume is V_conv/n and its points-on-cell count is right; cubic packing
// fractions are pi/6, pi sqrt3/8, pi/(3 sqrt2) with 6, 8, 12 neighbors; the Bain path (bct at c/a = 1 and sqrt2) and the
// rhombohedral lattice at c/a = sqrt6, sqrt(3/2), sqrt6/4 are metrically cubic; every lit Ewald point obeys Bragg's law and
// conserves |k|; structure factors give the bcc, fcc, diamond and rock-salt rules; multiplicities and a published 2theta.
module.exports = (M, { ok, near }) => {
  const nPts = [8, 8, 10, 8, 10, 9, 14, 8, 9, 10, 8, 8, 9, 14], nCen = [1, 1, 2, 1, 2, 2, 4, 1, 2, 3, 1, 1, 2, 4];
  for (let id = 0; id < 14; id++) {
    const c = M.cell(id, 1.37);
    near(c.vConv / c.vPrim, nCen[id], 1e-9); ok(c.n === nCen[id] && c.points.length === nPts[id], `cell ${id}`);
    ok(M.shells(c.prim, 3)[0].n >= 2, 'inversion symmetry pairs neighbors');
  }
  const pf = { 11: Math.PI / 6, 12: (Math.PI * Math.sqrt(3)) / 8, 13: Math.PI / (3 * Math.SQRT2) }, z = { 11: 6, 12: 8, 13: 12 };
  for (const id of [11, 12, 13]) { const c = M.cell(id, 1), sh = M.shells(c.prim, 3); near(M.packing(c, sh), pf[id], 1e-12); ok(sh[0].n === z[id], 'coordination'); }
  ok(M.cubicAs(M.shells(M.cell(8, 1).prim, 4)) === 'I' && M.cubicAs(M.shells(M.cell(8, Math.SQRT2).prim, 4)) === 'F', 'Bain path');
  ok(M.cubicAs(M.shells(M.cell(8, 1.2).prim, 4)) === null, 'generic bct is not cubic');
  ok(M.cubicAs(M.shells(M.cell(9, Math.sqrt(6)).prim, 4)) === 'F' && M.cubicAs(M.shells(M.cell(9, Math.sqrt(1.5)).prim, 4)) === 'P' && M.cubicAs(M.shells(M.cell(9, Math.sqrt(6) / 4).prim, 4)) === 'I', 'rhombohedral limits');
  near(M.packing(M.cell(8, Math.SQRT2), M.shells(M.cell(8, Math.SQRT2).prim, 3)), Math.PI / (3 * Math.SQRT2), 1e-12);
  // Ewald: lit points satisfy |k0 + G| = |k0| at their own wavelength, and Bragg's law with d = 1/|G|
  const cu = M.XT[2];
  for (const om of [8, 19.5, 31]) {
    const pts = M.ewald(cu, (om * Math.PI) / 180, 2 / 1.3);
    for (const p of pts.filter((q) => Number.isFinite(q.lamG)).slice(0, 40)) {
      const k = 1 / p.lamG, kk = [k + p.G[0], p.G[1], p.G[2]];
      near(Math.hypot(...kk), k, 1e-12);
      const twoTh = Math.acos((k * kk[0]) / (k * k)); near(2 * (1 / p.g) * Math.sin(twoTh / 2), p.lamG, 1e-12);
    }
  }
  ok(M.ewald(cu, 0.3, 2 / 1.3).every((p) => M.allowed('F', Math.abs(p.h), Math.abs(p.k), Math.abs(p.l))), 'only allowed points');
  // structure factors
  const F2 = (x, h, k, l) => M.structureFactor(M.XT[x], h, k, l).F2;
  for (const [h, k, l] of [[1, 0, 0], [1, 1, 1], [2, 1, 0], [3, 0, 0]]) near(F2(1, h, k, l), 0, 1e-12);
  ok(F2(1, 1, 1, 0) > 1 && F2(1, 2, 0, 0) > 1, 'bcc even sums present');
  for (const [h, k, l] of [[1, 0, 0], [1, 1, 0], [2, 1, 0], [2, 1, 1]]) near(F2(2, h, k, l), 0, 1e-12);
  for (const [h, k, l] of [[2, 0, 0], [2, 2, 2], [4, 2, 0]]) near(F2(6, h, k, l), 0, 1e-12);
  { const s = M.structureFactor(M.XT[6], 4, 0, 0), f = 14 * Math.exp(-3.2 * s.s * s.s); near(Math.sqrt(s.F2), 8 * f, 1e-9); }
  { const a = M.structureFactor(M.XT[3], 1, 1, 1), b = M.structureFactor(M.XT[3], 2, 0, 0), ga = Math.exp(-3.2 * a.s ** 2), gb = Math.exp(-3.2 * b.s ** 2); near(a.re, 4 * (10 - 18) * ga, 1e-9); near(b.re, 4 * 28 * gb, 1e-9); }
  near(F2(4, 1, 1, 1), 0, 1e-12); near(F2(4, 3, 3, 1), 0, 1e-12);
  // multiplicities and a published peak position: Cu (111) at 2theta = 43.30 degrees with Cu K-alpha
  [[1, 0, 0, 6], [1, 1, 0, 12], [1, 1, 1, 8], [2, 1, 0, 24], [2, 1, 1, 24], [3, 2, 1, 48]].forEach(([h, k, l, m]) => ok(M.multiplicity(h, k, l) === m, 'multiplicity'));
  near((M.twoTheta(1.5406, M.dSpacing(3.6149, 1, 1, 1)) * 180) / Math.PI, 43.30, 0.03);
  const p = M.powder(cu); ok(p.filter((q) => q.F2 > 0).slice(0, 4).map((q) => `${q.h}${q.k}${q.l}`).join() === '111,200,220,311', 'fcc line sequence');
};
