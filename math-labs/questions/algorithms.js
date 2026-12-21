'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, frac } = P.util;
  const total = (a, b, d, k) => { let s = a ** k; for (let j = 0; j < k; j++) s += a ** j * b ** ((k - j) * d); return s; };
  function edit(s, t, sub = 1) {
    const D = Array.from({ length: s.length + 1 }, (_, i) => Array.from({ length: t.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
    for (let i = 1; i <= s.length; i++) for (let j = 1; j <= t.length; j++) D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (s[i - 1] === t[j - 1] ? 0 : sub));
    return D[s.length][t.length];
  }
  function lcs(s, t) {
    const C = Array.from({ length: s.length + 1 }, () => Array(t.length + 1).fill(0));
    for (let i = 1; i <= s.length; i++) for (let j = 1; j <= t.length; j++) C[i][j] = s[i - 1] === t[j - 1] ? C[i - 1][j - 1] + 1 : Math.max(C[i - 1][j], C[i][j - 1]);
    return C[s.length][t.length];
  }
  const ITEMS = [[1, 1], [3, 4], [4, 5], [5, 7], [2, 3]];   // (weight, value), as in the experiment
  function knap(items, W) {
    let K = Array(W + 1).fill(0);
    for (const [w, v] of items) { const N = K.slice(); for (let c = w; c <= W; c++) N[c] = Math.max(K[c], K[c - w] + v); K = N; }
    return K[W];
  }
  function greedy(items, W) {
    const ord = items.map((it, i) => i).sort((p, q) => items[q][1] / items[q][0] - items[p][1] / items[p][0] || p - q);
    let cap = W, val = 0, took = []; for (const i of ord) if (items[i][0] <= cap) { cap -= items[i][0]; val += items[i][1]; took.push(i + 1); }
    return { val, took };
  }
  const H = (m) => { let h = 0; for (let k = 1; k <= m; k++) h += 1 / k; return h; };
  const word = (r, len, al = 'acgt') => Array.from({ length: len }, () => r.pick(al.split(''))).join('');
  const PAIRS = [['kitten', 'sitting'], ['sunday', 'saturday'], ['intention', 'execution'], ['algorithm', 'altruistic']];
  const itemList = '$(1,1),(3,4),(4,5),(5,7),(2,3)$';

  /* ---------------- 1. master theorem ---------------- */
  Q['algo-master'] = [
    (r) => {
      if (r.int(0, 1) === 0) {
        const a = r.int(2, 8), b = r.int(2, 4), e = Math.log(a) / Math.log(b);
        return {
          q: [`For $T(n) = ${a}\\,T(n/${b}) + n^d$, what is the critical exponent $\\log_{${b}} ${a}$? Give two decimals.`, `$T(n) = ${a}\\,T(n/${b}) + n^d$ の臨界指数 $\\log_{${b}} ${a}$ はいくらですか。小数第 2 位まで答えてください。`],
          a: { type: 'num', v: e, tol: 0.006 },
          hint: ['Use $\\log_b a = \\ln a / \\ln b$.', '$\\log_b a = \\ln a / \\ln b$ を使います。'],
          sol: [[`$\\log_{${b}} ${a} = \\ln ${a} / \\ln ${b} = ${n(Math.log(a), 4)} / ${n(Math.log(b), 4)} = ${n(e, 3)}$.`, `$\\log_{${b}} ${a} = \\ln ${a} / \\ln ${b} = ${n(Math.log(a), 4)} / ${n(Math.log(b), 4)} = ${n(e, 3)}$ です。`], [`The leaves number $n^{${n(e, 3)}}$, so any combine exponent $d$ below this leaves the running time at $\\Theta(n^{${n(e, 3)}})$.`, `葉は $n^{${n(e, 3)}}$ 個あるので、組み合わせの指数 $d$ がこれより小さければ実行時間は $\\Theta(n^{${n(e, 3)}})$ のままです。`]],
          set: { rec: 4, a, b },
        };
      }
      const a = r.int(2, 7), k = r.int(2, 5);
      return {
        q: [`The recursion tree of $T(n) = ${a}\\,T(n/2) + n$ with $n = 2^{${k}}$ ends in leaves of size $1$. How many leaves are there?`, `$n = 2^{${k}}$ のとき、$T(n) = ${a}\\,T(n/2) + n$ の再帰木は大きさ $1$ の葉で終わります。葉は何個ありますか。`],
        a: { type: 'int', v: a ** k },
        hint: ['Each row multiplies the number of subproblems by $a$; count the rows below the root.', '各段で部分問題の数は $a$ 倍になります。根の下の段数を数えます。'],
        sol: [[`Sizes halve on each row, so size $1$ is reached after $${k}$ rows.`, `大きさは段ごとに半分になるので、$${k}$ 段で大きさ $1$ になります。`], [`Row $${k}$ has $${a}^{${k}} = ${a ** k}$ subproblems, which is $n^{\\log_2 ${a}}$.`, `$${k}$ 段目には $${a}^{${k}} = ${a ** k}$ 個の部分問題があり、これは $n^{\\log_2 ${a}}$ です。`]],
        set: { rec: 4, a, b: 2, d: 1, k },
      };
    },
    (r) => {
      if (r.int(0, 1) === 0) {
        const kase = r.int(1, 3);
        let a, b, d;
        if (kase === 2) [a, b, d] = r.pick([[2, 2, 1], [4, 2, 2], [3, 3, 1], [4, 4, 1], [8, 2, 3], [2, 4, 0.5], [1, 3, 0]]);
        else for (;;) { a = r.int(1, 8); b = r.int(2, 4); d = r.pick([0, 0.5, 1, 1.5, 2, 2.5, 3]); const e = Math.log(a) / Math.log(b); if (kase === 1 ? e > d + 0.08 : d > e + 0.08) break; }
        const e = Math.log(a) / Math.log(b), dd = n(d), opts = [[`$\\Theta(n^{${dd}})$`, `$\\Theta(n^{${dd}})$`], [`$\\Theta(n^{${dd}}\\log n)$`, `$\\Theta(n^{${dd}}\\log n)$`], [`$\\Theta(n^{\\log_{${b}} ${a}})$`, `$\\Theta(n^{\\log_{${b}} ${a}})$`]];
        const v = kase === 2 ? 1 : kase === 1 ? 2 : 0;
        return {
          q: [`Which growth does $T(n) = ${a}\\,T(n/${b}) + n^{${dd}}$ have?`, `$T(n) = ${a}\\,T(n/${b}) + n^{${dd}}$ の増え方はどれですか。`],
          a: { type: 'choice', opts, v, fixed: true },
          hint: ['Compare $d$ with $\\log_b a$, or equivalently $r = a/b^d$ with $1$.', '$d$ と $\\log_b a$ を比べます。$r = a/b^d$ と $1$ を比べても同じです。'],
          sol: [[`$\\log_{${b}} ${a} = ${n(e, 3)}$ and $d = ${dd}$, so $r = ${a}/${b}^{${dd}} = ${n(a / b ** d, 3)}$.`, `$\\log_{${b}} ${a} = ${n(e, 3)}$、$d = ${dd}$ なので $r = ${a}/${b}^{${dd}} = ${n(a / b ** d, 3)}$ です。`], [kase === 1 ? 'Since $r > 1$ the row costs grow geometrically toward the leaves, and the leaves dominate.' : kase === 3 ? 'Since $r < 1$ the row costs shrink geometrically away from the root, and the root dominates.' : 'Since $r = 1$ every row costs $n^d$, and there are about $\\log_b n$ rows.', kase === 1 ? '$r > 1$ なので段の費用は葉に向かって等比的に増え、葉が支配的です。' : kase === 3 ? '$r < 1$ なので段の費用は根から離れるにつれ等比的に減り、根が支配的です。' : '$r = 1$ なのでどの段も $n^d$ で、段はおよそ $\\log_b n$ 個あります。']],
          set: { rec: 4, a, b, d },
        };
      }
      const a = r.int(1, 4), b = r.int(2, 3), d = r.int(0, 2), k = r.int(2, b === 2 ? 4 : 3), v = total(a, b, d, k);
      const rows = Array.from({ length: k }, (_, j) => a ** j * b ** ((k - j) * d));
      return {
        q: [`With $T(1) = 1$, compute $T(${b ** k})$ exactly for $T(n) = ${a}\\,T(n/${b}) + n^{${d}}$.`, `$T(1) = 1$ として、$T(n) = ${a}\\,T(n/${b}) + n^{${d}}$ の $T(${b ** k})$ を厳密に求めてください。`],
        a: { type: 'int', v },
        hint: ['Add the work row by row: row $j$ costs $a^j (n/b^j)^d$, and the leaves cost $a^k$.', '段ごとに仕事量を足します。$j$ 段目は $a^j (n/b^j)^d$、葉は $a^k$ です。'],
        sol: [[`$n = ${b}^{${k}}$, so the rows above the leaves cost ${rows.map((w) => `$${w}$`).join(', ')}.`, `$n = ${b}^{${k}}$ なので、葉より上の段の費用は ${rows.map((w) => `$${w}$`).join('、')} です。`], [`The $${a}^{${k}} = ${a ** k}$ leaves add $${a ** k}$, for a total of $${v}$.`, `$${a}^{${k}} = ${a ** k}$ 個の葉が $${a ** k}$ を加え、合計は $${v}$ です。`]],
        set: { rec: 4, a, b, d, k },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.pick([3, 4, 5, 6]);
        return {
          q: [`Find a closed form for $T(2^k)$ when $T(n) = ${a}\\,T(n/2) + n$ and $T(1) = 1$.`, `$T(n) = ${a}\\,T(n/2) + n$、$T(1) = 1$ のとき、$T(2^k)$ の閉じた式を求めてください。`],
          a: { type: 'expr', v: `(${a}^(k+1)-2^(k+1))/(${a}-2)`, vars: ['k'], lhs: ['$T(2^k) =$', '$T(2^k) =$'] },
          hint: ['Row $j$ costs $a^j 2^{k-j}$, a geometric series with ratio $a/2$; include the leaves as the last term.', '$j$ 段目は $a^j 2^{k-j}$ で、比 $a/2$ の等比数列です。葉を最後の項として含めます。'],
          sol: [[`$T(2^k) = \\sum_{j=0}^{k} ${a}^j 2^{k-j}$, since the leaves cost $${a}^k = ${a}^k 2^0$.`, `葉の費用は $${a}^k = ${a}^k 2^0$ なので、$T(2^k) = \\sum_{j=0}^{k} ${a}^j 2^{k-j}$ です。`], [`Summing the geometric series: $2^k\\,\\frac{(${a}/2)^{k+1}-1}{${a}/2-1}$ $= \\frac{${a}^{k+1}-2^{k+1}}{${a - 2}}$.`, `等比級数を足すと $2^k\\,\\frac{(${a}/2)^{k+1}-1}{${a}/2-1}$ $= \\frac{${a}^{k+1}-2^{k+1}}{${a - 2}}$ です。`], [`The leading term $${a}^{k+1}/${a - 2}$ is a constant times $n^{\\log_2 ${a}}$: the leaves dominate.`, `主要項 $${a}^{k+1}/${a - 2}$ は $n^{\\log_2 ${a}}$ の定数倍で、葉が支配的です。`]],
          set: { rec: 4, a, b: 2, d: 1, k: 6 },
        };
      }
      if (form === 1) {
        const b = r.pick([2, 3]), e = r.pick(b === 2 ? [2.5, 2.6, 2.7, 2.81] : [2.3, 2.5, 2.7]), lim = b ** e, a = Math.ceil(lim - 1e-12) - 1;
        return {
          q: [`A matrix algorithm cuts $n \\times n$ matrices into $${b} \\times ${b}$ blocks and recurses on $a$ block products, plus $O(n^2)$ additions. What is the largest $a$ for which it runs in $O(n^{${e}})$ or better?`, `ある行列の算法は $n \\times n$ 行列を $${b} \\times ${b}$ のブロックに分け、$a$ 個のブロックの積と $O(n^2)$ の足し算で再帰します。$O(n^{${e}})$ 以下で動くような最大の $a$ はいくつですか。`],
          a: { type: 'int', v: a },
          hint: ['If $\\log_b a > 2$ the leaves dominate and the exponent is $\\log_b a$.', '$\\log_b a > 2$ なら葉が支配的で、指数は $\\log_b a$ です。'],
          sol: [[`The recurrence is $T(n) = a\\,T(n/${b}) + n^2$, so for $a > ${b * b}$ the time is $\\Theta(n^{\\log_{${b}} a})$.`, `漸化式は $T(n) = a\\,T(n/${b}) + n^2$ なので、$a > ${b * b}$ なら時間は $\\Theta(n^{\\log_{${b}} a})$ です。`], [`$\\log_{${b}} a \\le ${e}$ means $a \\le ${b}^{${e}} = ${n(lim, 3)}$, so the largest integer is $${a}$, with exponent $${n(Math.log(a) / Math.log(b), 3)}$.`, `$\\log_{${b}} a \\le ${e}$ は $a \\le ${b}^{${e}} = ${n(lim, 3)}$ を意味するので、最大の整数は $${a}$ で、指数は $${n(Math.log(a) / Math.log(b), 3)}$ です。`]],
          set: a <= 8 ? { rec: 4, a, b, d: 2 } : { rec: 4, b, d: 2 },
        };
      }
      const a = r.int(2, 8), b = r.int(2, 4), dstar = Math.log(a) / Math.log(b);
      return {
        q: [`For $T(n) = ${a}\\,T(n/${b}) + n^d$, which exponent $d$ makes every row of the recursion tree cost the same? Give two decimals.`, `$T(n) = ${a}\\,T(n/${b}) + n^d$ で、再帰木のどの段の費用も等しくなる指数 $d$ はいくらですか。小数第 2 位まで答えてください。`],
        a: { type: 'num', v: dstar, tol: 0.006 },
        hint: ['Row $j$ costs $n^d (a/b^d)^j$.', '$j$ 段目の費用は $n^d (a/b^d)^j$ です。'],
        sol: [[`Equal rows need $a/b^d = 1$, that is $b^d = a$.`, `段が等しいには $a/b^d = 1$、つまり $b^d = a$ が必要です。`], [`So $d = \\log_{${b}} ${a} = ${n(dstar, 3)}$, and then $T(n) = \\Theta(n^{${n(dstar, 3)}}\\log n)$: the boundary between the two other cases.`, `よって $d = \\log_{${b}} ${a} = ${n(dstar, 3)}$ で、このとき $T(n) = \\Theta(n^{${n(dstar, 3)}}\\log n)$ です。ほかの二つの場合の境目です。`]],
        set: { rec: 4, a, b },
      };
    },
  ];

  /* ---------------- 2. dynamic programming ---------------- */
  Q['algo-dp'] = [
    (r) => {
      if (r.int(0, 1) === 0) {
        const dg = r.int(1, 5), up = dg + r.int(-1, 1), lf = dg + r.int(-1, 1), same = r.chance(0.4), s = r.pick(['a', 'c', 'g', 't']), t = same ? s : r.pick(['a', 'c', 'g', 't'].filter((x) => x !== s));
        const v = Math.min(up + 1, lf + 1, dg + (same ? 0 : 1));
        return {
          q: [`In an edit-distance table, the cell's diagonal neighbor holds $${dg}$, the cell above $${up}$ and the cell to the left $${lf}$. The row letter is ${s} and the column letter is ${t}. With unit costs, what goes in the cell?`, `編集距離の表で、セルの斜め上の隣は $${dg}$、上は $${up}$、左は $${lf}$ です。行の文字は ${s}、列の文字は ${t} です。費用がすべて 1 のとき、このセルに入る値はいくつですか。`],
          a: { type: 'int', v },
          hint: ['Take the minimum of delete (above $+1$), insert (left $+1$) and the diagonal plus $0$ or $1$.', '削除（上 $+1$）、挿入（左 $+1$）、斜め上に $0$ か $1$ を足したもの、の最小値を取ります。'],
          sol: [[`The letters ${same ? 'agree, so the diagonal costs $' + dg + ' + 0$' : 'differ, so the diagonal costs $' + dg + ' + 1$'}; delete gives $${up + 1}$ and insert $${lf + 1}$.`, `文字は${same ? '一致するので、斜めは $' + dg + ' + 0$' : '異なるので、斜めは $' + dg + ' + 1$'} です。削除は $${up + 1}$、挿入は $${lf + 1}$ です。`], [`The minimum is $${v}$, the cheapest way to finish this prefix pair.`, `最小値は $${v}$ で、この接頭辞の組を仕上げる最も安い方法です。`]],
        };
      }
      const A = r.int(3, 12), B = r.int(0, A), w = r.int(1, 5), val = r.int(1, 8), v = Math.max(A, B + val);
      return {
        q: [`In a knapsack table, $K_{i-1,c} = ${A}$ and $K_{i-1,c-w_i} = ${B}$, and item $i$ has weight $${w}$ and value $${val}$. What is $K_{i,c}$?`, `ナップサックの表で $K_{i-1,c} = ${A}$、$K_{i-1,c-w_i} = ${B}$ で、品物 $i$ の重さは $${w}$、価値は $${val}$ です。$K_{i,c}$ はいくつですか。`],
        a: { type: 'int', v },
        hint: ['Either skip item $i$ or take it and add its value to the entry $w_i$ columns to the left.', '品物 $i$ を入れないか、入れて $w_i$ 列左の値にその価値を足すかです。'],
        sol: [[`Skip: $${A}$. Take: $${B} + ${val} = ${B + val}$.`, `入れない：$${A}$。入れる：$${B} + ${val} = ${B + val}$。`], [`$K_{i,c} = \\max(${A}, ${B + val}) = ${v}$, so item $i$ is ${B + val > A ? 'taken' : 'left out'} at this capacity.`, `$K_{i,c} = \\max(${A}, ${B + val}) = ${v}$ なので、この容量では品物 $i$ を${B + val > A ? '入れます' : '入れません'}。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const s = word(r, r.int(3, 5)), t = word(r, r.int(3, 5)), v = edit(s, t);
        return {
          q: [`What is the edit distance (unit costs for insertion, deletion and substitution) from ${s} to ${t}?`, `${s} から ${t} への編集距離（挿入、削除、置換の費用はすべて 1）はいくつですか。`],
          a: { type: 'int', v },
          hint: ['Fill the $(m+1) \\times (n+1)$ table row by row; the first row and column are $0, 1, 2, \\dots$', '$(m+1) \\times (n+1)$ の表を行ごとに埋めます。最初の行と列は $0, 1, 2, \\dots$ です。'],
          sol: [[`The table has $${s.length + 1} \\times ${t.length + 1}$ cells, each the minimum of three neighbors plus the cost of one step.`, `表は $${s.length + 1} \\times ${t.length + 1}$ セルで、どれも三つの隣に一手の費用を足したものの最小値です。`], [`The corner holds $${v}$; the lengths differ by $${Math.abs(s.length - t.length)}$, so at least that many insertions or deletions are needed, and the rest are substitutions.`, `角には $${v}$ が入ります。長さの差は $${Math.abs(s.length - t.length)}$ なので少なくともその数の挿入か削除が要り、残りは置換です。`]],
        };
      }
      if (form === 1) {
        const k = r.int(0, 3), [s, t] = PAIRS[k], v = edit(s, t);
        return {
          q: [`What is the Levenshtein distance from ${s} to ${t}?`, `${s} から ${t} へのレーベンシュタイン距離はいくつですか。`],
          a: { type: 'int', v },
          hint: ['Line up the common letters first; every other letter needs one edit.', 'まず共通の文字をそろえます。ほかの文字はそれぞれ一手の編集が要ります。'],
          sol: [[`The table for ${s} and ${t} has $${(s.length + 1) * (t.length + 1)}$ cells; its corner holds $${v}$.`, `${s} と ${t} の表は $${(s.length + 1) * (t.length + 1)}$ セルで、角には $${v}$ が入ります。`], [`An optimal alignment keeps the longest run of matching letters in order and spends $${v}$ edits on the rest.`, `最適な整列は一致する文字をできるだけ多く順に残し、残りに $${v}$ 回の編集を使います。`]],
          set: { mode: 0, pair: k, sub: 0 },
        };
      }
      const W = r.int(2, 14), v = knap(ITEMS, W);
      return {
        q: [`Items (weight, value) ${itemList}. What is the largest total value that fits in capacity $W = ${W}$, each item used at most once?`, `品物（重さ、価値）${itemList} があります。各品物を高々一回使うとき、容量 $W = ${W}$ に収まる価値の合計の最大値はいくつですか。`],
        a: { type: 'int', v },
        hint: ['Fill $K_{i,w}$ row by row, or try the combinations of the heavier valuable items first.', '$K_{i,w}$ を行ごとに埋めるか、重くて価値の高い品物の組合せから試します。'],
        sol: [[`The table has $6 \\times ${W + 1}$ cells; each compares leaving item $i$ out with taking it.`, `表は $6 \\times ${W + 1}$ セルで、各セルで品物 $i$ を入れない場合と入れる場合を比べます。`], [`The last cell is $K_{5,${W}} = ${v}$.`, `最後のセルは $K_{5,${W}} = ${v}$ です。`]],
        set: { mode: 1, cap: W },
      };
    },
    (r) => {
      if (r.int(0, 1) === 0) {
        const s = word(r, r.int(4, 6)), t = word(r, r.int(4, 6)), l = lcs(s, t), v = edit(s, t, 2);
        return {
          q: [`If a substitution costs $2$ (insertions and deletions cost $1$), what is the edit distance from ${s} to ${t}?`, `置換の費用が $2$（挿入と削除は $1$）のとき、${s} から ${t} への編集距離はいくつですか。`],
          a: { type: 'int', v },
          hint: ['A substitution now costs as much as a deletion plus an insertion, so only the longest common subsequence survives.', '置換の費用が削除と挿入の組と同じになるので、残るのは最長共通部分列だけです。'],
          sol: [[`The longest common subsequence of ${s} and ${t} has length $${l}$.`, `${s} と ${t} の最長共通部分列の長さは $${l}$ です。`], [`Every other letter is deleted or inserted: $${s.length} + ${t.length} - 2 \\cdot ${l} = ${v}$.`, `ほかの文字はすべて削除か挿入です。$${s.length} + ${t.length} - 2 \\cdot ${l} = ${v}$ です。`]],
        };
      }
      const W = r.int(4, 14), v = knap(ITEMS, W), g = greedy(ITEMS, W);
      return {
        q: [`Items (weight, value) ${itemList}, capacity $W = ${W}$. A greedy rule takes items in order of value per unit weight while they fit. How much value does it lose compared with the optimum?`, `品物（重さ、価値）${itemList}、容量 $W = ${W}$ です。重さあたりの価値の高い順に、入る限り品物を取る貪欲な規則は、最適解に比べて価値をいくら失いますか。`],
        a: { type: 'int', v: v - g.val },
        hint: ['The ratios are $1, 1.33, 1.25, 1.4, 1.5$. Run the greedy rule, then compare with the table.', '比は $1, 1.33, 1.25, 1.4, 1.5$ です。貪欲な規則を実行し、表と比べます。'],
        sol: [[`Greedy takes items $${g.took.join(', ')}$ for value $${g.val}$.`, `貪欲法は品物 $${g.took.join(', ')}$ を取り、価値は $${g.val}$ です。`], [`The table gives $K_{5,${W}} = ${v}$, so the loss is $${v} - ${g.val} = ${v - g.val}$${v > g.val ? ': a high-ratio item can leave a gap no remaining item fills' : ': here the greedy choice happens to be optimal'}.`, `表は $K_{5,${W}} = ${v}$ を与えるので、損失は $${v} - ${g.val} = ${v - g.val}$ です${v > g.val ? '。比の高い品物が、残りの品物では埋まらないすき間を残すことがあります' : '。この場合は貪欲な選び方がたまたま最適です'}。`]],
        set: { mode: 1, cap: W },
      };
    },
  ];

  /* ---------------- 3. randomized quicksort ---------------- */
  Q['algo-quicksort'] = [
    (r) => {
      const m = r.int(5, 200);
      if (r.int(0, 1) === 0) return {
        q: [`How many key comparisons does quicksort make to partition $${m}$ keys around one pivot?`, `$${m}$ 個のキーを一つの軸で分割するとき、クイックソートはキーの比較を何回行いますか。`],
        a: { type: 'int', v: m - 1 },
        hint: ['Every key except the pivot is compared with the pivot once.', '軸以外のキーがそれぞれ一回ずつ軸と比べられます。'],
        sol: [[`The other $${m} - 1$ keys are each compared with the pivot once.`, `軸以外の $${m} - 1$ 個のキーがそれぞれ一回ずつ軸と比べられます。`], [`So a partition costs $${m - 1}$ comparisons, linear in its size.`, `よって分割には $${m - 1}$ 回の比較がかかり、大きさについて線形です。`]],
        set: { n: Math.max(4, Math.min(256, m)) },
      };
      return {
        q: [`Quicksort always picks the first key as pivot. How many comparisons does it make on an already sorted list of $${m}$ keys?`, `いつも先頭のキーを軸にするクイックソートは、整列済みの $${m}$ 個のキーのリストで何回比較しますか。`],
        a: { type: 'int', v: (m * (m - 1)) / 2 },
        hint: ['Each partition splits off only the pivot itself.', '各分割では軸そのものしか切り離されません。'],
        sol: [[`The parts have sizes $0$ and $m - 1$ every time, so the partitions cost $(m-1) + (m-2) + \\dots + 1$.`, `部分の大きさは毎回 $0$ と $m - 1$ なので、分割の費用は $(m-1) + (m-2) + \\dots + 1$ です。`], [`That is $${m}\\cdot${m - 1}/2 = ${(m * (m - 1)) / 2}$, quadratic.`, `これは $${m}\\cdot${m - 1}/2 = ${(m * (m - 1)) / 2}$ で、2 乗のオーダーです。`]],
        set: { n: Math.max(4, Math.min(256, m)), input: 1, pivot: 1 },
      };
    },
    (r) => {
      if (r.int(0, 1) === 0) {
        const m = r.int(4, 14), h = H(m), v = 2 * (m + 1) * h - 4 * m;
        return {
          q: [`What is the expected number of comparisons of randomized quicksort on $n = ${m}$ distinct keys? Give two decimals.`, `相異なる $n = ${m}$ 個のキーに対する乱択クイックソートの比較回数の期待値はいくらですか。小数第 2 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.006 },
          hint: ['Use $C_n = 2(n+1)H_n - 4n$ with the harmonic number $H_n = 1 + \\tfrac12 + \\dots + \\tfrac1n$.', '調和数 $H_n = 1 + \\tfrac12 + \\dots + \\tfrac1n$ を使って $C_n = 2(n+1)H_n - 4n$ を計算します。'],
          sol: [[`$H_{${m}} = ${n(h, 5)}$.`, `$H_{${m}} = ${n(h, 5)}$ です。`], [`$C_{${m}} = 2 \\cdot ${m + 1} \\cdot ${n(h, 5)} - ${4 * m} = ${n(v, 3)}$, against a worst case of $${(m * (m - 1)) / 2}$.`, `$C_{${m}} = 2 \\cdot ${m + 1} \\cdot ${n(h, 5)} - ${4 * m} = ${n(v, 3)}$ で、最悪の場合は $${(m * (m - 1)) / 2}$ です。`]],
          set: { n: m },
        };
      }
      const i = r.int(1, 30), j = i + r.int(1, 20), v = 2 / (j - i + 1);
      return {
        q: [`In randomized quicksort, what is the probability that the keys of rank $${i}$ and $${j}$ are ever compared?`, `乱択クイックソートで、順位 $${i}$ と $${j}$ のキーが比べられる確率はいくらですか。`],
        a: { type: 'num', v, show: frac(2, j - i + 1) },
        hint: ['They meet only if one of them is the first pivot chosen among ranks $i$ to $j$.', '順位 $i$ から $j$ のキーの中で最初に軸に選ばれるのがどちらかであるときだけ、二つは出会います。'],
        sol: [[`The block from rank $${i}$ to $${j}$ has $${j - i + 1}$ keys, each equally likely to be its first pivot.`, `順位 $${i}$ から $${j}$ のブロックには $${j - i + 1}$ 個のキーがあり、どれも等しい確率で最初の軸になります。`], [`Two of them work, so the probability is $2/${j - i + 1} = ${n(v, 4)}$; summing this over all pairs gives the expected count.`, `そのうち二つが条件を満たすので、確率は $2/${j - i + 1} = ${n(v, 4)}$ です。これをすべての組について足すと期待値が得られます。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.int(6, 40), v = 2 * (H(m) - 1);
        return {
          q: [`In randomized quicksort on $${m}$ keys, how many comparisons involve the smallest key, on average? Give two decimals.`, `$${m}$ 個のキーに対する乱択クイックソートで、最小のキーが関わる比較は平均して何回ですか。小数第 2 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.006 },
          hint: ['Rank $1$ meets rank $j$ only if one of the two is the first pivot chosen among ranks $1$ to $j$.', '順位 $1$ と順位 $j$ が出会うのは、順位 $1$ から $j$ の中で最初に選ばれる軸がそのどちらかであるときだけです。'],
          sol: [[`The smallest key meets rank $j$ with probability $2/j$.`, `最小のキーが順位 $j$ のキーと出会う確率は $2/j$ です。`], [`$\\sum_{j=2}^{${m}} 2/j = 2(H_{${m}} - 1) = ${n(v, 3)}$: only logarithmically many, because a random pivot usually falls far from the minimum.`, `$\\sum_{j=2}^{${m}} 2/j = 2(H_{${m}} - 1) = ${n(v, 3)}$ です。無作為な軸はふつう最小値から遠くに落ちるので、対数的な回数しかありません。`]],
        };
      }
      if (form === 1) {
        const m = r.int(8, 40), k = r.int(2, m - 1), v = 2 * (H(k) + H(m - k + 1) - 2);
        return {
          q: [`In randomized quicksort on $${m}$ keys, how many comparisons involve the key of rank $${k}$, on average? Give two decimals.`, `$${m}$ 個のキーに対する乱択クイックソートで、順位 $${k}$ のキーが関わる比較は平均して何回ですか。小数第 2 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.006 },
          hint: ['Sum $2/(|j-k|+1)$ over the other ranks, separately below and above $k$.', 'ほかの順位について $2/(|j-k|+1)$ を、$k$ より下と上に分けて足します。'],
          sol: [[`Below: $\\sum_{d=2}^{${k}} 2/d = 2(H_{${k}} - 1)$. Above: $\\sum_{d=2}^{${m - k + 1}} 2/d = 2(H_{${m - k + 1}} - 1)$.`, `下側：$\\sum_{d=2}^{${k}} 2/d = 2(H_{${k}} - 1)$。上側：$\\sum_{d=2}^{${m - k + 1}} 2/d = 2(H_{${m - k + 1}} - 1)$。`], [`Total $2(H_{${k}} + H_{${m - k + 1}} - 2) = ${n(v, 3)}$; middle keys take part in the most comparisons.`, `合計は $2(H_{${k}} + H_{${m - k + 1}} - 2) = ${n(v, 3)}$ です。真ん中のキーほど多くの比較に関わります。`]],
        };
      }
      const e = r.int(4, 7), m = 10 ** e, h = Math.log(m) + 0.5772156649 + 1 / (2 * m), v = 2 * (m + 1) * h - 4 * m;
      return {
        q: [`Using $C_n = 2(n+1)H_n - 4n$ and $H_n \\approx \\ln n + 0.5772$, estimate the expected comparisons of randomized quicksort for $n = 10^{${e}}$, then divide by $n\\log_2 n$. What ratio do you get?`, `$C_n = 2(n+1)H_n - 4n$ と $H_n \\approx \\ln n + 0.5772$ を使って $n = 10^{${e}}$ での乱択クイックソートの比較回数の期待値を見積もり、$n\\log_2 n$ で割ってください。比はいくらですか。`],
        a: { type: 'num', v: v / (m * Math.log2(m)) },
        hint: ['The ratio tends to $2\\ln 2 \\approx 1.386$, but the $-4n$ term still matters at these sizes.', '比は $2\\ln 2 \\approx 1.386$ に近づきますが、この大きさでは $-4n$ の項がまだ効きます。'],
        sol: [[`$H_n \\approx ${n(h, 4)}$, so $C_n \\approx ${n(v / 1e6, 4)} \\times 10^6$.`, `$H_n \\approx ${n(h, 4)}$ なので $C_n \\approx ${n(v / 1e6, 4)} \\times 10^6$ です。`], [`$n\\log_2 n = ${n(m * Math.log2(m) / 1e6, 4)} \\times 10^6$, giving the ratio $${n(v / (m * Math.log2(m)), 4)}$.`, `$n\\log_2 n = ${n(m * Math.log2(m) / 1e6, 4)} \\times 10^6$ で、比は $${n(v / (m * Math.log2(m)), 4)}$ です。`], ['As $n \\to \\infty$ it climbs slowly to $2\\ln 2 \\approx 1.386$: quicksort uses about 39 percent more comparisons than the information bound.', '$n \\to \\infty$ でゆっくり $2\\ln 2 \\approx 1.386$ に近づきます。クイックソートは情報量の下界より約 39 パーセント多く比較します。']],
      };
    },
  ];
})();
