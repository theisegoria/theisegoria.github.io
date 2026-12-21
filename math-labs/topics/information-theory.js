'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = window.LabDefs = window.LabDefs || {};
  const tx = String.raw;
  const nm = (x, d = 3) => fmt(x, d).replace(/−/g, '-');
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const lg = Math.log2;
  const xlog = (x) => (x > 0 ? -x * lg(x) : 0);
  const H2 = (p) => xlog(p) + xlog(1 - p);
  const bits = (x, d) => `${fmt(x, d)} ${Math.abs(x - 1) < 5e-5 ? T('bit', 'ビット') : T('bits', 'ビット')}`;

  /* ---------- models (pure, no DOM) ---------- */
  const Hs = (ps) => ps.reduce((s, p) => s + xlog(p), 0);
  const cross = (qs, ps) => qs.reduce((s, q, i) => s + (q > 0 ? -q * lg(ps[i]) : 0), 0);
  const dkl = (qs, ps) => qs.reduce((s, q, i) => s + (q > 0 ? q * lg(q / ps[i]) : 0), 0);
  const zipf = (s, m = 8) => { const w = L.seq(m, (i) => (i + 1) ** -s), Z = w.reduce((a, b) => a + b, 0); return w.map((x) => x / Z); };
  // Huffman code: a binary heap merges the two least probable nodes; returns code lengths and the tree
  function huffman(ps) {
    const N = ps.length, h = ps.map((p, i) => ({ p, leaf: i, ord: i }));
    const less = (a, b) => a.p < b.p || (a.p === b.p && a.ord < b.ord);
    const down = (i) => { for (;;) { let m = i; const l = 2 * i + 1, r = l + 1; if (l < h.length && less(h[l], h[m])) m = l; if (r < h.length && less(h[r], h[m])) m = r; if (m === i) return; [h[i], h[m]] = [h[m], h[i]]; i = m; } };
    const up = (i) => { while (i > 0) { const j = (i - 1) >> 1; if (!less(h[i], h[j])) return; [h[i], h[j]] = [h[j], h[i]]; i = j; } };
    for (let i = (h.length >> 1) - 1; i >= 0; i--) down(i);
    const pop = () => { const t = h[0], last = h.pop(); if (h.length) { h[0] = last; down(0); } return t; };
    let ord = N;
    while (h.length > 1) { const a = pop(), b = pop(); h.push({ p: a.p + b.p, kids: [a, b], ord: ord++ }); up(h.length - 1); }
    const root = h[0], len = new Array(N).fill(0), code = new Array(N).fill('');
    const walk = (n, d, c) => { if (n.kids) { walk(n.kids[0], d + 1, c + '0'); walk(n.kids[1], d + 1, c + '1'); } else { len[n.leaf] = Math.max(1, d); code[n.leaf] = c || '0'; } };
    walk(root, 0, '');
    return { len, code, root };
  }
  const avgLen = (ps, len) => ps.reduce((s, p, i) => s + p * len[i], 0);
  const kraft = (len) => len.reduce((s, l) => s + 2 ** -l, 0);
  const blocks = (ps, n) => { let out = [1]; for (let k = 0; k < n; k++) { const nx = []; out.forEach((a) => ps.forEach((p) => nx.push(a * p))); out = nx; } return out; };
  const perSymbol = (ps, n) => { const b = blocks(ps, n); return avgLen(b, huffman(b).len) / n; };
  // binary channel: a = P(Y=1 | X=0), b = P(Y=0 | X=1), q = P(X=1)
  const chan = (a, b, q) => { const py = (1 - q) * a + q * (1 - b), HYX = (1 - q) * H2(a) + q * H2(b), HY = H2(py), HX = H2(q); return { py, HX, HY, HYX, I: HY - HYX, HXY: HX + HYX }; };
  function capacity(a, b) {
    let lo = 0, hi = 1; const g = (Math.sqrt(5) - 1) / 2, f = (q) => chan(a, b, q).I;
    for (let k = 0; k < 90; k++) { const m1 = hi - g * (hi - lo), m2 = lo + g * (hi - lo); if (f(m1) < f(m2)) lo = m1; else hi = m2; }
    const q = (lo + hi) / 2; return { q, C: f(q) };
  }
  // Blahut-Arimoto from the uniform input: returns the input P(X=1), the lower and upper bounds, per iteration
  function blahut(a, b, iters = 30) {
    const W = [[1 - a, a], [b, 1 - b]]; let r = [0.5, 0.5]; const out = [];
    for (let k = 0; k <= iters; k++) {
      const qy = [0, 1].map((y) => r[0] * W[0][y] + r[1] * W[1][y]);
      const c = [0, 1].map((x) => 2 ** [0, 1].reduce((s, y) => s + (W[x][y] > 0 ? W[x][y] * lg(W[x][y] / qy[y]) : 0), 0));
      const sc = r[0] * c[0] + r[1] * c[1];
      out.push({ q: r[1], lower: lg(sc), upper: lg(Math.max(c[0], c[1])) });
      r = [r[0] * c[0] / sc, r[1] * c[1] / sc];
    }
    return out;
  }
  const zCap = (b) => (b >= 1 ? 0 : lg(1 + (1 - b) * b ** (b / (1 - b))));
  // the probability simplex drawn as a triangle with side 2
  const VX = [[-1, -1 / Math.sqrt(3)], [1, -1 / Math.sqrt(3)], [0, 2 / Math.sqrt(3)]];
  const toXY = (p) => [0, 1].map((k) => p[0] * VX[0][k] + p[1] * VX[1][k] + p[2] * VX[2][k]);
  function toBary(x, y) {
    const [A, B, C] = VX, det = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]);
    const l1 = ((B[1] - C[1]) * (x - C[0]) + (C[0] - B[0]) * (y - C[1])) / det, l2 = ((C[1] - A[1]) * (x - C[0]) + (A[0] - C[0]) * (y - C[1])) / det;
    return [l1, l2, 1 - l1 - l2];
  }
  const PMIN = 0.08;
  // keep a point inside the simplex with every coordinate at least PMIN
  function clampBary(p) {
    let q = p.map((x) => Math.max(PMIN, x)); const s = q.reduce((a, b) => a + b, 0);
    q = q.map((x) => PMIN + (x - PMIN) * (1 - 3 * PMIN) / (s - 3 * PMIN || 1));
    return q;
  }
  const fromParams = (a, b) => { const s = a + b; if (s > 1 - PMIN) { const k = (1 - PMIN) / s; a *= k; b *= k; } return [a, b, 1 - a - b]; };
  window.LabModels = window.LabModels || {};
  window.LabModels['information-theory'] = { H2, Hs, cross, dkl, zipf, huffman, avgLen, kraft, blocks, perSymbol, chan, capacity, blahut, zCap, toXY, toBary, clampBary, fromParams, PMIN };

  /* ---------- 1. entropy ---------- */
  D.entropy = {
    render(ctx, v) {
      const p = v.p, q = 1 - p, s1 = -lg(p), s0 = -lg(q), H = H2(p);
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Width is the probability, height is the surprise \(-\log_2 p\), and each area is that outcome's share of \(H\).`, tx`幅が確率、高さが驚き \(-\log_2 p\) で、各面積がその結果の \(H\) への寄与です。`));
      const ym = Math.min(7.4, Math.max(2.4, Math.max(s1, s0) * 1.28));
      const f = L.fig(c1, { x: [0, 1], y: [0, ym], aspect: 0.8, maxH: 360, xlabel: T('probability', '確率'), ylabel: T('bits', 'ビット') });
      f.rect(0, 0, p, s1, { c: 'c1', fo: 0.35, w: 1.6 });
      f.rect(p, 0, q, s0, { c: 'c2', fo: 0.35, w: 1.6 });
      f.hline(H, { c: 'hl', dash: '6 4', w: 2.2 });
      f.text(p < 0.5 ? 1 : 0, H, tx`\(H=${nm(H, 3)}\)`, { anchor: p < 0.5 ? 'end' : 'start', dx: p < 0.5 ? -4 : 4, dy: -7, small: true });
      const lab = (x0, w, s, name, c) => {
        if (w < 0.08) { const right = x0 < 0.5; f.text(right ? x0 + w : x0, s * 0.85, name, { anchor: right ? 'start' : 'end', dx: right ? 6 : -6, c, small: true }); return; }
        const tall = s > 0.16 * ym;
        f.text(x0 + w / 2, s, tall ? name : `${name}, ${T('area', '面積')} ${fmt(w * s, 3)}`, { dy: -8, c, small: true });
        if (tall) f.text(x0 + w / 2, s / 2, `${T('area', '面積')} ${fmt(w * s, 3)}`, { dy: 4, small: true });
      };
      lab(0, p, s1, `“1”: ${fmt(s1, 2)} ${T('bits', 'ビット')}`, 'c1');
      lab(p, q, s0, `“0”: ${fmt(s0, 2)} ${T('bits', 'ビット')}`, 'c2');
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Binary entropy \(H(p)\); drag the point.`, tx`二値エントロピー \(H(p)\)。点をドラッグできます。`));
      const g = L.fig(c2, { x: [0, 1], y: [0, 1.2], aspect: 0.8, maxH: 360, xlabel: T(tx`probability of one \(p\)`, tx`1の確率 \(p\)`), ylabel: tx`\(H(p)\)` });
      g.area(L.sample(0, 1, 300, H2), { c: 'c4', fo: 0.08 });
      g.line(L.sample(0, 1, 300, H2), { c: 'c4', w: 2.6 });
      g.seg([p, 0], [p, H], { c: 'hl', w: 1.6, dash: '3 3' });
      g.handle(p, H, { c: 'hl', axis: 'x', bounds: [0.01, 0.99, 0, 1.2], label: T('Probability of one', '1の確率'), onDrag: (x) => ctx.set('p', x) });
      g.text(p, H, fmt(H, 3), { dy: -16, anchor: p > 0.8 ? 'end' : p < 0.2 ? 'start' : 'middle' });
      g.text(0.5, 1, T('fair coin: 1 bit', '公平なコイン：1ビット'), { dx: p <= 0.5 ? 10 : -10, anchor: p <= 0.5 ? 'start' : 'end', dy: -5, small: true, c: 'muted' });
      L.legend(ctx.host, [{ kind: 'fill', c: 'c1', label: T('outcome 1', '結果 1') }, { kind: 'fill', c: 'c2', label: T('outcome 0', '結果 0') }, { c: 'hl', dash: true, label: T('average surprise = entropy', '平均の驚き = エントロピー') }, { c: 'c4', label: tx`\(H(p)\)` }]);
      ctx.readout([{ k: tx`\(H(X)\)`, v: bits(H, 4), tone: 'key' }, { k: T('surprise of 1', '1の驚き'), v: fmt(s1, 3) }, { k: T('surprise of 0', '0の驚き'), v: fmt(s0, 3) }],
        T('A rare outcome is very surprising but seldom happens, so its area stays small.', 'まれな結果は驚きが大きいものの、めったに起こらないため面積は小さいままです。'));
    },
  };

  /* ---------- 2. the binary symmetric channel ---------- */
  // channel diagram on a 100 x 78 stage: straight arrows carry 1 - a and 1 - b, crossed arrows a and b
  function channelDiagram(f, a, b, sym) {
    const X0 = [22, 64], X1 = [22, 38], Y0 = [78, 64], Y1 = [78, 38];
    const wid = (x) => 0.8 + 6 * x;
    f.arrow([X0[0] + 5, X0[1]], [Y0[0] - 6, Y0[1]], { c: 'c1', w: wid(1 - a) });
    f.arrow([X1[0] + 5, X1[1]], [Y1[0] - 6, Y1[1]], { c: 'c1', w: wid(1 - b) });
    if (a > 0) f.arrow([X0[0] + 5, X0[1] - 1.5], [Y1[0] - 6, Y1[1] + 1.5], { c: 'c2', w: wid(a) });
    if (b > 0) f.arrow([X1[0] + 5, X1[1] + 1.5], [Y0[0] - 6, Y0[1] - 1.5], { c: 'c2', w: wid(b) });
    [[X0, '0'], [X1, '1'], [Y0, '0'], [Y1, '1']].forEach(([P, s]) => { f.circle(P[0], P[1], 4.2, { c: 'ink', fill: 'plate', fo: 1, w: 1.6 }); f.text(P[0], P[1], s, { dy: 5 }); });
    f.text(22, 73, tx`\(X\)`, { dy: 4 }); f.text(78, 73, tx`\(Y\)`, { dy: 4 });
    if (sym) {
      f.text(50, 69, tx`\(1-f=${nm(1 - a, 2)}\)`, { c: 'c1', small: true });
      if (a > 0) f.text(50, 45, tx`\(f=${nm(a, 2)}\)`, { c: 'c2', small: true, dy: 4 });
    } else {
      f.text(50, 69, tx`\(1-a=${nm(1 - a, 2)}\)`, { c: 'c1', small: true });
      f.text(50, 33, tx`\(1-b=${nm(1 - b, 2)}\)`, { c: 'c1', small: true });
      if (a > 0) f.text(41, 56.5, tx`\(a\)`, { c: 'c2', small: true });
      if (b > 0) f.text(41, 46, tx`\(b\)`, { c: 'c2', small: true });
    }
  }
  D.channel = {
    render(ctx, v) {
      const e = v.noise, pi = v.input ?? 0.5, py = pi * (1 - e) + (1 - pi) * e;
      const HY = H2(py), HYX = H2(e), I = HY - HYX, C = 1 - HYX;
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T('The binary symmetric channel and 32 bits sent through it', '二値対称通信路と、そこを通した32ビット'));
      const f = L.stage(c1, { w: 100, h: 78, maxH: 380 });
      channelDiagram(f, e, e, true);
      const r = rng(424242), N = 32;
      const sent = L.seq(N, () => (r() < pi ? 1 : 0));
      const r2 = rng(99991), flips = L.seq(N, () => r2() < e);
      const cw = 100 / (N + 2);
      f.text(1, 24, T('sent', '送信'), { anchor: 'start', small: true, dy: -8 });
      f.text(1, 11, T('received', '受信'), { anchor: 'start', small: true, dy: -8 });
      sent.forEach((b, i) => {
        const x = cw * (i + 1), got = flips[i] ? 1 - b : b;
        f.rect(x, 17, cw * 0.84, 5, { c: b ? 'ink' : 'muted', fo: b ? 0.75 : 0.08, w: 0.8 });
        f.rect(x, 4, cw * 0.84, 5, { c: flips[i] ? 'c2' : got ? 'ink' : 'muted', fo: got ? 0.75 : 0.08, w: flips[i] ? 2 : 0.8 });
      });
      L.h('p', 'lab-cap', c2, T('Information as a function of the input probability', '入力確率の関数としての情報量'));
      const g = L.fig(c2, { x: [0, 1], y: [0, 1.16], aspect: 0.8, maxH: 380, xlabel: T(tx`input probability \(P(X=1)\)`, tx`入力確率 \(P(X=1)\)`), ylabel: T('bits', 'ビット') });
      const hy = (t) => H2(t * (1 - e) + (1 - t) * e);
      g.poly(L.sample(0, 1, 200, (t) => [t, hy(t)]).concat([[1, HYX], [0, HYX]]), { c: 'hl', fo: 0.22, w: 0 });
      g.line(L.sample(0, 1, 200, hy), { c: 'c1', w: 2.6 });
      g.hline(HYX, { c: 'c2', dash: false, w: 2.2 });
      g.seg([pi, HYX], [pi, HY], { c: 'ink', w: 2.6 });
      g.handle(pi, HY, { c: 'hl', axis: 'x', bounds: [0.01, 0.99, 0, 1], label: T('Input probability', '入力確率'), onDrag: (x) => ctx.set('input', x) });
      g.text(pi, (HY + HYX) / 2, tx`\(I=${nm(I, 3)}\)`, { dx: pi > 0.6 ? -8 : 8, anchor: pi > 0.6 ? 'end' : 'start', dy: 4, small: true });
      if (C > 0.02) { g.dot(0.5, 1, { c: 'ink', r: 3.5 }); g.text(0.5, 1, tx`\(C=${nm(C, 3)}\)`, { dy: -14, small: true }); }
      L.legend(ctx.host, [{ c: 'c1', label: tx`\(H(Y)\)` }, { c: 'c2', label: tx`\(H(Y\mid X)=H(f)\)` }, { kind: 'fill', c: 'hl', label: tx`\(I(X;Y)=H(Y)-H(Y\mid X)\)` }, { kind: 'fill', c: 'c2', label: T('bit flipped by the channel', '通信路で反転したビット') }]);
      ctx.readout([{ k: tx`\(H(Y)\)`, v: fmt(HY, 3) }, { k: tx`\(H(Y\mid X)=H(f)\)`, v: fmt(HYX, 3) }, { k: T(tx`\(I(X;Y)\) at \(P(X=1)=${nm(pi, 2)}\)`, tx`\(P(X=1)=${nm(pi, 2)}\) での \(I(X;Y)\)`), v: fmt(I, 3), tone: 'key' }, { k: T(tx`capacity \(1-H(f)\), at \(P(X=1)=0.5\)`, tx`容量 \(1-H(f)\)（\(P(X=1)=0.5\) で）`), v: fmt(C, 3), tone: Math.abs(pi - 0.5) < 1e-9 ? 'good' : undefined }, { k: T('flips in the sample', '標本での反転'), v: `${flips.filter(Boolean).length} / ${N}` }],
        T(tx`The noise sets the floor \(H(f)\); the input distribution sets how far \(H(Y)\) rises above it. A uniform input reaches capacity.`, tx`雑音が下限 \(H(f)\) を決め、入力分布が \(H(Y)\) をどこまで押し上げるかを決めます。一様な入力で容量に達します。`));
    },
  };

  /* ---------- 3. divergence ---------- */
  D.kl = {
    render(ctx, v) {
      const p = v.p, q = v.q;
      const dk = (a, b) => a * lg(a / b) + (1 - a) * lg((1 - a) / (1 - b));
      const Dpq = dk(p, q), Dqp = dk(q, p), HP = H2(p);
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Observed \(P\) and model \(Q\); each term \(P(x)\log_2\frac{P(x)}{Q(x)}\) is written below.`, tx`観測 \(P\) とモデル \(Q\)。各項 \(P(x)\log_2\frac{P(x)}{Q(x)}\) を下に示します。`));
      const f = L.fig(c1, { x: [0, 2], y: [-0.4, 1.08], aspect: 0.8, maxH: 360, ticksX: [[0.5, 'x = 1'], [1.5, 'x = 0']], ticksY: [[0, '0'], [0.5, '0.5'], [1, '1']], grid: false });
      [[0.5, p, q], [1.5, 1 - p, 1 - q]].forEach(([cx, a, b]) => {
        f.rect(cx - 0.34, 0, 0.3, a, { c: 'c1', fo: 0.45, w: 1.4 });
        f.rect(cx + 0.04, 0, 0.3, b, { c: 'c4', fo: 0.3, w: 1.4, dash: '4 3' });
        f.text(cx - 0.19, a, fmt(a, 2), { dy: -9, small: true, c: 'c1' });
        f.text(cx + 0.19, b, fmt(b, 2), { dy: -9, small: true, c: 'c4' });
        const term = a * lg(a / b);
        f.text(cx, -0.14, `${term >= 0 ? '+' : '−'}${fmt(Math.abs(term), 3)}`, { dy: 5, c: term >= 0 ? 'c2' : 'c3' });
      });
      f.hline(0, { c: 'ink', dash: false, w: 1 });
      f.text(1, -0.14, '+', { dy: 5, c: 'muted' });
      f.text(1, -0.3, `${T('sum', '和')} = ${fmt(Dpq, 3)} ${T('bits', 'ビット')}`, { dy: 5, c: 'c1' });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Both divergences as the model \(Q\) moves; drag the point.`, tx`モデル \(Q\) を動かしたときの2つのダイバージェンス。点をドラッグできます。`));
      const qs = L.sample(0.05, 0.95, 240, (x) => x);
      const ymax = Math.max(1, ...[0.05, 0.95].map((x) => Math.max(dk(p, x), dk(x, p)))) * 1.1;
      const g = L.fig(c2, { x: [0, 1], y: [0, ymax], aspect: 0.8, maxH: 360, xlabel: T(tx`model probability \(q\)`, tx`モデル確率 \(q\)`), ylabel: T('bits', 'ビット') });
      g.line(qs.map(([x]) => [x, dk(p, x)]), { c: 'c1', w: 2.6 });
      g.line(qs.map(([x]) => [x, dk(x, p)]), { c: 'c4', w: 2.2, dash: '7 4' });
      g.vline(p, { c: 'muted', w: 1.2 });
      g.text(p, ymax, tx`\(q=p\)`, { dy: 14, dx: 5, anchor: 'start', small: true, c: 'muted' });
      g.seg([q, Dqp], [q, Dpq], { c: 'ink', w: 1.2, dash: '2 3' });
      g.dot(q, Dqp, { c: 'c4', r: 5 });
      g.handle(q, Dpq, { c: 'hl', axis: 'x', bounds: [0.05, 0.95, 0, ymax], label: T('Model probability', 'モデル確率'), onDrag: (x) => ctx.set('q', x) });
      L.legend(ctx.host, [{ kind: 'fill', c: 'c1', label: T(tx`observed \(P\)`, tx`観測 \(P\)`) }, { kind: 'fill', c: 'c4', label: T(tx`model \(Q\)`, tx`モデル \(Q\)`) }, { c: 'c1', label: tx`\(D(P\,\|\,Q)\)` }, { c: 'c4', dash: true, label: tx`\(D(Q\,\|\,P)\)` }]);
      ctx.readout([{ k: tx`\(D(P\,\|\,Q)\)`, v: bits(Dpq, 4), tone: 'key' }, { k: tx`\(D(Q\,\|\,P)\)`, v: fmt(Dqp, 4) }, { k: tx`\(H(P)\)`, v: fmt(HP, 3) }, { k: T(tx`cross-entropy \(H(P,Q)\)`, tx`交差エントロピー \(H(P,Q)\)`), v: fmt(HP + Dpq, 3) }],
        T(tx`One term can be negative, but the sum never is. The two directions differ unless \(p=q\) or \(q=1-p\).`, tx`1つの項は負になり得ますが、和は負になりません。\(p=q\) または \(q=1-p\) でない限り、2つの向きの値は異なります。`));
    },
  };

  /* ---------- 4. Huffman codes and the Kraft inequality ---------- */
  const LET = 'abcdefgh';
  D['it-huffman'] = {
    render(ctx, v) {
      const s = v.skew, nb = Math.round(v.block), ps = zipf(s), Hc = huffman(ps), H = Hs(ps), L1 = avgLen(ps, Hc.len);
      const per = [1, 2, 3, 4].map((n) => (n === 1 ? L1 : perSymbol(ps, n)));
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The Huffman tree for eight letters with \(p_i\propto i^{-s}\). Read a codeword from the root down: left is 0, right is 1.`, tx`\(p_i\propto i^{-s}\) の8文字に対するハフマン木。根から下へたどって符号語を読みます。左が 0、右が 1 です。`));
      // layout: leaves left to right in tree order, depth downward
      const nodes = []; let leafX = 0, depth = 0;
      const place = (n, d) => { depth = Math.max(depth, d); if (n.kids) { const a = place(n.kids[0], d + 1), b = place(n.kids[1], d + 1); const me = { x: (a.x + b.x) / 2, d, p: n.p, kids: [a, b] }; nodes.push(me); return me; } const me = { x: ++leafX, d, p: n.p, leaf: n.leaf }; nodes.push(me); return me; };
      place(Hc.root, 0);
      const f = L.fig(c1, { x: [0.3, 8.7], y: [-depth - 1.25, 0.55], axes: false, grid: false, aspect: 0.82, maxH: 380 });
      nodes.forEach((n) => { if (n.kids) n.kids.forEach((k, i) => { f.seg([n.x, -n.d], [k.x, -k.d], { c: 'muted', w: 1.4 }); f.text((n.x + k.x) / 2, -(n.d + k.d) / 2, String(i), { small: true, c: i ? 'c2' : 'c1', dx: i ? 7 : -7, dy: 2 }); }); });
      nodes.forEach((n) => {
        if (n.kids) f.dot(n.x, -n.d, { c: 'ink', r: 3 });
        else { f.dot(n.x, -n.d, { c: 'hl', r: 6 }); f.text(n.x, -n.d, LET[n.leaf], { dy: 20, c: 'ink' }); f.text(n.x, -n.d, fmt(ps[n.leaf], ps[n.leaf] < 0.01 ? 4 : 2), { dy: 34, small: true, c: 'muted' }); }
      });
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Kraft: each codeword of length \(\ell_i\) claims \(2^{-\ell_i}\) of the unit interval (lower bar); the upper bar is \(p_i\).`, tx`クラフト：長さ \(\ell_i\) の符号語は単位区間の \(2^{-\ell_i}\) を占めます（下の帯）。上の帯は \(p_i\) です。`));
      const kb = L.fig(c1, { x: [0, 1], y: [-0.15, 2.25], axes: false, grid: false, aspect: 0.22, maxH: 120 });
      let x0 = 0, x1 = 0;
      ps.forEach((p, i) => {
        const w = 2 ** -Hc.len[i], c = i % 2 ? 'c3' : 'c1';
        kb.rect(x0, 1.2, p, 0.9, { c, fo: 0.35, w: 1 }); if (p > 0.045) kb.text(x0 + p / 2, 1.65, LET[i], { dy: 4, small: true });
        kb.rect(x1, 0, w, 0.9, { c, fo: 0.6, w: 1 }); if (w > 0.045) kb.text(x1 + w / 2, 0.45, LET[i], { dy: 4, small: true });
        x0 += p; x1 += w;
      });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Bits per letter when blocks of \(n\) letters are coded together. The source-coding theorem traps them between \(H\) and \(H+1/n\).`, tx`\(n\) 文字ずつまとめて符号化したときの1文字あたりのビット数。情報源符号化定理により \(H\) と \(H+1/n\) の間に収まります。`));
      const g = L.fig(c2, { x: [0.5, 4.5], y: [Math.max(0, H - 0.25), H + 1.15], aspect: 0.85, maxH: 400, xlabel: T(tx`block length \(n\)`, tx`ブロック長 \(n\)`), ylabel: T('bits per letter', '1文字あたりのビット'), ticksX: [[1, '1'], [2, '2'], [3, '3'], [4, '4']] });
      g.area(L.sample(0.87, 4.5, 120, (n) => [n, H + 1 / n]), { base: H, c: 'c3', fo: 0.12 });
      g.line(L.sample(0.87, 4.5, 120, (n) => [n, H + 1 / n]), { c: 'c3', w: 1.6, dash: '5 4' });
      g.hline(H, { c: 'hl', w: 2.2 });
      per.forEach((y, i) => g.dot(i + 1, y, { c: 'c1', r: i + 1 === nb ? 7.5 : 5 }));
      g.line(per.map((y, i) => [i + 1, y]), { c: 'c1', w: 1.4 });
      g.text(4.5, H, tx`\(H=${nm(H, 3)}\)`, { anchor: 'end', dy: 16, small: true });
      L.legend(ctx.host, [{ kind: 'dot', c: 'hl', label: T('letter (leaf of the tree)', '文字（木の葉）') }, { kind: 'dot', c: 'c1', label: T(tx`Huffman bits per letter \(L_n/n\)`, tx`ハフマン符号の1文字あたりのビット \(L_n/n\)`) }, { c: 'hl', label: T(tx`entropy \(H\)`, tx`エントロピー \(H\)`) }, { c: 'c3', dash: true, label: tx`\(H+1/n\)` }]);
      const kr = kraft(Hc.len), code = ps.map((p, i) => `${LET[i]} ${Hc.code[i]}`).join(', ');
      ctx.readout([
        { k: T(tx`entropy \(H\)`, tx`エントロピー \(H\)`), v: bits(H, 4) },
        { k: T(tx`average length \(L_1=\sum p_i\ell_i\)`, tx`平均符号長 \(L_1=\sum p_i\ell_i\)`), v: fmt(L1, 4), tone: 'key' },
        { k: tx`\(\sum 2^{-\ell_i}\)`, v: fmt(kr, 6), tone: Math.abs(kr - 1) < 1e-12 ? 'good' : 'warn' },
        { k: T(tx`\(L_n/n\) at \(n=${nb}\)`, tx`\(n=${nb}\) での \(L_n/n\)`), v: fmt(per[nb - 1], 4), tone: 'key' },
        { k: T(tx`redundancy \(L_n/n-H\)`, tx`冗長度 \(L_n/n-H\)`), v: fmt(per[nb - 1] - H, 3) },
      ], T(`Code: ${code}.`, `符号：${code}。`));
    },
  };

  /* ---------- 5. mutual information and capacity of any binary channel ---------- */
  D['it-capacity'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const a = v.a, b = v.b, q = v.q, ch = chan(a, b, q), cap = capacity(a, b), ba = blahut(a, b, 12);
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`A binary channel: 0 turns into 1 with probability \(a\), 1 turns into 0 with probability \(b\). With \(a=b\) it is symmetric; with \(a=0\) it is the Z channel.`, tx`二値通信路：0 は確率 \(a\) で 1 に、1 は確率 \(b\) で 0 に変わります。\(a=b\) なら対称、\(a=0\) なら Z 通信路です。`));
      const f = L.stage(c1, { w: 100, h: 78, maxH: 320 });
      channelDiagram(f, a, b, false);
      const r1 = rng(424242), r2 = rng(99991), N = 32, cw = 100 / (N + 2);
      const sent = L.seq(N, () => (r1() < q ? 1 : 0)), flips = sent.map((s) => r2() < (s ? b : a));
      f.text(1, 24, T('sent', '送信'), { anchor: 'start', small: true, dy: -8 });
      f.text(1, 11, T('received', '受信'), { anchor: 'start', small: true, dy: -8 });
      sent.forEach((s, i) => {
        const x = cw * (i + 1), got = flips[i] ? 1 - s : s;
        f.rect(x, 17, cw * 0.84, 5, { c: s ? 'ink' : 'muted', fo: s ? 0.75 : 0.08, w: 0.8 });
        f.rect(x, 4, cw * 0.84, 5, { c: flips[i] ? 'c2' : got ? 'ink' : 'muted', fo: got ? 0.75 : 0.08, w: flips[i] ? 2 : 0.8 });
      });
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The two bars are \(H(X)\) and \(H(Y)\); their overlap is \(I(X;Y)\) and together they span \(H(X,Y)\).`, tx`2本の帯は \(H(X)\) と \(H(Y)\) で、重なりが \(I(X;Y)\)、全体の長さが \(H(X,Y)\) です。`));
      const sp = Math.max(2, ch.HXY + 0.1);
      const d = L.fig(c1, { x: [0, sp], y: [0, 2.7], aspect: 0.34, maxH: 140, grid: false, ticksY: [], xlabel: T('bits', 'ビット') });
      const y0 = ch.HX - ch.I;
      d.rect(0, 1.25, ch.HX, 0.8, { c: 'c1', fo: 0.35, w: 1.4 });
      d.rect(y0, 0.3, ch.HY, 0.8, { c: 'c2', fo: 0.35, w: 1.4 });
      if (ch.I > 0.004) { d.rect(y0, 0.3, ch.I, 1.75, { c: 'hl', fo: 0.35, w: 1.6 }); d.text(y0 + ch.I / 2, 2.05, tx`\(I(X;Y)\)`, { dy: -5, small: true, anchor: y0 + ch.I / 2 < 0.25 * sp ? 'start' : 'middle' }); }
      d.text(0.03, 1.65, tx`\(H(X)\)`, { anchor: 'start', dy: 4, small: true });
      d.text(y0 + ch.HY - 0.03, 0.7, tx`\(H(Y)\)`, { anchor: 'end', dy: 4, small: true });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`\(I(X;Y)\) against the input probability \(q=P(X=1)\). Drag the point; the Blahut–Arimoto iterates climb to the capacity.`, tx`入力確率 \(q=P(X=1)\) に対する \(I(X;Y)\)。点をドラッグできます。ブラフト・有本法の反復が容量へ登ります。`));
      const ym = Math.max(0.25, cap.C * 1.3 + 0.05);
      const g = L.fig(c2, { x: [0, 1], y: [0, ym], aspect: 0.85, maxH: 400, xlabel: T(tx`input probability \(q\)`, tx`入力確率 \(q\)`), ylabel: T('bits', 'ビット') });
      const Iq = (t) => chan(a, b, t).I;
      g.area(L.sample(0, 1, 240, Iq), { c: 'c4', fo: 0.08 });
      g.line(L.sample(0, 1, 240, Iq), { c: 'c4', w: 2.6 });
      g.hline(cap.C, { c: 'hl', dash: '6 4', w: 1.6 });
      g.vline(cap.q, { c: 'muted', w: 1, dash: '3 3' });
      g.text(cap.q, cap.C, tx`\(C=${nm(cap.C, 3)}\)`, { dy: -12, small: true, anchor: cap.q > 0.6 ? 'end' : 'start', dx: cap.q > 0.6 ? -6 : 6, layer: 'main' });
      g.handle(q, ch.I, { c: 'hl', axis: 'x', bounds: [0.01, 0.99, 0, ym], label: T('Input probability', '入力確率'), onDrag: (x) => ctx.set('q', x) });
      const drawIter = (k) => { g.clear('over'); ba.slice(0, k).forEach((it, i) => { g.dot(it.q, Iq(it.q), { c: 'c2', r: i === k - 1 ? 5 : 3.2 }); }); if (k) g.text(ba[k - 1].q, Iq(ba[k - 1].q), String(k - 1), { dy: 18, small: true, c: 'c2' }); };
      ctx.state.anim = L.animator(ctx.host, (dt, t) => { const k = Math.min(ba.length, 1 + Math.floor(t / 0.45)); drawIter(k); return k < ba.length; }, { autoplay: false, once: true, initialT: 99, playLabel: T('Run Blahut–Arimoto', 'ブラフト・有本法を実行') });
      L.legend(ctx.host, [{ c: 'c4', label: tx`\(I(X;Y)\)` }, { c: 'hl', dash: true, label: T(tx`capacity \(C=\max_q I\)`, tx`容量 \(C=\max_q I\)`) }, { kind: 'dot', c: 'c2', label: T('Blahut–Arimoto iterates', 'ブラフト・有本法の反復') }, { kind: 'fill', c: 'hl', label: T(tx`overlap \(I(X;Y)\)`, tx`重なり \(I(X;Y)\)`) }]);
      const last = ba[ba.length - 1];
      ctx.readout([
        { k: T(tx`\(I(X;Y)\) at \(q=${nm(q, 2)}\)`, tx`\(q=${nm(q, 2)}\) での \(I(X;Y)\)`), v: fmt(ch.I, 4), tone: 'key' },
        { k: tx`\(H(X)+H(Y)-H(X,Y)\)`, v: `${fmt(ch.HX, 3)} + ${fmt(ch.HY, 3)} − ${fmt(ch.HXY, 3)}` },
        { k: T(tx`capacity \(C\)`, tx`容量 \(C\)`), v: bits(cap.C, 4), tone: 'good' },
        { k: T(tx`best input \(q^*\)`, tx`最適な入力 \(q^*\)`), v: fmt(cap.q, 3) },
        { k: T('Blahut–Arimoto bounds after 12 steps', '12回後のブラフト・有本法の上下限'), v: `${fmt(last.lower, 4)} ≤ C ≤ ${fmt(last.upper, 4)}` },
      ], a === 0 && b > 0 && b < 1 ? T(tx`Z channel: the closed form \(\log_2\!\big(1+(1-b)\,b^{b/(1-b)}\big)=${nm(zCap(b), 4)}\).`, tx`Z 通信路の閉じた式 \(\log_2\!\big(1+(1-b)\,b^{b/(1-b)}\big)=${nm(zCap(b), 4)}\) と一致します。`) : T(tx`For an asymmetric channel the best input is not uniform: send more of the symbol the channel protects.`, tx`非対称な通信路では最適な入力は一様ではありません。通信路がよく守る記号を多めに送ります。`));
    },
  };

  /* ---------- 6. entropy on the simplex (3D) ---------- */
  const HZ = 0.6; // height of one bit in the scene
  const triMap = (s, t) => [1 - s, s * (1 - t), s * t];
  D['it-simplex'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1);
        st.v3 = L.h('div', '', st.c1);
        st.leg = L.h('div', '', st.frame);
      }
      const pts = (vv) => ({ P: fromParams(vv.p1, vv.p2), Q: fromParams(vv.q1, vv.q2) });
      const setP = (key, x, y) => { const b = clampBary(toBary(x, y)); ctx.set(key + '1', Math.round(b[0] * 100) / 100, true); ctx.set(key + '2', Math.round(b[1] * 100) / 100); };
      const side = (vv) => {
        const { P, Q } = pts(vv), HP = Hs(P), HQ = Hs(Q), X = cross(Q, P), Dq = dkl(Q, P);
        L.setText(st.cap1, st.flat
          ? T(tx`The simplex of distributions on three outcomes. Drag the model \(P\) and the distribution \(Q\).`, tx`3つの結果上の分布全体がなす単体です。モデル \(P\) と分布 \(Q\) をドラッグしてください。`)
          : T(tx`Height is \(H(p)\) over the triangle of distributions \((p_1,p_2,p_3)\). The violet plane touches the dome at the model \(P\); drag the points \(P\) and \(Q\) across the dome, or drag elsewhere to turn the view.`, tx`三角形 \((p_1,p_2,p_3)\) 上の高さが \(H(p)\) です。紫の平面はモデル \(P\) でドームに接します。ドーム上の点 \(P\) と \(Q\) をドラッグでき、それ以外をドラッグすると視点が回ります。`));
        st.c2.replaceChildren(); st.leg.replaceChildren();
        L.setText(L.h('p', 'lab-cap', st.c2), T(tx`Along the segment from \(P\) to \(Q\): the entropy (curve) stays under the tangent line, and the gap at \(Q\) is \(D(Q\,\|\,P)\).`, tx`\(P\) から \(Q\) への線分に沿って：エントロピー（曲線）は接線の下にあり、\(Q\) での差が \(D(Q\,\|\,P)\) です。`));
        const mix = (l) => P.map((x, i) => (1 - l) * x + l * Q[i]);
        const curve = L.sample(0, 1, 160, (l) => [l, Hs(mix(l))]), tan = [[0, HP], [1, X]];
        const lo = Math.min(HP, HQ, X) - 0.15, hi = Math.max(HP, HQ, X, lg(3)) + 0.2;
        const g = L.fig(st.c2, { x: [0, 1], y: [Math.max(0, lo), hi], aspect: 0.85, maxH: 400, xlabel: T(tx`position \(\lambda\) from \(P\) to \(Q\)`, tx`\(P\) から \(Q\) への位置 \(\lambda\)`), ylabel: T('bits', 'ビット') });
        g.line(curve, { c: 'c1', w: 2.6 });
        g.line(tan, { c: 'c4', w: 2.2, dash: '7 4' });
        g.seg([1, HQ], [1, X], { c: 'c2', w: 4 });
        g.dot(0, HP, { c: 'hl', r: 6 }); g.dot(1, HQ, { c: 'c3', r: 6 });
        g.text(0, HP, tx`\(P\)`, { dx: 10, dy: -8, anchor: 'start' }); g.text(1, HQ, tx`\(Q\)`, { dx: -10, dy: 16, anchor: 'end' });
        g.text(1, (HQ + X) / 2, tx`\(D(Q\,\|\,P)\)`, { dx: -9, anchor: 'end', dy: 4, small: true, c: 'c2' });
        g.hline(lg(3), { c: 'muted', w: 1, dash: '2 3' }); g.text(0.5, lg(3), tx`\(\log_2 3\)`, { dy: -6, small: true, c: 'muted' });
        L.legend(st.leg, [{ c: 'c1', label: tx`\(H(p)\)` }, { c: 'c4', dash: true, label: T(tx`tangent at \(P\): cross-entropy \(H(p,P)\)`, tx`\(P\) での接平面：交差エントロピー \(H(p,P)\)`) }, { c: 'c2', label: tx`\(D(Q\,\|\,P)=H(Q,P)-H(Q)\)` }, { kind: 'dot', c: 'hl', label: T(tx`model \(P\)`, tx`モデル \(P\)`) }]);
        const f3 = (p) => `(${p.map((x) => fmt(x, 2)).join(', ')})`;
        ctx.readout([
          { k: tx`\(P\)`, v: f3(P) }, { k: tx`\(Q\)`, v: f3(Q) },
          { k: tx`\(H(P)\)`, v: fmt(HP, 4) }, { k: tx`\(H(Q)\)`, v: fmt(HQ, 4) },
          { k: T(tx`plane height at \(Q\): \(H(Q,P)\)`, tx`\(Q\) での平面の高さ \(H(Q,P)\)`), v: fmt(X, 4) },
          { k: tx`\(D(Q\,\|\,P)\)`, v: bits(Dq, 4), tone: 'key' },
        ], T(tx`The tangent plane of \(H\) at \(P\) is the linear function \(-\sum_i p_i\log_2 P_i\), so its height over \(Q\) is the cross-entropy. Concavity of \(H\) is exactly Gibbs' inequality \(D\ge0\).`, tx`\(P\) での \(H\) の接平面は一次関数 \(-\sum_i p_i\log_2 P_i\) なので、\(Q\) の上での高さは交差エントロピーです。\(H\) が凹であることは、ギブスの不等式 \(D\ge0\) そのものです。`));
      };
      L.view3d(ctx, v, {
        host: st.v3, aspect: ctx.host.clientWidth && ctx.host.clientWidth < 520 ? 1 : 0.8, maxH: 470, camera: [0.9, -3.7, 3.6], target: [0, 0.15, 0.45], fov: 36,
        init(S) {
          st.flat = false;
          const at = (p, z) => { const [x, y] = toXY(p); return [x, y, z]; };
          st.at = at;
          S.surface((s, t) => { const p = triMap(s, t); return at(p, HZ * Hs(p)); }, { u: [0, 1], v: [0, 1], nu: 90, nv: 90, colour: (s, t) => S.cmap.seq(0.15 + 0.75 * Hs(triMap(s, t)) / lg(3)), rough: 0.45, coat: 0.4, wire: true, wireEvery: 10, wireOpacity: 0.25 });
          S.polyline([0, 1, 2, 0].map((i) => [VX[i][0], VX[i][1], 0.002]), { c: 'ink', opacity: 0.8 });
          ['p_1', 'p_2', 'p_3'].forEach((n, i) => S.label(tx`\(${n}=1\)`, [VX[i][0] * 1.13, VX[i][1] * 1.13, 0], { small: true, c: 'muted' }));
          st.plane = S.surface(() => [0, 0, 0], { u: [0, 1], v: [0, 1], nu: 2, nv: 12, c: 'c4', opacity: 0.32, rough: 0.3, coat: 0.3 });
          st.gap = S.tube([[0, 0, 0], [0, 0, 0.1]], { c: 'c2', r: 0.022, glow: 0.2 });
          st.sP = S.sphere([0, 0, 0], 0.035, { c: 'hl' }); st.sQ = S.sphere([0, 0, 0], 0.035, { c: 'c3' });
          st.drop = S.lines([[[0, 0, 0], [0, 0, 1]], [[0, 0, 0], [0, 0, 1]]], { c: 'ink', opacity: 0.45 });
          // the handles ride on the dome; both drag in the horizontal plane at the mean height of the dome
          st.hP = S.handle([0, 0, 0], { c: 'hl', r: 0.07, plane: [[0, 0, 1], [0, 0, 0.6]], onDrag: (q) => { setP('p', q.x, q.y); const b = clampBary(toBary(q.x, q.y)); return at(b, HZ * Hs(b)); } });
          st.hQ = S.handle([0, 0, 0], { c: 'c3', r: 0.07, plane: [[0, 0, 1], [0, 0, 0.6]], onDrag: (q) => { setP('q', q.x, q.y); const b = clampBary(toBary(q.x, q.y)); return at(b, HZ * Hs(b)); } });
          st.lP = S.label(tx`\(P\)`, [0, 0, 0], {}); st.lQ = S.label(tx`\(Q\)`, [0, 0, 0], {}); st.lD = S.label(tx`\(D(Q\,\|\,P)\)`, [0, 0, 0], { small: true, c: 'c2' });
        },
        update(S, vv) {
          const { P, Q } = pts(vv), at = st.at, X = cross(Q, P);
          st.plane.update((s, t) => { const p = triMap(s, t); return at(p, HZ * cross(p, P)); });
          const zq = HZ * Hs(Q), zp = HZ * Hs(P);
          st.gap.update([at(Q, zq), at(Q, HZ * X)]);
          st.sP.at(at(P, 0.01)); st.sQ.at(at(Q, 0.01));
          st.drop.update([[at(P, 0.01), at(P, zp)], [at(Q, 0.01), at(Q, zq)]]);
          st.hP.at(at(P, zp)); st.hQ.at(at(Q, zq));
          st.lP.set(at(P, zp + 0.16)); st.lQ.set(at(Q, zq).map((x, i) => (i === 2 ? x - 0.16 : i === 0 ? x + 0.12 : x)));
          st.lD.set(at(Q, (zq + HZ * X) / 2).map((x, i) => (i === 0 ? x + 0.1 : x)));
          S.invalidate();
          side(vv);
        },
        fallback(cx, vv) {
          st.flat = true;
          st.v3.replaceChildren();
          const { P, Q } = pts(vv);
          const f = L.fig(st.v3, { x: [-1.3, 1.3], y: [-0.85, 1.4], equal: true, axes: false, grid: false, maxH: 420 });
          f.poly([0, 1, 2].map((i) => VX[i]), { c: 'c1', fo: 0.08, w: 1.6 });
          ['p_1', 'p_2', 'p_3'].forEach((n, i) => f.text(VX[i][0] * 1.12, VX[i][1] * 1.12, tx`\(${n}=1\)`, { small: true, c: 'muted', dy: 4, layer: 'main' }));
          const U = toXY([1 / 3, 1 / 3, 1 / 3]); f.dot(U[0], U[1], { c: 'muted', r: 3.5 }); f.text(U[0], U[1], T('uniform', '一様'), { dy: 16, small: true, c: 'muted', layer: 'main' });
          const a = toXY(P), b = toXY(Q);
          f.seg(a, b, { c: 'c2', w: 1.8, dash: '5 4' });
          f.handle(a[0], a[1], { c: 'hl', label: T('Model P', 'モデル P'), onDrag: (x, y) => setP('p', x, y) });
          f.handle(b[0], b[1], { c: 'c3', label: T('Distribution Q', '分布 Q'), onDrag: (x, y) => setP('q', x, y) });
          f.text(a[0], a[1], tx`\(P\)`, { dx: 14, dy: -8, layer: 'main' }); f.text(b[0], b[1], tx`\(Q\)`, { dx: 14, dy: -8, layer: 'main' });
          side(vv);
        },
      });
      if (!st.__v3 && !st.flat) side(v);
    },
  };
})();
