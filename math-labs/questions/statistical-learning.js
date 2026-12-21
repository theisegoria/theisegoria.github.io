'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const st = (z, l) => Math.sign(z) * Math.max(0, Math.abs(z) - l);

  /* ---------------- sl-bias-variance ---------------- */
  Q['sl-bias-variance'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const N = r.int(6, 30);
        return {
          q: [`A polynomial is fitted to $n = ${N}$ points with distinct $x$ values. What is the lowest degree $d$ at which it can pass through every point?`, `$x$ の値がすべて異なる $n = ${N}$ 個の点に多項式を当てはめます。すべての点を通ることができる最小の次数 $d$ はいくらですか。`],
          a: { type: 'int', v: N - 1 },
          hint: ['Count coefficients: degree $d$ has $d + 1$.', '係数を数えます。次数 $d$ の多項式の係数は $d + 1$ 個です。'],
          sol: [[`Interpolating $n$ points needs $n$ free coefficients, so $d + 1 = ${N}$.`, `$n$ 個の点を補間するには $n$ 個の自由な係数が必要なので、$d + 1 = ${N}$ です。`], [`$d = ${N - 1}$, the interpolation threshold, where test error spikes.`, `$d = ${N - 1}$ で、テスト誤差が跳ね上がる補間のしきい値です。`]],
          ...(N === 15 ? { set: { d: 14 } } : {}),
        };
      }
      if (form === 1) {
        const b2 = r.pick([0.01, 0.02, 0.05, 0.08, 0.12]), vr = r.pick([0.005, 0.01, 0.03, 0.06]), s = r.pick([0.1, 0.2, 0.3]), tot = b2 + vr + s * s;
        return {
          q: [`At some point $x$ a fitted model has squared bias ${b2} and variance ${vr}, and new observations carry noise of standard deviation $\\sigma = ${s}$. What is the expected squared error in predicting a new $y$ at $x$?`, `ある点 $x$ で、当てはめたモデルの二乗バイアスが ${b2}、分散が ${vr} で、新しい観測は標準偏差 $\\sigma = ${s}$ の雑音を含みます。$x$ での新しい $y$ を予測するときの二乗誤差の期待値はいくらですか。`],
          a: { type: 'num', v: tot, rel: 0.002 },
          hint: ['The three sources of error are independent, so their squares add.', '3 つの誤差の源は独立なので、2 乗が足し合わされます。'],
          sol: [[`$\\text{bias}^2 + \\text{variance} + \\sigma^2$ $= ${b2} + ${vr} + ${n(s * s, 2)}$.`, `$\\text{バイアス}^2 + \\text{分散} + \\sigma^2$ $= ${b2} + ${vr} + ${n(s * s, 2)}$ です。`], [`$= ${n(tot, 4)}$. The last term is irreducible: no model can predict noise.`, `$= ${n(tot, 4)}$ です。最後の項は減らせません。どんなモデルも雑音は予測できないからです。`]],
        };
      }
      return {
        q: ['As the degree of a least-squares polynomial fit rises, which of these can only go down (or stay the same)?', '最小二乗法で当てはめる多項式の次数を上げていくと、次のうち下がる（または変わらない）ことしかないのはどれですか。'],
        a: { type: 'choice', opts: [['the training error', '訓練誤差'], ['the test error', 'テスト誤差'], ['the squared bias at every point', 'すべての点での二乗バイアス'], ['the variance', '分散']], v: 0 },
        hint: ['A higher degree contains every lower-degree polynomial.', '高い次数の多項式は、低い次数の多項式をすべて含みます。'],
        sol: [['Least squares at degree $d + 1$ could choose the degree-$d$ fit, so it fits the training data at least as well.', '次数 $d + 1$ の最小二乗法は次数 $d$ の当てはめを選ぶこともできるので、訓練データに少なくとも同じくらいよく合います。'], ['Test error and variance can rise, which is the whole difficulty; bias usually falls but not at every point.', 'テスト誤差と分散は上がりえます。それこそが難しさの核心です。バイアスはふつう下がりますが、すべての点でとは限りません。']],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const N = r.pick([15, 20, 30, 50]), p = r.int(2, 8), s = r.pick([0.1, 0.25, 0.5, 1]), v = (s * s * (N - p)) / N;
        return {
          q: [`A model with $p = ${p}$ coefficients contains the true function and is fitted by least squares to $n = ${N}$ points with noise $\\sigma = ${s}$. What is the expected training mean squared error?`, `真の関数を含む、係数が $p = ${p}$ 個のモデルを、雑音 $\\sigma = ${s}$ の $n = ${N}$ 個の点に最小二乗法で当てはめます。訓練データでの平均二乗誤差の期待値はいくらですか。`],
          a: { type: 'num', v, rel: 0.003 },
          hint: ['The residual vector is the noise projected onto an $(n - p)$-dimensional subspace.', '残差ベクトルは、雑音を $(n - p)$ 次元の部分空間に射影したものです。'],
          sol: [[`$\\mathbb E\\|\\mathbf r\\|^2 = \\sigma^2(n - p)$, so the mean is $\\sigma^2(n - p)/n = ${n(s * s, 4)} \\times ${N - p}/${N}$.`, `$\\mathbb E\\|\\mathbf r\\|^2 = \\sigma^2(n - p)$ なので、平均は $\\sigma^2(n - p)/n = ${n(s * s, 4)} \\times ${N - p}/${N}$ です。`], [`$${n(v, 4)}$, less than $\\sigma^2 = ${n(s * s, 4)}$: the fit has absorbed part of the noise, which is why training error is optimistic.`, `$${n(v, 4)}$ で、$\\sigma^2 = ${n(s * s, 4)}$ より小さくなります。当てはめが雑音の一部を吸い込んでいるからで、訓練誤差が楽観的になるのはこのためです。`]],
        };
      }
      if (form === 1) {
        const N = r.pick([10, 15, 20, 40]), p = r.int(1, 8), s = r.pick([0.2, 0.25, 0.5, 1]), v = (s * s * p) / N;
        return {
          q: [`Least squares with $p = ${p}$ coefficients on $n = ${N}$ points, noise $\\sigma = ${s}$. Averaged over the $n$ sample points, what is the variance of the fitted values?`, `$n = ${N}$ 個の点に係数 $p = ${p}$ 個の最小二乗法を使い、雑音は $\\sigma = ${s}$ です。$n$ 個の標本点について平均した、当てはめた値の分散はいくらですか。`],
          a: { type: 'num', v, rel: 0.003 },
          hint: ['Fitted values are $H\\mathbf y$ with $H$ a projection of trace $p$.', '当てはめた値は $H\\mathbf y$ で、$H$ はトレースが $p$ の射影です。'],
          sol: [[`$\\operatorname{Cov}(H\\mathbf y) = \\sigma^2 H$, and $\\operatorname{tr} H = p$.`, `$\\operatorname{Cov}(H\\mathbf y) = \\sigma^2 H$ で、$\\operatorname{tr} H = p$ です。`], [`Average variance $= \\sigma^2 p/n = ${n(v, 4)}$: every extra coefficient adds $\\sigma^2/n$.`, `平均の分散は $\\sigma^2 p/n = ${n(v, 4)}$ です。係数が一つ増えるごとに $\\sigma^2/n$ ずつ増えます。`]],
        };
      }
      const N = r.pick([4, 9, 16, 25, 100]), s = r.pick([0.3, 0.5, 1, 2]), v = (s * s) / N;
      return {
        q: [`Fitting a constant (degree 0) to $n = ${N}$ noisy points, noise $\\sigma = ${s}$: what is the variance of the fitted constant?`, `雑音 $\\sigma = ${s}$ の $n = ${N}$ 個の点に定数（次数 0）を当てはめます。当てはめた定数の分散はいくらですか。`],
        a: { type: 'num', v, rel: 0.003 },
        hint: ['The fitted constant is the sample mean.', '当てはめた定数は標本平均です。'],
        sol: [[`$\\hat c = \\bar y$, and $\\operatorname{Var}\\bar y = \\sigma^2/n = ${n(s * s, 2)}/${N}$.`, `$\\hat c = \\bar y$ で、$\\operatorname{Var}\\bar y = \\sigma^2/n = ${n(s * s, 2)}/${N}$ です。`], [`$${sig(v, 3)}$: tiny variance, but a constant cannot follow any curve, so its bias is large.`, `$${sig(v, 3)}$ です。分散はとても小さいのですが、定数はどんな曲線も追えないので、バイアスは大きくなります。`]],
        set: { d: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const b = r.pick([0.5, 1, 2, 3]), s = r.pick([0.5, 1, 1.5, 2]), lam = (s * s) / (b * b);
        return {
          q: [`One predictor with $\\sum x_i^2 = 1$, true slope $\\beta = ${b}$ and noise $\\sigma = ${s}$. Ridge gives $\\hat\\beta_\\lambda = \\hat\\beta/(1 + \\lambda)$, with mean squared error $\\bigl(\\lambda\\beta/(1+\\lambda)\\bigr)^2 + \\sigma^2/(1+\\lambda)^2$. Which $\\lambda$ minimizes it?`, `説明変数が一つで $\\sum x_i^2 = 1$、真の傾きが $\\beta = ${b}$、雑音が $\\sigma = ${s}$ とします。リッジは $\\hat\\beta_\\lambda = \\hat\\beta/(1 + \\lambda)$ を与え、平均二乗誤差は $\\bigl(\\lambda\\beta/(1+\\lambda)\\bigr)^2 + \\sigma^2/(1+\\lambda)^2$ です。これを最小にする $\\lambda$ はいくらですか。`],
          a: { type: 'num', v: lam, rel: 0.003 },
          hint: ['Write the error as $(\\lambda^2\\beta^2 + \\sigma^2)/(1+\\lambda)^2$ and differentiate.', '誤差を $(\\lambda^2\\beta^2 + \\sigma^2)/(1+\\lambda)^2$ と書いて微分します。'],
          sol: [['The derivative is proportional to $\\lambda\\beta^2(1+\\lambda) - (\\lambda^2\\beta^2 + \\sigma^2)$ $= \\lambda\\beta^2 - \\sigma^2$.', '導関数は $\\lambda\\beta^2(1+\\lambda) - (\\lambda^2\\beta^2 + \\sigma^2)$ $= \\lambda\\beta^2 - \\sigma^2$ に比例します。'], [`So $\\lambda^* = \\sigma^2/\\beta^2 = ${n(lam, 4)}$: the noisier the data relative to the signal, the more shrinkage pays. Some shrinkage always helps, since $\\lambda^* > 0$.`, `したがって $\\lambda^* = \\sigma^2/\\beta^2 = ${n(lam, 4)}$ です。信号に比べてデータの雑音が大きいほど、縮小が得になります。$\\lambda^* > 0$ なので、少しの縮小は常に役に立ちます。`]],
        };
      }
      if (form === 1) {
        return {
          q: ['With $\\beta = 1$ and $\\sigma = 1$ in the one-predictor ridge problem above ($\\sum x_i^2 = 1$), write the mean squared error of $\\hat\\beta_\\lambda = \\hat\\beta/(1+\\lambda)$ as a function of $\\lambda$ (write $\\lambda$ as l).', '説明変数が一つのリッジの問題（$\\sum x_i^2 = 1$）で $\\beta = 1$、$\\sigma = 1$ のとき、$\\hat\\beta_\\lambda = \\hat\\beta/(1+\\lambda)$ の平均二乗誤差を $\\lambda$ の関数として書いてください（$\\lambda$ は l と書いてください）。'],
          a: { type: 'expr', v: '(l^2+1)/(1+l)^2', vars: ['l'], dom: { l: [0.1, 3] }, lhs: ['$\\text{MSE}(\\lambda) =$', '$\\text{MSE}(\\lambda) =$'] },
          hint: ['Bias is $\\mathbb E\\hat\\beta_\\lambda - \\beta = -\\lambda/(1+\\lambda)$ and variance is $1/(1+\\lambda)^2$.', 'バイアスは $\\mathbb E\\hat\\beta_\\lambda - \\beta = -\\lambda/(1+\\lambda)$、分散は $1/(1+\\lambda)^2$ です。'],
          sol: [['$\\text{bias}^2 = \\lambda^2/(1+\\lambda)^2$ and $\\text{variance} = 1/(1+\\lambda)^2$.', '$\\text{バイアス}^2 = \\lambda^2/(1+\\lambda)^2$、$\\text{分散} = 1/(1+\\lambda)^2$ です。'], ['$\\text{MSE} = (\\lambda^2 + 1)/(1+\\lambda)^2$, which equals 1 at $\\lambda = 0$ and falls to its minimum $1/2$ at $\\lambda = 1$.', '$\\text{MSE} = (\\lambda^2 + 1)/(1+\\lambda)^2$ で、$\\lambda = 0$ では 1、$\\lambda = 1$ で最小値 $1/2$ になります。']],
        };
      }
      const N = r.pick([20, 50, 100]), p = r.int(2, 10), s = r.pick([0.5, 1, 2]), opt = (2 * s * s * p) / N;
      return {
        q: [`For least squares with $p = ${p}$ coefficients on $n = ${N}$ points and noise $\\sigma = ${s}$, by how much does the expected in-sample prediction error (fresh noise at the same $x_i$) exceed the expected training error?`, `$n = ${N}$ 個の点、係数 $p = ${p}$ 個、雑音 $\\sigma = ${s}$ の最小二乗法で、標本内の予測誤差（同じ $x_i$ での新しい雑音）の期待値は、訓練誤差の期待値をどれだけ上回りますか。`],
        a: { type: 'num', v: opt, rel: 0.003 },
        hint: ['Training error is $\\sigma^2(n-p)/n$; prediction error at the same points is $\\sigma^2(n+p)/n$ for a correct model.', '正しいモデルでは、訓練誤差は $\\sigma^2(n-p)/n$、同じ点での予測誤差は $\\sigma^2(n+p)/n$ です。'],
        sol: [[`The gap is $2\\sigma^2p/n = 2 \\times ${n(s * s, 2)} \\times ${p}/${N}$.`, `差は $2\\sigma^2p/n = 2 \\times ${n(s * s, 2)} \\times ${p}/${N}$ です。`], [`$${n(opt, 4)}$: this optimism is the correction in Mallows' $C_p$ and the AIC, which add a penalty proportional to the number of parameters.`, `$${n(opt, 4)}$ です。この楽観の分が、パラメータの数に比例する罰則を加えるマローズの $C_p$ や AIC の補正です。`]],
      };
    },
  ];

  /* ---------------- sl-ridge-lasso ---------------- */
  Q['sl-ridge-lasso'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const z = r.sign() * r.pick([0.4, 1.2, 2.5, 3, 4.5]), l = r.pick([0.5, 1, 2, 3]), v = st(z, l);
        return {
          q: [`Evaluate the soft-thresholding operator $S_\\lambda(z) = \\operatorname{sign}(z)\\,(|z| - \\lambda)_+$ at $z = ${z}$, $\\lambda = ${l}$.`, `軟しきい値作用素 $S_\\lambda(z) = \\operatorname{sign}(z)\\,(|z| - \\lambda)_+$ を $z = ${z}$、$\\lambda = ${l}$ で求めてください。`],
          a: { type: 'num', v, tol: 1e-6 },
          hint: ['Move $z$ toward zero by $\\lambda$, and stop at zero.', '$z$ を 0 の方へ $\\lambda$ だけ動かし、0 で止めます。'],
          sol: [[`$|z| - \\lambda = ${n(Math.abs(z) - l, 2)}$${Math.abs(z) <= l ? ', which is not positive, so the result is 0' : ''}.`, `$|z| - \\lambda = ${n(Math.abs(z) - l, 2)}$ です${Math.abs(z) <= l ? '。正ではないので、結果は 0 です' : ''}。`], [`$S_\\lambda(z) = ${n(v, 2)}$. This is the lasso estimate for one standardized predictor: small effects are set exactly to zero.`, `$S_\\lambda(z) = ${n(v, 2)}$ です。これは標準化した説明変数が一つのときのラッソ推定値で、小さな効果はちょうど 0 になります。`]],
        };
      }
      if (form === 1) {
        const bh = r.pick([0.8, 1.5, 2.4, 3]), l = r.pick([0.25, 0.5, 1, 3]), v = bh / (1 + l);
        return {
          q: [`With orthonormal predictors, least squares gives $\\hat\\beta_j = ${bh}$. What does ridge regression with $\\lambda = ${l}$ give for this coefficient?`, `説明変数が正規直交のとき、最小二乗法は $\\hat\\beta_j = ${bh}$ を与えます。$\\lambda = ${l}$ のリッジ回帰では、この係数はいくらになりますか。`],
          a: { type: 'num', v, rel: 0.002 },
          hint: ['With $X^{\\mathsf T}X = I$, ridge divides by $1 + \\lambda$.', '$X^{\\mathsf T}X = I$ のとき、リッジは $1 + \\lambda$ で割ります。'],
          sol: [[`$(I + \\lambda I)^{-1}X^{\\mathsf T}\\mathbf y = \\hat\\beta/(1+\\lambda) = ${bh}/${n(1 + l, 2)}$.`, `$(I + \\lambda I)^{-1}X^{\\mathsf T}\\mathbf y = \\hat\\beta/(1+\\lambda) = ${bh}/${n(1 + l, 2)}$ です。`], [`$${n(v, 4)}$: shrunk by a fixed proportion, never to zero, unlike the lasso, which would subtract a fixed amount.`, `$${n(v, 4)}$ です。一定の割合で縮むだけで、0 にはなりません。一定の量を引くラッソとは違います。`]],
        };
      }
      return {
        q: ['Which method can produce a model in which some coefficients are exactly zero?', '一部の係数がちょうど 0 であるモデルをつくれるのはどの手法ですか。'],
        a: { type: 'choice', opts: [['the lasso', 'ラッソ'], ['ridge regression', 'リッジ回帰'], ['ordinary least squares', '通常の最小二乗法'], ['none of them, zero coefficients have probability zero', 'どれでもない。係数が 0 になる確率は 0']], v: 0 },
        hint: ['Think of the shape of the budget region.', '予算の領域の形を考えてください。'],
        sol: [['The $\\ell_1$ ball has corners on the axes, and the error ellipses often touch it first at a corner.', '$\\ell_1$ 球は軸の上に角をもち、誤差の楕円はしばしば最初に角で触れます。'], ['So the lasso selects variables; ridge and least squares give nonzero coefficients with probability one.', 'そのためラッソは変数を選びます。リッジと最小二乗法の係数は確率 1 で 0 ではありません。']],
        set: { pen: 1, s: 0.3 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const rho = r.pick([0, 0.5, -0.5]), l = r.pick([0.5, 1, 2]), b1 = r.pick([1, 2]), b2 = r.pick([0.5, 1, -1]);
        const A = [[1 + l, rho], [rho, 1 + l]], rhs = [b1 + rho * b2, rho * b1 + b2], det = A[0][0] * A[1][1] - rho * rho, x = (rhs[0] * A[1][1] - rho * rhs[1]) / det, y = (A[0][0] * rhs[1] - rho * rhs[0]) / det;
        return {
          q: [`Two standardized predictors with correlation $\\rho = ${rho}$, so $X^{\\mathsf T}X/n = \\begin{pmatrix}1&${rho}\\\\${rho}&1\\end{pmatrix}$, and least squares estimate $\\hat\\beta = (${b1}, ${b2})$. Solve $(A + \\lambda I)\\beta = A\\hat\\beta$ for the ridge estimate with $\\lambda = ${l}$.`, `相関 $\\rho = ${rho}$ の標準化した 2 つの説明変数で $X^{\\mathsf T}X/n = \\begin{pmatrix}1&${rho}\\\\${rho}&1\\end{pmatrix}$、最小二乗推定値が $\\hat\\beta = (${b1}, ${b2})$ です。$\\lambda = ${l}$ のリッジ推定値を、$(A + \\lambda I)\\beta = A\\hat\\beta$ を解いて求めてください。`],
          a: { type: 'tuple', v: [x, y], labels: ['$\\beta_1$', '$\\beta_2$'], tol: 0.002 },
          hint: ['Compute $A\\hat\\beta$ first, then invert a $2\\times2$ matrix.', 'まず $A\\hat\\beta$ を計算し、それから $2\\times2$ 行列の逆行列を使います。'],
          sol: [[`$A\\hat\\beta = (${n(rhs[0], 3)}, ${n(rhs[1], 3)})$ and $\\det(A+\\lambda I) = ${n(det, 4)}$.`, `$A\\hat\\beta = (${n(rhs[0], 3)}, ${n(rhs[1], 3)})$、$\\det(A+\\lambda I) = ${n(det, 4)}$ です。`], [`$\\beta = (${n(x, 3)}, ${n(y, 3)})$: both coefficients shrink, neither reaches zero.`, `$\\beta = (${n(x, 3)}, ${n(y, 3)})$ です。どちらの係数も縮みますが、0 にはなりません。`]],
          set: { pen: 0, rho },
        };
      }
      if (form === 1) {
        const b1 = r.pick([1.5, 2, 2.5]), b2 = r.pick([0.5, 0.8, 1]), t = r.pick([0.5, 1, 1.5, 2, 2.5].filter((x) => x < b1 + b2)), lam = (b1 + b2 - t) / 2;
        const x = t <= b1 - b2 ? t : b1 - lam, y = t <= b1 - b2 ? 0 : b2 - lam;
        return {
          q: [`Uncorrelated predictors ($\\rho = 0$), least squares $\\hat\\beta = (${b1}, ${b2})$. Find the lasso estimate under the budget $|\\beta_1| + |\\beta_2| \\le ${t}$.`, `相関のない説明変数（$\\rho = 0$）で、最小二乗推定値が $\\hat\\beta = (${b1}, ${b2})$ です。予算 $|\\beta_1| + |\\beta_2| \\le ${t}$ のもとでのラッソ推定値を求めてください。`],
          a: { type: 'tuple', v: [x, y], labels: ['$\\beta_1$', '$\\beta_2$'], tol: 0.002 },
          hint: ['With $\\rho = 0$ the lasso soft-thresholds each coefficient by the same amount, chosen to use the whole budget.', '$\\rho = 0$ のとき、ラッソは各係数を同じ量だけ軟しきい値処理し、その量は予算をちょうど使い切るように決まります。'],
          sol: t <= b1 - b2
            ? [[`Shrinking both by $\\delta$ until the budget is met would need $\\delta = ${n(lam, 3)} > \\hat\\beta_2$, so $\\beta_2$ hits zero first.`, `両方を $\\delta$ ずつ縮めて予算に合わせるには $\\delta = ${n(lam, 3)} > \\hat\\beta_2$ が必要なので、先に $\\beta_2$ が 0 になります。`], [`Then $\\beta = (${t}, 0)$: the corner of the diamond.`, `そのとき $\\beta = (${t}, 0)$ で、ひし形の角です。`]]
            : [[`Subtract $\\delta$ from both: $(${b1} - \\delta) + (${b2} - \\delta) = ${t}$ gives $\\delta = ${n(lam, 3)}$.`, `両方から $\\delta$ を引きます。$(${b1} - \\delta) + (${b2} - \\delta) = ${t}$ から $\\delta = ${n(lam, 3)}$ です。`], [`$\\beta = (${n(x, 3)}, ${n(y, 3)})$, both still nonzero since $\\delta < ${b2}$.`, `$\\delta < ${b2}$ なので、$\\beta = (${n(x, 3)}, ${n(y, 3)})$ はどちらもまだ 0 ではありません。`]],
          set: { pen: 1, rho: 0 },
        };
      }
      const p = r.int(3, 20), l = r.pick([0.5, 1, 2, 4, 9]), df = p / (1 + l);
      return {
        q: [`With $p = ${p}$ orthonormal predictors, the effective degrees of freedom of ridge regression are $\\operatorname{tr}\\,X(X^{\\mathsf T}X + \\lambda I)^{-1}X^{\\mathsf T}$. Evaluate it for $\\lambda = ${l}$.`, `正規直交な説明変数が $p = ${p}$ 個のとき、リッジ回帰の有効自由度は $\\operatorname{tr}\\,X(X^{\\mathsf T}X + \\lambda I)^{-1}X^{\\mathsf T}$ です。$\\lambda = ${l}$ のときの値を求めてください。`],
        a: { type: 'num', v: df, rel: 0.002 },
        hint: ['With $X^{\\mathsf T}X = I$ every eigenvalue is 1.', '$X^{\\mathsf T}X = I$ なので、固有値はすべて 1 です。'],
        sol: [[`The trace is $\\sum_j d_j^2/(d_j^2 + \\lambda) = p/(1 + \\lambda) = ${p}/${n(1 + l, 1)}$.`, `トレースは $\\sum_j d_j^2/(d_j^2 + \\lambda) = p/(1 + \\lambda) = ${p}/${n(1 + l, 1)}$ です。`], [`$${n(df, 3)}$: ridge behaves like a model with fewer than $p$ parameters, which is how it buys lower variance.`, `$${n(df, 3)}$ です。リッジはパラメータが $p$ より少ないモデルのようにふるまい、それによって分散を下げます。`]],
        set: { pen: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const z = r.sample([-3.2, 2.7, 1.1, -0.4, 4.3, -2.2, 0.9], 4), m = Math.max(...z.map(Math.abs));
        return {
          q: [`For standardized predictors the inner products $\\mathbf x_j^{\\mathsf T}\\mathbf y$ are $${z.join(',\\ ')}$. What is the smallest $\\lambda$ for which the lasso, minimizing $\\tfrac12\\|\\mathbf y - X\\beta\\|^2 + \\lambda\\|\\beta\\|_1$, sets every coefficient to zero?`, `標準化した説明変数で、内積 $\\mathbf x_j^{\\mathsf T}\\mathbf y$ が $${z.join(',\\ ')}$ です。$\\tfrac12\\|\\mathbf y - X\\beta\\|^2 + \\lambda\\|\\beta\\|_1$ を最小にするラッソがすべての係数を 0 にする、最小の $\\lambda$ はいくらですか。`],
          a: { type: 'num', v: m, rel: 0.001 },
          hint: ['At $\\beta = 0$ the subgradient condition is $|\\mathbf x_j^{\\mathsf T}\\mathbf y| \\le \\lambda$ for every $j$.', '$\\beta = 0$ での劣勾配の条件は、すべての $j$ について $|\\mathbf x_j^{\\mathsf T}\\mathbf y| \\le \\lambda$ です。'],
          sol: [['$\\beta = 0$ is optimal exactly when no predictor pulls harder than $\\lambda$.', '$\\beta = 0$ が最適になるのは、どの説明変数も $\\lambda$ より強く引かないときです。'], [`$\\lambda_{\\max} = \\max_j|\\mathbf x_j^{\\mathsf T}\\mathbf y| = ${m}$; just below it the predictor with that inner product enters first.`, `$\\lambda_{\\max} = \\max_j|\\mathbf x_j^{\\mathsf T}\\mathbf y| = ${m}$ です。それより少し小さくなると、その内積をもつ説明変数が最初に入ります。`]],
        };
      }
      if (form === 1) {
        const a = r.pick([2, 4, 5, 10]), c = r.pick([3, 6, 8, 12]);
        return {
          q: [`One predictor with $\\sum x_i^2 = ${a}$ and $\\sum x_iy_i = ${c}$. Write the ridge estimate, minimizing $\\sum(y_i - \\beta x_i)^2 + \\lambda\\beta^2$, as a function of $\\lambda$ (write $\\lambda$ as l).`, `説明変数が一つで $\\sum x_i^2 = ${a}$、$\\sum x_iy_i = ${c}$ です。$\\sum(y_i - \\beta x_i)^2 + \\lambda\\beta^2$ を最小にするリッジ推定値を $\\lambda$ の関数として書いてください（$\\lambda$ は l と書いてください）。`],
          a: { type: 'expr', v: `${c}/(${a}+l)`, vars: ['l'], dom: { l: [0.1, 5] }, lhs: ['$\\hat\\beta_\\lambda =$', '$\\hat\\beta_\\lambda =$'] },
          hint: ['Set the derivative in $\\beta$ to zero.', '$\\beta$ についての導関数を 0 とおきます。'],
          sol: [[`$-2\\sum x_i(y_i - \\beta x_i) + 2\\lambda\\beta = 0$ gives $\\beta(${a} + \\lambda) = ${c}$.`, `$-2\\sum x_i(y_i - \\beta x_i) + 2\\lambda\\beta = 0$ から $\\beta(${a} + \\lambda) = ${c}$ です。`], [`$\\hat\\beta_\\lambda = ${c}/(${a} + \\lambda)$, equal to least squares $${n(c / a, 3)}$ at $\\lambda = 0$ and shrinking smoothly to zero as $\\lambda \\to \\infty$.`, `$\\hat\\beta_\\lambda = ${c}/(${a} + \\lambda)$ で、$\\lambda = 0$ では最小二乗の $${n(c / a, 3)}$ に等しく、$\\lambda \\to \\infty$ でなめらかに 0 へ縮みます。`]],
        };
      }
      const b1 = r.pick([1.5, 1.6, 2, 2.4]), b2 = r.pick([0.3, 0.5, 0.7, 1]), rho = r.pick([0, 0.25, 0.5, 0.75]), t = b1 - b2;
      return {
        q: [`Two predictors with correlation $\\rho = ${rho}$ and least squares $\\hat\\beta = (${b1}, ${b2})$. Below what budget $t$ (on $|\\beta_1| + |\\beta_2|$) does the lasso set $\\beta_2$ exactly to zero?`, `相関 $\\rho = ${rho}$ の 2 つの説明変数で、最小二乗推定値が $\\hat\\beta = (${b1}, ${b2})$ です。（$|\\beta_1| + |\\beta_2|$ についての）予算 $t$ がいくらより小さいとき、ラッソは $\\beta_2$ をちょうど 0 にしますか。`],
        a: { type: 'num', v: t, tol: 0.002 },
        hint: ['At the corner $(t, 0)$ the negative gradient $A(\\hat\\beta - \\beta)$ must point into the normal cone, $g_1 \\ge |g_2|$.', '角 $(t, 0)$ では、負の勾配 $A(\\hat\\beta - \\beta)$ が法錐の中を向く、つまり $g_1 \\ge |g_2|$ でなければなりません。'],
        sol: [[`$g_1 = \\hat\\beta_1 - t + \\rho\\hat\\beta_2$ and $g_2 = \\rho(\\hat\\beta_1 - t) + \\hat\\beta_2$, and $g_1 \\ge g_2$ reads $(1-\\rho)(\\hat\\beta_1 - \\hat\\beta_2 - t) \\ge 0$.`, `$g_1 = \\hat\\beta_1 - t + \\rho\\hat\\beta_2$、$g_2 = \\rho(\\hat\\beta_1 - t) + \\hat\\beta_2$ で、$g_1 \\ge g_2$ は $(1-\\rho)(\\hat\\beta_1 - \\hat\\beta_2 - t) \\ge 0$ となります。`], [`So $t \\le \\hat\\beta_1 - \\hat\\beta_2 = ${n(t, 2)}$, whatever the correlation in $[0, 1)$: the correlation changes where the ellipses point, but not this threshold.`, `したがって $t \\le \\hat\\beta_1 - \\hat\\beta_2 = ${n(t, 2)}$ で、相関が $[0, 1)$ のどこにあっても同じです。相関は楕円の向きを変えますが、このしきい値は変えません。`]],
        ...(Math.round(rho * 20) === rho * 20 ? { set: { pen: 1, rho } } : {}),
      };
    },
  ];

  /* ---------------- sl-kernel-svm ---------------- */
  Q['sl-kernel-svm'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const w = [r.pick([1, 2, 3, -2]), r.pick([0, 1, -2, 4]), r.pick([2, 3, 6])], nw = Math.hypot(...w);
        return {
          q: [`A trained support vector machine has $\\mathbf w = (${w.join(', ')})$. What is the width of its margin, $2/\\|\\mathbf w\\|$?`, `学習したサポートベクトルマシンの $\\mathbf w$ が $(${w.join(', ')})$ です。マージンの幅 $2/\\|\\mathbf w\\|$ はいくらですか。`],
          a: { type: 'num', v: 2 / nw, rel: 0.002 },
          hint: ['The margins are the planes $\\mathbf w\\cdot\\phi + b = \\pm1$.', 'マージンは平面 $\\mathbf w\\cdot\\phi + b = \\pm1$ です。'],
          sol: [[`$\\|\\mathbf w\\| = \\sqrt{${w.map((x) => x * x).join(' + ')}} = ${n(nw, 4)}$.`, `$\\|\\mathbf w\\| = \\sqrt{${w.map((x) => x * x).join(' + ')}} = ${n(nw, 4)}$ です。`], [`Width $= 2/${n(nw, 4)} = ${n(2 / nw, 4)}$: minimizing $\\|\\mathbf w\\|$ is the same as maximizing this.`, `幅は $2/${n(nw, 4)} = ${n(2 / nw, 4)}$ です。$\\|\\mathbf w\\|$ を最小にすることは、これを最大にすることと同じです。`]],
        };
      }
      if (form === 1) {
        const u = [r.int(-2, 2), r.int(-2, 2)], v = [r.nz(-2, 2), r.int(-2, 2)], dot = u[0] * v[0] + u[1] * v[1], k = dot + (u[0] ** 2 + u[1] ** 2) * (v[0] ** 2 + v[1] ** 2);
        return {
          q: [`With the lift $\\phi(x, y) = (x, y, x^2 + y^2)$, compute the kernel $k(\\mathbf u, \\mathbf v) = \\phi(\\mathbf u)\\cdot\\phi(\\mathbf v)$ for $\\mathbf u = (${u.join(', ')})$, $\\mathbf v = (${v.join(', ')})$.`, `持ち上げ $\\phi(x, y) = (x, y, x^2 + y^2)$ について、$\\mathbf u = (${u.join(', ')})$、$\\mathbf v = (${v.join(', ')})$ のカーネル $k(\\mathbf u, \\mathbf v) = \\phi(\\mathbf u)\\cdot\\phi(\\mathbf v)$ を計算してください。`],
          a: { type: 'int', v: k },
          hint: ['$k(\\mathbf u, \\mathbf v) = \\mathbf u\\cdot\\mathbf v + |\\mathbf u|^2|\\mathbf v|^2$.', '$k(\\mathbf u, \\mathbf v) = \\mathbf u\\cdot\\mathbf v + |\\mathbf u|^2|\\mathbf v|^2$ です。'],
          sol: [[`$\\mathbf u\\cdot\\mathbf v = ${dot}$, $|\\mathbf u|^2 = ${u[0] ** 2 + u[1] ** 2}$, $|\\mathbf v|^2 = ${v[0] ** 2 + v[1] ** 2}$.`, `$\\mathbf u\\cdot\\mathbf v = ${dot}$、$|\\mathbf u|^2 = ${u[0] ** 2 + u[1] ** 2}$、$|\\mathbf v|^2 = ${v[0] ** 2 + v[1] ** 2}$ です。`], [`$k = ${dot} + ${(u[0] ** 2 + u[1] ** 2) * (v[0] ** 2 + v[1] ** 2)} = ${k}$, computed without ever forming $\\phi$.`, `$k = ${dot} + ${(u[0] ** 2 + u[1] ** 2) * (v[0] ** 2 + v[1] ** 2)} = ${k}$ で、$\\phi$ をつくらずに計算できます。`]],
        };
      }
      const R = r.pick([0.8, 1, 1.2]), x = r.pick([0.3, 0.6, 1.1, 1.4]), y = r.pick([0, 0.5, -0.9]), w3 = r.pick([2, 3, 4]), b = -w3 * R * R, f = w3 * (x * x + y * y) + b;
      return {
        q: [`In the lifted space a classifier uses $\\mathbf w = (0, 0, ${w3})$ and $b = ${n(b, 2)}$. Which class does it give the point $(${x}, ${y})$?`, `持ち上げた空間で、分類器は $\\mathbf w = (0, 0, ${w3})$、$b = ${n(b, 2)}$ を使います。点 $(${x}, ${y})$ はどちらのクラスに分類されますか。`],
        a: { type: 'choice', opts: [['class $+1$ (outside the circle)', 'クラス $+1$（円の外）'], ['class $-1$ (inside the circle)', 'クラス $-1$（円の中）']], v: f > 0 ? 0 : 1, fixed: true },
        hint: [`Evaluate $f = ${w3}(x^2 + y^2) + b$ and take its sign.`, `$f = ${w3}(x^2 + y^2) + b$ を計算し、その符号を見ます。`],
        sol: [[`$x^2 + y^2 = ${n(x * x + y * y, 3)}$, so $f = ${n(f, 3)}$.`, `$x^2 + y^2 = ${n(x * x + y * y, 3)}$ なので $f = ${n(f, 3)}$ です。`], [`The boundary is the circle $x^2 + y^2 = ${n(R * R, 2)}$; the point is ${f > 0 ? 'outside it, class $+1$' : 'inside it, class $-1$'}.`, `境界は円 $x^2 + y^2 = ${n(R * R, 2)}$ で、点は${f > 0 ? 'その外にあり、クラス $+1$' : 'その中にあり、クラス $-1$'} です。`]],
        set: { map: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const w1 = r.pick([0, 0.4, -0.6, 1]), w2 = r.pick([0, 0.8, -0.4]), w3 = r.pick([2, 4]), b = -r.pick([2, 3, 4, 5]), cx = -w1 / (2 * w3), cy = -w2 / (2 * w3), rad = Math.sqrt(cx * cx + cy * cy - b / w3);
        return {
          q: [`With $\\phi(x, y) = (x, y, x^2 + y^2)$, $\\mathbf w = (${w1}, ${w2}, ${w3})$ and $b = ${b}$, the boundary $\\mathbf w\\cdot\\phi + b = 0$ is a circle. Find its center and radius.`, `$\\phi(x, y) = (x, y, x^2 + y^2)$、$\\mathbf w = (${w1}, ${w2}, ${w3})$、$b = ${b}$ のとき、境界 $\\mathbf w\\cdot\\phi + b = 0$ は円です。中心と半径を求めてください。`],
          a: { type: 'tuple', v: [cx, cy, rad], labels: ['$x_0$', '$y_0$', '$R$'], tol: 0.002 },
          hint: ['Divide by $w_3$ and complete the square.', '$w_3$ で割り、平方完成します。'],
          sol: [[`$(x + \\tfrac{w_1}{2w_3})^2 + (y + \\tfrac{w_2}{2w_3})^2 = \\tfrac{w_1^2 + w_2^2}{4w_3^2} - \\tfrac{b}{w_3}$.`, `$(x + \\tfrac{w_1}{2w_3})^2 + (y + \\tfrac{w_2}{2w_3})^2 = \\tfrac{w_1^2 + w_2^2}{4w_3^2} - \\tfrac{b}{w_3}$ です。`], [`Center $(${n(cx, 3)}, ${n(cy, 3)})$, radius $${n(rad, 3)}$: a flat cut through the paraboloid seen from above.`, `中心は $(${n(cx, 3)}, ${n(cy, 3)})$、半径は $${n(rad, 3)}$ です。放物面を平らに切った切り口を上から見たものです。`]],
          set: { map: 1 },
        };
      }
      if (form === 1) {
        const y = r.pick([1, -1]), f = r.pick([-0.6, 0.2, 0.5, 0.9, 1.3, 2]), xi = Math.max(0, 1 - y * f);
        return {
          q: [`A training point with label $y = ${y}$ has decision value $f(\\mathbf x) = ${f}$. What is its slack $\\xi = \\max(0, 1 - yf)$, the hinge loss?`, `ラベル $y = ${y}$ の訓練点の決定値が $f(\\mathbf x) = ${f}$ です。そのスラック $\\xi = \\max(0, 1 - yf)$、つまりヒンジ損失はいくらですか。`],
          a: { type: 'num', v: xi, tol: 1e-6 },
          hint: ['Points beyond their margin, $yf \\ge 1$, cost nothing.', '自分の側のマージンを越えた点（$yf \\ge 1$）は代償がありません。'],
          sol: [[`$yf = ${n(y * f, 2)}$.`, `$yf = ${n(y * f, 2)}$ です。`], [`$\\xi = ${n(xi, 2)}$: ${xi === 0 ? 'correct and outside the margin' : xi > 1 ? 'misclassified, on the wrong side of the boundary' : 'correct but inside the margin'}, costing $C\\xi$ in the objective.`, `$\\xi = ${n(xi, 2)}$ です。${xi === 0 ? '正しく、マージンの外にあります' : xi > 1 ? '誤分類で、境界の反対側にあります' : '正しいもののマージンの内側にあります'}。目的関数では $C\\xi$ の代償になります。`]],
        };
      }
      const d = r.int(2, 5), m = ((d + 1) * (d + 2)) / 2;
      return {
        q: [`The polynomial kernel $k(\\mathbf u, \\mathbf v) = (1 + \\mathbf u\\cdot\\mathbf v)^{${d}}$ on points in the plane corresponds to a lift into how many features (monomials of degree at most ${d} in two variables)?`, `平面上の点についての多項式カーネル $k(\\mathbf u, \\mathbf v) = (1 + \\mathbf u\\cdot\\mathbf v)^{${d}}$ は、いくつの特徴（2 変数の ${d} 次以下の単項式）への持ち上げに対応しますか。`],
        a: { type: 'int', v: m },
        hint: ['Count pairs $(i, j)$ with $i + j \\le d$.', '$i + j \\le d$ となる組 $(i, j)$ を数えます。'],
        sol: [[`Monomials $x^iy^j$ with $i + j \\le ${d}$ number $\\binom{${d} + 2}{2}$.`, `$i + j \\le ${d}$ の単項式 $x^iy^j$ の数は $\\binom{${d} + 2}{2}$ です。`], [`$${m}$ features, yet the kernel costs one dot product and one power, however large $d$ grows.`, `特徴は $${m}$ 個ですが、$d$ がどれほど大きくても、カーネルの計算は内積 1 回とべき乗 1 回で済みます。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const p = [r.int(-2, 2), r.int(-2, 2)], q = [p[0] + r.nz(-3, 3), p[1] + r.int(-3, 3)], dd = Math.hypot(q[0] - p[0], q[1] - p[1]);
        return {
          q: [`A hard-margin linear SVM is trained on just two points: $(${p.join(', ')})$ in class $+1$ and $(${q.join(', ')})$ in class $-1$. What is the margin width $2/\\|\\mathbf w\\|$?`, `ハードマージンの線形 SVM を、クラス $+1$ の $(${p.join(', ')})$ とクラス $-1$ の $(${q.join(', ')})$ の 2 点だけで学習させます。マージンの幅 $2/\\|\\mathbf w\\|$ はいくらですか。`],
          a: { type: 'num', v: dd, rel: 0.002 },
          hint: ['Both points are support vectors; the boundary is their perpendicular bisector.', '2 点ともサポートベクトルで、境界はその垂直二等分線です。'],
          sol: [['$\\mathbf w$ is parallel to $\\mathbf x_+ - \\mathbf x_-$, and $f(\\mathbf x_\\pm) = \\pm1$ gives $\\mathbf w = 2(\\mathbf x_+ - \\mathbf x_-)/|\\mathbf x_+ - \\mathbf x_-|^2$.', '$\\mathbf w$ は $\\mathbf x_+ - \\mathbf x_-$ に平行で、$f(\\mathbf x_\\pm) = \\pm1$ から $\\mathbf w = 2(\\mathbf x_+ - \\mathbf x_-)/|\\mathbf x_+ - \\mathbf x_-|^2$ です。'], [`So $2/\\|\\mathbf w\\| = |\\mathbf x_+ - \\mathbf x_-| = ${n(dd, 4)}$: the margin spans the whole gap between the two points.`, `したがって $2/\\|\\mathbf w\\| = |\\mathbf x_+ - \\mathbf x_-| = ${n(dd, 4)}$ です。マージンは 2 点の間のすき間全体にわたります。`]],
        };
      }
      if (form === 1) {
        const dd = r.pick([1, 2, 3, 4, 5]), al = 2 / (dd * dd);
        return {
          q: [`For the same two-point problem with the points a distance $${dd}$ apart, $\\mathbf w = \\alpha(\\mathbf x_+ - \\mathbf x_-)$ in the dual. What is $\\alpha$ (equal for both points)?`, `同じ 2 点の問題で、2 点の距離が $${dd}$ のとき、双対では $\\mathbf w = \\alpha(\\mathbf x_+ - \\mathbf x_-)$ です。（両方の点で等しい）$\\alpha$ はいくらですか。`],
          a: { type: 'num', v: al, rel: 0.002, show: `2/${dd * dd}` },
          hint: ['Compare with $\\mathbf w = 2(\\mathbf x_+ - \\mathbf x_-)/|\\mathbf x_+ - \\mathbf x_-|^2$.', '$\\mathbf w = 2(\\mathbf x_+ - \\mathbf x_-)/|\\mathbf x_+ - \\mathbf x_-|^2$ と比べます。'],
          sol: [[`$\\alpha = 2/|\\mathbf x_+ - \\mathbf x_-|^2 = 2/${dd * dd}$.`, `$\\alpha = 2/|\\mathbf x_+ - \\mathbf x_-|^2 = 2/${dd * dd}$ です。`], [`$\\alpha = ${n(al, 4)}$, and $\\sum\\alpha_iy_i = \\alpha - \\alpha = 0$ as the dual requires. Points far apart need little weight.`, `$\\alpha = ${n(al, 4)}$ で、双対の条件どおり $\\sum\\alpha_iy_i = \\alpha - \\alpha = 0$ です。遠く離れた点には小さな重みで足ります。`]],
        };
      }
      const k = r.int(0, 2), names = [['$(\\mathbf u\\cdot\\mathbf v)^2$', '$(\\mathbf u\\cdot\\mathbf v)^2$'], ['$e^{-|\\mathbf u - \\mathbf v|^2}$', '$e^{-|\\mathbf u - \\mathbf v|^2}$'], ['$-|\\mathbf u - \\mathbf v|^2$', '$-|\\mathbf u - \\mathbf v|^2$']];
      return {
        q: [`Is ${names[k][0]} a valid kernel, that is, a dot product $\\phi(\\mathbf u)\\cdot\\phi(\\mathbf v)$ for some feature map?`, `${names[k][1]} は正しいカーネル、つまりある特徴写像についての内積 $\\phi(\\mathbf u)\\cdot\\phi(\\mathbf v)$ ですか。`],
        a: { type: 'choice', opts: [['yes', 'はい'], ['no', 'いいえ']], v: k === 2 ? 1 : 0, fixed: true },
        hint: ['A kernel must give $k(\\mathbf u, \\mathbf u) \\ge 0$ and positive semidefinite Gram matrices.', 'カーネルは $k(\\mathbf u, \\mathbf u) \\ge 0$ を満たし、グラム行列を半正定値にしなければなりません。'],
        sol: [[k === 0 ? 'In the plane $(\\mathbf u\\cdot\\mathbf v)^2 = \\phi(\\mathbf u)\\cdot\\phi(\\mathbf v)$ with $\\phi = (x^2, \\sqrt2xy, y^2)$.' : k === 1 ? 'The Gaussian kernel is a limit of sums of polynomial kernels with positive weights; its feature space is infinite-dimensional.' : 'For $\\mathbf u = \\mathbf v$ it gives 0, and two distinct points give the Gram matrix $\\begin{pmatrix}0&-d^2\\\\-d^2&0\\end{pmatrix}$ with a negative eigenvalue.', k === 0 ? '平面では $\\phi = (x^2, \\sqrt2xy, y^2)$ として $(\\mathbf u\\cdot\\mathbf v)^2 = \\phi(\\mathbf u)\\cdot\\phi(\\mathbf v)$ です。' : k === 1 ? 'ガウスカーネルは、正の重みをもつ多項式カーネルの和の極限で、特徴空間は無限次元です。' : '$\\mathbf u = \\mathbf v$ では 0 で、異なる 2 点ではグラム行列が $\\begin{pmatrix}0&-d^2\\\\-d^2&0\\end{pmatrix}$ となり、負の固有値をもちます。'], [k === 2 ? 'So it is not a dot product of any features.' : 'So it is a valid kernel.', k === 2 ? 'したがって、どんな特徴の内積でもありません。' : 'したがって正しいカーネルです。']],
      };
    },
  ];
})();
