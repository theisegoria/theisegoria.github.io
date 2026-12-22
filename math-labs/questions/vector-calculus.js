'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, terms } = P.util;
  const tx = String.raw, PI = Math.PI;
  const r2 = (x) => Math.round(x * 20) / 20;          // a value on a 0.05 step
  const par = (x) => (x < 0 ? `(${n(x)})` : n(x));    // a number safe to follow an operator
  // the swirling source of the experiment: F = g (x - y, x + y), g = exp(-r^2/4); div = curl = g (2 - r^2/2)
  const swirl = (x, y) => Math.exp(-(x * x + y * y) / 4) * (2 - (x * x + y * y) / 2);

  /* ---------------- vcalc-local ---------------- */
  Q['vcalc-local'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.nz(-4, 4), b = r.nz(-4, 4), c = r.nz(-4, 4), d = r.nz(-4, 4), which = r.int(0, 1), Pt = terms([[a, 'x'], [b, 'y']]), Qt = terms([[c, 'x'], [d, 'y']]), ans = which ? c - b : a + d;
        return {
          q: [`For the field $\\mathbf F = (${Pt},\\ ${Qt})$, what is ${which ? 'the curl $\\nabla\\times\\mathbf F = Q_x - P_y$' : 'the divergence $\\nabla\\cdot\\mathbf F = P_x + Q_y$'}?`, `場 $\\mathbf F = (${Pt},\\ ${Qt})$ について、${which ? '回転 $\\nabla\\times\\mathbf F = Q_x - P_y$' : '発散 $\\nabla\\cdot\\mathbf F = P_x + Q_y$'} はいくらですか。`],
          a: { type: 'int', v: ans },
          hint: [which ? 'Differentiate the second component in $x$ and the first in $y$, then subtract.' : 'Differentiate the first component in $x$ and the second in $y$, then add.', which ? '第 2 成分を $x$ で、第 1 成分を $y$ で微分して引きます。' : '第 1 成分を $x$ で、第 2 成分を $y$ で微分して足します。'],
          sol: [[which ? `$Q_x = ${c}$ and $P_y = ${b}$, so $\\nabla\\times\\mathbf F = ${c} - ${par(b)} = ${ans}$.` : `$P_x = ${a}$ and $Q_y = ${d}$, so $\\nabla\\cdot\\mathbf F = ${a} + ${par(d)} = ${ans}$.`, which ? `$Q_x = ${c}$、$P_y = ${b}$ なので $\\nabla\\times\\mathbf F = ${c} - ${par(b)} = ${ans}$ です。` : `$P_x = ${a}$、$Q_y = ${d}$ なので $\\nabla\\cdot\\mathbf F = ${a} + ${par(d)} = ${ans}$ です。`],
            [which ? `A linear field has the same curl everywhere: a paddle wheel turns at $${n(ans / 2)}$ rad per unit time wherever it is put.` : `A linear field has the same divergence everywhere: every small square ${ans > 0 ? 'gains' : ans < 0 ? 'loses' : 'keeps'} area at the same rate.`, which ? '線形な場の回転はどこでも同じです。水車はどこに置いても単位時間あたり $' + n(ans / 2) + '$ rad で回ります。' : `線形な場の発散はどこでも同じです。どの小さな正方形も同じ割合で面積が${ans > 0 ? '増え' : ans < 0 ? '減り' : '変わらず'}ます。`]],
        };
      }
      if (form === 1) {
        const a = r.nz(-3, 3), b = r.nz(-3, 3), c = r.nz(-3, 3), x0 = r.int(-2, 2), y0 = r.nz(-2, 2), ft = terms([[a, 'x^2'], [b, 'xy'], [c, 'y^2']]), g = [2 * a * x0 + b * y0, b * x0 + 2 * c * y0];
        return {
          q: [`Find the gradient $\\nabla f$ of $f(x, y) = ${ft}$ at the point $(${x0}, ${y0})$.`, `$f(x, y) = ${ft}$ の点 $(${x0}, ${y0})$ での勾配 $\\nabla f$ を求めてください。`],
          a: { type: 'tuple', v: g, labels: ['$f_x$', '$f_y$'] },
          hint: ['$\\nabla f = (f_x, f_y)$: differentiate in each variable with the other held fixed.', '$\\nabla f = (f_x, f_y)$ です。もう一方の変数を固定して、それぞれの変数で微分します。'],
          sol: [[`$f_x = ${terms([[2 * a, 'x'], [b, 'y']])}$ and $f_y = ${terms([[b, 'x'], [2 * c, 'y']])}$.`, `$f_x = ${terms([[2 * a, 'x'], [b, 'y']])}$、$f_y = ${terms([[b, 'x'], [2 * c, 'y']])}$ です。`],
            [`At $(${x0}, ${y0})$: $\\nabla f = (${g[0]},\\ ${g[1]})$, the direction of steepest ascent, perpendicular to the level curve through the point.`, `$(${x0}, ${y0})$ では $\\nabla f = (${g[0]},\\ ${g[1]})$ で、最も急に上る向きであり、その点を通る等高線に垂直です。`]],
        };
      }
      const x0 = r2(r.step(-2.5, 2.5, 0.05)), y0 = r2(r.step(-2.5, 2.5, 0.05)), v = 2 * Math.sin(x0) * Math.sin(y0);
      return {
        q: [`For the cellular flow $\\mathbf F = (\\sin x\\cos y,\\ -\\cos x\\sin y)$, what is the curl at $(${n(x0)}, ${n(y0)})$? Three decimals.`, `セル状の流れ $\\mathbf F = (\\sin x\\cos y,\\ -\\cos x\\sin y)$ の、点 $(${n(x0)}, ${n(y0)})$ での回転はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.0015 },
        hint: ['$Q_x = \\sin x\\sin y$ and $P_y = -\\sin x\\sin y$.', '$Q_x = \\sin x\\sin y$、$P_y = -\\sin x\\sin y$ です。'],
        sol: [['$\\nabla\\times\\mathbf F = Q_x - P_y = 2\\sin x\\sin y$.', '$\\nabla\\times\\mathbf F = Q_x - P_y = 2\\sin x\\sin y$ です。'],
          [`At the point, $2\\sin(${n(x0)})\\sin(${n(y0)}) = ${n(v, 3)}$: ${v > 0 ? 'a paddle wheel there turns anticlockwise' : v < 0 ? 'a paddle wheel there turns clockwise' : 'a paddle wheel there does not turn'}.`, `この点では $2\\sin(${n(x0)})\\sin(${n(y0)}) = ${n(v, 3)}$ で、そこに置いた水車は${v > 0 ? '反時計回りに回ります' : v < 0 ? '時計回りに回ります' : '回りません'}。`]],
        set: { field: 1, show: 1, px: x0, py: y0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.nz(-3, 3), b = r.nz(-3, 3), c = r.nz(-3, 3), d = r.nz(-2, 2), x0 = r.nz(-2, 2), y0 = r.nz(-2, 2);
        const Pt = terms([[a, 'x^2y'], [b, 'y^2']]), Qt = terms([[c, 'xy'], [d, 'x^3']]);
        const dv = 2 * a * x0 * y0 + c * x0, cu = c * y0 + 3 * d * x0 * x0 - a * x0 * x0 - 2 * b * y0;
        return {
          q: [`For $\\mathbf F = (${Pt},\\ ${Qt})$, find the divergence and the curl at $(${x0}, ${y0})$.`, `$\\mathbf F = (${Pt},\\ ${Qt})$ について、点 $(${x0}, ${y0})$ での発散と回転を求めてください。`],
          a: { type: 'tuple', v: [dv, cu], labels: ['$\\nabla\\cdot\\mathbf F$', '$\\nabla\\times\\mathbf F$'] },
          hint: ['Four partial derivatives: $P_x$, $Q_y$ for the divergence, $Q_x$, $P_y$ for the curl.', '偏微分を四つ求めます。発散には $P_x$ と $Q_y$、回転には $Q_x$ と $P_y$ を使います。'],
          sol: [[`$P_x = ${terms([[2 * a, 'xy']])}$, $P_y = ${terms([[a, 'x^2'], [2 * b, 'y']])}$, $Q_x = ${terms([[c, 'y'], [3 * d, 'x^2']])}$, $Q_y = ${terms([[c, 'x']])}$.`, `$P_x = ${terms([[2 * a, 'xy']])}$、$P_y = ${terms([[a, 'x^2'], [2 * b, 'y']])}$、$Q_x = ${terms([[c, 'y'], [3 * d, 'x^2']])}$、$Q_y = ${terms([[c, 'x']])}$ です。`],
            [`At $(${x0}, ${y0})$: $\\nabla\\cdot\\mathbf F = ${2 * a * x0 * y0} + ${par(c * x0)} = ${dv}$.`, `$(${x0}, ${y0})$ で $\\nabla\\cdot\\mathbf F = ${2 * a * x0 * y0} + ${par(c * x0)} = ${dv}$ です。`],
            [`$\\nabla\\times\\mathbf F = ${c * y0 + 3 * d * x0 * x0} - ${par(a * x0 * x0 + 2 * b * y0)} = ${cu}$: the point is ${dv > 0 ? 'a source' : dv < 0 ? 'a sink' : 'neither a source nor a sink'} and the flow there ${cu > 0 ? 'turns anticlockwise' : cu < 0 ? 'turns clockwise' : 'does not turn'}.`, `$\\nabla\\times\\mathbf F = ${c * y0 + 3 * d * x0 * x0} - ${par(a * x0 * x0 + 2 * b * y0)} = ${cu}$ です。この点は${dv > 0 ? 'わき出し' : dv < 0 ? '吸い込み' : 'わき出しでも吸い込みでもなく'}${dv !== 0 ? 'で' : ''}、流れは${cu > 0 ? '反時計回りに回っています' : cu < 0 ? '時計回りに回っています' : '回っていません'}。`]],
        };
      }
      if (form === 1) {
        let x0, y0; do { x0 = r2(r.step(-2.5, 2.5, 0.05)); y0 = r2(r.step(-2.5, 2.5, 0.05)); } while (Math.abs(swirl(x0, y0)) < 0.05);
        const h = 0.2, dv = swirl(x0, y0), est = dv * h * h, rr = x0 * x0 + y0 * y0;
        return {
          q: [`In the swirling source $\\mathbf F = e^{-r^2/4}(x - y,\\ x + y)$, whose divergence is $e^{-r^2/4}(2 - r^2/2)$, use the divergence to estimate the net outflow per unit time from a square of side $h = 0.2$ centered at $(${n(x0)}, ${n(y0)})$. Four decimals.`, `渦を巻くわき出し $\\mathbf F = e^{-r^2/4}(x - y,\\ x + y)$ の発散は $e^{-r^2/4}(2 - r^2/2)$ です。発散を使って、$(${n(x0)}, ${n(y0)})$ を中心とする一辺 $h = 0.2$ の正方形からの単位時間あたりの正味の流出を見積もってください。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: est, tol: 0.0003 },
          hint: ['Divergence is outflow per unit area, so outflow is about divergence times area.', '発散は単位面積あたりの流出なので、流出はおよそ発散と面積の積です。'],
          sol: [[`$r^2 = ${n(rr, 4)}$, so $\\nabla\\cdot\\mathbf F = e^{-${n(rr / 4, 4)}}(2 - ${n(rr / 2, 4)}) = ${n(dv, 4)}$.`, `$r^2 = ${n(rr, 4)}$ なので $\\nabla\\cdot\\mathbf F = e^{-${n(rr / 4, 4)}}(2 - ${n(rr / 2, 4)}) = ${n(dv, 4)}$ です。`],
            [`Outflow $\\approx ${n(dv, 4)} \\times 0.2^2 = ${n(est, 4)}$; the error is of order $h^4$, because the box average of the divergence differs from its center value by order $h^2$.`, `流出 $\\approx ${n(dv, 4)} \\times 0.2^2 = ${n(est, 4)}$ です。正方形での発散の平均は中心での値と $h^2$ 程度しか違わないので、誤差は $h^4$ 程度です。`]],
          set: { field: 0, show: 0, px: x0, py: y0, h: 0.2 },
        };
      }
      let y0; do { y0 = r2(r.step(-2.8, 2.8, 0.05)); } while (Math.abs(Math.cos(y0)) < 0.05);
      const x0 = r2(r.step(-2, 2, 0.05)), w = -Math.cos(y0) / 2;
      return {
        q: [`A small paddle wheel sits at $(${n(x0)}, ${n(y0)})$ in the shear flow $\\mathbf F = (\\sin y,\\ 0)$. What is its angular velocity, positive anticlockwise? Three decimals.`, `ずれの流れ $\\mathbf F = (\\sin y,\\ 0)$ の中の点 $(${n(x0)}, ${n(y0)})$ に小さな水車があります。その角速度はいくらですか。反時計回りを正とし、小数第 3 位まで答えてください。`],
        a: { type: 'num', v: w, tol: 0.0015 },
        hint: ['A small paddle wheel turns at half the curl.', '小さな水車は回転の半分の角速度で回ります。'],
        sol: [['$\\nabla\\times\\mathbf F = Q_x - P_y = 0 - \\cos y = -\\cos y$.', '$\\nabla\\times\\mathbf F = Q_x - P_y = 0 - \\cos y = -\\cos y$ です。'],
          [`$\\omega = -\\tfrac12\\cos(${n(y0)}) = ${n(w, 3)}$: the flow is ${Math.cos(y0) > 0 ? 'faster above the wheel than below, so it turns clockwise' : 'faster below the wheel than above, so it turns anticlockwise'}, although every streamline is straight.`, `$\\omega = -\\tfrac12\\cos(${n(y0)}) = ${n(w, 3)}$ です。流線はすべてまっすぐですが、流れは${Math.cos(y0) > 0 ? '水車の上側のほうが速いので、時計回りに回ります' : '水車の下側のほうが速いので、反時計回りに回ります'}。`]],
        set: { field: 2, show: 1, px: x0, py: y0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const t = r.int(0, 2), which = r.int(0, 1);
        let Pt, Qt, ans, ansT, steps;
        if (t === 0) { const a = r.nz(-3, 3), b = r.nz(-3, 3); Pt = terms([[a, 'x^2y']]); Qt = terms([[b, 'xy^3']]); ans = which ? `${b}*y^3 - (${a})*x^2` : `2*(${a})*x*y + 3*(${b})*x*y^2`; ansT = which ? terms([[b, 'y^3'], [-a, 'x^2']]) : terms([[2 * a, 'xy'], [3 * b, 'xy^2']]); steps = which ? [`$Q_x = ${terms([[b, 'y^3']])}$`, `$P_y = ${terms([[a, 'x^2']])}$`] : [`$P_x = ${terms([[2 * a, 'xy']])}$`, `$Q_y = ${terms([[3 * b, 'xy^2']])}$`]; }
        else if (t === 1) { const a = r.pick([-3, -2, 2, 3]); Pt = `e^{${a}x}\\cos y`; Qt = `e^{${a}x}\\sin y`; ans = which ? `${a + 1}*exp(${a}*x)*sin(y)` : `${a + 1}*exp(${a}*x)*cos(y)`; ansT = `${a + 1 === 1 ? '' : a + 1 === -1 ? '-' : a + 1}e^{${a}x}${which ? '\\sin y' : '\\cos y'}`; steps = which ? [`$Q_x = ${a}e^{${a}x}\\sin y$`, `$P_y = -e^{${a}x}\\sin y$`] : [`$P_x = ${a}e^{${a}x}\\cos y$`, `$Q_y = e^{${a}x}\\cos y$`]; }
        else { const a = r.int(2, 3), b = r.int(2, 3); Pt = `y\\sin ${a}x`; Qt = `x\\cos ${b}y`; ans = which ? `cos(${b}*y) - sin(${a}*x)` : `${a}*y*cos(${a}*x) - ${b}*x*sin(${b}*y)`; ansT = which ? `\\cos ${b}y - \\sin ${a}x` : `${a}y\\cos ${a}x - ${b}x\\sin ${b}y`; steps = which ? [`$Q_x = \\cos ${b}y$`, `$P_y = \\sin ${a}x$`] : [`$P_x = ${a}y\\cos ${a}x$`, `$Q_y = -${b}x\\sin ${b}y$`]; }
        return {
          q: [`Write ${which ? 'the curl $\\nabla\\times\\mathbf F$' : 'the divergence $\\nabla\\cdot\\mathbf F$'} of $\\mathbf F = (${Pt},\\ ${Qt})$ as a function of $x$ and $y$.`, `$\\mathbf F = (${Pt},\\ ${Qt})$ の${which ? '回転 $\\nabla\\times\\mathbf F$' : '発散 $\\nabla\\cdot\\mathbf F$'}を $x$ と $y$ の関数として書いてください。`],
          a: { type: 'expr', v: ans, vars: ['x', 'y'], lhs: [which ? '$\\nabla\\times\\mathbf F =$' : '$\\nabla\\cdot\\mathbf F =$', which ? '$\\nabla\\times\\mathbf F =$' : '$\\nabla\\cdot\\mathbf F =$'] },
          hint: [which ? '$\\nabla\\times\\mathbf F = Q_x - P_y$.' : '$\\nabla\\cdot\\mathbf F = P_x + Q_y$.', which ? '$\\nabla\\times\\mathbf F = Q_x - P_y$ です。' : '$\\nabla\\cdot\\mathbf F = P_x + Q_y$ です。'],
          sol: [[`${steps[0]} and ${steps[1]}.`, `${steps[0]}、${steps[1]} です。`], [`So ${which ? '$\\nabla\\times\\mathbf F' : '$\\nabla\\cdot\\mathbf F'} = ${ansT}$, a function whose sign map is the background of the figure for this field.`, `したがって ${which ? '$\\nabla\\times\\mathbf F' : '$\\nabla\\cdot\\mathbf F'} = ${ansT}$ です。この関数の符号の分布が、この場の図の背景になります。`]],
        };
      }
      if (form === 1) {
        const a = r.nz(-3, 3), b = r.nz(-4, 4), c = r.nz(-3, 3), Pt = terms([[2 * a, 'xy'], [b, '']]), Qt = terms([[a, 'x^2'], [2 * c, 'y']]);
        return {
          q: [`The field $\\mathbf F = (${Pt},\\ ${Qt})$ has zero curl. Find a potential $\\varphi(x, y)$ with $\\nabla\\varphi = \\mathbf F$.`, `場 $\\mathbf F = (${Pt},\\ ${Qt})$ の回転は 0 です。$\\nabla\\varphi = \\mathbf F$ となるポテンシャル $\\varphi(x, y)$ を一つ求めてください。`],
          a: { type: 'expr', v: `${a}*x^2*y + (${b})*x + (${c})*y^2`, vars: ['x', 'y'], const: true, lhs: ['$\\varphi =$', '$\\varphi =$'] },
          hint: ['Integrate the first component in $x$, then fix the function of $y$ alone using the second component.', '第 1 成分を $x$ で積分し、残る $y$ だけの関数を第 2 成分から決めます。'],
          sol: [[`$\\int(${Pt})\\,dx = ${terms([[a, 'x^2y'], [b, 'x']])} + g(y)$.`, `$\\int(${Pt})\\,dx = ${terms([[a, 'x^2y'], [b, 'x']])} + g(y)$ です。`],
            [`Its $y$ derivative is $${terms([[a, 'x^2']])} + g'(y)$, which must equal $${Qt}$, so $g'(y) = ${terms([[2 * c, 'y']])}$ and $g = ${terms([[c, 'y^2']])}$.`, `その $y$ 微分は $${terms([[a, 'x^2']])} + g'(y)$ で、これが $${Qt}$ に等しいので $g'(y) = ${terms([[2 * c, 'y']])}$、$g = ${terms([[c, 'y^2']])}$ です。`],
            [`$\\varphi = ${terms([[a, 'x^2y'], [b, 'x'], [c, 'y^2']])}$, up to a constant: $\\mathbf F$ is a gradient field, so its line integral depends only on the end points.`, `$\\varphi = ${terms([[a, 'x^2y'], [b, 'x'], [c, 'y^2']])}$（定数の差を除く）です。$\\mathbf F$ は勾配場なので、その線積分は端点だけで決まります。`]],
        };
      }
      const a = r.nz(-3, 3), b = r.nz(-3, 3);
      let c, d; do { c = r.nz(-3, 3); d = r.int(-3, 3); } while (c === b || a + d === 0);
      const dv = a + d, cu = c - b, idx = (dv > 0 ? 0 : 2) + (cu > 0 ? 0 : 1);
      const opts = [['A source, turning anticlockwise', 'わき出しで、反時計回り'], ['A source, turning clockwise', 'わき出しで、時計回り'], ['A sink, turning anticlockwise', '吸い込みで、反時計回り'], ['A sink, turning clockwise', '吸い込みで、時計回り']];
      const Pt = terms([[a, 'x'], [b, 'y']]), Qt = terms([[c, 'x'], [d, 'y']]);
      return {
        q: [`Classify the flow $\\mathbf F = (${Pt},\\ ${Qt})$ near the origin: does a small square of fluid grow or shrink, and which way does a paddle wheel turn?`, `原点の近くの流れ $\\mathbf F = (${Pt},\\ ${Qt})$ を分類してください。流体の小さな正方形は広がりますか、縮みますか。水車はどちら向きに回りますか。`],
        a: { type: 'choice', opts, v: idx, fixed: true },
        hint: ['The sign of the divergence decides source or sink, the sign of the curl the sense of turning.', '発散の符号がわき出しか吸い込みかを、回転の符号が回る向きを決めます。'],
        sol: [[`$\\nabla\\cdot\\mathbf F = ${a} + ${par(d)} = ${dv}$, so a small square ${dv > 0 ? 'grows: a source' : 'shrinks: a sink'}.`, `$\\nabla\\cdot\\mathbf F = ${a} + ${par(d)} = ${dv}$ なので、小さな正方形は${dv > 0 ? '広がります。わき出しです' : '縮みます。吸い込みです'}。`],
          [`$\\nabla\\times\\mathbf F = ${c} - ${par(b)} = ${cu}$, so the paddle wheel turns ${cu > 0 ? 'anticlockwise' : 'clockwise'} at $${n(Math.abs(cu) / 2)}$ rad per unit time. The two numbers are independent: one measures spreading, the other spin.`, `$\\nabla\\times\\mathbf F = ${c} - ${par(b)} = ${cu}$ なので、水車は単位時間あたり $${n(Math.abs(cu) / 2)}$ rad で${cu > 0 ? '反時計回り' : '時計回り'}に回ります。二つの数は独立で、一方は広がりを、もう一方は回転を測ります。`]],
      };
    },
  ];

  /* ---------------- vcalc-green ---------------- */
  const pis = (c, rest = '') => (c === 1 ? `${rest}\\pi` : c === -1 ? `-${rest}\\pi` : `${n(c)}${rest}\\pi`);   // c pi as TeX
  Q['vcalc-green'] = [
    (r) => {
      const form = r.int(0, 2), R = r.pick([0.5, 1, 1.5, 2, 2.5, 3]);
      if (form === 0) {
        const k = r.nz(-3, 3), v = 2 * k * PI * R * R;
        return {
          q: [`Find the circulation $\\oint\\mathbf F\\cdot d\\mathbf r$ of $\\mathbf F = (${terms([[-k, 'y']])},\\ ${terms([[k, 'x']])})$ anticlockwise round the circle of radius $${n(R)}$ about the origin.`, `$\\mathbf F = (${terms([[-k, 'y']])},\\ ${terms([[k, 'x']])})$ の、原点を中心とする半径 $${n(R)}$ の円を反時計回りに一周する循環 $\\oint\\mathbf F\\cdot d\\mathbf r$ を求めてください。`],
          a: { type: 'num', v, show: pis(2 * k * R * R) },
          hint: ['Green: the circulation is the curl times the area, since the curl is constant.', 'グリーンの定理を使います。回転が一定なので、循環は回転と面積の積です。'],
          sol: [[`$\\nabla\\times\\mathbf F = Q_x - P_y = ${k} - ${par(-k)} = ${2 * k}$.`, `$\\nabla\\times\\mathbf F = Q_x - P_y = ${k} - ${par(-k)} = ${2 * k}$ です。`], [`Circulation $= ${2 * k}\\times\\pi(${n(R)})^2 = ${pis(2 * k * R * R)} \\approx ${n(v, 3)}$; directly, $\\mathbf F\\cdot\\mathbf T = ${n(k * R)}$ all the way round a circumference of $${pis(2 * R)}$.`, `循環 $= ${2 * k}\\times\\pi(${n(R)})^2 = ${pis(2 * k * R * R)} \\approx ${n(v, 3)}$ です。直接計算しても、周の長さ $${pis(2 * R)}$ の全体で $\\mathbf F\\cdot\\mathbf T = ${n(k * R)}$ です。`]],
        };
      }
      if (form === 1) {
        const sq = r.int(0, 1), A = sq ? R * R : PI * R * R;
        return {
          q: [`Evaluate $\\tfrac12\\oint(x\\,dy - y\\,dx)$ anticlockwise round ${sq ? `the boundary of a square of side $${n(R)}$` : `a circle of radius $${n(R)}$`}.`, `${sq ? `一辺 $${n(R)}$ の正方形の周` : `半径 $${n(R)}$ の円`}を反時計回りに一周して $\\tfrac12\\oint(x\\,dy - y\\,dx)$ を計算してください。`],
          a: { type: 'num', v: A, show: sq ? n(R * R) : pis(R * R) },
          hint: ['This is the circulation of $\\tfrac12(-y, x)$, whose curl is $1$.', 'これは $\\tfrac12(-y, x)$ の循環で、その回転は $1$ です。'],
          sol: [['For $\\mathbf F = \\tfrac12(-y, x)$, $Q_x - P_y = \\tfrac12 + \\tfrac12 = 1$.', '$\\mathbf F = \\tfrac12(-y, x)$ では $Q_x - P_y = \\tfrac12 + \\tfrac12 = 1$ です。'], [`By Green's theorem the integral is the area, $${sq ? n(R * R) : pis(R * R)}$: this is how a planimeter measures area by running round the boundary.`, `グリーンの定理により、積分は面積 $${sq ? n(R * R) : pis(R * R)}$ です。プラニメーターは、境界をなぞるだけでこうして面積を測ります。`]],
        };
      }
      const k = r.nz(-3, 3), sq = r.int(0, 1), A = sq ? R * R : PI * R * R, v = 2 * k * A;
      return {
        q: [`Find the outward flux $\\oint\\mathbf F\\cdot\\mathbf n\\,ds$ of $\\mathbf F = (${terms([[k, 'x']])},\\ ${terms([[k, 'y']])})$ through ${sq ? `a square of side $${n(R)}$` : `a circle of radius $${n(R)}$`}.`, `$\\mathbf F = (${terms([[k, 'x']])},\\ ${terms([[k, 'y']])})$ の、${sq ? `一辺 $${n(R)}$ の正方形` : `半径 $${n(R)}$ の円`}を通る外向きの流束 $\\oint\\mathbf F\\cdot\\mathbf n\\,ds$ を求めてください。`],
        a: { type: 'num', v, show: sq ? n(v) : pis(2 * k * R * R) },
        hint: ['Flux form of Green: the outward flux is the integral of the divergence.', 'グリーンの定理の流束形を使います。外向きの流束は発散の積分です。'],
        sol: [[`$\\nabla\\cdot\\mathbf F = ${k} + ${par(k)} = ${2 * k}$, constant.`, `$\\nabla\\cdot\\mathbf F = ${k} + ${par(k)} = ${2 * k}$ で一定です。`], [`Flux $= ${2 * k}\\times${sq ? n(R * R) : pis(R * R)} = ${sq ? n(v) : pis(2 * k * R * R)}$: the field ${k > 0 ? 'spreads out' : 'converges'} everywhere, so ${k > 0 ? 'more leaves than enters' : 'more enters than leaves'}.`, `流束 $= ${2 * k}\\times${sq ? n(R * R) : pis(R * R)} = ${sq ? n(v) : pis(2 * k * R * R)}$ です。場はどこでも${k > 0 ? '広がっているので、出ていく量が入る量より多くなります' : '集まっているので、入る量が出ていく量より多くなります'}。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.int(-3, 3), b = r.nz(-3, 3), c = r.nz(-3, 3), d = r.int(-3, 3), flux = r.int(0, 1), sq = r.int(0, 1), R = r.pick([1, 1.5, 2, 3]);
        const A = sq ? R * R : PI * R * R, k = flux ? a + d : c - b, v = k * A, Pt = terms([[a, 'x'], [b, 'y']]), Qt = terms([[c, 'x'], [d, 'y']]);
        return {
          q: [`Find the ${flux ? 'outward flux' : 'anticlockwise circulation'} of $\\mathbf F = (${Pt},\\ ${Qt})$ ${flux ? 'through' : 'round'} ${sq ? `a square of side $${n(R)}$` : `the circle of radius $${n(R)}$`} centered at the origin.`, `$\\mathbf F = (${Pt},\\ ${Qt})$ の、原点を中心とする${sq ? `一辺 $${n(R)}$ の正方形` : `半径 $${n(R)}$ の円`}${flux ? 'を通る外向きの流束' : 'を反時計回りに一周する循環'}を求めてください。`],
          a: { type: 'num', v, tol: Math.abs(v) < 1e-9 ? 0.001 : undefined, show: sq ? n(v) : k === 0 ? '0' : pis(k * R * R) },
          hint: [flux ? 'Only the divergence $P_x + Q_y$ matters.' : 'Only the curl $Q_x - P_y$ matters.', flux ? '効くのは発散 $P_x + Q_y$ だけです。' : '効くのは回転 $Q_x - P_y$ だけです。'],
          sol: [[flux ? `$\\nabla\\cdot\\mathbf F = ${a} + ${par(d)} = ${k}$.` : `$\\nabla\\times\\mathbf F = ${c} - ${par(b)} = ${k}$.`, flux ? `$\\nabla\\cdot\\mathbf F = ${a} + ${par(d)} = ${k}$ です。` : `$\\nabla\\times\\mathbf F = ${c} - ${par(b)} = ${k}$ です。`],
            [`The area is $${sq ? n(R * R) : pis(R * R)}$, so the answer is $${sq ? n(v) : k === 0 ? '0' : pis(k * R * R)}$. The ${flux ? 'curl' : 'divergence'} of this field, $${flux ? c - b : a + d}$, plays no part.`, `面積は $${sq ? n(R * R) : pis(R * R)}$ なので、答えは $${sq ? n(v) : k === 0 ? '0' : pis(k * R * R)}$ です。この場の${flux ? '回転' : '発散'} $${flux ? c - b : a + d}$ は関係しません。`]],
        };
      }
      if (form === 1) {
        const k = r.nz(-3, 3), R = r.pick([0.5, 1, 1.5, 2]), flux = r.int(0, 1), v = (3 * k * PI * R ** 4) / 2;
        const Ft = flux ? `(${terms([[k, 'x^3']])},\\ ${terms([[k, 'y^3']])})` : `(${terms([[-k, 'y^3']])},\\ ${terms([[k, 'x^3']])})`;
        return {
          q: [`Find the ${flux ? 'outward flux' : 'anticlockwise circulation'} of $\\mathbf F = ${Ft}$ ${flux ? 'through' : 'round'} the circle of radius $${n(R)}$ about the origin.`, `$\\mathbf F = ${Ft}$ の、原点を中心とする半径 $${n(R)}$ の円${flux ? 'を通る外向きの流束' : 'を反時計回りに一周する循環'}を求めてください。`],
          a: { type: 'num', v, show: `${n(3 * k * R ** 4 / 2)}\\pi` },
          hint: ['Turn it into a double integral and use polar coordinates: $x^2 + y^2 = r^2$, $dA = r\\,dr\\,d\\theta$.', '二重積分に直し、極座標を使います。$x^2 + y^2 = r^2$、$dA = r\\,dr\\,d\\theta$ です。'],
          sol: [[`The ${flux ? 'divergence' : 'curl'} is $${n(3 * k)}(x^2 + y^2) = ${n(3 * k)}r^2$.`, `${flux ? '発散' : '回転'}は $${n(3 * k)}(x^2 + y^2) = ${n(3 * k)}r^2$ です。`],
            [`$\\int_0^{2\\pi}\\!\\int_0^{${n(R)}} ${n(3 * k)}r^2\\,r\\,dr\\,d\\theta = 2\\pi\\cdot ${n(3 * k)}\\cdot\\frac{${n(R)}^4}{4} = ${n(3 * k * R ** 4 / 2)}\\pi \\approx ${n(v, 3)}$.`, `$\\int_0^{2\\pi}\\!\\int_0^{${n(R)}} ${n(3 * k)}r^2\\,r\\,dr\\,d\\theta = 2\\pi\\cdot ${n(3 * k)}\\cdot\\frac{${n(R)}^4}{4} = ${n(3 * k * R ** 4 / 2)}\\pi \\approx ${n(v, 3)}$ です。`],
            [`It grows like $R^4$, not $R^2$, because the ${flux ? 'divergence' : 'curl'} is zero at the center and grows outward: the ratio to the area tends to $0$, the value at the center.`, `$R^2$ ではなく $R^4$ に比例して増えます。${flux ? '発散' : '回転'}は中心で 0 で、外に向かって大きくなるからです。面積との比は中心での値 $0$ に近づきます。`]],
        };
      }
      const xs = [[0, PI / 2], [0, PI], [PI / 2, PI], [-PI / 2, PI / 2]], names = [['0', '\\pi/2'], ['0', '\\pi'], ['\\pi/2', '\\pi'], ['-\\pi/2', '\\pi/2']];
      const i = r.int(0, 3), j = r.int(0, 3), v = 2 * (Math.cos(xs[i][0]) - Math.cos(xs[i][1])) * (Math.cos(xs[j][0]) - Math.cos(xs[j][1]));
      const cx = (Math.cos(xs[i][0]) - Math.cos(xs[i][1])), cy = (Math.cos(xs[j][0]) - Math.cos(xs[j][1]));
      return {
        q: [`Find the anticlockwise circulation of the cellular flow $\\mathbf F = (\\sin x\\cos y,\\ -\\cos x\\sin y)$ round the rectangle $${names[i][0]}\\le x\\le ${names[i][1]}$, $${names[j][0]}\\le y\\le ${names[j][1]}$.`, `セル状の流れ $\\mathbf F = (\\sin x\\cos y,\\ -\\cos x\\sin y)$ の、長方形 $${names[i][0]}\\le x\\le ${names[i][1]}$、$${names[j][0]}\\le y\\le ${names[j][1]}$ を反時計回りに一周する循環を求めてください。`],
        a: { type: 'num', v, tol: 0.001 },
        hint: ['The curl is $2\\sin x\\sin y$, and the double integral splits into an $x$ integral times a $y$ integral.', '回転は $2\\sin x\\sin y$ で、二重積分は $x$ の積分と $y$ の積分の積に分かれます。'],
        sol: [[`By Green, circulation $= \\iint 2\\sin x\\sin y\\,dA = 2\\int\\sin x\\,dx\\int\\sin y\\,dy$.`, `グリーンの定理により、循環 $= \\iint 2\\sin x\\sin y\\,dA = 2\\int\\sin x\\,dx\\int\\sin y\\,dy$ です。`],
          [`$\\int_{${names[i][0]}}^{${names[i][1]}}\\sin x\\,dx = ${n(cx)}$ and $\\int_{${names[j][0]}}^{${names[j][1]}}\\sin y\\,dy = ${n(cy)}$.`, `$\\int_{${names[i][0]}}^{${names[i][1]}}\\sin x\\,dx = ${n(cx)}$、$\\int_{${names[j][0]}}^{${names[j][1]}}\\sin y\\,dy = ${n(cy)}$ です。`],
          [`Circulation $= 2\\times${par(cx)}\\times${par(cy)} = ${n(v)}$${v === 0 ? ': the cells inside turn opposite ways and cancel' : ''}.`, `循環 $= 2\\times${par(cx)}\\times${par(cy)} = ${n(v)}$ です${v === 0 ? '。内部のセルが逆向きに回って打ち消し合います' : ''}。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const R = r.pick([0.5, 0.8, 1, 1.2, 1.5]); let a, b, d;
        do { a = r2(r.step(-2, 2, 0.05)); b = r2(r.step(-2, 2, 0.05)); d = Math.hypot(a, b); } while (Math.abs(d - R) < 0.2);
        const inside = d < R, v = inside ? 2 * PI : 0;
        return {
          q: [`For the point vortex $\\mathbf F = (-y,\\ x)/(x^2 + y^2)$, find the anticlockwise circulation round the circle of radius $${n(R)}$ centered at $(${n(a)}, ${n(b)})$.`, `点渦 $\\mathbf F = (-y,\\ x)/(x^2 + y^2)$ について、$(${n(a)}, ${n(b)})$ を中心とする半径 $${n(R)}$ の円を反時計回りに一周する循環を求めてください。`],
          a: { type: 'num', v, tol: 0.002, show: inside ? '2\\pi' : '0' },
          hint: ['The curl is $0$ wherever the field is defined. What matters is whether the loop goes round the origin.', '回転は場が定義される所ではどこでも $0$ です。重要なのは、ループが原点を囲むかどうかです。'],
          sol: [[`The center is at distance $${n(d, 3)}$ from the origin, ${inside ? 'less' : 'more'} than the radius $${n(R)}$, so the origin is ${inside ? 'inside' : 'outside'} the loop.`, `中心と原点の距離は $${n(d, 3)}$ で、半径 $${n(R)}$ より${inside ? '小さい' : '大きい'}ので、原点はループの${inside ? '内側' : '外側'}にあります。`],
            [inside ? `The field is $\\nabla\\theta$, and $\\theta$ increases by $2\\pi$ once round the origin, so the circulation is $2\\pi$. Green's theorem fails here because $\\mathbf F$ is not defined at a point inside the loop.` : 'With no singularity inside, Green applies and the circulation is the integral of a zero curl: $0$.', inside ? '場は $\\nabla\\theta$ で、原点を一周すると $\\theta$ は $2\\pi$ 増えるので、循環は $2\\pi$ です。ループの内側の一点で $\\mathbf F$ が定義されないので、ここではグリーンの定理は成り立ちません。' : '内側に特異点がないのでグリーンの定理が使え、循環は 0 である回転の積分、つまり $0$ です。']],
          set: { field: 4, form: 0, shape: 0, cx: a, cy: b, R },
        };
      }
      if (form === 1) {
        const a = r.nz(-3, 3), k = r.nz(-3, 3);
        return {
          q: [`Write the anticlockwise circulation of $\\mathbf F = (${terms([[-a, 'y'], [1, 'xy^2']])},\\ ${terms([[a, 'x'], [k, 'x^3']])})$ round the circle of radius $R$ about the origin, as a function of $R$.`, `$\\mathbf F = (${terms([[-a, 'y'], [1, 'xy^2']])},\\ ${terms([[a, 'x'], [k, 'x^3']])})$ の、原点を中心とする半径 $R$ の円を反時計回りに一周する循環を、$R$ の関数として書いてください。`],
          a: { type: 'expr', v: `2*(${a})*pi*R^2 + 3*(${k})*pi*R^4/4`, vars: ['R'], dom: { R: [0.3, 2] }, lhs: ['$\\Gamma(R) =$', '$\\Gamma(R) =$'] },
          hint: ['Compute the curl, then integrate over the disc; by symmetry $\\iint xy\\,dA = 0$ and $\\iint x^2\\,dA = \\pi R^4/4$.', '回転を求めて円板上で積分します。対称性から $\\iint xy\\,dA = 0$、$\\iint x^2\\,dA = \\pi R^4/4$ です。'],
          sol: [[`$Q_x - P_y = (${terms([[a, ''], [3 * k, 'x^2']])}) - (${terms([[-a, ''], [2, 'xy']])}) = ${terms([[2 * a, ''], [3 * k, 'x^2'], [-2, 'xy']])}$.`, `$Q_x - P_y = (${terms([[a, ''], [3 * k, 'x^2']])}) - (${terms([[-a, ''], [2, 'xy']])}) = ${terms([[2 * a, ''], [3 * k, 'x^2'], [-2, 'xy']])}$ です。`],
            [`Integrating over the disc: $${2 * a}\\cdot\\pi R^2 + ${par(3 * k)}\\cdot\\frac{\\pi R^4}{4} - 2\\cdot 0$.`, `円板上で積分すると $${2 * a}\\cdot\\pi R^2 + ${par(3 * k)}\\cdot\\frac{\\pi R^4}{4} - 2\\cdot 0$ です。`],
            [`$\\Gamma(R) = ${pis(2 * a, 'R^2')} + ${par(3 * k)}\\pi R^4/4$; divided by $\\pi R^2$ it tends to $${2 * a}$, the curl at the origin, as $R\\to0$.`, `$\\Gamma(R) = ${pis(2 * a, 'R^2')} + ${par(3 * k)}\\pi R^4/4$ です。$\\pi R^2$ で割ると、$R\\to0$ で原点での回転 $${2 * a}$ に近づきます。`]],
        };
      }
      let x0, y0; do { x0 = r2(r.step(-2, 2, 0.05)); y0 = r2(r.step(-2, 2, 0.05)); } while (Math.abs(swirl(x0, y0)) < 0.05);
      const flux = r.int(0, 1), v = swirl(x0, y0), rr = x0 * x0 + y0 * y0;
      return {
        q: [`Loops of one shape shrink down to the point $(${n(x0)}, ${n(y0)})$ in the swirling source $\\mathbf F = e^{-r^2/4}(x - y,\\ x + y)$. What does the ${flux ? 'outward flux' : 'circulation'} divided by the enclosed area tend to? Three decimals.`, `渦を巻くわき出し $\\mathbf F = e^{-r^2/4}(x - y,\\ x + y)$ の中で、同じ形のループを点 $(${n(x0)}, ${n(y0)})$ に縮めていきます。${flux ? '外向きの流束' : '循環'}を囲む面積で割ったものは何に近づきますか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.0015 },
        hint: [flux ? 'The limit is the divergence at the point.' : 'The limit is the curl at the point.', flux ? '極限はその点での発散です。' : '極限はその点での回転です。'],
        sol: [[`${flux ? '$P_x + Q_y$' : '$Q_x - P_y$'} $= e^{-r^2/4}(2 - r^2/2)$ for this field.`, `この場では ${flux ? '$P_x + Q_y$' : '$Q_x - P_y$'} $= e^{-r^2/4}(2 - r^2/2)$ です。`],
          [`With $r^2 = ${n(rr, 4)}$ the limit is $${n(v, 3)}$, whatever the shape of the loops: this limit is the coordinate-free definition of the ${flux ? 'divergence' : 'curl'}.`, `$r^2 = ${n(rr, 4)}$ なので極限は $${n(v, 3)}$ で、ループの形によりません。この極限が座標によらない${flux ? '発散' : '回転'}の定義です。`]],
        set: { field: 0, form: flux, shape: 0, cx: x0, cy: y0, R: 0.2 },
      };
    },
  ];

  /* ---------------- vcalc-gauss ---------------- */
  const SRC = [[-1, 0, 0], [1.1, -0.35, 0]];
  const qv = (r) => r.pick([-2, -1.5, -1, -0.75, -0.5, 0.5, 0.75, 1, 1.5, 2]);
  Q['vcalc-gauss'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const q1 = qv(r), q2 = qv(r); let cx, cy, R, d1, d2;
        do { cx = r2(r.step(-1.5, 1.5, 0.05)); cy = r2(r.step(-1, 1, 0.05)); R = r2(r.step(0.6, 2.4, 0.05)); d1 = Math.hypot(cx - SRC[0][0], cy - SRC[0][1]); d2 = Math.hypot(cx - SRC[1][0], cy - SRC[1][1]); } while (Math.abs(d1 / R - 1) < 0.15 || Math.abs(d2 / R - 1) < 0.15);
        const in1 = d1 < R, in2 = d2 < R, v = (in1 ? q1 : 0) + (in2 ? q2 : 0);
        return {
          q: [`Point sources $q_1 = ${n(q1)}$ at $(-1, 0, 0)$ and $q_2 = ${n(q2)}$ at $(1.1, -0.35, 0)$ make the field $\\mathbf F = \\sum q_i(\\mathbf r - \\mathbf r_i)/(4\\pi|\\mathbf r - \\mathbf r_i|^3)$. What is the outward flux through the sphere of radius $${n(R)}$ centered at $(${n(cx)}, ${n(cy)}, 0)$?`, `点 $(-1, 0, 0)$ の点源 $q_1 = ${n(q1)}$ と点 $(1.1, -0.35, 0)$ の点源 $q_2 = ${n(q2)}$ が場 $\\mathbf F = \\sum q_i(\\mathbf r - \\mathbf r_i)/(4\\pi|\\mathbf r - \\mathbf r_i|^3)$ を作ります。$(${n(cx)}, ${n(cy)}, 0)$ を中心とする半径 $${n(R)}$ の球面を通る外向きの流束はいくらですか。`],
          a: { type: 'num', v, tol: 0.001 },
          hint: ['Only the sources inside count: compare each distance from the center with the radius.', '数えるのは内側の点源だけです。中心からの距離を半径と比べます。'],
          sol: [[`Distances from the center: $${n(d1, 3)}$ to $q_1$ and $${n(d2, 3)}$ to $q_2$; so $q_1$ is ${in1 ? 'inside' : 'outside'} and $q_2$ is ${in2 ? 'inside' : 'outside'}.`, `中心からの距離は $q_1$ まで $${n(d1, 3)}$、$q_2$ まで $${n(d2, 3)}$ なので、$q_1$ は${in1 ? '内側' : '外側'}、$q_2$ は${in2 ? '内側' : '外側'}にあります。`],
            [`Flux $= ${n(v)}$, the enclosed source strength; the outside source sends in exactly as much as it takes out.`, `流束は囲まれた源の強さ $${n(v)}$ です。外側の点源は、入れるのとちょうど同じだけ出していきます。`]],
          set: { shape: 0, R, cx, cy, q1, q2, wind: 0 },
        };
      }
      if (form === 1) {
        const a = r.nz(-4, 4), b = r.nz(-4, 4), c = r.nz(-4, 4), s = r.pick([1, 2, 3]), face = r.int(0, 1);
        return {
          q: [face ? `A uniform field $\\mathbf F = (${a}, ${b}, ${c})$ crosses the cube $0\\le x, y, z\\le ${s}$. What is the flux out through its top face $z = ${s}$?` : `What is the total outward flux of the uniform field $\\mathbf F = (${a}, ${b}, ${c})$ through the closed cube $0\\le x, y, z\\le ${s}$?`, face ? `一様な場 $\\mathbf F = (${a}, ${b}, ${c})$ が立方体 $0\\le x, y, z\\le ${s}$ を横切ります。上の面 $z = ${s}$ から出ていく流束はいくらですか。` : `一様な場 $\\mathbf F = (${a}, ${b}, ${c})$ の、閉じた立方体 $0\\le x, y, z\\le ${s}$ を通る外向きの流束の合計はいくらですか。`],
          a: { type: 'num', v: face ? c * s * s : 0, tol: 0.001 },
          hint: [face ? 'On the top face the outward normal is $(0, 0, 1)$.' : 'A uniform field has zero divergence.', face ? '上の面の外向きの法線は $(0, 0, 1)$ です。' : '一様な場の発散は 0 です。'],
          sol: face ? [[`$\\mathbf F\\cdot\\mathbf n = ${c}$ over an area $${s * s}$.`, `面積 $${s * s}$ の上で $\\mathbf F\\cdot\\mathbf n = ${c}$ です。`], [`Flux $= ${c * s * s}$; the bottom face gives $${-c * s * s}$, and the pairs of opposite faces cancel in the total.`, `流束は $${c * s * s}$ です。下の面は $${-c * s * s}$ を与え、合計では向かい合う面の組が打ち消し合います。`]]
            : [['$\\nabla\\cdot\\mathbf F = 0$, so by the divergence theorem the total flux is $0$.', '$\\nabla\\cdot\\mathbf F = 0$ なので、発散定理により流束の合計は $0$ です。'], [`Face by face: $\\pm${Math.abs(a) * s * s}$, $\\pm${Math.abs(b) * s * s}$, $\\pm${Math.abs(c) * s * s}$ through opposite faces, which cancel in pairs.`, `面ごとに見ると、向かい合う面で $\\pm${Math.abs(a) * s * s}$、$\\pm${Math.abs(b) * s * s}$、$\\pm${Math.abs(c) * s * s}$ となり、組ごとに打ち消し合います。`]],
        };
      }
      const q = r.pick([1, 2, 3, 4, 6]), R = r.pick([0.5, 1, 2, 3]), which = r.int(0, 1), mag = q / (4 * PI * R * R);
      return {
        q: [which ? `A point source of strength $${q}$ sits at the center of a sphere of radius $${R}$, with $\\mathbf F = q\\,\\hat{\\mathbf r}/(4\\pi r^2)$. What is $|\\mathbf F|$ on the sphere? Three significant figures.` : `A point source of strength $${q}$ sits at the center of a sphere of radius $${R}$, with $\\mathbf F = q\\,\\hat{\\mathbf r}/(4\\pi r^2)$. What is the outward flux through the sphere?`, which ? `強さ $${q}$ の点源が半径 $${R}$ の球の中心にあり、$\\mathbf F = q\\,\\hat{\\mathbf r}/(4\\pi r^2)$ です。球面上での $|\\mathbf F|$ はいくらですか。有効数字 3 桁で答えてください。` : `強さ $${q}$ の点源が半径 $${R}$ の球の中心にあり、$\\mathbf F = q\\,\\hat{\\mathbf r}/(4\\pi r^2)$ です。球面を通る外向きの流束はいくらですか。`],
        a: { type: 'num', v: which ? mag : q, rel: 0.005 },
        hint: ['On the sphere the field is normal and of constant size.', '球面上で場は法線方向を向き、大きさは一定です。'],
        sol: [[`$|\\mathbf F| = ${q}/(4\\pi\\cdot${R}^2) = ${n(mag, 4)}$ everywhere on the sphere.`, `球面上のどこでも $|\\mathbf F| = ${q}/(4\\pi\\cdot${R}^2) = ${n(mag, 4)}$ です。`], [`Flux $= |\\mathbf F|\\times 4\\pi R^2 = ${q}$, the same for every radius: the $1/r^2$ fall-off exactly balances the $r^2$ growth of the area.`, `流束 $= |\\mathbf F|\\times 4\\pi R^2 = ${q}$ で、どの半径でも同じです。$1/r^2$ の減り方が面積の $r^2$ の増え方とちょうど釣り合います。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.nz(-3, 3), R = r.pick([0.5, 1, 1.5, 2]), v = 4 * k * PI * R ** 3;
        return {
          q: [`Find the outward flux of $\\mathbf F = ${k === 1 ? '' : k === -1 ? '-' : k}(x, y, z)$ through the sphere of radius $${n(R)}$ about the origin.`, `$\\mathbf F = ${k === 1 ? '' : k === -1 ? '-' : k}(x, y, z)$ の、原点を中心とする半径 $${n(R)}$ の球面を通る外向きの流束を求めてください。`],
          a: { type: 'num', v, show: `${n(4 * k * R ** 3)}\\pi` },
          hint: ['$\\nabla\\cdot(x, y, z) = 3$.', '$\\nabla\\cdot(x, y, z) = 3$ です。'],
          sol: [[`$\\nabla\\cdot\\mathbf F = ${3 * k}$, and the ball has volume $\\tfrac43\\pi(${n(R)})^3$.`, `$\\nabla\\cdot\\mathbf F = ${3 * k}$ で、球の体積は $\\tfrac43\\pi(${n(R)})^3$ です。`], [`Flux $= ${3 * k}\\cdot\\tfrac43\\pi(${n(R)})^3 = ${n(4 * k * R ** 3)}\\pi \\approx ${n(v, 3)}$; directly, $\\mathbf F\\cdot\\mathbf n = ${n(k * R)}$ over an area $4\\pi(${n(R)})^2$.`, `流束 $= ${3 * k}\\cdot\\tfrac43\\pi(${n(R)})^3 = ${n(4 * k * R ** 3)}\\pi \\approx ${n(v, 3)}$ です。直接計算しても、面積 $4\\pi(${n(R)})^2$ の上で $\\mathbf F\\cdot\\mathbf n = ${n(k * R)}$ です。`]],
        };
      }
      if (form === 1) {
        const s = r.pick([1, 2, 3]), t = r.int(0, 1), v = t ? (3 * s ** 4) / 2 : 3 * s ** 4;
        return {
          q: [`Find the outward flux of $\\mathbf F = ${t ? '(xy,\\ yz,\\ zx)' : '(x^2,\\ y^2,\\ z^2)'}$ through the surface of the cube $0\\le x, y, z\\le ${s}$.`, `$\\mathbf F = ${t ? '(xy,\\ yz,\\ zx)' : '(x^2,\\ y^2,\\ z^2)'}$ の、立方体 $0\\le x, y, z\\le ${s}$ の表面を通る外向きの流束を求めてください。`],
          a: { type: 'num', v },
          hint: ['Use the divergence theorem; by symmetry each coordinate contributes equally.', '発散定理を使います。対称性から、各座標の寄与は等しくなります。'],
          sol: [[`$\\nabla\\cdot\\mathbf F = ${t ? 'y + z + x' : '2x + 2y + 2z'}$.`, `$\\nabla\\cdot\\mathbf F = ${t ? 'y + z + x' : '2x + 2y + 2z'}$ です。`], [`$\\iiint x\\,dV = ${s}^2\\cdot ${s}^2/2 = ${s ** 4 / 2}$, and the same for $y$ and $z$.`, `$\\iiint x\\,dV = ${s}^2\\cdot ${s}^2/2 = ${s ** 4 / 2}$ で、$y$、$z$ も同じです。`], [`Flux $= ${t ? 3 : 6}\\times${s ** 4 / 2} = ${n(v)}$, positive because the field grows outward from the corner at the origin.`, `流束 $= ${t ? 3 : 6}\\times${s ** 4 / 2} = ${n(v)}$ で、場が原点の角から外向きに大きくなるので正です。`]],
        };
      }
      const q = r.pick([1, 2, 3, 4, 6, 12]), corner = r.int(0, 1), v = corner ? q / 8 : q / 6;
      return {
        q: [corner ? `A point charge $q = ${q}$ sits at a corner of a cube, with $\\mathbf F = q\\,\\hat{\\mathbf r}/(4\\pi r^2)$. What is the flux through the three faces of the cube that do not touch the charge?` : `A point charge $q = ${q}$ sits at the center of a cube, with $\\mathbf F = q\\,\\hat{\\mathbf r}/(4\\pi r^2)$. What is the flux through one face?`, corner ? `点電荷 $q = ${q}$ が立方体の一つの角にあり、$\\mathbf F = q\\,\\hat{\\mathbf r}/(4\\pi r^2)$ です。電荷に接していない三つの面を通る流束はいくらですか。` : `点電荷 $q = ${q}$ が立方体の中心にあり、$\\mathbf F = q\\,\\hat{\\mathbf r}/(4\\pi r^2)$ です。一つの面を通る流束はいくらですか。`],
        a: { type: 'num', v, show: corner ? `${q}/8` : `${q}/6` },
        hint: [corner ? 'Eight such cubes around the corner make one big cube with the charge at its center.' : 'The total is $q$, shared by symmetry.', corner ? '角のまわりにこのような立方体を八つ並べると、電荷を中心とする大きな立方体になります。' : '合計は $q$ で、対称性から等分されます。'],
        sol: corner ? [[`The eight cubes round the corner form a cube centered on the charge, with total flux $${q}$; each small cube takes $${q}/8$.`, `角のまわりの八つの立方体は電荷を中心とする立方体をなし、流束の合計は $${q}$ です。小さな立方体はそれぞれ $${q}/8$ を受けもちます。`], [`The three faces touching the charge lie along field lines, so $\\mathbf F\\cdot\\mathbf n = 0$ there and all $${n(v)}$ leaves through the far faces.`, `電荷に接する三つの面は力線に沿っているので、そこでは $\\mathbf F\\cdot\\mathbf n = 0$ であり、$${n(v)}$ はすべて遠い側の面から出ていきます。`]]
          : [[`Gauss: the total outward flux is $${q}$.`, `ガウスの法則により、外向きの流束の合計は $${q}$ です。`], [`The six faces are alike as seen from the center, so each carries $${q}/6 = ${n(v, 4)}$, without any integral being done.`, `中心から見て六つの面は同等なので、積分をしなくても、それぞれ $${q}/6 = ${n(v, 4)}$ を受けもちます。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const Qc = r.pick([1, 2, 3, 4]), a = r.pick([1, 2, 3]), inside = r.int(0, 1);
        return {
          q: [`A ball of radius $${a}$ carries source strength $Q = ${Qc}$ spread uniformly, and $\\nabla\\cdot\\mathbf F$ is the source density. Using spheres about the center, write the field strength $|\\mathbf F|$ at distance $r$ ${inside ? `inside the ball ($r < ${a}$)` : `outside the ball ($r > ${a}$)`}.`, `半径 $${a}$ の球に強さ $Q = ${Qc}$ の源が一様に分布し、$\\nabla\\cdot\\mathbf F$ はその密度です。中心のまわりの球面を使って、距離 $r$ での場の強さ $|\\mathbf F|$ を${inside ? `球の内側（$r < ${a}$）` : `球の外側（$r > ${a}$）`}について書いてください。`],
          a: { type: 'expr', v: inside ? `${Qc}*r/(4*pi*${a ** 3})` : `${Qc}/(4*pi*r^2)`, vars: ['r'], dom: { r: inside ? [0.1 * a, 0.95 * a] : [1.05 * a, 3 * a] }, lhs: ['$|\\mathbf F| =$', '$|\\mathbf F| =$'] },
          hint: ['By symmetry $\\mathbf F$ is radial with constant size on each sphere, so the flux is $4\\pi r^2|\\mathbf F|$; set it equal to the enclosed strength.', '対称性から $\\mathbf F$ は放射状で、各球面上で大きさは一定です。流束は $4\\pi r^2|\\mathbf F|$ なので、これを囲まれた源の強さに等しくおきます。'],
          sol: [[inside ? `A sphere of radius $r$ encloses $${Qc}\\,(r/${a})^3$.` : `A sphere of radius $r > ${a}$ encloses all of $${Qc}$.`, inside ? `半径 $r$ の球面は $${Qc}\\,(r/${a})^3$ を囲みます。` : `半径 $r > ${a}$ の球面は $${Qc}$ のすべてを囲みます。`],
            [inside ? `$4\\pi r^2|\\mathbf F| = ${Qc}r^3/${a ** 3}$ gives $|\\mathbf F| = ${Qc}r/(4\\pi\\cdot${a ** 3})$, growing linearly from zero at the center.` : `$4\\pi r^2|\\mathbf F| = ${Qc}$ gives $|\\mathbf F| = ${Qc}/(4\\pi r^2)$, as if all the source sat at the center.`, inside ? `$4\\pi r^2|\\mathbf F| = ${Qc}r^3/${a ** 3}$ より $|\\mathbf F| = ${Qc}r/(4\\pi\\cdot${a ** 3})$ で、中心の 0 から直線的に増えます。` : `$4\\pi r^2|\\mathbf F| = ${Qc}$ より $|\\mathbf F| = ${Qc}/(4\\pi r^2)$ で、源がすべて中心にあるかのようにふるまいます。`]],
        };
      }
      if (form === 1) {
        const q1 = qv(r), target = r.pick([-1.5, -1, -0.5, 0, 0.5, 1, 1.5]); let q2 = target - q1;
        if (q2 < -2 || q2 > 2) q2 = Math.max(-2, Math.min(2, q2));
        const tgt = q1 + q2;
        return {
          q: [`In the experiment, $q_1 = ${n(q1)}$ and the sphere of radius $2$ centered at $(0.05, -0.15, 0)$ encloses both sources. What must $q_2$ be for the outward flux to equal $${n(tgt)}$?`, `実験で $q_1 = ${n(q1)}$ とし、$(0.05, -0.15, 0)$ を中心とする半径 $2$ の球面が両方の点源を囲んでいます。外向きの流束が $${n(tgt)}$ になるには、$q_2$ をいくらにすればよいですか。`],
          a: { type: 'num', v: q2, tol: 0.001 },
          hint: ['The flux is the sum of the enclosed strengths.', '流束は囲まれた源の強さの和です。'],
          sol: [[`$\\Phi = q_1 + q_2$, so $q_2 = ${n(tgt)} - ${par(q1)}$.`, `$\\Phi = q_1 + q_2$ なので $q_2 = ${n(tgt)} - ${par(q1)}$ です。`], [`$q_2 = ${n(q2)}$${tgt === 0 ? ': with equal and opposite sources inside, the flux vanishes although the field on the sphere does not' : ''}.`, `$q_2 = ${n(q2)}$ です${tgt === 0 ? '。大きさが等しく符号が逆の源が内側にあると、球面上の場は 0 でないのに流束は 0 になります' : ''}。`]],
          set: { shape: 0, R: 2, cx: 0.05, cy: -0.15, q1, q2, wind: 0 },
        };
      }
      const which = r.int(0, 2);
      const opts = which === 0 ? [['The sources inside add up to zero', '内側の源の和が 0 である'], ['There are no sources inside', '内側に源がない'], ['The field is zero on the surface', '面上で場が 0 である'], ['The divergence is zero everywhere inside', '内側のどこでも発散が 0 である']]
        : which === 1 ? [['It stays the same', '変わらない'], ['It halves', '半分になる'], ['It falls to a quarter', '4 分の 1 になる'], ['It doubles', '2 倍になる']]
          : [['It stays the same', '変わらない'], ['It changes by the strength of the sources it passed', '通り過ぎた源の強さだけ変わる'], ['It changes in proportion to the distance moved', '動かした距離に比例して変わる'], ['It becomes zero', '0 になる']];
      const prompt = which === 0 ? ['The outward flux of a field with point sources through a closed surface is zero. Which statement must be true?', '点源のある場の、閉曲面を通る外向きの流束が 0 です。必ず正しいのはどれですか。']
        : which === 1 ? ['A sphere centered on a single point source is doubled in radius. What happens to the outward flux?', '一つの点源を中心とする球面の半径を 2 倍にします。外向きの流束はどうなりますか。']
          : ['A closed surface is slid through a field whose only sources are points, without ever touching or crossing one. What happens to the flux?', '源が点だけである場の中で、閉曲面を点源に触れたりまたいだりせずに滑らせます。流束はどうなりますか。'];
      const sol = which === 0 ? [['By the divergence theorem the flux is the total source strength inside.', '発散定理により、流束は内側の源の強さの合計です。'], ['A source of $+1$ and a sink of $-1$ inside give zero flux, so sources may be present and the field need not vanish: only the sum is forced to be zero.', '内側に $+1$ のわき出しと $-1$ の吸い込みがあれば流束は 0 になります。源があってもよく、場が 0 である必要もありません。0 になるのは和だけです。']]
        : which === 1 ? [['$|\\mathbf F|$ falls to a quarter while the area grows fourfold.', '$|\\mathbf F|$ は 4 分の 1 になり、面積は 4 倍になります。'], ['The product, the flux, is unchanged: it equals the enclosed strength, which has not changed.', 'その積である流束は変わりません。流束は囲まれた源の強さに等しく、それは変わっていないからです。']]
          : [['Between the old and new positions the divergence is zero, so the flux through the swept region balances.', '古い位置と新しい位置の間では発散が 0 なので、掃いた領域を通る流束は釣り合います。'], ['The flux equals the enclosed strength, which has not changed, so the flux stays the same however the surface is moved or deformed.', '流束は囲まれた源の強さに等しく、それは変わっていないので、面をどう動かしても変形しても流束は同じです。']];
      return { q: prompt, a: { type: 'choice', opts, v: 0 }, hint: ['Gauss: flux equals enclosed source strength.', 'ガウスの法則です。流束は囲まれた源の強さに等しくなります。'], sol };
    },
  ];
})();
