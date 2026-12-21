'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * A DFA is { n, start, sigma, delta: [state][symbolIndex] -> state, accept: Set }.
   * Multiples of k in binary, read most significant bit first: states are residues, delta(r, b) = 2r + b mod k.
   * Minimization by Moore's partition refinement (equivalent states = same Myhill-Nerode class).
   */
  function multiplesDFA(k) { return { n: k, start: 0, sigma: ['0', '1'], delta: Array.from({ length: k }, (_, r) => [(2 * r) % k, (2 * r + 1) % k]), accept: new Set([0]) }; }
  function reachable(A) { const seen = new Set([A.start]), q = [A.start]; while (q.length) { const s = q.shift(); for (const t of A.delta[s]) if (!seen.has(t)) { seen.add(t); q.push(t); } } return seen; }
  function minimize(A) {
    const R = [...reachable(A)].sort((a, b) => a - b);
    let cls = new Map(R.map((s) => [s, A.accept.has(s) ? 0 : 1])); const rounds = [new Map(cls)];
    for (let it = 0; it < A.n + 2; it++) {
      const sig = new Map(R.map((s) => [s, [cls.get(s), ...A.delta[s].map((t) => cls.get(t))].join(',')]));
      const ids = new Map(); const next = new Map();
      for (const s of R) { const key = sig.get(s); if (!ids.has(key)) ids.set(key, ids.size); next.set(s, ids.get(key)); }
      const same = ids.size === new Set(cls.values()).size; cls = next; rounds.push(new Map(cls));
      if (same) break;
    }
    const m = new Set(cls.values()).size, classes = Array.from({ length: m }, () => []);
    for (const s of R) classes[cls.get(s)].push(s);
    return { cls, classes, m, rounds };
  }
  // for k = 2^a b with b odd the minimal DFA has b + a states
  const minStatesFormula = (k) => { let a = 0; while (k % 2 === 0) { k /= 2; a++; } return k + a; };
  function run(A, word) { const seq = [A.start]; let s = A.start; for (const ch of word) { s = A.delta[s][A.sigma.indexOf(ch)]; seq.push(s); } return seq; }
  const binary = (N) => (N === 0 ? '0' : N.toString(2));
  // a shortest word that separates two states (breadth-first over pairs), or null if they are equivalent
  function separate(A, p, q) {
    const key = (a, b) => `${a},${b}`, seen = new Set([key(p, q)]), Qu = [[p, q, '']];
    while (Qu.length) {
      const [a, b, w] = Qu.shift();
      if (A.accept.has(a) !== A.accept.has(b)) return w;
      A.sigma.forEach((ch, i) => { const na = A.delta[a][i], nb = A.delta[b][i], k = key(na, nb); if (!seen.has(k)) { seen.add(k); Qu.push([na, nb, w + ch]); } });
    }
    return null;
  }

  /* NFAs over {a, b}: trans[state][symbol] = array of states. */
  function nfaKthFromEnd(k) {   // q0 loops, guesses the a that is k-th from the end, then counts k - 1 more symbols
    const trans = Array.from({ length: k + 1 }, (_, i) => (i === 0 ? [[0, 1], [0]] : i < k ? [[i + 1], [i + 1]] : [[], []]));
    return { n: k + 1, start: 0, sigma: ['a', 'b'], trans, accept: new Set([k]) };
  }
  function nfaContains(pat) {   // q0 loops, then reads pat letter by letter, and stays in the last state
    const m = pat.length, trans = Array.from({ length: m + 1 }, () => [[], []]);
    trans[0][0].push(0); trans[0][1].push(0);
    for (let i = 0; i < m; i++) trans[i][pat[i] === 'a' ? 0 : 1].push(i + 1);
    trans[m][0].push(m); trans[m][1].push(m);
    return { n: m + 1, start: 0, sigma: ['a', 'b'], trans, accept: new Set([m]) };
  }
  // subset construction: DFA states are bitmasks of NFA states, discovered breadth first
  function subsetConstruction(N) {
    const s0 = 1 << N.start, idx = new Map([[s0, 0]]), states = [s0], delta = [], order = [];
    for (let i = 0; i < states.length; i++) {
      const S = states[i]; delta[i] = [];
      for (let c = 0; c < N.sigma.length; c++) {
        let T2 = 0; for (let q = 0; q < N.n; q++) if (S & (1 << q)) for (const t of N.trans[q][c]) T2 |= 1 << t;
        if (!idx.has(T2)) { idx.set(T2, states.length); states.push(T2); }
        delta[i][c] = idx.get(T2); order.push([i, c, idx.get(T2)]);
      }
    }
    const accept = new Set(states.map((S, i) => [S, i]).filter(([S]) => [...N.accept].some((q) => S & (1 << q))).map(([, i]) => i));
    return { states, delta, order, dfa: { n: states.length, start: 0, sigma: N.sigma, delta, accept } };
  }
  const members = (S, n) => { const out = []; for (let q = 0; q < n; q++) if (S & (1 << q)) out.push(q); return out; };
  // the regular pumping game on a^p b^p and the context-free pumping of the same word
  const inAnBn = (w) => { const m = w.match(/^(a*)(b*)$/); return !!m && m[1].length === m[2].length; };
  function pumpRegular(p, xl, yl, i) { const w = 'a'.repeat(p) + 'b'.repeat(p), x = w.slice(0, xl), y = w.slice(xl, xl + yl), z = w.slice(xl + yl), out = x + y.repeat(i) + z; return { w, x, y, z, out, inL: inAnBn(out) }; }
  function pumpCF(p, i) { const out = 'a'.repeat(p + i - 1) + 'b'.repeat(p + i - 1); return { out, inL: inAnBn(out), depth: p + i - 1 }; }
  const M = { multiplesDFA, reachable, minimize, minStatesFormula, run, binary, separate, nfaKthFromEnd, nfaContains, subsetConstruction, members, inAnBn, pumpRegular, pumpCF };
  (window.LabModels = window.LabModels || {})['automata-languages'] = M;

  /* ---------------- drawing a state diagram ---------------- */
  // nodes: [{x, y, label, accept, fill}], edges: [{from, to, label, c}]; returns nothing
  function diagram(f, nodes, edges, o = {}) {
    const rn = o.rn ?? 0.34, hlNode = o.hl ?? -1, hlEdge = o.hlEdge ?? null;
    const P = (i) => [nodes[i].x, nodes[i].y];
    const pair = new Set(edges.map((e) => `${e.from}>${e.to}`));
    for (const e of edges) {
      const isH = hlEdge && hlEdge[0] === e.from && hlEdge[1] === e.to, col = isH ? 'hl' : e.c, w = isH ? 2.8 : 1.4;
      if (e.from === e.to) {
        const c0 = P(e.from), d = o.loopUp ? 0 : Math.hypot(c0[0], c0[1]), ux = d ? c0[0] / d : 0, uy = d ? c0[1] / d : 1, rl = rn * 0.62;
        const cc = [c0[0] + ux * (rn + rl * 0.8), c0[1] + uy * (rn + rl * 0.8)];
        f.circle(cc[0], cc[1], rl, { c: col, w });
        f.text(cc[0] + ux * (rl + 0.12), cc[1] + uy * (rl + 0.12), e.label, { anchor: 'middle', dy: 4, small: true, c: col, layer: 'main' });
        continue;
      }
      const a = P(e.from), b = P(e.to), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
      const bend = pair.has(`${e.to}>${e.from}`) ? 0.22 : (o.bend ?? 0.12), cp = [mx - dy / len * bend * len, my + dx / len * bend * len];
      const Bz = (t) => [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * cp[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * cp[1] + t * t * b[1]];
      const pts = L.sample(0, 1, 40, Bz).filter((p) => Math.hypot(p[0] - a[0], p[1] - a[1]) >= rn && Math.hypot(p[0] - b[0], p[1] - b[1]) >= rn + 0.03);
      if (pts.length < 2) continue;
      f.line(pts.slice(0, -1), { c: col, w });
      f.arrow(pts[pts.length - 2], pts[pts.length - 1], { c: col, w });
      if (e.label !== undefined) { const m = Bz(0.5); f.text(m[0] - (dy / len) * 0.16, m[1] + (dx / len) * 0.16, e.label, { anchor: 'middle', dy: 4, small: true, c: col, layer: 'main' }); }
    }
    nodes.forEach((nd, i) => {
      f.circle(nd.x, nd.y, rn, { c: i === hlNode ? 'hl' : 'ink', fill: i === hlNode ? 'hl' : nd.fill || 'plate', fo: i === hlNode ? 0.55 : nd.fill ? 0.3 : 1, w: i === hlNode ? 2.6 : 1.6 });
      if (nd.accept) f.circle(nd.x, nd.y, rn * 0.8, { c: 'ink', w: 1.2 });
      if (o.labelOut) { const d = Math.hypot(nd.x, nd.y) || 1, ux = nd.x / d, uy = nd.y / d; f.text(nd.x + ux * (rn + 0.16), nd.y + uy * (rn + 0.16), nd.label, { anchor: ux > 0.3 ? 'start' : ux < -0.3 ? 'end' : 'middle', dy: uy < -0.3 ? 11 : uy > 0.3 ? -2 : 4, small: true, layer: 'main' }); }
      else f.text(nd.x, nd.y, nd.label, { anchor: 'middle', dy: 4, small: !!o.smallLabels, layer: 'main' });
    });
    if (o.startArrow !== false) { const s = P(0); f.arrow([s[0] - 0.95, s[1] + 0.35], [s[0] - rn - 0.03, s[1] + 0.05], { c: 'ink', w: 1.4 }); }
  }
  const ring = (n, R, rot = PI / 2) => L.seq(n, (i) => [R * Math.cos(rot - (TAU * i) / n), R * Math.sin(rot - (TAU * i) / n)]);

  /* ================= 1. build, run and minimize a DFA ================= */
  D['dfa-minimize'] = {
    render(ctx, v) {
      const st = ctx.state; ctx.state.anim?.stop();
      const k = v.k, A = multiplesDFA(k), word = binary(v.N), seq = run(A, word), Mn = minimize(A);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`A deterministic automaton that reads a binary number from its most significant bit and accepts the multiples of \(k\). State \(r\) means "the bits so far are \(\equiv r \pmod k\)"; reading bit \(b\) moves to \(2r+b \bmod k\). Blue edges read 0, orange read 1; the double circle accepts. States shaded violet and joined by dashes are equivalent and merge.`, tx`二進数を最上位ビットから読み、\(k\) の倍数を受理する決定性オートマトンです。状態 \(r\) は「ここまでのビットが \(\pmod k\) で \(r\) に合同」という意味で、ビット \(b\) を読むと \(2r+b \bmod k\) に移ります。青い辺は 0、橙の辺は 1 を読み、二重丸が受理状態です。紫に塗られ破線で結ばれた状態は同値で、一つにまとまります。`));
      L.h('p', 'lab-cap', c2, T(tx`The minimal automaton for the same language: one state per Myhill–Nerode class, found by splitting states until no input separates two states of a class. For \(k=2^a b\) with \(b\) odd it has \(b+a\) states.`, tx`同じ言語の最小オートマトンです。マイヒル・ネローデの同値類ごとに一つの状態があり、同じ類の二つの状態を区別する入力がなくなるまで状態を分割して求めます。\(k=2^a b\)（\(b\) は奇数）のとき状態数は \(b+a\) です。`));
      const h1 = L.h('div', '', c1), h2 = L.h('div', '', c2), ht = L.h('div', '', ctx.host), ah = L.h('div', '', ctx.host);
      const R1 = 2.3, rn1 = Math.min(0.36, R1 * Math.sin(PI / k) * 0.5), pos1 = ring(k, R1);
      const m = Mn.m, R2 = m === 1 ? 0 : m === 2 ? 1.25 : 1.9, rn2 = Math.min(0.46, m > 1 ? R2 * Math.sin(PI / m) * 0.55 : 0.46), pos2 = ring(m, R2);
      const clsOf = (s) => Mn.cls.get(s), clsStart = clsOf(0);
      // order minimal states so that the class of 0 comes first
      const corder = [clsStart, ...Mn.classes.map((_, i) => i).filter((i) => i !== clsStart)], cpos = new Map(corder.map((c, i) => [c, i]));
      const draw = (u) => {
        const pos = Math.min(word.length, Math.max(0, Math.round(u))), cur = seq[pos], prev = pos > 0 ? seq[pos - 1] : null;
        for (const h of [h1, h2, ht]) h.replaceChildren();
        const f = L.fig(h1, { x: [-3.3, 3.3], y: [-3.3, 3.3], equal: true, axes: false, grid: false, maxH: 380 });
        for (const cl of Mn.classes) if (cl.length > 1) for (let i = 1; i < cl.length; i++) f.seg(pos1[cl[0]], pos1[cl[i]], { c: 'c4', w: 1.6, dash: '4 4', op: 0.8, layer: 'under' });
        diagram(f, L.seq(k, (r) => ({ x: pos1[r][0], y: pos1[r][1], label: String(r), accept: r === 0, fill: Mn.classes[clsOf(r)].length > 1 ? 'c4' : null })),
          L.seq(k, (r) => [0, 1].map((b) => ({ from: r, to: A.delta[r][b], label: String(b), c: b ? 'c2' : 'c1' }))).flat(), { rn: rn1, hl: cur, hlEdge: prev !== null ? [prev, cur] : null, smallLabels: k > 8 });
        const g = L.fig(h2, { x: [-3.3, 3.3], y: [-3.3, 3.3], equal: true, axes: false, grid: false, maxH: 380 });
        const nodes2 = corder.map((c, i) => ({ x: pos2[i][0], y: pos2[i][1], label: Mn.classes[c].length > 1 ? `{${Mn.classes[c].join(',')}}` : String(Mn.classes[c][0]), accept: Mn.classes[c].includes(0) }));
        const edges2 = corder.map((c) => [0, 1].map((b) => ({ from: cpos.get(c), to: cpos.get(clsOf(A.delta[Mn.classes[c][0]][b])), label: String(b), c: b ? 'c2' : 'c1' }))).flat();
        diagram(g, nodes2, edges2, { rn: rn2, hl: cpos.get(clsOf(cur)), hlEdge: prev !== null ? [cpos.get(clsOf(prev)), cpos.get(clsOf(cur))] : null, smallLabels: true });
        // the tape
        const n = word.length, tp = L.fig(ht, { x: [-0.8, Math.max(n, 12) + 0.8], y: [-0.9, 1.3], axes: false, grid: false, aspect: 0.16, maxH: 110 });
        for (let i = 0; i < n; i++) { tp.rect(i, 0, 1, 1, { c: 'ink', fill: i < pos ? 'c3' : 'plate', fo: i < pos ? 0.3 : 1, w: 1.2 }); tp.text(i + 0.5, 0.5, word[i], { anchor: 'middle', dy: 5, c: word[i] === '1' ? 'c2' : 'c1', layer: 'main' }); }
        tp.handle(pos, -0.35, { c: 'hl', axis: 'x', bounds: [0, n, -0.35, -0.35], label: T('read head', '読み取りヘッド'), onDrag: (x) => ctx.set('pos', clamp(Math.round(x), 0, 10)) });
        tp.text(n + 0.3, 0.5, `= ${v.N}`, { anchor: 'start', dy: 5, small: true, c: 'muted', layer: 'main' });
        return pos;
      };
      ctx.state.anim = L.animator(ah, (dt, t, lab) => {
        const u = t >= 999 ? Math.min(v.pos, word.length) : Math.min(word.length, t * 1.2), p = draw(u);
        lab.textContent = T(`read ${p} of ${word.length} bits, state ${seq[p]}`, `${word.length} ビット中 ${p} ビットを読み、状態 ${seq[p]}`);
        return t < 999 && u < word.length;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Read the input', '入力を読む') });
      L.legend(ctx.host, [{ c: 'c1', label: T('reads 0', '0 を読む') }, { c: 'c2', label: T('reads 1', '1 を読む') }, { c: 'hl', kind: 'dot', label: T('current state and last move', '現在の状態と直前の遷移') }, { c: 'c4', kind: 'fill', label: T('equivalent states (merged)', '同値な状態（まとめられる）') }]);
      const pos = Math.min(v.pos, word.length), merged = Mn.classes.filter((c) => c.length > 1);
      ctx.readout([
        { k: T('input', '入力'), v: tx`\(${word}_2=${v.N}\)` },
        { k: T('states visited', 'たどった状態'), v: tx`\(${seq.slice(0, pos + 1).join('\\to ')}\)` },
        { k: T(tx`\(${v.N}\bmod ${k}\); accepted?`, tx`\(${v.N}\bmod ${k}\)、受理するか`), v: `${v.N % k}; ${seq[word.length] === 0 ? T('yes', 'はい') : T('no', 'いいえ')}`, tone: seq[word.length] === 0 ? 'good' : 'warn' },
        { k: T('states; minimal states', '状態数、最小の状態数'), v: tx`\(${k};\ ${m}\)`, tone: 'key' },
        { k: T('merged classes', 'まとめられる類'), v: merged.length ? tx`\(${merged.map((c) => `\\{${c.join(',')}\\}`).join(',\\ ')}\)` : T('none: already minimal', 'なし（すでに最小）') },
      ], merged.length ? T(tx`States \(${merged[0][0]}\) and \(${merged[0][1]}\) are equivalent: neither accepts, and every continuation of the input leads both to acceptance or both to rejection, so they are one Myhill–Nerode class.`, tx`状態 \(${merged[0][0]}\) と \(${merged[0][1]}\) は同値です。どちらも受理状態ではなく、入力にどんな続きをつけても両方とも受理されるか両方とも拒否されるので、同じマイヒル・ネローデ類です。`) : T(tx`For odd \(k\) every residue is distinguished by some continuation: multiplying by 2 is invertible mod \(k\), so no two states ever merge.`, tx`\(k\) が奇数なら、どの剰余もある続きの文字列で区別されます。2 を掛けることが \(\bmod k\) で可逆なので、二つの状態がまとまることはありません。`));
    },
  };

  /* ================= 2. NFA to DFA: the subset construction ================= */
  D['nfa-subset'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const kth = v.lang === 0, k = v.k, N = kth ? nfaKthFromEnd(k) : nfaContains('abb'), SC = subsetConstruction(N), Mn = minimize(SC.dfa);
      const nD = SC.states.length, small = nD <= 8;
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, kth
        ? T(tx`A nondeterministic automaton with \(k+1\) states for "the \(k\)-th symbol from the end is \(a\)": state 0 waits, and on some \(a\) it guesses that this is the one and counts \(k-1\) more symbols. It accepts if some guess works.`, tx`「末尾から \(k\) 番目の記号が \(a\)」を表す \(k+1\) 状態の非決定性オートマトンです。状態 0 で待ち、ある \(a\) で「これがそうだ」と推測して、さらに \(k-1\) 個の記号を数えます。どれかの推測がうまくいけば受理します。`)
        : T(tx`A nondeterministic automaton for "contains \(abb\)": it waits in state 0 and guesses where the pattern starts.`, tx`「\(abb\) を含む」を表す非決定性オートマトンです。状態 0 で待ち、パターンの始まる位置を推測します。`));
      L.h('p', 'lab-cap', c2, kth
        ? T(tx`The subset construction tracks the set of states the NFA could be in. Here every subset containing 0 is reachable, \(2^k\) of them, and no two are equivalent: a DFA must remember the last \(k\) symbols. ${k >= 4 ? 'Each state is named by the last ' + k + ' symbols it remembers.' : ''}`, tx`部分集合構成法は、NFA がいる可能性のある状態の集合を追跡します。ここでは 0 を含むすべての部分集合、\(2^k\) 個に到達でき、どの二つも同値ではありません。DFA は最後の \(k\) 個の記号を覚えていなければならないのです。${k >= 4 ? '各状態は、覚えている最後の ' + k + ' 個の記号で名前をつけています。' : ''}`)
        : T(tx`The subset construction tracks the set of states the NFA could be in. It produces more states than needed: once \(abb\) has been seen the language is decided, and minimization merges the accepting subsets into one.`, tx`部分集合構成法は、NFA がいる可能性のある状態の集合を追跡します。必要以上の状態ができます。\(abb\) を一度見れば判定は決まるので、最小化すると受理する部分集合は一つにまとまります。`));
      const h1 = L.h('div', '', c1), h2 = L.h('div', '', c2), ah = L.h('div', '', ctx.host);
      // NFA in a row
      const nN = N.n, xs = L.seq(nN, (i) => -2.7 + (5.4 * i) / Math.max(1, nN - 1));
      const nEdges = [];
      for (let q = 0; q < nN; q++) { const tg = new Map(); N.trans[q].forEach((ts, c) => ts.forEach((t) => tg.set(t, (tg.get(t) || []).concat(N.sigma[c])))); tg.forEach((syms, t) => nEdges.push({ from: q, to: t, label: syms.join(','), c: syms.length > 1 ? 'c4' : syms[0] === 'a' ? 'c1' : 'c2' })); }
      const label = (S) => {
        const ms = members(S, N.n);
        if (!kth || k < 4) return `{${ms.join(',')}}`;
        let w = ''; for (let j = k; j >= 1; j--) w += ms.includes(j) ? 'a' : 'b'; return w;
      };
      const out = nD >= 16, RD = out ? 2.45 : 2.55, posD = ring(nD, RD), rnD = out ? Math.min(0.2, RD * Math.sin(PI / nD) * 0.55) : Math.min(0.42, RD * Math.sin(PI / nD) * 0.62);
      const draw = (u) => {
        h1.replaceChildren(); h2.replaceChildren();
        const f = L.fig(h1, { x: [-3.4, 3.4], y: [-1.4, 1.6], equal: true, axes: false, grid: false, maxH: 220 });
        diagram(f, L.seq(nN, (i) => ({ x: xs[i], y: 0, label: String(i), accept: N.accept.has(i) })), nEdges, { rn: 0.3, loopUp: true, bend: 0 });
        const shownE = Math.min(SC.order.length, Math.floor(u)), seenSt = new Set([0]);
        for (let e = 0; e < shownE; e++) seenSt.add(SC.order[e][2]);
        const g = L.fig(h2, { x: out ? [-4, 4] : [-3.4, 3.4], y: out ? [-3.6, 3.6] : [-3.4, 3.4], equal: true, axes: false, grid: false, maxH: 440 });
        const nodes = L.seq(nD, (i) => ({ x: posD[i][0], y: posD[i][1], label: seenSt.has(i) ? label(SC.states[i]) : '', accept: SC.dfa.accept.has(i) && seenSt.has(i), fill: seenSt.has(i) ? null : 'muted' }));
        const edges = SC.order.slice(0, shownE).map(([i, c, j]) => ({ from: i, to: j, label: small ? N.sigma[c] : undefined, c: c ? 'c2' : 'c1' }));
        const last = shownE > 0 && shownE < SC.order.length ? SC.order[shownE - 1] : null;
        diagram(g, nodes, edges, { rn: rnD, smallLabels: true, labelOut: out, hl: last ? last[2] : -1, hlEdge: last ? [last[0], last[2]] : null });
        return { shownE, seen: seenSt.size };
      };
      ctx.state.anim = L.animator(ah, (dt, t, lab) => {
        const u = t >= 999 ? SC.order.length : Math.min(SC.order.length, t * Math.max(2, SC.order.length / 8)), r = draw(u);
        lab.textContent = T(`${r.seen} DFA states found, ${r.shownE} of ${SC.order.length} transitions`, `DFA の状態 ${r.seen} 個、遷移 ${SC.order.length} 本中 ${r.shownE} 本`);
        return t < 999 && u < SC.order.length;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Construct step by step', '一歩ずつ構成する') });
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`reads \(a\)`, tx`\(a\) を読む`) }, { c: 'c2', label: T(tx`reads \(b\)`, tx`\(b\) を読む`) }, { c: 'c4', label: T(tx`reads \(a\) or \(b\)`, tx`\(a\) または \(b\) を読む`) }, { c: 'hl', kind: 'dot', label: T('newest step of the construction', '構成の最新の一歩') }]);
      ctx.readout([
        { k: T('NFA states', 'NFA の状態数'), v: tx`\(${N.n}\)` },
        { k: T(tx`reachable subsets (out of \(2^{${N.n}}\))`, tx`到達可能な部分集合（\(2^{${N.n}}\) 個中）`), v: tx`\(${nD}\)`, tone: 'key' },
        { k: T('states of the minimal DFA', '最小 DFA の状態数'), v: tx`\(${Mn.m}\)`, tone: 'key' },
        { k: T('accepting DFA states', '受理する DFA の状態'), v: tx`\(${SC.dfa.accept.size}\)` },
      ], kth ? T(tx`The blow-up is unavoidable: two words that differ in one of their last \(k\) letters are told apart by a suitable suffix, so by Myhill–Nerode every DFA needs \(2^k\) states, while the NFA needs \(k+1\).`, tx`この増加は避けられません。最後の \(k\) 文字のどこかが異なる二つの語は適当な接尾辞で区別されるので、マイヒル・ネローデの定理によりどの DFA も \(2^k\) 個の状態を必要とします。一方 NFA は \(k+1\) 個で足ります。`) : T(tx`Here nondeterminism saves little: a DFA with 4 states, one per prefix of \(abb\) matched so far, already recognizes the language, as in the Knuth–Morris–Pratt algorithm.`, tx`ここでは非決定性はあまり役に立ちません。これまでに一致した \(abb\) の接頭辞ごとに一つ、4 状態の DFA でこの言語を認識できます。クヌース・モリス・プラット法と同じ考え方です。`));
    },
  };

  /* ================= 3. the pumping lemma as a game, and a parse tree ================= */
  D['pumping-game'] = {
    render(ctx, v) {
      const p = v.p, xl = Math.min(v.x, p - 1), yl = clamp(v.y, 1, p - xl), i = v.i;
      const R = pumpRegular(p, xl, yl, i), C = pumpCF(p, i);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`The game against \(L=\{a^nb^n\}\). The opponent claims \(L\) is regular with pumping length \(p\); you answer \(w=a^pb^p\). They must split \(w=xyz\) with \(|xy|\le p\) and \(|y|\ge1\) (drag the two gold bars); you choose \(i\) and win if \(xy^iz\notin L\). Since \(y\) lies inside the \(a\)'s, every \(i\ne1\) wins.`, tx`\(L=\{a^nb^n\}\) に対するゲームです。相手は \(L\) が正規で反復長は \(p\) だと主張し、あなたは \(w=a^pb^p\) で応じます。相手は \(|xy|\le p\)、\(|y|\ge1\) となるように \(w=xyz\) と分けなければなりません（金色の二本の棒をドラッグします）。あなたが \(i\) を選び、\(xy^iz\notin L\) なら勝ちです。\(y\) は \(a\) の中にあるので、\(i\ne1\) ならいつでも勝てます。`));
      L.h('p', 'lab-cap', c2, T(tx`The context-free grammar \(S\to aSb\mid\varepsilon\) does generate \(L\). Its parse tree has a long path with \(S\) repeated, and the context-free pumping lemma pumps the pair \(v=a\), \(x=b\) hanging off one repeated \(S\) (gold) at the same time, so \(uv^iwx^iy\) stays in \(L\).`, tx`文脈自由文法 \(S\to aSb\mid\varepsilon\) は \(L\) を生成します。その構文木には \(S\) が繰り返し現れる長い道があり、文脈自由言語の反復補題は、繰り返す一つの \(S\) にぶら下がる組 \(v=a\)、\(x=b\)（金色）を同時に反復するので、\(uv^iwx^iy\) は \(L\) にとどまります。`));
      // left: the tapes
      const W = 2 * p, Wo = R.out.length, span = Math.max(W, Wo, 8);
      const f = L.fig(c1, { x: [-0.6, span + 0.6], y: [-3.6, 2.0], axes: false, grid: false, aspect: 0.62, maxH: 380 });
      const colOf = (j) => (j < xl ? 'c1' : j < xl + yl ? 'hl' : 'c3');
      for (let j = 0; j < W; j++) { f.rect(j, 0, 1, 1, { c: 'ink', fill: colOf(j), fo: 0.32, w: 1.1 }); f.text(j + 0.5, 0.5, R.w[j], { anchor: 'middle', dy: 5, layer: 'main' }); }
      f.text(-0.4, 1.45, tx`\(w=a^{${p}}b^{${p}}\)`, { anchor: 'start', small: true, layer: 'main' });
      f.seg([p, -0.25], [p, 1.25], { c: 'muted', w: 1.2, dash: '3 3' }); f.text(p, 1.45, tx`\(|xy|\le p\)`, { anchor: 'middle', small: true, c: 'muted', layer: 'main' });
      // the pumped word
      let jj = 0; const segs = [['c1', R.x], ...Array.from({ length: i }, () => ['hl', R.y]), ['c3', R.z]];
      for (const [cc, s] of segs) for (const ch of s) { f.rect(jj, -2.4, 1, 1, { c: 'ink', fill: cc, fo: 0.32, w: 1.1 }); f.text(jj + 0.5, -1.9, ch, { anchor: 'middle', dy: 5, layer: 'main' }); jj++; }
      f.text(-0.4, -2.95, tx`\(xy^{${i}}z\)`, { anchor: 'start', dy: 4, small: true, layer: 'main' });
      f.text(span + 0.5, -2.95, R.inL ? T(tx`\(\in L\)`, tx`\(\in L\)`) : T(tx`\(\notin L\): you win`, tx`\(\notin L\)：あなたの勝ち`), { anchor: 'end', dy: 4, small: true, c: R.inL ? 'c2' : 'c3', layer: 'main' });
      f.handle(xl, -0.25, { c: 'hl', axis: 'x', bounds: [0, p - 1, -0.25, -0.25], label: tx`\(|x|\)`, onDrag: (x) => { const nx = clamp(Math.round(x), 0, p - 1); ctx.set('x', nx, true); ctx.set('y', clamp(v.y, 1, p - nx)); } });
      f.handle(xl + yl, -0.25, { c: 'hl', axis: 'x', bounds: [1, p, -0.25, -0.25], label: tx`\(|xy|\)`, onDrag: (x) => ctx.set('y', clamp(Math.round(x) - xl, 1, p - xl)) });
      // right: parse tree of a^m b^m, m = p + i - 1, with the pumped band
      const m = C.depth, g = L.fig(c2, { x: [-m - 1.2, m + 1.2], y: [-m - 2.6, 0.8], equal: true, axes: false, grid: false, maxH: 400 });
      const lo = Math.max(1, Math.round((m - i) / 2)), band = [lo, lo + i - 1];   // depths of the pumped copies (none when i = 0)
      for (let d = 0; d <= m; d++) {
        const inBand = i > 0 && d >= band[0] && d <= band[1];
        if (inBand) g.rect(-m - 1.1, -d - 1.35, 2 * m + 2.2, 1, { fill: 'hl', fo: 0.13, nostroke: true, layer: 'under' });
        if (d < m) {
          g.seg([0, -d - 0.25], [0, -d - 0.75], { c: 'ink', w: 1.2 });
          g.seg([0, -d - 0.2], [-(m - d), -d - 0.8], { c: 'ink', w: 1, op: 0.7 }); g.seg([0, -d - 0.2], [m - d, -d - 0.8], { c: 'ink', w: 1, op: 0.7 });
          g.text(-(m - d), -d - 1, 'a', { anchor: 'middle', dy: 4, c: inBand ? 'c2' : 'c1', layer: 'main' }); g.text(m - d, -d - 1, 'b', { anchor: 'middle', dy: 4, c: inBand ? 'c2' : 'c1', layer: 'main' });
          g.seg([-(m - d), -d - 1.25], [-(m - d), -m - 1.6], { c: 'muted', w: 0.8, dash: '2 3', op: 0.6 }); g.seg([m - d, -d - 1.25], [m - d, -m - 1.6], { c: 'muted', w: 0.8, dash: '2 3', op: 0.6 });
        } else g.seg([0, -d - 0.25], [0, -d - 0.75], { c: 'ink', w: 1.2 });
        g.text(0, -d, tx`\(S\)`, { anchor: 'middle', dy: 5, c: inBand ? 'c2' : 'ink', layer: 'main' });
      }
      g.text(0, -m - 1, tx`\(\varepsilon\)`, { anchor: 'middle', dy: 4, c: 'muted', layer: 'main' });
      g.text(0, -m - 2.1, T(tx`yield \(a^{${m}}b^{${m}}\in L\)`, tx`生成される語 \(a^{${m}}b^{${m}}\in L\)`), { anchor: 'middle', dy: 4, small: true, c: 'c3', layer: 'main' });
      L.legend(ctx.host, [{ c: 'c1', kind: 'fill', label: tx`\(x\)` }, { c: 'hl', kind: 'fill', label: T(tx`\(y\), pumped \(i\) times; the pumped \(S\)-layers of the tree`, tx`\(i\) 回反復した \(y\)、構文木の反復した \(S\) の層`) }, { c: 'c3', kind: 'fill', label: tx`\(z\)` }]);
      const na = (R.out.match(/a/g) || []).length, nb = (R.out.match(/b/g) || []).length;
      ctx.readout([
        { k: T('split', '分割'), v: tx`\(x=a^{${xl}},\ y=a^{${yl}},\ z=a^{${p - xl - yl}}b^{${p}}\)` },
        { k: T(tx`\(xy^{${i}}z\)`, tx`\(xy^{${i}}z\)`), v: tx`\(a^{${na}}b^{${nb}}\)`, tone: R.inL ? 'warn' : 'good' },
        { k: T(tx`regular pumping keeps it in \(L\)?`, tx`正規の反復で \(L\) にとどまるか`), v: R.inL ? T(tx`yes (only when \(i=1\))`, tx`はい（\(i=1\) のときだけ）`) : T('no: the opponent loses', 'いいえ：相手の負け'), tone: R.inL ? 'warn' : 'good' },
        { k: T('context-free pumping', '文脈自由の反復'), v: tx`\(uv^{${i}}wx^{${i}}y=a^{${m}}b^{${m}}\in L\)`, tone: 'key' },
      ], T(tx`Pumping only \(a\)'s unbalances the word, which is why \(\{a^nb^n\}\) is not regular: a finite automaton cannot count. A context-free grammar can, because a repeated nonterminal adds matching letters on both sides at once.`, tx`\(a\) だけを反復すると語の釣り合いが崩れます。\(\{a^nb^n\}\) が正規でないのはこのためで、有限オートマトンは数を数えられません。文脈自由文法は数えられます。繰り返す非終端記号が両側に対応する文字を同時に加えるからです。`));
    },
  };
})();
