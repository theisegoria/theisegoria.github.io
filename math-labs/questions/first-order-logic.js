'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};

  /* ---------- shared mathematics (independent of the topic module) ---------- */
  const TF = { type: 'choice', opts: [['True', '真'], ['False', '偽']], fixed: true };
  const YN = (yes) => ({ type: 'choice', opts: [['Yes', 'はい'], ['No', 'いいえ']], v: yes ? 0 : 1, fixed: true });
  const tfEN = (b) => (b ? 'true' : 'false'), tfJA = (b) => (b ? '真' : '偽');
  // the four preset structures of the experiment, on {1, ..., n} (stored 0-based)
  const preset = (G, n) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (G === 0 ? j === (i + 1) % n : G === 1 ? i < j : G === 2 ? i !== j && (j === (i + 1) % n || i === (j + 1) % n) : j === 0)));
  const gname = (G, n) => [
    [`the directed cycle on $\\{1,\\dots,${n}\\}$ (edges $i\\to i+1$ and $${n}\\to 1$)`, `$\\{1,\\dots,${n}\\}$ 上の有向サイクル（辺は $i\\to i+1$ と $${n}\\to 1$）`],
    [`the strict order on $\\{1,\\dots,${n}\\}$ (an edge $i\\to j$ exactly when $i<j$)`, `$\\{1,\\dots,${n}\\}$ 上の狭義の順序（$i<j$ のときちょうど辺 $i\\to j$ がある）`],
    [`the undirected cycle on $\\{1,\\dots,${n}\\}$ (edges both ways between $i$ and $i+1$, and between $${n}$ and $1$)`, `$\\{1,\\dots,${n}\\}$ 上の無向サイクル（$i$ と $i+1$、$${n}$ と $1$ の間に両向きの辺）`],
    [`the graph on $\\{1,\\dots,${n}\\}$ in which every vertex has an edge to $1$ (a loop at $1$ included) and there are no other edges`, `$\\{1,\\dots,${n}\\}$ 上で、どの頂点からも $1$ への辺があり（$1$ のループも含む）、それ以外の辺はないグラフ`],
  ][G];
  const SENT = [
    { t: '\\forall x\\,\\exists y\\,E(x,y)', it: '\\exists y\\,E(x,y)', outer: 'all', inner: 'ex', ov: 'x', iv: 'y', psi: (A, a, b) => A[a][b] },
    { t: '\\exists y\\,\\forall x\\,E(x,y)', it: '\\forall x\\,E(x,y)', outer: 'ex', inner: 'all', ov: 'y', iv: 'x', psi: (A, a, b) => A[b][a] },
    { t: '\\forall x\\,\\forall y\\,(E(x,y)\\to E(y,x))', it: '\\forall y\\,(E(x,y)\\to E(y,x))', outer: 'all', inner: 'all', ov: 'x', iv: 'y', psi: (A, a, b) => !A[a][b] || A[b][a] },
    { t: '\\forall x\\,\\forall y\\,(x\\neq y\\to E(x,y)\\vee E(y,x))', it: '\\forall y\\,(x\\neq y\\to E(x,y)\\vee E(y,x))', outer: 'all', inner: 'all', ov: 'x', iv: 'y', psi: (A, a, b) => a === b || A[a][b] || A[b][a] },
    { t: '\\exists x\\,\\forall y\\,(x\\neq y\\to E(x,y))', it: '\\forall y\\,(x\\neq y\\to E(x,y))', outer: 'ex', inner: 'all', ov: 'x', iv: 'y', psi: (A, a, b) => a === b || A[a][b] },
    { t: '\\forall x\\,\\exists y\\,(E(x,y)\\wedge\\neg E(y,x))', it: '\\exists y\\,(E(x,y)\\wedge\\neg E(y,x))', outer: 'all', inner: 'ex', ov: 'x', iv: 'y', psi: (A, a, b) => A[a][b] && !A[b][a] },
  ];
  function evalS(s, A) {
    const rows = A.map((_, a) => A.map((__, b) => s.psi(A, a, b)));
    const rowVal = rows.map((r) => (s.inner === 'ex' ? r.some(Boolean) : r.every(Boolean)));
    const rowWit = rows.map((r) => r.findIndex((x) => (s.inner === 'ex' ? x : !x)));
    const value = s.outer === 'all' ? rowVal.every(Boolean) : rowVal.some(Boolean);
    const wit = rowVal.findIndex((x) => (s.outer === 'all' ? !x : x));
    return { rows, rowVal, rowWit, value, wit };
  }
  const randGraph = (r, n, p) => Array.from({ length: n }, () => Array.from({ length: n }, () => r.chance(p)));
  const edgesTeX = (A) => { const e = []; A.forEach((row, i) => row.forEach((x, j) => { if (x) e.push(`(${i + 1},${j + 1})`); })); return e.length ? `E=\\{${e.join(',')}\\}` : 'E=\\varnothing'; };
  const onV = (n) => `$\\{1,\\dots,${n}\\}$`;
  const qn = (q) => (q === 'all' ? '\\forall' : '\\exists');
  const C2 = (n) => (n * (n - 1)) / 2;

  /* ---------- formulas (for the tableau questions) ---------- */
  const At = (p, ...a) => ['atom', p, a], Not = (a) => ['not', a], And = (a, b) => ['and', a, b], Or = (a, b) => ['or', a, b], Imp = (a, b) => ['imp', a, b], All = (x, a) => ['all', x, a], Ex = (x, a) => ['ex', x, a];
  const OPS = { and: '\\wedge', or: '\\vee', imp: '\\to' };
  function tex(f, top = true) {
    switch (f[0]) {
      case 'atom': return f[2].length ? `${f[1]}(${f[2].join(',')})` : f[1];
      case 'not': return `\\neg ${tex(f[1], false)}`;
      case 'all': return `\\forall ${f[1]}\\,${tex(f[2], false)}`;
      case 'ex': return `\\exists ${f[1]}\\,${tex(f[2], false)}`;
      default: { const s = `${tex(f[1], false)}${OPS[f[0]]} ${tex(f[2], false)}`; return top ? s : `(${s})`; }
    }
  }
  // truth in a structure {dom, I} under an assignment s
  function sat(M, f, s = {}) {
    switch (f[0]) {
      case 'atom': return !!M.I[f[1]](...f[2].map((t) => (t in s ? s[t] : t)));
      case 'not': return !sat(M, f[1], s);
      case 'and': return sat(M, f[1], s) && sat(M, f[2], s);
      case 'or': return sat(M, f[1], s) || sat(M, f[2], s);
      case 'imp': return !sat(M, f[1], s) || sat(M, f[2], s);
      case 'all': return M.dom.every((d) => sat(M, f[2], Object.assign({}, s, { [f[1]]: d })));
      case 'ex': return M.dom.some((d) => sat(M, f[2], Object.assign({}, s, { [f[1]]: d })));
    }
    return false;
  }
  const val3 = (bits) => ({ dom: [0], I: { p: () => !!(bits & 1), q: () => !!(bits & 2), r: () => !!(bits & 4) } });
  const falsifiers = (f) => { const out = []; for (let b = 0; b < 8; b++) if (!sat(val3(b), f)) out.push(b); return out; };
  const valTeX = (b) => `p=${b & 1 ? 1 : 0},\\ q=${b & 2 ? 1 : 0},\\ r=${b & 4 ? 1 : 0}`;
  // smallest monadic countermodel (predicates P, Q), by brute force over domains of size 1..4
  function smallestCounter(f) {
    for (let k = 1; k <= 4; k++) for (let m = 0; m < 4 ** k; m++) {
      const dom = Array.from({ length: k }, (_, i) => i), typ = (i) => (m >> (2 * i)) & 3;
      const M = { dom, I: { P: (i) => (typ(i) & 1) === 1, Q: (i) => (typ(i) & 2) === 2 } };
      if (!sat(M, f)) return { k, M, typ };
    }
    return null;
  }
  const P = (x) => At('P', x), Qx = (x) => At('Q', x);

  /* ---------------- fol-tarski ---------------- */
  Q['fol-tarski'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const G = r.int(0, 1), n = r.int(3, 6), a = G === 0 ? r.int(1, n) : r.int(1, n - 1), y = G === 0 ? (a % n) + 1 : a + 1, [en, ja] = gname(G, n);
        return {
          q: [`In ${en}, the sentence $\\forall x\\,\\exists y\\,E(x,y)$ is checked one value of $x$ at a time. For $x\\mapsto ${a}$, what is the smallest witness $y$, that is, the smallest $y$ with $E(${a},y)$?`, `${ja}で、文 $\\forall x\\,\\exists y\\,E(x,y)$ を $x$ の値ごとに確かめます。$x\\mapsto ${a}$ のとき、いちばん小さい証拠 $y$、つまり $E(${a},y)$ となる最小の $y$ はいくつですか。`],
          a: { type: 'int', v: y },
          hint: ['A witness for $\\exists y\\,E(x,y)$ at $x\\mapsto a$ is an out-neighbor of $a$.', '$x\\mapsto a$ での $\\exists y\\,E(x,y)$ の証拠は、$a$ から辺が出ていく先の頂点です。'],
          sol: [[G === 0 ? `In the cycle the only edge out of ${a} goes to ${y}.` : `In the strict order the edges out of ${a} go to every $j>${a}$; the smallest is ${y}.`, G === 0 ? `サイクルでは ${a} から出る辺は ${y} への 1 本だけです。` : `狭義の順序では ${a} から $j>${a}$ のすべてへ辺が出ていて、最小のものは ${y} です。`], [`So $M\\models E(x,y)[x\\mapsto ${a},y\\mapsto ${y}]$, which is what Tarski's clause for $\\exists$ asks: one value of $y$ that makes the inside true.`, `したがって $M\\models E(x,y)[x\\mapsto ${a},y\\mapsto ${y}]$ で、これがタルスキの $\\exists$ の条項の要求、つまり内側を真にする $y$ の値が一つあることです。`]],
          set: { phi: 0, G, n, a },
        };
      }
      if (form === 1) {
        const n = r.int(3, 5), A = randGraph(r, n, 0.3), bad = A.map((row, i) => (row.some(Boolean) ? 0 : i + 1)).filter(Boolean);
        return {
          q: [`The graph $M$ on ${onV(n)} has $${edgesTeX(A)}$. How many values of $x$ are counterexamples to $\\forall x\\,\\exists y\\,E(x,y)$?`, `${onV(n)} 上のグラフ $M$ は $${edgesTeX(A)}$ です。$\\forall x\\,\\exists y\\,E(x,y)$ への反例となる $x$ の値はいくつありますか。`],
          a: { type: 'int', v: bad.length },
          hint: ['A counterexample is a vertex with no edge leaving it.', '反例とは、出ていく辺が一本もない頂点です。'],
          sol: [[`List the tails of the edges: every vertex that appears first in some pair has an out-neighbor.`, `辺の始点を書き出します。どれかの組の最初に現れる頂点には、出ていく辺があります。`], [bad.length ? `The vertices ${bad.join(', ')} appear first in no pair, so there are ${bad.length} counterexample${bad.length > 1 ? 's' : ''} and the sentence is false.` : 'Every vertex appears first in some pair, so there are 0 counterexamples and the sentence is true.', bad.length ? `頂点 ${bad.join('、')} はどの組の最初にも現れないので、反例は ${bad.length} 個で、文は偽です。` : 'どの頂点もいずれかの組の最初に現れるので、反例は 0 個で、文は真です。']],
        };
      }
      const n = r.int(3, 4), A = randGraph(r, n, 0.45), i = r.int(1, n), j = r.int(1, n), which = r.int(0, 2);
      const F = [['E(x,y)\\wedge\\neg E(y,x)', A[i - 1][j - 1] && !A[j - 1][i - 1]], ['E(x,y)\\to E(y,x)', !A[i - 1][j - 1] || A[j - 1][i - 1]], ['E(x,x)\\vee E(x,y)', A[i - 1][i - 1] || A[i - 1][j - 1]]][which];
      return {
        q: [`The graph $M$ on ${onV(n)} has $${edgesTeX(A)}$. Under the assignment $x\\mapsto ${i}$, $y\\mapsto ${j}$, is $${F[0]}$ true in $M$?`, `${onV(n)} 上のグラフ $M$ は $${edgesTeX(A)}$ です。割り当て $x\\mapsto ${i}$、$y\\mapsto ${j}$ のもとで、$${F[0]}$ は $M$ で真ですか。`],
        a: Object.assign({ v: F[1] ? 0 : 1 }, TF),
        hint: ['Replace $x$ and $y$ by their values and look up each atom in the edge list.', '$x$ と $y$ をその値に置き換え、各原子論理式を辺のリストで調べます。'],
        sol: [[`$E(${i},${j})$ is ${tfEN(A[i - 1][j - 1])}, $E(${j},${i})$ is ${tfEN(A[j - 1][i - 1])} and $E(${i},${i})$ is ${tfEN(A[i - 1][i - 1])}.`, `$E(${i},${j})$ は${tfJA(A[i - 1][j - 1])}、$E(${j},${i})$ は${tfJA(A[j - 1][i - 1])}、$E(${i},${i})$ は${tfJA(A[i - 1][i - 1])}です。`], [`Combining them with the truth tables of the connectives, the formula is ${tfEN(F[1])}: no quantifier is involved, only the assignment.`, `結合子の真理表で組み合わせると、論理式は${tfJA(F[1])}です。量化子は関わらず、割り当てだけで決まります。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const n = r.int(3, 4), A = randGraph(r, n, 0.45), pi = r.int(0, 5), s = SENT[pi], e = evalS(s, A);
        const rowNote = e.wit >= 0 ? (s.outer === 'all' ? [`The row $${s.ov}=${e.wit + 1}$ fails, a counterexample to the outer $\\forall$.`, `行 $${s.ov}=${e.wit + 1}$ が成り立たず、外側の $\\forall$ への反例になります。`] : [`The row $${s.ov}=${e.wit + 1}$ holds, a witness for the outer $\\exists$.`, `行 $${s.ov}=${e.wit + 1}$ が成り立ち、外側の $\\exists$ の証拠になります。`])
          : (s.outer === 'all' ? ['Every row holds, so the outer $\\forall$ is satisfied.', 'すべての行が成り立つので、外側の $\\forall$ は満たされます。'] : ['No row holds, so the outer $\\exists$ has no witness.', '成り立つ行がないので、外側の $\\exists$ には証拠がありません。']);
        return {
          q: [`The graph $M$ on ${onV(n)} has $${edgesTeX(A)}$. Is $${s.t}$ true in $M$?`, `${onV(n)} 上のグラフ $M$ は $${edgesTeX(A)}$ です。$${s.t}$ は $M$ で真ですか。`],
          a: Object.assign({ v: e.value ? 0 : 1 }, TF),
          hint: [`For each value of $${s.ov}$, decide $${s.it}$; then apply the outer $${qn(s.outer)}$ to those verdicts.`, `$${s.ov}$ の値ごとに $${s.it}$ を判定し、その判定に外側の $${qn(s.outer)}$ を適用します。`],
          sol: [[`The verdicts of $${s.it}$ for $${s.ov}=1,\\dots,${n}$ are ${e.rowVal.map(tfEN).join(', ')}.`, `$${s.ov}=1,\\dots,${n}$ に対する $${s.it}$ の判定は ${e.rowVal.map(tfJA).join('、')}です。`], rowNote, [`So the sentence is ${tfEN(e.value)} in $M$.`, `したがって文は $M$ で${tfJA(e.value)}です。`]],
        };
      }
      if (form === 1) {
        const G = r.int(0, 3), n = r.int(3, 6), pi = r.int(0, 5), s = SENT[pi], e = evalS(s, preset(G, n)), k = e.rowVal.filter(Boolean).length, [en, ja] = gname(G, n);
        return {
          q: [`In ${en}, for how many values of $${s.ov}$ is $${s.it}$ true? (These are the true rows of the table for $${s.t}$.)`, `${ja}で、$${s.it}$ が真になる $${s.ov}$ の値はいくつありますか。（$${s.t}$ の表の真の行です。）`],
          a: { type: 'int', v: k },
          hint: [`Fix a value of $${s.ov}$ and run through every value of $${s.iv}$.`, `$${s.ov}$ の値を一つ固定し、$${s.iv}$ のすべての値を調べます。`],
          sol: [[`Row by row the inner formula is ${e.rowVal.map(tfEN).join(', ')} for $${s.ov}=1,\\dots,${n}$.`, `行ごとに、内側の論理式は $${s.ov}=1,\\dots,${n}$ に対して ${e.rowVal.map(tfJA).join('、')}です。`], [`That is ${k} true row${k === 1 ? '' : 's'}, so the sentence, which applies $${qn(s.outer)}$ to these rows, is ${tfEN(e.value)}.`, `真の行は ${k} 個です。これらの行に $${qn(s.outer)}$ を適用する文は${tfJA(e.value)}です。`]],
          set: { phi: pi, G, n },
        };
      }
      // the quantifier swap
      let n, A, tries = 0;
      do { n = r.int(3, 4); A = randGraph(r, n, 0.42); tries++; } while ((!evalS(SENT[0], A).value) && tries < 60);
      if (!evalS(SENT[0], A).value) A = preset(0, n);
      const e1 = evalS(SENT[1], A), opts = [
        ['Yes: some vertex receives an edge from every vertex', 'はい：ある頂点がすべての頂点から辺を受け取る'],
        ['No: no single vertex receives an edge from every vertex', 'いいえ：すべての頂点から辺を受け取る頂点は一つもない'],
        ['Yes, because $\\forall x\\,\\exists y\\,E(x,y)$ is true and the order of quantifiers does not matter', 'はい。$\\forall x\\,\\exists y\\,E(x,y)$ が真で、量化子の順序は関係ないから'],
      ];
      const sinks = e1.rowVal.map((b, i) => (b ? i + 1 : 0)).filter(Boolean);
      return {
        q: [`The graph $M$ on ${onV(n)} has $${edgesTeX(A)}$, and $\\forall x\\,\\exists y\\,E(x,y)$ is true in it. Is $\\exists y\\,\\forall x\\,E(x,y)$ true?`, `${onV(n)} 上のグラフ $M$ は $${edgesTeX(A)}$ で、$\\forall x\\,\\exists y\\,E(x,y)$ はそこで真です。$\\exists y\\,\\forall x\\,E(x,y)$ は真ですか。`],
        a: { type: 'choice', opts, v: e1.value ? 0 : 1, fixed: true },
        hint: ['Look for a column of the adjacency matrix that is all true: a vertex $y$ with $E(x,y)$ for every $x$, itself included.', '隣接行列で、すべて真の列を探します。つまり自分自身も含むすべての $x$ について $E(x,y)$ となる頂点 $y$ です。'],
        sol: [[`$\\exists y\\,\\forall x$ needs one $y$ that works for all $x$ at once; $\\forall x\\,\\exists y$ lets the witness depend on $x$, so the first implies the second but not conversely.`, `$\\exists y\\,\\forall x$ はすべての $x$ に同時に働く一つの $y$ を要求します。$\\forall x\\,\\exists y$ では証拠が $x$ によってよいので、前者は後者を導きますが、逆は成り立ちません。`], [sinks.length ? `Here vertex ${sinks[0]} receives an edge from every vertex, so the answer is yes.` : `Here no vertex receives an edge from all ${n} vertices, so it is false although every vertex has an out-neighbor.`, sinks.length ? `ここでは頂点 ${sinks[0]} がすべての頂点から辺を受け取るので、答えは「はい」です。` : `ここでは ${n} 個すべての頂点から辺を受け取る頂点がないので、どの頂点にも出ていく辺があっても偽です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const n0 = r.int(2, 4);
        return {
          q: [`Count the directed graphs (loops allowed) on the labeled vertex set $\\{1,\\dots,n\\}$ in which $\\forall x\\,\\exists y\\,E(x,y)$ is true. Give the number as a formula in $n$. (For $n=${n0}$ it is ${(2 ** n0 - 1) ** n0}.)`, `ラベルつき頂点集合 $\\{1,\\dots,n\\}$ 上の有向グラフ（ループを許す）で、$\\forall x\\,\\exists y\\,E(x,y)$ が真になるものを数えます。個数を $n$ の式で答えてください。（$n=${n0}$ では ${(2 ** n0 - 1) ** n0} 個です。）`],
          a: { type: 'expr', v: '(2^n-1)^n', vars: ['n'], dom: { n: [1, 4] }, lhs: ['$\\#=$', '$\\#=$'] },
          hint: ['The rows of the adjacency matrix are independent, and the sentence only constrains each row on its own.', '隣接行列の行は互いに独立で、この文は各行を別々に制約するだけです。'],
          sol: [['Each vertex $x$ chooses its set of out-neighbors, a row of $n$ bits, independently of the others.', '各頂点 $x$ は出ていく先の集合、つまり $n$ ビットの行を、他とは独立に選びます。'], ['The sentence asks that no row be all zeros: $2^n-1$ choices per row.', '文が求めるのは、どの行もすべて 0 ではないことで、各行 $2^n-1$ 通りです。'], ['So there are $(2^n-1)^n$ such graphs, out of $2^{n^2}$ in all.', 'したがって条件を満たすグラフは $(2^n-1)^n$ 個で、全体は $2^{n^2}$ 個です。']],
        };
      }
      if (form === 1) {
        const n = r.int(2, 3), v = 2 ** (n * n) - (2 ** n - 1) ** n;
        return {
          q: [`How many directed graphs (loops allowed) on $\\{1,\\dots,${n}\\}$ satisfy $\\exists y\\,\\forall x\\,E(x,y)$?`, `$\\{1,\\dots,${n}\\}$ 上の有向グラフ（ループを許す）で $\\exists y\\,\\forall x\\,E(x,y)$ を満たすものはいくつありますか。`],
          a: { type: 'int', v },
          hint: ['Count the complement: graphs in which no column of the adjacency matrix is all ones.', '補集合を数えます。隣接行列のどの列もすべて 1 ではないグラフです。'],
          sol: [[`The sentence says some column $y$ of the matrix is all ones. Columns are independent, and a column avoids being all ones in $2^{${n}}-1$ ways.`, `この文は、行列のある列 $y$ がすべて 1 であることを述べます。列は独立で、一つの列がすべて 1 にならない選び方は $2^{${n}}-1$ 通りです。`], [`So $2^{${n * n}}-(2^{${n}}-1)^{${n}} = ${2 ** (n * n)}-${(2 ** n - 1) ** n} = ${v}$ graphs satisfy it, fewer than the ${(2 ** n - 1) ** n} that satisfy $\\forall x\\,\\exists y\\,E(x,y)$.`, `したがって満たすグラフは $2^{${n * n}}-(2^{${n}}-1)^{${n}} = ${2 ** (n * n)}-${(2 ** n - 1) ** n} = ${v}$ 個で、$\\forall x\\,\\exists y\\,E(x,y)$ を満たす ${(2 ** n - 1) ** n} 個より少なくなります。`]],
        };
      }
      const sub = r.int(0, 2), n = sub === 0 ? r.int(2, 4) : r.int(2, 3);
      const v = sub === 0 ? 2 ** C2(n + 1) : sub === 1 ? 3 ** C2(n) * 2 ** n : 2 ** (n * n) - (2 ** n - 2) ** n;
      const s = SENT[[2, 3, 4][sub]];
      const sol = sub === 0 ? [[`Symmetry ties $E(i,j)$ to $E(j,i)$, so the free choices are the ${n} loops and the ${C2(n)} unordered pairs.`, `対称性により $E(i,j)$ と $E(j,i)$ が結びつくので、自由に選べるのは ${n} 個のループと ${C2(n)} 個の順序なしの組です。`], [`That is $2^{${n}+${C2(n)}} = ${v}$ symmetric relations.`, `したがって対称な関係は $2^{${n}+${C2(n)}} = ${v}$ 個です。`]]
        : sub === 1 ? [[`For each of the ${C2(n)} pairs of distinct vertices, the edges between them must not both be missing: 3 of the 4 possibilities.`, `異なる頂点の ${C2(n)} 組それぞれについて、間の辺が両方とも欠けてはいけません。4 通りのうち 3 通りです。`], [`Loops are unconstrained, $2^{${n}}$ ways, so the count is $3^{${C2(n)}}\\cdot 2^{${n}} = ${v}$.`, `ループは自由で $2^{${n}}$ 通りなので、個数は $3^{${C2(n)}}\\cdot 2^{${n}} = ${v}$ です。`]]
          : [[`A row $x$ is a source when it has a 1 in every column other than $x$: 2 of its $2^{${n}}$ patterns (the loop is free).`, `行 $x$ が源になるのは、$x$ 以外のすべての列に 1 があるときで、$2^{${n}}$ 通りのうち 2 通りです（ループは自由）。`], [`Rows are independent, so graphs with no source number $(2^{${n}}-2)^{${n}}$, and those with one number $2^{${n * n}}-${(2 ** n - 2) ** n} = ${v}$.`, `行は独立なので、源のないグラフは $(2^{${n}}-2)^{${n}}$ 個で、源のあるものは $2^{${n * n}}-${(2 ** n - 2) ** n} = ${v}$ 個です。`]];
      return {
        q: [`How many directed graphs (loops allowed) on $\\{1,\\dots,${n}\\}$ satisfy $${s.t}$?`, `$\\{1,\\dots,${n}\\}$ 上の有向グラフ（ループを許す）で $${s.t}$ を満たすものはいくつありますか。`],
        a: { type: 'int', v },
        hint: ['Decide which entries of the adjacency matrix the sentence links together, and count the free choices.', '文が隣接行列のどの成分どうしを結びつけるかを見極め、自由な選び方を数えます。'],
        sol,
      };
    },
  ];

  /* ---------------- fol-compactness ---------------- */
  const numeral = (m) => `\\underline{${m}}`;
  Q['fol-compactness'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const n = r.int(2, 12);
        return {
          q: [`The fragment $T_{${n}}$ consists of the true sentences of $(\\mathbb N,<,0,S)$ together with $${numeral(1)}<c,\\ \\dots,\\ ${numeral(n)}<c$. In $\\mathbb N$, what is the least value of $c$ that makes $T_{${n}}$ true?`, `有限部分 $T_{${n}}$ は、$(\\mathbb N,<,0,S)$ で真な文と $${numeral(1)}<c,\\ \\dots,\\ ${numeral(n)}<c$ からなります。$\\mathbb N$ で $T_{${n}}$ を真にする $c$ の最小値はいくつですか。`],
          a: { type: 'int', v: n + 1 },
          hint: ['The numeral $\\underline m$ names the number $m$, so $\\underline m<c$ says $m<c$.', '数詞 $\\underline m$ は数 $m$ を表すので、$\\underline m<c$ は $m<c$ を意味します。'],
          sol: [[`All of $1<c,\\dots,${n}<c$ hold exactly when $c>${n}$.`, `$1<c,\\dots,${n}<c$ がすべて成り立つのは、$c>${n}$ のときちょうどです。`], [`So the least value is ${n + 1}: every finite fragment has a model, and the model must move on as the fragment grows.`, `したがって最小値は ${n + 1} です。どの有限部分にもモデルがあり、有限部分が大きくなるとモデルは先へ進まなければなりません。`]],
          set: { mode: 0, n, c: n + 1 },
        };
      }
      if (form === 1) {
        const n = r.int(2, 12), d = r.int(1, 14), k = Math.min(n, d - 1);
        return {
          q: [`A graph is a path of length ${d} from $a$ to $b$. The sentence $\\delta_m$ says there is no path of length at most $m$ from $a$ to $b$. How many of $\\delta_1,\\dots,\\delta_{${n}}$ are true in it?`, `あるグラフは $a$ から $b$ への長さ ${d} の道です。文 $\\delta_m$ は「$a$ から $b$ への長さ $m$ 以下の道はない」と述べます。$\\delta_1,\\dots,\\delta_{${n}}$ のうち、このグラフで真なのはいくつですか。`],
          a: { type: 'int', v: k },
          hint: ['In a path, the only route from $a$ to $b$ is the path itself, so $d(a,b)$ is its length.', '道の中では $a$ から $b$ への経路は道そのものだけなので、$d(a,b)$ はその長さです。'],
          sol: [[`$d(a,b)=${d}$, so $\\delta_m$ holds exactly when $m<${d}$.`, `$d(a,b)=${d}$ なので、$\\delta_m$ が成り立つのは $m<${d}$ のときちょうどです。`], [`Among $m=1,\\dots,${n}$ that is ${k} sentence${k === 1 ? '' : 's'}${k === n ? ': this path is a model of the whole fragment' : ''}.`, `$m=1,\\dots,${n}$ のうちでは ${k} 個です${k === n ? '。この道は有限部分全体のモデルです' : ''}。`]],
          set: { mode: 1, n, c: d },
        };
      }
      const n = r.int(2, 12), c = r.int(1, 14), bad = n - Math.min(n, c - 1);
      return {
        q: [`In $\\mathbb N$ with $c$ interpreted as ${c}, how many of the sentences $${numeral(1)}<c,\\ \\dots,\\ ${numeral(n)}<c$ are false?`, `$c$ を ${c} と解釈した $\\mathbb N$ で、文 $${numeral(1)}<c,\\ \\dots,\\ ${numeral(n)}<c$ のうち偽なものはいくつありますか。`],
        a: { type: 'int', v: bad },
        hint: ['$\\underline m<c$ fails exactly when $m\\ge c$.', '$\\underline m<c$ が成り立たないのは $m\\ge c$ のときちょうどです。'],
        sol: [[`The false ones are those with ${c} $\\le m\\le ${n}$.`, `偽なのは ${c} $\\le m\\le ${n}$ のものです。`], [bad ? `There are ${bad}, so this interpretation is not a model of $T_{${n}}$; $c\\ge ${n + 1}$ would be.` : `There are none: $c=${c}$ already exceeds ${n}, so this is a model of $T_{${n}}$.`, bad ? `${bad} 個あるので、この解釈は $T_{${n}}$ のモデルではありません。$c\\ge ${n + 1}$ ならモデルになります。` : `一つもありません。$c=${c}$ はすでに ${n} を超えているので、これは $T_{${n}}$ のモデルです。`]],
        set: { mode: 0, n, c },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(2, 9), up = r.chance(0.5);
        return {
          q: [up ? `In the model $\\mathbb N+\\mathbb Z$ of $T$, the element $c$ lies above every numeral. How many elements $x$ satisfy $c<x<S^{${k}}(c)$?` : `In the model $\\mathbb N+\\mathbb Z$ of $T$, how many elements $x$ satisfy $S^{${k}}(c)<x<S^{${2 * k}}(c)$?`, up ? `$T$ のモデル $\\mathbb N+\\mathbb Z$ で、元 $c$ はどの数詞よりも上にあります。$c<x<S^{${k}}(c)$ を満たす元 $x$ はいくつありますか。` : `$T$ のモデル $\\mathbb N+\\mathbb Z$ で、$S^{${k}}(c)<x<S^{${2 * k}}(c)$ を満たす元 $x$ はいくつありますか。`],
          a: { type: 'int', v: k - 1 },
          hint: ['Near $c$ the model looks like the integers: $S$ is the successor, one step to the right.', '$c$ の近くではモデルは整数と同じ姿です。$S$ は後者関数で、右へ 1 歩進めます。'],
          sol: [['The sentence "between $y$ and $S^k(y)$ there are exactly $k-1$ elements" is true in $\\mathbb N$ for each fixed $k$, so it belongs to $T$ and holds in every model.', '「$y$ と $S^k(y)$ の間にはちょうど $k-1$ 個の元がある」という文は、各 $k$ について $\\mathbb N$ で真なので $T$ に属し、どのモデルでも成り立ちます。'], [`So there are ${k - 1}: locally the copy of $\\mathbb Z$ around $c$ is indistinguishable from $\\mathbb N$ far out.`, `したがって ${k - 1} 個です。局所的には、$c$ のまわりの $\\mathbb Z$ の写しは、$\\mathbb N$ の遠くの部分と見分けがつきません。`]],
          set: { mode: 0 },
        };
      }
      if (form === 1) {
        const k = r.int(0, 3), ask = r.int(0, 1), v = ask ? 2 : k + 2;
        return {
          q: [ask ? `A model of the graph theory $T$ consists of a ray from $a$, a ray from $b$ and ${k} two-way infinite line${k === 1 ? '' : 's'}. How many vertices have exactly one neighbor?` : `A model of the graph theory $T$ consists of a ray from $a$, a ray from $b$ and ${k} two-way infinite line${k === 1 ? '' : 's'}. How many connected components does it have?`, ask ? `グラフの理論 $T$ のあるモデルは、$a$ からの半直線、$b$ からの半直線、両方向に無限な直線 ${k} 本からなります。隣接点をちょうど一つもつ頂点はいくつありますか。` : `グラフの理論 $T$ のあるモデルは、$a$ からの半直線、$b$ からの半直線、両方向に無限な直線 ${k} 本からなります。連結成分はいくつありますか。`],
          a: { type: 'int', v },
          hint: [ask ? 'The end of a ray has one neighbor; every other vertex on a ray or a line has two.' : 'Each ray and each line is one piece, and $T$ forbids every path from $a$ to $b$.', ask ? '半直線の端は隣接点を一つもち、半直線や直線の他の頂点は二つもちます。' : '半直線と直線はそれぞれ一つの塊で、$T$ は $a$ から $b$ へのどんな道も禁じます。'],
          sol: ask ? [['Only $a$ and $b$, the ends of the two rays, have one neighbor, as the axioms demand; lines have no ends.', '公理が求めるとおり、隣接点が一つなのは二つの半直線の端 $a$ と $b$ だけです。直線には端がありません。'], ['So the answer is 2, whatever the number of lines.', 'したがって、直線の本数によらず答えは 2 です。']]
            : [[`The two rays are separate components, because every $\\delta_m$ forbids a path from $a$ to $b$; the ${k} line${k === 1 ? '' : 's'} add${k === 1 ? 's' : ''} ${k} more.`, `すべての $\\delta_m$ が $a$ から $b$ への道を禁じるので、二つの半直線は別々の成分です。${k} 本の直線がさらに ${k} 個を加えます。`], [`So there are ${k + 2} components. Each finite fragment of $T$ has connected models, yet no model of $T$ is connected.`, `したがって成分は ${k + 2} 個です。$T$ の有限部分にはどれも連結なモデルがありますが、$T$ のモデルはどれも連結ではありません。`]],
          set: { mode: 1, k },
        };
      }
      const opts = [
        ['$\\underline m<c$ for every numeral $\\underline m$', 'すべての数詞 $\\underline m$ について $\\underline m<c$'],
        ['$c$ is equal to some numeral', '$c$ はある数詞に等しい'],
        ['$c$ has no immediate predecessor', '$c$ には直前の元がない'],
        ['there are no elements between the numerals and $c$', '数詞と $c$ の間には元がない'],
      ];
      return {
        q: ['Let $T=\\mathrm{Th}(\\mathbb N,<,0,S)\\cup\\{\\underline m<c:m\\in\\mathbb N\\}$. Which statement holds in every model of $T$?', '$T=\\mathrm{Th}(\\mathbb N,<,0,S)\\cup\\{\\underline m<c:m\\in\\mathbb N\\}$ とします。$T$ のどのモデルでも成り立つのはどれですか。'],
        a: { type: 'choice', opts, v: 0 },
        hint: ['Ask which of these follow from a sentence of $T$, and which would need $c$ to be standard.', 'どれが $T$ の文から従い、どれが $c$ が標準的であることを必要とするかを考えます。'],
        sol: [['$\\underline m<c$ is in $T$ for every $m$, so it holds in every model, and $c$ cannot equal any numeral.', 'どの $m$ についても $\\underline m<c$ は $T$ に属するので、どのモデルでも成り立ち、$c$ はどの数詞とも等しくなれません。'], ['The sentence "every element other than $0$ has an immediate predecessor" is true in $\\mathbb N$, so $c$ has one, $c-1$, which is again above every numeral: the elements between the numerals and $c$ are infinitely many.', '「$0$ 以外のどの元にも直前の元がある」という文は $\\mathbb N$ で真なので、$c$ にも直前の元 $c-1$ があり、それもまたどの数詞よりも上にあります。数詞と $c$ の間の元は無限にあります。']],
        set: { mode: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const n = r.int(2, 9);
        return {
          q: [`For $N\\ge ${n}$, how many values $c\\in\\{1,\\dots,N\\}$ make $\\mathbb N$ a model of $T_{${n}}$, that is, make all of $${numeral(1)}<c,\\dots,${numeral(n)}<c$ true? Answer as a formula in $N$.`, `$N\\ge ${n}$ とします。$c\\in\\{1,\\dots,N\\}$ のうち、$\\mathbb N$ を $T_{${n}}$ のモデルにする値、つまり $${numeral(1)}<c,\\dots,${numeral(n)}<c$ をすべて真にする値はいくつありますか。$N$ の式で答えてください。`],
          a: { type: 'expr', v: `N-${n}`, vars: ['N'], dom: { N: [n + 1, n + 12] }, lhs: ['$\\#=$', '$\\#=$'] },
          hint: [`The admissible values are $c=${n + 1},\\dots,N$.`, `許される値は $c=${n + 1},\\dots,N$ です。`],
          sol: [[`$T_{${n}}$ holds exactly when $c>${n}$, so the values are ${n + 1} through $N$.`, `$T_{${n}}$ が成り立つのは $c>${n}$ のときちょうどなので、値は ${n + 1} から $N$ までです。`], [`There are $N-${n}$ of them. As the fragment grows, this count falls by one at each step, but it never becomes empty once $N$ is large: finite satisfiability, the hypothesis of compactness.`, `その個数は $N-${n}$ です。有限部分が大きくなるたびにこの数は一つずつ減りますが、$N$ が大きければ決して空になりません。これがコンパクト性の仮定である有限充足可能性です。`]],
          set: { mode: 0, n, c: n + 1 },
        };
      }
      if (form === 1) {
        const pick = r.int(0, 2);
        const sets = [
          { q: ['graphs', 'グラフ'], good: ['the graph is connected', 'グラフが連結である'], bad: [['every vertex has exactly two neighbors', 'どの頂点もちょうど二つの隣接点をもつ'], ['the graph has at least five vertices', 'グラフは少なくとも 5 個の頂点をもつ'], ['the graph has no triangle', 'グラフは三角形をもたない']],
            why: ['Add constants $a,b$ and the sentences $\\delta_m$ ("no path of length $\\le m$ from $a$ to $b$"). With "connected", every finite part has a model (a long path), but the whole set has none, contradicting compactness.', '定数 $a,b$ と文 $\\delta_m$（「$a$ から $b$ への長さ $m$ 以下の道はない」）を加えます。「連結」と合わせると、どの有限部分にもモデル（長い道）がありますが、全体にはモデルがなく、コンパクト性に反します。'] },
          { q: ['structures with one binary relation', '二項関係を一つもつ構造'], good: ['the domain is finite', '領域が有限である'], bad: [['the domain is infinite', '領域が無限である'], ['the domain has at most 7 elements', '領域の元は高々 7 個である'], ['the relation is a linear order', '関係は線形順序である']],
            why: ['The sentences "there are at least $m$ elements" for all $m$, together with a theory of finite structures that has arbitrarily large finite models, are finitely satisfiable, so they have a model, which is infinite. "Infinite" itself is axiomatized by exactly those sentences.', 'すべての $m$ についての文「少なくとも $m$ 個の元がある」は、いくらでも大きな有限モデルをもつ有限構造の理論と合わせて有限充足可能なので、モデルをもち、それは無限です。「無限」そのものは、まさにそれらの文で公理化されます。'] },
          { q: ['linear orders', '線形順序'], good: ['the order is a well-order', '順序が整列順序である'], bad: [['the order is dense with no endpoints', '順序が稠密で端点をもたない'], ['the order has a least element', '順序が最小元をもつ'], ['every element has an immediate successor', 'どの元にも直後の元がある']],
            why: ['Add constants $c_0,c_1,\\dots$ with $c_{m+1}<c_m$. Every finite part has a model in $\\mathbb N$, so the whole set has one, and it contains an infinite descending chain.', '$c_{m+1}<c_m$ を満たす定数 $c_0,c_1,\\dots$ を加えます。どの有限部分にも $\\mathbb N$ でモデルがあるので全体にもモデルがあり、そこには無限に下降する列があります。'] },
        ][pick];
        return {
          q: [`Among ${sets.q[0]}, which property cannot be expressed by any set of first-order sentences?`, `${sets.q[1]}のうちで、一階の文のどんな集合でも表せない性質はどれですか。`],
          a: { type: 'choice', opts: [[sets.good[0], sets.good[1]], ...sets.bad], v: 0 },
          hint: ['Look for the property that a compactness argument breaks: infinitely many demands, each finitely satisfiable alongside it.', 'コンパクト性の議論で壊れる性質を探します。無限に多くの要求で、どれもその性質と一緒なら有限個ずつは満たせるものです。'],
          sol: [sets.why, ['The other properties are each expressed by one sentence or by a set of sentences.', 'ほかの性質は、それぞれ一つの文か文の集合で表せます。']],
        };
      }
      const opts = [
        ['Models of every infinite cardinality', 'すべての無限の濃度のモデル'],
        ['Models of size $\\aleph_0$ and $\\aleph_1$ only', '大きさ $\\aleph_0$ と $\\aleph_1$ のモデルだけ'],
        ['Models of every cardinality, finite ones included', '有限のものも含む、すべての濃度のモデル'],
        ['Only models of size $\\aleph_1$', '大きさ $\\aleph_1$ のモデルだけ'],
      ];
      return {
        q: ['A theory $T$ in a countable language has a model of cardinality $\\aleph_1$. Which models must $T$ have?', '可算な言語の理論 $T$ が濃度 $\\aleph_1$ のモデルをもちます。$T$ が必ずもつモデルはどれですか。'],
        a: { type: 'choice', opts, v: 0 },
        hint: ['Use the downward and the upward Löwenheim–Skolem theorems.', '下向きと上向きのレーヴェンハイム・スコーレムの定理を使います。'],
        sol: [['Downward Löwenheim–Skolem gives a countable elementary submodel, of size $\\aleph_0$ since the model is infinite.', '下向きのレーヴェンハイム・スコーレムの定理から可算な初等部分モデルが得られ、モデルは無限なので大きさは $\\aleph_0$ です。'], ['Upward Löwenheim–Skolem, proved with compactness by adding $\\kappa$ new constants that are pairwise different, gives models of every infinite cardinality $\\kappa$. Finite sizes are not forced: an infinite model satisfies the sentences "at least $m$ elements" for every $m$.', '上向きのレーヴェンハイム・スコーレムの定理は、互いに異なる $\\kappa$ 個の新しい定数を加えてコンパクト性で証明され、すべての無限濃度 $\\kappa$ のモデルを与えます。有限の大きさは強制されません。無限モデルはどの $m$ についても文「少なくとも $m$ 個の元がある」を満たすからです。']],
      };
    },
  ];

  /* ---------------- fol-tableau ---------------- */
  const atom = (s) => At(s);
  const RULES = [
    ['$\\alpha$: add both parts to the branch', '$\\alpha$：二つの部分をともに枝に加える'],
    ['$\\beta$: split the branch in two', '$\\beta$：枝を二つに分ける'],
    ['$\\gamma$: instantiate at constants already on the branch', '$\\gamma$：枝にすでにある定数で具体化する'],
    ['$\\delta$: instantiate at a new constant', '$\\delta$：新しい定数で具体化する'],
  ];
  const SCHEMA = [
    (A, B) => Imp(Imp(A, B), Imp(Not(B), Not(A))), (A, B) => Imp(And(A, B), A), (A, B, C) => Imp(And(Imp(A, B), Imp(B, C)), Imp(A, C)),
    (A, B, C) => Imp(Imp(A, Imp(B, C)), Imp(And(A, B), C)), (A, B) => Imp(Not(And(A, B)), Or(Not(A), Not(B))), (A, B) => Imp(Imp(Imp(A, B), A), A),
    (A, B) => Imp(Imp(A, B), Imp(B, A)), (A, B) => Imp(Or(A, B), A), (A, B) => Imp(Imp(A, B), Imp(Not(A), Not(B))), (A, B, C) => Imp(Imp(A, C), Imp(Or(A, B), C)),
    (A, B, C) => Imp(Imp(And(A, B), C), Imp(A, C)), (A, B, C) => Or(Imp(A, B), Imp(B, C)),
  ];
  const randProp = (r) => { const [A, B, C] = r.shuffle(['p', 'q', 'r']).map(atom); return r.pick(SCHEMA)(A, B, C); };
  Q['fol-tableau'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [a, b] = r.sample(['p', 'q', 'r'], 2).map(atom), Px = At(r.pick(['P', 'Q']), 'x'), body = r.chance(0.5) ? Px : Or(Px, At('R', 'x', 'a'));
        const T = [[And(a, b), 0], [Not(Or(a, b)), 0], [Not(Imp(a, b)), 0], [Not(Not(a)), 0], [Or(a, b), 1], [Imp(a, b), 1], [Not(And(a, b)), 1], [All('x', body), 2], [Not(Ex('x', body)), 2], [Ex('x', body), 3], [Not(All('x', body)), 3]];
        const [f, v] = r.pick(T);
        const why = [['It is true exactly when both parts are true, so a branch on which it holds must contain both.', 'これは二つの部分がともに真のときちょうど真なので、それが成り立つ枝は両方を含まなければなりません。'], ['It is true when one of two parts is true, and we do not know which, so the branch splits.', 'これは二つの部分のどちらかが真のとき真で、どちらかはわからないので、枝が分かれます。'], ['It is a universal statement, so it may be applied to every constant on the branch, again whenever a new constant appears.', 'これは全称的な主張なので、枝の上のどの定数にも適用でき、新しい定数が現れるたびにまた適用します。'], ['It is an existential statement: name its witness with a constant that does not yet occur, so that nothing else is assumed about it.', 'これは存在的な主張です。その証拠を、まだ現れていない定数で名づけ、それについて他には何も仮定しないようにします。']][v];
        return {
          q: [`Which tableau rule applies to $${tex(f)}$?`, `$${tex(f)}$ に使うタブローの規則はどれですか。`],
          a: { type: 'choice', opts: RULES, v, fixed: true },
          hint: ['Push the negation inward in your head: is the result a conjunction, a disjunction, a universal or an existential statement?', '否定を頭の中で内側へ押し込みます。結果は連言、選言、全称、存在のどれでしょうか。'],
          sol: [why, [`So the rule is ${['$\\alpha$', '$\\beta$', '$\\gamma$', '$\\delta$'][v]}.`, `したがって規則は${['$\\alpha$', '$\\beta$', '$\\gamma$', '$\\delta$'][v]}です。`]],
        };
      }
      if (form === 1) {
        const pool = [At('P', 'a'), At('P', 'b'), At('Q', 'a'), At('R', 'a', 'b'), At('R', 'b', 'a')];
        const pick = r.sample(pool, 3), lits = pick.map((f) => (r.chance(0.5) ? f : Not(f))), clash = r.chance(0.5);
        if (clash) { const g = r.pick(lits); lits.push(g[0] === 'not' ? g[1] : Not(g)); }
        else { const g = r.pick(lits), near = g[0] === 'not' ? g[1] : g, other = pool.find((h) => h[1] === near[1] && tex(h) !== tex(near) && !lits.some((l) => tex(l) === tex(h) || tex(l) === tex(Not(h)))); if (other) lits.push(g[0] === 'not' ? other : Not(other)); }
        const sh = r.shuffle(lits), set = new Set(sh.map((l) => tex(l)));
        const closed = sh.some((l) => l[0] !== 'not' && set.has(tex(Not(l))));
        return {
          q: [`A branch contains exactly the literals $${sh.map((l) => tex(l)).join(',\\ ')}$. Is it closed?`, `ある枝に含まれるリテラルはちょうど $${sh.map((l) => tex(l)).join(',\\ ')}$ です。この枝は閉じていますか。`],
          a: YN(closed),
          hint: ['A branch closes when it contains an atom and the negation of the very same atom, with the same constants.', '枝が閉じるのは、ある原子論理式と、同じ定数をもつまったく同じ原子論理式の否定を含むときです。'],
          sol: closed ? [['Look for a pair $A$, $\\neg A$ with identical arguments: there is one.', '引数まで同じ $A$ と $\\neg A$ の組を探すと、一つあります。'], ['No structure makes both true, so no model runs along this branch: it is closed.', 'どんな構造でも両方を真にはできないので、この枝に沿うモデルはなく、枝は閉じています。']]
            : [['No atom occurs together with its own negation. Atoms with different constants, such as $P(a)$ and $\\neg P(b)$, do not clash.', 'どの原子論理式も自分自身の否定と一緒には現れません。$P(a)$ と $\\neg P(b)$ のように定数が違う原子論理式は矛盾しません。'], ['So the branch is open: its literals can all be made true at once.', 'したがって枝は開いています。そのリテラルはすべて同時に真にできます。']],
        };
      }
      const [A, B] = r.sample(['p', 'q', 'r'], 2).map(atom), which = r.int(0, 2), f = [Not(Imp(A, B)), Not(Or(A, B)), And(A, B)][which];
      const pairs = [[A, Not(B)], [Not(A), Not(B)], [A, B], [Not(A), B]], v = [0, 1, 2][which];
      return {
        q: [`The $\\alpha$-rule is applied to $${tex(f)}$. Which two formulas does it add to the branch?`, `$${tex(f)}$ に $\\alpha$ 規則を使います。枝に加わる二つの論理式はどれですか。`],
        a: { type: 'choice', opts: pairs.map(([x, y]) => [`$${tex(x)},\\ ${tex(y)}$`, `$${tex(x)},\\ ${tex(y)}$`]), v },
        hint: ['Ask under exactly which values of the parts the formula is true.', '部分がどんな値のときちょうど論理式が真になるかを考えます。'],
        sol: [[which === 0 ? `An implication is false only when its premise is true and its conclusion false.` : which === 1 ? 'A disjunction is false only when both disjuncts are false.' : 'A conjunction is true only when both conjuncts are true.', which === 0 ? '含意が偽になるのは、前提が真で結論が偽のときだけです。' : which === 1 ? '選言が偽になるのは、両方の選言肢が偽のときだけです。' : '連言が真になるのは、両方の連言肢が真のときだけです。'], [`So the branch receives $${tex(pairs[v][0])}$ and $${tex(pairs[v][1])}$, one below the other, with no split.`, `したがって枝には $${tex(pairs[v][0])}$ と $${tex(pairs[v][1])}$ が上下に加わり、分岐はしません。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const f = randProp(r), fal = falsifiers(f), valid = !fal.length;
        return {
          q: [`Build a tableau from $\\neg(${tex(f)})$. Does every branch close?`, `$\\neg(${tex(f)})$ からタブローを作ります。すべての枝が閉じますか。`],
          a: { type: 'choice', opts: [['Yes: the formula is valid', 'はい：論理式は妥当'], ['No: an open branch gives a falsifying valuation', 'いいえ：開いた枝が偽にする付値を与える']], v: valid ? 0 : 1, fixed: true },
          hint: ['The tableau closes exactly when no valuation makes the negation true, that is, when the formula is valid.', 'タブローがすべて閉じるのは、否定を真にする付値がないとき、つまり論理式が妥当なときちょうどです。'],
          sol: valid ? [['Every one of the 8 valuations of $p,q,r$ makes the formula true, so $\\neg\\varphi$ has no model.', '$p,q,r$ の 8 通りの付値のどれでも論理式は真なので、$\\neg\\varphi$ にはモデルがありません。'], ['A tableau is sound, so an open finished branch would give such a model; hence every branch closes, and the closed tableau is a proof.', 'タブローは健全なので、完了した開いた枝があればそのようなモデルが得られるはずです。したがってすべての枝が閉じ、閉じたタブローが証明になります。']]
            : [[`The valuation $${valTeX(fal[0])}$ makes the formula false.`, `付値 $${valTeX(fal[0])}$ は論理式を偽にします。`], ['The branch that follows this valuation never meets a contradiction, so it stays open when finished: not valid.', 'この付値に沿う枝は矛盾に出会わないので、完了しても開いたままです。妥当ではありません。']],
        };
      }
      if (form === 1) {
        const f = randProp(r), fal = falsifiers(f);
        return {
          q: [`How many of the 8 valuations of $p,q,r$ make $${tex(f)}$ false? (Each is described by an open branch of the finished tableau for its negation.)`, `$p,q,r$ の 8 通りの付値のうち、$${tex(f)}$ を偽にするものはいくつありますか。（それぞれは、否定から作った完了したタブローの開いた枝で記述されます。）`],
          a: { type: 'int', v: fal.length },
          hint: ['Find when the main implication or disjunction fails, and count the valuations in each case.', '主要な含意や選言が成り立たなくなる場合を見つけ、それぞれの付値を数えます。'],
          sol: fal.length ? [[`The falsifying valuations are ${fal.map((b) => `$${valTeX(b)}$`).join('; ')}.`, `偽にする付値は ${fal.map((b) => `$${valTeX(b)}$`).join('、')} です。`], [`That is ${fal.length}: the formula is not valid, and the tableau for its negation ends with open branches that describe them.`, `${fal.length} 個です。論理式は妥当ではなく、その否定のタブローは、これらを記述する開いた枝で終わります。`]]
            : [['Checking all 8 valuations, none makes the formula false.', '8 通りの付値をすべて調べると、論理式を偽にするものはありません。'], ['So the answer is 0: the formula is valid and its tableau closes.', 'したがって答えは 0 で、論理式は妥当であり、そのタブローは閉じます。']],
        };
      }
      const m = r.int(2, 5), extra = r.chance(0.5), v = extra ? 2 ** (m - 1) : 2 ** m;
      return {
        q: [`A branch starts with the ${m} formulas $p_i\\vee q_i$ ($i=1,\\dots,${m}$, all atoms distinct)${extra ? ' and the literal $\\neg p_1$' : ''}. After the $\\beta$-rule has been applied to each disjunction on every branch, how many open branches are there?`, `ある枝が ${m} 個の論理式 $p_i\\vee q_i$（$i=1,\\dots,${m}$、原子はすべて異なる）${extra ? 'とリテラル $\\neg p_1$ ' : ''}から始まります。すべての枝で各選言に $\\beta$ 規則を使ったあと、開いた枝はいくつありますか。`],
        a: { type: 'int', v },
        hint: ['Each $\\beta$ step doubles the number of branches. Then see which branches contain an atom and its negation.', '$\\beta$ の段階ごとに枝の数は 2 倍になります。そのあと、原子とその否定を含む枝を調べます。'],
        sol: [[`The ${m} splits produce $2^{${m}}=${2 ** m}$ branches, one for each choice of $p_i$ or $q_i$.`, `${m} 回の分岐で $2^{${m}}=${2 ** m}$ 本の枝ができ、各 $i$ で $p_i$ か $q_i$ を選ぶ一通りごとに一本です。`], [extra ? `The ${2 ** (m - 1)} branches that chose $p_1$ close against $\\neg p_1$; ${v} stay open.` : `Distinct atoms never clash, so all ${v} stay open: each describes a way to satisfy the formulas.`, extra ? `$p_1$ を選んだ ${2 ** (m - 1)} 本は $\\neg p_1$ と矛盾して閉じ、${v} 本が開いたまま残ります。` : `異なる原子は矛盾しないので、${v} 本すべてが開いたままです。どれも論理式を満たす一つの方法を表します。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const tpl = r.int(0, 4);
        let f, tname;
        if (tpl === 0) f = Imp(Ex('x', P('x')), All('x', P('x')));
        else if (tpl === 1) f = Imp(All('x', Or(P('x'), Qx('x'))), Or(All('x', P('x')), All('x', Qx('x'))));
        else if (tpl === 2) f = Imp(And(Ex('x', P('x')), Ex('x', Qx('x'))), Ex('x', And(P('x'), Qx('x'))));
        else if (tpl === 3) f = Imp(All('x', Imp(P('x'), Qx('x'))), All('x', Imp(Qx('x'), P('x'))));
        else {
          const lit = (t) => And(t & 1 ? P('x') : Not(P('x')), t & 2 ? Qx('x') : Not(Qx('x')));
          const miss = r.int(0, 3), have = [0, 1, 2, 3].filter((t) => t !== miss);
          f = Imp(And(And(Ex('x', lit(have[0])), Ex('x', lit(have[1]))), Ex('x', lit(have[2]))), Ex('x', lit(miss)));
        }
        const res = smallestCounter(f), types = [...new Set(res.M.dom.map(res.typ))];
        const tTeX = (t) => `${t & 1 ? 'P' : '\\neg P'},\\ ${t & 2 ? 'Q' : '\\neg Q'}`;
        tname = res.M.dom.map((i) => `(${tTeX(res.typ(i))})`).join(',\\ ');
        return {
          q: [`The sentence $${tex(f)}$ is not valid. What is the smallest number of elements in a countermodel?`, `文 $${tex(f)}$ は妥当ではありません。反例モデルの元の個数の最小値はいくつですか。`],
          a: { type: 'int', v: res.k },
          ...(tpl === 1 ? { set: { f: 4 } } : tpl === 2 ? { set: { f: 5 } } : {}),
          hint: ['Read off what the premise forces to exist and what the conclusion forbids; each element has one of four types for $P$ and $Q$.', '前提が存在を強いるものと、結論が禁じるものを読み取ります。各元は $P$ と $Q$ について 4 種類の型のどれかをもちます。'],
          sol: [res.k === 1 ? ['Domains are never empty, so no countermodel can be smaller than one element, and here one element already suffices.', '領域は決して空ではないので、反例モデルが 1 元より小さくなることはなく、ここでは 1 元ですでに十分です。']
            : [`No structure with fewer than ${res.k} elements falsifies it: checking each of the $${Array.from({ length: res.k - 1 }, (_, i) => `4^{${i + 1}}`).join('+')}$ structures on smaller domains, the sentence holds in all of them.`, `元が ${res.k} 個未満の構造はこれを偽にしません。より小さい領域上の $${Array.from({ length: res.k - 1 }, (_, i) => `4^{${i + 1}}`).join('+')}$ 個の構造をすべて調べると、どれでも文は成り立ちます。`], [`With ${res.k} element${res.k === 1 ? '' : 's'} of types $${tname}$ the premise is true and the conclusion false. ${types.length === res.k ? 'Each element plays its own role, which is what the open tableau branch, one constant per witness, also produces.' : ''}`, `型が $${tname}$ の ${res.k} 個の元では前提が真で結論が偽になります。${types.length === res.k ? '各元がそれぞれの役割を担っていて、証拠ごとに定数を一つ置くタブローの開いた枝もこれを生み出します。' : ''}`]],
        };
      }
      if (form === 1) {
        const u = r.int(2, 5);
        return {
          q: [`A finished open branch contains exactly ${u} universal formulas (of the forms $\\forall x\\,\\psi$ or $\\neg\\exists x\\,\\psi$), no existential ones, and its constants are $c_1,\\dots,c_m$. How many $\\gamma$-instances does it contain? Answer as a formula in $m$.`, `完了した開いた枝が、全称的な論理式（$\\forall x\\,\\psi$ または $\\neg\\exists x\\,\\psi$ の形）をちょうど ${u} 個含み、存在的な論理式は含まず、定数は $c_1,\\dots,c_m$ です。$\\gamma$ による具体化はいくつ含まれますか。$m$ の式で答えてください。`],
          a: { type: 'expr', v: `${u}*m`, vars: ['m'], dom: { m: [1, 6] }, lhs: ['$\\#=$', '$\\#=$'] },
          hint: ['A finished branch is closed under the $\\gamma$-rule: every universal formula has been instantiated at every constant.', '完了した枝は $\\gamma$ 規則について閉じています。どの全称的な論理式も、どの定数でも具体化されています。'],
          sol: [[`Each of the ${u} universal formulas must appear instantiated at each of the $m$ constants, and no rule creates new constants.`, `${u} 個の全称的な論理式のそれぞれが、$m$ 個の定数のそれぞれで具体化されていなければならず、新しい定数を作る規則はありません。`], [`So there are $${u}m$ instances. That is why the open branch describes a structure with domain $\\{c_1,\\dots,c_m\\}$: every universal statement has been checked at every element.`, `したがって具体化は $${u}m$ 個です。だからこそ開いた枝は領域 $\\{c_1,\\dots,c_m\\}$ の構造を記述します。どの全称的な主張も、どの元でも確かめられているからです。`]],
          set: { f: 4 },
        };
      }
      const opts = [
        ['If $\\varphi$ is valid, the tableau for $\\neg\\varphi$ closes after finitely many steps; if not, the search may run forever', '$\\varphi$ が妥当なら、$\\neg\\varphi$ のタブローは有限回の段階で閉じる。妥当でなければ、探索は永遠に続くことがある'],
        ['The procedure always halts with a yes or no answer', '手続きはいつも「はい」か「いいえ」の答えで停止する'],
        ['If $\\varphi$ is not valid, some branch is finished after finitely many steps', '$\\varphi$ が妥当でなければ、有限回の段階である枝が完了する'],
        ['If the search has run for a long time without closing, $\\varphi$ is not valid', '探索が長い間閉じなければ、$\\varphi$ は妥当ではない'],
      ];
      return {
        q: ['A fair tableau procedure is run on $\\neg\\varphi$ for a first-order sentence $\\varphi$. What do soundness and completeness guarantee?', '一階の文 $\\varphi$ について、公平なタブローの手続きを $\\neg\\varphi$ に対して実行します。健全性と完全性が保証するのはどれですか。'],
        a: { type: 'choice', opts, v: 0 },
        hint: ['Completeness turns a non-closing fair search into a model of $\\neg\\varphi$, but that model may be infinite.', '完全性は、閉じない公平な探索を $\\neg\\varphi$ のモデルに変えますが、そのモデルは無限かもしれません。'],
        sol: [['Completeness: if $\\varphi$ is valid, no branch can stay open forever, and by König\'s lemma the closed tableau is finite. Soundness: a closed tableau only exists for valid $\\varphi$.', '完全性：$\\varphi$ が妥当なら、どの枝も永遠に開いたままではいられず、ケーニヒの補題から閉じたタブローは有限です。健全性：閉じたタブローは妥当な $\\varphi$ に対してだけ存在します。'], ['For $\\forall y\\,\\exists x\\,R(x,y)\\to\\exists x\\,\\forall y\\,R(x,y)$ the search never finishes, although a two-element countermodel exists. By Church\'s theorem no procedure decides validity in general.', '$\\forall y\\,\\exists x\\,R(x,y)\\to\\exists x\\,\\forall y\\,R(x,y)$ では、2 元の反例モデルがあるのに探索が終わりません。チャーチの定理により、妥当性を一般に判定する手続きはありません。']],
        set: { f: 6 },
      };
    },
  ];
})();
