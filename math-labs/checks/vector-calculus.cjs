// Vector calculus: Gauss-Legendre rules are exact to degree 2n - 1; the exact Jacobians of the five plane fields agree with
// central differences, and div = P_x + Q_y, curl = Q_x - P_y agree with their closed forms; outflow and circulation of a
// small square divided by its area tend to div and curl with an O(h^2) error; a material square's log-area grows at the
// rate div F along its path (Liouville); Green's theorem in both forms for every smooth field and every loop shape, to
// quadrature accuracy; the loop areas; the point vortex has circulation 2 pi round the origin and 0 otherwise, and zero
// flux; circulation over area tends to the curl as the loop shrinks; the flux of point sources through a sphere, a cube
// and a blob equals the enclosed charge whatever the position, and a uniform wind adds nothing; the worked examples of
// the page; field lines leave each positive source in proportion to its charge.
module.exports = (M, { ok, near }) => {
  const PI = Math.PI, TAU = 2 * PI;
  let seed = 11; const rnd = () => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return seed / 4294967296; };
  // 1. Gauss-Legendre exactness
  for (const n of [4, 10, 24]) { const { x, w } = M.gauss(n); near(w.reduce((a, b) => a + b, 0), 2, 1e-12); let s = 0; for (let i = 0; i < n; i++) s += w[i] * x[i] ** (2 * n - 2); near(s, 2 / (2 * n - 1), 1e-12); }
  // 2. Jacobians against central differences; div and curl against closed forms
  for (let k = 0; k < 5; k++) for (let t = 0; t < 8; t++) {
    const x = 5 * rnd() - 2.5, y = 5 * rnd() - 2.5; if (Math.hypot(x, y) < 0.4) continue;
    const J = M.jac(k, x, y), h = 1e-6, Fx1 = M.field(k, x + h, y), Fx0 = M.field(k, x - h, y), Fy1 = M.field(k, x, y + h), Fy0 = M.field(k, x, y - h);
    near(J[0][0], (Fx1[0] - Fx0[0]) / (2 * h), 1e-6); near(J[1][0], (Fx1[1] - Fx0[1]) / (2 * h), 1e-6);
    near(J[0][1], (Fy1[0] - Fy0[0]) / (2 * h), 1e-6); near(J[1][1], (Fy1[1] - Fy0[1]) / (2 * h), 1e-6);
    near(M.divF(k, x, y), M.divExact[k](x, y), 1e-12); near(M.curlF(k, x, y), M.curlExact[k](x, y), 1e-12);
  }
  // a gradient field has no curl; the cellular and shear flows have no divergence
  near(M.curlF(3, 0.7, -1.3), 0, 1e-15); near(M.divF(1, 0.4, 2.2), 0, 1e-15); near(M.divF(2, 1, 1), 0, 1e-15);
  // 3. the small square: errors shrink like h^2
  for (const k of [0, 1, 3]) {
    const px = 0.6, py = -0.45, dv = M.divF(k, px, py), cu = M.curlF(k, px, py);
    const e = [0.4, 0.2, 0.1].map((h) => { const b = M.boxIntegrals(k, px, py, h); return [Math.abs(b.divEst - dv), Math.abs(b.curlEst - cu)]; });
    near(M.boxIntegrals(k, px, py, 0.01).divEst, dv, 1e-4); near(M.boxIntegrals(k, px, py, 0.01).curlEst, cu, 1e-4);
    for (const j of [0, 1]) if (e[0][j] > 1e-9) { const r = e[1][j] / e[2][j]; ok(r > 3.5 && r < 4.5, `O(h^2) convergence of the box estimate, ratio ${r}`); }
  }
  // the point vortex: a square round the origin circulates 2 pi, one beside it 0
  near(M.boxIntegrals(4, 0.05, -0.1, 0.6).circ, TAU, 1e-4); near(M.boxIntegrals(4, 1.2, 0.3, 0.6).circ, 0, 1e-9); near(M.boxIntegrals(4, 0.05, -0.1, 0.6).flux, 0, 1e-4);
  // 4. Liouville: d/dt ln A = div F along the path of a small material square
  for (const k of [0, 3]) {
    const fr = M.materialSquare(k, 0.7, 0.3, 0.004, 0.5, 80, 4);
    let s = 0; for (let i = 0; i + 1 < fr.length; i++) s += ((fr[i + 1].t - fr[i].t) / 2) * (M.divF(k, ...fr[i].c) + M.divF(k, ...fr[i + 1].c));
    near(Math.log(fr[fr.length - 1].area / fr[0].area), s, 2e-3);
  }
  // 5. Green's theorem, both forms, every smooth field and shape
  for (let k = 0; k < 4; k++) for (let shape = 0; shape < 3; shape++) for (let t = 0; t < 3; t++) {
    const cx = 3 * rnd() - 1.5, cy = 3 * rnd() - 1.5, R = 0.3 + 1.6 * rnd(), G = M.greenBoth(k, cx, cy, R, shape);
    near(G.circ, G.curlInt, 1e-6 * Math.max(1, Math.abs(G.curlInt))); near(G.flux, G.divInt, 1e-6 * Math.max(1, Math.abs(G.divInt)));
    near(G.area, M.SHAPE_AREA[shape](R), 1e-9 * G.area);
  }
  // 6. the vortex round a loop: 2 pi if it encloses the origin, 0 if not; flux 0
  for (let shape = 0; shape < 3; shape++) { near(M.lineIntegrals(4, 0.2, -0.3, 1.1, shape).circ, TAU, 1e-6); near(M.lineIntegrals(4, 1.8, 1.2, 0.5, shape).circ, 0, 1e-8); near(M.lineIntegrals(4, 0.2, -0.3, 1.1, shape).flux, 0, 1e-8); }
  // 7. circulation / area tends to the curl at the centre
  { const cx = 0.8, cy = 1.1, cu = M.curlF(1, cx, cy); near(M.lineIntegrals(1, cx, cy, 0.005, 0).circ / M.SHAPE_AREA[0](0.005), cu, 1e-4); ok(Math.abs(M.lineIntegrals(1, cx, cy, 1.5, 0).circ / M.SHAPE_AREA[0](1.5) - cu) > 0.05, 'a large loop averages the curl, which is not the centre value'); }
  // 8. Gauss's law: point sources and closed surfaces
  const q = [{ p: M.SRC_POS[0], q: 1.5 }, { p: M.SRC_POS[1], q: -0.75 }];
  for (let shape = 0; shape < 3; shape++) {
    near(M.flux3(q, 0, shape, [-0.8, 0.2, 0], 0.9), 1.5, 2e-4);          // only q1 inside
    near(M.flux3(q, 0, shape, [0.9, -0.2, 0], 0.7), -0.75, 2e-4);        // only q2 inside
    near(M.flux3(q, 0, shape, [0.05, 0, 0], 2.2), 0.75, 2e-4);           // both
    near(M.flux3(q, 0, shape, [0, 1.6, 0], 0.6), 0, 2e-4);               // neither
    near(M.flux3([], 0.8, shape, [0.3, -0.4, 0], 1.3), 0, 1e-9);        // a uniform wind
    ok(M.enclosed(q, shape, [0.05, 0, 0], 2.2) === 0.75 && M.enclosed(q, shape, [0, 1.6, 0], 0.6) === 0, 'enclosed charge');
  }
  // off-centre source: the flux does not depend on where inside the sphere it sits
  for (const d of [0, 0.3, 0.6, 0.85]) near(M.flux3([{ p: [d, 0, 0], q: 2 }], 0, 0, [0, 0, 0], 1), 2, 5e-4);
  // the sphere's area element integrates to 4 pi R^2
  { let s = 0; const nth = 40, nph = 80, { x, w } = M.gauss(nth); for (let i = 0; i < nth; i++) for (let j = 0; j < nph; j++) { const th = (PI * (x[i] + 1)) / 2, n = M.surfNormal(0, [0, 0, 0], 1.3, th, (TAU * j) / nph); s += (PI / 2) * w[i] * (TAU / nph) * Math.hypot(...n); } near(s, 4 * PI * 1.69, 1e-6); }
  // 9. worked examples of the page
  near(M.divF(0, 1, 0), Math.exp(-0.25) * 1.5, 1e-12); near(M.curlF(1, PI / 2, PI / 2), 2, 1e-12);
  { const G = M.greenBoth(1, PI / 2, PI / 2, PI / 2, 1); near(G.circ, 8, 1e-6); near(G.curlInt, 8, 1e-6); }     // cellular flow round the square [0, pi]^2
  near(M.flux3([{ p: [0, 0, 0], q: 3 }], 0, 1, [0, 0, 0], 1) / 6, 0.5, 1e-6);                               // a charge at a cube's centre: q/6 per face
  // 10. field lines: 8 per unit charge from a positive source, each starting on it
  { const fl = M.fieldLines([{ p: [0, 0, 0], q: 1 }], 0, 8); ok(fl.length === 8 && fl.every((l) => Math.hypot(...l.pts[0]) < 1e-12), 'eight field lines from a unit source'); }
};
