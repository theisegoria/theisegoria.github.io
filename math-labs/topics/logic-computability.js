'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = window.LabDefs = window.LabDefs || {}, tx = String.raw;

  /* ---------- model (pure, checked by verify.cjs) ---------- */
  // rule: [write, move (+1 right, -1 left), next state]; 'H' halts
  const MACHINES = [
    { name: ['Binary increment', '二進数に 1 を足す'], blank: '_', start: 'R', tape: '10111', head: 0,
      rules: { 'R,0': ['0', 1, 'R'], 'R,1': ['1', 1, 'R'], 'R,_': ['_', -1, 'C'], 'C,1': ['0', -1, 'C'], 'C,0': ['1', -1, 'H'], 'C,_': ['1', -1, 'H'] },
      states: ['R', 'C'], symbols: ['0', '1', '_'], note: ['R: run right to the end. C: carry leftwards.', 'R：右端まで進む。C：左へ繰り上げる。'] },
    { name: ['Busy beaver, 2 states', 'ビジービーバー（2 状態）'], blank: '0', start: 'A', tape: '', head: 0,
      rules: { 'A,0': ['1', 1, 'B'], 'A,1': ['1', -1, 'B'], 'B,0': ['1', -1, 'A'], 'B,1': ['1', 1, 'H'] },
      states: ['A', 'B'], symbols: ['0', '1'], note: ['The champion two-state machine: from a blank tape it writes as many 1s as any halting two-state machine can.', '2 状態の王者：空白のテープから、停止する 2 状態機械が書ける最大数の 1 を書きます。'] },
    { name: ['Busy beaver, 4 states', 'ビジービーバー（4 状態）'], blank: '0', start: 'A', tape: '', head: 0,
      rules: { 'A,0': ['1', 1, 'B'], 'A,1': ['1', -1, 'B'], 'B,0': ['1', -1, 'A'], 'B,1': ['0', -1, 'C'], 'C,0': ['1', 1, 'H'], 'C,1': ['1', -1, 'D'], 'D,0': ['1', 1, 'D'], 'D,1': ['0', 1, 'A'] },
      states: ['A', 'B', 'C', 'D'], symbols: ['0', '1'], note: ['Brady’s four-state champion: 107 steps, 13 ones.', 'ブレイディの 4 状態の王者：107 ステップ、13 個の 1。'] },
    { name: ['Unary addition', '一進数の足し算'], blank: '_', start: 'P', tape: '111_11', head: 0,
      rules: { 'P,1': ['1', 1, 'P'], 'P,_': ['1', 1, 'Q'], 'Q,1': ['1', 1, 'Q'], 'Q,_': ['_', -1, 'E'], 'E,1': ['_', -1, 'H'] },
      states: ['P', 'Q', 'E'], symbols: ['1', '_'], note: ['3 + 2: fill the gap with a 1, run to the end, erase one 1.', '3 + 2：すき間を 1 で埋め、端まで進み、1 を一つ消します。'] },
  ];
  function runMachine(m, maxSteps = 1000) {
    const tape = new Map(); [...m.tape].forEach((c, i) => { if (c !== m.blank) tape.set(i, c); });
    let head = m.head, state = m.start; const hist = [];
    const snap = (rule) => ({ tape: new Map(tape), head, state, rule });
    hist.push(snap(null));
    for (let s = 0; s < maxSteps && state !== 'H'; s++) {
      const sym = tape.get(head) ?? m.blank, key = `${state},${sym}`, r = m.rules[key];
      if (!r) break;
      if (r[0] === m.blank) tape.delete(head); else tape.set(head, r[0]);
      head += r[1]; state = r[2];
      hist.push(snap(key));
    }
    return hist;
  }
  const countOnes = (tape) => [...tape.values()].filter((c) => c === '1').length;
  // hypothetical halting table from a seed; D flips the diagonal
  function haltTable(n, seed) { let a = seed * 9301 + 49297; const r = () => { a = (a * 9301 + 49297) % 233280; return a / 233280; }; return Array.from({ length: n }, () => Array.from({ length: n }, () => r() < 0.55)); }
  const diagonal = (tab) => tab.map((row, i) => !row[i]);
  // Goedel numbering
  const CODES = { '¬': 1, '∨': 2, '→': 3, '∀': 4, '=': 5, '0': 6, 'S': 7, '(': 8, ')': 9, ',': 10, '+': 11, '×': 12, 'x': 13, 'y': 17 };
  function primes(n) { const out = []; for (let k = 2; out.length < n; k++) if (out.every((p) => k % p)) out.push(k); return out; }
  function godel(seq) { const ps = primes(seq.length); let g = 1n; seq.forEach((s, i) => { g *= BigInt(ps[i]) ** BigInt(CODES[s]); }); return g; }
  function decode(g) { const out = []; let k = 0; const ps = primes(40); g = BigInt(g); while (g > 1n && k < ps.length) { const p = BigInt(ps[k]); let e = 0; while (g % p === 0n) { g /= p; e++; } const s = Object.keys(CODES).find((c) => CODES[c] === e); if (!s) return null; out.push(s); k++; } return g === 1n ? out : null; }
  (window.LabModels = window.LabModels || {})['logic-computability'] = { MACHINES, runMachine, countOnes, haltTable, diagonal, CODES, primes, godel, decode };

  /* ---------- 1. Turing machine ---------- */
  D.turing = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const m = MACHINES[v.machine], hist = runMachine(m), last = hist.length - 1;
      const k = Math.min(v.step, last), cur = hist[k];
      if (v.step > last) ctx.set('step', last, true); // the slider cannot exceed this machine's run length
      let lo = Infinity, hi = -Infinity; hist.forEach((h) => { lo = Math.min(lo, h.head); hi = Math.max(hi, h.head); h.tape.forEach((_, i) => { lo = Math.min(lo, i); hi = Math.max(hi, i); }); });
      lo -= 1; hi += 1; const W = hi - lo + 1;
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(`Tape at step ${k} of ${last}`, `ステップ ${k}（全 ${last}）のテープ`));
      const tp = L.fig(c1, { x: [lo - 0.6, hi + 0.6], y: [-0.9, 1.9], aspect: 0.2, minH: 120, maxH: 150, axes: false });
      const drawTape = (h) => {
        tp.clear('main'); tp.clear('over');
        for (let i = lo; i <= hi; i++) { const s = h.tape.get(i) ?? m.blank; tp.rect(i - 0.46, -0.46, 0.92, 0.92, { c: s === '1' ? 'c1' : 'muted', fo: s === '1' ? 0.4 : 0.06, w: s === '1' ? 1.6 : 1, rx: 3 }); tp.text(i, 0, s === '_' ? '' : s, { c: s === '1' ? 'ink' : 'muted', dy: 5 }).style.stroke = 'none'; }
        tp.poly([[h.head, 0.58], [h.head - 0.28, 1.05], [h.head + 0.28, 1.05]], { c: 'hl', fo: 0.95, w: 1 });
        tp.text(h.head, 1.45, h.state === 'H' ? T('halt', '停止') : h.state, { c: h.state === 'H' ? 'c3' : 'hl', dy: 5 });
      };
      drawTape(cur);
      // transition table
      L.h('p', 'lab-cap', c2, T('Transition table: write, move, next state', '遷移表：書く記号・移動・次の状態'));
      const tbl = L.h('table', 'lab-table is-rules', c2);
      const thead = L.h('tr', '', L.h('thead', '', tbl)); L.h('th', '', thead, T('state', '状態')); m.symbols.forEach((s) => L.h('th', '', thead, T(`read ${s}`, `${s} を読む`)));
      const tb = L.h('tbody', '', tbl), cells = {};
      m.states.forEach((q) => { const tr = L.h('tr', '', tb); L.h('th', '', tr, q); m.symbols.forEach((s) => { const r = m.rules[`${q},${s}`]; const td = L.h('td', '', tr, r ? `${r[0] === '_' ? '␣' : r[0]} ${r[1] > 0 ? 'R' : 'L'} ${r[2] === 'H' ? T('halt', '停止') : r[2]}` : '·'); cells[`${q},${s}`] = td; }); });
      const mark = (key) => Object.entries(cells).forEach(([kk, td]) => td.classList.toggle('is-active', kk === key));
      const nextKey = (h) => (h.state === 'H' ? null : `${h.state},${h.tape.get(h.head) ?? m.blank}`);
      mark(nextKey(cur));
      L.h('p', 'lab-cap', c2, m.note[L.ja ? 1 : 0]);
      // space-time diagram
      L.h('p', 'lab-cap', ctx.host, T('Space-time diagram: each column is the whole tape at one step (left end of the tape at the top), time runs to the right', '時空図：各列が一つのステップのテープ全体（テープの左端が上）で、時間は右へ進みます'));
      const rows = hist.length;
      const sp = L.fig(ctx.host, { x: [-0.5, rows - 0.5], y: [-hi - 0.5, -lo + 0.5], aspect: L.clamp(W / rows * 1.8, 0.22, 0.6), minH: 140, maxH: 420, axes: false });
      hist.forEach((h, t) => { h.tape.forEach((s, i) => { if (s === '1') sp.rect(t - 0.5, -i - 0.5, 1, 1, { c: 'c1', fo: 0.85, nostroke: true, layer: 'under' }); else if (s !== m.blank) sp.rect(t - 0.5, -i - 0.5, 1, 1, { c: 'c3', fo: 0.35, nostroke: true, layer: 'under' }); }); });
      hist.forEach((h, t) => sp.rect(t - 0.22, -h.head - 0.22, 0.44, 0.44, { c: 'hl', fo: 0.95, nostroke: true, layer: 'under' }));
      const drawNow = (t) => { sp.clear('over'); sp.rect(t - 0.5, -hi - 0.5, 1, W, { c: 'hl', fo: 0.15, w: 1.4, layer: 'over' }); };
      drawNow(k);
      const ones = countOnes(hist[last].tape);
      const read = (t) => ctx.readout([{ k: T('step', 'ステップ'), v: `${t} / ${last}` }, { k: T('state', '状態'), v: hist[t].state === 'H' ? T('halted', '停止') : hist[t].state, tone: hist[t].state === 'H' ? 'good' : 'key' }, { k: T('1s on tape', 'テープ上の 1'), v: String(countOnes(hist[t].tape)) }, { k: T('final 1s', '最終的な 1'), v: String(ones) }], m.note[L.ja ? 1 : 0]);
      read(k);
      let first = true;
      ctx.state.anim = L.animator(ctx.host, (dt, t) => { if (first) { first = false; return; } const s = Math.min(last, Math.floor(t * (last > 40 ? 18 : 5))); drawTape(hist[s]); mark(nextKey(hist[s])); drawNow(s); read(s); if (s >= last) { ctx.set('step', s, true); return false; } }, { autoplay: false, once: true, playLabel: T('Run from the start', '最初から実行') });
      L.legend(ctx.host, [{ kind: 'fill', c: 'c1', label: T('a 1 on the tape', 'テープ上の 1') }, { kind: 'fill', c: 'hl', label: T('where the head is at each step', '各ステップでのヘッドの位置') }]);
    },
  };

  /* ---------- 2. diagonal argument ---------- */
  D.halting = {
    render(ctx, v) {
      const st = ctx.state, n = v.size, key = `${n}|${v.seed}`;
      if (st.key !== key) { st.tab = haltTable(n, v.seed); st.key = key; st.sel = null; }
      const tab = st.tab, d = diagonal(tab);
      const row = L.h('div', 'lab-row', ctx.host), col = L.h('div', 'lab-col', row), side = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', col, T('Rows are programs, columns are inputs. Click any cell to change it; click a row name to suppose D is that program.', '行はプログラム、列は入力です。マスをクリックすると変えられます。行名をクリックすると、D がそのプログラムだと仮定します。'));
      const f = L.fig(col, { x: [-1.9, n + 0.3], y: [-n - 2.2, 1.1], equal: true, maxH: 520, axes: false });
      const cellEl = (el, fn, label) => { el.style.cursor = 'pointer'; el.setAttribute('tabindex', '0'); el.setAttribute('role', 'button'); el.setAttribute('aria-label', label); el.addEventListener('click', fn); el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } }); el.style.pointerEvents = 'all'; f.layers.ui.appendChild(el); };
      for (let j = 0; j < n; j++) f.text(j + 0.5, 0.45, String(j), { small: true, c: 'muted' });
      for (let i = 0; i < n; i++) {
        const lab = f.text(-0.9, -i - 0.5, `P${i}`, { c: st.sel === i ? 'hl' : 'ink', dy: 5 });
        const hit = f.rect(-1.8, -i - 1, 1.7, 1, { c: 'hl', fo: st.sel === i ? 0.2 : 0.001, nostroke: true });
        cellEl(hit, () => { st.sel = st.sel === i ? null : i; ctx.redraw(); }, T(`Suppose D is program ${i}`, `D がプログラム ${i} だと仮定する`));
        void lab;
        for (let j = 0; j < n; j++) {
          const h = tab[i][j], diag = i === j;
          const r = f.rect(j + 0.05, -i - 0.95, 0.9, 0.9, { c: h ? 'c3' : 'c2', fo: diag ? 0.5 : 0.22, w: diag ? 2.4 : 0.6, rx: 3 });
          if (diag) r.style.stroke = 'var(--lab-hl)';
          f.text(j + 0.5, -i - 0.5, h ? '✓' : '∞', { c: 'ink', dy: 5 }).style.stroke = 'none';
          // the hit target is a separate invisible rect, so the coloured fill never sits on top of the glyph
          const hitCell = f.rect(j + 0.05, -i - 0.95, 0.9, 0.9, { c: 'hl', fo: 0.001, nostroke: true });
          cellEl(hitCell, () => { tab[i][j] = !tab[i][j]; ctx.redraw(); }, T(`Program ${i} on input ${j}: ${h ? 'halts' : 'loops'}`, `プログラム ${i}、入力 ${j}：${h ? '停止' : '無限ループ'}`));
        }
      }
      // D's row
      const yD = -n - 1.4;
      f.text(-0.9, yD + 0.5, 'D', { c: 'hl', dy: 5 });
      for (let j = 0; j < n; j++) {
        f.rect(j + 0.05, yD + 0.05, 0.9, 0.9, { c: d[j] ? 'c3' : 'c2', fo: 0.5, w: 2.2, rx: 3 });
        f.text(j + 0.5, yD + 0.5, d[j] ? '✓' : '∞', { c: 'ink', dy: 5 }).style.stroke = 'none';
        f.line([[j + 0.5, -j - 0.95], [j + 0.5, yD + 0.95]], { c: 'hl', w: 1, dash: '2 3', op: 0.35, layer: 'under' });
      }
      if (st.sel !== null) { const i = st.sel; f.rect(-0.05, -i - 1.02, n + 0.1, 1.04, { c: 'hl', fo: 0, w: 2.4, layer: 'over' }); f.rect(i - 0.02, yD - 0.02, 1.04, 1.04, { c: 'hl', fo: 0, w: 3, layer: 'over' }); }
      L.legend(ctx.host, [{ kind: 'fill', c: 'c3', label: T('✓ halts', '✓ 停止する') }, { kind: 'fill', c: 'c2', label: T('∞ runs forever', '∞ 永遠に動く') }, { kind: 'fill', c: 'hl', label: T('the diagonal, which D flips', 'D が反転させる対角線') }]);
      const diffs = tab.filter((row, i) => row[i] !== d[i]).length;
      const note = st.sel === null ? T('Every row disagrees with D somewhere: at its own diagonal cell. So D is none of the listed programs.', 'どの行も、どこかで D と食い違います。自分自身の対角線のマスでです。だから D は並んだどのプログラムでもありません。') : (() => { const i = st.sel, h = tab[i][i]; return T(`Suppose D is P${i}. The table says P${i} on input ${i} ${h ? 'halts' : 'runs forever'}; D on ${i} does the opposite and ${h ? 'runs forever' : 'halts'}. The same program cannot do both.`, `D が P${i} だと仮定します。表によると P${i} は入力 ${i} で${h ? '停止します' : '永遠に動きます'}。D は ${i} でその逆をして${h ? '永遠に動きます' : '停止します'}。同じプログラムが両方をすることはできません。`); })();
      // explanation panel beside the grid
      L.h('p', 'lab-cap', side, T('How to read the table', '表の読み方'));
      const ul = L.h('ul', '', side); ul.style.cssText = 'font-size:.86rem;color:var(--lab-muted);line-height:1.6;margin:0 4px 10px;padding-left:1.2em';
      [
        T(tx`Cell \((i,j)\) says whether program \(P_i\) halts on input \(j\): ✓ halts, \(\infty\) runs forever. Any table is allowed, since the argument works for every table.`, tx`マス \((i,j)\) はプログラム \(P_i\) が入力 \(j\) で停止するかを示します。✓ は停止、\(\infty\) は永遠に動くです。どんな表でも構いません。議論はすべての表に対して成り立ちます。`),
        T(tx`\(D\) is defined from the gold diagonal alone: on input \(j\) it does the opposite of what \(P_j\) does on \(j\). Its row is the flipped diagonal.`, tx`\(D\) は金色の対角線だけから定義されます。入力 \(j\) に対して、\(P_j\) が \(j\) でするのと逆のことをします。\(D\) の行は対角線を反転したものです。`),
        T(tx`If \(D\) were some listed program \(P_i\), cell \((i,i)\) would have to equal its own opposite. So \(D\) is missing from the list, however long the list is.`, tx`もし \(D\) が並んだプログラム \(P_i\) のどれかなら、マス \((i,i)\) は自分自身の逆に等しくなければなりません。だから、表がどれだけ長くても \(D\) は表にありません。`),
      ].forEach((t) => L.h('li', '', ul, t));
      const noteEl = L.h('p', 'lab-cap', side, note); noteEl.style.color = 'var(--lab-ink)';
      ctx.readout([{ k: T('programs listed', '並べたプログラム'), v: String(n) }, { k: T('rows that differ from D', 'D と異なる行'), v: `${diffs} / ${n}`, tone: 'good' }, { k: T('where they differ', '異なる場所'), v: T('on the diagonal', '対角線上'), tone: 'key' }]);
    },
  };

  /* ---------- 3. Goedel numbering ---------- */
  const PRESETS = [['0', '=', '0'], ['S', '0', '+', 'S', '0', '=', 'S', 'S', '0'], ['¬', '(', '0', '=', 'S', '0', ')'], ['∀', 'x', '(', 'x', '=', 'x', ')']];
  D.godel = {
    render(ctx, v) {
      const st = ctx.state;
      if (st.preset !== v.formula || !st.seq) { st.seq = PRESETS[v.formula].slice(); st.preset = v.formula; }
      const seq = st.seq, ps = primes(Math.max(1, seq.length)), g = seq.length ? godel(seq) : 1n, digits = g.toString();
      L.h('p', 'lab-cap', ctx.host, T('Build a formula: each symbol becomes a prime power, and the formula becomes their product', '式を組み立ててください。各記号が素数のべきになり、式はそれらの積になります'));
      const pal = L.h('div', 'lab-palette', ctx.host);
      Object.keys(CODES).forEach((s) => { const b = L.h('button', 'lab-sym', pal, s); b.type = 'button'; b.title = T(`code ${CODES[s]}`, `番号 ${CODES[s]}`); b.addEventListener('click', () => { if (st.seq.length < 12) { st.seq.push(s); ctx.redraw(); } }); });
      const del = L.h('button', 'lab-sym is-wide', pal, T('⌫ delete', '⌫ 削除')); del.type = 'button'; del.addEventListener('click', () => { st.seq.pop(); ctx.redraw(); });
      const clr = L.h('button', 'lab-sym is-wide', pal, T('clear', '消去')); clr.type = 'button'; clr.addEventListener('click', () => { st.seq = []; ctx.redraw(); });
      const n = Math.max(seq.length, 3);
      const f = L.fig(ctx.host, { x: [-0.2, n + 0.2], y: [-0.15, 2.15], equal: true, maxH: 200, axes: false });
      const toks = ['c1', 'c3', 'c2', 'c4'];
      seq.forEach((s, i) => {
        const c = toks[i % 4];
        f.rect(i + 0.06, 0.1, 0.88, 1.2, { c, fo: 0.2, w: 1.6, rx: 6 });
        f.text(i + 0.5, 0.7, s, { c: 'ink', dy: 7 }).style.stroke = 'none';
        f.text(i + 0.5, 0.28, String(CODES[s]), { small: true, c, dy: 4 }).style.stroke = 'none';
        f.text(i + 0.5, 1.75, tx`\(${ps[i]}^{${CODES[s]}}\)`, { small: true, c, dy: 4 });
      });
      if (!seq.length) f.text(n / 2, 0.7, T('empty formula', '空の式'), { c: 'muted', dy: 5 });
      // where the digits come from: log10 contributions as one stacked bar
      L.h('p', 'lab-cap', ctx.host, T(tx`Where the digits come from: each symbol’s share of \(\log_{10}\) of the number`, tx`桁数の内訳：数の \(\log_{10}\) に対する各記号の寄与`));
      const logs = seq.map((s, i) => CODES[s] * Math.log10(ps[i])), tot = logs.reduce((a, b) => a + b, 0);
      const b = L.fig(ctx.host, { x: [0, Math.max(10, tot * 1.04)], y: [0, 1.45], aspect: 0.13, minH: 100, maxH: 125, ylabel: '', ticksY: [], xlabel: T('decimal digits', '10 進の桁数') });
      let acc = 0; logs.forEach((w, i) => {
        b.rect(acc, 0.12, w, 0.72, { c: toks[i % 4], fo: 0.3, w: 1.2 });
        if (w > tot * 0.05) b.text(acc + w / 2, 0.48, seq[i], { c: 'ink', dy: 5 }).style.stroke = 'none';
        else b.text(acc + w / 2, 1.12, seq[i], { c: toks[i % 4], small: true, dy: 4 }); // narrow segment: label above the bar
        acc += w;
      });
      const shown = digits.length <= 64 ? digits : `${digits.slice(0, 30)}…${digits.slice(-30)}`;
      const box = L.h('div', 'lab-bignum', ctx.host);
      L.h('div', 'lab-bignum-k', box, T('Gödel number', 'ゲーデル数'));
      L.h('div', 'lab-bignum-v', box, shown);
      L.h('div', 'lab-bignum-k', box, seq.length ? `\\(${seq.map((s, i) => `${ps[i]}^{${CODES[s]}}`).join('\\cdot ')}\\)` : '1');
      const back = seq.length ? decode(g) : [];
      ctx.readout([{ k: T('symbols', '記号数'), v: String(seq.length) }, { k: T('digits', '桁数'), v: String(digits.length), tone: 'key' }, { k: T('decoded by factorising', '素因数分解で復号'), v: back ? back.join(' ') || '∅' : '?', tone: back && back.join('') === seq.join('') ? 'good' : 'warn' }],
        T('Factorising recovers the formula exactly, so any question about formulas (is this a proof? does it end in this sentence?) becomes a question about whole numbers.', '素因数分解で式を正確に復元できるので、式についての問い（これは証明か、この文で終わるか）はすべて整数についての問いになります。'));
    },
  };
  /* ---------- models for Rice's theorem, the diagonal lemma and the Post correspondence problem ---------- */
  const LOOPERS = [
    { name: ['Run right forever', '右へ永遠に進む'], blank: '0', start: 'A', tape: '', head: 0, rules: { 'A,0': ['0', 1, 'A'] }, states: ['A'], symbols: ['0'] },
    { name: ['Ping-pong', '往復'], blank: '0', start: 'A', tape: '', head: 0, rules: { 'A,0': ['1', 1, 'B'], 'B,0': ['0', -1, 'A'], 'A,1': ['1', 1, 'B'] }, states: ['A', 'B'], symbols: ['0', '1'] },
  ];
  // instances <M, x> of the halting problem: the machine and its input
  const INSTANCES = [
    { m: MACHINES[1], short: ['BB-2 on a blank tape', 'BB-2、空白のテープ'], tiny: ['BB-2, blank', 'BB-2、空白'], x: '' },
    { m: MACHINES[2], short: ['BB-4 on a blank tape', 'BB-4、空白のテープ'], tiny: ['BB-4, blank', 'BB-4、空白'], x: '' },
    { m: MACHINES[0], short: ['Increment on 10111', '1 を足す、10111'], tiny: ['inc, 10111', '足す、10111'], x: '10111' },
    { m: MACHINES[3], short: ['Unary add on 111_11', '一進数の足し算、111_11'], tiny: ['add, 111_11', '加算、111_11'], x: '111_11' },
    { m: LOOPERS[0], short: ['Run right on a blank tape', '右へ進む、空白のテープ'], tiny: ['right, blank', '右へ、空白'], x: '' },
    { m: LOOPERS[1], short: ['Ping-pong on a blank tape', '往復、空白のテープ'], tiny: ['ping-pong, blank', '往復、空白'], x: '' },
  ];
  const haltsWithin = (m, bound = 5000) => { const h = runMachine(m, bound); return h[h.length - 1].state === 'H'; };
  // a loop is certified when the machine revisits a configuration (same state, head and tape) or runs right on blanks forever
  function certifyLoop(m, bound = 400) {
    const seen = new Set(), tape = new Map(); [...m.tape].forEach((c, i) => { if (c !== m.blank) tape.set(i, c); });
    let head = m.head, state = m.start;
    for (let s = 0; s < bound; s++) {
      if (state === 'H') return false;
      const key = `${state}|${head}|${[...tape.entries()].sort((a, b) => a[0] - b[0]).map((e) => e.join(':')).join(',')}`;
      if (seen.has(key)) return true; seen.add(key);
      const maxCell = Math.max(-Infinity, ...tape.keys());
      const sym = tape.get(head) ?? m.blank, r = m.rules[`${state},${sym}`]; if (!r) return false;
      if (head > maxCell && sym === m.blank && r[0] === m.blank && r[1] === 1 && r[2] === state) return true;   // marching right over blanks, unchanged
      if (r[0] === m.blank) tape.delete(head); else tape.set(head, r[0]);
      head += r[1]; state = r[2];
    }
    return false;
  }
  // properties of the program M'(y) = [run M on x; then K(y)]. Its behavior is K if M halts on x, and the empty function otherwise.
  const PROPS = [
    { name: ['halts on input 0', '入力 0 で停止する'], semantic: true, inK: true, inEmpty: false },
    { name: ['halts on every input', 'すべての入力で停止する'], semantic: true, inK: true, inEmpty: false },
    { name: ['outputs 1 on every input', 'すべての入力に 1 を出力する'], semantic: true, inK: true, inEmpty: false },
    { name: ['never halts on input 0', '入力 0 で決して停止しない'], semantic: true, inK: false, inEmpty: true },
    { name: ['has at most 5 states', '状態が5個以下'], semantic: false },
    { name: ['is any program at all', 'どんなプログラムでもよい'], semantic: true, trivial: true, inK: true, inEmpty: true },
  ];
  // size of M': write x (one state per symbol), run M, then the one-state machine K
  const primeSize = (inst) => inst.x.length + inst.m.states.length + 1;
  function riceMap(prop) {
    const P = PROPS[prop];
    return INSTANCES.map((inst) => {
      const halts = haltsWithin(inst.m);
      const inP = P.semantic ? (halts ? P.inK : P.inEmpty) : primeSize(inst) <= 5;
      return { halts, inP, size: primeSize(inst) };
    });
  }
  // the reduction is correct when "M halts on x" is equivalent to "M' in P" (or to "M' not in P", reducing to the complement)
  const riceVerdict = (prop) => { const R = riceMap(prop), direct = R.every((r) => r.halts === r.inP), comp = R.every((r) => r.halts === !r.inP); return { R, direct, comp }; };

  // diagonal lemma with strings: quote(s) names s, diag(s) substitutes the quotation of s for @ in s
  const quote = (s) => `⌜${s}⌝`;
  const diagStr = (s) => s.split('@').join(quote(s));
  const PHIS = [
    { phi: '¬Prov(x)', name: ['not provable', '証明できない'] },
    { phi: 'Prov(x)', name: ['provable', '証明できる'] },
    { phi: '¬True(x)', name: ['not true', '真でない'] },
    { phi: 'Even(x)', name: ['has an even code', '番号が偶数'] },
  ];
  function fixedPoint(phi) {
    const psi = phi.split('x').join('diag(@)');          // psi(@) = phi(diag(@))
    const G = diagStr(psi);                               // G = psi(quote psi)
    const term = quote(psi), inner = diagStr(psi);        // the term diag(quote psi) inside G evaluates to diag(psi)
    return { psi, G, term, inner, ok: inner === G && G === phi.split('x').join(`diag(${term})`) };
  }

  // Post correspondence problem: tiles [top, bottom]; a match is a nonempty sequence whose tops and bottoms spell the same string
  const PCP = [
    { tiles: [['b', 'ca'], ['a', 'ab'], ['ca', 'a'], ['abc', 'c']], name: ['Sipser’s dominoes', 'シプサーのドミノ'] },
    { tiles: [['a', 'baa'], ['ab', 'aa'], ['bba', 'bb']], name: ['Three dominoes', '3枚のドミノ'] },
    { tiles: [['1', '111'], ['10111', '10'], ['10', '0']], name: ['Binary dominoes', '2進のドミノ'] },
    { tiles: [['abc', 'ab'], ['ca', 'a'], ['acc', 'ba']], name: ['No match possible', '一致が不可能'] },
  ];
  const spell = (inst, seq) => [seq.map((i) => inst.tiles[i][0]).join(''), seq.map((i) => inst.tiles[i][1]).join('')];
  const isMatch = (inst, seq) => { if (!seq.length) return false; const [a, b] = spell(inst, seq); return a === b; };
  // breadth-first search over sequences whose spellings stay consistent (one is a prefix of the other)
  function pcpSolve(inst, maxLen = 10) {
    let frontier = [[]], explored = 0;
    for (let d = 1; d <= maxLen; d++) {
      const next = [];
      for (const seq of frontier) for (let i = 0; i < inst.tiles.length; i++) {
        const s = seq.concat(i), [a, b] = spell(inst, s); explored++;
        if (a === b) return { seq: s, explored };
        if (a.startsWith(b) || b.startsWith(a)) next.push(s);
      }
      frontier = next; if (!frontier.length) return { seq: null, explored, dead: true };
    }
    return { seq: null, explored, dead: false };
  }
  Object.assign(window.LabModels['logic-computability'], { LOOPERS, INSTANCES, haltsWithin, certifyLoop, PROPS, primeSize, riceMap, riceVerdict, quote, diagStr, PHIS, fixedPoint, PCP, spell, isMatch, pcpSolve });

  /* ---------- 4. Rice's theorem ---------- */
  D['lc-rice'] = {
    render(ctx, v) {
      const prop = Math.round(v.prop ?? 0), sel = Math.round(v.inst ?? 1), P = PROPS[prop], { R, direct, comp } = riceVerdict(prop);
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`The map \(f:\langle M,x\rangle\mapsto\langle M'\rangle\). Left: instances of the halting problem. Right: the programs \(M'\), sorted by the property. Click an instance.`, tx`写像 \(f:\langle M,x\rangle\mapsto\langle M'\rangle\)。左は停止問題の例、右はプログラム \(M'\) を性質で分けたものです。例をクリックしてください。`));
      const narrow = ctx.host.clientWidth < 620, f = L.fig(c1, { x: [0, 10], y: [-0.4, 7.8], aspect: 0.86, maxH: 470, axes: false });
      const leftY = (i) => 6.6 - i * 1.1 - (i >= 4 ? 0.45 : 0);
      const rightOrder = R.map((r, i) => i).sort((a, b) => (R[b].inP - R[a].inP) || a - b);
      const nIn = R.filter((r) => r.inP).length, rightY = (i) => { const k = rightOrder.indexOf(i); return 6.6 - k * 1.1 - (k >= nIn ? 0.45 : 0); };
      f.rect(0.15, leftY(3) - 0.55, 3.9, 4 * 1.1 + 0.05, { c: 'c3', fo: 0.08, w: 1, rx: 8, layer: 'under' });
      f.rect(0.15, leftY(5) - 0.55, 3.9, 2 * 1.1 + 0.05, { c: 'c2', fo: 0.08, w: 1, rx: 8, layer: 'under' });
      f.text(2.1, 7.45, T('halts', '停止する'), { c: 'c3', small: true, layer: 'main' }); f.text(2.1, leftY(5) - 0.85, T('runs forever', '永遠に動く'), { c: 'c2', small: true, layer: 'main' });
      if (nIn) { f.rect(5.95, rightY(rightOrder[nIn - 1]) - 0.55, 3.9, nIn * 1.1 + 0.05, { c: 'c1', fo: 0.08, w: 1, rx: 8, layer: 'under' }); f.text(7.9, 7.45, T(tx`in \(P\)`, tx`\(P\) に属する`), { c: 'c1', small: true, dy: 9, layer: 'main' }); }
      if (nIn < 6) { f.rect(5.95, rightY(rightOrder[5]) - 0.55, 3.9, (6 - nIn) * 1.1 + 0.05, { c: 'muted', fo: 0.08, w: 1, rx: 8, layer: 'under' }); f.text(7.9, rightY(rightOrder[5]) - 0.85, T(tx`not in \(P\)`, tx`\(P\) に属さない`), { c: 'muted', small: true, dy: 6, layer: 'main' }); }
      const good = (r) => (comp && !direct ? r.halts === !r.inP : r.halts === r.inP);
      INSTANCES.forEach((inst, i) => {
        const yl = leftY(i), yr = rightY(i), ok = good(R[i]);
        f.line([[4.05, yl], [5.95, yr]], { c: ok ? 'ink' : 'c2', w: i === sel ? 2.6 : 1.3, op: i === sel ? 1 : 0.55, arrow: true, dash: ok ? null : '5 3' });
        const bx = f.rect(0.3, yl - 0.42, 3.6, 0.84, { c: i === sel ? 'hl' : 'ink', fo: i === sel ? 0.22 : 0.04, w: i === sel ? 2 : 0.8, rx: 5 });
        f.text(2.1, yl, (narrow ? inst.tiny : inst.short)[L.ja ? 1 : 0], { small: true, dy: 4, layer: 'main' });
        f.rect(6.1, yr - 0.42, 3.6, 0.84, { c: i === sel ? 'hl' : 'ink', fo: i === sel ? 0.22 : 0.04, w: i === sel ? 2 : 0.8, rx: 5 });
        f.text(7.9, yr, T(tx`\(M'\) for ${inst.tiny[0]}`, tx`${inst.tiny[1]} の \(M'\)`), { small: true, dy: 4, layer: 'main' });
        bx.style.cursor = 'pointer'; bx.setAttribute('tabindex', '0'); bx.setAttribute('role', 'button'); bx.setAttribute('aria-label', inst.short[L.ja ? 1 : 0]);
        const pick = () => ctx.set('inst', i); bx.addEventListener('click', pick); bx.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
        bx.style.pointerEvents = 'all'; f.layers.ui.appendChild(bx);
      });
      // the program text of the selected M'
      const inst = INSTANCES[sel], r = R[sel];
      L.h('p', 'lab-cap', c2, T(tx`The program \(M'\) built from the selected instance`, tx`選んだ例から作ったプログラム \(M'\)`));
      const pre = L.h('pre', 'lab-code', c2);
      pre.textContent = L.ja
        ? `M′(y):\n  テープに x = "${inst.x || 'ε'}" を書く\n  ${inst.m.name[1]} を x の上で実行する\n  それが停止したら K(y) を実行する\n\nK: ${P.semantic && !P.trivial ? (P.inK ? `P の性質をもつ固定した機械` : 'すぐに停止する機械') : 'すぐに停止する機械'}`
        : `M′(y):\n  write x = "${inst.x || 'ε'}" on the tape\n  run ${inst.m.name[0]} on x\n  if that halts, run K(y)\n\nK: ${P.semantic && !P.trivial ? (P.inK ? 'a fixed machine with the property P' : 'a machine that halts at once') : 'a machine that halts at once'}`;
      pre.style.cssText = 'font-size:.84rem;line-height:1.5;padding:10px 12px;margin:0 0 10px;border-radius:8px;background:var(--lab-plate);color:var(--lab-ink);white-space:pre-wrap';
      L.h('p', 'lab-cap', c2, P.semantic && !P.trivial
        ? T(tx`If \(M\) halts on \(x\), then \(M'\) behaves exactly like \(K\); if not, \(M'\) never halts on any input. A semantic property sees only that behavior.`, tx`\(M\) が \(x\) で停止すれば \(M'\) は \(K\) とまったく同じに振る舞い、停止しなければ \(M'\) はどの入力でも停止しません。意味論的な性質はこの振る舞いだけを見ます。`)
        : P.trivial ? T(tx`A trivial property holds for every program, so it cannot tell the two kinds of instance apart.`, tx`自明な性質はすべてのプログラムで成り立つので、2種類の例を区別できません。`)
          : T(tx`Counting states looks at the code, not the behavior: \(M'\) has \(${r.size}\) states, whatever \(M\) does on \(x\).`, tx`状態を数えることは振る舞いではなくコードを見ることです。\(M\) が \(x\) で何をしても、\(M'\) の状態は \(${r.size}\) 個です。`));
      L.legend(ctx.host, [{ c: 'ink', label: T('Reduction respects yes and no', '「はい」と「いいえ」を保つ') }, { c: 'c2', dash: true, label: T('Reduction fails here', 'ここで帰着が失敗する') }, { kind: 'fill', c: 'hl', label: T('Selected instance', '選んだ例') }]);
      ctx.readout([
        { k: T(tx`property \(P\)`, tx`性質 \(P\)`), v: P.name[L.ja ? 1 : 0] },
        { k: T(tx`\(M\) halts on \(x\)`, tx`\(M\) は \(x\) で停止`), v: r.halts ? T('yes', 'はい') : T('no', 'いいえ'), tone: 'key' },
        { k: tx`\(M'\in P\)`, v: r.inP ? T('yes', 'はい') : T('no', 'いいえ') },
        { k: T('reduction', '帰着'), v: direct ? tx`\(\mathrm{HALT}\le_m P\)` : comp ? tx`\(\mathrm{HALT}\le_m \overline P\)` : T('fails', '失敗'), tone: direct || comp ? 'good' : 'warn' },
      ], direct ? T(tx`Halting instances land in \(P\) and looping ones outside it, so a decider for \(P\) would decide halting: \(P\) is undecidable.`, tx`停止する例は \(P\) に、停止しない例は \(P\) の外に移るので、\(P\) の判定器があれば停止性を判定できてしまいます。\(P\) は決定不能です。`)
        : comp ? T(tx`The empty function has this property, so halting maps to the complement of \(P\); \(P\) is undecidable all the same.`, tx`空関数がこの性質をもつので、停止は \(P\) の補集合に移ります。それでも \(P\) は決定不能です。`)
          : P.trivial ? T(tx`Rice's theorem excludes trivial properties: every program has this one, and it is decided by always answering yes.`, tx`ライスの定理は自明な性質を除外します。すべてのプログラムがこの性質をもち、常に「はい」と答えれば判定できます。`)
            : T(tx`Rice's theorem is about behavior only. A property of the code, like the number of states, is decidable by reading the code.`, tx`ライスの定理は振る舞いだけについての定理です。状態の数のようなコードの性質は、コードを読めば判定できます。`));
    },
  };

  /* ---------- 5. the diagonal lemma and incompleteness ---------- */
  D['lc-incompleteness'] = {
    render(ctx, v) {
      const k = Math.round(v.phi ?? 0), ph = PHIS[k], fp = fixedPoint(ph.phi), stage = Math.round(v.stage ?? 3);
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Substitution table: row \(\psi_i(x)\), column the code \(\ulcorner\psi_j\urcorner\), cell the sentence \(\psi_i(\ulcorner\psi_j\urcorner)\). The diagonal applies each formula to its own code.`, tx`代入の表：行は \(\psi_i(x)\)、列は番号 \(\ulcorner\psi_j\urcorner\)、マスは文 \(\psi_i(\ulcorner\psi_j\urcorner)\) です。対角線は各式をそれ自身の番号に適用します。`));
      const n = 5, f = L.fig(c1, { x: [-1.4, n + 0.1], y: [-n - 0.2, 1.3], equal: true, maxH: 400, axes: false });
      const rowName = (i) => (i === 3 ? tx`\(\psi\)` : tx`\(\psi_${i < 3 ? i : i - 1}\)`), psiRow = 3;
      for (let j = 0; j < n; j++) f.text(j + 0.5, 0.55, j === psiRow ? tx`\(\ulcorner\psi\urcorner\)` : tx`\(\ulcorner\psi_${j < 3 ? j : j - 1}\urcorner\)`, { small: true, c: j === psiRow ? 'hl' : 'muted', dy: 4, layer: 'main' });
      for (let i = 0; i < n; i++) {
        f.text(-0.7, -i - 0.5, rowName(i), { c: i === psiRow ? 'hl' : 'ink', dy: 5, layer: 'main' });
        for (let j = 0; j < n; j++) {
          const diag = i === j, key = i === psiRow && j === psiRow;
          f.rect(j + 0.06, -i - 0.94, 0.88, 0.88, { c: key ? 'hl' : diag ? 'c1' : 'muted', fo: key ? (stage >= 2 ? 0.55 : 0.25) : diag ? 0.28 : 0.07, w: key ? 2.6 : diag ? 1.6 : 0.6, rx: 4 });
        }
      }
      f.text(psiRow + 0.5, -psiRow - 0.5, tx`\(G\)`, { c: 'ink', dy: 5, layer: 'main' });
      if (stage >= 1) f.rect(-1.35, -psiRow - 0.98, n + 1.4, 0.96, { c: 'hl', fo: 0, w: 1.6, dash: '4 3', layer: 'over' });
      // the construction, step by step, with real strings
      L.h('p', 'lab-cap', c2, T('The construction with actual strings', '実際の文字列による構成'));
      const box = L.h('div', 'lab-steps', c2);
      box.style.cssText = 'font-size:.86rem;line-height:1.55;margin:0 4px 10px';
      const mono = (s) => `<code style="font-size:.84rem;word-break:break-all">${s.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</code>`;
      const steps = [
        [T(tx`Choose a property \(\varphi(x)\) of codes:`, tx`番号の性質 \(\varphi(x)\) を選びます：`), ph.phi],
        [T(tx`Define \(\psi(x)=\varphi(\mathrm{diag}(x))\), a row of the table:`, tx`\(\psi(x)=\varphi(\mathrm{diag}(x))\) と定義します。表の1行です：`), fp.psi.split('@').join('x')],
        [T(tx`Take its diagonal cell \(G=\psi(\ulcorner\psi\urcorner)\):`, tx`その対角線のマス \(G=\psi(\ulcorner\psi\urcorner)\) をとります：`), fp.G],
        [T(tx`Evaluate the term \(\mathrm{diag}(\ulcorner\psi\urcorner)\) inside \(G\): it is \(\ulcorner G\urcorner\), so \(G\leftrightarrow\varphi(\ulcorner G\urcorner)\).`, tx`\(G\) の中の項 \(\mathrm{diag}(\ulcorner\psi\urcorner)\) を計算すると \(\ulcorner G\urcorner\) になるので、\(G\leftrightarrow\varphi(\ulcorner G\urcorner)\) です。`), quote(fp.inner)],
      ];
      steps.forEach(([t, s], i) => { const p = L.h('p', '', box); p.style.cssText = `margin:0 0 8px;opacity:${i <= stage ? 1 : 0.3}`; L.setText(p, `${i + 1}. ${t}`); const c = L.h('div', '', box); c.innerHTML = mono(s); c.style.cssText = `margin:-4px 0 10px 16px;opacity:${i <= stage ? 1 : 0.3}`; });
      const CONS = [
        T(tx`\(G\) says “I am not provable.” If \(T\) is consistent, \(T\nvdash G\); if \(T\) is also \(\omega\)-consistent (Rosser: consistent suffices for a variant), \(T\nvdash\neg G\). And since \(T\vdash\mathrm{Con}(T)\to G\), \(T\nvdash\mathrm{Con}(T)\).`, tx`\(G\) は「私は証明できない」と述べます。\(T\) が無矛盾なら \(T\nvdash G\)、さらに \(\omega\) 無矛盾なら \(T\nvdash\neg G\) です（ロッサーの変形では無矛盾性だけで足ります）。そして \(T\vdash\mathrm{Con}(T)\to G\) なので \(T\nvdash\mathrm{Con}(T)\) です。`),
        T(tx`\(G\) says “I am provable,” Henkin's sentence. Löb's theorem shows \(T\vdash G\): this fixed point is harmless and true.`, tx`\(G\) は「私は証明できる」と述べるヘンキンの文です。レーブの定理により \(T\vdash G\) で、この不動点は無害で真です。`),
        T(tx`If truth were definable by a formula \(\mathrm{True}(x)\), \(G\) would say “I am not true”: \(G\leftrightarrow\neg G\), a contradiction. So truth is not definable in arithmetic (Tarski).`, tx`真理が式 \(\mathrm{True}(x)\) で定義できるなら、\(G\) は「私は真でない」と述べ、\(G\leftrightarrow\neg G\) という矛盾になります。したがって真理は算術の中で定義できません（タルスキ）。`),
        T(tx`The lemma works for any \(\varphi\): here \(G\) says “my code is even.” Whether it is true depends on the coding, but some such sentence always exists.`, tx`補題はどんな \(\varphi\) でも成り立ちます。ここでの \(G\) は「私の番号は偶数だ」と述べます。真偽は番号の付け方によりますが、そのような文は必ず存在します。`),
      ];
      const cons = L.h('p', 'lab-cap', c2, ''); L.setText(cons, CONS[k]); cons.style.color = 'var(--lab-ink)';
      L.legend(ctx.host, [{ kind: 'fill', c: 'c1', label: T('Diagonal: a formula applied to its own code', '対角線：自分自身の番号に適用した式') }, { kind: 'fill', c: 'hl', label: T(tx`The row \(\psi\) and its diagonal cell \(G\)`, tx`行 \(\psi\) とその対角線のマス \(G\)`) }]);
      ctx.readout([
        { k: tx`\(\varphi(x)\)`, v: ph.name[L.ja ? 1 : 0] },
        { k: T(tx`length of \(G\)`, tx`\(G\) の長さ`), v: T(`${[...fp.G].length} symbols`, `${[...fp.G].length} 記号`) },
        { k: tx`\(\mathrm{diag}(\ulcorner\psi\urcorner)=\ulcorner G\urcorner\)`, v: fp.ok ? T('checked', '確認済み') : '?', tone: fp.ok ? 'good' : 'warn' },
      ], T(tx`No sentence can contain its own quotation literally, since the quotation is longer than the sentence. \(G\) refers to itself through a term, \(\mathrm{diag}(\ulcorner\psi\urcorner)\), whose value is the code of \(G\).`, tx`文は自分自身の引用をそのまま含むことはできません。引用の方が文より長いからです。\(G\) は値が \(G\) の番号になる項 \(\mathrm{diag}(\ulcorner\psi\urcorner)\) を通して自分自身を指します。`));
    },
  };

  /* ---------- 6. Post correspondence problem ---------- */
  D['lc-pcp'] = {
    render(ctx, v) {
      const st = ctx.state, k = Math.round(v.inst ?? 0), inst = PCP[k];
      if (st.k !== k) { st.k = k; st.sol = pcpSolve(inst, 10); st.seq = st.sol.seq ? st.sol.seq.slice() : []; }
      const seq = st.seq, [top, bot] = spell(inst, seq), W = Math.max(top.length, bot.length, 8);
      L.h('p', 'lab-cap', ctx.host, T('Click a domino to append it, or use Undo and Clear. The page opens on the shortest match the search found.', 'ドミノをクリックすると後ろに加わります。取り消しや消去もできます。ページは探索で見つかった最短の一致を表示した状態で開きます。'));
      const nt = inst.tiles.length, tw = Math.max(...inst.tiles.map((t) => Math.max(t[0].length, t[1].length))) * 0.62 + 0.9;
      const pal = L.fig(ctx.host, { x: [0, nt * (tw + 0.4)], y: [0, 2.6], equal: true, maxH: 130, axes: false });
      inst.tiles.forEach((t, i) => {
        const x0 = i * (tw + 0.4) + 0.2, col = ['c1', 'c3', 'c4', 'c2'][i];
        const r = pal.rect(x0, 0.2, tw, 2.2, { c: col, fo: 0.16, w: 1.6, rx: 6 });
        pal.seg([x0 + 0.1, 1.3], [x0 + tw - 0.1, 1.3], { c: col, w: 1.2 });
        pal.text(x0 + tw / 2, 1.8, t[0], { dy: 5, layer: 'main' }); pal.text(x0 + tw / 2, 0.75, t[1], { dy: 5, layer: 'main' });
        pal.text(x0 + 0.25, 2.2, String(i + 1), { small: true, c: col, anchor: 'start', dy: 2, layer: 'main' });
        r.style.cursor = 'pointer'; r.setAttribute('tabindex', '0'); r.setAttribute('role', 'button'); r.setAttribute('aria-label', T(`Append domino ${i + 1}`, `ドミノ ${i + 1} を加える`));
        const add = () => { if (st.seq.length < 12) { st.seq.push(i); ctx.redraw(); } };
        r.addEventListener('click', add); r.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); add(); } });
        r.style.pointerEvents = 'all'; pal.layers.ui.appendChild(r);
      });
      const bar = L.h('div', 'lab-palette', ctx.host);
      const undo = L.h('button', 'lab-sym is-wide', bar, T('Undo', '取り消し')); undo.type = 'button'; undo.addEventListener('click', () => { st.seq.pop(); ctx.redraw(); });
      const clr = L.h('button', 'lab-sym is-wide', bar, T('Clear', '消去')); clr.type = 'button'; clr.addEventListener('click', () => { st.seq = []; ctx.redraw(); });
      if (st.sol.seq) { const sh = L.h('button', 'lab-sym is-wide', bar, T('Show a match', '一致を表示')); sh.type = 'button'; sh.addEventListener('click', () => { st.seq = st.sol.seq.slice(); ctx.redraw(); }); }
      L.h('p', 'lab-cap', ctx.host, T('Top and bottom strings, letter by letter; each domino keeps its color. Red outlines mark the first disagreement.', '上下の文字列を1文字ずつ並べます。各ドミノは自分の色を保ちます。赤い枠は最初の食い違いです。'));
      const g = L.fig(ctx.host, { x: [-0.1, W + 0.1], y: [-0.2, 2.4], equal: true, maxH: 150, axes: false });
      let mis = -1; for (let i = 0; i < Math.min(top.length, bot.length); i++) if (top[i] !== bot[i]) { mis = i; break; }
      const paint = (s, owner, y) => { for (let i = 0; i < s.length; i++) { const col = ['c1', 'c3', 'c4', 'c2'][owner[i]]; g.rect(i + 0.04, y, 0.92, 0.92, { c: col, fo: 0.22, w: i === mis ? 2.6 : 1, rx: 3 }); if (i === mis) g.rect(i + 0.04, y, 0.92, 0.92, { c: 'c2', fo: 0, w: 2.6, rx: 3, layer: 'over' }); g.text(i + 0.5, y + 0.46, s[i], { dy: 5, layer: 'main' }); } };
      const own = (which) => seq.flatMap((t) => [...inst.tiles[t][which]].map(() => t));
      paint(top, own(0), 1.3); paint(bot, own(1), 0.1);
      if (!seq.length) g.text(W / 2, 1.1, T('Click a domino above to start a sequence.', '上のドミノをクリックして列を始めてください。'), { c: 'muted', dy: 5, layer: 'main' });
      const match = isMatch(inst, seq), longer = inst.tiles.every((t) => t[0].length > t[1].length);
      ctx.readout([
        { k: T('sequence', '列'), v: seq.length ? seq.map((i) => i + 1).join(', ') : '∅' },
        { k: T('top, bottom lengths', '上下の長さ'), v: `${top.length}, ${bot.length}` },
        { k: T('match', '一致'), v: match ? T('yes', 'はい') : T('no', 'いいえ'), tone: match ? 'good' : mis >= 0 ? 'warn' : 'key' },
        { k: T('shortest match found', '見つかった最短の一致'), v: st.sol.seq ? st.sol.seq.map((i) => i + 1).join(', ') : st.sol.dead ? T('none exists', '存在しない') : T('none up to length 10', '長さ 10 までなし') },
      ], longer ? T('Every top is longer than its bottom, so the top string always runs ahead: no match can exist. Such a certificate is luck; in general none is available.', 'どのドミノも上が下より長いので、上の文字列は常に先行し、一致は存在し得ません。このような証拠が見つかるのは幸運で、一般にはありません。')
        : T(tx`A match is easy to check but may be very long. Post's problem is undecidable: a domino set can encode any Turing machine, with a match existing exactly when the machine halts.`, tx`一致の確認は簡単ですが、一致はとても長いことがあります。ポストの対応問題は決定不能です。ドミノの組で任意のチューリング機械を符号化でき、一致が存在するのはちょうど機械が停止するときです。`));
    },
  };
})();
