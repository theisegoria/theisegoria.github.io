'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = window.LabDefs = window.LabDefs || {};
  const tx = String.raw;
  const nm = (x, d = 3) => fmt(x, d).replace(/−/g, '-');

  /* ---------- model (pure, checked by verify.cjs) ---------- */
  function rng(seed) { let a = (seed * 2654435761) >>> 0 || 1; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function gauss(r) { let u = 0; while (u === 0) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); }
  const pop = (x) => { x -= (x >>> 1) & 0x55555555; x = (x & 0x33333333) + ((x >>> 2) & 0x33333333); return (((x + (x >>> 4)) & 0x0F0F0F0F) * 0x01010101) >>> 24; };
  // n coin steps scaled by 1/sqrt(n): returns [t, W] points
  function walk(n, r) { const out = [[0, 0]]; let s = 0; for (let i = 1; i <= n; i++) { s += r() < 0.5 ? -1 : 1; out.push([i / n, s / Math.sqrt(n)]); } return out; }
  // endpoint W_n(1) sampled with 32 coin flips per random word
  function walkEnd(n, r) { let heads = 0, left = n; while (left > 0) { const b = Math.min(32, left); const w = Math.floor(r() * 4294967296) >>> 0; heads += pop(b === 32 ? w : w & ((1 << b) - 1)); left -= b; } return (2 * heads - n) / Math.sqrt(n); }
  // Brownian path on [0,1] with 2^K increments
  function brownian(K, seed) { const r = rng(seed), n = 1 << K, sd = Math.sqrt(1 / n), B = new Float64Array(n + 1); for (let i = 1; i <= n; i++) B[i] = B[i - 1] + sd * gauss(r); return B; }
  function variations(B, m) {
    const n = B.length - 1, step = n >> m;
    let tv = 0, qv = 0, ito = 0, strat = 0;
    for (let i = 0; i < n; i += step) { const d = B[i + step] - B[i]; tv += Math.abs(d); qv += d * d; ito += B[i] * d; strat += 0.5 * (B[i] + B[i + step]) * d; }
    return { tv, qv, ito, strat };
  }
  // Ornstein-Uhlenbeck: exact moments and exact-transition sampling
  const ouMean = (x0, th, t) => x0 * Math.exp(-th * t);
  const ouVar = (sig, th, t) => (th < 1e-9 ? sig * sig * t : sig * sig / (2 * th) * (1 - Math.exp(-2 * th * t)));
  function ouPaths(x0, th, sig, tMax, dt, count, seed) {
    const r = rng(seed), steps = Math.round(tMax / dt), a = Math.exp(-th * dt), s = Math.sqrt(ouVar(sig, th, dt));
    const paths = [];
    for (let k = 0; k < count; k++) { const p = new Float64Array(steps + 1); p[0] = x0; for (let i = 1; i <= steps; i++) p[i] = p[i - 1] * a + s * gauss(r); paths.push(p); }
    return paths;
  }
  (window.LabModels = window.LabModels || {})['stochastic-processes'] = { rng, gauss, walk, walkEnd, brownian, variations, ouMean, ouVar, ouPaths };

  const normPdf = (x, m = 0, v = 1) => Math.exp(-(x - m) * (x - m) / (2 * v)) / Math.sqrt(2 * Math.PI * v);

  /* ---------- 1. scaling ---------- */
  D.scaling = {
    render(ctx, v) {
      const n = 1 << v.k, z = v.zoom, tw = Math.pow(4, -z), sw = Math.pow(2, -z);
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, z ? T(`Zoomed in ${4 ** z}× in time and ${2 ** z}× in space`, `時間を ${4 ** z} 倍、空間を ${2 ** z} 倍に拡大`) : T('Forty rescaled walks, one highlighted', '縮尺を変えた 40 本の歩み（1 本を強調）'));
      const f = L.fig(c1, { x: [0, tw], y: [-3 * sw, 3 * sw], aspect: 0.75, maxH: 380, xlabel: tx`\(t\)`, ylabel: tx`\(W\)` });
      f.area(L.sample(0, tw, 200, (t) => 2 * Math.sqrt(t)).concat(L.sample(0, tw, 200, (t) => -2 * Math.sqrt(t)).reverse()), { c: 'c1', fo: 0.07, base: 0 });
      f.poly(L.sample(0, tw, 200, (t) => Math.sqrt(t)).concat(L.sample(0, tw, 200, (t) => -Math.sqrt(t)).reverse()), { c: 'c1', fo: 0.12, w: 0, layer: 'under' });
      const r = rng(v.seed);
      const cut = (pts) => pts.filter((p) => p[0] <= tw + 1e-12);
      for (let i = 0; i < 40; i++) f.line(cut(walk(n, r)), { c: 'c1', w: 0.9, op: 0.28 });
      const main = cut(walk(n, rng(v.seed + 1000)));
      // staircase rendering of the highlighted walk shows its steps honestly
      const stairs = []; main.forEach((p, i) => { if (i) stairs.push([p[0], main[i - 1][1]]); stairs.push(p); });
      f.line(stairs, { c: 'hl', w: 2.2 });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`\(W(1)\) from 2000 walks against the normal density`, tx`2000 本の \(W(1)\) と正規密度`));
      const g = L.fig(c2, { x: [-4, 4], y: [0, 0.5], aspect: 0.75, maxH: 380, xlabel: tx`\(W(1)\)` });
      const rr = rng(v.seed + 77), ends = L.seq(2000, () => walkEnd(n, rr));
      const bw = Math.max(0.25, 2 / Math.sqrt(n)), bins = new Map();
      // align bins with the lattice of attainable values when n is small
      ends.forEach((x) => { const b = Math.floor((x + 4 + bw / 2) / bw); bins.set(b, (bins.get(b) || 0) + 1); });
      bins.forEach((c, b) => g.rect(-4 - bw / 2 + b * bw, 0, bw, c / (2000 * bw), { c: 'c1', fo: 0.45, w: 0.6 }));
      g.line(L.sample(-4, 4, 200, (x) => normPdf(x)), { c: 'c2', w: 2.4 });
      const mean = ends.reduce((s, x) => s + x, 0) / ends.length, vr = ends.reduce((s, x) => s + (x - mean) ** 2, 0) / (ends.length - 1);
      L.legend(ctx.host, [{ c: 'hl', label: T('one walk, drawn as its steps', '1 本の歩み（段差のまま表示）') }, { kind: 'fill', c: 'c1', label: T(tx`\(\pm\sqrt t\) and \(\pm2\sqrt t\)`, tx`\(\pm\sqrt t\) と \(\pm2\sqrt t\)`) }, { c: 'c2', label: T('standard normal density', '標準正規密度') }]);
      const visible = Math.round(n * tw);
      ctx.readout([{ k: tx`\(n\)`, v: String(n), tone: 'key' }, { k: T('steps in view', '表示中の歩数'), v: String(visible) }, { k: T(tx`sample variance of \(W(1)\)`, tx`\(W(1)\) の標本分散`), v: fmt(vr, 3) }],
        visible < 16 ? T(tx`Zoomed this far with this few steps, the staircase shows: the scaling limit needs \(n\) to grow faster than the zoom.`, tx`この歩数でここまで拡大すると階段が見えます。スケーリング極限には、拡大よりも速く \(n\) を大きくする必要があります。`) : T(tx`Zoom in: the picture keeps the same roughness, because Brownian motion is self-similar with exponent \(\tfrac12\).`, tx`拡大しても同じ粗さのままです。ブラウン運動は指数 \(\tfrac12\) の自己相似性をもつからです。`));
    },
  };

  /* ---------- 2. quadratic variation ---------- */
  D['quadratic-variation'] = {
    render(ctx, v) {
      const K = 14, B = brownian(K, v.seed), n = 1 << K, m = v.m, step = n >> m;
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(`One Brownian path and its ${2 ** m}-piece partition`, `1 本のブラウン経路と ${2 ** m} 分割`));
      let lo = Infinity, hi = -Infinity; for (const x of B) { lo = Math.min(lo, x); hi = Math.max(hi, x); }
      const pad = (hi - lo) * 0.1 + 0.05;
      const f = L.fig(c1, { x: [0, 1], y: [lo - pad, hi + pad], aspect: 0.72, maxH: 380, xlabel: tx`\(t\)`, ylabel: tx`\(B\)` });
      const every = Math.max(1, n / 2048);
      const pts = []; for (let i = 0; i <= n; i += every) pts.push([i / n, B[i]]);
      f.line(pts, { c: 'c1', w: 1, op: 0.7 });
      const chords = []; for (let i = 0; i <= n; i += step) chords.push([i / n, B[i]]);
      f.line(chords, { c: 'c2', w: 2 });
      if (m <= 7) chords.forEach((p) => f.dot(p[0], p[1], { c: 'c2', r: 3.2 }));
      L.h('p', 'lab-cap', c2, T('Two sums as the partition refines (log scale)', '分割を細かくしたときの二つの和（対数目盛）'));
      const g = L.fig(c2, { x: [0.5, 14.5], y: [-4.5, 2.5], aspect: 0.72, maxH: 380, xlabel: T(tx`level \(m\)`, tx`段階 \(m\)`), ticksY: [[-4, '10⁻⁴'], [-2, '10⁻²'], [0, '1'], [2, '100']], ticksX: [2, 4, 6, 8, 10, 12, 14].map((k) => [k, String(k)]) });
      const levels = L.seq(14, (i) => i + 1), vars = levels.map((k) => variations(B, k));
      const smooth = levels.map((k) => { const s = n >> k; let q = 0; for (let i = 0; i < n; i += s) { const d = 0.5 * (Math.sin(2 * Math.PI * (i + s) / n) - Math.sin(2 * Math.PI * i / n)); q += d * d; } return q > 1e-12 ? q : NaN; });
      g.hline(0, { c: 'c3', dash: '3 4', w: 1.2 });
      g.line(levels.map((k, i) => [k, Math.log10(vars[i].tv)]), { c: 'c2', w: 2.2 });
      g.line(levels.map((k, i) => [k, Math.log10(vars[i].qv)]), { c: 'c3', w: 2.6 });
      g.line(levels.map((k, i) => [k, Math.log10(smooth[i])]), { c: 'muted', w: 1.6, dash: '5 4' });
      g.vline(m, { c: 'hl', w: 1.4, dash: '3 3' });
      levels.forEach((k, i) => { g.dot(k, Math.log10(vars[i].tv), { c: 'c2', r: k === m ? 6 : 3 }); g.dot(k, Math.log10(vars[i].qv), { c: 'c3', r: k === m ? 6 : 3 }); });
      g.text(13.6, Math.log10(vars[12].tv) + 0.3, tx`\(\sum|\Delta B|\)`, { anchor: 'end', small: true, c: 'c2' });
      g.text(14.3, Math.log10(vars[13].qv) + 0.35, tx`\(\sum(\Delta B)^2\)`, { anchor: 'end', small: true, c: 'c3' });
      g.text(14.3, Math.log10(smooth[13]) + 0.4, T('smooth curve', '滑らかな曲線'), { anchor: 'end', small: true, c: 'muted' });
      const w = vars[m - 1], B1 = B[n];
      L.legend(ctx.host, [{ c: 'c2', label: T(tx`chords of the partition; total variation \(\sum|\Delta B|\)`, tx`分割の弦・全変動 \(\sum|\Delta B|\)`) }].concat(m <= 7 ? [{ kind: 'dot', c: 'c2', label: T(tx`partition points \(t_k\)`, tx`分割点 \(t_k\)`) }] : []).concat([{ c: 'c3', label: T(tx`quadratic variation \(\sum(\Delta B)^2\)`, tx`二次変分 \(\sum(\Delta B)^2\)`) }, { c: 'muted', dash: true, label: T(tx`\(\sum(\Delta f)^2\) for \(f=\tfrac12\sin2\pi t\)`, tx`\(f=\tfrac12\sin2\pi t\) の \(\sum(\Delta f)^2\)`) }]));
      ctx.readout([{ k: tx`\(\sum|\Delta B|\)`, v: fmt(w.tv, 3) }, { k: tx`\(\sum(\Delta B)^2\)`, v: fmt(w.qv, 4), tone: 'key' }, { k: T(tx`Itô sum \(\sum B\,\Delta B\)`, tx`伊藤和 \(\sum B\,\Delta B\)`), v: fmt(w.ito, 4) }, { k: tx`\((B_1^2-1)/2\)`, v: fmt((B1 * B1 - 1) / 2, 4) }, { k: T('Stratonovich sum', 'ストラトノヴィッチ和'), v: fmt(w.strat, 4) }, { k: tx`\(B_1^2/2\)`, v: fmt(B1 * B1 / 2, 4) }],
        T(tx`The two stochastic integrals differ by exactly half the quadratic variation, which is why their limits differ by \(t/2\).`, tx`二つの確率積分の差はちょうど二次変分の半分で、そのため極限は \(t/2\) だけ違います。`));
    },
  };

  /* ---------- 3. Fokker-Planck: the density p(x, t) as a surface over (t, x) ---------- */
  const FP = { tMax: 4, xMax: 3.6, dt: 0.02, N: 600, shown: 30 };
  // world coordinates: x runs along X, time comes toward the viewer along -Y (t = 0 at the back), density up Z
  const WX = (x) => x * 2 / 3, WY = (t) => 2.4 - 1.2 * t;
  D['fokker-planck'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, { tMax, xMax, dt } = FP;
      const key = `${v.theta}|${v.sigma}|${v.x0}`;
      if (st.key !== key) { st.paths = ouPaths(v.x0, v.theta, v.sigma, tMax, dt, FP.N, 11); st.key = key; st.dirty = true; }
      const mean = (t) => ouMean(v.x0, v.theta, t), vari = (t) => Math.max(ouVar(v.sigma, v.theta, t), 1e-6);
      const dens = (x, t) => normPdf(x, mean(t), vari(t));
      // height scale: the peak density at t = 0.6 maps to 1.3 units; the spike near t = 0 is clipped at 1.3 times that
      const pRef = 1 / Math.sqrt(2 * Math.PI * vari(0.6)), zs = 1.3 / pRef, pCap = 1.3 * pRef;
      const Z = (p) => zs * Math.min(p, pCap);
      st.Z = Z;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1, '');
        st.v3 = L.h('div', '', st.c1);
        L.h('p', 'lab-cap', st.c2, T('Histogram of all 600 paths at the slice, against the exact solution', '断面での 600 本すべてのヒストグラムと厳密解'));
        st.g2 = L.h('div', '', st.c2);
        st.bar = L.h('div', '', st.frame);
        st.leg = L.h('div', '', st.frame);
        st.anim = null;
      }
      L.setText(st.cap1, st.flat
        ? T('Exact density (shading) with 30 of the 600 simulated paths. Drag the gold line to move the time slice.', '厳密な密度（濃淡）と、600 本のシミュレーション経路のうち 30 本。金色の線をドラッグすると時刻の断面を動かせます。')
        : T(tx`The exact density \(p(x,t)\) as a surface over the \((t,x)\) floor, with 30 of the 600 simulated paths draped over it. Drag the gold handle to move the time slice; drag elsewhere to turn the view. Heights near \(t=0\), where the density starts as a spike at \(x_0\), are clipped.`, tx`厳密な密度 \(p(x,t)\) を \((t,x)\) の床の上の曲面として描き、600 本のシミュレーション経路のうち 30 本を曲面の上に重ねています。金色のハンドルで時刻の断面を動かし、それ以外の場所をドラッグすると視点が回ります。\(x_0\) の尖った山から始まる \(t=0\) 付近の高さは切り詰めています。`));

      // the 2D panel: histogram of the paths at the slice against the exact density
      st.g2.replaceChildren();
      const g = L.fig(st.g2, { x: [-xMax, xMax], y: [0, 1.2], aspect: 0.7, maxH: 380, xlabel: tx`\(x\)` });
      let flatFig = null;
      const drawSlice = (t) => {
        t = Math.min(tMax, Math.max(0.05, t));
        g.clear('main'); g.clear('under'); g.clear('over');
        const k = Math.round(t / dt), xs = st.paths.map((p) => p[k]);
        const bw = 0.2, counts = new Map(); xs.forEach((x) => { const b = Math.floor((x + xMax) / bw); counts.set(b, (counts.get(b) || 0) + 1); });
        const m = mean(t), vv = vari(t), peak = normPdf(m, m, vv), ymax = Math.max(1.2, peak * 1.1), sy = 1.2 / ymax;
        counts.forEach((c, b) => g.rect(-xMax + b * bw, 0, bw, c / (FP.N * bw) * sy, { c: 'c1', fo: 0.45, w: 0.6 }));
        g.line(L.sample(-xMax, xMax, 300, (x) => normPdf(x, m, vv) * sy), { c: 'c2', w: 2.4 });
        const sm = xs.reduce((s, x) => s + x, 0) / xs.length, sv = xs.reduce((s, x) => s + (x - sm) ** 2, 0) / (xs.length - 1);
        ctx.readout([{ k: tx`\(t\)`, v: fmt(t, 2) }, { k: T('mean: paths / exact', '平均：経路 / 厳密'), v: `${fmt(sm, 3)} / ${fmt(m, 3)}`, tone: 'key' }, { k: T('variance: paths / exact', '分散：経路 / 厳密'), v: `${fmt(sv, 3)} / ${fmt(vv, 3)}`, tone: 'key' }, { k: T(tx`long-run variance \(\sigma^2/2\theta\)`, tx`長時間後の分散 \(\sigma^2/2\theta\)`), v: v.theta > 0 ? fmt(v.sigma * v.sigma / (2 * v.theta), 3) : tx`\(\infty\)` }].concat(sy < 0.999 ? [{ k: T('histogram scale', 'ヒストグラムの縮尺'), v: `×${fmt(sy, 2)}` }] : []),
          v.theta === 0 ? T(tx`With no pull back to zero the spread grows like \(\sigma\sqrt t\) forever: pure diffusion.`, tx`0 への引き戻しがなければ広がりは \(\sigma\sqrt t\) のように増え続けます。純粋な拡散です。`) : T(tx`The spread saturates: noise injects variance at rate \(\sigma^2\), the drift removes it at rate \(2\theta\) times the variance.`, tx`広がりは飽和します。ノイズは分散を速さ \(\sigma^2\) で注ぎ、ドリフトは分散の \(2\theta\) 倍の速さで取り除きます。`));
        if (flatFig) { flatFig.clear('over'); flatFig.seg([t, -xMax], [t, xMax], { c: 'hl', w: 2.4, layer: 'over' }); }
        st.slice3d?.(t);
        st.tNow = t;
      };
      st.drawSlice = drawSlice;
      const flat2d = () => {
        st.v3.replaceChildren();
        const f = flatFig = L.fig(st.v3, { x: [0, tMax], y: [-xMax, xMax], aspect: 0.7, maxH: 380, xlabel: tx`\(t\)`, ylabel: tx`\(x\)`, grid: false });
        f.raster((t, x) => { const vv = Math.max(ouVar(v.sigma, v.theta, t), 0.004); const p = normPdf(x, mean(t), vv) * Math.sqrt(2 * Math.PI * vv); return Math.pow(p, 0.8) * 0.85; }, { cmap: 'warm', res: 3 });
        st.paths.slice(0, FP.shown).forEach((p) => f.line(L.seq(p.length, (i) => [i * dt, p[i]]), { c: 'ink', w: 0.9, op: 0.55 }));
        f.line(L.sample(0, tMax, 200, mean), { c: 'ink', w: 1.6, dash: '5 4' });
        for (const s of [1, -1]) f.line(L.sample(0, tMax, 200, (t) => mean(t) + s * 2 * Math.sqrt(vari(t))), { c: 'c4', w: 1.4, dash: '3 3' });
        f.handle(v.t, 3.2, { c: 'hl', r: 8, axis: 'x', label: T('Time slice', '時刻の断面'), bounds: [0.05, tMax, 3.2, 3.2], onDrag: (x) => { ctx.set('t', x, true); drawSlice(Math.round(x * 20) / 20); } });
      };

      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.78, maxH: 470, camera: [2.6, -8.6, 5.4], target: [0, 0, 0.3], fov: 32,
        init(S) {
          st.flat = false; st.dirty = true;
          const W = (t, x, z = 0) => [WX(x), WY(t), z];
          st.surf = S.surface((t, x) => W(t, x), { u: [0.02, tMax], v: [-xMax, xMax], nu: 110, nv: 170, rough: 0.6, coat: 0.25, colour: () => S.cmap.warm(0) });
          // floor: frame, ticks and labels
          const xa = WX(-xMax), xb = WX(xMax), ya = WY(tMax), yb = WY(0);
          S.lines([[[xa, ya, 0], [xb, ya, 0]], [[xb, ya, 0], [xb, yb, 0]], [[xb, yb, 0], [xa, yb, 0]], [[xa, yb, 0], [xa, ya, 0]], [W(0, 0), W(tMax, 0)]], { c: 'muted', opacity: 0.55 });
          S.lines([1, 2, 3].map((t) => [W(t, xMax), W(t, xMax - 0.18)]).concat([-2, 2].map((x) => [W(tMax, x), W(tMax - 0.1, x)])), { c: 'muted', opacity: 0.7 });
          [0, 1, 2, 3, 4].forEach((t) => S.label(String(t), W(t, xMax + 0.15), { small: true, c: 'muted' }));
          [-2, 0, 2].forEach((x) => S.label(fmt(x, 0), W(tMax + 0.12, x), { small: true, c: 'muted', align: 'middle', dy: 18 }));
          S.label(tx`\(t\)`, W(tMax + 0.45, xMax + 0.15), { c: 'muted' });
          S.label(tx`\(x\)`, W(tMax + 0.12, 3.3), { c: 'muted', align: 'middle', dy: 18 });
          st.pathLines = S.lines([[[0, 0, 0], [0, 0, 0]]], { c: 'ink', opacity: S.dark ? 0.24 : 0.28 });
          st.env = S.lines([[[0, 0, 0], [0, 0, 0]]], { c: 'c4', opacity: 1 });
          st.ridge = S.tube([[0, 0, 0], [0.01, 0, 0]], { c: 'ink', r: 0.014 });
          st.cut = S.tube([[0, 0, 0], [0.01, 0, 0]], { c: 'c2', r: 0.028, glow: 0.15 });
          st.floorCut = S.lines([[[0, 0, 0], [0, 0, 0]]], { c: 'hl', opacity: 0.95 });
          st.pLab = S.label(tx`\(p(x,t)\)`, [0, 0, 0], { small: true, align: 'middle' });
          st.tLab = S.label('', [0, 0, 0], { small: true, c: 'hl', align: 'end' });
          const hx = -xMax - 0.25;
          st.h = S.handle(W(v.t, hx), { r: 0.09, plane: [[0, 0, 1], [0, 0, 0]], onDrag: (q) => {
            const t = Math.round(L.clamp((2.4 - q.y) / 1.2, 0.05, tMax) * 20) / 20;
            ctx.set('t', t, true); drawSlice(t);
            return W(t, hx);
          } });
          st.slice3d = (t) => {
            const m = mean(t), vv = vari(t), Zs = st.Z;
            st.cut.update(L.sample(-xMax, xMax, 160, (x) => W(t, x, Zs(normPdf(x, m, vv)) + 0.012)));
            st.floorCut.update([[W(t, hx, 0.004), W(t, xMax, 0.004)]]);
            st.h.at(W(t, hx));
            st.tLab.set(W(t, hx - 0.15, 0.05), tx`\(t=${nm(t, 2)}\)`);
            S.invalidate();
          };
          st.W = W;
        },
        update(S) {
          if (st.dirty) {
            st.dirty = false;
            const Zs = st.Z, top = Zs(pCap), W = st.W, base = S.cols.plate.clone().lerp(S.cols.muted, S.dark ? 0.35 : 0.22);
            st.surf.update((t, x) => W(t, x, Zs(dens(x, t))), (t, x, p) => { const u = Math.min(1, p[2] / top), w = Math.min(1, 4 * u); return base.clone().lerp(S.cmap.seq(0.08 + 0.92 * u), w * w * (3 - 2 * w)).multiplyScalar(S.dark ? 0.78 : 1); });
            const segs = [];
            // paths are draped on the surface: each point sits at its (t, x) with the surface height above it
            const on = (t, x) => { const xc = L.clamp(x, -xMax, xMax); return W(t, xc, Zs(dens(xc, t)) + 0.03); };
            st.paths.slice(0, FP.shown).forEach((p) => { for (let i = Math.round(0.3 / dt); i + 1 < p.length; i++) segs.push([on(i * dt, p[i]), on((i + 1) * dt, p[i + 1])]); });
            st.pathLines.update(segs);
            const env = [];
            for (const s of [1, -1]) { const pts = L.sample(0.04, tMax, 120, (t) => on(t, mean(t) + s * 2 * Math.sqrt(vari(t)))); for (let i = 0; i + 1 < pts.length; i += 2) env.push([pts[i], pts[i + 1]]); }
            st.env.update(env);
            st.ridge.update(L.sample(0.02, tMax, 160, (t) => W(t, L.clamp(mean(t), -xMax, xMax), Zs(dens(mean(t), t)) + 0.01)));
            const tl = 0.3, ml = L.clamp(mean(tl), -xMax, xMax);
            st.pLab.set(W(tl, ml, Zs(dens(ml, tl)) + 0.12));
          }
          drawSlice(v.t);
        },
        fallback() { st.flat = true; st.slice3d = null; L.setText(st.cap1, T('Exact density (shading) with 30 of the 600 simulated paths. Drag the gold line to move the time slice.', '厳密な密度（濃淡）と、600 本のシミュレーション経路のうち 30 本。金色の線をドラッグすると時刻の断面を動かせます。')); flat2d(); drawSlice(v.t); },
      });
      if (!st.__v3 && !st.flat) drawSlice(v.t);
      if (!st.anim) {
        st.anim = L.animator(st.bar, (d, t) => { if (d === 0 && t === 0) return; const tt = Math.min(tMax, 0.05 + t * 0.8); ctx.set('t', Math.round(tt * 20) / 20, true); st.drawSlice(tt); if (tt >= tMax) return false; }, { autoplay: false, once: true, playLabel: T('Sweep the slice', '断面を動かす') });
      }
      const legend = (flat) => { st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'ink', label: flat ? T('sample paths', '標本経路') : T('sample paths, draped over the surface', '標本経路（曲面に重ねて表示）') }, { c: 'ink', dash: flat, label: flat ? T(tx`exact mean \(x_0e^{-\theta t}\)`, tx`厳密な平均 \(x_0e^{-\theta t}\)`) : T(tx`exact mean \(x_0e^{-\theta t}\), along the ridge`, tx`厳密な平均 \(x_0e^{-\theta t}\)（尾根に沿う線）`) }, { c: 'c4', dash: true, label: T(tx`mean \(\pm\,2\) standard deviations`, tx`平均 \(\pm\,2\) 標準偏差`) }, { c: 'c2', label: T('exact density at the slice', '断面での厳密な密度') }].concat(flat ? [] : [{ c: 'hl', label: T('time slice', '時刻の断面') }])); };
      legend(!!st.flat);
    },
  };

  /* ---------- models for experiments 4 to 6 (pure, checked by checks/stochastic-processes.cjs) ---------- */
  // the error function (Abramowitz and Stegun 7.1.26 is too coarse; this uses the continued series with 1e-12 accuracy)
  function erf(x) {
    const s = x < 0 ? -1 : 1, a = Math.abs(x);
    if (a < 3) { let sum = a, term = a; for (let k = 1; k < 200; k++) { term *= -a * a / k; const d = term / (2 * k + 1); sum += d; if (Math.abs(d) < 1e-17) break; } return s * 2 / Math.sqrt(Math.PI) * sum; }
    // continued fraction for erfc at large a
    let f = 0; for (let k = 60; k >= 1; k--) f = (k / 2) / (a + f);
    return s * (1 - Math.exp(-a * a) / Math.sqrt(Math.PI) / (a + f));
  }
  const Phi = (x) => 0.5 * (1 + erf(x / Math.SQRT2));
  // reflection principle: P(max_{s<=t} B_s >= a) = 2 P(B_t >= a), and the density of the first passage time
  const maxSurvival = (a, t) => 2 * (1 - Phi(a / Math.sqrt(t)));
  const maxDensity = (m, t) => (m < 0 ? 0 : 2 * Math.exp(-m * m / (2 * t)) / Math.sqrt(2 * Math.PI * t));
  const hitDensity = (a, s) => a / Math.sqrt(2 * Math.PI * s * s * s) * Math.exp(-a * a / (2 * s));
  // running maxima of many discretized paths on [0, 1]
  function maxima(count, steps, seed) {
    const r = rng(seed), sd = Math.sqrt(1 / steps), out = new Float64Array(count);
    for (let k = 0; k < count; k++) { let b = 0, m = 0; for (let i = 0; i < steps; i++) { b += sd * gauss(r); if (b > m) m = b; } out[k] = m; }
    return out.sort();
  }
  // reflect a path at its first passage of level a: returns [first index at or above a, reflected path]
  function reflect(B, a) { const i = B.findIndex((x) => x >= a); if (i < 0) return [-1, null]; const R = Float64Array.from(B); for (let j = i; j < B.length; j++) R[j] = 2 * a - B[j]; return [i, R]; }
  // stationary Ornstein-Uhlenbeck path with the exact AR(1) transition over steps of dt
  function ouStationary(th, sig, dt, n, seed) {
    const r = rng(seed), a = Math.exp(-th * dt), s = Math.sqrt(sig * sig / (2 * th) * (1 - a * a)), X = new Float64Array(n + 1);
    X[0] = Math.sqrt(sig * sig / (2 * th)) * gauss(r);
    for (let i = 1; i <= n; i++) X[i] = a * X[i - 1] + s * gauss(r);
    return X;
  }
  const ouCorr = (th, tau) => Math.exp(-th * Math.abs(tau));
  function lagStats(X, k) {
    const n = X.length - k; let mx = 0, my = 0; for (let i = 0; i < n; i++) { mx += X[i]; my += X[i + k]; } mx /= n; my /= n;
    let sxy = 0, sxx = 0, syy = 0; for (let i = 0; i < n; i++) { const dx = X[i] - mx, dy = X[i + k] - my; sxy += dx * dy; sxx += dx * dx; syy += dy * dy; }
    return { corr: sxy / Math.sqrt(sxx * syy), slope: sxy / sxx, varX: sxx / n, mx, my };
  }
  // Levy's midpoint construction of a Brownian bridge from (0, 0) to (1, b): levels[k] holds 2^k + 1 values
  function levy(level, b, seed) {
    const r = rng(seed), levels = [[0, b]];
    for (let k = 1; k <= level; k++) {
      const prev = levels[k - 1], m = prev.length - 1, h = 1 / m, next = [];
      for (let i = 0; i < m; i++) { next.push(prev[i]); next.push((prev[i] + prev[i + 1]) / 2 + Math.sqrt(h / 4) * gauss(r)); }
      next.push(prev[m]); levels.push(next);
    }
    return levels;
  }
  const bridgeVar = (t) => t * (1 - t);
  // empirical variance of the bridge to 0 at each dyadic time, from many constructions
  function bridgeVarEmp(count, level, seed) {
    const n = 1 << level, s2 = new Float64Array(n + 1);
    for (let k = 0; k < count; k++) { const L0 = levy(level, 0, seed + 7919 * k)[level]; for (let i = 0; i <= n; i++) s2[i] += L0[i] * L0[i]; }
    return Array.from(s2, (x) => x / count);
  }
  Object.assign(window.LabModels['stochastic-processes'], { erf, Phi, maxSurvival, maxDensity, hitDensity, maxima, reflect, ouStationary, ouCorr, lagStats, levy, bridgeVar, bridgeVarEmp });

  /* ---------- 4. the reflection principle ---------- */
  const MAXIMA = { v: null };
  D['sp-reflection'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const a = v.a, seed = Math.round(v.seed), K = 10, n = 1 << K;
      const B = brownian(K, seed), [hit, R] = reflect(B, a);
      MAXIMA.v ||= maxima(4000, 1024, 2026);
      const M = MAXIMA.v, above = M.length - M.findIndex((m) => m >= a), emp = (M.findIndex((m) => m >= a) < 0 ? 0 : above) / M.length;
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`A Brownian path (blue) and, after it first reaches the level \(a\), its mirror image \(2a-B_t\) (violet). Drag the level; Play replays the path.`, tx`ブラウン経路（青）と、それが初めて水準 \(a\) に達した後の鏡像 \(2a-B_t\)（紫）。水準をドラッグでき、再生で経路を描き直します。`));
      const ext = Math.max(2.6, a + 0.6, ...Array.from(B, Math.abs)) * 1.05;
      const f = L.fig(c1, { x: [0, 1], y: [-ext, ext], aspect: 0.8, maxH: 380, xlabel: tx`\(t\)`, ylabel: tx`\(B_t\)` });
      f.hline(a, { c: 'hl', w: 2, dash: '7 4' });
      f.text(0.07, a, tx`\(a=${nm(a, 2)}\)`, { anchor: 'start', dy: -9, small: true, layer: 'main' });
      const pts = (A, i0, i1) => L.seq(Math.floor((i1 - i0) / 2) + 1, (j) => { const i = Math.min(i1, i0 + 2 * j); return [i / n, A[i]]; });
      const draw = (upto) => {
        f.clear('over');
        const end = Math.min(n, Math.round(upto * n));
        if (hit < 0 || end <= hit) { f.line(pts(B, 0, end), { c: 'c1', w: 1.8, layer: 'over' }); f.dot(end / n, B[end], { c: 'c1', r: 4, layer: 'over' }); return; }
        f.line(pts(B, 0, end), { c: 'c1', w: 1.8, layer: 'over' });
        f.line(pts(R, hit, end), { c: 'c4', w: 1.8, layer: 'over' });
        f.dot(hit / n, a, { c: 'hl', r: 6, layer: 'over' });
        f.text(hit / n, a, tx`\(\tau_a\)`, { dy: -10, small: true, layer: 'over' });
        f.dot(end / n, B[end], { c: 'c1', r: 4.5, layer: 'over' }); f.dot(end / n, R[end], { c: 'c4', r: 4.5, layer: 'over' });
      };
      ctx.state.anim = L.animator(ctx.host, (dt, t) => { const u = Math.min(1, t / 3); draw(u); return u < 1; }, { autoplay: false, once: true, initialT: 99, playLabel: T('Replay the path', '経路を再生') });
      f.handle(0.03, a, { c: 'hl', axis: 'y', bounds: [0.03, 0.03, 0.2, 2], label: T('Level a', '水準 a'), onDrag: (x, y) => ctx.set('a', y) });
      // right: the running maximum over 4000 paths against 2 phi
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The running maximum \(M_1=\max_{t\le1}B_t\) of 4000 paths, against the density \(2\varphi(m)\). The shaded tail is \(P(M_1\ge a)\).`, tx`4000 本の経路の最大値 \(M_1=\max_{t\le1}B_t\) と密度 \(2\varphi(m)\)。網掛けの裾が \(P(M_1\ge a)\) です。`));
      const g = L.fig(c2, { x: [0, 3.5], y: [0, 0.95], aspect: 0.8, maxH: 380, xlabel: tx`\(m\)`, ylabel: T('density', '密度') });
      const bw = 0.1, bins = new Array(35).fill(0); M.forEach((m) => { const k = Math.floor(m / bw); if (k < 35) bins[k]++; });
      bins.forEach((c, k) => g.rect(k * bw, 0, bw, c / (M.length * bw), { c: k * bw + bw / 2 >= a ? 'c2' : 'c1', fo: 0.35, w: 0.8 }));
      g.area(L.sample(a, 3.5, 80, (m) => [m, maxDensity(m, 1)]), { c: 'c2', fo: 0.18 });
      g.line(L.sample(0, 3.5, 200, (m) => [m, maxDensity(m, 1)]), { c: 'ink', w: 2.4 });
      g.vline(a, { c: 'hl', w: 1.6, dash: '5 4' });
      L.legend(ctx.host, [{ c: 'c1', label: T('Brownian path', 'ブラウン経路') }, { c: 'c4', label: T(tx`reflected after \(\tau_a\): \(2a-B_t\)`, tx`\(\tau_a\) の後で反転した経路 \(2a-B_t\)`) }, { kind: 'fill', c: 'c2', label: T(tx`paths with \(M_1\ge a\)`, tx`\(M_1\ge a\) となる経路`) }, { c: 'ink', label: tx`\(2\varphi(m)\)` }]);
      const ex = maxSurvival(a, 1);
      ctx.readout([
        { k: T(tx`\(P(M_1\ge a)\), 4000 paths`, tx`\(P(M_1\ge a)\)（4000 本）`), v: fmt(emp, 4) },
        { k: T(tx`\(2P(B_1\ge a)=2\big(1-\Phi(a)\big)\)`, tx`\(2P(B_1\ge a)=2\big(1-\Phi(a)\big)\)`), v: fmt(ex, 4), tone: 'key' },
        { k: tx`\(P(B_1\ge a)\)`, v: fmt(ex / 2, 4) },
        { k: T(tx`this path: first passage \(\tau_a\)`, tx`この経路の初到達時刻 \(\tau_a\)`), v: hit < 0 ? T(tx`never before \(t=1\)`, tx`\(t=1\) までに到達しない`) : fmt(hit / n, 3), tone: hit < 0 ? undefined : 'good' },
      ], T(tx`Reflecting after \(\tau_a\) is a bijection between paths that reach \(a\) and end below it and paths that end above it, so \(P(M_1\ge a,\ B_1<a)=P(B_1>a)\). The simulated maxima use 1024 steps, which misses peaks between grid points and biases them slightly low.`, tx`\(\tau_a\) の後で反転する操作は、\(a\) に達して下で終わる経路と上で終わる経路の間の全単射なので、\(P(M_1\ge a,\ B_1<a)=P(B_1>a)\) です。シミュレーションの最大値は 1024 刻みなので、格子点の間の山を取りこぼし、わずかに小さめに偏ります。`));
    },
  };

  /* ---------- 5. Ornstein-Uhlenbeck: mean reversion, correlation and AR(1) ---------- */
  D['sp-ou'] = {
    render(ctx, v) {
      const th = v.theta, sig = v.sigma, tau = v.lag, seed = Math.round(v.seed), dt = 0.02, Tn = 200, N = Math.round(Tn / dt);
      const X = ouStationary(th, sig, dt, N, seed), k = Math.round(tau / dt), st = lagStats(X, k), sd = Math.sqrt(sig * sig / (2 * th));
      const rho = ouCorr(th, tau), t0 = 6;
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`A stationary path of \(dX=-\theta X\,dt+\sigma\,dW\), the first 12 of 200 time units, with the band \(\pm\sigma/\sqrt{2\theta}\). Drag the gold point to set the lag \(\tau\).`, tx`\(dX=-\theta X\,dt+\sigma\,dW\) の定常な経路（200 時間単位のうち最初の 12）と帯 \(\pm\sigma/\sqrt{2\theta}\)。金色の点をドラッグするとずれ \(\tau\) が変わります。`));
      const ym = Math.max(3.4 * sd, ...Array.from(X.subarray(0, Math.round(12 / dt) + 1), Math.abs)) * 1.08;
      const f = L.fig(c1, { x: [0, 12], y: [-ym, ym], aspect: 0.72, maxH: 380, xlabel: tx`\(t\)`, ylabel: tx`\(X_t\)` });
      f.rect(0, -sd, 12, 2 * sd, { c: 'c3', fo: 0.12, nostroke: true });
      f.hline(0, { c: 'muted', w: 1 });
      f.line(L.seq(Math.round(12 / dt) + 1, (i) => [i * dt, X[i]]), { c: 'c1', w: 1.4 });
      const i0 = Math.round(t0 / dt), x0 = X[i0], x1 = X[i0 + k];
      f.seg([t0, x0], [t0 + tau, x1], { c: 'hl', w: 2, dash: '4 3' });
      f.dot(t0, x0, { c: 'hl', r: 5 });
      f.text(t0 + tau / 2, Math.max(x0, x1), tx`\(\tau=${nm(tau, 2)}\)`, { dy: -10, small: true, layer: 'main' });
      f.handle(t0 + tau, x1, { c: 'hl', axis: 'x', bounds: [t0, t0 + 3, -ym, ym], label: T('Lag tau', 'ずれ τ'), onDrag: (x) => ctx.set('lag', Math.round((x - t0) / 0.05) * 0.05) });
      // right: lag scatter with the regression line and the exact slope e^{-theta tau}
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Every pair \((X_t,X_{t+\tau})\) along the 200 time units. The exact regression line has slope \(e^{-\theta\tau}\).`, tx`200 時間単位にわたるすべての組 \((X_t,X_{t+\tau})\)。厳密な回帰直線の傾きは \(e^{-\theta\tau}\) です。`));
      const R = 3.6 * sd, g = L.fig(c2, { x: [-R, R], y: [-R, R], equal: true, maxH: 380, xlabel: tx`\(X_t\)`, ylabel: tx`\(X_{t+\tau}\)` });
      for (let i = 0; i + k <= N; i += 10) g.dot(X[i], X[i + k], { c: 'c1', r: 1.6, layer: 'main' });
      g.line([[-R, -R * rho], [R, R * rho]], { c: 'ink', w: 2.4 });
      g.line([[-R, st.my + st.slope * (-R - st.mx)], [R, st.my + st.slope * (R - st.mx)]], { c: 'c2', w: 2, dash: '7 4' });
      L.legend(ctx.host, [{ c: 'c1', label: T('path and its lagged pairs', '経路とずらした組') }, { kind: 'fill', c: 'c3', label: T(tx`\(\pm\) one stationary standard deviation`, tx`定常標準偏差 \(\pm1\) 個分`) }, { c: 'ink', label: T(tx`exact: slope \(e^{-\theta\tau}\)`, tx`厳密：傾き \(e^{-\theta\tau}\)`) }, { c: 'c2', dash: true, label: T('least-squares fit to the pairs', '組への最小2乗あてはめ') }]);
      ctx.readout([
        { k: T(tx`correlation \(e^{-\theta\tau}\)`, tx`相関 \(e^{-\theta\tau}\)`), v: fmt(rho, 3), tone: 'key' },
        { k: T('sample correlation', '標本相関'), v: fmt(st.corr, 3) },
        { k: T(tx`variance \(\sigma^2/2\theta\): exact / sample`, tx`分散 \(\sigma^2/2\theta\)：厳密 / 標本`), v: `${fmt(sd * sd, 3)} / ${fmt(st.varX, 3)}` },
        { k: T(tx`half-life \(\ln2/\theta\)`, tx`半減期 \(\ln2/\theta\)`), v: fmt(Math.LN2 / th, 3) },
        { k: T(tx`AR(1) coefficient \(e^{-\theta\Delta t}\), \(\Delta t=0.02\)`, tx`AR(1) 係数 \(e^{-\theta\Delta t}\)（\(\Delta t=0.02\)）`), v: fmt(Math.exp(-th * dt), 4) },
      ], T(tx`The path forgets its past over a time of order \(1/\theta\), so 200 time units hold only about \(200\theta\) roughly independent stretches: with slow reversion the sample numbers wander further from the exact ones.`, tx`経路は \(1/\theta\) 程度の時間で過去を忘れるので、200 時間単位にはおよそ \(200\theta\) 個のほぼ独立な区間しかありません。引き戻しが遅いと、標本の値は厳密な値から大きくずれます。`));
    },
  };

  /* ---------- 6. Levy's construction and the Brownian bridge ---------- */
  const BVAR = { v: null };
  D['sp-bridge'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const lev = Math.round(v.level), b = v.b, seed = Math.round(v.seed), levels = levy(Math.max(lev, 1), b, seed);
      BVAR.v ||= bridgeVarEmp(2000, 7, 31);
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Each level halves every interval and moves the new midpoint by a normal kick of variance \(\Delta t/4\). The band is the bridge's mean \(bt\) \(\pm2\sqrt{t(1-t)}\). Drag the end point to change \(b\).`, tx`各段階ですべての区間を半分にし、新しい中点を分散 \(\Delta t/4\) の正規分布の分だけ動かします。帯はブリッジの平均 \(bt\) \(\pm2\sqrt{t(1-t)}\) です。終点をドラッグすると \(b\) が変わります。`));
      const f = L.fig(c1, { x: [0, 1], y: [-2.6, 2.6], aspect: 0.8, maxH: 380, xlabel: tx`\(t\)`, ylabel: tx`\(B_t\)` });
      const band = (s) => L.sample(0, 1, 120, (t) => [t, b * t + s * 2 * Math.sqrt(t * (1 - t))]);
      f.poly(band(1).concat(band(-1).reverse()), { c: 'c3', fo: 0.12, w: 0 });
      f.line(L.sample(0, 1, 2, (t) => [t, b * t]), { c: 'muted', w: 1.2, dash: '4 4' });
      const draw = (k) => {
        f.clear('over');
        const cur = levels[k], m = cur.length - 1, P = cur.map((y, i) => [i / m, y]);
        if (k > 0) { const pr = levels[k - 1], mp = pr.length - 1; f.line(pr.map((y, i) => [i / mp, y]), { c: 'muted', w: 1.2, layer: 'over' }); }
        f.line(P, { c: 'c1', w: k > 6 ? 1.4 : 2.2, layer: 'over' });
        if (k > 0 && k <= 6) for (let i = 1; i < m; i += 2) { const mid = (cur[i - 1] + cur[i + 1]) / 2; f.seg([i / m, mid], [i / m, cur[i]], { c: 'c2', w: 1.6, layer: 'over' }); f.dot(i / m, cur[i], { c: 'c2', r: 3.5, layer: 'over' }); }
      };
      if (lev === 0) draw(0);
      ctx.state.anim = L.animator(ctx.host, (dt, t) => { const k = Math.min(lev, Math.floor(t / 0.6)); draw(k); return k < lev; }, { autoplay: false, once: true, initialT: 99, playLabel: T('Build level by level', '段階ごとに組み立てる') });
      f.dot(0, 0, { c: 'ink', r: 4 });
      f.handle(1, b, { c: 'hl', axis: 'y', bounds: [1, 1, -2, 2], label: T('End value b', '終点の値 b'), onDrag: (x, y) => ctx.set('b', Math.round(y * 20) / 20) });
      // right: the variance profile of 600 bridges against t(1 - t)
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The variance of 2000 bridges at each time, against \(t(1-t)\). It does not depend on \(b\): only the mean \(bt\) does.`, tx`2000 本のブリッジの各時刻での分散と \(t(1-t)\)。分散は \(b\) によらず、\(b\) で変わるのは平均 \(bt\) だけです。`));
      const g = L.fig(c2, { x: [0, 1], y: [0, 0.34], aspect: 0.8, maxH: 380, xlabel: tx`\(t\)`, ylabel: T('variance', '分散') });
      const E = BVAR.v, me = E.length - 1;
      E.forEach((s, i) => { if (i % 2 === 0) g.dot(i / me, s, { c: 'c1', r: 3 }); });
      g.line(L.sample(0, 1, 160, (t) => [t, bridgeVar(t)]), { c: 'ink', w: 2.4 });
      g.line(L.sample(0, 1, 160, (t) => [t, t]), { c: 'muted', w: 1.2, dash: '4 4' });
      g.text(0.3, 0.3, tx`\(\operatorname{Var}B_t=t\)`, { small: true, c: 'muted', anchor: 'end', dx: -6 });
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`bridge at level ${lev}`, tx`段階 ${lev} のブリッジ`) }, { c: 'c2', label: T('midpoint kicks of the last level', '最後の段階の中点の移動') }, { kind: 'fill', c: 'c3', label: tx`\(bt\pm2\sqrt{t(1-t)}\)` }, { c: 'ink', label: tx`\(t(1-t)\)` }]);
      const pts = levels[lev].length;
      ctx.readout([
        { k: T('points', '点の数'), v: tx`\(${pts}=2^{${lev}}+1\)` },
        { k: T(tx`kick variance \(\Delta t/4\) at this level`, tx`この段階の移動の分散 \(\Delta t/4\)`), v: lev ? fmt(2 ** -(lev + 1), 5) : '–' },
        { k: T(tx`variance at \(t=\tfrac12\): exact / 2000 bridges`, tx`\(t=\tfrac12\) での分散：厳密 / 2000 本`), v: `0.25 / ${fmt(E[me / 2], 3)}`, tone: 'key' },
        { k: tx`\(B_{1/2}\)`, v: fmt(levels[Math.max(lev, 1)][(levels[Math.max(lev, 1)].length - 1) / 2], 3) },
      ], T(tx`Adding a free endpoint \(b\sim\mathcal N(0,1)\) turns the bridge into Brownian motion: \(B_t=W^{\text{br}}_t+tb\) has variance \(t(1-t)+t^2=t\). The construction converges uniformly, which is Lévy's proof that continuous Brownian paths exist.`, tx`終点 \(b\sim\mathcal N(0,1)\) を自由にすると、ブリッジはブラウン運動になります。\(B_t=W^{\text{br}}_t+tb\) の分散は \(t(1-t)+t^2=t\) です。この構成は一様収束し、連続なブラウン経路が存在することのレヴィによる証明になっています。`));
    },
  };
})();
