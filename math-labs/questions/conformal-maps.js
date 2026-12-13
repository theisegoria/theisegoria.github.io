'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const PI = Math.PI, TAU = 2 * PI, D2R = PI / 180;

  /* ---------- shared mathematics (independent of the topic module) ---------- */
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const div = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
  const abs = (a) => Math.hypot(a[0], a[1]), arg = (a) => Math.atan2(a[1], a[0]);
  const cplx = (z) => { const re = n(z[0], 3), im = n(Math.abs(z[1]), 3); if (Math.abs(z[1]) < 5e-4) return re; if (Math.abs(z[0]) < 5e-4) return `${z[1] < 0 ? '-' : ''}${im === '1' ? '' : im}i`; return `${re}${z[1] < 0 ? '-' : '+'}${im === '1' ? '' : im}i`; };
  const I = [0, 1], ONE = [1, 0];
  const cayley = (z) => mul(I, div(add(ONE, z), sub(ONE, z)));
  const cayleyInv = (w) => div(sub(w, I), add(w, I));
  // the disc point a sent to w0, as slider values of the first experiment (radius on 0.01, angle on 1 degree)
  const setA = (dom, a) => ({ dom, ar: Math.min(0.9, Math.round(abs(a) * 100) / 100), ath: Math.max(-180, Math.min(180, Math.round(arg(a) / D2R))) });
  const tanh2 = (w) => { const e = [Math.exp(w[0]) * Math.cos(w[1]), Math.exp(w[0]) * Math.sin(w[1])]; return div(sub(e, ONE), add(e, ONE)); };
  const r5 = (x) => Math.round(x / 5) * 5;

  /* ================= 1. Riemann maps ================= */
  Q['cm-riemann'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const x = r.pick([-0.6, -0.5, -0.4, -0.2, 0.2, 0.25, 0.4, 0.5, 0.6]), w = cayley([x, 0]);
        return {
          q: [`The Cayley map $F(z) = i\\,\\dfrac{1+z}{1-z}$ sends the unit disc onto the upper half-plane. Find $\\operatorname{Im} F(${n(x)})$.`, `ケーリー写像 $F(z) = i\\,\\dfrac{1+z}{1-z}$ は単位円板を上半平面へ写します。$\\operatorname{Im} F(${n(x)})$ を求めてください。`],
          a: { type: 'num', v: w[1] },
          hint: ['Substitute; the factor $i$ makes the value purely imaginary for real $z$.', '代入します。実数 $z$ では、因子 $i$ のために値は純虚数になります。'],
          sol: [[`$F(${n(x)}) = i\\,\\dfrac{${n(1 + x)}}{${n(1 - x)}} = ${n(w[1], 4)}\\,i$.`, `$F(${n(x)}) = i\\,\\dfrac{${n(1 + x)}}{${n(1 - x)}} = ${n(w[1], 4)}\\,i$ です。`], [`The diameter $(-1,1)$ goes to the positive imaginary axis, with $0 \\mapsto i$; points ${x > 0 ? 'towards $1$ climb towards $\\infty$' : 'towards $-1$ sink towards $0$'}.`, `直径 $(-1,1)$ は正の虚軸に移り、$0 \\mapsto i$ です。${x > 0 ? '$1$ に近い点は $\\infty$ へ向かってのぼります' : '$-1$ に近い点は $0$ へ向かって下がります'}。`]],
          set: setA(0, [x, 0]),
        };
      }
      if (form === 1) {
        const s = r.pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8]), v = 1 - s * s;
        return {
          q: [`A Möbius automorphism $F$ of the unit disc has $F(0) = a$ with $|a| = ${n(s)}$ and $F'(0) > 0$. Find $F'(0)$.`, `単位円板のメビウス自己同型 $F$ が $F(0) = a$、$|a| = ${n(s)}$、$F'(0) > 0$ を満たします。$F'(0)$ を求めてください。`],
          a: { type: 'num', v },
          hint: ['$F(z) = (z + a)/(1 + \\bar a z)$ after a rotation; differentiate at $0$.', '回転を除けば $F(z) = (z + a)/(1 + \\bar a z)$ です。$0$ で微分します。'],
          sol: [[`$F'(z) = (1-|a|^2)/(1+\\bar a z)^2$, so $F'(0) = 1 - ${n(s)}^2 = ${n(v)}$.`, `$F'(z) = (1-|a|^2)/(1+\\bar a z)^2$ なので $F'(0) = 1 - ${n(s)}^2 = ${n(v)}$ です。`], ['This is the conformal radius of the disc at $a$: it shrinks to $0$ as $a$ approaches the circle.', 'これは点 $a$ での円板の等角半径で、$a$ が円に近づくと $0$ に縮みます。']],
        };
      }
      const R = r.pick([0.8, 1, 1.2, 2, 2.4, 3, 4]);
      return {
        q: [`A simply connected domain $\\Omega$ has conformal radius $R = ${n(R)}$ at $w_0$. By Koebe's quarter theorem, the open disc of what radius about $w_0$ is certainly contained in $\\Omega$?`, `単連結領域 $\\Omega$ の $w_0$ での等角半径が $R = ${n(R)}$ です。ケーベの 4 分の 1 定理により、$w_0$ を中心とするどの半径の開円板は必ず $\\Omega$ に含まれますか。`],
        a: { type: 'num', v: R / 4 },
        hint: ['The theorem says that the image of the unit disc under a normalized univalent map contains the disc of radius $\\frac14$.', '定理は、正規化された単葉写像による単位円板の像が半径 $\\frac14$ の円板を含むことを述べています。'],
        sol: [[`Apply it to $(F - w_0)/R$, which is normalized: the image contains $|w| < \\tfrac14$, so $\\Omega$ contains $|w - w_0| < R/4 = ${n(R / 4)}$.`, `正規化された $(F - w_0)/R$ に当てはめると、像は $|w| < \\tfrac14$ を含むので、$\\Omega$ は $|w - w_0| < R/4 = ${n(R / 4)}$ を含みます。`], ['Schwarz\'s lemma gives the other side: the distance to the boundary is at most $R$.', 'シュワルツの補題から逆向きの評価も得られ、境界までの距離は $R$ 以下です。']],
        set: { dom: 2, ar: 0, ath: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        let w0, a;
        do { w0 = [r.pick([-1.5, -1, -0.5, 0, 0.5, 1, 1.5]), r.pick([0.5, 0.8, 1, 1.5, 2, 2.5])]; a = cayleyInv(w0); } while (abs(a) > 0.9);
        return {
          q: [`Find the conformal radius of the upper half-plane at $w_0 = ${cplx(w0)}$: the derivative $F'(0) > 0$ of the Riemann map $F$ of the disc onto it with $F(0) = w_0$.`, `上半平面の $w_0 = ${cplx(w0)}$ での等角半径、つまり $F(0) = w_0$ となる円板からのリーマン写像 $F$ の微分 $F'(0) > 0$ を求めてください。`],
          a: { type: 'num', v: 2 * w0[1] },
          hint: ['Translate $w_0$ to $iy$; then $F(z) = x + i y\\,\\dfrac{1+z}{1-z}$.', '$w_0$ を $iy$ へ平行移動します。すると $F(z) = x + i y\\,\\dfrac{1+z}{1-z}$ です。'],
          sol: [[`$F(z) = ${n(w0[0])} + ${n(w0[1])}\\,i\\,\\dfrac{1+z}{1-z}$ maps the disc onto the half-plane with $F(0) = w_0$.`, `$F(z) = ${n(w0[0])} + ${n(w0[1])}\\,i\\,\\dfrac{1+z}{1-z}$ は円板を上半平面へ写し、$F(0) = w_0$ です。`], [`$F'(0) = ${n(w0[1])}\\,i\\cdot 2$; turning by $-i$ (a rotation of the disc) makes it positive: $R = 2y = ${n(2 * w0[1])}$.`, `$F'(0) = ${n(w0[1])}\\,i\\cdot 2$ で、$-i$ 倍の回転（円板の回転）で正にすると $R = 2y = ${n(2 * w0[1])}$ です。`], [`The distance to the boundary is $y = ${n(w0[1])} = R/2$, inside Koebe's range $[R/4, R]$.`, `境界までの距離は $y = ${n(w0[1])} = R/2$ で、ケーベの範囲 $[R/4, R]$ に入っています。`]],
          set: setA(0, a),
        };
      }
      if (form === 1) {
        const y = r.pick([0, 0.25, 0.5, 0.75, 1, 1.25]), x = r.pick([-1, 0, 0.5, 1]), a = tanh2([x / 2, y / 2]), v = 2 * Math.cos(y);
        return {
          q: [`The map $F(z) = \\log\\dfrac{1+z}{1-z}$ sends the disc onto the strip $|\\operatorname{Im} w| < \\pi/2$. Find the conformal radius of the strip at $w_0 = ${cplx([x, y])}$.`, `写像 $F(z) = \\log\\dfrac{1+z}{1-z}$ は円板を帯 $|\\operatorname{Im} w| < \\pi/2$ へ写します。$w_0 = ${cplx([x, y])}$ での帯の等角半径を求めてください。`],
          a: { type: 'num', v },
          hint: ['Horizontal translation changes nothing. With $a = \\tanh(w_0/2)$, $R = |F\'(a)|(1-|a|^2)$ and $F\'(z) = 2/(1-z^2)$.', '水平方向の平行移動では何も変わりません。$a = \\tanh(w_0/2)$ とすると $R = |F\'(a)|(1-|a|^2)$、$F\'(z) = 2/(1-z^2)$ です。'],
          sol: [[`Take $x = 0$: $a = i\\tan(y/2)$, so $1 - |a|^2 = 1 - \\tan^2(y/2)$ and $|1 - a^2| = 1 + \\tan^2(y/2)$.`, `$x = 0$ としてよく、$a = i\\tan(y/2)$ なので $1 - |a|^2 = 1 - \\tan^2(y/2)$、$|1 - a^2| = 1 + \\tan^2(y/2)$ です。`], [`$R = 2\\,\\dfrac{1-\\tan^2(y/2)}{1+\\tan^2(y/2)} = 2\\cos y = ${n(v, 4)}$.`, `$R = 2\\,\\dfrac{1-\\tan^2(y/2)}{1+\\tan^2(y/2)} = 2\\cos y = ${n(v, 4)}$ です。`], ['On the center line $R = 2$, and $R \\to 0$ at the edges, while the distance $\\pi/2 - |y|$ stays between $R/4$ and $R$.', '中心線上では $R = 2$ で、端に近づくと $R \\to 0$ です。距離 $\\pi/2 - |y|$ はつねに $R/4$ と $R$ の間にあります。']],
          set: setA(1, a),
        };
      }
      if (form === 2) {
        const nn = r.pick([3, 4, 5, 6, 8, 12]), al = 1 - 2 / nn;
        return {
          q: [`The Schwarz-Christoffel map $F(z) = \\int_0^z (1-s^{${nn}})^{-2/${nn}}\\,ds$ sends the disc onto a regular ${nn}-gon. Near a prevertex $z_k$, $F(z) - F(z_k) \\approx C (z - z_k)^{\\alpha}$. Find $\\alpha$.`, `シュワルツ・クリストッフェル写像 $F(z) = \\int_0^z (1-s^{${nn}})^{-2/${nn}}\\,ds$ は円板を正 ${nn} 角形へ写します。前頂点 $z_k$ の近くで $F(z) - F(z_k) \\approx C (z - z_k)^{\\alpha}$ です。$\\alpha$ を求めてください。`],
          a: { type: 'num', v: al },
          hint: ['Near $z_k$ the integrand behaves like a constant times $(z - z_k)^{-2/n}$; integrate.', '$z_k$ の近くで被積分関数は定数倍の $(z - z_k)^{-2/n}$ のようにふるまいます。積分します。'],
          sol: [[`$F'(z) \\approx c\\,(z - z_k)^{-2/${nn}}$, so $F(z) - F(z_k) \\approx C (z - z_k)^{1 - 2/${nn}}$ and $\\alpha = ${n(al, 4)}$.`, `$F'(z) \\approx c\\,(z - z_k)^{-2/${nn}}$ なので $F(z) - F(z_k) \\approx C (z - z_k)^{1 - 2/${nn}}$、$\\alpha = ${n(al, 4)}$ です。`], [`A straight angle $\\pi$ at $z_k$ becomes the interior angle $\\alpha\\pi = ${n(180 * al, 4)}^\\circ$ of the ${nn}-gon.`, `$z_k$ での平角 $\\pi$ が、正 ${nn} 角形の内角 $\\alpha\\pi = ${n(180 * al, 4)}^\\circ$ になります。`]],
          ...([3, 4, 6].includes(nn) ? { set: { dom: [3, 4, 6].indexOf(nn) + 3, ar: 0, ath: 0 } } : {}),
        };
      }
      const x = r.pick([-0.8, -0.6, -0.5, -0.3, 0.2, 0.3, 0.5]), v = x / (1 - x) ** 2;
      return {
        q: [`The Koebe function $k(z) = \\dfrac{z}{(1-z)^2}$ maps the disc onto the plane slit along $(-\\infty, -\\tfrac14]$. Find $k(${n(x)})$.`, `ケーベ関数 $k(z) = \\dfrac{z}{(1-z)^2}$ は単位円板を $(-\\infty, -\\tfrac14]$ に沿って切れ目を入れた平面へ写します。$k(${n(x)})$ を求めてください。`],
        a: { type: 'num', v },
        hint: ['Substitute; as $z \\to -1$ the value tends to the tip $-\\tfrac14$ of the slit.', '代入します。$z \\to -1$ で値は切れ目の先端 $-\\tfrac14$ に近づきます。'],
        sol: [[`$k(${n(x)}) = ${n(x)}/${n(1 - x)}^2 = ${n(v, 4)}$.`, `$k(${n(x)}) = ${n(x)}/${n(1 - x)}^2 = ${n(v, 4)}$ です。`], ['The diameter $(-1, 1)$ goes onto $(-\\tfrac14, \\infty)$; the distance from $k(0) = 0$ to the slit is exactly $\\tfrac14 = k\'(0)/4$, the extreme case of Koebe\'s theorem.', '直径 $(-1, 1)$ は $(-\\tfrac14, \\infty)$ に移ります。$k(0) = 0$ から切れ目までの距離はちょうど $\\tfrac14 = k\'(0)/4$ で、ケーベの定理の極端な場合です。']],
        set: { dom: 2, ar: Math.abs(x), ath: x < 0 ? 180 : 0 },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const rho = r.pick([1, 2, 3, 4]);
        return {
          q: [`Find the conformal radius $R(s)$ of the disc $|w| < ${rho}$ at a point at distance $s$ from its center, as a function of $s$.`, `円板 $|w| < ${rho}$ の、中心から距離 $s$ の点での等角半径 $R(s)$ を $s$ の関数として求めてください。`],
          a: { type: 'expr', v: `(${rho * rho}-s^2)/${rho}`, vars: ['s'], dom: { s: [0, 0.9 * rho] }, lhs: ['$R(s) =$', '$R(s) =$'] },
          hint: [`Scale to the unit disc, where the answer is $1 - |a|^2$.`, '単位円板に縮めると、答えは $1 - |a|^2$ です。'],
          sol: [[`$w = ${rho}\\,\\phi(z)$ with $\\phi(z) = (z + a)/(1 + \\bar a z)$, $|a| = s/${rho}$, has $w(0)$ at distance $s$ and derivative $${rho}(1 - s^2/${rho * rho})$ at $0$.`, `$\\phi(z) = (z + a)/(1 + \\bar a z)$、$|a| = s/${rho}$ として $w = ${rho}\\,\\phi(z)$ とすると、$w(0)$ は距離 $s$ にあり、$0$ での微分は $${rho}(1 - s^2/${rho * rho})$ です。`], [`So $R(s) = (${rho * rho} - s^2)/${rho}$: ${rho} at the center, $0$ at the edge, and the distance $${rho} - s$ lies between $R/4$ and $R$.`, `したがって $R(s) = (${rho * rho} - s^2)/${rho}$ で、中心で ${rho}、縁で $0$ です。距離 $${rho} - s$ は $R/4$ と $R$ の間にあります。`]],
        };
      }
      if (form === 1) {
        const R = r.pick([0.4, 0.8, 1, 1.2, 1.5, 1.8]), y = Math.acos(R / 2);
        return {
          q: [`In the strip $|\\operatorname{Im} w| < \\pi/2$, at what height $y > 0$ is the conformal radius equal to $${n(R)}$? Give $y$ to three decimals.`, `帯 $|\\operatorname{Im} w| < \\pi/2$ で、等角半径が $${n(R)}$ になる高さ $y > 0$ を小数第 3 位まで求めてください。`],
          a: { type: 'num', v: y, tol: 0.0015 },
          hint: ['The conformal radius of this strip at height $y$ is $2\\cos y$.', 'この帯の高さ $y$ での等角半径は $2\\cos y$ です。'],
          sol: [[`Solve $2\\cos y = ${n(R)}$: $y = \\arccos(${n(R / 2)}) = ${n(y, 4)}$.`, `$2\\cos y = ${n(R)}$ を解くと $y = \\arccos(${n(R / 2)}) = ${n(y, 4)}$ です。`], [`The distance to the edge there is $\\pi/2 - y = ${n(PI / 2 - y, 4)}$, and $d/R = ${n((PI / 2 - y) / R, 4)}$ lies in $[\\tfrac14, 1]$ as Koebe and Schwarz require.`, `そこで縁までの距離は $\\pi/2 - y = ${n(PI / 2 - y, 4)}$ で、$d/R = ${n((PI / 2 - y) / R, 4)}$ はケーベとシュワルツの要求どおり $[\\tfrac14, 1]$ に入っています。`]],
          set: setA(1, tanh2([0, y / 2])),
        };
      }
      if (form === 2) {
        const C = r.pick([[270, 'an L-shaped room (re-entrant corner)', 'L 字形の部屋（入り込んだ角）'], [90, 'a square corner', '直角の角'], [360, 'the tip of a slit', '切れ目の先端'], [60, 'a corner of an equilateral triangle', '正三角形の角'], [120, 'a corner of a regular hexagon', '正六角形の角'], [225, 'a corner of $225^\\circ$', '$225^\\circ$ の角']]);
        const al = C[0] / 180, e = al - 1;
        return {
          q: [`A Schwarz-Christoffel integrand carries a factor $(1 - z/z_k)^{\\beta}$ for each vertex. What is $\\beta$ at ${C[1]}, interior angle $${C[0]}^\\circ$?`, `シュワルツ・クリストッフェルの被積分関数は、各頂点について因子 $(1 - z/z_k)^{\\beta}$ をもちます。内角 $${C[0]}^\\circ$ の${C[2]}での $\\beta$ はいくつですか。`],
          a: { type: 'num', v: e },
          hint: ['Interior angle $\\alpha\\pi$ needs $F \\sim (z - z_k)^{\\alpha}$, so $F\' \\sim (z - z_k)^{\\alpha - 1}$.', '内角 $\\alpha\\pi$ には $F \\sim (z - z_k)^{\\alpha}$ が必要なので、$F\' \\sim (z - z_k)^{\\alpha - 1}$ です。'],
          sol: [[`$\\alpha = ${C[0]}/180 = ${n(al, 4)}$, so $\\beta = \\alpha - 1 = ${n(e, 4)}$.`, `$\\alpha = ${C[0]}/180 = ${n(al, 4)}$ なので $\\beta = \\alpha - 1 = ${n(e, 4)}$ です。`], [e > 0 ? 'A positive exponent: $|F\'| \\to \\infty$ at a re-entrant corner, which is why grids spread out round it.' : 'A negative exponent: $|F\'| \\to 0$ at a convex corner, which is why the grid crowds into it.', e > 0 ? '指数は正で、入り込んだ角では $|F\'| \\to \\infty$ となるので、格子はそのまわりで広がります。' : '指数は負で、出っ張った角では $|F\'| \\to 0$ となるので、格子はそこへ詰まっていきます。']],
        };
      }
      const rho = r.pick([0.5, 1, 1.5, 2, 3]);
      return {
        q: [`$F$ maps the unit disc conformally onto a domain $\\Omega$ with $F(0) = w_0$, and the disc $|w - w_0| < ${n(rho)}$ lies in $\\Omega$. Which is the smallest value $F'(0)$ can have? (Assume $F'(0) > 0$.)`, `$F$ は単位円板を領域 $\\Omega$ へ等角に写し、$F(0) = w_0$ で、円板 $|w - w_0| < ${n(rho)}$ は $\\Omega$ に含まれます。$F'(0)$ がとりうる最小の値はいくつですか。（$F'(0) > 0$ とします。）`],
        a: { type: 'num', v: rho },
        hint: ['Compose the inverse of $F$ with the map of the small disc: Schwarz\'s lemma.', '小さな円板からの写像と $F$ の逆写像を合成します。シュワルツの補題です。'],
        sol: [[`$g(z) = F^{-1}(w_0 + ${n(rho)} z)$ maps the disc into itself with $g(0) = 0$, so $|g'(0)| = ${n(rho)}/F'(0) \\le 1$.`, `$g(z) = F^{-1}(w_0 + ${n(rho)} z)$ は円板をそれ自身の中へ写し $g(0) = 0$ なので、$|g'(0)| = ${n(rho)}/F'(0) \\le 1$ です。`], [`Hence $F'(0) \\ge ${n(rho)}$, with equality only when $\\Omega$ is that disc itself: the conformal radius is at least the inner radius.`, `したがって $F'(0) \\ge ${n(rho)}$ で、等号は $\\Omega$ がその円板そのもののときに限ります。等角半径は内接半径以上です。`]],
      };
    },
  ];

  /* ================= 2. flow carried by a conformal map ================= */
  const jouk = (z) => add(z, div(ONE, z));
  Q['cm-flow'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const t = r.pick([30, 45, 60, 90, 120, 135, 150]), v = 2 * Math.cos(t * D2R);
        return {
          q: [`The Joukowski map $z = \\zeta + 1/\\zeta$ sends the point $\\zeta = e^{i\\theta}$ of the unit circle to the real axis. Find its image for $\\theta = ${t}^\\circ$.`, `ジューコフスキー写像 $z = \\zeta + 1/\\zeta$ は単位円の点 $\\zeta = e^{i\\theta}$ を実軸に写します。$\\theta = ${t}^\\circ$ のときの像を求めてください。`],
          a: { type: 'num', v },
          hint: ['$1/e^{i\\theta} = e^{-i\\theta}$.', '$1/e^{i\\theta} = e^{-i\\theta}$ です。'],
          sol: [[`$e^{i\\theta} + e^{-i\\theta} = 2\\cos\\theta = 2\\cos ${t}^\\circ = ${n(v, 4)}$.`, `$e^{i\\theta} + e^{-i\\theta} = 2\\cos\\theta = 2\\cos ${t}^\\circ = ${n(v, 4)}$ です。`], ['Upper and lower half-circles both land on $[-2, 2]$: the unit circle becomes a flat plate of chord 4, traced twice.', '上下の半円はどちらも $[-2, 2]$ に移ります。単位円は、二重にたどられる翼弦 4 の平板になります。']],
          set: { mode: 1, mux: 0, muy: 0, aoa: 0, gam: 1 },
        };
      }
      if (form === 1) {
        const x = r.pick([1.25, 1.5, 2, 2.5, 3, 4]), v = x + 1 / x;
        return {
          q: [`Find the image of $\\zeta = ${n(x)}$ under the Joukowski map $z = \\zeta + 1/\\zeta$.`, `$\\zeta = ${n(x)}$ のジューコフスキー写像 $z = \\zeta + 1/\\zeta$ による像を求めてください。`],
          a: { type: 'num', v },
          hint: ['Substitute.', '代入します。'],
          sol: [[`$z = ${n(x)} + 1/${n(x)} = ${n(v, 4)}$.`, `$z = ${n(x)} + 1/${n(x)} = ${n(v, 4)}$ です。`], ['Far from the circle $1/\\zeta$ is small, so the map is nearly the identity and the uniform stream far away is unchanged.', '円から遠くでは $1/\\zeta$ は小さいので写像はほぼ恒等写像で、遠方の一様流は変わりません。']],
        };
      }
      const th = r.pick([45, 60, 90, 120, 135, 270, 300, 360]), e = 180 / th - 1;
      return {
        q: [`The flow in a corner of angle $\\theta = ${th}^\\circ$ is $W = z^{\\pi/\\theta}$, with speed proportional to $r^{m}$ near the vertex. Find $m$.`, `角度 $\\theta = ${th}^\\circ$ の角の中の流れは $W = z^{\\pi/\\theta}$ で、頂点の近くの速さは $r^{m}$ に比例します。$m$ を求めてください。`],
        a: { type: 'num', v: e },
        hint: ['Speed is $|dW/dz|$.', '速さは $|dW/dz|$ です。'],
        sol: [[`$|W'(z)| = \\tfrac{\\pi}{\\theta}\\,r^{\\pi/\\theta - 1}$, so $m = 180/${th} - 1 = ${n(e, 4)}$.`, `$|W'(z)| = \\tfrac{\\pi}{\\theta}\\,r^{\\pi/\\theta - 1}$ なので $m = 180/${th} - 1 = ${n(e, 4)}$ です。`], [e > 0 ? 'Positive: the fluid comes to rest in the corner.' : 'Negative: the ideal speed is infinite at the vertex.', e > 0 ? '正なので、流体は角で静止します。' : '負なので、頂点では理想流体の速さが無限大になります。']],
        set: { mode: 0, wedge: th },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0 || form === 1) {
        const a = r.int(2, 12), s = Math.sin(a * D2R), G = 4 * PI * s, CL = 2 * PI * s;
        return form === 0 ? {
          q: [`A flat plate of chord $4$ is the Joukowski image of the unit circle. In a stream of speed $U = 1$ at angle of attack $${a}^\\circ$, find the circulation $\\Gamma$ that satisfies the Kutta condition.`, `翼弦 $4$ の平板は単位円のジューコフスキー像です。速さ $U = 1$、迎え角 $${a}^\\circ$ の流れの中で、クッタ条件を満たす循環 $\\Gamma$ を求めてください。`],
          a: { type: 'num', v: G },
          hint: ['The rear stagnation point of the circle flow must sit at $\\zeta = 1$, the preimage of the trailing edge.', '円を過ぎる流れの後ろのよどみ点は、後縁の原像 $\\zeta = 1$ になければなりません。'],
          sol: [['With circulation $\\Gamma$ the stagnation points on $|\\zeta| = 1$ satisfy $\\sin(\\theta - \\alpha) = -\\Gamma/4\\pi$.', '循環 $\\Gamma$ があると、$|\\zeta| = 1$ の上のよどみ点は $\\sin(\\theta - \\alpha) = -\\Gamma/4\\pi$ を満たします。'], [`Putting it at $\\theta = 0$: $\\Gamma = 4\\pi\\sin ${a}^\\circ = ${n(G, 4)}$.`, `それを $\\theta = 0$ に置くと $\\Gamma = 4\\pi\\sin ${a}^\\circ = ${n(G, 4)}$ です。`], ['This is the circulation that keeps the speed at the sharp edge finite.', 'これが鋭い後縁での速さを有限に保つ循環です。']],
          set: { mode: 1, mux: 0, muy: 0, aoa: a, gam: 1 },
        } : {
          q: [`Find the lift coefficient $C_L = 2\\Gamma/(Uc)$ of a flat plate at angle of attack $${a}^\\circ$ in ideal flow with the Kutta condition.`, `クッタ条件を満たす理想流体の中で、迎え角 $${a}^\\circ$ の平板の揚力係数 $C_L = 2\\Gamma/(Uc)$ を求めてください。`],
          a: { type: 'num', v: CL },
          hint: ['Chord $c = 4$ and $\\Gamma = 4\\pi U\\sin\\alpha$.', '翼弦は $c = 4$、$\\Gamma = 4\\pi U\\sin\\alpha$ です。'],
          sol: [[`$C_L = 2\\cdot 4\\pi\\sin\\alpha/4 = 2\\pi\\sin ${a}^\\circ = ${n(CL, 4)}$.`, `$C_L = 2\\cdot 4\\pi\\sin\\alpha/4 = 2\\pi\\sin ${a}^\\circ = ${n(CL, 4)}$ です。`], ['For small angles $C_L \\approx 2\\pi\\alpha$: the thin-airfoil lift slope, $0.11$ per degree.', '小さな角では $C_L \\approx 2\\pi\\alpha$ で、薄翼理論の揚力傾斜（1 度あたり $0.11$）です。']],
          set: { mode: 1, mux: 0, muy: 0, aoa: a, gam: 1 },
        };
      }
      if (form === 2) {
        const th = r.pick([60, 90, 120, 240, 270, 300, 360]), rr = r.pick([0.25, 0.5, 2]), k = 180 / th, v = k * rr ** (k - 1);
        return {
          q: [`In the corner flow $W = z^{\\pi/\\theta}$ with $\\theta = ${th}^\\circ$, find the speed $|W'(z)|$ at distance $r = ${n(rr)}$ from the vertex.`, `$\\theta = ${th}^\\circ$ の角の流れ $W = z^{\\pi/\\theta}$ で、頂点から距離 $r = ${n(rr)}$ での速さ $|W'(z)|$ を求めてください。`],
          a: { type: 'num', v },
          hint: ['$|W\'| = \\tfrac{\\pi}{\\theta}\\,r^{\\pi/\\theta - 1}$.', '$|W\'| = \\tfrac{\\pi}{\\theta}\\,r^{\\pi/\\theta - 1}$ です。'],
          sol: [[`$\\pi/\\theta = ${n(k, 4)}$, so $|W'| = ${n(k, 4)}\\cdot ${n(rr)}^{${n(k - 1, 4)}} = ${n(v, 4)}$.`, `$\\pi/\\theta = ${n(k, 4)}$ なので $|W'| = ${n(k, 4)}\\cdot ${n(rr)}^{${n(k - 1, 4)}} = ${n(v, 4)}$ です。`], ['The same number is $1/|dz/d\\zeta|$ for $z = \\zeta^{\\theta/\\pi}$: the uniform speed 1 of the half-plane, divided by the local stretch.', '同じ数は $z = \\zeta^{\\theta/\\pi}$ の $1/|dz/d\\zeta|$ でもあります。上半平面の一様な速さ 1 を、局所的な伸びで割ったものです。']],
          set: { mode: 0, wedge: th },
        };
      }
      const m = r.pick([0.05, 0.1, 0.15, 0.2]), c = 2 + (1 + 2 * m) + 1 / (1 + 2 * m);
      return {
        q: [`A circle through $\\zeta = 1$ with center $\\mu = -${n(m)}$ (radius $${n(1 + m)}$) is mapped by $z = \\zeta + 1/\\zeta$ to a symmetric airfoil. Find its chord, the distance from the trailing edge $z = 2$ to the leading edge.`, `中心 $\\mu = -${n(m)}$（半径 $${n(1 + m)}$）で $\\zeta = 1$ を通る円は、$z = \\zeta + 1/\\zeta$ によって対称翼形に写ります。後縁 $z = 2$ から前縁までの距離である翼弦を求めてください。`],
        a: { type: 'num', v: c },
        hint: ['The leading edge is the image of the leftmost point of the circle, $\\zeta = -(1 + 2m)$.', '前縁は円の左端 $\\zeta = -(1 + 2m)$ の像です。'],
        sol: [[`The leftmost point is $\\zeta = -${n(1 + 2 * m)}$, with image $-${n(1 + 2 * m)} - 1/${n(1 + 2 * m)} = -${n(1 + 2 * m + 1 / (1 + 2 * m), 4)}$.`, `左端は $\\zeta = -${n(1 + 2 * m)}$ で、その像は $-${n(1 + 2 * m)} - 1/${n(1 + 2 * m)} = -${n(1 + 2 * m + 1 / (1 + 2 * m), 4)}$ です。`], [`Chord $= 2 + ${n(1 + 2 * m + 1 / (1 + 2 * m), 4)} = ${n(c, 4)}$, a little over $4$: thickness costs little chord.`, `翼弦は $2 + ${n(1 + 2 * m + 1 / (1 + 2 * m), 4)} = ${n(c, 4)}$ で、4 より少し長くなります。厚みは翼弦をほとんど変えません。`]],
        set: { mode: 1, mux: -m, muy: 0, aoa: 0, gam: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const th = r.pick([60, 90, 120, 270, 360]), k = 180 / th, K = n(k, 6), E = n(k - 1, 6);
        return {
          q: [`For the corner flow of angle $\\theta = ${th}^\\circ$, $W = z^{\\pi/\\theta}$, write the speed along the wall as a function of the distance $r$ from the vertex.`, `角度 $\\theta = ${th}^\\circ$ の角の流れ $W = z^{\\pi/\\theta}$ について、壁に沿った速さを頂点からの距離 $r$ の関数として書いてください。`],
          a: { type: 'expr', v: `${K}*r^(${E})`, vars: ['r'], dom: { r: [0.3, 2] }, lhs: ['$|W\'| =$', '$|W\'| =$'] },
          hint: ['Differentiate $z^{\\pi/\\theta}$ and take the modulus.', '$z^{\\pi/\\theta}$ を微分して絶対値をとります。'],
          sol: [[`$W'(z) = \\tfrac{\\pi}{\\theta} z^{\\pi/\\theta - 1}$ and $\\pi/\\theta = ${n(k, 4)}$.`, `$W'(z) = \\tfrac{\\pi}{\\theta} z^{\\pi/\\theta - 1}$ で、$\\pi/\\theta = ${n(k, 4)}$ です。`], [`So $|W'| = ${n(k, 4)}\\,r^{${n(k - 1, 4)}}$: ${k > 1 ? 'zero at the vertex, a stagnation point' : k < 1 ? 'unbounded at the vertex' : 'constant, a flat wall'}.`, `したがって $|W'| = ${n(k, 4)}\\,r^{${n(k - 1, 4)}}$ で、${k > 1 ? '頂点で 0、よどみ点です' : k < 1 ? '頂点で有界でありません' : '一定で、平らな壁です'}。`]],
          set: { mode: 0, wedge: th },
        };
      }
      const m = r.pick([0.05, 0.1, 0.15, 0.2]), h = r.pick([0.05, 0.1, 0.15, 0.2]), rho = Math.hypot(1 + m, h), beta = Math.atan2(h, 1 + m);
      if (form === 1) {
        const a = r.int(0, 10), G = 4 * PI * rho * Math.sin(a * D2R + beta);
        return {
          q: [`The circle with center $\\mu = ${cplx([-m, h])}$ through $\\zeta = 1$ maps to a cambered Joukowski airfoil. With $U = 1$ and angle of attack $${a}^\\circ$, find the Kutta circulation $\\Gamma$.`, `中心 $\\mu = ${cplx([-m, h])}$ で $\\zeta = 1$ を通る円は、そりのあるジューコフスキー翼に写ります。$U = 1$、迎え角 $${a}^\\circ$ のとき、クッタの循環 $\\Gamma$ を求めてください。`],
          a: { type: 'num', v: G },
          hint: ['$\\Gamma_K = 4\\pi\\rho\\sin(\\alpha + \\beta)$ with $\\rho = |1 - \\mu|$ and $\\beta = -\\arg(1 - \\mu)$.', '$\\rho = |1 - \\mu|$、$\\beta = -\\arg(1 - \\mu)$ として $\\Gamma_K = 4\\pi\\rho\\sin(\\alpha + \\beta)$ です。'],
          sol: [[`$1 - \\mu = ${cplx([1 + m, -h])}$, so $\\rho = ${n(rho, 4)}$ and $\\beta = \\arctan(${n(h)}/${n(1 + m)}) = ${n(beta / D2R, 3)}^\\circ$.`, `$1 - \\mu = ${cplx([1 + m, -h])}$ なので $\\rho = ${n(rho, 4)}$、$\\beta = \\arctan(${n(h)}/${n(1 + m)}) = ${n(beta / D2R, 3)}^\\circ$ です。`], [`$\\Gamma = 4\\pi\\cdot${n(rho, 4)}\\sin(${a}^\\circ + ${n(beta / D2R, 3)}^\\circ) = ${n(G, 4)}$.`, `$\\Gamma = 4\\pi\\cdot${n(rho, 4)}\\sin(${a}^\\circ + ${n(beta / D2R, 3)}^\\circ) = ${n(G, 4)}$ です。`], ['Camber acts like extra angle of attack $\\beta$: the airfoil lifts even at $\\alpha = 0$.', 'そりは迎え角を $\\beta$ だけ増やすように働き、$\\alpha = 0$ でも揚力が生じます。']],
          set: { mode: 1, mux: -m, muy: h, aoa: a, gam: 1 },
        };
      }
      if (form === 2) {
        const a0 = -beta / D2R;
        return {
          q: [`For the cambered Joukowski airfoil from the circle with center $\\mu = ${cplx([-m, h])}$ through $\\zeta = 1$, at what angle of attack (in degrees) is the Kutta lift zero? Give two decimals.`, `中心 $\\mu = ${cplx([-m, h])}$ で $\\zeta = 1$ を通る円から作ったそりのあるジューコフスキー翼で、クッタ条件の揚力が 0 になる迎え角（度）を小数第 2 位まで求めてください。`],
          a: { type: 'num', v: a0, tol: 0.006 },
          hint: ['Lift is proportional to $\\sin(\\alpha + \\beta)$.', '揚力は $\\sin(\\alpha + \\beta)$ に比例します。'],
          sol: [[`$\\beta = \\arctan(${n(h)}/${n(1 + m)}) = ${n(beta / D2R, 4)}^\\circ$.`, `$\\beta = \\arctan(${n(h)}/${n(1 + m)}) = ${n(beta / D2R, 4)}^\\circ$ です。`], [`Zero lift at $\\alpha_0 = -\\beta = ${n(a0, 3)}^\\circ$: the flow then leaves the trailing edge along the line through it and the circle's center.`, `揚力が 0 になるのは $\\alpha_0 = -\\beta = ${n(a0, 3)}^\\circ$ です。このとき流れは、後縁と円の中心を通る直線に沿って後縁を離れます。`]],
          set: { mode: 1, mux: -m, muy: h, aoa: Math.max(-6, Math.round(a0)), gam: 1 },
        };
      }
      const a = r.int(3, 15), v = 2 * Math.cos(a * D2R);
      return {
        q: [`Without circulation ($\\Gamma = 0$), flow past the unit circle at angle of attack $${a}^\\circ$ has its rear stagnation point at $\\zeta = e^{i\\alpha}$. Where does it land on the flat plate $z = \\zeta + 1/\\zeta$?`, `循環がない（$\\Gamma = 0$）とき、迎え角 $${a}^\\circ$ で単位円を過ぎる流れの後ろのよどみ点は $\\zeta = e^{i\\alpha}$ にあります。平板 $z = \\zeta + 1/\\zeta$ の上ではどこに来ますか。`],
        a: { type: 'num', v },
        hint: ['Points of the unit circle map to $2\\cos\\theta$.', '単位円の点は $2\\cos\\theta$ に写ります。'],
        sol: [[`$z = 2\\cos ${a}^\\circ = ${n(v, 4)}$, on the upper surface just ahead of the trailing edge $z = 2$.`, `$z = 2\\cos ${a}^\\circ = ${n(v, 4)}$ で、後縁 $z = 2$ の少し手前の上面です。`], ['So the flow must turn round the sharp edge from below at infinite speed, which a real fluid refuses: the Kutta condition picks the circulation that moves this point to $z = 2$.', 'そのため流れは鋭い後縁を下から無限大の速さで回り込まなければなりませんが、実際の流体はそうしません。クッタ条件は、この点を $z = 2$ へ動かす循環を選びます。']],
        set: { mode: 1, mux: 0, muy: 0, aoa: a, gam: 0 },
      };
    },
  ];

  /* ================= 3. continuation by a chain of discs ================= */
  Q['cm-continuation'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const c = [r.pick([-1.5, -1, -0.5, 0.5, 1, 2]), r.pick([-1, -0.5, 0.5, 1, 1.5])], f = r.pick([['\\log z', 'log'], ['\\sqrt z', 'sqrt'], ['z^{1/3}', 'cbrt']]);
        return {
          q: [`What is the radius of convergence of the Taylor series of a branch of $${f[0]}$ about $c = ${cplx(c)}$?`, `$${f[0]}$ の分枝の $c = ${cplx(c)}$ のまわりのテイラー級数の収束半径はいくつですか。`],
          a: { type: 'num', v: abs(c) },
          hint: ['A power series converges in the largest disc that avoids the singularities; the only one is the branch point $0$.', 'べき級数は特異点を避ける最大の円板で収束します。特異点は分岐点 $0$ だけです。'],
          sol: [[`The distance from $c$ to $0$ is $|c| = \\sqrt{${n(c[0])}^2 + ${n(c[1])}^2} = ${n(abs(c), 4)}$.`, `$c$ から $0$ までの距離は $|c| = \\sqrt{${n(c[0])}^2 + ${n(c[1])}^2} = ${n(abs(c), 4)}$ です。`], ['The disc of convergence just touches the branch point; the branch cut plays no role.', '収束円板はちょうど分岐点に接します。切れ目は何の役割も果たしません。']],
        };
      }
      if (form === 1) {
        const k = r.pick([-1, 1, 2]), x = r.pick([0.5, 1, 1.5, 2]), v = TAU * k;
        return {
          q: [`Start with the principal branch of $\\log z$ at $z = 1$ and continue it along a path that winds ${k > 0 ? k : -k} time${Math.abs(k) > 1 ? 's' : ''} ${k > 0 ? 'counterclockwise' : 'clockwise'} round $0$ and ends at $z = ${n(x)}$. Find the imaginary part of the value there.`, `$z = 1$ での $\\log z$ の主枝から出発し、$0$ のまわりを${k > 0 ? '反時計回り' : '時計回り'}に ${Math.abs(k)} 回まわって $z = ${n(x)}$ で終わる道に沿って接続します。そこでの値の虚部を求めてください。`],
          a: { type: 'num', v },
          hint: ['The imaginary part of $\\log$ is the continuous argument along the path.', '$\\log$ の虚部は、道に沿って連続に変化する偏角です。'],
          sol: [[`The argument grows continuously by $2\\pi$ on each counterclockwise turn, so it ends at $${k === 1 ? '' : k === -1 ? '-' : k}2\\pi$.`, `偏角は反時計回りに一回まわるごとに連続的に $2\\pi$ 増えるので、最後は $${k === 1 ? '' : k === -1 ? '-' : k}2\\pi$ です。`], [`The value is $\\ln ${n(x)} + ${k === 1 ? '' : k === -1 ? '-' : k}2\\pi i$, imaginary part $${n(v, 4)}$: the principal value plus $${k === 1 ? '' : k === -1 ? '-' : k}2\\pi i$.`, `値は $\\ln ${n(x)} + ${k === 1 ? '' : k === -1 ? '-' : k}2\\pi i$ で、虚部は $${n(v, 4)}$ です。主値に $${k === 1 ? '' : k === -1 ? '-' : k}2\\pi i$ を加えたものです。`]],
          set: { fn: 0, ang: 360 * k, rad: x, step: 45 },
        };
      }
      const k = r.pick([1, 2, -1]), x = r.pick([0.36, 0.64, 1, 1.44, 1.96]), v = (k % 2 ? -1 : 1) * Math.sqrt(x);
      return {
        q: [`Continue the principal branch of $\\sqrt z$ from $z = 1$ along a path that winds ${Math.abs(k)} time${Math.abs(k) > 1 ? 's' : ''} ${k > 0 ? 'counterclockwise' : 'clockwise'} round $0$ and ends at $z = ${n(x)}$. What value do you reach?`, `$\\sqrt z$ の主枝を $z = 1$ から、$0$ のまわりを${k > 0 ? '反時計回り' : '時計回り'}に ${Math.abs(k)} 回まわって $z = ${n(x)}$ で終わる道に沿って接続します。どんな値に着きますか。`],
        a: { type: 'num', v },
        hint: ['$\\sqrt z = \\sqrt r\\,e^{i\\theta/2}$ with the continuous argument $\\theta$.', '連続な偏角 $\\theta$ を使って $\\sqrt z = \\sqrt r\\,e^{i\\theta/2}$ です。'],
        sol: [[`The argument ends at $${2 * k}\\pi$, so the value is $\\sqrt{${n(x)}}\\,e^{${k}\\pi i} = ${k % 2 ? '-' : ''}${n(Math.sqrt(x))}$.`, `偏角は最後に $${2 * k}\\pi$ になるので、値は $\\sqrt{${n(x)}}\\,e^{${k}\\pi i} = ${k % 2 ? '-' : ''}${n(Math.sqrt(x))}$ です。`], [k % 2 ? 'An odd number of turns lands on the other sheet.' : 'An even number of turns brings it back to the first sheet.', k % 2 ? '奇数回まわると、もう一方のシートに着きます。' : '偶数回まわると、最初のシートに戻ります。']],
        set: { fn: 1, ang: 360 * k, rad: x <= 2 ? Math.round(x * 20) / 20 : 2, step: 45 },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const T = r.pick([180, 270, 360, 450, 540, 720]), m = Math.floor(T / 60) + 1;
        return {
          q: [`A chain of discs for $\\log z$ follows the circle $|z| = 1$ through $${T}^\\circ$ with equally spaced centers. Each disc at $c$ has radius $|c|$, and each next center must lie inside the current disc. What is the smallest number of steps?`, `$\\log z$ の円板の鎖が、等間隔の中心で円 $|z| = 1$ に沿って $${T}^\\circ$ 進みます。$c$ での円板の半径は $|c|$ で、次の中心はいまの円板の内側になければなりません。最小の歩数はいくつですか。`],
          a: { type: 'int', v: m },
          hint: ['A step of angle $\\Delta$ on the unit circle has length $2\\sin(\\Delta/2)$, which must be less than $1$.', '単位円の上の角 $\\Delta$ の一歩の長さは $2\\sin(\\Delta/2)$ で、これが 1 より小さくなければなりません。'],
          sol: [['$2\\sin(\\Delta/2) < 1$ means $\\Delta < 60^\\circ$ (strictly).', '$2\\sin(\\Delta/2) < 1$ は $\\Delta < 60^\\circ$（等号なし）と同じです。'], [`With $N$ steps $\\Delta = ${T}^\\circ/N$, so we need $N > ${n(T / 60)}$, that is $N = ${m}$.`, `$N$ 歩なら $\\Delta = ${T}^\\circ/N$ なので $N > ${n(T / 60)}$、つまり $N = ${m}$ です。`]],
          set: { fn: 0, ang: T, rad: 1, step: Math.min(90, Math.max(15, Math.ceil(T / m))) },
        };
      }
      if (form === 1) {
        const d = r.pick([20, 30, 40, 45, 50, 55, 70]), v = 2 * Math.sin((d * D2R) / 2);
        return {
          q: [`On $|z| = 1$, consecutive centers $c$ and $c'$ of a chain are $${d}^\\circ$ apart. Find the ratio $|c' - c|/|c|$, which must be below $1$ for the series at $c$ to converge at $c'$.`, `$|z| = 1$ の上で、鎖の隣り合う中心 $c$ と $c'$ が $${d}^\\circ$ 離れています。$c$ での級数が $c'$ で収束するには 1 未満でなければならない比 $|c' - c|/|c|$ を求めてください。`],
          a: { type: 'num', v },
          hint: ['A chord of the unit circle subtending $\\Delta$ has length $2\\sin(\\Delta/2)$.', '中心角 $\\Delta$ の単位円の弦の長さは $2\\sin(\\Delta/2)$ です。'],
          sol: [[`$|c' - c| = 2\\sin ${n(d / 2)}^\\circ = ${n(v, 4)}$ and $|c| = 1$.`, `$|c' - c| = 2\\sin ${n(d / 2)}^\\circ = ${n(v, 4)}$、$|c| = 1$ です。`], [v < 1 ? `$${n(v, 4)} < 1$: the series converges at the next center, geometrically like $${n(v, 3)}^n$.` : `$${n(v, 4)} > 1$: the next center is outside the disc and the series diverges there; the chain breaks.`, v < 1 ? `$${n(v, 4)} < 1$ なので級数は次の中心で $${n(v, 3)}^n$ のように等比的に収束します。` : `$${n(v, 4)} > 1$ なので次の中心は円板の外にあり、級数はそこで発散します。鎖は切れます。`]],
          set: { fn: 0, ang: 360, rad: 1, step: d },
        };
      }
      if (form === 2) {
        const k = r.pick([1, 2, -1]), v = Math.cos((TAU * k) / 3);
        return {
          q: [`Continue the principal cube root $z^{1/3}$ from $z = 1$ once round a loop that winds ${Math.abs(k)} time${Math.abs(k) > 1 ? 's' : ''} ${k > 0 ? 'counterclockwise' : 'clockwise'} round $0$, back to $z = 1$. Find the real part of the value.`, `主枝の立方根 $z^{1/3}$ を $z = 1$ から、$0$ のまわりを${k > 0 ? '反時計回り' : '時計回り'}に ${Math.abs(k)} 回まわって $z = 1$ に戻る道に沿って接続します。値の実部を求めてください。`],
          a: { type: 'num', v },
          hint: ['Each turn multiplies the value by $e^{2\\pi i/3}$.', '一回まわるごとに値は $e^{2\\pi i/3}$ 倍になります。'],
          sol: [[`The value is $e^{2\\pi i\\cdot ${k}/3}$, with real part $\\cos(${k === 1 ? '' : k}2\\pi/3) = ${n(v, 4)}$.`, `値は $e^{2\\pi i\\cdot ${k}/3}$ で、実部は $\\cos(${k === 1 ? '' : k}2\\pi/3) = ${n(v, 4)}$ です。`], ['Three turns return to the start: the Riemann surface of the cube root has three sheets.', '3 回まわると元に戻ります。立方根のリーマン面は 3 枚のシートをもちます。']],
          set: { fn: 2, ang: 360 * k, rad: 1, step: 40 },
        };
      }
      const T = r.pick([90, 180, 270, 360, 450, 540]), rad = r.pick([0.5, 0.8, 1.5, 2]), v = Math.log(rad);
      return {
        q: [`$\\log z$ is continued from its principal value at $z = 1$ along the spiral $z(t) = ${n(rad)}^{t}e^{i t\\cdot${T}^\\circ}$, $0 \\le t \\le 1$. Find the real part of the value at the end.`, `$\\log z$ を $z = 1$ での主値から、らせん $z(t) = ${n(rad)}^{t}e^{i t\\cdot${T}^\\circ}$、$0 \\le t \\le 1$ に沿って接続します。終点での値の実部を求めてください。`],
        a: { type: 'num', v },
        hint: ['The real part of any branch of $\\log$ is $\\ln|z|$.', 'どの分枝でも $\\log$ の実部は $\\ln|z|$ です。'],
        sol: [[`$|z(1)| = ${n(rad)}$, so the real part is $\\ln ${n(rad)} = ${n(v, 4)}$.`, `$|z(1)| = ${n(rad)}$ なので実部は $\\ln ${n(rad)} = ${n(v, 4)}$ です。`], [`The imaginary part is the continuous argument, $${n(T * D2R, 4)}$: only that part remembers the path.`, `虚部は連続な偏角 $${n(T * D2R, 4)}$ です。道を覚えているのはこの部分だけです。`]],
        set: { fn: 0, ang: T, rad, step: 45 },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const C = r.pick([[1, 'sqrt(x)', '\\sqrt z'], [2, 'sqrt(x)', '\\sqrt z'], [1, 'x^(3/2)', 'z^{3/2}'], [1, 'x^(1/4)', 'z^{1/4}'], [3, 'x^(3/2)', 'z^{3/2}'], [2, 'x^(1/4)', 'z^{1/4}']]);
        const [k, base, tex] = C, p = tex === '\\sqrt z' ? 1 / 2 : tex === 'z^{3/2}' ? 3 / 2 : 1 / 4;
        const ang = 2 * PI * p * k, re = Math.cos(ang);
        if (Math.abs(Math.sin(ang)) > 1e-9) {
          return {
            q: [`Continue the principal branch of $${tex}$ from $z = 1$ ${k} time${k > 1 ? 's' : ''} counterclockwise round $0$. On the positive real axis the new branch is $c\\,x^{${p === 0.25 ? '1/4' : p === 1.5 ? '3/2' : '1/2'}}$. Find the real part of $c$.`, `$${tex}$ の主枝を $z = 1$ から $0$ のまわりに反時計回りに ${k} 回接続します。正の実軸の上で、新しい分枝は $c\\,x^{${p === 0.25 ? '1/4' : p === 1.5 ? '3/2' : '1/2'}}$ です。$c$ の実部を求めてください。`],
            a: { type: 'num', v: re },
            hint: ['Each turn multiplies by $e^{2\\pi i p}$.', '一回まわるごとに $e^{2\\pi i p}$ 倍になります。'],
            sol: [[`$c = e^{2\\pi i\\cdot ${n(p)}\\cdot ${k}} = e^{${n(2 * p * k)}\\pi i}$.`, `$c = e^{2\\pi i\\cdot ${n(p)}\\cdot ${k}} = e^{${n(2 * p * k)}\\pi i}$ です。`], [`Its real part is $\\cos(${n(2 * p * k)}\\pi) = ${n(re, 4)}$: the continuation lands on a different sheet.`, `その実部は $\\cos(${n(2 * p * k)}\\pi) = ${n(re, 4)}$ で、接続は別のシートに着きます。`]],
          };
        }
        const sign = re > 0 ? '' : '-';
        return {
          q: [`Continue the principal branch of $${tex}$ from $z = 1$ ${k} time${k > 1 ? 's' : ''} counterclockwise round $0$, and write the resulting branch on the positive real axis as a function of $x > 0$.`, `$${tex}$ の主枝を $z = 1$ から $0$ のまわりに反時計回りに ${k} 回接続し、得られる分枝を正の実軸の上で $x > 0$ の関数として書いてください。`],
          a: { type: 'expr', v: `${sign}${base}`, vars: ['x'], dom: { x: [0.3, 2.5] }, lhs: ['$f(x) =$', '$f(x) =$'] },
          hint: ['Each turn multiplies the value by $e^{2\\pi i p}$.', '一回まわるごとに値は $e^{2\\pi i p}$ 倍になります。'],
          sol: [[`The factor is $e^{2\\pi i\\cdot ${n(p)}\\cdot ${k}} = e^{${n(2 * p * k)}\\pi i} = ${n(re)}$.`, `因子は $e^{2\\pi i\\cdot ${n(p)}\\cdot ${k}} = e^{${n(2 * p * k)}\\pi i} = ${n(re)}$ です。`], [`So the new branch is $${sign}${tex.replace(/z/g, 'x')}$ on $x > 0$${re < 0 ? ': the other sheet' : ': back on the first sheet'}.`, `したがって新しい分枝は $x > 0$ で $${sign}${tex.replace(/z/g, 'x')}$ です${re < 0 ? '。別のシートです' : '。最初のシートに戻っています'}。`]],
          ...(tex === '\\sqrt z' ? { set: { fn: 1, ang: 360 * k, rad: 1, step: 45 } } : {}),
        };
      }
      if (form === 1) {
        const e = r.pick([0.01, 0.001, 1e-4, 1e-5, 1e-6]), k = Math.ceil(Math.log2(1 / e) - 1e-12);
        return {
          q: [`For $f(z) = \\sum_{k \\ge 0} z^{2^k}$ the element at $c$ has radius exactly $1 - |c|$. A chain starts at $0$ and moves outwards along a ray, each step half the current radius. After how many steps is $1 - |c|$ below $${n(e)}$ for the first time?`, `$f(z) = \\sum_{k \\ge 0} z^{2^k}$ の $c$ での要素の半径はちょうど $1 - |c|$ です。鎖は $0$ から半直線に沿って外へ進み、各歩はその時点の半径の半分です。$1 - |c|$ が初めて $${n(e)}$ より小さくなるのは何歩目ですか。`],
          a: { type: 'int', v: k + (2 ** -k < e ? 0 : 1) },
          hint: ['Each step halves $1 - |c|$.', '各歩で $1 - |c|$ は半分になります。'],
          sol: [['Starting from $1 - |c_0| = 1$, after $k$ steps $1 - |c_k| = 2^{-k}$.', '$1 - |c_0| = 1$ から始めると、$k$ 歩後は $1 - |c_k| = 2^{-k}$ です。'], [`$2^{-k} < ${n(e)}$ first holds at $k = ${k + (2 ** -k < e ? 0 : 1)}$. The centers approach $|z| = 1$ but never cross it: every point of the circle is singular (Hadamard's gap theorem).`, `$2^{-k} < ${n(e)}$ が初めて成り立つのは $k = ${k + (2 ** -k < e ? 0 : 1)}$ です。中心は $|z| = 1$ に近づきますが決して越えません。円のすべての点が特異点だからです（アダマールの間隙定理）。`]],
          set: { fn: 3, ang: 0, rad: 2, step: 45 },
        };
      }
      if (form === 2) {
        const b = r.pick([2, 3]), c = [r.pick([-1, 0.5, 1, 1.5, 2.5]), r.pick([0.5, 1, -1, 1.5])], v = Math.min(abs(c), abs(sub(c, [b, 0])));
        return {
          q: [`Find the radius of convergence of the Taylor series about $c = ${cplx(c)}$ of a branch of $\\sqrt{z(z - ${b})}$.`, `$\\sqrt{z(z - ${b})}$ の分枝の $c = ${cplx(c)}$ のまわりのテイラー級数の収束半径を求めてください。`],
          a: { type: 'num', v },
          hint: ['Two branch points now: $0$ and the other zero of the radicand.', '分岐点は 2 つあります。$0$ と根号の中のもう一つの零点です。'],
          sol: [[`The distances are $|c| = ${n(abs(c), 4)}$ and $|c - ${b}| = ${n(abs(sub(c, [b, 0])), 4)}$.`, `距離は $|c| = ${n(abs(c), 4)}$ と $|c - ${b}| = ${n(abs(sub(c, [b, 0])), 4)}$ です。`], [`The radius is the smaller, $${n(v, 4)}$: the disc of convergence reaches the nearest branch point and stops.`, `半径は小さい方の $${n(v, 4)}$ です。収束円板は最も近い分岐点まで広がって止まります。`]],
        };
      }
      const rho = r.pick([0.6, 0.8, 1.2, 1.5, 1.8]), dmax = Math.acos(rho / 2) / D2R;
      return {
        q: [`A chain for $\\log z$ has centers $c_k = ${n(rho)}^{k}e^{ik\\Delta}$, spiralling ${rho > 1 ? 'outwards' : 'inwards'}. The disc at $c_k$ has radius $|c_k|$. Find the largest step angle $\\Delta$ (in degrees, two decimals) for which every next center lies inside the current disc.`, `$\\log z$ の鎖の中心が $c_k = ${n(rho)}^{k}e^{ik\\Delta}$ で、らせん状に${rho > 1 ? '外へ' : '内へ'}進みます。$c_k$ での円板の半径は $|c_k|$ です。次の中心がつねにいまの円板の内側にあるような最大の刻み角 $\\Delta$（度、小数第 2 位まで）を求めてください。`],
        a: { type: 'num', v: dmax, tol: 0.006 },
        hint: [`Divide by $|c_k|$: the condition is $|${n(rho)}\\,e^{i\\Delta} - 1| < 1$.`, `$|c_k|$ で割ると、条件は $|${n(rho)}\\,e^{i\\Delta} - 1| < 1$ です。`],
        sol: [[`$|\\rho e^{i\\Delta} - 1|^2 = \\rho^2 - 2\\rho\\cos\\Delta + 1 < 1$ means $\\cos\\Delta > \\rho/2 = ${n(rho / 2)}$.`, `$|\\rho e^{i\\Delta} - 1|^2 = \\rho^2 - 2\\rho\\cos\\Delta + 1 < 1$ は $\\cos\\Delta > \\rho/2 = ${n(rho / 2)}$ と同じです。`], [`So $\\Delta < \\arccos(${n(rho / 2)}) = ${n(dmax, 4)}^\\circ$; at $\\rho = 1$ this is the familiar $60^\\circ$.`, `したがって $\\Delta < \\arccos(${n(rho / 2)}) = ${n(dmax, 4)}^\\circ$ です。$\\rho = 1$ ではおなじみの $60^\\circ$ になります。`]],
      };
    },
  ];
})();
