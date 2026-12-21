// Green's functions. (1) The string: G is symmetric (reciprocity) for both boundary conditions, continuous with a slope jump
// of -1 at the source, vanishes at the fixed ends and has zero slope at a free end; the integral of G against the uniform
// load is x(1 - x)/2 (fixed) and x - x^2/2 (free), against (pi/2) sin(pi x) it is sin(pi x)/(2 pi); the N-weight sum
// converges at rate 1/N^2, and is exact at x = 1/2 for even N and the uniform load. (2) The oscillator: G(0) = 0,
// G'(0+) = 1 and G solves the homogeneous equation (under, critical and over damping), the convolution with a step equals the
// closed-form step response, convolution and RK4 agree for all four forces, and the switched-on sine approaches the steady
// amplitude 1/sqrt((w0^2 - W^2)^2 + (2 zeta w0 W)^2). (3) Kernels: the heat kernel has unit mass and solves the heat
// equation; the cold-wall solution vanishes on the wall and keeps erf(s2/2 sqrt t) of its heat (0.6827 at s2 = 0.4,
// t = 0.08); the insulated-wall solution has zero normal derivative on the wall and keeps all its heat; the Laplace Green's
// function is harmonic, zero on the wall and symmetric; its normal derivative on the wall is the Poisson kernel, which
// integrates to 1.
module.exports = (M, { ok, near, values }) => {
  // 1. string
  for (const bc of [0, 1]) for (const [x, s] of [[0.2, 0.7], [0.55, 0.1], [0.9, 0.35]]) near(M.G1(x, s, bc), M.G1(s, x, bc), 1e-15);
  { const s = 0.37, h = 1e-6, d = (bc) => (M.G1(s + h, s, bc) - M.G1(s, s, bc)) / h - (M.G1(s, s, bc) - M.G1(s - h, s, bc)) / h;
    near(d(0), -1, 1e-6); near(d(1), -1, 1e-6); ok(M.G1(0, s, 0) === 0 && M.G1(1, s, 0) === 0 && M.G1(0, s, 1) === 0, 'G vanishes at the fixed ends');
    near((M.G1(1, s, 1) - M.G1(1 - h, s, 1)) / h, 0, 1e-9); }
  for (const x of [0.13, 0.5, 0.82]) {
    near(M.sagExact(x, 1, 0), (x * (1 - x)) / 2, 1e-10); near(M.sagExact(x, 1, 1), x - (x * x) / 2, 1e-10);
    near(M.sagExact(x, 2, 0), Math.sin(Math.PI * x) / (2 * Math.PI), 1e-9);
  }
  { const err = (N) => Math.abs(M.sagN(0.3, 2, N) - M.sagExact(0.3, 2)), r = err(10) / err(20); ok(r > 3.5 && r < 4.5, `the N-weight sum converges like 1/N^2 (ratio ${r.toFixed(3)})`); }
  ok([2, 4, 8, 16].every((N) => Math.abs(M.sagN(0.5, 1, N) - 0.125) < 1e-15), 'exact at the midpoint for even N and the uniform load');
  near(M.sagN(0.3, 1, 4), 0.10625, 1e-15);

  // 2. oscillator
  for (const z of [0.1, 0.6, 1, 1.4]) {
    const h = 1e-4, G = (t) => M.greenOsc(t, z), w0 = M.W0;
    near(G(0), 0, 1e-15); near((G(h) - G(0)) / h, 1, 1e-3);
    let worst = 0; for (const t of [0.3, 0.9, 2.2]) { const g2 = (G(t + h) - 2 * G(t) + G(t - h)) / (h * h), g1 = (G(t + h) - G(t - h)) / (2 * h); worst = Math.max(worst, Math.abs(g2 + 2 * z * w0 * g1 + w0 * w0 * G(t))); }
    ok(worst < 1e-4, `zeta = ${z}: G solves the homogeneous equation (residual ${worst.toExponential(1)})`);
  }
  for (const z of [0.1, 0.45]) for (const t of [0.7, 1.9, 4.2]) near(M.respConv(1, t, z, 1), M.stepClosed(t - M.T0F, z), 1e-8);
  for (const k of [0, 1, 2, 3]) {
    const z = 0.15, Wr = 0.8, rk = M.respRK(k, z, Wr);
    let worst = 0; for (const t of [0.9, 2.5, 4.4, 5.9]) worst = Math.max(worst, Math.abs(rk[Math.round(t / 0.002)][1] - M.respConv(k, t, z, Wr)));
    ok(worst < 2e-4, `force ${k}: convolution with G equals the Runge-Kutta solution (worst ${worst.toExponential(1)})`);
  }
  { const z = 0.3, Wr = 1, rk = M.respRK(3, z, Wr, 6), tail = rk.filter((p) => p[0] > 4.8).map((p) => Math.abs(p[1])), A = M.steadyAmp(z, Wr);
    ok(Math.abs(Math.max(...tail) / A - 1) < 0.01, `the switched-on sine reaches the steady amplitude ${A.toFixed(5)}`); }
  near(M.steadyAmp(0.1, 1), 1 / (2 * 0.1 * M.W0 * M.W0), 1e-15);

  // 3. kernels and images
  { let s = 0; const hh = 0.02; for (let i = -400; i <= 400; i++) for (let j = -400; j <= 400; j++) s += M.heatK(i * hh, j * hh, 0.2) * hh * hh; near(s, 1, 1e-9); }
  { const t = 0.1, x = 0.3, y = 0.5, h = 1e-3, u = (xx, yy, tt) => M.field(0, xx, yy, 0.1, 0.4, tt);
    const ut = (u(x, y, t + h) - u(x, y, t - h)) / (2 * h), lap = (u(x + h, y, t) + u(x - h, y, t) + u(x, y + h, t) + u(x, y - h, t) - 4 * u(x, y, t)) / (h * h);
    near(ut, lap, 1e-4 * Math.abs(ut) + 1e-6); }
  ok([-1, 0, 0.7].every((x) => Math.abs(M.field(0, x, 0, 0.2, 0.5, 0.1)) < 1e-15), 'cold wall: u = 0 on the wall');
  ok([-1, 0, 0.7].every((x) => Math.abs((M.field(1, x, 1e-5, 0.2, 0.5, 0.1) - M.field(1, x, -1e-5, 0.2, 0.5, 0.1)) / 2e-5) < 1e-8), 'insulated wall: zero normal derivative');
  near(M.heatLeft(0, 0.4, 0.08), 0.6826894921370859, 1e-13);
  for (const [sy, t] of [[0.4, 0.08], [0.2, 0.5], [1.1, 0.03]]) { near(M.heatNumeric(0, sy, t), M.heatLeft(0, sy, t), 1e-8); near(M.heatNumeric(1, sy, t), 1, 1e-8); }
  { const g = (x, y) => M.field(2, x, y, -0.3, 0.6, 0), h = 1e-3;
    ok([[0.4, 0.2], [-1, 1], [0.2, 1.3]].every(([x, y]) => Math.abs(g(x + h, y) + g(x - h, y) + g(x, y + h) + g(x, y - h) - 4 * g(x, y)) / (h * h) < 1e-5), 'the Laplace Green function is harmonic away from the source');
    ok([-1.2, 0, 0.9].every((x) => Math.abs(g(x, 0)) < 1e-15), 'G = 0 on the grounded wall');
    for (const x of [-0.9, -0.3, 0.5]) near(-(g(x, h) - g(x, 0)) / h * -1, M.poisson(x, -0.3, 0.6), 2e-3); }
  { const a = [0.2, 0.5], b = [-0.6, 0.9]; near(M.field(2, a[0], a[1], b[0], b[1], 0), M.field(2, b[0], b[1], a[0], a[1], 0), 1e-14); }
  { const sy = 0.4; let s = 0; const n = 200000, Lx = 4000; for (let i = 0; i < n; i++) { const x = -Lx + ((i + 0.5) * 2 * Lx) / n; s += M.poisson(x, 0, sy) * ((2 * Lx) / n); } near(s + (2 / Math.PI) * Math.atan(sy / Lx), 1, 2e-4); }
};
