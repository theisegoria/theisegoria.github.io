'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { sig } = P.util;
  function Phi(x) {
    const a = Math.abs(x); let c;
    if (a > 37) c = 0;
    else {
      const e = Math.exp(-a * a / 2);
      if (a < 7.07106781186547) {
        let b = 3.52624965998911e-02 * a + 0.700383064443688; b = b * a + 6.37396220353165; b = b * a + 33.912866078383; b = b * a + 112.079291497871; b = b * a + 221.213596169931; b = b * a + 220.206867912376; c = e * b;
        b = 8.83883476483184e-02 * a + 1.75566716318264; b = b * a + 16.064177579207; b = b * a + 86.7807322029461; b = b * a + 296.564248779674; b = b * a + 637.333633378831; b = b * a + 793.826512519948; b = b * a + 440.413735824752; c /= b;
      } else { let b = a + 0.65; b = a + 4 / b; b = a + 3 / b; b = a + 2 / b; b = a + 1 / b; c = e / b / 2.506628274631; }
    }
    return x > 0 ? 1 - c : c;
  }
  const npdf = (x) => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
  function bs(S, K, r, s, tau) { const st = s * Math.sqrt(tau), d1 = (Math.log(S / K) + (r + s * s / 2) * tau) / st, d2 = d1 - st; return { V: S * Phi(d1) - K * Math.exp(-r * tau) * Phi(d2), D: Phi(d1), d1, d2, G: npdf(d1) / (S * st), vega: S * npdf(d1) * Math.sqrt(tau) }; }
  const r2 = (x) => Math.round(x * 100) / 100;

  /* ---------------- sc-ito-lemma ---------------- */
  Q['sc-ito-lemma'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const t = r.pick([0.5, 1, 2, 4]), a = r.pick([-1, 1]) * r.real(0.3, 2.4, 1), v = (a * a - t) / 2;
        return {
          q: [`A Brownian path has $W_{${t}} = ${a}$. What is the Itô integral $\\int_0^{${t}} W_s\\,dW_s$ on this path?`, `ブラウン運動の道が $W_{${t}} = ${a}$ となりました。この道での伊藤積分 $\\int_0^{${t}} W_s\\,dW_s$ はいくらですか。`],
          a: { type: 'num', v, tol: 2e-3 },
          hint: ['Apply Itô\'s lemma to $f(W) = W^2$.', '$f(W) = W^2$ に伊藤の補題を使います。'],
          sol: [[`Itô's lemma gives $d(W^2) = 2W\\,dW + dt$, so $\\int_0^t W\\,dW = \\tfrac12(W_t^2 - t)$.`, `伊藤の補題より $d(W^2) = 2W\\,dW + dt$ なので $\\int_0^t W\\,dW = \\tfrac12(W_t^2 - t)$ です。`], [`Here $\\tfrac12(${sig(a * a, 4)} - ${t}) = ${sig(v, 4)}$: ordinary calculus would have given $${sig(a * a / 2, 4)}$, too large by $t/2$.`, `ここでは $\\tfrac12(${sig(a * a, 4)} - ${t}) = ${sig(v, 4)}$ です。通常の微積分なら $${sig(a * a / 2, 4)}$ となり、$t/2$ だけ大きすぎます。`]],
          set: { fn: 0, lam: 0 },
        };
      }
      if (form === 1) {
        const n = r.int(3, 6), c = (n * (n - 1)) / 2;
        return {
          q: [`By Itô's lemma, $d(W_t^{${n}}) = ${n}W_t^{${n - 1}}\\,dW_t + g(W_t)\\,dt$. Find $g(w)$.`, `伊藤の補題により $d(W_t^{${n}}) = ${n}W_t^{${n - 1}}\\,dW_t + g(W_t)\\,dt$ です。$g(w)$ を求めてください。`],
          a: { type: 'expr', v: `${c}*w^${n - 2}`, vars: ['w'], dom: { w: [0.3, 2] }, lhs: ['$g(w) =$', '$g(w) =$'] },
          hint: ['The $dt$ term is $\\tfrac12 f\'\'(W)$, because $(dW)^2 = dt$.', '$(dW)^2 = dt$ なので、$dt$ の項は $\\tfrac12 f\'\'(W)$ です。'],
          sol: [[`For $f(w) = w^{${n}}$, $f''(w) = ${n * (n - 1)}w^{${n - 2}}$.`, `$f(w) = w^{${n}}$ では $f''(w) = ${n * (n - 1)}w^{${n - 2}}$ です。`], [`So $g(w) = \\tfrac12 f''(w) = ${c}w^{${n - 2}}$, the drift that the ordinary chain rule misses.`, `したがって $g(w) = \\tfrac12 f''(w) = ${c}w^{${n - 2}}$ で、通常の連鎖律が見落とすドリフトです。`]],
          set: n === 3 ? { fn: 1 } : undefined,
        };
      }
      const c = r.pick([2, 3, -1, -2, 0.5]), h = (c * c) / 2;
      return {
        q: [`By Itô's lemma, $d\\big(e^{${c}W_t}\\big) = ${c}e^{${c}W_t}\\,dW_t + g(W_t)\\,dt$. Find $g(w)$.`, `伊藤の補題により $d\\big(e^{${c}W_t}\\big) = ${c}e^{${c}W_t}\\,dW_t + g(W_t)\\,dt$ です。$g(w)$ を求めてください。`],
        a: { type: 'expr', v: `${h}*exp(${c}*w)`, vars: ['w'], dom: { w: [-1, 1] }, lhs: ['$g(w) =$', '$g(w) =$'] },
        hint: ['Differentiate twice and halve.', '2 回微分して半分にします。'],
        sol: [[`$f(w) = e^{${c}w}$ has $f''(w) = ${sig(c * c, 4)}e^{${c}w}$.`, `$f(w) = e^{${c}w}$ では $f''(w) = ${sig(c * c, 4)}e^{${c}w}$ です。`], [`So $g(w) = ${sig(h, 4)}e^{${c}w}$: the exponential of Brownian motion drifts upward even though $W$ does not.`, `したがって $g(w) = ${sig(h, 4)}e^{${c}w}$ です。$W$ 自身にはドリフトがないのに、その指数は上向きに流されます。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.pick([-1, 1]) * r.real(0.2, 1.8, 1), q = r.real(0.85, 1.15, 2), lam = r.pick([0, 0.25, 0.5, 0.75, 1]), v = a * a + (2 * lam - 1) * q;
        return {
          q: [`On one path with $W_1 = ${a}$, the squared increments add up to $\\sum(\\Delta W_k)^2 = ${q}$. Evaluating $f'(W) = 2W$ a fraction $\\lambda = ${lam}$ along each chord, what is $S_\\lambda = \\sum 2\\big(W_{t_k} + \\lambda\\Delta W_k\\big)\\Delta W_k$?`, `$W_1 = ${a}$ となる 1 本の道で、増分の 2 乗の和が $\\sum(\\Delta W_k)^2 = ${q}$ でした。各弦の割合 $\\lambda = ${lam}$ の点で $f'(W) = 2W$ を評価するとき、$S_\\lambda = \\sum 2\\big(W_{t_k} + \\lambda\\Delta W_k\\big)\\Delta W_k$ はいくらですか。`],
          a: { type: 'num', v, tol: 2e-3 },
          hint: ['Write $2W_{t_k}\\Delta W_k = W_{t_{k+1}}^2 - W_{t_k}^2 - (\\Delta W_k)^2$ and add up.', '$2W_{t_k}\\Delta W_k = W_{t_{k+1}}^2 - W_{t_k}^2 - (\\Delta W_k)^2$ と書いて足し合わせます。'],
          sol: [[`The sum telescopes: $\\sum 2W_{t_k}\\Delta W_k = W_1^2 - \\sum(\\Delta W_k)^2$, and the $\\lambda$ part adds $2\\lambda\\sum(\\Delta W_k)^2$.`, `和は打ち消し合い、$\\sum 2W_{t_k}\\Delta W_k = W_1^2 - \\sum(\\Delta W_k)^2$ となり、$\\lambda$ の部分が $2\\lambda\\sum(\\Delta W_k)^2$ を加えます。`], [`So $S_\\lambda = W_1^2 + (2\\lambda - 1)\\sum(\\Delta W_k)^2 = ${sig(a * a, 4)} + (${sig(2 * lam - 1, 2)})(${q}) = ${sig(v, 4)}$. Only $\\lambda = \\tfrac12$ reproduces the chain rule's $W_1^2$.`, `したがって $S_\\lambda = W_1^2 + (2\\lambda - 1)\\sum(\\Delta W_k)^2 = ${sig(a * a, 4)} + (${sig(2 * lam - 1, 2)})(${q}) = ${sig(v, 4)}$ です。連鎖律の $W_1^2$ を再現するのは $\\lambda = \\tfrac12$ だけです。`]],
          set: { fn: 0, lam },
        };
      }
      if (form === 1) {
        const t = r.pick([0.5, 1, 1.5, 2, 3]), c = r.pick([1, 2]), v = Math.exp((c * c * t) / 2);
        return {
          q: [`Use Itô's lemma to find $\\mathbb E\\big[e^{${c === 1 ? '' : c}W_{${t}}}\\big]$.`, `伊藤の補題を使って $\\mathbb E\\big[e^{${c === 1 ? '' : c}W_{${t}}}\\big]$ を求めてください。`],
          a: { type: 'num', v, rel: 2e-3 },
          hint: ['The $dW$ term has mean zero, so $m(t) = \\mathbb E[e^{cW_t}]$ solves an ordinary differential equation.', '$dW$ の項は平均 0 なので、$m(t) = \\mathbb E[e^{cW_t}]$ は常微分方程式を満たします。'],
          sol: [[`$d(e^{cW}) = ce^{cW}dW + \\tfrac12c^2e^{cW}dt$; taking means, $m'(t) = \\tfrac12c^2m(t)$ with $m(0) = 1$.`, `$d(e^{cW}) = ce^{cW}dW + \\tfrac12c^2e^{cW}dt$ で、平均をとると $m(0) = 1$ のもとで $m'(t) = \\tfrac12c^2m(t)$ です。`], [`So $m(${t}) = e^{${c * c}\\times${t}/2} = ${sig(v, 4)}$, larger than $e^{\\mathbb E[cW]} = 1$, as Jensen's inequality requires.`, `したがって $m(${t}) = e^{${c * c}\\times${t}/2} = ${sig(v, 4)}$ で、イェンセンの不等式のとおり $e^{\\mathbb E[cW]} = 1$ より大きくなります。`]],
        };
      }
      const T = r.pick([1, 2, 3, 4]), which = r.int(0, 1), v = which ? T ** 3 / 3 : T * T / 2;
      return {
        q: [`Find the variance of ${which ? `$\\int_0^{${T}} s\\,dW_s$` : `$\\int_0^{${T}} W_s\\,dW_s$`}.`, `${which ? `$\\int_0^{${T}} s\\,dW_s$` : `$\\int_0^{${T}} W_s\\,dW_s$`} の分散を求めてください。`],
        a: { type: 'num', v, rel: 2e-3 },
        hint: ['Itô isometry: $\\mathbb E\\big[(\\int H\\,dW)^2\\big] = \\int\\mathbb E[H^2]\\,ds$, and the mean is zero.', '伊藤の等長性 $\\mathbb E\\big[(\\int H\\,dW)^2\\big] = \\int\\mathbb E[H^2]\\,ds$ を使います。平均は 0 です。'],
        sol: [[`The integral has mean zero, so its variance is $\\int_0^{${T}}\\mathbb E[H_s^2]\\,ds$ with ${which ? '$H_s = s$, $\\mathbb E[H_s^2] = s^2$' : '$H_s = W_s$, $\\mathbb E[W_s^2] = s$'}.`, `積分の平均は 0 なので、分散は $\\int_0^{${T}}\\mathbb E[H_s^2]\\,ds$ です。${which ? '$H_s = s$ で $\\mathbb E[H_s^2] = s^2$' : '$H_s = W_s$ で $\\mathbb E[W_s^2] = s$'} です。`], [`So the variance is ${which ? `$${T}^3/3 = ${sig(v, 4)}$` : `$${T}^2/2 = ${sig(v, 4)}$`}.`, `したがって分散は ${which ? `$${T}^3/3 = ${sig(v, 4)}$` : `$${T}^2/2 = ${sig(v, 4)}$`} です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.pick([0.5, 1, 1.5, 2, 3, -1, -2]), v = (a * a) / 2;
        return {
          q: [`For which constant $c$ is $M_t = e^{${a}W_t - ct}$ a martingale?`, `$M_t = e^{${a}W_t - ct}$ がマルチンゲールになる定数 $c$ はいくらですか。`],
          a: { type: 'num', v, tol: 1e-3 },
          hint: ['Apply Itô\'s lemma to $f(t, w) = e^{aw - ct}$ and make the $dt$ term vanish.', '$f(t, w) = e^{aw - ct}$ に伊藤の補題を使い、$dt$ の項を 0 にします。'],
          sol: [[`$dM = M\\big(${a}\\,dW + (\\tfrac12(${a})^2 - c)\\,dt\\big)$, using $(dW)^2 = dt$.`, `$(dW)^2 = dt$ を使うと $dM = M\\big(${a}\\,dW + (\\tfrac12(${a})^2 - c)\\,dt\\big)$ です。`], [`The drift vanishes for $c = ${sig(v, 4)}$. Then $\\mathbb E[M_t] = 1$ for all $t$: the exponential martingale behind geometric Brownian motion and the change of measure.`, `ドリフトは $c = ${sig(v, 4)}$ で 0 になります。このとき任意の $t$ で $\\mathbb E[M_t] = 1$ で、幾何ブラウン運動や測度変換の背後にある指数マルチンゲールです。`]],
        };
      }
      if (form === 1) {
        const a = r.pick([-1, 1]) * r.real(0.4, 1.6, 1), b = r.real(-0.8, 0.8, 2), v = a ** 3 / 3 - b;
        return {
          q: [`On a path with $W_1 = ${a}$ and $\\int_0^1 W_t\\,dt = ${b}$, find the Itô integral $\\int_0^1 W_t^2\\,dW_t$.`, `$W_1 = ${a}$、$\\int_0^1 W_t\\,dt = ${b}$ となる道で、伊藤積分 $\\int_0^1 W_t^2\\,dW_t$ を求めてください。`],
          a: { type: 'num', v, tol: 2e-3 },
          hint: ['Apply Itô\'s lemma to $W^3$.', '$W^3$ に伊藤の補題を使います。'],
          sol: [[`$d(W^3) = 3W^2\\,dW + 3W\\,dt$, so $\\int_0^1 W^2\\,dW = \\tfrac13W_1^3 - \\int_0^1 W\\,dt$.`, `$d(W^3) = 3W^2\\,dW + 3W\\,dt$ なので $\\int_0^1 W^2\\,dW = \\tfrac13W_1^3 - \\int_0^1 W\\,dt$ です。`], [`$\\tfrac13(${a})^3 - (${b}) = ${sig(v, 4)}$. The correction is now random, unlike for $W^2$.`, `$\\tfrac13(${a})^3 - (${b}) = ${sig(v, 4)}$ です。$W^2$ のときと違い、補正そのものがランダムになります。`]],
          set: { fn: 1, lam: 0 },
        };
      }
      const b = r.real(-0.9, 0.9, 2), v = 3 * b;
      return {
        q: [`For $f(W) = W^3$ on a path with $\\int_0^1 W_t\\,dt = ${b}$, what is the limit of the Stratonovich sum minus the Itô sum, $S_{1/2} - S_0$, as the mesh shrinks?`, `$\\int_0^1 W_t\\,dt = ${b}$ となる道で $f(W) = W^3$ をとります。分割を細かくしたとき、ストラトノビッチ和と伊藤和の差 $S_{1/2} - S_0$ の極限はいくらですか。`],
        a: { type: 'num', v, tol: 2e-3 },
        hint: ['$S_\\lambda \\to \\int f\'(W)\\,dW + \\lambda\\int f\'\'(W)\\,dt$.', '$S_\\lambda \\to \\int f\'(W)\\,dW + \\lambda\\int f\'\'(W)\\,dt$ です。'],
        sol: [[`The difference tends to $\\tfrac12\\int_0^1 f''(W_t)\\,dt$ with $f''(w) = 6w$.`, `差は $\\tfrac12\\int_0^1 f''(W_t)\\,dt$ に近づき、$f''(w) = 6w$ です。`], [`So $S_{1/2} - S_0 \\to 3\\int_0^1 W_t\\,dt = ${sig(v, 4)}$: exactly the Itô correction, which Stratonovich absorbs into the integral.`, `したがって $S_{1/2} - S_0 \\to 3\\int_0^1 W_t\\,dt = ${sig(v, 4)}$ です。これはちょうど伊藤の補正で、ストラトノビッチ積分はそれを積分の中に取り込んでいます。`]],
        set: { fn: 1, lam: 0.5 },
      };
    },
  ];

  /* ---------------- sc-gbm-schemes ---------------- */
  const onStep = (x, lo, hi, st) => x >= lo - 1e-9 && x <= hi + 1e-9 && Math.abs(Math.round((x - lo) / st) * st + lo - x) < 1e-9;
  Q['sc-gbm-schemes'] = [
    (r) => {
      const form = r.int(0, 2), S0 = r.pick([50, 100, 200]), mu = r.pick([0.04, 0.06, 0.08, 0.1, 0.12]), s = r.pick([0.2, 0.25, 0.3, 0.4]), T = r.pick([1, 2, 3]);
      if (form === 0) {
        const v = S0 * Math.exp(mu * T);
        return {
          q: [`A stock follows $dS = ${mu}S\\,dt + ${s}S\\,dW$ with $S_0 = ${S0}$. What is $\\mathbb E[S_{${T}}]$?`, `株価が $S_0 = ${S0}$ から $dS = ${mu}S\\,dt + ${s}S\\,dW$ にしたがいます。$\\mathbb E[S_{${T}}]$ はいくらですか。`],
          a: { type: 'num', v, rel: 2e-3 },
          hint: ['Take expectations: the $dW$ term has mean zero.', '期待値をとります。$dW$ の項の平均は 0 です。'],
          sol: [[`$m(t) = \\mathbb E[S_t]$ satisfies $m' = ${mu}m$, so $m(t) = S_0e^{${mu}t}$; the volatility does not enter.`, `$m(t) = \\mathbb E[S_t]$ は $m' = ${mu}m$ を満たすので $m(t) = S_0e^{${mu}t}$ です。ボラティリティは入りません。`], [`$\\mathbb E[S_{${T}}] = ${S0}e^{${sig(mu * T, 3)}} = ${sig(v, 5)}$.`, `$\\mathbb E[S_{${T}}] = ${S0}e^{${sig(mu * T, 3)}} = ${sig(v, 5)}$ です。`]],
          set: T === 1 && S0 === 100 ? { mu, sigma: s } : undefined,
        };
      }
      if (form === 1) {
        const v = S0 * Math.exp((mu - s * s / 2) * T);
        return {
          q: [`A stock follows $dS = ${mu}S\\,dt + ${s}S\\,dW$ with $S_0 = ${S0}$. What is the median of $S_{${T}}$?`, `株価が $S_0 = ${S0}$ から $dS = ${mu}S\\,dt + ${s}S\\,dW$ にしたがいます。$S_{${T}}$ の中央値はいくらですか。`],
          a: { type: 'num', v, rel: 2e-3 },
          hint: ['The median of $e^{X}$ is $e^{\\text{median of }X}$, and $\\ln S_T$ is normal.', '$e^{X}$ の中央値は $e^{X\\text{ の中央値}}$ で、$\\ln S_T$ は正規分布にしたがいます。'],
          sol: [[`$\\ln S_{${T}}$ is normal with mean $\\ln ${S0} + (\\mu - \\tfrac12\\sigma^2)${T} = \\ln ${S0} + ${sig((mu - s * s / 2) * T, 4)}$.`, `$\\ln S_{${T}}$ は平均 $\\ln ${S0} + (\\mu - \\tfrac12\\sigma^2)${T} = \\ln ${S0} + ${sig((mu - s * s / 2) * T, 4)}$ の正規分布にしたがいます。`], [`The median is $${S0}e^{${sig((mu - s * s / 2) * T, 4)}} = ${sig(v, 5)}$, below the mean $${sig(S0 * Math.exp(mu * T), 5)}$ by the volatility drag.`, `中央値は $${S0}e^{${sig((mu - s * s / 2) * T, 4)}} = ${sig(v, 5)}$ で、ボラティリティ・ドラッグの分だけ平均 $${sig(S0 * Math.exp(mu * T), 5)}$ より小さくなります。`]],
          set: T === 1 && S0 === 100 ? { mu, sigma: s } : undefined,
        };
      }
      const h = r.pick([0.25, 0.1, 0.05]), dW = r.pick([-1, 1]) * r.real(0.05, 0.5, 2), v = S0 * (1 + mu * h + s * dW);
      return {
        q: [`One Euler–Maruyama step of $dS = ${mu}S\\,dt + ${s}S\\,dW$ from $X_0 = ${S0}$ with $h = ${h}$ and drawn increment $\\Delta W = ${dW}$: find $X_1$.`, `$dS = ${mu}S\\,dt + ${s}S\\,dW$ のオイラー・丸山法の 1 ステップを、$X_0 = ${S0}$、$h = ${h}$、引いた増分 $\\Delta W = ${dW}$ で進めます。$X_1$ を求めてください。`],
        a: { type: 'num', v, tol: 2e-3 },
        hint: ['$X_1 = X_0 + \\mu X_0h + \\sigma X_0\\Delta W$.', '$X_1 = X_0 + \\mu X_0h + \\sigma X_0\\Delta W$ です。'],
        sol: [[`$X_1 = ${S0}\\big(1 + ${mu}\\times${h} + ${s}\\times(${dW})\\big) = ${S0}\\times${sig(1 + mu * h + s * dW, 6)}$.`, `$X_1 = ${S0}\\big(1 + ${mu}\\times${h} + ${s}\\times(${dW})\\big) = ${S0}\\times${sig(1 + mu * h + s * dW, 6)}$ です。`], [`$X_1 = ${sig(v, 6)}$. The noise term dominates: it is of size $\\sqrt h$, the drift only $h$.`, `$X_1 = ${sig(v, 6)}$ です。ノイズの項が支配的で、その大きさは $\\sqrt h$、ドリフトは $h$ にすぎません。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2), mu = r.pick([0.05, 0.08, 0.1, 0.2, 0.3]), s = r.pick([0.2, 0.3, 0.35, 0.5]);
      if (form === 0) {
        const k = r.int(1, 6), N = 2 ** k, v = Math.abs(100 * Math.pow(1 + mu / N, N) - 100 * Math.exp(mu));
        return {
          q: [`For $dS = ${mu}S\\,dt + ${s}S\\,dW$ with $S_0 = 100$ on $[0,1]$, Euler–Maruyama with $N = ${N}$ steps has $\\mathbb E[X_N] = 100(1 + ${mu}/${N})^{${N}}$. Find the weak error $|\\mathbb E X_N - \\mathbb E S_1|$.`, `$[0,1]$ 上で $S_0 = 100$ からの $dS = ${mu}S\\,dt + ${s}S\\,dW$ では、$N = ${N}$ ステップのオイラー・丸山法は $\\mathbb E[X_N] = 100(1 + ${mu}/${N})^{${N}}$ です。弱誤差 $|\\mathbb E X_N - \\mathbb E S_1|$ を求めてください。`],
          a: { type: 'num', v, rel: 5e-3 },
          hint: ['$\\mathbb E S_1 = 100e^{\\mu}$.', '$\\mathbb E S_1 = 100e^{\\mu}$ です。'],
          sol: [[`$100(1 + ${sig(mu / N, 4)})^{${N}} = ${sig(100 * Math.pow(1 + mu / N, N), 7)}$ and $100e^{${mu}} = ${sig(100 * Math.exp(mu), 7)}$.`, `$100(1 + ${sig(mu / N, 4)})^{${N}} = ${sig(100 * Math.pow(1 + mu / N, N), 7)}$、$100e^{${mu}} = ${sig(100 * Math.exp(mu), 7)}$ です。`], [`The weak error is $${sig(v, 4)}$, close to $100e^{\\mu}\\mu^2/(2N)$: first order in $h$, and independent of $\\sigma$.`, `弱誤差は $${sig(v, 4)}$ で、$100e^{\\mu}\\mu^2/(2N)$ に近く、$h$ について 1 次で、$\\sigma$ によりません。`]],
          set: onStep(mu, -0.3, 0.6, 0.01) ? { mu, sigma: s, k, scheme: 0 } : { k, scheme: 0 },
        };
      }
      if (form === 1) {
        const S0 = 100, K = r.pick([80, 90, 110, 120, 150]), T = 1, z = (Math.log(S0 / K) + (mu - s * s / 2) * T) / (s * Math.sqrt(T)), v = Phi(z);
        return {
          q: [`For $dS = ${mu}S\\,dt + ${s}S\\,dW$ with $S_0 = 100$, find $\\mathbb P(S_1 > ${K})$.`, `$S_0 = 100$ からの $dS = ${mu}S\\,dt + ${s}S\\,dW$ について、$\\mathbb P(S_1 > ${K})$ を求めてください。`],
          a: { type: 'num', v, tol: 3e-3 },
          hint: ['$S_1 > K$ exactly when the normal variable $\\ln S_1$ exceeds $\\ln K$.', '$S_1 > K$ となるのは、正規分布にしたがう $\\ln S_1$ が $\\ln K$ を超えるときちょうどです。'],
          sol: [[`$\\ln S_1 \\sim \\mathcal N\\big(\\ln 100 + ${sig(mu - s * s / 2, 4)},\\ ${s}^2\\big)$.`, `$\\ln S_1 \\sim \\mathcal N\\big(\\ln 100 + ${sig(mu - s * s / 2, 4)},\\ ${s}^2\\big)$ です。`], [`$\\mathbb P = \\Phi\\big((\\ln(100/${K}) + ${sig(mu - s * s / 2, 4)})/${s}\\big)$, which is $\\Phi(${sig(z, 4)}) = ${sig(v, 4)}$.`, `$\\mathbb P = \\Phi\\big((\\ln(100/${K}) + ${sig(mu - s * s / 2, 4)})/${s}\\big)$ で、これは $\\Phi(${sig(z, 4)}) = ${sig(v, 4)}$ です。`]],
          set: { mu, sigma: s },
        };
      }
      const S0 = r.pick([50, 100]), X = S0, h = r.pick([0.25, 0.125]), dW = r.pick([-1, 1]) * r.real(0.1, 0.6, 2), v = X * (1 + mu * h + s * dW + 0.5 * s * s * (dW * dW - h));
      return {
        q: [`One Milstein step of $dS = ${mu}S\\,dt + ${s}S\\,dW$ from $X_0 = ${X}$ with $h = ${h}$ and $\\Delta W = ${dW}$: find $X_1$.`, `$dS = ${mu}S\\,dt + ${s}S\\,dW$ のミルスタイン法の 1 ステップを、$X_0 = ${X}$、$h = ${h}$、$\\Delta W = ${dW}$ で進めます。$X_1$ を求めてください。`],
        a: { type: 'num', v, tol: 3e-3 },
        hint: ['Milstein adds $\\tfrac12\\sigma^2X_0\\big((\\Delta W)^2 - h\\big)$ to the Euler–Maruyama step.', 'ミルスタイン法はオイラー・丸山法のステップに $\\tfrac12\\sigma^2X_0\\big((\\Delta W)^2 - h\\big)$ を加えます。'],
        sol: [[`Euler–Maruyama gives $${sig(X * (1 + mu * h + s * dW), 6)}$; the correction is $\\tfrac12(${s})^2(${X})\\big((${dW})^2 - ${h}\\big) = ${sig(0.5 * s * s * X * (dW * dW - h), 4)}$.`, `オイラー・丸山法では $${sig(X * (1 + mu * h + s * dW), 6)}$ で、補正は $\\tfrac12(${s})^2(${X})\\big((${dW})^2 - ${h}\\big) = ${sig(0.5 * s * s * X * (dW * dW - h), 4)}$ です。`], [`$X_1 = ${sig(v, 6)}$. The correction has mean zero but follows the path's own $(\\Delta W)^2$, which is what raises the strong order to 1.`, `$X_1 = ${sig(v, 6)}$ です。補正の平均は 0 ですが、道自身の $(\\Delta W)^2$ に従うので、強収束の次数が 1 に上がります。`]],
        set: { scheme: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const mil = r.int(0, 1), e = r.real(0.4, 3, 2), f = r.pick([4, 16]), v = mil ? e / f : e / Math.sqrt(f), name = mil ? ['Milstein', 'ミルスタイン法'] : ['Euler–Maruyama', 'オイラー・丸山法'];
        return {
          q: [`With $N$ steps the strong error of the ${name[0]} scheme for a geometric Brownian motion is $${e}$. About how large is it with $${f}N$ steps?`, `幾何ブラウン運動に対する${name[1]}の強誤差は、$N$ ステップで $${e}$ でした。$${f}N$ ステップではおよそいくらですか。`],
          a: { type: 'num', v, rel: 0.02 },
          hint: ['Strong error is about $Ch^{p}$ with $p$ the strong order.', '強誤差は強収束の次数 $p$ を使って $Ch^{p}$ 程度です。'],
          sol: [[`${name[0]} has strong order $p = ${mil ? 1 : '\\tfrac12'}$, so multiplying $N$ by $${f}$ divides the error by $${f}^{${mil ? 1 : '1/2'}} = ${mil ? f : Math.sqrt(f)}$.`, `${name[1]}の強収束の次数は $p = ${mil ? 1 : '\\tfrac12'}$ なので、$N$ を $${f}$ 倍すると誤差は $${f}^{${mil ? 1 : '1/2'}} = ${mil ? f : Math.sqrt(f)}$ 分の 1 になります。`], [`About $${sig(v, 3)}$.${mil ? '' : ' Pathwise accuracy is expensive with Euler–Maruyama: halving the error costs four times the steps.'}`, `およそ $${sig(v, 3)}$ です。${mil ? '' : 'オイラー・丸山法で道ごとの精度を得るのは高くつき、誤差を半分にするには 4 倍のステップが要ります。'}`]],
          set: { k: 4, scheme: mil },
        };
      }
      if (form === 1) {
        const q = r.pick([0.9, 0.8, 0.75, 0.5]), T = r.pick([1, 2, 4]), v = Math.sqrt((-2 * Math.log(q)) / T);
        return {
          q: [`For a geometric Brownian motion, what volatility $\\sigma$ makes the median of $S_{${T}}$ equal to $${q}$ times its mean?`, `幾何ブラウン運動で、$S_{${T}}$ の中央値が平均の $${q}$ 倍になるボラティリティ $\\sigma$ はいくらですか。`],
          a: { type: 'num', v, tol: 2e-3 },
          hint: ['median/mean $= e^{-\\sigma^2T/2}$, whatever $\\mu$ is.', '中央値／平均 $= e^{-\\sigma^2T/2}$ で、$\\mu$ によりません。'],
          sol: [[`Median $S_0e^{(\\mu - \\sigma^2/2)T}$ over mean $S_0e^{\\mu T}$ is $e^{-\\sigma^2T/2} = ${q}$.`, `中央値 $S_0e^{(\\mu - \\sigma^2/2)T}$ を平均 $S_0e^{\\mu T}$ で割ると $e^{-\\sigma^2T/2} = ${q}$ です。`], [`So $\\sigma = \\sqrt{-2\\ln ${q}/${T}} = ${sig(v, 4)}$.`, `したがって $\\sigma = \\sqrt{-2\\ln ${q}/${T}} = ${sig(v, 4)}$ です。`]],
        };
      }
      const s = r.pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.7]), v = (s * s) / 2;
      return {
        q: [`For $dS = \\mu S\\,dt + ${s}S\\,dW$, below which drift $\\mu$ does almost every path tend to $0$ as $t \\to \\infty$, although $\\mathbb E[S_t] = S_0e^{\\mu t}$ may grow?`, `$dS = \\mu S\\,dt + ${s}S\\,dW$ で、ドリフト $\\mu$ がいくらより小さいと、$\\mathbb E[S_t] = S_0e^{\\mu t}$ が増えることがあっても、ほとんどすべての道が $t \\to \\infty$ で $0$ に近づきますか。`],
        a: { type: 'num', v, tol: 1e-3 },
        hint: ['$\\ln S_t = \\ln S_0 + (\\mu - \\sigma^2/2)t + \\sigma W_t$, and $W_t/t \\to 0$.', '$\\ln S_t = \\ln S_0 + (\\mu - \\sigma^2/2)t + \\sigma W_t$ で、$W_t/t \\to 0$ です。'],
        sol: [[`$\\ln S_t/t \\to \\mu - \\tfrac12\\sigma^2$ almost surely, by the strong law for $W_t/t$.`, `$W_t/t$ についての大数の強法則により、$\\ln S_t/t \\to \\mu - \\tfrac12\\sigma^2$ がほとんど確実に成り立ちます。`], [`Paths die out when $\\mu < \\tfrac12(${s})^2 = ${sig(v, 4)}$. For $0 < \\mu < ${sig(v, 4)}$ the mean grows while nearly every path decays: the mean is carried by ever rarer, ever larger paths.`, `$\\mu < \\tfrac12(${s})^2 = ${sig(v, 4)}$ のとき道は 0 に向かいます。$0 < \\mu < ${sig(v, 4)}$ では平均が増える一方でほとんどすべての道が減衰し、平均はますます稀でますます大きな道が担います。`]],
        set: onStep(s, 0.05, 0.8, 0.01) ? { sigma: s, mu: Math.min(0.6, Math.max(-0.3, Math.round((v - 0.02) * 100) / 100)) } : undefined,
      };
    },
  ];

  /* ---------------- sc-black-scholes ---------------- */
  Q['sc-black-scholes'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const K = r.pick([90, 100, 110]), S = r.int(60, 160), put = r.int(0, 1), v = put ? Math.max(K - S, 0) : Math.max(S - K, 0);
        return {
          q: [`At expiry the stock is at $S_T = ${S}$. What is a European ${put ? 'put' : 'call'} with strike $K = ${K}$ worth?`, `満期に株価が $S_T = ${S}$ でした。行使価格 $K = ${K}$ のヨーロピアン・${put ? 'プット' : 'コール'}の価値はいくらですか。`],
          a: { type: 'num', v, tol: 1e-3 },
          hint: [put ? 'A put pays $(K - S_T)^+$.' : 'A call pays $(S_T - K)^+$.', put ? 'プットは $(K - S_T)^+$ を支払います。' : 'コールは $(S_T - K)^+$ を支払います。'],
          sol: [[`${put ? `$(K - S_T)^+ = \\max(${K} - ${S},\\ 0)$` : `$(S_T - K)^+ = \\max(${S} - ${K},\\ 0)$`}.`, `${put ? `$(K - S_T)^+ = \\max(${K} - ${S},\\ 0)$` : `$(S_T - K)^+ = \\max(${S} - ${K},\\ 0)$`} です。`], [`$= ${v}$: the edge of the price surface at $t = T$ is this kinked line.`, `$= ${v}$ です。$t = T$ での価格曲面の縁が、この折れ線です。`]],
        };
      }
      if (form === 1) {
        const S = r.int(80, 120), K = 100, rr = r.pick([0.02, 0.03, 0.05]), tau = r.pick([0.5, 1]), C = r.real(4, 20, 2), v = C - S + K * Math.exp(-rr * tau);
        return {
          q: [`A call with $K = 100$ and $\\tau = ${tau}$ costs $${C}$ when $S = ${S}$ and $r = ${rr}$. By put-call parity, what does the put with the same strike and expiry cost?`, `$S = ${S}$、$r = ${rr}$ のとき、$K = 100$、$\\tau = ${tau}$ のコールの価格は $${C}$ です。プット・コール・パリティによれば、同じ行使価格と満期のプットの価格はいくらですか。`],
          a: { type: 'num', v, tol: 2e-3 },
          hint: ['$C - P = S - Ke^{-r\\tau}$: a long call and a short put make a forward.', '$C - P = S - Ke^{-r\\tau}$ です。コールの買いとプットの売りでフォワードになります。'],
          sol: [[`$P = C - S + Ke^{-r\\tau} = ${C} - ${S} + 100e^{-${sig(rr * tau, 3)}}$.`, `$P = C - S + Ke^{-r\\tau} = ${C} - ${S} + 100e^{-${sig(rr * tau, 3)}}$ です。`], [`$P = ${sig(v, 5)}$, whatever model priced the call.`, `$P = ${sig(v, 5)}$ で、コールをどのモデルで値付けしたかによりません。`]],
        };
      }
      const n = r.pick([10, 20, 50, 100]), D0 = r.real(0.2, 0.9, 2), v = n * D0;
      return {
        q: [`You sold $${n}$ calls, each with delta $\\Delta = ${D0}$. How many shares should you hold to be delta-neutral?`, `デルタ $\\Delta = ${D0}$ のコールを $${n}$ 単位売りました。デルタ中立にするには何株もてばよいですか。`],
        a: { type: 'num', v, tol: 1e-3 },
        hint: ['Each call moves by $\\Delta$ per unit move of the stock.', '株価が 1 動くと、コール 1 単位は $\\Delta$ だけ動きます。'],
        sol: [[`The short calls change by $-${n}\\Delta\\,dS$; each share changes by $dS$.`, `売ったコールは $-${n}\\Delta\\,dS$ だけ変化し、株 1 株は $dS$ だけ変化します。`], [`Hold $${n}\\times${D0} = ${sig(v, 4)}$ shares, so the $dS$ terms cancel.`, `$${n}\\times${D0} = ${sig(v, 4)}$ 株もつと、$dS$ の項が打ち消されます。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2), S = r.int(80, 125), s = r.pick([0.15, 0.2, 0.25, 0.3, 0.4]), rr = r.pick([0, 0.02, 0.03, 0.05]), t = r.pick([0, 0.25, 0.5, 0.75]), tau = 1 - t, B = bs(S, 100, rr, s, tau);
      const set = { spot: S, sigma: s, r: rr, t };
      const pre = [`$S = ${S}$, $K = 100$, $r = ${rr}$, $\\sigma = ${s}$, $\\tau = ${tau}$`, `$S = ${S}$、$K = 100$、$r = ${rr}$、$\\sigma = ${s}$、$\\tau = ${tau}$`];
      const d1s = [`$d_1 = \\dfrac{\\ln(${S}/100) + (${rr} + ${sig(s * s / 2, 3)})\\times${tau}}{${s}\\sqrt{${tau}}}$, so $d_1 = ${sig(B.d1, 4)}$`, `$d_1 = \\dfrac{\\ln(${S}/100) + (${rr} + ${sig(s * s / 2, 3)})\\times${tau}}{${s}\\sqrt{${tau}}}$ より $d_1 = ${sig(B.d1, 4)}$`];
      if (form === 0) return {
        q: [`Find the Black–Scholes price of a European call with ${pre[0]}.`, `${pre[1]} のヨーロピアン・コールのブラック・ショールズ価格を求めてください。`],
        a: { type: 'num', v: B.V, rel: 5e-3 },
        hint: ['$V = S\\Phi(d_1) - Ke^{-r\\tau}\\Phi(d_2)$ with $d_2 = d_1 - \\sigma\\sqrt\\tau$.', '$d_2 = d_1 - \\sigma\\sqrt\\tau$ として $V = S\\Phi(d_1) - Ke^{-r\\tau}\\Phi(d_2)$ です。'],
        sol: [[`${d1s[0]} and $d_2 = ${sig(B.d2, 4)}$.`, `${d1s[1]}、$d_2 = ${sig(B.d2, 4)}$ です。`], [`$\\Phi(d_1) = ${sig(Phi(B.d1), 4)}$, $\\Phi(d_2) = ${sig(Phi(B.d2), 4)}$, and $100e^{-r\\tau} = ${sig(100 * Math.exp(-rr * tau), 5)}$.`, `$\\Phi(d_1) = ${sig(Phi(B.d1), 4)}$、$\\Phi(d_2) = ${sig(Phi(B.d2), 4)}$、$100e^{-r\\tau} = ${sig(100 * Math.exp(-rr * tau), 5)}$ です。`], [`$V = ${sig(B.V, 4)}$, the height of the surface at this $(S, t)$.`, `$V = ${sig(B.V, 4)}$ で、この $(S, t)$ での曲面の高さです。`]],
        set,
      };
      if (form === 1) return {
        q: [`Find the delta $\\Delta = \\partial V/\\partial S$ of a European call with ${pre[0]}.`, `${pre[1]} のヨーロピアン・コールのデルタ $\\Delta = \\partial V/\\partial S$ を求めてください。`],
        a: { type: 'num', v: B.D, tol: 3e-3 },
        hint: ['For a call, $\\Delta = \\Phi(d_1)$.', 'コールでは $\\Delta = \\Phi(d_1)$ です。'],
        sol: [[`${d1s[0]}.`, `${d1s[1]} です。`], [`$\\Delta = \\Phi(${sig(B.d1, 4)}) = ${sig(B.D, 4)}$: the hedge holds that many shares per option sold.`, `$\\Delta = \\Phi(${sig(B.d1, 4)}) = ${sig(B.D, 4)}$ で、売ったオプション 1 単位あたり、ヘッジはこれだけの株をもちます。`]],
        set,
      };
      return {
        q: [`Find $d_2$ for a European call with ${pre[0]}, and hence the risk-neutral probability $\\Phi(d_2)$ that it finishes in the money.`, `${pre[1]} のヨーロピアン・コールについて $d_2$ を求め、そこからイン・ザ・マネーで終わるリスク中立確率 $\\Phi(d_2)$ を求めてください。`],
        a: { type: 'num', v: Phi(B.d2), tol: 3e-3 },
        hint: ['$d_2 = d_1 - \\sigma\\sqrt\\tau$.', '$d_2 = d_1 - \\sigma\\sqrt\\tau$ です。'],
        sol: [[`${d1s[0]}, so $d_2 = ${sig(B.d1, 4)} - ${sig(s * Math.sqrt(tau), 4)} = ${sig(B.d2, 4)}$.`, `${d1s[1]} なので $d_2 = ${sig(B.d1, 4)} - ${sig(s * Math.sqrt(tau), 4)} = ${sig(B.d2, 4)}$ です。`], [`$\\Phi(d_2) = ${sig(Phi(B.d2), 4)}$, the chance that $S_T > K$ if the stock grew at $r$; the real-world chance uses $\\mu$ instead.`, `$\\Phi(d_2) = ${sig(Phi(B.d2), 4)}$ で、株が $r$ で成長するとしたときの $S_T > K$ となる確率です。現実の確率では代わりに $\\mu$ を使います。`]],
        set,
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const S = r.int(80, 120), s = r.pick([0.2, 0.25, 0.3]), rr = r.pick([0.02, 0.03, 0.05]), tau = r.pick([0.5, 1]), B = bs(S, 100, rr, s, tau), V = Number(B.V.toFixed(3)), Dl = Number(B.D.toFixed(4)), G = Number(B.G.toFixed(5)), v = rr * V - rr * S * Dl - 0.5 * s * s * S * S * G;
        return {
          q: [`An option on a stock at $S = ${S}$ with $\\sigma = ${s}$ and $r = ${rr}$ has $V = ${V}$, $\\Delta = ${Dl}$ and $\\Gamma = ${G}$. Use the Black–Scholes equation to find its time decay $\\Theta = \\partial V/\\partial t$.`, `$S = ${S}$、$\\sigma = ${s}$、$r = ${rr}$ の株のオプションが $V = ${V}$、$\\Delta = ${Dl}$、$\\Gamma = ${G}$ をもちます。ブラック・ショールズ方程式を使って時間減衰 $\\Theta = \\partial V/\\partial t$ を求めてください。`],
          a: { type: 'num', v, rel: 0.01 },
          hint: ['$\\Theta + \\tfrac12\\sigma^2S^2\\Gamma + rS\\Delta - rV = 0$.', '$\\Theta + \\tfrac12\\sigma^2S^2\\Gamma + rS\\Delta - rV = 0$ です。'],
          sol: [[`$\\tfrac12\\sigma^2S^2\\Gamma = ${sig(0.5 * s * s * S * S * G, 4)}$, $rS\\Delta = ${sig(rr * S * Dl, 4)}$, $rV = ${sig(rr * V, 4)}$.`, `$\\tfrac12\\sigma^2S^2\\Gamma = ${sig(0.5 * s * s * S * S * G, 4)}$、$rS\\Delta = ${sig(rr * S * Dl, 4)}$、$rV = ${sig(rr * V, 4)}$ です。`], [`$\\Theta = rV - rS\\Delta - \\tfrac12\\sigma^2S^2\\Gamma = ${sig(v, 4)}$ per year: the hedged seller earns the gamma term from the stock's jiggling and pays it back through time decay.`, `$\\Theta = rV - rS\\Delta - \\tfrac12\\sigma^2S^2\\Gamma = ${sig(v, 4)}$（1 年あたり）です。ヘッジした売り手は株のゆれからガンマの項を得て、それを時間減衰で払い戻します。`]],
          set: { spot: S, sigma: s, r: rr, t: 1 - tau },
        };
      }
      if (form === 1) {
        const N = r.pick([4, 8, 16, 32]), f = r.pick([2, 4]), v = N * f * f;
        return {
          q: [`Delta hedging with $N = ${N}$ rebalances leaves a hedge error with standard deviation $s$. How many rebalances are needed to cut it to $s/${f}$?`, `$N = ${N}$ 回の組み替えのデルタ・ヘッジでは、ヘッジ誤差の標準偏差が $s$ になりました。これを $s/${f}$ にするには何回の組み替えが必要ですか。`],
          a: { type: 'int', v },
          hint: ['The spread falls like $1/\\sqrt N$.', '広がりは $1/\\sqrt N$ のように減ります。'],
          sol: [[`Each step contributes an independent error of variance proportional to $h^2$; with $N$ steps the total variance is about $N\\cdot h^2 \\propto 1/N$.`, `各ステップは分散が $h^2$ に比例する独立な誤差を加え、$N$ ステップでの全体の分散はおよそ $N\\cdot h^2 \\propto 1/N$ です。`], [`To divide the standard deviation by $${f}$, multiply $N$ by $${f * f}$: $N = ${v}$. Perfect replication needs continuous trading, and transaction costs make that impossible in practice.`, `標準偏差を $${f}$ 分の 1 にするには $N$ を $${f * f}$ 倍して $N = ${v}$ にします。完全な複製には連続的な取引が必要で、取引費用があるため実際には不可能です。`]],
          set: Math.log2(v) <= 8 ? { k: Math.log2(v) } : undefined,
        };
      }
      const s = r.pick([0.15, 0.2, 0.25, 0.3]), rr = r.pick([0.01, 0.03]), k = r.int(3, 7), N = 2 ** k, B = bs(100, 100, rr, s, 1), vega = Number(B.vega.toFixed(2)), v = Math.sqrt(Math.PI / 4) * vega * s / Math.sqrt(N);
      return {
        q: [`An at-the-money one-year call has vega $\\mathcal V = ${vega}$ at $\\sigma = ${s}$. Using Derman and Kamal's estimate $\\sqrt{\\pi/4}\\,\\sigma\\mathcal V/\\sqrt N$, what is the standard deviation of the hedge error with $N = ${N}$ rebalances?`, `満期 1 年のアット・ザ・マネーのコールのベガは、$\\sigma = ${s}$ で $\\mathcal V = ${vega}$ です。ダーマンとカマルの推定 $\\sqrt{\\pi/4}\\,\\sigma\\mathcal V/\\sqrt N$ を使うと、$N = ${N}$ 回の組み替えでのヘッジ誤差の標準偏差はいくらですか。`],
        a: { type: 'num', v, rel: 5e-3 },
        hint: ['$\\sqrt{\\pi/4} \\approx 0.8862$.', '$\\sqrt{\\pi/4} \\approx 0.8862$ です。'],
        sol: [[`$\\sqrt{\\pi/4}\\times${s}\\times${vega}/\\sqrt{${N}}$, that is $0.8862\\times${sig(s * vega, 4)}/${sig(Math.sqrt(N), 4)}$.`, `$\\sqrt{\\pi/4}\\times${s}\\times${vega}/\\sqrt{${N}}$、つまり $0.8862\\times${sig(s * vega, 4)}/${sig(Math.sqrt(N), 4)}$ です。`], [`About $${sig(v, 3)}$, against a price of about $${sig(B.V, 3)}$: the hedge is good to a few percent of the premium only with many rebalances.`, `およそ $${sig(v, 3)}$ で、価格約 $${sig(B.V, 3)}$ と比べると、組み替えを多くしてはじめてプレミアムの数パーセントの精度になります。`]],
        set: onStep(s, 0.05, 0.8, 0.01) ? { sigma: s, r: rr, k, spot: 100 } : { k },
      };
    },
  ];
})();
