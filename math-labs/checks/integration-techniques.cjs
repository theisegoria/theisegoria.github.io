// Techniques of integration. (1) Every strip keeps its area, the strips tend to the exact value, and the value agrees with Simpson's
// rule on the original integrand, also after u has turned back. (2) The two pieces fill the rectangle, against Simpson's rule.
// (3) The pieces add up to the fraction, their integrals differentiate back, A + B = 1, and the pieces have the right limit at d = 0.
// (4) The catenary has the asked sag, its length agrees with quadrature, chords fall short by about 1/n^2. All worked examples.
module.exports = (M, { ok, near }) => {
  const simpson = (f, a, b, n = 2000) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return (s * h) / 3; };
  M.SUB.forEach((S, k) => { for (const b of [0.6, 1.5, 2.4, 3.1]) {
    const f = (x) => S.f(S.g(x)) * S.dg(x), ex = S.F(S.g(b)); near(simpson(f, 0, b), ex, 2e-5);
    for (const n of [2, 10, 24]) for (const s of M.strips(k, b, n)) { near((s.x1 - s.x0) * s.hx, (s.u1 - s.u0) * s.hu, 1e-9); near(f(s.c), s.hx, 1e-9); ok(s.c >= s.x0 - 1e-9 && s.c <= s.x1 + 1e-9, 'height read inside the strip'); }
    near(M.strips(k, b, 2000).reduce((a, s) => a + s.area, 0), ex, 2e-4); } });
  near(M.SUB[0].F(2.25), 0.8946, 5e-5);
  M.PARTS.forEach((P) => { near(P.u(0), 0, 1e-12); for (const b of [0.4, 1.5, 3]) { near(simpson((x) => P.u(x) * P.dv(x), 0, b), P.I(b), 1e-9); near(simpson((x) => P.v(x) * P.du(x), 0, b), P.J(b), 1e-9); near(P.I(b) + P.J(b), P.u(b) * P.v(b), 1e-12); for (const [g, d] of [[P.u, P.du], [P.v, P.dv]]) near((g(b + 1e-5) - g(b - 1e-5)) / 2e-5, d(b), 1e-8); } });
  { const b = 1.5; near(b * Math.sin(b), 1.4962, 5e-5); near(1 - Math.cos(b), 0.9293, 5e-5); near(M.PARTS[0].I(b), 0.5670, 5e-5); near(simpson(Math.log, 1, 3), 3 * Math.log(3) - 3 + 1, 1e-9); }
  for (const d of [4, 1, 0.05, 0, -0.05, -1, -4]) for (const c of [-3, -0.5, 0, 2]) { const P = M.pieces(c, d); for (const x of [-4.3, -2.9, 0.7, 2.6, 4.9]) { near(P.p[0](x) + P.p[1](x), M.ratio(x, c, d), 1e-9); for (const j of [0, 1]) near((P.P[j](x + 1e-5) - P.P[j](x - 1e-5)) / 2e-5, P.p[j](x), 1e-5); } if (P.kind === 0) near(P.A + P.B, 1, 1e-9); }
  { const f = (x) => (x + 5) / ((x - 1) * (x + 2)); for (const x of [2, 3.3, -5]) near(f(x), 2 / (x - 1) - 1 / (x + 2), 1e-12); near(simpson(f, 2, 4), Math.log(6), 1e-9); near(Math.log(6), 1.7918, 5e-5); near(2 * Math.log(3) - Math.log(6 / 4), Math.log(6), 1e-12); }
  { const x = 3, a = M.pieces(0.5, 1e-6), b = M.pieces(0.5, 0); near(a.p[0](x) + a.p[1](x), b.p[0](x) + b.p[1](x), 1e-6); }
  for (const s of [0.04, 0.3, 0.54, 0.8]) { const a = M.catenary(s); near(-M.hang(a, 0), s, 1e-9); near(M.hang(a, 1), 0, 1e-12); near(simpson((x) => Math.hypot(1, Math.sinh(x / a)), -1, 1), M.chainLen(a), 1e-9); let prev = 0; for (let n = 1; n <= 16; n *= 2) { const L = M.chordLen(a, n); ok(L > prev && L < M.chainLen(a), 'chords grow towards the chain'); prev = L; } const e = (n) => M.chainLen(a) - M.chordLen(a, n); near(e(8) / e(16), 4, 0.06); }
  near(Math.cosh(1) - 1, 0.543, 5e-4); near(M.chainLen(1), 2.3504, 5e-5); near(M.chordLen(1, 4), 2.3322, 5e-5); near(M.chordLen(1, 8), 2.3459, 5e-5); near((M.chainLen(1) - M.chordLen(1, 4)) * 1000, 18, 0.5); near((M.chainLen(1) - M.chordLen(1, 8)) * 1000, 4.5, 0.05);
};
