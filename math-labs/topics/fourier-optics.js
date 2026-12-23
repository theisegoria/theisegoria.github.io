'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * Radix-2 FFT (forward e^{-2 pi i k n / N}; the inverse divides by N), in 1D and 2D on row-major arrays.
   * 4f bench: f = 100 mm, lambda = 633 nm, object field 2 mm wide on 128 x 128 points under a Gaussian laser beam.
   * Field on a card a distance d behind lens 1 (object in its front focal plane):
   *   U_d(u) propto sum t(xi) exp(i pi (f - d) |xi|^2 / (lam f^2)) exp(-2 pi i xi.u / (lam f)); u = lam f k / (N dx).
   * Abbe: image = |IFFT(FFT(t) H)|^2 on a 128 x 128 periodic grid.
   * Hologram (2D, lengths in wavelengths): R = e^{i k y sin th}, O = A sqrt(z0/r) e^{i k r}, t = |R + O|^2 / max,
   * replay field t R propagated by its angular spectrum, e^{i kz z}, kz = sqrt(k^2 - ky^2) (evanescent waves dropped).
   */
  function fft(re, im, inv = false) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let len = 2; len <= n; len <<= 1) {
      const ang = ((inv ? 2 : -2) * PI) / len, wr = Math.cos(ang), wi = Math.sin(ang), h = len >> 1;
      for (let i = 0; i < n; i += len) {
        let cr = 1, ci = 0;
        for (let k = 0; k < h; k++) {
          const a = i + k, b = a + h, xr = re[b] * cr - im[b] * ci, xi = re[b] * ci + im[b] * cr;
          re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
          const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
        }
      }
    }
    if (inv) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
  }
  function fft2(re, im, N, inv = false) {
    const r = new Float64Array(N), m = new Float64Array(N);
    for (let y = 0; y < N; y++) { for (let x = 0; x < N; x++) { r[x] = re[y * N + x]; m[x] = im[y * N + x]; } fft(r, m, inv); for (let x = 0; x < N; x++) { re[y * N + x] = r[x]; im[y * N + x] = m[x]; } }
    for (let x = 0; x < N; x++) { for (let y = 0; y < N; y++) { r[y] = re[y * N + x]; m[y] = im[y * N + x]; } fft(r, m, inv); for (let y = 0; y < N; y++) { re[y * N + x] = r[y]; im[y * N + x] = m[y]; } }
  }
  // index k of an unshifted FFT array -> signed frequency index
  const sgn = (k, N) => (k < N / 2 ? k : k - N);

  // ---- the 4f bench ----
  const LAM = 633e-9, FL = 0.1, NG = 128, WF = 2e-3, DX = WF / NG, BEAM = 0.75e-3;
  const fourierSpacing = (p) => (LAM * FL) / p;
  function object4f(obj, p) {
    const t = new Float64Array(NG * NG);
    for (let j = 0; j < NG; j++) for (let i = 0; i < NG; i++) {
      const x = (i - NG / 2 + 0.5) * DX, y = (j - NG / 2 + 0.5) * DX, fx = (((x / p) % 1) + 1) % 1, fy = (((y / p) % 1) + 1) % 1;
      let v;
      if (obj === 0) v = fx < 0.5 ? 1 : 0;
      else if (obj === 1) v = fx > 0.25 && fy > 0.25 ? 1 : 0;
      else v = Math.hypot(x, y) <= p / 2 ? 1 : 0;
      t[j * NG + i] = obj === 2 ? v : v * Math.exp(-(x * x + y * y) / (BEAM * BEAM));
    }
    return t;
  }
  // intensity on a card at distance d (m) behind lens 1, shifted so that the zero frequency is at the center
  function cardField(t, d) {
    const re = new Float64Array(NG * NG), im = new Float64Array(NG * NG), c = (PI * (FL - d)) / (LAM * FL * FL);
    for (let j = 0; j < NG; j++) for (let i = 0; i < NG; i++) {
      const x = (i - NG / 2 + 0.5) * DX, y = (j - NG / 2 + 0.5) * DX, ph = c * (x * x + y * y), q = j * NG + i;
      re[q] = t[q] * Math.cos(ph); im[q] = t[q] * Math.sin(ph);
    }
    fft2(re, im, NG);
    const I = new Float64Array(NG * NG);
    for (let j = 0; j < NG; j++) for (let i = 0; i < NG; i++) { const s = ((j + NG / 2) % NG) * NG + ((i + NG / 2) % NG), q = s; I[j * NG + i] = re[q] * re[q] + im[q] * im[q]; }
    return I;   // I[j][i] at u = (i - NG/2) du, du = lam f / WF
  }
  const DU = (LAM * FL) / WF;
  // the 4f image: two forward transforms give t(-x, -y)
  function image4f(t) {
    const re = Float64Array.from(t), im = new Float64Array(NG * NG);
    fft2(re, im, NG); fft2(re, im, NG);
    return Array.from(re, (v, q) => Math.hypot(v, im[q]) / (NG * NG));
  }

  // ---- Abbe and Porter ----
  const NA = 128, PM = 8;
  function abbeObject(obj) {
    const t = new Float64Array(NA * NA);
    for (let j = 0; j < NA; j++) for (let i = 0; i < NA; i++) {
      const mesh = i % PM >= 2 && j % PM >= 2 ? 1 : 0;
      const letter = (i >= 40 && i < 54 && j >= 28 && j < 100) || (i >= 40 && i < 90 && j >= 86 && j < 100) || (i >= 40 && i < 78 && j >= 58 && j < 71);
      t[j * NA + i] = obj === 0 ? mesh : obj === 1 ? (letter ? mesh : 0) : i % PM >= 4 ? 1 : 0;
    }
    return t;
  }
  function abbeMask(filt, r, ki, kj) {
    const f = Math.hypot(ki, kj);
    if (filt === 1) return Math.abs(kj) <= Math.max(0, r - 1) ? 1 : 0;
    if (filt === 2) return Math.abs(ki) <= Math.max(0, r - 1) ? 1 : 0;
    if (filt === 3) return f <= r ? 1 : 0;
    if (filt === 4) return f > r ? 1 : 0;
    return 1;
  }
  const specCache = {};
  function abbeSpectrum(obj) {
    if (specCache[obj]) return specCache[obj];
    const t = abbeObject(obj), re = Float64Array.from(t), im = new Float64Array(NA * NA);
    fft2(re, im, NA);
    return (specCache[obj] = { t, re, im });
  }
  function abbe(obj, filt, r) {
    const S = abbeSpectrum(obj), re = Float64Array.from(S.re), im = Float64Array.from(S.im);
    let passed = 0, total = 0;
    for (let j = 0; j < NA; j++) for (let i = 0; i < NA; i++) { const q = j * NA + i, m = abbeMask(filt, r, sgn(i, NA), sgn(j, NA)), p2 = re[q] ** 2 + im[q] ** 2; total += p2; passed += m * p2; re[q] *= m; im[q] *= m; }
    fft2(re, im, NA, true);
    const I = new Float64Array(NA * NA); for (let q = 0; q < NA * NA; q++) I[q] = re[q] ** 2 + im[q] ** 2;
    return { I, passed: passed / total, S };
  }

  // ---- the hologram ----
  const HN = 1024, HL = 256, HDY = HL / HN, HAP = 20, YV = 25, ZV = 50, NZ = 150, K = TAU;
  const holoO = (y, z0, y0) => { const r = Math.hypot(z0, y - y0), a = 0.7 * Math.sqrt(z0 / r); return [a * Math.cos(K * r), a * Math.sin(K * r)]; };
  const holoR = (y, th) => [Math.cos(K * y * Math.sin(th)), Math.sin(K * y * Math.sin(th))];
  // intensity |R + O|^2 at a point (y, z) before the plate (z < 0), object at (-z0, y0)
  function recordI(y, z, th, z0, y0) {
    const r = Math.hypot(z + z0, y - y0), a = 0.7 * Math.sqrt(z0 / Math.max(r, 0.5)), ph = K * (y * Math.sin(th) + z * Math.cos(th));
    const re = Math.cos(ph) + a * Math.cos(K * r), im = Math.sin(ph) + a * Math.sin(K * r);
    return re * re + im * im;
  }
  function holoT(th, z0, y0) {
    const t = new Float64Array(HN); let mx = 0;
    for (let n = 0; n < HN; n++) { const y = (n - HN / 2) * HDY; if (Math.abs(y) > HAP) continue; const R = holoR(y, th), O = holoO(y, z0, y0), v = (R[0] + O[0]) ** 2 + (R[1] + O[1]) ** 2; t[n] = v; mx = Math.max(mx, v); }
    for (let n = 0; n < HN; n++) t[n] /= mx || 1;
    return t;
  }
  // replay: field t R propagated to rows z = 0 .. ZV; returns visible arrays (|y| <= YV)
  function replay(th, z0, y0) {
    const t = holoT(th, z0, y0), re0 = new Float64Array(HN), im0 = new Float64Array(HN);
    for (let n = 0; n < HN; n++) { const y = (n - HN / 2) * HDY, R = holoR(y, th); re0[n] = t[n] * R[0]; im0[n] = t[n] * R[1]; }
    return { ...propagate(re0, im0), t };
  }
  // where the conjugate term R^2 O* alone comes to its brightest point: the real image
  function conjFocus(th, z0, y0) {
    const re0 = new Float64Array(HN), im0 = new Float64Array(HN);
    for (let n = 0; n < HN; n++) { const y = (n - HN / 2) * HDY; if (Math.abs(y) > HAP) continue; const R = holoR(y, th), O = holoO(y, z0, y0), r2 = R[0] * R[0] - R[1] * R[1], i2 = 2 * R[0] * R[1]; re0[n] = r2 * O[0] + i2 * O[1]; im0[n] = i2 * O[0] - r2 * O[1]; }
    const P = propagate(re0, im0, 2 * ZV); let b = -1, at = [0, 0];
    P.rows.forEach(([R, Mi], s) => { const z = (2 * ZV * s) / NZ; if (z < 5) return; for (let i = 0; i < R.length; i++) { const a = R[i] * R[i] + Mi[i] * Mi[i]; if (a > b) { b = a; at = [z, (i - P.nv) * HDY]; } } });
    return at;
  }
  function propagate(re0, im0, zmax = ZV) {
    // the grid is centered: shift so that index 0 is y = 0 before transforming
    const A = new Float64Array(HN), B = new Float64Array(HN);
    for (let n = 0; n < HN; n++) { A[n] = re0[(n + HN / 2) % HN]; B[n] = im0[(n + HN / 2) % HN]; }
    fft(A, B);
    const nv = Math.round(YV / HDY), rows = [];
    for (let s = 0; s <= NZ; s++) {
      const z = (zmax * s) / NZ, r = new Float64Array(HN), m = new Float64Array(HN);
      for (let k = 0; k < HN; k++) { const ky = (TAU * sgn(k, HN)) / HL, kz2 = K * K - ky * ky; if (kz2 <= 0) continue; const ph = Math.sqrt(kz2) * z, c = Math.cos(ph), sn = Math.sin(ph); r[k] = A[k] * c - B[k] * sn; m[k] = A[k] * sn + B[k] * c; }
      fft(r, m, true);
      const R = new Float32Array(2 * nv + 1), Mi = new Float32Array(2 * nv + 1);
      for (let i = -nv; i <= nv; i++) { const q = (i + HN) % HN; R[i + nv] = r[q]; Mi[i + nv] = m[q]; }
      rows.push([R, Mi]);
    }
    return { rows, nv };
  }
  const realImage = (th, z0, y0) => [z0, y0 + 2 * z0 * Math.sin(th)];
  const fringe = (th, thO) => 1 / Math.abs(Math.sin(th) - Math.sin(thO));
  const M = { fft, fft2, sgn, object4f, cardField, image4f, fourierSpacing, abbeObject, abbeMask, abbe, holoT, replay, conjFocus, recordI, realImage, fringe, LAM, FL, NG, WF, DX, DU, NA, PM, HN, HL, HDY, YV, ZV, NZ };
  (window.LabModels = window.LabModels || {})['fourier-optics'] = M;

  function frame(ctx, st) {
    if (st.frame && st.frame.isConnected) return;
    ctx.host.replaceChildren();
    st.frame = L.h('div', '', ctx.host);
    const row = L.h('div', 'lab-row is-wide', st.frame);
    st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
    st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
    st.g2 = L.h('div', '', st.c2);
    st.leg = L.h('div', '', st.frame);
  }
  // log brightness of an intensity map, 0..1 over four decades below its maximum
  const logMap = (I) => { let mx = 0; for (const v of I) mx = Math.max(mx, v); return Array.from(I, (v) => clamp((Math.log10(v / (mx || 1) + 1e-12) + 4) / 4, 0, 1)); };
  function paint(cv, vals, n, rgb) {
    const g = cv.getContext('2d'), img = g.createImageData(n, n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const v = vals[(n - 1 - j) * n + i], q = 4 * (j * n + i), c = rgb(v); img.data[q] = c[0]; img.data[q + 1] = c[1]; img.data[q + 2] = c[2]; img.data[q + 3] = 255; }
    g.putImageData(img, 0, 0);
  }
  const red = (b) => [24 + 231 * b, 22 + 70 * b * b, 26 + 50 * b * b];

  /* ================= 1. the 4f bench ================= */
  const SC = 1.6, XL1 = SC, XL2 = 3 * SC, XIM = 4 * SC, XC = (d) => XL1 + SC * d;   // display positions along the rail
  D['fo-4f'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx; frame(ctx, st);
      const obj = Math.round(v.obj), p = v.p * 1e-6, d = v.d * FL;
      const t = object4f(obj, p), I = cardField(t, d), Lg = logMap(I);
      st.t = t; st.Lg = Lg;
      L.setText(st.cap1, T(tx`A 4f bench: a helium-neon laser and beam expander, the transparency (${['a line grating', 'a wire mesh', 'a round hole'][obj]}), lens 1, a frosted card, lens 2 and a screen where the inverted image forms. Both lenses have \(f=100\) mm and the Fourier plane lies midway. Drag the gold knob on the card's post along the rail: the spectrum is sharp only at \(d=f\). Parts are drawn enlarged; distances along the rail are to scale.`, tx`4f の光学台：ヘリウムネオンレーザーとビームエキスパンダー、透過物体（${['線格子', '金網', '円い穴'][obj]}）、レンズ 1、すりガラスのカード、レンズ 2、倒立像ができるスクリーンです。どちらのレンズも \(f=100\) mm で、フーリエ面は真ん中にあります。カードの支柱の金色のつまみをレールに沿ってドラッグしてください。スペクトルが鋭いのは \(d=f\) のときだけです。部品は拡大して描いていて、レールに沿った距離は縮尺どおりです。`));
      st.g2.replaceChildren();
      L.setText(L.h('p', 'lab-cap', st.g2), T(tx`The card at \(d=${fmt(v.d, 3)}f\): intensity across a \(4\) mm square, logarithmic brightness. At \(d=f\) this is \(|T(u/\lambda f,v/\lambda f)|^2\).`, tx`\(d=${fmt(v.d, 3)}f\) のカード：\(4\) mm 四方の強度を対数の明るさで描いています。\(d=f\) では \(|T(u/\lambda f,v/\lambda f)|^2\) です。`));
      const um = (DU * NG) / 2 * 1e3, f1 = L.fig(st.g2, { x: [-um, um], y: [-um, um], equal: true, grid: false, maxH: 260, xlabel: tx`\(u\) (mm)`, ylabel: tx`\(v\) (mm)` });
      const at = (x, y) => { const i = clamp(Math.round(x / (DU * 1e3) + NG / 2), 0, NG - 1), j = clamp(Math.round(y / (DU * 1e3) + NG / 2), 0, NG - 1); return Lg[j * NG + i]; };
      f1.raster((x, y) => red(at(x, y)), { pixel: true, res: 2 });
      L.setText(L.h('p', 'lab-cap', st.g2), T(tx`Cut along \(v=0\), linear, relative to the brightest point. Dashed lines: the orders \(u_m=m\lambda f/p\).`, tx`\(v=0\) に沿った断面を線形で、最も明るい点に対する比として描いています。破線は次数の位置 \(u_m=m\lambda f/p\) です。`));
      let mx = 0; for (const q of I) mx = Math.max(mx, q);
      const g = L.fig(st.g2, { x: [-um, um], y: [0, 1.08], aspect: 0.4, maxH: 170, xlabel: tx`\(u\) (mm)`, ylabel: tx`\(I/I_{\max}\)` });
      g.line(L.seq(NG, (i) => [(i - NG / 2) * DU * 1e3, I[(NG / 2) * NG + i] / mx]), { c: 'c2', w: 2.2 });
      const sp = fourierSpacing(p) * 1e3;
      if (obj < 2) for (let m = -6; m <= 6; m++) if (Math.abs(m * sp) < um) g.vline(m * sp, { c: 'muted', dash: '3 3', w: 1, layer: 'under' });
      st.leg.replaceChildren();
      L.legend(st.leg, [{ kind: 'fill', c: 'c2', label: T('light on the card (log brightness)', 'カード上の光（対数の明るさ）') }, { c: 'muted', dash: true, label: T(tx`orders \(m\lambda f/p\)`, tx`次数 \(m\lambda f/p\)`) }]);
      ctx.readout([
        { k: T(tx`order spacing \(\lambda f/p\)`, tx`次数の間隔 \(\lambda f/p\)`), v: obj < 2 ? tx`\(${fmt(sp, 4)}\ \mathrm{mm}\)` : T('n/a', '該当なし'), tone: 'key' },
        { k: T(tx`Airy radius \(1.22\lambda f/p\) (round hole)`, tx`エアリー半径 \(1.22\lambda f/p\)（円い穴）`), v: tx`\(${fmt(1.22 * sp, 4)}\ \mathrm{mm}\)` },
        { k: T(tx`card defocus \(d-f\)`, tx`カードのずれ \(d-f\)`), v: tx`\(${fmt((d - FL) * 1e3, 3)}\ \mathrm{mm}\)` },
        { k: T('image after lens 2', 'レンズ 2 の後の像'), v: T(tx`inverted, magnification \(-1\)`, tx`倒立、倍率 \(-1\)`) },
      ], Math.abs(v.d - 1) < 0.005 ? T('The card is in the Fourier plane: every spatial frequency is a sharp spot.', 'カードはフーリエ面にあります。各空間周波数が鋭い点になっています。') : T(tx`Off the Fourier plane the quadratic phase \(e^{i\pi(f-d)\xi^2/\lambda f^2}\) smears each spot.`, tx`フーリエ面から外れると、2 次の位相 \(e^{i\pi(f-d)\xi^2/\lambda f^2}\) が各点をにじませます。`));
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.9 : 0.6, maxH: 480, camera: (ctx.host.clientWidth || 900) < 560 ? [-4.6, -11.5, 4.4] : [-3.6, -8.8, 3.3], target: [1.9, 0, 0], fov: 36,
        label: T('3D 4f optical bench with a laser, transparency, two lenses, a sliding card and an image screen. Drag to rotate.', 'レーザー、透過物体、2 枚のレンズ、動くカード、像のスクリーンをもつ 3D の 4f 光学台。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; const TH = S.THREE;
          const alu = S.mat('#c7ccd2', { metal: 0.95, rough: 0.28 }), black = S.mat('#1c1e21', { rough: 0.45, coat: 0.4 }), glass = S.mat('#e6f0f5', { glass: true, thickness: 0.12, ior: 1.52 });
          const box = (w, dd, h, m, x, y, z) => { const o = new TH.Mesh(new TH.BoxGeometry(w, dd, h), m); o.position.set(x, y, z); S.add(o); return o; };
          const cylX = (r1, r2, len, m, x) => { const o = new TH.Mesh(new TH.CylinderGeometry(r2, r1, len, 48, 1, false).rotateZ(-PI / 2), m); o.position.set(x, 0, 0); S.add(o); return o; };
          const carrier = (x, grp) => { const a = new TH.Mesh(new TH.BoxGeometry(0.34, 0.5, 0.1), black); a.position.set(x, 0, -0.66); const b = new TH.Mesh(new TH.CylinderGeometry(0.05, 0.05, 0.56, 24).rotateX(PI / 2), alu); b.position.set(x, 0, -0.36); (grp || S.scene).add(a, b); S.invalidate(); };
          box(10.6, 0.36, 0.22, alu, 2.4, 0, -0.82);
          // laser and expander
          cylX(0.2, 0.2, 1.4, black, -2.7); cylX(0.205, 0.205, 0.22, S.mat('#b22b25', { rough: 0.4, coat: 0.6 }), -2.25); carrier(-3.0); carrier(-2.3);
          cylX(0.1, 0.1, 0.35, alu, -1.7); cylX(0.2, 0.2, 0.5, alu, -1.15); carrier(-1.2);
          S.tube([[-1.9, 0, 0], [-1.5, 0, 0]], { c: '#ff3b30', r: 0.015, glow: 1 });
          // beams: collimated to lens 1, focused to the Fourier plane, diverging to lens 2, collimated to the image
          const beamM = S.mat('#ff3b30', { glow: 0.5, opacity: 0.16 });
          cylX(0.36, 0.36, 2.48, beamM, (-0.9 + XL1) / 2); cylX(0.36, 0.01, SC, beamM, XL1 + SC / 2); cylX(0.01, 0.36, SC, beamM, XL1 + 1.5 * SC); cylX(0.36, 0.36, SC, beamM, XL2 + SC / 2);
          // the transparency on a glass slide
          st.cvO = document.createElement('canvas'); st.cvO.width = st.cvO.height = NG; st.texO = new TH.CanvasTexture(st.cvO); st.texO.colorSpace = TH.SRGBColorSpace;
          const slide = new TH.Mesh(new TH.PlaneGeometry(0.8, 0.8).rotateY(-PI / 2), new TH.MeshBasicMaterial({ map: st.texO, side: TH.DoubleSide })); S.add(slide);
          box(0.05, 0.9, 0.06, black, 0, 0, -0.43); carrier(0);
          // lenses: biconvex glass in black mounts
          const lens = (x) => {
            const prof = []; for (let i = 0; i <= 24; i++) { const r = (0.46 * i) / 24; prof.push(new TH.Vector2(r, 0.07 * (1 - (r / 0.46) ** 2) + 0.012)); }
            for (let i = 24; i >= 0; i--) { const r = (0.46 * i) / 24; prof.push(new TH.Vector2(r, -0.07 * (1 - (r / 0.46) ** 2) - 0.012)); }
            const m = new TH.Mesh(new TH.LatheGeometry(prof, 64).rotateZ(PI / 2), glass); m.position.x = x; S.add(m);
            const ring = new TH.Mesh(new TH.TorusGeometry(0.5, 0.045, 16, 64).rotateY(PI / 2), black); ring.position.x = x; S.add(ring); carrier(x);
          };
          lens(XL1); lens(XL2);
          // the frosted card on its carrier, and the image screen
          st.cvC = document.createElement('canvas'); st.cvC.width = st.cvC.height = NG; st.texC = new TH.CanvasTexture(st.cvC); st.texC.colorSpace = TH.SRGBColorSpace;
          st.card = new TH.Group(); S.add(st.card);
          const cardM = new TH.Mesh(new TH.PlaneGeometry(0.9, 0.9).rotateY(-PI / 2), new TH.MeshBasicMaterial({ map: st.texC, side: TH.DoubleSide })); st.card.add(cardM);
          const cardB = new TH.Mesh(new TH.BoxGeometry(0.03, 0.96, 0.96), black); cardB.position.x = 0.03; st.card.add(cardB); carrier(0, st.card);
          st.cvI = document.createElement('canvas'); st.cvI.width = st.cvI.height = NG; st.texI = new TH.CanvasTexture(st.cvI); st.texI.colorSpace = TH.SRGBColorSpace;
          const scr = new TH.Mesh(new TH.PlaneGeometry(0.9, 0.9).rotateY(-PI / 2), new TH.MeshBasicMaterial({ map: st.texI, side: TH.DoubleSide })); scr.position.x = XIM; S.add(scr);
          box(0.04, 0.96, 0.96, black, XIM + 0.03, 0, 0); carrier(XIM);
          st.hd = S.handle([XC(1), 0, 0.72], { c: 'hl', r: 0.1, plane: [[0, 1, 0], [0, 0, 0]], onDrag: (q) => { const dd = clamp(Math.round(((q.x - XL1) / SC) * 100) / 100, 0.6, 1.4); st.ctx.set('d', dd); return [XC(dd), 0, 0.72]; } });
          S.label(T('He-Ne laser', 'He-Ne レーザー'), [-2.3, 0, 0.4], { small: true });
          S.label(T('transparency', '透過物体'), [0, 0, 0.62], { small: true, align: 'middle' });
          S.label(T('lens 1', 'レンズ 1'), [XL1, 0, 0.72], { small: true, align: 'middle' });
          S.label(T('lens 2', 'レンズ 2'), [XL2, 0, 0.72], { small: true, align: 'middle' });
          S.label(T('image', '像'), [XIM, 0, 0.62], { small: true, align: 'middle' });
          st.lC = S.label(T('card', 'カード'), [XC(1), 0, 0.95], { small: true, align: 'middle' });
        },
        update(S, vv) {
          const xc = XC(vv.d);
          st.card.position.x = xc; st.hd.at([xc, 0, 0.72]); st.lC.set([xc, 0, 0.95]);
          paint(st.cvC, st.Lg, NG, red);
          let mo = 0; for (const q of st.t) mo = Math.max(mo, q);
          paint(st.cvO, Array.from(st.t, (q) => q / (mo || 1)), NG, (b) => [30 + 200 * b, 32 + 200 * b, 36 + 200 * b]);
          const im = image4f(st.t); let mi = 0; for (const q of im) mi = Math.max(mi, q);
          paint(st.cvI, im.map((q) => (q / (mi || 1)) ** 2), NG, (b) => red(Math.sqrt(b)));
          st.texC.needsUpdate = st.texO.needsUpdate = st.texI.needsUpdate = true;
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const h = L.fig(st.v3, { x: [-1, 1], y: [-1, 1], equal: true, maxH: 300, axes: false, grid: false });
          h.raster((x, y) => { const i = clamp(Math.round(((x + 1) / 2) * (NG - 1)), 0, NG - 1), j = clamp(Math.round(((y + 1) / 2) * (NG - 1)), 0, NG - 1); return t[j * NG + i]; }, { cmap: 'seq', pixel: true });
        },
      });
    },
  };

  /* ================= 2. Abbe and Porter: spatial filtering ================= */
  D['fo-abbe'] = {
    render(ctx, v) {
      const obj = Math.round(v.obj), filt = Math.round(v.filt), r = v.r, res = abbe(obj, filt, r), S = res.S;
      const row = L.h('div', 'lab-row', ctx.host), cols = [0, 1, 2].map(() => L.h('div', 'lab-col', row));
      const H = NA / 2, cell = (I, x, y) => I[clamp(Math.floor(y), 0, NA - 1) * NA + clamp(Math.floor(x), 0, NA - 1)];
      L.setText(L.h('p', 'lab-cap', cols[0]), T('Object: the transparency in the front focal plane (white transmits).', '物体：前側焦点面の透過物体（白が光を通します）。'));
      const a = L.fig(cols[0], { x: [0, NA], y: [0, NA], equal: true, maxH: 260, axes: false, grid: false });
      const grey = (b) => { const q = 28 + 214 * clamp(b, 0, 1); return [q, q, q + 4]; };
      a.raster((x, y) => grey(cell(S.t, x, y)), { pixel: true });
      L.setText(L.h('p', 'lab-cap', cols[1]), T(tx`Fourier plane: \(|T|^2\) on a log scale; the light parts pass the filter, the dimmed parts are blocked. Drag the gold handle.`, tx`フーリエ面：\(|T|^2\) を対数目盛で描き、明るい部分がフィルターを通り、暗くした部分はさえぎられます。金色のハンドルをドラッグしてください。`));
      const b = L.fig(cols[1], { x: [-H, H], y: [-H, H], equal: true, maxH: 260, axes: false, grid: false });
      let mx = 0; for (let q = 0; q < NA * NA; q++) mx = Math.max(mx, S.re[q] ** 2 + S.im[q] ** 2);
      b.raster((x, y) => {
        const ki = Math.floor(x), kj = Math.floor(y); let p2 = 0;
        for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const q = ((kj + dj + NA) % NA) * NA + ((ki + di + NA) % NA); p2 = Math.max(p2, S.re[q] ** 2 + S.im[q] ** 2); }
        const val = clamp((Math.log10(p2 / mx + 1e-12) + 5) / 5, 0, 1), pass = abbeMask(filt, r, ki, kj);
        return pass ? red(val) : [18 + 50 * val, 18 + 50 * val, 22 + 50 * val];
      }, { pixel: true });
      const o = { c: 'hl', w: 1.6 };
      if (filt === 1) { b.seg([-H, r - 0.5], [H, r - 0.5], o); b.seg([-H, 0.5 - r], [H, 0.5 - r], o); }
      if (filt === 2) { b.seg([r - 0.5, -H], [r - 0.5, H], o); b.seg([0.5 - r, -H], [0.5 - r, H], o); }
      if (filt >= 3) b.circle(0.5, 0.5, r, o);
      if (filt > 0) b.handle(filt === 1 ? 0.5 : r + 0.5, filt === 1 ? r + 0.5 : 0.5, { c: 'hl', axis: filt === 1 ? 'y' : 'x', bounds: [-H, H, -H, H], label: T('filter size', 'フィルターの大きさ'), onDrag: (x, y) => ctx.set('r', clamp(Math.round(filt === 1 ? y - 0.5 : x - 0.5), 1, 40)) });
      L.setText(L.h('p', 'lab-cap', cols[2]), T(tx`Image: \(|\mathcal F^{-1}[TH]|^2\), what the second lens rebuilds from the light that passed (shown upright).`, tx`像：\(|\mathcal F^{-1}[TH]|^2\)。2 枚目のレンズが通り抜けた光から組み立て直すものです（正立で表示）。`));
      let mi = 0; for (const q of res.I) mi = Math.max(mi, q);
      const c = L.fig(cols[2], { x: [0, NA], y: [0, NA], equal: true, maxH: 260, axes: false, grid: false });
      c.raster((x, y) => grey(cell(res.I, x, y) / (mi || 1)), { pixel: true });
      const orders = [];
      for (let m = -3; m <= 3; m++) for (let n = -3; n <= 3; n++) { const ki = (m * NA) / PM, kj = (n * NA) / PM; if (Math.abs(ki) < H && Math.abs(kj) < H && abbeMask(filt, r, ki, kj)) orders.push(1); }
      ctx.readout([
        { k: T('filter', 'フィルター'), v: T(['open', 'horizontal slit', 'vertical slit', 'pinhole', 'central stop'][filt], ['なし', '水平なスリット', '縦のスリット', 'ピンホール', '中央遮蔽'][filt]), tone: 'key' },
        { k: T(tx`mesh orders \((m,n)\) passed, \(|m|,|n|\le3\)`, tx`通る金網の次数 \((m,n)\)（\(|m|,|n|\le3\)）`), v: tx`\(${orders.length}\)` },
        { k: T('fraction of the light passed', '通る光の割合'), v: tx`\(${fmt(100 * res.passed, 3)}\%\)` },
        { k: T(tx`first mesh order at \(N/p\)`, tx`金網の 1 次の位置 \(N/p\)`), v: tx`\(${NA / PM}\) ${T('frequency pixels', '周波数ピクセル')}` },
      ], filt === 4 ? T('Dark field: with the zero order gone, flat regions go black and only edges scatter light into the image.', '暗視野：0 次を取り除くと平らな部分は黒くなり、縁だけが像に光を散らします。') : T('The image contains only the spatial frequencies that reached the second lens.', '像には、2 枚目のレンズに届いた空間周波数だけが含まれます。'));
    },
  };

  /* ================= 3. the hologram of a point ================= */
  const ZR = 45;   // recording panel depth (wavelengths)
  D['fo-hologram'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const th = v.th * DEG, z0 = v.z0, y0 = v.y0, RP = replay(th, z0, y0), ri = conjFocus(th, z0, y0), rp = realImage(th, z0, y0);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Recording: the object point (gold) and a plane reference wave at \(\theta_r\) meet at the plate (the vertical bar); the colors are the intensity \(|R+O|^2\), and the fringes where they cross the plate are what it records. Drag the object point. Units: wavelengths.`, tx`記録：物体の点（金）と角 \(\theta_r\) の平面参照波が乾板（縦の棒）で出会います。色は強度 \(|R+O|^2\) で、縞が乾板を横切るところが記録されるものです。物体の点をドラッグしてください。単位は波長です。`));
      const f = L.fig(c1, { x: [-ZR, 0], y: [-YV, YV], equal: true, maxH: 330, xlabel: tx`\(z/\lambda\)`, ylabel: tx`\(y/\lambda\)` });
      f.raster((z, y) => clamp(recordI(y, z, th, z0, y0) / 3.2, 0, 1), { cmap: 'warm', res: 1 });
      f.rect(-0.6, -HAP, 0.6, 2 * HAP, { c: 'muted', fill: 'void', fo: 0.9, w: 1 });
      f.arrow([-ZR + 3, -YV + 4], [-ZR + 3 + 10 * Math.cos(th), -YV + 4 + 10 * Math.sin(th)], { c: 'c1', w: 2 });
      f.text(-ZR + 3 + 10 * Math.cos(th), -YV + 6 + 10 * Math.sin(th), T(tx`reference \(R\)`, tx`参照波 \(R\)`), { small: true, anchor: 'start', c: 'c1', layer: 'main' });
      f.handle(-z0, y0, { c: 'hl', bounds: [-40, -10, -12, 12], label: T('object point', '物体の点'), onDrag: (x, y) => { ctx.set('z0', clamp(Math.round(-x), 10, 40), true); ctx.set('y0', clamp(Math.round(y), -12, 12)); } });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Replay: the plate, lit by the reference alone, sends out the undiffracted beam (along \(\theta_r\)), the object's own wave diverging from where the point was (virtual image), and a conjugate wave converging to the real image (hollow ring: where that wave alone is brightest). Colors: the amplitude \(|U|\) at rest, the field \(\mathrm{Re}\,U\) while the waves play.`, tx`再生：参照光だけで照らした乾板は、回折しないビーム（\(\theta_r\) の方向）、点があった場所から広がる物体自身の波（虚像）、実像（白抜きの輪：その波だけで最も明るくなるところ）へ集まる共役な波を送り出します。色は、止まっているときは振幅 \(|U|\)、波を動かしているときは場 \(\mathrm{Re}\,U\) です。`));
      const g = L.fig(c2, { x: [0, ZV], y: [-YV, YV], equal: true, maxH: 330, xlabel: tx`\(z/\lambda\)`, ylabel: tx`\(y/\lambda\)` });
      let amax = 0; for (const [R, Mi] of RP.rows) for (let i = 0; i < R.length; i++) amax = Math.max(amax, Math.hypot(R[i], Mi[i]));
      const cellU = (z, y) => { const rw = RP.rows[clamp(Math.round((z / ZV) * NZ), 0, NZ)], i = clamp(Math.round(y / HDY) + RP.nv, 0, 2 * RP.nv); return [rw[0][i], rw[1][i]]; };
      // at rest the amplitude |U| shows where the light goes; while playing, Re(U e^{-i omega t}) shows the moving wavefronts
      const draw = (phi, moving) => {
        const c = Math.cos(phi), s = Math.sin(phi);
        if (!moving) g.raster((z, y) => { const u = cellU(z, y); return clamp(Math.hypot(u[0], u[1]) / (0.8 * amax), 0, 1); }, { cmap: 'warm', res: 1 });
        else g.raster((z, y) => { const u = cellU(z, y); return clamp((u[0] * c + u[1] * s) / (0.55 * amax), -1, 1); }, { cmap: 'div', res: 1, refine: false });
      };
      g.rect(0, -HAP, 0.6, 2 * HAP, { c: 'muted', fill: 'void', fo: 0.9, w: 1 });
      if (Math.abs(ri[1]) < YV - 2 && ri[0] < ZV - 1) g.dot(ri[0], ri[1], { c: 'hl', r: 7, hollow: true, layer: 'main' });
      g.line([[0, 0], [ZV, ZV * Math.tan(th)]], { c: 'muted', dash: '4 3', w: 1.2, layer: 'main' });
      ctx.state.anim = L.animator(c2, (dt, t) => { draw(-TAU * 0.6 * t, t > 0); }, { initialT: 0, autoplay: false, playLabel: T('Play the waves', '波を動かす') });
      const thO = Math.atan2(-y0, z0);
      L.legend(ctx.host, [{ kind: 'fill', c: 'c2', label: T(tx`recording intensity \(|R+O|^2\)`, tx`記録の強度 \(|R+O|^2\)`) }, { kind: 'fill', c: 'pos', label: T(tx`replayed amplitude \(|U|\) (field \(\mathrm{Re}\,U\) when playing)`, tx`再生された振幅 \(|U|\)（動かすと場 \(\mathrm{Re}\,U\)）`) }, { kind: 'dot', c: 'hl', label: T('object point; real image (ring)', '物体の点、実像（輪）') }, { c: 'muted', dash: true, label: T('undiffracted beam', '回折しないビーム') }]);
      ctx.readout([
        { k: T(tx`fringe spacing at the plate center \(\Lambda=\lambda/|\sin\theta_r-\sin\theta_o|\)`, tx`乾板の中心での縞の間隔 \(\Lambda=\lambda/|\sin\theta_r-\sin\theta_o|\)`), v: Math.abs(Math.sin(th) - Math.sin(thO)) < 1e-6 ? tx`\(\infty\)` : tx`\(${fmt(fringe(th, thO), 3)}\,\lambda\)`, tone: 'key' },
        { k: T(tx`virtual image (the object point)`, tx`虚像（物体の点）`), v: tx`\((z,y)=(${-z0},\ ${y0})\,\lambda\)` },
        { k: T(tx`real image (computed); paraxial estimate \((z_0,\ y_0+2z_0\sin\theta_r)\)`, tx`実像（計算）、近軸の見積もり \((z_0,\ y_0+2z_0\sin\theta_r)\)`), v: tx`\((${fmt(ri[0], 3)},\ ${fmt(ri[1], 3)});\ (${z0},\ ${fmt(rp[1], 3)})\)` },
        { k: T('undiffracted beam direction', '回折しないビームの方向'), v: tx`\(${v.th}^\circ\)` },
      ], v.th === 0 ? T('With the reference on the axis the twin images overlap, the defect of Gabor\'s in-line hologram.', '参照光が軸上にあると二つの像が重なります。ガボールのインライン・ホログラムの欠点です。') : T('Tilting the reference separates the undiffracted beam, the virtual image and the real image.', '参照光を傾けると、回折しないビーム、虚像、実像が分かれます。'));
    },
  };
})();
