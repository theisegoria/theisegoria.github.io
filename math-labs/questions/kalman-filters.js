'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const f3 = (x) => n(x, 3), f4 = (x) => n(x, 4), MT = ['m', 'm'], M2 = ['m²', 'm²'];
  const near = (x, st) => Math.round(x / st) * st;

  /* ---------------- 1. two readings ---------------- */
  Q['kf-fuse'] = [
    (r) => {
      const form = r.int(0, 2), a = r.step(0.5, 3, 0.5); let b = r.step(0.5, 3, 0.5); if (b === a) b = a === 3 ? 1 : a + 0.5; const v = 1 / (1 / a ** 2 + 1 / b ** 2), set = { s1: a, s2: b, phi: 90 };
      if (form === 0) return {
        q: [`Two independent readings of a position have standard deviations $${a}$ m and $${b}$ m. What is the variance of the best combined answer, in $\\mathrm{m^2}$?`, `ある位置の独立な 2 つの読みの標準偏差は $${a}$ m と $${b}$ m です。最もよく合わせた答えの分散は何 $\\mathrm{m^2}$ ですか。`],
        a: { type: 'num', v, unit: M2 }, hint: ['Certainty is one over the variance, and certainties add.', '確かさは分散の逆数で、確かさは足し算できます。'],
        sol: [[`The certainties are $1/${f4(a * a)} = ${f4(1 / a ** 2)}$ and $1/${f4(b * b)} = ${f4(1 / b ** 2)}$.`, `確かさは $1/${f4(a * a)} = ${f4(1 / a ** 2)}$ と $1/${f4(b * b)} = ${f4(1 / b ** 2)}$ です。`], [`They add to $${f4(1 / v)}$, so the variance is $1/${f4(1 / v)} = ${f4(v)}$. It is smaller than either $${f4(a * a)}$ or $${f4(b * b)}$.`, `合計は $${f4(1 / v)}$ なので、分散は $1/${f4(1 / v)} = ${f4(v)}$ です。$${f4(a * a)}$ よりも $${f4(b * b)}$ よりも小さくなります。`]], set };
      if (form === 1) return {
        q: [`Two independent readings have standard deviations $${a}$ m and $${b}$ m. What is the standard deviation of the best combined answer?`, `独立な 2 つの読みの標準偏差は $${a}$ m と $${b}$ m です。最もよく合わせた答えの標準偏差は何 m ですか。`],
        a: { type: 'num', v: Math.sqrt(v), unit: MT }, hint: ['Add $1/\\sigma^2$, invert, then take the root.', '$1/\\sigma^2$ を足し、逆数をとってから平方根をとります。'],
        sol: [[`The combined variance is $1/(${f4(1 / a ** 2)}+${f4(1 / b ** 2)}) = ${f4(v)}\\ \\mathrm{m^2}$.`, `合わせた分散は $1/(${f4(1 / a ** 2)}+${f4(1 / b ** 2)}) = ${f4(v)}\\ \\mathrm{m^2}$ です。`], [`The deviation is its root, $${f4(Math.sqrt(v))}$ m, sharper than the better sensor alone.`, `標準偏差はその平方根の $${f4(Math.sqrt(v))}$ m で、良い方のセンサーだけの場合より鋭くなります。`]], set };
      const k = r.pick([2, 3, 4, 5]);
      return {
        q: [`Sensor B has a standard deviation $${k}$ times smaller than sensor A. How many times more weight does the reading of B get in the best average?`, `センサー B の標準偏差は、センサー A の $${k}$ 分の 1 です。最良の平均の中で、B の読みの重みは A の何倍ですか。`],
        a: { type: 'choice', opts: [k * k, k, 2 * k, k ** 3].filter((x, i, A) => A.indexOf(x) === i).map((x) => [`$${x}$ times`, `$${x}$ 倍`]).concat(k === 2 ? [['$3$ times', '$3$ 倍']] : []), v: 0 }, hint: ['The weights are proportional to $1/\\sigma^2$, not to $1/\\sigma$.', '重みは $1/\\sigma$ ではなく $1/\\sigma^2$ に比例します。'],
        sol: [[`The weights go like $1/\\sigma^2$, so their ratio is $${k}^2 = ${k * k}$.`, `重みは $1/\\sigma^2$ に比例するので、比は $${k}^2 = ${k * k}$ です。`], [`A sensor that is $${k}$ times sharper outvotes the other one $${k * k}$ to $1$.`, `$${k}$ 倍鋭いセンサーは、もう一方に対して $${k * k}$ 対 $1$ の発言力を持ちます。`]] };
    },
    (r) => {
      const form = r.int(0, 1), a = r.pick([1, 1.5, 2, 3]), b = r.pick([0.5, 1, 2, 2.5].filter((x) => x !== a)), x1 = r.int(20, 60), x2 = x1 + r.nz(-6, 6), wa = 1 / a ** 2, wb = 1 / b ** 2, x = (wa * x1 + wb * x2) / (wa + wb);
      if (form === 0) return {
        q: [`A camera puts a drone at $${x1}$ m with deviation $${a}$ m, a radar at $${x2}$ m with deviation $${b}$ m. What is the best combined position?`, `カメラはドローンが $${x1}$ m（標準偏差 $${a}$ m）に、レーダーは $${x2}$ m（標準偏差 $${b}$ m）にいると答えました。最もよく合わせた位置は何 m ですか。`],
        a: { type: 'num', v: x, unit: MT, tol: 0.02 }, hint: ['Weight each reading with its own $1/\\sigma^2$.', 'それぞれの読みに、自分の $1/\\sigma^2$ の重みをつけます。'],
        sol: [[`The weights are $${f4(wa / (wa + wb))}$ for the camera and $${f4(wb / (wa + wb))}$ for the radar.`, `重みはカメラが $${f4(wa / (wa + wb))}$、レーダーが $${f4(wb / (wa + wb))}$ です。`], [`So $x = ${f4(wa / (wa + wb))}\\cdot ${x1} + ${f4(wb / (wa + wb))}\\cdot ${x2} = ${f3(x)}$ m, nearer to the sharper reading.`, `したがって $x = ${f4(wa / (wa + wb))}\\cdot ${x1} + ${f4(wb / (wa + wb))}\\cdot ${x2} = ${f3(x)}$ m で、鋭い方の読みに近くなります。`]], set: { s1: a, s2: b, phi: 90 } };
      const k = wa / (wa + wb);
      return {
        q: [`You hold an estimate with variance $${f4(b * b)}\\ \\mathrm{m^2}$, and a reading with variance $${f4(a * a)}\\ \\mathrm{m^2}$ arrives. What part of the way from the estimate to the reading should you move?`, `分散 $${f4(b * b)}\\ \\mathrm{m^2}$ の見積もりがあり、分散 $${f4(a * a)}\\ \\mathrm{m^2}$ の読みが届きました。見積もりから読みへ、どれだけの割合を動けばよいですか。`],
        a: { type: 'num', v: k }, hint: ['The part is your variance divided by the sum of the two variances.', 'その割合は、自分の分散を 2 つの分散の和で割ったものです。'],
        sol: [[`The weight of the reading is $\\dfrac{1/${f4(a * a)}}{1/${f4(a * a)}+1/${f4(b * b)}}$.`, `読みの重みは $\\dfrac{1/${f4(a * a)}}{1/${f4(a * a)}+1/${f4(b * b)}}$ です。`], [`That equals $\\dfrac{${f4(b * b)}}{${f4(b * b)}+${f4(a * a)}} = ${f4(k)}$. This is the gain of a Kalman filter in one dimension.`, `これは $\\dfrac{${f4(b * b)}}{${f4(b * b)}+${f4(a * a)}} = ${f4(k)}$ に等しく、1 次元のカルマンフィルターの利得です。`]], set: { s1: a, s2: b, phi: 90 } };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) { const s = r.int(2, 9), k = r.int(3, 12), t = near(s / Math.sqrt(k) + 0.004, 0.01), m = Math.ceil((s / t) ** 2 - 1e-9); return {
        q: [`One fix has a standard deviation of $${s}$ m. How many independent fixes must be averaged to bring the deviation down to $${n(t, 2)}$ m or less?`, `1 回の測位の標準偏差は $${s}$ m です。標準偏差を $${n(t, 2)}$ m 以下にするには、独立な測位を何回平均すればよいですか。`],
        a: { type: 'int', v: m }, hint: ['After $n$ equal readings the deviation is $\\sigma/\\sqrt n$.', '同じ鋭さの読みを $n$ 回平均すると、標準偏差は $\\sigma/\\sqrt n$ です。'],
        sol: [[`We need $${s}/\\sqrt n \\le ${n(t, 2)}$, so $n \\ge (${s}/${n(t, 2)})^2 = ${n((s / t) ** 2, 2)}$.`, `$${s}/\\sqrt n \\le ${n(t, 2)}$ が必要なので、$n \\ge (${s}/${n(t, 2)})^2 = ${n((s / t) ** 2, 2)}$ です。`], [`The smallest whole number is $${m}$. Halving the error costs four times as many readings.`, `これを満たす最小の整数は $${m}$ です。誤差を半分にするには、4 倍の回数が必要です。`]] }; }
      if (form === 1) { const a = r.pick([2, 3, 4, 5]), b = r.pick([1, 1.5, 2.5, 3.5].filter((x) => x !== a)), c = near(Math.sqrt(1 / (1 / a ** 2 + 1 / b ** 2)), 0.01), v = 1 / Math.sqrt(1 / c ** 2 - 1 / a ** 2); return {
        q: [`A camera alone has a deviation of $${a}$ m. Together with a second, independent sensor the deviation is $${n(c, 2)}$ m. What is the deviation of the second sensor alone?`, `カメラだけの標準偏差は $${a}$ m です。独立な 2 つ目のセンサーと合わせると $${n(c, 2)}$ m になりました。2 つ目のセンサーだけの標準偏差は何 m ですか。`],
        a: { type: 'num', v, unit: MT, tol: 0.01 * v }, hint: ['Subtract the camera’s certainty from the combined certainty.', '合わせた確かさから、カメラの確かさを引きます。'],
        sol: [[`The combined certainty is $1/${n(c, 2)}^2 = ${f4(1 / c ** 2)}$ and the camera supplies $1/${a}^2 = ${f4(1 / a ** 2)}$.`, `合わせた確かさは $1/${n(c, 2)}^2 = ${f4(1 / c ** 2)}$ で、そのうちカメラの分は $1/${a}^2 = ${f4(1 / a ** 2)}$ です。`], [`The rest, $${f4(1 / v ** 2)}$, belongs to the second sensor: $\\sigma = 1/\\sqrt{${f4(1 / v ** 2)}} = ${f3(v)}$ m.`, `残りの $${f4(1 / v ** 2)}$ が 2 つ目のセンサーの分なので、$\\sigma = 1/\\sqrt{${f4(1 / v ** 2)}} = ${f3(v)}$ m です。`]] }; }
      const a = r.int(2, 5);
      return {
        q: [`One sensor has the fixed deviation $${a}$. Write the deviation of the combined answer as a function of the deviation $s$ of a second, independent sensor.`, `1 つ目のセンサーの標準偏差は $${a}$ で一定です。独立な 2 つ目のセンサーの標準偏差を $s$ として、合わせた答えの標準偏差を $s$ の式で書いてください。`],
        a: { type: 'expr', v: `${a}*s/sqrt(${a * a}+s^2)`, vars: ['s'], lhs: ['$\\sigma(s) =$', '$\\sigma(s) =$'] }, hint: ['Add the certainties and simplify the fraction.', '確かさを足し、分数を整理します。'],
        sol: [[`The variance is $\\left(\\tfrac1{${a * a}}+\\tfrac1{s^2}\\right)^{-1} = \\dfrac{${a * a}s^2}{${a * a}+s^2}$.`, `分散は $\\left(\\tfrac1{${a * a}}+\\tfrac1{s^2}\\right)^{-1} = \\dfrac{${a * a}s^2}{${a * a}+s^2}$ です。`], [`So $\\sigma(s) = \\dfrac{${a}s}{\\sqrt{${a * a}+s^2}}$. For a useless second sensor, $s\\to\\infty$, it returns to $${a}$.`, `したがって $\\sigma(s) = \\dfrac{${a}s}{\\sqrt{${a * a}+s^2}}$ です。2 つ目のセンサーが役に立たない $s\\to\\infty$ では $${a}$ に戻ります。`]] };
    },
  ];

  /* ---------------- 2. predict and correct ---------------- */
  Q['kf-track'] = [
    (r) => {
      const form = r.int(0, 2), x = r.int(-40, 60), u = r.nz(-9, 9), t = r.int(1, 8);
      if (form === 0) return {
        q: [`The filter puts a drone at $${x}$ m with a speed of $${u}$ m/s. No fix arrives for $${t}$ s. What position does it predict?`, `フィルターの見積もりは、位置 $${x}$ m、速度 $${u}$ m/s です。$${t}$ 秒間、測位が届きません。予測する位置は何 m ですか。`],
        a: { type: 'num', v: x + u * t, unit: MT, tol: 0.01 }, hint: ['$x^- = x + uT$.', '$x^- = x + uT$ です。'],
        sol: [[`The first row of $Fx$ is position plus time times speed.`, `$Fx$ の 1 行目は、位置に時間と速度の積を足したものです。`], [`So $x^- = ${x} + ${t}\\cdot(${u}) = ${x + u * t}$ m. The speed estimate itself does not change.`, `したがって $x^- = ${x} + ${t}\\cdot(${u}) = ${x + u * t}$ m です。速度の見積もりは変わりません。`]] };
      if (form === 1) { const xm = r.int(10, 90), z = xm + r.nz(-12, 12), K = r.pick([0.1, 0.2, 0.25, 0.4, 0.5, 0.6, 0.75, 0.8]); return {
        q: [`The forecast is $${xm}$ m, the fix says $${z}$ m, and the gain is $${K}$. What is the corrected position?`, `予測は $${xm}$ m、測位は $${z}$ m、利得は $${K}$ です。修正後の位置は何 m ですか。`],
        a: { type: 'num', v: xm + K * (z - xm), unit: MT, tol: 0.01 }, hint: ['Move the part $K$ of the way from the forecast to the fix.', '予測から測位の方へ、割合 $K$ だけ動きます。'],
        sol: [[`The surprise is $z - x^- = ${z - xm}$ m.`, `予測との差は $z - x^- = ${z - xm}$ m です。`], [`The filter moves $${K}$ of it: $${xm} + ${K}\\cdot(${z - xm}) = ${f4(xm + K * (z - xm))}$ m.`, `そのうち $${K}$ だけ動くので、$${xm} + ${K}\\cdot(${z - xm}) = ${f4(xm + K * (z - xm))}$ m です。`]] }; }
      const qs = [
        [['No fix arrives for some seconds. What happens to the cloud of the filter?', '数秒間、測位が届きません。フィルターの雲はどうなりますか。'], [['It grows with every prediction', '予測のたびに大きくなる'], ['It keeps its size', '大きさは変わらない'], ['It shrinks, because no noise comes in', '雑音が入らないので小さくなる'], ['It disappears', '消える']], ['Each prediction adds the effect of the doubtful speed and the term $Q$, so the variance can only grow.', '予測のたびに、不確かな速度の影響と $Q$ が加わるので、分散は増える一方です。'], { gap: 12 }],
        [['After a long gap a fix arrives. How large is the gain?', '長い途切れの後に測位が届きました。利得はどのくらいですか。'], [['Close to $1$', '$1$ に近い'], ['Close to $0$', '$0$ に近い'], ['Exactly $0.5$', 'ちょうど $0.5$'], ['The same as before the gap', '途切れの前と同じ']], ['The variance of the forecast is now much larger than that of the fix, so $P^-/(P^-+R)$ is almost $1$.', '予測の分散が測位の分散よりずっと大きくなっているので、$P^-/(P^-+R)$ はほとんど $1$ です。'], { gap: 11 }],
        [['The filter is told that the drone hardly ever accelerates, but it turns sharply. What do you see?', 'ドローンはほとんど加速しないとフィルターに教えましたが、実際には急に曲がります。何が見えますか。'], [['The estimate cuts the corner and lags', '見積もりが角を内側に切り、遅れる'], ['The estimate follows every fix exactly', '見積もりがすべての測位にぴったり従う'], ['The cloud grows without limit', '雲が限りなく大きくなる'], ['Nothing changes', '何も変わらない']], ['With $Q$ too small the filter trusts its straight-line forecast and gives the fixes little weight.', '$Q$ が小さすぎると、フィルターはまっすぐ進むという予測を信じ、測位をあまり重く見ません。'], { q: -2, gap: 0 }]];
      const [q, opts, why, set] = r.pick(qs);
      return { q, a: { type: 'choice', opts, v: 0 }, hint: ['Set the controls to this case and look at the cloud and the two graphs.', '操作部をこの場合に合わせ、雲と 2 つのグラフを見てください。'], sol: [why, ['The figure shows this case.', '図でこの場合を確かめられます。']], set };
    },
    (r) => {
      const form = r.int(0, 2), sx = r.pick([1, 1.5, 2, 3]), su = r.pick([0.2, 0.25, 0.5, 1, 1.5]), t = r.int(2, 8), v = sx ** 2 + (su * t) ** 2;
      if (form === 0) return {
        q: [`Position is known to $${sx}$ m and speed to $${su}$ m/s (standard deviations, independent). With no acceleration, what is the standard deviation of the position after $${t}$ s without a fix?`, `位置の標準偏差は $${sx}$ m、速度の標準偏差は $${su}$ m/s で、互いに独立です。加速がないとき、測位のないまま $${t}$ 秒たった後の位置の標準偏差は何 m ですか。`],
        a: { type: 'num', v: Math.sqrt(v), unit: MT }, hint: ['The variance is $\\sigma_x^2 + \\sigma_v^2T^2$.', '分散は $\\sigma_x^2 + \\sigma_v^2T^2$ です。'],
        sol: [[`The speed error alone moves the forecast by $${su}\\cdot ${t} = ${f4(su * t)}$ m.`, `速度の誤差だけで、予測は $${su}\\cdot ${t} = ${f4(su * t)}$ m ずれます。`], [`Variances add: $${f4(sx * sx)} + ${f4((su * t) ** 2)} = ${f4(v)}\\ \\mathrm{m^2}$, a deviation of $${f4(Math.sqrt(v))}$ m.`, `分散を足すと $${f4(sx * sx)} + ${f4((su * t) ** 2)} = ${f4(v)}\\ \\mathrm{m^2}$、標準偏差は $${f4(Math.sqrt(v))}$ m です。`]] };
      if (form === 1) { const Pm = r.int(2, 30), R = r.int(1, 20), p = (Pm * R) / (Pm + R); return {
        q: [`Before a fix the variance of the position is $${Pm}\\ \\mathrm{m^2}$. The fix has the variance $${R}\\ \\mathrm{m^2}$. What is the variance after the correction?`, `測位の前の位置の分散は $${Pm}\\ \\mathrm{m^2}$、測位の分散は $${R}\\ \\mathrm{m^2}$ です。修正後の分散は何 $\\mathrm{m^2}$ ですか。`],
        a: { type: 'num', v: p, unit: M2 }, hint: ['$P = (1-K)P^-$ with $K = P^-/(P^-+R)$.', '$K = P^-/(P^-+R)$、$P = (1-K)P^-$ です。'],
        sol: [[`The gain is $K = ${Pm}/${Pm + R} = ${f4(Pm / (Pm + R))}$.`, `利得は $K = ${Pm}/${Pm + R} = ${f4(Pm / (Pm + R))}$ です。`], [`So $P = (1-${f4(Pm / (Pm + R))})\\cdot ${Pm} = ${f4(p)}\\ \\mathrm{m^2}$, less than both $${Pm}$ and $${R}$.`, `したがって $P = (1-${f4(Pm / (Pm + R))})\\cdot ${Pm} = ${f4(p)}\\ \\mathrm{m^2}$ で、$${Pm}$ よりも $${R}$ よりも小さくなります。`]] }; }
      const q = r.pick([0.5, 1, 2, 3]), T = r.int(1, 6), w = (q * T ** 3) / 3;
      return {
        q: [`Random accelerations of strength $q = ${q}\\ \\mathrm{m^2/s^3}$ add $qT^3/3$ to the variance of the position. What standard deviation do they alone cause after $T = ${T}$ s?`, `強さ $q = ${q}\\ \\mathrm{m^2/s^3}$ のでたらめな加速は、位置の分散に $qT^3/3$ を加えます。$T = ${T}$ 秒後、これだけで生じる標準偏差は何 m ですか。`],
        a: { type: 'num', v: Math.sqrt(w), unit: MT }, hint: ['Compute the variance first, then its root.', '先に分散を計算し、それから平方根をとります。'],
        sol: [[`The variance is $${q}\\cdot ${T}^3/3 = ${f4(w)}\\ \\mathrm{m^2}$.`, `分散は $${q}\\cdot ${T}^3/3 = ${f4(w)}\\ \\mathrm{m^2}$ です。`], [`The deviation is $${f4(Math.sqrt(w))}$ m. It grows like $T^{3/2}$, faster than the time itself.`, `標準偏差は $${f4(Math.sqrt(w))}$ m です。$T^{3/2}$ に比例し、時間そのものより速く大きくなります。`]] };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) { const Pm = r.int(1, 12), R = r.int(1, 12), xm = r.int(20, 80), z = xm + r.nz(-9, 9), K = Pm / (Pm + R), x = xm + K * (z - xm); return {
        q: [`One full correction in one dimension: the forecast is $x^- = ${xm}$ m with variance $P^- = ${Pm}\\ \\mathrm{m^2}$, the fix is $z = ${z}$ m with $R = ${R}\\ \\mathrm{m^2}$. Give the gain and the corrected position.`, `1 次元の修正を 1 回行います。予測は $x^- = ${xm}$ m で分散は $P^- = ${Pm}\\ \\mathrm{m^2}$、測位は $z = ${z}$ m で $R = ${R}\\ \\mathrm{m^2}$ です。利得と修正後の位置を求めてください。`],
        a: { type: 'tuple', v: [K, x], labels: ['$K$', '$x$'], tol: 0.006 }, hint: ['First $K = P^-/(P^-+R)$, then $x = x^- + K(z-x^-)$.', 'まず $K = P^-/(P^-+R)$、次に $x = x^- + K(z-x^-)$ です。'],
        sol: [[`The gain is $K = ${Pm}/(${Pm}+${R}) = ${f4(K)}$.`, `利得は $K = ${Pm}/(${Pm}+${R}) = ${f4(K)}$ です。`], [`The surprise is $${z} - ${xm} = ${z - xm}$ m, so $x = ${xm} + ${f4(K)}\\cdot(${z - xm}) = ${f3(x)}$ m.`, `予測との差は $${z} - ${xm} = ${z - xm}$ m なので、$x = ${xm} + ${f4(K)}\\cdot(${z - xm}) = ${f3(x)}$ m です。`], [`The result lies between forecast and fix, nearer to the one with the smaller variance.`, `結果は予測と測位の間にあり、分散の小さい方に近くなります。`]] }; }
      if (form === 1) { const sx = r.pick([1, 2, 3]), su = r.pick([0.25, 0.5, 1]), m = r.pick([2, 3, 4, 5]), v = (sx * Math.sqrt(m * m - 1)) / su; return {
        q: [`A filter knows the position to $${sx}$ m and the speed to $${su}$ m/s, independently, and there is no acceleration. After how many seconds without a fix is the deviation of the position $${m}$ times as large?`, `フィルターは位置を $${sx}$ m、速度を $${su}$ m/s の標準偏差で、互いに独立に知っています。加速はありません。測位のないまま何秒たつと、位置の標準偏差が $${m}$ 倍になりますか。`],
        a: { type: 'num', v, unit: ['s', '秒'] }, hint: ['Set $\\sigma_x^2 + \\sigma_v^2T^2$ equal to the wanted variance.', '$\\sigma_x^2 + \\sigma_v^2T^2$ を求める分散に等しいとおきます。'],
        sol: [[`We need $${sx * sx} + ${f4(su * su)}T^2 = ${(m * sx) ** 2}$.`, `$${sx * sx} + ${f4(su * su)}T^2 = ${(m * sx) ** 2}$ が条件です。`], [`So $T^2 = ${f4(v * v)}$ and $T = ${f3(v)}$ s. That is how long this filter may be left alone.`, `したがって $T^2 = ${f4(v * v)}$、$T = ${f3(v)}$ 秒です。このフィルターを放っておける時間がわかります。`]] }; }
      const R = r.pick([4, 9, 16, 25]), k = r.pick([0.2, 0.25, 0.4, 0.5, 0.75, 0.8]), Pm = (k * R) / (1 - k);
      return {
        q: [`A fix with $R = ${R}\\ \\mathrm{m^2}$ was given the gain $${k}$. What variance had the forecast?`, `$R = ${R}\\ \\mathrm{m^2}$ の測位に利得 $${k}$ が使われました。予測の分散は何 $\\mathrm{m^2}$ でしたか。`],
        a: { type: 'num', v: Pm, unit: M2 }, hint: ['Solve $K = P^-/(P^-+R)$ for $P^-$.', '$K = P^-/(P^-+R)$ を $P^-$ について解きます。'],
        sol: [[`From $K(P^-+R) = P^-$ follows $P^- = KR/(1-K)$.`, `$K(P^-+R) = P^-$ から $P^- = KR/(1-K)$ です。`], [`That is $${k}\\cdot ${R}/${n(1 - k, 2)} = ${f4(Pm)}\\ \\mathrm{m^2}$. A gain above one half means that the forecast was worse than the fix.`, `$${k}\\cdot ${R}/${n(1 - k, 2)} = ${f4(Pm)}\\ \\mathrm{m^2}$ となります。利得が $0.5$ を超えるのは、予測が測位より悪いときです。`]] };
    },
  ];

  /* ---------------- 3. the steady gain ---------------- */
  const S = (q, R) => { const Pm = 0.5 * (q + Math.sqrt(q * q + 4 * q * R)); return { Pm, K: Pm / (Pm + R) }; };
  Q['kf-gain'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) { const Pm = r.int(1, 20), R = r.int(1, 20); return {
        q: [`Before a reading the variance is $P^- = ${Pm}$, and the reading has the variance $R = ${R}$. What is the gain?`, `読みの前の分散は $P^- = ${Pm}$、読みの分散は $R = ${R}$ です。利得はいくつですか。`],
        a: { type: 'num', v: Pm / (Pm + R) }, hint: ['$K = P^-/(P^-+R)$.', '$K = P^-/(P^-+R)$ です。'],
        sol: [[`$K = \\dfrac{${Pm}}{${Pm}+${R}} = ${f4(Pm / (Pm + R))}$.`, `$K = \\dfrac{${Pm}}{${Pm}+${R}} = ${f4(Pm / (Pm + R))}$ です。`], [Pm > R ? 'It is above one half, because the forecast is worse than the reading.' : Pm < R ? 'It is below one half, because the forecast is better than the reading.' : 'It is exactly one half, because both are equally good.', Pm > R ? '予測が読みより悪いので、$0.5$ を超えます。' : Pm < R ? '予測が読みより良いので、$0.5$ を下回ります。' : 'どちらも同じ良さなので、ちょうど $0.5$ です。']] }; }
      const qs = [
        [['The sensor gets worse: $R$ grows while $Q$ stays the same. Which way does the best gain move?', 'センサーが悪くなり、$Q$ はそのままで $R$ が大きくなりました。最良の利得はどう変わりますか。'], [['Down', '小さくなる'], ['Up', '大きくなる'], ['It does not change', '変わらない']], ['A worse reading deserves less trust, so the filter leans on its forecast.', '悪い読みほど信頼できないので、フィルターは予測を重く見ます。'], { q: 0, r: 1.5, k: 0.2 }],
        [['The quantity starts to drift faster: $Q$ grows while $R$ stays the same. Which way does the best gain move?', '量が速く漂うようになり、$R$ はそのままで $Q$ が大きくなりました。最良の利得はどう変わりますか。'], [['Up', '大きくなる'], ['Down', '小さくなる'], ['It does not change', '変わらない']], ['Old knowledge goes out of date faster, so new readings count for more.', '古い知識が早く役に立たなくなるので、新しい読みがより重くなります。'], { q: 1.5, r: 0.6, k: 0.8 }],
        [['Both $Q$ and $R$ become ten times larger. Which way does the best gain move?', '$Q$ と $R$ がどちらも 10 倍になりました。最良の利得はどう変わりますか。'], [['It does not change', '変わらない'], ['Up', '大きくなる'], ['Down', '小さくなる']], ['The gain depends only on the ratio $Q/R$, and the ratio is the same.', '利得は比 $Q/R$ だけで決まり、その比は同じだからです。'], { q: 1, r: 1.6, k: 0.39 }],
        [['A filter uses a gain far below the best one. How does its track look?', '最良の値よりずっと小さい利得を使うと、フィルターの線はどう見えますか。'], [['Smooth, but late', 'なめらかだが遅れる'], ['Fast, but shaky', 'すばやいが揺れる'], ['Exactly on the truth', '本当の値にぴったり重なる'], ['Exactly on the readings', '読みにぴったり重なる']], ['It hardly listens to new readings, so noise is smoothed away and real changes are followed late.', '新しい読みをほとんど聞かないので、雑音は消えますが、本当の変化にも遅れてしかついていけません。'], { q: 0, r: 0.6, k: 0.05 }]];
      const [q, opts, why, set] = r.pick(qs);
      return { q, a: { type: 'choice', opts, v: 0 }, hint: ['Try it: set the two noises and look at the blue line.', '2 つの雑音の強さを変え、青い線を見てください。'], sol: [why, ['The figure shows this case.', '図でこの場合を確かめられます。']], set };
    },
    (r) => {
      const form = r.int(0, 1), q = r.pick([0.5, 1, 2, 3, 4, 5]), R = r.pick([1, 2, 4, 6, 9, 12, 20]), s = S(q, R), set = { q: n(Math.round(10 * Math.log10(q)) / 10, 1) * 1, r: n(Math.round(10 * Math.log10(R)) / 10, 1) * 1, k: Math.round(100 * s.K) / 100 };
      if (form === 0) return {
        q: [`A quantity drifts with $Q = ${q}$ per step and is read with $R = ${R}$. At what value does the gain settle?`, `ある量が 1 回ごとに $Q = ${q}$ で漂い、$R = ${R}$ の雑音で読まれます。利得はどの値に落ち着きますか。`],
        a: { type: 'num', v: s.K }, hint: ['First $P^- = \\tfrac12(Q+\\sqrt{Q^2+4QR})$.', 'まず $P^- = \\tfrac12(Q+\\sqrt{Q^2+4QR})$ を求めます。'],
        sol: [[`$P^- = \\tfrac12\\left(${q}+\\sqrt{${f4(q * q)}+${f4(4 * q * R)}}\\right) = ${f4(s.Pm)}$.`, `$P^- = \\tfrac12\\left(${q}+\\sqrt{${f4(q * q)}+${f4(4 * q * R)}}\\right) = ${f4(s.Pm)}$ です。`], [`So $K = ${f4(s.Pm)}/(${f4(s.Pm)}+${R}) = ${f4(s.K)}$: each reading moves the estimate by about $${n(100 * s.K, 0)}\\%$ of the surprise.`, `したがって $K = ${f4(s.Pm)}/(${f4(s.Pm)}+${R}) = ${f4(s.K)}$ です。読みのたびに、予測との差の約 $${n(100 * s.K, 0)}\\%$ だけ動きます。`]], set };
      return {
        q: [`With $Q = ${q}$ and $R = ${R}$, what mean square error remains after each reading once the filter has settled?`, `$Q = ${q}$、$R = ${R}$ のとき、落ち着いたフィルターで、読みの後に残る平均二乗誤差はいくつですか。`],
        a: { type: 'num', v: s.K * R }, hint: ['After a reading the variance is $(1-K)P^-$, which equals $KR$.', '読みの後の分散は $(1-K)P^-$ で、これは $KR$ に等しくなります。'],
        sol: [[`The steady gain is $K = ${f4(s.K)}$, from $P^- = ${f4(s.Pm)}$.`, `$P^- = ${f4(s.Pm)}$ から、落ち着いた利得は $K = ${f4(s.K)}$ です。`], [`The error left is $KR = ${f4(s.K)}\\cdot ${R} = ${f4(s.K * R)}$, against $${R}$ for a single reading.`, `残る誤差は $KR = ${f4(s.K)}\\cdot ${R} = ${f4(s.K * R)}$ で、読み 1 回だけなら $${R}$ です。`]], set };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) { const K = r.pick([0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75, 0.8]), v = K * K / (1 - K); return {
        q: [`You want the filter to settle at the gain $K = ${K}$. What ratio $Q/R$ do you need?`, `フィルターを利得 $K = ${K}$ に落ち着かせたいとします。比 $Q/R$ はいくつにすればよいですか。`],
        a: { type: 'num', v }, hint: ['In the steady state $P^- = KR/(1-K)$, and one step removes $KP^-$ and adds $Q$.', '落ち着いた状態では $P^- = KR/(1-K)$ で、1 回ごとに $KP^-$ が取り除かれ、$Q$ が加わります。'],
        sol: [[`From $K = P^-/(P^-+R)$ follows $P^- = KR/(1-K)$.`, `$K = P^-/(P^-+R)$ から $P^- = KR/(1-K)$ です。`], [`Balance means $Q = KP^-$, so $Q/R = K^2/(1-K) = ${f4(K * K)}/${n(1 - K, 2)} = ${f4(v)}$.`, `つり合いの条件は $Q = KP^-$ なので、$Q/R = K^2/(1-K) = ${f4(K * K)}/${n(1 - K, 2)} = ${f4(v)}$ です。`]] }; }
      if (form === 1) { const q = r.int(1, 5), R = r.int(2, 12), K = r.pick([0.2, 0.25, 0.4, 0.5, 0.6, 0.8]), c = (1 - K) ** 2, v = (c * q + K * K * R) / (1 - c); return {
        q: [`A simple filter always uses the gain $K = ${K}$, with $Q = ${q}$ and $R = ${R}$. What is its mean square error in the long run?`, `ある簡単なフィルターは、$Q = ${q}$、$R = ${R}$ のとき、いつも利得 $K = ${K}$ を使います。長い目で見た平均二乗誤差はいくつですか。`],
        a: { type: 'num', v }, hint: ['One step turns the error $P$ into $(1-K)^2(P+Q) + K^2R$. In the long run it stays the same.', '1 回ごとに誤差 $P$ は $(1-K)^2(P+Q) + K^2R$ に変わります。長い目で見ると、これは変わりません。'],
        sol: [[`Set $P = (1-K)^2(P+Q) + K^2R$ and solve for $P$.`, `$P = (1-K)^2(P+Q) + K^2R$ とおき、$P$ について解きます。`], [`$P = \\dfrac{${f4(c)}\\cdot ${q} + ${f4(K * K)}\\cdot ${R}}{1-${f4(c)}} = ${f4(v)}$.`, `$P = \\dfrac{${f4(c)}\\cdot ${q} + ${f4(K * K)}\\cdot ${R}}{1-${f4(c)}} = ${f4(v)}$ です。`], [`The best gain here would be $${f3(S(q, R).K)}$ with the error $${f3(S(q, R).K * R)}$.`, `この場合の最良の利得は $${f3(S(q, R).K)}$ で、誤差は $${f3(S(q, R).K * R)}$ です。`]] }; }
      const R = r.int(2, 9);
      return {
        q: [`A sensor has $R = ${R}$. Write the steady variance before a reading, $P^-$, as a function of the drift $Q$.`, `センサーの雑音は $R = ${R}$ です。読みの前の落ち着いた分散 $P^-$ を、漂い $Q$ の式で書いてください。`],
        a: { type: 'expr', v: `(Q+sqrt(Q^2+${4 * R}*Q))/2`, vars: ['Q'], lhs: ['$P^-(Q) =$', '$P^-(Q) =$'] }, hint: ['In balance $P^- = \\dfrac{P^-R}{P^-+R} + Q$, a quadratic equation.', 'つり合いの式 $P^- = \\dfrac{P^-R}{P^-+R} + Q$ は二次方程式です。'],
        sol: [[`Multiply out: $(P^-)^2 - QP^- - ${R}Q = 0$.`, `分母を払うと $(P^-)^2 - QP^- - ${R}Q = 0$ です。`], [`The positive root is $P^- = \\tfrac12\\left(Q+\\sqrt{Q^2+${4 * R}Q}\\right)$.`, `正の解は $P^- = \\tfrac12\\left(Q+\\sqrt{Q^2+${4 * R}Q}\\right)$ です。`], [`For slow drift it behaves like $\\sqrt{${R}Q}$: even a tiny drift keeps the filter listening.`, `漂いが遅いときは $\\sqrt{${R}Q}$ のようにふるまいます。わずかな漂いでも、フィルターは読みを聞き続けます。`]] };
    },
  ];
})();
