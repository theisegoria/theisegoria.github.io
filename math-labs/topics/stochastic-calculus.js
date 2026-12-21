'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const SUPS = '⁻⁰¹²³⁴⁵⁶⁷⁸⁹';
  const fmt = (x, d = 3) => L.fmt(x, d).replace(/×10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/, (_, e) => '\\times10^{' + [...e].map((c) => (c === '⁻' ? '-' : String(SUPS.indexOf(c) - 1))).join('') + '}');
  const LOG10 = Math.log10;

  /* ---------------- models (no DOM) ----------------
   * Brownian paths on [0, 1] refined dyadically from one fine path (2^14 steps), Riemann sums of f'(W) dW evaluated at a
   * point lambda of the way along each chord, Ito's correction, geometric Brownian motion with Euler-Maruyama and Milstein,
   * the Black-Scholes call with its Greeks, and discrete delta hedging.
   */
  function rng(seed) {
    let s = (seed * 2654435761) >>> 0, spare = null;
    const u = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const g = () => { if (spare !== null) { const v = spare; spare = null; return v; } let a = 0; while (a < 1e-12) a = u(); const b = u(), r = Math.sqrt(-2 * Math.log(a)); spare = r * Math.sin(2 * Math.PI * b); return r * Math.cos(2 * Math.PI * b); };
    return { u, g };
  }
  const FN = [
    { f: (x) => x * x, d: (x) => 2 * x, dd: () => 2 },
    { f: (x) => x * x * x, d: (x) => 3 * x * x, dd: (x) => 6 * x },
    { f: Math.exp, d: Math.exp, dd: Math.exp },
    { f: Math.sin, d: Math.cos, dd: (x) => -Math.sin(x) },
  ];
  const MF = 14;
  function fineBM(seed) { const R = rng(seed + 101), n = 2 ** MF, s = Math.sqrt(1 / n), dW = new Float64Array(n); for (let i = 0; i < n; i++) dW[i] = s * R.g(); return dW; }
  function coarse(dW, m) { const n = 2 ** m, st = dW.length / n, W = new Float64Array(n + 1); for (let k = 0; k < n; k++) { let s = 0; for (let j = k * st; j < (k + 1) * st; j++) s += dW[j]; W[k + 1] = W[k] + s; } return W; }
  // S_lambda = sum f'(W_k + lambda dW_k) dW_k, C = (1/2) sum f''(W_k) dt, Q = sum dW_k^2, D = f(W_1) - f(0)
  function itoSums(W, fi, lam, running) {
    const F = FN[fi], n = W.length - 1, dt = 1 / n; let S = 0, S0 = 0, C = 0, Q = 0; const run = running ? { S: [0], S0: [0], C: [0] } : null;
    for (let k = 0; k < n; k++) { const d = W[k + 1] - W[k]; S += F.d(W[k] + lam * d) * d; S0 += F.d(W[k]) * d; C += 0.5 * F.dd(W[k]) * dt; Q += d * d; if (run) { run.S.push(S); run.S0.push(S0); run.C.push(C); } }
    return { S, S0, C, Q, D: F.f(W[n]) - F.f(0), n, run };
  }

  // geometric Brownian motion, S0 = 100 on [0, 1]
  const S0 = 100, GF = 1024;
  function gbmPaths(mu, sig, P, seed) {
    const R = rng(seed), h = 1 / GF, s = Math.sqrt(h), out = [];
    for (let p = 0; p < P; p++) { const dW = new Float64Array(GF); let W = 0; for (let i = 0; i < GF; i++) { dW[i] = s * R.g(); W += dW[i]; } out.push({ dW, WT: W, ST: S0 * Math.exp((mu - sig * sig / 2) + sig * W) }); }
    return out;
  }
  const stepEM = (X, mu, sig, h, d) => X * (1 + mu * h + sig * d);
  const stepMil = (X, mu, sig, h, d) => X * (1 + mu * h + sig * d + 0.5 * sig * sig * (d * d - h));
  function scheme(dW, mu, sig, k, mil, keep) {
    const N = 2 ** k, h = 1 / N, st = dW.length / N, step = mil ? stepMil : stepEM; let X = S0; const xs = keep ? [X] : null;
    for (let n = 0; n < N; n++) { let d = 0; for (let j = n * st; j < (n + 1) * st; j++) d += dW[j]; X = step(X, mu, sig, h, d); if (xs) xs.push(X); }
    return keep ? xs : X;
  }
  function strongErrors(paths, mu, sig) {
    const out = [];
    for (let k = 1; k <= 8; k++) { let e = 0, m = 0; for (const p of paths) { e += Math.abs(scheme(p.dW, mu, sig, k, false) - p.ST); m += Math.abs(scheme(p.dW, mu, sig, k, true) - p.ST); } out.push({ k, em: e / paths.length, mil: m / paths.length, weak: weakEM(mu, k) }); }
    return out;
  }
  const weakEM = (mu, k) => Math.abs(S0 * Math.pow(1 + mu / 2 ** k, 2 ** k) - S0 * Math.exp(mu));
  const lognormPdf = (x, mu, sig) => (x <= 0 ? 0 : Math.exp(-((Math.log(x / S0) - (mu - sig * sig / 2)) ** 2) / (2 * sig * sig)) / (x * sig * Math.sqrt(2 * Math.PI)));

  // standard normal distribution function (Hart's rational approximation, double precision, as in G. West 2005)
  function Phi(x) {
    const a = Math.abs(x); let c;
    if (a > 37) c = 0;
    else {
      const e = Math.exp(-a * a / 2);
      if (a < 7.07106781186547) {
        let b = 3.52624965998911e-02 * a + 0.700383064443688; b = b * a + 6.37396220353165; b = b * a + 33.912866078383; b = b * a + 112.079291497871; b = b * a + 221.213596169931; b = b * a + 220.206867912376; c = e * b;
        b = 8.83883476483184e-02 * a + 1.75566716318264; b = b * a + 16.064177579207; b = b * a + 86.7807322029461; b = b * a + 296.564248779674; b = b * a + 637.333633378831; b = b * a + 793.826512519948; b = b * a + 440.413735824752; c /= b;
      } else { let b = a + 0.65; b = a + 4 / b; b = a + 3 / b; b = a + 2 / b; b = a + 1 / b; c = e / b / 2.506628274631; }
    }
    return x > 0 ? 1 - c : c;
  }
  const npdf = (x) => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
  const KS = 100;
  function bs(S, r, sig, tau, K = KS) {
    if (tau <= 1e-10) return { V: Math.max(S - K, 0), D: S > K ? 1 : S === K ? 0.5 : 0, G: 0, Th: 0, vega: 0, d1: NaN, d2: NaN };
    const st = sig * Math.sqrt(tau), d1 = (Math.log(S / K) + (r + sig * sig / 2) * tau) / st, d2 = d1 - st, df = Math.exp(-r * tau);
    return { V: S * Phi(d1) - K * df * Phi(d2), D: Phi(d1), G: npdf(d1) / (S * st), Th: -S * npdf(d1) * sig / (2 * Math.sqrt(tau)) - r * K * df * Phi(d2), vega: S * npdf(d1) * Math.sqrt(tau), d1, d2 };
  }
  const HF = 256;
  // P paths of the stock with real drift mu on HF fine steps; a short call hedged with Delta shares at N = 2^k dates
  function hedgeSim(sig, r, mu, k, P, seed, keepN = 0) {
    const R = rng(seed), N = 2 ** k, st = HF / N, h = 1 / HF, errs = [], shown = [];
    for (let p = 0; p < P; p++) {
      const keep = p < keepN, Sp = keep ? [S0] : null, Pp = keep ? [0] : null;
      let S = S0, b = bs(S, r, sig, 1), Pi = b.V, Dl = b.D, B = Pi - Dl * S, tLast = 0; if (keep) Pp[0] = Pi;
      for (let j = 1; j <= HF; j++) {
        S *= Math.exp((mu - sig * sig / 2) * h + sig * Math.sqrt(h) * R.g());
        const t = j * h, val = Dl * S + B * Math.exp(r * (t - tLast));
        if (keep) { Sp.push(S); Pp.push(val); }
        if (j % st === 0) { Pi = val; if (j < HF) { Dl = bs(S, r, sig, 1 - t).D; B = Pi - Dl * S; tLast = t; } }
      }
      errs.push(Pi - Math.max(S - KS, 0)); if (keep) shown.push({ S: Sp, Pi: Pp });
    }
    const m = errs.reduce((a, c) => a + c, 0) / P, sd = Math.sqrt(errs.reduce((a, c) => a + (c - m) ** 2, 0) / (P - 1));
    return { errs, mean: m, sd, shown, N };
  }
  const dkSd = (sig, r, N) => Math.sqrt(Math.PI / 4) * bs(S0, r, sig, 1).vega * sig / Math.sqrt(N);
  const M = { rng, FN, MF, fineBM, coarse, itoSums, S0, GF, gbmPaths, stepEM, stepMil, scheme, strongErrors, weakEM, lognormPdf, Phi, npdf, bs, KS, HF, hedgeSim, dkSd };
  (window.LabModels = window.LabModels || {})['stochastic-calculus'] = M;

  /* ================= 1. Ito's lemma on one path ================= */
  const FTEX = [tx`W^2`, tx`W^3`, tx`e^{W}`, tx`\sin W`];
  const FPTEX = [tx`2W`, tx`3W^2`, tx`e^{W}`, tx`\cos W`];
  const FPPTEX = [tx`2`, tx`6W`, tx`e^{W}`, tx`-\sin W`];
  const bmCache = {};
  const getBM = (seed) => (bmCache[seed] ||= fineBM(seed));
  D['sc-ito-lemma'] = {
    render(ctx, v) {
      const fi = clamp(Math.round(v.fn), 0, 3), lam = clamp(v.lam, 0, 1), m = clamp(Math.round(v.m), 2, MF), seed = Math.round(v.seed);
      const dW = getBM(seed), W = coarse(dW, m), R0 = itoSums(W, fi, lam, true), n = R0.n, F = FN[fi];
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      // the path and the evaluation points
      const capA = L.h('p', 'lab-cap', c1);
      L.setText(capA, T(tx`One Brownian path \(W_t\) on \([0,1]\) (gray), sampled at \(n=${n}\) points (blue). ${n <= 32 ? tx`Gold dots mark where \(f'\) is evaluated: a fraction \(\lambda=${fmt(lam, 2)}\) of the way along each chord.` : tx`Refine the mesh no further than \(n=32\) to see the evaluation points.`}`, tx`\([0,1]\) 上のブラウン運動の 1 本の道 \(W_t\)（灰色）を \(n=${n}\) 点（青）で標本化しています。${n <= 32 ? tx`金色の点は \(f'\) を評価する位置で、各弦を \(\lambda=${fmt(lam, 2)}\) の割合だけ進んだところです。` : tx`評価点を見るには、分割を \(n=32\) 以下にしてください。`}`));
      const fine = coarse(dW, 10), wmin = Math.min(...fine), wmax = Math.max(...fine), pad = 0.15 * (wmax - wmin + 0.2);
      const fa = L.fig(c1, { x: [0, 1], y: [wmin - pad, wmax + pad], aspect: 0.42, maxH: 220, xlabel: tx`\(t\)`, ylabel: tx`\(W_t\)` });
      fa.line(Array.from(fine, (w, i) => [i / 1024, w]), { c: 'muted', w: 1, op: 0.8 });
      fa.line(Array.from(W, (w, k) => [k / n, w]), { c: 'c1', w: n <= 64 ? 2 : 1.4 });
      if (n <= 64) W.forEach((w, k) => fa.dot(k / n, w, { c: 'c1', r: 2.6, layer: 'main' }));
      if (n <= 32) for (let k = 0; k < n; k++) fa.dot((k + lam) / n, W[k] + lam * (W[k + 1] - W[k]), { c: 'hl', r: 3.4, layer: 'main' });
      // running sums
      const capB = L.h('p', 'lab-cap', c1);
      L.setText(capB, T(tx`Running totals up to time \(t\) for \(f(W)=${FTEX[fi]}\): the change \(f(W_t)-f(0)\) (black), the Itô sum \(\sum f'(W_{t_k})\Delta W_k\) (blue), the Itô sum plus \(\tfrac12\sum f''(W_{t_k})\Delta t\) (orange, dashed), and the \(\lambda\)-sum (violet).`, tx`\(f(W)=${FTEX[fi]}\) について、時刻 \(t\) までの累計です。変化量 \(f(W_t)-f(0)\)（黒）、伊藤和 \(\sum f'(W_{t_k})\Delta W_k\)（青）、伊藤和に \(\tfrac12\sum f''(W_{t_k})\Delta t\) を加えたもの（オレンジの破線）、\(\lambda\) 和（紫）です。`));
      const ft = Array.from(W, (w) => F.f(w) - F.f(0)), all = [...ft, ...R0.run.S, ...R0.run.S0, ...R0.run.S0.map((s, k) => s + R0.run.C[k])];
      const lo = Math.min(...all), hi = Math.max(...all), pb = 0.12 * (hi - lo + 0.1);
      const fb = L.fig(c1, { x: [0, 1], y: [lo - pb, hi + pb], aspect: 0.46, maxH: 240, xlabel: tx`\(t\)` });
      const tk = (k) => k / n;
      fb.line(R0.run.S.map((s, k) => [tk(k), s]), { c: 'c4', w: 2 });
      fb.line(R0.run.S0.map((s, k) => [tk(k), s]), { c: 'c1', w: 2 });
      fb.line(ft.map((s, k) => [tk(k), s]), { c: 'ink', w: 2.4 });
      fb.line(R0.run.S0.map((s, k) => [tk(k), s + R0.run.C[k]]), { c: 'c2', w: 2.2, dash: '6 4' });
      fb.hline(0, { c: 'muted', w: 1 });
      // S_lambda against lambda
      const capC = L.h('p', 'lab-cap', c2);
      L.setText(capC, T(tx`The whole sum \(S_\lambda=\sum f'\big(W_{t_k}+\lambda\Delta W_k\big)\Delta W_k\) against the evaluation point \(\lambda\) (violet dots), the prediction \(f(W_1)-f(0)+(\lambda-\tfrac12)\int_0^1 f''(W_t)\,dt\) (dashed) and the ordinary chain rule \(f(W_1)-f(0)\) (black). Drag the gold point.`, tx`和全体 \(S_\lambda=\sum f'\big(W_{t_k}+\lambda\Delta W_k\big)\Delta W_k\) を評価点 \(\lambda\) に対して描いたもの（紫の点）、予測 \(f(W_1)-f(0)+(\lambda-\tfrac12)\int_0^1 f''(W_t)\,dt\)（破線）、通常の連鎖律 \(f(W_1)-f(0)\)（黒）です。金色の点をドラッグしてください。`));
      const lams = L.seq(21, (i) => i / 20), Sl = lams.map((l) => itoSums(W, fi, l).S), pred = (l) => R0.D + (l - 0.5) * 2 * R0.C;
      const ys = [...Sl, pred(0), pred(1), R0.D], l2 = Math.min(...ys), h2 = Math.max(...ys), p2 = 0.18 * (h2 - l2 + 0.05);
      const fc = L.fig(c2, { x: [-0.04, 1.04], y: [l2 - p2, h2 + p2], aspect: 0.6, maxH: 270, xlabel: tx`\(\lambda\)`, ylabel: tx`\(S_\lambda\)`, ticksX: [[0, '0'], [0.25, '1/4'], [0.5, '1/2'], [0.75, '3/4'], [1, '1']] });
      fc.line([[0, pred(0)], [1, pred(1)]], { c: 'c4', w: 1.4, dash: '6 4' });
      fc.hline(R0.D, { c: 'ink', w: 1.6 });
      lams.forEach((l, i) => fc.dot(l, Sl[i], { c: 'c4', r: 2.8, layer: 'main' }));
      const yl = l2 - p2;
      fc.text(0, yl, T('Itô', '伊藤'), { small: true, dy: -6, anchor: 'start', layer: 'main' });
      fc.text(0.5, yl, T('Stratonovich', 'ストラトノビッチ'), { small: true, dy: -6, layer: 'main' });
      fc.text(1, yl, T('backward', '後退'), { small: true, dy: -6, anchor: 'end', layer: 'main' });
      fc.handle(lam, R0.S, { c: 'hl', axis: 'x', bounds: [0, 1, l2 - p2, h2 + p2], label: tx`\(\lambda\)`, onDrag: (x) => ctx.set('lam', Math.round(clamp(x, 0, 1) * 20) / 20) });
      // convergence of Ito's formula as the mesh is refined on the same path
      const capD = L.h('p', 'lab-cap', c2);
      L.setText(capD, T(tx`Refining the same path: the error of Itô's formula \(\big|S_0+\tfrac12\sum f''\Delta t-(f(W_1)-f(0))\big|\) (orange) falls like \(n^{-1/2}\) (gray guide); the ordinary chain rule \(|S_0-(f(W_1)-f(0))|\) (blue) does not fall at all.`, tx`同じ道で分割を細かくしたときの誤差です。伊藤の公式の誤差 \(\big|S_0+\tfrac12\sum f''\Delta t-(f(W_1)-f(0))\big|\)（オレンジ）は \(n^{-1/2}\)（灰色の目安線）のように減りますが、通常の連鎖律の誤差 \(|S_0-(f(W_1)-f(0))|\)（青）は減りません。`));
      const rows = L.seq(MF - 1, (i) => { const mm = i + 2, Rm = itoSums(coarse(dW, mm), fi, 0); return { mm, ito: Math.max(Math.abs(Rm.S0 + Rm.C - Rm.D), 1e-9), chain: Math.max(Math.abs(Rm.S0 - Rm.D), 1e-9) }; });
      const lys = rows.flatMap((q) => [LOG10(q.ito), LOG10(q.chain)]), ylo = Math.max(-6, Math.floor(Math.min(...lys))), yhi = Math.ceil(Math.max(...lys) + 0.2);
      const fd = L.fig(c2, { x: [LOG10(3), LOG10(2 ** MF * 1.4)], y: [ylo, yhi], aspect: 0.5, maxH: 220, xlabel: tx`\(n\)`, ylabel: T('error', '誤差'), ticksX: [4, 64, 1024, 16384].map((q) => [LOG10(q), String(q)]), ticksY: L.seq(yhi - ylo + 1, (i) => [ylo + i, ylo + i === 0 ? '1' : '1e' + (ylo + i)]) });
      const g0 = rows[0], ref = (q) => LOG10(g0.ito) - 0.5 * (LOG10(2 ** q) - LOG10(4));
      fd.line([[LOG10(4), ref(2)], [LOG10(2 ** MF), ref(MF)]].map(([a, b]) => [a, clamp(b, ylo, yhi)]), { c: 'muted', w: 1.2, dash: '5 4' });
      fd.line(rows.map((q) => [LOG10(2 ** q.mm), LOG10(q.chain)]), { c: 'c1', w: 1.8 });
      fd.line(rows.map((q) => [LOG10(2 ** q.mm), LOG10(q.ito)]), { c: 'c2', w: 1.8 });
      rows.forEach((q) => { fd.dot(LOG10(2 ** q.mm), LOG10(q.ito), { c: q.mm === m ? 'hl' : 'c2', r: q.mm === m ? 4.5 : 2.4, layer: 'main' }); fd.dot(LOG10(2 ** q.mm), LOG10(q.chain), { c: q.mm === m ? 'hl' : 'c1', r: q.mm === m ? 4.5 : 2.4, layer: 'main' }); });
      L.legend(ctx.host, [{ c: 'ink', label: tx`\(f(W_t)-f(0)\)` }, { c: 'c1', label: T('Itô sum', '伊藤和') }, { c: 'c2', label: T('Itô sum + correction', '伊藤和 + 補正'), dash: true }, { c: 'c4', label: T(tx`\(\lambda\)-sum`, tx`\(\lambda\) 和`) }]);
      const err = R0.S0 + R0.C - R0.D;
      ctx.readout([
        { k: tx`\(f(W_1)-f(0)\)`, v: tx`\(${fmt(R0.D, 4)}\)` },
        { k: T(tx`Itô sum \(\sum f'(W_{t_k})\Delta W_k\)`, tx`伊藤和 \(\sum f'(W_{t_k})\Delta W_k\)`), v: tx`\(${fmt(R0.S0, 4)}\)` },
        { k: T(tx`correction \(\tfrac12\sum f''(W_{t_k})\Delta t\)`, tx`補正 \(\tfrac12\sum f''(W_{t_k})\Delta t\)`), v: tx`\(${fmt(R0.C, 4)}\)` },
        { k: T('error of Itô\'s formula', '伊藤の公式の誤差'), v: tx`\(${fmt(err, 3)}\)`, tone: 'key' },
        { k: tx`\(S_\lambda\ (\lambda=${fmt(lam, 2)})\)`, v: tx`\(${fmt(R0.S, 4)}\)` },
        { k: T(tx`quadratic variation \(\sum(\Delta W_k)^2\)`, tx`2 次変分 \(\sum(\Delta W_k)^2\)`), v: tx`\(${fmt(R0.Q, 4)}\)` },
      ], lam === 0 ? T(tx`At \(\lambda=0\) the integrand is evaluated before the increment is known: this is the Itô integral, a martingale, and it misses the chain rule by exactly half of \(\int f''(W)\,dt\).`, tx`\(\lambda=0\) では増分がわかる前に被積分関数を評価します。これが伊藤積分で、マルチンゲールであり、連鎖律から \(\int f''(W)\,dt\) のちょうど半分だけずれます。`)
        : Math.abs(lam - 0.5) < 1e-9 ? T(tx`At \(\lambda=\tfrac12\) the sum obeys the ordinary chain rule: this is the Stratonovich integral. It is not a martingale, because the integrand peeks halfway into the increment.`, tx`\(\lambda=\tfrac12\) では和が通常の連鎖律に従います。これがストラトノビッチ積分です。被積分関数が増分を半分のぞき見るので、マルチンゲールではありません。`)
        : T(tx`Each step of \(\lambda\) adds \(\lambda f''(W)(\Delta W)^2\approx\lambda f''(W)\,\Delta t\): the sums lie on a line whose slope is \(\int f''(W)\,dt\), not on the horizontal line of ordinary calculus.`, tx`\(\lambda\) を進めるたびに \(\lambda f''(W)(\Delta W)^2\approx\lambda f''(W)\,\Delta t\) が加わります。和は通常の微積分の水平線ではなく、傾き \(\int f''(W)\,dt\) の直線上に並びます。`));
    },
  };

  /* ================= 2. geometric Brownian motion and its schemes ================= */
  const gbmCache = {};
  function gbmData(mu, sig) {
    const key = `${mu}|${sig}`; if (gbmCache[key]) return gbmCache[key];
    const paths = gbmPaths(mu, sig, 400, 2027), err = strongErrors(paths, mu, sig), R = rng(77), term = Float64Array.from({ length: 6000 }, () => S0 * Math.exp((mu - sig * sig / 2) + sig * R.g()));
    const out = { paths, err, term }; const ks = Object.keys(gbmCache); if (ks.length > 12) delete gbmCache[ks[0]]; return (gbmCache[key] = out);
  }
  const termCache = {};
  function schemeTerm(mu, sig, k, mil) {
    const key = `${mu}|${sig}|${k}|${mil}`; if (termCache[key]) return termCache[key];
    const R = rng(91), N = 2 ** k, h = 1 / N, s = Math.sqrt(h), step = mil ? stepMil : stepEM, out = new Float64Array(6000);
    for (let p = 0; p < 6000; p++) { let X = S0; for (let n = 0; n < N; n++) X = step(X, mu, sig, h, s * R.g()); out[p] = X; }
    const ks = Object.keys(termCache); if (ks.length > 12) delete termCache[ks[0]]; return (termCache[key] = out);
  }
  function quant(a, q) { const s = Float64Array.from(a).sort(); return s[Math.min(s.length - 1, Math.floor(q * s.length))]; }
  D['sc-gbm-schemes'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const mu = v.mu, sig = v.sigma, k = clamp(Math.round(v.k), 1, 8), mil = Math.round(v.scheme) === 1, N = 2 ** k;
      const G = gbmData(mu, sig), XT = schemeTerm(mu, sig, k, mil), P0 = G.paths[0], approx = scheme(P0.dW, mu, sig, k, mil, true);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const capA = L.h('p', 'lab-cap', c1), name = mil ? T('Milstein', 'ミルスタイン') : T('Euler–Maruyama', 'オイラー・丸山');
      L.setText(capA, T(tx`Twenty-four exact paths of \(dS=\mu S\,dt+\sigma S\,dW\) from \(S_0=100\) (blue), one of them in bold, and the ${name} approximation of that path with \(N=${N}\) steps driven by the same Brownian increments (orange). Dashed: the mean \(S_0e^{\mu t}\) (black) and the median \(S_0e^{(\mu-\sigma^2/2)t}\) (violet).`, tx`\(S_0=100\) から出発する \(dS=\mu S\,dt+\sigma S\,dW\) の厳密な道 24 本（青）、そのうち 1 本を太線で示し、同じブラウン増分で動かした \(N=${N}\) ステップの${name}近似（オレンジ）を重ねています。破線は平均 \(S_0e^{\mu t}\)（黒）と中央値 \(S_0e^{(\mu-\sigma^2/2)t}\)（紫）です。`));
      const exactPath = (p, upto = GF) => { const out = [[0, S0]]; let W = 0; for (let i = 0; i < upto; i++) { W += p.dW[i]; if ((i + 1) % 4 === 0) out.push([(i + 1) / GF, S0 * Math.exp((mu - sig * sig / 2) * (i + 1) / GF + sig * W)]); } return out; };
      const shown = G.paths.slice(0, 24).map((p) => exactPath(p)), yv = shown.flat().map((q) => q[1]).concat(approx);
      const amin = Math.min(...approx), ylo = amin < 0 ? amin - 5 : Math.min(...yv) * 0.92, yhi = Math.min(Math.max(...yv) * 1.05, quant(G.term, 0.995) * 1.25);
      const fa = L.fig(c1, { x: [0, 1], y: [ylo, yhi], aspect: 0.75, maxH: 400, xlabel: tx`\(t\)`, ylabel: tx`\(S_t\)` });
      fa.line(L.sample(0, 1, 60, (t) => [t, S0 * Math.exp(mu * t)]), { c: 'ink', w: 1.4, dash: '6 4', layer: 'main' });
      fa.line(L.sample(0, 1, 60, (t) => [t, S0 * Math.exp((mu - sig * sig / 2) * t)]), { c: 'c4', w: 1.6, dash: '6 4', layer: 'main' });
      if (ylo < 0) fa.hline(0, { c: 'muted', w: 1, layer: 'main' });
      const clip = (pts, t) => pts.filter((q) => q[0] <= t + 1e-9);
      const draw = (t) => {
        fa.clear('over');
        shown.slice(1).forEach((pts) => fa.line(clip(pts, t).map(([a, b]) => [a, Math.min(b, yhi)]), { c: 'c1', w: 1, op: 0.32, layer: 'over' }));
        fa.line(clip(shown[0], t), { c: 'c1', w: 2.4, layer: 'over' });
        const ap = approx.map((x, n) => [n / N, x]).filter((q) => q[0] <= t + 1e-9);
        fa.line(ap, { c: 'c2', w: 2, layer: 'over' }); if (N <= 32) ap.forEach(([a, b]) => fa.dot(a, b, { c: 'c2', r: 3, layer: 'over' }));
      };
      // terminal distribution
      const capB = L.h('p', 'lab-cap', c2);
      L.setText(capB, T(tx`\(S_1\) for 6000 exact paths (blue bars) against the log-normal density (violet), and the ${name} values \(X_N\) for 6000 paths with \(N=${N}\) (orange outline).`, tx`厳密な道 6000 本の \(S_1\)（青い棒）と対数正規密度（紫）、\(N=${N}\) の${name}法による 6000 本の \(X_N\)（オレンジの枠）です。`));
      const xmax = quant(G.term, 0.99) * 1.1, xmin = Math.min(0, quant(XT, 0.002)), nb = 44, bw = (xmax - xmin) / nb;
      const hist = (a) => { const c = new Array(nb).fill(0); for (const x of a) { const j = Math.floor((x - xmin) / bw); if (j >= 0 && j < nb) c[j]++; } return c.map((q) => q / (a.length * bw)); };
      const h1 = hist(G.term), h2 = hist(XT), pk = Math.max(...h1, ...h2, ...L.sample(Math.max(1, xmin), xmax, 120, (x) => lognormPdf(x, mu, sig)).map((q) => q[1]));
      const tstep = pk > 0.02 ? 0.01 : pk > 0.01 ? 0.005 : 0.002, yt = L.seq(Math.floor((pk * 1.1) / tstep), (i) => [(i + 1) * tstep, ((i + 1) * tstep).toFixed(3)]);
      const fb = L.fig(c2, { x: [xmin, xmax], y: [0, pk * 1.12], aspect: 0.52, maxH: 230, xlabel: tx`\(S_1\)`, ylabel: T('density', '密度'), ticksY: [[0, '0'], ...yt] });
      h1.forEach((c, j) => c && fb.rect(xmin + j * bw, 0, bw, c, { c: 'c1', fill: 'c1', fo: 0.3, w: 0.5 }));
      fb.line(h2.flatMap((c, j) => [[xmin + j * bw, c], [xmin + (j + 1) * bw, c]]), { c: 'c2', w: 1.6 });
      fb.line(L.sample(Math.max(0.5, xmin), xmax, 220, (x) => [x, lognormPdf(x, mu, sig)]), { c: 'c4', w: 2.2 });
      fb.vline(S0 * Math.exp(mu), { c: 'ink', w: 1.2, dash: '5 4' });
      // convergence orders
      const capC = L.h('p', 'lab-cap', c2);
      L.setText(capC, T(tx`Errors against the step \(h=1/N\), both axes logarithmic. Strong error \(\mathbb E|X_N-S_1|\) over 400 shared paths: Euler–Maruyama (orange) has slope \(\tfrac12\), Milstein (teal) slope \(1\). Weak error \(|\mathbb E X_N-\mathbb E S_1|\) of Euler–Maruyama, exact (violet): slope \(1\).`, tx`刻み \(h=1/N\) に対する誤差で、両軸とも対数です。400 本の共通の道での強誤差 \(\mathbb E|X_N-S_1|\) は、オイラー・丸山法（オレンジ）が傾き \(\tfrac12\)、ミルスタイン法（青緑）が傾き \(1\) です。オイラー・丸山法の弱誤差 \(|\mathbb E X_N-\mathbb E S_1|\)（紫、厳密値）は傾き \(1\) です。`));
      const E = G.err, all = E.flatMap((q) => [q.em, q.mil, q.weak]).filter((q) => q > 0).map(LOG10), ylo2 = Math.floor(Math.min(...all)), yhi2 = Math.ceil(Math.max(...all));
      const fc = L.fig(c2, { x: [-8.4 * LOG10(2), -0.6 * LOG10(2)], y: [ylo2, yhi2], aspect: 0.55, maxH: 230, xlabel: tx`\(h\)`, ylabel: T('error', '誤差'), ticksX: [1, 3, 5, 7].map((q) => [-q * LOG10(2), '1/' + 2 ** q]), ticksY: L.seq(yhi2 - ylo2 + 1, (i) => [ylo2 + i, ylo2 + i === 0 ? '1' : ylo2 + i === 1 ? '10' : ylo2 + i === 2 ? '100' : '1e' + (ylo2 + i)]) });
      const X = (kk) => -kk * LOG10(2);
      [['em', 'c2'], ['mil', 'c3'], ['weak', 'c4']].forEach(([f, c]) => { const pts = E.filter((q) => q[f] > 0).map((q) => [X(q.k), LOG10(q[f])]); fc.line(pts, { c, w: 1.8 }); pts.forEach(([a, b], i) => fc.dot(a, b, { c: E[i].k === k && ((f === 'mil') === mil || f === 'weak') ? 'hl' : c, r: E[i].k === k ? 4.4 : 2.6, layer: 'main' })); });
      const g1 = LOG10(E[0].em), g2 = LOG10(E[0].mil);
      fc.line([[X(1), g1 + 0.15], [X(8), g1 + 0.15 - 0.5 * 7 * LOG10(2)]], { c: 'muted', w: 1, dash: '4 4' });
      fc.line([[X(1), g2 - 0.15], [X(8), g2 - 0.15 - 7 * LOG10(2)]].map(([a, b]) => [a, Math.max(b, ylo2)]), { c: 'muted', w: 1, dash: '4 4' });
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`exact \(S_t\)`, tx`厳密解 \(S_t\)`) }, { c: 'c2', label: T('Euler–Maruyama', 'オイラー・丸山法') }, { c: 'c3', label: T('Milstein', 'ミルスタイン法') }, { c: 'c4', label: T('log-normal, median, weak error', '対数正規、中央値、弱誤差') }]);
      const cur = E[k - 1], prev = k > 1 ? E[k - 2] : null, se = mil ? cur.mil : cur.em, mean = G.term.reduce((a, b) => a + b, 0) / G.term.length, neg = XT.filter((x) => x < 0).length / XT.length;
      ctx.readout([
        { k: T(tx`\(\mathbb E S_1=S_0e^{\mu}\), simulated`, tx`\(\mathbb E S_1=S_0e^{\mu}\)、シミュレーション`), v: tx`\(${fmt(S0 * Math.exp(mu), 4)},\ ${fmt(mean, 4)}\)` },
        { k: T(tx`median \(S_0e^{\mu-\sigma^2/2}\)`, tx`中央値 \(S_0e^{\mu-\sigma^2/2}\)`), v: tx`\(${fmt(S0 * Math.exp(mu - sig * sig / 2), 4)}\)` },
        { k: T(tx`strong error, \(N=${N}\)`, tx`強誤差（\(N=${N}\)）`), v: tx`\(${fmt(se, 3)}\)`, tone: 'key' },
        { k: T('ratio to the error at half as many steps', 'ステップ数半分のときとの誤差の比'), v: prev ? tx`\(${fmt((mil ? prev.mil : prev.em) / se, 3)}\)` : '–' },
        { k: T(tx`weak error \(|S_0(1+\mu h)^N-S_0e^{\mu}|\)`, tx`弱誤差 \(|S_0(1+\mu h)^N-S_0e^{\mu}|\)`), v: tx`\(${fmt(cur.weak, 3)}\)` },
        { k: T(tx`share of \(X_N<0\)`, tx`\(X_N<0\) の割合`), v: tx`\(${fmt(100 * neg, 2)}\%\)`, tone: neg > 0 ? 'warn' : undefined },
      ], neg > 0 ? T(tx`With \(\sigma=${fmt(sig, 2)}\) and only \(N=${N}\) steps, a single step \(1+\mu h+\sigma\Delta W\) can be negative: the scheme leaves the positive half-line that the true solution never leaves.`, tx`\(\sigma=${fmt(sig, 2)}\) でステップ数が \(N=${N}\) しかないと、1 ステップの因子 \(1+\mu h+\sigma\Delta W\) が負になりえます。真の解は決して出ない正の半直線から、スキームがはみ出します。`)
        : mil ? T(tx`Milstein adds \(\tfrac12\sigma^2X\big((\Delta W)^2-h\big)\), the Itô correction on each step: halving \(h\) now halves the pathwise error.`, tx`ミルスタイン法は各ステップに伊藤の補正 \(\tfrac12\sigma^2X\big((\Delta W)^2-h\big)\) を加えます。\(h\) を半分にすると道ごとの誤差も半分になります。`)
        : T(tx`Halving \(h\) shrinks the pathwise error of Euler–Maruyama only by about \(\sqrt2\), while its error in the mean halves: strong order \(\tfrac12\), weak order \(1\).`, tx`\(h\) を半分にしても、オイラー・丸山法の道ごとの誤差はおよそ \(\sqrt2\) 分の 1 にしかならず、平均の誤差は半分になります。強収束の次数は \(\tfrac12\)、弱収束の次数は \(1\) です。`));
      const DUR = 6;
      draw(1);
      st.anim = L.animator(ctx.host, (dt, t) => { if (t >= DUR) { draw(1); return false; } draw(t / DUR); return true; }, { autoplay: false, once: true, initialT: DUR, duration: DUR, playLabel: T('Grow the paths', '道を伸ばす') });
    },
  };

  /* ================= 3. Black-Scholes: the price surface and delta hedging (3D) ================= */
  const SLO = 20, SHI = 220, X3 = (S) => (S - 120) / 45, Y3 = (t) => (t - 0.5) * 3, Z3 = (V) => V / 45;
  const hedgeCache = {};
  function hedgeData(sig, r, mu, k) { const key = `${sig}|${r}|${mu}|${k}`; if (hedgeCache[key]) return hedgeCache[key]; const H = hedgeSim(sig, r, mu, k, 800, 4242, 20); const ks = Object.keys(hedgeCache); if (ks.length > 10) delete hedgeCache[ks[0]]; return (hedgeCache[key] = H); }
  function bsPanels(st, ctx, v, H) {
    const sig = v.sigma, r = v.r, S = v.spot, t = v.t, tau = 1 - t, B = bs(S, r, sig, tau), pi = clamp(Math.round(v.path), 1, 20) - 1, P = H.shown[pi];
    st.g1.replaceChildren(); st.g2.replaceChildren(); st.g3.replaceChildren();
    // slice at time t
    const f1 = L.fig(st.g1, { x: [40, 180], y: [-3, 85], aspect: 0.5, maxH: 220, xlabel: tx`\(S\)`, ylabel: tx`\(V\)` });
    f1.line([[40, 0], [KS, 0], [180, 80]], { c: 'ink', w: 1.4, dash: '5 4' });
    f1.line(L.sample(40, 180, 160, (s) => [s, bs(s, r, sig, tau).V]), { c: 'c1', w: 2.4 });
    const dS = 22; f1.line([[S - dS, B.V - B.D * dS], [S + dS, B.V + B.D * dS]], { c: 'c4', w: 2 });
    f1.handle(S, B.V, { c: 'hl', axis: 'x', bounds: [40, 180, -3, 85], label: tx`\(S\)`, onDrag: (x) => ctx.set('spot', Math.round(clamp(x, 40, 180))) });
    // the hedge along one path
    const vals = P.S.map((s, j) => bs(s, r, sig, 1 - j / HF).V), lo = Math.min(...vals, ...P.Pi), hi = Math.max(...vals, ...P.Pi), pd = 0.1 * (hi - lo + 1);
    const f2 = L.fig(st.g2, { x: [0, 1], y: [lo - pd, hi + pd], aspect: 0.45, maxH: 190, xlabel: tx`\(t\)` });
    f2.line(vals.map((q, j) => [j / HF, q]), { c: 'c1', w: 2.2 });
    f2.line(P.Pi.map((q, j) => [j / HF, q]), { c: 'c2', w: 1.6 });
    for (let i = 1; i < H.N && H.N <= 32; i++) f2.vline(i / H.N, { c: 'muted', w: 0.6, op: 0.5, layer: 'under' });
    // histogram of final hedge errors
    const sdk = dkSd(sig, r, H.N), W = Math.max(4 * sdk, 0.5), nb = 40, bw = (2 * W) / nb, c = new Array(nb).fill(0);
    for (const e of H.errs) { const j = Math.floor((e + W) / bw); if (j >= 0 && j < nb) c[j]++; }
    const dens = c.map((q) => q / (H.errs.length * bw)), pk = Math.max(...dens, npdf(0) / sdk);
    const f3 = L.fig(st.g3, { x: [-W, W], y: [0, pk * 1.12], aspect: 0.42, maxH: 180, xlabel: T(tx`hedge error \(\Pi_T-(S_T-K)^+\)`, tx`ヘッジ誤差 \(\Pi_T-(S_T-K)^+\)`) });
    dens.forEach((q, j) => q && f3.rect(-W + j * bw, 0, bw, q, { c: 'c2', fill: 'c2', fo: 0.32, w: 0.5 }));
    f3.line(L.sample(-W, W, 160, (x) => [x, npdf(x / sdk) / sdk]), { c: 'c4', w: 2 });
    f3.vline(0, { c: 'ink', w: 1, dash: '4 4' });
    return B;
  }
  D['sc-black-scholes'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, k = clamp(Math.round(v.k), 2, 8), H = hedgeData(v.sigma, v.r, v.mu, k);
      st.v = v; st.H = H;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap0 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap1 = L.h('p', 'lab-cap', st.c2); st.g1 = L.h('div', '', st.c2);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const N = H.N;
      L.setText(st.cap0, T(tx`The call price \(V(S,t)\) for strike \(K=100\) and expiry \(T=1\), over the stock price \(S\) and time \(t\), shaded by the delta \(\Delta=\partial V/\partial S\) from 0 (blue) to 1 (gold). At \(t=T\) it is the payoff \((S-K)^+\) (black). The orange curve is one simulated stock path riding on the surface. Drag the gold point.`, tx`行使価格 \(K=100\)、満期 \(T=1\) のコール価格 \(V(S,t)\) を、株価 \(S\) と時刻 \(t\) の上に描き、デルタ \(\Delta=\partial V/\partial S\) で 0（青）から 1（金色）まで色分けしています。\(t=T\) ではペイオフ \((S-K)^+\)（黒）です。オレンジの曲線はシミュレーションした株価の道で、曲面の上をたどります。金色の点をドラッグしてください。`));
      L.setText(st.cap1, T(tx`The slice at \(t=${fmt(v.t, 2)}\) with the payoff (dashed) and the tangent of slope \(\Delta\) at \(S\) (violet): the number of shares that replicates the option. Drag the gold point.`, tx`\(t=${fmt(v.t, 2)}\) での断面とペイオフ（破線）、\(S\) での傾き \(\Delta\) の接線（紫）です。この傾きがオプションを複製する株数です。金色の点をドラッグしてください。`));
      L.setText(st.cap2, T(tx`Along path ${Math.round(v.path)}: the option value \(V(S_t,t)\) (blue) and the hedge portfolio \(\Pi_t\) (orange), rebalanced ${N} times (gray lines when few).`, tx`道 ${Math.round(v.path)} に沿った、オプションの価値 \(V(S_t,t)\)（青）と、${N} 回組み替えるヘッジのポートフォリオ \(\Pi_t\)（オレンジ）です。灰色の線は組み替えの時刻です（回数が少ないとき）。`));
      L.setText(st.cap3, T(tx`Final hedge errors over 800 paths with \(N=${N}\), against a normal curve of the Derman–Kamal width \(\sqrt{\pi/4}\,\sigma\,\mathcal V/\sqrt N\) (violet), where \(\mathcal V\) is the vega.`, tx`\(N=${N}\) のときの 800 本の道での最終的なヘッジ誤差と、ダーマン・カマルの幅 \(\sqrt{\pi/4}\,\sigma\,\mathcal V/\sqrt N\) の正規曲線（紫）です。\(\mathcal V\) はベガです。`));
      const B = bsPanels(st, ctx, v, H);
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', label: T(tx`price \(V\)`, tx`価格 \(V\)`) }, { c: 'c4', label: T(tx`delta tangent, normal curve`, tx`デルタの接線、正規曲線`) }, { c: 'c2', label: T('stock path, hedge portfolio', '株価の道、ヘッジのポートフォリオ') }, { c: 'ink', label: T('payoff', 'ペイオフ'), dash: true }]);
      const S = v.spot, tau = 1 - v.t, res = B.Th + 0.5 * v.sigma ** 2 * S * S * B.G + v.r * S * B.D - v.r * B.V;
      ctx.readout([
        { k: tx`\(V(S,t)\)`, v: tx`\(${fmt(B.V, 4)}\)`, tone: 'key' },
        { k: tx`\(\Delta,\ \Gamma\)`, v: tx`\(${fmt(B.D, 4)},\ ${fmt(B.G, 4)}\)` },
        { k: tx`\(\Theta=\partial V/\partial t\)`, v: tx`\(${fmt(B.Th, 4)}\)` },
        { k: T(tx`PDE residual \(\Theta+\tfrac12\sigma^2S^2\Gamma+rS\Delta-rV\)`, tx`方程式の残差 \(\Theta+\tfrac12\sigma^2S^2\Gamma+rS\Delta-rV\)`), v: tx`\(${fmt(Math.abs(res) < 1e-9 ? 0 : res, 3)}\)` },
        { k: T(tx`hedge error: mean, sd (\(N=${N}\))`, tx`ヘッジ誤差：平均、標準偏差（\(N=${N}\)）`), v: tx`\(${fmt(H.mean, 3)},\ ${fmt(H.sd, 3)}\)` },
        { k: T('Derman–Kamal estimate', 'ダーマン・カマルの推定'), v: tx`\(${fmt(dkSd(v.sigma, v.r, N), 3)}\)` },
      ], T(tx`The drift \(\mu=${fmt(v.mu, 2)}\) of the stock appears nowhere in \(V\): the hedge removes it. Four times as many rebalances halve the spread of the hedge error. Here \(\tau=T-t=${fmt(tau, 2)}\).`, tx`株のドリフト \(\mu=${fmt(v.mu, 2)}\) は \(V\) のどこにも現れません。ヘッジが打ち消すからです。組み替えを 4 倍にすると、ヘッジ誤差の広がりは半分になります。ここで \(\tau=T-t=${fmt(tau, 2)}\) です。`));
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.95 : 0.8, maxH: 520, camera: [-3.6, -7.2, 5.2], target: [0.4, 0.1, 0.9], fov: 33,
        label: T('3D surface of the Black–Scholes call price over stock price and time, with the payoff at expiry and a simulated stock path on the surface. Drag the gold point to choose the stock price and time.', '株価と時刻の上に描いたブラック・ショールズのコール価格の 3D 曲面です。満期のペイオフと、曲面上のシミュレーションした株価の道を示します。金色の点をドラッグして株価と時刻を選んでください。'),
        init(S3) {
          st.flat = false;
          const fr = [[X3(SLO), Y3(0), 0], [X3(SHI), Y3(0), 0], [X3(SHI), Y3(1), 0], [X3(SLO), Y3(1), 0]];
          S3.lines([[fr[0], fr[1]], [fr[1], fr[2]], [fr[2], fr[3]], [fr[3], fr[0]], [[X3(KS), Y3(0), 0], [X3(KS), Y3(1), 0]], [[X3(SLO), Y3(1), 0], [X3(SLO), Y3(1), Z3(100)]]], { c: 'muted', opacity: 0.7 });
          S3.label(tx`\(S\)`, [X3(SHI) + 0.15, Y3(0) - 0.1, 0], { c: 'muted' }); S3.label(tx`\(t\)`, [X3(SLO) - 0.15, Y3(1) + 0.15, 0], { c: 'muted' });
          S3.label(tx`\(V\)`, [X3(SLO), Y3(1), Z3(100) + 0.12], { c: 'muted' }); S3.label(tx`\(K\)`, [X3(KS), Y3(0) - 0.18, 0], { c: 'muted', small: true });
          S3.label(tx`\(t=T\)`, [X3(175), Y3(1) + 0.1, Z3(75) + 0.1], { c: 'muted', small: true });
          st.surf = S3.surface((u, w) => [X3(u), Y3(w), 0], { u: [SLO, SHI], v: [0, 1], nu: 110, nv: 56, c: 'c1', rough: 0.42, colour: () => S3.cmap.seq(0.5), wire: true, wireEvery: 11, wireEveryV: 8 });
          st.pay = S3.tube([[X3(SLO), Y3(1), 0], [X3(KS), Y3(1), 0], [X3(SHI), Y3(1), Z3(SHI - KS)]], { c: 'ink', r: 0.022 });
          st.path = S3.tube([[0, 0, 0], [0.1, 0, 0]], { c: 'c2', r: 0.034 });
          st.tan = S3.tube([[0, 0, 0], [0.1, 0, 0]], { c: 'c4', r: 0.02 });
          st.h = S3.handle([0, 0, 0], { c: 'hl', r: 0.085, plane: [[0, 0, 1], [0, 0, 0]], onDrag: (q) => {
            const Sx = Math.round(clamp(120 + 45 * q.x, 40, 180)), tt = Math.round(clamp(q.y / 3 + 0.5, 0, 0.95) * 100) / 100;
            ctx.set('spot', Sx, true); ctx.set('t', tt);
            return [X3(Sx), Y3(tt), Z3(bs(Sx, st.v.r, st.v.sigma, 1 - tt).V) + 0.02];
          } });
          S3.settle?.(3000);
        },
        update(S3) {
          const vv = st.v, sig = vv.sigma, r = vv.r, key = `${sig}|${r}`;
          if (st.skey !== key) {
            st.skey = key;
            st.surf.update((u, w) => [X3(u), Y3(w), Z3(bs(u, r, sig, 1 - w).V)], (u, w) => S3.cmap.seq(0.08 + 0.84 * bs(u, r, sig, 1 - w).D));
          }
          const P = st.H.shown[clamp(Math.round(vv.path), 1, 20) - 1], pts = [];
          for (let j = 0; j <= HF; j++) { const s = P.S[j]; if (s < SLO || s > SHI) break; pts.push([X3(s), Y3(j / HF), Z3(bs(s, r, sig, 1 - j / HF).V) + 0.035]); }
          st.path.update(pts);
          const S = vv.spot, tt = vv.t, B = bs(S, r, sig, 1 - tt), z = Z3(B.V) + 0.02, dS = 25;
          st.tan.update([[X3(S - dS), Y3(tt), Z3(B.V - B.D * dS) + 0.02], [X3(S + dS), Y3(tt), Z3(B.V + B.D * dS) + 0.02]]);
          st.h.at([X3(S), Y3(tt), z]);
          S3.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const vv = st.v, f = L.fig(st.v3, { x: [40, 180], y: [0, 1], aspect: 0.8, maxH: 380, xlabel: tx`\(S\)`, ylabel: tx`\(t\)` });
          f.raster((s, t) => clamp(bs(s, vv.r, vv.sigma, 1 - t).V / 80, 0, 1), { cmap: 'seq', res: 4 });
          const P = st.H.shown[clamp(Math.round(vv.path), 1, 20) - 1];
          f.line(P.S.map((s, j) => [clamp(s, 40, 180), j / HF]), { c: 'c2', w: 2 });
          f.dot(vv.spot, vv.t, { c: 'hl', r: 6 });
        },
      });
    },
  };
})();
