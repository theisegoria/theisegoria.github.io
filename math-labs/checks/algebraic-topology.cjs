// Checks for the algebraic-topology models (topics/algebraic-topology.js): persistence of the octagon,
// integral homology of the torus, Klein bottle and projective plane, universal coefficients, Borsuk-Ulam, Sperner.
module.exports = (M, { ok, near }) => {
  // eight points on the unit circle: one long H1 bar from 2 sin(pi/8) to 2 sin(3 pi/8), one infinite H0 bar
  { const pts = Array.from({ length: 8 }, (_, i) => [Math.cos(i * Math.PI / 4), Math.sin(i * Math.PI / 4)]), bars = M.persistence(pts);
    const h1 = bars.filter((b) => b.dim === 1), h0 = bars.filter((b) => b.dim === 0);
    ok(h1.length === 1, `one H1 class, got ${h1.length}`); near(h1[0].b, 2 * Math.sin(Math.PI / 8), 1e-12); near(h1[0].d, 2 * Math.sin(3 * Math.PI / 8), 1e-12);
    ok(h0.filter((b) => b.d === Infinity).length === 1, 'one essential component'); ok(h0.length === 8, 'eight H0 bars'); }
  // integral homology from the 4 x 4 glued squares: Z, Z^2, Z; Z, Z + Z/2, 0; Z, Z/2, 0
  const C = [0, 1, 2].map(M.complexOf), H = C.map(M.homologyOf);
  ok(C.every((c) => c.nF === 32), '32 triangles each');
  ok(C.every((c) => c.D1.every((r, i) => true) && c.D2[0].length === 32), 'matrix shapes');
  // boundary of a boundary is zero over Z
  ok(C.every((c) => c.D1.every((r) => c.D2[0].map((_, j) => r.reduce((s, x, k) => s + x * c.D2[k][j], 0)).every((x) => x === 0))), 'd1 d2 = 0');
  const vals = (h) => [h.Q.join(','), h.F2.join(','), h.tors.join(',')];
  ok(vals(H[0]).join('|') === '1,2,1|1,2,1|', `torus ${vals(H[0])}`);
  ok(vals(H[1]).join('|') === '1,1,0|1,2,1|2', `Klein bottle ${vals(H[1])}`);
  ok(vals(H[2]).join('|') === '1,0,0|1,1,1|2', `projective plane ${vals(H[2])}`);
  // Euler characteristic: V - E + F equals the alternating Betti sums over Q and F2
  C.forEach((c, i) => { const chi = c.nV - c.nE + c.nF; ok(chi === H[i].Q[0] - H[i].Q[1] + H[i].Q[2] && chi === H[i].F2[0] - H[i].F2[1] + H[i].F2[2], `chi of surface ${i}`); });
  ok(C[0].nV - C[0].nE + C[0].nF === 0 && C[2].nV - C[2].nE + C[2].nF === 1, 'chi torus 0, RP2 1');
  // the sides are cycles; Klein: b has order 2, a is free; boundary of the square is +-2b
  ok(C.every((c) => [c.la, c.lb].every((ch) => c.D1.every((r) => r.reduce((s, x, j) => s + x * ch[j], 0) === 0))), 'sides are cycles');
  { const c = C[1], h = H[1]; ok(!M.isBoundary(c, h, c.b, 0) && M.isBoundary(c, h, c.b.map((x) => 2 * x), 0), 'Klein b has order 2'); ok(M.isBoundary(c, h, c.b, 1) && !M.isBoundary(c, h, c.b, 2), 'b over Q and F2'); ok(!M.isBoundary(c, h, c.a, 1), 'a free');
    const sq = c.D2.map((r) => r.reduce((s, x) => s + x, 0)); ok(sq.every((x, i) => x === 2 * c.b[i]) || sq.every((x, i) => x === -2 * c.b[i]), 'boundary of the square is 2b'); }
  { const c = C[0], h = H[0]; ok(c.D2.every((r) => r.reduce((s, x) => s + x, 0) === 0), 'torus square is a cycle'); ok(!M.isBoundary(c, h, c.a, 0) && !M.isBoundary(c, h, c.b, 0), 'torus sides free'); }
  { const c = C[2], h = H[2]; ok(c.longLoops && !M.isBoundary(c, h, c.la, 0) && M.isBoundary(c, h, c.la.map((x) => 2 * x), 0), 'RP2 loop has order 2'); ok(!C[0].longLoops && !C[1].longLoops, 'torus and Klein sides close'); }
  // the surfaces respect the gluing: the chart matches across the identified sides
  for (const [si, A, B] of [[0, (t) => [0, t], (t) => [1, t]], [1, (t) => [0, t], (t) => [1, 1 - t]], [1, (t) => [t, 0], (t) => [t, 1]], [2, (t) => [0, t], (t) => [1, 1 - t]], [2, (t) => [t, 0], (t) => [1 - t, 1]]]) for (const t of [0.13, 0.5, 0.81]) { const p = M.SURF3[si](...A(t)), q = M.SURF3[si](...B(t)); near(Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]), 0, 1e-6); }
  // Borsuk-Ulam: g is odd, zeros solve f(x) = f(-x), come in antipodal pairs, an odd number of pairs
  for (const seed of [1, 3, 5, 8]) {
    const W = M.weather(seed), B = M.borsuk(W);
    const p = M.sph(0.7, 0.3), q = p.map((c) => -c); near(W.g(p)[0] + W.g(q)[0], 0, 1e-12);
    ok(B.sols.length > 0 && B.sols.length % 2 === 0, `seed ${seed}: solutions in pairs, ${B.sols.length}`);
    ok(B.sols.every((x) => B.sols.some((y) => Math.hypot(x[0] + y[0], x[1] + y[1], x[2] + y[2]) < 1e-4)), `seed ${seed}: antipodes`);
    ok(B.sols.every((x) => { const a = W.f(x), b = W.f(x.map((c) => -c)); return Math.abs(a[0] - b[0]) < 1e-8 && Math.abs(a[1] - b[1]) < 1e-8; }), `seed ${seed}: f(x) = f(-x)`);
    ok((B.sols.length / 2) % 2 === 1, `seed ${seed}: odd number of pairs, ${B.sols.length / 2}`);
  }
  // Sperner: labels obey the boundary rule, fully labeled count is odd for every n, fixed point found
  for (const [s, g, q] of [[0.4, 1.5, [0.5, 0.3, 0.2]], [0.1, 2.5, [0.2, 0.2, 0.6]], [0.9, 0.7, [0.1, 0.8, 0.1]]]) {
    const f = M.brouwerMap(s, g, q);
    for (const n of [2, 5, 12, 27]) { const S = M.sperner(f, n); ok(S.full.length % 2 === 1, `odd count n=${n}`); for (let i = 0; i <= n; i++) for (let j = 0; i + j <= n; j++) { const l = S.bar(i, j), lab = S.lab.get(S.key(i, j)); ok(l[lab] > 0, 'label i only where coordinate i is positive'); } }
    const fp = M.fixedPoints(f); ok(fp.length >= 1, 'fixed point found'); fp.forEach((l) => { const y = f(l); near(Math.hypot(y[0] - l[0], y[1] - l[1], y[2] - l[2]), 0, 1e-9); });
  }
  { const f = M.brouwerMap(1, 1, [0.2, 0.3, 0.5]), fp = M.fixedPoints(f); ok(fp.length === 1, 'constant map: one fixed point'); near(fp[0][0], 0.2, 1e-9); near(fp[0][2], 0.5, 1e-9); }
};
