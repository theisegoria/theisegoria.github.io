'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, frac, mat, terms } = P.util;

  /* ---------- shared mathematics (independent of the topic module) ---------- */
  const PAIRS = [[0, 1], [0, 2], [1, 2]], PN = ['12', '13', '23'];
  const wedge2 = (u, v) => PAIRS.map(([i, j]) => u[i] * v[j] - u[j] * v[i]);
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
  const det3 = (u, v, w) => dot(u, cross(v, w));
  const det2 = (A) => A[0][0] * A[1][1] - A[0][1] * A[1][0];
  const binom = (a, b) => { if (b < 0 || b > a) return 0; let r = 1; for (let i = 1; i <= b; i++) r = (r * (a - b + i)) / i; return Math.round(r); };
  const vt = (a) => '(' + a.map((x) => n(x)).join(',\\ ') + ')';
  const half = (r) => r.int(-3, 3) / 2;
  const hvec = (r) => [half(r), half(r), half(r)];
  const nonpar = (r, gen) => { for (let i = 0; i < 40; i++) { const u = gen(r), v = gen(r), b = wedge2(u, v); if (b.some((x) => Math.abs(x) > 1e-9)) return [u, v]; } return [[1, 0, 0], [0, 1, 0]]; };
  const ivec = (r, a = 3) => [r.int(-a, a), r.int(-a, a), r.int(-a, a)];
  const setVec = (u, v, w, view = 0) => {
    const ok = [u, v, w].every((x) => !x || x.every((y) => Math.abs(y) <= 1.5 + 1e-9 && Math.abs(y * 10 - Math.round(y * 10)) < 1e-9));
    if (!ok) return undefined;
    const s = { view, ux: u[0], uy: u[1], uz: u[2], vx: v[0], vy: v[1], vz: v[2] };
    if (w) Object.assign(s, { wx: w[0], wy: w[1], wz: w[2] });
    return s;
  };
  const poly = (c1, c2) => terms([[1, ''], [c1, 't'], [c2, 't^2']]);
  const minor2 = (A, R, C) => A[R[0]][C[0]] * A[R[1]][C[1]] - A[R[0]][C[1]] * A[R[1]][C[0]];
  const rank = (M0) => { const M = M0.map((r) => r.slice()); let rk = 0; const rows = M.length, cols = M[0].length; for (let c = 0; c < cols && rk < rows; c++) { let p = -1; for (let i = rk; i < rows; i++) if (Math.abs(M[i][c]) > 1e-9) { p = i; break; } if (p < 0) continue; [M[p], M[rk]] = [M[rk], M[p]]; for (let i = 0; i < rows; i++) if (i !== rk) { const f = M[i][c] / M[rk][c]; for (let k = c; k < cols; k++) M[i][k] -= f * M[rk][k]; } rk++; } return rk; };

  /* ---------------- mla-wedge-3d ---------------- */
  Q['mla-wedge-3d'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [u, v] = nonpar(r, (q) => ivec(q, 3)), k = r.int(0, 2), [i, j] = PAIRS[k], b = wedge2(u, v)[k];
        return {
          q: [`For $u = ${vt(u)}$ and $v = ${vt(v)}$, find the coefficient $b_{${PN[k]}}$ of $e_${i + 1}\\wedge e_${j + 1}$ in $u\\wedge v$.`, `$u = ${vt(u)}$、$v = ${vt(v)}$ のとき、$u\\wedge v$ における $e_${i + 1}\\wedge e_${j + 1}$ の係数 $b_{${PN[k]}}$ を求めてください。`],
          a: { type: 'int', v: b },
          hint: ['$b_{ij} = u_iv_j - u_jv_i$: a $2\\times2$ determinant of the $i$th and $j$th components.', '$b_{ij} = u_iv_j - u_jv_i$ は、第 $i$ 成分と第 $j$ 成分からなる $2\\times2$ 行列式です。'],
          sol: [[`$b_{${PN[k]}} = u_${i + 1}v_${j + 1} - u_${j + 1}v_${i + 1} = (${u[i]})(${v[j]}) - (${u[j]})(${v[i]}) = ${b}$.`, `$b_{${PN[k]}} = u_${i + 1}v_${j + 1} - u_${j + 1}v_${i + 1} = (${u[i]})(${v[j]}) - (${u[j]})(${v[i]}) = ${b}$ です。`], [`This is the signed area of the shadow of the parallelogram on the $x_${i + 1}x_${j + 1}$ plane${b > 0 ? ', positive because the shadow of the turn from $u$ to $v$ is counterclockwise' : b < 0 ? ', negative because the shadow of the turn from $u$ to $v$ is clockwise' : ', zero because the shadow is flat'}.`, `これは平行四辺形の $x_${i + 1}x_${j + 1}$ 平面への影の符号付き面積です${b > 0 ? '。$u$ から $v$ への回転の影が反時計回りなので正です' : b < 0 ? '。$u$ から $v$ への回転の影が時計回りなので負です' : '。影がつぶれているので 0 です'}。`]],
          set: setVec(u, v, null),
        };
      }
      if (form === 1) {
        const cc = r.int(2, 6), which = r.int(0, 1);
        const lhs = which ? `(u + ${cc}v)\\wedge v` : `u\\wedge(${cc}u + v)`;
        return {
          q: [`For any vectors $u$ and $v$, what is $${lhs}$?`, `任意のベクトル $u$、$v$ について、$${lhs}$ は何ですか。`],
          a: { type: 'choice', opts: [['$u\\wedge v$', '$u\\wedge v$'], [`$${cc + 1}\\,u\\wedge v$`, `$${cc + 1}\\,u\\wedge v$`], [`$${cc}\\,u\\wedge v$`, `$${cc}\\,u\\wedge v$`], ['$0$', '$0$']], v: 0 },
          hint: ['Expand by bilinearity and use $x\\wedge x = 0$.', '双線形性で展開し、$x\\wedge x = 0$ を使いましょう。'],
          sol: [[which ? `$(u + ${cc}v)\\wedge v = u\\wedge v + ${cc}\\,v\\wedge v$, and $v\\wedge v = 0$.` : `$u\\wedge(${cc}u + v) = ${cc}\\,u\\wedge u + u\\wedge v$, and $u\\wedge u = 0$.`, which ? `$(u + ${cc}v)\\wedge v = u\\wedge v + ${cc}\\,v\\wedge v$ で、$v\\wedge v = 0$ です。` : `$u\\wedge(${cc}u + v) = ${cc}\\,u\\wedge u + u\\wedge v$ で、$u\\wedge u = 0$ です。`], ['So the result is $u\\wedge v$: a shear of the parallelogram along one of its sides keeps its plane, its orientation and its area.', 'したがって結果は $u\\wedge v$ です。平行四辺形を一辺に沿ってずらしても、平面・向き・面積は変わりません。']],
        };
      }
      const dim = r.int(3, 6), k = r.int(1, dim);
      return {
        q: [`What is the dimension of $\\Lambda^${k}\\mathbb R^${dim}$?`, `$\\Lambda^${k}\\mathbb R^${dim}$ の次元はいくつですか。`],
        a: { type: 'int', v: binom(dim, k) },
        hint: ['A basis is $e_{i_1}\\wedge\\dots\\wedge e_{i_k}$ with $i_1 < \\dots < i_k$.', '基底は $i_1 < \\dots < i_k$ とした $e_{i_1}\\wedge\\dots\\wedge e_{i_k}$ です。'],
        sol: [[`Basis wedges correspond to the ${k}-element subsets of $\\{1,\\dots,${dim}\\}$, because reordering only changes the sign and a repeated index gives 0.`, `基底のウェッジ積は $\\{1,\\dots,${dim}\\}$ の ${k} 元部分集合に対応します。並べ替えは符号を変えるだけで、添字が重なると 0 になるからです。`], [`There are $\\binom{${dim}}{${k}} = ${binom(dim, k)}$ of them.`, `その個数は $\\binom{${dim}}{${k}} = ${binom(dim, k)}$ です。`], [k === dim ? `The top power is a line, which is why a linear map acts on it by a single number, the determinant.` : `Note $\\binom{${dim}}{${k}} = \\binom{${dim}}{${dim - k}}$: $\\Lambda^${k}$ and $\\Lambda^${dim - k}$ have the same dimension, which is what the Hodge star uses.`, k === dim ? `最高次の外冪は直線なので、線形写像はそこに一つの数、つまり行列式として作用します。` : `$\\binom{${dim}}{${k}} = \\binom{${dim}}{${dim - k}}$ なので $\\Lambda^${k}$ と $\\Lambda^${dim - k}$ は同じ次元で、ホッジ双対はこれを利用します。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [u, v] = nonpar(r, hvec), b = wedge2(u, v), A2 = b.reduce((s, x) => s + x * x, 0), A = Math.sqrt(A2);
        return {
          q: [`Find the area of the parallelogram spanned by $u = ${vt(u)}$ and $v = ${vt(v)}$, that is $|u\\wedge v|$.`, `$u = ${vt(u)}$ と $v = ${vt(v)}$ が張る平行四辺形の面積、つまり $|u\\wedge v|$ を求めてください。`],
          a: { type: 'num', v: A, rel: 2e-3, show: Number.isInteger(A) ? undefined : `\\sqrt{${n(A2)}}` },
          hint: ['Compute the three shadow areas $b_{12}, b_{13}, b_{23}$ and add their squares.', '三つの影の面積 $b_{12}, b_{13}, b_{23}$ を計算し、2 乗の和をとりましょう。'],
          sol: [[`$b_{12} = ${n(b[0])}$, $b_{13} = ${n(b[1])}$, $b_{23} = ${n(b[2])}$.`, `$b_{12} = ${n(b[0])}$、$b_{13} = ${n(b[1])}$、$b_{23} = ${n(b[2])}$ です。`], [`$|u\\wedge v|^2 = ${n(b[0] ** 2)} + ${n(b[1] ** 2)} + ${n(b[2] ** 2)} = ${n(A2)}$, so the area is $${n(A, 4)}$.`, `$|u\\wedge v|^2 = ${n(b[0] ** 2)} + ${n(b[1] ** 2)} + ${n(b[2] ** 2)} = ${n(A2)}$ なので、面積は $${n(A, 4)}$ です。`], [`Check with Lagrange: $|u|^2|v|^2 - (u\\cdot v)^2 = ${n(dot(u, u))}\\cdot${n(dot(v, v))} - (${n(dot(u, v))})^2 = ${n(dot(u, u) * dot(v, v) - dot(u, v) ** 2)}$. The squared area is the sum of the squared shadows.`, `ラグランジュの恒等式で確かめると $|u|^2|v|^2 - (u\\cdot v)^2 = ${n(dot(u, u))}\\cdot${n(dot(v, v))} - (${n(dot(u, v))})^2 = ${n(dot(u, u) * dot(v, v) - dot(u, v) ** 2)}$ です。面積の 2 乗は影の面積の 2 乗の和です。`]],
          set: setVec(u, v, null),
        };
      }
      if (form === 1) {
        const [u, v] = nonpar(r, hvec), b = wedge2(u, v), cr = cross(u, v);
        return {
          q: [`Write $u\\wedge v = b_{12}e_{12} + b_{13}e_{13} + b_{23}e_{23}$ for $u = ${vt(u)}$ and $v = ${vt(v)}$.`, `$u = ${vt(u)}$、$v = ${vt(v)}$ について $u\\wedge v = b_{12}e_{12} + b_{13}e_{13} + b_{23}e_{23}$ と書いてください。`],
          a: { type: 'tuple', v: b, labels: ['$b_{12}$', '$b_{13}$', '$b_{23}$'], tol: 1e-6 },
          hint: ['$b_{ij} = u_iv_j - u_jv_i$ for each pair $i < j$.', '各組 $i < j$ について $b_{ij} = u_iv_j - u_jv_i$ です。'],
          sol: [[`$b_{12} = ${n(u[0])}\\cdot${n(v[1])} - ${n(u[1])}\\cdot${n(v[0])} = ${n(b[0])}$, $b_{13} = ${n(u[0])}\\cdot${n(v[2])} - ${n(u[2])}\\cdot${n(v[0])} = ${n(b[1])}$, $b_{23} = ${n(u[1])}\\cdot${n(v[2])} - ${n(u[2])}\\cdot${n(v[1])} = ${n(b[2])}$.`, `$b_{12} = ${n(u[0])}\\cdot${n(v[1])} - ${n(u[1])}\\cdot${n(v[0])} = ${n(b[0])}$、$b_{13} = ${n(u[0])}\\cdot${n(v[2])} - ${n(u[2])}\\cdot${n(v[0])} = ${n(b[1])}$、$b_{23} = ${n(u[1])}\\cdot${n(v[2])} - ${n(u[2])}\\cdot${n(v[1])} = ${n(b[2])}$ です。`], [`The Hodge star rearranges them into $u\\times v = (b_{23}, -b_{13}, b_{12}) = ${vt(cr)}$: the same three numbers, one with its sign changed.`, `ホッジ双対で並べ替えると $u\\times v = (b_{23}, -b_{13}, b_{12}) = ${vt(cr)}$ です。同じ三つの数で、一つだけ符号が変わります。`]],
          set: setVec(u, v, null),
        };
      }
      let u, v, w, d;
      for (let i = 0; i < 40; i++) { u = hvec(r); v = hvec(r); w = hvec(r); d = det3(u, v, w); if (Math.abs(d) > 1e-9) break; }
      const b = wedge2(u, v);
      return {
        q: [`Find the number $D$ with $u\\wedge v\\wedge w = D\\,e_1\\wedge e_2\\wedge e_3$ for $u = ${vt(u)}$, $v = ${vt(v)}$, $w = ${vt(w)}$.`, `$u = ${vt(u)}$、$v = ${vt(v)}$、$w = ${vt(w)}$ について、$u\\wedge v\\wedge w = D\\,e_1\\wedge e_2\\wedge e_3$ となる数 $D$ を求めてください。`],
        a: { type: 'num', v: d, tol: 1e-6 },
        hint: ['Compute $u\\wedge v$ first, then $(u\\wedge v)\\wedge w = (b_{12}w_3 - b_{13}w_2 + b_{23}w_1)\\,e_{123}$.', 'まず $u\\wedge v$ を求め、$(u\\wedge v)\\wedge w = (b_{12}w_3 - b_{13}w_2 + b_{23}w_1)\\,e_{123}$ を使いましょう。'],
        sol: [[`$u\\wedge v$ has $b_{12} = ${n(b[0])}$, $b_{13} = ${n(b[1])}$, $b_{23} = ${n(b[2])}$.`, `$u\\wedge v$ は $b_{12} = ${n(b[0])}$、$b_{13} = ${n(b[1])}$、$b_{23} = ${n(b[2])}$ です。`], [`$D = ${n(b[0])}\\cdot${n(w[2])} - (${n(b[1])})\\cdot${n(w[1])} + ${n(b[2])}\\cdot${n(w[0])} = ${n(d)}$, which is $\\det[u\\ v\\ w]$.`, `$D = ${n(b[0])}\\cdot${n(w[2])} - (${n(b[1])})\\cdot${n(w[1])} + ${n(b[2])}\\cdot${n(w[0])} = ${n(d)}$ で、これは $\\det[u\\ v\\ w]$ です。`], [`The parallelepiped has volume $${n(Math.abs(d))}$ and $(u, v, w)$ is ${d > 0 ? 'right-handed' : 'left-handed'}.`, `平行六面体の体積は $${n(Math.abs(d))}$ で、$(u, v, w)$ は${d > 0 ? '右手系' : '左手系'}です。`]],
        set: setVec(u, v, w, 1),
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        let u, v, b;
        for (let i = 0; i < 60; i++) { u = ivec(r, 2); v = ivec(r, 2); b = wedge2(u, v); if (b[0] !== 0) break; }
        if (b[0] === 0) { u = [1, 0, 1]; v = [0, 1, 2]; b = wedge2(u, v); }
        const w1 = r.nz(-3, 3), w2 = r.int(-3, 3), cc = (b[1] * w2 - b[2] * w1) / b[0];
        return {
          q: [`Let $u = ${vt(u)}$ and $v = ${vt(v)}$. For which $c$ is $w = (${w1}, ${w2}, c)$ in the plane of $u$ and $v$?`, `$u = ${vt(u)}$、$v = ${vt(v)}$ とします。$w = (${w1}, ${w2}, c)$ が $u$ と $v$ の平面に含まれるのは $c$ がいくつのときですか。`],
          a: { type: 'num', v: cc, tol: 1e-6, show: frac(b[1] * w2 - b[2] * w1, b[0]) },
          hint: ['$w$ lies in the plane exactly when $u\\wedge v\\wedge w = 0$.', '$w$ がその平面にあるのは、ちょうど $u\\wedge v\\wedge w = 0$ のときです。'],
          sol: [[`$u\\wedge v$ has $b_{12} = ${b[0]}$, $b_{13} = ${b[1]}$, $b_{23} = ${b[2]}$.`, `$u\\wedge v$ は $b_{12} = ${b[0]}$、$b_{13} = ${b[1]}$、$b_{23} = ${b[2]}$ です。`], [`$u\\wedge v\\wedge w = (${b[0]}c - (${b[1]})(${w2}) + (${b[2]})(${w1}))\\,e_{123}$, which vanishes for $c = ${frac(b[1] * w2 - b[2] * w1, b[0])}$.`, `$u\\wedge v\\wedge w = (${b[0]}c - (${b[1]})(${w2}) + (${b[2]})(${w1}))\\,e_{123}$ で、これは $c = ${frac(b[1] * w2 - b[2] * w1, b[0])}$ で 0 になります。`], ['A trivector measures volume, so it vanishes exactly when the three vectors are linearly dependent.', '三重ベクトルは体積を測るので、三つのベクトルが一次従属のときちょうど 0 になります。']],
        };
      }
      if (form === 1) {
        const a = r.nz(-3, 3), bb = r.nz(-3, 3), cc = r.nz(-3, 3), v = [a, bb, cc], k = r.int(0, 2);
        // u = (1, x, x^2)
        const expr = [`${bb} - (${a})*x`, `${cc} - (${a})*x^2`, `(${cc})*x - (${bb})*x^2`][k];
        const tex = [`${bb} ${a < 0 ? '+' : '-'} ${Math.abs(a) === 1 ? '' : Math.abs(a)}x`, `${cc} ${a < 0 ? '+' : '-'} ${Math.abs(a) === 1 ? '' : Math.abs(a)}x^2`, `${cc === 1 ? '' : cc === -1 ? '-' : cc}x ${bb < 0 ? '+' : '-'} ${Math.abs(bb) === 1 ? '' : Math.abs(bb)}x^2`][k];
        const [i, j] = PAIRS[k];
        return {
          q: [`Let $u = (1, x, x^2)$ and $v = ${vt(v)}$. Find the coefficient $b_{${PN[k]}}$ of $e_${i + 1}\\wedge e_${j + 1}$ in $u\\wedge v$ as a function of $x$.`, `$u = (1, x, x^2)$、$v = ${vt(v)}$ とします。$u\\wedge v$ における $e_${i + 1}\\wedge e_${j + 1}$ の係数 $b_{${PN[k]}}$ を $x$ の関数として求めてください。`],
          a: { type: 'expr', v: expr, vars: ['x'], dom: { x: [-2, 2] }, lhs: [`$b_{${PN[k]}} =$`, `$b_{${PN[k]}} =$`] },
          hint: ['$b_{ij} = u_iv_j - u_jv_i$ with $u_1 = 1$, $u_2 = x$, $u_3 = x^2$.', '$u_1 = 1$、$u_2 = x$、$u_3 = x^2$ として $b_{ij} = u_iv_j - u_jv_i$ です。'],
          sol: [[`$b_{${PN[k]}} = u_${i + 1}v_${j + 1} - u_${j + 1}v_${i + 1}$ with $u_${i + 1} = ${['1', '1', 'x'][k]}$ and $u_${j + 1} = ${['x', 'x^2', 'x^2'][k]}$.`, `$u_${i + 1} = ${['1', '1', 'x'][k]}$、$u_${j + 1} = ${['x', 'x^2', 'x^2'][k]}$ として $b_{${PN[k]}} = u_${i + 1}v_${j + 1} - u_${j + 1}v_${i + 1}$ です。`], [`So $b_{${PN[k]}} = ${tex}$.`, `したがって $b_{${PN[k]}} = ${tex}$ です。`], ['Each component of a wedge of moving vectors is a polynomial in their components: the wedge is bilinear, so it is as smooth as its factors.', '動くベクトルのウェッジ積の各成分は、成分の多項式です。ウェッジ積は双線形なので、因子と同じだけ滑らかです。']],
        };
      }
      if (form === 2) {
        const NS = [[1, 1, 1], [1, 1, 0], [1, 0, 1], [0, 1, 1], [1, -1, 0], [2, 1, 2], [1, 2, 2]], nv = r.pick(NS), nn = Math.sqrt(dot(nv, nv));
        const [u, v] = nonpar(r, (q) => ivec(q, 2)), cr = cross(u, v), area = Math.abs(dot(cr, nv)) / nn;
        return {
          q: [`The parallelogram on $u = ${vt(u)}$ and $v = ${vt(v)}$ is projected orthogonally onto the plane through 0 with normal $${vt(nv)}$. Find the area of the projection.`, `$u = ${vt(u)}$ と $v = ${vt(v)}$ の平行四辺形を、法線 $${vt(nv)}$ をもつ原点を通る平面に直交射影します。射影の面積を求めてください。`],
          a: { type: 'num', v: area, rel: 2e-3 },
          hint: ['Choose coordinates with the normal as third axis: the shadow area is the component of $\\star(u\\wedge v) = u\\times v$ along the unit normal.', '法線を第 3 軸とする座標をとると、影の面積は $\\star(u\\wedge v) = u\\times v$ の単位法線方向の成分です。'],
          sol: [[`$u\\times v = ${vt(cr)}$.`, `$u\\times v = ${vt(cr)}$ です。`], [`The unit normal is $${vt(nv)}/${Number.isInteger(nn) ? nn : `\\sqrt{${dot(nv, nv)}}`}$, so the area is $|${dot(cr, nv)}|/${Number.isInteger(nn) ? nn : `\\sqrt{${dot(nv, nv)}}`} = ${n(area, 4)}$.`, `単位法線は $${vt(nv)}/${Number.isInteger(nn) ? nn : `\\sqrt{${dot(nv, nv)}}`}$ なので、面積は $|${dot(cr, nv)}|/${Number.isInteger(nn) ? nn : `\\sqrt{${dot(nv, nv)}}`} = ${n(area, 4)}$ です。`], ['The coordinate shadows of the experiment are the special cases with normal $e_3$, $e_2$ and $e_1$; for any plane the shadow area is at most the true area $|u\\wedge v|$.', '実験の座標平面への影は、法線が $e_3$、$e_2$、$e_1$ の特別な場合です。どの平面でも影の面積は本当の面積 $|u\\wedge v|$ 以下です。']],
        };
      }
      const CASES = [
        { t: 'e_{12} + e_{34}', simple: false, why: ['$\\omega\\wedge\\omega = 2\\,e_{1234} \\ne 0$', '$\\omega\\wedge\\omega = 2\\,e_{1234} \\ne 0$'] },
        { t: 'e_{13} + e_{24}', simple: false, why: ['$\\omega\\wedge\\omega = 2\\,e_{1324} = -2\\,e_{1234} \\ne 0$', '$\\omega\\wedge\\omega = 2\\,e_{1324} = -2\\,e_{1234} \\ne 0$'] },
        { t: 'e_{14} + e_{23}', simple: false, why: ['$\\omega\\wedge\\omega = 2\\,e_{1423} = 2\\,e_{1234} \\ne 0$', '$\\omega\\wedge\\omega = 2\\,e_{1423} = 2\\,e_{1234} \\ne 0$'] },
        { t: 'e_{12} + e_{13}', simple: true, why: ['$\\omega = e_1\\wedge(e_2 + e_3)$', '$\\omega = e_1\\wedge(e_2 + e_3)$'] },
        { t: 'e_{12} + e_{23}', simple: true, why: ['$\\omega = (e_1 - e_3)\\wedge e_2$', '$\\omega = (e_1 - e_3)\\wedge e_2$'] },
        { t: 'e_{14} + e_{24}', simple: true, why: ['$\\omega = (e_1 + e_2)\\wedge e_4$', '$\\omega = (e_1 + e_2)\\wedge e_4$'] },
      ];
      const cs = r.pick(CASES);
      return {
        q: [`In $\\mathbb R^4$, is the bivector $\\omega = ${cs.t}$ of the form $u\\wedge v$?`, `$\\mathbb R^4$ で、二重ベクトル $\\omega = ${cs.t}$ は $u\\wedge v$ の形に書けますか。`],
        a: { type: 'choice', fixed: true, opts: [['Yes', 'はい'], ['No', 'いいえ']], v: cs.simple ? 0 : 1 },
        hint: ['A simple bivector $u\\wedge v$ satisfies $\\omega\\wedge\\omega = u\\wedge v\\wedge u\\wedge v = 0$, and in $\\mathbb R^4$ the converse holds.', '単純な二重ベクトル $u\\wedge v$ は $\\omega\\wedge\\omega = u\\wedge v\\wedge u\\wedge v = 0$ を満たし、$\\mathbb R^4$ では逆も成り立ちます。'],
        sol: [[`${cs.simple ? 'Yes' : 'No'}: ${cs.why[0]}.`, `${cs.simple ? 'はい' : 'いいえ'}。${cs.why[1]} です。`], [cs.simple ? 'Two terms that share a factor combine into one wedge, by bilinearity.' : 'A wedge $u\\wedge v$ has $\\omega\\wedge\\omega = 0$ because it contains $u$ twice, so this $\\omega$ is not one. In the Plücker coordinates this is the relation $p_{12}p_{34} - p_{13}p_{24} + p_{14}p_{23} = 0$.', cs.simple ? '共通の因子をもつ二つの項は、双線形性で一つのウェッジ積にまとまります。' : 'ウェッジ積 $u\\wedge v$ は $u$ を二度含むので $\\omega\\wedge\\omega = 0$ ですが、この $\\omega$ はそうではありません。プリュッカー座標では、これは関係式 $p_{12}p_{34} - p_{13}p_{24} + p_{14}p_{23} = 0$ です。'], ['So in four dimensions, unlike three, most bivectors are not a single oriented plane element: $\\Lambda^2\\mathbb R^4$ has dimension 6, the simple ones only a 5-dimensional cone.', 'したがって 4 次元では、3 次元と違って、ほとんどの二重ベクトルは一つの向きのついた平面の要素ではありません。$\\Lambda^2\\mathbb R^4$ は 6 次元ですが、単純なものは 5 次元の錐をなすだけです。']],
      };
    },
  ];

  /* ---------------- mla-determinant ---------------- */
  const setA = (A, extra = {}) => (A.flat().every((x) => Math.abs(x) <= 2.5 + 1e-9 && Math.abs(x * 10 - Math.round(x * 10)) < 1e-9) ? { a11: A[0][0], a21: A[1][0], a12: A[0][1], a22: A[1][1], comp: 0, ...extra } : undefined);
  const intA = (r, a = 2) => [[r.int(-a, a), r.int(-a, a)], [r.int(-a, a), r.int(-a, a)]];
  const nzA = (r, a = 2, sign = 0) => { for (let i = 0; i < 80; i++) { const A = intA(r, a), d = det2(A); if (d !== 0 && (!sign || Math.sign(d) === sign)) return A; } return sign < 0 ? [[0, 1], [1, 0]] : [[2, 1], [1, 1]]; };
  const mtx = (A) => mat(A);
  Q['mla-determinant'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const A = intA(r, 2), d = det2(A);
        return {
          q: [`The columns of $A$ are $Ae_1 = (${A[0][0]}, ${A[1][0]})$ and $Ae_2 = (${A[0][1]}, ${A[1][1]})$. Find the number $d$ with $Ae_1\\wedge Ae_2 = d\\,e_1\\wedge e_2$.`, `$A$ の列は $Ae_1 = (${A[0][0]}, ${A[1][0]})$、$Ae_2 = (${A[0][1]}, ${A[1][1]})$ です。$Ae_1\\wedge Ae_2 = d\\,e_1\\wedge e_2$ となる数 $d$ を求めてください。`],
          a: { type: 'int', v: d },
          hint: ['Expand $(a_{11}e_1 + a_{21}e_2)\\wedge(a_{12}e_1 + a_{22}e_2)$ using $e_i\\wedge e_i = 0$ and $e_2\\wedge e_1 = -e_1\\wedge e_2$.', '$e_i\\wedge e_i = 0$ と $e_2\\wedge e_1 = -e_1\\wedge e_2$ を使って $(a_{11}e_1 + a_{21}e_2)\\wedge(a_{12}e_1 + a_{22}e_2)$ を展開しましょう。'],
          sol: [[`Only the mixed terms survive: $a_{11}a_{22}\\,e_1\\wedge e_2 + a_{21}a_{12}\\,e_2\\wedge e_1 = (a_{11}a_{22} - a_{12}a_{21})\\,e_1\\wedge e_2$.`, `残るのは交差項だけで、$a_{11}a_{22}\\,e_1\\wedge e_2 + a_{21}a_{12}\\,e_2\\wedge e_1 = (a_{11}a_{22} - a_{12}a_{21})\\,e_1\\wedge e_2$ です。`], [`$d = (${A[0][0]})(${A[1][1]}) - (${A[0][1]})(${A[1][0]}) = ${d} = \\det A$.`, `$d = (${A[0][0]})(${A[1][1]}) - (${A[0][1]})(${A[1][0]}) = ${d} = \\det A$ です。`], [d === 0 ? 'The columns are dependent: $A$ flattens the plane onto a line or a point.' : `The unit square goes to a parallelogram of area ${Math.abs(d)}, with its orientation ${d > 0 ? 'kept' : 'reversed'}.`, d === 0 ? '列が一次従属で、$A$ は平面を直線か点につぶします。' : `単位正方形は面積 ${Math.abs(d)} の平行四辺形に写り、向きは${d > 0 ? '保たれます' : '反転します'}。`]],
          set: setA(A),
        };
      }
      if (form === 1) {
        const A = nzA(r, 2), d = det2(A), s = r.pick([0.5, 1.5, 2, 2.5, 3, 4, 6]) * r.pick([1, -1]);
        return {
          q: [`A map $A$ of the plane has $\\det A = ${d}$. A parallelogram has $p\\wedge q = ${n(s)}\\,e_1\\wedge e_2$. Find the number $c$ with $Ap\\wedge Aq = c\\,e_1\\wedge e_2$.`, `平面の写像 $A$ が $\\det A = ${d}$ をもちます。平行四辺形が $p\\wedge q = ${n(s)}\\,e_1\\wedge e_2$ を満たすとき、$Ap\\wedge Aq = c\\,e_1\\wedge e_2$ となる数 $c$ を求めてください。`],
          a: { type: 'num', v: d * s, tol: 1e-9 },
          hint: ['$\\Lambda^2A$ multiplies every bivector in the plane by the same number.', '$\\Lambda^2A$ は平面のすべての二重ベクトルを同じ数倍します。'],
          sol: [[`$\\Lambda^2\\mathbb R^2$ is a line, so $Ap\\wedge Aq = \\det A\\,(p\\wedge q)$.`, `$\\Lambda^2\\mathbb R^2$ は直線なので $Ap\\wedge Aq = \\det A\\,(p\\wedge q)$ です。`], [`$c = ${d}\\cdot${n(s)} = ${n(d * s)}$: the area becomes $${n(Math.abs(d * s))}$, ${d > 0 ? 'with the orientation kept' : 'with the orientation reversed'}.`, `$c = ${d}\\cdot${n(s)} = ${n(d * s)}$ で、面積は $${n(Math.abs(d * s))}$ になり、向きは${d > 0 ? '保たれます' : '反転します'}。`]],
          set: setA(A),
        };
      }
      const A = nzA(r, 2), d = det2(A);
      return {
        q: [`Does $A = ${mtx(A)}$ preserve the orientation of the plane?`, `$A = ${mtx(A)}$ は平面の向きを保ちますか。`],
        a: { type: 'choice', fixed: true, opts: [['Yes', 'はい'], ['No', 'いいえ']], v: d > 0 ? 0 : 1 },
        hint: ['Look at the sign of $\\det A$, the factor by which $A$ multiplies $e_1\\wedge e_2$.', '$A$ が $e_1\\wedge e_2$ に掛ける倍率 $\\det A$ の符号を見ましょう。'],
        sol: [[`$\\det A = ${d}$.`, `$\\det A = ${d}$ です。`], [d > 0 ? 'It is positive, so the turn from $Ae_1$ to $Ae_2$ is counterclockwise like the turn from $e_1$ to $e_2$: orientation is preserved.' : 'It is negative, so the turn from $Ae_1$ to $Ae_2$ is clockwise: $A$ reverses orientation, like a reflection.', d > 0 ? '正なので、$Ae_1$ から $Ae_2$ への回転は $e_1$ から $e_2$ への回転と同じく反時計回りで、向きは保たれます。' : '負なので、$Ae_1$ から $Ae_2$ への回転は時計回りで、$A$ は鏡映のように向きを反転します。']],
        set: setA(A),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const A = nzA(r, 2), d = det2(A), th = r.int(-6, 6) * 15, k = r.pick([-2, -1.5, -1, -0.5, 0.5, 1.5, 2]);
        return {
          q: [`$A = ${mtx(A)}$ and $B$ is a stretch by $${n(k)}$ along $x_1$ followed by a rotation through $${th}^\\circ$. Find $\\det(BA)$.`, `$A = ${mtx(A)}$ とし、$B$ は $x_1$ 方向への $${n(k)}$ 倍の伸縮の後に $${th}^\\circ$ の回転をする写像です。$\\det(BA)$ を求めてください。`],
          a: { type: 'num', v: k * d, tol: 1e-9 },
          hint: ['Use $\\Lambda^2(BA) = \\Lambda^2B\\,\\Lambda^2A$; a rotation has determinant 1.', '$\\Lambda^2(BA) = \\Lambda^2B\\,\\Lambda^2A$ を使います。回転の行列式は 1 です。'],
          sol: [[`$\\det A = ${d}$, and $\\det B = \\det R_{${th}^\\circ}\\cdot\\det\\operatorname{diag}(${n(k)}, 1) = 1\\cdot${n(k)}$.`, `$\\det A = ${d}$、$\\det B = \\det R_{${th}^\\circ}\\cdot\\det\\operatorname{diag}(${n(k)}, 1) = 1\\cdot${n(k)}$ です。`], [`$\\det(BA) = \\det B\\,\\det A = ${n(k)}\\cdot${d} = ${n(k * d)}$.`, `$\\det(BA) = \\det B\\,\\det A = ${n(k)}\\cdot${d} = ${n(k * d)}$ です。`], ['Each map multiplies signed areas by its own factor, so the factors multiply; the angle of the rotation plays no part.', 'それぞれの写像が符号付き面積に自分の倍率を掛けるので、倍率は掛け合わされます。回転角は関係しません。']],
          set: setA(A, { comp: 1, bth: th, bk: k }),
        };
      }
      if (form === 1) {
        const A = [0, 1, 2].map(() => [r.int(-3, 3), r.int(-3, 3), r.int(-3, 3)]), S = [[0, 1], [0, 2], [1, 2]], I = r.int(0, 2), J = r.int(0, 2), m = minor2(A, S[I], S[J]);
        const nm = (s) => `${s[0] + 1}${s[1] + 1}`;
        return {
          q: [`For $A = ${mtx(A)}$, find the entry of $\\Lambda^2A$ in row $e_{${nm(S[I])}}$ and column $e_{${nm(S[J])}}$, that is, the coefficient of $e_{${nm(S[I])}}$ in $Ae_${S[J][0] + 1}\\wedge Ae_${S[J][1] + 1}$.`, `$A = ${mtx(A)}$ について、$\\Lambda^2A$ の行 $e_{${nm(S[I])}}$、列 $e_{${nm(S[J])}}$ の成分、つまり $Ae_${S[J][0] + 1}\\wedge Ae_${S[J][1] + 1}$ における $e_{${nm(S[I])}}$ の係数を求めてください。`],
          a: { type: 'int', v: m },
          hint: ['It is the $2\\times2$ minor of $A$ with rows $' + `${S[I][0] + 1}, ${S[I][1] + 1}` + '$ and columns $' + `${S[J][0] + 1}, ${S[J][1] + 1}` + '$.', '$A$ の第 $' + `${S[I][0] + 1}, ${S[I][1] + 1}` + '$ 行と第 $' + `${S[J][0] + 1}, ${S[J][1] + 1}` + '$ 列からなる $2\\times2$ 小行列式です。'],
          sol: [[`The coefficient of $e_{${nm(S[I])}}$ in a wedge $x\\wedge y$ is $x_${S[I][0] + 1}y_${S[I][1] + 1} - x_${S[I][1] + 1}y_${S[I][0] + 1}$; here $x = Ae_${S[J][0] + 1}$ and $y = Ae_${S[J][1] + 1}$ are columns of $A$.`, `ウェッジ積 $x\\wedge y$ における $e_{${nm(S[I])}}$ の係数は $x_${S[I][0] + 1}y_${S[I][1] + 1} - x_${S[I][1] + 1}y_${S[I][0] + 1}$ で、ここで $x = Ae_${S[J][0] + 1}$、$y = Ae_${S[J][1] + 1}$ は $A$ の列です。`], [`That is $(${A[S[I][0]][S[J][0]]})(${A[S[I][1]][S[J][1]]}) - (${A[S[I][0]][S[J][1]]})(${A[S[I][1]][S[J][0]]}) = ${m}$.`, `これは $(${A[S[I][0]][S[J][0]]})(${A[S[I][1]][S[J][1]]}) - (${A[S[I][0]][S[J][1]]})(${A[S[I][1]][S[J][0]]}) = ${m}$ です。`], ['All nine such minors form the $3\\times3$ matrix of $\\Lambda^2A$, the second compound matrix; through the Hodge star it is the cofactor matrix of $A$.', 'このような九つの小行列式が $\\Lambda^2A$ の $3\\times3$ 行列、つまり 2 次の複合行列をなします。ホッジ双対を通すと、これは $A$ の余因子行列です。']],
        };
      }
      const A = nzA(r, 2), d = det2(A), tr = A[0][0] + A[1][1], t = r.pick([0.2, 0.25, 0.4, 0.5, 0.6, 0.75, 0.8]), val = 1 + (tr - 2) * t + (1 - tr + d) * t * t;
      return {
        q: [`Let $A = ${mtx(A)}$ and $A_t = (1-t)I + tA$. Find $\\det A_{${n(t)}}$.`, `$A = ${mtx(A)}$、$A_t = (1-t)I + tA$ とします。$\\det A_{${n(t)}}$ を求めてください。`],
        a: { type: 'num', v: val, tol: 1e-6 },
        hint: ['Write out $A_t$ entry by entry, or use $\\det A_t = 1 + (\\operatorname{tr}A - 2)t + (1 - \\operatorname{tr}A + \\det A)t^2$.', '$A_t$ を成分ごとに書くか、$\\det A_t = 1 + (\\operatorname{tr}A - 2)t + (1 - \\operatorname{tr}A + \\det A)t^2$ を使いましょう。'],
        sol: [[`$\\operatorname{tr}A = ${tr}$ and $\\det A = ${d}$, so $\\det A_t = ${poly(tr - 2, 1 - tr + d)}$.`, `$\\operatorname{tr}A = ${tr}$、$\\det A = ${d}$ なので $\\det A_t = ${poly(tr - 2, 1 - tr + d)}$ です。`], [`At $t = ${n(t)}$ this is $${n(val, 4)}$.`, `$t = ${n(t)}$ では $${n(val, 4)}$ です。`], [val > 0 ? 'Positive: the image of the square still has the orientation of the square.' : val < 0 ? 'Negative: along the path the image of the square has already been flattened and turned over.' : 'Zero: at this moment the image of the square is flat.', val > 0 ? '正なので、正方形の像はまだ元と同じ向きです。' : val < 0 ? '負なので、道の途中で正方形の像はすでにつぶれて裏返っています。' : '0 なので、この瞬間に正方形の像はつぶれています。']],
        set: setA(A),
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const A = nzA(r, 2, -1), d = det2(A), tr = A[0][0] + A[1][1], c1 = tr - 2, c2 = 1 - tr + d;
        const ts = Math.abs(c2) < 1e-12 ? [-1 / c1] : [(-c1 + Math.sqrt(c1 * c1 - 4 * c2)) / (2 * c2), (-c1 - Math.sqrt(c1 * c1 - 4 * c2)) / (2 * c2)];
        const t0 = ts.filter((t) => t > 0 && t < 1)[0];
        return {
          q: [`Let $A = ${mtx(A)}$. Along $A_t = (1-t)I + tA$, at which $t$ in $(0,1)$ does the image of the unit square collapse? Give 3 decimals.`, `$A = ${mtx(A)}$ とします。$A_t = (1-t)I + tA$ に沿って、単位正方形の像が $(0,1)$ のどの $t$ でつぶれますか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: t0, tol: 1.5e-3 },
          hint: ['Solve $\\det A_t = 1 + (\\operatorname{tr}A - 2)t + (1 - \\operatorname{tr}A + \\det A)t^2 = 0$. Since $\\det A < 0$ there is a root in $(0,1)$.', '$\\det A_t = 1 + (\\operatorname{tr}A - 2)t + (1 - \\operatorname{tr}A + \\det A)t^2 = 0$ を解きます。$\\det A < 0$ なので $(0,1)$ に根があります。'],
          sol: [[`$\\operatorname{tr}A = ${tr}$, $\\det A = ${d}$, so $\\det A_t = ${poly(c1, c2)}$.`, `$\\operatorname{tr}A = ${tr}$、$\\det A = ${d}$ なので $\\det A_t = ${poly(c1, c2)}$ です。`], [`Its root in $(0,1)$ is $t \\approx ${n(t0, 4)}$.`, `$(0,1)$ にある根は $t \\approx ${n(t0, 4)}$ です。`], ['The value goes from $1$ at $t = 0$ to $\\det A < 0$ at $t = 1$, so by the intermediate value theorem it must vanish in between: no path of invertible matrices reverses orientation.', '値は $t = 0$ での $1$ から $t = 1$ での $\\det A < 0$ まで変わるので、中間値の定理によりその間で必ず 0 になります。正則行列の道で向きを反転することはできません。']],
          set: setA(A),
        };
      }
      if (form === 1) {
        const A = nzA(r, 3), d = det2(A), tr = A[0][0] + A[1][1], c1 = tr - 2, c2 = 1 - tr + d;
        return {
          q: [`For $A = ${mtx(A)}$, write $\\det\\bigl((1-t)I + tA\\bigr)$ as a polynomial in $t$.`, `$A = ${mtx(A)}$ について、$\\det\\bigl((1-t)I + tA\\bigr)$ を $t$ の多項式で表してください。`],
          a: { type: 'expr', v: `1 + (${c1})*t + (${c2})*t^2`, vars: ['t'], dom: { t: [-1.5, 1.5] }, lhs: ['$\\det A_t =$', '$\\det A_t =$'] },
          hint: ['The diagonal entries of $A_t$ are $1 - t + ta_{ii}$, the off-diagonal ones $ta_{ij}$.', '$A_t$ の対角成分は $1 - t + ta_{ii}$、非対角成分は $ta_{ij}$ です。'],
          sol: [[`$\\det A_t = (1 - t + ${A[0][0]}t)(1 - t + ${A[1][1]}t) - (${A[0][1]}t)(${A[1][0]}t)$.`, `$\\det A_t = (1 - t + ${A[0][0]}t)(1 - t + ${A[1][1]}t) - (${A[0][1]}t)(${A[1][0]}t)$ です。`], [`Expanding gives $${poly(c1, c2)}$, that is $1 + (\\operatorname{tr}A - 2)t + (1 - \\operatorname{tr}A + \\det A)t^2$ with $\\operatorname{tr}A = ${tr}$, $\\det A = ${d}$.`, `展開すると $${poly(c1, c2)}$、つまり $\\operatorname{tr}A = ${tr}$、$\\det A = ${d}$ とした $1 + (\\operatorname{tr}A - 2)t + (1 - \\operatorname{tr}A + \\det A)t^2$ です。`], ['Check the ends: the value is $1 = \\det I$ at $t = 0$ and $1 + (\\operatorname{tr}A - 2) + (1 - \\operatorname{tr}A + \\det A) = \\det A$ at $t = 1$.', '両端で確かめると、$t = 0$ では $1 = \\det I$、$t = 1$ では $1 + (\\operatorname{tr}A - 2) + (1 - \\operatorname{tr}A + \\det A) = \\det A$ です。']],
          set: setA(A),
        };
      }
      if (form === 2) {
        const [nn, k] = r.pick([[3, 2], [4, 2], [4, 3], [5, 2], [3, 1]]), d = r.pick([-3, -2, 2, 3, 4, 5]), e = binom(nn - 1, k - 1);
        return {
          q: [`A $${nn}\\times${nn}$ matrix $A$ has $\\det A = ${d}$. Find $\\det(\\Lambda^${k}A)$, the determinant of the induced map on $\\Lambda^${k}\\mathbb R^${nn}$.`, `$${nn}\\times${nn}$ 行列 $A$ が $\\det A = ${d}$ をもちます。$\\Lambda^${k}\\mathbb R^${nn}$ 上の誘導写像の行列式 $\\det(\\Lambda^${k}A)$ を求めてください。`],
          a: { type: 'num', v: d ** e, rel: 1e-9 },
          hint: ['Try a diagonal $A = \\operatorname{diag}(\\lambda_1,\\dots,\\lambda_n)$: $\\Lambda^kA$ is diagonal with entries $\\lambda_{i_1}\\cdots\\lambda_{i_k}$. How often does each $\\lambda_i$ appear?', '対角行列 $A = \\operatorname{diag}(\\lambda_1,\\dots,\\lambda_n)$ で考えると、$\\Lambda^kA$ は成分 $\\lambda_{i_1}\\cdots\\lambda_{i_k}$ の対角行列です。各 $\\lambda_i$ は何回現れますか。'],
          sol: [[`For diagonal $A$, $\\det\\Lambda^${k}A$ is the product of $\\lambda_{i_1}\\cdots\\lambda_{i_${k}}$ over all ${k}-subsets; each $\\lambda_i$ lies in $\\binom{${nn - 1}}{${k - 1}} = ${e}$ of them, so $\\det\\Lambda^${k}A = (\\det A)^{${e}}$ (Sylvester and Franke). Both sides are polynomial in the entries and agree on the dense set of diagonalizable matrices, so the identity holds for all $A$.`, `対角な $A$ では $\\det\\Lambda^${k}A$ はすべての ${k} 元部分集合にわたる $\\lambda_{i_1}\\cdots\\lambda_{i_${k}}$ の積で、各 $\\lambda_i$ は $\\binom{${nn - 1}}{${k - 1}} = ${e}$ 個の部分集合に含まれるので $\\det\\Lambda^${k}A = (\\det A)^{${e}}$ です（シルベスター・フランケの定理）。両辺は成分の多項式で、稠密な対角化可能行列の集合で一致するので、すべての $A$ で成り立ちます。`], [`Here $(${d})^{${e}} = ${d ** e}$.`, `ここでは $(${d})^{${e}} = ${d ** e}$ です。`]],
        };
      }
      let A, j, other;
      for (let i = 0; i < 60; i++) { A = intA(r, 2); j = r.int(0, 1); other = j === 0 ? A[1][0] : A[0][1]; if (other !== 0) break; }
      if (other === 0) { A = [[1, 0], [2, 1]]; j = 0; other = 2; }
      const sol = (A[0][0] * A[1][1]) / other, name = j === 0 ? 'a_{12}' : 'a_{21}';
      const Ash = j === 0 ? [[A[0][0], 'c'], [A[1][0], A[1][1]]] : [[A[0][0], A[0][1]], ['c', A[1][1]]];
      const Aset = j === 0 ? [[A[0][0], sol], [A[1][0], A[1][1]]] : [[A[0][0], A[0][1]], [sol, A[1][1]]];
      return {
        q: [`For which value of $c$ does $A = ${mtx(Ash)}$ flatten the plane, so that $Ae_1\\wedge Ae_2 = 0$?`, `$A = ${mtx(Ash)}$ が平面をつぶす、つまり $Ae_1\\wedge Ae_2 = 0$ となるのは $c$ がいくつのときですか。`],
        a: { type: 'num', v: sol, tol: 1e-6, show: frac(A[0][0] * A[1][1], other) },
        hint: ['$Ae_1\\wedge Ae_2 = \\det A\\;e_1\\wedge e_2$, and $\\det A$ is linear in each entry.', '$Ae_1\\wedge Ae_2 = \\det A\\;e_1\\wedge e_2$ で、$\\det A$ は各成分について 1 次です。'],
        sol: [[`$\\det A = (${A[0][0]})(${A[1][1]}) - c\\cdot(${other})$.`, `$\\det A = (${A[0][0]})(${A[1][1]}) - c\\cdot(${other})$ です。`], [`It vanishes for $c = ${frac(A[0][0] * A[1][1], other)}$, and then $${name} = c$ makes the two columns parallel.`, `これは $c = ${frac(A[0][0] * A[1][1], other)}$ で 0 になり、そのとき $${name} = c$ によって二つの列が平行になります。`], ['A map flattens the plane exactly when it multiplies areas by 0, that is, when it is not invertible.', '写像が平面をつぶすのは、面積を 0 倍するとき、つまり正則でないときです。']],
        set: setA(Aset),
      };
    },
  ];

  /* ---------------- mla-tensor-rank ---------------- */
  const tailErr = (s, k) => Math.sqrt(s.slice(k).reduce((a, x) => a + x * x, 0));
  const sList = (s) => s.map((x) => n(x)).join(',\\ ');
  const errSeq = (s, tot) => s.map((_, k) => n(tailErr(s, k) / tot, 3)).concat(['0']).join(',\\ ');
  Q['mla-tensor-rank'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.int(2, 3), terms2 = r.int(1, 2), us = [], vs = [];
        for (let t = 0; t < terms2; t++) { us.push(Array.from({ length: m }, () => r.int(-2, 2))); vs.push(Array.from({ length: m }, () => r.int(-2, 2))); }
        const M = Array.from({ length: m }, (_, i) => Array.from({ length: m }, (_, j) => us.reduce((s, u, t) => s + u[i] * vs[t][j], 0)));
        const rk = rank(M);
        return {
          q: [`What is the rank of $M = ${mat(M)}$, the least number of simple tensors $u\\otimes v$ whose sum is $M$?`, `$M = ${mat(M)}$ の階数、つまり和が $M$ になる単純テンソル $u\\otimes v$ の最小個数はいくつですか。`],
          a: { type: 'int', v: rk },
          hint: ['Count independent rows: a simple tensor $u\\otimes v$ has every row a multiple of $v$.', '一次独立な行を数えましょう。単純テンソル $u\\otimes v$ では、どの行も $v$ の定数倍です。'],
          sol: [[`Row reduction leaves ${rk} nonzero row${rk === 1 ? '' : 's'}, so $\\operatorname{rank}M = ${rk}$.`, `行基本変形をすると 0 でない行が ${rk} 本残るので $\\operatorname{rank}M = ${rk}$ です。`], [rk === 0 ? 'The zero matrix is the empty sum.' : `Each simple tensor contributes rows along a single direction, so ${rk} independent rows need at least ${rk} terms, and a basis of the row space gives exactly ${rk}.`, rk === 0 ? '零行列は空の和です。' : `単純テンソルは一つの方向の行しか生まないので、${rk} 本の独立な行には少なくとも ${rk} 項が必要で、行空間の基底を使えばちょうど ${rk} 項で書けます。`]],
        };
      }
      if (form === 1) {
        const dims = r.chance(0.5) ? [r.int(2, 6), r.int(2, 6)] : [r.int(2, 4), r.int(2, 4), r.int(2, 4)], d = dims.reduce((a, x) => a * x, 1);
        const sp = dims.map((x) => `\\mathbb R^${x}`).join('\\otimes ');
        return {
          q: [`What is the dimension of $${sp}$?`, `$${sp}$ の次元はいくつですか。`],
          a: { type: 'int', v: d },
          hint: ['If $e_i$, $f_j$, ... are bases, the products $e_i\\otimes f_j\\otimes\\cdots$ form a basis.', '$e_i$、$f_j$、… が基底なら、積 $e_i\\otimes f_j\\otimes\\cdots$ が基底になります。'],
          sol: [[`Dimensions multiply: $${dims.join('\\cdot')} = ${d}$.`, `次元は掛け合わされ、$${dims.join('\\cdot')} = ${d}$ です。`], [`An element is a ${dims.length === 2 ? `$${dims[0]}\\times${dims[1]}$ array, a matrix` : `$${dims.join('\\times')}$ array, a tensor of order 3`}, with one entry for each basis tensor. Dimensions add for $\\oplus$ and multiply for $\\otimes$.`, `元は ${dims.length === 2 ? `$${dims[0]}\\times${dims[1]}$ の配列、つまり行列` : `$${dims.join('\\times')}$ の配列、つまり 3 階のテンソル`}で、基底テンソルごとに一つの成分があります。次元は $\\oplus$ では足され、$\\otimes$ では掛けられます。`]],
        };
      }
      const u = [r.nz(-4, 4), r.nz(-4, 4), r.int(-4, 4)], v = [r.int(-4, 4), r.nz(-4, 4), r.nz(-4, 4)], i = r.int(0, 2), j = r.int(0, 2);
      return {
        q: [`For $u = ${vt(u)}$ and $v = ${vt(v)}$, what is the entry $(u\\otimes v)_{${i + 1}${j + 1}}$ in row ${i + 1}, column ${j + 1}?`, `$u = ${vt(u)}$、$v = ${vt(v)}$ について、第 ${i + 1} 行第 ${j + 1} 列の成分 $(u\\otimes v)_{${i + 1}${j + 1}}$ はいくつですか。`],
        a: { type: 'int', v: u[i] * v[j] },
        hint: ['$u\\otimes v$ is the matrix $uv^{\\mathsf T}$, with entries $u_iv_j$.', '$u\\otimes v$ は成分 $u_iv_j$ をもつ行列 $uv^{\\mathsf T}$ です。'],
        sol: [[`$(u\\otimes v)_{${i + 1}${j + 1}} = u_${i + 1}v_${j + 1} = (${u[i]})(${v[j]}) = ${u[i] * v[j]}$.`, `$(u\\otimes v)_{${i + 1}${j + 1}} = u_${i + 1}v_${j + 1} = (${u[i]})(${v[j]}) = ${u[i] * v[j]}$ です。`], ['In the figure this is the cell where the strip $u$ meets the strip $v$: the colour of each cell of a simple tensor is the product of its row and column factors.', '図では、帯 $u$ と帯 $v$ が交わるセルです。単純テンソルの各セルの色は、行の因子と列の因子の積です。']],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0 || form === 1) {
        const len = r.int(4, 6), s = []; let x = r.int(6, 12);
        for (let i = 0; i < len; i++) { s.push(x); x = Math.max(0, x - r.int(1, 4)); }
        if (form === 0) {
          const k = r.int(1, len - 1), e = tailErr(s, k), e2 = s.slice(k).reduce((a, y) => a + y * y, 0);
          return {
            q: [`A matrix has singular values $${sList(s)}$. What is the Frobenius distance $\\|M - M_${k}\\|_F$ from $M$ to its best approximation of rank at most ${k}?`, `行列の特異値が $${sList(s)}$ です。$M$ と、階数 ${k} 以下の最良近似 $M_${k}$ とのフロベニウス距離 $\\|M - M_${k}\\|_F$ はいくつですか。`],
            a: { type: 'num', v: e, rel: 2e-3, show: Number.isInteger(e) ? undefined : `\\sqrt{${e2}}` },
            hint: ['Eckart and Young: keep the $k$ largest terms of the SVD; the error is the root of the sum of the squares of the rest.', 'エッカート・ヤングの定理：特異値分解の大きい方から $k$ 項を残すと、誤差は残りの 2 乗和の平方根です。'],
            sol: [[`$M_${k} = \\sum_{i\\le ${k}}\\sigma_i\\,u_i\\otimes v_i$, and $M - M_${k} = \\sum_{i > ${k}}\\sigma_i\\,u_i\\otimes v_i$.`, `$M_${k} = \\sum_{i\\le ${k}}\\sigma_i\\,u_i\\otimes v_i$ で、$M - M_${k} = \\sum_{i > ${k}}\\sigma_i\\,u_i\\otimes v_i$ です。`], [`The terms are orthogonal, so $\\|M - M_${k}\\|_F^2 = ${s.slice(k).map((y) => `${y}^2`).join(' + ')} = ${e2}$ and the distance is $${n(e, 4)}$.`, `各項は直交するので $\\|M - M_${k}\\|_F^2 = ${s.slice(k).map((y) => `${y}^2`).join(' + ')} = ${e2}$ で、距離は $${n(e, 4)}$ です。`], [`No matrix of rank at most $${k}$ is closer: dropping the smallest singular values costs the least.`, `階数 $${k}$ 以下のどの行列もこれより近くはありません。最も小さい特異値を捨てるのが最も安上がりです。`]],
          };
        }
        const tot = Math.sqrt(s.reduce((a, y) => a + y * y, 0)), delta = r.pick([0.5, 0.3, 0.2, 0.1, 0.05]);
        let k = 0; while (k < len && tailErr(s, k) / tot >= delta) k++;
        return {
          q: [`A matrix has singular values $${sList(s)}$. What is the least $k$ for which the best rank-$k$ approximation has relative error $\\|M - M_k\\|_F/\\|M\\|_F < ${delta}$?`, `行列の特異値が $${sList(s)}$ です。最良の階数 $k$ 近似の相対誤差 $\\|M - M_k\\|_F/\\|M\\|_F$ が $${delta}$ 未満になる最小の $k$ はいくつですか。`],
          a: { type: 'int', v: k },
          hint: ['$\\|M\\|_F^2 = \\sum\\sigma_i^2$ and $\\|M - M_k\\|_F^2 = \\sum_{i > k}\\sigma_i^2$.', '$\\|M\\|_F^2 = \\sum\\sigma_i^2$、$\\|M - M_k\\|_F^2 = \\sum_{i > k}\\sigma_i^2$ です。'],
          sol: [[`$\\|M\\|_F^2 = ${s.reduce((a, y) => a + y * y, 0)}$. The relative errors for $k = 0, 1, \\dots$ are $${errSeq(s, tot)}$.`, `$\\|M\\|_F^2 = ${s.reduce((a, y) => a + y * y, 0)}$ です。$k = 0, 1, \\dots$ に対する相対誤差は $${errSeq(s, tot)}$ です。`], [`The first one below $${delta}$ is at $k = ${k}$.`, `$${delta}$ を初めて下回るのは $k = ${k}$ です。`], ['This is how the experiment chooses how many terms a picture needs: the faster the singular values fall, the fewer terms.', '実験で図形に必要な項数を決めるのもこの方法です。特異値が速く減るほど、少ない項で済みます。']],
        };
      }
      const a = r.int(1, 5), b = r.int(-5, 5), c = r.nz(-5, 5), F2 = a * a + b * b + c * c, dt = a * c, s1 = Math.sqrt((F2 + Math.sqrt(F2 * F2 - 4 * dt * dt)) / 2), s2 = Math.abs(dt) / s1;
      const which = r.int(0, 1);
      return {
        q: [`Find the ${which ? 'smaller' : 'larger'} singular value of $M = ${mat([[a, 0], [b, c]])}$.`, `$M = ${mat([[a, 0], [b, c]])}$ の${which ? '小さい方' : '大きい方'}の特異値を求めてください。`],
        a: { type: 'num', v: which ? s2 : s1, rel: 2e-3 },
        hint: ['$\\sigma_1^2 + \\sigma_2^2 = \\|M\\|_F^2$ and $\\sigma_1\\sigma_2 = |\\det M|$.', '$\\sigma_1^2 + \\sigma_2^2 = \\|M\\|_F^2$、$\\sigma_1\\sigma_2 = |\\det M|$ です。'],
        sol: [[`$\\|M\\|_F^2 = ${F2}$ and $|\\det M| = ${Math.abs(dt)}$, so $\\sigma_1^2$ and $\\sigma_2^2$ are the roots of $x^2 - ${F2}x + ${dt * dt} = 0$.`, `$\\|M\\|_F^2 = ${F2}$、$|\\det M| = ${Math.abs(dt)}$ なので、$\\sigma_1^2$ と $\\sigma_2^2$ は $x^2 - ${F2}x + ${dt * dt} = 0$ の根です。`], [`$\\sigma_1 = ${n(s1, 4)}$ and $\\sigma_2 = ${n(s2, 4)}$.`, `$\\sigma_1 = ${n(s1, 4)}$、$\\sigma_2 = ${n(s2, 4)}$ です。`], [`So $M = \\sigma_1u_1\\otimes v_1 + \\sigma_2u_2\\otimes v_2$, and the best single simple tensor misses $M$ by $\\sigma_2 = ${n(s2, 4)}$.`, `したがって $M = \\sigma_1u_1\\otimes v_1 + \\sigma_2u_2\\otimes v_2$ で、最良の単純テンソル一つでは $M$ から $\\sigma_2 = ${n(s2, 4)}$ だけずれます。`]],
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const e = r.pick([0.05, 0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.75, 1]), err = e * Math.sqrt(3 + e * e);
        return {
          q: [`With $W = e_{112} + e_{121} + e_{211}$ and $T_\\varepsilon = \\tfrac1\\varepsilon\\bigl((e_1 + \\varepsilon e_2)^{\\otimes3} - e_1^{\\otimes3}\\bigr)$, find $\\|T_\\varepsilon - W\\|$ (the root of the sum of squared entries) at $\\varepsilon = ${e}$.`, `$W = e_{112} + e_{121} + e_{211}$、$T_\\varepsilon = \\tfrac1\\varepsilon\\bigl((e_1 + \\varepsilon e_2)^{\\otimes3} - e_1^{\\otimes3}\\bigr)$ とします。$\\varepsilon = ${e}$ での $\\|T_\\varepsilon - W\\|$（成分の 2 乗和の平方根）を求めてください。`],
          a: { type: 'num', v: err, rel: 2e-3 },
          hint: ['Expand $(e_1 + \\varepsilon e_2)^{\\otimes3}$ by multilinearity and sort the eight terms by how many $e_2$ they contain.', '$(e_1 + \\varepsilon e_2)^{\\otimes3}$ を多重線形性で展開し、8 個の項を $e_2$ の個数で分けましょう。'],
          sol: [['$(e_1 + \\varepsilon e_2)^{\\otimes3} = e_{111} + \\varepsilon(e_{112} + e_{121} + e_{211}) + \\varepsilon^2(e_{122} + e_{212} + e_{221}) + \\varepsilon^3e_{222}$.', '$(e_1 + \\varepsilon e_2)^{\\otimes3} = e_{111} + \\varepsilon(e_{112} + e_{121} + e_{211}) + \\varepsilon^2(e_{122} + e_{212} + e_{221}) + \\varepsilon^3e_{222}$ です。'], ['So $T_\\varepsilon - W = \\varepsilon(e_{122} + e_{212} + e_{221}) + \\varepsilon^2e_{222}$, of norm $\\sqrt{3\\varepsilon^2 + \\varepsilon^4} = \\varepsilon\\sqrt{3 + \\varepsilon^2}$.', 'したがって $T_\\varepsilon - W = \\varepsilon(e_{122} + e_{212} + e_{221}) + \\varepsilon^2e_{222}$ で、ノルムは $\\sqrt{3\\varepsilon^2 + \\varepsilon^4} = \\varepsilon\\sqrt{3 + \\varepsilon^2}$ です。'], [`At $\\varepsilon = ${e}$ this is $${n(err, 4)}$: rank-two tensors come as close to $W$ as we like, though $W$ itself has rank 3.`, `$\\varepsilon = ${e}$ では $${n(err, 4)}$ です。$W$ 自身の階数は 3 ですが、階数 2 のテンソルはいくらでも $W$ に近づけます。`]],
          set: { mode: 1, eps: e },
        };
      }
      if (form === 1) {
        const dl = r.pick([0.01, 0.02, 0.05, 0.1, 0.2, 0.5]), e = Math.sqrt((-3 + Math.sqrt(9 + 4 * dl * dl)) / 2);
        return {
          q: [`How small must $\\varepsilon$ be for the rank-two tensor $T_\\varepsilon$ to be within $${dl}$ of $W$, that is $\\varepsilon\\sqrt{3 + \\varepsilon^2} \\le ${dl}$? Give the largest such $\\varepsilon$ and the size $1/\\varepsilon$ of the coefficients then needed, as a pair.`, `階数 2 のテンソル $T_\\varepsilon$ が $W$ から $${dl}$ 以内、つまり $\\varepsilon\\sqrt{3 + \\varepsilon^2} \\le ${dl}$ となるには $\\varepsilon$ はどれだけ小さくなければなりませんか。そのような最大の $\\varepsilon$ と、そのとき必要な係数の大きさ $1/\\varepsilon$ を組で答えてください。`],
          a: { type: 'tuple', v: [e, 1 / e], labels: ['$\\varepsilon$', '$1/\\varepsilon$'], rel: 3e-3 },
          hint: ['Set $x = \\varepsilon^2$: then $x^2 + 3x - \\delta^2 = 0$.', '$x = \\varepsilon^2$ とおくと $x^2 + 3x - \\delta^2 = 0$ です。'],
          sol: [[`$\\varepsilon^2 = \\tfrac{-3 + \\sqrt{9 + 4\\cdot${dl}^2}}{2}$, so $\\varepsilon \\approx ${n(e, 4)}$.`, `$\\varepsilon^2 = \\tfrac{-3 + \\sqrt{9 + 4\\cdot${dl}^2}}{2}$ なので $\\varepsilon \\approx ${n(e, 4)}$ です。`], [`The coefficients are $\\pm1/\\varepsilon \\approx \\pm${n(1 / e, 4)}$, roughly $\\sqrt3/\\delta$.`, `係数は $\\pm1/\\varepsilon \\approx \\pm${n(1 / e, 4)}$ で、およそ $\\sqrt3/\\delta$ です。`], ['Halving the error doubles the coefficients: the approximations cancel two ever larger terms, which is why they are numerically unstable and why no best rank-two approximation exists.', '誤差を半分にすると係数は 2 倍になります。近似はますます大きな二つの項の打ち消し合いなので、数値的に不安定で、最良の階数 2 近似は存在しません。']],
        };
      }
      if (form === 2) {
        const a = [r.nz(-2, 2), r.int(-2, 2)], b = [r.int(-2, 2), r.nz(-2, 2)], lam = r.pick([1, -1, 2, -2, 3]);
        const dab = a[0] * b[1] - a[1] * b[0];
        const ok = dab !== 0;
        const A = ok ? a : [1, 0], B = ok ? b : [1, 1], D = A[0] * B[1] - A[1] * B[0], H = lam * lam * D ** 6;
        return {
          q: [`Cayley's hyperdeterminant of $a^{\\otimes3} + \\lambda\\,b^{\\otimes3}$ is $\\lambda^2\\det[a\\ b]^6$. Evaluate it for $a = ${vt(A)}$, $b = ${vt(B)}$, $\\lambda = ${lam}$.`, `$a^{\\otimes3} + \\lambda\\,b^{\\otimes3}$ のケイリーの超行列式は $\\lambda^2\\det[a\\ b]^6$ です。$a = ${vt(A)}$、$b = ${vt(B)}$、$\\lambda = ${lam}$ のときの値を求めてください。`],
          a: { type: 'num', v: H, rel: 1e-9 },
          hint: ['Compute $\\det[a\\ b] = a_1b_2 - a_2b_1$ first.', 'まず $\\det[a\\ b] = a_1b_2 - a_2b_1$ を計算しましょう。'],
          sol: [[`$\\det[a\\ b] = (${A[0]})(${B[1]}) - (${A[1]})(${B[0]}) = ${D}$.`, `$\\det[a\\ b] = (${A[0]})(${B[1]}) - (${A[1]})(${B[0]}) = ${D}$ です。`], [`The hyperdeterminant is $${lam}^2\\cdot(${D})^6 = ${H}$.`, `超行列式は $${lam}^2\\cdot(${D})^6 = ${H}$ です。`], ['It is positive, as for every real tensor of real rank 2 with independent factors; it is 0 on the border tensors such as $W$, and negative on tensors of real rank 3 such as $e_{111} + e_{122} - e_{212} + e_{221}$.', '正で、独立な因子をもつ実階数 2 のすべての実テンソルと同じです。$W$ のような境界のテンソルでは 0、$e_{111} + e_{122} - e_{212} + e_{221}$ のような実階数 3 のテンソルでは負になります。']],
        };
      }
      const F = [
        ['\\sin(x + y)', 2, ['$\\sin x\\cos y + \\cos x\\sin y$', '$\\sin x\\cos y + \\cos x\\sin y$']],
        ['e^{x + y}', 1, ['$e^x\\cdot e^y$', '$e^x\\cdot e^y$']],
        ['(x + y)^2', 3, ['$x^2\\cdot1 + 2x\\cdot y + 1\\cdot y^2$', '$x^2\\cdot1 + 2x\\cdot y + 1\\cdot y^2$']],
        ['(x + y)^3', 4, ['$x^3 + 3x^2y + 3xy^2 + y^3$', '$x^3 + 3x^2y + 3xy^2 + y^3$']],
        ['\\cos(x - y)', 2, ['$\\cos x\\cos y + \\sin x\\sin y$', '$\\cos x\\cos y + \\sin x\\sin y$']],
        ['xy + 1', 2, ['$x\\cdot y + 1\\cdot1$', '$x\\cdot y + 1\\cdot1$']],
        ['x + y', 2, ['$x\\cdot1 + 1\\cdot y$', '$x\\cdot1 + 1\\cdot y$']],
        ['\\cos^2(x - y)', 3, ['$\\tfrac12 + \\tfrac12\\cos 2x\\cos 2y + \\tfrac12\\sin 2x\\sin 2y$', '$\\tfrac12 + \\tfrac12\\cos 2x\\cos 2y + \\tfrac12\\sin 2x\\sin 2y$']],
      ];
      const [f, rk, why] = r.pick(F), N = r.pick([10, 12, 20, 24, 50]);
      return {
        q: [`Sample $f(x, y) = ${f}$ at $${N}$ generic points $x_i$ and $${N}$ generic points $y_j$ to get the $${N}\\times${N}$ matrix $M_{ij} = f(x_i, y_j)$. What is its rank?`, `$f(x, y) = ${f}$ を一般の位置にある $${N}$ 個の点 $x_i$ と $${N}$ 個の点 $y_j$ で標本化し、$${N}\\times${N}$ 行列 $M_{ij} = f(x_i, y_j)$ を作ります。その階数はいくつですか。`],
        a: { type: 'int', v: rk },
        hint: ['Write $f$ as a short sum of products $g_k(x)h_k(y)$ with independent $g_k$ and independent $h_k$.', '$f$ を、独立な $g_k$ と独立な $h_k$ による積 $g_k(x)h_k(y)$ の短い和で書きましょう。'],
        sol: [[`$f(x, y) = $ ${why[0]}, a sum of ${rk} separated term${rk > 1 ? 's' : ''} with independent factors.`, `$f(x, y) = $ ${why[1]} で、独立な因子をもつ ${rk} 個の分離した項の和です。`], [`So $M = \\sum_k g_k(x_\\cdot)\\otimes h_k(y_\\cdot)$ has rank at most ${rk}, and for generic sample points exactly ${rk}.`, `したがって $M = \\sum_k g_k(x_\\cdot)\\otimes h_k(y_\\cdot)$ の階数は ${rk} 以下で、一般の標本点ではちょうど ${rk} です。`], ['The rank of a sampled function is its separation rank, independent of how finely it is sampled: this is why the Gaussian bump in the experiment needs one term.', '標本化した関数の階数はその分離階数で、標本の細かさによりません。実験のガウス型の山が 1 項で済むのはこのためです。']],
      };
    },
  ];
})();
