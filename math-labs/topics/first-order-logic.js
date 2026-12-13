'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * Formulas are arrays: ['atom', P, [t1, ...]], ['eq', s, t], ['not', A], ['and' | 'or' | 'imp', A, B], ['all' | 'ex', x, A].
   * Terms are strings: the variables x, y, z and constants (a, b, c1, c2, ...).
   * A structure is {dom, I, c}: a domain (an array), an interpretation I[P](...elements) -> boolean of each relation
   * symbol, and the elements c[k] named by the constants (a constant with no entry names itself).
   * sat(M, phi, s) is Tarski's definition of truth, clause by clause, under the assignment s.
   * 1. Two-quantifier sentences Q1 u Q2 v psi(u, v) about a directed graph (E = the edge relation, loops allowed),
   *    evaluated as a table psi(a, b): the inner quantifier reads each row, the outer one reads the column of verdicts.
   * 2. Compactness. Order: the fragment T_n = Th(N, <, 0, S) + {m < c : 1 <= m <= n} (m a numeral) holds in N exactly
   *    when c > n. Graph: a path of length d from a to b satisfies delta_m ("no path of length <= m from a to b") exactly
   *    when d > m. Both theories, taken whole, have models only of the shape drawn on the right: N + Z (k + 1 copies),
   *    and a ray from a, a ray from b and k two-way infinite lines.
   * 3. A semantic tableau: rules alpha (and), beta (or, split), gamma (for all, instantiate with every constant on the
   *    branch) and delta (exists, a fresh constant), applied in that priority (alpha, delta, beta, gamma), gamma fair in
   *    the constants. A branch closes on an atom and its negation. A finished open branch is a Hintikka set, and the
   *    structure on its constants that makes exactly its atoms true is a countermodel to the root sentence.
   */
  const At = (p, ...args) => ['atom', p, args];
  const Eq = (s, t) => ['eq', s, t];
  const Not = (a) => ['not', a];
  const And = (a, b) => ['and', a, b];
  const Or = (a, b) => ['or', a, b];
  const Imp = (a, b) => ['imp', a, b];
  const All = (x, a) => ['all', x, a];
  const Ex = (x, a) => ['ex', x, a];
  const ser = (f) => (f[0] === 'atom' ? `${f[1]}(${f[2].join(',')})` : f[0] === 'eq' ? `${f[1]}=${f[2]}` : f[0] === 'not' ? `~${ser(f[1])}`
    : f[0] === 'all' || f[0] === 'ex' ? `${f[0]} ${f[1]}.${ser(f[2])}` : `(${ser(f[1])} ${f[0]} ${ser(f[2])})`);
  const termTeX = (t) => (/^c\d+$/.test(t) ? `c_{${t.slice(1)}}` : t);
  const OPS = { and: '\\wedge', or: '\\vee', imp: '\\to' };
  function tex(f, top = true) {
    switch (f[0]) {
      case 'atom': return f[2].length ? `${f[1]}(${f[2].map(termTeX).join(',')})` : f[1];
      case 'eq': return `${termTeX(f[1])}=${termTeX(f[2])}`;
      case 'not': return f[1][0] === 'eq' ? `${termTeX(f[1][1])}\\neq ${termTeX(f[1][2])}` : `\\neg ${tex(f[1], false)}`;
      case 'all': return `\\forall ${f[1]}\\,${tex(f[2], false)}`;
      case 'ex': return `\\exists ${f[1]}\\,${tex(f[2], false)}`;
      default: { const s = `${tex(f[1], false)}${OPS[f[0]]} ${tex(f[2], false)}`; return top ? s : `(${s})`; }
    }
  }
  // rough rendered width (px) of a TeX string at the figure label size
  function texW(s) {
    let w = 0;
    const eat = (re, px) => { s = s.replace(re, (m, d) => { w += typeof px === 'function' ? px(d) : px; return ''; }); };
    eat(/\\(forall|exists)/g, 9.5); eat(/\\to/g, 21); eat(/\\(wedge|vee)/g, 17); eat(/\\neq/g, 18); eat(/\\neg/g, 10.5); eat(/\\,/g, 2.2); eat(/_\{(\d+)\}/g, (d) => 5.6 * d.length);
    for (const ch of s) w += ch === ' ' ? 0 : '(),'.includes(ch) ? 5.2 : ch === '=' ? 18 : 7.8;
    return w;
  }

  /* Tarski's truth definition */
  const val = (M, t, s) => (s && Object.prototype.hasOwnProperty.call(s, t) ? s[t] : M.c && Object.prototype.hasOwnProperty.call(M.c, t) ? M.c[t] : t);
  function sat(M, f, s = {}) {
    switch (f[0]) {
      case 'atom': return !!M.I[f[1]](...f[2].map((t) => val(M, t, s)));
      case 'eq': return val(M, f[1], s) === val(M, f[2], s);
      case 'not': return !sat(M, f[1], s);
      case 'and': return sat(M, f[1], s) && sat(M, f[2], s);
      case 'or': return sat(M, f[1], s) || sat(M, f[2], s);
      case 'imp': return !sat(M, f[1], s) || sat(M, f[2], s);
      case 'all': return M.dom.every((d) => sat(M, f[2], Object.assign({}, s, { [f[1]]: d })));
      case 'ex': return M.dom.some((d) => sat(M, f[2], Object.assign({}, s, { [f[1]]: d })));
    }
    throw new Error('not a formula');
  }
  const symbols = (f, out = new Set()) => { if (f[0] === 'atom') out.add(f[1]); else if (f[0] === 'not') symbols(f[1], out); else if (f[0] === 'all' || f[0] === 'ex') symbols(f[2], out); else if (f[0] !== 'eq') { symbols(f[1], out); symbols(f[2], out); } return out; };

  /* ---- 1. truth in a finite directed graph ---- */
  const E = (x, y) => At('E', x, y);
  const PH1 = [
    All('x', Ex('y', E('x', 'y'))),
    Ex('y', All('x', E('x', 'y'))),
    All('x', All('y', Imp(E('x', 'y'), E('y', 'x')))),
    All('x', All('y', Imp(Not(Eq('x', 'y')), Or(E('x', 'y'), E('y', 'x'))))),
    Ex('x', All('y', Imp(Not(Eq('x', 'y')), E('x', 'y')))),
    All('x', Ex('y', And(E('x', 'y'), Not(E('y', 'x'))))),
  ];
  const graphM = (adj) => ({ dom: adj.map((_, i) => i), I: { E: (i, j) => adj[i][j] } });
  // preset structures on {0, ..., n-1}: directed cycle, strict order, undirected cycle, everyone points to 0
  function presetAdj(G, n) {
    return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => {
      if (G === 0) return j === (i + 1) % n;
      if (G === 1) return i < j;
      if (G === 2) return i !== j && (j === (i + 1) % n || i === (j + 1) % n);
      return j === 0;
    }));
  }
  // Q1 u Q2 v psi: the table psi(a, b), the verdict of each row (inner quantifier) and of the sentence (outer)
  function evalTwo(adj, phi) {
    const M = graphM(adj), n = adj.length, outer = phi[0], ov = phi[1], inner = phi[2][0], iv = phi[2][1], psi = phi[2][2];
    const grid = adj.map((_, a) => adj.map((__, b) => sat(M, psi, { [ov]: a, [iv]: b })));
    const rowVal = grid.map((r) => (inner === 'ex' ? r.some(Boolean) : r.every(Boolean)));
    const rowWit = grid.map((r) => r.findIndex((x) => (inner === 'ex' ? x : !x)));
    const value = outer === 'all' ? rowVal.every(Boolean) : rowVal.some(Boolean);
    const wit = rowVal.findIndex((x) => (outer === 'all' ? !x : x));
    return { grid, rowVal, rowWit, value, wit, outer, ov, inner, iv, psi, n };
  }
  // all directed graphs (loops allowed) on n vertices
  function* allGraphs(n) {
    const N = n * n;
    for (let m = 0; m < 2 ** N; m++) yield Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => ((m >> (i * n + j)) & 1) === 1));
  }
  const countModels = (phi, n) => { let k = 0; for (const g of allGraphs(n)) if (sat(graphM(g), phi)) k++; return k; };

  /* ---- 2. compactness ---- */
  // the finite model of a fragment: order, c named by the number cv; graph, a path of length cv from a = v_0 to b = v_cv
  function pathDist(len) {
    const nb = (i) => [i - 1, i + 1].filter((j) => j >= 0 && j <= len), dist = Array(len + 1).fill(Infinity), q = [0]; dist[0] = 0;
    while (q.length) { const i = q.shift(); for (const j of nb(i)) if (dist[j] === Infinity) { dist[j] = dist[i] + 1; q.push(j); } }
    return dist[len];
  }
  const sentenceHolds = (mode, m, cv) => (mode === 0 ? m < cv : pathDist(cv) > m);
  const fragmentHolds = (mode, n, cv) => { for (let m = 1; m <= n; m++) if (!sentenceHolds(mode, m, cv)) return false; return true; };
  const trueCount = (mode, n, cv) => { let k = 0; for (let m = 1; m <= n; m++) if (sentenceHolds(mode, m, cv)) k++; return k; };
  const leastModel = (mode, n) => { for (let cv = 1; cv < n + 40; cv++) if (fragmentHolds(mode, n, cv)) return cv; return Infinity; };
  // windows of the limit models: N + Z (k + 1 copies) as pairs [copy, integer], copy 0 is N; c = [1, 0]
  function limitOrder(k, R) {
    const pts = []; for (let i = 0; i <= R; i++) pts.push([0, i]);
    for (let j = 1; j <= k + 1; j++) for (let i = -R; i <= R; i++) pts.push([j, i]);
    return pts;
  }
  const lessOrder = (p, q) => p[0] < q[0] || (p[0] === q[0] && p[1] < q[1]);
  // a ray from a, a ray from b and k two-way lines, cut off at radius R: vertices and edges
  function limitGraph(k, R) {
    const V = [], Ed = [];
    for (const r of ['a', 'b']) for (let i = 0; i <= R; i++) { V.push(`${r}${i}`); if (i) Ed.push([`${r}${i - 1}`, `${r}${i}`]); }
    for (let j = 1; j <= k; j++) for (let i = -R; i <= R; i++) { V.push(`z${j}:${i}`); if (i > -R) Ed.push([`z${j}:${i - 1}`, `z${j}:${i}`]); }
    return { V, Ed };
  }
  function graphDist(G, s, t) {
    const nb = new Map(G.V.map((v) => [v, []])); for (const [u, w] of G.Ed) { nb.get(u).push(w); nb.get(w).push(u); }
    const d = new Map([[s, 0]]), q = [s];
    while (q.length) { const u = q.shift(); for (const w of nb.get(u)) if (!d.has(w)) { d.set(w, d.get(u) + 1); q.push(w); } }
    return d.has(t) ? d.get(t) : Infinity;
  }

  /* ---- 3. the semantic tableau ---- */
  const P = (x) => At('P', x), Q = (x) => At('Q', x), R = (x, y) => At('R', x, y);
  const PRE3 = [
    Imp(And(All('x', Imp(P('x'), Q('x'))), P('a')), Q('a')),
    Imp(All('x', Imp(P('x'), Q('x'))), Imp(Ex('x', P('x')), Ex('x', Q('x')))),
    Imp(Ex('x', All('y', R('x', 'y'))), All('y', Ex('x', R('x', 'y')))),
    Ex('x', Imp(P('x'), All('y', P('y')))),
    Imp(All('x', Or(P('x'), Q('x'))), Or(All('x', P('x')), All('x', Q('x')))),
    Imp(And(Ex('x', P('x')), Ex('x', Q('x'))), Ex('x', And(P('x'), Q('x')))),
    Imp(All('y', Ex('x', R('x', 'y'))), Ex('x', All('y', R('x', 'y')))),
  ];
  const VALID3 = [true, true, true, true, false, false, false];
  function kind(f) {
    if (f[0] === 'and') return ['a', [f[1], f[2]]];
    if (f[0] === 'or') return ['b', [f[1]], [f[2]]];
    if (f[0] === 'imp') return ['b', [Not(f[1])], [f[2]]];
    if (f[0] === 'ex') return ['d', f[1], f[2], false];
    if (f[0] === 'all') return ['g', f[1], f[2], false];
    if (f[0] === 'not') {
      const g = f[1];
      if (g[0] === 'not') return ['a', [g[1]]];
      if (g[0] === 'or') return ['a', [Not(g[1]), Not(g[2])]];
      if (g[0] === 'imp') return ['a', [g[1], Not(g[2])]];
      if (g[0] === 'and') return ['b', [Not(g[1])], [Not(g[2])]];
      if (g[0] === 'all') return ['d', g[1], g[2], true];
      if (g[0] === 'ex') return ['g', g[1], g[2], true];
    }
    return ['l'];
  }
  function subst(f, x, c) {
    switch (f[0]) {
      case 'atom': return ['atom', f[1], f[2].map((t) => (t === x ? c : t))];
      case 'eq': return ['eq', f[1] === x ? c : f[1], f[2] === x ? c : f[2]];
      case 'not': return ['not', subst(f[1], x, c)];
      case 'all': case 'ex': return f[1] === x ? f : [f[0], f[1], subst(f[2], x, c)];
      default: return [f[0], subst(f[1], x, c), subst(f[2], x, c)];
    }
  }
  // constants of a sentence, in order of first appearance (terms that are not bound variables)
  function consts(f, out = [], bound = []) {
    if (f[0] === 'atom') { for (const t of f[2]) if (!bound.includes(t) && !out.includes(t)) out.push(t); }
    else if (f[0] === 'eq') { for (const t of [f[1], f[2]]) if (!bound.includes(t) && !out.includes(t)) out.push(t); }
    else if (f[0] === 'not') consts(f[1], out, bound);
    else if (f[0] === 'all' || f[0] === 'ex') consts(f[2], out, bound.concat([f[1]]));
    else { consts(f[1], out, bound); consts(f[2], out, bound); }
    return out;
  }
  const isAtom = (f) => f[0] === 'atom' || f[0] === 'eq';
  const isLit = (f) => isAtom(f) || (f[0] === 'not' && isAtom(f[1]));
  function tableau(phi, maxSteps = 400) {
    let ln = 0;
    const mk = (f, rule, from, step, inst) => ({ n: ++ln, f, rule, from, step, inst });
    const root = { lines: [mk(Not(phi), '', 0, 0)], kids: [], parent: null, st: 'open', used: new Set(), gam: new Set() };
    const branch = (node) => { const chain = []; for (let p = node; p; p = p.parent) chain.push(p); const out = []; for (let i = chain.length - 1; i >= 0; i--) out.push(...chain[i].lines); return out; };
    const leaves = (node, out = []) => { if (!node.kids.length) out.push(node); else node.kids.forEach((k) => leaves(k, out)); return out; };
    const close = (node) => {
      const bl = branch(node), pos = new Map();
      for (const l of bl) if (isAtom(l.f) && !pos.has(ser(l.f))) pos.set(ser(l.f), l.n);
      for (const l of bl) {
        if (l.f[0] === 'not' && isAtom(l.f[1]) && pos.has(ser(l.f[1]))) { node.st = 'closed'; node.clash = [pos.get(ser(l.f[1])), l.n]; return true; }
        if (l.f[0] === 'not' && l.f[1][0] === 'eq' && l.f[1][1] === l.f[1][2]) { node.st = 'closed'; node.clash = [l.n, l.n]; return true; }
      }
      return false;
    };
    const fresh = (cs) => { let i = 1; while (cs.includes(`c${i}`)) i++; return `c${i}`; };
    const hasRule = (leaf) => {
      const bl = branch(leaf), cs = [];
      for (const l of bl) consts(l.f, cs);
      if (bl.some((l) => !leaf.used.has(l.n) && 'adb'.includes(kind(l.f)[0]))) return true;
      const pool = cs.length ? cs : [fresh(cs)];
      return bl.some((l) => kind(l.f)[0] === 'g' && pool.some((c) => !leaf.gam.has(`${l.n}|${c}`)));
    };
    let steps = 0;
    close(root);
    for (;;) {
      const leaf = leaves(root).find((l) => l.st === 'open');
      if (!leaf) break;
      if (!hasRule(leaf)) { leaf.st = 'sat'; continue; }
      if (steps >= maxSteps) break;
      const bl = branch(leaf), cs = [];
      for (const l of bl) consts(l.f, cs);
      const next = steps + 1;
      let done = false;
      for (const l of bl) { // alpha
        if (leaf.used.has(l.n)) continue; const k = kind(l.f); if (k[0] !== 'a') continue;
        leaf.used.add(l.n); for (const g of k[1]) leaf.lines.push(mk(g, 'α', l.n, next)); done = true; break;
      }
      if (!done) for (const l of bl) { // delta
        if (leaf.used.has(l.n)) continue; const k = kind(l.f); if (k[0] !== 'd') continue;
        leaf.used.add(l.n); const c = fresh(cs), g = subst(k[2], k[1], c);
        leaf.lines.push(mk(k[3] ? Not(g) : g, 'δ', l.n, next, c)); done = true; break;
      }
      if (!done) for (const l of bl) { // beta
        if (leaf.used.has(l.n)) continue; const k = kind(l.f); if (k[0] !== 'b') continue;
        leaf.used.add(l.n);
        const kid = (fs) => ({ lines: fs.map((g) => mk(g, 'β', l.n, next)), kids: [], parent: leaf, st: 'open', used: new Set(leaf.used), gam: new Set(leaf.gam) });
        leaf.kids = [kid(k[1]), kid(k[2])]; leaf.st = 'split'; leaf.kids.forEach(close); done = true; break;
      }
      if (!done) { // gamma, fair: constant by constant
        const gl = bl.filter((l) => kind(l.f)[0] === 'g');
        if (gl.length) {
          const pool = cs.length ? cs : [fresh(cs)];
          outer: for (const c of pool) for (const l of gl) {
            const key = `${l.n}|${c}`; if (leaf.gam.has(key)) continue;
            leaf.gam.add(key); const k = kind(l.f), g = subst(k[2], k[1], c);
            leaf.lines.push(mk(k[3] ? Not(g) : g, 'γ', l.n, next, c)); done = true; break outer;
          }
        }
      }
      if (!done) { leaf.st = 'sat'; continue; }
      steps = next;
      if (leaf.st === 'open') close(leaf);
    }
    const lv = leaves(root);
    return { root, steps, leaves: lv, branch, finished: !lv.some((l) => l.st === 'open'), closed: lv.every((l) => l.st === 'closed'), lines: ln };
  }
  // the structure read off an open branch: domain = its constants, exactly its atoms true
  function countermodel(bl, phi) {
    const cs = []; for (const l of bl) consts(l.f, cs);
    if (!cs.length) cs.push('c1');
    const pos = new Set(bl.filter((l) => isAtom(l.f)).map((l) => ser(l.f))), I = {};
    for (const s of symbols(phi)) I[s] = (...args) => pos.has(ser(['atom', s, args]));
    const lits = bl.filter((l) => isLit(l.f)).map((l) => l.f);
    return { dom: cs, I, c: {}, lits };
  }

  const M = { At, Eq, Not, And, Or, Imp, All, Ex, ser, tex, texW, sat, symbols, PH1, graphM, presetAdj, evalTwo, allGraphs, countModels,
    pathDist, sentenceHolds, fragmentHolds, trueCount, leastModel, limitOrder, lessOrder, limitGraph, graphDist,
    PRE3, VALID3, kind, subst, consts, tableau, countermodel };
  (window.LabModels = window.LabModels || {})['first-order-logic'] = M;

  /* shared drawing helpers */
  const tf = (b) => (b ? T('true', '真') : T('false', '偽'));
  const quantTeX = (q) => (q === 'all' ? '\\forall ' : '\\exists ');
  const ring = (f, x, y, r, c, w = 3, dash) => { const e = f.dot(x, y, { c, r, hollow: true }); e.style.strokeWidth = String(w); if (dash) e.style.strokeDasharray = dash; e.style.fill = 'none'; e.style.pointerEvents = 'none'; return e; };
  const quiet = (e) => { if (e) e.style.pointerEvents = 'none'; return e; };

  /* ================= 1. truth in a structure ================= */
  const VTX = (i, n) => [Math.cos(PI / 2 - (TAU * i) / n), Math.sin(PI / 2 - (TAU * i) / n)];
  const GNAME = [T('directed cycle', '有向サイクル'), T('strict order', '狭義の順序'), T('undirected cycle', '無向サイクル'), T('everyone points to 1', '全員が 1 を指す')];
  const NOTE1 = [
    T(tx`\(\forall x\,\exists y\,E(x,y)\): every vertex has an out-neighbor. Each row of the table needs one teal cell, a witness, and the witness may change from row to row.`, tx`\(\forall x\,\exists y\,E(x,y)\)：どの頂点にも出ていく辺があります。表のどの行にも青緑のマス、つまり証拠が一つ必要で、証拠は行ごとに変わってかまいません。`),
    T(tx`\(\exists y\,\forall x\,E(x,y)\): one vertex receives an edge from every vertex, itself included. Now a single \(y\) must work for all \(x\) at once. Compare the directed cycle: the first sentence is true there, this one is false. Swapping the quantifiers changes the meaning.`, tx`\(\exists y\,\forall x\,E(x,y)\)：ある一つの頂点が、自分自身も含むすべての頂点から辺を受け取ります。今度はただ一つの \(y\) がすべての \(x\) に対して同時に働かなければなりません。有向サイクルと比べてください。最初の文はそこで真ですが、この文は偽です。量化子を入れ替えると意味が変わります。`),
    T(tx`Symmetry: every edge has its reverse. A false cell in this table is a one-way edge, a counterexample to the inner \(\forall\).`, tx`対称性：どの辺にも逆向きの辺があります。この表の偽のマスは一方通行の辺で、内側の \(\forall\) への反例です。`),
    T(tx`Totality: any two different vertices are joined in at least one direction. The strict order is total; a directed cycle on four or more vertices is not.`, tx`全域性：異なる 2 頂点は少なくとも一方向で結ばれています。狭義の順序は全域的ですが、4 頂点以上の有向サイクルはそうではありません。`),
    T(tx`A source: some vertex sends an edge to every other vertex. Here the outer quantifier is \(\exists\), so one true row is enough.`, tx`源：ある頂点が他のすべての頂点へ辺を出しています。ここでは外側の量化子が \(\exists\) なので、真の行が一つあれば十分です。`),
    T(tx`Every vertex has an edge that is not returned. The undirected cycle fails at every row; the directed cycle on three or more vertices satisfies it.`, tx`どの頂点にも、返ってこない辺があります。無向サイクルはすべての行で失敗し、3 頂点以上の有向サイクルはこれを満たします。`),
  ];
  D['fol-tarski'] = {
    render(ctx, v) {
      const st = ctx.state, pi = clamp(Math.round(v.phi), 0, PH1.length - 1), G = clamp(Math.round(v.G), 0, 3), n = clamp(Math.round(v.n), 2, 6), a = clamp(Math.round(v.a), 1, n) - 1;
      const key = `${G}:${n}`;
      if (st.key !== key || !st.adj) { st.key = key; st.adj = presetAdj(G, n); st.sel = null; st.edited = false; }
      const adj = st.adj, phi = PH1[pi], r = evalTwo(adj, phi), ov = r.ov, iv = r.iv;
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The structure \(M\): a directed graph on \(\{1,\dots,${n}\}\), with \(E\) interpreted as its edges. Click a vertex and then another to add or remove that edge (the same vertex twice gives a loop). Drag the gold handle to choose the value of the outer variable \(${ov}\).`,
        tx`構造 \(M\) は \(\{1,\dots,${n}\}\) 上の有向グラフで、\(E\) をその辺と解釈します。頂点を一つクリックしてから別の頂点をクリックすると、その辺を加えたり除いたりできます（同じ頂点を 2 回クリックするとループです）。金色のハンドルをドラッグすると、外側の変数 \(${ov}\) の値を選べます。`));
      const g1 = L.h('div', '', c1);
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Tarski's clauses as a table. The cell in row \(${ov}=i\), column \(${iv}=j\) is the truth value of \(${tex(r.psi)}\) under the assignment \(${ov}\mapsto i,\ ${iv}\mapsto j\). The inner \(${quantTeX(r.inner)}${iv}\) reads each row, the outer \(${quantTeX(r.outer)}${ov}\) reads the column of verdicts.`,
        tx`タルスキの条項を表にしたものです。行 \(${ov}=i\)、列 \(${iv}=j\) のマスは、割り当て \(${ov}\mapsto i,\ ${iv}\mapsto j\) のもとでの \(${tex(r.psi)}\) の真理値です。内側の \(${quantTeX(r.inner)}${iv}\) が各行を読み、外側の \(${quantTeX(r.outer)}${ov}\) が判定の列を読みます。`));
      const g2 = L.h('div', '', c2), leg = L.h('div', '', ctx.host);

      /* the graph */
      const f = L.fig(g1, { x: [-1.62, 1.62], y: [-1.52, 1.52], equal: true, maxH: 400, axes: false, grid: false });
      const sc = f.X(1) - f.X(0), vr = 14 / sc, bs = r.rowWit[a], hasB = bs >= 0;
      const away = (pts, p, rr) => pts.filter((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) > rr);
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        if (!adj[i][j]) continue;
        const p = VTX(i, n), q = VTX(j, n), hot = i === a || j === a, sty = { c: 'c1', w: hot ? 2.6 : 1.6, op: hot ? 1 : 0.6, arrow: true };
        if (i === j) {
          const u = [p[0], p[1]], cc = [p[0] * (1 + vr * 1.25 + 0.06), p[1] * (1 + vr * 1.25 + 0.06)], rl = vr * 1.15 + 0.06, th0 = Math.atan2(p[1] - cc[1], p[0] - cc[0]);
          const pts = away(L.sample(0, 1, 80, (s) => [cc[0] + rl * Math.cos(th0 + 0.02 + s * (TAU - 0.04)), cc[1] + rl * Math.sin(th0 + 0.02 + s * (TAU - 0.04))]), u, vr * 1.04);
          if (pts.length > 2) f.line(pts, sty);
          continue;
        }
        const both = adj[j][i], dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len, bend = both ? 0.2 : 0;
        const ctl = [(p[0] + q[0]) / 2 + bend * nx, (p[1] + q[1]) / 2 + bend * ny];
        const pts = L.sample(0, 1, 40, (s) => [(1 - s) ** 2 * p[0] + 2 * s * (1 - s) * ctl[0] + s * s * q[0], (1 - s) ** 2 * p[1] + 2 * s * (1 - s) * ctl[1] + s * s * q[1]]);
        const cut = away(away(pts, p, vr * 1.05), q, vr * 1.1);
        if (cut.length > 1) f.line(cut, sty);
      }
      const [ax, ay] = VTX(a, n);
      ring(f, ax, ay, 19, 'hl', 3.5);
      if (hasB) { const [bx, by] = VTX(bs, n); ring(f, bx, by, bs === a ? 24 : 19, r.inner === 'ex' ? 'c3' : 'c2', 3); }
      for (let i = 0; i < n; i++) {
        const [x, y] = VTX(i, n), e = f.dot(x, y, { c: st.sel === i ? 'c4' : 'ink', r: 13, hollow: true });
        e.style.cursor = 'pointer'; e.setAttribute('tabindex', '0'); e.setAttribute('role', 'button');
        e.setAttribute('aria-label', st.sel === null ? T(`vertex ${i + 1}: choose as the tail of an edge`, `頂点 ${i + 1}：辺の始点に選ぶ`) : T(`vertex ${i + 1}: toggle the edge from ${st.sel + 1}`, `頂点 ${i + 1}：${st.sel + 1} からの辺を切り替える`));
        if (st.sel === i) e.style.strokeWidth = '3.5';
        const hit = () => { if (st.sel === null) st.sel = i; else { adj[st.sel][i] = !adj[st.sel][i]; st.sel = null; st.edited = true; } ctx.redraw(); };
        e.addEventListener('click', hit);
        e.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); hit(); } });
        quiet(f.text(x, y, String(i + 1), { dy: 4.4 }));
      }
      const [hx, hy] = [ax * 1.36, ay * 1.36];
      quiet(f.text(hx, hy, tx`\(${ov}\)`, { anchor: hx >= -0.05 ? 'start' : 'end', dx: hx >= -0.05 ? 13 : -13, dy: 5, c: 'hl' }));
      f.handle(hx, hy, { c: 'hl', label: T(`value of ${ov}`, `${ov} の値`), onDrag: (x, y) => {
        const ang = Math.atan2(y, x); let best = 0, bd = Infinity;
        for (let i = 0; i < n; i++) { const [px, py] = VTX(i, n); let d = Math.abs(Math.atan2(py, px) - ang); d = Math.min(d, TAU - d); if (d < bd) { bd = d; best = i; } }
        if (best !== a) ctx.set('a', best + 1);
      } });

      /* the table of psi(i, j) */
      const W = n + 3.9, ft = L.fig(g2, { x: [-1.5, W - 1.5], y: [-(n + 1.55), 1.25], equal: true, maxH: 400, axes: false, grid: false });
      ft.rect(-1.35, -a - 0.5, n + 3.2, 1, { c: 'hl', fill: 'hl', fo: 0.16, nostroke: true, layer: 'under' });
      ft.text(-0.62, 0.55, tx`\(${ov}\backslash ${iv}\)`, { c: 'muted' });
      for (let j = 0; j < n; j++) ft.text(j + 0.5, 0.6, String(j + 1), { c: 'muted' });
      for (let i = 0; i < n; i++) {
        ft.text(-0.45, -i - 0.14, String(i + 1), { c: i === a ? 'ink' : 'muted' });
        for (let j = 0; j < n; j++) {
          const t = r.grid[i][j];
          ft.rect(j + 0.07, -i - 0.43, 0.86, 0.86, t ? { c: 'c3', fill: 'c3', fo: 0.72, w: 1 } : { c: 'muted', fill: 'plate', fo: 1, w: 1, op: 0.6 });
        }
        const wj = r.rowWit[i];
        if (wj >= 0) { const e = ft.rect(wj + 0.02, -i - 0.48, 0.96, 0.96, { c: r.inner === 'ex' ? 'c3' : 'c2', fill: false, w: 3 }); e.style.fill = 'none'; }
        ft.text(n + 0.35, -i - 0.14, tf(r.rowVal[i]), { anchor: 'start', c: r.rowVal[i] ? 'c3' : 'c2' });
      }
      ft.seg([-1.3, -n + 0.35], [n + 2.3, -n + 0.35], { c: 'muted', w: 1 });
      ft.text(n + 0.35, -n - 0.42, tx`\(${quantTeX(r.inner)}${iv}\)`, { anchor: 'start', c: 'muted' });
      ft.text(n + 0.35, -n - 1.15, tx`\(${quantTeX(r.outer)}${ov}\):`, { anchor: 'end', dx: -2 });
      ft.text(n + 0.45, -n - 1.15, tf(r.value), { anchor: 'start', c: r.value ? 'c3' : 'c2' });

      L.legend(leg, [{ c: 'c1', label: T(tx`edges of \(M\), the relation \(E^M\)`, tx`\(M\) の辺、つまり関係 \(E^M\)`) }, { c: 'hl', kind: 'dot', label: T(tx`the value of \(${ov}\) (drag)`, tx`\(${ov}\) の値（ドラッグ）`) }, { c: 'c3', kind: 'fill', label: T(tx`true cell; ringed: a witness for \(\exists\)`, tx`真のマス、囲みは \(\exists\) の証拠`) }, { c: 'c2', kind: 'dot', label: T(tx`ringed: a counterexample to \(\forall\)`, tx`囲み：\(\forall\) への反例`) }]);

      const ne = adj.reduce((s, rr) => s + rr.filter(Boolean).length, 0);
      const rowTxt = hasB ? (r.inner === 'ex' ? T(tx`witness \(${iv}=${bs + 1}\)`, tx`証拠 \(${iv}=${bs + 1}\)`) : T(tx`counterexample \(${iv}=${bs + 1}\)`, tx`反例 \(${iv}=${bs + 1}\)`)) : (r.inner === 'ex' ? T('no witness', '証拠なし') : T('no counterexample', '反例なし'));
      const items = [
        { k: T('sentence', '文'), v: tx`\(${tex(phi)}\)` },
        { k: tx`\(M\models\varphi\)?`, v: tf(r.value), tone: r.value ? 'good' : 'warn' },
        { k: tx`\(${ov}\mapsto ${a + 1}\)`, v: rowTxt },
        { k: tx`\(|M|,\ |E^M|\)`, v: tx`\(${n},\ ${ne}\)` },
      ];
      let note = NOTE1[pi];
      if (st.sel !== null) note = T(`Vertex ${st.sel + 1} is selected. Click the vertex the edge should point to.`, `頂点 ${st.sel + 1} を選んでいます。辺の向かう先の頂点をクリックしてください。`);
      else if (r.wit >= 0) note = r.outer === 'all'
        ? T(tx`False, and the table shows why: the row \(${ov}=${r.wit + 1}\) fails, so \(${ov}\mapsto ${r.wit + 1}\) is a counterexample to the outer \(\forall\). ${st.edited ? '' : 'Edit the graph to repair it.'}`, tx`偽です。理由は表に表れています。行 \(${ov}=${r.wit + 1}\) が成り立たないので、\(${ov}\mapsto ${r.wit + 1}\) が外側の \(\forall\) への反例です。${st.edited ? '' : 'グラフを編集して直してみてください。'}`)
        : T(tx`True: the row \(${ov}=${r.wit + 1}\) holds, so \(${ov}\mapsto ${r.wit + 1}\) is a witness for the outer \(\exists\).`, tx`真です。行 \(${ov}=${r.wit + 1}\) が成り立つので、\(${ov}\mapsto ${r.wit + 1}\) が外側の \(\exists\) の証拠です。`);
      if (st.sel === null && r.wit < 0) note = T(tx`${NOTE1[pi]} Here it is ${r.value ? 'true' : 'false'} in the ${GNAME[G]}${st.edited ? ' as edited' : ''}.`, tx`${NOTE1[pi]} この${GNAME[G]}${st.edited ? '（編集後）' : ''}では${r.value ? '真' : '偽'}です。`);
      ctx.readout(items, note);
    },
  };

  /* ================= 2. compactness ================= */
  D['fol-compactness'] = {
    render(ctx, v) {
      const mode = clamp(Math.round(v.mode), 0, 1), n = clamp(Math.round(v.n), 1, 12), cv = clamp(Math.round(v.c), 1, 14), k = clamp(Math.round(v.k), 0, 3);
      const ord = mode === 0, ok = fragmentHolds(mode, n, cv), tc = trueCount(mode, n, cv), least = leastModel(mode, n);
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), ord
        ? T(tx`A finite fragment \(T_{${n}}=\mathrm{Th}(\mathbb N,<,0,S)\cup\{\underline m<c:1\le m\le ${n}\}\), where \(\underline m=S\cdots S0\) is the numeral for \(m\). Its model here is \(\mathbb N\) itself with the new constant \(c\) named by a number: drag the gold handle. Each square above \(m\) is the sentence \(\underline m<c\), teal when it holds.`,
          tx`有限部分 \(T_{${n}}=\mathrm{Th}(\mathbb N,<,0,S)\cup\{\underline m<c:1\le m\le ${n}\}\) です。\(\underline m=S\cdots S0\) は \(m\) を表す数詞です。ここでのモデルは \(\mathbb N\) そのもので、新しい定数 \(c\) にある数を割り当てます。金色のハンドルをドラッグしてください。\(m\) の上の四角は文 \(\underline m<c\) で、成り立つと青緑になります。`)
        : T(tx`A finite fragment \(T_{${n}}\): the graph axioms (\(a\) and \(b\) have one neighbor, every other vertex two) and \(\delta_1,\dots,\delta_{${n}}\), where \(\delta_m\) says there is no path of length \(\le m\) from \(a\) to \(b\). Its model here is a path from \(a\) to \(b\): drag \(b\) to change the length \(d(a,b)\). Each square above \(m\) is \(\delta_m\), teal when it holds.`,
          tx`有限部分 \(T_{${n}}\) は、グラフの公理（\(a\) と \(b\) は隣接点を一つ、他の頂点は二つもつ）と \(\delta_1,\dots,\delta_{${n}}\) からなります。\(\delta_m\) は「\(a\) から \(b\) への長さ \(m\) 以下の道はない」という文です。ここでのモデルは \(a\) から \(b\) への道です。\(b\) をドラッグすると長さ \(d(a,b)\) が変わります。\(m\) の上の四角は \(\delta_m\) で、成り立つと青緑になります。`));
      const g1 = L.h('div', '', c1);
      L.setText(L.h('p', 'lab-cap', c2), ord
        ? T(tx`A model of the whole theory, which compactness guarantees: \(\mathbb N\) followed by ${k + 1} cop${k ? 'ies' : 'y'} of \(\mathbb Z\), with \(c\) in the first, drawn as rows: every element of a row lies above every element of the rows before it, so every numeral lies below \(c\). Schematic: a few points of each infinite piece are drawn.`,
          tx`コンパクト性が存在を保証する、理論全体のモデルです。\(\mathbb N\) のあとに \(\mathbb Z\) の写しが ${k + 1} 個続き、\(c\) は最初の写しにあります。行ごとに描いていて、ある行のどの元も、それより前の行のどの元よりも上にあるので、どの数詞も \(c\) より下にあります。模式図で、無限の各部分は数点だけ描いています。`)
        : T(tx`A model of the whole theory, which compactness guarantees: a ray from \(a\), a ray from \(b\)${k ? tx` and ${k} two-way infinite line${k > 1 ? 's' : ''}` : ''}. No path joins \(a\) to \(b\), so this graph is not connected. Schematic: a few vertices of each infinite piece are drawn.`,
          tx`コンパクト性が存在を保証する、理論全体のモデルです。\(a\) からの半直線、\(b\) からの半直線${k ? tx`、両方向に無限な直線 ${k} 本` : ''}からなります。\(a\) と \(b\) を結ぶ道はないので、このグラフは連結ではありません。模式図で、無限の各部分は数頂点だけ描いています。`));
      const g2 = L.h('div', '', c2), leg = L.h('div', '', ctx.host);

      /* the finite model */
      const f = L.fig(g1, { x: [-0.9, 15.3], y: [-1.15, 2.55], aspect: 0.4, maxH: 330, axes: false, grid: false });
      if (ord) {
        f.rect(0, -0.1, cv, 0.2, { c: 'c3', fill: 'c3', fo: 0.22, nostroke: true, layer: 'under' });
        f.line([[-0.4, 0], [15.1, 0]], { c: 'muted', w: 1.4, arrow: true });
        for (let m = 0; m <= 14; m++) { f.dot(m, 0, { c: m < cv ? 'c3' : 'ink', r: 4.2 }); f.text(m, 0, String(m), { dy: 21, small: true, c: m === cv ? 'hl' : 'muted' }); }
      } else {
        for (let m = cv + 1; m <= 14; m++) f.dot(m, 0, { c: 'muted', r: 3, hollow: true, op: 0.5 });
        f.line(L.sample(0, cv, cv, (x) => [x, 0]), { c: cv <= n ? 'c2' : 'c1', w: 2.6 });
        for (let m = 0; m <= cv; m++) f.dot(m, 0, { c: m === 0 ? 'c4' : 'c1', r: m === 0 ? 6 : 4.5 });
        f.text(0, 0, tx`\(a\)`, { dy: -12, c: 'c4' });
        for (let m = 0; m <= 14; m++) f.text(m, 0, String(m), { dy: 21, small: true, c: m === cv ? 'hl' : 'muted' });
      }
      for (let m = 1; m <= n; m++) {
        const h = sentenceHolds(mode, m, cv);
        f.rect(m - 0.3, 1.25, 0.6, 0.6, { c: h ? 'c3' : 'c2', fill: h ? 'c3' : 'c2', fo: h ? 0.75 : 0.85, w: 1 });
      }
      f.text(0.5, 2.1, ord ? tx`\(\underline m<c\)` : tx`\(\delta_m\)`, { anchor: 'end', c: 'muted' });
      f.text(n, 1.55, tx`\(T_{${n}}\)`, { anchor: 'start', dx: 16, dy: 5, c: 'muted' });
      if (cv <= n) f.seg([cv, 1.22], [cv, 0.15], { c: 'c2', w: 1.4, dash: '4 3' });
      f.seg([cv, 0.12], [cv, 0.72], { c: 'hl', w: 2 });
      f.text(cv, 0.72, ord ? tx`\(c\)` : tx`\(b\)`, { anchor: cv > 12 ? 'end' : 'start', dx: cv > 12 ? -13 : 13, dy: 5, c: 'hl' });
      f.handle(cv, 0.72, { c: 'hl', axis: 'x', snap: 1, bounds: [1, 14, 0.72, 0.72], label: ord ? T('the value of c', 'c の値') : T('the position of b', 'b の位置'), onDrag: (x) => { const nv = clamp(Math.round(x), 1, 14); if (nv !== cv) ctx.set('c', nv); } });

      /* the limit model */
      if (ord) {
        const rows = k + 2, sp = 0.62;
        const fr = L.fig(g2, { x: [-1.0, 6.6], y: [-(rows - 1) - 0.6, 0.65], aspect: Math.min(0.95, 0.17 * rows + 0.24), maxH: 340, axes: false, grid: false });
        fr.line([[0, 0], [6 * sp, 0]], { c: 'c3', w: 2 }); fr.seg([6 * sp, 0], [6 * sp + 1.2, 0], { c: 'c3', w: 2, dash: '2 4' });
        for (let i = 0; i <= 6; i++) fr.dot(i * sp, 0, { c: 'c3', r: 4.2 });
        ['0', '1', '2', '3'].forEach((s, i) => fr.text(i * sp, 0, s, { dy: 19, small: true, c: 'muted' }));
        fr.text(-0.5, 0, tx`\(\mathbb N\)`, { anchor: 'end', dy: 5, c: 'c3' });
        for (let j = 0; j <= k; j++) {
          const y = -1 - j, x = 3.0, c = j === 0 ? 'ink' : 'c4';
          fr.line([[x - 4 * sp, y], [x + 4 * sp, y]], { c, w: 2, op: 0.7 });
          fr.seg([x - 4 * sp - 0.75, y], [x - 4 * sp, y], { c, w: 2, dash: '2 4', op: 0.7 }); fr.seg([x + 4 * sp, y], [x + 4 * sp + 0.9, y], { c, w: 2, dash: '2 4', op: 0.7 });
          for (let t = -4; t <= 4; t++) fr.dot(x + t * sp, y, { c: j === 0 && t === 0 ? 'hl' : c, r: j === 0 && t === 0 ? 6.5 : 4.2 });
          fr.text(-0.5, y, tx`\(\mathbb Z\)`, { anchor: 'end', dy: 5, c: j === 0 ? 'ink' : 'c4' });
          if (j === 0) { fr.text(x, y, tx`\(c\)`, { dy: 21, c: 'hl' }); fr.text(x - 2 * sp, y, tx`\(c-2\)`, { dy: 21, small: true, c: 'muted' }); fr.text(x + 2 * sp, y, tx`\(c+2\)`, { dy: 21, small: true, c: 'muted' }); }
          else fr.text(x, y, tx`\(d_{${j}}\)`, { dy: 21, c: 'c4' });
        }
      } else {
        const rows = k + 2, sp = 0.62;
        const fr = L.fig(g2, { x: [-0.7, 6.4], y: [-(rows - 1) - 0.55, 0.6], aspect: Math.min(0.95, 0.16 * rows + 0.22), maxH: 330, axes: false, grid: false });
        ['a', 'b'].forEach((nm, rI) => {
          const y = -rI, c = rI === 0 ? 'c4' : 'hl';
          fr.line([[0, y], [6 * sp, y]], { c: 'c1', w: 2.2 }); fr.seg([6 * sp, y], [6 * sp + 1.1, y], { c: 'c1', w: 2.2, dash: '2 4' });
          for (let i = 0; i <= 6; i++) fr.dot(i * sp, y, { c: i ? 'c1' : c, r: i ? 4 : 6 });
          fr.text(0, y, tx`\(${nm}\)`, { anchor: 'end', dx: -11, dy: 5, c });
        });
        for (let j = 1; j <= k; j++) {
          const y = -1 - j, x = 3.0;
          fr.line([[x - 4 * sp, y], [x + 4 * sp, y]], { c: 'c1', w: 2.2 });
          fr.seg([x - 4 * sp - 1.0, y], [x - 4 * sp, y], { c: 'c1', w: 2.2, dash: '2 4' }); fr.seg([x + 4 * sp, y], [x + 4 * sp + 1.0, y], { c: 'c1', w: 2.2, dash: '2 4' });
          for (let t = -4; t <= 4; t++) fr.dot(x + t * sp, y, { c: 'c1', r: 4 });
        }
      }
      L.legend(leg, ord
        ? [{ c: 'c3', kind: 'fill', label: T(tx`sentences that hold; numerals below \(c\)`, tx`成り立つ文、\(c\) より下の数詞`) }, { c: 'c2', kind: 'fill', label: T('sentences that fail', '成り立たない文') }, { c: 'hl', kind: 'dot', label: T(tx`the constant \(c\) (drag)`, tx`定数 \(c\)（ドラッグ）`) }, { c: 'c4', kind: 'dot', label: T('further copies of the integers', '整数のさらなる写し') }]
        : [{ c: 'c3', kind: 'fill', label: T('sentences that hold', '成り立つ文') }, { c: 'c2', kind: 'fill', label: T(tx`sentences that fail, and the short path that refutes them`, tx`成り立たない文と、それを否定する短い道`) }, { c: 'hl', kind: 'dot', label: T(tx`the vertex \(b\) (drag)`, tx`頂点 \(b\)（ドラッグ）`) }, { c: 'c1', label: T('edges of the graph', 'グラフの辺') }]);
      ctx.readout([
        { k: T('fragment', '有限部分'), v: T(tx`\(T_{${n}}\), ${n} sentence${n > 1 ? 's' : ''}`, tx`\(T_{${n}}\)、${n} 個の文`) },
        { k: T('true in this model', 'このモデルで真'), v: tx`\(${tc}\) / \(${n}\)` },
        { k: ord ? tx`\(\mathbb N\models T_{${n}}\)?` : T('a model of the fragment?', '有限部分のモデル？'), v: ok ? T('yes', 'はい') : T('no', 'いいえ'), tone: ok ? 'good' : 'warn' },
        { k: ord ? T(tx`least value of \(c\)`, tx`\(c\) の最小値`) : T(tx`least \(d(a,b)\)`, tx`\(d(a,b)\) の最小値`), v: tx`\(${least}\)`, tone: 'key' },
        { k: T(tx`a model of all of \(T\)`, tx`\(T\) 全体のモデル`), v: ord ? tx`\(\mathbb N+\mathbb Z\times ${k + 1}\)` : T(`${k + 2} components`, `連結成分 ${k + 2} 個`) },
      ], ok
        ? (ord ? T(tx`Every sentence of \(T_{${n}}\) holds once \(c\ge ${n + 1}\). Raise \(n\) and \(c\) must move on, but some value always works: every finite part of \(T\) has a model. By compactness \(T\) itself has one, and there \(c\) is larger than every numeral, a nonstandard number that no finite value can be.`, tx`\(c\ge ${n + 1}\) なら \(T_{${n}}\) のすべての文が成り立ちます。\(n\) を上げると \(c\) は先へ進まなければなりませんが、いつでもうまくいく値があります。つまり \(T\) のどの有限部分にもモデルがあります。コンパクト性により \(T\) 自身にもモデルがあり、そこでは \(c\) がどの数詞よりも大きくなります。どんな有限の値にもなれない超準的な数です。`)
          : T(tx`With \(d(a,b)=${cv}\) the fragment \(T_{${n}}\) holds. Every finite part of \(T\) has a model, a long enough path, so \(T\) has a model, and in it \(a\) and \(b\) are joined by no path at all. Hence no set of first-order sentences can say "the graph is connected".`, tx`\(d(a,b)=${cv}\) なら有限部分 \(T_{${n}}\) が成り立ちます。\(T\) のどの有限部分にも、十分長い道というモデルがあるので、\(T\) にもモデルがあり、そこでは \(a\) と \(b\) はどんな道でも結ばれません。したがって、一階の文の集合では「グラフが連結である」とは言えません。`))
        : (ord ? T(tx`Here \(c=${cv}\), so \(\underline{${cv}}<c\) fails: it would say \(${cv}<${cv}\). Drag \(c\) to at least \(${n + 1}\).`, tx`ここでは \(c=${cv}\) なので、\(\underline{${cv}}<c\) は成り立ちません。\(${cv}<${cv}\) を主張することになるからです。\(c\) を \(${n + 1}\) 以上へドラッグしてください。`)
          : T(tx`The path itself has length \(${cv}\le ${n}\), so it refutes \(\delta_{${cv}}\). Drag \(b\) to distance at least \(${n + 1}\).`, tx`道そのものの長さが \(${cv}\le ${n}\) なので、\(\delta_{${cv}}\) を否定します。\(b\) を距離 \(${n + 1}\) 以上へドラッグしてください。`)));
    },
  };

  /* ================= 3. the semantic tableau ================= */
  const RULE = { 'α': '\\alpha', 'β': '\\beta', 'γ': '\\gamma', 'δ': '\\delta' };
  const NOTE3 = [
    T(tx`Instantiating the universal sentence at the constant \(a\) already on the branch gives \(P(a)\to Q(a)\); both of its branches contradict a line above. Every branch closes, so \(\neg\varphi\) has no model and \(\varphi\) is valid. Read upward, the closed tableau is a proof.`, tx`枝にすでにある定数 \(a\) で全称文を具体化すると \(P(a)\to Q(a)\) が得られ、その二つの枝はどちらも上の行と矛盾します。すべての枝が閉じるので \(\neg\varphi\) にはモデルがなく、\(\varphi\) は妥当です。閉じたタブローを下から読むと証明になります。`),
    T(tx`The \(\delta\)-rule names a witness for \(\exists x\,P(x)\) with a fresh constant \(c_1\); the \(\gamma\)-rule then applies both universal statements to it, and every branch closes.`, tx`\(\delta\) 規則は \(\exists x\,P(x)\) の証拠を新しい定数 \(c_1\) で名づけます。続いて \(\gamma\) 規則が二つの全称的な主張をそれに適用し、すべての枝が閉じます。`),
    T(tx`\(\exists x\,\forall y\) implies \(\forall y\,\exists x\): the witness \(c_1\) for the outer \(\exists\) works for the fresh \(c_2\) too, and the branch closes on \(R(c_1,c_2)\).`, tx`\(\exists x\,\forall y\) から \(\forall y\,\exists x\) が従います。外側の \(\exists\) の証拠 \(c_1\) は新しい \(c_2\) に対しても働き、枝は \(R(c_1,c_2)\) で閉じます。`),
    T(tx`The drinker sentence: in a nonempty domain there is someone such that, if they drink, everyone drinks. The \(\gamma\)-rule must be used twice, the second time on the constant that the \(\delta\)-rule introduced. Domains in first-order logic are never empty, which the first \(\gamma\) step uses.`, tx`酒飲みの文です。空でない領域には、その人が飲むなら全員が飲むような人がいます。\(\gamma\) 規則を 2 回使う必要があり、2 回目は \(\delta\) 規則が導入した定数に使います。一階論理の領域は決して空ではなく、最初の \(\gamma\) の段階はそれを使っています。`),
    T(tx`A branch is finished and still open: every rule has been applied and no contradiction appeared. Its literals describe a structure on its constants in which \(\neg\varphi\) is true, so \(\varphi\) is not valid. This is completeness made concrete: either the tableau closes, or an open branch hands you a countermodel.`, tx`ある枝がすべての規則を使い終えても開いたままです。矛盾は現れていません。その枝のリテラルは、枝の定数の上の構造で \(\neg\varphi\) が真になるものを記述しているので、\(\varphi\) は妥当ではありません。これが完全性の具体的な姿です。タブローが閉じるか、開いた枝が反例モデルを渡してくれるかのどちらかです。`),
    T(tx`Two different witnesses, \(c_1\) for \(P\) and \(c_2\) for \(Q\), and nothing forces them to be equal. The open branch is the two-element countermodel.`, tx`\(P\) の証拠 \(c_1\) と \(Q\) の証拠 \(c_2\) は別々で、等しくなる理由はありません。開いた枝が 2 元からなる反例モデルです。`),
    T(tx`Here the search never ends. Each \(\exists\) produces a new constant, each new constant feeds the \(\forall\) again, and no contradiction appears. A two-element countermodel exists, \(R\) the identity on \(\{0,1\}\), but this branch never finishes. Validity is semi-decidable: a closed tableau is found whenever one exists, while invalid sentences may keep the search running forever.`, tx`ここでは探索が終わりません。\(\exists\) のたびに新しい定数が生まれ、新しい定数のたびに \(\forall\) がまた働き、矛盾は現れません。\(R\) を \(\{0,1\}\) 上の恒等関係とする 2 元の反例モデルは存在しますが、この枝は決して終わりません。妥当性は半決定可能です。閉じたタブローが存在すれば必ず見つかりますが、妥当でない文では探索が永遠に続くことがあります。`),
  ];
  function layoutTableau(tb, compact) {
    const LH = 25, GAP = compact ? 14 : 26, VG = 26, LR = compact ? 24 : 30, RR = compact ? 6 : 58;
    const meas = (node) => {
      node.fw = node.lines.map((l) => texW(tex(l.f)));
      node.w = Math.max(compact ? 64 : 84, ...node.fw.map((w) => w + LR + RR));
      node.kids.forEach(meas);
      node.kw = node.kids.reduce((s, kk) => s + kk.sw, 0) + GAP * Math.max(0, node.kids.length - 1);
      node.sw = Math.max(node.w, node.kw);
      node.h = (node.lines.length + (node.kids.length ? 0 : 1)) * LH;
    };
    meas(tb.root);
    let H = 0;
    const place = (node, x0, y0) => {
      node.cx = x0 + node.sw / 2; node.y0 = y0; H = Math.max(H, y0 + node.h);
      let x = node.cx - node.kw / 2;
      for (const kk of node.kids) { place(kk, x, y0 + node.lines.length * LH + VG); x += kk.sw + GAP; }
    };
    place(tb.root, 0, 0);
    return { W: tb.root.sw, H, LH, VG, LR, RR };
  }
  function cmTeX(cm) {
    const el = (d) => termTeX(d), out = [tx`|M|=\{${cm.dom.map(el).join(',')}\}`];
    for (const s of Object.keys(cm.I).sort()) {
      const ar = cm.lits.find((f) => (f[0] === 'atom' && f[1] === s) || (f[0] === 'not' && f[1][1] === s));
      const k = ar ? (ar[0] === 'atom' ? ar[2].length : ar[1][2].length) : 1, tup = [];
      const rec = (pre) => { if (pre.length === k) { if (cm.I[s](...pre)) tup.push(k === 1 ? el(pre[0]) : `(${pre.map(el).join(',')})`); return; } for (const d of cm.dom) rec(pre.concat([d])); };
      rec([]);
      out.push(k === 0 ? `${s}=${cm.I[s]() ? '1' : '0'}` : `${s}^M=${tup.length ? `\\{${tup.join(',')}\\}` : '\\varnothing'}`);
    }
    return out.join(',\\ ');
  }
  D['fol-tableau'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const fi = clamp(Math.round(v.f), 0, PRE3.length - 1), K = clamp(Math.round(v.k), 0, 24), phi = PRE3[fi];
      ctx.host.replaceChildren();
      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`A semantic tableau for \(\varphi = ${tex(phi)}\). It starts from \(\neg\varphi\) and breaks formulas into parts: \(\alpha\) adds both parts, \(\beta\) splits the branch, \(\delta\) names a witness with a fresh constant, \(\gamma\) instantiates a universal formula at a constant on the branch. A branch closes (\(\times\)) when it contains an atom and its negation. On wider screens the label after a formula says which rule made it, from which line.`,
        tx`\(\varphi = ${tex(phi)}\) の意味論的タブローです。\(\neg\varphi\) から出発して論理式を部分に分解します。\(\alpha\) は二つの部分をともに加え、\(\beta\) は枝を分け、\(\delta\) は新しい定数で証拠を名づけ、\(\gamma\) は全称的な論理式を枝の上の定数で具体化します。枝に原子論理式とその否定がそろうと枝は閉じます（\(\times\)）。広い画面では、論理式の後ろの記号が、どの行にどの規則を使って得たかを表します。`));
      const figHost = L.h('div', '', ctx.host), leg = L.h('div', '', ctx.host);
      L.legend(leg, [{ c: 'c4', label: T('formulas added by the latest step', '最新の段階で加わった論理式') }, { c: 'c2', kind: 'dot', label: T(tx`closed branch \(\times\), with the clashing lines`, tx`閉じた枝 \(\times\) と、矛盾する行`) }, { c: 'c3', kind: 'dot', label: T('finished open branch: a countermodel', '完了した開いた枝：反例モデル') }]);
      const total = tableau(phi, K).steps;
      let shown = -1;
      const draw = (s) => {
        if (s === shown) return; shown = s;
        const avail = Math.max(300, ctx.host.clientWidth || 640), tb = tableau(phi, s), lay = layoutTableau(tb, avail < 560), need = lay.W + 30;
        figHost.replaceChildren();
        const scr = L.h('div', '', figHost); scr.style.overflowX = 'auto';
        const inner = L.h('div', '', scr); inner.style.width = Math.max(avail, need) + 'px';
        const Wf = Math.max(avail, need) - 22, Hf = lay.H + 6, ox = (Wf - lay.W) / 2;
        const f = L.fig(inner, { x: [0, Wf], y: [-Hf, 0], equal: true, maxH: Hf + 40, minH: 60, axes: false, grid: false });
        const base = (node, i) => -(node.y0 + i * lay.LH + 18);
        const walk = (node) => {
          node.lines.forEach((l, i) => {
            const fw = node.fw[i], left = ox + node.cx - (fw + lay.LR + lay.RR) / 2, y = base(node, i), fresh = l.step === s && s > 0;
            f.text(left + lay.LR - 6, y, `${l.n}.`, { anchor: 'end', small: true, c: 'muted', dy: -3 });
            f.text(left + lay.LR + fw / 2, y, tx`\(${tex(l.f)}\)`, { c: fresh ? 'c4' : 'ink' });
            if (l.rule && lay.RR > 20) f.text(left + lay.LR + fw + 7, y, tx`\(${RULE[l.rule]}\,${l.from}${l.inst ? `,\ ${termTeX(l.inst)}` : ''}\)`, { anchor: 'start', small: true, c: 'muted' });
          });
          const yb = -(node.y0 + node.lines.length * lay.LH);
          if (node.kids.length) for (const kk of node.kids) f.seg([ox + node.cx, yb + 2], [ox + kk.cx, -(kk.y0) + 4], { c: 'muted', w: 1.3 });
          else {
            const y = base(node, node.lines.length), x = ox + node.cx;
            if (node.st === 'closed') { f.text(x, y, tx`\(\times\)`, { c: 'c2' }); f.text(x, y, `${Math.min(...node.clash)}, ${Math.max(...node.clash)}`, { anchor: 'start', dx: 11, small: true, c: 'c2' }); }
            else if (node.st === 'sat') f.text(x, y, T('open, finished', '開いたまま完了'), { c: 'c3' });
            else f.text(x, y, tx`\(\vdots\)`, { c: 'muted' });
          }
          node.kids.forEach(walk);
        };
        walk(tb.root);
        const closedN = tb.leaves.filter((l) => l.st === 'closed').length, satL = tb.leaves.find((l) => l.st === 'sat');
        const items = [
          { k: T('rule applications', '規則の適用'), v: tx`\(${s}\) / \(${total}\)` },
          { k: T('branches', '枝'), v: T(`${tb.leaves.length} (${closedN} closed)`, `${tb.leaves.length} 本（閉じた枝 ${closedN} 本）`) },
        ];
        let note;
        if (tb.closed) { items.push({ k: T('verdict', '判定'), v: T(tx`every branch closed: \(\models\varphi\)`, tx`すべての枝が閉じた：\(\models\varphi\)`), tone: 'good' }); note = NOTE3[fi]; }
        else if (satL) {
          const cm = countermodel(tb.branch(satL), phi), holds = sat(cm, phi);
          items.push({ k: T('verdict', '判定'), v: T(tx`open branch: \(\not\models\varphi\)`, tx`開いた枝：\(\not\models\varphi\)`), tone: 'warn' });
          items.push({ k: T('countermodel', '反例モデル'), v: tx`\(${cmTeX(cm)}\)`, tone: 'key' });
          items.push({ k: tx`\(M\models\varphi\)?`, v: tf(holds) });
          note = NOTE3[fi];
        } else {
          items.push({ k: T('verdict', '判定'), v: T('search still running', '探索中'), tone: 'warn' });
          note = fi === 6 ? NOTE3[6] : s < total ? T(tx`Not finished yet: ${total - s} more rule application${total - s === 1 ? '' : 's'} up to the limit. Press Play to watch them.`, tx`まだ終わっていません。上限まであと ${total - s} 回の規則の適用があります。再生を押すと続きが見られます。`)
            : T(tx`The search is stopped at the limit of ${K} rule application${K === 1 ? '' : 's'} set by the slider. Raise it to let the tableau continue.`, tx`スライダーで決めた ${K} 回の規則の適用という上限で探索を止めています。上限を上げるとタブローが続きます。`);
        }
        ctx.readout(items, note);
      };
      st.anim = L.animator(ctx.host, (dt, t, lab) => {
        const s = Math.min(total, Math.floor(t / 0.75));
        draw(s); L.setText(lab, T(`step ${s} of ${total}`, `${total} 段階中 ${s}`));
        return s < total;
      }, { initialT: 1e4, once: true, playLabel: T('Build the tableau', 'タブローを組み立てる') });
    },
  };
})();
