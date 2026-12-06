'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, EG = 0.5772156649015329;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  // numbers for TeX: fixed decimals, no exponent, no negative zero
  const fmt = (x, d = 3) => { if (!Number.isFinite(x)) return '\\infty'; const a = Number(x.toFixed(d)); return a === 0 ? '0' : (a < 0 ? '-' : '') + String(Math.abs(a)); };
  const cstr = (z, d = 3) => { const re = fmt(z[0], d), im = Number(z[1].toFixed(d)); return im === 0 ? re : `${re}${im < 0 ? '-' : '+'}${fmt(Math.abs(im), d)}i`; };

  /* ---------------- models (no DOM) ----------------
   * zeta(s) by Euler-Maclaurin summation: sum_{n<N} n^-s + N^{1-s}/(s-1) + N^-s/2 + sum_{k<=12} B_2k/(2k)! s(s+1)...(s+2k-2) N^{-s-2k+1},
   *   with N = 10 + ceil(|t|/2). Valid for every s != 1 (the pole is the explicit term N^{1-s}/(s-1)); about 1e-13 relative on
   *   -1 <= sigma <= 4, |t| <= 250, which the checks confirm against zeta(2), zeta(-1), the functional equation and published zeros.
   * lnGamma(z) for Re z > 0 by recurrence up to Re z >= 10 and Stirling's series (continuous branch of the imaginary part).
   * theta(t) = Im lnGamma(1/4 + it/2) - (t/2) ln pi, Hardy's Z(t) = e^{i theta(t)} zeta(1/2 + it), which is real.
   * zeros(n): the first n ordinates gamma_k found from sign changes of Z and bisection to 1e-13.
   * Primes from a sieve up to 10^6; li(x) = gamma + ln ln x + sum (ln x)^k/(k k!), Li(x) = li(x) - li(2).
   * psi(x) = sum_{p^k <= x} ln p; the explicit formula psi_0(x) = x - sum_rho x^rho/rho - ln 2pi - (1/2) ln(1 - x^-2),
   *   with the zeros taken in conjugate pairs: x^rho/rho + x^conj(rho)/conj(rho) = 2 sqrt(x) (cos(g ln x)/2 + g sin(g ln x))/(1/4 + g^2). */
  const B2K = [1 / 6, -1 / 30, 1 / 42, -1 / 30, 5 / 66, -691 / 2730, 7 / 6, -3617 / 510, 43867 / 798, -174611 / 330, 854513 / 138, -236364091 / 2730];
  const EMC = (() => { const c = []; let f = 1; for (let k = 1; k <= 12; k++) { f *= (2 * k - 1) * (2 * k); c.push(B2K[k - 1] / f); } return c; })();
  const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const cdiv = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
  const npow = (n, sr, si) => { const l = Math.log(n), m = Math.exp(-sr * l), a = -si * l; return [m * Math.cos(a), m * Math.sin(a)]; };
  function zeta(sr, si = 0) {
    if (sr === 1 && si === 0) return [Infinity, 0];
    const N = 10 + Math.ceil(Math.abs(si) / 2);
    let re = 0, im = 0;
    for (let n = 1; n < N; n++) { const l = Math.log(n), m = Math.exp(-sr * l), a = -si * l; re += m * Math.cos(a); im += m * Math.sin(a); }
    const Ns = npow(N, sr, si);
    const t1 = cdiv([Ns[0] * N, Ns[1] * N], [sr - 1, si]); re += t1[0] + Ns[0] / 2; im += t1[1] + Ns[1] / 2;
    let poly = [sr, si], pw = [Ns[0] / N, Ns[1] / N];
    const iN2 = 1 / (N * N);
    for (let k = 1; k <= 12; k++) {
      const tk = cmul(poly, pw); re += EMC[k - 1] * tk[0]; im += EMC[k - 1] * tk[1];
      poly = cmul(poly, cmul([sr + 2 * k - 1, si], [sr + 2 * k, si])); pw = [pw[0] * iN2, pw[1] * iN2];
    }
    return [re, im];
  }
  function lnGamma(zr, zi) {
    let sr = 0, si = 0, xr = zr; const xi = zi;
    while (xr < 10) { sr += 0.5 * Math.log(xr * xr + xi * xi); si += Math.atan2(xi, xr); xr += 1; }
    const lr = 0.5 * Math.log(xr * xr + xi * xi), li = Math.atan2(xi, xr);
    let r = (xr - 0.5) * lr - xi * li - xr + 0.5 * Math.log(TAU), im = (xr - 0.5) * li + xi * lr - xi;
    const iz = cdiv([1, 0], [xr, xi]), iz2 = cmul(iz, iz);
    let p = iz;
    for (const c of [1 / 12, -1 / 360, 1 / 1260, -1 / 1680, 1 / 1188]) { r += c * p[0]; im += c * p[1]; p = cmul(p, iz2); }
    return [r - sr, im - si];
  }
  const theta = (t) => lnGamma(0.25, t / 2)[1] - (t / 2) * Math.log(PI);
  const hardyZc = (t) => { const z = zeta(0.5, t), th = theta(t), c = Math.cos(th), s = Math.sin(th); return [z[0] * c - z[1] * s, z[0] * s + z[1] * c]; };
  const hardyZ = (t) => hardyZc(t)[0];
  // the functional equation factor: zeta(s) = chi(s) zeta(1 - s), chi(s) = 2^s pi^{s-1} sin(pi s/2) Gamma(1 - s), for Re s < 1
  function chi(sr, si) {
    const g = lnGamma(1 - sr, -si);
    const lr = sr * Math.LN2 + (sr - 1) * Math.log(PI) + g[0], li = si * Math.LN2 + si * Math.log(PI) + g[1];
    const a = PI * sr / 2, b = PI * si / 2, sn = [Math.sin(a) * Math.cosh(b), Math.cos(a) * Math.sinh(b)], e = Math.exp(lr);
    return cmul([e * Math.cos(li), e * Math.sin(li)], sn);
  }
  const ZC = [];
  function zerosTo(pred) {
    let t = ZC.length ? ZC[ZC.length - 1] + 1e-3 : 1, f = hardyZ(t);
    while (pred()) {
      const h = Math.min(0.2, 0.5 / Math.log(Math.max(t, 10) / TAU + 2)), t2 = t + h, f2 = hardyZ(t2);
      if (f * f2 < 0) {
        let a = t, b = t2, fa = f;
        for (let i = 0; i < 64 && b - a > 1e-13; i++) { const m = (a + b) / 2, fm = hardyZ(m); if (fa * fm <= 0) b = m; else { a = m; fa = fm; } }
        ZC.push((a + b) / 2);
      }
      t = t2; f = f2;
    }
  }
  const zeros = (n) => { if (ZC.length < n) zerosTo(() => ZC.length < n); return ZC.slice(0, n); };
  const zerosBelow = (T0) => { if (!ZC.length || ZC[ZC.length - 1] < T0 + 0.5) zerosTo(() => !ZC.length || ZC[ZC.length - 1] < T0 + 0.5); return ZC.filter((g) => g <= T0); };
  const rvm = (t) => theta(t) / PI + 1;                 // the smooth part of N(t), Riemann-von Mangoldt

  // primes
  const PMAX = 1000000;
  let COMP = null, PIC = null, PRIMES = null;
  function sieve() {
    if (COMP) return;
    COMP = new Uint8Array(PMAX + 1); COMP[0] = COMP[1] = 1;
    for (let i = 2; i * i <= PMAX; i++) if (!COMP[i]) for (let j = i * i; j <= PMAX; j += i) COMP[j] = 1;
    PIC = new Uint32Array(PMAX + 1); PRIMES = [];
    let c = 0; for (let i = 0; i <= PMAX; i++) { if (!COMP[i]) { c++; PRIMES.push(i); } PIC[i] = c; }
  }
  const primePi = (x) => { sieve(); return x < 2 ? 0 : PIC[Math.min(PMAX, Math.floor(x))]; };
  const primes = (k) => { sieve(); return PRIMES.slice(0, k); };
  const primesUpTo = (x) => { sieve(); return PRIMES.slice(0, primePi(x)); };
  const isPrime = (n) => { sieve(); return n >= 2 && n <= PMAX && !COMP[n]; };
  function li(x) {
    const l = Math.log(x); let s = 0, term = 1;
    for (let k = 1; k < 400; k++) { term *= l / k; const d = term / k; s += d; if (d < 1e-17 * Math.abs(s)) break; }
    return EG + Math.log(l) + s;
  }
  const LI2 = li(2);
  const Li = (x) => li(x) - LI2;
  // Euler's product over the primes p <= P, the Dirichlet sum over n <= N, for real s > 0
  const eulerProduct = (s, P) => { let r = 1; for (const p of primesUpTo(P)) r /= 1 - Math.pow(p, -s); return r; };
  const dirichletSum = (s, N) => { let r = 0; for (let n = 1; n <= N; n++) r += Math.pow(n, -s); return r; };
  // von Mangoldt and Chebyshev
  function vonMangoldt(n) {
    if (n < 2) return 0;
    for (let p = 2; p * p <= n; p++) if (n % p === 0) { let m = n; while (m % p === 0) m /= p; return m === 1 ? Math.log(p) : 0; }
    return Math.log(n);
  }
  function psi(x) { let s = 0; for (const p of primesUpTo(x)) { const lp = Math.log(p); for (let q = p; q <= x; q *= p) s += lp; } return s; }
  // jumps of psi up to X: [n, ln p, psi(n)] for prime powers n = p^k <= X
  function psiJumps(X) {
    const out = []; let s = 0;
    for (let n = 2; n <= X; n++) { const lam = vonMangoldt(n); if (lam > 0) { s += lam; out.push([n, lam, s]); } }
    return out;
  }
  // the contribution of the conjugate pair rho_k, conj(rho_k): -(x^rho/rho + c.c.)
  function zeroWave(x, g) { const lx = Math.log(x), c = Math.cos(g * lx), s = Math.sin(g * lx); return -2 * Math.sqrt(x) * (0.5 * c + g * s) / (0.25 + g * g); }
  const psiSmooth = (x) => x - Math.log(TAU) - 0.5 * Math.log(1 - 1 / (x * x));
  function explicitPsi(x, N) { const zs = zeros(N); let s = psiSmooth(x); for (const g of zs) s += zeroWave(x, g); return s; }

  const M = { zeta, lnGamma, theta, hardyZ, hardyZc, chi, zeros, zerosBelow, rvm, primePi, primes, primesUpTo, isPrime, li, Li,
    eulerProduct, dirichletSum, vonMangoldt, psi, psiJumps, zeroWave, psiSmooth, explicitPsi, EG };
  (window.LabModels = window.LabModels || {})['riemann-zeta'] = M;

  /* ---------------- shared drawing helpers ---------------- */
  const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  // about five round ticks on [0, X]; big values as m×10ⁿ (tick labels are plain SVG text)
  function bigTicks(X) {
    const raw = X / 5, e = Math.floor(Math.log10(raw)), b = 10 ** e, m = raw / b, step = (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * b, out = [];
    for (let v = 0; v <= X * 1.0001; v += step) {
      const ee = Math.floor(Math.log10(Math.max(v, 1))), mm = v / 10 ** ee;
      out.push([v, v === 0 ? '0' : v < 1e4 ? String(Math.round(v)) : `${Number(mm.toFixed(1))}×10${String(ee).split('').map((d) => SUP[d]).join('')}`]);
    }
    return out;
  }
  // a decreasing curve y = fn(s) on [a, b], started where it comes down through ymax
  function clipDecreasing(fn, a, b, ymax, n = 260) {
    let lo = a;
    if (!(fn(a) <= ymax)) { let hi = b; if (fn(hi) > ymax) return []; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (fn(m) > ymax) lo = m; else hi = m; } lo = hi; }
    return L.sample(lo, b, n, (s) => [s, fn(s)]);
  }

  /* ================= 1. Euler's product and the count of primes ================= */
  D['zeta-euler-product'] = {
    render(ctx, v) {
      const st = ctx.state;
      const s = clamp(Math.round(v.s * 100) / 100, 1.05, 4), np = clamp(Math.round(v.np), 1, 25), lx = clamp(v.lx, 2, 6);
      const ps = primes(np), P = ps[np - 1], X = Math.round(10 ** lx), YM = 4.6;
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Real \(s>1\). Blue: \(\zeta(s)=\sum_{n\ge1}n^{-s}\). Orange: Euler's product over the ${np} primes \(p\le ${P}\). Teal, dashed: the sum over \(n\le ${P}\) only. Each finite product stays finite at \(s=1\); the pole needs all the primes. Drag the gold point.`, tx`実数 \(s>1\) での図です。青は \(\zeta(s)=\sum_{n\ge1}n^{-s}\)、オレンジは \(p\le ${P}\) の ${np} 個の素数にわたるオイラー積、青緑の破線は \(n\le ${P}\) だけの和です。有限個の素数の積は \(s=1\) でも有限のままで、極を生むには素数がすべて必要です。金色の点をドラッグしてください。`));
      const g1 = L.h('div', '', c1), leg1 = L.h('div', '', c1);
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The prime-counting staircase \(\pi(x)\) up to \(x=${X}\), against \(x/\ln x\) and the logarithmic integral \(\operatorname{Li}(x)=\int_2^x dt/\ln t\). Both are asymptotic to \(\pi(x)\): that is the prime number theorem.`, tx`素数計数関数の階段 \(\pi(x)\) を \(x=${X}\) まで描き、\(x/\ln x\) と対数積分 \(\operatorname{Li}(x)=\int_2^x dt/\ln t\) と比べます。どちらも \(\pi(x)\) に漸近的に等しく、これが素数定理です。`));
      const g2 = L.h('div', '', c2), leg2 = L.h('div', '', c2);

      // left: zeta, the truncated product and the truncated sum
      const f = L.fig(g1, { x: [0.5, 4.05], y: [0, YM + 0.25], xlabel: tx`\(s\)`, ylabel: '', aspect: 0.82, maxH: 440,
        ticksX: [[1, '1'], [2, '2'], [3, '3'], [4, '4']], ticksY: [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4']] });
      f.hline(1, { c: 'muted', w: 1, dash: '2 4' });
      f.vline(1, { c: 'muted', w: 1.4, dash: '5 4' });
      f.text(1, 0.3, T('pole', '極'), { anchor: 'start', dx: 6, small: true, c: 'muted' });
      const zf = (x) => zeta(x)[0], pf = (x) => eulerProduct(x, P), sf = (x) => dirichletSum(x, P);
      f.line(clipDecreasing(sf, 1, 4, YM), { c: 'c3', w: 2, dash: '6 4' });
      f.line(clipDecreasing(pf, 1, 4, YM), { c: 'c2', w: 2.6 });
      f.line(clipDecreasing(zf, 1.0005, 4, YM), { c: 'c1', w: 2.8 });
      const p1 = pf(1);
      if (p1 <= YM) { f.dot(1, p1, { c: 'c2', r: 4.5, layer: 'main' }); f.text(1, p1, tx`\(${fmt(p1, 2)}\)`, { anchor: 'end', dx: -8, dy: 4, small: true, layer: 'main' }); }
      const zs = zf(s), pv = pf(s), sv = sf(s);
      if (zs <= YM) { f.seg([s, Math.min(pv, YM)], [s, zs], { c: 'hl', w: 3 }); }
      if (pv <= YM) f.dot(s, pv, { c: 'c2', r: 4.5, layer: 'main' });
      if (sv <= YM) f.dot(s, sv, { c: 'c3', r: 4, layer: 'main' });
      f.handle(s, Math.min(zs, YM), { c: 'hl', label: T('the point s on the real axis', '実軸上の点 s'), bounds: [1.05, 4, 0, YM], onDrag: (x) => ctx.set('s', clamp(Math.round(x * 100) / 100, 1.05, 4)) });
      L.legend(leg1, [{ c: 'c1', label: tx`\(\zeta(s)\)` }, { c: 'c2', label: T(tx`\(\prod_{p\le ${P}}(1-p^{-s})^{-1}\)`, tx`\(\prod_{p\le ${P}}(1-p^{-s})^{-1}\)`) }, { c: 'c3', dash: true, label: T(tx`\(\sum_{n\le ${P}}n^{-s}\)`, tx`\(\sum_{n\le ${P}}n^{-s}\)`) }, { c: 'hl', label: T(tx`the gap \(\zeta(s)-\prod\)`, tx`差 \(\zeta(s)-\prod\)`) }]);

      // right: the staircase
      const piX = primePi(X), LiX = Li(X), xl = X / Math.log(X), Ymax = Math.max(LiX, piX) * 1.1;
      const f2 = L.fig(g2, { x: [0, X * 1.04], y: [0, Ymax], xlabel: tx`\(x\)`, ylabel: '', aspect: 0.82, maxH: 440, ticksX: bigTicks(X), ticksY: bigTicks(Ymax * 0.95) });
      const stair = [[0, 0]];
      if (X <= 3000) { let c = 0; for (const p of primesUpTo(X)) { stair.push([p, c]); c++; stair.push([p, c]); } stair.push([X, c]); }
      else { let prev = 0; for (let i = 1; i <= 1400; i++) { const x = (X * i) / 1400, c = primePi(x); stair.push([x, prev], [x, c]); prev = c; } }
      f2.line(L.sample(3, X, 300, (x) => [x, x / Math.log(x)]), { c: 'c2', w: 2.2 });
      f2.line(L.sample(2, X, 300, (x) => [x, Li(x)]), { c: 'c3', w: 2.2 });
      f2.line(stair, { c: 'c1', w: X <= 300 ? 2.2 : 1.8 });
      f2.dot(X, piX, { c: 'hl', r: 5.5, layer: 'main' });
      L.legend(leg2, [{ c: 'c1', label: tx`\(\pi(x)\)` }, { c: 'c2', label: tx`\(x/\ln x\)` }, { c: 'c3', label: tx`\(\operatorname{Li}(x)\)` }]);

      ctx.readout([
        { k: tx`\(\zeta(${fmt(s, 2)})\)`, v: tx`\(${fmt(zs, 5)}\)`, tone: 'key' },
        { k: T(tx`product over \(p\le ${P}\)`, tx`\(p\le ${P}\) にわたる積`), v: tx`\(${fmt(pv, 5)}\)` },
        { k: T(tx`missing \(1-\prod/\zeta\)`, tx`不足分 \(1-\prod/\zeta\)`), v: tx`\(${fmt(100 * (1 - pv / zs), 3)}\%\)` },
        { k: T(tx`sum over \(n\le ${P}\)`, tx`\(n\le ${P}\) の和`), v: tx`\(${fmt(sv, 5)}\)` },
        { k: tx`\((s-1)\,\zeta(s)\)`, v: tx`\(${fmt((s - 1) * zs, 4)}\)` },
        { k: tx`\(\pi(${X})\)`, v: tx`\(${piX}\)`, tone: 'key' },
        { k: tx`\(\operatorname{Li}(${X})\)`, v: tx`\(${fmt(LiX, 1)}\)` },
        { k: tx`\(${X}/\ln ${X}\)`, v: tx`\(${fmt(xl, 1)}\)` },
        { k: tx`\(\pi(x)\ln x/x\)`, v: tx`\(${fmt(piX / xl, 4)}\)` },
      ], T(tx`Expanding each factor \((1-p^{-s})^{-1}=1+p^{-s}+p^{-2s}+\cdots\) and multiplying gives \(\sum n^{-s}\) over the \(n\) whose prime factors are all at most ${P}, which is why the product lies above the teal sum and below \(\zeta(s)\). At \(s=1\) the full product would be \(\sum 1/n=\infty\), so there are infinitely many primes. On the right, \(\operatorname{Li}(x)\) is far closer than \(x/\ln x\): the ratio \(\pi(x)\ln x/x\) tends to 1, but only slowly.`, tx`各因子を \((1-p^{-s})^{-1}=1+p^{-s}+p^{-2s}+\cdots\) と展開して掛け合わせると、素因数がすべて ${P} 以下である \(n\) についての \(\sum n^{-s}\) になります。そのため積は青緑の和より上、\(\zeta(s)\) より下にあります。\(s=1\) では積全体が \(\sum 1/n=\infty\) になるはずなので、素数は無限にあります。右の図では \(\operatorname{Li}(x)\) のほうが \(x/\ln x\) よりはるかに近く、比 \(\pi(x)\ln x/x\) は 1 に近づきますが、その歩みはゆっくりです。`));
    },
  };

  /* ================= 2. the critical line (3D landscape of |zeta| beside the path of zeta(sigma + it)) ================= */
  const SG0 = -0.5, SG1 = 1.5, TT1 = 42, NU = 120, NV = 210, XS = 2.0, YS = 0.17, ZS = 0.26, HLO = 0, HHI = 5, DT = 0.02;
  const Xc = (sg) => (sg - 0.5) * XS, Yc = (t) => (t - TT1 / 2) * YS;
  // height of the landscape: |zeta| clipped at HHI (the pole is infinite)
  const hOf = (z) => { const m = Math.hypot(z[0], z[1]); return ZS * (Number.isFinite(m) ? Math.min(m, HHI) : HHI); };
  let GRID = null;
  function grid() {
    if (GRID) return GRID;
    const n = (NU + 1) * (NV + 1), re = new Float64Array(n), im = new Float64Array(n);
    for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) {
      const z = zeta(SG0 + ((SG1 - SG0) * i) / NU, (TT1 * j) / NV), k = i * (NV + 1) + j;
      re[k] = z[0]; im[k] = z[1];
    }
    return (GRID = { re, im });
  }
  // bilinear interpolation of the complex grid values (for the flat phase picture)
  function gLerp(sg, t) {
    const G = grid(), u = clamp(((sg - SG0) / (SG1 - SG0)) * NU, 0, NU - 1e-9), w = clamp((t / TT1) * NV, 0, NV - 1e-9), i = Math.floor(u), j = Math.floor(w), a = u - i, b = w - j;
    const k00 = i * (NV + 1) + j, k10 = k00 + NV + 1, f = (A) => (1 - a) * (1 - b) * A[k00] + a * (1 - b) * A[k10] + (1 - a) * b * A[k00 + 1] + a * b * A[k10 + 1];
    return [f(G.re), f(G.im)];
  }
  const gIdx = (sg, t) => clamp(Math.round(((sg - SG0) / (SG1 - SG0)) * NU), 0, NU) * (NV + 1) + clamp(Math.round((t / TT1) * NV), 0, NV);
  // zeta along the vertical line Re s = sg, 0 <= t <= 42, every DT; cached per sg
  const PATHS = new Map();
  function linePath(sg) {
    const key = sg.toFixed(2);
    if (!PATHS.has(key)) { if (PATHS.size > 40) PATHS.clear(); PATHS.set(key, L.seq(Math.round(TT1 / DT) + 1, (i) => zeta(sg, i * DT))); }
    return PATHS.get(key);
  }
  let ZLINE = null;
  const zLine = () => ZLINE || (ZLINE = L.seq(Math.round(TT1 / DT) + 1, (i) => hardyZ(i * DT)));

  D['zeta-critical-line'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      const sg = clamp(Math.round(v.sig * 100) / 100, 0, 1), t = clamp(Math.round(v.t * 100) / 100, 0.5, TT1);
      if (!st.frame || !st.frame.isConnected) {
        st.anim?.stop(); st.anim = null;
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.gp = L.h('div', '', st.c2);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.gz = L.h('div', '', st.c2);
        st.bar = L.h('div', '', st.frame); st.leg = L.h('div', '', st.frame);
        L.legend(st.leg, [{ c: 'hl', label: T(tx`the critical line \(\operatorname{Re}s=\tfrac12\)`, tx`臨界線 \(\operatorname{Re}s=\tfrac12\)`) }, { c: 'c2', label: T(tx`\(\zeta(\sigma+it)\) traced from \(t=0\)`, tx`\(t=0\) からたどった \(\zeta(\sigma+it)\)`) }, { c: 'c1', label: T(tx`Hardy's \(Z(t)\)`, tx`ハーディの \(Z(t)\)`) }, { c: 'ink', kind: 'dot', label: T('a nontrivial zero', '非自明な零点') }]);
      }
      const path = linePath(sg), zl = zLine(), gs = zerosBelow(TT1), onLine = Math.abs(sg - 0.5) < 1e-9;
      const zt = zeta(sg, t), Zt = hardyZ(t), seen = gs.filter((g) => g <= t);
      st.cur = { sg, t, path, gs };

      L.setText(st.cap1, T(tx`\(|\zeta(s)|\) as a landscape over \(-\tfrac12\le\sigma\le\tfrac32\), \(0\le t\le42\) (height clipped at 5; the \(t\) axis is drawn compressed relative to \(\sigma\), which is why the pole looks so thin), coloured by the phase of \(\zeta(s)\). The pole at \(s=1\) is the spike, the zeros are the pits on the gold critical line. Drag the gold handle to move \(s=\sigma+it\).`, tx`\(-\tfrac12\le\sigma\le\tfrac32\)、\(0\le t\le42\) の上の \(|\zeta(s)|\) を地形として描きました（高さは 5 で切り、\(t\) 軸は \(\sigma\) 軸より縮めて描いているため、極は細く見えます）。色は \(\zeta(s)\) の偏角です。\(s=1\) の極がとがった山、零点が金色の臨界線の上の穴です。金色のハンドルをドラッグすると \(s=\sigma+it\) が動きます。`));
      L.setText(st.cap2, T(tx`The image of the vertical line \(\operatorname{Re}s=${fmt(sg, 2)}\) under \(\zeta\), traced from \(t=0\) to \(t=${fmt(t, 2)}\). ${onLine ? 'It passes through the origin once at every zero.' : 'Off the critical line it winds round the origin without touching it.'}`, tx`縦線 \(\operatorname{Re}s=${fmt(sg, 2)}\) の \(\zeta\) による像を、\(t=0\) から \(t=${fmt(t, 2)}\) までたどったものです。${onLine ? '零点ごとに 1 回ずつ原点を通ります。' : '臨界線を外れると、原点のまわりを回りますが原点には触れません。'}`));
      L.setText(st.cap3, T(tx`Hardy's \(Z(t)=e^{i\vartheta(t)}\zeta(\tfrac12+it)\) is real, and \(|Z(t)|=|\zeta(\tfrac12+it)|\), so each zero is a sign change.${onLine ? '' : tx` Dashed: \(|\zeta(${fmt(sg, 2)}+it)|\), which stays above 0.`} Drag the gold point along \(t\).`, tx`ハーディの \(Z(t)=e^{i\vartheta(t)}\zeta(\tfrac12+it)\) は実数で \(|Z(t)|=|\zeta(\tfrac12+it)|\) なので、零点はそれぞれ符号の変化として現れます。${onLine ? '' : tx`破線は \(|\zeta(${fmt(sg, 2)}+it)|\) で、0 より上にとどまります。`}金色の点を \(t\) に沿ってドラッグしてください。`));

      // the path in the zeta plane
      st.gp.replaceChildren();
      let bx0 = 0, bx1 = 0, by0 = 0, by1 = 0;
      for (const z of path) if (Math.hypot(z[0], z[1]) < 4) { bx0 = Math.min(bx0, z[0]); bx1 = Math.max(bx1, z[0]); by0 = Math.min(by0, z[1]); by1 = Math.max(by1, z[1]); }
      const pad = 0.08 * Math.max(bx1 - bx0, by1 - by0), BX = [bx0 - pad, bx1 + pad], BY = [by0 - pad, by1 + pad];
      // keep the window from becoming a thin strip: widen the shorter side to at least 60% of the longer
      { const w = BX[1] - BX[0], h = BY[1] - BY[0], m = 0.6 * Math.max(w, h); if (w < m) { const c = (BX[0] + BX[1]) / 2; BX[0] = c - m / 2; BX[1] = c + m / 2; } if (h < m) { const c = (BY[0] + BY[1]) / 2; BY[0] = c - m / 2; BY[1] = c + m / 2; } }
      const inBox = (z) => z[0] >= BX[0] && z[0] <= BX[1] && z[1] >= BY[0] && z[1] <= BY[1];
      st.inBox = inBox;
      const fp = L.fig(st.gp, { x: BX, y: BY, equal: true, maxH: 300, xlabel: tx`\(\operatorname{Re}\zeta\)`, ylabel: tx`\(\operatorname{Im}\zeta\)` });
      const pieces = []; let cur = [];
      for (const z of path) { if (inBox(z)) cur.push(z); else if (cur.length) { pieces.push(cur); cur = []; } }
      if (cur.length) pieces.push(cur);
      for (const pc of pieces) fp.line(pc, { c: 'muted', w: 1.3, op: 0.45 });
      fp.dot(0, 0, { c: 'ink', r: 3.5, layer: 'main' });
      st.fp = fp;

      // Z(t) and |zeta(sigma + it)|
      st.gz.replaceChildren();
      let ym = 0; zl.forEach((y) => { ym = Math.max(ym, Math.abs(y)); }); if (!onLine) path.forEach((z) => { ym = Math.max(ym, Math.min(Math.hypot(z[0], z[1]), 4)); });
      ym *= 1.1;
      const fz = L.fig(st.gz, { x: [0, TT1], y: [-ym, ym], aspect: 0.5, maxH: 250, xlabel: tx`\(t\)`, ylabel: '' });
      fz.hline(0, { c: 'muted', w: 1 });
      if (!onLine) { let pc = []; path.forEach((z, i) => { const m = Math.hypot(z[0], z[1]); if (m < ym) pc.push([i * DT, m]); else if (pc.length) { fz.line(pc, { c: 'c2', w: 1.8, dash: '5 4' }); pc = []; } }); if (pc.length) fz.line(pc, { c: 'c2', w: 1.8, dash: '5 4' }); }
      fz.line(zl.map((y, i) => [i * DT, y]), { c: 'c1', w: 2.2 });
      for (const g of gs) fz.dot(g, 0, { c: 'ink', r: 3.5, layer: 'main' });
      const yh = onLine ? Zt : Math.min(Math.hypot(zt[0], zt[1]), ym);
      fz.handle(t, yh, { c: 'hl', axis: 'x', label: T('height t', '高さ t'), bounds: [0.5, TT1, -ym, ym], onDrag: (x) => ctx.set('t', clamp(Math.round(x * 20) / 20, 0.5, TT1)) });
      st.fz = fz;

      // readout
      const near = gs.reduce((b, g) => (Math.abs(g - t) < Math.abs(b - t) ? g : b), gs[0]);
      ctx.readout([
        { k: tx`\(s\)`, v: tx`\(${cstr([sg, t], 2)}\)` },
        { k: tx`\(\zeta(s)\)`, v: tx`\(${cstr(zt, 4)}\)`, tone: 'key' },
        { k: tx`\(|\zeta(s)|\)`, v: tx`\(${fmt(Math.hypot(zt[0], zt[1]), 4)}\)` },
        { k: tx`\(Z(${fmt(t, 2)})\)`, v: tx`\(${fmt(Zt, 4)}\)` },
        { k: T(tx`zeros with \(0<\gamma\le t\)`, tx`\(0<\gamma\le t\) の零点`), v: tx`\(${seen.length}\)`, tone: 'good' },
        { k: T(tx`\(\vartheta(t)/\pi+1\)`, tx`\(\vartheta(t)/\pi+1\)`), v: tx`\(${fmt(rvm(t), 2)}\)` },
        { k: T('nearest zero', '最も近い零点'), v: tx`\(\tfrac12+${fmt(near, 6)}i\)` },
      ], onLine ? T(tx`On the critical line \(\zeta(\tfrac12+it)=e^{-i\vartheta(t)}Z(t)\): the value is a real number turned by the angle \(-\vartheta(t)\), so the path sweeps round and passes straight through 0 whenever \(Z\) changes sign. The count of zeros up to \(t\) follows \(\vartheta(t)/\pi+1\) to within a small error.`, tx`臨界線上では \(\zeta(\tfrac12+it)=e^{-i\vartheta(t)}Z(t)\) です。値は実数 \(Z(t)\) を角度 \(-\vartheta(t)\) だけ回したものなので、像の曲線はぐるりと回りながら、\(Z\) の符号が変わるたびに 0 をまっすぐ通り抜けます。\(t\) までの零点の個数は、小さな誤差を除いて \(\vartheta(t)/\pi+1\) に従います。`)
        : T(tx`Every zero up to far beyond this height is known to lie on the critical line, so at \(\sigma=${fmt(sg, 2)}\) the path misses the origin, and its closest approach shrinks as \(\sigma\) nears \(\tfrac12\). The Riemann hypothesis is the statement that this holds at every height.`, tx`この高さよりはるかに上まで、すべての零点が臨界線上にあることが確かめられているので、\(\sigma=${fmt(sg, 2)}\) では曲線は原点を通りません。\(\sigma\) が \(\tfrac12\) に近づくほど、原点への最接近距離は小さくなります。リーマン予想とは、これがどの高さでも成り立つという主張です。`));

      // trace the line: the path, the point on Z and the tube in the landscape grow together
      const drawAt = (tt) => {
        const c = st.cur, k = Math.max(1, Math.round(tt / DT)), done = tt >= c.t - 1e-9;
        st.fp.clear('over');
        let seg = [];
        for (const z of c.path.slice(0, k + 1)) { if (st.inBox(z)) seg.push(z); else if (seg.length) { st.fp.line(seg, { c: 'c2', w: 2.6, layer: 'over' }); seg = []; } }
        if (seg.length) st.fp.line(seg, { c: 'c2', w: 2.6, layer: 'over' });
        const ze = zeta(c.sg, tt);
        if (st.inBox(ze)) st.fp.dot(ze[0], ze[1], { c: done ? 'hl' : 'c2', r: 6, layer: 'over' });
        st.fz.clear('over');
        st.fz.vline(tt, { c: done ? 'hl' : 'c2', w: 1.2, dash: '3 4', layer: 'over' });
        if (st.S && !st.flat) {
          const pts = [];
          for (let x = 0; x < tt; x += 0.2) pts.push([Xc(c.sg), Yc(x), hOf(zeta(c.sg, x)) + 0.05]);
          pts.push([Xc(c.sg), Yc(tt), hOf(ze) + 0.05]);
          st.trace.update(pts);
          st.walker.at(pts[pts.length - 1]); st.walker.visible = !done;
          st.S.invalidate();
        }
      };
      st.drawAt = drawAt;
      const SPEED = 6;
      if (!st.anim) st.anim = L.animator(st.bar, (dt, tm, lab) => {
        const tt = Math.min(st.cur.t, tm * SPEED);
        st.drawAt(tt);
        lab.textContent = tt < st.cur.t ? `t = ${tt.toFixed(1)}` : '';
        return tt < st.cur.t;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Trace the line', '縦線をたどる') });

      const draw2dFallback = () => {
        st.v3.replaceChildren();
        const ff = L.fig(st.v3, { x: [SG0, SG1], y: [0, TT1], aspect: 1.25, maxH: 520, xlabel: tx`\(\sigma\)`, ylabel: tx`\(t\)` });
        ff.raster((x, y) => { const z = gLerp(x, y), m = Math.hypot(z[0], z[1]); return Number.isFinite(m) ? L.cmaps.phase(Math.atan2(z[1], z[0]), m) : [255, 255, 255]; }, { res: 2, refine: false });
        ff.vline(0, { c: 'ink', w: 1, dash: '4 4' }); ff.vline(1, { c: 'ink', w: 1, dash: '4 4' });
        ff.seg([0.5, 0], [0.5, TT1], { c: 'hl', w: 2.2 });
        for (const g of st.cur.gs) ff.dot(0.5, g, { c: 'ink', r: 4, layer: 'main' });
        ff.dot(1, 0, { c: 'ink', r: 4, hollow: true, layer: 'main' });
        ff.handle(st.cur.sg, st.cur.t, { c: 'hl', label: T('the point s', '点 s'), bounds: [0, 1, 0.5, TT1], onDrag: (x, y) => { let s2 = clamp(Math.round(x * 100) / 100, 0, 1); if (Math.abs(s2 - 0.5) < 0.03) s2 = 0.5; ctx.set('sig', s2, true); ctx.set('t', clamp(Math.round(y * 20) / 20, 0.5, TT1)); } });
        L.setText(st.cap1, T(tx`The phase of \(\zeta(\sigma+it)\) as colour over \(-\tfrac12\le\sigma\le\tfrac32\), \(0\le t\le42\). Every colour meets every other at a zero (black dots, on the gold critical line) and at the pole \(s=1\) (ring). Drag the gold point.`, tx`\(-\tfrac12\le\sigma\le\tfrac32\)、\(0\le t\le42\) の上で \(\zeta(\sigma+it)\) の偏角を色で表しました。零点（金色の臨界線上の黒い点）と極 \(s=1\)（輪）では、すべての色が一点に集まります。金色の点をドラッグしてください。`));
      };

      const narrow = (ctx.host.clientWidth || 800) < 640;
      L.view3d(ctx, v, {
        host: st.v3, aspect: narrow ? 0.9 : 0.7, maxH: 560, camera: narrow ? [11.8, -5.9, 8.6] : [8.4, -4.2, 6.2], target: [0, -0.25, 0.3], fov: 36,
        label: T('3D landscape of |zeta(s)| over the critical strip. Drag to rotate, drag the gold handle to move s.', '臨界帯の上の |ζ(s)| の 3D 地形。ドラッグで回転、金色のハンドルで s を動かします。'),
        init(S) {
          st.flat = false; st.S = S;
          const G = grid();
          const at = (u, w) => { const k = gIdx(u, w); return [G.re[k], G.im[k]]; };
          st.surf = S.surface((u, w) => [Xc(u), Yc(w), hOf(at(u, w))], {
            u: [SG0, SG1], v: [0, TT1], nu: NU, nv: NV, rough: 0.5, coat: 0.3, wire: true, wireEvery: 30, wireEveryV: 25, wireOpacity: 0.14,
            colour: (u, w) => { const z = at(u, w), m = Math.hypot(z[0], z[1]); return S.cmap.phase(Number.isFinite(m) ? Math.atan2(z[1], z[0]) : 0, 1); },
          });
          const crit = L.seq(NV + 1, (j) => { const w = (TT1 * j) / NV; return [Xc(0.5), Yc(w), hOf(at(0.5, w)) + 0.035]; });
          st.crit = S.tube(crit, { r: 0.022, c: 'hl', glow: 0.2 });
          st.trace = S.tube([[0, 0, 0], [0, 0, 0.01]], { r: 0.034, c: 'c2' });
          st.zdots = S.points(st.cur.gs.map((g) => [Xc(0.5), Yc(g), ZS * HLO + 0.04]), { c: 'ink', r: 0.055, max: 12 });
          st.walker = S.sphere([0, 0, 0], 0.075, { c: 'c2', glow: 0.4 }); st.walker.visible = false;
          S.tube([[Xc(1), Yc(0), 0.5], [Xc(1), Yc(0), ZS * HHI + 0.12]], { r: 0.018, c: 'ink' });
          S.label(T(tx`pole \(s=1\)`, tx`極 \(s=1\)`), [Xc(1), Yc(0), ZS * HHI + 0.3], { small: true, align: 'middle' });
          S.label(tx`\(\rho_1=\tfrac12+14.13i\)`, [Xc(0.85), Yc(gs[0]), 0.5], { small: true, align: 'middle' });
          S.label(tx`\(\operatorname{Re}s=\tfrac12\)`, [Xc(0.5), Yc(TT1) + 0.25, hOf(at(0.5, TT1)) + 0.3], { small: true, align: 'middle' });
          S.label(tx`\(\sigma=0\)`, [Xc(0), Yc(TT1) + 0.35, hOf(at(0, TT1)) + 0.05], { small: true, align: 'end' });
          S.label(tx`\(\sigma=1\)`, [Xc(1), Yc(TT1) + 0.35, hOf(at(1, TT1)) + 0.05], { small: true, align: 'middle' });
          st.ho = { plane: [[0, 0, 1], [0, 0, 0]], bounds: [Xc(0) - 0.01, Xc(1) + 0.01, Yc(0.5), Yc(TT1)], r: 0.085, c: 'hl', label: tx`\(s\)`, onDrag: (q) => {
            let s2 = clamp(Math.round((q.x / XS + 0.5) * 100) / 100, 0, 1); if (Math.abs(s2 - 0.5) < 0.03) s2 = 0.5;
            const t2 = clamp(Math.round((q.y / YS + TT1 / 2) * 20) / 20, 0.5, TT1);
            ctx.set('sig', s2, true); ctx.set('t', t2);
            return [Xc(s2), Yc(t2), hOf(zeta(s2, t2)) + 0.06];
          } };
          st.hdl = S.handle([Xc(0.5), Yc(20), 0], st.ho);
          S.fitStage();
        },
        update(S) {
          const c = st.cur, z = hOf(zeta(c.sg, c.t));
          st.ho.plane[1] = [0, 0, z];
          st.hdl.at([Xc(c.sg), Yc(c.t), z + 0.06]);
          st.anim?.redraw();
        },
        fallback() { st.flat = true; draw2dFallback(); st.anim?.redraw(); },
      });
      if (st.flat) draw2dFallback();
      st.anim?.redraw();
    },
  };

  /* ================= 3. the explicit formula: psi(x) rebuilt from the zeros ================= */
  const psi0 = (x) => { const n = Math.round(x); return Math.abs(x - n) < 1e-9 ? psi(n) - vonMangoldt(n) / 2 : psi(x); };
  D['zeta-explicit-formula'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const N = clamp(Math.round(v.N), 0, 100), X = clamp(Math.round(v.X), 10, 100), k = clamp(Math.round(v.k), 1, 20);
      const zs = zeros(Math.max(N, k, 1)), gk = zs[k - 1], gN = N ? zs[N - 1] : 0;
      const jumps = psiJumps(X), psiX = psi(X);
      if (!(st.x0 >= 2 && st.x0 <= X)) st.x0 = Math.round(0.62 * X * 20) / 20;
      const x0 = st.x0;

      ctx.host.replaceChildren();
      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`Blue: the Chebyshev function \(\psi(x)=\sum_{p^m\le x}\ln p\), which jumps by \(\ln p\) at every prime power. Orange: \(x-\ln2\pi-\tfrac12\ln(1-x^{-2})\) minus the waves of the first ${N} pairs of zeros \(\rho=\tfrac12\pm i\gamma\) (up to \(\gamma=${fmt(gN, 2)}\)). Dashed: the main term \(x\). Drag the gold point to read off values.`, tx`青はチェビシェフ関数 \(\psi(x)=\sum_{p^m\le x}\ln p\) で、素数べきのところで \(\ln p\) だけ跳びます。オレンジは \(x-\ln2\pi-\tfrac12\ln(1-x^{-2})\) から、最初の ${N} 組の零点 \(\rho=\tfrac12\pm i\gamma\)（\(\gamma=${fmt(gN, 2)}\) まで）の波を引いたものです。破線は主要項 \(x\) です。金色の点をドラッグすると値を読み取れます。`));
      const g1 = L.h('div', '', ctx.host), bar = L.h('div', '', ctx.host);
      const capW = L.h('p', 'lab-cap', ctx.host), g2 = L.h('div', '', ctx.host), leg = L.h('div', '', ctx.host);
      const A = 2 * Math.sqrt(X) / Math.hypot(0.5, gk);
      L.setText(capW, T(tx`One pair of zeros alone: \(\rho_{${k}}=\tfrac12+${fmt(gk, 4)}i\) contributes \(-\bigl(x^{\rho}/\rho+x^{\bar\rho}/\bar\rho\bigr)\), a wave that repeats in \(\ln x\) with period \(2\pi/\gamma=${fmt(TAU / gk, 4)}\) and grows like \(2\sqrt x/|\rho|\) (dashed)${k > N ? ', not yet in the orange sum' : ''}.`, tx`零点の組一つだけの寄与です。\(\rho_{${k}}=\tfrac12+${fmt(gk, 4)}i\) は \(-\bigl(x^{\rho}/\rho+x^{\bar\rho}/\bar\rho\bigr)\) を与えます。これは \(\ln x\) について周期 \(2\pi/\gamma=${fmt(TAU / gk, 4)}\) でくり返し、\(2\sqrt x/|\rho|\)（破線）のように大きくなる波です${k > N ? '（オレンジの和にはまだ入っていません）' : ''}。`));

      const ytop = Math.max(psiX, X) * 1.06 + 1;
      const f = L.fig(g1, { x: [0, X], y: [-1, ytop], aspect: (ctx.host.clientWidth || 800) < 640 ? 0.8 : 0.56, maxH: 460, xlabel: tx`\(x\)`, ylabel: '' });
      f.line([[0, 0], [X, X]], { c: 'muted', w: 1.3, dash: '5 4' });
      const stair = [[0, 0]]; let prev = 0;
      for (const [n, , s] of jumps) { stair.push([n, prev], [n, s]); prev = s; }
      stair.push([X, prev]);
      f.line(stair, { c: 'c1', w: 2.4 });
      for (const [n, lam] of jumps) if (lam > 0 && X <= 60) f.seg([n, -1], [n, -0.35], { c: 'muted', w: 1.2 });

      // samples uniform in ln x; the wave sum is accumulated one zero at a time
      const u0 = Math.log(1.5), u1 = Math.log(X), ns = clamp(Math.ceil(gN * (u1 - u0) * 1.8) + 300, 400, 3200), key = `${X}:${ns}`;
      if (!st.rc || st.rc.key !== key) {
        const xs = new Float64Array(ns + 1), base = new Float64Array(ns + 1);
        for (let i = 0; i <= ns; i++) { const x = Math.exp(u0 + ((u1 - u0) * i) / ns); xs[i] = x; base[i] = psiSmooth(x); }
        st.rc = { key, xs, base, acc: Float64Array.from(base), done: 0 };
      }
      const upTo = (n) => {
        const rc = st.rc;
        if (n < rc.done) { rc.acc.set(rc.base); rc.done = 0; }
        const all = zeros(n);
        for (let j = rc.done; j < n; j++) { const g = all[j]; for (let i = 0; i < rc.xs.length; i++) rc.acc[i] += zeroWave(rc.xs[i], g); }
        rc.done = n;
        return Array.from(rc.xs, (x, i) => [x, rc.acc[i]]);
      };
      const drawN = (n) => { f.clear('over'); f.line(upTo(n), { c: 'c2', w: 1.7, layer: 'over' }); };

      const rec0 = explicitPsi(x0, N), ex0 = psi0(x0);
      f.vline(x0, { c: 'hl', w: 1, dash: '3 4' });
      f.handle(x0, rec0, { c: 'hl', axis: 'x', label: T('the point x', '点 x'), bounds: [2, X, -1, ytop], onDrag: (x) => { st.x0 = clamp(Math.round(x * 20) / 20, 2, X); ctx.redraw(); } });

      st.anim = L.animator(bar, (dt, tm, lab) => {
        const n = Math.min(N, Math.floor(tm * Math.max(3, N / 6)));
        drawN(n);
        lab.textContent = n < N ? T(`${n} pairs of zeros`, `零点 ${n} 組`) : '';
        return n < N;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Add the zeros one by one', '零点を一つずつ加える') });

      // one zero's wave
      const fw = L.fig(g2, { x: [0, X], y: [-1.2 * A, 1.2 * A], aspect: 0.3, maxH: 220, xlabel: tx`\(x\)`, ylabel: '' });
      fw.hline(0, { c: 'muted', w: 1 });
      const env = L.sample(1.5, X, 200, (x) => [x, 2 * Math.sqrt(x) / Math.hypot(0.5, gk)]);
      fw.line(env, { c: 'muted', w: 1.2, dash: '4 4' }); fw.line(env.map(([x, y]) => [x, -y]), { c: 'muted', w: 1.2, dash: '4 4' });
      const nw = clamp(Math.ceil(gk * (u1 - u0) * 3) + 200, 300, 2400);
      fw.line(L.sample(u0, u1, nw, (u) => { const x = Math.exp(u); return [x, zeroWave(x, gk)]; }), { c: 'c4', w: 1.8 });
      fw.vline(x0, { c: 'hl', w: 1, dash: '3 4' });
      fw.dot(x0, zeroWave(x0, gk), { c: 'hl', r: 4.5, layer: 'main' });

      L.legend(leg, [{ c: 'c1', label: tx`\(\psi(x)\)` }, { c: 'c2', label: T(tx`explicit formula with ${N} pairs of zeros`, tx`零点 ${N} 組での明示公式`) }, { c: 'muted', dash: true, label: T(tx`main term \(x\)`, tx`主要項 \(x\)`) }, { c: 'c4', label: T(tx`the wave of \(\rho_{${k}}\)`, tx`\(\rho_{${k}}\) の波`) }]);
      ctx.readout([
        { k: T('pairs of zeros used', '使った零点の組'), v: N ? tx`\(${N}\), ` + T(tx`up to \(\gamma=${fmt(gN, 3)}\)`, tx`\(\gamma=${fmt(gN, 3)}\) まで`) : tx`\(0\)` },
        { k: tx`\(x\)`, v: tx`\(${fmt(x0, 2)}\)` },
        { k: tx`\(\psi(x)\)`, v: tx`\(${fmt(ex0, 4)}\)`, tone: 'key' },
        { k: T('explicit formula', '明示公式'), v: tx`\(${fmt(rec0, 4)}\)` },
        { k: T('difference', '差'), v: tx`\(${fmt(rec0 - ex0, 4)}\)`, tone: Math.abs(rec0 - ex0) < 0.5 ? 'good' : 'warn' },
        { k: T(tx`wave of \(\rho_{${k}}\) at \(x\)`, tx`\(x\) での \(\rho_{${k}}\) の波`), v: tx`\(${fmt(zeroWave(x0, gk), 4)}\)` },
      ], N === 0 ? T(tx`With no zeros the formula gives only the smooth trend \(x-\ln2\pi-\tfrac12\ln(1-x^{-2})\), the prime number theorem's \(\psi(x)\sim x\). Every step of the staircase has to come from the zeros.`, tx`零点を使わないと、公式は滑らかな傾向 \(x-\ln2\pi-\tfrac12\ln(1-x^{-2})\)、つまり素数定理の \(\psi(x)\sim x\) しか与えません。階段の段はすべて零点から生まれなければなりません。`)
        : T(tx`Each pair of zeros adds one wave. Together they cancel between prime powers and pile up at them, so the steps of height \(\ln p\) appear; at a jump the sum converges to the midpoint. Because \(\operatorname{Re}\rho=\tfrac12\), every wave is of size \(\sqrt x\): that is why the Riemann hypothesis is equivalent to \(\psi(x)=x+O(\sqrt x\,\ln^2x)\).`, tx`零点の組一つごとに波が一つ加わります。波は素数べきの間では打ち消し合い、素数べきのところで積み重なるので、高さ \(\ln p\) の段が現れます。跳びのところでは、和は中点に収束します。\(\operatorname{Re}\rho=\tfrac12\) なので波の大きさはどれも \(\sqrt x\) 程度で、これがリーマン予想が \(\psi(x)=x+O(\sqrt x\,\ln^2x)\) と同値である理由です。`));
    },
  };
})();
