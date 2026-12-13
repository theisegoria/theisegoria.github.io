'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * Ordinals below epsilon_0 in Cantor normal form: an ordinal is an array of terms [exponent, coefficient] with
   * exponents strictly decreasing and positive integer coefficients; [] is 0 and every exponent is itself an ordinal.
   * 1. Ordinal addition and multiplication, and an order embedding of ordinals below omega^omega into a line of
   *    matchsticks: a copy of omega^d is split into omega copies of omega^(d-1), each RS times as wide as the one before.
   *    alpha + beta is the order type of alpha followed by beta; alpha . beta is beta copies of alpha, one after another.
   * 2. Goodstein sequences: write n in hereditary base b, replace b by b + 1, subtract 1. Replacing the base by omega
   *    instead gives an ordinal below epsilon_0, and that ordinal strictly decreases at every step, so the sequence
   *    reaches 0 although the numbers grow for an astronomically long time.
   * 3. Cantor-Schroeder-Bernstein for two injections f: A -> B, g: B -> A on A = B = N (drawn as two rows). Each element
   *    lies on exactly one chain obtained by applying f, g forwards and their inverses backwards. A chain either starts
   *    in A, starts in B, closes up into a cycle, or runs forever in both directions. h = g^{-1} on the chains that start
   *    in B and h = f elsewhere is a bijection A -> B.
   */
  const ZERO = [];
  const nat = (n) => (n > 0 ? [[ZERO, n]] : ZERO);
  const ONE = nat(1), OMEGA = [[ONE, 1]];
  const wpow = (e, c = 1) => (c > 0 ? [[e, c]] : ZERO);
  function cmp(a, b) {
    for (let i = 0; i < Math.min(a.length, b.length); i++) {
      const d = cmp(a[i][0], b[i][0]); if (d) return d;
      if (a[i][1] !== b[i][1]) return a[i][1] < b[i][1] ? -1 : 1;
    }
    return a.length === b.length ? 0 : a.length < b.length ? -1 : 1;
  }
  function add(a, b) {
    if (!b.length) return a.slice();
    const e0 = b[0][0], out = [];
    for (const [e, c] of a) {
      const d = cmp(e, e0);
      if (d > 0) out.push([e, c]);
      else { if (d === 0) { out.push([e0, c + b[0][1]]); return out.concat(b.slice(1)); } break; }
    }
    return out.concat(b);
  }
  function mul(a, b) {
    if (!a.length || !b.length) return ZERO;
    const [e1, c1] = a[0]; let res = ZERO;
    for (const [f, d] of b) res = add(res, f.length ? [[add(e1, f), d]] : [[e1, c1 * d], ...a.slice(1)]);
    return res;
  }
  // the natural number an ordinal equals, or Infinity
  const fin = (a) => (!a.length ? 0 : a.length === 1 && !a[0][0].length ? a[0][1] : Infinity);
  function tex(a) {
    if (!a.length) return '0';
    return a.map(([e, c]) => {
      if (!e.length) return String(c);
      const p = cmp(e, ONE) === 0 ? '\\omega' : `\\omega^{${tex(e)}}`;
      return c === 1 ? p : `${p}\\cdot ${c}`;
    }).join('+');
  }
  const texShort = (a, max = 4) => {
    if (a.length <= max) return tex(a);
    return `${tex(a.slice(0, max - 1))}+\\cdots+${tex([a[a.length - 1]])}`;
  };
  // the exponent of the last term: the largest d with omega^d dividing a (0 is divisible by everything)
  const level = (a) => (a.length ? fin(a[a.length - 1][0]) : Infinity);

  /* ---- 1. matchsticks ---- */
  const MENU = [nat(1), nat(2), OMEGA, add(OMEGA, nat(1)), add(OMEGA, nat(2)), [[ONE, 2]], [[nat(2), 1]], add([[nat(2), 1]], nat(1))];
  const RS = 0.6;
  // the elements of alpha (finite exponents) laid out in [x0, x0 + w): {o: offset + delta, x, w}, in increasing order
  function layout(alpha, x0, w, minW, offset = ZERO, out = [], cap = 900) {
    const wt = alpha.reduce((s, t) => s + t[1], 0); let x = x0, cur = offset;
    for (const [e, c] of alpha) {
      const d = fin(e);
      for (let k = 0; k < c; k++) { block(d, x, w / wt, cur, minW, out, cap); x += w / wt; cur = add(cur, wpow(e)); }
    }
    return out;
  }
  function block(d, x, w, start, minW, out, cap) {
    if (out.length >= cap) return;
    if (d === 0 || w < minW) { out.push({ o: start, x, w }); return; }
    let s = start, xi = x;
    for (let i = 0; ; i++) {
      const wi = w * (1 - RS) * RS ** i;
      if ((i > 0 && wi < minW * 0.35) || out.length >= cap) break;
      block(d - 1, xi, wi, s, minW, out, cap);
      xi += wi; s = add(s, wpow(nat(d - 1)));
    }
  }
  // the two rows of the figure: the pieces placed one after the other, and the result; each piece element knows its image
  function arith(al, be, op) {
    const swap = op === 1 || op === 3, A = swap ? be : al, B = swap ? al : be, prod = op >= 2;
    const res = prod ? mul(A, B) : add(A, B), top = [], minW = 0.0035;
    if (!prod) {
      const wa = A.reduce((s, t) => s + t[1], 0), wb = B.reduce((s, t) => s + t[1], 0), xa = wa / (wa + wb);
      for (const e of layout(A, 0, xa, minW)) top.push({ ...e, part: 0, img: e.o });
      for (const e of layout(B, xa, 1 - xa, minW)) top.push({ ...e, part: 1, img: add(A, e.o) });
    } else {
      layout(B, 0, 1, minW * 2).forEach((s, j) => {
        for (const e of layout(A, s.x, s.w * 0.86, minW)) top.push({ ...e, part: j % 2, copy: s.o, img: add(mul(A, s.o), e.o) });
      });
    }
    const bot = layout(res, 0, 1, minW);
    return { A, B, res, top, bot, prod, other: prod ? mul(B, A) : add(B, A) };
  }
  // Cantor's pairing of N x N with N: omega . a + b in omega^2 is the natural number pair(a, b)
  const pair = (a, b) => ((a + b) * (a + b + 1)) / 2 + b;

  /* ---- 2. Goodstein ---- */
  function hered(n, b) {
    const out = []; let e = 0n;
    while (n > 0n) { const d = n % b; if (d > 0n) out.push([hered(e, b), d]); n /= b; e++; }
    return out.reverse();
  }
  const evalRep = (rep, B) => rep.reduce((s, [e, c]) => s + c * B ** evalRep(e, B), 0n);
  const repOrd = (rep) => rep.map(([e, c]) => [repOrd(e), Number(c)]);
  function goodstein(m, N) {
    let v = BigInt(m); const vals = [v], reps = [hered(v, 2n)], ords = [repOrd(reps[0])];
    for (let k = 1; k <= N && v > 0n; k++) {
      const b = BigInt(k + 1);
      v = evalRep(hered(v, b), b + 1n) - 1n;
      const r = hered(v, b + 1n); vals.push(v); reps.push(r); ords.push(repOrd(r));
    }
    return { vals, reps, ords };
  }
  const log10big = (v) => { if (v < 0n) return NaN; const s = (v + 1n).toString(); return s.length < 16 ? Math.log10(Number(v + 1n)) : s.length - 1 + Math.log10(Number(s.slice(0, 15)) / 1e14); };
  function texRep(rep, b, max = 4) {
    if (!rep.length) return '0';
    const term = ([e, c]) => {
      if (!e.length) return String(c);
      const p = e.length === 1 && !e[0][0].length && e[0][1] === 1n ? String(b) : `${b}^{${texRep(e, b, max)}}`;
      return c === 1n ? p : `${c}\\cdot ${p}`;
    };
    const ts = rep.map(term);
    return ts.length > max ? `${ts.slice(0, max - 1).join('+')}+\\cdots+${ts[ts.length - 1]}` : ts.join('+');
  }
  // an order embedding of the ordinals below omega^omega . 2 into [0, 2): the block of degree d is [1 - 2^-d, 1 - 2^-(d+1)),
  // and inside a block each coefficient takes a geometric share (ratio RU for units, RH above)
  const RU = 0.985, RH = 0.95;
  function hpos(rho, d) {   // omega^d -> [0, 1)
    if (d === 0) return 0;
    let i = 0, rest = rho;
    if (rho.length && fin(rho[0][0]) === d - 1) { i = rho[0][1]; rest = rho.slice(1); }
    const R = d - 1 === 0 ? RU : RH;
    return 1 - R ** i + (1 - R) * R ** i * hpos(rest, d - 1);
  }
  function gfin(b) {
    if (!b.length) return 0;
    const d = fin(b[0][0]), c = b[0][1];
    if (d === 0) return 0.5 * (1 - RU ** c);
    const R = RH, u = 1 - R ** (c - 1) + (1 - R) * R ** (c - 1) * hpos(b.slice(1), d);
    return 1 - 2 ** -d + 2 ** -(d + 1) * u;
  }
  function gpos(a) {
    let k = 0, i = 0;
    if (a.length && cmp(a[0][0], OMEGA) === 0) { k = a[0][1]; i = 1; }
    return k + gfin(a.slice(i));
  }

  /* ---- 3. Cantor-Schroeder-Bernstein ---- */
  const sigma = (n) => (n % 2 === 0 ? n + 2 : n === 1 ? 0 : n - 2);
  const sigmaInv = (m) => (m === 0 ? 1 : m % 2 === 0 ? m - 2 : m + 2);
  const FS = [
    { t: 'n+1', f: (n) => n + 1, inv: (m) => (m >= 1 ? m - 1 : null) },
    { t: '2n', f: (n) => 2 * n, inv: (m) => (m % 2 === 0 ? m / 2 : null) },
    { t: 'n', f: (n) => n, inv: (m) => m },
    { t: '\\sigma(n)', f: sigma, inv: sigmaInv },
  ];
  const GS = [
    { t: 'm+1', f: (m) => m + 1, inv: (n) => (n >= 1 ? n - 1 : null) },
    { t: '2m+1', f: (m) => 2 * m + 1, inv: (n) => (n % 2 === 1 ? (n - 1) / 2 : null) },
    { t: 'm', f: (m) => m, inv: (n) => n },
    { t: '2m', f: (m) => 2 * m, inv: (n) => (n % 2 === 0 ? n / 2 : null) },
  ];
  // follow the chain of (side, x) backwards: where does it start? type 'A', 'B', 'cycle' or 'Z' (no start, no repeat)
  function trace(F, G, side, x, K = 600) {
    const path = [[side, x]]; let s = side, y = x;
    for (let k = 0; k < K; k++) {
      const p = s === 'A' ? G.inv(y) : F.inv(y);
      if (p === null) return { type: s, path };
      s = s === 'A' ? 'B' : 'A'; y = p;
      if (s === side && y === x) return { type: 'cycle', path };
      path.push([s, y]);
    }
    return { type: 'Z', path };
  }
  const hMap = (F, G, a) => (trace(F, G, 'A', a).type === 'B' ? G.inv(a) : F.f(a));
  // forward from (side, x) while the values stay below lim, up to n steps
  function forward(F, G, side, x, n, lim = Infinity) {
    const out = []; let s = side, y = x;
    for (let k = 0; k < n; k++) { const q = s === 'A' ? F.f(y) : G.f(y); s = s === 'A' ? 'B' : 'A'; y = q; if (y > lim) break; out.push([s, y]); if (s === side && y === x) break; }
    return out;
  }

  const M = { ZERO, ONE, OMEGA, nat, wpow, cmp, add, mul, fin, tex, level, MENU, RS, layout, arith, pair,
    hered, evalRep, repOrd, goodstein, log10big, texRep, gpos, gfin, sigma, sigmaInv, FS, GS, trace, hMap, forward };
  (window.LabModels = window.LabModels || {})['ordinals-cardinals'] = M;

  /* ================= 1. ordinal arithmetic on matchsticks ================= */
  const OPS = [tx`\alpha+\beta`, tx`\beta+\alpha`, tx`\alpha\cdot\beta`, tx`\beta\cdot\alpha`];
  const SH = [0.34, 0.58, 0.76, 0.88, 0.95];
  const stickH = (lev) => (lev === Infinity ? 1 : SH[Math.min(lev, 4)]);
  D['oc-ordinal-arith'] = {
    render(ctx, v) {
      const st = ctx.state, ai = clamp(Math.round(v.al), 0, MENU.length - 1), bi = clamp(Math.round(v.be), 0, MENU.length - 1), op = clamp(Math.round(v.op), 0, 3);
      const R = arith(MENU[ai], MENU[bi], op), swap = op === 1 || op === 3;
      const sA = swap ? '\\beta' : '\\alpha', sB = swap ? '\\alpha' : '\\beta';
      ctx.host.replaceChildren();
      L.setText(L.h('p', 'lab-cap', ctx.host), R.prod
        ? T(tx`Every stick is one element of a well-order, read from left to right; taller sticks are limits (multiples of a higher power of \(\omega\)). Top: \(${sB}\) copies of \(${sA}\), placed one after another. Bottom: the same well-order counted afresh as a single ordinal. Grey lines carry each element to its place. Drag the gold handle along the top row.`,
          tx`どの棒も整列集合の要素の一つで、左から右へ並んでいます。背の高い棒は極限（\(\omega\) の高いべきの倍数）です。上段は \(${sA}\) の写しを \(${sB}\) 個つぎつぎに並べたもの、下段は同じ整列集合を一つの順序数として数え直したものです。灰色の線が各要素を行き先へ運びます。金色のハンドルを上段に沿ってドラッグしてください。`)
        : T(tx`Every stick is one element of a well-order, read from left to right; taller sticks are limits (multiples of a higher power of \(\omega\)). Top: \(${sA}\) followed by \(${sB}\). Bottom: the same well-order counted afresh as a single ordinal. Grey lines carry each element to its place. Drag the gold handle along the top row.`,
          tx`どの棒も整列集合の要素の一つで、左から右へ並んでいます。背の高い棒は極限（\(\omega\) の高いべきの倍数）です。上段は \(${sA}\) のあとに \(${sB}\) を続けたもの、下段は同じ整列集合を一つの順序数として数え直したものです。灰色の線が各要素を行き先へ運びます。金色のハンドルを上段に沿ってドラッグしてください。`));
      const f = L.fig(ctx.host, { x: [-0.02, 1.02], y: [-0.08, 2.95], axes: false, grid: false, aspect: ctx.host.clientWidth < 560 ? 0.78 : 0.5 });
      const px = (w) => f.X(w) - f.X(0), yT = 1.72, yB = 0.42, HH = 0.95, key = tex;
      const botBy = new Map(); R.bot.forEach((e) => botBy.set(key(e.o), e));
      const colTop = (e) => (R.prod ? (e.part ? 'c3' : 'c1') : e.part ? 'c2' : 'c1');
      const botCol = new Map(); R.top.forEach((e) => { const k = key(e.img); if (botBy.has(k) && !botCol.has(k)) botCol.set(k, colTop(e)); });
      let sel = R.top.find((e) => key(e.img) === st.sel);
      if (!sel) { sel = R.top.find((e) => e.part === 1) || R.top[0]; st.sel = key(sel.img); }
      const tipB = (b) => yB + HH * stickH(level(b.o));
      f.seg([0, yT], [1, yT], { c: 'muted', w: 1, op: 0.55 }); f.seg([0, yB], [1, yB], { c: 'muted', w: 1, op: 0.55 });
      for (const e of R.top) { const b = botBy.get(key(e.img)); if (b) f.seg([e.x, yT - 0.03], [b.x, tipB(b) + 0.03], { c: 'muted', w: 0.8, op: 0.34, layer: 'under' }); }
      for (const e of R.top) f.seg([e.x, yT], [e.x, yT + HH * stickH(level(e.o))], { c: colTop(e), w: clamp(0.3 * px(e.w), 0.7, 3.2) });
      for (const b of R.bot) f.seg([b.x, yB], [b.x, tipB(b)], { c: botCol.get(key(b.o)) || 'muted', w: clamp(0.3 * px(b.w), 0.7, 3.2) });
      // labels of the wide elements of the result
      for (const b of R.bot) if (b.w >= 0.11 || (level(b.o) >= 1 && b.w >= 0.07)) f.text(b.x, yB - 0.2, tx`\(${tex(b.o)}\)`, { small: true, anchor: b.x < 0.02 ? 'start' : 'middle', c: 'muted' });
      if (R.prod) f.text(0, yT + 1.1, T(tx`\(${sB}=${tex(R.B)}\) copies of \(${sA}=${tex(R.A)}\)`, tx`\(${sA}=${tex(R.A)}\) の写しを \(${sB}=${tex(R.B)}\) 個`), { small: true, anchor: 'start' });
      else {
        const x2 = R.top.find((e) => e.part === 1).x;
        f.text(0, yT + 1.1, tx`\(${sA}=${tex(R.A)}\)`, { small: true, anchor: 'start', c: 'c1' });
        f.text(x2, yT + 1.1, tx`\(${sB}=${tex(R.B)}\)`, { small: true, anchor: 'start', c: 'c2' });
      }
      f.text(1, yB - 0.2, tx`\(${OPS[op]}=${tex(R.res)}\)`, { anchor: 'end' });
      // the chosen element and its place
      const sb = botBy.get(key(sel.img));
      f.seg([sel.x, yT], [sel.x, yT + HH * stickH(level(sel.o))], { c: 'hl', w: 3.4, layer: 'over' });
      if (sb) { f.seg([sel.x, yT - 0.03], [sb.x, tipB(sb) + 0.03], { c: 'hl', w: 2, layer: 'over' }); f.seg([sb.x, yB], [sb.x, tipB(sb)], { c: 'hl', w: 3.4, layer: 'over' }); }
      f.handle(sel.x, yT - 0.15, { c: 'hl', axis: 'x', bounds: [0, 1, yT - 0.15, yT - 0.15], label: T('Choose an element of the top row', '上段の要素を選ぶ'), onDrag: (x) => {
        let best = null, bd = Infinity;
        for (const e of R.top) { const d = Math.abs(e.x - x); if (d < bd) { bd = d; best = e; } }
        if (best && key(best.img) !== st.sel) { st.sel = key(best.img); ctx.redraw(); }
      } });
      L.legend(ctx.host, R.prod
        ? [{ c: 'c1', label: T('even-numbered copies', '偶数番目の写し') }, { c: 'c3', label: T('odd-numbered copies', '奇数番目の写し') }, { c: 'hl', label: T('chosen element and its place', '選んだ要素とその行き先') }]
        : [{ c: 'c1', label: tx`\(${sA}\)` }, { c: 'c2', label: tx`\(${sB}\)` }, { c: 'hl', label: T('chosen element and its place', '選んだ要素とその行き先') }]);
      const same = cmp(R.res, R.other) === 0, swapOp = OPS[[1, 0, 3, 2][op]];
      const src = R.prod ? tx`(${tex(sel.copy)},\,${tex(sel.o)})` : `${tex(sel.o)}\\in ${sel.part ? sB : sA}`;
      const items = [
        { k: tx`\(${OPS[op]}\)`, v: tx`\(${tex(R.res)}\)`, tone: 'key' },
        { k: tx`\(${swapOp}\)`, v: tx`\(${tex(R.other)}\)`, tone: same ? 'good' : 'warn' },
        { k: T('chosen element', '選んだ要素'), v: tx`\(${src}\mapsto ${tex(sel.img)}\)` },
      ];
      const im = sel.img, deg = im.length ? fin(im[0][0]) : 0;
      if (deg <= 1) {
        const a = im.length && fin(im[0][0]) === 1 ? im[0][1] : 0, b = fin(im.filter((t) => !t[0].length));
        items.push({ k: T('Cantor pairing', 'カントールの対関数'), v: tx`\(\omega\cdot${a}+${b}\mapsto\pi(${a},${b})=${pair(a, b)}\)` });
      }
      const inf = !(fin(R.res) < Infinity);
      ctx.readout(items, same
        ? T(tx`Here the two orders agree. ${inf ? 'Both are countable sets: as cardinals they are equal to \\(\\aleph_0\\).' : ''}`, tx`ここでは二つの順序が一致します。${inf ? 'どちらも可算集合で、基数としては \\(\\aleph_0\\) に等しくなります。' : ''}`)
        : T(tx`The order matters: \(${tex(R.res)}\neq${tex(R.other)}\). As sets both are countable, of cardinality \(\aleph_0\); only the order types differ.`, tx`順序が効いています。\(${tex(R.res)}\neq${tex(R.other)}\) です。集合としてはどちらも可算で、濃度は \(\aleph_0\) です。違うのは順序型だけです。`));
    },
  };

  /* ================= 2. Goodstein sequences and their ordinals ================= */
  const bigStr = (v) => { const s = v.toString(); return s.length <= 15 ? s : `${s[0]}.${s.slice(1, 4)}e${s.length - 1}`; };
  const bigTeX = (v) => { const s = v.toString(); return s.length <= 15 ? s : `${s[0]}.${s.slice(1, 4)}\\times10^{${s.length - 1}}`; };
  D['oc-goodstein'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const st = ctx.state, m = clamp(Math.round(v.m), 1, 7), N = clamp(Math.round(v.N), 4, 240), id = `${m}:${N}`;
      if (st.id !== id) { st.id = id; st.G = goodstein(m, N); }
      const G = st.G, last = G.vals.length - 1, ys = G.vals.map(log10big), ps = G.ords.map(gpos);
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The value \(G_k\) on a logarithmic scale. At step \(k\) the number is written in hereditary base \(k+2\), every \(k+2\) is replaced by \(k+3\), and 1 is subtracted.`,
        tx`値 \(G_k\) を対数目盛で示します。ステップ \(k\) では数を遺伝的な \(k+2\) 進法で書き、\(k+2\) をすべて \(k+3\) に置き換えてから 1 を引きます。`));
      const ymax = Math.max(1, ...ys) * 1.12;
      const f1 = L.fig(c1, { x: [0, N], y: [0, ymax], xlabel: T('step k', 'ステップ k'), ylabel: tx`\(\log_{10}(1+G_k)\)`, aspect: 0.8 });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The ordinal of each term: the base replaced by \(\omega\), placed by an order embedding (heights show order, not size). It drops at every step.`,
        tx`各項の順序数です。底を \(\omega\) に置き換え、順序を保つ埋め込みで位置を決めています（高さは大小の順序だけを表します）。ステップごとに必ず下がります。`));
      // zoom on the descent after step 0; step 0 may sit far above (clipped at the top edge)
      const k0 = Math.max(1, Math.floor(0.08 * last)), rest = last >= 10 ? ps.slice(k0) : ps, lo = Math.min(...rest), hi = Math.max(...rest), padY = Math.max(1e-13, (hi - lo) * 0.12);
      const clipped = ps[0] > hi + 2 * padY, y0 = lo - padY, y1 = clipped ? hi + 2.2 * padY : Math.max(hi, ps[0]) + padY;
      const pc = ps.map((p) => Math.min(p, y1 - padY * 0.25));
      const f2 = L.fig(c2, { x: [0, N], y: [y0, y1], xlabel: T('step k', 'ステップ k'), aspect: 0.8, ticksY: [] });
      // reference levels omega^d . c (and omega^omega . k + omega^d . c) inside the window, kept at least 15 px apart
      const refs = [];
      for (const k of [0, 1]) for (let d = 0; d <= 6; d++) for (let c = 1; c <= 9; c++) {
        let o = d === 0 ? nat(c) : [[nat(d), c]]; if (k) o = [[OMEGA, 1], ...o];
        refs.push([gpos(o), (k ? '\\omega^\\omega+' : '') + tex(o.slice(k))]);
      }
      if (ps[0] >= 1 - 1e-12) refs.push([1, '\\omega^\\omega']);
      refs.sort((a, b) => b[0] - a[0]);
      let lastPx = -1e9;
      for (const [y, sTeX] of refs) {
        if (y <= y0 || y >= y1) continue;
        const py = f2.Y(y); if (Math.abs(py - lastPx) < 18 || py < f2.Y(y1) + 22) continue; lastPx = py;
        f2.hline(y, { c: 'muted', dash: '3 4', w: 1, op: 0.6, layer: 'under' });
        f2.text(N, y, tx`\(${sTeX}\)`, { anchor: 'end', dy: -4, small: true, c: 'muted', layer: 'main' });
      }
      if (clipped) f2.text(N, y1, tx`\(o_0=${texShort(G.ords[0])}\ \uparrow\)`, { anchor: 'end', dx: -4, dy: 16, small: true, c: 'c1', layer: 'main' });
      const info = L.h('p', 'lab-cap', ctx.host), bar = L.h('div', '', ctx.host);
      if (last < N) for (const g of [f1, f2]) g.vline(last, { c: 'c3', dash: true, w: 1.2 });
      if (last < N) f1.text(last, ymax * 0.55, T(`reaches 0 at step ${last}`, `ステップ ${last} で 0 に到達`), { anchor: last > N * 0.6 ? 'end' : 'start', dx: last > N * 0.6 ? -6 : 6, small: true, c: 'c3', layer: 'main' });
      f1.hover((x) => { const k = Math.round(x); if (k < 0 || k > last) return null; return { x: k, y: ys[k], text: `k = ${k}, base ${k + 2}, G = ${bigStr(G.vals[k])}` }; });
      let shown = -1;
      const drawTo = (j) => {
        const k = Math.min(j, last);
        f1.clear('over'); f2.clear('over');
        const P1 = [], P2 = [];
        for (let i = 0; i <= k; i++) { P1.push([i, ys[i]]); if (i) P2.push([i, pc[i - 1]]); P2.push([i, pc[i]]); }
        f1.line(P1, { c: 'c2', w: 2.2, layer: 'over' });
        f2.line(P2, { c: 'c1', w: 2.2, layer: 'over' });
        if (N <= 100) for (let i = 0; i <= k; i++) { f1.dot(i, ys[i], { c: 'c2', r: 1.8, layer: 'over' }); f2.dot(i, pc[i], { c: 'c1', r: 1.8, layer: 'over' }); }
        f1.dot(k, ys[k], { c: 'hl', r: 5, layer: 'over' }); f2.dot(k, pc[k], { c: 'hl', r: 5, layer: 'over' });
        if (k !== shown) {
          shown = k;
          L.setText(info, T(tx`Step \(k=${k}\), base \(${k + 2}\): \(G_{${k}}=${texRep(G.reps[k], k + 2)}\), ordinal \(${texShort(G.ords[k])}\).`,
            tx`ステップ \(k=${k}\)、底 \(${k + 2}\)：\(G_{${k}}=${texRep(G.reps[k], k + 2)}\)、順序数 \(${texShort(G.ords[k])}\)。`));
        }
      };
      const speed = Math.max(6, N / 7);
      st.anim = L.animator(bar, (dt, t, lb) => { const j = Math.min(N, Math.floor(t * speed)); drawTo(j); lb.textContent = `k = ${Math.min(j, last)}`; return j < N; },
        { autoplay: false, once: true, initialT: 1e6, playLabel: T('Play the sequence', '数列を再生') });
      L.legend(ctx.host, [{ c: 'c2', label: tx`\(\log_{10}(1+G_k)\)` }, { c: 'c1', label: T('its ordinal', 'その順序数') }, { c: 'hl', label: T('current step', '現在のステップ') }]);
      const r0 = G.reps[0];
      const items = [
        { k: tx`\(G_0=m\)`, v: tx`\(${m}=${texRep(r0, 2)}\mapsto ${tex(G.ords[0])}\)`, tone: 'key' },
        { k: T('largest value shown', '表示中の最大値'), v: tx`\(${bigTeX(G.vals.reduce((a, b) => (b > a ? b : a), 0n))}\)` },
        { k: T('ordinal at the last step', '最後のステップの順序数'), v: tx`\(${texShort(G.ords[last])}\)` },
      ];
      if (last < N) items.push({ k: T('reaches 0 at step', '0 に到達するステップ'), v: String(last), tone: 'good' });
      const note = m <= 3 ? T('The sequence is short enough to finish on the page.', 'この数列はページの上で終わるほど短いです。')
        : m === 4 ? T(tx`\(G_k\) keeps growing far beyond the page, yet it reaches 0 at step \(3\cdot2^{402653211}-3\), because the ordinals cannot descend forever.`, tx`\(G_k\) はページの外までずっと増え続けますが、順序数は無限に下がり続けられないので、ステップ \(3\cdot2^{402653211}-3\) で 0 に到達します。`)
          : T('The values grow for longer than any physical computation could follow, yet the ordinals fall at every step, so this sequence also reaches 0.', '値は物理的な計算では追えないほど長く増え続けますが、順序数はステップごとに下がるので、この数列もいつか 0 に到達します。');
      ctx.readout(items, note);
    },
  };

  /* ================= 3. Cantor-Schroeder-Bernstein: chains ================= */
  const NW = 16;
  const TYPE = {
    A: [tx`starts in \(A\): \(h=f\) along it`, tx`\(A\) から始まる鎖：\(h=f\)`],
    B: [tx`starts in \(B\): \(h=g^{-1}\) along it`, tx`\(B\) から始まる鎖：\(h=g^{-1}\)`],
    cycle: [tx`a cycle: \(h=f\) along it`, tx`閉じた鎖（巡回）：\(h=f\)`],
    Z: [tx`no start, infinite both ways: \(h=f\)`, tx`始点がなく両方向に無限：\(h=f\)`],
  };
  const sideY = (s) => (s === 'A' ? 1 : 0);
  // clip the segment p-q to the window -0.5 <= x <= NW - 0.45; null if nothing is left
  function clipX(p, q) {
    const lo = -0.5, hi = NW - 0.45; let a = p.slice(), b = q.slice();
    if ((a[0] > hi && b[0] > hi) || (a[0] < lo && b[0] < lo)) return null;
    const cut = (u, w, x) => [x, u[1] + ((x - u[0]) / (w[0] - u[0])) * (w[1] - u[1])];
    let out = false;
    if (a[0] > hi) { a = cut(p, q, hi); out = true; } if (b[0] > hi) { b = cut(p, q, hi); out = true; }
    if (a[0] < lo) { a = cut(p, q, lo); out = true; } if (b[0] < lo) { b = cut(p, q, lo); out = true; }
    return { a, b, out };
  }
  const el = ([s, x]) => `${x}_{${s}}`;
  D['oc-csb'] = {
    render(ctx, v) {
      const fi = clamp(Math.round(v.f), 0, 3), gi = clamp(Math.round(v.g), 0, 3), a = clamp(Math.round(v.a), 0, NW - 1), F = FS[fi], G = GS[gi];
      ctx.host.replaceChildren();
      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`Two copies of \(\mathbb N\): \(A\) on top, \(B\) below, with the first sixteen elements shown. Thin arrows are the injections \(f(n)=${F.t}\) (down) and \(g(m)=${G.t}\) (up); hollow dots have no arrow coming in, so a chain starts there. The wide bands are the bijection \(h\). Drag the gold handle along \(A\) to follow a chain.`,
        tx`\(\mathbb N\) の写しが二つあります。上が \(A\)、下が \(B\) で、最初の 16 個の要素を示しています。細い矢印は単射 \(f(n)=${F.t}\)（下向き）と \(g(m)=${G.t}\)（上向き）です。中抜きの点には矢印が入ってこないので、そこから鎖が始まります。幅の広い帯が全単射 \(h\) です。金色のハンドルを \(A\) に沿ってドラッグし、鎖をたどってください。`));
      const narrow = ctx.host.clientWidth < 560;
      const f = L.fig(ctx.host, { x: [-1.1, NW - 0.2], y: [-0.72, 1.72], axes: false, grid: false, aspect: narrow ? 0.7 : 0.36 });
      const tA = [], tB = [];
      for (let n = 0; n < NW; n++) { tA.push(trace(F, G, 'A', n)); tB.push(trace(F, G, 'B', n)); }
      const seg = (p, q, o) => { const c = clipX(p, q); if (!c) return; if (c.out) f.seg(c.a, c.b, { ...o, dash: '3 3' }); else if (o.arrowHead) f.arrow(c.a, c.b, o); else f.seg(c.a, c.b, o); };
      // the bijection h as wide bands
      for (let n = 0; n < NW; n++) {
        const useG = tA[n].type === 'B', t = useG ? G.inv(n) : F.f(n);
        seg([n, 1], [t, 0], { c: useG ? 'c2' : 'c1', w: 7, op: 0.22, layer: 'under' });
      }
      // the two injections
      for (let n = 0; n < NW; n++) {
        seg([n, 0.93], [F.f(n), 0.07], { c: 'c1', w: 1.2, op: 0.8, arrowHead: true });
        seg([n, 0.07], [G.f(n), 0.93], { c: 'c2', w: 1.2, op: 0.8, arrowHead: true });
      }
      // the chain through the chosen element
      const tr = tA[a], back = tr.path.slice(1).reverse(), fwd = forward(F, G, 'A', a, 60, NW + 40);
      const chain = tr.type === 'cycle' ? [['A', a], ...fwd] : [...back, ['A', a], ...fwd];
      for (let i = 1; i < chain.length; i++) {
        const p = chain[i - 1], q = chain[i];
        const c = clipX([p[1], sideY(p[0])], [q[1], sideY(q[0])]);
        if (c) f.seg(c.a, c.b, { c: 'hl', w: 2.4, layer: 'over', dash: c.out ? '3 3' : undefined });
      }
      for (let n = 0; n < NW; n++) {
        f.dot(n, 1, { c: 'ink', r: 4.2, hollow: G.inv(n) === null });
        f.dot(n, 0, { c: 'ink', r: 4.2, hollow: F.inv(n) === null });
        f.text(n, 1.26, String(n), { anchor: 'middle', small: true, c: 'muted' });
        f.text(n, -0.36, String(n), { anchor: 'middle', small: true, c: 'muted' });
      }
      for (const [s, x] of chain) if (x < NW) f.dot(x, sideY(s), { c: 'hl', r: 4.6, layer: 'over' });
      if (tr.type === 'A' || tr.type === 'B') {
        const [s, x] = tr.path[tr.path.length - 1];
        if (x < NW) f.text(x, s === 'A' ? 1.52 : -0.62, T('start', '始点'), { anchor: 'middle', small: true, c: 'hl' });
      }
      f.text(-0.8, 1, tx`\(A\)`, { anchor: 'middle' }); f.text(-0.8, 0, tx`\(B\)`, { anchor: 'middle' });
      f.handle(a, 1, { c: 'hl', axis: 'x', snap: 1, bounds: [0, NW - 1, 1, 1], label: T('Element of A', 'A の要素'), onDrag: (x) => ctx.set('a', Math.round(clamp(x, 0, NW - 1))) });
      L.legend(ctx.host, [{ c: 'c1', label: tx`\(f:A\to B\)` }, { c: 'c2', label: tx`\(g:B\to A\)` }, { c: 'c1', kind: 'fill', label: tx`\(h=f\)` }, { c: 'c2', kind: 'fill', label: tx`\(h=g^{-1}\)` }, { c: 'hl', label: T('the chain through the chosen element', '選んだ要素を通る鎖') }]);
      // readout: the chain written out
      const h = tr.type === 'B' ? G.inv(a) : F.f(a);
      const bk = tr.type === 'cycle' ? [] : back.length > 3 ? ['\\cdots', ...back.slice(-3).map(el)] : (tr.type === 'Z' ? ['\\cdots'] : []).concat(back.map(el));
      let fw;
      if (tr.type === 'cycle') fw = fwd.map(el);
      else fw = [...fwd.slice(0, 3).map(el), '\\cdots'];
      const chainTeX = [...bk, `\\underline{${a}_{A}}`, ...fw].join('\\to ');
      const counts = { A: 0, B: 0, cycle: 0, Z: 0 }; tA.forEach((t) => counts[t.type]++);
      ctx.readout([
        { k: tx`\(h(${a})\)`, v: tx`\(${tr.type === 'B' ? `g^{-1}(${a})` : `f(${a})`}=${h}\)`, tone: 'key' },
        { k: T('chain', '鎖'), v: T(...TYPE[tr.type]) },
        { k: T('the chain', '鎖の形'), v: tx`\(${chainTeX}\)` },
        { k: T(tx`the 16 shown in \(A\)`, tx`表示中の \(A\) の 16 個`), v: T(`${counts.A} start in A, ${counts.B} in B, ${counts.cycle} in cycles, ${counts.Z} on two-way chains`, `A 始まり ${counts.A}、B 始まり ${counts.B}、巡回 ${counts.cycle}、両方向無限 ${counts.Z}`) },
      ], T(tx`Every element lies on exactly one chain. On a chain that starts in \(B\), \(g^{-1}\) pairs each element of \(A\) with the one before it; on every other chain \(f\) pairs it with the one after. Either way each chain is matched perfectly, so \(h\) is a bijection.`,
        tx`どの要素もちょうど一つの鎖に乗っています。\(B\) から始まる鎖では \(g^{-1}\) が \(A\) の各要素を一つ前の要素と組にし、それ以外の鎖では \(f\) が一つ後の要素と組にします。どちらの場合も鎖は過不足なく組になるので、\(h\) は全単射です。`));
    },
  };
})();
