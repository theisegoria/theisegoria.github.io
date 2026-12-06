'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  // numbers for TeX: fixed decimals, no exponent, no negative zero
  const fmt = (x, d = 3) => { if (!Number.isFinite(x)) return '\\infty'; const a = Number(x.toFixed(d)); return a === 0 ? '0' : (a < 0 ? '-' : '') + String(Math.abs(a)); };
  // significant figures with a TeX power of ten for very small or large values
  const sci = (x, s = 3) => {
    if (x === 0) return '0';
    if (!Number.isFinite(x)) return '\\infty';
    const e = Math.floor(Math.log10(Math.abs(x)));
    if (e >= -3 && e < 5) return fmt(x, Math.max(0, s - 1 - e));
    let m = x / 10 ** e, ee = e; if (Math.abs(Number(m.toFixed(s - 1))) >= 10) { m /= 10; ee += 1; }
    return `${fmt(m, s - 1)}\\times10^{${ee}}`;
  };

  /* ---------------- models (no DOM) ----------------
   * Notation: x = [a0; a1, a2, ...] = a0 + 1/(a1 + 1/(a2 + ...)). Convergents p_n/q_n satisfy p_n = a_n p_{n-1} + p_{n-2},
   * q_n = a_n q_{n-1} + q_{n-2} with p_{-1} = 1, p_{-2} = 0, q_{-1} = 0, q_{-2} = 1. The complete quotient
   * x_n = [a_n; a_{n+1}, ...] gives the exact error |x - p_n/q_n| = 1 / (q_n (x_{n+1} q_n + q_{n-1})).
   * 1. Euclid's algorithm on a rectangle of sides x and 1: a_n squares of side s_n are cut at level n, with
   *    s_{-1} = x, s_0 = 1 and s_{n+1} = s_{n-1} - a_n s_n = |q_n x - p_n|.
   * 2. Ford circles: the circle of p/q (lowest terms) has centre (p/q, 1/(2q^2)) and radius 1/(2q^2). Two are tangent
   *    exactly when |ad - bc| = 1, and the vertical line through x cuts the circle of p/q exactly when
   *    |x - p/q| < 1/(2q^2), which by Legendre's theorem forces p/q to be a convergent of x. The Stern-Brocot walk
   *    towards x in (0, 1) starts from 0/1 and 1/1 and replaces one end by the mediant; its turns come in runs
   *    L^(a1 - 1) R^a2 L^a3 ...
   * 3. The Gauss map G(x) = 1/x - floor(1/x) shifts the digits: G([0; a1, a2, ...]) = [0; a2, a3, ...]. Its invariant
   *    density is g(x) = 1/((1 + x) ln 2). The density of x_n for x_0 uniform is f_n = P^n 1, with the transfer operator
   *    (P f)(x) = sum_k f(1/(k + x)) / (k + x)^2; f_n tends to g with ratio -0.3036630029 (Wirsing). Quadratic
   *    irrationals (P + sqrt D)/Q are iterated exactly in integers and are eventually periodic (Lagrange); the period
   *    of sqrt D gives the solutions of Pell's equation p^2 - D q^2 = +-1.
   */
  const PHI = (1 + Math.sqrt(5)) / 2;
  const PI_CF = [3, 7, 15, 1, 292, 1, 1, 1, 2, 1, 3, 1, 14, 2, 1, 1, 2, 2, 2, 2, 1, 84, 2, 1, 1, 15, 3, 13, 1, 4, 2, 6, 6, 99, 1, 2, 2, 6, 3, 5, 1, 1, 6, 8, 1, 7, 1, 2, 3, 7];
  const eCF = (n) => { const a = [2]; for (let k = 1; a.length < n; k++) a.push(1, 2 * k, 1); return a.slice(0, n); };
  const constCF = (a0, a, n) => [a0, ...Array(n - 1).fill(a)];
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };

  // Euclid on integers P/Q > 0: the digits of P/Q
  function cfRational(P, Q) { const a = []; while (Q) { const k = Math.floor(P / Q); a.push(k); [P, Q] = [Q, P - k * Q]; } return a; }
  // digits of a real number in floating point (good for about a dozen digits)
  function cfFloat(x, n = 12) { const a = []; for (let i = 0; i < n; i++) { const k = Math.floor(x); a.push(k); const r = x - k; if (r < 1e-12) break; x = 1 / r; } return a; }
  function convergents(a) {
    const p = [], q = []; let p1 = 1, p2 = 0, q1 = 0, q2 = 1;
    for (const k of a) { const pn = k * p1 + p2, qn = k * q1 + q2; p.push(pn); q.push(qn); p2 = p1; p1 = pn; q2 = q1; q1 = qn; }
    return { p, q };
  }
  // value of a finite continued fraction, evaluated from the back
  function cfValue(a) { if (!a.length) return Infinity; let v = a[a.length - 1]; for (let i = a.length - 2; i >= 0; i--) v = a[i] + 1 / v; return v; }

  // the numbers the labs offer: x > 1 for the rectangle, its fractional part for the circles and the Gauss map
  const NAMED = [
    null,
    { v: PHI, a: constCF(1, 1, 48), tex: tx`\varphi=\tfrac{1+\sqrt5}{2}`, short: tx`\varphi` },
    { v: 1 + Math.SQRT2, a: constCF(2, 2, 44), tex: tx`1+\sqrt2` },
    { v: Math.E, a: eCF(48), tex: tx`e` },
    { v: Math.PI, a: PI_CF, tex: tx`\pi` },
  ];
  // a number of the labs: {x, a, rat, P, Q, tex}; free values are the rationals k/den
  function numberOf(choice, xFree, den, frac = false) {
    if (choice > 0) {
      const N = NAMED[choice], a = frac ? [0, ...N.a.slice(1)] : N.a.slice();
      return { x: frac ? N.v - N.a[0] : N.v, a, rat: false, tex: frac ? `${N.short || N.tex}-${N.a[0]}` : N.tex };
    }
    let P = Math.round(xFree * den), Q = den; const g = gcd(P, Q); P /= g; Q /= g;
    return { x: P / Q, a: cfRational(P, Q), rat: true, P, Q, tex: Q === 1 ? String(P) : tx`\tfrac{${P}}{${Q}}` };
  }
  // exact error |x - p_n/q_n|, and the complete quotient x_{n+1}
  function completeQuotient(N, n) { if (n >= N.a.length) return Infinity; if (N.rat) { const r = remainders(N.P, N.Q); return r[n] / r[n + 1]; } return cfValue(N.a.slice(n)); }
  function remainders(P, Q) { const r = [P, Q]; while (r[r.length - 1]) { const m = r.length; r.push(r[m - 2] % r[m - 1]); } return r; }
  function errorAt(N, n) {
    const { p, q } = convergents(N.a.slice(0, n + 1)), pn = p[n], qn = q[n], qm = n ? q[n - 1] : 0;
    if (N.rat) return Math.abs(N.P * qn - pn * N.Q) / (N.Q * qn);
    return 1 / (qn * (completeQuotient(N, n + 1) * qn + qm));
  }
  // the squares of Euclid's algorithm on the rectangle [0, x] x [0, 1]; level n is cut horizontally when n is even
  function squares(a, x, maxLevel = 12, minSide = 1e-3, maxCount = 600) {
    const out = []; let X = 0, Y = 0, W = x, H = 1;
    for (let n = 0; n < a.length && n <= maxLevel; n++) {
      const s = n % 2 === 0 ? H : W;
      if (s < minSide) break;
      for (let i = 0; i < a[n] && out.length < maxCount; i++) out.push(n % 2 === 0 ? { x: X + i * s, y: Y, s, level: n, i } : { x: X, y: Y + i * s, s, level: n, i });
      if (n % 2 === 0) { X += a[n] * s; W -= a[n] * s; } else { Y += a[n] * s; H -= a[n] * s; }
      W = Math.max(0, W); H = Math.max(0, H);
    }
    return out;
  }
  // side lengths s_n = |q_{n-1} x - p_{n-1}| in integer arithmetic for x = P/Q (scaled by Q): the remainders of Euclid
  const sidesRational = (P, Q) => remainders(P, Q).slice(1, -1);

  /* 2. Ford circles and the Stern-Brocot walk */
  function fordList(lo, hi, Qmax, cap = 1600) {
    const out = [];
    for (let q = 1; q <= Qmax && out.length < cap; q++) { const r = 1 / (2 * q * q); for (let p = Math.ceil((lo - r) * q - 1e-12); p <= Math.floor((hi + r) * q + 1e-12); p++) if (gcd(p, q) === 1) out.push([p, q]); }
    return out;
  }
  const fordRadius = (q) => 1 / (2 * q * q);
  const fordCuts = (x, p, q) => Math.abs(x - p / q) < fordRadius(q);
  // are the Ford circles of a/b and c/d tangent? compares the distance between centres with the sum of radii
  const fordGap = (a, b, c, d) => Math.hypot(a / b - c / d, fordRadius(b) - fordRadius(d)) - (fordRadius(b) + fordRadius(d));
  // compare x with p/q: sign(x - p/q), exactly for rational x
  const comparer = (N) => (N.rat ? (p, q) => Math.sign(N.P * q - p * N.Q) : (p, q) => Math.sign(N.x - p / q));
  function sbWalk(N, steps = 40) {
    const cmp = comparer(N), out = []; let l = [0, 1], r = [1, 1];
    for (let k = 0; k < steps; k++) {
      const m = [l[0] + r[0], l[1] + r[1]], s = cmp(m[0], m[1]);
      out.push({ l, r, m, dir: s === 0 ? '=' : s < 0 ? 'L' : 'R' });
      if (s === 0) break;
      if (s < 0) r = m; else l = m;
    }
    return out;
  }
  function runsOf(walk) { const runs = []; for (const w of walk) { if (w.dir === '=') break; if (runs.length && runs[runs.length - 1].dir === w.dir) runs[runs.length - 1].len++; else runs.push({ dir: w.dir, len: 1 }); } return runs; }

  /* 3. the Gauss map */
  const gaussMap = (x) => { const y = 1 / x; return y - Math.floor(y); };
  const gaussDensity = (x) => 1 / ((1 + x) * Math.LN2);
  const gaussMeasure = (a, b) => Math.log2((1 + b) / (1 + a));
  const gaussKuzmin = (k) => -Math.log2(1 - 1 / ((k + 1) * (k + 1)));
  // exact orbit of P/Q in (0, 1): x -> (Q mod P)/P, ending at 0
  function orbitRational(P, Q, n = 40) { const xs = [[P, Q]], a = []; while (P && xs.length <= n) { a.push(Math.floor(Q / P)); [P, Q] = [Q % P, P]; xs.push([P, Q]); } return { xs, a }; }
  // exact orbit of sqrt(D) - floor(sqrt(D)) as (sqrt D + P)/Q with integers P, Q
  function isqrt(D) { let r = Math.floor(Math.sqrt(D)); while (r * r > D) r--; while ((r + 1) * (r + 1) <= D) r++; return r; }
  function surdOrbit(D, n = 40) {
    const a0 = isqrt(D); if (a0 * a0 === D) return null;
    let P = -a0, Q = 1; const st = [{ P, Q }], a = []; let period = 0;
    for (let i = 0; i < n; i++) {
      const Q1 = (D - P * P) / Q, k = Math.floor((a0 - P) / Q1);
      a.push(k); P = -P - k * Q1; Q = Q1; st.push({ P, Q });
      if (!period && P === -a0 && Q === 1) period = i + 1;
    }
    return { a0, a, period, x: st.map((s) => (Math.sqrt(D) + s.P) / s.Q), st };
  }
  // the smallest solutions of p^2 - D q^2 = -1 (if any) and = +1, from the first one or two periods of sqrt D
  function pell(D) {
    const S = surdOrbit(D, 80); if (!S) return null;
    const l = S.period, a = [S.a0, ...S.a], { p, q } = convergents(a.slice(0, 2 * l));
    const neg = l % 2 === 1 ? [p[l - 1], q[l - 1]] : null, pos = l % 2 === 1 ? [p[2 * l - 1], q[2 * l - 1]] : [p[l - 1], q[l - 1]];
    return { period: l, a0: S.a0, block: S.a.slice(0, l), neg, pos };
  }
  // orbit of a named number's fractional part from its digit list (accurate while 15 or more digits remain)
  function orbitFromDigits(a, n) { const xs = []; for (let k = 0; k <= n && a.length - k > 16; k++) xs.push(cfValue([0, ...a.slice(k + 1)])); return xs; }

  // transfer operator on a grid of KG points; f is an array of samples on [0, 1]; the tail k > KSUM is summed by Euler-Maclaurin
  const KG = 241, KSUM = 600;
  // four-point Lagrange (cubic) interpolation, so the grid error is of order h^4
  function interp(f, x) {
    const t = x * (KG - 1), i = clamp(Math.floor(t) - 1, 0, KG - 4), u = t - i;
    const w0 = -((u - 1) * (u - 2) * (u - 3)) / 6, w1 = (u * (u - 2) * (u - 3)) / 2, w2 = -(u * (u - 1) * (u - 3)) / 2, w3 = (u * (u - 1) * (u - 2)) / 6;
    return w0 * f[i] + w1 * f[i + 1] + w2 * f[i + 2] + w3 * f[i + 3];
  }
  function transfer(f) {
    const g = new Float64Array(KG), d0 = (f[1] - f[0]) * (KG - 1);
    for (let i = 0; i < KG; i++) {
      const x = i / (KG - 1); let s = 0;
      for (let k = 1; k <= KSUM; k++) { const y = 1 / (k + x); s += interp(f, y) * y * y; }
      const c = KSUM + 0.5 + x; s += f[0] / c + d0 / (2 * c * c);
      g[i] = s;
    }
    return g;
  }
  let KCACHE = null;
  function kuzmin(nMax = 10) {
    if (!KCACHE) { KCACHE = [new Float64Array(KG).fill(1)]; }
    while (KCACHE.length <= nMax) KCACHE.push(transfer(KCACHE[KCACHE.length - 1]));
    return KCACHE.slice(0, nMax + 1);
  }
  const gaussGrid = () => Float64Array.from({ length: KG }, (_, i) => gaussDensity(i / (KG - 1)));
  // P(a_{n+1} = k) when x_0 is uniform: the mass of f_n on (1/(k+1), 1/k], by Simpson's rule on the grid function
  function digitProb(f, k) { const a = 1 / (k + 1), b = 1 / k, m = 24; let s = 0; for (let i = 0; i <= m; i++) { const x = a + ((b - a) * i) / m, w = i === 0 || i === m ? 1 : i % 2 ? 4 : 2; s += w * interp(f, x); } return (s * (b - a)) / (3 * m); }
  // seeded uniform numbers with 53 random bits, and the positions x_n of M orbits started from them
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  let SCACHE = null;
  function kuzminSample(nMax = 8, M = 20000, seed = 2026) {
    if (SCACHE && SCACHE.M === M && SCACHE.n >= nMax) return SCACHE;
    const r = rng(seed), xs = Array.from({ length: nMax + 2 }, () => new Float64Array(M));
    for (let j = 0; j < M; j++) {
      let x = 0; while (x === 0) x = (Math.floor(r() * 2097152) + r()) / 2097152;
      for (let n = 0; n <= nMax + 1; n++) { xs[n][j] = x; x = gaussMap(x); if (!(x > 0)) x = 0.5; }
    }
    SCACHE = { M, n: nMax, xs };
    return SCACHE;
  }

  const M = { PHI, PI_CF, eCF, NAMED, gcd, cfRational, cfFloat, convergents, cfValue, numberOf, completeQuotient, remainders, errorAt, squares, sidesRational,
    fordList, fordRadius, fordCuts, fordGap, comparer, sbWalk, runsOf,
    gaussMap, gaussDensity, gaussMeasure, gaussKuzmin, orbitRational, isqrt, surdOrbit, pell, orbitFromDigits, interp, transfer, kuzmin, gaussGrid, digitProb, rng, kuzminSample, KG };
  (window.LabModels = window.LabModels || {})['continued-fractions'] = M;
  if (!L.fig) return; // model-only load (checks)

  const put = (G, e) => (e && G.appendChild(e), e);
  const empty = (G) => { while (G.firstChild) G.removeChild(G.firstChild); };
  const LV = ['c1', 'c3', 'c4', 'c2'], lvc = (k) => LV[k % 4];
  const digitsTeX = (a, K = 9, rat = false) => {
    const s = a.slice(0, K + 1), more = !rat || a.length > K + 1;
    if (s.length === 1) return more ? `[${s[0]};\\dots]` : `[${s[0]}]`;
    return `[${s[0]};${s.slice(1).join(',')}${more ? ',\\dots' : ''}]`;
  };
  const xTeX = (N, d = 6) => (N.rat ? (N.Q === 1 ? N.tex : `${N.tex}=${fmt(N.x, d)}`) : `${N.tex}=${fmt(N.x, d)}\\ldots`);
  const LOG = Math.log10, LOGMIN = -4.3;

  /* ================= 1. Euclid's algorithm as squares cut from a rectangle ================= */
  D['cfrac-euclid'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop(); ctx.host.replaceChildren();
      const N = numberOf(v.num, v.x, 1000), last = N.a.length - 1, Kmax = Math.min(last, 10), n = Math.min(v.n, Kmax);
      const { p, q } = convergents(N.a.slice(0, Kmax + 1)), XR = 4.62;
      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`A rectangle of width \(x\) and height 1. Cut off as many unit squares as fit, then as many squares as fit across what is left, and so on: the number of squares at level \(k\) is the digit \(a_k\). Level \(n\) is gold. Drag the gold handle on the right edge to change \(x\).`, tx`幅 \(x\)、高さ 1 の長方形です。入るだけの単位正方形を切り取り、残りから入るだけの正方形を切り取り、これを続けます。段階 \(k\) で切り取る正方形の個数が数字 \(a_k\) です。段階 \(n\) を金色で示します。右の辺の金色のハンドルをドラッグすると \(x\) が変わります。`));
      const top = L.h('div', '', ctx.host), animHost = L.h('div', '', ctx.host);
      const f = L.fig(top, { x: [0, XR], y: [0, 1], equal: true, maxH: 300, xlabel: tx`\(x\)`, ticksX: [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4']], ticksY: [[0, '0'], [1, '1']] });
      const scale = f.X(1) - f.X(0);
      const sq = squares(N.a, N.x, 11, 1.2 / scale, 700), levels = sq.length ? sq[sq.length - 1].level + 1 : 0;
      const G = f.group('main');
      const drawSquares = (upto, part) => {
        empty(G);
        for (const s of sq) {
          if (s.level > upto) break;
          if (s.level === upto && s.i >= part) continue;
          const c = s.level === n ? 'hl' : lvc(s.level);
          put(G, f.rect(s.x, s.y, s.s, s.s, { c, fill: c, fo: s.level === n ? 0.5 : 0.24, w: s.s * scale > 8 ? 1.3 : 0.6 }));
        }
      };
      f.rect(0, 0, N.x, 1, { c: 'ink', fill: false, w: 1.8, layer: 'over' });
      for (let k = 0; k < levels; k++) {
        const s = sq.find((t) => t.level === k), px = s.s * scale;
        if (px > 70) f.text(s.x + s.s / 2, s.y + s.s / 2, tx`\(a_{${k}}=${N.a[k]}\)`, { c: 'ink', dy: 5 });
        else if (px > 26) f.text(s.x + s.s / 2, s.y + s.s / 2, tx`\(a_{${k}}\)`, { c: 'ink', small: true, dy: 4 });
      }
      f.handle(N.x, 0.5, { c: 'hl', axis: 'x', bounds: [1, 4.5, 0.5, 0.5], label: T('Width x of the rectangle', '長方形の幅 x'), onDrag: (xx) => { if (v.num) ctx.set('num', 0, true); ctx.set('x', Math.round(xx * 1000) / 1000); } });
      const PER = 1.1;
      st.anim = L.animator(animHost, (dt, t, lb) => {
        const k = Math.floor(t / PER);
        if (k >= levels) { drawSquares(levels, 0); lb.textContent = T(`${levels} levels cut`, `${levels} 段階を切り取りました`); return false; }
        const part = Math.min(N.a[k], 1 + Math.floor(((t - k * PER) / PER) * N.a[k] * 1.25));
        drawSquares(k, part); lb.textContent = T(`level ${k}: ${part} of ${N.a[k]} squares`, `段階 ${k}：${N.a[k]} 個のうち ${part} 個`);
        return true;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Play: cut the squares', '再生：正方形を切り取る') });

      const row = L.h('div', 'lab-row', ctx.host), cA = L.h('div', 'lab-col', row), cB = L.h('div', 'lab-col', row);
      const xn = completeQuotient(N, n), XZ = Math.max(1.25, Math.min(xn, 3.3));
      L.setText(L.h('p', 'lab-cap', cA), T(tx`The rectangle in which level \(n=${n}\) is cut, scaled so that its short side is 1 and turned so that its long side lies flat. Its proportions are the complete quotient \(x_{${n}}=[a_{${n}};a_{${n + 1}},\dots]\): the same picture again, one level down.`, tx`段階 \(n=${n}\) を切り取る長方形を、短い辺が 1 になるように拡大し、長い辺が横になるように向けたものです。縦横比は完全商 \(x_{${n}}=[a_{${n}};a_{${n + 1}},\dots]\) で、一段下でも同じ絵が繰り返されます。`));
      const fz = L.fig(cA, { x: [0, XZ], y: [0, 1], equal: true, axes: false, maxH: 230 });
      const sz = squares(N.a.slice(n), xn, 9, 1.2 / (fz.X(1) - fz.X(0)), 400);
      for (const s of sz) { const c = s.level === 0 ? 'hl' : lvc(s.level + n); fz.rect(s.x, s.y, s.s, s.s, { c, fill: c, fo: s.level === 0 ? 0.5 : 0.24, w: 1 }); }
      fz.rect(0, 0, Math.min(xn, XZ), 1, { c: 'ink', fill: false, w: 1.6, layer: 'over' });
      if (xn > XZ + 1e-9) { fz.seg([XZ, 0], [XZ, 1], { c: 'plate', w: 5, layer: 'over' }); fz.seg([XZ, 0], [XZ, 1], { c: 'ink', w: 1.4, dash: '4 4', layer: 'over' }); }
      fz.text(Math.min(xn, XZ) / 2, 1, tx`\(x_{${n}}=${fmt(xn, xn > 100 ? 2 : 4)}\)`, { c: 'ink', dy: 18, small: true });
      const strip = xn - N.a[n];
      if (n < last && xn <= XZ && strip > 0 && strip * (fz.X(1) - fz.X(0)) < 10) {
        fz.arrow([xn - 0.3, 0.3], [xn - 0.015, 0.5], { c: 'ink', w: 1.3, layer: 'over' });
        L.setText(L.h('p', 'lab-cap', cA), T(tx`The arrow points at a strip only \(${sci(strip)}\) wide: it holds the next \(a_{${n + 1}}=${N.a[n + 1]}\) squares.`, tx`矢印の先は幅わずか \(${sci(strip)}\) の帯で、そこに次の \(a_{${n + 1}}=${N.a[n + 1]}\) 個の正方形が入ります。`));
      }

      L.setText(L.h('p', 'lab-cap', cB), T(tx`How good each convergent is: \(q_k^2\,|x-p_k/q_k|\) on a log scale. Every bar lies below 1, so \(|x-p_k/q_k|<1/q_k^2\). The violet bracket runs from \(1/(a_{k+1}+2)\) to \(1/a_{k+1}\): a large next digit means an excellent approximation now.`, tx`各近似分数の良さ \(q_k^2\,|x-p_k/q_k|\) を対数目盛りで示します。どの棒も 1 より下にあるので \(|x-p_k/q_k|<1/q_k^2\) です。紫の括弧は \(1/(a_{k+1}+2)\) から \(1/a_{k+1}\) までで、次の数字が大きいほど、いまの近似はすぐれています。`));
      const KB = Math.min(Kmax, 10);
      const fb = L.fig(cB, { x: [-0.6, Math.max(KB, 4) + 0.6], y: [LOGMIN, 0.3], aspect: 0.72, maxH: 300, xlabel: tx`\(k\)`, ylabel: tx`\(q_k^2\,|x-p_k/q_k|\)`, ticksX: L.seq(Math.max(KB, 4) + 1, (k) => [k, String(k)]), ticksY: [[-4, '10⁻⁴'], [-3, '10⁻³'], [-2, '10⁻²'], [-1, '10⁻¹'], [0, '1']] });
      fb.hline(0, { c: 'muted', w: 1.2, dash: '5 4' });
      fb.hline(LOG(1 / Math.sqrt(5)), { c: 'c2', w: 1.6, dash: '6 4' });
      const cs = [];
      for (let k = 0; k <= KB; k++) {
        const e = errorAt(N, k), c = q[k] * q[k] * e; cs.push(c);
        const top = c > 0 ? Math.max(LOG(c), LOGMIN) : LOGMIN, col = k === n ? 'hl' : 'c1';
        fb.rect(k - 0.3, LOGMIN, 0.6, top - LOGMIN, { c: col, fill: col, fo: k === n ? 0.75 : 0.45, w: 1 });
        if (c === 0) fb.text(k, LOGMIN, T('exact', '一致'), { small: true, dy: -8, c: 'muted' });
        else if (c < 10 ** LOGMIN) fb.text(k, LOGMIN, '▾', { small: true, dy: -4, c: 'ink' });
        if (k < last) { const ak = N.a[k + 1]; fb.seg([k + 0.42, LOG(1 / (ak + 2))], [k + 0.42, LOG(1 / ak)], { c: 'c4', w: 2.2 }); }
      }
      L.legend(ctx.host, [{ c: 'c1', kind: 'fill', label: T(tx`squares of level \(k\), and \(q_k^2|x-p_k/q_k|\)`, tx`段階 \(k\) の正方形と \(q_k^2|x-p_k/q_k|\)`) }, { c: 'hl', kind: 'fill', label: T(tx`level \(n\)`, tx`段階 \(n\)`) }, { c: 'c4', label: T(tx`bracket \([1/(a_{k+1}+2),\,1/a_{k+1}]\)`, tx`括弧 \([1/(a_{k+1}+2),\,1/a_{k+1}]\)`) }, { c: 'c2', dash: true, label: T(tx`Hurwitz constant \(1/\sqrt5\)`, tx`フルヴィッツの定数 \(1/\sqrt5\)`) }]);

      const e = errorAt(N, n), c = q[n] * q[n] * e;
      ctx.readout([
        { k: tx`\(x\)`, v: tx`\(${xTeX(N)}\)`, tone: 'key' },
        { k: T('expansion', '展開'), v: tx`\(${digitsTeX(N.a, 9, N.rat)}\)` },
        { k: tx`\(p_{${n}}/q_{${n}}\)`, v: tx`\(${p[n]}/${q[n]}\)`, tone: 'key' },
        { k: tx`\(|x-p_{${n}}/q_{${n}}|\)`, v: tx`\(${sci(e)}\)` },
        { k: tx`\(1/q_{${n}}^2\)`, v: tx`\(${sci(1 / (q[n] * q[n]))}\)` },
        { k: tx`\(q_{${n}}^2|x-p_{${n}}/q_{${n}}|\)`, v: tx`\(${sci(c)}\)`, tone: c < 1 / Math.sqrt(5) ? 'good' : undefined },
      ], N.rat && n === last
        ? T(tx`\(x=${N.tex}\) is rational, so the cutting stops: after ${last + 1} level${last ? 's' : ''} the rectangle is used up exactly, Euclid's algorithm has found \(\gcd(${N.P},${N.Q})=1\) in lowest terms, and the last convergent is \(x\) itself.`, tx`\(x=${N.tex}\) は有理数なので、切り取りは止まります。${last + 1} 段階で長方形はちょうど使い切られ、ユークリッドの互除法が既約分数の \(\gcd(${N.P},${N.Q})=1\) を見つけ、最後の近似分数は \(x\) そのものです。`)
        : v.num === 1
          ? T(tx`Every digit of \(\varphi\) is 1: one square at each level, the slowest possible cutting. The convergents are ratios of Fibonacci numbers and \(q_k^2|\varphi-p_k/q_k|\) tends to \(1/\sqrt5=0.4472\). No number is harder to approximate: for every irrational \(x\) there are infinitely many \(p/q\) with \(|x-p/q|<1/(\sqrt5\,q^2)\) (Hurwitz), and for \(\varphi\) the constant \(\sqrt5\) cannot be raised.`, tx`\(\varphi\) の数字はすべて 1 で、各段階で正方形は一つずつ、考えられる最も遅い切り方です。近似分数はフィボナッチ数の比で、\(q_k^2|\varphi-p_k/q_k|\) は \(1/\sqrt5=0.4472\) に近づきます。これより近似しにくい数はありません。どんな無理数 \(x\) にも \(|x-p/q|<1/(\sqrt5\,q^2)\) を満たす \(p/q\) が無限にあり（フルヴィッツ）、\(\varphi\) では定数 \(\sqrt5\) をそれ以上大きくできません。`)
          : n + 1 <= last && N.a[n + 1] >= 10
            ? T(tx`The next digit is \(a_{${n + 1}}=${N.a[n + 1]}\): the next level fits ${N.a[n + 1]} squares, because the leftover strip is very thin. That thinness is the error of \(p_{${n}}/q_{${n}}=${p[n]}/${q[n]}\), so this convergent is exceptionally good, with \(q^2|x-p/q|\approx1/${N.a[n + 1]}\).`, tx`次の数字は \(a_{${n + 1}}=${N.a[n + 1]}\) です。残った帯がとても細いので、次の段階には正方形が ${N.a[n + 1]} 個入ります。その細さが \(p_{${n}}/q_{${n}}=${p[n]}/${q[n]}\) の誤差なので、この近似分数は格別によく、\(q^2|x-p/q|\approx1/${N.a[n + 1]}\) です。`)
            : T(tx`From \(k=1\) on, each convergent \(p_k/q_k\) is a best approximation: no fraction with a denominator at most \(q_k\) comes closer to \(x\). The errors alternate in sign and shrink at least as fast as \(1/q_k^2\).`, tx`\(k=1\) 以降の各近似分数 \(p_k/q_k\) は最良近似です。分母が \(q_k\) 以下の分数で、これより \(x\) に近いものはありません。誤差は符号を交互に変え、少なくとも \(1/q_k^2\) と同じ速さで小さくなります。`));
    },
  };

  /* ================= 2. Ford circles and the Stern-Brocot walk ================= */
  const fr = (p, q) => (q === 1 ? String(p) : tx`\tfrac{${p}}{${q}}`);
  const windowTicks = (lo, hi) => { const w = hi - lo, d = Math.max(1, Math.ceil(-LOG(w / 4)) + 1); return L.seq(5, (i) => { const t = lo + (w * (i + 0.5)) / 5; return [t, t.toFixed(d)]; }); };
  D['cfrac-ford'] = {
    render(ctx, v) {
      const st = ctx.state; ctx.host.replaceChildren();
      const N = numberOf(v.num, v.x, 10000, true), x = N.x, w = 2 ** -v.zoom, key = `${v.num}|${v.zoom}`;
      if (st.key !== key || st.c === undefined || Math.abs(x - st.c) > 0.5 * w) { st.c = clamp(x, w / 2, 1 - w / 2); st.key = key; }
      const lo = st.c - w / 2, hi = st.c + w / 2, H = w * 0.5, ticks = windowTicks(lo, hi);
      const walk = sbWalk(N, 60), kk = Math.min(v.k, walk.length - 1), WK = walk[kk];
      const { p: cp, q: cq } = convergents(N.a.slice(0, 24)), conv = new Set(), convList = [];
      for (let i = 0; i < cp.length && cq[i] < 1e7; i++) { conv.add(`${cp[i]}/${cq[i]}`); convList.push([cp[i], cq[i]]); }

      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`Ford circles: on every fraction \(p/q\) in lowest terms stands a circle of diameter \(1/q^2\) touching the axis. No two overlap; two touch exactly when they are Farey neighbours, \(|ad-bc|=1\). The vertical line through \(x\) (drag the gold handle) cuts only circles of convergents of \(x\), filled orange. Blue rims mark the convergents.`, tx`フォードの円：既約分数 \(p/q\) のそれぞれの上に、直径 \(1/q^2\) で軸に接する円が立っています。どの二つも重ならず、二つが接するのはファレイ隣接、つまり \(|ad-bc|=1\) のときに限ります。\(x\) を通る縦の線（金色のハンドルで動かせます）が切るのは \(x\) の近似分数の円だけで、それをオレンジで塗っています。青い縁が近似分数の円です。`));
      const f = L.fig(L.h('div', '', ctx.host), { x: [lo, hi], y: [0, H], equal: true, maxH: 400, xlabel: tx`\(x\)`, ticksX: ticks, ticksY: [] });
      const Wpx = f.X(hi) - f.X(lo), Qmax = clamp(Math.floor(Math.sqrt(Wpx / (1.4 * w))), 2, 4000);
      const list = fordList(lo, hi, Qmax, 1600);
      let labels = 0;
      for (const [pp, qq] of list) {
        const r = fordRadius(qq), cut = fordCuts(x, pp, qq), isC = conv.has(`${pp}/${qq}`);
        const o = cut ? { c: isC ? 'c1' : 'c2', w: 2, fill: 'c2', fo: 0.32 } : isC ? { c: 'c1', w: 2, fill: 'c1', fo: 0.08 } : { c: 'muted', w: 0.8, fill: 'muted', fo: 0.06 };
        f.circle(pp / qq, r, r, o);
        const rp = r * (Wpx / w);
        if (rp > 15 && labels < 40 && pp / qq > lo && pp / qq < hi) { f.text(pp / qq, r, tx`\(${fr(pp, qq)}\)`, { small: rp < 32, dy: 5, layer: 'main', c: 'ink' }); labels++; }
      }
      for (const [P2, op] of [[WK.l, { dash: '5 4', w: 2.4 }], [WK.r, { dash: '5 4', w: 2.4 }], [WK.m, { w: 2.8 }]]) {
        if (P2[1] === 0) continue;
        const r = fordRadius(P2[1]); f.circle(P2[0] / P2[1], r, r, Object.assign({ c: 'hl' }, op));
      }
      f.seg([x, 0], [x, H], { c: 'ink', w: 1.4 });
      f.handle(x, 0, { c: 'hl', axis: 'x', bounds: [Math.max(lo, 1e-4), Math.min(hi, 0.9999), 0, 0], label: T('The number x', '数 x'), onDrag: (xx) => { if (v.num) ctx.set('num', 0, true); ctx.set('x', Math.round(xx * 1e4) / 1e4); } });

      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`The Stern–Brocot walk towards \(x\), one row per step, on the same horizontal scale. Each row is the current Farey interval \([a/b,\,c/d]\); its mediant \((a+c)/(b+d)\) is the next fraction, and the walk turns L or R depending on which side of it \(x\) lies. The turns come in runs whose lengths are the digits: \(\mathrm L^{a_1-1}\mathrm R^{a_2}\mathrm L^{a_3}\cdots\). The gold row is step \(k\), whose three circles are outlined in gold above.`, tx`\(x\) に向かうスターン・ブロコ木の歩みを、一歩を一行として、同じ横軸で示します。各行はその時点のファレイ区間 \([a/b,\,c/d]\) で、その中間数 \((a+c)/(b+d)\) が次の分数です。\(x\) が中間数のどちら側にあるかで、歩みは L か R に曲がります。曲がる向きは連続して現れ、その長さが数字になります：\(\mathrm L^{a_1-1}\mathrm R^{a_2}\mathrm L^{a_3}\cdots\)。金色の行がステップ \(k\) で、その三つの円を上の図で金色の輪郭で示しています。`));
      const R = Math.min(walk.length, 16);
      const g = L.fig(L.h('div', '', ctx.host), { x: [lo, hi], y: [-(R - 0.4), 0.8], aspect: ctx.host.clientWidth < 600 ? 1.05 : 0.5, maxH: 420, ticksX: ticks, ticksY: L.seq(Math.ceil(R / 3), (i) => [-3 * i, String(3 * i)]), ylabel: T(tx`step \(k\)`, tx`ステップ \(k\)`) });
      g.rect(lo, -kk - 0.42, w, 0.84, { c: 'hl', fill: 'hl', fo: 0.2, nostroke: true, layer: 'under' });
      g.seg([x, 0.8], [x, -(R - 0.4)], { c: 'ink', w: 1.2, dash: '4 4' });
      const runs = runsOf(walk); let runIdx = -1, prevDir = '', digitIdx = walk[0].dir === 'R' ? 1 : 0;
      for (let k = 0; k < R; k++) {
        const s = walk[k], a = s.l[0] / s.l[1], b = s.r[0] / s.r[1], m = s.m[0] / s.m[1], c = s.dir === 'L' ? 'c4' : s.dir === 'R' ? 'c3' : 'hl';
        g.seg([Math.max(a, lo - w), -k], [Math.min(b, hi + w), -k], { c, w: 3 });
        for (const e of [a, b]) if (e > lo && e < hi) g.seg([e, -k - 0.2], [e, -k + 0.2], { c, w: 2 });
        if (s.dir !== prevDir && s.dir !== '=') {
          runIdx++; digitIdx++; prevDir = s.dir;
          const run = runs[runIdx];
          if (run && runIdx < runs.length - 1) g.text(hi, -k, digitIdx === 1 ? tx`\(a_1-1=${run.len}\)` : tx`\(a_{${digitIdx}}=${run.len}\)`, { anchor: 'end', dx: -6, dy: -5, small: true, c });
        }
        if (m > lo && m < hi) {
          g.dot(m, -k, { c: 'plate', r: 8, layer: 'main' });
          g.text(m, -k, s.dir === '=' ? '=' : s.dir, { small: true, dy: 4, c: s.dir === '=' ? 'hl' : 'ink', layer: 'main' });
        }
      }
      L.legend(ctx.host, [{ c: 'c2', kind: 'fill', label: T('circle cut by the line', '線が切る円') }, { c: 'c1', label: T('circle of a convergent', '近似分数の円') }, { c: 'hl', label: T(tx`step \(k\): ends (dashed) and mediant`, tx`ステップ \(k\)：両端（破線）と中間数`) }, { c: 'c4', label: T('walk turns left (L)', '左に曲がる (L)') }, { c: 'c3', label: T('walk turns right (R)', '右に曲がる (R)') }]);

      const crossed = [], missed = [];
      convList.slice(0, 9).forEach(([pp, qq]) => (fordCuts(x, pp, qq) ? crossed : missed).push(fr(pp, qq)));
      const det = WK.l[0] * WK.r[1] - WK.r[0] * WK.l[1];
      ctx.readout([
        { k: tx`\(x\)`, v: tx`\(${xTeX(N)}\)`, tone: 'key' },
        { k: T('expansion', '展開'), v: tx`\(${digitsTeX(N.a, 8, N.rat)}\)` },
        { k: T('convergents whose circle is cut', '円が切られる近似分数'), v: crossed.length ? tx`\(${crossed.join(',\ ')}\)` : T('none', 'なし'), tone: 'good' },
        { k: T('convergents whose circle is missed', '円が切られない近似分数'), v: missed.length ? tx`\(${missed.join(',\ ')}\)` : T('none', 'なし'), tone: missed.length ? 'warn' : undefined },
        { k: T(tx`step \(${kk}\): ends`, tx`ステップ \(${kk}\)：両端`), v: tx`\(${fr(...WK.l)},\ ${fr(...WK.r)}\ \ (ad-bc=${det})\)` },
        { k: T('mediant', '中間数'), v: tx`\(${fr(...WK.m)}\)`, tone: 'key' },
      ], missed.length
        ? T(tx`The line cuts the circle of \(p/q\) exactly when \(|x-p/q|<1/(2q^2)\). A fraction that close is always a convergent (Legendre), but a convergent can be farther away: here ${missed.length === 1 ? 'one convergent is' : `${missed.length} convergents are`} missed. Of any two consecutive convergents at least one is cut, so the line always passes through infinitely many circles when \(x\) is irrational.`, tx`線が \(p/q\) の円を切るのは、ちょうど \(|x-p/q|<1/(2q^2)\) のときです。それほど近い分数は必ず近似分数ですが（ルジャンドル）、近似分数がそれより遠いこともあり、ここでは ${missed.length} 個の近似分数の円が切られていません。連続する二つの近似分数のうち少なくとも一方は切られるので、\(x\) が無理数なら線は無限に多くの円を通ります。`)
        : T(tx`Every convergent listed is cut: each satisfies \(|x-p/q|<1/(2q^2)\). The mediant of two touching circles is the largest circle in the gap between them, and it touches both, so the Farey neighbours of every level are again tangent pairs.`, tx`表示した近似分数はすべて切られていて、どれも \(|x-p/q|<1/(2q^2)\) を満たします。接する二つの円の中間数は、その間のすきまで最大の円で、両方に接します。そのため、どの段階のファレイ隣接もまた接する組になります。`));
    },
  };

  /* ================= 3. the Gauss map ================= */
  const STARTS = [null, 2, 3, 7, 13, 'pi'];
  const NSAMPLE = 20000;
  D['cfrac-gauss'] = {
    render(ctx, v) {
      ctx.host.replaceChildren();
      let xs, a, info;
      if (v.start === 0) {
        let P = Math.round(v.x0 * 1e4), Q = 1e4; const gg = gcd(P, Q); P /= gg; Q /= gg;
        const O = orbitRational(P, Q, 14); xs = O.xs.map(([pp, qq]) => pp / qq); a = O.a; info = { kind: 'rat', P, Q, tex: fr(P, Q) };
      } else if (v.start === 5) { xs = orbitFromDigits(PI_CF, 14); a = PI_CF.slice(1, xs.length); info = { kind: 'pi', tex: tx`\pi-3` }; }
      else { const DD = STARTS[v.start], S = surdOrbit(DD, 14); xs = S.x; a = S.a; info = { kind: 'surd', D: DD, S, pl: pell(DD), tex: tx`\sqrt{${DD}}-${S.a0}` }; }
      const steps = Math.min(xs.length - 1, 12);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The Gauss map \(G(x)=1/x-\lfloor1/x\rfloor\): branch \(k\) is \(1/x-k\) on \((\tfrac1{k+1},\tfrac1k]\), and the branch the orbit lands on is the next digit. The gold cobweb follows the orbit of \(x_0\); drag the handle to move \(x_0\).`, tx`ガウス写像 \(G(x)=1/x-\lfloor1/x\rfloor\) です。枝 \(k\) は \((\tfrac1{k+1},\tfrac1k]\) 上の \(1/x-k\) で、軌道がどの枝に乗るかが次の数字です。金色のクモの巣図が \(x_0\) の軌道をたどります。ハンドルで \(x_0\) を動かせます。`));
      const f = L.fig(c1, { x: [0, 1], y: [0, 1], equal: true, maxH: 430, xlabel: tx`\(x\)`, ylabel: tx`\(G(x)\)`, ticksY: [[0, '0'], [0.2, '0.2'], [0.4, '0.4'], [0.6, '0.6'], [0.8, '0.8']] });
      for (let k = 1; k <= 90; k++) f.line(L.sample(1 / (k + 1), 1 / k, Math.max(6, Math.round(180 / k)), (t) => [t, 1 / t - k]), { c: 'c1', w: k < 8 ? 1.9 : 1, op: k < 8 ? 1 : 0.75 });
      f.seg([0, 0], [1, 1], { c: 'muted', w: 1.2, dash: '5 4' });
      [[1, 0.8], [2, 0.42], [3, 0.29]].forEach(([k, t]) => f.text(t, 1 / t - k, tx`\(k=${k}\)`, { small: true, anchor: 'start', dx: 9, dy: 4, c: 'c1' }));
      const web = [[xs[0], 0]];
      for (let i = 0; i < steps; i++) web.push([xs[i], xs[i + 1]], [xs[i + 1], xs[i + 1]]);
      f.line(web, { c: 'hl', w: 1.9 });
      const lab = info.kind === 'surd' ? info.S.period : Math.min(steps, 6);
      for (let i = 0; i < steps; i++) {
        f.dot(xs[i], xs[i + 1], { c: 'hl', r: 3.6, layer: 'main' });
        if (i < lab && xs[i] > 0.035) f.text(xs[i], xs[i + 1], String(a[i]), { small: true, anchor: 'start', dx: 7, dy: -5, c: 'ink' });
      }
      f.handle(xs[0], 0, { c: 'hl', axis: 'x', bounds: [1e-4, 0.9999, 0, 0], label: T('Starting point x0', '出発点 x0'), onDrag: (xx) => { if (v.start) ctx.set('start', 0, true); ctx.set('x0', Math.round(xx * 1e4) / 1e4); } });

      const n = v.n, K = kuzmin(8), fn = K[n], S = kuzminSample(8, NSAMPLE);
      if (v.view === 0) {
        L.setText(L.h('p', 'lab-cap', c2), T(tx`Start ${NSAMPLE.toLocaleString('en')} points uniformly in \((0,1)\) and apply \(G\) \(n=${n}\) times. Bars: where they are now. Teal: the exact density \(f_n\) of \(x_n\). Orange: the Gauss density \(1/((1+x)\ln2)\), which \(G\) leaves unchanged.`, tx`\((0,1)\) に一様に ${NSAMPLE.toLocaleString('en')} 個の点をとり、\(G\) を \(n=${n}\) 回施します。棒はいまの位置の分布、青緑は \(x_n\) の厳密な密度 \(f_n\)、オレンジは \(G\) で変わらないガウス密度 \(1/((1+x)\ln2)\) です。`));
        const B = 40, h = new Array(B).fill(0); for (const xx of S.xs[n]) h[Math.min(B - 1, Math.floor(xx * B))]++;
        const g = L.fig(c2, { x: [0, 1], y: [0, 1.8], aspect: 0.86, maxH: 400, xlabel: tx`\(x\)`, ylabel: T('density', '密度') });
        h.forEach((c, i) => g.rect(i / B, 0, 1 / B, (c / NSAMPLE) * B, { c: 'c1', fill: 'c1', fo: 0.3, w: 0.6 }));
        g.line(L.sample(0, 1, 160, gaussDensity), { c: 'c2', w: 2.2, dash: '7 4' });
        g.line(L.sample(0, 1, 160, (t) => interp(fn, t)), { c: 'c3', w: 2.6 });
      } else {
        L.setText(L.h('p', 'lab-cap', c2), T(tx`The digit \(a_{n+1}=\lfloor1/x_n\rfloor\) of the same points after \(n=${n}\) steps: how often it equals \(k\) (bars), the exact probability from \(f_n\) (teal) and the Gauss–Kuzmin law \(-\log_2\bigl(1-1/(k+1)^2\bigr)\) (orange).`, tx`同じ点の \(n=${n}\) 歩後の数字 \(a_{n+1}=\lfloor1/x_n\rfloor\) です。それが \(k\) になる頻度（棒）、\(f_n\) から求めた厳密な確率（青緑）、ガウス・クズミンの法則 \(-\log_2\bigl(1-1/(k+1)^2\bigr)\)（オレンジ）を比べます。`));
        const KD = 12, cnt = new Array(KD + 1).fill(0); for (const xx of S.xs[n]) { const d = Math.floor(1 / xx); if (d <= KD) cnt[d]++; }
        const g = L.fig(c2, { x: [0.4, KD + 0.6], y: [0, 0.55], aspect: 0.86, maxH: 400, xlabel: tx`\(k\)`, ylabel: T('frequency', '頻度'), ticksX: L.seq(KD, (i) => [i + 1, String(i + 1)]) });
        for (let k = 1; k <= KD; k++) g.rect(k - 0.34, 0, 0.68, cnt[k] / NSAMPLE, { c: 'c1', fill: 'c1', fo: 0.3, w: 0.6 });
        g.line(L.seq(KD, (i) => [i + 1, gaussKuzmin(i + 1)]), { c: 'c2', w: 2, dash: '7 4' });
        for (let k = 1; k <= KD; k++) { g.dot(k, gaussKuzmin(k), { c: 'c2', r: 3.5 }); g.dot(k, digitProb(fn, k), { c: 'c3', r: 4.5, hollow: true }); }
      }
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`branches of \(G\)`, tx`\(G\) の枝`) }, { c: 'hl', label: T(tx`orbit of \(x_0\)`, tx`\(x_0\) の軌道`) }, { c: 'c1', kind: 'fill', label: T(tx`${NSAMPLE.toLocaleString('en')} points after \(n\) steps`, tx`\(n\) 歩後の ${NSAMPLE.toLocaleString('en')} 個の点`) }, { c: 'c3', label: T(tx`exact law of \(x_n\)`, tx`\(x_n\) の厳密な分布`) }, { c: 'c2', dash: true, label: T('Gauss limit', 'ガウスの極限') }]);

      const G0 = gaussGrid(); let sup = 0; for (let i = 0; i < KG; i++) sup = Math.max(sup, Math.abs(fn[i] - G0[i]));
      const p1 = digitProb(fn, 1), items = [
        { k: tx`\(x_0\)`, v: tx`\(${info.tex}${info.kind === 'rat' ? '' : `=${fmt(xs[0], 6)}\\ldots`}\)`, tone: 'key' },
        { k: T('digits', '数字'), v: tx`\(${a.slice(0, 10).join(',')}${info.kind === 'rat' && a.length <= 10 ? '' : ',\\dots'}\)` },
      ];
      if (info.kind === 'surd') {
        const pl = info.pl;
        items.push({ k: T('period', '周期'), v: tx`\(${pl.period}:\ \overline{${pl.block.join(',')}}\)`, tone: 'key' });
        if (pl.neg) items.push({ k: tx`\(p^2-${info.D}q^2=-1\)`, v: tx`\((${pl.neg[0]},\,${pl.neg[1]})\)` });
        items.push({ k: tx`\(p^2-${info.D}q^2=1\)`, v: tx`\((${pl.pos[0]},\,${pl.pos[1]})\)`, tone: 'good' });
      }
      items.push({ k: tx`\(\sup|f_{${n}}-g|\)`, v: tx`\(${sci(sup)}\)` }, { k: tx`\(P(a_{${n + 1}}=1)\)`, v: tx`\(${fmt(p1, 4)}\ \to\ \log_2\tfrac43=${fmt(Math.log2(4 / 3), 4)}\)` });
      ctx.readout(items, info.kind === 'surd'
        ? T(tx`\(\sqrt{${info.D}}\) is a quadratic irrational, and the orbit of its fractional part under \(G\) is periodic, computed here exactly as \((\sqrt{${info.D}}+P)/Q\) with integers \(P,Q\): the cobweb closes after ${info.pl.period} step${info.pl.period > 1 ? 's' : ''}. Lagrange proved that eventually periodic expansions are exactly the quadratic irrationals. The convergent at the end of the period solves Pell's equation: \(${info.pl.pos[0]}^2-${info.D}\cdot${info.pl.pos[1]}^2=1\).`, tx`\(\sqrt{${info.D}}\) は二次無理数で、その小数部分の \(G\) による軌道は周期的です。ここでは整数 \(P,Q\) を使って \((\sqrt{${info.D}}+P)/Q\) の形で厳密に計算していて、クモの巣図は ${info.pl.period} 歩で閉じます。いずれ周期的になる展開がちょうど二次無理数であることは、ラグランジュが証明しました。周期の終わりの近似分数はペル方程式を解きます：\(${info.pl.pos[0]}^2-${info.D}\cdot${info.pl.pos[1]}^2=1\)。`)
        : info.kind === 'rat'
          ? T(tx`\(x_0=${info.tex}\) is rational, so its orbit reaches 0 after ${a.length} step${a.length > 1 ? 's' : ''}: \(G\) maps \(p/q\) to \((q\bmod p)/p\), one step of Euclid's algorithm. Almost every \(x_0\) has an infinite orbit whose digits follow the Gauss–Kuzmin law, as the right panel shows for the bulk.`, tx`\(x_0=${info.tex}\) は有理数なので、軌道は ${a.length} 歩で 0 に達します。\(G\) は \(p/q\) を \((q\bmod p)/p\) に写し、これはユークリッドの互除法の一歩です。ほとんどすべての \(x_0\) は無限の軌道をもち、その数字はガウス・クズミンの法則に従います。右の図はそれを点の集団で示しています。`)
          : T(tx`For \(\pi-3\) no pattern in the digits is known. Almost every number has digit 1 with frequency \(\log_2\tfrac43=41.5\%\) and geometric mean of digits tending to Khinchin's constant 2.685, but this has been proved for no explicit number such as \(\pi\). The right panel shows Kuzmin's theorem: the law of \(x_n\) converges to the Gauss density, the error shrinking by about \(0.3037\) per step.`, tx`\(\pi-3\) の数字には、知られている規則性がありません。ほとんどすべての数で、数字 1 の頻度は \(\log_2\tfrac43=41.5\%\)、数字の幾何平均はヒンチンの定数 2.685 に近づきますが、\(\pi\) のような具体的な数については一つも証明されていません。右の図はクズミンの定理を示しています。\(x_n\) の分布はガウス密度に収束し、誤差は一歩ごとにおよそ \(0.3037\) 倍になります。`));
    },
  };
})();
