// Fourier optics. The FFT inverts itself, obeys Parseval and transforms a shifted delta to a pure phase; transforming
// twice reverses coordinates, so the 4f image is t(-x, -y). In the Fourier plane (d = f) a grating's orders sit at
// m lambda f / p, the even orders of a half-duty grating vanish, and the spectrum is symmetric; moving the card off the
// focal plane spreads the zero order and lowers its peak. Abbe: a horizontal slit removes every y variation of the mesh,
// a pinhole inside the first order gives a uniform image, dark field keeps only the non-uniform part (Parseval). Hologram: the
// conjugate wave focuses at the mirror point for an on-axis reference and near (z0, y0 + 2 z0 sin theta) at small tilts, and the fringe spacing is
// lambda / |sin theta_r - sin theta_o|.
module.exports = (M, { ok, near }) => {
  // FFT basics
  { const n = 64, re = Float64Array.from({ length: n }, (_, i) => Math.sin(0.3 * i) + 0.2 * i), im = Float64Array.from({ length: n }, (_, i) => Math.cos(1.1 * i));
    const r0 = Float64Array.from(re), i0 = Float64Array.from(im); let e0 = 0; for (let i = 0; i < n; i++) e0 += re[i] ** 2 + im[i] ** 2;
    M.fft(re, im); let e1 = 0; for (let i = 0; i < n; i++) e1 += re[i] ** 2 + im[i] ** 2; near(e1 / n, e0, 1e-9);
    // direct DFT of one coefficient
    let dr = 0, di = 0; for (let j = 0; j < n; j++) { const a = (-2 * Math.PI * 5 * j) / n; dr += r0[j] * Math.cos(a) - i0[j] * Math.sin(a); di += r0[j] * Math.sin(a) + i0[j] * Math.cos(a); }
    near(re[5], dr, 1e-9); near(im[5], di, 1e-9);
    M.fft(re, im, true); for (let i = 0; i < n; i += 7) { near(re[i], r0[i], 1e-12); near(im[i], i0[i], 1e-12); } }
  { const n = 32, re = new Float64Array(n), im = new Float64Array(n); re[3] = 1; M.fft(re, im);
    for (let k = 0; k < n; k += 5) { near(Math.hypot(re[k], im[k]), 1, 1e-12); near(Math.atan2(im[k], re[k]), Math.atan2(Math.sin((-2 * Math.PI * 3 * k) / n), Math.cos((-2 * Math.PI * 3 * k) / n)), 1e-9); } }
  // double transform reverses coordinates: the 4f image of an asymmetric object
  { const N = M.NG, t = new Float64Array(N * N); t[10 * N + 20] = 1; t[40 * N + 70] = 0.5;
    const img = M.image4f(t); near(img[((N - 10) % N) * N + ((N - 20) % N)], 1, 1e-9); near(img[((N - 40) % N) * N + ((N - 70) % N)], 0.5, 1e-9); near(img[10 * N + 20], 0, 1e-9); }
  // the Fourier plane of a grating: peaks at m lambda f / p, even orders suppressed, symmetric
  { const p = 250e-6, N = M.NG, I = M.cardField(M.object4f(0, p), M.FL), row = (i) => I[(N / 2) * N + i];
    const idx = (u) => Math.round(u / M.DU) + N / 2, s1 = M.fourierSpacing(p);
    near(s1, 2.532e-4, 1e-7);
    let best = N / 2 + 2; for (let i = N / 2 + 2; i < N / 2 + 2 * Math.round(s1 / M.DU); i++) if (row(i) > row(best)) best = i;
    near((best - N / 2) * M.DU, s1, M.DU * 0.75);
    ok(row(idx(2 * s1)) < 0.05 * row(idx(s1)), 'even orders of a half-duty grating vanish');
    near(row(idx(s1)) / row(idx(-s1)), 1, 1e-6);
    ok(row(N / 2) > row(idx(s1)) * 1.5, 'zero order is the brightest');
    // defocus spreads the zero order
    const J = M.cardField(M.object4f(0, p), 0.7 * M.FL); ok(J[(N / 2) * N + N / 2] < 0.6 * row(N / 2), 'defocus lowers the zero-order peak');
    let tot0 = 0, tot1 = 0; for (let q = 0; q < N * N; q++) { tot0 += I[q]; tot1 += J[q]; } near(tot1 / tot0, 1, 1e-9); }
  // Abbe
  { const N = M.NA, r = M.abbe(0, 1, 1).I; let dev = 0;
    for (let i = 0; i < N; i++) for (let j = 1; j < N; j++) dev = Math.max(dev, Math.abs(r[j * N + i] - r[i]));
    ok(dev < 1e-9, 'horizontal slit: the image does not vary with y');
    const v2 = M.abbe(0, 2, 1).I; let dv = 0; for (let j = 0; j < N; j++) for (let i = 1; i < N; i++) dv = Math.max(dv, Math.abs(v2[j * N + i] - v2[j * N]));
    ok(dv < 1e-9, 'vertical slit: the image does not vary with x');
    const lp = M.abbe(0, 3, 10).I; let mn = Infinity, mx = 0; for (const q of lp) { mn = Math.min(mn, q); mx = Math.max(mx, q); } near(mx - mn, 0, 1e-9);
    near(Math.sqrt(lp[0]), 36 / 64, 1e-9);   // zero order of the mesh = open fraction (6/8)^2
    const open = M.abbe(0, 0, 1); near(open.passed, 1, 1e-12); let err = 0; for (let q = 0; q < N * N; q++) err = Math.max(err, Math.abs(open.I[q] - open.S.t[q] ** 2)); ok(err < 1e-9, 'open filter returns the object');
    // dark field: Parseval, the image energy is the passed fraction of the object energy; a grating loses its mean
    const D2 = M.abbe(2, 4, 3); let sI = 0, sT = 0, mean = 0; for (let q = 0; q < N * N; q++) { sI += D2.I[q]; sT += D2.S.t[q] ** 2; mean += D2.S.t[q] / (N * N); }
    near(sI, D2.passed * sT, 1e-6 * sT); near(sI / (N * N), 0.25, 1e-9); near(mean, 0.5, 1e-12); }
  // hologram: the real image focuses at the paraxial point, fringe spacing
  { const th = (8 * Math.PI) / 180, z0 = 60, y0 = 0;
    // on-axis reference: the conjugate wave focuses at the mirror point (z0, y0); small tilt: near the paraxial estimate
    const c0 = M.conjFocus(0, 25, -8); near(c0[0], 25, 1.5); near(c0[1], -8, 0.3);
    const c1 = M.conjFocus((3 * Math.PI) / 180, 25, 0), p1 = M.realImage((3 * Math.PI) / 180, 25, 0); near(c1[0], p1[0], 2.5); near(c1[1], p1[1], 0.6);
    // the full replayed field is brightest near that focus along the conjugate wave's line
    const R = M.replay(0, 25, -8); let b = 0, bz = 0; for (let s = 30; s <= M.NZ; s++) { const row = R.rows[s], i = Math.round(-8 / M.HDY) + R.nv, a = row[0][i] ** 2 + row[1][i] ** 2; if (a > b) { b = a; bz = (M.ZV * s) / M.NZ; } }
    near(bz, 25, 3);
    near(M.fringe(Math.PI / 6, 0), 2, 1e-12); near(M.fringe((20 * Math.PI) / 180, 0), 2.9238, 1e-4);
    ok(M.holoT(th, z0, y0).every((x) => x >= 0 && x <= 1 + 1e-12), 'transmittance between 0 and 1'); }
};
