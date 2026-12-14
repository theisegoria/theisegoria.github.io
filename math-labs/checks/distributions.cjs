// Distributions. (1) The bump normalizing constant int exp(-1/(1-x^2)) dx = 0.443993816168079... (published value), every
// kernel has unit mass, and the pairings with closed forms: Gaussian against cos(kx) gives exp(-eps^2 k^2/2), the box
// against cos gives sin(eps)/eps, the Dirichlet kernel against exp(-x^2/2) gives erf(1/(eps sqrt 2)). The pairing with a
// test function tends to f(0) with error eps^2 m_2 f''(0)/2 + O(eps^4) (the error ratio to the prediction tends to 1), and
// the Fourier transforms psihat(eps xi) tend to 1 = deltahat. The interpolated test function passes through its values.
// (2) <H', phi> = phi(0), <|x|'', phi> = 2 phi(0), <H'', phi> = -phi'(0): the definition (-1)^k int T phi^(k) equals the
// regular part plus the point terms for every function, order, position and width; difference quotients converge at
// rate h^2. (3) The disc Green's function vanishes on the rim, is symmetric G(x, s) = G(s, x), is harmonic away from the
// pins and has -Laplacian = q/(pi a^2) inside a pin; the flux through the rim is the total source (Gauss) and zero for
// the image part; the Poisson kernel integrates to 1; u(0) = sum q ln(1/|s|)/2pi; the 1D Green's function integrates a
// constant load to x(1 - x)/2.
module.exports = (M, { ok, near, values }) => {
  // 1. kernels and mollification
  near(M.bumpConsts()[0], 0.443993816168079, 1e-12);
  for (const k of [0, 1, 2]) near(M.pair(k, 0.37, () => 1), 1, 1e-9);
  for (const [e, kk] of [[0.3, 2], [0.1, 5], [0.05, 1.5]]) near(M.pair(1, e, (x) => Math.cos(kk * x)), Math.exp((-e * e * kk * kk) / 2), 1e-9);
  for (const e of [0.7, 0.2, 0.03]) near(M.pair(2, e, Math.cos), Math.sin(e) / e, 1e-9);
  for (const e of [1, 0.4, 0.15]) near(M.pair(3, e, (x) => Math.exp((-x * x) / 2)), M.erf(1 / (e * Math.SQRT2)), 2e-6);
  near(M.erf(0.5), 0.5204998778130465, 1e-13); near(M.erf(2), 0.9953222650189527, 1e-13); near(M.erf(3.5), 0.9999992569016276, 1e-13);
  const f = M.testFn([0.3, 0.85, 1.1, 0.5, -0.45]);
  ok(M.NODES.every((x, i) => Math.abs(f(x) - [0.3, 0.85, 1.1, 0.5, -0.45][i]) < 1e-12) && Math.abs(f(2.4)) < 1e-12, 'the test function interpolates its five values and vanishes at the anchors');
  for (const k of [0, 1, 2]) {
    const e = 0.04, ratio = (M.pair(k, e, f) - f(0)) / (M.predicted(k, e, f) - f(0));
    ok(Math.abs(ratio - 1) < 0.01, `kernel ${k}: error is eps^2 m_2 f''(0)/2 to leading order (ratio ${ratio})`);
  }
  ok(Math.abs(M.pair(3, 0.05, f) - f(0)) < 1e-6 && Math.abs(M.pair(3, 1, f) - f(0)) > 0.1, 'the Dirichlet kernel converges in the sense of distributions');
  // no pointwise limit: phi_eps(0.5) for the Dirichlet kernel keeps taking values near +-2/pi
  { let mx = -1, mn = 1; for (let e = 0.02; e < 0.03; e += 1e-5) { const y = M.phiEps(3, e, 0.5); mx = Math.max(mx, y); mn = Math.min(mn, y); } ok(mx > 0.63 && mn < -0.63, 'the Dirichlet kernel does not converge pointwise at x = 0.5'); }
  near(M.psiHat(0, 0), 1, 1e-12);
  { const xi = 3.1, num = M.simpson((x) => M.psi(0, x) * Math.cos(xi * x), -1, 1, 4000); near(M.psiHat(0, xi), num, 1e-9); }
  ok([0, 1, 2].every((k) => Math.abs(M.phiHat(k, 0.002, 30) - 1) < 2e-3) && [0, 1, 2].every((k) => Math.abs(M.phiHat(k, 1, 30) - 1) > 0.5), 'phihat_eps -> 1 = deltahat');
  // 2. distributional derivatives
  const ph = M.bumpTest(0.3, 1.2);
  near(M.pairDef(M.dist(0), 1, ph), ph.f(0), 1e-9);
  near(M.pairDef(M.dist(1), 2, ph), 2 * ph.f(0), 1e-9);
  near(M.pairDef(M.dist(0), 2, ph), -ph.d1(0), 1e-8);
  near(M.pairDef(M.dist(3), 2, ph), ph.f(0), 1e-9);
  { let worst = 0; for (const fn of [0, 1, 2, 3]) for (const k of [1, 2]) for (const [c, w] of [[0, 1], [-0.7, 0.8], [1.1, 1.9], [0.45, 0.5]]) for (const [J, a] of [[1, 0.5], [-1.3, -0.4]]) { const Tm = M.dist(fn, J, a), b = M.bumpTest(c, w); worst = Math.max(worst, Math.abs(M.pairDef(Tm, k, b) - M.pairDer(Tm, k, b).total)); } ok(worst < 1e-7, `integration by parts matches the computed derivative (worst ${worst})`); }
  { const Tm = M.dist(0), e1 = Math.abs(M.pairDiff(Tm, 1, 0.2, ph) - ph.f(0)), e2 = Math.abs(M.pairDiff(Tm, 1, 0.1, ph) - ph.f(0)); ok(e1 / e2 > 3.6 && e1 / e2 < 4.4, `difference quotients of H converge at rate h^2 (ratio ${e1 / e2})`); }
  { const Tm = M.dist(2, -1.2, 0.3), b = M.bumpTest(0.1, 1.5); near(M.pairDiff(Tm, 2, 0.01, b), M.pairDer(Tm, 2, b).total, 2e-4); }
  // 3. the disc Green's function
  const src = [{ x: -0.4, y: 0.16, q: 1 }, { x: 0.42, y: -0.26, q: -0.6 }, { x: 0.1, y: 0.55, q: 0.8 }];
  ok(M.rimMax(src, 0) < 1e-12 && M.rimMax(src, 1) > 0.01, 'the Green potential vanishes on the rim; the free-space part does not');
  near(M.rimFlux(src, 0), 1.2, 1e-10); near(M.rimFlux(src, 1), 1.2, 1e-10); near(M.rimFlux(src, 2), 0, 1e-10);
  near(M.potential(0, 0, src), M.centerValue(src), 1e-12);
  { const a = { x: 0.3, y: -0.5 }, b = { x: -0.62, y: 0.21 }; near(M.potential(b.x, b.y, [{ ...a, q: 1 }]), M.potential(a.x, a.y, [{ ...b, q: 1 }]), 1e-12); }
  { const g = (x, y) => M.potential(x, y, src); ok([[0.2, 0.1], [-0.7, -0.5], [0.6, 0.6]].every(([x, y]) => Math.abs(M.laplacian(g, x, y)) < 1e-4), 'harmonic away from the sources');
    near(-M.laplacian(g, src[0].x + 0.01, src[0].y), 1 / (Math.PI * M.APIN ** 2), 1e-2 / (Math.PI * M.APIN ** 2)); }
  for (const s of [[0, 0], [0.5, 0.2], [-0.8, 0.1]]) { let t = 0; const n = 2000; for (let i = 0; i < n; i++) t += M.poissonKernel(s[0], s[1], (2 * Math.PI * i) / n); near((t * 2 * Math.PI) / n, 1, 1e-10); }
  // 1D Green's function: -u'' = 1 gives u = x(1 - x)/2
  values([0.2, 0.5, 0.9].map((x) => Math.round(M.simpson((s) => M.green1(x, s), 0, x, 200) * 1e9 + M.simpson((s) => M.green1(x, s), x, 1, 200) * 1e9)), [0.2, 0.5, 0.9].map((x) => Math.round((x * (1 - x)) / 2 * 1e9)));
};
