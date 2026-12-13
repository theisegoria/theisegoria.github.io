'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const lg = Math.log10, LN10 = Math.LN10, PI = Math.PI;
  // a number written for TeX (ASCII minus, trailing zeros trimmed)
  const tn = (x, d = 2) => {
    if (x === Infinity) return tx`\infty`;
    if (x === -Infinity) return tx`-\infty`;
    let s = Math.abs(x).toFixed(d);
    if (s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, '');
    return (x < 0 && +s !== 0 ? '-' : '') + s;
  };
  const iv = (a, b, open = true) => tx`\(${open || !Number.isFinite(a) ? '(' : '['}${tn(a)},\,${tn(b)}${open || !Number.isFinite(b) ? ')' : ']'}\)`;

  /* ---------------- models (no DOM) ---------------- */

  /* 1. Picard iteration for y' = f(t, y), y(0) = y0 on [0, T]:
   *   phi_0 = y0,  phi_{k+1}(t) = y0 + int_0^t f(s, phi_k(s)) ds.
   * The integral is taken on a uniform grid, step by step with the three-point rule
   * int_{t_{i-1}}^{t_i} g = h(5g_{i-1} + 8g_i - g_{i+1})/12 (exact for quadratics; the last step uses the mirror rule).
   * Each f is globally Lipschitz in y on [0, T] x R with constant L(T), so (by induction)
   *   |phi_{k+1} - phi_k|(t) <= d_0 (Lt)^k / k!,  d_0 = sup |phi_1 - phi_0|,
   * and in the weighted norm |u|_lambda = sup e^{-lambda t}|u(t)| the Picard map has constant L/lambda (1/2 for lambda = 2L). */
  const PF = [
    { f: (t, y) => y, L: () => 1, exact: (t, y0) => y0 * Math.exp(t) },
    { f: (t, y) => -2 * t * y, L: (Tm) => 2 * Tm, exact: (t, y0) => y0 * Math.exp(-t * t) },
    { f: (t, y) => Math.sin(y) + Math.cos(t), L: () => 1, exact: null },
  ];
  function cumInt(g, h, y0) {
    const N = g.length - 1, q = new Float64Array(N + 1);
    q[0] = y0;
    for (let i = 1; i <= N; i++) {
      const s = i < N ? 5 * g[i - 1] + 8 * g[i] - g[i + 1] : -g[i - 2] + 8 * g[i - 1] + 5 * g[i];
      q[i] = q[i - 1] + (h * s) / 12;
    }
    return q;
  }
  function picardStep(mode, y0, ts, phi, h) {
    const f = PF[mode].f, g = new Float64Array(ts.length);
    for (let i = 0; i < ts.length; i++) g[i] = f(ts[i], phi[i]);
    return cumInt(g, h, y0);
  }
  function picard(mode, y0, Tm, K, N = 600) {
    const h = Tm / N, ts = Float64Array.from({ length: N + 1 }, (_, i) => i * h);
    const its = [new Float64Array(N + 1).fill(y0)];
    for (let k = 0; k < K; k++) its.push(picardStep(mode, y0, ts, its[k], h));
    return { ts, its, h };
  }
  function supDiff(a, b, w) {
    let m = 0;
    for (let i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i] - b[i]) * (w ? w[i] : 1));
    return m;
  }
  function picardLimit(mode, y0, ts, h, start) {
    let p = start;
    for (let k = 0; k < 400; k++) {
      const q = picardStep(mode, y0, ts, p, h), d = supDiff(p, q);
      p = q;
      if (d < 1e-14 * (1 + Math.abs(p[p.length - 1]))) break;
    }
    return p;
  }
  const factBound = (d0, LT, k) => { let b = d0; for (let j = 1; j <= k; j++) b *= LT / j; return b; };
  const runMemo = new Map();
  function picardRun(mode, y0, Tm, K = 12) {
    const key = `${mode}|${y0}|${Tm}|${K}`;
    if (runMemo.has(key)) return runMemo.get(key);
    const P = picard(mode, y0, Tm, K), Lc = PF[mode].L(Tm), lam = 2 * Lc;
    const lim = picardLimit(mode, y0, P.ts, P.h, P.its[K]);
    const w = P.ts.map((t) => Math.exp(-lam * t));
    const d = [], dl = [], e = [];
    for (let k = 0; k < K; k++) { d.push(supDiff(P.its[k + 1], P.its[k])); dl.push(supDiff(P.its[k + 1], P.its[k], w)); }
    for (let k = 0; k <= K; k++) e.push(supDiff(P.its[k], lim));
    const out = { ts: P.ts, its: P.its, h: P.h, lim, d, dl, e, L: Lc, lam };
    if (runMemo.size > 60) runMemo.clear();
    runMemo.set(key, out);
    return out;
  }

  /* 2. y' = |y|^alpha. For alpha < 1 (k = 1 - alpha, beta = 1/k) the right side is continuous but not Lipschitz at 0, and
   *   up_b(t) = (k(t - b))^beta for t > b, 0 before;   dn_a(t) = -(k(a - t))^beta for t < a, 0 after
   * are solutions for every a, b. Every solution is up_b + dn_a with a <= b: it arrives at 0 at time a, rests on [a, b],
   * and leaves at time b (a = -inf or b = +inf allowed). The time to climb from 0 to y is int_0^y ds/s^alpha = y^k/k,
   * finite exactly when alpha < 1 (Osgood's test). For alpha >= 1, f is locally Lipschitz and the solution is unique:
   * y0 e^{+-(t - t0)} for alpha = 1, and for alpha > 1 (m = alpha - 1) |y|^{-m} moves linearly, so positive solutions blow up. */
  const nuF = (al, y) => Math.pow(Math.abs(y), al);
  const upB = (al, b) => { const k = 1 - al, be = 1 / k; return (t) => (t > b ? Math.pow(k * (t - b), be) : 0); };
  const dnA = (al, a) => { const k = 1 - al, be = 1 / k; return (t) => (t < a ? -Math.pow(k * (a - t), be) : 0); };
  const restMember = (al, a, b) => { const u = upB(al, b), d = dnA(al, a); return (t) => u(t) + d(t); };
  const escapeTime = (al, y) => (al < 1 ? Math.pow(Math.abs(y), 1 - al) / (1 - al) : Infinity);
  // the rest interval [a, b] of the member through (t0, y0) chosen by the free time c
  function restOf(al, t0, y0, c) {
    if (y0 > 0) { const b = t0 - escapeTime(al, y0); return [Math.min(c, b), b]; }
    if (y0 < 0) { const a = t0 + escapeTime(al, y0); return [a, Math.max(c, a)]; }
    return c >= t0 ? [-Infinity, c] : [c, Infinity];
  }
  // lower and upper envelopes of all solutions through (t0, y0) (the Peano funnel), alpha < 1
  function funnel(al, t0, y0) {
    if (y0 > 0) { const b = t0 - escapeTime(al, y0); return [restMember(al, b, b), restMember(al, -Infinity, b)]; }
    if (y0 < 0) { const a = t0 + escapeTime(al, y0); return [restMember(al, a, Infinity), restMember(al, a, a)]; }
    return [restMember(al, t0, Infinity), restMember(al, -Infinity, t0)];
  }
  // the unique solution for alpha >= 1 (NaN outside its maximal interval)
  function lipSol(al, t0, y0) {
    if (y0 === 0) return () => 0;
    if (Math.abs(al - 1) < 1e-9) return (t) => y0 * Math.exp(Math.sign(y0) * (t - t0));
    const m = al - 1, s = Math.sign(y0), u0 = Math.pow(Math.abs(y0), -m);
    return (t) => { const w = u0 - s * m * (t - t0); return w > 0 ? s * Math.pow(w, -1 / m) : NaN; };
  }
  // for alpha > 1: the finite end of the maximal interval (forward for y0 > 0, backward for y0 < 0)
  const blowTime = (al, t0, y0) => (al <= 1 || y0 === 0 ? NaN : t0 + Math.sign(y0) * Math.pow(Math.abs(y0), 1 - al) / (al - 1));
  const nuSol = (al, t0, y0, c) => (al >= 1 - 1e-9 ? lipSol(al, t0, y0) : (([a, b]) => restMember(al, a, b))(restOf(al, t0, y0, c)));

  /* 3. Blow-up and Gronwall. Three autonomous equations with explicit solutions through (0, y0):
   *   y' = y^2:      y = y0/(1 - y0 t)                 (blows up at t = 1/y0)
   *   y' = 1 + y^2:  y = tan(t + arctan y0)            (maximal interval of length pi)
   *   y' = -y^3:     y = y0/sqrt(1 + 2 y0^2 t)          (global forward, blows up backward at -1/(2 y0^2))
   * On the band |y| <= B, f is Lipschitz with constant L(B) = sup|f'|, and Gronwall's inequality gives
   *   |y_b(t) - y_a(t)| <= |y_b(0) - y_a(0)| e^{L t}  while both solutions stay in the band. */
  const BU = [
    { f: (y) => y * y, fy: (y) => 2 * y, sol: (t, y0) => y0 / (1 - y0 * t),
      life: (y0) => (y0 > 0 ? [-Infinity, 1 / y0] : y0 < 0 ? [1 / y0, Infinity] : [-Infinity, Infinity]),
      Lb: (B) => 2 * B, exit: (y0, B) => (y0 > 0 ? 1 / y0 - 1 / B : Infinity) },
    { f: (y) => 1 + y * y, fy: (y) => 2 * y, sol: (t, y0) => Math.tan(t + Math.atan(y0)),
      life: (y0) => [-PI / 2 - Math.atan(y0), PI / 2 - Math.atan(y0)],
      Lb: (B) => 2 * B, exit: (y0, B) => Math.atan(B) - Math.atan(y0) },
    { f: (y) => -y * y * y, fy: (y) => -3 * y * y, sol: (t, y0) => y0 / Math.sqrt(1 + 2 * y0 * y0 * t),
      life: (y0) => (y0 === 0 ? [-Infinity, Infinity] : [-1 / (2 * y0 * y0), Infinity]),
      Lb: (B) => 3 * B * B, exit: () => Infinity },
  ];
  const buAt = (mode, t, y0) => { const [a, b] = BU[mode].life(y0); return t > a && t < b ? BU[mode].sol(t, y0) : NaN; };
  // first time t >= 0 at which the solution leaves the band |y| <= B (0 if it starts outside)
  const exitTime = (mode, y0, B) => (Math.abs(y0) > B ? 0 : BU[mode].exit(y0, B));
  const sep = (mode, ya, yb, t) => Math.abs(buAt(mode, t, yb) - buAt(mode, t, ya));
  function gronwall(mode, ya, yb, B, tmax = 3) {
    const tau = Math.min(tmax, exitTime(mode, ya, B), exitTime(mode, yb, B)), Lc = BU[mode].Lb(B), d0 = Math.abs(yb - ya);
    return { tau, L: Lc, d0, bound: (t) => d0 * Math.exp(Lc * t) };
  }

  const M = { PF, cumInt, picard, picardStep, picardLimit, picardRun, supDiff, factBound, nuF, upB, dnA, restMember, escapeTime, restOf, funnel, lipSol, blowTime, nuSol, BU, buAt, exitTime, sep, gronwall };
  (window.LabModels = window.LabModels || {})['ode-existence'] = M;

  /* ================= 1. Picard iteration: successive approximations and the contraction ================= */
  D['oe-picard'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const mode = clamp(Math.round(v.mode), 0, 2), y0 = clamp(Math.round(v.y0 * 20) / 20, -1.5, 1.5);
      const Tm = clamp(Math.round(v.T * 20) / 20, 0.25, 3), n = clamp(Math.round(v.n), 0, 12), K = 12;
      const R = picardRun(mode, y0, Tm, K), LT = R.L * Tm, N = R.ts.length - 1;
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), [
        T(tx`For \(y'=y\), \(y(0)=y_0\) the iterates are the Taylor polynomials \(\varphi_k(t)=y_0\sum_{j\le k}t^j/j!\) of the solution \(y_0e^t\) (dashed). Grey: earlier iterates. Orange: the gap between \(\varphi_k\) and the solution, with its largest value, the sup-norm distance. Drag the gold point to change \(y_0\) and the orange one to change \(T\).`,
          tx`\(y'=y\)、\(y(0)=y_0\) では、反復は解 \(y_0e^t\)（破線）のテイラー多項式 \(\varphi_k(t)=y_0\sum_{j\le k}t^j/j!\) になります。灰色はそれ以前の反復です。オレンジは \(\varphi_k\) と解のすき間で、その最大値が上限ノルムでの距離です。金色の点で \(y_0\) を、オレンジの点で \(T\) を変えられます。`),
        T(tx`For \(y'=-2ty\) the iterates are the Taylor polynomials of \(y_0e^{-t^2}\) (dashed). The Lipschitz constant on \([0,T]\) is \(L=2T\), so on a long interval the early iterates overshoot far off the figure before the factorial in the error bound wins. Drag the gold point to change \(y_0\) and the orange one to change \(T\).`,
          tx`\(y'=-2ty\) では、反復は \(y_0e^{-t^2}\)（破線）のテイラー多項式になります。\([0,T]\) でのリプシッツ定数は \(L=2T\) なので、長い区間では初めのうちの反復が図の外まで大きく行き過ぎ、その後で誤差の上界の階乗が勝ちます。金色の点で \(y_0\) を、オレンジの点で \(T\) を変えられます。`),
        T(tx`\(y'=\sin y+\cos t\) is nonlinear and has no closed-form solution: the dashed curve is the limit of the iteration itself, the fixed point of the Picard map. Here \(|\partial f/\partial y|=|\cos y|\le1\), so \(L=1\). Drag the gold point to change \(y_0\) and the orange one to change \(T\).`,
          tx`\(y'=\sin y+\cos t\) は非線形で、解を式で書くことはできません。破線は反復そのものの極限、つまりピカール写像の不動点です。ここでは \(|\partial f/\partial y|=|\cos y|\le1\) なので \(L=1\) です。金色の点で \(y_0\) を、オレンジの点で \(T\) を変えられます。`),
      ][mode]);
      // vertical range: the solution, widened for the iterates shown but not without limit
      let sl = Math.min(y0, ...R.lim), sh = Math.max(y0, ...R.lim);
      const s0 = Math.max(sh - sl, 0.6);
      let lo = sl, hi = sh;
      for (let k = 0; k <= n; k++) for (const y of R.its[k]) { lo = Math.min(lo, y); hi = Math.max(hi, y); }
      lo = Math.max(lo, sl - 0.9 * s0); hi = Math.min(hi, sh + 0.9 * s0);
      if (y0 >= 0) lo = Math.min(lo, -0.25); if (y0 <= 0) hi = Math.max(hi, 0.25);
      const pad = 0.08 * (hi - lo); lo -= pad; hi += pad;
      const big = 20 * (hi - lo);
      const pts = (arr) => Array.from(arr, (y, i) => [R.ts[i], clamp(y, lo - big, hi + big)]);
      const f = L.fig(c1, { x: [0, 3], y: [lo, hi], aspect: 0.72, maxH: 400, xlabel: tx`\(t\)`, ylabel: tx`\(y\)` });
      if (Tm < 3) f.rect(Tm, lo, 3 - Tm, hi - lo, { c: 'muted', fo: 0.1, nostroke: true, layer: 'under' });
      f.line(pts(R.lim), { c: 'ink', w: 1.8, dash: '7 4', layer: 'under' });

      const draw = (kk) => {
        f.clear('main'); f.clear('over');
        const above = R.its[kk][N] > R.lim[N];
        f.text(Tm, clamp(R.lim[N], lo, hi), tx`\(y\)`, { anchor: 'start', dx: 6, dy: above ? 14 : -6, small: true });
        for (let k = 0; k < kk; k++) f.line(pts(R.its[k]), { c: 'muted', w: 1.1, op: 0.3 + (0.5 * (k + 1)) / (kk + 1) });
        const cur = R.its[kk], up = pts(cur), dn = pts(R.lim).reverse();
        f.poly([...up, ...dn], { c: 'c2', fo: 0.15, w: 0.01 });
        f.line(up, { c: 'c1', w: 2.6 });
        let im = 0, best = -1;
        cur.forEach((y, i) => { const e = Math.abs(y - R.lim[i]); if (e > best) { best = e; im = i; } });
        const tm = R.ts[im];
        if (best > 0.004 * (hi - lo)) {
          const ya = clamp(cur[im], lo, hi), yb = clamp(R.lim[im], lo, hi);
          f.seg([tm, ya], [tm, yb], { c: 'c2', w: 2.6 });
        }
        // the value of the sup norm, written where no curve runs: beyond T if there is room, else in the emptier corner
        const endUp = R.lim[N] > (lo + hi) / 2, txt = tx`\(\|\varphi_{${kk}}-y\|_\infty=${tn(best, best < 0.01 ? 4 : 3)}\)`;
        if (Tm <= 2.1) f.text(Tm + 0.12, endUp ? lo + 0.28 * (hi - lo) : hi - 0.22 * (hi - lo), txt, { anchor: 'start', small: true, c: 'c2' });
        else f.text(0.12, R.lim[0] > (lo + hi) / 2 ? lo + 0.12 * (hi - lo) : hi - 0.1 * (hi - lo), txt, { anchor: 'start', small: true, c: 'c2' });
        const ye = cur[N];
        if (ye > lo && ye < hi && Math.abs(ye - R.lim[N]) > 0.07 * (hi - lo)) f.text(Tm, ye, tx`\(\varphi_{${kk}}\)`, { anchor: 'start', dx: 6, dy: above ? -6 : 14, small: true, c: 'c1' });
        return best;
      };
      f.handle(0, y0, { c: 'hl', axis: 'y', bounds: [0, 0, Math.max(-1.5, lo), Math.min(1.5, hi)], label: T('initial value y0', '初期値 y0'), onDrag: (x, y) => ctx.set('y0', clamp(Math.round(y * 20) / 20, -1.5, 1.5)) });
      f.handle(Tm, lo + 0.06 * (hi - lo), { c: 'c2', axis: 'x', bounds: [0.25, 3, lo, hi], label: T('interval length T', '区間の長さ T'), onDrag: (x) => ctx.set('T', clamp(Math.round(x * 20) / 20, 0.25, 3)) });

      // right: the size of each step, three ways
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The steps \(d_k=\|\varphi_{k+1}-\varphi_k\|_\infty\) on a logarithmic scale (blue) stay under the bound \(d_0(LT)^k/k!\) (orange, dashed): they always converge, even when \(LT\ge1\). Violet: the same steps in the weighted norm \(\|u\|_\lambda=\sup_t e^{-\lambda t}|u(t)|\) with \(\lambda=2L\), where the Picard map is a contraction with constant \(\tfrac12\) on every interval (dashed: \(2^{-k}\)).`,
        tx`ステップの大きさ \(d_k=\|\varphi_{k+1}-\varphi_k\|_\infty\)（青）を対数目盛で示します。いつも上界 \(d_0(LT)^k/k!\)（オレンジの破線）の下にあり、\(LT\ge1\) でも収束します。紫は \(\lambda=2L\) とした重みつきノルム \(\|u\|_\lambda=\sup_t e^{-\lambda t}|u(t)|\) で測った同じステップで、このノルムではどの区間でもピカール写像は定数 \(\tfrac12\) の縮小写像です（破線は \(2^{-k}\)）。`));
      const ks = Array.from({ length: K }, (_, k) => k);
      const LD = ks.map((k) => (R.d[k] > 0 ? lg(R.d[k]) : NaN)), LB = ks.map((k) => (R.d[0] > 0 ? lg(factBound(R.d[0], LT, k)) : NaN));
      const LW = ks.map((k) => (R.dl[k] > 0 ? lg(R.dl[k]) : NaN)), LWB = ks.map((k) => (R.dl[0] > 0 ? lg(R.dl[0]) - k * Math.log10(2) : NaN));
      const fin = [...LD, ...LB, ...LW, ...LWB].filter(Number.isFinite);
      let g = null;
      if (fin.length) {
        const ylo = Math.max(-15.5, Math.min(...fin) - 0.5), yhi = Math.max(...fin) + 0.6;
        g = L.fig(c2, { x: [-0.5, K - 0.5], y: [ylo, yhi], aspect: 0.72, maxH: 400, xlabel: tx`\(k\)`, ylabel: tx`\(\log_{10}d_k\)` });
        const ser = (arr) => ks.map((k) => [k, arr[k]]).filter((p) => Number.isFinite(p[1]) && p[1] > ylo - 3);
        g.line(ser(LB), { c: 'c2', w: 1.6, dash: '6 4' });
        g.line(ser(LWB), { c: 'c4', w: 1.2, dash: '3 3' });
        g.line(ser(LW), { c: 'c4', w: 1.4 });
        ser(LW).forEach(([k, y]) => g.dot(k, y, { c: 'c4', r: 3, layer: 'main' }));
        g.line(ser(LD), { c: 'c1', w: 2 });
        ser(LD).forEach(([k, y]) => g.dot(k, y, { c: 'c1', r: 3.6, hollow: k >= n, layer: 'main' }));
      } else {
        L.setText(L.h('p', 'lab-cap', c2), T(tx`With \(y_0=0\) the constant \(\varphi_0=0\) already solves the equation: every step is zero.`, tx`\(y_0=0\) では定数 \(\varphi_0=0\) がすでに方程式の解で、ステップはすべて 0 です。`));
      }
      L.legend(ctx.host, [
        { c: 'c1', label: T(tx`iterate \(\varphi_k\); steps \(d_k\)`, tx`反復 \(\varphi_k\)、ステップ \(d_k\)`) },
        { c: 'ink', dash: true, label: T(tx`solution \(y=\lim\varphi_k\)`, tx`解 \(y=\lim\varphi_k\)`) },
        { c: 'c2', label: T(tx`gap \(|\varphi_k-y|\); bound \(d_0(LT)^k/k!\)`, tx`すき間 \(|\varphi_k-y|\)、上界 \(d_0(LT)^k/k!\)`) },
        { c: 'c4', label: T(tx`steps in the norm \(\|\cdot\|_{2L}\)`, tx`ノルム \(\|\cdot\|_{2L}\) でのステップ`) },
      ]);

      let shown = -1;
      const mark = (kk) => {
        if (!g) return;
        g.clear('over');
        if (kk < K && Number.isFinite(LD[kk])) g.dot(kk, LD[kk], { c: 'hl', r: 5.5, layer: 'over' });
      };
      ctx.state.anim = L.animator(c1, (dt, t, lab) => {
        const kk = Math.min(n, Math.floor(t * 1.4));
        if (kk !== shown) { draw(kk); mark(kk); shown = kk; }
        L.setText(lab, tx`\(k=${kk}\)`);
        return t * 1.4 < n + 1;
      }, { initialT: 1e6, once: true, playLabel: T('Iterate', '反復する') });

      const contr = LT < 1;
      const items = [
        { k: tx`\(L\)`, v: fmt(R.L, 3) },
        { k: tx`\(LT\)`, v: fmt(LT, 3), tone: contr ? 'good' : 'warn' },
        { k: tx`\(\|\varphi_{${n}}-y\|_\infty\)`, v: fmt(R.e[n], 3), tone: 'key' },
        { k: T(tx`bound \(d_0(LT)^{${n}}/${n}!\)`, tx`上界 \(d_0(LT)^{${n}}/${n}!\)`), v: fmt(factBound(R.d[0], LT, n), 3) },
      ];
      if (n >= 1 && n < K && R.d[n - 1] > 0) items.push({ k: tx`\(d_{${n}}/d_{${n - 1}}\)`, v: fmt(R.d[n] / R.d[n - 1], 3) });
      ctx.readout(items, contr
        ? T(tx`Here \(LT<1\), so the Picard map is a contraction of \(C[0,T]\) in the sup norm and Banach's theorem applies directly: the steps shrink at least by the factor \(LT\).`, tx`ここでは \(LT<1\) なので、ピカール写像は上限ノルムで \(C[0,T]\) の縮小写像になり、バナッハの定理がそのまま使えます。ステップは少なくとも \(LT\) 倍ずつ小さくなります。`)
        : T(tx`Here \(LT\ge1\): in the sup norm the Picard map need not be a contraction, yet the steps still fall, eventually faster than any geometric rate, because the \(k\)-th iterate of the map is a contraction with constant \((LT)^k/k!\).`, tx`ここでは \(LT\ge1\) で、上限ノルムではピカール写像が縮小写像とは限りません。それでもステップは小さくなり、やがてどの等比数列よりも速く減ります。写像を \(k\) 回合成したものが定数 \((LT)^k/k!\) の縮小写像だからです。`));
    },
  };

  /* ================= 2. Non-uniqueness: y' = |y|^alpha and Osgood's test ================= */
  const NT = Array.from({ length: 721 }, (_, i) => -3 + i / 120);
  // pieces of a curve that are finite and near the view (so blow-ups break the line)
  function runs(fn, ts, cap) {
    const out = []; let cur = [];
    for (const t of ts) {
      const y = fn(t);
      if (Number.isFinite(y) && Math.abs(y) < cap) cur.push([t, y]);
      else { if (cur.length > 1) out.push(cur); cur = []; }
    }
    if (cur.length > 1) out.push(cur);
    return out;
  }
  D['oe-nonunique'] = {
    render(ctx, v) {
      const al = Math.round(clamp(v.alpha, 0.25, 1.5) * 100) / 100, t0 = clamp(v.t0, -2, 2), yr = clamp(v.y0, -1.5, 1.5);
      const y0 = Math.abs(yr) < 1e-9 ? 0 : yr, c = clamp(v.c, -3, 3), uniq = al >= 1 - 1e-9;
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), uniq
        ? T(tx`With \(\alpha\ge1\) the right side \(|y|^\alpha\) is Lipschitz near every point, and exactly one solution passes through the gold point. ${al > 1 ? tx`For \(\alpha>1\) the positive solutions blow up in finite time.` : tx`For \(\alpha=1\) it is \(y_0e^{t-t_0}\) above the axis and \(y_0e^{t_0-t}\) below it, and through a point of the axis only \(y\equiv0\).`} Drag the gold point.`,
          tx`\(\alpha\ge1\) では右辺 \(|y|^\alpha\) はどの点の近くでもリプシッツ連続で、金色の点を通る解はちょうど一つです。${al > 1 ? tx`\(\alpha>1\) では正の解が有限時間で爆発します。` : tx`\(\alpha=1\) では解は軸より上で \(y_0e^{t-t_0}\)、下で \(y_0e^{t_0-t}\) となり、軸上の点を通る解は \(y\equiv0\) だけです。`}金色の点をドラッグしてください。`)
        : T(tx`Every curve here solves \(y'=|y|^\alpha\) through the gold point: it may rest on the axis for any length of time (orange) and leave it at any moment. The teal funnel is the set swept by all of them. Drag the gold point, and the orange one to choose where the blue solution leaves or reaches the axis.`,
          tx`ここにある曲線はどれも金色の点を通る \(y'=|y|^\alpha\) の解です。軸の上に好きなだけとどまり（オレンジ）、好きな時刻に離れることができます。青緑のじょうごは、それらすべてが通る範囲です。金色の点をドラッグし、オレンジの点で青い解が軸を離れる時刻、または軸に着く時刻を選んでください。`));
      const f = L.fig(c1, { x: [-3, 3], y: [-2, 2], aspect: 0.7, maxH: 420, xlabel: tx`\(t\)`, ylabel: tx`\(y\)` });
      f.field((t, y) => [1, nuF(al, y)], { n: 17, c: 'muted' });
      const cap = 2.6;
      let rest = null;
      if (!uniq) {
        const [lo, hi] = funnel(al, t0, y0);
        const P = NT.map((t) => [t, clamp(lo(t), -cap, cap)]), Q = NT.map((t) => [t, clamp(hi(t), -cap, cap)]).reverse();
        f.poly([...P, ...Q], { c: 'c3', fo: 0.22, w: 0.01, layer: 'under' });
        for (let cc = -3; cc <= 3.001; cc += 0.5) for (const r of runs(nuSol(al, t0, y0, cc), NT, cap)) f.line(r, { c: 'muted', w: 1, op: 0.6 });
        rest = restOf(al, t0, y0, c);
      }
      for (const r of runs(nuSol(al, t0, y0, c), NT, cap)) f.line(r, { c: 'c1', w: 2.6 });
      if (rest) {
        const a = Math.max(rest[0], -3), b = Math.min(rest[1], 3);
        if (b - a > 0.02) {
          f.seg([a, 0], [b, 0], { c: 'c2', w: 4.5 });
          f.text((a + b) / 2, 0, tx`\(y\equiv0\)`, { dy: 18, small: true, c: 'c2' });
        }
        const free = y0 > 0 ? rest[0] : y0 < 0 ? rest[1] : c >= t0 ? rest[1] : rest[0];
        f.handle(clamp(free, -3, 3), 0, { c: 'c2', axis: 'x', bounds: [-3, 3, 0, 0], label: T('time c of leaving or reaching the axis', '軸を離れる、または軸に着く時刻 c'), onDrag: (x) => ctx.set('c', clamp(Math.round(x * 20) / 20, -3, 3)) });
      }
      if (uniq && al > 1 && y0 !== 0) { const tb = blowTime(al, t0, y0); if (tb > -3 && tb < 3) f.vline(tb, { c: 'c2', w: 1.4, dash: '5 4' }); }
      f.handle(t0, y0, { c: 'hl', bounds: [-2, 2, -1.5, 1.5], label: T('initial point (t0, y0)', '初期点 (t0, y0)'), onDrag: (x, y) => { ctx.set('t0', clamp(Math.round(x * 20) / 20, -2, 2), true); ctx.set('y0', clamp(Math.round(y * 20) / 20, -1.5, 1.5)); } });

      // right: Osgood's test, the time needed to climb from 0 to y*
      const ys = y0 !== 0 ? Math.abs(y0) : 1, area = escapeTime(al, ys);
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Osgood's test. A solution needs time \(dy/f(y)\) to climb through \(dy\), so leaving \(0\) and reaching \(y^*=${tn(ys)}\) takes the area under \(1/f(y)=y^{-\alpha}\) from \(0\) to \(y^*\). It is finite exactly when \(\alpha<1\); then a solution can leave the axis at any moment, and uniqueness fails. Dashed: the borderline \(1/y\).`,
        tx`オズグッドの判定法です。解が \(dy\) だけ上がるには時間 \(dy/f(y)\) がかかるので、\(0\) を離れて \(y^*=${tn(ys)}\) に達するまでの時間は、\(1/f(y)=y^{-\alpha}\) の \(0\) から \(y^*\) までの面積です。これが有限になるのはちょうど \(\alpha<1\) のときで、そのとき解はいつでも軸を離れることができ、一意性が成り立ちません。破線は境目の \(1/y\) です。`));
      const G = L.fig(c2, { x: [0, 1.6], y: [0, 6], aspect: 0.7, maxH: 420, xlabel: tx`\(y\)`, ylabel: tx`\(1/f(y)\)` });
      const gy = Array.from({ length: 401 }, (_, i) => 1e-4 + 1.6 * (i / 400) ** 2);
      const ap = gy.filter((y) => y <= ys).map((y) => [y, Math.min(9, Math.pow(y, -al))]);
      ap.push([ys, Math.pow(ys, -al)]);
      G.area(ap, { c: uniq ? 'c2' : 'c3', fo: 0.32, base: 0 });
      G.line(gy.map((y) => [y, Math.min(9, 1 / y)]), { c: 'muted', w: 1.2, dash: '5 4' });
      G.line(gy.map((y) => [y, Math.min(9, Math.pow(y, -al))]), { c: 'c1', w: 2.4 });
      G.vline(ys, { c: 'hl', w: 1.4, dash: '3 3' });
      G.text(ys < 0.8 ? 1.15 : 0.62, 5.2, uniq ? tx`\(\int_0^{y^*}\frac{dy}{y^{${tn(al)}}}=\infty\)` : tx`\(\int_0^{y^*}\frac{dy}{y^{${tn(al)}}}=${tn(area, 3)}\)`, { c: uniq ? 'c2' : 'c3' });
      L.legend(ctx.host, [
        { c: 'c1', label: T(tx`a solution through \((t_0,y_0)\); \(1/f\)`, tx`\((t_0,y_0)\) を通る解、\(1/f\)`) },
        { c: 'muted', label: T('other solutions through the same point', '同じ点を通るほかの解') },
        { c: 'c3', kind: 'fill', label: T(tx`Peano funnel; finite climbing time`, tx`ペアノのじょうご、有限の上昇時間`) },
        { c: 'c2', label: T(tx`resting on \(y=0\); blow-up`, tx`\(y=0\) にとどまる部分、爆発`) },
      ]);
      const items = [
        { k: T(tx`solutions through \((t_0,y_0)\)`, tx`\((t_0,y_0)\) を通る解`), v: uniq ? T('exactly one', 'ちょうど一つ') : T('infinitely many', '無数'), tone: uniq ? 'good' : 'warn' },
        { k: T(tx`\(|f(y)-f(0)|/|y|\) at \(y=10^{-4}\)`, tx`\(y=10^{-4}\) での \(|f(y)-f(0)|/|y|\)`), v: fmt(Math.pow(1e-4, al - 1), 3), tone: al < 1 ? 'warn' : 'good' },
        { k: T(tx`time from \(0\) to \(y^*\)`, tx`\(0\) から \(y^*\) までの時間`), v: uniq ? tx`\(\infty\)` : fmt(area, 3), tone: 'key' },
      ];
      if (rest) items.push({ k: T('rest interval on the axis', '軸にとどまる区間'), v: iv(rest[0], rest[1], false) });
      if (uniq && al > 1 && y0 !== 0) items.push({ k: T('blow-up time', '爆発の時刻'), v: fmt(blowTime(al, t0, y0), 3) });
      ctx.readout(items, uniq
        ? T(tx`The difference quotient of \(f\) at \(0\) stays bounded, so the Picard–Lindelöf theorem applies and the solution through each point is unique, as long as it exists.`, tx`\(0\) での \(f\) の差分商は有界なので、ピカール・リンデレフの定理が使え、各点を通る解は存在する限り一意です。`)
        : T(tx`\(f\) is continuous, so Peano's theorem gives existence, but its difference quotient at \(0\) is unbounded. A solution reaching the axis may stay there and leave again after any delay; Kneser's theorem says the cross-sections of the funnel are always intervals.`, tx`\(f\) は連続なのでペアノの定理により解は存在しますが、\(0\) での差分商は有界ではありません。軸に着いた解はそこにとどまり、好きなだけ遅れてからまた離れることができます。クネーザーの定理によれば、じょうごの各時刻での断面はいつも区間です。`));
    },
  };

  /* ================= 3. Blow-up, the maximal interval, and Gronwall's bound ================= */
  const BNAME = [tx`\(y'=y^2\)`, tx`\(y'=1+y^2\)`, tx`\(y'=-y^3\)`];
  D['oe-blowup'] = {
    render(ctx, v) {
      const mode = clamp(Math.round(v.mode), 0, 2), ya = clamp(v.ya, -2, 2), yb = clamp(v.yb, -2, 2), B = clamp(Math.round(v.B * 10) / 10, 0.5, 4);
      const E = BU[mode], Gr = gronwall(mode, ya, yb, B);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), [
        T(tx`\(y'=y^2\): every positive solution \(y_0/(1-y_0t)\) leaves every bounded set and blows up at \(t=1/y_0\), although \(f\) is smooth everywhere. Teal: the band \(|y|\le B\) on which \(f\) is Lipschitz with \(L=2B\). Drag the two initial values and the band's edge.`, tx`\(y'=y^2\)：正の解 \(y_0/(1-y_0t)\) は、\(f\) がいたるところ滑らかなのに、どんな有界集合からも出て \(t=1/y_0\) で爆発します。青緑は \(f\) がリプシッツ定数 \(L=2B\) をもつ帯 \(|y|\le B\) です。二つの初期値と帯の縁をドラッグしてください。`),
        T(tx`\(y'=1+y^2\): every solution \(\tan(t+\arctan y_0)\) lives on an interval of length exactly \(\pi\) and blows up at both ends. Teal: the band \(|y|\le B\), where \(L=2B\). Drag the two initial values and the band's edge.`, tx`\(y'=1+y^2\)：解 \(\tan(t+\arctan y_0)\) はどれもちょうど長さ \(\pi\) の区間で生き、両端で爆発します。青緑は \(L=2B\) となる帯 \(|y|\le B\) です。二つの初期値と帯の縁をドラッグしてください。`),
        T(tx`\(y'=-y^3\): solutions \(y_0/\sqrt{1+2y_0^2t}\) shrink, so they exist for all \(t\ge0\), while backward in time they blow up at \(-1/(2y_0^2)\). Teal: the band \(|y|\le B\), where \(L=3B^2\). Drag the two initial values and the band's edge.`, tx`\(y'=-y^3\)：解 \(y_0/\sqrt{1+2y_0^2t}\) は小さくなっていくので、すべての \(t\ge0\) で存在しますが、時間をさかのぼると \(-1/(2y_0^2)\) で爆発します。青緑は \(L=3B^2\) となる帯 \(|y|\le B\) です。二つの初期値と帯の縁をドラッグしてください。`),
      ][mode]);
      const f = L.fig(c1, { x: [-3, 3], y: [-4, 4], aspect: 0.74, maxH: 430, xlabel: tx`\(t\)`, ylabel: tx`\(y\)` });
      f.rect(-3, -B, 6, 2 * B, { c: 'c3', fo: 0.1, nostroke: true, layer: 'under' });
      f.seg([-3, B], [3, B], { c: 'c3', w: 1.2, dash: '5 4', layer: 'under' });
      f.seg([-3, -B], [3, -B], { c: 'c3', w: 1.2, dash: '5 4', layer: 'under' });
      f.field((t, y) => [1, E.f(y)], { n: 15, c: 'muted' });
      const TT = Array.from({ length: 1201 }, (_, i) => -3 + i / 200);
      const draw = (y0, col) => {
        const [a, b] = E.life(y0);
        const ts = TT.filter((t) => t > a && t < b);
        for (const s of [a, b]) if (Number.isFinite(s) && s > -3 && s < 3) {
          // sample densely next to a blow-up so the curve reaches the frame
          for (let j = 1; j <= 40; j++) ts.push(s + (s === a ? 1 : -1) * Math.pow(10, -0.1 * j));
        }
        ts.sort((p, q) => p - q);
        for (const r of runs((t) => E.sol(t, y0), ts, 40)) f.line(r, { c: col, w: 2.5 });
        return [a, b];
      };
      const la = draw(ya, 'c1'), lb = draw(yb, 'c4');
      const ends = [];
      for (const s of [...la, ...lb]) if (Number.isFinite(s) && s > -3 && s < 3 && !ends.some((e) => Math.abs(e - s) < 1e-9)) ends.push(s);
      ends.forEach((s) => f.vline(s, { c: 'c2', w: 1.4, dash: '5 4' }));
      if (Number.isFinite(la[1]) && la[1] < 3 && la[1] > -3) f.text(la[1], -3.55, T('blow-up', '爆発'), { anchor: la[1] > 1.8 ? 'end' : 'start', dx: la[1] > 1.8 ? -6 : 6, small: true, c: 'c2' });
      for (const [y0, col] of [[ya, 'c1'], [yb, 'c4']]) {
        const te = exitTime(mode, y0, B);
        if (te > 0 && te < 3) f.dot(te, Math.sign(E.sol(te, y0)) * B, { c: 'hl', r: 4.5 });
      }
      f.handle(0, ya, { c: 'c1', axis: 'y', bounds: [0, 0, -2, 2], label: T('first initial value', '一つ目の初期値'), onDrag: (x, y) => ctx.set('ya', clamp(Math.round(y * 20) / 20, -2, 2)) });
      f.handle(0, yb, { c: 'c4', axis: 'y', bounds: [0, 0, -2, 2], label: T('second initial value', '二つ目の初期値'), onDrag: (x, y) => ctx.set('yb', clamp(Math.round(y * 20) / 20, -2, 2)) });
      f.handle(-2.6, B, { c: 'c3', axis: 'y', bounds: [-2.6, -2.6, 0.5, 4], label: T('band half-width B', '帯の半幅 B'), onDrag: (x, y) => ctx.set('B', clamp(Math.round(y * 10) / 10, 0.5, 4)) });

      // right: the separation against Gronwall's bound
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The gap \(|y_b(t)-y_a(t)|\) for \(t\ge0\) on a logarithmic scale (blue) against Grönwall's bound \(|y_b(0)-y_a(0)|e^{Lt}\) (orange, dashed). The bound is valid up to \(\tau\), the first time a solution leaves the band; beyond it (grey) the constant \(L\) no longer applies.`,
        tx`\(t\ge0\) でのずれ \(|y_b(t)-y_a(t)|\)（青）を対数目盛で、グロンウォールの上界 \(|y_b(0)-y_a(0)|e^{Lt}\)（オレンジの破線）と比べます。上界が成り立つのは、どちらかの解が帯を出る最初の時刻 \(\tau\) までです。その先（灰色）では定数 \(L\) は使えません。`));
      const tEnd = Math.min(3, la[1], lb[1]);
      let rd = null;
      if (Gr.d0 > 0) {
        const tg = Array.from({ length: 601 }, (_, i) => (tEnd * i) / 600).filter((t) => t < tEnd);
        const data = tg.map((t) => [t, lg(sep(mode, ya, yb, t))]).filter((p) => Number.isFinite(p[1]));
        const bt = Array.from({ length: 121 }, (_, i) => (Gr.tau * i) / 120), bd = bt.map((t) => [t, lg(Gr.d0) + (Gr.L * t) / LN10]);
        const vals = data.map((p) => p[1]), ymin = Math.min(...vals, lg(Gr.d0)) - 0.6;
        const ymax = Math.min(Math.max(...vals, ...(Gr.tau > 0 ? bd.map((p) => p[1]) : [])), ymin + 9) + 0.5;
        const g = L.fig(c2, { x: [0, 3], y: [ymin, ymax], aspect: 0.74, maxH: 430, xlabel: tx`\(t\)`, ylabel: tx`\(\log_{10}|y_b-y_a|\)` });
        if (Gr.tau < 3) g.rect(Gr.tau, ymin, 3 - Gr.tau, ymax - ymin, { c: 'muted', fo: 0.12, nostroke: true, layer: 'under' });
        if (Gr.tau > 0) g.line(bd, { c: 'c2', w: 1.8, dash: '6 4' });
        g.line(data.filter((p) => p[1] < ymax + 3), { c: 'c1', w: 2.4 });
        if (Gr.tau < 3) {
          g.vline(Gr.tau, { c: 'hl', w: 1.4, dash: '3 3' });
          g.text(Gr.tau, ymin + 0.06 * (ymax - ymin), tx`\(\tau\)`, { anchor: Gr.tau > 2.6 ? 'end' : 'start', dx: Gr.tau > 2.6 ? -6 : 6, small: true });
        }
        if (tEnd < 3) g.vline(tEnd, { c: 'c2', w: 1.2, dash: '5 4' });
        const tq = Math.min(Gr.tau, tEnd - 1e-9);
        if (tq > 0) rd = { t: tq, act: sep(mode, ya, yb, tq), bnd: Gr.bound(tq) };
      } else {
        L.setText(L.h('p', 'lab-cap', c2), T('The two initial values coincide, so the two solutions are the same: move one of them.', '二つの初期値が一致しているので、二つの解は同じです。どちらかを動かしてください。'));
      }
      L.legend(ctx.host, [
        { c: 'c1', label: T(tx`solution \(y_a\); the gap \(|y_b-y_a|\)`, tx`解 \(y_a\)、ずれ \(|y_b-y_a|\)`) },
        { c: 'c4', label: T(tx`solution \(y_b\)`, tx`解 \(y_b\)`) },
        { c: 'c3', kind: 'fill', label: T(tx`band \(|y|\le B\)`, tx`帯 \(|y|\le B\)`) },
        { c: 'c2', dash: true, label: T(tx`blow-up times; bound \(|y_b(0)-y_a(0)|e^{Lt}\)`, tx`爆発の時刻、上界 \(|y_b(0)-y_a(0)|e^{Lt}\)`) },
      ]);
      const items = [
        { k: T(tx`maximal interval of \(y_a\)`, tx`\(y_a\) の最大存在区間`), v: iv(la[0], la[1]), tone: Number.isFinite(la[1]) ? 'warn' : 'good' },
        { k: T(tx`maximal interval of \(y_b\)`, tx`\(y_b\) の最大存在区間`), v: iv(lb[0], lb[1]) },
        { k: T(tx`\(L\) on the band`, tx`帯での \(L\)`), v: fmt(Gr.L, 3) },
        { k: tx`\(\tau\)`, v: Gr.tau >= 3 ? T(tx`\(\ge3\)`, tx`\(\ge3\)`) : fmt(Gr.tau, 3) },
      ];
      if (rd) items.push({ k: T(tx`gap at \(t=${tn(rd.t)}\): actual, bound`, tx`\(t=${tn(rd.t)}\) でのずれ：実際、上界`), v: `${fmt(rd.act, 3)}, ${fmt(rd.bnd, 3)}`, tone: 'key' });
      ctx.readout(items, [
        T(tx`On \([0,\tau]\) both solutions stay in the band, and Grönwall's inequality caps their gap by \(e^{Lt}\). The cap is not about smoothness: \(f\) is smooth, yet a solution that exists only up to a finite time must leave every band, so the constant \(L\) is used up before the blow-up.`, tx`\([0,\tau]\) では二つの解は帯の中にあり、グロンウォールの不等式がずれを \(e^{Lt}\) 倍で抑えます。これは滑らかさの問題ではありません。\(f\) は滑らかですが、有限の時刻までしか存在しない解はどの帯からも出ていくので、爆発の前に定数 \(L\) は使えなくなります。`),
        T(tx`The maximal interval is \((-\pi/2-\arctan y_0,\ \pi/2-\arctan y_0)\): its length \(\pi\) does not depend on \(y_0\). Leaving the band is the only way a solution can stop existing.`, tx`最大存在区間は \((-\pi/2-\arctan y_0,\ \pi/2-\arctan y_0)\) で、長さ \(\pi\) は \(y_0\) によりません。解が存在しなくなるのは、帯から出ていくときだけです。`),
        T(tx`Here the gap shrinks: \(f\) is decreasing, so solutions draw together, and Grönwall's \(e^{Lt}\) is very pessimistic. Since \(|y|\) only decreases forward in time, no solution can leave a band, and the solution exists for all \(t\ge0\).`, tx`ここではずれは小さくなります。\(f\) が減少関数なので解どうしは近づき、グロンウォールの \(e^{Lt}\) は非常に悲観的です。時間とともに \(|y|\) は減るだけなので、どの解も帯から出られず、すべての \(t\ge0\) で存在します。`),
      ][mode]);
    },
  };
})();
