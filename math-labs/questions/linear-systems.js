'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, frac, terms } = P.util;
  const V3 = ['x', 'y', 'z'], dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0), sub = (a, b, m) => a.map((x, i) => x - m * b[i]);
  const lhs = (c, v = V3) => terms(c.map((x, i) => [x, v[i]])) || '0', eq = (r, v) => `${lhs(r.slice(0, -1), v)} = ${n(r.at(-1))}`;
  const det = (A) => A[0][0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1]) - A[0][1] * (A[1][0] * A[2][2] - A[1][2] * A[2][0]) + A[0][2] * (A[1][0] * A[2][1] - A[1][1] * A[2][0]);
  const row3 = (r) => [r.int(-3, 3), r.int(-3, 3), r.int(-3, 3)], ok = (a) => a.filter(Boolean).length >= 2;
  const minus = (i, m, j) => `R_${i} ${m < 0 ? '+' : '-'} ${Math.abs(m) === 1 ? '' : n(Math.abs(m))}R_${j}`;
  // whole-number systems A x = b with a unique whole solution
  function unique(r) { for (;;) { const A = [row3(r), row3(r), row3(r)]; const d = det(A); if (A.every(ok) && d !== 0 && Math.abs(d) <= 14 && Math.abs(A[0][0]) === 1) { const X = [r.int(-3, 3), r.int(-3, 3), r.int(-3, 3)]; return { A, X, b: A.map((a) => dot(a, X)) }; } } }
  const col = (a) => `\\begin{pmatrix}${a.join('\\\\')}\\end{pmatrix}`;
  const list = (rows, v) => rows.map((q) => `$${eq(q, v)}$`);

  /* ---------------- 1. planes and elimination ---------------- */
  Q['ls-planes'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const p = r.nz(1, 3), m = r.nz(-3, 3), a = [p, r.nz(-4, 4), r.int(-4, 4), r.int(-6, 6)], b = [p * m, r.int(-4, 4), r.nz(-4, 4), r.int(-6, 6)], c = sub(b, a, m);
        return { q: [`Two rows of a system are $${eq(a)}$ and $${eq(b)}$. Take a multiple of the first from the second so that $x$ disappears. What does the second row become? Give the numbers in front of $y$ and $z$ and the right side.`, `連立方程式の 2 つの行が $${eq(a)}$ と $${eq(b)}$ です。1 行目の何倍かを 2 行目から引いて $x$ を消します。2 行目はどうなりますか。$y$ と $z$ の係数、そして右辺を答えてください。`],
          a: { type: 'tuple', v: c.slice(1), labels: ['$y$', '$z$', ['right side', '右辺']] }, hint: ['The factor is the number to be cleared divided by the pivot.', '倍率は、消したい数をピボットで割ったものです。'],
          sol: [[`The factor is $${b[0]}/${a[0]} = ${m}$.`, `倍率は $${b[0]}/${a[0]} = ${m}$ です。`], [`$${minus(2, m, 1)}$ gives $${eq(c)}$. The right side takes part like every other number in the row.`, `$${minus(2, m, 1)}$ を行うと $${eq(c)}$ となります。右辺もほかの数と同じように計算します。`]] };
      }
      if (form === 1) {
        const X = [r.int(-3, 3), r.int(-3, 3), r.int(-3, 3)], A = [row3(r), row3(r), row3(r)].map((a) => (ok(a) ? a : [1, 1, 1])), good = r.chance(0.5), w = r.int(0, 2), B = A.map((a, i) => [...a, dot(a, X) + (!good && i === w ? r.nz(-3, 3) : 0)]);
        return { q: [`Does the point $(${X.join(',\\,')})$ lie on all three planes ${list(B).join(', ')}?`, `点 $(${X.join(',\\,')})$ は 3 つの平面 ${list(B).join('、')} のすべての上にありますか。`], a: { type: 'choice', opts: [['Yes', 'はい'], ['No', 'いいえ']], v: good ? 0 : 1, fixed: true }, hint: ['Put the three numbers into each equation.', '3 つの数をそれぞれの式に代入します。'],
          sol: [[`The left sides are $${A.map((a) => dot(a, X)).join('$, $')}$.`, `左辺は順に $${A.map((a) => dot(a, X)).join('$、$')}$ です。`], [good ? 'They agree with all three right sides, so the point solves the system.' : `The right sides are $${B.map((q) => q[3]).join('$, $')}$, so equation ${w + 1} fails and the point is not a solution.`, good ? '3 つの右辺とすべて一致するので、この点は解です。' : `右辺は順に $${B.map((q) => q[3]).join('$、$')}$ なので、${w + 1} 番目の式が合わず、この点は解ではありません。`]] };
      }
      const m = r.pick([-3, -2, 2, 3, 0.5]), a = [2 * r.nz(1, 2), 2 * r.nz(-2, 2), 2 * r.int(-2, 2)], d = 2 * r.nz(-3, 3), kind = r.int(0, 2), b = a.map((x) => x * m), e = kind === 0 ? d * m : kind === 1 ? d * m + r.nz(-3, 3) : d * m, c = kind === 2 ? [b[0], b[1], b[2] + r.nz(1, 3)] : b;
      const opts = [['They are the same plane', '同じ平面である'], ['They are parallel and never meet', '平行で、交わらない'], ['They meet in a line', '直線で交わる']];
      return { q: [`How do the planes $${eq([...a, d])}$ and $${eq([...c, e])}$ lie?`, `平面 $${eq([...a, d])}$ と $${eq([...c, e])}$ はどのような位置にありますか。`], a: { type: 'choice', opts, v: kind }, hint: ['Is the second left side a multiple of the first? If so, compare the right sides.', '2 番目の左辺は 1 番目の何倍かになっていますか。なっていれば、右辺を比べます。'],
        sol: [[kind === 2 ? 'The left sides are not multiples of each other, so the planes are tilted against each other.' : `The second left side is $${n(m)}$ times the first, so the planes are parallel.`, kind === 2 ? '左辺が互いに何倍かの関係にないので、2 つの平面は傾きが違います。' : `2 番目の左辺は 1 番目の $${n(m)}$ 倍なので、2 つの平面は平行です。`], [kind === 2 ? 'Two planes that are not parallel meet in a line.' : kind === 0 ? 'The right side has the same factor, so both equations describe one plane.' : `The right side would have to be $${n(d * m)}$, but it is $${n(e)}$, so they share no point.`, kind === 2 ? '平行でない 2 つの平面は直線で交わります。' : kind === 0 ? '右辺も同じ倍率なので、2 つの式は同じ平面を表します。' : `右辺は $${n(d * m)}$ でなければなりませんが $${n(e)}$ なので、共通の点はありません。`]] };
    },
    (r) => {
      if (r.chance(0.55)) {
        const { A, X, b } = unique(r), B = A.map((a, i) => [...a, b[i]]), m1 = B[1][0] / B[0][0], m2 = B[2][0] / B[0][0], r2 = sub(B[1], B[0], m1), r3 = sub(B[2], B[0], m2);
        return { q: [`Find the point common to the planes ${list(B).join(', ')}.`, `平面 ${list(B).join('、')} に共通の点を求めてください。`], a: { type: 'tuple', v: X, labels: ['$x$', '$y$', '$z$'] }, hint: ['Use the first equation to remove $x$ from the other two.', '1 番目の式を使って、ほかの 2 つから $x$ を消します。'],
          sol: [[`Removing $x$ leaves $${eq(r2)}$ and $${eq(r3)}$.`, `$x$ を消すと $${eq(r2)}$ と $${eq(r3)}$ が残ります。`], [`These two give $y = ${X[1]}$ and $z = ${X[2]}$.`, `この 2 つから $y = ${X[1]}$、$z = ${X[2]}$ です。`], [`The first equation then gives $x = ${X[0]}$. Putting all three numbers into the original equations confirms it.`, `1 番目の式から $x = ${X[0]}$ です。元の 3 つの式に代入すると、正しいことが確かめられます。`]] };
      }
      const a = [1, r.nz(-3, 3), r.int(-3, 3), r.int(-5, 5)], b = [r.int(-3, 3), 1, r.nz(-3, 3), r.int(-5, 5)], s = r.nz(-2, 3), t = r.nz(-2, 3), c = a.map((x, i) => s * x + t * b[i]), v = c[3];
      return { q: [`Third equation: $${lhs(c.slice(0, 3))} = d$. Its left side is a combination of the left sides of $${eq(a)}$ and $${eq(b)}$. For which $d$ do the three planes share a whole line?`, `3 番目の式は $${lhs(c.slice(0, 3))} = d$ です。左辺は $${eq(a)}$ と $${eq(b)}$ の左辺の組み合わせになっています。3 つの平面が直線全体を共有するのは $d$ がいくつのときですか。`], a: { type: 'int', v }, hint: ['Find the two factors from the numbers in front of $x$, $y$ and $z$.', '$x$、$y$、$z$ の係数から 2 つの倍率を求めます。'],
        sol: [[`The left side is $${s}$ times the first plus $${t}$ times the second.`, `左辺は、1 番目の $${s}$ 倍と 2 番目の $${t}$ 倍の和です。`], [`The right sides must combine in the same way: $d = ${s}\\cdot${a[3] < 0 ? `(${a[3]})` : a[3]} + ${t < 0 ? `(${t})` : t}\\cdot${b[3] < 0 ? `(${b[3]})` : b[3]} = ${v}$. For any other $d$ there is no common point.`, `右辺も同じ組み合わせでなければならないので、$d = ${s}\\cdot${a[3] < 0 ? `(${a[3]})` : a[3]} + ${t < 0 ? `(${t})` : t}\\cdot${b[3] < 0 ? `(${b[3]})` : b[3]} = ${v}$ です。ほかの $d$ では共通の点がありません。`]] };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const d1 = r.nz(-4, 4), d2 = r.nz(-6, 6), a = [r.nz(-3, 3), r.int(-3, 3), 1, d1], b = [1, r.nz(-3, 3), r.int(-3, 3), d2], v = d2 / d1, c = sub(b, a, v);
        return { q: [`As $m$ varies, $R_2 - mR_1$ swings about the line where the planes $R_1$: $${eq(a)}$ and $R_2$: $${eq(b)}$ meet. For which $m$ does it pass through the origin?`, `$m$ を変えると、$R_2 - mR_1$ は平面 $R_1$：$${eq(a)}$ と $R_2$：$${eq(b)}$ が交わる直線のまわりに回ります。原点を通るのは $m$ がいくつのときですか。`], a: { type: 'num', v, show: frac(d2, d1) }, hint: ['A plane passes through the origin exactly when its right side is zero.', '平面が原点を通るのは、右辺が $0$ のときだけです。'],
          sol: [[`The right side of $R_2 - mR_1$ is $${d2} ${d1 < 0 ? '+' : '-'} ${Math.abs(d1) === 1 ? '' : Math.abs(d1)}m$.`, `$R_2 - mR_1$ の右辺は $${d2} ${d1 < 0 ? '+' : '-'} ${Math.abs(d1) === 1 ? '' : Math.abs(d1)}m$ です。`], [`It is zero for $m = ${frac(d2, d1)}$. Written without fractions, the plane is then $${eq(c.map((x) => Math.round(x * Math.abs(d1))))}$.`, `これが $0$ になるのは $m = ${frac(d2, d1)}$ のときです。分数をなくして書くと、平面は $${eq(c.map((x) => Math.round(x * Math.abs(d1))))}$ です。`]] };
      }
      if (form === 1) {
        const p = r.nz(-3, 3), q = r.nz(-3, 3), a = [1, p, 1], b = [q, 1, 2], u = r.nz(-2, 2), w = r.nz(-2, 2), c = a.map((x, i) => u * x + w * b[i]), slot = 2, v = c[slot], base = (() => { const A = [a, b, [c[0], c[1], 0]]; return a[0] * b[1] - a[1] * b[0]; })();
        if (base === 0) { const k = r.nz(-4, 4); return { q: [`For which $k$ do the planes $x + y + z = 1$, $x + 2y + ${Math.abs(k) + 2}z = 3$ and $2x + 3y + kz = 5$ fail to meet in exactly one point?`, `平面 $x + y + z = 1$、$x + 2y + ${Math.abs(k) + 2}z = 3$、$2x + 3y + kz = 5$ がちょうど 1 点で交わらないのは、$k$ がいくつのときですか。`], a: { type: 'int', v: Math.abs(k) + 3 }, hint: ['Eliminate, and see when the last pivot becomes zero.', '消去を進め、最後のピボットが $0$ になる場合を調べます。'], sol: [[`Elimination leaves $y + ${Math.abs(k) + 1}z = 2$ and $y + (k - 2)z = 3$.`, `消去すると $y + ${Math.abs(k) + 1}z = 2$ と $y + (k - 2)z = 3$ が残ります。`], [`Subtracting them gives $(k - ${Math.abs(k) + 3})z = 1$. For $k = ${Math.abs(k) + 3}$ this reads $0 = 1$, so there is no common point at all.`, `引き算すると $(k - ${Math.abs(k) + 3})z = 1$ です。$k = ${Math.abs(k) + 3}$ なら $0 = 1$ となり、共通の点はまったくありません。`]] }; }
        return { q: [`For which $k$ do the planes $${eq([...a, 1])}$, $${eq([...b, 2])}$ and $${lhs([c[0], c[1]], V3) === '0' ? '' : lhs([c[0], c[1]], V3)} + kz = 5$ fail to meet in exactly one point?`, `平面 $${eq([...a, 1])}$、$${eq([...b, 2])}$、$${lhs([c[0], c[1]], V3) === '0' ? '' : lhs([c[0], c[1]], V3)} + kz = 5$ がちょうど 1 点で交わらないのは、$k$ がいくつのときですか。`], a: { type: 'int', v }, hint: ['The third left side must then be a combination of the first two. Find it from $x$ and $y$.', 'そのとき、3 番目の左辺は初めの 2 つの組み合わせです。$x$ と $y$ の係数から求めます。'],
          sol: [[`From the numbers in front of $x$ and $y$: the third left side has to be $${u}$ times the first plus $${w}$ times the second.`, `$x$ と $y$ の係数から、3 番目の左辺は 1 番目の $${u}$ 倍と 2 番目の $${w}$ 倍の和でなければなりません。`], [`Then $k = ${u}\\cdot1 + ${w < 0 ? `(${w})` : w}\\cdot2 = ${v}$. For every other $k$ there are three pivots and one common point.`, `したがって $k = ${u}\\cdot1 + ${w < 0 ? `(${w})` : w}\\cdot2 = ${v}$ です。ほかの $k$ ではピボットが 3 つあり、共通の点は 1 つです。`]] };
      }
      const s = r.int(2, 5), t = r.int(1, 4), X = [r.int(1, 4), r.int(1, 4), r.int(1, 4)], A = [[1, 1, 1], [1, s, 0], [0, 1, t]], b = A.map((a) => dot(a, X));
      return { q: [`A pen, a notebook and a ruler together cost $${b[0]}$; a pen and ${s} notebooks cost $${b[1]}$; a notebook and ${t === 1 ? 'one ruler' : `${t} rulers`} cost $${b[2]}$. What does each cost?`, `ペン 1 本、ノート 1 冊、定規 1 本で $${b[0]}$、ペン 1 本とノート ${s} 冊で $${b[1]}$、ノート 1 冊と定規 ${t} 本で $${b[2]}$ です。それぞれの値段はいくらですか。`],
        a: { type: 'tuple', v: X, labels: [['pen', 'ペン'], ['notebook', 'ノート'], ['ruler', '定規']] }, hint: ['Write one row for each purchase and eliminate the pen first.', '買い物ごとに 1 行を書き、まずペンを消します。'],
        sol: [[`Second minus first: $${eq([0, s - 1, -1, b[1] - b[0]], ['p', 'n', 'r'])}$. The third is $${eq([0, 1, t, b[2]], ['p', 'n', 'r'])}$.`, `2 番目から 1 番目を引くと $${eq([0, s - 1, -1, b[1] - b[0]], ['p', 'n', 'r'])}$ です。3 番目は $${eq([0, 1, t, b[2]], ['p', 'n', 'r'])}$ です。`], [`These give a notebook at $${X[1]}$ and a ruler at $${X[2]}$, and the first purchase leaves $${X[0]}$ for the pen.`, `ここからノートは $${X[1]}$、定規は $${X[2]}$ とわかり、1 番目の買い物からペンは $${X[0]}$ です。`]] };
    },
  ];

  /* ---------------- 2. the table ---------------- */
  const BAL = [
    [['CH_4', 'O_2'], ['CO_2', 'H_2O'], [1, 2, 1, 2]], [['C_3H_8', 'O_2'], ['CO_2', 'H_2O'], [1, 5, 3, 4]], [['C_2H_6', 'O_2'], ['CO_2', 'H_2O'], [2, 7, 4, 6]], [['C_2H_4', 'O_2'], ['CO_2', 'H_2O'], [1, 3, 2, 2]],
    [['Fe_2O_3', 'CO'], ['Fe', 'CO_2'], [1, 3, 2, 3]], [['NH_3', 'O_2'], ['NO', 'H_2O'], [4, 5, 4, 6]], [['C_6H_{12}O_6', 'O_2'], ['CO_2', 'H_2O'], [1, 6, 6, 6]], [['Al', 'HCl'], ['AlCl_3', 'H_2'], [2, 6, 2, 3]], [['C_2H_6O', 'O_2'], ['CO_2', 'H_2O'], [1, 3, 2, 3]]];
  const EL = { 'CH_4': 'C1H4', 'C_3H_8': 'C3H8', 'C_2H_6': 'C2H6', 'C_2H_4': 'C2H4', 'O_2': 'O2', 'CO_2': 'C1O2', 'H_2O': 'H2O1', 'Fe_2O_3': 'Fe2O3', 'CO': 'C1O1', 'Fe': 'Fe1', 'NH_3': 'N1H3', 'NO': 'N1O1', 'C_6H_{12}O_6': 'C6H12O6', 'Al': 'Al1', 'HCl': 'H1Cl1', 'AlCl_3': 'Al1Cl3', 'H_2': 'H2', 'C_2H_6O': 'C2H6O1' };
  const atoms = (s) => Object.fromEntries([...EL[s].matchAll(/([A-Z][a-z]?)(\d+)/g)].map((m) => [m[1], Number(m[2])]));
  Q['ls-reduce'] = [
    (r) => {
      if (r.chance(0.5)) {
        const nn = r.int(3, 9), rk = r.int(2, nn), m = r.int(rk, rk + 3), v = nn - rk;
        return { q: [`A system of $${m}$ equations in $${nn}$ unknowns has at least one solution, and its table has $${rk}$ pivots. How many unknowns can be chosen freely?`, `$${nn}$ 個の未知数についての $${m}$ 個の式からなる連立方程式に解があり、表のピボットは $${rk}$ 個です。自由に選べる未知数は何個ですか。`], a: { type: 'int', v }, hint: ['Each pivot fixes one unknown.', 'ピボット 1 つにつき、未知数が 1 つ決まります。'], sol: [[`The $${rk}$ pivots fix $${rk}$ unknowns.`, `$${rk}$ 個のピボットが $${rk}$ 個の未知数を決めます。`], [`That leaves $${nn} - ${rk} = ${v}$. The number of equations, $${m}$, does not matter: $${m - rk}$ of them repeat${m - rk === 1 ? 's' : ''} the others.`.replace('$0$ of them repeat the others', 'here none of them is a repeat'), `残りは $${nn} - ${rk} = ${v}$ 個です。式の個数 $${m}$ は関係しません。${m - rk === 0 ? '繰り返しの式はありません。' : `そのうち $${m - rk}$ 個は、ほかの式の繰り返しです。`}`]] };
      }
      const kind = r.int(0, 2), c = r.nz(2, 7), a = r.nz(-5, 5), b = r.nz(-5, 5), last = [[0, 0, 1, b], [0, 0, 0, 0], [0, 0, 0, c]][kind], M = [[1, 0, kind === 0 ? 0 : a, r.int(-6, 6)], [0, 1, kind === 0 ? 0 : b, r.int(-6, 6)], last];
      const opts = [['exactly one', 'ちょうど 1 つ'], ['infinitely many', '無数にある'], ['none', 'ない']];
      return { q: [`After elimination a system in $x,y,z$ reads ${list(M).join(', ')}. How many solutions does it have?`, `$x,y,z$ の連立方程式を消去していくと ${list(M).join('、')} となりました。解はいくつありますか。`], a: { type: 'choice', opts, v: kind, fixed: true }, hint: ['Look at the last row first.', 'まず最後の行を見ます。'],
        sol: [[[`The last row fixes $z = ${b}$, and the other two then fix $x$ and $y$.`, `最後の行から $z = ${b}$ と決まり、残りの 2 行から $x$ と $y$ も決まります。`], ['The last row is always true, so it says nothing, and $z$ has no pivot.', '最後の行はいつも成り立つので何も言っておらず、$z$ にはピボットがありません。'], [`The last row says $0 = ${c}$, which no numbers can satisfy.`, `最後の行は $0 = ${c}$ で、これを満たす数はありません。`]][kind], [['So there is exactly one solution.', 'したがって解はちょうど 1 つです。'], ['Choose $z$ freely and the first two rows give $x$ and $y$: infinitely many solutions.', '$z$ を自由に選べば初めの 2 行から $x$ と $y$ が決まるので、解は無数にあります。'], ['So there is no solution.', 'したがって解はありません。']][kind]] };
    },
    (r) => {
      if (r.chance(0.5)) {
        const rk = r.int(1, 3), base = [[1, r.int(-3, 3), r.int(-3, 3), r.int(-3, 3)], [0, 1, r.int(-3, 3), r.int(-3, 3)], [0, 0, 1, r.int(-3, 3)]].slice(0, rk), mix = () => base.map(() => r.nz(-2, 2)), R = [0, 1, 2].map((i) => (i < rk ? base[i].map((x, j) => base.slice(0, i).reduce((s, q) => s + (i === 1 ? 2 : 1) * q[j], x)) : (() => { const c = mix(); return base[0].map((_, j) => base.reduce((s, q, k) => s + c[k] * q[j], 0)); })())), O = r.shuffle(R);
        return { q: [`What is the rank of $${P.util.mat(O)}$?`, `$${P.util.mat(O)}$ の階数はいくつですか。`], a: { type: 'int', v: rk }, hint: ['Reduce it and count the pivots.', '変形してピボットを数えます。'], sol: [[`Elimination turns the rows into combinations of $${rk}$ independent ${rk === 1 ? 'row' : 'rows'}: ${base.map((q) => `$(${q.join(',\\,')})$`).join(', ')}.`, `消去すると、どの行も次の独立な $${rk}$ 行の組み合わせだとわかります：${base.map((q) => `$(${q.join(',\\,')})$`).join('、')}。`], [`These have their leading numbers in different columns, so there are $${rk}$ pivots${rk === 3 ? '' : ` and $${3 - rk}$ ${3 - rk === 1 ? 'row' : 'rows'} of zeros`}.`, `先頭の数がすべて違う列にあるので、ピボットは $${rk}$ 個です${rk === 3 ? '' : `。残りの $${3 - rk}$ 行はすべて $0$ になります`}。`]] };
      }
      const a = r.nz(-4, 4), b = r.nz(-4, 4), c = r.int(-6, 6), d = r.int(-6, 6), z = r.nz(-3, 3), v = [c - a * z, d - b * z];
      return { q: [`A reduced table reads $${eq([1, 0, a, c])}$, $${eq([0, 1, b, d])}$. The unknown $z$ is free. Which $x$ and $y$ belong to $z = ${z}$?`, `簡約した表は $${eq([1, 0, a, c])}$、$${eq([0, 1, b, d])}$ です。$z$ は自由な未知数です。$z = ${z}$ のときの $x$ と $y$ はいくつですか。`], a: { type: 'tuple', v, labels: ['$x$', '$y$'] }, hint: ['Move the free unknown to the right side.', '自由な未知数を右辺へ移します。'], sol: [[`$x = ${terms([[c, ''], [-a, 'z']])}$ and $y = ${terms([[d, ''], [-b, 'z']])}$.`, `$x = ${terms([[c, ''], [-a, 'z']])}$、$y = ${terms([[d, ''], [-b, 'z']])}$ です。`], [`With $z = ${z}$ this gives $x = ${v[0]}$ and $y = ${v[1]}$.`, `$z = ${z}$ を入れると $x = ${v[0]}$、$y = ${v[1]}$ です。`]] };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [L1, R1, v] = r.pick(BAL), f = (s) => `\\mathrm{${s}}`, all = [...L1, ...R1], els = [...new Set(all.flatMap((s) => Object.keys(atoms(s))))], rows = els.map((e) => [e, all.map((s, i) => (i < 2 ? 1 : -1) * (atoms(s)[e] || 0))]);
        return { q: [`Balance $x_1\\,${f(L1[0])} + x_2\\,${f(L1[1])} \\to x_3\\,${f(R1[0])} + x_4\\,${f(R1[1])}$ with the smallest whole numbers.`, `$x_1\\,${f(L1[0])} + x_2\\,${f(L1[1])} \\to x_3\\,${f(R1[0])} + x_4\\,${f(R1[1])}$ の係数を、最も小さい整数で決めてください。`], a: { type: 'tuple', v, labels: ['$x_1$', '$x_2$', '$x_3$', '$x_4$'] }, hint: ['One row for each kind of atom. One unknown stays free; choose it so that everything becomes whole.', '原子の種類ごとに 1 行を書きます。自由な未知数が 1 つ残るので、すべてが整数になるように選びます。'],
          sol: [[`The rows are ${rows.map(([e, c]) => `$\\mathrm{${e}}$: $${lhs(c, ['x_1', 'x_2', 'x_3', 'x_4'])} = 0$`).join(', ')}.`, `行は ${rows.map(([e, c]) => `$\\mathrm{${e}}$：$${lhs(c, ['x_1', 'x_2', 'x_3', 'x_4'])} = 0$`).join('、')} です。`], [`There are three pivots, and the solutions are the multiples of $(${v.join(',\\,')})$.`, `ピボットは 3 つで、解は $(${v.join(',\\,')})$ の定数倍です。`]], ...(L1[0] === 'C_3H_8' ? { set: { sys: 1, k: 7 } } : {}) };
      }
      if (form === 1) {
        const a = r.nz(-3, 3), b = r.int(-4, 4), c = r.int(-5, 5), X = r.pick([[-1, 0, 1], [0, 1, 2], [-1, 1, 2], [1, 2, 3], [-2, 0, 1]]), Y = X.map((x) => a * x * x + b * x + c);
        return { q: [`A parabola $y = ax^2 + bx + c$ passes through ${X.map((x, i) => `$(${x},\\,${Y[i]})$`).join(', ')}. Find $a$, $b$ and $c$.`, `放物線 $y = ax^2 + bx + c$ が ${X.map((x, i) => `$(${x},\\,${Y[i]})$`).join('、')} を通ります。$a$、$b$、$c$ を求めてください。`], a: { type: 'tuple', v: [a, b, c], labels: ['$a$', '$b$', '$c$'] }, hint: ['Each point gives one linear equation for $a$, $b$ and $c$.', '1 つの点から、$a$、$b$、$c$ についての一次方程式が 1 つ得られます。'],
          sol: [[`The rows are ${list(X.map((x, i) => [x * x, x, 1, Y[i]]), ['a', 'b', 'c']).join(', ')}.`, `行は ${list(X.map((x, i) => [x * x, x, 1, Y[i]]), ['a', 'b', 'c']).join('、')} です。`], [`Elimination gives $a = ${a}$, $b = ${b}$, $c = ${c}$. The unknowns appear only to the first power, although the curve is not a line.`, `消去すると $a = ${a}$、$b = ${b}$、$c = ${c}$ です。曲線は直線ではありませんが、未知数は 1 次でしか現れません。`]] };
      }
      const p = r.step(100, 400, 50), q = r.step(50, 200, 50), s = r.step(50, 250, 50), need = [0, p, p - q, p - q + s], low = Math.max(...need.map((x) => -x));
      const extra = r.step(0, 200, 50), x4 = low + extra, ans = need.map((x) => x + x4);
      return { q: [`Four one-way streets form a ring. Cars per hour satisfy $x_1 - x_4 = ${p}$, $x_1 - x_2 = ${q}$, $x_3 - x_2 = ${s}$, and the fourth corner repeats these. A counter shows $x_4 = ${x4}$. How many cars per hour use $x_1$, $x_2$ and $x_3$?`, `4 本の一方通行の道が輪になっています。1 時間あたりの台数は $x_1 - x_4 = ${p}$、$x_1 - x_2 = ${q}$、$x_3 - x_2 = ${s}$ を満たし、4 つ目の角の式はこれらの繰り返しです。計測では $x_4 = ${x4}$ でした。$x_1$、$x_2$、$x_3$ は 1 時間に何台ですか。`], a: { type: 'tuple', v: ans.slice(1), labels: ['$x_1$', '$x_2$', '$x_3$'] }, hint: ['Three pivots and four unknowns: the counter supplies the free one.', '未知数 4 つにピボット 3 つなので、計測が自由な未知数を決めます。'],
        sol: [[`$x_1 = x_4 + ${p} = ${ans[1]}$.`, `$x_1 = x_4 + ${p} = ${ans[1]}$ です。`], [`$x_2 = x_1 - ${q} = ${ans[2]}$ and $x_3 = x_2 + ${s} = ${ans[3]}$.`, `$x_2 = x_1 - ${q} = ${ans[2]}$、$x_3 = x_2 + ${s} = ${ans[3]}$ です。`], ['Without the counter the equations alone could not settle the numbers: the same traffic could be added all the way round.', '計測がなければ、式だけでは台数は決まりません。同じ台数を 1 周分ずつ足してもよいからです。']] };
    },
  ];

  /* ---------------- 3. columns ---------------- */
  Q['ls-columns'] = [
    (r) => {
      const a = row3(r), b = row3(r), c = row3(r), w = [r.nz(-3, 3), r.nz(-3, 3), r.int(-2, 2)], v = a.map((x, i) => w[0] * x + w[1] * b[i] + w[2] * c[i]);
      return { q: [`Where do you arrive with $${w[0]}\\,${col(a)} ${w[1] < 0 ? '-' : '+'} ${Math.abs(w[1])}\\,${col(b)} ${w[2] < 0 ? '-' : '+'} ${Math.abs(w[2])}\\,${col(c)}$?`, `$${w[0]}\\,${col(a)} ${w[1] < 0 ? '-' : '+'} ${Math.abs(w[1])}\\,${col(b)} ${w[2] < 0 ? '-' : '+'} ${Math.abs(w[2])}\\,${col(c)}$ はどこに着きますか。`], a: { type: 'tuple', v, labels: ['$b_1$', '$b_2$', '$b_3$'] }, hint: ['Work out one row at a time.', '1 行ずつ計算します。'], sol: [[`First row: $${w.map((k, i) => `${i && k >= 0 ? '+' : ''}${k}\\cdot${[a, b, c][i][0] < 0 ? `(${[a, b, c][i][0]})` : [a, b, c][i][0]}`).join('')} = ${v[0]}$.`, `1 行目は $${w.map((k, i) => `${i && k >= 0 ? '+' : ''}${k}\\cdot${[a, b, c][i][0] < 0 ? `(${[a, b, c][i][0]})` : [a, b, c][i][0]}`).join('')} = ${v[0]}$ です。`], [`The other two rows give $${v[1]}$ and $${v[2]}$ in the same way.`, `残りの 2 行も同じように $${v[1]}$、$${v[2]}$ となります。`]] };
    },
    (r) => {
      if (r.chance(0.5)) {
        let a, b, D; do { a = [r.nz(-4, 4), r.int(-4, 4)]; b = [r.int(-4, 4), r.nz(-4, 4)]; D = a[0] * b[1] - a[1] * b[0]; } while (D === 0 || Math.abs(D) > 12); const X = [r.nz(-4, 4), r.nz(-4, 4)], t = [X[0] * a[0] + X[1] * b[0], X[0] * a[1] + X[1] * b[1]];
        return { q: [`How much of $${col(a)}$ and how much of $${col(b)}$ add up to $${col(t)}$?`, `$${col(a)}$ と $${col(b)}$ をそれぞれどれだけ使うと $${col(t)}$ になりますか。`], a: { type: 'tuple', v: X, labels: ['$x_1$', '$x_2$'] }, hint: ['Each row is one equation in the two amounts.', '1 行ごとに、2 つの量についての式になります。'], sol: [[`The rows say $${eq([...[a[0], b[0]], t[0]], ['x_1', 'x_2'])}$ and $${eq([a[1], b[1], t[1]], ['x_1', 'x_2'])}$.`, `行を読むと $${eq([...[a[0], b[0]], t[0]], ['x_1', 'x_2'])}$ と $${eq([a[1], b[1], t[1]], ['x_1', 'x_2'])}$ です。`], [`Elimination gives $x_1 = ${X[0]}$ and $x_2 = ${X[1]}$. The two arrows are not parallel, so this is the only way.`, `消去すると $x_1 = ${X[0]}$、$x_2 = ${X[1]}$ です。2 本の矢印は平行ではないので、ほかの方法はありません。`]] };
      }
      const a = [1, 0, r.nz(-3, 3)], b = [0, 1, r.nz(-3, 3)], s = r.nz(-3, 3), t = r.nz(-3, 3), v = s * a[2] + t * b[2];
      return { q: [`For which $h$ can $${col([s, t, 'h'])}$ be reached with $${col(a)}$ and $${col(b)}$ alone?`, `$${col(a)}$ と $${col(b)}$ だけで $${col([s, t, 'h'])}$ に届くのは、$h$ がいくつのときですか。`], a: { type: 'int', v }, hint: ['The first two rows settle the amounts.', '初めの 2 行で量が決まります。'], sol: [[`The first two rows force the amounts $${s}$ and $${t}$.`, `初めの 2 行から、量は $${s}$ と $${t}$ に決まります。`], [`The third row then reads $${s}\\cdot${a[2] < 0 ? `(${a[2]})` : a[2]} + ${t < 0 ? `(${t})` : t}\\cdot${b[2] < 0 ? `(${b[2]})` : b[2]} = ${v}$, so $h = ${v}$. Any other target lies off the plane of the two arrows.`, `すると 3 行目は $${s}\\cdot${a[2] < 0 ? `(${a[2]})` : a[2]} + ${t < 0 ? `(${t})` : t}\\cdot${b[2] < 0 ? `(${b[2]})` : b[2]} = ${v}$ なので、$h = ${v}$ です。ほかの目標は、2 本の矢印の平面から外れています。`]] };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = [1, 0, r.nz(-3, 3)], b = [r.int(-2, 2), 1, r.int(-2, 2)], s = r.nz(-3, 3), t = r.nz(-3, 3), c = [s * a[0] + t * b[0], s * a[1] + t * b[1]], v = s * a[2] + t * b[2];
        return { q: [`For which $k$ do $${col(a)}$, $${col(b)}$ and $${col([c[0], c[1], 'k'])}$ have rank $2$?`, `$${col(a)}$、$${col(b)}$、$${col([c[0], c[1], 'k'])}$ の階数が $2$ になるのは、$k$ がいくつのときですか。`], a: { type: 'int', v }, hint: ['The third must lie in the plane of the first two. Which amounts of them give its first two numbers?', '3 本目が初めの 2 本の平面にのるときです。初めの 2 つの数を出すには、それぞれどれだけ必要でしょうか。'], sol: [[`The second row gives $${t}$ of the second arrow, and the first row then gives $${s}$ of the first.`, `2 行目から 2 本目の矢印は $${t}$、すると 1 行目から 1 本目は $${s}$ です。`], [`So $k = ${s}\\cdot${a[2] < 0 ? `(${a[2]})` : a[2]} + ${t < 0 ? `(${t})` : t}\\cdot${b[2] < 0 ? `(${b[2]})` : b[2]} = ${v}$. For every other $k$ the rank is $3$.`, `したがって $k = ${s}\\cdot${a[2] < 0 ? `(${a[2]})` : a[2]} + ${t < 0 ? `(${t})` : t}\\cdot${b[2] < 0 ? `(${b[2]})` : b[2]} = ${v}$ です。ほかの $k$ では階数は $3$ です。`]] };
      }
      if (form === 1) {
        const e = r.pick([0.01, 0.02, 0.05]), h = r.pick([0.001, 0.002, 0.005]), v = h / e;
        return { q: [`The lines $x + y = 2$ and $x + ${1 + e}y = ${n(2 + e)}$ meet at $(1,\\,1)$. The second right side was measured $${h}$ too large. By how much does $y$ come out wrong?`, `直線 $x + y = 2$ と $x + ${1 + e}y = ${n(2 + e)}$ は $(1,\\,1)$ で交わります。2 番目の右辺を $${h}$ だけ大きく測ってしまいました。$y$ はどれだけずれますか。`], a: { type: 'num', v }, hint: ['Subtract the equations.', '2 つの式を引き算します。'], sol: [[`Subtracting gives $${e}\\,y = ${n(e + h)}$ instead of $${e}\\,y = ${e}$.`, `引き算すると、$${e}\\,y = ${e}$ のかわりに $${e}\\,y = ${n(e + h)}$ となります。`], [`So $y$ is off by $${h}/${e} = ${n(v)}$, which is $${n(1 / e)}$ times the error that went in. The lines are nearly parallel, so the system is ill-conditioned.`, `したがって $y$ のずれは $${h}/${e} = ${n(v)}$ で、入れた誤差の $${n(1 / e)}$ 倍です。2 本の直線がほとんど平行なので、悪条件の連立方程式です。`]] };
      }
      const p = r.nz(-3, 3), s = r.nz(-3, 3), t = r.nz(-3, 3), a = [1, 0], b = [p, 1], c = [s * 1 + t * p, t];
      return { q: [`The arrows $${col(a)}$, $${col(b)}$ and $${col(c)}$ lie in one plane, so some amounts of them lead back to the start: $x_1a_1 + x_2a_2 + a_3 = 0$. Find $x_1$ and $x_2$.`, `矢印 $${col(a)}$、$${col(b)}$、$${col(c)}$ は同じ平面にあるので、うまく組み合わせると出発点に戻ります：$x_1a_1 + x_2a_2 + a_3 = 0$。$x_1$ と $x_2$ を求めてください。`], a: { type: 'tuple', v: [-s, -t], labels: ['$x_1$', '$x_2$'] }, hint: ['Start with the row that has only two numbers different from zero.', '$0$ でない数が 2 つしかない行から始めます。'], sol: [[`Second row: $x_2 + ${t < 0 ? `(${t})` : t} = 0$, so $x_2 = ${-t}$.`, `2 行目は $x_2 + ${t < 0 ? `(${t})` : t} = 0$ なので $x_2 = ${-t}$ です。`], [`First row: $x_1 + ${p < 0 ? `(${p})` : p}\\cdot${-t < 0 ? `(${-t})` : -t} + ${c[0] < 0 ? `(${c[0]})` : c[0]} = 0$, so $x_1 = ${-s}$.`, `1 行目は $x_1 + ${p < 0 ? `(${p})` : p}\\cdot${-t < 0 ? `(${-t})` : -t} + ${c[0] < 0 ? `(${c[0]})` : c[0]} = 0$ なので $x_1 = ${-s}$ です。`], ['Adding any multiple of this loop to a solution gives another solution.', 'この輪の何倍を解に足しても、また解になります。']] };
    },
  ];
})();
