'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, S2 = Math.SQRT2;
  const s4 = (x) => sig(x, 4);

  /* ---------------- hs-parseval ---------------- */
  Q['hs-parseval'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const cs = [r.int(-9, 9) / 10, r.int(-9, 9) / 10, r.int(1, 9) / 10], res = r.int(1, 9) / 20, nf = cs.reduce((s, c) => s + c * c, 0) + res;
        return {
          q: [`A vector $f$ has $\\|f\\|^2 = ${n(nf, 4)}$ and coefficients $c_0 = ${n(cs[0])}$, $c_1 = ${n(cs[1])}$, $c_2 = ${n(cs[2])}$ in an orthonormal family. What is $\\|f - P_3 f\\|^2$?`, `ベクトル $f$ は $\\|f\\|^2 = ${n(nf, 4)}$ で、正規直交系での係数は $c_0 = ${n(cs[0])}$、$c_1 = ${n(cs[1])}$、$c_2 = ${n(cs[2])}$ です。$\\|f - P_3 f\\|^2$ はいくつですか。`],
          a: { type: 'num', v: res, tol: 1e-4 },
          hint: ['Pythagoras: the projection and the residual are orthogonal.', 'ピタゴラスの定理：射影と残差は直交しています。'],
          sol: [[`$\\sum_{j<3}|c_j|^2 = ${n(cs[0] ** 2, 4)} + ${n(cs[1] ** 2, 4)} + ${n(cs[2] ** 2, 4)} = ${n(nf - res, 4)}$.`, `$\\sum_{j<3}|c_j|^2 = ${n(cs[0] ** 2, 4)} + ${n(cs[1] ** 2, 4)} + ${n(cs[2] ** 2, 4)} = ${n(nf - res, 4)}$ です。`], [`So $\\|f - P_3f\\|^2 = ${n(nf, 4)} - ${n(nf - res, 4)} = ${n(res, 4)}$: what the first three coordinates do not capture.`, `よって $\\|f - P_3f\\|^2 = ${n(nf, 4)} - ${n(nf - res, 4)} = ${n(res, 4)}$ で、最初の 3 つの座標がとらえていない部分です。`]],
        };
      }
      if (form === 1) {
        const k = r.pick([1, 3, 5, 7, 9, 11]);
        return {
          q: [`On $[-1, 1]$, find the coefficient $\\langle \\operatorname{sgn}x, \\sin(${k}\\pi x)\\rangle = \\int_{-1}^1 \\operatorname{sgn}(x)\\sin(${k}\\pi x)\\,dx$.`, `$[-1, 1]$ 上で係数 $\\langle \\operatorname{sgn}x, \\sin(${k}\\pi x)\\rangle = \\int_{-1}^1 \\operatorname{sgn}(x)\\sin(${k}\\pi x)\\,dx$ を求めてください。`],
          a: { type: 'num', v: 4 / (k * PI), show: `\\tfrac{4}{${k === 1 ? '' : k}\\pi}` },
          hint: ['The integrand is even, so integrate over $[0, 1]$ and double.', '被積分関数は偶関数なので、$[0, 1]$ で積分して 2 倍します。'],
          sol: [[`$2\\int_0^1\\sin(k\\pi x)\\,dx = \\tfrac{2(1-\\cos k\\pi)}{k\\pi}$, and $\\cos ${k}\\pi = -1$.`, `$2\\int_0^1\\sin(k\\pi x)\\,dx = \\tfrac{2(1-\\cos k\\pi)}{k\\pi}$ で、$\\cos ${k}\\pi = -1$ です。`], [`So the coefficient is $4/(${k}\\pi) \\approx ${n(4 / (k * PI), 4)}$; the slow $1/k$ decay is the signature of the jump.`, `よって係数は $4/(${k}\\pi) \\approx ${n(4 / (k * PI), 4)}$ です。$1/k$ というゆっくりした減衰が跳びのしるしです。`]],
          set: { fn: 0, basis: 0, N: Math.min(64, 2 * k + 1) },
        };
      }
      const l = r.int(0, 5);
      return {
        q: [`The Haar wavelet $e_j$ at level $l = ${l}$ on $[-1, 1]$ takes the values $\\pm h$ on its support of length $2^{1-l}$ and $0$ elsewhere. For $\\|e_j\\| = 1$, what is $h$?`, `$[-1, 1]$ 上のレベル $l = ${l}$ のハールウェーブレット $e_j$ は、長さ $2^{1-l}$ の台の上で $\\pm h$、それ以外で $0$ の値をとります。$\\|e_j\\| = 1$ となる $h$ はいくつですか。`],
        a: { type: 'num', v: 2 ** ((l - 1) / 2), show: `2^{${n((l - 1) / 2)}}` },
        hint: ['$\\|e_j\\|^2 = h^2\\times$(length of the support).', '$\\|e_j\\|^2 = h^2\\times$（台の長さ）です。'],
        sol: [[`$h^2\\cdot2^{1-l} = 1$ gives $h = 2^{(l-1)/2}$.`, `$h^2\\cdot2^{1-l} = 1$ から $h = 2^{(l-1)/2}$ です。`], [`For $l = ${l}$: $h = ${n(2 ** ((l - 1) / 2), 4)}$. Narrower wavelets are taller, so every one has the same energy.`, `$l = ${l}$ では $h = ${n(2 ** ((l - 1) / 2), 4)}$ です。細いウェーブレットほど背が高く、どれも同じエネルギーをもちます。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.int(1, 7), odd = []; for (let k = 1; k <= m; k += 2) odd.push(k);
        const S = (16 / PI ** 2) * odd.reduce((s, k) => s + 1 / (k * k), 0), res = 2 - S;
        return {
          q: [`Project $f = \\operatorname{sgn}x$ on $[-1, 1]$ onto the trigonometric functions of frequency at most $${m}$ ($N = ${2 * m + 1}$ functions). What is the residual $\\|f - P_Nf\\|^2$? (The sine coefficients are $4/(k\\pi)$ for odd $k$.)`, `$[-1, 1]$ 上の $f = \\operatorname{sgn}x$ を周波数 $${m}$ 以下の三角関数（$N = ${2 * m + 1}$ 個）に射影します。残差 $\\|f - P_Nf\\|^2$ はいくつですか。（正弦係数は奇数の $k$ で $4/(k\\pi)$ です。）`],
          a: { type: 'num', v: res, tol: 5e-4 },
          hint: ['$\\|f\\|^2 = 2$; subtract the squares of the coefficients you keep.', '$\\|f\\|^2 = 2$ です。残す係数の 2 乗を引きます。'],
          sol: [[`The odd $k \\le ${m}$ are $${odd.join(', ')}$, so $\\sum|c_k|^2 = \\tfrac{16}{\\pi^2}(${odd.map((k) => (k === 1 ? '1' : `\\tfrac1{${k * k}}`)).join(' + ')}) = ${n(S, 4)}$.`, `$${m}$ 以下の奇数は $${odd.join(', ')}$ なので、$\\sum|c_k|^2 = \\tfrac{16}{\\pi^2}(${odd.map((k) => (k === 1 ? '1' : `\\tfrac1{${k * k}}`)).join(' + ')}) = ${n(S, 4)}$ です。`], [`The residual is $2 - ${n(S, 4)} = ${n(res, 4)}$, about $${n((100 * res) / 2, 3)}\\%$ of $\\|f\\|^2$; it shrinks only like $1/N$.`, `残差は $2 - ${n(S, 4)} = ${n(res, 4)}$ で、$\\|f\\|^2$ の約 $${n((100 * res) / 2, 3)}\\%$ です。これは $1/N$ のようにしか縮みません。`]],
          set: { fn: 0, basis: 0, N: 2 * m + 1 },
        };
      }
      if (form === 1) {
        const al = r.nz(-4, 4) / 2, be = r.int(-4, 4) / 2, nf = 2 * be * be + (2 * al * al) / 3;
        return {
          q: [`Let $f(x) = ${n(al)}x ${be < 0 ? '-' : '+'} ${n(Math.abs(be))}$ on $[-1, 1]$. Project it onto the constants (the first Legendre function $\\tfrac{1}{\\sqrt2}$). What is $\\|f - P_1f\\|^2$?`, `$[-1, 1]$ 上で $f(x) = ${n(al)}x ${be < 0 ? '-' : '+'} ${n(Math.abs(be))}$ とします。定数（最初のルジャンドル関数 $\\tfrac{1}{\\sqrt2}$）に射影するとき、$\\|f - P_1f\\|^2$ はいくつですか。`],
          a: { type: 'num', v: (2 * al * al) / 3 },
          hint: ['The projection onto constants is the mean value of $f$.', '定数への射影は $f$ の平均値です。'],
          sol: [[`The mean of $f$ is $${n(be)}$, so $f - P_1f = ${n(al)}x$.`, `$f$ の平均は $${n(be)}$ なので $f - P_1f = ${n(al)}x$ です。`], [`$\\int_{-1}^1(${n(al)}x)^2\\,dx = \\tfrac{2}{3}\\cdot${n(al * al)} = ${n((2 * al * al) / 3, 4)}$, and indeed $\\|f\\|^2 = ${n(nf, 4)} = ${n(2 * be * be, 4)} + ${n((2 * al * al) / 3, 4)}$.`, `$\\int_{-1}^1(${n(al)}x)^2\\,dx = \\tfrac{2}{3}\\cdot${n(al * al)} = ${n((2 * al * al) / 3, 4)}$ で、確かに $\\|f\\|^2 = ${n(nf, 4)} = ${n(2 * be * be, 4)} + ${n((2 * al * al) / 3, 4)}$ です。`]],
        };
      }
      const N = r.pick([1, 3]), v = N === 1 ? 1 / 6 : 1 / 96;
      return {
        q: [`Project the tent $f = |x|$ on $[-1, 1]$ onto the first $N = ${N}$ normalized Legendre functions. What is $\\|f - P_Nf\\|^2$? ($\\|f\\|^2 = \\tfrac23$.)`, `$[-1, 1]$ 上の山形 $f = |x|$ を最初の $N = ${N}$ 個の正規化ルジャンドル関数に射影します。$\\|f - P_Nf\\|^2$ はいくつですか。（$\\|f\\|^2 = \\tfrac23$ です。）`],
        a: { type: 'num', v, show: N === 1 ? '\\tfrac16' : '\\tfrac1{96}' },
        hint: ['$c_j = \\sqrt{(2j+1)/2}\\int_{-1}^1|x|P_j(x)\\,dx$; odd $j$ give $0$.', '$c_j = \\sqrt{(2j+1)/2}\\int_{-1}^1|x|P_j(x)\\,dx$ で、奇数の $j$ では $0$ です。'],
        sol: [['$c_0 = \\tfrac{1}{\\sqrt2}\\int|x| = \\tfrac{1}{\\sqrt2}$, so $c_0^2 = \\tfrac12$; $c_1 = 0$; $c_2 = \\sqrt{\\tfrac52}\\cdot2\\int_0^1x\\tfrac{3x^2-1}{2}dx = \\tfrac14\\sqrt{\\tfrac52}$, so $c_2^2 = \\tfrac{5}{32}$.', '$c_0 = \\tfrac{1}{\\sqrt2}\\int|x| = \\tfrac{1}{\\sqrt2}$ なので $c_0^2 = \\tfrac12$、$c_1 = 0$、$c_2 = \\sqrt{\\tfrac52}\\cdot2\\int_0^1x\\tfrac{3x^2-1}{2}dx = \\tfrac14\\sqrt{\\tfrac52}$ なので $c_2^2 = \\tfrac{5}{32}$ です。'], [N === 1 ? 'With $N = 1$: $\\tfrac23 - \\tfrac12 = \\tfrac16$, a quarter of the energy is left.' : 'With $N = 3$: $\\tfrac23 - \\tfrac12 - \\tfrac5{32} = \\tfrac1{96}$, about $1.6\\%$ of the energy: the parabola already hugs the tent.', N === 1 ? '$N = 1$ では $\\tfrac23 - \\tfrac12 = \\tfrac16$ で、エネルギーの 4 分の 1 が残ります。' : '$N = 3$ では $\\tfrac23 - \\tfrac12 - \\tfrac5{32} = \\tfrac1{96}$ で、エネルギーの約 $1.6\\%$ です。放物線がすでに山形によく沿っています。']],
        set: { fn: 1, basis: 1, N },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const which = r.int(0, 2);
        const D = [
          { f: '$f(x) = x$', fj: '$f(x) = x$', data: '$\\langle x, \\sin k\\pi x\\rangle = \\tfrac{2(-1)^{k+1}}{k\\pi}$ and $\\|x\\|^2 = \\tfrac23$', dj: '$\\langle x, \\sin k\\pi x\\rangle = \\tfrac{2(-1)^{k+1}}{k\\pi}$、$\\|x\\|^2 = \\tfrac23$', sum: '\\sum_{k\\ge1}\\tfrac1{k^2}', v: PI ** 2 / 6, show: '\\tfrac{\\pi^2}{6}', step: '$\\sum\\tfrac{4}{k^2\\pi^2} = \\tfrac23$', },
          { f: '$f(x) = \\operatorname{sgn}x$', fj: '$f(x) = \\operatorname{sgn}x$', data: '$\\langle f, \\sin k\\pi x\\rangle = \\tfrac{4}{k\\pi}$ for odd $k$ (else $0$) and $\\|f\\|^2 = 2$', dj: '奇数の $k$ で $\\langle f, \\sin k\\pi x\\rangle = \\tfrac{4}{k\\pi}$（それ以外は $0$）、$\\|f\\|^2 = 2$', sum: '\\sum_{k\\ \\mathrm{odd}}\\tfrac1{k^2}', v: PI ** 2 / 8, show: '\\tfrac{\\pi^2}{8}', step: '$\\sum_{k\\ \\mathrm{odd}}\\tfrac{16}{k^2\\pi^2} = 2$' },
          { f: '$f(x) = x^2$', fj: '$f(x) = x^2$', data: '$\\langle x^2, \\tfrac1{\\sqrt2}\\rangle^2 = \\tfrac29$, $\\langle x^2, \\cos k\\pi x\\rangle = \\tfrac{4(-1)^k}{k^2\\pi^2}$ and $\\|x^2\\|^2 = \\tfrac25$', dj: '$\\langle x^2, \\tfrac1{\\sqrt2}\\rangle^2 = \\tfrac29$、$\\langle x^2, \\cos k\\pi x\\rangle = \\tfrac{4(-1)^k}{k^2\\pi^2}$、$\\|x^2\\|^2 = \\tfrac25$', sum: '\\sum_{k\\ge1}\\tfrac1{k^4}', v: PI ** 4 / 90, show: '\\tfrac{\\pi^4}{90}', step: '$\\tfrac29 + \\sum\\tfrac{16}{k^4\\pi^4} = \\tfrac25$, so $\\sum\\tfrac{16}{k^4\\pi^4} = \\tfrac{8}{45}$' },
        ][which];
        return {
          q: [`In the Fourier basis of $L^2[-1, 1]$, ${D.f} has ${D.data}. Use Parseval's identity to evaluate $${D.sum}$.`, `$L^2[-1, 1]$ のフーリエ基底で、${D.fj} は ${D.dj} です。パーセバルの等式を使って $${D.sum}$ を求めてください。`],
          a: { type: 'num', v: D.v, show: D.show },
          hint: ['Parseval: the squares of all the coefficients add up to $\\|f\\|^2$.', 'パーセバル：すべての係数の 2 乗の和は $\\|f\\|^2$ です。'],
          sol: [[`Parseval gives ${D.step}.`, `パーセバルの等式から ${D.step.replace(', so ', '、よって ')} です。`], [`Solving, $${D.sum} = ${D.show} \\approx ${n(D.v, 5)}$: a number-theoretic sum read off from the geometry of $L^2$.`, `解くと $${D.sum} = ${D.show} \\approx ${n(D.v, 5)}$ です。$L^2$ の幾何から数論的な和が読み取れます。`]],
          ...(which === 1 ? { set: { fn: 0, basis: 0, N: 63 } } : {}),
        };
      }
      if (form === 1) {
        const Lv = r.int(1, 5), p = 2 * r.int(0, 2 ** (Lv - 1) - 1) + 1, x0 = p / 2 ** (Lv - 1) - 1, N = 2 ** (Lv - 1) + (p - 1) / 2 + 1;
        return {
          q: [`A step function on $[-1, 1]$ is constant except for one jump at $x_0 = ${n(x0, 5)}$. With the Haar functions ordered by level (as in the experiment: $e_0 = \\tfrac1{\\sqrt2}$, then level $0$, then the two of level $1$, and so on, left to right), what is the smallest $N$ for which $P_Nf = f$?`, `$[-1, 1]$ 上の階段関数が、$x_0 = ${n(x0, 5)}$ での 1 回の跳びを除いて一定だとします。ハール関数をレベル順に並べたとき（実験と同じく $e_0 = \\tfrac1{\\sqrt2}$、次にレベル $0$、次にレベル $1$ の 2 つ、と左から右へ）、$P_Nf = f$ となる最小の $N$ はいくつですか。`],
          a: { type: 'int', v: N },
          hint: ['In $t = (x+1)/2$, the jump sits at the midpoint of exactly one wavelet support at the finest level needed.', '$t = (x+1)/2$ で見ると、跳びは必要な最も細かいレベルで、ちょうど 1 つのウェーブレットの台の中点にあります。'],
          sol: [[`In $t = (x+1)/2$ the jump is at $t_0 = ${p}/2^{${Lv}}$ with $${p}$ odd, the midpoint of the level-$${Lv - 1}$ interval number $m = ${(p - 1) / 2}$.`, `$t = (x+1)/2$ では跳びは $t_0 = ${p}/2^{${Lv}}$（$${p}$ は奇数）にあり、レベル $${Lv - 1}$ の $m = ${(p - 1) / 2}$ 番目の区間の中点です。`], [`That wavelet has index $j = 2^{${Lv - 1}} + ${(p - 1) / 2} = ${N - 1}$, and every finer wavelet sees a constant, so $N = j + 1 = ${N}$.`, `そのウェーブレットの番号は $j = 2^{${Lv - 1}} + ${(p - 1) / 2} = ${N - 1}$ で、それより細かいウェーブレットには一定の関数にしか見えないので、$N = j + 1 = ${N}$ です。`]],
        };
      }
      const which = r.int(0, 2);
      const D = [['x^3', '3x/5', '\\tfrac35x', 'P_0, P_1, P_2', '$x^3 = \\tfrac25P_3 + \\tfrac35P_1$'], ['x^4', '6x^2/7 - 3/35', '\\tfrac67x^2 - \\tfrac3{35}', 'P_0, \\dots, P_3', '$x^4 = \\tfrac{8}{35}P_4 + \\tfrac47P_2 + \\tfrac15P_0$'], ['x^2', '1/3', '\\tfrac13', 'P_0, P_1', '$x^2 = \\tfrac23P_2 + \\tfrac13P_0$']][which];
      return {
        q: [`Find the best $L^2[-1, 1]$ approximation of $${D[0]}$ by polynomials in the span of $${D[3]}$, that is, its orthogonal projection.`, `$${D[0]}$ の、$${D[3]}$ の張る多項式による $L^2[-1, 1]$ での最良近似、つまり直交射影を求めてください。`],
        a: { type: 'expr', v: D[1], vars: ['x'], dom: { x: [-0.9, 0.9] }, lhs: ['$P f(x) =$', '$P f(x) =$'] },
        hint: ['Expand in Legendre polynomials and drop the terms of too high degree.', 'ルジャンドル多項式で展開し、次数の高すぎる項を落とします。'],
        sol: [[`In Legendre polynomials, ${D[4]}.`, `ルジャンドル多項式で ${D[4]} です。`], [`The $P_j$ are orthogonal, so the projection simply drops the top term: $${D[2]}$ is the closest polynomial of that degree in $L^2$, not the Taylor truncation.`, `$P_j$ は直交しているので、射影は最高次の項を落とすだけです。$${D[2]}$ がその次数で $L^2$ の意味で最も近い多項式で、テイラー展開の打ち切りとは違います。`]],
      };
    },
  ];

  /* ---------------- hs-compact ---------------- */
  const KN = [['$K(x, y) = \\min(x, y) - xy$ (the Brownian bridge)', '$K(x, y) = \\min(x, y) - xy$（ブラウン橋）'], ['$K(x, y) = \\min(x, y)$ (Brownian motion)', '$K(x, y) = \\min(x, y)$（ブラウン運動）']];
  const lam = (ker, k) => 1 / ((ker ? k - 0.5 : k) * PI) ** 2;
  const lamTex = (ker, k) => (ker ? `\\tfrac{1}{(${k - 0.5}\\pi)^2}` : `\\tfrac{1}{${k === 1 ? '' : k * k}\\pi^2}`);
  Q['hs-compact'] = [
    (r) => {
      const form = r.int(0, 2), ker = r.int(0, 1);
      if (form === 0) {
        const k = r.int(1, 6);
        return {
          q: [`The integral operator with kernel ${KN[ker][0]} on $L^2[0, 1]$ has eigenvalues $\\lambda_k = ${ker ? '1/((k - \\tfrac12)\\pi)^2' : '1/(k\\pi)^2'}$. Find $\\lambda_{${k}}$.`, `${KN[ker][1]} を核とする $L^2[0, 1]$ 上の積分作用素の固有値は $\\lambda_k = ${ker ? '1/((k - \\tfrac12)\\pi)^2' : '1/(k\\pi)^2'}$ です。$\\lambda_{${k}}$ を求めてください。`],
          a: { type: 'num', v: lam(ker, k), show: lamTex(ker, k) },
          hint: ['Substitute and use $\\pi^2 \\approx 9.8696$.', '代入して $\\pi^2 \\approx 9.8696$ を使います。'],
          sol: [[`$\\lambda_{${k}} = ${lamTex(ker, k)} \\approx ${n(lam(ker, k), 5)}$.`, `$\\lambda_{${k}} = ${lamTex(ker, k)} \\approx ${n(lam(ker, k), 5)}$ です。`], ['The eigenvalues fall like $1/k^2$: they accumulate at $0$ and nowhere else, as compactness requires.', '固有値は $1/k^2$ のように減ります。コンパクト性が要求するとおり、集積するのは $0$ だけです。']],
          set: { ker, n: 24, m: Math.min(12, k) },
        };
      }
      if (form === 1) return {
        q: [`For the kernel ${KN[ker][0]} on $[0, 1]$, compute the trace $\\int_0^1K(x, x)\\,dx$, which equals $\\sum_k\\lambda_k$.`, `$[0, 1]$ 上の核 ${KN[ker][1]} について、$\\sum_k\\lambda_k$ に等しいトレース $\\int_0^1K(x, x)\\,dx$ を求めてください。`],
        a: { type: 'num', v: ker ? 0.5 : 1 / 6, show: ker ? '\\tfrac12' : '\\tfrac16' },
        hint: ['Put $y = x$ in the kernel.', '核で $y = x$ とおきます。'],
        sol: [[ker ? '$K(x, x) = x$, and $\\int_0^1x\\,dx = \\tfrac12$.' : '$K(x, x) = x - x^2$, and $\\int_0^1(x - x^2)\\,dx = \\tfrac12 - \\tfrac13 = \\tfrac16$.', ker ? '$K(x, x) = x$ で、$\\int_0^1x\\,dx = \\tfrac12$ です。' : '$K(x, x) = x - x^2$ で、$\\int_0^1(x - x^2)\\,dx = \\tfrac12 - \\tfrac13 = \\tfrac16$ です。'], [ker ? 'So $\\sum_k\\tfrac{4}{(2k-1)^2\\pi^2} = \\tfrac12$, which is $\\sum_{\\mathrm{odd}}\\tfrac{1}{k^2} = \\tfrac{\\pi^2}{8}$ in disguise.' : 'So $\\sum_k\\tfrac{1}{k^2\\pi^2} = \\tfrac16$: this is Euler\'s $\\sum\\tfrac1{k^2} = \\tfrac{\\pi^2}{6}$.', ker ? 'したがって $\\sum_k\\tfrac{4}{(2k-1)^2\\pi^2} = \\tfrac12$ で、これは $\\sum_{\\text{奇数}}\\tfrac{1}{k^2} = \\tfrac{\\pi^2}{8}$ の言い換えです。' : 'したがって $\\sum_k\\tfrac{1}{k^2\\pi^2} = \\tfrac16$ で、これはオイラーの $\\sum\\tfrac1{k^2} = \\tfrac{\\pi^2}{6}$ です。']],
        set: { ker },
      };
      const x = r.int(1, 9) / 10, y = r.int(1, 9) / 10, v = Math.min(x, y) - (ker ? 0 : x * y);
      return {
        q: [`Evaluate the kernel ${KN[ker][0]} at $(x, y) = (${n(x)}, ${n(y)})$.`, `核 ${KN[ker][1]} の $(x, y) = (${n(x)}, ${n(y)})$ での値を求めてください。`],
        a: { type: 'num', v, tol: 1e-4 },
        hint: ['Take the smaller coordinate first.', 'まず小さい方の座標をとります。'],
        sol: [[`$\\min(${n(x)}, ${n(y)}) = ${n(Math.min(x, y))}$${ker ? '' : ` and $xy = ${n(x * y, 4)}$`}.`, `$\\min(${n(x)}, ${n(y)}) = ${n(Math.min(x, y))}$${ker ? '' : `、$xy = ${n(x * y, 4)}$`} です。`], [`So $K = ${n(v, 4)}$. The kernel is symmetric, $K(x, y) = K(y, x)$, which makes the operator self-adjoint.`, `よって $K = ${n(v, 4)}$ です。核は対称 $K(x, y) = K(y, x)$ で、そのため作用素は自己共役です。`]],
        set: { ker },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const nn = r.int(4, 64), v = 1 / 6 + 1 / (12 * nn * nn);
        return {
          q: [`The midpoint Nyström matrix $A_{ij} = K(x_i, x_j)/n$ with $x_i = (i - \\tfrac12)/n$ and the bridge kernel $K = \\min(x, y) - xy$ has trace $\\tfrac1n\\sum_i x_i(1 - x_i)$. Using $\\tfrac1n\\sum_ix_i^2 = \\tfrac13 - \\tfrac{1}{12n^2}$, find the trace for $n = ${nn}$ (6 decimals).`, `ブラウン橋の核 $K = \\min(x, y) - xy$ と $x_i = (i - \\tfrac12)/n$ による中点ナイストローム行列 $A_{ij} = K(x_i, x_j)/n$ のトレースは $\\tfrac1n\\sum_i x_i(1 - x_i)$ です。$\\tfrac1n\\sum_ix_i^2 = \\tfrac13 - \\tfrac{1}{12n^2}$ を使って、$n = ${nn}$ でのトレースを求めてください（小数第 6 位まで）。`],
          a: { type: 'num', v, tol: 2e-6 },
          hint: ['$\\tfrac1n\\sum_ix_i = \\tfrac12$ exactly.', '$\\tfrac1n\\sum_ix_i = \\tfrac12$ はちょうど成り立ちます。'],
          sol: [[`$\\operatorname{tr}A = \\tfrac12 - \\tfrac13 + \\tfrac{1}{12n^2} = \\tfrac16 + \\tfrac{1}{12\\cdot${nn * nn}}$.`, `$\\operatorname{tr}A = \\tfrac12 - \\tfrac13 + \\tfrac{1}{12n^2} = \\tfrac16 + \\tfrac{1}{12\\cdot${nn * nn}}$ です。`], [`That is $${v.toFixed(6)}$, just above the operator's trace $\\tfrac16$: the sum of all discrete eigenvalues approaches $\\sum_k\\lambda_k$ at rate $1/n^2$.`, `これは $${v.toFixed(6)}$ で、作用素のトレース $\\tfrac16$ をわずかに上回ります。離散固有値の総和は $1/n^2$ の速さで $\\sum_k\\lambda_k$ に近づきます。`]],
          set: { ker: 0, n: nn },
        };
      }
      const ker = r.int(0, 1), m = r.int(1, 6);
      if (form === 1) {
        let s = 0; for (let k = 1; k <= m; k++) s += lam(ker, k);
        const tr = ker ? 0.5 : 1 / 6, v = tr - s;
        return {
          q: [`For ${KN[ker][0]}, Mercer's partial sum $K_m = \\sum_{k\\le m}\\lambda_ke_k(x)e_k(y)$ with $m = ${m}$ leaves the remainder $K - K_m$. What is $\\int_0^1(K - K_m)(x, x)\\,dx$?`, `${KN[ker][1]} について、$m = ${m}$ のマーサーの部分和 $K_m = \\sum_{k\\le m}\\lambda_ke_k(x)e_k(y)$ の残り $K - K_m$ を考えます。$\\int_0^1(K - K_m)(x, x)\\,dx$ はいくつですか。`],
          a: { type: 'num', v, rel: 0.003 },
          hint: ['Each $e_k$ has $\\int_0^1e_k^2 = 1$, so the diagonal integral of $K_m$ is $\\sum_{k\\le m}\\lambda_k$.', '各 $e_k$ は $\\int_0^1e_k^2 = 1$ なので、$K_m$ の対角線上の積分は $\\sum_{k\\le m}\\lambda_k$ です。'],
          sol: [[`$\\int K(x, x)\\,dx = ${ker ? '\\tfrac12' : '\\tfrac16'}$ and $\\sum_{k\\le${m}}\\lambda_k = ${n(s, 5)}$.`, `$\\int K(x, x)\\,dx = ${ker ? '\\tfrac12' : '\\tfrac16'}$、$\\sum_{k\\le${m}}\\lambda_k = ${n(s, 5)}$ です。`], [`The remainder has trace $${n(v, 5)} = \\sum_{k>${m}}\\lambda_k$: small, but the tail of a $1/k^2$ series shrinks only like $1/m$.`, `残りのトレースは $${n(v, 5)} = \\sum_{k>${m}}\\lambda_k$ です。小さいですが、$1/k^2$ の級数の裾は $1/m$ のようにしか縮みません。`]],
          set: { ker, m, n: 48 },
        };
      }
      const v = lam(ker, m + 1);
      return {
        q: [`$T$ has kernel ${KN[ker][0]}, and $T_m = \\sum_{k\\le m}\\lambda_k\\langle\\cdot, e_k\\rangle e_k$ keeps the top $m = ${m}$ eigenvalues. What is the operator norm $\\|T - T_m\\|$?`, `$T$ の核は ${KN[ker][1]} で、$T_m = \\sum_{k\\le m}\\lambda_k\\langle\\cdot, e_k\\rangle e_k$ は上位 $m = ${m}$ 個の固有値を残します。作用素ノルム $\\|T - T_m\\|$ はいくつですか。`],
        a: { type: 'num', v, show: lamTex(ker, m + 1) },
        hint: ['$T - T_m$ is diagonal with entries $\\lambda_{m+1}, \\lambda_{m+2}, \\dots$', '$T - T_m$ は対角成分 $\\lambda_{m+1}, \\lambda_{m+2}, \\dots$ の対角作用素です。'],
        sol: [['The norm of a diagonal operator is the largest absolute entry.', '対角作用素のノルムは成分の絶対値の最大値です。'], [`So $\\|T - T_m\\| = \\lambda_{${m + 1}} = ${lamTex(ker, m + 1)} \\approx ${n(v, 5)}$, which tends to $0$: $T$ is a norm limit of finite-rank operators, hence compact.`, `よって $\\|T - T_m\\| = \\lambda_{${m + 1}} = ${lamTex(ker, m + 1)} \\approx ${n(v, 5)}$ で、これは $0$ に近づきます。$T$ は有限階数作用素のノルム極限なので、コンパクトです。`]],
        set: { ker, m },
      };
    },
    (r) => {
      const form = r.int(0, 2), ker = r.int(0, 1);
      if (form === 0) {
        const fp = r.int(0, 1), V = [[['x*(1-x)/2', 'x/2 - x^2/2'], ['(x - x^3)/6', '']], [['x - x^2/2', ''], ['x/2 - x^3/6', '']]][ker][fp][0];
        const tex = [['\\tfrac{x(1-x)}{2}', '\\tfrac{x - x^3}{6}'], ['x - \\tfrac{x^2}{2}', '\\tfrac{x}{2} - \\tfrac{x^3}{6}']][ker][fp], bc = ker ? '$u(0) = 0$, $u\'(1) = 0$' : '$u(0) = u(1) = 0$', bcj = ker ? '$u(0) = 0$、$u\'(1) = 0$' : '$u(0) = u(1) = 0$';
        return {
          q: [`Let $T$ be the integral operator with kernel ${KN[ker][0]}. Compute $u = Tf$ for $f(x) = ${fp ? 'x' : '1'}$.`, `$T$ を核 ${KN[ker][1]} の積分作用素とします。$f(x) = ${fp ? 'x' : '1'}$ について $u = Tf$ を求めてください。`],
          a: { type: 'expr', v: V, vars: ['x'], dom: { x: [0.05, 0.95] }, lhs: ['$u(x) =$', '$u(x) =$'] },
          hint: [`$K$ is a Green's function: $u = Tf$ solves $-u'' = f$ with ${bc}.`, `$K$ はグリーン関数です。$u = Tf$ は ${bcj} のもとで $-u'' = f$ を解きます。`],
          sol: [[`Integrate $-u'' = ${fp ? 'x' : '1'}$ twice: $u = ${fp ? '-\\tfrac{x^3}{6}' : '-\\tfrac{x^2}{2}'} + Cx + D$, and ${bc} fix $C$ and $D$.`, `$-u'' = ${fp ? 'x' : '1'}$ を 2 回積分すると $u = ${fp ? '-\\tfrac{x^3}{6}' : '-\\tfrac{x^2}{2}'} + Cx + D$ で、${bcj} から $C$ と $D$ が決まります。`], [`So $u(x) = ${tex}$. Inverting $-d^2/dx^2$, an unbounded operator, gives the compact $T$; this is why its eigenvalues are the reciprocals $1/\\omega_k^2$ of the string's.`, `よって $u(x) = ${tex}$ です。非有界な作用素 $-d^2/dx^2$ を逆にするとコンパクトな $T$ になります。固有値が弦の固有値の逆数 $1/\\omega_k^2$ なのはこのためです。`]],
          set: { ker },
        };
      }
      if (form === 1) return {
        q: [`Compute the squared Hilbert–Schmidt norm $\\iint_{[0,1]^2}K(x, y)^2\\,dx\\,dy = \\sum_k\\lambda_k^2$ for ${KN[ker][0]}.`, `${KN[ker][1]} について、ヒルベルト–シュミットノルムの 2 乗 $\\iint_{[0,1]^2}K(x, y)^2\\,dx\\,dy = \\sum_k\\lambda_k^2$ を求めてください。`],
        a: { type: 'num', v: ker ? 1 / 6 : 1 / 90, show: ker ? '\\tfrac16' : '\\tfrac1{90}' },
        hint: ['Use symmetry: integrate over $y < x$ and double.', '対称性を使います。$y < x$ で積分して 2 倍します。'],
        sol: [[ker ? 'For $y < x$, $K = y$: $2\\int_0^1\\int_0^xy^2\\,dy\\,dx = 2\\int_0^1\\tfrac{x^3}{3}dx = \\tfrac16$.' : 'For $y < x$, $K = y(1 - x)$: $2\\int_0^1(1-x)^2\\tfrac{x^3}{3}dx = \\tfrac23\\cdot\\tfrac{1}{60} = \\tfrac1{90}$.', ker ? '$y < x$ では $K = y$ なので $2\\int_0^1\\int_0^xy^2\\,dy\\,dx = 2\\int_0^1\\tfrac{x^3}{3}dx = \\tfrac16$ です。' : '$y < x$ では $K = y(1 - x)$ なので $2\\int_0^1(1-x)^2\\tfrac{x^3}{3}dx = \\tfrac23\\cdot\\tfrac{1}{60} = \\tfrac1{90}$ です。'], [ker ? 'So $\\sum_k\\tfrac{16}{(2k-1)^4\\pi^4} = \\tfrac16$, i.e. $\\sum_{\\mathrm{odd}}\\tfrac1{k^4} = \\tfrac{\\pi^4}{96}$.' : 'So $\\sum_k\\tfrac1{k^4\\pi^4} = \\tfrac1{90}$, i.e. $\\sum\\tfrac1{k^4} = \\tfrac{\\pi^4}{90}$: finite, so $T$ is Hilbert–Schmidt and compact.', ker ? 'したがって $\\sum_k\\tfrac{16}{(2k-1)^4\\pi^4} = \\tfrac16$、つまり $\\sum_{\\text{奇数}}\\tfrac1{k^4} = \\tfrac{\\pi^4}{96}$ です。' : 'したがって $\\sum_k\\tfrac1{k^4\\pi^4} = \\tfrac1{90}$、つまり $\\sum\\tfrac1{k^4} = \\tfrac{\\pi^4}{90}$ です。有限なので $T$ はヒルベルト–シュミット作用素で、コンパクトです。']],
        set: { ker },
      };
      const which = r.int(0, 3);
      const C = [
        [['Every compact self-adjoint operator on an infinite-dimensional space has $0$ in its spectrum', '無限次元空間上のコンパクト自己共役作用素は、どれもスペクトルに $0$ を含む'], ['A compact self-adjoint operator can have $1$ as an eigenvalue of infinite multiplicity', 'コンパクト自己共役作用素は、無限重複度の固有値 $1$ をもちうる'], ['Every compact operator has at least one nonzero eigenvalue', 'コンパクト作用素はどれも 0 でない固有値を少なくとも 1 つもつ']],
        [['The eigenvalues of a compact self-adjoint operator can accumulate only at $0$', 'コンパクト自己共役作用素の固有値が集積できるのは $0$ だけである'], ['The eigenvalues of a compact self-adjoint operator can accumulate at any real number', 'コンパクト自己共役作用素の固有値は任意の実数に集積しうる'], ['A compact operator on $\\ell^2$ can be invertible with bounded inverse', '$\\ell^2$ 上のコンパクト作用素は有界な逆をもちうる']],
        [['The identity on $\\ell^2$ is not compact', '$\\ell^2$ 上の恒等写像はコンパクトではない'], ['The identity on $\\ell^2$ is compact because it is bounded', '$\\ell^2$ 上の恒等写像は有界なのでコンパクトである'], ['The Volterra operator has a nonzero eigenvalue', 'ヴォルテラ作用素は 0 でない固有値をもつ']],
        [['A diagonal operator on $\\ell^2$ with entries $d_k \\to 0$ is compact', '成分が $d_k \\to 0$ となる $\\ell^2$ 上の対角作用素はコンパクトである'], ['A diagonal operator on $\\ell^2$ with entries $d_k = 1/2$ is compact', '成分が $d_k = 1/2$ の $\\ell^2$ 上の対角作用素はコンパクトである'], ['A diagonal operator with bounded entries is always compact', '有界な成分をもつ対角作用素はいつもコンパクトである']],
      ][which];
      return {
        q: ['Which statement about compact operators on a Hilbert space is true?', 'ヒルベルト空間上のコンパクト作用素について正しいのはどれですか。'],
        a: { type: 'choice', opts: C, v: 0 },
        hint: ['A compact operator is a norm limit of finite-rank ones, and the unit ball of an infinite-dimensional space is not compact.', 'コンパクト作用素は有限階数作用素のノルム極限で、無限次元空間の単位球はコンパクトではありません。'],
        sol: [[[`If $0$ were not in the spectrum, $T^{-1}$ would be bounded and $I = T^{-1}T$ compact, impossible in infinite dimensions; an eigenspace for $\\lambda \\ne 0$ is finite-dimensional, and the Volterra operator has no eigenvalues at all.`, `$0$ がスペクトルに含まれなければ $T^{-1}$ が有界で $I = T^{-1}T$ がコンパクトになり、無限次元ではありえません。$\\lambda \\ne 0$ の固有空間は有限次元で、ヴォルテラ作用素には固有値がまったくありません。`], [`For each $\\varepsilon > 0$ only finitely many eigenvalues satisfy $|\\lambda| > \\varepsilon$, otherwise $T$ would map an orthonormal sequence to one with no convergent subsequence.`, `各 $\\varepsilon > 0$ について $|\\lambda| > \\varepsilon$ となる固有値は有限個です。さもなければ $T$ は正規直交列を、収束する部分列をもたない列へ写してしまいます。`], [`The basis vectors $e_k$ are bounded but $\\|e_k - e_j\\| = \\sqrt2$, so the identity maps the unit ball onto a non-compact set; the Volterra operator is quasinilpotent.`, `基底ベクトル $e_k$ は有界ですが $\\|e_k - e_j\\| = \\sqrt2$ なので、恒等写像は単位球をコンパクトでない集合へ写します。ヴォルテラ作用素は準べき零です。`], [`Truncating after $m$ entries gives finite-rank operators within $\\sup_{k>m}|d_k| \\to 0$ in norm; with $d_k = 1/2$ the operator is $\\tfrac12 I$, not compact.`, `$m$ 成分で打ち切ると、ノルムで $\\sup_{k>m}|d_k| \\to 0$ 以内の有限階数作用素が得られます。$d_k = 1/2$ では作用素は $\\tfrac12 I$ でコンパクトではありません。`]][which], ['That is the statement that holds; the others fail for the reasons given.', 'これが成り立つ主張で、ほかは上の理由で成り立ちません。']],
      };
    },
  ];

  /* ---------------- hs-weak ---------------- */
  const pair = (k, a, b) => (S2 * (Math.cos(k * PI * a) - Math.cos(k * PI * b))) / (k * PI * (b - a));
  Q['hs-weak'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(1, 12), v = (S2 * (1 - (-1) ** k)) / (k * PI);
        return {
          q: [`For $e_n = \\sqrt2\\sin(n\\pi x)$ on $[0, 1]$, compute $\\langle e_{${k}}, 1\\rangle = \\int_0^1 e_{${k}}(x)\\,dx$.`, `$[0, 1]$ 上の $e_n = \\sqrt2\\sin(n\\pi x)$ について、$\\langle e_{${k}}, 1\\rangle = \\int_0^1 e_{${k}}(x)\\,dx$ を求めてください。`],
          a: { type: 'num', v, tol: 1e-4, show: k % 2 ? `\\tfrac{2\\sqrt2}{${k === 1 ? '' : k}\\pi}` : '0' },
          hint: ['$\\int_0^1\\sin(n\\pi x)\\,dx = \\tfrac{1 - \\cos n\\pi}{n\\pi}$.', '$\\int_0^1\\sin(n\\pi x)\\,dx = \\tfrac{1 - \\cos n\\pi}{n\\pi}$ です。'],
          sol: [[`$\\cos ${k}\\pi = ${k % 2 ? -1 : 1}$, so the integral is $\\sqrt2\\cdot\\tfrac{${k % 2 ? 2 : 0}}{${k}\\pi}$.`, `$\\cos ${k}\\pi = ${k % 2 ? -1 : 1}$ なので、積分は $\\sqrt2\\cdot\\tfrac{${k % 2 ? 2 : 0}}{${k}\\pi}$ です。`], [`That is $${n(v, 4)}$; these pairings with the constant $1$ tend to $0$ like $1/n$, one instance of $e_n \\rightharpoonup 0$.`, `これは $${n(v, 4)}$ です。定数 $1$ との内積は $1/n$ のように $0$ に近づき、$e_n \\rightharpoonup 0$ の一例です。`]],
          set: { n: k, a: 0, b: 1 },
        };
      }
      if (form === 1) {
        const k = r.int(1, 30), j = k + r.int(1, 20);
        return {
          q: [`In $L^2[0, 1]$, find $\\|e_{${k}} - e_{${j}}\\|$ for $e_n = \\sqrt2\\sin(n\\pi x)$.`, `$L^2[0, 1]$ で、$e_n = \\sqrt2\\sin(n\\pi x)$ について $\\|e_{${k}} - e_{${j}}\\|$ を求めてください。`],
          a: { type: 'num', v: S2, show: '\\sqrt2' },
          hint: ['Expand $\\|u - v\\|^2 = \\|u\\|^2 - 2\\langle u, v\\rangle + \\|v\\|^2$.', '$\\|u - v\\|^2 = \\|u\\|^2 - 2\\langle u, v\\rangle + \\|v\\|^2$ と展開します。'],
          sol: [['The $e_n$ are orthonormal, so the cross term vanishes and $\\|e_k - e_j\\|^2 = 1 + 1 = 2$.', '$e_n$ は正規直交なので交差項は消え、$\\|e_k - e_j\\|^2 = 1 + 1 = 2$ です。'], ['So the distance is $\\sqrt2$ for every pair: the sequence has no Cauchy subsequence, though it converges weakly.', 'したがってどの組でも距離は $\\sqrt2$ で、弱収束するのにコーシー部分列をもちません。']],
          set: { n: Math.min(60, k) },
        };
      }
      const ai = r.int(0, 14), a = ai / 20, b = (ai + r.int(1, 20 - ai)) / 20, v = 1 / Math.sqrt(b - a);
      return {
        q: [`What is the norm of the functional $\\varphi(f) = \\frac{1}{b - a}\\int_a^bf$ on $L^2[0, 1]$ for $a = ${n(a)}$, $b = ${n(b)}$?`, `$a = ${n(a)}$、$b = ${n(b)}$ のとき、$L^2[0, 1]$ 上の汎関数 $\\varphi(f) = \\frac{1}{b - a}\\int_a^bf$ のノルムはいくつですか。`],
        a: { type: 'num', v },
        hint: ['Riesz: $\\|\\varphi\\| = \\|g\\|$ for the representer $g$.', 'リース：表現元 $g$ について $\\|\\varphi\\| = \\|g\\|$ です。'],
        sol: [['The representer is $g = \\mathbf 1_{[a,b]}/(b - a)$, with $\\|g\\|^2 = \\tfrac{b - a}{(b - a)^2} = \\tfrac{1}{b - a}$.', '表現元は $g = \\mathbf 1_{[a,b]}/(b - a)$ で、$\\|g\\|^2 = \\tfrac{b - a}{(b - a)^2} = \\tfrac{1}{b - a}$ です。'], [`So $\\|\\varphi\\| = 1/\\sqrt{${n(b - a)}} = ${n(v, 4)}$: averaging over a shorter interval is a larger functional, attained at $f = g/\\|g\\|$.`, `よって $\\|\\varphi\\| = 1/\\sqrt{${n(b - a)}} = ${n(v, 4)}$ です。短い区間での平均ほど大きな汎関数で、$f = g/\\|g\\|$ で達成されます。`]],
        set: { a, b },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(1, 15), ai = r.int(0, 8), a = ai / 20, b = (ai + r.int(2, 10)) / 20, v = pair(k, a, b);
        return {
          q: [`Compute $\\langle e_{${k}}, g\\rangle$ for $e_n = \\sqrt2\\sin(n\\pi x)$ and $g = \\mathbf 1_{[a,b]}/(b - a)$ with $a = ${n(a)}$, $b = ${n(b)}$ (4 decimals).`, `$e_n = \\sqrt2\\sin(n\\pi x)$、$a = ${n(a)}$、$b = ${n(b)}$ の $g = \\mathbf 1_{[a,b]}/(b - a)$ について、$\\langle e_{${k}}, g\\rangle$ を求めてください（小数第 4 位まで）。`],
          a: { type: 'num', v, tol: 6e-4 },
          hint: ['$\\int_a^b\\sin(n\\pi x)\\,dx = \\tfrac{\\cos n\\pi a - \\cos n\\pi b}{n\\pi}$.', '$\\int_a^b\\sin(n\\pi x)\\,dx = \\tfrac{\\cos n\\pi a - \\cos n\\pi b}{n\\pi}$ です。'],
          sol: [[`$\\cos(${n(k * a, 4)}\\pi) = ${n(Math.cos(k * PI * a), 4)}$ and $\\cos(${n(k * b, 4)}\\pi) = ${n(Math.cos(k * PI * b), 4)}$.`, `$\\cos(${n(k * a, 4)}\\pi) = ${n(Math.cos(k * PI * a), 4)}$、$\\cos(${n(k * b, 4)}\\pi) = ${n(Math.cos(k * PI * b), 4)}$ です。`], [`So $\\langle e_{${k}}, g\\rangle = \\sqrt2\\cdot${n(Math.cos(k * PI * a) - Math.cos(k * PI * b), 4)}/(${k}\\pi\\cdot${n(b - a)}) = ${n(v, 4)}$, inside the envelope $2\\sqrt2/(n\\pi(b - a)) = ${n((2 * S2) / (k * PI * (b - a)), 4)}$.`, `よって $\\langle e_{${k}}, g\\rangle = \\sqrt2\\cdot${n(Math.cos(k * PI * a) - Math.cos(k * PI * b), 4)}/(${k}\\pi\\cdot${n(b - a)}) = ${n(v, 4)}$ で、包絡線 $2\\sqrt2/(n\\pi(b - a)) = ${n((2 * S2) / (k * PI * (b - a)), 4)}$ の内側にあります。`]],
          set: { n: k, a, b },
        };
      }
      if (form === 1) {
        const ai = r.int(0, 12), a = ai / 20, b = (ai + r.int(1, 8)) / 20;
        return {
          q: [`With $g = \\mathbf 1_{[a,b]}/(b - a)$, $a = ${n(a)}$, $b = ${n(b)}$, what is $\\sum_{n=1}^{\\infty}|\\langle e_n, g\\rangle|^2$ for the complete orthonormal system $e_n = \\sqrt2\\sin(n\\pi x)$?`, `$g = \\mathbf 1_{[a,b]}/(b - a)$、$a = ${n(a)}$、$b = ${n(b)}$ とします。完全正規直交系 $e_n = \\sqrt2\\sin(n\\pi x)$ について $\\sum_{n=1}^{\\infty}|\\langle e_n, g\\rangle|^2$ はいくつですか。`],
          a: { type: 'num', v: 1 / (b - a) },
          hint: ['Parseval for a complete system.', '完全系についてのパーセバルの等式です。'],
          sol: [['By Parseval the sum equals $\\|g\\|^2 = \\int_a^b\\tfrac{1}{(b - a)^2}\\,dx = \\tfrac{1}{b - a}$.', 'パーセバルの等式により、和は $\\|g\\|^2 = \\int_a^b\\tfrac{1}{(b - a)^2}\\,dx = \\tfrac{1}{b - a}$ に等しくなります。'], [`So the sum is $1/${n(b - a)} = ${n(1 / (b - a), 4)}$; the terms must tend to $0$, which is exactly $e_n \\rightharpoonup 0$ tested against $g$.`, `よって和は $1/${n(b - a)} = ${n(1 / (b - a), 4)}$ です。項は $0$ に近づかなければならず、それがまさに $g$ で試した $e_n \\rightharpoonup 0$ です。`]],
          set: { a, b },
        };
      }
      const pw = r.int(0, 4), v = 1 / Math.sqrt(2 * pw + 1);
      return {
        q: [`By the Riesz representation theorem, what is the norm of $\\varphi(f) = \\int_0^1 x^{${pw}}f(x)\\,dx$ on $L^2[0, 1]$?`, `リースの表現定理によると、$L^2[0, 1]$ 上の $\\varphi(f) = \\int_0^1 x^{${pw}}f(x)\\,dx$ のノルムはいくつですか。`],
        a: { type: 'num', v, show: `\\tfrac{1}{\\sqrt{${2 * pw + 1}}}` },
        hint: ['The representer is $g(x) = x^p$.', '表現元は $g(x) = x^p$ です。'],
        sol: [[`$\\varphi = \\langle\\cdot, g\\rangle$ with $g = x^{${pw}}$, and $\\|g\\|^2 = \\int_0^1x^{${2 * pw}}\\,dx = \\tfrac{1}{${2 * pw + 1}}$.`, `$\\varphi = \\langle\\cdot, g\\rangle$、$g = x^{${pw}}$ で、$\\|g\\|^2 = \\int_0^1x^{${2 * pw}}\\,dx = \\tfrac{1}{${2 * pw + 1}}$ です。`], [`So $\\|\\varphi\\| = 1/\\sqrt{${2 * pw + 1}} \\approx ${n(v, 4)}$, attained at $f = g/\\|g\\|$ (Cauchy–Schwarz with equality).`, `よって $\\|\\varphi\\| = 1/\\sqrt{${2 * pw + 1}} \\approx ${n(v, 4)}$ で、$f = g/\\|g\\|$ で達成されます（等号の成り立つコーシー–シュワルツの不等式）。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const which = r.int(0, 3);
        const S = [['$f_n = e_n/n$', 0, 'Converges in norm to $0$, since $\\|e_n/n\\| = 1/n$.', '$\\|e_n/n\\| = 1/n$ なので、ノルムで $0$ に収束します。'], ['$f_n = e_n$', 1, 'Converges weakly to $0$ (Bessel), but $\\|e_n\\| = 1$, so not in norm.', '弱収束で $0$ に近づきますが（ベッセル）、$\\|e_n\\| = 1$ なのでノルムでは収束しません。'], ['$f_n = \\sqrt n\\,e_n$', 2, 'Unbounded, $\\|f_n\\| = \\sqrt n$; a weakly convergent sequence is bounded (uniform boundedness), so it does not converge weakly.', '$\\|f_n\\| = \\sqrt n$ で有界ではありません。弱収束する列は有界なので（一様有界性）、弱収束しません。'], ['$f_n = e_1 + e_n$', 1, 'Converges weakly to $e_1$, but $\\|f_n - e_1\\| = 1$ for $n \\ge 2$.', '$e_1$ に弱収束しますが、$n \\ge 2$ で $\\|f_n - e_1\\| = 1$ です。']][which];
        return {
          q: [`In $L^2[0, 1]$ with $e_n = \\sqrt2\\sin(n\\pi x)$, how does the sequence ${S[0]} behave?`, `$e_n = \\sqrt2\\sin(n\\pi x)$ とする $L^2[0, 1]$ で、列 ${S[0]} はどう振る舞いますか。`],
          a: { type: 'choice', opts: [['It converges in norm', 'ノルムで収束する'], ['It converges weakly but not in norm', '弱収束するがノルムでは収束しない'], ['It does not converge weakly', '弱収束しない']], v: S[1], fixed: true },
          hint: ['Check the norms first, then the pairings $\\langle f_n, g\\rangle$.', 'まずノルムを、次に内積 $\\langle f_n, g\\rangle$ を調べます。'],
          sol: [[S[2], S[3]], ['Norm convergence implies weak convergence, and weak convergence plus convergence of the norms gives norm convergence back.', 'ノルム収束は弱収束を導き、弱収束にノルムの収束が加わるとノルム収束が戻ってきます。']],
        };
      }
      const ai = r.int(0, 10), a = ai / 20, b = (ai + r.int(2, 10)) / 20, eps = r.pick([0.05, 0.02, 0.01]), N = Math.floor((2 * S2) / (PI * (b - a) * eps)) + 1;
      return {
        q: [`For $g = \\mathbf 1_{[a,b]}/(b - a)$ with $a = ${n(a)}$, $b = ${n(b)}$, the bound $|\\langle e_n, g\\rangle| \\le \\tfrac{2\\sqrt2}{n\\pi(b - a)}$ holds. What is the smallest $n$ for which this bound guarantees $|\\langle e_n, g\\rangle| < ${n(eps)}$?`, `$a = ${n(a)}$、$b = ${n(b)}$ の $g = \\mathbf 1_{[a,b]}/(b - a)$ について、$|\\langle e_n, g\\rangle| \\le \\tfrac{2\\sqrt2}{n\\pi(b - a)}$ が成り立ちます。この上界が $|\\langle e_n, g\\rangle| < ${n(eps)}$ を保証する最小の $n$ はいくつですか。`],
        a: { type: 'int', v: N },
        hint: ['Solve $\\tfrac{2\\sqrt2}{n\\pi(b - a)} < \\varepsilon$ for $n$.', '$\\tfrac{2\\sqrt2}{n\\pi(b - a)} < \\varepsilon$ を $n$ について解きます。'],
        sol: [[`We need $n > \\tfrac{2\\sqrt2}{\\pi(b - a)\\varepsilon} = ${n((2 * S2) / (PI * (b - a) * eps), 4)}$.`, `$n > \\tfrac{2\\sqrt2}{\\pi(b - a)\\varepsilon} = ${n((2 * S2) / (PI * (b - a) * eps), 4)}$ が必要です。`], [`So $n = ${N}$. The rate depends on $g$: no single $n$ works for every $g$ in the unit ball, which is why weak convergence is not uniform, and not norm convergence.`, `よって $n = ${N}$ です。速さは $g$ によります。単位球のすべての $g$ に通用する $n$ はなく、そのため弱収束は一様ではなく、ノルム収束でもありません。`]],
        ...(N <= 60 ? { set: { n: N, a, b } } : { set: { a, b } }),
      };
    },
  ];
})();
