'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;

  /* ---------- shared mathematics (independent of the topic module) ---------- */
  const PI = Math.PI, SQ2PI = Math.sqrt(2 * PI);
  const fact = (m) => { let f = 1; for (let i = 2; i <= m; i++) f *= i; return f; };
  const stir = (m) => Math.sqrt(2 * PI * m) * (m / Math.E) ** m;
  const relErr = (m) => stir(m) / fact(m) - 1;
  const term = (k, x) => fact(k) / x ** (k + 1);
  const partial = (N, x) => { let s = 0; for (let k = 0; k < N; k++) s += (k % 2 ? -1 : 1) * term(k, x); return s; };
  const airyPos = (x) => Math.exp((-2 / 3) * x ** 1.5) / (2 * Math.sqrt(PI) * x ** 0.25);
  const airyNeg = (x) => { const a = Math.abs(x), z = (2 / 3) * a ** 1.5; return Math.sin(z + PI / 4) / (Math.sqrt(PI) * a ** 0.25); };

  /* ---------------- am-stirling ---------------- */
  Q['am-stirling'] = [
    (r) => {
      const form = r.int(0, 2), m = r.pick([5, 6, 7, 8, 10, 12]);
      if (form === 0) {
        const v = stir(m);
        return {
          q: [`Use Stirling's formula $n!\\approx\\sqrt{2\\pi n}\\,(n/e)^n$ to approximate $${m}!$.`, `スターリングの公式 $n!\\approx\\sqrt{2\\pi n}\\,(n/e)^n$ を使って $${m}!$ を近似してください。`],
          a: { type: 'num', v, rel: 0.001 },
          hint: ['Compute $(n/e)^n$ and multiply by $\\sqrt{2\\pi n}$.', '$(n/e)^n$ を計算し、$\\sqrt{2\\pi n}$ を掛けます。'],
          sol: [[`$\\sqrt{2\\pi\\cdot${m}}=${n(Math.sqrt(2 * PI * m), 4)}$ and $(${m}/e)^{${m}}=${n((m / Math.E) ** m, 5)}$.`, `$\\sqrt{2\\pi\\cdot${m}}=${n(Math.sqrt(2 * PI * m), 4)}$、$(${m}/e)^{${m}}=${n((m / Math.E) ** m, 5)}$ です。`], [`The product is $${n(v, 6)}$, against $${m}!=${fact(m)}$: about $${n(-relErr(m) * 100, 3)}\\%$ low, close to $1/12n$.`, `積は $${n(v, 6)}$ で、$${m}!=${fact(m)}$ と比べて約 $${n(-relErr(m) * 100, 3)}\\%$ 小さく、$1/12n$ に近い値です。`]],
          set: { n: m, K: 0 },
        };
      }
      if (form === 1) {
        const mm = r.pick([5, 10, 20, 25, 50]), v = 100 / (12 * mm);
        return {
          q: [`To leading order, by what percentage does Stirling's formula underestimate $${mm}!$? Give 3 decimals.`, `主要項の近似で、スターリングの公式は $${mm}!$ を何パーセント小さく見積もりますか。小数第 3 位まで求めてください。`],
          a: { type: 'num', v, tol: 0.001, unit: ['%', '%'] },
          hint: ['The first correction factor is $1+\\tfrac{1}{12n}$.', '最初の補正因子は $1+\\tfrac{1}{12n}$ です。'],
          sol: [[`$n!\\approx\\sqrt{2\\pi n}(n/e)^n(1+\\tfrac{1}{12n})$, so the plain formula is low by about $1/12n=1/${12 * mm}$.`, `$n!\\approx\\sqrt{2\\pi n}(n/e)^n(1+\\tfrac{1}{12n})$ なので、補正なしの公式は約 $1/12n=1/${12 * mm}$ だけ小さくなります。`], [`That is $${v.toFixed(3)}\\%$; the relative error falls like $1/n$ even though the absolute error grows.`, `これは $${v.toFixed(3)}\\%$ です。絶対誤差は大きくなっても、相対誤差は $1/n$ のように減ります。`]],
          set: { n: mm, K: 0 },
        };
      }
      const mm = r.pick([4, 9, 16, 25, 100]), v = 1 / Math.sqrt(mm);
      return {
        q: [`In $n!=n^{n+1}\\int_0^\\infty e^{n(\\ln s-s)}ds$, the integrand near $s=1$ is $\\approx e^{-n(s-1)^2/2}$. What is the standard deviation of this Gaussian for $n=${mm}$?`, `$n!=n^{n+1}\\int_0^\\infty e^{n(\\ln s-s)}ds$ の被積分関数は、$s=1$ の近くで $\\approx e^{-n(s-1)^2/2}$ です。$n=${mm}$ のとき、このガウス関数の標準偏差はいくつですか。`],
        a: { type: 'num', v, rel: 0.001 },
        hint: ['Compare with $e^{-(s-1)^2/2\\sigma^2}$.', '$e^{-(s-1)^2/2\\sigma^2}$ と比べます。'],
        sol: [[`$n(s-1)^2/2=(s-1)^2/2\\sigma^2$ gives $\\sigma=1/\\sqrt n$.`, `$n(s-1)^2/2=(s-1)^2/2\\sigma^2$ から $\\sigma=1/\\sqrt n$ です。`], [`$\\sigma=1/\\sqrt{${mm}}=${n(v)}$: the peak narrows, which is why the Gaussian approximation improves.`, `$\\sigma=1/\\sqrt{${mm}}=${n(v)}$ です。山が細くなるので、ガウス近似は良くなります。`]],
        set: { n: mm },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.pick([3, 4, 5, 6, 8]), v = stir(m) * (1 + 1 / (12 * m));
        return {
          q: [`Approximate $${m}!$ by $\\sqrt{2\\pi n}(n/e)^n\\big(1+\\tfrac{1}{12n}\\big)$ and give the relative error in percent (3 significant figures, signed).`, `$${m}!$ を $\\sqrt{2\\pi n}(n/e)^n\\big(1+\\tfrac{1}{12n}\\big)$ で近似し、相対誤差を符号つきのパーセントで有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: (v / fact(m) - 1) * 100, rel: 0.01, unit: ['%', '%'] },
          hint: ['Compute the formula, divide by the exact factorial, subtract 1.', '公式の値を計算し、正確な階乗で割って 1 を引きます。'],
          sol: [[`The corrected formula gives $${n(v, 7)}$; $${m}!=${fact(m)}$.`, `補正した公式は $${n(v, 7)}$ を与え、$${m}!=${fact(m)}$ です。`], [`Relative error $${n((v / fact(m) - 1) * 100, 3)}\\%$, of order $1/288n^2$: one correction term already gives three or four correct digits.`, `相対誤差は $${n((v / fact(m) - 1) * 100, 3)}\\%$ で、$1/288n^2$ の程度です。補正 1 項だけで 3、4 桁正しくなります。`]],
          set: { n: m, K: 1 },
        };
      }
      if (form === 1) {
        const a = r.int(1, 3), lam = r.pick([5, 10, 20]), v = Math.exp(a * lam) * Math.sqrt((2 * PI) / (a * lam));
        return {
          q: [`Use Laplace's method to approximate $\\int_{-\\pi}^{\\pi}e^{${lam}\\cdot${a}\\cos t}\\,dt$ (4 significant figures).`, `ラプラスの方法を使って $\\int_{-\\pi}^{\\pi}e^{${lam}\\cdot${a}\\cos t}\\,dt$ を近似してください（有効数字 4 桁）。`],
          a: { type: 'num', v, rel: 0.002 },
          hint: ['The maximum of $\\cos t$ is at $t=0$, where its second derivative is $-1$.', '$\\cos t$ の最大は $t=0$ にあり、そこでの 2 階導関数は $-1$ です。'],
          sol: [[`Near $0$, $${a === 1 ? '' : a}\\cos t\\approx${a}-\\tfrac{${a}}{2}t^2$, so $I\\approx e^{${a * lam}}\\int e^{-${a * lam}t^2/2}dt=e^{${a * lam}}\\sqrt{2\\pi/${a * lam}}$.`, `$0$ の近くで $${a === 1 ? '' : a}\\cos t\\approx${a}-\\tfrac{${a}}{2}t^2$ なので $I\\approx e^{${a * lam}}\\int e^{-${a * lam}t^2/2}dt=e^{${a * lam}}\\sqrt{2\\pi/${a * lam}}$ です。`], [`$I\\approx${sig(v, 4)}$; the exact value is $2\\pi I_0(${a * lam})$, larger by a relative $1/(8\\cdot${a * lam})$ to leading order.`, `$I\\approx${sig(v, 4)}$ です。厳密な値は $2\\pi I_0(${a * lam})$ で、主要項では相対的に $1/(8\\cdot${a * lam})$ だけ大きくなります。`]],
        };
      }
      const m = r.pick([5, 10, 20, 30]), v = (4 ** m) / Math.sqrt(PI * m);
      return {
        q: [`Use Stirling's formula to approximate the central binomial coefficient $\\binom{${2 * m}}{${m}}$ (4 significant figures).`, `スターリングの公式を使って中央二項係数 $\\binom{${2 * m}}{${m}}$ を近似してください（有効数字 4 桁）。`],
        a: { type: 'num', v, rel: 0.002 },
        hint: ['Write it as $(2n)!/(n!)^2$ and apply the formula to each factorial.', '$(2n)!/(n!)^2$ と書き、それぞれの階乗に公式を使います。'],
        sol: [['$\\frac{\\sqrt{4\\pi n}(2n/e)^{2n}}{2\\pi n\\,(n/e)^{2n}}=\\frac{4^n}{\\sqrt{\\pi n}}$.', '$\\frac{\\sqrt{4\\pi n}(2n/e)^{2n}}{2\\pi n\\,(n/e)^{2n}}=\\frac{4^n}{\\sqrt{\\pi n}}$ です。'], [`With $n=${m}$: $4^{${m}}/\\sqrt{${m}\\pi}=${sig(v, 4)}$, within about $1/8n$ of the exact value.`, `$n=${m}$ では $4^{${m}}/\\sqrt{${m}\\pi}=${sig(v, 4)}$ で、厳密な値との差は相対的に約 $1/8n$ です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.int(1, 3);
        return {
          q: [`Give the leading Laplace approximation of $I(x)=\\int_0^{\\pi}e^{${a === 1 ? '' : a}x\\sin t}\\,dt$ as $x\\to\\infty$, as a function of $x$.`, `$x\\to\\infty$ での $I(x)=\\int_0^{\\pi}e^{${a === 1 ? '' : a}x\\sin t}\\,dt$ のラプラス近似の主要項を、$x$ の関数として答えてください。`],
          a: { type: 'expr', v: `exp(${a}*x)*sqrt(2*pi/(${a}*x))`, vars: ['x'], dom: { x: [0.5, 3] }, lhs: ['$I(x)\\sim$', '$I(x)\\sim$'] },
          hint: ['Expand $\\sin t$ around its maximum $t=\\pi/2$.', '$\\sin t$ を最大点 $t=\\pi/2$ のまわりで展開します。'],
          sol: [[`$\\sin t\\approx1-\\tfrac12(t-\\tfrac\\pi2)^2$, an interior maximum with second derivative $-1$.`, `$\\sin t\\approx1-\\tfrac12(t-\\tfrac\\pi2)^2$ で、2 階導関数が $-1$ の内部の最大点です。`], [`So $I\\sim e^{${a}x}\\sqrt{2\\pi/${a}x}$: exponential growth times the Gaussian width.`, `したがって $I\\sim e^{${a}x}\\sqrt{2\\pi/${a}x}$ で、指数関数的な増大にガウス関数の幅が掛かっています。`]],
        };
      }
      if (form === 1) {
        const p = r.pick([2, 1, 0.5, 0.25]); let m = 1; while (Math.abs(relErr(m)) >= p / 100) m++;
        return {
          q: [`What is the smallest $n$ for which Stirling's formula, without corrections, is within $${p}\\%$ of $n!$?`, `補正なしのスターリングの公式が $n!$ との差 $${p}\\%$ 以内に入る最小の $n$ はいくつですか。`],
          a: { type: 'int', v: m },
          hint: ['The relative error is close to $1/12n$; check the neighbours exactly.', '相対誤差は $1/12n$ に近い値です。近くの値は正確に確かめます。'],
          sol: [[`$1/12n<${p / 100}$ suggests $n>${n(100 / (12 * p), 4)}$.`, `$1/12n<${p / 100}$ から $n>${n(100 / (12 * p), 4)}$ と見当がつきます。`], [`Exactly: at $n=${m}$ the error is $${n(-relErr(m) * 100, 3)}\\%$${m > 1 ? `, while at $n=${m - 1}$ it is $${n(-relErr(m - 1) * 100, 3)}\\%$` : ''}. So $n=${m}$.`, `正確には、$n=${m}$ で誤差は $${n(-relErr(m) * 100, 3)}\\%$${m > 1 ? `、$n=${m - 1}$ では $${n(-relErr(m - 1) * 100, 3)}\\%$` : ''} です。したがって $n=${m}$ です。`]],
          set: { n: Math.min(100, m), K: 0 },
        };
      }
      const K = r.int(0, 2);
      return {
        q: [`With $K=${K}$ correction terms the relative error of Stirling's series falls like $n^{-${K + 1}}$. By what factor does it shrink when $n$ doubles?`, `補正の項が $K=${K}$ 個のとき、スターリングの級数の相対誤差は $n^{-${K + 1}}$ のように減ります。$n$ を 2 倍にすると、誤差は何分の 1 になりますか。`],
        a: { type: 'int', v: 2 ** (K + 1) },
        hint: ['Compare $(2n)^{-p}$ with $n^{-p}$.', '$(2n)^{-p}$ と $n^{-p}$ を比べます。'],
        sol: [[`$(2n)^{-${K + 1}}/n^{-${K + 1}}=2^{-${K + 1}}$.`, `$(2n)^{-${K + 1}}/n^{-${K + 1}}=2^{-${K + 1}}$ です。`], [`So the error shrinks by $${2 ** (K + 1)}$: on the log-log chart the curve for $K=${K}$ has slope $-${K + 1}$.`, `したがって誤差は $${2 ** (K + 1)}$ 分の 1 になります。両対数の図で $K=${K}$ の曲線の傾きは $-${K + 1}$ です。`]],
        set: { K },
      };
    },
  ];

  /* ---------------- am-saddle ---------------- */
  Q['am-saddle'] = [
    (r) => {
      const form = r.int(0, 2), x = r.pick([1, 2, 2.25, 3, 4]);
      if (form === 0) {
        const neg = r.chance(0.5), v = Math.sqrt(x);
        return {
          q: [neg ? `For $\\varphi(t)=t^3/3-xt$ with $x=-${x}$, the saddles lie on the imaginary axis at $t=\\pm ib$. Find $b>0$.` : `For $\\varphi(t)=t^3/3-xt$ with $x=${x}$, find the positive saddle point $t_0$.`, neg ? `$\\varphi(t)=t^3/3-xt$、$x=-${x}$ のとき、鞍点は虚軸上の $t=\\pm ib$ にあります。$b>0$ を求めてください。` : `$\\varphi(t)=t^3/3-xt$、$x=${x}$ のとき、正の鞍点 $t_0$ を求めてください。`],
          a: { type: 'num', v, rel: 0.001 },
          hint: ['Solve $\\varphi\'(t)=t^2-x=0$.', '$\\varphi\'(t)=t^2-x=0$ を解きます。'],
          sol: [[neg ? `$t^2=-${x}$ gives $t=\\pm i\\sqrt{${x}}$.` : `$t^2=${x}$ gives $t=\\pm\\sqrt{${x}}$.`, neg ? `$t^2=-${x}$ から $t=\\pm i\\sqrt{${x}}$ です。` : `$t^2=${x}$ から $t=\\pm\\sqrt{${x}}$ です。`], [neg ? `$b=${n(v, 4)}$: two saddles at equal height, whose contributions interfere into the oscillation of $\\operatorname{Ai}$.` : `$t_0=${n(v, 4)}$: the saddle the contour crosses, where the integrand is concentrated.`, neg ? `$b=${n(v, 4)}$ です。同じ高さの 2 つの鞍点で、その寄与が干渉して $\\operatorname{Ai}$ の振動になります。` : `$t_0=${n(v, 4)}$ です。積分路が越える鞍点で、被積分関数はそこに集中します。`]],
          set: { x: neg ? -x : x },
        };
      }
      if (form === 1) {
        const v = (-2 / 3) * x ** 1.5;
        return {
          q: [`Evaluate $\\varphi(t_0)$ at the saddle $t_0=\\sqrt x$ of $\\varphi(t)=t^3/3-xt$ for $x=${x}$ (4 decimals).`, `$x=${x}$ のとき、$\\varphi(t)=t^3/3-xt$ の鞍点 $t_0=\\sqrt x$ での $\\varphi(t_0)$ を小数第 4 位まで求めてください。`],
          a: { type: 'num', v, tol: 1e-4 },
          hint: ['Substitute $t_0^3=x\\sqrt x$.', '$t_0^3=x\\sqrt x$ を代入します。'],
          sol: [['$\\varphi(\\sqrt x)=\\tfrac13x^{3/2}-x^{3/2}=-\\tfrac23x^{3/2}$.', '$\\varphi(\\sqrt x)=\\tfrac13x^{3/2}-x^{3/2}=-\\tfrac23x^{3/2}$ です。'], [`$=${v.toFixed(4)}$, so $e^{\\varphi(t_0)}=e^{-\\zeta}$ sets the exponential smallness of $\\operatorname{Ai}(${x})$.`, `$=${v.toFixed(4)}$ で、$e^{\\varphi(t_0)}=e^{-\\zeta}$ が $\\operatorname{Ai}(${x})$ の指数関数的な小ささを決めます。`]],
          set: { x },
        };
      }
      const v = 2 * Math.sqrt(x);
      return {
        q: [`What is $\\varphi''(t_0)$ at the saddle $t_0=\\sqrt x$ of $\\varphi(t)=t^3/3-xt$, for $x=${x}$?`, `$x=${x}$ のとき、$\\varphi(t)=t^3/3-xt$ の鞍点 $t_0=\\sqrt x$ での $\\varphi''(t_0)$ はいくつですか。`],
        a: { type: 'num', v, rel: 0.001 },
        hint: ['$\\varphi\'\'(t)=2t$.', '$\\varphi\'\'(t)=2t$ です。'],
        sol: [[`$\\varphi''(\\sqrt{${x}})=2\\sqrt{${x}}=${n(v, 4)}$.`, `$\\varphi''(\\sqrt{${x}})=2\\sqrt{${x}}=${n(v, 4)}$ です。`], ['It sets the width $1/\\sqrt{\\varphi\'\'}$ of the Gaussian along the path of steepest descent.', 'これが最急降下路に沿ったガウス関数の幅 $1/\\sqrt{\\varphi\'\'}$ を決めます。']],
        set: { x },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const x = r.pick([1.5, 2, 3, 4, 5]), v = airyPos(x);
        return {
          q: [`Use $\\operatorname{Ai}(x)\\approx e^{-\\zeta}/(2\\sqrt\\pi\\,x^{1/4})$, $\\zeta=\\tfrac23x^{3/2}$, to estimate $\\operatorname{Ai}(${x})$ (4 significant figures).`, `$\\operatorname{Ai}(x)\\approx e^{-\\zeta}/(2\\sqrt\\pi\\,x^{1/4})$（$\\zeta=\\tfrac23x^{3/2}$）を使って $\\operatorname{Ai}(${x})$ を見積もってください（有効数字 4 桁）。`],
          a: { type: 'num', v, rel: 0.002 },
          hint: ['Compute $\\zeta$ first.', 'まず $\\zeta$ を計算します。'],
          sol: [[`$\\zeta=\\tfrac23\\cdot${x}^{3/2}=${n((2 / 3) * x ** 1.5, 4)}$ and $x^{1/4}=${n(x ** 0.25, 4)}$.`, `$\\zeta=\\tfrac23\\cdot${x}^{3/2}=${n((2 / 3) * x ** 1.5, 4)}$、$x^{1/4}=${n(x ** 0.25, 4)}$ です。`], [`$\\operatorname{Ai}(${x})\\approx${sig(v, 4)}$, slightly too large; the next factor $1-\\tfrac{5}{72\\zeta}$ corrects it by $${n((500 / 72) / ((2 / 3) * x ** 1.5), 3)}\\%$.`, `$\\operatorname{Ai}(${x})\\approx${sig(v, 4)}$ で、少し大きすぎます。次の因子 $1-\\tfrac{5}{72\\zeta}$ が $${n((500 / 72) / ((2 / 3) * x ** 1.5), 3)}\\%$ 補正します。`]],
          set: { x },
        };
      }
      if (form === 1) {
        const x = r.pick([3, 4, 5, 6]), v = airyNeg(-x);
        return {
          q: [`Use the two-saddle formula $\\operatorname{Ai}(-x)\\approx\\sin(\\zeta+\\pi/4)/(\\sqrt\\pi\\,x^{1/4})$, $\\zeta=\\tfrac23x^{3/2}$, to estimate $\\operatorname{Ai}(-${x})$ (3 decimals).`, `2 つの鞍点の公式 $\\operatorname{Ai}(-x)\\approx\\sin(\\zeta+\\pi/4)/(\\sqrt\\pi\\,x^{1/4})$（$\\zeta=\\tfrac23x^{3/2}$）を使って $\\operatorname{Ai}(-${x})$ を小数第 3 位まで見積もってください。`],
          a: { type: 'num', v, tol: 0.002 },
          hint: ['The sine is of $\\zeta+\\pi/4$ in radians.', '正弦の引数 $\\zeta+\\pi/4$ はラジアンです。'],
          sol: [[`$\\zeta=${n((2 / 3) * x ** 1.5, 4)}$, $\\sin(\\zeta+\\pi/4)=${n(Math.sin((2 / 3) * x ** 1.5 + PI / 4), 4)}$, $\\sqrt\\pi\\,x^{1/4}=${n(Math.sqrt(PI) * x ** 0.25, 4)}$.`, `$\\zeta=${n((2 / 3) * x ** 1.5, 4)}$、$\\sin(\\zeta+\\pi/4)=${n(Math.sin((2 / 3) * x ** 1.5 + PI / 4), 4)}$、$\\sqrt\\pi\\,x^{1/4}=${n(Math.sqrt(PI) * x ** 0.25, 4)}$ です。`], [`$\\operatorname{Ai}(-${x})\\approx${v.toFixed(3)}$: the two saddles' contributions $e^{\\pm i\\zeta}$ combine into this sine.`, `$\\operatorname{Ai}(-${x})\\approx${v.toFixed(3)}$ です。2 つの鞍点の寄与 $e^{\\pm i\\zeta}$ が合わさってこの正弦になります。`]],
          set: { x: -x },
        };
      }
      const k = r.int(1, 4), v = ((3 * PI * (4 * k - 1)) / 8) ** (2 / 3);
      return {
        q: [`The two-saddle formula vanishes when $\\zeta+\\pi/4=k\\pi$. Estimate the $${k}$${k === 1 ? 'st' : k === 2 ? 'nd' : k === 3 ? 'rd' : 'th'} zero $-a_{${k}}$ of $\\operatorname{Ai}$; give $a_{${k}}$ to 3 decimals.`, `2 つの鞍点の公式は $\\zeta+\\pi/4=k\\pi$ で 0 になります。$\\operatorname{Ai}$ の $${k}$ 番目の零点 $-a_{${k}}$ を見積もり、$a_{${k}}$ を小数第 3 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.002 },
        hint: ['Solve $\\tfrac23a^{3/2}=(k-\\tfrac14)\\pi$.', '$\\tfrac23a^{3/2}=(k-\\tfrac14)\\pi$ を解きます。'],
        sol: [[`$a^{3/2}=\\tfrac32(${k}-\\tfrac14)\\pi=${n(1.5 * (k - 0.25) * PI, 4)}$.`, `$a^{3/2}=\\tfrac32(${k}-\\tfrac14)\\pi=${n(1.5 * (k - 0.25) * PI, 4)}$ です。`], [`$a_{${k}}\\approx${v.toFixed(3)}$${k === 1 ? ', against the true $2.338$: good even for the first zero, and better for each later one.' : '; the estimate improves with $k$ as the zeros move to large $|x|$.'}`, `$a_{${k}}\\approx${v.toFixed(3)}$ です。${k === 1 ? '真の値 $2.338$ と比べて、最初の零点でもよく、後の零点ほどさらに良くなります。' : '零点が大きな $|x|$ へ移るので、$k$ とともに見積もりは良くなります。'}`]],
        ...(v <= 6 ? { set: { x: -Math.round(v * 20) / 20 } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        return {
          q: ['Give the leading saddle-point approximation of $\\operatorname{Ai}(x)$ for large positive $x$, as a function of $x$.', '大きな正の $x$ での $\\operatorname{Ai}(x)$ の鞍点近似の主要項を、$x$ の関数として答えてください。'],
          a: { type: 'expr', v: 'exp(-2/3*x^(3/2))/(2*sqrt(pi)*x^(1/4))', vars: ['x'], dom: { x: [0.5, 4] }, lhs: ['$\\operatorname{Ai}(x)\\sim$', '$\\operatorname{Ai}(x)\\sim$'] },
          hint: ['$\\frac{1}{2\\pi i}e^{\\varphi(t_0)}\\int e^{\\varphi\'\'(t_0)(iy)^2/2}\\,i\\,dy$ along the vertical steepest descent direction.', '縦向きの最急降下方向に沿って $\\frac{1}{2\\pi i}e^{\\varphi(t_0)}\\int e^{\\varphi\'\'(t_0)(iy)^2/2}\\,i\\,dy$ です。'],
          sol: [['At $t_0=\\sqrt x$: $\\varphi=-\\tfrac23x^{3/2}$, $\\varphi\'\'=2\\sqrt x$, and the Gaussian integral is $\\sqrt{2\\pi/2\\sqrt x}$.', '$t_0=\\sqrt x$ で $\\varphi=-\\tfrac23x^{3/2}$、$\\varphi\'\'=2\\sqrt x$ で、ガウス積分は $\\sqrt{2\\pi/2\\sqrt x}$ です。'], ['$\\operatorname{Ai}(x)\\sim\\frac{1}{2\\pi}e^{-\\frac23x^{3/2}}\\sqrt{\\frac{\\pi}{\\sqrt x}}=\\frac{e^{-\\frac23x^{3/2}}}{2\\sqrt\\pi\\,x^{1/4}}$.', '$\\operatorname{Ai}(x)\\sim\\frac{1}{2\\pi}e^{-\\frac23x^{3/2}}\\sqrt{\\frac{\\pi}{\\sqrt x}}=\\frac{e^{-\\frac23x^{3/2}}}{2\\sqrt\\pi\\,x^{1/4}}$ です。']],
          set: { x: 3 },
        };
      }
      if (form === 1) {
        const al = r.pick([0, 90, 180, -90, 60, 120]), v = (((180 - al) / 2) % 180 + 180) % 180;
        return {
          q: [`At a saddle $t_0$ of an analytic $\\varphi$, $\\varphi''(t_0)=2e^{i\\cdot${al}^\\circ}$. At what angle $\\theta\\in[0^\\circ,180^\\circ)$ does the path of steepest descent leave $t_0$ (the other direction is $\\theta+180^\\circ$)?`, `解析関数 $\\varphi$ の鞍点 $t_0$ で $\\varphi''(t_0)=2e^{i\\cdot${al}^\\circ}$ です。最急降下路は $t_0$ からどの角度 $\\theta\\in[0^\\circ,180^\\circ)$ で出ていきますか（もう一方の向きは $\\theta+180^\\circ$ です）。`],
          a: { type: 'num', v, tol: 0.5, unit: ['°', '°'] },
          hint: ['Along $t=t_0+se^{i\\theta}$, $\\varphi-\\varphi(t_0)\\approx\\tfrac12\\varphi\'\'s^2e^{2i\\theta}$ must be real and negative.', '$t=t_0+se^{i\\theta}$ に沿って $\\varphi-\\varphi(t_0)\\approx\\tfrac12\\varphi\'\'s^2e^{2i\\theta}$ が負の実数でなければなりません。'],
          sol: [[`We need $${al}^\\circ+2\\theta=180^\\circ\\pmod{360^\\circ}$, so $\\theta=${n((180 - al) / 2)}^\\circ$ modulo $180^\\circ$.`, `$${al}^\\circ+2\\theta=180^\\circ\\pmod{360^\\circ}$ が必要なので、$180^\\circ$ を法として $\\theta=${n((180 - al) / 2)}^\\circ$ です。`], [`$\\theta=${n(v)}^\\circ$. ${al === 0 ? 'For Airy with $x>0$ the path crosses the real saddle vertically.' : al === 90 ? 'For Airy with $x<0$ the upper saddle is crossed at $45^\\circ$.' : 'Along this direction Im φ is constant, so the integrand does not oscillate.'.replace('Im φ', '$\\operatorname{Im}\\varphi$')}`, `$\\theta=${n(v)}^\\circ$ です。${al === 0 ? '$x>0$ のエアリー関数では、積分路は実軸上の鞍点を垂直に越えます。' : al === 90 ? '$x<0$ のエアリー関数では、上の鞍点を $45^\\circ$ で越えます。' : 'この方向では $\\operatorname{Im}\\varphi$ が一定なので、被積分関数は振動しません。'}`]],
        };
      }
      const p = r.pick([5, 2, 1, 0.5]), z = 500 / (72 * p), v = (1.5 * z) ** (2 / 3);
      return {
        q: [`The leading correction to the saddle formula for $\\operatorname{Ai}(x)$, $x>0$, is the factor $1-\\tfrac{5}{72\\zeta}$. Above what $x$ is it smaller than $${p}\\%$? Give 2 decimals.`, `$x>0$ での $\\operatorname{Ai}(x)$ の鞍点の公式に対する最初の補正は因子 $1-\\tfrac{5}{72\\zeta}$ です。それが $${p}\\%$ より小さくなるのは $x$ がいくつより大きいときですか。小数第 2 位まで求めてください。`],
        a: { type: 'num', v, tol: 0.01 },
        hint: ['Solve $5/72\\zeta=p/100$ for $\\zeta$, then $\\zeta=\\tfrac23x^{3/2}$ for $x$.', '$5/72\\zeta=p/100$ を $\\zeta$ について解き、$\\zeta=\\tfrac23x^{3/2}$ を $x$ について解きます。'],
        sol: [[`$\\zeta=500/(72\\cdot${p})=${n(z, 4)}$.`, `$\\zeta=500/(72\\cdot${p})=${n(z, 4)}$ です。`], [`$x=(\\tfrac32\\zeta)^{2/3}=${v.toFixed(2)}$: the expansion parameter is $1/\\zeta$, not $1/x$, so accuracy improves quickly with $x$.`, `$x=(\\tfrac32\\zeta)^{2/3}=${v.toFixed(2)}$ です。展開のパラメータは $1/x$ ではなく $1/\\zeta$ なので、精度は $x$ とともに速く良くなります。`]],
        ...(v <= 5 ? { set: { x: Math.round(v * 20) / 20 } } : {}),
      };
    },
  ];

  /* ---------------- am-series ---------------- */
  Q['am-series'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const x = r.pick([4, 5, 8, 10]), k = r.int(2, 6), v = term(k, x);
        return {
          q: [`In $F(x)\\sim\\sum(-1)^kk!/x^{k+1}$, what is the size $k!/x^{k+1}$ of the term with $k=${k}$ at $x=${x}$? (3 significant figures)`, `$F(x)\\sim\\sum(-1)^kk!/x^{k+1}$ の $k=${k}$ の項の大きさ $k!/x^{k+1}$ は、$x=${x}$ でいくつですか（有効数字 3 桁）。`],
          a: { type: 'num', v, rel: 0.003 },
          hint: [`$${k}!=${fact(k)}$.`, `$${k}!=${fact(k)}$ です。`],
          sol: [[`$${fact(k)}/${x}^{${k + 1}}=${sig(v, 3)}$.`, `$${fact(k)}/${x}^{${k + 1}}=${sig(v, 3)}$ です。`], [`${k < x ? 'The terms are still shrinking here, since the ratio of successive terms $(k+1)/x$ is below 1.' : 'The terms have started to grow: the ratio $(k+1)/x$ exceeds 1.'}`, `${k < x ? '続く項の比 $(k+1)/x$ が 1 より小さいので、ここではまだ項は小さくなっています。' : '比 $(k+1)/x$ が 1 を超えるので、項は大きくなりはじめています。'}`]],
          set: { x, N: k + 1 },
        };
      }
      if (form === 1) {
        const x = r.pick([3.5, 5.5, 7.5, 9.5, 12.5]), v = Math.floor(x);
        return {
          q: [`At $x=${x}$, for which index $k$ is the term $k!/x^{k+1}$ smallest?`, `$x=${x}$ で、項 $k!/x^{k+1}$ が最も小さくなる添字 $k$ はどれですか。`],
          a: { type: 'int', v },
          hint: ['The ratio of term $k+1$ to term $k$ is $(k+1)/x$.', '項 $k+1$ と項 $k$ の比は $(k+1)/x$ です。'],
          sol: [[`Terms shrink while $(k+1)/x<1$, i.e. up to $k+1\\le${Math.floor(x)}$, and grow after.`, `$(k+1)/x<1$、つまり $k+1\\le${Math.floor(x)}$ までは項が小さくなり、その後は大きくなります。`], [`So the smallest term is $k=${v}$, and stopping there is optimal truncation.`, `したがって最小の項は $k=${v}$ で、そこで止めるのが最適な打ち切りです。`]],
          set: { x, N: v + 1 },
        };
      }
      const x = r.pick([4, 5, 8, 10]), k = r.int(1, 15), v = (k + 1) / x;
      return {
        q: [`What is the ratio $|a_{${k + 1}}/a_{${k}}|$ of successive terms of $\\sum(-1)^kk!/x^{k+1}$ at $x=${x}$?`, `$x=${x}$ で、$\\sum(-1)^kk!/x^{k+1}$ の続く項の比 $|a_{${k + 1}}/a_{${k}}|$ はいくつですか。`],
        a: { type: 'num', v, rel: 0.001 },
        hint: ['$(k+1)!/k!=k+1$.', '$(k+1)!/k!=k+1$ です。'],
        sol: [[`$\\frac{(k+1)!/x^{k+2}}{k!/x^{k+1}}=\\frac{k+1}{x}=\\frac{${k + 1}}{${x}}$.`, `$\\frac{(k+1)!/x^{k+2}}{k!/x^{k+1}}=\\frac{k+1}{x}=\\frac{${k + 1}}{${x}}$ です。`], [`$=${n(v, 4)}$; it grows without bound in $k$, so the series diverges for every $x$.`, `$=${n(v, 4)}$ です。$k$ とともに限りなく大きくなるので、級数はどんな $x$ でも発散します。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const x = r.pick([4, 5, 8, 10]), N = r.int(2, 4), v = partial(N, x);
        return {
          q: [`Compute the partial sum $S_${N}(${x})=\\sum_{k=0}^{${N - 1}}(-1)^kk!/${x}^{k+1}$ to 6 decimals.`, `部分和 $S_${N}(${x})=\\sum_{k=0}^{${N - 1}}(-1)^kk!/${x}^{k+1}$ を小数第 6 位まで計算してください。`],
          a: { type: 'num', v, tol: 1e-6 },
          hint: ['Add the terms with alternating signs.', '符号を交互に変えて項を足します。'],
          sol: [[`The terms are $${Array.from({ length: N }, (_, k) => n((k % 2 ? -1 : 1) * term(k, x), 6)).join(',\\ ')}$.`, `項は $${Array.from({ length: N }, (_, k) => n((k % 2 ? -1 : 1) * term(k, x), 6)).join(',\\ ')}$ です。`], [`$S_${N}=${v.toFixed(6)}$; the true $F(${x})$ lies between $S_${N}$ and $S_${N + 1}$, as for any Stieltjes series.`, `$S_${N}=${v.toFixed(6)}$ です。スティルチェス級数ではいつもそうであるように、真の $F(${x})$ は $S_${N}$ と $S_${N + 1}$ の間にあります。`]],
          set: { x, N },
        };
      }
      if (form === 1) {
        const x = r.pick([5, 6, 8, 10]), N = r.int(2, 6), v = term(N, x);
        return {
          q: [`Bound the error $|F(${x})-S_${N}(${x})|$ by the first omitted term $N!/x^{N+1}$ (3 significant figures).`, `誤差 $|F(${x})-S_${N}(${x})|$ を、最初に省いた項 $N!/x^{N+1}$ で抑えてください（有効数字 3 桁）。`],
          a: { type: 'num', v, rel: 0.003 },
          hint: ['The first omitted term has index $k=N$.', '最初に省いた項の添字は $k=N$ です。'],
          sol: [[`$${N}!/${x}^{${N + 1}}=${fact(N)}/${x ** (N + 1)}$.`, `$${N}!/${x}^{${N + 1}}=${fact(N)}/${x ** (N + 1)}$ です。`], [`$=${sig(v, 3)}$, a rigorous bound here because the series comes from a Stieltjes integral with alternating terms.`, `$=${sig(v, 3)}$ です。級数が交代項をもつスティルチェス積分から来ているので、ここではこれは厳密な上界です。`]],
          set: { x, N },
        };
      }
      const x = r.pick([5, 10, 15, 20]), v = 0.5 * Math.sqrt((2 * PI) / x) * Math.exp(-x);
      return {
        q: [`Estimate the error at optimal truncation, $\\tfrac12\\sqrt{2\\pi/x}\\,e^{-x}$, at $x=${x}$ (3 significant figures).`, `最適な打ち切りでの誤差の見積もり $\\tfrac12\\sqrt{2\\pi/x}\\,e^{-x}$ を $x=${x}$ で求めてください（有効数字 3 桁）。`],
        a: { type: 'num', v, rel: 0.003 },
        hint: ['This is half the smallest term, $x!/x^{x+1}$, by Stirling.', 'これはスターリングの公式による最小の項 $x!/x^{x+1}$ の半分です。'],
        sol: [[`$\\sqrt{2\\pi/${x}}=${n(Math.sqrt((2 * PI) / x), 4)}$ and $e^{-${x}}=${sig(Math.exp(-x), 4)}$.`, `$\\sqrt{2\\pi/${x}}=${n(Math.sqrt((2 * PI) / x), 4)}$、$e^{-${x}}=${sig(Math.exp(-x), 4)}$ です。`], [`The estimate is $${sig(v, 3)}$: exponentially small, beyond the reach of any fixed number of terms.`, `見積もりは $${sig(v, 3)}$ です。指数関数的に小さく、項の数を固定したどんな近似も届きません。`]],
        set: { x, N: x },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const N = r.int(2, 4), parts = ['1/x', '-1/x^2', '+2/x^3', '-6/x^4'];
        return {
          q: [`Write the partial sum $S_${N}(x)$ of the first $${N}$ terms of $\\sum_{k\\ge0}(-1)^kk!/x^{k+1}$ as a function of $x$.`, `$\\sum_{k\\ge0}(-1)^kk!/x^{k+1}$ の最初の $${N}$ 項の部分和 $S_${N}(x)$ を $x$ の関数として書いてください。`],
          a: { type: 'expr', v: parts.slice(0, N).join(''), vars: ['x'], dom: { x: [0.6, 3] }, lhs: [`$S_${N}(x)=$`, `$S_${N}(x)=$`] },
          hint: ['The coefficients are $0!,1!,2!,3!$ with alternating signs.', '係数は符号が交互の $0!,1!,2!,3!$ です。'],
          sol: [['$k=0,1,2,3$ give $\\frac1x,\\ -\\frac1{x^2},\\ \\frac2{x^3},\\ -\\frac6{x^4}$.', '$k=0,1,2,3$ から $\\frac1x,\\ -\\frac1{x^2},\\ \\frac2{x^3},\\ -\\frac6{x^4}$ です。'], [`So $S_${N}(x)=${['\\frac1x', '-\\frac1{x^2}', '+\\frac2{x^3}', '-\\frac6{x^4}'].slice(0, N).join('')}$, accurate for large $x$ and useless near $x=1$.`, `したがって $S_${N}(x)=${['\\frac1x', '-\\frac1{x^2}', '+\\frac2{x^3}', '-\\frac6{x^4}'].slice(0, N).join('')}$ で、大きな $x$ では正確ですが $x=1$ の近くでは役に立ちません。`]],
          set: { N },
        };
      }
      if (form === 1) {
        return {
          q: ['For which complex $z$ does the power series $\\sum_{k\\ge0}k!\\,z^k$ converge?', '整級数 $\\sum_{k\\ge0}k!\\,z^k$ はどんな複素数 $z$ で収束しますか。'],
          a: { type: 'choice', opts: [['Only at $z=0$', '$z=0$ だけ'], ['For $|z|<1$', '$|z|<1$ で'], ['For all $z$', 'すべての $z$ で'], ['For $|z|<1/e$', '$|z|<1/e$ で']], v: 0 },
          hint: ['Apply the ratio test.', '比判定法を使います。'],
          sol: [['$|a_{k+1}z^{k+1}/a_kz^k|=(k+1)|z|\\to\\infty$ for every $z\\ne0$.', 'すべての $z\\ne0$ について $|a_{k+1}z^{k+1}/a_kz^k|=(k+1)|z|\\to\\infty$ です。'], ['So the radius of convergence is $0$: with $z=-1/x$ this is our series, divergent for every $x$, yet asymptotic as $x\\to\\infty$.', 'したがって収束半径は $0$ です。$z=-1/x$ とおくとこれは私たちの級数で、どんな $x$ でも発散しますが、$x\\to\\infty$ で漸近的です。']],
        };
      }
      const m = r.pick([4, 6, 8]); let lo = 1, hi = 40;
      const est = (x) => 0.5 * Math.sqrt((2 * PI) / x) * Math.exp(-x);
      for (let i = 0; i < 80; i++) { const mid = (lo + hi) / 2; if (est(mid) > 10 ** -m) lo = mid; else hi = mid; }
      const v = (lo + hi) / 2;
      return {
        q: [`How large must $x$ be for optimal truncation, with error $\\approx\\tfrac12\\sqrt{2\\pi/x}\\,e^{-x}$, to reach $10^{-${m}}$? Give 2 decimals.`, `誤差が $\\approx\\tfrac12\\sqrt{2\\pi/x}\\,e^{-x}$ の最適な打ち切りで $10^{-${m}}$ に届くには、$x$ はどれだけ大きくなければなりませんか。小数第 2 位まで求めてください。`],
        a: { type: 'num', v, tol: 0.01 },
        hint: ['Take logarithms: $x+\\tfrac12\\ln x=\\ln(\\tfrac12\\sqrt{2\\pi})+' + m + '\\ln10$, and solve numerically.', '対数をとると $x+\\tfrac12\\ln x=\\ln(\\tfrac12\\sqrt{2\\pi})+' + m + '\\ln10$ で、これを数値的に解きます。'],
        sol: [[`The right side is $${n(Math.log(0.5 * SQ2PI) + m * Math.LN10, 4)}$; a few Newton steps from $x\\approx${n(m * 2.3)}$ converge.`, `右辺は $${n(Math.log(0.5 * SQ2PI) + m * Math.LN10, 4)}$ で、$x\\approx${n(m * 2.3)}$ からニュートン法を数回使うと収束します。`], [`$x\\approx${v.toFixed(2)}$, with about $${Math.round(v)}$ terms: each extra decimal digit costs only about $2.3$ in $x$.`, `$x\\approx${v.toFixed(2)}$ で、項はおよそ $${Math.round(v)}$ 個です。小数 1 桁を増やすのに、$x$ は約 $2.3$ 増やせば足ります。`]],
        ...(v <= 20 ? { set: { x: Math.round(v * 2) / 2, N: Math.min(30, Math.round(v)) } } : {}),
      };
    },
  ];
})();
