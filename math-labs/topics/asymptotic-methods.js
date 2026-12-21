'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const PI = Math.PI, TAU = 2 * PI;

  /* ---------------- models (no DOM) ----------------
   * 1. ln Gamma by Lanczos (g = 7, nine coefficients); Stirling's formula with K terms of 1 + 1/12n + 1/288n^2 - 139/51840n^3
   *    - 571/2488320n^4; the normalized Laplace integrand exp(n(ln s - s + 1)) and its Gaussian exp(-n(s - 1)^2/2).
   * 2. phi(t) = t^3/3 - x t on complex t = [re, im]; Ai(x) = (1/2pi) int exp(phi(c + iy)) dy along a vertical line Re t = c > 0
   *    (trapezoid rule, spectrally accurate for the Gaussian decay e^{-c y^2}); the saddle-point approximations; paths of
   *    steepest descent from a saddle by integrating dt/ds = -conj(phi'(t))/|phi'(t)| with RK4, on which Im phi is constant;
   *    and the integral of e^phi along such paths.
   * 3. F(x) = e^x E1(x) (series for x <= 1, Lentz continued fraction above), the asymptotic series sum (-1)^k k!/x^(k+1), its
   *    partial sums S_N (N terms, k = 0..N-1) and the optimal truncation.
   */
  const LZ = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  const lgamma = (z) => {
    if (z < 0.5) return Math.log(PI / Math.abs(Math.sin(PI * z))) - lgamma(1 - z);
    z -= 1; let a = LZ[0]; const t = z + 7.5;
    for (let i = 1; i < 9; i++) a += LZ[i] / (z + i);
    return 0.5 * Math.log(TAU) + (z + 0.5) * Math.log(t) - t + Math.log(a);
  };
  const SC = [1 / 12, 1 / 288, -139 / 51840, -571 / 2488320];
  const stirlingCorr = (n, K) => { let s = 1; for (let k = 1; k <= K; k++) s += SC[k - 1] / n ** k; return s; };
  const lnStirling = (n, K = 0) => 0.5 * Math.log(TAU * n) + n * Math.log(n) - n + Math.log(stirlingCorr(n, K));
  const relErr = (n, K = 0) => Math.expm1(lnStirling(n, K) - lgamma(n + 1));
  const laplaceF = (n, s) => (s <= 0 ? 0 : Math.exp(n * (Math.log(s) - s + 1)));
  const gaussF = (n, s) => Math.exp((-n * (s - 1) ** 2) / 2);
  const simpson = (g, a, b, m) => { m = Math.max(2, m + (m % 2)); const h = (b - a) / m; let s = g(a) + g(b); for (let i = 1; i < m; i++) s += (i % 2 ? 4 : 2) * g(a + i * h); return (s * h) / 3; };
  const laplaceIntegral = (n) => simpson((s) => laplaceF(n, s), 0, 1 + 40 / Math.sqrt(n) + 10, 20000);

  /* ---- 2. Airy ---- */
  const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const phi = (t, x) => { const t2 = cmul(t, t), t3 = cmul(t2, t); return [t3[0] / 3 - x * t[0], t3[1] / 3 - x * t[1]]; };
  const dphi = (t, x) => { const t2 = cmul(t, t); return [t2[0] - x, t2[1]]; };
  const airy = (x) => {
    const c = Math.max(0.6, Math.sqrt(Math.max(x, 0))), Y = Math.sqrt(64 / c), h = 0.01, n = Math.ceil((2 * Y) / h);
    let s = 0; for (let i = 0; i <= n; i++) { const y = -Y + i * h, p = phi([c, y], x); s += Math.exp(p[0]) * Math.cos(p[1]) * (i === 0 || i === n ? 0.5 : 1); }
    return (s * h) / TAU;
  };
  const airyAsym = (x) => { const z = (2 / 3) * Math.abs(x) ** 1.5; return x > 0 ? Math.exp(-z) / (2 * Math.sqrt(PI) * x ** 0.25) : Math.sin(z + PI / 4) / (Math.sqrt(PI) * Math.abs(x) ** 0.25); };
  const saddles = (x) => (x >= 0 ? [[Math.sqrt(x), 0], [-Math.sqrt(x), 0]] : [[0, Math.sqrt(-x)], [0, -Math.sqrt(-x)]]);
  // one branch of the steepest descent path from the saddle t0, leaving in direction theta
  const sdBranch = (t0, theta, x, { h = 0.004, smax = 7, box = 3.2, drop = 60 } = {}) => {
    const f = (t) => { const d = dphi(t, x), m = Math.hypot(d[0], d[1]) || 1e-300; return [-d[0] / m, d[1] / m]; };
    let t = [t0[0] + 1e-3 * Math.cos(theta), t0[1] + 1e-3 * Math.sin(theta)]; const out = [t0.slice(), t.slice()], p0 = phi(t0, x)[0];
    for (let s = 0; s < smax; s += h) {
      const k1 = f(t), k2 = f([t[0] + (h / 2) * k1[0], t[1] + (h / 2) * k1[1]]), k3 = f([t[0] + (h / 2) * k2[0], t[1] + (h / 2) * k2[1]]), k4 = f([t[0] + h * k3[0], t[1] + h * k3[1]]);
      t = [t[0] + (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), t[1] + (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])];
      out.push(t.slice());
      if (Math.abs(t[0]) > box || Math.abs(t[1]) > box || phi(t, x)[0] < p0 - drop) break;
    }
    return out;
  };
  // the two branches through a saddle, joined into one path in the direction of increasing angle theta + pi -> theta
  const sdPath = (t0, x, opts) => {
    const d2 = [2 * t0[0], 2 * t0[1]], th = (PI - Math.atan2(d2[1], d2[0])) / 2;
    const a = sdBranch(t0, th + PI, x, opts).reverse(), b = sdBranch(t0, th, x, opts);
    return a.concat(b.slice(1));
  };
  // (1/2 pi i) times the integral of e^phi along a polyline (trapezoid in the complex plane)
  const pathIntegral = (pts, x) => {
    let re = 0, im = 0;
    for (let i = 0; i + 1 < pts.length; i++) {
      const a = phi(pts[i], x), b = phi(pts[i + 1], x), ea = [Math.exp(a[0]) * Math.cos(a[1]), Math.exp(a[0]) * Math.sin(a[1])], eb = [Math.exp(b[0]) * Math.cos(b[1]), Math.exp(b[0]) * Math.sin(b[1])];
      const dt = [pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]], m = [(ea[0] + eb[0]) / 2, (ea[1] + eb[1]) / 2], p = cmul(m, dt);
      re += p[0]; im += p[1];
    }
    return [im / TAU, -re / TAU];
  };
  // the deformed contour: one saddle path for x > 0, two (lower then upper) for x < 0
  const contourPaths = (x, opts) => (x > 0 ? [sdPath([Math.sqrt(x), 0], x, opts)] : [sdPath([0, -Math.sqrt(-x)], x, opts), sdPath([0, Math.sqrt(-x)], x, opts)]);

  /* ---- 3. a divergent series ---- */
  const E1 = (x) => {
    if (x <= 1) { let s = 0, t = 1; for (let k = 1; k < 60; k++) { t *= -x / k; s -= t / k; } return -0.5772156649015329 - Math.log(x) + s; }
    let b = x + 1, c = 1e300, d = 1 / b, h = d;
    for (let i = 1; i < 400; i++) { const a = -i * i; b += 2; d = 1 / (a * d + b); c = b + a / c; const del = c * d; h *= del; if (Math.abs(del - 1) < 1e-16) break; }
    return h * Math.exp(-x);
  };
  const Fx = (x) => Math.exp(x) * E1(x);
  const term = (k, x) => { let t = 1 / x; for (let j = 1; j <= k; j++) t *= -j / x; return t; };
  const partial = (N, x) => { let s = 0, t = 1 / x; for (let k = 0; k < N; k++) { s += t; t *= -(k + 1) / x; } return s; };
  const optimalN = (x, Nmax = 60) => { let best = [Infinity, 1]; for (let N = 1; N <= Nmax; N++) { const e = Math.abs(partial(N, x) - Fx(x)); if (e < best[0]) best = [e, N]; } return { err: best[0], N: best[1] }; };

  const M = { lgamma, SC, stirlingCorr, lnStirling, relErr, laplaceF, gaussF, laplaceIntegral, simpson, phi, dphi, airy, airyAsym, saddles, sdBranch, sdPath, pathIntegral, contourPaths, E1, Fx, term, partial, optimalN };
  (window.LabModels = window.LabModels || {})['asymptotic-methods'] = M;

  const fm = (x, d = 4) => L.fmt(x, d);
  const sciTeX = (x, d = 3) => { if (!Number.isFinite(x) || x === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(x))), m = x / 10 ** e; return `${m.toFixed(d - 1)}\\times10^{${e}}`; };

  /* ================= 1. Laplace's method and Stirling ================= */
  const KCOL = ['c1', 'c2', 'c3', 'c4', 'ink'];
  const bigTeX = (lnv, d = 6) => { const e = Math.floor(lnv / Math.LN10), m = Math.exp(lnv - e * Math.LN10); return `${m.toFixed(d)}\\times10^{${e}}`; };
  const factTeX = (n) => { if (n > 20) return bigTeX(lgamma(n + 1)); let f = 1; for (let i = 2; i <= n; i++) f *= i; return String(f).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,'); };
  D['am-stirling'] = {
    render(ctx, v) {
      const n = clamp(Math.round(v.n), 1, 100), K = clamp(Math.round(v.K), 0, 4);
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The integrand of \(n!=n^{n+1}\int_0^\infty e^{n(\ln s-s)}ds\), normalized to height \(1\) at its maximum \(s=1\) (blue, shaded), and the Gaussian \(e^{-n(s-1)^2/2}\) of Laplace's method (orange, dashed). At \(n=${n}\) the peak has width \(1/\sqrt n=${fm(1 / Math.sqrt(n), 3)}\).`,
        tx`\(n!=n^{n+1}\int_0^\infty e^{n(\ln s-s)}ds\) の被積分関数を、最大点 \(s=1\) で高さ \(1\) にそろえたもの（青、網かけ）と、ラプラスの方法のガウス関数 \(e^{-n(s-1)^2/2}\)（オレンジの破線）です。\(n=${n}\) では山の幅は \(1/\sqrt n=${fm(1 / Math.sqrt(n), 3)}\) です。`));
      const fa = L.fig(L.h('div', '', c1), { x: [0, 3.2], y: [0, 1.12], aspect: 0.6, maxH: 300, xlabel: tx`\(s\)`, ticksY: [[0, '0'], [0.5, '0.5'], [1, '1']] });
      const cur = L.sample(0.001, 3.2, 500, (s) => [s, laplaceF(n, s)]);
      fa.area(cur, { c: 'c1', fo: 0.15 });
      fa.line(L.sample(0.001, 3.2, 500, (s) => [s, laplaceF(1, s)]), { c: 'muted', w: 1.1, dash: '2 3' });
      fa.line(cur, { c: 'c1', w: 2.4 });
      fa.line(L.sample(0, 3.2, 500, (s) => [s, gaussF(n, s)]), { c: 'c2', w: 1.8, dash: '6 4' });
      fa.vline(1, { c: 'muted', w: 1, layer: 'under' });
      fa.text(2.2, laplaceF(1, 2.2), tx`\(n=1\)`, { anchor: 'start', dx: 6, dy: -4, small: true, c: 'muted', layer: 'main' });

      L.setText(L.h('p', 'lab-cap', c2), T(tx`Relative error of Stirling's formula with \(K\) correction terms against \(n\) (log scales). The bold curve is \(K=${K}\); the dashed line is \(1/12n\). Each term steepens the fall to \(n^{-K-1}\). Drag the gold point.`,
        tx`補正の項を \(K\) 個加えたスターリングの公式の相対誤差を \(n\) に対して描いています（両対数）。太い曲線が \(K=${K}\) で、破線は \(1/12n\) です。項を加えるごとに減り方が \(n^{-K-1}\) へと急になります。金色の点をドラッグしてください。`));
      const LO = -14, fb = L.fig(L.h('div', '', c2), { x: [0, 2], y: [LO, 0], aspect: 0.75, maxH: 330, xlabel: tx`\(n\)`, ylabel: T('relative error', '相対誤差'),
        ticksX: [[0, '1'], [1, '10'], [2, '100']], ticksY: [0, -2, -4, -6, -8, -10, -12, -14].map((e) => [e, `1e${e}`]) });
      const lerr = (nn, k) => clamp(Math.log10(Math.max(1e-16, Math.abs(relErr(nn, k)))), LO, 0);
      fb.line(L.sample(0, 2, 120, (u) => [u, Math.log10(1 / (12 * 10 ** u))]), { c: 'muted', w: 1.2, dash: '6 4', layer: 'under' });
      for (let k = 0; k <= 4; k++) fb.line(L.seq(100, (i) => [Math.log10(i + 1), lerr(i + 1, k)]), { c: KCOL[k], w: k === K ? 2.6 : 1.1, op: k === K ? 1 : 0.45 });
      fb.handle(Math.log10(n), lerr(n, K), { c: 'hl', axis: 'x', bounds: [0, 2, LO, 0], label: T('n', 'n'), onDrag: (x) => ctx.set('n', clamp(Math.round(10 ** x), 1, 100)) });
      L.legend(ctx.host, [
        { c: 'c1', label: T('normalized integrand', 'そろえた被積分関数') }, { c: 'c2', dash: true, label: T('Gaussian', 'ガウス関数') },
        ...[0, 1, 2, 3, 4].map((k) => ({ c: KCOL[k], label: tx`\(K=${k}\)` })),
      ]);
      const st0 = Math.exp(lnStirling(n, K) - lgamma(n + 1));
      ctx.readout([
        { k: tx`\(n!\)`, v: `\\(${factTeX(n)}\\)` },
        { k: tx`\(\sqrt{2\pi n}(n/e)^n\cdots\)`, v: `\\(${n <= 12 ? Math.exp(lnStirling(n, K)).toPrecision(9) : bigTeX(lnStirling(n, K))}\\)` },
        { k: T('ratio', '比'), v: st0.toFixed(12), tone: 'key' },
        { k: T('relative error', '相対誤差'), v: `\\(${sciTeX(relErr(n, K))}\\)` },
        { k: tx`\(1/12n\)`, v: `\\(${sciTeX(1 / (12 * n))}\\)` },
      ], T(tx`The ratio tends to \(1\) while the difference \(n!-\sqrt{2\pi n}(n/e)^n\) grows: an asymptotic formula controls relative, not absolute, error. Below about \(10^{-13}\) the curves reach the precision of the arithmetic.`, tx`比は \(1\) に近づきますが、差 \(n!-\sqrt{2\pi n}(n/e)^n\) は大きくなります。漸近公式が抑えるのは相対誤差で、絶対誤差ではありません。\(10^{-13}\) くらいより下では、曲線は計算の精度の限界に達します。`));
    },
  };

  /* ================= 2. steepest descent for the Airy integral (3D) ================= */
  const BX = 3, HS = 0.7;
  const hgt = (t, x) => HS * Math.tanh(phi(t, x)[0] / 4);
  const xFromDrag = (px, py) => { const r = px >= Math.abs(py) ? px * px : -(py * py); return clamp(Math.round(r * 20) / 20, -6, 5); };
  const mainSaddle = (x) => (x >= 0 ? [Math.sqrt(x), 0] : [0, Math.sqrt(-x)]);
  D['am-saddle'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const x = clamp(v.x, -6, 5), xs = Math.abs(x) < 0.02 ? 0.02 : x;
      const paths = contourPaths(xs, { box: BX + 0.2 }), t0 = mainSaddle(xs), p0 = phi(t0, xs), d2 = [2 * t0[0], 2 * t0[1]];
      st.cur = { x: xs, paths, t0 };
      const setX = (nx) => { if (nx !== st.cur.x) ctx.set('x', nx); };

      /* --- charts --- */
      st.g2.replaceChildren();
      L.setText(L.h('p', 'lab-cap', st.g2), T(tx`\(\operatorname{Ai}(x)\) (blue) and the saddle-point approximations (orange, dashed): one saddle for \(x>0\), two for \(x<0\). Both fail near \(x=0\), where the saddles merge. Drag the gold point.`,
        tx`\(\operatorname{Ai}(x)\)（青）と鞍点近似（オレンジの破線）です。\(x>0\) では鞍点が 1 つ、\(x<0\) では 2 つです。どちらも鞍点が合体する \(x=0\) の近くでは破綻します。金色の点をドラッグしてください。`));
      const fa = L.fig(L.h('div', '', st.g2), { x: [-6, 5], y: [-0.5, 0.62], aspect: 0.55, maxH: 280, xlabel: tx`\(x\)`, ylabel: tx`\(\operatorname{Ai}(x)\)` });
      fa.hline(0, { c: 'muted', w: 1, layer: 'under' });
      fa.line(L.sample(-6, -0.3, 260, (u) => [u, airyAsym(u)]), { c: 'c2', w: 1.8, dash: '6 4' });
      fa.line(L.sample(0.3, 5, 160, (u) => [u, Math.min(0.62, airyAsym(u))]), { c: 'c2', w: 1.8, dash: '6 4' });
      if (!st.aiCurve) st.aiCurve = L.sample(-6, 5, 330, (u) => [u, airy(u)]);
      fa.line(st.aiCurve, { c: 'c1', w: 2.4 });
      const ax = airy(xs);
      fa.handle(xs, ax, { c: 'hl', axis: 'x', bounds: [-6, 5, -0.5, 0.62], label: 'x', onDrag: (u) => setX(clamp(Math.round(u * 20) / 20, -6, 5)) });

      L.setText(L.h('p', 'lab-cap', st.g2), T(tx`Along the gold path the integrand \(|e^{\varphi(t)-\varphi(t_0)}|\) (gold) is a single bump with constant phase, and near the saddle it is the Gaussian \(e^{-|\varphi''(t_0)|s^2/2}\) (dashed), \(s\) the arc length from \(t_0\).`,
        tx`金色の道に沿うと、被積分関数 \(|e^{\varphi(t)-\varphi(t_0)}|\)（金色）は位相が一定のただ一つの山で、鞍点の近くではガウス関数 \(e^{-|\varphi''(t_0)|s^2/2}\)（破線）です。\(s\) は \(t_0\) からの弧長です。`));
      const P = paths[paths.length - 1], i0 = P.findIndex((q) => q[0] === t0[0] && q[1] === t0[1]);
      let acc = 0; const prof = P.map((q, i) => { if (i > 0) acc += Math.hypot(q[0] - P[i - 1][0], q[1] - P[i - 1][1]); return [acc, Math.exp(phi(q, xs)[0] - p0[0])]; });
      const s0 = prof[Math.max(0, i0)][0], pr = prof.map(([s, y]) => [s - s0, y]).filter((q) => Math.abs(q[0]) <= 2.5), kk = Math.hypot(d2[0], d2[1]);
      const fb = L.fig(L.h('div', '', st.g2), { x: [-2.5, 2.5], y: [0, 1.1], aspect: 0.42, maxH: 200, xlabel: tx`\(s\)`, ticksY: [[0, '0'], [1, '1']] });
      fb.line(L.sample(-2.5, 2.5, 200, (s) => [s, Math.exp((-kk * s * s) / 2)]), { c: 'muted', w: 1.4, dash: '6 4' });
      fb.line(pr, { c: 'hl', w: 2.4 });
      L.legend(st.leg, [
        { c: 'c1', label: T(tx`exact \(\operatorname{Ai}\), original contour`, tx`厳密な \(\operatorname{Ai}\)、もとの積分路`) }, { c: 'c2', dash: true, label: T('saddle-point approximation', '鞍点近似') },
        { c: 'hl', label: T('path of steepest descent', '最急降下路') },
      ]);
      const ap = paths.reduce((s, q) => s + pathIntegral(q, xs)[0], 0), aa = airyAsym(xs);
      ctx.readout([
        { k: tx`\(x\)`, v: fm(xs, 3) },
        { k: T('saddles', '鞍点'), v: xs > 0 ? tx`\(t=\pm${fm(Math.sqrt(xs), 4)}\)` : tx`\(t=\pm${fm(Math.sqrt(-xs), 4)}\,i\)` },
        { k: tx`\(\varphi(t_0)\)`, v: xs > 0 ? fm(p0[0], 4) : tx`\(${fm(p0[1], 4)}\,i\)` },
        { k: tx`\(\operatorname{Ai}(x)\)`, v: fm(ax, 6), tone: 'key' },
        { k: T('along the gold path', '金色の道に沿う積分'), v: fm(ap, 6), tone: Math.abs(ap - ax) < 1e-4 * Math.max(1e-3, Math.abs(ax)) + 1e-7 ? 'good' : 'warn' },
        { k: T('saddle approximation', '鞍点近似'), v: fm(aa, 6) },
        { k: T('relative error', '相対誤差'), v: Math.abs(ax) > 1e-3 ? fm((aa - ax) / ax, 3) : '-', tone: Math.abs((aa - ax) / ax) < 0.05 ? 'good' : 'warn' },
      ], T(xs > 0 ? tx`One saddle, at \(t_0=\sqrt x\); \(\operatorname{Ai}\) is exponentially small, \(e^{-\zeta}\) with \(\zeta=\tfrac23x^{3/2}=${fm((2 / 3) * xs ** 1.5, 3)}\).` : tx`Two saddles at the same height \(\operatorname{Re}\varphi=0\); their phases \(\pm\zeta\) interfere and \(\operatorname{Ai}\) oscillates.`,
        xs > 0 ? tx`鞍点は \(t_0=\sqrt x\) に 1 つです。\(\operatorname{Ai}\) は指数関数的に小さく、\(\zeta=\tfrac23x^{3/2}=${fm((2 / 3) * xs ** 1.5, 3)}\) として \(e^{-\zeta}\) です。` : tx`同じ高さ \(\operatorname{Re}\varphi=0\) に鞍点が 2 つあり、その位相 \(\pm\zeta\) が干渉して \(\operatorname{Ai}\) が振動します。`));

      /* --- the landscape --- */
      const cap1 = () => L.setText(st.cap1, st.flat
        ? T(tx`Top view of \(\operatorname{Re}\varphi\) (warm high, cool low) with the original contour (blue), the steepest descent path (gold) and the saddles. Drag the gold saddle.`, tx`\(\operatorname{Re}\varphi\) を上から見た図（暖色が高く、寒色が低い）と、もとの積分路（青）、最急降下路（金色）、鞍点です。金色の鞍点をドラッグしてください。`)
        : T(tx`The landscape of \(\operatorname{Re}\varphi\) over the complex \(t\)-plane, colored by height (warm high, cool low): valleys at the ends of the contour, ridges between. Blue: the original contour along \(\arg t=\pm\pi/3\). Gold: the path of steepest descent over the saddle, along which \(\operatorname{Im}\varphi\) is constant. Drag the gold saddle along the real or the imaginary axis.`,
          tx`複素 \(t\) 平面上の \(\operatorname{Re}\varphi\) の地形を、高さで色づけしたものです（暖色が高く、寒色が低い）。積分路の端に谷が、その間に尾根があります。青は \(\arg t=\pm\pi/3\) に沿ったもとの積分路、金色は鞍点を越える最急降下路で、その上では \(\operatorname{Im}\varphi\) が一定です。金色の鞍点を実軸か虚軸に沿ってドラッグしてください。`));
      cap1();
      const drawFlat = () => {
        st.v3.replaceChildren();
        const c = st.cur, f = L.fig(st.v3, { x: [-BX, BX], y: [-BX, BX], equal: true, maxH: 420, xlabel: tx`\(\operatorname{Re}t\)`, ylabel: tx`\(\operatorname{Im}t\)` });
        f.raster((a, b) => Math.tanh(phi([a, b], c.x)[0] / 4), { cmap: 'div', res: 3 });
        f.line(L.sample(0, 3.4, 60, (r) => [r * 0.5, -r * 0.866]).reverse().concat(L.sample(0, 3.4, 60, (r) => [r * 0.5, r * 0.866])), { c: 'c1', w: 2.2 });
        c.paths.forEach((pp) => f.line(pp.filter((q, i) => i % 4 === 0), { c: 'hl', w: 2.6 }));
        saddles(c.x).forEach((q) => f.dot(q[0], q[1], { c: 'ink', r: 4, layer: 'main' }));
        f.handle(c.t0[0], c.t0[1], { c: 'hl', label: T('saddle', '鞍点'), bounds: [-BX, BX, -BX, BX], onDrag: (a, b) => setX(xFromDrag(a, b)) });
      };
      const narrow = ctx.host.clientWidth < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: narrow ? 0.9 : 0.78, maxH: 520, camera: narrow ? [8.6, -7.4, 8.2] : [7.0, -6.0, 6.0], target: [0, 0, -0.15], fov: 34,
        label: T('3D landscape of Re phi over the complex plane with the steepest descent path. Drag to rotate; drag the gold saddle.', '複素平面上の Re φ の地形と最急降下路の 3D 図。ドラッグで回転、金色の鞍点をドラッグできます。'),
        init(S) {
          st.flat = false; cap1();
          const R = (a, b) => [a, b, hgt([a, b], st.cur.x)];
          const col = (a, b) => S.cmap.div(0.95 * Math.tanh(phi([a, b], st.cur.x)[0] / 4));
          st.surf = S.surface(R, { u: [-BX, BX], v: [-BX, BX], nu: 150, nv: 150, colour: col, rough: 0.45, coat: 0.2 });
          S.light?.(1.1);
          const lift = (q, dz = 0.02) => [q[0], q[1], hgt(q, st.cur.x) + dz];
          const ray = (sg) => L.sample(0, 3.45, 70, (r) => [r * 0.5, sg * r * 0.8660254]);
          st.orig = S.tube(ray(-1).reverse().concat(ray(1)).map((q) => lift(q)), { r: 0.025, c: 'c1' });
          st.sd = [S.tube([[0, 0, 0], [0.1, 0, 0]], { r: 0.032, c: 'hl', glow: 0.35 }), S.tube([[0, 0, 0], [0.1, 0, 0]], { r: 0.032, c: 'hl', glow: 0.35 })];
          st.sp = [S.sphere([0, 0, 0], 0.06, { c: '#2b2e33' }), S.sphere([0, 0, 0], 0.06, { c: '#2b2e33' })];
          st.tl = S.label(tx`\(t_0\)`, [0, 0, 0], { math: true, small: true });
          S.label(tx`\(\operatorname{Re}t\)`, [BX + 0.25, 0, 0], { math: true, small: true, c: 'muted' });
          S.label(tx`\(\operatorname{Im}t\)`, [0, BX + 0.25, 0], { math: true, small: true, c: 'muted' });
          st.knob = S.handle([0, 0, 0], { c: 'hl', r: 0.08, plane: [[0, 0, 1], [0, 0, 0.9]], onDrag: (q) => { setX(xFromDrag(q.x, q.y)); const t = st.cur.t0; return [t[0], t[1], 0.9]; } });
          st.knob.castShadow = false;
          st.rod = S.lines([[[0, 0, 0], [0, 0, 0.9]]], { c: 'muted', opacity: 0.8 });
          st.apply = () => {
            const c = st.cur;
            st.surf.update(R, col);
            st.rod.update([[lift(c.t0, 0.06), [c.t0[0], c.t0[1], 0.86]]]);
            st.orig.update(ray(-1).reverse().concat(ray(1)).map((q) => lift(q)));
            st.sd.forEach((tb, i) => { const pp = c.paths[i]; tb.visible = !!pp; if (pp) tb.update(pp.filter((q, j) => j % 3 === 0 && Math.abs(q[0]) <= BX && Math.abs(q[1]) <= BX).map((q) => lift(q, 0.03))); });
            saddles(c.x).forEach((q, i) => st.sp[i].at(lift(q, 0.03)));
            st.tl.set(lift(c.t0, 0.25));
            st.knob.at([c.t0[0], c.t0[1], 0.9]);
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

  /* ================= 3. optimal truncation ================= */
  const NMAX = 30;
  D['am-series'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const x = clamp(v.x, 2, 20), N = clamp(Math.round(v.N), 1, NMAX), F = Fx(x), opt = optimalN(x, NMAX);
      const errs = L.seq(NMAX, (i) => [i + 1, Math.abs(partial(i + 1, x) - F)]), terms = L.seq(NMAX, (k) => [k, Math.abs(term(k, x))]);
      const lg = (y) => Math.log10(Math.max(1e-300, y));
      const lo = Math.max(-13, Math.floor(lg(opt.err)) - 1), hi = 3;
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`At \(x=${fm(x, 1)}\): the size of each term \(k!/x^{k+1}\) (bars, at \(k\)) and the error \(|F(x)-S_N|\) of the partial sum of the first \(N\) terms (line). The error falls with the terms to its minimum at \(N=${opt.N}\), then grows with them. Dashed: \(\tfrac12\sqrt{2\pi/x}\,e^{-x}\). Drag the gold point.`,
        tx`\(x=${fm(x, 1)}\) での、各項の大きさ \(k!/x^{k+1}\)（棒、\(k\) の位置）と、最初の \(N\) 項の部分和の誤差 \(|F(x)-S_N|\)（線）です。誤差は項とともに下がって \(N=${opt.N}\) で最小になり、その後は項とともに大きくなります。破線は \(\tfrac12\sqrt{2\pi/x}\,e^{-x}\) です。金色の点をドラッグしてください。`));
      const fa = L.fig(L.h('div', '', c1), { x: [-0.6, NMAX + 0.6], y: [lo, hi], aspect: 0.72, maxH: 340, xlabel: tx`\(N\), \(k\)`, ylabel: T('size', '大きさ'),
        ticksY: L.seq(hi - lo + 1, (i) => lo + i).filter((e) => (e - lo) % 2 === 0 || hi - lo < 8).map((e) => [e, `1e${e}`]), ticksX: [0, 5, 10, 15, 20, 25, 30].map((k) => [k, String(k)]) });
      terms.forEach(([k, a]) => { const y = clamp(lg(a), lo, hi); fa.rect(k - 0.32, lo, 0.64, y - lo, { c: 'c1', fill: 'c1', fo: 0.32, w: 0.6 }); });
      fa.hline(lg(0.5 * Math.sqrt(TAU / x) * Math.exp(-x)), { c: 'muted', w: 1.3, dash: '6 4', layer: 'under' });
      fa.line(errs.map(([k, e]) => [k, clamp(lg(e), lo, hi)]), { c: 'c2', w: 2.2 });
      errs.forEach(([k, e]) => fa.dot(k, clamp(lg(e), lo, hi), { c: 'c2', r: 2.6, layer: 'main' }));
      fa.dot(opt.N, lg(opt.err), { c: 'c3', r: 6, hollow: true, layer: 'main' });
      fa.handle(N, clamp(lg(errs[N - 1][1]), lo, hi), { c: 'hl', axis: 'x', bounds: [1, NMAX, lo, hi], label: 'N', onDrag: (u) => ctx.set('N', clamp(Math.round(u), 1, NMAX)) });

      L.setText(L.h('p', 'lab-cap', c2), T(tx`\(F(x)=e^xE_1(x)\) (ink) and the partial sum \(S_N(x)\) of \(N=${N}\) terms (blue). The partial sum is accurate only where \(x\) is larger than about \(N\); the gold line marks \(x=${fm(x, 1)}\). Play adds the terms one by one.`,
        tx`\(F(x)=e^xE_1(x)\)（黒）と、\(N=${N}\) 項の部分和 \(S_N(x)\)（青）です。部分和が正確なのは \(x\) がおよそ \(N\) より大きいところだけです。金色の線は \(x=${fm(x, 1)}\) です。再生すると項を 1 つずつ加えます。`));
      const Y0 = -0.15, Y1 = 0.75, fb = L.fig(L.h('div', '', c2), { x: [0.5, 20], y: [Y0, Y1], aspect: 0.72, maxH: 340, xlabel: tx`\(x\)` });
      fb.hline(0, { c: 'muted', w: 1, layer: 'under' });
      fb.line(L.sample(0.5, 20, 300, (u) => [u, Fx(u)]), { c: 'ink', w: 2.4 });
      fb.vline(x, { c: 'hl', w: 1.4, dash: '4 3' });
      const sumCurve = (n) => { const out = []; let seg = []; for (let i = 0; i <= 390; i++) { const u = 0.5 + (19.5 * i) / 390, y = partial(n, u); if (y > Y0 - 0.3 && y < Y1 + 0.3) seg.push([u, clamp(y, Y0 - 0.05, Y1 + 0.05)]); else if (seg.length) { out.push(seg); seg = []; } } if (seg.length) out.push(seg); return out; };
      st.anim = L.animator(ctx.host, (dt, t, lab) => {
        const n = Math.min(N, Math.floor(t / 0.45) + 1);
        fb.clear('over'); fa.clear('over');
        sumCurve(n).forEach((sg) => fb.line(sg, { c: 'c1', w: 2.2, layer: 'over' }));
        fb.dot(x, clamp(partial(n, x), Y0, Y1), { c: 'hl', r: 5, layer: 'over' });
        fa.dot(n, clamp(lg(errs[n - 1][1]), lo, hi), { c: 'hl', r: 4, layer: 'over' });
        L.setText(lab, T(tx`\(N=${n}\): \(|F-S_N|=${sciTeX(errs[n - 1][1])}\)`, tx`\(N=${n}\)：\(|F-S_N|=${sciTeX(errs[n - 1][1])}\)`));
        return t < N * 0.45;
      }, { autoplay: false, once: true, initialT: 1e6, duration: N * 0.45, playLabel: T('Play: add terms', '再生：項を加える') });
      L.legend(ctx.host, [
        { c: 'c1', kind: 'fill', label: T(tx`term sizes \(k!/x^{k+1}\)`, tx`項の大きさ \(k!/x^{k+1}\)`) }, { c: 'c2', label: T(tx`error \(|F-S_N|\)`, tx`誤差 \(|F-S_N|\)`) },
        { c: 'c3', kind: 'dot', label: T('optimal truncation', '最適な打ち切り') }, { c: 'ink', label: tx`\(F(x)\)` }, { c: 'c1', label: tx`\(S_N(x)\)` },
      ]);
      const eN = errs[N - 1][1], nextT = Math.abs(term(N, x));
      ctx.readout([
        { k: tx`\(F(x)\)`, v: fm(F, 10) }, { k: tx`\(S_N(x)\)`, v: fm(partial(N, x), 10) },
        { k: tx`\(|F-S_N|\)`, v: `\\(${sciTeX(eN)}\\)`, tone: N === opt.N ? 'good' : 'key' },
        { k: T(tx`first omitted term \(N!/x^{N+1}\)`, tx`最初に省いた項 \(N!/x^{N+1}\)`), v: `\\(${sciTeX(nextT)}\\)`, tone: eN < nextT ? 'good' : 'warn' },
        { k: T('optimal N', '最適な N'), v: String(opt.N) },
        { k: T('smallest error', '最小の誤差'), v: `\\(${sciTeX(opt.err)}\\)` },
      ], T(tx`The error always lies below the first omitted term, as Stieltjes's theorem guarantees for this alternating series. ${N > opt.N ? 'Past the optimum every new term makes things worse.' : N < opt.N ? 'Adding terms still helps.' : 'This is the optimal truncation.'}`,
        tx`この交代級数ではスティルチェスの定理が保証するとおり、誤差はつねに最初に省いた項より小さくなります。${N > opt.N ? '最適点を過ぎると、項を加えるたびに悪くなります。' : N < opt.N ? '項を加えるとまだ良くなります。' : 'これが最適な打ち切りです。'}`));
    },
  };
})();
