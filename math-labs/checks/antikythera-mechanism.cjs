// Antikythera mechanism: tooth counts against the period relations (254/19, 5/19, 4 x 235/(19 x 223), 1/76, 1/4, 8.88 years);
// gears drawn at the published radii, meshing without cutting into each other and clear of every other part over a year and more;
// pin and slot against its closed form and the ellipse; the eclipse rule against the published signs of the Saros dial.
module.exports = (M, { ok, near }) => {
  const R = M.R;
  near(R.ei * 19, 254, 1e-9); near(R.n * 19, 5, 1e-9); near(1 / R.o, -4, 1e-9); near(1 / R.q, 76, 1e-9);
  near(R.g, (4 * 235) / (19 * 223), 1e-12); near(R.i * 12, R.g, 1e-12); near(1 / R.et, 8.8826, 1e-4); near(1 / M.TURN, 223 / 48, 1e-12);
  ok(R.b < 0 && R.n > 0 && R.g > 0 && R.q > 0 && R.o < 0, 'Sun clockwise in front; back pointers clockwise from behind, except the Games pointer');
  // radii to the tooth tips within 1 mm of the published measurements of the surviving wheels
  for (const g of M.GL) if (M.G[g].tip) ok(Math.abs(M.tipR(g) - M.G[g].tip) < 1.05, `${g}: tip radius ${M.tipR(g).toFixed(1)} against ${M.G[g].tip} mm`);
  ok(M.GL.filter((g) => M.G[g].surv).length === 28, 'twenty-eight of the thirty surviving wheels are drawn');
  // every pair stands at the sum of its pitch radii and turns without its teeth cutting into each other
  for (const [a, b] of M.MESH) {
    let worst = -9; const rate = Math.abs(R[M.G[a].body] || 13.26);
    for (let i = 0; i < 240; i++) { const y = 0.31 + ((i / 240) * 0.4) / rate, th = M.anglesAt(y), p = M.axisAt(M.G[a].axis, th), q = M.axisAt(M.G[b].axis, th); worst = Math.max(worst, M.overlap(a, b, y)); if (i % 60 === 0) near(Math.hypot(p[0] - q[0], p[1] - q[1]), M.dist(a, b), 1e-9); }
    ok(worst < 0.02, `${a} and ${b} mesh without interference (${worst.toFixed(3)} mm)`);
  }
  { const save = M.overlap('b2', 'c1', 0.2), y = 0.2; let bad = -9; for (let i = 0; i < 60; i++) { const th = M.anglesAt(y); void th; bad = Math.max(bad, M.overlap('b2', 'c2', y + i * 1e-4)); } ok(save < 0.02 && bad > 0.2, 'the interference test does find wheels that do not mesh'); }
  { let g = 1e9, w = null; for (let y = 0; y < 9; y += 0.037) { const c = M.minClearance(y); if (c.gap < g) { g = c.gap; w = c; } } ok(g > 0.4, `nothing else touches: least gap ${g.toFixed(2)} mm between ${w.a} and ${w.b}`); }
  // pin and slot
  { let mx = 0; for (let i = 0; i < 3600; i++) mx = Math.max(mx, M.lead((i * Math.PI) / 1800)); near(mx, Math.asin(1.1 / 9.6), 1e-6); near((mx * 180) / Math.PI, 6.58, 0.01); }
  for (const A of [0, 0.7, 2, 3.14159, 5]) { const h = 1e-5; near((M.lead(A + h) - M.lead(A - h)) / (2 * h), M.leadRate(A), 1e-7); }
  near(1 + M.leadRate(0), 9.6 / 8.5, 1e-12); near(1 + M.leadRate(Math.PI), 9.6 / 10.7, 1e-12); near(M.lead(1.3, 0), 0, 1e-15);
  { let s = 0; for (let i = 0; i < 720; i++) s += M.leadRate((i * Math.PI) / 360) / 720; near(s, 0, 1e-9); }
  { let mx = 0; for (let i = 0; i < 720; i++) mx = Math.max(mx, M.eqCenter((i * Math.PI) / 360)); near((mx * 180) / Math.PI, 6.29, 0.01); }
  // the pointer of the Moon makes 254 turns in 19 years, uneven motion included
  near(-M.anglesAt(19).moon / (2 * Math.PI), 254 + M.lead(M.anglesAt(19).A) / (2 * Math.PI), 1e-9);
  // eclipses: the node rule gives back the published reconstruction exactly
  { const P = M.predicted(); ok(P.l.length === 38 && JSON.stringify(P.l) === JSON.stringify(M.LUNAR), 'signs of the Moon: 38 months of the published dial'); ok(P.s.length === 27 && JSON.stringify(P.s) === JSON.stringify(M.SOLAR), 'signs of the Sun: 27 months of the published dial'); ok(new Set([...P.l, ...P.s]).size === 51, '51 marked cells'); }
  near(223 * M.SYN, 242 * 27.212221, 0.05); near(223 * M.SYN, 6585.32, 0.01);
  // in the model sky the shadow and the Moon touch exactly in the months that carry a sign (within a degree of the limit)
  for (let n = 1; n <= 223; n++) { const p = M.moonAt(n - 0.5), d = Math.hypot(p[1], p[2]), x = Math.abs(M.nodeDist(M.argLat(n - 0.5))); if (Math.abs(x - 15.2) > 1) ok((d < M.RSH + M.RMN) === M.lunarAt(n), `month ${n}: shadow and sign agree`); }
  // the spiral is continuous and gains one pitch a turn
  for (const j of [1, 2, 3, 5]) near(M.spiralR(j * Math.PI - 1e-7, 36, 8.2), M.spiralR(j * Math.PI + 1e-7, 36, 8.2), 1e-5);
  near(M.spiralR(4 * Math.PI, 36, 8.2) - M.spiralR(2 * Math.PI, 36, 8.2), 8.2, 1e-9);
};
