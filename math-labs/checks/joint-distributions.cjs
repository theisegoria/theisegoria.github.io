// Random variables together. (1) Every surface has volume 1; its cuts have the area drawn on the wall; the conditional density has
// area 1 and the quoted mean and spread; correlations. (2) The clouds have exactly the stated correlation, the U shape and the ring
// have zero; stretching y scales the covariance only. (3) Leveling keeps the wood; the variance splits; the numbers on the page.
module.exports = (M, { ok, near }) => {
  const sum = (a) => a.reduce((s, x) => s + x, 0), mean = (a) => sum(a) / a.length;
  const quad = (f, a, b, n = 1200) => { const h = (b - a) / n; let s = 0; for (let i = 0; i < n; i++) s += f(a + (i + 0.5) * h); return s * h; };
  for (const [k, rs] of [[0, [-0.8, 0, 0.6]], [1, [0]], [2, [0]]]) for (const r of rs) {
    const S = M.SHAPES[k], lo = k === 1 ? 0 : -4, hi = k === 1 ? 6 : 10;
    near(quad(S.fX, lo, hi), 1, 1e-4); near(quad(S.fY, lo, hi), 1, 1e-4);
    for (const x of [1.3, 3, 3.8, 5]) {
      const top = k === 1 ? x : hi, a = quad((y) => S.f(x, y, r), lo, top); near(a, S.fX(x), 1e-4);
      near(quad((y) => S.cond(y, x, r), lo, top), 1, 1e-4); near(quad((y) => y * S.cond(y, x, r), lo, top), S.m(x, r), 1e-3); near(Math.sqrt(quad((y) => (y - S.m(x, r)) ** 2 * S.cond(y, x, r), lo, top)), S.s(x, r), 1e-3);
      for (const y of [0.7, 2.2, 3.1]) near(S.cond(y, x, r), S.f(x, y, r) / S.fX(x), 1e-9);
    }
    for (const y of [1.1, 2.9, 4.4]) near(quad((x) => S.f(x, y, r), k === 1 ? y : lo, hi), S.fY(y), 1e-4); // the other marginal
    const mx = quad((x) => x * S.fX(x), lo, hi), my = quad((y) => y * S.fY(y), lo, hi), vx = quad((x) => (x - mx) ** 2 * S.fX(x), lo, hi), vy = quad((y) => (y - my) ** 2 * S.fY(y), lo, hi);
    near(Math.sqrt(vy), S.sY, 1e-3); near(quad((x) => (x - mx) * (S.m(x, r) - my) * S.fX(x), lo, hi) / Math.sqrt(vx * vy), S.corr(r), 1e-3);
  }
  for (const x of [1, 3, 5]) for (const y of [2, 4]) near(M.SHAPES[0].f(x, y, 0), M.SHAPES[0].fX(x) * M.SHAPES[0].fY(y), 1e-12);
  { const S = M.SHAPES[1]; near(S.f(4, 1), 1 / 18, 1e-12); near(S.fX(4), 4 / 18, 1e-12); near(S.cond(1, 4), 1 / 4, 1e-12); near(quad(S.fY, 0, 1), 11 / 36, 1e-9); }
  { let c = 0, n = 0; for (let i = 0; i < 400; i++) for (let j = 0; j < 400; j++) { n++; if (Math.min(i, j) < 400 / 6) c++; } near(c / n, 11 / 36, 5e-3); } // counting pairs
  ok(M.XS.length === 24, '24 points'); near(mean(M.XS), 0, 1e-12); near(mean(M.EPS), 0, 1e-12); near(mean(M.XS.map((x, i) => x * M.EPS[i])), 0, 1e-12);
  for (const r of [-1, -0.45, 0, 0.7, 1]) for (const c of [0.5, 1, 1.5]) { const s = M.stats(M.cloud(0, r).map(([x, y]) => [x, c * y])); near(s.rho, r, 1e-9); near(s.cov, c * r, 1e-9); near(s.pos + s.neg, s.cov, 1e-12); }
  for (const k of [1, 2]) { const P = M.cloud(k, 0), s = M.stats(P); near(s.rho, 0, 1e-9); ok(s.pos > 0.1, 'there is something to cancel'); ok(P.every(([x, y]) => Math.abs(x) < 3 && Math.abs(1.5 * y) < 3.7), `inside the frame ${Math.max(...P.map((p) => p[1]))}`); }
  { const s = M.stats([[1, 2], [2, 1], [3, 5], [4, 4]]); near(s.mx, 2.5, 1e-12); near(s.my, 3, 1e-12); near(s.cov, 1.25, 1e-12); near(s.vx, 1.25, 1e-12); near(s.vy, 2.5, 1e-12); near(s.rho, Math.SQRT1_2, 1e-12); }
  for (let y = 0; y < 3; y++) for (let g = 0; g < 3; g++) {
    const R = M.dice(y, g), all = []; for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) all.push(M.YS[y](i, j)); const E = mean(all), V = mean(all.map((x) => (x - E) ** 2));
    near(R.E, E, 1e-12); near(R.total, V, 1e-9); near(sum(R.p), 1, 1e-12);
    for (const t of [0, 0.4, 1, 1.7, 2]) { const h = []; for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) h.push(M.height(R, y, g, i, j, t)); near(mean(h), E, 1e-9); const v = mean(h.map((x) => (x - E) ** 2)); near(v, t <= 1 ? R.within * (1 - t) ** 2 + R.between : R.between * (2 - t) ** 2, 1e-9); }
  }
  { const R = M.dice(0, 0); near(R.E, 7, 1e-12); near(R.m[4], 8.5, 1e-12); near(R.within, 35 / 12, 1e-12); near(R.between, 35 / 12, 1e-12); }
  { const R = M.dice(1, 0); [3.5, 3.667, 4, 4.5, 5.167, 6].forEach((x, i) => near(R.m[i], x, 5e-4)); near(R.E, 161 / 36, 1e-12); }
  { const R = M.dice(1, 2); ok(R.Q[0].length === 11 && R.Q[5].length === 1, 'groups of 11 and 1'); ok(Math.abs(mean(R.m) - R.E) > 0.1, 'the plain average of the group means is wrong'); }
};
