'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  // numbers for TeX: fixed decimals, no exponent, no negative zero
  const fmt = (x, d = 3) => { if (!Number.isFinite(x)) return x < 0 ? '-\\infty' : '\\infty'; const a = Number(x.toFixed(d)); return a === 0 ? '0' : (a < 0 ? '-' : '') + String(Math.abs(a)); };
  // significant figures with a TeX power of ten for very small or large values
  const sci = (x, s = 3) => {
    if (x === 0) return '0';
    if (!Number.isFinite(x)) return x < 0 ? '-\\infty' : '\\infty';
    const e = Math.floor(Math.log10(Math.abs(x)));
    if (e >= -3 && e < 5) return fmt(x, Math.max(0, s - 1 - e));
    let m = x / 10 ** e, ee = e; if (Math.abs(Number(m.toFixed(s - 1))) >= 10) { m /= 10; ee += 1; }
    return `${fmt(m, s - 1)}\\times10^{${ee}}`;
  };
  const intTeX = (n) => (n < 1e6 ? String(n) : sci(n, 3));

  /* ---------------- models (no DOM) ----------------
   * 1. A sequence converges to L when for every eps > 0 there is an N with |a_n - L| < eps for all n >= N. Each
   *    sequence below is split into classes (subsequences), each of which is either monotone with a known limit
   *    and side, or bounded by an explicit tail bound |a_n - lim| <= tb(n). For a candidate L the smallest N is
   *    1 + (last index outside the band), found exactly: by bisection on a monotone class (where the indices
   *    inside the band form a tail), by a finite scan up to the index where the tail bound forces every term in.
   *    If |lim - L| > eps for some class, no N exists; if |lim - L| = eps it exists only when that class
   *    approaches lim from inside the band.
   * 2. Series: zeta(s) by Euler-Maclaurin, the alternating zeta eta(s) by the Cohen-Rodriguez Villegas-Zagier
   *    acceleration, sum n^p r^n directly; integral-test bounds int_1^{n+1} x^-p dx <= S_n <= 1 + int_1^n x^-p dx;
   *    ratio-test tail bound sum_{k>n} a_k <= a_{n+1}/(1 - rho_{n+1}) when the ratios decrease; Leibniz bound
   *    |S - S_n| <= a_{n+1}. Riemann rearrangement of the alternating harmonic series: take positive terms while
   *    the partial sum is <= T, negative ones otherwise; the ratio of positive to negative terms used tends to
   *    exp(2(T - ln 2)), because using them in the ratio a : 1 gives the sum ln 2 + (1/2) ln a.
   * 3. Taylor series about 0 of e^x, sin x, ln(1 + x), 1/(1 + x^2), evaluated at complex z by Horner's rule.
   *    Radii: infinity, infinity, 1 (singularity at -1), 1 (poles at +-i). Remainders: Lagrange for e^x and sin x,
   *    the integral form (-1)^n int_0^x t^n/(1 + t) dt for ln(1 + x), and the exact
   *    1/(1 + x^2) - T_n(x) = (-1)^(m+1) x^(2m+2)/(1 + x^2), m = floor(n/2), for the rational function.
   */
  const E = Math.E, LN2 = Math.LN2, GAMMA = 0.5772156649015329;

  /* ---- 1. sequences and the epsilon-N game ---- */
  const SCANCAP = 4e6;
  const eSeq = (n) => Math.exp(n * Math.log1p(1 / n));
  const SEQS = [
    { lim: 1, ref: 1, val: (n) => 1 + (n % 2 ? -1 : 1) / n, y: [-0.12, 1.72],
      classes: [{ idx: (k) => 2 * k, val: (n) => 1 + 1 / n, lim: 1, side: 1, mono: true }, { idx: (k) => 2 * k - 1, val: (n) => 1 - 1 / n, lim: 1, side: -1, mono: true }] },
    { lim: E, ref: E, val: eSeq, y: [1.9, 2.92], classes: [{ idx: (k) => k, val: eSeq, lim: E, side: -1, mono: true }] },
    { lim: 0, ref: 0, val: (n) => Math.sin(n) / Math.sqrt(n), y: [-0.62, 0.98],
      classes: [{ idx: (k) => k, val: (n) => Math.sin(n) / Math.sqrt(n), lim: 0, side: 0, mono: false, inv: (m) => Math.floor(1 / (m * m)) + 1 }] },
    { lim: 0, ref: 0, val: (n) => 1 / Math.log(n + 1), y: [-0.15, 1.55], classes: [{ idx: (k) => k, val: (n) => 1 / Math.log(n + 1), lim: 0, side: 1, mono: true }] },
    { lim: null, ref: 0, val: (n) => (n % 2 ? -1 : 1) + 1 / n, y: [-1.3, 1.72],
      classes: [{ idx: (k) => 2 * k, val: (n) => 1 + 1 / n, lim: 1, side: 1, mono: true }, { idx: (k) => 2 * k - 1, val: (n) => -1 + 1 / n, lim: -1, side: 1, mono: true }] },
  ];
  // first k with the class term inside the band; the good k form a tail because the class is monotone
  function classFirstGood(c, Lc, eps, eq) {
    const lo = Lc - eps, hi = Lc + eps;
    const good = (k) => { const a = c.val(c.idx(k)); if (eq) return c.side > 0 ? a < hi : a > lo; return a > lo && a < hi; };
    if (good(1)) return 1;
    let a = 1, b = 2;
    while (!good(b)) { a = b; b *= 2; if (b > 1e300) return Infinity; }
    while (b - a > 1) {
      const m = b - a > 2 ** 40 ? Math.sqrt(a * b) : Math.floor((a + b) / 2);
      if (m <= a || m >= b || b / a < 1 + 1e-14) break;
      if (good(m)) b = m; else a = m;
    }
    return b;
  }
  function classLastBadScan(c, Lc, eps, cap) {
    const m = eps - Math.abs(c.lim - Lc), n0 = c.inv(m);
    if (n0 > cap) return { last: NaN, capped: true };
    let last = 0;
    for (let n = 1; n <= n0; n++) { const a = c.val(n); if (!(a > Lc - eps && a < Lc + eps)) last = n; }
    return { last, capped: false };
  }
  // the smallest N with |a_n - L| < eps for every n >= N, or none
  function findN(s, Lc, eps, cap = SCANCAP) {
    let last = 0, approx = false;
    for (const c of s.classes) {
      const gap = Math.abs(c.lim - Lc) - eps;
      if (gap > 1e-12) return { N: Infinity, none: true, why: 'far', lim: c.lim };
      const eq = gap > -1e-12;
      if (eq && (c.side === 0 || c.side !== Math.sign(Lc - c.lim))) return { N: Infinity, none: true, why: 'edge', lim: c.lim };
      if (c.mono) {
        const k = classFirstGood(c, Lc, eps, eq);
        if (!Number.isFinite(k)) return { N: Infinity, none: true, why: 'far', lim: c.lim };
        if (k > 2 ** 50) approx = true;
        last = Math.max(last, k > 1 ? c.idx(k - 1) : 0);
      } else {
        const r = classLastBadScan(c, Lc, eps, cap);
        if (r.capped) return { N: NaN, none: false, capped: true };
        last = Math.max(last, r.last);
      }
    }
    return { N: last + 1, none: false, approx };
  }
  // N as a function of eps on a log grid, for the companion plot
  function curveN(s, Lc, lg0 = Math.log10(0.005), lg1 = Math.log10(2), K = 72, cap = 2e4) {
    const out = [];
    for (let i = 0; i <= K; i++) { const lg = lg0 + ((lg1 - lg0) * i) / K, R = findN(s, Lc, 10 ** lg, cap); out.push({ lg, N: R.N, none: R.none, capped: !!R.capped }); }
    return out;
  }

  /* ---- 2. series ---- */
  function zeta(s) {
    if (!(s > 1)) return Infinity;
    const N = 20, B = [1 / 6, -1 / 30, 1 / 42, -1 / 30, 5 / 66];
    let S = 0; for (let k = 1; k < N; k++) S += k ** -s;
    S += N ** (1 - s) / (s - 1) + 0.5 * N ** -s;
    let poch = s, fac = 2, pw = N ** (-s - 1);
    for (let j = 1; j <= 5; j++) { S += (B[j - 1] / fac) * poch * pw; poch *= (s + 2 * j - 1) * (s + 2 * j); fac *= (2 * j + 1) * (2 * j + 2); pw /= N * N; }
    return S;
  }
  // eta(s) = sum_{k>=1} (-1)^{k+1} k^{-s}, s > 0
  function eta(s) {
    if (!(s > 0)) return NaN;
    const n = 40; let d = (3 + Math.sqrt(8)) ** n; d = (d + 1 / d) / 2;
    let b = -1, c = -d, S = 0;
    for (let k = 0; k < n; k++) { c = b - c; S += c * (k + 1) ** -s; b = ((k + n) * (k - n) * b) / ((k + 0.5) * (k + 1)); }
    return S / d;
  }
  // sum_{n>=1} n^p r^n for 0 < r < 1
  function powGeo(p, r) {
    if (!(r < 1)) return Infinity;
    let S = 0; const peak = p / -Math.log(r);
    for (let n = 1; n < 5e6; n++) { const t = n ** p * r ** n; S += t; if (n > peak + 5 && t < 1e-17 * S) break; }
    return S;
  }
  const intP = (a, b, p) => (Math.abs(p - 1) < 1e-12 ? Math.log(b / a) : (b ** (1 - p) - a ** (1 - p)) / (1 - p));
  const pTerm = (p) => (k) => k ** -p;
  const ratioTerm = (p, r) => (k) => k ** p * r ** k;
  const altTerm = (p) => (k) => (k % 2 ? 1 : -1) * k ** -p;
  function partialSums(term, n) { const S = new Float64Array(n + 1); for (let k = 1; k <= n; k++) S[k] = S[k - 1] + term(k); return S; }
  function rearrange(Tg, K) {
    const S = new Float64Array(K + 1), sg = new Int8Array(K + 1), pos = new Int32Array(K + 1), neg = new Int32Array(K + 1);
    let s = 0, i = 0, j = 0;
    for (let k = 1; k <= K; k++) {
      if (s <= Tg) { s += 1 / (2 * i + 1); i++; sg[k] = 1; } else { j++; s -= 1 / (2 * j); sg[k] = -1; }
      S[k] = s; pos[k] = i; neg[k] = j;
    }
    return { S, sg, pos, neg };
  }
  const rearrangeRatio = (Tg) => Math.exp(2 * (Tg - LN2));
  // blocks of a positive terms then b negative terms of the alternating harmonic series, B blocks
  function blockSum(a, b, B) { let s = 0, i = 0, j = 0; for (let q = 0; q < B; q++) { for (let t = 0; t < a; t++) s += 1 / (2 * i++ + 1); for (let t = 0; t < b; t++) s -= 1 / (2 * ++j); } return s; }

  /* ---- 3. power series ---- */
  const FACT = [1]; for (let k = 1; k <= 60; k++) FACT[k] = FACT[k - 1] * k;
  const FNS = [
    { R: Infinity, coef: (k) => 1 / FACT[k], f: Math.exp, fz: (x, y) => { const e = Math.exp(x); return [e * Math.cos(y), e * Math.sin(y)]; }, sing: [], xr: [-3, 3], yr: [-2, 12], W: 6 },
    { R: Infinity, coef: (k) => (k % 2 ? (((k - 1) / 2) % 2 ? -1 : 1) / FACT[k] : 0), f: Math.sin, fz: (x, y) => [Math.sin(x) * Math.cosh(y), Math.cos(x) * Math.sinh(y)], sing: [], xr: [-6, 6], yr: [-2.4, 2.4], W: 6 },
    { R: 1, coef: (k) => (k ? (k % 2 ? 1 : -1) / k : 0), f: (x) => (x > -1 ? Math.log1p(x) : NaN), fz: (x, y) => [0.5 * Math.log((1 + x) * (1 + x) + y * y), Math.atan2(y, 1 + x)], sing: [[-1, 0]], xr: [-1.6, 2.4], yr: [-3, 2.2], W: 3 },
    { R: 1, coef: (k) => (k % 2 ? 0 : (k / 2) % 2 ? -1 : 1), f: (x) => 1 / (1 + x * x), fz: (x, y) => { const a = 1 + x * x - y * y, b = 2 * x * y, d = a * a + b * b; return [a / d, -b / d]; }, sing: [[0, 1], [0, -1]], xr: [-3, 3], yr: [-0.9, 1.7], W: 3 },
  ];
  const coefs = (fi, n) => Array.from({ length: n + 1 }, (_, k) => FNS[fi].coef(k));
  function taylor(c, x) { let s = 0; for (let k = c.length - 1; k >= 0; k--) s = s * x + c[k]; return s; }
  function taylorZ(c, x, y) { let re = 0, im = 0; for (let k = c.length - 1; k >= 0; k--) { const r2 = re * x - im * y + c[k]; im = re * y + im * x; re = r2; } return [re, im]; }
  function errZ(fi, c, x, y) { const [a, b] = FNS[fi].fz(x, y), [p, q] = taylorZ(c, x, y); return Math.hypot(a - p, b - q); }
  // a rigorous bound for |f(x) - T_n(x)| on the real line (the exact value for 1/(1 + x^2))
  function remBound(fi, n, x) {
    const ax = Math.abs(x);
    if (fi === 0) return Math.exp(Math.max(x, 0)) * ax ** (n + 1) / FACT[n + 1];
    // sin has only odd powers: for odd n, T_n = T_{n+1}, so the Lagrange remainder of order n + 1 applies
    if (fi === 1) { const m = n % 2 ? n + 2 : n + 1; return ax ** m / FACT[m]; }
    if (fi === 2) { if (x <= -1) return Infinity; return x >= 0 ? ax ** (n + 1) / (n + 1) : ax ** (n + 1) / ((n + 1) * (1 + x)); }
    const m = Math.floor(n / 2); return ax ** (2 * m + 2) / (1 + x * x);
  }
  // radius of the series of 1/(1 + x^2) about a: the distance from a to the poles +-i
  const radiusAbout = (a) => Math.hypot(a, 1);


  /* ---- 4. pointwise versus uniform convergence on [0, 1] ----
   * sup_{[0,1]} |f_n - f| in closed form: x^n has sup 1 (approached as x -> 1-, since the limit jumps to 1 at x = 1);
   * x/(1 + n x^2) peaks at x = 1/sqrt n with value 1/(2 sqrt n); n x (1 - x^2)^n peaks at x = 1/sqrt(2n + 1) with value
   * n/sqrt(2n + 1) (2n/(2n + 1))^n ~ sqrt(n/(2e)); x^n (1 - x^n) peaks at x = 2^(-1/n) with value 1/4.
   * Integrals over [0, 1]: 1/(n + 1), ln(1 + n)/(2n), n/(2n + 2), 1/(n + 1) - 1/(2n + 1). */
  const UF = [
    { f: (x, n) => x ** n, lim: (x) => (x < 1 ? 0 : 1), sup: () => 1, arg: () => 1, int: (n) => 1 / (n + 1), intLim: 0 },
    { f: (x, n) => x / (1 + n * x * x), lim: () => 0, sup: (n) => 1 / (2 * Math.sqrt(n)), arg: (n) => 1 / Math.sqrt(n), int: (n) => Math.log1p(n) / (2 * n), intLim: 0 },
    { f: (x, n) => n * x * (1 - x * x) ** n, lim: () => 0, sup: (n) => (n / Math.sqrt(2 * n + 1)) * ((2 * n) / (2 * n + 1)) ** n, arg: (n) => 1 / Math.sqrt(2 * n + 1), int: (n) => n / (2 * n + 2), intLim: 0 },
    { f: (x, n) => x ** n * (1 - x ** n), lim: () => 0, sup: () => 0.25, arg: (n) => 2 ** (-1 / n), int: (n) => 1 / (n + 1) - 1 / (2 * n + 1), intLim: 0 },
  ];
  // the smallest N with sup|f_k - f| < eps for every k >= N (Infinity when there is none)
  function uniformN(fi, eps) {
    if (fi === 1) return Math.floor(1 / (4 * eps * eps) + 1e-12) + 1;
    if (fi === 3) return eps > 0.25 ? 1 : Infinity;
    return Infinity; // x^n: sup 1 for every n; the moving bump: sup grows without bound
  }

  const M = { SEQS, findN, curveN, classFirstGood, E, LN2, GAMMA, zeta, eta, powGeo, intP, pTerm, ratioTerm, altTerm, partialSums, rearrange, rearrangeRatio, blockSum,
    FNS, FACT, coefs, taylor, taylorZ, errZ, remBound, radiusAbout, UF, uniformN };
  (window.LabModels = window.LabModels || {})['sequences-series'] = M;
  if (!L.fig) return; // model-only load (checks)

  const SEQ_TEX = [tx`a_n=1+\frac{(-1)^n}{n}`, tx`a_n=\left(1+\frac1n\right)^{n}`, tx`a_n=\frac{\sin n}{\sqrt n}`, tx`a_n=\frac{1}{\ln(n+1)}`, tx`a_n=(-1)^n+\frac1n`];
  const LIM_TEX = ['1', 'e', '0', '0', null];
  const LG0 = Math.log10(0.005), LG1 = Math.log10(2), NTOP = 6.6;

  /* ================= 1. the epsilon-N definition ================= */
  D['seqser-limits'] = {
    render(ctx, v) {
      const st = ctx.state; ctx.host.replaceChildren();
      const s = SEQS[v.seq], Lc = s.ref + v.off, eps = v.eps, R = findN(s, Lc, eps), fin = !R.none && Number.isFinite(R.N);
      const nMax = fin ? clamp(Math.ceil(R.N * 1.3) + 4, 24, 220) : 120, off = fin && R.N > nMax;
      const isLim = s.lim !== null && Math.abs(s.lim - Lc) < 1e-9;
      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`The terms of \(${SEQ_TEX[v.seq]}\) as dots, and the band \(|a_n-L|<\varepsilon\) around a candidate limit \(L\). Drag the teal handle on the left to move \(L\) and the gold handle on the right to widen or narrow the band. The figure finds the smallest \(N\) after which every term stays inside: orange dots are outside the band, blue dots inside.`, tx`\(${SEQ_TEX[v.seq]}\) の項を点で示し、候補の極限 \(L\) のまわりに帯 \(|a_n-L|<\varepsilon\) を描きます。左の青緑のハンドルで \(L\) を動かし、右の金色のハンドルで帯の幅を変えてください。図は、それ以降のすべての項が帯の中にとどまる最小の \(N\) を見つけます。オレンジの点は帯の外、青い点は帯の中です。`));
      const row = L.h('div', 'lab-row', ctx.host), cA = L.h('div', 'lab-col', row), cB = L.h('div', 'lab-col', row);
      const y0 = Math.min(s.y[0], Lc - eps - 0.1), y1 = Math.max(s.y[1], Lc + eps + 0.1);
      L.setText(L.h('p', 'lab-cap', cA), T(tx`Terms \(a_1,\dots,a_{${nMax}}\) and the band of half-width \(\varepsilon=${fmt(eps, 3)}\) around \(L=${fmt(Lc, 3)}\).`, tx`項 \(a_1,\dots,a_{${nMax}}\) と、\(L=${fmt(Lc, 3)}\) のまわりの半幅 \(\varepsilon=${fmt(eps, 3)}\) の帯です。`));
      const f = L.fig(cA, { x: [0, nMax + 1], y: [y0, y1], aspect: 0.7, maxH: 420, xlabel: tx`\(n\)`, ylabel: tx`\(a_n\)` });
      f.rect(0, Lc - eps, nMax + 1, 2 * eps, { c: 'c3', fill: 'c3', fo: 0.17, nostroke: true, layer: 'under' });
      if (fin && !off) f.rect(R.N - 0.5, y0, nMax + 1.5 - R.N, y1 - y0, { c: 'hl', fill: 'hl', fo: 0.08, nostroke: true, layer: 'under' });
      f.hline(Lc + eps, { c: 'c3', w: 1.3, dash: '5 4' }); f.hline(Lc - eps, { c: 'c3', w: 1.3, dash: '5 4' }); f.hline(Lc, { c: 'c3', w: 1.8 });
      if (s.lim !== null && !isLim) f.hline(s.lim, { c: 'muted', w: 1.2, dash: '2 3' });
      if (s.lim === null) { f.hline(1, { c: 'muted', w: 1.1, dash: '2 3' }); f.hline(-1, { c: 'muted', w: 1.1, dash: '2 3' }); }
      const r = nMax > 140 ? 2.1 : nMax > 70 ? 2.7 : 3.6;
      for (let n = 1; n <= nMax; n++) { const a = s.val(n), inside = a > Lc - eps && a < Lc + eps; f.dot(n, a, { c: inside ? 'c1' : 'c2', r }); }
      if (fin && !off) {
        f.vline(R.N - 0.5, { c: 'hl', w: 2.2 });
        const right = R.N < nMax * 0.62;
        f.text(R.N - 0.5, y1, tx`\(N=${R.N}\)`, { anchor: right ? 'start' : 'end', dx: right ? 7 : -7, dy: 17, c: 'ink' });
      } else if (off) {
        f.arrow([nMax * 0.7, y1 - (y1 - y0) * 0.07], [nMax + 0.6, y1 - (y1 - y0) * 0.07], { c: 'hl', w: 2 });
        f.text(nMax * 0.7, y1 - (y1 - y0) * 0.07, tx`\(N${R.approx ? '\approx' : '='}${intTeX(R.N)}\)`, { anchor: 'end', dx: -6, dy: 5, c: 'ink' });
      }
      f.text(nMax + 1, Lc + eps, tx`\(L+\varepsilon\)`, { anchor: 'end', dx: -24, dy: -6, small: true, c: 'c3' });
      f.text(nMax + 1, Lc - eps, tx`\(L-\varepsilon\)`, { anchor: 'end', dx: -24, dy: 15, small: true, c: 'c3' });
      f.text(0, Lc, tx`\(L\)`, { anchor: 'start', dx: 18, dy: -11, small: true, c: 'c3' });
      f.handle(0.35, Lc, { c: 'c3', axis: 'y', bounds: [0, nMax, s.ref - 1, s.ref + 1], label: T('Candidate limit L', '候補の極限 L'), onDrag: (_, y) => ctx.set('off', Math.round((y - s.ref) * 100) / 100) });
      f.handle(nMax + 0.65, Lc + eps, { c: 'hl', axis: 'y', bounds: [0, nMax + 1, Lc + 0.005, Lc + 0.5], label: T('Half-width epsilon of the band', '帯の半幅 ε'), onDrag: (_, y) => ctx.set('eps', Math.round((y - Lc) * 200) / 200) });

      // N as a function of epsilon (log-log), cached per sequence and L
      const key = `${v.seq}|${v.off}`;
      if (st.ckey !== key) { st.ckey = key; st.curve = curveN(s, Lc); }
      L.setText(L.h('p', 'lab-cap', cB), T(tx`The smallest \(N\) for every \(\varepsilon\), with the same \(L\), on logarithmic scales. The gold dot is the band on the left. Where the curve stops, no \(N\) works.`, tx`同じ \(L\) で、各 \(\varepsilon\) に対する最小の \(N\) を対数目盛りで示します。金色の点が左の帯です。曲線が途切れるところでは、どんな \(N\) も成り立ちません。`));
      const g = L.fig(cB, { x: [LG0, LG1], y: [0, NTOP], aspect: 0.86, maxH: 420, xlabel: tx`\(\varepsilon\)`, ylabel: tx`\(N(\varepsilon)\)`,
        ticksX: [[-2, '0.01'], [Math.log10(0.03), '0.03'], [-1, '0.1'], [Math.log10(0.3), '0.3'], [0, '1']], ticksY: [[0, '1'], [1, '10'], [2, '10²'], [3, '10³'], [4, '10⁴'], [5, '10⁵'], [6, '10⁶']] });
      const C = st.curve, noneUpTo = C.reduce((m, p) => (p.none ? p.lg : m), -Infinity);
      if (noneUpTo > LG0) {
        const xe = Math.min(noneUpTo + (LG1 - LG0) / 144, LG1);
        g.rect(LG0, 0, xe - LG0, NTOP, { c: 'c2', fill: 'c2', fo: 0.1, nostroke: true, layer: 'under' });
        g.text((LG0 + xe) / 2, NTOP / 2, T(tx`no \(N\)`, tx`\(N\) なし`), { c: 'c2', small: true });
      }
      let seg = [];
      const flush = () => { if (seg.length > 1) g.line(seg, { c: 'c1', w: 2.2 }); seg = []; };
      for (const p of C) {
        if (p.none || p.capped || !Number.isFinite(p.N)) { flush(); continue; }
        seg.push([p.lg, Math.min(Math.log10(p.N), NTOP + 0.4)]);
      }
      flush();
      if (C.some((p) => p.capped)) g.text(LG0, NTOP, T('beyond the scan', '計算範囲外'), { anchor: 'start', dx: 6, dy: 16, small: true, c: 'muted' });
      const lgE = Math.log10(eps);
      g.vline(lgE, { c: 'hl', w: 1.2, dash: '4 4' });
      if (fin) { const yN = Math.log10(R.N); if (yN <= NTOP) g.dot(lgE, yN, { c: 'hl', r: 6 }); else g.arrow([lgE, NTOP - 0.7], [lgE, NTOP], { c: 'hl', w: 2 }); }
      g.handle(lgE, 0, { c: 'hl', axis: 'x', bounds: [Math.log10(0.005), Math.log10(0.5), 0, 0], label: T('epsilon', 'ε'), onDrag: (x) => ctx.set('eps', Math.round(10 ** x * 200) / 200) });

      L.legend(ctx.host, [{ c: 'c1', kind: 'dot', label: T(tx`term inside the band`, tx`帯の中の項`) }, { c: 'c2', kind: 'dot', label: T(tx`term outside the band`, tx`帯の外の項`) }, { c: 'c3', kind: 'fill', label: T(tx`band \(L-\varepsilon<a_n<L+\varepsilon\)`, tx`帯 \(L-\varepsilon<a_n<L+\varepsilon\)`) }, { c: 'hl', label: T(tx`\(N\): every later term is inside`, tx`\(N\)：それ以降の項はすべて帯の中`) }]);

      const items = [
        { k: T('sequence', '数列'), v: tx`\(${SEQ_TEX[v.seq]}\)` },
        { k: tx`\(L\)`, v: tx`\(${fmt(Lc, 3)}\)`, tone: 'key' },
        { k: tx`\(\varepsilon\)`, v: tx`\(${fmt(eps, 3)}\)` },
        { k: tx`\(N\)`, v: fin ? tx`\(${R.approx ? '\approx ' : ''}${intTeX(R.N)}\)` : T('none', 'なし'), tone: fin ? 'good' : 'warn' },
      ];
      if (fin && R.N > 1 && R.N < 1e7) { const a = s.val(R.N - 1); items.push({ k: T('last term outside', '最後に帯の外にある項'), v: tx`\(a_{${R.N - 1}}=${sci(a, 4)}\)` }); }
      items.push({ k: T('limit', '極限'), v: s.lim === null ? T('none', 'なし') : tx`\(${LIM_TEX[v.seq]}${v.seq === 1 ? '=2.71828\\ldots' : ''}\)` });
      const d = s.lim === null ? 0 : Math.abs(s.lim - Lc);
      let note;
      if (s.lim === null && !fin) note = T(tx`The even terms approach \(1\) and the odd terms approach \(-1\). A band of half-width \(\varepsilon\) around \(L\) must eventually hold both, which needs \(\varepsilon\ge1+|L|\); for any smaller \(\varepsilon\) infinitely many terms stay outside. The sequence is bounded but has no limit.`, tx`偶数番目の項は \(1\) に、奇数番目の項は \(-1\) に近づきます。\(L\) のまわりの半幅 \(\varepsilon\) の帯がいずれ両方を含むには \(\varepsilon\ge1+|L|\) が必要で、それより小さい \(\varepsilon\) では無限に多くの項が外に残ります。この数列は有界ですが、極限をもちません。`);
      else if (s.lim === null) note = T(tx`This wide band does hold every term from \(N\) on, but that proves nothing: the definition asks for every \(\varepsilon>0\), and below \(\varepsilon=1+|L|=${fmt(1 + Math.abs(Lc), 2)}\) no \(N\) exists.`, tx`この広い帯は \(N\) 以降のすべての項を含みますが、それでは何も示せません。定義はすべての \(\varepsilon>0\) を求めていて、\(\varepsilon=1+|L|=${fmt(1 + Math.abs(Lc), 2)}\) より小さいと \(N\) は存在しません。`);
      else if (!fin && R.why === 'far') note = T(tx`\(L\) is \(${fmt(d, 3)}\) from the true limit, more than \(\varepsilon\): the terms crowd around the limit, outside this band, so no \(N\) exists. Failing for one \(\varepsilon\) is enough to show that \(L\) is not the limit.`, tx`\(L\) は本当の極限から \(${fmt(d, 3)}\) 離れていて、\(\varepsilon\) より遠いので、項は帯の外の極限のまわりに集まり、\(N\) は存在しません。一つの \(\varepsilon\) で失敗すれば、\(L\) が極限でないことが示せます。`);
      else if (!fin && R.why === 'edge') note = T(tx`The limit sits exactly on the edge of the band, and the terms approach it from ${s.classes.some((c) => c.side === 0) ? 'both sides' : 'outside the band'}, so infinitely many of them fail the strict inequality. Move \(L\) or \(\varepsilon\) by the smallest step and an \(N\) appears.`, tx`極限がちょうど帯の縁にあり、項は${s.classes.some((c) => c.side === 0) ? '両側' : '帯の外側'}から近づくので、無限に多くの項が狭義の不等式を満たしません。\(L\) か \(\varepsilon\) を少しだけ動かすと \(N\) が現れます。`);
      else if (fin && !isLim) note = T(tx`This \(\varepsilon\) has an \(N\), but \(L\) is not the limit: it is \(${fmt(d, 3)}\) from it, so every \(\varepsilon<${fmt(d, 3)}\) has no \(N\). A limit has to win the game for every \(\varepsilon>0\), and only one number can.`, tx`この \(\varepsilon\) には \(N\) がありますが、\(L\) は極限ではありません。極限から \(${fmt(d, 3)}\) 離れているので、\(\varepsilon<${fmt(d, 3)}\) ではどれも \(N\) がありません。極限は、すべての \(\varepsilon>0\) でこのゲームに勝たなければならず、それができる数は一つだけです。`);
      else note = [
        T(tx`Here \(|a_n-1|=1/n\), so the answer is exact: \(N=\lfloor1/\varepsilon\rfloor+1\). Halving \(\varepsilon\) doubles \(N\), the slope \(-1\) on the right.`, tx`ここでは \(|a_n-1|=1/n\) なので答えは正確に \(N=\lfloor1/\varepsilon\rfloor+1\) です。\(\varepsilon\) を半分にすると \(N\) は 2 倍になり、右の図の傾き \(-1\) になります。`),
        T(tx`The terms increase towards \(e\) and \(e-a_n\approx e/(2n)\), so \(N\approx e/(2\varepsilon)\): convergence like \(1/n\).`, tx`項は \(e\) に向かって増加し、\(e-a_n\approx e/(2n)\) なので \(N\approx e/(2\varepsilon)\) です。\(1/n\) のような収束です。`),
        T(tx`\(N\) is fixed by the last term that wanders out, not the first that comes in. The bound \(|a_n|\le1/\sqrt n\) guarantees \(N\le1/\varepsilon^2+1\), and the curve on the right hugs that slope \(-2\) while it jumps up and down.`, tx`\(N\) を決めるのは、最初に帯に入る項ではなく、最後に帯からはみ出す項です。評価 \(|a_n|\le1/\sqrt n\) から \(N\le1/\varepsilon^2+1\) が保証され、右の曲線は上下に跳ねながら傾き \(-2\) に沿います。`),
        T(tx`This sequence does tend to \(0\), but \(N\) is about \(e^{1/\varepsilon}\): \(\varepsilon=0.1\) needs \(N=22026\) and \(\varepsilon=0.05\) needs about \(4.9\times10^{8}\). Convergence says nothing about speed.`, tx`この数列はたしかに \(0\) に近づきますが、\(N\) はおよそ \(e^{1/\varepsilon}\) です。\(\varepsilon=0.1\) では \(N=22026\)、\(\varepsilon=0.05\) では約 \(4.9\times10^{8}\) が必要です。収束は速さについて何も語りません。`),
      ][v.seq];
      ctx.readout(items, note);
    },
  };

  /* ================= 2. convergence tests and Riemann's rearrangement ================= */
  const empty = (G) => { while (G.firstChild) G.removeChild(G.firstChild); };
  const DUR = 4.5;
  // partial sums: a polyline, dots while they stay distinct (n <= 100), and the newest one in gold
  function sumFrame(g, G, K, n, rr, y) {
    empty(G);
    if (K > 1) { const pts = []; for (let k = 1; k <= K; k++) pts.push([k, y(k)]); G.appendChild(g.line(pts, { c: 'c1', w: n > 100 ? 1.8 : 1.2, op: n > 100 ? 1 : 0.6 })); }
    if (n <= 100) for (let k = 1; k < K; k++) G.appendChild(g.dot(k, y(k), { c: 'c1', r: rr }));
    G.appendChild(g.dot(K, y(K), { c: 'hl', r: rr + 2 }));
  }
  D['seqser-tests'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop(); ctx.host.replaceChildren();
      const mode = v.series, p = v.p, r = v.r, Tg = v.T, n = v.n, P = fmt(p, 2);
      const capTop = L.h('p', 'lab-cap', ctx.host);
      const row = L.h('div', 'lab-row', ctx.host), cA = L.h('div', 'lab-col', row), cB = L.h('div', 'lab-col', row);
      const capA = L.h('p', 'lab-cap', cA), hostA = L.h('div', '', cA), capB = L.h('p', 'lab-cap', cB), hostB = L.h('div', '', cB);
      const animHost = L.h('div', '', ctx.host);
      const FIG = { aspect: 0.78, maxH: 380 };
      let frame = () => {}, items = [], note = '', legend = [];

      if (mode === 0) {
        /* p-series and the integral test */
        const a = pTerm(p), S = partialSums(a, n), X1 = 8.6, K0 = Math.min(n, 8);
        L.setText(capTop, T(tx`The \(p\)-series \(\sum_{n\ge1}1/n^{p}\) with \(p=${P}\). Its terms are the values of the decreasing function \(x^{-p}\) at the integers, so the partial sums are trapped between two integrals: the series converges exactly when \(\int_1^\infty x^{-p}\,dx\) is finite, that is when \(p>1\).`, tx`\(p=${P}\) の \(p\) 級数 \(\sum_{n\ge1}1/n^{p}\) です。項は減少関数 \(x^{-p}\) の整数での値なので、部分和は二つの積分にはさまれます。級数が収束するのは \(\int_1^\infty x^{-p}\,dx\) が有限のとき、つまり \(p>1\) のときに限ります。`));
        L.setText(capA, T(tx`Rectangles of height \(a_k=k^{-p}\) on \([k,k+1]\) (blue) lie above the curve; moved one step left (violet, dashed) they lie below it. Their total area is \(S_n\).`, tx`\([k,k+1]\) 上の高さ \(a_k=k^{-p}\) の長方形（青）は曲線の上にあり、一つ左にずらすと（紫の破線）曲線の下に入ります。面積の合計が \(S_n\) です。`));
        const f = L.fig(hostA, Object.assign({ x: [0, X1], y: [0, 1.15], xlabel: tx`\(x\)`, ylabel: tx`\(x^{-p}\)` }, FIG));
        f.area(L.sample(1, X1, 160, (x) => [x, x ** -p]), { c: 'c3', base: 0, fo: 0.22 });
        for (let k = 1; k <= K0; k++) {
          f.rect(k, 0, 1, a(k), { c: 'c1', fill: 'c1', fo: 0.12, w: 1.6 });
          if (k >= 2) f.rect(k - 1, 0, 1, a(k), { c: 'c4', w: 1.5, dash: '4 3' });
        }
        f.line(L.sample(0.7, X1, 200, (x) => [x, x ** -p]), { c: 'ink', w: 2.2 });
        f.text(2.15, 2.15 ** -p, tx`\(y=x^{-${P}}\)`, { anchor: 'start', dx: 10, dy: -8, c: 'ink' });
        const lo = (k) => intP(1, k + 1, p), hi = (k) => 1 + intP(1, k, p), z = zeta(p);
        const yTop = Math.max(hi(n), p > 1 ? z : 0) * 1.08;
        L.setText(capB, T(tx`Partial sums \(S_k\) (dots) inside the band \(\int_1^{k+1}x^{-p}dx\le S_k\le1+\int_1^{k}x^{-p}dx\).${p > 1 ? tx` The dashed line is \(\zeta(${P})\).` : ''}`, tx`部分和 \(S_k\)（点）は帯 \(\int_1^{k+1}x^{-p}dx\le S_k\le1+\int_1^{k}x^{-p}dx\) の中にあります。${p > 1 ? tx`破線は \(\zeta(${P})\) です。` : ''}`));
        const g = L.fig(hostB, Object.assign({ x: [0, n + 1], y: [0, yTop], xlabel: tx`\(k\)`, ylabel: tx`\(S_k\)` }, FIG));
        const up = [], dn = []; for (let k = 1; k <= n; k++) { up.push([k, hi(k)]); dn.push([k, lo(k)]); }
        g.poly([...dn, ...up.reverse()], { c: 'c3', fill: 'c3', fo: 0.2, w: 0.8 });
        if (p > 1) g.hline(z, { c: 'c2', w: 1.8, dash: '6 4' });
        const G = g.group('main'), rr = n > 150 ? 1.8 : n > 60 ? 2.4 : 3.2;
        frame = (K) => sumFrame(g, G, K, n, rr, (k) => S[k]);
        legend = [{ c: 'c1', kind: 'fill', label: T(tx`rectangles of area \(a_k\), and \(S_k\)`, tx`面積 \(a_k\) の長方形と \(S_k\)`) }, { c: 'c4', dash: true, label: T('the same rectangles, one step left', '一つ左にずらした長方形') }, { c: 'c3', kind: 'fill', label: T('integral-test band', '積分判定法の帯') }].concat(p > 1 ? [{ c: 'c2', dash: true, label: T(tx`sum \(\zeta(p)\)`, tx`和 \(\zeta(p)\)`) }] : []);
        items = [{ k: tx`\(S_{${n}}\)`, v: tx`\(${fmt(S[n], 5)}\)`, tone: 'key' }, { k: T('integral bounds', '積分による評価'), v: tx`\([${fmt(lo(n), 4)},\ ${fmt(hi(n), 4)}]\)` }];
        if (p > 1) {
          items.push({ k: tx`\(\zeta(${P})\)`, v: tx`\(${fmt(z, 6)}\)`, tone: 'good' }, { k: tx`\(\zeta-S_{${n}}\)`, v: tx`\(${sci(z - S[n])}\)` }, { k: T('tail bounds', '残りの評価'), v: tx`\([${sci((n + 1) ** (1 - p) / (p - 1))},\ ${sci(n ** (1 - p) / (p - 1))}]\)` });
          note = T(tx`The tail \(\zeta(p)-S_n\) lies between \(\int_{n+1}^\infty x^{-p}dx\) and \(\int_n^\infty x^{-p}dx\), that is between \(\frac{(n+1)^{1-p}}{p-1}\) and \(\frac{n^{1-p}}{p-1}\).${Math.abs(p - 2) < 1e-9 ? tx` For \(p=2\) the sum is Euler's \(\pi^2/6=1.644934\ldots\).` : ''}`, tx`残り \(\zeta(p)-S_n\) は \(\int_{n+1}^\infty x^{-p}dx\) と \(\int_n^\infty x^{-p}dx\) の間、つまり \(\frac{(n+1)^{1-p}}{p-1}\) と \(\frac{n^{1-p}}{p-1}\) の間にあります。${Math.abs(p - 2) < 1e-9 ? tx`\(p=2\) の和はオイラーの \(\pi^2/6=1.644934\ldots\) です。` : ''}`);
        } else if (Math.abs(p - 1) < 1e-9) {
          items.push({ k: tx`\(S_{${n}}-\ln ${n}\)`, v: tx`\(${fmt(S[n] - Math.log(n), 5)}\)` }, { k: T('limit', '極限'), v: T('diverges', '発散') , tone: 'warn' });
          note = T(tx`The harmonic series diverges, but only like \(\ln n\): \(S_n-\ln n\) decreases to Euler's constant \(\gamma=0.5772\ldots\), so a million terms add up to only about \(14.39\). The terms do tend to \(0\); that alone never proves convergence.`, tx`調和級数は発散しますが、その速さは \(\ln n\) 程度です。\(S_n-\ln n\) はオイラーの定数 \(\gamma=0.5772\ldots\) へ減少していくので、100 万項足しても約 \(14.39\) にしかなりません。項は \(0\) に近づきますが、それだけでは収束は決して示せません。`);
        } else {
          items.push({ k: T('limit', '極限'), v: T('diverges', '発散'), tone: 'warn' });
          note = T(tx`With \(p\le1\) the area \(\int_1^{n+1}x^{-p}dx\) grows without bound, and \(S_n\) lies above it, so the series diverges${p > 0 ? tx`, roughly like \(\frac{n^{1-p}}{1-p}\)` : ''}.`, tx`\(p\le1\) では面積 \(\int_1^{n+1}x^{-p}dx\) が限りなく大きくなり、\(S_n\) はそれより上にあるので、級数は発散します${p > 0 ? tx`。増え方はおよそ \(\frac{n^{1-p}}{1-p}\) です` : ''}。`);
        }
      } else if (mode === 1) {
        /* the ratio test, as a comparison with a geometric series */
        const a = ratioTerm(p, r), S = partialSums(a, n + 2), K1 = Math.min(n, 40), rho = (k) => r * (1 + 1 / k) ** p;
        const conv = r < 1, q = (1 + r) / 2;
        let Nq = 0; if (conv) for (let k = 1; k < 1e6; k++) if (rho(k) <= q) { Nq = k; break; }
        L.setText(capTop, T(tx`The series \(\sum_{n\ge1}n^{p}r^{n}\) with \(p=${P}\), \(r=${fmt(r, 2)}\). The ratio of consecutive terms \(a_{k+1}/a_k=r(1+1/k)^{p}\) tends to \(\rho=r\). If \(\rho<1\), then from some \(N\) on every ratio is below a fixed \(q<1\), and the tail is smaller than a geometric series: that is the whole ratio test.`, tx`\(p=${P}\)、\(r=${fmt(r, 2)}\) の級数 \(\sum_{n\ge1}n^{p}r^{n}\) です。隣り合う項の比 \(a_{k+1}/a_k=r(1+1/k)^{p}\) は \(\rho=r\) に近づきます。\(\rho<1\) なら、ある \(N\) から先のすべての比が一定の \(q<1\) より小さくなり、残りは等比級数より小さくなります。これが比判定法のすべてです。`));
        L.setText(capA, T(conv ? tx`Ratios \(a_{k+1}/a_k\). From \(k=N=${Nq}\) on (gold) they stay below \(q=\frac{1+\rho}{2}=${fmt(q, 3)}\) (violet).` : tx`Ratios \(a_{k+1}/a_k\). They tend to \(\rho=${fmt(r, 2)}\ge1\): the terms never shrink to \(0\).`, conv ? tx`比 \(a_{k+1}/a_k\) です。\(k=N=${Nq}\)（金色）から先は \(q=\frac{1+\rho}{2}=${fmt(q, 3)}\)（紫）より下にとどまります。` : tx`比 \(a_{k+1}/a_k\) です。\(\rho=${fmt(r, 2)}\ge1\) に近づくので、項は \(0\) に縮みません。`));
        const yTop = clamp(Math.max(rho(1), 1.15) * 1.08, 1.3, 3.2);
        const f = L.fig(hostA, Object.assign({ x: [0, K1 + 1], y: [0, yTop], xlabel: tx`\(k\)`, ylabel: tx`\(a_{k+1}/a_k\)` }, FIG));
        f.rect(0, 0, K1 + 1, 1, { c: 'c3', fill: 'c3', fo: 0.09, nostroke: true, layer: 'under' });
        f.hline(1, { c: 'muted', w: 1.5 }); f.text(K1 + 1, 1, T('terms shrink below this line', 'この線より下で項は縮みます'), { anchor: 'end', dx: -6, dy: 15, small: true, c: 'muted' });
        f.hline(r, { c: 'c2', w: 1.8, dash: '6 4' }); f.text(0, r, tx`\(\rho=${fmt(r, 2)}\)`, { anchor: 'start', dx: 6, dy: r > 0.85 && r < 1.15 ? 16 : -6, small: true, c: 'c2' });
        if (conv) { f.hline(q, { c: 'c4', w: 1.4, dash: '3 3' }); if (Nq <= K1) f.vline(Nq, { c: 'hl', w: 2 }); }
        for (let k = 1; k <= K1; k++) f.dot(k, rho(k), { c: conv && k >= Nq ? 'c1' : 'c2', r: 3.2, layer: 'main' });
        const Ub = (k) => { const rk = rho(k + 1); return rk < 1 ? S[k] + a(k + 1) / (1 - rk) : Infinity; };
        const lim = conv ? powGeo(p, r) : Infinity;
        const yT = conv ? Math.max(lim, S[n]) * 1.1 : Math.log10(S[n]) * 1.06 + 0.2, yB = conv ? 0 : Math.min(0, Math.log10(S[1]) - 0.1);
        L.setText(capB, T(conv ? tx`Partial sums \(S_k\) and the geometric bound \(S_k\le S\le S_k+\frac{a_{k+1}}{1-a_{k+2}/a_{k+1}}\) (teal band), which squeezes the sum \(S=${fmt(lim, 5)}\) (dashed).` : tx`Partial sums on a logarithmic scale, \(\log_{10}S_k\): with \(\rho\ge1\) they grow without bound.`, conv ? tx`部分和 \(S_k\) と、等比級数による評価 \(S_k\le S\le S_k+\frac{a_{k+1}}{1-a_{k+2}/a_{k+1}}\)（青緑の帯）です。帯が和 \(S=${fmt(lim, 5)}\)（破線）をはさみ込みます。` : tx`部分和を対数目盛り \(\log_{10}S_k\) で示します。\(\rho\ge1\) では限りなく大きくなります。`));
        const g = L.fig(hostB, Object.assign({ x: [0, n + 1], y: [yB, yT], xlabel: tx`\(k\)`, ylabel: conv ? tx`\(S_k\)` : tx`\(\log_{10}S_k\)` }, FIG));
        if (conv) {
          const up = [], dn = []; for (let k = 1; k <= n; k++) { const u = Ub(k); if (Number.isFinite(u)) { up.push([k, Math.min(u, yT * 3)]); dn.push([k, S[k]]); } }
          if (up.length > 1) g.poly([...dn, ...up.reverse()], { c: 'c3', fill: 'c3', fo: 0.22, w: 0.8 });
          g.hline(lim, { c: 'c2', w: 1.8, dash: '6 4' });
        }
        const G = g.group('main'), rr = n > 150 ? 1.8 : n > 60 ? 2.4 : 3.2;
        frame = (K) => sumFrame(g, G, K, n, rr, (k) => (conv ? S[k] : Math.log10(S[k])));
        legend = [{ c: 'c1', kind: 'dot', label: T(tx`ratio below \(q\), and \(S_k\)`, tx`\(q\) より小さい比と \(S_k\)`) }, { c: 'c2', kind: 'dot', label: T(tx`ratio not yet below \(q\)`, tx`まだ \(q\) より小さくない比`) }, { c: 'c3', kind: 'fill', label: T('geometric tail bound', '等比級数による残りの評価') }, { c: 'hl', label: tx`\(N\)` }];
        items = [{ k: tx`\(\rho=\lim a_{k+1}/a_k\)`, v: tx`\(${fmt(r, 2)}\)`, tone: conv ? 'good' : 'warn' }, { k: tx`\(S_{${n}}\)`, v: tx`\(${sci(S[n], 6)}\)`, tone: 'key' }];
        if (conv) items.push({ k: T('sum', '和'), v: tx`\(${fmt(lim, 6)}\)` }, { k: tx`\(N\) ${T('with ratios', 'で比が')} \(\le q\)`, v: tx`\(${Nq}\)` });
        note = conv
          ? T(tx`From \(N=${Nq}\) on, \(a_{k+1}\le q\,a_k\) with \(q=${fmt(q, 3)}\), so \(\sum_{k\ge N}a_k\le a_N(1+q+q^2+\cdots)=\frac{a_N}{1-q}\). The factor \(k^{p}\) delays the decay but cannot stop it: any polynomial loses to a geometric rate.${Math.abs(p - 1) < 1e-9 ? tx` Here the sum is \(\frac{r}{(1-r)^2}=${fmt(r / (1 - r) ** 2, 5)}\).` : Math.abs(p) < 1e-9 ? tx` Here it is the geometric series, with sum \(\frac{r}{1-r}=${fmt(r / (1 - r), 5)}\).` : ''}`, tx`\(N=${Nq}\) から先では \(q=${fmt(q, 3)}\) として \(a_{k+1}\le q\,a_k\) なので、\(\sum_{k\ge N}a_k\le a_N(1+q+q^2+\cdots)=\frac{a_N}{1-q}\) です。因子 \(k^{p}\) は減衰を遅らせますが止められません。どんな多項式も等比的な速さには負けます。${Math.abs(p - 1) < 1e-9 ? tx`ここでの和は \(\frac{r}{(1-r)^2}=${fmt(r / (1 - r) ** 2, 5)}\) です。` : Math.abs(p) < 1e-9 ? tx`ここでは等比級数で、和は \(\frac{r}{1-r}=${fmt(r / (1 - r), 5)}\) です。` : ''}`)
          : Math.abs(r - 1) < 1e-9
            ? T(tx`At \(\rho=1\) the ratio test is silent: every \(p\)-series has \(\rho=1\), yet it converges for \(p>1\) and diverges for \(p\le1\). Here \(a_k=k^{p}\ge1\) never tends to \(0\), so the series diverges by the term test.`, tx`\(\rho=1\) では比判定法は何も教えてくれません。どの \(p\) 級数も \(\rho=1\) ですが、\(p>1\) なら収束し、\(p\le1\) なら発散します。ここでは \(a_k=k^{p}\ge1\) が \(0\) に近づかないので、項の判定により級数は発散します。`)
            : T(tx`With \(\rho>1\) the terms eventually grow, so they cannot tend to \(0\) and the series diverges.`, tx`\(\rho>1\) では項がいずれ増えていくので \(0\) に近づけず、級数は発散します。`);
      } else if (mode === 2) {
        /* alternating series: Leibniz */
        const a = altTerm(p), S = partialSums(a, n + 1), K2 = Math.min(n, 30), et = p > 0 ? eta(p) : NaN;
        L.setText(capTop, T(tx`The alternating series \(\sum_{n\ge1}(-1)^{n+1}/n^{p}\) with \(p=${P}\). When the sizes of the terms decrease to \(0\), each partial sum overshoots the last, and the sum is trapped between any two consecutive partial sums: \(|S-S_n|\le a_{n+1}\) (Leibniz).`, tx`\(p=${P}\) の交代級数 \(\sum_{n\ge1}(-1)^{n+1}/n^{p}\) です。項の大きさが \(0\) へ減少していくとき、各部分和は前の部分和を行き過ぎ、和はどの隣り合う二つの部分和の間にもはさまれます：\(|S-S_n|\le a_{n+1}\)（ライプニッツ）。`));
        L.setText(capA, T(tx`The terms \((-1)^{k+1}k^{-p}\) inside the envelope \(\pm k^{-p}\).`, tx`包絡線 \(\pm k^{-p}\) の内側にある項 \((-1)^{k+1}k^{-p}\) です。`));
        const yb = 2 ** -p * 1.25;
        const f = L.fig(hostA, Object.assign({ x: [0, K2 + 1], y: [-Math.max(yb, 0.3), 1.15], xlabel: tx`\(k\)`, ylabel: tx`\(a_k\)` }, FIG));
        f.line(L.sample(0.8, K2 + 1, 160, (x) => [x, x ** -p]), { c: 'muted', w: 1.3, dash: '5 4' });
        f.line(L.sample(0.8, K2 + 1, 160, (x) => [x, -(x ** -p)]), { c: 'muted', w: 1.3, dash: '5 4' });
        for (let k = 1; k <= K2; k++) { const t = a(k), c = t > 0 ? 'c1' : 'c4'; f.seg([k, 0], [k, t], { c, w: 2.4 }); f.dot(k, t, { c, r: 3 }); }
        const lo = Math.min(S[2], Number.isFinite(et) ? et : 0), span = 1 - lo;
        L.setText(capB, T(Number.isFinite(et) ? tx`Partial sums zigzag around the sum \(\eta(${P})=${fmt(et, 5)}\) (dashed). The teal band joins consecutive partial sums: the sum is always inside it.` : tx`Partial sums: with \(p=0\) they alternate \(1,0,1,0,\dots\) and never settle.`, Number.isFinite(et) ? tx`部分和は和 \(\eta(${P})=${fmt(et, 5)}\)（破線）のまわりをジグザグに動きます。青緑の帯は隣り合う部分和を結んだもので、和はいつもその中にあります。` : tx`部分和です。\(p=0\) では \(1,0,1,0,\dots\) と交互に変わり、落ち着きません。`));
        const g = L.fig(hostB, Object.assign({ x: [0, n + 1], y: [lo - 0.12 * span, 1 + 0.12 * span], xlabel: tx`\(k\)`, ylabel: tx`\(S_k\)` }, FIG));
        const up = [], dn = []; for (let k = 1; k <= n; k++) { up.push([k, Math.max(S[k], S[k + 1])]); dn.push([k, Math.min(S[k], S[k + 1])]); }
        g.poly([...dn, ...up.reverse()], { c: 'c3', fill: 'c3', fo: 0.2, w: 0.6 });
        if (Number.isFinite(et)) g.hline(et, { c: 'c2', w: 1.8, dash: '6 4' });
        const G = g.group('main'), rr = n > 150 ? 1.6 : n > 60 ? 2.2 : 3;
        frame = (K) => {
          empty(G);
          for (let k = 2; k <= K; k++) G.appendChild(g.seg([k - 1, S[k - 1]], [k, S[k]], { c: k % 2 ? 'c1' : 'c4', w: n > 100 ? 1.3 : 1.6 }));
          if (n <= 100) for (let k = 1; k < K; k++) G.appendChild(g.dot(k, S[k], { c: k % 2 ? 'c1' : 'c4', r: rr }));
          G.appendChild(g.dot(K, S[K], { c: 'hl', r: rr + 2 }));
        };
        legend = [{ c: 'c1', kind: 'dot', label: T(tx`positive term, and \(S_k\)`, tx`正の項と \(S_k\)`) }, { c: 'c4', kind: 'dot', label: T('negative term', '負の項') }, { c: 'c3', kind: 'fill', label: T(tx`between \(S_k\) and \(S_{k+1}\)`, tx`\(S_k\) と \(S_{k+1}\) の間`) }].concat(Number.isFinite(et) ? [{ c: 'c2', dash: true, label: T(tx`sum \(\eta(p)\)`, tx`和 \(\eta(p)\)`) }] : []);
        items = [{ k: tx`\(S_{${n}}\)`, v: tx`\(${fmt(S[n], 6)}\)`, tone: 'key' }];
        if (Number.isFinite(et)) {
          items.push({ k: T('sum', '和'), v: tx`\(${Math.abs(p - 1) < 1e-9 ? '\\ln2=' : ''}${fmt(et, 6)}\)`, tone: 'good' }, { k: tx`\(|S-S_{${n}}|\)`, v: tx`\(${sci(Math.abs(et - S[n]))}\)` }, { k: T('Leibniz bound', 'ライプニッツの評価'), v: tx`\(a_{${n + 1}}=${sci((n + 1) ** -p)}\)` });
          note = p > 1
            ? T(tx`With \(p>1\) the series of absolute values \(\sum1/n^{p}\) converges too: the convergence is absolute, and every rearrangement has the same sum.`, tx`\(p>1\) では絶対値の級数 \(\sum1/n^{p}\) も収束します。絶対収束であり、どの並べ替えでも和は変わりません。`)
            : T(tx`With \(0<p\le1\) the series converges, but \(\sum1/n^{p}\) diverges: the convergence is conditional. It depends on the order of the terms, which the fourth choice exploits.`, tx`\(0<p\le1\) では級数は収束しますが、\(\sum1/n^{p}\) は発散します。これは条件収束で、項の順序に依存します。4 番目の選択肢でそれを利用します。`);
        } else note = T(tx`The terms do not tend to \(0\), so the series diverges: \(\sum a_n\) converging forces \(a_n=S_n-S_{n-1}\to0\).`, tx`項が \(0\) に近づかないので、級数は発散します。\(\sum a_n\) が収束すれば \(a_n=S_n-S_{n-1}\to0\) となるからです。`);
      } else {
        /* Riemann's rearrangement theorem */
        const Rr = rearrange(Tg, n), alpha = rearrangeRatio(Tg), lgA = Math.log10(alpha);
        L.setText(capTop, T(tx`The alternating harmonic series \(1-\tfrac12+\tfrac13-\tfrac14+\cdots=\ln2\) converges only conditionally: its positive terms alone sum to \(+\infty\) and its negative terms to \(-\infty\). So reorder them: take positive terms (in order) while the partial sum is at most the target \(T\), negative ones while it is above. Every term is used exactly once, and the new series converges to \(T\). Drag the gold handle to choose \(T\).`, tx`交代調和級数 \(1-\tfrac12+\tfrac13-\tfrac14+\cdots=\ln2\) は条件収束にすぎません。正の項だけの和は \(+\infty\)、負の項だけの和は \(-\infty\) です。そこで並べ替えます。部分和が目標 \(T\) 以下のあいだは正の項を（順番に）とり、超えたら負の項をとります。どの項もちょうど一度ずつ使われ、新しい級数は \(T\) に収束します。金色のハンドルで \(T\) を選んでください。`));
        L.setText(capA, T(tx`Partial sums of the rearranged series. Blue steps add a positive term, violet steps a negative term. The dashed line is the original sum \(\ln2\).`, tx`並べ替えた級数の部分和です。青い段は正の項を、紫の段は負の項を加えたところです。破線はもとの和 \(\ln2\) です。`));
        const y0 = Math.min(-0.6, Tg - 0.5), y1 = Math.max(1.15, Tg + 0.5);
        const f = L.fig(hostA, Object.assign({ x: [0, n + 1], y: [y0, y1], xlabel: tx`\(k\)`, ylabel: tx`\(S_k\)` }, FIG));
        f.hline(LN2, { c: 'c2', w: 1.6, dash: '6 4' });
        f.hline(Tg, { c: 'hl', w: 2.2, layer: 'under' }); f.text(0, Tg, tx`\(T=${fmt(Tg, 2)}\)`, { anchor: 'start', dx: 6, dy: Tg - LN2 > 0 && Tg - LN2 < 0.22 ? 16 : -7, small: true, c: 'ink' });
        f.handle(n + 0.6, Tg, { c: 'hl', axis: 'y', bounds: [0, n + 1, -1, 2.5], label: T('Target sum T', '目標の和 T'), onDrag: (_, y) => ctx.set('T', Math.round(y * 100) / 100) });
        const G = f.group('main'), rr = n > 150 ? 1.6 : n > 60 ? 2.2 : 3;
        L.setText(capB, T(tx`How many positive terms have been used per negative term, on a logarithmic scale. It tends to \(e^{2(T-\ln2)}=${sci(alpha, 3)}\) (gold).`, tx`負の項一つあたり、正の項をいくつ使ったかを対数目盛りで示します。\(e^{2(T-\ln2)}=${sci(alpha, 3)}\)（金色）に近づきます。`));
        const m0 = Math.floor(lgA - 1.2), m1 = Math.ceil(lgA + 1.2), ticks = [];
        for (let m = m0; m <= m1; m++) if (m >= lgA - 1.2 && m <= lgA + 1.2) ticks.push([m, m >= 0 ? String(10 ** m) : String(Number((10 ** m).toPrecision(1)))]);
        const g = L.fig(hostB, Object.assign({ x: [0, n + 1], y: [lgA - 1.2, lgA + 1.2], xlabel: tx`\(k\)`, ylabel: T('positive : negative', '正の項 : 負の項'), ticksY: ticks }, FIG));
        g.hline(lgA, { c: 'hl', w: 2, dash: '6 4' });
        const H = g.group('main');
        frame = (K) => {
          empty(G); empty(H);
          for (let k = 1; k <= K; k++) G.appendChild(f.seg([k - 1, Rr.S[k - 1]], [k, Rr.S[k]], { c: Rr.sg[k] > 0 ? 'c1' : 'c4', w: n > 100 ? 1.3 : 1.7 }));
          if (n <= 100) for (let k = 1; k < K; k++) G.appendChild(f.dot(k, Rr.S[k], { c: Rr.sg[k] > 0 ? 'c1' : 'c4', r: rr }));
          G.appendChild(f.dot(K, Rr.S[K], { c: 'hl', r: rr + 2 }));
          const rp = []; for (let k = 1; k <= K; k++) if (Rr.neg[k] > 0) rp.push([k, Math.log10(Rr.pos[k] / Rr.neg[k])]);
          if (rp.length > 1) H.appendChild(g.line(rp, { c: 'c1', w: 2 }));
        };
        legend = [{ c: 'c1', label: T('positive term added', '正の項を加えた') }, { c: 'c4', label: T('negative term added', '負の項を加えた') }, { c: 'hl', label: T(tx`target \(T\) and the ratio \(e^{2(T-\ln2)}\)`, tx`目標 \(T\) と比 \(e^{2(T-\ln2)}\)`) }, { c: 'c2', dash: true, label: T(tx`original sum \(\ln2\)`, tx`もとの和 \(\ln2\)`) }];
        const pN = Rr.pos[n], nN = Rr.neg[n];
        items = [{ k: tx`\(T\)`, v: tx`\(${fmt(Tg, 2)}\)`, tone: 'key' }, { k: tx`\(S_{${n}}\)`, v: tx`\(${fmt(Rr.S[n], 5)}\)` }, { k: T('positive, negative terms used', '使った正・負の項の数'), v: tx`\(${pN},\ ${nN}\)` }, { k: T('ratio now', 'いまの比'), v: nN ? tx`\(${fmt(pN / nN, 3)}\)` : tx`\(\infty\)` }, { k: tx`\(e^{2(T-\ln2)}\)`, v: tx`\(${sci(alpha, 4)}\)`, tone: 'good' }];
        note = T(tx`Why the ratio: after \(P\) positive and \(Q\) negative terms the partial sum is \(H_{2P}-\tfrac12H_P-\tfrac12H_Q\approx\ln2+\tfrac12\ln\frac{P}{Q}\), using \(H_m\approx\ln m+\gamma\). It equals \(T\) exactly when \(P/Q\to e^{2(T-\ln2)}\). The terms shrink, so the overshoots past \(T\) shrink too: the series converges to \(T\). An absolutely convergent series cannot be rearranged like this.`, tx`比の理由：正の項 \(P\) 個、負の項 \(Q\) 個のあとの部分和は、\(H_m\approx\ln m+\gamma\) を使うと \(H_{2P}-\tfrac12H_P-\tfrac12H_Q\approx\ln2+\tfrac12\ln\frac{P}{Q}\) です。これが \(T\) に等しくなるのは、ちょうど \(P/Q\to e^{2(T-\ln2)}\) のときです。項が小さくなるので \(T\) を越える行き過ぎも小さくなり、級数は \(T\) に収束します。絶対収束する級数は、このようには並べ替えられません。`);
      }

      L.legend(ctx.host, legend);
      st.anim = L.animator(animHost, (dt, t, lb) => {
        const K = Math.max(1, Math.min(n, Math.ceil((t / DUR) * n)));
        frame(K); lb.textContent = T(`${K} of ${n} terms`, `${n} 項のうち ${K} 項`);
        return K < n;
      }, { autoplay: false, once: true, initialT: 999, duration: DUR, playLabel: T('Play: add the terms one by one', '再生：項を一つずつ足す') });
      ctx.readout(items, note);
    },
  };

  /* ================= 3. power series, Taylor polynomials and the disc of convergence ================= */
  const FN_TEX = [tx`e^{x}`, tx`\sin x`, tx`\ln(1+x)`, tx`\frac{1}{1+x^2}`];
  const FNZ_TEX = [tx`e^{z}`, tx`\sin z`, tx`\ln(1+z)`, tx`\frac{1}{1+z^2}`];
  const SERIES_TEX = [tx`\sum_{k\ge0}\frac{x^k}{k!}`, tx`\sum_{k\ge0}\frac{(-1)^kx^{2k+1}}{(2k+1)!}`, tx`\sum_{k\ge1}\frac{(-1)^{k+1}x^k}{k}`, tx`\sum_{k\ge0}(-1)^kx^{2k}`];
  const cut = (t) => clamp(t, -1e6, 1e6);
  D['seqser-power'] = {
    render(ctx, v) {
      ctx.host.replaceChildren();
      const fi = v.fn, F = FNS[fi], n = v.n, c = coefs(fi, n), x = v.x, y = v.y, R = F.R, fin = Number.isFinite(R);
      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`The Taylor polynomial \(T_{${n}}\) of \(${FN_TEX[fi]}=${SERIES_TEX[fi]}\) about \(0\), on the real line (left) and in the complex plane (right). ${fin ? tx`The series converges only for \(|z|<1\): the disc reaches out exactly to the nearest point where the function breaks down, ${fi === 3 ? tx`the poles \(z=\pm i\), which are invisible on the real line.` : tx`the singularity \(z=-1\).`}` : tx`The series converges for every \(z\), but for a fixed degree the error grows with \(|z|\).`} Drag the gold points.`, tx`\(${FN_TEX[fi]}=${SERIES_TEX[fi]}\) の \(0\) のまわりのテイラー多項式 \(T_{${n}}\) を、実数直線上（左）と複素平面上（右）で示します。${fin ? tx`級数が収束するのは \(|z|<1\) だけです。この円板は、関数が壊れる最も近い点、${fi === 3 ? tx`実数直線上からは見えない極 \(z=\pm i\)` : tx`特異点 \(z=-1\)`} までちょうど広がります。` : tx`級数はすべての \(z\) で収束しますが、次数を固定すると誤差は \(|z|\) とともに大きくなります。`}金色の点をドラッグしてください。`));
      const row = L.h('div', 'lab-row', ctx.host), cA = L.h('div', 'lab-col', row), cB = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', cA), T(tx`\(${FN_TEX[fi]}\) (black) and \(T_{${n}}(x)\) (blue). The orange segment is the error at \(x=${fmt(x, 2)}\).${fin ? tx` The teal strip is the interval of convergence.` : ''}`, tx`\(${FN_TEX[fi]}\)（黒）と \(T_{${n}}(x)\)（青）です。オレンジの線分は \(x=${fmt(x, 2)}\) での誤差です。${fin ? tx`青緑の帯が収束区間です。` : ''}`));
      const [xa, xb] = F.xr, [ya, yb] = F.yr, ys = yb - ya;
      const f = L.fig(cA, { x: F.xr, y: F.yr, aspect: 0.8, maxH: 400, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
      if (fin) { f.rect(-R, ya, 2 * R, ys, { c: 'c3', fill: 'c3', fo: 0.12, nostroke: true, layer: 'under' }); f.vline(-R, { c: 'c3', w: 1.4, dash: '5 4' }); f.vline(R, { c: 'c3', w: 1.4, dash: '5 4' }); }
      f.line(L.sample(fi === 2 ? -0.997 : xa, xb, 360, (t) => [t, cut(F.f(t))]), { c: 'ink', w: 2.4 });
      f.line(L.sample(xa, xb, 480, (t) => [t, cut(taylor(c, t))]), { c: 'c1', w: 2.2 });
      const xd = clamp(x, xa, xb), fx = F.f(xd), tn = taylor(c, xd);
      if (Number.isFinite(fx)) { f.seg([xd, fx], [xd, cut(tn)], { c: 'c2', w: 3 }); f.dot(xd, fx, { c: 'ink', r: 4, layer: 'main' }); }
      f.handle(xd, clamp(tn, ya + 0.03 * ys, yb - 0.03 * ys), { c: 'hl', axis: 'x', bounds: [xa, xb, ya, yb], label: T('Point x on the real line', '実数直線上の点 x'), onDrag: (xx) => ctx.set('x', Math.round(xx * 20) / 20) });

      const W = F.W;
      L.setText(L.h('p', 'lab-cap', cB), T(tx`The error \(|${FNZ_TEX[fi]}-T_{${n}}(z)|\) over the complex plane (horizontal \(\operatorname{Re}z\), vertical \(\operatorname{Im}z\)), on a logarithmic scale: blue where it is small (deepest below \(10^{-6}\)), red where it is large (deepest above \(10^{6}\)), and the neutral middle colour at an error of \(1\). ${fin ? tx`The dashed circle is \(|z|=1\); the hollow orange ${fi === 3 ? 'dots are the poles' : 'dot is the singularity'}.` : tx`The blue region grows as the degree rises.`}`, tx`複素平面上の誤差 \(|${FNZ_TEX[fi]}-T_{${n}}(z)|\) を、横軸 \(\operatorname{Re}z\)、縦軸 \(\operatorname{Im}z\) として対数目盛りで示します。誤差が小さいところは青（\(10^{-6}\) 未満で最も濃い）、大きいところは赤（\(10^{6}\) を超えると最も濃い）で、誤差 \(1\) のところが中間の色です。${fin ? tx`破線の円は \(|z|=1\)、白抜きのオレンジの点は${fi === 3 ? '極' : '特異点'}です。` : tx`次数を上げると青い領域が広がります。`}`));
      const g = L.fig(cB, { x: [-W, W], y: [-W, W], equal: true, maxH: 400, xlabel: tx`\(\operatorname{Re}z\)` });
      g.raster((X, Y) => { const e = errZ(fi, c, X, Y); if (!(e > 0)) return e === 0 ? -1 : 1; return clamp(Math.log10(e) / 6, -1, 1); }, { cmap: 'div', res: 3 });
      if (fi === 2) g.seg([-W - 1, 0], [-1, 0], { c: 'ink', w: 1.6, dash: '2 3' });
      if (fin) g.circle(0, 0, R, { c: 'ink', w: 2, dash: '6 4' });
      F.sing.forEach(([sx, sy]) => { g.dot(sx, sy, { c: 'c2', r: 6, hollow: true }); g.text(sx, sy, sy > 0 ? tx`\(i\)` : sy < 0 ? tx`\(-i\)` : tx`\(-1\)`, { anchor: 'start', dx: 9, dy: sy < 0 ? 14 : -6, small: true, c: 'ink' }); });
      const zx = clamp(x, -W, W), zy = clamp(y, -W, W);
      g.handle(zx, zy, { c: 'hl', label: T('Point z in the complex plane', '複素平面上の点 z'), onDrag: (X, Y) => { ctx.set('x', Math.round(X * 20) / 20, true); ctx.set('y', Math.round(Y * 20) / 20); } });

      L.legend(ctx.host, [{ c: 'ink', label: T('the function', '関数') }, { c: 'c1', label: T(tx`Taylor polynomial \(T_n\)`, tx`テイラー多項式 \(T_n\)`) }, { c: 'c2', label: T('error at the chosen point', '選んだ点での誤差') }].concat(fin ? [{ c: 'c3', kind: 'fill', label: T('interval of convergence', '収束区間') }] : []));

      const fX = F.f(x), tX = taylor(c, x), eX = Math.abs(fX - tX), bX = remBound(fi, n, x), eZ = errZ(fi, c, x, y), az = Math.hypot(x, y);
      const items = [
        { k: T('radius', '収束半径'), v: fin ? tx`\(R=1\)` : tx`\(R=\infty\)`, tone: 'key' },
        { k: tx`\(T_{${n}}(${fmt(x, 2)})\)`, v: tx`\(${sci(tX, 5)}\)` },
        { k: tx`\(${FN_TEX[fi].replace(/x/g, `(${fmt(x, 2)})`)}\)`, v: Number.isFinite(fX) ? tx`\(${sci(fX, 5)}\)` : T('undefined', '定義されない') },
        { k: T('error', '誤差'), v: Number.isFinite(fX) ? tx`\(${sci(eX, 3)}\)` : T('undefined', '定義されない') },
        { k: fi === 3 ? T('exact remainder', '剰余（厳密）') : T('remainder bound', '剰余の評価'), v: Number.isFinite(bX) ? tx`\(${sci(bX, 3)}\)` : tx`\(\infty\)`, tone: Number.isFinite(fX) && eX <= bX * (1 + 1e-9) + 1e-15 ? 'good' : undefined },
        { k: tx`\(|z|\), \(z=${fmt(x, 2)}${y < 0 ? '-' : '+'}${fmt(Math.abs(y), 2)}i\)`, v: tx`\(${fmt(az, 3)}\)` },
        { k: tx`\(|f(z)-T_{${n}}(z)|\)`, v: tx`\(${sci(eZ, 3)}\)`, tone: fin ? (az < 1 ? 'good' : 'warn') : undefined },
      ];
      let note;
      if (fi === 0) note = T(tx`Lagrange: \(|e^x-T_n(x)|\le e^{\max(x,0)}\frac{|x|^{n+1}}{(n+1)!}\), and \((n+1)!\) beats every power of \(|x|\), so the series converges for every \(x\). The convergence is uniform on each bounded interval but not on the whole line: for each fixed \(n\) the error is unbounded.`, tx`ラグランジュの剰余から \(|e^x-T_n(x)|\le e^{\max(x,0)}\frac{|x|^{n+1}}{(n+1)!}\) で、\((n+1)!\) は \(|x|\) のどんなべきにも勝つので、級数はすべての \(x\) で収束します。収束は有界な区間の上では一様ですが、直線全体では一様ではありません。各 \(n\) を固定すると誤差は有界ではないからです。`);
      else if (fi === 1) note = T(tx`Every derivative of \(\sin\) is bounded by \(1\), so \(|\sin x-T_n(x)|\le\frac{|x|^{m}}{m!}\) with \(m\) the degree of the first omitted term. Off the real axis \(\sin z\) grows like \(e^{|\operatorname{Im}z|}/2\), and so does the degree needed.`, tx`\(\sin\) のどの導関数も絶対値は \(1\) 以下なので、最初に省いた項の次数を \(m\) として \(|\sin x-T_n(x)|\le\frac{|x|^{m}}{m!}\) です。実軸を離れると \(\sin z\) は \(e^{|\operatorname{Im}z|}/2\) のように大きくなり、必要な次数も増えます。`);
      else if (fi === 2) note = Math.abs(x - 1) < 1e-9 && Math.abs(y) < 1e-9
        ? T(tx`At \(x=1\), on the edge of the disc, the series is the alternating harmonic series: it converges, but only conditionally, to \(\ln2\), with error at most \(\frac{1}{n+1}\).`, tx`円板の縁にある \(x=1\) では、級数は交代調和級数になります。条件収束にすぎませんが \(\ln2\) に収束し、誤差は \(\frac{1}{n+1}\) 以下です。`)
        : T(tx`Integrating \(\frac1{1+t}=\sum(-t)^k\) gives the remainder \((-1)^n\int_0^x\frac{t^n}{1+t}dt\), at most \(\frac{x^{n+1}}{n+1}\) for \(x\ge0\). For \(|z|>1\) the terms \(z^k/k\) grow and the series diverges, even at \(x=2\) where \(\ln3\) is perfectly finite. The disc stops at the singularity \(-1\).`, tx`\(\frac1{1+t}=\sum(-t)^k\) を積分すると剰余 \((-1)^n\int_0^x\frac{t^n}{1+t}dt\) が得られ、\(x\ge0\) では \(\frac{x^{n+1}}{n+1}\) 以下です。\(|z|>1\) では項 \(z^k/k\) が大きくなって級数は発散します。\(\ln3\) が有限な \(x=2\) でもそうです。円板は特異点 \(-1\) で止まります。`);
      else note = az < 1
        ? T(tx`The remainder is exact: \(\frac1{1+x^2}-T_n(x)=\frac{(-1)^{m+1}x^{2m+2}}{1+x^2}\) with \(m=\lfloor n/2\rfloor\), which tends to \(0\) exactly when \(|x|<1\).`, tx`剰余は厳密に求まります：\(m=\lfloor n/2\rfloor\) として \(\frac1{1+x^2}-T_n(x)=\frac{(-1)^{m+1}x^{2m+2}}{1+x^2}\) で、これが \(0\) に近づくのはちょうど \(|x|<1\) のときです。`)
        : T(tx`At this point \(|z|\ge1\), and the terms \((-1)^kz^{2k}\) do not shrink, so \(T_n\) swings ever more wildly although \(\frac1{1+x^2}\) is smooth at every real \(x\). Nothing on the real line explains \(R=1\); the poles at \(\pm i\), at distance \(1\) from \(0\), do.`, tx`この点では \(|z|\ge1\) で、項 \((-1)^kz^{2k}\) が小さくならないため、\(\frac1{1+x^2}\) はどの実数 \(x\) でも滑らかなのに、\(T_n\) はますます激しく振れます。実数直線上には \(R=1\) の理由が見当たりません。理由は \(0\) から距離 \(1\) にある極 \(\pm i\) です。`);
      ctx.readout(items, note);
    },
  };
  /* ================= 4. pointwise versus uniform convergence ================= */
  const UF_TEX = [tx`f_n(x)=x^n`, tx`f_n(x)=\frac{x}{1+nx^2}`, tx`f_n(x)=nx(1-x^2)^n`, tx`f_n(x)=x^n(1-x^n)`];
  const UF_LIM = [tx`f(x)=\begin{cases}0&0\le x<1\\1&x=1\end{cases}`, tx`f=0`, tx`f=0`, tx`f=0`];
  const NMAXU = 60;
  D['seqser-uniform'] = {
    render(ctx, v) {
      ctx.host.replaceChildren();
      const fi = v.fam, F = UF[fi], n = v.n, eps = v.eps, sup = F.sup(n), Nu = uniformN(fi, eps);
      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`The functions \(${UF_TEX[fi]}\) on \([0,1]\) converge at every point to \(${UF_LIM[fi]}\). Uniform convergence asks more: that the whole graph of \(f_n\) eventually lie inside the tube \(|y-f(x)|<\varepsilon\), for every \(\varepsilon\). Drag the gold handle to set the tube; the parts of \(f_n\) that escape it are orange.`, tx`\([0,1]\) 上の関数 \(${UF_TEX[fi]}\) は、各点で \(${UF_LIM[fi]}\) に収束します。一様収束はそれ以上を求めます。どんな \(\varepsilon\) に対しても、\(f_n\) のグラフ全体がいずれ管 \(|y-f(x)|<\varepsilon\) の中に入ることです。金色のハンドルで管の幅を決めてください。\(f_n\) のうち管からはみ出す部分をオレンジで示します。`));
      const row = L.h('div', 'lab-row', ctx.host), cA = L.h('div', 'lab-col', row), cB = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', cA), T(tx`\(f_n\) for \(n=${n}\) (bold), a few earlier \(f_k\) (grey), and the limit \(f\) (gold) inside its tube of half-width \(\varepsilon=${fmt(eps, 2)}\).`, tx`\(n=${n}\) の \(f_n\)（太線）、それ以前のいくつかの \(f_k\)（灰色）、極限 \(f\)（金色）と、その半幅 \(\varepsilon=${fmt(eps, 2)}\) の管です。`));
      const yTop = fi === 2 ? Math.max(1.2, sup * 1.12) : [1.12, 0.56, 0, 0.32][fi], yBot = -Math.max(0.06, Math.min(eps + 0.04, yTop * 0.25));
      const f = L.fig(cA, { x: [0, 1], y: [yBot, Math.max(yTop, eps + 0.05)], aspect: 0.74, maxH: 400, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
      f.rect(0, -eps, 1, 2 * eps, { c: 'c3', fill: 'c3', fo: 0.18, nostroke: true, layer: 'under' });
      f.hline(eps, { c: 'c3', w: 1.2, dash: '5 4' }); f.hline(-eps, { c: 'c3', w: 1.2, dash: '5 4' });
      if (fi === 0) f.rect(0.985, 1 - eps, 0.03, 2 * eps, { c: 'c3', fill: 'c3', fo: 0.18, nostroke: true, layer: 'under' });
      const ks = []; for (let k = 1; k < n; k = Math.max(k + 1, Math.round(k * 1.8))) ks.push(k);
      ks.slice(-6).forEach((k) => f.line(L.sample(0, 1, 240, (x) => [x, F.f(x, k)]), { c: 'muted', w: 1, op: 0.55 }));
      f.seg([0, 0], [1, 0], { c: 'hl', w: 2.6 });
      if (fi === 0) { f.dot(1, 0, { c: 'hl', r: 4.5, hollow: true, layer: 'main' }); f.dot(1, 1, { c: 'hl', r: 4.5, layer: 'main' }); }
      // f_n, split into runs inside and outside the tube
      let run = [], out = null;
      const flush = () => { if (run.length > 1) f.line(run, { c: out ? 'c2' : 'c1', w: out ? 3 : 2.4 }); };
      for (let i = 0; i <= 600; i++) {
        const x = i / 600;
        const y = F.f(x, n), o = !(Math.abs(y - F.lim(x)) < eps);
        if (out !== null && o !== out) { const last = run[run.length - 1]; flush(); run = [last]; }
        out = o; run.push([x, y]);
      }
      flush();
      if (fi === 0) {
        const xe = eps ** (1 / n);
        f.vline(xe, { c: 'c2', w: 1.2, dash: '3 3' });
        f.text(xe, Math.max(yTop, eps + 0.05), tx`\(x=\varepsilon^{1/n}=${fmt(xe, 3)}\)`, { anchor: xe > 0.6 ? 'end' : 'start', dx: xe > 0.6 ? -6 : 6, dy: 16, small: true, c: 'ink' });
      } else {
        const xa = F.arg(n), ya = F.f(xa, n);
        f.seg([xa, 0], [xa, ya], { c: sup < eps ? 'c1' : 'c2', w: 1.4, dash: '3 3' });
        f.dot(xa, ya, { c: sup < eps ? 'c1' : 'c2', r: 4.5, layer: 'main' });
        f.text(xa, ya, tx`\(\sup|f_n-f|=${fmt(sup, 3)}\)`, { anchor: xa > 0.6 ? 'end' : 'start', dx: xa > 0.6 ? -8 : 8, dy: -6, small: true, c: 'ink' });
      }
      f.handle(0.02, eps, { c: 'hl', axis: 'y', bounds: [0, 1, 0.02, 0.5], label: T('Half-width epsilon of the tube', '管の半幅 ε'), onDrag: (_, y) => ctx.set('eps', Math.round(y * 100) / 100) });

      L.setText(L.h('p', 'lab-cap', cB), T(tx`The sup-norm gap \(\|f_k-f\|_\infty=\sup_{[0,1]}|f_k-f|\) for \(k\le${NMAXU}\) (dots, orange where it is at least \(\varepsilon\)), and the integrals \(\int_0^1f_k\,dx\) (violet) against \(\int_0^1f\,dx=0\). Drag the gold handle along the axis to change \(n\).`, tx`\(k\le${NMAXU}\) の sup ノルムの差 \(\|f_k-f\|_\infty=\sup_{[0,1]}|f_k-f|\)（点、\(\varepsilon\) 以上ならオレンジ）と、積分 \(\int_0^1f_k\,dx\)（紫）を \(\int_0^1f\,dx=0\) と比べます。軸上の金色のハンドルで \(n\) を変えられます。`));
      const sTop = fi === 2 ? F.sup(NMAXU) * 1.1 : [1.15, 0.56, 0, 0.3][fi];
      const g = L.fig(cB, { x: [0, NMAXU + 1], y: [0, Math.max(sTop, eps * 1.15)], aspect: 0.74, maxH: 400, xlabel: tx`\(k\)` });
      g.hline(eps, { c: 'c3', w: 1.6, dash: '6 4' });
      g.text(NMAXU + 1, eps, tx`\(\varepsilon\)`, { anchor: 'end', dx: -6, dy: -6, small: true, c: 'c3' });
      if (Number.isFinite(Nu) && Nu <= NMAXU) { g.vline(Nu - 0.5, { c: 'c1', w: 1.4, dash: '4 3' }); g.text(Nu - 0.5, Math.max(sTop, eps * 1.15), tx`\(N=${Nu}\)`, { anchor: 'start', dx: 5, dy: 16, small: true, c: 'ink' }); }
      const ip = []; for (let k = 1; k <= NMAXU; k++) ip.push([k, F.int(k)]);
      g.line(ip, { c: 'c4', w: 2 });
      for (let k = 1; k <= NMAXU; k++) { const sk = F.sup(k); g.dot(k, sk, { c: k === n ? 'hl' : sk < eps ? 'c1' : 'c2', r: k === n ? 6 : 2.8, layer: 'main' }); }
      g.handle(n, 0, { c: 'hl', axis: 'x', bounds: [1, NMAXU, 0, 0], label: T('Index n', '番号 n'), onDrag: (x) => ctx.set('n', Math.round(x)) });

      L.legend(ctx.host, [{ c: 'c1', label: T(tx`\(f_n\) inside the tube; gap below \(\varepsilon\)`, tx`管の中の \(f_n\)、\(\varepsilon\) より小さい差`) }, { c: 'c2', label: T(tx`outside the tube; gap at least \(\varepsilon\)`, tx`管の外、\(\varepsilon\) 以上の差`) }, { c: 'hl', label: T(tx`limit \(f\)`, tx`極限 \(f\)`) }, { c: 'c3', kind: 'fill', label: T(tx`tube \(|y-f(x)|<\varepsilon\)`, tx`管 \(|y-f(x)|<\varepsilon\)`) }, { c: 'c4', label: T(tx`\(\int_0^1f_k\,dx\)`, tx`\(\int_0^1f_k\,dx\)`) }]);

      const items = [
        { k: tx`\(\|f_{${n}}-f\|_\infty\)`, v: tx`\(${fmt(sup, 4)}\)`, tone: sup < eps ? 'good' : 'warn' },
        { k: tx`\(\varepsilon\)`, v: tx`\(${fmt(eps, 2)}\)` },
        { k: T(tx`\(N\) with every later \(f_k\) in the tube`, tx`以降の \(f_k\) がすべて管に入る \(N\)`), v: Number.isFinite(Nu) ? tx`\(${Nu}\)` : T('none', 'なし'), tone: Number.isFinite(Nu) ? 'good' : 'warn' },
        { k: tx`\(\int_0^1f_{${n}}\,dx\)`, v: tx`\(${fmt(F.int(n), 4)}\)`, tone: 'key' },
        { k: tx`\(\int_0^1f\,dx\)`, v: tx`\(0\)` },
      ];
      const note = [
        T(tx`Every \(x^n\) is continuous, yet the limit jumps at \(x=1\). A uniform limit of continuous functions is continuous, so this convergence cannot be uniform: for every \(n\) the piece of \(x^n\) on \((\varepsilon^{1/n},1)\) escapes the tube, and \(\sup|x^n-f|=1\). On \([0,b]\) with \(b<1\) the gap is \(b^n\to0\), and there the convergence is uniform.`, tx`どの \(x^n\) も連続ですが、極限は \(x=1\) で跳びます。連続関数の一様極限は連続なので、この収束は一様ではありえません。どの \(n\) でも、\((\varepsilon^{1/n},1)\) 上の \(x^n\) の部分が管からはみ出し、\(\sup|x^n-f|=1\) です。\(b<1\) として \([0,b]\) 上なら差は \(b^n\to0\) で、そこでは収束は一様です。`),
        T(tx`The gap is \(\frac{1}{2\sqrt n}\), reached at \(x=\frac1{\sqrt n}\), and it tends to \(0\): the convergence is uniform. From \(N=\lfloor\frac{1}{4\varepsilon^2}\rfloor+1\) on, every \(f_n\) lies wholly inside the tube, so the limit is continuous and \(\int_0^1f_n\,dx=\frac{\ln(1+n)}{2n}\to0\) as it must.`, tx`差は \(x=\frac1{\sqrt n}\) でとる \(\frac{1}{2\sqrt n}\) で、\(0\) に近づきます。収束は一様です。\(N=\lfloor\frac{1}{4\varepsilon^2}\rfloor+1\) 以降、どの \(f_n\) も管の中にすっかり収まるので、極限は連続で、\(\int_0^1f_n\,dx=\frac{\ln(1+n)}{2n}\to0\) となります。`),
        T(tx`At each fixed \(x\), \(f_n(x)\to0\), yet the bump at \(x=\frac{1}{\sqrt{2n+1}}\) grows like \(\sqrt{n/(2e)}\), and \(\int_0^1f_n\,dx=\frac{n}{2n+2}\to\frac12\), while \(\int_0^1\lim f_n\,dx=0\). Without uniform convergence, a limit and an integral cannot be swapped.`, tx`各 \(x\) を固定すれば \(f_n(x)\to0\) ですが、\(x=\frac{1}{\sqrt{2n+1}}\) の山は \(\sqrt{n/(2e)}\) のように高くなり、\(\int_0^1f_n\,dx=\frac{n}{2n+2}\to\frac12\) となる一方、\(\int_0^1\lim f_n\,dx=0\) です。一様収束がなければ、極限と積分は入れ替えられません。`),
        T(tx`The limit \(0\) is continuous, and the integrals \(\frac1{n+1}-\frac1{2n+1}\) do tend to \(0\), yet the gap is \(\frac14\) for every \(n\), reached at \(x=2^{-1/n}\): the bump slides towards \(x=1\) without shrinking. Uniform convergence is sufficient for these conclusions, not necessary.`, tx`極限 \(0\) は連続で、積分 \(\frac1{n+1}-\frac1{2n+1}\) もたしかに \(0\) に近づきますが、差はどの \(n\) でも \(x=2^{-1/n}\) でとる \(\frac14\) です。山は縮まずに \(x=1\) へ滑っていきます。一様収束はこれらの結論の十分条件であって、必要条件ではありません。`),
      ][fi];
      ctx.readout(items, note);
    },
  };
})();
