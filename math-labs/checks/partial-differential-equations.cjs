// Checks for the PDE models (topics/partial-differential-equations.js): heat conservation and the maximum principle,
// characteristics and the three types, Fourier sine coefficients and energy, Bessel functions and their zeros.
module.exports = (M, { ok, near }) => {
  // heat: insulated ends conserve the total, fixed ends lose heat, the maximum never rises (maximum principle)
  const ins = M.heat(0.04, false), fix = M.heat(0.04, true), Q0 = M.total(ins.snaps[0]);
  near(M.total(ins.snaps[ins.snaps.length - 1]), Q0, 1e-9);
  ok(M.total(fix.snaps[fix.snaps.length - 1]) < 0.9 * Q0 && M.total(fix.snaps[200]) > M.total(fix.snaps[400]), 'held ends drain heat');
  ok([ins, fix].every((H) => { let prev = Infinity; return H.snaps.every((u) => { const mx = Math.max(...u); const good = mx <= prev + 1e-12; prev = mx; return good; }); }), 'max u never increases');
  near(ins.r, 0.4, 1e-12);
  // characteristics: the speeds solve the quadratic, and the hyperbolic and parabolic solutions satisfy the PDE and the data
  for (const [B, C] of [[0, -1], [1, -2], [-2.3, 0.5], [2, 1], [0, 0]]) {
    const K = M.classify(B, C);
    K.lam.forEach((l) => near(l * l - B * l + C, 0, 1e-9));
    ok(K.type === (Math.abs(B * B - 4 * C) < 1e-6 ? 1 : 0), `type of (${B}, ${C})`);
    const u = M.charSol(B, C), h = 1e-3;
    for (const [x, t] of [[0.3, 0.4], [-0.7, 1.1], [1.2, 0.2]]) {
      const utt = (u(x, t + h) - 2 * u(x, t) + u(x, t - h)) / (h * h), uxx = (u(x + h, t) - 2 * u(x, t) + u(x - h, t)) / (h * h);
      const utx = (u(x + h, t + h) - u(x + h, t - h) - u(x - h, t + h) + u(x - h, t - h)) / (4 * h * h);
      near(utt + B * utx + C * uxx, 0, 2e-4);
    }
    near(u(0.4, 0), M.bump(0.4), 1e-12); near((u(0.4, h) - u(0.4, -h)) / (2 * h), 0, 1e-4);
  }
  // worked example: B = 1, C = -2 gives speeds 2 and -1 and weights 1/3, 2/3
  { const u = M.charSol(1, -2); near(u(2.5, 1), M.bump(0.5) / 3 + 2 * M.bump(3.5) / 3, 1e-12); }
  // elliptic: Hadamard's solution solves the PDE, starts at eps cos kx, and grows like e^{k beta t}
  { const B = 0, C = 1, K = M.classify(B, C), u = M.charSol(B, C), h = 1e-3; ok(K.type === 2, 'Laplace is elliptic');
    near(u(0.2, 0), M.HEPS * Math.cos(M.HK * 0.2), 1e-12);
    const x = 0.3, t = 0.5, utt = (u(x, t + h) - 2 * u(x, t) + u(x, t - h)) / (h * h), uxx = (u(x + h, t) - 2 * u(x, t) + u(x - h, t)) / (h * h); near(utt + uxx, 0, 1e-5);
    near(u(0, 2), M.HEPS * Math.cosh(M.HK * 2), 1e-9); }
  // Fourier: closed-form sine coefficients against quadrature, the worked tent values, Parseval
  const simpson = (f, a, b, n = 4000) => { const hh = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * hh) * (i % 2 ? 4 : 2); return s * hh / 3; };
  for (let sh = 0; sh < 3; sh++) for (const n of [1, 2, 3, 7]) near(M.SHAPES[sh].b(n), (2 / Math.PI) * simpson((x) => M.SHAPES[sh].f(x) * Math.sin(n * x), 0, Math.PI, 8000), 2e-4);
  near(M.SHAPES[1].b(1), 0.8106, 1e-4); near(M.SHAPES[1].b(3), -0.0901, 1e-4); near(M.SHAPES[1].b(2), 0, 1e-12);
  for (let sh = 0; sh < 3; sh++) { near(simpson((x) => M.SHAPES[sh].f(x) ** 2, 0, Math.PI, 8000), M.SHAPES[sh].E0, 2e-3); ok(M.fourierE(sh, 400, 0) <= M.SHAPES[sh].E0 + 1e-9 && M.fourierE(sh, 400, 0) > 0.995 * M.SHAPES[sh].E0, `Parseval for shape ${sh}`); }
  near(M.fourierU(1, 40, 0.5, Math.PI / 2), 0.4917 - 0.001, 2e-3);
  ok([0, 0.05, 0.2, 0.6].every((t, i, a) => i === 0 || M.fourierE(0, 40, t) < M.fourierE(0, 40, a[i - 1])), 'energy decreases');
  { let mx = 0; for (let i = 0; i <= 2000; i++) mx = Math.max(mx, M.fourierU(0, 39, 0, Math.PI / 4 + 0.3 * i / 2000)); near(mx - 1, 0.0895, 0.01); }   // Gibbs overshoot, about 9% of the jump
  // heat equation satisfied by a mode sum
  { const h = 1e-4, x = 1, t = 0.1, u = (xx, tt) => M.fourierU(2, 15, tt, xx); near((u(x, t + h) - u(x, t - h)) / (2 * h), (u(x + h, t) - 2 * u(x, t) + u(x - h, t)) / (h * h), 1e-4); }
  // Bessel: published zeros, Bessel's equation, orthogonality of the radial modes
  near(M.besselZero(0, 1), 2.404825558, 1e-7); near(M.besselZero(1, 1), 3.831705970, 1e-7); near(M.besselZero(2, 1), 5.135622302, 1e-7); near(M.besselZero(0, 2), 5.520078110, 1e-7); near(M.besselZero(4, 3), 14.37253667, 1e-6);
  near(M.besselZero(1, 1) / M.besselZero(0, 1), 1.5933, 1e-4);
  for (const m of [0, 1, 3]) for (const x of [0.7, 2.9, 6.1]) { const h = 1e-3, J = (y) => M.besselJ(m, y), d1 = (J(x + h) - J(x - h)) / (2 * h), d2 = (J(x + h) - 2 * J(x) + J(x - h)) / (h * h); near(x * x * d2 + x * d1 + (x * x - m * m) * J(x), 0, 5e-5); }
  { const a = M.besselZero(0, 1), b = M.besselZero(0, 2); near(simpson((r) => M.besselJ(0, a * r) * M.besselJ(0, b * r) * r, 0, 1, 400), 0, 1e-8); }
  near(M.besselJ(0, 0), 1, 1e-12); near(M.besselJ(2, 0), 0, 1e-12);
};
