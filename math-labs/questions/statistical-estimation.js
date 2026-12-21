'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const f4 = (x) => n(x, 4);
  function erf(x) { const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x); return s * (1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)); }
  const Phi = (x) => 0.5 * (1 + erf(x / Math.SQRT2));
  const Phinv = (p) => { let lo = -10, hi = 10; for (let i = 0; i < 100; i++) { const m = 0.5 * (lo + hi); if (Phi(m) < p) lo = m; else hi = m; } return 0.5 * (lo + hi); };
  const Z = 1.959963984540054;

  /* ---------------- se-likelihood ---------------- */
  const dataSet = (r, k) => { const xs = []; for (let i = 0; i < k; i++) xs.push(r.int(-4, 6)); return xs; };
  Q['se-likelihood'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form < 2) {
        const xs = dataSet(r, r.int(4, 6)), k = xs.length, m = xs.reduce((a, x) => a + x, 0) / k, s = Math.sqrt(xs.reduce((a, x) => a + (x - m) ** 2, 0) / k);
        return form === 0 ? {
          q: [`Data $${xs.join(',\\ ')}$ are modeled as independent $N(\\mu, \\sigma^2)$. What is the maximum-likelihood estimate of $\\mu$?`, `データ $${xs.join(',\\ ')}$ を独立な $N(\\mu, \\sigma^2)$ としてモデル化します。$\\mu$ の最尤推定値はいくつですか。`],
          a: { type: 'num', v: m },
          hint: ['Set $\\partial\\ell/\\partial\\mu = \\sum(x_i - \\mu)/\\sigma^2$ to zero.', '$\\partial\\ell/\\partial\\mu = \\sum(x_i - \\mu)/\\sigma^2$ を 0 とおきます。'],
          sol: [['The score in $\\mu$ vanishes at $\\hat\\mu = \\bar x$, whatever $\\sigma$ is.', '$\\mu$ のスコアは $\\sigma$ によらず $\\hat\\mu = \\bar x$ で 0 になります。'], [`$\\bar x = ${xs.reduce((a, x) => a + x, 0)}/${k} = ${f4(m)}$.`, `$\\bar x = ${xs.reduce((a, x) => a + x, 0)}/${k} = ${f4(m)}$ です。`]],
        } : {
          q: [`Data $${xs.join(',\\ ')}$ are modeled as independent $N(\\mu, \\sigma^2)$. What is the maximum-likelihood estimate of $\\sigma$?`, `データ $${xs.join(',\\ ')}$ を独立な $N(\\mu, \\sigma^2)$ としてモデル化します。$\\sigma$ の最尤推定値はいくつですか。`],
          a: { type: 'num', v: s },
          hint: ['$\\hat\\sigma^2 = \\tfrac1n\\sum(x_i - \\bar x)^2$, with divisor $n$.', '除数 $n$ で $\\hat\\sigma^2 = \\tfrac1n\\sum(x_i - \\bar x)^2$ です。'],
          sol: [[`$\\bar x = ${f4(m)}$ and $\\sum(x_i - \\bar x)^2 = ${f4(s * s * k)}$.`, `$\\bar x = ${f4(m)}$、$\\sum(x_i - \\bar x)^2 = ${f4(s * s * k)}$ です。`], [`So $\\hat\\sigma = \\sqrt{${f4(s * s * k)}/${k}} = ${f4(s)}$, a little smaller on average than the true $\\sigma$: the MLE of $\\sigma^2$ is biased by the factor $(n-1)/n$.`, `したがって $\\hat\\sigma = \\sqrt{${f4(s * s * k)}/${k}} = ${f4(s)}$ です。平均すると真の $\\sigma$ より少し小さくなります。$\\sigma^2$ の最尤推定量には $(n-1)/n$ 倍の偏りがあります。`]],
        };
      }
      const k = r.int(5, 40), s = r.pick([0.5, 0.8, 1, 1.5, 2]), which = r.int(0, 1), v = which === 0 ? k / (s * s) : (2 * k) / (s * s);
      return {
        q: [`A normal sample of size $n = ${k}$ has $\\hat\\sigma = ${n(s)}$. What is the observed information for ${which === 0 ? '$\\mu$' : '$\\sigma$'} at the maximum?`, `大きさ $n = ${k}$ の正規標本で $\\hat\\sigma = ${n(s)}$ です。最大点での${which === 0 ? ' $\\mu$ ' : ' $\\sigma$ '}の観測情報量はいくつですか。`],
        a: { type: 'num', v },
        hint: ['It is minus the second derivative of $\\ell$ at the peak.', '山頂での $\\ell$ の 2 階微分にマイナスをつけたものです。'],
        sol: [[which === 0 ? '$-\\partial_\\mu^2\\ell = n/\\sigma^2$.' : '$-\\partial_\\sigma^2\\ell$ at $\\hat\\sigma$ equals $-n/\\hat\\sigma^2 + 3n\\hat\\sigma^2/\\hat\\sigma^4 = 2n/\\hat\\sigma^2$.', which === 0 ? '$-\\partial_\\mu^2\\ell = n/\\sigma^2$ です。' : '$\\hat\\sigma$ での $-\\partial_\\sigma^2\\ell$ は $-n/\\hat\\sigma^2 + 3n\\hat\\sigma^2/\\hat\\sigma^4 = 2n/\\hat\\sigma^2$ です。'], [`So $J = ${f4(v)}$, and the Wald standard error is $1/\\sqrt J = ${f4(1 / Math.sqrt(v))}$.`, `したがって $J = ${f4(v)}$ で、ワルドの標準誤差は $1/\\sqrt J = ${f4(1 / Math.sqrt(v))}$ です。`]],
        ...(k <= 30 ? { set: { n: k } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 2), k = r.int(4, 30), s = r.pick([0.5, 0.8, 1, 1.2, 1.5, 2]);
      if (form === 0) { const v = (Z * s) / Math.sqrt(k); return {
        q: [`A normal sample has $n = ${k}$ and $\\hat\\sigma = ${n(s)}$. What is the half-width of the 95% Wald interval for $\\mu$?`, `正規標本で $n = ${k}$、$\\hat\\sigma = ${n(s)}$ です。$\\mu$ の 95% ワルド区間の半幅はいくつですか。`],
        a: { type: 'num', v },
        hint: ['$1.96/\\sqrt{J}$ with $J = n/\\hat\\sigma^2$.', '$J = n/\\hat\\sigma^2$ として $1.96/\\sqrt{J}$ です。'],
        sol: [[`$J = ${k}/${n(s * s)}$, so $1/\\sqrt J = ${n(s)}/\\sqrt{${k}} = ${f4(s / Math.sqrt(k))}$.`, `$J = ${k}/${n(s * s)}$ なので $1/\\sqrt J = ${n(s)}/\\sqrt{${k}} = ${f4(s / Math.sqrt(k))}$ です。`], [`The half-width is $1.96\\times ${f4(s / Math.sqrt(k))} = ${f4(v)}$.`, `半幅は $1.96\\times ${f4(s / Math.sqrt(k))} = ${f4(v)}$ です。`]], set: { n: k } }; }
      if (form === 1) { const v = s * Math.sqrt(Math.exp((Z * Z) / k) - 1); return {
        q: [`A normal sample has $n = ${k}$ and $\\hat\\sigma = ${n(s)}$. What is the half-width of the 95% likelihood-ratio interval for $\\mu$ from the profile likelihood?`, `正規標本で $n = ${k}$、$\\hat\\sigma = ${n(s)}$ です。プロファイル尤度による $\\mu$ の 95% 尤度比区間の半幅はいくつですか。`],
        a: { type: 'num', v },
        hint: ['Solve $\\tfrac n2\\log(1 + h^2/\\hat\\sigma^2) = 1.92$.', '$\\tfrac n2\\log(1 + h^2/\\hat\\sigma^2) = 1.92$ を解きます。'],
        sol: [[`$h^2/\\hat\\sigma^2 = e^{3.84/${k}} - 1 = ${f4(Math.exp((Z * Z) / k) - 1)}$.`, `$h^2/\\hat\\sigma^2 = e^{3.84/${k}} - 1 = ${f4(Math.exp((Z * Z) / k) - 1)}$ です。`], [`So $h = ${f4(v)}$, slightly wider than the Wald half-width $${f4((Z * s) / Math.sqrt(k))}$; the two agree as $n$ grows.`, `したがって $h = ${f4(v)}$ で、ワルドの半幅 $${f4((Z * s) / Math.sqrt(k))}$ より少し広くなります。$n$ が大きくなると 2 つは一致します。`]], set: { n: k } }; }
      const xb = r.int(-10, 10) / 10, m0 = r.int(-10, 10) / 10, v = k * Math.log(1 + ((xb - m0) / s) ** 2);
      return {
        q: [`A normal sample has $n = ${k}$, $\\bar x = ${n(xb)}$, $\\hat\\sigma = ${n(s)}$. Compute the profile likelihood-ratio statistic $2(\\hat\\ell - \\ell_p(\\mu_0))$ for $\\mu_0 = ${n(m0)}$.`, `正規標本で $n = ${k}$、$\\bar x = ${n(xb)}$、$\\hat\\sigma = ${n(s)}$ です。$\\mu_0 = ${n(m0)}$ でのプロファイル尤度比統計量 $2(\\hat\\ell - \\ell_p(\\mu_0))$ を計算してください。`],
        a: { type: 'num', v, tol: Math.max(1e-3, v * 0.005) },
        hint: ['$2(\\hat\\ell - \\ell_p(\\mu)) = n\\log(1 + (\\bar x - \\mu)^2/\\hat\\sigma^2)$.', '$2(\\hat\\ell - \\ell_p(\\mu)) = n\\log(1 + (\\bar x - \\mu)^2/\\hat\\sigma^2)$ です。'],
        sol: [[`$(\\bar x - \\mu_0)^2/\\hat\\sigma^2 = ${f4(((xb - m0) / s) ** 2)}$.`, `$(\\bar x - \\mu_0)^2/\\hat\\sigma^2 = ${f4(((xb - m0) / s) ** 2)}$ です。`], [`So the statistic is $${k}\\log(1 + ${f4(((xb - m0) / s) ** 2)}) = ${f4(v)}$, ${v > 3.84 ? 'above' : 'below'} $3.84$: $\\mu_0$ is ${v > 3.84 ? 'rejected' : 'not rejected'} at the 5% level.`, `したがって統計量は $${k}\\log(1 + ${f4(((xb - m0) / s) ** 2)}) = ${f4(v)}$ で、$3.84$ より${v > 3.84 ? '大きいので、5% 水準で $\\mu_0$ は棄却されます' : '小さいので、5% 水準で $\\mu_0$ は棄却されません'}。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) { const k = r.int(3, 20); return {
        q: [`For a normal sample of size $${k}$ with $\\hat\\sigma = 1$, give the profile log-likelihood $\\ell_p(\\sigma) - \\hat\\ell$.`, `$\\hat\\sigma = 1$ の大きさ $${k}$ の正規標本で、プロファイル対数尤度 $\\ell_p(\\sigma) - \\hat\\ell$ を答えてください。`],
        a: { type: 'expr', v: `-${k}*(ln(sigma)+1/(2*sigma^2)-1/2)`, vars: ['sigma'], dom: { sigma: [0.4, 2.5] }, lhs: ['$\\ell_p(\\sigma) - \\hat\\ell =$', '$\\ell_p(\\sigma) - \\hat\\ell =$'] },
        hint: ['Put $\\mu = \\bar x$ into $\\ell = -n\\log\\sigma - \\sum(x_i - \\mu)^2/2\\sigma^2$.', '$\\ell = -n\\log\\sigma - \\sum(x_i - \\mu)^2/2\\sigma^2$ に $\\mu = \\bar x$ を代入します。'],
        sol: [[`With $\\mu = \\bar x$, $\\sum(x_i - \\bar x)^2 = n\\hat\\sigma^2 = ${k}$, so $\\ell_p(\\sigma) = -${k}\\log\\sigma - ${k}/(2\\sigma^2)$ and $\\hat\\ell = -${k}/2$.`, `$\\mu = \\bar x$ では $\\sum(x_i - \\bar x)^2 = n\\hat\\sigma^2 = ${k}$ なので $\\ell_p(\\sigma) = -${k}\\log\\sigma - ${k}/(2\\sigma^2)$、$\\hat\\ell = -${k}/2$ です。`], [`So $\\ell_p - \\hat\\ell = -${k}(\\log\\sigma + 1/(2\\sigma^2) - 1/2)$, steep as $\\sigma\\to0$ and slowly falling for large $\\sigma$.`, `したがって $\\ell_p - \\hat\\ell = -${k}(\\log\\sigma + 1/(2\\sigma^2) - 1/2)$ で、$\\sigma\\to0$ で急に、大きい $\\sigma$ でゆっくり下がります。`]] }; }
      if (form === 1) { const which = r.int(0, 2), th = which === 2 ? r.pick([0.1, 0.2, 0.3, 0.5]) : r.pick([0.5, 1, 2, 4]), v = which === 0 ? 1 / th : which === 1 ? 1 / (th * th) : 1 / (th * (1 - th));
        const nm = [['Poisson with mean $\\lambda', 'ポアソン分布（平均 $\\lambda'], ['exponential with rate $\\lambda', '指数分布（率 $\\lambda'], ['Bernoulli with success probability $p', 'ベルヌーイ分布（成功確率 $p']][which];
        return {
          q: [`What is the Fisher information per observation for the ${nm[0]} = ${n(th)}$?`, `${nm[1]} = ${n(th)}$）の 1 観測あたりのフィッシャー情報量はいくつですか。`],
          a: { type: 'num', v },
          hint: ['$I = \\mathbb E[(\\partial_\\theta\\log f)^2] = -\\mathbb E[\\partial_\\theta^2\\log f]$.', '$I = \\mathbb E[(\\partial_\\theta\\log f)^2] = -\\mathbb E[\\partial_\\theta^2\\log f]$ です。'],
          sol: [[['$\\log f = x\\log\\lambda - \\lambda - \\log x!$, so $-\\partial_\\lambda^2\\log f = x/\\lambda^2$ with mean $1/\\lambda$.', '$\\log f = \\log\\lambda - \\lambda x$, so $-\\partial_\\lambda^2\\log f = 1/\\lambda^2$.', '$\\log f = x\\log p + (1-x)\\log(1-p)$, so $-\\mathbb E\\,\\partial_p^2\\log f = 1/p + 1/(1-p)$.'][which], ['$\\log f = x\\log\\lambda - \\lambda - \\log x!$ なので $-\\partial_\\lambda^2\\log f = x/\\lambda^2$ で、その平均は $1/\\lambda$ です。', '$\\log f = \\log\\lambda - \\lambda x$ なので $-\\partial_\\lambda^2\\log f = 1/\\lambda^2$ です。', '$\\log f = x\\log p + (1-x)\\log(1-p)$ なので $-\\mathbb E\\,\\partial_p^2\\log f = 1/p + 1/(1-p)$ です。'][which]], [`So $I = ${f4(v)}$, and no unbiased estimator from $n$ observations has variance below $${f4(1 / v)}/n$.`, `したがって $I = ${f4(v)}$ で、$n$ 個の観測値からのどの不偏推定量も分散は $${f4(1 / v)}/n$ を下回りません。`]],
        }; }
      const s = r.pick([1, 2, 3, 5, 10]), w = r.pick([0.2, 0.5, 1, 2]), v = Math.ceil(((Z * s) / w) ** 2);
      return {
        q: [`Observations are normal with $\\sigma = ${s}$. How many are needed for the 95% Wald interval for $\\mu$ to have half-width at most $${n(w)}$?`, `観測値は $\\sigma = ${s}$ の正規分布に従います。$\\mu$ の 95% ワルド区間の半幅を $${n(w)}$ 以下にするには、いくつ必要ですか。`],
        a: { type: 'int', v },
        hint: ['Solve $1.96\\,\\sigma/\\sqrt n \\le w$.', '$1.96\\,\\sigma/\\sqrt n \\le w$ を解きます。'],
        sol: [[`$\\sqrt n \\ge 1.96\\times ${s}/${n(w)} = ${f4((Z * s) / w)}$, so $n \\ge ${f4(((Z * s) / w) ** 2)}$.`, `$\\sqrt n \\ge 1.96\\times ${s}/${n(w)} = ${f4((Z * s) / w)}$ なので $n \\ge ${f4(((Z * s) / w) ** 2)}$ です。`], [`So $n = ${v}$: halving the width costs four times the data, because the information grows only linearly in $n$.`, `したがって $n = ${v}$ です。幅を半分にするには 4 倍のデータが必要です。情報量は $n$ に比例してしか増えないからです。`]],
      };
    },
  ];

  /* ---------------- se-cramer-rao ---------------- */
  Q['se-cramer-rao'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) { const s = r.pick([1, 2, 3, 0.5]), k = r.pick([10, 20, 25, 50, 100]), v = (s * s) / k; return {
        q: [`What is the Cramér–Rao lower bound on the variance of an unbiased estimator of $\\mu$ from $${k}$ observations of $N(\\mu, ${n(s * s)})$?`, `$N(\\mu, ${n(s * s)})$ の $${k}$ 個の観測値から $\\mu$ を推定する不偏推定量の分散について、クラメール・ラオの下界はいくつですか。`],
        a: { type: 'num', v },
        hint: ['$I = 1/\\sigma^2$ per observation.', '1 観測あたり $I = 1/\\sigma^2$ です。'],
        sol: [[`$1/(nI) = \\sigma^2/n = ${n(s * s)}/${k}$.`, `$1/(nI) = \\sigma^2/n = ${n(s * s)}/${k}$ です。`], [`That is $${f4(v)}$, attained by $\\bar X$: the sample mean is efficient here.`, `これは $${f4(v)}$ で、$\\bar X$ が達成します。ここでは標本平均が有効推定量です。`]], ...(s === 1 ? { set: { fam: 0, n: k } } : {}) }; }
      if (form === 1) { const b = r.pick([0.5, 1, 2, 3]), v = 1 / (b * b); return {
        q: [`What is the Fisher information for the location $\\theta$ of the Laplace density $\\tfrac{1}{2b}e^{-|x-\\theta|/b}$ with $b = ${n(b)}$?`, `ラプラス密度 $\\tfrac{1}{2b}e^{-|x-\\theta|/b}$（$b = ${n(b)}$）の位置 $\\theta$ についてのフィッシャー情報量はいくつですか。`],
        a: { type: 'num', v },
        hint: ['The score is $\\mathrm{sign}(x-\\theta)/b$.', 'スコアは $\\mathrm{sign}(x-\\theta)/b$ です。'],
        sol: [['The score has square $1/b^2$ almost everywhere.', 'スコアの 2 乗はほとんどいたるところ $1/b^2$ です。'], [`So $I = 1/b^2 = ${f4(v)}$, the same as a normal with $\\sigma = b$, although the Laplace variance is $2b^2$.`, `したがって $I = 1/b^2 = ${f4(v)}$ で、$\\sigma = b$ の正規分布と同じですが、ラプラス分布の分散は $2b^2$ です。`]] }; }
      const g = r.pick([0.5, 1, 2]), v = 1 / (2 * g * g);
      return {
        q: [`What is the Fisher information for the location of a Cauchy density with scale $\\gamma = ${n(g)}$?`, `尺度 $\\gamma = ${n(g)}$ のコーシー密度の位置についてのフィッシャー情報量はいくつですか。`],
        a: { type: 'num', v },
        hint: ['$I = 1/(2\\gamma^2)$.', '$I = 1/(2\\gamma^2)$ です。'],
        sol: [['The score is $2(x-\\theta)/(\\gamma^2 + (x-\\theta)^2)$, and its mean square works out to $1/(2\\gamma^2)$.', 'スコアは $2(x-\\theta)/(\\gamma^2 + (x-\\theta)^2)$ で、その 2 乗平均を計算すると $1/(2\\gamma^2)$ です。'], [`So $I = ${f4(v)}$: finite, although the Cauchy law has no mean or variance.`, `したがって $I = ${f4(v)}$ で、コーシー分布には平均も分散もないのに有限です。`]],
        ...(g === 1 ? { set: { fam: 2 } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) { const k = r.pick([20, 50, 100, 200]), v = (k * Math.PI) / 2; return {
        q: [`For normal data, about how many observations does the median need to match the precision of the mean from $${k}$ observations (large-sample approximation)?`, `正規データで、中央値が $${k}$ 個の観測値による平均と同じ精度を出すには、おおよそいくつの観測値が必要ですか（大標本近似）。`],
        a: { type: 'num', v, rel: 0.01 },
        hint: ['$\\mathrm{Var}(\\text{median}) \\approx \\pi\\sigma^2/(2n)$.', '$\\mathrm{Var}(\\text{中央値}) \\approx \\pi\\sigma^2/(2n)$ です。'],
        sol: [['Equal variances need $\\pi\\sigma^2/(2m) = \\sigma^2/n$, so $m = \\pi n/2$.', '分散が等しくなるには $\\pi\\sigma^2/(2m) = \\sigma^2/n$、つまり $m = \\pi n/2$ です。'], [`That is about $${n(v, 1)}$: the median's efficiency is $2/\\pi \\approx 0.64$.`, `これは約 $${n(v, 1)}$ です。中央値の効率は $2/\\pi \\approx 0.64$ です。`]], set: { fam: 0, n: k } }; }
      if (form === 1) { const b = r.pick([1, 2]), k = r.pick([10, 20, 40, 80]), v = (2 * b * b) / k; return {
        q: [`For $${k}$ Laplace observations with scale $b = ${b}$, what is the variance of the sample mean?`, `尺度 $b = ${b}$ のラプラス分布の観測値 $${k}$ 個について、標本平均の分散はいくつですか。`],
        a: { type: 'num', v },
        hint: ['The Laplace variance is $2b^2$.', 'ラプラス分布の分散は $2b^2$ です。'],
        sol: [[`$\\mathrm{Var}\\,\\bar X = 2b^2/n = ${2 * b * b}/${k}$.`, `$\\mathrm{Var}\\,\\bar X = 2b^2/n = ${2 * b * b}/${k}$ です。`], [`That is $${f4(v)}$, twice the Cramér–Rao bound $b^2/n = ${f4((b * b) / k)}$; the median comes close to the bound.`, `これは $${f4(v)}$ で、クラメール・ラオの下界 $b^2/n = ${f4((b * b) / k)}$ の 2 倍です。中央値は下界に近づきます。`]], ...(b === 1 ? { set: { fam: 1, n: k } } : {}) }; }
      const p = r.pick([0.1, 0.2, 0.3, 0.5, 0.7]), k = r.pick([25, 50, 100, 400]), v = (p * (1 - p)) / k;
      return {
        q: [`From $${k}$ Bernoulli($p$) trials with $p = ${n(p)}$, what is the Cramér–Rao bound on the variance of an unbiased estimator of $p$?`, `$p = ${n(p)}$ のベルヌーイ試行 $${k}$ 回から $p$ を推定する不偏推定量の分散について、クラメール・ラオの下界はいくつですか。`],
        a: { type: 'num', v },
        hint: ['$I(p) = 1/(p(1-p))$.', '$I(p) = 1/(p(1-p))$ です。'],
        sol: [[`$1/(nI) = p(1-p)/n = ${n(p * (1 - p))}/${k}$.`, `$1/(nI) = p(1-p)/n = ${n(p * (1 - p))}/${k}$ です。`], [`That is $${n(v, 6)}$, exactly the variance of the sample proportion, which is therefore efficient.`, `これは $${n(v, 6)}$ で、標本比率の分散そのものなので、標本比率は有効推定量です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) { const which = r.int(0, 1); return {
        q: [which === 0 ? 'Give the Fisher information per observation for a Poisson distribution, as a function of its mean $\\lambda$.' : 'Give the Fisher information per observation about $\\sigma$ for $N(0, \\sigma^2)$, as a function of $\\sigma$.', which === 0 ? 'ポアソン分布の 1 観測あたりのフィッシャー情報量を、平均 $\\lambda$ の関数として答えてください。' : '$N(0, \\sigma^2)$ の $\\sigma$ についての 1 観測あたりのフィッシャー情報量を、$\\sigma$ の関数として答えてください。'],
        a: { type: 'expr', v: which === 0 ? '1/lambda' : '2/sigma^2', vars: [which === 0 ? 'lambda' : 'sigma'], dom: which === 0 ? { lambda: [0.3, 4] } : { sigma: [0.3, 3] }, lhs: which === 0 ? ['$I(\\lambda) =$', '$I(\\lambda) =$'] : ['$I(\\sigma) =$', '$I(\\sigma) =$'] },
        hint: ['Use $I = -\\mathbb E[\\partial_\\theta^2\\log f]$.', '$I = -\\mathbb E[\\partial_\\theta^2\\log f]$ を使います。'],
        sol: which === 0 ? [['$\\partial_\\lambda^2\\log f = -x/\\lambda^2$ and $\\mathbb E X = \\lambda$.', '$\\partial_\\lambda^2\\log f = -x/\\lambda^2$、$\\mathbb E X = \\lambda$ です。'], ['So $I(\\lambda) = 1/\\lambda$, and $\\bar X$ with variance $\\lambda/n$ attains the bound.', 'したがって $I(\\lambda) = 1/\\lambda$ で、分散 $\\lambda/n$ の $\\bar X$ が下界を達成します。']] : [['$\\log f = -\\log\\sigma - x^2/2\\sigma^2$, so $-\\partial_\\sigma^2\\log f = -1/\\sigma^2 + 3x^2/\\sigma^4$.', '$\\log f = -\\log\\sigma - x^2/2\\sigma^2$ なので $-\\partial_\\sigma^2\\log f = -1/\\sigma^2 + 3x^2/\\sigma^4$ です。'], ['Taking the mean with $\\mathbb E X^2 = \\sigma^2$ gives $I(\\sigma) = 2/\\sigma^2$, the curvature seen in the profile likelihood for $\\sigma$.', '$\\mathbb E X^2 = \\sigma^2$ で平均をとると $I(\\sigma) = 2/\\sigma^2$ で、$\\sigma$ のプロファイル尤度に見える曲がり具合です。']],
      }; }
      if (form === 1) { const opts = [['the median', '中央値'], ['the mean', '平均'], ['the midrange', '最大値と最小値の中点'], ['the interquartile mean', '四分位平均']]; return {
        q: ['For Laplace data, which estimator of the center is asymptotically efficient?', 'ラプラス分布のデータで、中心の推定量のうち漸近的に有効なのはどれですか。'],
        a: { type: 'choice', opts, v: 0 },
        hint: ['Maximize $\\ell(\\theta) = -\\sum|x_i - \\theta|$.', '$\\ell(\\theta) = -\\sum|x_i - \\theta|$ を最大にします。'],
        sol: [['The log-likelihood $-\\sum|x_i - \\theta|$ is maximized at the median, so the median is the MLE.', '対数尤度 $-\\sum|x_i - \\theta|$ は中央値で最大になるので、中央値が最尤推定量です。'], ['MLEs attain the Cramér–Rao bound asymptotically, and here $n\\,\\mathrm{Var}(\\text{median}) \\to b^2 = 1/I$, while the mean has $2b^2$.', '最尤推定量は漸近的にクラメール・ラオの下界を達成し、ここでは $n\\,\\mathrm{Var}(\\text{中央値}) \\to b^2 = 1/I$ ですが、平均は $2b^2$ です。']],
        set: { fam: 1, n: 200 },
      }; }
      const th = r.pick([0.5, 1, 2, 5, 10]), k = r.pick([10, 25, 50, 100]), v = (th * th) / k;
      return {
        q: [`Exponential observations have mean $\\theta = ${n(th)}$. What is the Cramér–Rao bound for unbiased estimators of $\\theta$ from $${k}$ observations?`, `指数分布の観測値の平均は $\\theta = ${n(th)}$ です。$${k}$ 個の観測値から $\\theta$ を推定する不偏推定量について、クラメール・ラオの下界はいくつですか。`],
        a: { type: 'num', v },
        hint: ['With $f = e^{-x/\\theta}/\\theta$, $I(\\theta) = 1/\\theta^2$.', '$f = e^{-x/\\theta}/\\theta$ では $I(\\theta) = 1/\\theta^2$ です。'],
        sol: [[`$-\\partial_\\theta^2\\log f = -1/\\theta^2 + 2x/\\theta^3$, with mean $1/\\theta^2$.`, `$-\\partial_\\theta^2\\log f = -1/\\theta^2 + 2x/\\theta^3$ で、平均は $1/\\theta^2$ です。`], [`So the bound is $\\theta^2/n = ${f4(v)}$, and $\\bar X$, with variance $\\theta^2/n$, attains it.`, `したがって下界は $\\theta^2/n = ${f4(v)}$ で、分散 $\\theta^2/n$ の $\\bar X$ がこれを達成します。`]],
      };
    },
  ];

  /* ---------------- se-neyman-pearson ---------------- */
  Q['se-neyman-pearson'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) { const c = r.int(100, 300) / 100, v = 1 - Phi(c); return {
        q: [`A test rejects $H_0:\\ Z \\sim N(0,1)$ when $Z > ${n(c)}$. What is its size $\\alpha$?`, `$Z > ${n(c)}$ のとき $H_0:\\ Z \\sim N(0,1)$ を棄却する検定があります。有意水準 $\\alpha$ はいくつですか。`],
        a: { type: 'num', v, tol: 5e-4 },
        hint: ['$\\alpha = P_0(Z > c) = 1 - \\Phi(c)$.', '$\\alpha = P_0(Z > c) = 1 - \\Phi(c)$ です。'],
        sol: [[`$\\alpha = 1 - \\Phi(${n(c)})$.`, `$\\alpha = 1 - \\Phi(${n(c)})$ です。`], [`That is $${f4(v)}$.`, `これは $${f4(v)}$ です。`]], set: { kind: 0, c } }; }
      if (form === 1) { const m = r.int(5, 40) / 10, c = r.pick([1.28, 1.64, 1.96, 2.33]), v = 1 - Phi(c - m); return {
        q: [`Under $H_1$, $Z \\sim N(${n(m)}, 1)$. What is the power of the test that rejects when $Z > ${n(c)}$?`, `$H_1$ のもとで $Z \\sim N(${n(m)}, 1)$ です。$Z > ${n(c)}$ で棄却する検定の検出力はいくつですか。`],
        a: { type: 'num', v, tol: 5e-4 },
        hint: ['Power $= P_1(Z > c) = 1 - \\Phi(c - m)$.', '検出力 $= P_1(Z > c) = 1 - \\Phi(c - m)$ です。'],
        sol: [[`$1 - \\Phi(${n(c)} - ${n(m)}) = 1 - \\Phi(${n(c - m)})$.`, `$1 - \\Phi(${n(c)} - ${n(m)}) = 1 - \\Phi(${n(c - m)})$ です。`], [`That is $${f4(v)}$.`, `これは $${f4(v)}$ です。`]], ...(m <= 3 ? { set: { kind: 0, n: 1, d: m, c } } : {}) }; }
      return {
        q: ['$H_0:\\ X \\sim N(0, 1)$ against $H_1:\\ X \\sim N(0, 4)$, one observation. Which rejection region does the Neyman–Pearson lemma give?', '1 個の観測値で $H_0:\\ X \\sim N(0, 1)$ 対 $H_1:\\ X \\sim N(0, 4)$ です。ネイマン・ピアソンの補題が与える棄却域はどれですか。'],
        a: { type: 'choice', opts: [['$|x| > c$', '$|x| > c$'], ['$x > c$', '$x > c$'], ['$|x| < c$', '$|x| < c$'], ['$x < -c$', '$x < -c$']], v: 0 },
        hint: ['Where is $f_1/f_0$ large?', '$f_1/f_0$ が大きいのはどこですか。'],
        sol: [['$f_1/f_0 = \\tfrac12 e^{3x^2/8}$ increases with $x^2$.', '$f_1/f_0 = \\tfrac12 e^{3x^2/8}$ は $x^2$ とともに増えます。'], ['So the region $\\{f_1/f_0 > k\\}$ is $|x| > c$, both tails.', 'したがって棄却域 $\\{f_1/f_0 > k\\}$ は $|x| > c$、両側の裾です。']],
        set: { kind: 1, s1: 2 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) { const a = r.pick([0.1, 0.05, 0.025, 0.01, 0.001]), v = Phinv(1 - a); return {
        q: [`For $H_0:\\ Z \\sim N(0,1)$ and a test that rejects when $Z > c$, which $c$ gives size $\\alpha = ${n(a)}$?`, `$H_0:\\ Z \\sim N(0,1)$ と、$Z > c$ で棄却する検定について、有意水準 $\\alpha = ${n(a)}$ を与える $c$ はいくつですか。`],
        a: { type: 'num', v, tol: 2e-3 },
        hint: ['$c = \\Phi^{-1}(1 - \\alpha)$.', '$c = \\Phi^{-1}(1 - \\alpha)$ です。'],
        sol: [[`$\\Phi(c) = ${n(1 - a)}$.`, `$\\Phi(c) = ${n(1 - a)}$ です。`], [`So $c = ${n(v, 3)}$.`, `したがって $c = ${n(v, 3)}$ です。`]], set: { kind: 0, c: Math.round(v * 100) / 100 } }; }
      if (form === 1) { const k = r.int(1, 25), mu = r.int(2, 12) / 20, m = mu * Math.sqrt(k), c = 1.6448536269514722, v = 1 - Phi(c - m); return {
        q: [`From $n = ${k}$ observations of $N(\\mu, 1)$, test $\\mu = 0$ against $\\mu = ${n(mu)}$ at size $0.05$ with the best test. What is its power?`, `$N(\\mu, 1)$ の $n = ${k}$ 個の観測値で、$\\mu = 0$ 対 $\\mu = ${n(mu)}$ を有意水準 $0.05$ の最良の検定で検定します。検出力はいくつですか。`],
        a: { type: 'num', v, tol: 1e-3 },
        hint: ['Reject when $\\sqrt n\\bar X > 1.645$; under $H_1$, $\\sqrt n\\bar X \\sim N(\\sqrt n\\mu_1, 1)$.', '$\\sqrt n\\bar X > 1.645$ で棄却し、$H_1$ のもとで $\\sqrt n\\bar X \\sim N(\\sqrt n\\mu_1, 1)$ です。'],
        sol: [[`$\\sqrt n\\mu_1 = ${f4(m)}$.`, `$\\sqrt n\\mu_1 = ${f4(m)}$ です。`], [`Power $= 1 - \\Phi(1.645 - ${f4(m)}) = ${f4(v)}$.`, `検出力 $= 1 - \\Phi(1.645 - ${f4(m)}) = ${f4(v)}$ です。`]], set: { kind: 0, d: mu, n: k, c: 1.64 } }; }
      const c = r.int(100, 300) / 100, v = 2 * (1 - Phi(c));
      return {
        q: [`A test of $H_0:\\ X \\sim N(0,1)$ rejects when $|X| > ${n(c)}$. What is its size?`, `$|X| > ${n(c)}$ で $H_0:\\ X \\sim N(0,1)$ を棄却する検定の有意水準はいくつですか。`],
        a: { type: 'num', v, tol: 5e-4 },
        hint: ['Both tails count.', '両側の裾を数えます。'],
        sol: [[`$\\alpha = 2(1 - \\Phi(${n(c)}))$.`, `$\\alpha = 2(1 - \\Phi(${n(c)}))$ です。`], [`That is $${f4(v)}$.`, `これは $${f4(v)}$ です。`]], set: { kind: 1, c },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) { const mu = r.pick([0.2, 0.25, 0.3, 0.4, 0.5, 0.8, 1]), pw = r.pick([0.8, 0.9, 0.95]), za = 1.6448536269514722, zb = Phinv(pw), v = Math.ceil(((za + zb) / mu) ** 2); return {
        q: [`How many observations of $N(\\mu, 1)$ are needed for the one-sided test of $\\mu = 0$ against $\\mu = ${n(mu)}$ at size $0.05$ to have power at least $${n(pw)}$?`, `$N(\\mu, 1)$ の観測値で、$\\mu = 0$ 対 $\\mu = ${n(mu)}$ の有意水準 $0.05$ の片側検定の検出力を $${n(pw)}$ 以上にするには、観測値はいくつ必要ですか。`],
        a: { type: 'int', v },
        hint: ['Need $\\sqrt n\\mu_1 \\ge z_{0.95} + z_{\\text{power}}$.', '$\\sqrt n\\mu_1 \\ge z_{0.95} + z_{\\text{検出力}}$ が必要です。'],
        sol: [[`$z_{0.95} = 1.645$ and $\\Phi^{-1}(${n(pw)}) = ${n(zb, 3)}$, so $\\sqrt n \\ge ${n(za + zb, 3)}/${n(mu)}$.`, `$z_{0.95} = 1.645$、$\\Phi^{-1}(${n(pw)}) = ${n(zb, 3)}$ なので $\\sqrt n \\ge ${n(za + zb, 3)}/${n(mu)}$ です。`], [`So $n \\ge ${f4(((za + zb) / mu) ** 2)}$, that is $n = ${v}$; halving the effect quadruples the sample.`, `したがって $n \\ge ${f4(((za + zb) / mu) ** 2)}$、つまり $n = ${v}$ です。効果が半分になると標本は 4 倍必要です。`]] }; }
      if (form === 1) { const m = r.int(2, 40) / 10, which = r.int(0, 1), s1 = r.pick([1.5, 2, 3, 4]), v = which === 0 ? Phi(m / Math.SQRT2) : (2 / Math.PI) * Math.atan(s1); return {
        q: [which === 0 ? `Under $H_0$, $Z \\sim N(0,1)$; under $H_1$, $Z \\sim N(${n(m)},1)$. What is the area under the ROC curve of the test $Z > c$?` : `$H_0:\\ N(0,1)$ against $H_1:\\ N(0, ${n(s1 * s1)})$ with one observation. What is the area under the ROC curve of the test $|x| > c$?`, which === 0 ? `$H_0$ のもとで $Z \\sim N(0,1)$、$H_1$ のもとで $Z \\sim N(${n(m)},1)$ です。検定 $Z > c$ の ROC 曲線の下の面積はいくつですか。` : `1 個の観測値で $H_0:\\ N(0,1)$ 対 $H_1:\\ N(0, ${n(s1 * s1)})$ です。検定 $|x| > c$ の ROC 曲線の下の面積はいくつですか。`],
        a: { type: 'num', v, tol: 5e-4 },
        hint: ['The AUC is $P(\\text{score under } H_1 > \\text{score under } H_0)$ for independent draws.', 'AUC は独立な値どうしで $P(H_1\\text{ のもとの値} > H_0\\text{ のもとの値})$ です。'],
        sol: which === 0 ? [[`$Z_1 - Z_0 \\sim N(${n(m)}, 2)$.`, `$Z_1 - Z_0 \\sim N(${n(m)}, 2)$ です。`], [`So AUC $= P(Z_1 - Z_0 > 0) = \\Phi(${n(m)}/\\sqrt2) = ${f4(v)}$.`, `したがって AUC $= P(Z_1 - Z_0 > 0) = \\Phi(${n(m)}/\\sqrt2) = ${f4(v)}$ です。`]] : [[`We need $P(${n(s1)}|Z_1| > |Z_0|)$ for independent standard normals.`, `独立な標準正規変数について $P(${n(s1)}|Z_1| > |Z_0|)$ を求めます。`], [`By the rotational symmetry of $(Z_0, Z_1)$ this is $\\tfrac2\\pi\\arctan ${n(s1)} = ${f4(v)}$.`, `$(Z_0, Z_1)$ の回転対称性から、これは $\\tfrac2\\pi\\arctan ${n(s1)} = ${f4(v)}$ です。`]],
        ...(which === 0 ? (m <= 3 ? { set: { kind: 0, n: 1, d: m } } : {}) : { set: { kind: 1, s1 } }) }; }
      const m = r.int(5, 30) / 10, c = r.int(100, 250) / 100, v = Math.exp(m * c - (m * m) / 2);
      return {
        q: [`$H_0:\\ Z \\sim N(0,1)$, $H_1:\\ Z \\sim N(${n(m)},1)$. The test rejects when $Z > ${n(c)}$. What likelihood-ratio threshold $k$ does this correspond to?`, `$H_0:\\ Z \\sim N(0,1)$、$H_1:\\ Z \\sim N(${n(m)},1)$ です。検定は $Z > ${n(c)}$ で棄却します。これに対応する尤度比のしきい値 $k$ はいくつですか。`],
        a: { type: 'num', v },
        hint: ['$f_1(z)/f_0(z) = e^{mz - m^2/2}$.', '$f_1(z)/f_0(z) = e^{mz - m^2/2}$ です。'],
        sol: [[`The ratio at $z = c$ is $e^{${n(m)}\\cdot ${n(c)} - ${n(m * m)}/2} = e^{${f4(m * c - (m * m) / 2)}}$.`, `$z = c$ での比は $e^{${n(m)}\\cdot ${n(c)} - ${n(m * m)}/2} = e^{${f4(m * c - (m * m) / 2)}}$ です。`], [`So $k = ${f4(v)}$: rejecting when $Z > ${n(c)}$ is the same as rejecting when the likelihood ratio exceeds $k$.`, `したがって $k = ${f4(v)}$ です。$Z > ${n(c)}$ で棄却することは、尤度比が $k$ を超えたら棄却することと同じです。`]],
        ...(m <= 3 ? { set: { kind: 0, n: 1, d: m, c } } : {}),
      };
    },
  ];
})();
