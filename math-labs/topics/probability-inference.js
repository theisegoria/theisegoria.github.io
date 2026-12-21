'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = window.LabDefs = window.LabDefs || {};
  const tx = String.raw;
  const nm = (x, d = 3) => fmt(x, d).replace(/−/g, '-');
  const beta = (x, a, b) => window.MathLabs.betaDensity(x, a, b);
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  /* ================= models (pure mathematics, no DOM) ================= */
  // standard normal CDF (Abramowitz and Stegun 7.1.26, error below 1.5e-7) and density
  const Phi = (z) => { const x = Math.abs(z) / Math.SQRT2, t = 1 / (1 + 0.3275911 * x); const e = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return z >= 0 ? 0.5 * (1 + e) : 0.5 * (1 - e); };
  const phi = (z) => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
  const binPmf = (n, p) => { const q = 1 - p, out = []; if (p >= 1) { for (let k = 0; k <= n; k++) out.push(k === n ? 1 : 0); return out; } let pr = q ** n; for (let k = 0; k <= n; k++) { if (k) pr *= (n - k + 1) / k * p / q; out.push(pr); } return out; };
  const poisPmf = (lam, K) => { const out = []; let pr = Math.exp(-lam); for (let k = 0; k <= K; k++) { if (k) pr *= lam / k; out.push(pr); } return out; };
  // largest gap between the CDF of the standardized binomial sum and Phi (checked on both sides of every jump)
  const kolmogorov = (n, p) => { const q = 1 - p, sd = Math.sqrt(n * p * q), m = binPmf(n, p); let F = 0, d = 0; for (let k = 0; k <= n; k++) { const P = Phi((k - n * p) / sd); d = Math.max(d, Math.abs(F - P)); F += m[k]; d = Math.max(d, Math.abs(F - P)); } return d; };
  const beBound = (n, p) => 0.4748 * (p * p + (1 - p) ** 2) / Math.sqrt(p * (1 - p) * n);
  // two fair dice with dependence w: w > 0 copies X with probability w, w < 0 shows 7 - X with probability |w|
  const joint = (w) => { const P = []; for (let x = 1; x <= 6; x++) { const row = []; for (let y = 1; y <= 6; y++) row.push((1 - Math.abs(w)) / 36 + (w > 0 && y === x ? w / 6 : 0) + (w < 0 && y === 7 - x ? -w / 6 : 0)); P.push(row); } return P; };
  const VAR1 = 35 / 12;
  const sumDist = (w, b) => { const P = joint(w), m = new Map(); for (let x = 1; x <= 6; x++) for (let y = 1; y <= 6; y++) { const z = Math.round((x + b * y) * 2) / 2; m.set(z, (m.get(z) || 0) + P[x - 1][y - 1]); } return [...m.entries()].sort((a, c) => a[0] - c[0]); };
  const moments = (w, b) => ({ mean: 3.5 * (1 + b), cov: VAR1 * w, var: VAR1 * (1 + b * b + 2 * b * w) });
  // offspring laws with mean m: Poisson, binary split Bin(2, m/2), geometric on {0, 1, ...}
  const fact = (k) => { let f = 1; for (let i = 2; i <= k; i++) f *= i; return f; };
  const LAWS = [
    { G: (s, m) => Math.exp(m * (s - 1)), pk: (k, m) => Math.exp(-m) * m ** k / fact(k), q: null },
    { G: (s, m) => (1 - m / 2 + (m / 2) * s) ** 2, pk: (k, m) => { const p = m / 2; return k === 0 ? (1 - p) ** 2 : k === 1 ? 2 * p * (1 - p) : k === 2 ? p * p : 0; }, q: (m) => (m <= 1 ? 1 : ((1 - m / 2) / (m / 2)) ** 2) },
    { G: (s, m) => 1 / (1 + m - m * s), pk: (k, m) => (1 / (1 + m)) * (m / (1 + m)) ** k, q: (m) => (m <= 1 ? 1 : 1 / m) },
  ];
  const Gn = (law, m, n, s = 0) => { for (let i = 0; i < n; i++) s = LAWS[law].G(s, m); return s; };
  const extinction = (law, m) => {
    if (LAWS[law].q) return LAWS[law].q(m);
    if (m <= 1) return 1;
    let s = 0; for (let i = 0; i < 100000; i++) { const t = LAWS[law].G(s, m); if (Math.abs(t - s) < 1e-15) return t; s = t; } return s;
  };
  // one offspring count by inversion of the CDF
  const draw = (law, m, u) => { let k = 0, c = LAWS[law].pk(0, m); while (u > c && k < 60) { k++; c += LAWS[law].pk(k, m); } return k; };
  // a family tree: gens[g] lists the parent index (in generation g - 1) of each member of generation g
  const tree = (law, m, n, seed, cap = 5000) => {
    const r = rng(1000 * seed + 17 * law + Math.round(m * 100)), gens = [[-1]], sizes = [1];
    for (let g = 1; g <= n; g++) {
      const prev = sizes[g - 1], par = [];
      if (prev > cap) { let tot = 0; for (let i = 0; i < cap; i++) tot += draw(law, m, r()); sizes.push(Math.round(tot * prev / cap)); gens.push(null); continue; }
      for (let i = 0; i < prev; i++) { const k = draw(law, m, r()); for (let j = 0; j < k; j++) par.push(i); }
      gens.push(par); sizes.push(par.length);
    }
    return { gens, sizes };
  };
  // the Galton board: N balls, n rows, right with probability p; counts per bin and the rights of ball 0
  const galton = (n, p, N, seed) => {
    const r = rng(seed), counts = new Array(n + 1).fill(0), path = [];
    for (let b = 0; b < N; b++) { let k = 0; for (let j = 0; j < n; j++) { const right = r() < p; if (right) k++; if (b === 0) path.push(right); } counts[k]++; }
    return { counts, path };
  };
  // total variation distance from Bin(n, p) to Poisson(np) and to the normal law with the continuity correction
  const tvPoisson = (n, p) => { const b = binPmf(n, p), K = n + 60, po = poisPmf(n * p, K); let s = 0; for (let k = 0; k <= K; k++) s += Math.abs((b[k] || 0) - po[k]); return s / 2; };
  const tvNormal = (n, p) => { const b = binPmf(n, p), mu = n * p, sd = Math.sqrt(n * p * (1 - p)); let s = 0, inside = 0; for (let k = 0; k <= n; k++) { const P = Phi((k + 0.5 - mu) / sd) - Phi((k - 0.5 - mu) / sd); inside += P; s += Math.abs(b[k] - P); } return (s + (1 - inside)) / 2; };

  window.LabModels = window.LabModels || {};
  window.LabModels['probability-inference'] = { Phi, phi, binPmf, poisPmf, kolmogorov, beBound, joint, sumDist, moments, VAR1, LAWS, Gn, extinction, draw, tree, galton, tvPoisson, tvNormal };

  // Faint fills vanish on a dark plate; use a stronger opacity there.
  const isDark = () => { const p = L.colours().plate; return 0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2] < 128; };

  // Quantiles of Beta(a, b) from a fine cumulative sum.
  function betaQuantiles(a, b, qs) {
    const n = 2000, cdf = new Float64Array(n + 1);
    let prev = beta(0, a, b), acc = 0;
    for (let i = 1; i <= n; i++) { const y = beta(i / n, a, b); acc += (prev + y) / 2 / n; cdf[i] = acc; prev = y; }
    return qs.map((q) => { const target = q * acc; let i = 1; while (i < n && cdf[i] < target) i++; const lo = cdf[i - 1], hi = cdf[i]; return (i - 1 + (hi > lo ? (target - lo) / (hi - lo) : 0)) / n; });
  }

  /* ---------- 1. Bayesian updating of a coin ---------- */
  D.bayes = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const A0 = v.alpha, B0 = v.beta, H = Math.round(v.h), Tt = Math.round(v.t), N = H + Tt;
      // a fixed, seeded order of the observed flips
      const r = rng(9173 + H * 101 + Tt * 7), order = L.seq(N, (i) => i < H);
      for (let i = N - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
      const counts = (k) => { let h = 0; for (let i = 0; i < k; i++) if (order[i]) h++; return [h, k - h]; };
      const grid = L.sample(0, 1, 240, (x) => x);
      let ymax = 1.2;
      for (let k = 0; k <= N; k++) { const [h, t] = counts(k); for (const [x] of grid) ymax = Math.max(ymax, beta(x, A0 + h, B0 + t)); }
      grid.forEach(([x]) => { ymax = Math.max(ymax, beta(x, H + 1, Tt + 1)); });
      ymax *= 1.12;

      // coin strip
      const perRow = Math.max(15, Math.ceil(N / 2)), rows = N > perRow ? 2 : 1;
      const strip = N ? L.stage(ctx.host, { w: 100, h: rows === 2 ? 8 : 4.4, maxH: 100 }) : null;
      const coinR = Math.min(1.6, 100 / perRow * 0.36);
      const drawCoins = (k) => {
        if (!strip) return;
        strip.clear('main'); strip.clear('over');
        for (let i = 0; i < N; i++) {
          const row = Math.floor(i / perRow), col = i % perRow;
          const x = 50 + (col - (Math.min(N - row * perRow, perRow) - 1) / 2) * (100 / perRow) * 0.92, y = rows === 2 ? (row ? 2 : 6) : 2.2;
          const seen = i < k, c = order[i] ? 'c1' : 'c2';
          strip.circle(x, y, coinR, { c, fill: seen ? true : false, fo: 0.85, w: 1.4, op: seen ? 1 : 0.3 });
        }
      };

      const f = L.fig(ctx.host, { x: [0, 1], y: [0, ymax], aspect: 0.5, maxH: 400, xlabel: T(tx`probability of heads \(p\)`, tx`表の確率 \(p\)`), ylabel: T('density', '密度') });
      f.line(grid.map(([x]) => [x, beta(x, A0, B0)]), { c: 'muted', w: 2, dash: '6 5', layer: 'under' });
      let last = null;
      const draw = (k) => {
        f.clear('main'); f.clear('over');
        const [h, t] = counts(k), a = A0 + h, b = B0 + t;
        const post = grid.map(([x]) => [x, beta(x, a, b)]);
        const [lo, hi] = betaQuantiles(a, b, [0.025, 0.975]);
        f.area(post, { c: 'c1', fo: 0.1, layer: 'main' });
        f.area(post.filter(([x]) => x >= lo && x <= hi).concat([[hi, beta(hi, a, b)]]).sort((p, q) => p[0] - q[0]), { c: 'c1', fo: 0.22, layer: 'main' });
        f.line(post, { c: 'c1', w: 2.8 });
        if (N) f.line(grid.map(([x]) => [x, beta(x, H + 1, Tt + 1)]), { c: 'c2', w: 2, dash: '2 4' });
        const m = a / (a + b), dm = beta(m, a, b);
        f.seg([m, 0], [m, dm], { c: 'hl', w: 2 });
        f.dot(m, dm, { c: 'hl', r: 5.5 });
        f.text(m, dm * 0.3, `${T('mean', '平均')} ${fmt(m, 3)}`, { dx: m > 0.5 ? -8 : 8, anchor: m > 0.5 ? 'end' : 'start', small: true });
        f.text(lo, 0, '95%', { dx: 5, dy: -8, anchor: 'start', small: true, c: 'c1' });
        drawCoins(k);
        last = { k, h, t, a, b, m, lo, hi };
      };
      const STEP = 0.4;
      ctx.state.anim = N ? L.animator(ctx.host, (dt, t, label) => {
        const k = Math.min(N, Math.floor(t / STEP));
        if (!last || last.k !== k) draw(k);
        label.textContent = k < N ? T(`${k} of ${N} flips`, `${N} 回中 ${k} 回`) : '';
        return k < N;
      }, { autoplay: false, once: true, initialT: 1e6, playLabel: T('Play the flips one at a time', '1回ずつ更新を再生') }) : (draw(0), null);
      L.legend(ctx.host, [{ kind: 'dot', c: 'c1', label: T('heads', '表') }, { kind: 'dot', c: 'c2', label: T('tails', '裏') }, { c: 'muted', dash: true, label: T('prior', '事前分布') }, { c: 'c2', dash: true, label: T(tx`likelihood, rescaled to area \(1\)`, tx`尤度（面積 \(1\) に規格化）`) }, { c: 'c1', label: T('posterior', '事後分布') }, { kind: 'fill', c: 'c1', label: T('central 95% credible interval', '中央95%信用区間') }]);
      const { a, b, m, lo, hi } = last;
      const mode = a > 1 && b > 1 ? (a - 1) / (a + b - 2) : a <= 1 && b > 1 ? 0 : b <= 1 && a > 1 ? 1 : NaN;
      ctx.readout([{ k: T('posterior', '事後分布'), v: tx`\(\operatorname{Beta}(${a},${b})\)`, tone: 'key' }, { k: T('mean', '平均'), v: fmt(m, 3) }, { k: T('mode', '最頻値'), v: Number.isFinite(mode) ? fmt(mode, 3) : T('none', 'なし') }, { k: T('95% interval', '95%区間'), v: `[${fmt(lo, 3)}, ${fmt(hi, 3)}]` }, { k: T('observed fraction', '観測比率'), v: N ? fmt(H / N, 3) : 'n/a' }],
        (A0 === 1 && B0 === 1 ? T(tx`With the flat prior \(\operatorname{Beta}(1,1)\) the posterior coincides with the rescaled likelihood. `, tx`一様な事前分布 \(\operatorname{Beta}(1,1)\) では、事後分布は規格化した尤度と一致します。`) : T(`The prior counts as ${A0 - 1} heads and ${B0 - 1} tails added to a flat prior. `, `この事前分布は、一様な事前分布に表 ${A0 - 1} 回と裏 ${B0 - 1} 回を加えたものに相当します。`)) + T('The order of the flips does not change the final posterior.', '投げた順番は最終的な事後分布を変えません。'));
    },
  };

  /* ---------- 2. standardized binomial sums ---------- */
  D.clt = {
    render(ctx, v) {
      const n = Math.round(v.n), p = v.p, q = 1 - p;
      const sd = Math.sqrt(n * p * q), m = binPmf(n, p);
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Exact distribution of the standardized sum \(Z_n\), \(n=${n}\)`, tx`標準化した和 \(Z_n\) の厳密な分布（\(n=${n}\)）`));
      const hmax = Math.max(0.45, ...m.map((x) => x * sd));
      const f = L.fig(c1, { x: [-4.2, 4.2], y: [0, hmax * 1.12], aspect: 0.72, maxH: 380, xlabel: tx`\(z\)`, ylabel: T('density', '密度') });
      m.forEach((pr, k) => { const z = (k - n * p) / sd; if (pr * sd > 1e-4) f.rect(z - 0.5 / sd, 0, 1 / sd, pr * sd, { c: 'c1', fo: 0.35, w: 1 }); });
      f.line(L.sample(-4.2, 4.2, 240, phi), { c: 'c2', w: 2.6 });
      f.hover((x) => { const k = Math.round(x * sd + n * p); if (k < 0 || k > n) return null; return { x: (k - n * p) / sd, text: `S = ${k}: P = ${fmt(m[k], 4)}` }; });
      L.setText(L.h('p', 'lab-cap', c2), T('Largest gap between the two distribution functions', '2つの分布関数の最大のずれ'));
      const ns = L.seq(59, (i) => i + 2), ds = ns.map((k) => kolmogorov(k, p));
      const lg = Math.log10;
      const g = L.fig(c2, { x: [0, 62], y: [-1.95, 0.05], aspect: 0.72, maxH: 380, xlabel: T(tx`number of trials \(n\)`, tx`試行回数 \(n\)`), ylabel: tx`\(\sup|F_n-\Phi|\)`, ticksY: [[lg(0.03), '0.03'], [-1, '0.1'], [lg(0.3), '0.3'], [0, '1']] });
      g.line(ns.map((k) => [k, lg(Math.min(1.2, beBound(k, p)))]), { c: 'muted', w: 1.8, dash: '6 4' });
      g.line(ns.map((k, i) => [k, lg(ds[i])]), { c: 'c1', w: 1.4, op: 0.5 });
      ns.forEach((k, i) => g.dot(k, lg(ds[i]), { c: 'c1', r: 2.4 }));
      g.dot(n, lg(ds[n - 2]), { c: 'hl', r: 6.5 });
      g.text(n, lg(ds[n - 2]), fmt(ds[n - 2], 3), { dy: 22, small: true });
      L.legend(ctx.host, [{ kind: 'fill', c: 'c1', label: T(tx`binomial mass \(\times\,\sigma\), bar width \(1/\sigma\)`, tx`二項確率 \(\times\,\sigma\)、棒の幅 \(1/\sigma\)`) }, { c: 'c2', label: T('standard normal density', '標準正規密度') }, { kind: 'dot', c: 'c1', label: T(tx`largest gap for each \(n\) (log scale)`, tx`各 \(n\) での最大のずれ（対数目盛）`) }, { c: 'muted', dash: true, label: T('Berry–Esseen bound', 'ベリー・エッセンの上界') }]);
      const skew = (q - p) / sd;
      ctx.readout([{ k: T(tx`mean \(np\)`, tx`平均 \(np\)`), v: fmt(n * p, 3) }, { k: T(tx`variance \(npq\)`, tx`分散 \(npq\)`), v: fmt(sd * sd, 3) }, { k: T('skewness', '歪度'), v: fmt(skew, 3) }, { k: tx`\(\sup|F_n-\Phi|\)`, v: fmt(ds[n - 2], 4), tone: 'key' }],
        T(tx`The gap shrinks like \(1/\sqrt n\): faster for \(p\) near \(\tfrac12\), more slowly for lopsided coins, whose sums stay skewed.`, tx`ずれは \(1/\sqrt n\) の速さで縮みます。\(p\) が \(\tfrac12\) に近いほど速く、偏ったコインでは和の歪みが残るため遅くなります。`));
    },
  };

  /* ---------- 3. conditional probability in the unit square ---------- */
  D.conditional = {
    render(ctx, v) {
      const b = v.b, a1 = v.inside, a0 = v.outside, foB = isDark() ? 0.32 : 0.14;
      const pAB = b * a1, pA = pAB + (1 - b) * a0, pAgB = a1, pBgA = pA > 0 ? pAB / pA : NaN;
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The sample space \(\Omega\): area is probability`, tx`標本空間 \(\Omega\)：面積が確率です`));
      const f = L.fig(c1, { x: [-0.02, 1.02], y: [-0.02, 1.16], equal: true, maxH: 380, axes: false });
      f.rect(0, 0, 1, 1, { c: 'muted', fo: 0.03, w: 1.4 });
      f.rect(0, 0, b, 1, { c: 'c1', fo: foB, w: 1.8 });
      f.rect(0, 0, b, a1, { c: 'hl', fo: 0.55, w: 1.6 });
      f.rect(b, 0, 1 - b, a0, { c: 'c2', fo: 0.35, w: 1.6 });
      f.text(b / 2, 1.07, tx`\(B\)`, { c: 'c1', dy: 5 });
      f.text((1 + b) / 2, 1.07, tx`\(B^c\)`, { c: 'muted', dy: 5 });
      if (a1 > 0.1 && b > 0.14) f.text(b / 2, a1 / 2, tx`\(A\cap B\)`, { dy: 5 });
      if (a0 > 0.1 && b < 0.86) f.text((1 + b) / 2, a0 / 2, tx`\(A\cap B^c\)`, { dy: 5 });
      f.text(b, a1, fmt(a1, 2), { dx: -5, anchor: 'end', dy: a1 > 0.9 ? 16 : -6, small: true });
      f.text(1, a0, fmt(a0, 2), { dx: -5, anchor: 'end', dy: a0 > 0.9 ? 16 : -6, small: true });
      f.handle(b, 1.07, { c: 'c1', axis: 'x', bounds: [0.1, 0.9, 1.07, 1.07], label: T('Width of B', 'Bの幅'), onDrag: (x) => ctx.set('b', x) });
      f.handle(b * 0.4, a1, { c: 'hl', axis: 'y', bounds: [0, 1, 0, 1], label: T('Height of A inside B', 'B内のAの高さ'), onDrag: (x, y) => ctx.set('inside', y) });
      f.handle(b + (1 - b) * 0.4, a0, { c: 'c2', axis: 'y', bounds: [0, 1, 0, 1], label: T('Height of A outside B', 'B外のAの高さ'), onDrag: (x, y) => ctx.set('outside', y) });

      L.setText(L.h('p', 'lab-cap', c2), T('Same numerator, different denominators', '同じ分子、異なる分母'));
      const g = L.fig(c2, { x: [-0.02, 1.02], y: [0.15, 3.25], aspect: 0.8, maxH: 380, axes: false });
      const bar = (y, parts, title, value) => {
        let x = 0;
        parts.forEach(([w, c, fo]) => { if (w > 1e-9) g.rect(x, y, w, 0.42, { c, fo, w: 1.2 }); x += w; });
        g.text(0, y + 0.42, title, { anchor: 'start', dy: -9, small: true });
        g.text(1, y + 0.42, value, { anchor: 'end', dy: -9 });
      };
      bar(2.55, [[pA, 'c2', 0.35], [1 - pA, 'muted', 0.06]], T(tx`\(P(A)\): \(A\) as a share of everything`, tx`\(P(A)\)：全体に占める \(A\)`), fmt(pA, 3));
      bar(1.45, [[pAgB, 'hl', 0.55], [1 - pAgB, 'c1', foB]], T(tx`\(P(A\mid B)\): \(A\cap B\) as a share of \(B\)`, tx`\(P(A\mid B)\)：\(B\) に占める \(A\cap B\)`), fmt(pAgB, 3));
      if (pA > 0) bar(0.35, [[pBgA, 'hl', 0.55], [1 - pBgA, 'c2', 0.35]], T(tx`\(P(B\mid A)\): \(A\cap B\) as a share of \(A\)`, tx`\(P(B\mid A)\)：\(A\) に占める \(A\cap B\)`), fmt(pBgA, 3));
      else g.text(0.5, 0.55, T(tx`\(P(B\mid A)\) is undefined when \(P(A)=0\)`, tx`\(P(A)=0\) のとき \(P(B\mid A)\) は定義されません`), { small: true });
      L.legend(ctx.host, [{ kind: 'fill', c: 'c1', label: tx`\(B\)` }, { kind: 'fill', c: 'hl', label: tx`\(A\cap B\)` }, { kind: 'fill', c: 'c2', label: tx`\(A\cap B^c\)` }]);
      const indep = Math.abs(a1 - a0) < 1e-9;
      ctx.readout([{ k: tx`\(P(A\cap B)\)`, v: fmt(pAB, 3), tone: 'key' }, { k: tx`\(P(A)\)`, v: fmt(pA, 3) }, { k: tx`\(P(A\mid B)\)`, v: fmt(pAgB, 3) }, { k: tx`\(P(B\mid A)\)`, v: pA > 0 ? fmt(pBgA, 3) : 'n/a' }, { k: T('independent?', '独立？'), v: indep ? T('yes', 'はい') : T('no', 'いいえ'), tone: indep ? 'good' : undefined }],
        T(tx`Drag the blue handle to resize \(B\) and the gold and orange handles to change the height of \(A\).`, tx`青のハンドルで \(B\) の幅を、金色と橙のハンドルで \(A\) の高さを変えられます。`));
    },
  };

  /* ---------- 4. expectation and variance of a sum of two dependent dice ---------- */
  D['pi-moments'] = {
    render(ctx, v) {
      const w = v.w, b = v.b, st = ctx.state, P = joint(w), M = moments(w, b);
      if (!st.cell) st.cell = [5, 2];
      const [cx, cy] = st.cell, z0 = cx + b * cy;
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The joint law \(P(X=x,Y=y)\): darker cells are more likely. The dashed line holds the cells with \(x+by=${nm(z0, 2)}\).`, tx`同時分布 \(P(X=x,Y=y)\)：色の濃いマスほど起こりやすくなります。破線は \(x+by=${nm(z0, 2)}\) となるマスを通ります。`));
      const f = L.fig(c1, { x: [0.4, 7.2], y: [0.4, 7.5], equal: true, maxH: 380, xlabel: tx`\(x\)`, ylabel: tx`\(y\)`, ticksX: L.seq(6, (i) => [i + 1, String(i + 1)]), ticksY: L.seq(6, (i) => [i + 1, String(i + 1)]), grid: false });
            for (let x = 1; x <= 6; x++) for (let y = 1; y <= 6; y++) f.rect(x - 0.46, y - 0.46, 0.92, 0.92, { c: 'c1', fo: 0.08 + 0.85 * P[x - 1][y - 1] * 6, w: 0.6, layer: 'under' });
      for (let k = 1; k <= 6; k++) { f.text(k, 6.75, '1/6', { small: true, c: 'muted' }); f.text(6.78, k, '1/6', { small: true, c: 'muted', anchor: 'middle', dy: 4 }); }
      {   // the line x + b y = z0, clipped to the grid
        const pts = [], E = [0.5, 6.5], inR = (t) => t >= 0.5 - 1e-9 && t <= 6.5 + 1e-9;
        if (Math.abs(b) > 1e-9) for (const x of E) { const y = (z0 - x) / b; if (inR(y)) pts.push([x, y]); }
        for (const y of E) { const x = z0 - b * y; if (inR(x)) pts.push([x, y]); }
        pts.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
        if (pts.length >= 2) f.seg(pts[0], pts[pts.length - 1], { c: 'c2', w: 1.6, dash: '5 4' });
      }
      f.rect(cx - 0.5, cy - 0.5, 1, 1, { c: 'hl', w: 2.6, fo: 0 });
      f.handle(cx, cy, { c: 'hl', snap: 1, bounds: [1, 6, 1, 6], label: T('Cell (x, y)', 'マス (x, y)'), onDrag: (x, y) => { const nx = Math.round(L.clamp(x, 1, 6)), ny = Math.round(L.clamp(y, 1, 6)); if (nx !== st.cell[0] || ny !== st.cell[1]) { st.cell = [nx, ny]; ctx.redraw(); } } });
      const D2 = sumDist(w, b), zs = D2.map((d) => d[0]), gap = Number.isInteger(b) ? 1 : 0.5;
      const zl = b === 0 ? 'X' : b === 1 ? 'X+Y' : b === -1 ? 'X-Y' : b > 0 ? `X+${nm(b, 2)}Y` : `X-${nm(-b, 2)}Y`;
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Distribution of \(Z=${zl}\): mean and one standard deviation either side`, tx`\(Z=${zl}\) の分布：平均と両側に標準偏差1つ分`));
      const pz = Math.max(...D2.map((d) => d[1])), sd = Math.sqrt(Math.max(0, M.var));
      const g = L.fig(c2, { x: [Math.min(...zs) - 1, Math.max(...zs) + 1], y: [0, pz * 1.3 + 0.02], aspect: 0.78, maxH: 380, xlabel: tx`\(z\)`, ylabel: tx`\(P(Z=z)\)` });
      D2.forEach(([z, pr]) => { if (pr > 1e-12) g.rect(z - 0.4 * gap, 0, 0.8 * gap, pr, { c: Math.abs(z - z0) < 1e-9 ? 'hl' : 'c1', fo: Math.abs(z - z0) < 1e-9 ? 0.7 : 0.38, w: 1 }); });
      const yb = pz * 1.15 + 0.01;
      g.seg([M.mean, 0], [M.mean, yb], { c: 'c2', w: 2 });
      if (sd > 1e-9) { g.seg([M.mean - sd, yb], [M.mean + sd, yb], { c: 'c2', w: 2.4 }); g.seg([M.mean - sd, yb - pz * 0.05], [M.mean - sd, yb + pz * 0.05], { c: 'c2', w: 2 }); g.seg([M.mean + sd, yb - pz * 0.05], [M.mean + sd, yb + pz * 0.05], { c: 'c2', w: 2 }); }
      g.text(M.mean, yb, tx`\(E[Z]\pm\sigma\)`, { dy: -10, small: true, c: 'c2' });
      L.legend(ctx.host, [{ kind: 'fill', c: 'c1', label: T('joint probability (left), probability of each sum (right)', '同時確率（左）、各和の確率（右）') }, { kind: 'fill', c: 'hl', label: T(tx`the chosen cell and its sum \(z=x+by\)`, tx`選んだマスとその和 \(z=x+by\)`) }, { c: 'c2', dash: true, label: T(tx`cells with the same sum`, tx`和が同じマス`) }]);
      const pxy = P[cx - 1][cy - 1];
      ctx.readout([
        { k: tx`\(E[Z]=\tfrac72(1+b)\)`, v: fmt(M.mean, 4) },
        { k: tx`\(\operatorname{Cov}(X,Y)\)`, v: fmt(M.cov, 4) },
        { k: tx`\(\operatorname{Var}Z\)`, v: fmt(M.var, 4), tone: 'key' },
        { k: tx`\(P(X=${cx},Y=${cy})\)`, v: fmt(pxy, 4) },
        { k: tx`\(P(X=${cx})P(Y=${cy})\)`, v: fmt(1 / 36, 4), tone: Math.abs(pxy - 1 / 36) < 1e-12 ? 'good' : 'warn' },
      ], Math.abs(w) < 1e-9 ? T(tx`Independent: every cell equals \(\tfrac16\cdot\tfrac16\), and \(\operatorname{Var}Z=\tfrac{35}{12}(1+b^2)\).`, tx`独立です。どのマスも \(\tfrac16\cdot\tfrac16\) に等しく、\(\operatorname{Var}Z=\tfrac{35}{12}(1+b^2)\) です。`)
        : T(tx`Dependent: the covariance term \(2b\operatorname{Cov}(X,Y)=${nm(2 * b * M.cov, 3)}\) ${b * w > 0 ? 'adds to' : b * w < 0 ? 'subtracts from' : 'leaves'} the variance, while the mean is unchanged.`, tx`従属です。共分散の項 \(2b\operatorname{Cov}(X,Y)=${nm(2 * b * M.cov, 3)}\) が分散${b * w > 0 ? 'を増やします' : b * w < 0 ? 'を減らします' : 'を変えません'}が、平均は変わりません。`));
    },
  };

  /* ---------- 5. generating functions and the extinction of a branching process ---------- */
  const LAWNAME = [['Poisson', 'ポアソン'], ['binary split', '2分岐'], ['geometric', '幾何']];
  const GTEX = [tx`G(s)=e^{m(s-1)}`, tx`G(s)=(1-\tfrac m2+\tfrac m2s)^2`, tx`G(s)=\frac{1}{1+m-ms}`];
  const TREECAP = 120;
  D['pi-branching'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const law = Math.round(v.law), m = v.m, n = Math.round(v.gen), seed = Math.round(v.seed);
      const G = (s) => LAWS[law].G(s, m), q = extinction(law, m), tr = tree(law, m, n, seed);
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The cobweb \(s_{k+1}=G(s_k)\) from \(s_0=0\): \(s_k=P(Z_k=0)\) climbs to the extinction probability \(q\).`, tx`\(s_0=0\) から始めるくもの巣図 \(s_{k+1}=G(s_k)\)：\(s_k=P(Z_k=0)\) は絶滅確率 \(q\) まで上っていきます。`));
      const f = L.fig(c1, { x: [0, 1], y: [0, 1], equal: true, maxH: 380, xlabel: tx`\(s\)`, ylabel: tx`\(G(s)\)` });
      f.line([[0, 0], [1, 1]], { c: 'muted', w: 1.4, dash: '6 4', layer: 'under' });
      f.line(L.sample(0, 1, 200, G), { c: 'c1', w: 2.8, layer: 'under' });
      f.dot(q, q, { c: 'c2', r: 6, layer: 'main' });
      f.text(q, q, q < 0.999 ? tx`\(q=${nm(q, 3)}\)` : tx`\(q=1\)`, { anchor: q > 0.7 ? 'end' : 'start', dx: q > 0.7 ? -10 : 10, dy: q > 0.7 ? -10 : 16, small: true, c: 'c2', layer: 'main' });
      f.text(0.02, G(0), tx`\(p_0=${nm(G(0), 3)}\)`, { anchor: 'start', dx: 8, dy: 17, small: true, layer: 'main' });
      L.setText(L.h('p', 'lab-cap', c2), T(`One family tree, sample ${seed}: generation sizes on the right`, `家系図の例 ${seed}：右に各世代の個体数`));
      const hT = L.fig(c2, { x: [-0.03, 1.16], y: [-0.6, n + 0.5], aspect: 0.86, maxH: 380, axes: false });
      L.seq(n + 1, (g) => hT.text(1.04, n - g, `${tr.sizes[g]}`, { anchor: 'start', dy: 4, small: true, c: 'muted', layer: 'main' }));
      // node positions: generation g at height n - g, members spread evenly (children of one parent stay together)
      const pos = tr.gens.map((par, g) => (par && tr.sizes[g] <= TREECAP ? par.map((_, i) => [(i + 0.5) / par.length, n - g]) : null));
      const drawUpTo = (K) => {
        f.clear('over'); hT.clear('over');
        let s = 0; const web = [[0, 0]];
        for (let k = 0; k < K; k++) { const t = G(s); web.push([s, t], [t, t]); s = t; }
        f.line(web, { c: 'hl', w: 2, layer: 'over' });
        f.dot(s, s, { c: 'hl', r: 5, layer: 'over' });
        for (let g = 0; g <= K; g++) {
          if (!pos[g]) { if (g > 0 && tr.sizes[g] > TREECAP) hT.text(0.5, n - g, T(`${tr.sizes[g]} individuals`, `${tr.sizes[g]} 個体`), { small: true, layer: 'over', dy: 4 }); continue; }
          if (g > 0 && pos[g - 1]) tr.gens[g].forEach((pi, i) => hT.seg(pos[g - 1][pi], pos[g][i], { c: 'muted', w: 1, op: 0.7, layer: 'over' }));
          const r = pos[g].length > 60 ? 2.2 : pos[g].length > 25 ? 3.2 : 4.4;
          pos[g].forEach(([x, y]) => hT.dot(x, y, { c: g === K ? 'hl' : 'c1', r, layer: 'over' }));
        }
        const ge = tr.sizes.findIndex((z) => z === 0);
        if (ge >= 0 && ge <= K) hT.text(0.5, n - ge, T('extinct', '絶滅'), { small: true, c: 'c2', layer: 'over', dy: 4 });
        return s;
      };
      ctx.state.anim = L.animator(ctx.host, (dt, t, label) => {
        const K = Math.min(n, Math.floor(t / 0.6));
        drawUpTo(K);
        label.textContent = K < n ? T(`generation ${K}`, `第 ${K} 世代`) : '';
        return K < n;
      }, { autoplay: false, once: true, initialT: 1e6, playLabel: T('Play the generations', '世代を再生') });
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`PGF \(${GTEX[law]}\)`, tx`確率母関数 \(${GTEX[law]}\)`) }, { c: 'muted', dash: true, label: T(tx`the diagonal \(y=s\)`, tx`対角線 \(y=s\)`) }, { c: 'hl', label: T(tx`cobweb and generation \(n\)`, tx`くもの巣図と第 \(n\) 世代`) }, { kind: 'dot', c: 'c2', label: T(tx`smallest fixed point \(q\)`, tx`最小の不動点 \(q\)`) }]);
      const pn = Gn(law, m, n), Zn = tr.sizes[n];
      ctx.readout([
        { k: tx`\(m=G'(1)\)`, v: fmt(m, 3) },
        { k: tx`\(P(Z_{${n}}=0)=G_{${n}}(0)\)`, v: fmt(pn, 4) },
        { k: T(tx`extinction probability \(q\)`, tx`絶滅確率 \(q\)`), v: fmt(q, 4), tone: 'key' },
        { k: tx`\(E[Z_{${n}}]=m^{${n}}\)`, v: fmt(m ** n, 4) },
        { k: T(tx`this tree: \(Z_{${n}}\)`, tx`この家系図：\(Z_{${n}}\)`), v: String(Zn), tone: Zn === 0 ? 'warn' : undefined },
      ], m <= 1 + 1e-9 ? T(tx`\(m\le1\): the curve stays above the diagonal on \([0,1)\), so every line dies out with probability \(1\).`, tx`\(m\le1\)：曲線は \([0,1)\) で対角線より上にあるので、どの家系も確率 \(1\) で途絶えます。`)
        : T(tx`\(m>1\): the curve crosses the diagonal at \(q=${nm(q, 3)}\), so the line survives forever with probability \(1-q=${nm(1 - q, 3)}\).`, tx`\(m>1\)：曲線は \(q=${nm(q, 3)}\) で対角線と交わるので、家系は確率 \(1-q=${nm(1 - q, 3)}\) で永遠に続きます。`));
    },
  };

  /* ---------- 6. a Galton board (3D) and the binomial, Poisson and normal laws ---------- */
  // board geometry for n rows, in metres-like scene units, Z up, depth along y
  const board = (n, p) => {
    const dx = Math.min(0.6, 4.6 / (n + 1)), dz = 0.86 * dx, pegR = Math.min(0.045, dx * 0.13), r = Math.min(0.06, 0.155 * dx);
    const zTop = 0, zBinTop = zTop - Math.max(0, n - 1) * dz - 0.9 * dz, Hb = 3.0, zBot = zBinTop - Hb;
    const across = Math.max(1, Math.floor((0.96 * dx) / (2 * r))), layers = Math.floor(Hb / (2 * r * 0.98)) - 1, K = across * layers;
    const pm = Math.max(...binPmf(n, p)), N = Math.min(640, Math.max(40, Math.round((0.9 * K) / pm)));
    return { n, dx, dz, pegR, r, zTop, zBinTop, Hb, zBot, across, layers, N, W: (n + 1) * dx };
  };
  const ballPos = (B, k, i) => { const col = i % B.across, lay = Math.floor(i / B.across); return [(k - B.n / 2) * B.dx + (col - (B.across - 1) / 2) * 2 * B.r, 0, B.zBot + B.r + lay * 2 * B.r * 0.98]; };
  const pathPoints = (B, path, k, slot) => {
    const pts = [[0, 0, B.zTop + B.dz * 1.2]]; let i = 0;
    for (let j = 0; j < B.n; j++) { pts.push([(i - j / 2) * B.dx, 0, B.zTop - j * B.dz + B.pegR + B.r]); if (path[j]) i++; }
    const end = ballPos(B, k, slot); pts.push([end[0], 0, B.zBinTop - 0.05], end);
    return pts;
  };
  function galtonPanel(host, n, p, mode, counts, N) {
    host.replaceChildren();
    const b = binPmf(n, p), mu = n * p, sd = Math.sqrt(n * p * (1 - p)), po = poisPmf(mu, n);
    const ymax = Math.max(...b, ...counts.map((c) => c / N), mode ? Math.max(...po) : sd > 0 ? 1 / (sd * Math.sqrt(2 * Math.PI)) : 0) * 1.15;
    const g = L.fig(host, { x: [-0.7, n + 0.7], y: [0, Math.min(1.08, ymax)], aspect: 0.84, maxH: 360, xlabel: T(tx`bin \(k\)`, tx`箱 \(k\)`), ylabel: T('probability', '確率'), ticksX: L.seq(n + 1, (k) => [k, n > 12 && k % 2 ? '' : String(k)]) });
    counts.forEach((c, k) => { if (c) g.rect(k - 0.38, 0, 0.76, c / N, { c: 'c1', fo: 0.35, w: 1 }); });
    if (mode) po.forEach((pr, k) => g.dot(k, pr, { c: 'c3', r: 4.6, hollow: true }));
    else if (sd > 1e-9) g.line(L.sample(-0.7, n + 0.7, 240, (x) => phi((x - mu) / sd) / sd), { c: 'c3', w: 2.4 });
    b.forEach((pr, k) => g.dot(k, pr, { c: 'c2', r: 3.4 }));
  }
  D['pi-galton'] = {
    three: true,
    render(ctx, v) {
      ctx.state.anim?.stop();
      const st = ctx.state, n = Math.round(v.rows), p = Math.round(v.p * 100) / 100, mode = Math.round(v.approx);
      const B = board(n, p), sim = galton(n, p, B.N, 7 + 31 * n + Math.round(p * 100));
      const k0 = sim.path.filter(Boolean).length;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1, '');
        st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2, '');
        st.g2 = L.h('div', '', st.c2);
        st.animHost = L.h('div', '', st.frame);
        st.leg = L.h('div', '', st.frame);
      }
      L.setText(st.cap1, T(tx`${B.N} balls through \(n=${n}\) rows of pegs, each deflecting right with probability \(p=${nm(p, 2)}\). The gold ball's path is drawn; drag to turn the board.`, tx`${B.N} 個の玉が \(n=${n}\) 段のくぎを通り、各くぎで確率 \(p=${nm(p, 2)}\) で右へ落ちます。金色の玉の経路を描いています。ドラッグでボードを回せます。`));
      L.setText(st.cap2, T(tx`Bin frequencies against the exact \(\operatorname{Bin}(${n},${nm(p, 2)})\) probabilities and the ${mode ? 'Poisson' : 'normal'} approximation`, tx`箱の度数と厳密な \(\operatorname{Bin}(${n},${nm(p, 2)})\) の確率、および${mode ? 'ポアソン' : '正規'}近似`));
      galtonPanel(st.g2, n, p, mode, sim.counts, B.N);
      st.leg.replaceChildren();
      L.legend(st.leg, [{ kind: 'fill', c: 'c1', label: T(tx`observed share of the ${B.N} balls`, tx`${B.N} 個の玉の観測割合`) }, { kind: 'dot', c: 'c2', label: T(tx`exact \(\binom nkp^k(1-p)^{n-k}\)`, tx`厳密な \(\binom nkp^k(1-p)^{n-k}\)`) }, mode ? { kind: 'dot', c: 'c3', label: T(tx`Poisson \(e^{-\lambda}\lambda^k/k!\), \(\lambda=np\)`, tx`ポアソン \(e^{-\lambda}\lambda^k/k!\)、\(\lambda=np\)`) } : { c: 'c3', label: T(tx`normal density, mean \(np\), variance \(np(1-p)\)`, tx`正規密度（平均 \(np\)、分散 \(np(1-p)\)）`) }]);
      const tv = mode ? tvPoisson(n, p) : tvNormal(n, p), smean = sim.counts.reduce((s, c, k) => s + c * k, 0) / B.N;
      ctx.readout([
        { k: T(tx`mean \(np\)`, tx`平均 \(np\)`), v: fmt(n * p, 3) },
        { k: T(tx`variance \(np(1-p)\)`, tx`分散 \(np(1-p)\)`), v: fmt(n * p * (1 - p), 3) },
        { k: T('mean of the balls', '玉の平均'), v: fmt(smean, 3) },
        { k: T(tx`total variation to the ${mode ? 'Poisson' : 'normal'} law`, tx`${mode ? 'ポアソン' : '正規'}分布との全変動距離`), v: fmt(tv, 3), tone: 'key' },
      ].concat(mode ? [{ k: T(tx`Le Cam bound \(np^2\)`, tx`ル・カムの上界 \(np^2\)`), v: fmt(n * p * p, 3) }] : []),
      mode ? T(tx`The Poisson law fits when deflections are rare: the distance is at most \(np^2\), small when \(p\) is small even if \(n\) is not.`, tx`右へ落ちるのがまれならポアソン分布が合います。距離は \(np^2\) 以下で、\(n\) が大きくなくても \(p\) が小さければ小さくなります。`)
        : T(tx`The normal law fits when \(np(1-p)\) is large; with few rows or a lopsided \(p\) the bins are visibly skewed.`, tx`\(np(1-p)\) が大きいと正規分布が合います。段数が少ないか \(p\) が偏っていると、箱の分布ははっきり歪みます。`));
      // the slot of ball 0 in its bin: it is the last ball to land there
      const slot = Math.max(0, sim.counts[k0] - 1);
      const pts = pathPoints(B, sim.path, k0, slot);
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.92, maxH: 520, camera: [1.2, -6.4, -0.9], target: [0, 0, -1.6], fov: 36,
        init(S) {
          st.flat = false; st.S = S; st.key = '';
          const THREE = S.THREE;
          st.wood = S.mat('#9c6b43', { rough: 0.55, coat: 0.3 });
          st.brass = S.mat('#c9a35a', { metal: 0.9, rough: 0.28 });
          st.steel = S.mat('#d3d8de', { metal: 0.95, rough: 0.2 });
          st.grp = new THREE.Group(); S.add(st.grp);
          st.balls = S.points([], { max: 660, c: '#cfd4da', metal: 0.95, rough: 0.2 });
          st.ball = S.sphere([0, 0, 0], 0.075, { c: 'hl', metal: 0.6, rough: 0.25 });
          st.trail = S.tube([[0, 0, 0], [0, 0, -0.1]], { c: 'hl', r: 0.012, opacity: 0.55 });
        },
        update(S) {
          const THREE = S.THREE, key = `${n}|${p}`;
          if (st.key !== key) {
            st.key = key;
            st.grp.children.slice().forEach((c) => { st.grp.remove(c); c.geometry?.dispose?.(); });
            const add = (geo, mat, x, y, z, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; m.receiveShadow = true; st.grp.add(m); return m; };
            const top = B.zTop + B.dz * 2.2, Wb = B.W + 0.3, H = top - B.zBot + 0.12;
            add(new THREE.BoxGeometry(Wb, 0.05, H), st.wood, 0, 0.16, (top + B.zBot - 0.12) / 2);           // back board
            add(new THREE.BoxGeometry(Wb, 0.3, 0.08), st.wood, 0, 0.02, B.zBot - 0.06);                       // base
            [-1, 1].forEach((s) => add(new THREE.BoxGeometry(0.08, 0.3, H), st.wood, s * (Wb / 2 - 0.04), 0.02, (top + B.zBot - 0.12) / 2));
            // hopper: two plates sloping into the first peg
            const hw = Math.min(B.W / 2, 1.2);
            [-1, 1].forEach((s) => add(new THREE.BoxGeometry(hw, 0.26, 0.025), st.wood, s * (hw / 2 + B.r * 1.4) * 0.98, 0.02, B.zTop + B.dz * 1.6 + hw * 0.18, -s * 0.36));
            // pegs: brass pins normal to the board, one more in each row
            const pegs = new THREE.InstancedMesh(new THREE.CylinderGeometry(B.pegR, B.pegR, 0.26, 16), st.brass, Math.max(1, n * (n + 1) / 2));
            const M4 = new THREE.Matrix4(); let c = 0;
            for (let j = 0; j < n; j++) for (let i = 0; i <= j; i++) { M4.makeTranslation((i - j / 2) * B.dx, 0.02, B.zTop - j * B.dz); pegs.setMatrixAt(c++, M4); }
            pegs.count = c; pegs.castShadow = true; st.grp.add(pegs);
            // bin walls
            for (let k = 0; k <= n + 1; k++) add(new THREE.BoxGeometry(0.018, 0.26, B.Hb), st.wood, (k - n / 2 - 0.5) * B.dx, 0.02, B.zBot + B.Hb / 2);
            S.look([B.W * 0.18, -Math.max(6, (top - B.zBot) * 1.95), (top + B.zBot) / 2 + 0.7], [0, 0, (top + B.zBot) / 2 + 0.1], true);
            S.fitStage?.();
          }
          // balls stacked in their bins; ball 0 is drawn gold
          const balls = [];
          sim.counts.forEach((cnt, k) => { for (let i = 0; i < cnt; i++) if (!(k === k0 && i === slot)) balls.push(ballPos(B, k, i)); });
          st.balls.update(balls, null, balls.map(() => B.r));
          st.ball.scale.setScalar(B.r * 1.06); st.ball.at(pts[pts.length - 1]);
          st.trail.update(pts);
          st.pts = pts;
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f = L.fig(st.v3, { x: [-B.W / 2 - 0.1, B.W / 2 + 0.1], y: [B.zBot - 0.1, B.zTop + B.dz * 1.6], equal: true, maxH: 420, axes: false });
          for (let j = 0; j < n; j++) for (let i = 0; i <= j; i++) f.dot((i - j / 2) * B.dx, B.zTop - j * B.dz, { c: 'muted', r: 2.6 });
          for (let k = 0; k <= n + 1; k++) f.seg([(k - n / 2 - 0.5) * B.dx, B.zBot], [(k - n / 2 - 0.5) * B.dx, B.zBinTop], { c: 'muted', w: 1 });
          sim.counts.forEach((cnt, k) => { const h = Math.ceil(cnt / B.across) * 2 * B.r * 0.98; if (cnt) f.rect((k - n / 2) * B.dx - 0.4 * B.dx, B.zBot, 0.8 * B.dx, h, { c: 'c1', fo: 0.45, w: 1 }); });
          f.line(pts.map((q) => [q[0], q[2]]), { c: 'hl', w: 2 });
        },
      });
      // Play: drop the gold ball along its path again (the static frame shows it landed)
      st.animHost.replaceChildren();
      const segLen = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[2] - pts[i][2])), total = segLen.reduce((a, b) => a + b, 0);
      st.anim = L.animator(st.animHost, (dt, t) => {
        if (!st.S || st.flat || !st.ball) return false;
        const u = Math.min(1, t / (0.35 * (n + 2)));
        let d = u * total, i = 0; while (i < segLen.length - 1 && d > segLen[i]) { d -= segLen[i]; i++; }
        const a = pts[i], b = pts[i + 1], s = segLen[i] > 0 ? Math.min(1, d / segLen[i]) : 1;
        const hop = i < n ? 0.35 * B.dz * Math.sin(Math.PI * s) : 0;   // a small arc over each peg
        st.ball.at([a[0] + (b[0] - a[0]) * s, 0, a[2] + (b[2] - a[2]) * s + hop]);
        st.S.invalidate();
        return u < 1;
      }, { autoplay: false, once: true, initialT: 1e6, playLabel: T('Drop the gold ball', '金色の玉を落とす') });
    },
  };
})();
