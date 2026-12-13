'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, frac } = P.util;

  /* ---------- shared mathematics (independent of the topic module) ---------- */
  const D2R = Math.PI / 180;
  const invN = (u, v) => { const s = u * u + v * v; return [(2 * u) / (1 + s), (2 * v) / (1 + s), (s - 1) / (s + 1)]; };
  const pt = (u, v) => { const s = u * u + v * v; return [frac(2 * u, s + 1), frac(2 * v, s + 1), frac(s - 1, s + 1)]; };
  const vecTeX = (a) => '\\left(' + a.join(',\\ ') + '\\right)';
  const latlon = (lat, lon) => [Math.cos(lat) * Math.cos(lon), Math.cos(lat) * Math.sin(lon), Math.sin(lat)];
  const imageCircleN = (nv, d) => { const A = nv[2] - d, C = -(nv[2] + d), c = [-nv[0] / A, -nv[1] / A]; return { c, R: Math.sqrt(c[0] * c[0] + c[1] * c[1] - C / A) }; };
  const pm = (x) => (x < 0 ? '-' : '+');
  const lin = (s0, k) => (s0 === '0' ? `${k < 0 ? '-' : ''}${co(k)}t` : `${s0} ${pm(k)} ${co(k)}t`);
  const co = (k) => (Math.abs(k) === 1 ? '' : String(Math.abs(k)));

  /* ---------------- sm-sphere-atlas ---------------- */
  Q['sm-sphere-atlas'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        let u = r.int(-3, 3), v = r.int(-3, 3); if (!u && !v) u = 2;
        const s = u * u + v * v;
        return {
          q: [`The point $p = ${vecTeX(pt(u, v))}$ lies on the unit sphere. Find its coordinates $w = \\sigma_N(p)$ in the chart projected from the north pole, $\\sigma_N(x,y,z) = \\left(\\tfrac{x}{1-z}, \\tfrac{y}{1-z}\\right)$.`, `点 $p = ${vecTeX(pt(u, v))}$ は単位球面上にあります。北極から射影するチャート $\\sigma_N(x,y,z) = \\left(\\tfrac{x}{1-z}, \\tfrac{y}{1-z}\\right)$ での座標 $w = \\sigma_N(p)$ を求めてください。`],
          a: { type: 'tuple', v: [u, v], labels: ['$u$', '$v$'], tol: 1e-6 },
          hint: ['Compute $1 - z$ first, then divide.', 'まず $1 - z$ を計算してから割ります。'],
          sol: [[`Here $1 - z = 1 - ${frac(s - 1, s + 1)} = ${frac(2, s + 1)}$.`, `ここで $1 - z = 1 - ${frac(s - 1, s + 1)} = ${frac(2, s + 1)}$ です。`], [`Dividing $x = ${frac(2 * u, s + 1)}$ and $y = ${frac(2 * v, s + 1)}$ by it gives $w = (${u}, ${v})$.`, `$x = ${frac(2 * u, s + 1)}$ と $y = ${frac(2 * v, s + 1)}$ をこれで割ると $w = (${u}, ${v})$ です。`], ['The chart flattens the sphere onto the equatorial plane along rays from $N$: the ray through $p$ meets the plane at $w$.', 'このチャートは、$N$ から出る光線に沿って球面を赤道面に平らに写します。$p$ を通る光線は平面と $w$ で交わります。']],
        };
      }
      if (form === 1) {
        let a = r.int(-3, 3), b = r.int(-3, 3); if (!a && !b) b = -2;
        const s = a * a + b * b;
        return {
          q: [`A point of the sphere, other than the poles, has coordinates $w = (${a}, ${b})$ in the chart $\\sigma_N$. What are its coordinates $w' = \\sigma_S(p)$ in the chart projected from the south pole?`, `極以外の球面上の点が、チャート $\\sigma_N$ で座標 $w = (${a}, ${b})$ をもちます。南極から射影するチャートでの座標 $w' = \\sigma_S(p)$ は何ですか。`],
          a: { type: 'tuple', v: [a / s, b / s], labels: ["$u'$", "$v'$"], tol: 1e-3 },
          hint: ["The transition map is $w' = 1/\\bar w = w/|w|^2$.", "座標変換は $w' = 1/\\bar w = w/|w|^2$ です。"],
          sol: [[`$|w|^2 = ${a * a} + ${b * b} = ${s}$.`, `$|w|^2 = ${a * a} + ${b * b} = ${s}$ です。`], [`So $w' = w/|w|^2 = \\left(${frac(a, s)}, ${frac(b, s)}\\right)$.`, `したがって $w' = w/|w|^2 = \\left(${frac(a, s)}, ${frac(b, s)}\\right)$ です。`], ['The point keeps its direction from the origin and its distance is inverted: the transition is inversion in the unit circle (the equator).', '原点から見た方向は変わらず、距離が逆数になります。座標変換は単位円（赤道）に関する反転です。']],
        };
      }
      const which = r.int(0, 1);
      if (which === 0) return {
        q: ['What is the least number of charts in an atlas of the sphere $S^2$?', '球面 $S^2$ のアトラスに必要なチャートの最小の個数はいくつですか。'],
        a: { type: 'choice', opts: [['Two', '2 個'], ['One: a single stereographic projection covers it', '1 個：立体射影一つで覆える'], ['Three', '3 個'], ['Six, one for each hemisphere along each axis', '6 個：各軸の両側の半球に一つずつ']], v: 0 },
        hint: ['A single chart would be a homeomorphism from all of $S^2$ onto an open subset of $\\mathbb R^2$.', 'チャートが一つなら、$S^2$ 全体から $\\mathbb R^2$ の開集合への同相写像になります。'],
        sol: [['One chart is impossible: $S^2$ is compact, so its image would be a compact, hence closed and bounded, open subset of $\\mathbb R^2$, and the only such set is empty.', 'チャート一つでは無理です。$S^2$ はコンパクトなので像はコンパクト、つまり有界閉集合で、しかも $\\mathbb R^2$ の開集合でなければなりませんが、そのような集合は空集合だけです。'], ['The two stereographic charts $\\sigma_N$ and $\\sigma_S$ together cover the sphere, so two suffice.', '二つの立体射影 $\\sigma_N$ と $\\sigma_S$ を合わせれば球面が覆えるので、2 個で足ります。'], ['Six hemisphere charts are the easiest atlas to write down, but not the smallest.', '6 個の半球チャートは書き下すのが最も簡単なアトラスですが、最小ではありません。']],
      };
      return {
        q: ["On the overlap of the two stereographic charts, how is $w' = \\sigma_S(p)$ expressed in terms of $w = \\sigma_N(p)$, viewed as a complex number?", "二つの立体射影チャートの重なりで、$w' = \\sigma_S(p)$ は $w = \\sigma_N(p)$（複素数とみなす）でどう表されますか。"],
        a: { type: 'choice', opts: [["$w' = 1/\\bar w$", "$w' = 1/\\bar w$"], ["$w' = 1/w$", "$w' = 1/w$"], ["$w' = -w$", "$w' = -w$"], ["$w' = \\bar w$", "$w' = \\bar w$"]], v: 0 },
        hint: ['Check the point $(1, 0, 0)$ on the equator and the point $(0,1,0)$.', '赤道上の点 $(1, 0, 0)$ と $(0,1,0)$ で確かめましょう。'],
        sol: [["From the formulas, $|w|^2 = \\tfrac{1+z}{1-z}$ and $w' = w\\,\\tfrac{1-z}{1+z} = w/|w|^2$.", "式から $|w|^2 = \\tfrac{1+z}{1-z}$、$w' = w\\,\\tfrac{1-z}{1+z} = w/|w|^2$ です。"], ["And $w/|w|^2 = w/(w\\bar w) = 1/\\bar w$. At $(0,1,0)$ both charts give $w = w' = i$, which $1/w = -i$ would get wrong.", "そして $w/|w|^2 = w/(w\\bar w) = 1/\\bar w$ です。$(0,1,0)$ ではどちらのチャートも $w = w' = i$ を与えるので、$1/w = -i$ では合いません。"], ["The map $1/\\bar w$ reverses orientation; composing $\\sigma_S$ with complex conjugation gives the holomorphic transition $1/w$ of the Riemann sphere.", "$1/\\bar w$ は向きを反転します。$\\sigma_S$ に複素共役を合成すると、リーマン球面の正則な座標変換 $1/w$ が得られます。"]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        let a = r.pick([-2, -1, -0.5, 0.5, 1, 2]), b = r.pick([-2, -1, 0, 1, 2]); const s = a * a + b * b, det = -1 / (s * s);
        return {
          q: [`Find the Jacobian determinant of the transition map $\\tau(w) = w/|w|^2$ (as a map of $\\mathbb R^2$) at $w = (${n(a)}, ${n(b)})$.`, `座標変換 $\\tau(w) = w/|w|^2$（$\\mathbb R^2$ の写像とみなす）のヤコビ行列式を $w = (${n(a)}, ${n(b)})$ で求めてください。`],
          a: { type: 'num', v: det, rel: 1e-3 },
          hint: ['Differentiate $u/(u^2+v^2)$ and $v/(u^2+v^2)$, or use $\\det D\\tau = -1/|w|^4$.', '$u/(u^2+v^2)$ と $v/(u^2+v^2)$ を微分するか、$\\det D\\tau = -1/|w|^4$ を使います。'],
          sol: [['With $s = u^2+v^2$, $D\\tau = \\tfrac{1}{s^2}\\begin{pmatrix} v^2-u^2 & -2uv \\\\ -2uv & u^2-v^2 \\end{pmatrix}$, whose determinant is $-(u^2+v^2)^2/s^4 = -1/s^2$.', '$s = u^2+v^2$ とおくと $D\\tau = \\tfrac{1}{s^2}\\begin{pmatrix} v^2-u^2 & -2uv \\\\ -2uv & u^2-v^2 \\end{pmatrix}$ で、行列式は $-(u^2+v^2)^2/s^4 = -1/s^2$ です。'], [`Here $s = ${n(s)}$, so $\\det D\\tau = -1/${n(s * s)} = ${n(det)}$.`, `ここで $s = ${n(s)}$ なので $\\det D\\tau = -1/${n(s * s)} = ${n(det)}$ です。`], ['It is never zero on the overlap, so the transition is a diffeomorphism there; the minus sign says it reverses orientation.', '重なりの上で決して 0 にならないので、座標変換はそこで微分同相写像です。負の符号は向きを反転することを表します。']],
        };
      }
      if (form === 1) {
        let a = r.int(-2, 2), b = r.int(-2, 2); if (!a && !b) a = 1;
        const p = invN(a, b), s = a * a + b * b;
        return {
          q: [`Find the point $p = \\sigma_N^{-1}(w)$ of the unit sphere whose chart coordinates are $w = (${a}, ${b})$. Give $x$, $y$, $z$.`, `チャート座標が $w = (${a}, ${b})$ である単位球面上の点 $p = \\sigma_N^{-1}(w)$ を求めてください。$x$、$y$、$z$ を答えてください。`],
          a: { type: 'tuple', v: p, labels: ['$x$', '$y$', '$z$'], tol: 1e-3 },
          hint: ['$\\sigma_N^{-1}(u,v) = \\dfrac{(2u,\\ 2v,\\ u^2+v^2-1)}{u^2+v^2+1}$.', '$\\sigma_N^{-1}(u,v) = \\dfrac{(2u,\\ 2v,\\ u^2+v^2-1)}{u^2+v^2+1}$ です。'],
          sol: [[`$|w|^2 = ${s}$, so the denominator is $${s + 1}$.`, `$|w|^2 = ${s}$ なので分母は $${s + 1}$ です。`], [`$p = ${vecTeX(pt(a, b))}$.`, `$p = ${vecTeX(pt(a, b))}$ です。`], [`Check: $x^2+y^2+z^2 = 1$, and $z ${s > 1 ? '> 0' : s < 1 ? '< 0' : '= 0'}$ because $|w| ${s > 1 ? '> 1' : s < 1 ? '< 1' : '= 1'}$: points outside the equator circle come from the northern hemisphere.`, `確かめ：$x^2+y^2+z^2 = 1$ で、$|w| ${s > 1 ? '> 1' : s < 1 ? '< 1' : '= 1'}$ なので $z ${s > 1 ? '> 0' : s < 1 ? '< 0' : '= 0'}$ です。赤道の円の外側の点は北半球から来ます。`]],
        };
      }
      const al = r.pick([20, 30, 40, 45, 50, 60, 70, 80, 100, 110, 120, 135, 150]), chart = r.int(0, 1), z0 = Math.cos(al * D2R);
      const R = chart === 0 ? Math.sqrt((1 + z0) / (1 - z0)) : Math.sqrt((1 - z0) / (1 + z0));
      const set = al <= 90 ? { lat: 90, lon: 0, rad: al, t: 0 } : { lat: -90, lon: 0, rad: 180 - al, t: 0 };
      return {
        q: [`The circle of points at angular distance $${al}^\\circ$ from the north pole is a circle of latitude. What is the radius of its image in the chart $\\sigma_${chart ? 'S' : 'N'}$? Give 3 decimals.`, `北極からの角距離が $${al}^\\circ$ の点の全体は緯線です。チャート $\\sigma_${chart ? 'S' : 'N'}$ でのその像の半径を小数第 3 位まで求めてください。`],
        a: { type: 'num', v: R, tol: 1e-3 },
        hint: [`On the circle $z = \\cos ${al}^\\circ$ and $x^2+y^2 = \\sin^2 ${al}^\\circ$; divide by $1 ${chart ? '+' : '-'} z$.`, `その円の上では $z = \\cos ${al}^\\circ$、$x^2+y^2 = \\sin^2 ${al}^\\circ$ です。$1 ${chart ? '+' : '-'} z$ で割りましょう。`],
        sol: [[`$|w| = \\dfrac{\\sin ${al}^\\circ}{1 ${chart ? '+' : '-'} \\cos ${al}^\\circ} = ${chart ? `\\tan(${al}^\\circ/2)` : `\\cot(${al}^\\circ/2)`}$.`, `$|w| = \\dfrac{\\sin ${al}^\\circ}{1 ${chart ? '+' : '-'} \\cos ${al}^\\circ} = ${chart ? `\\tan(${al}^\\circ/2)` : `\\cot(${al}^\\circ/2)`}$ です。`], [`That is $${n(R, 3)}$, the same for every point of the circle, so the image is a circle of that radius about the origin.`, `これは $${n(R, 3)}$ で、円上のどの点でも同じなので、像は原点を中心とするこの半径の円です。`], [`Circles near the pole of projection become very large: the ${chart ? 'south' : 'north'} pole itself goes to infinity.`, `射影の中心の極に近い円はとても大きくなります。${chart ? '南' : '北'}極そのものは無限遠へ行きます。`]],
        set,
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const lat = r.pick([10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60]), lon = r.pick([0, 30, 45, 90, 120, 180, -60, -135]);
        const dist = Math.tan(lat * D2R);
        return {
          q: [`A circle on the sphere has center at latitude $${lat}^\\circ$, longitude $${lon}^\\circ$ and angular radius $${90 - lat}^\\circ$, so it passes through the north pole. Its image in $\\sigma_N$ is a line. How far is that line from the origin? Give 3 decimals.`, `球面上の円の中心が緯度 $${lat}^\\circ$、経度 $${lon}^\\circ$ にあり、角半径は $${90 - lat}^\\circ$ なので、円は北極を通ります。$\\sigma_N$ でのその像は直線です。その直線と原点の距離を小数第 3 位まで求めてください。`],
          a: { type: 'num', v: dist, tol: 1e-3 },
          hint: ['The circle is $\\{x \\in S^2 : n\\cdot x = d\\}$ with $n$ the center and $d = \\cos(\\text{radius})$. Substitute $x = \\sigma_N^{-1}(u,v)$.', '円は $\\{x \\in S^2 : n\\cdot x = d\\}$ で、$n$ は中心、$d$ は角半径の余弦です。$x = \\sigma_N^{-1}(u,v)$ を代入しましょう。'],
          sol: [[`Here $n_3 = \\sin ${lat}^\\circ$ and $d = \\cos ${90 - lat}^\\circ = \\sin ${lat}^\\circ$, so $n_3 = d$: the circle contains $N$.`, `ここで $n_3 = \\sin ${lat}^\\circ$、$d = \\cos ${90 - lat}^\\circ = \\sin ${lat}^\\circ$ なので $n_3 = d$ で、円は $N$ を含みます。`], ['Substituting $\\sigma_N^{-1}$ into $n\\cdot x = d$ gives $(n_3 - d)|w|^2 + 2n_1u + 2n_2v = n_3 + d$; the quadratic term drops out, leaving the line $n_1u + n_2v = d$.', '$n\\cdot x = d$ に $\\sigma_N^{-1}$ を代入すると $(n_3 - d)|w|^2 + 2n_1u + 2n_2v = n_3 + d$ となり、2 次の項が消えて直線 $n_1u + n_2v = d$ が残ります。'], [`Its distance from the origin is $d/\\sqrt{n_1^2+n_2^2} = \\sin ${lat}^\\circ/\\cos ${lat}^\\circ = \\tan ${lat}^\\circ = ${n(dist, 3)}$, whatever the longitude.`, `原点からの距離は $d/\\sqrt{n_1^2+n_2^2} = \\sin ${lat}^\\circ/\\cos ${lat}^\\circ = \\tan ${lat}^\\circ = ${n(dist, 3)}$ で、経度によりません。`]],
          set: { lat, lon, rad: 90 - lat, t: 0 },
        };
      }
      if (form === 1) {
        const area = r.chance(0.5);
        return {
          q: [area ? 'The inverse chart $\\sigma_N^{-1}$ multiplies small areas near $w$ by a factor $J$. Write $J$ as a function of $r = |w|$.' : 'The inverse chart $\\sigma_N^{-1}$ is conformal: at $w$ it stretches every tangent vector by the same factor $\\lambda$. Write $\\lambda$ as a function of $r = |w|$.', area ? '逆チャート $\\sigma_N^{-1}$ は $w$ の近くの小さな面積を $J$ 倍します。$J$ を $r = |w|$ の関数として書いてください。' : '逆チャート $\\sigma_N^{-1}$ は等角です。$w$ ではどの接ベクトルも同じ倍率 $\\lambda$ で伸ばします。$\\lambda$ を $r = |w|$ の関数として書いてください。'],
          a: { type: 'expr', v: area ? '4/(1+r^2)^2' : '2/(1+r^2)', vars: ['r'], dom: { r: [0.1, 3] }, lhs: [area ? '$J(r) =$' : '$\\lambda(r) =$', area ? '$J(r) =$' : '$\\lambda(r) =$'] },
          hint: ['Differentiate $\\sigma_N^{-1}(u,v)$ at a point $(r, 0)$ in the $u$ and $v$ directions.', '点 $(r, 0)$ で $\\sigma_N^{-1}(u,v)$ を $u$ 方向と $v$ 方向に微分しましょう。'],
          sol: [['At $(r,0)$, $\\partial_v\\sigma_N^{-1} = \\left(0, \\tfrac{2}{1+r^2}, 0\\right)$, of length $\\tfrac{2}{1+r^2}$.', '$(r,0)$ で $\\partial_v\\sigma_N^{-1} = \\left(0, \\tfrac{2}{1+r^2}, 0\\right)$ で、長さは $\\tfrac{2}{1+r^2}$ です。'], ['$\\partial_u\\sigma_N^{-1} = \\tfrac{(2(1-r^2),\\ 0,\\ 4r)}{(1+r^2)^2}$ has length $\\tfrac{2\\sqrt{(1-r^2)^2+4r^2}}{(1+r^2)^2} = \\tfrac{2}{1+r^2}$ too, and the two are perpendicular.', '$\\partial_u\\sigma_N^{-1} = \\tfrac{(2(1-r^2),\\ 0,\\ 4r)}{(1+r^2)^2}$ の長さも $\\tfrac{2\\sqrt{(1-r^2)^2+4r^2}}{(1+r^2)^2} = \\tfrac{2}{1+r^2}$ で、二つは直交します。'], [area ? 'So lengths scale by $\\lambda = \\tfrac{2}{1+r^2}$ and areas by $J = \\lambda^2 = \\tfrac{4}{(1+r^2)^2}$; integrating $J$ over the plane gives $4\\pi$, the area of the sphere.' : 'So $\\lambda(r) = \\tfrac{2}{1+r^2}$: lengths are doubled at the origin (the south pole) and shrink to nothing toward infinity (the north pole).', area ? 'したがって長さは $\\lambda = \\tfrac{2}{1+r^2}$ 倍、面積は $J = \\lambda^2 = \\tfrac{4}{(1+r^2)^2}$ 倍です。$J$ を平面全体で積分すると球面の面積 $4\\pi$ になります。' : 'したがって $\\lambda(r) = \\tfrac{2}{1+r^2}$ です。原点（南極）では長さが 2 倍になり、無限遠（北極）に向かって 0 に縮みます。']],
        };
      }
      const lat = r.pick([-40, -20, 0, 10, 20, 30]), lon = r.pick([0, 30, 60, 90, 150, -45]), al = r.pick([20, 25, 30, 35, 40]);
      const nv = latlon(lat * D2R, lon * D2R), d = Math.cos(al * D2R), im = imageCircleN(nv, d), A = nv[2] - d;
      return {
        q: [`A circle on the sphere has center at latitude $${lat}^\\circ$, longitude $${lon}^\\circ$ and angular radius $${al}^\\circ$. Its image in the chart $\\sigma_N$ is a circle. Find its radius to 3 decimals.`, `球面上の円の中心が緯度 $${lat}^\\circ$、経度 $${lon}^\\circ$ にあり、角半径は $${al}^\\circ$ です。チャート $\\sigma_N$ でのその像は円です。その半径を小数第 3 位まで求めてください。`],
        a: { type: 'num', v: im.R, tol: 2e-3 },
        hint: ['Substitute $x = \\sigma_N^{-1}(u,v)$ into $n\\cdot x = d$ and complete the square.', '$n\\cdot x = d$ に $x = \\sigma_N^{-1}(u,v)$ を代入して平方完成します。'],
        sol: [[`With $n = (${n(nv[0], 3)}, ${n(nv[1], 3)}, ${n(nv[2], 3)})$ and $d = \\cos ${al}^\\circ = ${n(d, 4)}$, the equation becomes $A|w|^2 + 2n_1u + 2n_2v - (n_3 + d) = 0$ with $A = n_3 - d = ${n(A, 4)}$.`, `$n = (${n(nv[0], 3)}, ${n(nv[1], 3)}, ${n(nv[2], 3)})$、$d = \\cos ${al}^\\circ = ${n(d, 4)}$ とすると、式は $A|w|^2 + 2n_1u + 2n_2v - (n_3 + d) = 0$（$A = n_3 - d = ${n(A, 4)}$）になります。`], [`Dividing by $A$ and completing the square: center $c = -(n_1, n_2)/A = (${n(im.c[0], 3)}, ${n(im.c[1], 3)})$ and $R^2 = |c|^2 + (n_3 + d)/A$.`, `$A$ で割って平方完成すると、中心 $c = -(n_1, n_2)/A = (${n(im.c[0], 3)}, ${n(im.c[1], 3)})$、$R^2 = |c|^2 + (n_3 + d)/A$ です。`], [`So $R = ${n(im.R, 3)}$. Stereographic projection sends circles to circles; the center of the image is not the image of the center.`, `したがって $R = ${n(im.R, 3)}$ です。立体射影は円を円に写しますが、像の中心は中心の像ではありません。`]],
        set: { lat, lon, rad: al, t: 0 },
      };
    },
  ];

  /* ---------------- sm-tangent-pushforward ---------------- */
  // the torus map F(theta, phi) = ((R + r cos phi) cos theta, (R + r cos phi) sin theta, r sin phi)
  const ANG = [0, 30, 45, 60, 90, 120, 135, 150, 180, 240, 270, 300];
  const RT = { 0: '0', 90: '\\tfrac{\\pi}{2}', 180: '\\pi', 270: '\\tfrac{3\\pi}{2}' };
  const cosD = (a) => Math.round(Math.cos(a * D2R) * 1e12) / 1e12, sinD = (a) => Math.round(Math.sin(a * D2R) * 1e12) / 1e12;
  Q['sm-tangent-pushforward'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const R = r.pick([1.5, 2, 2.5, 3]), ph = r.pick(ANG), which = r.int(0, 1), val = which ? 1 : R + cosD(ph);
        return {
          q: [`For the torus $F(\\theta,\\phi) = \\bigl((R+\\cos\\phi)\\cos\\theta,\\ (R+\\cos\\phi)\\sin\\theta,\\ \\sin\\phi\\bigr)$ with $R = ${n(R)}$, find the length of $\\partial_${which ? '\\phi' : '\\theta'} F$ at a point with $\\phi = ${ph}^\\circ$.`, `トーラス $F(\\theta,\\phi) = \\bigl((R+\\cos\\phi)\\cos\\theta,\\ (R+\\cos\\phi)\\sin\\theta,\\ \\sin\\phi\\bigr)$（$R = ${n(R)}$）について、$\\phi = ${ph}^\\circ$ の点での $\\partial_${which ? '\\phi' : '\\theta'} F$ の長さを求めてください。`],
          a: { type: 'num', v: val, tol: 1e-3 },
          hint: [which ? 'Moving in $\\phi$ runs round the small circle of radius 1.' : 'Moving in $\\theta$ runs round a horizontal circle of radius $R + \\cos\\phi$.', which ? '$\\phi$ 方向の移動は半径 1 の小さな円を回ります。' : '$\\theta$ 方向の移動は半径 $R + \\cos\\phi$ の水平な円を回ります。'],
          sol: [which ? ['$\\partial_\\phi F = (-\\sin\\phi\\cos\\theta,\\ -\\sin\\phi\\sin\\theta,\\ \\cos\\phi)$, a unit vector.', '$\\partial_\\phi F = (-\\sin\\phi\\cos\\theta,\\ -\\sin\\phi\\sin\\theta,\\ \\cos\\phi)$ で、単位ベクトルです。'] : ['$\\partial_\\theta F = (R+\\cos\\phi)(-\\sin\\theta,\\ \\cos\\theta,\\ 0)$.', '$\\partial_\\theta F = (R+\\cos\\phi)(-\\sin\\theta,\\ \\cos\\theta,\\ 0)$ です。'], which ? ['So its length is $1$ at every point, whatever $\\phi$ is.', 'したがって、$\\phi$ によらずどの点でも長さは $1$ です。'] : [`Its length is $R + \\cos ${ph}^\\circ = ${n(R)} ${pm(cosD(ph))} ${n(Math.abs(cosD(ph)), 4)} = ${n(val, 4)}$.`, `長さは $R + \\cos ${ph}^\\circ = ${n(R)} ${pm(cosD(ph))} ${n(Math.abs(cosD(ph)), 4)} = ${n(val, 4)}$ です。`], ['These are the lengths the map $dF_p$ gives to the coordinate vectors of the chart: $F$ stretches the $\\theta$ direction most on the outside of the torus.', 'これらは $dF_p$ がチャートの座標ベクトルに与える長さです。$F$ はトーラスの外側で $\\theta$ 方向を最も大きく伸ばします。']],
          set: { R, ph, th: 40, va: which ? 90 : 0, vl: 1, bend: 0.8 },
        };
      }
      if (form === 1) {
        const a = r.nz(-3, 3), b = r.nz(-3, 3), c = r.nz(-4, 4), d = r.int(-4, 4), t0 = r.pick([0.5, 1, 2]), p0 = r.pick([1, 1.5, 3]);
        return {
          q: [`In the chart, a curve on the torus is $\\gamma(t) = \\bigl(${n(t0)} ${pm(a)} ${co(a)}t ${pm(c)} ${co(c)}t^2,\\ ${n(p0)} ${pm(b)} ${co(b)}t${d ? ` ${pm(d)} ${co(d)}t^2` : ''}\\bigr)$. Which tangent vector $v = (a, b) = a\\,\\partial_\\theta + b\\,\\partial_\\phi$ does it define at $p = \\gamma(0)$?`, `チャートで、トーラス上の曲線が $\\gamma(t) = \\bigl(${n(t0)} ${pm(a)} ${co(a)}t ${pm(c)} ${co(c)}t^2,\\ ${n(p0)} ${pm(b)} ${co(b)}t${d ? ` ${pm(d)} ${co(d)}t^2` : ''}\\bigr)$ で与えられています。$p = \\gamma(0)$ でこの曲線が定める接ベクトル $v = (a, b) = a\\,\\partial_\\theta + b\\,\\partial_\\phi$ は何ですか。`],
          a: { type: 'tuple', v: [a, b], labels: ['$a$', '$b$'], tol: 1e-6 },
          hint: ['A tangent vector is the velocity $\\gamma\'(0)$; the $t^2$ terms do not contribute.', '接ベクトルは速度 $\\gamma\'(0)$ です。$t^2$ の項は寄与しません。'],
          sol: [[`Differentiating, $\\gamma'(t) = (${a} ${pm(c)} ${2 * Math.abs(c)}t,\\ ${b}${d ? ` ${pm(d)} ${2 * Math.abs(d)}t` : ''})$.`, `微分すると $\\gamma'(t) = (${a} ${pm(c)} ${2 * Math.abs(c)}t,\\ ${b}${d ? ` ${pm(d)} ${2 * Math.abs(d)}t` : ''})$ です。`], [`At $t = 0$, $v = (${a}, ${b})$.`, `$t = 0$ で $v = (${a}, ${b})$ です。`], ['Every curve with this first-order part defines the same tangent vector; that is exactly what the three curves in the figure show.', '1 次の部分が同じ曲線はどれも同じ接ベクトルを定めます。図の 3 本の曲線が示しているのはまさにこのことです。']],
        };
      }
      const k = r.int(1, 4), kind = r.int(0, 2);
      const names = [[`the sphere $S^{${k + 1}}$`, `球面 $S^{${k + 1}}$`, k + 1], [`the torus $T^{${k + 1}} = (S^1)^{${k + 1}}$`, `トーラス $T^{${k + 1}} = (S^1)^{${k + 1}}$`, k + 1], [`the product $S^2 \\times S^{${k}}$`, `直積 $S^2 \\times S^{${k}}$`, k + 2]][kind];
      return {
        q: [`What is the dimension of the tangent space $T_pM$ at a point of ${names[0]}?`, `${names[1]}の点での接空間 $T_pM$ の次元はいくつですか。`],
        a: { type: 'int', v: names[2] },
        hint: ['The tangent space of an $n$-manifold is an $n$-dimensional vector space: a chart identifies it with $\\mathbb R^n$.', '$n$ 次元多様体の接空間は $n$ 次元のベクトル空間です。チャートによって $\\mathbb R^n$ と同一視されます。'],
        sol: [[`The manifold has dimension ${names[2]}: ${kind === 2 ? 'dimensions add under products' : 'it is covered by charts onto open sets of $\\mathbb R^{' + names[2] + '}$'}.`, `この多様体の次元は ${names[2]} です。${kind === 2 ? '直積では次元が足し合わされます。' : '$\\mathbb R^{' + names[2] + '}$ の開集合へのチャートで覆われるからです。'}`], [`So $\\dim T_pM = ${names[2]}$, the number of independent velocities of curves through $p$.`, `したがって $\\dim T_pM = ${names[2]}$ で、$p$ を通る曲線の独立な速度の数です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const R = r.pick([1.5, 2, 2.5, 3]), ph = r.pick(ANG), va = r.pick([0, 30, 45, 60, 90, 120, 135, 150, 210, 300]), vl = r.pick([0.5, 1]);
        const a = vl * cosD(va), b = vl * sinD(va), A = R + cosD(ph), L = Math.sqrt(a * a * A * A + b * b);
        return {
          q: [`On the torus with $R = ${n(R)}$ (and small radius 1), take $p$ with $\\phi = ${ph}^\\circ$ and the tangent vector $v$ of length $${n(vl)}$ in the chart pointing at angle $${va}^\\circ$ from the $\\theta$ axis. Find $|dF_p(v)|$ to 3 decimals.`, `$R = ${n(R)}$（小さい半径は 1）のトーラスで、$\\phi = ${ph}^\\circ$ の点 $p$ と、チャートで長さ $${n(vl)}$、$\\theta$ 軸から $${va}^\\circ$ の向きの接ベクトル $v$ を考えます。$|dF_p(v)|$ を小数第 3 位まで求めてください。`],
          a: { type: 'num', v: L, tol: 1e-3 },
          hint: ['$dF_p(v) = a\\,\\partial_\\theta F + b\\,\\partial_\\phi F$, and the two columns are perpendicular.', '$dF_p(v) = a\\,\\partial_\\theta F + b\\,\\partial_\\phi F$ で、二つの列は直交しています。'],
          sol: [[`$v = (a, b) = (${n(a, 4)}, ${n(b, 4)})$.`, `$v = (a, b) = (${n(a, 4)}, ${n(b, 4)})$ です。`], [`$|\\partial_\\theta F| = R + \\cos\\phi = ${n(A, 4)}$ and $|\\partial_\\phi F| = 1$, at right angles, so $|dF_p(v)|^2 = a^2(R+\\cos\\phi)^2 + b^2 = ${n(L * L, 4)}$.`, `$|\\partial_\\theta F| = R + \\cos\\phi = ${n(A, 4)}$、$|\\partial_\\phi F| = 1$ で互いに直交するので、$|dF_p(v)|^2 = a^2(R+\\cos\\phi)^2 + b^2 = ${n(L * L, 4)}$ です。`], [`So $|dF_p(v)| = ${n(L, 3)}$: the metric $g = \\mathrm{diag}\\bigl((R+\\cos\\phi)^2, 1\\bigr)$ that $F$ pulls back measures chart vectors.`, `したがって $|dF_p(v)| = ${n(L, 3)}$ です。$F$ が引き戻す計量 $g = \\mathrm{diag}\\bigl((R+\\cos\\phi)^2, 1\\bigr)$ がチャートのベクトルの長さを測ります。`]],
          set: { R, ph, va, vl, th: 40, bend: 0.8 },
        };
      }
      if (form === 1) {
        const R = r.pick([2, 3]), th = r.pick([0, 90, 180, 270]), ph = r.pick([0, 90, 180, 270]), a = r.nz(-2, 2), b = r.nz(-2, 2), c = r.int(-3, 3), comp = r.int(0, 2);
        const A = R + cosD(ph), w = [-a * A * sinD(th) - b * sinD(ph) * cosD(th), a * A * cosD(th) - b * sinD(ph) * sinD(th), b * cosD(ph)], val = Math.round(w[comp] * 1e9) / 1e9;
        const xyz = ['x', 'y', 'z'][comp];
        return {
          q: [`On the torus with $R = ${R}$ (small radius 1), the curve $\\gamma(t) = \\bigl(${lin(RT[th], a)} ${pm(c)} ${co(c)}t^2,\\ ${lin(RT[ph], b)}\\bigr)$ is given in the chart (angles in radians). Find the $${xyz}$ component of the velocity of $F\\circ\\gamma$ at $t = 0$.`, `$R = ${R}$（小さい半径は 1）のトーラスで、チャートで曲線 $\\gamma(t) = \\bigl(${lin(RT[th], a)} ${pm(c)} ${co(c)}t^2,\\ ${lin(RT[ph], b)}\\bigr)$ が与えられています（角度の単位はラジアンです）。$t = 0$ での $F\\circ\\gamma$ の速度の $${xyz}$ 成分を求めてください。`],
          a: { type: 'num', v: val, tol: 1e-3 },
          hint: ['By the chain rule, $(F\\circ\\gamma)\'(0) = dF_p(\\gamma\'(0)) = a\\,\\partial_\\theta F + b\\,\\partial_\\phi F$.', '連鎖律より $(F\\circ\\gamma)\'(0) = dF_p(\\gamma\'(0)) = a\\,\\partial_\\theta F + b\\,\\partial_\\phi F$ です。'],
          sol: [[`$\\gamma'(0) = (${a}, ${b})$; the $t^2$ term does not matter.`, `$\\gamma'(0) = (${a}, ${b})$ で、$t^2$ の項は関係しません。`], [`At $\\theta = ${RT[th]}$, $\\phi = ${RT[ph]}$: $\\partial_\\theta F = ${n(A)}(${n(-sinD(th) + 0)}, ${n(cosD(th) + 0)}, 0)$ and $\\partial_\\phi F = (${n(-sinD(ph) * cosD(th) + 0)}, ${n(-sinD(ph) * sinD(th) + 0)}, ${n(cosD(ph) + 0)})$.`, `$\\theta = ${RT[th]}$、$\\phi = ${RT[ph]}$ で $\\partial_\\theta F = ${n(A)}(${n(-sinD(th) + 0)}, ${n(cosD(th) + 0)}, 0)$、$\\partial_\\phi F = (${n(-sinD(ph) * cosD(th) + 0)}, ${n(-sinD(ph) * sinD(th) + 0)}, ${n(cosD(ph) + 0)})$ です。`], [`So $(F\\circ\\gamma)'(0) = (${n(Math.round(w[0] * 1e9) / 1e9)}, ${n(Math.round(w[1] * 1e9) / 1e9)}, ${n(Math.round(w[2] * 1e9) / 1e9)})$ and its $${xyz}$ component is $${n(val)}$.`, `したがって $(F\\circ\\gamma)'(0) = (${n(Math.round(w[0] * 1e9) / 1e9)}, ${n(Math.round(w[1] * 1e9) / 1e9)}, ${n(Math.round(w[2] * 1e9) / 1e9)})$ で、$${xyz}$ 成分は $${n(val)}$ です。`]],
          set: { R, th, ph, va: Math.round(((Math.atan2(b, a) / D2R) + 360) % 360), vl: 1, bend: 0.8 },
        };
      }
      const R = r.pick([1.5, 2, 2.5, 3]), ph = r.pick(ANG), A = R + cosD(ph), which = r.int(0, 1);
      return {
        q: [which ? `On the torus with $R = ${n(R)}$ (small radius 1), find $\\sqrt{\\det g}$, the area of the parallelogram spanned by $\\partial_\\theta F$ and $\\partial_\\phi F$, at $\\phi = ${ph}^\\circ$.` : `On the torus with $R = ${n(R)}$ (small radius 1), find the entry $g_{\\theta\\theta} = \\partial_\\theta F\\cdot\\partial_\\theta F$ of the metric at $\\phi = ${ph}^\\circ$.`, which ? `$R = ${n(R)}$（小さい半径は 1）のトーラスで、$\\phi = ${ph}^\\circ$ における $\\sqrt{\\det g}$、つまり $\\partial_\\theta F$ と $\\partial_\\phi F$ が張る平行四辺形の面積を求めてください。` : `$R = ${n(R)}$（小さい半径は 1）のトーラスで、$\\phi = ${ph}^\\circ$ における計量の成分 $g_{\\theta\\theta} = \\partial_\\theta F\\cdot\\partial_\\theta F$ を求めてください。`],
        a: { type: 'num', v: which ? A : A * A, tol: 1e-3 },
        hint: ['$g = \\begin{pmatrix} (R+\\cos\\phi)^2 & 0 \\\\ 0 & 1 \\end{pmatrix}$.', '$g = \\begin{pmatrix} (R+\\cos\\phi)^2 & 0 \\\\ 0 & 1 \\end{pmatrix}$ です。'],
        sol: [[`$R + \\cos ${ph}^\\circ = ${n(A, 4)}$.`, `$R + \\cos ${ph}^\\circ = ${n(A, 4)}$ です。`], [which ? `$\\det g = (R+\\cos\\phi)^2\\cdot 1$, so $\\sqrt{\\det g} = ${n(A, 4)}$.` : `$g_{\\theta\\theta} = (R+\\cos\\phi)^2 = ${n(A * A, 4)}$.`, which ? `$\\det g = (R+\\cos\\phi)^2\\cdot 1$ なので $\\sqrt{\\det g} = ${n(A, 4)}$ です。` : `$g_{\\theta\\theta} = (R+\\cos\\phi)^2 = ${n(A * A, 4)}$ です。`], ['The metric is what $dF$ leaves behind in the chart: it turns chart velocities into lengths and chart rectangles into areas.', '計量は $dF$ がチャートに残すものです。チャートの速度を長さに、チャートの長方形を面積に変えます。']],
        set: { R, ph, th: 40, va: 30, vl: 1, bend: 0.8 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [R, rr] = r.pick([[1, 1], [1, 2], [0.5, 1], [1.5, 2], [1, 1.25], [2, 2.5], [0.6, 1.2]]), ph = Math.acos(-R / rr) / D2R;
        return {
          q: [`The map $F(\\theta,\\phi) = \\bigl((R+r\\cos\\phi)\\cos\\theta,\\ (R+r\\cos\\phi)\\sin\\theta,\\ r\\sin\\phi\\bigr)$ with $R = ${n(R)}$, $r = ${n(rr)}$ is not an immersion everywhere. At which $\\phi$ in $[0^\\circ, 180^\\circ]$ does $dF$ have rank 1? Answer in degrees to 2 decimals.`, `写像 $F(\\theta,\\phi) = \\bigl((R+r\\cos\\phi)\\cos\\theta,\\ (R+r\\cos\\phi)\\sin\\theta,\\ r\\sin\\phi\\bigr)$（$R = ${n(R)}$、$r = ${n(rr)}$）は至るところでははめ込みではありません。$[0^\\circ, 180^\\circ]$ のどの $\\phi$ で $dF$ の階数が 1 になりますか。度で小数第 2 位まで答えてください。`],
          a: { type: 'num', v: ph, tol: 0.01, unit: ['°', '°'] },
          hint: ['$\\partial_\\phi F$ never vanishes; $\\partial_\\theta F$ has length $|R + r\\cos\\phi|$.', '$\\partial_\\phi F$ は決して 0 になりません。$\\partial_\\theta F$ の長さは $|R + r\\cos\\phi|$ です。'],
          sol: [['The columns $\\partial_\\theta F$ and $\\partial_\\phi F$ are perpendicular and $|\\partial_\\phi F| = r > 0$, so the rank drops exactly where $\\partial_\\theta F = 0$.', '列 $\\partial_\\theta F$ と $\\partial_\\phi F$ は直交し、$|\\partial_\\phi F| = r > 0$ なので、階数が下がるのはちょうど $\\partial_\\theta F = 0$ のところです。'], [`$R + r\\cos\\phi = 0$ gives $\\cos\\phi = -${n(R / rr, 4)}$, so $\\phi = ${n(ph, 2)}^\\circ$.`, `$R + r\\cos\\phi = 0$ より $\\cos\\phi = -${n(R / rr, 4)}$、したがって $\\phi = ${n(ph, 2)}^\\circ$ です。`], [R === rr ? 'This is the horn torus: the whole circle $\\phi = \\pi$ is crushed to the origin, where the surface has a singular point.' : 'Since $R < r$ the tube passes through the axis: the circles at this $\\phi$ (and at $-\\phi$) are crushed to points on the axis, and the surface crosses itself.', R === rr ? 'これは角のあるトーラスです。円 $\\phi = \\pi$ 全体が原点につぶれ、そこで曲面は特異点をもちます。' : '$R < r$ なので管が軸を通り抜けます。この $\\phi$（と $-\\phi$）の円は軸上の点につぶれ、曲面は自分自身と交わります。']],
          ...(R === 1 && rr === 1 ? { set: { R: 1, ph: 180, th: 40, va: 30, vl: 1, bend: 0.8 } } : {}),
        };
      }
      if (form === 1) {
        const R = r.pick([2, 2.5, 3]), k = r.pick([1, 2, 3]);
        return {
          q: [`On the torus with $R = ${R}$ (small radius 1), the chart curve $\\gamma(t) = (t,\\ ${k === 1 ? '' : k}t)$ is a closed curve that winds once round the axis and ${k === 1 ? 'once' : k + ' times'} round the tube. Write the speed $|(F\\circ\\gamma)'(t)|$ as a function of $t$.`, `$R = ${R}$（小さい半径は 1）のトーラスで、チャートの曲線 $\\gamma(t) = (t,\\ ${k === 1 ? '' : k}t)$ は、軸のまわりを 1 回、管のまわりを ${k} 回まわる閉曲線です。速さ $|(F\\circ\\gamma)'(t)|$ を $t$ の関数として書いてください。`],
          a: { type: 'expr', v: `sqrt((${R}+cos(${k}*t))^2+${k * k})`, vars: ['t'], dom: { t: [0, 6.2] }, lhs: ["$|(F\\circ\\gamma)'(t)| =$", "$|(F\\circ\\gamma)'(t)| =$"] },
          hint: ['The velocity is $dF_{\\gamma(t)}(1, k)$; use the metric $g = \\mathrm{diag}\\bigl((R+\\cos\\phi)^2, 1\\bigr)$ at $\\phi = kt$.', '速度は $dF_{\\gamma(t)}(1, k)$ です。$\\phi = kt$ での計量 $g = \\mathrm{diag}\\bigl((R+\\cos\\phi)^2, 1\\bigr)$ を使いましょう。'],
          sol: [[`$\\gamma'(t) = (1, ${k})$ at the point $\\phi = ${k === 1 ? '' : k}t$.`, `$\\gamma'(t) = (1, ${k})$ で、点は $\\phi = ${k === 1 ? '' : k}t$ です。`], [`$|dF(1, ${k})|^2 = 1^2(R+\\cos\\phi)^2 + ${k}^2$, since the columns are perpendicular with lengths $R + \\cos\\phi$ and 1.`, `列は直交し、長さは $R + \\cos\\phi$ と 1 なので $|dF(1, ${k})|^2 = 1^2(R+\\cos\\phi)^2 + ${k}^2$ です。`], [`So the speed is $\\sqrt{(${R}+\\cos ${k === 1 ? '' : k}t)^2 + ${k * k}}$: fastest on the outside of the torus, slowest on the inside.`, `したがって速さは $\\sqrt{(${R}+\\cos ${k === 1 ? '' : k}t)^2 + ${k * k}}$ です。トーラスの外側で最も速く、内側で最も遅くなります。`]],
          set: { R, th: 0, ph: 0, va: Math.round(Math.atan2(k, 1) / D2R), vl: 1, bend: 0 },
        };
      }
      const R = r.pick([2, 2.5, 3, 4]), rr = r.pick([0.5, 1, 1.5]), half = r.int(0, 1), val = half ? 2 * Math.PI * rr * (Math.PI * R + 2 * rr) : 4 * Math.PI * Math.PI * R * rr;
      return {
        q: [half ? `For the torus with $R = ${n(R)}$ and $r = ${n(rr)}$, find the area of its outer half, the part with $-\\tfrac{\\pi}{2} \\le \\phi \\le \\tfrac{\\pi}{2}$, by integrating $\\sqrt{\\det g}$ over the chart. Give 2 decimals.` : `For the torus with $R = ${n(R)}$ and $r = ${n(rr)}$, find its total area by integrating $\\sqrt{\\det g}$ over the chart. Give 2 decimals.`, half ? `$R = ${n(R)}$、$r = ${n(rr)}$ のトーラスについて、外側の半分（$-\\tfrac{\\pi}{2} \\le \\phi \\le \\tfrac{\\pi}{2}$ の部分）の面積を、チャート上で $\\sqrt{\\det g}$ を積分して求めてください。小数第 2 位まで答えてください。` : `$R = ${n(R)}$、$r = ${n(rr)}$ のトーラスの全面積を、チャート上で $\\sqrt{\\det g}$ を積分して求めてください。小数第 2 位まで答えてください。`],
        a: { type: 'num', v: val, tol: 0.01 },
        hint: ['$\\sqrt{\\det g} = r(R + r\\cos\\phi)$; the $\\theta$ integral gives a factor $2\\pi$.', '$\\sqrt{\\det g} = r(R + r\\cos\\phi)$ です。$\\theta$ の積分で $2\\pi$ 倍になります。'],
        sol: [['With small radius $r$, $|\\partial_\\theta F| = R + r\\cos\\phi$ and $|\\partial_\\phi F| = r$, perpendicular, so $\\sqrt{\\det g} = r(R + r\\cos\\phi)$.', '小さい半径を $r$ とすると $|\\partial_\\theta F| = R + r\\cos\\phi$、$|\\partial_\\phi F| = r$ で直交するので、$\\sqrt{\\det g} = r(R + r\\cos\\phi)$ です。'], [half ? `$\\int_0^{2\\pi}\\!\\int_{-\\pi/2}^{\\pi/2} r(R + r\\cos\\phi)\\,d\\phi\\,d\\theta = 2\\pi r(\\pi R + 2r)$.` : `$\\int_0^{2\\pi}\\!\\int_0^{2\\pi} r(R + r\\cos\\phi)\\,d\\phi\\,d\\theta = 4\\pi^2 Rr$, since $\\cos\\phi$ integrates to 0.`, half ? `$\\int_0^{2\\pi}\\!\\int_{-\\pi/2}^{\\pi/2} r(R + r\\cos\\phi)\\,d\\phi\\,d\\theta = 2\\pi r(\\pi R + 2r)$ です。` : `$\\cos\\phi$ の積分は 0 なので $\\int_0^{2\\pi}\\!\\int_0^{2\\pi} r(R + r\\cos\\phi)\\,d\\phi\\,d\\theta = 4\\pi^2 Rr$ です。`], [`That is $${n(val, 2)}$.${half ? ' The outer half is larger than the inner half by $8\\pi r^2$.' : ' It is the length $2\\pi R$ of the core circle times the circumference $2\\pi r$ of the tube (Pappus).'}`, `値は $${n(val, 2)}$ です。${half ? '外側の半分は内側の半分より $8\\pi r^2$ だけ大きくなります。' : 'これは中心の円の長さ $2\\pi R$ と管の周の長さ $2\\pi r$ の積です（パップスの定理）。'}`]],
      };
    },
  ];

  /* ---------------- sm-vector-fields ---------------- */
  const SURF = (g) => (g === 0 ? ['the sphere $S^2$', '球面 $S^2$'] : g === 1 ? ['the torus $T^2$', 'トーラス $T^2$'] : [`the closed orientable surface $\\Sigma_${g}$ of genus ${g}`, `種数 ${g} の向き付け可能な閉曲面 $\\Sigma_${g}$`]);
  const PLANAR = [
    { f: '(x,\\ y)', i: 1, en: 'a source', ja: '湧き出し' },
    { f: '(-x,\\ -y)', i: 1, en: 'a sink', ja: '吸い込み' },
    { f: '(-y,\\ x)', i: 1, en: 'a center', ja: '渦心' },
    { f: '(x,\\ -y)', i: -1, en: 'a saddle', ja: '鞍点' },
    { f: '(x^2-y^2,\\ 2xy)', i: 2, en: 'the field $z^2$', ja: 'ベクトル場 $z^2$' },
    { f: '(x^2-y^2,\\ -2xy)', i: -2, en: 'the field $\\bar z^2$', ja: 'ベクトル場 $\\bar z^2$' },
    { f: '(x-y,\\ x+y)', i: 1, en: 'a spiral source', ja: 'らせん状の湧き出し' },
    { f: '(x^3-3xy^2,\\ 3x^2y-y^3)', i: 3, en: 'the field $z^3$', ja: 'ベクトル場 $z^3$' },
  ];
  Q['sm-vector-fields'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const g = r.int(0, 5), chi = 2 - 2 * g, S = SURF(g);
        return {
          q: [`A tangent vector field on ${S[0]} has finitely many zeros. What is the sum of their indices?`, `${S[1]}上の接ベクトル場の零点が有限個です。それらの指数の和はいくつですか。`],
          a: { type: 'int', v: chi },
          hint: ['Poincaré–Hopf: the sum is the Euler characteristic, $\\chi(\\Sigma_g) = 2 - 2g$.', 'ポアンカレ・ホップの定理により、和はオイラー標数 $\\chi(\\Sigma_g) = 2 - 2g$ です。'],
          sol: [[`The surface has genus ${g}, so $\\chi = 2 - 2\\cdot${g} = ${chi}$.`, `この曲面の種数は ${g} なので $\\chi = 2 - 2\\cdot${g} = ${chi}$ です。`], [`By the Poincaré–Hopf theorem the indices add up to $${chi}$, whatever the field.`, `ポアンカレ・ホップの定理により、ベクトル場によらず指数の和は $${chi}$ です。`]],
          ...(g < 2 ? { set: g === 0 ? { mode: 2, beta: 0 } : { mode: 5, beta: 0 } } : {}),
        };
      }
      if (form === 1) {
        const z = r.pick(PLANAR);
        return {
          q: [`What is the index at the origin of the planar vector field $X(x,y) = ${z.f}$?`, `平面のベクトル場 $X(x,y) = ${z.f}$ の原点での指数はいくつですか。`],
          a: { type: 'int', v: z.i },
          hint: ['Follow the direction of $X$ once round a small circle about the origin and count its turns, counterclockwise positive.', '原点のまわりの小さな円を一周するとき、$X$ の向きが何回まわるかを数えます。反時計回りが正です。'],
          sol: [[`The origin is ${z.en}.`, `原点は${z.ja}です。`], [`Going once round the circle, the field turns ${Math.abs(z.i) === 1 ? 'once' : Math.abs(z.i) + ' times'} ${z.i > 0 ? 'in the same direction' : 'in the opposite direction'}, so the index is $${z.i}$.`, `円を一周すると、ベクトル場は${z.i > 0 ? '同じ向き' : '逆向き'}に ${Math.abs(z.i)} 回まわるので、指数は $${z.i}$ です。`]],
        };
      }
      const g = r.pick([0, 1, 2, 3]), S = SURF(g), can = g === 1;
      return {
        q: [`Does ${S[0]} carry a continuous tangent vector field with no zeros?`, `${S[1]}には、零点をもたない連続な接ベクトル場がありますか。`],
        a: { type: 'choice', opts: [['Yes', 'はい'], ['No', 'いいえ']], v: can ? 0 : 1, fixed: true },
        hint: ['A field with no zeros has index sum 0.', '零点のないベクトル場の指数の和は 0 です。'],
        sol: [[`A field with no zeros would have index sum $0$, but $\\chi = ${2 - 2 * g}$.`, `零点のないベクトル場の指数の和は $0$ ですが、$\\chi = ${2 - 2 * g}$ です。`], [can ? 'On the torus $\\chi = 0$ and the rotation about the axis has no zeros, so yes.' : `Since $\\chi \\ne 0$, every continuous tangent field has a zero${g === 0 ? ': this is the hairy ball theorem' : ''}.`, can ? 'トーラスでは $\\chi = 0$ で、軸のまわりの回転には零点がないので、あります。' : `$\\chi \\ne 0$ なので、どの連続な接ベクトル場にも零点があります${g === 0 ? '。これが毛玉の定理です' : ''}。`]],
        ...(g < 2 ? { set: g === 0 ? { mode: 0, beta: 0 } : { mode: 4, beta: 0 } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const g = r.int(0, 3), chi = 2 - 2 * g, k = r.int(Math.max(1, chi + 1), chi + 6), s = k - chi, S = SURF(g);
        return {
          q: [`A vector field on ${S[0]} has only sources, sinks and saddles as zeros. ${k === 1 ? 'Exactly one of its zeros is a source or a sink.' : `In all, ${k} of its zeros are sources or sinks.`} How many saddles are there?`, `${S[1]}上のベクトル場の零点は湧き出し、吸い込み、鞍点だけです。湧き出しと吸い込みは合わせて ${k} 個あります。鞍点はいくつありますか。`],
          a: { type: 'int', v: s },
          hint: ['Sources and sinks have index $+1$, saddles $-1$.', '湧き出しと吸い込みの指数は $+1$、鞍点は $-1$ です。'],
          sol: [[`Poincaré–Hopf: $(\\text{sources} + \\text{sinks}) - \\text{saddles} = \\chi = ${chi}$.`, `ポアンカレ・ホップの定理より $(\\text{湧き出し} + \\text{吸い込み}) - \\text{鞍点} = \\chi = ${chi}$ です。`], [`So the number of saddles is $${k} - (${chi}) = ${s}$.`, `したがって鞍点の数は $${k} - (${chi}) = ${s}$ です。`]],
          ...(g === 0 && k === 4 ? { set: { mode: 2, beta: 0 } } : {}),
        };
      }
      if (form === 1) {
        const g = r.int(1, 6), ask = r.int(0, 1), tot = 2 + 2 * g;
        return {
          q: [ask ? `A surface of genus ${g} stands upright in space, like a doughnut${g > 1 ? ` with ${g} holes` : ''} stood on its rim, and the height function has only nondegenerate critical points: one maximum, one minimum and saddles. How many critical points are there in all?` : `A surface of genus ${g} stands upright in space, like a doughnut${g > 1 ? ` with ${g} holes` : ''} stood on its rim, and the height function has only nondegenerate critical points: one maximum, one minimum and saddles. How many saddles are there?`, ask ? `種数 ${g} の曲面が、${g > 1 ? `穴が ${g} 個の` : ''}ドーナツを縁で立てたように空間に立っていて、高さ関数の臨界点はどれも非退化で、最大点 1 個、最小点 1 個と鞍点だけです。臨界点は全部でいくつありますか。` : `種数 ${g} の曲面が、${g > 1 ? `穴が ${g} 個の` : ''}ドーナツを縁で立てたように空間に立っていて、高さ関数の臨界点はどれも非退化で、最大点 1 個、最小点 1 個と鞍点だけです。鞍点はいくつありますか。`],
          a: { type: 'int', v: ask ? tot : 2 * g },
          hint: ['The zeros of the gradient are the critical points; apply Poincaré–Hopf.', '勾配の零点が臨界点です。ポアンカレ・ホップの定理を使いましょう。'],
          sol: [['The maximum and minimum have index $+1$, each saddle $-1$.', '最大点と最小点の指数は $+1$、鞍点はそれぞれ $-1$ です。'], [`$2 - s = 2 - 2\\cdot ${g}$, so $s = ${2 * g}$ saddles${ask ? ` and $${tot}$ critical points in all` : ''}.`, `$2 - s = 2 - 2\\cdot ${g}$ なので鞍点は $s = ${2 * g}$ 個です${ask ? `。臨界点は全部で $${tot}$ 個です` : ''}。`], ['Each hole contributes two saddles, one at the bottom and one at the top of the hole.', '各穴は鞍点を 2 個、穴の下端と上端に一つずつ与えます。']],
          ...(g === 1 ? { set: { mode: 5, beta: 0 } } : {}),
        };
      }
      const big = r.int(0, 2);
      const cases = [
        { rho: 0.5, lc2: 0, w: -1, en: 'only the saddle at the north pole', ja: '北極の鞍点だけ' },
        { rho: 1.6, lc2: 0, w: 3, en: 'the saddle at the north pole and the four zeros on the equator', ja: '北極の鞍点と赤道上の 4 個の零点' },
        { rho: 0.6, lc2: 90, w: 1, en: 'only the zero at $(1,0,0)$', ja: '$(1,0,0)$ の零点だけ' },
      ][big];
      return {
        q: [`On the sphere take the gradient of $x^2-y^2$, whose zeros are the maxima $\\pm e_x$, the minima $\\pm e_y$ and the saddles $\\pm e_z$. A loop of angular radius $${n(cases.rho)}$ (radians) is drawn around ${cases.lc2 === 0 ? 'the north pole' : 'the point $(1,0,0)$'}. What is the winding number of the field along it?`, `球面上で $x^2-y^2$ の勾配を考えます。零点は最大点 $\\pm e_x$、最小点 $\\pm e_y$、鞍点 $\\pm e_z$ です。${cases.lc2 === 0 ? '北極' : '点 $(1,0,0)$'}のまわりに角半径 $${n(cases.rho)}$（ラジアン）のループを描きます。ループに沿ったベクトル場の回転数はいくつですか。`],
        a: { type: 'int', v: cases.w },
        hint: ['The winding number of a loop is the sum of the indices of the zeros it encloses; the equator is at angular distance $\\pi/2 \\approx 1.571$ from the pole.', 'ループの回転数は、その内側の零点の指数の和です。赤道は極から角距離 $\\pi/2 \\approx 1.571$ にあります。'],
        sol: [[`The loop encloses ${cases.en}.`, `ループの内側にあるのは${cases.ja}です。`], [`Maxima and minima have index $+1$, saddles $-1$, so the winding number is $${cases.w}$.`, `最大点と最小点の指数は $+1$、鞍点は $-1$ なので、回転数は $${cases.w}$ です。`], ['The winding can change only when the loop is moved across a zero.', '回転数が変わるのは、ループが零点を横切るときだけです。']],
        set: { mode: 2, beta: 0, lc1: 0, lc2: cases.lc2, rho: cases.rho },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const g = r.int(2, 7);
        return {
          q: [`On ${SURF(g)[0]} there is a vector field with exactly one zero. What is its index?`, `${SURF(g)[1]}上に、零点をちょうど一つもつベクトル場があります。その指数はいくつですか。`],
          a: { type: 'int', v: 2 - 2 * g },
          hint: ['All of the Euler characteristic sits at the one zero.', 'オイラー標数のすべてが一つの零点に集まります。'],
          sol: [[`By Poincaré–Hopf the only index equals $\\chi = 2 - 2\\cdot${g} = ${2 - 2 * g}$.`, `ポアンカレ・ホップの定理により、ただ一つの指数は $\\chi = 2 - 2\\cdot${g} = ${2 - 2 * g}$ です。`], ['Such fields exist: start from any field with isolated zeros and drag all the zeros into one small disc, where they merge into a single zero whose index is the sum. One zero is the least possible, since $\\chi \\ne 0$.', 'このようなベクトル場は存在します。零点が孤立した任意のベクトル場から始め、すべての零点を小さな円板の中に集めると、指数が和に等しい一つの零点にまとまります。$\\chi \\ne 0$ なので、零点一つが最小です。']],
        };
      }
      if (form === 1) {
        const k = r.int(0, 4);
        return {
          q: [`In the chart $\\sigma_N$ (which misses only the north pole $N$), a vector field on $S^2$ reads $X(w) = w^{${k}}$ ${k === 0 ? '(the constant field $\\partial_u$)' : '(as a complex number)'}, rescaled by a positive function so that it extends continuously to $N$ with an isolated zero there. What is its index at $N$?`, `チャート $\\sigma_N$（北極 $N$ だけを除く）で、$S^2$ 上のベクトル場が $X(w) = w^{${k}}$ ${k === 0 ? '（定数ベクトル場 $\\partial_u$）' : '（複素数として）'}と表され、正の関数を掛けて $N$ まで連続に延び、そこで孤立零点をもつようにしてあります。$N$ での指数はいくつですか。`],
          a: { type: 'int', v: 2 - k },
          hint: ['Rescaling by a positive function changes no direction, hence no index. Add up the indices in the chart first.', '正の関数を掛けても向きは変わらないので、指数も変わりません。まずチャートの中の指数を足しましょう。'],
          sol: [[k === 0 ? 'In the chart the field has no zeros at all.' : `In the chart the only zero is $w = 0$, of index $${k}$ (the field $w^{${k}}$ turns ${k} times round a circle).`, k === 0 ? 'チャートの中ではベクトル場に零点はまったくありません。' : `チャートの中の零点は $w = 0$ だけで、その指数は $${k}$ です（$w^{${k}}$ は円を一周する間に ${k} 回まわります）。`], [`Poincaré–Hopf on $S^2$ requires the total to be 2, so the index at $N$ is $2 - ${k} = ${2 - k}$.`, `$S^2$ 上のポアンカレ・ホップの定理から和は 2 なので、$N$ での指数は $2 - ${k} = ${2 - k}$ です。`], [k === 0 ? 'This is the field in the figure with a single zero: the whole index 2 is pushed to the one point the chart leaves out.' : 'The point at infinity of the chart sees what the chart cannot: all the index not used in the plane.', k === 0 ? 'これは図の、零点が一つだけのベクトル場です。指数 2 全体が、チャートが除く一点に押しやられています。' : 'チャートの無限遠点には、チャートで見えないもの、つまり平面で使われなかった指数のすべてが現れます。']],
          ...(k === 0 ? { set: { mode: 3, beta: 0, lc1: 0, lc2: 0, rho: 0.6 } } : {}),
        };
      }
      const g = r.int(0, 3), chi = 2 - 2 * g, known = r.sample([1, 1, 1, -1, -1, 2], 3), rest = chi - known.reduce((s, x) => s + x, 0);
      return {
        q: [`A vector field on ${SURF(g)[0]} has exactly four zeros. Three of them have indices $${known.join(',\\ ')}$. What is the index of the fourth?`, `${SURF(g)[1]}上のベクトル場の零点はちょうど 4 個です。そのうち 3 個の指数は $${known.join(',\\ ')}$ です。4 個目の指数はいくつですか。`],
        a: { type: 'int', v: rest },
        hint: ['The four indices add up to $\\chi = 2 - 2g$.', '4 個の指数の和は $\\chi = 2 - 2g$ です。'],
        sol: [[`$\\chi = 2 - 2\\cdot${g} = ${chi}$ and the three known indices add up to $${known.reduce((s, x) => s + x, 0)}$.`, `$\\chi = 2 - 2\\cdot${g} = ${chi}$ で、わかっている 3 個の指数の和は $${known.reduce((s, x) => s + x, 0)}$ です。`], [`So the fourth index is $${chi} - (${known.reduce((s, x) => s + x, 0)}) = ${rest}$.`, `したがって 4 個目の指数は $${chi} - (${known.reduce((s, x) => s + x, 0)}) = ${rest}$ です。`], [rest === 0 ? 'An index of 0 is possible: such a zero can be removed by changing the field near it.' : `A zero of index $${rest}$ is ${Math.abs(rest) > 1 ? 'degenerate: it cannot be a simple source, sink or saddle' : 'like a ' + (rest > 0 ? 'source, sink or center' : 'saddle')}.`, rest === 0 ? '指数 0 もありえます。そのような零点は、その近くでベクトル場を変えれば消せます。' : `指数 $${rest}$ の零点は${Math.abs(rest) > 1 ? '退化しています。単純な湧き出し・吸い込み・鞍点ではありえません' : (rest > 0 ? '湧き出し・吸い込み・渦心' : '鞍点') + 'のようなものです'}。`]],
      };
    },
  ];
})();
