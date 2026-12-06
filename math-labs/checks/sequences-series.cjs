// Sequences and series: the epsilon-N search agrees with closed forms (N = floor(1/eps) + 1 for 1 + (-1)^n/n,
// N = ceil(e^(1/eps)) - 1 for 1/ln(n+1)), with a brute-force scan, and with the boundary cases of the definition
// (no N when |L - lim| > eps; at |L - lim| = eps only when the terms approach from inside the band; the bounded
// sequence (-1)^n + 1/n needs eps >= 1 + |L|). zeta(2) = pi^2/6, zeta(4) = pi^4/90, zeta(3) = Apery's constant;
// eta(1) = ln 2, eta(2) = pi^2/12, eta(1/2) = (1 - sqrt 2) zeta(1/2); sum n r^n = r/(1-r)^2; the integral-test
// bounds hold and H_n - ln n tends to Euler's gamma; the Leibniz bound holds. Riemann rearrangement converges to
// the target with positive : negative ratio exp(2(T - ln 2)), and blocks of a positive and b negative terms sum to
// ln 2 + (1/2) ln(a/b). Taylor polynomials: coefficients, Horner in the complex plane, the exact remainder of
// 1/(1 + x^2), the Lagrange and integral remainder bounds, and divergence outside the disc |z| < 1.
module.exports = (M, { ok, near, values }) => {
  const PI = Math.PI, S = M.SEQS;
  // 1. epsilon-N
  for (const eps of [0.5, 0.25, 0.1, 0.07, 0.03, 0.013, 0.005]) {
    const R = M.findN(S[0], 1, eps), want = Math.floor(1 / eps + 1e-12) + 1;
    ok(R.N === want, `1 + (-1)^n/n: N(${eps}) = floor(1/eps) + 1`);
  }
  for (const eps of [0.3, 0.2, 0.1]) {
    const R = M.findN(S[3], 0, eps); ok(R.N === Math.ceil(Math.exp(1 / eps)) - 1, `1/ln(n+1): N(${eps}) = ceil(e^(1/eps)) - 1`);
  }
  near(M.findN(S[3], 0, 0.05).N, Math.exp(20), 2);
  // brute force: the smallest N with every later term (scanned well beyond) inside the band
  const brute = (s, L, eps, far) => { let last = 0; for (let n = 1; n <= far; n++) { const a = s.val(n); if (!(a > L - eps && a < L + eps)) last = n; } return last + 1; };
  for (const [k, L, eps] of [[0, 1, 0.04], [0, 1.03, 0.08], [1, Math.E, 0.02], [1, Math.E - 0.05, 0.1], [2, 0, 0.05], [2, 0.02, 0.09], [3, 0.05, 0.1], [4, 0.3, 1.4]]) {
    const R = M.findN(S[k], L, eps); ok(!R.none && R.N === brute(S[k], L, eps, 60000), `findN agrees with a scan (sequence ${k}, L = ${L}, eps = ${eps})`);
  }
  ok(M.findN(S[0], 1.2, 0.1).none && M.findN(S[0], 1.2, 0.1).why === 'far', 'L farther than eps from the limit: no N');
  ok(M.findN(S[0], 1.1, 0.1).none, 'terms on both sides of the limit: none at |L - lim| = eps');
  ok(!M.findN(S[1], Math.E - 0.1, 0.1).none && M.findN(S[1], Math.E + 0.1, 0.1).none, 'increasing sequence: band edge works only from below');
  ok(!M.findN(S[3], 0.1, 0.1).none && M.findN(S[3], -0.1, 0.1).none, 'decreasing positive sequence: band edge works only from above');
  ok(M.findN(S[2], 0.1, 0.1).none, 'sin n / sqrt n changes sign infinitely often');
  for (const L of [0, 0.3, -0.5]) { ok(M.findN(S[4], L, 1 + Math.abs(L) - 0.01).none, 'bounded divergent: no N below 1 + |L|'); ok(!M.findN(S[4], L, 1 + Math.abs(L) + 0.01).none, 'bounded divergent: N above 1 + |L|'); }
  { const C = M.curveN(S[0], 1); ok(C.every((p, i) => i === 0 || p.N <= C[i - 1].N), 'N(eps) is non-increasing'); }
  // 2. series
  near(M.zeta(2), PI * PI / 6, 1e-13); near(M.zeta(4), PI ** 4 / 90, 1e-13); near(M.zeta(3), 1.2020569031595942, 1e-13); near(M.zeta(1.5), 2.612375348685488, 1e-12);
  ok(M.zeta(1) === Infinity, 'zeta has a pole at 1');
  near(M.eta(1), Math.LN2, 1e-14); near(M.eta(2), PI * PI / 12, 1e-14); near(M.eta(0.5), 0.6048986434216303, 1e-12);
  near(M.eta(3), 0.75 * M.zeta(3), 1e-13);
  for (const r of [0.2, 0.5, 0.9]) { near(M.powGeo(1, r), r / (1 - r) ** 2, 1e-10); near(M.powGeo(0, r), r / (1 - r), 1e-12); near(M.powGeo(2, r), r * (1 + r) / (1 - r) ** 3, 1e-9); }
  for (const p of [0.5, 1, 1.5, 2, 3]) {
    const Sn = M.partialSums(M.pTerm(p), 200);
    for (const n of [1, 10, 200]) ok(M.intP(1, n + 1, p) <= Sn[n] + 1e-12 && Sn[n] <= 1 + M.intP(1, n, p) + 1e-12, `integral test bounds (p = ${p}, n = ${n})`);
    if (p > 1) ok(M.zeta(p) - Sn[200] >= (201 ** (1 - p)) / (p - 1) - 1e-12 && M.zeta(p) - Sn[200] <= (200 ** (1 - p)) / (p - 1) + 1e-12, 'tail between the integrals');
  }
  { const H = M.partialSums(M.pTerm(1), 100000); near(H[100000] - Math.log(100000), M.GAMMA + 1 / 200000, 1e-9); }
  for (const p of [0.5, 1, 2]) { const A = M.partialSums(M.altTerm(p), 60), et = M.eta(p); for (const n of [5, 20, 59]) ok(Math.abs(et - A[n]) <= (n + 1) ** -p + 1e-15 && (et - A[n]) * (et - A[n + 1]) < 0, `Leibniz bracket (p = ${p}, n = ${n})`); }
  // Riemann rearrangement
  for (const T of [-0.5, 0, 1, 1.5, 2]) {
    const R = M.rearrange(T, 400000), K = 400000;
    near(R.S[K], T, 2e-4);
    ok(R.pos[K] + R.neg[K] === K, 'each step uses one new term');
    near(R.pos[K] / R.neg[K], M.rearrangeRatio(T), 2e-3 * M.rearrangeRatio(T));
  }
  near(M.blockSum(1, 1, 200000), Math.LN2, 1e-5); near(M.blockSum(2, 1, 200000), Math.LN2 + 0.5 * Math.log(2), 1e-5); near(M.blockSum(1, 4, 100000), Math.LN2 + 0.5 * Math.log(1 / 4), 1e-5);
  near(M.blockSum(1, 2, 100000), 0.5 * Math.LN2, 1e-5);
  // 3. power series
  values(M.coefs(1, 7).map((c, k) => Math.round(c * M.FACT[k])), [0, 1, 0, -1, 0, 1, 0, -1]);
  values(M.coefs(3, 6), [1, 0, -1, 0, 1, 0, -1]);
  near(M.coefs(2, 4)[4], -0.25, 1e-15);
  near(M.taylor(M.coefs(0, 25), 1), Math.E, 1e-15);
  { const [re, im] = M.taylorZ(M.coefs(0, 40), 0, PI); near(re, -1, 1e-12); near(im, 0, 1e-12); }
  { const [re, im] = M.taylorZ(M.coefs(1, 35), 0, 1); near(re, 0, 1e-14); near(im, Math.sinh(1), 1e-14); }
  for (const x of [-0.9, -0.3, 0.5, 0.95, 1.5]) for (const n of [4, 9, 20]) { const m = Math.floor(n / 2); near(1 / (1 + x * x) - M.taylor(M.coefs(3, n), x), (m % 2 ? 1 : -1) * x ** (2 * m + 2) / (1 + x * x), 1e-12); }
  for (const [fi, x] of [[0, 2], [0, -3], [1, 5], [2, 0.8], [2, -0.6], [3, 0.9]]) for (const n of [3, 8, 15]) {
    const e = Math.abs(M.FNS[fi].f(x) - M.taylor(M.coefs(fi, n), x)); ok(e <= M.remBound(fi, n, x) * (1 + 1e-9) + 1e-15, `remainder bound holds (function ${fi}, x = ${x}, n = ${n})`);
  }
  ok(M.errZ(3, M.coefs(3, 30), 0.5, 0.5) < 1e-4 && M.errZ(3, M.coefs(3, 30), 0.8, 0.8) > 1, 'inside |z| < 1 the series converges, outside it diverges');
  ok(M.errZ(2, M.coefs(2, 30), 0, 0.9) < 0.01 && M.errZ(2, M.coefs(2, 30), 0, 1.2) > 1, 'ln(1 + z): disc of radius 1 in every direction');
  near(M.radiusAbout(0), 1, 1e-15); near(M.radiusAbout(Math.sqrt(3)), 2, 1e-15);
  // 4. pointwise versus uniform: closed-form sup norms and integrals against a fine grid and Simpson's rule
  const grid = (g, a = 0, b = 1, m = 200000) => { let best = -Infinity; for (let i = 0; i <= m; i++) best = Math.max(best, g(a + ((b - a) * i) / m)); return best; };
  const simpson = (g, m = 20000) => { let s = g(0) + g(1); for (let i = 1; i < m; i++) s += (i % 2 ? 4 : 2) * g(i / m); return s / (3 * m); };
  for (const fi of [1, 2, 3]) for (const nn of [1, 3, 10, 40]) {
    const F = M.UF[fi];
    near(grid((x) => Math.abs(F.f(x, nn) - F.lim(x))), F.sup(nn), 1e-6);
    near(F.f(F.arg(nn), nn), F.sup(nn), 1e-12);
    near(simpson((x) => F.f(x, nn)), F.int(nn), 1e-8);
  }
  for (const nn of [1, 5, 30]) { near(simpson((x) => M.UF[0].f(x, nn)), M.UF[0].int(nn), 1e-9); ok(M.UF[0].f(1 - 1e-9, nn) > 0.999, 'x^n comes arbitrarily close to 1 below x = 1: the sup gap is 1'); }
  ok(M.UF[0].lim(1) === 1 && M.UF[0].lim(0.999) === 0, 'the pointwise limit of x^n jumps at 1');
  for (const x of [0.2, 0.7, 0.95]) for (const fi of [0, 1, 2, 3]) ok(Math.abs(M.UF[fi].f(x, 100000) - M.UF[fi].lim(x)) < 1e-3, `pointwise convergence at x = ${x} (family ${fi})`);
  near(M.UF[2].sup(10000) / Math.sqrt(10000 / (2 * Math.E)), 1, 1e-3);
  near(M.UF[2].int(1e6), 0.5, 1e-6);
  ok(M.UF[2].sup(60) > M.UF[2].sup(30) && M.UF[2].sup(30) > M.UF[2].sup(1), 'the moving bump grows');
  for (const eps of [0.05, 0.1, 0.25, 0.37]) { const N = M.uniformN(1, eps); ok(M.UF[1].sup(N) < eps && (N === 1 || M.UF[1].sup(N - 1) >= eps), `uniform N for x/(1+nx^2) at eps = ${eps}`); }
  ok(M.uniformN(0, 0.5) === Infinity && M.uniformN(2, 0.5) === Infinity && M.uniformN(3, 0.2) === Infinity && M.uniformN(3, 0.3) === 1, 'no uniform N where the gap does not shrink');
};
