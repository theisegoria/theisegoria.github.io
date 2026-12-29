// Complex numbers. (1) Products by algebra agree with lengths and angles; division undoes multiplication; the similar triangles.
// (2) exp(z) against its power series; the polygon (1 + it/n)^n against its closed length and angle, and its limit; the numbers
// quoted on the page. (3) Every root solves the equation, the roots sum to 0, their distances from one root multiply to n for
// a = 1, and |z^n - a| has no low point other than the roots.
module.exports = (M, { ok, near }) => {
  const PI = Math.PI, Z = [[1.2, 0.7], [-1.4, 0.3], [0.2, -1.9], [-0.8, -0.6]];
  for (const z of Z) for (const w of Z) {
    const q = M.mul(z, w), p = M.polar(M.abs(z) * M.abs(w), M.arg(z) + M.arg(w)); near(q[0], p[0], 1e-12); near(q[1], p[1], 1e-12);
    const b = M.div(q, w); near(b[0], z[0], 1e-12); near(b[1], z[1], 1e-12);
    near(Math.hypot(q[0] - w[0], q[1] - w[1]), M.abs(w) * Math.hypot(z[0] - 1, z[1]), 1e-12); // third sides of the two triangles
  }
  near(M.mul([1.2, 0.9], [0.8, -0.6])[0], 1.5, 1e-12); near(M.mul([1.2, 0.9], [0.8, -0.6])[1], 0, 1e-12); near(M.mul([0, 1], [0, 1])[0], -1, 1e-15);
  for (const z of [[0, 1], [-0.3, 2.5], [0.4, -4]]) { let s = [1, 0], t = [1, 0]; for (let k = 1; k < 60; k++) { t = M.mul(t, [z[0] / k, z[1] / k]); s = [s[0] + t[0], s[1] + t[1]]; } const e = M.cexp(z); near(s[0], e[0], 1e-10); near(s[1], e[1], 1e-10); }
  const end4 = M.steps([0, PI / 3], 4).at(-1), end40 = M.steps([0, PI / 3], 40).at(-1);
  near(M.abs(end4), 1.1418, 5e-5); near((M.arg(end4) * 180) / PI, 58.68, 5e-3); near(M.abs(end40), 1.0138, 5e-5); near((M.arg(end40) * 180) / PI, 59.99, 5e-3);
  { const x = [-0.2, 1.7], e = M.cexp(x), d = (n) => { const p = M.steps(x, n).at(-1); return Math.hypot(p[0] - e[0], p[1] - e[1]); }; ok(d(4000) < 1e-3, 'compounding tends to exp'); near(d(1000) / d(2000), 2, 5e-3); }
  { const h = 1e-6, a = M.cexp([0, 1.3 + h]), b = M.cexp([0, 1.3 - h]), v = [(a[0] - b[0]) / (2 * h), (a[1] - b[1]) / (2 * h)], i = M.mul([0, 1], M.cexp([0, 1.3])); near(v[0], i[0], 1e-8); near(v[1], i[1], 1e-8); }
  for (let n = 2; n <= 8; n++) for (const a of [[1, 0], [0.3, -1.2], [-1.7, 0.4]]) {
    const R = M.roots(a, n); let s = [0, 0]; for (const z of R) { near(M.miss(z, a, n), 0, 1e-10); s = [s[0] + z[0], s[1] + z[1]]; } near(M.abs(s), 0, 1e-12);
    // descent from scattered points always ends at a root
    for (let j = 0; j < 5; j++) { let z = M.polar(0.35 + 0.22 * j, 1 + 2.4 * j), st = 0.1; for (let k = 0; k < 4000 && st > 1e-9; k++) { let best = M.miss(z, a, n), b = null; for (let q = 0; q < 16; q++) { const p = [z[0] + st * Math.cos((PI * q) / 8), z[1] + st * Math.sin((PI * q) / 8)], m = M.miss(p, a, n); if (m < best) { best = m; b = p; } } if (b) z = b; else st /= 2; } ok(M.miss(z, a, n) < 1e-6, `descent reaches a root, n = ${n}`); }
  }
  for (let n = 2; n <= 8; n++) { const R = M.roots([1, 0], n); near(R.slice(1).reduce((p, z) => p * Math.hypot(z[0] - 1, z[1]), 1), n, 1e-10); }
  { const R = M.roots([0, 8], 3); near(R[0][0], Math.sqrt(3), 1e-12); near(R[0][1], 1, 1e-12); near(R[2][1], -2, 1e-12); }
};
