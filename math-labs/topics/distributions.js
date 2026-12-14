'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const PI = Math.PI, TAU = 2 * PI;

  /* ---------------- models (no DOM) ----------------
   * 1. Mollifiers. A kernel psi of unit mass is rescaled to phi_eps(x) = psi(x/eps)/eps: a smooth compactly supported
   *    bump, the Gaussian, the box, and the Dirichlet kernel sin(x)/(pi x). The pairing <phi_eps, f> with a test function
   *    tends to f(0) as eps -> 0 (convergence in the sense of distributions), with error eps^2 m_2 f''(0)/2 + O(eps^4) for
   *    kernels with a finite second moment m_2. The Fourier transform of phi_eps is psihat(eps xi), which tends to the
   *    constant 1, the transform of the delta. The test function is a sum of seven Gaussians interpolating the reader's
   *    five values (and zero at x = +-2.4), so it lies in the Schwartz class.
   * 2. Distributional derivatives. <T', phi> := -<T, phi'> and <T'', phi> := <T, phi''>, computed by quadrature split at
   *    the jumps and kinks of T, against the derivative written as a regular part plus point terms c delta_a + d delta'_a,
   *    with <delta'_a, phi> = -phi'(a). Difference quotients D_h T converge to T' in the same sense.
   * 3. Green's functions. -Laplacian u = sum q_j delta_{s_j} on the unit disc with u = 0 on the rim: the free-space
   *    potential -(q/2pi) ln|x - s| plus the image correction (q/2pi) ln(|s| |x - s*|), s* = s/|s|^2. Each source is a pin of
   *    radius APIN carrying a uniform load (the exact potential of a uniform disc inside it), so heights stay finite; outside
   *    the pins the field is exactly that of point sources. The outward flux of -grad u through the rim is sum q_j (Gauss).
   *    In one dimension, -u'' = delta_s on [0, 1] with u(0) = u(1) = 0 has G(x, s) = x(1 - s) for x <= s, s(1 - x) after.
   */
  // composite Simpson; the end points are nudged inward so a jump at an end point takes its one-sided value
  const simpson = (g, a, b, n) => {
    if (!(b > a)) return 0;
    n = Math.max(2, n + (n % 2));
    const h = (b - a) / n, e = 1e-11 * (1 + Math.abs(a) + Math.abs(b));
    let s = g(a + e) + g(b - e);
    for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * g(a + i * h);
    return (s * h) / 3;
  };
  const integrate = (g, a, b, breaks = [], n = 400) => {
    const pts = [a, ...breaks.filter((x) => x > a && x < b).sort((p, q) => p - q), b];
    let s = 0;
    for (let i = 0; i + 1 < pts.length; i++) s += simpson(g, pts[i], pts[i + 1], Math.max(8, Math.ceil((n * (pts[i + 1] - pts[i])) / (b - a))));
    return s;
  };
  function solve(A, b) {
    const n = b.length, M = A.map((r, i) => [...r, b[i]]);
    for (let c = 0; c < n; c++) {
      let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      [M[c], M[p]] = [M[p], M[c]];
      for (let r = c + 1; r < n; r++) { const m = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= m * M[c][k]; }
    }
    const x = Array(n).fill(0);
    for (let r = n - 1; r >= 0; r--) { let s = M[r][n]; for (let k = r + 1; k < n; k++) s -= M[r][k] * x[k]; x[r] = s / M[r][r]; }
    return x;
  }
  const erf = (x) => { // Abramowitz and Stegun 7.1.26 is too coarse for checks; use the series and continued fraction
    const s = Math.sign(x); x = Math.abs(x);
    if (x < 3) { let t = x, sum = x; for (let n = 1; n < 80; n++) { t *= (-x * x) / n; sum += t / (2 * n + 1); } return (s * 2 * sum) / Math.sqrt(PI); }
    let f = 0; for (let n = 60; n >= 1; n--) f = n / 2 / (x + f);
    return s * (1 - Math.exp(-x * x) / Math.sqrt(PI) / (x + f));
  };

  /* ---- 1. kernels ---- */
  const BUMP = (t) => (Math.abs(t) < 1 ? Math.exp(-1 / (1 - t * t)) : 0);
  let BC = 0, BM2 = 0;
  const bumpConsts = () => { if (!BC) { BC = simpson(BUMP, -1, 1, 4000); BM2 = simpson((t) => t * t * BUMP(t), -1, 1, 4000) / BC; } return [BC, BM2]; };
  const psi = (k, t) => (k === 0 ? BUMP(t) / bumpConsts()[0] : k === 1 ? Math.exp(-t * t / 2) / Math.sqrt(TAU) : k === 2 ? (Math.abs(t) <= 1 ? 0.5 : 0) : Math.abs(t) < 1e-8 ? 1 / PI : Math.sin(t) / (PI * t));
  const phiEps = (k, eps, x) => psi(k, x / eps) / eps;
  const secondMoment = (k) => [bumpConsts()[1], 1, 1 / 3, Infinity][k];
  const supportHalf = (k, eps) => [eps, Infinity, eps, Infinity][k];
  const bumpHat = (xi) => simpson((t) => BUMP(t) * Math.cos(xi * t), -1, 1, 400 + Math.ceil(12 * Math.abs(xi))) / bumpConsts()[0];
  // Fourier transform psihat(xi) = int psi(x) e^{-i xi x} dx (all kernels are even); phihat_eps(xi) = psihat(eps xi)
  const psiHat = (k, xi) => { xi = Math.abs(xi); if (k === 1) return Math.exp(-xi * xi / 2); if (k === 2) return xi < 1e-8 ? 1 : Math.sin(xi) / xi; if (k === 3) return xi < 1 ? 1 : xi === 1 ? 0.5 : 0; return bumpHat(xi); };
  const phiHat = (k, eps, xi) => psiHat(k, eps * xi);

  /* ---- the test function: Gaussian interpolation through five values, zero anchors at +-2.4 ---- */
  const NODES = [-1.6, -0.8, 0, 0.8, 1.6], ANCH = [-2.4, ...NODES, 2.4], SW = 0.55;
  function testFn(Y) {
    const X = ANCH, n = X.length, g = (x, c) => Math.exp(-((x - c) ** 2) / (2 * SW * SW));
    const a = solve(X.map((xi) => X.map((xj) => g(xi, xj))), [0, ...Y, 0]);
    const f = (x) => { let s = 0; for (let k = 0; k < n; k++) s += a[k] * g(x, X[k]); return s; };
    f.d2 = (x) => { let s = 0; for (let k = 0; k < n; k++) { const d = x - X[k]; s += a[k] * (d * d / SW ** 4 - 1 / SW ** 2) * g(x, X[k]); } return s; };
    f.coef = a; f.centers = X; f.s = SW;
    return f;
  }
  // <phi_eps, f>
  function pair(k, eps, f) {
    if (k === 3) { const R = 7; return simpson((x) => phiEps(3, eps, x) * f(x), -R, R, Math.max(2400, Math.ceil((2 * R) / (eps * 0.16)))); }
    if (k === 1) return simpson((t) => psi(1, t) * f(eps * t), -9, 9, 900);
    return simpson((t) => psi(k, t) * f(eps * t), -1, 1, 400);
  }
  const predicted = (k, eps, f) => f(0) + 0.5 * secondMoment(k) * eps * eps * f.d2(0);

  /* ---- 2. distributional derivatives ---- */
  // the bump test function of height 1, centre c, half-width w, with its first two derivatives
  function bumpTest(c, w) {
    const g = (x) => {
      const t = (x - c) / w; if (Math.abs(t) >= 1) return [0, 0, 0];
      const u = 1 - t * t, p = Math.exp(1 - 1 / u), g1 = (-2 * t) / (u * u), g2 = -2 / (u * u) - (8 * t * t) / (u * u * u);
      return [p, (p * g1) / w, (p * (g1 * g1 + g2)) / (w * w)];
    };
    return { c, w, lo: c - w, hi: c + w, f: (x) => g(x)[0], d1: (x) => g(x)[1], d2: (x) => g(x)[2] };
  }
  // T, its break points, and for k = 1, 2 the regular part and the point terms {at, c (delta), d (delta')}
  function dist(fn, J = 1, a = 0.5) {
    if (fn === 0) return { T: (x) => (x > 0 ? 1 : 0), br: [0], reg: [null, () => 0, () => 0], pts: [null, [{ at: 0, c: 1, d: 0 }], [{ at: 0, c: 0, d: 1 }]] };
    if (fn === 1) return { T: Math.abs, br: [0], reg: [null, (x) => Math.sign(x), () => 0], pts: [null, [], [{ at: 0, c: 2, d: 0 }]] };
    if (fn === 2) return { T: (x) => 0.5 * Math.sin(1.5 * x) + (x > a ? J : 0), br: [a], reg: [null, (x) => 0.75 * Math.cos(1.5 * x), (x) => -1.125 * Math.sin(1.5 * x)], pts: [null, [{ at: a, c: J, d: 0 }], [{ at: a, c: 0, d: J }]] };
    return { T: (x) => Math.max(x, 0), br: [0], reg: [null, (x) => (x > 0 ? 1 : 0), () => 0], pts: [null, [], [{ at: 0, c: 1, d: 0 }]] };
  }
  // <T^(k), phi> by the definition (-1)^k int T phi^(k)
  const pairDef = (Tm, k, ph) => (k === 1 ? -1 : 1) * integrate((x) => Tm.T(x) * (k === 1 ? ph.d1(x) : ph.d2(x)), ph.lo, ph.hi, Tm.br, 1600);
  // the same number from the derivative computed by hand: regular part plus point terms
  const pairDer = (Tm, k, ph) => {
    const reg = integrate((x) => Tm.reg[k](x) * ph.f(x), ph.lo, ph.hi, Tm.br, 1600);
    let pt = 0; for (const p of Tm.pts[k]) pt += p.c * ph.f(p.at) - p.d * ph.d1(p.at);
    return { reg, pt, total: reg + pt };
  };
  // difference quotients (central) and their pairing with phi
  const diffQ = (Tm, k, h, x) => (k === 1 ? (Tm.T(x + h / 2) - Tm.T(x - h / 2)) / h : (Tm.T(x + h) - 2 * Tm.T(x) + Tm.T(x - h)) / (h * h));
  const pairDiff = (Tm, k, h, ph) => {
    const E = k === 1 ? (x) => (ph.f(x - h / 2) - ph.f(x + h / 2)) / h : (x) => (ph.f(x - h) - 2 * ph.f(x) + ph.f(x + h)) / (h * h);
    const r = k === 1 ? h / 2 : h;
    return integrate((x) => Tm.T(x) * E(x), ph.lo - r, ph.hi + r, Tm.br, 2000);
  };

  /* ---- 3. Green's functions ---- */
  const APIN = 0.035, SMIN = 0.04, SMAX = 0.85;
  // potential of a pin of radius APIN carrying total load q uniformly: -(q/2pi) ln r outside, a paraboloid inside
  const pin = (r, q) => (r >= APIN ? (-q * Math.log(r)) / TAU : (-q * (Math.log(APIN) - 0.5 * (1 - (r * r) / (APIN * APIN)))) / TAU);
  const imageOf = (x, y) => { const r2 = x * x + y * y; return r2 < 1e-18 ? null : [x / r2, y / r2]; };
  const corr = (X, Y, sx, sy, q) => { const im = imageOf(sx, sy); return im ? (q * Math.log(Math.hypot(sx, sy) * Math.hypot(X - im[0], Y - im[1]))) / TAU : 0; };
  // mode 0: grounded rim (Green's function), 1: free-space part only, 2: image correction only
  const potential = (X, Y, src, mode = 0) => {
    let u = 0;
    for (const s of src) { if (mode !== 2) u += pin(Math.hypot(X - s.x, Y - s.y), s.q); if (mode !== 1) u += corr(X, Y, s.x, s.y, s.q); }
    return u;
  };
  // outward flux of -grad u through the unit circle, by the trapezoid rule (spectrally accurate for periodic data)
  const rimFlux = (src, mode = 0, n = 720) => {
    let s = 0;
    for (let i = 0; i < n; i++) {
      const t = (TAU * i) / n, X = Math.cos(t), Y = Math.sin(t);
      for (const p of src) {
        if (mode !== 2) { const dx = X - p.x, dy = Y - p.y; s += (-p.q / TAU) * (dx * X + dy * Y) / (dx * dx + dy * dy); }
        const im = mode !== 1 ? imageOf(p.x, p.y) : null;
        if (im) { const dx = X - im[0], dy = Y - im[1]; s += (p.q / TAU) * (dx * X + dy * Y) / (dx * dx + dy * dy); }
      }
    }
    return (-s * TAU) / n;
  };
  const rimMax = (src, mode = 0, n = 360) => { let m = 0; for (let i = 0; i < n; i++) { const t = (TAU * i) / n; m = Math.max(m, Math.abs(potential(Math.cos(t), Math.sin(t), src, mode))); } return m; };
  const centerValue = (src) => src.reduce((s, p) => s + (p.q * Math.log(1 / Math.hypot(p.x, p.y))) / TAU, 0);
  const poissonKernel = (sx, sy, t) => (1 - sx * sx - sy * sy) / (TAU * ((Math.cos(t) - sx) ** 2 + (Math.sin(t) - sy) ** 2));
  const laplacian = (fn, X, Y, h = 1e-3) => (fn(X + h, Y) + fn(X - h, Y) + fn(X, Y + h) + fn(X, Y - h) - 4 * fn(X, Y)) / (h * h);
  const green1 = (x, s) => (x <= s ? x * (1 - s) : s * (1 - x));

  const M = { simpson, integrate, solve, erf, BUMP, bumpConsts, psi, phiEps, secondMoment, supportHalf, psiHat, phiHat, NODES, testFn, pair, predicted,
    bumpTest, dist, pairDef, pairDer, diffQ, pairDiff, APIN, SMIN, SMAX, pin, imageOf, corr, potential, rimFlux, rimMax, centerValue, poissonKernel, laplacian, green1 };
  (window.LabModels = window.LabModels || {}).distributions = M;

  /* ================= 1. mollifiers: bumps that converge to the delta ================= */
  const fm = (x, d = 4) => L.fmt(x, d);
  const KN = [[tx`smooth bump`, tx`滑らかな山`], [tx`Gaussian`, tx`ガウス関数`], [tx`box`, tx`箱型`], [tx`Dirichlet kernel`, tx`ディリクレ核`]];
  const KTEX = [tx`\varphi_\varepsilon(x)=\frac{1}{c\,\varepsilon}\,e^{-1/(1-x^2/\varepsilon^2)}`, tx`\varphi_\varepsilon(x)=\frac{e^{-x^2/2\varepsilon^2}}{\sqrt{2\pi}\,\varepsilon}`, tx`\varphi_\varepsilon(x)=\frac{1}{2\varepsilon}\mathbf 1_{|x|\le\varepsilon}`, tx`\varphi_\varepsilon(x)=\frac{\sin(x/\varepsilon)}{\pi x}`];
  const DEFY = [0.3, 0.85, 1.1, 0.5, -0.45];
  const LOGE = [Math.log10(0.02), 0];
  D['dist-mollifier'] = {
    render(ctx, v) {
      const st = ctx.state, k = clamp(Math.round(v.ker), 0, 3), eps = clamp(v.eps, 0.02, 1);
      if (!st.Y) st.Y = DEFY.slice();
      const f = testFn(st.Y), f0 = f(0), val = pair(k, eps, f);
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);

      // A: the test function, with handles
      L.setText(L.h('p', 'lab-cap', c1), T(tx`A test function \(f\): drag the five handles to reshape it. It is a sum of seven Gaussians, so it is smooth and decays faster than any power. The orange band is where \(\varphi_\varepsilon\) puts ${k === 1 ? 'almost all' : 'all'} of its mass${k === 3 ? ' (the Dirichlet kernel has no such band: its mass is spread over the whole line with oscillating sign)' : ''}.`,
        tx`テスト関数 \(f\) です。5 つのハンドルをドラッグして形を変えられます。7 個のガウス関数の和なので、滑らかで、どんなべきよりも速く減衰します。オレンジの帯は \(\varphi_\varepsilon\) が質量の${k === 1 ? 'ほぼすべて' : 'すべて'}を置いている範囲です${k === 3 ? '（ディリクレ核にはそのような帯がありません。質量は符号を変えながら直線全体に広がっています）' : ''}。`));
      const xs = L.sample(-3, 3, 361, (x) => [x, f(x)]), ys = xs.map((p) => p[1]);
      const ya = [Math.min(-0.8, Math.min(...ys) - 0.25), Math.max(1.6, Math.max(...ys) + 0.35)];
      const fa = L.fig(L.h('div', '', c1), { x: [-3, 3], y: ya, aspect: 0.5, maxH: 250, xlabel: tx`\(x\)`, ylabel: tx`\(f(x)\)` });
      fa.hline(0, { c: 'muted', w: 1, dash: false, layer: 'under' });
      const band = supportHalf(k, eps) < 10 ? supportHalf(k, eps) : k === 1 ? 3 * eps : 0;
      if (band > 0) fa.rect(-band, ya[0], 2 * band, ya[1] - ya[0], { c: 'c2', fill: 'c2', fo: 0.16, nostroke: true, layer: 'under' });
      fa.area(xs, { c: 'c1', fo: 0.08 });
      fa.line(xs, { c: 'c1', w: 2.4 });
      fa.text(0, f0, tx`\(f(0)\)`, { anchor: 'start', dx: 11, dy: -12, small: true, layer: 'main' });
      NODES.forEach((X, i) => fa.handle(X, st.Y[i], { c: i === 2 ? 'hl' : 'c1', axis: 'y', bounds: [X, X, -1.3, 1.5], label: T(`test function value at x = ${X}`, `x = ${X} でのテスト関数の値`), onDrag: (_, y) => { const yy = clamp(Math.round(y * 20) / 20, -1.3, 1.5); if (yy !== st.Y[i]) { st.Y[i] = yy; ctx.redraw(); } } }));

      // B: the kernel and the product
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The kernel \(\varphi_\varepsilon\) (orange) at \(\varepsilon=${fm(eps, 2)}\) and the product \(\varphi_\varepsilon f\) (shaded, warm where positive). The shaded area is the pairing \(\langle\varphi_\varepsilon,f\rangle\). The vertical scale changes with \(\varepsilon\): the peak is \(${fm(k === 3 ? 1 / (PI * eps) : psi(k, 0) / eps, 3)}\).`,
        tx`\(\varepsilon=${fm(eps, 2)}\) での核 \(\varphi_\varepsilon\)（オレンジ）と積 \(\varphi_\varepsilon f\)（網かけ、正の部分は暖色）です。網かけの面積が対 \(\langle\varphi_\varepsilon,f\rangle\) です。縦の目盛は \(\varepsilon\) とともに変わり、山の高さは \(${fm(k === 3 ? 1 / (PI * eps) : psi(k, 0) / eps, 3)}\) です。`));
      const NS = 2401, ker = L.sample(-3, 3, NS, (x) => [x, phiEps(k, eps, x)]), prod = ker.map(([x, y]) => [x, y * f(x)]);
      const all = ker.concat(prod).map((p) => p[1]), hi = Math.max(...all), lo = Math.min(...all), span = hi - Math.min(0, lo);
      const fb = L.fig(L.h('div', '', c1), { x: [-3, 3], y: [Math.min(0, lo) - 0.08 * span, hi + 0.12 * span], aspect: 0.5, maxH: 250, xlabel: tx`\(x\)`, ticksY: [[0, '0'], [hi, fm(hi, 2)]] });
      fb.hline(0, { c: 'muted', w: 1, dash: false, layer: 'under' });
      fb.area(prod.map(([x, y]) => [x, Math.max(0, y)]), { c: 'pos', fo: 0.42 });
      fb.area(prod.map(([x, y]) => [x, Math.min(0, y)]), { c: 'neg', fo: 0.42 });
      fb.line(ker, { c: 'c2', w: 1.9 });

      // C: convergence of the pairing
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The pairing \(\langle\varphi_\varepsilon,f\rangle\) against \(\varepsilon\) on a log scale: it tends to \(f(0)\) (gold), which is what \(\varphi_\varepsilon\to\delta\) means. ${k === 3 ? tx`The Dirichlet kernel has no second moment, and the approach is through oscillations.` : tx`The dashed curve is the second-order prediction \(f(0)+\tfrac12 m_2\varepsilon^2 f''(0)\) with \(m_2=\int x^2\psi\,dx\).`}`,
        tx`対 \(\langle\varphi_\varepsilon,f\rangle\) を \(\varepsilon\) の対数目盛に対して描いています。値は \(f(0)\)（金色）に近づき、これが \(\varphi_\varepsilon\to\delta\) の意味です。${k === 3 ? tx`ディリクレ核には 2 次モーメントがなく、振動しながら近づきます。` : tx`破線は 2 次の予測 \(f(0)+\tfrac12 m_2\varepsilon^2 f''(0)\) で、\(m_2=\int x^2\psi\,dx\) です。`}`));
      const NE = k === 3 ? 70 : 60, curve = L.seq(NE, (i) => { const le = LOGE[0] + ((LOGE[1] - LOGE[0]) * i) / (NE - 1); return [le, pair(k, 10 ** le, f)]; });
      const pred = k === 3 ? [] : L.sample(LOGE[0], LOGE[1], 80, (le) => [le, predicted(k, 10 ** le, f)]);
      const cy = curve.map((p) => p[1]).concat([f0]), py = pred.map((p) => p[1]).filter((y) => Math.abs(y - f0) < 3 * (Math.max(...cy) - Math.min(...cy) + 0.05));
      const cmin = Math.min(...cy, ...py), cmax = Math.max(...cy, ...py), pad = 0.12 * (cmax - cmin + 0.05);
      const fc = L.fig(L.h('div', '', c2), { x: LOGE, y: [cmin - pad, cmax + 2.4 * pad], aspect: 0.55, maxH: 270, xlabel: tx`\(\varepsilon\)`, ylabel: tx`\(\langle\varphi_\varepsilon,f\rangle\)`, ticksX: [[Math.log10(0.02), '0.02'], [Math.log10(0.05), '0.05'], [-1, '0.1'], [Math.log10(0.2), '0.2'], [Math.log10(0.5), '0.5'], [0, '1']] });
      fc.hline(f0, { c: 'hl', w: 1.8, dash: '6 4', layer: 'under' });
      if (pred.length) fc.line(pred.filter((p) => p[1] > cmin - pad && p[1] < cmax + pad), { c: 'muted', w: 1.6, dash: '5 4' });
      fc.line(curve, { c: 'c3', w: 2.4 });
      fc.dot(Math.log10(eps), val, { c: 'hl', r: 6, layer: 'main' });
      fc.text(LOGE[0] + 0.1, f0, tx`\(f(0)\)`, { anchor: 'start', dy: -9, small: true, layer: 'main' });
      fc.handle(Math.log10(eps), val, { c: 'hl', axis: 'x', bounds: [LOGE[0], LOGE[1], cmin - pad, cmax + 2.4 * pad], label: T('width epsilon', '幅 ε'), onDrag: (x) => ctx.set('eps', Math.round(10 ** x * 100) / 100) });

      // D: Fourier transforms
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The Fourier transform \(\hat\varphi_\varepsilon(\xi)=\hat\psi(\varepsilon\xi)\), with \(\hat f(\xi)=\int f(x)e^{-i\xi x}dx\). As \(\varepsilon\to0\) it flattens toward the constant \(1\): the Fourier transform of \(\delta\) is \(\hat\delta=1\), every frequency in equal measure.`,
        tx`フーリエ変換 \(\hat\varphi_\varepsilon(\xi)=\hat\psi(\varepsilon\xi)\) です（\(\hat f(\xi)=\int f(x)e^{-i\xi x}dx\)）。\(\varepsilon\to0\) とともに定数 \(1\) へ平らになっていきます。\(\delta\) のフーリエ変換は \(\hat\delta=1\) で、すべての周波数を同じ重みで含みます。`));
      const XM = 40, fd = L.fig(L.h('div', '', c2), { x: [-XM, XM], y: [-0.32, 1.25], aspect: 0.42, maxH: 220, xlabel: tx`\(\xi\)`, ylabel: tx`\(\hat\varphi_\varepsilon(\xi)\)` });
      fd.hline(0, { c: 'muted', w: 1, dash: false, layer: 'under' });
      fd.hline(1, { c: 'hl', w: 1.8, dash: '6 4', layer: 'under' });
      if (k === 3) { const c = 1 / eps; fd.line(c < XM ? [[-XM, 0], [-c, 0], [-c, 1], [c, 1], [c, 0], [XM, 0]] : [[-XM, 1], [XM, 1]], { c: 'c4', w: 2.4 }); }
      else fd.line(L.sample(-XM, XM, 481, (xi) => [xi, phiHat(k, eps, xi)]), { c: 'c4', w: 2.4 });
      fd.text(XM, 1, tx`\(\hat\delta=1\)`, { anchor: 'end', dx: -6, dy: -9, small: true, layer: 'main' });

      L.legend(ctx.host, [
        { c: 'c1', label: tx`\(f\)` }, { c: 'c2', label: T(tx`kernel \(\varphi_\varepsilon\)`, tx`核 \(\varphi_\varepsilon\)`) },
        { c: 'pos', kind: 'fill', label: tx`\(\varphi_\varepsilon f\)` }, { c: 'c3', label: tx`\(\langle\varphi_\varepsilon,f\rangle\)` },
        { c: 'c4', label: tx`\(\hat\varphi_\varepsilon\)` }, { c: 'hl', dash: true, label: T(tx`limits \(f(0)\) and \(\hat\delta=1\)`, tx`極限 \(f(0)\) と \(\hat\delta=1\)`) },
      ]);
      const far = phiEps(k, eps, 0.5);
      ctx.readout([
        { k: T('kernel', '核'), v: `\\(${KTEX[k]}\\)` },
        { k: tx`\(\langle\varphi_\varepsilon,f\rangle\)`, v: fm(val, 5), tone: 'key' },
        { k: tx`\(f(0)=\langle\delta,f\rangle\)`, v: fm(f0, 5) },
        { k: T('error', '誤差'), v: fm(val - f0, 3), tone: Math.abs(val - f0) < 0.01 ? 'good' : 'warn' },
        { k: tx`\(\varphi_\varepsilon(0)\)`, v: fm(phiEps(k, eps, 0), 4) },
        { k: tx`\(\varphi_\varepsilon(0.5)\)`, v: fm(far, 4) },
      ], k === 3
        ? T(tx`Convergence in the sense of distributions without pointwise convergence: \(\varphi_\varepsilon(0.5)=\sin(0.5/\varepsilon)/(0.5\pi)\) keeps oscillating between \(\pm0.64\) as \(\varepsilon\to0\), and \(\varphi_\varepsilon(0)=1/\pi\varepsilon\) blows up, yet every pairing with a test function converges to \(f(0)\).`,
          tx`各点収束しないのに超関数の意味では収束します。\(\varepsilon\to0\) で \(\varphi_\varepsilon(0.5)=\sin(0.5/\varepsilon)/(0.5\pi)\) は \(\pm0.64\) の間で振動し続け、\(\varphi_\varepsilon(0)=1/\pi\varepsilon\) は発散しますが、テスト関数との対はどれも \(f(0)\) に収束します。`)
        : T(tx`Pointwise, \(\varphi_\varepsilon(x)\to0\) for every \(x\neq0\) and \(\varphi_\varepsilon(0)\to\infty\): no function is the limit. Against test functions the limit exists and is \(f\mapsto f(0)\), the delta.`,
          tx`各点では、\(x\neq0\) なら \(\varphi_\varepsilon(x)\to0\)、\(\varphi_\varepsilon(0)\to\infty\) で、極限になる関数はありません。テスト関数との対では極限が存在し、それが \(f\mapsto f(0)\)、つまりデルタです。`));
    },
  };

  /* ================= 2. distributional derivatives ================= */
  const num = (x) => (Math.round(x * 100) / 100).toString();
  function derivTeX(fn, k, J, a) {
    const Jt = num(J), at = num(a), sub = a === 0 ? '' : `_{${at}}`;
    if (fn === 0) return k === 1 ? tx`H'=\delta` : tx`H''=\delta'`;
    if (fn === 1) return k === 1 ? tx`|x|'=\operatorname{sgn}x` : tx`|x|''=2\delta`;
    if (fn === 2) return k === 1 ? `g'=\\tfrac34\\cos\\tfrac{3x}{2}${J < 0 ? '' : '+'}${Jt}\\,\\delta${sub}` : `g''=-\\tfrac98\\sin\\tfrac{3x}{2}${J < 0 ? '' : '+'}${Jt}\\,\\delta'${sub}`;
    return k === 1 ? tx`x_+'=H` : tx`x_+''=\delta`;
  }
  const FNAME = [[tx`the Heaviside step \(H\)`, tx`ヘヴィサイドの階段関数 \(H\)`], [tx`\(|x|\)`, tx`\(|x|\)`], [tx`\(g(x)=\tfrac12\sin\tfrac{3x}{2}+J\,H(x-a)\), a smooth function with a jump \(J\) at \(a\)`, tx`点 \(a\) で \(J\) だけ跳ぶ関数 \(g(x)=\tfrac12\sin\tfrac{3x}{2}+J\,H(x-a)\)`], [tx`the ramp \(x_+=\max(x,0)\)`, tx`ランプ関数 \(x_+=\max(x,0)\)`]];
  const HMAX = 1, HMIN = 0.04, DUR = 4.5;
  D['dist-derivative'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const fn = clamp(Math.round(v.fn), 0, 3), k = clamp(Math.round(v.k), 1, 2), c = clamp(v.c, -2, 2), w = clamp(v.w, 0.5, 2), J = clamp(v.J, -1.5, 1.5), a = clamp(v.a, -1.5, 1.5);
      const Tm = dist(fn, J, a), ph = bumpTest(c, w), lhs = pairDef(Tm, k, ph), rhs = pairDer(Tm, k, ph), sg = k === 1 ? -1 : 1;
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const X0 = -3, X1 = 3, NS = 1201, br = (x) => Tm.br.some((b) => Math.abs(x - b) < 1e-9);
      // samples that keep jumps vertical: insert both one-sided values at every break point
      const sampleT = (g) => { const out = []; for (let i = 0; i < NS; i++) { const x = X0 + ((X1 - X0) * i) / (NS - 1); out.push([x, g(x)]); } for (const b of Tm.br) if (b > X0 && b < X1) { out.push([b - 1e-9, g(b - 1e-9)], [b + 1e-9, g(b + 1e-9)]); } return out.sort((p, q) => p[0] - q[0]).filter((p) => !br(p[0])); };

      // left: the definition side
      const tS = sampleT(Tm.T), dS = L.sample(X0, X1, NS, (x) => [x, sg * (k === 1 ? ph.d1(x) : ph.d2(x))]), pS = tS.map(([x, y]) => [x, y * sg * (k === 1 ? ph.d1(x) : ph.d2(x))]);
      // the frame follows T; curves taller than about three times its range are cut at the frame
      const yT = tS.map((p) => p[1]), cap = Math.max(3, 1.3 * Math.max(...yT.map(Math.abs)));
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The definition. \(T\) is ${FNAME[fn][0]} (blue). The dashed teal curve is \(${k === 1 ? tx`-\varphi'` : tx`\varphi''`}\) for the bump \(\varphi\), and the shaded area under \(T\cdot${k === 1 ? tx`(-\varphi')` : tx`\varphi''`}\) is the number \(\langle T^{${k === 1 ? tx`\prime` : tx`\prime\prime`}},\varphi\rangle\) by definition. Only \(T\) itself is ever evaluated, never its derivative.${Math.max(...dS.map((p) => Math.abs(p[1]))) > cap ? ' Tall parts of the teal curve are cut at the frame.' : ''}`,
        tx`定義の側です。\(T\) は${FNAME[fn][1]}（青）です。青緑の破線は山型の \(\varphi\) に対する \(${k === 1 ? tx`-\varphi'` : tx`\varphi''`}\) で、\(T\cdot${k === 1 ? tx`(-\varphi')` : tx`\varphi''`}\) の網かけの面積が、定義によって数 \(\langle T^{${k === 1 ? tx`\prime` : tx`\prime\prime`}},\varphi\rangle\) になります。使うのは \(T\) 自身の値だけで、その導関数はどこにも現れません。${Math.max(...dS.map((p) => Math.abs(p[1]))) > cap ? '青緑の曲線の高い部分は枠で切っています。' : ''}`));
      const yl = tS.concat(dS, pS).map((p) => clamp(p[1], -cap, cap)), lo1 = Math.min(-0.6, ...yl), hi1 = Math.max(1.4, ...yl), pd1 = 0.1 * (hi1 - lo1);
      const cut = (pts) => pts.map(([x, y]) => [x, clamp(y, lo1 - pd1, hi1 + pd1)]);
      const fl = L.fig(L.h('div', '', c1), { x: [X0, X1], y: [lo1 - pd1, hi1 + pd1], aspect: 0.62, maxH: 330, xlabel: tx`\(x\)` });
      fl.hline(0, { c: 'muted', w: 1, dash: false, layer: 'under' });
      fl.area(cut(pS).map(([x, y]) => [x, Math.max(0, y)]), { c: 'pos', fo: 0.42 });
      fl.area(cut(pS).map(([x, y]) => [x, Math.min(0, y)]), { c: 'neg', fo: 0.42 });
      fl.line(cut(dS), { c: 'c3', w: 1.8, dash: '6 4' });
      fl.line(tS, { c: 'c1', w: 2.6 });
      fl.text(X1, Tm.T(X1 - 0.2), tx`\(T\)`, { anchor: 'end', dx: -6, dy: -10, c: 'c1', layer: 'main' });

      // right: the derivative as a distribution
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The answer, \(${derivTeX(fn, k, J, a)}\): a regular part (blue) plus point terms (orange arrows). Paired with \(\varphi\) (teal), the regular part gives the shaded area and each \(c\,\delta_a\) gives \(c\,\varphi(a)\)${k === 2 && fn !== 1 && fn !== 3 ? tx`, each \(d\,\delta'_a\) (an up and a down arrow) gives \(-d\,\varphi'(a)\)` : ''}. Drag the gold handle to move \(\varphi\), the teal one to change its width. Play shrinks \(h\) in the difference quotient \(D_hT\) (violet); its spikes are cut at the frame.`,
        tx`答えは \(${derivTeX(fn, k, J, a)}\) で、正則な部分（青）と点の項（オレンジの矢印）からなります。\(\varphi\)（青緑）と対にすると、正則な部分は網かけの面積を、各 \(c\,\delta_a\) は \(c\,\varphi(a)\) を与えます${k === 2 && fn !== 1 && fn !== 3 ? tx`。各 \(d\,\delta'_a\)（上向きと下向きの矢印の組）は \(-d\,\varphi'(a)\) を与えます` : ''}。金色のハンドルで \(\varphi\) を動かし、青緑のハンドルで幅を変えられます。再生すると差分商 \(D_hT\)（紫）の \(h\) が小さくなります。その尖りは枠で切っています。`));
      const rS = sampleT(Tm.reg[k]), phS = L.sample(X0, X1, NS, (x) => [x, ph.f(x)]), rpS = rS.map(([x, y]) => [x, y * ph.f(x)]);
      const yr = rS.concat(phS).map((p) => p[1]), hasNeg = Tm.pts[k].some((p) => p.c < 0 || p.d !== 0);
      const lo2 = Math.min(hasNeg ? -1.6 : -0.6, ...yr), hi2 = Math.max(1.8, ...yr) + 0.3, Y2 = [lo2 - 0.15, hi2];
      const fr = L.fig(L.h('div', '', c2), { x: [X0, X1], y: Y2, aspect: 0.62, maxH: 330, xlabel: tx`\(x\)` });
      fr.hline(0, { c: 'muted', w: 1, dash: false, layer: 'under' });
      fr.area(rpS.map(([x, y]) => [x, Math.max(0, y)]), { c: 'pos', fo: 0.42 });
      fr.area(rpS.map(([x, y]) => [x, Math.min(0, y)]), { c: 'neg', fo: 0.42 });
      fr.line(phS, { c: 'c3', w: 2 });
      fr.line(rS, { c: 'c1', w: 2.6 });
      const up = 0.78 * hi2, dn = 0.78 * Math.abs(Y2[0]);
      for (const p of Tm.pts[k]) {
        if (p.c) { const y = p.c > 0 ? up : -dn; fr.arrow([p.at, 0], [p.at, y], { c: 'c2', w: 3 }); fr.text(p.at, y, `\\(${p.c === 1 ? '' : num(p.c)}\\delta${p.at ? `_{${num(p.at)}}` : ''}\\)`, { anchor: 'start', dx: 8, dy: p.c > 0 ? 4 : 10, c: 'c2', layer: 'main' }); }
        if (p.d) { const e = 0.09, s = Math.sign(p.d); fr.arrow([p.at - e, 0], [p.at - e, s * (s > 0 ? up : dn)], { c: 'c2', w: 3 }); fr.arrow([p.at + e, 0], [p.at + e, -s * (s > 0 ? dn : up)], { c: 'c2', w: 3 }); fr.text(p.at + e, s * up * 0.9, `\\(${p.d === 1 ? '' : num(p.d)}\\delta'${p.at ? `_{${num(p.at)}}` : ''}\\)`, { anchor: 'start', dx: 8, dy: 4, c: 'c2', layer: 'main' }); }
      }
      fr.handle(c, 1, { c: 'hl', axis: 'x', bounds: [-2, 2, 1, 1], label: T('centre of the test function', 'テスト関数の中心'), onDrag: (x) => ctx.set('c', Math.round(x * 20) / 20) });
      const side = c > 0 ? -1 : 1;
      fr.handle(c + side * w, 0, { c: 'c3', axis: 'x', bounds: side > 0 ? [c + 0.5, c + 2, 0, 0] : [c - 2, c - 0.5, 0, 0], label: T('half-width of the test function', 'テスト関数の半幅'), onDrag: (x) => ctx.set('w', Math.round(Math.abs(x - c) * 20) / 20) });

      // the animator: difference quotients D_h T -> T^(k)
      const lo = Y2[0], hi = Y2[1];
      const hOf = (t) => HMAX * (HMIN / HMAX) ** clamp(t / DUR, 0, 1);
      st.anim = L.animator(c2, (dt, t, lab) => {
        const h = hOf(t);
        fr.clear('over');
        if (t >= DUR) { L.setText(lab, T(tx`\(h\to0\): \(D_hT\to T^{(k)}\), \(\langle T^{(k)},\varphi\rangle=${fm(lhs, 4)}\)`, tx`\(h\to0\)：\(D_hT\to T^{(k)}\)、\(\langle T^{(k)},\varphi\rangle=${fm(lhs, 4)}\)`)); return false; }
        const pts = []; const N2 = 1601;
        for (let i = 0; i < N2; i++) { const x = X0 + ((X1 - X0) * i) / (N2 - 1); pts.push([x, clamp(diffQ(Tm, k, h, x), lo, hi)]); }
        for (const b of Tm.br) for (const off of k === 1 ? [-h / 2, h / 2] : [-h, 0, h]) for (const e of [-1e-7, 1e-7]) { const x = b + off + e; if (x > X0 && x < X1) pts.push([x, clamp(diffQ(Tm, k, h, x), lo, hi)]); }
        pts.sort((p, q) => p[0] - q[0]);
        fr.line(pts, { c: 'c4', w: 1.7, op: 0.9, layer: 'over' });
        L.setText(lab, T(tx`\(h=${fm(h, 2)}\): \(\langle D_hT,\varphi\rangle=${fm(pairDiff(Tm, k, h, ph), 4)}\)`, tx`\(h=${fm(h, 2)}\)：\(\langle D_hT,\varphi\rangle=${fm(pairDiff(Tm, k, h, ph), 4)}\)`));
        return true;
      }, { autoplay: false, once: true, initialT: 99, duration: DUR, playLabel: T('Play: h to 0', '再生：h を 0 へ') });

      L.legend(ctx.host, [
        { c: 'c1', label: T(tx`\(T\) (left), regular part of \(T^{(k)}\) (right)`, tx`\(T\)（左）、\(T^{(k)}\) の正則な部分（右）`) },
        { c: 'c3', label: T(tx`test function \(\varphi\) and \(\mp\varphi^{(k)}\)`, tx`テスト関数 \(\varphi\) と \(\mp\varphi^{(k)}\)`) },
        { c: 'c2', label: T('point terms', '点の項') }, { c: 'c4', label: T(tx`difference quotient \(D_hT\)`, tx`差分商 \(D_hT\)`) },
        { c: 'pos', kind: 'fill', label: T('signed area', '符号つきの面積') },
      ]);
      const agree = Math.abs(lhs - rhs.total) < 1e-6;
      ctx.readout([
        { k: k === 1 ? tx`\(-\int T\varphi'\,dx\)` : tx`\(\int T\varphi''\,dx\)`, v: fm(lhs, 5), tone: 'key' },
        { k: T('regular part', '正則な部分'), v: fm(rhs.reg, 5) },
        { k: T('point terms', '点の項'), v: fm(rhs.pt, 5) },
        { k: T('sum', '合計'), v: fm(rhs.total, 5), tone: agree ? 'good' : 'warn' },
        { k: tx`\(\varphi\)`, v: `\\(c=${num(c)},\\ w=${num(w)}\\)` },
      ], agree
        ? T(tx`The two sides agree: integration by parts, \(\int T'\varphi=-\int T\varphi'\), is true for smooth \(T\) because \(\varphi\) vanishes at the ends, and for every other \(T\) it is taken as the definition. A jump of size \(J\) leaves exactly \(J\,\delta\) behind.`, tx`両辺は一致します。部分積分 \(\int T'\varphi=-\int T\varphi'\) は、\(\varphi\) が両端で消えるので滑らかな \(T\) について正しく、それ以外のすべての \(T\) についてはこれを定義とします。大きさ \(J\) の跳びは、ちょうど \(J\,\delta\) を残します。`)
        : T('The quadrature has not converged.', '数値積分が収束していません。'));
    },
  };

  /* ================= 3. Green's function of the disc: point sources on a membrane (3D) ================= */
  const DEFS = [{ x: -0.4, y: 0.16 }, { x: 0.42, y: -0.26 }, { x: 0.1, y: 0.55 }];
  const HZ = 0.9, ZB = -1.35, STEEL = '#b7bcc3', PLATE = '#c6cbd1';
  const MODES = [[tx`Green's function: rim held at \(0\)`, tx`グリーン関数：縁を \(0\) に固定`], [tx`free-space part \(\Phi\) only`, tx`自由空間の部分 \(\Phi\) のみ`], [tx`image correction \(h\) only`, tx`鏡像による補正 \(h\) のみ`]];
  function contours(fn, x0, x1, y0, y1, nx, ny, levels) {
    const g = new Float64Array((nx + 1) * (ny + 1)), dx = (x1 - x0) / nx, dy = (y1 - y0) / ny, out = [];
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) g[j * (nx + 1) + i] = fn(x0 + i * dx, y0 + j * dy);
    for (const c of levels) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const vv = [g[j * (nx + 1) + i], g[j * (nx + 1) + i + 1], g[(j + 1) * (nx + 1) + i + 1], g[(j + 1) * (nx + 1) + i]];
      if (vv.some((q) => !Number.isFinite(q))) continue;
      const X = x0 + i * dx, Y = y0 + j * dy, P = [[X, Y], [X + dx, Y], [X + dx, Y + dy], [X, Y + dy]], pts = [];
      for (let e = 0; e < 4; e++) { const p = vv[e] - c, q = vv[(e + 1) % 4] - c; if ((p < 0) !== (q < 0)) { const t = p / (p - q); pts.push([P[e][0] + t * (P[(e + 1) % 4][0] - P[e][0]), P[e][1] + t * (P[(e + 1) % 4][1] - P[e][1])]); } }
      if (pts.length >= 2) { out.push(pts[0], pts[1], null); if (pts.length === 4) out.push(pts[2], pts[3], null); }
    }
    return out;
  }
  const scaleOf = (cur) => { let m = 0.05; for (let i = 0; i <= 24; i++) for (let j = 0; j <= 24; j++) { const x = -1 + i / 12, y = -1 + j / 12; if (x * x + y * y <= 1) m = Math.max(m, Math.abs(potential(x, y, cur.src, cur.mode))); } for (const s of cur.src) m = Math.max(m, Math.abs(potential(s.x, s.y, cur.src, cur.mode))); return m; };
  D['dist-green'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      if (!st.pos) st.pos = DEFS.map((p) => ({ ...p }));
      const n = clamp(Math.round(v.n), 1, 3), mode = clamp(Math.round(v.bc), 0, 2), qs = [v.q1, v.q2, v.q3];
      const src = st.pos.slice(0, n).map((p, i) => ({ x: p.x, y: p.y, q: qs[i] }));
      const cur = (st.cur = { n, mode, src }); cur.U = scaleOf(cur);
      const u = (x, y) => potential(x, y, st.cur.src, st.cur.mode);
      const moveSrc = (i, x, y) => { const r = Math.hypot(x, y), s = r > SMAX ? SMAX / r : r < SMIN ? (r < 1e-9 ? 0 : SMIN / r) : 1; const nx = r < 1e-9 ? SMIN : Math.round(x * s * 100) / 100, ny = r < 1e-9 ? 0 : Math.round(y * s * 100) / 100; if (nx !== st.pos[i].x || ny !== st.pos[i].y) { st.pos[i] = { x: nx, y: ny }; ctx.redraw(); } return st.pos[i]; };

      L.setText(st.cap2, T(tx`Top view of \(u\) (warm above \(0\), cool below) with level curves. Drag the gold sources \(s_j\). ${mode !== 1 ? tx`Each violet ring is the image point \(s_j^*=s_j/|s_j|^2\) outside the disc, when it falls inside the frame; a charge \(-q_j\) there would cancel the free-space potential on the rim, up to a constant.` : tx`Without the image correction the rim is not held at \(0\): the free-space potential alone solves \(-\Delta\Phi=\sum q_j\delta_{s_j}\) in the whole plane.`}`,
        tx`\(u\) を上から見た図と等高線です（\(0\) より上は暖色、下は寒色）。金色の源 \(s_j\) をドラッグできます。${mode !== 1 ? tx`紫の輪は、円板の外にある鏡像点 \(s_j^*=s_j/|s_j|^2\) です（枠の中に入るときだけ描いています）。そこに置いた電荷 \(-q_j\) が、縁の上で自由空間のポテンシャルを定数の差を除いて打ち消します。` : tx`鏡像による補正がないと縁は \(0\) に保たれません。自由空間のポテンシャルだけでは、平面全体で \(-\Delta\Phi=\sum q_j\delta_{s_j}\) を解いているにすぎません。`}`));
      const draw2D = () => {
        st.g2.replaceChildren();
        const B = 1.3, U = cur.U, f = L.fig(st.g2, { x: [-B, B], y: [-B, B], equal: true, maxH: 440, axes: false, grid: false });
        f.raster((x, y) => (x * x + y * y <= 1 ? 0.92 * clamp((2 * u(x, y)) / U, -1, 1) : 0), { cmap: 'div', res: 3 });
        const step = U / 7, lv = []; for (let j = -7; j <= 7; j++) if (j) lv.push(j * step);
        if (mode === 0) lv.push(1e-9);
        f.line(contours((x, y) => (x * x + y * y < 0.9995 ? u(x, y) : NaN), -1, 1, -1, 1, 96, 96, lv), { c: 'ink', w: 0.8, op: 0.42, layer: 'under' });
        f.line(L.sample(0, TAU, 361, (t) => [Math.cos(t), Math.sin(t)]), { c: 'ink', w: 2.2 });
        if (mode !== 1) src.forEach((s) => { const im = imageOf(s.x, s.y); if (im && Math.abs(im[0]) < B - 0.04 && Math.abs(im[1]) < B - 0.04) { f.seg([s.x, s.y], im, { c: 'c4', w: 1, dash: '3 4', op: 0.7, layer: 'under' }); f.dot(im[0], im[1], { c: 'c4', r: 6, hollow: true, layer: 'main' }); } });
        src.forEach((s, i) => {
          f.text(s.x, s.y, `\\(q_{${i + 1}}=${num(s.q)}\\)`, { anchor: s.x > 0.45 ? 'end' : 'start', dx: s.x > 0.45 ? -12 : 12, dy: -10, small: true, layer: 'main' });
          f.handle(s.x, s.y, { c: 'hl', r: 7, label: T(`source ${i + 1}`, `源 ${i + 1}`), bounds: [-SMAX, SMAX, -SMAX, SMAX], onDrag: (x, y) => { moveSrc(i, x, y); } });
        });
      };
      draw2D();
      L.legend(st.leg, [
        { c: 'pos', kind: 'fill', label: tx`\(u>0\)` }, { c: 'neg', kind: 'fill', label: tx`\(u<0\)` },
        { c: 'hl', kind: 'dot', label: T(tx`sources \(q_j\,\delta_{s_j}\)`, tx`源 \(q_j\,\delta_{s_j}\)`) },
        ...(mode !== 1 ? [{ c: 'c4', kind: 'dot', label: T(tx`image points \(s_j^*\)`, tx`鏡像点 \(s_j^*\)`) }] : []),
        { c: 'muted', label: T('level curves', '等高線') },
      ]);
      const Q = src.reduce((s, p) => s + p.q, 0), flux = rimFlux(src, mode), u0 = u(0, 0), rm = rimMax(src, mode);
      const items = [
        { k: T('mode', '表示'), v: T(...MODES[mode]) },
        { k: tx`\(u(0)\)`, v: fm(u0, 4), tone: 'key' },
      ];
      if (mode === 0) items.push({ k: tx`\(\sum_j\frac{q_j}{2\pi}\ln\frac{1}{|s_j|}\)`, v: fm(centerValue(src), 4), tone: Math.abs(centerValue(src) - u0) < 1e-9 ? 'good' : 'warn' });
      items.push({ k: tx`\(-\oint_{|x|=1}\partial_r u\,d\theta\)`, v: fm(flux, 4) }, { k: tx`\(\sum_j q_j\)`, v: fm(Q, 4) }, { k: T(tx`\(\max|u|\) on the rim`, tx`縁での \(\max|u|\)`), v: fm(rm, 3), tone: mode === 0 ? 'good' : undefined });
      ctx.readout(items, mode === 0
        ? T(tx`Gauss: the flux of \(-\nabla u\) out through the rim equals the total source \(\sum q_j=${fm(Q, 3)}\). At the center \(G(0,s)=\frac{1}{2\pi}\ln\frac{1}{|s|}\), which is the mean value of the free-space potential over the rim.`, tx`ガウスの法則：縁から出ていく \(-\nabla u\) の流束は、源の総量 \(\sum q_j=${fm(Q, 3)}\) に等しくなります。中心では \(G(0,s)=\frac{1}{2\pi}\ln\frac{1}{|s|}\) で、これは自由空間のポテンシャルの縁での平均値です。`)
        : mode === 1 ? T(tx`The free-space potential carries all the flux \(\sum q_j\) but is not \(0\) on the rim. The boundary condition is repaired by adding a harmonic function, the image correction.`, tx`自由空間のポテンシャルは流束 \(\sum q_j\) をすべて担いますが、縁で \(0\) になりません。境界条件は、調和関数である鏡像による補正を足して直します。`)
          : T(tx`The image correction is harmonic in the disc: no sources inside, so no net flux through the rim (\(${fm(flux, 3)}\)). On the rim it equals minus the free-space potential.`, tx`鏡像による補正は円板の中で調和です。内部に源がないので、縁を通る正味の流束もありません（\(${fm(flux, 3)}\)）。縁の上では自由空間のポテンシャルの符号を変えたものに等しくなります。`));

      const narrow = ctx.host.clientWidth < 560;
      const cap1 = () => L.setText(st.cap1, st.flat
        ? T(tx`The section of \(u\) along the horizontal line through \(s_1\). Drag the sources in the top view.`, tx`\(s_1\) を通る水平線に沿った \(u\) の断面です。源は上からの図でドラッグできます。`)
        : T(tx`A membrane on a steel hoop, loaded by pins at the sources: its height is \(u\), with \(-\Delta u=\sum_j q_j\,\delta_{s_j}\)${mode === 0 ? tx` and \(u=0\) on the hoop` : ''}. Rods from the base plate push the membrane up where \(q_j>0\) and pull it down where \(q_j<0\). Each pin has radius ${APIN}, so the logarithmic peaks stay finite; outside the pins the shape is exactly the point-source solution. Heights are scaled by ${HZ}. Drag the gold knobs on the rod tips.`,
          tx`鋼の輪に張った膜を、源の位置にあるピンで押したものです。膜の高さが \(u\) で、\(-\Delta u=\sum_j q_j\,\delta_{s_j}\)${mode === 0 ? tx`、輪の上で \(u=0\)` : ''} を満たします。台から伸びる棒が、\(q_j>0\) なら膜を押し上げ、\(q_j<0\) なら引き下げます。各ピンの半径は ${APIN} なので、対数的な山の高さは有限にとどまります。ピンの外では、形は点源の解そのものです。高さは ${HZ} 倍にしています。棒の先の金色のつまみをドラッグできます。`));
      cap1();
      const drawFlat = () => {
        st.v3.replaceChildren();
        const y0 = st.cur.src[0].y, sec = L.sample(-1, 1, 801, (x) => [x, u(x, y0)]);
        const ys = sec.map((p) => p[1]), lo = Math.min(0, ...ys), hi = Math.max(0, ...ys), pd = 0.1 * (hi - lo + 0.05);
        const f = L.fig(st.v3, { x: [-1, 1], y: [lo - pd, hi + pd], aspect: 0.62, maxH: 380, xlabel: tx`\(x\)`, ylabel: tx`\(u(x,y_1)\)` });
        f.hline(0, { c: 'muted', w: 1, dash: false, layer: 'under' });
        f.line(sec, { c: 'c1', w: 2.4 });
      };
      L.view3d(ctx, v, {
        host: st.v3, aspect: narrow ? 0.95 : 0.8, maxH: 500, camera: narrow ? [1.5, -2.7, 3.1] : [1.7, -2.55, 2.75], target: narrow ? [0, 0, -0.12] : [0, 0, -0.3], fov: 34,
        label: T('3D membrane loaded by point sources. Drag to rotate; drag the gold knobs to move the sources.', '点源で押された膜の 3D 図。ドラッグで回転、金色のつまみで源を動かせます。'),
        init(S) {
          st.flat = false; cap1();
          const R = (r, t) => { const x = r * Math.cos(t), y = r * Math.sin(t); return [x, y, HZ * u(x, y)]; };
          const col = (r, t, p) => S.cmap.div(clamp((1.9 * p[2]) / (HZ * st.cur.U), -1, 1));
          st.mem = S.surface(R, { u: [0, 1], v: [0, TAU], nu: 110, nv: 220, colour: col, rough: 0.6, coat: 0.05 });
          S.light?.(1.2);
          const steel = { metal: 0.92, rough: 0.26, coat: 0.2 };
          const rimPts = () => L.seq(241, (i) => { const t = (TAU * i) / 240; return [Math.cos(t), Math.sin(t), HZ * u(Math.cos(t), Math.sin(t))]; });
          st.hoop = S.tube(rimPts(), { closed: true, r: 0.02, c: STEEL, ...steel });
          S.disc([0, 0, ZB], [0, 0, 1], 1.18, { c: PLATE, opacity: 1, rough: 0.4, metal: 0.6 });
          const POSTS = [0, 1, 2, 3].map((i) => (TAU * (i + 0.5)) / 4);
          st.posts = POSTS.map(() => S.tube([[0, 0, ZB], [0, 0, 0]], { r: 0.014, c: '#9aa0a8', ...steel }));
          st.pins = [0, 1, 2].map(() => S.tube([[0, 0, ZB], [0, 0, 0]], { r: APIN * 0.8, c: STEEL, ...steel }));
          st.labs = [0, 1, 2].map((i) => S.label(`\\(q_{${i + 1}}\\)`, [0, 0, 0], { math: true, small: true }));
          st.feet = [0, 1, 2].map((i) => {
            const hd = S.handle([0, 0, 0], { c: 'hl', r: 0.06, plane: [[0, 0, 1], [0, 0, 0]], onDrag: (q) => { const p = moveSrc(i, q.x, q.y); return [p.x, p.y, HZ * u(p.x, p.y) + 0.06]; } });
            hd.castShadow = false; return hd;
          });
          st.apply = () => {
            const c = st.cur;
            st.mem.update(R, col);
            st.hoop.update(rimPts());
            POSTS.forEach((t, i) => { const x = Math.cos(t), y = Math.sin(t); st.posts[i].update([[x, y, ZB], [x, y, HZ * u(x, y)]]); });
            [0, 1, 2].forEach((i) => {
              const on = i < c.n, s = c.src[i];
              st.pins[i].visible = on; st.labs[i].show(on); st.feet[i].visible = on; st.feet[i].enable?.(on);
              if (!on) return;
              const top = HZ * u(s.x, s.y);
              st.pins[i].update([[s.x, s.y, ZB], [s.x, s.y, top]]);
              st.labs[i].set([s.x, s.y, Math.max(top, 0) + 0.2], `\\(q_{${i + 1}}=${num(s.q)}\\)`);
              st.feet[i].at([s.x, s.y, top + 0.06]); st.feet[i].setPlane?.([0, 0, 1], [0, 0, top + 0.06]);
            });
            S.invalidate();
          };
          st.apply();
          S.fitStage?.();
        },
        update() { st.apply?.(); },
        fallback() { st.flat = true; setTimeout(() => { cap1(); drawFlat(); }, 0); },
      });
      if (st.flat) drawFlat();
    },
  };
})();
