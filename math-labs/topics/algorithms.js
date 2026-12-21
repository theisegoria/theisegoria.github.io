'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  // numbers inside TeX: ASCII minus, trimmed decimals
  const nt = (x, d = 3) => { if (!Number.isFinite(x)) return '\\infty'; const s = (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d); return s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s; };
  const big = (x) => (x < 1e6 ? String(Math.round(x)) : (() => { const e = Math.floor(Math.log10(x)), m = x / 10 ** e; return `${m.toFixed(2)}\\times10^{${e}}`; })());

  /* ---------------- models (no DOM) ---------------- */
  // Divide and conquer: T(n) = a T(n/b) + n^d with T(1) = 1, n = b^k. Level j does a^j (n/b^j)^d work; the leaves a^k.
  const PRESETS = [{ a: 2, b: 2, d: 1 }, { a: 3, b: 2, d: 1 }, { a: 7, b: 2, d: 2 }, { a: 1, b: 2, d: 0 }];
  function levelWork(a, b, d, k) { return Array.from({ length: k + 1 }, (_, j) => (j < k ? a ** j * b ** ((k - j) * d) : a ** k)); }
  function masterTotal(a, b, d, k) { return levelWork(a, b, d, k).reduce((s, w) => s + w, 0); }
  function recursive(a, b, d, k) { return k === 0 ? 1 : a * recursive(a, b, d, k - 1) + b ** (k * d); }
  function classify(a, b, d) {
    const crit = Math.log(a) / Math.log(b), kase = Math.abs(d - crit) < 1e-9 ? 2 : d < crit ? 1 : 3;
    return { crit, kase, ratio: a / b ** d };
  }
  // the growth predicted by the master theorem, evaluated at n = b^k
  function masterBound(a, b, d, k) { const C = classify(a, b, d), n = b ** k; return C.kase === 1 ? n ** C.crit : C.kase === 2 ? n ** d * Math.max(1, k) : n ** d; }

  // Edit distance (insert and delete cost 1, substitution cost sub) with a traceback
  function editTable(s, t, sub = 1) {
    const m = s.length, n = t.length, Dm = Array.from({ length: m + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) Dm[i][j] = Math.min(Dm[i - 1][j] + 1, Dm[i][j - 1] + 1, Dm[i - 1][j - 1] + (s[i - 1] === t[j - 1] ? 0 : sub));
    const path = [[m, n]], ops = [];
    let i = m, j = n;
    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && Dm[i][j] === Dm[i - 1][j - 1] + (s[i - 1] === t[j - 1] ? 0 : sub)) { ops.push(s[i - 1] === t[j - 1] ? 'M' : 'S'); i--; j--; }
      else if (i > 0 && Dm[i][j] === Dm[i - 1][j] + 1) { ops.push('D'); i--; }
      else { ops.push('I'); j--; }
      path.push([i, j]);
    }
    return { D: Dm, path: path.reverse(), ops: ops.reverse(), value: Dm[m][n] };
  }
  function lcs(s, t) {
    const m = s.length, n = t.length, Cm = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) Cm[i][j] = s[i - 1] === t[j - 1] ? Cm[i - 1][j - 1] + 1 : Math.max(Cm[i - 1][j], Cm[i][j - 1]);
    return Cm[m][n];
  }
  const PAIRS = [['kitten', 'sitting'], ['sunday', 'saturday'], ['intention', 'execution'], ['algorithm', 'altruistic']];

  // 0/1 knapsack: K[i][w] = max(K[i-1][w], K[i-1][w - w_i] + v_i), with the chosen items by traceback
  const ITEMS = [{ w: 1, v: 1 }, { w: 3, v: 4 }, { w: 4, v: 5 }, { w: 5, v: 7 }, { w: 2, v: 3 }];
  function knapsack(items, W) {
    const n = items.length, K = Array.from({ length: n + 1 }, () => Array(W + 1).fill(0));
    for (let i = 1; i <= n; i++) for (let w = 0; w <= W; w++) {
      K[i][w] = K[i - 1][w];
      if (items[i - 1].w <= w) K[i][w] = Math.max(K[i][w], K[i - 1][w - items[i - 1].w] + items[i - 1].v);
    }
    const take = [], path = [[n, W]];
    let w = W;
    for (let i = n; i >= 1; i--) { if (K[i][w] !== K[i - 1][w]) { take.push(i); w -= items[i - 1].w; } path.push([i - 1, w]); }
    return { K, take: take.reverse(), path: path.reverse(), value: K[n][W] };
  }
  function greedyRatio(items, W) {
    const ord = items.map((it, i) => i).sort((p, q) => items[q].v / items[q].w - items[p].v / items[p].w || p - q);
    let cap = W, val = 0; for (const i of ord) if (items[i].w <= cap) { cap -= items[i].w; val += items[i].v; }
    return val;
  }

  // Randomized quicksort on distinct keys; counts key comparisons (n - 1 per partition) and records compared pairs
  function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function permutation(n, r) { const a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function quicksort(input, pivotRule, r, wantPairs) {
    let comps = 0, depth = 0; const pairs = [];
    const stack = [[input, 0]];
    while (stack.length) {
      const [a, dep] = stack.pop();
      if (dep > depth) depth = dep;
      if (a.length < 2) continue;
      const pi = pivotRule === 0 ? Math.floor(r() * a.length) : 0, p = a[pi], lo = [], hi = [];
      for (let i = 0; i < a.length; i++) { if (i === pi) continue; comps++; if (wantPairs) pairs.push([p, a[i]]); (a[i] < p ? lo : hi).push(a[i]); }
      stack.push([hi, dep + 1], [lo, dep + 1]);
    }
    return { comps, depth, pairs };
  }
  const harmonic = (n) => { let h = 0; for (let k = 1; k <= n; k++) h += 1 / k; return h; };
  const expectedComparisons = (n) => (n < 1 ? 0 : 2 * (n + 1) * harmonic(n) - 4 * n);
  function expectedRecurrence(N) { const C = [0, 0]; let S = 0; for (let n = 2; n <= N; n++) { S += C[n - 1]; C.push(n - 1 + (2 / n) * S); } return C; }
  const log2Factorial = (n) => { let s = 0; for (let k = 2; k <= n; k++) s += Math.log2(k); return s; };
  function runOnce(n, input, pivot, run, wantPairs) {
    const a = input === 0 ? permutation(n, rng(7919 * run + 11)) : Array.from({ length: n }, (_, i) => i);
    return quicksort(a, pivot, rng(104729 * run + 3), wantPairs);
  }
  function trials(n, input, pivot, R = 400) {
    const out = [];
    for (let k = 1; k <= R; k++) out.push(runOnce(n, input, pivot, 1000 + k, false).comps);
    const mean = out.reduce((s, x) => s + x, 0) / R, sd = Math.sqrt(out.reduce((s, x) => s + (x - mean) ** 2, 0) / (R - 1));
    return { out, mean, sd };
  }
  const M = { PRESETS, levelWork, masterTotal, recursive, classify, masterBound, editTable, lcs, PAIRS, ITEMS, knapsack, greedyRatio, rng, permutation, quicksort, harmonic, expectedComparisons, expectedRecurrence, log2Factorial, runOnce, trials };
  (window.LabModels = window.LabModels || {}).algorithms = M;

  /* ================= 1. the master theorem as a recursion tree ================= */
  const REC_NAME = [T('merge sort', 'マージソート'), T('Karatsuba multiplication', 'カラツバ乗算'), T('Strassen multiplication', 'シュトラッセン乗算'), T('binary search', '二分探索'), T('your recurrence', 'あなたの漸化式')];
  D['algo-master'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const P = v.rec < 4 ? PRESETS[v.rec] : { a: v.a, b: v.b, d: v.d }, { a, b, d } = P;
      const k = Math.max(1, Math.min(v.k, b === 2 ? 12 : b === 3 ? 8 : 6)), n = b ** k;
      const aT = a === 1 ? '' : String(a), dT = d === 1 ? '' : `^{${nt(d, 1)}}`;
      const W = levelWork(a, b, d, k), tot = W.reduce((s, w) => s + w, 0), C = classify(a, b, d), wmax = Math.max(...W);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cp1 = L.h('p', 'lab-cap', c1), h1 = L.h('div', '', c1), cp2 = L.h('p', 'lab-cap', c2), h2 = L.h('div', '', c2), ah = L.h('div', '', ctx.host);
      L.setText(cp1, T(tx`The recursion tree of \(T(n)=${aT}\,T(n/${b})+n${dT}\) for \(n=${b}^{${k}}=${big(n)}\). Row \(j\) holds \(${a}^j\) subproblems of size \(n/${b}^j\); its shade is the work done on that row.`, tx`\(n=${b}^{${k}}=${big(n)}\) のときの \(T(n)=${aT}\,T(n/${b})+n${dT}\) の再帰木です。\(j\) 段目には大きさ \(n/${b}^j\) の部分問題が \(${a}^j\) 個あり、色の濃さはその段の仕事量です。`));
      L.setText(cp2, T(tx`Work on each row, \(a^j(n/b^j)^d=n^d\,r^j\) with \(r=a/b^d=${nt(C.ratio, 3)}\): the rows form a geometric series, and \(r\) decides which end dominates the sum.`, tx`各段の仕事量 \(a^j(n/b^j)^d=n^d\,r^j\) です（\(r=a/b^d=${nt(C.ratio, 3)}\)）。段ごとの仕事量は等比数列をなし、\(r\) が和のどちらの端が支配的かを決めます。`));
      const draw = (u) => {
        h1.replaceChildren(); h2.replaceChildren();
        const f = L.fig(h1, { x: [0, 1], y: [-k - 0.55, 0.55], axes: false, grid: false, aspect: Math.min(1.25, 0.32 + 0.085 * k), maxH: 440 });
        for (let j = 0; j <= k && j < u; j++) {
          const cnt = a ** j, sh = 0.12 + 0.7 * (W[j] / wmax), size = n / b ** j;
          if (cnt <= 32) {
            const w = 1 / cnt, bw = Math.max(0.006, w * (cnt > 12 ? 0.7 : 0.84));
            for (let q = 0; q < cnt; q++) {
              const cx = (q + 0.5) * w;
              if (j > 0 && a ** (j - 1) <= 32) { const pw = 1 / a ** (j - 1), px = (Math.floor(q / a) + 0.5) * pw; f.seg([px, -j + 1 - 0.27], [cx, -j + 0.27], { c: 'muted', w: 0.9, op: 0.7 }); }
              f.rect(cx - bw / 2, -j - 0.25, bw, 0.5, { c: 'c2', fill: 'c2', fo: sh, w: 1 });
              if (cnt <= 8) f.text(cx, -j, big(size), { anchor: 'middle', dy: 4, small: true, layer: 'main' });
            }
          } else {
            f.rect(0.01, -j - 0.25, 0.98, 0.5, { c: 'c2', fill: 'c2', fo: sh, w: 1 });
            f.text(0.5, -j, j === k ? T(tx`\(${a}^{${j}}=${big(cnt)}\) leaves`, tx`葉 \(${a}^{${j}}=${big(cnt)}\) 個`) : T(tx`\(${a}^{${j}}=${big(cnt)}\) subproblems of size \(${big(size)}\)`, tx`大きさ \(${big(size)}\) の部分問題 \(${a}^{${j}}=${big(cnt)}\) 個`), { anchor: 'middle', dy: 4, small: true, layer: 'main' });
          }
        }
        const share = W.map((w) => (100 * w) / tot), smax = Math.max(...share);
        const g = L.fig(h2, { x: [-0.7, k + 0.7], y: [0, smax * 1.18], aspect: 0.8, maxH: 380, xlabel: T(tx`row \(j\)`, tx`段 \(j\)`), ylabel: T('share of the total work (%)', '全体の仕事に占める割合（%）'), ticksX: L.seq(k + 1, (j) => [j, k > 8 && j % 2 ? '' : String(j)]) });
        const flat = W.filter((w) => w > wmax * 0.999).length > 1;
        share.forEach((s, j) => { if (j < u) { const top = !flat && W[j] === wmax; g.rect(j - 0.34, 0, 0.68, s, { c: top ? 'c2' : 'c1', fill: top ? 'c2' : 'c1', fo: 0.55, w: 1 }); } });
        g.hline(share[0], { c: 'c3', dash: '5 4', w: 1.3 });
        g.text(k / 2, share[0], T(tx`root \(n^d\)`, tx`根 \(n^d\)`), { anchor: 'middle', dy: -6, small: true, c: 'c3', layer: 'main' });
      };
      ctx.state.anim = L.animator(ah, (dt, t, lab) => {
        const u = Math.min(k + 1, t * 1.6); draw(u);
        lab.textContent = T(`row ${Math.min(k, Math.floor(u))} of ${k}`, `${Math.min(k, Math.floor(u))} / ${k} 段`);
        return u < k + 1;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Grow the tree', '木を育てる') });
      L.legend(ctx.host, [{ c: 'c2', kind: 'fill', label: T('subproblems (darker = more work on the row)', '部分問題（濃いほどその段の仕事が多い）') }, { c: 'c1', kind: 'fill', label: T('work per row', '段ごとの仕事量') }, { c: 'c3', dash: true, label: T(tx`root work \(n^d\)`, tx`根の仕事量 \(n^d\)`) }]);
      const bound = [tx`n^{\log_{${b}}${a}}=n^{${nt(C.crit, 3)}}`, d === 0 ? tx`\log n` : tx`n^{${nt(d, 1)}}\log n`, d === 0 ? tx`1` : tx`n^{${nt(d, 1)}}`][C.kase - 1];
      const verdict = [T('leaves dominate', '葉が支配的'), T('every row equal', 'どの段も等しい'), T('root dominates', '根が支配的')][C.kase - 1];
      ctx.readout([
        { k: T('recurrence', '漸化式'), v: REC_NAME[v.rec] },
        { k: T(tx`critical exponent \(\log_b a\) against \(d\)`, tx`臨界指数 \(\log_b a\) と \(d\)`), v: tx`\(${nt(C.crit, 3)}\) vs \(${nt(d, 1)}\)` },
        { k: T(tx`ratio \(r=a/b^d\)`, tx`比 \(r=a/b^d\)`), v: tx`\(${nt(C.ratio, 3)}\)`, tone: 'key' },
        { k: T('case', '場合'), v: `${C.kase}: ${verdict}`, tone: 'key' },
        { k: T(tx`growth \(T(n)=\Theta(\cdot)\)`, tx`増え方 \(T(n)=\Theta(\cdot)\)`), v: tx`\(${bound}\)`, tone: 'good' },
        { k: T(tx`exact \(T(${big(n)})\)`, tx`厳密な \(T(${big(n)})\)`), v: tx`\(${big(tot)}\)` },
        { k: T('largest row share', '最大の段の割合'), v: `${(100 * wmax / tot).toFixed(1)}%` },
      ], v.rec < 4 ? T('Choose Custom to set a, b and d with the sliders.', 'a、b、d をスライダーで決めるには「カスタム」を選んでください。') : T(tx`At \(d=\log_b a\) every row costs \(n^d\) and there are \(\log_b n+1\) rows; move \(d\) to either side and the series becomes geometric, so one end of the tree carries a fixed fraction of the total.`, tx`\(d=\log_b a\) のときはどの段も \(n^d\) で、段は \(\log_b n+1\) 個あります。\(d\) をどちらかにずらすと級数は等比的になり、木の一方の端が全体の一定割合を担います。`));
    },
  };

  /* ================= 2. dynamic programming tables ================= */
  D['algo-dp'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const edit = v.mode === 0;
      let R, rows, cols, rowLab, colLab, val, rec;
      if (edit) {
        const [s, t] = PAIRS[v.pair], sub = v.sub === 0 ? 1 : 2;
        R = editTable(s, t, sub); rows = s.length + 1; cols = t.length + 1;
        rowLab = (i) => (i === 0 ? tx`\(\varepsilon\)` : s[i - 1]); colLab = (j) => (j === 0 ? tx`\(\varepsilon\)` : t[j - 1]);
        val = (i, j) => R.D[i][j];
        rec = (i, j) => {
          if (i === 0 || j === 0) return { pre: i === 0 && j === 0 ? [] : [i === 0 ? [0, j - 1] : [i - 1, 0]], eq: tx`D_{${i},${j}}=${i + j}\ \text{(${T('boundary', '境界')})}` };
          const same = s[i - 1] === t[j - 1], cs = same ? 0 : sub;
          return { pre: [[i - 1, j - 1], [i - 1, j], [i, j - 1]], eq: tx`D_{${i},${j}}=\min(${R.D[i - 1][j - 1]}+${cs},\ ${R.D[i - 1][j]}+1,\ ${R.D[i][j - 1]}+1)=${R.D[i][j]}` };
        };
      } else {
        const Wc = v.cap; R = knapsack(ITEMS, Wc); rows = ITEMS.length + 1; cols = Wc + 1;
        rowLab = (i) => tx`\(${i}\)`; colLab = (j) => String(j);
        val = (i, j) => R.K[i][j];
        rec = (i, j) => {
          if (i === 0) return { pre: [], eq: tx`K_{0,${j}}=0` };
          const it = ITEMS[i - 1], fits = it.w <= j;
          return { pre: fits ? [[i - 1, j], [i - 1, j - it.w]] : [[i - 1, j]], eq: fits ? tx`K_{${i},${j}}=\max(${R.K[i - 1][j]},\ ${R.K[i - 1][j - it.w]}+${it.v})=${R.K[i][j]}` : tx`K_{${i},${j}}=K_{${i - 1},${j}}=${R.K[i][j]}\ (w_{${i}}=${it.w}>${j})` };
        };
      }
      const key = `${v.mode}|${v.pair}|${v.sub}|${v.cap}`;
      if (st.key !== key) { st.key = key; st.cell = [rows - 1, cols - 1]; }
      const cell = [Math.min(rows - 1, st.cell[0]), Math.min(cols - 1, st.cell[1])];
      const onPath = new Set(R.path.map(([i, j]) => `${i},${j}`)), total = rows * cols;
      L.h('p', 'lab-cap', ctx.host, edit
        ? T(tx`Edit distance from "${PAIRS[v.pair][0]}" (rows) to "${PAIRS[v.pair][1]}" (columns). Cell \((i,j)\) holds the cheapest way to turn the first \(i\) letters into the first \(j\): delete (from above), insert (from the left) or match or substitute (diagonal). The orange cells are the traceback, one optimal alignment. Drag the gold cursor to see how any cell is computed.`, tx`"${PAIRS[v.pair][0]}"（行）から "${PAIRS[v.pair][1]}"（列）への編集距離です。セル \((i,j)\) には、最初の \(i\) 文字を最初の \(j\) 文字に変える最も安い方法の費用が入ります。削除（上から）、挿入（左から）、一致または置換（斜め）のいずれかです。橙のセルはトレースバックで、最適な整列の一つです。金色のカーソルをドラッグすると、どのセルの計算も確かめられます。`)
        : T(tx`The 0/1 knapsack with five items (weight, value): \((1,1),(3,4),(4,5),(5,7),(2,3)\). Cell \((i,w)\) holds the best value using items \(1..i\) within capacity \(w\): skip item \(i\) (from above) or take it (from \(w_i\) columns to the left, one row up). The orange cells trace back the optimal choice. Drag the gold cursor.`, tx`五つの品物（重さ、価値）\((1,1),(3,4),(4,5),(5,7),(2,3)\) の 0/1 ナップサック問題です。セル \((i,w)\) には、容量 \(w\) 以内で品物 \(1..i\) を使ったときの最大の価値が入ります。品物 \(i\) を入れない（上から）か、入れる（一段上で \(w_i\) 列左から）かです。橙のセルは最適な選び方をたどったものです。金色のカーソルをドラッグしてください。`));
      const host = L.h('div', '', ctx.host), ah = L.h('div', '', ctx.host);
      const draw = (u) => {
        host.replaceChildren();
        const f = L.fig(host, { x: [0, cols + 1], y: [-rows - 1, 0], equal: true, axes: false, grid: false, maxH: 470 });
        const X = (j) => j + 1.5, Y = (i) => -(i + 1.5), done = u >= total;
        for (let j = 0; j < cols; j++) f.text(X(j), -0.5, colLab(j), { anchor: 'middle', dy: 4, small: true, c: 'muted', layer: 'main' });
        for (let i = 0; i < rows; i++) f.text(0.5, Y(i), rowLab(i), { anchor: 'middle', dy: 4, small: true, c: 'muted', layer: 'main' });
        const rc = rec(cell[0], cell[1]), pre = new Set(rc.pre.map(([i, j]) => `${i},${j}`));
        for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
          const idx = i * cols + j, shown = idx < u, path = done && onPath.has(`${i},${j}`);
          f.rect(j + 1.04, -(i + 1.96), 0.92, 0.92, { c: 'muted', w: 0.6, fill: path ? 'c2' : shown ? 'c1' : 'plate', fo: path ? 0.42 : shown ? 0.1 : 1 });
          if (done && pre.has(`${i},${j}`)) f.rect(j + 1.08, -(i + 1.92), 0.84, 0.84, { c: 'c3', w: 2.4, fill: 'c3', fo: 0.18 });
          if (shown) f.text(X(j), Y(i), String(val(i, j)), { anchor: 'middle', dy: 4, small: cols > 11, layer: 'main' });
        }
        if (!done) { const i = Math.floor(u / cols), j = Math.floor(u) % cols; if (i < rows) f.rect(j + 1.04, -(i + 1.96), 0.92, 0.92, { c: 'hl', w: 2.6 }); }
        else {
          const o = 0.3;
          f.rect(cell[1] + 1.04, -(cell[0] + 1.96), 0.92, 0.92, { c: 'hl', w: 2.6 });
          f.handle(X(cell[1]) + o, Y(cell[0]) - o, { c: 'hl', label: T('cell', 'セル'), bounds: [X(0) + o, X(cols - 1) + o, Y(rows - 1) - o, Y(0) - o], onDrag: (x, y) => { st.cell = [L.clamp(Math.round(-(y + o) - 1.5), 0, rows - 1), L.clamp(Math.round(x - o - 1.5), 0, cols - 1)]; ctx.redraw(); } });
        }
        return rc;
      };
      st.anim = L.animator(ah, (dt, t, lab) => {
        const u = Math.min(total, t * 9); draw(u);
        lab.textContent = u >= total ? T('table complete', '表が完成') : T(`cell ${Math.floor(u) + 1} of ${total}`, `${Math.floor(u) + 1} / ${total} セル`);
        return u < total;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Fill the table', '表を埋める') });
      const rc = rec(cell[0], cell[1]);
      L.legend(ctx.host, [{ c: 'c1', kind: 'fill', label: T('computed cell', '計算済みのセル') }, { c: 'c2', kind: 'fill', label: T('traceback of an optimal solution', '最適解のトレースバック') }, { c: 'c3', kind: 'fill', label: T('cells the cursor cell reads', 'カーソルのセルが参照するセル') }]);
      const OPS = { M: T('match', '一致'), S: T('substitute', '置換'), D: T('delete', '削除'), I: T('insert', '挿入') };
      ctx.readout(edit ? [
        { k: T('edit distance', '編集距離'), v: tx`\(${R.value}\)`, tone: 'key' },
        { k: T('cursor cell', 'カーソルのセル'), v: tx`\(${rc.eq}\)` },
        { k: T('alignment', '整列'), v: R.ops.map((o) => OPS[o]).filter((_, i) => R.ops[i] !== 'M').join(', ') || T('identical', '同一') },
        { k: T('longest common subsequence', '最長共通部分列'), v: tx`\(${lcs(...PAIRS[v.pair])}\)` },
        { k: T('cells, each O(1)', 'セル数（各 O(1)）'), v: tx`\(${rows}\times${cols}=${total}\)` },
      ] : [
        { k: T('best value', '最大の価値'), v: tx`\(${R.value}\)`, tone: 'key' },
        { k: T('items taken', '選んだ品物'), v: R.take.length ? tx`\(\{${R.take.join(',')}\}\)` : T('none', 'なし') },
        { k: T('cursor cell', 'カーソルのセル'), v: tx`\(${rc.eq}\)` },
        { k: T('greedy by value per weight', '重さあたりの価値で貪欲に選ぶ'), v: tx`\(${greedyRatio(ITEMS, v.cap)}\)`, tone: greedyRatio(ITEMS, v.cap) < R.value ? 'warn' : 'good' },
        { k: T('cells, each O(1)', 'セル数（各 O(1)）'), v: tx`\(${rows}\times${cols}=${total}\)` },
      ], edit ? (v.sub === 1 ? T(tx`With substitution priced at 2 it never beats a deletion plus an insertion, so the distance is \(m+n-2\,\mathrm{LCS}\).`, tx`置換の費用が 2 だと削除と挿入の組に勝てないので、距離は \(m+n-2\,\mathrm{LCS}\) になります。`) : T('Every cell depends only on three earlier cells, so the whole table costs time proportional to its area, and the traceback recovers one optimal sequence of edits.', 'どのセルも先に計算した三つのセルだけで決まるので、表全体の手間は面積に比例し、トレースバックで最適な編集の列が一つ得られます。'))
        : T('The table has one column per unit of capacity, so the running time O(nW) is polynomial in W but exponential in the number of digits of W: knapsack is NP-hard, and this is a pseudo-polynomial algorithm.', '容量 1 単位ごとに列が一つあるので、実行時間 O(nW) は W については多項式ですが、W の桁数については指数的です。ナップサック問題は NP 困難で、これは擬多項式時間のアルゴリズムです。'));
    },
  };

  /* ================= 3. randomized quicksort ================= */
  const trialCache = new Map();
  const trialsCached = (n, input, pivot) => { const key = `${n}|${input}|${pivot}`; if (!trialCache.has(key)) { if (trialCache.size > 60) trialCache.clear(); trialCache.set(key, trials(n, input, pivot)); } return trialCache.get(key); };
  D['algo-quicksort'] = {
    render(ctx, v) {
      const n = v.n, one = runOnce(n, v.input, v.pivot, v.run, true), TR = trialsCached(n, v.input, v.pivot);
      const Ec = expectedComparisons(n), worst = (n * (n - 1)) / 2, lb = log2Factorial(n);
      const comp = new Uint8Array(n * n); for (const [p, q] of one.pairs) { comp[Math.min(p, q) * n + Math.max(p, q)] = 1; }
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cp1 = L.h('p', 'lab-cap', c1), h1 = L.h('div', '', c1), cp2 = L.h('p', 'lab-cap', c2), h2 = L.h('div', '', c2);
      L.setText(cp1, T(tx`Which pairs of keys were compared. Above the diagonal: this run, a filled cell for each pair of ranks \(i<j\) that met. Below: the probability \(2/(j-i+1)\) that they meet, which is the whole proof. Two keys are compared exactly when one of them is the first pivot chosen among the keys from \(i\) to \(j\).`, tx`どのキーの組が比べられたかを示します。対角線の上は今回の実行で、出会った順位の組 \(i<j\) のセルを塗っています。下は二つが出会う確率 \(2/(j-i+1)\) で、これが証明のすべてです。二つのキーが比べられるのは、\(i\) から \(j\) までのキーの中で最初に軸に選ばれるのがそのどちらかであるときちょうどです。`));
      L.setText(cp2, T(tx`Comparisons over 400 independent runs at \(n=${n}\). The teal line is the exact mean \(2(n+1)H_n-4n\), the gold line this run.`, tx`\(n=${n}\) での独立な 400 回の実行の比較回数です。青緑の線は厳密な平均 \(2(n+1)H_n-4n\)、金色の線は今回の実行です。`));
      // pair matrix
      const f = L.fig(h1, { x: [0, n], y: [0, n], equal: true, axes: false, grid: false, maxH: 360 });
      f.raster((x, y) => {
        const i = Math.floor(x), j = Math.floor(n - y);
        if (i < 0 || j < 0 || i >= n || j >= n) return 0;
        if (i === j) return 0.5;
        return j < i ? (comp[j * n + i] ? 0.95 : 0.02) : 2 / (j - i + 1);
      }, { cmap: 'seq', pixel: true, res: Math.max(1, Math.floor(360 / n)) });
      f.seg([0, n], [n, 0], { c: 'ink', w: 1, op: 0.6 });
      f.text(n * 0.97, n * 0.94, T('this run', '今回の実行'), { anchor: 'end', small: true, c: 'ink', layer: 'main' });
      f.text(n * 0.03, n * 0.05, tx`\(2/(j-i+1)\)`, { anchor: 'start', small: true, c: 'ink', layer: 'main' });
      // histogram of comparison counts
      const lo = Math.min(...TR.out, one.comps), hi = Math.max(...TR.out, one.comps), single = hi === lo, span = Math.max(1, hi - lo), nb = single ? 1 : Math.min(28, span);
      const bw = single ? 1 : span / nb, counts = Array(nb).fill(0);
      TR.out.forEach((c) => { counts[Math.min(nb - 1, Math.floor((c - lo) / bw))]++; });
      const x0 = single ? lo - 5 : lo - 0.08 * span - 0.5, x1 = single ? lo + 5 : hi + 0.08 * span + 0.5, cmax = Math.max(...counts);
      const g = L.fig(h2, { x: [x0, x1], y: [0, cmax * 1.18], aspect: 0.82, maxH: 360, xlabel: T('comparisons', '比較回数'), ylabel: T('runs', '実行回数'), ...(single ? { ticksX: [[lo - 4, String(lo - 4)], [lo, String(lo)], [lo + 4, String(lo + 4)]] } : {}) });
      counts.forEach((cn, b) => { if (cn) g.rect(single ? lo - 0.5 : lo + b * bw, 0, Math.max(bw, 0.6), cn, { c: 'c1', fill: 'c1', fo: 0.45, w: 0.8 }); });
      if (Ec > x0 && Ec < x1) g.vline(Ec, { c: 'c3', w: 2, dash: '5 4' }); g.vline(one.comps, { c: 'hl', w: 2.4 });
      // growth with n, full width
      const cg = L.h('p', 'lab-cap', ctx.host), h3 = L.h('div', '', ctx.host);
      L.setText(cg, T(tx`Expected comparisons against \(n\): the exact mean, its leading term \(2n\ln n\approx1.39\,n\log_2n\), the information bound \(\log_2 n!\) that no comparison sort can beat, and the worst case \(n(n-1)/2\) of a pivot that is always the smallest key.`, tx`比較回数の期待値を \(n\) に対して描いています。厳密な平均、その主要項 \(2n\ln n\approx1.39\,n\log_2n\)、どの比較ソートも下回れない情報量の下界 \(\log_2 n!\)、そして軸がいつも最小のキーになるときの最悪の場合 \(n(n-1)/2\) です。`));
      const NX = 256, YM = 1.25 * expectedComparisons(NX);
      const k = L.fig(h3, { x: [0, NX], y: [0, YM], aspect: 0.42, maxH: 300, xlabel: tx`\(n\)`, ylabel: T('comparisons', '比較回数') });
      k.line(L.seq(NX - 1, (i) => [i + 2, expectedComparisons(i + 2)]), { c: 'c3', w: 2.4 });
      k.line(L.sample(2, NX, 128, (x) => [x, 2 * x * Math.log(x)]), { c: 'c4', w: 1.6, dash: '6 4' });
      k.line(L.sample(2, NX, 128, (x) => [x, log2Factorial(Math.round(x))]), { c: 'c1', w: 1.6, dash: '2 3' });
      k.line(L.sample(2, Math.sqrt(2 * YM) + 0.5, 60, (x) => [x, (x * (x - 1)) / 2]).filter((p) => p[1] <= YM), { c: 'c2', w: 2 });
      k.dot(n, TR.mean, { c: 'c1', r: 5, hollow: true });
      k.dot(n, one.comps <= YM ? one.comps : YM, { c: 'hl', r: 6 });
      L.legend(ctx.host, [{ c: 'c3', label: T(tx`exact mean \(2(n+1)H_n-4n\)`, tx`厳密な平均 \(2(n+1)H_n-4n\)`) }, { c: 'c4', dash: true, label: tx`\(2n\ln n\)` }, { c: 'c1', dash: true, label: T(tx`lower bound \(\log_2 n!\)`, tx`下界 \(\log_2 n!\)`) }, { c: 'c2', label: T(tx`worst case \(n(n-1)/2\)`, tx`最悪の場合 \(n(n-1)/2\)`) }, { c: 'hl', kind: 'dot', label: T('this run', '今回の実行') }]);
      const bad = v.input === 1 && v.pivot === 1;
      ctx.readout([
        { k: T('comparisons this run', '今回の比較回数'), v: tx`\(${one.comps}\)`, tone: 'key' },
        { k: T(tx`exact mean \(2(n+1)H_n-4n\)`, tx`厳密な平均 \(2(n+1)H_n-4n\)`), v: tx`\(${nt(Ec, 1)}\)`, tone: 'key' },
        { k: T('mean and spread of 400 runs', '400 回の平均とばらつき'), v: tx`\(${nt(TR.mean, 1)}\pm${nt(TR.sd, 1)}\)` },
        { k: T(tx`\(2n\ln n\); \(\log_2 n!\)`, tx`\(2n\ln n\)、\(\log_2 n!\)`), v: tx`\(${nt(2 * n * Math.log(n), 1)}\); \(${nt(lb, 1)}\)` },
        { k: T(tx`worst case \(n(n-1)/2\)`, tx`最悪の場合 \(n(n-1)/2\)`), v: tx`\(${worst}\)`, tone: bad ? 'warn' : undefined },
        { k: T('recursion depth this run', '今回の再帰の深さ'), v: tx`\(${one.depth}\)` },
      ], bad ? T('A sorted input with the first key as pivot splits off one key per round: every partition is as lopsided as possible and quicksort becomes quadratic. Random pivots make every input look random.', '整列済みの入力で先頭のキーを軸にすると、毎回キーが一つしか切り離されません。どの分割も最大限に偏り、クイックソートは 2 乗の時間になります。軸を無作為に選べば、どんな入力も無作為な入力のように振る舞います。') : T(tx`Summing \(2/(j-i+1)\) over all pairs gives the mean exactly. The spread is only a few percent of the mean and shrinks relative to it as \(n\) grows, so a slow run is rare.`, tx`すべての組について \(2/(j-i+1)\) を足すと平均がちょうど得られます。ばらつきは平均の数パーセントにすぎず、\(n\) が大きくなるにつれて相対的に小さくなるので、遅い実行はまれです。`));
    },
  };
})();
