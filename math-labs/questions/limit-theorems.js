'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI;
  const erf = (x) => { const ax = Math.abs(x); if (ax < 3) { let s = 0, term = x, k = 0; while (k < 3 || Math.abs(term) > 1e-17 * Math.abs(s)) { s += term / (2 * k + 1); k++; term *= (-x * x) / k; if (k > 200) break; } return (2 / Math.sqrt(PI)) * s; } let f = 0; for (let k = 60; k >= 1; k--) f = k / 2 / (ax + f); return Math.sign(x) * (1 - Math.exp(-ax * ax) / Math.sqrt(PI) / (ax + f)); };
  const Phi = (z) => 0.5 * (1 + erf(z / Math.SQRT2));
  const lvl = (m) => Math.floor(Math.log2(m) + 1e-12);

  /* ---------------- lt-modes ---------------- */
  Q['lt-modes'] = [
    (r) => {
      const form = r.int(0, 2), m = r.int(2, 63), k = lvl(m), j = m - 2 ** k;
      if (form === 0) return {
        q: [`For the typewriter sequence ($n = 2^k + j$, $f_n = \\mathbf 1_{[j/2^k, (j+1)/2^k)}$), what is $P(f_{${m}} \\ne 0)$?`, `タイプライター列（$n = 2^k + j$、$f_n = \\mathbf 1_{[j/2^k, (j+1)/2^k)}$）で、$P(f_{${m}} \\ne 0)$ はいくつですか。`],
        a: { type: 'num', v: 2 ** -k, show: `2^{-${k}}` },
        hint: ['Find the level $k$ with $2^k \\le n < 2^{k+1}$.', '$2^k \\le n < 2^{k+1}$ となるレベル $k$ を探します。'],
        sol: [[`$${m} = 2^{${k}} + ${j}$, so $k = ${k}$.`, `$${m} = 2^{${k}} + ${j}$ なので $k = ${k}$ です。`], [`The interval has length $2^{-${k}} = ${n(2 ** -k, 5)}$, which is $P(f_{${m}} \\ne 0)$ and also $E f_{${m}}$: both tend to $0$.`, `区間の長さは $2^{-${k}} = ${n(2 ** -k, 5)}$ で、これが $P(f_{${m}} \\ne 0)$ であり $E f_{${m}}$ でもあります。どちらも $0$ に近づきます。`]],
        set: { type: 0, N: m },
      };
      if (form === 1) return {
        q: [`For the typewriter sequence, what is the left endpoint of the interval $I_{${m}}$?`, `タイプライター列で、区間 $I_{${m}}$ の左端はいくつですか。`],
        a: { type: 'num', v: j / 2 ** k, tol: 1e-9 },
        hint: ['Write $n = 2^k + j$ with $0 \\le j < 2^k$; the left endpoint is $j/2^k$.', '$0 \\le j < 2^k$ として $n = 2^k + j$ と書きます。左端は $j/2^k$ です。'],
        sol: [[`$${m} = 2^{${k}} + ${j}$.`, `$${m} = 2^{${k}} + ${j}$ です。`], [`So $I_{${m}} = [${j}/${2 ** k}, ${j + 1}/${2 ** k})$ and its left endpoint is $${n(j / 2 ** k, 6)}$.`, `よって $I_{${m}} = [${j}/${2 ** k}, ${j + 1}/${2 ** k})$ で、左端は $${n(j / 2 ** k, 6)}$ です。`]],
        set: { type: 0, N: m },
      };
      return {
        q: [`For the moving spike $f_n = n\\,\\mathbf 1_{[0, 1/n)}$ on $[0, 1]$, what is $E f_{${m}}$?`, `$[0, 1]$ 上の高くなるとげ $f_n = n\\,\\mathbf 1_{[0, 1/n)}$ で、$E f_{${m}}$ はいくつですか。`],
        a: { type: 'num', v: 1 },
        hint: ['Height times width.', '高さ掛ける幅です。'],
        sol: [[`$E f_{${m}} = ${m}\\cdot\\tfrac{1}{${m}} = 1$.`, `$E f_{${m}} = ${m}\\cdot\\tfrac{1}{${m}} = 1$ です。`], ['It is $1$ for every $n$, so $f_n \\not\\to 0$ in $L^1$ even though $f_n \\to 0$ almost surely.', 'どの $n$ でも $1$ なので、$f_n \\to 0$ は概収束するのに $L^1$ では収束しません。']],
        set: { type: 1, N: m },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const w = r.int(1, 99) / 100, k = r.int(1, 5), m = 2 ** k + Math.floor(w * 2 ** k);
        return {
          q: [`Which index $n$ on level $k = ${k}$ of the typewriter sequence has $f_n(\\omega) = 1$ for $\\omega = ${n(w)}$?`, `タイプライター列のレベル $k = ${k}$ で、$\\omega = ${n(w)}$ に対して $f_n(\\omega) = 1$ となる番号 $n$ はどれですか。`],
          a: { type: 'int', v: m },
          hint: ['On level $k$, $\\omega$ lies in the interval number $j = \\lfloor 2^k\\omega \\rfloor$.', 'レベル $k$ では、$\\omega$ は $j = \\lfloor 2^k\\omega \\rfloor$ 番目の区間にあります。'],
          sol: [[`$j = \\lfloor ${2 ** k}\\cdot${n(w)} \\rfloor = ${m - 2 ** k}$.`, `$j = \\lfloor ${2 ** k}\\cdot${n(w)} \\rfloor = ${m - 2 ** k}$ です。`], [`So $n = 2^{${k}} + ${m - 2 ** k} = ${m}$. Exactly one $n$ per level hits $\\omega$, so the path $f_n(\\omega)$ returns to $1$ forever.`, `よって $n = 2^{${k}} + ${m - 2 ** k} = ${m}$ です。各レベルでちょうど 1 つの $n$ が $\\omega$ に当たるので、経路 $f_n(\\omega)$ は永遠に $1$ に戻ってきます。`]],
          set: { type: 0, N: Math.min(64, m) },
        };
      }
      if (form === 1) {
        const m = r.int(4, 63), k = lvl(m);
        return {
          q: [`For the tall typewriter $f_n = 2^k\\mathbf 1_{I_n}$ ($n = 2^k + j$), compute $P(f_{${m}} > 0)$ and $E f_{${m}}$. Give $P(f_{${m}} > 0)$.`, `背の高いタイプライター $f_n = 2^k\\mathbf 1_{I_n}$（$n = 2^k + j$）について $P(f_{${m}} > 0)$ と $E f_{${m}}$ を計算します。$P(f_{${m}} > 0)$ を答えてください。`],
          a: { type: 'num', v: 2 ** -k, show: `2^{-${k}}` },
          hint: ['The height does not change the probability of being nonzero.', '高さは 0 でない確率を変えません。'],
          sol: [[`$k = ${k}$, so $P(f_{${m}} > 0) = |I_{${m}}| = 2^{-${k}}$.`, `$k = ${k}$ なので $P(f_{${m}} > 0) = |I_{${m}}| = 2^{-${k}}$ です。`], [`But $E f_{${m}} = 2^{${k}}\\cdot2^{-${k}} = 1$: convergence in probability to $0$, with no convergence in $L^1$.`, `しかし $E f_{${m}} = 2^{${k}}\\cdot2^{-${k}} = 1$ です。$0$ への確率収束ですが、$L^1$ では収束しません。`]],
          set: { type: 2, N: m },
        };
      }
      const w = r.pick([0.03, 0.07, 0.12, 0.15, 0.3, 0.45, 0.6]), last = Math.ceil(1 / w - 1e-12) - 1;
      return {
        q: [`For the spike $f_n = n\\,\\mathbf 1_{[0, 1/n)}$, what is the last $n$ with $f_n(\\omega) \\ne 0$ at $\\omega = ${n(w)}$?`, `とげ $f_n = n\\,\\mathbf 1_{[0, 1/n)}$ で、$\\omega = ${n(w)}$ において $f_n(\\omega) \\ne 0$ となる最後の $n$ はいくつですか。`],
        a: { type: 'int', v: last },
        hint: ['$f_n(\\omega) \\ne 0$ exactly when $\\omega < 1/n$.', '$f_n(\\omega) \\ne 0$ となるのは $\\omega < 1/n$ のときちょうどです。'],
        sol: [[`$\\omega < 1/n$ means $n < 1/\\omega = ${n(1 / w, 4)}$.`, `$\\omega < 1/n$ は $n < 1/\\omega = ${n(1 / w, 4)}$ を意味します。`], [`The last such $n$ is $${last}$; afterwards $f_n(\\omega) = 0$ for good, which is almost sure convergence (only $\\omega = 0$ never escapes).`, `そのような最後の $n$ は $${last}$ で、その後は永久に $f_n(\\omega) = 0$ です。これが概収束です（抜け出せないのは $\\omega = 0$ だけです）。`]],
        set: { type: 1, N: Math.min(64, last + 3) },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const which = r.int(0, 3);
        const S = [['$f_n = n\\,\\mathbf 1_{[0, 1/n)}$', 1], ['$f_n = \\mathbf 1_{I_n}$ (the typewriter)', 0], ['$f_n = 2^k\\mathbf 1_{I_n}$ (the tall typewriter)', 2], ['$f_n = \\mathbf 1_{[0, 1/n)}$', 3]];
        const SJ = ['$f_n = n\\,\\mathbf 1_{[0, 1/n)}$', '$f_n = \\mathbf 1_{I_n}$（タイプライター）', '$f_n = 2^k\\mathbf 1_{I_n}$（背の高いタイプライター）', '$f_n = \\mathbf 1_{[0, 1/n)}$'];
        const opts = [['Almost surely but not in $L^1$', '概収束するが $L^1$ では収束しない'], ['In $L^1$ and in probability, but not almost surely', '$L^1$ でも確率でも収束するが、概収束しない'], ['In probability only', '確率収束だけ'], ['In every mode', 'すべての様式で収束']];
        const why = [['Each $\\omega > 0$ escapes once $n > 1/\\omega$, but $E f_n = 1$.', '$\\omega > 0$ は $n > 1/\\omega$ で抜け出しますが、$E f_n = 1$ です。'], ['$E f_n = 2^{-k} \\to 0$, but every $\\omega$ is hit once per level.', '$E f_n = 2^{-k} \\to 0$ ですが、どの $\\omega$ も各レベルで 1 回当たります。'], ['$P(f_n \\ne 0) = 2^{-k} \\to 0$, $E f_n = 1$, and every $\\omega$ is hit once per level.', '$P(f_n \\ne 0) = 2^{-k} \\to 0$、$E f_n = 1$ で、どの $\\omega$ も各レベルで 1 回当たります。'], ['$f_n(\\omega) = 0$ once $n > 1/\\omega$, and $E f_n = 1/n \\to 0$.', '$n > 1/\\omega$ で $f_n(\\omega) = 0$ となり、$E f_n = 1/n \\to 0$ です。']][which];
        return {
          q: [`On $([0, 1], \\text{length})$, in which sense does ${S[which][0]} converge to $0$?`, `$([0, 1], \\text{長さ})$ の上で、${SJ[which]} はどの意味で $0$ に収束しますか。`],
          a: { type: 'choice', opts, v: which, fixed: true },
          hint: ['Check $E f_n$, $P(f_n \\ne 0)$, and whether a fixed $\\omega$ is hit infinitely often.', '$E f_n$、$P(f_n \\ne 0)$、そして固定した $\\omega$ が無限回当たるかを調べます。'],
          sol: [why, ['Almost sure and $L^1$ convergence are independent of each other; each implies convergence in probability.', '概収束と $L^1$ 収束は互いに独立で、どちらも確率収束を導きます。']],
          ...(S[which][1] < 3 ? { set: { type: S[which][1] } } : {}),
        };
      }
      const rr = r.pick([2, 3, 4, 5]);
      return {
        q: [`Let $f_n = 2^{k/${rr}}\\mathbf 1_{I_n}$ on the typewriter intervals ($n = 2^k + j$). Then $E|f_n|^p = 2^{k(p/${rr} - 1)}$. Up to which exponent $p$ (the supremum) does $f_n \\to 0$ in $L^p$?`, `タイプライターの区間の上で $f_n = 2^{k/${rr}}\\mathbf 1_{I_n}$（$n = 2^k + j$）とします。$E|f_n|^p = 2^{k(p/${rr} - 1)}$ です。どの指数 $p$ まで（上限）$f_n \\to 0$ が $L^p$ で成り立ちますか。`],
        a: { type: 'num', v: rr },
        hint: ['The exponent of $2^k$ must be negative.', '$2^k$ の指数が負でなければなりません。'],
        sol: [[`$E|f_n|^p \\to 0$ iff $p/${rr} - 1 < 0$, that is $p < ${rr}$.`, `$E|f_n|^p \\to 0$ となるのは $p/${rr} - 1 < 0$、つまり $p < ${rr}$ のときです。`], [`So $f_n \\to 0$ in $L^p$ for $p < ${rr}$ and not for $p \\ge ${rr}$, while it converges in probability for every height: convergence in $L^p$ for one $p$ says nothing about larger $p$.`, `よって $p < ${rr}$ では $L^p$ で $f_n \\to 0$ ですが、$p \\ge ${rr}$ では収束しません。一方、高さによらず確率収束はします。ある $p$ での $L^p$ 収束は、より大きな $p$ について何も述べません。`]],
      };
    },
  ];

  /* ---------------- lt-charfn ---------------- */
  Q['lt-charfn'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const t = r.step(0.2, 2, 0.1);
        return {
          q: [`A fair $\\pm1$ coin $X$ has characteristic function $\\varphi(t) = E\\,e^{itX}$. Compute $\\varphi(${n(t)})$.`, `公平な $\\pm1$ の硬貨 $X$ の特性関数は $\\varphi(t) = E\\,e^{itX}$ です。$\\varphi(${n(t)})$ を求めてください。`],
          a: { type: 'num', v: Math.cos(t), tol: 5e-4 },
          hint: ['Average $e^{it}$ and $e^{-it}$.', '$e^{it}$ と $e^{-it}$ を平均します。'],
          sol: [['$\\varphi(t) = \\tfrac12(e^{it} + e^{-it}) = \\cos t$.', '$\\varphi(t) = \\tfrac12(e^{it} + e^{-it}) = \\cos t$ です。'], [`So $\\varphi(${n(t)}) = \\cos ${n(t)} = ${n(Math.cos(t), 4)}$, compared with $e^{-t^2/2} = ${n(Math.exp((-t * t) / 2), 4)}$; they agree to second order at $0$.`, `よって $\\varphi(${n(t)}) = \\cos ${n(t)} = ${n(Math.cos(t), 4)}$ で、$e^{-t^2/2} = ${n(Math.exp((-t * t) / 2), 4)}$ と比べられます。両者は $0$ で 2 次まで一致します。`]],
          set: { dist: 0, p: 0.5, n: 1 },
        };
      }
      if (form === 1) {
        const p = r.step(0.1, 0.9, 0.1), m = r.int(5, 200);
        return {
          q: [`$S_n$ is a sum of $n = ${m}$ independent Bernoulli($${n(p)}$) variables. What is $\\operatorname{Var}S_n$?`, `$S_n$ は独立なベルヌーイ($${n(p)}$) 変数 $n = ${m}$ 個の和です。$\\operatorname{Var}S_n$ はいくつですか。`],
          a: { type: 'num', v: m * p * (1 - p) },
          hint: ['Variances of independent variables add.', '独立な変数の分散は足し合わされます。'],
          sol: [[`Each has variance $p(1 - p) = ${n(p * (1 - p), 4)}$.`, `それぞれの分散は $p(1 - p) = ${n(p * (1 - p), 4)}$ です。`], [`So $\\operatorname{Var}S_n = ${m}\\cdot${n(p * (1 - p), 4)} = ${n(m * p * (1 - p), 4)}$, and $Z_n$ divides by its square root $${n(Math.sqrt(m * p * (1 - p)), 4)}$.`, `よって $\\operatorname{Var}S_n = ${m}\\cdot${n(p * (1 - p), 4)} = ${n(m * p * (1 - p), 4)}$ で、$Z_n$ はその平方根 $${n(Math.sqrt(m * p * (1 - p)), 4)}$ で割ります。`]],
          set: { dist: 0, p, n: m },
        };
      }
      const rho = r.pick([1, 1.2, 2.4146, 1.5]), m = r.pick([4, 9, 25, 100, 400]);
      return {
        q: [`The standardized summands have $\\rho = E|X|^3 = ${n(rho)}$. What does the Berry–Esseen theorem, with $C = 0.4748$, give as a bound on $\\sup_z|P(Z_n \\le z) - \\Phi(z)|$ for $n = ${m}$?`, `標準化した項が $\\rho = E|X|^3 = ${n(rho)}$ をもつとします。$C = 0.4748$ のベリー–エシーンの定理は、$n = ${m}$ での $\\sup_z|P(Z_n \\le z) - \\Phi(z)|$ にどんな上界を与えますか。`],
        a: { type: 'num', v: (0.4748 * rho) / Math.sqrt(m) },
        hint: ['The bound is $C\\rho/\\sqrt n$.', '上界は $C\\rho/\\sqrt n$ です。'],
        sol: [[`$\\sqrt{${m}} = ${Math.sqrt(m)}$.`, `$\\sqrt{${m}} = ${Math.sqrt(m)}$ です。`], [`$0.4748\\cdot${n(rho)}/${Math.sqrt(m)} = ${n((0.4748 * rho) / Math.sqrt(m), 5)}$: quadrupling $n$ halves the bound.`, `$0.4748\\cdot${n(rho)}/${Math.sqrt(m)} = ${n((0.4748 * rho) / Math.sqrt(m), 5)}$ です。$n$ を 4 倍にすると上界は半分になります。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.int(2, 30), t = r.step(0.5, 2, 0.5), v = Math.cos(t / Math.sqrt(m)) ** m;
        return {
          q: [`For $n = ${m}$ fair $\\pm1$ coins, $Z_n = S_n/\\sqrt n$. Compute $\\varphi_{Z_n}(${n(t)}) = \\cos(t/\\sqrt n)^n$ (4 decimals).`, `公平な $\\pm1$ の硬貨 $n = ${m}$ 枚について $Z_n = S_n/\\sqrt n$ とします。$\\varphi_{Z_n}(${n(t)}) = \\cos(t/\\sqrt n)^n$ を求めてください（小数第 4 位まで）。`],
          a: { type: 'num', v, tol: 6e-4 },
          hint: ['Take logarithms: $n\\log\\cos(t/\\sqrt n)$.', '対数をとります：$n\\log\\cos(t/\\sqrt n)$。'],
          sol: [[`$\\cos(${n(t)}/\\sqrt{${m}}) = ${n(Math.cos(t / Math.sqrt(m)), 6)}$, raised to the power $${m}$.`, `$\\cos(${n(t)}/\\sqrt{${m}}) = ${n(Math.cos(t / Math.sqrt(m)), 6)}$ を $${m}$ 乗します。`], [`That gives $${n(v, 4)}$, against the limit $e^{-t^2/2} = ${n(Math.exp((-t * t) / 2), 4)}$.`, `これは $${n(v, 4)}$ で、極限 $e^{-t^2/2} = ${n(Math.exp((-t * t) / 2), 4)}$ と比べられます。`]],
          set: { dist: 0, p: 0.5, n: m },
        };
      }
      if (form === 1) {
        const p = r.pick([0.1, 0.2, 0.25, 0.3, 0.4, 0.6, 0.75, 0.8, 0.9]), v = (1 - 2 * p) / Math.sqrt(p * (1 - p));
        return {
          q: [`What is the skewness $\\kappa_3 = E(X - p)^3/\\sigma^3$ of a Bernoulli($${n(p)}$) variable?`, `ベルヌーイ($${n(p)}$) 変数の歪度 $\\kappa_3 = E(X - p)^3/\\sigma^3$ はいくつですか。`],
          a: { type: 'num', v, tol: 2e-3 },
          hint: ['$E(X - p)^3 = p(1 - p)(1 - 2p)$ and $\\sigma = \\sqrt{p(1 - p)}$.', '$E(X - p)^3 = p(1 - p)(1 - 2p)$、$\\sigma = \\sqrt{p(1 - p)}$ です。'],
          sol: [[`$\\kappa_3 = \\tfrac{1 - 2p}{\\sqrt{p(1 - p)}} = \\tfrac{${n(1 - 2 * p)}}{${n(Math.sqrt(p * (1 - p)), 4)}}$.`, `$\\kappa_3 = \\tfrac{1 - 2p}{\\sqrt{p(1 - p)}} = \\tfrac{${n(1 - 2 * p)}}{${n(Math.sqrt(p * (1 - p)), 4)}}$ です。`], [`$\\kappa_3 = ${n(v, 4)}$. The first correction to the CLT is $\\kappa_3/(6\\sqrt n)$ times a fixed shape, so a lopsided coin converges more slowly.`, `$\\kappa_3 = ${n(v, 4)}$ です。中心極限定理の最初の補正は $\\kappa_3/(6\\sqrt n)$ に決まった形を掛けたものなので、偏った硬貨ほど収束は遅くなります。`]],
          set: { dist: 0, p },
        };
      }
      const m = r.pick([100, 400, 900]), h = m / 2 + r.pick([1, 2, 3]) * Math.sqrt(m) / 2, z = (h - m / 2) / (Math.sqrt(m) / 2);
      return {
        q: [`A fair coin is tossed $${m}$ times. Using the normal approximation without continuity correction, estimate $P(\\text{heads} \\ge ${h})$.`, `公平な硬貨を $${m}$ 回投げます。連続性の補正なしの正規近似で、表の回数が $${h}$ 以上になる確率を見積もってください。`],
        a: { type: 'num', v: 1 - Phi(z), rel: 0.01 },
        hint: ['Heads has mean $n/2$ and standard deviation $\\sqrt n/2$.', '表の回数の平均は $n/2$、標準偏差は $\\sqrt n/2$ です。'],
        sol: [[`$z = (${h} - ${m / 2})/${Math.sqrt(m) / 2} = ${n(z, 3)}$.`, `$z = (${h} - ${m / 2})/${Math.sqrt(m) / 2} = ${n(z, 3)}$ です。`], [`$1 - \\Phi(${n(z, 3)}) = ${n(1 - Phi(z), 5)}$; Berry–Esseen guarantees an error of at most $0.4748/\\sqrt{${m}} = ${n(0.4748 / Math.sqrt(m), 4)}$.`, `$1 - \\Phi(${n(z, 3)}) = ${n(1 - Phi(z), 5)}$ です。ベリー–エシーンの定理は誤差が高々 $0.4748/\\sqrt{${m}} = ${n(0.4748 / Math.sqrt(m), 4)}$ であることを保証します。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.pick([1, 2, 3, 0.5]);
        return {
          q: [`Find the characteristic function $\\varphi(t) = E\\,e^{itX}$ of $X$ uniform on $[-${n(a)}, ${n(a)}]$.`, `$[-${n(a)}, ${n(a)}]$ 上の一様分布に従う $X$ の特性関数 $\\varphi(t) = E\\,e^{itX}$ を求めてください。`],
          a: { type: 'expr', v: `sin(${n(a)}*t)/(${n(a)}*t)`, vars: ['t'], dom: { t: [0.2, 2] }, lhs: ['$\\varphi(t) =$', '$\\varphi(t) =$'] },
          hint: ['Integrate $e^{itx}$ against the density $\\tfrac{1}{2a}$; the sine parts cancel by symmetry.', '密度 $\\tfrac{1}{2a}$ に対して $e^{itx}$ を積分します。対称性から正弦の部分は打ち消し合います。'],
          sol: [[`$\\tfrac{1}{2a}\\int_{-a}^{a}e^{itx}dx = \\tfrac{e^{iat} - e^{-iat}}{2iat} = \\tfrac{\\sin(at)}{at}$ with $a = ${n(a)}$.`, `$a = ${n(a)}$ として $\\tfrac{1}{2a}\\int_{-a}^{a}e^{itx}dx = \\tfrac{e^{iat} - e^{-iat}}{2iat} = \\tfrac{\\sin(at)}{at}$ です。`], [`So $\\varphi(t) = \\tfrac{\\sin(${n(a)}t)}{${n(a)}t} = 1 - \\tfrac{a^2t^2}{6} + \\dots$, which shows the variance $a^2/3$ in its second-order term.`, `よって $\\varphi(t) = \\tfrac{\\sin(${n(a)}t)}{${n(a)}t} = 1 - \\tfrac{a^2t^2}{6} + \\dots$ で、2 次の項に分散 $a^2/3$ が現れます。`]],
        };
      }
      if (form === 1) {
        const rho = r.pick([1, 2.4146, 1.6]), d = r.pick([0.05, 0.02, 0.01]), N = Math.ceil(((0.4748 * rho) / d) ** 2 - 1e-9);
        return {
          q: [`With $\\rho = ${n(rho)}$ and $C = 0.4748$, what is the smallest $n$ for which Berry–Esseen guarantees $\\sup_z|P(Z_n \\le z) - \\Phi(z)| \\le ${n(d)}$?`, `$\\rho = ${n(rho)}$、$C = 0.4748$ のとき、ベリー–エシーンの定理が $\\sup_z|P(Z_n \\le z) - \\Phi(z)| \\le ${n(d)}$ を保証する最小の $n$ はいくつですか。`],
          a: { type: 'int', v: N },
          hint: ['Solve $C\\rho/\\sqrt n \\le \\delta$.', '$C\\rho/\\sqrt n \\le \\delta$ を解きます。'],
          sol: [[`$n \\ge (C\\rho/\\delta)^2 = (${n(0.4748 * rho, 5)}/${n(d)})^2 = ${n(((0.4748 * rho) / d) ** 2, 3)}$.`, `$n \\ge (C\\rho/\\delta)^2 = (${n(0.4748 * rho, 5)}/${n(d)})^2 = ${n(((0.4748 * rho) / d) ** 2, 3)}$ です。`], [`So $n = ${N}$. Halving the target error needs four times as many summands: the price of the $1/\\sqrt n$ rate.`, `よって $n = ${N}$ です。目標の誤差を半分にするには 4 倍の項が必要で、これが $1/\\sqrt n$ という速さの代償です。`]],
        };
      }
      const p = r.pick([0.1, 0.2, 0.3, 0.5, 0.7]), q = 1 - p, v = (p * p + q * q) / Math.sqrt(p * q);
      return {
        q: [`For the standardized Bernoulli($${n(p)}$) summand $X = (B - p)/\\sqrt{pq}$, compute $\\rho = E|X|^3$.`, `標準化したベルヌーイ($${n(p)}$) の項 $X = (B - p)/\\sqrt{pq}$ について $\\rho = E|X|^3$ を求めてください。`],
        a: { type: 'num', v, tol: 2e-3 },
        hint: ['$|B - p|^3$ is $q^3$ with probability $p$ and $p^3$ with probability $q$.', '$|B - p|^3$ は確率 $p$ で $q^3$、確率 $q$ で $p^3$ です。'],
        sol: [[`$E|B - p|^3 = pq^3 + qp^3 = pq(p^2 + q^2)$, and dividing by $(pq)^{3/2}$ gives $\\rho = \\tfrac{p^2 + q^2}{\\sqrt{pq}}$.`, `$E|B - p|^3 = pq^3 + qp^3 = pq(p^2 + q^2)$ で、$(pq)^{3/2}$ で割ると $\\rho = \\tfrac{p^2 + q^2}{\\sqrt{pq}}$ です。`], [`With $p = ${n(p)}$: $\\rho = ${n(v, 4)}$, so the Berry–Esseen constant grows as the coin becomes lopsided.`, `$p = ${n(p)}$ では $\\rho = ${n(v, 4)}$ で、硬貨が偏るほどベリー–エシーンの定数は大きくなります。`]],
        set: { dist: 0, p },
      };
    },
  ];

  /* ---------------- lt-strong ---------------- */
  Q['lt-strong'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.pick([100, 200, 500, 1000, 2000]), eps = r.pick([0.05, 0.1, 0.15, 0.2]), v = 2 * Math.exp((-k * eps * eps) / 2);
        return {
          q: [`For steps in $[-1, 1]$ with mean $0$, Hoeffding gives $P(|\\bar X_k| \\ge \\varepsilon) \\le 2e^{-k\\varepsilon^2/2}$. Evaluate it for $k = ${k}$, $\\varepsilon = ${n(eps)}$.`, `平均 $0$ で $[-1, 1]$ に値をとる歩みでは、ヘフディングの不等式から $P(|\\bar X_k| \\ge \\varepsilon) \\le 2e^{-k\\varepsilon^2/2}$ です。$k = ${k}$、$\\varepsilon = ${n(eps)}$ で値を求めてください。`],
          a: { type: 'num', v, rel: 0.01 },
          hint: ['Compute the exponent $k\\varepsilon^2/2$ first.', 'まず指数 $k\\varepsilon^2/2$ を計算します。'],
          sol: [[`$k\\varepsilon^2/2 = ${n((k * eps * eps) / 2, 4)}$.`, `$k\\varepsilon^2/2 = ${n((k * eps * eps) / 2, 4)}$ です。`], [`So the bound is $2e^{-${n((k * eps * eps) / 2, 4)}} = ${sig(v, 3)}$, exponentially small in $k$, unlike Chebyshev's $1/(k\\varepsilon^2)$.`, `よって上界は $2e^{-${n((k * eps * eps) / 2, 4)}} = ${sig(v, 3)}$ で、チェビシェフの $1/(k\\varepsilon^2)$ とは違って $k$ について指数的に小さくなります。`]],
          set: { dist: 0, eps },
        };
      }
      if (form === 1) {
        const k = r.pick([100, 400, 1000]), eps = r.pick([0.05, 0.1, 0.2]), v = 1 / (k * eps * eps);
        return {
          q: [`For fair $\\pm1$ steps ($\\sigma^2 = 1$), what bound does Chebyshev's inequality give for $P(|\\bar X_k| \\ge \\varepsilon)$ with $k = ${k}$, $\\varepsilon = ${n(eps)}$?`, `公平な $\\pm1$ の歩み（$\\sigma^2 = 1$）で、$k = ${k}$、$\\varepsilon = ${n(eps)}$ のときチェビシェフの不等式は $P(|\\bar X_k| \\ge \\varepsilon)$ にどんな上界を与えますか。`],
          a: { type: 'num', v },
          hint: ['$\\operatorname{Var}\\bar X_k = \\sigma^2/k$.', '$\\operatorname{Var}\\bar X_k = \\sigma^2/k$ です。'],
          sol: [[`$P(|\\bar X_k| \\ge \\varepsilon) \\le \\tfrac{\\sigma^2}{k\\varepsilon^2} = \\tfrac{1}{${k}\\cdot${n(eps * eps)}}$.`, `$P(|\\bar X_k| \\ge \\varepsilon) \\le \\tfrac{\\sigma^2}{k\\varepsilon^2} = \\tfrac{1}{${k}\\cdot${n(eps * eps)}}$ です。`], [`That is $${n(v, 4)}$${v > 1 ? ', useless here' : ''}. It proves the weak law, but $\\sum_k1/(k\\varepsilon^2)$ diverges, so Chebyshev alone cannot feed Borel–Cantelli.`, `これは $${n(v, 4)}$ です${v > 1 ? '（ここでは役に立ちません）' : ''}。これで弱法則は示せますが、$\\sum_k1/(k\\varepsilon^2)$ は発散するので、チェビシェフの不等式だけではボレル–カンテリの補題に使えません。`]],
          set: { dist: 0, eps },
        };
      }
      const which = r.int(0, 2);
      const C = [['$P(A_k) = 1/k^2$', 0], ['$P(A_k) = 2^{-k}$', 0], ['$P(A_k) = 1/k$, with the $A_k$ independent', 1]][which];
      return {
        q: [`Events $A_1, A_2, \\dots$ have ${C[0]}. How many of them occur, almost surely?`, `事象 $A_1, A_2, \\dots$ が ${C[0].replace(', with the $A_k$ independent', '（$A_k$ は独立）')} を満たします。概確実に、そのうちいくつが起こりますか。`],
        a: { type: 'choice', opts: [['Finitely many', '有限個'], ['Infinitely many', '無限個']], v: C[1], fixed: true },
        hint: ['Is $\\sum_kP(A_k)$ finite?', '$\\sum_kP(A_k)$ は有限ですか。'],
        sol: [[C[1] ? '$\\sum1/k = \\infty$, and for independent events the second Borel–Cantelli lemma then gives infinitely many.' : 'The sum $\\sum_kP(A_k)$ is finite, so the first Borel–Cantelli lemma applies.', C[1] ? '$\\sum1/k = \\infty$ で、独立な事象では第二ボレル–カンテリの補題により無限個起こります。' : '和 $\\sum_kP(A_k)$ は有限なので、第一ボレル–カンテリの補題が使えます。'], [C[1] ? 'So infinitely many occur with probability one.' : 'So only finitely many occur, with probability one, although which ones is random.', C[1] ? 'したがって確率 1 で無限個起こります。' : 'したがって確率 1 で有限個しか起こりません。どれが起こるかはランダムです。']],
      };
    },
    (r) => {
      const form = r.int(0, 2), eps = r.pick([0.05, 0.1, 0.15, 0.2, 0.3]), a = Math.exp((-eps * eps) / 2);
      if (form === 0) {
        const k = r.pick([1, 100, 500, 1000]), v = (2 * a ** k) / (1 - a);
        return {
          q: [`Sum the Hoeffding bounds over all later times: $\\sum_{j\\ge${k}}2e^{-j\\varepsilon^2/2}$ for $\\varepsilon = ${n(eps)}$.`, `その後のすべての時刻についてヘフディングの上界を足し合わせます。$\\varepsilon = ${n(eps)}$ のとき $\\sum_{j\\ge${k}}2e^{-j\\varepsilon^2/2}$ を求めてください。`],
          a: { type: 'num', v, rel: 0.005 },
          hint: ['It is a geometric series with ratio $q = e^{-\\varepsilon^2/2}$.', '公比 $q = e^{-\\varepsilon^2/2}$ の等比級数です。'],
          sol: [[`$q = e^{-${n((eps * eps) / 2, 5)}} = ${n(a, 6)}$, and the sum is $2q^{${k}}/(1 - q)$.`, `$q = e^{-${n((eps * eps) / 2, 5)}} = ${n(a, 6)}$ で、和は $2q^{${k}}/(1 - q)$ です。`], [`That is $${sig(v, 4)}$: finite, so by Borel–Cantelli only finitely many $|\\bar X_j| \\ge \\varepsilon$ occur${v < 1 ? ', and a path leaves the band after this time with probability at most that much' : ''}.`, `これは $${sig(v, 4)}$ で有限なので、ボレル–カンテリの補題により $|\\bar X_j| \\ge \\varepsilon$ は有限回しか起こりません${v < 1 ? '。この時刻以降に経路が帯を出る確率も高々この値です' : ''}。`]],
          set: { dist: 0, eps },
        };
      }
      if (form === 1) {
        const d = r.pick([0.1, 0.05, 0.01]), K = Math.ceil(Math.log((d * (1 - a)) / 2) / Math.log(a) - 1e-9);
        return {
          q: [`With $\\varepsilon = ${n(eps)}$, find the smallest $K$ for which $\\sum_{j\\ge K}2e^{-j\\varepsilon^2/2} < ${n(d)}$.`, `$\\varepsilon = ${n(eps)}$ のとき、$\\sum_{j\\ge K}2e^{-j\\varepsilon^2/2} < ${n(d)}$ となる最小の $K$ を求めてください。`],
          a: { type: 'int', v: K },
          hint: ['The sum equals $2q^K/(1 - q)$ with $q = e^{-\\varepsilon^2/2}$; take logarithms.', '和は $q = e^{-\\varepsilon^2/2}$ として $2q^K/(1 - q)$ です。対数をとります。'],
          sol: [[`$2q^K/(1 - q) < \\delta$ means $K > \\ln(\\delta(1 - q)/2)/\\ln q = ${n(Math.log((d * (1 - a)) / 2) / Math.log(a), 4)}$.`, `$2q^K/(1 - q) < \\delta$ は $K > \\ln(\\delta(1 - q)/2)/\\ln q = ${n(Math.log((d * (1 - a)) / 2) / Math.log(a), 4)}$ を意味します。`], [`So $K = ${K}$: after that time, a path leaves the band again with probability below $${n(d)}$.`, `よって $K = ${K}$ です。この時刻以降、経路が再び帯を出る確率は $${n(d)}$ 未満です。`]],
          set: { dist: 0, eps },
        };
      }
      const k = r.pick([12, 75, 300, 1200, 3000]), v = 1 / Math.sqrt(3 * k);
      return {
        q: [`For steps uniform on $[-1, 1]$, what is the standard deviation of $\\bar X_k$ at $k = ${k}$?`, `$[-1, 1]$ 上の一様分布の歩みで、$k = ${k}$ における $\\bar X_k$ の標準偏差はいくつですか。`],
        a: { type: 'num', v },
        hint: ['One step has variance $\\int_{-1}^1x^2\\tfrac{dx}{2} = \\tfrac13$.', '1 歩の分散は $\\int_{-1}^1x^2\\tfrac{dx}{2} = \\tfrac13$ です。'],
        sol: [['$\\operatorname{Var}\\bar X_k = \\tfrac{1}{3k}$.', '$\\operatorname{Var}\\bar X_k = \\tfrac{1}{3k}$ です。'], [`So the standard deviation is $1/\\sqrt{${3 * k}} = ${n(v, 4)}$: the paths narrow like $1/\\sqrt k$, faster than any fixed band shrinks.`, `よって標準偏差は $1/\\sqrt{${3 * k}} = ${n(v, 4)}$ です。経路は $1/\\sqrt k$ のように細くなり、固定した帯よりも速く縮みます。`]],
        set: { dist: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const c = r.pick([0.5, 1, 2, 3]), k = r.pick([10, 100, 1000]), v = 1 - (2 / PI) * Math.atan(c);
        return {
          q: [`For standard Cauchy steps, what is $P(|\\bar X_{${k}}| > ${n(c)})$?`, `標準コーシー分布の歩みで、$P(|\\bar X_{${k}}| > ${n(c)})$ はいくつですか。`],
          a: { type: 'num', v, tol: 5e-4 },
          hint: ['The average of $k$ independent standard Cauchy variables is again standard Cauchy.', '独立な標準コーシー変数 $k$ 個の平均は、再び標準コーシー分布に従います。'],
          sol: [['The characteristic function $e^{-|t|}$ satisfies $e^{-|t/k|\\cdot k} = e^{-|t|}$, so $\\bar X_k$ has the same law as one step.', '特性関数 $e^{-|t|}$ は $e^{-|t/k|\\cdot k} = e^{-|t|}$ を満たすので、$\\bar X_k$ は 1 歩と同じ法則をもちます。'], [`So $P(|\\bar X_{${k}}| > ${n(c)}) = 1 - \\tfrac{2}{\\pi}\\arctan ${n(c)} = ${n(v, 4)}$ whatever $k$ is: no law of large numbers without a mean.`, `よって $k$ によらず $P(|\\bar X_{${k}}| > ${n(c)}) = 1 - \\tfrac{2}{\\pi}\\arctan ${n(c)} = ${n(v, 4)}$ です。平均がなければ大数の法則はありません。`]],
          set: { dist: 2 },
        };
      }
      if (form === 1) {
        const k = r.pick([100, 1000, 4000]), dist = r.int(0, 1), s = dist ? 1 / Math.sqrt(3) : 1, v = s * Math.sqrt((2 * Math.log(Math.log(k))) / k);
        return {
          q: [`The law of the iterated logarithm says the largest fluctuations of $\\bar X_k$ have size $\\sigma\\sqrt{2\\log\\log k/k}$. Evaluate it at $k = ${k}$ for ${dist ? 'uniform steps on $[-1, 1]$' : 'fair $\\pm1$ steps'}.`, `重複対数の法則によると、$\\bar X_k$ の最大のゆらぎの大きさは $\\sigma\\sqrt{2\\log\\log k/k}$ です。${dist ? '$[-1, 1]$ 上の一様分布の歩み' : '公平な $\\pm1$ の歩み'}について $k = ${k}$ で値を求めてください。`],
          a: { type: 'num', v, rel: 0.005 },
          hint: [`$\\sigma = ${dist ? '1/\\sqrt3' : '1'}$, and $\\log$ is the natural logarithm.`, `$\\sigma = ${dist ? '1/\\sqrt3' : '1'}$ で、$\\log$ は自然対数です。`],
          sol: [[`$\\log\\log ${k} = ${n(Math.log(Math.log(k)), 4)}$.`, `$\\log\\log ${k} = ${n(Math.log(Math.log(k)), 4)}$ です。`], [`So the envelope is $${n(v, 4)}$, a little wider than one standard deviation $\\sigma/\\sqrt k = ${n(s / Math.sqrt(k), 4)}$: the extra $\\sqrt{2\\log\\log k}$ is what infinitely many chances cost.`, `よって包絡線は $${n(v, 4)}$ で、1 標準偏差 $\\sigma/\\sqrt k = ${n(s / Math.sqrt(k), 4)}$ より少し広くなります。余分な $\\sqrt{2\\log\\log k}$ が、無限回の機会の代償です。`]],
          set: { dist },
        };
      }
      const eps = r.pick([0.05, 0.1, 0.2]), d = r.pick([0.05, 0.01, 0.001]), K = Math.floor((2 * Math.log(2 / d)) / (eps * eps)) + 1;
      return {
        q: [`What is the smallest $k$ for which Hoeffding's single-time bound $2e^{-k\\varepsilon^2/2}$ falls below $${n(d)}$, with $\\varepsilon = ${n(eps)}$?`, `$\\varepsilon = ${n(eps)}$ のとき、ヘフディングの 1 時刻の上界 $2e^{-k\\varepsilon^2/2}$ が $${n(d)}$ を下回る最小の $k$ はいくつですか。`],
        a: { type: 'int', v: K },
        hint: ['Solve $2e^{-k\\varepsilon^2/2} < \\delta$ for $k$.', '$2e^{-k\\varepsilon^2/2} < \\delta$ を $k$ について解きます。'],
        sol: [[`$k > 2\\ln(2/\\delta)/\\varepsilon^2 = ${n((2 * Math.log(2 / d)) / (eps * eps), 4)}$.`, `$k > 2\\ln(2/\\delta)/\\varepsilon^2 = ${n((2 * Math.log(2 / d)) / (eps * eps), 4)}$ です。`], [`So $k = ${K}$. This controls one time; controlling all later times at once (the strong law) costs the extra factor $1/(1 - e^{-\\varepsilon^2/2})$ of the geometric tail.`, `よって $k = ${K}$ です。これは 1 つの時刻の制御で、その後のすべての時刻を同時に制御する（強法則）には、等比級数の裾の余分な因子 $1/(1 - e^{-\\varepsilon^2/2})$ がかかります。`]],
        set: { dist: 0, eps },
      };
    },
  ];
})();
