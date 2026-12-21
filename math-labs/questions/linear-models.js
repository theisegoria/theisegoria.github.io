'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { sig, frac } = P.util;
  const DESIGNS = [[1, 2, 3], [0, 1, 4], [1, 1.5, 6]];
  function fitLine(x, y) {
    const n = x.length, mx = x.reduce((a, b) => a + b) / n, my = y.reduce((a, b) => a + b) / n;
    let sxx = 0, sxy = 0; for (let i = 0; i < n; i++) { sxx += (x[i] - mx) ** 2; sxy += (x[i] - mx) * (y[i] - my); }
    const b1 = sxy / sxx, b0 = my - b1 * mx, yh = x.map((xi) => b0 + b1 * xi), e = y.map((yi, i) => yi - yh[i]);
    const sst = y.reduce((s, yi) => s + (yi - my) ** 2, 0), sse = e.reduce((s, r) => s + r * r, 0);
    return { mx, my, sxx, sxy, b0, b1, yh, e, sst, sse, ssr: sst - sse };
  }
  const vec = (a) => `(${a.join(',\\ ')})`;
  const r1 = (x) => Math.round(x * 10) / 10;

  /* ---------------- lm-projection ---------------- */
  Q['lm-projection'] = [
    (r) => {
      const d = r.int(0, 2), x = DESIGNS[d], y = [r.int(-2, 4), r.int(-2, 4), r.int(-2, 4)]; if (y[0] === y[1] && y[1] === y[2]) y[2] += 1;
      const F = fitLine(x, y);
      return {
        q: [`Fit a least-squares line to the points ${x.map((xi, i) => `$(${xi},\\ ${y[i]})$`).join(', ')}. What is the slope $\\hat\\beta_1$?`, `点 ${x.map((xi, i) => `$(${xi},\\ ${y[i]})$`).join('、')} に最小二乗の直線を当てはめます。傾き $\\hat\\beta_1$ はいくらですか。`],
        a: { type: 'num', v: F.b1, tol: 1e-3 },
        hint: ['$\\hat\\beta_1 = S_{xy}/S_{xx}$ with deviations from the means.', '平均からの偏差を使って $\\hat\\beta_1 = S_{xy}/S_{xx}$ とします。'],
        sol: [[`$\\bar x = ${sig(F.mx, 4)}$, $\\bar y = ${sig(F.my, 4)}$, $S_{xx} = ${sig(F.sxx, 4)}$, $S_{xy} = ${sig(F.sxy, 4)}$.`, `$\\bar x = ${sig(F.mx, 4)}$、$\\bar y = ${sig(F.my, 4)}$、$S_{xx} = ${sig(F.sxx, 4)}$、$S_{xy} = ${sig(F.sxy, 4)}$ です。`], [`$\\hat\\beta_1 = ${sig(F.sxy, 4)}/${sig(F.sxx, 4)} = ${sig(F.b1, 4)}$: the coefficient of $\\mathbf x$ in the projection of $\\mathbf y$ onto the plane.`, `$\\hat\\beta_1 = ${sig(F.sxy, 4)}/${sig(F.sxx, 4)} = ${sig(F.b1, 4)}$ です。$\\mathbf y$ を平面に射影したときの $\\mathbf x$ の係数です。`]],
        set: { design: d, y1: y[0], y2: y[1], y3: y[2] },
      };
    },
    (r) => {
      const form = r.int(0, 1), d = r.int(0, 2), x = DESIGNS[d];
      if (form === 0) {
        const i = r.int(0, 2), n = 3, mx = (x[0] + x[1] + x[2]) / 3, sxx = x.reduce((s, xi) => s + (xi - mx) ** 2, 0), h = 1 / n + (x[i] - mx) ** 2 / sxx;
        return {
          q: [`For the design $\\mathbf x = ${vec(x)}$ with an intercept, find the leverage $h_{${i + 1}${i + 1}}$ of observation ${i + 1}.`, `切片を含む計画 $\\mathbf x = ${vec(x)}$ で、観測 ${i + 1} のてこ比 $h_{${i + 1}${i + 1}}$ を求めてください。`],
          a: { type: 'num', v: h, tol: 2e-3 },
          hint: ['$h_{ii} = 1/n + (x_i - \\bar x)^2/S_{xx}$.', '$h_{ii} = 1/n + (x_i - \\bar x)^2/S_{xx}$ です。'],
          sol: [[`$\\bar x = ${sig(mx, 4)}$ and $S_{xx} = ${sig(sxx, 4)}$.`, `$\\bar x = ${sig(mx, 4)}$、$S_{xx} = ${sig(sxx, 4)}$ です。`], [`$h_{${i + 1}${i + 1}} = \\tfrac13 + (${x[i]} - ${sig(mx, 4)})^2/${sig(sxx, 4)} = ${sig(h, 4)}$. The three leverages add up to $p = 2$, so a point far from the rest takes most of it.`, `$h_{${i + 1}${i + 1}} = \\tfrac13 + (${x[i]} - ${sig(mx, 4)})^2/${sig(sxx, 4)} = ${sig(h, 4)}$ です。3 つのてこ比の和は $p = 2$ なので、ほかから離れた点がその大部分をもちます。`]],
          set: { design: d },
        };
      }
      const y = [r.int(-2, 4), r.int(-2, 4), r.int(-2, 4)]; if (y[0] === y[1] && y[1] === y[2]) y[0] -= 1;
      const F = fitLine(x, y), r2 = F.sst > 0 ? F.ssr / F.sst : 0;
      return {
        q: [`For $\\mathbf x = ${vec(x)}$ and $\\mathbf y = ${vec(y)}$, find $R^2 = \\text{SSR}/\\text{SST}$ of the least-squares line.`, `$\\mathbf x = ${vec(x)}$、$\\mathbf y = ${vec(y)}$ について、最小二乗の直線の $R^2 = \\text{SSR}/\\text{SST}$ を求めてください。`],
        a: { type: 'num', v: r2, tol: 2e-3 },
        hint: ['$R^2 = S_{xy}^2/(S_{xx}\\,\\text{SST})$ for a straight line.', '直線の当てはめでは $R^2 = S_{xy}^2/(S_{xx}\\,\\text{SST})$ です。'],
        sol: [[`$S_{xx} = ${sig(F.sxx, 4)}$, $S_{xy} = ${sig(F.sxy, 4)}$, $\\text{SST} = ${sig(F.sst, 4)}$.`, `$S_{xx} = ${sig(F.sxx, 4)}$、$S_{xy} = ${sig(F.sxy, 4)}$、$\\text{SST} = ${sig(F.sst, 4)}$ です。`], [`$\\text{SSR} = S_{xy}^2/S_{xx} = ${sig(F.ssr, 4)}$, so $R^2 = ${sig(r2, 4)}$, the squared cosine of the angle between $\\mathbf y - \\bar y\\mathbf 1$ and the plane.`, `$\\text{SSR} = S_{xy}^2/S_{xx} = ${sig(F.ssr, 4)}$ なので $R^2 = ${sig(r2, 4)}$ で、$\\mathbf y - \\bar y\\mathbf 1$ と平面のなす角の余弦の 2 乗です。`]],
        set: { design: d, y1: y[0], y2: y[1], y3: y[2] },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const d = r.int(0, 2), x = DESIGNS[d], y1 = r.int(-1, 2), y2 = y1 + r.pick([-2, -1, 1, 2]), b1 = (y2 - y1) / (x[1] - x[0]), y3 = y1 + b1 * (x[2] - x[0]);
        return {
          q: [`With $\\mathbf x = ${vec(x)}$, $y_1 = ${y1}$ and $y_2 = ${y2}$, what value of $y_3$ puts $\\mathbf y$ in the column space, so that every residual is zero?`, `$\\mathbf x = ${vec(x)}$、$y_1 = ${y1}$、$y_2 = ${y2}$ のとき、$\\mathbf y$ が列空間に入ってすべての残差が 0 になる $y_3$ はいくらですか。`],
          a: { type: 'num', v: y3, tol: 1e-3 },
          hint: ['The three points must lie on one line.', '3 点が一直線上にある必要があります。'],
          sol: [[`The line through the first two points has slope $(${y2} - ${y1})/(${x[1]} - ${x[0]}) = ${sig(b1, 4)}$.`, `最初の 2 点を通る直線の傾きは $(${y2} - ${y1})/(${x[1]} - ${x[0]}) = ${sig(b1, 4)}$ です。`], [`So $y_3 = ${y1} + ${sig(b1, 4)} \\times (${x[2]} - ${x[0]}) = ${sig(y3, 4)}$. Then $\\mathbf y = \\hat{\\mathbf y}$ lies in the plane, $\\text{SSE} = 0$ and $R^2 = 1$${Math.abs(b1) < 1e-12 ? ' (here the line is flat, so SST is zero too)' : ''}.`, `したがって $y_3 = ${y1} + ${sig(b1, 4)} \\times (${x[2]} - ${x[0]}) = ${sig(y3, 4)}$ です。このとき $\\mathbf y = \\hat{\\mathbf y}$ は平面上にあり、$\\text{SSE} = 0$、$R^2 = 1$ です${Math.abs(b1) < 1e-12 ? '（ここでは直線が水平なので SST も 0 です）' : ''}。`]],
          set: y3 >= -3 && y3 <= 4 && Math.abs(r1(y3) - y3) < 1e-9 ? { design: d, y1, y2, y3 } : { design: d, y1, y2 },
        };
      }
      const n = r.pick([3, 5, 8, 12]), p = r.pick([2, 3]);
      return {
        q: [`A model with $p = ${p}$ coefficients (including the intercept) is fitted to $n = ${n}$ observations. What is the sum of the leverages $\\sum_i h_{ii}$?`, `切片を含めて $p = ${p}$ 個の係数をもつモデルを $n = ${n}$ 個の観測に当てはめます。てこ比の和 $\\sum_i h_{ii}$ はいくらですか。`],
        a: { type: 'int', v: p },
        hint: ['The sum of the diagonal is the trace of $H$; use $\\operatorname{tr}(AB) = \\operatorname{tr}(BA)$.', '対角成分の和は $H$ のトレースです。$\\operatorname{tr}(AB) = \\operatorname{tr}(BA)$ を使います。'],
        sol: [[`$\\operatorname{tr}H = \\operatorname{tr}\\big(X(X^{\\mathsf T}X)^{-1}X^{\\mathsf T}\\big) = \\operatorname{tr}\\big((X^{\\mathsf T}X)^{-1}X^{\\mathsf T}X\\big) = \\operatorname{tr}I_p$.`, `$\\operatorname{tr}H = \\operatorname{tr}\\big(X(X^{\\mathsf T}X)^{-1}X^{\\mathsf T}\\big) = \\operatorname{tr}\\big((X^{\\mathsf T}X)^{-1}X^{\\mathsf T}X\\big) = \\operatorname{tr}I_p$ です。`], [`So $\\sum h_{ii} = ${p}$, whatever $n$: the average leverage is $p/n = ${sig(p / n, 3)}$, and a point well above about $2p/n$ deserves a second look.`, `したがって $n$ によらず $\\sum h_{ii} = ${p}$ です。平均のてこ比は $p/n = ${sig(p / n, 3)}$ で、$2p/n$ を大きく超える点はよく見直す価値があります。`]],
      };
    },
  ];

  /* ---------------- lm-gauss-markov ---------------- */
  const sxxEven = (n, spread) => { const h = spread / (n - 1); return (h * h * n * (n * n - 1)) / 12; };
  const TQ = { 2: 4.303, 3: 3.182, 4: 2.776, 5: 2.571, 6: 2.447, 8: 2.306, 10: 2.228, 13: 2.160, 18: 2.101, 23: 2.069, 28: 2.048 };
  Q['lm-gauss-markov'] = [
    (r) => {
      const n = r.pick([5, 6, 8, 10, 12, 15, 20]), spread = r.pick([4, 6, 9, 12, 18]), sigma = r.pick([0.5, 1, 1.5, 2]), S = sxxEven(n, spread), se = sigma / Math.sqrt(S);
      return {
        q: [`$n = ${n}$ equally spaced design points cover a range of $${spread}$ in $x$, so $S_{xx} = ${sig(S, 5)}$. With error standard deviation $\\sigma = ${sigma}$, what is the standard deviation of the least-squares slope?`, `等間隔の $n = ${n}$ 個の計画点が $x$ の範囲 $${spread}$ を覆い、$S_{xx} = ${sig(S, 5)}$ です。誤差の標準偏差が $\\sigma = ${sigma}$ のとき、最小二乗の傾きの標準偏差はいくらですか。`],
        a: { type: 'num', v: se, rel: 0.005 },
        hint: ['$\\operatorname{Var}\\hat\\beta_1 = \\sigma^2/S_{xx}$.', '$\\operatorname{Var}\\hat\\beta_1 = \\sigma^2/S_{xx}$ です。'],
        sol: [[`$\\operatorname{sd}\\hat\\beta_1 = \\sigma/\\sqrt{S_{xx}} = ${sigma}/\\sqrt{${sig(S, 5)}}$.`, `$\\operatorname{sd}\\hat\\beta_1 = \\sigma/\\sqrt{S_{xx}} = ${sigma}/\\sqrt{${sig(S, 5)}}$ です。`], [`That is $${sig(se, 3)}$; it shrinks with more points and, faster, with a wider spread of $x$.`, `これは $${sig(se, 3)}$ で、点を増やすと小さくなり、$x$ の広がりを大きくするともっと速く小さくなります。`]],
        set: { n, sigma, spread },
      };
    },
    (r) => {
      const form = r.int(0, 1), df = r.pick([8, 10, 13, 18, 23, 28]), n = df + 2, tq = TQ[df];
      const b1 = r.pick([0.42, 0.55, 0.61, 0.38, 1.2, 0.8]), se = r.pick([0.11, 0.15, 0.2, 0.24, 0.3]);
      if (form === 0) {
        return {
          q: [`A regression on $n = ${n}$ points gives $\\hat\\beta_1 = ${b1}$ with standard error $${se}$. Using $t_{0.975,\\,${df}} = ${tq}$, what is the upper end of the 95% confidence interval for $\\beta_1$?`, `$n = ${n}$ 点の回帰で $\\hat\\beta_1 = ${b1}$、標準誤差 $${se}$ が得られました。$t_{0.975,\\,${df}} = ${tq}$ を使うと、$\\beta_1$ の 95% 信頼区間の上端はいくらですか。`],
          a: { type: 'num', v: b1 + tq * se, tol: 2e-3 },
          hint: [`The interval is $\\hat\\beta_1 \\pm t_{0.975,\\,n-2}\\,\\text{SE}$ with $n - 2 = ${df}$ degrees of freedom.`, `区間は $\\hat\\beta_1 \\pm t_{0.975,\\,n-2}\\,\\text{SE}$ で、自由度は $n - 2 = ${df}$ です。`],
          sol: [[`The half-width is $${tq} \\times ${se} = ${sig(tq * se, 4)}$.`, `半幅は $${tq} \\times ${se} = ${sig(tq * se, 4)}$ です。`], [`The interval is $(${sig(b1 - tq * se, 4)},\\ ${sig(b1 + tq * se, 4)})$, ${b1 - tq * se > 0 ? 'which excludes 0: the slope is significant at the 5% level' : 'which includes 0: the slope is not significant at the 5% level'}.`, `区間は $(${sig(b1 - tq * se, 4)},\\ ${sig(b1 + tq * se, 4)})$ で、${b1 - tq * se > 0 ? '0 を含まないので、傾きは 5% 水準で有意です' : '0 を含むので、傾きは 5% 水準で有意ではありません'}。`]],
        };
      }
      const t = b1 / se;
      return {
        q: [`A regression on $n = ${n}$ points gives $\\hat\\beta_1 = ${b1}$ with standard error $${se}$. Compute the $t$ statistic for $H_0:\\beta_1 = 0$.`, `$n = ${n}$ 点の回帰で $\\hat\\beta_1 = ${b1}$、標準誤差 $${se}$ が得られました。$H_0:\\beta_1 = 0$ の $t$ 統計量を計算してください。`],
        a: { type: 'num', v: t, tol: 5e-3 },
        hint: ['$t = (\\hat\\beta_1 - 0)/\\text{SE}$.', '$t = (\\hat\\beta_1 - 0)/\\text{SE}$ です。'],
        sol: [[`$t = ${b1}/${se} = ${sig(t, 4)}$.`, `$t = ${b1}/${se} = ${sig(t, 4)}$ です。`], [`Against $t_{0.975,\\,${df}} = ${tq}$ this is ${Math.abs(t) > tq ? 'beyond the critical value, so $H_0$ is rejected at the 5% level' : 'inside the critical values, so $H_0$ is not rejected at the 5% level'}.`, `$t_{0.975,\\,${df}} = ${tq}$ と比べると${Math.abs(t) > tq ? '臨界値を超えるので、5% 水準で $H_0$ を棄却します' : '臨界値の内側なので、5% 水準で $H_0$ は棄却されません'}。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const n = r.pick([4, 5, 6, 8, 10, 15, 20, 30]), spread = r.pick([4, 9, 12]), S = sxxEven(n, spread), ratio = (1 / S) / (2 / (spread * spread));
        return {
          q: [`For $n = ${n}$ equally spaced points over a range $${spread}$, what is the variance of the least-squares slope divided by the variance of the end-point slope $(y_n - y_1)/(x_n - x_1)$?`, `範囲 $${spread}$ に等間隔に並んだ $n = ${n}$ 点について、最小二乗の傾きの分散を、両端の傾き $(y_n - y_1)/(x_n - x_1)$ の分散で割るといくらですか。`],
          a: { type: 'num', v: ratio, rel: 0.005, show: frac(6 * (n - 1), n * (n + 1)) },
          hint: ['$\\operatorname{Var} = \\sigma^2/S_{xx}$ for least squares and $2\\sigma^2/(x_n - x_1)^2$ for the end points; $S_{xx} = h^2n(n^2 - 1)/12$ with spacing $h$.', '最小二乗の分散は $\\sigma^2/S_{xx}$、両端では $2\\sigma^2/(x_n - x_1)^2$ です。間隔 $h$ で $S_{xx} = h^2n(n^2 - 1)/12$ です。'],
          sol: [[`The ratio is $(x_n - x_1)^2/(2S_{xx})$, and with $x_n - x_1 = (n - 1)h$ it becomes $\\dfrac{6(n-1)}{n(n+1)}$, independent of the spread.`, `比は $(x_n - x_1)^2/(2S_{xx})$ で、$x_n - x_1 = (n - 1)h$ とすると $\\dfrac{6(n-1)}{n(n+1)}$ となり、広がりによりません。`], [`For $n = ${n}$ this is $${sig(ratio, 4)}$${n === 2 ? '' : ''}: ${ratio < 0.999 ? 'least squares is more precise, as Gauss–Markov guarantees' : 'the two coincide, because with so few points the end points carry all the information'}.`, `$n = ${n}$ ではこれは $${sig(ratio, 4)}$ です。${ratio < 0.999 ? 'ガウス・マルコフの定理が保証するとおり、最小二乗のほうが精密です' : '点が少ないので両端がすべての情報をもち、2 つは一致します'}。`]],
          set: { n, spread },
        };
      }
      const sigma = r.pick([0.5, 1, 2]), target = r.pick([0.02, 0.05, 0.1]), spread = r.pick([9, 18]);
      let n = 4; while (sigma / Math.sqrt(sxxEven(n, spread)) > target) n++;
      return {
        q: [`Points are spread evenly over a range $${spread}$ in $x$ and $\\sigma = ${sigma}$. What is the smallest $n$ that brings the slope's standard deviation down to $${target}$ or less?`, `点を $x$ の範囲 $${spread}$ に等間隔に並べ、$\\sigma = ${sigma}$ とします。傾きの標準偏差を $${target}$ 以下にする最小の $n$ はいくらですか。`],
        a: { type: 'int', v: n },
        hint: ['$S_{xx} = (\\text{range})^2\\,n(n+1)/(12(n-1))$; need $\\sigma^2/S_{xx} \\le$ target$^2$.', '$S_{xx} = (\\text{範囲})^2\\,n(n+1)/(12(n-1))$ で、$\\sigma^2/S_{xx} \\le$ 目標$^2$ が必要です。'],
        sol: [[`We need $S_{xx} \\ge (\\sigma/${target})^2 = ${sig((sigma / target) ** 2, 4)}$.`, `$S_{xx} \\ge (\\sigma/${target})^2 = ${sig((sigma / target) ** 2, 4)}$ が必要です。`], [`$n = ${n}$ gives $S_{xx} = ${sig(sxxEven(n, spread), 4)}$, while $n = ${n - 1}$ gives only $${sig(sxxEven(n - 1, spread), 4)}$. With a fixed range, $S_{xx}$ grows only like $n$, so precision costs points quadratically.`, `$n = ${n}$ で $S_{xx} = ${sig(sxxEven(n, spread), 4)}$、$n = ${n - 1}$ では $${sig(sxxEven(n - 1, spread), 4)}$ にとどまります。範囲を固定すると $S_{xx}$ は $n$ に比例してしか増えないので、精度を上げるには点の数がその 2 乗で必要です。`]],
        set: n <= 30 ? { n, sigma, spread } : undefined,
      };
    },
  ];

  /* ---------------- lm-anova ---------------- */
  Q['lm-anova'] = [
    (r) => {
      const k = r.pick([3, 4]), n = r.pick([5, 8, 10, 12]), base = r.pick([4, 5, 6]), means = Array.from({ length: k }, () => base + r.int(-2, 2)), gm = means.reduce((a, b) => a + b) / k, ssb = n * means.reduce((s, m) => s + (m - gm) ** 2, 0);
      if (ssb === 0) means[0] += 1;
      const gm2 = means.reduce((a, b) => a + b) / k, ssb2 = n * means.reduce((s, m) => s + (m - gm2) ** 2, 0);
      return {
        q: [`${k} groups of $n = ${n}$ have sample means ${means.map((m) => `$${m}$`).join(', ')}. Compute the between-group sum of squares SSB.`, `$n = ${n}$ 個ずつの ${k} 群の標本平均が ${means.map((m) => `$${m}$`).join('、')} です。群間平方和 SSB を計算してください。`],
        a: { type: 'num', v: ssb2, tol: 1e-3 },
        hint: ['$\\text{SSB} = n\\sum_g(\\bar y_g - \\bar y)^2$ with equal group sizes.', '群の大きさが等しいとき $\\text{SSB} = n\\sum_g(\\bar y_g - \\bar y)^2$ です。'],
        sol: [[`The grand mean is $\\bar y = ${sig(gm2, 4)}$.`, `全体の平均は $\\bar y = ${sig(gm2, 4)}$ です。`], [`$\\text{SSB} = ${n}\\,(${means.map((m) => `(${m} - ${sig(gm2, 4)})^2`).join(' + ')}) = ${sig(ssb2, 4)}$, the squared length of the between-group part of the data vector.`, `$\\text{SSB} = ${n}\\,(${means.map((m) => `(${m} - ${sig(gm2, 4)})^2`).join(' + ')}) = ${sig(ssb2, 4)}$ で、データベクトルの群間の部分の長さの 2 乗です。`]],
        set: { k, n },
      };
    },
    (r) => {
      const k = r.pick([2, 3, 4]), n = r.pick([6, 8, 10, 12]), N = k * n, ssb = r.pick([12, 18, 24, 30, 40]), ssw = r.pick([40, 54, 60, 90, 120]), F = (ssb / (k - 1)) / (ssw / (N - k));
      return {
        q: [`A one-way ANOVA with $k = ${k}$ groups of $n = ${n}$ has $\\text{SSB} = ${ssb}$ and $\\text{SSW} = ${ssw}$. Compute $F$.`, `$n = ${n}$ 個ずつの $k = ${k}$ 群の一元配置分散分析で、$\\text{SSB} = ${ssb}$、$\\text{SSW} = ${ssw}$ です。$F$ を計算してください。`],
        a: { type: 'num', v: F, rel: 0.004 },
        hint: ['Divide each sum of squares by its degrees of freedom, $k - 1$ and $N - k$.', 'それぞれの平方和を自由度 $k - 1$ と $N - k$ で割ります。'],
        sol: [[`$\\text{MSB} = ${ssb}/${k - 1} = ${sig(ssb / (k - 1), 4)}$ and $\\text{MSW} = ${ssw}/${N - k} = ${sig(ssw / (N - k), 4)}$.`, `$\\text{MSB} = ${ssb}/${k - 1} = ${sig(ssb / (k - 1), 4)}$、$\\text{MSW} = ${ssw}/${N - k} = ${sig(ssw / (N - k), 4)}$ です。`], [`$F = ${sig(F, 4)}$ on $(${k - 1},\\ ${N - k})$ degrees of freedom; it is compared with the upper 5% point of $F_{${k - 1},\\,${N - k}}$.`, `自由度 $(${k - 1},\\ ${N - k})$ で $F = ${sig(F, 4)}$ です。これを $F_{${k - 1},\\,${N - k}}$ の上側 5% 点と比べます。`]],
        set: { k, n },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const k = r.pick([3, 4]), n = r.pick([5, 10, 15]), N = k * n, d1 = k - 1, d2 = N - k;
        return {
          q: [`With $k = ${k}$ groups and $N = ${N}$ observations, express $F$ in terms of $R^2 = \\text{SSB}/\\text{SST}$.`, `$k = ${k}$ 群、$N = ${N}$ 個の観測について、$F$ を $R^2 = \\text{SSB}/\\text{SST}$ で表してください。`],
          a: { type: 'expr', v: `(R/${d1})/((1-R)/${d2})`, vars: ['R'], dom: { R: [0.05, 0.9] }, lhs: ['$F =$', '$F =$'] },
          hint: ['Write SSB $= R^2\\,$SST and SSW $= (1 - R^2)\\,$SST. Type $R$ for $R^2$.', 'SSB $= R^2\\,$SST、SSW $= (1 - R^2)\\,$SST と書きます。$R^2$ は $R$ と入力してください。'],
          sol: [[`SST cancels: $F = \\dfrac{R^2/(k-1)}{(1-R^2)/(N-k)}$.`, `SST は約分されて $F = \\dfrac{R^2/(k-1)}{(1-R^2)/(N-k)}$ となります。`], [`Here $F = \\dfrac{R^2/${d1}}{(1-R^2)/${d2}}$: the $F$-test is a test of whether the group labels explain more of the variation than chance would.`, `ここでは $F = \\dfrac{R^2/${d1}}{(1-R^2)/${d2}}$ です。$F$ 検定は、群のラベルが偶然以上に変動を説明するかどうかの検定です。`]],
        };
      }
      const d2 = r.pick([12, 20, 27, 36, 57]), EF = d2 / (d2 - 2);
      return {
        q: [`Under equal means, $F$ follows $F_{d_1,\\,${d2}}$. What is its expected value, $d_2/(d_2 - 2)$?`, `平均が等しいとき、$F$ は $F_{d_1,\\,${d2}}$ に従います。その期待値 $d_2/(d_2 - 2)$ はいくらですか。`],
        a: { type: 'num', v: EF, tol: 1e-3, show: frac(d2, d2 - 2) },
        hint: ['$\\mathbb E[1/\\text{MSW}] > 1/\\sigma^2$ by Jensen, so the mean is a little above 1.', 'イェンセンの不等式により $\\mathbb E[1/\\text{MSW}] > 1/\\sigma^2$ なので、平均は 1 より少し大きくなります。'],
        sol: [[`$\\mathbb E F = ${d2}/${d2 - 2}$, independent of $d_1$.`, `$\\mathbb E F = ${d2}/${d2 - 2}$ で、$d_1$ によりません。`], [`That is $${sig(EF, 4)}$: values of $F$ near 1 are what equal means produce, and only values in the far tail count as evidence.`, `これは $${sig(EF, 4)}$ です。1 に近い $F$ は平均が等しいときに出る値で、はるか裾の値だけが証拠になります。`]],
      };
    },
  ];
})();
