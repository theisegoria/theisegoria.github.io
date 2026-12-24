// MRI scanners: Larmor frequency and thermal polarization; Bloch relaxation against numerical integration; the fan of proton
// groups averages to exp(-t/T2); slab position and thickness; the FFT against a direct sum, Parseval and round trip; partial
// k-space (all lines give the picture back, the central line alone gives column averages); published relaxation values, the
// spin-echo and inversion-recovery equations, and the order of brightness in each weighting.
module.exports = (M, { ok, near }) => {
  near(M.larmor(1.5), 63.866, 0.01); near(M.larmor(3), 127.73, 0.01); near(1e6 * M.polar(1.5), 4.94, 0.01); near(M.polar(3) / M.polar(1.5), 2, 1e-6);
  // Bloch equations integrated in the rotating frame
  for (const [a, T1, T2] of [[Math.PI / 2, 681, 72], [0.6, 4300, 2000], [Math.PI, 998, 95]]) { let z = Math.cos(a), x = Math.sin(a); const dt = 0.02, t1 = 150; for (let i = 0; i < t1 / dt; i++) { const k = (1 - z) / T1, z2 = z + dt * k / 2, x2 = x - (dt * x) / T2 / 2; z += (dt * (1 - z2)) / T1; x -= (dt * x2) / T2; } const R = M.relax(t1, a, T1, T2); near(R.z, z, 1e-6); near(R.xy, x, 1e-6); }
  near(M.relax(0, Math.PI / 2, 700, 70).xy, 1, 1e-12); near(M.relax(1e6, 1, 700, 70).z, 1, 1e-9);
  for (const u of [0.2, 1, 2]) { let c = 0; const n = 200000; for (let i = 0; i < n; i++) c += Math.cos(Math.tan(Math.PI * ((i + 0.5) / n - 0.5)) * u); near(c / n, Math.exp(-u), 2e-3); }
  // slab
  near(M.slab(20, 10, 2).df, 8.515, 0.01); near(M.slab(0, 10, 2).dz, 4.697, 0.01); near(M.slab(0, 20, 2).dz * 2, M.slab(0, 10, 2).dz, 1e-9); near(M.slab(5, 10, 1).dz * 42.577 * 10 / 1000, 1, 1e-4);
  // transform: against the definition, Parseval, round trip
  { const n = 16, a = Array.from({ length: n * n }, (_, i) => Math.sin(i * 1.7) + (i % 5)), K = M.kspace(a, n); for (const [kx, ky] of [[0, 0], [3, 1], [15, 7]]) { let r = 0, m = 0; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const p = (-2 * Math.PI * (kx * x + ky * y)) / n; r += a[y * n + x] * Math.cos(p); m += a[y * n + x] * Math.sin(p); } near(K.re[ky * n + kx], r, 1e-8); near(K.im[ky * n + kx], m, 1e-8); }
    let e = 0, f = 0; for (let i = 0; i < n * n; i++) { e += a[i] ** 2; f += K.re[i] ** 2 + K.im[i] ** 2; } near(f / (n * n), e, 1e-6); const re = K.re.slice(), im = K.im.slice(); M.fft2(re, im, n, 1); near(re[37], a[37], 1e-10); near(im[37], 0, 1e-10); }
  { const n = 32, a = Array.from({ length: n * n }, (_, i) => ((i * 7919) % 101) / 101), K = M.kspace(a, n); for (const kind of [0, 1, 2]) { const o = M.order(n, kind); ok(new Set(o).size === n && Math.min(...o) === -n / 2 && Math.max(...o) === n / 2 - 1, 'every line is read once'); const P = M.fromLines(K, o); near(P[123], a[123], 1e-5); }
    ok(M.order(n, 0)[0] === 0 && M.order(n, 1)[n - 1] === 0 && M.order(n, 2)[0] === n / 2 - 1, 'the three orders start where they say'); const P = M.fromLines(K, [0]); let c = 0; for (let j = 0; j < n; j++) c += a[j * n + 9] / n; near(P[9], c, 1e-5); near(P[20 * n + 9], c, 1e-5); }
  // relaxation values: Rooney 2007, Stanisz 2005
  near(M.T1f.wm(1.5), 681, 1); near(M.T1f.gm(1.5), 998, 1); near(M.T1f.wm(3), 887, 1); near(M.T1f.gm(3), 1295, 1); near(M.T1f.muscle(3), 1412, 2); ok(M.T1f.csf(0.5) === M.T1f.csf(7), 'CSF does not depend on the field'); for (const k of Object.keys(M.T2c)) ok(M.T2c[k] < M.T1f[k](1.5), 'T2 is shorter than T1');
  // signal: worked example, limits, null
  near(M.signal('wm', 1.5, 500, 14), 0.27, 1e-3); near(M.signal('gm', 1.5, 500, 14), 0.241, 1e-3); near(M.signal('csf', 1.5, 500, 14), 0.109, 1e-3); near(M.signal('csf', 1.5, 4000, 90), 0.579, 1e-3); near(M.signal('gm', 1.5, 1e7, 0), 0.71, 1e-9);
  { const t = M.nullTI(4300, 9000); near(t, 2481, 1); near(M.signal('csf', 1.5, 9000, 114, t), 0, 1e-9); near(M.nullTI(700, 1e9), 700 * Math.LN2, 1e-6); near(M.mzTR(9000, 9000, 4300, true), 1 - Math.exp(-9000 / 4300), 1e-12); }
  { const m = M.TM, a = M.table(1.5, 500, 14, 0), b = M.table(1.5, 4000, 90, 0), f = M.table(1.5, 9000, 114, 2500); ok(a[m.fat] > a[m.wm] && a[m.wm] > a[m.gm] && a[m.gm] > a[m.csf], 'T1 weighting: fat, white, gray, fluid'); ok(b[m.csf] > b[m.lesion] && b[m.lesion] > b[m.gm] && b[m.gm] > b[m.wm], 'T2 weighting: fluid, edema, gray, white'); ok(f[m.csf] < 0.05 && f[m.lesion] > f[m.gm], 'FLAIR: fluid dark, edema bright'); near(a[m.bone], 0, 1e-12); near(Math.max(...b), 1, 1e-9); }
  { const H = M.HEAD, t = H.M; ok(H.tissue(31, -18, 28) === t.lesion && H.tissue(-31, -18, 28) === t.wm && H.tissue(12, 5, 24) === t.csf, 'edema on the left, ventricle in place'); }
};
