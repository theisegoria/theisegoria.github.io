'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig, mat } = P.util;
  const PI = Math.PI, DEG = PI / 180;
  const vec = (v) => `(${n(v[0], 4)},\\ ${n(v[1], 4)})`;
  const solve2 = (e1, e2, v) => { const d = e1[0] * e2[1] - e1[1] * e2[0]; return [(v[0] * e2[1] - v[1] * e2[0]) / d, (e1[0] * v[1] - e1[1] * v[0]) / d]; };

  /* ---------------- covariant-contravariant ---------------- */
  Q['covariant-contravariant'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.pick([1, 1.5, 2]), b = r.pick([1, 1.5, 2, 2.5]), phi = r.pick([45, 60, 90, 120, 135]), g12 = a * b * Math.cos(phi * DEG);
        return {
          q: [`Basis vectors have lengths $|\\mathbf e_1| = ${n(a)}$ and $|\\mathbf e_2| = ${n(b)}$ and meet at $${phi}^\\circ$. What is the metric component $g_{12}$? Three decimals.`, `基底ベクトルの長さが $|\\mathbf e_1| = ${n(a)}$、$|\\mathbf e_2| = ${n(b)}$ で、なす角が $${phi}^\\circ$ です。計量の成分 $g_{12}$ はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: g12, tol: 0.0015 },
          hint: ['$g_{12} = \\mathbf e_1\\cdot\\mathbf e_2 = |\\mathbf e_1||\\mathbf e_2|\\cos\\varphi$.', '$g_{12} = \\mathbf e_1\\cdot\\mathbf e_2 = |\\mathbf e_1||\\mathbf e_2|\\cos\\varphi$ です。'],
          sol: [[`$g_{12} = ${n(a)} \\times ${n(b)} \\times \\cos ${phi}^\\circ$.`, `$g_{12} = ${n(a)} \\times ${n(b)} \\times \\cos ${phi}^\\circ$ です。`], [`$g_{12} = ${n(g12, 3)}$${phi === 90 ? ': perpendicular basis vectors give an off-diagonal zero' : ', so the basis is not orthogonal and the two kinds of components differ'}.`, `$g_{12} = ${n(g12, 3)}$ です。${phi === 90 ? '直交する基底では非対角成分が 0 になります' : '基底は直交していないので、二種類の成分は異なります'}。`]],
          set: { a, b, phi },
        };
      }
      if (form === 1) {
        const g11 = r.int(1, 5), g22 = r.int(1, 5), g12 = r.nz(-2, 2), u1 = r.nz(-3, 3), u2 = r.nz(-3, 3), i = r.int(0, 1);
        const low = [g11 * u1 + g12 * u2, g12 * u1 + g22 * u2];
        return {
          q: [`The metric is $g_{ij} = ${mat([[g11, g12], [g12, g22]])}$ and a vector has contravariant components $v^1 = ${u1}$, $v^2 = ${u2}$. What is $v_${i + 1}$?`, `計量が $g_{ij} = ${mat([[g11, g12], [g12, g22]])}$ で、ベクトルの反変成分が $v^1 = ${u1}$、$v^2 = ${u2}$ です。$v_${i + 1}$ はいくらですか。`],
          a: { type: 'int', v: low[i] },
          hint: ['Lower the index: $v_i = g_{ij}v^j$, a sum over $j$.', '添字を下げます。$v_i = g_{ij}v^j$ で、$j$ について和をとります。'],
          sol: [[`$v_${i + 1} = g_{${i + 1}1}v^1 + g_{${i + 1}2}v^2 = ${i ? g12 : g11}(${u1}) + ${i ? g22 : g12}(${u2})$.`, `$v_${i + 1} = g_{${i + 1}1}v^1 + g_{${i + 1}2}v^2 = ${i ? g12 : g11}(${u1}) + ${i ? g22 : g12}(${u2})$ です。`], [`$v_${i + 1} = ${low[i]}$, the dot product of $\\mathbf v$ with $\\mathbf e_${i + 1}$.`, `$v_${i + 1} = ${low[i]}$ で、$\\mathbf v$ と $\\mathbf e_${i + 1}$ の内積です。`]],
        };
      }
      const k = r.pick([2, 3]), which = r.int(0, 1);
      const opts = which === 0
        ? [[`It is divided by $${k}$`, `$${k}$ で割られる`], [`It is multiplied by $${k}$`, `$${k}$ 倍になる`], ['It does not change', '変わらない']]
        : [[`It is multiplied by $${k}$`, `$${k}$ 倍になる`], [`It is divided by $${k}$`, `$${k}$ で割られる`], ['It does not change', '変わらない']];
      return {
        q: [`The basis vector $\\mathbf e_1$ is made $${k}$ times longer while $\\mathbf e_2$ and the vector $\\mathbf v$ stay fixed. What happens to the ${which === 0 ? 'contravariant component $v^1$' : 'covariant component $v_1$'}?`, `基底ベクトル $\\mathbf e_1$ を $${k}$ 倍の長さにし、$\\mathbf e_2$ とベクトル $\\mathbf v$ はそのままにします。${which === 0 ? '反変成分 $v^1$' : '共変成分 $v_1$'}はどうなりますか。`],
        a: { type: 'choice', opts, v: 0 },
        hint: ['Ask which component rebuilds the vector and which is a dot product.', 'どちらの成分がベクトルを組み立て直し、どちらが内積かを考えます。'],
        sol: [[which === 0 ? `$\\mathbf v = v^1\\mathbf e_1 + v^2\\mathbf e_2$ must still hold, so $${k}$ times the basis vector needs $1/${k}$ as many.` : `$v_1 = \\mathbf v\\cdot\\mathbf e_1$ is linear in $\\mathbf e_1$.`, which === 0 ? `$\\mathbf v = v^1\\mathbf e_1 + v^2\\mathbf e_2$ が成り立ち続けるので、$${k}$ 倍の基底ベクトルなら $1/${k}$ の個数で足ります。` : `$v_1 = \\mathbf v\\cdot\\mathbf e_1$ は $\\mathbf e_1$ について線形です。`], [which === 0 ? 'Contravariant components vary against the basis.' : 'Covariant components vary with the basis.', which === 0 ? '反変成分は基底と逆向きに変わります。' : '共変成分は基底と同じ向きに変わります。']],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      const e1 = [r.int(1, 3), 0], e2 = [r.nz(-2, 2), r.int(1, 3)], v = [r.nz(-3, 3), r.nz(-3, 3)];
      const g = [[e1[0] * e1[0], e1[0] * e2[0]], [e1[0] * e2[0], e2[0] * e2[0] + e2[1] * e2[1]]];
      const up = solve2(e1, e2, v), dn = [v[0] * e1[0], v[0] * e2[0] + v[1] * e2[1]];
      if (form === 0) {
        return {
          q: [`With $\\mathbf e_1 = ${vec(e1)}$ and $\\mathbf e_2 = ${vec(e2)}$, find the contravariant components $(v^1, v^2)$ of $\\mathbf v = ${vec(v)}$. Three decimals.`, `$\\mathbf e_1 = ${vec(e1)}$、$\\mathbf e_2 = ${vec(e2)}$ のとき、$\\mathbf v = ${vec(v)}$ の反変成分 $(v^1, v^2)$ を求めてください。小数第 3 位まで答えてください。`],
          a: { type: 'tuple', v: up, labels: ['$v^1$', '$v^2$'], tol: 0.0015 },
          hint: ['Solve $v^1\\mathbf e_1 + v^2\\mathbf e_2 = \\mathbf v$; the second row involves only $v^2$.', '$v^1\\mathbf e_1 + v^2\\mathbf e_2 = \\mathbf v$ を解きます。2 行目には $v^2$ しか出てきません。'],
          sol: [[`The $y$ row: $${e2[1]}v^2 = ${v[1]}$, so $v^2 = ${n(up[1], 4)}$.`, `$y$ の行から $${e2[1]}v^2 = ${v[1]}$ なので $v^2 = ${n(up[1], 4)}$ です。`], [`The $x$ row: $${e1[0]}v^1 + (${e2[0]})(${n(up[1], 4)}) = ${v[0]}$, so $v^1 = ${n(up[0], 4)}$. These are the parallelogram sides measured in units of the basis vectors.`, `$x$ の行から $${e1[0]}v^1 + (${e2[0]})(${n(up[1], 4)}) = ${v[0]}$ なので $v^1 = ${n(up[0], 4)}$ です。基底ベクトルを単位として測った平行四辺形の辺です。`]],
        };
      }
      if (form === 1) {
        const gi = [[g[1][1], -g[0][1]], [-g[1][0], g[0][0]]].map((row) => row.map((x) => x / (g[0][0] * g[1][1] - g[0][1] * g[1][0])));
        const d1 = [gi[0][0] * e1[0] + gi[0][1] * e2[0], gi[0][0] * e1[1] + gi[0][1] * e2[1]];
        return {
          q: [`With $\\mathbf e_1 = ${vec(e1)}$ and $\\mathbf e_2 = ${vec(e2)}$, find the dual basis vector $\\mathbf e^1$, defined by $\\mathbf e^1\\cdot\\mathbf e_1 = 1$ and $\\mathbf e^1\\cdot\\mathbf e_2 = 0$. Three decimals.`, `$\\mathbf e_1 = ${vec(e1)}$、$\\mathbf e_2 = ${vec(e2)}$ のとき、$\\mathbf e^1\\cdot\\mathbf e_1 = 1$、$\\mathbf e^1\\cdot\\mathbf e_2 = 0$ で定まる双対基底ベクトル $\\mathbf e^1$ を求めてください。小数第 3 位まで答えてください。`],
          a: { type: 'tuple', v: d1, labels: ['$x$', '$y$'], tol: 0.0015 },
          hint: ['$\\mathbf e^1$ is perpendicular to $\\mathbf e_2$; scale it so its dot product with $\\mathbf e_1$ is 1.', '$\\mathbf e^1$ は $\\mathbf e_2$ に垂直です。$\\mathbf e_1$ との内積が 1 になるように長さを決めます。'],
          sol: [[`A vector perpendicular to $\\mathbf e_2$ is $(${e2[1]},\\ ${-e2[0]})$; its dot product with $\\mathbf e_1$ is $${e1[0] * e2[1]}$.`, `$\\mathbf e_2$ に垂直なベクトルは $(${e2[1]},\\ ${-e2[0]})$ で、$\\mathbf e_1$ との内積は $${e1[0] * e2[1]}$ です。`], [`Dividing, $\\mathbf e^1 = ${vec(d1)}$, the same as $g^{11}\\mathbf e_1 + g^{12}\\mathbf e_2$.`, `割ると $\\mathbf e^1 = ${vec(d1)}$ で、$g^{11}\\mathbf e_1 + g^{12}\\mathbf e_2$ と同じです。`]],
        };
      }
      const len2 = dn[0] * up[0] + dn[1] * up[1];
      return {
        q: [`The metric is $g_{ij} = ${mat(g)}$ and $\\mathbf v$ has $v^1 = ${n(up[0], 4)}$, $v^2 = ${n(up[1], 4)}$. Compute the squared length $g_{ij}v^iv^j$. Three decimals.`, `計量が $g_{ij} = ${mat(g)}$ で、$\\mathbf v$ は $v^1 = ${n(up[0], 4)}$、$v^2 = ${n(up[1], 4)}$ です。長さの 2 乗 $g_{ij}v^iv^j$ を計算してください。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: len2, tol: 0.002 },
        hint: ['Lower the index first, $v_i = g_{ij}v^j$, then form $v_iv^i$.', 'まず $v_i = g_{ij}v^j$ と添字を下げ、次に $v_iv^i$ を作ります。'],
        sol: [[`$v_1 = ${n(dn[0], 4)}$, $v_2 = ${n(dn[1], 4)}$.`, `$v_1 = ${n(dn[0], 4)}$、$v_2 = ${n(dn[1], 4)}$ です。`], [`$v_iv^i = ${n(len2, 4)}$, which is $|\\mathbf v|^2$ for $\\mathbf v = ${vec(v)}$: the length does not depend on the basis.`, `$v_iv^i = ${n(len2, 4)}$ で、$\\mathbf v = ${vec(v)}$ の $|\\mathbf v|^2$ です。長さは基底によりません。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const which = r.int(0, 1);
        return {
          q: [`Two unit basis vectors meet at angle $t$. Write ${which ? 'the inverse metric component $g^{12}$' : 'the inverse metric component $g^{11}$'} as a function of $t$.`, `長さ 1 の二つの基底ベクトルが角 $t$ をなします。${which ? '逆計量の成分 $g^{12}$' : '逆計量の成分 $g^{11}$'}を $t$ の関数として書いてください。`],
          a: { type: 'expr', v: which ? '-cos(t)/sin(t)^2' : '1/sin(t)^2', vars: ['t'], dom: { t: [0.4, 2.7] }, lhs: [which ? '$g^{12} =$' : '$g^{11} =$', which ? '$g^{12} =$' : '$g^{11} =$'] },
          hint: ['$g = \\begin{pmatrix}1&\\cos t\\\\\\cos t&1\\end{pmatrix}$; invert a $2\\times2$ matrix.', '$g = \\begin{pmatrix}1&\\cos t\\\\\\cos t&1\\end{pmatrix}$ です。$2\\times2$ 行列の逆行列を求めます。'],
          sol: [['$\\det g = 1 - \\cos^2 t = \\sin^2 t$.', '$\\det g = 1 - \\cos^2 t = \\sin^2 t$ です。'], [which ? '$g^{12} = -\\cos t/\\sin^2 t$, which vanishes only when the basis is orthogonal.' : '$g^{11} = 1/\\sin^2 t$, which blows up as the basis vectors close up: the dual vector $\\mathbf e^1$ gets very long.', which ? '$g^{12} = -\\cos t/\\sin^2 t$ で、基底が直交するときだけ 0 になります。' : '$g^{11} = 1/\\sin^2 t$ で、基底ベクトルが閉じていくと発散します。双対ベクトル $\\mathbf e^1$ がとても長くなるのです。']],
          set: { a: 1, b: 1 },
        };
      }
      if (form === 1) {
        const phi = r.pick([40, 50, 60, 70, 80, 100, 110, 120, 130, 140]), u1 = r.int(1, 2), u2 = r.int(1, 2), v1 = u1 + u2 * Math.cos(phi * DEG);
        return {
          q: [`Two unit basis vectors, angle unknown. A vector has $v^1 = ${u1}$, $v^2 = ${u2}$ and covariant component $v_1 = ${n(v1, 4)}$. What is the angle between the basis vectors, in degrees?`, `長さ 1 の二つの基底ベクトルがあり、なす角は分かりません。あるベクトルは $v^1 = ${u1}$、$v^2 = ${u2}$ で、共変成分は $v_1 = ${n(v1, 4)}$ です。基底ベクトルのなす角は何度ですか。`],
          a: { type: 'num', v: phi, tol: 0.3, unit: ['°', '°'] },
          hint: ['$v_1 = g_{11}v^1 + g_{12}v^2$ with $g_{11} = 1$, $g_{12} = \\cos\\varphi$.', '$v_1 = g_{11}v^1 + g_{12}v^2$ で、$g_{11} = 1$、$g_{12} = \\cos\\varphi$ です。'],
          sol: [[`$${n(v1, 4)} = ${u1} + ${u2}\\cos\\varphi$, so $\\cos\\varphi = ${n((v1 - u1) / u2, 4)}$.`, `$${n(v1, 4)} = ${u1} + ${u2}\\cos\\varphi$ なので $\\cos\\varphi = ${n((v1 - u1) / u2, 4)}$ です。`], [`$\\varphi = ${phi}^\\circ$: the gap between the two kinds of component measures the skew of the basis.`, `$\\varphi = ${phi}^\\circ$ です。二種類の成分の差が基底の傾きを測っています。`]],
          set: { a: 1, b: 1, phi },
        };
      }
      const p = r.pick([2, 3]), q = r.nz(-1, 1), u = [r.nz(-3, 3), r.nz(-3, 3)];
      // old basis orthonormal; new basis e'_1 = p e_1, e'_2 = q e_1 + e_2
      const dn = u; // orthonormal: v_i = v^i
      const upN = [(u[0] - q * u[1]) / p, u[1]], dnN = [p * dn[0], q * dn[0] + dn[1]];
      return {
        q: [`In an orthonormal basis $\\mathbf v$ has components $${vec(u)}$. The new basis is $\\mathbf e'_1 = ${p}\\mathbf e_1$, $\\mathbf e'_2 = ${q === 1 ? '' : q === -1 ? '-' : q}\\mathbf e_1 + \\mathbf e_2$. Find $(v'^1, v'_1)$, the new contravariant and covariant first components. Three decimals.`, `正規直交基底で $\\mathbf v$ の成分は $${vec(u)}$ です。新しい基底を $\\mathbf e'_1 = ${p}\\mathbf e_1$、$\\mathbf e'_2 = ${q === 1 ? '' : q === -1 ? '-' : q}\\mathbf e_1 + \\mathbf e_2$ とします。新しい反変成分と共変成分の第 1 成分 $(v'^1, v'_1)$ を求めてください。小数第 3 位まで答えてください。`],
        a: { type: 'tuple', v: [upN[0], dnN[0]], labels: ["$v'^1$", "$v'_1$"], tol: 0.0015 },
        hint: ['Covariant components transform with the basis matrix, $v\'_i = A^j{}_i v_j$; contravariant ones with its inverse.', '共変成分は基底の行列で $v\'_i = A^j{}_i v_j$ と変わり、反変成分はその逆行列で変わります。'],
        sol: [[`$v'_1 = \\mathbf v\\cdot\\mathbf e'_1 = ${p}(${u[0]}) = ${dnN[0]}$.`, `$v'_1 = \\mathbf v\\cdot\\mathbf e'_1 = ${p}(${u[0]}) = ${dnN[0]}$ です。`], [`From $v'^1\\mathbf e'_1 + v'^2\\mathbf e'_2 = \\mathbf v$: $v'^2 = ${u[1]}$ and $${p}v'^1 + (${q})(${u[1]}) = ${u[0]}$, so $v'^1 = ${n(upN[0], 4)}$.`, `$v'^1\\mathbf e'_1 + v'^2\\mathbf e'_2 = \\mathbf v$ から $v'^2 = ${u[1]}$、$${p}v'^1 + (${q})(${u[1]}) = ${u[0]}$ なので $v'^1 = ${n(upN[0], 4)}$ です。`], [`The product $v'_iv'^i$ still equals $${u[0] * u[0] + u[1] * u[1]}$: the matrix and its inverse cancel.`, `積 $v'_iv'^i$ は $${u[0] * u[0] + u[1] * u[1]}$ のままです。行列とその逆行列が打ち消し合うからです。`]],
      };
    },
  ];

  /* ---------------- parallel-transport-sphere ---------------- */
  Q['parallel-transport-sphere'] = [
    (r) => {
      const form = r.int(0, 2), t = r.int(10, 80);
      if (form === 0) {
        const a = 360 * (1 - Math.cos(t * DEG));
        return {
          q: [`A vector is parallel transported once round the circle of colatitude $\\theta_0 = ${t}^\\circ$ on a sphere. By how many degrees has it turned? One decimal.`, `球面上で、ベクトルを余緯度 $\\theta_0 = ${t}^\\circ$ の円に沿って一周平行移動します。何度回りますか。小数第 1 位まで答えてください。`],
          a: { type: 'num', v: a, tol: 0.15, unit: ['°', '°'] },
          hint: ['The turn equals the solid angle of the cap, $2\\pi(1 - \\cos\\theta_0)$.', '回転は帽子の立体角 $2\\pi(1 - \\cos\\theta_0)$ に等しくなります。'],
          sol: [[`$\\cos ${t}^\\circ = ${n(Math.cos(t * DEG), 4)}$.`, `$\\cos ${t}^\\circ = ${n(Math.cos(t * DEG), 4)}$ です。`], [`$360^\\circ(1 - ${n(Math.cos(t * DEG), 4)}) = ${n(a, 1)}^\\circ$, the curvature enclosed by the loop.`, `$360^\\circ(1 - ${n(Math.cos(t * DEG), 4)}) = ${n(a, 1)}^\\circ$ で、ループが囲む曲率です。`]],
          set: { th0: t },
        };
      }
      if (form === 1) {
        const which = r.int(0, 1), val = which ? 1 / Math.tan(t * DEG) : -Math.sin(t * DEG) * Math.cos(t * DEG);
        return {
          q: [`On the unit sphere, $ds^2 = d\\theta^2 + \\sin^2\\theta\\,d\\varphi^2$. What is ${which ? '$\\Gamma^\\varphi_{\\theta\\varphi}$' : '$\\Gamma^\\theta_{\\varphi\\varphi}$'} at $\\theta = ${t}^\\circ$? Three decimals.`, `単位球面では $ds^2 = d\\theta^2 + \\sin^2\\theta\\,d\\varphi^2$ です。$\\theta = ${t}^\\circ$ での ${which ? '$\\Gamma^\\varphi_{\\theta\\varphi}$' : '$\\Gamma^\\theta_{\\varphi\\varphi}$'} はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: val, tol: 0.0015 },
          hint: [which ? '$\\Gamma^\\varphi_{\\theta\\varphi} = \\tfrac12 g^{\\varphi\\varphi}\\partial_\\theta g_{\\varphi\\varphi}$.' : '$\\Gamma^\\theta_{\\varphi\\varphi} = -\\tfrac12 g^{\\theta\\theta}\\partial_\\theta g_{\\varphi\\varphi}$.', which ? '$\\Gamma^\\varphi_{\\theta\\varphi} = \\tfrac12 g^{\\varphi\\varphi}\\partial_\\theta g_{\\varphi\\varphi}$ です。' : '$\\Gamma^\\theta_{\\varphi\\varphi} = -\\tfrac12 g^{\\theta\\theta}\\partial_\\theta g_{\\varphi\\varphi}$ です。'],
          sol: [[`$\\partial_\\theta(\\sin^2\\theta) = 2\\sin\\theta\\cos\\theta$.`, `$\\partial_\\theta(\\sin^2\\theta) = 2\\sin\\theta\\cos\\theta$ です。`], [which ? `$\\Gamma^\\varphi_{\\theta\\varphi} = \\cot\\theta = ${n(val, 4)}$: moving south, $\\mathbf e_\\varphi$ grows at this relative rate.` : `$\\Gamma^\\theta_{\\varphi\\varphi} = -\\sin\\theta\\cos\\theta = ${n(val, 4)}$: moving east, $\\mathbf e_\\varphi$ tips towards the pole.`, which ? `$\\Gamma^\\varphi_{\\theta\\varphi} = \\cot\\theta = ${n(val, 4)}$ です。南へ動くと、$\\mathbf e_\\varphi$ はこの相対的な割合で伸びます。` : `$\\Gamma^\\theta_{\\varphi\\varphi} = -\\sin\\theta\\cos\\theta = ${n(val, 4)}$ です。東へ動くと、$\\mathbf e_\\varphi$ は極の方へ傾きます。`]],
          set: { th0: t },
        };
      }
      const k = r.int(0, 1);
      return {
        q: [k ? 'Two vectors at the same starting point, one pointing north and one pointing east, are transported round the same circle of latitude. Do they turn by the same angle?' : 'Does the angle a vector turns through, transported round a circle of latitude, depend on the direction it started in?', k ? '同じ出発点で、北を向くベクトルと東を向くベクトルを、同じ緯度の円に沿って運びます。二つは同じ角度だけ回りますか。' : '緯度の円に沿って運んだベクトルが回る角度は、出発時の向きによりますか。'],
        a: { type: 'choice', opts: k ? [['Yes, every vector turns by the same angle', 'はい、どのベクトルも同じ角度だけ回る'], ['No, the north-pointing one turns more', 'いいえ、北向きのほうが多く回る'], ['No, the east-pointing one turns more', 'いいえ、東向きのほうが多く回る']] : [['No, all vectors turn by the same angle', 'いいえ、どのベクトルも同じ角度だけ回る'], ['Yes, it is largest for a vector along the loop', 'はい、ループに沿ったベクトルで最大になる'], ['Yes, it is largest for a vector pointing north', 'はい、北向きのベクトルで最大になる']], v: 0 },
        hint: ['Parallel transport is linear and keeps lengths, so it keeps angles between vectors.', '平行移動は線形で長さを保つので、ベクトルどうしの角も保ちます。'],
        sol: [['Transport keeps the angle between any two vectors, so they rotate together.', '輸送はどの二つのベクトルの間の角も保つので、ベクトルはそろって回ります。'], ['The turn is a property of the loop, the curvature it encloses, not of the vector.', '回転はベクトルではなくループの性質で、ループが囲む曲率です。']],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const lat = r.int(15, 75), which = r.int(0, 1), a = which ? 360 * Math.sin(lat * DEG) : 360 * (1 - Math.sin(lat * DEG));
        return {
          q: [which ? `A Foucault pendulum at latitude $${lat}^\\circ$ N swings in a plane that is parallel transported as the Earth turns. Through what angle does its plane turn relative to the ground in one sidereal day? One decimal.` : `At latitude $${lat}^\\circ$ N, what is the holonomy of parallel transport once round the circle of latitude, that is, the angle between the starting and returning vector measured anticlockwise? One decimal.`, which ? `北緯 $${lat}^\\circ$ のフーコーの振り子は、地球の自転につれて平行移動される平面で振れます。1 恒星日に、振動面は地面に対して何度回りますか。小数第 1 位まで答えてください。` : `北緯 $${lat}^\\circ$ で、緯度の円に沿って一周平行移動したときのホロノミー、つまり出発時と戻ったときのベクトルのなす角を反時計回りに測ると何度ですか。小数第 1 位まで答えてください。`],
          a: { type: 'num', v: a, tol: 0.15, unit: ['°', '°'] },
          hint: ['The colatitude is $\\theta_0 = 90^\\circ - \\lambda$, so $\\cos\\theta_0 = \\sin\\lambda$. Relative to the local frame the vector turns by $2\\pi\\cos\\theta_0$.', '余緯度は $\\theta_0 = 90^\\circ - \\lambda$ なので $\\cos\\theta_0 = \\sin\\lambda$ です。局所的な枠に対して、ベクトルは $2\\pi\\cos\\theta_0$ 回ります。'],
          sol: [[`$\\theta_0 = ${90 - lat}^\\circ$ and $\\sin ${lat}^\\circ = ${n(Math.sin(lat * DEG), 4)}$.`, `$\\theta_0 = ${90 - lat}^\\circ$、$\\sin ${lat}^\\circ = ${n(Math.sin(lat * DEG), 4)}$ です。`], [which ? `Against the ground the plane turns by $360^\\circ\\sin\\lambda = ${n(a, 1)}^\\circ$.` : `The holonomy is $360^\\circ(1 - \\sin\\lambda) = ${n(a, 1)}^\\circ$.`, which ? `地面に対して、振動面は $360^\\circ\\sin\\lambda = ${n(a, 1)}^\\circ$ 回ります。` : `ホロノミーは $360^\\circ(1 - \\sin\\lambda) = ${n(a, 1)}^\\circ$ です。`], ['The two angles add to $360^\\circ$: the ground frame itself makes one full turn per day.', '二つの角は足して $360^\\circ$ になります。地面の枠そのものが 1 日に一回転するからです。']],
          set: { th0: 90 - lat },
        };
      }
      if (form === 1) {
        const t = r.int(15, 80), dphi = r.pick([45, 90, 120, 180, 270]), a = dphi * Math.cos(t * DEG);
        return {
          q: [`A vector is transported east along the circle $\\theta_0 = ${t}^\\circ$ through $${dphi}^\\circ$ of longitude. By how many degrees has it turned relative to the local north? One decimal.`, `ベクトルを円 $\\theta_0 = ${t}^\\circ$ に沿って東へ経度 $${dphi}^\\circ$ だけ運びます。その地点の北に対して何度回っていますか。小数第 1 位まで答えてください。`],
          a: { type: 'num', v: a, tol: 0.15, unit: ['°', '°'] },
          hint: ['In the unit frame the transport equation is $\\dot a = \\cos\\theta_0\\,b$, $\\dot b = -\\cos\\theta_0\\,a$.', '単位枠では輸送方程式は $\\dot a = \\cos\\theta_0\\,b$、$\\dot b = -\\cos\\theta_0\\,a$ です。'],
          sol: [['The components rotate against the frame at the constant rate $\\cos\\theta_0$ per unit of longitude.', '成分は経度 1 あたり一定の速さ $\\cos\\theta_0$ で枠に対して回ります。'], [`$${dphi}^\\circ \\times ${n(Math.cos(t * DEG), 4)} = ${n(a, 1)}^\\circ$, clockwise seen from outside.`, `$${dphi}^\\circ \\times ${n(Math.cos(t * DEG), 4)} = ${n(a, 1)}^\\circ$ で、外から見て時計回りです。`]],
          set: { th0: t },
        };
      }
      const t = r.int(12, 85), a = 360 * (1 - Math.cos(t * DEG));
      return {
        q: [`Round which circle of colatitude does a parallel transported vector come back turned by $${n(a, 1)}^\\circ$? Give $\\theta_0$ in degrees, northern hemisphere.`, `平行移動したベクトルが $${n(a, 1)}^\\circ$ 回って戻ってくるのは、余緯度がいくつの円ですか。北半球で、$\\theta_0$ を度で答えてください。`],
        a: { type: 'num', v: t, tol: 0.3, unit: ['°', '°'] },
        hint: ['Solve $360^\\circ(1 - \\cos\\theta_0) = \\alpha$ for $\\theta_0$.', '$360^\\circ(1 - \\cos\\theta_0) = \\alpha$ を $\\theta_0$ について解きます。'],
        sol: [[`$\\cos\\theta_0 = 1 - ${n(a, 1)}/360 = ${n(1 - a / 360, 4)}$.`, `$\\cos\\theta_0 = 1 - ${n(a, 1)}/360 = ${n(1 - a / 360, 4)}$ です。`], [`$\\theta_0 = ${t}^\\circ$: a larger loop encloses more curvature and turns the vector further.`, `$\\theta_0 = ${t}^\\circ$ です。大きいループほど多くの曲率を囲み、ベクトルを大きく回します。`]],
        set: { th0: t },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const t = r.pick([60, 120, 45, 135, 30, 150]), c = Math.cos(t * DEG), cs = n(Math.abs(c), 4);
        return {
          q: [`On the unit sphere a vector starts at $\\varphi = 0$ on the circle $\\theta_0 = ${t}^\\circ$ with $V^\\theta = 1$, $V^\\varphi = 0$, and is transported east. Write $V^\\theta$ as a function of the longitude $p$ (radians).`, `単位球面上で、円 $\\theta_0 = ${t}^\\circ$ の $\\varphi = 0$ から $V^\\theta = 1$、$V^\\varphi = 0$ のベクトルを東へ運びます。$V^\\theta$ を経度 $p$（ラジアン）の関数として書いてください。`],
          a: { type: 'expr', v: `cos(${cs}*p)`, vars: ['p'], dom: { p: [0.3, 6] }, lhs: ['$V^\\theta =$', '$V^\\theta =$'] },
          hint: ['Differentiate $\\dot V^\\theta = \\sin\\theta_0\\cos\\theta_0 V^\\varphi$ once more and use $\\dot V^\\varphi = -\\cot\\theta_0 V^\\theta$.', '$\\dot V^\\theta = \\sin\\theta_0\\cos\\theta_0 V^\\varphi$ をもう一度微分し、$\\dot V^\\varphi = -\\cot\\theta_0 V^\\theta$ を使います。'],
          sol: [['$\\ddot V^\\theta = \\sin\\theta_0\\cos\\theta_0(-\\cot\\theta_0)V^\\theta = -\\cos^2\\theta_0 V^\\theta$.', '$\\ddot V^\\theta = \\sin\\theta_0\\cos\\theta_0(-\\cot\\theta_0)V^\\theta = -\\cos^2\\theta_0 V^\\theta$ です。'], [`With $V^\\theta(0) = 1$ and $\\dot V^\\theta(0) = 0$, $V^\\theta = \\cos(${cs}\\,p)$: after a full loop it reaches $\\cos(2\\pi\\cos\\theta_0)$, not 1.`, `$V^\\theta(0) = 1$、$\\dot V^\\theta(0) = 0$ から $V^\\theta = \\cos(${cs}\\,p)$ です。一周すると 1 ではなく $\\cos(2\\pi\\cos\\theta_0)$ になります。`]],
          set: { th0: t, psi: 180 },
        };
      }
      if (form === 1) {
        const R = 6371, rho = r.pick([500, 800, 1000, 1500, 2000, 3000]), a = 2 * PI * (1 - Math.cos(rho / R)), approx = PI * (rho / R) ** 2;
        return {
          q: [`On a sphere of radius $${R}$ km, a vector is transported round a circle whose radius measured along the surface is $${rho}$ km. Find the holonomy in degrees, three significant figures.`, `半径 $${R}$ km の球面で、面に沿って測った半径が $${rho}$ km の円に沿ってベクトルを運びます。ホロノミーを度で、有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: a / DEG, rel: 0.005, unit: ['°', '°'] },
          hint: ['The circle is a circle of colatitude $\\theta_0 = \\rho/R$ about its centre, and the holonomy is $2\\pi(1 - \\cos\\theta_0)$, the area divided by $R^2$.', 'この円は中心のまわりの余緯度 $\\theta_0 = \\rho/R$ の円で、ホロノミーは $2\\pi(1 - \\cos\\theta_0)$、つまり面積を $R^2$ で割ったものです。'],
          sol: [[`$\\theta_0 = ${rho}/${R} = ${n(rho / R, 5)}$ rad.`, `$\\theta_0 = ${rho}/${R} = ${n(rho / R, 5)}$ rad です。`], [`$2\\pi(1 - \\cos\\theta_0) = ${sig(a, 4)}$ rad $= ${sig(a / DEG, 3)}^\\circ$, close to the flat estimate $\\pi\\rho^2/R^2 = ${sig(approx / DEG, 3)}^\\circ$: holonomy is Gaussian curvature $1/R^2$ times enclosed area.`, `$2\\pi(1 - \\cos\\theta_0) = ${sig(a, 4)}$ rad $= ${sig(a / DEG, 3)}^\\circ$ で、平らな近似 $\\pi\\rho^2/R^2 = ${sig(approx / DEG, 3)}^\\circ$ に近い値です。ホロノミーはガウス曲率 $1/R^2$ と囲む面積の積です。`]],
        };
      }
      const t = r.int(100, 170), Om = 360 * (1 - Math.cos(t * DEG)), vis = Om - 360;
      return {
        q: [`A vector is transported round the circle $\\theta_0 = ${t}^\\circ$, south of the equator, with $\\varphi$ increasing. What is the angle from the starting vector to the returning vector, anticlockwise seen from outside, in $[0^\\circ, 360^\\circ)$? One decimal.`, `赤道より南の円 $\\theta_0 = ${t}^\\circ$ に沿って、$\\varphi$ が増える向きにベクトルを運びます。出発時のベクトルから戻ったベクトルまでの角を、外から見て反時計回りに $[0^\\circ, 360^\\circ)$ の範囲で答えてください。小数第 1 位まで答えてください。`],
        a: { type: 'num', v: vis, tol: 0.15, unit: ['°', '°'] },
        hint: ['The cap north of the loop has solid angle $2\\pi(1 - \\cos\\theta_0)$, more than $2\\pi$ here; only the angle modulo $2\\pi$ is visible.', 'ループの北側の帽子の立体角は $2\\pi(1 - \\cos\\theta_0)$ で、ここでは $2\\pi$ を超えます。見えるのは $2\\pi$ を法とした角だけです。'],
        sol: [[`$360^\\circ(1 - \\cos ${t}^\\circ) = ${n(Om, 1)}^\\circ$.`, `$360^\\circ(1 - \\cos ${t}^\\circ) = ${n(Om, 1)}^\\circ$ です。`], [`Subtracting a full turn gives $${n(vis, 1)}^\\circ = -360^\\circ\\cos\\theta_0$, which is also the solid angle of the smaller southern cap, traversed the other way round.`, `一回転を引くと $${n(vis, 1)}^\\circ = -360^\\circ\\cos\\theta_0$ で、これは逆向きにたどった小さな南側の帽子の立体角でもあります。`]],
        set: { th0: t },
      };
    },
  ];

  /* ---------------- polar-christoffel ---------------- */
  Q['polar-christoffel'] = [
    (r) => {
      const form = r.int(0, 2), rr = r.step(0.5, 3, 0.25);
      const items = [
        ['$\\Gamma^r_{\\theta\\theta}$', -rr, '$\\Gamma^r_{\\theta\\theta} = -\\tfrac12\\partial_r g_{\\theta\\theta} = -r$', 'Moving round the circle, $\\mathbf e_\\theta$ turns inward at this rate.', '円を回ると、$\\mathbf e_\\theta$ はこの割合で内側へ向きを変えます。'],
        ['$\\Gamma^\\theta_{r\\theta}$', 1 / rr, '$\\Gamma^\\theta_{r\\theta} = \\tfrac12 g^{\\theta\\theta}\\partial_r g_{\\theta\\theta} = 1/r$', 'Moving outward, $\\mathbf e_\\theta$ grows in proportion to $r$.', '外へ動くと、$\\mathbf e_\\theta$ は $r$ に比例して伸びます。'],
        ['the length of $\\mathbf e_\\theta$', rr, '$|\\mathbf e_\\theta| = \\sqrt{g_{\\theta\\theta}} = r$', 'A step $d\\theta$ covers a distance $r\\,d\\theta$.', '$d\\theta$ の一歩は距離 $r\\,d\\theta$ を進みます。'],
      ][form];
      const jaName = ['$\\Gamma^r_{\\theta\\theta}$', '$\\Gamma^\\theta_{r\\theta}$', '$\\mathbf e_\\theta$ の長さ'][form];
      return {
        q: [`In polar coordinates, $ds^2 = dr^2 + r^2d\\theta^2$. What is ${items[0]} at $r = ${n(rr)}$?`, `極座標では $ds^2 = dr^2 + r^2d\\theta^2$ です。$r = ${n(rr)}$ での${jaName}はいくらですか。`],
        a: { type: 'num', v: items[1], tol: 0.002 },
        hint: ['Only $g_{\\theta\\theta} = r^2$ depends on position, and only on $r$.', '位置によるのは $g_{\\theta\\theta} = r^2$ だけで、しかも $r$ だけによります。'],
        sol: [[`${items[2]}.`, `${items[2]} です。`], [`At $r = ${n(rr)}$ this is $${n(items[1], 4)}$. ${items[3]}`, `$r = ${n(rr)}$ では $${n(items[1], 4)}$ です。${items[4]}`]],
        set: { r: rr },
      };
    },
    (r) => {
      const form = r.int(0, 2), rr = r.step(0.5, 3, 0.25), th = r.pick([30, 45, 60, 120, 150, 210, 300]);
      if (form === 0) {
        const fa = r.pick([0, 90]), Vp = [Math.cos((th - fa) * DEG), -Math.sin((th - fa) * DEG) / rr], i = r.int(0, 1);
        return {
          q: [`The constant field $\\mathbf V = \\partial_${fa ? 'y' : 'x'}$ is written in polar coordinates. What is ${i ? '$V^\\theta$' : '$V^r$'} at $r = ${n(rr)}$, $\\theta = ${th}^\\circ$? Three decimals.`, `一定の場 $\\mathbf V = \\partial_${fa ? 'y' : 'x'}$ を極座標で表します。$r = ${n(rr)}$、$\\theta = ${th}^\\circ$ での ${i ? '$V^\\theta$' : '$V^r$'} はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: Vp[i], tol: 0.0015 },
          hint: ['Contravariant components transform with $\\partial x\'^a/\\partial x^i$: $V^r = \\cos\\theta\\,V^x + \\sin\\theta\\,V^y$, $V^\\theta = (-\\sin\\theta\\,V^x + \\cos\\theta\\,V^y)/r$.', '反変成分は $\\partial x\'^a/\\partial x^i$ で変わります。$V^r = \\cos\\theta\\,V^x + \\sin\\theta\\,V^y$、$V^\\theta = (-\\sin\\theta\\,V^x + \\cos\\theta\\,V^y)/r$ です。'],
          sol: [[`Here $(V^x, V^y) = (${fa ? 0 : 1}, ${fa ? 1 : 0})$.`, `ここでは $(V^x, V^y) = (${fa ? 0 : 1}, ${fa ? 1 : 0})$ です。`], [`${i ? '$V^\\theta$' : '$V^r$'} $= ${n(Vp[i], 4)}$${i ? ', divided by $r$ because $\\mathbf e_\\theta$ has length $r$' : ''}.`, `${i ? '$V^\\theta$' : '$V^r$'} $= ${n(Vp[i], 4)}$ です。${i ? '$\\mathbf e_\\theta$ の長さが $r$ なので $r$ で割られています。' : ''}`]],
          set: { mode: 0, r: rr, th, fa },
        };
      }
      if (form === 1) {
        const fa = r.pick([0, 20, 45, 90, 135]), Vt = -Math.sin((th - fa) * DEG) / rr, term = -rr * Vt;
        return {
          q: [`A constant field of unit length points at $${fa}^\\circ$ to the $x$ axis. At $r = ${n(rr)}$, $\\theta = ${th}^\\circ$, what is $\\Gamma^r_{\\theta\\theta}V^\\theta$? Three decimals.`, `長さ 1 の一定の場が $x$ 軸から $${fa}^\\circ$ の向きを指しています。$r = ${n(rr)}$、$\\theta = ${th}^\\circ$ での $\\Gamma^r_{\\theta\\theta}V^\\theta$ はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: term, tol: 0.0015 },
          hint: ['$V^\\theta = -\\sin(\\theta - \\alpha)/r$ and $\\Gamma^r_{\\theta\\theta} = -r$.', '$V^\\theta = -\\sin(\\theta - \\alpha)/r$、$\\Gamma^r_{\\theta\\theta} = -r$ です。'],
          sol: [[`$V^\\theta = ${n(Vt, 4)}$, so $\\Gamma^r_{\\theta\\theta}V^\\theta = (-${n(rr)})(${n(Vt, 4)}) = ${n(term, 4)}$.`, `$V^\\theta = ${n(Vt, 4)}$ なので $\\Gamma^r_{\\theta\\theta}V^\\theta = (-${n(rr)})(${n(Vt, 4)}) = ${n(term, 4)}$ です。`], [`It is exactly minus $\\partial_\\theta V^r = -\\sin(\\theta - \\alpha) = ${n(-term, 4)}$, so $\\nabla_\\theta V^r = 0$.`, `これは $\\partial_\\theta V^r = -\\sin(\\theta - \\alpha) = ${n(-term, 4)}$ のちょうど符号を変えたもので、$\\nabla_\\theta V^r = 0$ となります。`]],
          set: { mode: 0, r: rr, th, fa },
        };
      }
      const i = r.int(0, 1), c = Math.cos(th * DEG), s = Math.sin(th * DEG), val = i ? 2 * s * s + 0.5 * c * c : 2 * c * c + 0.5 * s * s;
      return {
        q: [`A constant tensor has Cartesian components $T^i{}_j = \\mathrm{diag}(2, 0.5)$. What is ${i ? '$T^\\theta{}_\\theta$' : '$T^r{}_r$'} at $\\theta = ${th}^\\circ$? Three decimals.`, `一定のテンソルのデカルト成分が $T^i{}_j = \\mathrm{diag}(2, 0.5)$ です。$\\theta = ${th}^\\circ$ での ${i ? '$T^\\theta{}_\\theta$' : '$T^r{}_r$'} はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: val, tol: 0.0015 },
        hint: [i ? '$T^\\theta{}_\\theta = \\hat{\\mathbf e}_\\theta\\cdot T\\hat{\\mathbf e}_\\theta$ with $\\hat{\\mathbf e}_\\theta = (-\\sin\\theta, \\cos\\theta)$; the length $r$ cancels.' : '$T^r{}_r = \\hat{\\mathbf e}_r\\cdot T\\hat{\\mathbf e}_r$ with $\\hat{\\mathbf e}_r = (\\cos\\theta, \\sin\\theta)$.', i ? '$\\hat{\\mathbf e}_\\theta = (-\\sin\\theta, \\cos\\theta)$ として $T^\\theta{}_\\theta = \\hat{\\mathbf e}_\\theta\\cdot T\\hat{\\mathbf e}_\\theta$ です。長さ $r$ は打ち消し合います。' : '$\\hat{\\mathbf e}_r = (\\cos\\theta, \\sin\\theta)$ として $T^r{}_r = \\hat{\\mathbf e}_r\\cdot T\\hat{\\mathbf e}_r$ です。'],
        sol: [[i ? `$2\\sin^2\\theta + 0.5\\cos^2\\theta = 2(${n(s * s, 4)}) + 0.5(${n(c * c, 4)})$.` : `$2\\cos^2\\theta + 0.5\\sin^2\\theta = 2(${n(c * c, 4)}) + 0.5(${n(s * s, 4)})$.`, i ? `$2\\sin^2\\theta + 0.5\\cos^2\\theta = 2(${n(s * s, 4)}) + 0.5(${n(c * c, 4)})$ です。` : `$2\\cos^2\\theta + 0.5\\sin^2\\theta = 2(${n(c * c, 4)}) + 0.5(${n(s * s, 4)})$ です。`], [`$${n(val, 4)}$; the other diagonal component is $${n(2.5 - val, 4)}$, so the trace stays $2.5$.`, `$${n(val, 4)}$ です。もう一方の対角成分は $${n(2.5 - val, 4)}$ で、トレースは $2.5$ のままです。`]],
        set: { mode: 1, th, fa: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const R = r.pick([1, 1.5, 2, 2.5, 3]), y = r.int(0, 1);
        return {
          q: [`The constant field $\\mathbf V = \\partial_${y ? 'y' : 'x'}$ is followed round the circle $r = ${n(R)}$. Write $V^\\theta$ as a function of $t = \\theta$ in radians.`, `一定の場 $\\mathbf V = \\partial_${y ? 'y' : 'x'}$ を円 $r = ${n(R)}$ に沿って追います。$V^\\theta$ を、ラジアンで表した $t = \\theta$ の関数として書いてください。`],
          a: { type: 'expr', v: y ? `cos(t)/${R}` : `-sin(t)/${R}`, vars: ['t'], dom: { t: [0.2, 6] }, lhs: ['$V^\\theta =$', '$V^\\theta =$'] },
          hint: ['$V^\\theta = \\mathbf e^\\theta\\cdot\\mathbf V$ with the dual vector $\\mathbf e^\\theta = (-\\sin\\theta, \\cos\\theta)/r$.', '双対ベクトル $\\mathbf e^\\theta = (-\\sin\\theta, \\cos\\theta)/r$ を使って $V^\\theta = \\mathbf e^\\theta\\cdot\\mathbf V$ です。'],
          sol: [[`$\\mathbf e^\\theta\\cdot\\partial_${y ? 'y' : 'x'} = ${y ? '\\cos\\theta' : '-\\sin\\theta'}/r$.`, `$\\mathbf e^\\theta\\cdot\\partial_${y ? 'y' : 'x'} = ${y ? '\\cos\\theta' : '-\\sin\\theta'}/r$ です。`], [`So $V^\\theta = ${y ? '\\cos t' : '-\\sin t'}/${n(R)}$: the component oscillates although the field never changes, and $\\Gamma^\\theta_{\\theta r}V^r$ cancels its derivative.`, `したがって $V^\\theta = ${y ? '\\cos t' : '-\\sin t'}/${n(R)}$ です。場は変わらないのに成分は振動し、$\\Gamma^\\theta_{\\theta r}V^r$ がその微分を打ち消します。`]],
          set: { mode: 0, r: R, fa: y ? 90 : 0 },
        };
      }
      if (form === 1) {
        const kind = r.int(0, 2), k = r.int(2, 3), which = r.int(0, 1);
        const F = [`x^${k}`, `exp(${k}x)`, 'sin(x)'][kind], Ftex = [`x^{${k}}`, `e^{${k}x}`, '\\sin x'][kind];
        // Gamma^x_yy = -f f', Gamma^y_xy = f'/f
        const ansT = which ? [`${k}/x`, `${k}`, '\\cot x'][kind] : [`-${k}x^{${2 * k - 1}}`, `-${k}e^{${2 * k}x}`, '-\\sin x\\cos x'][kind];
        const ans = which ? [`${k}/x`, `${k}`, 'cos(x)/sin(x)'][kind] : [`-${k}*x^(${2 * k - 1})`, `-${k}*exp(${2 * k}x)`, '-sin(x)*cos(x)'][kind];
        return {
          q: [`A surface has metric $ds^2 = dx^2 + f(x)^2\\,dy^2$ with $f(x) = ${Ftex}$. Write ${which ? '$\\Gamma^y_{xy}$' : '$\\Gamma^x_{yy}$'} as a function of $x$.`, `計量が $ds^2 = dx^2 + f(x)^2\\,dy^2$、$f(x) = ${Ftex}$ の曲面があります。${which ? '$\\Gamma^y_{xy}$' : '$\\Gamma^x_{yy}$'} を $x$ の関数として書いてください。`],
          a: { type: 'expr', v: ans, vars: ['x'], dom: { x: [0.4, 1.4] }, lhs: [which ? '$\\Gamma^y_{xy} =$' : '$\\Gamma^x_{yy} =$', which ? '$\\Gamma^y_{xy} =$' : '$\\Gamma^x_{yy} =$'] },
          hint: ['Use $\\Gamma^a_{bc} = \\tfrac12 g^{ad}(\\partial_b g_{dc} + \\partial_c g_{db} - \\partial_d g_{bc})$ with $g_{yy} = f^2$ the only non-constant entry.', '$\\Gamma^a_{bc} = \\tfrac12 g^{ad}(\\partial_b g_{dc} + \\partial_c g_{db} - \\partial_d g_{bc})$ を使います。定数でない成分は $g_{yy} = f^2$ だけです。'],
          sol: [[which ? '$\\Gamma^y_{xy} = \\tfrac12 f^{-2}\\partial_x(f^2) = f\'/f$.' : '$\\Gamma^x_{yy} = -\\tfrac12\\partial_x(f^2) = -ff\'$.', which ? '$\\Gamma^y_{xy} = \\tfrac12 f^{-2}\\partial_x(f^2) = f\'/f$ です。' : '$\\Gamma^x_{yy} = -\\tfrac12\\partial_x(f^2) = -ff\'$ です。'], [`With $f = ${Ftex}$ this is $${ansT}$.${kind === 2 ? ' This is the unit sphere with $x = \\theta$, $y = \\varphi$.' : kind === 0 && k === 1 ? '' : ''}`, `$f = ${Ftex}$ では $${ansT}$ です。${kind === 2 ? 'これは $x = \\theta$、$y = \\varphi$ とした単位球面です。' : ''}`]],
        };
      }
      const rr = r.step(0.5, 3, 0.25), th = r.pick([30, 60, 120, 150, 210, 240, 300, 330]), c = Math.cos(th * DEG), s = Math.sin(th * DEG), base = (0.5 - 2) * c * s, Trt = rr * base, Ttr = base / rr;
      const which = r.int(0, 1);
      return {
        q: [`For the constant tensor with Cartesian components $\\mathrm{diag}(2, 0.5)$, find ${which ? '$T^\\theta{}_r$' : '$T^r{}_\\theta$'} at $r = ${n(rr)}$, $\\theta = ${th}^\\circ$. Three decimals.`, `デカルト成分が $\\mathrm{diag}(2, 0.5)$ の一定のテンソルについて、$r = ${n(rr)}$、$\\theta = ${th}^\\circ$ での ${which ? '$T^\\theta{}_r$' : '$T^r{}_\\theta$'} を求めてください。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: which ? Ttr : Trt, tol: 0.0015 },
        hint: ['$T^r{}_\\theta = \\mathbf e^r\\cdot T\\mathbf e_\\theta$ with $\\mathbf e_\\theta$ of length $r$; $T^\\theta{}_r = \\mathbf e^\\theta\\cdot T\\mathbf e_r$ with $\\mathbf e^\\theta$ of length $1/r$.', '$T^r{}_\\theta = \\mathbf e^r\\cdot T\\mathbf e_\\theta$ で $\\mathbf e_\\theta$ の長さは $r$、$T^\\theta{}_r = \\mathbf e^\\theta\\cdot T\\mathbf e_r$ で $\\mathbf e^\\theta$ の長さは $1/r$ です。'],
        sol: [[`In unit vectors, $\\hat{\\mathbf e}_r\\cdot T\\hat{\\mathbf e}_\\theta = (0.5 - 2)\\cos\\theta\\sin\\theta = ${n(base, 4)}$.`, `単位ベクトルでは $\\hat{\\mathbf e}_r\\cdot T\\hat{\\mathbf e}_\\theta = (0.5 - 2)\\cos\\theta\\sin\\theta = ${n(base, 4)}$ です。`], [which ? `$T^\\theta{}_r = ${n(base, 4)}/${n(rr)} = ${n(Ttr, 4)}$, while $T^r{}_\\theta = ${n(Trt, 4)}$: their ratio is $r^2$, the metric's doing.` : `$T^r{}_\\theta = ${n(rr)} \\times ${n(base, 4)} = ${n(Trt, 4)}$, while $T^\\theta{}_r = ${n(Ttr, 4)}$: their ratio is $r^2$, the metric's doing.`, which ? `$T^\\theta{}_r = ${n(base, 4)}/${n(rr)} = ${n(Ttr, 4)}$ で、$T^r{}_\\theta = ${n(Trt, 4)}$ です。比は $r^2$ で、計量によるものです。` : `$T^r{}_\\theta = ${n(rr)} \\times ${n(base, 4)} = ${n(Trt, 4)}$ で、$T^\\theta{}_r = ${n(Ttr, 4)}$ です。比は $r^2$ で、計量によるものです。`]],
        set: { mode: 1, r: rr, th, fa: 0 },
      };
    },
  ];
})();
