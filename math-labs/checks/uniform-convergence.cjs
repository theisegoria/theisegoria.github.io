// Uniform convergence: the pointwise thresholds N_eps(x) of the three Dini sequences agree with brute force, the
// suprema of the errors are 1/sqrt(n), b^n and 1/e; the M-test tails match closed forms and are attained on the circle
// |z| = r; sum z^k/(k(k+1)) has error exactly 1/(n+1) at z = 1; the Weierstrass function evaluated by modular
// arithmetic matches direct evaluation and the identities W(0) = 1/(1-a), W(1) = -1/(1-a), W(1/2) = 0 (b odd); its
// difference quotients converge to W'(x0) when ab < 1 and blow up when ab > 1.
module.exports = (M, { ok, near }) => {
  // brute-force N_eps(x): one more than the last n <= nmax with error >= eps
  const brute = (fam, eps, x, nmax) => { let last = 0; for (let n = 1; n <= nmax; n++) if (M.diniErr(fam, n, x) >= eps) last = n; return last + 1; };
  for (const eps of [0.3, 0.1, 0.07, 0.25]) for (const x of [-0.8, -0.1, 0, 0.35, 0.9]) ok(M.diniN(0, eps, x) === brute(0, eps, x, 400), `Dini family 0 threshold at x=${x}, eps=${eps}`);
  for (const eps of [0.3, 0.1, 0.05]) for (const x of [0, 0.04, 0.5, 0.8, 0.95]) ok(M.diniN(1, eps, x) === brute(1, eps, x, 200), `x^n threshold at x=${x}, eps=${eps}`);
  for (const eps of [0.3, 0.1, 0.05, 0.4]) for (const x of [0.01, 0.05, 0.3, 0.77, 1]) ok(M.diniN(2, eps, x) === brute(2, eps, x, 2000), `bump threshold at x=${x}, eps=${eps}`);
  ok(M.diniN(1, 0.1, 1) === Infinity, 'x^n never enters the tube at x = 1');
  near(M.diniUniformN(0, 0.1), 101, 1e-12);                       // 1/sqrt(n) < 0.1 iff n > 100
  ok(M.diniUniformN(1, 0.1, 1) === Infinity && M.diniUniformN(2, 0.1) === Infinity, 'non-uniform cases are unbounded');
  near(M.diniUniformN(1, 0.1, 0.9), Math.floor(Math.log(0.1) / Math.log(0.9)) + 1, 1e-12);
  // suprema on a fine grid
  for (const n of [1, 4, 25, 100]) {
    let s0 = 0, s2 = 0;
    for (let i = 0; i <= 20000; i++) { const t = i / 20000; s0 = Math.max(s0, M.diniErr(0, n, 2 * t - 1)); s2 = Math.max(s2, M.diniErr(2, n, t)); }
    near(s0, M.diniSup(0, n), 1e-12); near(M.diniSup(0, n), 1 / Math.sqrt(n), 1e-15); near(s2, 1 / Math.E, 1e-6); near(M.diniErr(2, n, 1 / n), 1 / Math.E, 1e-14);
  }
  near(M.diniSup(1, 7, 0.8), 0.8 ** 7, 1e-15);
  { const [lo, hi] = M.teRoots(0.2); near(lo * Math.exp(-lo), 0.2, 1e-14); near(hi * Math.exp(-hi), 0.2, 1e-14); ok(lo < 1 && hi > 1, 'roots on both sides of the peak'); }

  // M-test: tails against closed forms, and attained on the circle
  for (const [n, r] of [[0, 0.5], [3, 0.7], [10, 0.9], [25, 0.3]]) near(M.mTail(0, n, r), r ** (n + 1) / (1 - r), 1e-14);
  for (const r of [0.2, 0.6, 0.9]) near(M.mTail(2, 0, r), -Math.log(1 - r), 1e-12);
  for (const r of [0.5, 2, 3]) { let s = 0, t = 1; for (let k = 0; k <= 5; k++) { s += t; t *= r / (k + 1); } near(M.mTail(3, 5, r), Math.exp(r) - s, 1e-12); }
  for (const n of [0, 3, 9, 40]) { near(M.mTail(1, n, 1), 1 / (n + 1), 1e-15); near(M.mErr(1, n, [1, 0]), 1 / (n + 1), 1e-12); ok(M.mTail(1, n, 0.95) < 1 / (n + 1), 'tail grows with r'); }
  for (const [s, n, r] of [[0, 4, 0.6], [1, 5, 0.9], [1, 2, 1], [2, 3, 0.8], [3, 6, 2.5], [0, 12, 0.85], [2, 10, 0.5]]) {
    const c = M.supOnCircle(s, n, r, 720), m = M.mTail(s, n, r);
    near(c.sup / m, 1, 1e-7);
    near(Math.cos(c.at), Math.cos(M.SER[s].th), 1e-9);            // the maximum sits where all terms align
    const inner = M.supOnCircle(s, n, 0.7 * r, 180).sup; ok(inner <= m, 'smaller circle stays under the bound');
  }
  { const z = [0.5 * Math.cos(1.1), 0.5 * Math.sin(1.1)], f = M.kk1f(z); let re = 0, im = 0, p = [1, 0];
    for (let k = 1; k <= 200; k++) { p = [p[0] * z[0] - p[1] * z[1], p[0] * z[1] + p[1] * z[0]]; re += p[0] / (k * (k + 1)); im += p[1] / (k * (k + 1)); }
    near(f[0], re, 1e-13); near(f[1], im, 1e-13); }
  { const p = M.partialSum(3, 40, [1, 1]), e = Math.E; near(p[0], e * Math.cos(1), 1e-13); near(p[1], e * Math.sin(1), 1e-13); }

  // Weierstrass function
  for (const [a, b] of [[0.6, 3], [0.5, 5], [0.3, 7], [0.85, 3]]) {
    const K = M.wTerms(a);
    near(M.wAt(a, b, 0, K), 1 / (1 - a), 1e-11);
    near(M.wAt(a, b, M.toM(1), K), -1 / (1 - a), 1e-11);          // cos(pi b^k) = -1 for odd b
    near(M.wAt(a, b, M.toM(0.5), K), 0, 1e-11);
    const m = M.toM(0.3), x = m / 2 ** 30;
    let direct = 0; for (let k = 0; k < 5; k++) direct += a ** k * Math.cos(Math.PI * b ** k * x);
    near(M.wAt(a, b, m, 5), direct, 1e-9);
    // uniform bound a^N/(1-a), attained at x = 0
    const N = 3, tail = a ** N / (1 - a); let worst = 0;
    for (let i = 0; i <= 2000; i++) { const mm = M.toM(i / 2000); worst = Math.max(worst, Math.abs(M.wAt(a, b, mm, K) - M.wAt(a, b, mm, N))); }
    ok(worst <= tail + 1e-11, 'W_N stays within the M-test tail'); near(worst, tail, 1e-11);
  }
  { const a = 0.1, b = 3, m = M.toM(0.3), K = M.wTerms(a), d = M.wDeriv(a, b, m, 200); near(M.diffQuot(a, b, m, 26, K), d, 1e-5); }
  { const a = 0.25, b = 3, m = M.toM(0.3), K = M.wTerms(a), d = M.wDeriv(a, b, m, 200);
    near(M.diffQuot(a, b, m, 26, K), d, 0.02); ok(Math.abs(M.diffQuot(a, b, m, 8, K) - d) > Math.abs(M.diffQuot(a, b, m, 20, K) - d), 'quotients approach the derivative'); }
  { const a = 0.7, b = 7, m = M.toM(0.3), K = M.wTerms(a); let big = 0; for (let j = 18; j <= 26; j++) big = Math.max(big, Math.abs(M.diffQuot(a, b, m, j, K)));
    ok(big > 1e3, 'difference quotients of W blow up when ab > 1'); }
  near(M.holder(0.6, 3), Math.log(1 / 0.6) / Math.log(3), 1e-15);
};
