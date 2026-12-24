'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const f4 = (x) => n(x, 4), yes = ['Yes', 'はい'], no = ['No', 'いいえ'];
  const signed = (x) => (x < 0 ? `- ${n(-x)}` : `+ ${n(x)}`);

  /* the 27 lines by name: E_i, G_j, F_ij, and the rule for which of them meet */
  const E = (i) => ({ k: 0, a: i, b: i, t: `E_${i}` }), G = (i) => ({ k: 1, a: i, b: i, t: `G_${i}` }), F = (i, j) => ({ k: 2, a: Math.min(i, j), b: Math.max(i, j), t: `F_{${Math.min(i, j)}${Math.max(i, j)}}` });
  const ALL = []; for (let i = 1; i <= 6; i++) ALL.push(E(i)); for (let i = 1; i <= 6; i++) ALL.push(G(i)); for (let i = 1; i <= 6; i++) for (let j = i + 1; j <= 6; j++) ALL.push(F(i, j));
  const meets = (u, v) => { if (u.t === v.t) return false; if (u.k === 2 && v.k === 2) return u.a !== v.a && u.a !== v.b && u.b !== v.a && u.b !== v.b; if (u.k !== 2 && v.k !== 2) return u.k !== v.k && u.a !== v.a; const [p, q] = u.k === 2 ? [v, u] : [u, v]; return p.a === q.a || p.a === q.b; };
  const no1 = (u) => ALL.findIndex((v) => v.t === u.t) + 1;

  /* ---------------- 1. four lines ---------------- */
  Q['cs-four-lines'] = [
    (r) => {
      if (r.int(0, 1)) {
        const a = r.pick([0.5, 0.6, 0.7, 0.8, 0.9, 1]), l = r.pick([0.3, 0.4, 0.55, 0.65, 0.75, 0.85, 0.95, 1.1, 1.3, 1.5]), v = l > a ? 2 : 0;
        return {
          q: [`The lines that meet three rods form the surface $x^2 + y^2 = ${n(a * a)} + 0.8z^2$. A fourth rod is vertical, at distance $${l}$ from the $z$-axis. How many real lines meet all four?`, `3 本の棒に出会う直線は曲面 $x^2 + y^2 = ${n(a * a)} + 0.8z^2$ を作ります。4 本目の棒は $z$ 軸から距離 $${l}$ のところに垂直に立っています。4 本すべてに出会う実数の直線は何本ありますか。`],
          a: { type: 'int', v },
          hint: ['Put $x^2 + y^2$ of the rod into the equation of the surface.', '棒の $x^2 + y^2$ を曲面の式に代入します。'],
          sol: [[`On the rod $x^2 + y^2 = ${n(l * l, 4)}$, so $0.8z^2 = ${n(l * l, 4)} - ${n(a * a)} = ${n(l * l - a * a, 4)}$.`, `棒の上では $x^2 + y^2 = ${n(l * l, 4)}$ なので、$0.8z^2 = ${n(l * l, 4)} - ${n(a * a)} = ${n(l * l - a * a, 4)}$ です。`], v ? ['The right side is positive: two heights, two lines.', '右辺は正なので、高さは 2 つ、直線は 2 本です。'] : ['The right side is negative: the two solutions are imaginary and no real line exists.', '右辺は負なので、2 つの解は虚数で、実数の直線はありません。']],
        };
      }
      const g = r.int(0, 2);
      return {
        q: [['How many lines, counted over the complex numbers, meet four lines in general position in space?', 'Through a given point of the first of three skew lines, how many lines meet all three?', 'What is the degree of the surface formed by all lines that meet three skew lines?'][g], ['空間の一般の位置にある 4 本の直線すべてに出会う直線は、複素数の範囲で何本ありますか。', 'どの 2 本もねじれの位置にある 3 本の直線があります。1 本目の与えられた点を通って 3 本すべてに出会う直線は何本ありますか。', 'どの 2 本もねじれの位置にある 3 本の直線すべてに出会う直線が作る曲面の次数はいくつですか。'][g]],
        a: { type: 'int', v: [2, 1, 2][g] },
        hint: [['A line meets a surface of degree two in two points.', 'Use the plane through the point and the second line.', 'It is a hyperboloid or another ruled quadric.'][g], ['直線は 2 次曲面と 2 点で交わります。', 'その点と 2 本目の直線を含む平面を使います。', '双曲面などの線織 2 次曲面です。'][g]],
        sol: [[['The lines meeting three of them fill a surface of degree two.', 'The plane through the point and the second line is met by the third line in one point.', 'A general line meets the surface where a quadratic equation holds.'][g], ['そのうち 3 本に出会う直線は 2 次曲面を埋めます。', 'その点と 2 本目の直線を含む平面は、3 本目の直線と 1 点で交わります。', '一般の直線は、2 次方程式が成り立つところでこの曲面と交わります。'][g]], [['The fourth line crosses it at two points, each on one such line: $2$.', 'The line from the given point to that point is the only one: $1$.', 'So the degree is $2$.'][g], ['4 本目の直線はこれと 2 点で交わり、それぞれを 1 本ずつ通るので、答えは $2$ です。', '与えられた点とその点を結ぶ直線だけなので、答えは $1$ です。', 'したがって次数は $2$ です。'][g]]],
      };
    },
    (r) => {
      const a2 = r.pick([0.25, 0.36, 0.49, 0.64, 1]), m = r.pick([0.5, 0.8, 1]), c = r.pick([[1, 0], [0.5, 1], [1, 1], [1.5, 0.5], [0, 1.2], [0.2, 0.3]]), d = r.pick([[0.5, 0], [0, 1.5], [1, 1], [0, 0.4], [1.2, 0.2]]);
      const A = d[0] ** 2 + d[1] ** 2 - m, h = c[0] * d[0] + c[1] * d[1], C = c[0] ** 2 + c[1] ** 2 - a2, q = h * h - A * C;
      return {
        q: [`The surface is $x^2 + y^2 = ${a2} + ${m}z^2$, and the fourth rod is $(x, y) = (${c.join(',\\ ')}) + (${d.join(',\\ ')})\\,z$. Compute $\\tfrac14\\Delta = (c\\cdot d)^2 - (|d|^2 - m)(|c|^2 - a^2)$.`, `曲面は $x^2 + y^2 = ${a2} + ${m}z^2$、4 本目の棒は $(x, y) = (${c.join(',\\ ')}) + (${d.join(',\\ ')})\\,z$ です。$\\tfrac14\\Delta = (c\\cdot d)^2 - (|d|^2 - m)(|c|^2 - a^2)$ を計算してください。`],
        a: { type: 'num', v: q, tol: 0.003 },
        hint: [`Here $a^2 = ${a2}$ and $m = ${m}$.`, `ここでは $a^2 = ${a2}$、$m = ${m}$ です。`],
        sol: [[`$c\\cdot d = ${f4(h)}$, $|d|^2 - m = ${f4(A)}$ and $|c|^2 - a^2 = ${f4(C)}$.`, `$c\\cdot d = ${f4(h)}$、$|d|^2 - m = ${f4(A)}$、$|c|^2 - a^2 = ${f4(C)}$ です。`], [`$\\tfrac14\\Delta = ${f4(h * h)} - (${f4(A * C)}) = ${f4(q)}$. ${q > 0 ? 'It is positive, so two real lines meet all four rods.' : 'It is negative, so the two lines are complex.'}`, `$\\tfrac14\\Delta = ${f4(h * h)} - (${f4(A * C)}) = ${f4(q)}$ です。${q > 0 ? '正なので、4 本すべてに出会う実数の直線が 2 本あります。' : '負なので、2 本の直線は複素数の直線です。'}`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.pick([0.5, 0.6, 0.8, 1]), m = r.pick([0.25, 0.5, 0.64, 1]), l = Math.round((a + r.pick([0.2, 0.4, 0.5, 0.8])) * 10) / 10, v = Math.sqrt((l * l - a * a) / m);
        return {
          q: [`On $x^2 + y^2 = ${n(a * a)} + ${m}z^2$, a vertical rod at distance $${l}$ from the axis is met by the two transversals at the heights $\\pm h$. Find $h$ to three decimals.`, `曲面 $x^2 + y^2 = ${n(a * a)} + ${m}z^2$ で、軸から距離 $${l}$ の垂直な棒は、高さ $\\pm h$ で 2 本の直線に出会います。$h$ を小数第 3 位まで求めてください。`],
          a: { type: 'num', v, tol: 0.0015 }, hint: ['Solve for $z$.', '$z$ について解きます。'],
          sol: [[`$${m}z^2 = ${n(l * l)} - ${n(a * a)} = ${n(l * l - a * a, 4)}$.`, `$${m}z^2 = ${n(l * l)} - ${n(a * a)} = ${n(l * l - a * a, 4)}$ です。`], [`$h = ${f4(v)}$. As the rod approaches the waist, $${l} \\to ${a}$, both heights go to $0$ and the two lines merge.`, `$h = ${f4(v)}$ です。棒がくびれに近づいて $${l} \\to ${a}$ となると、2 つの高さは $0$ に近づき、2 本の直線は重なります。`]],
        };
      }
      if (form === 1) return {
        q: ['Four lines are met by three different lines. What follows?', '4 本の直線に、異なる 3 本の直線が出会っています。何がわかりますか。'],
        a: { type: 'choice', opts: [['infinitely many lines meet all four', '4 本すべてに出会う直線は無数にある'], ['exactly four lines meet all four', '4 本すべてに出会う直線はちょうど 4 本ある'], ['the count of two was wrong', '2 本という答えが間違っていた'], ['the four lines are parallel', '4 本の直線は平行である']], v: 0 },
        hint: ['A quadratic equation with three solutions is identically zero.', '解が 3 つある 2 次方程式は恒等的に 0 です。'],
        sol: [['Each such line gives a zero of the quadratic equation along the fourth line.', 'このような直線 1 本ごとに、4 本目の直線に沿った 2 次方程式の零点が 1 つ得られます。'], ['Three zeros force it to vanish everywhere: the fourth line lies in the surface made by the first three, and every thread meets it.', '零点が 3 つあれば方程式はいたるところ 0 です。4 本目の直線は最初の 3 本の作る曲面に含まれ、糸はすべてそれと出会います。']],
      };
      const m = r.pick([0.36, 0.49, 0.64, 0.81, 1.44]), a = r.pick([0.5, 0.7, 1, 1.2]), v = Math.sqrt(m);
      return {
        q: [`The surface $x^2 + y^2 = ${n(a * a)} + ${m}z^2$ contains the line $(x, y) = (${a},\\ kz)$ for one positive $k$. Find $k$.`, `曲面 $x^2 + y^2 = ${n(a * a)} + ${m}z^2$ は、ある正の $k$ について直線 $(x, y) = (${a},\\ kz)$ を含みます。$k$ を求めてください。`],
        a: { type: 'num', v }, hint: ['Substitute and compare the coefficients of $z^2$.', '代入して $z^2$ の係数を比べます。'],
        sol: [[`$${n(a * a)} + k^2z^2 = ${n(a * a)} + ${m}z^2$ for every $z$.`, `すべての $z$ で $${n(a * a)} + k^2z^2 = ${n(a * a)} + ${m}z^2$ です。`], [`$k = \\sqrt{${m}} = ${n(v)}$. The line with $-k$ belongs to the other family.`, `$k = \\sqrt{${m}} = ${n(v)}$ です。$-k$ の直線はもう一方の族に属します。`]],
      };
    },
  ];

  /* ---------------- 2. the 27 lines ---------------- */
  Q['cs-clebsch'] = [
    (r) => {
      const g = r.int(0, 4), v = [10, 16, 5, 27, 2][g];
      const q = [['How many other lines does one line of a smooth cubic surface meet?', '滑らかな 3 次曲面の 1 本の直線は、ほかの何本の直線と交わりますか。'], ['How many lines of a smooth cubic surface does a chosen line miss?', '滑らかな 3 次曲面で、選んだ 1 本の直線と交わらない直線は何本ありますか。'], ['As a plane turns through half a turn about a line of the Clebsch surface, how often does the remaining conic split into two lines?', 'クレプシュ曲面の直線のまわりに平面を半回転させると、残りの 2 次曲線は何回 2 本の直線に分かれますか。'], ['How many lines does a smooth cubic surface contain over the complex numbers?', '滑らかな 3 次曲面は、複素数の範囲で何本の直線を含みますか。'], ['A plane through a line of a cubic surface cuts out that line and one more curve. What is the degree of that curve?', '3 次曲面の直線を通る平面は、その直線ともう 1 つの曲線を切り取ります。その曲線の次数はいくつですか。']][g];
      const s = [[['Five planes through the line contain two further lines each.', 'その直線を通る 5 枚の平面が、それぞれほかに 2 本の直線を含みます。'], ['$5\\cdot2 = 10$.', '$5\\cdot2 = 10$ です。']], [['It meets $10$ of the other $26$.', 'ほかの $26$ 本のうち $10$ 本と交わります。'], ['$26 - 10 = 16$.', '$26 - 10 = 16$ です。']], [['The determinant of the conic has degree $5$ in the direction of the plane.', '2 次曲線の行列式は、平面の向きについて $5$ 次です。'], ['On the Clebsch surface all five zeros are real, so it happens $5$ times.', 'クレプシュ曲面では 5 つの零点がすべて実数なので、$5$ 回です。']], [['Count from one plane with three lines: $3 + 3\\cdot8$.', '3 本の直線を含む平面から数えると $3 + 3\\cdot8$ です。'], ['That is $27$.', '合計 $27$ 本です。']], [['The whole section has degree $3$.', '切り口全体の次数は $3$ です。'], ['Take away the line, of degree $1$, and a conic of degree $2$ is left.', '次数 $1$ の直線を除くと、次数 $2$ の 2 次曲線が残ります。']]][g];
      return { q, a: { type: 'int', v }, hint: ['Turn the plane in the figure.', '図の平面を回してみてください。'], sol: s };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const x = [r.int(1, 4), r.int(1, 5), r.int(1, 3)], s = -(x[0] + x[1] + x[2]), v = x[0] ** 3 + x[1] ** 3 + x[2] ** 3 + s ** 3;
        return {
          q: [`In the coordinates of Clebsch's surface take $(x_0, \\dots, x_4) = (${x.join(', ')}, ${s}, 0)$. Compute $x_0^3 + \\cdots + x_4^3$.`, `クレプシュ曲面の座標で $(x_0, \\dots, x_4) = (${x.join(', ')}, ${s}, 0)$ とします。$x_0^3 + \\cdots + x_4^3$ を計算してください。`],
          a: { type: 'int', v }, hint: ['When $a + b + c + d = 0$, the sum of the cubes is $-3(a + b)(b + c)(c + a)$.', '$a + b + c + d = 0$ のとき、3 乗の和は $-3(a + b)(b + c)(c + a)$ です。'],
          sol: [[`The pair sums of the first three are $${x[0] + x[1]}$, $${x[1] + x[2]}$ and $${x[2] + x[0]}$.`, `最初の 3 つの 2 つずつの和は $${x[0] + x[1]}$、$${x[1] + x[2]}$、$${x[2] + x[0]}$ です。`], [`The sum of the cubes is $-3\\cdot${x[0] + x[1]}\\cdot${x[1] + x[2]}\\cdot${x[2] + x[0]} = ${v}$. In the plane $x_4 = 0$ the surface consists of three lines, where one pair sum is $0$; this point is on none of them.`, `3 乗の和は $-3\\cdot${x[0] + x[1]}\\cdot${x[1] + x[2]}\\cdot${x[2] + x[0]} = ${v}$ です。平面 $x_4 = 0$ では、曲面は 2 つの和の 1 つが $0$ になる 3 本の直線です。この点はそのどれにも載っていません。`]],
        };
      }
      const a = r.int(1, 9), b = r.nz(-9, 9), c = r.nz(-4, 4), v = Math.max(0, a * b), one = (x) => (Math.abs(x) === 1 ? '' : Math.abs(x)), con = `${one(a)}s^2 ${b < 0 ? '-' : '+'} ${one(b)}t^2 + 2k\\,st ${signed(c)} = 0`;
      return {
        q: [`A plane cuts a cubic surface in the line $t = 0$ and the conic $${con}$. For which value of $k^2$ does the conic split into two lines? Answer $0$ if it never does.`, `平面が 3 次曲面を直線 $t = 0$ と 2 次曲線 $${con}$ で切っています。2 次曲線が 2 本の直線に分かれるときの $k^2$ の値を答えてください。決して分かれないなら $0$ と答えてください。`],
        a: { type: 'int', v }, hint: ['Set the determinant of the $3\\times3$ matrix of the conic to zero.', '2 次曲線の $3\\times3$ 行列の行列式を 0 とおきます。'],
        sol: [[`The matrix has the block $\\begin{pmatrix}${a}&k\\\\k&${b}\\end{pmatrix}$ and the entry $${c}$, so its determinant is $${c}\\,(${a * b} - k^2)$.`, `行列はブロック $\\begin{pmatrix}${a}&k\\\\k&${b}\\end{pmatrix}$ と成分 $${c}$ からなり、行列式は $${c}\\,(${a * b} - k^2)$ です。`],
          v ? [`It vanishes for $k^2 = ${v}$. Then the quadratic part is a perfect square and the conic is a pair of parallel lines${c > 0 ? ', here with complex equations' : ''}.`, `$k^2 = ${v}$ で 0 になります。このとき 2 次の部分は完全平方で、2 次曲線は平行な 2 本の直線です${c > 0 ? '（ここでは式が複素数になります）' : ''}。`] : [`Since $${a * b} - k^2 < 0$ for every real $k$, it is never zero: this conic is always a true hyperbola.`, `どの実数 $k$ でも $${a * b} - k^2 < 0$ なので 0 になりません。この 2 次曲線はいつも本物の双曲線です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const g = r.int(0, 2);
        return {
          q: [['How many pairs of lines on a smooth cubic surface cross each other?', 'How many planes contain three lines of a smooth cubic surface?', 'How many pairs of lines on a smooth cubic surface are skew?'][g], ['滑らかな 3 次曲面の直線のうち、交わる 2 本の組はいくつありますか。', '滑らかな 3 次曲面の直線を 3 本含む平面は何枚ありますか。', '滑らかな 3 次曲面の直線のうち、ねじれの位置にある 2 本の組はいくつありますか。'][g]],
          a: { type: 'int', v: [135, 45, 216][g] }, hint: ['Count line by line, then correct for counting twice or three times.', '直線ごとに数えてから、2 重や 3 重に数えた分を直します。'],
          sol: [[['Each of $27$ lines meets $10$ others.', 'Each of $27$ lines lies in $5$ such planes.', 'Each of $27$ lines misses $16$ others.'][g], ['$27$ 本のそれぞれが $10$ 本と交わります。', '$27$ 本のそれぞれがこのような平面 $5$ 枚に含まれます。', '$27$ 本のそれぞれが $16$ 本と交わりません。'][g]], [['Every pair is counted twice: $27\\cdot10/2 = 135$.', 'Every plane is counted three times: $27\\cdot5/3 = 45$.', 'Every pair is counted twice: $27\\cdot16/2 = 216$.'][g], ['どの組も 2 回数えているので $27\\cdot10/2 = 135$ です。', 'どの平面も 3 回数えているので $27\\cdot5/3 = 45$ です。', 'どの組も 2 回数えているので $27\\cdot16/2 = 216$ です。'][g]]],
        };
      }
      if (form === 1) {
        const p = r.shuffle([0, 1, 2, 3, 4]), z = p[4], ok = r.chance(0.5), A = `x_${p[0]} + x_${p[1]} = 0`, B = ok ? `x_${p[2]} + x_${p[3]} = 0` : `x_${p[1]} + x_${p[2]} = 0`;
        return {
          q: [`Does the line $${A}$, $${B}$, $x_${z} = 0$ with $x_0 + \\cdots + x_4 = 0$ lie on Clebsch's surface $\\sum x_i^3 = 0$?`, `$x_0 + \\cdots + x_4 = 0$ のもとで $${A}$、$${B}$、$x_${z} = 0$ が定める図形は、クレプシュ曲面 $\\sum x_i^3 = 0$ に含まれる直線ですか。`],
          a: { type: 'choice', opts: [yes, no], v: ok ? 0 : 1, fixed: true }, hint: ['Do the conditions leave a line, and do the cubes cancel?', '条件は直線を残しますか。3 乗は打ち消し合いますか。'],
          sol: ok ? [['Two coordinates are opposite, two more are opposite, and the fifth is zero, so the sum vanishes by itself and one ratio stays free: this is a line.', '2 つの座標が互いに逆符号、別の 2 つも逆符号で、5 つ目は 0 です。和は自動的に 0 になり、比が 1 つ自由に残るので直線です。'], ['The cubes cancel in the same pairs. There are $5\\cdot3 = 15$ lines of this kind.', '3 乗も同じ組で打ち消し合います。この種の直線は $5\\cdot3 = 15$ 本あります。']]
            : [[`From the conditions $x_${p[0]} = x_${p[2]} = -x_${p[1]}$, and the sum then gives $x_${p[3]} = -x_${p[0]}$.`, `条件から $x_${p[0]} = x_${p[2]} = -x_${p[1]}$、さらに和の条件から $x_${p[3]} = -x_${p[0]}$ です。`], ['Only one point is left, not a line. The two pairs must have no coordinate in common.', '残るのは直線ではなく 1 点だけです。2 つの組に共通の座標があってはいけません。']],
        };
      }
      const k = r.int(1, 6);
      return {
        q: [`A plane meets a smooth cubic surface in three lines $\\ell_1, \\ell_2, \\ell_3$. Among the $24$ other lines, how many meet $${k % 3 === 0 ? '\\ell_1$ or $\\ell_2' : k % 3 === 1 ? '\\ell_1' : '\\ell_2$ and $\\ell_3'}$${k % 3 === 2 ? ' at once' : ''}?`, `ある平面が滑らかな 3 次曲面と 3 本の直線 $\\ell_1, \\ell_2, \\ell_3$ で交わっています。ほかの $24$ 本のうち、${k % 3 === 0 ? '$\\ell_1$ か $\\ell_2$ の少なくとも一方と' : k % 3 === 1 ? '$\\ell_1$ と' : '$\\ell_2$ と $\\ell_3$ の両方と'}交わるものは何本ですか。`],
        a: { type: 'int', v: [16, 8, 0][k % 3] }, hint: ['Each of the $24$ crosses the plane in one point.', '$24$ 本のそれぞれは平面と 1 点で交わります。'],
        sol: [['Each of the $24$ meets exactly one of the three, and each of the three meets $10 - 2 = 8$ of them.', '$24$ 本のそれぞれは 3 本のうちちょうど 1 本と交わり、3 本のそれぞれは $10 - 2 = 8$ 本と交わります。'], [[`So $8 + 8 = 16$ meet one of the two.`, 'So the answer is $8$.', 'A line meeting both would pass through their common point, and three lines of a smooth surface through one point lie in one plane. So the answer is $0$.'][k % 3], ['したがって、どちらかと交わるのは $8 + 8 = 16$ 本です。', 'したがって答えは $8$ です。', '両方と交わる直線は 2 本の交点を通ることになりますが、滑らかな曲面で 1 点を通る 3 本の直線は同じ平面に載ります。したがって答えは $0$ です。'][k % 3]]],
      };
    },
  ];

  /* ---------------- 3. six points ---------------- */
  Q['cs-configuration'] = [
    (r) => {
      const u = r.pick(ALL), form = r.int(0, 1);
      if (form === 0) {
        const opts = [[['one of the six points', '6 つの点の 1 つ']], [['a conic through five of the points', '5 点を通る 2 次曲線']], [['a line through two of the points', '2 点を通る直線']]].map((x) => x[0]);
        return {
          q: [`What in the plane becomes the line $${u.t}$ of the surface?`, `曲面の直線 $${u.t}$ は、平面の何から生まれますか。`], a: { type: 'choice', opts, v: u.k },
          hint: ['$E$ for points, $F$ for lines, $G$ for conics.', '点は $E$、直線は $F$、2 次曲線は $G$ です。'],
          sol: [[['Every cubic of the family vanishes at the point, so the point is replaced by its directions.', 'A conic meets a cubic in $6$ points, and $5$ of them are fixed.', 'A line meets a cubic in $3$ points, and $2$ of them are fixed.'][u.k], ['この族の 3 次式はすべてその点で 0 になるので、点はそこを通る方向の全体に置き換わります。', '2 次曲線は 3 次曲線と $6$ 点で交わり、そのうち $5$ 点は決まっています。', '直線は 3 次曲線と $3$ 点で交わり、そのうち $2$ 点は決まっています。'][u.k]], [['The directions at $p_' + u.a + '$ fill the line $' + u.t + '$.', 'One free intersection means an image of degree one: the line $' + u.t + '$.', 'One free intersection means an image of degree one: the line $' + u.t + '$.'][u.k], ['$p_' + u.a + '$ での方向の全体が直線 $' + u.t + '$ を埋めます。', '自由な交点が 1 つなので像の次数は 1、つまり直線 $' + u.t + '$ です。', '自由な交点が 1 つなので像の次数は 1、つまり直線 $' + u.t + '$ です。'][u.k]]],
          set: { line: no1(u) },
        };
      }
      let v = r.pick(ALL); if (v.t === u.t) v = ALL[(no1(u) + 7) % 27]; const m = meets(u, v);
      return {
        q: [`Do the lines $${u.t}$ and $${v.t}$ meet?`, `直線 $${u.t}$ と $${v.t}$ は交わりますか。`], a: { type: 'choice', opts: [yes, no], v: m ? 0 : 1, fixed: true },
        hint: ['Look for a crossing in the plane that is not at one of the six points.', '平面で、6 点以外のところでの交わりを探します。'],
        sol: [['The rule: $E_i$ meets $G_j$ for $i \\ne j$; $E_i$ and $G_i$ meet $F_{ij}$; $F_{ij}$ meets $F_{kl}$ when all four numbers differ. No other pairs meet.', '規則は次のとおりです。$i \\ne j$ なら $E_i$ は $G_j$ と交わります。$E_i$ と $G_i$ は $F_{ij}$ と交わります。$F_{ij}$ と $F_{kl}$ は 4 つの番号がすべて異なるときに交わります。ほかの組は交わりません。'], [`So $${u.t}$ and $${v.t}$ ${m ? 'meet' : 'are skew'}.`, `したがって $${u.t}$ と $${v.t}$ は${m ? '交わります' : 'ねじれの位置にあります'}。`]],
        set: { line: no1(u) },
      };
    },
    (r) => {
      if (r.int(0, 1)) {
        const d = r.int(2, 5), dim = ((d + 1) * (d + 2)) / 2, k = r.int(1, dim - 2);
        return {
          q: [`The curves of degree $${d}$ in the plane have $\\tfrac12(${d}+1)(${d}+2)$ coefficients. What is the dimension of the space of such polynomials that vanish at $${k}$ points in general position?`, `平面の $${d}$ 次曲線の式には係数が $\\tfrac12(${d}+1)(${d}+2)$ 個あります。一般の位置にある $${k}$ 点で 0 になる式の全体の次元はいくつですか。`],
          a: { type: 'int', v: dim - k }, hint: ['Each point costs one linear condition.', '1 点ごとに 1 次の条件が 1 つ加わります。'],
          sol: [[`There are $${dim}$ coefficients and $${k}$ independent linear conditions.`, `係数は $${dim}$ 個、独立な 1 次の条件は $${k}$ 個です。`], [`$${dim} - ${k} = ${dim - k}$. For cubics through six points this gives $10 - 6 = 4$, the four coordinates of space.`, `$${dim} - ${k} = ${dim - k}$ です。6 点を通る 3 次式なら $10 - 6 = 4$ で、空間の 4 つの同次座標になります。`]],
        };
      }
      const e = r.int(1, 4), k = r.int(0, Math.min(6, 3 * e - 1)), v = 3 * e - k;
      return {
        q: [`A curve of degree $${e}$ passes simply through $${k}$ of the six points. What is the degree of its image on the cubic surface?`, `次数 $${e}$ の曲線が、6 点のうち $${k}$ 点を 1 回ずつ通っています。3 次曲面の上の像の次数はいくつですか。`],
        a: { type: 'int', v }, hint: ['Count the intersections with a cubic through the six points that are not at the points themselves.', '6 点を通る 3 次曲線との交点のうち、6 点以外のものを数えます。'],
        sol: [[`By Bézout the curve meets a cubic in $3\\cdot${e} = ${3 * e}$ points, and $${k}$ of them are fixed.`, `ベズーの定理により、曲線は 3 次曲線と $3\\cdot${e} = ${3 * e}$ 点で交わり、そのうち $${k}$ 点は決まっています。`], [`The image has degree $${3 * e} - ${k} = ${v}$${v === 1 ? ': it is one of the 27 lines.' : '.'}`, `像の次数は $${3 * e} - ${k} = ${v}$ で${v === 1 ? '、27 本の直線の 1 本です。' : 'す。'}`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [i, j] = r.sample([1, 2, 3, 4, 5, 6], 2), u = r.pick([E(i), G(i), F(i, j)]), ks = r.int(0, 2), v = ALL.filter((w) => w.k === ks && meets(u, w)).length, nm = [['E', 'six lines $E_1, \\dots, E_6$', '6 本の直線 $E_1, \\dots, E_6$'], ['G', 'six lines $G_1, \\dots, G_6$', '6 本の直線 $G_1, \\dots, G_6$'], ['F', '$15$ lines $F_{kl}$', '$15$ 本の直線 $F_{kl}$']][ks];
        return {
          q: [`How many of the ${nm[1]} meet $${u.t}$?`, `${nm[2]}のうち、$${u.t}$ と交わるものは何本ですか。`], a: { type: 'int', v },
          hint: ['Use the rule for the numbers.', '番号についての規則を使います。'],
          sol: [[`Those that meet $${u.t}$: ${v ? ALL.filter((w) => w.k === ks && meets(u, w)).map((w) => `$${w.t}$`).join(', ') : 'none'}.`, `$${u.t}$ と交わるのは${v ? ALL.filter((w) => w.k === ks && meets(u, w)).map((w) => `$${w.t}$`).join('、') + ' です。' : 'ありません。'}`], [`That makes $${v}$. Over all three kinds the total is always $10$.`, `答えは $${v}$ です。3 種類を合わせると、いつも $10$ 本になります。`]],
          set: { line: no1(u) },
        };
      }
      if (form === 1) {
        const con = r.chance(0.5);
        return {
          q: [con ? 'All six points lie on one conic. What happens to that conic on the surface?' : 'Three of the six points lie on one line. What happens to that line on the surface?', con ? '6 点がすべて 1 つの 2 次曲線に載っています。その 2 次曲線は曲面の上でどうなりますか。' : '6 点のうち 3 点が一直線上にあります。その直線は曲面の上でどうなりますか。'],
          a: { type: 'choice', opts: [['it shrinks to a singular point', '1 点に縮んで特異点になる'], ['it becomes a straight line', '1 本の直線になる'], ['it becomes a conic', '2 次曲線になる'], ['it goes to infinity', '無限遠へ行く']], v: 0 },
          hint: ['Count the free intersections with a cubic.', '3 次曲線との自由な交点を数えます。'],
          sol: [[con ? 'A conic meets a cubic in $6$ points, and all six are fixed.' : 'A line meets a cubic in $3$ points, and all three are fixed.', con ? '2 次曲線は 3 次曲線と $6$ 点で交わり、6 点とも決まっています。' : '直線は 3 次曲線と $3$ 点で交わり、3 点とも決まっています。'], ['The degree of the image is $0$: the whole curve goes to one point, where the surface has a cone point and lines merge in pairs.', '像の次数は $0$ です。曲線全体が 1 点に移り、曲面はそこに錐点をもち、直線が 2 本ずつ重なります。']],
          set: { conf: con ? 3 : 2 },
        };
      }
      const p = r.sample([1, 2, 3, 4, 5, 6], 6), s = r.int(0, 1), A = s ? F(p[0], p[1]) : E(p[0]), B = s ? F(p[2], p[3]) : G(p[1]), C = s ? F(p[4], p[5]) : F(p[0], p[1]);
      const pool = r.shuffle(ALL.filter((w) => w.t !== A.t && w.t !== B.t && w.t !== C.t && !(meets(A, w) && meets(B, w)))).slice(0, 3);
      return {
        q: [`$${A.t}$ and $${B.t}$ meet and span a plane. Which third line of the surface lies in it?`, `$${A.t}$ と $${B.t}$ は交わり、平面を 1 枚定めます。その平面に載る曲面の 3 本目の直線はどれですか。`],
        a: { type: 'choice', opts: [C, ...pool].map((w) => [`$${w.t}$`, `$${w.t}$`]), v: 0 }, hint: ['The third line meets both of them.', '3 本目は両方と交わります。'],
        sol: [['A line in the plane meets both given lines, and only one of the $27$ does.', '平面に載る直線は与えられた 2 本の両方と交わり、$27$ 本の中でそのようなものは 1 本だけです。'], [`By the rule it is $${C.t}$. Of the $45$ such planes, $30$ have the form $E_iG_jF_{ij}$ and $15$ consist of three $F$'s.`, `規則により $${C.t}$ です。このような $45$ 枚の平面のうち、$30$ 枚は $E_iG_jF_{ij}$ の形で、$15$ 枚は 3 本の $F$ からなります。`]],
        set: { line: no1(A) },
      };
    },
  ];
})();
