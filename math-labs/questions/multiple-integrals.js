'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, frac } = P.util;
  const PI = Math.PI, DEG = PI / 180;
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const co = (c, v) => (c === 1 ? v : c === -1 ? '-' + v : c + v);
  const fr = (p, q) => { const g = gcd(p, q) || 1; p /= g; q /= g; if (q < 0) { p = -p; q = -q; } return q === 1 ? String(p) : `\\tfrac{${p}}{${q}}`; };

  /* ---------------- mi-riemann ---------------- */
  Q['mi-riemann'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const N = r.pick([4, 5, 8, 10, 16, 20, 25, 40]), h = 4 / N;
        return {
          q: [`The square $[-2,2]\\times[-2,2]$ is cut into an $${N}\\times${N}$ grid of equal cells. What is the area $\\Delta A$ of one cell?`, `正方形 $[-2,2]\\times[-2,2]$ を $${N}\\times${N}$ の等しい小区画に分けます。小区画 1 つの面積 $\\Delta A$ はいくらですか。`],
          a: { type: 'num', v: h * h, show: `\\left(\\tfrac{4}{${N}}\\right)^2` },
          hint: ['Each side of length 4 is cut into equal pieces.', '長さ 4 の各辺を等分します。'],
          sol: [[`Each cell has side $\\Delta x=\\Delta y=4/${N}=${n(h)}$.`, `各小区画の辺は $\\Delta x=\\Delta y=4/${N}=${n(h)}$ です。`], [`So $\\Delta A=${n(h)}^2=${n(h * h, 6)}$, and the $${N * N}$ cells together cover the area $16$.`, `よって $\\Delta A=${n(h)}^2=${n(h * h, 6)}$ で、$${N * N}$ 個の小区画を合わせると面積 $16$ になります。`]],
          set: { n: N, sx: 0.5, sy: 0.5 },
        };
      }
      if (form === 1) {
        const c = r.int(2, 9), p = r.int(1, 5), q = r.int(1, 5);
        return {
          q: [`What is $\\iint_R ${c}\\,dA$ over the rectangle $R=[0,${p}]\\times[0,${q}]$?`, `長方形 $R=[0,${p}]\\times[0,${q}]$ の上で $\\iint_R ${c}\\,dA$ はいくらですか。`],
          a: { type: 'num', v: c * p * q },
          hint: ['A constant height over a rectangle makes a box.', '長方形の上で高さが一定なら、立体は直方体です。'],
          sol: [[`The solid is a box with base area $${p}\\times${q}=${p * q}$ and height $${c}$.`, `立体は底面積 $${p}\\times${q}=${p * q}$、高さ $${c}$ の直方体です。`], [`Its volume is $${c}\\times${p * q}=${c * p * q}$; every Riemann sum gives exactly this, whatever the sample points.`, `体積は $${c}\\times${p * q}=${c * p * q}$ です。標本点をどう選んでも、どのリーマン和もちょうどこの値になります。`]],
        };
      }
      const h = r.pick([0.5, 1, 2]), vals = [r.int(1, 9), r.int(1, 9), r.int(1, 9), r.int(1, 9)], s = vals.reduce((a, b) => a + b, 0);
      return {
        q: [`A $2\\times2$ grid of square cells of side $${n(h)}$ has sample values $f=${vals.join(',\\ ')}$. What is the Riemann sum $\\sum f\\,\\Delta A$?`, `一辺 $${n(h)}$ の正方形の小区画からなる $2\\times2$ の格子で、標本点での値が $f=${vals.join(',\\ ')}$ です。リーマン和 $\\sum f\\,\\Delta A$ はいくらですか。`],
        a: { type: 'num', v: s * h * h },
        hint: ['Every cell has the same area, so add the values first.', 'どの小区画も同じ面積なので、先に値を足します。'],
        sol: [[`$\\Delta A=${n(h)}^2=${n(h * h)}$ and the values add to $${s}$.`, `$\\Delta A=${n(h)}^2=${n(h * h)}$ で、値の和は $${s}$ です。`], [`The sum is $${s}\\times${n(h * h)}=${n(s * h * h)}$: four columns, each of height $f$ on its cell.`, `和は $${s}\\times${n(h * h)}=${n(s * h * h)}$ です。各小区画に高さ $f$ の柱を 4 本立てた体積です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const al = r.nz(-3, 4), be = r.nz(-3, 4), a = r.int(1, 4), b = r.int(1, 4);
        const v = (al * a * a * b) / 2 + (be * a * b * b) / 2;
        return {
          q: [`Evaluate $\\displaystyle\\int_0^{${a}}\\!\\int_0^{${b}} (${co(al, 'x')} ${be < 0 ? '-' : '+'} ${co(Math.abs(be), 'y')})\\,dy\\,dx$.`, `$\\displaystyle\\int_0^{${a}}\\!\\int_0^{${b}} (${co(al, 'x')} ${be < 0 ? '-' : '+'} ${co(Math.abs(be), 'y')})\\,dy\\,dx$ を計算してください。`],
          a: { type: 'num', v, show: fr(al * a * a * b + be * a * b * b, 2) },
          hint: ['Do the inner integral in $y$ with $x$ held fixed.', '内側の $y$ についての積分を、$x$ を固定して計算します。'],
          sol: [[`Inner: $\\int_0^{${b}}(${co(al, 'x')} ${be < 0 ? '-' : '+'} ${co(Math.abs(be), 'y')})\\,dy=${co(al * b, 'x')} ${be < 0 ? '-' : '+'} ${fr(Math.abs(be) * b * b, 2)}$.`, `内側：$\\int_0^{${b}}(${co(al, 'x')} ${be < 0 ? '-' : '+'} ${co(Math.abs(be), 'y')})\\,dy=${co(al * b, 'x')} ${be < 0 ? '-' : '+'} ${fr(Math.abs(be) * b * b, 2)}$ です。`], [`Outer: $\\int_0^{${a}}\\bigl(${co(al * b, 'x')} ${be < 0 ? '-' : '+'} ${fr(Math.abs(be) * b * b, 2)}\\bigr)dx=${fr(al * b * a * a, 2)} ${be < 0 ? '-' : '+'} ${fr(Math.abs(be) * b * b * a, 2)}=${n(v)}$, the signed volume over the rectangle.`, `外側：$\\int_0^{${a}}\\bigl(${co(al * b, 'x')} ${be < 0 ? '-' : '+'} ${fr(Math.abs(be) * b * b, 2)}\\bigr)dx=${fr(al * b * a * a, 2)} ${be < 0 ? '-' : '+'} ${fr(Math.abs(be) * b * b * a, 2)}=${n(v)}$ で、長方形の上の符号つき体積です。`]],
        };
      }
      if (form === 1) {
        const p = r.int(1, 3), q = r.int(1, 4), pts = [[0.5, 0.5], [0.5, 1.5], [1.5, 0.5], [1.5, 1.5]];
        const f = (x, y) => p * x * x + q * y, vals = pts.map(([x, y]) => f(x, y)), s = vals.reduce((a, b) => a + b, 0), ex = p * 16 / 3 + q * 4;
        return {
          q: [`Use the midpoint rule on a $2\\times2$ grid to estimate $\\iint_R (${p === 1 ? '' : p}x^2+${q === 1 ? '' : q}y)\\,dA$ over $R=[0,2]\\times[0,2]$. Three decimals.`, `$R=[0,2]\\times[0,2]$ の上の $\\iint_R (${p === 1 ? '' : p}x^2+${q === 1 ? '' : q}y)\\,dA$ を、$2\\times2$ の格子の中点則で見積もってください。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: s, tol: 0.0015 },
          hint: ['The midpoints are $(0.5,0.5)$, $(0.5,1.5)$, $(1.5,0.5)$, $(1.5,1.5)$, each cell of area 1.', '中点は $(0.5,0.5)$、$(0.5,1.5)$、$(1.5,0.5)$、$(1.5,1.5)$ で、各小区画の面積は 1 です。'],
          sol: [[`The values are $${vals.map((x) => n(x)).join(',\\ ')}$ and $\\Delta A=1$.`, `値は $${vals.map((x) => n(x)).join(',\\ ')}$ で、$\\Delta A=1$ です。`], [`The sum is $${n(s)}$. The exact value is $${fr(16 * p + 12 * q, 3)}=${n(ex)}$: the midpoint rule is exact for the linear part and underestimates the convex $x^2$ part.`, `和は $${n(s)}$ です。厳密値は $${fr(16 * p + 12 * q, 3)}=${n(ex)}$ で、中点則は一次の部分では厳密で、下に凸な $x^2$ の部分は少なめに見積もります。`]],
        };
      }
      const c = r.pick([1, 4, 9, 16]), rt = Math.sqrt(c), v = (PI * c * c) / 2;
      return {
        q: [`Find the volume under $z=${c}-x^2-y^2$ above the disc $x^2+y^2\\le ${c}$.`, `円板 $x^2+y^2\\le ${c}$ の上で $z=${c}-x^2-y^2$ の下にある立体の体積を求めてください。`],
        a: { type: 'num', v, show: `${fr(c * c, 2)}\\pi` },
        hint: ['In polar coordinates the integrand is $(c-r^2)\\,r$.', '極座標では被積分関数は $(c-r^2)\\,r$ です。'],
        sol: [[`$V=\\int_0^{2\\pi}\\!\\int_0^{${rt}}(${c}-r^2)\\,r\\,dr\\,d\\theta$.`, `$V=\\int_0^{2\\pi}\\!\\int_0^{${rt}}(${c}-r^2)\\,r\\,dr\\,d\\theta$ です。`], [`The inner integral is $\\tfrac{${c}\\cdot${c}}{2}-\\tfrac{${c * c}}{4}=${fr(c * c, 4)}$, so $V=2\\pi\\cdot${fr(c * c, 4)}=${n(v, 4)}$${c === 4 ? ', the $8\\pi$ of the figure' : ''}.`, `内側の積分は $\\tfrac{${c}\\cdot${c}}{2}-\\tfrac{${c * c}}{4}=${fr(c * c, 4)}$ なので、$V=2\\pi\\cdot${fr(c * c, 4)}=${n(v, 4)}$ です${c === 4 ? '。図の $8\\pi$ です' : ''}。`]],
        ...(c === 4 ? { set: { mode: 0, n: 40, sx: 0.5, sy: 0.5 } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const p = r.nz(-4, 6), q = r.int(1, 6), v = p / 12 + q / 6;
        return {
          q: [`Let $D$ be the region between $y=x^2$ and $y=x$ for $0\\le x\\le1$. Evaluate $\\iint_D (${co(p, 'x')}+${q})\\,dA$.`, `$0\\le x\\le1$ で $y=x^2$ と $y=x$ にはさまれた領域を $D$ とします。$\\iint_D (${co(p, 'x')}+${q})\\,dA$ を計算してください。`],
          a: { type: 'num', v, show: fr(p + 2 * q, 12) },
          hint: ['Type I region: for each $x$, $y$ runs from $x^2$ up to $x$.', 'I 型の領域です。各 $x$ で $y$ は $x^2$ から $x$ まで動きます。'],
          sol: [[`$\\iint_D=\\int_0^1 (${co(p, 'x')}+${q})(x-x^2)\\,dx$, since the integrand does not depend on $y$.`, `被積分関数は $y$ によらないので $\\iint_D=\\int_0^1 (${co(p, 'x')}+${q})(x-x^2)\\,dx$ です。`], [`$\\int_0^1 x(x-x^2)dx=\\tfrac1{12}$ and $\\int_0^1 (x-x^2)dx=\\tfrac16$.`, `$\\int_0^1 x(x-x^2)dx=\\tfrac1{12}$、$\\int_0^1 (x-x^2)dx=\\tfrac16$ です。`], [`So the integral is $${p}\\cdot\\tfrac1{12}+${q}\\cdot\\tfrac16=${fr(p + 2 * q, 12)}$: the area of $D$ is $\\tfrac16$ and the rest weights it by the height.`, `よって積分は $${p}\\cdot\\tfrac1{12}+${q}\\cdot\\tfrac16=${fr(p + 2 * q, 12)}$ です。$D$ の面積は $\\tfrac16$ で、残りは高さによる重みです。`]],
        };
      }
      if (form === 1) {
        const g = r.pick([['e^{x^2}', 'exp(x^2)'], ['\\sin(x^2)', 'sin(x^2)'], ['\\cos(x^3)', 'cos(x^3)'], ['\\sqrt{1+x^3}', 'sqrt(1+x^3)']]), sq = r.chance(0.5);
        return {
          q: [`Reverse the order of integration: $\\displaystyle\\int_0^1\\!\\int_{${sq ? 'y^2' : 'y'}}^{1} ${g[0]}\\,dx\\,dy=\\int_0^1 h(x)\\,dx$. Find $h(x)$.`, `積分の順序を入れ替えます。$\\displaystyle\\int_0^1\\!\\int_{${sq ? 'y^2' : 'y'}}^{1} ${g[0]}\\,dx\\,dy=\\int_0^1 h(x)\\,dx$ となる $h(x)$ を求めてください。`],
          a: { type: 'expr', v: sq ? `sqrt(x)*${g[1]}` : `x*${g[1]}`, vars: ['x'], dom: { x: [0.1, 1] }, lhs: ['$h(x)=$', '$h(x)=$'] },
          hint: ['Sketch the region, then for a fixed $x$ ask which $y$ belong to it.', '領域を描き、$x$ を固定したときにどの $y$ が入るかを考えます。'],
          sol: [[`The region is $0\\le y\\le1$, $${sq ? 'y^2' : 'y'}\\le x\\le1$, the same as $0\\le x\\le1$, $0\\le y\\le ${sq ? '\\sqrt x' : 'x'}$.`, `領域は $0\\le y\\le1$、$${sq ? 'y^2' : 'y'}\\le x\\le1$ で、これは $0\\le x\\le1$、$0\\le y\\le ${sq ? '\\sqrt x' : 'x'}$ と同じです。`], [`The inner integral over $y$ now has a constant integrand, giving $h(x)=${sq ? '\\sqrt x' : 'x'}\\,${g[0]}$; the reversed order is what makes the integral computable.`, `内側の $y$ についての積分は被積分関数が定数になり、$h(x)=${sq ? '\\sqrt x' : 'x'}\\,${g[0]}$ です。順序を入れ替えることで計算できる積分になります。`]],
        };
      }
      if (form === 2) {
        const c = r.int(1, 3), v = (8 * c ** 3) / 3;
        return {
          q: [`Find the area of the lens between the parabolas $y=${c * c}-x^2$ and $y=x^2-${c * c}$ by a double integral.`, `放物線 $y=${c * c}-x^2$ と $y=x^2-${c * c}$ にはさまれたレンズ形の面積を二重積分で求めてください。`],
          a: { type: 'num', v, show: fr(8 * c ** 3, 3) },
          hint: ['The curves meet at $x=\\pm c$; integrate the height $2(c^2-x^2)$.', '曲線は $x=\\pm c$ で交わります。高さ $2(c^2-x^2)$ を積分します。'],
          sol: [[`$A=\\int_{-${c}}^{${c}}\\int_{x^2-${c * c}}^{${c * c}-x^2}dy\\,dx=\\int_{-${c}}^{${c}}2(${c * c}-x^2)\\,dx$.`, `$A=\\int_{-${c}}^{${c}}\\int_{x^2-${c * c}}^{${c * c}-x^2}dy\\,dx=\\int_{-${c}}^{${c}}2(${c * c}-x^2)\\,dx$ です。`], [`$=2\\bigl(2\\cdot${c ** 3}-\\tfrac{2\\cdot${c ** 3}}{3}\\bigr)=${fr(8 * c ** 3, 3)}$, an integral of $1$ over a type I region.`, `$=2\\bigl(2\\cdot${c ** 3}-\\tfrac{2\\cdot${c ** 3}}{3}\\bigr)=${fr(8 * c ** 3, 3)}$ で、I 型の領域上で $1$ を積分したものです。`]],
        };
      }
      const which = r.int(0, 1);
      return {
        q: [which ? 'Over a rectangle, $f$ increases in both $x$ and $y$. Sampling every cell at its upper right corner gives a Riemann sum that' : 'Over a rectangle, $f$ increases in both $x$ and $y$. Sampling every cell at its lower left corner gives a Riemann sum that', which ? '長方形の上で $f$ は $x$ についても $y$ についても増加します。各小区画の右上の角で標本をとるリーマン和は' : '長方形の上で $f$ は $x$ についても $y$ についても増加します。各小区画の左下の角で標本をとるリーマン和は'],
        a: { type: 'choice', fixed: true, opts: [['underestimates the integral, for every $n$', 'どの $n$ でも積分を下回る'], ['overestimates the integral, for every $n$', 'どの $n$ でも積分を上回る'], ['can fall on either side, depending on $n$', '$n$ によってどちらにもなりうる']], v: which ? 1 : 0 },
        hint: ['Compare the sample value with every other value of $f$ on that cell.', '標本値を、その小区画上の $f$ のほかの値と比べます。'],
        sol: [[which ? 'On each cell the upper right corner is where $f$ is largest, so each column is at least as tall as the solid above that cell.' : 'On each cell the lower left corner is where $f$ is smallest, so each column fits under the solid above that cell.', which ? '各小区画で右上の角は $f$ が最大の点なので、各柱は小区画の上の立体以上の高さです。' : '各小区画で左下の角は $f$ が最小の点なので、各柱は小区画の上の立体の下に収まります。'], [which ? 'Adding up, the sum is an upper sum: it overestimates for every $n$ and decreases toward the integral.' : 'Adding up, the sum is a lower sum: it underestimates for every $n$ and increases toward the integral.', which ? '足し合わせると上限和になり、どの $n$ でも上回り、積分に向かって減っていきます。' : '足し合わせると下限和になり、どの $n$ でも下回り、積分に向かって増えていきます。']],
      };
    },
  ];

  /* ---------------- mi-jacobian ---------------- */
  Q['mi-jacobian'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const r0 = r.pick([0.5, 1, 1.2, 1.5, 2]), dr = r.pick([0.05, 0.1, 0.2]), dth = r.pick([10, 15, 20, 30]), v = r0 * dr * dth * DEG;
        return {
          q: [`A polar cell has corner at $r=${n(r0)}$ and sides $\\Delta r=${n(dr)}$, $\\Delta\\theta=${dth}^\\circ$. Estimate its area by $r\\,\\Delta r\\,\\Delta\\theta$. Four decimals.`, `極座標の小区画の角が $r=${n(r0)}$ にあり、辺は $\\Delta r=${n(dr)}$、$\\Delta\\theta=${dth}^\\circ$ です。面積を $r\\,\\Delta r\\,\\Delta\\theta$ で見積もってください。小数第 4 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.00015 },
          hint: ['Convert the angle to radians first.', '先に角度をラジアンに直します。'],
          sol: [[`$\\Delta\\theta=${dth}^\\circ=${n(dth * DEG, 5)}$ rad.`, `$\\Delta\\theta=${dth}^\\circ=${n(dth * DEG, 5)}$ rad です。`], [`$r\\,\\Delta r\\,\\Delta\\theta=${n(r0)}\\times${n(dr)}\\times${n(dth * DEG, 5)}=${n(v, 5)}$, the area of the parallelogram the Jacobian predicts.`, `$r\\,\\Delta r\\,\\Delta\\theta=${n(r0)}\\times${n(dr)}\\times${n(dth * DEG, 5)}=${n(v, 5)}$ で、ヤコビアンが予言する平行四辺形の面積です。`]],
          set: { mode: 0, r0, dr, dth },
        };
      }
      if (form === 1) {
        const sph = r.chance(0.5);
        const opts = sph
          ? [['$r^2\\sin\\theta\\,dr\\,d\\theta\\,d\\varphi$', '$r^2\\sin\\theta\\,dr\\,d\\theta\\,d\\varphi$'], ['$r\\,dr\\,d\\theta\\,d\\varphi$', '$r\\,dr\\,d\\theta\\,d\\varphi$'], ['$r^2\\cos\\theta\\,dr\\,d\\theta\\,d\\varphi$', '$r^2\\cos\\theta\\,dr\\,d\\theta\\,d\\varphi$'], ['$dr\\,d\\theta\\,d\\varphi$', '$dr\\,d\\theta\\,d\\varphi$']]
          : [['$r\\,dr\\,d\\theta$', '$r\\,dr\\,d\\theta$'], ['$dr\\,d\\theta$', '$dr\\,d\\theta$'], ['$r^2\\,dr\\,d\\theta$', '$r^2\\,dr\\,d\\theta$'], ['$\\tfrac1r\\,dr\\,d\\theta$', '$\\tfrac1r\\,dr\\,d\\theta$']];
        return {
          q: [sph ? 'In spherical coordinates, with $\\theta$ measured from the $z$ axis, $dV$ equals' : 'In polar coordinates, $dA$ equals', sph ? '$z$ 軸から測った $\\theta$ を使う球座標で、$dV$ は' : '極座標で、$dA$ は'],
          a: { type: 'choice', opts, v: 0 },
          hint: [sph ? 'The three edges of a small cell have lengths $dr$, $r\\,d\\theta$ and $r\\sin\\theta\\,d\\varphi$.' : 'The two edges of a small cell have lengths $dr$ and $r\\,d\\theta$.', sph ? '小さな小区画の 3 辺の長さは $dr$、$r\\,d\\theta$、$r\\sin\\theta\\,d\\varphi$ です。' : '小さな小区画の 2 辺の長さは $dr$ と $r\\,d\\theta$ です。'],
          sol: [[sph ? 'A step $d\\varphi$ moves along a circle of radius $r\\sin\\theta$ about the axis, a step $d\\theta$ along a circle of radius $r$.' : 'A step $d\\theta$ moves along a circle of radius $r$, so it covers the length $r\\,d\\theta$.', sph ? '$d\\varphi$ の一歩は軸のまわりの半径 $r\\sin\\theta$ の円に沿って進み、$d\\theta$ の一歩は半径 $r$ の円に沿って進みます。' : '$d\\theta$ の一歩は半径 $r$ の円に沿って進むので、長さ $r\\,d\\theta$ を進みます。'], [sph ? 'Multiplying the three edges gives $r^2\\sin\\theta\\,dr\\,d\\theta\\,d\\varphi$, the absolute value of the Jacobian determinant.' : 'Multiplying the edges gives $r\\,dr\\,d\\theta$; the factor $r$ is the Jacobian determinant.', sph ? '3 辺を掛けると $r^2\\sin\\theta\\,dr\\,d\\theta\\,d\\varphi$ で、ヤコビ行列式の絶対値です。' : '辺を掛けると $r\\,dr\\,d\\theta$ で、因子 $r$ がヤコビ行列式です。']],
        };
      }
      const r0 = r.pick([1, 1.5, 2]), th = r.pick([30, 45, 60, 90]), dr = r.pick([0.05, 0.1]), dt = r.pick([0.05, 0.1]), dp = r.pick([0.1, 0.2]), v = r0 * r0 * Math.sin(th * DEG) * dr * dt * dp;
      return {
        q: [`Estimate the volume of the spherical cell at $r=${n(r0)}$, $\\theta=${th}^\\circ$ with $\\Delta r=${n(dr)}$, $\\Delta\\theta=${n(dt)}$, $\\Delta\\varphi=${n(dp)}$ (radians), using $r^2\\sin\\theta\\,\\Delta r\\,\\Delta\\theta\\,\\Delta\\varphi$. Five decimals.`, `$r=${n(r0)}$、$\\theta=${th}^\\circ$ にあり、$\\Delta r=${n(dr)}$、$\\Delta\\theta=${n(dt)}$、$\\Delta\\varphi=${n(dp)}$（ラジアン）の球座標の小区画の体積を $r^2\\sin\\theta\\,\\Delta r\\,\\Delta\\theta\\,\\Delta\\varphi$ で見積もってください。小数第 5 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.000015 },
        hint: ['Substitute directly; $\\sin\\theta$ shrinks cells near the axis.', 'そのまま代入します。$\\sin\\theta$ が軸の近くの小区画を小さくします。'],
        sol: [[`$r^2\\sin\\theta=${n(r0 * r0)}\\times${n(Math.sin(th * DEG), 4)}=${n(r0 * r0 * Math.sin(th * DEG), 4)}$.`, `$r^2\\sin\\theta=${n(r0 * r0)}\\times${n(Math.sin(th * DEG), 4)}=${n(r0 * r0 * Math.sin(th * DEG), 4)}$ です。`], [`Times $${n(dr)}\\times${n(dt)}\\times${n(dp)}$ gives $${n(v, 6)}$, a small box of edges $\\Delta r$, $r\\Delta\\theta$, $r\\sin\\theta\\,\\Delta\\varphi$.`, `$${n(dr)}\\times${n(dt)}\\times${n(dp)}$ を掛けて $${n(v, 6)}$ で、辺が $\\Delta r$、$r\\Delta\\theta$、$r\\sin\\theta\\,\\Delta\\varphi$ の小さな箱です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const r1 = r.pick([0.5, 1, 1.5]), dr = r.pick([0.2, 0.4, 0.5]), dth = r.pick([20, 30, 45, 60]), r2 = r1 + dr, v = ((r2 * r2 - r1 * r1) / 2) * dth * DEG;
        return {
          q: [`Find the exact area of the polar cell $${n(r1)}\\le r\\le ${n(r2)}$, $0\\le\\theta\\le ${dth}^\\circ$. Four decimals.`, `極座標の小区画 $${n(r1)}\\le r\\le ${n(r2)}$、$0\\le\\theta\\le ${dth}^\\circ$ の厳密な面積を求めてください。小数第 4 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.00015 },
          hint: ['$\\int\\!\\int r\\,dr\\,d\\theta$ over the cell.', '小区画の上で $\\int\\!\\int r\\,dr\\,d\\theta$ を計算します。'],
          sol: [[`$\\int_{${n(r1)}}^{${n(r2)}}r\\,dr=\\tfrac12(${n(r2 * r2, 4)}-${n(r1 * r1, 4)})=${n((r2 * r2 - r1 * r1) / 2, 4)}$.`, `$\\int_{${n(r1)}}^{${n(r2)}}r\\,dr=\\tfrac12(${n(r2 * r2, 4)}-${n(r1 * r1, 4)})=${n((r2 * r2 - r1 * r1) / 2, 4)}$ です。`], [`Times $\\Delta\\theta=${n(dth * DEG, 5)}$ gives $${n(v, 5)}$; the corner estimate $${n(r1)}\\,\\Delta r\\,\\Delta\\theta=${n(r1 * dr * dth * DEG, 5)}$ is smaller, by the factor $1+\\Delta r/2r$.`, `$\\Delta\\theta=${n(dth * DEG, 5)}$ を掛けて $${n(v, 5)}$ です。角での見積もり $${n(r1)}\\,\\Delta r\\,\\Delta\\theta=${n(r1 * dr * dth * DEG, 5)}$ は $1+\\Delta r/2r$ 倍だけ小さくなります。`]],
          set: { mode: 0, r0: r1, dr, th0: 0, dth },
        };
      }
      if (form === 1) {
        const a = r.nz(-3, 3), b = r.int(-3, 3), c = r.int(-3, 3), A = r.int(1, 6);
        let d = r.nz(-3, 3); if (a * d - b * c === 0) d += d > 0 ? 1 : -1;
        const det = a * d - b * c;
        return {
          q: [`The map $x=${a}u${b < 0 ? '-' : '+'}${Math.abs(b)}v$, $y=${c}u${d < 0 ? '-' : '+'}${Math.abs(d)}v$ sends a region of area $${A}$ in the $(u,v)$ plane to a region of what area?`, `写像 $x=${a}u${b < 0 ? '-' : '+'}${Math.abs(b)}v$、$y=${c}u${d < 0 ? '-' : '+'}${Math.abs(d)}v$ は、$(u,v)$ 平面の面積 $${A}$ の領域を、面積いくらの領域に写しますか。`],
          a: { type: 'int', v: Math.abs(det) * A },
          hint: ['For a linear map the Jacobian is the same everywhere.', '線形写像ではヤコビアンはどこでも同じです。'],
          sol: [[`$J=\\det\\begin{pmatrix}${a}&${b}\\\\${c}&${d}\\end{pmatrix}=${a * d}-(${b * c})=${det}$.`, `$J=\\det\\begin{pmatrix}${a}&${b}\\\\${c}&${d}\\end{pmatrix}=${a * d}-(${b * c})=${det}$ です。`], [`Areas scale by $|J|=${Math.abs(det)}$, so the image has area $${Math.abs(det) * A}$${det < 0 ? '; the negative sign only says the map reverses orientation' : ''}.`, `面積は $|J|=${Math.abs(det)}$ 倍になるので、像の面積は $${Math.abs(det) * A}$ です${det < 0 ? '。負の符号は向きが反転することを表すだけです' : ''}。`]],
        };
      }
      if (form === 2) {
        const r1 = r.int(1, 3), r2 = r1 + r.int(1, 2), v = (4 * PI * (r2 ** 3 - r1 ** 3)) / 3;
        return {
          q: [`Use $dV=r^2\\sin\\theta\\,dr\\,d\\theta\\,d\\varphi$ to find the volume of the shell $${r1}\\le r\\le ${r2}$.`, `$dV=r^2\\sin\\theta\\,dr\\,d\\theta\\,d\\varphi$ を使って、球殻 $${r1}\\le r\\le ${r2}$ の体積を求めてください。`],
          a: { type: 'num', v, show: `${fr(4 * (r2 ** 3 - r1 ** 3), 3)}\\pi` },
          hint: ['The integral factors into an $r$ part, a $\\theta$ part and a $\\varphi$ part.', '積分は $r$、$\\theta$、$\\varphi$ の部分に分かれます。'],
          sol: [[`$\\int_{${r1}}^{${r2}}r^2dr=${fr(r2 ** 3 - r1 ** 3, 3)}$, $\\int_0^\\pi\\sin\\theta\\,d\\theta=2$, $\\int_0^{2\\pi}d\\varphi=2\\pi$.`, `$\\int_{${r1}}^{${r2}}r^2dr=${fr(r2 ** 3 - r1 ** 3, 3)}$、$\\int_0^\\pi\\sin\\theta\\,d\\theta=2$、$\\int_0^{2\\pi}d\\varphi=2\\pi$ です。`], [`$V=${fr(4 * (r2 ** 3 - r1 ** 3), 3)}\\pi=${n(v, 4)}$, the difference of two ball volumes $\\tfrac43\\pi r^3$.`, `$V=${fr(4 * (r2 ** 3 - r1 ** 3), 3)}\\pi=${n(v, 4)}$ で、二つの球の体積 $\\tfrac43\\pi r^3$ の差です。`]],
        };
      }
      const p = r.int(2, 6), q = r.int(1, 5), v = PI * p * q;
      return {
        q: [`With $x=${p}r\\cos\\theta$, $y=${q}r\\sin\\theta$, find the area of the ellipse $\\tfrac{x^2}{${p * p}}+\\tfrac{y^2}{${q * q}}\\le1$.`, `$x=${p}r\\cos\\theta$、$y=${q}r\\sin\\theta$ として、楕円 $\\tfrac{x^2}{${p * p}}+\\tfrac{y^2}{${q * q}}\\le1$ の面積を求めてください。`],
        a: { type: 'num', v, show: `${p * q}\\pi` },
        hint: ['Find the Jacobian of the map, then integrate over $0\\le r\\le1$.', '写像のヤコビアンを求め、$0\\le r\\le1$ で積分します。'],
        sol: [[`$J=\\det\\begin{pmatrix}${p}\\cos\\theta&-${p}r\\sin\\theta\\\\${q}\\sin\\theta&${q}r\\cos\\theta\\end{pmatrix}=${p * q}r$.`, `$J=\\det\\begin{pmatrix}${p}\\cos\\theta&-${p}r\\sin\\theta\\\\${q}\\sin\\theta&${q}r\\cos\\theta\\end{pmatrix}=${p * q}r$ です。`], [`$A=\\int_0^{2\\pi}\\!\\int_0^1 ${p * q}r\\,dr\\,d\\theta=${p * q}\\pi=${n(v, 4)}$: the unit disc stretched by $${p}$ and $${q}$.`, `$A=\\int_0^{2\\pi}\\!\\int_0^1 ${p * q}r\\,dr\\,d\\theta=${p * q}\\pi=${n(v, 4)}$ で、単位円板を $${p}$ 倍と $${q}$ 倍に引き伸ばしたものです。`]],
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const mp = r.pick([
          ['x=u^2-v^2,\\ y=2uv', '4*(u^2+v^2)', '\\begin{pmatrix}2u&-2v\\\\2v&2u\\end{pmatrix}', '4u^2+4v^2'],
          ['x=e^u\\cos v,\\ y=e^u\\sin v', 'exp(2*u)', '\\begin{pmatrix}e^u\\cos v&-e^u\\sin v\\\\e^u\\sin v&e^u\\cos v\\end{pmatrix}', 'e^{2u}'],
          ['x=uv,\\ y=v', 'v', '\\begin{pmatrix}v&u\\\\0&1\\end{pmatrix}', 'v'],
          ['x=u/v,\\ y=v', '1/v', '\\begin{pmatrix}1/v&-u/v^2\\\\0&1\\end{pmatrix}', '1/v'],
          ['x=u\\cosh v,\\ y=u\\sinh v', 'u', '\\begin{pmatrix}\\cosh v&u\\sinh v\\\\\\sinh v&u\\cosh v\\end{pmatrix}', 'u'],
        ]);
        return {
          q: [`Find the Jacobian determinant $\\dfrac{\\partial(x,y)}{\\partial(u,v)}$ of $${mp[0]}$ (take $u,v>0$).`, `$${mp[0]}$ のヤコビ行列式 $\\dfrac{\\partial(x,y)}{\\partial(u,v)}$ を求めてください（$u,v>0$ とします）。`],
          a: { type: 'expr', v: mp[1], vars: ['u', 'v'], lhs: ['$J=$', '$J=$'] },
          hint: ['Put the partial derivatives of $x$ in the first row and of $y$ in the second.', '1 行目に $x$ の偏導関数、2 行目に $y$ の偏導関数を並べます。'],
          sol: [[`The derivative matrix is $${mp[2]}$.`, `微分の行列は $${mp[2]}$ です。`], [`Its determinant is $${mp[3]}$: a small cell of area $du\\,dv$ is carried to one of area $${mp[3]}\\,du\\,dv$.`, `その行列式は $${mp[3]}$ です。面積 $du\\,dv$ の小さな小区画が面積 $${mp[3]}\\,du\\,dv$ の小区画に写されます。`]],
        };
      }
      if (form === 1) {
        const m = r.int(1, 3);
        return {
          q: [`Find $\\iint_{x^2+y^2\\le R^2}(x^2+y^2)^{${m}}\\,dA$ as a function of $R$.`, `$\\iint_{x^2+y^2\\le R^2}(x^2+y^2)^{${m}}\\,dA$ を $R$ の関数として求めてください。`],
          a: { type: 'expr', v: `pi*R^${2 * m + 2}/${m + 1}`, vars: ['R'], lhs: ['$I(R)=$', '$I(R)=$'] },
          hint: ['In polar coordinates the integrand becomes $r^{2m}\\cdot r$.', '極座標では被積分関数は $r^{2m}\\cdot r$ になります。'],
          sol: [[`$I=\\int_0^{2\\pi}\\!\\int_0^R r^{${2 * m}}\\,r\\,dr\\,d\\theta=2\\pi\\cdot\\tfrac{R^{${2 * m + 2}}}{${2 * m + 2}}$.`, `$I=\\int_0^{2\\pi}\\!\\int_0^R r^{${2 * m}}\\,r\\,dr\\,d\\theta=2\\pi\\cdot\\tfrac{R^{${2 * m + 2}}}{${2 * m + 2}}$ です。`], [`So $I=\\tfrac{\\pi R^{${2 * m + 2}}}{${m + 1}}$; the Jacobian's $r$ raises the power by one.`, `よって $I=\\tfrac{\\pi R^{${2 * m + 2}}}{${m + 1}}$ です。ヤコビアンの $r$ が次数を一つ上げます。`]],
        };
      }
      if (form === 2) {
        const r0 = r.pick([0.25, 0.5, 0.8, 1, 1.5]), dr = r.pick([0.1, 0.2, 0.4, 0.5]), dth = r.pick([10, 20, 30]), v = 1 + dr / (2 * r0);
        return {
          q: [`For the polar cell with corner $r=${n(r0)}$, $\\Delta r=${n(dr)}$, $\\Delta\\theta=${dth}^\\circ$, what is the ratio of its exact area to the corner estimate $r\\,\\Delta r\\,\\Delta\\theta$? Four decimals.`, `角が $r=${n(r0)}$ で、$\\Delta r=${n(dr)}$、$\\Delta\\theta=${dth}^\\circ$ の極座標の小区画について、厳密な面積と角での見積もり $r\\,\\Delta r\\,\\Delta\\theta$ の比はいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.00015 },
          hint: ['The exact area is $\\tfrac12\\bigl((r+\\Delta r)^2-r^2\\bigr)\\Delta\\theta$; divide and simplify.', '厳密な面積は $\\tfrac12\\bigl((r+\\Delta r)^2-r^2\\bigr)\\Delta\\theta$ です。割って簡単にします。'],
          sol: [[`$\\tfrac12\\bigl((r+\\Delta r)^2-r^2\\bigr)=r\\Delta r+\\tfrac12\\Delta r^2$, so the ratio is $1+\\tfrac{\\Delta r}{2r}$, independent of $\\Delta\\theta$.`, `$\\tfrac12\\bigl((r+\\Delta r)^2-r^2\\bigr)=r\\Delta r+\\tfrac12\\Delta r^2$ なので、比は $1+\\tfrac{\\Delta r}{2r}$ で、$\\Delta\\theta$ によりません。`], [`$1+\\tfrac{${n(dr)}}{${n(2 * r0)}}=${n(v, 5)}$; it tends to 1 as the cell shrinks, linearly in $\\Delta r$.`, `$1+\\tfrac{${n(dr)}}{${n(2 * r0)}}=${n(v, 5)}$ です。小区画が縮むと $\\Delta r$ について一次で 1 に近づきます。`]],
          set: { mode: 0, r0, dr, dth },
        };
      }
      const R = r.int(1, 3), al = r.pick([30, 45, 60, 90, 120]), v = (2 * PI / 3) * R ** 3 * (1 - Math.cos(al * DEG));
      return {
        q: [`Find the volume of the part of the ball $r\\le ${R}$ with $0\\le\\theta\\le ${al}^\\circ$ (an ice cream cone). Three decimals.`, `球 $r\\le ${R}$ のうち $0\\le\\theta\\le ${al}^\\circ$ の部分（アイスクリームのコーン形）の体積を求めてください。小数第 3 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.0015 },
        hint: ['Integrate $r^2\\sin\\theta$ with $\\theta$ only up to the cone.', '$\\theta$ をコーンまでに限って $r^2\\sin\\theta$ を積分します。'],
        sol: [[`$V=\\int_0^{2\\pi}\\!\\int_0^{${al}^\\circ}\\!\\int_0^{${R}}r^2\\sin\\theta\\,dr\\,d\\theta\\,d\\varphi=2\\pi\\cdot\\tfrac{${R ** 3}}{3}\\cdot(1-\\cos${al}^\\circ)$.`, `$V=\\int_0^{2\\pi}\\!\\int_0^{${al}^\\circ}\\!\\int_0^{${R}}r^2\\sin\\theta\\,dr\\,d\\theta\\,d\\varphi=2\\pi\\cdot\\tfrac{${R ** 3}}{3}\\cdot(1-\\cos${al}^\\circ)$ です。`], [`$V=${n(v, 4)}$${al === 90 ? ', half the ball' : ''}; at $\\theta=180^\\circ$ the formula gives the whole ball $\\tfrac43\\pi R^3$.`, `$V=${n(v, 4)}$ です${al === 90 ? '。球のちょうど半分です' : ''}。$\\theta=180^\\circ$ では球全体 $\\tfrac43\\pi R^3$ になります。`]],
      };
    },
  ];

  /* ---------------- mi-gaussian ---------------- */
  const KS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
  Q['mi-gaussian'] = [
    (r) => {
      const form = r.int(0, 2), k = r.pick(KS);
      if (form === 0) {
        return {
          q: [`Evaluate $\\iint_{\\mathbb R^2} e^{-${n(k)}(x^2+y^2)}\\,dA$.`, `$\\iint_{\\mathbb R^2} e^{-${n(k)}(x^2+y^2)}\\,dA$ を計算してください。`],
          a: { type: 'num', v: PI / k, show: `\\pi/${n(k)}` },
          hint: ['Polar coordinates: $\\int_0^{2\\pi}\\!\\int_0^\\infty e^{-kr^2}r\\,dr\\,d\\theta$.', '極座標で $\\int_0^{2\\pi}\\!\\int_0^\\infty e^{-kr^2}r\\,dr\\,d\\theta$ とします。'],
          sol: [[`$\\int_0^\\infty e^{-kr^2}r\\,dr=\\tfrac1{2k}$, because $-\\tfrac1{2k}e^{-kr^2}$ is an antiderivative.`, `$-\\tfrac1{2k}e^{-kr^2}$ が原始関数なので $\\int_0^\\infty e^{-kr^2}r\\,dr=\\tfrac1{2k}$ です。`], [`Times $2\\pi$: $\\pi/k=${n(PI / k, 5)}$, the total mass the squeeze in the figure approaches.`, `$2\\pi$ を掛けて $\\pi/k=${n(PI / k, 5)}$ で、図の挟み込みが近づく全質量です。`]],
          set: { k, a: 3 },
        };
      }
      if (form === 1) {
        return {
          q: [`Evaluate $\\int_{-\\infty}^{\\infty} e^{-${n(k)}x^2}\\,dx$. Four decimals.`, `$\\int_{-\\infty}^{\\infty} e^{-${n(k)}x^2}\\,dx$ を計算してください。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: Math.sqrt(PI / k), tol: 0.00015, show: `\\sqrt{\\pi/${n(k)}}` },
          hint: ['Its square is the integral over the whole plane.', 'その 2 乗は平面全体での積分です。'],
          sol: [[`$I^2=\\iint e^{-${n(k)}(x^2+y^2)}\\,dA=\\pi/${n(k)}$.`, `$I^2=\\iint e^{-${n(k)}(x^2+y^2)}\\,dA=\\pi/${n(k)}$ です。`], [`$I$ is positive, so $I=\\sqrt{\\pi/${n(k)}}=${n(Math.sqrt(PI / k), 5)}$.`, `$I$ は正なので $I=\\sqrt{\\pi/${n(k)}}=${n(Math.sqrt(PI / k), 5)}$ です。`]],
          set: { k, a: 3 },
        };
      }
      const R = r.pick([0.5, 1, 1.5, 2]), v = (PI / k) * (1 - Math.exp(-k * R * R));
      return {
        q: [`How much of the mass of $e^{-${n(k)}(x^2+y^2)}$ lies in the disc of radius $${n(R)}$? Four decimals.`, `$e^{-${n(k)}(x^2+y^2)}$ の質量のうち、半径 $${n(R)}$ の円板に入る量はいくらですか。小数第 4 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.00015 },
        hint: ['Use $\\frac{\\pi}{k}(1-e^{-kR^2})$.', '$\\frac{\\pi}{k}(1-e^{-kR^2})$ を使います。'],
        sol: [[`$\\int_0^{2\\pi}\\!\\int_0^{${n(R)}}e^{-${n(k)}r^2}r\\,dr\\,d\\theta=\\tfrac{\\pi}{${n(k)}}\\bigl(1-e^{-${n(k * R * R)}}\\bigr)$.`, `$\\int_0^{2\\pi}\\!\\int_0^{${n(R)}}e^{-${n(k)}r^2}r\\,dr\\,d\\theta=\\tfrac{\\pi}{${n(k)}}\\bigl(1-e^{-${n(k * R * R)}}\\bigr)$ です。`], [`$=${n(v, 5)}$, which is $${n(100 * (1 - Math.exp(-k * R * R)), 3)}\\%$ of the total $\\pi/${n(k)}$.`, `$=${n(v, 5)}$ で、全体 $\\pi/${n(k)}$ の $${n(100 * (1 - Math.exp(-k * R * R)), 3)}\\%$ です。`]],
        set: { k, a: R },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.pick(KS), a = r.pick([0.5, 0.75, 1, 1.25, 1.5, 2]), lo = (PI / k) * (1 - Math.exp(-k * a * a)), hi = (PI / k) * (1 - Math.exp(-2 * k * a * a));
        return {
          q: [`Give the lower and upper bounds that the inscribed and circumscribed discs place on $I(a)^2=\\bigl(\\int_{-a}^{a}e^{-${n(k)}x^2}dx\\bigr)^2$ for $a=${n(a)}$. Four decimals.`, `$a=${n(a)}$ のとき、内接円板と外接円板が $I(a)^2=\\bigl(\\int_{-a}^{a}e^{-${n(k)}x^2}dx\\bigr)^2$ に与える下界と上界を答えてください。小数第 4 位まで答えてください。`],
          a: { type: 'tuple', v: [lo, hi], labels: [['lower', '下界'], ['upper', '上界']], tol: 0.00015 },
          hint: ['The discs have radii $a$ and $a\\sqrt2$, and the integrand is positive.', '円板の半径は $a$ と $a\\sqrt2$ で、被積分関数は正です。'],
          sol: [[`Inner disc: $\\tfrac{\\pi}{${n(k)}}(1-e^{-${n(k * a * a)}})=${n(lo, 5)}$.`, `内側の円板：$\\tfrac{\\pi}{${n(k)}}(1-e^{-${n(k * a * a)}})=${n(lo, 5)}$ です。`], [`Outer disc: $\\tfrac{\\pi}{${n(k)}}(1-e^{-${n(2 * k * a * a)}})=${n(hi, 5)}$. The square lies between the discs and the integrand is positive, so $I(a)^2$ lies between these numbers.`, `外側の円板：$\\tfrac{\\pi}{${n(k)}}(1-e^{-${n(2 * k * a * a)}})=${n(hi, 5)}$ です。正方形は二つの円板のあいだにあり、被積分関数は正なので、$I(a)^2$ はこの二数のあいだにあります。`]],
          set: { k, a },
        };
      }
      if (form === 1) {
        const k = r.pick(KS), p = r.pick([0.5, 0.75, 0.9, 0.95, 0.99]), R = Math.sqrt(-Math.log(1 - p) / k);
        return {
          q: [`Find the radius $R$ of the disc holding a fraction $${p}$ of the mass of $e^{-${n(k)}(x^2+y^2)}$. Three decimals.`, `$e^{-${n(k)}(x^2+y^2)}$ の質量の $${p}$ の割合を含む円板の半径 $R$ を求めてください。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: R, tol: 0.0015 },
          hint: ['The fraction inside radius $R$ is $1-e^{-kR^2}$.', '半径 $R$ の内側の割合は $1-e^{-kR^2}$ です。'],
          sol: [[`Solve $1-e^{-${n(k)}R^2}=${p}$: $e^{-${n(k)}R^2}=${n(1 - p, 3)}$.`, `$1-e^{-${n(k)}R^2}=${p}$ を解きます。$e^{-${n(k)}R^2}=${n(1 - p, 3)}$ です。`], [`$R=\\sqrt{-\\ln(${n(1 - p, 3)})/${n(k)}}=${n(R, 4)}$; a fraction this simple exists only because polar coordinates made the disc mass elementary.`, `$R=\\sqrt{-\\ln(${n(1 - p, 3)})/${n(k)}}=${n(R, 4)}$ です。こんなに簡単な形になるのは、極座標で円板の質量が初等的になったからです。`]],
        };
      }
      const s = r.pick([0.5, 1, 1.5, 2, 3]), v = s * Math.sqrt(2 * PI);
      return {
        q: [`Evaluate $\\int_{-\\infty}^{\\infty} e^{-x^2/(2\\sigma^2)}dx$ for $\\sigma=${n(s)}$, the constant behind the normal distribution. Four decimals.`, `正規分布の定数となる $\\int_{-\\infty}^{\\infty} e^{-x^2/(2\\sigma^2)}dx$ を $\\sigma=${n(s)}$ について計算してください。小数第 4 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.00015, show: `${n(s)}\\sqrt{2\\pi}` },
        hint: ['This is $\\int e^{-kx^2}dx$ with $k=1/(2\\sigma^2)$.', '$k=1/(2\\sigma^2)$ とした $\\int e^{-kx^2}dx$ です。'],
        sol: [[`$k=\\tfrac1{2\\sigma^2}=${n(1 / (2 * s * s), 4)}$ and $\\int e^{-kx^2}dx=\\sqrt{\\pi/k}=\\sigma\\sqrt{2\\pi}$.`, `$k=\\tfrac1{2\\sigma^2}=${n(1 / (2 * s * s), 4)}$ で、$\\int e^{-kx^2}dx=\\sqrt{\\pi/k}=\\sigma\\sqrt{2\\pi}$ です。`], [`$=${n(v, 5)}$, which is why the normal density carries the factor $\\tfrac1{\\sigma\\sqrt{2\\pi}}$.`, `$=${n(v, 5)}$ で、正規分布の密度に因子 $\\tfrac1{\\sigma\\sqrt{2\\pi}}$ がつくのはこのためです。`]],
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const k = r.pick([1, 2, 3, 0.5]);
        return {
          q: [`Write $M(R)=\\int_0^R 2\\pi r\\,e^{-${n(k)}r^2}\\,dr$, the mass of $e^{-${n(k)}(x^2+y^2)}$ in the disc of radius $R$, in closed form.`, `半径 $R$ の円板の中の $e^{-${n(k)}(x^2+y^2)}$ の質量 $M(R)=\\int_0^R 2\\pi r\\,e^{-${n(k)}r^2}\\,dr$ を閉じた形で書いてください。`],
          a: { type: 'expr', v: `pi/${k}*(1-exp(-${k}*R^2))`, vars: ['R'], dom: { R: [0.1, 2] }, lhs: ['$M(R)=$', '$M(R)=$'] },
          hint: ['Substitute $w=r^2$, so $2r\\,dr=dw$.', '$w=r^2$ とおくと $2r\\,dr=dw$ です。'],
          sol: [[`With $w=r^2$: $M=\\pi\\int_0^{R^2}e^{-${n(k)}w}dw=\\tfrac{\\pi}{${n(k)}}\\bigl[-e^{-${n(k)}w}\\bigr]_0^{R^2}$.`, `$w=r^2$ とすると $M=\\pi\\int_0^{R^2}e^{-${n(k)}w}dw=\\tfrac{\\pi}{${n(k)}}\\bigl[-e^{-${n(k)}w}\\bigr]_0^{R^2}$ です。`], [`$M(R)=\\tfrac{\\pi}{${n(k)}}\\bigl(1-e^{-${n(k)}R^2}\\bigr)$. The factor $r$ from the Jacobian is exactly what the substitution needs; without it, as in $\\int e^{-x^2}dx$, there is no elementary antiderivative.`, `$M(R)=\\tfrac{\\pi}{${n(k)}}\\bigl(1-e^{-${n(k)}R^2}\\bigr)$ です。ヤコビアンからの因子 $r$ がちょうど置換に必要なもので、$\\int e^{-x^2}dx$ のようにそれがないと初等的な原始関数はありません。`]],
        };
      }
      if (form === 1) {
        const p = r.int(1, 6), q = r.int(1, 6), v = PI / Math.sqrt(p * q);
        return {
          q: [`Evaluate $\\iint_{\\mathbb R^2} e^{-(${p === 1 ? '' : p}x^2+${q === 1 ? '' : q}y^2)}\\,dA$. Four decimals.`, `$\\iint_{\\mathbb R^2} e^{-(${p === 1 ? '' : p}x^2+${q === 1 ? '' : q}y^2)}\\,dA$ を計算してください。小数第 4 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.00015, show: `\\pi/\\sqrt{${p * q}}` },
          hint: ['Either factor it into two one-variable integrals, or stretch $x=u/\\sqrt p$, $y=v/\\sqrt q$.', '一変数の積分二つに分けるか、$x=u/\\sqrt p$、$y=v/\\sqrt q$ と伸ばします。'],
          sol: [[`The integral factors: $\\sqrt{\\pi/${p}}\\cdot\\sqrt{\\pi/${q}}$.`, `積分は分解できて $\\sqrt{\\pi/${p}}\\cdot\\sqrt{\\pi/${q}}$ です。`], [`$=\\pi/\\sqrt{${p * q}}=${n(v, 5)}$. Equivalently the linear change of variables has $|J|=1/\\sqrt{${p * q}}$ and turns the integrand into $e^{-(u^2+v^2)}$, of mass $\\pi$.`, `$=\\pi/\\sqrt{${p * q}}=${n(v, 5)}$ です。同じことを線形の変数変換で見ると $|J|=1/\\sqrt{${p * q}}$ で、被積分関数は質量 $\\pi$ の $e^{-(u^2+v^2)}$ になります。`]],
        };
      }
      if (form === 2) {
        const k = r.pick([1, 2, 4, 0.5]), v = Math.sqrt(PI) / (2 * k ** 1.5);
        return {
          q: [`Differentiate $\\int_{-\\infty}^{\\infty}e^{-kx^2}dx=\\sqrt{\\pi/k}$ with respect to $k$ to evaluate $\\int_{-\\infty}^{\\infty}x^2e^{-${n(k)}x^2}dx$. Four decimals.`, `$\\int_{-\\infty}^{\\infty}e^{-kx^2}dx=\\sqrt{\\pi/k}$ を $k$ で微分して、$\\int_{-\\infty}^{\\infty}x^2e^{-${n(k)}x^2}dx$ を求めてください。小数第 4 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.00015, show: `\\tfrac{\\sqrt\\pi}{2(${n(k)})^{3/2}}` },
          hint: ['$\\frac{d}{dk}e^{-kx^2}=-x^2e^{-kx^2}$.', '$\\frac{d}{dk}e^{-kx^2}=-x^2e^{-kx^2}$ です。'],
          sol: [[`$-\\int x^2e^{-kx^2}dx=\\frac{d}{dk}\\sqrt{\\pi}\\,k^{-1/2}=-\\tfrac{\\sqrt\\pi}{2}k^{-3/2}$.`, `$-\\int x^2e^{-kx^2}dx=\\frac{d}{dk}\\sqrt{\\pi}\\,k^{-1/2}=-\\tfrac{\\sqrt\\pi}{2}k^{-3/2}$ です。`], [`At $k=${n(k)}$: $${n(v, 5)}$. For $k=\\tfrac12$ this gives $\\sqrt{2\\pi}$, the variance 1 of the standard normal times its normalizing constant.`, `$k=${n(k)}$ では $${n(v, 5)}$ です。$k=\\tfrac12$ では $\\sqrt{2\\pi}$ となり、標準正規分布の分散 1 に正規化定数を掛けたものです。`]],
        };
      }
      const k = r.pick(KS), e = r.pick([0.1, 0.01, 0.001]), a = Math.sqrt(Math.log(1 / e) / k);
      return {
        q: [`Using only the inscribed disc, find the smallest $a$ that guarantees $I(a)^2\\ge(1-${e})\\,\\pi/k$ for $k=${n(k)}$. Three decimals.`, `内接円板だけを使って、$k=${n(k)}$ のとき $I(a)^2\\ge(1-${e})\\,\\pi/k$ を保証する最小の $a$ を求めてください。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: a, tol: 0.0015 },
        hint: ['The inner disc gives $I(a)^2\\ge\\frac{\\pi}{k}(1-e^{-ka^2})$.', '内側の円板から $I(a)^2\\ge\\frac{\\pi}{k}(1-e^{-ka^2})$ です。'],
        sol: [[`Require $e^{-${n(k)}a^2}\\le ${e}$, that is $a^2\\ge\\ln(${n(1 / e)})/${n(k)}$.`, `$e^{-${n(k)}a^2}\\le ${e}$、つまり $a^2\\ge\\ln(${n(1 / e)})/${n(k)}$ が必要です。`], [`$a=${n(a, 4)}$. Each extra factor of ten in accuracy costs only a slowly growing amount of $a$, because the tail falls like $e^{-ka^2}$.`, `$a=${n(a, 4)}$ です。精度を 10 倍上げても $a$ はゆっくりとしか増えません。裾が $e^{-ka^2}$ のように落ちるからです。`]],
        ...(a <= 3 ? { set: { k, a: Math.round(a / 0.05) * 0.05 < 0.1 ? 0.1 : Math.min(3, Math.round(a / 0.05) * 0.05) } } : {}),
      };
    },
  ];
})();
