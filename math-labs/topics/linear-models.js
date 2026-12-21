'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  // L.fmt, with a power of ten written as TeX so that it can sit inside \( ... \)
  const SUPS = '⁻⁰¹²³⁴⁵⁶⁷⁸⁹';
  const fmt = (x, d = 3) => L.fmt(x, d).replace(/×10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/, (_, e) => '\\times10^{' + [...e].map((c) => (c === '⁻' ? '-' : String(SUPS.indexOf(c) - 1))).join('') + '}');

  /* ---------------- models (no DOM) ----------------
   * Straight-line least squares, the hat matrix of a 3 x 2 design, repeated experiments for the sampling distribution of the
   * slope (true line 1 + 0.5 x, Gaussian errors), Student t and Fisher F distributions through the regularized incomplete
   * beta function (continued fraction, Numerical Recipes 6.4), and one-way ANOVA.
   */
  const DESIGNS = [[1, 2, 3], [0, 1, 4], [1, 1.5, 6]];
  function fitLine(x, y) {
    const n = x.length, mx = x.reduce((a, b) => a + b) / n, my = y.reduce((a, b) => a + b) / n;
    let sxx = 0, sxy = 0; for (let i = 0; i < n; i++) { sxx += (x[i] - mx) ** 2; sxy += (x[i] - mx) * (y[i] - my); }
    const b1 = sxy / sxx, b0 = my - b1 * mx, yh = x.map((xi) => b0 + b1 * xi), e = y.map((yi, i) => yi - yh[i]);
    const sst = y.reduce((s, yi) => s + (yi - my) ** 2, 0), sse = e.reduce((s, r) => s + r * r, 0), ssr = yh.reduce((s, v) => s + (v - my) ** 2, 0);
    return { n, mx, my, sxx, b0, b1, yh, e, sst, sse, ssr, r2: sst > 0 ? ssr / sst : 0, lev: x.map((xi) => 1 / n + (xi - mx) ** 2 / sxx) };
  }
  function hat(x) { const n = x.length, mx = x.reduce((a, b) => a + b) / n, sxx = x.reduce((s, xi) => s + (xi - mx) ** 2, 0); return x.map((xi) => x.map((xj) => 1 / n + ((xi - mx) * (xj - mx)) / sxx)); }
  function rng(seed) {
    let s = (seed * 2654435761) >>> 0, spare = null;
    const u = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const g = () => { if (spare !== null) { const v = spare; spare = null; return v; } let a = 0; while (a < 1e-12) a = u(); const b = u(), r = Math.sqrt(-2 * Math.log(a)); spare = r * Math.sin(2 * Math.PI * b); return r * Math.cos(2 * Math.PI * b); };
    return { u, g };
  }
  // log gamma (Lanczos) and the regularized incomplete beta I_x(a, b)
  function lgamma(z) { const c = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7]; if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - lgamma(1 - z); z -= 1; let x = 0.99999999999980993; for (let i = 0; i < 8; i++) x += c[i] / (z + i + 1); const t = z + 7.5; return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x); }
  function betacf(a, b, x) {
    const FP = 1e-30; let qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - (qab * x) / qap; if (Math.abs(d) < FP) d = FP; d = 1 / d; let h = d;
    for (let m = 1; m <= 300; m++) {
      const m2 = 2 * m; let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
      d = 1 + aa * d; if (Math.abs(d) < FP) d = FP; c = 1 + aa / c; if (Math.abs(c) < FP) c = FP; d = 1 / d; h *= d * c;
      aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
      d = 1 + aa * d; if (Math.abs(d) < FP) d = FP; c = 1 + aa / c; if (Math.abs(c) < FP) c = FP; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 3e-15) break;
    }
    return h;
  }
  function ibeta(x, a, b) {
    if (x <= 0) return 0; if (x >= 1) return 1;
    const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    return x < (a + 1) / (a + b + 2) ? (bt * betacf(a, b, x)) / a : 1 - (bt * betacf(b, a, 1 - x)) / b;
  }
  const tPdf = (t, nu) => Math.exp(lgamma((nu + 1) / 2) - lgamma(nu / 2) - 0.5 * Math.log(nu * Math.PI) - ((nu + 1) / 2) * Math.log(1 + (t * t) / nu));
  const tCdf = (t, nu) => { const x = nu / (nu + t * t), p = 0.5 * ibeta(x, nu / 2, 0.5); return t > 0 ? 1 - p : p; };
  const fPdf = (F, d1, d2) => (F <= 0 ? 0 : Math.exp(0.5 * d1 * Math.log(d1) + 0.5 * d2 * Math.log(d2) + (0.5 * d1 - 1) * Math.log(F) - 0.5 * (d1 + d2) * Math.log(d1 * F + d2) - (lgamma(d1 / 2) + lgamma(d2 / 2) - lgamma((d1 + d2) / 2))));
  const fCdf = (F, d1, d2) => (F <= 0 ? 0 : ibeta((d1 * F) / (d1 * F + d2), d1 / 2, d2 / 2));
  function quantile(cdf, p, lo, hi) { for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (cdf(m) < p) lo = m; else hi = m; } return (lo + hi) / 2; }
  const tQ = (p, nu) => quantile((t) => tCdf(t, nu), p, -100, 100), fQ = (p, d1, d2) => quantile((F) => fCdf(F, d1, d2), p, 0, 1e3);

  const B0 = 1, B1 = 0.5;
  const designX = (n, spread) => Array.from({ length: n }, (_, i) => 1 + (spread * i) / (n - 1));
  function experiments(n, sigma, spread, seed, K = 1000) {
    const R = rng(seed), x = designX(n, spread), out = [], tq = tQ(0.975, n - 2);
    for (let k = 0; k < K; k++) {
      const y = x.map((xi) => B0 + B1 * xi + sigma * R.g()), F = fitLine(x, y), s = Math.sqrt(F.sse / (n - 2)), se = s / Math.sqrt(F.sxx);
      out.push({ y, b0: F.b0, b1: F.b1, end: (y[n - 1] - y[0]) / (x[n - 1] - x[0]), t: (F.b1 - B1) / se, cover: Math.abs(F.b1 - B1) <= tq * se });
    }
    const sxx = fitLine(x, x).sxx;
    return { x, out, sxx, sdOLS: sigma / Math.sqrt(sxx), sdEnd: (Math.SQRT2 * sigma) / (x[n - 1] - x[0]), tq };
  }
  const sd = (a) => { const m = a.reduce((s, v) => s + v, 0) / a.length; return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1)); };

  // standard normal draws for k groups of n, fixed by the seed so that moving a mean shifts its group rigidly
  function noise(k, n, seed) { const R = rng(seed + 7); return Array.from({ length: k }, () => Array.from({ length: n }, () => R.g())); }
  function anova(groups) {
    const k = groups.length, N = groups.reduce((s, g) => s + g.length, 0), all = groups.flat(), gm = all.reduce((a, b) => a + b) / N;
    const means = groups.map((g) => g.reduce((a, b) => a + b) / g.length);
    const ssb = groups.reduce((s, g, i) => s + g.length * (means[i] - gm) ** 2, 0), ssw = groups.reduce((s, g, i) => s + g.reduce((t, v) => t + (v - means[i]) ** 2, 0), 0);
    const d1 = k - 1, d2 = N - k, F = ssb / d1 / (ssw / d2);
    return { k, N, gm, means, ssb, ssw, sst: all.reduce((s, v) => s + (v - gm) ** 2, 0), d1, d2, msb: ssb / d1, msw: ssw / d2, F, p: 1 - fCdf(F, d1, d2), Fc: fQ(0.95, d1, d2) };
  }
  const M = { DESIGNS, fitLine, hat, rng, lgamma, ibeta, tPdf, tCdf, fPdf, fCdf, tQ, fQ, B0, B1, designX, experiments, sd, noise, anova };
  (window.LabModels = window.LabModels || {})['linear-models'] = M;

  /* ================= 1. least squares as projection in R^3 (3D) ================= */
  const SC = 0.6;                                     // scene units per data unit
  const v3 = { add: (a, b) => a.map((x, i) => x + b[i]), sub: (a, b) => a.map((x, i) => x - b[i]), mul: (a, s) => a.map((x) => x * s), dot: (a, b) => a.reduce((s, x, i) => s + x * b[i], 0) };
  v3.norm = (a) => Math.sqrt(v3.dot(a, a)); v3.unit = (a) => v3.mul(a, 1 / (v3.norm(a) || 1));
  function projPanels(st, ctx, v, F, x, y) {
    st.g2.replaceChildren(); st.g3.replaceChildren();
    const xr = [Math.min(...x) - 0.6, Math.max(...x) + 0.6], g = L.fig(st.g2, { x: xr, y: [-3.4, 4.4], aspect: 0.66, maxH: 260, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
    g.line(xr.map((xx) => [xx, F.b0 + F.b1 * xx]), { c: 'c3', w: 2.4 });
    g.hline(F.my, { c: 'muted', w: 1.2, dash: '5 4' }); g.text(xr[0], F.my, tx`\(\bar y\)`, { small: true, dx: 4, dy: -6, anchor: 'start', layer: 'main' });
    x.forEach((xi, i) => { g.seg([xi, F.yh[i]], [xi, y[i]], { c: 'c2', w: 2 }); g.dot(xi, F.yh[i], { c: 'c3', r: 3.5 }); });
    x.forEach((xi, i) => g.handle(xi, y[i], { c: 'c1', axis: 'y', bounds: [xi, xi, -3, 4], label: tx`\(y_${i + 1}\)`, onDrag: (_, yy) => ctx.set(`y${i + 1}`, Math.round(clamp(yy, -3, 4) * 10) / 10) }));
    // Pythagoras: legs sqrt(SSR) and sqrt(SSE), hypotenuse sqrt(SST)
    if (F.sst < 1e-9) { const p0 = L.fig(st.g3, { x: [0, 1], y: [0, 0.4], axes: false, grid: false, maxH: 120 }); p0.text(0.5, 0.2, T(tx`All three \(y_i\) are equal: \(\mathbf y=\bar y\mathbf 1\) lies in the plane and \(\text{SST}=0\).`, tx`3 つの \(y_i\) がすべて等しいので、\(\mathbf y=\bar y\mathbf 1\) は平面上にあり、\(\text{SST}=0\) です。`), { small: true, layer: 'main' }); return; }
    const a = Math.sqrt(F.ssr), b = Math.sqrt(F.sse), m = Math.max(a, b, 0.3) * 1.25;
    const p = L.fig(st.g3, { x: [-0.25 * m, m * 1.15], y: [-0.25 * m, m], equal: true, axes: false, grid: false, maxH: 190 });
    p.poly([[0, 0], [a, 0], [a, b]], { c: 'ink', w: 1.2, fill: 'c3', fo: 0.08 });
    p.seg([0, 0], [a, 0], { c: 'c3', w: 3 }); p.seg([a, 0], [a, b], { c: 'c2', w: 3 }); p.seg([0, 0], [a, b], { c: 'c1', w: 3 });
    const q = Math.min(0.12 * m, a / 3 || 0.1, b / 3 || 0.1); if (a > 1e-6 && b > 1e-6) p.line([[a - q, 0], [a - q, q], [a, q]], { c: 'ink', w: 1 });
    p.text(a / 2, 0, tx`\(\sqrt{\text{SSR}}\)`, { small: true, dy: 16, layer: 'main' });
    p.text(a, b / 2, tx`\(\sqrt{\text{SSE}}\)`, { small: true, dx: 6, anchor: 'start', layer: 'main' });
    p.text(a / 2, b / 2, tx`\(\sqrt{\text{SST}}\)`, { small: true, dx: -8, dy: -8, anchor: 'end', layer: 'main' });
  }
  D['lm-projection'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, x = DESIGNS[clamp(Math.round(v.design), 0, 2)], y = [v.y1, v.y2, v.y3], F = fitLine(x, y);
      st.v = v; st.x = x; st.y = y; st.F = F;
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
      L.setText(st.cap1, T(tx`Observation space: each axis is one data point. The data vector \(\mathbf y\) (blue), the plane spanned by \(\mathbf 1\) and \(\mathbf x\) (teal), the fitted vector \(\hat{\mathbf y}\) on it, and the residual \(\mathbf e\) (orange) meeting the plane at a right angle. The gray arrow is \(\bar y\mathbf 1\). Drag the blue tip.`, tx`観測の空間です。各軸が 1 つのデータ点です。データベクトル \(\mathbf y\)（青）、\(\mathbf 1\) と \(\mathbf x\) が張る平面（青緑）、その上の当てはめベクトル \(\hat{\mathbf y}\)、平面と直角に交わる残差 \(\mathbf e\)（オレンジ）です。灰色の矢印は \(\bar y\mathbf 1\) です。青い先端をドラッグしてください。`));
      L.setText(st.cap2, T(tx`The same fit as a line through the three points \((x_i,y_i)\). Orange segments are the residuals \(e_i\), the components of \(\mathbf e\). Drag the points.`, tx`同じ当てはめを、3 点 \((x_i,y_i)\) を通る直線として見たものです。オレンジの線分が残差 \(e_i\)、つまり \(\mathbf e\) の成分です。点をドラッグしてください。`));
      L.setText(st.cap3, T(tx`The right triangle of regression: \(\text{SST}=\text{SSR}+\text{SSE}\).`, tx`回帰の直角三角形：\(\text{SST}=\text{SSR}+\text{SSE}\)。`));
      projPanels(st, ctx, v, F, x, y);
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', label: T(tx`data \(\mathbf y\)`, tx`データ \(\mathbf y\)`) }, { c: 'c3', label: T(tx`fit \(\hat{\mathbf y}=H\mathbf y\) and its plane`, tx`当てはめ \(\hat{\mathbf y}=H\mathbf y\) とその平面`) }, { c: 'c2', label: T(tx`residual \(\mathbf e\)`, tx`残差 \(\mathbf e\)`) }, { c: 'muted', label: tx`\(\bar y\mathbf 1\)` }]);
      const H = hat(x);
      ctx.readout([
        { k: tx`\(\hat\beta_0,\ \hat\beta_1\)`, v: tx`\(${fmt(F.b0, 3)},\ ${fmt(F.b1, 3)}\)`, tone: 'key' },
        { k: tx`\(\hat{\mathbf y}\)`, v: tx`\((${F.yh.map((q) => fmt(q, 3)).join(',\ ')})\)` },
        { k: T(tx`\(\mathbf e\), with \(\mathbf 1\cdot\mathbf e\) and \(\mathbf x\cdot\mathbf e\)`, tx`\(\mathbf e\) と \(\mathbf 1\cdot\mathbf e\)、\(\mathbf x\cdot\mathbf e\)`), v: tx`\((${F.e.map((q) => fmt(q, 3)).join(',\ ')});\ ${fmt(Math.abs(F.e.reduce((s, q) => s + q, 0)) < 1e-9 ? 0 : F.e.reduce((s, q) => s + q, 0), 3)},\ ${fmt(Math.abs(v3.dot(x, F.e)) < 1e-9 ? 0 : v3.dot(x, F.e), 3)}\)` },
        { k: tx`\(\text{SST}=\text{SSR}+\text{SSE}\)`, v: tx`\(${fmt(F.sst, 3)}=${fmt(F.ssr, 3)}+${fmt(F.sse, 3)}\)` },
        { k: tx`\(R^2\)`, v: tx`\(${fmt(F.r2, 3)}\)` },
        { k: T(tx`leverages \(h_{ii}\)`, tx`てこ比 \(h_{ii}\)`), v: tx`\(${H.map((r, i) => fmt(r[i], 3)).join(',\ ')}\)` },
      ], Math.max(...F.lev) > 0.9 ? T(tx`One design point sits far from the others: its leverage is close to 1, so the line passes almost through it whatever its \(y\).`, tx`1 つの計画点がほかから離れています。そのてこ比は 1 に近いので、直線は \(y\) の値によらずほぼその点を通ります。`) : T(tx`The residual is perpendicular to the plane, so it has no component along \(\mathbf 1\) or \(\mathbf x\): those are the normal equations.`, tx`残差は平面に垂直なので、\(\mathbf 1\) の方向にも \(\mathbf x\) の方向にも成分をもちません。これが正規方程式です。`));
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 1.0 : 0.85, maxH: 520, camera: [7.4, 0.2, 2.6], target: [0.5, 0.7, 0.6], fov: 34,
        label: T('3D view of the data vector, the column-space plane of the design, the fitted vector and the residual at a right angle. Drag the tip of the data vector.', 'データベクトル、計画行列の列空間の平面、当てはめベクトル、直角に交わる残差の 3D 図です。データベクトルの先端をドラッグしてください。'),
        init(S) {
          st.flat = false;
          S.axes({ len: 2.6, names: [tx`\(y_1\)`, tx`\(y_2\)`, tx`\(y_3\)`], negFrac: 0.6 });
          const planeFn = (a, b) => { const B = st.basis; return v3.add(v3.mul(B[0], a), v3.mul(B[1], b)); };
          st.basisOf = (xx) => { const u1 = v3.unit([1, 1, 1]), mx = (xx[0] + xx[1] + xx[2]) / 3, u2 = v3.unit(xx.map((q) => q - mx)); return [u1, u2]; };
          st.basis = st.basisOf(st.x);
          st.plane = S.surface(planeFn, { u: [-1.6, 3.4], v: [-2.2, 2.2], nu: 2, nv: 2, c: 'c3', opacity: 0.26, rough: 0.5 });
          st.planeFn = planeFn;
          st.grid = S.lines([], { c: 'c3', opacity: 0.45 });
          st.aY = S.arrow([0, 0, 0], [1, 1, 1], { c: 'c1', r: 0.03 });
          st.aH = S.arrow([0, 0, 0], [1, 1, 1], { c: 'c3', r: 0.03 });
          st.aE = S.arrow([0, 0, 0], [0, 0, 1], { c: 'c2', r: 0.026 });
          st.aM = S.arrow([0, 0, 0], [1, 1, 1], { c: 'muted', r: 0.022 });
          st.corner = S.lines([], { c: 'ink', opacity: 0.9 });
          st.lY = S.label(tx`\(\mathbf y\)`, [0, 0, 0], { c: 'c1' }); st.lH = S.label(tx`\(\hat{\mathbf y}\)`, [0, 0, 0], { c: 'c3' }); st.lE = S.label(tx`\(\mathbf e\)`, [0, 0, 0], { c: 'c2', small: true });
          st.h = S.handle([1, 1, 1], { c: 'c1', r: 0.08, facing: true, onDrag: (p) => { const q = [p.x, p.y, p.z].map((c) => clamp(Math.round((c / SC) * 10) / 10, -3, 4)); ctx.set('y1', q[0], true); ctx.set('y2', q[1], true); ctx.set('y3', q[2]); return q.map((c) => c * SC); } });
          S.settle?.(3000);
        },
        update(S) {
          const F2 = st.F, yy = st.y; st.basis = st.basisOf(st.x); st.plane.update(st.planeFn);
          const B = st.basis, segs = []; for (let i = -1; i <= 3; i++) segs.push([v3.add(v3.mul(B[0], i), v3.mul(B[1], -2.2)), v3.add(v3.mul(B[0], i), v3.mul(B[1], 2.2))]); for (let i = -2; i <= 2; i++) segs.push([v3.add(v3.mul(B[0], -1.6), v3.mul(B[1], i * 1.1)), v3.add(v3.mul(B[0], 3.4), v3.mul(B[1], i * 1.1))]);
          st.grid.update(segs);
          const Y = yy.map((c) => c * SC), Hh = F2.yh.map((c) => c * SC), Mv = [F2.my * SC, F2.my * SC, F2.my * SC], E = v3.sub(Y, Hh);
          st.aY.set([0, 0, 0], Y); st.aH.set([0, 0, 0], Hh); st.aE.set(Hh, E); st.aM.set([0, 0, 0], Mv);
          const d1 = v3.unit(E), d2 = v3.unit(v3.sub(Mv, Hh)), q = 0.14;
          st.corner.update(v3.norm(E) > 0.05 && v3.norm(v3.sub(Mv, Hh)) > 0.05 ? [[v3.add(Hh, v3.mul(d1, q)), v3.add(v3.add(Hh, v3.mul(d1, q)), v3.mul(d2, q))], [v3.add(v3.add(Hh, v3.mul(d1, q)), v3.mul(d2, q)), v3.add(Hh, v3.mul(d2, q))]] : []);
          st.lY.set(Y); st.lH.set(Hh); st.lE.set(v3.add(Hh, v3.mul(E, 0.5))); st.h.at(Y);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const g = L.fig(st.v3, { x: [-1, 1], y: [-1, 1], equal: true, axes: false, grid: false, maxH: 300 });
          const a = Math.sqrt(F.ssr), b = Math.sqrt(F.sse), m = Math.max(a, b, 0.3) * 1.3;
          g.seg([-0.9, -0.6], [0.9, -0.6], { c: 'c3', w: 3 }); g.text(0.9, -0.6, T('column space', '列空間'), { small: true, dy: 16, anchor: 'end', layer: 'main' });
          g.arrow([-0.6, -0.6], [-0.6 + (1.4 * a) / m, -0.6], { c: 'c3', w: 2.6 }); g.arrow([-0.6, -0.6], [-0.6 + (1.4 * a) / m, -0.6 + (1.4 * b) / m], { c: 'c1', w: 2.6 }); g.arrow([-0.6 + (1.4 * a) / m, -0.6], [-0.6 + (1.4 * a) / m, -0.6 + (1.4 * b) / m], { c: 'c2', w: 2.6 });
        },
      });
    },
  };

  /* ================= 2. sampling distribution of the slope ================= */
  function hist(vals, lo, hi, nb) { const h = (hi - lo) / nb, c = new Array(nb).fill(0); for (const v of vals) { const k = Math.floor((v - lo) / h); if (k >= 0 && k < nb) c[k]++; } return { h, c }; }
  const npdf = (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));
  D['lm-gauss-markov'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const key = `${v.n}|${v.sigma}|${v.spread}|${v.seed}`;
      if (st.key !== key) { st.key = key; st.E = experiments(v.n, v.sigma, v.spread, v.seed); }
      const E = st.E, K = E.out.length, n = v.n, x = E.x;
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1);
      L.setText(cap1, T(tx`One experiment: \(n=${n}\) points around the true line \(y=1+0.5x\) (dashed), with the least-squares fit (blue) and the line through the two end points (orange). Both are unbiased; the blue one wobbles less.`, tx`1 回の実験です。本当の直線 \(y=1+0.5x\)（破線）のまわりの \(n=${n}\) 個の点と、最小二乗の当てはめ（青）、両端の 2 点を通る直線（オレンジ）です。どちらも不偏ですが、青のほうがぶれが小さくなります。`));
      const xr = [0, v.spread + 2], ys = E.out.flatMap((o) => o.y), yr = [Math.min(...ys.slice(0, 2000)) - 0.5, Math.max(...ys.slice(0, 2000)) + 0.5];
      const f1 = L.fig(c1, { x: xr, y: yr, aspect: 0.7, maxH: 330, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
      f1.line(xr.map((xx) => [xx, B0 + B1 * xx]), { c: 'ink', w: 1.4, dash: '6 4', layer: 'main' });
      const drawExp = (j) => {
        f1.clear('over'); const o = E.out[j];
        f1.line(xr.map((xx) => [xx, o.b0 + o.b1 * xx]), { c: 'c1', w: 2.4, layer: 'over' });
        f1.line([[x[0], o.y[0]], [x[n - 1], o.y[n - 1]]].map(([a, b]) => [a, b]), { c: 'c2', w: 2, layer: 'over' });
        x.forEach((xi, i) => f1.dot(xi, o.y[i], { c: 'ink', r: 3.2, layer: 'over' }));
      };
      // the slope histograms
      const cap2 = L.h('p', 'lab-cap', c2);
      L.setText(cap2, T(tx`Slopes from \(${K}\) experiments: least squares (blue bars) and end points (orange outline), with their normal densities of standard deviation \(\sigma/\sqrt{S_{xx}}\) and \(\sqrt2\sigma/(x_n-x_1)\).`, tx`\(${K}\) 回の実験での傾きです。最小二乗（青い棒）と両端（オレンジの枠）を、標準偏差 \(\sigma/\sqrt{S_{xx}}\) と \(\sqrt2\sigma/(x_n-x_1)\) の正規密度とともに示します。`));
      const W = 4 * E.sdEnd, lo = B1 - W, hi = B1 + W, nb = 36;
      const fh = L.fig(c2, { x: [lo, hi], y: [0, npdf(B1, B1, E.sdOLS) * 1.25], aspect: 0.48, maxH: 200, xlabel: tx`\(\hat\beta_1\)`, ylabel: T('density', '密度') });
      fh.line(L.sample(lo, hi, 200, (b) => [b, npdf(b, B1, E.sdOLS)]), { c: 'c1', w: 2, layer: 'main' });
      fh.line(L.sample(lo, hi, 200, (b) => [b, npdf(b, B1, E.sdEnd)]), { c: 'c2', w: 2, layer: 'main' });
      fh.vline(B1, { c: 'ink', w: 1, dash: '4 4', layer: 'main' });
      const cap3 = L.h('p', 'lab-cap', c2);
      L.setText(cap3, T(tx`The standardized slope \(t=(\hat\beta_1-\beta_1)/\widehat{\text{SE}}\) against Student's \(t_{${n - 2}}\) (violet) and the normal curve (dashed). The shaded band is \(\pm t_{0.975,\,${n - 2}}\).`, tx`標準化した傾き \(t=(\hat\beta_1-\beta_1)/\widehat{\text{SE}}\) と、スチューデントの \(t_{${n - 2}}\)（紫）、正規曲線（破線）です。網かけの帯は \(\pm t_{0.975,\,${n - 2}}\) です。`));
      const ft = L.fig(c2, { x: [-5, 5], y: [0, 0.48], aspect: 0.42, maxH: 180, xlabel: tx`\(t\)`, ylabel: T('density', '密度') });
      ft.rect(-E.tq, 0, 2 * E.tq, 0.48, { c: 'hl', fill: 'hl', fo: 0.12, nostroke: true, layer: 'under' });
      ft.line(L.sample(-5, 5, 200, (t) => [t, npdf(t, 0, 1)]), { c: 'ink', w: 1.4, dash: '5 4', layer: 'main' });
      ft.line(L.sample(-5, 5, 200, (t) => [t, tPdf(t, n - 2)]), { c: 'c4', w: 2.2, layer: 'main' });
      const drawHists = (m) => {
        fh.clear('over'); ft.clear('over'); const sub = E.out.slice(0, Math.max(1, m));
        const H1 = hist(sub.map((o) => o.b1), lo, hi, nb), H2 = hist(sub.map((o) => o.end), lo, hi, nb), N = sub.length;
        H1.c.forEach((c, k) => c && fh.rect(lo + k * H1.h, 0, H1.h, c / (N * H1.h), { c: 'c1', fill: 'c1', fo: 0.32, w: 0.6, layer: 'over' }));
        fh.line(H2.c.flatMap((c, k) => [[lo + k * H2.h, c / (N * H2.h)], [lo + (k + 1) * H2.h, c / (N * H2.h)]]), { c: 'c2', w: 1.4, layer: 'over' });
        const Ht = hist(sub.map((o) => o.t), -5, 5, 40);
        Ht.c.forEach((c, k) => c && ft.rect(-5 + k * Ht.h, 0, Ht.h, c / (N * Ht.h), { c: 'c4', fill: 'c4', fo: 0.28, w: 0.6, layer: 'over' }));
      };
      drawExp(K - 1); drawHists(K);
      L.legend(ctx.host, [{ c: 'c1', label: T('least squares', '最小二乗') }, { c: 'c2', label: T('end-point slope', '両端の傾き') }, { c: 'c4', label: T(tx`Student \(t_{n-2}\)`, tx`スチューデントの \(t_{n-2}\)`) }, { c: 'ink', label: T('true line, normal curve', '本当の直線、正規曲線'), dash: true }]);
      const b1s = E.out.map((o) => o.b1), ends = E.out.map((o) => o.end), cov = E.out.filter((o) => o.cover).length / K;
      ctx.readout([
        { k: T(tx`\(\operatorname{sd}\hat\beta_1\): theory \(\sigma/\sqrt{S_{xx}}\), simulated`, tx`\(\operatorname{sd}\hat\beta_1\)：理論値 \(\sigma/\sqrt{S_{xx}}\)、シミュレーション`), v: tx`\(${fmt(E.sdOLS, 4)},\ ${fmt(sd(b1s), 4)}\)`, tone: 'key' },
        { k: T('end-point slope: theory, simulated', '両端の傾き：理論値、シミュレーション'), v: tx`\(${fmt(E.sdEnd, 4)},\ ${fmt(sd(ends), 4)}\)` },
        { k: T(tx`variance ratio, least squares to end points`, tx`分散の比（最小二乗／両端）`), v: tx`\(${fmt((E.sdOLS / E.sdEnd) ** 2, 3)}\)` },
        { k: T(tx`95% intervals covering \(\beta_1\)`, tx`\(\beta_1\) を含む 95% 区間の割合`), v: tx`\(${fmt(100 * cov, 1)}\%\)` },
        { k: tx`\(t_{0.975,\,n-2}\)`, v: tx`\(${fmt(E.tq, 3)}\)` },
      ], n <= 5 ? T(tx`With only \(${n - 2}\) degrees of freedom the \(t\) distribution has much heavier tails than the normal: using \(1.96\) here would cover far less than 95%.`, tx`自由度が \(${n - 2}\) しかないと、\(t\) 分布の裾は正規分布よりずっと重くなります。ここで \(1.96\) を使うと、95% よりずっと少ない割合しか含みません。`) : T(tx`Least squares uses every point, weighted by its distance from \(\bar x\); the end-point slope throws the middle away, and pays in variance.`, tx`最小二乗はすべての点を \(\bar x\) からの距離で重みづけて使います。両端の傾きは中ほどの点を捨てるので、分散でその代償を払います。`));
      const DUR = 12;
      st.anim = L.animator(ctx.host, (dt, t) => {
        if (t >= DUR) { drawExp(K - 1); drawHists(K); return false; }
        const m = Math.max(1, Math.floor((K * t * t) / (DUR * DUR))); drawExp(m - 1); drawHists(m); return true;
      }, { autoplay: false, once: true, initialT: DUR, duration: DUR, playLabel: T('Run the experiments', '実験を進める') });
    },
  };

  /* ================= 3. one-way ANOVA ================= */
  D['lm-anova'] = {
    render(ctx, v) {
      const k = clamp(Math.round(v.k), 2, 4), n = Math.round(v.n), mus = [v.mu1, v.mu2, v.mu3, v.mu4].slice(0, k), Z = noise(k, n, v.seed);
      const groups = Z.map((z, g) => z.map((q) => mus[g] + v.sigma * q)), A = anova(groups);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1);
      L.setText(cap1, T(tx`\(k=${k}\) groups of \(n=${n}\). Short black bars are the group means \(\bar y_g\), the dashed line the grand mean \(\bar y\); thin blue lines join each point to its group mean (within), the orange bars join group means to the grand mean (between). Drag the gold knobs, the true means \(\mu_g\).`, tx`\(n=${n}\) 個ずつの \(k=${k}\) 群です。短い黒い棒が群の平均 \(\bar y_g\)、破線が全体の平均 \(\bar y\) です。細い青い線は各点を群の平均と結び（群内）、オレンジの棒は群の平均を全体の平均と結びます（群間）。金色のつまみ、つまり本当の平均 \(\mu_g\) をドラッグしてください。`));
      const all = groups.flat(), ylo = Math.min(1.5, ...all) - 0.3, yhi = Math.max(10.5, ...all) + 0.3;
      const f = L.fig(c1, { x: [0.4, k + 0.6], y: [ylo, yhi], aspect: 0.8, maxH: 400, xlabel: T('group', '群'), ylabel: tx`\(y\)`, ticksX: Array.from({ length: k }, (_, g) => [g + 1, String(g + 1)]) });
      f.hline(A.gm, { c: 'ink', w: 1.4, dash: '6 4' });
      groups.forEach((G, g) => {
        const X = g + 1;
        G.forEach((yv, i) => { const jx = X - 0.22 + (0.44 * (i + 0.5)) / n; f.seg([jx, A.means[g]], [jx, yv], { c: 'c1', w: 1, op: 0.55 }); f.dot(jx, yv, { c: 'ink', r: 2.8, layer: 'main' }); });
        f.rect(X + 0.27, Math.min(A.means[g], A.gm), 0.08, Math.abs(A.means[g] - A.gm), { c: 'c2', fill: 'c2', fo: 0.85, nostroke: true });
        f.seg([X - 0.26, A.means[g]], [X + 0.26, A.means[g]], { c: 'ink', w: 3 });
        f.handle(X - 0.36, mus[g], { c: 'hl', axis: 'y', bounds: [X - 0.36, X - 0.36, 2, 10], label: tx`\(\mu_${g + 1}\)`, onDrag: (_, yy) => ctx.set(`mu${g + 1}`, Math.round(clamp(yy, 2, 10) * 10) / 10) });
      });
      f.text(k + 0.55, A.gm, tx`\(\bar y\)`, { small: true, dy: -6, anchor: 'end', layer: 'main' });
      // sums of squares as stacked bars
      const cap2 = L.h('p', 'lab-cap', c2);
      L.setText(cap2, T(tx`The total sum of squares split into between-group and within-group parts, and the same parts divided by their degrees of freedom.`, tx`全平方和を群間と群内の部分に分けたものと、それぞれを自由度で割ったものです。`));
      const sb = L.fig(c2, { x: [0, Math.max(A.sst, A.msb + A.msw) * 1.05], y: [0, 2], aspect: 0.3, maxH: 120, ticksY: [[0.5, 'MS'], [1.5, 'SS']], xlabel: T('sum of squares, mean square', '平方和、平均平方') });
      sb.rect(0, 1.15, A.ssb, 0.7, { c: 'c2', fill: 'c2', fo: 0.75, nostroke: true }); sb.rect(A.ssb, 1.15, A.ssw, 0.7, { c: 'c1', fill: 'c1', fo: 0.55, nostroke: true });
      sb.rect(0, 0.15, A.msb, 0.7, { c: 'c2', fill: 'c2', fo: 0.75, nostroke: true }); sb.rect(A.msb, 0.15, A.msw, 0.7, { c: 'c1', fill: 'c1', fo: 0.55, nostroke: true });
      // the F distribution
      const cap3 = L.h('p', 'lab-cap', c2);
      L.setText(cap3, T(tx`The null distribution \(F_{${A.d1},\,${A.d2}}\) with its 5% critical value (dashed) and the observed \(F\) (gold); the shaded tail is the \(p\)-value.`, tx`帰無分布 \(F_{${A.d1},\,${A.d2}}\) と 5% 臨界値（破線）、観測された \(F\)（金色）です。網かけの裾が \(p\) 値です。`));
      const Fmax = Math.max(6, A.Fc * 1.8, Math.min(A.F * 1.15, 40)), pk = Math.max(...L.sample(0.02, Fmax, 200, (q) => [q, fPdf(q, A.d1, A.d2)]).map((p) => p[1]));
      const fF = L.fig(c2, { x: [0, Fmax], y: [0, Math.min(pk, 1.5) * 1.12], aspect: 0.5, maxH: 210, xlabel: tx`\(F\)`, ylabel: T('density', '密度') });
      const Fo = Math.min(A.F, Fmax);
      if (A.F < Fmax) fF.area(L.sample(Fo, Fmax, 120, (q) => [q, Math.min(fPdf(q, A.d1, A.d2), 1.6)]), { c: 'hl', fo: 0.3, base: 0 });
      fF.line(L.sample(0.01, Fmax, 300, (q) => [q, Math.min(fPdf(q, A.d1, A.d2), Math.min(pk, 1.5) * 1.12)]), { c: 'c4', w: 2.4 });
      fF.vline(A.Fc, { c: 'ink', w: 1.4, dash: '5 4' }); fF.text(A.Fc, Math.min(pk, 1.5) * 0.5, tx`\(F_{0.95}\)`, { small: true, dx: 5, anchor: 'start', layer: 'main' });
      fF.vline(Fo, { c: 'hl', w: 2.4 }); if (A.F > Fmax) fF.text(Fmax, Math.min(pk, 1.5) * 0.6, tx`\(F=${fmt(A.F, 1)}\to\)`, { small: true, anchor: 'end', dx: -4, layer: 'main' });
      L.legend(ctx.host, [{ c: 'c2', label: T('between groups', '群間'), kind: 'fill' }, { c: 'c1', label: T('within groups', '群内'), kind: 'fill' }, { c: 'c4', label: tx`\(F_{k-1,\,N-k}\)` }, { c: 'hl', label: T(tx`observed \(F\), true means`, tx`観測された \(F\)、本当の平均`) }]);
      ctx.readout([
        { k: tx`\(\text{SST}=\text{SSB}+\text{SSW}\)`, v: tx`\(${fmt(A.sst, 2)}=${fmt(A.ssb, 2)}+${fmt(A.ssw, 2)}\)` },
        { k: tx`\(\text{MSB},\ \text{MSW}\)`, v: tx`\(${fmt(A.msb, 3)},\ ${fmt(A.msw, 3)}\)` },
        { k: tx`\(F=\text{MSB}/\text{MSW}\)`, v: tx`\(${fmt(A.F, 3)}\)`, tone: 'key' },
        { k: T(tx`5% critical value \(F_{0.95;\,${A.d1},${A.d2}}\)`, tx`5% 臨界値 \(F_{0.95;\,${A.d1},${A.d2}}\)`), v: tx`\(${fmt(A.Fc, 3)}\)` },
        { k: T(tx`\(p\)-value`, tx`\(p\) 値`), v: tx`\(${fmt(A.p, 3)}\)`, tone: A.p < 0.05 ? 'good' : 'warn' },
      ], A.p < 0.05 ? T(tx`\(F\) exceeds the critical value: reject equal means at the 5% level. MSW still estimates \(\sigma^2=${fmt(v.sigma ** 2, 3)}\); MSB is inflated by the spread of the true means.`, tx`\(F\) が臨界値を超えています。5% 水準で平均が等しいことを棄却します。MSW は依然として \(\sigma^2=${fmt(v.sigma ** 2, 3)}\) を推定していて、MSB が本当の平均のばらつきの分だけふくらんでいます。`)
        : T(tx`\(F\) is below the critical value: these data are consistent with equal means. Moving a true mean shifts its whole group, so SSW does not change at all.`, tx`\(F\) は臨界値より小さく、このデータは平均が等しいことと矛盾しません。本当の平均を動かすと群全体がずれるだけなので、SSW はまったく変わりません。`));
    },
  };
})();
