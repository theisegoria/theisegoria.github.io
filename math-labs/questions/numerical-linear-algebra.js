'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, mat } = P.util;
  const fl = (x, t) => (x === 0 ? 0 : Number(x.toPrecision(t)));
  const sv2 = (a, b, c, d) => { const s = a * a + b * b + c * c + d * d, det = Math.abs(a * d - b * c), q = Math.sqrt(Math.max(0, s * s - 4 * det * det)); return [Math.sqrt((s + q) / 2), Math.sqrt(Math.max(0, (s - q) / 2))]; };

  /* ---------------- nla-pivot ---------------- */
  Q['nla-pivot'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.pick([2, 4, 5, -2, 0.5, 0.2]), c = r.nz(-9, 9), b = r.int(1, 6), d = r.int(-5, 5);
        return {
          q: [`Gaussian elimination without row exchanges on $${mat([[a, b], [c, d]])}$: what is the multiplier $\\ell_{21}$?`, `行の交換なしで $${mat([[a, b], [c, d]])}$ にガウスの消去法を行います。乗数 $\\ell_{21}$ はいくらですか。`],
          a: { type: 'num', v: c / a, tol: 1e-6 },
          hint: ['The multiplier is the entry to be eliminated divided by the pivot.', '乗数は、消去する成分をピボットで割ったものです。'],
          sol: [[`$\\ell_{21} = a_{21}/a_{11} = ${c}/${a}$.`, `$\\ell_{21} = a_{21}/a_{11} = ${c}/${a}$ です。`], [`$\\ell_{21} = ${n(c / a, 4)}$; row 2 minus this multiple of row 1 puts a zero below the pivot, and $\\ell_{21}$ is the $(2,1)$ entry of $L$.`, `$\\ell_{21} = ${n(c / a, 4)}$ です。2 行目からこの倍数の 1 行目を引くとピボットの下が 0 になり、$\\ell_{21}$ は $L$ の $(2,1)$ 成分です。`]],
        };
      }
      if (form === 1) {
        const t = r.int(3, 12), u = 0.5 * Math.pow(10, 1 - t);
        return {
          q: [`What is the unit roundoff $u$ of decimal arithmetic that keeps $t = ${t}$ significant digits and rounds to nearest?`, `有効数字 $t = ${t}$ 桁を保ち、最も近い値に丸める 10 進演算の単位丸め誤差 $u$ はいくらですか。`],
          a: { type: 'num', v: u, rel: 1e-6 },
          hint: ['The gap between neighbors just above 1 is $10^{1-t}$; rounding to nearest is off by at most half of it.', '1 のすぐ上の隣り合う数の間隔は $10^{1-t}$ で、最も近い値への丸めの誤差はその半分以下です。'],
          sol: [[`Numbers near 1 are spaced by $10^{1-${t}} = ${n(Math.pow(10, 1 - t), 4)}$.`, `1 の近くの数の間隔は $10^{1-${t}} = ${n(Math.pow(10, 1 - t), 4)}$ です。`], [`$u = \\tfrac12\\cdot10^{1-t} = ${n(u, 4)}$: every operation is exact up to a relative error of at most this size.`, `$u = \\tfrac12\\cdot10^{1-t} = ${n(u, 4)}$ です。どの演算も、相対誤差がこの大きさ以下を除いて正確です。`]],
          set: { t, le: -5 },
        };
      }
      const col = r.shuffle([r.pick([0.3, -0.5, 1, 2]), r.pick([-7, 6, 5]), r.pick([3, -2, 4])]), big = col.reduce((m, x, i) => (Math.abs(x) > Math.abs(col[m]) ? i : m), 0);
      return {
        q: [`The first column of a $3\\times3$ matrix is $(${col.join(', ')})^{\\mathsf T}$. With partial pivoting, which row becomes the first pivot row?`, `$3\\times3$ 行列の第 1 列は $(${col.join(', ')})^{\\mathsf T}$ です。部分ピボット選択では、どの行が最初のピボット行になりますか。`],
        a: { type: 'int', v: big + 1 },
        hint: ['Partial pivoting picks the entry of largest absolute value in the column.', '部分ピボット選択は、列の中で絶対値が最大の成分を選びます。'],
        sol: [[`The absolute values are $${col.map((x) => Math.abs(x)).join(', ')}$; the largest is in row $${big + 1}$.`, `絶対値は $${col.map((x) => Math.abs(x)).join(', ')}$ で、最大は $${big + 1}$ 行目です。`], [`Row $${big + 1}$ is swapped to the top, so every multiplier in this column has absolute value at most 1.`, `$${big + 1}$ 行目を一番上に入れ替えるので、この列の乗数はすべて絶対値が 1 以下になります。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.pick([1, 2, 4, -2]), b = r.int(-4, 5), c = r.nz(-6, 6), d = r.int(-5, 7), l = c / a, u22 = d - l * b;
        return {
          q: [`Factor $A = ${mat([[a, b], [c, d]])} = LU$ without pivoting. What is $u_{22}$?`, `ピボット選択なしで $A = ${mat([[a, b], [c, d]])} = LU$ と分解します。$u_{22}$ はいくらですか。`],
          a: { type: 'num', v: u22, tol: 1e-6 },
          hint: ['$u_{22} = a_{22} - \\ell_{21}a_{12}$.', '$u_{22} = a_{22} - \\ell_{21}a_{12}$ です。'],
          sol: [[`$\\ell_{21} = ${c}/${a} = ${n(l, 4)}$.`, `$\\ell_{21} = ${c}/${a} = ${n(l, 4)}$ です。`], [`$u_{22} = ${d} - (${n(l, 4)})(${b}) = ${n(u22, 4)}$, and $\\det A = u_{11}u_{22} = ${n(a * u22, 4)}$, which matches $ad - bc$.`, `$u_{22} = ${d} - (${n(l, 4)})(${b}) = ${n(u22, 4)}$ で、$\\det A = u_{11}u_{22} = ${n(a * u22, 4)}$ は $ad - bc$ と一致します。`]],
        };
      }
      if (form === 1) {
        const e = r.pick([0.1, 0.05, 0.02, 0.01, 0.004, 0.002, 0.001]), rho = 1 / e - 1;
        return {
          q: [`For $A = ${mat([[e, 1], [1, 1]])}$, elimination without pivoting gives $u_{22} = 1 - 1/\\varepsilon$. What is the growth factor $\\rho = \\max|u_{ij}|/\\max|a_{ij}|$?`, `$A = ${mat([[e, 1], [1, 1]])}$ では、ピボット選択なしの消去で $u_{22} = 1 - 1/\\varepsilon$ となります。成長因子 $\\rho = \\max|u_{ij}|/\\max|a_{ij}|$ はいくらですか。`],
          a: { type: 'num', v: rho, rel: 1e-6 },
          hint: ['The largest entry of $A$ is 1; the largest of $U$ is $|u_{22}|$.', '$A$ の最大の成分は 1、$U$ の最大の成分は $|u_{22}|$ です。'],
          sol: [[`$u_{22} = 1 - 1/${e} = ${n(1 - 1 / e, 4)}$.`, `$u_{22} = 1 - 1/${e} = ${n(1 - 1 / e, 4)}$ です。`], [`$\\rho = ${n(rho, 4)}/1 = ${n(rho, 4)}$: rounding errors of size $u$ in $U$ are about $${n(rho, 4)}u$ relative to the data, which is the instability.`, `$\\rho = ${n(rho, 4)}/1 = ${n(rho, 4)}$ です。$U$ での大きさ $u$ の丸め誤差は、データに対しては約 $${n(rho, 4)}u$ になり、これが不安定性です。`]],
          set: { le: Math.round(Math.log10(e) * 10) / 10, t: 6 },
        };
      }
      const a = r.pick([3, 5, 8, 7, 1, 6]), c = r.pick([4, 12, 15, 24, 1, 8]), rr = Math.hypot(a, c);
      return {
        q: [`A Givens rotation $\\begin{pmatrix}c&s\\\\-s&c\\end{pmatrix}$ zeros the second entry of the column $(${a}, ${c})^{\\mathsf T}$. Give $r$, $c$ and $s$ to four decimals, with $r > 0$.`, `ギブンス回転 $\\begin{pmatrix}c&s\\\\-s&c\\end{pmatrix}$ で列 $(${a}, ${c})^{\\mathsf T}$ の第 2 成分を 0 にします。$r > 0$ として $r$、$c$、$s$ を小数第 4 位まで答えてください。`],
        a: { type: 'tuple', v: [rr, a / rr, c / rr], labels: ['$r$', '$c$', '$s$'], tol: 6e-5 },
        hint: ['$r = \\sqrt{a^2 + b^2}$, $c = a/r$, $s = b/r$.', '$r = \\sqrt{a^2 + b^2}$、$c = a/r$、$s = b/r$ です。'],
        sol: [[`$r = \\sqrt{${a * a} + ${c * c}} = ${n(rr, 4)}$.`, `$r = \\sqrt{${a * a} + ${c * c}} = ${n(rr, 4)}$ です。`], [`$c = ${n(a / rr, 4)}$ and $s = ${n(c / rr, 4)}$; the rotated column is $(r, 0)$. A rotation preserves lengths, so it cannot make entries grow.`, `$c = ${n(a / rr, 4)}$、$s = ${n(c / rr, 4)}$ で、回転した列は $(r, 0)$ です。回転は長さを保つので、成分を増大させることはありません。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const t = r.int(3, 9);
        let k0 = 0;
        for (let k = 1; k <= t + 4; k++) { const e = Math.pow(10, -k), l = fl(1 / e, t), u = fl(1 - l, t), y = fl(2 - l, t), x2 = fl(y / u, t), x1 = fl(fl(1 - x2, t) / e, t); if (x1 === 0) { k0 = k; break; } }
        return {
          q: [`Solve $\\varepsilon x_1 + x_2 = 1$, $x_1 + x_2 = 2$ by elimination without pivoting in decimal arithmetic with $t = ${t}$ digits. What is the smallest $k$ for which $\\varepsilon = 10^{-k}$ makes the computed $x_1$ exactly $0$?`, `$\\varepsilon x_1 + x_2 = 1$、$x_1 + x_2 = 2$ を、有効数字 $t = ${t}$ 桁の 10 進演算でピボット選択なしの消去法により解きます。$\\varepsilon = 10^{-k}$ で計算した $x_1$ がちょうど $0$ になる最小の $k$ はいくつですか。`],
          a: { type: 'int', v: k0 },
          hint: ['$x_1 = 0$ needs $\\mathrm{fl}(1 - 10^k) = \\mathrm{fl}(2 - 10^k)$, so that $x_2$ comes out as exactly 1.', '$x_1 = 0$ になるには $\\mathrm{fl}(1 - 10^k) = \\mathrm{fl}(2 - 10^k)$ となって、$x_2$ がちょうど 1 になる必要があります。'],
          sol: [[`For $k = ${t}$, $10^k - 1$ and $10^k - 2$ have exactly $${t}$ digits, so they are stored exactly and differ.`, `$k = ${t}$ では $10^k - 1$ と $10^k - 2$ はちょうど $${t}$ 桁なので、正確に保存されて互いに異なります。`], [`For $k = ${t + 1}$ both need $${t + 1}$ digits and round to $10^{${t + 1}}$, so $x_2 = 1$ and $x_1 = (1 - 1)/\\varepsilon = 0$.`, `$k = ${t + 1}$ では、どちらも $${t + 1}$ 桁が必要で $10^{${t + 1}}$ に丸められるので、$x_2 = 1$、$x_1 = (1 - 1)/\\varepsilon = 0$ になります。`], [`So $k = ${k0}$: total failure once $1/\\varepsilon$ exceeds $10^t$, on a matrix whose condition number is about 4.`, `したがって $k = ${k0}$ です。条件数が約 4 の行列なのに、$1/\\varepsilon$ が $10^t$ を超えたとたんに完全に失敗します。`]],
          set: { t, le: -k0 },
        };
      }
      if (form === 1) {
        const nn = r.int(3, 12);
        return {
          q: [`Wilkinson's bound for the growth factor of Gaussian elimination with partial pivoting on an $n\\times n$ matrix is $\\rho \\le 2^{n-1}$. What is it for $n = ${nn}$?`, `部分ピボット選択つきのガウスの消去法の成長因子に対するウィルキンソンの上界は、$n\\times n$ 行列で $\\rho \\le 2^{n-1}$ です。$n = ${nn}$ ではいくらですか。`],
          a: { type: 'int', v: Math.pow(2, nn - 1) },
          hint: ['Each of the $n - 1$ elimination steps can at most double the largest entry, since multipliers are at most 1.', '乗数は 1 以下なので、$n - 1$ 回の消去の各段で最大成分は高々 2 倍にしかなりません。'],
          sol: [[`A step replaces $a_{ij}$ by $a_{ij} - \\ell_{ik}a_{kj}$ with $|\\ell_{ik}| \\le 1$, so the largest entry at most doubles.`, `各段は $|\\ell_{ik}| \\le 1$ のもとで $a_{ij}$ を $a_{ij} - \\ell_{ik}a_{kj}$ に置き換えるので、最大成分は高々 2 倍になります。`], [`After $${nn - 1}$ steps: $2^{${nn - 1}} = ${Math.pow(2, nn - 1)}$. The bound is attained by a matrix with ones on the diagonal and last column and $-1$ below the diagonal, yet such growth is practically never seen.`, `$${nn - 1}$ 段のあとで $2^{${nn - 1}} = ${Math.pow(2, nn - 1)}$ です。この上界は、対角と最後の列が 1 で対角の下が $-1$ の行列で達成されますが、実際にこれほどの増大を見ることはまずありません。`]],
        };
      }
      return {
        q: ['For $A = \\begin{pmatrix}e&1\\\\1&1\\end{pmatrix}$ and $b = (1, 2)$, write the exact solution component $x_1$ as a function of $e$.', '$A = \\begin{pmatrix}e&1\\\\1&1\\end{pmatrix}$、$b = (1, 2)$ について、厳密解の成分 $x_1$ を $e$ の関数として書いてください。'],
        a: { type: 'expr', v: '1/(1-e)', vars: ['e'], dom: { e: [0.01, 0.6] }, lhs: ['$x_1 =$', '$x_1 =$'] },
        hint: ['Subtract the first equation from the second.', '第 2 式から第 1 式を引きます。'],
        sol: [['Subtracting gives $(1 - e)x_1 = 1$.', '引くと $(1 - e)x_1 = 1$ になります。'], ['$x_1 = 1/(1 - e)$, close to 1 for small $e$: the true answer is harmless, and any large error in a computed $x_1$ comes from the algorithm.', '$x_1 = 1/(1 - e)$ で、$e$ が小さければ 1 に近い値です。本当の答えは穏やかなので、計算した $x_1$ の大きな誤差はアルゴリズムから来ています。']],
        set: { le: -1, t: 4 },
      };
    },
  ];

  /* ---------------- nla-condition ---------------- */
  Q['nla-condition'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.pick([0.5, 2, 4, 10, 25, 0.1]), b = r.pick([-3, 5, 0.2, 8, -0.4]), k = Math.max(Math.abs(a), Math.abs(b)) / Math.min(Math.abs(a), Math.abs(b));
        return {
          q: [`What is the 2-norm condition number of $\\operatorname{diag}(${a}, ${b})$?`, `$\\operatorname{diag}(${a}, ${b})$ の 2 ノルム条件数はいくらですか。`],
          a: { type: 'num', v: k, rel: 1e-6 },
          hint: ['For a diagonal matrix the singular values are the absolute values of the diagonal entries.', '対角行列の特異値は、対角成分の絶対値です。'],
          sol: [[`$\\sigma_1 = ${Math.max(Math.abs(a), Math.abs(b))}$ and $\\sigma_2 = ${Math.min(Math.abs(a), Math.abs(b))}$.`, `$\\sigma_1 = ${Math.max(Math.abs(a), Math.abs(b))}$、$\\sigma_2 = ${Math.min(Math.abs(a), Math.abs(b))}$ です。`], [`$\\kappa = \\sigma_1/\\sigma_2 = ${n(k, 4)}$: a relative error in $b$ along the weak axis is magnified this much.`, `$\\kappa = \\sigma_1/\\sigma_2 = ${n(k, 4)}$ です。弱い軸の方向の $b$ の相対誤差はこれだけ拡大されます。`]],
        };
      }
      if (form === 1) {
        const k = r.int(1, 12);
        return {
          q: [`A matrix has $\\kappa(A) = 10^{${k}}$. About how many decimal digits of the solution of $Ax = b$ are at risk from relative errors in $b$ at the level of the last digit?`, `ある行列の条件数は $\\kappa(A) = 10^{${k}}$ です。$b$ に最後の桁程度の相対誤差があるとき、$Ax = b$ の解のおよそ何桁が危うくなりますか。`],
          a: { type: 'int', v: k },
          hint: ['The relative error can be multiplied by $\\kappa$; count the powers of ten.', '相対誤差は $\\kappa$ 倍されることがあるので、10 のべきを数えます。'],
          sol: [[`$\\|\\delta x\\|/\\|x\\| \\le 10^{${k}}\\,\\|\\delta b\\|/\\|b\\|$.`, `$\\|\\delta x\\|/\\|x\\| \\le 10^{${k}}\\,\\|\\delta b\\|/\\|b\\|$ です。`], [`About $\\log_{10}\\kappa = ${k}$ digits, whatever algorithm is used.`, `およそ $\\log_{10}\\kappa = ${k}$ 桁で、どんなアルゴリズムでも同じです。`]],
          ...(k <= 3 ? { set: { lk: k } } : {}),
        };
      }
      const th = r.pick([30, 45, 60, 120, 150]);
      return {
        q: [`What is the 2-norm condition number of the rotation by $${th}^\\circ$, $\\begin{pmatrix}\\cos\\theta&-\\sin\\theta\\\\\\sin\\theta&\\cos\\theta\\end{pmatrix}$?`, `$${th}^\\circ$ の回転行列 $\\begin{pmatrix}\\cos\\theta&-\\sin\\theta\\\\\\sin\\theta&\\cos\\theta\\end{pmatrix}$ の 2 ノルム条件数はいくらですか。`],
        a: { type: 'num', v: 1, tol: 1e-6 },
        hint: ['A rotation maps the unit circle to itself.', '回転は単位円をそれ自身に写します。'],
        sol: [['Both singular values equal 1, because $Q^{\\mathsf T}Q = I$.', '$Q^{\\mathsf T}Q = I$ なので、特異値はどちらも 1 です。'], ['$\\kappa = 1$: orthogonal matrices are perfectly conditioned, which is why $QR$ methods cannot amplify errors.', '$\\kappa = 1$ です。直交行列の条件は完全に良好で、$QR$ 法が誤差を増幅できないのはそのためです。']],
        set: { lk: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.int(1, 6), c = r.int(1, 6), b = r.pick([1, 2, -1, 3, 0.5]), m = (a + c) / 2, d = Math.sqrt(((a - c) / 2) ** 2 + b * b), l1 = m + d, l2 = m - d;
        if (Math.abs(l2) < 1e-9) return { q: [`What is the 2-norm condition number of $${mat([[2, 1], [1, 2]])}$?`, `$${mat([[2, 1], [1, 2]])}$ の 2 ノルム条件数はいくらですか。`], a: { type: 'num', v: 3, rel: 1e-6 }, hint: ['For a symmetric matrix use the eigenvalues.', '対称行列では固有値を使います。'], sol: [['The eigenvalues are 3 and 1.', '固有値は 3 と 1 です。'], ['$\\kappa = 3/1 = 3$.', '$\\kappa = 3/1 = 3$ です。']] };
        const k = Math.max(Math.abs(l1), Math.abs(l2)) / Math.min(Math.abs(l1), Math.abs(l2));
        return {
          q: [`What is the 2-norm condition number of the symmetric matrix $${mat([[a, b], [b, c]])}$? Three decimals.`, `対称行列 $${mat([[a, b], [b, c]])}$ の 2 ノルム条件数はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: k, tol: 6e-4 },
          hint: ['For a symmetric matrix the singular values are the absolute values of the eigenvalues.', '対称行列の特異値は固有値の絶対値です。'],
          sol: [[`The eigenvalues are $${n(m, 3)} \\pm ${n(d, 4)}$, that is $${n(l1, 4)}$ and $${n(l2, 4)}$.`, `固有値は $${n(m, 3)} \\pm ${n(d, 4)}$、つまり $${n(l1, 4)}$ と $${n(l2, 4)}$ です。`], [`$\\kappa = ${n(Math.max(Math.abs(l1), Math.abs(l2)), 4)}/${n(Math.min(Math.abs(l1), Math.abs(l2)), 4)} = ${n(k, 3)}$.`, `$\\kappa = ${n(Math.max(Math.abs(l1), Math.abs(l2)), 4)}/${n(Math.min(Math.abs(l1), Math.abs(l2)), 4)} = ${n(k, 3)}$ です。`]],
        };
      }
      if (form === 1) {
        const k = r.pick([10, 100, 1000, 50, 250]), e = r.pick([1e-3, 2e-4, 5e-4, 1e-5, 3e-6]), bound = k * e;
        return {
          q: [`$\\kappa(A) = ${k}$ and the right-hand side is known to relative accuracy $${n(e, 4)}$. What is the largest possible relative error in the solution?`, `$\\kappa(A) = ${k}$ で、右辺の相対精度は $${n(e, 4)}$ です。解の相対誤差は最大でいくらになりえますか。`],
          a: { type: 'num', v: bound, rel: 1e-6 },
          hint: ['$\\|\\delta x\\|/\\|x\\| \\le \\kappa\\,\\|\\delta b\\|/\\|b\\|$, and the bound is attained.', '$\\|\\delta x\\|/\\|x\\| \\le \\kappa\\,\\|\\delta b\\|/\\|b\\|$ で、この上界は達成されます。'],
          sol: [[`$${k}\\times${n(e, 4)} = ${n(bound, 4)}$.`, `$${k}\\times${n(e, 4)} = ${n(bound, 4)}$ です。`], [`It is reached when $b$ lies along $\\mathbf u_1$ and $\\delta b$ along $\\mathbf u_2$; for other directions the error is smaller.`, `$b$ が $\\mathbf u_1$ の方向、$\\delta b$ が $\\mathbf u_2$ の方向にあるときに達成され、それ以外の方向では誤差はもっと小さくなります。`]],
          ...([10, 100, 1000].includes(k) ? { set: { lk: Math.log10(k) } } : {}),
        };
      }
      const p = r.int(7, 16), k = r.int(1, p - 2);
      return {
        q: [`A backward stable solver runs in arithmetic with unit roundoff $10^{-${p}}$ on a matrix with $\\kappa = 10^{${k}}$. Roughly how many correct significant digits can be expected in the solution?`, `単位丸め誤差 $10^{-${p}}$ の演算で、$\\kappa = 10^{${k}}$ の行列に後退安定な解法を使います。解には有効数字がおよそ何桁正しく得られると期待できますか。`],
        a: { type: 'int', v: p - k },
        hint: ['Forward error is at most about $\\kappa u$.', '前進誤差は高々およそ $\\kappa u$ です。'],
        sol: [[`$\\kappa u = 10^{${k}}\\cdot10^{-${p}} = 10^{-${p - k}}$.`, `$\\kappa u = 10^{${k}}\\cdot10^{-${p}} = 10^{-${p - k}}$ です。`], [`About $${p - k}$ digits: the method loses nothing beyond what the conditioning of the problem already costs.`, `およそ $${p - k}$ 桁です。この方法は、問題の条件数がもともと奪う分より多くは失いません。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['The shear $\\begin{pmatrix}1&t\\\\0&1\\end{pmatrix}$ has determinant 1. Write its 2-norm condition number as a function of $t > 0$.', 'せん断 $\\begin{pmatrix}1&t\\\\0&1\\end{pmatrix}$ の行列式は 1 です。その 2 ノルム条件数を $t > 0$ の関数として書いてください。'],
        a: { type: 'expr', v: '(t+sqrt(t^2+4))^2/4', vars: ['t'], lhs: ['$\\kappa =$', '$\\kappa =$'] },
        hint: ['$\\sigma_1\\sigma_2 = |\\det| = 1$ and $\\sigma_1^2 + \\sigma_2^2 = 2 + t^2$ (the sum of the squared entries).', '$\\sigma_1\\sigma_2 = |\\det| = 1$、$\\sigma_1^2 + \\sigma_2^2 = 2 + t^2$（成分の 2 乗和）です。'],
        sol: [['Then $(\\sigma_1 - \\sigma_2)^2 = t^2$, so $\\sigma_{1,2} = (\\sqrt{t^2+4} \\pm t)/2$.', 'すると $(\\sigma_1 - \\sigma_2)^2 = t^2$ なので、$\\sigma_{1,2} = (\\sqrt{t^2+4} \\pm t)/2$ です。'], ['$\\kappa = \\sigma_1/\\sigma_2 = \\sigma_1^2 = (t + \\sqrt{t^2+4})^2/4$, about $t^2$ for large $t$: a determinant of 1 says nothing about conditioning.', '$\\kappa = \\sigma_1/\\sigma_2 = \\sigma_1^2 = (t + \\sqrt{t^2+4})^2/4$ で、$t$ が大きいとおよそ $t^2$ です。行列式が 1 でも、条件数については何もわかりません。']],
      };
      if (form === 1) {
        const dl = r.pick([0.001, 0.002, 0.005, 0.01, 0.02]), amp = Math.hypot(2, 2 + dl) / dl;
        return {
          q: [`$A = ${mat([[1, 1], [1, 1 + dl]])}$, $b = (2, ${n(2 + dl, 4)})$, so $x = (1, 1)$. Changing $b_2$ to $${n(2 + 2 * dl, 4)}$ moves the solution to $(0, 2)$. What is the amplification $\\dfrac{\\|\\delta x\\|/\\|x\\|}{\\|\\delta b\\|/\\|b\\|}$ in the 2-norm? One decimal.`, `$A = ${mat([[1, 1], [1, 1 + dl]])}$、$b = (2, ${n(2 + dl, 4)})$ で、$x = (1, 1)$ です。$b_2$ を $${n(2 + 2 * dl, 4)}$ に変えると解は $(0, 2)$ に動きます。2 ノルムでの増幅率 $\\dfrac{\\|\\delta x\\|/\\|x\\|}{\\|\\delta b\\|/\\|b\\|}$ はいくらですか。小数第 1 位まで答えてください。`],
          a: { type: 'num', v: amp, tol: 0.06 },
          hint: ['$\\|\\delta x\\| = \\|(-1, 1)\\| = \\|x\\|$, so the numerator is 1.', '$\\|\\delta x\\| = \\|(-1, 1)\\| = \\|x\\|$ なので、分子は 1 です。'],
          sol: [[`$\\|\\delta b\\|/\\|b\\| = ${dl}/\\sqrt{4 + ${n((2 + dl) ** 2, 6)}} = ${n(dl / Math.hypot(2, 2 + dl), 4)}$.`, `$\\|\\delta b\\|/\\|b\\| = ${dl}/\\sqrt{4 + ${n((2 + dl) ** 2, 6)}} = ${n(dl / Math.hypot(2, 2 + dl), 4)}$ です。`], [`The amplification is $1/${n(dl / Math.hypot(2, 2 + dl), 4)} = ${n(amp, 1)}$, of the order of $\\kappa \\approx 4/\\delta = ${n(4 / dl, 0)}$ because $b$ lies close to $\\mathbf u_1$ and $\\delta b$ has a large component along $\\mathbf u_2$.`, `増幅率は $1/${n(dl / Math.hypot(2, 2 + dl), 4)} = ${n(amp, 1)}$ で、$\\kappa \\approx 4/\\delta = ${n(4 / dl, 0)}$ と同じ程度です。$b$ が $\\mathbf u_1$ に近く、$\\delta b$ が $\\mathbf u_2$ の方向に大きな成分をもつからです。`]],
        };
      }
      const a = r.int(1, 5), b = r.int(-4, 4), c = r.int(-4, 4), d = r.int(1, 6);
      const [s1, s2] = sv2(a, b, c, d);
      if (s2 < 1e-9) return { q: [`Is $${mat([[1, 2], [2, 4]])}$ invertible, and what is its condition number?`, `$${mat([[1, 2], [2, 4]])}$ は正則ですか。条件数はいくらですか。`], a: { type: 'choice', opts: [['Singular: $\\kappa = \\infty$', '特異：$\\kappa = \\infty$'], ['Invertible with $\\kappa = 5$', '正則で $\\kappa = 5$'], ['Invertible with $\\kappa = 2$', '正則で $\\kappa = 2$']], v: 0 }, hint: ['Look at the determinant.', '行列式を見てください。'], sol: [['$\\det = 4 - 4 = 0$, so $\\sigma_2 = 0$.', '$\\det = 4 - 4 = 0$ なので $\\sigma_2 = 0$ です。'], ['The matrix is singular and $\\kappa = \\infty$.', '行列は特異で、$\\kappa = \\infty$ です。']] };
      return {
        q: [`Find the singular values of $${mat([[a, b], [c, d]])}$ and its condition number $\\kappa_2$. Three decimals.`, `$${mat([[a, b], [c, d]])}$ の特異値と条件数 $\\kappa_2$ を求めてください。小数第 3 位まで答えてください。`],
        a: { type: 'tuple', v: [s1, s2, s1 / s2], labels: ['$\\sigma_1$', '$\\sigma_2$', '$\\kappa_2$'], tol: 6e-4 },
        hint: ['$\\sigma_1^2 + \\sigma_2^2$ is the sum of the squared entries and $\\sigma_1\\sigma_2 = |\\det A|$.', '$\\sigma_1^2 + \\sigma_2^2$ は成分の 2 乗和で、$\\sigma_1\\sigma_2 = |\\det A|$ です。'],
        sol: [[`$\\sigma_1^2 + \\sigma_2^2 = ${a * a + b * b + c * c + d * d}$ and $\\sigma_1\\sigma_2 = ${Math.abs(a * d - b * c)}$.`, `$\\sigma_1^2 + \\sigma_2^2 = ${a * a + b * b + c * c + d * d}$、$\\sigma_1\\sigma_2 = ${Math.abs(a * d - b * c)}$ です。`], [`So $\\sigma_1^2$ and $\\sigma_2^2$ are the roots of $s^2 - ${a * a + b * b + c * c + d * d}s + ${(a * d - b * c) ** 2} = 0$: $\\sigma_1 = ${n(s1, 4)}$, $\\sigma_2 = ${n(s2, 4)}$.`, `したがって $\\sigma_1^2$ と $\\sigma_2^2$ は $s^2 - ${a * a + b * b + c * c + d * d}s + ${(a * d - b * c) ** 2} = 0$ の根で、$\\sigma_1 = ${n(s1, 4)}$、$\\sigma_2 = ${n(s2, 4)}$ です。`], [`$\\kappa_2 = ${n(s1 / s2, 3)}$.`, `$\\kappa_2 = ${n(s1 / s2, 3)}$ です。`]],
      };
    },
  ];

  /* ---------------- nla-cg ---------------- */
  const stepsCG = (k, d) => Math.ceil(Math.log(2 * Math.pow(10, d)) / Math.log((Math.sqrt(k) + 1) / (Math.sqrt(k) - 1)));
  const stepsSD = (k, d) => Math.ceil(Math.log(Math.pow(10, d)) / Math.log((k + 1) / (k - 1)));
  Q['nla-cg'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const l1 = r.int(1, 4), l2 = r.int(5, 12), r1 = r.nz(-3, 3), r2 = r.nz(-3, 3), al = (r1 * r1 + r2 * r2) / (l1 * r1 * r1 + l2 * r2 * r2);
        return {
          q: [`Steepest descent on $f = \\tfrac12x^{\\mathsf T}Ax - b^{\\mathsf T}x$ with $A = \\operatorname{diag}(${l1}, ${l2})$ has residual $r_0 = (${r1}, ${r2})$. What step length $\\alpha_0$ minimizes $f$ along $r_0$? Four decimals.`, `$A = \\operatorname{diag}(${l1}, ${l2})$ の $f = \\tfrac12x^{\\mathsf T}Ax - b^{\\mathsf T}x$ に最急降下法を使うと、残差は $r_0 = (${r1}, ${r2})$ です。$r_0$ に沿って $f$ を最小にする歩幅 $\\alpha_0$ はいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: al, tol: 6e-5 },
          hint: ['$\\alpha = r^{\\mathsf T}r/r^{\\mathsf T}Ar$.', '$\\alpha = r^{\\mathsf T}r/r^{\\mathsf T}Ar$ です。'],
          sol: [[`$r^{\\mathsf T}r = ${r1 * r1 + r2 * r2}$ and $r^{\\mathsf T}Ar = ${l1}\\cdot${r1 * r1} + ${l2}\\cdot${r2 * r2} = ${l1 * r1 * r1 + l2 * r2 * r2}$.`, `$r^{\\mathsf T}r = ${r1 * r1 + r2 * r2}$、$r^{\\mathsf T}Ar = ${l1}\\cdot${r1 * r1} + ${l2}\\cdot${r2 * r2} = ${l1 * r1 * r1 + l2 * r2 * r2}$ です。`], [`$\\alpha_0 = ${n(al, 4)}$, between $1/\\lambda_{\\max}$ and $1/\\lambda_{\\min}$ as it must be.`, `$\\alpha_0 = ${n(al, 4)}$ で、当然ながら $1/\\lambda_{\\max}$ と $1/\\lambda_{\\min}$ の間にあります。`]],
        };
      }
      if (form === 1) {
        const k = r.pick([2, 3, 5, 10, 20, 100, 1000]), v = (k - 1) / (k + 1);
        return {
          q: [`For $\\kappa = ${k}$, what is the steepest descent factor $(\\kappa - 1)/(\\kappa + 1)$ by which the energy-norm error can shrink per step? Four decimals.`, `$\\kappa = ${k}$ のとき、エネルギーノルムの誤差が 1 ステップで縮む係数 $(\\kappa - 1)/(\\kappa + 1)$（最急降下法）はいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v, tol: 6e-5 },
          hint: ['Substitute directly.', 'そのまま代入します。'],
          sol: [[`$(${k} - 1)/(${k} + 1) = ${k - 1}/${k + 1}$.`, `$(${k} - 1)/(${k} + 1) = ${k - 1}/${k + 1}$ です。`], [`$= ${n(v, 4)}$; close to 1 for large $\\kappa$, which is why steepest descent stalls in long valleys.`, `$= ${n(v, 4)}$ で、$\\kappa$ が大きいと 1 に近くなります。細長い谷で最急降下法が停滞するのはそのためです。`]],
          ...([10, 100, 1000].includes(k) ? { set: { lk: Math.log10(k) } } : {}),
        };
      }
      const nn = r.int(3, 40), m = r.int(2, Math.min(nn, 9));
      return {
        q: [`An $${nn}\\times${nn}$ symmetric positive definite matrix has only $${m}$ distinct eigenvalues. In exact arithmetic, at most how many steps does conjugate gradients need?`, `$${nn}\\times${nn}$ の対称正定値行列の相異なる固有値は $${m}$ 個だけです。厳密な演算で、共役勾配法は高々何ステップ必要ですか。`],
        a: { type: 'int', v: m },
        hint: ['CG minimizes $\\|p(A)e_0\\|_A$ over polynomials with $p(0) = 1$.', '共役勾配法は $p(0) = 1$ の多項式について $\\|p(A)e_0\\|_A$ を最小化します。'],
        sol: [[`The polynomial $p(\\lambda) = \\prod_{i=1}^{${m}}(1 - \\lambda/\\lambda_i)$ has degree $${m}$, $p(0) = 1$, and vanishes at every eigenvalue.`, `多項式 $p(\\lambda) = \\prod_{i=1}^{${m}}(1 - \\lambda/\\lambda_i)$ は次数 $${m}$ で $p(0) = 1$、すべての固有値で 0 になります。`], [`So $p(A)e_0 = 0$ and the error is zero after $${m}$ steps, far fewer than $${nn}$: clustered eigenvalues are what make CG fast.`, `したがって $p(A)e_0 = 0$ で、$${m}$ ステップで誤差は 0 になります。$${nn}$ よりずっと少なく、固有値が集まっていることが共役勾配法を速くします。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.pick([10, 100, 1000, 400, 2500, 10000]), d = r.int(3, 10), s = stepsCG(k, d), q0 = (Math.sqrt(k) - 1) / (Math.sqrt(k) + 1);
        return {
          q: [`Using $\\|e_k\\|_A \\le 2\\bigl(\\tfrac{\\sqrt\\kappa-1}{\\sqrt\\kappa+1}\\bigr)^k\\|e_0\\|_A$ with $\\kappa = ${k}$, how many CG steps guarantee a reduction by $10^{-${d}}$?`, `$\\kappa = ${k}$ のとき $\\|e_k\\|_A \\le 2\\bigl(\\tfrac{\\sqrt\\kappa-1}{\\sqrt\\kappa+1}\\bigr)^k\\|e_0\\|_A$ を使うと、誤差を $10^{-${d}}$ 倍にするのを保証するには共役勾配法で何ステップ必要ですか。`],
          a: { type: 'int', v: s },
          hint: ['Solve $2q^k \\le 10^{-d}$ for the smallest integer $k$.', '$2q^k \\le 10^{-d}$ を満たす最小の整数 $k$ を求めます。'],
          sol: [[`$q = (\\sqrt{${k}} - 1)/(\\sqrt{${k}} + 1) = ${n(q0, 5)}$.`, `$q = (\\sqrt{${k}} - 1)/(\\sqrt{${k}} + 1) = ${n(q0, 5)}$ です。`], [`$k \\ge \\ln(2\\cdot10^{${d}})/\\ln(1/q) = ${n(Math.log(2 * Math.pow(10, d)) / Math.log(1 / q0), 2)}$, so $k = ${s}$.`, `$k \\ge \\ln(2\\cdot10^{${d}})/\\ln(1/q) = ${n(Math.log(2 * Math.pow(10, d)) / Math.log(1 / q0), 2)}$ なので、$k = ${s}$ です。`], [`That is about $\\tfrac12\\sqrt\\kappa\\ln(2\\cdot10^{${d}})$: the count grows with $\\sqrt\\kappa$.`, `これはおよそ $\\tfrac12\\sqrt\\kappa\\ln(2\\cdot10^{${d}})$ で、ステップ数は $\\sqrt\\kappa$ に比例して増えます。`]],
          ...([10, 100, 1000].includes(k) ? { set: { lk: Math.log10(k) } } : {}),
        };
      }
      if (form === 1) {
        const k = r.pick([10, 20, 50, 100, 1000]), d = r.int(2, 8), s = stepsSD(k, d), q0 = (k - 1) / (k + 1);
        return {
          q: [`Using $\\|e_k\\|_A \\le \\bigl(\\tfrac{\\kappa-1}{\\kappa+1}\\bigr)^k\\|e_0\\|_A$ with $\\kappa = ${k}$, how many steepest descent steps guarantee a reduction by $10^{-${d}}$?`, `$\\kappa = ${k}$ のとき $\\|e_k\\|_A \\le \\bigl(\\tfrac{\\kappa-1}{\\kappa+1}\\bigr)^k\\|e_0\\|_A$ を使うと、誤差を $10^{-${d}}$ 倍にするのを保証するには最急降下法で何ステップ必要ですか。`],
          a: { type: 'int', v: s },
          hint: ['Solve $q^k \\le 10^{-d}$ for the smallest integer $k$.', '$q^k \\le 10^{-d}$ を満たす最小の整数 $k$ を求めます。'],
          sol: [[`$q = ${k - 1}/${k + 1} = ${n(q0, 5)}$, and $\\ln(1/q) = ${n(Math.log(1 / q0), 5)}$.`, `$q = ${k - 1}/${k + 1} = ${n(q0, 5)}$、$\\ln(1/q) = ${n(Math.log(1 / q0), 5)}$ です。`], [`$k \\ge ${d}\\ln10/${n(Math.log(1 / q0), 5)} = ${n((d * Math.log(10)) / Math.log(1 / q0), 2)}$, so $k = ${s}$, roughly $\\tfrac12\\kappa\\ln10^{${d}}$ steps.`, `$k \\ge ${d}\\ln10/${n(Math.log(1 / q0), 5)} = ${n((d * Math.log(10)) / Math.log(1 / q0), 2)}$ なので $k = ${s}$ で、およそ $\\tfrac12\\kappa\\ln10^{${d}}$ ステップです。`]],
          ...([10, 100, 1000].includes(k) ? { set: { lk: Math.log10(k) } } : {}),
        };
      }
      const l1 = r.int(1, 3), l2 = r.int(4, 9), x0 = [r.nz(-3, 3), r.nz(-3, 3)], b = [r.int(-3, 3), r.int(-3, 3)];
      const r0 = [b[0] - l1 * x0[0], b[1] - l2 * x0[1]];
      if (r0[0] === 0 || r0[1] === 0) return { q: ['For $A = \\operatorname{diag}(1, 4)$, $b = (1, 4)$, $x_0 = (0, 0)$, what is $x_1$ after one CG step?', '$A = \\operatorname{diag}(1, 4)$、$b = (1, 4)$、$x_0 = (0, 0)$ のとき、共役勾配法 1 ステップ後の $x_1$ はいくらですか。'], a: { type: 'tuple', v: [17 / 65, 68 / 65], labels: ['$x_1$', '$x_2$'], tol: 6e-4 }, hint: ['$\\alpha_0 = r_0^{\\mathsf T}r_0/r_0^{\\mathsf T}Ar_0$.', '$\\alpha_0 = r_0^{\\mathsf T}r_0/r_0^{\\mathsf T}Ar_0$ です。'], sol: [['$r_0 = (1, 4)$, $\\alpha_0 = 17/65$.', '$r_0 = (1, 4)$、$\\alpha_0 = 17/65$ です。'], ['$x_1 = (17/65, 68/65)$.', '$x_1 = (17/65, 68/65)$ です。']] };
      const al = (r0[0] ** 2 + r0[1] ** 2) / (l1 * r0[0] ** 2 + l2 * r0[1] ** 2), x1 = [x0[0] + al * r0[0], x0[1] + al * r0[1]];
      return {
        q: [`$A = \\operatorname{diag}(${l1}, ${l2})$, $b = (${b.join(', ')})$, $x_0 = (${x0.join(', ')})$. Give $x_1$ after one conjugate gradient step, to three decimals.`, `$A = \\operatorname{diag}(${l1}, ${l2})$、$b = (${b.join(', ')})$、$x_0 = (${x0.join(', ')})$ です。共役勾配法 1 ステップ後の $x_1$ を小数第 3 位まで答えてください。`],
        a: { type: 'tuple', v: x1, labels: ['$x_{1,1}$', '$x_{1,2}$'], tol: 6e-4 },
        hint: ['The first CG step is a steepest descent step: $p_0 = r_0 = b - Ax_0$.', '共役勾配法の最初のステップは最急降下法のステップと同じで、$p_0 = r_0 = b - Ax_0$ です。'],
        sol: [[`$r_0 = (${r0.join(', ')})$, $\\alpha_0 = ${r0[0] ** 2 + r0[1] ** 2}/${l1 * r0[0] ** 2 + l2 * r0[1] ** 2} = ${n(al, 5)}$.`, `$r_0 = (${r0.join(', ')})$、$\\alpha_0 = ${r0[0] ** 2 + r0[1] ** 2}/${l1 * r0[0] ** 2 + l2 * r0[1] ** 2} = ${n(al, 5)}$ です。`], [`$x_1 = x_0 + \\alpha_0r_0 = (${n(x1[0], 3)}, ${n(x1[1], 3)})$; a second step along a direction conjugate to $r_0$ would land on the exact solution.`, `$x_1 = x_0 + \\alpha_0r_0 = (${n(x1[0], 3)}, ${n(x1[1], 3)})$ です。$r_0$ と共役な方向にもう 1 ステップ進むと、厳密解に到達します。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const l1 = r.int(1, 3), l2 = r.int(4, 9), r0 = [r.nz(-3, 3), r.nz(-3, 3)];
        const al = (r0[0] ** 2 + r0[1] ** 2) / (l1 * r0[0] ** 2 + l2 * r0[1] ** 2), r1 = [r0[0] - al * l1 * r0[0], r0[1] - al * l2 * r0[1]], be = (r1[0] ** 2 + r1[1] ** 2) / (r0[0] ** 2 + r0[1] ** 2);
        return {
          q: [`CG on $A = \\operatorname{diag}(${l1}, ${l2})$ starts with $r_0 = p_0 = (${r0.join(', ')})$. Find $\\beta_0 = r_1^{\\mathsf T}r_1/r_0^{\\mathsf T}r_0$, four decimals.`, `$A = \\operatorname{diag}(${l1}, ${l2})$ の共役勾配法が $r_0 = p_0 = (${r0.join(', ')})$ から始まります。$\\beta_0 = r_1^{\\mathsf T}r_1/r_0^{\\mathsf T}r_0$ を小数第 4 位まで求めてください。`],
          a: { type: 'num', v: be, tol: 6e-5 },
          hint: ['First $\\alpha_0 = r_0^{\\mathsf T}r_0/p_0^{\\mathsf T}Ap_0$, then $r_1 = r_0 - \\alpha_0Ap_0$.', 'まず $\\alpha_0 = r_0^{\\mathsf T}r_0/p_0^{\\mathsf T}Ap_0$、次に $r_1 = r_0 - \\alpha_0Ap_0$ です。'],
          sol: [[`$\\alpha_0 = ${n(al, 5)}$ and $r_1 = (${n(r1[0], 4)}, ${n(r1[1], 4)})$, which is orthogonal to $r_0$.`, `$\\alpha_0 = ${n(al, 5)}$、$r_1 = (${n(r1[0], 4)}, ${n(r1[1], 4)})$ で、$r_0$ と直交します。`], [`$\\beta_0 = ${n(r1[0] ** 2 + r1[1] ** 2, 4)}/${r0[0] ** 2 + r0[1] ** 2} = ${n(be, 4)}$. With $p_1 = r_1 + \\beta_0p_0$ one checks $p_1^{\\mathsf T}Ap_0 = 0$: the new direction is conjugate.`, `$\\beta_0 = ${n(r1[0] ** 2 + r1[1] ** 2, 4)}/${r0[0] ** 2 + r0[1] ** 2} = ${n(be, 4)}$ です。$p_1 = r_1 + \\beta_0p_0$ とすると $p_1^{\\mathsf T}Ap_0 = 0$ が確かめられ、新しい方向は共役になっています。`]],
        };
      }
      if (form === 1) {
        const d = r.int(3, 8), k = r.int(20, 120), qn = Math.pow(Math.pow(10, -d) / 2, 1 / k), kap = ((1 + qn) / (1 - qn)) ** 2;
        return {
          q: [`By the bound $2\\bigl(\\tfrac{\\sqrt\\kappa-1}{\\sqrt\\kappa+1}\\bigr)^k$, what is the largest $\\kappa$ for which $${k}$ CG steps guarantee a reduction by $10^{-${d}}$? Three significant figures.`, `上界 $2\\bigl(\\tfrac{\\sqrt\\kappa-1}{\\sqrt\\kappa+1}\\bigr)^k$ によると、共役勾配法 $${k}$ ステップで誤差を $10^{-${d}}$ 倍にするのが保証される最大の $\\kappa$ はいくらですか。有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: kap, rel: 0.006 },
          hint: ['Solve for $q = (\\sqrt\\kappa-1)/(\\sqrt\\kappa+1)$ first, then invert: $\\sqrt\\kappa = (1+q)/(1-q)$.', 'まず $q = (\\sqrt\\kappa-1)/(\\sqrt\\kappa+1)$ を求めてから逆に解きます。$\\sqrt\\kappa = (1+q)/(1-q)$ です。'],
          sol: [[`$q = (10^{-${d}}/2)^{1/${k}} = ${n(qn, 5)}$.`, `$q = (10^{-${d}}/2)^{1/${k}} = ${n(qn, 5)}$ です。`], [`$\\sqrt\\kappa = ${n((1 + qn) / (1 - qn), 4)}$, so $\\kappa \\approx ${n(kap, 1)}$. A preconditioner that brings $\\kappa$ below this keeps the solve within $${k}$ steps.`, `$\\sqrt\\kappa = ${n((1 + qn) / (1 - qn), 4)}$ なので $\\kappa \\approx ${n(kap, 1)}$ です。前処理で $\\kappa$ をこれより小さくすれば、$${k}$ ステップ以内で解けます。`]],
        };
      }
      return {
        q: ['For large $\\kappa$, the steepest descent rate is about $1 - 2/\\kappa$. Write the corresponding approximation to the conjugate gradient rate $(\\sqrt\\kappa-1)/(\\sqrt\\kappa+1)$ as a function of $k = \\kappa$.', '$\\kappa$ が大きいとき、最急降下法の係数はおよそ $1 - 2/\\kappa$ です。共役勾配法の係数 $(\\sqrt\\kappa-1)/(\\sqrt\\kappa+1)$ の対応する近似を、$k = \\kappa$ の関数として書いてください。'],
        a: { type: 'expr', v: '1 - 2/sqrt(k)', vars: ['k'], dom: { k: [1e6, 1e8] }, lhs: ['rate $\\approx$', '係数 $\\approx$'] },
        hint: ['Divide numerator and denominator by $\\sqrt\\kappa$ and expand to first order in $1/\\sqrt\\kappa$.', '分子と分母を $\\sqrt\\kappa$ で割り、$1/\\sqrt\\kappa$ について 1 次まで展開します。'],
        sol: [['$(1 - s)/(1 + s) = 1 - 2s + O(s^2)$ with $s = 1/\\sqrt\\kappa$.', '$s = 1/\\sqrt\\kappa$ として $(1 - s)/(1 + s) = 1 - 2s + O(s^2)$ です。'], ['So the rate is about $1 - 2/\\sqrt\\kappa$: the steps needed scale like $\\sqrt\\kappa/2$ per factor $e$, against $\\kappa/2$ for steepest descent.', 'したがって係数はおよそ $1 - 2/\\sqrt\\kappa$ です。誤差を $e$ 分の 1 にするステップ数は $\\sqrt\\kappa/2$ で、最急降下法では $\\kappa/2$ です。']],
        set: { lk: 3 },
      };
    },
  ];
})();
