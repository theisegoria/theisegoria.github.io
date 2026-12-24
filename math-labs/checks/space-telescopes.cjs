// Space telescopes. (1) The exact ray trace through the published prescription: all rays of one star arrive within a small
// fraction of a wavelength of the same path length and inside a spot smaller than the diffraction blur, the plate scale gives
// the quoted 131.4 m focal length to 2 percent, and the paraxial mirror equations give the same intermediate focus. The
// tripod's links keep their length through the whole swing and clear the mirror and the nose; the folded wings and pallets fit
// the 4.57 m fairing and nothing folds through the center section; 18 segments make 27 square meters. (2) The hexagon's
// transform matches direct integration and has a unit peak; the energy of the image matches the pupil (Parseval); the mean
// Strehl ratio of random pistons follows exp(-(4 pi sigma / lambda)^2) with a floor of 1/18; a tilted segment moves its own
// spot and no other. (3) Sealed sheets reproduce the textbook parallel-plate exchange factor and its closed-form temperature;
// the open shield conserves energy, runs at 383 K on the sunny side and below 50 K behind five sheets, and every bounce in
// the wedge turns a ray by the wedge angle.
module.exports = (M, { ok, near }) => {
  const TAU = 2 * Math.PI, DEG = Math.PI / 180;
  // ---- 1. optics
  { const rays = []; for (const g of M.SEG) for (const [a, b] of [[0.3, 0.2], [-0.35, 0.1], [0.05, -0.5]]) rays.push(M.trace(g.y + a, g.z + b));
    const L0 = rays.reduce((s, r) => s + r.len, 0) / rays.length, rmsL = Math.sqrt(rays.reduce((s, r) => s + (r.len - L0) ** 2, 0) / rays.length);
    const P = rays.map((r) => r.pts[5]), my = P.reduce((s, p) => s + p[1], 0) / P.length, mz = P.reduce((s, p) => s + p[2], 0) / P.length, spot = Math.sqrt(P.reduce((s, p) => s + (p[1] - my) ** 2 + (p[2] - mz) ** 2, 0) / P.length);
    ok(spot < 6e-5, `54 rays land in one spot (${(spot * 1e6).toFixed(1)} micrometers rms, Airy radius at 2 micrometers is 49)`);
    ok(rmsL < 6e-5, 'the rays travel the same distance'); ok(rays.every((r) => r.pts[4][2] < 0.09 && r.pts[4][2] > -0.09 && Math.abs(r.pts[4][1]) < 0.09), 'the beam fits the fourth mirror');
    ok(rays.every((r) => { const [a, b] = [r.pts[4], r.pts[5]], f = (M.TM.x0 - a[0]) / (b[0] - a[0]); return a[2] + f * (b[2] - a[2]) < -0.085; }), 'the returning beam passes below the third mirror'); }
  near(Math.abs(M.focalLength()) / 131.4, 1, 0.02);
  { const f1 = M.PM.R / 2, f2 = -M.SM.R / 2, s = f1 - M.SM.x0, sp = 1 / (1 / f2 + 1 / s); near(f1 * sp / s, 59.4, 0.3); }          // published primary-secondary focal length 59.4 m
  { const s = M.hitConic([5, 0.7, 0.4], [-1, 0, 0], M.PM).q, r2 = s[1] ** 2 + s[2] ** 2; near(r2 - 2 * M.PM.R * s[0] + (1 + M.PM.K) * s[0] ** 2, 0, 1e-10); near(s[0], M.sag(Math.sqrt(r2)), 1e-12); }
  ok(M.SEG.length === 18 && M.SEG.filter((g) => g.w === 1).length === 3, '18 segments, three on each wing'); near(18 * M.HEXA, 27.16, 0.01);
  // ---- mechanism over the whole deployment
  { const TR = M.TR; let worst = 0, clearM = 9, clearN = 9; const base = Math.hypot(TR.hub[0] - TR.P[0], TR.hub[1] - TR.P[1]);
    for (let i = 0; i <= 200; i++) { const t = M.tripod(i / 200), l1 = Math.hypot(t.knee[0] - TR.U[0], t.knee[1] - TR.U[1]), l2 = Math.hypot(t.tip[0] - t.knee[0], t.tip[1] - t.knee[1]), l3 = Math.hypot(t.hub[0] - TR.P[0], t.hub[1] - TR.P[1]); worst = Math.max(worst, Math.abs(l1 - TR.a), Math.abs(l2 - (TR.Lu - TR.a)), Math.abs(l3 - base));
      for (const [p, q] of [[TR.U, t.knee], [t.knee, t.tip]]) for (let j = 0; j <= 60; j++) { const x = p[0] + (q[0] - p[0]) * j / 60, z = p[1] + (q[1] - p[1]) * j / 60; if (Math.abs(z) < 3.3) clearM = Math.min(clearM, x - M.sag(Math.abs(z))); clearN = Math.min(clearN, Math.hypot(Math.max(0, x - 1.42), Math.max(0, Math.abs(z) - 0.3))); } }
    ok(worst < 1e-9, 'every strut keeps its length'); ok(clearM > 0.1 && clearN > 0.1, `the folding strut clears the mirror (${clearM.toFixed(2)} m) and the nose (${clearN.toFixed(2)} m)`); near(M.tripod(1).hub[0], 7.42, 1e-12); }
  { // wings: solid sections of the wing and of the center (x, y), swept through the whole fold
    let min = 9; const wing = [], cen = []; for (let k = 0; k <= 12; k++) { const y = 1.54 + (3.06 - 1.54) * k / 12; wing.push([M.sag(y), y], [M.sag(y) - 0.06, y]); } for (const y of [1.87, 2.3, 2.95]) for (const x of [-0.33, -0.44]) wing.push([x, y]);
    for (let k = 0; k <= 12; k++) cen.push([-0.09, 1.55 * k / 12], [-0.44, 1.2 * k / 12]);
    for (let i = 1; i <= 200; i++) for (const p of wing) { const q = M.wingPoint(p[0], p[1], 1, 1 - i / 200); if (i > 12) for (const c of cen) min = Math.min(min, Math.hypot(q[0] - c[0], q[1] - c[1])); }
    ok(min > 0.03, `wing clears the center section while folding (${min.toFixed(3)} m)`);
    ok(wing.every((p) => { const q = M.wingPoint(p[0], p[1], 1, 0); return Math.hypot(q[0] + 0.37, q[1]) < 2.285; }), 'folded wing fits the fairing'); }
  { const a = M.extent(0), b = M.extent(7); ok(a.width < 4.57 && a.length < 4.57, 'folded width and depth fit the fairing'); near(b.length, 21.2, 0.2); near(b.width, 14.16, 0.05); ok(b.open === 18 && M.extent(5).open === 12 && M.extent(6).open === 15, 'segments in place'); }
  // ---- 2. image
  { const s = M.F2F / Math.sqrt(3), inside = (y, z) => Math.abs(z) < M.F2F / 2 && Math.abs(z) + Math.sqrt(3) * Math.abs(y) < M.F2F, n = 700; for (const [ky, kz] of [[2.1, 0.7], [0, 5], [6, -3]]) { let c = 0, N = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const y = -s + 2 * s * (i + 0.5) / n, z = -s + 2 * s * (j + 0.5) / n; if (inside(y, z)) { N++; c += Math.cos(ky * y + kz * z); } } near(M.hexFT(ky, kz), c / N, 1.5e-3); } near(M.hexFT(0, 0), 1, 1e-12); }
  { const e = M.errors(0, 0); near(M.psf(e, 2e-6, 0, 0), 1, 1e-12); const lam = 2e-6, W = 1.7, n = 130; let sum = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) sum += M.psf(e, lam, -W + 2 * W * (i + 0.5) / n, -W + 2 * W * (j + 0.5) / n); const got = sum * (2 * W / n * M.ARC) ** 2, want = lam * lam / (18 * M.HEXA); ok(got / want > 0.93 && got / want < 1.001, `energy of the image is lambda^2 / area (${(got / want).toFixed(3)} inside the frame)`); }
  { const e = M.errors(1.3, 250), g = M.imageGrid(e, 2e-6, 2.5, 41); let w = 0; for (let j = 0; j < 41; j++) for (let i = 0; i < 41; i++) w = Math.max(w, Math.abs(g.a[j * 41 + i] - M.psf(e, 2e-6, -2.5 + 5 * i / 40, -2.5 + 5 * j / 40))); ok(w < 2e-4, `the fast image equals the direct sum (${w.toExponential(1)})`); }
  near(M.fwhm(2e-6), 0.0655, 0.004); near(M.fwhm(4e-6) / M.fwhm(2e-6), 2, 1e-6);
  { let sd = 7; const u = () => ((sd = (sd * 16807) % 2147483647) / 2147483647), g = () => Math.sqrt(-2 * Math.log(u())) * Math.cos(TAU * u()); for (const sig of [60, 160, 400]) { let m = 0; const n = 3000; for (let i = 0; i < n; i++) m += M.pistonStats(Array.from({ length: 18 }, () => ({ p: sig * 1e-9 * g() })), 2e-6).strehl; near(m / n, M.meanStrehl(sig, 2e-6), 0.01); } }
  near(M.pistonStats(M.errors(0, 100), 2e-6).wfe, 200, 1e-6);
  { const e = M.errors(0, 0); e[4] = { sy: 1.2, sz: -0.9, p: 0 }; near(M.psf(e, 2e-6, 1.2, -0.9), 1 / 324, 4e-4); near(M.psf(e, 2e-6, 0, 0), (17 / 18) ** 2, 0.01); }
  // ---- 3. shield
  { const eps = 0.05, S = M.sealed(5, eps), q = S.up; near(q / (eps * M.SB * S.T[4] ** 4), 1, 1e-12); for (let i = 0; i < 4; i++) near(M.SB * (S.T[i] ** 4 - S.T[i + 1] ** 4) / (2 / eps - 1) / q, 1, 1e-9); near(S.T[4], S.T[0] * Math.pow(1 + 4 * (2 - eps), -0.25), 1e-9); }
  for (const [n, th, e] of [[5, 3, 0.03], [3, 1, 0.05], [7, 4.5, 0.08], [2, 0, 0.03]]) { const R = M.shield(n, th, e); near((R.front + R.up + R.sides.reduce((a, b) => a + b, 0)) / R.inn, 1, 1e-9); }
  { const R = M.shield(5, 4, 0.03); ok(R.T[4] < 50, `five open sheets reach ${R.T[4].toFixed(1)} K`); ok(M.shield(5, 0.5, 0.03).T[4] > 100, 'nearly parallel sheets do not'); near(R.T[0], 383, 6); for (let i = 1; i < 5; i++) ok(R.T[i] < R.T[i - 1], 'each sheet is cooler'); }
  { const th = 2 * DEG, B = M.bounce(2, 0, 0.1, th, 0.03, true), a = []; for (let i = 0; i + 1 < B.path.length; i++) a.push(Math.atan2(Math.abs(B.path[i + 1][1] - B.path[i][1]), B.path[i + 1][0] - B.path[i][0])); ok(a.length > 3 && B.esc > 0, 'the ray leaves the gap'); near(a[0] - a[2], 2 * th, 1e-9); near(B.esc, Math.pow(0.97, B.n), 1e-9); near(B.esc + B.self + B.other, 1, 1e-9); }
};
