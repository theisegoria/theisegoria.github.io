'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, terms } = P.util;
  const r2 = (x) => Math.round(x * 100) / 100;
  // (x + a) and (x^2 - b) as TeX with the numbers put in
  const lin = (a) => (a === 0 ? 'x' : `(x ${a < 0 ? '-' : '+'} ${n(Math.abs(a))})`);
  const quad = (b) => (b === 0 ? 'x^2' : `(x^2 ${b < 0 ? '+' : '-'} ${n(Math.abs(b))})`);
  const fam = (a, b) => `y^2 = ${lin(a)}${quad(b)}`;

  /* ---------------- plane-curve-singularities ---------------- */
  Q['plane-curve-singularities'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.nz(-2, 2), b = r.int(1, 4), x0 = r.int(-2, 3), y0 = r.nz(-3, 3), fx = -(3 * x0 * x0 + 2 * a * x0 - b);
        return {
          q: [`Let $f(x,y) = y^2 - ${lin(a)}${quad(b)}$. What is the partial derivative $f_x$ at the point $(${x0}, ${y0})$?`, `$f(x,y) = y^2 - ${lin(a)}${quad(b)}$ とします。点 $(${x0}, ${y0})$ での偏微分 $f_x$ はいくらですか。`],
          a: { type: 'int', v: fx },
          hint: ['Expand the product first: $p(x) = x^3 + a x^2 - b x - ab$, and $f_x = -p\'(x)$.', 'まず積を展開します。$p(x) = x^3 + a x^2 - b x - ab$ で、$f_x = -p\'(x)$ です。'],
          sol: [[`$p(x) = ${terms([[1, 'x^3'], [a, 'x^2'], [-b, 'x'], [-a * b, '']])}$, so $p'(x) = ${terms([[3, 'x^2'], [2 * a, 'x'], [-b, '']])}$.`, `$p(x) = ${terms([[1, 'x^3'], [a, 'x^2'], [-b, 'x'], [-a * b, '']])}$ なので、$p'(x) = ${terms([[3, 'x^2'], [2 * a, 'x'], [-b, '']])}$ です。`],
            [`At $x = ${x0}$: $p'(${x0}) = ${-fx}$, and $f_x = -p'(x) = ${fx}$. It does not depend on $y$.`, `$x = ${x0}$ では $p'(${x0}) = ${-fx}$ で、$f_x = -p'(x) = ${fx}$ です。$y$ にはよりません。`]],
          set: { a, b },
        };
      }
      if (form === 1) {
        const a = r.pick([-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2]), b = r2(a * a);
        return {
          q: [`The curve $${fam(a, b)}$ has exactly one singular point, and it lies on the $x$ axis. What is its $x$ coordinate?`, `曲線 $${fam(a, b)}$ には特異点がちょうど一つあり、$x$ 軸上にあります。その $x$ 座標はいくらですか。`],
          a: { type: 'num', v: -a, tol: 1e-6 },
          hint: ['Factor $x^2 - b$ and look for a root of $p$ that appears twice.', '$x^2 - b$ を因数分解して、$p$ の根のうち 2 回現れるものを探します。'],
          sol: [[`$x^2 - ${n(b)} = (x - ${n(Math.abs(a))})(x + ${n(Math.abs(a))})$, so $p(x) = ${lin(a)}^2 ${lin(-a)}$.`, `$x^2 - ${n(b)} = (x - ${n(Math.abs(a))})(x + ${n(Math.abs(a))})$ なので、$p(x) = ${lin(a)}^2 ${lin(-a)}$ です。`],
            [`The double root is $x = ${n(-a)}$. There $p = p' = 0$, so $f = f_x = f_y = 0$ at $(${n(-a)}, 0)$: the singular point.`, `重根は $x = ${n(-a)}$ です。そこでは $p = p' = 0$ なので、$(${n(-a)}, 0)$ で $f = f_x = f_y = 0$ となります。これが特異点です。`]],
          set: { a, b },
        };
      }
      const a = r.pick([-2, -1, 1, 2]), b = r.int(-1, 3), disc = 4 * b * (a * a - b) ** 2;
      return {
        q: [`For $${fam(a, b)}$, compute the discriminant $4b\\,(a^2 - b)^2$ of the cubic on the right, with $a = ${a}$ and $b = ${b}$.`, `$${fam(a, b)}$ について、右辺の 3 次式の判別式 $4b\\,(a^2 - b)^2$ を、$a = ${a}$、$b = ${b}$ として計算してください。`],
        a: { type: 'int', v: disc },
        hint: ['Substitute; the curve is singular exactly when the result is $0$.', '代入します。結果が $0$ のとき、かつそのときに限り、曲線は特異です。'],
        sol: [[`$a^2 - b = ${a * a} - ${b < 0 ? `(${b})` : b} = ${a * a - b}$, so $4b\\,(a^2-b)^2 = 4 \\cdot ${b < 0 ? `(${b})` : b} \\cdot ${(a * a - b) ** 2} = ${disc}$.`, `$a^2 - b = ${a * a} - ${b < 0 ? `(${b})` : b} = ${a * a - b}$ なので、$4b\\,(a^2-b)^2 = 4 \\cdot ${b < 0 ? `(${b})` : b} \\cdot ${(a * a - b) ** 2} = ${disc}$ です。`],
          [disc === 0 ? 'It is zero: the cubic has a repeated root and the curve has a singular point.' : disc > 0 ? 'It is positive: three different real roots, so the curve is smooth with an oval and an unbounded branch.' : 'It is negative: one real root, so the curve is smooth and in one piece.',
            disc === 0 ? '0 です。3 次式は重根をもち、曲線には特異点があります。' : disc > 0 ? '正です。異なる実根が三つあり、曲線は滑らかで、卵形と無限にのびる枝からなります。' : '負です。実根は一つで、曲線は滑らかで一つながりです。']],
        set: { a, b },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const onLine = r.chance(0.5), a = onLine ? r.pick([0.5, 1, 1.5, 2]) : r.pick([-2, -1.5, -1, -0.5]), b = onLine ? 0 : r2(a * a), x0 = onLine ? 0 : -a, pp = 6 * x0 + 2 * a, m = Math.sqrt(pp / 2);
        return {
          q: [`The curve $${fam(a, b)}$ has a node at $(${n(x0)}, 0)$. What is the positive slope of its two tangent lines there? Three decimals.`, `曲線 $${fam(a, b)}$ は $(${n(x0)}, 0)$ に結節点をもちます。そこでの 2 本の接線の傾きのうち、正のものはいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: m, tol: 0.0015, show: Number.isInteger(pp / 2) && !Number.isInteger(m) ? `\\sqrt{${pp / 2}}` : undefined },
          hint: ['Near a double root $x_0$ of $p$, $p(x) \\approx \\tfrac12 p\'\'(x_0)(x - x_0)^2$.', '$p$ の重根 $x_0$ の近くでは $p(x) \\approx \\tfrac12 p\'\'(x_0)(x - x_0)^2$ です。'],
          sol: [[`$p''(x) = 6x + 2a$, so $p''(${n(x0)}) = ${n(pp)}$.`, `$p''(x) = 6x + 2a$ なので、$p''(${n(x0)}) = ${n(pp)}$ です。`],
            [`Near the node $y^2 \\approx ${n(pp / 2)}\\,(x - ${n(x0)})^2$, so $y \\approx \\pm\\sqrt{${n(pp / 2)}}\\,(x - ${n(x0)})$.`, `結節点の近くでは $y^2 \\approx ${n(pp / 2)}\\,(x - ${n(x0)})^2$ なので、$y \\approx \\pm\\sqrt{${n(pp / 2)}}\\,(x - ${n(x0)})$ です。`],
            [`The slopes are $\\pm ${n(m, 3)}$: two different real tangent lines, which is what makes the point a node.`, `傾きは $\\pm ${n(m, 3)}$ です。異なる 2 本の実接線があることが、この点が結節点であるということです。`]],
          set: { a, b },
        };
      }
      if (form === 1) {
        const cases = [
          () => { const a = r.pick([0.5, 1, 1.5, 2]); return [a, 0, 0]; },
          () => { const a = r.pick([-2, -1.5, -1, -0.5]); return [a, 0, 1]; },
          () => { const a = r.pick([-2, -1.5, -1, -0.5]); return [a, r2(a * a), 0]; },
          () => { const a = r.pick([0.5, 1, 1.5, 2]); return [a, r2(a * a), 1]; },
          () => [0, 0, 2],
          () => { const a = r.pick([-1, 1, 2]); return [a, r.pick([-1, 0.5, 2, 3]), 3]; },
        ];
        const [a, b, ans] = cases[r.int(0, 5)]();
        const x0 = b === 0 ? 0 : -a, pp = 6 * x0 + 2 * a;
        return {
          q: [`What kind of point does the real curve $${fam(a, b)}$ have on the $x$ axis where $p$ has its repeated root, if it has one?`, `実曲線 $${fam(a, b)}$ は、$p$ が重根をもつ $x$ 軸上の点で（もしあれば）どのような点をもちますか。`],
          a: { type: 'choice', opts: [['A node: two real branches cross', '結節点：二つの実の枝が交わる'], ['An isolated real point', '孤立した実点'], ['A cusp', '尖点'], ['There is no repeated root: the curve is smooth', '重根はなく、曲線は滑らか']], v: ans, fixed: true },
          hint: ['Find the double root $x_0$ of $p(x) = (x+a)(x^2-b)$, then look at the sign of $p\'\'(x_0) = 6x_0 + 2a$.', '$p(x) = (x+a)(x^2-b)$ の重根 $x_0$ を求め、$p\'\'(x_0) = 6x_0 + 2a$ の符号を見ます。'],
          sol: ans === 3
            ? [[`The roots of $p$ are $${n(-a)}$ and, ${b > 0 ? `$\\pm\\sqrt{${n(b)}}$` : 'no further real ones'}. A repeated root needs $b = 0$ or $b = a^2 = ${n(a * a)}$, and $b = ${n(b)}$ is neither.`, `$p$ の根は $${n(-a)}$ と${b > 0 ? `$\\pm\\sqrt{${n(b)}}$` : '、ほかに実根はありません'}。重根があるには $b = 0$ または $b = a^2 = ${n(a * a)}$ が必要ですが、$b = ${n(b)}$ はどちらでもありません。`],
              ['With no repeated root there is no point where $f = f_x = f_y = 0$, so the curve is smooth.', '重根がなければ $f = f_x = f_y = 0$ となる点はないので、曲線は滑らかです。']]
            : [[`The repeated root is $x_0 = ${n(x0)}$${b === 0 ? ', since $x^2$ is a factor' : `, since $x^2 - ${n(b)}$ contains the factor $${lin(a)}$`}.`, `重根は $x_0 = ${n(x0)}$ です。${b === 0 ? '$x^2$ が因子だからです' : `$x^2 - ${n(b)}$ が因子 $${lin(a)}$ を含むからです`}。`],
              [`$p''(x_0) = 6(${n(x0)}) + 2(${n(a)}) = ${n(pp)}$.`, `$p''(x_0) = 6(${n(x0)}) + 2(${n(a)}) = ${n(pp)}$ です。`],
              [pp > 0 ? 'It is positive, so near the point $y^2$ equals a positive multiple of $(x-x_0)^2$: two real lines cross, a node.' : pp < 0 ? 'It is negative, so near the point $y^2$ equals a negative multiple of $(x-x_0)^2$, which only $(x_0, 0)$ itself satisfies: an isolated real point.' : 'It is zero, so the quadratic part is just $y^2$ and the curve is $y^2 = x^3$: a cusp.',
                pp > 0 ? '正なので、この点の近くで $y^2$ は $(x-x_0)^2$ の正の定数倍に等しく、二つの実直線が交わります。結節点です。' : pp < 0 ? '負なので、この点の近くで $y^2$ は $(x-x_0)^2$ の負の定数倍に等しく、これを満たすのは $(x_0, 0)$ だけです。孤立した実点です。' : '0 なので、2 次の部分は $y^2$ だけになり、曲線は $y^2 = x^3$ です。尖点です。']],
          set: { a, b },
        };
      }
      const rr = r.nz(-3, 3); let s = r.nz(-4, 4); if (s === rr) s = rr + (rr > 0 ? -1 : 1) * 2; if (s === 0) s = 5;
      const c2 = -(2 * rr + s), c1 = rr * rr + 2 * rr * s, c0 = -rr * rr * s;
      return {
        q: [`The curve $y^2 = ${terms([[1, 'x^3'], [c2, 'x^2'], [c1, 'x'], [c0, '']])}$ has one singular point. What is its $x$ coordinate?`, `曲線 $y^2 = ${terms([[1, 'x^3'], [c2, 'x^2'], [c1, 'x'], [c0, '']])}$ には特異点が一つあります。その $x$ 座標はいくらですか。`],
        a: { type: 'int', v: rr },
        hint: ['A singular point has $y = 0$ and $p(x) = p\'(x) = 0$: solve the quadratic $p\'(x) = 0$ and test both roots in $p$.', '特異点では $y = 0$ かつ $p(x) = p\'(x) = 0$ です。2 次方程式 $p\'(x) = 0$ を解き、二つの根を $p$ に代入して確かめます。'],
        sol: [[`$f_y = 2y = 0$ gives $y = 0$, and $f_x = -p'(x)$ with $p'(x) = ${terms([[3, 'x^2'], [2 * c2, 'x'], [c1, '']])}$.`, `$f_y = 2y = 0$ から $y = 0$ で、$f_x = -p'(x)$、$p'(x) = ${terms([[3, 'x^2'], [2 * c2, 'x'], [c1, '']])}$ です。`],
          [`$p'(x) = 0$ at $x = ${rr}$ and $x = ${n((rr + 2 * s) / 3, 4)}$. Only $x = ${rr}$ is also a root of $p$.`, `$p'(x) = 0$ となるのは $x = ${rr}$ と $x = ${n((rr + 2 * s) / 3, 4)}$ です。このうち $p$ の根でもあるのは $x = ${rr}$ だけです。`],
          [`Indeed $p(x) = (x ${rr < 0 ? '+' : '-'} ${Math.abs(rr)})^2 (x ${s < 0 ? '+' : '-'} ${Math.abs(s)})$, and the singular point $(${rr}, 0)$ is ${rr > s ? 'a node' : 'an isolated real point'} because $p''(${rr}) = ${2 * (rr - s)}$.`, `実際 $p(x) = (x ${rr < 0 ? '+' : '-'} ${Math.abs(rr)})^2 (x ${s < 0 ? '+' : '-'} ${Math.abs(s)})$ で、$p''(${rr}) = ${2 * (rr - s)}$ なので、特異点 $(${rr}, 0)$ は${rr > s ? '結節点' : '孤立した実点'}です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.pick([-1.9, -1.7, -1.6, -1.3, -1.2, -0.8, -0.7, 0.6, 0.9, 1.1, 1.4, 1.8]), b = r2(a * a);
        return {
          q: [`In the family $y^2 = (x + a)(x^2 - b)$ fix $a = ${n(a)}$. Apart from $b = 0$, for which value of $b$ is the curve singular?`, `族 $y^2 = (x + a)(x^2 - b)$ で $a = ${n(a)}$ に固定します。$b = 0$ 以外で、曲線が特異になる $b$ の値はいくらですか。`],
          a: { type: 'num', v: b, tol: 1e-6 },
          hint: ['The roots of $p$ are $-a$ and $\\pm\\sqrt b$. When do two of them coincide?', '$p$ の根は $-a$ と $\\pm\\sqrt b$ です。そのうち二つが一致するのはいつですか。'],
          sol: [['A singular point needs a repeated root of $p$. The roots $\\pm\\sqrt b$ coincide only for $b = 0$.', '特異点があるには $p$ が重根をもつ必要があります。根 $\\pm\\sqrt b$ が一致するのは $b = 0$ のときだけです。'],
            [`Otherwise $-a = ${n(-a)}$ must equal $\\sqrt b$ or $-\\sqrt b$, that is $b = a^2 = ${n(b)}$.`, `それ以外では $-a = ${n(-a)}$ が $\\sqrt b$ か $-\\sqrt b$ に等しくなければならず、$b = a^2 = ${n(b)}$ です。`],
            [`There the singular point $(${n(-a)}, 0)$ is ${a < 0 ? 'a node, where the oval and the branch touch' : 'an isolated point, the oval shrunk to nothing'}, since $p''(-a) = -4a = ${n(-4 * a)}$.`, `このとき $p''(-a) = -4a = ${n(-4 * a)}$ なので、特異点 $(${n(-a)}, 0)$ は${a < 0 ? '卵形と枝が触れ合う結節点' : '卵形がつぶれて残った孤立点'}です。`]],
          set: { a, b },
        };
      }
      if (form === 1) {
        const c = r.nz(-4, 4), d = r.nz(-3, 3);
        return {
          q: [`On the curve $y^2 = ${terms([[1, 'x^3'], [c, 'x'], [d, '']])}$, at a point with $y \\ne 0$, what is the slope $dy/dx$ of the tangent line, as an expression in $x$ and $y$?`, `曲線 $y^2 = ${terms([[1, 'x^3'], [c, 'x'], [d, '']])}$ の上の $y \\ne 0$ である点で、接線の傾き $dy/dx$ を $x$ と $y$ の式で表してください。`],
          a: { type: 'expr', v: `(3x^2+${c})/(2y)`, vars: ['x', 'y'], lhs: ['dy/dx', 'dy/dx'] },
          hint: ['The tangent line is perpendicular to the gradient: $f_x\\,dx + f_y\\,dy = 0$.', '接線は勾配に垂直です。$f_x\\,dx + f_y\\,dy = 0$ を使います。'],
          sol: [[`With $f = y^2 - ${terms([[1, 'x^3'], [c, 'x'], [d, '']])}$: $f_x = ${terms([[-3, 'x^2'], [-c, '']])}$ and $f_y = 2y$.`, `$f = y^2 - (${terms([[1, 'x^3'], [c, 'x'], [d, '']])})$ とすると、$f_x = ${terms([[-3, 'x^2'], [-c, '']])}$、$f_y = 2y$ です。`],
            ['Along the curve $f_x + f_y\\,\\dfrac{dy}{dx} = 0$, so $\\dfrac{dy}{dx} = -\\dfrac{f_x}{f_y}$.', '曲線に沿って $f_x + f_y\\,\\dfrac{dy}{dx} = 0$ なので、$\\dfrac{dy}{dx} = -\\dfrac{f_x}{f_y}$ です。'],
            [`$\\dfrac{dy}{dx} = \\dfrac{${terms([[3, 'x^2'], [c, '']])}}{2y}$. The formula breaks down only where $f_y = 0$; if $f_x = 0$ there too, the point is singular.`, `$\\dfrac{dy}{dx} = \\dfrac{${terms([[3, 'x^2'], [c, '']])}}{2y}$ です。この式が使えなくなるのは $f_y = 0$ のところだけで、そこで $f_x = 0$ でもあれば、その点は特異点です。`]],
        };
      }
      const c = r.pick([-6, -4.5, -3, -1.5, 1.5, 3, 4.5, 6]), d = -4 * c ** 3 / 27, x0 = -2 * c / 3;
      return {
        q: [`For which non-zero value of $d$ does the curve $y^2 = x^3 ${c < 0 ? '-' : '+'} ${n(Math.abs(c))}x^2 + d$ have a singular point?`, `曲線 $y^2 = x^3 ${c < 0 ? '-' : '+'} ${n(Math.abs(c))}x^2 + d$ が特異点をもつような、$0$ でない $d$ の値はいくらですか。`],
        a: { type: 'num', v: d, tol: 1e-6 },
        hint: ['$p\'(x) = 3x^2 + 2cx$ has the roots $0$ and $-2c/3$. Which one can be a root of $p$ when $d \\ne 0$?', '$p\'(x) = 3x^2 + 2cx$ の根は $0$ と $-2c/3$ です。$d \\ne 0$ のとき、$p$ の根になれるのはどちらですか。'],
        sol: [[`A singular point needs $p(x) = p'(x) = 0$ with $p'(x) = 3x^2 ${c < 0 ? '-' : '+'} ${n(Math.abs(2 * c))}x$, so $x = 0$ or $x = ${n(x0)}$.`, `特異点には $p(x) = p'(x) = 0$ が必要です。$p'(x) = 3x^2 ${c < 0 ? '-' : '+'} ${n(Math.abs(2 * c))}x$ なので、$x = 0$ または $x = ${n(x0)}$ です。`],
          [`$p(0) = d \\ne 0$, so the double root must be $x = ${n(x0)}$: $p(${n(x0)}) = ${n(x0 ** 3 + c * x0 * x0, 4)} + d = 0$.`, `$p(0) = d \\ne 0$ なので、重根は $x = ${n(x0)}$ でなければなりません。$p(${n(x0)}) = ${n(x0 ** 3 + c * x0 * x0, 4)} + d = 0$ です。`],
          [`$d = ${n(d, 4)}$, which is $-4c^3/27$: the second branch of the discriminant $d\\,(4c^3 + 27d) = 0$.`, `$d = ${n(d, 4)}$ です。これは $-4c^3/27$ で、判別式 $d\\,(4c^3 + 27d) = 0$ のもう一つの枝です。`]],
      };
    },
  ];

  /* ---------------- surface-level-sets ---------------- */
  const SNAME = [['x^2 + y^2 - z^2', 0], ['x^2 + y^2 + z^2 - 2xyz - 1', 1], ['x^2 - y^2 z', 2]];
  Q['surface-level-sets'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const mons = r.sample([[2, 1, 0], [1, 1, 1], [3, 0, 0], [0, 2, 2], [1, 0, 3], [2, 2, 1], [0, 4, 0], [1, 1, 0], [0, 0, 2], [3, 1, 1]], 3), cs = mons.map(() => r.nz(-3, 3));
        const tex = (m) => ['x', 'y', 'z'].map((s, i) => (m[i] === 0 ? '' : m[i] === 1 ? s : `${s}^${m[i]}`)).join('');
        const deg = Math.max(...mons.map((m) => m[0] + m[1] + m[2])), k = r.int(1, 5);
        return {
          q: [`What is the degree of the surface $${terms(mons.map((m, i) => [cs[i], tex(m)]))} = ${k}$ in $\\mathbb A^3$?`, `$\\mathbb A^3$ の曲面 $${terms(mons.map((m, i) => [cs[i], tex(m)]))} = ${k}$ の次数はいくつですか。`],
          a: { type: 'int', v: deg },
          hint: ['The degree of a monomial is the sum of its exponents; the degree of a polynomial is the largest of them.', '単項式の次数は指数の和で、多項式の次数はその最大値です。'],
          sol: [[`The monomials have degrees ${mons.map((m) => m[0] + m[1] + m[2]).join(', ')}.`, `各単項式の次数は ${mons.map((m) => m[0] + m[1] + m[2]).join('、')} です。`],
            [`The largest is $${deg}$, so the surface has degree $${deg}$: over $\\mathbb C$ a general line meets it in $${deg}$ points.`, `最大は $${deg}$ なので、曲面の次数は $${deg}$ です。$\\mathbb C$ 上で一般の直線はこの曲面と $${deg}$ 点で交わります。`]],
        };
      }
      if (form === 1) {
        const [name, si] = r.pick(SNAME), p = [r.int(-3, 3), r.int(-3, 3), r.nz(-3, 3)], k = r.int(0, 2);
        const g = si === 0 ? [2 * p[0], 2 * p[1], -2 * p[2]] : si === 1 ? [2 * p[0] - 2 * p[1] * p[2], 2 * p[1] - 2 * p[0] * p[2], 2 * p[2] - 2 * p[0] * p[1]] : [2 * p[0], -2 * p[1] * p[2], -p[1] * p[1]];
        const gt = si === 0 ? ['2x', '2y', '-2z'] : si === 1 ? ['2x - 2yz', '2y - 2xz', '2z - 2xy'] : ['2x', '-2yz', '-y^2'], vn = ['x', 'y', 'z'][k];
        return {
          q: [`Let $F = ${name}$. What is the partial derivative $F_${vn}$ at the point $(${p.join(', ')})$?`, `$F = ${name}$ とします。点 $(${p.join(', ')})$ での偏微分 $F_${vn}$ はいくらですか。`],
          a: { type: 'int', v: g[k] },
          hint: [`Differentiate with respect to $${vn}$, treating the other two variables as constants.`, `ほかの二つの変数を定数とみなして、$${vn}$ で微分します。`],
          sol: [[`$F_${vn} = ${gt[k]}$.`, `$F_${vn} = ${gt[k]}$ です。`], [`At $(${p.join(', ')})$ this is $${g[k]}$. The whole gradient there is $(${g.join(', ')})$, ${g.every((x) => x === 0) ? 'which is zero: a critical point of $F$' : 'which is not zero, so the level set through this point is smooth there'}.`, `$(${p.join(', ')})$ では $${g[k]}$ です。そこでの勾配全体は $(${g.join(', ')})$ で、${g.every((x) => x === 0) ? '0 です。$F$ の臨界点です' : '0 ではないので、この点を通る等位面はそこで滑らかです'}。`]],
        };
      }
      const [name, si] = r.pick(SNAME), p = [r.int(-2, 2), r.int(-2, 2), r.int(-2, 2)];
      const val = si === 0 ? p[0] ** 2 + p[1] ** 2 - p[2] ** 2 : si === 1 ? p[0] ** 2 + p[1] ** 2 + p[2] ** 2 - 2 * p[0] * p[1] * p[2] - 1 : p[0] ** 2 - p[1] ** 2 * p[2];
      return {
        q: [`On which level set $F = t$ of $F = ${name}$ does the point $(${p.join(', ')})$ lie? Give $t$.`, `点 $(${p.join(', ')})$ は、$F = ${name}$ のどの等位面 $F = t$ の上にありますか。$t$ を答えてください。`],
        a: { type: 'int', v: val },
        hint: ['Every point lies on exactly one level set: evaluate $F$ there.', 'どの点もちょうど一つの等位面の上にあります。その点で $F$ を計算します。'],
        sol: [[`Substitute $x = ${p[0]}$, $y = ${p[1]}$, $z = ${p[2]}$ into $F$.`, `$x = ${p[0]}$、$y = ${p[1]}$、$z = ${p[2]}$ を $F$ に代入します。`], [`$F = ${val}$, so the point is on the surface $${name} = ${val}$.`, `$F = ${val}$ なので、この点は曲面 $${name} = ${val}$ の上にあります。`]],
        set: Math.abs(val) <= 1 ? { surf: si, t: val } : undefined,
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const pos = r.chance(0.5), t = (pos ? 1 : -1) * r.pick([0.04, 0.16, 0.36, 0.5, 0.64, 0.8, 1]), v = pos ? Math.sqrt(t) : 2 * Math.sqrt(-t);
        return {
          q: pos ? [`The hyperboloid of one sheet $x^2 + y^2 - z^2 = ${n(t)}$ is narrowest in the plane $z = 0$. What is the radius of its neck? Three decimals.`, `一葉双曲面 $x^2 + y^2 - z^2 = ${n(t)}$ は平面 $z = 0$ でいちばん細くなります。くびれの半径はいくらですか。小数第 3 位まで答えてください。`]
            : [`The hyperboloid of two sheets $x^2 + y^2 - z^2 = ${n(t)}$ meets the $z$ axis in two points. How far apart are they? Three decimals.`, `二葉双曲面 $x^2 + y^2 - z^2 = ${n(t)}$ は $z$ 軸と 2 点で交わります。その 2 点の距離はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.0015 },
          hint: pos ? ['Set $z = 0$.', '$z = 0$ とおきます。'] : ['Set $x = y = 0$.', '$x = y = 0$ とおきます。'],
          sol: pos ? [[`With $z = 0$ the equation is $x^2 + y^2 = ${n(t)}$, a circle of radius $\\sqrt{${n(t)}}$.`, `$z = 0$ とすると方程式は $x^2 + y^2 = ${n(t)}$ で、半径 $\\sqrt{${n(t)}}$ の円です。`], [`The radius is $${n(v, 3)}$. As $t \\to 0$ the neck closes to the cone point.`, `半径は $${n(v, 3)}$ です。$t \\to 0$ でくびれは閉じて円錐の頂点になります。`]]
            : [[`With $x = y = 0$ the equation is $z^2 = ${n(-t)}$, so $z = \\pm\\sqrt{${n(-t)}}$.`, `$x = y = 0$ とすると方程式は $z^2 = ${n(-t)}$ で、$z = \\pm\\sqrt{${n(-t)}}$ です。`], [`The two points are $${n(v, 3)}$ apart. As $t \\to 0$ the sheets touch at the cone point.`, `2 点の距離は $${n(v, 3)}$ です。$t \\to 0$ で二つの葉は円錐の頂点で触れ合います。`]],
          set: { surf: 0, t, hgt: 0, tilt: 0 },
        };
      }
      if (form === 1) {
        const t = r.pick([-0.5, -0.2, 0, 0.2, 0.44, 0.76, 1]), h = r.pick([0.8, 1, 1.2, 1.5, 1.6, 2]), rad = Math.sqrt(t + h * h);
        return {
          q: [`The surface $x^2 + y^2 - z^2 = ${n(t)}$ is cut by the horizontal plane $z = ${n(h)}$. The section is a circle. What is its radius? Three decimals.`, `曲面 $x^2 + y^2 - z^2 = ${n(t)}$ を水平な平面 $z = ${n(h)}$ で切ります。切り口は円です。その半径はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: rad, tol: 0.0015 },
          hint: ['Substitute $z = h$: what is left is an equation in $x$ and $y$ only.', '$z = h$ を代入します。残るのは $x$ と $y$ だけの方程式です。'],
          sol: [[`Substituting gives $x^2 + y^2 = ${n(t)} + ${n(h)}^2 = ${n(t + h * h, 4)}$.`, `代入すると $x^2 + y^2 = ${n(t)} + ${n(h)}^2 = ${n(t + h * h, 4)}$ です。`], [`A circle of radius $\\sqrt{${n(t + h * h, 4)}} = ${n(rad, 3)}$: a plane curve of degree 2, the same degree as the surface.`, `半径 $\\sqrt{${n(t + h * h, 4)}} = ${n(rad, 3)}$ の円です。次数 2 の平面曲線で、曲面と同じ次数です。`]],
          set: { surf: 0, t, hgt: h, tilt: 0 },
        };
      }
      if (form === 2) {
        const tilt = r.pick([10, 20, 30, 40, 45, 45, 50, 60, 70, 80]), h = r.pick([0.5, 0.8, 1, 1.2]), ans = tilt < 45 ? 0 : tilt === 45 ? 1 : 2;
        return {
          q: [`The cone $x^2 + y^2 = z^2$ is cut by the plane $x\\sin\\varphi + z\\cos\\varphi = ${n(h)}$ with $\\varphi = ${tilt}^\\circ$ (the angle between the plane and the horizontal). What is the section?`, `円錐 $x^2 + y^2 = z^2$ を、$\\varphi = ${tilt}^\\circ$（平面と水平面のなす角）の平面 $x\\sin\\varphi + z\\cos\\varphi = ${n(h)}$ で切ります。切り口は何ですか。`],
          a: { type: 'choice', opts: [['An ellipse', '楕円'], ['A parabola', '放物線'], ['A hyperbola', '双曲線'], ['Two lines', '2 直線']], v: ans, fixed: true },
          hint: ['The cone\'s own lines make $45^\\circ$ with the horizontal. Compare the plane with them.', '円錐の母線は水平面と $45^\\circ$ をなします。平面の傾きをそれと比べます。'],
          sol: [['In plane coordinates the section is $\\cos 2\\varphi\\,u^2 + v^2 + 2h\\sin 2\\varphi\\,u = h^2\\cos 2\\varphi$.', '平面内の座標で、切り口は $\\cos 2\\varphi\\,u^2 + v^2 + 2h\\sin 2\\varphi\\,u = h^2\\cos 2\\varphi$ です。'],
            [`Here $\\cos 2\\varphi = ${n(Math.cos(2 * tilt * Math.PI / 180), 3)}$, which is ${tilt < 45 ? 'positive: both squares have the same sign' : tilt === 45 ? 'zero: the $u^2$ term drops out' : 'negative: the squares have opposite signs'}.`, `ここでは $\\cos 2\\varphi = ${n(Math.cos(2 * tilt * Math.PI / 180), 3)}$ で、${tilt < 45 ? '正です。二つの 2 乗の項は同符号です' : tilt === 45 ? '0 です。$u^2$ の項が消えます' : '負です。二つの 2 乗の項は異符号です'}。`],
            [tilt < 45 ? 'The plane is flatter than the cone and cuts one nappe all the way round: an ellipse.' : tilt === 45 ? 'The plane is parallel to one line of the cone: a parabola. Since $h \\ne 0$ it does not pass through the vertex, so it is not degenerate.' : 'The plane is steeper than the cone and cuts both nappes: a hyperbola. Since $h \\ne 0$ it misses the vertex, so it is not two lines.',
              tilt < 45 ? '平面は円錐より緩やかで、一方の側をぐるりと切ります。楕円です。' : tilt === 45 ? '平面は円錐の母線の一つに平行です。放物線です。$h \\ne 0$ なので頂点を通らず、退化しません。' : '平面は円錐より急で、両側を切ります。双曲線です。$h \\ne 0$ なので頂点を通らず、2 直線にはなりません。']],
          set: { surf: 0, t: 0, hgt: h, tilt },
        };
      }
      const h = r.pick([0.25, 0.5, 1, 1.5, 2, 2.25]), m = Math.sqrt(h);
      return {
        q: [`The Whitney umbrella $x^2 = y^2 z$ is cut by the plane $z = ${n(h)}$. The section is the pair of lines $x = \\pm m\\,y$. What is $m$? Three decimals.`, `ホイットニーの傘 $x^2 = y^2 z$ を平面 $z = ${n(h)}$ で切ります。切り口は 2 直線 $x = \\pm m\\,y$ です。$m$ はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: m, tol: 0.0015 },
        hint: ['Substitute $z = h$ and factor a difference of two squares.', '$z = h$ を代入し、2 乗の差を因数分解します。'],
        sol: [[`With $z = ${n(h)}$: $x^2 - ${n(h)}\\,y^2 = 0$, that is $(x - ${n(m, 3)}\\,y)(x + ${n(m, 3)}\\,y) = 0$.`, `$z = ${n(h)}$ とすると $x^2 - ${n(h)}\\,y^2 = 0$、つまり $(x - ${n(m, 3)}\\,y)(x + ${n(m, 3)}\\,y) = 0$ です。`],
          [`So $m = \\sqrt{${n(h)}} = ${n(m, 3)}$. The two lines cross on the $z$ axis, where the two sheets of the surface cross: a singular point of the section at a singular point of the surface.`, `したがって $m = \\sqrt{${n(h)}} = ${n(m, 3)}$ です。2 直線は、曲面の 2 枚の面が交わる $z$ 軸の上で交わります。曲面の特異点が、切り口の特異点になっています。`]],
        set: { surf: 2, t: 0, hgt: h, tilt: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const t = -r.pick([0.04, 0.16, 0.36, 0.64, 1]), h = Math.sqrt(-t);
        return {
          q: [`The hyperboloid of two sheets $x^2 + y^2 - z^2 = ${n(t)}$ is cut by the horizontal plane $z = h$. For which $h > 0$ is the section a single point?`, `二葉双曲面 $x^2 + y^2 - z^2 = ${n(t)}$ を水平な平面 $z = h$ で切ります。切り口がただ 1 点になるのは、どの $h > 0$ のときですか。`],
          a: { type: 'num', v: h, tol: 1e-6 },
          hint: ['The section is $x^2 + y^2 = t + h^2$. When is that a single real point?', '切り口は $x^2 + y^2 = t + h^2$ です。これが実点 1 個になるのはいつですか。'],
          sol: [[`Substituting $z = h$ gives $x^2 + y^2 = ${n(t)} + h^2$.`, `$z = h$ を代入すると $x^2 + y^2 = ${n(t)} + h^2$ です。`],
            [`The right side is zero when $h = \\sqrt{${n(-t)}} = ${n(h)}$; then only $x = y = 0$ is a real solution.`, `右辺が 0 になるのは $h = \\sqrt{${n(-t)}} = ${n(h)}$ のときで、このとき実数解は $x = y = 0$ だけです。`],
            ['The plane is then tangent to the surface. The section $x^2 + y^2 = 0$ is a singular conic: over $\\mathbb C$ it is the two lines $x = \\pm iy$, and only their crossing point is real.', 'このとき平面は曲面に接しています。切り口 $x^2 + y^2 = 0$ は特異な 2 次曲線で、$\\mathbb C$ 上では 2 直線 $x = \\pm iy$ であり、その交点だけが実点です。']],
          set: { surf: 0, t, hgt: h, tilt: 0 },
        };
      }
      if (form === 1) {
        const steep = r.chance(0.5), tilt = steep ? 60 : 30, h = r.pick([0.3, 0.4, 0.5, 0.6, 0.7]), t = r2((steep ? 2 : -2) * h * h);
        return {
          q: [`The plane $x\\sin ${tilt}^\\circ + z\\cos ${tilt}^\\circ = ${n(h)}$ cuts the surface $x^2 + y^2 - z^2 = t$ in the conic $\\cos 2\\varphi\\,(u + u_0)^2 + v^2 = t + \\dfrac{h^2}{\\cos 2\\varphi}$. For which $t$ is the plane tangent to the surface, so that the section is singular?`, `平面 $x\\sin ${tilt}^\\circ + z\\cos ${tilt}^\\circ = ${n(h)}$ は、曲面 $x^2 + y^2 - z^2 = t$ を 2 次曲線 $\\cos 2\\varphi\\,(u + u_0)^2 + v^2 = t + \\dfrac{h^2}{\\cos 2\\varphi}$ で切ります。平面が曲面に接して切り口が特異になるのは、どの $t$ のときですか。`],
          a: { type: 'num', v: t, tol: 1e-6 },
          hint: ['A conic $A U^2 + v^2 = K$ is singular exactly when $K = 0$.', '2 次曲線 $A U^2 + v^2 = K$ が特異になるのは、ちょうど $K = 0$ のときです。'],
          sol: [[`$\\cos 2\\varphi = \\cos ${2 * tilt}^\\circ = ${steep ? '-0.5' : '0.5'}$, so the right side is $t ${steep ? '-' : '+'} 2h^2 = t ${steep ? '-' : '+'} ${n(2 * h * h, 4)}$.`, `$\\cos 2\\varphi = \\cos ${2 * tilt}^\\circ = ${steep ? '-0.5' : '0.5'}$ なので、右辺は $t ${steep ? '-' : '+'} 2h^2 = t ${steep ? '-' : '+'} ${n(2 * h * h, 4)}$ です。`],
            [`It vanishes for $t = ${n(t)}$.`, `これが 0 になるのは $t = ${n(t)}$ のときです。`],
            [steep ? 'Then the section is $-0.5\\,U^2 + v^2 = 0$: two real lines that cross at the point of tangency. A one-sheeted hyperboloid is ruled, and its tangent plane cuts out the two lines through the point.' : 'Then the section is $0.5\\,U^2 + v^2 = 0$: a single real point, where the plane touches one sheet of the two-sheeted hyperboloid.',
              steep ? 'このとき切り口は $-0.5\\,U^2 + v^2 = 0$ で、接点で交わる 2 本の実直線です。一葉双曲面は線織面で、接平面はその点を通る 2 本の直線を切り出します。' : 'このとき切り口は $0.5\\,U^2 + v^2 = 0$ で、実点は 1 点だけです。平面が二葉双曲面の一方の葉に触れている点です。']],
          set: { surf: 0, t, hgt: h, tilt },
        };
      }
      if (form === 2) {
        const which = r.int(0, 1);
        return which === 0 ? {
          q: ['The surface $x^2 + y^2 - z^2 = t$ is cut by the plane $z = h$, with $t + h^2 > 0$. Give the radius of the circle of section as an expression in $t$ and $h$.', '曲面 $x^2 + y^2 - z^2 = t$ を平面 $z = h$ で切ります。$t + h^2 > 0$ とします。切り口の円の半径を $t$ と $h$ の式で表してください。'],
          a: { type: 'expr', v: 'sqrt(t+h^2)', vars: ['t', 'h'], lhs: ['r', 'r'] },
          hint: ['Substitute $z = h$ and move the constant to the right.', '$z = h$ を代入し、定数を右辺に移します。'],
          sol: [['Substituting gives $x^2 + y^2 = t + h^2$.', '代入すると $x^2 + y^2 = t + h^2$ です。'], ['This is a circle of radius $\\sqrt{t + h^2}$. It shrinks to a point when $t = -h^2$, the level at which the plane is tangent to the surface.', 'これは半径 $\\sqrt{t + h^2}$ の円です。$t = -h^2$ のとき 1 点につぶれます。これは平面が曲面に接する値です。']],
        } : {
          q: ['Let $F = x^2 + y^2 + z^2 - 2xyz - 1$. Along the diagonal $x = y = z = s$ the function becomes a polynomial in $s$. Give $dF/ds$ as an expression in $s$.', '$F = x^2 + y^2 + z^2 - 2xyz - 1$ とします。対角線 $x = y = z = s$ に沿うと、$F$ は $s$ の多項式になります。$dF/ds$ を $s$ の式で表してください。'],
          a: { type: 'expr', v: '6s-6s^2', vars: ['s'], lhs: ['dF/ds', 'dF/ds'] },
          hint: ['First write $F(s, s, s) = 3s^2 - 2s^3 - 1$.', 'まず $F(s, s, s) = 3s^2 - 2s^3 - 1$ と書きます。'],
          sol: [['On the diagonal $F = 3s^2 - 2s^3 - 1$.', '対角線上では $F = 3s^2 - 2s^3 - 1$ です。'], ['$dF/ds = 6s - 6s^2 = 6s(1 - s)$.', '$dF/ds = 6s - 6s^2 = 6s(1 - s)$ です。'], ['It vanishes at $s = 0$ and $s = 1$: the origin, where $F = -1$, and the node $(1,1,1)$, where $F = 0$. These are the two critical values of $F$.', 'これは $s = 0$ と $s = 1$ で 0 になります。$F = -1$ となる原点と、$F = 0$ となる結節点 $(1,1,1)$ です。これが $F$ の二つの臨界値です。']],
        };
      }
      const t = r.pick([-1, -1, -0.5, -0.2, 0, 0, 0, 0.3, 0.6]), cnt = t === 0 ? 4 : t === -1 ? 1 : 0;
      return {
        q: [`How many real singular points does the cubic surface $x^2 + y^2 + z^2 - 2xyz - 1 = ${n(t)}$ have?`, `3 次曲面 $x^2 + y^2 + z^2 - 2xyz - 1 = ${n(t)}$ には、実特異点がいくつありますか。`],
        a: { type: 'int', v: cnt },
        hint: ['The critical points of $F$ are the origin, with $F = -1$, and four points with $xyz = 1$ and coordinates $\\pm 1$, with $F = 0$.', '$F$ の臨界点は、$F = -1$ となる原点と、$xyz = 1$ で座標が $\\pm 1$ の 4 点（$F = 0$）です。'],
        sol: [['$\\nabla F = 2(x - yz,\\ y - xz,\\ z - xy) = 0$ at the origin and at $(1,1,1)$, $(1,-1,-1)$, $(-1,1,-1)$, $(-1,-1,1)$.', '$\\nabla F = 2(x - yz,\\ y - xz,\\ z - xy) = 0$ となるのは、原点と $(1,1,1)$、$(1,-1,-1)$、$(-1,1,-1)$、$(-1,-1,1)$ です。'],
          ['$F = -1$ at the origin and $F = 0$ at the other four.', '$F$ の値は原点で $-1$、ほかの 4 点で $0$ です。'],
          [cnt === 4 ? 'The level $t = 0$ passes through all four: the Cayley cubic, with four nodes.' : cnt === 1 ? 'The level $t = -1$ passes through the origin only, and it is an isolated real point there.' : `The level $t = ${n(t)}$ passes through none of them, so the surface is smooth.`,
            cnt === 4 ? '等位面 $t = 0$ はこの 4 点すべてを通ります。4 個の結節点をもつケーリーの 3 次曲面です。' : cnt === 1 ? '等位面 $t = -1$ は原点だけを通り、原点は孤立した実点になります。' : `等位面 $t = ${n(t)}$ はどの臨界点も通らないので、曲面は滑らかです。`]],
        set: { surf: 1, t },
      };
    },
  ];

  /* ---------------- bezout-intersections ---------------- */
  Q['bezout-intersections'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.int(1, 5), k = r.int(2, 6);
        return {
          q: [`Two plane curves of degrees $${m}$ and $${k}$ have no common component. In how many points do they meet in the complex projective plane, counted with multiplicity?`, `次数 $${m}$ と $${k}$ の二つの平面曲線が共通成分をもちません。複素射影平面で、重複度をこめて何点で交わりますか。`],
          a: { type: 'int', v: m * k },
          hint: ['Bézout: the product of the degrees.', 'ベズーの定理です。次数の積になります。'],
          sol: [[`By Bézout's theorem the number is $${m} \\cdot ${k} = ${m * k}$.`, `ベズーの定理により、個数は $${m} \\cdot ${k} = ${m * k}$ です。`], ['In a real picture you may see fewer: the rest are complex, at infinity, or hidden in multiplicities.', '実の図ではもっと少なく見えるかもしれません。残りは複素点か、無限遠か、重複度の中に隠れています。']],
        };
      }
      if (form === 1) {
        const m = r.int(2, 3), k = r.int(2, 4), tot = m * k, pairs = r.int(0, Math.floor(tot / 2) - 1), inf = r.int(0, Math.min(2, tot - 2 * pairs - 1)), real = tot - 2 * pairs - inf;
        return {
          q: [`A curve of degree $${m}$ and a curve of degree $${k}$, with no common component, meet in $${real}$ real points of the affine plane and $${inf}$ real points at infinity, all of multiplicity 1. How many intersections are not real?`, `次数 $${m}$ の曲線と次数 $${k}$ の曲線が共通成分をもたず、アフィン平面の実点 $${real}$ 個と無限遠の実点 $${inf}$ 個で、どれも重複度 1 で交わります。実でない交点はいくつありますか。`],
          a: { type: 'int', v: 2 * pairs },
          hint: ['The total is fixed by the degrees.', '合計は次数で決まります。'],
          sol: [[`The total is $${m} \\cdot ${k} = ${tot}$.`, `合計は $${m} \\cdot ${k} = ${tot}$ です。`], [`$${tot} - ${real} - ${inf} = ${2 * pairs}$ intersections are not real. For curves with real coefficients they come in complex-conjugate pairs, so this number is always even.`, `実でない交点は $${tot} - ${real} - ${inf} = ${2 * pairs}$ 個です。実係数の曲線では複素共役な対で現れるので、この数はいつも偶数です。`]],
        };
      }
      const c = r.pick([-2.5, -2, -1.5, -1, -1, -0.5, 0, 0.5, 1, 2]), cnt = c > -1 ? 2 : c === -1 ? 1 : 0;
      return {
        q: [`In how many different real points does the horizontal line $y = ${n(c)}$ meet the parabola $y = x^2 - 1$?`, `水平な直線 $y = ${n(c)}$ は、放物線 $y = x^2 - 1$ と異なる実点何個で交わりますか。`],
        a: { type: 'int', v: cnt },
        hint: ['Substitute: $x^2 = c + 1$.', '代入すると $x^2 = c + 1$ です。'],
        sol: [[`Substituting gives $x^2 = ${n(c + 1)}$.`, `代入すると $x^2 = ${n(c + 1)}$ です。`],
          [cnt === 2 ? `Two real roots, $x = \\pm ${n(Math.sqrt(c + 1), 3)}$: both of the $1 \\cdot 2 = 2$ intersections are real.` : cnt === 1 ? 'One real point, $x = 0$, but it is a double root: the line is tangent at the vertex, and the intersection counts twice.' : `No real roots: the two intersections are the complex-conjugate pair $x = \\pm ${n(Math.sqrt(-c - 1), 3)}\\,i$.`,
            cnt === 2 ? `実根が二つ、$x = \\pm ${n(Math.sqrt(c + 1), 3)}$ です。$1 \\cdot 2 = 2$ 個の交点がどちらも実です。` : cnt === 1 ? '実点は $x = 0$ の一つですが、これは重根です。直線は頂点で接していて、この交点は 2 回と数えます。' : `実根はありません。二つの交点は複素共役な対 $x = \\pm ${n(Math.sqrt(-c - 1), 3)}\\,i$ です。`]],
        set: { kind: 0, cb: 0, px: 0, py: c, ang: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const c = r.pick([-1.6, -1.2, -1, 0, 0.5, 1, 1.2, 1.6]), x = Math.sqrt(4 - c * c);
        return {
          q: [`The line $y = ${n(c)}$ meets the circle $x^2 + y^2 = 4$ in two real points. What is the positive $x$ coordinate? Three decimals.`, `直線 $y = ${n(c)}$ は円 $x^2 + y^2 = 4$ と二つの実点で交わります。正のほうの $x$ 座標はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: x, tol: 0.0015 },
          hint: ['Put the line into the circle: a quadratic in $x$.', '直線の式を円の式に代入します。$x$ の 2 次方程式になります。'],
          sol: [[`$x^2 + ${n(c * c, 4)} = 4$, so $x^2 = ${n(4 - c * c, 4)}$.`, `$x^2 + ${n(c * c, 4)} = 4$ なので、$x^2 = ${n(4 - c * c, 4)}$ です。`], [`$x = \\pm ${n(x, 3)}$: two real intersections, and $1 \\cdot 2 = 2$, so none are missing.`, `$x = \\pm ${n(x, 3)}$ です。実交点が二つで、$1 \\cdot 2 = 2$ なので、欠けている交点はありません。`]],
          set: { kind: 0, cb: 2, px: 0, py: c, ang: 0 },
        };
      }
      if (form === 1) {
        const c = r.pick([-2, -1.25, -0.8, -0.5, 0.4, 0.5, 0.8, 1.25, 2, 2.5]);
        return {
          q: [`The horizontal line $y = ${n(c)}$ and the hyperbola $xy = 1$ have $1 \\cdot 2 = 2$ intersections, but only one is in the affine plane. What is its $x$ coordinate?`, `水平な直線 $y = ${n(c)}$ と双曲線 $xy = 1$ の交点は $1 \\cdot 2 = 2$ 個ですが、アフィン平面にあるのは一つだけです。その $x$ 座標はいくらですか。`],
          a: { type: 'num', v: 1 / c, tol: 1e-4 },
          hint: ['Substitute $y = c$.', '$y = c$ を代入します。'],
          sol: [[`$${n(c)}\\,x = 1$, so $x = ${n(1 / c, 4)}$.`, `$${n(c)}\\,x = 1$ なので、$x = ${n(1 / c, 4)}$ です。`], ['The equation has degree 1 instead of 2: the second intersection is at infinity, at the point $(1:0:0)$ where the line meets the asymptote $y = 0$ of the hyperbola.', '方程式は 2 次ではなく 1 次です。二つめの交点は無限遠にあり、直線が双曲線の漸近線 $y = 0$ と出会う点 $(1:0:0)$ です。']],
          set: { kind: 0, cb: 1, px: 0, py: c, ang: 0 },
        };
      }
      if (form === 2) {
        const rad = r.pick([0.5, 1, 1.5]), kindOf = r.int(0, 3);
        const d = kindOf === 0 ? 2 + rad : kindOf === 1 ? 2 - rad : kindOf === 2 ? r.pick([1.5, 2]) : 3, cnt = Math.abs(d - (2 + rad)) < 1e-9 || Math.abs(d - Math.abs(2 - rad)) < 1e-9 ? 1 : d < 2 + rad && d > Math.abs(2 - rad) ? 2 : 0;
        return {
          q: [`In how many different real points does the circle with centre $(${n(d)}, 0)$ and radius $${n(rad)}$ meet the circle $x^2 + y^2 = 4$?`, `中心 $(${n(d)}, 0)$、半径 $${n(rad)}$ の円は、円 $x^2 + y^2 = 4$ と異なる実点何個で交わりますか。`],
          a: { type: 'int', v: cnt },
          hint: ['Compare the distance between the centres with the sum and the difference of the radii.', '中心間の距離を、半径の和と差と比べます。'],
          sol: [[`The centres are $${n(d)}$ apart; the radii are $2$ and $${n(rad)}$, with sum $${n(2 + rad)}$ and difference $${n(Math.abs(2 - rad))}$.`, `中心間の距離は $${n(d)}$、半径は $2$ と $${n(rad)}$ で、和は $${n(2 + rad)}$、差は $${n(Math.abs(2 - rad))}$ です。`],
            [cnt === 2 ? 'The distance is strictly between them, so the circles cross in two real points.' : cnt === 1 ? 'The distance equals one of them, so the circles are tangent: one real point, of multiplicity 2.' : 'The distance is outside that range, so there is no real intersection: the two affine intersections are a complex-conjugate pair.',
              cnt === 2 ? '距離はその二つの値の間にあるので、二つの円は二つの実点で交わります。' : cnt === 1 ? '距離がその一方に等しいので、二つの円は接しています。実点は一つで、重複度は 2 です。' : '距離はその範囲の外にあるので、実交点はありません。アフィン平面の二つの交点は複素共役な対です。'],
            ['Either way the total is $2 \\cdot 2 = 4$: the other two intersections are the circular points $(1 : \\pm i : 0)$ at infinity, which lie on every circle.', 'どの場合も合計は $2 \\cdot 2 = 4$ です。残りの二つは無限遠の点 $(1 : \\pm i : 0)$ で、これはすべての円の上にあります。']],
          set: d <= 3 ? { kind: 1, cb: 2, px: d, py: 0, rad } : undefined,
        };
      }
      const m = r.pick([-3, -2, 0, 2, 3, 0.5, -0.5, 1.5]);
      return {
        q: [`The line $y = ${m === 0 ? '0' : `${n(m)}x`}$ passes through the node of $y^2 = x^2(x + 1)$ and meets the curve in one further point. What is the $x$ coordinate of that point?`, `直線 $y = ${m === 0 ? '0' : `${n(m)}x`}$ は $y^2 = x^2(x + 1)$ の結節点を通り、ほかにもう 1 点で曲線と交わります。その点の $x$ 座標はいくらですか。`],
        a: { type: 'num', v: m * m - 1, tol: 1e-6 },
        hint: ['Substitute $y = mx$ and divide by $x^2$.', '$y = mx$ を代入し、$x^2$ で割ります。'],
        sol: [[`Substituting: $${n(m * m, 4)}\\,x^2 = x^2(x + 1)$, that is $x^2\\,(x + 1 - ${n(m * m, 4)}) = 0$.`, `代入すると $${n(m * m, 4)}\\,x^2 = x^2(x + 1)$、つまり $x^2\\,(x + 1 - ${n(m * m, 4)}) = 0$ です。`],
          ['The factor $x^2$ is the node, counted twice: any line through a node meets the curve there with multiplicity at least 2.', '因子 $x^2$ は結節点で、2 回と数えます。結節点を通る直線は、そこで曲線と重複度 2 以上で交わります。'],
          [`The third intersection is $x = ${n(m * m - 1, 4)}$, and $2 + 1 = 3 = 1 \\cdot 3$.`, `三つめの交点は $x = ${n(m * m - 1, 4)}$ で、$2 + 1 = 3 = 1 \\cdot 3$ です。`]],
        set: m === 0 ? { kind: 0, cb: 3, px: 0, py: 0, ang: 0 } : undefined,
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.pick([-4, -3, -2, -1, 1, 2, 3, 4]), c = -1 - m * m / 4;
        return {
          q: [`For which $c$ is the line $y = ${m === 1 ? '' : m === -1 ? '-' : m}x + c$ tangent to the parabola $y = x^2 - 1$?`, `直線 $y = ${m === 1 ? '' : m === -1 ? '-' : m}x + c$ が放物線 $y = x^2 - 1$ に接するのは、どの $c$ のときですか。`],
          a: { type: 'num', v: c, tol: 1e-6 },
          hint: ['Tangency means the two intersections coincide: a double root.', '接するとは、二つの交点が一致すること、つまり重根をもつことです。'],
          sol: [[`Substituting gives $x^2 ${m < 0 ? '+' : '-'} ${Math.abs(m) === 1 ? '' : Math.abs(m)}x - 1 - c = 0$.`, `代入すると $x^2 ${m < 0 ? '+' : '-'} ${Math.abs(m) === 1 ? '' : Math.abs(m)}x - 1 - c = 0$ です。`],
            [`It has a double root when its discriminant $${m * m} + 4(1 + c)$ is zero.`, `重根をもつのは、判別式 $${m * m} + 4(1 + c)$ が 0 のときです。`],
            [`$c = -1 - \\tfrac{${m * m}}{4} = ${n(c, 4)}$. For larger $c$ there are two real intersections, for smaller $c$ a complex-conjugate pair; the total is always 2.`, `$c = -1 - \\tfrac{${m * m}}{4} = ${n(c, 4)}$ です。$c$ がこれより大きければ実交点が二つ、小さければ複素共役な対になります。合計はいつも 2 です。`]],
        };
      }
      if (form === 1) {
        const which = r.int(0, 1);
        return which === 0 ? {
          q: ['Put the line $(x, y) = (\\tau, m\\tau)$ through the node into $y^2 = x^2(x + 1)$. The resulting polynomial in $\\tau$ has the double root $\\tau = 0$ and one more root. Give that root as an expression in $m$.', '結節点を通る直線 $(x, y) = (\\tau, m\\tau)$ を $y^2 = x^2(x + 1)$ に代入します。得られる $\\tau$ の多項式は、重根 $\\tau = 0$ ともう一つの根をもちます。その根を $m$ の式で表してください。'],
          a: { type: 'expr', v: 'm^2-1', vars: ['m'], lhs: ['\\tau', '\\tau'] },
          hint: ['Divide $m^2\\tau^2 = \\tau^2(\\tau + 1)$ by $\\tau^2$.', '$m^2\\tau^2 = \\tau^2(\\tau + 1)$ を $\\tau^2$ で割ります。'],
          sol: [['$m^2\\tau^2 - \\tau^2(\\tau + 1) = \\tau^2\\,(m^2 - 1 - \\tau)$.', '$m^2\\tau^2 - \\tau^2(\\tau + 1) = \\tau^2\\,(m^2 - 1 - \\tau)$ です。'], ['The remaining root is $\\tau = m^2 - 1$.', '残りの根は $\\tau = m^2 - 1$ です。'], ['So every point of the curve is $(m^2 - 1,\\ m(m^2 - 1))$ for one slope $m$: projecting from the node parametrises the nodal cubic by rational functions. For $m = \\pm 1$ the third point falls back into the node, and the line is tangent to a branch.', 'したがって、曲線上のどの点も、ある傾き $m$ によって $(m^2 - 1,\\ m(m^2 - 1))$ と書けます。結節点からの射影によって、結節 3 次曲線が有理関数でパラメータ表示されます。$m = \\pm 1$ では三つめの点が結節点に戻り、直線は枝の一方に接します。']],
        } : {
          q: ['The line $y = c$ meets the circle $x^2 + y^2 = 4$ in two points whose $x$ coordinates are $\\pm x_0$. For $|c| < 2$ give $x_0 > 0$ as an expression in $c$.', '直線 $y = c$ は円 $x^2 + y^2 = 4$ と、$x$ 座標が $\\pm x_0$ である 2 点で交わります。$|c| < 2$ のとき、$x_0 > 0$ を $c$ の式で表してください。'],
          a: { type: 'expr', v: 'sqrt(4-c^2)', vars: ['c'], dom: { c: [-1.8, 1.8] }, lhs: ['x_0', 'x_0'] },
          hint: ['Substitute $y = c$.', '$y = c$ を代入します。'],
          sol: [['$x^2 = 4 - c^2$.', '$x^2 = 4 - c^2$ です。'], ['$x_0 = \\sqrt{4 - c^2}$.', '$x_0 = \\sqrt{4 - c^2}$ です。'], ['At $|c| = 2$ the two roots merge into a double root, the tangent line; for $|c| > 2$ the same formula gives the imaginary pair $\\pm i\\sqrt{c^2 - 4}$. The count of 2 never changes.', '$|c| = 2$ で二つの根は重根になり、接線になります。$|c| > 2$ では同じ式が純虚数の対 $\\pm i\\sqrt{c^2 - 4}$ を与えます。個数 2 は変わりません。']],
        };
      }
      const cases = [
        { en: 'two different circles', ja: '異なる二つの円', tot: 4, inf: 2, why: ['Every circle passes through the two points $(1 : \\pm i : 0)$ at infinity, so two circles always share them.', 'どの円も無限遠の 2 点 $(1 : \\pm i : 0)$ を通るので、二つの円はいつもこの 2 点を共有します。'] },
        { en: 'a circle and the hyperbola $xy = 1$', ja: '円と双曲線 $xy = 1$', tot: 4, inf: 0, why: ['The circle meets the line at infinity only in $(1 : \\pm i : 0)$, the hyperbola only in $(1:0:0)$ and $(0:1:0)$. They have no point at infinity in common.', '円が無限遠直線と交わるのは $(1 : \\pm i : 0)$ だけ、双曲線は $(1:0:0)$ と $(0:1:0)$ だけです。無限遠に共通点はありません。'] },
        { en: 'a vertical line and the parabola $y = x^2 - 1$', ja: '鉛直な直線と放物線 $y = x^2 - 1$', tot: 2, inf: 1, why: ['The parabola touches the line at infinity at $(0:1:0)$, the direction of its axis, and every vertical line passes through that point.', '放物線は、軸の方向である点 $(0:1:0)$ で無限遠直線に接していて、鉛直な直線はどれもこの点を通ります。'] },
        { en: 'a circle and the parabola $y = x^2 - 1$', ja: '円と放物線 $y = x^2 - 1$', tot: 4, inf: 0, why: ['The parabola meets the line at infinity only at $(0:1:0)$, which is not one of the circular points $(1 : \\pm i : 0)$.', '放物線が無限遠直線と交わるのは $(0:1:0)$ だけで、これは円の無限遠点 $(1 : \\pm i : 0)$ ではありません。'] },
        { en: 'the asymptote $y = 0$ and the hyperbola $xy = 1$', ja: '漸近線 $y = 0$ と双曲線 $xy = 1$', tot: 2, inf: 2, why: ['Substituting $(X : Y : Z) = (\\tau : 0 : 1)$ into $XY = Z^2$ leaves the constant $-1$: no finite root at all. Both roots are at $\\tau = \\infty$, the point $(1:0:0)$: an asymptote is a tangent line at infinity.', '$(X : Y : Z) = (\\tau : 0 : 1)$ を $XY = Z^2$ に代入すると定数 $-1$ が残り、有限の根は一つもありません。二つの根はどちらも $\\tau = \\infty$、つまり点 $(1:0:0)$ にあります。漸近線とは無限遠での接線です。'] },
      ];
      const c = cases[r.int(0, cases.length - 1)], ask = r.int(0, 1);
      return {
        q: ask === 0 ? [`Take ${c.en}. Of their $${c.tot}$ intersections in the complex projective plane, how many lie on the line at infinity?`, `${c.ja}を考えます。複素射影平面での $${c.tot}$ 個の交点のうち、無限遠直線上にあるものはいくつですか。`]
          : [`Take ${c.en}. At most how many of their intersections can lie in the affine plane (real or complex)?`, `${c.ja}を考えます。交点のうち、アフィン平面にあるもの（実でも複素でも）は最大でいくつですか。`],
        a: { type: 'int', v: ask === 0 ? c.inf : c.tot - c.inf },
        hint: ['Homogenise both equations and set $Z = 0$ to find each curve\'s points at infinity.', '両方の方程式を斉次化して $Z = 0$ とおき、それぞれの曲線の無限遠点を求めます。'],
        sol: [[`The total is $${c.tot}$ by Bézout.`, `ベズーの定理により、合計は $${c.tot}$ です。`], c.why,
          [`So $${c.inf}$ of the intersections are at infinity and $${c.tot - c.inf}$ are in the affine plane.`, `したがって、交点のうち $${c.inf}$ 個が無限遠に、$${c.tot - c.inf}$ 個がアフィン平面にあります。`]],
        set: c.inf === 2 && c.tot === 4 ? { kind: 1, cb: 2, px: 1.5, py: 0, rad: 1.5 } : c.tot === 2 && c.inf === 2 ? { kind: 0, cb: 1, px: 0, py: 0, ang: 0 } : c.tot === 2 ? { kind: 0, cb: 0, px: 1, py: 0, ang: 90 } : undefined,
      };
    },
  ];
})();
