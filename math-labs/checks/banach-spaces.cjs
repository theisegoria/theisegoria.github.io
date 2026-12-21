// Banach spaces. (1) Baire: for several f, eps and n the constructed g is within eps of f and every point has a difference
// quotient above n (so g lies outside the closed set E_n); the spline interpolates its knots; the nested intervals are nested,
// shrink, and avoid every fraction with denominator at most 2^k. (2) Lebesgue constants: L_0 = 1, L_1 = 1/3 + 2 sqrt 3/pi,
// L_n increasing, L_n - (4/pi^2) ln n -> 1.2703, and the continuous sign-following f_n (|f_n| <= 1) attains S_n f_n(0) -> L_n
// as the ramp width shrinks; a quadrature check of int |D_n|. (3) Hahn-Banach in l^p(R^3): the norming functional has dual norm
// 1 and attains ||x||_p; Hoelder f(y) <= ||y||_p on random y; p = 2 gives x/|x|; non-uniqueness at edges of the l^1 and l^inf balls.
module.exports = (M, { ok, near }) => {
  // 1. Baire
  { const S = M.spline([0.3, 0.62, 0.45, 0.72, 0.38, 0.55]); M.KX.forEach((x, i) => near(S.f(x), [0.3, 0.62, 0.45, 0.72, 0.38, 0.55][i], 1e-12)); }
  for (const [ys, eps, n] of [[[0.3, 0.62, 0.45, 0.72, 0.38, 0.55], 0.12, 12], [[0.1, 0.9, 0.1, 0.9, 0.1, 0.9], 0.05, 30], [[0.5, 0.5, 0.5, 0.5, 0.5, 0.5], 0.02, 60], [[0.2, 0.3, 0.8, 0.6, 0.4, 0.9], 0.3, 1]]) {
    const E = M.escape(ys, eps, n), Q = M.escapeQuotient(E, 6000), d = M.supDist(E.g, E.S.f, 20000);
    ok(d < eps, `eps=${eps}: ||g - f|| = ${d.toFixed(4)} < eps`);
    ok(Q.min > n, `n=${n}: every point escapes, min quotient ${Q.min.toFixed(2)}`);
    ok((4 * E.A) / E.P >= 2 * (n + E.Lp) - 1e-9 && E.pErr <= eps / 2, 'triangle-wave slope and polygon error as designed');
  }
  { const I = M.nested(8);
    for (let k = 1; k < I.length; k++) {
      const [a, b] = I[k], [a0, b0] = I[k - 1];
      ok(a0 < a && b < b0 && b - a <= (b0 - a0) / 3 + 1e-15, `I_${k} is nested in I_${k - 1}`);
      ok(M.fracs(2 ** k).every((o) => o.v < a || o.v > b), `I_${k} contains no fraction with denominator <= ${2 ** k}`);
    } }
  // 2. Lebesgue constants
  near(M.lebesgue(0), 1, 1e-12);
  near(M.lebesgue(1), 1 / 3 + (2 * Math.sqrt(3)) / Math.PI, 1e-12);
  { const Ls = Array.from({ length: 60 }, (_, n) => M.lebesgue(n)); ok(Ls.every((v, i) => i === 0 || v > Ls[i - 1]), 'Lebesgue constants increase'); }
  near(M.lebesgue(2000) - (4 / Math.PI ** 2) * Math.log(2000), 1.2703, 1e-3);
  { const n = 7, N = 200000; let s = 0; for (let i = 0; i < N; i++) { const t = -Math.PI + ((i + 0.5) * 2 * Math.PI) / N; s += Math.abs(M.dirichlet(n, t)); } near(s / N, M.lebesgue(n), 1e-6); }
  for (const n of [5, 20, 60]) {
    const L = M.lebesgue(n), a = M.partialAt0(n, M.signSmooth(n, 0.05)), b = M.partialAt0(n, M.signSmooth(n, 0.0005));
    ok(a < b + 1e-12 && b <= L + 1e-9 && L - b < 2e-3, `n=${n}: S_n f_n(0) increases to L_n as the ramp narrows (${a.toFixed(4)}, ${b.toFixed(4)}, ${L.toFixed(4)})`);
    const f = M.signSmooth(n, 0.05); let mx = 0; for (let i = 0; i <= 5000; i++) mx = Math.max(mx, Math.abs(f(-Math.PI + (i * 2 * Math.PI) / 5000))); ok(mx <= 1 + 1e-12, 'f_n has sup norm 1');
  }
  // the partial sum is a sum of Fourier coefficients: for f = cos(m t), S_n f(0) = 1 if m <= n and 0 otherwise
  for (const [m, n] of [[3, 5], [7, 5], [0, 2]]) near(M.partialAt0(n, (t) => Math.cos(m * t)), m <= n ? 1 : 0, 1e-9);
  // 3. Hahn-Banach
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
  for (const p of [1, 1.5, 2, 3, 4, Infinity]) for (let r = 0; r < 6; r++) {
    const x = [rnd() * 2, rnd() * 2, rnd() * 2], F = M.norming(x, p), q = M.conj(p);
    for (const f of F) {
      near(M.pnorm(f, q), 1, 1e-9); near(M.dot3(f, x), M.pnorm(x, p), 1e-9);
      for (let s = 0; s < 5; s++) { const y = [rnd(), rnd(), rnd()]; ok(M.dot3(f, y) <= M.pnorm(y, p) + 1e-12, `Hoelder for p=${p}`); }
    }
  }
  { const x = [1.2, 0.6, 0.9], f = M.norming(x, 2)[0], l = Math.hypot(...x); f.forEach((c, i) => near(c, x[i] / l, 1e-12)); }
  ok(M.norming([1.2, 0.6, 0.9], 3).length === 1 && M.norming([1, 0, 0.5], 1).length === 2 && M.norming([1.2, 1.2, 0.9], Infinity).length === 2 && M.norming([1, -1, 1], Infinity).length === 3, 'norming functionals: unique for 1 < p < inf, several at edges and corners');
};
