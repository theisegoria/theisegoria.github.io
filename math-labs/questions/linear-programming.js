'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
  // the product-mix polytope of the experiment and its ten vertices
  const VERTS = [[0, 0, 0], [5, 0, 0], [5, 0, 1], [1, 0, 5], [0, 0, 5], [0, 8, 0], [0, 6, 2], [2, 6, 0], [4, 2, 2], [2, 2, 4]];
  const vtx = (x) => `(${x.join(',\\,')})`;
  // pipes network of the experiment: s a b e c d t = 0..6, capacity of c->t variable
  const PIPES = (cap) => [[0, 1, 10], [0, 2, 8], [1, 4, 6], [1, 3, 5], [2, 3, 4], [2, 5, 7], [3, 4, 3], [3, 5, 5], [4, 6, cap], [5, 6, 8]];
  const NAMES = ['s', 'a', 'b', 'e', 'c', 'd', 't'];
  const cutCap = (E, S) => E.filter((e) => S.has(e[0]) && !S.has(e[1])).reduce((a, e) => a + e[2], 0);
  function minCut(E, nIn) {   // nodes 0 = s, nIn + 1 = t, inner 1..nIn; brute force over all cuts
    let best = Infinity, arg = null;
    for (let mask = 0; mask < 1 << nIn; mask++) { const S = new Set([0]); for (let i = 0; i < nIn; i++) if (mask & (1 << i)) S.add(i + 1); const c = cutCap(E, S); if (c < best) { best = c; arg = S; } }
    return { value: best, S: arg };
  }
  // maximum bipartite matching by augmenting paths (Kuhn)
  function matching(adj, nJ) {
    const mt = Array(nJ).fill(-1);
    const tryK = (u, seen) => { for (const j of adj[u]) { if (seen[j]) continue; seen[j] = true; if (mt[j] < 0 || tryK(mt[j], seen)) { mt[j] = u; return true; } } return false; };
    let size = 0; for (let u = 0; u < adj.length; u++) if (tryK(u, Array(nJ).fill(false))) size++;
    return size;
  }
  const listW = (adj) => adj.map((js, i) => `W_${i + 1}\\!:\\{${js.map((j) => `J_${j + 1}`).join(',')}\\}`).join(',\\ ');

  /* ---------------- 1. the simplex method ---------------- */
  Q['lp-simplex'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const c = [r.int(1, 3), r.int(1, 3), r.int(1, 3)], x = r.pick(VERTS), z = dot(c, x);
        return {
          q: [`On the product-mix polytope, what is the objective $z = ${c[0]}x_1 + ${c[1]}x_2 + ${c[2]}x_3$ at the vertex $${vtx(x)}$?`, `生産計画の多面体の頂点 $${vtx(x)}$ で、目的関数 $z = ${c[0]}x_1 + ${c[1]}x_2 + ${c[2]}x_3$ の値はいくらですか。`],
          a: { type: 'num', v: z, tol: 1e-6 },
          hint: ['Substitute the coordinates into $c^{\\mathsf T}x$.', '座標を $c^{\\mathsf T}x$ に代入します。'],
          sol: [[`$z = ${c[0]}\\cdot${x[0]} + ${c[1]}\\cdot${x[1]} + ${c[2]}\\cdot${x[2]} = ${z}$.`, `$z = ${c[0]}\\cdot${x[0]} + ${c[1]}\\cdot${x[1]} + ${c[2]}\\cdot${x[2]} = ${z}$ です。`], ['The simplex method compares such values only between neighboring vertices, never all of them.', '単体法はこのような値を隣り合う頂点のあいだでしか比べず、すべての頂点を比べることはしません。']],
          set: { poly: 0, cx: c[0], cy: c[1], cz: c[2] },
        };
      }
      const nv = r.int(2, 6), m = r.int(2, 7);
      return {
        q: [`A linear program has $${nv}$ variables and $${m}$ inequality constraints $Ax \\le b$, each given a slack variable. How many variables are basic (allowed to be nonzero) at a basic feasible solution?`, `変数 $${nv}$ 個、不等式制約 $Ax \\le b$ が $${m}$ 本の線形計画問題で、制約ごとにスラック変数を加えます。基底実行可能解で基底変数（0 でなくてよい変数）は何個ですか。`],
        a: { type: 'int', v: m },
        hint: ['Count the equations of $Ax + s = b$.', '$Ax + s = b$ の方程式の本数を数えます。'],
        sol: [[`There are $${nv} + ${m} = ${nv + m}$ unknowns and $${m}$ equations.`, `未知数は $${nv} + ${m} = ${nv + m}$ 個、方程式は $${m}$ 本です。`], [`Setting the $${nv}$ nonbasic variables to zero leaves $${m}$ basic variables determined by the equations; geometrically, $${nv}$ constraints are tight at a vertex in $\\mathbb R^{${nv}}$.`, `$${nv}$ 個の非基底変数を 0 にすると、方程式で決まる $${m}$ 個の基底変数が残ります。幾何的には、$\\mathbb R^{${nv}}$ の頂点では $${nv}$ 本の制約が等号になります。`]],
      };
    },
    (r) => {
      const m = r.int(3, 5);
      let col, rhs;
      for (;;) { col = Array.from({ length: m }, () => r.int(-2, 4)); rhs = Array.from({ length: m }, () => r.int(2, 18)); if (col.filter((q) => q > 0).length >= 2) break; }
      const ratios = col.map((a, i) => (a > 0 ? rhs[i] / a : Infinity)), t = Math.min(...ratios), row = ratios.indexOf(t) + 1;
      const tb = (w) => `\\begin{array}{c|${'c'.repeat(m)}} \\text{${w}} & ${col.map((_, i) => i + 1).join(' & ')} \\\\ \\hline \\hat a_{ij} & ${col.join(' & ')} \\\\ \\hat b_i & ${rhs.join(' & ')} \\end{array}`, tbl = tb('row'), tblJ = tb('行');
      const form = r.int(0, 1);
      return {
        q: form === 0 ? [`The entering variable's column and the right-hand sides are $${tbl}$. How far can the entering variable be raised (the ratio test value $t^*$)?`, `入る変数の列と右辺は $${tblJ}$ です。入る変数はどこまで増やせますか（比の判定の値 $t^*$）。`] : [`The entering variable's column and the right-hand sides are $${tbl}$. Which row leaves the basis? If two tie, give the first.`, `入る変数の列と右辺は $${tblJ}$ です。どの行の変数が基底から出ますか。同点なら先の行を答えてください。`],
        a: form === 0 ? { type: 'num', v: t, tol: 0.006 } : { type: 'int', v: row },
        hint: ['Only rows with $\\hat a_{ij} > 0$ limit the step; take the smallest $\\hat b_i/\\hat a_{ij}$.', '$\\hat a_{ij} > 0$ の行だけが歩幅を制限します。$\\hat b_i/\\hat a_{ij}$ の最小を取ります。'],
        sol: [[`Ratios: ${col.map((a, i) => (a > 0 ? `$${rhs[i]}/${a} = ${n(rhs[i] / a, 3)}$` : `row ${i + 1} none`)).join(', ')}.`, `比：${col.map((a, i) => (a > 0 ? `$${rhs[i]}/${a} = ${n(rhs[i] / a, 3)}$` : `行 ${i + 1} はなし`)).join('、')}。`], [`The minimum is $t^* = ${n(t, 4)}$ in row $${row}$: that basic variable hits zero first and leaves, and moving further would make it negative.`, `最小は行 $${row}$ の $t^* = ${n(t, 4)}$ です。その基底変数が最初に 0 になって出ていき、それ以上進むと負になります。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const nd = r.int(3, 10);
        return {
          q: [`On the Klee–Minty cube in $\\mathbb R^{${nd}}$, starting from the origin, how many pivots does the largest-coefficient (Dantzig) rule make?`, `$\\mathbb R^{${nd}}$ のクレー・ミンティの立方体で、原点から出発すると、最大係数（ダンツィク）の規則は何回ピボットしますか。`],
          a: { type: 'int', v: 2 ** nd - 1 },
          hint: ['It visits every vertex of a cube exactly once.', '立方体のすべての頂点をちょうど一度ずつ訪れます。'],
          sol: [[`The cube has $2^{${nd}} = ${2 ** nd}$ vertices and the rule visits all of them.`, `立方体の頂点は $2^{${nd}} = ${2 ** nd}$ 個で、規則はそのすべてを訪れます。`], [`That is $2^{${nd}} - 1 = ${2 ** nd - 1}$ pivots, exponential in the dimension, though the polytope has only $2\\cdot${nd}$ facets.`, `ピボットは $2^{${nd}} - 1 = ${2 ** nd - 1}$ 回で、次元について指数的です。多面体の面は $2\\cdot${nd}$ 枚しかないのにです。`]],
          set: { poly: 1, rule: 0 },
        };
      }
      if (form === 1) {
        const a = r.int(6, 12), p = r.int(2, a - 2), q = r.int(2, a - 2), c1 = r.int(1, 6), c2 = r.int(1, 6);
        const V = [[0, 0], [p, 0], [0, q], [p, Math.min(q, a - p)], [Math.min(p, a - q), q]].filter((x) => x[0] + x[1] <= a && x[0] <= p && x[1] <= q);
        const best = Math.max(...V.map((x) => c1 * x[0] + c2 * x[1])), arg = V.find((x) => c1 * x[0] + c2 * x[1] === best);
        return {
          q: [`Maximize $${c1}x + ${c2}y$ subject to $x + y \\le ${a}$, $x \\le ${p}$, $y \\le ${q}$, $x, y \\ge 0$. What is the optimal value?`, `$x + y \\le ${a}$、$x \\le ${p}$、$y \\le ${q}$、$x, y \\ge 0$ のもとで $${c1}x + ${c2}y$ を最大化します。最適値はいくらですか。`],
          a: { type: 'num', v: best, tol: 1e-6 },
          hint: ['The optimum is at a vertex: list the corners of the feasible polygon.', '最適点は頂点にあります。実行可能な多角形の角を列挙します。'],
          sol: [[`The corners are ${V.map((x) => `$(${x[0]},${x[1]})$`).join(', ')}.`, `角は ${V.map((x) => `$(${x[0]},${x[1]})$`).join('、')} です。`], [`Their values are ${V.map((x) => `$${c1 * x[0] + c2 * x[1]}$`).join(', ')}; the largest is $${best}$ at $(${arg[0]},${arg[1]})$.`, `値は ${V.map((x) => `$${c1 * x[0] + c2 * x[1]}$`).join('、')} で、最大は $(${arg[0]},${arg[1]})$ での $${best}$ です。`]],
        };
      }
      let rc;
      for (;;) { rc = [r.int(-6, 3), r.int(-6, 3), r.int(-6, 3), r.int(-6, 3)]; const neg = rc.filter((x) => x < 0); if (neg.length >= 2 && Math.min(...rc) !== rc.find((x) => x < 0) && rc.filter((x) => x === Math.min(...rc)).length === 1) break; }
      const bland = r.chance(0.5), firstNeg = rc.findIndex((x) => x < 0), most = rc.indexOf(Math.min(...rc)), ans = bland ? firstNeg : most;
      const row = `\\begin{array}{cccc} x_1 & x_2 & x_3 & x_4 \\\\ \\hline ${rc.join(' & ')} \\end{array}`;
      return {
        q: [`The objective row of a maximization tableau (entries $-\\bar c_j$, negative means improving) reads $${row}$. Which variable enters under ${bland ? 'Bland\u2019s smallest-index rule' : 'Dantzig\u2019s largest-coefficient rule'}?`, `最大化のタブローの目的関数の行（成分は $-\\bar c_j$ で、負なら改善）が $${row}$ です。${bland ? 'ブランドの最小添字の規則' : 'ダンツィクの最大係数の規則'}では、どの変数が入りますか。`],
        a: { type: 'choice', fixed: true, v: ans, opts: [['$x_1$', '$x_1$'], ['$x_2$', '$x_2$'], ['$x_3$', '$x_3$'], ['$x_4$', '$x_4$']] },
        hint: [bland ? 'Take the first improving column.' : 'Take the most negative entry.', bland ? '最初の改善する列を選びます。' : '最も負の成分を選びます。'],
        sol: [[`Improving columns: ${rc.map((x, i) => (x < 0 ? `$x_${i + 1}$` : null)).filter(Boolean).join(', ')}.`, `改善する列：${rc.map((x, i) => (x < 0 ? `$x_${i + 1}$` : null)).filter(Boolean).join('、')}。`], [bland ? `Bland picks the smallest index, $x_${ans + 1}$; the two rules differ here, and only Bland's is guaranteed never to cycle.` : `Dantzig picks the steepest, $${rc[most]}$ in column $x_${ans + 1}$; Bland's rule would have chosen $x_${firstNeg + 1}$.`, bland ? `ブランドの規則は最小の添字 $x_${ans + 1}$ を選びます。ここでは二つの規則が異なり、巡回しないことが保証されているのはブランドの規則だけです。` : `ダンツィクの規則は最も急な列 $x_${ans + 1}$（$${rc[most]}$）を選びます。ブランドの規則なら $x_${firstNeg + 1}$ を選びます。`]],
      };
    },
  ];

  /* ---------------- 2. duality ---------------- */
  // workshop: wood 3x1 + 2x2 <= b1, labor x1 + 2x2 <= b2, profit c1 x1 + 3 x2
  const shop = `$3x_1 + 2x_2 \\le b_1$ (wood), $x_1 + 2x_2 \\le b_2$ (labor), profit $c_1x_1 + 3x_2$`;
  const shopJ = `$3x_1 + 2x_2 \\le b_1$（木材）、$x_1 + 2x_2 \\le b_2$（労働）、利益 $c_1x_1 + 3x_2$`;
  function bothTight(r) {   // b2 < b1 < 3 b2 keeps both constraints tight; 1.5 < c1 < 4.5 keeps both prices positive
    for (;;) { const b2 = r.int(4, 16), b1 = r.int(6, 30), c1 = r.pick([2, 2.5, 3, 3.5, 4]); if (b1 > b2 + 1 && b1 < 3 * b2 - 2) return { b1, b2, c1, x: [(b1 - b2) / 2, (3 * b2 - b1) / 4], y: [(c1 - 1.5) / 2, (4.5 - c1) / 2] }; }
  }
  Q['lp-duality'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const b = [r.int(6, 30), r.int(4, 24)], y = [r.step(0.5, 3, 0.25), r.step(0.5, 3, 0.25)];
        return {
          q: [`In the workshop (${shop}) with $b = (${b[0]}, ${b[1]})$, a buyer offers the feasible prices $y = (${n(y[0], 2)}, ${n(y[1], 2)})$. What upper bound does this give on the profit of every production plan?`, `工房（${shopJ}）で $b = (${b[0]}, ${b[1]})$ のとき、買い手が実行可能な価格 $y = (${n(y[0], 2)}, ${n(y[1], 2)})$ を提示します。これはすべての生産計画の利益にどんな上界を与えますか。`],
          a: { type: 'num', v: dot(b, y), tol: 1e-6 },
          hint: ['Weak duality: $c^{\\mathsf T}x \\le b^{\\mathsf T}y$.', '弱双対性：$c^{\\mathsf T}x \\le b^{\\mathsf T}y$ です。'],
          sol: [[`$b^{\\mathsf T}y = ${b[0]}\\cdot${n(y[0], 2)} + ${b[1]}\\cdot${n(y[1], 2)} = ${n(dot(b, y), 3)}$.`, `$b^{\\mathsf T}y = ${b[0]}\\cdot${n(y[0], 2)} + ${b[1]}\\cdot${n(y[1], 2)} = ${n(dot(b, y), 3)}$ です。`], ['Any plan uses at most the stock, and each product is worth at most its inputs at these prices, so no plan can earn more.', 'どの計画も在庫以上は使わず、この価格ではどの製品も材料の価値以下なので、どの計画もこれより多くは稼げません。']],
          set: { b1: b[0], b2: b[1] },
        };
      }
      const nv = r.int(2, 6), m = r.int(2, 6), ask = r.int(0, 1);
      return {
        q: [`A primal $\\max\\{c^{\\mathsf T}x : Ax \\le b,\\ x \\ge 0\\}$ has $${nv}$ variables and $${m}$ constraints. How many ${ask ? 'variables' : 'constraints besides $y \\ge 0$'} does its dual have?`, `主問題 $\\max\\{c^{\\mathsf T}x : Ax \\le b,\\ x \\ge 0\\}$ は変数 $${nv}$ 個、制約 $${m}$ 本です。双対問題の${ask ? '変数は何個' : '$y \\ge 0$ 以外の制約は何本'}ですか。`],
        a: { type: 'int', v: ask ? m : nv },
        hint: ['One dual variable per primal constraint, one dual constraint per primal variable.', '主問題の制約ごとに双対変数が一つ、主問題の変数ごとに双対の制約が一本です。'],
        sol: [['The dual is $\\min\\{b^{\\mathsf T}y : A^{\\mathsf T}y \\ge c,\\ y \\ge 0\\}$, with the transpose of $A$.', '双対問題は $A$ の転置を使った $\\min\\{b^{\\mathsf T}y : A^{\\mathsf T}y \\ge c,\\ y \\ge 0\\}$ です。'], [ask ? `$y$ has one entry per row of $A$: $${m}$.` : `$A^{\\mathsf T}y \\ge c$ has one row per column of $A$: $${nv}$.`, ask ? `$y$ は $A$ の行ごとに一つの成分をもちます：$${m}$ 個です。` : `$A^{\\mathsf T}y \\ge c$ は $A$ の列ごとに一行です：$${nv}$ 本です。`]],
      };
    },
    (r) => {
      const w = bothTight(r), ask = r.int(0, 2), z = w.c1 * w.x[0] + 3 * w.x[1];
      const v = ask === 2 ? z : w.y[ask];
      return {
        q: [`Workshop: ${shop}, with $b = (${w.b1}, ${w.b2})$ and $c_1 = ${n(w.c1, 1)}$. At the optimum both resources are used up. ${ask === 2 ? 'What is the maximum profit $z^*$?' : `What is the shadow price of ${ask ? 'labor $y_2^*$' : 'wood $y_1^*$'}?`}`, `工房：${shopJ}、$b = (${w.b1}, ${w.b2})$、$c_1 = ${n(w.c1, 1)}$ です。最適点では両方の資源を使い切ります。${ask === 2 ? '最大利益 $z^*$ はいくらですか。' : `${ask ? '労働' : '木材'}の潜在価格 $y_${ask + 1}^*$ はいくらですか。`}`],
        a: { type: 'num', v, tol: 1e-4 },
        hint: [ask === 2 ? 'Solve the two tight constraints for $x^*$, or use $z^* = b^{\\mathsf T}y^*$.' : 'Both $x_j^* > 0$, so both dual constraints are tight: $3y_1 + y_2 = c_1$, $2y_1 + 2y_2 = 3$.', ask === 2 ? '等号の二つの制約を $x^*$ について解くか、$z^* = b^{\\mathsf T}y^*$ を使います。' : '両方の $x_j^* > 0$ なので、双対の制約も両方等号です：$3y_1 + y_2 = c_1$、$2y_1 + 2y_2 = 3$。'],
        sol: [[`Primal: $3x_1 + 2x_2 = ${w.b1}$ and $x_1 + 2x_2 = ${w.b2}$ give $x^* = (${n(w.x[0], 3)}, ${n(w.x[1], 3)})$.`, `主問題：$3x_1 + 2x_2 = ${w.b1}$ と $x_1 + 2x_2 = ${w.b2}$ から $x^* = (${n(w.x[0], 3)}, ${n(w.x[1], 3)})$ です。`], [`Dual: subtracting, $2y_1 = c_1 - 1.5$, so $y^* = (${n(w.y[0], 3)}, ${n(w.y[1], 3)})$.`, `双対：引き算すると $2y_1 = c_1 - 1.5$ なので $y^* = (${n(w.y[0], 3)}, ${n(w.y[1], 3)})$ です。`], [`Check: $c^{\\mathsf T}x^* = ${n(z, 4)} = ${w.b1}\\cdot${n(w.y[0], 3)} + ${w.b2}\\cdot${n(w.y[1], 3)} = b^{\\mathsf T}y^*$, as strong duality requires.`, `確かめ：$c^{\\mathsf T}x^* = ${n(z, 4)} = ${w.b1}\\cdot${n(w.y[0], 3)} + ${w.b2}\\cdot${n(w.y[1], 3)} = b^{\\mathsf T}y^*$ で、強双対性のとおりです。`]],
        set: { b1: w.b1, b2: w.b2, c1: w.c1 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        let w = bothTight(r); while (w.b1 > 27) w = bothTight(r);
        const z = w.c1 * w.x[0] + 3 * w.x[1], room = 3 * w.b2 - w.b1, d = r.int(1, Math.max(1, Math.min(3, room - 1)));
        return {
          q: [`Workshop: ${shop}, with $b = (${w.b1}, ${w.b2})$ and $c_1 = ${n(w.c1, 1)}$; both resources are used up and the optimum is $z^* = ${n(z, 4)}$. The wood supply rises to $b_1 = ${w.b1 + d}$. What is the new maximum profit?`, `工房：${shopJ}、$b = (${w.b1}, ${w.b2})$、$c_1 = ${n(w.c1, 1)}$ で、両方の資源を使い切り、最適値は $z^* = ${n(z, 4)}$ です。木材が $b_1 = ${w.b1 + d}$ に増えます。新しい最大利益はいくらですか。`],
          a: { type: 'num', v: z + w.y[0] * d, tol: 1e-4 },
          hint: ['If the same constraints stay tight, $\\Delta z^* = y_1^*\\,\\Delta b_1$.', '同じ制約が等号のままなら $\\Delta z^* = y_1^*\\,\\Delta b_1$ です。'],
          sol: [[`The shadow price of wood is $y_1^* = (c_1 - 1.5)/2 = ${n(w.y[0], 3)}$.`, `木材の潜在価格は $y_1^* = (c_1 - 1.5)/2 = ${n(w.y[0], 3)}$ です。`], [`The new vertex $x_2 = (3b_2 - b_1)/4 = ${n((3 * w.b2 - w.b1 - d) / 4, 3)}$ is still positive, so the basis is unchanged.`, `新しい頂点の $x_2 = (3b_2 - b_1)/4 = ${n((3 * w.b2 - w.b1 - d) / 4, 3)}$ はまだ正なので、基底は変わりません。`], [`$z^* = ${n(z, 4)} + ${n(w.y[0], 3)}\\cdot${d} = ${n(z + w.y[0] * d, 4)}$.`, `$z^* = ${n(z, 4)} + ${n(w.y[0], 3)}\\cdot${d} = ${n(z + w.y[0] * d, 4)}$ です。`]],
          set: { b1: w.b1 + d, b2: w.b2, c1: w.c1 },
        };
      }
      // labor slack: b2 >= b1, chairs earn more per board foot
      const b1 = r.int(6, 20), b2 = r.int(b1, 24), c1 = r.pick([1, 1.5, 2, 2.5, 3, 3.5, 4]), z = 1.5 * b1;
      return {
        q: [`Workshop: ${shop}, with $b = (${b1}, ${b2})$ and $c_1 = ${n(c1, 1)}$. Using complementary slackness, find the maximum profit $z^*$.`, `工房：${shopJ}、$b = (${b1}, ${b2})$、$c_1 = ${n(c1, 1)}$ です。相補性を使って最大利益 $z^*$ を求めてください。`],
        a: { type: 'num', v: z, tol: 1e-6 },
        hint: ['Compare profit per board foot: tables $c_1/3$, chairs $3/2$. Is labor ever the limit?', 'ボードフィートあたりの利益を比べます。テーブルは $c_1/3$、椅子は $3/2$ です。労働が制約になることはあるでしょうか。'],
        sol: [[`Chairs earn $3/2$ per board foot against $${n(c1 / 3, 3)}$ for tables, so all wood goes to chairs: $x^* = (0, ${n(b1 / 2, 2)})$, using $${b1} \\le ${b2}$ hours.`, `椅子はボードフィートあたり $3/2$、テーブルは $${n(c1 / 3, 3)}$ なので、木材はすべて椅子に使います：$x^* = (0, ${n(b1 / 2, 2)})$ で、労働は $${b1} \\le ${b2}$ 時間です。`], [`Labor ${b2 > b1 ? 'has slack, so $y_2^* = 0$' : 'is exactly used up, but $y_2^* = 0$ still works'}; $x_2^* > 0$ makes $2y_1 + 2y_2 = 3$ tight, so $y_1^* = 1.5$.`, `労働は${b2 > b1 ? '余るので $y_2^* = 0$ です' : 'ちょうど使い切りますが、$y_2^* = 0$ でも成り立ちます'}。$x_2^* > 0$ なので $2y_1 + 2y_2 = 3$ が等号になり、$y_1^* = 1.5$ です。`], [`$z^* = 1.5\\cdot${b1} = ${n(z, 2)} = b^{\\mathsf T}y^*$.`, `$z^* = 1.5\\cdot${b1} = ${n(z, 2)} = b^{\\mathsf T}y^*$ です。`]],
        set: { b1, b2, c1 },
      };
    },
  ];

  /* ---------------- 3. max-flow min-cut ---------------- */
  const SMALL = (c) => [[0, 1, c[0]], [0, 2, c[1]], [1, 2, c[2]], [1, 3, c[3]], [2, 3, c[4]]];   // s a b t
  Q['lp-maxflow'] = [
    (r) => {
      const cap = r.int(1, 14), E = PIPES(cap), inner = r.sample([1, 2, 3, 4, 5], r.int(1, 3)), S = new Set([0, ...inner]);
      const cut = E.filter((e) => S.has(e[0]) && !S.has(e[1])), val = cutCap(E, S), sn = [...S].sort((a, b) => a - b).map((i) => NAMES[i]).join(',');
      return {
        q: [`In the pipe network with $c(c \\to t) = ${cap}$, what is the capacity of the cut with $S = \\{${sn}\\}$?`, `$c(c \\to t) = ${cap}$ の管のネットワークで、$S = \\{${sn}\\}$ のカットの容量はいくらですか。`],
        a: { type: 'int', v: val },
        hint: ['Add the capacities of the edges from $S$ to the other side; edges coming back into $S$ do not count.', '$S$ から反対側へ向かう辺の容量を足します。$S$ に戻ってくる辺は数えません。'],
        sol: [[`Edges leaving $S$: ${cut.map((e) => `$${NAMES[e[0]]}\\to ${NAMES[e[1]]}$ (${e[2]})`).join(', ')}.`, `$S$ から出る辺：${cut.map((e) => `$${NAMES[e[0]]}\\to ${NAMES[e[1]]}$（${e[2]}）`).join('、')}。`], [`Capacity $= ${cut.map((e) => e[2]).join(' + ')} = ${val}$; every flow from $s$ to $t$ is at most this.`, `容量は $${cut.map((e) => e[2]).join(' + ')} = ${val}$ で、$s$ から $t$ へのどの流れもこれ以下です。`]],
        set: { net: 0, cap },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const cap = r.int(1, 14), M0 = minCut(PIPES(cap), 5), sn = [...M0.S].sort((a, b) => a - b).map((i) => NAMES[i]).join(',');
        return {
          q: [`What is the maximum flow from $s$ to $t$ in the pipe network when $c(c \\to t) = ${cap}$?`, `$c(c \\to t) = ${cap}$ のとき、管のネットワークで $s$ から $t$ への最大流はいくらですか。`],
          a: { type: 'int', v: M0.value },
          hint: ['Find a cheap cut and a flow that fills it; when they agree you are done.', '容量の小さいカットと、それを満たす流れを見つけます。両者が一致すれば終わりです。'],
          sol: [[`The cut $S = \\{${sn}\\}$ has capacity $${M0.value}$, and no cut is smaller.`, `カット $S = \\{${sn}\\}$ の容量は $${M0.value}$ で、これより小さいカットはありません。`], [`Augmenting paths reach a flow of the same value, so by max-flow min-cut the maximum flow is $${M0.value}$.`, `増加道で同じ値の流れに達するので、最大流最小カット定理により最大流は $${M0.value}$ です。`]],
          set: { net: 0, cap },
        };
      }
      const c = [r.int(2, 9), r.int(2, 9), r.int(1, 5), r.int(2, 9), r.int(2, 9)], E = SMALL(c), M0 = minCut(E, 2);
      const cuts = [[0], [0, 1], [0, 2], [0, 1, 2]].map((s) => ({ s, v: cutCap(E, new Set(s)) })), nm = ['s', 'a', 'b', 't'];
      return {
        q: [`A network has edges $s\\to a$ (${c[0]}), $s\\to b$ (${c[1]}), $a\\to b$ (${c[2]}), $a\\to t$ (${c[3]}), $b\\to t$ (${c[4]}), capacities in brackets. What is the maximum flow from $s$ to $t$?`, `辺 $s\\to a$（${c[0]}）、$s\\to b$（${c[1]}）、$a\\to b$（${c[2]}）、$a\\to t$（${c[3]}）、$b\\to t$（${c[4]}）をもつネットワークがあります（括弧内は容量）。$s$ から $t$ への最大流はいくらですか。`],
        a: { type: 'int', v: M0.value },
        hint: ['There are only four cuts: list them.', 'カットは四つしかありません。列挙します。'],
        sol: [[`The cuts: ${cuts.map((k) => `$S = \\{${k.s.map((i) => nm[i]).join(',')}\\}$: $${k.v}$`).join('; ')}.`, `カット：${cuts.map((k) => `$S = \\{${k.s.map((i) => nm[i]).join(',')}\\}$：$${k.v}$`).join('、')}。`], [`The smallest is $${M0.value}$, so the maximum flow is $${M0.value}$.`, `最小は $${M0.value}$ なので、最大流は $${M0.value}$ です。`]],
      };
    },
    (r) => {
      const nW = r.int(4, 6), nJ = nW;
      let adj;
      for (;;) {
        adj = Array.from({ length: nW }, () => r.sample(L0(nJ), r.int(1, 3)).sort((a, b) => a - b));
        if (matching(adj, nJ) < nW || r.chance(0.3)) break;
      }
      const mm = matching(adj, nJ), form = r.int(0, 1);
      // largest Hall deficiency, by brute force
      let def = 0, arg = [];
      for (let mask = 1; mask < 1 << nW; mask++) { const X = []; for (let i = 0; i < nW; i++) if (mask & (1 << i)) X.push(i); const N = new Set(X.flatMap((i) => adj[i])); if (X.length - N.size > def) { def = X.length - N.size; arg = X; } }
      return {
        q: [form === 0 ? `Workers and the jobs each can do: $${listW(adj)}$. What is the largest number of workers that can be given different jobs?` : `Workers and the jobs each can do: $${listW(adj)}$. By König's theorem, what is the smallest number of workers and jobs that together touch every edge (a minimum vertex cover)?`, form === 0 ? `作業者とそれぞれがこなせる仕事：$${listW(adj)}$。別々の仕事を割り当てられる作業者は最大何人ですか。` : `作業者とそれぞれがこなせる仕事：$${listW(adj)}$。ケーニヒの定理によると、すべての辺に触れる作業者と仕事の最小の個数（最小頂点被覆）はいくつですか。`],
        a: { type: 'int', v: mm },
        hint: ['Look for a set $X$ of workers with fewer than $|X|$ jobs among them: each such shortfall costs one worker.', '合わせて $|X|$ 個より少ない仕事しかない作業者の集合 $X$ を探します。不足一つにつき一人あぶれます。'],
        sol: [[def ? `$X = \\{${arg.map((i) => `W_${i + 1}`).join(',')}\\}$ can do only $${arg.length - def}$ jobs between them, a deficiency of $${def}$.` : 'Every set of workers can do at least as many jobs as it has members, so Hall\u2019s condition holds.', def ? `$X = \\{${arg.map((i) => `W_${i + 1}`).join(',')}\\}$ は合わせて $${arg.length - def}$ 個の仕事しかこなせず、不足は $${def}$ です。` : 'どの作業者の集合も人数以上の仕事をこなせるので、ホールの条件が成り立ちます。'], [`By the König–Ore formula the maximum matching is $${nW} - ${def} = ${mm}$${form ? ', and by König\u2019s theorem the minimum vertex cover has the same size' : ''}.`, `ケーニヒ・オーレの公式により最大マッチングは $${nW} - ${def} = ${mm}$ です${form ? '。ケーニヒの定理により最小頂点被覆も同じ大きさです' : ''}。`]],
      };
    },
  ];
  function L0(k) { return Array.from({ length: k }, (_, i) => i); }
})();
