'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, terms, mat } = P.util;
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = (a) => Math.sqrt(dot(a, a));
  const det3 = (a, b, c) => dot(a, cross(b, c));
  const vec = (a) => `(${a.map((x) => n(x)).join(', ')})`;
  const col = (a) => `\\begin{pmatrix}${a.map((x) => n(x)).join('\\\\')}\\end{pmatrix}`;
  const r3 = (x) => n(x, 3);
  const setVecs = (cols, step = 3) => ({ a1x: cols[0][0], a1y: cols[0][1], a1z: cols[0][2], a2x: cols[1][0], a2y: cols[1][1], a2z: cols[1][2], a3x: cols[2][0], a3y: cols[2][1], a3z: cols[2][2], step });
  const inRange = (cols) => cols.every((a) => a.every((x) => Math.abs(x) <= 3 && Math.abs(Math.round(x * 10) - x * 10) < 1e-9));
  // Pythagorean quadruples: integer vectors with integer length
  const QUADS = [[1, 2, 2, 3], [2, 1, 2, 3], [2, 2, 1, 3], [0, 3, 0, 3], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [3, 0, 4, 5], [0, 4, 3, 5]];
  const signed = (r, q) => q.slice(0, 3).map((x) => x * r.sign());
  const fill = (cols) => { while (cols.length < 3) cols.push([0, 0, 1]); return cols; };

  /* ---------------- linop-gram-schmidt ---------------- */
  Q['linop-gram-schmidt'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const q = r.pick(QUADS), a = signed(r, q);
        return {
          q: [`Gram-Schmidt starts with $a_1 = ${vec(a)}$. What is $r_{11} = |a_1|$, the length by which $a_1$ is divided to give $q_1$?`, `グラム・シュミットの直交化は $a_1 = ${vec(a)}$ から始まります。$q_1$ を作るときに $a_1$ を割る長さ $r_{11} = |a_1|$ はいくらですか。`],
          a: { type: 'int', v: q[3] },
          hint: ['$|a| = \\sqrt{a_1^2 + a_2^2 + a_3^2}$.', '$|a| = \\sqrt{a_1^2 + a_2^2 + a_3^2}$ です。'],
          sol: [[`$|a_1|^2 = ${a.map((x) => (x < 0 ? `(${x})^2` : `${x}^2`)).join(' + ')} = ${q[3] ** 2}$.`, `$|a_1|^2 = ${a.map((x) => (x < 0 ? `(${x})^2` : `${x}^2`)).join(' + ')} = ${q[3] ** 2}$ です。`],
            [`So $r_{11} = ${q[3]}$ and $q_1 = a_1 / ${q[3]}$ has length 1.`, `したがって $r_{11} = ${q[3]}$ で、$q_1 = a_1 / ${q[3]}$ の長さは 1 です。`]],
          set: inRange([a]) ? setVecs([a, [0, 1, 1], [1, 0, 1]], 1) : undefined,
        };
      }
      if (form === 1) {
        const q = r.pick(QUADS.filter((x) => x[3] <= 5)), a1 = signed(r, q), a2 = [r.int(-3, 3), r.int(-3, 3), r.int(-3, 3)], d = dot(a1, a2);
        return {
          q: [`With $a_1 = ${vec(a1)}$ and $a_2 = ${vec(a2)}$, what is the projection coefficient $r_{12} = q_1 \\cdot a_2$?`, `$a_1 = ${vec(a1)}$、$a_2 = ${vec(a2)}$ のとき、射影の係数 $r_{12} = q_1 \\cdot a_2$ はいくらですか。`],
          a: { type: 'num', v: d / q[3], tol: 1e-6 },
          hint: ['$q_1 = a_1/|a_1|$, so $q_1 \\cdot a_2 = (a_1 \\cdot a_2)/|a_1|$.', '$q_1 = a_1/|a_1|$ なので、$q_1 \\cdot a_2 = (a_1 \\cdot a_2)/|a_1|$ です。'],
          sol: [[`$a_1 \\cdot a_2 = ${d}$ and $|a_1| = ${q[3]}$.`, `$a_1 \\cdot a_2 = ${d}$、$|a_1| = ${q[3]}$ です。`],
            [`$r_{12} = ${d}/${q[3]} = ${r3(d / q[3])}$: Gram-Schmidt subtracts $${r3(d / q[3])}\\,q_1$ from $a_2$.`, `$r_{12} = ${d}/${q[3]} = ${r3(d / q[3])}$ です。グラム・シュミットでは $a_2$ から $${r3(d / q[3])}\\,q_1$ を引きます。`]],
          set: inRange([a1]) ? setVecs([a1, a2, [0, 0, 1]], 2) : undefined,
        };
      }
      const d = [r.int(1, 3), r.int(1, 3), r.int(1, 3)], off = [r.int(-3, 3), r.int(-3, 3), r.int(-3, 3)];
      return {
        q: [`Gram-Schmidt on the columns of $A$ gives $R = ${mat([[d[0], off[0], off[1]], [0, d[1], off[2]], [0, 0, d[2]]])}$. What is $|\\det A|$?`, `$A$ の列にグラム・シュミットの直交化を行うと $R = ${mat([[d[0], off[0], off[1]], [0, d[1], off[2]], [0, 0, d[2]]])}$ となりました。$|\\det A|$ はいくらですか。`],
        a: { type: 'int', v: d[0] * d[1] * d[2] },
        hint: ['$A = QR$ with $Q$ orthogonal, so $|\\det A| = |\\det R|$, and $R$ is triangular.', '$Q$ が直交行列で $A = QR$ なので $|\\det A| = |\\det R|$ で、$R$ は三角行列です。'],
        sol: [['$|\\det Q| = 1$ because $Q$ has orthonormal columns, so $|\\det A| = \\det R$.', '$Q$ の列は正規直交なので $|\\det Q| = 1$ で、$|\\det A| = \\det R$ です。'],
          [`The determinant of a triangular matrix is the product of its diagonal: $${d.join(' \\cdot ')} = ${d[0] * d[1] * d[2]}$. The off-diagonal entries do not matter: they slide the box without changing its volume.`, `三角行列の行列式は対角成分の積です：$${d.join(' \\cdot ')} = ${d[0] * d[1] * d[2]}$。対角以外の成分は箱をずらすだけで、体積を変えません。`]],

        set: setVecs([[d[0], 0, 0], [off[0], d[1], 0], [off[1], off[2], d[2]]], 3),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a1 = r.pick([[1, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 1], [2, 0, 0], [0, 2, 1]]), a2 = [r.int(-3, 3), r.int(-3, 3), r.nz(-3, 3)];
        const n1 = dot(a1, a1), d = dot(a1, a2), r22 = Math.sqrt(dot(a2, a2) - d * d / n1);
        return {
          q: [`Run the second step of Gram-Schmidt on $a_1 = ${vec(a1)}$, $a_2 = ${vec(a2)}$. What is $r_{22} = |a_2 - r_{12}q_1|$? Three decimals.`, `$a_1 = ${vec(a1)}$、$a_2 = ${vec(a2)}$ にグラム・シュミットの第 2 手順を行います。$r_{22} = |a_2 - r_{12}q_1|$ はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: r22, tol: 0.0015 },
          hint: ['The remainder is perpendicular to $q_1$, so by Pythagoras $r_{22}^2 = |a_2|^2 - r_{12}^2$.', '残りは $q_1$ に垂直なので、ピタゴラスの定理から $r_{22}^2 = |a_2|^2 - r_{12}^2$ です。'],
          sol: [[`$r_{12} = (a_1 \\cdot a_2)/|a_1| = ${d}/\\sqrt{${n1}}$, so $r_{12}^2 = ${n(d * d / n1, 4)}$.`, `$r_{12} = (a_1 \\cdot a_2)/|a_1| = ${d}/\\sqrt{${n1}}$ なので、$r_{12}^2 = ${n(d * d / n1, 4)}$ です。`],
            [`$|a_2|^2 = ${dot(a2, a2)}$, so $r_{22} = \\sqrt{${dot(a2, a2)} - ${n(d * d / n1, 4)}} = ${r3(r22)}$.`, `$|a_2|^2 = ${dot(a2, a2)}$ なので、$r_{22} = \\sqrt{${dot(a2, a2)} - ${n(d * d / n1, 4)}} = ${r3(r22)}$ です。`],
            [`This is the distance from the tip of $a_2$ to the line through $a_1$, and $q_2$ is that remainder divided by $${r3(r22)}$.`, `これは $a_2$ の先端から $a_1$ を通る直線までの距離で、$q_2$ はこの残りを $${r3(r22)}$ で割ったものです。`]],
          set: setVecs([a1, a2, [0, 0, 1]], 2),
        };
      }
      let cols, D;
      do { cols = [[r.int(-2, 3), r.int(-2, 2), r.int(-1, 2)], [r.int(-2, 2), r.int(-1, 3), r.int(-2, 2)], [r.int(-2, 2), r.int(-2, 2), r.int(1, 3)]]; D = det3(...cols); } while (Math.abs(D) < 1 || len(cross(cols[0], cols[1])) < 1);
      const area = len(cross(cols[0], cols[1])), r33 = Math.abs(D) / area;
      if (form === 1) {
        return {
          q: [`For $a_1 = ${vec(cols[0])}$, $a_2 = ${vec(cols[1])}$, $a_3 = ${vec(cols[2])}$, find $r_{33}$, the length of the part of $a_3$ perpendicular to the plane of $a_1, a_2$. Three decimals.`, `$a_1 = ${vec(cols[0])}$、$a_2 = ${vec(cols[1])}$、$a_3 = ${vec(cols[2])}$ について、$a_1, a_2$ の平面に垂直な $a_3$ の成分の長さ $r_{33}$ を求めてください。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: r33, tol: 0.0015 },
          hint: ['Volume = base area times height: $|\\det A| = |a_1 \\times a_2|\\, r_{33}$.', '体積 = 底面積 × 高さ：$|\\det A| = |a_1 \\times a_2|\\, r_{33}$ です。'],
          sol: [[`$\\det A = a_1 \\cdot (a_2 \\times a_3) = ${D}$.`, `$\\det A = a_1 \\cdot (a_2 \\times a_3) = ${D}$ です。`],
            [`$a_1 \\times a_2 = ${vec(cross(cols[0], cols[1]))}$, of length $${r3(area)} = r_{11}r_{22}$, the area of the base.`, `$a_1 \\times a_2 = ${vec(cross(cols[0], cols[1]))}$ で、長さは底面積 $${r3(area)} = r_{11}r_{22}$ です。`],
            [`$r_{33} = ${Math.abs(D)}/${r3(area)} = ${r3(r33)}$, the height of the box over the plane.`, `$r_{33} = ${Math.abs(D)}/${r3(area)} = ${r3(r33)}$ で、平面からの箱の高さです。`]],
          set: setVecs(cols, 3),
        };
      }
      const q1 = cols[0].map((x) => x / len(cols[0])), u2 = cols[1].map((x, i) => x - dot(q1, cols[1]) * q1[i]), q2 = u2.map((x) => x / len(u2)), r23 = dot(q2, cols[2]), r13 = dot(q1, cols[2]);
      return {
        q: [`For $a_1 = ${vec(cols[0])}$, $a_2 = ${vec(cols[1])}$, $a_3 = ${vec(cols[2])}$, find the length of the projection of $a_3$ onto the plane spanned by $a_1$ and $a_2$, that is $\\sqrt{r_{13}^2 + r_{23}^2}$. Three decimals.`, `$a_1 = ${vec(cols[0])}$、$a_2 = ${vec(cols[1])}$、$a_3 = ${vec(cols[2])}$ について、$a_1$ と $a_2$ が張る平面への $a_3$ の射影の長さ、つまり $\\sqrt{r_{13}^2 + r_{23}^2}$ を求めてください。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: Math.hypot(r13, r23), tol: 0.0015 },
        hint: ['$a_3$ splits into its projection onto the plane and the perpendicular remainder of length $r_{33} = |\\det A|/|a_1 \\times a_2|$.', '$a_3$ は平面への射影と、長さ $r_{33} = |\\det A|/|a_1 \\times a_2|$ の垂直な残りに分かれます。'],
        sol: [[`$|\\det A| = ${Math.abs(D)}$ and $|a_1 \\times a_2| = ${r3(area)}$, so $r_{33} = ${r3(r33)}$.`, `$|\\det A| = ${Math.abs(D)}$、$|a_1 \\times a_2| = ${r3(area)}$ なので、$r_{33} = ${r3(r33)}$ です。`],
          [`By Pythagoras, $r_{13}^2 + r_{23}^2 = |a_3|^2 - r_{33}^2 = ${dot(cols[2], cols[2])} - ${n(r33 * r33, 4)}$, so the projection has length $${r3(Math.hypot(r13, r23))}$.`, `ピタゴラスの定理から $r_{13}^2 + r_{23}^2 = |a_3|^2 - r_{33}^2 = ${dot(cols[2], cols[2])} - ${n(r33 * r33, 4)}$ なので、射影の長さは $${r3(Math.hypot(r13, r23))}$ です。`],
          [`Column 3 of $R$ is $(${r3(r13)}, ${r3(r23)}, ${r3(r33)})$: the coordinates of $a_3$ in the basis $q_1, q_2, q_3$.`, `$R$ の第 3 列は $(${r3(r13)}, ${r3(r23)}, ${r3(r33)})$ で、基底 $q_1, q_2, q_3$ での $a_3$ の座標です。`]],
        set: setVecs(cols, 3),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        // a3 = (u, v, t): find t so that the three columns are dependent
        let a1, a2, u, v, cz;
        do { a1 = [r.int(-2, 2), r.int(-2, 2), r.int(-2, 2)]; a2 = [r.int(-2, 2), r.int(-2, 2), r.int(-2, 2)]; u = r.int(-2, 2); v = r.int(-2, 2); cz = cross(a1, a2); } while (cz[2] === 0);
        const t = -(u * cz[0] + v * cz[1]) / cz[2], cols = [a1, a2, [u, v, t]];
        return {
          q: [`For which $t$ does Gram-Schmidt on $a_1 = ${vec(a1)}$, $a_2 = ${vec(a2)}$, $a_3 = (${u}, ${v}, t)$ break down at step 3, with $r_{33} = 0$?`, `$a_1 = ${vec(a1)}$、$a_2 = ${vec(a2)}$、$a_3 = (${u}, ${v}, t)$ のグラム・シュミットの直交化が手順 3 で破綻し、$r_{33} = 0$ となるのは $t$ がいくらのときですか。`],
          a: { type: 'num', v: t, tol: 1e-6 },
          hint: ['$r_{33} = 0$ exactly when $a_3$ lies in the plane of $a_1, a_2$, that is when $a_3 \\cdot (a_1 \\times a_2) = 0$.', '$r_{33} = 0$ となるのは $a_3$ が $a_1, a_2$ の平面にあるとき、つまり $a_3 \\cdot (a_1 \\times a_2) = 0$ のときです。'],
          sol: [[`$a_1 \\times a_2 = ${vec(cz)}$, the normal of the plane.`, `平面の法線は $a_1 \\times a_2 = ${vec(cz)}$ です。`],
            [`$a_3 \\cdot (a_1 \\times a_2) = ${terms([[u * cz[0] + v * cz[1], ''], [cz[2], 't']])} = 0$ gives $t = ${n(t, 4)}$.`, `$a_3 \\cdot (a_1 \\times a_2) = ${terms([[u * cz[0] + v * cz[1], ''], [cz[2], 't']])} = 0$ から $t = ${n(t, 4)}$ です。`],
            ['Then nothing of $a_3$ is left after the projection onto the plane is removed: $\\det A = 0$ and the rank is 2.', 'このとき平面への射影を取り除くと $a_3$ には何も残りません。$\\det A = 0$ で、階数は 2 です。']],
          set: inRange(cols) ? setVecs(cols, 3) : undefined,
        };
      }
      if (form === 1) {
        // least squares with orthogonal columns: x = R^{-1} Q^T b reduces to x_i = a_i . b / |a_i|^2
        const [p, qv] = r.pick([[[1, 1, 0], [1, -1, 1]], [[1, 0, 1], [1, 2, -1]], [[0, 1, 1], [2, 1, -1]], [[1, 2, 0], [2, -1, 1]], [[2, 0, 1], [1, 1, -2]], [[1, 1, 1], [1, -2, 1]]]);
        const b = [r.int(-3, 3), r.int(-3, 3), r.int(-3, 3)], x1 = dot(p, b) / dot(p, p), x2 = dot(qv, b) / dot(qv, qv);
        return {
          q: [`The columns $a_1 = ${vec(p)}$ and $a_2 = ${vec(qv)}$ of the $3 \\times 2$ matrix $A$ are orthogonal. Solve the least-squares problem $\\min |Ax - b|$ for $b = ${vec(b)}$.`, `$3 \\times 2$ 行列 $A$ の列 $a_1 = ${vec(p)}$ と $a_2 = ${vec(qv)}$ は直交しています。$b = ${vec(b)}$ について最小二乗問題 $\\min |Ax - b|$ を解いてください。`],
          a: { type: 'tuple', v: [x1, x2], labels: ['$x_1$', '$x_2$'], tol: 1e-4 },
          hint: ['With $A = QR$ the normal equations become $Rx = Q^{\\mathsf T}b$. Orthogonal columns make $R$ diagonal.', '$A = QR$ とすると正規方程式は $Rx = Q^{\\mathsf T}b$ になります。列が直交していれば $R$ は対角です。'],
          sol: [[`Here $r_{12} = q_1 \\cdot a_2 = 0$, so $R = \\operatorname{diag}(|a_1|, |a_2|)$ and $x_i = (q_i \\cdot b)/|a_i| = (a_i \\cdot b)/|a_i|^2$.`, `ここでは $r_{12} = q_1 \\cdot a_2 = 0$ なので $R = \\operatorname{diag}(|a_1|, |a_2|)$ で、$x_i = (q_i \\cdot b)/|a_i| = (a_i \\cdot b)/|a_i|^2$ です。`],
            [`$x_1 = ${dot(p, b)}/${dot(p, p)} = ${n(x1, 4)}$ and $x_2 = ${dot(qv, b)}/${dot(qv, qv)} = ${n(x2, 4)}$.`, `$x_1 = ${dot(p, b)}/${dot(p, p)} = ${n(x1, 4)}$、$x_2 = ${dot(qv, b)}/${dot(qv, qv)} = ${n(x2, 4)}$ です。`],
            ['$Ax$ is the orthogonal projection of $b$ onto the column space, and $b - Ax$ is perpendicular to both columns. In the figure $b$ is $a_3$, and step 3 draws exactly this projection.', '$Ax$ は $b$ の列空間への直交射影で、$b - Ax$ は両方の列に垂直です。図では $b$ を $a_3$ としていて、手順 3 がちょうどこの射影を描きます。']],
          set: setVecs([p, qv, b], 3),
        };
      }
      const pq = r.pick([[1, 1], [1, 2], [2, 1], [1, -1], [2, -1]]), m = r.int(-2, 2), k = r.nz(-2, 2);
      const N = pq[0] ** 2 + pq[1] ** 2, K = m * m + k * k;
      return {
        q: [`Take $a_1 = (${pq[0]}, ${pq[1]}, 0)$ and $a_2 = (x, ${m}, ${k})$. Find $r_{22}$, the length of the remainder after the projection onto $a_1$ is subtracted, as a function of $x$.`, `$a_1 = (${pq[0]}, ${pq[1]}, 0)$、$a_2 = (x, ${m}, ${k})$ とします。$a_1$ への射影を引いた残りの長さ $r_{22}$ を、$x$ の関数として求めてください。`],
        a: { type: 'expr', v: `sqrt(x^2 + ${K} - (${pq[0]}*x ${pq[1] * m < 0 ? '-' : '+'} ${Math.abs(pq[1] * m)})^2/${N})`, vars: ['x'], dom: { x: [-2, 2] }, lhs: ['$r_{22}(x) =$', '$r_{22}(x) =$'] },
        hint: ['$r_{22}^2 = |a_2|^2 - (a_1 \\cdot a_2)^2/|a_1|^2$.', '$r_{22}^2 = |a_2|^2 - (a_1 \\cdot a_2)^2/|a_1|^2$ です。'],
        sol: [[`$|a_2|^2 = x^2 + ${K}$, $a_1 \\cdot a_2 = ${terms([[pq[0], 'x'], [pq[1] * m, '']])}$, $|a_1|^2 = ${N}$.`, `$|a_2|^2 = x^2 + ${K}$、$a_1 \\cdot a_2 = ${terms([[pq[0], 'x'], [pq[1] * m, '']])}$、$|a_1|^2 = ${N}$ です。`],
          [`So $r_{22} = \\sqrt{x^2 + ${K} - (${terms([[pq[0], 'x'], [pq[1] * m, '']])})^2/${N}}$.`, `したがって $r_{22} = \\sqrt{x^2 + ${K} - (${terms([[pq[0], 'x'], [pq[1] * m, '']])})^2/${N}}$ です。`],
          ['It is never zero because $a_2$ has a non-zero third component and $a_1$ has none: the two columns can never be parallel.', '$a_2$ の第 3 成分は 0 でなく $a_1$ の第 3 成分は 0 なので、二つの列が平行になることはなく、これは決して 0 になりません。']],
      };
    },
  ];

  /* ---------------- linop-spectral ---------------- */
  const sym3 = (d, o) => [[d[0], o[0], o[1]], [o[0], d[1], o[2]], [o[1], o[2], d[2]]];
  const setS = (d, o, g = 0) => ({ a11: d[0], a22: d[1], a33: d[2], a12: o[0], a13: o[1], a23: o[2], g });
  const blockEig = (a, b, c) => { const m = (a + c) / 2, h = Math.sqrt(((a - c) / 2) ** 2 + b * b); return [m + h, m - h]; };
  const QTYPE = [['an ellipsoid', '楕円面'], ['a hyperboloid of one sheet', '一葉双曲面'], ['a hyperboloid of two sheets', '二葉双曲面'], ['no real points', '実点なし']];
  Q['linop-spectral'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.int(1, 3), b = r.nz(-2, 2), d = r.int(-1, 3), top = Math.max(a + Math.abs(b), d);
        return {
          q: [`What is the largest eigenvalue of $S = ${mat(sym3([a, a, d], [b, 0, 0]))}$?`, `$S = ${mat(sym3([a, a, d], [b, 0, 0]))}$ の最大固有値はいくらですか。`],
          a: { type: 'int', v: top },
          hint: ['The matrix splits into a $2 \\times 2$ block and the entry $d$. The block $\\begin{pmatrix}a&b\\\\b&a\\end{pmatrix}$ has eigenvectors $(1, \\pm1)$.', '行列は $2 \\times 2$ ブロックと成分 $d$ に分かれます。ブロック $\\begin{pmatrix}a&b\\\\b&a\\end{pmatrix}$ の固有ベクトルは $(1, \\pm1)$ です。'],
          sol: [[`On $(1, 1, 0)$ and $(1, -1, 0)$, $S$ acts by $${a} + ${b < 0 ? `(${b})` : b} = ${a + b}$ and $${a} - ${b < 0 ? `(${b})` : b} = ${a - b}$; on $(0, 0, 1)$ by $${d}$.`, `$(1, 1, 0)$ と $(1, -1, 0)$ の上では $S$ は $${a} + ${b < 0 ? `(${b})` : b} = ${a + b}$ 倍と $${a} - ${b < 0 ? `(${b})` : b} = ${a - b}$ 倍、$(0, 0, 1)$ の上では $${d}$ 倍として働きます。`],
            [`The largest of $${a + b}, ${a - b}, ${d}$ is $${top}$. The three eigenvectors are perpendicular, as the spectral theorem promises.`, `$${a + b}, ${a - b}, ${d}$ のうち最大は $${top}$ です。三つの固有ベクトルは、スペクトル定理のとおり互いに直交しています。`]],
          set: setS([a, a, d], [b, 0, 0]),
        };
      }
      if (form === 1) {
        const d = r.sample([0.4, 0.5, 1, 1.6, 2.5, 4], 3), lo = Math.min(...d);
        return {
          q: [`The ellipsoid $${d[0]}x^2 + ${d[1]}y^2 + ${d[2]}z^2 = 1$ is $x^{\\mathsf T}Sx = 1$ for a diagonal $S$. How long is its longest semi-axis? Three decimals.`, `楕円面 $${d[0]}x^2 + ${d[1]}y^2 + ${d[2]}z^2 = 1$ は、対角行列 $S$ による $x^{\\mathsf T}Sx = 1$ です。最も長い半軸の長さはいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: 1 / Math.sqrt(lo), tol: 0.0015 },
          hint: ['Along an eigenvector with eigenvalue $\\mu$, the point $s\\,q$ is on the surface when $\\mu s^2 = 1$.', '固有値 $\\mu$ の固有ベクトルの方向では、点 $s\\,q$ が曲面にのるのは $\\mu s^2 = 1$ のときです。'],
          sol: [['The semi-axes are $1/\\sqrt{\\mu}$ for the eigenvalues $\\mu$ of $S$, here the diagonal entries.', '半軸の長さは $S$ の固有値 $\\mu$（ここでは対角成分）について $1/\\sqrt{\\mu}$ です。'],
            [`The smallest eigenvalue, $${lo}$, gives the longest axis: $1/\\sqrt{${lo}} = ${r3(1 / Math.sqrt(lo))}$.`, `最小の固有値 $${lo}$ が最も長い軸を与えます：$1/\\sqrt{${lo}} = ${r3(1 / Math.sqrt(lo))}$。`]],
          set: setS(d, [0, 0, 0]),
        };
      }
      const d = [r.int(-1, 3), r.int(-1, 3), r.int(-1, 3)], o = [r.int(-2, 2), r.int(-2, 2), r.int(-2, 2)], x = [r.int(-2, 2), r.int(-2, 2), r.nz(-2, 2)];
      const S = sym3(d, o), Sx = S.map((row) => dot(row, x)), v = dot(x, Sx) / dot(x, x);
      return {
        q: [`For $S = ${mat(S)}$ and $x = ${vec(x)}$, compute the Rayleigh quotient $x^{\\mathsf T}Sx / x^{\\mathsf T}x$.`, `$S = ${mat(S)}$、$x = ${vec(x)}$ について、レイリー商 $x^{\\mathsf T}Sx / x^{\\mathsf T}x$ を計算してください。`],
        a: { type: 'num', v, tol: 1e-6 },
        hint: ['First compute $Sx$, then take its dot product with $x$.', 'まず $Sx$ を計算し、それと $x$ の内積をとります。'],
        sol: [[`$Sx = ${vec(Sx)}$, so $x^{\\mathsf T}Sx = ${dot(x, Sx)}$, and $x^{\\mathsf T}x = ${dot(x, x)}$.`, `$Sx = ${vec(Sx)}$ なので $x^{\\mathsf T}Sx = ${dot(x, Sx)}$、また $x^{\\mathsf T}x = ${dot(x, x)}$ です。`],
          [`The quotient is $${dot(x, Sx)}/${dot(x, x)} = ${n(v, 4)}$. It always lies between the smallest and the largest eigenvalue of $S$.`, `商は $${dot(x, Sx)}/${dot(x, x)} = ${n(v, 4)}$ です。これはいつも $S$ の最小固有値と最大固有値のあいだにあります。`]],
        set: setS(d, o),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.int(0, 3), c = r.int(-1, 2), b = r.nz(-2, 2), d = r.int(-2, 0), [hi] = blockEig(a, b, c);
        return {
          q: [`Find the largest eigenvalue of $S = ${mat(sym3([a, c, d], [b, 0, 0]))}$. Three decimals.`, `$S = ${mat(sym3([a, c, d], [b, 0, 0]))}$ の最大固有値を求めてください。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: Math.max(hi, d), tol: 0.0015 },
          hint: ['The upper left block $\\begin{pmatrix}a&b\\\\b&c\\end{pmatrix}$ has eigenvalues $\\tfrac{a+c}{2} \\pm \\sqrt{\\left(\\tfrac{a-c}{2}\\right)^2 + b^2}$.', '左上のブロック $\\begin{pmatrix}a&b\\\\b&c\\end{pmatrix}$ の固有値は $\\tfrac{a+c}{2} \\pm \\sqrt{\\left(\\tfrac{a-c}{2}\\right)^2 + b^2}$ です。'],
          sol: [[`For the block: $\\tfrac{a+c}{2} = ${n((a + c) / 2)}$ and $\\sqrt{${n(((a - c) / 2) ** 2)} + ${b * b}} = ${r3(Math.sqrt(((a - c) / 2) ** 2 + b * b))}$, so its eigenvalues are $${r3(hi)}$ and $${r3(a + c - hi)}$.`, `ブロックでは $\\tfrac{a+c}{2} = ${n((a + c) / 2)}$、$\\sqrt{${n(((a - c) / 2) ** 2)} + ${b * b}} = ${r3(Math.sqrt(((a - c) / 2) ** 2 + b * b))}$ なので、固有値は $${r3(hi)}$ と $${r3(a + c - hi)}$ です。`],
            [`The third eigenvalue is $${d}$, so the largest is $${r3(Math.max(hi, d))}$: the shortest semi-axis of the quadric is $1/\\sqrt{${r3(Math.max(hi, d))}}$.`, `3 番目の固有値は $${d}$ なので、最大は $${r3(Math.max(hi, d))}$ です。2 次曲面の最も短い半軸は $1/\\sqrt{${r3(Math.max(hi, d))}}$ です。`]],
          set: setS([a, c, d], [b, 0, 0]),
        };
      }
      if (form === 1) {
        let a, b, c, d, ev;
        do { a = r.int(-2, 3); c = r.int(-2, 3); b = r.int(-2, 2); d = r.nz(-2, 3); ev = [...blockEig(a, b, c), d]; } while (ev.some((x) => Math.abs(x) < 1e-9));
        const pos = ev.filter((x) => x > 0).length, ans = pos === 3 ? 0 : pos === 2 ? 1 : pos === 1 ? 2 : 3;
        const det2 = a * c - b * b;
        return {
          q: [`What is the real surface $x^{\\mathsf T}Sx = 1$ for $S = ${mat(sym3([a, c, d], [b, 0, 0]))}$?`, `$S = ${mat(sym3([a, c, d], [b, 0, 0]))}$ のとき、実曲面 $x^{\\mathsf T}Sx = 1$ は何ですか。`],
          a: { type: 'choice', opts: QTYPE, v: ans, fixed: true },
          hint: ['Count the positive eigenvalues. For the $2 \\times 2$ block, the determinant tells whether the signs agree and the trace tells which sign.', '正の固有値を数えます。$2 \\times 2$ ブロックでは、行列式で符号が同じかどうかが、トレースでどちらの符号かがわかります。'],
          sol: [[`The block has determinant $${a}\\cdot${c < 0 ? `(${c})` : c} - ${b * b} = ${det2}$ and trace $${a + c}$, so its eigenvalues ${det2 < 0 ? 'have opposite signs' : a + c > 0 ? 'are both positive' : 'are both negative'}; the third eigenvalue is $${d}$.`, `ブロックの行列式は $${a}\\cdot${c < 0 ? `(${c})` : c} - ${b * b} = ${det2}$、トレースは $${a + c}$ なので、その固有値は${det2 < 0 ? '異符号' : a + c > 0 ? 'どちらも正' : 'どちらも負'}です。3 番目の固有値は $${d}$ です。`],
            [`In the eigenvector coordinates the equation is $\\mu_1u_1^2 + \\mu_2u_2^2 + \\mu_3u_3^2 = 1$ with ${pos} positive coefficient${pos === 1 ? '' : 's'}: ${QTYPE[ans][0]}.`, `固有ベクトルの座標では方程式は $\\mu_1u_1^2 + \\mu_2u_2^2 + \\mu_3u_3^2 = 1$ で、正の係数は ${pos} 個です。したがって${QTYPE[ans][1]}です。`]],
          set: setS([a, c, d], [b, 0, 0]),
        };
      }
      const s = [r.int(1, 3), r.int(-1, 1), r.int(-2, 0)], g = r.pick([0.5, 1, 1.5, 2]), A = [[s[0], g, 0], [-g, s[1], g], [0, -g, s[2]]];
      return {
        q: [`$A = ${mat(A)}$ is not symmetric. What is the largest value of $x^{\\mathsf T}Ax$ over real unit vectors $x$?`, `$A = ${mat(A)}$ は対称ではありません。実の単位ベクトル $x$ にわたる $x^{\\mathsf T}Ax$ の最大値はいくらですか。`],
        a: { type: 'num', v: Math.max(...s), tol: 1e-6 },
        hint: ['Split $A$ into its symmetric and antisymmetric parts. What is $x^{\\mathsf T}Kx$ when $K^{\\mathsf T} = -K$?', '$A$ を対称部分と反対称部分に分けます。$K^{\\mathsf T} = -K$ のとき $x^{\\mathsf T}Kx$ はいくらですか。'],
        sol: [[`$A = S + ${n(g)}K$ with $S = \\operatorname{diag}(${s.join(', ')})$ and $K$ antisymmetric. Since $x^{\\mathsf T}Kx = (x^{\\mathsf T}Kx)^{\\mathsf T} = -x^{\\mathsf T}Kx$, it is $0$.`, `$S = \\operatorname{diag}(${s.join(', ')})$、$K$ を反対称として $A = S + ${n(g)}K$ です。$x^{\\mathsf T}Kx = (x^{\\mathsf T}Kx)^{\\mathsf T} = -x^{\\mathsf T}Kx$ なので、これは $0$ です。`],
          [`So $x^{\\mathsf T}Ax = x^{\\mathsf T}Sx$, whose maximum over unit vectors is the largest eigenvalue of $S$, $${Math.max(...s)}$. The quadric of $A$ is the quadric of $S$; the antisymmetric part only shows up in complex $x^*Ax$.`, `したがって $x^{\\mathsf T}Ax = x^{\\mathsf T}Sx$ で、単位ベクトルにわたる最大値は $S$ の最大固有値 $${Math.max(...s)}$ です。$A$ の 2 次曲面は $S$ の 2 次曲面と同じで、反対称部分は複素ベクトルでの $x^*Ax$ にだけ現れます。`]],
        set: setS(s, [0, 0, 0], g),
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const s1 = r.int(1, 4), s2 = r.int(-2, s1 - 1), ask = r.int(0, 1), gs = (s1 - s2) / 2;
        return {
          q: [ask ? `For $A = \\begin{pmatrix}${s1}&g\\\\-g&${s2}\\end{pmatrix}$ with $g > 0$, the two eigenvalues collide at one value of $g$. What is the common eigenvalue there?` : `For $A = \\begin{pmatrix}${s1}&g\\\\-g&${s2}\\end{pmatrix}$, find the value $g > 0$ at which the two real eigenvalues collide and then leave the real axis.`,
            ask ? `$g > 0$ として $A = \\begin{pmatrix}${s1}&g\\\\-g&${s2}\\end{pmatrix}$ の二つの固有値は、ある $g$ で衝突します。そのときの共通の固有値はいくらですか。` : `$A = \\begin{pmatrix}${s1}&g\\\\-g&${s2}\\end{pmatrix}$ について、二つの実固有値が衝突して実軸を離れる $g > 0$ の値を求めてください。`],
          a: { type: 'num', v: ask ? (s1 + s2) / 2 : gs, tol: 1e-6 },
          hint: ['The characteristic polynomial is $\\lambda^2 - (s_1+s_2)\\lambda + s_1s_2 + g^2$; look at its discriminant.', '特性多項式は $\\lambda^2 - (s_1+s_2)\\lambda + s_1s_2 + g^2$ です。判別式を見ます。'],
          sol: [[`The eigenvalues are $\\tfrac{s_1+s_2}{2} \\pm \\sqrt{\\left(\\tfrac{s_1-s_2}{2}\\right)^2 - g^2}$, here $${n((s1 + s2) / 2)} \\pm \\sqrt{${n(gs * gs)} - g^2}$.`, `固有値は $\\tfrac{s_1+s_2}{2} \\pm \\sqrt{\\left(\\tfrac{s_1-s_2}{2}\\right)^2 - g^2}$ で、ここでは $${n((s1 + s2) / 2)} \\pm \\sqrt{${n(gs * gs)} - g^2}$ です。`],
            [`They collide at $g = ${n(gs)}$, at the value $${n((s1 + s2) / 2)}$. There $A$ is not diagonalisable: the two eigenvectors have merged into one, the same Jordan block as in the third experiment.`, `$g = ${n(gs)}$ で値 $${n((s1 + s2) / 2)}$ において衝突します。そこでは $A$ は対角化できません。二つの固有ベクトルが一つに合わさっていて、3 番目の実験と同じジョルダン細胞です。`]],
        };
      }
      if (form === 1) {
        const s = [r.int(-1, 4), r.int(-1, 4), r.int(-1, 4)], g = r.pick([0.25, 0.5, 0.75, 1, 1.5]), dep = 2 * g * Math.sqrt(2 * ((s[0] - s[1]) ** 2 + (s[1] - s[2]) ** 2));
        return {
          q: [`Let $S = \\operatorname{diag}(${s.join(', ')})$, $K = ${mat([[0, 1, 0], [-1, 0, 1], [0, -1, 0]])}$ and $A = S + ${n(g)}K$. Compute the departure from normality $\\|AA^{\\mathsf T} - A^{\\mathsf T}A\\|_F$. Three decimals.`, `$S = \\operatorname{diag}(${s.join(', ')})$、$K = ${mat([[0, 1, 0], [-1, 0, 1], [0, -1, 0]])}$、$A = S + ${n(g)}K$ とします。正規性からのずれ $\\|AA^{\\mathsf T} - A^{\\mathsf T}A\\|_F$ を計算してください。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: dep, tol: 0.0015 },
          hint: ['Expand $(S+gK)(S-gK) - (S-gK)(S+gK)$: everything cancels except $2g(KS - SK)$.', '$(S+gK)(S-gK) - (S-gK)(S+gK)$ を展開すると、$2g(KS - SK)$ 以外は打ち消し合います。'],
          sol: [['$AA^{\\mathsf T} - A^{\\mathsf T}A = 2g(KS - SK)$, and for diagonal $S$, $(KS - SK)_{ij} = K_{ij}(s_j - s_i)$.', '$AA^{\\mathsf T} - A^{\\mathsf T}A = 2g(KS - SK)$ で、$S$ が対角なら $(KS - SK)_{ij} = K_{ij}(s_j - s_i)$ です。'],
            [`The non-zero entries are $\\pm(s_2 - s_1) = \\pm${s[1] - s[0]}$ and $\\pm(s_3 - s_2) = \\pm${s[2] - s[1]}$, each twice, so $\\|KS - SK\\|_F = \\sqrt{2(${(s[0] - s[1]) ** 2} + ${(s[1] - s[2]) ** 2})}$.`, `0 でない成分は $\\pm(s_2 - s_1) = \\pm${s[1] - s[0]}$ と $\\pm(s_3 - s_2) = \\pm${s[2] - s[1]}$ がそれぞれ 2 回なので、$\\|KS - SK\\|_F = \\sqrt{2(${(s[0] - s[1]) ** 2} + ${(s[1] - s[2]) ** 2})}$ です。`],
            [`Times $2g = ${n(2 * g)}$: $${r3(dep)}$. ${dep === 0 ? 'It is zero: S is a multiple of the identity, which commutes with everything, so A is normal although it is not symmetric.' : 'Not zero, so A is not normal and its eigenvectors are not orthogonal.'}`, `$2g = ${n(2 * g)}$ を掛けて $${r3(dep)}$ です。${dep === 0 ? '0 です。S は単位行列の定数倍で何とでも可換なので、A は対称でなくても正規です。' : '0 でないので A は正規ではなく、固有ベクトルは直交しません。'}`]],
          set: setS(s, [0, 0, 0], g),
        };
      }
      if (form === 2) {
        const s = r.sample([-1, 0, 1, 2, 3], 3), z = [r.step(-1.5, 3.5, 0.5), r.step(-1.5, 1.5, 0.5)], dist = Math.min(...s.map((l) => Math.hypot(z[0] - l, z[1])));
        const zt = `${n(z[0])} ${z[1] < 0 ? '-' : '+'} ${n(Math.abs(z[1]))}i`;
        return {
          q: [`For the symmetric matrix $S = \\operatorname{diag}(${s.join(', ')})$, find the smallest singular value of $S - zI$ at $z = ${zt}$. Three decimals.`, `対称行列 $S = \\operatorname{diag}(${s.join(', ')})$ について、$z = ${zt}$ での $S - zI$ の最小特異値を求めてください。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: dist, tol: 0.0015 },
          hint: ['For a normal matrix the singular values of $S - zI$ are the moduli $|\\lambda_i - z|$.', '正規行列では、$S - zI$ の特異値は絶対値 $|\\lambda_i - z|$ です。'],
          sol: [[`$S - zI = \\operatorname{diag}(${s.map((l) => `${l} - z`).join(', ')})$ is diagonal, so its singular values are $|${s[0]} - z|, |${s[1]} - z|, |${s[2]} - z|$.`, `$S - zI = \\operatorname{diag}(${s.map((l) => `${l} - z`).join(', ')})$ は対角なので、特異値は $|${s[0]} - z|, |${s[1]} - z|, |${s[2]} - z|$ です。`],
            [`These are $${s.map((l) => r3(Math.hypot(z[0] - l, z[1]))).join(', ')}$; the smallest is $${r3(dist)}$, the distance from $z$ to the nearest eigenvalue.`, `これらは $${s.map((l) => r3(Math.hypot(z[0] - l, z[1]))).join(', ')}$ で、最小は $${r3(dist)}$ です。$z$ から最も近い固有値までの距離です。`],
            [`So $z$ lies in the $\\varepsilon$-pseudospectrum exactly when $\\varepsilon > ${r3(dist)}$: for normal matrices the pseudospectra are discs.`, `したがって $z$ が $\\varepsilon$ 擬スペクトルに入るのは、ちょうど $\\varepsilon > ${r3(dist)}$ のときです。正規行列の擬スペクトルは円板です。`]],
          set: setS(s, [0, 0, 0], 0),
        };
      }
      const p = r.int(-1, 3), q = r.int(-2, 2);
      const hv = (p - q) / 2;
      return {
        q: [`Find the largest eigenvalue of $\\begin{pmatrix}${p}&x\\\\x&${q}\\end{pmatrix}$ as a function of $x$.`, `$\\begin{pmatrix}${p}&x\\\\x&${q}\\end{pmatrix}$ の最大固有値を $x$ の関数として求めてください。`],
        a: { type: 'expr', v: `${n((p + q) / 2)} + sqrt(${n(hv * hv)} + x^2)`, vars: ['x'], dom: { x: [-2, 2] }, lhs: ['$\\lambda_{\\max}(x) =$', '$\\lambda_{\\max}(x) =$'] },
        hint: ['Solve $\\lambda^2 - (p+q)\\lambda + pq - x^2 = 0$.', '$\\lambda^2 - (p+q)\\lambda + pq - x^2 = 0$ を解きます。'],
        sol: [[`The characteristic polynomial is $\\lambda^2 - ${p + q < 0 ? `(${p + q})` : p + q}\\lambda + ${p * q < 0 ? `(${p * q})` : p * q} - x^2$.`, `特性多項式は $\\lambda^2 - ${p + q < 0 ? `(${p + q})` : p + q}\\lambda + ${p * q < 0 ? `(${p * q})` : p * q} - x^2$ です。`],
          [`Its larger root is $${n((p + q) / 2)} + \\sqrt{${n(hv * hv)} + x^2}$.`, `大きい方の根は $${n((p + q) / 2)} + \\sqrt{${n(hv * hv)} + x^2}$ です。`],
          ['The square root never vanishes when $x \\ne 0$: a real symmetric matrix keeps its eigenvalues apart unless it is already a multiple of the identity, the avoided crossing.', '$x \\ne 0$ なら平方根は 0 になりません。実対称行列は、もともと単位行列の定数倍でない限り固有値を離したままにします。これが固有値の回避交差です。']],
      };
    },
  ];

  /* ---------------- linop-jordan ---------------- */
  const LAMS = [-1.5, -1.25, -1, -0.8, -0.75, -0.6, -0.5, -0.4, -0.25, -0.2];
  const Amat = (lam, c, del) => `\\begin{pmatrix}${n(lam)}&${n(c)}\\\\0&${n(lam + del)}\\end{pmatrix}`;
  const ex = (x) => (x < 0 ? `(${n(x)})` : n(x));
  Q['linop-jordan'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const lam = r.pick(LAMS), t = r.pick([1, 2, 3, 4]), c = r.pick([0.5, 1, 1.5, 2]), v = c * t * Math.exp(lam * t);
        return {
          q: [`For the Jordan block $A = ${Amat(lam, c, 0)}$, what is the corner entry $(e^{tA})_{12}$ at $t = ${t}$? Four decimals.`, `ジョルダン細胞 $A = ${Amat(lam, c, 0)}$ について、$t = ${t}$ での右上の成分 $(e^{tA})_{12}$ はいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.00015 },
          hint: ['$e^{tA} = e^{\\lambda t}\\begin{pmatrix}1&ct\\\\0&1\\end{pmatrix}$ when the eigenvalues coincide.', '固有値が重なるときは $e^{tA} = e^{\\lambda t}\\begin{pmatrix}1&ct\\\\0&1\\end{pmatrix}$ です。'],
          sol: [[`Write $A = \\lambda I + N$ with $N = \\begin{pmatrix}0&${n(c)}\\\\0&0\\end{pmatrix}$. Since $N^2 = 0$ and $\\lambda I$ commutes with $N$, $e^{tA} = e^{\\lambda t}(I + tN)$.`, `$N = \\begin{pmatrix}0&${n(c)}\\\\0&0\\end{pmatrix}$ として $A = \\lambda I + N$ と書きます。$N^2 = 0$ で $\\lambda I$ は $N$ と可換なので、$e^{tA} = e^{\\lambda t}(I + tN)$ です。`],
            [`The corner entry is $c\\,t\\,e^{\\lambda t} = ${n(c)} \\cdot ${t} \\cdot e^{${n(lam * t)}} = ${n(v, 4)}$: polynomial growth times the exponential.`, `右上の成分は $c\\,t\\,e^{\\lambda t} = ${n(c)} \\cdot ${t} \\cdot e^{${n(lam * t)}} = ${n(v, 4)}$ です。多項式の増加と指数関数の積です。`]],
          set: { lam, del: 0, c, tt: t },
        };
      }
      if (form === 1) {
        const lam = r.pick(LAMS), del = r.pick([-0.5, -0.3, 0.2, 0.4, 0.5]), t = r.pick([1, 2, 3]), v = Math.exp((lam + del) * t);
        return {
          q: [`For $A = ${Amat(lam, 0, del)}$, what is $(e^{tA})_{22}$ at $t = ${t}$? Four decimals.`, `$A = ${Amat(lam, 0, del)}$ について、$t = ${t}$ での $(e^{tA})_{22}$ はいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.00015 },
          hint: ['A diagonal matrix exponentiates entry by entry.', '対角行列の指数関数は成分ごとにとれます。'],
          sol: [[`$A$ is diagonal, so $e^{tA} = \\operatorname{diag}(e^{${n(lam)}t}, e^{${n(lam + del)}t})$.`, `$A$ は対角なので $e^{tA} = \\operatorname{diag}(e^{${n(lam)}t}, e^{${n(lam + del)}t})$ です。`],
            [`At $t = ${t}$: $e^{${n((lam + del) * t)}} = ${n(v, 4)}$. Each eigenvector component evolves on its own.`, `$t = ${t}$ では $e^{${n((lam + del) * t)}} = ${n(v, 4)}$ です。各固有ベクトル成分は独立に時間発展します。`]],
          set: { lam, del, c: 0, tt: t },
        };
      }
      const c = r.pick([0.5, 1, 1.5, 2]), del = r.pick([-1, -0.5, -0.2, 0.1, 0.25, 0.5, 1]), ang = Math.atan2(Math.abs(del), c) * 180 / Math.PI;
      return {
        q: [`$A = ${Amat(-0.4, c, del)}$ has eigenvectors $v_1 = (1, 0)$ and $v_2 = (${n(c)}, ${n(del)})$. What is the angle between the lines they span, in degrees? Two decimals.`, `$A = ${Amat(-0.4, c, del)}$ の固有ベクトルは $v_1 = (1, 0)$ と $v_2 = (${n(c)}, ${n(del)})$ です。それらが張る直線のなす角は何度ですか。小数第 2 位まで答えてください。`],
        a: { type: 'num', v: ang, tol: 0.006, unit: ['°', '°'] },
        hint: ['The angle of $(c, \\delta)$ to the $x_1$ axis is $\\arctan(|\\delta|/c)$.', '$(c, \\delta)$ と $x_1$ 軸のなす角は $\\arctan(|\\delta|/c)$ です。'],
        sol: [[`$\\theta = \\arctan(${n(Math.abs(del))}/${n(c)}) = ${n(ang, 2)}^\\circ$.`, `$\\theta = \\arctan(${n(Math.abs(del))}/${n(c)}) = ${n(ang, 2)}^\\circ$ です。`],
          ['As $\\delta \\to 0$ the angle goes to $0$: the two eigenvector lines merge, which is how a Jordan block is born.', '$\\delta \\to 0$ のとき角は $0$ に近づきます。二つの固有ベクトルの直線が合わさるのが、ジョルダン細胞の生まれ方です。']],
        set: { lam: -0.4, del, c, tt: 3 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const lam = r.pick(LAMS), del = r.pick([-0.5, -0.3, -0.2, 0.2, 0.3, 0.5]), c = r.pick([0.5, 1, 1.5, 2]), t = r.pick([1, 2, 3, 4]);
        const v = c * (Math.exp((lam + del) * t) - Math.exp(lam * t)) / del;
        return {
          q: [`For $A = ${Amat(lam, c, del)}$, compute $(e^{tA})_{12}$ at $t = ${t}$. Four decimals.`, `$A = ${Amat(lam, c, del)}$ について、$t = ${t}$ での $(e^{tA})_{12}$ を計算してください。小数第 4 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.00015 },
          hint: ['Diagonalise, or check that $c\\,(e^{\\lambda_2 t} - e^{\\lambda_1 t})/(\\lambda_2 - \\lambda_1)$ solves $x_{12}\' = \\lambda_1x_{12} + c\\,e^{\\lambda_2 t}$ with $x_{12}(0) = 0$.', '対角化するか、$c\\,(e^{\\lambda_2 t} - e^{\\lambda_1 t})/(\\lambda_2 - \\lambda_1)$ が $x_{12}(0) = 0$ で $x_{12}\' = \\lambda_1x_{12} + c\\,e^{\\lambda_2 t}$ を満たすことを確かめます。'],
          sol: [[`$(e^{tA})_{12} = c\\,\\dfrac{e^{(\\lambda+\\delta)t} - e^{\\lambda t}}{\\delta}$ with $\\lambda = ${n(lam)}$, $\\delta = ${n(del)}$, $c = ${n(c)}$.`, `$\\lambda = ${n(lam)}$、$\\delta = ${n(del)}$、$c = ${n(c)}$ として $(e^{tA})_{12} = c\\,\\dfrac{e^{(\\lambda+\\delta)t} - e^{\\lambda t}}{\\delta}$ です。`],
            [`$= ${n(c)} \\cdot \\dfrac{e^{${n((lam + del) * t)}} - e^{${n(lam * t)}}}{${n(del)}} = ${n(v, 4)}$.`, `$= ${n(c)} \\cdot \\dfrac{e^{${n((lam + del) * t)}} - e^{${n(lam * t)}}}{${n(del)}} = ${n(v, 4)}$ です。`],
            [`Compare the Jordan limit $c\\,t\\,e^{\\lambda t} = ${n(c * t * Math.exp(lam * t), 4)}$: the divided difference is close to the derivative when $\\delta t$ is small.`, `ジョルダンの極限 $c\\,t\\,e^{\\lambda t} = ${n(c * t * Math.exp(lam * t), 4)}$ と比べてください。$\\delta t$ が小さいとき、差分商は微分に近くなります。`]],
          set: { lam, del, c, tt: t },
        };
      }
      if (form === 1) {
        const lam = r.pick(LAMS), c = r.pick([0.5, 1, 1.5, 2]), ask = r.int(0, 1), ts = -1 / lam, peak = c / (Math.E * -lam);
        return {
          q: [ask ? `For $A = ${Amat(lam, c, 0)}$, what is the largest value of the corner entry $(e^{tA})_{12}$ over $t \\ge 0$? Three decimals.` : `For $A = ${Amat(lam, c, 0)}$, at what time $t$ is the corner entry $(e^{tA})_{12}$ largest? Three decimals.`,
            ask ? `$A = ${Amat(lam, c, 0)}$ について、$t \\ge 0$ にわたる右上の成分 $(e^{tA})_{12}$ の最大値はいくらですか。小数第 3 位まで答えてください。` : `$A = ${Amat(lam, c, 0)}$ について、右上の成分 $(e^{tA})_{12}$ が最大になるのは時刻 $t$ がいくらのときですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: ask ? peak : ts, tol: 0.0015 },
          hint: ['The entry is $c\\,t\\,e^{\\lambda t}$; set its derivative to zero.', '成分は $c\\,t\\,e^{\\lambda t}$ です。その微分を 0 とおきます。'],
          sol: [['$\\tfrac{d}{dt}\\,c\\,t\\,e^{\\lambda t} = c\\,e^{\\lambda t}(1 + \\lambda t)$, which vanishes at $t = -1/\\lambda$.', '$\\tfrac{d}{dt}\\,c\\,t\\,e^{\\lambda t} = c\\,e^{\\lambda t}(1 + \\lambda t)$ で、これは $t = -1/\\lambda$ で 0 になります。'],
            [`Here $t^* = 1/${n(-lam)} = ${r3(ts)}$, and the value there is $c\\,t^*e^{-1} = ${r3(peak)}$.`, `ここでは $t^* = 1/${n(-lam)} = ${r3(ts)}$ で、そこでの値は $c\\,t^*e^{-1} = ${r3(peak)}$ です。`],
            ['The eigenvalue is negative, so every solution decays in the end, but first the factor $t$ wins: a transient hump that no eigenvalue shows.', '固有値は負なのでどの解も最終的には減衰しますが、はじめは因子 $t$ が勝ちます。固有値には現れない一時的な山です。']],
          set: { lam, del: 0, c, tt: Math.round(ts * 10) / 10 },
        };
      }
      const c = r.pick([0.5, 1, 1.5, 2]), del = r.pick([-1, -0.5, -0.25, -0.1, 0.1, 0.25, 0.5, 1]), th = Math.atan2(Math.abs(del), c), k = 1 / Math.tan(th / 2);
      return {
        q: [`$A = ${Amat(-0.4, c, del)}$ is diagonalised by $V$ whose columns are the unit eigenvectors. Find the condition number $\\kappa(V) = \\sigma_{\\max}/\\sigma_{\\min}$. Three decimals.`, `$A = ${Amat(-0.4, c, del)}$ は、単位固有ベクトルを列とする $V$ で対角化されます。条件数 $\\kappa(V) = \\sigma_{\\max}/\\sigma_{\\min}$ を求めてください。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: k, tol: 0.0015 },
        hint: ['For two unit vectors at angle $\\theta$, $V^{\\mathsf T}V = \\begin{pmatrix}1&\\cos\\theta\\\\\\cos\\theta&1\\end{pmatrix}$.', '角 $\\theta$ をなす二つの単位ベクトルでは $V^{\\mathsf T}V = \\begin{pmatrix}1&\\cos\\theta\\\\\\cos\\theta&1\\end{pmatrix}$ です。'],
        sol: [[`The eigenvectors are $(1, 0)$ and $(${n(c)}, ${n(del)})$, at angle $\\theta = \\arctan(${n(Math.abs(del))}/${n(c)}) = ${n(th * 180 / Math.PI, 2)}^\\circ$.`, `固有ベクトルは $(1, 0)$ と $(${n(c)}, ${n(del)})$ で、なす角は $\\theta = \\arctan(${n(Math.abs(del))}/${n(c)}) = ${n(th * 180 / Math.PI, 2)}^\\circ$ です。`],
          ['$V^{\\mathsf T}V$ has eigenvalues $1 \\pm \\cos\\theta$, so $\\kappa(V) = \\sqrt{(1+\\cos\\theta)/(1-\\cos\\theta)} = \\cot(\\theta/2)$.', '$V^{\\mathsf T}V$ の固有値は $1 \\pm \\cos\\theta$ なので、$\\kappa(V) = \\sqrt{(1+\\cos\\theta)/(1-\\cos\\theta)} = \\cot(\\theta/2)$ です。'],
          [`$\\kappa(V) = ${r3(k)}$. It grows without bound as the eigenvectors merge, and is infinite for the Jordan block.`, `$\\kappa(V) = ${r3(k)}$ です。固有ベクトルが合わさるにつれて限りなく大きくなり、ジョルダン細胞では無限大です。`]],
        set: { lam: -0.4, del, c, tt: 3 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const lam = r.pick(LAMS), c = r.pick([0.5, 1, 1.5, 2]), del = r.pick([0, 0, 0.5, -0.5, 1]);
        const v = del === 0 ? `${n(c)}*t*exp(${n(lam)}*t)` : `${n(c / del)}*(exp(${n(lam + del)}*t) - exp(${n(lam)}*t))`;
        return {
          q: [`Find the corner entry $(e^{tA})_{12}$ as a function of $t$ for $A = ${Amat(lam, c, del)}$.`, `$A = ${Amat(lam, c, del)}$ について、右上の成分 $(e^{tA})_{12}$ を $t$ の関数として求めてください。`],
          a: { type: 'expr', v, vars: ['t'], lhs: ['$(e^{tA})_{12} =$', '$(e^{tA})_{12} =$'] },
          hint: [del === 0 ? 'The eigenvalue is repeated: write $A = \\lambda I + N$ with $N^2 = 0$.' : 'Solve $x\' = Ax$ for the second column: $x_2 = e^{\\lambda_2 t}$, then $x_1\' = \\lambda_1x_1 + c\\,x_2$ with $x_1(0) = 0$.', del === 0 ? '固有値が重複しています。$N^2 = 0$ として $A = \\lambda I + N$ と書きます。' : '第 2 列について $x\' = Ax$ を解きます。$x_2 = e^{\\lambda_2 t}$ で、$x_1(0) = 0$ のもとで $x_1\' = \\lambda_1x_1 + c\\,x_2$ です。'],
          sol: del === 0
            ? [['$e^{tA} = e^{\\lambda t}(I + tN)$ because $N^2 = 0$.', '$N^2 = 0$ なので $e^{tA} = e^{\\lambda t}(I + tN)$ です。'],
              [`So $(e^{tA})_{12} = ${n(c)}\\,t\\,e^{${n(lam)}t}$: the Jordan block multiplies the exponential by $t$.`, `したがって $(e^{tA})_{12} = ${n(c)}\\,t\\,e^{${n(lam)}t}$ です。ジョルダン細胞は指数関数に $t$ を掛けます。`]]
            : [[`The eigenvalues are $${n(lam)}$ and $${n(lam + del)}$, and $x_1(t) = c\\,(e^{\\lambda_2 t} - e^{\\lambda_1 t})/(\\lambda_2 - \\lambda_1)$ solves $x_1' = \\lambda_1x_1 + c\\,e^{\\lambda_2 t}$, $x_1(0) = 0$.`, `固有値は $${n(lam)}$ と $${n(lam + del)}$ で、$x_1(t) = c\\,(e^{\\lambda_2 t} - e^{\\lambda_1 t})/(\\lambda_2 - \\lambda_1)$ は $x_1(0) = 0$ のもとで $x_1' = \\lambda_1x_1 + c\\,e^{\\lambda_2 t}$ を満たします。`],
              [`So $(e^{tA})_{12} = ${n(c / del)}\\,(e^{${n(lam + del)}t} - e^{${n(lam)}t})$, which tends to $${n(c)}\\,t\\,e^{${n(lam)}t}$ as $\\delta \\to 0$.`, `したがって $(e^{tA})_{12} = ${n(c / del)}\\,(e^{${n(lam + del)}t} - e^{${n(lam)}t})$ で、$\\delta \\to 0$ のとき $${n(c)}\\,t\\,e^{${n(lam)}t}$ に近づきます。`]],
          set: { lam, del, c, tt: 2 },
        };
      }
      if (form === 1) {
        const lam = r.pick(LAMS), c = r.pick([0.5, 1, 1.5, 2]), t = r.pick([1, 2, 3, 4]), s = c * t, v = Math.exp(lam * t) * (s + Math.sqrt(s * s + 4)) / 2;
        return {
          q: [`For the Jordan block $A = ${Amat(lam, c, 0)}$, compute $\\|e^{tA}\\|_2$ at $t = ${t}$. Three decimals.`, `ジョルダン細胞 $A = ${Amat(lam, c, 0)}$ について、$t = ${t}$ での $\\|e^{tA}\\|_2$ を計算してください。小数第 3 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.0015 },
          hint: ['$e^{tA} = e^{\\lambda t}\\begin{pmatrix}1&s\\\\0&1\\end{pmatrix}$ with $s = ct$, and the largest singular value of $\\begin{pmatrix}1&s\\\\0&1\\end{pmatrix}$ is $\\tfrac12(s + \\sqrt{s^2+4})$.', '$s = ct$ として $e^{tA} = e^{\\lambda t}\\begin{pmatrix}1&s\\\\0&1\\end{pmatrix}$ で、$\\begin{pmatrix}1&s\\\\0&1\\end{pmatrix}$ の最大特異値は $\\tfrac12(s + \\sqrt{s^2+4})$ です。'],
          sol: [[`$s = ${n(c)} \\cdot ${t} = ${n(s)}$, so $\\sigma_{\\max} = \\tfrac12(${n(s)} + \\sqrt{${n(s * s)} + 4}) = ${r3((s + Math.sqrt(s * s + 4)) / 2)}$.`, `$s = ${n(c)} \\cdot ${t} = ${n(s)}$ なので、$\\sigma_{\\max} = \\tfrac12(${n(s)} + \\sqrt{${n(s * s)} + 4}) = ${r3((s + Math.sqrt(s * s + 4)) / 2)}$ です。`],
            [`Multiply by $e^{${n(lam * t)}}$: $\\|e^{tA}\\|_2 = ${r3(v)}$. ${v > 1 ? 'It exceeds 1 although the only eigenvalue is negative.' : 'The decay of the exponential has won by this time.'}`, `$e^{${n(lam * t)}}$ を掛けて $\\|e^{tA}\\|_2 = ${r3(v)}$ です。${v > 1 ? '固有値は負のものしかないのに 1 を超えています。' : 'この時刻までに指数関数の減衰が勝っています。'}`]],
          set: { lam, del: 0, c, tt: t },
        };
      }
      const lam = r.pick(LAMS), t = r.pick([1, 2, 3, 4]), k = r.int(3, 4), fact = k === 3 ? 2 : 6, v = t ** (k - 1) / fact * Math.exp(lam * t);
      return {
        q: [`Let $J$ be the ${k} by ${k} Jordan block with eigenvalue $${n(lam)}$ (ones just above the diagonal). What is the top right entry of $e^{tJ}$ at $t = ${t}$? Four decimals.`, `$J$ を固有値 $${n(lam)}$ の ${k} 次ジョルダン細胞（対角のすぐ上が 1）とします。$t = ${t}$ での $e^{tJ}$ の右上隅の成分はいくらですか。小数第 4 位まで答えてください。`],
        a: { type: 'num', v, tol: Math.max(0.00015, v * 1e-4) },
        hint: ['$J = \\lambda I + N$ where $N$ shifts the basis down the chain and $N^k = 0$.', '$J = \\lambda I + N$ で、$N$ は鎖に沿って基底をずらし、$N^k = 0$ です。'],
        sol: [[`$e^{tJ} = e^{\\lambda t}\\left(I + tN + \\tfrac{t^2}{2}N^2${k === 4 ? ' + \\tfrac{t^3}{6}N^3' : ''}\\right)$, and only $N^{${k - 1}}$ reaches the top right corner.`, `$e^{tJ} = e^{\\lambda t}\\left(I + tN + \\tfrac{t^2}{2}N^2${k === 4 ? ' + \\tfrac{t^3}{6}N^3' : ''}\\right)$ で、右上隅に届くのは $N^{${k - 1}}$ だけです。`],
          [`So the entry is $\\tfrac{t^{${k - 1}}}{${fact}}e^{\\lambda t} = \\tfrac{${t ** (k - 1)}}{${fact}}e^{${n(lam * t)}} = ${n(v, 4)}$.`, `したがって成分は $\\tfrac{t^{${k - 1}}}{${fact}}e^{\\lambda t} = \\tfrac{${t ** (k - 1)}}{${fact}}e^{${n(lam * t)}} = ${n(v, 4)}$ です。`],
          [`A chain of length ${k} gives polynomial growth of degree ${k - 1}: the longest Jordan chain sets the power of $t$ in $\\|e^{tA}\\|$.`, `長さ ${k} の鎖は ${k - 1} 次の多項式的増加を与えます。$\\|e^{tA}\\|$ の $t$ のべきは最も長いジョルダン鎖で決まります。`]],
      };
    },
  ];
})();
