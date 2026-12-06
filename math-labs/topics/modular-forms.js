'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, SQ3 = Math.sqrt(3);
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  // numbers for TeX: fixed decimals, no negative zero; large or tiny magnitudes in scientific form
  const fmt = (x, d = 3) => { if (!Number.isFinite(x)) return '\\infty'; const a = Number(x.toFixed(d)); return a === 0 ? '0' : (a < 0 ? '-' : '') + String(Math.abs(a)); };
  const num = (x, d = 4) => {
    if (!Number.isFinite(x)) return '\\infty';
    const ax = Math.abs(x);
    if (ax !== 0 && (ax >= 1e5 || ax < 1e-3)) { const e = Math.floor(Math.log10(ax)), m = x / 10 ** e; return `${fmt(m, 3)}\\times10^{${e}}`; }
    return fmt(x, d);
  };

  /* ---------------- models (no DOM) ----------------
   * Complex numbers are pairs [re, im]. The modular group SL2(Z) acts on the upper half-plane by Mobius maps; a matrix is
   * stored as [a, b, c, d]. reduce(z) runs the classical algorithm (translate by T^n into |Re| <= 1/2, invert by S when
   * |z| < 1, repeat) and returns the reduced point in the standard fundamental domain F, the matrix g with g z = tau', and
   * the list of steps. The Eisenstein series E4, E6, the discriminant Delta and Klein's j are summed from their
   * q-expansions, E4 = 1 + 240 sum sigma3(n) q^n, E6 = 1 - 504 sum sigma5(n) q^n, Delta = q prod (1 - q^n)^24,
   * j = E4^3 / Delta, with as many terms as |q| requires. value(f, z) first reduces z to F, where |q| <= e^(-pi sqrt 3),
   * and applies the weight-k law f(g z) = (c z + d)^k f(z) to come back. A lattice with basis w1, w2 has
   * G_k = sum' w^-k = w1'^-k 2 zeta(k) E_k(tau') for any basis w1', w2' with tau' = w2'/w1', g2 = 60 G4, g3 = 140 G6,
   * disc = g2^3 - 27 g3^2 = (2 pi)^12 w1'^-12 Delta(tau') and j = 1728 g2^3 / disc.
   * The torus of revolution with radii R > r is conformally C/(Z + iy Z) when R/r = sqrt(1 + y^2); its tube angle theta
   * is related to the conformal coordinate s by tan(pi s) = k tan(theta/2), k = sqrt((R - r)/(R + r)).
   */
  const cadd = (a, b) => [a[0] + b[0], a[1] + b[1]], csub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const cdiv = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
  const cabs = (a) => Math.hypot(a[0], a[1]), cscale = (a, s) => [a[0] * s, a[1] * s];
  const cexp = (a) => { const m = Math.exp(a[0]); return [m * Math.cos(a[1]), m * Math.sin(a[1])]; };
  const cpow = (a, k) => { let r = [1, 0]; const b = k < 0 ? cdiv([1, 0], a) : a; for (let i = 0; i < Math.abs(k); i++) r = cmul(r, b); return r; };
  const qOf = (z) => cexp([-TAU * z[1], TAU * z[0]]);

  /* ---- 1. the modular group ---- */
  const mob = (g, z) => cdiv([g[0] * z[0] + g[1], g[0] * z[1]], [g[2] * z[0] + g[3], g[2] * z[1]]);
  const gmul = (g, h) => [g[0] * h[0] + g[1] * h[2], g[0] * h[1] + g[1] * h[3], g[2] * h[0] + g[3] * h[2], g[2] * h[1] + g[3] * h[3]];
  const ginv = (g) => [g[3], -g[1], -g[2], g[0]];
  const inF = (z, eps = 1e-9) => Math.abs(z[0]) <= 0.5 + eps && z[0] * z[0] + z[1] * z[1] >= 1 - eps;
  function reduce(z, track = true, maxIt = 600) {
    let x = z[0], y = z[1], g = [1, 0, 0, 1];
    const steps = track ? [] : null;
    for (let it = 0; it < maxIt; it++) {
      const n = -Math.round(x);
      if (n !== 0) { if (track) steps.push({ k: 'T', n, from: [x, y], to: [x + n, y] }); x += n; g = [g[0] + n * g[2], g[1] + n * g[3], g[2], g[3]]; }
      const r2 = x * x + y * y;
      if (r2 >= 1 - 1e-12) break;
      const nx = -x / r2, ny = y / r2;
      if (track) steps.push({ k: 'S', from: [x, y], to: [nx, ny] });
      x = nx; y = ny; g = [-g[2], -g[3], g[0], g[1]];
    }
    return { tau: [x, y], g, steps };
  }
  // the word g = s_m ... s_1 as TeX (rightmost letter acts first)
  const wordTeX = (steps) => (steps.length ? steps.slice().reverse().map((s) => (s.k === 'S' ? 'S' : s.n === 1 ? 'T' : `T^{${s.n}}`)).join('\\,') : '1');
  // the point on step s at fraction u: T moves along a horizontal line, S along the hyperbolic rotation about i by 2 theta
  const rotI = (th, z) => mob([Math.cos(th), Math.sin(th), -Math.sin(th), Math.cos(th)], z);
  const stepAt = (s, u) => (s.k === 'T' ? [s.from[0] + s.n * u, s.from[1]] : rotI((PI / 2) * u, s.from));
  // parity of the number of reflections taking z into the triangle 0 <= Re <= 1/2, |z| >= 1 (half of F)
  function parity(x, y) {
    let p = 0;
    for (let it = 0; it < 400; it++) {
      x -= Math.round(x);
      if (x < 0) { x = -x; p ^= 1; }
      const r2 = x * x + y * y;
      if (r2 >= 1) return p;
      x /= r2; y /= r2; p ^= 1;
    }
    return p;
  }

  /* ---- 2. q-expansions ---- */
  let SIGN = 0, S3 = null, S5 = null;
  function sigmaTables(N) {
    if (N <= SIGN) return;
    N = Math.max(N, 2 * SIGN, 64);
    S3 = new Float64Array(N + 1); S5 = new Float64Array(N + 1);
    for (let d = 1; d <= N; d++) { const d3 = d * d * d, d5 = d3 * d * d; for (let m = d; m <= N; m += d) { S3[m] += d3; S5[m] += d5; } }
    SIGN = N;
  }
  const sigma = (k, n) => { let s = 0; for (let d = 1; d <= n; d++) if (n % d === 0) s += d ** k; return s; };
  const nTerms = (aq) => { const l = -Math.log(aq); return Math.min(6000, Math.ceil((40 + 6 * Math.log(2 + 1 / l)) / l) + 2); };
  function eisenstein(k, z) {
    const q = qOf(z), N = nTerms(cabs(q));
    sigmaTables(N);
    const tab = k === 4 ? S3 : S5;
    let sr = 0, si = 0, pr = 1, pim = 0;
    for (let n = 1; n <= N; n++) { const nr = pr * q[0] - pim * q[1]; pim = pr * q[1] + pim * q[0]; pr = nr; sr += tab[n] * pr; si += tab[n] * pim; }
    const c = k === 4 ? 240 : -504;
    return [1 + c * sr, c * si];
  }
  function delta(z) {
    const q = qOf(z), N = nTerms(cabs(q));
    let P = [1, 0], qn = [1, 0];
    for (let n = 1; n <= N; n++) { qn = cmul(qn, q); P = cmul(P, [1 - qn[0], -qn[1]]); }
    return cmul(q, cpow(P, 24));
  }
  const WT = [4, 6, 12, 0];
  // f = 0 E4, 1 E6, 2 Delta, 3 j, summed directly from the q-series at z
  function direct(f, z) {
    if (f === 0) return eisenstein(4, z);
    if (f === 1) return eisenstein(6, z);
    if (f === 2) return delta(z);
    return cdiv(cpow(eisenstein(4, z), 3), delta(z));
  }
  // the same value, computed at the reduced point and carried back by the transformation law
  function value(f, z) {
    const r = reduce(z, false), g = r.g, v = direct(f, r.tau);
    if (!WT[f]) return v;
    return cmul(v, cpow([g[2] * z[0] + g[3], g[2] * z[1]], -WT[f]));
  }
  // truncated power series
  const pmul = (a, b, N) => { const o = new Array(N + 1).fill(0); for (let i = 0; i <= N && i < a.length; i++) if (a[i]) for (let j = 0; i + j <= N && j < b.length; j++) o[i + j] += a[i] * b[j]; return o; };
  const pinv = (a, N) => { const o = new Array(N + 1).fill(0); o[0] = 1 / a[0]; for (let n = 1; n <= N; n++) { let s = 0; for (let i = 1; i <= n && i < a.length; i++) s += a[i] * o[n - i]; o[n] = -s / a[0]; } return o; };
  // prod_{n >= 1} (1 - q^n) up to q^N
  const etaProd = (N) => { let P = [1].concat(new Array(N).fill(0)); for (let n = 1; n <= N; n++) { const f = new Array(N + 1).fill(0); f[0] = 1; f[n] = -1; P = pmul(P, f, N); } return P; };
  // integer coefficients: E4, E6 and Delta from q^0 (Delta's start at q^1, so index n is the coefficient of q^n);
  // for j the list starts at q^-1
  function qCoeffs(f, N) {
    if (f === 0) return Array.from({ length: N + 1 }, (_, n) => (n ? 240 * sigma(3, n) : 1));
    if (f === 1) return Array.from({ length: N + 1 }, (_, n) => (n ? -504 * sigma(5, n) : 1));
    let P24 = [1]; const P = etaProd(N + 1); for (let i = 0; i < 24; i++) P24 = pmul(P24, P, N + 1);
    if (f === 2) return [0].concat(P24.slice(0, N));
    const E4 = qCoeffs(0, N + 1), E43 = pmul(pmul(E4, E4, N + 1), E4, N + 1);
    return pmul(E43, pinv(P24, N + 1), N + 1);
  }
  const ramanujanTau = (N) => qCoeffs(2, N);

  /* ---- 3. lattices ---- */
  function latticeInv(w1, w2) {
    let t = cdiv(w2, w1), flip = false;
    if (!(cabs(w1) > 1e-9) || !Number.isFinite(t[1]) || Math.abs(t[1]) < 1e-6) return { degenerate: true, w1, w2 };
    if (t[1] < 0) { w2 = [-w2[0], -w2[1]]; t = [-t[0], -t[1]]; flip = true; }
    const r = reduce(t), g = r.g;
    const w2r = cadd(cscale(w2, g[0]), cscale(w1, g[1])), w1r = cadd(cscale(w2, g[2]), cscale(w1, g[3]));
    const tr = r.tau, e4 = direct(0, tr), e6 = direct(1, tr), dl = direct(2, tr);
    const G4 = cmul(cscale(e4, PI ** 4 / 45), cpow(w1r, -4)), G6 = cmul(cscale(e6, (2 * PI ** 6) / 945), cpow(w1r, -6));
    const g2 = cscale(G4, 60), g3 = cscale(G6, 140), disc = csub(cpow(g2, 3), cscale(cmul(g3, g3), 27));
    const j = cscale(cdiv(cpow(g2, 3), disc), 1728);
    return { w1, w2, flip, tau: t, tauR: tr, g, steps: r.steps, w1r, w2r, G4, G6, g2, g3, disc, j, e4, e6, delta: dl, covol: w1[0] * w2[1] - w1[1] * w2[0] };
  }
  // the symmetric partial sum of w^-k over 0 < max(|m|, |n|) <= N
  function latticeSum(w1, w2, k, N) {
    let s = [0, 0];
    for (let m = -N; m <= N; m++) for (let n = -N; n <= N; n++) { if (!m && !n) continue; s = cadd(s, cpow(cadd(cscale(w1, m), cscale(w2, n)), -k)); }
    return s;
  }
  // the torus of revolution conformal to C/(Z + iy Z), scaled so that R + r = size
  const torusShape = (y, size = 2.3) => { const rho = Math.sqrt(1 + y * y), r = size / (1 + rho), R = rho * r; return { R, r, rho, kk: Math.sqrt((R - r) / (R + r)), y }; };
  const thetaOf = (s, kk) => { const fl = Math.floor(s), u = s - fl; return 2 * Math.atan2(Math.sin(PI * u), kk * Math.cos(PI * u)) + TAU * fl; };
  const sOfTheta = (th, kk) => { const h = (((th % TAU) + TAU) % TAU) / 2; return Math.atan2(kk * Math.sin(h), Math.cos(h)) / PI; };
  // (s, t): z = s w1' + t w2'; s runs round the tube, t round the axis
  const torusPt = (sh, s, t, lift = 0) => { const th = thetaOf(s, sh.kk), ph = TAU * t, rr = sh.r + lift, w = sh.R + rr * Math.cos(th); return [w * Math.cos(ph), w * Math.sin(ph), rr * Math.sin(th)]; };
  const torusST = (sh, p) => { const ph = Math.atan2(p[1], p[0]), th = Math.atan2(p[2], Math.hypot(p[0], p[1]) - sh.R); const t = ph / TAU; return [sOfTheta(th, sh.kk), t - Math.floor(t)]; };

  const M = { cadd, csub, cmul, cdiv, cabs, cscale, cexp, cpow, qOf, mob, gmul, ginv, inF, reduce, wordTeX, rotI, stepAt, parity,
    sigmaTables, sigma, nTerms, eisenstein, delta, WT, direct, value, pmul, pinv, etaProd, qCoeffs, ramanujanTau,
    latticeInv, latticeSum, torusShape, thetaOf, sOfTheta, torusPt, torusST };
  (window.LabModels = window.LabModels || {})['modular-forms'] = M;

  /* ---------------- shared drawing helpers ---------------- */
  const r2d = (x) => Math.round(x * 100) / 100;
  const cTeX = (z, d = 3) => { const re = fmt(z[0], d), im = fmt(Math.abs(z[1]), d); if (im === '0') return re; const ip = im === '1' ? 'i' : `${im}i`; return re === '0' ? (z[1] < 0 ? '-' : '') + ip : `${re}${z[1] < 0 ? '-' : '+'}${ip}`; };
  const cNum = (z) => { const re = num(z[0]), aim = Math.abs(z[1]), big = Math.max(Math.abs(z[0]), aim); if (aim <= 1e-9 * Math.max(1, big)) return re; if (Math.abs(z[0]) <= 1e-9 * big) return `${z[1] < 0 ? '-' : ''}${num(aim)}\\,i`; return `${re}${z[1] < 0 ? '-' : '+'}${num(aim)}\\,i`; };
  const iz = (x) => (Object.is(x, -0) ? 0 : x);
  const matTeX = (g) => tx`\begin{pmatrix}${iz(g[0])}&${iz(g[1])}\\${iz(g[2])}&${iz(g[3])}\end{pmatrix}`;
  // the boundary of F, as three polylines, cut at height ytop
  const fBoundary = (ytop) => [
    [[-0.5, ytop], [-0.5, SQ3 / 2]],
    L.sample((2 * PI) / 3, PI / 3, 60, (a) => [Math.cos(a), Math.sin(a)]),
    [[0.5, SQ3 / 2], [0.5, ytop]],
  ];
  // its image under a Mobius map; the vertical sides are sampled densely so that their images, arcs, come out round
  const fImage = (g, ytop) => {
    const side = (x) => L.sample(0, 1, 160, (u) => [x, SQ3 / 2 + (ytop - SQ3 / 2) * u ** 3]);
    return [side(-0.5), L.sample((2 * PI) / 3, PI / 3, 80, (a) => [Math.cos(a), Math.sin(a)]), side(0.5)].map((ln) => ln.map((p) => mob(g, p)));
  };

  /* ================= 1. the modular group and the fundamental domain ================= */
  const XW0 = 2.7, YH = 2.9;
  D['modform-reduction'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const z0 = [r2d(v.tx), Math.max(0.05, r2d(v.ty))], red = reduce(z0), g = red.g, steps = red.steps, zr = red.tau;
      ctx.host.replaceChildren();
      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`The upper half-plane tiled by the images of the fundamental domain \(F\) (bold outline) under \(\mathrm{SL}_2(\mathbb Z)\). Each tile is a light half and a dark half, mirror images across an image of the line \(\operatorname{Re}\tau=0\). Drag the gold point \(\tau\): the orange path takes it into \(F\) by translations \(T:\tau\mapsto\tau+1\) and inversions \(S:\tau\mapsto-1/\tau\), and the gold outline is the tile \(\gamma^{-1}F\) that contains \(\tau\).`, tx`上半平面を、基本領域 \(F\)（太い輪郭）の \(\mathrm{SL}_2(\mathbb Z)\) による像で敷きつめた図です。各タイルは明るい半分と暗い半分からなり、両者は直線 \(\operatorname{Re}\tau=0\) の像について鏡像の関係にあります。金色の点 \(\tau\) をドラッグしてください。オレンジの道筋は、平行移動 \(T:\tau\mapsto\tau+1\) と反転 \(S:\tau\mapsto-1/\tau\) で \(\tau\) を \(F\) へ運びます。金色の輪郭は \(\tau\) を含むタイル \(\gamma^{-1}F\) です。`));
      const gh = L.h('div', '', ctx.host), ah = L.h('div', '', ctx.host), leg = L.h('div', '', ctx.host);
      const XW = ctx.host.clientWidth && ctx.host.clientWidth < 600 ? 1.6 : XW0;
      const f = L.fig(gh, { x: [-XW, XW], y: [0, YH], equal: true, maxH: 540, xlabel: tx`\(\operatorname{Re}\tau\)`, ylabel: tx`\(\operatorname{Im}\tau\)`, ticksX: [[-2, '−2'], [-1, '−1'], [-0.5, '−½'], [0, '0'], [0.5, '½'], [1, '1'], [2, '2']].filter((tk) => Math.abs(tk[0]) < XW - 0.1) });
      f.raster((x, y) => (y < 0.004 ? 0 : parity(x, y) ? 0.34 : -0.26), { cmap: 'div', res: 3 });
      for (const ln of fBoundary(YH + 0.2)) f.line(ln, { c: 'ink', w: 2.4 });
      for (const ln of fImage(ginv(g), YH + 400)) f.line(ln.filter((p) => p[1] < 60), { c: 'hl', w: 2.6 });
      f.text(0, 2.35, tx`\(F\)`, { c: 'ink' });
      f.dot(0, 1, { c: 'ink', r: 3.5, layer: 'main' }); f.text(0, 1, tx`\(i\)`, { dx: 9, dy: 16, small: true, layer: 'main' });
      f.dot(-0.5, SQ3 / 2, { c: 'ink', r: 3.5, layer: 'main' }); f.text(-0.5, SQ3 / 2, tx`\(\rho\)`, { anchor: 'end', dx: -8, dy: 14, small: true, layer: 'main' });
      f.dot(0.5, SQ3 / 2, { c: 'ink', r: 3.5, layer: 'main' }); f.text(0.5, SQ3 / 2, tx`\(\rho+1\)`, { anchor: 'start', dx: 8, dy: 14, small: true, layer: 'main' });
      // the reduction path
      const path = (s) => (s.k === 'T' ? [s.from, s.to] : L.sample(0, 1, 50, (u) => stepAt(s, u)));
      for (const s of steps) f.line(path(s), { c: 'c2', w: 2.4, dash: s.k === 'S' ? '6 4' : false });
      for (const s of steps) if (s.k === 'S') f.dot(s.to[0], s.to[1], { c: 'c2', r: 3.5, layer: 'main' });
      f.dot(zr[0], zr[1], { c: 'c3', r: 6, layer: 'main' });
      f.text(zr[0], zr[1], tx`\(\gamma\tau\)`, { anchor: zr[0] > 0.1 ? 'start' : 'end', dx: zr[0] > 0.1 ? 10 : -10, dy: -8, small: true, layer: 'main' });
      f.handle(z0[0], z0[1], { c: 'hl', label: T('the point tau', '点 τ'), bounds: [-2.5, 2.5, 0.05, 2.8], onDrag: (x, y) => { ctx.set('tx', r2d(x), true); ctx.set('ty', Math.max(0.05, r2d(y))); } });

      // play the word letter by letter
      const dur = steps.map((s) => (s.k === 'T' ? 0.5 + 0.3 * Math.abs(s.n) : 1.2)), total = dur.reduce((a, b) => a + b, 0);
      st.anim = L.animator(ah, (dt, t, lab) => {
        f.clear('over');
        if (!steps.length || t >= total) { lab.textContent = steps.length ? T(`done: ${steps.length} steps, γτ in F`, `完了：${steps.length} ステップで γτ が F に入りました`) : T('τ is already in F', 'τ ははじめから F の中にあります'); return false; }
        let k = 0, t0 = 0; while (k < steps.length - 1 && t >= t0 + dur[k]) { t0 += dur[k]; k++; }
        const u = clamp((t - t0) / dur[k], 0, 1), e = u * u * (3 - 2 * u), p = stepAt(steps[k], e);
        f.dot(p[0], p[1], { c: 'c2', r: 7, layer: 'over' });
        const s = steps[k];
        lab.textContent = T(`step ${k + 1} of ${steps.length}: ${s.k === 'S' ? 'S, τ ↦ −1/τ' : `T^${s.n}, τ ↦ τ ${s.n < 0 ? '−' : '+'} ${Math.abs(s.n)}`}`, `ステップ ${k + 1}／${steps.length}：${s.k === 'S' ? 'S、τ ↦ −1/τ' : `T^${s.n}、τ ↦ τ ${s.n < 0 ? '−' : '+'} ${Math.abs(s.n)}`}`);
        return true;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Play the reduction', '簡約を再生する') });

      L.legend(leg, [{ c: 'ink', label: T(tx`fundamental domain \(F\): \(|\operatorname{Re}\tau|\le\tfrac12,\ |\tau|\ge1\)`, tx`基本領域 \(F\)：\(|\operatorname{Re}\tau|\le\tfrac12,\ |\tau|\ge1\)`) }, { c: 'c2', label: T(tx`reduction path: \(T^n\) solid, \(S\) dashed`, tx`簡約の道筋：\(T^n\) は実線、\(S\) は破線`) }, { c: 'hl', label: T(tx`the tile \(\gamma^{-1}F\) containing \(\tau\)`, tx`\(\tau\) を含むタイル \(\gamma^{-1}F\)`) }, { c: 'c3', kind: 'dot', label: T(tx`the reduced point \(\gamma\tau\in F\)`, tx`簡約された点 \(\gamma\tau\in F\)`) }]);
      const nS = steps.filter((s) => s.k === 'S').length, ct = [g[2] * z0[0] + g[3], g[2] * z0[1]];
      ctx.readout([
        { k: tx`\(\tau\)`, v: tx`\(${cTeX(z0, 2)}\)` },
        { k: T('word', '語'), v: tx`\(\gamma=${wordTeX(steps)}\)`, tone: 'key' },
        { k: tx`\(\gamma=\begin{pmatrix}a&b\\c&d\end{pmatrix}\)`, v: tx`\(${matTeX(g)}\)` },
        { k: tx`\(\gamma\tau=\dfrac{a\tau+b}{c\tau+d}\)`, v: tx`\(${cTeX(zr, 4)}\)`, tone: 'good' },
        { k: tx`\(\operatorname{Im}\gamma\tau=\dfrac{\operatorname{Im}\tau}{|c\tau+d|^2}\)`, v: tx`\(\dfrac{${fmt(z0[1], 2)}}{${fmt(cabs(ct) ** 2, 4)}}=${fmt(zr[1], 4)}\)` },
      ], !steps.length ? T(tx`\(\tau\) already lies in \(F\), so \(\gamma\) is the identity. Every orbit of \(\mathrm{SL}_2(\mathbb Z)\) meets \(F\), and two points of \(F\) are in the same orbit only if they lie on its boundary.`, tx`\(\tau\) ははじめから \(F\) にあるので、\(\gamma\) は恒等写像です。\(\mathrm{SL}_2(\mathbb Z)\) のどの軌道も \(F\) と交わり、\(F\) の 2 点が同じ軌道にあるのは、それらが境界上にあるときだけです。`)
        : T(tx`Each \(S\) is applied only when \(|\tau|<1\), and then it multiplies the height by \(1/|\tau|^2>1\); translations keep the height. The heights of the points in the orbit with \(|\operatorname{Re}|\le\tfrac12\) are bounded, so the process stops, here after ${nS} inversion${nS === 1 ? '' : 's'}.`, tx`\(S\) を使うのは \(|\tau|<1\) のときだけで、そのとき高さは \(1/|\tau|^2>1\) 倍になります。平行移動は高さを変えません。軌道の中で \(|\operatorname{Re}|\le\tfrac12\) を満たす点の高さには上限があるので、この手続きは止まります。ここでは反転 ${nS} 回で止まりました。`));
    },
  };

  /* ================= 2. lattices, tori and tau (3D) ================= */
  const W2 = 3.4;
  // coordinates of w1 and w2 in the reduced basis: (w2; w1) = g^-1 (w2'; w1'), so w1 = a w1' - c w2', w2 = -b w1' + d w2'
  // (for a basis whose orientation was fixed, the coordinates are those of the w2 that was actually entered)
  const winding = (lt) => { const g = lt.g, sg = lt.flip ? -1 : 1; return { w1: [iz(g[0]), iz(-g[2])], w2: [iz(-sg * g[1]), iz(sg * g[3])] }; };
  // the closed loop on the torus along the lattice vector with coordinates (m, n) in the reduced basis
  const loopPts = (sh, mn, lift) => { const k = Math.min(1400, 90 * (Math.abs(mn[0]) + Math.abs(mn[1])) + 60); return L.seq(k + 1, (i) => torusPt(sh, (mn[0] * i) / k, (mn[1] * i) / k, lift)); };
  // grid lines of the reduced cell on the torus: t = const (parallel to w1', round the tube) and s = const (parallel to w2', round the axis)
  function torusGrid(sh, nT, nS) {
    const segs = [], lift = 0.004;
    for (let a = 0; a < nT; a++) { const t = a / nT, pts = L.seq(73, (i) => torusPt(sh, i / 72, t, lift)); for (let i = 0; i < 72; i++) segs.push([pts[i], pts[i + 1]]); }
    for (let a = 0; a < nS; a++) { const s = a / nS, pts = L.seq(121, (i) => torusPt(sh, s, i / 120, lift)); for (let i = 0; i < 120; i++) segs.push([pts[i], pts[i + 1]]); }
    return segs;
  }
  D['modform-lattice-torus'] = {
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
      if (!st.z) st.z = [0.12, 0.8];
      const w1 = [v.ax, v.ay], w2 = [v.bx, v.by], lt = latticeInv(w1, w2);
      st.lt = lt;
      L.setText(st.cap2, T(tx`The lattice \(\Lambda=\mathbb Z\omega_1+\mathbb Z\omega_2\) in \(\mathbb C\). Drag the tips of \(\omega_1\) (blue) and \(\omega_2\) (orange). The teal parallelogram is the reduced basis \(\omega_1',\omega_2'\) of the same lattice, with \(\tau'=\omega_2'/\omega_1'\) in \(F\). The gold points are one point \(z\) of the torus and all its translates \(z+\Lambda\).`, tx`\(\mathbb C\) の格子 \(\Lambda=\mathbb Z\omega_1+\mathbb Z\omega_2\) です。\(\omega_1\)（青）と \(\omega_2\)（オレンジ）の先端をドラッグしてください。青緑の平行四辺形は同じ格子の簡約基底 \(\omega_1',\omega_2'\) で、\(\tau'=\omega_2'/\omega_1'\) は \(F\) に入ります。金色の点は、トーラスの 1 点 \(z\) と、そのすべての平行移動 \(z+\Lambda\) です。`));
      const panels = () => {
        st.g2.replaceChildren(); st.leg.replaceChildren();
        const f = L.fig(st.g2, { x: [-W2, W2], y: [-W2, W2], equal: true, maxH: 470, xlabel: tx`\(\operatorname{Re}z\)`, ylabel: tx`\(\operatorname{Im}z\)` });
        if (!lt.degenerate) {
          const a = lt.w1r, b = lt.w2r, rad = Math.min(W2 * 1.5, Math.sqrt((700 * Math.abs(lt.covol)) / PI));
          const la = cabs(a), K = Math.min(80, Math.ceil(rad / (0.5 * la)) + 2);
          const zz = cadd(cscale(a, st.z[0]), cscale(b, st.z[1]));
          if (la >= 0.1) for (let m = -K; m <= K; m++) for (let n = -K; n <= K; n++) {
            const p = cadd(cscale(a, m), cscale(b, n));
            if (Math.abs(p[0]) <= W2 && Math.abs(p[1]) <= W2 && cabs(p) <= rad) f.dot(p[0], p[1], { c: 'muted', r: 2.6 });
            const q = cadd(p, zz);
            if (Math.abs(q[0]) <= W2 && Math.abs(q[1]) <= W2 && cabs(q) <= rad) f.dot(q[0], q[1], { c: 'hl', r: 3.2 });
          }
          f.poly([[0, 0], a, cadd(a, b), b], { c: 'c3', fill: 'c3', fo: 0.16, w: 1.6, dash: '5 4' });
        }
        f.poly([[0, 0], w1, cadd(w1, w2), w2], { c: 'c1', fill: 'c1', fo: 0.1, w: 1.2 });
        f.arrow([0, 0], w1, { c: 'c1', w: 2.6 }); f.arrow([0, 0], w2, { c: 'c2', w: 2.6 });
        f.handle(w1[0], w1[1], { c: 'c1', label: T('omega 1', 'ω1'), bounds: [-3, 3, -3, 3], snap: 0.05, onDrag: (x, y) => { ctx.set('ax', x, true); ctx.set('ay', y); } });
        f.handle(w2[0], w2[1], { c: 'c2', label: T('omega 2', 'ω2'), bounds: [-3, 3, -3, 3], snap: 0.05, onDrag: (x, y) => { ctx.set('bx', x, true); ctx.set('by', y); } });
        f.text(w1[0], w1[1], tx`\(\omega_1\)`, { dx: 12, dy: -10, small: true, layer: 'over' });
        f.text(w2[0], w2[1], tx`\(\omega_2\)`, { dx: 12, dy: -10, small: true, layer: 'over' });
        L.legend(st.leg, [{ c: 'c1', label: T(tx`\(\omega_1\) and the loop it closes on the torus`, tx`\(\omega_1\) と、それがトーラス上で閉じるループ`) }, { c: 'c2', label: T(tx`\(\omega_2\) and its loop`, tx`\(\omega_2\) とそのループ`) }, { c: 'c3', kind: 'fill', label: T(tx`reduced cell \(\omega_1',\omega_2'\)`, tx`簡約された胞 \(\omega_1',\omega_2'\)`) }, { c: 'hl', kind: 'dot', label: T(tx`a point \(z\) and its translates \(z+\Lambda\)`, tx`点 \(z\) とその平行移動 \(z+\Lambda\)`) }]);
        readout();
      };
      const readout = () => {
        if (lt.degenerate) { ctx.readout([{ k: T('lattice', '格子'), v: T('degenerate', '退化'), tone: 'warn' }], T(tx`\(\omega_1\) and \(\omega_2\) are parallel, so they span a line, not a lattice. Pull them apart.`, tx`\(\omega_1\) と \(\omega_2\) が平行なので、張るのは格子ではなく直線です。引き離してください。`)); return; }
        const wd = winding(lt);
        ctx.readout([
          { k: tx`\(\tau=\omega_2/\omega_1\)`, v: tx`\(${cTeX(lt.tau, 3)}\)` + (lt.flip ? T(' (orientation fixed)', '（向きを修正）') : '') },
          { k: tx`\(\tau'=\gamma\tau\in F\)`, v: tx`\(${cTeX(lt.tauR, 4)},\ \ \gamma=${matTeX(lt.g)}\)`, tone: 'key' },
          { k: T(tx`\(\omega_1,\omega_2\) in the reduced basis`, tx`簡約基底での \(\omega_1,\omega_2\)`), v: tx`\((${wd.w1[0]},${wd.w1[1]}),\ (${wd.w2[0]},${wd.w2[1]})\)` },
          { k: tx`\(G_4(\Lambda),\ G_6(\Lambda)\)`, v: tx`\(${cNum(lt.G4)},\ \ ${cNum(lt.G6)}\)` },
          { k: tx`\(\Delta=g_2^3-27g_3^2\)`, v: tx`\(${cNum(lt.disc)}\)` },
          { k: tx`\(j=1728\,g_2^3/\Delta\)`, v: tx`\(${cNum(lt.j)}\)`, tone: 'good' },
        ], T(tx`Moving \(\omega_1,\omega_2\) by a matrix in \(\mathrm{SL}_2(\mathbb Z)\) changes the loops on the torus but not the torus: \(\tau'\), \(G_4\), \(G_6\) and \(j\) stay put. Scaling the lattice by \(\lambda\) multiplies \(G_4\) by \(\lambda^{-4}\), \(G_6\) by \(\lambda^{-6}\), \(\Delta\) by \(\lambda^{-12}\), and leaves \(j\) alone.`, tx`\(\omega_1,\omega_2\) を \(\mathrm{SL}_2(\mathbb Z)\) の行列で取りかえると、トーラス上のループは変わりますが、トーラスは変わりません。\(\tau'\)、\(G_4\)、\(G_6\)、\(j\) はそのままです。格子を \(\lambda\) 倍すると \(G_4\) は \(\lambda^{-4}\) 倍、\(G_6\) は \(\lambda^{-6}\) 倍、\(\Delta\) は \(\lambda^{-12}\) 倍になり、\(j\) は変わりません。`));
      };
      // the flat picture: the reduced cell with opposite sides identified and the two loops cut into straight pieces
      const flat = () => {
        st.v3.replaceChildren();
        L.setText(st.cap1, T(tx`The torus as the reduced cell with opposite sides glued (in units with \(\omega_1'=1\)). The blue and orange loops are \(\omega_1\) and \(\omega_2\), cut where they cross a side and continued from the opposite side.`, tx`対辺を貼り合わせた簡約された胞としてのトーラスです（\(\omega_1'=1\) となる単位）。青とオレンジのループは \(\omega_1\) と \(\omega_2\) で、辺を横切るところで切れ、向かいの辺から続きます。`));
        if (lt.degenerate) return;
        const tr = lt.tauR, P = (s, t) => [s + t * tr[0], t * tr[1]];
        const ff = L.fig(st.v3, { x: [-0.75, 1.75], y: [-0.25, tr[1] + 0.3], equal: true, axes: false, grid: false, maxH: 420 });
        ff.poly([P(0, 0), P(1, 0), P(1, 1), P(0, 1)], { c: 'c3', fill: 'c3', fo: 0.14, w: 1.6 });
        const wd = winding(lt);
        for (const [mn, c] of [[wd.w1, 'c1'], [wd.w2, 'c2']]) {
          const k = 600 * (Math.abs(mn[0]) + Math.abs(mn[1]) + 1); let cur = [], last = null;
          for (let i = 0; i <= k; i++) {
            const s = (mn[0] * i) / k, t = (mn[1] * i) / k, cell = [Math.floor(s + 1e-9), Math.floor(t + 1e-9)];
            if (last && (cell[0] !== last[0] || cell[1] !== last[1])) { if (cur.length > 1) ff.line(cur, { c, w: 2.4 }); cur = []; }
            last = cell; cur.push(P(s - cell[0], t - cell[1]));
          }
          if (cur.length > 1) ff.line(cur, { c, w: 2.4 });
        }
        ff.dot(...P(st.z[0], st.z[1]), { c: 'hl', r: 6, layer: 'main' });
      };
      const sh = lt.degenerate ? torusShape(1) : torusShape(lt.tauR[1]);
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.86, maxH: 500, camera: [0.6, -7.2, 5.0], target: [0, 0, -0.15], fov: 34,
        label: T('3D torus C modulo the lattice, with the loops of the chosen basis. Drag to rotate; drag the gold point along the torus.', '格子で割った C としての 3D トーラスと、選んだ基底のループ。ドラッグで回転、金色の点はトーラスに沿ってドラッグできます。'),
        init(S) {
          st.flat = false; st.S = S; st.shKey = null;
          const base = S.colour('plate').clone().lerp(S.colour('c3'), 0.42);
          st.surf = S.surface((a, b) => torusPt(sh, a, b), { u: [0, 1], v: [0, 1], nu: 96, nv: 160, colour: () => base, rough: 0.5, coat: 0.35 });
          st.grid = S.lines([], { c: 'ink', opacity: S.dark ? 0.28 : 0.2, w: 1 });
          st.l1 = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'c1', r: 0.028 });
          st.l2 = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'c2', r: 0.028 });
          st.hz = S.handle(torusPt(sh, st.z[0], st.z[1], 0.03), { c: 'hl', r: 0.085, facing: true, label: 'z', onDrag: (q) => {
            const c = st.sh || sh; st.z = torusST(c, [q.x, q.y, q.z]); ctx.redraw(); return torusPt(c, st.z[0], st.z[1], 0.03);
          } });
          st.hz.castShadow = false;
        },
        update(S) {
          const c = st.lt;
          L.setText(st.cap1, T(tx`The torus \(\mathbb C/\Lambda\): the reduced cell with opposite sides glued. Its radii have ratio \(R/r=\sqrt{1+(\operatorname{Im}\tau')^2}\), which makes it conformally the torus of the lattice exactly when \(\operatorname{Re}\tau'=0\) (otherwise the shape is schematic: every torus of revolution is conformally the torus of a rectangular lattice). The thin grid divides the cell into equal strips. The blue and orange loops are \(\omega_1\) and \(\omega_2\). Drag the gold point.`, tx`トーラス \(\mathbb C/\Lambda\) で、簡約された胞の対辺を貼り合わせたものです。半径の比は \(R/r=\sqrt{1+(\operatorname{Im}\tau')^2}\) で、このとき \(\operatorname{Re}\tau'=0\) ならちょうど格子のトーラスと等角同値になります（そうでなければ形は模式的です。回転面のトーラスはどれも、長方形の格子のトーラスと等角同値だからです）。細い格子線は胞を等しい帯に分けています。青とオレンジのループは \(\omega_1\) と \(\omega_2\) です。金色の点をドラッグしてください。`));
          if (c.degenerate) { st.l1.visible = st.l2.visible = false; S.invalidate(); panels(); return; }
          const shp = torusShape(c.tauR[1]), key = fmt(c.tauR[0], 4) + ':' + fmt(c.tauR[1], 4);
          st.sh = shp;
          if (st.shKey !== key) {
            const first = st.shKey === null; st.shKey = key;
            st.surf.update((a, b) => torusPt(shp, a, b));
            st.grid.update(torusGrid(shp, Math.max(6, Math.min(24, Math.round(8 * c.tauR[1]))), 8));
            if (first) S.fitStage();
          }
          const wd = winding(c);
          st.l1.visible = st.l2.visible = true;
          st.l1.update(loopPts(shp, wd.w1, 0.02)); st.l2.update(loopPts(shp, wd.w2, 0.026));
          st.hz.at(torusPt(shp, st.z[0], st.z[1], 0.03));
          S.invalidate();
          panels();
        },
        fallback() { st.flat = true; flat(); panels(); },
      });
      if (st.flat) { flat(); panels(); }
      else if (!st.__v3) panels();
    },
  };

  /* ================= 3. E4, E6, Delta and j from their q-expansions ================= */
  const FN = [
    { tex: 'E_4', en: 'E_4', k: 4 }, { tex: 'E_6', en: 'E_6', k: 6 }, { tex: '\\Delta', en: '\\Delta', k: 12 }, { tex: 'j', en: 'j', k: 0 },
  ];
  // the first q-coefficients as TeX
  function seriesTeX(f) {
    const c = qCoeffs(f, 4), term = (a, p, first) => { const s = a < 0 ? '-' : first ? '' : '+', m = Math.abs(a), qq = p === 0 ? '' : p === 1 ? 'q' : p === -1 ? 'q^{-1}' : `q^{${p}}`; return `${s}${m === 1 && qq ? '' : m}${qq}`; };
    if (f === 3) return [term(1, -1, true), term(c[1], 0), term(c[2], 1), term(c[3], 2), term(c[4], 3)].join('') + '+\\cdots';
    if (f === 2) return [term(c[1], 1, true), term(c[2], 2), term(c[3], 3), term(c[4], 4)].join('') + '+\\cdots';
    return [term(1, 0, true), term(c[1], 1), term(c[2], 2), term(c[3], 3), term(c[4], 4)].join('') + '+\\cdots';
  }
  const prof = (f, s) => { const y = Math.exp(s), w = direct(f, [0, y])[0]; return f === 3 ? Math.log10(w) : y ** (FN[f].k / 2) * w; };
  D['modform-q-expansions'] = {
    render(ctx, v) {
      const fi = clamp(Math.round(v.fn), 0, 3), view = Math.round(v.view), z0 = [r2d(v.tx), r2d(v.ty)], F0 = FN[fi], k = F0.k;
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), view === 0
        ? T(tx`\(${F0.tex}(\tau)\) on the upper half-plane: hue is the argument, the brightness bands step each time \(|${F0.tex}|\) doubles. The bold line is the boundary of \(F\). Drag the gold point \(\tau\); the teal point is \(S\tau=-1/\tau\).`, tx`上半平面上の \(${F0.tex}(\tau)\) です。色相が偏角を、明るさの縞は \(|${F0.tex}|\) が 2 倍になるごとの段を表します。太い線は \(F\) の境界です。金色の点 \(\tau\) をドラッグしてください。青緑の点は \(S\tau=-1/\tau\) です。`)
        : T(tx`\(${F0.tex}\) as a function of \(q=e^{2\pi i\tau}\) on the unit disc (hue = argument, bands = doublings of the modulus). The cusp \(\tau=i\infty\) is \(q=0\); the whole of \(F\) lies in \(|q|\le e^{-\pi\sqrt3}\approx0.0043\), so \(i\) and \(\rho\) sit at the centre, and the real axis of \(\tau\) is the unit circle, where every tile piles up.`, tx`\(q=e^{2\pi i\tau}\) の関数として単位円板上に描いた \(${F0.tex}\) です（色相が偏角、縞が絶対値の倍増）。尖点 \(\tau=i\infty\) は \(q=0\) です。\(F\) 全体が \(|q|\le e^{-\pi\sqrt3}\approx0.0043\) に収まるので、\(i\) と \(\rho\) は中心にあり、\(\tau\) の実軸は単位円になって、そこにすべてのタイルが積み重なります。`));
      const g1 = L.h('div', '', c1);
      L.setText(L.h('p', 'lab-cap', c2), fi === 3
        ? T(tx`\(\log_{10} j(iy)\) against \(\log y\), summed straight from the \(q\)-series. The curve is symmetric about \(y=1\) because \(j(-1/\tau)=j(\tau)\); its minimum is \(j(i)=1728\).`, tx`\(q\) 級数から直接計算した \(\log_{10} j(iy)\) を \(\log y\) に対して描いたものです。\(j(-1/\tau)=j(\tau)\) なので曲線は \(y=1\) について対称で、最小値は \(j(i)=1728\) です。`)
        : T(tx`\(y^{${k / 2}}\,${F0.tex}(iy)\) against \(\log y\), summed straight from the \(q\)-series. Weight \(${k}\) and \(S\) give \(${F0.tex}(i/y)=(iy)^{${k}}${F0.tex}(iy)\), so the curve is ${fi === 1 ? 'antisymmetric' : 'symmetric'} about \(y=1\)${fi === 1 ? tx`, which forces \(E_6(i)=0\)` : ''}.`, tx`\(q\) 級数から直接計算した \(y^{${k / 2}}\,${F0.tex}(iy)\) を \(\log y\) に対して描いたものです。重さ \(${k}\) と \(S\) から \(${F0.tex}(i/y)=(iy)^{${k}}${F0.tex}(iy)\) となるので、曲線は \(y=1\) について${fi === 1 ? '反対称で、そのため \\(E_6(i)=0\\) となります' : '対称です'}。`));
      const g2 = L.h('div', '', c2), leg = L.h('div', '', ctx.host);

      // domain colouring
      const col = (w) => { const m = cabs(w); return Number.isFinite(m) ? L.cmaps.phase(Math.atan2(w[1], w[0]), m) : [128, 128, 128]; };
      let f;
      if (view === 0) {
        f = L.fig(g1, { x: [-1.1, 1.1], y: [0, 2.1], equal: true, maxH: 470, xlabel: tx`\(\operatorname{Re}\tau\)`, ylabel: tx`\(\operatorname{Im}\tau\)` });
        f.raster((x, y) => (y < 0.012 ? [128, 128, 128] : col(value(fi, [x, y]))), { res: 3 });
        for (const ln of fBoundary(2.3)) f.line(ln, { c: 'ink', w: 1.8 });
        const S0 = mob([0, -1, 1, 0], z0);
        if (S0[1] <= 2.1 && Math.abs(S0[0]) <= 1.1) f.dot(S0[0], S0[1], { c: 'c3', r: 5.5, layer: 'main' });
        for (const [p, lb, o] of [[[0, 1], tx`\(i\)`, { dx: 10, dy: 15 }], [[-0.5, SQ3 / 2], tx`\(\rho\)`, { anchor: 'end', dx: -8, dy: 16 }], [[0.5, SQ3 / 2], tx`\(\rho+1\)`, { anchor: 'start', dx: 8, dy: 16 }]]) {
          f.dot(p[0], p[1], { c: 'ink', r: 3.5, layer: 'main', hollow: true }); f.text(p[0], p[1], lb, { small: true, layer: 'main', ...o });
        }
        f.handle(z0[0], z0[1], { c: 'hl', label: T('the point tau', '点 τ'), bounds: [-1, 1, 0.3, 2], snap: 0.01, onDrag: (x, y) => { ctx.set('tx', r2d(x), true); ctx.set('ty', r2d(y)); } });
      } else {
        f = L.fig(g1, { x: [-1.08, 1.08], y: [-1.08, 1.08], equal: true, maxH: 470, xlabel: tx`\(\operatorname{Re}q\)`, ylabel: tx`\(\operatorname{Im}q\)` });
        f.raster((x, y) => { const r = Math.hypot(x, y); if (r >= 0.995) return [128, 128, 128]; if (r < 1e-12) return col(fi === 3 ? [Infinity, 0] : direct(fi, [0, 40])); return col(value(fi, [Math.atan2(y, x) / TAU, -Math.log(r) / TAU])); }, { res: 3 });
        f.circle(0, 0, 1, { c: 'ink', w: 1.4 });
        f.circle(0, 0, Math.exp(-PI * SQ3), { c: 'ink', w: 1.2 });
        const q0 = qOf(z0);
        f.handle(q0[0], q0[1], { c: 'hl', label: T('the point q', '点 q'), onDrag: (x, y) => {
          const r = Math.max(1e-9, Math.hypot(x, y)), tt = [r2d(clamp(Math.atan2(y, x) / TAU, -0.5, 0.5)), r2d(clamp(-Math.log(r) / TAU, 0.3, 2))];
          ctx.set('tx', tt[0], true); ctx.set('ty', tt[1]);
        } });
        f.text(0, 0, T(tx`\(q=0\): the cusp`, tx`\(q=0\)：尖点`), { dx: 10, dy: -14, small: true, layer: 'main' });
      }

      // the symmetric profile along the imaginary axis
      const S1 = 1.3, pts = L.sample(-S1, S1, 160, (s) => [s, prof(fi, s)]);
      let lo = Math.min(...pts.map((p) => p[1])), hi = Math.max(...pts.map((p) => p[1])); if (fi !== 1 && fi !== 3) lo = Math.min(lo, 0); const pad = 0.08 * (hi - lo || 1);
      const fp = L.fig(g2, { x: [-S1, S1], y: [lo - pad, hi + pad], aspect: 0.82, maxH: 470, xlabel: tx`\(\log y\)`, ylabel: fi === 3 ? tx`\(\log_{10} j(iy)\)` : tx`\(y^{${k / 2}}${F0.tex}(iy)\)` });
      fp.vline(0, { c: 'muted', dash: '4 4' }); if (fi === 1) fp.hline(0, { c: 'muted', w: 1 });
      fp.line(pts, { c: 'c1', w: 2.6 });
      const ly = Math.log(z0[1]);
      if (Math.abs(ly) <= S1) for (const s of [ly, -ly]) fp.dot(s, prof(fi, s), { c: 'hl', r: 5.5, layer: 'main' });
      fp.text(0, hi + pad, tx`\(\tau=i\)`, { dx: 6, dy: 16, anchor: 'start', small: true, c: 'muted' });

      L.legend(leg, [{ c: 'ink', label: T(tx`boundary of \(F\)`, tx`\(F\) の境界`) }, { c: 'hl', kind: 'dot', label: T(tx`\(\tau\), and on the right \(iy\) and \(i/y\) for \(y=\operatorname{Im}\tau\)`, tx`\(\tau\)、右の図では \(y=\operatorname{Im}\tau\) に対する \(iy\) と \(i/y\)`) }, { c: 'c3', kind: 'dot', label: T(tx`\(S\tau=-1/\tau\)`, tx`\(S\tau=-1/\tau\)`) }, { c: 'c1', label: T('profile along the imaginary axis', '虚軸に沿った断面') }]);

      // the transformation law at the dragged point, from two independent q-series sums
      const zS = mob([0, -1, 1, 0], z0), lhs = direct(fi, zS), fz = direct(fi, z0), rhs = cmul(cpow(z0, k), fz), err = cabs(csub(lhs, rhs)) / (cabs(lhs) + cabs(rhs) + 1e-12);
      const c = qCoeffs(fi, 6), lst = (a) => '\\(' + a.join(',\\ ') + '\\)';
      const coefs = fi === 0 ? T(tx`\(240\,\sigma_3(n)\), \(n=1,\dots,5\): ` + lst(c.slice(1, 6)), tx`\(240\,\sigma_3(n)\)、\(n=1,\dots,5\)：` + lst(c.slice(1, 6)))
        : fi === 1 ? T(tx`\(-504\,\sigma_5(n)\), \(n=1,\dots,5\): ` + lst(c.slice(1, 6)), tx`\(-504\,\sigma_5(n)\)、\(n=1,\dots,5\)：` + lst(c.slice(1, 6)))
          : fi === 2 ? T(tx`Ramanujan \(\tau(n)\), \(n=1,\dots,6\): ` + lst(c.slice(1, 7)), tx`ラマヌジャンの \(\tau(n)\)、\(n=1,\dots,6\)：` + lst(c.slice(1, 7)))
            : T(tx`\(c(n)\) of \(q^{-1},q^0,\dots,q^3\): ` + lst(c.slice(0, 5)), tx`\(q^{-1},q^0,\dots,q^3\) の係数 \(c(n)\)：` + lst(c.slice(0, 5)));
      ctx.readout([
        { k: T('series', '級数'), v: tx`\(${F0.tex}=${seriesTeX(fi)}\)` },
        { k: T('coefficients', '係数'), v: coefs },
        { k: tx`\(${F0.tex}(\tau)\)`, v: tx`\(${cNum(fz)}\)` },
        { k: tx`\(${F0.tex}(-1/\tau)\)`, v: tx`\(${cNum(lhs)}\)`, tone: 'key' },
        { k: tx`\(\tau^{${k}}\,${F0.tex}(\tau)\)`, v: tx`\(${cNum(rhs)}\)`, tone: 'key' },
        { k: T('relative difference', '相対差'), v: tx`\(${num(err, 2)}\)`, tone: err < 1e-8 ? 'good' : 'warn' },
      ], fi === 0 ? T(tx`\(E_4\) has a simple zero at \(\rho\) and none elsewhere in \(F\): the valence formula \(\tfrac13\,\mathrm{ord}_\rho+\tfrac12\,\mathrm{ord}_i+\sum\mathrm{ord}=\tfrac{k}{12}\) leaves \(\tfrac{4}{12}=\tfrac13\), which only a zero at \(\rho\) can supply. Around \(\rho\) every hue appears once; six tiles meet there, and \(F\) holds two corners of angle \(\pi/3\), at \(\rho\) and \(\rho+1\), a third of the turn in all.`, tx`\(E_4\) は \(\rho\) に 1 位の零点をもち、\(F\) のほかの点には零点をもちません。価数公式 \(\tfrac13\,\mathrm{ord}_\rho+\tfrac12\,\mathrm{ord}_i+\sum\mathrm{ord}=\tfrac{k}{12}\) の右辺は \(\tfrac{4}{12}=\tfrac13\) で、これをまかなえるのは \(\rho\) の零点だけです。\(\rho\) のまわりでは色相がちょうど一巡します。そこでは 6 枚のタイルが出会い、\(F\) は \(\rho\) と \(\rho+1\) に大きさ \(\pi/3\) の角を二つもつので、合わせて一回りの 3 分の 1 を受けもちます。`)
        : fi === 1 ? T(tx`\(E_6\) vanishes at \(i\), the fixed point of \(S\): \(E_6(i)=i^6E_6(i)=-E_6(i)\). The valence formula gives \(\tfrac{6}{12}=\tfrac12\), exactly one zero at \(i\).`, tx`\(E_6\) は \(S\) の固定点 \(i\) で 0 になります。\(E_6(i)=i^6E_6(i)=-E_6(i)\) だからです。価数公式の右辺は \(\tfrac{6}{12}=\tfrac12\) で、ちょうど \(i\) の零点一つ分です。`)
          : fi === 2 ? T(tx`\(\Delta=(E_4^3-E_6^2)/1728\) has no zeros in the half-plane: the valence formula gives \(1\), used up by the simple zero at the cusp, \(\Delta=q+\cdots\). So every hue appears once only around \(q=0\). Its coefficients \(\tau(n)\) are multiplicative, \(\tau(6)=\tau(2)\tau(3)\).`, tx`\(\Delta=(E_4^3-E_6^2)/1728\) は上半平面に零点をもちません。価数公式の右辺 \(1\) は、尖点での 1 位の零点 \(\Delta=q+\cdots\) で使い切られるからです。そのため色相が一巡するのは \(q=0\) のまわりだけです。係数 \(\tau(n)\) は乗法的で、\(\tau(6)=\tau(2)\tau(3)\) です。`)
            : T(tx`\(j=E_4^3/\Delta\) has weight \(0\), so it is a function on the orbits: \(j(\gamma\tau)=j(\tau)\). It takes every complex value exactly once on \(F\): a triple zero at \(\rho\), \(j(i)=1728\), and a simple pole at the cusp.`, tx`\(j=E_4^3/\Delta\) は重さ \(0\) なので、軌道の上の関数です。\(j(\gamma\tau)=j(\tau)\) が成り立ちます。\(F\) の上でどの複素数の値もちょうど 1 回ずつとり、\(\rho\) で 3 位の零点、\(j(i)=1728\)、尖点で 1 位の極をもちます。`));
    },
  };
})();
