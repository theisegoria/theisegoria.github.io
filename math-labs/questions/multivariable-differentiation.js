'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig, mat } = P.util;
  const PI = Math.PI, DEG = PI / 180;
  const pt = (x, y, d = 4) => `(${n(x, d)},\\ ${n(y, d)})`;
  const r2 = (x) => Math.round(x * 100) / 100;

  /* ---------------- mvd-best-linear-map ---------------- */
  const FUNCS = [
    { f: 'x^2*y + exp(x*y)', tex: 'x^2y + e^{xy}', fx: '2*x*y + y*exp(x*y)', fy: 'x^2 + x*exp(x*y)', fxT: '2xy + ye^{xy}', fyT: 'x^2 + xe^{xy}' },
    { f: 'sin(x*y) + x*y^3', tex: '\\sin(xy) + xy^3', fx: 'y*cos(x*y) + y^3', fy: 'x*cos(x*y) + 3*x*y^2', fxT: 'y\\cos(xy) + y^3', fyT: 'x\\cos(xy) + 3xy^2' },
    { f: 'ln(x^2 + y^2)', tex: '\\ln(x^2 + y^2)', fx: '2*x/(x^2 + y^2)', fy: '2*y/(x^2 + y^2)', fxT: '\\dfrac{2x}{x^2 + y^2}', fyT: '\\dfrac{2y}{x^2 + y^2}' },
    { f: 'x*sqrt(y) + y/x', tex: 'x\\sqrt{y} + \\dfrac{y}{x}', fx: 'sqrt(y) - y/x^2', fy: 'x/(2*sqrt(y)) + 1/x', fxT: '\\sqrt{y} - \\dfrac{y}{x^2}', fyT: '\\dfrac{x}{2\\sqrt{y}} + \\dfrac{1}{x}' },
  ];
  Q['mvd-best-linear-map'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.step(-1.5, 1.5, 0.05), b = r.step(-1.5, 1.5, 0.05), i = r.int(0, 1), v = i ? -Math.sin(a) * Math.sin(b) : Math.cos(a) * Math.cos(b);
        return {
          q: [`For $f(x,y) = \\sin x\\cos y$, find $${i ? 'f_y' : 'f_x'}$ at $p = ${pt(a, b)}$. Three decimals.`, `$f(x,y) = \\sin x\\cos y$ について、$p = ${pt(a, b)}$ での $${i ? 'f_y' : 'f_x'}$ を求めてください。小数第 3 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.0015 },
          hint: [`Hold ${i ? '$x$' : '$y$'} fixed and differentiate in ${i ? '$y$' : '$x$'}.`, `${i ? '$x$' : '$y$'} を固定して ${i ? '$y$' : '$x$'} で微分します。`],
          sol: [[`$${i ? 'f_y = -\\sin x\\sin y' : 'f_x = \\cos x\\cos y'}$.`, `$${i ? 'f_y = -\\sin x\\sin y' : 'f_x = \\cos x\\cos y'}$ です。`], [`At $p$: $${n(v, 4)}$, the ${i ? 'second' : 'first'} component of $\\nabla f(p)$, the slope of the tangent plane in the ${i ? '$y$' : '$x$'} direction.`, `$p$ では $${n(v, 4)}$ で、$\\nabla f(p)$ の第 ${i ? 2 : 1} 成分、つまり接平面の ${i ? '$y$' : '$x$'} 方向の傾きです。`]],
          set: { fn: 0, a, b },
        };
      }
      if (form === 1) {
        const a = r.pick([-1.5, -1, -0.5, 0.5, 1, 1.5]), b = r.pick([-1.5, -1, -0.5, 0, 0.5, 1, 1.5]), dx = r.pick([-0.2, -0.1, 0.1, 0.2]), dy = r.pick([-0.2, -0.1, 0.1, 0.2]);
        const f0 = (a * a - b * b) / 4, Lv = f0 + (a / 2) * dx - (b / 2) * dy, ex = ((a + dx) ** 2 - (b + dy) ** 2) / 4;
        return {
          q: [`For $f(x,y) = \\tfrac14(x^2 - y^2)$, use the tangent plane at $p = ${pt(a, b)}$ to estimate $f${pt(a + dx, b + dy)}$. Four decimals.`, `$f(x,y) = \\tfrac14(x^2 - y^2)$ について、$p = ${pt(a, b)}$ での接平面を使って $f${pt(a + dx, b + dy)}$ を見積もってください。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: Lv, tol: 0.00006 },
          hint: ['$f(p + \\mathbf v) \\approx f(p) + f_x v_1 + f_y v_2$ with $\\nabla f = (x/2,\\ -y/2)$.', '$\\nabla f = (x/2,\\ -y/2)$ として $f(p + \\mathbf v) \\approx f(p) + f_x v_1 + f_y v_2$ です。'],
          sol: [[`$f(p) = ${n(f0, 4)}$ and $\\nabla f(p) = ${pt(a / 2, -b / 2)}$, with $\\mathbf v = ${pt(dx, dy)}$.`, `$f(p) = ${n(f0, 4)}$、$\\nabla f(p) = ${pt(a / 2, -b / 2)}$、$\\mathbf v = ${pt(dx, dy)}$ です。`], [`$${n(f0, 4)} + (${n(a / 2, 4)})(${dx}) + (${n(-b / 2, 4)})(${dy}) = ${n(Lv, 4)}$. The true value is $${n(ex, 4)}$; the difference $${n(ex - Lv, 4)} = \\tfrac14(v_1^2 - v_2^2)$ is the quadratic term the plane leaves out.`, `$${n(f0, 4)} + (${n(a / 2, 4)})(${dx}) + (${n(-b / 2, 4)})(${dy}) = ${n(Lv, 4)}$ です。真の値は $${n(ex, 4)}$ で、差 $${n(ex - Lv, 4)} = \\tfrac14(v_1^2 - v_2^2)$ が平面の取りこぼす 2 次の項です。`]],
          set: { fn: 1, a, b },
        };
      }
      const a = r.step(-1.5, 1.5, 0.5), b = r.step(-1.5, 1.5, 0.5), dir = r.pick([0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330]);
      const v = (a / 2) * Math.cos(dir * DEG) - (b / 2) * Math.sin(dir * DEG);
      return {
        q: [`For $f(x,y) = \\tfrac14(x^2 - y^2)$, find the directional derivative $D_{\\mathbf u}f$ at $p = ${pt(a, b)}$ in the direction $\\mathbf u = (\\cos ${dir}^\\circ,\\ \\sin ${dir}^\\circ)$. Three decimals.`, `$f(x,y) = \\tfrac14(x^2 - y^2)$ について、$p = ${pt(a, b)}$ での方向 $\\mathbf u = (\\cos ${dir}^\\circ,\\ \\sin ${dir}^\\circ)$ への方向微分 $D_{\\mathbf u}f$ を求めてください。小数第 3 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.0015 },
        hint: ['$D_{\\mathbf u}f = \\nabla f\\cdot\\mathbf u$.', '$D_{\\mathbf u}f = \\nabla f\\cdot\\mathbf u$ です。'],
        sol: [[`$\\nabla f(p) = ${pt(a / 2, -b / 2)}$.`, `$\\nabla f(p) = ${pt(a / 2, -b / 2)}$ です。`], [`$D_{\\mathbf u}f = ${n(a / 2, 4)}\\cos ${dir}^\\circ + (${n(-b / 2, 4)})\\sin ${dir}^\\circ = ${n(v, 4)}$, the slope of the tangent line along $\\mathbf u$.`, `$D_{\\mathbf u}f = ${n(a / 2, 4)}\\cos ${dir}^\\circ + (${n(-b / 2, 4)})\\sin ${dir}^\\circ = ${n(v, 4)}$ で、$\\mathbf u$ 方向の接線の傾きです。`]],
        set: { fn: 1, a, b, dir },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.step(-1.2, 1.2, 0.1), b = r.step(-1.2, 1.2, 0.1), dx = r.pick([-0.1, -0.05, 0.05, 0.1]), dy = r.pick([-0.1, -0.05, 0.05, 0.1]);
        const f0 = Math.sin(a) * Math.cos(b), g = [Math.cos(a) * Math.cos(b), -Math.sin(a) * Math.sin(b)], Lv = f0 + g[0] * dx + g[1] * dy, ex = Math.sin(a + dx) * Math.cos(b + dy);
        return {
          q: [`For $f(x,y) = \\sin x\\cos y$, use the linear approximation at $p = ${pt(a, b)}$ to estimate $f${pt(a + dx, b + dy)}$. Three decimals.`, `$f(x,y) = \\sin x\\cos y$ について、$p = ${pt(a, b)}$ での一次近似を使って $f${pt(a + dx, b + dy)}$ を見積もってください。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: Lv, tol: 0.0015 },
          hint: ['Compute $f(p)$ and $\\nabla f(p) = (\\cos x\\cos y,\\ -\\sin x\\sin y)$, then add $\\nabla f(p)\\cdot\\mathbf v$.', '$f(p)$ と $\\nabla f(p) = (\\cos x\\cos y,\\ -\\sin x\\sin y)$ を計算し、$\\nabla f(p)\\cdot\\mathbf v$ を足します。'],
          sol: [[`$f(p) = ${n(f0, 4)}$, $\\nabla f(p) = ${pt(g[0], g[1])}$, $\\mathbf v = ${pt(dx, dy)}$.`, `$f(p) = ${n(f0, 4)}$、$\\nabla f(p) = ${pt(g[0], g[1])}$、$\\mathbf v = ${pt(dx, dy)}$ です。`], [`$f(p) + \\nabla f(p)\\cdot\\mathbf v = ${n(Lv, 4)}$, against the true $${n(ex, 4)}$: the error $${n(Math.abs(ex - Lv), 5)}$ is of order $|\\mathbf v|^2$, far smaller than $|\\mathbf v|$.`, `$f(p) + \\nabla f(p)\\cdot\\mathbf v = ${n(Lv, 4)}$ で、真の値は $${n(ex, 4)}$ です。誤差 $${n(Math.abs(ex - Lv), 5)}$ は $|\\mathbf v|^2$ の程度で、$|\\mathbf v|$ よりずっと小さくなります。`]],
          set: { fn: 0, a: Math.round(a * 20) / 20, b: Math.round(b * 20) / 20 },
        };
      }
      if (form === 1) {
        const lz = r.pick([0, -1, -2]), h = 10 ** lz, a = r.step(-1.5, 1.5, 0.05), b = r.step(-1.5, 1.5, 0.05), E = h * h / 4;
        return {
          q: [`For $f(x,y) = \\tfrac14(x^2 - y^2)$ and $p = ${pt(a, b)}$, find the largest error $E(h) = \\max|f(p + \\mathbf v) - f(p) - \\nabla f(p)\\cdot\\mathbf v|$ over the square $|v_1|, |v_2| \\le ${n(h)}$.`, `$f(x,y) = \\tfrac14(x^2 - y^2)$、$p = ${pt(a, b)}$ について、正方形 $|v_1|, |v_2| \\le ${n(h)}$ の上での最大誤差 $E(h) = \\max|f(p + \\mathbf v) - f(p) - \\nabla f(p)\\cdot\\mathbf v|$ を求めてください。`],
          a: { type: 'num', v: E, rel: 0.002 },
          hint: ['Expand $f(p + \\mathbf v)$: what is left after the constant and linear terms?', '$f(p + \\mathbf v)$ を展開します。定数項と一次の項を除くと何が残りますか。'],
          sol: [['$f(p + \\mathbf v) - f(p) - \\nabla f(p)\\cdot\\mathbf v = \\tfrac14(v_1^2 - v_2^2)$, whatever $p$ is.', '$f(p + \\mathbf v) - f(p) - \\nabla f(p)\\cdot\\mathbf v = \\tfrac14(v_1^2 - v_2^2)$ で、$p$ によりません。'], [`Its largest size on the square is at $v_1 = \\pm h$, $v_2 = 0$: $E = h^2/4 = ${n(E, 6)}$. Then $E/h = h/4 \\to 0$, which is what differentiable means.`, `正方形の上での最大値は $v_1 = \\pm h$、$v_2 = 0$ でとり、$E = h^2/4 = ${n(E, 6)}$ です。$E/h = h/4 \\to 0$ で、これが微分可能ということです。`]],
          set: { fn: 1, a, b, lz },
        };
      }
      const a = r.step(-1.5, 1.5, 0.05), b = r.step(-1.5, 1.5, 0.05), g = [Math.cos(a) * Math.cos(b), -Math.sin(a) * Math.sin(b)], m = Math.hypot(g[0], g[1]);
      if (m < 0.05) return Q['mvd-best-linear-map'][1](r);
      return {
        q: [`For $f(x,y) = \\sin x\\cos y$ at $p = ${pt(a, b)}$, what is the largest directional derivative $\\max_{|\\mathbf u| = 1}D_{\\mathbf u}f(p)$? Three decimals.`, `$f(x,y) = \\sin x\\cos y$ の $p = ${pt(a, b)}$ で、方向微分の最大値 $\\max_{|\\mathbf u| = 1}D_{\\mathbf u}f(p)$ はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: m, tol: 0.0015 },
        hint: ['$D_{\\mathbf u}f = \\nabla f\\cdot\\mathbf u = |\\nabla f|\\cos\\phi$.', '$D_{\\mathbf u}f = \\nabla f\\cdot\\mathbf u = |\\nabla f|\\cos\\phi$ です。'],
        sol: [[`$\\nabla f(p) = ${pt(g[0], g[1])}$.`, `$\\nabla f(p) = ${pt(g[0], g[1])}$ です。`], [`The maximum is $|\\nabla f(p)| = ${n(m, 4)}$, attained when $\\mathbf u$ points along the gradient, at $${n(((Math.atan2(g[1], g[0]) / DEG) + 360) % 360, 1)}^\\circ$: the steepest way up the tangent plane.`, `最大値は $|\\nabla f(p)| = ${n(m, 4)}$ で、$\\mathbf u$ が勾配の向き $${n(((Math.atan2(g[1], g[0]) / DEG) + 360) % 360, 1)}^\\circ$ を向くときにとります。接平面のいちばん急な上り方向です。`]],
        set: { fn: 0, a, b, dir: (Math.round(((Math.atan2(g[1], g[0]) / DEG) + 360) / 5) * 5) % 360 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const F = r.pick(FUNCS), i = r.int(0, 1);
        return {
          q: [`Find the partial derivative $${i ? 'f_y' : 'f_x'}$ of $f(x,y) = ${F.tex}$.`, `$f(x,y) = ${F.tex}$ の偏導関数 $${i ? 'f_y' : 'f_x'}$ を求めてください。`],
          a: { type: 'expr', v: i ? F.fy : F.fx, vars: ['x', 'y'], lhs: [`$${i ? 'f_y' : 'f_x'} =$`, `$${i ? 'f_y' : 'f_x'} =$`] },
          hint: [`Treat ${i ? '$x$' : '$y$'} as a constant; use the chain rule on the composite terms.`, `${i ? '$x$' : '$y$'} を定数とみなし、合成された項には連鎖律を使います。`],
          sol: [[`Differentiating term by term in ${i ? '$y$' : '$x$'}: $${i ? 'f_y' : 'f_x'} = ${i ? F.fyT : F.fxT}$.`, `${i ? '$y$' : '$x$'} について項ごとに微分すると $${i ? 'f_y' : 'f_x'} = ${i ? F.fyT : F.fxT}$ です。`], ['Both partials are continuous where $f$ is defined, so $f$ is differentiable there and its derivative is the row $(f_x,\\ f_y)$.', '$f$ が定義されているところでは二つの偏導関数はどちらも連続なので、$f$ はそこで微分可能で、微分は行ベクトル $(f_x,\\ f_y)$ です。']],
        };
      }
      if (form === 1) {
        const dir = r.pick([15, 20, 30, 40, 50, 60, 70, 110, 120, 135, 150, 200, 225, 300, 315, 330]), v = Math.cos(dir * DEG) * Math.sin(dir * DEG);
        return {
          q: [`Let $f(x,y) = xy/\\sqrt{x^2 + y^2}$, $f(0,0) = 0$. Find the directional derivative at the origin along $\\mathbf u = (\\cos ${dir}^\\circ,\\ \\sin ${dir}^\\circ)$, straight from the definition. Three decimals.`, `$f(x,y) = xy/\\sqrt{x^2 + y^2}$、$f(0,0) = 0$ とします。原点での $\\mathbf u = (\\cos ${dir}^\\circ,\\ \\sin ${dir}^\\circ)$ 方向の方向微分を、定義から直接求めてください。小数第 3 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.0015 },
          hint: ['Compute $f(t\\mathbf u)/t$; it does not depend on $t$.', '$f(t\\mathbf u)/t$ を計算します。$t$ によりません。'],
          sol: [[`$f(t\\cos\\theta,\\ t\\sin\\theta) = t\\cos\\theta\\sin\\theta$, so $D_{\\mathbf u}f(0) = \\cos ${dir}^\\circ\\sin ${dir}^\\circ = ${n(v, 4)}$.`, `$f(t\\cos\\theta,\\ t\\sin\\theta) = t\\cos\\theta\\sin\\theta$ なので $D_{\\mathbf u}f(0) = \\cos ${dir}^\\circ\\sin ${dir}^\\circ = ${n(v, 4)}$ です。`], ['Both partial derivatives are 0, so a derivative would have to give $\\nabla f\\cdot\\mathbf u = 0$ in every direction. It does not: every directional derivative exists, yet $f$ is not differentiable at the origin.', '偏微分はどちらも 0 なので、もし微分があればどの方向でも $\\nabla f\\cdot\\mathbf u = 0$ を与えるはずです。そうならないので、すべての方向微分が存在するのに、$f$ は原点で微分可能ではありません。']],
          set: { fn: 2, a: 0, b: 0, dir },
        };
      }
      const cases = [
        { fn: 0, a: 0, b: 0, m: 3, en: 'the Hessian of $\\sin x\\cos y$ vanishes at the origin, so the first term left is cubic', ja: '$\\sin x\\cos y$ のヘッセ行列は原点で 0 になるので、残る最初の項は 3 次です' },
        { fn: 0, a: r.pick([0.5, 0.8, 1, -0.6]), b: r.pick([0.3, -0.4, 0.7]), m: 2, en: 'the Hessian is non-zero there, so the quadratic Taylor term is what the plane misses', ja: 'そこではヘッセ行列が 0 でないので、平面が取りこぼすのは 2 次のテイラー項です' },
        { fn: 2, a: 0, b: 0, m: 1, en: 'the graph is a cone, $f(h\\mathbf v) = hf(\\mathbf v)$, so the error scales exactly like $h$: no derivative', ja: 'グラフは錐で $f(h\\mathbf v) = hf(\\mathbf v)$ なので、誤差はちょうど $h$ に比例します。微分はありません' },
        { fn: 1, a: r.pick([-1, 0.5, 1.5]), b: r.pick([-0.5, 0, 1]), m: 2, en: 'the error is exactly $\\tfrac14(v_1^2 - v_2^2)$', ja: '誤差はちょうど $\\tfrac14(v_1^2 - v_2^2)$ です' },
      ];
      const C = r.pick(cases), tex = ['\\sin x\\cos y', '\\tfrac14(x^2 - y^2)', 'xy/\\sqrt{x^2 + y^2}'][C.fn];
      return {
        q: [`For $f(x,y) = ${tex}$ at $p = ${pt(C.a, C.b)}$, the worst error of the linear approximation on the square of half-width $h$ behaves like $E(h) \\approx Ch^m$ as $h \\to 0$. What is $m$?`, `$f(x,y) = ${tex}$ の $p = ${pt(C.a, C.b)}$ で、半幅 $h$ の正方形上での一次近似の最大誤差は $h \\to 0$ で $E(h) \\approx Ch^m$ のようにふるまいます。$m$ はいくつですか。`],
        a: { type: 'int', v: C.m },
        hint: ['Expand $f(p + \\mathbf v)$ in powers of $\\mathbf v$ and find the first term after the linear one that is not zero.', '$f(p + \\mathbf v)$ を $\\mathbf v$ のべきに展開し、一次の項の次に 0 でない最初の項を探します。'],
        sol: [[`Here ${C.en}.`, `ここでは${C.ja}。`], [`So $m = ${C.m}$${C.m > 1 ? ', and $E(h)/h \\to 0$: differentiable' : ', and $E(h)/h$ stays at $1/\\sqrt2$: not differentiable'}. The log-log graph in the figure has slope $${C.m}$.`, `したがって $m = ${C.m}$ で、${C.m > 1 ? '$E(h)/h \\to 0$ なので微分可能です' : '$E(h)/h$ は $1/\\sqrt2$ のままなので微分可能ではありません'}。図の両対数グラフの傾きは $${C.m}$ です。`]],
        set: { fn: C.fn, a: C.a, b: C.b, lz: -2 },
      };
    },
  ];

  /* ---------------- mvd-implicit-curve ---------------- */
  const lem = (x, y) => { const s = x * x + y * y; return [4 * x * (s - 1), 4 * y * (s + 1)]; };
  const IMPL = [
    { tex: 'x^3 + y^3 = 6xy', v: '(2*y - x^2)/(y^2 - 2*x)', T: '\\dfrac{2y - x^2}{y^2 - 2x}', dom: { x: [0.35, 0.7], y: [1.6, 2.1] }, d: ['3x^2 + 3y^2y\' = 6y + 6xy\'', '3x^2 + 3y^2y\' = 6y + 6xy\''] },
    { tex: 'xy + \\sin y = x^2', v: '(2*x - y)/(x + cos(y))', T: '\\dfrac{2x - y}{x + \\cos y}', dom: { x: [0.35, 2.1], y: [0.35, 1.2] }, d: ['y + xy\' + y\'\\cos y = 2x', 'y + xy\' + y\'\\cos y = 2x'] },
    { tex: 'x^2y^3 + y = 1 + x', v: '(1 - 2*x*y^3)/(3*x^2*y^2 + 1)', T: '\\dfrac{1 - 2xy^3}{3x^2y^2 + 1}', dom: { x: [0.35, 2.1], y: [0.35, 2.1] }, d: ['2xy^3 + 3x^2y^2y\' + y\' = 1', '2xy^3 + 3x^2y^2y\' + y\' = 1'] },
    { tex: 'e^{xy} = x + y', v: '(1 - y*exp(x*y))/(x*exp(x*y) - 1)', T: '\\dfrac{1 - ye^{xy}}{xe^{xy} - 1}', dom: { x: [1, 2], y: [0.5, 1.2] }, d: ['e^{xy}(y + xy\') = 1 + y\'', 'e^{xy}(y + xy\') = 1 + y\''] },
  ];
  Q['mvd-implicit-curve'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const base = r.pick([[0.6, 0.8], [0.8, 0.6], [0.28, 0.96], [0.96, 0.28]]), x = base[0] * r.sign(), y = base[1] * r.sign(), s = -x / y;
        return {
          q: [`Near the point $${pt(x, y)}$ the unit circle $x^2 + y^2 = 1$ is a graph $y = g(x)$. What is $g'(${n(x)})$? Three decimals.`, `点 $${pt(x, y)}$ の近くで、単位円 $x^2 + y^2 = 1$ はグラフ $y = g(x)$ になります。$g'(${n(x)})$ はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: s, tol: 0.0015 },
          hint: ['$g\' = -F_x/F_y$ with $F = x^2 + y^2$.', '$F = x^2 + y^2$ として $g\' = -F_x/F_y$ です。'],
          sol: [[`$F_x = 2x = ${n(2 * x)}$, $F_y = 2y = ${n(2 * y)}$.`, `$F_x = 2x = ${n(2 * x)}$、$F_y = 2y = ${n(2 * y)}$ です。`], [`$g' = -x/y = ${n(s, 4)}$: the tangent is perpendicular to the radius, as it must be.`, `$g' = -x/y = ${n(s, 4)}$ です。接線は半径に垂直で、当然の結果です。`]],
          set: { fn: 0, px: x, py: y },
        };
      }
      if (form === 1) {
        const R = r.pick([0.8, 1, 1.2]), opts = [[`At $(\\pm${R},\\ 0)$`, `$(\\pm${R},\\ 0)$`], [`At $(0,\\ \\pm${R})$`, `$(0,\\ \\pm${R})$`], ['Nowhere: the circle is smooth', 'どこにもない：円はなめらか'], ['At every point', 'すべての点']];
        return {
          q: [`On the circle $x^2 + y^2 = ${n(R * R)}$, at which points does the implicit function theorem fail to give $y$ as a function of $x$ nearby?`, `円 $x^2 + y^2 = ${n(R * R)}$ の上で、陰関数定理が近くで $y$ を $x$ の関数として与えられないのはどの点ですか。`],
          a: { type: 'choice', opts, v: 0 },
          hint: ['The hypothesis is $\\partial F/\\partial y \\ne 0$.', '仮定は $\\partial F/\\partial y \\ne 0$ です。'],
          sol: [['$F_y = 2y$ vanishes only where $y = 0$.', '$F_y = 2y$ が 0 になるのは $y = 0$ のときだけです。'], [`On the circle those are $(\\pm${R},\\ 0)$, where the tangent is vertical and every nearby vertical line meets the circle twice or not at all. Smoothness is not the issue: there $x = \\pm\\sqrt{${n(R * R)} - y^2}$ works instead.`, `円の上ではそれは $(\\pm${R},\\ 0)$ で、接線が縦になり、近くの縦線は円と 2 回交わるか、まったく交わりません。なめらかさの問題ではなく、そこでは代わりに $x = \\pm\\sqrt{${n(R * R)} - y^2}$ が使えます。`]],
          set: { fn: 0, px: R, py: 0 },
        };
      }
      const x = r.step(-1.5, 1.5, 0.1), y = r.step(-1.2, 1.2, 0.1), i = r.int(0, 1), val = i ? 2 * y : 1 - 3 * x * x;
      return {
        q: [`For $F(x,y) = y^2 - x^3 + x$, compute $${i ? 'F_y' : 'F_x'}$ at $${pt(x, y)}$.`, `$F(x,y) = y^2 - x^3 + x$ について、$${pt(x, y)}$ での $${i ? 'F_y' : 'F_x'}$ を計算してください。`],
        a: { type: 'num', v: val, tol: 0.0005 },
        hint: [`Differentiate in ${i ? '$y$' : '$x$'} with the other variable held fixed.`, `もう一方の変数を固定して ${i ? '$y$' : '$x$'} で微分します。`],
        sol: [[`$${i ? 'F_y = 2y' : 'F_x = 1 - 3x^2'}$.`, `$${i ? 'F_y = 2y' : 'F_x = 1 - 3x^2'}$ です。`], [`At the point: $${n(val, 4)}$.${i ? (Math.abs(y) < 1e-9 ? ' It is zero, so the theorem cannot solve for $y$ here.' : ' It is not zero, so near this point the level curve is a graph $y = g(x)$.') : ''}`, `この点では $${n(val, 4)}$ です。${i ? (Math.abs(y) < 1e-9 ? '0 なので、ここでは定理で $y$ について解けません。' : '0 でないので、この点の近くで等高線はグラフ $y = g(x)$ です。') : ''}`]],
        set: { fn: 1, px: x, py: y },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const x = r.step(-1.4, 1.4, 0.05), y = r.sign() * r.step(0.3, 1.4, 0.05), s = (3 * x * x - 1) / (2 * y), c = y * y - x ** 3 + x;
        return {
          q: [`The point $${pt(x, y)}$ lies on the curve $y^2 - x^3 + x = ${n(c, 4)}$. Find the slope $dy/dx$ of the curve there. Three decimals.`, `点 $${pt(x, y)}$ は曲線 $y^2 - x^3 + x = ${n(c, 4)}$ の上にあります。そこでの曲線の傾き $dy/dx$ を求めてください。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: s, tol: 0.0015 },
          hint: ['$dy/dx = -F_x/F_y$; the level $c$ does not enter.', '$dy/dx = -F_x/F_y$ で、値 $c$ は関係しません。'],
          sol: [[`$F_x = 1 - 3x^2 = ${n(1 - 3 * x * x, 4)}$ and $F_y = 2y = ${n(2 * y, 4)} \\ne 0$.`, `$F_x = 1 - 3x^2 = ${n(1 - 3 * x * x, 4)}$、$F_y = 2y = ${n(2 * y, 4)} \\ne 0$ です。`], [`$dy/dx = -F_x/F_y = ${n(s, 4)}$, the slope of the violet tangent line in the figure.`, `$dy/dx = -F_x/F_y = ${n(s, 4)}$ で、図の紫の接線の傾きです。`]],
          set: { fn: 1, px: x, py: y },
        };
      }
      if (form === 1) {
        let x, y, G;
        do { x = r.sign() * r.step(0.3, 1.5, 0.05); y = r.sign() * r.step(0.1, 0.6, 0.05); G = lem(x, y); } while (Math.abs(G[0]) < 0.05);
        const s = -G[0] / G[1];
        return {
          q: [`Find $dy/dx$ at $${pt(x, y)}$ on the level curve of $F(x,y) = (x^2 + y^2)^2 - 2(x^2 - y^2)$ through that point. Three decimals.`, `$F(x,y) = (x^2 + y^2)^2 - 2(x^2 - y^2)$ の、点 $${pt(x, y)}$ を通る等高線の上で、その点での $dy/dx$ を求めてください。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: s, tol: 0.0015 },
          hint: ['With $s = x^2 + y^2$: $F_x = 4x(s - 1)$, $F_y = 4y(s + 1)$.', '$s = x^2 + y^2$ とすると $F_x = 4x(s - 1)$、$F_y = 4y(s + 1)$ です。'],
          sol: [[`$s = ${n(x * x + y * y, 4)}$, $F_x = ${n(G[0], 4)}$, $F_y = ${n(G[1], 4)}$.`, `$s = ${n(x * x + y * y, 4)}$、$F_x = ${n(G[0], 4)}$、$F_y = ${n(G[1], 4)}$ です。`], [`$dy/dx = -F_x/F_y = ${n(s, 4)}$, defined because $F_y \\ne 0$ off the $x$ axis.`, `$dy/dx = -F_x/F_y = ${n(s, 4)}$ です。$x$ 軸の外では $F_y \\ne 0$ なので定まります。`]],
          set: { fn: 2, px: x, py: y },
        };
      }
      const x = r.step(-1.2, 1.2, 0.05), y = r.sign() * r.step(0.3, 1.2, 0.05), R2 = x * x + y * y, b = R2 / y;
      return {
        q: [`The circle $x^2 + y^2 = ${n(R2, 4)}$ passes through $${pt(x, y)}$. Where does its tangent line there cross the $y$ axis? Three decimals.`, `円 $x^2 + y^2 = ${n(R2, 4)}$ は $${pt(x, y)}$ を通ります。そこでの接線が $y$ 軸と交わる点の $y$ 座標を求めてください。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: b, tol: 0.0015 },
        hint: ['The tangent line is $F_x(x - x_0) + F_y(y - y_0) = 0$; put $x = 0$.', '接線は $F_x(x - x_0) + F_y(y - y_0) = 0$ です。$x = 0$ を代入します。'],
        sol: [[`With $\\nabla F = (2x_0,\\ 2y_0)$ the tangent is $x_0x + y_0y = x_0^2 + y_0^2 = ${n(R2, 4)}$.`, `$\\nabla F = (2x_0,\\ 2y_0)$ なので接線は $x_0x + y_0y = x_0^2 + y_0^2 = ${n(R2, 4)}$ です。`], [`At $x = 0$: $y = ${n(R2, 4)}/${n(y)} = ${n(b, 4)}$. Equivalently the line through the point with slope $g' = -x_0/y_0 = ${n(-x / y, 4)}$.`, `$x = 0$ とおくと $y = ${n(R2, 4)}/${n(y)} = ${n(b, 4)}$ です。傾き $g' = -x_0/y_0 = ${n(-x / y, 4)}$ で点を通る直線と同じです。`]],
        set: { fn: 0, px: x, py: y },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const E = r.pick(IMPL);
        return {
          q: [`The curve $${E.tex}$ defines $y$ implicitly as a function of $x$ near its points with $F_y \\ne 0$. Express $dy/dx$ in terms of $x$ and $y$.`, `曲線 $${E.tex}$ は、$F_y \\ne 0$ となる点の近くで $y$ を $x$ の関数として陰に定めます。$dy/dx$ を $x$ と $y$ で表してください。`],
          a: { type: 'expr', v: E.v, vars: ['x', 'y'], dom: E.dom, lhs: ['$\\dfrac{dy}{dx} =$', '$\\dfrac{dy}{dx} =$'] },
          hint: ['Differentiate both sides in $x$, treating $y$ as $y(x)$, and solve for $y\'$.', '$y$ を $y(x)$ とみなして両辺を $x$ で微分し、$y\'$ について解きます。'],
          sol: [[`Differentiating: $${E.d[0]}$.`, `微分すると $${E.d[1]}$ です。`], [`Collecting the $y'$ terms: $dy/dx = ${E.T}$, which is $-F_x/F_y$ for $F$ = left side minus right side. It fails exactly where the denominator, $F_y$, vanishes.`, `$y'$ の項をまとめると $dy/dx = ${E.T}$ で、$F$ を左辺から右辺を引いたものとすると $-F_x/F_y$ です。分母の $F_y$ が 0 になるところでちょうど破綻します。`]],
        };
      }
      if (form === 1) {
        const x = r.step(-1.2, 1.2, 0.05), y = r.sign() * r.step(0.4, 1.2, 0.05), R2 = x * x + y * y, g2 = -R2 / y ** 3;
        return {
          q: [`Near $${pt(x, y)}$ the circle $x^2 + y^2 = ${n(R2, 4)}$ is a graph $y = g(x)$. Find $g''(${n(x)})$. Three decimals.`, `$${pt(x, y)}$ の近くで円 $x^2 + y^2 = ${n(R2, 4)}$ はグラフ $y = g(x)$ です。$g''(${n(x)})$ を求めてください。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: g2, tol: 0.0015 },
          hint: ['Differentiate $g\' = -x/g$ once more and substitute $g\'$ back.', '$g\' = -x/g$ をもう一度微分し、$g\'$ を代入し直します。'],
          sol: [[`$g'' = -\\dfrac{g - xg'}{g^2} = -\\dfrac{y^2 + x^2}{y^3}$.`, `$g'' = -\\dfrac{g - xg'}{g^2} = -\\dfrac{y^2 + x^2}{y^3}$ です。`], [`$g'' = -${n(R2, 4)}/(${n(y)})^3 = ${n(g2, 4)}$: ${y > 0 ? 'negative, the upper arc bends down' : 'positive, the lower arc bends up'}, and $|g''|/(1 + g'^2)^{3/2} = 1/R$ is the curvature.`, `$g'' = -${n(R2, 4)}/(${n(y)})^3 = ${n(g2, 4)}$ です。${y > 0 ? '負なので上の弧は下に曲がり' : '正なので下の弧は上に曲がり'}、$|g''|/(1 + g'^2)^{3/2} = 1/R$ が曲率です。`]],
          set: { fn: 0, px: x, py: y },
        };
      }
      const c = r.pick([-0.7, -0.5, -0.3, -0.1, 0.1, 0.2, 0.3, 0.5, 0.7]), cs = 2 / (3 * Math.sqrt(3)), cnt = Math.abs(c) < cs ? 3 : 1;
      const py = r2(Math.sqrt(1.875 + c));
      return {
        q: [`How many points of the curve $y^2 = x^3 - x ${c < 0 ? '-' : '+'} ${n(Math.abs(c))}$ have a vertical tangent, where $y$ cannot be solved as a function of $x$?`, `曲線 $y^2 = x^3 - x ${c < 0 ? '-' : '+'} ${n(Math.abs(c))}$ の上で、接線が縦になり $y$ を $x$ の関数として解けない点はいくつありますか。`],
        a: { type: 'int', v: cnt },
        hint: ['$F_y = 2y = 0$ on the curve means $x^3 - x + c = 0$. How many real roots does this cubic have?', '曲線上で $F_y = 2y = 0$ とは $x^3 - x + c = 0$ のことです。この 3 次式の実根はいくつですか。'],
        sol: [['$x^3 - x$ has a local maximum $2/(3\\sqrt3) \\approx 0.385$ at $x = -1/\\sqrt3$ and a local minimum $-0.385$ at $x = 1/\\sqrt3$.', '$x^3 - x$ は $x = -1/\\sqrt3$ で極大値 $2/(3\\sqrt3) \\approx 0.385$、$x = 1/\\sqrt3$ で極小値 $-0.385$ をとります。'], [`$x^3 - x = ${n(-c)}$ has ${cnt} real root${cnt > 1 ? 's' : ''} because $|c| = ${n(Math.abs(c))}$ is ${cnt > 1 ? 'below' : 'above'} $0.385$, so there are $${cnt}$ vertical tangents.${cnt > 1 ? ' The curve has an oval and an unbounded branch.' : ' The curve is a single branch.'} At $|c| = 0.385$ two of them merge into a node, where even $x = h(y)$ fails.`, `$|c| = ${n(Math.abs(c))}$ が $0.385$ より${cnt > 1 ? '小さい' : '大きい'}ので、$x^3 - x = ${n(-c)}$ の実根は ${cnt} 個で、縦の接線は $${cnt}$ か所です。${cnt > 1 ? '曲線は閉じた輪と無限に伸びる枝からなります。' : '曲線は一本の枝です。'}$|c| = 0.385$ では二つが合わさって結節点になり、そこでは $x = h(y)$ も使えません。`]],
        set: { fn: 1, px: 1.5, py },
      };
    },
  ];

  /* ---------------- mvd-inverse-map ---------------- */
  const DETS = [
    { tex: '(x + y^2,\\ x^2 - y)', v: '-1 - 4*x*y', J: '\\begin{pmatrix}1 & 2y\\\\ 2x & -1\\end{pmatrix}' },
    { tex: '(e^x\\cos y,\\ e^x\\sin y)', v: 'exp(2*x)', J: '\\begin{pmatrix}e^x\\cos y & -e^x\\sin y\\\\ e^x\\sin y & e^x\\cos y\\end{pmatrix}' },
    { tex: '(xy,\\ x + y)', v: 'y - x', J: '\\begin{pmatrix}y & x\\\\ 1 & 1\\end{pmatrix}' },
    { tex: '(x^2 + y,\\ x - y^3)', v: '-6*x*y^2 - 1', J: '\\begin{pmatrix}2x & 1\\\\ 1 & -3y^2\\end{pmatrix}' },
  ];
  const cusp = (x, y) => [x, y ** 3 + x * y];
  Q['mvd-inverse-map'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const R = r.pick([0.5, 1, 1.5, 2]), th = r.step(-3, 3, 0.25), dr = r.pick([0.01, 0.02, 0.05]), dt = r.pick([0.01, 0.02, 0.04]), A = R * dr * dt;
        return {
          q: [`Under polar coordinates $F(r,\\theta) = (r\\cos\\theta,\\ r\\sin\\theta)$, a small rectangle $${n(dr)} \\times ${n(dt)}$ in the $(r,\\theta)$ plane at $r = ${n(R)}$ maps to a small region of the plane. About what is its area?`, `極座標 $F(r,\\theta) = (r\\cos\\theta,\\ r\\sin\\theta)$ で、$(r,\\theta)$ 平面の $r = ${n(R)}$ にある小さな長方形 $${n(dr)} \\times ${n(dt)}$ は平面の小さな領域に写ります。その面積はおよそいくらですか。`],
          a: { type: 'num', v: A, rel: 0.005 },
          hint: ['Area scales by $|\\det DF| = r$.', '面積は $|\\det DF| = r$ 倍になります。'],
          sol: [['$\\det DF = \\cos\\theta\\cdot r\\cos\\theta - (-r\\sin\\theta)\\sin\\theta = r$.', '$\\det DF = \\cos\\theta\\cdot r\\cos\\theta - (-r\\sin\\theta)\\sin\\theta = r$ です。'], [`Area $\\approx r\\,\\Delta r\\,\\Delta\\theta = ${n(R)} \\times ${n(dr)} \\times ${n(dt)} = ${n(A, 6)}$: the $r\\,dr\\,d\\theta$ of polar integrals.`, `面積 $\\approx r\\,\\Delta r\\,\\Delta\\theta = ${n(R)} \\times ${n(dr)} \\times ${n(dt)} = ${n(A, 6)}$ で、極座標の積分の $r\\,dr\\,d\\theta$ です。`]],
          set: { map: 2, px: R, py: th },
        };
      }
      if (form === 1) {
        const x = r.step(-1.4, 1.4, 0.1), y = r.step(-1.4, 1.4, 0.1), D = 4 * (x * x + y * y);
        return {
          q: [`For $F(x,y) = (x^2 - y^2,\\ 2xy)$, compute $\\det DF$ at $${pt(x, y)}$.`, `$F(x,y) = (x^2 - y^2,\\ 2xy)$ について、$${pt(x, y)}$ での $\\det DF$ を計算してください。`],
          a: { type: 'num', v: D, tol: 0.0005 },
          hint: ['$DF = \\begin{pmatrix}2x & -2y\\\\ 2y & 2x\\end{pmatrix}$.', '$DF = \\begin{pmatrix}2x & -2y\\\\ 2y & 2x\\end{pmatrix}$ です。'],
          sol: [['$\\det DF = 4x^2 + 4y^2 = 4|z|^2$.', '$\\det DF = 4x^2 + 4y^2 = 4|z|^2$ です。'], [`At the point: $${n(D, 4)}$. ${D > 0 ? 'Positive, so the map is locally invertible here and keeps orientation.' : 'Zero at the origin only, where angles are doubled and no local inverse exists.'}`, `この点では $${n(D, 4)}$ です。${D > 0 ? '正なので、ここでは局所的に逆写像があり、向きを保ちます。' : '0 になるのは原点だけで、そこでは角が 2 倍になり、局所的な逆写像はありません。'}`]],
          set: { map: 1, px: x, py: y },
        };
      }
      const onFold = r.chance(0.5), y = r.pick([-0.5, -0.4, -0.3, -0.2, 0.2, 0.3, 0.4, 0.5]), x = onFold ? r2(-3 * y * y) : r2(-3 * y * y + r.pick([-0.3, -0.2, 0.2, 0.4, 0.6]));
      const D = 3 * y * y + x, yes = Math.abs(D) > 1e-9;
      return {
        q: [`Is the cusp map $F(x,y) = (x,\\ y^3 + xy)$ locally invertible near $${pt(x, y)}$, according to the inverse function theorem?`, `逆関数定理によれば、カスプ写像 $F(x,y) = (x,\\ y^3 + xy)$ は $${pt(x, y)}$ の近くで局所的に逆写像をもちますか。`],
        a: { type: 'choice', opts: [['Yes', 'はい'], ['No, the theorem does not apply there', 'いいえ、そこでは定理が適用できない']], v: yes ? 0 : 1, fixed: true },
        hint: ['$\\det DF = 3y^2 + x$.', '$\\det DF = 3y^2 + x$ です。'],
        sol: [[`$\\det DF = 3(${n(y)})^2 + (${n(x)}) = ${n(D, 4)}$.`, `$\\det DF = 3(${n(y)})^2 + (${n(x)}) = ${n(D, 4)}$ です。`], [yes ? 'It is non-zero, so $F$ has a smooth local inverse near this point.' : 'It is zero: the point is on the fold $x = -3y^2$, and indeed $F$ folds every neighborhood over itself, so it is not one to one there.', yes ? '0 でないので、この点の近くで $F$ はなめらかな局所逆写像をもちます。' : '0 です。点は折り目 $x = -3y^2$ の上にあり、実際 $F$ はどの近傍も折り重ねるので、そこでは一対一ではありません。']],
        set: { map: 0, px: x, py: y },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        let x, y, D;
        do { x = r.step(-1, 1.4, 0.1); y = r.step(-1, 1, 0.1); D = 3 * y * y + x; } while (Math.abs(D) < 0.3);
        const i = r.int(0, 1), val = i ? 1 / D : -y / D;
        return {
          q: [`Near $p = ${pt(x, y)}$ the cusp map $F(x,y) = (x,\\ y^3 + xy)$ has a local inverse $F^{-1}(u,v) = (x(u,v),\\ y(u,v))$. Find $${i ? '\\partial y/\\partial v' : '\\partial y/\\partial u'}$ at $F(p)$. Three decimals.`, `$p = ${pt(x, y)}$ の近くでカスプ写像 $F(x,y) = (x,\\ y^3 + xy)$ は局所逆写像 $F^{-1}(u,v) = (x(u,v),\\ y(u,v))$ をもちます。$F(p)$ での $${i ? '\\partial y/\\partial v' : '\\partial y/\\partial u'}$ を求めてください。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: val, tol: 0.0015 },
          hint: ['$D(F^{-1})(F(p)) = DF(p)^{-1}$.', '$D(F^{-1})(F(p)) = DF(p)^{-1}$ です。'],
          sol: [[`$DF(p) = ${mat([[1, 0], [y, D]])}$ with $\\det = ${n(D, 4)}$.`, `$DF(p) = ${mat([[1, 0], [y, D]])}$ で、$\\det = ${n(D, 4)}$ です。`], [`$DF(p)^{-1} = ${mat([[1, 0], [-y / D, 1 / D]])}$, so $${i ? '\\partial y/\\partial v' : '\\partial y/\\partial u'} = ${n(val, 4)}$, the ${i ? 'lower right' : 'lower left'} entry. No formula for $F^{-1}$ was needed.`, `$DF(p)^{-1} = ${mat([[1, 0], [-y / D, 1 / D]])}$ なので $${i ? '\\partial y/\\partial v' : '\\partial y/\\partial u'} = ${n(val, 4)}$ で、${i ? '右下' : '左下'}の成分です。$F^{-1}$ の式は必要ありませんでした。`]],
          set: { map: 0, px: x, py: y },
        };
      }
      if (form === 1) {
        const x = r.step(-1.2, 1.2, 0.1), y = r.step(-1.2, 1.2, 0.1), d = r.pick([0.05, 0.1, 0.2]);
        if (x * x + y * y < 0.2) return Q['mvd-inverse-map'][1](r);
        const A = 4 * (x * x + y * y) * PI * d * d;
        return {
          q: [`Under $F(x,y) = (x^2 - y^2,\\ 2xy)$, estimate the area of the image of the disc of radius $${n(d)}$ about $${pt(x, y)}$, using the Jacobian determinant at the center. Three significant figures.`, `$F(x,y) = (x^2 - y^2,\\ 2xy)$ で、$${pt(x, y)}$ を中心とする半径 $${n(d)}$ の円板の像の面積を、中心でのヤコビ行列式を使って見積もってください。有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: A, rel: 0.006 },
          hint: ['Area of image $\\approx |\\det DF(p)|\\cdot\\pi\\delta^2$.', '像の面積 $\\approx |\\det DF(p)|\\cdot\\pi\\delta^2$ です。'],
          sol: [[`$\\det DF(p) = 4(x^2 + y^2) = ${n(4 * (x * x + y * y), 4)}$.`, `$\\det DF(p) = 4(x^2 + y^2) = ${n(4 * (x * x + y * y), 4)}$ です。`], [`Area $\\approx ${n(4 * (x * x + y * y), 4)} \\times \\pi(${n(d)})^2 = ${sig(A, 3)}$. The exact value is $4\\pi\\delta^2(|p|^2 + \\delta^2/2) = ${sig(4 * PI * d * d * (x * x + y * y + d * d / 2), 4)}$, and the ratio tends to $\\det DF(p)$ as $\\delta \\to 0$.`, `面積 $\\approx ${n(4 * (x * x + y * y), 4)} \\times \\pi(${n(d)})^2 = ${sig(A, 3)}$ です。正確な値は $4\\pi\\delta^2(|p|^2 + \\delta^2/2) = ${sig(4 * PI * d * d * (x * x + y * y + d * d / 2), 4)}$ で、$\\delta \\to 0$ で比は $\\det DF(p)$ に近づきます。`]],
          set: { map: 1, px: x, py: y, d },
        };
      }
      let x, y, D;
      do { x = r.step(0.2, 1.2, 0.1); y = r.step(-0.8, 0.8, 0.1); D = 3 * y * y + x; } while (D < 0.4);
      const Fp = cusp(x, y), q = [r2(Fp[0] + r.pick([-0.1, 0.1, 0.05])), r2(Fp[1] + r.pick([-0.15, -0.1, 0.1, 0.15]))];
      const res = [Fp[0] - q[0], Fp[1] - q[1]], dx = [res[0], (res[1] - y * res[0]) / D], x1 = [x - dx[0], y - dx[1]];
      return {
        q: [`For the cusp map $F(x,y) = (x,\\ y^3 + xy)$, start at $p = ${pt(x, y)}$ and take one step of $\\mathbf x_1 = p - DF(p)^{-1}(F(p) - \\mathbf q)$ towards the target $\\mathbf q = ${pt(q[0], q[1])}$. Three decimals.`, `カスプ写像 $F(x,y) = (x,\\ y^3 + xy)$ で、$p = ${pt(x, y)}$ から出発し、目標 $\\mathbf q = ${pt(q[0], q[1])}$ に向けて $\\mathbf x_1 = p - DF(p)^{-1}(F(p) - \\mathbf q)$ を一段階計算してください。小数第 3 位まで答えてください。`],
        a: { type: 'tuple', v: x1, labels: ['$x_1$', '$y_1$'], tol: 0.0015 },
        hint: ['Solve $DF(p)\\,\\boldsymbol\\delta = F(p) - \\mathbf q$; the first row gives $\\delta_1$ at once.', '$DF(p)\\,\\boldsymbol\\delta = F(p) - \\mathbf q$ を解きます。1 行目からすぐに $\\delta_1$ が出ます。'],
        sol: [[`$F(p) = ${pt(Fp[0], Fp[1])}$, so $F(p) - \\mathbf q = ${pt(res[0], res[1])}$; $DF(p) = ${mat([[1, 0], [y, D]])}$.`, `$F(p) = ${pt(Fp[0], Fp[1])}$ なので $F(p) - \\mathbf q = ${pt(res[0], res[1])}$、$DF(p) = ${mat([[1, 0], [y, D]])}$ です。`], [`$\\delta_1 = ${n(dx[0], 4)}$ and $\\delta_2 = (${n(res[1], 4)} - (${n(y)})(${n(dx[0], 4)}))/${n(D, 4)} = ${n(dx[1], 4)}$.`, `$\\delta_1 = ${n(dx[0], 4)}$、$\\delta_2 = (${n(res[1], 4)} - (${n(y)})(${n(dx[0], 4)}))/${n(D, 4)} = ${n(dx[1], 4)}$ です。`], [`$\\mathbf x_1 = ${pt(x1[0], x1[1])}$. Repeating the step with the same matrix is the contraction that proves the inverse function theorem.`, `$\\mathbf x_1 = ${pt(x1[0], x1[1])}$ です。同じ行列でこの段階を繰り返すのが、逆関数定理を証明する縮小写像です。`]],
        set: { map: 0, px: x, py: y, qu: q[0], qv: q[1] },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const E = r.pick(DETS);
        return {
          q: [`Find the Jacobian determinant of $F(x,y) = ${E.tex}$ as a function of $x$ and $y$.`, `$F(x,y) = ${E.tex}$ のヤコビ行列式を $x$ と $y$ の関数として求めてください。`],
          a: { type: 'expr', v: E.v, vars: ['x', 'y'], lhs: ['$\\det DF =$', '$\\det DF =$'] },
          hint: ['Rows are the gradients of the two components.', '行は二つの成分の勾配です。'],
          sol: [[`$DF = ${E.J}$.`, `$DF = ${E.J}$ です。`], ['Wherever this determinant is non-zero, $F$ has a local inverse; its zero set is where $F$ can fold or collapse the plane.', 'この行列式が 0 でないところでは $F$ は局所逆写像をもちます。0 になる集合が、$F$ が平面を折ったり潰したりしうるところです。']],
        };
      }
      if (form === 1) {
        const u = r.pick([-0.9, -0.75, -0.6, -0.45, -0.3, 0.3, 0.6]), lim = u < 0 ? 2 * (-u / 3) ** 1.5 : 0;
        let v = u < 0 ? r2(r.pick([0.3, 0.6, 1.4, 1.8]) * lim * r.sign()) : r2(r.pick([-0.5, -0.2, 0.2, 0.5]));
        if (Math.abs(Math.abs(v) - lim) < 0.02) v = r2(v * 1.6);
        const disc = -4 * u ** 3 - 27 * v * v, cnt = disc > 0 ? 3 : 1;
        return {
          q: [`How many points $(x,y)$ does the cusp map $F(x,y) = (x,\\ y^3 + xy)$ send to $(u,v) = ${pt(u, v)}$?`, `カスプ写像 $F(x,y) = (x,\\ y^3 + xy)$ で $(u,v) = ${pt(u, v)}$ に写る点 $(x,y)$ はいくつありますか。`],
          a: { type: 'int', v: cnt },
          hint: ['$x = u$, and then $y$ solves $y^3 + uy - v = 0$; count its real roots with the discriminant $-4u^3 - 27v^2$.', '$x = u$ で、$y$ は $y^3 + uy - v = 0$ を満たします。判別式 $-4u^3 - 27v^2$ で実根の数を数えます。'],
          sol: [[`The discriminant is $-4(${n(u)})^3 - 27(${n(v)})^2 = ${n(disc, 4)}$.`, `判別式は $-4(${n(u)})^3 - 27(${n(v)})^2 = ${n(disc, 4)}$ です。`], [`${cnt === 3 ? 'Positive: three real roots, so three preimages. The target lies inside the cusp $27v^2 < -4u^3$, where the sheet is folded over twice.' : 'Negative: one real root, so one preimage. The target lies outside the cusp, where the map is one to one.'} The boundary of the cusp is the image of the fold $x = -3y^2$.`, `${cnt === 3 ? '正なので実根は 3 個で、逆像は 3 個です。目標はカスプの内側 $27v^2 < -4u^3$ にあり、そこではシートが二重に折り重なっています。' : '負なので実根は 1 個で、逆像は 1 個です。目標はカスプの外側にあり、そこでは写像は一対一です。'}カスプの境界は折り目 $x = -3y^2$ の像です。`]],
          set: { map: 0, qu: u, qv: v },
        };
      }
      let x, y;
      do { x = r.step(-1.2, 1.2, 0.1); y = r.step(-1.2, 1.2, 0.1); } while (x * x + y * y < 0.3);
      const w = [x * x - y * y, 2 * x * y];
      return {
        q: [`$F(x,y) = (x^2 - y^2,\\ 2xy)$ has $\\det DF \\ne 0$ at $p = ${pt(x, y)}$, so it is invertible near $p$. Which other point has the same image $F(p) = ${pt(w[0], w[1])}$?`, `$F(x,y) = (x^2 - y^2,\\ 2xy)$ は $p = ${pt(x, y)}$ で $\\det DF \\ne 0$ なので、$p$ の近くで可逆です。同じ像 $F(p) = ${pt(w[0], w[1])}$ をもつもう一つの点はどれですか。`],
        a: { type: 'tuple', v: [-x, -y], labels: ['$x$', '$y$'], tol: 0.0015 },
        hint: ['$F$ is $z \\mapsto z^2$; which other $z$ has the same square?', '$F$ は $z \\mapsto z^2$ です。同じ 2 乗をもつ $z$ はほかにどれですか。'],
        sol: [['$F(-x,-y) = (x^2 - y^2,\\ 2xy) = F(x,y)$.', '$F(-x,-y) = (x^2 - y^2,\\ 2xy) = F(x,y)$ です。'], [`So $${pt(-x, -y)}$. The theorem gives a local inverse near each of the two points, but no global inverse: local invertibility everywhere off the origin does not make the map one to one.`, `したがって $${pt(-x, -y)}$ です。定理は二つの点それぞれの近くで局所逆写像を与えますが、大域的な逆写像はありません。原点以外のどこでも局所的に可逆でも、写像が一対一になるわけではありません。`]],
        set: { map: 1, px: x, py: y },
      };
    },
  ];
})();
