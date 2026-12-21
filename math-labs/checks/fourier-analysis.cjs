// Checks for the Fourier analysis models (topics/fourier-analysis.js): kernels, Gibbs, Parseval, DFT and FFT.
module.exports = (M, { ok, near }) => {
  const PI = Math.PI;
  // Wilbraham-Gibbs constant: Si(pi) = 1.851937052..., and the limiting peak (2/pi) Si(pi) = 1.178979744...
  near(M.Si(PI), 1.8519370519824663, 1e-9);
  near(2 / PI * M.Si(PI), M.GIBBS, 1e-9);
  // Dirichlet kernel: mean 1 over a period, value 2N+1 at 0, and D_N(t) = sum_{|k|<=N} e^{ikt}
  for (const N of [1, 5, 12]) near(M.simpson((t) => M.dirichlet(N, t), -PI, PI, 4000) / (2 * PI), 1, 1e-8);
  { let s = 1; for (let k = 1; k <= 7; k++) s += 2 * Math.cos(k * 0.9); near(M.dirichlet(7, 0.9), s, 1e-12); }
  // Fejer kernel: nonnegative, mean 1, and the average of D_0, ..., D_N
  for (const N of [3, 10]) {
    let mn = Infinity; for (let i = 0; i <= 2000; i++) mn = Math.min(mn, M.fejer(N, -PI + 2 * PI * i / 2000));
    ok(mn >= -1e-12, `Fejer kernel F_${N} is nonnegative`);
    near(M.simpson((t) => M.fejer(N, t), -PI, PI, 4000) / (2 * PI), 1, 1e-8);
    let avg = 0; for (let k = 0; k <= N; k++) avg += M.dirichlet(k, 1.3); near(M.fejer(N, 1.3), avg / (N + 1), 1e-12);
  }
  // Lebesgue constant L_1 = 1/3 + 2 sqrt(3)/pi, and L_N grows like (4/pi^2) ln N
  near(M.lebesgue(1), 1 / 3 + 2 * Math.sqrt(3) / PI, 2e-5);
  ok(Math.abs(M.lebesgue(40) - M.lebesgue(20) - 4 / (PI * PI) * Math.log(2)) < 0.01, 'L_N grows like (4/pi^2) ln N');
  // Dirichlet's theorem at the jumps: the square wave's partial sums vanish at 0, the sawtooth's at pi
  near(M.partial(0, 25, 0), 0, 1e-12); near(M.partial(1, 25, PI), 0, 1e-10);
  ok(Math.abs(M.partial(0, 401, PI / 2) - 1) < 0.01, 'square-wave partial sums converge to 1 at pi/2');
  // Gibbs: the sawtooth overshoot near pi tends to Si(pi)/pi of the jump 2 pi, the same fraction as for the square wave
  { const N = 400; let pk = 0; for (let i = 1; i <= 800; i++) pk = Math.max(pk, M.partial(1, N, PI - 2 * PI * i / (800 * N))); ok(Math.abs(pk / (2 * PI) - M.Si(PI) / PI) < 2e-3, 'sawtooth Gibbs overshoot is 8.95% of the jump'); }
  // Fejer means never overshoot: sigma_N of the square wave stays in [-1, 1]
  { let mx = 0; for (let i = 0; i <= 3000; i++) mx = Math.max(mx, Math.abs(M.partial(0, 30, -PI + 2 * PI * i / 3000, true))); ok(mx <= 1 + 1e-12, 'Fejer means of the square wave stay in [-1, 1]'); }
  // Parseval: the mean square error equals the missing energy, computed independently by quadrature
  for (const fi of [0, 1, 2]) {
    const N = 7, err = M.simpson((x) => (M.FNS[fi].f(x) - M.partial(fi, N, x)) ** 2, -PI + 1e-9, PI - 1e-9, 20000) / (2 * PI);
    near(err, M.FNS[fi].E - M.energy(fi, N), 2e-4);
    near(M.simpson((x) => M.FNS[fi].f(x) ** 2, -PI + 1e-9, PI - 1e-9, 20000) / (2 * PI), M.FNS[fi].E, 2e-4);
  }
  ok(Math.abs(M.energy(1, 100000) - PI * PI / 3) < 1e-4, 'sawtooth energy gives sum 1/k^2 = pi^2/6');
  // FFT agrees with the definition and costs (n/2) log2 n butterflies
  { const n = 64, re = Array.from({ length: n }, (_, j) => Math.sin(1.7 * j) + 0.3 * Math.cos(0.2 * j * j)); const [A, B] = M.dft(re), [C, E, ops] = M.fft(re);
    let d = 0; for (let k = 0; k < n; k++) d = Math.max(d, Math.abs(A[k] - C[k]), Math.abs(B[k] - E[k])); ok(d < 1e-9, 'FFT equals the DFT'); near(ops, 192, 0.5); }
  // a whole number of cycles: |X_3| = |X_13| = n/2 = 8 and nothing else; discrete Parseval
  { const x = M.signal(16, 3, false), [R, I] = M.fft(x), mag = R.map((r, k) => Math.hypot(r, I[k]));
    near(mag[3], 8, 1e-9); near(mag[13], 8, 1e-9); ok(mag.every((y, k) => k === 3 || k === 13 || y < 1e-9), 'no leakage for whole cycles');
    near(x.reduce((s, y) => s + y * y, 0), mag.reduce((s, y) => s + y * y, 0) / 16, 1e-9); }
  // bit reversal for n = 8
  ok([0, 1, 2, 3, 4, 5, 6, 7].map((i) => M.bitrev(i, 3)).join() === '0,4,2,6,1,5,3,7', 'bit-reversed order for n = 8');
};
