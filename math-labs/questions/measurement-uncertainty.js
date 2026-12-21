'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const PI = Math.PI, G0 = 9.8;
  const loads = (k) => Array.from({ length: k }, (_, i) => 0.5 + (4.5 * i) / (k - 1));
  const sxx = (xs) => { const m = xs.reduce((s, x) => s + x, 0) / xs.length; return xs.reduce((s, x) => s + (x - m) ** 2, 0); };

  /* ---------------- mu-pendulum-g ---------------- */
  Q['mu-pendulum-g'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const Lm = r.step(0.4, 1.8, 0.05), Tp = 2 * PI * Math.sqrt(Lm / G0) * (1 + r.step(-0.01, 0.01, 0.002)), Tr = Number(Tp.toFixed(3)), g = (4 * PI * PI * Lm) / (Tr * Tr);
        return {
          q: [`A pendulum of length $L = ${n(Lm, 2)}$ m has a measured period $T = ${n(Tr, 3)}$ s. What value of $g = 4\\pi^2L/T^2$ does this give? In m/s², two decimals.`, `長さ $L = ${n(Lm, 2)}$ m の振り子の周期を測ると $T = ${n(Tr, 3)}$ s でした。$g = 4\\pi^2L/T^2$ はいくらになりますか。m/s² で小数第 2 位まで答えてください。`],
          a: { type: 'num', v: g, tol: 0.006, unit: ['m/s²', 'm/s²'] },
          hint: ['Square the period first.', 'まず周期を 2 乗します。'],
          sol: [[`$T^2 = ${n(Tr * Tr, 4)}\\ \\mathrm{s^2}$ and $4\\pi^2 = 39.478$.`, `$T^2 = ${n(Tr * Tr, 4)}\\ \\mathrm{s^2}$、$4\\pi^2 = 39.478$ です。`], [`$g = 39.478 \\times ${n(Lm, 2)} / ${n(Tr * Tr, 4)} = ${n(g, 3)}$ m/s².`, `$g = 39.478 \\times ${n(Lm, 2)} / ${n(Tr * Tr, 4)} = ${n(g, 3)}$ m/s² です。`]],
          set: { L: Lm, amp: 5 },
        };
      }
      const st = r.step(0.05, 0.25, 0.01), k = r.int(1, 40), sT = (Math.SQRT2 * st) / k;
      return {
        q: [`Starting and stopping a stopwatch each carry a reaction-time spread $\\sigma_t = ${n(st, 2)}$ s. Timing $n = ${k}$ swings together, what is the uncertainty $\\sigma_T$ of one period? In ms, one decimal.`, `ストップウォッチの開始と停止には、それぞれ反応時間のばらつき $\\sigma_t = ${n(st, 2)}$ s があります。$n = ${k}$ 回の振動をまとめて測るとき、1 周期の不確かさ $\\sigma_T$ はいくらですか。ms で小数第 1 位まで答えてください。`],
        a: { type: 'num', v: sT * 1000, tol: 0.06, unit: ['ms', 'ms'] },
        hint: ['Two independent errors add in quadrature; then divide by the number of swings.', '独立な 2 つの誤差は二乗和で合わさります。それを振動の回数で割ります。'],
        sol: [[`The total time is uncertain by $\\sqrt2 \\times ${n(st, 2)} = ${n(Math.SQRT2 * st, 4)}$ s.`, `全体の時間の不確かさは $\\sqrt2 \\times ${n(st, 2)} = ${n(Math.SQRT2 * st, 4)}$ s です。`], [`Divided by $${k}$: $\\sigma_T = ${n(sT * 1000, 2)}$ ms.`, `$${k}$ で割ると $\\sigma_T = ${n(sT * 1000, 2)}$ ms です。`]],
        set: { n: k, st },
      };
    },
    (r) => {
      const form = r.int(0, 1), Lm = r.step(0.5, 1.8, 0.05), sLmm = r.step(1, 6, 0.5), k = r.int(5, 30), st = r.step(0.05, 0.2, 0.01);
      const Tp = 2 * PI * Math.sqrt(Lm / G0), sT = (Math.SQRT2 * st) / k, rel = Math.hypot(sLmm / 1000 / Lm, (2 * sT) / Tp), g = (4 * PI * PI * Lm) / (Tp * Tp);
      const q0 = form === 0 ? ['relative uncertainty $\\sigma_g/g$, in percent, two decimals', '相対不確かさ $\\sigma_g/g$ をパーセントで小数第 2 位まで'] : ['absolute uncertainty $\\sigma_g$, in m/s², three decimals', '絶対不確かさ $\\sigma_g$ を m/s² で小数第 3 位まで'];
      return {
        q: [`A pendulum gives $L = ${n(Lm, 2)}$ m $\\pm ${n(sLmm, 1)}$ mm and $T = ${n(Tp, 4)} \\pm ${n(sT, 4)}$ s. Propagating through $g = 4\\pi^2L/T^2$, what is the ${q0[0]}?`, `振り子で $L = ${n(Lm, 2)}$ m $\\pm ${n(sLmm, 1)}$ mm、$T = ${n(Tp, 4)} \\pm ${n(sT, 4)}$ s が得られました。$g = 4\\pi^2L/T^2$ を通して伝播させると、${q0[1]}で答えてください。`],
        a: form === 0 ? { type: 'num', v: 100 * rel, tol: 0.006, unit: ['%', '%'] } : { type: 'num', v: g * rel, tol: 0.0006, unit: ['m/s²', 'm/s²'] },
        hint: ['$(\\sigma_g/g)^2 = (\\sigma_L/L)^2 + (2\\sigma_T/T)^2$: the period is squared, so its relative error counts twice.', '$(\\sigma_g/g)^2 = (\\sigma_L/L)^2 + (2\\sigma_T/T)^2$ です。周期は 2 乗で入るので、その相対誤差は 2 倍に効きます。'],
        sol: [[`$\\sigma_L/L = ${n(sLmm / 1000 / Lm, 5)}$ and $2\\sigma_T/T = ${n((2 * sT) / Tp, 5)}$.`, `$\\sigma_L/L = ${n(sLmm / 1000 / Lm, 5)}$、$2\\sigma_T/T = ${n((2 * sT) / Tp, 5)}$ です。`], [`In quadrature $\\sigma_g/g = ${n(rel, 5)} = ${n(100 * rel, 3)}\\%$; with $g = ${n(g, 3)}$ m/s², $\\sigma_g = ${n(g * rel, 4)}$ m/s².`, `二乗和で $\\sigma_g/g = ${n(rel, 5)} = ${n(100 * rel, 3)}\\%$ です。$g = ${n(g, 3)}$ m/s² なので $\\sigma_g = ${n(g * rel, 4)}$ m/s² です。`]],
        set: { L: Lm, sL: sLmm, n: k, st, amp: 2 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const Lm = r.step(0.5, 1.5, 0.1), sLmm = r.step(1, 4, 0.5), st = r.step(0.08, 0.2, 0.01), Tp = 2 * PI * Math.sqrt(Lm / G0), need = (2 * Math.SQRT2 * st * Lm) / (Tp * sLmm / 1000), k = Math.ceil(need - 1e-9);
        return {
          q: [`With $L = ${n(Lm, 1)}$ m read to $\\sigma_L = ${n(sLmm, 1)}$ mm and a reaction-time spread $\\sigma_t = ${n(st, 2)}$ s, what is the smallest number of swings $n$ to time so that the timing term $2\\sigma_T/T$ is no larger than the length term $\\sigma_L/L$? (Use $T = 2\\pi\\sqrt{L/g}$, $g = 9.80$ m/s².)`, `$L = ${n(Lm, 1)}$ m を $\\sigma_L = ${n(sLmm, 1)}$ mm で読み、反応時間のばらつきが $\\sigma_t = ${n(st, 2)}$ s のとき、時間の項 $2\\sigma_T/T$ が長さの項 $\\sigma_L/L$ 以下になるには、最少で何回の振動 $n$ を測ればよいですか。（$T = 2\\pi\\sqrt{L/g}$、$g = 9.80$ m/s² とします。）`],
          a: { type: 'int', v: k },
          hint: ['$2\\sigma_T/T = 2\\sqrt2\\,\\sigma_t/(nT)$; set it equal to $\\sigma_L/L$ and solve for $n$.', '$2\\sigma_T/T = 2\\sqrt2\\,\\sigma_t/(nT)$ です。これを $\\sigma_L/L$ と等しくおいて $n$ について解きます。'],
          sol: [[`$T = ${n(Tp, 4)}$ s and $\\sigma_L/L = ${n(sLmm / 1000 / Lm, 5)}$.`, `$T = ${n(Tp, 4)}$ s、$\\sigma_L/L = ${n(sLmm / 1000 / Lm, 5)}$ です。`], [`$n \\ge 2\\sqrt2 \\times ${n(st, 2)} / (${n(Tp, 4)} \\times ${n(sLmm / 1000 / Lm, 5)}) = ${n(need, 3)}$, so $n = ${k}$. Beyond that the length, not the stopwatch, limits the result.`, `$n \\ge 2\\sqrt2 \\times ${n(st, 2)} / (${n(Tp, 4)} \\times ${n(sLmm / 1000 / Lm, 5)}) = ${n(need, 3)}$ なので $n = ${k}$ です。それより先は、ストップウォッチではなく長さが結果を制限します。`]],
          set: { L: Lm, sL: sLmm, st, n: Math.min(50, k), amp: 2 },
        };
      }
      const sgPct = r.step(0.2, 1.5, 0.1), th = Math.sqrt((8 * sgPct) / 100) / (PI / 180);
      return {
        q: [`A pendulum measurement of $g$ has random uncertainty $${n(sgPct, 1)}\\%$. Analyzed with $T = 2\\pi\\sqrt{L/g}$, a release from amplitude $\\theta_0$ makes $g$ low by about $\\theta_0^2/8$. Above what amplitude, in degrees, does this systematic error exceed the random one? One decimal.`, `振り子による $g$ の測定のランダムな不確かさは $${n(sgPct, 1)}\\%$ です。$T = 2\\pi\\sqrt{L/g}$ で解析すると、振幅 $\\theta_0$ から放したことで $g$ は約 $\\theta_0^2/8$ だけ小さく出ます。この系統誤差がランダムな誤差を超えるのは、振幅が何度より大きいときですか。小数第 1 位まで答えてください。`],
        a: { type: 'num', v: th, tol: 0.06, unit: ['°', '°'] },
        hint: ['Solve $\\theta_0^2/8 = \\sigma_g/g$ with $\\theta_0$ in radians, then convert.', '$\\theta_0$ をラジアンとして $\\theta_0^2/8 = \\sigma_g/g$ を解き、度に直します。'],
        sol: [[`$\\theta_0 = \\sqrt{8 \\times ${n(sgPct / 100, 4)}} = ${n((th * PI) / 180, 4)}$ rad.`, `$\\theta_0 = \\sqrt{8 \\times ${n(sgPct / 100, 4)}} = ${n((th * PI) / 180, 4)}$ rad です。`], [`That is $${n(th, 2)}^\\circ$. The more precise the timing, the smaller the swing must be, because a systematic error does not average away.`, `これは $${n(th, 2)}^\\circ$ です。時間の測定が精密になるほど振れを小さくしなければなりません。系統誤差は平均しても消えないからです。`]],
        set: { amp: Math.min(60, Math.max(2, Math.round(th))) },
      };
    },
  ];

  /* ---------------- mu-line-fit ---------------- */
  Q['mu-line-fit'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const a = r.step(1, 3, 0.1), b = r.step(10, 14, 0.1), x = r.step(1, 5, 0.5), sg = r.step(0.5, 2, 0.5), y = Number((a + b * x + sg * r.step(-2.5, 2.5, 0.1)).toFixed(1)), z = (y - a - b * x) / sg;
        return {
          q: [`A fit gives $y = ${n(a, 1)} + ${n(b, 1)}\\,x$ (mm, with $x$ in N). The reading at $x = ${n(x, 1)}$ N is $y = ${n(y, 1)}$ mm with $\\sigma = ${n(sg, 1)}$ mm. What is its normalized residual $(y - a - bx)/\\sigma$? Two decimals.`, `当てはめの結果は $y = ${n(a, 1)} + ${n(b, 1)}\\,x$（mm、$x$ は N）です。$x = ${n(x, 1)}$ N での測定値は $y = ${n(y, 1)}$ mm、$\\sigma = ${n(sg, 1)}$ mm です。規格化した残差 $(y - a - bx)/\\sigma$ はいくらですか。小数第 2 位まで答えてください。`],
          a: { type: 'num', v: z, tol: 0.006 },
          hint: ['Subtract the fitted value, then divide by the error bar.', '当てはめた値を引き、誤差棒で割ります。'],
          sol: [[`The line predicts $${n(a, 1)} + ${n(b, 1)} \\times ${n(x, 1)} = ${n(a + b * x, 2)}$ mm.`, `直線の予測値は $${n(a, 1)} + ${n(b, 1)} \\times ${n(x, 1)} = ${n(a + b * x, 2)}$ mm です。`], [`$(${n(y, 1)} - ${n(a + b * x, 2)})/${n(sg, 1)} = ${n(z, 3)}$${Math.abs(z) > 2 ? ': more than two sigma off, worth a second look.' : '.'}`, `$(${n(y, 1)} - ${n(a + b * x, 2)})/${n(sg, 1)} = ${n(z, 3)}$ です${Math.abs(z) > 2 ? '。2 シグマ以上ずれているので、見直す価値があります' : ''}。`]],
        };
      }
      const xs = [1, 2, 3, 4, 5].slice(0, r.int(3, 5)), b = r.step(10, 14, 0.5), a = r.step(1, 3, 0.5), ys = xs.map((x) => a + b * x), m = xs.length;
      return {
        q: [`Readings lie exactly on a line: ${xs.map((x, i) => `$(${x},\\ ${n(ys[i], 1)})$`).join(', ')}. What slope $b$ does least squares return? In mm/N.`, `測定値が直線上にぴったり並んでいます：${xs.map((x, i) => `$(${x},\\ ${n(ys[i], 1)})$`).join('、')}。最小二乗法が返す傾き $b$ はいくらですか。mm/N で答えてください。`],
        a: { type: 'num', v: b, tol: 0.001, unit: ['mm/N', 'mm/N'] },
        hint: ['Data on a line give $\\chi^2 = 0$ for that line, which is therefore the minimum.', '直線上のデータは、その直線で $\\chi^2 = 0$ を与えるので、それが最小です。'],
        sol: [[`Any two points give $b = (${n(ys[m - 1], 1)} - ${n(ys[0], 1)})/(${xs[m - 1]} - ${xs[0]})$.`, `任意の 2 点から $b = (${n(ys[m - 1], 1)} - ${n(ys[0], 1)})/(${xs[m - 1]} - ${xs[0]})$ です。`], [`$b = ${n(b, 2)}$ mm/N, and $\\chi^2 = 0$.`, `$b = ${n(b, 2)}$ mm/N で、$\\chi^2 = 0$ です。`]],
      };
    },
    (r) => {
      const k = r.int(4, 12), sg = r.step(0.5, 2, 0.1), xs = loads(k), S = sxx(xs), xb = 2.75, sb = sg / Math.sqrt(S), sa = sg * Math.sqrt(1 / k + (xb * xb) / S), form = r.int(0, 1);
      return {
        q: [`${k} loads are spaced evenly from $0.5$ to $5$ N (mean $\\bar x = 2.75$ N, $\\sum(x_i-\\bar x)^2 = ${n(S, 3)}\\ \\mathrm{N^2}$), each extension read with $\\sigma = ${n(sg, 1)}$ mm. What is ${form ? 'the uncertainty of the intercept, $\\sigma_a = \\sigma\\sqrt{1/n + \\bar x^2/\\sum(x_i-\\bar x)^2}$' : 'the uncertainty of the slope, $\\sigma_b = \\sigma/\\sqrt{\\sum(x_i-\\bar x)^2}$'}? Three decimals.`, `${k} 個の荷重が $0.5$ から $5$ N まで等間隔に並び（平均 $\\bar x = 2.75$ N、$\\sum(x_i-\\bar x)^2 = ${n(S, 3)}\\ \\mathrm{N^2}$）、各伸びを $\\sigma = ${n(sg, 1)}$ mm で読みます。${form ? '切片の不確かさ $\\sigma_a = \\sigma\\sqrt{1/n + \\bar x^2/\\sum(x_i-\\bar x)^2}$' : '傾きの不確かさ $\\sigma_b = \\sigma/\\sqrt{\\sum(x_i-\\bar x)^2}$'} はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: form ? sa : sb, tol: 0.0006, unit: form ? ['mm', 'mm'] : ['mm/N', 'mm/N'] },
        hint: ['The uncertainties depend only on the loads and the error bars, not on the readings.', '不確かさは荷重と誤差棒だけで決まり、測定値にはよりません。'],
        sol: [[`$\\sqrt{${n(S, 3)}} = ${n(Math.sqrt(S), 4)}$.`, `$\\sqrt{${n(S, 3)}} = ${n(Math.sqrt(S), 4)}$ です。`], [form ? `$\\sigma_a = ${n(sg, 1)}\\sqrt{1/${k} + 7.5625/${n(S, 3)}} = ${n(sa, 4)}$ mm: the intercept is far from the data, so it is less certain.` : `$\\sigma_b = ${n(sg, 1)}/${n(Math.sqrt(S), 4)} = ${n(sb, 4)}$ mm/N.`, form ? `$\\sigma_a = ${n(sg, 1)}\\sqrt{1/${k} + 7.5625/${n(S, 3)}} = ${n(sa, 4)}$ mm です。切片はデータから遠いので不確かさが大きくなります。` : `$\\sigma_b = ${n(sg, 1)}/${n(Math.sqrt(S), 4)} = ${n(sb, 4)}$ mm/N です。`]],
        set: { n: k, sig: sg },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const k = r.int(4, 12), xs = loads(k), S = sxx(xs), rho = -2.75 / Math.sqrt(2.75 * 2.75 + S / k);
        return {
          q: [`For ${k} loads evenly spaced from $0.5$ to $5$ N with equal error bars, $\\rho_{ab} = -\\bar x/\\sqrt{\\bar x^2 + \\tfrac1n\\sum(x_i-\\bar x)^2}$. With $\\sum(x_i-\\bar x)^2 = ${n(S, 3)}\\ \\mathrm{N^2}$, what is the correlation of intercept and slope? Three decimals.`, `$0.5$ から $5$ N まで等間隔の ${k} 個の荷重で誤差棒が等しいとき、$\\rho_{ab} = -\\bar x/\\sqrt{\\bar x^2 + \\tfrac1n\\sum(x_i-\\bar x)^2}$ です。$\\sum(x_i-\\bar x)^2 = ${n(S, 3)}\\ \\mathrm{N^2}$ のとき、切片と傾きの相関はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: rho, tol: 0.0006 },
          hint: ['$\\bar x = 2.75$ N for every $n$ here.', 'ここではどの $n$ でも $\\bar x = 2.75$ N です。'],
          sol: [[`$\\tfrac1n\\sum(x_i-\\bar x)^2 = ${n(S / k, 4)}$, so the root is $\\sqrt{7.5625 + ${n(S / k, 4)}} = ${n(Math.sqrt(7.5625 + S / k), 4)}$.`, `$\\tfrac1n\\sum(x_i-\\bar x)^2 = ${n(S / k, 4)}$ なので、根号は $\\sqrt{7.5625 + ${n(S / k, 4)}} = ${n(Math.sqrt(7.5625 + S / k), 4)}$ です。`], [`$\\rho_{ab} = -2.75/${n(Math.sqrt(7.5625 + S / k), 4)} = ${n(rho, 4)}$: strongly negative, because every load is positive. Shifting $x$ to $x - \\bar x$ would remove it.`, `$\\rho_{ab} = -2.75/${n(Math.sqrt(7.5625 + S / k), 4)} = ${n(rho, 4)}$ です。荷重がすべて正なので強い負の相関になります。$x$ を $x - \\bar x$ にずらせば相関は消えます。`]],
          set: { n: k },
        };
      }
      return {
        q: ['One reading is moved far off the line and the fit is redone. What happens to the quoted uncertainties $\\sigma_a$, $\\sigma_b$ from $C = \\Delta^{-1}\\begin{pmatrix}S_{xx} & -S_x\\\\ -S_x & S\\end{pmatrix}$?', '1 つの測定値を直線から大きくずらして当てはめ直します。$C = \\Delta^{-1}\\begin{pmatrix}S_{xx} & -S_x\\\\ -S_x & S\\end{pmatrix}$ から求める不確かさ $\\sigma_a$、$\\sigma_b$ はどうなりますか。'],
        a: { type: 'choice', v: 0, opts: [['They do not change: they depend only on the loads and error bars; the bad point shows up in $\\chi^2$ instead', '変わりません。荷重と誤差棒だけで決まり、悪い点は代わりに $\\chi^2$ に現れます'], ['They grow in proportion to the residual', '残差に比例して大きくなります'], ['They shrink, because the line is pulled toward the point', '直線が点に引き寄せられるので小さくなります']] },
        hint: ['Look at what the sums $S$, $S_x$, $S_{xx}$ contain.', '和 $S$、$S_x$、$S_{xx}$ に何が含まれるかを見ます。'],
        sol: [['None of the sums involves the readings $y_i$.', 'どの和にも測定値 $y_i$ は入っていません。'], ['So the covariance is unchanged; a large $\\chi^2/\\nu$ is the warning, and scaling the errors by $\\sqrt{\\chi^2/\\nu}$ is the usual remedy.', 'したがって共分散は変わりません。警告となるのは大きな $\\chi^2/\\nu$ で、誤差を $\\sqrt{\\chi^2/\\nu}$ 倍するのがよく使われる対処です。']],
      };
    },
  ];

  /* ---------------- mu-chi-squared ---------------- */
  Q['mu-chi-squared'] = [
    (r) => {
      const form = r.int(0, 1), k = r.int(8, 30), d = r.int(0, 6);
      if (form === 0) return {
        q: [`A polynomial of degree $${d}$ is fitted to $${k}$ points. How many degrees of freedom $\\nu$ does the $\\chi^2$ test have?`, `$${k}$ 個の点に $${d}$ 次の多項式を当てはめます。$\\chi^2$ 検定の自由度 $\\nu$ はいくつですか。`],
        a: { type: 'int', v: k - d - 1 },
        hint: ['A degree-$d$ polynomial has $d+1$ coefficients.', '$d$ 次の多項式には $d+1$ 個の係数があります。'],
        sol: [[`Parameters: $${d} + 1 = ${d + 1}$.`, `パラメータは $${d} + 1 = ${d + 1}$ 個です。`], [`$\\nu = ${k} - ${d + 1} = ${k - d - 1}$.`, `$\\nu = ${k} - ${d + 1} = ${k - d - 1}$ です。`]],
        set: { n: k, deg: d },
      };
      const nu = r.int(5, 25), c = r.step(0.5 * nu, 2 * nu, 0.1);
      return {
        q: [`A fit has $\\chi^2 = ${n(c, 1)}$ with $\\nu = ${nu}$. What is the reduced $\\chi^2/\\nu$? Three decimals.`, `ある当てはめで、$\\nu = ${nu}$ に対して $\\chi^2 = ${n(c, 1)}$ でした。換算 $\\chi^2/\\nu$ はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: c / nu, tol: 0.0006 },
        hint: ['Divide.', '割り算です。'],
        sol: [[`$${n(c, 1)}/${nu}$.`, `$${n(c, 1)}/${nu}$ です。`], [`$= ${n(c / nu, 4)}$; values within about $\\sqrt{2/\\nu} = ${n(Math.sqrt(2 / nu), 3)}$ of 1 are unremarkable.`, `$= ${n(c / nu, 4)}$ です。1 から約 $\\sqrt{2/\\nu} = ${n(Math.sqrt(2 / nu), 3)}$ 以内なら特に問題はありません。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const nu = r.int(6, 25), c = r.step(0.6 * nu, 1.6 * nu, 0.1), s = r.pick([0.5, 0.8, 1.25, 1.5, 2]), cn = c / (s * s);
        return {
          q: [`A fit gives $\\chi^2 = ${n(c, 1)}$ for $\\nu = ${nu}$. If every error bar is multiplied by $${n(s, 2)}$, what is the new $\\chi^2/\\nu$? Three decimals.`, `ある当てはめで $\\nu = ${nu}$ に対して $\\chi^2 = ${n(c, 1)}$ でした。すべての誤差棒を $${n(s, 2)}$ 倍すると、新しい $\\chi^2/\\nu$ はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: cn / nu, tol: 0.0006 },
          hint: ['Each term of $\\chi^2$ has $\\sigma_i^2$ in its denominator; the best-fit curve does not move.', '$\\chi^2$ の各項の分母には $\\sigma_i^2$ があります。最良の曲線は動きません。'],
          sol: [[`$\\chi^2 \\to ${n(c, 1)}/${n(s * s, 4)} = ${n(cn, 3)}$.`, `$\\chi^2 \\to ${n(c, 1)}/${n(s * s, 4)} = ${n(cn, 3)}$ です。`], [`$\\chi^2/\\nu = ${n(cn / nu, 4)}$: the test is only as good as the error bars.`, `$\\chi^2/\\nu = ${n(cn / nu, 4)}$ です。検定は誤差棒の正しさ以上にはなりません。`]],
          set: { sc: s },
        };
      }
      const nu = r.int(4, 30), hi = nu + 2 * Math.sqrt(2 * nu);
      return {
        q: [`For $\\nu = ${nu}$ degrees of freedom, $\\chi^2$ has mean $\\nu$ and standard deviation $\\sqrt{2\\nu}$. What value lies two standard deviations above the mean? Two decimals.`, `自由度 $\\nu = ${nu}$ のとき、$\\chi^2$ の平均は $\\nu$、標準偏差は $\\sqrt{2\\nu}$ です。平均より標準偏差 2 つ分上の値はいくらですか。小数第 2 位まで答えてください。`],
        a: { type: 'num', v: hi, tol: 0.006 },
        hint: ['$\\nu + 2\\sqrt{2\\nu}$.', '$\\nu + 2\\sqrt{2\\nu}$ です。'],
        sol: [[`$\\sqrt{2 \\times ${nu}} = ${n(Math.sqrt(2 * nu), 4)}$.`, `$\\sqrt{2 \\times ${nu}} = ${n(Math.sqrt(2 * nu), 4)}$ です。`], [`$${nu} + 2 \\times ${n(Math.sqrt(2 * nu), 4)} = ${n(hi, 3)}$; a $\\chi^2$ well beyond this signals a bad model or underestimated errors.`, `$${nu} + 2 \\times ${n(Math.sqrt(2 * nu), 4)} = ${n(hi, 3)}$ です。これを大きく超える $\\chi^2$ は、悪いモデルか過小評価した誤差のしるしです。`]],
        set: { n: Math.min(30, Math.max(8, nu + 3)), deg: 2 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const c = r.step(0.5, 12, 0.1), p = Math.exp(-c / 2);
        return {
          q: [`For $\\nu = 2$ the $\\chi^2$ distribution is exponential, $p(\\chi^2) = \\tfrac12 e^{-\\chi^2/2}$. What is the p-value of an observed $\\chi^2 = ${n(c, 1)}$? Four decimals.`, `$\\nu = 2$ のとき $\\chi^2$ 分布は指数分布 $p(\\chi^2) = \\tfrac12 e^{-\\chi^2/2}$ です。観測された $\\chi^2 = ${n(c, 1)}$ の p 値はいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: p, tol: 0.00006 },
          hint: ['Integrate the density from the observed value to infinity.', '観測値から無限大まで密度を積分します。'],
          sol: [[`$P(\\chi^2 \\ge c) = \\int_c^\\infty \\tfrac12 e^{-x/2}\\,dx = e^{-c/2}$.`, `$P(\\chi^2 \\ge c) = \\int_c^\\infty \\tfrac12 e^{-x/2}\\,dx = e^{-c/2}$ です。`], [`$e^{-${n(c / 2, 2)}} = ${n(p, 5)}$${p < 0.05 ? ': below 0.05, so the model would usually be rejected.' : '.'}`, `$e^{-${n(c / 2, 2)}} = ${n(p, 5)}$ です${p < 0.05 ? '。0.05 未満なので、ふつうはモデルを棄却します' : ''}。`]],
        };
      }
      if (form === 1) {
        const c = r.step(10, 60, 1), nu = r.int(6, 20), s = Math.sqrt(c / nu);
        return {
          q: [`A model you trust gives $\\chi^2 = ${c}$ with $\\nu = ${nu}$. By what common factor must the error bars be scaled to make $\\chi^2/\\nu = 1$? Three decimals.`, `信頼できるモデルで $\\nu = ${nu}$ に対して $\\chi^2 = ${c}$ が得られました。$\\chi^2/\\nu = 1$ にするには、誤差棒を共通に何倍すればよいですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: s, tol: 0.0006 },
          hint: ['$\\chi^2$ scales as $1/s^2$.', '$\\chi^2$ は $1/s^2$ に比例します。'],
          sol: [[`Need $${c}/s^2 = ${nu}$.`, `$${c}/s^2 = ${nu}$ が必要です。`], [`$s = \\sqrt{${c}/${nu}} = ${n(s, 4)}$. This rescaling assumes the model is right; it cannot rescue a wrong one.`, `$s = \\sqrt{${c}/${nu}} = ${n(s, 4)}$ です。この尺度直しはモデルが正しいことを前提にしており、間違ったモデルを救うことはできません。`]],
        };
      }
      const which = r.int(0, 1);
      return {
        q: [which ? 'A degree-6 polynomial fitted to 12 points of a parabolic path gives $\\chi^2/\\nu = 0.73$, while the parabola gives $0.84$. Which model should you report?' : 'A fit returns $\\chi^2/\\nu = 0.1$ with $\\nu = 20$. What is the most likely explanation?', which ? '放物線の軌道の 12 点に 6 次の多項式を当てはめると $\\chi^2/\\nu = 0.73$、放物線では $0.84$ でした。どちらのモデルを報告すべきですか。' : '当てはめで $\\nu = 20$ に対して $\\chi^2/\\nu = 0.1$ となりました。最もありそうな説明はどれですか。'],
        a: { type: 'choice', v: 0, opts: which ? [['The parabola: both are consistent with the data, and the extra coefficients only fit noise', '放物線です。どちらもデータと矛盾せず、余分な係数は雑音に当てはめているだけです'], ['The degree-6 polynomial, because its $\\chi^2/\\nu$ is lower', '$\\chi^2/\\nu$ が小さいので 6 次の多項式です'], ['Neither: $\\chi^2/\\nu$ must equal 1 exactly', 'どちらでもありません。$\\chi^2/\\nu$ はちょうど 1 でなければなりません']] : [['The error bars are overestimated, by about a factor of 3', '誤差棒が約 3 倍過大に見積もられています'], ['An excellent model', 'とてもよいモデルです'], ['The model is too simple', 'モデルが単純すぎます']] },
        hint: [which ? 'Both p-values are unremarkable; prefer fewer parameters.' : 'Compare with the mean $\\nu$ and spread $\\sqrt{2\\nu}$ of $\\chi^2$.', which ? 'どちらの p 値も特に問題はありません。パラメータの少ない方を選びます。' : '$\\chi^2$ の平均 $\\nu$ とばらつき $\\sqrt{2\\nu}$ と比べます。'],
        sol: [[which ? 'Each extra parameter lowers $\\chi^2$ by about one even when it describes nothing.' : '$\\chi^2 = 2$ when about $20 \\pm 6.3$ is expected: the chance is about $10^{-7}$.', which ? '余分なパラメータは、何も表していなくても $\\chi^2$ を約 1 ずつ下げます。' : '約 $20 \\pm 6.3$ が期待されるところで $\\chi^2 = 2$ です。その確率は約 $10^{-7}$ です。'], [which ? 'Report the parabola, whose coefficients have physical meaning ($g$ from the quadratic term).' : 'The residuals are about $\\sqrt{10} \\approx 3$ times smaller than the error bars claim.', which ? '係数に物理的な意味がある（2 次の項から $g$ が得られる）放物線を報告します。' : '残差は、誤差棒が主張するより約 $\\sqrt{10} \\approx 3$ 倍小さくなっています。']],
        set: which ? { deg: 6, n: 12 } : { sc: 2 },
      };
    },
  ];
})();
