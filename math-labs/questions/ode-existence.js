'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const PI = Math.PI;
  const fact = (k) => { let p = 1; for (let j = 2; j <= k; j++) p *= j; return p; };
  // a coefficient in front of a symbol, in TeX: 1 -> '', -1 -> '-', 3 -> '3'
  const cf = (a) => (a === 1 ? '' : a === -1 ? '-' : String(a));
  // signed term for sums: '+ 3t', '- t'
  const sg = (a, s) => (a < 0 ? `- ${cf(-a)}${s}` : `+ ${cf(a)}${s}`);
  const pc = (x) => (x < 0 ? `(${x})` : `${x}`);
  const sf = (a, d, s) => (a < 0 ? `- \\tfrac{${-a}}{${d}}${s}` : `+ \\tfrac{${a}}{${d}}${s}`);
  const onStep = (x, lo, hi, st) => x >= lo - 1e-9 && x <= hi + 1e-9 && Math.abs(x / st - Math.round(x / st)) < 1e-9;

  /* ---------------- oe-picard ---------------- */
  Q['oe-picard'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.pick([-3, -2, -1, 1, 2, 3]), c = r.pick([0.5, 1, 1.5, 2, 3, -1, -0.5]);
        return {
          q: [`Picard iteration for $y' = ${cf(a)}y$, $y(0) = ${c}$ starts from the constant $\\varphi_0(t) = ${c}$. Find the first iterate $\\varphi_1(t) = ${c} + \\int_0^t f(s, \\varphi_0(s))\\,ds$.`, `$y' = ${cf(a)}y$、$y(0) = ${c}$ のピカール反復は定数 $\\varphi_0(t) = ${c}$ から始めます。最初の反復 $\\varphi_1(t) = ${c} + \\int_0^t f(s, \\varphi_0(s))\\,ds$ を求めてください。`],
          a: { type: 'expr', v: `${c}*(1+(${a})*t)`, vars: ['t'], lhs: ['$\\varphi_1(t) =$', '$\\varphi_1(t) =$'] },
          hint: ['Put the constant $\\varphi_0$ into $f$ and integrate a constant.', '定数 $\\varphi_0$ を $f$ に代入し、定数を積分します。'],
          sol: [[`$f(s, \\varphi_0(s)) = ${a}\\cdot ${pc(c)} = ${n(a * c, 4)}$, a constant.`, `$f(s, \\varphi_0(s)) = ${a}\\cdot ${pc(c)} = ${n(a * c, 4)}$ で、定数です。`], [`So $\\varphi_1(t) = ${c} + ${n(a * c, 4)}\\,t$: the tangent line of the solution $${c}e^{${cf(a)}t}$ at $t = 0$.`, `したがって $\\varphi_1(t) = ${c} + ${n(a * c, 4)}\\,t$ で、これは解 $${c}e^{${cf(a)}t}$ の $t = 0$ での接線です。`]],
          ...(a === 1 && Math.abs(c) <= 1.5 ? { set: { mode: 0, y0: c, n: 1 } } : {}),
        };
      }
      if (form === 1) {
        const c = r.pick([0.5, 1, 1.5, -1]), T = r.pick([0.5, 1, 1.5, 2]), k = r.int(2, 4);
        let v = 0; for (let j = 0; j <= k; j++) v += T ** j / fact(j);
        v *= c;
        return {
          q: [`For $y' = y$, $y(0) = ${c}$, the Picard iterates are $\\varphi_k(t) = ${c}\\sum_{j=0}^{k} t^j/j!$. What is $\\varphi_{${k}}(${T})$? Give four decimals.`, `$y' = y$、$y(0) = ${c}$ のピカール反復は $\\varphi_k(t) = ${c}\\sum_{j=0}^{k} t^j/j!$ です。$\\varphi_{${k}}(${T})$ はいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.00006 },
          hint: ['Add the terms $t^j/j!$ for $j = 0, \\dots, k$ and multiply by $y_0$.', '$j = 0, \\dots, k$ の項 $t^j/j!$ を足して $y_0$ を掛けます。'],
          sol: [[`$\\varphi_{${k}}(${T}) = ${c}\\left(${Array.from({ length: k + 1 }, (_, j) => n(T ** j / fact(j), 5)).join(' + ')}\\right) = ${n(v, 4)}$.`, `$\\varphi_{${k}}(${T}) = ${c}\\left(${Array.from({ length: k + 1 }, (_, j) => n(T ** j / fact(j), 5)).join(' + ')}\\right) = ${n(v, 4)}$ です。`], [`The solution is $${c}e^{${T}} = ${n(c * Math.exp(T), 4)}$; the gap $${n(Math.abs(c * Math.exp(T) - v), 4)}$ is the tail of the exponential series, and it shrinks like $T^{k+1}/(k+1)!$.`, `解は $${c}e^{${T}} = ${n(c * Math.exp(T), 4)}$ で、差 $${n(Math.abs(c * Math.exp(T) - v), 4)}$ は指数関数の級数の残りです。これは $T^{k+1}/(k+1)!$ のように小さくなります。`]],
          set: { mode: 0, y0: c, T, n: k },
        };
      }
      const k = r.int(0, 2), a = r.pick([2, 3, 4, 5]), T = r.pick([0.5, 1, 1.5, 2]);
      const cases = [
        [`f(t, y) = ${a}\\sin y + \\cos t`, a, `$|\\partial f/\\partial y| = ${a}|\\cos y| \\le ${a}$, with equality at $y = 0$.`, `$|\\partial f/\\partial y| = ${a}|\\cos y| \\le ${a}$ で、$y = 0$ で等号が成り立ちます。`],
        [`f(t, y) = ${a}ty`, a * T, `$|\\partial f/\\partial y| = ${a}|t| \\le ${a}\\cdot ${T} = ${n(a * T, 3)}$ on $[0, ${T}]$.`, `$[0, ${T}]$ では $|\\partial f/\\partial y| = ${a}|t| \\le ${a}\\cdot ${T} = ${n(a * T, 3)}$ です。`],
        [`f(t, y) = t^2 - ${a}y`, a, `$|\\partial f/\\partial y| = ${a}$ everywhere.`, `いたるところで $|\\partial f/\\partial y| = ${a}$ です。`],
      ][k];
      return {
        q: [`What is the smallest Lipschitz constant $L$ in $y$ of $${cases[0]}$ on the strip $[0, ${T}] \\times \\mathbb{R}$?`, `帯状領域 $[0, ${T}] \\times \\mathbb{R}$ での $${cases[0]}$ の $y$ についての最小のリプシッツ定数 $L$ はいくらですか。`],
        a: { type: 'num', v: cases[1] },
        hint: ['For a $C^1$ function the best constant is $\\sup|\\partial f/\\partial y|$ (mean value theorem).', '$C^1$ 級の関数では、最良の定数は $\\sup|\\partial f/\\partial y|$ です（平均値の定理）。'],
        sol: [[cases[2], cases[3]], [`By the mean value theorem $|f(t, y) - f(t, z)| \\le L|y - z|$ with $L = ${n(cases[1], 3)}$, and no smaller constant works, so this $L$ is what enters the Picard–Lindelöf estimates.`, `平均値の定理により $L = ${n(cases[1], 3)}$ として $|f(t, y) - f(t, z)| \\le L|y - z|$ が成り立ち、これより小さい定数では成り立ちません。この $L$ がピカール・リンデレフの評価に入ります。`]],
        ...(k === 1 && a === 2 ? { set: { mode: 1, T } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const a = r.pick([-2, -1, 1, 2, 3]), c = r.pick([1, 2, -1, 0.5]);
        return {
          q: [`For $y' = ${cf(a)}y$, $y(0) = ${c}$, find the second Picard iterate $\\varphi_2(t)$.`, `$y' = ${cf(a)}y$、$y(0) = ${c}$ について、2 回目のピカール反復 $\\varphi_2(t)$ を求めてください。`],
          a: { type: 'expr', v: `${c}*(1+(${a})*t+(${a * a})*t^2/2)`, vars: ['t'], lhs: ['$\\varphi_2(t) =$', '$\\varphi_2(t) =$'] },
          hint: ['First find $\\varphi_1 = y_0(1 + at)$, then integrate $a\\varphi_1$.', 'まず $\\varphi_1 = y_0(1 + at)$ を求め、次に $a\\varphi_1$ を積分します。'],
          sol: [[`$\\varphi_1(t) = ${c} + \\int_0^t ${a}\\cdot ${pc(c)}\\,ds = ${c}(1 ${sg(a, 't')})$.`, `$\\varphi_1(t) = ${c} + \\int_0^t ${a}\\cdot ${pc(c)}\\,ds = ${c}(1 ${sg(a, 't')})$ です。`], [`$\\varphi_2(t) = ${c} + \\int_0^t ${a}\\cdot ${pc(c)}(1 ${sg(a, 's')})\\,ds = ${c}\\left(1 ${sg(a, 't')} + \\tfrac{${a * a}}{2}t^2\\right)$.`, `$\\varphi_2(t) = ${c} + \\int_0^t ${a}\\cdot ${pc(c)}(1 ${sg(a, 's')})\\,ds = ${c}\\left(1 ${sg(a, 't')} + \\tfrac{${a * a}}{2}t^2\\right)$ です。`], [`Each iteration adds the next Taylor term of $${c}e^{${cf(a)}t}$.`, `反復のたびに $${c}e^{${cf(a)}t}$ のテイラー展開の次の項が加わります。`]],
          ...(a === 1 && Math.abs(c) <= 1.5 ? { set: { mode: 0, y0: c, n: 2 } } : {}),
        };
      }
      if (form === 1) {
        const a = r.pick([-2, -1, 1, 2, 4]), c = r.pick([1, 2, -1, 0.5]);
        return {
          q: [`For $y' = ${cf(a)}ty$, $y(0) = ${c}$, find the second Picard iterate $\\varphi_2(t)$.`, `$y' = ${cf(a)}ty$、$y(0) = ${c}$ について、2 回目のピカール反復 $\\varphi_2(t)$ を求めてください。`],
          a: { type: 'expr', v: `${c}*(1+(${a})*t^2/2+(${a * a})*t^4/8)`, vars: ['t'], lhs: ['$\\varphi_2(t) =$', '$\\varphi_2(t) =$'] },
          hint: ['$\\int_0^t s\\,ds = t^2/2$ and $\\int_0^t s^3\\,ds = t^4/4$.', '$\\int_0^t s\\,ds = t^2/2$、$\\int_0^t s^3\\,ds = t^4/4$ です。'],
          sol: [[`$\\varphi_1(t) = ${c} + \\int_0^t ${cf(a)}s\\cdot ${pc(c)}\\,ds = ${c}\\left(1 ${sf(a, 2, 't^2')}\\right)$.`, `$\\varphi_1(t) = ${c} + \\int_0^t ${cf(a)}s\\cdot ${pc(c)}\\,ds = ${c}\\left(1 ${sf(a, 2, 't^2')}\\right)$ です。`], [`$\\varphi_2(t) = ${c} + \\int_0^t ${cf(a)}s\\cdot ${pc(c)}\\left(1 ${sf(a, 2, 's^2')}\\right)ds = ${c}\\left(1 ${sf(a, 2, 't^2')} + \\tfrac{${a * a}}{8}t^4\\right)$.`, `$\\varphi_2(t) = ${c} + \\int_0^t ${cf(a)}s\\cdot ${pc(c)}\\left(1 ${sf(a, 2, 's^2')}\\right)ds = ${c}\\left(1 ${sf(a, 2, 't^2')} + \\tfrac{${a * a}}{8}t^4\\right)$ です。`], [`These are the first terms of $${c}e^{${a}t^2/2}$, the exact solution.`, `これは厳密解 $${c}e^{${a}t^2/2}$ の最初の項です。`]],
          ...(a === -2 && Math.abs(c) <= 1.5 ? { set: { mode: 1, y0: c, n: 2 } } : {}),
        };
      }
      if (form === 2) {
        const T = r.pick([0.5, 1, 1.5, 2, 2.5, 3]), k = r.int(2, 6), v = T ** (k + 1) / fact(k);
        return {
          q: [`For $y' = y$, $y(0) = 1$ on $[0, ${T}]$ we have $L = 1$ and $d_0 = \\|\\varphi_1 - \\varphi_0\\|_\\infty = ${T}$. What upper bound does $d_k \\le d_0 (LT)^k/k!$ give for $d_{${k}} = \\|\\varphi_{${k + 1}} - \\varphi_{${k}}\\|_\\infty$? Four significant figures.`, `$[0, ${T}]$ 上の $y' = y$、$y(0) = 1$ では $L = 1$、$d_0 = \\|\\varphi_1 - \\varphi_0\\|_\\infty = ${T}$ です。$d_k \\le d_0 (LT)^k/k!$ は $d_{${k}} = \\|\\varphi_{${k + 1}} - \\varphi_{${k}}\\|_\\infty$ にどんな上界を与えますか。有効数字 4 桁で答えてください。`],
          a: { type: 'num', v, rel: 0.0005 },
          hint: ['Substitute $d_0 = T$ and $LT = T$.', '$d_0 = T$、$LT = T$ を代入します。'],
          sol: [[`$d_{${k}} \\le ${T}\\cdot ${T}^{${k}}/${k}! = ${T}^{${k + 1}}/${fact(k)} = ${n(v, 5)}$.`, `$d_{${k}} \\le ${T}\\cdot ${T}^{${k}}/${k}! = ${T}^{${k + 1}}/${fact(k)} = ${n(v, 5)}$ です。`], [`The true step is $${T}^{${k + 1}}/${k + 1}! = ${n(T ** (k + 1) / fact(k + 1), 5)}$, smaller by the factor $${k + 1}$: the bound is honest but not sharp, and the factorial guarantees convergence whatever $T$ is.`, `実際のステップは $${T}^{${k + 1}}/${k + 1}! = ${n(T ** (k + 1) / fact(k + 1), 5)}$ で、$${k + 1}$ 倍小さくなります。上界は正しいものの最良ではなく、階乗のおかげで $T$ がいくらでも収束が保証されます。`]],
          set: { mode: 0, y0: 1, T, n: k },
        };
      }
      const k = r.int(0, 1), a = r.pick([2, 3, 4, 5, 8]);
      const v = k === 0 ? 1 / a : 1 / Math.sqrt(a);
      return {
        q: [k === 0 ? `For $y' = ${a}y + \\sin t$, the Picard map on $C[0, T]$ with the sup norm has contraction constant $LT$. Up to which $T$ is it a contraction, that is, what is $\\sup\\{T : LT < 1\\}$?` : `For $y' = ${a}ty$ on $[0, T]$, the best Lipschitz constant is $L = ${a}T$. Up to which $T$ is the Picard map a contraction in the sup norm, that is, what is $\\sup\\{T : LT < 1\\}$?`, k === 0 ? `$y' = ${a}y + \\sin t$ について、上限ノルムをもつ $C[0, T]$ 上のピカール写像の縮小定数は $LT$ です。$T$ がいくつまでなら縮小写像ですか。つまり $\\sup\\{T : LT < 1\\}$ はいくらですか。` : `$[0, T]$ 上の $y' = ${a}ty$ では、最良のリプシッツ定数は $L = ${a}T$ です。$T$ がいくつまでならピカール写像は上限ノルムで縮小写像ですか。つまり $\\sup\\{T : LT < 1\\}$ はいくらですか。`],
        a: { type: 'num', v, show: k === 0 ? `\\tfrac{1}{${a}}` : `\\tfrac{1}{\\sqrt{${a}}}` },
        hint: ['Write $LT$ as a function of $T$ and solve $LT = 1$.', '$LT$ を $T$ の関数として書き、$LT = 1$ を解きます。'],
        sol: [[k === 0 ? `Here $L = ${a}$, so $LT = ${a}T < 1$ exactly when $T < 1/${a}$.` : `Here $LT = ${a}T^2 < 1$ exactly when $T < 1/\\sqrt{${a}}$.`, k === 0 ? `ここでは $L = ${a}$ なので、$LT = ${a}T < 1$ となるのはちょうど $T < 1/${a}$ のときです。` : `ここでは $LT = ${a}T^2$ で、これが 1 より小さいのはちょうど $T < 1/\\sqrt{${a}}$ のときです。`], [`So $T = ${n(v, 4)}$ is the limit for Banach's theorem in the sup norm; longer intervals are reached by iterating the map or by the weighted norm $\\sup e^{-\\lambda t}|u(t)|$, so this is not a limit on existence.`, `したがって上限ノルムでバナッハの定理が使えるのは $T = ${n(v, 4)}$ までです。それより長い区間には、写像の合成や重みつきノルム $\\sup e^{-\\lambda t}|u(t)|$ で届くので、これは存在の限界ではありません。`]],
        ...(k === 1 && a === 2 ? { set: { mode: 1, T: 0.7 } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const a = r.pick([-2, -1, 1, 2]), c = r.pick([1, 2, -1]);
        return {
          q: [`For $y' = ${cf(a)}ty$, $y(0) = ${c}$, find the third Picard iterate $\\varphi_3(t)$.`, `$y' = ${cf(a)}ty$、$y(0) = ${c}$ について、3 回目のピカール反復 $\\varphi_3(t)$ を求めてください。`],
          a: { type: 'expr', v: `${c}*(1+(${a})*t^2/2+(${a * a})*t^4/8+(${a ** 3})*t^6/48)`, vars: ['t'], lhs: ['$\\varphi_3(t) =$', '$\\varphi_3(t) =$'] },
          hint: ['Each iteration multiplies the newest term $c_j t^{2j}$ by $as$ and integrates: it becomes $\\frac{a c_j}{2j + 2}t^{2j+2}$.', '反復のたびに最新の項 $c_j t^{2j}$ に $as$ を掛けて積分すると $\\frac{a c_j}{2j + 2}t^{2j+2}$ になります。'],
          sol: [[`$\\varphi_1 = ${c}\\left(1 ${sf(a, 2, 't^2')}\\right)$ and $\\varphi_2 = ${c}\\left(1 ${sf(a, 2, 't^2')} + \\tfrac{${a * a}}{8}t^4\\right)$.`, `$\\varphi_1 = ${c}\\left(1 ${sf(a, 2, 't^2')}\\right)$、$\\varphi_2 = ${c}\\left(1 ${sf(a, 2, 't^2')} + \\tfrac{${a * a}}{8}t^4\\right)$ です。`], [`The new term is $\\int_0^t ${cf(a)}s\\cdot ${pc(c)}\\tfrac{${a * a}}{8}s^4\\,ds = ${pc(c)}\\cdot\\tfrac{${a ** 3}}{48}t^6$.`, `新しい項は $\\int_0^t ${cf(a)}s\\cdot ${pc(c)}\\tfrac{${a * a}}{8}s^4\\,ds = ${pc(c)}\\cdot\\tfrac{${a ** 3}}{48}t^6$ です。`], [`In general $\\varphi_k = ${c}\\sum_{j \\le k} (${a}t^2/2)^j/j!$, the partial sums of $${c}e^{${a}t^2/2}$.`, `一般に $\\varphi_k = ${c}\\sum_{j \\le k} (${a}t^2/2)^j/j!$ で、$${c}e^{${a}t^2/2}$ の部分和です。`]],
        };
      }
      if (form === 1) {
        const LT = r.pick([1, 2, 3, 4, 6]), m = r.pick([3, 4, 6, 8]);
        let k = 0, b = 1; while (b >= 10 ** -m) { k += 1; b *= LT / k; }
        return {
          q: [`The Picard steps obey $d_k \\le d_0 (LT)^k/k!$. With $d_0 = 1$ and $LT = ${LT}$, what is the smallest $k$ for which this bound is below $10^{-${m}}$?`, `ピカール反復のステップは $d_k \\le d_0 (LT)^k/k!$ を満たします。$d_0 = 1$、$LT = ${LT}$ のとき、この上界が $10^{-${m}}$ を下回る最小の $k$ はいくつですか。`],
          a: { type: 'int', v: k },
          hint: ['Compute $(LT)^k/k!$ recursively: each step multiplies by $LT/k$.', '$(LT)^k/k!$ を順に計算します。各段階で $LT/k$ を掛けます。'],
          sol: [[`The bound for $k - 1$ is $${n(b * k / LT, 6)}$ and multiplying by $${LT}/${k}$ gives $${n(b, 6)}$, the first value below $10^{-${m}}$.`, `$k - 1$ での上界は $${n(b * k / LT, 6)}$ で、$${LT}/${k}$ を掛けると $${n(b, 6)}$ となり、初めて $10^{-${m}}$ を下回ります。`], [`So $k = ${k}$. ${LT > 1 ? `The bound first grows while $k < ${LT}$, then the factorial takes over: this is why Picard iteration converges on intervals where the map is not a contraction.` : 'Here the map is not quite a contraction, yet the bound falls from the start.'}`, `したがって $k = ${k}$ です。${LT > 1 ? `上界は $k < ${LT}$ の間は大きくなり、その後で階乗が勝ちます。写像が縮小写像でない区間でもピカール反復が収束するのはこのためです。` : 'ここでは写像はぎりぎり縮小写像ではありませんが、上界は最初から減ります。'}`]],
        };
      }
      if (form === 2) {
        const y0 = r.pick([1, 2, 0.5]), a = r.pick([0.1, 0.2, 0.5, 1]), b = r.pick([0.5, 1, 2]);
        const M = (y0 + b) ** 2, h = Math.min(a, b / M);
        return {
          q: [`Picard–Lindelöf for $y' = y^2$, $y(0) = ${y0}$ on the rectangle $|t| \\le ${a}$, $|y - ${y0}| \\le ${b}$: with $M = \\max|f|$ there, the solution is guaranteed on $|t| \\le h = \\min(a, b/M)$. What is $h$? Four decimals.`, `長方形 $|t| \\le ${a}$、$|y - ${y0}| \\le ${b}$ での $y' = y^2$、$y(0) = ${y0}$ にピカール・リンデレフの定理を使います。そこでの $M = \\max|f|$ を用いると、解は $|t| \\le h = \\min(a, b/M)$ で保証されます。$h$ はいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: h, tol: 0.00006 },
          hint: ['On the rectangle $|y| \\le y_0 + b$, so $M = (y_0 + b)^2$.', '長方形の上では $|y| \\le y_0 + b$ なので $M = (y_0 + b)^2$ です。'],
          sol: [[`$M = (${y0} + ${b})^2 = ${n(M, 4)}$ and $b/M = ${n(b / M, 4)}$.`, `$M = (${y0} + ${b})^2 = ${n(M, 4)}$、$b/M = ${n(b / M, 4)}$ です。`], [`So $h = \\min(${a}, ${n(b / M, 4)}) = ${n(h, 4)}$. ${b / M < a ? 'The height of the box, not its width, limits the interval: a fast solution could leave through the top.' : 'Here the width of the box is the limit.'} The true solution $${y0}/(1 - ${y0}t)$ lives until $t = ${n(1 / y0, 4)}$.`, `したがって $h = \\min(${a}, ${n(b / M, 4)}) = ${n(h, 4)}$ です。${b / M < a ? '区間を制限しているのは長方形の幅ではなく高さです。速い解は上から出ていくかもしれないからです。' : 'ここでは長方形の幅が制限になっています。'}実際の解 $${y0}/(1 - ${y0}t)$ は $t = ${n(1 / y0, 4)}$ まで生きます。`]],
        };
      }
      const Lc = r.pick([1, 2, 3, 5]), q = r.pick([0.5, 0.25, 0.1]), lam = Lc / q;
      return {
        q: [`In the weighted norm $\\|u\\|_\\lambda = \\sup_{t \\ge 0} e^{-\\lambda t}|u(t)|$ the Picard map for a field with Lipschitz constant $L = ${Lc}$ has contraction constant $L/\\lambda$. Which $\\lambda$ makes that constant $${q}$?`, `重みつきノルム $\\|u\\|_\\lambda = \\sup_{t \\ge 0} e^{-\\lambda t}|u(t)|$ では、リプシッツ定数 $L = ${Lc}$ のベクトル場に対するピカール写像の縮小定数は $L/\\lambda$ です。この定数を $${q}$ にする $\\lambda$ はいくらですか。`],
        a: { type: 'num', v: lam },
        hint: ['Estimate $|P\\varphi - P\\psi|(t) \\le L\\int_0^t e^{\\lambda s}\\,ds\\,\\|\\varphi - \\psi\\|_\\lambda$.', '$|P\\varphi - P\\psi|(t) \\le L\\int_0^t e^{\\lambda s}\\,ds\\,\\|\\varphi - \\psi\\|_\\lambda$ と評価します。'],
        sol: [['$L\\int_0^t e^{\\lambda s}\\,ds \\le (L/\\lambda)e^{\\lambda t}$, so multiplying by $e^{-\\lambda t}$ gives $\\|P\\varphi - P\\psi\\|_\\lambda \\le (L/\\lambda)\\|\\varphi - \\psi\\|_\\lambda$.', '$L\\int_0^t e^{\\lambda s}\\,ds \\le (L/\\lambda)e^{\\lambda t}$ なので、$e^{-\\lambda t}$ を掛けて $\\|P\\varphi - P\\psi\\|_\\lambda \\le (L/\\lambda)\\|\\varphi - \\psi\\|_\\lambda$ を得ます。'], [`$${Lc}/\\lambda = ${q}$ gives $\\lambda = ${n(lam, 4)}$. The norm is equivalent to the sup norm on every bounded interval, so Banach's theorem gives one solution on the whole interval in a single step.`, `$${Lc}/\\lambda = ${q}$ から $\\lambda = ${n(lam, 4)}$ です。このノルムはどの有界区間でも上限ノルムと同値なので、バナッハの定理から一度に区間全体で解がただ一つ得られます。`]],
      };
    },
  ];

  /* ---------------- oe-nonunique ---------------- */
  // y' = |y|^alpha: k = 1 - alpha, the solution leaving 0 at c is (k(t - c))^{1/k}
  const leave = (al, s) => Math.pow((1 - al) * s, 1 / (1 - al));
  Q['oe-nonunique'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const c = r.pick([0, 0.5, 1, 1.5, -1]), d = r.pick([1, 1.2, 1.5, 2]), t = c + d, v = (d * d) / 4;
        return {
          q: [`The function that is $0$ for $t \\le ${c}$ and $(t - ${c})^2/4$ for $t \\ge ${c}$ solves $y' = \\sqrt{|y|}$. What is $y(${n(t, 2)})$?`, `$t \\le ${c}$ で $0$、$t \\ge ${c}$ で $(t - ${c})^2/4$ となる関数は $y' = \\sqrt{|y|}$ の解です。$y(${n(t, 2)})$ はいくらですか。`],
          a: { type: 'num', v },
          hint: ['Substitute: only the time since leaving the axis matters.', '代入します。効くのは軸を離れてからの時間だけです。'],
          sol: [[`$y(${n(t, 2)}) = (${n(t, 2)} - ${c})^2/4 = ${n(d, 2)}^2/4 = ${n(v, 4)}$.`, `$y(${n(t, 2)}) = (${n(t, 2)} - ${c})^2/4 = ${n(d, 2)}^2/4 = ${n(v, 4)}$ です。`], [`Check: $y' = (t - ${c})/2 = \\sqrt{y}$. Since $c$ was arbitrary, the zero solution and all these curves are different solutions with the same value $0$ before time $${c}$.`, `確認すると $y' = (t - ${c})/2 = \\sqrt{y}$ です。$c$ は任意だったので、零解とこれらの曲線はすべて、時刻 $${c}$ より前に同じ値 $0$ をもつ異なる解です。`]],
          set: { alpha: 0.5, t0: c > 0 ? 0 : c, y0: 0, c },
        };
      }
      if (form === 1) {
        const al = r.pick([0.25, 0.5, 0.75, 1, 1.5, 2, 0.9]), yes = al >= 1;
        return {
          q: [`Is $f(y) = |y|^{${al}}$ Lipschitz on a neighborhood of $y = 0$?`, `$f(y) = |y|^{${al}}$ は $y = 0$ の近傍でリプシッツ連続ですか。`],
          a: { type: 'choice', opts: [['Yes', 'はい'], ['No', 'いいえ']], v: yes ? 0 : 1, fixed: true },
          hint: ['Look at the difference quotient $|f(y) - f(0)|/|y| = |y|^{\\alpha - 1}$ as $y \\to 0$.', '$y \\to 0$ での差分商 $|f(y) - f(0)|/|y| = |y|^{\\alpha - 1}$ を見ます。'],
          sol: [[`The quotient is $|y|^{${n(al - 1, 2)}}$, which ${yes ? 'stays bounded' : 'tends to infinity'} as $y \\to 0$.`, `差分商は $|y|^{${n(al - 1, 2)}}$ で、$y \\to 0$ で${yes ? '有界にとどまります' : '無限大に発散します'}。`], [yes ? 'So $f$ is Lipschitz near $0$ (for $\\alpha > 1$ even $C^1$ with $f\'(0) = 0$), and solutions are unique.' : 'So no Lipschitz constant works at $0$; $f$ is still continuous, so Peano gives existence, but uniqueness is lost.', yes ? 'したがって $f$ は $0$ の近くでリプシッツ連続で（$\\alpha > 1$ なら $f\'(0) = 0$ の $C^1$ 級でもあります）、解は一意です。' : 'したがって $0$ ではどんなリプシッツ定数も使えません。$f$ は連続なのでペアノの定理で解は存在しますが、一意性は失われます。']],
          ...(al <= 1.5 ? { set: { alpha: al } } : {}),
        };
      }
      const al = r.pick([0.25, 0.5, 0.75]), j = r.int(2, 6), v = Math.pow(10, j * (1 - al));
      return {
        q: [`For $f(y) = |y|^{${al}}$, what is the difference quotient $|f(y) - f(0)|/|y|$ at $y = 10^{-${j}}$?`, `$f(y) = |y|^{${al}}$ について、$y = 10^{-${j}}$ での差分商 $|f(y) - f(0)|/|y|$ はいくらですか。`],
        a: { type: 'num', v, rel: 0.005 },
        hint: ['$|y|^{\\alpha}/|y| = |y|^{\\alpha - 1}$.', '$|y|^{\\alpha}/|y| = |y|^{\\alpha - 1}$ です。'],
        sol: [[`$(10^{-${j}})^{${al} - 1} = 10^{${n(j * (1 - al), 2)}} = ${n(v, 4)}$.`, `$(10^{-${j}})^{${al} - 1} = 10^{${n(j * (1 - al), 2)}} = ${n(v, 4)}$ です。`], ['It grows without bound as $y \\to 0$, so no single Lipschitz constant serves near $0$.', '$y \\to 0$ で限りなく大きくなるので、$0$ の近くで使える一つのリプシッツ定数はありません。']],
        set: { alpha: al },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const al = r.pick([0.25, 0.5, 0.75, 0.5]), y1 = r.pick([0.25, 0.5, 1, 1.5, 2, 4]), v = Math.pow(y1, 1 - al) / (1 - al);
        return {
          q: [`A solution of $y' = |y|^{${al}}$ leaves $0$ at time $0$. How long does it take to reach $y = ${y1}$? Four significant figures.`, `$y' = |y|^{${al}}$ の解が時刻 $0$ に $0$ を離れます。$y = ${y1}$ に達するまでどれだけ時間がかかりますか。有効数字 4 桁で答えてください。`],
          a: { type: 'num', v, rel: 0.0005 },
          hint: ['Separate variables: $dt = dy/y^{\\alpha}$.', '変数分離します：$dt = dy/y^{\\alpha}$。'],
          sol: [[`$t = \\int_0^{${y1}} y^{-${al}}\\,dy = \\dfrac{${y1}^{${n(1 - al, 2)}}}{${n(1 - al, 2)}}$.`, `$t = \\int_0^{${y1}} y^{-${al}}\\,dy = \\dfrac{${y1}^{${n(1 - al, 2)}}}{${n(1 - al, 2)}}$ です。`], [`That is $${n(v, 4)}$: a finite time, which is exactly why the solution can leave the axis at all (Osgood's test).`, `これは $${n(v, 4)}$ で、有限の時間です。だからこそ解は軸を離れることができます（オズグッドの判定法）。`]],
          ...(y1 <= 1.5 ? { set: { alpha: al, t0: 0, y0: y1 } } : {}),
        };
      }
      if (form === 1) {
        const al = r.pick([0.5, 0.75, 0.25]), t0 = r.pick([0, 0.5, 1, 2]), y0 = r.pick([0.25, 0.5, 1, 1.5]);
        const b = t0 - Math.pow(y0, 1 - al) / (1 - al);
        return {
          q: [`The solution of $y' = |y|^{${al}}$ with $y(${t0}) = ${y0}$ is positive for $t$ near $${t0}$. Going back in time, at which moment $b$ does it reach $y = 0$ (the latest time it could have left the axis)?`, `$y(${t0}) = ${y0}$ を満たす $y' = |y|^{${al}}$ の解は $${t0}$ の近くで正です。時間をさかのぼると、どの時刻 $b$ に $y = 0$ に達しますか（軸を離れることができた最も遅い時刻です）。`],
          a: { type: 'num', v: b, tol: 0.0006 },
          hint: ['The climb from $0$ to $y_0$ takes $y_0^{1 - \\alpha}/(1 - \\alpha)$.', '$0$ から $y_0$ までの上昇には $y_0^{1 - \\alpha}/(1 - \\alpha)$ かかります。'],
          sol: [[`The climb takes $${y0}^{${n(1 - al, 2)}}/${n(1 - al, 2)} = ${n(t0 - b, 4)}$.`, `上昇には $${y0}^{${n(1 - al, 2)}}/${n(1 - al, 2)} = ${n(t0 - b, 4)}$ かかります。`], [`So $b = ${t0} - ${n(t0 - b, 4)} = ${n(b, 4)}$. Before $b$ the solution may rest at $0$ for any time or come up from below: the past is not determined, the future is.`, `したがって $b = ${t0} - ${n(t0 - b, 4)} = ${n(b, 4)}$ です。$b$ より前は、解は $0$ に好きなだけとどまっても、下から上がってきてもかまいません。未来は決まりますが、過去は決まりません。`]],
          set: { alpha: al, t0, y0 },
        };
      }
      const al = r.pick([0.5, 0.75, 0.25, 0.6]), s = r.pick([1, 1.5, 2, 2.5, 3]), v = leave(al, s);
      return {
        q: [`The solution of $y' = |y|^{${al}}$ that leaves $0$ at $t = 0$ is $y = ((1 - \\alpha)t)^{1/(1 - \\alpha)}$. What is its value at $t = ${s}$? Four significant figures.`, `$t = 0$ に $0$ を離れる $y' = |y|^{${al}}$ の解は $y = ((1 - \\alpha)t)^{1/(1 - \\alpha)}$ です。$t = ${s}$ での値はいくらですか。有効数字 4 桁で答えてください。`],
        a: { type: 'num', v, rel: 0.0005 },
        hint: ['Substitute $\\alpha$ and $t$; the exponent is $1/(1 - \\alpha)$.', '$\\alpha$ と $t$ を代入します。指数は $1/(1 - \\alpha)$ です。'],
        sol: [[`$(1 - ${al})\\cdot ${s} = ${n((1 - al) * s, 4)}$ and $1/(1 - ${al}) = ${n(1 / (1 - al), 4)}$.`, `$(1 - ${al})\\cdot ${s} = ${n((1 - al) * s, 4)}$、$1/(1 - ${al}) = ${n(1 / (1 - al), 4)}$ です。`], [`So $y(${s}) = ${n((1 - al) * s, 4)}^{${n(1 / (1 - al), 4)}} = ${n(v, 4)}$. This is the highest value any solution through $(0, 0)$ can have at that time: the upper edge of the funnel.`, `したがって $y(${s}) = ${n((1 - al) * s, 4)}^{${n(1 / (1 - al), 4)}} = ${n(v, 4)}$ です。これは $(0, 0)$ を通る解がその時刻にとれる最大の値で、じょうごの上の縁です。`]],
        set: { alpha: al, t0: 0, y0: 0, c: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const k = r.int(0, 3);
        const C = [[0.5, '(t/2)^2', '\\tfrac12', '(t/2)^2'], [2 / 3, '(t/3)^3', '\\tfrac23', '(t/3)^3'], [1 / 3, '(2t/3)^(3/2)', '\\tfrac13', '(2t/3)^{3/2}'], [0.75, '(t/4)^4', '\\tfrac34', '(t/4)^4']][k];
        return {
          q: [`Find the solution of $y' = |y|^{${C[2]}}$ that is $0$ for $t \\le 0$ and positive for $t > 0$. Give $y(t)$ for $t > 0$.`, `$t \\le 0$ で $0$、$t > 0$ で正となる $y' = |y|^{${C[2]}}$ の解を求めてください。$t > 0$ での $y(t)$ を答えてください。`],
          a: { type: 'expr', v: C[1], vars: ['t'], dom: { t: [0.35, 2.15] }, lhs: ['$y(t) =$', '$y(t) =$'] },
          hint: ['Separate: $y^{-\\alpha}dy = dt$ gives $y^{1 - \\alpha}/(1 - \\alpha) = t$.', '変数分離します。$y^{-\\alpha}dy = dt$ から $y^{1 - \\alpha}/(1 - \\alpha) = t$ です。'],
          sol: [[`With $\\alpha = ${C[2]}$, $y^{1 - \\alpha} = (1 - \\alpha)t$, so $y = ((1 - \\alpha)t)^{1/(1 - \\alpha)}$.`, `$\\alpha = ${C[2]}$ では $y^{1 - \\alpha} = (1 - \\alpha)t$ なので $y = ((1 - \\alpha)t)^{1/(1 - \\alpha)}$ です。`], [`Here that is $y = ${C[3]}$, whose derivative vanishes at $t = 0$, so gluing it to $y \\equiv 0$ gives a $C^1$ solution; shifting it in time gives infinitely many more.`, `ここでは $y = ${C[3]}$ です。導関数は $t = 0$ で 0 になるので、$y \\equiv 0$ とつなげても $C^1$ 級の解になり、時間をずらせばさらに無数の解が得られます。`]],
          ...(k === 0 ? { set: { alpha: 0.5, t0: 0, y0: 0, c: 0 } } : k === 3 ? { set: { alpha: 0.75, t0: 0, y0: 0, c: 0 } } : {}),
        };
      }
      if (form === 1) {
        const k = r.int(0, 5);
        const C = [
          ['y|\\ln y|', true, '$\\int_0^\\varepsilon \\frac{dy}{y|\\ln y|} = \\big[-\\ln|\\ln y|\\big]$, which diverges at $0$', '$\\int_0^\\varepsilon \\frac{dy}{y|\\ln y|} = \\big[-\\ln|\\ln y|\\big]$ で、$0$ で発散します'],
          ['\\sqrt{y}', false, '$\\int_0^\\varepsilon y^{-1/2}\\,dy = 2\\sqrt\\varepsilon$ is finite', '$\\int_0^\\varepsilon y^{-1/2}\\,dy = 2\\sqrt\\varepsilon$ は有限です'],
          ['y^{2/3}', false, '$\\int_0^\\varepsilon y^{-2/3}\\,dy = 3\\varepsilon^{1/3}$ is finite', '$\\int_0^\\varepsilon y^{-2/3}\\,dy = 3\\varepsilon^{1/3}$ は有限です'],
          ['y', true, '$\\int_0^\\varepsilon dy/y$ diverges logarithmically', '$\\int_0^\\varepsilon dy/y$ は対数的に発散します'],
          ['y|\\ln y|^2', false, '$\\int_0^\\varepsilon \\frac{dy}{y(\\ln y)^2} = \\frac{1}{|\\ln\\varepsilon|}$ is finite', '$\\int_0^\\varepsilon \\frac{dy}{y(\\ln y)^2} = \\frac{1}{|\\ln\\varepsilon|}$ は有限です'],
          ['y^{3/2}', true, '$\\int_0^\\varepsilon y^{-3/2}\\,dy$ diverges', '$\\int_0^\\varepsilon y^{-3/2}\\,dy$ は発散します'],
        ][k];
        return {
          q: [`Let $f(y) = ${C[0]}$ for $y > 0$ and $f(y) = 0$ for $y \\le 0$ (continuous). Is $y \\equiv 0$ the only solution of $y' = f(y)$, $y(0) = 0$?`, `$y > 0$ で $f(y) = ${C[0]}$、$y \\le 0$ で $f(y) = 0$ とします（連続です）。$y' = f(y)$、$y(0) = 0$ の解は $y \\equiv 0$ だけですか。`],
          a: { type: 'choice', opts: [['Yes, the solution is unique', 'はい、解は一意です'], ['No, solutions can leave $0$', 'いいえ、$0$ を離れる解があります']], v: C[1] ? 0 : 1, fixed: true },
          hint: ["Osgood's test: uniqueness at $0$ holds exactly when $\\int_0^\\varepsilon dy/f(y) = \\infty$, the time needed to leave $0$.", 'オズグッドの判定法：$0$ での一意性は、$0$ を離れるのに必要な時間 $\\int_0^\\varepsilon dy/f(y)$ が無限大であるときにちょうど成り立ちます。'],
          sol: [[`${C[2]}.`, `${C[3]}。`], [C[1] ? 'Leaving $0$ would take infinite time, so the solution stays at $0$: unique, even where $f$ is not Lipschitz (as for $y|\\ln y|$).' : 'A solution can climb away from $0$ in finite time and can start doing so at any moment: not unique.', C[1] ? '$0$ を離れるには無限の時間がかかるので、解は $0$ にとどまります。$y|\\ln y|$ のように $f$ がリプシッツ連続でなくても一意です。' : '解は有限の時間で $0$ から上がっていくことができ、それをどの時刻に始めてもかまいません。一意ではありません。']],
          ...(k === 1 ? { set: { alpha: 0.5 } } : k === 3 ? { set: { alpha: 1 } } : k === 5 ? { set: { alpha: 1.5 } } : {}),
        };
      }
      if (form === 2) {
        const al = r.pick([0.5, 0.75, 0.25]), T = r.pick([1, 2, 3]), v = leave(al, T);
        return {
          q: [`All solutions of $y' = |y|^{${al}}$ through $(0, 0)$ have $y(${T})$ in an interval $[0, Y]$. What is $Y$? Four significant figures.`, `$(0, 0)$ を通る $y' = |y|^{${al}}$ の解はすべて、$y(${T})$ が区間 $[0, Y]$ に入ります。$Y$ はいくらですか。有効数字 4 桁で答えてください。`],
          a: { type: 'num', v, rel: 0.0005 },
          hint: ['$y\' \\ge 0$, so $y(T) \\ge 0$; the largest value comes from leaving the axis at once.', '$y\' \\ge 0$ なので $y(T) \\ge 0$ です。最大の値は、すぐに軸を離れる解から得られます。'],
          sol: [['Since $y\' = |y|^{\\alpha} \\ge 0$, every solution through $(0,0)$ is nondecreasing, so $y(T) \\ge 0$, and $y \\equiv 0$ attains $0$.', '$y\' = |y|^{\\alpha} \\ge 0$ なので $(0,0)$ を通る解はすべて単調非減少で、$y(T) \\ge 0$ です。$y \\equiv 0$ で $0$ に達します。'], [`The solution leaving at $c$ has $y(${T}) = ((1 - ${al})(${T} - c))^{1/(1 - ${al})}$, largest for $c = 0$: $Y = ${n(v, 4)}$.`, `時刻 $c$ に離れる解では $y(${T}) = ((1 - ${al})(${T} - c))^{1/(1 - ${al})}$ で、$c = 0$ のとき最大となり $Y = ${n(v, 4)}$ です。`], ['Every value in between is attained by choosing $c$ in $[0, T]$: the funnel\'s cross-section is a whole interval, as Kneser\'s theorem says.', '$c$ を $[0, T]$ で選べば、その間のどの値もとれます。クネーザーの定理のとおり、じょうごの断面は区間全体です。']],
          set: { alpha: al, t0: 0, y0: 0, c: 0 },
        };
      }
      const al = r.pick([1.5, 2, 3, 1.25]), y0 = r.pick([0.5, 1, 1.5]), v = Math.pow(y0, 1 - al) / (al - 1);
      return {
        q: [`For $\\alpha = ${al} > 1$, $f(y) = |y|^{\\alpha}$ is locally Lipschitz, so the solution of $y' = |y|^{${al}}$, $y(0) = ${y0}$ is unique. At what time does it blow up?`, `$\\alpha = ${al} > 1$ では $f(y) = |y|^{\\alpha}$ は局所リプシッツ連続なので、$y' = |y|^{${al}}$、$y(0) = ${y0}$ の解は一意です。この解はどの時刻に爆発しますか。`],
        a: { type: 'num', v, rel: 0.001 },
        hint: ['Separate variables: $\\int_{y_0}^\\infty y^{-\\alpha}\\,dy$ is the time to reach infinity.', '変数分離します。$\\int_{y_0}^\\infty y^{-\\alpha}\\,dy$ が無限大に達するまでの時間です。'],
        sol: [[`$\\int_{${y0}}^\\infty y^{-${al}}\\,dy = \\dfrac{${y0}^{1 - ${al}}}{${al} - 1} = ${n(v, 4)}$.`, `$\\int_{${y0}}^\\infty y^{-${al}}\\,dy = \\dfrac{${y0}^{1 - ${al}}}{${al} - 1} = ${n(v, 4)}$ です。`], ['The same integral that was finite near $0$ for $\\alpha < 1$ (non-uniqueness) is finite near $\\infty$ for $\\alpha > 1$ (blow-up).', '$\\alpha < 1$ では $0$ の近くで有限だった（一意性が崩れる）同じ積分が、$\\alpha > 1$ では $\\infty$ の近くで有限になります（爆発）。']],
        ...(al <= 1.5 ? { set: { alpha: al, t0: 0, y0 } } : {}),
      };
    },
  ];

  /* ---------------- oe-blowup ---------------- */
  Q['oe-blowup'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const y0 = r.pick([0.25, 0.5, 0.75, 1, 1.25, 1.5, 2]);
        return {
          q: [`The solution of $y' = y^2$, $y(0) = ${y0}$ is $y = ${y0}/(1 - ${y0}t)$. At what time does it blow up?`, `$y' = y^2$、$y(0) = ${y0}$ の解は $y = ${y0}/(1 - ${y0}t)$ です。この解はどの時刻に爆発しますか。`],
          a: { type: 'num', v: 1 / y0 },
          hint: ['Find where the denominator vanishes.', '分母が 0 になるところを求めます。'],
          sol: [[`$1 - ${y0}t = 0$ at $t = 1/${y0} = ${n(1 / y0, 4)}$.`, `$1 - ${y0}t = 0$ となるのは $t = 1/${y0} = ${n(1 / y0, 4)}$ です。`], ['The larger the start, the sooner the blow-up, although $f(y) = y^2$ is smooth: local Lipschitz continuity gives existence only for a while.', '初期値が大きいほど早く爆発します。$f(y) = y^2$ は滑らかですが、局所リプシッツ連続性が保証するのはしばらくの間の存在だけです。']],
          set: { mode: 0, ya: y0 },
        };
      }
      if (form === 1) {
        const k = r.int(0, 3), y0 = [0, 1, -1, 0][k];
        const v = PI / 2 - Math.atan(y0), sh = ['\\tfrac{\\pi}{2}', '\\tfrac{\\pi}{4}', '\\tfrac{3\\pi}{4}', '\\tfrac{\\pi}{2}'][k];
        return {
          q: [`The solution of $y' = 1 + y^2$, $y(0) = ${y0}$ is $\\tan(t + \\arctan ${y0})$. At what positive time does it blow up?`, `$y' = 1 + y^2$、$y(0) = ${y0}$ の解は $\\tan(t + \\arctan ${y0})$ です。正の時刻のどこで爆発しますか。`],
          a: { type: 'num', v, show: sh },
          hint: ['$\\tan$ blows up when its argument reaches $\\pi/2$.', '$\\tan$ は引数が $\\pi/2$ に達すると爆発します。'],
          sol: [[`$t + \\arctan(${y0}) = \\pi/2$ gives $t = \\pi/2 - ${n(Math.atan(y0), 4)} = ${n(v, 4)}$.`, `$t + \\arctan(${y0}) = \\pi/2$ から $t = \\pi/2 - ${n(Math.atan(y0), 4)} = ${n(v, 4)}$ です。`], ['Since $y\' \\ge 1$, the solution cannot linger anywhere: every solution of this equation lives exactly a time $\\pi$.', '$y\' \\ge 1$ なので解はどこにもとどまれず、この方程式の解はどれもちょうど時間 $\\pi$ だけ生きます。']],
          set: { mode: 1, ya: y0 },
        };
      }
      const y0 = r.pick([0.5, 1, 2, -1, -0.5]), t = r.pick([0.25, 0.5, 1, 1.5].filter((s) => 1 - y0 * s > 0.1));
      const v = y0 / (1 - y0 * t);
      return {
        q: [`For $y' = y^2$, $y(0) = ${y0}$, what is $y(${t})$?`, `$y' = y^2$、$y(0) = ${y0}$ のとき、$y(${t})$ はいくらですか。`],
        a: { type: 'num', v },
        hint: ['Use $y = y_0/(1 - y_0 t)$.', '$y = y_0/(1 - y_0 t)$ を使います。'],
        sol: [[`$y(${t}) = ${y0}/(1 - ${pc(y0)}\\cdot ${t}) = ${y0}/${n(1 - y0 * t, 4)} = ${n(v, 4)}$.`, `$y(${t}) = ${y0}/(1 - ${pc(y0)}\\cdot ${t}) = ${y0}/${n(1 - y0 * t, 4)} = ${n(v, 4)}$ です。`], [y0 > 0 ? `The solution is still alive at $t = ${t}$ because it blows up only at $1/${y0} = ${n(1 / y0, 3)}$.` : 'A negative start decays to $0$ and exists for all $t \\ge 0$; it blows up only backward in time.', y0 > 0 ? `解は $1/${y0} = ${n(1 / y0, 3)}$ で爆発するので、$t = ${t}$ ではまだ生きています。` : '負の初期値から出た解は $0$ に近づき、すべての $t \\ge 0$ で存在します。爆発するのは時間をさかのぼったときだけです。']],
        set: { mode: 0, ya: y0 },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const kk = r.pick([1, 2, 3, -1, 0.5]), y0 = r.pick([1, 2, 0.5]);
        const den = kk * y0, dom = den > 0 ? [0.02, Math.min(2, 0.8 / den)] : [0.35, 2.15];
        return {
          q: [`Solve $y' = ${cf(kk)}y^2$, $y(0) = ${y0}$.`, `$y' = ${cf(kk)}y^2$、$y(0) = ${y0}$ を解いてください。`],
          a: { type: 'expr', v: `${y0}/(1-(${den})*t)`, vars: ['t'], dom: { t: dom }, lhs: ['$y(t) =$', '$y(t) =$'] },
          hint: ['Separate variables: $-1/y$ grows linearly.', '変数分離します。$-1/y$ が一次関数として増えます。'],
          sol: [[`$dy/y^2 = ${cf(kk)}\\,dt$ gives $1/${y0} - 1/y = ${kk}t$.`, `$dy/y^2 = ${cf(kk)}\\,dt$ から $1/${y0} - 1/y = ${kk}t$ です。`], [`So $y = ${y0}/(1 - ${n(den, 4)}t)$, ${den > 0 ? `which blows up at $t = ${n(1 / den, 4)}$` : 'which decays and exists for all $t \\ge 0$'}.`, `したがって $y = ${y0}/(1 - ${n(den, 4)}t)$ で、${den > 0 ? `$t = ${n(1 / den, 4)}$ で爆発します` : '減衰し、すべての $t \\ge 0$ で存在します'}。`]],
          ...(kk === 1 && y0 <= 2 ? { set: { mode: 0, ya: y0 } } : {}),
        };
      }
      if (form === 1) {
        const B = r.pick([1, 1.5, 2, 2.5, 3]), d = r.pick([0.1, 0.05, 0.2]), t = r.pick([0.1, 0.2, 0.3]), Lc = 2 * B, v = d * Math.exp(Lc * t);
        const ya = 0.5, yb = ya + d;
        return {
          q: [`Two solutions of $y' = y^2$ start at $${ya}$ and $${n(yb, 2)}$ and stay in the band $|y| \\le ${B}$ for $0 \\le t \\le ${t}$. What bound does Grönwall's inequality give for their gap at $t = ${t}$? Four significant figures.`, `$y' = y^2$ の二つの解が $${ya}$ と $${n(yb, 2)}$ から出発し、$0 \\le t \\le ${t}$ で帯 $|y| \\le ${B}$ にとどまります。グロンウォールの不等式は $t = ${t}$ でのずれにどんな上界を与えますか。有効数字 4 桁で答えてください。`],
          a: { type: 'num', v, rel: 0.0005 },
          hint: ['On the band, $|f(y) - f(z)| = |y + z||y - z| \\le 2B|y - z|$.', '帯の上では $|f(y) - f(z)| = |y + z||y - z| \\le 2B|y - z|$ です。'],
          sol: [[`$L = 2\\cdot ${B} = ${Lc}$ on the band, and the gap $\\delta(t)$ satisfies $\\delta(t) \\le \\delta(0) + L\\int_0^t \\delta$.`, `帯の上では $L = 2\\cdot ${B} = ${Lc}$ で、ずれ $\\delta(t)$ は $\\delta(t) \\le \\delta(0) + L\\int_0^t \\delta$ を満たします。`], [`Grönwall: $\\delta(${t}) \\le ${d}e^{${Lc}\\cdot ${t}} = ${n(v, 4)}$. The actual gap, $${d}/((1 - ${ya}\\cdot ${t})(1 - ${n(yb, 2)}\\cdot ${t})) = ${n(d / ((1 - ya * t) * (1 - yb * t)), 4)}$, is smaller.`, `グロンウォールの不等式から $\\delta(${t}) \\le ${d}e^{${Lc}\\cdot ${t}} = ${n(v, 4)}$ です。実際のずれ $${d}/((1 - ${ya}\\cdot ${t})(1 - ${n(yb, 2)}\\cdot ${t})) = ${n(d / ((1 - ya * t) * (1 - yb * t)), 4)}$ はこれより小さくなります。`]],
          set: { mode: 0, ya, yb: Math.round(yb * 100) / 100, B },
        };
      }
      if (form === 2) {
        const y0 = r.pick([0.5, 1, 1.5, 2, -1, -2]), v = -1 / (2 * y0 * y0);
        return {
          q: [`The solution of $y' = -y^3$, $y(0) = ${y0}$ is $y = ${y0}/\\sqrt{1 + ${n(2 * y0 * y0, 4)}t}$. Its maximal interval is $(t_-, \\infty)$. What is $t_-$?`, `$y' = -y^3$、$y(0) = ${y0}$ の解は $y = ${y0}/\\sqrt{1 + ${n(2 * y0 * y0, 4)}t}$ です。最大存在区間は $(t_-, \\infty)$ です。$t_-$ はいくらですか。`],
          a: { type: 'num', v },
          hint: ['The solution blows up where the square root reaches $0$.', '平方根の中身が $0$ になるところで解は爆発します。'],
          sol: [[`$1 + ${n(2 * y0 * y0, 4)}t = 0$ at $t = -1/${n(2 * y0 * y0, 4)} = ${n(v, 4)}$.`, `$1 + ${n(2 * y0 * y0, 4)}t = 0$ となるのは $t = -1/${n(2 * y0 * y0, 4)} = ${n(v, 4)}$ です。`], ['Forward in time $|y|$ only decreases, so the solution never leaves a bounded set and exists for all $t \\ge 0$; backward it grows and blows up.', '時間とともに $|y|$ は減るだけなので、解は有界集合から出ず、すべての $t \\ge 0$ で存在します。時間をさかのぼると大きくなり、爆発します。']],
          set: { mode: 2, ya: y0 },
        };
      }
      const y0 = r.pick([0.5, 1, 1.25, 2]), B = r.pick([2.5, 3, 4]), v = 1 / y0 - 1 / B;
      return {
        q: [`The solution of $y' = y^2$, $y(0) = ${y0}$ is in the band $|y| \\le ${B}$ at first. At what time $\\tau$ does it leave the band?`, `$y' = y^2$、$y(0) = ${y0}$ の解は初め帯 $|y| \\le ${B}$ の中にあります。どの時刻 $\\tau$ に帯から出ますか。`],
        a: { type: 'num', v },
        hint: ['Solve $y_0/(1 - y_0\\tau) = B$.', '$y_0/(1 - y_0\\tau) = B$ を解きます。'],
        sol: [[`$${y0}/(1 - ${y0}\\tau) = ${B}$ gives $\\tau = 1/${y0} - 1/${B} = ${n(v, 4)}$.`, `$${y0}/(1 - ${y0}\\tau) = ${B}$ から $\\tau = 1/${y0} - 1/${B} = ${n(v, 4)}$ です。`], [`The blow-up comes later, at $1/${y0} = ${n(1 / y0, 4)}$; on $[0, \\tau]$ the Lipschitz constant $2B$ is valid, and every wider band is left before the blow-up.`, `爆発はそれより後の $1/${y0} = ${n(1 / y0, 4)}$ です。$[0, \\tau]$ ではリプシッツ定数 $2B$ が使え、どんなに広い帯も爆発の前に出ていきます。`]],
        set: { mode: 0, ya: y0, B },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const p = r.pick([3, 4, 5]), y0 = r.pick([0.5, 1, 2]), v = Math.pow(y0, 1 - p) / (p - 1);
        return {
          q: [`At what time does the solution of $y' = y^{${p}}$, $y(0) = ${y0}$ blow up? Four significant figures.`, `$y' = y^{${p}}$、$y(0) = ${y0}$ の解はどの時刻に爆発しますか。有効数字 4 桁で答えてください。`],
          a: { type: 'num', v, rel: 0.0005 },
          hint: ['The blow-up time is $\\int_{y_0}^\\infty dy/f(y)$.', '爆発の時刻は $\\int_{y_0}^\\infty dy/f(y)$ です。'],
          sol: [[`$\\int_{${y0}}^\\infty y^{-${p}}\\,dy = \\dfrac{${y0}^{${1 - p}}}{${p - 1}} = ${n(v, 4)}$.`, `$\\int_{${y0}}^\\infty y^{-${p}}\\,dy = \\dfrac{${y0}^{${1 - p}}}{${p - 1}} = ${n(v, 4)}$ です。`], ['Any positive $f$ with $\\int^\\infty dy/f(y) < \\infty$ makes solutions blow up in finite time; among the powers $y^p$ this holds exactly for $p > 1$.', '$\\int^\\infty dy/f(y) < \\infty$ となる $f$ はどれも有限時間で爆発します。$y^p$ では $p > 1$ ならすべてそうなります。']],
        };
      }
      if (form === 1) {
        const pairs = [[0.5, 0.7], [0.2, 0.6], [-0.5, 0.5], [1, 1.2], [0.3, 0.4]], [a, b] = r.pick(pairs), t = r.pick([0.25, 0.5, 0.75]);
        const v = Math.abs(b - a) / ((1 - a * t) * (1 - b * t));
        return {
          q: [`Two solutions of $y' = y^2$ start at $y_a(0) = ${a}$ and $y_b(0) = ${b}$. What is their exact gap $|y_b - y_a|$ at $t = ${t}$? Four significant figures.`, `$y' = y^2$ の二つの解が $y_a(0) = ${a}$、$y_b(0) = ${b}$ から出発します。$t = ${t}$ での正確なずれ $|y_b - y_a|$ はいくらですか。有効数字 4 桁で答えてください。`],
          a: { type: 'num', v, rel: 0.0005 },
          hint: ['Subtract $b/(1 - bt) - a/(1 - at)$ over a common denominator.', '$b/(1 - bt) - a/(1 - at)$ を通分して引き算します。'],
          sol: [[`$\\dfrac{b}{1 - bt} - \\dfrac{a}{1 - at} = \\dfrac{b - a}{(1 - at)(1 - bt)}$.`, `$\\dfrac{b}{1 - bt} - \\dfrac{a}{1 - at} = \\dfrac{b - a}{(1 - at)(1 - bt)}$ です。`], [`At $t = ${t}$: $\\dfrac{${n(Math.abs(b - a), 2)}}{${n(1 - a * t, 4)}\\cdot ${n(1 - b * t, 4)}} = ${n(v, 4)}$. The factor $1/((1 - at)(1 - bt))$ is exactly $\\exp\\int_0^t (y_a + y_b)$, the Grönwall exponent with the true local slope instead of a constant $L$.`, `$t = ${t}$ では $\\dfrac{${n(Math.abs(b - a), 2)}}{${n(1 - a * t, 4)}\\cdot ${n(1 - b * t, 4)}} = ${n(v, 4)}$ です。因子 $1/((1 - at)(1 - bt))$ はちょうど $\\exp\\int_0^t (y_a + y_b)$ で、定数 $L$ の代わりに実際の局所的な傾きを使ったグロンウォールの指数です。`]],
          set: { mode: 0, ya: a, yb: b },
        };
      }
      if (form === 2) {
        const T = r.pick([0.5, 1, 1.25, 2, 2.5]), v = 1 / Math.tan(T);
        return {
          q: [`For $y' = 1 + y^2$, which initial value $y(0) = y_0$ makes the solution blow up at exactly $t = ${T}$? Four decimals.`, `$y' = 1 + y^2$ で、解がちょうど $t = ${T}$ に爆発するような初期値 $y(0) = y_0$ はいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.00006 },
          hint: ['The blow-up time is $\\pi/2 - \\arctan y_0$.', '爆発の時刻は $\\pi/2 - \\arctan y_0$ です。'],
          sol: [[`$\\pi/2 - \\arctan y_0 = ${T}$ gives $\\arctan y_0 = \\pi/2 - ${T}$.`, `$\\pi/2 - \\arctan y_0 = ${T}$ から $\\arctan y_0 = \\pi/2 - ${T}$ です。`], [`So $y_0 = \\tan(\\pi/2 - ${T}) = \\cot ${T} = ${n(v, 4)}$. ${T > PI / 2 ? 'A negative start buys time, but never more than $\\pi$.' : 'A positive start shortens the life.'}`, `したがって $y_0 = \\tan(\\pi/2 - ${T}) = \\cot ${T} = ${n(v, 4)}$ です。${T > PI / 2 ? '負の初期値は時間をかせぎますが、$\\pi$ を超えることはありません。' : '正の初期値は寿命を短くします。'}`]],
        };
      }
      const k = r.int(0, 3);
      const E = [['y^2', 'y\' = y^2'], ['1 + y^2', 'y\' = 1 + y^2'], ['-y^3', 'y\' = -y^3'], ['y^3', 'y\' = y^3']];
      return {
        q: ['Which equation has a solution on $[0, \\infty)$ for every initial value $y(0)$?', 'どの方程式が、すべての初期値 $y(0)$ について $[0, \\infty)$ 上の解をもちますか。'],
        a: { type: 'choice', opts: E.map((e) => [`$${e[1]}$`, `$${e[1]}$`]), v: 2 },
        hint: ['Ask whether $|y|$ can grow: look at the sign of $y\\,f(y)$.', '$|y|$ が大きくなれるかを考えます。$y\\,f(y)$ の符号を見ます。'],
        sol: [['For $y\' = -y^3$, $\\frac{d}{dt}y^2 = -2y^4 \\le 0$, so $|y|$ never grows and the solution cannot blow up forward in time.', '$y\' = -y^3$ では $\\frac{d}{dt}y^2 = -2y^4 \\le 0$ なので $|y|$ は大きくならず、解は未来に向かって爆発できません。'], [`The others blow up from positive starts (and $1 + y^2$ from every start). ${k === 2 ? '' : `For instance $${E[k][1]}$ with $y(0) = 1$ blows up at $t = ${['1', '\\pi/4', '', '1/2'][k]}$.`}`, `ほかの方程式は正の初期値から爆発します（$1 + y^2$ はすべての初期値から）。${k === 2 ? '' : `たとえば $y(0) = 1$ の $${E[k][1]}$ は $t = ${['1', '\\pi/4', '', '1/2'][k]}$ で爆発します。`}`]],
        set: { mode: 2 },
      };
    },
  ];
})();
