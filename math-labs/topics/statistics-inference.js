'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = window.LabDefs = window.LabDefs || {};
  const tx = String.raw;
  const nm = (x, d = 3) => fmt(x, d).replace(/−/g, '-');
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const gauss = (r) => { let u = 0; while (u === 0) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos((2 * Math.PI) * r()); };
  const phi = (z) => Math.exp(-z * z / 2) / Math.sqrt((2 * Math.PI));
  // inverse standard normal CDF (Acklam, relative error below 1.2e-9)
  function probit(p) {
    const a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02, 1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00];
    const b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02, 6.680131188771972e+01, -1.328068155288572e+01];
    const c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00, -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00];
    const d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00, 3.754408661907416e+00];
    const pl = 0.02425;
    if (p < pl) { const q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    if (p > 1 - pl) return -probit(1 - p);
    const q = p - 0.5, r = q * q;
    return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  }
  // Student t quantile via the regularized incomplete beta function
  const lgamma = (x) => { const g = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let y = x, tmp = x + 5.5; tmp -= (x + 0.5) * Math.log(tmp); let s = 1.000000000190015; for (const k of g) s += k / ++y; return -tmp + Math.log(2.5066282746310005 * s / x); };
  function betacf(a, b, x) { let c = 1, d = 1 - (a + b) * x / (a + 1); d = 1 / (Math.abs(d) < 1e-30 ? 1e-30 : d); let h = d; for (let m = 1; m <= 200; m++) { const m2 = 2 * m; let aa = m * (b - m) * x / ((a + m2 - 1) * (a + m2)); d = 1 + aa * d; d = 1 / (Math.abs(d) < 1e-30 ? 1e-30 : d); c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30; h *= d * c; aa = -(a + m) * (a + b + m) * x / ((a + m2) * (a + m2 + 1)); d = 1 + aa * d; d = 1 / (Math.abs(d) < 1e-30 ? 1e-30 : d); c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30; const del = d * c; h *= del; if (Math.abs(del - 1) < 3e-12) break; } return h; }
  function ibeta(x, a, b) { if (x <= 0) return 0; if (x >= 1) return 1; const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x)); return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b; }
  const tcdf = (t, nu) => { const x = nu / (nu + t * t), p = 0.5 * ibeta(x, nu / 2, 0.5); return t > 0 ? 1 - p : p; };
  const tquantB = (p, nu) => { let lo = -50, hi = 50; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (tcdf(m, nu) < p) lo = m; else hi = m; } return (lo + hi) / 2; };

  /* ---------- 1. sampling means ---------- */
  const SHAPES = [
    { name: T('normal', '正規'), draw: (r) => gauss(r), pdf: (z) => phi(z) },
    { name: T('skewed (exponential)', '歪んだ分布（指数）'), draw: (r) => -Math.log(1 - r()) - 1, pdf: (z) => (z >= -1 ? Math.exp(-(z + 1)) : 0) },
    { name: T('uniform', '一様'), draw: (r) => Math.sqrt(3) * (2 * r() - 1), pdf: (z) => (Math.abs(z) <= Math.sqrt(3) ? 1 / (2 * Math.sqrt(3)) : 0) },
  ];
  D.mean = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const n = Math.round(v.n), s = v.sigma, sh = SHAPES[Math.round(v.shape ?? 0)] || SHAPES[0], se = s / Math.sqrt(n), M = 200;
      // standardized draws: sample j always uses the same stream, so n and σ only rescale or extend it
      const samples = L.seq(M, (j) => { const r = rng(40503 * (j + 1) + 17 * Math.round(v.shape ?? 0)); return L.seq(n, () => sh.draw(r) * s); });
      const means = samples.map((xs) => xs.reduce((a, b) => a + b, 0) / n);
      L.h('p', 'lab-cap', ctx.host, T(tx`Population (${sh.name}, mean 0, \(\sigma=${nm(s, 2)}\)) and one sample of \(n=${n}\)`, tx`母集団（${sh.name}、平均0、\(\sigma=${nm(s, 2)}\)）と大きさ \(n=${n}\) の標本1つ`));
      const pdf = (x) => sh.pdf(x / s) / s;
      // the population axis spans ±4σ, the means axis ±4.5 SE, so both fill their frames whatever σ and n are
      const XR = 4 * s, W = 4.5 * se;
      const pmax = Math.max(...L.sample(-XR, XR, 400, pdf).map((p) => p[1]));
      const f = L.fig(ctx.host, { x: [-XR, XR], y: [-0.28 * pmax, pmax * 1.12], aspect: 0.32, minH: 170, maxH: 260, ticksY: [[0, '0']], xlabel: T(tx`value \(x\)`, tx`値 \(x\)`) });
      f.rect(-W, -0.28 * pmax, 2 * W, 1.4 * pmax, { c: 'muted', fo: 0.08, nostroke: true, layer: 'under' });
      f.area(L.sample(-XR, XR, 400, pdf), { c: 'c3', fo: 0.22 });
      f.line(L.sample(-XR, XR, 400, pdf), { c: 'c3', w: 2.2 });
      f.vline(0, { c: 'ink', dash: '5 4', w: 1.2 });
      L.h('p', 'lab-cap', ctx.host, T(tx`Means of ${M} samples (axis zoomed to the shaded window \(\pm${nm(W, 2)}\))`, tx`${M} 個の標本平均（網掛けの窓 \(\pm${nm(W, 2)}\) に拡大）`));
      const g = L.fig(ctx.host, { x: [-W, W], y: [0, 1], aspect: 0.3, minH: 190, maxH: 280, xlabel: T(tx`sample mean \(\bar x\)`, tx`標本平均 \(\bar x\)`), ticksY: [[0, '0']] });
      const bw = se / 2.5, peak = phi(0) / se;
      const G = { ymax: 1 };
      const nb = Math.ceil(2 * W / bw);
      const counts = new Array(nb).fill(0);
      // rescale the lower figure's y to fit the theoretical density
      const ymax = peak * 1.3;
      const Y = (y) => y / ymax; // plot in 0..1
      void G;
      let shown = -1;
      const draw = (k) => {
        counts.fill(0);
        for (let j = 0; j < k; j++) { const b = Math.floor((means[j] + W) / bw); if (b >= 0 && b < nb) counts[b]++; }
        g.clear('main');
        counts.forEach((c, b) => { if (c) g.rect(-W + b * bw, 0, bw, Y(c / (M * bw)), { c: 'c1', fo: 0.45, w: 0.8 }); });
        const cur = Math.max(0, k - 1), xs = samples[cur], mu = means[cur];
        f.clear('over');
        xs.forEach((x, i) => f.dot(x, -0.1 * pmax - (i % 3) * 0.05 * pmax, { c: 'c1', r: 2.6, op: 0.75 }));
        f.seg([mu, -0.26 * pmax], [mu, pmax * 1.05], { c: 'hl', w: 2.4, layer: 'over' });
        f.text(mu, pmax * 1.05, tx`\(\bar x=${nm(mu, 3)}\)`, { dy: 2, dx: 6, anchor: 'start', small: true });
        g.clear('over');
        g.line(L.sample(-W, W, 300, (x) => Y(phi(x / se) / se)), { c: 'c2', w: 2.4, layer: 'over' });
        g.seg([-se, Y(peak) * 1.12], [se, Y(peak) * 1.12], { c: 'ink', w: 1.6, layer: 'over' });
        g.text(se, Y(peak) * 1.12, tx`\(\pm\mathrm{SE}=\pm${nm(se, 3)}\)`, { anchor: 'start', dx: 6, dy: 4, small: true });
        if (k > 0) g.dot(mu, 0, { c: 'hl', r: 5.5 });
        shown = k;
      };
      ctx.state.anim = L.animator(ctx.host, (dt, t, label) => {
        const k = Math.min(M, 1 + Math.floor(t * 24));
        if (k !== shown) draw(k);
        label.textContent = k < M ? T(`${k} samples`, `${k} 標本`) : '';
        return k < M;
      }, { autoplay: false, once: true, initialT: 1e6, playLabel: T('Draw the samples again', '標本を引き直す') });
      L.legend(ctx.host, [{ kind: 'fill', c: 'c3', label: T('population density', '母集団の密度') }, { kind: 'dot', c: 'c1', label: T('one sample', '1つの標本') }, { c: 'hl', label: T('its mean', 'その平均') }, { kind: 'fill', c: 'c1', label: T('histogram of sample means', '標本平均のヒストグラム') }, { c: 'c2', label: tx`\(N(0,\sigma^2/n)\)` }]);
      const mm = means.reduce((a, b) => a + b, 0) / M, sdm = Math.sqrt(means.reduce((a, b) => a + (b - mm) ** 2, 0) / (M - 1));
      ctx.readout([{ k: tx`\(\mathrm{SE}=\sigma/\sqrt n\)`, v: fmt(se, 4), tone: 'key' }, { k: T(`SD of the ${M} means`, `${M} 個の平均の標準偏差`), v: fmt(sdm, 4) }, { k: T('average of the means', '平均の平均'), v: mm.toFixed(3).replace('-', '−') }],
        Math.round(v.shape ?? 0) === 1 && n < 15 ? T(tx`With a skewed population and small \(n\), the means are still visibly skewed.`, tx`歪んだ母集団で \(n\) が小さいと、平均の分布にも歪みが残ります。`) : T(tx`Quadruple \(n\) to halve the spread of the means.`, tx`\(n\) を4倍にすると平均のばらつきは半分になります。`));
    },
  };

  /* ---------- 2. confidence intervals ---------- */
  D.interval = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const n = Math.round(v.n), level = v.level, mu = 10, sigma = 2, K = 50;
      const z = probit(1 - (1 - level) / 2), half = z * sigma / Math.sqrt(n);
      const means = L.seq(K, (j) => { const r = rng(7919 * (j + 3)); let s = 0; for (let i = 0; i < n; i++) s += gauss(r); return mu + sigma * s / n; });
      const hit = means.map((m) => Math.abs(m - mu) <= half);
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Where \(z_{\alpha/2}\) comes from: the central ${Math.round(level * 100)}% of \(N(0,1)\)`, tx`\(z_{\alpha/2}\) の由来：\(N(0,1)\) の中央 ${Math.round(level * 100)}%`));
      const f = L.fig(c1, { x: [-3.6, 3.6], y: [0, 0.46], aspect: 0.75, maxH: 330, xlabel: tx`\(z\)`, ticksY: [[0, '0'], [0.2, '0.2'], [0.4, '0.4']] });
      f.area(L.sample(-z, z, 200, phi), { c: 'c1', fo: 0.3 });
      f.area(L.sample(-3.6, -z, 80, phi), { c: 'c2', fo: 0.3 });
      f.area(L.sample(z, 3.6, 80, phi), { c: 'c2', fo: 0.3 });
      f.line(L.sample(-3.6, 3.6, 300, phi), { c: 'ink', w: 2 });
      f.vline(z, { c: 'c1', dash: false, w: 1.6 }); f.vline(-z, { c: 'c1', dash: false, w: 1.6 });
      f.text(z, 0.36, tx`\(z=${nm(z, 3)}\)`, { anchor: 'start', dx: 5, small: true, c: 'c1' });
      f.text(0, 0.14, `${fmt(level * 100, 0)}%`, {});
      f.text(-3.3, 0.06, `${fmt((1 - level) * 50, 1)}%`, { small: true, c: 'c2', anchor: 'start' });
      L.h('p', 'lab-cap', c2, T(tx`${K} samples of size \(n=${n}\) from a population with \(\mu=10\), \(\sigma=2\)`, tx`\(\mu=10\)、\(\sigma=2\) の母集団からの大きさ \(n=${n}\) の標本 ${K} 個`));
      const g = L.fig(c2, { x: [mu - 4.2, mu + 4.2], y: [0, K + 1], aspect: 0.75, maxH: 330, xlabel: T(tx`interval \(\bar x\pm z\sigma/\sqrt n\)`, tx`区間 \(\bar x\pm z\sigma/\sqrt n\)`), ticksY: [[1, '1'], [25, '25'], [50, '50']] });
      g.vline(mu, { c: 'ink', dash: '6 4', w: 1.6, layer: 'under' });
      g.text(mu, K + 1, tx`\(\mu\)`, { dx: 8, dy: 14, anchor: 'start' });
      let shown = -1;
      const draw = (k) => {
        g.clear('main'); g.clear('over');
        for (let j = 0; j < k; j++) {
          const y = j + 1, c = hit[j] ? 'c1' : 'c2';
          g.seg([means[j] - half, y], [means[j] + half, y], { c, w: hit[j] ? 2 : 3 });
          g.dot(means[j], y, { c, r: hit[j] ? 2.4 : 3.4 });
        }
        shown = k;
      };
      ctx.state.anim = L.animator(ctx.host, (dt, t, label) => {
        const k = Math.min(K, Math.floor(t * 10));
        if (k !== shown) draw(k);
        label.textContent = k < K ? `${k} / ${K}` : '';
        return k < K;
      }, { autoplay: false, once: true, initialT: 1e6, playLabel: T('Repeat the experiment', '実験を繰り返す') });
      const miss = hit.filter((h) => !h).length;
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`interval covers \(\mu\)`, tx`\(\mu\) を含む区間`) }, { c: 'c2', label: T(tx`interval misses \(\mu\)`, tx`\(\mu\) を外した区間`) }, { c: 'ink', dash: true, label: T(tx`true mean \(\mu\)`, tx`真の平均 \(\mu\)`) }]);
      ctx.readout([{ k: tx`\(z_{\alpha/2}\)`, v: fmt(z, 3) }, { k: tx`\(\mathrm{SE}=\sigma/\sqrt n\)`, v: fmt(sigma / Math.sqrt(n), 3) }, { k: T(tx`half-width \(z_{\alpha/2}\,\mathrm{SE}\)`, tx`半幅 \(z_{\alpha/2}\,\mathrm{SE}\)`), v: fmt(half, 3), tone: 'key' }, { k: T(tx`intervals missing \(\mu\)`, tx`\(\mu\) を外した区間`), v: `${miss} / ${K}` }, { k: T('expected misses', '期待される外れ'), v: fmt(K * (1 - level), 1) }],
        T('Changing the level keeps the same samples and only rescales every interval.', '信頼水準を変えても標本は同じで、すべての区間の幅だけが変わります。'));
    },
  };

  /* ---------- 3. least squares ---------- */
  D.regression = {
    render(ctx, v) {
      const st = ctx.state, key = `${v.slope}|${v.noise}`, n = 12;
      if (st.key !== key) {
        const r = rng(2718);
        st.pts = L.seq(n, (i) => { const x = 0.1 + i * 1.8 / (n - 1) + (r() - 0.5) * 0.06, e = gauss(r); return [x, 1 + v.slope * x + v.noise * e]; });
        st.key = key;
      }
      const P = st.pts, xb = P.reduce((a, p) => a + p[0], 0) / n, yb = P.reduce((a, p) => a + p[1], 0) / n;
      const Sxx = P.reduce((a, p) => a + (p[0] - xb) ** 2, 0), Sxy = P.reduce((a, p) => a + (p[0] - xb) * (p[1] - yb), 0), Syy = P.reduce((a, p) => a + (p[1] - yb) ** 2, 0);
      const b1 = Sxy / Sxx, b0 = yb - b1 * xb, fit = (x) => b0 + b1 * x;
      const res = P.map(([x, y]) => y - fit(x)), SSR = res.reduce((a, e) => a + e * e, 0), s2 = SSR / (n - 2), s = Math.sqrt(s2);
      const tq_ = tquantB(0.975, n - 2), R2 = Syy > 0 ? 1 - SSR / Syy : 1;
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T('Data, least-squares line and 95% confidence band for the mean response', 'データ、最小二乗直線、平均応答の95%信頼帯'));
      const band = (x, sg) => fit(x) + sg * tq_ * s * Math.sqrt(1 / n + (x - xb) ** 2 / Sxx);
      // y-axis follows the data and the band, with padding, rounded to halves so it does not jitter while a point is dragged
      const ys = P.map((p) => p[1]).concat([band(0, -1), band(0, 1), band(2, -1), band(2, 1), 1, 1 + 2 * v.slope]);
      const yLo = Math.min(...ys), yHi = Math.max(...ys), padY = Math.max(0.3, 0.12 * (yHi - yLo));
      const Y0 = Math.floor((yLo - padY) * 2) / 2, Y1 = Math.ceil((yHi + padY) * 2) / 2;
      const f = L.fig(c1, { x: [0, 2], y: [Y0, Y1], aspect: 0.85, maxH: 400, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
      f.poly(L.sample(0, 2, 80, (x) => [x, band(x, 1)]).concat(L.sample(0, 2, 80, (x) => [2 - x, band(2 - x, -1)])), { c: 'c1', fo: 0.14, w: 0, layer: 'under' });
      f.line([[0, 1], [2, 1 + 2 * v.slope]], { c: 'muted', w: 1.6, dash: '6 5' });
      P.forEach(([x, y], i) => f.seg([x, y], [x, fit(x)], { c: 'c2', w: 1.8, op: 0.85 }));
      f.line([[0, fit(0)], [2, fit(2)]], { c: 'c1', w: 2.8 });
      P.forEach(([x, y], i) => f.handle(x, y, { c: 'ink', r: 5, label: T(`Data point ${i + 1}`, `データ点 ${i + 1}`), bounds: [0.02, 1.98, Y0 + 0.1, Y1 - 0.1], onDrag: (nx, ny) => { st.pts[i] = [nx, ny]; ctx.redraw(); } }));
      f.dot(xb, yb, { c: 'hl', r: 5 });
      f.text(xb, yb, tx`\((\bar x,\bar y)\)`, { dx: 10, dy: -12, anchor: 'start', small: true });
      L.h('p', 'lab-cap', c2, T(tx`Residuals \(e_i=y_i-\hat y_i\) against \(x\)`, tx`\(x\) に対する残差 \(e_i=y_i-\hat y_i\)`));
      const rm = Math.max(0.5, ...res.map(Math.abs)) * 1.2;
      const g = L.fig(c2, { x: [0, 2], y: [-rm, rm], aspect: 0.85, maxH: 400, xlabel: tx`\(x\)`, ylabel: T(tx`residual \(e_i\)`, tx`残差 \(e_i\)`) });
      g.hline(0, { c: 'c1', dash: false, w: 2 });
      P.forEach(([x], i) => { g.seg([x, 0], [x, res[i]], { c: 'c2', w: 2 }); g.dot(x, res[i], { c: 'c2', r: 3.5 }); });
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`fitted line \(\hat y=\hat\beta_0+\hat\beta_1x\)`, tx`回帰直線 \(\hat y=\hat\beta_0+\hat\beta_1x\)`) }, { kind: 'fill', c: 'c1', label: T(tx`95% band for the mean of \(y\)`, tx`\(y\) の平均の95%信頼帯`) }, { c: 'muted', dash: true, label: T(tx`true line \(y=1+\beta_1x\)`, tx`真の直線 \(y=1+\beta_1x\)`) }, { c: 'c2', label: T('residuals', '残差') }]);
      const se1 = s / Math.sqrt(Sxx);
      ctx.readout([{ k: tx`\(\hat\beta_1\)`, v: `${fmt(b1, 3)} ± ${fmt(tq_ * se1, 3)}`, tone: 'key' }, { k: tx`\(\hat\beta_0\)`, v: fmt(b0, 3) }, { k: T('sum of squared residuals', '残差平方和'), v: fmt(SSR, 4) }, { k: tx`\(R^2\)`, v: fmt(R2, 3) }, { k: T('residuals sum to', '残差の和'), v: fmt(res.reduce((a, e) => a + e, 0), 3) }],
        T(tx`Drag any point: the line always passes through \((\bar x,\bar y)\), and a point far from \(\bar x\) pulls the slope hardest.`, tx`点をドラッグできます。直線は常に \((\bar x,\bar y)\) を通り、\(\bar x\) から遠い点ほど傾きを強く動かします。`));
    },
  };
  /* ---------- shared distribution functions for experiments 4 to 6 ---------- */
  // regularized lower incomplete gamma P(a, x): series below a + 1, Lentz continued fraction above
  function gammaP(a, x) {
    if (x <= 0) return 0;
    const lead = Math.exp(-x + a * Math.log(x) - lgamma(a));
    if (x < a + 1) { let t = 1 / a, s = t; for (let k = 1; k < 1000; k++) { t *= x / (a + k); s += t; if (Math.abs(t) < Math.abs(s) * 1e-15) break; } return s * lead; }
    let b = x + 1 - a, c = 1e300, d = 1 / b, h = d;
    for (let i = 1; i < 1000; i++) { const an = -i * (i - a); b += 2; d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300; c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-15) break; }
    return 1 - lead * h;
  }
  const tpdf = (t, nu) => Math.exp(lgamma((nu + 1) / 2) - lgamma(nu / 2) - 0.5 * Math.log(nu * Math.PI) - (nu + 1) / 2 * Math.log(1 + t * t / nu));
  const chi2pdf = (x, k) => (x <= 0 ? 0 : Math.exp((k / 2 - 1) * Math.log(x) - x / 2 - (k / 2) * Math.LN2 - lgamma(k / 2)));
  const chi2cdf = (x, k) => gammaP(k / 2, x / 2);
  const lbeta = (a, b) => lgamma(a) + lgamma(b) - lgamma(a + b);
  const fpdf = (x, a, b) => (x <= 0 ? 0 : Math.exp(0.5 * (a * Math.log(a * x) + b * Math.log(b) - (a + b) * Math.log(a * x + b)) - Math.log(x) - lbeta(a / 2, b / 2)));
  const fcdf = (x, a, b) => (x <= 0 ? 0 : ibeta(a * x / (a * x + b), a / 2, b / 2));
  // quantile of any continuous CDF by bracketing and bisection
  function quant(cdf, p, lo = 0, hi = 1) { while (cdf(hi) < p) hi *= 2; while (cdf(lo) > p) lo = lo < 0 ? lo * 2 : lo - 1; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (cdf(m) < p) lo = m; else hi = m; if (hi - lo < 1e-12 * Math.max(1, Math.abs(m))) break; } return (lo + hi) / 2; }
  const tq = (p, nu) => quant((t) => tcdf(t, nu), p, -1, 1);
  const chi2q = (p, k) => quant((x) => chi2cdf(x, k), p, 0, k + 1);
  const fq = (p, a, b) => quant((x) => fcdf(x, a, b), p, 0, 2);
  // the three sampling distributions, as used by experiment 4
  function dist(kind, d1, d2) {
    if (kind === 0) {
      const crit = tq(0.975, d1), X = Math.min(6, Math.max(4.2, tq(0.99, d1) * 1.12));
      return { pdf: (t) => tpdf(t, d1), cdf: (t) => tcdf(t, d1), lo: -X, hi: X, crit, two: true, mean: d1 > 1 ? 0 : NaN, vr: d1 > 2 ? d1 / (d1 - 2) : NaN };
    }
    if (kind === 1) {
      const crit = chi2q(0.95, d1);
      return { pdf: (x) => chi2pdf(x, d1), cdf: (x) => chi2cdf(x, d1), lo: 0, hi: chi2q(0.998, d1), crit, two: false, mean: d1, vr: 2 * d1 };
    }
    const crit = fq(0.95, d1, d2);
    return { pdf: (x) => fpdf(x, d1, d2), cdf: (x) => fcdf(x, d1, d2), lo: 0, hi: Math.min(12, Math.max(3, fq(0.985, d1, d2))), crit, two: false, mean: d2 > 2 ? d2 / (d2 - 2) : NaN, vr: d2 > 4 ? 2 * d2 * d2 * (d1 + d2 - 2) / (d1 * (d2 - 2) ** 2 * (d2 - 4)) : NaN };
  }
  const meanVar = (xs) => { const N = xs.length; let m = 0; for (const x of xs) m += x; m /= N; let s = 0; for (const x of xs) s += (x - m) ** 2; return [m, s / (N - 1)]; };
  // N statistics of the chosen kind from standard normal samples of sizes n (and m)
  function simStats(kind, n, m, N, seed) {
    const r = rng(seed), out = new Float64Array(N);
    const draw = (k) => { const xs = new Float64Array(k); for (let i = 0; i < k; i++) xs[i] = gauss(r); return meanVar(xs); };
    for (let j = 0; j < N; j++) {
      const [mu, s2] = draw(n);
      out[j] = kind === 0 ? mu / Math.sqrt(s2 / n) : kind === 1 ? (n - 1) * s2 : s2 / draw(m)[1];
    }
    return out;
  }
  const median = (xs) => { const a = Array.from(xs).sort((p, q) => p - q), k = a.length >> 1; return a.length % 2 ? a[k] : (a[k - 1] + a[k]) / 2; };
  const mean = (xs) => { let s = 0; for (const x of xs) s += x; return s / xs.length; };
  // B bootstrap replicates of a statistic: resample x with replacement
  function bootstrap(x, B, stat, seed) {
    const r = rng(seed), n = x.length, out = new Float64Array(B), buf = new Float64Array(n);
    for (let b = 0; b < B; b++) { for (let i = 0; i < n; i++) buf[i] = x[Math.floor(r() * n)]; out[b] = stat(buf); }
    return out;
  }
  const quantileOf = (xs, p) => { const a = Array.from(xs).sort((u, w) => u - w), h = (a.length - 1) * p, i = Math.floor(h); return a[i] + (h - i) * ((a[Math.min(i + 1, a.length - 1)]) - a[i]); };
  // experiment 6: decompose a sample into its shadow on the equiangular line and the residual
  function decompose(x) {
    const n = x.length, xb = mean(x), r = x.map((xi) => xi - xb), rn = Math.hypot(...r), s = rn / Math.sqrt(n - 1);
    const along = Math.sqrt(n) * xb, theta = Math.atan2(rn, along);
    return { xb, r, rn, s, along, theta, t: s > 0 ? xb / (s / Math.sqrt(n)) : (xb === 0 ? 0 : Infinity * Math.sign(xb)) };
  }
  const LOGN = 0.6, popDraw = (r) => Math.exp(LOGN * gauss(r)), popPdf = (x) => (x <= 0 ? 0 : Math.exp(-((Math.log(x)) ** 2) / (2 * LOGN * LOGN)) / (x * LOGN * Math.sqrt((2 * Math.PI))));
  const STATS = [{ f: mean, true: Math.exp(LOGN * LOGN / 2), name: ['mean', '平均'], sym: tx`\bar x` }, { f: median, true: 1, name: ['median', '中央値'], sym: tx`\tilde x` }];
  // histogram of xs on [lo, hi] with nb bins, as densities
  function hist(xs, lo, hi, nb, k = xs.length) { const bw = (hi - lo) / nb, c = new Array(nb).fill(0); for (let j = 0; j < k; j++) { const b = Math.floor((xs[j] - lo) / bw); if (b >= 0 && b < nb) c[b]++; } return { bw, d: c.map((x) => x / (k * bw)) }; }

  /* ---------- 4. sampling distributions: t, chi-squared and F ---------- */
  const SNAMES = [['Student t', 'スチューデントの t'], ['chi-squared', 'カイ二乗'], ['F', 'F']];
  D['si-sampling'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const st = ctx.state, kind = Math.round(v.stat), n = Math.round(v.n), m = Math.round(v.m), d1 = n - 1, d2 = m - 1, N = 4000;
      const key = `${kind}|${n}|${m}`;
      if (st.key !== key) { st.key = key; st.vals = simStats(kind, n, m, N, 9001 + 31 * kind + 7 * n + 3 * m); }
      const vals = st.vals, Dd = dist(kind, d1, d2), nb = 44;
      const H = hist(vals, Dd.lo, Dd.hi, nb);
      const x0 = Dd.lo + 0.012 * (Dd.hi - Dd.lo), curve = L.sample(kind ? x0 : Dd.lo, Dd.hi, 320, Dd.pdf);
      const ymax = 1.15 * Math.max(...H.d, ...curve.map((q) => q[1]).filter(Number.isFinite), kind === 0 ? phi(0) : 0);
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const dfTeX = kind === 2 ? tx`F_{${d1},\,${d2}}` : kind === 1 ? tx`\chi^2_{${d1}}` : tx`t_{${d1}}`;
      L.h('p', 'lab-cap', c1, T(tx`${N} simulated values of the ${SNAMES[kind][0]} statistic and the exact density \(${dfTeX}\)`, tx`シミュレーションした${SNAMES[kind][1]}統計量 ${N} 個と厳密な密度 \(${dfTeX}\)`));
      const f = L.fig(c1, { x: [Dd.lo, Dd.hi], y: [0, ymax], aspect: 0.72, maxH: 360, xlabel: kind === 0 ? tx`\(t\)` : kind === 1 ? tx`\((n-1)s^2/\sigma^2\)` : tx`\(s_1^2/s_2^2\)`, ticksY: [[0, '0']] });
      const tail = (a, b) => L.sample(a, b, 80, Dd.pdf).map(([x, y]) => [x, Math.min(y, ymax)]);
      f.area(tail(Dd.crit, Dd.hi), { c: 'c2', fo: 0.32, layer: 'under' });
      if (Dd.two) f.area(tail(Dd.lo, -Dd.crit), { c: 'c2', fo: 0.32, layer: 'under' });
      if (kind === 0) f.line(L.sample(Dd.lo, Dd.hi, 200, phi), { c: 'muted', w: 1.6, dash: '6 4', layer: 'main' });
      f.line(curve.map(([x, y]) => [x, Math.min(y, ymax * 1.5)]), { c: 'c3', w: 2.6, layer: 'main' });
      f.vline(Dd.crit, { c: 'c2', w: 1.6 }); if (Dd.two) f.vline(-Dd.crit, { c: 'c2', w: 1.6 });
      if (Dd.crit < Dd.hi) f.text(Dd.crit, ymax * 0.9, tx`\(${nm(Dd.crit, 3)}\)`, { anchor: 'start', dx: 5, small: true, c: 'c2', layer: 'main' });
      else f.text(Dd.hi, ymax * 0.9, T(`critical value ${nm(Dd.crit, 1)}, off the scale`, `臨界値 ${nm(Dd.crit, 1)}（目盛りの外）`), { anchor: 'end', dx: -6, small: true, c: 'c2', layer: 'main' });
      let shown = -1;
      const draw = (k) => {
        const Hk = hist(vals, Dd.lo, Dd.hi, nb, k);
        f.clear('over');
        Hk.d.forEach((h, b) => { if (h) f.rect(Dd.lo + b * Hk.bw, 0, Hk.bw, Math.min(h, ymax), { c: 'c1', fo: 0.42, w: 0.6, layer: 'over' }); });
        shown = k;
      };
      ctx.state.anim = L.animator(ctx.host, (dt, t, label) => {
        const k = Math.min(N, Math.max(40, Math.floor(t * 400)));
        if (k !== shown) draw(k);
        L.setText(label, k < N ? T(`${k} values`, `${k} 個`) : '');
        return k < N;
      }, { autoplay: false, once: true, initialT: 1e6, playLabel: T('Simulate again', 'もう一度シミュレーションする') });
      // right: the 5% critical value against the degrees of freedom
      const NU = L.seq(40, (i) => i + 1);
      let crv, asym, cap, cur;
      if (kind === 0) { crv = NU.map((nu) => [nu, tq(0.975, nu)]); asym = probit(0.975); cap = T(tx`Two-sided 5% critical value \(t_{0.975,\nu}\) against \(\nu\); it falls to \(z=1.96\)`, tx`両側5%の臨界値 \(t_{0.975,\nu}\) と \(\nu\)。\(z=1.96\) に下がっていきます`); cur = d1; }
      else if (kind === 1) { crv = NU.map((nu) => [nu, chi2q(0.95, nu) / nu]); asym = 1; cap = T(tx`Upper 5% point divided by its mean, \(\chi^2_{0.95,\nu}/\nu\); it falls to 1`, tx`上側5%点を平均で割った \(\chi^2_{0.95,\nu}/\nu\)。1 に下がっていきます`); cur = d1; }
      else { crv = NU.map((nu) => [nu, fq(0.95, d1, nu)]); asym = chi2q(0.95, d1) / d1; cap = T(tx`Upper 5% point \(F_{0.95}(${d1},\nu)\) against the second degrees of freedom \(\nu\)`, tx`上側5%点 \(F_{0.95}(${d1},\nu)\) と2つ目の自由度 \(\nu\)`); cur = d2; }
      const yTop = Math.min(kind === 0 ? 7 : kind === 1 ? 4.2 : 20, Math.max(...crv.map((q) => q[1]))) * 1.08, yBot = Math.min(asym, ...crv.map((q) => q[1])) * 0.85;
      L.h('p', 'lab-cap', c2, cap);
      const g = L.fig(c2, { x: [0, 41], y: [kind === 0 ? 0 : yBot, yTop], aspect: 0.72, maxH: 360, xlabel: T(tx`degrees of freedom \(\nu\)`, tx`自由度 \(\nu\)`) });
      g.hline(asym, { c: 'muted', dash: '6 4', w: 1.4 });
      g.line(crv.map(([x, y]) => [x, Math.min(y, yTop)]), { c: 'c2', w: 2.4 });
      const cv = crv[cur - 1][1];
      if (cv <= yTop) g.dot(cur, cv, { c: 'hl', r: 6 }); else g.arrow([cur, yTop * 0.85], [cur, yTop * 0.99], { c: 'hl', w: 2.4 });
      L.legend(ctx.host, [{ kind: 'fill', c: 'c1', label: T('histogram of simulated values', 'シミュレーション値のヒストグラム') }, { c: 'c3', label: T('exact density', '厳密な密度') }].concat(kind === 0 ? [{ c: 'muted', dash: true, label: T(tx`standard normal \(N(0,1)\)`, tx`標準正規分布 \(N(0,1)\)`) }] : []).concat([{ kind: 'fill', c: 'c2', label: T('5% rejection region and critical values', '5%棄却域と臨界値') }]));
      const beyond = Array.from(vals).filter((x) => (Dd.two ? Math.abs(x) > Dd.crit : x > Dd.crit)).length / N;
      const [sm, sv] = meanVar(vals);
      ctx.readout([
        { k: T('critical value', '臨界値'), v: nm(Dd.crit, 4), tone: 'key' },
        { k: T('simulated fraction beyond it', 'それを超えたシミュレーション値の割合'), v: `${fmt(beyond * 100, 1)}%` },
        { k: T('exact mean, simulated', '厳密な平均、シミュレーション'), v: `${Number.isFinite(Dd.mean) ? nm(Dd.mean, 3) : T('undefined', '存在しない')}, ${nm(sm, 3)}` },
        { k: T('exact variance, simulated', '厳密な分散、シミュレーション'), v: `${Number.isFinite(Dd.vr) ? nm(Dd.vr, 3) : tx`\(\infty\)`}, ${nm(sv, 3)}` },
      ], kind === 0 && d1 <= 2 ? T('With so few degrees of freedom the variance is infinite, and the simulated variance never settles.', '自由度がこれほど小さいと分散は無限大で、シミュレーションの分散は落ち着きません。')
        : kind === 0 ? T('Increase n and the t curve closes onto the dashed normal curve.', 'n を大きくすると、t 曲線は破線の正規曲線に重なっていきます。')
          : kind === 1 ? T('The chi-squared mean is its degrees of freedom and its variance twice that.', 'カイ二乗分布の平均は自由度に、分散はその2倍に等しくなります。')
            : T('When both samples are large the ratio concentrates near 1.', '両方の標本が大きいと、比は1の近くに集中します。'));
    },
  };

  /* ---------- 5. the bootstrap ---------- */
  D['si-bootstrap'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const st = ctx.state, si = Math.round(v.stat), n = Math.round(v.n), B = Math.round(v.B), S = STATS[si];
      if (st.n !== n) { const r = rng(5150 + n); st.n = n; st.x = L.seq(n, () => popDraw(r)); st.imax = st.x.indexOf(Math.max(...st.x)); st.base = st.x[st.imax]; }
      const x = st.x, th = S.f(x);
      const bkey = `${si}|${n}|${B}|${x[st.imax]}`;
      if (st.bkey !== bkey) { st.bkey = bkey; st.boot = bootstrap(x, B, S.f, 271828 + n); }
      const tkey = `${si}|${n}`;
      if (st.tkey !== tkey) { st.tkey = tkey; const r = rng(161803 + n), M = 3000; st.tru = Float64Array.from(L.seq(M, () => S.f(L.seq(n, () => popDraw(r))))); }
      const boot = st.boot, [bm, bv] = meanVar(boot), seB = Math.sqrt(bv), [tm, tv] = meanVar(st.tru), seT = Math.sqrt(tv);
      const ql = quantileOf(boot, 0.025), qh = quantileOf(boot, 0.975);
      const W = 4.2 * Math.max(seB, seT), lo = th - W, hi = th + W;
      // the sample on a strip, above the population density
      const XM = Math.max(4.2, ...x.map((q) => q * 1.08)), pk = popPdf(Math.exp(-LOGN * LOGN));
      L.h('p', 'lab-cap', ctx.host, T(tx`The skewed population (lognormal, median 1) and one sample of \(n=${n}\); drag the gold point, the largest observation`, tx`歪んだ母集団（対数正規、中央値1）と大きさ \(n=${n}\) の標本1つ。最大の観測である金色の点をドラッグしてください`));
      const f = L.fig(ctx.host, { x: [0, XM], y: [-0.55 * pk, pk * 1.1], aspect: 0.26, minH: 150, maxH: 230, xlabel: tx`\(x\)`, ticksY: [[0, '0']] });
      f.area(L.sample(0.001, XM, 300, popPdf), { c: 'c3', fo: 0.2 });
      f.line(L.sample(0.001, XM, 300, popPdf), { c: 'c3', w: 1.8 });
      x.forEach((q, i) => { if (i !== st.imax) f.dot(q, -0.18 * pk - (i % 4) * 0.08 * pk, { c: 'c1', r: 3, op: 0.8 }); });
      f.seg([th, -0.5 * pk], [th, pk * 1.02], { c: 'ink', w: 1.8 });
      f.text(th, pk * 1.02, tx`\(${S.sym}=${nm(th, 3)}\)`, { anchor: 'start', dx: 6, dy: 2, small: true });
      f.handle(x[st.imax], -0.18 * pk - (st.imax % 4) * 0.08 * pk, { c: 'hl', axis: 'x', bounds: [0.05, XM * 0.98, -pk, pk], label: T('Largest observation', '最大の観測'), onDrag: (nx) => { st.x[st.imax] = Math.max(nx, Math.max(...st.x.filter((_, i) => i !== st.imax))); ctx.redraw(); } });
      L.h('p', 'lab-cap', ctx.host, T(tx`${B} bootstrap replicates \(\hat\theta^*\) of the ${S.name[0]}, the percentile interval, and the true sampling distribution`, tx`${S.name[1]}のブートストラップ複製 \(\hat\theta^*\) ${B} 個、パーセンタイル区間、真の標本分布`));
      // smoothed true sampling density, shifted to centre on the estimate
      const h = 1.06 * seT * Math.pow(st.tru.length, -0.2), sh = th - tm;
      const kde = (z) => { let s = 0; for (const u of st.tru) { const e = (z - sh - u) / h; if (e * e < 30) s += Math.exp(-e * e / 2); } return s / (st.tru.length * h * Math.sqrt((2 * Math.PI))); };
      const tcurve = L.sample(lo, hi, 140, kde), nb = 46;
      const H = hist(boot, lo, hi, nb);
      const ymax = 1.15 * Math.max(...H.d, ...tcurve.map((q) => q[1]));
      const g = L.fig(ctx.host, { x: [lo, hi], y: [0, ymax], aspect: 0.36, minH: 190, maxH: 300, xlabel: T(tx`bootstrap ${S.name[0]} \(\hat\theta^*\)`, tx`ブートストラップ${S.name[1]} \(\hat\theta^*\)`), ticksY: [[0, '0']] });
      g.rect(ql, 0, qh - ql, ymax, { c: 'c1', fo: 0.08, nostroke: true, layer: 'under' });
      g.vline(ql, { c: 'c1', w: 1.2, dash: '3 3' }); g.vline(qh, { c: 'c1', w: 1.2, dash: '3 3' });
      g.line(tcurve, { c: 'c3', w: 2.6, layer: 'main' });
      if (S.true > lo && S.true < hi) { g.vline(S.true, { c: 'muted', w: 1.6, dash: '6 4' }); g.text(S.true, ymax * 0.86, tx`\(\theta\)`, { dx: 5, anchor: 'start', small: true, layer: 'main' }); }
      g.vline(th, { c: 'ink', w: 1.6 });
      let shown = -1;
      const draw = (k) => {
        const Hk = hist(boot, lo, hi, nb, k);
        g.clear('over');
        Hk.d.forEach((y, b) => { if (y) g.rect(lo + b * Hk.bw, 0, Hk.bw, Math.min(y, ymax), { c: 'c1', fo: 0.42, w: 0.6, layer: 'over' }); });
        shown = k;
      };
      ctx.state.anim = L.animator(ctx.host, (dt, t, label) => {
        const k = Math.min(B, Math.max(20, Math.floor(t * B / 4)));
        if (k !== shown) draw(k);
        L.setText(label, k < B ? T(`${k} resamples`, `再標本 ${k} 個`) : '');
        return k < B;
      }, { autoplay: false, once: true, initialT: 1e6, playLabel: T('Resample again', 'もう一度再標本化する') });
      L.legend(ctx.host, [{ kind: 'fill', c: 'c1', label: T('bootstrap distribution', 'ブートストラップ分布') }, { c: 'c3', label: T(tx`true sampling distribution, centered on \(\hat\theta\)`, tx`\(\hat\theta\) を中心にした真の標本分布`) }, { c: 'c1', dash: true, label: T('95% percentile interval', '95%パーセンタイル区間') }, { c: 'muted', dash: true, label: T(tx`true value \(\theta\)`, tx`真の値 \(\theta\)`) }]);
      const sd = Math.sqrt(meanVar(x)[1]);
      ctx.readout([
        { k: T(tx`estimate \(\hat\theta\)`, tx`推定値 \(\hat\theta\)`), v: nm(th, 3) },
        { k: T('bootstrap SE', 'ブートストラップ標準誤差'), v: nm(seB, 4), tone: 'key' },
        { k: T('true SE', '真の標準誤差'), v: nm(seT, 4) },
      ].concat(si === 0 ? [{ k: T(tx`formula \(s/\sqrt n\)`, tx`公式 \(s/\sqrt n\)`), v: nm(sd / Math.sqrt(n), 4) }] : []).concat([
        { k: T('95% percentile interval', '95%パーセンタイル区間'), v: `[${nm(ql, 3)}, ${nm(qh, 3)}]` },
        { k: T(tx`covers \(\theta=${nm(S.true, 3)}\)?`, tx`\(\theta=${nm(S.true, 3)}\) を含むか`), v: ql <= S.true && S.true <= qh ? T('yes', 'はい') : T('no', 'いいえ'), tone: ql <= S.true && S.true <= qh ? 'good' : 'warn' },
      ]), x[st.imax] > 3 * st.base ? T('With an outlier in the sample the mean’s bootstrap distribution splits into clumps: zero, one, two copies of the outlier.', '標本に外れ値があると、平均のブートストラップ分布は外れ値を0個、1個、2個含む再標本ごとの塊に分かれます。')
        : T('The bootstrap SE tracks the true SE without any formula; the median has a lumpier bootstrap distribution because it takes few distinct values.', 'ブートストラップ標準誤差は公式なしで真の標準誤差をよく追います。中央値は取る値が少ないので、ブートストラップ分布がでこぼこになります。'));
    },
  };

  /* ---------- 6. a sample of three as a point in space (3D) ---------- */
  const CLOUD = (() => { const r = rng(1915); return L.seq(600, () => [gauss(r), gauss(r), gauss(r)]); })();
  const U3 = [1, 1, 1].map((c) => c / Math.sqrt(3)), E1 = [1 / Math.SQRT2, -1 / Math.SQRT2, 0], E2 = [1 / Math.sqrt(6), 1 / Math.sqrt(6), -2 / Math.sqrt(6)];
  const v3 = { add: (a, b) => a.map((c, i) => c + b[i]), mul: (a, k) => a.map((c) => c * k) };
  D['si-fisher'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, x = [v.x1, v.x2, v.x3], dc = decompose(x), ts = tq(1 - (1 - v.level) / 2, 2), thS = Math.atan(Math.sqrt(2) / ts);
      const out = CLOUD.map((p) => Math.abs(decompose(p).t) > ts), frac = out.filter(Boolean).length / CLOUD.length;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1, ''); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2, ''); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      L.setText(st.cap2, T(tx`The exact \(t_2\) density, the rejection region \(|t|>t^*\) and this sample's \(t\)`, tx`厳密な \(t_2\) 密度、棄却域 \(|t|>t^*\)、この標本の \(t\)`));
      // right panel: t density with two degrees of freedom
      st.g2.replaceChildren();
      const X = 7, g = L.fig(st.g2, { x: [-X, X], y: [0, 0.4], aspect: 0.8, maxH: 380, xlabel: tx`\(t\)`, ticksY: [[0, '0'], [0.2, '0.2']] });
      g.area(L.sample(ts, X, 60, (t) => tpdf(t, 2)), { c: 'c2', fo: 0.32, layer: 'under' }); g.area(L.sample(-X, -ts, 60, (t) => tpdf(t, 2)), { c: 'c2', fo: 0.32, layer: 'under' });
      g.line(L.sample(-X, X, 200, phi), { c: 'muted', w: 1.4, dash: '6 4' });
      g.line(L.sample(-X, X, 300, (t) => tpdf(t, 2)), { c: 'c3', w: 2.6 });
      if (ts < X) { g.vline(ts, { c: 'c2', w: 1.4 }); g.vline(-ts, { c: 'c2', w: 1.4 }); }
      const tc = Math.max(-X * 0.98, Math.min(X * 0.98, dc.t));
      g.vline(tc, { c: 'hl', w: 2 }); g.dot(tc, Math.abs(dc.t) < X ? tpdf(dc.t, 2) : 0.01, { c: 'hl', r: 6 });
      g.text(tc, 0.37, tx`\(t=${nm(dc.t, 2)}\)`, { anchor: tc > 0 ? 'end' : 'start', dx: tc > 0 ? -6 : 6, small: true });
      st.leg.replaceChildren();
      L.legend(st.leg, [{ kind: 'dot', c: 'c1', label: T(tx`samples with \(|t|\le t^*\), outside the cone`, tx`\(|t|\le t^*\) の標本（円錐の外側）`) }, { kind: 'dot', c: 'c2', label: T(tx`samples with \(|t|>t^*\), inside the cone: they reject`, tx`\(|t|>t^*\) の標本（円錐の内側、棄却）`) }, { c: 'c4', label: T(tx`mean vector \(\bar x\,\mathbf 1\)`, tx`平均ベクトル \(\bar x\,\mathbf 1\)`) }, { c: 'c3', label: T(tx`residual \(\mathbf r\); \(t_2\) density (right)`, tx`残差 \(\mathbf r\)、\(t_2\) 密度（右）`) }, { c: 'hl', label: T('this sample', 'この標本') }]);
      ctx.readout([
        { k: tx`\(\bar x\)`, v: nm(dc.xb, 3) }, { k: tx`\(s=|\mathbf r|/\sqrt2\)`, v: nm(dc.s, 3) },
        { k: T(tx`angle \(\theta\) to the line`, tx`直線との角 \(\theta\)`), v: tx`\(${nm(dc.theta * 180 / Math.PI, 1)}^\circ\)` },
        { k: tx`\(t=\sqrt2\cot\theta\)`, v: Number.isFinite(dc.t) ? nm(dc.t, 3) : tx`\(\infty\)`, tone: 'key' },
        { k: tx`\(t^*\)`, v: nm(ts, 3) },
        { k: T('cloud inside the cone', '円錐の内側の点群'), v: `${fmt(frac * 100, 1)}% (${T('expected', '期待値')} ${fmt((1 - v.level) * 100, 0)}%)` },
      ], Math.abs(dc.t) > ts ? T('This sample lies inside the cone: the test rejects the mean 0.', 'この標本は円錐の内側にあり、平均0は棄却されます。') : T('Rotate the sample about the line and neither the mean nor the standard deviation changes.', '標本を直線のまわりに回しても、平均も標準偏差も変わりません。'));
      const R3 = 3.3, cone = (a, b) => { const L3 = a * R3, rr = Math.abs(L3) * Math.tan(thS); return v3.add(v3.mul(U3, L3), v3.add(v3.mul(E1, rr * Math.cos(b)), v3.mul(E2, rr * Math.sin(b)))); };
      const proj = v3.mul([1, 1, 1], dc.xb);
      const narrow = ctx.host.clientWidth < 560;
      if (st.__v3 || !st.flat) L.setText(st.cap1, T(tx`A sample of three is a point in space. Drag the gold point; the narrow cone around \(\mathbf 1\) holds the samples with \(|t|>t^*=${nm(ts, 2)}\), which reject.`, tx`3つの観測からなる標本は空間の1点です。金色の点をドラッグしてください。\(\mathbf 1\) のまわりの細い円錐には、棄却される \(|t|>t^*=${nm(ts, 2)}\) の標本が入ります。`));
      L.view3d(ctx, v, {
        host: st.v3, aspect: narrow ? 1 : 0.86, maxH: 480, camera: [6.3, -4.4, 4.1], target: [0, 0, 0], fov: 38,
        init(S) {
          st.flat = false;
          S.axes({ len: 3.2, names: [tx`\(x_1\)`, tx`\(x_2\)`, tx`\(x_3\)`] });
          st.line = S.tube([v3.mul(U3, -3.6), v3.mul(U3, 3.6)], { c: 'ink', r: 0.014 });
          st.plane = S.disc([0, 0, 0], U3, 2.6, { c: 'c3', opacity: 0.12 });
          st.cone = S.surface(cone, { u: [-1, 1], v: [0, 2 * Math.PI], nu: 40, nv: 48, c: 'c1', opacity: 0.14 });
          st.pts = S.points(CLOUD, { r: 0.034, max: 600, colours: CLOUD.map(() => S.colour('c1')) });
          st.aM = S.arrow([0, 0, 0], [0, 0, 1], { c: 'c4', r: 0.03 });
          st.res = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'c3', r: 0.022 });
          st.ray = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'ink', r: 0.01, opacity: 0.6 });
          st.l1 = S.label(tx`\(\mathbf 1\)`, v3.mul(U3, 3.75), { small: true });
          st.lm = S.label(tx`\(\bar x\,\mathbf 1\)`, [0, 0, 0], { small: true });
          st.lr = S.label(tx`\(\mathbf r\)`, [0, 0, 0], { small: true });
          st.h = S.handle(x, { c: 'hl', r: 0.09, facing: true, label: T('Sample point', '標本点'), onDrag: (q) => { const c = [q.x, q.y, q.z].map((z) => Math.round(Math.max(-3, Math.min(3, z)) * 20) / 20); ctx.set('x1', c[0], true); ctx.set('x2', c[1], true); ctx.set('x3', c[2]); return c; } });
        },
        update(S) {
          if (st.ts !== ts) { st.ts = ts; st.cone.update(cone); }
          const cols = out.map((o) => S.colour(o ? 'c2' : 'c1'));
          st.pts.update(CLOUD, cols);
          st.aM.set([0, 0, 0], Math.abs(dc.xb) > 1e-3 ? proj : [0, 0, 1e-3]);
          st.res.update([proj, x]); st.ray.update([[0, 0, 0], x]);
          st.lm.set(v3.add(proj, [0, 0, -0.32]), tx`\(\bar x\,\mathbf 1\)`); st.lr.set(v3.add(v3.mul(v3.add(proj, x), 0.5), [0.15, 0.15, 0.15]), tx`\(\mathbf r\)`);
          st.h.at(x);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          L.setText(st.cap1, T(tx`Each sample plotted by its component \(\sqrt3\,\bar x\) along \(\mathbf 1\) and its distance \(|\mathbf r|\) from the line; below the two lines, inside the cone, \(|t|>t^*\)`, tx`各標本を \(\mathbf 1\) 方向の成分 \(\sqrt3\,\bar x\) と直線からの距離 \(|\mathbf r|\) で描いた図。2本の直線の下（円錐の内側）では \(|t|>t^*\) です`));
          const f2 = L.fig(st.v3, { x: [-4, 4], y: [0, 4], equal: true, maxH: 380, xlabel: tx`\(\sqrt3\,\bar x\)`, ylabel: tx`\(|\mathbf r|\)` });
          const k = Math.tan(thS);
          f2.poly([[0, 0], [4, 4 * k], [4, 0]], { c: 'c2', fo: 0.1, w: 0 }); f2.poly([[0, 0], [-4, 4 * k], [-4, 0]], { c: 'c2', fo: 0.1, w: 0 });
          f2.line([[-4, 4 * k], [0, 0], [4, 4 * k]], { c: 'c1', w: 1.8 });
          CLOUD.forEach((p, i) => { const d = decompose(p); f2.dot(d.along, d.rn, { c: out[i] ? 'c2' : 'c1', r: 2, op: 0.7 }); });
          f2.dot(dc.along, dc.rn, { c: 'hl', r: 6 });
        },
      });
    },
  };

  window.LabModels = window.LabModels || {};
  window.LabModels['statistics-inference'] = { probit, lgamma, ibeta, tcdf, tpdf, tq, gammaP, chi2pdf, chi2cdf, chi2q, fpdf, fcdf, fq, quant, dist, simStats, meanVar, mean, median, bootstrap, quantileOf, decompose, CLOUD, popDraw, rng, gauss };
})();
