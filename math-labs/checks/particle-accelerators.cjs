// Particle accelerators. (1) A proton turns 15.25 million times a second per tesla; the half circles match p = qBr; with an
// even field the phase slips until the push fails, with a field that grows with radius it does not; energy at the edge follows
// the closed forms; voltage does not change the energy reached. (2) Every transfer matrix has determinant one; the thick lens
// tends to the thin one, whose cell is stable exactly when f > d / 2; the matched beam repeats after a cell; the ellipse
// invariant of a particle is conserved; an unstable cell grows. (3) Magnetic rigidity, the energy loss of LEP and LHC, critical
// photon energy and opening angle match published values; the loss goes as E^4 / rho and falls by 10^13 from electron to proton;
// the bucket shrinks as the bunch climbs the slope; particles inside stay, particles outside leave.
module.exports = (M, { ok, near }) => {
  const PI = Math.PI, TAU = 2 * PI;
  // ---- 1
  near(M.f0(1) / 1e6, 15.245, 0.003);
  for (const B of [1, 1.8]) for (const s of [false, true]) { const R = M.cyclotron(B, 80, 0, s); for (const q of R.steps.filter((_, i) => i % 7 === 0)) { const Bl = s ? B * (1 + q.K / M.MP) : B; near((299.792458 * Bl * q.r) / M.mom(q.K), 1, 1e-9); } }
  { const a = M.cyclotron(1.5, 50, 0, false), b = M.cyclotron(1.5, 50, 0, true), c = M.cyclotron(1.5, 100, 0, true); ok(a.end === 'phase' && a.K < 8, `even field: the push fails at ${a.K.toFixed(1)} MeV`); ok(b.end === 'out' && c.end === 'out', 'shaped field: the beam reaches the edge'); near(b.K / c.K, 1, 0.03); near(b.n / c.n, 2, 0.1); near(b.K / M.edgeEnergy(1.5, b.r, true), 1, 1e-9);
    // phase slip against the integral of the relativistic mass: d(sin phi) = -pi (K / Mc^2) dK / V for zero offset
    const last = a.steps[a.steps.length - 1]; near(Math.sin(last.ph) / ((PI * last.K ** 2) / (2 * M.MP * 0.05)), 1, 0.05); }
  near(M.edgeEnergy(1.5, 0.5), 26.6, 0.1); near(M.edgeEnergy(0.1, 0.5) / ((0.1 * 0.5 * 299.792458) ** 2 / (2 * M.MP)), 1, 1e-3);
  // ---- 2
  const det = (m) => m[0] * m[3] - m[1] * m[2];
  for (const [G, d, p] of [[8, 1.5, 1], [15, 2.5, 1], [3, 1, 0.5]]) { const L = M.lattice(G, d, p); near(det(L.X), 1, 1e-9); near(det(L.Y), 1, 1e-9); near(L.x.c, L.y.c, 1e-9); }
  { const mt = (f, d) => M.mul([1, 0, -1 / (2 * f), 1], M.mul(M.drift(d), M.mul([1, 0, 1 / f, 1], M.mul(M.drift(d), [1, 0, -1 / (2 * f), 1])))); for (const f of [0.6, 1, 3]) { const m = mt(f, 1.4); near((m[0] + m[3]) / 2, 1 - 1.4 ** 2 / (2 * f * f), 1e-12); } const q = M.quad(5, 1e-4); near(q[2], -5e-4, 1e-9); near(q[1], 1e-4, 1e-9); }
  { let lo = 0, hi = 40; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (M.lattice(m, 3, 1).x.ok) lo = m; else hi = m; } const f = M.lattice(lo, 3, 1).thin; ok(f > 1.2 && f < 1.55, `stability ends near f = d / 2 = 1.5 m (thick lenses: ${f.toFixed(2)} m)`); }
  { const B = M.beam(8, 1.5, 1), at = (s) => B.pts.reduce((a, q) => (Math.abs(q.s - s) < Math.abs(a.s - s) ? q : a)); ok(B.stable, 'the default line is stable'); near(at(3).sx / B.pts[0].sx, 1, 1e-6); near(at(9).sy / B.pts[0].sy, 1, 1e-6); near(at(1.5).sy / B.pts[0].sx, 1, 1e-6);
    let x = 0.01, xp = 0; const inv = (u, v) => u * u / B.bx + v * v * B.bx, J = inv(x, xp); for (let i = 0; i < 200; i++) [x, xp] = [B.X[0] * x + B.X[1] * xp, B.X[2] * x + B.X[3] * xp]; near(inv(x, xp) / J, 1, 1e-9);
    const U = M.beam(18, 2.5, 1); ok(!U.stable && U.pts[U.pts.length - 1].sx > 20 * U.pts[0].sx, 'too strong a lens throws the beam out'); ok(M.beam(0, 1.5, 1).pts.at(-1).sx > M.beam(0, 1.5, 1).pts[0].sx, 'with no magnets it spreads'); }
  // ---- 3
  { const lep = M.ring(104.5, 3026, true), lhc = M.ring(6800, 2804, false); near(lep.U / 1e9, 3.49, 0.06); near(lhc.B, 8.09, 0.02); near(M.ring(7000, 2804, false).U / 1e3, 6.7, 0.1); near(M.ring(8, 39.3, true).U / 1e6, 9.2, 0.1); near(M.ring(8, 39.3, true).Ec / 1e3, 28.9, 0.2); near(M.ring(3, 10, true).U / (88.46e3 * 81 / 10), 1, 1e-3); }
  near(M.ring(20, 100, true).U / M.ring(10, 100, true).U, 16, 0.01); near(M.ring(10, 200, true).U / M.ring(10, 100, true).U, 0.5, 1e-12); near(Math.log10(M.ring(1000, 1000, true).U / M.ring(1000, 1000, false).U), 13.05, 0.02); near(M.ring(M.maxE(2, 25, M.MP), 25, false).B, 2, 1e-9); near(M.ring(5, M.lossRadius(5, 0.001), true).frac, 0.001, 1e-9);
  near(M.area(0), 16, 0.01); { const g = PI / 6; near(M.area(g) / 16, (1 - Math.sin(g)) / (1 + Math.sin(g)), 0.03); }
  for (const ps of [0, 0.4, 0.9]) { const b = M.bucket(ps); near(M.ham(b.pl, 0, ps), M.ham(b.pu, 0, ps), 0.02); let p = ps + 0.7 * (b.pu - ps), w = 0, mx = 0; for (let i = 0; i < 4000; i++) { [p, w] = M.stepRF(p, w, ps); mx = Math.max(mx, Math.abs(p)); } ok(mx < 4, 'inside the bucket it stays'); let q = b.pu + 0.25, v = 0; for (let i = 0; i < 4000 && Math.abs(q) < 50; i++) [q, v] = M.stepRF(q, v, ps); ok(q > b.pu - 0.1, 'outside it slips away to the next wave'); }
  { let p = 0.02, w = 0, n = 0, last = p; for (let i = 0; i < 400; i++) { [p, w] = M.stepRF(p, w, 0); if (last < 0 && p >= 0) n++; last = p; } near(n, 400 * M.QS, 1.01); }
};
