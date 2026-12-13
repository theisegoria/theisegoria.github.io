'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, LN10 = Math.LN10;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const lg = (x) => Math.log10(x);

  /* ---------------- models (no DOM) ---------------- */

  /* 1. Dini's theorem. Three sequences f_n -> f, with error e_n(x) = |f_n(x) - f(x)|.
   *  family 0: sqrt(x^2 + 1/n) -> |x| on [-1, 1]: decreasing in n, compact domain, continuous limit (Dini applies)
   *  family 1: x^n -> 0 on [0, b]: compact for b < 1; b = 1 stands for the half-open [0, 1), which is not compact
   *  family 2: n x e^{-n x} -> 0 on [0, 1]: compact, continuous limit, but not monotone in n
   * N_eps(x) = the least N with e_n(x) < eps for every n >= N (the pointwise answer to eps at x). */
  const DF = [
    { f: (n, x) => Math.sqrt(x * x + 1 / n), lim: (x) => Math.abs(x) },
    { f: (n, x) => Math.pow(x, n), lim: () => 0 },
    { f: (n, x) => n * x * Math.exp(-n * x), lim: () => 0 },
  ];
  const diniErr = (fam, n, x) => Math.abs(DF[fam].f(n, x) - DF[fam].lim(x));
  // the two roots of t e^{-t} = eps when 0 < eps < 1/e: t_lo in (0, 1) and t_hi > 1
  const rootMemo = new Map();
  function teRoots(eps) {
    if (rootMemo.has(eps)) return rootMemo.get(eps);
    const g = (t) => t * Math.exp(-t) - eps;
    let a = 0, b = 1;
    for (let i = 0; i < 90; i++) { const m = (a + b) / 2; if (g(m) < 0) a = m; else b = m; }
    const lo = (a + b) / 2;
    a = 1; b = 2; while (g(b) > 0) b *= 2;
    for (let i = 0; i < 110; i++) { const m = (a + b) / 2; if (g(m) > 0) a = m; else b = m; }
    const out = [lo, (a + b) / 2];
    if (rootMemo.size > 400) rootMemo.clear();
    rootMemo.set(eps, out);
    return out;
  }
  function diniN(fam, eps, x) {
    if (fam === 0) return Math.floor(1 / (eps * (2 * Math.abs(x) + eps)) + 1e-9) + 1;   // e_n < eps iff n > 1/(eps(2|x| + eps))
    if (fam === 1) {
      if (x < eps) return 1;
      if (x >= 1) return Infinity;
      return Math.floor(Math.log(eps) / Math.log(x) + 1e-9) + 1;                     // x^n < eps iff n > ln eps / ln x
    }
    if (x <= 0 || eps > 1 / Math.E) return 1;
    const [lo, hi] = teRoots(eps), m = Math.floor(hi / x);                               // n x e^{-nx} >= eps iff lo <= n x <= hi
    return m >= 1 && m * x >= lo ? m + 1 : 1;
  }
  // sup over the domain of e_n (family 1 on [0, 1) has supremum 1, not attained)
  function diniSup(fam, n, b = 1) {
    if (fam === 0) return 1 / Math.sqrt(n);
    if (fam === 1) return b < 1 ? Math.pow(b, n) : 1;
    return 1 / Math.E;
  }
  // the least N that works for every x at once: sup_x N_eps(x), or Infinity when the convergence is not uniform
  function diniUniformN(fam, eps, b = 1) {
    if (fam === 0) return diniN(0, eps, 0);
    if (fam === 1) return b < 1 ? diniN(1, eps, b) : Infinity;
    return eps > 1 / Math.E ? 1 : Infinity;
  }

  /* 2. The Weierstrass M-test on discs in the complex plane. S_n(z) = sum_{k0 <= k <= n} c_k z^k.
   * On |z| <= r every term after the n-th has |c_k z^k| <= |c_k| r^k, so sup_{|z| <= r} |f - S_n| <= M_n(r) = sum_{k > n} |c_k| r^k.
   * For these four series the terms all point the same way at one point of the circle (z = r, or z = -r for log(1 + z)),
   * so the bound is attained there. */
  const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const cdiv = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
  const clog = (a) => [Math.log(Math.hypot(a[0], a[1])), Math.atan2(a[1], a[0])];
  const cexp = (a) => { const e = Math.exp(a[0]); return [e * Math.cos(a[1]), e * Math.sin(a[1])]; };
  // sum_{k >= 1} z^k / (k(k + 1)) = 1 + (1 - z) log(1 - z) / z, continuous on the closed unit disc (value 1 at z = 1)
  function kk1f(z) {
    if (Math.hypot(z[0], z[1]) < 0.3) {
      let re = 0, im = 0, p = [1, 0];
      for (let k = 1; k <= 80; k++) { p = cmul(p, z); re += p[0] / (k * (k + 1)); im += p[1] / (k * (k + 1)); }
      return [re, im];
    }
    const w = [1 - z[0], -z[1]];
    if (Math.hypot(w[0], w[1]) < 1e-15) return [1, 0];
    const t = cdiv(cmul(w, clog(w)), z);
    return [1 + t[0], t[1]];
  }
  const factCoef = (k) => { let c = 1; for (let i = 2; i <= k; i++) c /= i; return c; };
  const SER = [
    { k0: 0, coef: () => 1, f: (z) => cdiv([1, 0], [1 - z[0], -z[1]]), R: 1, view: 0.95, th: 0, cap: 1.5 },
    { k0: 1, coef: (k) => 1 / (k * (k + 1)), f: kk1f, R: 1, view: 1, th: 0, cap: 1 },
    { k0: 1, coef: (k) => (k % 2 ? 1 : -1) / k, f: (z) => clog([1 + z[0], z[1]]), R: 1, view: 0.95, th: PI, cap: 1.5 },
    { k0: 0, coef: factCoef, f: cexp, R: Infinity, view: 3, th: 0, cap: 4 },
  ];
  const coefCache = SER.map((S) => Array.from({ length: 61 }, (_, k) => (k >= S.k0 ? S.coef(k) : 0)));
  function partialSum(s, n, z) {
    const c = coefCache[s]; let re = 0, im = 0, p = [1, 0];
    for (let k = 0; k <= n; k++) { re += c[k] * p[0]; im += c[k] * p[1]; p = cmul(p, z); }
    return [re, im];
  }
  const mErr = (s, n, z) => { const f = SER[s].f(z), p = partialSum(s, n, z); return Math.hypot(f[0] - p[0], f[1] - p[1]); };
  function mTail(s, n, r) {
    if (r <= 0) return 0;
    if (s === 0) return Math.pow(r, n + 1) / (1 - r);
    if (s === 1 && r >= 1 - 1e-12) return 1 / (n + 1);              // telescoping: sum_{k > n} (1/k - 1/(k + 1))
    let sum = 0, t;
    if (s === 3) {                                                  // r^k / k! by recurrence, no overflow
      t = 1; for (let k = 1; k <= n + 1; k++) t *= r / k;
      for (let k = n + 1; k < n + 400; k++) { sum += t; if (t < 1e-18 * sum) break; t *= r / (k + 1); }
      return sum;
    }
    const S = SER[s];
    for (let k = Math.max(n + 1, S.k0); k < n + 400000; k++) {
      t = Math.abs(S.coef(k)) * Math.pow(r, k); sum += t;
      if (t < 1e-18 * sum && k > n + 3) break;
    }
    return sum;
  }
  function supOnCircle(s, n, r, m = 720) {
    let best = 0, at = 0;
    for (let i = 0; i < m; i++) { const th = (TAU * i) / m, e = mErr(s, n, [r * Math.cos(th), r * Math.sin(th)]); if (e > best) { best = e; at = th; } }
    return { sup: best, at };
  }

  /* 3. The Weierstrass function W(x) = sum_k a^k cos(pi b^k x), 0 < a < 1, b odd. The partial sums W_N converge
   * uniformly (M-test, tail a^N/(1 - a)), but W_N' has M-test bound pi sum_{k < N} (ab)^k, which diverges when ab >= 1:
   * then W is continuous and nowhere differentiable (Hardy 1916). It is evaluated exactly at dyadic points x = m / 2^30:
   * b^k m is reduced modulo 2^31 in integer arithmetic, so cos(pi b^k x) carries no accumulated rounding. */
  const WP = 30, WS = 2 ** WP, WM = 2 ** (WP + 1);
  const toM = (x) => Math.round(x * WS);
  const wTerms = (a) => clamp(Math.ceil((13 * LN10) / -Math.log(a)), 1, 600);
  function wAt(a, b, m, K) {
    let r = ((m % WM) + WM) % WM, ak = 1, s = 0;
    for (let k = 0; k < K; k++) { s += ak * Math.cos((PI * r) / WS); ak *= a; r = (r * b) % WM; }
    return s;
  }
  function wDeriv(a, b, m, K) {
    let r = ((m % WM) + WM) % WM, ck = 1, s = 0;
    for (let k = 0; k < K; k++) { s += ck * Math.sin((PI * r) / WS); ck *= a * b; r = (r * b) % WM; }
    return -PI * s;
  }
  const diffQuot = (a, b, m, j, K) => (wAt(a, b, m + 2 ** (WP - j), K) - wAt(a, b, m, K)) * 2 ** j;
  const holder = (a, b) => Math.log(1 / a) / Math.log(b);

  const M = { DF, diniErr, teRoots, diniN, diniSup, diniUniformN, SER, partialSum, mErr, mTail, supOnCircle, kk1f, toM, wTerms, wAt, wDeriv, diffQuot, holder };
  (window.LabModels = window.LabModels || {})['uniform-convergence'] = M;

  /* ================= 1. Dini's theorem: when pointwise is already uniform ================= */
  const FIB = [1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377];
  D['uc-dini'] = {
    render(ctx, v) {
      const fam = clamp(Math.round(v.fam), 0, 2), n = clamp(Math.round(v.n), 1, 400), eps = clamp(v.eps, 0.01, 0.5);
      const b = fam === 1 ? clamp(v.b, 0.5, 1) : 1, open = fam === 1 && b >= 1;
      const F = DF[fam], X = fam === 0 ? [-1, 1] : [0, 1], hi = fam === 1 && !open ? b : X[1];
      const Y = fam === 0 ? [-0.06, 1.5] : fam === 1 ? [-0.12, 1.14] : [-0.12, 0.62];
      const NS = 480, xs = [];
      // denser sampling where the action is: near 0 for the bump, near the open end for the powers
      for (let i = 0; i <= NS; i++) {
        const t = i / NS;
        xs.push(open ? (i === NS ? 1 - 1e-9 : 1 - (1 - t) * (1 - t)) : fam === 2 ? t * t : X[0] + (hi - X[0]) * t);
      }
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1);
      L.setText(cap1, [
        T(tx`\(f_n(x)=\sqrt{x^2+1/n}\) decreases to \(|x|\) on the closed interval \([-1,1]\). The band is the tube \(|y-f(x)|<\varepsilon\); drag the gold point on its edge to change \(\varepsilon\). Grey curves are earlier terms.`, tx`\(f_n(x)=\sqrt{x^2+1/n}\) は閉区間 \([-1,1]\) の上で \(|x|\) へ単調に減少します。帯は管 \(|y-f(x)|<\varepsilon\) で、縁の金色の点をドラッグすると \(\varepsilon\) が変わります。灰色の曲線はそれより前の項です。`),
        T(tx`\(f_n(x)=x^n\) decreases to \(0\) on \([0,b]\). At \(b=1\) the domain is the half-open \([0,1)\): every \(f_n\) still climbs towards \(1\) at the open end, so part of its graph always leaves the tube. Drag the gold points to change \(\varepsilon\) and \(b\).`, tx`\(f_n(x)=x^n\) は \([0,b]\) の上で \(0\) へ単調に減少します。\(b=1\) では定義域は半開区間 \([0,1)\) で、どの \(f_n\) も開いた端で \(1\) に向かって上がるので、グラフの一部が必ず管からはみ出します。金色の点をドラッグすると \(\varepsilon\) と \(b\) が変わります。`),
        T(tx`\(f_n(x)=nxe^{-nx}\) tends to \(0\) at every point of \([0,1]\), but not monotonically: a bump of height \(1/e\) slides into \(x=0\), so the sequence at a fixed \(x\) first rises, then falls. Drag the gold point to change \(\varepsilon\).`, tx`\(f_n(x)=nxe^{-nx}\) は \([0,1]\) のすべての点で \(0\) に近づきますが、単調ではありません。高さ \(1/e\) のこぶが \(x=0\) へすべり込むので、固定した \(x\) での値はいったん増えてから減ります。金色の点をドラッグすると \(\varepsilon\) が変わります。`),
      ][fam]);
      const f = L.fig(c1, { x: X, y: Y, aspect: 0.74, maxH: 380, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
      if (fam === 1 && !open) f.rect(b, Y[0], 1 - b, Y[1] - Y[0], { c: 'muted', fo: 0.13, nostroke: true, layer: 'under' });
      const up = xs.map((x) => [x, F.lim(x) + eps]), lo = xs.map((x) => [x, F.lim(x) - eps]);
      f.poly([...up, ...lo.slice().reverse()], { c: 'c3', fo: 0.17, w: 0.01, layer: 'under' });
      f.line(up, { c: 'c3', w: 1.2, dash: '4 3' }); f.line(lo, { c: 'c3', w: 1.2, dash: '4 3' });
      for (const k of FIB) if (k < n) f.line(xs.map((x) => [x, F.f(k, x)]), { c: 'muted', w: 1, op: 0.55, layer: 'under' });
      f.line(xs.map((x) => [x, F.lim(x)]), { c: 'ink', w: 1.5, dash: '7 4' });
      const fn = xs.map((x) => [x, F.f(n, x)]);
      f.line(fn, { c: 'c1', w: 2.5 });
      // the parts of the graph of f_n that leave the tube
      let run = [];
      const flush = () => { if (run.length > 1) f.line(run, { c: 'c2', w: 3.6 }); run = []; };
      xs.forEach((x, i) => { if (diniErr(fam, n, x) >= eps) run.push(fn[i]); else flush(); });
      flush();
      // where the supremum of the error sits
      const sup = diniSup(fam, n, b);
      const sx = fam === 0 ? 0 : fam === 1 ? (open ? 1 : b) : Math.min(1, 1 / n), sy = F.f(n, sx);
      if (open) f.dot(1, 1, { c: 'hl', hollow: true, r: 5 });
      else f.dot(sx, sy, { c: 'hl', r: 5 });
      const xh = fam === 0 ? 0.62 : fam === 1 ? 0.2 : 0.82, yb = F.lim(xh);
      f.handle(xh, yb + eps, { c: 'hl', axis: 'y', bounds: [xh, xh, yb + 0.01, yb + 0.5], label: T('tube half-width', '管の半幅'), onDrag: (x, y) => ctx.set('eps', clamp(Math.round((y - yb) * 100) / 100, 0.01, 0.5)) });
      if (fam === 1) {
        f.vline(b, { c: 'hl', w: 1.4, dash: '3 3' });
        f.handle(b, Y[0] + 0.05, { c: 'hl', axis: 'x', bounds: [0.5, 1, Y[0], Y[1]], label: T('right end b', '右端 b'), onDrag: (x) => ctx.set('b', clamp(Math.round(x * 100) / 100, 0.5, 1)) });
      }

      const cap2 = L.h('p', 'lab-cap', c2);
      L.setText(cap2, T(tx`\(N_\varepsilon(x)\): from which stage on \(f_n(x)\) stays within \(\varepsilon\) of \(f(x)\), point by point, on a logarithmic scale. The bar under the plot is the set \(U_n=\{x:N_\varepsilon(x)\le n\}\) (teal) and what it misses (orange). Convergence is uniform exactly when \(N_\varepsilon\) is bounded.`, tx`\(N_\varepsilon(x)\)：各点ごとに、何番目から先で \(f_n(x)\) が \(f(x)\) から \(\varepsilon\) 以内にとどまるかを、対数目盛で示します。図の下の帯は集合 \(U_n=\{x:N_\varepsilon(x)\le n\}\)（青緑）と、それが覆わない部分（オレンジ）です。収束が一様であるのは、\(N_\varepsilon\) が有界であるときに限ります。`));
      const YT = 4.3;
      const g = L.fig(c2, { x: X, y: [-0.55, YT], aspect: 0.74, maxH: 380, xlabel: tx`\(x\)`, ylabel: tx`\(N_\varepsilon(x)\)`, ticksY: [[0, '1'], [1, '10'], [2, '100'], [3, '1e3'], [4, '1e4']] });
      if (fam === 1 && !open) g.rect(b, -0.55, 1 - b, YT + 0.55, { c: 'muted', fo: 0.13, nostroke: true, layer: 'under' });
      const Ns = xs.map((x) => diniN(fam, eps, x));
      g.line(xs.map((x, i) => [x, Math.min(YT + 0.2, lg(Ns[i]))]), { c: 'c4', w: 2.2 });
      const Nu = diniUniformN(fam, eps, b);
      if (Number.isFinite(Nu) && lg(Nu) < YT) g.hline(lg(Nu), { c: 'c4', dash: '6 4', w: 1.3 });
      g.hline(lg(n), { c: 'hl', w: 2, dash: false });
      g.text(X[0], Math.min(YT - 0.15, lg(n) + 0.18), tx`\(n=${n}\)`, { anchor: 'start', dx: 6, small: true });
      let seg = null;
      const band = -0.3, put = (a2, b2, cov) => g.seg([a2, band], [b2, band], { c: cov ? 'c3' : 'c2', w: 8 });
      xs.forEach((x, i) => {
        const cov = Ns[i] <= n;
        if (!seg) seg = { a: x, cov };
        else if (seg.cov !== cov || i === xs.length - 1) { put(seg.a, x, seg.cov); seg = { a: x, cov }; }
      });
      L.legend(ctx.host, [
        { c: 'c1', label: T(tx`\(f_n\) inside the tube`, tx`管の中の \(f_n\)`) },
        { c: 'c2', label: T(tx`\(f_n\) outside the tube; \(x\notin U_n\)`, tx`管の外の \(f_n\)、\(x\notin U_n\)`) },
        { c: 'c3', kind: 'fill', label: T(tx`tube \(|y-f(x)|<\varepsilon\); \(x\in U_n\)`, tx`管 \(|y-f(x)|<\varepsilon\)、\(x\in U_n\)`) },
        { c: 'c4', label: T(tx`\(N_\varepsilon(x)\) and its supremum`, tx`\(N_\varepsilon(x)\) とその上限`) },
        { c: 'hl', label: T(tx`stage \(n\); where \(\sup_x|f_n-f|\) sits`, tx`段階 \(n\)、\(\sup_x|f_n-f|\) の位置`) },
      ]);
      const inside = sup < eps;
      ctx.readout([
        { k: tx`\(\sup_x|f_n(x)-f(x)|\)`, v: fmt(sup, 4) + (open ? T(' (not attained)', '（到達しない）') : ''), tone: inside ? 'good' : 'warn' },
        { k: tx`\(\varepsilon\)`, v: fmt(eps, 2) },
        { k: T(tx`uniform stage \(\sup_xN_\varepsilon(x)\)`, tx`一様な段階 \(\sup_xN_\varepsilon(x)\)`), v: Number.isFinite(Nu) ? String(Nu) : tx`\(\infty\)`, tone: Number.isFinite(Nu) ? 'good' : 'warn' },
        { k: T(tx`graph of \(f_n\) inside the tube`, tx`\(f_n\) のグラフが管の中にある`), v: inside ? T('yes', 'はい') : T('no', 'いいえ'), tone: inside ? 'good' : 'warn' },
        { k: T("Dini's hypotheses", 'ディニの定理の仮定'), v: fam === 0 || !open && fam === 1 ? T('all hold', 'すべて成立') : fam === 1 ? T('domain not compact', '定義域がコンパクトでない') : T('not monotone', '単調でない'), tone: fam === 2 || open ? 'warn' : 'good' },
      ], fam === 0
        ? T(tx`The worst point is \(x=0\), where the error is \(1/\sqrt n\). The sets \(U_n\) are open and grow with \(n\); they cover the compact interval, so one of them already covers all of it.`, tx`最も悪い点は \(x=0\) で、誤差は \(1/\sqrt n\) です。集合 \(U_n\) は開集合で \(n\) とともに大きくなり、コンパクトな区間を覆うので、そのうちの一つだけで区間全体を覆います。`)
        : fam === 1 && !open
          ? T(tx`On \([0,b]\) the worst point is \(x=b\), so one stage \(N_\varepsilon(b)\) serves every \(x\). Push \(b\) to \(1\) and that stage runs off to infinity.`, tx`\([0,b]\) では最も悪い点は \(x=b\) なので、一つの段階 \(N_\varepsilon(b)\) がすべての \(x\) に通用します。\(b\) を \(1\) まで動かすと、その段階は無限大へ逃げていきます。`)
          : fam === 1
            ? T(tx`Every hypothesis of Dini's theorem holds except compactness. The open sets \(U_n=[0,\varepsilon^{1/n})\) grow and cover \([0,1)\), yet no single one of them does: there is no finite subcover.`, tx`ディニの定理の仮定のうち、コンパクト性だけが成り立ちません。開集合 \(U_n=[0,\varepsilon^{1/n})\) は大きくなって \([0,1)\) を覆いますが、どれ一つとして全体は覆いません。有限部分被覆がないのです。`)
            : T(tx`The domain is compact and the limit is continuous, but the error at a fixed \(x\) can rise again after it has dropped below \(\varepsilon\), so the sets \(\{x:e_n(x)<\varepsilon\}\) do not grow. The bump keeps its height \(1/e\) and the convergence is not uniform.`, tx`定義域はコンパクトで極限も連続ですが、固定した \(x\) での誤差は、いったん \(\varepsilon\) を下回ってもまた増えることがあり、集合 \(\{x:e_n(x)<\varepsilon\}\) は増大列になりません。こぶは高さ \(1/e\) を保ち、収束は一様ではありません。`));
    },
  };

  /* ================= 2. The Weierstrass M-test on discs of the complex plane (3D) ================= */
  const curveMemo = new Map();
  const rCurve = (s, nn) => {
    const key = s + ':' + nn;
    if (!curveMemo.has(key)) {
      const S0 = SER[s], top = Number.isFinite(S0.R) ? S0.R * 0.996 : S0.view, pts = [];
      for (let i = 1; i <= 140; i++) { const r = (top * i) / 140; pts.push([r, mTail(s, nn, r)]); }
      curveMemo.set(key, pts);
    }
    return curveMemo.get(key);
  };
  const SNAME = [
    [tx`\(\sum z^k=\frac1{1-z}\)`, tx`\(\sum z^k=\frac1{1-z}\)`],
    [tx`\(\sum\frac{z^k}{k(k+1)}\)`, tx`\(\sum\frac{z^k}{k(k+1)}\)`],
    [tx`\(\sum\frac{(-1)^{k+1}z^k}{k}=\log(1+z)\)`, tx`\(\sum\frac{(-1)^{k+1}z^k}{k}=\log(1+z)\)`],
    [tx`\(\sum\frac{z^k}{k!}=e^z\)`, tx`\(\sum\frac{z^k}{k!}=e^z\)`],
  ];
  D['uc-mtest'] = {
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
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const s = clamp(Math.round(v.ser), 0, 3), S0 = SER[s], n = clamp(Math.round(v.n), 0, 40), r = clamp(v.r, 0.05, S0.view);
      const Mn = mTail(s, n, r), finiteR = Number.isFinite(S0.R);
      st.cur = { s, n, r, Mn };
      const nm = T(...SNAME[s]);
      L.setText(st.cap1, T(tx`The height over each point \(z\) of the disc is the error \(|f(z)-S_n(z)|\) of the partial sum of ${nm}. The gold ring is the circle \(|z|=r\): drag its handle. The teal lid floats at the M-test bound \(M_n(r)\); the error inside the ring never rises above it, and touches it at one point. Heights above ${fmt(S0.cap, 2)} are cut off.`, tx`円板の各点 \(z\) の上の高さは、${nm} の部分和の誤差 \(|f(z)-S_n(z)|\) です。金色の輪は円 \(|z|=r\) で、ハンドルをドラッグして動かせます。青緑のふたは M 判定法の上界 \(M_n(r)\) の高さにあり、輪の内側の誤差はこれを超えず、ちょうど 1 点で触れます。${fmt(S0.cap, 2)} より高い部分は切り落としてあります。`));
      L.setText(st.cap2, T(tx`The bound \(M_n(r)=\sum_{k>n}|c_k|r^k\), which here is also the exact \(\sup_{|z|\le r}|f-S_n|\), as a function of the radius. Drag the gold point. ${finiteR ? tx`Every curve escapes upwards as \(r\to R=1\) or stays finite there: that decides uniform convergence on the whole disc.` : tx`The radius of convergence is infinite, so every curve tends to \(0\) as \(n\) grows, for every \(r\).`}`, tx`上界 \(M_n(r)=\sum_{k>n}|c_k|r^k\)（ここではちょうど \(\sup_{|z|\le r}|f-S_n|\) に等しい）を半径の関数として描いています。金色の点をドラッグしてください。${finiteR ? tx`\(r\to R=1\) で曲線が上へ逃げるか、有限にとどまるかで、円板全体での一様収束が決まります。` : tx`収束半径は無限大なので、どの \(r\) でも \(n\) を増やせば曲線は \(0\) に近づきます。`}`));
      L.setText(st.cap3, T(tx`The same bound against \(n\) at the chosen \(r\). Drag the gold point to change \(n\).`, tx`同じ上界を、選んだ \(r\) で \(n\) に対して描いています。金色の点をドラッグすると \(n\) が変わります。`));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const xr = finiteR ? S0.R : S0.view, YL = [-10, 3];
      const cl = (y) => clamp(y, YL[0] - 1, YL[1] + 1);
      const f2 = L.fig(st.g2, { x: [0, xr], y: YL, aspect: 0.5, maxH: 240, xlabel: tx`\(r\)`, ylabel: tx`\(\log_{10}M_n(r)\)` });
      for (const nn of [0, 5, 10, 20, 40]) if (nn !== n) f2.line(rCurve(s, nn).map(([x, y]) => [x, cl(lg(y))]), { c: 'muted', w: 1.1, op: 0.75 });
      f2.line(rCurve(s, n).map(([x, y]) => [x, cl(lg(y))]), { c: 'c1', w: 2.5 });
      if (finiteR) { f2.vline(S0.R, { c: 'c2', w: 1.4 }); f2.text(S0.R, YL[1] - 0.6, tx`\(R\)`, { anchor: 'end', dx: -6, small: true }); }
      if (s !== 3) f2.vline(S0.view, { c: 'muted', w: 1, dash: '2 3' });
      f2.vline(r, { c: 'hl', w: 1.3, dash: '3 3' });
      f2.handle(r, cl(lg(Mn)), { c: 'hl', axis: 'x', bounds: [0.05, S0.view, YL[0], YL[1]], label: T('radius r', '半径 r'), onDrag: (x) => ctx.set('r', clamp(Math.round(x * 100) / 100, 0.05, S0.view)) });
      const f3 = L.fig(st.g3, { x: [-1, 41], y: [-12, 3], aspect: 0.42, maxH: 200, xlabel: tx`\(n\)`, ylabel: tx`\(\log_{10}M_n(r)\)` });
      for (let nn = 0; nn <= 40; nn++) { const y = lg(mTail(s, nn, r)); if (nn !== n && y > -12.5) f3.dot(nn, Math.max(-12, y), { c: 'c1', r: 2.8 }); }
      f3.handle(n, clamp(lg(Mn), -12, 3), { c: 'hl', axis: 'x', bounds: [0, 40, -12, 3], label: T('partial sum n', '部分和 n'), onDrag: (x) => ctx.set('n', clamp(Math.round(x), 0, 40)) });
      st.leg.replaceChildren();
      L.legend(st.leg, [
        { c: 'c1', label: T(tx`\(M_n(r)\) for the chosen \(n\)`, tx`選んだ \(n\) の \(M_n(r)\)`) },
        { c: 'muted', label: T(tx`\(n=0,5,10,20,40\)`, tx`\(n=0,5,10,20,40\)`) },
        { c: 'c2', label: T(tx`radius of convergence \(R\)`, tx`収束半径 \(R\)`) },
        { c: 'hl', kind: 'dot', label: T(tx`the chosen \(r\) and \(n\)`, tx`選んだ \(r\) と \(n\)`) },
      ]);
      const circ = supOnCircle(s, n, r, 360), zr = s === 2 ? -r : r;
      ctx.readout([
        { k: T(tx`M-test bound \(M_n(r)=\sum_{k>n}|c_k|r^k\)`, tx`M 判定法の上界 \(M_n(r)=\sum_{k>n}|c_k|r^k\)`), v: fmt(Mn, 4), tone: 'key' },
        { k: T(tx`measured \(\max_{|z|=r}|f-S_n|\)`, tx`実測 \(\max_{|z|=r}|f-S_n|\)`), v: fmt(circ.sup, 4), tone: Math.abs(circ.sup - Mn) <= 1e-6 * Math.max(Mn, 1e-12) + 1e-13 ? 'good' : undefined },
        { k: T('bound attained at', '上界に達する点'), v: tx`\(z=${fmt(zr, 2)}\)` },
        { k: T(tx`radius of convergence \(R\)`, tx`収束半径 \(R\)`), v: finiteR ? '1' : tx`\(\infty\)` },
      ], [
        T(tx`On \(|z|\le r\) the error is \(|z|^{n+1}/|1-z|\), largest at \(z=r\). For each fixed \(r<1\) it tends to \(0\), but on the open disc \(|z|<1\) its supremum is infinite for every \(n\): uniform on each smaller closed disc, not on the open disc.`, tx`\(|z|\le r\) での誤差は \(|z|^{n+1}/|1-z|\) で、\(z=r\) で最大です。\(r<1\) を固定すれば \(0\) に近づきますが、開円板 \(|z|<1\) 全体での上限はどの \(n\) でも無限大です。小さい閉円板それぞれの上では一様、開円板の上では一様ではありません。`),
        T(tx`Here \(\sum_k|c_k|=\sum_k\frac1{k(k+1)}=1\) converges, so the M-test works on the closed disc \(|z|\le1\) itself: the error is at most \(1/(n+1)\) everywhere, boundary included.`, tx`ここでは \(\sum_k|c_k|=\sum_k\frac1{k(k+1)}=1\) が収束するので、M 判定法は閉円板 \(|z|\le1\) そのものの上で使えます。誤差は境界も含めて至るところ \(1/(n+1)\) 以下です。`),
        T(tx`The terms \((-1)^{k+1}z^k/k\) all have the same sign at \(z=-r\), so that is where the bound is reached. As \(r\to1\) the bound grows like \(-\log(1-r)\), following the branch point at \(z=-1\).`, tx`項 \((-1)^{k+1}z^k/k\) は \(z=-r\) ですべて同じ符号になるので、上界に達するのはそこです。\(r\to1\) で上界は \(-\log(1-r)\) のように増え、\(z=-1\) の分岐点を反映します。`),
        T(tx`With \(R=\infty\) the bound \(\sum_{k>n}r^k/k!\) tends to \(0\) for every \(r\), however large, but the \(n\) needed grows with \(r\): uniform on every bounded disc, not on the whole plane.`, tx`\(R=\infty\) なので、上界 \(\sum_{k>n}r^k/k!\) はどれほど大きな \(r\) でも \(0\) に近づきますが、必要な \(n\) は \(r\) とともに増えます。有界な円板それぞれの上では一様、平面全体では一様ではありません。`),
      ][s]);

      const narrow = (ctx.host.clientWidth || 900) < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: narrow ? 0.92 : 0.8, maxH: 520, camera: [3.3, -5.2, 3.5], target: [0, 0, 0.35], fov: 34,
        label: T('3D surface of the error of a partial sum over a disc in the complex plane. Drag to rotate; drag the gold handle to change the radius.', '複素平面の円板の上での部分和の誤差の 3D 曲面。ドラッグで回転し、金色のハンドルで半径を変えられます。'),
        init(S) {
          st.flat = false; st.S = S; st.hAng = -PI / 2 - 0.35;
          const H = 1.5;
          st.H = H;
          st.surf = S.surface(() => [0, 0, 0], { u: [0, 1], v: [0, TAU], nu: 46, nv: 128, c: 'c1', rough: 0.42, colour: () => S.colour('c1') });
          // polar grid on the floor, real and imaginary axes
          const grid = [];
          for (const q of [0.5, 1, 1.5, 2]) for (let i = 0; i < 96; i++) { const a = (TAU * i) / 96, b2 = (TAU * (i + 1)) / 96; grid.push([[q * Math.cos(a), q * Math.sin(a), -0.004], [q * Math.cos(b2), q * Math.sin(b2), -0.004]]); }
          for (let i = 0; i < 12; i++) { const a = (TAU * i) / 12; grid.push([[0, 0, -0.004], [2 * Math.cos(a), 2 * Math.sin(a), -0.004]]); }
          S.lines(grid, { c: 'muted', opacity: 0.3, w: 1 });
          S.lines([[[-2.5, 0, 0], [2.5, 0, 0]], [[0, -2.5, 0], [0, 2.5, 0]]], { c: 'ink', opacity: 0.55, w: 1.4 });
          S.label(tx`\(\operatorname{Re}z\)`, [2.62, 0, 0], { c: 'muted', small: true, occlude: true });
          S.label(tx`\(\operatorname{Im}z\)`, [0, 2.62, 0], { c: 'muted', small: true, occlude: true });
          st.Rring = S.lines([], { c: 'c2', opacity: 0.9, w: 2 });
          st.Rlab = S.label(tx`\(|z|=R\)`, [0, 0, 0], { c: 'c2', small: true });
          st.sing = S.sphere([0, 0, 0], 0.055, { c: 'c2' });
          st.ring = S.tube([[0, 0, 0], [0.1, 0, 0]], { r: 0.024, c: 'hl', closed: true });
          st.floorRing = S.lines([], { c: 'hl', opacity: 0.85, w: 2 });
          st.lid = S.disc([0, 0, 0], [0, 0, 1], 1, { c: 'c3', opacity: 0.3 });
          st.lidEdge = S.lines([], { c: 'c3', opacity: 0.95, w: 2 });
          st.lidLab = S.label(tx`\(M_n(r)\)`, [0, 0, 0], { c: 'c3', small: true });
          st.touch = S.sphere([0, 0, 0], 0.06, { c: 'c2' });
          st.handle = S.handle([0, -1, 0], {
            plane: [[0, 0, 1], [0, 0, 0]], label: tx`\(r\)`,
            onDrag: (q) => {
              const S1 = SER[st.cur.s], sc = 2 / S1.view, rr = clamp(Math.hypot(q.x, q.y) / sc, 0.05, S1.view);
              st.hAng = Math.atan2(q.y, q.x);
              ctx.set('r', Math.round(rr * 100) / 100);
              return [rr * sc * Math.cos(st.hAng), rr * sc * Math.sin(st.hAng), 0];
            },
          });
        },
        update(S) {
          const { s: si, n: ni, r: ri, Mn: Mi } = st.cur, S1 = SER[si], sc = 2 / S1.view, H = st.H;
          const hgt = (e) => H * Math.min(e / S1.cap, 1);
          const muted = S.colour('muted');
          st.surf.update((u, w) => {
            const z = [u * S1.view * Math.cos(w), u * S1.view * Math.sin(w)];
            return [z[0] * sc, z[1] * sc, hgt(mErr(si, ni, z))];
          }, (u, w, p) => {
            const c = S.cmap.seq(Math.min(1, p[2] / H) * 0.85 + 0.05);
            return u * S1.view > ri + 1e-9 ? c.clone().lerp(muted, 0.6) : c;
          });
          const ringPts = [];
          for (let i = 0; i < 180; i++) { const a = (TAU * i) / 180, z = [ri * Math.cos(a), ri * Math.sin(a)]; ringPts.push([z[0] * sc, z[1] * sc, hgt(mErr(si, ni, z)) + 0.012]); }
          st.ring.update(ringPts);
          const circle = (rad, z0) => { const out = []; for (let i = 0; i < 128; i++) { const a = (TAU * i) / 128, b2 = (TAU * (i + 1)) / 128; out.push([[rad * Math.cos(a), rad * Math.sin(a), z0], [rad * Math.cos(b2), rad * Math.sin(b2), z0]]); } return out; };
          st.floorRing.update(circle(ri * sc, 0.003));
          const showR = Number.isFinite(S1.R);
          st.Rring.update(showR ? circle(S1.R * sc, 0.002) : []);
          if (showR) st.Rlab.set([S1.R * sc * Math.cos(-0.75), S1.R * sc * Math.sin(-0.75), 0.05]);
          st.Rlab.show(showR);
          st.sing.visible = showR;
          if (showR) st.sing.at([Math.cos(S1.th) * S1.R * sc, 0, 0.0]);
          const lidOn = Mi <= S1.cap;
          st.lid.visible = lidOn;
          st.lid.scale.setScalar(ri * sc); st.lid.position.set(0, 0, hgt(Mi));
          st.lidEdge.update(lidOn ? circle(ri * sc, hgt(Mi)) : []);
          st.lidLab.set([ri * sc * Math.cos(2.0), ri * sc * Math.sin(2.0), hgt(Mi) + 0.04]); st.lidLab.show(lidOn);
          st.touch.at([Math.cos(S1.th) * ri * sc, 0, hgt(Mi)]);
          st.handle.at([ri * sc * Math.cos(st.hAng), ri * sc * Math.sin(st.hAng), 0]);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const { s: si, n: ni, r: ri } = st.cur, S1 = SER[si], V = S1.view * 1.06;
          const f4 = L.fig(st.v3, { x: [-V, V], y: [-V, V], equal: true, maxH: 420, xlabel: tx`\(\operatorname{Re}z\)`, ylabel: tx`\(\operatorname{Im}z\)` });
          f4.raster((x, y) => (Math.hypot(x, y) > S1.view ? 0 : Math.min(1, mErr(si, ni, [x, y]) / S1.cap)), { cmap: 'seq' });
          f4.circle(0, 0, ri, { c: 'hl', w: 2.4 });
          if (Number.isFinite(S1.R) && S1.R <= V) f4.circle(0, 0, S1.R, { c: 'c2', w: 1.6, dash: '5 4' });
          f4.dot(Math.cos(S1.th) * ri, 0, { c: 'c2', r: 5 });
        },
      });
    },
  };


  /* ================= 3. Limits that do not commute: the Weierstrass function ================= */
  const range = (vals, pad = 0.1) => {
    let lo = Infinity, hi = -Infinity;
    for (const y of vals) if (Number.isFinite(y)) { lo = Math.min(lo, y); hi = Math.max(hi, y); }
    if (!(hi > lo)) { const c = Number.isFinite(lo) ? lo : 0, h = Math.max(1e-12, Math.abs(c) * 1e-6); return [c - h, c + h]; }
    const p = (hi - lo) * pad; return [lo - p, hi + p];
  };
  D['uc-weierstrass'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const a = clamp(v.a, 0.2, 0.95), bi = Math.round(v.b), b = bi === 5 || bi === 7 ? bi : 3;
      const N = clamp(Math.round(v.N), 1, 12), z = clamp(Math.round(v.z), 0, 14), x0 = clamp(v.x0, 0.02, 0.98);
      const K = wTerms(a), m0 = toM(x0), ab = a * b, rough = ab >= 1, al = holder(a, b);
      const W0 = wAt(a, b, m0, K), WN0 = wAt(a, b, m0, N), tail = Math.pow(a, N) / (1 - a);
      const dN0 = wDeriv(a, b, m0, N);
      const Kd = rough ? 0 : clamp(Math.ceil((16 * LN10) / -Math.log(ab)), 1, 600), dW0 = rough ? NaN : wDeriv(a, b, m0, Kd);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);

      L.setText(L.h('p', 'lab-cap', c1), T(tx`\(W(x)=\sum_k a^k\cos(\pi b^kx)\) (thin line) and its partial sum \(W_N\) (blue). The teal band is \(W_N\pm a^N/(1-a)\), the M-test tail: \(W\) never leaves it. The gold line marks the zoom window around \(x_0\); drag the gold point.`, tx`\(W(x)=\sum_k a^k\cos(\pi b^kx)\)（細い線）と、その部分和 \(W_N\)（青）です。青緑の帯は \(W_N\pm a^N/(1-a)\)、つまり M 判定法の残りの上界で、\(W\) はこの帯から出ません。金色の線は \(x_0\) のまわりの拡大窓の位置で、金色の点をドラッグして動かせます。`));
      const NX = 900, xs = Array.from({ length: NX + 1 }, (_, i) => i / NX);
      const Wv = xs.map((x) => wAt(a, b, toM(x), K)), WNv = xs.map((x) => wAt(a, b, toM(x), N));
      const yr = range([...Wv, ...WNv.map((y) => y + tail), ...WNv.map((y) => y - tail)], 0.06);
      const f = L.fig(c1, { x: [0, 1], y: yr, aspect: 0.5, maxH: 280, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
      f.poly([...xs.map((x, i) => [x, WNv[i] + tail]), ...xs.map((x, i) => [x, WNv[i] - tail]).reverse()], { c: 'c3', fo: 0.16, w: 0.01, layer: 'under' });
      f.line(xs.map((x, i) => [x, Wv[i]]), { c: 'ink', w: 1.1 });
      f.line(xs.map((x, i) => [x, WNv[i]]), { c: 'c1', w: 2.2 });
      f.vline(x0, { c: 'hl', w: 1.6, dash: false });
      f.handle(x0, W0, { c: 'hl', axis: 'x', bounds: [0.02, 0.98, yr[0], yr[1]], label: T('zoom center', '拡大の中心'), onDrag: (x) => ctx.set('x0', clamp(Math.round(x * 1000) / 1000, 0.02, 0.98)) });

      const capZ = L.h('p', 'lab-cap', c1);
      L.setText(capZ, rough
        ? T(tx`The window of width \(w\) around \(x_0\), rescaled to fill the frame, each curve measured from its own value at \(x_0\) (\(\Delta y\)). Under magnification the smooth partial sum \(W_N\) straightens into its tangent line, but \(W\) stays as rough as ever: with \(ab\ge1\) it has no tangent anywhere.`, tx`\(x_0\) のまわりの幅 \(w\) の窓を枠いっぱいに拡大し、各曲線を \(x_0\) での自分の値から測っています（\(\Delta y\)）。拡大すると滑らかな部分和 \(W_N\) は接線へとまっすぐになりますが、\(W\) はいつまでもぎざぎざのままです。\(ab\ge1\) のとき、\(W\) はどこにも接線をもちません。`)
        : T(tx`The window of width \(w\) around \(x_0\), rescaled to fill the frame, each curve measured from its own value at \(x_0\) (\(\Delta y\)). With \(ab<1\) the derivative series converges uniformly, so \(W\) too straightens into its tangent line (dashed teal) under magnification.`, tx`\(x_0\) のまわりの幅 \(w\) の窓を枠いっぱいに拡大し、各曲線を \(x_0\) での自分の値から測っています（\(\Delta y\)）。\(ab<1\) では導関数の級数が一様収束するので、拡大すると \(W\) も接線（青緑の破線）へとまっすぐになります。`));
      const zoomHost = L.h('div', '', c1);
      const drawZoom = (d) => {
        zoomHost.replaceChildren();
        const w = Math.pow(2, -d), NZ = 420, us = Array.from({ length: NZ + 1 }, (_, i) => i / NZ - 0.5);
        const ms = us.map((u) => m0 + Math.round(u * w * WS));
        const Wz = ms.map((m) => wAt(a, b, m, K) - W0), WNz = ms.map((m) => wAt(a, b, m, N) - WN0);
        const zr = range([...Wz, ...WNz], 0.12);
        const g = L.fig(zoomHost, { x: [-0.5, 0.5], y: zr, aspect: 0.5, maxH: 280, xlabel: tx`\((x-x_0)/w\)`, ylabel: tx`\(\Delta y\)` });
        if (!rough) g.line([[-0.5, -0.5 * w * dW0], [0.5, 0.5 * w * dW0]], { c: 'c3', w: 1.6, dash: '6 4' });
        g.line(us.map((u, i) => [u, Wz[i]]), { c: 'ink', w: 1.2 });
        g.line(us.map((u, i) => [u, WNz[i]]), { c: 'c1', w: 2.2 });
        g.dot(0, 0, { c: 'hl', r: 4.5 });
        return { rise: (Math.max(...Wz) - Math.min(...Wz)) / w, w };
      };
      let zoomInfo = null;
      ctx.state.anim = L.animator(c1, (dt, t, lab) => {
        const d = Math.min(z, t * 1.6);
        zoomInfo = drawZoom(d);
        L.setText(lab, tx`\(w=2^{-${fmt(d, 1)}}\)`);
        return d < z;
      }, { initialT: 1e6, once: true, playLabel: T('Zoom in', '拡大する') });

      L.setText(L.h('p', 'lab-cap', c2), T(tx`Difference quotients \(\frac{W(x_0+h)-W(x_0)}{h}\) at \(h=2^{-j}\), on a logarithmic scale. Those of \(W_N\) settle on \(W_N'(x_0)\). ${rough ? tx`Those of \(W\) keep growing, inside an envelope proportional to \(h^{\alpha-1}\) with \(\alpha=\log(1/a)/\log b\).` : tx`Those of \(W\) settle on \(W'(x_0)\), the sum of the differentiated series.`}`, tx`\(h=2^{-j}\) での差分商 \(\frac{W(x_0+h)-W(x_0)}{h}\) を対数目盛で描いています。\(W_N\) の差分商は \(W_N'(x_0)\) に落ち着きます。${rough ? tx`\(W\) の差分商は、\(\alpha=\log(1/a)/\log b\) として \(h^{\alpha-1}\) に比例する包絡線の内側で、いつまでも大きくなります。` : tx`\(W\) の差分商は、項別に微分した級数の和 \(W'(x_0)\) に落ち着きます。`}`));
      const J = 26, js = Array.from({ length: J }, (_, i) => i + 1);
      const DW = js.map((j) => diffQuot(a, b, m0, j, K)), DN = js.map((j) => diffQuot(a, b, m0, j, N));
      const LW = DW.map((d) => lg(Math.abs(d))), LN = DN.map((d) => lg(Math.abs(d)));
      const slope = rough ? (1 - al) * Math.log10(2) : 0;
      const env = rough ? Math.max(...LW.map((y, i) => (Number.isFinite(y) ? y - slope * js[i] : -Infinity))) : 0;
      const dr = range([...LW, ...LN, rough ? env + slope * J : lg(Math.abs(dW0))].filter(Number.isFinite), 0.1);
      dr[0] = Math.min(dr[0], -0.5); dr[1] = Math.max(dr[1], 1);
      const h = L.fig(c2, { x: [0, J + 1], y: dr, aspect: 0.56, maxH: 290, xlabel: T(tx`\(j\), where \(h=2^{-j}\)`, tx`\(j\)（\(h=2^{-j}\)）`), ylabel: tx`\(\log_{10}|D_h|\)` });
      if (rough) h.line([[0.5, env + slope * 0.5], [J + 0.5, env + slope * (J + 0.5)]], { c: 'c2', w: 1.3, dash: '6 4' });
      else if (Math.abs(dW0) > 0) h.hline(lg(Math.abs(dW0)), { c: 'c3', w: 1.6, dash: '6 4' });
      if (Math.abs(dN0) > 0) h.hline(lg(Math.abs(dN0)), { c: 'c1', w: 1.1, dash: '3 3' });
      js.forEach((j, i) => { if (Number.isFinite(LN[i])) h.dot(j, LN[i], { c: 'c1', r: 3.2 }); if (Number.isFinite(LW[i])) h.dot(j, LW[i], { c: 'c2', r: 3.6 }); });

      L.setText(L.h('p', 'lab-cap', c2), T(tx`Two M-test bounds against the number of terms \(N\): \(\sup|W-W_N|=a^N/(1-a)\) (attained at \(x=0\)) falls, while \(\sup|W_N'|\le\pi\sum_{k<N}(ab)^k\) ${rough ? 'grows without limit' : 'stays bounded'}. Drag the gold point to change \(N\).`, tx`項数 \(N\) に対する 2 つの M 判定法の上界です。\(\sup|W-W_N|=a^N/(1-a)\)（\(x=0\) で到達）は減少し、\(\sup|W_N'|\le\pi\sum_{k<N}(ab)^k\) は${rough ? '限りなく大きくなります' : '有界にとどまります'}。金色の点をドラッグすると \(N\) が変わります。`));
      const Ns = Array.from({ length: 12 }, (_, i) => i + 1);
      const tl = Ns.map((k) => lg(Math.pow(a, k) / (1 - a)));
      const dl = Ns.map((k) => { let s2 = 0; for (let q = 0; q < k; q++) s2 += Math.pow(ab, q); return lg(PI * s2); });
      const br = range([...tl, ...dl], 0.1);
      const q = L.fig(c2, { x: [0.5, 12.5], y: br, aspect: 0.46, maxH: 220, xlabel: tx`\(N\)`, ylabel: tx`\(\log_{10}\)` });
      q.line(Ns.map((k, i) => [k, tl[i]]), { c: 'c1', w: 2 }); q.line(Ns.map((k, i) => [k, dl[i]]), { c: 'c2', w: 2 });
      Ns.forEach((k, i) => { q.dot(k, tl[i], { c: 'c1', r: 3 }); q.dot(k, dl[i], { c: 'c2', r: 3 }); });
      q.vline(N, { c: 'hl', w: 1.3, dash: '3 3' });
      q.handle(N, tl[N - 1], { c: 'hl', axis: 'x', bounds: [1, 12, br[0], br[1]], label: T('number of terms N', '項数 N'), onDrag: (x) => ctx.set('N', clamp(Math.round(x), 1, 12)) });

      L.legend(ctx.host, [
        { c: 'ink', label: T(tx`\(W\)`, tx`\(W\)`) },
        { c: 'c1', label: T(tx`\(W_N\), its difference quotients, \(a^N/(1-a)\)`, tx`\(W_N\)、その差分商、\(a^N/(1-a)\)`) },
        { c: 'c2', label: T(tx`difference quotients of \(W\); \(\pi\sum_{k<N}(ab)^k\)`, tx`\(W\) の差分商、\(\pi\sum_{k<N}(ab)^k\)`) },
        { c: 'c3', kind: 'fill', label: T(tx`band \(W_N\pm a^N/(1-a)\)`, tx`帯 \(W_N\pm a^N/(1-a)\)`) },
        { c: 'hl', label: T(tx`\(x_0\), zoom window, \(N\)`, tx`\(x_0\)、拡大窓、\(N\)`) },
      ]);
      const rise = zoomInfo ? zoomInfo.rise : NaN;
      ctx.readout([
        { k: tx`\(ab\)`, v: fmt(ab, 3), tone: rough ? 'warn' : 'good' },
        { k: T(tx`Hölder exponent \(\alpha=\log(1/a)/\log b\)`, tx`ヘルダー指数 \(\alpha=\log(1/a)/\log b\)`), v: rough ? fmt(al, 3) : T(tx`\(\ge1\)`, tx`\(\ge1\)`) },
        { k: tx`\(\sup|W-W_N|=a^N/(1-a)\)`, v: fmt(tail, 4), tone: 'key' },
        { k: T(tx`bound \(\pi\sum_{k<N}(ab)^k\) on \(|W_N'|\)`, tx`\(|W_N'|\) の上界 \(\pi\sum_{k<N}(ab)^k\)`), v: fmt(Math.pow(10, dl[N - 1]), 4) },
        { k: T(tx`\(D_h\) at \(h=2^{-26}\)`, tx`\(h=2^{-26}\) での \(D_h\)`), v: fmt(DW[J - 1], 4) + (rough ? '' : T(tx` (\(W'(x_0)=${fmt(dW0, 4)}\))`, tx`（\(W'(x_0)=${fmt(dW0, 4)}\)）`)) },
        { k: T('rise of W across the window / width', '窓での W の高低差 / 幅'), v: fmt(rise, 3) },
      ], rough
        ? T(tx`Every \(W_N\) is smooth and \(W_N\to W\) uniformly, yet \(W\) is differentiable nowhere (Hardy, for \(ab\ge1\)). Uniform convergence of functions says nothing about their derivatives; the single wave \(\sin(n^2x)/n\) already shows it: it tends to \(0\) uniformly while its derivative \(n\cos(n^2x)\) has amplitude \(n\).`, tx`どの \(W_N\) も滑らかで \(W_N\to W\) は一様収束なのに、\(W\) はどこでも微分できません（\(ab\ge1\) のときのハーディの定理）。関数の一様収束は、導関数について何も保証しません。一つの波 \(\sin(n^2x)/n\) でもすでにそうで、一様に \(0\) へ近づく一方、導関数 \(n\cos(n^2x)\) の振幅は \(n\) です。`)
        : T(tx`Here the differentiated series \(-\pi\sum_k(ab)^k\sin(\pi b^kx)\) is dominated by \(\pi\sum_k(ab)^k<\infty\), so it converges uniformly and the limit may be differentiated term by term.`, tx`ここでは項別に微分した級数 \(-\pi\sum_k(ab)^k\sin(\pi b^kx)\) が \(\pi\sum_k(ab)^k<\infty\) で抑えられるので一様収束し、極限を項別に微分できます。`));
    },
  };
})();
