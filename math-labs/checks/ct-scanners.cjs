// CT scanners: NIST attenuation table values and CT numbers; fan geometry (scan field, fan ray = parallel ray, measured
// against the exact chord of an off-center disk); acceleration of the tube; projections of a disk against 2 sqrt(a^2 - s^2)
// and conservation of mass at every angle; the projection-slice theorem for a disk against its Bessel transform; the ramp
// kernel sums to zero; filtered backprojection returns a disk's density inside and zero outside; unfiltered backprojection
// of a point falls as 1/r; dose and noise laws; the head model's sizes and tissue numbers.
module.exports = (M, { ok, near }) => {
  const DEG = Math.PI / 180, G = M.GEO;
  // attenuation: table nodes, monotone, water and cortical bone at 70 keV
  near(M.muWater(60), 0.2059, 1e-9); near(M.muWater(80), 0.1837, 1e-9); near(M.muWater(70), 0.193, 0.0015); near(M.muBone(60), 0.3148 * 1.92, 1e-9);
  for (let e = 25; e < 195; e += 5) ok(M.muWater(e) > M.muWater(e + 5), 'water attenuates less at higher energy');
  near(M.hu(M.muWater(70)), 0, 1e-9); near(M.hu(0), -1000, 1e-9); { const h = M.hu(M.muBone(70)); ok(h > 500 && h < 1900, 'cortical bone lies in its published range of CT numbers'); }
  for (const h of [-100, 0, 40, 1200]) near(M.hu(M.muOf(h)), h, 1e-9);
  // gantry
  near(M.fov(), 0.494, 5e-4); near(M.spin(0.35).G, 17.7, 0.06); near(M.spin(0.35).v, 9.69, 0.01); near(M.spin(0.25).a / M.spin(0.5).a, 4, 1e-12);
  // the detector arc clears the bore and stays inside the drum
  { const at = (p, r) => Math.hypot(r * Math.sin(p), G.R - r * Math.cos(p)); ok(at(0, G.SDD) < 0.79 && at(G.half, G.SDD + 0.095) < 0.79, 'detector inside the rim'); ok(G.SDD - G.R > 0.35, 'detector outside the opening'); }
  // projections of a disk of radius 50 mm centered at (20, -10) mm
  const n = 250, size = 250, a = 50, u0 = 20, v0 = -10, disk = M.pixel(n, size)((u, v) => (Math.hypot(u - u0, v - v0) < a ? 1 : 0)), S = M.sinogram(disk, n, size, 90, 250, 125);
  for (const th of [0, 0.4, 1.1, 2.2, 3]) { const c = u0 * Math.cos(th) - v0 * Math.sin(th); near(M.ray(S, th, c), 2 * a / 10, 0.08); near(M.ray(S, th, c + 30), (2 * Math.sqrt(a * a - 900)) / 10, 0.12); near(M.ray(S, th, c + 56), 0, 1e-6); near(M.ray(S, th + Math.PI, -c), M.ray(S, th, c), 1e-6); }
  for (let k = 0; k < 90; k += 9) { let m = 0; for (let i = 0; i < 250; i++) m += S.P[k * 250 + i] * S.ds / 10; near(m, Math.PI * 25, 0.25); }
  // a fan ray against the chord it cuts from the disk, by plane geometry
  for (const [b, p] of [[0.3, 0.05], [2, -0.04], [4.4, 0.1]]) { const R = G.R * 1000, s = [R * Math.sin(b), R * Math.cos(b)], th = b - p, d = [-Math.sin(th), -Math.cos(th)], w = [u0 - s[0], v0 - s[1]], h = Math.abs(w[0] * d[1] - w[1] * d[0]); near(M.fanRay(S, b, p), h < a ? (2 * Math.sqrt(a * a - h * h)) / 10 : 0, 0.15); }
  // projection-slice theorem: transform of a projection = 2-D transform of the disk, a J1(2 pi a nu) / nu
  { const J1 = (x) => { let s = 0; const N = 4000; for (let i = 0; i < N; i++) { const t = ((i + 0.5) * Math.PI) / N; s += Math.cos(t - x * Math.sin(t)); } return s / N; };
    for (const nu of [0.03, 0.07, 0.12]) { let re = 0, im = 0; for (let i = 0; i < 250; i++) { const s = ((i + 0.5) * S.ds - 125) / 10, w = S.P[20 * 250 + i] * S.ds / 10; re += w * Math.cos(2 * Math.PI * nu * s); im -= w * Math.sin(2 * Math.PI * nu * s); } near(Math.hypot(re, im), Math.abs((5 * J1(2 * Math.PI * 5 * nu)) / nu), 0.3); } }
  // the ramp kernel
  { const h = M.kernel(20001, 0.1, 1), c = 20000; near(h[c], 25, 1e-9); near(h[c + 1], -10.132, 1e-3); near(h[c + 2], 0, 1e-12); near(h[c + 3], -1.1258, 1e-3); near(h.reduce((x, y) => x + y, 0), 0, 0.01); }
  // filtered backprojection
  { const m = 125, R = M.fbp(S, m, size, 90, 1), at = (u, v) => R[Math.floor(((size / 2 - v) / size) * m) * m + Math.floor(((u + size / 2) / size) * m)]; near(at(u0, v0), 1, 0.02); near(at(u0 + 30, v0 - 20), 1, 0.05); near(at(-70, 60), 0, 0.07); near(at(u0, v0 + 75), 0, 0.05);
    near(M.angles(180, 77).reduce((q, x) => q + x.w, 0), Math.PI, 1e-9); }
  // without the filter a point becomes 1/r
  { const pin = M.pixel(n, size)((u, v) => (Math.hypot(u, v) < 2 ? 1 : 0)), P = M.sinogram(pin, n, size, 180, 250, 125), m = 250, R = M.fbp(P, m, size, 180, 0), at = (r) => (R[(m / 2) * m + m / 2 + r] + R[(m / 2) * m + m / 2 - 1 - r]) / 2; near((at(20) * 20.5) / (at(60) * 60.5), 1, 0.05); near((at(10) * 10.5) / (at(80) * 80.5), 1, 0.06); }
  // dose and noise
  near(M.dose(56).DLP, 896, 1e-9); near(M.dose(56).E, 1.88, 0.005); near(M.noiseHU(56, 5), 4, 1e-12); near(M.noiseHU(14, 5), 8, 1e-12); near(M.noiseHU(56, 1.25), 8, 1e-12);
  { const z = M.noiseTile(); let m = 0, v = 0; for (const x of z) { m += x; v += x * x; } near(m / z.length, 0, 0.02); near(v / z.length, 1, 1e-3); }
  near(M.gray(40, 35, 80), 0.5625, 1e-12); near(M.gray(27, 35, 80), 0.4, 1e-12); near(M.gray(-1000, 35, 80), 0, 1e-12); near(M.gray(1200, 35, 80), 1, 1e-12);
  // the head: adult size, mirror symmetry of the skin, tissues where anatomy puts them
  { const H = M.HEAD, t = H.M, reach = (d) => { let r = 40; while (H.skin(d[0] * r, d[1] * r, d[2] * r + 10) < 0) r += 0.25; return r; };
    ok(Math.abs(reach([0.996, 0.09, 0.1]) - 76) < 8 && Math.abs(reach([0, 1, 0.1]) - 103) < 8, 'half breadth and back of an adult head'); near(H.skin(40, -60, -30), H.skin(-40, -60, -30), 1e-9);
    ok(H.tissue(28, 5, 9) === t.lesion && H.tissue(-28, 5, 9) !== t.lesion && H.tissue(0, 5, 4) === t.csf && H.tissue(-12, 6, 8) === t.gm && H.tissue(25, 0, 45) === t.wm && H.tissue(200, 0, 0) === t.air && H.tissue(29, -57, -41) === t.air && H.tissue(32, -76, -14) === t.vitreous, 'clot, ventricle, thalamus, white matter, sinus, eye'); }
  { const h = M.HU_T, t = M.TM; ok(h[t.fat] < h[t.csf] && h[t.csf] < h[t.wm] && h[t.wm] < h[t.gm] && h[t.gm] < h[t.lesion] && h[t.lesion] < h[t.marrow] && h[t.marrow] < h[t.bone], 'order of the CT numbers'); }
};
