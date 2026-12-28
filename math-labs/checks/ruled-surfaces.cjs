// Ruled surfaces. (1) Points of both sets of strings satisfy the quadric x^2 + y^2 = a^2 (1 + z^2/c^2); the ends lie on the unit
// circles; the string length and the volume between the rings (against a numerical integral) match the closed forms; the Gaussian
// curvature from the fundamental forms matches the closed form. (2) Unrolling the cylinder, the cone and the tangent surface of a
// helix changes neither the metric nor any length, K stays 0, the flat state agrees with the plane pattern, and the tangent plane
// is constant along each line. (3) On the saddle the turn of the tangent plane obeys tan(phi) = s/p and K = -p^2/(p^2 + s^2)^2.
module.exports = (M, { ok, near }) => {
  const PI = Math.PI, rad = (d) => (d * PI) / 180, norm = (a) => Math.hypot(...a), sub = (a, b) => a.map((x, i) => x - b[i]), dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
  // 1
  for (const [H, d] of [[2, 100], [0.8, 30], [3, 160]]) {
    const t = rad(d), a = M.waist(t), c = M.cOf(H, t);
    for (const fam of [1, -1]) for (const u of [0.3, 2.1, 5]) {
      const [p, q] = M.string(H, t, u, fam); near(Math.hypot(p[0], p[1]), 1, 1e-12); near(Math.hypot(q[0], q[1]), 1, 1e-12); near(norm(sub(q, p)), M.stringLen(H, t), 1e-12);
      for (const k of [0.1, 0.35, 0.5, 0.8]) { const w = p.map((x, i) => x + (q[i] - x) * k); near((w[0] ** 2 + w[1] ** 2) / (a * a) - w[2] ** 2 / (c * c), 1, 1e-10); near(Math.hypot(w[0], w[1]), M.slopeR(H, t, w[2]), 1e-12); }
    }
    let V = 0; const n = 2000; for (let i = 0; i < n; i++) V += PI * M.slopeR(H, t, -H / 2 + (H * (i + 0.5)) / n) ** 2 * (H / n); near(V, M.volume(H, t), 1e-5);
    const F = (z, u) => [M.slopeR(H, t, z) * Math.cos(u), M.slopeR(H, t, z) * Math.sin(u), z];
    for (const z of [0, 0.21, -0.37]) { near(M.curvatures(F, z, 0.7).K / M.hypK(H, t, z), 1, 1e-4); } near(M.hypK(H, t, 0), -1 / (c * c), 1e-12);
  }
  near(M.waist(rad(100)), 0.6428, 5e-5); near(M.cOf(2, rad(100)), 0.8391, 5e-5); near(M.stringLen(2, rad(100)), 2.5194, 5e-5); near(M.volume(2, rad(100)), 3.8251, 5e-5); near(M.waist(PI), 0, 1e-12);
  // 2
  for (const k of [0, 1, 2]) {
    const flat = M.curvatures((a, b) => M.sheet(k, 1, a, b), 0.3, 0.6), L0 = M.pathLen((a, b) => M.sheet(k, 1, a, b), [0.1, 0.2], [0.8, 0.9], 3000);
    for (const s of [0, 0.25, 0.7]) {
      const F = (a, b) => M.sheet(k, s, a, b), c = M.curvatures(F, 0.3, 0.6);
      near(c.E / flat.E, 1, 1e-4); near(c.G / flat.G, 1, 1e-6); near(c.F, flat.F, 1e-3); ok(Math.abs(c.K) < 1e-5, `sheet ${k}: K = 0 at s = ${s}`); near(2 * Math.abs(c.H), M.bend(k, s, 0.6), 1e-3);
      near(M.pathLen(F, [0.1, 0.2], [0.8, 0.9], 3000), L0, 1e-5);
      ok(norm(sub(M.normalAt(F, 0.4, 0.15), M.normalAt(F, 0.4, 0.95))) < 1e-5, `sheet ${k}: one tangent plane along a line`);
    }
    for (const [a, b] of [[0.1, 0.3], [0.7, 0.9]]) { const p = M.sheet(k, 1, a, b), q = M.sheet(k, 1, 0.5, 0.5), P = M.pattern(k, a, b), Q = M.pattern(k, 0.5, 0.5); near(norm(sub(p, q)), Math.hypot(P[0] - Q[0], P[1] - Q[1]), 1e-9); }
  }
  { const r = Math.cos(M.HEL.psi0) ** 2 / 1.25, h = r / 2; near(r, 0.64, 1e-9); near(r / (r * r + h * h), 1.25, 1e-9); near((M.HEL.len * 1.25 * 180) / PI, 321.99, 5e-3); near(M.HEL.len, 4.496, 5e-4); }
  { const top = M.sheet(1, 0, 0, 1), end = M.sheet(1, 0, 1, 1); ok(norm(sub(top, end)) < 1e-9, 'the rolled cone closes up'); near(Math.hypot(top[0], top[1]) / M.CONE.l1, 0.6, 1e-12); }
  // 3
  for (const [h, x0, y] of [[0.8, 0.3, 0.5], [1.2, -0.9, 0.95], [0.25, 1, -0.6]]) {
    const F = (a, b) => M.saddle(h, a, b), c = M.curvatures(F, x0, y), p = M.pOf(h, x0), s = M.sOf(h, x0, y);
    near(c.K, M.sadK(h, x0, y), 1e-5); near(M.sadK(h, x0, y), -(p * p) / (p * p + s * s) ** 2, 1e-12);
    near(Math.acos(dot(M.sadN(h, x0, 0), M.sadN(h, x0, y))), Math.abs(M.turnAt(h, x0, y)), 1e-9); ok(norm(sub(c.n, M.sadN(h, x0, y))) < 1e-6, 'normal of the saddle');
  }
  near(M.pOf(0.8, 0.3), 1.322, 1e-9); near((M.turnAt(0.8, 0.3, 0.5) * 180) / PI, 21.25, 5e-3); near(M.sadK(0.8, 0.3, 0.5), -0.4317, 5e-5); near(M.sadK(1, 1, 1), -1 / 9, 1e-12);
};
