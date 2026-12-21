'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;

  // ---------- machines (the same tables as the experiment) ----------
  const MACHINES = [
    { blank: '_', start: 'R', rules: { 'R,0': ['0', 1, 'R'], 'R,1': ['1', 1, 'R'], 'R,_': ['_', -1, 'C'], 'C,1': ['0', -1, 'C'], 'C,0': ['1', -1, 'H'], 'C,_': ['1', -1, 'H'] }, states: ['R', 'C'], symbols: ['0', '1', '_'] },
    { blank: '0', start: 'A', rules: { 'A,0': ['1', 1, 'B'], 'A,1': ['1', -1, 'B'], 'B,0': ['1', -1, 'A'], 'B,1': ['1', 1, 'H'] }, states: ['A', 'B'], symbols: ['0', '1'] },
    { blank: '0', start: 'A', rules: { 'A,0': ['1', 1, 'B'], 'A,1': ['1', -1, 'B'], 'B,0': ['1', -1, 'A'], 'B,1': ['0', -1, 'C'], 'C,0': ['1', 1, 'H'], 'C,1': ['1', -1, 'D'], 'D,0': ['1', 1, 'D'], 'D,1': ['0', 1, 'A'] }, states: ['A', 'B', 'C', 'D'], symbols: ['0', '1'] },
    { blank: '_', start: 'P', rules: { 'P,1': ['1', 1, 'P'], 'P,_': ['1', 1, 'Q'], 'Q,1': ['1', 1, 'Q'], 'Q,_': ['_', -1, 'E'], 'E,1': ['_', -1, 'H'] }, states: ['P', 'Q', 'E'], symbols: ['1', '_'] },
  ];
  const NAME = [['the binary increment machine', '二進数に 1 を足す機械'], ['the two-state busy beaver', '2 状態のビジービーバー'], ['the four-state busy beaver', '4 状態のビジービーバー'], ['the unary adder', '一進数の足し算の機械']];
  function run(m, tape, max = 2000) {
    const T = new Map(); [...tape].forEach((c, i) => { if (c !== m.blank) T.set(i, c); });
    let head = 0, state = m.start; const hist = [{ T: new Map(T), head, state }];
    for (let s = 0; s < max && state !== 'H'; s++) {
      const r = m.rules[`${state},${T.get(head) ?? m.blank}`]; if (!r) break;
      if (r[0] === m.blank) T.delete(head); else T.set(head, r[0]);
      head += r[1]; state = r[2]; hist.push({ T: new Map(T), head, state });
    }
    return hist;
  }
  const ones = (T) => [...T.values()].filter((c) => c === '1').length;
  const tapeStr = (T, lo, hi, blank) => { let s = ''; for (let i = lo; i <= hi; i++) s += T.get(i) ?? blank; return s; };
  const mv = (d) => (d > 0 ? ['right', '右'] : ['left', '左']);
  const stName = (s) => (s === 'H' ? ['halt', '停止'] : [`state ${s}`, `状態 ${s}`]);
  const LAST = [run(MACHINES[0], '10111').length - 1, run(MACHINES[1], '').length - 1, run(MACHINES[2], '').length - 1, run(MACHINES[3], '111_11').length - 1];

  Q.turing = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const mi = r.pick([1, 2, 2]), m = MACHINES[mi], key = r.pick(Object.keys(m.rules)), [w, d, nx] = m.rules[key], [st, sym] = key.split(',');
        const others = m.states.concat(['H']).filter((s) => s !== nx);
        const say = (ww, dd, nn) => [`write ${ww}, move ${mv(dd)[0]}, then ${stName(nn)[0]}`, `${ww} を書き、${mv(dd)[1]}へ動き、${nn === 'H' ? '停止' : `状態 ${nn} へ`}`];
        const opts = [say(w, d, nx), say(w, -d, nx), say(w === '1' ? '0' : '1', d, nx), say(w, d, r.pick(others))];
        return {
          q: [`In ${NAME[mi][0]}, the head is in state ${st} and reads ${sym}. What does the machine do?`, `${NAME[mi][1]}で、ヘッドが状態 ${st} にあり ${sym} を読んでいます。機械は何をしますか。`],
          a: { type: 'choice', opts, v: 0 },
          hint: ['Find the row of the state and the column of the symbol in the transition table.', '遷移表で、状態の行と記号の列を探してください。'],
          sol: [[`The table entry for (${st}, ${sym}) is ${w} ${d > 0 ? 'R' : 'L'} ${nx === 'H' ? 'halt' : nx}.`, `(${st}, ${sym}) の欄は ${w} ${d > 0 ? 'R' : 'L'} ${nx === 'H' ? '停止' : nx} です。`], ['Every step is exactly this: one lookup, one write, one move, one change of state. Nothing else is remembered.', 'どのステップもこれだけです。表を一度引き、一度書き、一度動き、状態を一度変えます。それ以外は何も覚えていません。']],
          set: { machine: mi },
        };
      }
      if (form === 1) {
        let x; do { x = r.int(5, 62); } while (x === 23 && r.chance(0.5));
        const bin = x.toString(2), h = run(MACHINES[0], bin), last = h[h.length - 1];
        const lo = Math.min(...last.T.keys()), out = parseInt(tapeStr(last.T, lo, Math.max(...last.T.keys()), '_'), 2);
        return {
          q: [`The binary increment machine starts on the tape ${bin} with the head on the leftmost digit. When it halts, what number does the tape hold (in decimal)?`, `二進数に 1 を足す機械が、テープ ${bin} の左端の桁にヘッドを置いて始めます。停止したとき、テープはどの数を表していますか（10 進で）。`],
          a: { type: 'int', v: out },
          hint: ['Read the input in binary first.', 'まず入力を二進数として読んでください。'],
          sol: [[`$${bin}_2 = ${x}$.`, `$${bin}_2 = ${x}$ です。`], [`The machine runs to the right end, then turns trailing 1s into 0s and the first 0 into a 1: the tape becomes ${tapeStr(last.T, lo, Math.max(...last.T.keys()), '_')}, which is $${out}$.`, `機械は右端まで進み、末尾の 1 を 0 に変え、最初の 0 を 1 にします。テープは ${tapeStr(last.T, lo, Math.max(...last.T.keys()), '_')} となり、$${out}$ を表します。`]],
          set: x === 23 ? { machine: 0, step: LAST[0] } : { machine: 0 },
        };
      }
      const a = r.int(1, 6), b = r.int(1, 6), h = run(MACHINES[3], '1'.repeat(a) + '_' + '1'.repeat(b)), k = ones(h[h.length - 1].T);
      return {
        q: [`The unary adder starts on ${'1'.repeat(a)}␣${'1'.repeat(b)} (␣ is a blank). How many 1s are on the tape when it halts?`, `一進数の足し算の機械が ${'1'.repeat(a)}␣${'1'.repeat(b)}（␣ は空白）から始めます。停止したとき、テープには 1 がいくつありますか。`],
        a: { type: 'int', v: k },
        hint: ['In unary a number is written as that many 1s.', '一進法では、数はその個数の 1 で書かれます。'],
        sol: [[`The tape holds ${a} and ${b}. The machine fills the gap with a 1, giving ${a + b + 1} ones, then erases the last one.`, `テープには ${a} と ${b} があります。機械はすき間を 1 で埋めて ${a + b + 1} 個にし、最後の 1 を消します。`], [`So ${k} ones remain: the tape now spells $${a} + ${b} = ${k}$ in unary.`, `残る 1 は ${k} 個で、テープは一進法で $${a} + ${b} = ${k}$ を表します。`]],
        set: a === 3 && b === 2 ? { machine: 3, step: LAST[3] } : { machine: 3 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const mi = r.pick([1, 2, 2]), h = run(MACHINES[mi], ''), k = r.int(3, mi === 1 ? 6 : 24), c = h[k], what = r.int(0, 1);
        const lo = Math.min(0, ...[...c.T.keys()]), hi = Math.max(0, ...[...c.T.keys()]);
        return {
          q: what ? [`Run ${NAME[mi][0]} from a blank tape. After ${k} steps, where is the head, measured in cells from its starting cell (right positive)?`, `${NAME[mi][1]}を空白のテープから動かします。${k} ステップ後、ヘッドは出発したマスから何マスの位置にありますか（右を正とします）。`] : [`Run ${NAME[mi][0]} from a blank tape. How many 1s are on the tape after ${k} steps?`, `${NAME[mi][1]}を空白のテープから動かします。${k} ステップ後、テープ上に 1 はいくつありますか。`],
          a: { type: 'int', v: what ? c.head : ones(c.T) },
          hint: ['Step through the table by hand, keeping the tape, the head and the state.', 'テープ、ヘッド、状態を書き留めながら、表を手で一歩ずつたどってください。'],
          sol: [[`Following the table, after ${k} steps the machine is in ${stName(c.state)[0]} and the tape (from cell ${lo}) reads ${tapeStr(c.T, lo, hi, '0')}.`, `表に従うと、${k} ステップ後の機械は${c.state === 'H' ? '停止' : `状態 ${c.state}`}にあり、テープ（マス ${lo} から）は ${tapeStr(c.T, lo, hi, '0')} です。`], [what ? `The head is at cell ${c.head}.` : `That is ${ones(c.T)} ones; the space-time diagram shows the same column at step ${k}.`, what ? `ヘッドはマス ${c.head} にあります。` : `1 は ${ones(c.T)} 個で、時空図のステップ ${k} の列が同じものを示しています。`]],
          set: { machine: mi, step: k },
        };
      }
      if (form === 1) {
        const x = r.int(5, 120), bin = x.toString(2), steps = run(MACHINES[0], bin).length - 1;
        const t = bin.length - bin.replace(/1+$/, '').length;
        return {
          q: [`How many steps does the binary increment machine take on the input ${bin}, starting on the leftmost digit, until it halts?`, `二進数に 1 を足す機械は、左端の桁から入力 ${bin} を処理して停止するまでに何ステップかかりますか。`],
          a: { type: 'int', v: steps },
          hint: ['Count the three phases: running right, carrying left, writing the final 1.', '右へ進む、左へ繰り上げる、最後の 1 を書く、の三つの段階を数えてください。'],
          sol: [[`Running right over the ${bin.length} digits and stepping back from the blank takes ${bin.length} + 1 steps.`, `${bin.length} 桁の上を右へ進み、空白から一歩戻るのに ${bin.length} + 1 ステップかかります。`], [`There ${t === 1 ? 'is 1 trailing 1' : `are ${t} trailing 1s`} to turn into 0s, then one step writes the 1 and halts: ${bin.length} + 1 + ${t} + 1 = ${steps}.`, `末尾の 1 が ${t} 個あり、それを 0 に変えたあと、1 ステップで 1 を書いて停止します。${bin.length} + 1 + ${t} + 1 = ${steps} です。`], ['The time grows with the length of the input, not with the size of the number: adding 1 to a billion takes about 30 steps.', 'かかる時間は数の大きさではなく入力の長さとともに増えます。10 億に 1 を足しても 30 ステップほどです。']],
          set: x === 23 ? { machine: 0, step: steps } : { machine: 0 },
        };
      }
      const a = r.int(1, 7), b = r.int(1, 7), steps = run(MACHINES[3], '1'.repeat(a) + '_' + '1'.repeat(b)).length - 1;
      return {
        q: [`How many steps does the unary adder take on ${'1'.repeat(a)}␣${'1'.repeat(b)}, starting on the leftmost 1?`, `一進数の足し算の機械は、左端の 1 から ${'1'.repeat(a)}␣${'1'.repeat(b)} を処理するのに何ステップかかりますか。`],
        a: { type: 'int', v: steps },
        hint: ['The head walks right across everything once, then makes two more moves.', 'ヘッドは全体を一度右へ横切り、そのあと二回動きます。'],
        sol: [[`State P crosses the ${a} ones (${a} steps) and fills the gap (1 step); state Q crosses the ${b} ones (${b} steps) and steps back from the blank (1 step).`, `状態 P が ${a} 個の 1 を横切り（${a} ステップ）、すき間を埋めます（1 ステップ）。状態 Q が ${b} 個の 1 を横切り（${b} ステップ）、空白から一歩戻ります（1 ステップ）。`], [`State E erases the last 1 and halts (1 step): ${a} + 1 + ${b} + 1 + 1 = ${steps}.`, `状態 E が最後の 1 を消して停止します（1 ステップ）。${a} + 1 + ${b} + 1 + 1 = ${steps} です。`]],
        set: a === 3 && b === 2 ? { machine: 3, step: steps } : { machine: 3 },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const allOnes = r.chance(0.35);
        // verify the formula against the machine on a few inputs before asking
        const ok = [[5, 2], [4, 1], [6, 3]].every(([nn, t]) => run(MACHINES[0], '1'.repeat(nn - t - 1) + '0' + '1'.repeat(t)).length - 1 === nn + t + 2) && run(MACHINES[0], '1111').length - 1 === 10;
        if (!ok) throw new Error('binary increment model changed');
        return allOnes ? {
          q: ['The binary increment machine is given $n$ ones, $11\\cdots1$, with the head on the left. Write the number of steps until it halts as a function of $n$.', '二進数に 1 を足す機械に $n$ 個の 1、$11\\cdots1$ を与え、ヘッドを左端に置きます。停止するまでのステップ数を $n$ の式で表してください。'],
          a: { type: 'expr', v: '2n+2', vars: ['n'], dom: { n: [1, 9] }, lhs: ['$\\text{steps} =$', '$\\text{steps} =$'] },
          hint: ['Every digit is a trailing 1, and the final 1 is written on the blank to the left.', 'すべての桁が末尾の 1 で、最後の 1 は左側の空白に書かれます。'],
          sol: [['Running right and stepping back takes $n + 1$ steps.', '右へ進んで一歩戻るのに $n + 1$ ステップかかります。'], ['All $n$ ones become 0 (that is $n$ steps), then the blank on the left becomes 1 and the machine halts (1 step).', '$n$ 個の 1 がすべて 0 になり（$n$ ステップ）、左の空白が 1 になって停止します（1 ステップ）。'], ['Total $2n + 2$, the worst case for $n$ digits: $2^n - 1$ becomes $2^n$, and the number grows a digit.', '合計 $2n + 2$ で、$n$ 桁での最悪の場合です。$2^n - 1$ が $2^n$ になり、桁が一つ増えます。']],
          set: { machine: 0 },
        } : {
          q: ['The binary increment machine gets an $n$-digit input that ends in exactly $t$ ones (and has a 0 before them). Write the number of steps until it halts in terms of $n$ and $t$.', '二進数に 1 を足す機械に、ちょうど $t$ 個の 1 で終わる（その前に 0 がある）$n$ 桁の入力を与えます。停止するまでのステップ数を $n$ と $t$ の式で表してください。'],
          a: { type: 'expr', v: 'n+t+2', vars: ['n', 't'], dom: { n: [4, 9], t: [0, 3] }, lhs: ['$\\text{steps} =$', '$\\text{steps} =$'] },
          hint: ['Count the run to the right, the carries, and the final write separately.', '右への移動、繰り上げ、最後の書き込みを別々に数えてください。'],
          sol: [['Running right over $n$ digits and stepping back from the blank: $n + 1$ steps.', '$n$ 桁を右へ進み、空白から一歩戻るまでで $n + 1$ ステップです。'], ['Each of the $t$ trailing ones becomes 0: $t$ steps. The 0 before them becomes 1 and the machine halts: 1 step.', '末尾の $t$ 個の 1 がそれぞれ 0 になるのに $t$ ステップ、その前の 0 が 1 になって停止するのに 1 ステップです。'], ['So $n + t + 2$. Averaged over all inputs $t$ is about 1, so incrementing costs about $n + 3$ steps, almost all of it the walk to the end.', 'よって $n + t + 2$ です。入力全体で平均すると $t$ は約 1 なので、1 を足す手間はおよそ $n + 3$ ステップで、ほとんどが端まで歩く分です。']],
          set: { machine: 0 },
        };
      }
      if (form === 1) {
        const ok = run(MACHINES[3], '111_11').length - 1 === 8;
        if (!ok) throw new Error('unary model changed');
        return {
          q: ['Write the number of steps the unary adder takes on $m$ ones, a blank, then $k$ ones, as a function of $m$ and $k$.', '一進数の足し算の機械が、$m$ 個の 1、空白、$k$ 個の 1 を処理するステップ数を、$m$ と $k$ の式で表してください。'],
          a: { type: 'expr', v: 'm+k+3', vars: ['m', 'k'], dom: { m: [1, 8], k: [1, 8] }, lhs: ['$\\text{steps} =$', '$\\text{steps} =$'] },
          hint: ['Every cell of the input is crossed once, plus a fixed number of extra moves.', '入力のどのマスも一度ずつ横切り、それに決まった回数の動きが加わります。'],
          sol: [['P crosses $m$ ones and fills the gap: $m + 1$ steps. Q crosses $k$ ones and steps back: $k + 1$ steps.', 'P が $m$ 個の 1 を横切ってすき間を埋めるのに $m + 1$ ステップ、Q が $k$ 個の 1 を横切って一歩戻るのに $k + 1$ ステップです。'], ['E erases one 1 and halts: 1 step. Total $m + k + 3$.', 'E が 1 を一つ消して停止するのに 1 ステップ。合計 $m + k + 3$ です。'], ['Linear time: unary addition is cheap, but unary itself is exponentially longer than binary, so the input is the expensive part.', '線形時間です。一進法の足し算は安価ですが、一進法そのものが二進法より指数的に長いので、入力のほうが高くつきます。']],
          set: { machine: 3, step: 8 },
        };
      }
      if (form === 2) {
        const k = r.int(1, 3), count = (4 * (k + 1)) ** (2 * k);
        return {
          q: [`How many different transition tables are there for Turing machines with ${k} working state${k > 1 ? 's' : ''} (plus a halt state), two symbols, and moves L or R?`, `作業状態が ${k} 個（と停止状態）、記号が二つ、移動が L か R のチューリング機械の遷移表は何通りありますか。`],
          a: { type: 'int', v: count },
          hint: ['Count the table entries, then the choices for each entry.', '表の欄の数と、各欄の選び方の数を数えてください。'],
          sol: [[`There are ${k} × 2 = ${2 * k} entries (state, symbol read).`, `欄は (状態, 読んだ記号) の組で ${k} × 2 = ${2 * k} 個です。`], [`Each entry chooses a symbol to write (2), a move (2) and a next state (${k + 1}, counting halt): ${4 * (k + 1)} choices. So $${4 * (k + 1)}^{${2 * k}} = ${count.toLocaleString('en-US').replace(/,/g, '{,}')}$.`, `各欄は書く記号（2 通り）、移動（2 通り）、次の状態（停止を含め ${k + 1} 通り）を選ぶので ${4 * (k + 1)} 通りです。よって $${4 * (k + 1)}^{${2 * k}} = ${count.toLocaleString('en-US').replace(/,/g, '{,}')}$ です。`], ['Finitely many machines for each size, so the busy beaver maximum exists; it is finding which of them halt that is impossible in general.', '大きさごとに機械は有限個なので、ビジービーバーの最大値は存在します。一般に不可能なのは、そのうちどれが停止するかを見分けることです。']],
        };
      }
      return {
        q: ['Suppose a program could compute $S(n)$, the largest number of steps taken by any halting $n$-state machine started on a blank tape. How would that decide halting for $n$-state machines on a blank tape?', '空白のテープから始めて停止する $n$ 状態の機械がとる最大のステップ数 $S(n)$ を計算するプログラムがあったとします。それを使うと、空白のテープ上の $n$ 状態の機械の停止をどう判定できますか。'],
        a: { type: 'choice', opts: [['Run the machine for $S(n)$ steps: if it has not halted by then, it never will.', '機械を $S(n)$ ステップ動かす。それまでに停止しなければ、決して停止しない。'], ['Run it until it writes $\\Sigma(n)$ ones, the busy beaver score.', 'ビジービーバーの得点である $\\Sigma(n)$ 個の 1 を書くまで動かす。'], ['Run it until a configuration repeats; a halting machine never repeats one.', '構成が繰り返されるまで動かす。停止する機械は構成を繰り返さない。'], ['It would not help: $S(n)$ grows too fast to be useful.', '役に立たない。$S(n)$ は増え方が速すぎて使えない。']], v: 0 },
        hint: ['$S(n)$ is an upper bound on the running time of every halting machine of that size.', '$S(n)$ は、その大きさの停止するすべての機械の実行時間の上界です。'],
        sol: [['Any $n$-state machine that halts does so within $S(n)$ steps, by definition of the maximum. So running for $S(n)$ steps settles the question.', '最大値の定義により、停止する $n$ 状態の機械はすべて $S(n)$ ステップ以内に停止します。だから $S(n)$ ステップ動かせば決着がつきます。'], ['Counting ones does not bound time, a looping machine need not repeat a configuration on an infinite tape, and how fast $S$ grows is irrelevant to whether it can be computed.', '1 の個数は時間を抑えません。無限のテープでは、ループする機械が構成を繰り返すとは限りません。また $S$ がどれだけ速く増えるかは、計算できるかどうかとは関係ありません。'], ['Since this blank-tape halting problem is undecidable, $S$ cannot be computable: it eventually outgrows every computable function.', '空白テープの停止問題は決定不能なので、$S$ は計算可能ではありえません。$S$ はやがてどんな計算可能関数よりも大きくなります。']],
        set: { machine: 2, step: LAST[2] },
      };
    },
  ];

  // ---------- 2. the diagonal argument ----------
  function haltTable(nn, seed) { let a = seed * 9301 + 49297; const R = () => { a = (a * 9301 + 49297) % 233280; return a / 233280; }; return Array.from({ length: nn }, () => Array.from({ length: nn }, () => R() < 0.55)); }
  const sym = (h) => (h ? '\\checkmark' : '\\infty');
  const tabTeX = (tab) => `\\begin{array}{c|${'c'.repeat(tab.length)}} & ${tab.map((_, j) => j).join(' & ')} \\\\ \\hline ${tab.map((row, i) => `P_${i} & ${row.map(sym).join(' & ')}`).join(' \\\\ ')}\\end{array}`;
  const rowStr = (row) => row.map((h) => (h ? '✓' : '∞')).join(' ');
  Q.halting = [
    (r) => {
      const size = r.int(4, 6), seed = r.int(1, 40), tab = haltTable(size, seed), diag = tab.map((row, i) => row[i]);
      if (r.chance(0.5)) {
        const loops = diag.filter((h) => !h).length;
        return {
          q: [`The table below says which program halts (✓) or runs forever (∞) on which input. On how many of the inputs $0, \\dots, ${size - 1}$ does $D$ halt? $${tabTeX(tab)}$`, `下の表は、どのプログラムがどの入力で停止する（✓）か永遠に動く（∞）かを示しています。入力 $0, \\dots, ${size - 1}$ のうち、$D$ が停止するのはいくつですか。$${tabTeX(tab)}$`],
          a: { type: 'int', v: loops },
          hint: ['$D$ on input $j$ does the opposite of $P_j$ on input $j$: only the diagonal matters.', '入力 $j$ に対する $D$ は、入力 $j$ に対する $P_j$ の逆を行います。関係するのは対角線だけです。'],
          sol: [[`The diagonal reads ${rowStr(diag)}.`, `対角線は ${rowStr(diag)} です。`], [`$D$ halts exactly where the diagonal says ∞: ${loops} input${loops === 1 ? '' : 's'}.`, `$D$ が停止するのは対角線が ∞ の所だけで、${loops} 個です。`]],
          set: { size, seed },
        };
      }
      const j = r.int(0, size - 1);
      return {
        q: [`In the table below, ✓ means halts and ∞ means runs forever. What does $D$ do on input ${j}? $${tabTeX(tab)}$`, `下の表で ✓ は停止、∞ は永遠に動くことを表します。入力 ${j} に対して $D$ はどうしますか。$${tabTeX(tab)}$`],
        a: { type: 'choice', opts: [['It halts', '停止する'], ['It runs forever', '永遠に動く']], v: diag[j] ? 1 : 0, fixed: true },
        hint: [`Look only at the cell $(P_${j}, ${j})$.`, `マス $(P_${j}, ${j})$ だけを見てください。`],
        sol: [[`$P_${j}$ on input ${j}: ${diag[j] ? 'halts' : 'runs forever'}.`, `入力 ${j} に対する $P_${j}$ は${diag[j] ? '停止します' : '永遠に動きます'}。`], [`$D$ does the opposite, so it ${diag[j] ? 'runs forever' : 'halts'}. The rest of row ${j} plays no part.`, `$D$ はその逆なので${diag[j] ? '永遠に動きます' : '停止します'}。第 ${j} 行のほかの欄は関係しません。`]],
        set: { size, seed },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        let size, seed, tab, opts;
        for (let tries = 0; tries < 50; tries++) {
          size = r.int(4, 6); seed = r.int(1, 40); tab = haltTable(size, seed);
          const diag = tab.map((row, i) => row[i]), anti = tab.map((row, i) => row[size - 1 - i]);
          opts = [diag.map((h) => !h), diag, tab[0].map((h) => !h), anti.map((h) => !h)].map(rowStr);
          if (new Set(opts).size === 4) break;
        }
        return {
          q: [`For this table (✓ halts, ∞ runs forever), which row is $D$, the program that does the opposite of $P_j$ on input $j$? $${tabTeX(tab)}$`, `この表（✓ は停止、∞ は永遠に動く）で、入力 $j$ に対して $P_j$ の逆を行うプログラム $D$ の行はどれですか。$${tabTeX(tab)}$`],
          a: { type: 'choice', opts: opts.map((o) => [o, o]), v: 0 },
          hint: ['Read the diagonal from top left to bottom right, then flip every entry.', '左上から右下へ対角線を読み、すべての欄を反転してください。'],
          sol: [[`The diagonal is ${opts[1]}; flipped, it is ${opts[0]}.`, `対角線は ${opts[1]} で、反転すると ${opts[0]} です。`], ['The other options are the unflipped diagonal, the flipped first row and the flipped anti-diagonal. The flipped diagonal is the only row guaranteed to differ from every $P_i$, at column $i$.', 'ほかの選択肢は、反転しない対角線、第 0 行の反転、反対角線の反転です。どの $P_i$ とも列 $i$ で必ず異なるのは、反転した対角線だけです。']],
          set: { size, seed },
        };
      }
      const size = r.int(2, 7), count = 2 ** (size * size);
      return {
        q: [`With ${size} programs and ${size} inputs, how many different ✓/∞ tables are possible, and in how many of them does $D$ appear as one of the rows? Give the number of tables.`, `プログラムが ${size} 個、入力が ${size} 個のとき、✓/∞ の表は何通りありえますか。また、そのうち $D$ が行のどれかとして現れるのはいくつですか。表の数を答えてください。`],
        a: { type: 'int', v: count },
        hint: ['Each cell is independently ✓ or ∞.', '各マスは独立に ✓ か ∞ です。'],
        sol: [[`There are ${size}² = ${size * size} cells with 2 choices each: $2^{${size * size}} = ${count.toLocaleString('en-US').replace(/,/g, '{,}')}$ tables.`, `マスは ${size}² = ${size * size} 個で、それぞれ 2 通りなので $2^{${size * size}} = ${count.toLocaleString('en-US').replace(/,/g, '{,}')}$ 通りです。`], ['In none of them is $D$ a row: row $i$ and $D$ always disagree in column $i$. That is the whole argument, checked on every table at once.', 'どの表でも $D$ はどの行とも一致しません。第 $i$ 行と $D$ は必ず列 $i$ で食い違うからです。これが論証のすべてで、すべての表について一度に確かめられます。']],
        set: size >= 4 ? { size } : undefined,
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const dec = r.pick([
          ['Does a given program halt within 1000 steps on input 0?', '与えられたプログラムは入力 0 に対して 1000 ステップ以内に停止するか。', 'Simulate for 1000 steps and look: a bounded search always finishes.', '1000 ステップ模倣して見ればよい。有界な探索は必ず終わります。'],
          ['Does a given finite automaton accept at least one string?', '与えられた有限オートマトンは少なくとも一つの文字列を受理するか。', 'Search the finite state graph for a path from the start to an accepting state.', '有限の状態グラフで、開始状態から受理状態への道を探せばよい。'],
          ['Is a given number the Gödel number of a well-formed formula?', '与えられた数は整論理式のゲーデル数か。', 'Factorise, decode the symbols and check the grammar: every step is a finite computation.', '素因数分解して記号を復号し、文法を確かめればよい。どの段階も有限の計算です。'],
        ]);
        const und = r.sample([
          ['Does a given program ever print a 1 when started on a blank tape?', '与えられたプログラムは、空白のテープから始めていつか 1 を出力するか。'],
          ['Do two given programs compute the same function?', '与えられた二つのプログラムは同じ関数を計算するか。'],
          ['Does a given program halt on every input?', '与えられたプログラムはすべての入力で停止するか。'],
          ['Is the function computed by a given program constant?', '与えられたプログラムが計算する関数は定数か。'],
          ['Does a given program halt on input 0?', '与えられたプログラムは入力 0 で停止するか。'],
        ], 3);
        return {
          q: ['Which of these problems is decidable?', '次の問題のうち、決定可能なものはどれですか。'],
          a: { type: 'choice', opts: [[dec[0], dec[1]], ...und], v: 0 },
          hint: ['A problem is decidable when some program always halts with the right answer. Look for one where the search is bounded.', '問題が決定可能とは、必ず停止して正しく答えるプログラムがあることです。探索が有界なものを探してください。'],
          sol: [[dec[2], dec[3]], ['The other three ask about the unbounded behaviour of arbitrary programs. Each would let you decide halting, and by Rice\'s theorem no non-trivial property of the function a program computes is decidable.', 'ほかの三つは任意のプログラムの際限のない振る舞いを問うものです。どれも停止問題を判定することにつながり、ライスの定理によれば、プログラムが計算する関数の自明でない性質はどれも決定不能です。']],
        };
      }
      if (form === 1) return {
        q: ['You are given a decider $E$ for "does program $P$ halt on the empty input?". How do you use it to decide whether $P$ halts on input $x$?', '「プログラム $P$ は空の入力で停止するか」を判定する $E$ が与えられています。これを使って、$P$ が入力 $x$ で停止するかをどう判定しますか。'],
        a: { type: 'choice', opts: [['Build $P_x$, which ignores its input and runs $P$ on $x$; ask $E$ about $P_x$.', '入力を無視して $x$ 上で $P$ を動かすプログラム $P_x$ を作り、$P_x$ について $E$ に尋ねる。'], ['Ask $E$ about $P$; if $P$ halts on the empty input it halts on $x$ too.', '$P$ について $E$ に尋ねる。空の入力で停止するなら $x$ でも停止する。'], ['Run $P$ on $x$ and ask $E$ only if it has not halted after a while.', '$P$ を $x$ 上で動かし、しばらくして停止しなければ $E$ に尋ねる。'], ['It cannot be done: halting on one input says nothing about halting on others.', 'できない。一つの入力での停止は、ほかの入力での停止について何も語らない。']], v: 0 },
        hint: ['Turn the pair $(P, x)$ into a single program with no input.', '組 $(P, x)$ を、入力のない一つのプログラムに変えてください。'],
        sol: [['$P_x$ is easily built from $P$ and $x$: it writes $x$ on the tape and then behaves like $P$. It halts on the empty input exactly when $P$ halts on $x$.', '$P_x$ は $P$ と $x$ から簡単に作れます。テープに $x$ を書き、あとは $P$ のように振る舞います。$P_x$ が空の入力で停止するのは、$P$ が $x$ で停止するときに限ります。'], ['So $E$ would decide the general halting problem; since that is impossible, $E$ cannot exist either. This is a reduction: it moves undecidability from one problem to another.', 'よって $E$ があれば一般の停止問題が判定できてしまいます。それは不可能なので $E$ も存在しえません。これが帰着で、決定不能性をある問題から別の問題へ移します。']],
      };
      const s = r.pick([2, 3, 4, 10]), k = r.int(3, s === 10 ? 4 : 6), count = (s ** (k + 1) - 1) / (s - 1);
      return {
        q: [`Programs are written as strings over an alphabet of ${s} symbols. How many strings have length at most ${k} (including the empty string)?`, `プログラムは ${s} 文字のアルファベットの文字列として書かれます。長さ ${k} 以下の文字列（空文字列を含む）はいくつありますか。`],
        a: { type: 'int', v: count },
        hint: ['Add up the strings of each length $0, 1, \\dots, k$.', '長さ $0, 1, \\dots, k$ ごとの文字列の数を足してください。'],
        sol: [[`There are $${s}^{\\ell}$ strings of length $\\ell$, so the total is $\\sum_{\\ell=0}^{${k}} ${s}^{\\ell} = \\dfrac{${s}^{${k + 1}} - 1}{${s - 1}} = ${count}$.`, `長さ $\\ell$ の文字列は $${s}^{\\ell}$ 個なので、合計は $\\sum_{\\ell=0}^{${k}} ${s}^{\\ell} = \\dfrac{${s}^{${k + 1}} - 1}{${s - 1}} = ${count}$ です。`], ['Listing programs by length, then alphabetically, numbers them $P_0, P_1, P_2, \\dots$: there are countably many. The diagonal argument shows the functions from inputs to {halt, loop} cannot be listed, so most of them are computed by no program at all.', 'プログラムを長さ順、次に辞書順に並べると $P_0, P_1, P_2, \\dots$ と番号が付くので、可算個です。対角線論法は入力から {停止, ループ} への関数の全体が並べられないことを示すので、そのほとんどはどのプログラムにも計算されません。']],
      };
    },
  ];

  // ---------- 3. Gödel numbering ----------
  const CODES = { '¬': 1, '∨': 2, '→': 3, '∀': 4, '=': 5, '0': 6, 'S': 7, '(': 8, ')': 9, ',': 10, '+': 11, '×': 12, 'x': 13, 'y': 17 };
  const TEXSYM = { '¬': '\\neg', '∨': '\\lor', '→': '\\to', '∀': '\\forall', '×': '\\times', '(': '(', ')': ')', ',': ',', '+': '+', '=': '=', '0': '0', 'S': 'S', 'x': 'x', 'y': 'y' };
  const PR = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71];
  const PRESETS = [['0', '=', '0'], ['S', '0', '+', 'S', '0', '=', 'S', 'S', '0'], ['¬', '(', '0', '=', 'S', '0', ')'], ['∀', 'x', '(', 'x', '=', 'x', ')']];
  const FORMULAS = [['0', '=', '0'], ['S', '0'], ['x', '=', 'y'], ['¬', '0'], ['0', '+', '0'], ['S', 'x'], ['x', '=', '0'], ['0', '=', 'S'], ['S', '=', '0'], ['¬', 'x'], ['0', '×', '0'], ['(', '0', ')'], ['y', '=', 'x'], ['x', '+', 'S']];
  const god = (seq) => seq.reduce((g, s, i) => g * BigInt(PR[i]) ** BigInt(CODES[s]), 1n);
  const fTeX = (seq) => seq.map((s) => TEXSYM[s]).join('\\,');
  const fTxt = (seq) => seq.join(' ');
  const factTeX = (seq) => seq.map((s, i) => `${PR[i]}^{${CODES[s]}}`).join('\\cdot ');
  const big = (g) => g.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '{,}');
  const SAFE = BigInt(Number.MAX_SAFE_INTEGER);
  const presetIndex = (seq) => PRESETS.findIndex((p) => p.join('') === seq.join(''));
  Q.godel = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        let seq; do { seq = r.pick(FORMULAS); } while (god(seq) > SAFE);
        const g = god(seq), pi = presetIndex(seq);
        return {
          q: [`With the codes $c(${TEXSYM[seq[0]]}) = ${CODES[seq[0]]}$${[...new Set(seq.slice(1))].filter((s) => s !== seq[0]).map((s) => `, $c(${TEXSYM[s]}) = ${CODES[s]}$`).join('')}, what is the Gödel number of the string $${fTeX(seq)}$?`, `記号の番号を $c(${TEXSYM[seq[0]]}) = ${CODES[seq[0]]}$${[...new Set(seq.slice(1))].filter((s) => s !== seq[0]).map((s) => `、$c(${TEXSYM[s]}) = ${CODES[s]}$`).join('')} とします。文字列 $${fTeX(seq)}$ のゲーデル数を求めてください。`],
          a: { type: 'int', v: Number(g) },
          hint: ['The $k$-th symbol contributes the $k$-th prime raised to its code.', '$k$ 番目の記号は、$k$ 番目の素数のその番号乗を寄与します。'],
          sol: [[`$\\ulcorner ${fTeX(seq)} \\urcorner = ${factTeX(seq)}$.`, `$\\ulcorner ${fTeX(seq)} \\urcorner = ${factTeX(seq)}$ です。`], [`$= ${big(g)}$. Factorising gives back the exponents in order, and so the string.`, `$= ${big(g)}$ です。素因数分解すると指数が順に戻り、文字列が復元されます。`]],
          set: pi >= 0 ? { formula: pi } : undefined,
        };
      }
      if (form === 1) {
        const pi = r.int(0, 3), seq = PRESETS[pi], k = r.int(1, seq.length);
        return {
          q: [`In the Gödel number of $${fTeX(seq)}$, what is the exponent of the prime $${PR[k - 1]}$?`, `$${fTeX(seq)}$ のゲーデル数で、素数 $${PR[k - 1]}$ の指数はいくつですか。`],
          a: { type: 'int', v: CODES[seq[k - 1]] },
          hint: [`$${PR[k - 1]}$ is prime number ${k}, so it carries symbol ${k}.`, `$${PR[k - 1]}$ は ${k} 番目の素数なので、${k} 番目の記号を担います。`],
          sol: [[`Symbol ${k} of the string is $${TEXSYM[seq[k - 1]]}$.`, `文字列の ${k} 番目の記号は $${TEXSYM[seq[k - 1]]}$ です。`], [`Its code is ${CODES[seq[k - 1]]}, so $${PR[k - 1]}^{${CODES[seq[k - 1]]}}$ divides the number exactly.`, `その番号は ${CODES[seq[k - 1]]} なので、$${PR[k - 1]}^{${CODES[seq[k - 1]]}}$ がちょうど数を割り切ります。`]],
          set: { formula: pi },
        };
      }
      let seq; do { seq = r.pick(FORMULAS); } while (seq.length < 2 || new Set(seq).size < 2);
      const rev = seq.slice().reverse(), alt = seq.map((s) => (s === '0' ? 'S' : s === 'S' ? '0' : s === 'x' ? 'y' : s === 'y' ? 'x' : s === '=' ? '+' : s === '+' ? '=' : s));
      const swap = seq.length > 2 ? [seq[1], seq[0], ...seq.slice(2)] : [seq[0], seq[0]];
      const cands = [seq, rev, alt, swap].map(fTxt), uniq = [...new Set(cands)];
      const opts = uniq.map((s) => [`$${fTeX(s.split(' '))}$`, `$${fTeX(s.split(' '))}$`]);
      if (opts.length < 2) opts.push([`$${fTeX(['¬', ...seq])}$`, `$${fTeX(['¬', ...seq])}$`]);
      return {
        q: [`A Gödel number factorises as $${factTeX(seq)}$. Which string does it encode? (Codes: $\\neg 1$, $= 5$, $0\\ 6$, $S\\ 7$, $+\\ 11$, $\\times\\ 12$, $x\\ 13$, $y\\ 17$, $(\\ 8$, $)\\ 9$.)`, `あるゲーデル数は $${factTeX(seq)}$ と素因数分解されます。どの文字列を表していますか（番号：$\\neg 1$、$= 5$、$0\\ 6$、$S\\ 7$、$+\\ 11$、$\\times\\ 12$、$x\\ 13$、$y\\ 17$、$(\\ 8$、$)\\ 9$）。`],
        a: { type: 'choice', opts, v: 0 },
        hint: ['Read the exponents in the order of the primes $2, 3, 5, \\dots$', '素数 $2, 3, 5, \\dots$ の順に指数を読んでください。'],
        sol: [[`The exponents in prime order are ${seq.map((s) => CODES[s]).join(', ')}.`, `素数の順に並べた指数は ${seq.map((s) => CODES[s]).join(', ')} です。`], [`Decoding each gives $${fTeX(seq)}$. The order lives in which prime carries which exponent, so reading it backwards is a different string.`, `それぞれを復号すると $${fTeX(seq)}$ です。順序はどの素数がどの指数を担うかに表れているので、逆から読むと別の文字列になります。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const usePreset = r.chance(0.6);
        let seq, pi = -1;
        if (usePreset) { pi = r.int(0, 3); seq = PRESETS[pi]; } else { const pool = Object.keys(CODES); seq = Array.from({ length: r.int(4, 7) }, () => r.pick(pool)); }
        const g = god(seq), digits = g.toString().length, lg = seq.reduce((s, c, i) => s + CODES[c] * Math.log10(PR[i]), 0);
        return {
          q: [`How many decimal digits does the Gödel number of the string $${fTeX(seq)}$ have? It is $${factTeX(seq)}$.`, `文字列 $${fTeX(seq)}$ のゲーデル数は 10 進で何桁ですか。ゲーデル数は $${factTeX(seq)}$ です。`],
          a: { type: 'int', v: digits },
          hint: ['A positive number $N$ has $\\lfloor \\log_{10} N \\rfloor + 1$ digits, and logarithms turn the product into a sum.', '正の数 $N$ の桁数は $\\lfloor \\log_{10} N \\rfloor + 1$ で、対数をとると積は和になります。'],
          sol: [[`$\\log_{10} N = \\sum c_k\\log_{10} p_k = ${n(lg, 4)}$.`, `$\\log_{10} N = \\sum c_k\\log_{10} p_k = ${n(lg, 4)}$ です。`], [`So $N$ has $\\lfloor ${n(lg, 4)} \\rfloor + 1 = ${digits}$ digits.`, `よって $N$ は $\\lfloor ${n(lg, 4)} \\rfloor + 1 = ${digits}$ 桁です。`], ['Gödel numbers are huge but entirely ordinary numbers: their size is no obstacle to arithmetic talking about them.', 'ゲーデル数は巨大ですが、まったく普通の数です。大きさは、算術がそれについて語る妨げにはなりません。']],
          set: pi >= 0 ? { formula: pi } : undefined,
        };
      }
      if (form === 1) {
        let seq; do { seq = r.pick(FORMULAS); } while (god(seq) > SAFE || seq.length < 2);
        const g = god(seq), rev = seq.slice().reverse();
        const opts = [[`$${fTeX(seq)}$`, `$${fTeX(seq)}$`]];
        if (fTxt(rev) !== fTxt(seq)) opts.push([`$${fTeX(rev)}$`, `$${fTeX(rev)}$`]);
        const near = seq.map((s, i) => (i === 0 ? (s === 'S' ? '0' : 'S') : s)); opts.push([`$${fTeX(near)}$`, `$${fTeX(near)}$`]);
        const longer = [...seq, '0']; opts.push([`$${fTeX(longer)}$`, `$${fTeX(longer)}$`]);
        return {
          q: [`Decode the Gödel number $${big(g)}$. (Codes: $\\neg 1$, $= 5$, $0\\ 6$, $S\\ 7$, $+\\ 11$, $\\times\\ 12$, $x\\ 13$, $y\\ 17$, $(\\ 8$, $)\\ 9$.)`, `ゲーデル数 $${big(g)}$ を復号してください（番号：$\\neg 1$、$= 5$、$0\\ 6$、$S\\ 7$、$+\\ 11$、$\\times\\ 12$、$x\\ 13$、$y\\ 17$、$(\\ 8$、$)\\ 9$）。`],
          a: { type: 'choice', opts, v: 0 },
          hint: ['Divide by 2 as often as you can, then by 3, then by 5, counting each time.', '2 で割れるだけ割り、次に 3、次に 5 で割って、それぞれの回数を数えてください。'],
          sol: [[`$${big(g)} = ${factTeX(seq)}$.`, `$${big(g)} = ${factTeX(seq)}$ です。`], [`The exponents ${seq.map((s) => CODES[s]).join(', ')} decode to $${fTeX(seq)}$. Unique factorisation means no other string has this number.`, `指数 ${seq.map((s) => CODES[s]).join(', ')} を復号すると $${fTeX(seq)}$ です。素因数分解の一意性により、ほかの文字列がこの数をもつことはありません。`]],
        };
      }
      const pi = r.int(0, 3), seq = PRESETS[pi], k = seq.length;
      return {
        q: [`The Gödel number of a formula is divisible by $${PR[k - 1]}$ but not by $${PR[k]}$. How many symbols does the formula have?`, `ある式のゲーデル数は $${PR[k - 1]}$ で割り切れますが、$${PR[k]}$ では割り切れません。式の記号はいくつですか。`],
        a: { type: 'int', v: k },
        hint: ['Every code is at least 1, so every prime up to the last symbol\'s appears.', '番号はどれも 1 以上なので、最後の記号までのすべての素数が現れます。'],
        sol: [[`$${PR[k - 1]}$ is prime number ${k} and $${PR[k]}$ is prime number ${k + 1}.`, `$${PR[k - 1]}$ は ${k} 番目の素数、$${PR[k]}$ は ${k + 1} 番目の素数です。`], [`Since no code is 0, there are no gaps: the string has exactly ${k} symbols, for instance $${fTeX(seq)}$.`, `番号に 0 はないので抜けがなく、文字列はちょうど ${k} 個の記号からなります。たとえば $${fTeX(seq)}$ です。`]],
        set: { formula: pi },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const pi = r.int(0, 3), seq = PRESETS[pi], k = seq.length, s = r.pick(['0', 'S', '=', ')', 'x']), ratio = PR[k] ** CODES[s];
        return {
          q: [`$\\ulcorner\\varphi\\urcorner$ is the Gödel number of $\\varphi = ${fTeX(seq)}$. By what factor does it grow when the symbol $${TEXSYM[s]}$ (code ${CODES[s]}) is appended at the end?`, `$\\ulcorner\\varphi\\urcorner$ は $\\varphi = ${fTeX(seq)}$ のゲーデル数です。末尾に記号 $${TEXSYM[s]}$（番号 ${CODES[s]}）を付け加えると、何倍になりますか。`],
          a: { type: 'int', v: ratio },
          hint: [`The new symbol is symbol number ${k + 1}.`, `新しい記号は ${k + 1} 番目の記号です。`],
          sol: [[`$\\varphi$ has ${k} symbols, so the new one is carried by prime number ${k + 1}, which is $${PR[k]}$.`, `$\\varphi$ は ${k} 個の記号からなるので、新しい記号は ${k + 1} 番目の素数 $${PR[k]}$ が担います。`], [`The factor is $${PR[k]}^{${CODES[s]}} = ${big(BigInt(ratio))}$.`, `倍率は $${PR[k]}^{${CODES[s]}} = ${big(BigInt(ratio))}$ です。`], ['Concatenation is a simple arithmetic operation on Gödel numbers. That is what lets formulas about numbers express "this string is that string followed by a symbol", and in the end "this is a proof".', '連結はゲーデル数の上の簡単な算術演算です。だからこそ、数についての式が「この文字列はあの文字列に記号を付けたもの」を、ひいては「これは証明である」を表せます。']],
          set: { formula: pi },
        };
      }
      if (form === 1) {
        const bad = r.int(0, 1), seq = r.pick(FORMULAS.filter((f) => f.length === 3)), e = seq.map((s) => CODES[s]);
        const valid = [r.pick(FORMULAS.filter((f) => f.length === 2)), r.pick(FORMULAS.filter((f) => f.length === 3 && f.join('') !== seq.join(''))), seq].map((f) => `2^{${CODES[f[0]]}}\\cdot 3^{${CODES[f[1]]}}${f[2] ? `\\cdot 5^{${CODES[f[2]]}}` : ''}`);
        const badTeX = bad === 0 ? `2^{${e[0]}}\\cdot 5^{${e[2]}}` : `2^{${e[0]}}\\cdot 3^{${r.pick([14, 15, 16])}}`;
        const uniqValid = [...new Set(valid)].slice(0, 3);
        return {
          q: ['Which of these numbers is not the Gödel number of any string of symbols? (Codes used: 1 to 13 and 17.)', '次の数のうち、どの記号列のゲーデル数でもないものはどれですか（使う番号は 1 から 13 と 17）。'],
          a: { type: 'choice', opts: [[`$${badTeX}$`, `$${badTeX}$`], ...uniqValid.map((t) => [`$${t}$`, `$${t}$`])], v: 0 },
          hint: ['A Gödel number uses the first $k$ primes with no gaps, and every exponent must be a code.', 'ゲーデル数は最初の $k$ 個の素数を抜けなく使い、指数はどれも記号の番号でなければなりません。'],
          sol: [[bad === 0 ? `$${badTeX}$ skips the prime 3: symbol 2 would have code 0, which no symbol has.` : `$${badTeX}$ has exponent ${badTeX.match(/3\^\{(\d+)\}/)[1]} on the prime 3, and no symbol has that code.`, bad === 0 ? `$${badTeX}$ は素数 3 を飛ばしています。2 番目の記号の番号が 0 になりますが、番号 0 の記号はありません。` : `$${badTeX}$ では素数 3 の指数が ${badTeX.match(/3\^\{(\d+)\}/)[1]} ですが、その番号の記号はありません。`], ['The others decode symbol by symbol. So the set of Gödel numbers is itself decidable: factorise and check, which is the first step in making syntax arithmetical.', 'ほかの数は記号ごとに復号できます。したがってゲーデル数の集合そのものは決定可能で、素因数分解して確かめればよいのです。これが構文を算術化する第一歩です。']],
        };
      }
      const pi = r.int(0, 3), seq = PRESETS[pi], k = seq.length, g = god(seq), d = g.toString().length, t = r.pick([2, 3]);
      const dd = (BigInt(g) ** BigInt(t)).toString().length;
      return {
        q: [`$\\ulcorner\\varphi\\urcorner$ for $\\varphi = ${fTeX(seq)}$ has ${d} digits. Repeating $\\varphi$ ${t} times in a row gives a string with ${t * k} symbols. Is its Gödel number $\\ulcorner\\varphi\\urcorner^{${t}}$?`, `$\\varphi = ${fTeX(seq)}$ の $\\ulcorner\\varphi\\urcorner$ は ${d} 桁です。$\\varphi$ を ${t} 回続けて並べると記号 ${t * k} 個の文字列になります。そのゲーデル数は $\\ulcorner\\varphi\\urcorner^{${t}}$ ですか。`],
        a: { type: 'choice', opts: [['No: the copies use new primes, so the number is far larger', 'いいえ。写しは新しい素数を使うので、数はずっと大きくなる'], ['Yes: concatenation multiplies the numbers', 'はい。連結すると数は掛け算される'], ['Yes, up to reordering of the primes', 'はい。素数の並べ替えを除けば同じ'], ['No: it is $t\\,\\ulcorner\\varphi\\urcorner$', 'いいえ。$t\\,\\ulcorner\\varphi\\urcorner$ になる']], v: 0, fixed: true },
        hint: ['Which primes carry symbols ' + (k + 1) + ' to ' + (t * k) + '?', `${k + 1} 番目から ${t * k} 番目の記号を担うのはどの素数ですか。`],
        sol: [[`$\\ulcorner\\varphi\\urcorner^{${t}}$ (${dd} digits) only raises the exponents of the first ${k} primes: it encodes a ${k}-symbol string with codes multiplied by ${t}.`, `$\\ulcorner\\varphi\\urcorner^{${t}}$（${dd} 桁）は最初の ${k} 個の素数の指数を大きくするだけで、番号を ${t} 倍した ${k} 記号の文字列を表します。`], [`The repeated string puts the second copy on the primes $${PR[k]}, \\dots, ${PR[2 * k - 1]}$, so its number is much larger. The order of the symbols is carried by which prime holds which exponent; multiplying numbers loses it.`, `繰り返した文字列では、二つ目の写しが素数 $${PR[k]}, \\dots, ${PR[2 * k - 1]}$ に載るので、数はずっと大きくなります。記号の順序はどの素数がどの指数を担うかに表れていて、数を掛け合わせるとそれが失われます。`]],
        set: { formula: pi },
      };
    },
  ];
  /* ---------- 4. Rice's theorem and many-one reductions ---------- */
  const YN = [['Yes', 'はい'], ['No', 'いいえ']];
  const RPROPS = [
    { en: 'M halts on every input', ja: 'M はすべての入力で停止する', rice: true, why: ['It depends only on the function $M$ computes, and some programs have it while others do not.', '$M$ が計算する関数だけで決まり、それをもつプログラムももたないプログラムもあります。'] },
    { en: 'M accepts the empty string', ja: 'M は空文字列を受理する', rice: true, why: ['Whether $M$ accepts the empty string depends only on its behavior, and the property is nontrivial.', '空文字列を受理するかは振る舞いだけで決まり、性質は自明ではありません。'] },
    { en: 'M computes the identity function', ja: 'M は恒等関数を計算する', rice: true, why: ['It is a nontrivial property of the computed function.', '計算される関数についての自明でない性質です。'] },
    { en: 'M has fewer than 10 states', ja: 'M の状態は10個未満', rice: false, why: ['It is a property of the code, read off the table; it is decidable.', 'これは表から読み取れるコードの性質で、判定可能です。'] },
    { en: 'M runs at least 100 steps on input 0', ja: 'M は入力 0 で少なくとも100ステップ動く', rice: false, why: ['Simulate 100 steps and look: it concerns running time, not the computed function, and it is decidable.', '100ステップ模倣すれば分かります。計算される関数ではなく実行時間についての性質で、判定可能です。'] },
    { en: 'M is a Turing machine', ja: 'M はチューリング機械である', rice: false, why: ['Every program has it: the property is trivial, so the decider that always says yes works.', 'すべてのプログラムがもつ自明な性質なので、常に「はい」と答える判定器で足ります。'] },
  ];
  const HALTS = [true, true, true, true, false, false];
  const INAMES = [['BB-2 on a blank tape', '空白のテープ上の BB-2'], ['BB-4 on a blank tape', '空白のテープ上の BB-4'], ['increment on 10111', '10111 上の 1 を足す機械'], ['unary addition on 111_11', '111_11 上の一進数の足し算'], ['run-right on a blank tape', '空白のテープ上の右へ進む機械'], ['ping-pong on a blank tape', '空白のテープ上の往復する機械']];
  Q['lc-rice'] = [
    (r) => {
      if (r.int(0, 1) === 0) {
        const P = r.pick(RPROPS);
        return {
          q: [`Does Rice's theorem show that the property “${P.en}” is undecidable?`, `ライスの定理によって、性質「${P.ja}」が決定不能だと分かりますか。`],
          a: { type: 'choice', fixed: true, opts: YN, v: P.rice ? 0 : 1 },
          hint: ['Rice covers exactly the nontrivial properties of the function a program computes.', 'ライスの定理が扱うのは、プログラムが計算する関数についての自明でない性質だけです。'],
          sol: [P.why, [P.rice ? 'So Rice\'s theorem applies and the property is undecidable.' : 'So Rice\'s theorem does not apply.', P.rice ? 'したがってライスの定理が当てはまり、この性質は決定不能です。' : 'したがってライスの定理は当てはまりません。']],
        };
      }
      const dec = r.chance(0.5);
      return {
        q: [`Suppose $A \\le_m B$ and $B$ is ${dec ? 'decidable' : 'undecidable'}. What follows about $A$?`, `$A \\le_m B$ で、$B$ が${dec ? '判定可能' : '決定不能'}だとします。$A$ について何が言えますか。`],
        a: { type: 'choice', fixed: true, opts: [['$A$ is decidable', '$A$ は判定可能'], ['$A$ is undecidable', '$A$ は決定不能'], ['Nothing in general', '一般には何も言えない']], v: dec ? 0 : 2 },
        hint: ['A reduction carries deciders from $B$ back to $A$, not the other way.', '帰着は $B$ の判定器を $A$ へ運びます。逆向きではありません。'],
        sol: dec ? [['Decide $a \\in A$ by computing $f(a)$ and asking $B$\'s decider.', '$f(a)$ を計算して $B$ の判定器に尋ねれば、$a \\in A$ を判定できます。'], ['So $A$ is decidable.', 'よって $A$ は判定可能です。']]
          : [['A hard $B$ says nothing about $A$: every decidable set reduces to an undecidable one too.', '$B$ が難しくても $A$ については何も分かりません。判定可能な集合も決定不能な集合に帰着します。'], ['Undecidability travels the other way: if $A$ is undecidable, so is $B$.', '決定不能性は逆向きに伝わります。$A$ が決定不能なら $B$ も決定不能です。']],
      };
    },
    (r) => {
      if (r.int(0, 1) === 0) {
        const inst = r.int(0, 5), prop = r.pick([0, 1, 3]), halts = HALTS[inst], inP = prop === 3 ? !halts : halts;
        const pn = [['halts on input 0', '入力 0 で停止する'], ['halts on every input', 'すべての入力で停止する'], null, ['never halts on input 0', '入力 0 で決して停止しない']][prop];
        return {
          q: [`The reduction builds $M'(y)$: run $M$ on $x$, then run a machine $K$ that halts at once. For the instance ${INAMES[inst][0]}, is $M'$ in $P = $ “${pn[0]}”?`, `帰着は $M'(y)$ を作ります。$M$ を $x$ で動かし、次にすぐ停止する機械 $K$ を動かすのです。例「${INAMES[inst][1]}」について、$M'$ は $P = $「${pn[1]}」に属しますか。`],
          a: { type: 'choice', fixed: true, opts: YN, v: inP ? 0 : 1 },
          hint: ['First decide whether $M$ halts on $x$; then $M\'$ behaves like $K$ or never halts.', 'まず $M$ が $x$ で停止するかを決めます。すると $M\'$ は $K$ のように振る舞うか、決して停止しないかです。'],
          sol: [[halts ? 'This machine halts on its input, so $M\'$ behaves exactly like $K$: it halts on every input.' : 'This machine never halts, so $M\'$ never gets to $K$: it halts on no input.', halts ? 'この機械は入力で停止するので、$M\'$ は $K$ とまったく同じに振る舞い、すべての入力で停止します。' : 'この機械は停止しないので、$M\'$ は $K$ に到達せず、どの入力でも停止しません。'], [`Hence $M' ${inP ? '\\in' : '\\notin'} P$.${prop === 3 ? ' Here halting maps to the complement of $P$.' : ''}`, `よって $M' ${inP ? '\\in' : '\\notin'} P$ です。${prop === 3 ? 'ここでは停止は $P$ の補集合に移ります。' : ''}`]],
          set: { prop, inst },
        };
      }
      const q = r.int(2, 6), len = r.int(0, 6), size = len + q + 1;
      return {
        q: [`$M'$ writes the input $x$ (one state per symbol, $|x| = ${len}$), then runs a ${q}-state machine $M$, then a one-state machine $K$. How many states does $M'$ have?`, `$M'$ は入力 $x$ を書き（1記号に1状態、$|x| = ${len}$）、次に ${q} 状態の機械 $M$ を、最後に1状態の機械 $K$ を動かします。$M'$ の状態はいくつですか。`],
        a: { type: 'int', v: size },
        hint: ['Add the three parts.', '3つの部分を足します。'],
        sol: [[`$${len} + ${q} + 1 = ${size}$.`, `$${len} + ${q} + 1 = ${size}$ です。`], [`The count depends on the code of $M$, not on whether $M$ halts, which is why "at most 5 states" ${size <= 5 ? 'holds here' : 'fails here'} regardless of behavior and is decidable.`, `この数は $M$ が停止するかではなく $M$ のコードで決まります。そのため「状態5個以下」は振る舞いと無関係に${size <= 5 ? '成り立ち' : '成り立たず'}、判定可能です。`]],
        set: { prop: 4 },
      };
    },
    (r) => {
      if (r.int(0, 1) === 0) {
        return {
          q: ['Let $P$ = "never halts on input 0", a property the program that never halts does have. Where does the map $\\langle M, x\\rangle \\mapsto M\'$ send the halting instances?', '$P$ =「入力 0 で決して停止しない」とします。決して停止しないプログラムはこの性質をもちます。写像 $\\langle M, x\\rangle \\mapsto M\'$ は停止する例をどこへ送りますか。'],
          a: { type: 'choice', opts: [['Into the complement of $P$, so $\\mathrm{HALT} \\le_m \\overline P$', '$P$ の補集合へ。したがって $\\mathrm{HALT} \\le_m \\overline P$'], ['Into $P$, so $\\mathrm{HALT} \\le_m P$', '$P$ の中へ。したがって $\\mathrm{HALT} \\le_m P$'], ['Nowhere useful: Rice\'s theorem fails for this $P$', 'どこへも役に立たない。この $P$ にはライスの定理が成り立たない']], v: 0 },
          hint: ['A halting instance gives $M\'$ the behavior of $K$, which halts at once.', '停止する例では $M\'$ はすぐに停止する $K$ の振る舞いをもちます。'],
          sol: [['If $M$ halts on $x$, $M\'$ halts on $0$, so $M\' \\notin P$; if not, $M\'$ never halts, so $M\' \\in P$.', '$M$ が $x$ で停止すれば $M\'$ は $0$ で停止するので $M\' \\notin P$、停止しなければ $M\'$ は決して停止しないので $M\' \\in P$ です。'], ['So halting reduces to $\\overline P$; since decidable sets are closed under complement, $P$ is undecidable as well.', 'したがって停止問題は $\\overline P$ に帰着します。判定可能な集合は補集合について閉じているので、$P$ も決定不能です。']],
          set: { prop: 3 },
        };
      }
      const a = r.int(1, 4), b = r.int(0, 5), c = r.int(1, 3), k = r.int(1, 6), mid = a * k + b, v = c * mid * mid;
      return {
        q: [`$A \\le_m B$ via $f(n) = ${a === 1 ? '' : a}n + ${b}$ and $B \\le_m C$ via $g(n) = ${c === 1 ? '' : c}n^2$. The composite $g\\circ f$ reduces $A$ to $C$. Where does it send $n = ${k}$?`, `$A \\le_m B$ を $f(n) = ${a === 1 ? '' : a}n + ${b}$ で、$B \\le_m C$ を $g(n) = ${c === 1 ? '' : c}n^2$ で与えます。合成 $g\\circ f$ は $A$ を $C$ に帰着させます。$n = ${k}$ はどこへ送られますか。`],
        a: { type: 'int', v },
        hint: ['Apply $f$ first, then $g$.', 'まず $f$、次に $g$ を適用します。'],
        sol: [[`$f(${k}) = ${mid}$ and $g(${mid}) = ${c === 1 ? '' : c + '\\cdot '}${mid}^2 = ${v}$.`, `$f(${k}) = ${mid}$、$g(${mid}) = ${c === 1 ? '' : c + '\\cdot '}${mid}^2 = ${v}$ です。`], ['Since $n \\in A \\iff f(n) \\in B \\iff g(f(n)) \\in C$, many-one reducibility is transitive.', '$n \\in A \\iff f(n) \\in B \\iff g(f(n)) \\in C$ なので、多対一帰着は推移的です。']],
      };
    },
  ];

  /* ---------- 5. the diagonal lemma and incompleteness ---------- */
  const PHI = [
    { s: '¬Prov(x)', en: '"I am not provable"', ja: '「私は証明できない」', concl: 0 },
    { s: 'Prov(x)', en: '"I am provable"', ja: '「私は証明できる」', concl: 1 },
    { s: '¬True(x)', en: '"I am not true"', ja: '「私は真でない」', concl: 2 },
  ];
  const CONCL = [['If $T$ is consistent, $T \\nvdash G$', '$T$ が無矛盾なら $T \\nvdash G$'], ['$T \\vdash G$, by Löb\'s theorem', 'レーブの定理により $T \\vdash G$'], ['No formula $\\mathrm{True}(x)$ can define truth', 'どの式 $\\mathrm{True}(x)$ も真理を定義できない']];
  Q['lc-incompleteness'] = [
    (r) => {
      if (r.int(0, 1) === 0) {
        const k = r.int(0, 2), P = PHI[k];
        return {
          q: [`The diagonal lemma applied to $\\varphi(x) = ${P.s.replace('¬', '\\neg ').replace('Prov', '\\mathrm{Prov}').replace('True', '\\mathrm{True}')}$ gives a sentence $G$. What does $G$ say about itself?`, `対角化補題を $\\varphi(x) = ${P.s.replace('¬', '\\neg ').replace('Prov', '\\mathrm{Prov}').replace('True', '\\mathrm{True}')}$ に適用すると文 $G$ が得られます。$G$ は自分自身について何と述べていますか。`],
          a: { type: 'choice', opts: PHI.map((p) => [p.en, p.ja]), v: k },
          hint: ['$G \\leftrightarrow \\varphi(\\ulcorner G\\urcorner)$.', '$G \\leftrightarrow \\varphi(\\ulcorner G\\urcorner)$ です。'],
          sol: [['The lemma gives $T \\vdash G \\leftrightarrow \\varphi(\\ulcorner G\\urcorner)$: $G$ is equivalent to $\\varphi$ applied to its own code.', '補題から $T \\vdash G \\leftrightarrow \\varphi(\\ulcorner G\\urcorner)$、つまり $G$ は自分の番号に $\\varphi$ を適用したものと同値です。'], [`So $G$ says ${P.en}.`, `したがって $G$ は${P.ja}と述べています。`]],
          set: { phi: k },
        };
      }
      const len = r.int(8, 30), g = 2 * len + 1;
      return {
        q: [`A string template $\\psi$ has ${len} symbols, one of which is the marker @. Substituting the quotation ⌜ψ⌝ (that is, ψ with one bracket on each side) for @ gives $G$. How many symbols does $G$ have?`, `文字列のひな形 $\\psi$ は ${len} 記号からなり、そのうち1つが印 @ です。@ に引用 ⌜ψ⌝（ψ の両側に括弧を1つずつ付けたもの）を代入すると $G$ になります。$G$ は何記号ですか。`],
        a: { type: 'int', v: g },
        hint: ['Remove the marker, add the quotation.', '印を取り除き、引用を加えます。'],
        sol: [[`$G$ keeps the ${len - 1} other symbols and gains the ${len + 2} symbols of ⌜ψ⌝.`, `$G$ は他の ${len - 1} 記号を残し、⌜ψ⌝ の ${len + 2} 記号を加えます。`], [`$${len - 1} + ${len + 2} = ${g}$, more than twice $\\psi$: $G$ never contains its own quotation, only a term that evaluates to it.`, `$${len - 1} + ${len + 2} = ${g}$ で、$\\psi$ の2倍を超えます。$G$ は自分自身の引用を決して含まず、それに評価される項を含むだけです。`]],
      };
    },
    (r) => {
      if (r.int(0, 1) === 0) {
        const k = r.int(0, 2), P = PHI[k];
        return {
          q: [`Apply the diagonal lemma to $\\varphi(x) = ${P.s.replace('¬', '\\neg ').replace('Prov', '\\mathrm{Prov}').replace('True', '\\mathrm{True}')}$, for a consistent, effectively axiomatized theory $T$ containing arithmetic. Which conclusion follows?`, `算術を含む、無矛盾で実効的に公理化された理論 $T$ について、対角化補題を $\\varphi(x) = ${P.s.replace('¬', '\\neg ').replace('Prov', '\\mathrm{Prov}').replace('True', '\\mathrm{True}')}$ に適用します。どの結論が導かれますか。`],
          a: { type: 'choice', opts: CONCL, v: P.concl },
          hint: ['Ask what would happen if $T$ proved $G$.', '$T$ が $G$ を証明したらどうなるかを考えます。'],
          sol: [[[`If $T \\vdash G$, then $T \\vdash \\mathrm{Prov}(\\ulcorner G\\urcorner)$ and also $T \\vdash \\neg\\mathrm{Prov}(\\ulcorner G\\urcorner)$, a contradiction.`, 'Löb\'s theorem: if $T \\vdash \\mathrm{Prov}(\\ulcorner G\\urcorner) \\to G$ then $T \\vdash G$, and here that implication is half of the fixed point.', '$G \\leftrightarrow \\neg\\mathrm{True}(\\ulcorner G\\urcorner)$ and $\\mathrm{True}(\\ulcorner G\\urcorner) \\leftrightarrow G$ give $G \\leftrightarrow \\neg G$.'][P.concl], [`$T \\vdash G$ なら $T \\vdash \\mathrm{Prov}(\\ulcorner G\\urcorner)$ であり、$T \\vdash \\neg\\mathrm{Prov}(\\ulcorner G\\urcorner)$ でもあって矛盾します。`, 'レーブの定理：$T \\vdash \\mathrm{Prov}(\\ulcorner G\\urcorner) \\to G$ なら $T \\vdash G$ です。ここでその含意は不動点の半分です。', '$G \\leftrightarrow \\neg\\mathrm{True}(\\ulcorner G\\urcorner)$ と $\\mathrm{True}(\\ulcorner G\\urcorner) \\leftrightarrow G$ から $G \\leftrightarrow \\neg G$ となります。'][P.concl]], [[`So $T \\nvdash G$, which is what $G$ says: $G$ is true and unprovable.`, 'So Henkin\'s sentence is provable, and true.', 'So no formula defines truth in arithmetic: Tarski\'s undefinability theorem.'][P.concl], ['したがって $T \\nvdash G$ で、これはまさに $G$ の主張です。$G$ は真で証明できません。', 'したがってヘンキンの文は証明でき、真です。', 'したがって算術の中で真理を定義する式はありません。タルスキの定義不可能性定理です。'][P.concl]]],
          set: { phi: k },
        };
      }
      return {
        q: ['$T$ proves $\\mathrm{Con}(T) \\to G$, where $G$ is the Gödel sentence. If $T$ also proved $\\mathrm{Con}(T)$, what would follow?', '$T$ は $\\mathrm{Con}(T) \\to G$ を証明します（$G$ はゲーデル文）。もし $T$ が $\\mathrm{Con}(T)$ も証明したら、何が導かれますか。'],
        a: { type: 'choice', opts: [['$T \\vdash G$, so $T$ would be inconsistent', '$T \\vdash G$ となり、$T$ は矛盾する'], ['$T \\vdash \\neg G$, which is harmless', '$T \\vdash \\neg G$ となるが、害はない'], ['Nothing: the two facts are unrelated', '何も導かれない。2つの事実は無関係']], v: 0 },
        hint: ['Use modus ponens inside $T$.', '$T$ の中で三段論法（モーダスポネンス）を使います。'],
        sol: [['From $T \\vdash \\mathrm{Con}(T)$ and $T \\vdash \\mathrm{Con}(T) \\to G$, modus ponens gives $T \\vdash G$.', '$T \\vdash \\mathrm{Con}(T)$ と $T \\vdash \\mathrm{Con}(T) \\to G$ から、モーダスポネンスで $T \\vdash G$ です。'], ['But a consistent $T$ cannot prove $G$, so a consistent $T$ cannot prove $\\mathrm{Con}(T)$: the second incompleteness theorem.', 'しかし無矛盾な $T$ は $G$ を証明できないので、無矛盾な $T$ は $\\mathrm{Con}(T)$ を証明できません。これが第2不完全性定理です。']],
      };
    },
    (r) => {
      if (r.int(0, 1) === 0) {
        const names = ['Prov', 'True', 'Even', 'Small', 'Odd'], name = r.pick(names), neg = r.chance(0.5), phi = `${neg ? '¬' : ''}${name}(x)`, m = [...phi].length;
        const psiLen = m - 1 + 7, G = 2 * psiLen + 1;
        return {
          q: [`Build the Gödel-style fixed point of the string $\\varphi$ = ${phi}, which has ${m} symbols: replace x by diag(@) to get $\\psi$, then replace @ by ⌜ψ⌝ to get $G$. How many symbols does $G$ have?`, `${m} 記号からなる文字列 $\\varphi$ = ${phi} のゲーデル式の不動点を作ります。x を diag(@) に置き換えて $\\psi$ を作り、次に @ を ⌜ψ⌝ に置き換えて $G$ を作ります。$G$ は何記号ですか。`],
          a: { type: 'int', v: G },
          hint: ['diag(@) has 7 symbols; then the quotation adds the length of $\\psi$ plus 2 brackets, minus the marker.', 'diag(@) は7記号です。次に引用で $\\psi$ の長さと括弧2つが加わり、印1つが消えます。'],
          sol: [[`$|\\psi| = ${m} - 1 + 7 = ${psiLen}$.`, `$|\\psi| = ${m} - 1 + 7 = ${psiLen}$ です。`], [`$|G| = ${psiLen} - 1 + (${psiLen} + 2) = ${G}$; the term diag(⌜ψ⌝) inside $G$ evaluates to $G$ itself, which is how $G$ refers to itself without containing itself.`, `$|G| = ${psiLen} - 1 + (${psiLen} + 2) = ${G}$ です。$G$ の中の項 diag(⌜ψ⌝) は $G$ 自身に評価されます。こうして $G$ は自分自身を含まずに自分を指します。`]],
        };
      }
      return {
        q: ['Gödel\'s original proof that $T \\nvdash \\neg G$ needed an assumption stronger than consistency. Which one, and who removed it?', '$T \\nvdash \\neg G$ を示すゲーデルの元の証明は、無矛盾性より強い仮定を必要としました。それはどれで、誰が取り除きましたか。'],
        a: { type: 'choice', opts: [['$\\omega$-consistency; Rosser', '$\\omega$ 無矛盾性。ロッサー'], ['Completeness; Henkin', '完全性。ヘンキン'], ['Soundness; Tarski', '健全性。タルスキ'], ['Decidability; Turing', '決定可能性。チューリング']], v: 0 },
        hint: ['The extra assumption rules out proving $\\exists n\\,\\theta(n)$ while refuting each instance $\\theta(0), \\theta(1), \\dots$.', '追加の仮定は、各例 $\\theta(0), \\theta(1), \\dots$ を反駁しながら $\\exists n\\,\\theta(n)$ を証明することを禁じます。'],
        sol: [['If $T \\vdash \\neg G$ then $T \\vdash \\exists p\\ \\mathrm{Proof}(p, \\ulcorner G\\urcorner)$, while (if $T$ is consistent) no actual $p$ is a proof, and $T$ refutes each instance.', '$T \\vdash \\neg G$ なら $T \\vdash \\exists p\\ \\mathrm{Proof}(p, \\ulcorner G\\urcorner)$ ですが、（$T$ が無矛盾なら）実際の $p$ はどれも証明ではなく、$T$ は各例を反駁します。'], ['$\\omega$-consistency forbids exactly this; Rosser\'s trick sentence ("for every proof of me there is a shorter proof of my negation") needs only consistency.', '$\\omega$ 無矛盾性はまさにこれを禁じます。ロッサーの工夫した文（「私の証明があれば、私の否定のより短い証明がある」）は無矛盾性だけで足ります。']],
      };
    },
  ];

  /* ---------- 6. Post's correspondence problem ---------- */
  const PSETS = [
    [['b', 'ca'], ['a', 'ab'], ['ca', 'a'], ['abc', 'c']],
    [['a', 'baa'], ['ab', 'aa'], ['bba', 'bb']],
    [['1', '111'], ['10111', '10'], ['10', '0']],
  ];
  const sp = (S, seq) => [seq.map((i) => S[i][0]).join(''), seq.map((i) => S[i][1]).join('')];
  const solve = (S, max = 10) => { let fr = [[]]; for (let d = 1; d <= max; d++) { const nx = []; for (const s of fr) for (let i = 0; i < S.length; i++) { const t = s.concat(i), [a, b] = sp(S, t); if (a === b) return t; if (a.startsWith(b) || b.startsWith(a)) nx.push(t); } fr = nx; } return null; };
  const dom = (S) => S.map(([t, b]) => `$\\tfrac{\\texttt{${t}}}{\\texttt{${b}}}$`).join(', ');
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  Q['lc-pcp'] = [
    (r) => {
      const k = r.int(0, 2), S = PSETS[k], L0 = r.int(2, 4), seq = Array.from({ length: L0 }, () => r.int(0, S.length - 1)), [a, b] = sp(S, seq);
      if (r.int(0, 1) === 0) {
        return {
          q: [`With the dominoes ${dom(S)} (numbered from 1), the sequence $${seq.map((i) => i + 1).join(', ')}$ spells strings on top and bottom. How long is each?`, `ドミノ ${dom(S)}（1から番号付け）で、列 $${seq.map((i) => i + 1).join(', ')}$ は上と下に文字列を作ります。それぞれの長さはいくつですか。`],
          a: { type: 'tuple', v: [a.length, b.length], labels: ['$|t|$', '$|b|$'], tol: 0 },
          hint: ['Add the lengths of the tops, then of the bottoms.', '上の長さを足し、次に下の長さを足します。'],
          sol: [[`Top: $\\texttt{${a}}$, length $${a.length}$. Bottom: $\\texttt{${b}}$, length $${b.length}$.`, `上は $\\texttt{${a}}$ で長さ $${a.length}$、下は $\\texttt{${b}}$ で長さ $${b.length}$ です。`], [a === b ? 'The strings agree: this is a match.' : 'A match needs equal strings, so equal lengths is necessary but not sufficient.', a === b ? '文字列が一致するので、これは一致です。' : '一致には文字列が等しいことが必要なので、長さが等しいことは必要条件ですが十分ではありません。']],
          set: { inst: k },
        };
      }
      const sol = solve(S), useSol = r.chance(0.5), s2 = useSol ? sol : seq, [a2, b2] = sp(S, s2), m = a2 === b2;
      return {
        q: [`With the dominoes ${dom(S)}, is the sequence $${s2.map((i) => i + 1).join(', ')}$ a match?`, `ドミノ ${dom(S)} で、列 $${s2.map((i) => i + 1).join(', ')}$ は一致ですか。`],
        a: { type: 'choice', fixed: true, opts: YN, v: m ? 0 : 1 },
        hint: ['Spell the top and bottom strings and compare.', '上下の文字列を書き出して比べます。'],
        sol: [[`Top: $\\texttt{${a2}}$; bottom: $\\texttt{${b2}}$.`, `上は $\\texttt{${a2}}$、下は $\\texttt{${b2}}$ です。`], [m ? 'They are equal, so it is a match: checking a proposed answer is easy.' : 'They differ, so it is not a match.', m ? '等しいので一致です。提案された答えの確認は簡単です。' : '異なるので一致ではありません。']],
        set: { inst: k },
      };
    },
    (r) => {
      const k = r.int(0, 2), S = PSETS[k], sol = solve(S);
      if (r.int(0, 1) === 0) {
        // a prefix of the shortest match after which exactly one domino keeps the strings consistent
        const opts = []; for (let j = 0; j < sol.length; j++) { const pre = sol.slice(0, j), ok = S.map((_, i) => { const [a, b] = sp(S, pre.concat(i)); return a.startsWith(b) || b.startsWith(a); }); if (ok.filter(Boolean).length === 1) opts.push(j); }
        const j = opts.length ? r.pick(opts) : 0, pre = sol.slice(0, j), nxt = S.findIndex((_, i) => { const [a, b] = sp(S, pre.concat(i)); return a.startsWith(b) || b.startsWith(a); }), [pa, pb] = sp(S, pre);
        return {
          q: [`Dominoes ${dom(S)}. ${pre.length ? `After the sequence $${pre.map((i) => i + 1).join(', ')}$ (top $\\texttt{${pa}}$, bottom $\\texttt{${pb}}$)` : 'At the start'}, which domino is the only one that keeps one string a prefix of the other?`, `ドミノ ${dom(S)}。${pre.length ? `列 $${pre.map((i) => i + 1).join(', ')}$ の後（上 $\\texttt{${pa}}$、下 $\\texttt{${pb}}$）` : '最初'}に、一方の文字列が他方の接頭辞であり続けるドミノはどれか1つだけです。それは何番ですか。`],
          a: { type: 'int', v: nxt + 1 },
          hint: ['Try each domino and compare the two strings letter by letter.', '各ドミノを試し、2つの文字列を1文字ずつ比べます。'],
          sol: [[`Appending domino $${nxt + 1}$ gives top $\\texttt{${sp(S, pre.concat(nxt))[0]}}$ and bottom $\\texttt{${sp(S, pre.concat(nxt))[1]}}$, still consistent.`, `ドミノ $${nxt + 1}$ を加えると上は $\\texttt{${sp(S, pre.concat(nxt))[0]}}$、下は $\\texttt{${sp(S, pre.concat(nxt))[1]}}$ で、まだ食い違いません。`], ['Every other choice creates a disagreement that no later domino can repair, which is how the search prunes.', '他の選び方ではどれも、後のドミノでは直せない食い違いが生じます。探索はこうして枝を刈ります。']],
          set: { inst: k },
        };
      }
      return {
        q: [`What is the length of the shortest match for the dominoes ${dom(S)}?`, `ドミノ ${dom(S)} の最短の一致の長さ（ドミノの枚数）はいくつですか。`],
        a: { type: 'int', v: sol.length },
        hint: ['Search by length, keeping only sequences whose strings still agree as far as they go.', '長さの順に探し、文字列が食い違わない列だけを残します。'],
        sol: [[`The search finds $${sol.map((i) => i + 1).join(', ')}$, spelling $\\texttt{${sp(S, sol)[0]}}$ on both rows.`, `探索で $${sol.map((i) => i + 1).join(', ')}$ が見つかり、上下ともに $\\texttt{${sp(S, sol)[0]}}$ となります。`], [`No sequence of fewer than $${sol.length}$ dominoes matches, so the answer is $${sol.length}$.`, `$${sol.length}$ 枚より短い列で一致するものはないので、答えは $${sol.length}$ です。`]],
        set: { inst: k },
      };
    },
    (r) => {
      if (r.int(0, 1) === 0) {
        const a = r.int(1, 6), b = r.int(1, 6), g = gcd(a, b), tot = (a + b) / g;
        return {
          q: [`A set has two dominoes: on the first the top is ${a} letter${a > 1 ? 's' : ''} longer than the bottom, on the second the bottom is ${b} letter${b > 1 ? 's' : ''} longer. At least how many dominoes must a match use, judging by lengths alone?`, `2枚のドミノの組があります。1枚目は上が下より ${a} 文字長く、2枚目は下が上より ${b} 文字長いものです。長さだけから考えて、一致には少なくとも何枚のドミノが必要ですか。`],
          a: { type: 'int', v: tot },
          hint: ['The total length difference must be zero: $n_1 a = n_2 b$ with $n_1, n_2 \\ge 1$.', '長さの差の合計は $0$ でなければなりません。$n_1, n_2 \\ge 1$ で $n_1 a = n_2 b$ です。'],
          sol: [[`$n_1 \\cdot ${a} = n_2 \\cdot ${b}$ is smallest at $n_1 = ${b / g}$, $n_2 = ${a / g}$.`, `$n_1 \\cdot ${a} = n_2 \\cdot ${b}$ を満たす最小は $n_1 = ${b / g}$、$n_2 = ${a / g}$ です。`], [`So at least $${tot}$ dominoes. This is only a necessary condition; the letters must agree too.`, `したがって少なくとも $${tot}$ 枚です。これは必要条件にすぎず、文字も一致しなければなりません。`]],
        };
      }
      const longer = r.chance(0.5);
      return {
        q: [longer ? 'In a domino set every top string is strictly longer than its bottom string. Can a match exist?' : 'A domino set has at least one domino with a longer top and one with a longer bottom. Does that guarantee a match?', longer ? 'あるドミノの組では、どのドミノも上の文字列が下より真に長いものです。一致は存在し得ますか。' : 'あるドミノの組には、上が長いドミノと下が長いドミノが少なくとも1枚ずつあります。それで一致は保証されますか。'],
        a: { type: 'choice', fixed: true, opts: YN, v: 1 },
        hint: ['Compare total lengths; then remember lengths are not letters.', '長さの合計を比べます。そして長さは文字そのものではないことを思い出します。'],
        sol: longer ? [['Every domino adds more letters on top than on the bottom, so the top is always strictly longer.', 'どのドミノも上に下より多くの文字を加えるので、上は常に真に長くなります。'], ['Equal strings need equal lengths, so no match exists: a rare certificate of a no instance.', '等しい文字列には等しい長さが必要なので、一致は存在しません。「いいえ」の例の珍しい証拠です。']]
          : [['Lengths can balance while letters still disagree, as in $\\tfrac{\\texttt{aa}}{\\texttt{b}}, \\tfrac{\\texttt{b}}{\\texttt{aa}}$, where every top starts with a different letter than its bottom.', '長さが釣り合っても文字が食い違うことがあります。$\\tfrac{\\texttt{aa}}{\\texttt{b}}, \\tfrac{\\texttt{b}}{\\texttt{aa}}$ では、どのドミノも上と下の最初の文字が違います。'], ['So no: deciding the general problem is impossible, and simple length tests settle only special cases.', 'したがって保証されません。一般の問題の判定は不可能で、簡単な長さの検査で決まるのは特別な場合だけです。']],
      };
    },
  ];
})();
