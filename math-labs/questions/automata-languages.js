'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const bin = (N) => (N === 0 ? '0' : N.toString(2));
  const minStates = (k) => { let a = 0, b = k; while (b % 2 === 0) { b /= 2; a++; } return { m: b + a, a, b }; };
  // shortest word separating residues p and q in the mod-k automaton (accept 0), breadth first
  function sepLen(k, p, q) {
    const seen = new Set([`${p},${q}`]); let fr = [[p, q]];
    for (let d = 0; d <= 3 * k; d++) {
      const nx = [];
      for (const [a, b] of fr) { if ((a === 0) !== (b === 0)) return d; for (const c of [0, 1]) { const na = (2 * a + c) % k, nb = (2 * b + c) % k, key = `${na},${nb}`; if (!seen.has(key)) { seen.add(key); nx.push([na, nb]); } } }
      fr = nx; if (!fr.length) return -1;
    }
    return -1;
  }

  /* ---------------- 1. DFA for multiples of k ---------------- */
  Q['dfa-minimize'] = [
    (r) => {
      const k = r.int(2, 12), N = r.int(5, 1023), w = bin(N), form = r.int(0, 1);
      if (form === 0) return {
        q: [`The automaton for multiples of $${k}$ reads $${w}$ (most significant bit first). In which state does it finish?`, `$${k}$ の倍数を判定するオートマトンが $${w}$ を（最上位ビットから）読みます。どの状態で読み終えますか。`],
        a: { type: 'int', v: N % k },
        hint: ['The state is the value of the bits read so far, modulo $k$.', '状態はここまでに読んだビットの値を $k$ で割った余りです。'],
        sol: [[`$${w}_2 = ${N}$.`, `$${w}_2 = ${N}$ です。`], [`$${N} \\bmod ${k} = ${N % k}$, so it ends in state $${N % k}$ and ${N % k === 0 ? 'accepts' : 'rejects'}.`, `$${N} \\bmod ${k} = ${N % k}$ なので、状態 $${N % k}$ で終わり、${N % k === 0 ? '受理します' : '拒否します'}。`]],
        set: { k, N, pos: 10 },
      };
      const j = r.int(2, Math.min(6, w.length)), pre = w.slice(0, j), v = parseInt(pre, 2);
      return {
        q: [`The automaton for multiples of $${k}$ reads the first $${j}$ bits of $${w}$. Which state is it in?`, `$${k}$ の倍数を判定するオートマトンが $${w}$ の最初の $${j}$ ビットを読みました。どの状態にいますか。`],
        a: { type: 'int', v: v % k },
        hint: ['Only the prefix read so far matters.', 'ここまでに読んだ接頭辞だけが効きます。'],
        sol: [[`The prefix $${pre}_2 = ${v}$.`, `接頭辞は $${pre}_2 = ${v}$ です。`], [`$${v} \\bmod ${k} = ${v % k}$.`, `$${v} \\bmod ${k} = ${v % k}$ です。`]],
        set: { k, N, pos: j },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const k = r.int(2, 40), s = minStates(k);
        return {
          q: [`How many states does the minimal DFA for binary multiples of $${k}$ (most significant bit first) have?`, `二進数で $${k}$ の倍数を（最上位ビットから読んで）判定する最小 DFA の状態数はいくつですか。`],
          a: { type: 'int', v: s.m },
          hint: ['Write $k = 2^a b$ with $b$ odd: the answer is $b + a$.', '$b$ を奇数として $k = 2^a b$ と書くと、答えは $b + a$ です。'],
          sol: [[`$${k} = 2^{${s.a}} \\cdot ${s.b}$.`, `$${k} = 2^{${s.a}} \\cdot ${s.b}$ です。`], [`The odd part needs all $${s.b}$ residues and the power of two needs $${s.a}$ more states counting trailing zeros: $${s.b} + ${s.a} = ${s.m}$.`, `奇数の部分には $${s.b}$ 個の剰余すべてが必要で、2 のべきの部分には末尾の 0 を数える $${s.a}$ 個の状態が加わります：$${s.b} + ${s.a} = ${s.m}$ です。`]],
          set: k <= 12 ? { k } : undefined,
        };
      }
      const k = r.int(3, 12), q0 = r.int(0, k - 1), b = r.int(0, 1), t = (2 * q0 + b) % k;
      return {
        q: [`In the automaton for multiples of $${k}$, state $${q0}$ reads the bit $${b}$. Where does it go?`, `$${k}$ の倍数のオートマトンで、状態 $${q0}$ がビット $${b}$ を読みます。どこへ移りますか。`],
        a: { type: 'int', v: t },
        hint: ['Appending a bit doubles the value and adds the bit.', 'ビットを付け加えると、値は 2 倍されてそのビットが足されます。'],
        sol: [[`$2 \\cdot ${q0} + ${b} = ${2 * q0 + b}$.`, `$2 \\cdot ${q0} + ${b} = ${2 * q0 + b}$ です。`], [`$${2 * q0 + b} \\bmod ${k} = ${t}$.`, `$${2 * q0 + b} \\bmod ${k} = ${t}$ です。`]],
        set: { k },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        let k, p, q, L0;
        for (;;) { k = r.int(3, 12); p = r.int(0, k - 1); q = r.int(0, k - 1); if (p === q) continue; L0 = sepLen(k, p, q); if (L0 >= 0) break; }
        return {
          q: [`In the automaton for multiples of $${k}$, what is the length of the shortest input that leads exactly one of the states $${Math.min(p, q)}$ and $${Math.max(p, q)}$ to acceptance?`, `$${k}$ の倍数のオートマトンで、状態 $${Math.min(p, q)}$ と $${Math.max(p, q)}$ のちょうど一方だけを受理に導く最短の入力の長さはいくつですか。`],
          a: { type: 'int', v: L0 },
          hint: ['From residue $r$, reading $u$ leads to $2^{|u|}r + \\mathrm{val}(u) \\bmod k$; find the shortest $u$ that makes exactly one of the two values $0$.', '剰余 $r$ から $u$ を読むと $2^{|u|}r + \\mathrm{val}(u) \\bmod k$ に着きます。二つの値のちょうど一方を $0$ にする最短の $u$ を探します。'],
          sol: [[L0 === 0 ? 'One of the two states is $0$ already: the empty word separates them.' : `No word shorter than $${L0}$ works: for each shorter length the two states reach $0$ together or not at all.`, L0 === 0 ? '一方の状態はすでに $0$ なので、空の語で区別できます。' : `$${L0}$ より短い語ではうまくいきません。短い長さではどれも、二つの状態がそろって $0$ に着くか、どちらも着かないかです。`], [`The shortest separating word has length $${L0}$, so the two states are distinguishable and stay apart in the minimal DFA.`, `区別する最短の語の長さは $${L0}$ なので、二つの状態は区別でき、最小 DFA でも別々のままです。`]],
          set: { k },
        };
      }
      const k = r.pick([4, 6, 8, 10, 12]), cls = [];
      // classes of the mod-k automaton by brute force on suffixes up to length 8
      const sig = (s) => { let out = ''; for (let len = 0; len <= 11; len++) for (let u = 0; u < 1 << len; u++) out += ((s * 2 ** len + u) % k === 0) ? '1' : '0'; return out; };
      const seen = new Map(); for (let s = 0; s < k; s++) { const g = sig(s); if (!seen.has(g)) seen.set(g, []); seen.get(g).push(s); }
      const big = [...seen.values()].filter((c) => c.length > 1), pick = r.pick(big), s0 = pick[0], mate = pick[1];
      return {
        q: [`In the automaton for multiples of $${k}$, state $${s0}$ is equivalent to another state. Which is the smallest such state?`, `$${k}$ の倍数のオートマトンで、状態 $${s0}$ はほかのある状態と同値です。そのような状態のうち最小のものはどれですか。`],
        a: { type: 'int', v: mate },
        hint: ['Two residues are equivalent when every continuation sends both to $0$ or neither; compare where each bit sends them.', '二つの剰余は、どの続きでも両方が $0$ に着くかどちらも着かないとき同値です。各ビットでどこへ移るかを比べます。'],
        sol: [[`State $${s0}$ reads $0 \\to ${(2 * s0) % k}$ and $1 \\to ${(2 * s0 + 1) % k}$; state $${mate}$ reads $0 \\to ${(2 * mate) % k}$ and $1 \\to ${(2 * mate + 1) % k}$.`, `状態 $${s0}$ は $0$ で $${(2 * s0) % k}$、$1$ で $${(2 * s0 + 1) % k}$ へ、状態 $${mate}$ は $0$ で $${(2 * mate) % k}$、$1$ で $${(2 * mate + 1) % k}$ へ移ります。`], [`Neither accepts and their successors are equivalent, so they merge: the class is $\\{${pick.join(',')}\\}$.`, `どちらも受理せず、移り先も同値なので一つにまとまります。類は $\\{${pick.join(',')}\\}$ です。`]],
        set: { k },
      };
    },
  ];

  /* ---------------- 2. subset construction ---------------- */
  // NFA for "k-th symbol from the end is a": after reading w the active set is {0} plus {j : the j-th last symbol is a, j <= k}
  const active = (w, k) => { const S = [0]; for (let j = 1; j <= Math.min(k, w.length); j++) if (w[w.length - j] === 'a') S.push(j); return S; };
  const setTex = (S) => `\\{${S.join(',')}\\}`;
  const ord = (k) => (k % 10 === 1 && k !== 11 ? k + 'st' : k % 10 === 2 && k !== 12 ? k + 'nd' : k % 10 === 3 && k !== 13 ? k + 'rd' : k + 'th');
  const word = (r, len) => Array.from({ length: len }, () => (r.chance(0.5) ? 'a' : 'b')).join('');
  Q['nfa-subset'] = [
    (r) => {
      const form = r.int(0, 1), k = r.int(1, 8);
      if (form === 0) return {
        q: [`How many states does the NFA for “the ${ord(k)} symbol from the end is $a$” have?`, `「末尾から $${k}$ 番目の記号が $a$」の NFA の状態はいくつですか。`],
        a: { type: 'int', v: k + 1 },
        hint: ['A waiting state, then one state per symbol counted after the guessed $a$.', '待つ状態が一つと、推測した $a$ のあとに数える記号ごとに一つの状態です。'],
        sol: [['State $0$ waits; on the guessed $a$ it moves to state $1$, and states $2, \\dots, k$ count the remaining symbols.', '状態 $0$ で待ち、推測した $a$ で状態 $1$ に移り、状態 $2, \\dots, k$ で残りの記号を数えます。'], [`That is $${k} + 1 = ${k + 1}$ states, with state $${k}$ accepting.`, `状態は $${k} + 1 = ${k + 1}$ 個で、状態 $${k}$ が受理状態です。`]],
        set: k <= 5 ? { lang: 0, k } : undefined,
      };
      const kk = r.int(2, 5), w = word(r, r.int(2, 6)), S = active(w, kk);
      return {
        q: [`The NFA for “the ${ord(kk)} symbol from the end is $a$” reads $${w}$. How many of its states are active (in the current subset)?`, `「末尾から $${kk}$ 番目の記号が $a$」の NFA が $${w}$ を読みました。いくつの状態が活性（現在の部分集合の中）ですか。`],
        a: { type: 'int', v: S.length },
        hint: ['State $0$ is always active; state $j \\ge 1$ is active when the $j$-th symbol from the end is $a$.', '状態 $0$ はいつも活性です。状態 $j \\ge 1$ は末尾から $j$ 番目の記号が $a$ のとき活性です。'],
        sol: [[`The last ${Math.min(kk, w.length)} symbols, newest first: ${[...w.slice(-kk)].reverse().map((c) => `$${c}$`).join(', ')}.`, `最後の ${Math.min(kk, w.length)} 個の記号（新しい順）：${[...w.slice(-kk)].reverse().map((c) => `$${c}$`).join('、')}。`], [`The subset is $${setTex(S)}$, with $${S.length}$ states${S.includes(kk) ? `, and it contains $${kk}$, so $${w}$ is accepted` : ''}.`, `部分集合は $${setTex(S)}$ で、状態は $${S.length}$ 個です${S.includes(kk) ? `。$${kk}$ を含むので $${w}$ は受理されます` : ''}。`]],
        set: { lang: 0, k: kk },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const k = r.int(1, 12);
        return {
          q: [`How many states does the subset construction produce from the NFA for “the ${ord(k)} symbol from the end is $a$”?`, `「末尾から $${k}$ 番目の記号が $a$」の NFA から、部分集合構成法はいくつの状態を作りますか。`],
          a: { type: 'int', v: 2 ** k },
          hint: ['Every reachable subset contains $0$, and any pattern of the other $k$ states can occur.', '到達可能な部分集合はすべて $0$ を含み、残りの $k$ 個の状態はどの組み合わせも現れます。'],
          sol: [[`Subsets $\\{0\\} \\cup T$ with $T \\subseteq \\{1, \\dots, ${k}\\}$, one for each pattern of $a$'s among the last $${k}$ symbols.`, `$T \\subseteq \\{1, \\dots, ${k}\\}$ として $\\{0\\} \\cup T$ の形の部分集合で、最後の $${k}$ 個の記号の中の $a$ の並び方ごとに一つです。`], [`$2^{${k}} = ${2 ** k}$ states, against $${k + 1}$ for the NFA.`, `状態は $2^{${k}} = ${2 ** k}$ 個で、NFA の $${k + 1}$ 個に対して大幅に多くなります。`]],
          set: k <= 5 ? { lang: 0, k } : undefined,
        };
      }
      const kk = r.int(2, 4), w = word(r, r.int(3, 6)), S = active(w, kk);
      const wrongs = [active(w.slice(0, -1), kk), [0, ...S.filter((x) => x).map((x) => Math.min(kk, x + 1))], S.filter((x) => x !== 0)].map((T) => [...new Set(T)].sort((a, b) => a - b));
      const opts = [S, ...wrongs].map((T) => setTex(T)), uniq = [...new Set(opts)];
      while (uniq.length < 3) uniq.push(setTex([0, ...Array.from({ length: kk }, (_, i) => i + 1)].slice(0, uniq.length + 1)));
      const fin = [...new Set(uniq)].slice(0, 4);
      return {
        q: [`The NFA for “the ${ord(kk)} symbol from the end is $a$” reads $${w}$. Which subset is the DFA in?`, `「末尾から $${kk}$ 番目の記号が $a$」の NFA が $${w}$ を読みました。DFA はどの部分集合にいますか。`],
        a: { type: 'choice', v: 0, opts: fin.map((s) => [`$${s}$`, `$${s}$`]) },
        hint: ['Apply $\\delta(S, c) = \\bigcup_{q \\in S} \\delta(q, c)$ letter by letter from $\\{0\\}$.', '$\\{0\\}$ から一文字ずつ $\\delta(S, c) = \\bigcup_{q \\in S} \\delta(q, c)$ を当てはめます。'],
        sol: [[`State $0$ stays active forever; each $a$ starts a new count at $1$, and every count moves up by one per symbol until it passes $${kk}$.`, `状態 $0$ はずっと活性で、$a$ ごとに新しい数え上げが $1$ から始まり、どの数え上げも一記号ごとに一つ進み、$${kk}$ を過ぎると消えます。`], [`After $${w}$ the subset is $${setTex(S)}$.`, `$${w}$ のあとの部分集合は $${setTex(S)}$ です。`]],
        set: { lang: 0, k: kk },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.int(2, 7), pat = word(r, m);
        return {
          q: [`How many states does the minimal DFA for the words over $\\{a, b\\}$ that contain $${pat}$ have?`, `$${pat}$ を含む $\\{a, b\\}$ 上の語の最小 DFA の状態はいくつですか。`],
          a: { type: 'int', v: m + 1 },
          hint: ['One state for each prefix of the pattern matched so far, plus nothing more.', 'これまでに一致したパターンの接頭辞ごとに一つの状態があり、それ以上は要りません。'],
          sol: [[`The prefixes of $${pat}$ of lengths $0, \\dots, ${m}$ are pairwise distinguishable: from the shorter one, completing the longer one's match is too short to contain the pattern.`, `長さ $0, \\dots, ${m}$ の $${pat}$ の接頭辞は互いに区別できます。短い方からは、長い方の一致を完成させる続きでもパターンを含むには短すぎるからです。`], [`So $${m} + 1 = ${m + 1}$ states, the Knuth–Morris–Pratt automaton, are needed and suffice.`, `ですから $${m} + 1 = ${m + 1}$ 状態（クヌース・モリス・プラットのオートマトン）が必要かつ十分です。`]],
        };
      }
      if (form === 1) {
        const nq = r.int(2, 10);
        return {
          q: [`An NFA has $${nq}$ states. At most how many states can the DFA from the subset construction have?`, `NFA の状態が $${nq}$ 個あります。部分集合構成法で得られる DFA の状態は最大でいくつですか。`],
          a: { type: 'int', v: 2 ** nq },
          hint: ['DFA states are subsets of the NFA states.', 'DFA の状態は NFA の状態の部分集合です。'],
          sol: [[`There are $2^{${nq}}$ subsets of a set of $${nq}$ states, including the empty set (the dead state).`, `$${nq}$ 個の状態の集合の部分集合は、空集合（行き止まりの状態）も含めて $2^{${nq}}$ 個です。`], [`So at most $${2 ** nq}$; the bound is attained by suitable NFAs, so it cannot be improved in general.`, `ですから最大 $${2 ** nq}$ 個です。この上界は適当な NFA で達成されるので、一般には改良できません。`]],
        };
      }
      return {
        q: ['Why can no DFA with fewer than $2^k$ states recognize “the $k$-th symbol from the end is $a$”?', '「末尾から $k$ 番目の記号が $a$」を、状態が $2^k$ 個より少ない DFA で認識できないのはなぜですか。'],
        a: { type: 'choice', v: 0, opts: [['Any two different words of length $k$ are separated by some suffix, so they need different states (Myhill–Nerode)', '長さ $k$ の異なる二つの語はある接尾辞で区別されるので、異なる状態が必要（マイヒル・ネローデ）'], ['The subset construction always produces $2^n$ states', '部分集合構成法はいつも $2^n$ 個の状態を作る'], ['A DFA cannot read a word from the end', 'DFA は語を後ろから読めない']] },
        hint: ['Pick two words of length $k$ that differ at position $j$ and append $j - 1$ letters.', '位置 $j$ で異なる長さ $k$ の二つの語をとり、$j - 1$ 文字を付け加えます。'],
        sol: [['If $u \\ne v$ have length $k$ and differ at position $j$ (one has $a$, the other $b$), append any $j - 1$ letters: now that position is $k$-th from the end.', '長さ $k$ の $u \\ne v$ が位置 $j$ で異なる（一方が $a$、他方が $b$）なら、任意の $j - 1$ 文字を付け加えると、その位置は末尾から $k$ 番目になります。'], ['One extension is accepted and the other is not, so a DFA must be in different states after $u$ and after $v$: $2^k$ words need $2^k$ states. The second option is false: the construction often builds fewer than $2^n$.', '一方の延長は受理され他方は受理されないので、DFA は $u$ のあとと $v$ のあとで異なる状態にいなければなりません。$2^k$ 個の語には $2^k$ 個の状態が必要です。二つ目の選択肢は誤りで、構成ではしばしば $2^n$ より少ない状態しかできません。']],
        set: { lang: 0, k: 3 },
      };
    },
  ];

  /* ---------------- 3. pumping ---------------- */
  const LANGS = [
    { t: '\\{a^nb^m : n, m \\ge 0\\}', c: 0, why: ['a regular expression $a^*b^*$ describes it', '正規表現 $a^*b^*$ で表せる'] },
    { t: '\\{a^{2n} : n \\ge 0\\}', c: 0, why: ['a two-state DFA tracks the parity', '2 状態の DFA が偶奇を追跡できる'] },
    { t: '\\{w \\in \\{0,1\\}^* : w \\text{ is a binary multiple of } 3\\}', c: 0, why: ['the residue DFA has 3 states', '剰余の DFA は 3 状態'] },
    { t: '\\{a^nb^n : n \\ge 0\\}', c: 1, why: ['$S \\to aSb \\mid \\varepsilon$ generates it, but pumping $a^pb^p$ unbalances it', '$S \\to aSb \\mid \\varepsilon$ が生成するが、$a^pb^p$ を反復すると釣り合いが崩れる'] },
    { t: '\\{ww^R : w \\in \\{a,b\\}^*\\}', c: 1, why: ['$S \\to aSa \\mid bSb \\mid \\varepsilon$ generates it; pumping $a^pbba^p$ breaks the symmetry', '$S \\to aSa \\mid bSb \\mid \\varepsilon$ が生成する。$a^pbba^p$ を反復すると対称性が崩れる'] },
    { t: '\\{a^nb^m : n \\le m\\}', c: 1, why: ['$S \\to aSb \\mid Sb \\mid \\varepsilon$ generates it; pumping $a^pb^p$ up adds too many $a$\u2019s', '$S \\to aSb \\mid Sb \\mid \\varepsilon$ が生成する。$a^pb^p$ を増やす向きに反復すると $a$ が多くなりすぎる'] },
    { t: '\\{a^nb^nc^n : n \\ge 0\\}', c: 2, why: ['two pumped pieces cannot keep three counts equal', '反復する二つの部分では三つの個数を等しく保てない'] },
    { t: '\\{ww : w \\in \\{a,b\\}^*\\}', c: 2, why: ['pumping $a^pb^pa^pb^p$ within a window of length $p$ breaks the copy', '$a^pb^pa^pb^p$ を長さ $p$ の窓の中で反復すると複製が崩れる'] },
  ];
  const CLS = [['Regular', '正規'], ['Context-free but not regular', '文脈自由だが正規ではない'], ['Not context-free', '文脈自由ではない']];
  Q['pumping-game'] = [
    (r) => {
      const p = r.int(2, 8), x = r.int(0, p - 1), y = r.int(1, p - x), i = r.int(0, 4), form = r.int(0, 1);
      const na = p + (i - 1) * y;
      return {
        q: form === 0 ? [`$w = a^{${p}}b^{${p}}$ is split as $x = a^{${x}}$, $y = a^{${y}}$, $z = a^{${p - x - y}}b^{${p}}$. How many $a$'s does $xy^{${i}}z$ contain?`, `$w = a^{${p}}b^{${p}}$ を $x = a^{${x}}$、$y = a^{${y}}$、$z = a^{${p - x - y}}b^{${p}}$ と分けます。$xy^{${i}}z$ に $a$ はいくつ含まれますか。`] : [`$w = a^{${p}}b^{${p}}$ is split as $x = a^{${x}}$, $y = a^{${y}}$, $z = a^{${p - x - y}}b^{${p}}$. How long is $xy^{${i}}z$?`, `$w = a^{${p}}b^{${p}}$ を $x = a^{${x}}$、$y = a^{${y}}$、$z = a^{${p - x - y}}b^{${p}}$ と分けます。$xy^{${i}}z$ の長さはいくつですか。`],
        a: { type: 'int', v: form === 0 ? na : 2 * p + (i - 1) * y },
        hint: ['Each extra copy of $y$ adds $|y|$ letters; $i = 0$ removes $y$.', '$y$ の複製が一つ増えるごとに $|y|$ 文字増え、$i = 0$ では $y$ が取り除かれます。'],
        sol: [[`$xy^{${i}}z$ has $${x} + ${i}\\cdot${y} + ${p - x - y} = ${na}$ $a$'s and $${p}$ $b$'s.`, `$xy^{${i}}z$ には $a$ が $${x} + ${i}\\cdot${y} + ${p - x - y} = ${na}$ 個、$b$ が $${p}$ 個あります。`], [form === 0 ? `So $${na}$ $a$'s; ${i === 1 ? 'with $i = 1$ the word is unchanged and stays in $L$' : `that differs from the $${p}$ $b$'s, so the word is not in $L$`}.` : `Length $${na} + ${p} = ${na + p}$${i === 1 ? '' : `; it is not in $L$ because $${na} \\ne ${p}$`}.`, form === 0 ? `ですから $a$ は $${na}$ 個です。${i === 1 ? '$i = 1$ では語は変わらず $L$ にとどまります' : `$b$ の $${p}$ 個と異なるので、語は $L$ に入りません`}。` : `長さは $${na} + ${p} = ${na + p}$ です${i === 1 ? '' : `。$${na} \\ne ${p}$ なので $L$ に入りません`}。`]],
        set: { p, x, y, i },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const p = r.int(2, 8), x = r.int(0, p - 1), y = r.int(1, p - x);
        return {
          q: [`Against $L = \\{a^nb^n\\}$ with $w = a^{${p}}b^{${p}}$, the opponent splits $x = a^{${x}}$, $y = a^{${y}}$. For which $i$ is $xy^iz$ still in $L$?`, `$L = \\{a^nb^n\\}$ に対し $w = a^{${p}}b^{${p}}$ で、相手が $x = a^{${x}}$、$y = a^{${y}}$ と分けます。$xy^iz$ が $L$ にとどまるのはどの $i$ のときですか。`],
          a: { type: 'choice', v: 0, opts: [['Only $i = 1$', '$i = 1$ のときだけ'], ['Every $i \\ge 0$', 'すべての $i \\ge 0$'], ['Only even $i$', '偶数の $i$ のときだけ'], ['Only $i = 0$', '$i = 0$ のときだけ']] },
          hint: ['Count the $a$\u2019s and the $b$\u2019s after pumping.', '反復したあとの $a$ と $b$ の個数を数えます。'],
          sol: [[`$xy^iz = a^{${p} + (i-1)\\cdot${y}}b^{${p}}$.`, `$xy^iz = a^{${p} + (i-1)\\cdot${y}}b^{${p}}$ です。`], [`The counts agree only when $(i - 1)\\cdot${y} = 0$, that is $i = 1$; every other $i$ wins the game for you.`, `個数が一致するのは $(i - 1)\\cdot${y} = 0$、つまり $i = 1$ のときだけで、ほかのどの $i$ でもあなたの勝ちです。`]],
          set: { p, x, y, i: 2 },
        };
      }
      const p = r.int(2, 8), i = r.int(0, 4), m = p + i - 1;
      return {
        q: [`In the parse tree of $a^{${p}}b^{${p}}$ for $S \\to aSb \\mid \\varepsilon$, the subtree between two consecutive $S$ nodes is pumped $i = ${i}$ times (context-free pumping). How many $a$'s does the resulting word have?`, `$S \\to aSb \\mid \\varepsilon$ による $a^{${p}}b^{${p}}$ の構文木で、連続する二つの $S$ のあいだの部分木を $i = ${i}$ 回反復します（文脈自由言語の反復）。得られる語に $a$ はいくつありますか。`],
        a: { type: 'int', v: m },
        hint: ['Each copy of that layer adds one $a$ on the left and one $b$ on the right ($v = a$, $x = b$).', 'その層の複製ごとに左に $a$ が一つ、右に $b$ が一つ加わります（$v = a$、$x = b$）。'],
        sol: [[`$uv^iwx^iy$ with $v = a$, $x = b$ has $${p} + (${i} - 1) = ${m}$ $a$'s and as many $b$'s.`, `$v = a$、$x = b$ の $uv^iwx^iy$ には $a$ が $${p} + (${i} - 1) = ${m}$ 個、$b$ も同じ数だけあります。`], [`The word $a^{${m}}b^{${m}}$ is in $L$: pumping both sides at once keeps the balance that a finite automaton cannot.`, `語 $a^{${m}}b^{${m}}$ は $L$ に入ります。両側を同時に反復すると、有限オートマトンには保てない釣り合いが保たれます。`]],
        set: { p, i },
      };
    },
    (r) => {
      const L0 = r.pick(LANGS);
      return {
        q: [`Classify the language $L = ${L0.t}$.`, `言語 $L = ${L0.t}$ を分類してください。`],
        a: { type: 'choice', fixed: true, v: L0.c, opts: CLS },
        hint: ['Look for a DFA or a regular expression; if there is none, a grammar; and test with the pumping lemmas.', 'DFA か正規表現を探し、なければ文法を探し、反復補題で確かめます。'],
        sol: [[`${L0.c === 0 ? 'Regular' : L0.c === 1 ? 'Context-free, not regular' : 'Not context-free'}: ${L0.why[0]}.`, `${L0.c === 0 ? '正規' : L0.c === 1 ? '文脈自由だが正規ではない' : '文脈自由ではない'}：${L0.why[1]}。`], [L0.c === 0 ? 'Every regular language is also context-free, so the first answer is the most precise.' : L0.c === 1 ? 'Finite memory cannot match unbounded counts, but a stack can.' : 'A stack can match one pair of counts, not two independent ones at once.', L0.c === 0 ? '正規言語はすべて文脈自由でもあるので、最初の答えが最も正確です。' : L0.c === 1 ? '有限の記憶では際限のない個数を突き合わせられませんが、スタックならできます。' : 'スタックは一組の個数なら突き合わせられますが、独立な二組を同時には突き合わせられません。']],
      };
    },
  ];
})();
