'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = window.LabDefs = window.LabDefs || {};
  const PI = Math.PI, tx = String.raw;
  const nm = (x, d = 3) => fmt(x, d).replace(/−/g, '-');

  /* ================= models (pure mathematics, no DOM) ================= */
  const fB = (x) => 0.5 + 0.28 * Math.sin(3 * PI * x) + 0.15 * Math.cos(7 * PI * x + 0.5);
  const simpson = (f, a, b, n = 2000) => { if (n % 2) n++; const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; };
  const INT = simpson(fB, 0, 1);
  // intervals of {x in [0,1] : f(x) >= y}
  function superlevel(f, y, n = 1500) {
    const out = []; let start = null, prevX = 0, prevV = f(0) - y;
    if (prevV >= 0) start = 0;
    for (let i = 1; i <= n; i++) {
      const x = i / n, v = f(x) - y;
      if ((prevV >= 0) !== (v >= 0)) { const c = prevX + (x - prevX) * prevV / (prevV - v); if (v >= 0) start = c; else { out.push([start, c]); start = null; } }
      prevX = x; prevV = v;
    }
    if (start !== null) out.push([start, 1]);
    return out;
  }
  const meas = (iv) => iv.reduce((s, [a, b]) => s + b - a, 0);
  const sIntegral = (n) => { const N = 2 ** n; let s = 0; for (let k = 0; k < N; k++) s += (k / N) * ((2 * k + 1) / (N * N)); return s; };
  // the middle-thirds Cantor set: the 2^n intervals of the n-th stage, and the Cantor function
  const cantorIntervals = (n) => { let iv = [[0, 1]]; for (let k = 0; k < n; k++) iv = iv.flatMap(([a, b]) => { const t = (b - a) / 3; return [[a, a + t], [b - t, b]]; }); return iv; };
  const cantorFn = (x, depth = 40) => {   // c(x) from the ternary digits: 2s become 1s in binary, stop at the first 1
    if (x <= 0) return 0; if (x >= 1) return 1;
    let s = 0, w = 0.5;
    for (let k = 0; k < depth; k++) { x *= 3; const d = Math.floor(x); x -= d; if (d === 1) return s + w; s += d === 2 ? w : 0; w /= 2; }
    return s;
  };
  const ternary = (x, k) => { let s = ''; for (let i = 0; i < k; i++) { x *= 3; const d = Math.min(2, Math.floor(x + 1e-12)); x -= d; s += d; } return s; };
  // convergence theorems: four sequences, their pointwise limits and integrals (closed forms)
  const SEQ = [
    { f: (n, x) => (x <= 0 ? n : Math.min(n, 1 / Math.sqrt(x))), lim: (x) => (x <= 0 ? Infinity : 1 / Math.sqrt(x)), I: (n) => 2 - 1 / n, Ilim: 2, X: [0, 1], Y: [0, 6.5] },
    { f: (n, x) => (x >= n ? 1 : 0), lim: () => 0, I: () => Infinity, Ilim: 0, X: [0, 12], Y: [0, 1.4] },
    { f: (n, x) => Math.exp(-x) * Math.cos(x / n), lim: (x) => Math.exp(-x), I: (n) => n * n / (n * n + 1), Ilim: 1, g: (x) => Math.exp(-x), X: [0, 8], Y: [-0.45, 1.1] },
    { f: (n, x) => (x >= n && x <= n + 1 ? 1 : 0), lim: () => 0, I: () => 1, Ilim: 0, X: [0, 12], Y: [0, 1.4] },
  ];
  // Fubini: the two iterated integrals over (0,1]^2, slice by slice, for x e^{-xy} and for (x^2-y^2)/(x^2+y^2)^2
  const FUB = [
    { f: (x, y) => x * Math.exp(-x * y), Fx: (y) => (y < 1e-6 ? 0.5 - y / 3 : (1 - Math.exp(-y) * (1 + y)) / (y * y)), Fy: (x) => 1 - Math.exp(-x), Ix: 1 / Math.E, Iy: 1 / Math.E },
    { f: (x, y) => (x * x - y * y) / (x * x + y * y) ** 2, Fx: (y) => -1 / (1 + y * y), Fy: (x) => 1 / (1 + x * x), Ix: -PI / 4, Iy: PI / 4 },
  ];
  // Fx(y) = integral over x of f(x, y); Fy(x) = integral over y. Ix = integral of Fx dy (x first); Iy = integral of Fy dx (y first).

  window.LabModels = window.LabModels || {};
  window.LabModels['measure-theory'] = { fB, simpson, INT, superlevel, meas, sIntegral, cantorIntervals, cantorFn, ternary, SEQ, FUB };

  /* ---------- 1. Riemann versus Lebesgue partitions ---------- */
  D.partitions = {
    render(ctx, v) {
      const n = Math.round(v.resolution), st = ctx.state;
      if (st.y === undefined) st.y = 0.62;
      const yL = st.y;
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Riemann: cut the \(x\)-axis into ${n} pieces and use the least value on each.`, tx`リーマン：\(x\) 軸を ${n} 個に切り、各部分で最小値を使います。`));
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Lebesgue: cut the \(y\)-axis into ${n} levels and measure where \(f\) reaches each one.`, tx`ルベーグ：\(y\) 軸を ${n} 段に切り、\(f\) が各段に届く集合を測ります。`));
      const opt = { x: [0, 1], y: [0, 1.02], aspect: 0.8, maxH: 360, xlabel: tx`\(x\)` };
      const a = L.fig(c1, opt), b = L.fig(c2, opt);
      let riem = 0;
      for (let i = 0; i < n; i++) {
        let m = Infinity; for (let j = 0; j <= 40; j++) m = Math.min(m, fB((i + j / 40) / n));
        riem += m / n;
        a.rect(i / n, 0, 1 / n, m, { c: 'c1', fo: i % 2 ? 0.38 : 0.26, w: 0.8 });
      }
      let leb = 0;
      for (let k = 1; k <= n; k++) {
        const y = k / n, iv = superlevel(fB, y);
        leb += meas(iv) / n;
        iv.forEach(([s, e]) => b.rect(s, y - 1 / n, e - s, 1 / n, { c: 'c3', fo: k % 2 ? 0.38 : 0.26, w: 0.8 }));
        b.hline(y, { c: 'c3', w: 0.6, dash: '2 4', op: 0.6, layer: 'under' });
      }
      const curve = L.sample(0, 1, 300, fB);
      a.line(curve, { c: 'ink', w: 2.4 }); b.line(curve, { c: 'ink', w: 2.4 });
      const iv = superlevel(fB, yL);
      b.hline(yL, { c: 'hl', w: 1.6, dash: '5 4' });
      iv.forEach(([s, e]) => { b.seg([s, 0.012], [e, 0.012], { c: 'hl', w: 6 }); b.seg([s, 0], [s, yL], { c: 'hl', w: 1, dash: '2 3' }); b.seg([e, 0], [e, yL], { c: 'hl', w: 1, dash: '2 3' }); });
      b.text(0.99, yL, tx`\(\{f\ge ${nm(yL, 2)}\}\)`, { anchor: 'end', dy: -11, small: true });
      b.handle(0.97, yL, { c: 'hl', axis: 'y', bounds: [0, 1, 0.08, 0.98], label: T('Level y', '水準 y'), onDrag: (x, y) => { st.y = y; ctx.redraw(); } });
      L.legend(ctx.host, [{ c: 'ink', label: tx`\(f\)` }, { kind: 'fill', c: 'c1', label: T('Riemann lower sum', 'リーマン下和') }, { kind: 'fill', c: 'c3', label: T(tx`Lebesgue lower sum \(\sum\Delta y\,\lambda\{f\ge y_k\}\)`, tx`ルベーグ下和 \(\sum\Delta y\,\lambda\{f\ge y_k\}\)`) }, { c: 'hl', label: T(tx`the set \(\{f\ge y\}\) on the axis`, tx`軸上の集合 \(\{f\ge y\}\)`) }]);
      ctx.readout([
        { k: T('Riemann lower sum', 'リーマン下和'), v: fmt(riem, 4) },
        { k: T('Lebesgue lower sum', 'ルベーグ下和'), v: fmt(leb, 4) },
        { k: tx`\(\int f\)`, v: fmt(INT, 4), tone: 'key' },
        { k: tx`\(\lambda\{f\ge ${nm(yL, 2)}\}\)`, v: fmt(meas(iv), 4) },
      ], T(tx`Drag the gold handle: the Lebesgue sum only needs the length of each set \(\{f\ge y\}\), however many pieces it has.`, tx`金色のハンドルをドラッグします。ルベーグ和に必要なのは、各集合 \(\{f\ge y\}\) の長さだけで、何個に分かれていても構いません。`));
    },
  };

  /* ---------- 2. simple functions under sqrt ---------- */
  const stair = (n) => { const N = 2 ** n, pts = [[0, 0]]; for (let k = 0; k < N; k++) { const a = (k / N) ** 2, b = ((k + 1) / N) ** 2; pts.push([a, k / N], [b, k / N]); } pts.push([1, 1], [1, 0]); return pts; };
  D['simple-functions'] = {
    render(ctx, v) {
      const n = Math.round(v.resolution), N = 2 ** n;
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`\(s_{${n}}\) rounds \(\sqrt x\) down to a multiple of \(1/${N}\). Each step lives on the preimage \([k^2/4^n,(k+1)^2/4^n)\).`, tx`\(s_{${n}}\) は \(\sqrt x\) を \(1/${N}\) の倍数に切り下げます。各段は逆像 \([k^2/4^n,(k+1)^2/4^n)\) の上にあります。`));
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The integrals \(\int s_m\) increase to \(\int_0^1\sqrt x\,dx=\tfrac23\).`, tx`積分 \(\int s_m\) は \(\int_0^1\sqrt x\,dx=\tfrac23\) へ増加します。`));
      const a = L.fig(c1, { x: [0, 1], y: [0, 1.05], aspect: 0.8, maxH: 360, xlabel: tx`\(x\)` });
      if (n <= 5) for (let k = 1; k < N; k++) a.hline(k / N, { c: 'muted', w: 0.6, dash: '2 4', op: 0.6, layer: 'under' });
      a.poly(stair(n), { c: 'c1', fo: 0.32, w: 1.2 });
      if (n >= 1) a.line(stair(n - 1).slice(0, -1), { c: 'c2', w: 1.6, dash: '5 3' });
      a.line(L.sample(0, 1, 300, Math.sqrt), { c: 'ink', w: 2.6 });
      if (n <= 5) for (let k = 1; k < N; k++) a.seg([(k / N) ** 2, 0], [(k / N) ** 2, 0.035], { c: 'hl', w: 2, layer: 'over' });
      a.hover((x) => { if (x < 0 || x > 1) return null; const s = Math.floor(N * Math.sqrt(x)) / N; return { x, y: s, text: `√x = ${fmt(Math.sqrt(x), 4)}, s = ${fmt(s, 4)}` }; });
      const b = L.fig(c2, { x: [-0.6, 8.6], y: [-0.09, 0.72], aspect: 0.8, maxH: 360, xlabel: T(tx`level \(m\)`, tx`レベル \(m\)`), ticksX: L.seq(9, (m) => [m, String(m)]) });
      b.hline(2 / 3, { c: 'ink', w: 1.6, dash: '6 4' });
      b.hline(0, { c: 'ink', w: 1, op: 0.6, layer: 'under' });
      b.text(-0.5, 2 / 3, tx`\(\tfrac23\)`, { anchor: 'start', dy: -6, small: true });
      for (let m = 0; m <= 8; m++) {
        const I = sIntegral(m);
        b.rect(m - 0.34, 0, 0.68, I, { c: m === n ? 'hl' : 'c1', fo: m === n ? 0.85 : m < n ? 0.45 : 0.15, w: 0.8 });
      }
      b.text(n, sIntegral(n), fmt(sIntegral(n), 4), { dy: -8, small: true });
      b.handle(n, -0.045, { c: 'hl', axis: 'x', snap: 1, bounds: [0, 8, -0.045, -0.045], label: T('Level n', 'レベル n'), onDrag: (m) => ctx.set('resolution', m) });
      L.legend(ctx.host, [{ c: 'ink', label: tx`\(\sqrt x\)` }, { kind: 'fill', c: 'c1', label: T(tx`\(s_{${n}}\) and the area \(\int s_{${n}}\)`, tx`\(s_{${n}}\) と面積 \(\int s_{${n}}\)`) }, { c: 'c2', dash: true, label: T(tx`previous level \(s_{${Math.max(0, n - 1)}}\)`, tx`前のレベル \(s_{${Math.max(0, n - 1)}}\)`) }, { c: 'hl', label: T(tx`preimage endpoints \(k^2/4^n\)`, tx`逆像の端点 \(k^2/4^n\)`) }]);
      const I = sIntegral(n);
      ctx.readout([
        { k: tx`\(\int s_{${n}}\)`, v: fmt(I, 5), tone: 'key' },
        { k: tx`\(\tfrac23-\int s_n\)`, v: fmt(2 / 3 - I, 4) },
        { k: tx`\(\sup|\sqrt x-s_n|\le2^{-n}\)`, v: fmt(1 / N, 4) },
        { k: T('steps', '段の数'), v: String(N) },
      ], T(tx`\(s_{n+1}\ge s_n\) everywhere, so the integrals can only increase, and the monotone convergence theorem gives the limit \(\tfrac23\).`, tx`どこでも \(s_{n+1}\ge s_n\) なので積分は増加するしかなく、単調収束定理により極限は \(\tfrac23\) です。`));
    },
  };

  /* ---------- 3. a mass that escapes ---------- */
  D.convergence = {
    render(ctx, v) {
      const n = Math.round(v.n), st = ctx.state;
      if (st.x === undefined) st.x = 0.3;
      const x0 = st.x, fn = (m, x) => (x > 0 && x < 1 / m ? m : 0);
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`\(f_{${n}}=${n}\cdot\mathbf 1_{(0,1/${n})}\): a spike of area \(1\). Drag the gold point \(x\).`, tx`\(f_{${n}}=${n}\cdot\mathbf 1_{(0,1/${n})}\)：面積 \(1\) の尖り。金色の点 \(x\) をドラッグできます。`));
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Along the sequence: the value at \(x\) drops to \(0\), the integral stays \(1\).`, tx`列に沿って：\(x\) での値は \(0\) に落ちますが、積分は \(1\) のままです。`));
      const Y = Math.max(8, n * 1.12);
      const a = L.fig(c1, { x: [0, 1], y: [0, Y], aspect: 0.8, maxH: 360, xlabel: tx`\(x\)` });
      a.line(L.sample(0.004, 1, 1500, (x) => Math.ceil(1 / x - 1e-12) - 1), { c: 'c2', w: 1.4, dash: '5 3' });
      for (let m = 1; m < n; m++) a.line([[0, m], [1 / m, m], [1 / m, 0]], { c: 'c1', w: 1, op: 0.28 });
      a.rect(0, 0, 1 / n, n, { c: 'c1', fo: 0.45, w: 2 });
      a.text(1 / n, n, T(tx`\(f_{${n}}\): area \(1\)`, tx`\(f_{${n}}\)：面積 \(1\)`), { anchor: 'start', dx: 6, dy: 14, small: true });
      a.vline(x0, { c: 'hl', w: 1.2 });
      a.dot(x0, fn(n, x0), { c: 'hl', r: 6 });
      a.handle(x0, Y * 0.5, { c: 'hl', axis: 'x', bounds: [0.02, 0.98, 0, Y], label: T('Point x', '点 x'), onDrag: (x) => { st.x = x; ctx.redraw(); } });
      const b = L.fig(c2, { x: [0, 41], y: [0, Math.max(1.6, Math.ceil(1 / x0) * 1.1)], aspect: 0.8, maxH: 360, xlabel: tx`\(n\)` });
      for (let m = 1; m <= 40; m++) {
        b.dot(m, 1, { c: 'c2', r: m === n ? 5.5 : 3 });
        b.dot(m, fn(m, x0), { c: 'c1', r: m === n ? 5.5 : 3, hollow: m !== n });
      }
      b.vline(n, { c: 'hl', w: 1.2, dash: '2 3' });
      const last = Math.ceil(1 / x0) - 1;
      if (last >= 1 && last < 40) b.text(last + 1, 0, T(tx`\(f_n(x)=0\) from \(n=${last + 1}\) on`, tx`\(n=${last + 1}\) 以降は \(f_n(x)=0\)`), { anchor: 'start', dy: -22, small: true, c: 'c1' });
      L.legend(ctx.host, [{ kind: 'fill', c: 'c1', label: T(tx`\(f_{${n}}\), and the values \(f_n(x)\)`, tx`\(f_{${n}}\) と値 \(f_n(x)\)`) }, { kind: 'dot', c: 'c2', label: tx`\(\int f_n=1\)` }, { c: 'c2', dash: true, label: T(tx`\(\sup_nf_n\approx1/x\), with infinite integral`, tx`\(\sup_nf_n\approx1/x\)（積分は無限大）`) }]);
      ctx.readout([
        { k: tx`\(f_{${n}}(${nm(x0, 2)})\)`, v: fmt(fn(n, x0), 3) },
        { k: tx`\(\int f_{${n}}\)`, v: '1', tone: 'key' },
        { k: T('integral of the limit', '極限の積分'), v: '0', tone: 'warn' },
        { k: tx`\(\int\sup_nf_n\)`, v: tx`\(\infty\)` },
      ], T(tx`For each \(x>0\), \(f_n(x)=0\) once \(n\ge1/x\), yet the mass \(1\) escapes into the spike at \(0\). No integrable \(g\) dominates all \(f_n\), so dominated convergence does not apply.`, tx`各 \(x>0\) で \(n\ge1/x\) となれば \(f_n(x)=0\) ですが、質量 \(1\) は \(0\) の尖りへ逃げます。すべての \(f_n\) を支配する可積分な \(g\) はないので、優収束定理は使えません。`));
    },
  };

  /* ---------- 4. the Cantor set, outer measure and a non-measurable set ---------- */
  const cn = (n, x) => {   // the n-th approximation of the Cantor function: uniform mass on the 2^n intervals of C_n
    const iv = cantorIntervals(n), N = iv.length; let j = 0;
    while (j < N && x > iv[j][1]) j++;
    if (j === N) return 1;
    const [a, b] = iv[j]; return x < a ? j / N : (j + (x - a) / (b - a)) / N;
  };
  D['mt-cantor'] = {
    render(ctx, v) {
      const n = Math.round(v.level), x0 = v.x, q = v.guess;
      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`Removing open middle thirds: \(C_0=[0,1]\), \(C_1=[0,\tfrac13]\cup[\tfrac23,1]\), …, down to \(C_{${n}}\). The \(2^k\) intervals of \(C_k\) cover the Cantor set with total length \((2/3)^k\).`, tx`開いた中央の3分の1を取り除いていきます：\(C_0=[0,1]\)、\(C_1=[0,\tfrac13]\cup[\tfrac23,1]\)、…、\(C_{${n}}\) まで。\(C_k\) の \(2^k\) 個の区間はカントール集合を全長 \((2/3)^k\) で覆います。`));
      const top = L.fig(ctx.host, { x: [0, 1.22], y: [-0.7, n + 0.75], aspect: Math.min(0.42, 0.1 + 0.035 * n), maxH: 300, minH: 120, axes: false });
      for (let k = 0; k <= n; k++) {
        const y = n - k, iv = cantorIntervals(k);
        iv.forEach(([a, b]) => top.rect(a, y - 0.28, Math.max(b - a, 0.0012), 0.56, { c: k === n ? 'c1' : 'muted', fo: k === n ? 0.8 : 0.45, nostroke: true }));
        top.text(1.02, y, tx`\((2/3)^{${k}}=${nm((2 / 3) ** k, 4)}\)`, { anchor: 'start', dy: 4, small: true, c: k === n ? 'c1' : 'muted', layer: 'main' });
      }
      top.vline(x0, { c: 'hl', w: 1.4, dash: '3 3' });
      const inC = cantorIntervals(n).some(([a, b]) => x0 >= a - 1e-12 && x0 <= b + 1e-12);
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The Cantor function \(c\) and its stage-\(${n}\) approximation: it climbs from \(0\) to \(1\) although \(c'=0\) off a set of measure \(0\). Drag the gold point.`, tx`カントール関数 \(c\) と段階 \(${n}\) の近似。\(c'=0\) が測度 \(0\) の集合の外で成り立つのに、\(0\) から \(1\) まで上がります。金色の点をドラッグできます。`));
      const g = L.fig(c1, { x: [0, 1], y: [0, 1.04], aspect: 0.86, maxH: 340, xlabel: tx`\(x\)` });
      g.line(L.sample(0, 1, 700, (x) => cn(n, x)), { c: 'c1', w: 3.2, op: 0.5 });
      g.line(L.sample(0, 1, 1400, (x) => cantorFn(x)), { c: 'ink', w: 1.3 });
      const cx = cantorFn(x0);
      g.seg([x0, 0], [x0, cx], { c: 'hl', w: 1, dash: '2 3' }); g.seg([0, cx], [x0, cx], { c: 'hl', w: 1, dash: '2 3' });
      g.dot(x0, cx, { c: 'hl', r: 5.5 });
      g.handle(x0, 0.03, { c: 'hl', axis: 'x', bounds: [0, 1, 0, 1], label: T('Point x', '点 x'), onDrag: (x) => ctx.set('x', x) });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Vitali: countably many disjoint translates \(V+q\) fill \([0,1]\) and stay inside \([-1,2]\), so their total measure would have to lie in \([1,3]\). Choose a value for \(\lambda(V)\).`, tx`ヴィタリ：互いに素な可算個の平行移動 \(V+q\) は \([0,1]\) を覆い \([-1,2]\) に収まるので、全測度は \([1,3]\) に入るはずです。\(\lambda(V)\) の値を選んでください。`));
      const NM = 60, h = L.fig(c2, { x: [0, NM], y: [0, 3.6], aspect: 0.86, maxH: 340, xlabel: T(tx`translates counted \(N\)`, tx`数えた平行移動の数 \(N\)`) });
      h.rect(0, 1, NM, 2, { c: 'c3', fo: 0.14, nostroke: true, layer: 'under' });
      h.hline(1, { c: 'c3', w: 1.2, dash: '4 3' }); h.hline(3, { c: 'c3', w: 1.2, dash: '4 3' });
      h.text(1.5, 3, T(tx`required: \(1\le\sum\lambda(V+q)\le3\)`, tx`必要条件：\(1\le\sum\lambda(V+q)\le3\)`), { anchor: 'start', dy: 16, small: true, c: 'c3', layer: 'main' });
      h.line(L.sample(0, NM, 200, (N) => Math.min(3.6, N * q)), { c: 'c2', w: 2.4 });
      if (q > 0 && 3 / q < NM) { h.dot(3 / q, 3, { c: 'c2', r: 5 }); h.text(3 / q, 3, tx`\(N=${nm(3 / q, 3)}\)`, { anchor: 'start', dx: 8, dy: -8, small: true, c: 'c2' }); }
      L.legend(ctx.host, [{ kind: 'fill', c: 'c1', label: T(tx`stage \(C_{${n}}\) and its Cantor approximation`, tx`段階 \(C_{${n}}\) とそのカントール近似`) }, { c: 'ink', label: T(tx`the Cantor function \(c\)`, tx`カントール関数 \(c\)`) }, { c: 'c2', label: T(tx`\(N\lambda(V)\), the measure of \(N\) disjoint translates`, tx`\(N\lambda(V)\)：互いに素な \(N\) 個の平行移動の測度`) }]);
      ctx.readout([
        { k: tx`\(\lambda(C_{${n}})=(2/3)^{${n}}\)`, v: fmt((2 / 3) ** n, 5), tone: 'key' },
        { k: T(tx`\(x\) in base \(3\)`, tx`\(x\) の3進展開`), v: tx`\(0.${ternary(x0, 8)}\ldots_3\)` },
        { k: tx`\(c(x)\)`, v: fmt(cx, 4) },
        { k: T(tx`\(x\in C_{${n}}\)`, tx`\(x\in C_{${n}}\)`), v: inC ? T('yes', 'はい') : T('no', 'いいえ'), tone: inC ? 'good' : undefined },
        { k: T(tx`Vitali total for \(\lambda(V)=${nm(q, 3)}\)`, tx`\(\lambda(V)=${nm(q, 3)}\) でのヴィタリの総和`), v: q > 0 ? tx`\(\infty>3\)` : tx`\(0<1\)`, tone: 'warn' },
      ], T(tx`The Cantor set is uncountable (ternary digits \(0\) and \(2\) match binary digits \(0\) and \(1\)) yet has measure \(0\). No value of \(\lambda(V)\) works for the Vitali set: \(0\) gives total \(0<1\), anything positive gives \(\infty>3\), so \(V\) is not measurable.`, tx`カントール集合は非可算（3進数字の \(0\) と \(2\) が2進数字の \(0\) と \(1\) に対応）なのに測度 \(0\) です。ヴィタリ集合にはどの \(\lambda(V)\) も合いません。\(0\) なら総和は \(0<1\)、正なら \(\infty>3\) となり、\(V\) は可測ではありません。`));
    },
  };

  /* ---------- 5. monotone and dominated convergence, and their counterexamples ---------- */
  const SEQNAME = [
    [tx`MCT holds: \(f_n=\min(n,x^{-1/2})\uparrow x^{-1/2}\) on \((0,1]\)`, tx`単調収束定理が成り立つ：\((0,1]\) 上の \(f_n=\min(n,x^{-1/2})\uparrow x^{-1/2}\)`],
    [tx`MCT needs increasing: \(f_n=\mathbf 1_{[n,\infty)}\downarrow0\)`, tx`単調収束定理には増加が必要：\(f_n=\mathbf 1_{[n,\infty)}\downarrow0\)`],
    [tx`DCT holds: \(f_n=e^{-x}\cos(x/n)\), \(|f_n|\le e^{-x}\)`, tx`優収束定理が成り立つ：\(f_n=e^{-x}\cos(x/n)\)、\(|f_n|\le e^{-x}\)`],
    [tx`DCT needs a dominating \(g\): \(f_n=\mathbf 1_{[n,n+1]}\)`, tx`優収束定理には支配関数 \(g\) が必要：\(f_n=\mathbf 1_{[n,n+1]}\)`],
  ];
  D['mt-limits'] = {
    render(ctx, v) {
      const si = Math.round(v.seq), n = Math.round(v.n), S = SEQ[si], X = si === 1 || si === 3 ? [0, Math.max(12, n + 2)] : S.X;
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(SEQNAME[si][0] + tx`. Faint: \(f_1,\dots,f_{${n - 1}}\); bold: \(f_{${n}}\).`, SEQNAME[si][1] + tx`。薄い線は \(f_1,\dots,f_{${n - 1}}\)、太線は \(f_{${n}}\) です。`));
      const a = L.fig(c1, { x: X, y: S.Y, aspect: 0.82, maxH: 340, xlabel: tx`\(x\)` });
      a.hline(0, { c: 'ink', w: 1, op: 0.4, layer: 'under' });
      if (S.g) { a.area(L.sample(X[0], X[1], 300, S.g), { c: 'c3', fo: 0.16 }); a.line(L.sample(X[0], X[1], 300, (x) => -S.g(x)), { c: 'c3', w: 1.2, dash: '4 3' }); }
      if (si === 3) a.line([[X[0], 0], [1, 0], [1, 1], [X[1], 1]], { c: 'c2', w: 1.6, dash: '5 4' });
      const samp = (m) => (si === 1 || si === 3 ? (si === 1 ? [[X[0], 0], [m, 0], [m, 1], [X[1], 1]] : [[X[0], 0], [m, 0], [m, 1], [m + 1, 1], [m + 1, 0], [X[1], 0]]) : L.sample(X[0] + 1e-4, X[1], 500, (x) => S.f(m, x)));
      const step = Math.max(1, Math.round(n / 12));
      for (let m = 1; m < n; m += step) a.line(samp(m), { c: 'c1', w: 1, op: 0.25 });
      if (si === 0 || si === 2) a.area(samp(n), { c: 'c1', fo: 0.22 });
      a.line(samp(n), { c: 'c1', w: 2.6 });
      if (si === 0) a.line(L.sample(1 / 42.25, 1, 400, S.lim), { c: 'ink', w: 1.6, dash: '6 4' });
      if (si === 1 || si === 3) a.hline(0.01, { c: 'ink', w: 1.6, dash: '6 4' });
      if (si === 2) a.line(L.sample(X[0], X[1], 300, S.lim), { c: 'ink', w: 1.6, dash: '6 4' });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`\(\int f_m\) for \(m=1,\dots,40\) against \(\int\lim f_m\) (dashed). Drag the gold handle to change \(n\).`, tx`\(m=1,\dots,40\) の \(\int f_m\) と \(\int\lim f_m\)（破線）。金色のハンドルで \(n\) を変えられます。`));
      const YB = si === 0 ? 2.3 : 1.4;
      const b = L.fig(c2, { x: [0, 41], y: [-0.08, YB], aspect: 0.82, maxH: 340, xlabel: tx`\(m\)` });
      b.hline(S.Ilim, { c: 'ink', w: 1.6, dash: '6 4' });
      for (let m = 1; m <= 40; m++) {
        const I = S.I(m), on = m === n;
        if (Number.isFinite(I)) b.dot(m, I, { c: on ? 'hl' : 'c1', r: on ? 6 : 3.2 });
        else b.arrow([m, YB - 0.42], [m, YB - 0.04], { c: on ? 'hl' : 'c2', w: on ? 2.4 : 1.2 });
      }
      if (si === 1) b.text(40, YB - 0.42, tx`\(\int f_m=\infty\)`, { anchor: 'end', dy: 18, small: true, c: 'c2', layer: 'main' });
      b.text(40, S.Ilim, T(tx`\(\int\lim f_m=${S.Ilim}\)`, tx`\(\int\lim f_m=${S.Ilim}\)`), { anchor: 'end', dy: -7, small: true, layer: 'main' });
      b.handle(n, -0.04, { c: 'hl', axis: 'x', snap: 1, bounds: [1, 40, -0.04, -0.04], label: T('Index n', '添字 n'), onDrag: (m) => ctx.set('n', m) });
      L.legend(ctx.host, [{ c: 'c1', label: tx`\(f_n\)` }, { c: 'ink', dash: true, label: T(tx`the limit \(\lim f_n\) and its integral`, tx`極限 \(\lim f_n\) とその積分`) }].concat(S.g ? [{ kind: 'fill', c: 'c3', label: T(tx`dominating \(g=e^{-x}\), \(\int g=1\)`, tx`支配関数 \(g=e^{-x}\)、\(\int g=1\)`) }] : []).concat(si === 3 ? [{ c: 'c2', dash: true, label: T(tx`\(\sup_nf_n=\mathbf 1_{[1,\infty)}\), not integrable`, tx`\(\sup_nf_n=\mathbf 1_{[1,\infty)}\)（可積分でない）`) }] : []));
      const I = S.I(n), ok = si === 0 || si === 2;
      ctx.readout([
        { k: tx`\(\int f_{${n}}\)`, v: Number.isFinite(I) ? fmt(I, 5) : tx`\(\infty\)`, tone: 'key' },
        { k: tx`\(\int\lim f_n\)`, v: String(S.Ilim) },
        { k: tx`\(\lim\int f_n=\int\lim f_n\)`, v: ok ? T('yes', 'はい') : T('no', 'いいえ'), tone: ok ? 'good' : 'warn' },
        { k: T(tx`Fatou: \(\int\liminf f_n\le\liminf\int f_n\)`, tx`ファトゥ：\(\int\liminf f_n\le\liminf\int f_n\)`), v: tx`\(${S.Ilim}\le${si === 1 ? '\\infty' : S.Ilim + (si === 3 ? 1 : 0)}\)` },
      ], [T(tx`\(0\le f_1\le f_2\le\dots\), so the integrals \(2-1/n\) increase to \(\int x^{-1/2}=2\), even though the limit is unbounded.`, tx`\(0\le f_1\le f_2\le\dots\) なので、積分 \(2-1/n\) は増加して \(\int x^{-1/2}=2\) に近づきます。極限は有界でないにもかかわらずです。`),
        T(tx`The sequence decreases to \(0\), but every \(\int f_n=\infty\): the decreasing version of monotone convergence needs \(\int f_1<\infty\).`, tx`列は \(0\) へ減少しますが、どの \(\int f_n\) も \(\infty\) です。単調収束定理の減少版には \(\int f_1<\infty\) が必要です。`),
        T(tx`Not monotone, not positive, but \(|f_n|\le e^{-x}\) with \(\int e^{-x}=1\): dominated convergence gives \(\int f_n=\tfrac{n^2}{n^2+1}\to1\).`, tx`単調でも正でもありませんが、\(|f_n|\le e^{-x}\)、\(\int e^{-x}=1\) なので、優収束定理から \(\int f_n=\tfrac{n^2}{n^2+1}\to1\) です。`),
        T(tx`A unit bump walks off to infinity: \(f_n\to0\) everywhere but \(\int f_n=1\). Any \(g\ge f_n\) for all \(n\) is at least \(1\) on \([1,\infty)\), so not integrable; Fatou's inequality is strict.`, tx`単位の山が無限遠へ歩き去ります。いたるところで \(f_n\to0\) ですが \(\int f_n=1\) です。すべての \(n\) で \(g\ge f_n\) となる \(g\) は \([1,\infty)\) で \(1\) 以上なので可積分ではありません。ファトゥの不等式は真の不等号になります。`)][si]);
    },
  };

  /* ---------- 6. Fubini and Tonelli (3D) ---------- */
  const DEL = 0.02, ZC = [1.3, 0.3], CLIP = 3;
  const zOf = (fi, x, y) => ZC[fi] * Math.max(-CLIP, Math.min(CLIP, FUB[fi].f(x, y)));
  function slicePanel(host, fi, x0, y0) {
    host.replaceChildren();
    const F = FUB[fi], lo = fi ? -1.15 : 0, hi = fi ? 1.15 : 0.75;
    const g = L.fig(host, { x: [0, 1], y: [lo, hi], aspect: 0.86, maxH: 340, xlabel: tx`\(t\)` });
    g.hline(0, { c: 'ink', w: 1, op: 0.45, layer: 'under' });
    const A = L.sample(0, 1, 300, F.Fx), B = L.sample(0, 1, 300, F.Fy);
    g.area(A, { c: 'c1', fo: 0.16 }); g.area(B, { c: 'c2', fo: 0.16 });
    g.line(A, { c: 'c1', w: 2.4 }); g.line(B, { c: 'c2', w: 2.4 });
    g.dot(y0, F.Fx(y0), { c: 'c1', r: 6 }); g.dot(x0, F.Fy(x0), { c: 'c2', r: 6 });
    g.text(0.97, F.Fx(0.97), tx`\(y\mapsto\int_0^1f\,dx\)`, { anchor: 'end', dy: fi ? -12 : 22, small: true, c: 'c1', layer: 'main' });
    g.text(0.62, F.Fy(0.62), tx`\(x\mapsto\int_0^1f\,dy\)`, { anchor: 'end', dx: -8, dy: fi ? 22 : -12, small: true, c: 'c2', layer: 'main' });
  }
  D['mt-fubini'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, fi = Math.round(v.fn), x0 = v.x0, y0 = v.y0, F = FUB[fi];
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1, '');
        st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2, '');
        st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      L.setText(st.cap1, fi ? T(tx`\(z=\frac{x^2-y^2}{(x^2+y^2)^2}\) on \((0,1]^2\), clipped at \(z=\pm${CLIP}\) for display (it is unbounded near the origin). The blue curtain is the slice at \(y=${nm(y0, 2)}\), the orange one at \(x=${nm(x0, 2)}\); drag the gold handles.`, tx`\((0,1]^2\) 上の \(z=\frac{x^2-y^2}{(x^2+y^2)^2}\)。原点の近くで有界でないので、表示では \(z=\pm${CLIP}\) で切っています。青い幕は \(y=${nm(y0, 2)}\) での切り口、橙の幕は \(x=${nm(x0, 2)}\) での切り口です。金色のハンドルをドラッグできます。`)
        : T(tx`\(z=xe^{-xy}\ge0\) on \((0,1]^2\). The blue curtain is the slice at \(y=${nm(y0, 2)}\), whose area is \(\int_0^1f(x,y)\,dx\); the orange one is the slice at \(x=${nm(x0, 2)}\). Drag the gold handles.`, tx`\((0,1]^2\) 上の \(z=xe^{-xy}\ge0\)。青い幕は \(y=${nm(y0, 2)}\) での切り口で、その面積が \(\int_0^1f(x,y)\,dx\) です。橙の幕は \(x=${nm(x0, 2)}\) での切り口です。金色のハンドルをドラッグできます。`));
      L.setText(st.cap2, T('Slice areas as functions of the slice position. The two shaded areas are the two iterated integrals.', '切り口の面積を切り口の位置の関数として描いたもの。2つの塗られた面積が2つの累次積分です。'));
      slicePanel(st.g2, fi, x0, y0);
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', label: T(tx`integrate in \(x\) first: \(\int_0^1\big(\int_0^1f\,dx\big)dy\)`, tx`先に \(x\) で積分：\(\int_0^1\big(\int_0^1f\,dx\big)dy\)`) }, { c: 'c2', label: T(tx`integrate in \(y\) first: \(\int_0^1\big(\int_0^1f\,dy\big)dx\)`, tx`先に \(y\) で積分：\(\int_0^1\big(\int_0^1f\,dy\big)dx\)`) }]);
      ctx.readout([
        { k: tx`\(\int_0^1\big(\int_0^1f\,dx\big)dy\)`, v: fmt(F.Ix, 5), tone: 'key' },
        { k: tx`\(\int_0^1\big(\int_0^1f\,dy\big)dx\)`, v: fmt(F.Iy, 5), tone: fi ? 'warn' : 'key' },
        { k: tx`\(\iint|f|\)`, v: fi ? tx`\(\infty\)` : fmt(F.Ix, 5), tone: fi ? 'warn' : 'good' },
        { k: T(tx`slice areas at \(y=${nm(y0, 2)}\), \(x=${nm(x0, 2)}\)`, tx`\(y=${nm(y0, 2)}\)、\(x=${nm(x0, 2)}\) での切り口の面積`), v: `${fmt(F.Fx(y0), 4)}, ${fmt(F.Fy(x0), 4)}` },
      ], fi ? T(tx`Every slice is integrable, yet the iterated integrals are \(-\pi/4\) and \(\pi/4\). Fubini does not apply because \(\iint|f|=\infty\): in polar coordinates \(|f|=|\cos2\theta|/r^2\), and \(\int_0 dr/r\) diverges.`, tx`どの切り口も可積分なのに、累次積分は \(-\pi/4\) と \(\pi/4\) です。\(\iint|f|=\infty\) なのでフビニの定理は使えません。極座標では \(|f|=|\cos2\theta|/r^2\) で、\(\int_0 dr/r\) が発散します。`)
        : T(tx`\(f\ge0\), so Tonelli's theorem lets us integrate in either order: both give \(1/e\approx0.36788\), the volume under the surface.`, tx`\(f\ge0\) なので、トネリの定理によりどちらの順序で積分してもよく、どちらも曲面の下の体積 \(1/e\approx0.36788\) になります。`));
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.86, maxH: 470, camera: [2.3, -1.45, 1.8], target: [0.5, 0.5, 0.15], fov: 36,
        init(S) {
          st.flat = false; st.S = S;
          { const gs = []; for (let i = 0; i <= 10; i++) { const t = i / 10; gs.push([[t, 0, 0], [t, 1, 0]], [[0, t, 0], [1, t, 0]]); } S.lines(gs, { c: 'muted', opacity: 0.45, w: 1 }); }
          S.axes({ len: 1.15, neg: false, names: ['x', 'y', 'z'] });
          st.surf = S.surface((u, w) => [u, w, 0], { u: [DEL, 1], v: [DEL, 1], nu: 110, nv: 110, c: 'c3', rough: 0.4, coat: 0.3, wire: true, wireEvery: 11, opacity: 0.94 });
          st.cy = S.surface((u, w) => [u, 0.5, 0], { u: [DEL, 1], v: [0, 1], nu: 120, nv: 2, c: 'c1', opacity: 0.6, rough: 0.5 });
          st.cx = S.surface((u, w) => [0.5, u, 0], { u: [DEL, 1], v: [0, 1], nu: 120, nv: 2, c: 'c2', opacity: 0.6, rough: 0.5 });
          st.ey = S.tube([[0, 0, 0], [1, 0, 0]], { c: 'c1', r: 0.008 });
          st.ex = S.tube([[0, 0, 0], [1, 0, 0]], { c: 'c2', r: 0.008 });
          st.hy = S.handle([1.08, 0.5, 0], { c: 'hl', r: 0.035, plane: [[0, 0, 1], [0, 0, 0]], bounds: [1.08, 1.08, DEL, 1], onDrag: (q) => { const y = Math.round(L.clamp(q.y, 0.02, 1) * 100) / 100; ctx.set('y0', y); return [1.08, y, 0]; } });
          st.hx = S.handle([0.5, -0.08, 0], { c: 'hl', r: 0.035, plane: [[0, 0, 1], [0, 0, 0]], bounds: [DEL, 1, -0.08, -0.08], onDrag: (q) => { const x = Math.round(L.clamp(q.x, 0.02, 1) * 100) / 100; ctx.set('x0', x); return [x, -0.08, 0]; } });
        },
        update(S, vv) {
          const f2 = Math.round(vv.fn), X0 = vv.x0, Y0 = vv.y0;
          if (st.fi !== f2) {
            st.fi = f2;
            S.look(f2 ? [2.75, -1.95, 1.75] : [2.3, -1.45, 1.8], [0.5, 0.5, f2 ? 0 : 0.15], true);
            const zr = ZC[f2] * (f2 ? CLIP : 1);
            st.surf.update((u, w) => [u, w, zOf(f2, u, w)], (u, w, p) => (f2 ? S.cmap.div(p[2] / zr) : S.cmap.seq(p[2] / zr)));
          }
          st.cy.update((u, w) => [u, Y0, w * zOf(f2, u, Y0)]);
          st.cx.update((u, w) => [X0, u, w * zOf(f2, X0, u)]);
          st.ey.update(L.sample(DEL, 1, 120, (u) => [u, Y0, zOf(f2, u, Y0) + 0.004]));
          st.ex.update(L.sample(DEL, 1, 120, (u) => [X0, u, zOf(f2, X0, u) + 0.004]));
          st.hy.at([1.08, Y0, 0]); st.hx.at([X0, -0.08, 0]);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          L.setText(st.cap1, T(tx`The values of \(f\) as colors on \((0,1]^2\)${fi ? tx`, red positive and blue negative, clipped at \(\pm${CLIP}\)` : ''}. The blue line is the slice at \(y=${nm(y0, 2)}\), the orange line the slice at \(x=${nm(x0, 2)}\).`, tx`\((0,1]^2\) 上の \(f\) の値を色で表したもの${fi ? tx`（赤が正、青が負、\(\pm${CLIP}\) で切っています）` : ''}。青い線は \(y=${nm(y0, 2)}\) での切り口、橙の線は \(x=${nm(x0, 2)}\) での切り口です。`));
          const f = L.fig(st.v3, { x: [0, 1], y: [0, 1], equal: true, maxH: 380, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
          const zr = fi ? CLIP : 1;
          f.raster((x, y) => (x < DEL || y < DEL ? 0 : Math.max(-1, Math.min(1, FUB[fi].f(x, y) / zr)) ), { cmap: fi ? 'div' : 'seq' });
          f.hline(y0, { c: 'c1', w: 2 }); f.vline(x0, { c: 'c2', w: 2 });
        },
      });
    },
  };
})();
