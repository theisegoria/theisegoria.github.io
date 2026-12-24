// Cubic surfaces. (1) Every transversal lies on the hyperboloid, meets the three rods and the fourth one; the number of real
// transversals is decided by the discriminant. (2) The surface of the center and corners of a regular pentagon is Clebsch's
// surface: its cubic is proportional to the classical equation 81(x^3+y^3+z^3) - ... + 1 in rotated axes, and to
// x0^3+...+x4^3 on the image; all 27 lines are real, distinct and lie on it; they meet exactly as the rule for E, F, G says,
// each meeting 10 others; there are 10 Eckardt points; round every line five planes split the conic into two lines.
// (3) The same holds for general points; three points on a line, or six on a conic, leave 21 distinct lines and a singular point.
module.exports = (M, { ok, near }) => {
  const norm = (a) => Math.hypot(...a), sub = (a, b) => a.map((x, i) => x - b[i]), dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
  // 1. transversals
  const seen = new Set();
  for (const [a, top, bot] of [[0.7, [0.3, -0.2], [-0.4, 1.1]], [0.9, [1.4, 0.2], [1.3, 0.5]], [0.5, [-0.6, 0.6], [0.8, -0.1]], [0.8, [1.9, 0], [-0.2, 0.3]], [0.6, [1.2, 0.9], [-1.1, 0.8]]]) {
    const f = M.fourth(a, top, bot); let k = 0, last = 0; for (let z = -400; z <= 400; z += 0.01) { const q = Math.sign(M.quadric(a, f.at(z))); if (last && q !== last) k++; last = q; } seen.add(k);
    ok(f.hits.length === k, `waist ${a}: ${f.hits.length} real transversals, ${k} crossings of the quadric`); ok((f.disc >= 0) === (k > 0), 'the discriminant decides');
    for (const t of f.hits) {
      ok(Math.abs(M.quadric(a, t.p)) < 1e-9 && [-2, 0.3, 1.7].every((z) => Math.abs(M.quadric(a, t.line(z))) < 1e-9), 'the transversal lies on the quadric'); ok(norm(sub(t.line(t.z), t.p)) < 1e-9, 'and passes through the fourth rod');
      for (const psi of M.RODS) { const z = M.meet(a, t.phi, psi); if (Math.abs(z) < 1e4) ok(norm(sub(t.line(z), M.ruling(a, 1, psi)(z))) < 1e-7 * (1 + Math.abs(z)), 'and meets each of the three rods'); }
    }
  }
  ok(seen.has(0) && seen.has(2), 'both cases occur');
  // 2. Clebsch
  const S = M.CLEBSCH, std = ([x, y, z]) => 81 * (x ** 3 + y ** 3 + z ** 3) - 189 * (x * x * y + x * x * z + y * y * x + y * y * z + z * z * x + z * z * y) + 54 * x * y * z + 126 * (x * y + y * z + z * x) - 9 * (x * x + y * y + z * z) - 9 * (x + y + z) + 1;
  const back = (q) => [0, 1, 2].map((i) => q[0] * M.E3[0][i] + q[1] * M.E3[1][i] + q[2] * M.E3[2][i]);
  { const c = M.evalG(S.G, [0.1, 0.2, 0.3]) / std(back([0.1, 0.2, 0.3])); for (const q of [[0.7, -0.4, 0.2], [-1, 0.3, 1.1], [0.2, 0.9, -0.8]]) near(M.evalG(S.G, q) / c / std(back(q)), 1, 1e-6); }
  for (const p of [[0.3, 0.7], [-1.1, 0.4]]) { const m = [p[1], -p[0]], [x, y] = m, mo = [x ** 3, x * x * y, x * y * y, y ** 3, x * x, x * y, y * y, x, y, 1], X = M.FIVE.map((r) => dot(r, mo)); ok(Math.abs(X.reduce((s, v) => s + v, 0)) < 1e-12 && Math.abs(X.reduce((s, v) => s + v ** 3, 0)) < 1e-10, 'x0+...+x4 = 0 and x0^3+...+x4^3 = 0 on the image'); }
  const test = (Z, name, nd = 27) => {
    let on = 0, bad = 0, deg = new Set(); Z.lines.forEach((l) => { const s = Math.max(...Z.G.map(Math.abs)); if (l) for (const t of [-1, -0.3, 0.4, 1.2]) on = Math.max(on, Math.abs(M.evalG(Z.G, l.p.map((x, i) => x + t * l.d[i]))) / (s * (1 + norm(l.p) ** 3))); });
    ok(on < 1e-6, `${name}: the lines lie on the surface (${on.toExponential(1)})`); ok(M.distinct(Z) === nd, `${name}: ${M.distinct(Z)} distinct lines`);
    if (nd === 27) { for (let i = 0; i < 27; i++) { let d = 0; for (let j = 0; j < 27; j++) if (i !== j) { const m = Math.abs(M.pair(Z.P[i], Z.P[j])) < 1e-6; if (m) d++; if (m !== M.incident(i, j)) bad++; } deg.add(d); } ok(bad === 0, `${name}: the lines meet as the rule says (${bad} wrong)`); ok(deg.size === 1 && deg.has(10), `${name}: every line meets ten others`); }
  };
  test(S, 'Clebsch'); test(M.surfaceOf([[0.1, 0.05], [0.1, 1.2], [-1.1, 0.4], [-0.5, -0.9], [0.8, -0.7], [0.9, 0.35]]), 'general points');
  { let n = 0; for (let i = 0; i < 27; i++) for (let j = i + 1; j < 27; j++) for (let k = j + 1; k < 27; k++) if (M.incident(i, j) && M.incident(j, k) && M.incident(i, k)) n++; ok(n === 45, `${n} tritangent planes`); }
  { const E = M.eckardt(S); ok(E.length === 7 && E.far === 3, `Clebsch: ${E.length} Eckardt points and ${E.far} at infinity`); ok(M.eckardt(M.surfaceOf([[0.1, 0.05], [0.1, 1.2], [-1.1, 0.4], [-0.5, -0.9], [0.8, -0.7], [0.9, 0.35]])).length === 0, 'none for general points'); }
  for (const i of [0, 7, 15, 26]) {
    const P = M.pencil(S, i), five = M.fivePlanes(S, i); ok(five.length === 5 && five.every((q) => q.js.length === 2 && M.incident(...q.js)), `line ${i}: five planes with two lines each`);
    const mx = Math.max(...Array.from({ length: 60 }, (_, k) => Math.abs(M.conicDet(M.residual(S.G, P, (k * Math.PI) / 60))))); ok(five.every((q) => Math.abs(M.conicDet(M.residual(S.G, P, q.th))) < 1e-7 * Math.max(1, 1 / mx) + 1e-6 * mx), `line ${i}: the conic is degenerate in those planes`);
    const q = M.residual(S.G, P, 0.8), e = P.dir(0.8); for (const [s, t] of [[0.4, 0.7], [-1.1, 0.3]]) near(M.evalG(S.G, P.p.map((x, k) => x + s * P.d[k] + t * e[k])), t * (q[0] * s * s + q[1] * s * t + q[2] * t * t + q[3] * s + q[4] * t + q[5]), 1e-7);
  }
  // 3. special positions
  test(M.surfaceOf([[0, 0.3], [-0.9, 0.3], [1.1, 0.3], [-0.6, -0.9], [0.5, -0.8], [0.2, 1.2]]), 'three in a line', 21);
  test(M.surfaceOf([20, 80, 150, 200, 265, 320].map((d) => [1.1 * Math.cos((d * Math.PI) / 180), 0.9 * Math.sin((d * Math.PI) / 180)])), 'six on a conic', 21);
  { const six = [20, 80, 150, 200, 265, 320].map((d) => [1.15 * Math.cos((d * Math.PI) / 180), 0.95 * Math.sin((d * Math.PI) / 180)]), Z = M.surfaceOf(six, M.stand(six, six.slice(0, 5), 0.12, 0.9)); test(Z, 'six on a conic, upright', 21);
    const g = M.gradG(Z.G, 0, 0, 0.12), s = Math.max(...Z.G.map(Math.abs)); ok(Math.hypot(...g) < 1e-6 * s, `the node sits at the chosen point (${(Math.hypot(...g) / s).toExponential(1)})`);
    const e = 1e-3, H = (u) => (M.evalG(Z.G, u.map((x, i) => x * e + [0, 0, 0.12][i])) + M.evalG(Z.G, u.map((x, i) => -x * e + [0, 0, 0.12][i]))) / (2 * e * e), a = H([1, 0, 0]); near(H([0, 1, 0]) / a, 1, 1e-3); near(H([0, 0, 1]) / a, -1, 1e-3); }
  // the sculpture is closed: its net area vector vanishes
  { const Z = M.sculpture(S.G, [0, 0, 0], 1.4, 30, 0.03); let f = [0, 0, 0], tot = 0; for (const A of [Z.A, Z.B, Z.E]) for (let i = 0; i < A.length; i += 9) { const u = [A[i + 3] - A[i], A[i + 4] - A[i + 1], A[i + 5] - A[i + 2]], v = [A[i + 6] - A[i], A[i + 7] - A[i + 1], A[i + 8] - A[i + 2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; f = f.map((x, k) => x + n[k] / 2); tot += norm(n) / 2; } ok(norm(f) < 1e-3 * tot, `the wall closes up (${(norm(f) / tot).toExponential(1)} of its area)`); }
};
