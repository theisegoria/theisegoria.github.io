'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, frac, terms, mat } = P.util;
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const fact = (k) => { let f = 1; for (let i = 2; i <= k; i++) f *= i; return f; };
  const vec = (v) => `(${v.map((x) => n(x, 4)).join(', ')})`;
  const par = (x) => (x < 0 ? `(${n(x)})` : n(x));

  /* rank 2: system index (the sys control), name, |W| = 2m, angle between simple roots, m, 4cos^2, length ratio */
  const R2 = [
    { si: 0, tex: 'A_1\\times A_1', W: 4, deg: 90, m: 2, k: 0, ratio: null },
    { si: 1, tex: 'A_2', W: 6, deg: 120, m: 3, k: 1, ratio: 1 },
    { si: 2, tex: 'B_2', W: 8, deg: 135, m: 4, k: 2, ratio: 2 },
    { si: 3, tex: 'G_2', W: 12, deg: 150, m: 6, k: 3, ratio: 3 },
  ];
  const r2set = (R, extra = {}) => ({ sys: R.si, dir: 20, ...extra });

  /* ---------------- roots-rank2 ---------------- */
  Q['roots-rank2'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const R = r.pick(R2);
        return {
          q: [`How many roots does the rank 2 root system $${R.tex}$ have?`, `階数 2 のルート系 $${R.tex}$ にはルートがいくつありますか。`],
          a: { type: 'int', v: R.W },
          hint: ['In rank 2 the roots come in $m$ lines through the origin, two roots on each, where $m$ is the order of $s_1s_2$.', '階数 2 では、ルートは原点を通る $m$ 本の直線の上に 2 個ずつ並びます。$m$ は $s_1s_2$ の位数です。'],
          sol: [[`The simple roots of $${R.tex}$ meet at $${R.deg}^\\circ = 180^\\circ - 180^\\circ/${R.m}$, so $s_1s_2$ is a rotation by $360^\\circ/${R.m}$ of order $m = ${R.m}$.`, `$${R.tex}$ の単純ルートは $${R.deg}^\\circ = 180^\\circ - 180^\\circ/${R.m}$ で交わるので、$s_1s_2$ は $360^\\circ/${R.m}$ の回転で、位数は $m = ${R.m}$ です。`],
            [`There are $m = ${R.m}$ mirrors, one for each pair $\\pm\\alpha$, so $2m = ${R.W}$ roots, as many as the elements of $W$.`, `鏡は $\\pm\\alpha$ の組ごとに一枚で $m = ${R.m}$ 枚あるので、ルートは $2m = ${R.W}$ 個で、$W$ の元の個数と同じです。`]],
          set: r2set(R),
        };
      }
      if (form === 1) {
        const R = r.pick(R2);
        return {
          q: [`Two simple roots of a rank 2 root system meet at the angle $${R.deg}^\\circ$. What is the order of its Weyl group?`, `階数 2 のルート系の二つの単純ルートが $${R.deg}^\\circ$ の角で交わります。ワイル群の位数はいくらですか。`],
          a: { type: 'int', v: R.W },
          hint: ['The product of the two reflections is a rotation by twice the angle between the mirrors.', '二つの鏡映の積は、鏡のなす角の 2 倍の回転です。'],
          sol: [[`The mirrors are perpendicular to the roots, so they meet at $180^\\circ - ${R.deg}^\\circ = ${180 - R.deg}^\\circ$, and $s_1s_2$ rotates by $${2 * (180 - R.deg)}^\\circ$.`, `鏡はルートに垂直なので $180^\\circ - ${R.deg}^\\circ = ${180 - R.deg}^\\circ$ で交わり、$s_1s_2$ は $${2 * (180 - R.deg)}^\\circ$ の回転です。`],
            [`That rotation has order $m = 360/${2 * (180 - R.deg)} = ${R.m}$, and $W$ is the dihedral group of order $2m = ${R.W}$: the Weyl group of $${R.tex}$.`, `この回転の位数は $m = 360/${2 * (180 - R.deg)} = ${R.m}$ で、$W$ は位数 $2m = ${R.W}$ の二面体群、つまり $${R.tex}$ のワイル群です。`]],
          set: r2set(R),
        };
      }
      const al = r.pick([[1, 0], [0, 1], [1, 1], [1, -1]]), v = [r.nz(-4, 4), r.nz(-4, 4)];
      const k = (2 * (v[0] * al[0] + v[1] * al[1])) / (al[0] ** 2 + al[1] ** 2), w = [v[0] - k * al[0], v[1] - k * al[1]];
      return {
        q: [`Reflect the vector $v = ${vec(v)}$ in the mirror perpendicular to the root $\\alpha = ${vec(al)}$. What is $s_\\alpha(v)$?`, `ベクトル $v = ${vec(v)}$ を、ルート $\\alpha = ${vec(al)}$ に垂直な鏡で鏡映します。$s_\\alpha(v)$ はいくらですか。`],
        a: { type: 'tuple', v: w, labels: ['$x$', '$y$'], tol: 1e-6 },
        hint: ['$s_\\alpha(v) = v - \\dfrac{2(v,\\alpha)}{(\\alpha,\\alpha)}\\,\\alpha$.', '$s_\\alpha(v) = v - \\dfrac{2(v,\\alpha)}{(\\alpha,\\alpha)}\\,\\alpha$ です。'],
        sol: [[`$(v,\\alpha) = ${v[0] * al[0] + v[1] * al[1]}$ and $(\\alpha,\\alpha) = ${al[0] ** 2 + al[1] ** 2}$, so the coefficient is $2(v,\\alpha)/(\\alpha,\\alpha) = ${n(k)}$.`, `$(v,\\alpha) = ${v[0] * al[0] + v[1] * al[1]}$、$(\\alpha,\\alpha) = ${al[0] ** 2 + al[1] ** 2}$ なので、係数は $2(v,\\alpha)/(\\alpha,\\alpha) = ${n(k)}$ です。`],
          [`$s_\\alpha(v) = ${vec(v)} - ${par(k)}\\,${vec(al)} = ${vec(w)}$: the component along $\\alpha$ changes sign and the component along the mirror stays.`, `$s_\\alpha(v) = ${vec(v)} - ${par(k)}\\,${vec(al)} = ${vec(w)}$ です。$\\alpha$ 方向の成分の符号が変わり、鏡に沿った成分はそのままです。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const R = r.pick(R2.slice(1)), longFirst = r.chance(0.5), obtuse = r.chance(0.5), th = obtuse ? R.deg : 180 - R.deg;
        const la = longFirst ? Math.sqrt(R.ratio) : 1, lb = longFirst ? 1 : Math.sqrt(R.ratio), v = Math.round((2 * lb * Math.cos((th * Math.PI) / 180)) / la);
        const lt = (x) => (Math.abs(x - 1) < 1e-9 ? '1' : `\\sqrt{${Math.round(x * x)}}`);
        return {
          q: [`In $${R.tex}$ two roots $\\alpha$ and $\\beta$ have lengths $|\\alpha| = ${lt(la)}$, $|\\beta| = ${lt(lb)}$ and meet at $${th}^\\circ$. What is the Cartan integer $\\langle\\beta,\\alpha^\\vee\\rangle = 2(\\beta,\\alpha)/(\\alpha,\\alpha)$?`, `$${R.tex}$ の二つのルート $\\alpha$、$\\beta$ の長さが $|\\alpha| = ${lt(la)}$、$|\\beta| = ${lt(lb)}$ で、$${th}^\\circ$ で交わります。カルタン整数 $\\langle\\beta,\\alpha^\\vee\\rangle = 2(\\beta,\\alpha)/(\\alpha,\\alpha)$ はいくらですか。`],
          a: { type: 'int', v },
          hint: ['$2(\\beta,\\alpha)/(\\alpha,\\alpha) = 2\\,|\\beta|\\cos\\theta/|\\alpha|$.', '$2(\\beta,\\alpha)/(\\alpha,\\alpha) = 2\\,|\\beta|\\cos\\theta/|\\alpha|$ です。'],
          sol: [[`$2|\\beta|\\cos\\theta/|\\alpha| = 2\\cdot ${lt(lb)}\\cdot\\cos ${th}^\\circ / ${lt(la)} = ${v}$.`, `$2|\\beta|\\cos\\theta/|\\alpha| = 2\\cdot ${lt(lb)}\\cdot\\cos ${th}^\\circ / ${lt(la)} = ${v}$ です。`],
            [`It is an integer, as it must be: $\\beta - (${v})\\alpha = s_\\alpha(\\beta)$ is again a root. The pair of Cartan integers multiplies to $4\\cos^2\\theta = ${R.k}$.`, `当然整数になります。$\\beta - (${v})\\alpha = s_\\alpha(\\beta)$ がまたルートだからです。二つのカルタン整数の積は $4\\cos^2\\theta = ${R.k}$ です。`]],
          set: r2set(R),
        };
      }
      if (form === 1) {
        const al = [r.nz(-2, 2), r.nz(-2, 2)], v = [r.int(-4, 4), r.int(-4, 4)], aa = al[0] ** 2 + al[1] ** 2, va = v[0] * al[0] + v[1] * al[1];
        const w = [v[0] - (2 * va * al[0]) / aa, v[1] - (2 * va * al[1]) / aa];
        return {
          q: [`Compute $s_\\alpha(v)$ for $\\alpha = ${vec(al)}$ and $v = ${vec(v)}$. Give both coordinates (fractions are fine).`, `$\\alpha = ${vec(al)}$、$v = ${vec(v)}$ のとき $s_\\alpha(v)$ を求めてください。二つの座標を答えます（分数でかまいません）。`],
          a: { type: 'tuple', v: w, labels: ['$x$', '$y$'], tol: 1e-6 },
          hint: ['Find $2(v,\\alpha)/(\\alpha,\\alpha)$ first and subtract that multiple of $\\alpha$.', 'まず $2(v,\\alpha)/(\\alpha,\\alpha)$ を求め、その倍数の $\\alpha$ を引きます。'],
          sol: [[`$(v,\\alpha) = ${va}$, $(\\alpha,\\alpha) = ${aa}$, so $2(v,\\alpha)/(\\alpha,\\alpha) = ${frac(2 * va, aa)}$.`, `$(v,\\alpha) = ${va}$、$(\\alpha,\\alpha) = ${aa}$ なので、$2(v,\\alpha)/(\\alpha,\\alpha) = ${frac(2 * va, aa)}$ です。`],
            [`$s_\\alpha(v) = \\left(${frac(v[0] * aa - 2 * va * al[0], aa)},\\ ${frac(v[1] * aa - 2 * va * al[1], aa)}\\right)$. Check: it has the same length as $v$, $${v[0] ** 2 + v[1] ** 2}$ squared.`, `$s_\\alpha(v) = \\left(${frac(v[0] * aa - 2 * va * al[0], aa)},\\ ${frac(v[1] * aa - 2 * va * al[1], aa)}\\right)$ です。確かめ：長さの 2 乗は $v$ と同じ $${v[0] ** 2 + v[1] ** 2}$ です。`]],
        };
      }
      // orbit size in B2 or A1 x A1, whose mirrors are known lines
      const R = r.pick([R2[0], R2[2]]), kind = r.int(0, 2);
      let p;
      if (kind === 0) { const a = r.int(1, 2) * r.sign(), b = (R.si === 2 ? 3 - Math.abs(a) : r.int(1, 2)) * r.sign(); p = [a, b]; }
      else if (kind === 1) { p = r.chance(0.5) ? [r.nz(-2, 2), 0] : [0, r.nz(-2, 2)]; }
      else { const a = r.nz(-2, 2); p = R.si === 2 ? [a, a * r.sign()] : [a, r.nz(-2, 2)]; }
      const onAxis = p[0] === 0 || p[1] === 0, onDiag = Math.abs(p[0]) === Math.abs(p[1]), on = onAxis || (R.si === 2 && onDiag), size = on ? R.W / 2 : R.W;
      const mirrors = R.si === 2 ? ['the two axes and the lines $y = \\pm x$', '二本の座標軸と直線 $y = \\pm x$'] : ['the two axes', '二本の座標軸'];
      return {
        q: [`The Weyl group of $${R.tex}$ is generated by reflections in ${mirrors[0]}. How many points are in the orbit of $${vec(p)}$?`, `$${R.tex}$ のワイル群は${mirrors[1]}での鏡映で生成されます。点 $${vec(p)}$ の軌道には何個の点がありますか。`],
        a: { type: 'int', v: size },
        hint: ['Orbit size $= |W|/|\\text{stabiliser}|$. A point on one mirror is fixed by that reflection.', '軌道の大きさ $= |W|/|\\text{固定部分群}|$ です。一枚の鏡の上の点は、その鏡映で動きません。'],
        sol: [[`$|W| = ${R.W}$. The point ${on ? 'lies on a mirror, so its stabiliser has order 2' : 'lies on no mirror, so only the identity fixes it'}.`, `$|W| = ${R.W}$ です。点は${on ? '鏡の上にあるので、固定部分群の位数は 2 です' : 'どの鏡の上にもないので、それを動かさないのは恒等写像だけです'}。`],
          [`The orbit has $${R.W}/${on ? 2 : 1} = ${size}$ points, ${on ? 'one on each mirror ray of that kind' : 'one in each chamber'}.`, `軌道は $${R.W}/${on ? 2 : 1} = ${size}$ 点で、${on ? '同じ種類の鏡の半直線に 1 点ずつ' : '各部屋に 1 点ずつ'}あります。`]],
        set: r2set(R, { px: p[0], py: p[1] }),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [a, b] = r.pick([[0, 0], [1, 1], [2, 1], [1, 2], [3, 1], [1, 3]]), R = R2.find((x) => x.k === a * b);
        return {
          q: [`A rank 2 root system has Cartan matrix $${mat([[2, -a], [-b, 2]])}$. What is the order of its Weyl group?`, `階数 2 のルート系のカルタン行列が $${mat([[2, -a], [-b, 2]])}$ です。ワイル群の位数はいくらですか。`],
          a: { type: 'int', v: R.W },
          hint: ['$a_{12}a_{21} = 4\\cos^2\\theta$ fixes the angle $\\theta$ between the simple roots, and then the order $m$ of $s_1s_2$.', '$a_{12}a_{21} = 4\\cos^2\\theta$ が単純ルートのなす角 $\\theta$ を決め、それが $s_1s_2$ の位数 $m$ を決めます。'],
          sol: [[`$4\\cos^2\\theta = a_{12}a_{21} = ${a * b}$ with $\\theta$ obtuse, so $\\theta = ${R.deg}^\\circ$.`, `$4\\cos^2\\theta = a_{12}a_{21} = ${a * b}$ で $\\theta$ は鈍角なので、$\\theta = ${R.deg}^\\circ$ です。`],
            [`Then $\\theta = 180^\\circ - 180^\\circ/m$ gives $m = ${R.m}$ and $|W| = 2m = ${R.W}$: the system is $${R.tex}$.`, `すると $\\theta = 180^\\circ - 180^\\circ/m$ から $m = ${R.m}$、$|W| = 2m = ${R.W}$ です。ルート系は $${R.tex}$ です。`]],
          set: r2set(R),
        };
      }
      if (form === 1) {
        let p = r.nz(-2, 2), q = r.nz(-2, 2); if (r.chance(0.3)) q = 0;
        const s = p * p + q * q, g = gcd(gcd(2 * p * p, 2 * p * q), s);
        const c1 = (s - 2 * p * p) / g, c2 = (-2 * p * q) / g, d = s / g;
        const expr = `x - ${2 * p}*(${p}*x + ${q}*y)/${s}`;
        return {
          q: [`Let $\\alpha = ${vec([p, q])}$. Give the first coordinate of $s_\\alpha(x, y)$ as a formula in $x$ and $y$.`, `$\\alpha = ${vec([p, q])}$ とします。$s_\\alpha(x, y)$ の第 1 座標を $x$ と $y$ の式で答えてください。`],
          a: { type: 'expr', v: expr, vars: ['x', 'y'], lhs: ['$s_\\alpha(x,y)_1 =$', '$s_\\alpha(x,y)_1 =$'] },
          hint: ['Write $s_\\alpha(v) = v - \\dfrac{2(v,\\alpha)}{(\\alpha,\\alpha)}\\,\\alpha$ with $v = (x, y)$ and keep the first coordinate.', '$v = (x, y)$ として $s_\\alpha(v) = v - \\dfrac{2(v,\\alpha)}{(\\alpha,\\alpha)}\\,\\alpha$ を書き、第 1 座標を取り出します。'],
          sol: [[`$(v,\\alpha) = ${terms([[p, 'x'], [q, 'y']])}$ and $(\\alpha,\\alpha) = ${s}$.`, `$(v,\\alpha) = ${terms([[p, 'x'], [q, 'y']])}$、$(\\alpha,\\alpha) = ${s}$ です。`],
            [`The first coordinate is $x - \\dfrac{2\\cdot ${par(p)}\\,(${terms([[p, 'x'], [q, 'y']])})}{${s}} = ${d === 1 ? terms([[c1, 'x'], [c2, 'y']]) : `\\dfrac{${terms([[c1, 'x'], [c2, 'y']])}}{${d}}`}$.`, `第 1 座標は $x - \\dfrac{2\\cdot ${par(p)}\\,(${terms([[p, 'x'], [q, 'y']])})}{${s}} = ${d === 1 ? terms([[c1, 'x'], [c2, 'y']]) : `\\dfrac{${terms([[c1, 'x'], [c2, 'y']])}}{${d}}`}$ です。`],
            ['It is linear, as a reflection must be, and it fixes every point of the mirror $(v,\\alpha) = 0$.', '鏡映なので当然一次式で、鏡 $(v,\\alpha) = 0$ の点はすべて動きません。']],
        };
      }
      const R = r.pick(R2), ask = r.int(0, 1);
      if (ask === 0) {
        return {
          q: [`The Weyl group of a rank 2 root system has order $${R.W}$. What is the angle between its two simple roots, in degrees?`, `階数 2 のルート系のワイル群の位数が $${R.W}$ です。二つの単純ルートのなす角は何度ですか。`],
          a: { type: 'num', v: R.deg, tol: 0.5, unit: ['°', '°'] },
          hint: ['$|W| = 2m$ and $\\theta = 180^\\circ - 180^\\circ/m$.', '$|W| = 2m$、$\\theta = 180^\\circ - 180^\\circ/m$ です。'],
          sol: [[`$m = ${R.W}/2 = ${R.m}$ is the order of the rotation $s_1s_2$, so the mirrors meet at $180^\\circ/${R.m} = ${180 / R.m}^\\circ$.`, `$m = ${R.W}/2 = ${R.m}$ は回転 $s_1s_2$ の位数なので、鏡は $180^\\circ/${R.m} = ${180 / R.m}^\\circ$ で交わります。`],
            [`The roots are normal to the mirrors and point to opposite sides, so $\\theta = 180^\\circ - ${180 / R.m}^\\circ = ${R.deg}^\\circ$, and $4\\cos^2\\theta = ${R.k}$ is an integer, as integrality requires.`, `ルートは鏡の法線で互いに反対側を向くので、$\\theta = 180^\\circ - ${180 / R.m}^\\circ = ${R.deg}^\\circ$ です。$4\\cos^2\\theta = ${R.k}$ は、整数性が要求するとおり整数です。`]],
          set: r2set(R),
        };
      }
      const bad = r.pick([[1, 4, 'A product $4$ would mean $\\theta = 180^\\circ$: the two roots would be proportional.', '積が $4$ なら $\\theta = 180^\\circ$ で、二つのルートが比例してしまいます。'], [2, 2, 'A product $4$ would mean $\\theta = 180^\\circ$: the two roots would be proportional.', '積が $4$ なら $\\theta = 180^\\circ$ で、二つのルートが比例してしまいます。'], [1, 5, 'A product $5 > 4$ would need $\\cos^2\\theta > 1$.', '積 $5 > 4$ には $\\cos^2\\theta > 1$ が必要です。'], [2, 3, 'A product $6 > 4$ would need $\\cos^2\\theta > 1$.', '積 $6 > 4$ には $\\cos^2\\theta > 1$ が必要です。']]);
      const goods = [[1, 1], [1, 2], [1, 3], [0, 0]], opts = [[`$${mat([[2, -bad[0]], [-bad[1], 2]])}$`, `$${mat([[2, -bad[0]], [-bad[1], 2]])}$`], ...r.sample(goods, 3).map(([a, b]) => [`$${mat([[2, -a], [-b, 2]])}$`, `$${mat([[2, -a], [-b, 2]])}$`])];
      return {
        q: ['Which of these cannot be the Cartan matrix of a rank 2 root system?', '次のうち、階数 2 のルート系のカルタン行列になりえないものはどれですか。'],
        a: { type: 'choice', opts, v: 0 },
        hint: ['The product of the two off-diagonal entries is $4\\cos^2\\theta$, and the roots are not proportional.', '非対角成分の積は $4\\cos^2\\theta$ で、ルートどうしは比例しません。'],
        sol: [[`For $${mat([[2, -bad[0]], [-bad[1], 2]])}$ the product is $${bad[0] * bad[1]}$. ${bad[2]}`, `$${mat([[2, -bad[0]], [-bad[1], 2]])}$ では積が $${bad[0] * bad[1]}$ です。${bad[3]}`],
          ['The other matrices have products $0, 1, 2, 3$: they are $A_1\\times A_1$, $A_2$, $B_2$ and $G_2$, the only possibilities.', 'ほかの行列の積は $0, 1, 2, 3$ で、$A_1\\times A_1$、$A_2$、$B_2$、$G_2$ にあたります。可能なのはこれだけです。']],
      };
    },
  ];

  /* ---------------- roots-wythoff ---------------- */
  // the three groups as Coxeter matrices on the chain 1 - 2 - 3, with the names of their Wythoff polyhedra by ring code 4 b1 + 2 b2 + b3
  const G3 = [
    { gi: 0, tex: 'A_3', order: 24, mirrors: 6, m: [[1, 3, 2], [3, 1, 3], [2, 3, 1]], diag: '1 \\overset{3}{-} 2 \\overset{3}{-} 3',
      names: { 4: ['tetrahedron', '正四面体'], 2: ['octahedron', '正八面体'], 1: ['tetrahedron', '正四面体'], 6: ['truncated tetrahedron', '切頂四面体'], 3: ['truncated tetrahedron', '切頂四面体'], 5: ['cuboctahedron', '立方八面体'], 7: ['truncated octahedron', '切頂八面体'] } },
    { gi: 1, tex: 'B_3', order: 48, mirrors: 9, m: [[1, 3, 2], [3, 1, 4], [2, 4, 1]], diag: '1 \\overset{3}{-} 2 \\overset{4}{-} 3',
      names: { 4: ['octahedron', '正八面体'], 2: ['cuboctahedron', '立方八面体'], 1: ['cube', '立方体'], 6: ['truncated octahedron', '切頂八面体'], 3: ['truncated cube', '切頂六面体'], 5: ['rhombicuboctahedron', '斜方立方八面体'], 7: ['truncated cuboctahedron', '斜方切頂立方八面体'] } },
    { gi: 2, tex: 'H_3', order: 120, mirrors: 15, m: [[1, 5, 2], [5, 1, 3], [2, 3, 1]], diag: '1 \\overset{5}{-} 2 \\overset{3}{-} 3',
      names: { 4: ['dodecahedron', '正十二面体'], 2: ['icosidodecahedron', '二十・十二面体'], 1: ['icosahedron', '正二十面体'], 6: ['truncated dodecahedron', '切頂十二面体'], 3: ['truncated icosahedron', '切頂二十面体'], 5: ['rhombicosidodecahedron', '斜方二十・十二面体'], 7: ['truncated icosidodecahedron', '斜方切頂二十・十二面体'] } },
  ];
  const PAIRS3 = [[0, 1], [1, 2], [0, 2]];
  const POLYN = { 3: ['triangles', '三角形'], 4: ['squares', '正方形'], 5: ['pentagons', '正五角形'], 6: ['hexagons', '正六角形'], 8: ['octagons', '正八角形'], 10: ['decagons', '正十角形'] };
  const ringsOf = (code) => [(code >> 2) & 1, (code >> 1) & 1, code & 1];
  const parab = (G, J) => (J.length === 0 ? 1 : J.length === 1 ? 2 : J.length === 2 ? 2 * G.m[J[0]][J[1]] : G.order);
  // V, E, F and the faces of the Wythoff polyhedron from the Coxeter matrix alone
  function wyth(G, code) {
    const b = ringsOf(code), J = [0, 1, 2].filter((k) => !b[k]), V = G.order / parab(G, J);
    let E = 0; const eparts = [];
    for (let i = 0; i < 3; i++) if (b[i]) { const K = J.filter((j) => G.m[i][j] === 2), c = G.order / (2 * parab(G, K)); E += c; eparts.push({ i, K, c }); }
    const faces = [];
    for (const [i, j] of PAIRS3) { const rings = b[i] + b[j], sides = rings === 2 ? 2 * G.m[i][j] : rings === 1 ? G.m[i][j] : 0; if (sides >= 3) faces.push({ i, j, sides, count: G.order / (2 * G.m[i][j]) }); }
    return { b, J, V, E, F: faces.reduce((s, f) => s + f.count, 0), faces, eparts, name: G.names[code] };
  }
  const bSet = (G, code) => { const b = ringsOf(code); return { grp: G.gi, b1: b[0], b2: b[1], b3: b[2] }; };
  const ringTex = (b) => `(${b.join(',')})`;
  const nodeList = (ks, ja) => ks.map((k) => `$${k + 1}$`).join(ja ? '、' : ', ');

  Q['roots-wythoff'] = [
    (r) => {
      const form = r.int(0, 2), G = r.pick(G3);
      if (form === 0) {
        const [i, j] = r.pick(PAIRS3), m = G.m[i][j];
        return {
          q: [`In $${G.tex}$, with Coxeter diagram $${G.diag}$ (no bond means $m = 2$), mirrors $${i + 1}$ and $${j + 1}$ meet at a corner of the fundamental chamber. How many chambers meet at that corner?`, `$${G.tex}$（コクセター図形 $${G.diag}$、結合がなければ $m = 2$）で、鏡 $${i + 1}$ と $${j + 1}$ が基本部屋の一つの角で交わります。その角には部屋がいくつ集まりますか。`],
          a: { type: 'int', v: 2 * m },
          hint: ['Two mirrors at angle $\\pi/m$ cut the space around their common line into $2m$ wedges.', '角 $\\pi/m$ で交わる二枚の鏡は、共通の直線のまわりを $2m$ 個のくさびに分けます。'],
          sol: [[`The label is $m_{${i + 1}${j + 1}} = ${m}$, so the mirrors meet at $\\pi/${m}$ and $s_${i + 1}s_${j + 1}$ is a rotation of order $${m}$ about their common line.`, `ラベルは $m_{${i + 1}${j + 1}} = ${m}$ なので、鏡は $\\pi/${m}$ で交わり、$s_${i + 1}s_${j + 1}$ は共通の直線のまわりの位数 $${m}$ の回転です。`],
            [`The dihedral group $\\langle s_${i + 1}, s_${j + 1}\\rangle$ of order $${2 * m}$ permutes the chambers at the corner simply transitively: $${2 * m}$ chambers, ${m === 2 ? 'four right-angled wedges' : `as the ${2 * m} spherical triangles around that vertex in the figure show`}.`, `位数 $${2 * m}$ の二面体群 $\\langle s_${i + 1}, s_${j + 1}\\rangle$ が角のまわりの部屋を単純推移的に入れ替えるので、部屋は $${2 * m}$ 個です。${m === 2 ? '直角のくさびが四つです。' : `図でもその頂点のまわりに球面三角形が ${2 * m} 個あります。`}`]],
          set: bSet(G, 7),
        };
      }
      if (form === 1) {
        const code = r.int(1, 7), w = wyth(G, code);
        return {
          q: [`The ${w.name[0]} has $${w.V}$ vertices and $${w.F}$ faces. How many edges does it have?`, `${w.name[1]}の頂点は $${w.V}$ 個、面は $${w.F}$ 枚です。辺は何本ありますか。`],
          a: { type: 'int', v: w.E },
          hint: ['Euler: $V - E + F = 2$ for a convex polyhedron.', 'オイラーの公式：凸多面体では $V - E + F = 2$ です。'],
          sol: [[`$E = V + F - 2 = ${w.V} + ${w.F} - 2 = ${w.E}$.`, `$E = V + F - 2 = ${w.V} + ${w.F} - 2 = ${w.E}$ です。`],
            [`In the figure it is the Wythoff polyhedron of $${G.tex}$ with rings $${ringTex(w.b)}$, and the readout confirms $V - E + F = 2$.`, `図では $${G.tex}$ で輪が $${ringTex(w.b)}$ のワイトフ多面体で、読み取り値でも $V - E + F = 2$ を確かめられます。`]],
          set: bSet(G, code),
        };
      }
      return {
        q: [`A seed point lies inside the fundamental chamber of $${G.tex}$, on none of the mirrors. How many vertices does its Wythoff polyhedron have?`, `種の点が $${G.tex}$ の基本部屋の内部にあり、どの鏡の上にもありません。そのワイトフ多面体の頂点はいくつありますか。`],
        a: { type: 'int', v: G.order },
        hint: ['Orbit size $= |W|/|\\text{stabiliser}|$, and only the identity fixes a point inside a chamber.', '軌道の大きさ $= |W|/|\\text{固定部分群}|$ で、部屋の内部の点を固定するのは恒等写像だけです。'],
        sol: [['The chambers are permuted simply transitively by $W$, so the orbit has exactly one point in each chamber.', '部屋は $W$ によって単純推移的に入れ替わるので、軌道は各部屋にちょうど 1 点ずつあります。'],
          [`$V = |W| = ${G.order}$: the ${G.names[7][0]}.`, `$V = |W| = ${G.order}$ で、${G.names[7][1]}です。`]],
        set: bSet(G, 7),
      };
    },
    (r) => {
      const form = r.int(0, 1), G = r.pick(G3), code = r.pick([1, 2, 3, 4, 5, 6]), w = wyth(G, code);
      if (form === 0) {
        const pJ = parab(G, w.J);
        return {
          q: [`In $${G.tex}$, with diagram $${G.diag}$, the seed has rings $${ringTex(w.b)}$: it lies on the mirrors of the unringed nodes. How many vertices does the Wythoff polyhedron have?`, `$${G.tex}$（図形 $${G.diag}$）で種の点の輪が $${ringTex(w.b)}$ です。輪のない頂点の鏡の上にあります。ワイトフ多面体の頂点はいくつありますか。`],
          a: { type: 'int', v: w.V },
          hint: ['The stabiliser of the seed is the subgroup $W_J$ generated by the reflections that fix it, the unringed nodes $J$.', '種の点の固定部分群は、それを動かさない鏡映、つまり輪のない頂点 $J$ が生成する部分群 $W_J$ です。'],
          sol: [[`Unringed nodes: ${w.J.length ? nodeList(w.J) : 'none'}. ${w.J.length === 2 ? `They generate a dihedral group of order $2m = 2\\cdot ${G.m[w.J[0]][w.J[1]]} = ${pJ}$.` : `One reflection generates a group of order $2$.`}`, `輪のない頂点：${w.J.length ? nodeList(w.J, true) : 'なし'}。${w.J.length === 2 ? `これらは位数 $2m = 2\\cdot ${G.m[w.J[0]][w.J[1]]} = ${pJ}$ の二面体群を生成します。` : '一つの鏡映は位数 $2$ の群を生成します。'}`],
            [`$V = |W|/|W_J| = ${G.order}/${pJ} = ${w.V}$: the ${w.name[0]}.`, `$V = |W|/|W_J| = ${G.order}/${pJ} = ${w.V}$ で、${w.name[1]}です。`]],
          set: bSet(G, code),
        };
      }
      const f = r.pick(w.faces), pn = POLYN[f.sides];
      return {
        q: [`How many ${pn[0]} does the ${w.name[0]} have? Use the group $${G.tex}$ of order $${G.order}$ and diagram $${G.diag}$: these faces come from the pair of mirrors $${f.i + 1}, ${f.j + 1}$.`, `${w.name[1]}には${pn[1]}がいくつありますか。位数 $${G.order}$、図形 $${G.diag}$ の群 $${G.tex}$ を使います。これらの面は鏡の組 $${f.i + 1}, ${f.j + 1}$ から来ます。`],
        a: { type: 'int', v: f.count },
        hint: ['Each such face is a translate of the orbit of the seed under $\\langle s_i, s_j\\rangle$, and that dihedral group is exactly its stabiliser.', 'このような面はどれも、種の点の $\\langle s_i, s_j\\rangle$ による軌道を移したもので、その二面体群がちょうど面の固定部分群です。'],
        sol: [[`$\\langle s_${f.i + 1}, s_${f.j + 1}\\rangle$ is dihedral of order $2m_{${f.i + 1}${f.j + 1}} = ${2 * G.m[f.i][f.j]}$, and it carries the face to itself.`, `$\\langle s_${f.i + 1}, s_${f.j + 1}\\rangle$ は位数 $2m_{${f.i + 1}${f.j + 1}} = ${2 * G.m[f.i][f.j]}$ の二面体群で、面をそれ自身に移します。`],
          [`So there are $${G.order}/${2 * G.m[f.i][f.j]} = ${f.count}$ such faces, each with $${f.sides}$ sides.`, `したがってこのような面は $${G.order}/${2 * G.m[f.i][f.j]} = ${f.count}$ 枚あり、それぞれ $${f.sides}$ 辺です。`]],
        set: bSet(G, code),
      };
    },
    (r) => {
      const form = r.int(0, 2), G = r.pick(G3), code = r.int(1, 7), w = wyth(G, code);
      if (form === 0) {
        const parts = w.eparts.map((e) => `${G.order}/(2\\cdot ${parab(G, e.K)})`).join(' + ');
        return {
          q: [`Count the edges of the ${w.name[0]} from the group: $${G.tex}$, order $${G.order}$, diagram $${G.diag}$, rings $${ringTex(w.b)}$.`, `${w.name[1]}の辺の数を群から数えてください。$${G.tex}$、位数 $${G.order}$、図形 $${G.diag}$、輪 $${ringTex(w.b)}$ です。`],
          a: { type: 'int', v: w.E },
          hint: ['For each ringed node $i$ there is one kind of edge, from $x$ to $s_i x$. Its stabiliser is $s_i$ together with the unringed reflections that commute with $s_i$.', '輪のある頂点 $i$ ごとに、$x$ から $s_i x$ への辺が一種類あります。その固定部分群は $s_i$ と、$s_i$ と可換な輪のない鏡映が生成します。'],
          sol: [[`Ringed nodes: ${nodeList(w.eparts.map((e) => e.i))}. ${w.eparts.map((e) => `For node $${e.i + 1}$ the commuting unringed nodes are ${e.K.length ? nodeList(e.K) : 'none'}, so the edge stabiliser has order $${2 * parab(G, e.K)}$.`).join(' ')}`, `輪のある頂点：${nodeList(w.eparts.map((e) => e.i), true)}。${w.eparts.map((e) => `頂点 $${e.i + 1}$ では可換な輪のない頂点は${e.K.length ? nodeList(e.K, true) : 'なし'}で、辺の固定部分群の位数は $${2 * parab(G, e.K)}$ です。`).join('')}`],
            [`$E = ${parts} = ${w.E}$. Check with Euler: $V - E + F = ${w.V} - ${w.E} + ${w.F} = 2$.`, `$E = ${parts} = ${w.E}$ です。オイラーの公式で確かめると $V - E + F = ${w.V} - ${w.E} + ${w.F} = 2$ です。`]],
          set: bSet(G, code),
        };
      }
      if (form === 1) {
        const parts = w.faces.map((f) => `${G.order}/${2 * G.m[f.i][f.j]}`).join(' + ');
        return {
          q: [`How many faces does the Wythoff polyhedron of $${G.tex}$ (diagram $${G.diag}$, order $${G.order}$) with rings $${ringTex(w.b)}$ have?`, `$${G.tex}$（図形 $${G.diag}$、位数 $${G.order}$）で輪が $${ringTex(w.b)}$ のワイトフ多面体には面がいくつありますか。`],
          a: { type: 'int', v: w.F },
          hint: ['A pair of nodes $i, j$ gives faces when the orbit of the seed under $\\langle s_i, s_j\\rangle$ has at least 3 points: at least one of them ringed, and not a commuting pair with only one ring.', '頂点の組 $i, j$ が面を与えるのは、種の点の $\\langle s_i, s_j\\rangle$ による軌道が 3 点以上のとき、つまり少なくとも一方に輪があり、輪が一つだけの可換な組ではないときです。'],
          sol: [[`Face-giving pairs: ${w.faces.map((f) => `$\\{${f.i + 1},${f.j + 1}\\}$ (${f.sides}-gons)`).join(', ')}. Each kind has $|W|/2m_{ij}$ members.`, `面を与える組：${w.faces.map((f) => `$\\{${f.i + 1},${f.j + 1}\\}$（${f.sides} 角形）`).join('、')}。それぞれ $|W|/2m_{ij}$ 枚あります。`],
            [`$F = ${parts} = ${w.F}$: the ${w.name[0]}.`, `$F = ${parts} = ${w.F}$ で、${w.name[1]}です。`]],
          set: bSet(G, code),
        };
      }
      const opts = [w.name, ...r.sample(Object.values(G.names).filter((x, i, a) => x[0] !== w.name[0] && a.findIndex((y) => y[0] === x[0]) === i), 3)];
      return {
        q: [`A Wythoff polyhedron of $${G.tex}$ has $V = ${w.V}$ vertices, and its faces are ${[...new Set(w.faces.map((f) => f.sides))].map((k) => `${k}-gons`).join(' and ')}. Which one is it?`, `$${G.tex}$ のワイトフ多面体で、頂点は $V = ${w.V}$ 個、面は${[...new Set(w.faces.map((f) => f.sides))].map((k) => `${k} 角形`).join('と')}です。どれですか。`],
        a: { type: 'choice', opts, v: 0 },
        hint: ['$V = |W|/|W_J|$ tells you how many nodes are unringed; the face kinds tell you which.', '$V = |W|/|W_J|$ から輪のない頂点の数が、面の種類からどれかがわかります。'],
        sol: [[`$|W|/V = ${G.order}/${w.V} = ${G.order / w.V}$ is the order of the seed's stabiliser, so ${w.J.length} node${w.J.length === 1 ? ' is' : 's are'} unringed.`, `$|W|/V = ${G.order}/${w.V} = ${G.order / w.V}$ は種の点の固定部分群の位数なので、輪のない頂点は ${w.J.length} 個です。`],
          [`The faces are ${w.faces.map((f) => `${f.count} ${POLYN[f.sides][0]}`).join(' and ')}, which is the ${w.name[0]}, rings $${ringTex(w.b)}$.`, `面は${w.faces.map((f) => `${POLYN[f.sides][1]} ${f.count} 枚`).join('と')}で、これは輪 $${ringTex(w.b)}$ の${w.name[1]}です。`]],
        set: bSet(G, code),
      };
    },
  ];

  /* ---------------- roots-dynkin ---------------- */
  const dset = (o) => ({ n: 2, mult: 1, mpos: 1, dir: 0, bp: 0, bl: 1, cyc: 0, ...o });
  const detT = (p, q, r) => p * q + q * r + r * p - p * q * r;
  // controls that draw the star T(p, q, r) (arms of p, q, r nodes counting the centre), or undefined if out of reach
  const starSet = (p, q, r) => {
    const s = [p, q, r].sort((x, y) => x - y), bl = s[0] - 1, n = s[1] + s[2] - 1;
    return bl <= 3 && n <= 8 ? dset({ n, bp: s[1], bl }) : undefined;
  };
  const CLS3 = [['finite type', '有限型'], ['affine type', 'アフィン型'], ['indefinite type', '不定型']];
  const LINES = { 0: ['no bond', '結合なし'], 1: ['a single bond', '単結合'], 2: ['a double bond', '二重結合'], 3: ['a triple bond', '三重結合'] };

  Q['roots-dynkin'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(2, 8);
        return {
          q: [`What is the determinant of the Cartan matrix of $A_{${k}}$, a chain of $${k}$ nodes joined by single bonds?`, `単結合でつながった $${k}$ 個の頂点の鎖 $A_{${k}}$ のカルタン行列の行列式はいくらですか。`],
          a: { type: 'int', v: k + 1 },
          hint: ['Expand along the last row: $d_n = 2d_{n-1} - d_{n-2}$ with $d_1 = 2$, $d_2 = 3$.', '最後の行で展開します。$d_1 = 2$、$d_2 = 3$ として $d_n = 2d_{n-1} - d_{n-2}$ です。'],
          sol: [['The tridiagonal matrix with $2$ on the diagonal and $-1$ beside it has $d_n = 2d_{n-1} - d_{n-2}$, and $d_1 = 2$, $d_2 = 3$ give $d_n = n + 1$.', '対角に $2$、その隣に $-1$ が並ぶ三重対角行列では $d_n = 2d_{n-1} - d_{n-2}$ で、$d_1 = 2$、$d_2 = 3$ から $d_n = n + 1$ です。'],
            [`$\\det A = ${k + 1}$, positive for every $n$: all $A_n$ are of finite type. The determinant is also the order of the centre of $SU(${k + 1})$.`, `$\\det A = ${k + 1}$ はどの $n$ でも正で、$A_n$ はすべて有限型です。この行列式は $SU(${k + 1})$ の中心の位数でもあります。`]],
          set: dset({ n: k }),
        };
      }
      if (form === 1) {
        const k = r.int(2, 3), askLong = r.chance(0.5), v = askLong ? -k : -1;
        return {
          q: [`Simple roots $\\alpha_1$ (long) and $\\alpha_2$ (short) are joined by ${LINES[k][0]}. With $a_{ij} = 2(\\alpha_i,\\alpha_j)/(\\alpha_j,\\alpha_j)$, what is $a_{${askLong ? '12' : '21'}}$?`, `単純ルート $\\alpha_1$（長い）と $\\alpha_2$（短い）が${LINES[k][1]}で結ばれています。$a_{ij} = 2(\\alpha_i,\\alpha_j)/(\\alpha_j,\\alpha_j)$ とするとき、$a_{${askLong ? '12' : '21'}}$ はいくらですか。`],
          a: { type: 'int', v },
          hint: [`${k} lines means $4\\cos^2\\theta = ${k}$ and $|\\alpha_1|^2 = ${k}\\,|\\alpha_2|^2$.`, `線が ${k} 本なら $4\\cos^2\\theta = ${k}$、$|\\alpha_1|^2 = ${k}\\,|\\alpha_2|^2$ です。`],
          sol: [[`$a_{12}a_{21} = ${k}$ and $a_{12}/a_{21} = |\\alpha_1|^2/|\\alpha_2|^2 = ${k}$, with both negative, so $a_{12} = -${k}$ and $a_{21} = -1$.`, `$a_{12}a_{21} = ${k}$、$a_{12}/a_{21} = |\\alpha_1|^2/|\\alpha_2|^2 = ${k}$ で、どちらも負なので $a_{12} = -${k}$、$a_{21} = -1$ です。`],
            [`So $a_{${askLong ? '12' : '21'}} = ${v}$: the row of the long root carries the $-${k}$. This is the Cartan matrix of $${k === 2 ? 'B_2' : 'G_2'}$.`, `したがって $a_{${askLong ? '12' : '21'}} = ${v}$ です。長いルートの行に $-${k}$ が入ります。これは $${k === 2 ? 'B_2' : 'G_2'}$ のカルタン行列です。`]],
          set: dset({ n: 2, mult: k, mpos: 1, dir: 0 }),
        };
      }
      const k = r.int(0, 3), deg = [90, 120, 135, 150][k];
      return {
        q: [`Two simple roots are joined by ${LINES[k][0]} in a Dynkin diagram. What is the angle between them, in degrees?`, `ディンキン図形で二つの単純ルートが${LINES[k][1]}で結ばれています（または結ばれていません）。そのなす角は何度ですか。`],
        a: { type: 'num', v: deg, tol: 0.5, unit: ['°', '°'] },
        hint: ['The number of lines is $4\\cos^2\\theta$, and simple roots meet at an angle of $90^\\circ$ or more.', '線の本数は $4\\cos^2\\theta$ で、単純ルートどうしは $90^\\circ$ 以上の角で交わります。'],
        sol: [[`$4\\cos^2\\theta = ${k}$ gives $\\cos\\theta = ${k === 0 ? '0' : `-\\sqrt{${k}}/2`}$, taking the sign for an obtuse angle.`, `$4\\cos^2\\theta = ${k}$ から、鈍角の符号をとって $\\cos\\theta = ${k === 0 ? '0' : `-\\sqrt{${k}}/2`}$ です。`],
          [`$\\theta = ${deg}^\\circ$, and the product $s_1s_2$ has order $${[2, 3, 4, 6][k]}$.`, `$\\theta = ${deg}^\\circ$ で、積 $s_1s_2$ の位数は $${[2, 3, 4, 6][k]}$ です。`]],
        set: k > 0 ? dset({ n: 2, mult: k }) : undefined,
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k1 = r.int(1, 3), k2 = r.int(1, 3), d = 8 - 2 * (k1 + k2);
        const B = [[2, `-\\sqrt{${k1}}`, 0], [`-\\sqrt{${k1}}`, 2, `-\\sqrt{${k2}}`], [0, `-\\sqrt{${k2}}`, 2]].map((row) => row.map((x) => (x === '-\\sqrt{1}' ? '-1' : x)));
        const set = k1 === 1 && k2 === 1 ? dset({ n: 3 }) : k2 === 1 ? dset({ n: 3, mult: k1, mpos: 1 }) : k1 === 1 ? dset({ n: 3, mult: k2, mpos: 2 }) : undefined;
        return {
          q: [`A chain of three nodes has ${LINES[k1][0]} between nodes 1 and 2 and ${LINES[k2][0]} between nodes 2 and 3. Its Gram matrix is $B = ${mat(B)}$. What is $\\det B$ (which equals $\\det A$)?`, `3 個の頂点の鎖で、頂点 1 と 2 の間が${LINES[k1][1]}、頂点 2 と 3 の間が${LINES[k2][1]}です。グラム行列は $B = ${mat(B)}$ です。$\\det B$（$\\det A$ に等しい）はいくらですか。`],
          a: { type: 'int', v: d },
          hint: ['Expand along the first row.', '第 1 行で展開します。'],
          sol: [[`$\\det B = 2\\,(2\\cdot 2 - ${k2}) - ${k1}\\cdot 2 = 8 - 2\\,(${k1} + ${k2}) = ${d}$.`, `$\\det B = 2\\,(2\\cdot 2 - ${k2}) - ${k1}\\cdot 2 = 8 - 2\\,(${k1} + ${k2}) = ${d}$ です。`],
            [d > 0 ? `Positive, and the $2\\times2$ corners are positive too, so $B$ is positive definite: finite type${k1 + k2 === 2 ? ' ($A_3$)' : ' ($B_3$ or $C_3$)'}.` : d === 0 ? 'Zero: $B$ is positive semidefinite and singular, an affine diagram. Three nodes already reach the boundary.' : 'Negative: with the positive corner $2$ this forces a negative eigenvalue, so the diagram is indefinite and no finite reflection group has it.',
              d > 0 ? `正で、$2\\times2$ の小行列式も正なので、$B$ は正定値で有限型${k1 + k2 === 2 ? '（$A_3$）' : '（$B_3$ または $C_3$）'}です。` : d === 0 ? '0 です。$B$ は半正定値で特異なのでアフィン図形です。頂点三つですでに境界に達しています。' : '負です。正の小行列式 $2$ と合わせると負の固有値があることになり、不定型で、この図形をもつ有限鏡映群はありません。']],
          set,
        };
      }
      if (form === 1) {
        let p, q, s;
        do { p = r.int(2, 4); q = r.int(2, 6); s = r.int(2, 7); } while (p > q || q > s);
        const d = detT(p, q, s), c = d > 0 ? 0 : d === 0 ? 1 : 2;
        return {
          q: [`A star-shaped Dynkin diagram $T_{${p},${q},${s}}$ has three arms of $${p}$, $${q}$ and $${s}$ nodes (each counting the centre), single bonds only. Is it of finite, affine or indefinite type?`, `星形のディンキン図形 $T_{${p},${q},${s}}$ は、中心を含めてそれぞれ $${p}$、$${q}$、$${s}$ 個の頂点をもつ 3 本の腕からなり、結合はすべて単結合です。有限型、アフィン型、不定型のどれですか。`],
          a: { type: 'choice', opts: CLS3, v: c, fixed: true },
          hint: ['$\\det A(T_{p,q,r}) = pq + qr + rp - pqr = pqr\\,(\\tfrac1p + \\tfrac1q + \\tfrac1r - 1)$.', '$\\det A(T_{p,q,r}) = pq + qr + rp - pqr = pqr\\,(\\tfrac1p + \\tfrac1q + \\tfrac1r - 1)$ です。'],
          sol: [[`$\\det A = ${p * q} + ${q * s} + ${s * p} - ${p * q * s} = ${d}$, so $\\tfrac1${p} + \\tfrac1${q} + \\tfrac1${s}$ is ${d > 0 ? 'greater than' : d === 0 ? 'equal to' : 'less than'} $1$.`, `$\\det A = ${p * q} + ${q * s} + ${s * p} - ${p * q * s} = ${d}$ なので、$\\tfrac1${p} + \\tfrac1${q} + \\tfrac1${s}$ は $1$ ${d > 0 ? 'より大きい' : d === 0 ? 'に等しい' : 'より小さい'}です。`],
            [`For a star the sign of the determinant decides the type, since lengthening an arm only lowers $\\sum 1/p$: ${CLS3[c][0]}${d > 0 ? ' (the stars with $\\sum 1/p > 1$ are $D_n$, $E_6$, $E_7$ and $E_8$)' : d === 0 ? ' ($\\tilde E_6$, $\\tilde E_7$ or $\\tilde E_8$)' : ''}.`, `腕を伸ばすと $\\sum 1/p$ は小さくなるだけなので、星形では行列式の符号で型が決まります。${CLS3[c][1]}です${d > 0 ? '（$\\sum 1/p > 1$ の星形は $D_n$、$E_6$、$E_7$、$E_8$ です）' : d === 0 ? '（$\\tilde E_6$、$\\tilde E_7$、$\\tilde E_8$ のどれか）' : ''}。`]],
          set: starSet(p, q, s),
        };
      }
      const T = r.pick([
        { tex: (k) => `A_{${k}}`, rng: [2, 8], h: (k) => k + 1, pos: (k) => (k * (k + 1)) / 2, f: 'n(n+1)/2', set: (k) => dset({ n: k }) },
        { tex: (k) => `B_{${k}}`, rng: [3, 8], h: (k) => 2 * k, pos: (k) => k * k, f: 'n^2', set: (k) => dset({ n: k, mult: 2, mpos: k - 1 }) },
        { tex: (k) => `D_{${k}}`, rng: [4, 9], h: (k) => 2 * k - 2, pos: (k) => k * (k - 1), f: 'n(n-1)', set: (k) => dset({ n: k - 1, bp: k - 2 }) },
        { tex: (k) => `E_{${k}}`, rng: [6, 8], h: (k) => ({ 6: 12, 7: 18, 8: 30 })[k], pos: (k) => ({ 6: 36, 7: 63, 8: 120 })[k], f: null, set: (k) => dset({ n: k - 1, bp: 3 }) },
      ]);
      const k = r.int(T.rng[0], T.rng[1]), np = T.pos(k);
      return {
        q: [`$${T.tex(k)}$ has $${np}$ positive roots${T.f ? ` ($${T.f}$ for rank $n$)` : ''}. What is its Coxeter number $h = |\\Phi|/n$, the number of roots divided by the rank?`, `$${T.tex(k)}$ の正のルートは $${np}$ 個です${T.f ? `（階数 $n$ では $${T.f}$）` : ''}。コクセター数 $h = |\\Phi|/n$、つまりルートの個数を階数で割った値はいくらですか。`],
        a: { type: 'int', v: T.h(k) },
        hint: ['There are as many negative roots as positive ones.', '負のルートは正のルートと同じ数だけあります。'],
        sol: [[`$|\\Phi| = 2\\cdot ${np} = ${2 * np}$ and the rank is $${k}$.`, `$|\\Phi| = 2\\cdot ${np} = ${2 * np}$ で、階数は $${k}$ です。`],
          [`$h = ${2 * np}/${k} = ${T.h(k)}$. It is also the order of the product of all the simple reflections, a Coxeter element.`, `$h = ${2 * np}/${k} = ${T.h(k)}$ です。これはすべての単純鏡映の積（コクセター元）の位数でもあります。`]],
        set: T.set(k),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [p, q] = r.pick([[2, 2], [2, 3], [2, 4], [3, 3], [2, 5], [3, 4]]);
        return {
          q: [`Give $\\det A$ for the star $T_{${p},${q},r}$ (arms of $${p}$, $${q}$ and $r$ nodes, each counting the centre) as a function of $r$.`, `星形 $T_{${p},${q},r}$（中心を含めて $${p}$、$${q}$、$r$ 個の頂点をもつ腕）の $\\det A$ を $r$ の関数として答えてください。`],
          a: { type: 'expr', v: `${p * q} + ${p + q}*r - ${p * q}*r`, vars: ['r'], lhs: ['$\\det A =$', '$\\det A =$'] },
          hint: ['Use $\\det A(T_{p,q,r}) = pq + qr + rp - pqr$, or remove the end node of the third arm and expand: $d_r = 2d_{r-1} - d_{r-2}$, which is linear in $r$.', '$\\det A(T_{p,q,r}) = pq + qr + rp - pqr$ を使うか、3 本目の腕の端の頂点で展開します。$d_r = 2d_{r-1} - d_{r-2}$ なので $r$ について一次式です。'],
          sol: [[`$\\det A = ${p}\\cdot ${q} + ${q}r + r\\cdot ${p} - ${p}\\cdot ${q}\\,r = ${terms([[p * q, ''], [p + q - p * q, 'r']])}$.`, `$\\det A = ${p}\\cdot ${q} + ${q}r + r\\cdot ${p} - ${p}\\cdot ${q}\\,r = ${terms([[p * q, ''], [p + q - p * q, 'r']])}$ です。`],
            [p + q - p * q === 0 ? 'It is constant: every $T_{2,2,r}$ is $D_{r+2}$, with determinant $4$, and all are finite.' : `It decreases by $${p * q - p - q}$ for each node added to the third arm, so the series of finite diagrams ends when it reaches $0$${p === 2 && q === 3 ? ': $6 - r$ gives $E_6, E_7, E_8$ at $r = 3, 4, 5$ and $\\tilde E_8$ at $r = 6$' : ''}.`,
              p + q - p * q === 0 ? '定数です。$T_{2,2,r}$ はどれも行列式 $4$ の $D_{r+2}$ で、すべて有限型です。' : `3 本目の腕に頂点を一つ加えるごとに $${p * q - p - q}$ ずつ減るので、0 に達したところで有限型の系列が終わります${p === 2 && q === 3 ? '。$6 - r$ は $r = 3, 4, 5$ で $E_6, E_7, E_8$、$r = 6$ で $\\tilde E_8$ を与えます' : ''}。`]],
          set: starSet(p, q, 3),
        };
      }
      if (form === 1) {
        const [p, q] = r.pick([[2, 3], [2, 4], [3, 3]]), s = (p * q) / (p * q - p - q);
        return {
          q: [`For which number $r$ of nodes in the third arm is the star $T_{${p},${q},r}$ an affine diagram?`, `3 本目の腕の頂点の数 $r$ がいくつのとき、星形 $T_{${p},${q},r}$ はアフィン図形になりますか。`],
          a: { type: 'int', v: s },
          hint: ['Affine means $\\det A = 0$ with every proper subdiagram finite; for a star, $\\tfrac1p + \\tfrac1q + \\tfrac1r = 1$.', 'アフィン型とは、$\\det A = 0$ で真の部分図形がすべて有限型であることです。星形では $\\tfrac1p + \\tfrac1q + \\tfrac1r = 1$ です。'],
          sol: [[`$${p * q} + ${p + q}r - ${p * q}r = 0$ gives $r = ${p * q}/${p * q - p - q} = ${s}$.`, `$${p * q} + ${p + q}r - ${p * q}r = 0$ から $r = ${p * q}/${p * q - p - q} = ${s}$ です。`],
            [`$T_{${p},${q},${s}}$ is $${({ '2,3': '\\tilde E_8', '2,4': '\\tilde E_7', '3,3': '\\tilde E_6' })[p + ',' + q]}$: one node fewer gives a finite $E$ diagram, one more an indefinite one.`, `$T_{${p},${q},${s}}$ は $${({ '2,3': '\\tilde E_8', '2,4': '\\tilde E_7', '3,3': '\\tilde E_6' })[p + ',' + q]}$ です。頂点を一つ減らすと有限型の $E$ 図形、一つ増やすと不定型になります。`]],
          set: starSet(p, q, s),
        };
      }
      const leaves = r.pick([3, 4]), c = r.int(1, 3), l = Array.from({ length: leaves }, () => r.int(0, 2));
      const qv = c * c + l.reduce((s, x) => s + x * x, 0) - c * l.reduce((s, x) => s + x, 0);
      return {
        q: [`A star has a centre joined by single bonds to $${leaves}$ end nodes. Put $x = ${c}$ on the centre and $${l.join(',\\ ')}$ on the end nodes. Compute $q(x) = \\sum_i x_i^2 - \\sum_{\\text{bonds}} x_ix_j = \\tfrac12 x^{\\mathsf T}Bx$.`, `中心が単結合で $${leaves}$ 個の端の頂点につながる星形があります。中心に $x = ${c}$、端の頂点に $${l.join(',\\ ')}$ をおきます。$q(x) = \\sum_i x_i^2 - \\sum_{\\text{結合}} x_ix_j = \\tfrac12 x^{\\mathsf T}Bx$ を計算してください。`],
        a: { type: 'int', v: qv },
        hint: ['Every bond joins the centre to an end node.', 'どの結合も中心と端の頂点を結びます。'],
        sol: [[`Squares: $${c * c} + ${l.map((x) => x * x).join(' + ')} = ${c * c + l.reduce((s, x) => s + x * x, 0)}$. Bonds: $${c}\\cdot(${l.join(' + ')}) = ${c * l.reduce((s, x) => s + x, 0)}$.`, `2 乗の和：$${c * c} + ${l.map((x) => x * x).join(' + ')} = ${c * c + l.reduce((s, x) => s + x * x, 0)}$。結合：$${c}\\cdot(${l.join(' + ')}) = ${c * l.reduce((s, x) => s + x, 0)}$。`],
          [`$q(x) = ${qv}$. ${leaves === 3 ? 'With three end nodes this is $D_4$, positive definite, so $q > 0$ for every non-zero $x$.' : `With four end nodes this is $\\tilde D_4$: $q(2;1,1,1,1) = 0$, so $q$ is only semidefinite and the diagram is affine${qv <= 0 ? ', as this value already shows' : ''}.`}`, `$q(x) = ${qv}$ です。${leaves === 3 ? '端の頂点が三つなら $D_4$ で正定値なので、0 でないどの $x$ でも $q > 0$ です。' : `端の頂点が四つなら $\\tilde D_4$ で、$q(2;1,1,1,1) = 0$ なので $q$ は半正定値にすぎず、図形はアフィン型です${qv <= 0 ? '。この値がすでにそれを示しています' : ''}。`}`]],
        set: leaves === 3 ? dset({ n: 3, bp: 2, bl: 1 }) : undefined,
      };
    },
  ];
})();
