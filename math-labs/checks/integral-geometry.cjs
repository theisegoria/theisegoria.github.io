// Checks for the integral geometry models (topics/integral-geometry.js): Buffon counts for wires of any shape and the way
// thrown pieces rest on each other, Cauchy's mean shadow, and Crofton counts against exact lengths, areas and volumes.
module.exports = (M, { ok, near }) => {
  // every wire has length 1
  M.SHAPES.forEach((P) => near(M.polyLen(P), 1, 1e-12));
  // exact mean over positions and angles is 2l/pi for every shape: a midpoint rule over one board and all directions
  for (const shape of [0, 1, 2, 3]) for (const l of [0.6, 1, 2.2]) {
    let s = 0; const N = 211; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) s += M.crossings(shape, l, (i + 0.5) / N, 0, 2 * Math.PI * (j + 0.31) / N).length;
    near(s / (N * N), M.buffonMean(l), 0.008);
  }
  // Laplace: a short needle crosses with probability 2l/pi and never more than once
  { const R = M.buffonRun(0, 0.8, 100); ok(R.hist.length === 2, 'a short needle meets at most one seam'); ok(Math.abs(R.mean - M.buffonMean(0.8)) < 4 * R.sd / Math.sqrt(R.n), 'simulation within four standard errors'); }
  // a ring as wide as a board meets the seams exactly twice, wherever it falls
  for (const x of [0.01, 0.3, 0.77, 0.999]) near(M.crossings(3, Math.PI, x, 0, 1).length, 2, 1e-12);
  // the four wires see the same throws and settle on the same mean, with different spreads
  { const R = [0, 1, 2, 3].map((k) => M.buffonRun(k, 2.2, 100)); R.forEach((r) => ok(Math.abs(r.mean - M.buffonMean(2.2)) < 4.5 * r.sd / Math.sqrt(r.n), 'mean is 2l/pi')); const a = M.buffonRun(3, 3.14, 100), b = M.buffonRun(0, 3.14, 100); ok(a.sd < 0.1 && b.sd > 0.7, `a ring one board wide hardly scatters: ${a.sd} against ${b.sd}`); }
  // pieces of a handful rest on each other without cutting: at every crossing the axes are two radii apart
  for (const shape of [0, 1, 2, 3]) for (const l of [0.8, 2.6]) {
    const r = 0.018, items = M.pile(shape, l, 3, r); let worst = Infinity, held = 0;
    items.forEach((it) => { const slack = it.sup.map(([u, v, h]) => it.pl.a + it.pl.b * u + it.pl.c * v - h); worst = Math.min(worst, ...slack); held += slack.filter((x) => Math.abs(x) < 1e-9).length >= (shape === 0 ? 2 : 3) ? 1 : 0; });
    ok(worst > -1e-9, `pieces never cut (${shape}, ${l}): ${worst}`); ok(held === items.length, 'every piece is held up at enough points');
  }

  // Cauchy: the average shadow of a convex solid is a quarter of its surface
  for (const k of [0, 1, 2, 3]) near(M.sphereMean((n) => M.shadowArea(k, n), 90), M.SOLIDS[k].S / 4, 2e-3);
  // face-on, a cube's shadow is a square; corner-on, it is a regular hexagon of area sqrt(3) a^2, its largest
  { const a2 = 1.35 ** 2, d = 1 / Math.sqrt(3); near(M.shadowArea(0, [0, 0, 1]), a2, 1e-12); near(M.shadowArea(0, [d, d, d]), Math.sqrt(3) * a2, 1e-12); }
  // the area formula agrees with the hull of the projected corners
  for (let i = 1; i < 30; i++) { const n = M.bodyDir(M.orientation(i)), [e, g] = M.frameOf(n), dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; for (const k of [0, 1, 2]) near(M.shadowArea(k, n), M.area2(M.hull(M.SOLIDS[k].v.map((v) => [dt(v, e), dt(v, g)]))), 1e-10); }
  // the L-shaped block falls short of S/4, but counting each ray once per entry restores it
  { const S = M.SOLIDS[4].S; ok(M.trueMean(4) < 0.97 * S / 4, 'a dent makes the mean shadow smaller'); near(M.sphereMean((n) => M.shadowMult(4, n), 90), S / 4, 2e-3); }
  // random orientations cover the sphere evenly: E n = 0 and E z^2 = 1/3
  { let z = 0, z2 = 0; const N = 6000; for (let i = 1; i <= N; i++) { const n = M.bodyDir(M.orientation(i)); z += n[2]; z2 += n[2] ** 2; } near(z / N, 0, 0.03); near(z2 / N, 1 / 3, 0.015); }
  // the map of directions preserves area: equal rings of the disc are equal bands of the sphere
  for (const p of [[0.3, 0.2], [-0.6, 0.5], [0, 0.99]]) { const n = M.unlambert(...p), q = M.lambert(n); near(Math.hypot(...n), 1, 1e-12); near(q[0], p[0], 1e-12); near(q[1], p[1], 1e-12); near(1 - n[2], p[0] ** 2 + p[1] ** 2, 1e-12); }

  // every solid can turn freely between the board (1.72 below its center) and the lamp (1.70 above)
  M.SOLIDS.forEach((s) => ok(Math.max(...s.v.map((v) => Math.hypot(...v))) < 1.6, "clear of board and lamp"));
  // Crofton in the plane: a circle of radius 1 is met 2 * (2/4) = 1 times on average by lines through the disc of radius 2
  { const N = 400, C = Array.from({ length: 720 }, (_, i) => [Math.cos(i * Math.PI / 360), Math.sin(i * Math.PI / 360)]); let s = 0; for (let i = 0; i < N; i++) for (let j = 0; j < 12; j++) { const th = Math.PI * (j + 0.5) / 12; s += M.cross2(C, [Math.cos(th), Math.sin(th), M.RD * (2 * (i + 0.5) / N - 1)]).length; } near(M.lengthOf(s / (12 * N)), 2 * Math.PI, 0.05); }
  // and for a tangled curve, by a rule over all lines rather than by chance
  { const P = M.closedCurve([[1.2, 0.2], [-0.4, 1.4], [0.3, -1.3], [-1.3, 0.1], [0.9, 1.0]]), N = 500, K = 90; let s = 0; for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) { const th = Math.PI * (j + 0.5) / K; s += M.cross2(P, [Math.cos(th), Math.sin(th), M.RD * (2 * (i + 0.5) / N - 1)]).length; } near(M.lengthOf(s / (K * N)), M.closedLen(P), 0.01 * M.closedLen(P)); }
  // meshes carry the exact area of the ball, the ring and the knotted tube to half a percent
  [0, 1, 2].forEach((b) => { const m = M.bodyMesh(b, 0.8); near(m.A / M.BODIES[b].S(0.8), 1, 0.006); });
  // every line enters as often as it leaves, and the counts give surface and volume within their sampling error
  [0, 1, 2].forEach((b) => { const m = M.bodyMesh(b, 0.8), r = M.rng(11 + b), N = 6000; let s = 0, s2 = 0, c = 0, c2 = 0, odd = 0;
    for (let i = 0; i < N; i++) { const t = M.pierce(m, M.line3(r)), n = t.length; if (n % 2) odd++; let d = 0; for (let j = 0; j + 1 < n; j += 2) d += t[j + 1] - t[j]; s += n; s2 += n * n; c += d; c2 += d * d; }
    ok(odd === 0, 'as many entries as exits'); const se = Math.sqrt((s2 / N - (s / N) ** 2) / N), sc = Math.sqrt((c2 / N - (c / N) ** 2) / N);
    ok(Math.abs(M.surfaceOf(s / N) - M.BODIES[b].S(0.8)) < 4 * M.surfaceOf(se) + 0.006 * M.BODIES[b].S(0.8), `surface by counting, body ${b}`);
    ok(Math.abs(M.volumeOf(c / N) - M.BODIES[b].V(0.8)) < 4 * M.volumeOf(sc) + 0.012 * M.BODIES[b].V(0.8), `volume by chords, body ${b}`); });
  // the knotted tube is thick but never touches itself, and stays inside the ball
  { let far = 0, close = Infinity; const N = 240, P = Array.from({ length: N }, (_, i) => M.trefoil(i / N)); P.forEach((p, i) => { far = Math.max(far, Math.hypot(...p)); P.forEach((q, j) => { const g = Math.min(Math.abs(i - j), N - Math.abs(i - j)); if (g > 30) close = Math.min(close, Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])); }); }); ok(close > 0.72 && far + 0.36 < M.RB, `tube clear of itself: ${close.toFixed(3)}, reach ${(far + 0.36).toFixed(3)}`); }
};
