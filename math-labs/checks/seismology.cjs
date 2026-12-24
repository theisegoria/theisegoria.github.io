// Seismology: the Rayleigh speed solves the full equation and its surface is free of traction, retrograde with the reversal at 0.193
// wavelengths; Love waves satisfy the layer conditions and the short and long limits; the Earth model gives the Earth's mass; rays obey
// Snell's law and dT/dDelta = p; travel times match the published iasp91 table for a source 33 km deep; the shadows; location.
module.exports = (M, { ok, near }) => {
  const TAU = 2 * Math.PI, D = Math.PI / 180;
  near(M.rayleighRatio(1 / 3), Math.sqrt(2 - 2 / Math.sqrt(3)), 1e-12); near(M.rayleighRatio(0), 0.9553, 1e-4);
  for (const xi of [0.1, 1 / 3, 0.45]) { const g = M.rayleighRatio(xi); near((2 - g * g) ** 2, 4 * Math.sqrt(1 - g * g * xi) * Math.sqrt(1 - g * g), 1e-9);
    const h = 1e-5, a = M.rayleigh(0, 1, xi), b = M.rayleigh(h, 1, xi); near((b.U - a.U) / h + a.W, 0, 1e-4);                    // shear traction: dU/dz + d(down)/dx = 0
    const dW = -(b.W - a.W) / h, lam = 1 / xi - 2; near(lam * (a.U + dW) + 2 * dW, 0, 1e-3); }                                     // normal traction
  near(M.rayleighFlip(), 0.1925, 1e-4); { const k = TAU / 80; ok(M.rayleigh(15, k).U > 0 && M.rayleigh(16, k).U < 0, 'loops reverse at 15.4 m'); }
  { const m = M.motion(2, 80), e = 1e-3, x = 0, ph = (() => { for (let q = 0; q < TAU; q += 1e-3) if (Math.abs(m.f(0, q, 0)[2] - 0.36) < 1e-6) return q; return 0; })(); ok((m.f(x, ph + e, 0)[0] - m.f(x, ph - e, 0)[0]) < 0, 'backward at the crest'); ok((m.f(x, ph + e, 4)[0] - m.f(x, ph - e, 4)[0]) > 0, 'forward at depth'); }
  for (const lam of [20, 40, 80, 120, 400]) { const v = M.love(lam, 15, 200, 400, M.WAVE.MR), k = v.k; ok(v.c > 200 && v.c < 400, 'between the two S speeds'); near(M.WAVE.MR * v.q * Math.cos(k * v.p * 15), v.p * Math.sin(k * v.p * 15), 1e-6); near(v.amp(15 - 1e-9), v.amp(15 + 1e-9), 1e-6); }
  ok(M.love(40, 15, 200, 400, 4.44).c < M.love(80, 15, 200, 400, 4.44).c, 'longer waves run faster'); near(M.love(80, 15, 200, 400, M.WAVE.MR).c, 290.3, 0.1); near(M.love(40, 15, 200, 400, M.WAVE.MR).c, 232.9, 0.1); near(M.love(1, 15, 200, 400, 4.44).c, 200, 0.1); near(M.love(1e5, 15, 200, 400, 4.44).c, 400, 0.01);
  // the Earth
  near(M.massOf() / 5.972e24, 1, 2e-3); near(M.prem(3480.001).vp, 13.7166, 1e-3); near(M.prem(3480, true).vp, 8.0648, 1e-3); ok(M.prem(3000).vs === 0 && M.prem(1000).vs > 3, 'liquid outer, solid inner core');
  const t = (m, s) => 60 * m + s, table = [[10, t(2, 21.3), t(1, 51.9)], [30, t(6, 5.5), t(4, 56.6)], [60, t(10, 3.2), t(8, 10.9)]];
  for (const [d, P, SP] of table) { near(M.first(d, 'P', 33), P, 3); near(M.first(d, 'S', 33) - M.first(d, 'P', 33), SP, 2); }
  for (const [d, w] of [[40, 'P'], [75, 'P'], [60, 'S'], [160, 'P']]) { const a = M.arrivals(d, w)[0], r = M.ray(a.p, w); near(r.delta / D, d, 0.02); near(r.time, a.time, 0.4);
    const r2 = M.ray(a.p * 1.0002, w, M.RE, false), r1 = M.ray(a.p * 0.9998, w, M.RE, false); near((r2.time - r1.time) / (r2.delta - r1.delta) / a.p, 1, 1e-3);
    const v = M.prem(r.deep)[w === 'P' ? 'vp' : 'vs']; near(r.deep / v / a.p, 1, 2e-3); const half = r.path[Math.floor(r.path.length / 2)]; near(half[1], r.delta / 2, 1e-9); near(r.path[r.path.length - 1][0], M.RE, 1e-9); r.path.forEach((q, i) => i && ok(q[1] >= r.path[i - 1][1] && q[2] >= r.path[i - 1][2], 'a ray only moves on')); }
  { const a = M.shadow('P'), b = M.shadow('S'); near(a[0], 98.4, 0.1); near(a[1], 145.1, 0.1); near(b[0], 102.7, 0.1); ok(M.arrivals(110).length === 0 && M.arrivals(130)[0].phase === 'PKIKP' && M.arrivals(130, 'S').length === 0, 'the shadow is empty but for the inner core'); }
  { const r = M.ray(100, 'S'); ok(r.stop && Math.abs(r.deep - M.RCMB) < 1e-6, 'a steep S ray stops at the core'); }
  { const r = M.ray(M.arrivals(60)[0].p); near(M.RE - r.deep, 1552, 3); }
  for (const w of ['P', 'S']) for (const [, path] of M.fan(w)) { ok(M.posAt(path, path[path.length - 1][2] + 1) === null, 'a bead leaves at the end'); const q = M.posAt(path, path[path.length - 1][2] / 2); ok(q[0] > 0 && q[0] <= 1, 'bead inside the Earth'); }
  // location
  M.EV.forEach((e, i) => { const S = e.st.map((s) => M.vec(s[2], s[3])), n = M.vec(e.lat, e.lon), sp = M.spTrue(i); const l = M.locate(S, S.map((s) => M.angle(s, n))); near(M.angle(M.vec(l.lat, l.lon), n), 0, 2e-3); const l2 = M.locate(S, sp.map((x) => M.distanceOf(Math.round(x / 2) * 2))); ok(M.angle(M.vec(l2.lat, l2.lon), n) * 111.2 < 25, 'two-second picks locate to 25 km'); S.forEach((s, j) => { near(M.distanceOf(sp[j]), M.angle(s, n), 0.02); M.circle(s, 40, 12).forEach((q) => near(M.angle(q, s), 40, 1e-9)); ok(Math.abs(M.trace(i, j, sp[j] - 20)) < 0.45 && [...Array(60)].some((_, k) => Math.abs(M.trace(i, j, sp[j] + k)) > 0.6), 'S stands out on the record'); }); });
  near(M.spTrue(0)[0], 411.7, 0.5); near(M.spTrue(0)[1], 455.9, 0.5); near(M.spTrue(0)[2], 396.8, 0.5);
};
