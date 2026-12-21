'use strict';
(() => {
  const L = window.Lab, T = L.T, clamp = L.clamp, tx = String.raw;
  const D = (window.LabDefs = window.LabDefs || {});
  const PI = Math.PI, TAU = 2 * PI;
  const nt = (x, d = 3) => (Math.abs(x) < 0.5 * 10 ** -d ? (0).toFixed(d) : x.toFixed(d));
  const sci = (x, d = 2) => { if (x === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(x))); if (e >= -3) return nt(x, Math.max(d, -e + d - 1)); return `${(x / 10 ** e).toFixed(d - 1)}\\times10^{${e}}`; };

  /* complex helpers: [re, im] */
  const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const cdiv = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
  const cexp = (a) => { const m = Math.exp(a[0]); return [m * Math.cos(a[1]), m * Math.sin(a[1])]; };
  const csqrt = (a) => { const r = Math.hypot(a[0], a[1]), t = Math.atan2(a[1], a[0]) / 2, m = Math.sqrt(r); return [m * Math.cos(t), m * Math.sin(t)]; };
  const sinc = (u) => (Math.abs(u) < 1e-9 ? 1 - (PI * u) ** 2 / 6 : Math.sin(PI * u) / (PI * u));

  /* ================= 1. transform pairs and the uncertainty principle ================= */
  // convention: fhat(xi) = int f(x) e^{-2 pi i x xi} dx, unitary on L^2; sigma^2 = int x^2 |f|^2 / int |f|^2
  // shapes: 0 Gaussian e^{-pi x^2/s^2}, 1 box 1_{|x|<=s/2}, 2 tent (1-|x|/s)_+, 3 two-sided exponential e^{-|x|/s},
  // 4 chirped Gaussian e^{-pi x^2/s^2} e^{i pi c x^2}
  function fx(shape, s, c, x) {
    if (shape === 0) return [Math.exp((-PI * x * x) / (s * s)), 0];
    if (shape === 1) return [Math.abs(x) <= s / 2 ? 1 : 0, 0];
    if (shape === 2) return [Math.max(0, 1 - Math.abs(x) / s), 0];
    if (shape === 3) return [Math.exp(-Math.abs(x) / s), 0];
    const g = Math.exp((-PI * x * x) / (s * s)); return [g * Math.cos(PI * c * x * x), g * Math.sin(PI * c * x * x)];
  }
  function fhat(shape, s, c, xi) {
    if (shape === 0) return [s * Math.exp(-PI * s * s * xi * xi), 0];
    if (shape === 1) return [s * sinc(s * xi), 0];
    if (shape === 2) return [s * sinc(s * xi) ** 2, 0];
    if (shape === 3) return [(2 * s) / (1 + (TAU * s * xi) ** 2), 0];
    const a = [1 / (s * s), -c], inv = cdiv([1, 0], a); // f = e^{-pi a x^2}, fhat = a^{-1/2} e^{-pi xi^2 / a}
    return cmul(cdiv([1, 0], csqrt(a)), cexp([-PI * xi * xi * inv[0], -PI * xi * xi * inv[1]]));
  }
  // closed-form spreads (sigma_x, sigma_xi); the box has sigma_xi = infinity since |fhat|^2 ~ 1/xi^2
  function spreads(shape, s, c) {
    if (shape === 0) return [s / Math.sqrt(4 * PI), 1 / (s * Math.sqrt(4 * PI))];
    if (shape === 1) return [s / Math.sqrt(12), Infinity];
    if (shape === 2) return [s / Math.sqrt(10), Math.sqrt(3) / (TAU * s)];
    if (shape === 3) return [s / Math.SQRT2, 1 / (TAU * s)];
    return [s / Math.sqrt(4 * PI), Math.sqrt(1 + c * c * s ** 4) / (s * Math.sqrt(4 * PI))];
  }
  const BOUND = 1 / (4 * PI);
  // the s that gives a spread sigma_x, for each shape
  const sOfSigma = (shape, sx) => sx * [Math.sqrt(4 * PI), Math.sqrt(12), Math.sqrt(10), Math.SQRT2, Math.sqrt(4 * PI)][shape];
  // numerical transform and moments by composite Gauss-Legendre (for the checks): f given as a complex function
  const GL = [[-0.9739065285171717, 0.0666713443086881], [-0.8650633666889845, 0.1494513491505806], [-0.6794095682990244, 0.2190863625159820], [-0.4333953941292472, 0.2692667193099963], [-0.1488743389816312, 0.2955242247147529], [0.1488743389816312, 0.2955242247147529], [0.4333953941292472, 0.2692667193099963], [0.6794095682990244, 0.2190863625159820], [0.8650633666889845, 0.1494513491505806], [0.9739065285171717, 0.0666713443086881]];
  function integrate(g, a, b, panels = 400, breaks = []) {
    const pts = [a, ...breaks.filter((t) => t > a && t < b).sort((p, q) => p - q), b]; let s = 0;
    for (let k = 0; k + 1 < pts.length; k++) { const lo = pts[k], hi = pts[k + 1], np = Math.max(1, Math.round((panels * (hi - lo)) / (b - a))), h = (hi - lo) / np; for (let p = 0; p < np; p++) { const m = lo + (p + 0.5) * h; for (const [x, w] of GL) s += (h / 2) * w * g(m + (h / 2) * x); } }
    return s;
  }
  function ftNumeric(f, xi, R, breaks = []) {
    const re = integrate((x) => { const v = f(x); return v[0] * Math.cos(TAU * x * xi) + v[1] * Math.sin(TAU * x * xi); }, -R, R, 1600, breaks);
    const im = integrate((x) => { const v = f(x); return v[1] * Math.cos(TAU * x * xi) - v[0] * Math.sin(TAU * x * xi); }, -R, R, 1600, breaks);
    return [re, im];
  }

  /* ================= 2. Poisson summation and the theta function ================= */
  const gauss = (s, x) => Math.exp((-PI * x * x) / (s * s));
  const periodized = (s, x, N) => { let t = 0; for (let n = -N; n <= N; n++) t += gauss(s, x + n); return t; };
  const dual = (s, x, N) => { let t = 1; for (let k = 1; k <= N; k++) t += 2 * Math.exp(-PI * s * s * k * k) * Math.cos(TAU * k * x); return s * t; };
  const theta = (t, N = 60) => { let v = 1; for (let n = 1; n <= N; n++) v += 2 * Math.exp(-PI * n * n * t); return v; };
  // terms needed for a sum of e^{-pi a n^2} to reach double precision
  const termsFor = (a) => Math.ceil(Math.sqrt(40 / (PI * a))) + 2;

  /* ================= 3. the 2D transform of an aperture by FFT ================= */
  function fft1(re, im, inv = false) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
    for (let len = 2; len <= n; len <<= 1) {
      const ang = ((inv ? 2 : -2) * PI) / len, wr = Math.cos(ang), wi = Math.sin(ang);
      for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++) { const a = i + k, b = a + len / 2, tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr; re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti; const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr; } }
    }
  }
  function fft2(re, im, n) {
    const r = new Float64Array(n), i = new Float64Array(n);
    for (let y = 0; y < n; y++) { for (let x = 0; x < n; x++) { r[x] = re[y * n + x]; i[x] = im[y * n + x]; } fft1(r, i); for (let x = 0; x < n; x++) { re[y * n + x] = r[x]; im[y * n + x] = i[x]; } }
    for (let x = 0; x < n; x++) { for (let y = 0; y < n; y++) { r[y] = re[y * n + x]; i[y] = im[y * n + x]; } fft1(r, i); for (let y = 0; y < n; y++) { re[y * n + x] = r[y]; im[y * n + x] = i[y]; } }
  }
  // J1 by Bessel's integral (1/pi) int_0^pi cos(t - x sin t) dt
  const J1 = (x) => integrate((t) => Math.cos(t - x * Math.sin(t)), 0, PI, 24) / PI;
  const jinc = (u) => (Math.abs(u) < 1e-8 ? 1 : (2 * J1(u)) / u);
  // apertures of size D: 0 circle (diameter D), 1 square (side D), 2 double slit (width D/5, height D, centers +-D/2), 3 ring (outer D/2, inner 0.7 D/2)
  function inside(shape, D, x, y) {
    if (shape === 0) return x * x + y * y <= (D / 2) ** 2;
    if (shape === 1) return Math.abs(x) <= D / 2 && Math.abs(y) <= D / 2;
    if (shape === 2) return Math.abs(Math.abs(x) - D / 2) <= D / 10 && Math.abs(y) <= D / 2;
    const r2 = x * x + y * y; return r2 <= (D / 2) ** 2 && r2 >= (0.35 * D) ** 2;
  }
  function apertureFT(shape, D, xi, eta) {
    if (shape === 0) { const R = D / 2, rho = Math.hypot(xi, eta); return PI * R * R * jinc(TAU * R * rho); }
    if (shape === 1) return D * D * sinc(D * xi) * sinc(D * eta);
    if (shape === 2) { const w = D / 5; return 2 * Math.cos(PI * D * xi) * w * sinc(w * xi) * D * sinc(D * eta); }
    const R = D / 2, r = 0.35 * D, rho = Math.hypot(xi, eta); return PI * R * R * jinc(TAU * R * rho) - PI * r * r * jinc(TAU * r * rho);
  }
  const apertureArea = (shape, D) => [PI * D * D / 4, D * D, (2 * D * D) / 5, PI * (D * D / 4 - 0.1225 * D * D)][shape];
  // sample the aperture on an n x n grid of spacing dx (pixel averages from ss x ss subsamples), FFT, and return
  // F on the frequency grid (spacing 1/(n dx), centered), divided by the pixel's own transform sinc(dx xi) sinc(dx eta)
  function diffraction(shape, D, n = 256, dx = 1 / 32, ss = 4) {
    const re = new Float64Array(n * n), im = new Float64Array(n * n), h = n / 2;
    let ex = 0;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = (i - h) * dx, y = (j - h) * dx;
      if (Math.abs(x) > D || Math.abs(y) > D) continue;
      let v;
      if (shape === 1 || shape === 2) {
        // rectangles: the exact fraction of the pixel they cover
        const ov = (lo, hi, c0) => Math.max(0, Math.min(hi, c0 + dx / 2) - Math.max(lo, c0 - dx / 2)) / dx;
        const fy = ov(-D / 2, D / 2, y);
        v = shape === 1 ? ov(-D / 2, D / 2, x) * fy : (ov(-0.6 * D, -0.4 * D, x) + ov(0.4 * D, 0.6 * D, x)) * fy;
      } else { let c = 0; for (let a = 0; a < ss; a++) for (let b = 0; b < ss; b++) if (inside(shape, D, x + ((a + 0.5) / ss - 0.5) * dx, y + ((b + 0.5) / ss - 0.5) * dx)) c++; v = c / (ss * ss); }
      re[j * n + i] = v; ex += v * v;
    }
    fft2(re, im, n);
    const dk = 1 / (n * dx), F = new Float64Array(n * n); let ek = 0;
    for (let q = 0; q < n; q++) for (let p = 0; p < n; p++) {
      const kp = p < h ? p : p - n, kq = q < h ? q : q - n, xi = kp * dk, eta = kq * dk;
      // the sample at x = (i - h) dx carries a phase e^{2 pi i h dx xi} = (-1)^kp; it does not change |F|
      const a2 = (re[q * n + p] ** 2 + im[q * n + p] ** 2) * dx ** 4; ek += a2 * dk * dk;
      const sgn = (kp + kq) % 2 ? -1 : 1, pix = sinc(dx * xi) * sinc(dx * eta);
      F[(kq + h) * n + (kp + h)] = (sgn * re[q * n + p] * dx * dx) / pix;
    }
    return { n, dx, dk, F, ex: ex * dx * dx, ek, at: (a, b) => F[(b + h) * n + (a + h)] };
  }

  const M = { cmul, cdiv, cexp, csqrt, sinc, fx, fhat, spreads, BOUND, sOfSigma, integrate, ftNumeric, gauss, periodized, dual, theta, termsFor, fft1, fft2, J1, jinc, inside, apertureFT, apertureArea, diffraction };
  (window.LabModels = window.LabModels || {})['fourier-transform'] = M;

  /* ================= lab 1: transform pairs and the uncertainty principle ================= */
  const SHN = [T('Gaussian', 'ガウス関数'), T('box', '箱型'), T('tent', '山形'), T('two-sided exponential', '両側指数関数'), T('chirped Gaussian', 'チャープしたガウス関数')];
  const XR = 3.5, KR = 5, LG = [-1.6, 0.4];
  D['ft-uncertainty'] = {
    render(ctx, v) {
      const shape = clamp(Math.round(v.shape), 0, 4), s = clamp(v.s, 0.2, 2.5), c = clamp(v.c, 0, 6);
      const [sx, sk] = spreads(shape, s, c), prod = sx * sk;
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1), g1 = L.h('div', '', c1), cap2 = L.h('p', 'lab-cap', c2), g2 = L.h('div', '', c2);
      const cap3 = L.h('p', 'lab-cap', ctx.host), g3 = L.h('div', '', ctx.host), leg = L.h('div', '', ctx.host);
      L.setText(cap1, T(tx`The ${SHN[shape]} \(f(x)\) with width parameter \(s=${nt(s, 2)}\) (drag the gold point to squeeze or stretch it). The gold band is \(\pm\sigma_x\), the spread of \(|f|^2\).`, tx`幅のパラメータ \(s=${nt(s, 2)}\) の${SHN[shape]} \(f(x)\) です（金色の点をドラッグして縮めたり伸ばしたりできます）。金色の帯は \(|f|^2\) の広がり \(\pm\sigma_x\) です。`));
      L.setText(cap2, T(tx`Its transform \(\hat f(\xi)=\int f(x)e^{-2\pi ix\xi}\,dx\): real part, imaginary part and modulus. The band is \(\pm\sigma_\xi\)${sk === Infinity ? ': here infinite, because \\(|\\hat f|^2\\) decays only like \\(1/\\xi^2\\)' : ''}.`, tx`その変換 \(\hat f(\xi)=\int f(x)e^{-2\pi ix\xi}\,dx\) の実部、虚部、絶対値です。帯は \(\pm\sigma_\xi\) です${sk === Infinity ? '。ここでは \\(|\\hat f|^2\\) が \\(1/\\xi^2\\) のようにしか減衰しないので無限大です' : ''}。`));
      L.setText(cap3, T(tx`The time-frequency plane on log scales: the line \(\sigma_x\sigma_\xi=\tfrac1{4\pi}\) and the forbidden region below it. Changing \(s\) moves the point along its shape's curve; only Gaussians lie on the line.`, tx`対数目盛の時間・周波数平面です。直線 \(\sigma_x\sigma_\xi=\tfrac1{4\pi}\) とその下の禁止領域を示します。\(s\) を変えると点はその形の曲線に沿って動き、直線上にあるのはガウス関数だけです。`));
      // f(x)
      const fy = 1.15, f1 = L.fig(g1, { x: [-XR, XR], y: [shape === 4 ? -fy : -0.12, fy], aspect: 0.62, maxH: 320, xlabel: tx`\(x\)`, ylabel: tx`\(f(x)\)` });
      f1.rect(-sx, -fy, 2 * sx, 2 * fy, { c: 'hl', fill: 'hl', fo: 0.12, nostroke: true, layer: 'under' });
      f1.hline(0, { c: 'muted', w: 1 });
      const xs = L.sample(-XR, XR, 1200, (x) => [x, fx(shape, s, c, x)]);
      if (shape === 4) f1.line(xs.map(([x, z]) => [x, z[1]]), { c: 'c3', w: 1.6 });
      if (shape === 4) f1.line(xs.map(([x, z]) => [x, Math.hypot(z[0], z[1])]), { c: 'ink', w: 1.2, dash: '4 3' });
      f1.line(xs.map(([x, z]) => [x, z[0]]), { c: 'c1', w: 2.2 });
      const hx = shape === 1 ? s / 2 : shape === 2 || shape === 3 ? s : s / 2, hy = Math.hypot(...fx(shape, s, c, hx * 0.999));
      f1.handle(Math.min(hx, XR - 0.05), hy, { c: 'hl', axis: 'x', bounds: [0.05, XR, 0, 1], label: T('the width s', '幅 s'), onDrag: (X) => { const k = shape === 1 || shape === 0 || shape === 4 ? 2 : 1, ns = Math.round(clamp(X * k, 0.2, 2.5) * 20) / 20; ctx.set('s', ns); return [ns / k, Math.hypot(...fx(shape, ns, c, (ns / k) * 0.999))]; } });
      // fhat(xi)
      const ks = L.sample(-KR, KR, 1400, (k) => [k, fhat(shape, s, c, k)]), mx = Math.max(...ks.map(([, z]) => Math.hypot(z[0], z[1]))) * 1.15;
      const f2 = L.fig(g2, { x: [-KR, KR], y: [-mx * (shape === 1 || shape === 4 ? 0.6 : 0.2), mx], aspect: 0.62, maxH: 320, xlabel: tx`\(\xi\)`, ylabel: tx`\(\hat f(\xi)\)` });
      if (sk < Infinity) f2.rect(-Math.min(sk, KR), -mx, 2 * Math.min(sk, KR), 2 * mx, { c: 'hl', fill: 'hl', fo: 0.12, nostroke: true, layer: 'under' });
      f2.hline(0, { c: 'muted', w: 1 });
      if (shape === 4) { f2.line(ks.map(([k, z]) => [k, z[1]]), { c: 'c3', w: 1.6 }); f2.line(ks.map(([k, z]) => [k, Math.hypot(z[0], z[1])]), { c: 'ink', w: 1.2, dash: '4 3' }); }
      f2.line(ks.map(([k, z]) => [k, z[0]]), { c: 'c1', w: 2.2 });
      // the uncertainty plane (log10)
      const f3 = L.fig(g3, { x: LG, y: [-1.6, 0.6], aspect: 0.36, maxH: 260, xlabel: T(tx`\(\sigma_x\) (log scale)`, tx`\(\sigma_x\)（対数目盛）`), ylabel: tx`\(\sigma_\xi\)`, ticksX: [[-1.5, '0.03'], [-1, '0.1'], [-0.5, '0.3'], [0, '1'], [Math.log10(2), '2']], ticksY: [[-1.5, '0.03'], [-1, '0.1'], [-0.5, '0.3'], [0, '1'], [0.5, '3']] });
      const lb = Math.log10(BOUND);
      f3.poly([[LG[0], lb - LG[0]], [LG[1], lb - LG[1]], [LG[1], -1.6], [LG[0], -1.6]].map(([a, b]) => [a, Math.max(-1.6, Math.min(0.6, b))]), { c: 'c2', fill: 'c2', fo: 0.12, w: 0, layer: 'under' });
      f3.line([[LG[0], lb - LG[0]], [LG[1], lb - LG[1]]], { c: 'c2', w: 2 });
      const fam = L.sample(0.2, 2.5, 120, (ss) => { const [a, b] = spreads(shape, ss, c); return [Math.log10(a), b === Infinity ? 0.6 : Math.min(0.6, Math.log10(b))]; });
      if (sk < Infinity) f3.line(fam, { c: 'c1', w: 1.6, dash: '5 4' });
      const px = Math.log10(sx), py = sk === Infinity ? 0.55 : Math.log10(sk);
      f3.handle(px, py, { c: 'hl', axis: 'x', bounds: [Math.log10(spreads(shape, 0.2, c)[0]), Math.log10(spreads(shape, 2.5, c)[0]), -1.6, 0.6], label: T('the point (sigma_x, sigma_xi)', '点 (σx, σξ)'), onDrag: (X) => { const ns = Math.round(clamp(sOfSigma(shape, 10 ** X), 0.2, 2.5) * 20) / 20, [a, b] = spreads(shape, ns, c); ctx.set('s', ns); return [Math.log10(a), b === Infinity ? 0.55 : Math.log10(b)]; } });
      f3.text(px, py, sk === Infinity ? tx`\(\sigma_\xi=\infty\)` : tx`\(\sigma_x\sigma_\xi=${nt(prod / BOUND, 3)}\times\tfrac1{4\pi}\)`, { anchor: px > -0.4 ? 'end' : 'start', dx: px > -0.4 ? -12 : 12, dy: sk === Infinity ? 16 : -10, c: 'hl', layer: 'main' });
      f3.text(LG[0] + 0.06, -1.42, T(tx`forbidden: \(\sigma_x\sigma_\xi<\tfrac1{4\pi}\)`, tx`禁止領域：\(\sigma_x\sigma_\xi<\tfrac1{4\pi}\)`), { anchor: 'start', c: 'c2', small: true, layer: 'main' });
      L.legend(leg, [{ c: 'c1', label: T('real part; the family of this shape', '実部、この形の族') }, ...(shape === 4 ? [{ c: 'c3', label: T('imaginary part', '虚部') }, { c: 'ink', dash: true, label: T('modulus', '絶対値') }] : []), { c: 'hl', kind: 'fill', label: T(tx`spreads \(\pm\sigma_x,\ \pm\sigma_\xi\)`, tx`広がり \(\pm\sigma_x,\ \pm\sigma_\xi\)`) }, { c: 'c2', label: T(tx`the bound \(\sigma_x\sigma_\xi=\tfrac1{4\pi}\)`, tx`下限 \(\sigma_x\sigma_\xi=\tfrac1{4\pi}\)`) }]);
      ctx.readout([
        { k: tx`\(\sigma_x\)`, v: tx`\(${nt(sx, 4)}\)` },
        { k: tx`\(\sigma_\xi\)`, v: sk === Infinity ? tx`\(\infty\)` : tx`\(${nt(sk, 4)}\)` },
        { k: tx`\(\sigma_x\sigma_\xi\)`, v: sk === Infinity ? tx`\(\infty\)` : tx`\(${nt(prod, 5)}\)`, tone: 'key' },
        { k: tx`\(\tfrac1{4\pi}\)`, v: tx`\(${nt(BOUND, 5)}\)` },
        { k: T('ratio to the bound', '下限との比'), v: sk === Infinity ? tx`\(\infty\)` : tx`\(${nt(prod / BOUND, 4)}\)`, tone: Math.abs(prod / BOUND - 1) < 1e-9 ? 'good' : undefined },
        { k: tx`\(\|f\|^2=\|\hat f\|^2\)`, v: tx`\(${nt([s / Math.SQRT2, s, (2 * s) / 3, s, s / Math.SQRT2][shape], 4)}\)` },
      ], [T('The Gaussian is its own transform up to scaling and, with its shifts and modulations, the only function with equality: width \\(s\\) in \\(x\\) becomes width \\(1/s\\) in \\(\\xi\\), and the product stays at the bound.', 'ガウス関数は縮尺を除いて自分自身の変換であり、その平行移動と変調を含めて、等号が成り立つ唯一の関数です。\\(x\\) での幅 \\(s\\) は \\(\\xi\\) での幅 \\(1/s\\) になり、積は下限のままです。'),
        T('The jumps of the box make \\(\\hat f=s\\operatorname{sinc}(s\\xi)\\) decay so slowly that \\(\\sigma_\\xi\\) is infinite: sharp edges cost unbounded frequency spread.', '箱型の跳びのせいで \\(\\hat f=s\\operatorname{sinc}(s\\xi)\\) の減衰は遅く、\\(\\sigma_\\xi\\) は無限大です。鋭い縁には際限のない周波数の広がりが必要です。'),
        T('The tent is the box convolved with itself, so \\(\\hat f=s\\operatorname{sinc}^2(s\\xi)\\); its product is \\(\\sqrt{6/5}\\approx1.095\\) times the bound for every \\(s\\).', '山形は箱型の自己畳み込みなので \\(\\hat f=s\\operatorname{sinc}^2(s\\xi)\\) で、積はどの \\(s\\) でも下限の \\(\\sqrt{6/5}\\approx1.095\\) 倍です。'),
        T('The exponential transforms to the Lorentzian \\(2s/(1+(2\\pi s\\xi)^2)\\); its kink at \\(0\\) costs a factor \\(\\sqrt2\\) over the bound, whatever \\(s\\) is.', '指数関数はローレンツ関数 \\(2s/(1+(2\\pi s\\xi)^2)\\) に変換されます。\\(0\\) での折れ目のため、\\(s\\) によらず下限の \\(\\sqrt2\\) 倍になります。'),
        T(tx`A chirp leaves \(|f|\) unchanged but sweeps the frequency, so \(\sigma_x\sigma_\xi=\tfrac1{4\pi}\sqrt{1+c^2s^4}\): here \(${nt(Math.sqrt(1 + c * c * s ** 4), 3)}\) times the bound. Stretching \(s\) now narrows \(\hat f\) only until \(s=1/\sqrt c\), after which the sweep widens it again.`, tx`チャープは \(|f|\) を変えずに周波数を掃引するので \(\sigma_x\sigma_\xi=\tfrac1{4\pi}\sqrt{1+c^2s^4}\) となり、ここでは下限の \(${nt(Math.sqrt(1 + c * c * s ** 4), 3)}\) 倍です。\(s\) を伸ばしても \(\hat f\) が細くなるのは \(s=1/\sqrt c\) までで、その先は掃引のせいで再び広がります。`)][shape === 4 && c === 0 ? 0 : shape]);
    },
  };

  /* ================= lab 2: Poisson summation and the theta identity ================= */
  const NP = 12;
  D['ft-poisson'] = {
    render(ctx, v) {
      const st = ctx.state, s = clamp(v.s, 0.15, 3), N = clamp(Math.round(v.N), 0, NP);
      if (st.x0 === undefined) st.x0 = 0.2;
      st.anim?.stop();
      const x0 = st.x0, full = periodized(s, x0, 40), fullD = dual(s, x0, 40);
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1), g1 = L.h('div', '', c1), cap2 = L.h('p', 'lab-cap', c2), g2 = L.h('div', '', c2);
      const cap3 = L.h('p', 'lab-cap', ctx.host), g3 = L.h('div', '', ctx.host), ah = L.h('div', '', ctx.host), leg = L.h('div', '', ctx.host);
      L.setText(cap1, T(tx`Space side: the translates \(f(x+n)\) of \(f(x)=e^{-\pi x^2/s^2}\) (thin) add up to the periodic \(F(x)=\sum_nf(x+n)\) (black). In orange, the dual partial sum \(\sum_{|k|\le N}\hat f(k)e^{2\pi ikx}\) with \(N=${N}\). Drag the gold point to choose \(x\).`, tx`空間の側です。\(f(x)=e^{-\pi x^2/s^2}\) の平行移動 \(f(x+n)\)（細線）を足すと周期関数 \(F(x)=\sum_nf(x+n)\)（黒）になります。オレンジは \(N=${N}\) の双対側の部分和 \(\sum_{|k|\le N}\hat f(k)e^{2\pi ikx}\) です。金色の点をドラッグして \(x\) を選んでください。`));
      L.setText(cap2, T(tx`Frequency side: \(\hat f(\xi)=s\,e^{-\pi s^2\xi^2}\) (dashed) sampled at the integers (stems). These samples are exactly the Fourier coefficients of \(F\).`, tx`周波数の側です。\(\hat f(\xi)=s\,e^{-\pi s^2\xi^2}\)（破線）を整数点で標本化したもの（縦線）です。この標本がちょうど \(F\) のフーリエ係数になっています。`));
      L.setText(cap3, T(tx`Error of each side at \(x=${nt(x0, 2)}\) after \(N\) terms on each side, against the common value, on a log scale. A narrow \(f\) (small \(s\)) needs few translates but many frequencies, a wide one the reverse; the two sums agree to machine precision.`, tx`\(x=${nt(x0, 2)}\) で各側を \(N\) 項までとったときの、共通の値からの誤差を対数目盛で示します。細い \(f\)（小さい \(s\)）は平行移動が少なくて済む代わりに多くの周波数が必要で、広い \(f\) はその逆です。2 つの和は計算機の精度まで一致します。`));
      const XR2 = 1.5, top = Math.max(1.15 * full, 1.15 * periodized(s, 0, 40), 1.1);
      const f1 = L.fig(g1, { x: [-XR2, XR2], y: [-0.08 * top, top], aspect: 0.7, maxH: 340, xlabel: tx`\(x\)`, ylabel: tx`\(F(x)\)` });
      for (let n = -5; n <= 5; n++) f1.line(L.sample(-XR2, XR2, 300, (x) => [x, gauss(s, x + n)]), { c: 'c1', w: 1.1, op: 0.55 });
      f1.line(L.sample(-XR2, XR2, 500, (x) => [x, periodized(s, x, 40)]), { c: 'ink', w: 2.6, layer: 'main' });
      const drawPartial = (k) => { f1.clear('over'); f1.line(L.sample(-XR2, XR2, 600, (x) => [x, dual(s, x, k)]), { c: 'c2', w: 1.8, layer: 'over' }); f1.text(XR2 - 0.05, 0.93 * top, tx`\(N=${k}\)`, { anchor: 'end', c: 'c2', layer: 'over' }); };
      f1.handle(x0, full, { c: 'hl', axis: 'x', bounds: [-XR2, XR2, 0, top], label: T('the point x', '点 x'), onDrag: (X) => { st.x0 = Math.round(clamp(X, -XR2, XR2) * 100) / 100; ctx.redraw(); return [st.x0, periodized(s, st.x0, 40)]; } });
      const KR2 = 6.5, f2 = L.fig(g2, { x: [-KR2, KR2], y: [-0.05 * s, 1.15 * s], aspect: 0.7, maxH: 340, xlabel: tx`\(\xi\)`, ylabel: tx`\(\hat f(\xi)\)` });
      f2.line(L.sample(-KR2, KR2, 400, (k) => [k, s * Math.exp(-PI * s * s * k * k)]), { c: 'c2', w: 1.4, dash: '5 4' });
      for (let k = -6; k <= 6; k++) { const h = s * Math.exp(-PI * s * s * k * k), on = Math.abs(k) <= N; f2.seg([k, 0], [k, h], { c: 'c2', w: 2.6, op: on ? 1 : 0.3 }); f2.dot(k, h, { c: 'c2', r: 3.4, op: on ? 1 : 0.3, layer: 'main' }); }
      // convergence of both sides
      const errS = [], errD = []; for (let k = 0; k <= NP; k++) { errS.push([k, Math.log10(Math.max(1e-17, Math.abs(periodized(s, x0, k) - full)))]); errD.push([k, Math.log10(Math.max(1e-17, Math.abs(dual(s, x0, k) - full)))]); }
      const f3 = L.fig(g3, { x: [0, NP], y: [-17, 3], aspect: 0.3, maxH: 230, xlabel: T('terms N on each side', '各側の項数 N'), ylabel: T('error (log scale)', '誤差（対数目盛）'), ticksY: [[0, '1'], [-4, '1e−4'], [-8, '1e−8'], [-12, '1e−12'], [-16, '1e−16']] });
      f3.line(errS, { c: 'c1', w: 2 }); f3.line(errD, { c: 'c2', w: 2 });
      errS.forEach(([k, e]) => f3.dot(k, e, { c: 'c1', r: 2.6, layer: 'main' })); errD.forEach(([k, e]) => f3.dot(k, e, { c: 'c2', r: 2.6, layer: 'main' }));
      f3.vline(N, { c: 'hl', w: 1.6, dash: '4 3' });
      drawPartial(N);
      st.anim = L.animator(ah, (dt, t, lab) => { const k = Math.min(N, Math.floor(t / 0.6)); drawPartial(k); lab.textContent = T(`N = ${k}: frequencies up to ${k}`, `N = ${k}：周波数 ${k} まで`); return k < N; }, { autoplay: false, once: true, initialT: 999, playLabel: T('Build the dual sum', '双対側の和を組み立てる') });
      L.legend(leg, [{ c: 'c1', label: T(tx`translates \(f(x+n)\); space-side error`, tx`平行移動 \(f(x+n)\)、空間側の誤差`) }, { c: 'ink', label: tx`\(F(x)=\sum_nf(x+n)\)` }, { c: 'c2', label: T(tx`\(\hat f\), its samples and the dual sum; its error`, tx`\(\hat f\)、その標本、双対側の和と誤差`) }, { c: 'hl', kind: 'dot', label: T(tx`the point \(x\)`, tx`点 \(x\)`) }]);
      const t = 1 / (s * s), th1 = theta(t), th2 = s * theta(s * s);
      ctx.readout([
        { k: tx`\(\sum_{|n|\le${N}}f(x+n)\)`, v: tx`\(${nt(periodized(s, x0, N), 10)}\)` },
        { k: tx`\(\sum_{|k|\le${N}}\hat f(k)e^{2\pi ikx}\)`, v: tx`\(${nt(dual(s, x0, N), 10)}\)` },
        { k: T('both sides, all terms', '両側、全項'), v: tx`\(${full.toFixed(14)}\)`, tone: 'key' },
        { k: T('difference of the full sums', '全項の和の差'), v: tx`\(${sci(Math.abs(full - fullD), 2)}\)`, tone: 'good' },
        { k: tx`\(\theta(t)=\sum e^{-\pi n^2t},\ t=1/s^2\)`, v: tx`\(\theta(${nt(t, 3)})=${nt(th1, 10)}\)` },
        { k: tx`\(t^{-1/2}\theta(1/t)\)`, v: tx`\(${nt(th2, 10)}\)` },
      ], T(tx`At \(x=0\) Poisson summation is Jacobi's identity \(\theta(t)=t^{-1/2}\theta(1/t)\): a sum that converges slowly for small \(t\) equals one that converges fast. That symmetry is what gives the Riemann zeta function its functional equation.`, tx`\(x=0\) ではポアソン和公式はヤコビの恒等式 \(\theta(t)=t^{-1/2}\theta(1/t)\) です。小さい \(t\) でゆっくり収束する和が、速く収束する和に等しいのです。リーマンゼータ関数の関数等式はこの対称性から生まれます。`));
    },
  };

  /* ================= lab 3: a 2D transform as a 3D surface (3D) ================= */
  const W3 = 6, SC = 1.2 / W3, HZ3 = 1.1, APN = [T('circular', '円形'), T('square', '正方形'), T('double-slit', '二重スリット'), T('annular', '輪帯')];
  const edgeOf = (shape, Dm) => (shape === 2 ? 0.6 * Dm : Dm / 2);
  D['ft-aperture'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, shape = clamp(Math.round(v.shape), 0, 3), Dm = clamp(v.D, 0.4, 1.6), logS = clamp(Math.round(v.scale), 0, 1);
      if (st.p0 === undefined) { st.p0 = 1.6; st.q0 = 0.9; }
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2); st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const key = shape + ':' + Dm.toFixed(3);
      if (st.key !== key) { st.key = key; st.dif = diffraction(shape, Dm); }
      const d = st.dif, I0 = d.at(0, 0) ** 2, kmax = Math.round(W3 / d.dk);
      const H = (I) => (logS ? clamp((Math.log10(Math.max(I / I0, 1e-12)) + 4) / 4, 0, 1) : I / I0);
      let inWin = 0; for (let b = -kmax; b <= kmax; b++) for (let a = -kmax; a <= kmax; a++) inWin += d.at(a, b) ** 2 * d.dk * d.dk;
      const pa = Math.round(st.p0 / d.dk), qa = Math.round(st.q0 / d.dk), pn = d.at(pa, qa) ** 2, pe = apertureFT(shape, Dm, pa * d.dk, qa * d.dk) ** 2;
      st.cur = { shape, Dm, logS, d, I0, H, kmax, key: key + ':' + logS };
      L.setText(st.cap1, T(tx`The Fraunhofer pattern of a ${APN[shape]} aperture of size \(D=${nt(Dm, 2)}\): the surface \(|\hat f(\xi,\eta)|^2/|\hat f(0,0)|^2\)${logS ? ' on a log scale (four decades)' : ''} over \(|\xi|,|\eta|\le${W3}\), computed by a \(256\times256\) FFT.${shape < 2 ? ' The orange curve marks the first zeros around the central peak.' : ''} Drag the gold probe over the surface.`, tx`大きさ \(D=${nt(Dm, 2)}\) の${APN[shape]}開口のフラウンホーファー回折像です。曲面は \(|\xi|,|\eta|\le${W3}\) での \(|\hat f(\xi,\eta)|^2/|\hat f(0,0)|^2\)${logS ? '（対数目盛、4 桁）' : ''}で、\(256\times256\) の FFT で計算しています。${shape < 2 ? 'オレンジの曲線は中央の山を囲む最初の零点を示します。' : ''}金色の探針を曲面の上でドラッグしてください。`));
      L.setText(st.cap2, T(tx`The aperture \(f=\mathbf 1_A\) in the plane (drag the gold edge to resize it).`, tx`平面内の開口 \(f=\mathbf 1_A\) です（金色の縁をドラッグして大きさを変えられます）。`));
      L.setText(st.cap3, T(tx`The cut \(\eta=0\): FFT values (dots) against the exact transform (line)${logS ? ', log scale' : ''}.`, tx`切り口 \(\eta=0\) です。FFT の値（点）と厳密な変換（線）を比べています${logS ? '（対数目盛）' : ''}。`));
      // the aperture
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const fa = L.fig(st.g2, { x: [-1, 1], y: [-1, 1], equal: true, maxH: 220, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
      fa.raster((x, y) => (inside(shape, Dm, x, y) ? 0.95 : 0.02), { cmap: 'seq', res: 2 });
      const ex = edgeOf(shape, Dm);
      fa.handle(ex, 0, { c: 'hl', axis: 'x', bounds: [0.2, 0.96, 0, 0], label: T('the aperture size D', '開口の大きさ D'), onDrag: (X) => { const nd = Math.round(clamp(shape === 2 ? X / 0.6 : 2 * X, 0.4, 1.6) * 20) / 20; ctx.set('D', nd); return [edgeOf(shape, nd), 0]; } });
      const fc = L.fig(st.g3, { x: [0, W3], y: [logS ? -4.2 : -0.05, logS ? 0.7 : 1.18], aspect: 0.55, maxH: 230, xlabel: tx`\(\xi\)`, ylabel: logS ? T(tx`\(\log_{10}\) intensity`, tx`\(\log_{10}\) 強度`) : T('intensity', '強度') });
      const yv = (I) => (logS ? Math.log10(Math.max(I / I0, 1e-12)) : I / I0);
      fc.line(L.sample(0, W3, 600, (k) => [k, Math.max(logS ? -4.2 : -1, yv(apertureFT(shape, Dm, k, 0) ** 2))]), { c: 'c1', w: 1.8 });
      for (let a = 0; a <= kmax; a++) { const y = yv(d.at(a, 0) ** 2); if (y > (logS ? -4.2 : -1)) fc.dot(a * d.dk, y, { c: 'c2', r: 2.2, layer: 'main' }); }
      if (shape === 0) fc.vline(1.2197 / Dm, { c: 'c2', w: 1.2, dash: '4 3' });
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', label: T('exact transform', '厳密な変換') }, { c: 'c2', kind: 'dot', label: T('FFT samples; the first zeros', 'FFT の標本、最初の零点') }, { c: 'hl', kind: 'dot', label: T('the probe; the aperture edge', '探針、開口の縁') }]);
      ctx.readout([
        { k: tx`\(\hat f(0,0)=\text{area}\)`, v: tx`\(${nt(d.at(0, 0), 4)}\ (${nt(apertureArea(shape, Dm), 4)})\)` },
        { k: tx`\(\iint|f|^2\,dx\,dy\)`, v: tx`\(${nt(d.ex, 6)}\)`, tone: 'key' },
        { k: tx`\(\iint|\hat f|^2\,d\xi\,d\eta\)`, v: tx`\(${nt(d.ek, 6)}\)`, tone: 'good' },
        { k: T(tx`share inside \(|\xi|,|\eta|\le${W3}\)`, tx`\(|\xi|,|\eta|\le${W3}\) の中の割合`), v: tx`\(${nt((100 * inWin) / d.ek, 2)}\%\)` },
        { k: T(tx`probe at \((${nt(pa * d.dk, 2)},${nt(qa * d.dk, 2)})\): FFT, exact`, tx`探針 \((${nt(pa * d.dk, 2)},${nt(qa * d.dk, 2)})\)：FFT、厳密`), v: tx`\(${sci(pn / I0, 3)},\ ${sci(pe / I0, 3)}\)` },
        ...(shape === 0 ? [{ k: T('first dark ring', '最初の暗環'), v: tx`\(\rho=1.2197/D=${nt(1.2197 / Dm, 3)}\)` }] : []),
      ], T(tx`Plancherel: the energy of the aperture equals the energy of its pattern, here to \(${sci(Math.abs(d.ex - d.ek), 1)}\) (the FFT obeys the discrete Parseval identity exactly). Shrinking \(D\) spreads the pattern by \(1/D\) and lowers its peak \(\text{area}^2\propto D^4\): the uncertainty principle in two dimensions.`, tx`プランシュレルの定理：開口のエネルギーは回折像のエネルギーに等しく、ここでは差が \(${sci(Math.abs(d.ex - d.ek), 1)}\) です（FFT は離散版のパーセバルの等式を厳密に満たします）。\(D\) を小さくすると像は \(1/D\) だけ広がり、山の高さ \(\text{面積}^2\propto D^4\) は下がります。2 次元の不確定性原理です。`));

      const apply = () => {
        const Sc = st.S3; if (!Sc || st.flat) return;
        const c = st.cur;
        if (st.drawn !== c.key) {
          st.drawn = c.key;
          st.surf.update((X, Y) => HZ3 * c.H(c.d.at(Math.round(X / SC / c.d.dk), Math.round(Y / SC / c.d.dk)) ** 2));
          const zr = [];
          if (c.shape === 0) { const r = (1.2197 / c.Dm) * SC; for (let i = 0; i <= 160; i++) { const t = (TAU * i) / 160; zr.push([r * Math.cos(t), r * Math.sin(t), 0.004]); } }
          if (c.shape === 1) { const r = SC / c.Dm; zr.push([r, r, 0.004], [-r, r, 0.004], [-r, -r, 0.004], [r, -r, 0.004], [r, r, 0.004]); }
          st.zero.update(zr.length ? zr : [[0, 0, -1], [0, 0, -1.001]]); st.zero.visible = zr.length > 0;
        }
        const pa2 = Math.round(st.p0 / c.d.dk), qa2 = Math.round(st.q0 / c.d.dk), z = HZ3 * c.H(c.d.at(pa2, qa2) ** 2), hp = [pa2 * c.d.dk * SC, qa2 * c.d.dk * SC, z];
        st.hdl.setPlane([0, 0, 1], hp); st.hdl.at(hp); st.stick.update([[hp[0], hp[1], 0], hp]);
        Sc.invalidate();
      };
      const drawFallback = () => {
        st.v3.replaceChildren();
        L.setText(L.h('p', 'lab-cap', st.v3), T('Without 3D the pattern is shown as a map: brightness is the height of the surface.', '3D が使えないので、回折像を地図として示します。明るさが曲面の高さです。'));
        const c = st.cur, f = L.fig(st.v3, { x: [-W3, W3], y: [-W3, W3], equal: true, maxH: 440, xlabel: tx`\(\xi\)`, ylabel: tx`\(\eta\)` });
        f.raster((x, y) => clamp(c.H(c.d.at(Math.round(x / c.d.dk), Math.round(y / c.d.dk)) ** 2), 0, 1), { cmap: 'seq', res: 3, refine: false });
      };
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.8, maxH: 520, camera: [2.9, -4.1, 2.7], target: [0, 0, 0.25], fov: 32,
        label: T('The diffraction pattern of an aperture drawn as a surface: the squared modulus of its two-dimensional Fourier transform. Drag the gold probe on the surface; drag elsewhere to rotate.', '開口の回折像を曲面として描いた 3D 図。高さは 2 次元フーリエ変換の絶対値の 2 乗です。曲面上の金色の探針をドラッグでき、それ以外のドラッグで回転します。'),
        init(Sc) {
          st.flat = false; st.S3 = Sc; st.drawn = null;
          Sc.box([2.5, 2.5, 0.04], [0, 0, -0.025], { c: 'muted', rough: 0.6 });
          st.surf = Sc.graph(() => 0, { x: [-1.2, 1.2], y: [-1.2, 1.2], nu: 96, nv: 96, zRange: [0, HZ3 * 0.75], cmap: 'seq', rough: 0.5, coat: 0.15 });
          st.zero = Sc.tube([[0, 0, -1], [0, 0, -1.001]], { c: 'c2', r: 0.008, n: 160 });
          st.stick = Sc.tube([[0, 0, 0], [0, 0, 0.1]], { c: 'hl', r: 0.008 });
          Sc.label(tx`\(\xi\)`, [1.36, -1.25, 0], { math: true, c: 'muted', occlude: true });
          Sc.label(tx`\(\eta\)`, [-1.28, 1.36, 0], { math: true, c: 'muted', occlude: true });
          st.hdl = Sc.handle([0, 0, 0], { c: 'hl', r: 0.05, bounds: [-1.2, 1.2, -1.2, 1.2], onDrag: (q) => {
            const c = st.cur, pa2 = Math.round(clamp(q.x / SC, -W3, W3) / c.d.dk), qa2 = Math.round(clamp(q.y / SC, -W3, W3) / c.d.dk);
            st.p0 = pa2 * c.d.dk; st.q0 = qa2 * c.d.dk; ctx.redraw();
            return [st.p0 * SC, st.q0 * SC, HZ3 * c.H(c.d.at(pa2, qa2) ** 2)];
          } });
          apply(); Sc.fitStage?.();
        },
        update() { apply(); },
        fallback() { st.flat = true; setTimeout(() => drawFallback(), 0); },
      });
      if (st.flat) drawFallback();
    },
  };
})();
