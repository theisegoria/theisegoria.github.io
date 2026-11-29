'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const LOG2 = Math.log10(2);
  // a number as TeX: an integer below a million is written out, anything else with three significant figures
  const sci = (x) => {
    if (!Number.isFinite(x)) return tx`\infty`;
    if (x === 0) return '0';
    if (Number.isInteger(x) && Math.abs(x) < 1e6) return String(x).replace(/\B(?=(\d{3})+(?!\d))/g, '{,}');
    const a = Math.abs(x); if (a >= 1e-3 && a < 1e4) return String(Number(x.toPrecision(3)));
    const [m, e] = x.toExponential(2).split('e'); return Number(m) === 1 ? tx`10^{${Number(e)}}` : tx`${Number(m)}\times10^{${Number(e)}}`;
  };
  const sciLog = (lg) => (lg < 6 ? sci(Math.floor(10 ** lg + 1e-9)) : (() => { const e = Math.floor(lg), m = 10 ** (lg - e); return tx`${m.toFixed(2)}\times10^{${e}}`; })());

  /* ---------------- models (no DOM) ----------------
   * 1. Operation counts of six running times, as log10 so that n! and 2^n stay finite; nMax(k, L) is the largest
   *    integer n whose count is at most 10^L.
   * 2. Random 3-SAT: m clauses, each on three distinct variables chosen uniformly with independent random signs.
   *    DPLL = unit propagation to a fixed point, then branch on a literal of a shortest unsatisfied clause (true
   *    first), with chronological backtracking. Cost = number of search nodes (calls). A cell of the sweep solves
   *    TRIALS seeded formulas at (n, alpha), so every reader sees the same numbers.
   * 3. 3-colouring as SAT: variables x_{v,c}; clauses (x_v1 v x_v2 v x_v3), (~x_vi v ~x_vj), (~x_ui v ~x_vi) per edge.
   *    A colouring is proper exactly when the matching assignment satisfies all 4n + 3m clauses.
   */
  const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

  // --- growth rates
  const LF10 = [0]; for (let i = 1; i <= 2000; i++) LF10.push(LF10[i - 1] + Math.log10(i));
  function lgamma(x) {           // log Gamma(x), Lanczos (g = 7), x > 0
    const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x);
    x -= 1; let a = c[0]; const t = x + 7.5; for (let i = 1; i < 9; i++) a += c[i] / (x + i);
    return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
  }
  const log10Fact = (n) => (Number.isInteger(n) && n >= 0 && n <= 2000 ? LF10[n] : lgamma(n + 1) / Math.LN10);
  const CLASSES = [
    { id: 'n', tex: 'n', lg: (n) => Math.log10(n), d: 1 },
    { id: 'nlogn', tex: tx`n\log_2 n`, lg: (n) => (n <= 1 ? -Infinity : Math.log10(n) + Math.log10(Math.log2(n))), d: 1 },
    { id: 'n2', tex: 'n^2', lg: (n) => 2 * Math.log10(n), d: 2 },
    { id: 'n3', tex: 'n^3', lg: (n) => 3 * Math.log10(n), d: 3 },
    { id: 'exp', tex: '2^n', lg: (n) => n * LOG2 },
    { id: 'fact', tex: 'n!', lg: (n) => log10Fact(n) },
  ];
  // largest integer n >= 1 with count(n) <= 10^Lg (a count below 1 at n = 1 is allowed)
  function nMax(k, Lg) {
    const lg = CLASSES[k].lg, ok = (n) => lg(n) <= Lg + 1e-12;
    let n;
    if (k === 0) n = 10 ** Lg; else if (k === 2) n = 10 ** (Lg / 2); else if (k === 3) n = 10 ** (Lg / 3);
    else if (k === 4) n = Lg / LOG2;
    else if (k === 5) { n = 1; while (ok(n + 1)) n++; return n; }
    else { let lo = 2, hi = Math.max(4, 10 ** Lg); if (!ok(lo)) return 1; for (let i = 0; i < 200; i++) { const mid = Math.sqrt(lo * hi); if (ok(mid)) lo = mid; else hi = mid; if (hi / lo < 1 + 1e-13) break; } n = lo; }
    n = Math.max(1, Math.floor(n * (1 + 1e-12)));
    if (n < 2 ** 52) { while (n > 1 && !ok(n)) n--; while (ok(n + 1)) n++; }
    return n;
  }
  const PRESETS = [[0, ['1 s', '1 秒']], [Math.log10(60), ['1 min', '1 分']], [Math.log10(3600), ['1 h', '1 時間']], [Math.log10(86400), ['1 day', '1 日']], [Math.log10(3.156e7), ['1 year', '1 年']], [Math.log10(4.355e17), ['13.8 Gyr', '138 億年']]];
  function timeWords(lgS) {
    const s = 10 ** lgS;
    if (lgS >= 17.6) return [tx`the age of the universe, \(${sci(s)}\) s`, tx`宇宙の年齢 \(${sci(s)}\) 秒`];
    if (s < 60) return [`${Number(s.toPrecision(3))} s`, `${Number(s.toPrecision(3))} 秒`];
    if (s < 3600) return [`${Number((s / 60).toPrecision(3))} min`, `${Number((s / 60).toPrecision(3))} 分`];
    if (s < 86400) return [`${Number((s / 3600).toPrecision(3))} h`, `${Number((s / 3600).toPrecision(3))} 時間`];
    if (s < 3.156e7) return [`${Number((s / 86400).toPrecision(3))} days`, `${Number((s / 86400).toPrecision(3))} 日`];
    const y = s / 3.156e7; return y < 1e4 ? [`${Number(y.toPrecision(3))} years`, `${Number(y.toPrecision(3))} 年`] : [tx`\(${sci(y)}\) years`, tx`\(${sci(y)}\) 年`];
  }

  // --- random 3-SAT and DPLL
  function random3SAT(n, m, seed) {
    const r = rng(seed), cl = [];
    for (let i = 0; i < m; i++) {
      const vs = [];
      while (vs.length < 3) { const v = Math.floor(r() * n); if (!vs.includes(v)) vs.push(v); }
      cl.push(vs.map((v) => (r() < 0.5 ? -1 : 1) * (v + 1)));
    }
    return cl;
  }
  // DPLL on clauses over variables 1..n (literals +-v); returns { sat, nodes, val } with val[v] in {1, -1, 0}
  function dpll(n, cl, maxNodes = 1e7) {
    const val = new Int8Array(n + 1), trail = []; let nodes = 0;
    const occ = Array.from({ length: 2 * n + 2 }, () => []), idx = (l) => (l > 0 ? 2 * l : -2 * l + 1);
    cl.forEach((c, i) => { for (const l of c) occ[idx(l)].push(i); });
    const litv = (l) => { const x = val[l > 0 ? l : -l]; return l > 0 ? x : -x; };
    const assign = (l) => { val[l > 0 ? l : -l] = l > 0 ? 1 : -1; trail.push(l); };
    // returns false on a conflict; examine one clause: satisfied, conflicting, unit (assign) or open
    const visit = (c) => { let un = 0, ul = 0; for (const l of c) { const x = litv(l); if (x > 0) return true; if (x === 0) { un++; ul = l; } } if (un === 0) return false; if (un === 1) assign(ul); return true; };
    function prop(from) {
      if (from < 0) { for (const c of cl) if (!visit(c)) return false; from = 0; }
      for (let q = from; q < trail.length; q++) for (const i of occ[idx(-trail[q])]) if (!visit(cl[i])) return false;
      return true;
    }
    function pick() {
      let best = 0, bu = 99;
      for (const c of cl) { let un = 0, sat = false, ul = 0; for (const l of c) { const x = litv(l); if (x > 0) { sat = true; break; } if (x === 0) { un++; if (!ul) ul = l; } } if (!sat && un < bu) { bu = un; best = ul; if (un <= 2) break; } }
      return best;
    }
    const undo = (m) => { while (trail.length > m) { const l = trail.pop(); val[l > 0 ? l : -l] = 0; } };
    function solve(from) {
      nodes++; const mark = from < 0 ? 0 : from;
      if (nodes > maxNodes) return false;
      if (!prop(from)) { undo(mark); return false; }
      const l = pick(); if (!l) return true;
      for (const s of [l, -l]) { const m2 = trail.length; assign(s); if (solve(m2)) return true; undo(m2); }
      undo(mark); return false;
    }
    const sat = solve(-1);
    return { sat, nodes, val: Array.from(val) };
  }
  const satisfies = (cl, val) => cl.every((c) => c.some((l) => (l > 0 ? val[l] === 1 : val[-l] === -1)));
  function bruteSAT(n, cl) { for (let s = 0; s < 1 << n; s++) { const val = [0]; for (let v = 0; v < n; v++) val.push((s >> v) & 1 ? 1 : -1); if (satisfies(cl, val)) return true; } return false; }
  const NS = [10, 15, 20, 25, 30, 35, 40, 45, 50], AS = Array.from({ length: 26 }, (_, i) => Math.round((2 + 0.2 * i) * 10) / 10), TRIALS = 61;
  const cellSeed = (n, ai, t) => { let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(ai + 0x632be5ab, 0xc2b2ae35) ^ Math.imul(t + 0x2545f491, 0x27d4eb2f); h ^= h >>> 16; h = Math.imul(h, 0x7feb352d); h ^= h >>> 15; return h >>> 0; };
  function sweepCell(n, ai, trials = TRIALS) {
    const m = Math.round(AS[ai] * n); let s = 0; const ns = [];
    for (let t = 0; t < trials; t++) { const r = dpll(n, random3SAT(n, m, cellSeed(n, ai, t))); s += r.sat ? 1 : 0; ns.push(r.nodes); }
    ns.sort((a, b) => a - b);
    return { p: s / trials, med: trials % 2 ? ns[(trials - 1) / 2] : (ns[trials / 2 - 1] + ns[trials / 2]) / 2, max: ns[ns.length - 1] };
  }
  const ALPHA_C = 4.267;                                         // statistical-physics estimate (Mertens, Mezard, Zecchina 2006)
  const firstMoment = (k = 3) => Math.LN2 / -Math.log(1 - 2 ** -k);  // alpha where E[#solutions] = 1
  const lnExpectedSolutions = (n, m, k = 3) => n * Math.LN2 + m * Math.log(1 - 2 ** -k);

  // --- graphs, colourings and the SAT encoding
  const ring = (k, r, a0) => Array.from({ length: k }, (_, i) => [r * Math.cos(a0 + (2 * Math.PI * i) / k), r * Math.sin(a0 + (2 * Math.PI * i) / k)]);
  const UP = Math.PI / 2;
  function makeGraphs() {
    const G = [];
    { const pos = [[0, 0], ...ring(5, 0.9, UP)], E = []; for (let i = 1; i <= 5; i++) { E.push([0, i]); E.push([i, (i % 5) + 1]); } G.push({ name: ['wheel (hub and 5-cycle)', '車輪（中心と 5 角形）'], pos, E }); }
    { const pos = [...ring(5, 0.95, UP), ...ring(5, 0.46, UP)], E = []; for (let i = 0; i < 5; i++) { E.push([i, (i + 1) % 5]); E.push([i, i + 5]); E.push([5 + i, 5 + ((i + 2) % 5)]); } G.push({ name: ['Petersen graph', 'ピーターセングラフ'], pos, E }); }
    { const pos = [...ring(5, 0.95, UP), ...ring(5, 0.5, UP), [0, 0]], E = []; for (let i = 0; i < 5; i++) { E.push([i, (i + 1) % 5]); E.push([5 + i, (i + 4) % 5]); E.push([5 + i, (i + 1) % 5]); E.push([10, 5 + i]); } G.push({ name: ['Grötzsch graph', 'グレッチュグラフ'], pos, E }); }
    { const pos = [...ring(5, 0.97, UP), ...ring(10, 0.66, UP), ...ring(5, 0.33, UP + Math.PI / 5)], E = [];
      for (let i = 0; i < 5; i++) { E.push([i, (i + 1) % 5]); E.push([i, 5 + 2 * i]); E.push([15 + i, 15 + ((i + 1) % 5)]); E.push([5 + 2 * i + 1, 15 + i]); }
      for (let j = 0; j < 10; j++) E.push([5 + j, 5 + ((j + 1) % 10)]);
      G.push({ name: ['dodecahedron', '正十二面体'], pos, E }); }
    for (const g of G) { g.n = g.pos.length; g.adj = Array.from({ length: g.n }, () => []); for (const [u, v] of g.E) { g.adj[u].push(v); g.adj[v].push(u); } }
    return G;
  }
  const GRAPHS = makeGraphs();
  const xv = (v, c) => 3 * v + c;                               // variable for "vertex v has colour c", c = 1..3
  function cnfColouring(g) {
    const cl = [], kind = [];
    for (let v = 0; v < g.n; v++) { cl.push([xv(v, 1), xv(v, 2), xv(v, 3)]); kind.push(['alo', v]); }
    for (let v = 0; v < g.n; v++) for (const [a, b] of [[1, 2], [1, 3], [2, 3]]) { cl.push([-xv(v, a), -xv(v, b)]); kind.push(['amo', v, a, b]); }
    for (const [u, w] of g.E) for (let c = 1; c <= 3; c++) { cl.push([-xv(u, c), -xv(w, c)]); kind.push(['edge', u, w, c]); }
    return { cl, kind, nvars: 3 * g.n };
  }
  // a colouring (0 = none, 1..3) as an assignment: x_{v,c} true exactly when col[v] = c
  const assignmentOf = (col) => { const val = [0]; col.forEach((c) => { for (let k = 1; k <= 3; k++) val.push(c === k ? 1 : -1); }); return val; };
  const conflicts = (g, col) => g.E.filter(([u, v]) => col[u] && col[u] === col[v]);
  const isProper = (g, col) => col.every((c) => c > 0) && conflicts(g, col).length === 0;
  function countColourings(g, k = 3) {
    const col = new Int8Array(g.n), order = bfsOrder(g); let count = 0;
    const go = (i) => { if (i === g.n) { count++; return; } const v = order[i]; for (let c = 1; c <= k; c++) { if (g.adj[v].some((w) => col[w] === c)) continue; col[v] = c; go(i + 1); col[v] = 0; } };
    go(0); return count;
  }
  function bfsOrder(g) { const seen = new Uint8Array(g.n), out = [0]; seen[0] = 1; for (let q = 0; q < out.length; q++) for (const w of g.adj[out[q]]) if (!seen[w]) { seen[w] = 1; out.push(w); } for (let v = 0; v < g.n; v++) if (!seen[v]) out.push(v); return out; }
  // backtracking search in BFS order; events [v, c] (c = 0 erases); nodes = colours tried
  function backtrackTrace(g) {
    const col = new Int8Array(g.n), order = bfsOrder(g), ev = []; let nodes = 0, found = null, best = null, depth = -1;
    const go = (i) => {
      if (i === g.n) { found = Array.from(col); return true; }
      const v = order[i];
      if (i > depth) { depth = i; best = { col: Array.from(col), stuck: v, events: ev.length }; }
      for (let c = 1; c <= 3; c++) {
        nodes++; ev.push([v, c]);
        if (!g.adj[v].some((w) => col[w] === c)) { col[v] = c; if (go(i + 1)) return true; }
        col[v] = 0; ev.push([v, 0]);
      }
      return false;
    };
    go(0);
    return { ev, nodes, found, best };
  }
  const chromCycle = (n, k) => (k - 1) ** n + (n % 2 ? -1 : 1) * (k - 1);

  const M = { rng, lgamma, log10Fact, CLASSES, nMax, random3SAT, dpll, satisfies, bruteSAT, NS, AS, TRIALS, cellSeed, sweepCell, ALPHA_C, firstMoment, lnExpectedSolutions, GRAPHS, cnfColouring, assignmentOf, conflicts, isProper, countColourings, backtrackTrace, chromCycle, bfsOrder };
  (window.LabModels = window.LabModels || {})['computational-complexity'] = M;

  /* ================= 1. growth rates against a time budget ================= */
  const CC = [['c1', false], ['c1', '6 4'], ['c3', false], ['c4', false], ['c2', false], ['c2', '6 4']];
  D['growth-race'] = {
    render(ctx, v) {
      const lgOps = v.r, lgT = v.t, Lg = lgOps + lgT, Lk = Lg + v.k;
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Operation counts against the input size \(n\), both on logarithmic axes. On these axes a polynomial \(n^d\) is a straight line of slope \(d\); \(2^n\) and \(n!\) are walls. The gold line is the budget: \(10^{${lgOps}}\) operations per second for ${timeWords(lgT)[0]}. Drag it.`, tx`入力の大きさ \(n\) に対する演算回数を、両軸とも対数目盛で描いています。この目盛では多項式 \(n^d\) は傾き \(d\) の直線になり、\(2^n\) と \(n!\) は壁になります。金色の線が予算で、毎秒 \(10^{${lgOps}}\) 回の演算を${timeWords(lgT)[1]}続けた量です。ドラッグしてください。`));
      const f = L.fig(c1, { x: [0, 34], y: [0, 34], aspect: 0.86, maxH: 430, xlabel: T(tx`input size \(n\)`, tx`入力の大きさ \(n\)`),
        ticksX: [[0, '1'], [6, '10⁶'], [12, '10¹²'], [18, '10¹⁸'], [24, '10²⁴'], [30, '10³⁰']], ticksY: [[0, '1'], [6, '10⁶'], [12, '10¹²'], [18, '10¹⁸'], [24, '10²⁴'], [30, '10³⁰']] });
      // preset budgets for this machine, as marks on the right edge
      PRESETS.forEach(([lt, lab], i) => { const y = lgOps + lt; if (y > 33.4) return; f.seg([33.3, y], [34, y], { c: 'muted', w: 1.2 }); if (i !== 1 && i !== 2) f.text(33.1, y, T(...lab), { anchor: 'end', dy: 4, small: true, c: 'muted' }); });
      CLASSES.forEach((C, k) => {
        const pts = k >= 4 ? L.sample(0, Math.log10(k === 4 ? 125 : 40), 400, (x) => [x, C.lg(10 ** x)]) : L.sample(k === 1 ? Math.log10(2) : 0, 34, 200, (x) => [x, C.lg(10 ** x)]);
        f.line(pts.filter((p) => p[1] <= 40), { c: CC[k][0], dash: CC[k][1], w: k >= 4 ? 2.6 : 2.2 });
      });
      // curve labels where each curve leaves the top of the plot (polynomials) or beside the walls
      const lx = [[31, 31, 'n', 'start', 6, 14], [21.5, null, tx`n\log_2 n`, 'end', -6, -2], [15.2, 30.4, 'n^2', 'end', -6, 0], [9.5, 28.5, 'n^3', 'end', -6, 0]];
      for (const [x, yy, s, an, dx, dy] of lx) { const k = lx.findIndex((q) => q[2] === s); const y = yy ?? CLASSES[k].lg(10 ** x); f.text(x, y, tx`\(${s}\)`, { anchor: an, dx, dy, c: CC[k][0], small: true }); }
      f.text(Math.log10(26.5), 27, tx`\(n!\)`, { anchor: 'end', dx: -4, c: 'c2', small: true });
      f.text(Math.log10(80), 24, tx`\(2^n\)`, { anchor: 'start', dx: 5, c: 'c2', small: true });
      if (v.k > 0 && Lk <= 34) f.hline(Lk, { c: 'hl', dash: '3 4', w: 1.4, op: 0.75 });
      f.hline(Lg, { c: 'hl', dash: false, w: 2.2 });
      CLASSES.forEach((C, k) => { const nm = nMax(k, Lg); const x = Math.log10(nm); f.dot(x, Math.min(Lg, C.lg(nm)), { c: CC[k][0], r: 4 }); if (v.k > 0 && Lk <= 34) { const nk = nMax(k, Lk); f.dot(Math.log10(nk), Math.min(Lk, C.lg(nk)), { c: CC[k][0], r: 3.4, hollow: true }); } });
      f.handle(25, Lg, { c: 'hl', axis: 'y', bounds: [0, 34, lgOps, lgOps + 17.64], label: T('budget', '予算'), onDrag: (x, y) => ctx.set('t', clamp(Math.round((y - lgOps) * 100) / 100, 0, 17.64)) });

      L.setText(L.h('p', 'lab-cap', c2), T(tx`The largest \(n\) each running time can finish within the budget (solid), and on a machine \(10^{${v.k}}\) times faster (outline). A faster machine multiplies the reach of \(n^d\) by \(10^{${v.k}/d}\) but only adds \(\log_2 10^{${v.k}}\approx${fmt(v.k / LOG2, 3)}\) to the reach of \(2^n\).`, tx`各実行時間が予算内に処理できる最大の \(n\)（塗り）と、\(10^{${v.k}}\) 倍速い計算機での値（枠）です。速い計算機は \(n^d\) の届く範囲を \(10^{${v.k}/d}\) 倍にしますが、\(2^n\) の範囲には \(\log_2 10^{${v.k}}\approx${fmt(v.k / LOG2, 3)}\) を足すだけです。`));
      const g = L.fig(c2, { x: [-5.2, 34], y: [-0.2, 6.2], aspect: 0.86, maxH: 430, grid: false, xlabel: T(tx`largest solvable \(n\)`, tx`解ける最大の \(n\)`), ticksX: [[0, '1'], [6, '10⁶'], [12, '10¹²'], [18, '10¹⁸'], [24, '10²⁴'], [30, '10³⁰']], ticksY: [] });
      [0, 6, 12, 18, 24, 30].forEach((x) => g.seg([x, -0.2], [x, 6.2], { c: 'muted', w: 0.6, op: 0.35, layer: 'under' }));
      CLASSES.forEach((C, k) => {
        const y = 5 - k + 0.1, nm = nMax(k, Lg), x = Math.log10(nm), nk = nMax(k, Lk), xk = Math.log10(nk);
        if (v.k > 0) g.rect(0, y, Math.max(xk, 0.15), 0.62, { c: CC[k][0], fill: false, w: 1.3, dash: '4 3' });
        g.rect(0, y, Math.max(x, 0.15), 0.62, { c: CC[k][0], fill: true, fo: 0.8, nostroke: true });
        g.text(-0.6, y + 0.31, tx`\(${C.tex}\)`, { anchor: 'end', dy: 4, small: true });
        const gain = v.k === 0 ? '' : k >= 4 ? tx`\;(+${nk - nm})` : tx`\;(\times${sci(Number((nk / nm).toPrecision(3)))})`;
        const xe = Math.max(x, v.k > 0 ? xk : 0), right = xe > 22;
        g.text(right ? Math.max(x, 0.15) : xe, y + 0.31, tx`\(${sciLog(Math.log10(nm))}${gain}\)`, { anchor: right ? 'end' : 'start', dx: right ? -5 : 6, dy: 4, small: true, c: right ? 'plate' : 'ink' });
      });
      L.legend(ctx.host, [{ c: 'c1', label: tx`\(n\)` }, { c: 'c1', dash: true, label: tx`\(n\log_2 n\)` }, { c: 'c3', label: tx`\(n^2\)` }, { c: 'c4', label: tx`\(n^3\)` }, { c: 'c2', label: tx`\(2^n\)` }, { c: 'c2', dash: true, label: tx`\(n!\)` }, { c: 'hl', label: T('budget; dotted: faster machine', '予算。点線は速い計算機') }]);
      const n2 = nMax(2, Lg), e2 = nMax(4, Lg);
      ctx.readout([
        { k: T('budget', '予算'), v: T(tx`${timeWords(lgT)[0]} at \(10^{${lgOps}}\)/s \(=10^{${fmt(Lg, 3)}}\) operations`, tx`毎秒 \(10^{${lgOps}}\) 回で${timeWords(lgT)[1]}、\(10^{${fmt(Lg, 3)}}\) 回`), tone: 'key' },
        { k: T(tx`largest \(n\) for \(n^2\), \(2^n\), \(n!\)`, tx`\(n^2\)、\(2^n\)、\(n!\) で解ける最大の \(n\)`), v: tx`\(${sciLog(Math.log10(n2))},\ ${e2},\ ${nMax(5, Lg)}\)` },
        { k: T(tx`\(10^{${v.k}}\times\) faster: \(n^2\) reach, \(2^n\) reach`, tx`\(10^{${v.k}}\) 倍速いとき：\(n^2\) と \(2^n\) の範囲`), v: tx`\(\times${fmt(10 ** (v.k / 2), 3)},\ +${nMax(4, Lk) - e2}\)`, tone: 'good' },
      ], T('Polynomial time is the line between tractable and intractable because it survives faster hardware: a thousandfold speed-up lets an n² algorithm handle inputs about 32 times larger, but lets a 2ⁿ algorithm handle inputs only 10 larger.', '多項式時間が「扱える」と「扱えない」の境目とされるのは、計算機が速くなっても意味を失わないからです。1000 倍の高速化で、n² のアルゴリズムは約 32 倍大きな入力を扱えるようになりますが、2ⁿ のアルゴリズムは入力が 10 大きくなるだけです。').replace(/n²/g, tx`\(n^2\)`).replace(/2ⁿ/g, tx`\(2^n\)`));
    },
  };

  /* ================= 2. the random 3-SAT phase transition (3D) ================= */
  const NA = AS.length, NN = NS.length, GP = new Float64Array(NA * NN).fill(NaN), GM = new Float64Array(NA * NN).fill(NaN);
  const job = { done: 0, running: false, ctx: null, lastRow: -1 };
  function startSweep() {
    if (job.running || job.done >= NA * NN) return;
    job.running = true;
    const step = () => {
      const t0 = performance.now();
      while (job.done < NA * NN && performance.now() - t0 < 30) {
        const ni = Math.floor(job.done / NA), ai = job.done % NA, r = sweepCell(NS[ni], ai);
        GP[ni * NA + ai] = r.p; GM[ni * NA + ai] = r.med; job.done++;
      }
      const row = Math.floor(job.done / NA);
      if ((row !== job.lastRow || job.done >= NA * NN) && job.ctx && job.ctx.host.isConnected) { job.lastRow = row; job.ctx.redraw(); }
      if (job.done < NA * NN) setTimeout(step, 0); else job.running = false;
    };
    setTimeout(step, 0);
  }
  const rowReady = (ni) => job.done >= (ni + 1) * NA;
  const LO = Math.log10(5), HI = Math.log10(300);
  const costN = (med) => clamp((Math.log10(med) - LO) / (HI - LO), 0, 1);
  // bilinear interpolation of a grid quantity at real (alpha, n); NaN where a row is not computed yet
  function gridAt(G, a, n) {
    const fa = clamp((a - 2) / 0.2, 0, NA - 1), fn = clamp((n - 10) / 5, 0, NN - 1);
    const i0 = Math.min(NA - 2, Math.floor(fa)), j0 = Math.min(NN - 2, Math.floor(fn)), s = fa - i0, t = fn - j0;
    const q = (i, j) => G[j * NA + i];
    return (1 - t) * ((1 - s) * q(i0, j0) + s * q(i0 + 1, j0)) + t * ((1 - s) * q(i0, j0 + 1) + s * q(i0 + 1, j0 + 1));
  }
  const XA = (a) => (a - 4.5) * 0.9, YN = (n) => (n - 30) * 0.075, ZH = 1.45, Z0 = 0.03, ZF = 0.004;
  /* The figure's surface passes through every grid estimate. Between them it is a monotone cubic (Fritsch and Carlson's
     PCHIP), first along alpha in each row, then along n: smooth, and it never overshoots the data it joins. */
  function pchipSlopes(xs, ys) {
    const n = xs.length, d = new Array(n).fill(0); if (n < 2) return d;
    const h = [], del = []; for (let i = 0; i < n - 1; i++) { h.push(xs[i + 1] - xs[i]); del.push((ys[i + 1] - ys[i]) / h[i]); }
    if (n === 2) { d[0] = d[1] = del[0]; return d; }
    for (let i = 1; i < n - 1; i++) { if (del[i - 1] * del[i] > 0) { const w1 = 2 * h[i] + h[i - 1], w2 = h[i] + 2 * h[i - 1]; d[i] = (w1 + w2) / (w1 / del[i - 1] + w2 / del[i]); } }
    const end = (h0, h1, d0, d1) => { const q = ((2 * h0 + h1) * d0 - h0 * d1) / (h0 + h1); if (q * d0 <= 0) return 0; if (d0 * d1 <= 0 && Math.abs(q) > 3 * Math.abs(d0)) return 3 * d0; return q; };
    d[0] = end(h[0], h[1], del[0], del[1]); d[n - 1] = end(h[n - 2], h[n - 3], del[n - 2], del[n - 3]);
    return d;
  }
  function pchipEval(xs, ys, d, x) {
    const n = xs.length; if (n === 1) return ys[0];
    x = clamp(x, xs[0], xs[n - 1]);
    let i = Math.min(n - 2, Math.max(0, Math.floor(((x - xs[0]) / (xs[n - 1] - xs[0])) * (n - 1)))); while (i > 0 && x < xs[i]) i--; while (i < n - 2 && x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h, u = 1 - t;
    return (1 + 2 * t) * u * u * ys[i] + t * u * u * h * d[i] + t * t * (3 - 2 * t) * ys[i + 1] - t * t * u * h * d[i + 1];
  }
  // the interpolant of a grid quantity over the first `rows` computed rows: (alpha, n) -> value
  function gridField(G, rows, f = (x) => x) {
    const R = []; for (let j = 0; j < rows; j++) { const ys = AS.map((_, i) => f(G[j * NA + i])); R.push({ ys, d: pchipSlopes(AS, ys) }); }
    const ns = NS.slice(0, rows); let lastA = NaN, col = null, cd = null;
    return (a, n) => {
      if (a !== lastA) { lastA = a; col = R.map((r) => pchipEval(AS, r.ys, r.d, a)); cd = pchipSlopes(ns, col); }
      return pchipEval(ns, col, cd, n);
    };
  }
  // first alpha at which a row of the field falls through 1/2
  function halfPoint(P, n) {
    let prev = P(2, n);
    for (let a = 2.02; a <= 7.0001; a += 0.02) { const q = P(a, n); if (prev >= 0.5 && q < 0.5) return a - 0.02 + (0.02 * (prev - 0.5)) / (prev - q); prev = q; }
    return NaN;
  }
  const ZT = [[[0, '0'], [0.25, '0.25'], [0.5, '0.5'], [0.75, '0.75'], [1, '1']], [5, 10, 20, 50, 100, 200, 300].map((c) => [(Math.log10(c) - LO) / (HI - LO), String(c)])];
  D['sat-threshold'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; job.ctx = ctx; startSweep();
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1); st.bar = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const a = v.a, n = v.n, ai = Math.round((a - 2) / 0.2), ni = Math.round((n - 10) / 5), hMode = v.h, m = Math.round(a * n);
      const ready = job.done >= NA * NN, pct = Math.round((100 * job.done) / (NA * NN));
      L.setText(st.cap1, T(tx`Random 3-SAT formulas with \(n\) variables and \(m=\alpha n\) clauses, ${TRIALS} per grid point (the dots), each solved by a real DPLL search in your browser${ready ? '' : ` (${pct}% done)`}. Height: ${hMode === 0 ? 'the fraction that are satisfiable' : 'the median number of search nodes (log scale)'}; colour: the median search cost. The sheet joins the ${NA}\(\times\)${NN} estimates smoothly and passes through each one; the scatter is sampling noise. The teal line is where half the formulas are satisfiable: it drifts toward the orange sheet \(\alpha_c\approx4.267\) as \(n\) grows. Drag the gold marker.`, tx`変数 \(n\) 個、節 \(m=\alpha n\) 個のランダム 3-SAT 論理式を格子点（点）ごとに ${TRIALS} 個ずつ作り、ブラウザの中で本物の DPLL 探索で解いています${ready ? '' : `（${pct}% 完了）`}。高さは${hMode === 0 ? '充足可能な割合' : '探索ノード数の中央値（対数目盛）'}、色は探索コストの中央値です。曲面は ${NA}\(\times\)${NN} 個の推定値をなめらかにつなぎ、すべての点を通ります。でこぼこは標本のばらつきです。青緑の線は論理式の半分が充足可能になる位置で、\(n\) が大きくなるとオレンジの面 \(\alpha_c\approx4.267\) に近づいていきます。金色の印をドラッグしてください。`));
      L.setText(st.cap2, T(tx`Fraction satisfiable against \(\alpha\) for every \(n\) (grey), with \(n=${n}\) in blue. The drop sharpens as \(n\) grows; the teal dots are the 50% points, from \(n=10\) on the right to \(n=50\), still above \(4.267\) at these small sizes.`, tx`すべての \(n\) について、充足可能な割合を \(\alpha\) に対して描いています（灰色）。\(n=${n}\) を青で示します。\(n\) が大きくなるほど落ち込みは急になります。青緑の点は 50% の点で、右端の \(n=10\) から \(n=50\) へと並び、この程度の小さな大きさではまだ \(4.267\) より上にあります。`));
      L.setText(st.cap3, T(tx`Median DPLL search nodes against \(\alpha\) (log scale). Easy on both sides, hardest near the threshold, and the peak grows quickly with \(n\).`, tx`DPLL の探索ノード数の中央値を \(\alpha\) に対して描いています（対数目盛）。両側では易しく、しきい値の近くで最も難しくなり、その山は \(n\) とともに急速に高くなります。`));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const g = L.fig(st.g2, { x: [2, 7], y: [0, 1.04], aspect: 0.52, maxH: 230, xlabel: tx`\(\alpha=m/n\)`, ticksY: [[0, '0'], [0.5, '0.5'], [1, '1']] });
      g.vline(ALPHA_C, { c: 'c2', dash: '5 4', w: 1.5 });
      g.text(ALPHA_C, 0.9, tx`\(4.267\)`, { anchor: 'start', dx: 5, small: true, c: 'c2' });
      g.hline(0.5, { c: 'muted', dash: '2 4', w: 1 });
      const h = L.fig(st.g3, { x: [2, 7], y: [LO, HI], aspect: 0.52, maxH: 230, xlabel: tx`\(\alpha=m/n\)`, ticksY: [[Math.log10(5), '5'], [1, '10'], [Math.log10(30), '30'], [2, '100'], [HI, '300']] });
      h.vline(ALPHA_C, { c: 'c2', dash: '5 4', w: 1.5 });
      const rows = Math.min(NN, Math.floor(job.done / NA));
      const half = (j) => { for (let i = 1; i < NA; i++) { const p0 = GP[j * NA + i - 1], p1 = GP[j * NA + i]; if (p0 >= 0.5 && p1 < 0.5) return AS[i - 1] + (0.2 * (p0 - 0.5)) / (p0 - p1); } return NaN; };
      for (let j = 0; j < NN; j++) {
        if (!rowReady(j) || j === ni) continue;
        g.line(AS.map((x, i) => [x, GP[j * NA + i]]), { c: 'muted', w: 1.1, op: 0.55 });
        h.line(AS.map((x, i) => [x, Math.log10(GM[j * NA + i])]), { c: 'muted', w: 1.1, op: 0.55 });
      }
      let a50 = NaN, peakA = NaN, peak = NaN;
      if (rowReady(ni)) {
        const ps = AS.map((x, i) => GP[ni * NA + i]), ms = AS.map((x, i) => GM[ni * NA + i]);
        g.line(AS.map((x, i) => [x, ps[i]]), { c: 'c1', w: 2.6 }); h.line(AS.map((x, i) => [x, Math.log10(ms[i])]), { c: 'c2', w: 2.6 });
        a50 = half(ni);
        peak = Math.max(...ms); peakA = AS[ms.indexOf(peak)];
      }
      for (let j = 0; j < rows; j++) { const x = half(j); if (Number.isFinite(x)) g.dot(x, 0.5, { c: 'c3', r: j === ni ? 4.4 : 3 }); }
      if (rowReady(ni)) { g.dot(a, GP[ni * NA + ai], { c: 'hl', r: 5.5 }); h.dot(a, Math.log10(GM[ni * NA + ai]), { c: 'hl', r: 5.5 }); }
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T(tx`fraction satisfiable, \(n=${n}\)`, tx`充足可能な割合、\(n=${n}\)`) }, { c: 'c2', label: T(tx`median search nodes, \(n=${n}\)`, tx`探索ノード数の中央値、\(n=${n}\)`) }, { c: 'muted', label: T(tx`other \(n\) from 10 to 50`, tx`10 から 50 までの他の \(n\)`) }, { c: 'c3', label: T('half satisfiable (50% contour)', '半分が充足可能（50% の等高線）') }, { c: 'c2', dash: true, label: T(tx`\(\alpha_c\approx4.267\) (statistical physics)`, tx`\(\alpha_c\approx4.267\)（統計物理による値）`) }]);
      const one = dpll(n, random3SAT(n, m, cellSeed(n, ai, 0)));
      ctx.readout([
        { k: T('variables, clauses', '変数、節'), v: tx`\(n=${n},\ m=${m}\)` },
        { k: T(tx`satisfiable fraction, median nodes at \(\alpha=${fmt(a, 2)}\)`, tx`\(\alpha=${fmt(a, 2)}\) での充足可能な割合と中央値`), v: rowReady(ni) ? tx`\(${GP[ni * NA + ai].toFixed(2)},\ ${GM[ni * NA + ai]}\)` : T('computing', '計算中'), tone: 'key' },
        { k: T(tx`50% point and hardest \(\alpha\) for \(n=${n}\)`, tx`\(n=${n}\) での 50% の点と最も難しい \(\alpha\)`), v: rowReady(ni) ? T(tx`\(${Number.isFinite(a50) ? fmt(a50, 3) : '-'}\), \(${fmt(peakA, 2)}\) (${peak} nodes)`, tx`\(${Number.isFinite(a50) ? fmt(a50, 3) : '-'}\)、\(${fmt(peakA, 2)}\)（${peak} ノード）`) : T('computing', '計算中') },
        { k: T('first formula here: verdict, nodes, vs brute force', 'ここでの最初の論理式：判定、ノード数、総当たりとの比較'), v: T(tx`${one.sat ? 'satisfiable' : 'unsatisfiable'}, ${one.nodes} nodes vs \(2^{${n}}=${sci(2 ** n)}\)`, tx`${one.sat ? '充足可能' : '充足不能'}、${one.nodes} ノード、総当たりは \(2^{${n}}=${sci(2 ** n)}\)`), tone: one.sat ? 'good' : 'warn' },
      ], T('Below the threshold a solution is easy to stumble on; far above it a contradiction is found quickly. The hard formulas sit at the threshold, where a formula is barely satisfiable or barely not. The value 4.267 comes from the cavity method of statistical physics; the proven bounds are only 3.52 and 4.49.', 'しきい値より下では解はすぐ見つかり、はるか上では矛盾がすぐ見つかります。難しい論理式は、ぎりぎり充足可能か、ぎりぎり充足不能かというしきい値の近くに集まります。4.267 という値は統計物理のキャビティ法によるもので、証明されている範囲は 3.52 から 4.49 までにすぎません。'));
      const phone = (ctx.host.clientWidth || 900) < 560;
      // cost colours: the kit's violet-orange-gold ramp; the dark theme's pastel tokens are deepened so the ramp keeps its contrast when lit
      const ramp = (S, t) => { const c = S.cmap.warm(t); return S.dark ? c.multiplyScalar(0.74) : c; };
      const X0 = XA(2), X1 = XA(7), Y0 = YN(10), Y1 = YN(50), ZTOP = Z0 + ZH;
      // the colour key for the surface, in HTML under the canvas
      const costBar = (S) => {
        if (st.barFor === S) return; st.barFor = S; st.bar.replaceChildren();
        const w = L.h('div', '', st.bar); w.style.cssText = 'display:flex;align-items:flex-start;flex-wrap:wrap;gap:4px 12px;margin:0 4px 12px;font-size:.8rem;color:var(--lab-muted)';
        L.setText(L.h('span', '', w), T('surface colour: median search nodes (log scale)', '曲面の色：探索ノード数の中央値（対数目盛）'));
        const box = L.h('div', '', w); box.style.cssText = 'position:relative;flex:1 1 190px;min-width:170px;max-width:300px;height:30px;margin:3px 8px 0';
        const stops = L.seq(17, (i) => '#' + ramp(S, i / 16).getHexString());
        const strip = L.h('div', '', box); strip.style.cssText = `height:11px;border-radius:3px;box-shadow:0 0 0 1px var(--lab-grid);background:linear-gradient(90deg,${stops.join(',')})`;
        for (const c of [5, 10, 20, 50, 100, 300]) {
          const f = (Math.log10(c) - LO) / (HI - LO), tk = L.h('span', '', box, String(c));
          tk.style.cssText = `position:absolute;top:11px;left:${(100 * f).toFixed(2)}%;transform:translateX(-50%);padding-top:6px;font:11px var(--lab-mono,monospace);line-height:1`;
          const mk = L.h('i', '', tk); mk.style.cssText = 'position:absolute;left:50%;top:0;width:1px;height:4px;background:var(--lab-muted)';
        }
      };
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.8, maxH: 540, camera: phone ? [2.45, -8.85, 6.1] : [2.3, -8.3, 5.5], target: [-0.1, 0.0, phone ? 0.6 : 0.36], fov: 32, keyDir: [0.22, -0.4, 1.3],
        label: T('3D surface of random 3-SAT over clause ratio and size. Drag to rotate; drag the gold marker.', '節の比と大きさの上に描いたランダム 3-SAT の曲面（3D）。ドラッグで回転、金色の印をドラッグできます。'),
        init(S) {
          st.flat = false; S._floorZ = 0; st.mode = st.quad = st.fitK = st.dataKey = undefined;
          const THREE = S.THREE, flat = (l) => { l.material.polygonOffset = false; return l; };   // lines in free air need no depth bias
          st.surf = S.surface(() => [0, 0, 0], { u: [2, 7], v: [0, 1], nu: 150, nv: 96, rough: 0.86, coat: 0, colour: () => S.cols.c1 });
          st.iso = S.lines([], { c: 'ink', opacity: S.dark ? 0.34 : 0.3, w: 1 });
          st.cross = S.lines([], { c: 'ink', opacity: S.dark ? 0.16 : 0.13, w: 1 });
          st.dots = S.points([[0, 0, 0]], { c: 'ink', r: phone ? 0.013 : 0.011, max: NA * NN, rough: 0.7, coat: 0 }); st.dots.castShadow = false;
          st.rowTube = S.tube([[0, 0, 0], [0.01, 0, 0]], { r: 0.013, c: 'ink', n: 250, rough: 0.4 }); st.rowTube.castShadow = false;
          // the 50% contour: on the surface, and dropped onto the floor beside the alpha_c line
          st.half = S.tube([[0, 0, 0], [0.01, 0, 0]], { r: 0.017, c: 'c3', rough: 0.35 }); st.half.castShadow = false;
          st.halfPts = S.points([[0, 0, 0]], { c: 'c3', r: 0.034, max: NN, rough: 0.35 }); st.halfPts.castShadow = false;
          st.halfFloor = flat(S.lines([], { c: 'c3', opacity: 0.95, w: 2 }));
          // the threshold: a sheet with a crisp outline, its trace on the floor and on the surface
          const sheet = new THREE.Mesh(new THREE.PlaneGeometry(Y1 - Y0, ZTOP * 1.06), new THREE.MeshBasicMaterial({ color: S.colour('c2'), transparent: true, opacity: S.dark ? 0.2 : 0.16, depthWrite: false, side: THREE.DoubleSide }));
          sheet.rotation.set(Math.PI / 2, Math.PI / 2, 0); sheet.position.set(XA(ALPHA_C), 0, ZTOP * 0.53); sheet.userData.noOcclude = true; sheet.raycast = () => {}; S.add(sheet);
          const xc = XA(ALPHA_C);
          flat(S.lines([[[xc, Y0, ZF], [xc, Y1, ZF]], [[xc, Y1, ZF], [xc, Y1, ZTOP * 1.06]], [[xc, Y1, ZTOP * 1.06], [xc, Y0, ZTOP * 1.06]], [[xc, Y0, ZTOP * 1.06], [xc, Y0, ZF]]], { c: 'c2', opacity: 0.95, w: 1.7 }));
          st.cut = S.lines([], { c: 'c2', opacity: 0.95, w: 1.7 });
          // floor grid and the four walls; only the two walls behind the surface are shown (see layout)
          const fl = [], bd = [[[X0, Y0, ZF], [X1, Y0, ZF]], [[X1, Y0, ZF], [X1, Y1, ZF]], [[X1, Y1, ZF], [X0, Y1, ZF]], [[X0, Y1, ZF], [X0, Y0, ZF]]];
          for (const aa of [3, 4, 5, 6]) fl.push([[XA(aa), Y0, ZF], [XA(aa), Y1, ZF]]);
          for (const nn of [20, 30, 40]) fl.push([[X0, YN(nn), ZF], [X1, YN(nn), ZF]]);
          const gridOp = S.dark ? 0.6 : 0.95;
          flat(S.lines(fl, { c: 'grid', opacity: gridOp, w: 1.1 })); flat(S.lines(bd, { c: 'muted', opacity: 0.7, w: 1.2 }));
          const fillMat = new THREE.MeshBasicMaterial({ color: S.colour('ink'), transparent: true, opacity: S.dark ? 0.05 : 0.03, depthWrite: false, side: THREE.DoubleSide });
          const wall = (isX, at) => {
            const grid = flat(S.lines([], { c: 'grid', opacity: gridOp, w: 1.1 })), edge = flat(S.lines([], { c: 'muted', opacity: 0.7, w: 1.2 }));
            const fill = new THREE.Mesh(new THREE.PlaneGeometry(isX ? Y1 - Y0 : X1 - X0, ZH + Z0), fillMat); fill.userData.noOcclude = true; fill.raycast = () => {};
            if (isX) { fill.rotation.set(Math.PI / 2, Math.PI / 2, 0); fill.position.set(at, 0, ZTOP / 2); } else { fill.rotation.set(Math.PI / 2, 0, 0); fill.position.set(0, at, ZTOP / 2); }
            S.add(fill);
            const pt = (s, z) => (isX ? [at, s, z] : [s, at, z]), s0 = isX ? Y0 : X0, s1 = isX ? Y1 : X1;
            const w = { set(mode) {
              const gs = []; for (const [t] of ZT[mode]) gs.push([pt(s0, Z0 + ZH * t), pt(s1, Z0 + ZH * t)]);
              for (const q of (isX ? [20, 30, 40].map(YN) : [3, 4, 5, 6].map(XA))) gs.push([pt(q, 0), pt(q, ZTOP)]);
              grid.update(gs); edge.update([[pt(s0, 0), pt(s0, ZTOP)], [pt(s1, 0), pt(s1, ZTOP)], [pt(s0, ZTOP), pt(s1, ZTOP)]]);
            }, show(on) { grid.visible = edge.visible = fill.visible = on; } };
            return w;
          };
          st.wallX = [wall(true, X0), wall(true, X1)]; st.wallY = [wall(false, Y0), wall(false, Y1)];
          // tick labels; layout() moves them to the edges nearest the camera
          const tick = (s, o = {}) => S.label(s, [0, 0, 0], { small: true, align: 'middle', dx: 0, dy: 7, c: 'muted', ...o });
          st.tA = [2, 3, 4, 5, 6, 7].map((aa) => [aa, tick(String(aa))]); st.tAt = tick(tx`\(\alpha=m/n\)`, { c: 'ink' });
          st.tN = [10, 20, 30, 40, 50].map((nn) => [nn, tick(String(nn))]); st.tNt = tick(tx`\(n\)`, { c: 'ink' });
          st.tZ = L.seq(7, () => tick('')); st.tZt = tick('', { c: 'ink', dy: -4 });
          st.lblC = S.label(tx`\(\alpha_c\approx4.267\)`, [xc, Y1, ZTOP * 1.06 + 0.05], { small: true, c: 'c2', align: 'middle', dx: 0 });
          st.lblHi = S.label('', [0, 0, 0], { small: true, align: 'middle', dx: 0 }); st.lblLo = S.label('', [0, 0, 0], { small: true, align: 'middle', dx: 0 }); st.lblMid = S.label('', [0, 0, 0], { small: true, align: 'middle', dx: 0 });
          st.lblWait = S.label(T('computing…', '計算中…'), [0, 0, 0], { small: true, align: 'middle', dx: 0, c: 'muted' });
          // the marker, with a plumb line to the floor and leaders to the two scales
          st.lead = flat(S.lines([], { c: 'hl', opacity: 0.95, w: 1.6 }));
          st.hdl = S.handle([0, 0, 0], { r: 0.07, c: 'hl', plane: [[0, 0, 1], [0, 0, 0]], onDrag: (q) => {
            const na = clamp(Math.round((q.x / 0.9 + 4.5) / 0.2) * 0.2, 2, 7), nn = clamp(Math.round((q.y / 0.075 + 30) / 5) * 5, 10, 50);
            st.ctx.set('a', Math.round(na * 10) / 10, true); st.ctx.set('n', nn);
            return [XA(na), YN(nn), st.hz ?? 0];
          } });
          st.layout = (force) => {
            const cam = S.camera.position, fx = cam.x >= 0 ? 0 : 1, fy = cam.y >= 0 ? 0 : 1, key = fx * 2 + fy;
            if (!force && key === st.quad) return; st.quad = key;
            st.wallX.forEach((w, k) => w.show(k === fx)); st.wallY.forEach((w, k) => w.show(k === fy));
            const xF = fx ? X1 : X0, xN = fx ? X0 : X1, yN = fy ? Y0 : Y1, sx = fx ? -1 : 1, sy = fy ? -1 : 1, gap = phone ? 0.24 : 0.2;
            for (const [aa, lb] of st.tA) lb.set([XA(aa), yN + sy * gap, 0]);
            st.tAt.set([XA(4.5), yN + sy * (phone ? 0.62 : 0.5), 0]);
            for (const [nn, lb] of st.tN) lb.set([xN + sx * gap, YN(nn), 0]);
            st.tNt.set([xN + sx * (phone ? 0.6 : 0.5), YN(30), 0]);
            const mode = st.mode ?? 0, zt = ZT[mode].filter((q, i) => !phone || i % 2 === 0);
            st.tZ.forEach((lb, i) => { const q = zt[i]; lb.show(!!q); if (q) lb.set([xF - sx * gap * 0.8, yN + sy * gap * 0.3, Z0 + ZH * q[0]], q[1]); });
            // the scale's title sits over the top of the vertical scale, growing into the picture
            const left = sx * (S.camera.position.y < 0 ? 1 : -1) > 0; st.tZt.o.align = left ? 'start' : 'end'; st.tZt.o.dx = left ? -22 : 22;
            st.tZt.set([xF, yN, ZTOP + 0.12], mode === 0 ? T('fraction satisfiable', '充足可能な割合') : T('median search nodes', '探索ノード数の中央値'));
            st.leads();
            S.invalidate();
          };
          st.leads = () => {
            if (!st.leadAt) return;
            const cam = S.camera.position, xN = cam.x >= 0 ? X1 : X0, yN = cam.y >= 0 ? Y1 : Y0, [hx, hy, zs] = st.leadAt;
            st.lead.update([[[hx, hy, ZF], [hx, hy, zs]], [[hx, hy, ZF], [hx, yN, ZF]], [[hx, hy, ZF], [xN, hy, ZF]]]);
          };
          S.controls.addEventListener('change', () => st.layout());
        },
        update(S, vv) {
          costBar(S);
          const mode = vv.h, k = Math.min(NN, Math.floor(job.done / NA));
          if (st.mode !== mode) { st.mode = mode; st.wallX.forEach((w) => w.set(mode)); st.wallY.forEach((w) => w.set(mode)); st.layout(true); }
          const has = k >= 1, P = has ? gridField(GP, k) : null, C = has ? gridField(GM, k, Math.log10) : null, nTop = has ? NS[k - 1] : 10;
          const cN = (aa, nn) => clamp((C(aa, nn) - LO) / (HI - LO), 0, 1);
          const zf = (aa, nn) => Z0 + ZH * (mode === 0 ? clamp(P(aa, nn), 0, 1) : cN(aa, nn));
          const pt = (aa, nn, lift = 0) => [XA(aa), YN(nn), zf(aa, nn) + lift];
          // the sheet and everything drawn on it change only with the data or the height mode, not with the marker
          const fresh = st.dataKey !== k + ':' + mode; st.dataKey = k + ':' + mode;
          if (fresh) {
            st.surf.visible = k >= 2;
            if (k >= 2) st.surf.update((aa, t) => pt(aa, 10 + t * (nTop - 10)), (aa, t) => ramp(S, cN(aa, 10 + t * (nTop - 10))));
            // lines of constant n (each is a curve of the panels on the right) and of whole alpha, and the grid estimates
            const iso = [], cross = [], dots = [];
            for (let j = 0; j < k; j++) { for (let i = 0; i < 250; i++) iso.push([pt(2 + i * 0.02, NS[j], 0.007), pt(2 + (i + 1) * 0.02, NS[j], 0.007)]); for (let i = 0; i < NA; i++) dots.push([XA(AS[i]), YN(NS[j]), Z0 + ZH * (mode === 0 ? GP[j * NA + i] : costN(GM[j * NA + i])) + 0.004]); }
            if (k >= 2) for (const aa of [3, 4, 5, 6]) for (let i = 0; i < 64; i++) { const n0 = 10 + ((nTop - 10) * i) / 64, n1 = 10 + ((nTop - 10) * (i + 1)) / 64; cross.push([pt(aa, n0, 0.007), pt(aa, n1, 0.007)]); }
            st.iso.update(iso); st.cross.update(cross); st.dots.visible = has; if (has) st.dots.update(dots);
            // the threshold's trace on the surface
            const cut = []; if (k >= 2) for (let i = 0; i < 64; i++) { const n0 = 10 + ((nTop - 10) * i) / 64, n1 = 10 + ((nTop - 10) * (i + 1)) / 64; cut.push([pt(ALPHA_C, n0, 0.009), pt(ALPHA_C, n1, 0.009)]); }
            st.cut.update(cut);
            // the 50% contour
            const hp = [], hf = [], hd = [];
            if (has) {
              const steps = Math.max(1, (k - 1) * 10);
              for (let i = 0; i <= steps; i++) { const nn = k === 1 ? 10 : 10 + ((nTop - 10) * i) / steps, a5 = halfPoint(P, nn); if (Number.isFinite(a5)) { hp.push(pt(a5, nn, 0.014)); if (k > 1 && i % 10 === 0) hd.push(pt(a5, nn, 0.014)); } }
              for (let i = 0; i + 1 < hp.length; i++) hf.push([[hp[i][0], hp[i][1], ZF], [hp[i + 1][0], hp[i + 1][1], ZF]]);
              if (k === 1 && hp.length) hd.push(hp[0]);
            }
            st.half.visible = hp.length >= 2; if (hp.length >= 2) st.half.update(hp);
            st.halfFloor.update(hf); st.halfPts.visible = hd.length > 0; if (hd.length) st.halfPts.update(hd);
          }
          // the selected row, the marker and its leaders
          const rowOK = rowReady(Math.round((vv.n - 10) / 5));
          st.rowTube.visible = rowOK; if (rowOK) st.rowTube.update(L.seq(251, (i) => pt(2 + i * 0.02, vv.n, 0.012)));
          const hx = XA(vv.a), hy = YN(vv.n), zs = rowOK ? zf(vv.a, vv.n) : Z0;
          st.hz = zs + 0.05; st.hdl.setPlane([0, 0, 1], [0, 0, st.hz]); st.hdl.at([hx, hy, st.hz]);
          st.leadAt = [hx, hy, zs]; st.leads();
          // words on the plateaus, and on the part of the floor still being computed
          const done = k >= NN, lab = (lb, on, aa, nn, s) => { lb.show(on); if (on) lb.set(pt(aa, nn, 0.1), s); };
          lab(st.lblHi, done && !phone, 3.0, 30, mode === 0 ? T('all satisfiable', 'すべて充足可能') : T('easy', '易しい'));
          lab(st.lblLo, done && !phone, 6.35, mode === 0 ? 30 : 20, mode === 0 ? T('all unsatisfiable', 'すべて充足不能') : T('easy', '易しい'));
          lab(st.lblMid, done && mode === 1, 4.7, 50, T('hardest', '最も難しい'));
          st.lblWait.show(!done); if (!done) st.lblWait.set([0, (YN(nTop) + Y1) / 2, 0]);
          if (st.fitK !== k) { st.fitK = k; S.fitStage?.(); }
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren(); st.bar.replaceChildren();
          const f2 = L.fig(st.v3, { x: [2, 7], y: [10, 50], aspect: 0.7, maxH: 420, xlabel: tx`\(\alpha=m/n\)`, ylabel: tx`\(n\)` });
          f2.raster((x, y) => { const p = gridAt(GP, x, y); return Number.isFinite(p) ? (hMode === 0 ? p : costN(gridAt(GM, x, y))) : 0; }, { cmap: hMode === 0 ? 'seq' : 'warm', res: 4 });
          f2.vline(ALPHA_C, { c: 'c2', dash: '5 4', w: 1.8 });
          f2.handle(a, n, { c: 'hl', bounds: [2, 7, 10, 50], label: tx`\((\alpha,n)\)`, onDrag: (x, y) => { ctx.set('a', Math.round(clamp(Math.round((x - 2) / 0.2) * 0.2 + 2, 2, 7) * 10) / 10, true); ctx.set('n', clamp(Math.round(y / 5) * 5, 10, 50)); } });
        },
      });
      st.ctx = ctx;
    },
  };

  /* ================= 3. certificates: 3-colouring as SAT ================= */
  const COLS = ['muted', 'c1', 'hl', 'c4'];
  const traceCache = {}, countCache = {}, dpllCache = {};
  const clickable = (f, elm, fn, label) => { elm.style.cursor = 'pointer'; elm.setAttribute('tabindex', '0'); elm.setAttribute('role', 'button'); elm.setAttribute('aria-label', label); elm.addEventListener('click', fn); elm.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } }); elm.style.pointerEvents = 'all'; f.layers.ui.appendChild(elm); };
  // clause states under a (partial) colouring: 1 satisfied, -1 violated, 0 undecided (search mode only)
  function clauseStates(cnf, col, partial) {
    return cnf.kind.map((k) => {
      if (k[0] === 'alo') return col[k[1]] ? 1 : partial ? 0 : -1;
      if (k[0] === 'amo') return 1;
      const [, u, w, c] = k, cu = col[u], cw = col[w];
      if (cu === c && cw === c) return -1;
      if (partial && ((cu === 0 && (cw === 0 || cw === c)) || (cw === 0 && cu === c))) return 0;
      return 1;
    });
  }
  D['colouring-certificate'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const gi = v.g, G = GRAPHS[gi], cnf = cnfColouring(G);
      st.cols ||= {}; st.cols[gi] ||= Int8Array.from({ length: G.n }, (_, i) => (i % 3) + 1);
      const tr = (traceCache[gi] ||= backtrackTrace(G)), P3 = (countCache[gi] ??= countColourings(G, 3)), dp = (dpllCache[gi] ||= dpll(cnf.nvars, cnf.cl));
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1), g1 = L.h('div', '', c1), tools = L.h('div', 'lab-syms', c1);
      const cap2 = L.h('p', 'lab-cap', c2), g2 = L.h('div', '', c2);
      const nCl = cnf.cl.length;
      L.setText(cap2, T(tx`The same question as a SAT formula: \(3n=${3 * G.n}\) variables \(x_{v,c}\) (“vertex \(v\) has colour \(c\)”) and \(4n+3m=${nCl}\) clauses, one square each. Teal: satisfied; orange: violated${v.mode === 1 ? '; grey: not yet decided' : ''}. Every clash on the left is a violated edge clause on the right.`, tx`同じ問いを SAT の論理式にしたものです。変数は \(3n=${3 * G.n}\) 個の \(x_{v,c}\)（「頂点 \(v\) の色は \(c\)」）、節は \(4n+3m=${nCl}\) 個で、一つの節を一つの四角で表します。青緑は充足、オレンジは違反${v.mode === 1 ? '、灰色はまだ決まっていない節' : ''}です。左の衝突一つひとつが、右の違反した辺の節に対応します。`));
      const drawGraph = (col, partial, interactive, stuck = -1) => {
        g1.replaceChildren();
        const ys = G.pos.map((q) => q[1]), f = L.fig(g1, { x: [-1.15, 1.15], y: [Math.min(...ys) - 0.15, Math.max(...ys) + 0.15], equal: true, axes: false, maxH: 380 });
        const bad = new Set(conflicts(G, col).map((e) => G.E.indexOf(e)));
        G.E.forEach(([u, w], i) => f.seg(G.pos[u], G.pos[w], bad.has(i) ? { c: 'c2', w: 4 } : { c: 'muted', w: 1.8, op: 0.8 }));
        const r = G.n > 12 ? 8.5 : 10.5;
        G.pos.forEach((p, i) => {
          const c = col[i], d = c ? f.dot(p[0], p[1], { c: COLS[c], r }) : f.dot(p[0], p[1], { c: 'muted', r, hollow: true });
          if (i === stuck) f.dot(p[0], p[1], { c: 'c2', r: r + 5, hollow: true });
          if (interactive) clickable(f, d, () => { st.cols[gi][i] = (st.cols[gi][i] + 1) % 4; ctx.redraw(); }, T(`vertex ${i + 1}: change colour`, `頂点 ${i + 1}：色を変える`));
        });
        return bad.size;
      };
      const drawCNF = (col, partial) => {
        g2.replaceChildren();
        const states = clauseStates(cnf, col, partial), per = 15, s = 100 / per, gap = 0.16 * s;
        const groups = [['alo', T(tx`at least one colour: \(x_{v1}\lor x_{v2}\lor x_{v3}\)`, tx`少なくとも一色：\(x_{v1}\lor x_{v2}\lor x_{v3}\)`)], ['amo', T(tx`at most one: \(\lnot x_{v1}\lor\lnot x_{v2}\), …`, tx`高々一色：\(\lnot x_{v1}\lor\lnot x_{v2}\) など`)], ['edge', T(tx`each edge \(uv\), colour \(c\): \(\lnot x_{uc}\lor\lnot x_{vc}\)`, tx`各辺 \(uv\) と色 \(c\)：\(\lnot x_{uc}\lor\lnot x_{vc}\)`)]];
        const rows = groups.map(([k]) => Math.ceil(cnf.kind.filter((q) => q[0] === k).length / per));
        const H = rows.reduce((A, B) => A + B, 0) * s + groups.length * 9 + 2;
        const f = L.stage(g2, { w: 100, h: H, maxH: 400 });
        let y = H, bad = 0;
        groups.forEach(([k, label], gk) => {
          y -= 7; f.text(0, y, label, { anchor: 'start', small: true });
          y -= 2;
          const ids = cnf.kind.map((q, i) => [q, i]).filter(([q]) => q[0] === k);
          ids.forEach(([, i], j) => {
            const cx = (j % per) * s, cy = y - (Math.floor(j / per) + 1) * s, sv = states[i];
            if (sv < 0) bad++;
            f.rect(cx + gap / 2, cy + gap / 2, s - gap, s - gap, sv > 0 ? { c: 'c3', fill: true, fo: 0.55, nostroke: true, rx: 2 } : sv < 0 ? { c: 'c2', fill: true, fo: 0.95, nostroke: true, rx: 2 } : { c: 'muted', fill: true, fo: 0.18, w: 1, rx: 2 });
          });
          y -= rows[gk] * s;
        });
        return bad;
      };
      const pow3 = 3 ** G.n;
      if (v.mode === 0) {
        const col = st.cols[gi];
        L.setText(cap1, T(tx`The ${G.name[0]}: \(n=${G.n}\) vertices, \(m=${G.E.length}\) edges. Click a vertex to cycle its colour. A proper 3-colouring is a certificate: anyone can check it with \(m\) edge comparisons, while finding one may mean searching \(3^n\) colourings.`, tx`${G.name[1]}：頂点 \(n=${G.n}\) 個、辺 \(m=${G.E.length}\) 本です。頂点をクリックすると色が順に変わります。正しい 3 彩色は証明書です。誰でも \(m\) 回の辺の比較で確かめられますが、見つけるには \(3^n\) 通りの彩色を探す必要があるかもしれません。`));
        const clash = drawGraph(col, false, true), badCl = drawCNF(col, false), unc = col.filter((c) => !c).length;
        const b1 = L.h('button', 'lab-sym is-wide', tools, T('clear', '消す')); b1.type = 'button'; b1.addEventListener('click', () => { st.cols[gi] = new Int8Array(G.n); ctx.redraw(); });
        const ok = clash === 0 && unc === 0;
        L.legend(ctx.host, [{ c: 'c1', kind: 'dot', label: T('colour 1', '色 1') }, { c: 'hl', kind: 'dot', label: T('colour 2', '色 2') }, { c: 'c4', kind: 'dot', label: T('colour 3', '色 3') }, { c: 'c2', label: T('clash: both ends the same colour', '衝突：両端が同じ色') }, { c: 'c3', kind: 'fill', label: T('satisfied clause', '充足された節') }]);
        ctx.readout([
          { k: T('verdict on your colouring', 'あなたの彩色の判定'), v: ok ? T('certificate accepted: a proper 3-colouring', '証明書を受理：正しい 3 彩色') : T(`${clash} clash${clash === 1 ? '' : 'es'}, ${unc} uncoloured`, `衝突 ${clash} 本、未彩色 ${unc} 個`), tone: ok ? 'good' : 'warn' },
          { k: T('violated clauses', '違反した節'), v: tx`\(${badCl}\ /\ ${nCl}\)` },
          { k: T('cost to verify, size of the search space', '検証のコスト、探索空間の大きさ'), v: T(tx`\(m=${G.E.length}\) checks, \(3^{${G.n}}=${sci(pow3)}\) colourings`, tx`\(m=${G.E.length}\) 回の確認、\(3^{${G.n}}=${sci(pow3)}\) 通りの彩色`), tone: 'key' },
          { k: T('proper 3-colourings that exist; DPLL on the formula', '存在する正しい 3 彩色の数、論理式への DPLL'), v: T(tx`\(${sci(P3)}\); ${dp.sat ? 'satisfiable' : 'unsatisfiable'} in ${dp.nodes} nodes`, tx`\(${sci(P3)}\)、${dp.nodes} ノードで${dp.sat ? '充足可能' : '充足不能'}`) },
        ], P3 === 0 ? T('This graph has no proper 3-colouring, and no colouring you try can prove that: a “no” answer has no short certificate in general. That asymmetry between yes and no is the question NP versus coNP.', 'このグラフには正しい 3 彩色がありません。どんな彩色を試してもそれを証明することはできません。一般に「いいえ」の答えには短い証明書がありません。この「はい」と「いいえ」の非対称が、NP 対 coNP の問題です。') : T('The reduction is a translation: colourings become assignments, clashes become violated clauses, and the formula is satisfiable exactly when the graph is 3-colourable. Any fast SAT algorithm would therefore colour graphs fast.', '帰着は翻訳です。彩色は割り当てに、衝突は違反した節に移り、論理式が充足可能であるのはグラフが 3 彩色可能なときに限ります。したがって SAT の速いアルゴリズムがあれば、グラフも速く彩色できます。'));
      } else {
        const col = new Int8Array(G.n), rate = Math.max(8, tr.ev.length / 14); let k = 0;
        L.setText(cap1, T(tx`Backtracking search on the ${G.name[0]} (\(n=${G.n}\), \(m=${G.E.length}\)): colour the vertices one by one in breadth-first order, try colours 1, 2, 3, and back up when every colour clashes. Press Play to watch it.`, tx`${G.name[1]}（\(n=${G.n}\)、\(m=${G.E.length}\)）でのバックトラック探索です。幅優先の順に頂点を一つずつ彩色し、色 1、2、3 を試し、どの色も衝突するときは後戻りします。再生を押すと様子が見られます。`));
        L.legend(ctx.host, [{ c: 'c1', kind: 'dot', label: T('colour 1', '色 1') }, { c: 'hl', kind: 'dot', label: T('colour 2', '色 2') }, { c: 'c4', kind: 'dot', label: T('colour 3', '色 3') }, { c: 'c2', label: T('clash being tried', '試している衝突') }, { c: 'muted', kind: 'fill', label: T('undecided clause', '未決定の節') }]);
        const show = (idx) => {
          if (idx < k) { col.fill(0); k = 0; }
          for (; k < idx; k++) { const [vv, cc] = tr.ev[k]; col[vv] = cc; }
          const fail = idx >= tr.ev.length && !tr.found, shown = fail ? Int8Array.from(tr.best.col) : col;
          const fg = drawGraph(shown, true, false, fail ? tr.best.stuck : -1); drawCNF(shown, true); void fg;
          const tried = tr.ev.slice(0, idx).filter((e) => e[1] > 0).length, done = idx >= tr.ev.length;
          ctx.readout([
            { k: T('colours tried so far', 'これまでに試した色'), v: tx`\(${tried}\ /\ ${tr.nodes}\)`, tone: 'key' },
            { k: T('result', '結果'), v: done ? (tr.found ? T('a proper 3-colouring found', '正しい 3 彩色が見つかった') : T(`search exhausted: not 3-colourable. Shown: the deepest partial colouring, ${tr.best.col.filter((c) => c).length} of ${G.n} vertices; the ringed vertex clashes in every colour`, `探索を尽くした：3 彩色不能。図は最も深く進んだ部分彩色（${G.n} 頂点中 ${tr.best.col.filter((c) => c).length} 個）で、輪で囲んだ頂点はどの色でも衝突します`)) : T('searching', '探索中'), tone: done ? (tr.found ? 'good' : 'warn') : undefined },
            { k: T('blind enumeration would try', 'しらみつぶしなら'), v: T(tx`\(3^{${G.n}}=${sci(pow3)}\) colourings`, tx`\(3^{${G.n}}=${sci(pow3)}\) 通りの彩色`) },
          ], T('Pruning at the first clash makes the search far smaller than 3ⁿ on these graphs, but no known method avoids exponential growth on every graph: 3-colouring is NP-complete.', '最初の衝突で枝を刈るので、これらのグラフでは探索は 3ⁿ よりはるかに小さくなります。しかし、どんなグラフでも指数的な増大を避けられる方法は知られていません。3 彩色は NP 完全です。').replace(/3ⁿ/g, tx`\(3^n\)`));
        };
        st.anim = L.animator(ctx.host, (dt, t, lab) => {
          const idx = Math.min(tr.ev.length, Math.floor(t * rate));
          show(idx);
          if (lab) L.setText(lab, T(`step ${idx} of ${tr.ev.length}`, `${tr.ev.length} 手中 ${idx} 手目`));
          return idx < tr.ev.length;
        }, { autoplay: false, once: true, initialT: 1e6, playLabel: T('Play: run the search', '再生：探索を実行') });
      }
    },
  };
})();
