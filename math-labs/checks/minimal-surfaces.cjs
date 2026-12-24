// Minimal surfaces. (1) Every member of the catenoid-helicoid family has mean curvature 0, the same metric cosh^2 v (du^2 + dv^2),
// the same unit normal and the same Gaussian curvature -1/cosh^4 v; the neck circle keeps its length 2 pi while it rises; the
// normal curvature formula agrees with the second fundamental form. (2) The closed forms of the four examples equal the
// Weierstrass integral computed numerically; the parametrization is conformal with stretch |f|(1 + |g|^2)/2; g is the Gauss map;
// the integral of |K| is the area covered by the normals (with multiplicity); Scherk's surface satisfies e^z cos x = cos y; the
// boundary of Enneper's surface first touches itself at sqrt 3. (3) The three periodic surfaces: mean curvature of the fitted
// series is far below that of the nodal formula, the mesh area matches Schwarz's exact values, the Euler characteristic per cubic
// cell is -4, -16 and -8 (genus 3 per primitive cell), the labyrinth graphs have degree 6, 4 and 3 and stay clear of the wall.
module.exports = (M, { ok, near, values }) => {
  const PI = Math.PI, norm = (a) => Math.hypot(...a), sub = (a, b) => a.map((x, i) => x - b[i]), dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
  // 1. the associate family
  for (const th of [0, 0.4, 1.1, PI / 2, 2.5]) for (const [u, v] of [[0.3, 0.2], [-1.7, 0.9], [2.4, -0.6]]) {
    const c = M.curvatures((a, b) => M.assoc(th, a, b), u, v);
    ok(Math.abs(c.H) < 1e-5, `H = 0 at theta ${th}`);
    near(c.K, M.gaussCat(v), 1e-4); near(c.E, Math.cosh(v) ** 2, 1e-5); near(c.G, Math.cosh(v) ** 2, 1e-5); ok(Math.abs(c.F) < 1e-6, 'u- and v-lines stay perpendicular');
    ok(norm(sub(c.n, M.assocN(u, v))) < 1e-6, 'the unit normal does not depend on theta');
    // normal curvature from the second difference along a direction in the parameter plane
    const phi = 0.7, e = 1e-3, du = (Math.cos(phi) / Math.cosh(v)) * e, dv = (Math.sin(phi) / Math.cosh(v)) * e, P = M.assoc(th, u, v);
    const q = M.assoc(th, u + du, v + dv).map((x, i) => (x + M.assoc(th, u - du, v - dv)[i] - 2 * P[i]) / (e * e));
    near(dot(q, M.assocN(u, v)), M.kappaN(th, v, phi), 1e-4);
  }
  for (const th of [0, 0.5, 1.2, PI / 2, 3]) near(M.measured(th, [-PI, 0], [PI, 0], 4000), 2 * PI, 1e-5);
  near(M.measured(0.9, [0.2, 0.3], [1.0, 0.9]), M.measured(0, [0.2, 0.3], [1.0, 0.9]), 1e-6);
  // 2. Weierstrass
  for (let k = 0; k < 4; k++) for (const z of k === 3 ? [[1.4, 0.5], [0.5, 0.6], [1.2, -0.7]] : [[0.5, 0.3], [-0.4, 0.6], [0.2, -0.8]]) {
    const S = M.KINDS[k], a = sub(S.X(z), S.X(S.base)), b = M.weierIntegral(k, S.base, z);
    ok(norm(sub(a, b)) < 1e-8, `surface ${k}: closed form equals the integral`);
    const c = M.curvatures((x, y) => S.X([x, y]), z[0], z[1], 5e-4), s = M.weierStretch(k, z);
    near(Math.sqrt(c.E), s, 1e-5); near(Math.sqrt(c.G), s, 1e-5); ok(Math.abs(c.F) < 5e-5 && Math.abs(c.H) < 1e-4, `surface ${k}: conformal and minimal`);
    near(c.K, M.weierK(k, z), 1e-3); ok(norm(sub(c.n, M.weierN(k, z))) < 1e-5, `surface ${k}: g is the Gauss map`);
  }
  for (const [k, r, mult] of [[0, 1.3, 1], [1, 1.2, 2], [2, 0.8, 1], [3, 1.5, 1]]) near(M.totalAbsK(k, r) / (mult * M.KINDS[k].image(r)), 1, 1e-3);
  { const z = [0.55, 0.4], [x, y, h] = M.KINDS[2].X(z); near(Math.exp(h) * Math.cos(x), Math.cos(y), 1e-10); }
  for (const k of [0, 1]) { // the rim X(r e^{i a}) meets its mirror image exactly from r = touch on
    const S = M.KINDS[k], hits = (r) => { let last = 0, n = 0; for (let i = 1; i < 2000; i++) { const a = (PI * i) / 2000, y = S.X([r * Math.cos(a), r * Math.sin(a)])[1]; if (last && y * last < 0) n++; if (y) last = y; } return n; };
    ok(hits(S.touch * 0.99) === 0 && hits(S.touch * 1.01) > 0, `Enneper of order ${k + 1}: the rim crosses itself first at r = ${S.touch.toFixed(4)}`);
  }
  // 3. periodic surfaces
  near(M.EXACT[0], 2.345103, 1e-6); near(M.EXACT[1], 3.837785, 1e-6); near(M.EXACT[2], 3.091444, 1e-6); near((M.BONNET * 180) / PI, 38.0147740, 1e-6);
  const chi = [-4, -16, -8], res = [24, 28, 24];
  for (let k = 0; k < 3; k++) {
    const W = M.tpmsMesh(k, 1, res[k]), P = M.tpmsMesh(k, 1, res[k], { periodic: true });
    ok(M.euler(P) === chi[k], `surface ${k}: Euler characteristic ${M.euler(P)} per cubic cell`);
    ok(Math.abs(M.meshArea(W) / (4 * PI * PI) / M.EXACT[k] - 1) < 4e-3, `surface ${k}: mesh area ${(M.meshArea(W) / (4 * PI * PI)).toFixed(4)} against ${M.EXACT[k].toFixed(4)}`);
    let fit = 0, nod = 0, n = 0;
    for (let i = 0; i < W.V.length; i += 97) { fit += M.levelH(k, W.V[i]) ** 2; nod += M.levelH(k, M.settle(k, W.V[i], null, 8, M.NODAL[k]), M.NODAL[k]) ** 2; n++; }
    ok(Math.sqrt(fit / n) < 0.004 && Math.sqrt(fit / nod) < 0.05, `surface ${k}: rms a|H| ${Math.sqrt(fit / n).toExponential(1)}, nodal formula ${Math.sqrt(nod / n).toExponential(1)}`);
    for (const sg of [1, -1]) {
      const G = M.network(k, sg, 1), L = 2 * PI, inside = G.nodes.map((p) => p.every((x) => x > -1e-6 && x < L - 1e-6)), d = G.nodes.map(() => 0);
      let clear = Infinity; for (const [a, b] of G.edges) { d[a]++; d[b]++; for (let t = 0; t <= 1; t += 0.125) { const p = G.nodes[a].map((x, i) => x + (G.nodes[b][i] - x) * t), o = M.field(k, ...p); clear = Math.min(clear, sg * o[0] / 1.8); } }
      ok(G.nodes.every((_, i) => !inside[i] || d[i] === M.NB[k].deg), `surface ${k}: every labyrinth node has degree ${M.NB[k].deg}`);
      ok(clear > 0.3, `surface ${k}: the labyrinth graph keeps clear of the surface (${clear.toFixed(2)})`);
    }
    // the two labyrinths share the cube equally: average the share of the slices over a whole period
    let s = 0; for (let i = 0; i < 24; i++) s += M.sliceShare(k, 0, 1, ((i + 0.5) * 2 * PI) / 24, 48) / 24;
    ok(Math.abs(s - 0.5) < 0.01, `surface ${k}: half the volume on each side (${s.toFixed(3)})`);
  }
  // the thick wall is a closed solid: the divergence theorem gives its volume, close to 2 w times the area
  { const W = M.tpmsMesh(2, 1, 24), w = 0.1, C = M.cutWall(W, 2, M.DIRS[0], 100, w); let vol = 0, flux = [0, 0, 0];
    for (const A of [C.A, C.B, C.R]) for (let i = 0; i < A.length; i += 9) { const a = A.slice(i, i + 3), b = A.slice(i + 3, i + 6), c = A.slice(i + 6, i + 9), n = [(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])]; vol += dot(a, n) / 6; flux = flux.map((x, j) => x + n[j] / 2); }
    ok(norm(flux) < 0.02, `the wall closes up (net area vector ${norm(flux).toExponential(1)})`);
    ok(Math.abs(vol / (2 * w * M.meshArea(W)) - 1) < 0.03, `wall volume ${vol.toFixed(2)} against 2w times the area ${(2 * w * M.meshArea(W)).toFixed(2)}`); }
};
