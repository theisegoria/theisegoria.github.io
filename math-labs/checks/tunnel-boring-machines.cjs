// Tunnel machines: muck balance and its time constant; Rankine and hydrostatic stresses, the two limits; settlement trough holds the lost
// volume and is a cumulative curve along the drive; ring geometry: faces meet, lengths and frames are kept, the curve has the closed-form
// radius, opposite keys give a straight tunnel; the ring's joints close the circle; the working cycle never lets go of the ground.
module.exports = (M, { ok, near }) => {
  const PI = Math.PI, D = PI / 180, { MC } = M;
  near(MC.A, 39.592, 1e-3); near(M.perTurn, 0.8 * (PI / 4) * (0.64 - 0.0484) * 0.63, 1e-12); near(M.qIn(50), 2.3755, 1e-3);
  for (const [v, N] of [[50, 7.3], [30, 4], [80, 12]]) { const P = M.settle(v, N); near(M.qOut(N, P), M.qIn(v), 1e-9); ok(M.settle(v, N + 0.5) < P && M.settle(v + 5, N) > P, 'faster screw lowers, faster push raises the pressure'); near(M.pressureAt(100, v, N, 60), P, 1e-3); let p = 100; for (let i = 0; i < 20000; i++) p += ((M.qIn(v) - M.qOut(N, p)) / MC.comp) * 1e-4; near(p, M.pressureAt(100, v, N, 2), 0.5); }
  near(M.settle(50, 7.3), 302.7, 0.1); ok(M.settle(30, 15) === 0, 'an empty chamber gives no support'); near(M.thrust(303, 15, 2, 30) / 1000, 22.0, 0.1);
  { const g = M.ground(22.1, 2, 30); near(g.Ka, 1 / 3, 1e-12); near(g.u, 197.2, 0.1); near(g.sv, 442, 1e-9); near(g.sh, 81.6, 0.1); near(M.ground(10, 10, 30).u, 0, 1e-12); near(M.ground(5, 9, 30).se, 100, 1e-12); }
  for (const [C, hw, phi] of [[15, 2, 30], [20, 0, 35], [12, 30, 28]]) { const B = M.band(C, hw, phi), R = MC.Db / 2, a = M.ground(C + 2 * R, hw, phi); near(B.lo + MC.gm * R, 1.5 * a.sh + 1.05 * a.u, 1e-9); near((B.hi - MC.gm * R) * 1.1, 20 * C, 1e-9); }
  near(M.band(15, 2, 30).lo, 279.7, 0.1); near(M.band(15, 2, 30).hi, 322.4, 0.1); ok(M.band(15, 20, 30).lo < 0.7 * M.band(15, 2, 30).lo, 'dry ground needs much less support'); ok(M.band(6, 0, 22).lo > M.band(6, 0, 22).hi, 'thin cover in weak wet ground leaves no safe pressure');
  near(M.Phi(0), 0.5, 1e-7); near(M.Phi(1), 0.8413447, 1e-6); near(M.Phi(-1.96), 0.0249979, 1e-6);
  for (const [C, vl] of [[15, 1], [25, 2]]) { const q = M.trough(C, vl); let V = 0; for (let y = -200; y < 200; y += 0.05) V += M.sink(C, vl, -400, y) * 0.05; near(V, (vl / 100) * MC.A, 1e-4); near(M.sink(C, vl, 0, 0), q.smax / 2, 1e-7); near(M.sink(C, vl, -400, q.i) / q.smax, Math.exp(-0.5), 1e-9); }
  near(M.trough(15, 1).smax * 1000, 17.0, 0.05); near(M.trough(15, 1).i, 9.275, 1e-9);
  // rings
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => a.map((x, i) => x - b[i]), len = (a) => Math.hypot(...a);
  near(M.minRadius(40), 272, 0.01); near(M.curveOf(40, 4, 4).R, 272, 0.01); near(M.curveOf(40, 3, 5).R, 272 / Math.cos(22.5 * D), 0.01); ok(M.curveOf(40, 0, 8).R > 1e6 && M.curveOf(0, 3, 3).R === Infinity, 'opposite keys, or no wedge, go straight');
  for (const [t, A, B] of [[40, 4, 4], [40, 3, 5], [60, 0, 8], [20, 14, 9]]) {
    const c = M.chain(24, t, A, B); let o = [0, 0, 0];
    c.forEach((r, i) => { near(len(sub(r.end.o, o)), MC.W, 1e-9); o = r.end.o; near(dot(r.a, r.u), 0, 1e-12); near(dot(r.a, r.r), 0, 1e-12); near(len(r.u), 1, 1e-12);
      if (i) { const p = c[i - 1], n = p.end.f, k = (q, th) => q.u.map((x, j) => x * Math.cos(th) + q.r[j] * Math.sin(th));      // every point of the front face of one ring lies in the back face of the next
        for (let a = 0; a < 6.28; a += 0.7) { const e = k(p, p.th + a), f = k(r, r.th + a), w = (q) => M.widthAt(t, q, 3.4) / 2, x = p.m.map((m, j) => m + 3.4 * e[j] + w(a) * p.a[j]), y = r.m.map((m, j) => m + 3.4 * f[j] - w(a) * r.a[j]); near(dot(sub(x, p.end.o), n), 0, 2e-4); near(dot(sub(y, p.end.o), n), 0, 2e-4); } } });
    if (A === B && t) { const p0 = [0, 0, 0], p1 = c[11].end.o, p2 = c[23].end.o, a = len(sub(p1, p0)), b = len(sub(p2, p1)), d = len(sub(p2, p0)), s = (a + b + d) / 2, area = Math.sqrt(s * (s - a) * (s - b) * (s - d)); near((a * b * d) / (4 * area) / M.minRadius(t), 1, 1e-3); }
    if (t === 60) { near(c[23].end.o[0], 0, 1e-9); ok(Math.abs(c[23].end.o[2]) < 0.35, 'alternate keys hold the line'); }
  }
  { const e = M.chain(24, 40, 3, 5)[23].end.o; near(e[0], 2.5, 0.01); ok(M.chain(24, 40, 0, 0)[23].end.o[2] > 2.5, 'keys at the top climb'); }
  near(M.SEG[8] - M.SEG[0], 2 * PI, 1e-12); ok(M.SEG.every((x, i) => !i || x > M.SEG[i - 1]), 'eight pieces in order'); near(M.widthAt(40, 0), 1.58, 1e-12); near(M.widthAt(40, PI), 1.62, 1e-12);
  // cycle
  { const c = M.cycle(50, 0); near(c.push, 32, 1e-12); near(c.all, 62, 1e-12); let last = 0; for (let t = 0; t < 62; t += 0.1) { const q = M.cycle(50, t); ok(q.s >= last - 1e-9 && q.s <= MC.W + 1e-9, 'the stroke only grows'); last = q.s; ok(q.phase === 'push' ? q.n === 0 : q.s === MC.W && q.n <= 7, 'segments go in only while the machine stands'); } }
};
