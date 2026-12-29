'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, frac } = P.util;
  const sum = (a) => a.reduce((s, x) => s + x, 0), mean = (a) => sum(a) / a.length, neg = (x) => (x < 0 ? `(${n(x)})` : n(x)), pow = (v, k) => (k === 1 ? v : `${v}^${k}`), co = (c, s) => (c === 1 ? s : `${n(c)}${s}`);
  const f4 = (x) => n(Math.round(x * 1e4) / 1e4), YN = [['yes', 'はい'], ['no', 'いいえ']];
  // a 2 by 3 table of whole numbers as an inline array; rows x = 0, 1, columns y = 0, 1, 2
  const tab = (A) => `\\begin{array}{c|ccc}&y=0&y=1&y=2\\\\\\hline x=0&${A[0].join('&')}\\\\x=1&${A[1].join('&')}\\end{array}`;

  /* ---------------- 1. joint density ---------------- */
  Q['jd-surface'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const A = [[r.int(1, 6), r.int(1, 6), r.int(1, 6)], [r.int(1, 6), r.int(1, 6), r.int(1, 6)]], N = sum(A.flat()), i = r.int(0, 1), j = r.int(0, 2), R = sum(A[i]);
        return { q: [`Out of $${N}$ days, this table counts how often each pair occurred: $${tab(A)}$. What is $P(Y=${j}\\mid X=${i})$?`, `$${N}$ 日のうち、それぞれの組が何日あったかを数えた表です：$${tab(A)}$。$P(Y=${j}\\mid X=${i})$ はいくらですか。`], a: { type: 'num', v: A[i][j] / R, show: frac(A[i][j], R) }, hint: ['Only one row of the table is still possible.', '起こりうるのは、表の 1 つの行だけです。'],
          sol: [[`The row $x=${i}$ holds $${A[i].join('+')}=${R}$ days.`, `$x=${i}$ の行には $${A[i].join('+')}=${R}$ 日あります。`], [`Of these, $${A[i][j]}$ ${A[i][j] === 1 ? 'has' : 'have'} $y=${j}$, so the probability is $${frac(A[i][j], R)}$. The row has been cut out and divided by its own total.`, `そのうち $y=${j}$ は $${A[i][j]}$ 日なので、確率は $${frac(A[i][j], R)}$ です。行を切り出し、その合計で割ったことになります。`]] };
      }
      if (form === 1) {
        const x = r.step(1, 5.5, 0.5), kk = r.step(0.5, x - 0.5, 0.5);
        return { q: [`Two numbers between $0$ and $6$ are drawn at random. The larger one turns out to be $${x}$. What is the probability that the smaller one is below $${kk}$?`, `$0$ から $6$ までの数をでたらめに 2 つ選びました。大きいほうは $${x}$ でした。小さいほうが $${kk}$ より小さい確率はいくらですか。`], a: { type: 'num', v: kk / x, show: frac(kk * 2, x * 2) }, set: { shape: 1, x }, hint: ['Given the larger number, the smaller one is equally likely to be anywhere below it.', '大きいほうがわかると、小さいほうはそれより下のどこにでも同じ起こりやすさであります。'],
          sol: [[`The cut at $x=${x}$ has the same height all the way from $y=0$ to $y=${x}$, so the conditional density is $1/${x}$.`, `$x=${x}$ での切り口は $y=0$ から $y=${x}$ まで高さが一定なので、条件付き密度は $1/${x}$ です。`], [`The part below $${kk}$ has probability $${kk}/${x} = ${f4(kk / x)}$.`, `$${kk}$ より下の部分の確率は $${kk}/${x} = ${f4(kk / x)}$ です。`]] };
      }
      const a = r.int(1, 4), b = r.int(1, 4), c = r.int(1, 4), k = r.int(1, 3), l = r.int(1, 3), good = r.chance(0.5), A = [[a * k, b * k, c * k], [a * l, b * l, c * l]]; if (!good) A[1][r.int(0, 2)] += r.int(1, 2); const N = sum(A.flat()), ok = A[0][0] * A[1][1] === A[0][1] * A[1][0] && A[0][0] * A[1][2] === A[0][2] * A[1][0];
      return { q: [`The table counts how often each pair occurred in $${N}$ trials: $${tab(A)}$. Taking these shares as the probabilities, are $X$ and $Y$ independent?`, `$${N}$ 回の試行でそれぞれの組が何回起こったかを数えた表です：$${tab(A)}$。この割合をそのまま確率とすると、$X$ と $Y$ は独立ですか。`], a: { type: 'choice', opts: YN, v: ok ? 0 : 1, fixed: true }, hint: ['Is one row a multiple of the other?', '一方の行は、もう一方の行の何倍かになっていますか。'],
        sol: [[`Given $x=0$ the shares are $${A[0].join(':')}$, and given $x=1$ they are $${A[1].join(':')}$.`, `$x=0$ のときの比は $${A[0].join(':')}$、$x=1$ のときの比は $${A[1].join(':')}$ です。`], [ok ? 'The two ratios are the same, so knowing $x$ does not change what to expect for $y$: independent.' : 'The two ratios differ, so knowing $x$ changes the chances for $y$: not independent.', ok ? '2 つの比は等しいので、$x$ を知っても $y$ の見込みは変わりません。独立です。' : '2 つの比は違うので、$x$ を知ると $y$ の確率が変わります。独立ではありません。']] };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const p = r.int(1, 3), q = r.int(1, 3), a = r.int(1, 3), b = r.int(1, 3), I = (a ** (p + 1) / (p + 1)) * (b ** (q + 1) / (q + 1)), num = (p + 1) * (q + 1), den = a ** (p + 1) * b ** (q + 1);
        return { q: [`The density is $f(x,y)=c\\,${pow('x', p)}${pow('y', q)}$ for $0<x<${a}$, $0<y<${b}$ and zero elsewhere. Find $c$.`, `密度は $0<x<${a}$、$0<y<${b}$ で $f(x,y)=c\\,${pow('x', p)}${pow('y', q)}$、それ以外では $0$ です。$c$ を求めてください。`], a: { type: 'num', v: 1 / I, show: frac(num, den) }, hint: ['The volume under the whole surface is one.', '曲面の下の全体積は $1$ です。'],
          sol: [[`The volume is $c\\int_0^{${a}}${pow('x', p)}\\,dx\\int_0^{${b}}${pow('y', q)}\\,dy = c\\cdot${frac(a ** (p + 1), p + 1)}\\cdot${frac(b ** (q + 1), q + 1)}$.`, `体積は $c\\int_0^{${a}}${pow('x', p)}\\,dx\\int_0^{${b}}${pow('y', q)}\\,dy = c\\cdot${frac(a ** (p + 1), p + 1)}\\cdot${frac(b ** (q + 1), q + 1)}$ です。`], [`Setting it to $1$ gives $c = ${frac(num, den)}$. The density is a product of a part with $x$ and a part with $y$, so $X$ and $Y$ are independent.`, `これを $1$ とおくと $c = ${frac(num, den)}$ です。密度は $x$ の部分と $y$ の部分の積なので、$X$ と $Y$ は独立です。`]] };
      }
      if (form === 1) {
        const rho = r.pick([-0.8, -0.6, 0.6, 0.8]), x = r.pick([1, 1.5, 2, 4, 4.5, 5]), m = 3 + rho * (x - 3), s = Math.sqrt(1 - rho * rho);
        return { q: [`For the hill, both means are $3$, both standard deviations are $1$ and $\\rho=${rho}$. You learn that $X=${x}$. What are the mean and the standard deviation of $Y$ now?`, `「山」では平均がどちらも $3$、標準偏差がどちらも $1$ で、$\\rho=${rho}$ です。$X=${x}$ だとわかりました。いまの $Y$ の平均と標準偏差はいくらですか。`], a: { type: 'tuple', v: [m, s], labels: [['mean', '平均'], ['standard deviation', '標準偏差']] }, set: { shape: 0, r: rho, x }, hint: ['For this surface the cut has mean $3+\\rho(x-3)$ and variance $1-\\rho^2$.', 'この曲面の切り口は、平均が $3+\\rho(x-3)$、分散が $1-\\rho^2$ です。'],
          sol: [[`The mean is $3 + ${neg(rho)}\\cdot${neg(x - 3)} = ${n(m)}$.`, `平均は $3 + ${neg(rho)}\\cdot${neg(x - 3)} = ${n(m)}$ です。`], [`The standard deviation is $\\sqrt{1-${Math.abs(rho)}^2} = ${n(s)}$. It is the same for every $x$, and smaller than the $1$ you started with.`, `標準偏差は $\\sqrt{1-${Math.abs(rho)}^2} = ${n(s)}$ です。どの $x$ でも同じで、初めの $1$ より小さくなっています。`]] };
      }
      const a = r.int(2, 6), t = r.int(1, a), w = r.pick([1, 2]), N = 2 * a * a, Y = w === 1 ? 'Y' : '2Y';
      return { q: [`The point $(X,Y)$ is spread evenly over the rectangle $0<x<${a}$, $0<y<${2 * a}$. What is the probability that $${Y}<X$ and $X<${t}$?`, `点 $(X,Y)$ は長方形 $0<x<${a}$、$0<y<${2 * a}$ に一様に散らばります。$${Y}<X$ かつ $X<${t}$ となる確率はいくらですか。`], a: { type: 'num', v: (t * t) / (2 * w * N), show: frac(t * t, 2 * w * N) }, hint: ['With a constant density a probability is an area divided by the whole area.', '密度が一定なら、確率は面積を全体の面積で割ったものです。'],
        sol: [[`The region is a triangle with sides $${t}$ and $${w === 1 ? t : frac(t, 2)}$, so its area is $${frac(t * t, 2 * w)}$.`, `範囲は 2 辺が $${t}$ と $${w === 1 ? t : frac(t, 2)}$ の直角三角形で、面積は $${frac(t * t, 2 * w)}$ です。`], [`The rectangle has area $${N}$, so the probability is $${frac(t * t, 2 * w * N)}$.`, `長方形の面積は $${N}$ なので、確率は $${frac(t * t, 2 * w * N)}$ です。`]] };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const p = r.int(1, 4), q = r.int(1, 4), num = (p + 1) * (q + 1), den = p + q + 2, c = frac(num, den), wantY = r.chance(0.5), v = wantY ? 'y' : 'x', k = wantY ? q : p, o = wantY ? p : q;
        return { q: [`On the unit square $f(x,y)=${c}\\,(${pow('x', p)}+${pow('y', q)})$. Find the density of $${v.toUpperCase()}$ alone, for $0<${v}<1$.`, `単位正方形の上で $f(x,y)=${c}\\,(${pow('x', p)}+${pow('y', q)})$ です。$${v.toUpperCase()}$ だけの密度を $0<${v}<1$ について求めてください。`], a: { type: 'expr', v: `${num}/${den}*(${v}^${k}+1/${o + 1})`, vars: [v], dom: { [v]: [0.05, 0.95] }, lhs: [`$f_${v.toUpperCase()}(${v})=$`, `$f_${v.toUpperCase()}(${v})=$`] }, hint: [`Add up over all values of $${wantY ? 'x' : 'y'}$.`, `$${wantY ? 'x' : 'y'}$ のすべての値について足し合わせます。`],
          sol: [[`Integrate over $${wantY ? 'x' : 'y'}$ from $0$ to $1$ with $${v}$ held fixed: $\\int_0^1 ${pow(wantY ? 'x' : 'y', o)}\\,d${wantY ? 'x' : 'y'} = \\tfrac1${o + 1}$.`, `$${v}$ を固定して $${wantY ? 'x' : 'y'}$ について $0$ から $1$ まで積分します：$\\int_0^1 ${pow(wantY ? 'x' : 'y', o)}\\,d${wantY ? 'x' : 'y'} = \\tfrac1${o + 1}$。`], [`So the density is $${c}\\left(${pow(v, k)}+\\tfrac1${o + 1}\\right)$. The joint density is not a product of two factors, so $X$ and $Y$ are not independent.`, `したがって密度は $${c}\\left(${pow(v, k)}+\\tfrac1${o + 1}\\right)$ です。同時密度は 2 つの因子の積にならないので、$X$ と $Y$ は独立ではありません。`]] };
      }
      if (form === 1) {
        const T = r.pick([30, 60, 90, 120]), w = r.pick([5, 10, 15, 20].filter((x) => x < T / 2 + 1)), u = 1 - w / T, v = 1 - u * u;
        return { q: [`Two friends each arrive at a random moment within the same $${T}$ minutes, independently. Each waits $${w}$ minutes for the other. What is the probability that they meet?`, `2 人の友人が、同じ $${T}$ 分間のうちのでたらめな時刻に、互いに独立に到着します。どちらも相手を $${w}$ 分だけ待ちます。2 人が会える確率はいくらですか。`], a: { type: 'num', v, show: frac(T * T - (T - w) ** 2, T * T) }, hint: ['Draw the pair of arrival times as a point in a square.', '2 人の到着時刻の組を、正方形の中の点として描きます。'],
          sol: [[`They miss each other when the times differ by more than $${w}$. In the square these are two right triangles with sides $${T - w}$.`, `会えないのは、時刻の差が $${w}$ 分を超えるときです。正方形の中では、2 辺が $${T - w}$ の直角三角形 2 つになります。`], [`Together they cover $(${T - w}/${T})^2 = ${f4(u * u)}$ of the square, so the friends meet with probability $${f4(v)}$.`, `合わせて正方形の $(${T - w}/${T})^2 = ${f4(u * u)}$ を占めるので、会える確率は $${f4(v)}$ です。`]] };
      }
      if (form === 2) {
        const x = r.pick([2.6, 2.7, 2.8, 2.9, 3.1, 3.2, 3.3, 3.4]), z = (4.8 * x - 14.4) / 0.72, w = 1 / (1 + Math.exp(-z));
        return { q: [`Two equally large groups are mixed. In both, $X$ is normal with standard deviation $0.6$, with mean $1.8$ in the first and $4.2$ in the second. Someone has $X=${x}$. What is the probability that they belong to the second group? Give three decimals.`, `同じ大きさの 2 つの集団が混ざっています。どちらでも $X$ は標準偏差 $0.6$ の正規分布に従い、平均は第 1 の集団で $1.8$、第 2 の集団で $4.2$ です。ある人は $X=${x}$ でした。この人が第 2 の集団に属する確率を、小数第 3 位まで求めてください。`], a: { type: 'num', v: w, tol: 0.0011 }, set: { shape: 2, x }, hint: ['Compare the heights of the two normal curves at this value.', 'この値での 2 本の正規曲線の高さを比べます。'],
          sol: [[`The two heights are in the ratio $e^{-(${x}-4.2)^2/0.72} : e^{-(${x}-1.8)^2/0.72}$, which is $e^{${f4(z)}} : 1$.`, `2 つの高さの比は $e^{-(${x}-4.2)^2/0.72} : e^{-(${x}-1.8)^2/0.72}$、つまり $e^{${f4(z)}} : 1$ です。`], [`So the probability is $\\dfrac{1}{1+e^{${f4(-z)}}} = ${n(Math.round(w * 1e3) / 1e3)}$. This is the weight of the upper hump of the conditional density.`, `したがって確率は $\\dfrac{1}{1+e^{${f4(-z)}}} = ${n(Math.round(w * 1e3) / 1e3)}$ です。これは条件付き密度の上側の山の重みです。`]] };
      }
      const y = r.step(0.5, 5, 0.5), hi = r.chance(0.5), v = hi ? (6 + y) / 2 : y / 2;
      return { q: hi ? [`Two numbers between $0$ and $6$ are drawn at random. You are told only the smaller one: it is $${y}$. What do you expect the larger one to be, on average?`, `$0$ から $6$ までの数をでたらめに 2 つ選びました。小さいほうだけを教えてもらうと $${y}$ でした。大きいほうは平均していくらだと見込めますか。`] : [`Two numbers between $0$ and $6$ are drawn at random. You are told only the larger one: it is $${y}$. What do you expect the smaller one to be, on average?`, `$0$ から $6$ までの数をでたらめに 2 つ選びました。大きいほうだけを教えてもらうと $${y}$ でした。小さいほうは平均していくらだと見込めますか。`], a: { type: 'num', v }, ...(hi ? {} : { set: { shape: 1, x: y } }), hint: ['Cut the triangle at the known value. The density along the cut is constant.', '三角形をわかった値のところで切ります。切り口の上では密度が一定です。'],
        sol: hi ? [[`Along the line $y=${y}$ the density is constant from $x=${y}$ to $x=6$.`, `直線 $y=${y}$ の上では、$x=${y}$ から $x=6$ まで密度が一定です。`], [`The mean of an even spread is its middle: $(${y}+6)/2 = ${n(v)}$. Without any information the larger number averages $4$.`, `一様な散らばりの平均は真ん中なので $(${y}+6)/2 = ${n(v)}$ です。何も知らなければ、大きいほうの平均は $4$ です。`]] : [[`Along the cut $x=${y}$ the density is constant from $y=0$ to $y=${y}$.`, `切り口 $x=${y}$ の上では、$y=0$ から $y=${y}$ まで密度が一定です。`], [`The mean of an even spread is its middle: $${y}/2 = ${n(v)}$. Without any information the smaller number averages $2$.`, `一様な散らばりの平均は真ん中なので $${y}/2 = ${n(v)}$ です。何も知らなければ、小さいほうの平均は $2$ です。`]] };
    },
  ];

  /* ---------------- 2. covariance ---------------- */
  const four = (r) => { for (;;) { const X = [r.int(0, 8), r.int(0, 8), r.int(0, 8), r.int(0, 8)], Y = [r.int(0, 8), r.int(0, 8), r.int(0, 8), r.int(0, 8)], mx = mean(X), my = mean(Y); if (new Set(X).size > 2 && new Set(Y).size > 2 && Number.isInteger(mx) && Number.isInteger(my)) return { X, Y, mx, my }; } };
  Q['jd-rectangles'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const { X, Y, mx, my } = four(r), A = X.map((x, i) => (x - mx) * (Y[i] - my)), v = mean(A);
        return { q: [`Find the covariance of the four points ${X.map((x, i) => `$(${x},\\,${Y[i]})$`).join(', ')}. Divide by the number of points.`, `4 つの点 ${X.map((x, i) => `$(${x},\\,${Y[i]})$`).join('、')} の共分散を求めてください。点の個数で割ります。`], a: { type: 'num', v, tol: 0.006 }, hint: [`The means are $${mx}$ and $${my}$.`, `平均は $${mx}$ と $${my}$ です。`],
          sol: [[`The means are $${mx}$ and $${my}$. The signed areas are $${A.join('$, $')}$.`, `平均は $${mx}$ と $${my}$ です。符号つきの面積は $${A.join('$、$')}$ です。`], [`They add up to $${sum(A)}$, and a quarter of that is $${n(v)}$.`, `合計は $${sum(A)}$ で、その $4$ 分の $1$ は $${n(v)}$ です。`]] };
      }
      if (form === 1) {
        const cc = r.pick([0.5, 0.6, 0.7, 0.8, 0.9, 1.1, 1.2, 1.3, 1.4, 1.5]), rr = r.nz(-9, 9) / 10, cov = cc * rr;
        return { q: [`For a cloud with both standard deviations $1$ and correlation $${rr}$, every $y$ is multiplied by $${cc}$. What are the new covariance and the new correlation?`, `標準偏差がどちらも $1$、相関係数が $${rr}$ の点の集まりで、すべての $y$ を $${cc}$ 倍します。新しい共分散と相関係数はいくらですか。`], a: { type: 'tuple', v: [cov, rr], labels: [['covariance', '共分散'], ['correlation', '相関係数']], tol: 0.006 }, set: { kind: 0, r: rr, c: cc }, hint: ['Every rectangle is stretched. What happens to the standard deviation of $y$?', 'どの長方形も引き伸ばされます。$y$ の標準偏差はどうなるでしょうか。'],
          sol: [[`At first the covariance is $${rr}\\cdot1\\cdot1$. Every rectangle becomes $${cc}$ times as tall, so the covariance is $${n(cov)}$.`, `初めの共分散は $${rr}\\cdot1\\cdot1$ です。どの長方形も高さが $${cc}$ 倍になるので、共分散は $${n(cov)}$ です。`], [`The standard deviation of $y$ grows by the same factor, so the correlation stays $${rr}$.`, `$y$ の標準偏差も同じ倍率で変わるので、相関係数は $${rr}$ のままです。`]] };
      }
      const mx = r.int(-3, 4), my = r.int(-3, 4), dx = r.nz(-4, 4), dy = r.nz(-4, 4);
      return { q: [`The means are $\\mu_X=${mx}$ and $\\mu_Y=${my}$. What signed area does the point $(${mx + dx},\\,${my + dy})$ contribute?`, `平均は $\\mu_X=${mx}$、$\\mu_Y=${my}$ です。点 $(${mx + dx},\\,${my + dy})$ の長方形の符号つきの面積はいくらですか。`], a: { type: 'int', v: dx * dy }, hint: ['How far is it from each mean, with its sign?', 'それぞれの平均から、符号もつけてどれだけ離れていますか。'],
        sol: [[`The sides are $${mx + dx}-${neg(mx)}=${dx}$ and $${my + dy}-${neg(my)}=${dy}$.`, `辺は $${mx + dx}-${neg(mx)}=${dx}$ と $${my + dy}-${neg(my)}=${dy}$ です。`], [`The product is $${dx * dy}$. It is ${dx * dy > 0 ? 'positive because both values lie on the same side of their means' : 'negative because one value is above its mean and the other below'}.`, `積は $${dx * dy}$ です。${dx * dy > 0 ? '2 つの値が平均の同じ側にあるので正です' : '一方が平均より上、もう一方が下にあるので負です'}。`]] };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const mx = r.int(1, 9), my = r.int(1, 9), sx = r.int(1, 5), sy = r.int(1, 5), rho = r.pick([-0.8, -0.6, -0.5, -0.4, 0.2, 0.4, 0.5, 0.6, 0.8]), cov = rho * sx * sy, E = mx * my + cov;
        return { q: [`$E[X]=${mx}$, $E[Y]=${my}$, $E[XY]=${n(E)}$, $\\sigma_X=${sx}$ and $\\sigma_Y=${sy}$. What is the correlation?`, `$E[X]=${mx}$、$E[Y]=${my}$、$E[XY]=${n(E)}$、$\\sigma_X=${sx}$、$\\sigma_Y=${sy}$ です。相関係数はいくらですか。`], a: { type: 'num', v: rho }, hint: ['Find the covariance first.', 'まず共分散を求めます。'],
          sol: [[`The covariance is $${n(E)}-${mx}\\cdot${my}=${n(cov)}$.`, `共分散は $${n(E)}-${mx}\\cdot${my}=${n(cov)}$ です。`], [`Dividing by $${sx}\\cdot${sy}$ gives $\\rho=${rho}$.`, `$${sx}\\cdot${sy}$ で割ると $\\rho=${rho}$ です。`]] };
      }
      if (form === 1) {
        const a = r.nz(-4, 4), c = r.pick([-4, -3, -2, 2, 3, 4]), b = r.int(-9, 9), d = r.int(-9, 9), cov = r.nz(-5, 6), lin = (k, v, m) => `${k === 1 ? '' : k === -1 ? '-' : k}${v}${m ? (m > 0 ? `+${m}` : m) : ''}`;
        return { q: [`$\\operatorname{Cov}(X,Y)=${cov}$. What is $\\operatorname{Cov}(${lin(a, 'X', b)},\\ ${lin(c, 'Y', d)})$?`, `$\\operatorname{Cov}(X,Y)=${cov}$ です。$\\operatorname{Cov}(${lin(a, 'X', b)},\\ ${lin(c, 'Y', d)})$ はいくらですか。`], a: { type: 'int', v: a * c * cov }, hint: ['Moving a cloud does not change its rectangles. Stretching does.', '点の集まりをずらしても長方形は変わりません。引き伸ばすと変わります。'],
          sol: [['Adding a constant moves the mean along with the points, so it has no effect.', '定数を足すと、点と一緒に平均も動くので影響はありません。'], [`The factors come out: $${neg(a)}\\cdot${neg(c)}\\cdot${neg(cov)}=${a * c * cov}$.`, `倍率は外に出ます：$${neg(a)}\\cdot${neg(c)}\\cdot${neg(cov)}=${a * c * cov}$。`]] };
      }
      const N = 20, w11 = r.int(1, 8), w10 = r.int(1, 6), w01 = r.int(1, N - w11 - w10 - 1), p = (w11 + w10) / N, q = (w11 + w01) / N, cov = w11 / N - p * q;
      return { q: [`On $${N}$ days I noted rain ($X=1$) and a late train ($Y=1$). Both happened on $${w11}$ days, only rain on $${w10}$ and only a late train on $${w01}$. What is the covariance?`, `$${N}$ 日間、雨（$X=1$）と電車の遅れ（$Y=1$）を記録しました。両方あった日が $${w11}$ 日、雨だけの日が $${w10}$ 日、遅れだけの日が $${w01}$ 日です。共分散はいくらですか。`], a: { type: 'num', v: cov, tol: 0.0011 }, hint: ['$XY$ is $1$ only when both are $1$.', '$XY$ が $1$ になるのは、両方が $1$ のときだけです。'],
        sol: [[`$E[XY]=${w11}/${N}=${n(w11 / N)}$, $E[X]=${w11 + w10}/${N}=${n(p)}$ and $E[Y]=${w11 + w01}/${N}=${n(q)}$.`, `$E[XY]=${w11}/${N}=${n(w11 / N)}$、$E[X]=${w11 + w10}/${N}=${n(p)}$、$E[Y]=${w11 + w01}/${N}=${n(q)}$ です。`], [`The covariance is $${n(w11 / N)}-${n(p)}\\cdot${n(q)}=${f4(cov)}$. ${Math.abs(cov) < 1e-9 ? 'Rain and lateness are unrelated here.' : cov > 0 ? 'The two happen together more often than chance alone would give.' : 'The two happen together less often than chance alone would give.'}`, `共分散は $${n(w11 / N)}-${n(p)}\\cdot${n(q)}=${f4(cov)}$ です。${Math.abs(cov) < 1e-9 ? 'ここでは雨と遅れに関係がありません。' : cov > 0 ? '偶然だけの場合よりも、2 つは一緒に起こりやすくなっています。' : '偶然だけの場合よりも、2 つは一緒に起こりにくくなっています。'}`]] };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const a = r.int(-3, 1), k = r.int(3, 5), X = Array.from({ length: k }, (_, i) => a + i), Y = X.map((x) => x * x), m = mean(X), my = mean(Y), mxy = mean(X.map((x, i) => x * Y[i])), v = mxy - m * my;
        return { q: [`$X$ takes the values $${X.join(',\\,')}$ with equal chances, and $Y=X^2$. What is their covariance?`, `$X$ は $${X.join(',\\,')}$ を同じ確率でとり、$Y=X^2$ です。共分散はいくらですか。`], a: { type: 'num', v, tol: 0.006, show: frac(Math.round(v * k * k), k * k) }, ...(Math.abs(v) < 1e-9 ? { set: { kind: 1 } } : {}), hint: ['$XY=X^3$.', '$XY=X^3$ です。'],
          sol: [[`$E[X]=${f4(m)}$, $E[X^2]=${f4(my)}$ and $E[X^3]=${f4(mxy)}$.`, `$E[X]=${f4(m)}$、$E[X^2]=${f4(my)}$、$E[X^3]=${f4(mxy)}$ です。`], [`The covariance is $E[X^3]-E[X]\\,E[X^2]=${f4(v)}$.`, `共分散は $E[X^3]-E[X]\\,E[X^2]=${f4(v)}$ です。`], [Math.abs(v) < 1e-9 ? 'It is zero although $X$ determines $Y$ completely: the values are symmetric about zero.' : '$Y$ depends on $X$ completely, yet the covariance only records how well a straight line would do.', Math.abs(v) < 1e-9 ? '$X$ から $Y$ が完全に決まるのに $0$ です。値が $0$ について対称だからです。' : '$Y$ は $X$ で完全に決まりますが、共分散が記録するのは、直線でどれだけうまく表せるかだけです。']] };
      }
      if (form === 1) {
        const vx = r.int(1, 6), b = r.pick([-2, -1.5, -0.5, 0.5, 1.5, 2, 3]), cov = b * vx, mx = r.int(1, 5), my = r.int(1, 9), a = my - b * mx;
        return { q: [`You want to forecast $Y$ from $X$ by a line $a+bX$ with the smallest mean squared error. $E[X]=${mx}$, $E[Y]=${my}$, $\\operatorname{Var}X=${vx}$ and $\\operatorname{Cov}(X,Y)=${n(cov)}$. Find $a$ and $b$.`, `$X$ から $Y$ を直線 $a+bX$ で予想し、2 乗誤差の平均を最も小さくします。$E[X]=${mx}$、$E[Y]=${my}$、$\\operatorname{Var}X=${vx}$、$\\operatorname{Cov}(X,Y)=${n(cov)}$ です。$a$ と $b$ を求めてください。`], a: { type: 'tuple', v: [a, b], labels: ['$a$', '$b$'] }, hint: ['Measured from the means, the error is $\\operatorname{Var}Y-2b\\operatorname{Cov}+b^2\\operatorname{Var}X$.', '平均から測ると、誤差は $\\operatorname{Var}Y-2b\\operatorname{Cov}+b^2\\operatorname{Var}X$ です。'],
          sol: [['The best line passes through the two means, and its error is $\\operatorname{Var}Y-2b\\operatorname{Cov}(X,Y)+b^2\\operatorname{Var}X$.', '最もよい直線は 2 つの平均を通り、誤差は $\\operatorname{Var}Y-2b\\operatorname{Cov}(X,Y)+b^2\\operatorname{Var}X$ です。'], [`This is smallest at $b=\\operatorname{Cov}/\\operatorname{Var}X=${n(b)}$.`, `これは $b=\\operatorname{Cov}/\\operatorname{Var}X=${n(b)}$ で最小になります。`], [`Then $a=${my}-${neg(b)}\\cdot${mx}=${n(a)}$.`, `したがって $a=${my}-${neg(b)}\\cdot${mx}=${n(a)}$ です。`]] };
      }
      if (form === 2) {
        const pr = [[0.6, 0.8], [0.8, 0.6], [0.8, 0.8], [0.6, 0.6], [0.96, 0.8], [0.8, 0.96], [0.96, 0.6], [0.96, 0.96]], [a, b] = r.pick(pr), s = Math.sqrt((1 - a * a) * (1 - b * b)), lo = r.chance(0.6), v = Math.round((lo ? a * b - s : a * b + s) * 1e10) / 1e10;
        return { q: [`$X$ and $Y$ have correlation $${a}$, and $Y$ and $Z$ have correlation $${b}$. What is the ${lo ? 'smallest' : 'largest'} possible correlation of $X$ and $Z$?`, `$X$ と $Y$ の相関係数は $${a}$、$Y$ と $Z$ の相関係数は $${b}$ です。$X$ と $Z$ の相関係数がとりうる最も${lo ? '小さい' : '大きい'}値はいくらですか。`], a: { type: 'num', v, tol: 0.002 }, hint: ['A correlation is the cosine of an angle between two arrows.', '相関係数は、2 本の矢印のなす角のコサインです。'],
          sol: [['Think of each centered variable as an arrow whose length is its standard deviation. The correlation is the cosine of the angle between two arrows.', '平均を引いたそれぞれの変数を、長さが標準偏差の矢印と考えます。相関係数は 2 本の矢印のなす角のコサインです。'], [`The ${lo ? 'widest' : 'narrowest'} angle between $X$ and $Z$ is the ${lo ? 'sum' : 'difference'} of the two angles, so the correlation is $${a}\\cdot${b}${lo ? '-' : '+'}\\sqrt{(1-${a}^2)(1-${b}^2)}=${f4(v)}$.`, `$X$ と $Z$ のなす角が最も${lo ? '大きい' : '小さい'}のは 2 つの角の${lo ? '和' : '差'}のときなので、相関係数は $${a}\\cdot${b}${lo ? '-' : '+'}\\sqrt{(1-${a}^2)(1-${b}^2)}=${f4(v)}$ です。`], ...(lo ? [[v > 1e-9 ? 'Here both correlations are strong enough to force a positive one between $X$ and $Z$.' : Math.abs(v) < 1e-9 ? 'So $X$ and $Z$ can be uncorrelated although both go along closely with $Y$.' : 'So $X$ and $Z$ can even be negatively correlated, although both go along with $Y$.', v > 1e-9 ? 'ここではどちらの相関も強いので、$X$ と $Z$ の相関は必ず正になります。' : Math.abs(v) < 1e-9 ? 'どちらも $Y$ とよく連動しているのに、$X$ と $Z$ に相関がないこともありえます。' : 'どちらも $Y$ と連動しているのに、$X$ と $Z$ の相関が負になることさえあります。']] : [])] };
      }
      const X = r.pick([[0, 1, 2, 5], [1, 2, 3, 6], [0, 2, 3, 7], [-1, 0, 2, 7]]), Y3 = [r.int(0, 6), r.int(0, 6), r.int(0, 6)], m = mean(X), v = -sum(Y3.map((y, i) => (X[i] - m) * y)) / (X[3] - m);
      return { q: [`The points $(${X[0]},\\,${Y3[0]})$, $(${X[1]},\\,${Y3[1]})$, $(${X[2]},\\,${Y3[2]})$ and $(${X[3]},\\,t)$ have covariance zero. What is $t$?`, `4 つの点 $(${X[0]},\\,${Y3[0]})$、$(${X[1]},\\,${Y3[1]})$、$(${X[2]},\\,${Y3[2]})$、$(${X[3]},\\,t)$ の共分散は $0$ です。$t$ はいくらですか。`], a: { type: 'num', v, tol: 0.006 }, hint: ['$\\sum(x_i-\\bar x)\\,y_i=0$ is enough, because the mean of $y$ drops out.', '$y$ の平均は消えるので、$\\sum(x_i-\\bar x)\\,y_i=0$ だけで十分です。'],
        sol: [[`The mean of the $x$ values is $${n(m)}$, and the distances from it are $${X.map((x) => n(x - m)).join('$, $')}$.`, `$x$ の平均は $${n(m)}$ で、そこからの差は $${X.map((x) => n(x - m)).join('$、$')}$ です。`], [`They add up to zero, so $\\bar y$ drops out and $${Y3.map((y, i) => `${neg(X[i] - m)}\\cdot${y}`).join('+')}+${n(X[3] - m)}\\,t=0$.`, `差の合計は $0$ なので $\\bar y$ は消え、$${Y3.map((y, i) => `${neg(X[i] - m)}\\cdot${y}`).join('+')}+${n(X[3] - m)}\\,t=0$ となります。`], [`This gives $t=${f4(v)}$. One point far to the side is enough to cancel all the others.`, `よって $t=${f4(v)}$ です。横に遠く離れた 1 点だけで、ほかのすべてを打ち消せます。`]] };
    },
  ];

  /* ---------------- 3. conditional expectation ---------------- */
  Q['jd-dice'] = [
    (r) => {
      const form = r.int(0, 2), x = r.int(1, 6);
      if (form === 0) return { q: [`You roll two dice and see that the first one shows $${x}$. What is the expected total?`, `2 つのサイコロを振り、1 つ目が $${x}$ だと見えました。目の和の期待値はいくらですか。`], a: { type: 'num', v: x + 3.5 }, set: { y: 0, g: 0, x, t: 1 }, hint: ['Only the second die is still uncertain.', 'まだ不確かなのは 2 つ目だけです。'], sol: [['The second die still averages $3.5$.', '2 つ目の平均は $3.5$ のままです。'], [`So the expected total is $${x}+3.5=${n(x + 3.5)}$, instead of $7$ before you looked.`, `したがって和の期待値は $${x}+3.5=${n(x + 3.5)}$ です。見る前は $7$ でした。`]] };
      if (form === 1) { const L = [1, 2, 3, 4, 5, 6].map((j) => Math.max(x, j)), v = mean(L); return { q: [`You roll two dice and see that the first one shows $${x}$. What is the expected value of the larger of the two?`, `2 つのサイコロを振り、1 つ目が $${x}$ だと見えました。大きいほうの目の期待値はいくらですか。`], a: { type: 'num', v, show: frac(sum(L), 6) }, set: { y: 1, g: 0, x, t: 1 }, hint: ['Go through the six rolls of the second die.', '2 つ目のサイコロの 6 通りの目を順に見ます。'], sol: [[`For the second die from $1$ to $6$, the larger one is $${L.join(',\\,')}$.`, `2 つ目が $1$ から $6$ のとき、大きいほうは順に $${L.join(',\\,')}$ です。`], [`Their average is $${sum(L)}/6=${f4(v)}$.`, `平均は $${sum(L)}/6=${f4(v)}$ です。`]] }; }
      const a = r.int(2, 9), b = r.int(2, 9) + 9, p = r.pick([0.2, 0.25, 0.3, 0.4, 0.6, 0.7, 0.75, 0.8]), v = p * a + (1 - p) * b;
      return { q: [`My ride takes $${a}$ minutes on average when the light is green, which has probability $${p}$, and $${b}$ minutes on average otherwise. What is the average over all days?`, `信号が青なら平均 $${a}$ 分、そうでなければ平均 $${b}$ 分で着きます。青の確率は $${p}$ です。すべての日を通した平均は何分ですか。`], a: { type: 'num', v, unit: ['minutes', '分'] }, hint: ['Weight each average with its probability.', 'それぞれの平均に確率の重みをつけます。'], sol: [[`$${p}\\cdot${a}+${n(1 - p)}\\cdot${b}=${n(v)}$ minutes.`, `$${p}\\cdot${a}+${n(1 - p)}\\cdot${b}=${n(v)}$ 分です。`], [`It is not the plain middle $${n((a + b) / 2)}$, because the two cases are not equally likely.`, `2 つの場合は同じ確率ではないので、単純な真ん中の $${n((a + b) / 2)}$ にはなりません。`]] };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const p = r.pick([0.2, 0.25, 0.4, 0.5, 0.6, 0.75]), a = r.int(2, 12), b = a + r.nz(2, 8), s = r.int(1, 4), t = r.int(1, 4), w = p * s * s + (1 - p) * t * t, m = p * a + (1 - p) * b, bt = p * (1 - p) * (b - a) ** 2;
        return { q: [`A share $${p}$ of the parcels comes from depot A, with mean weight $${a}$ and standard deviation $${s}$. The rest comes from depot B, with mean $${b}$ and standard deviation $${t}$. What is the variance of the weight of a parcel picked at random?`, `荷物のうち割合 $${p}$ は A の倉庫から来て、重さの平均は $${a}$、標準偏差は $${s}$ です。残りは B の倉庫から来て、平均は $${b}$、標準偏差は $${t}$ です。でたらめに選んだ荷物の重さの分散はいくらですか。`], a: { type: 'num', v: w + bt }, hint: ['Add the variance inside the groups and the variance of the two means.', 'グループの中の分散と、2 つの平均の分散を足します。'],
          sol: [[`Inside the groups: $${p}\\cdot${s * s}+${n(1 - p)}\\cdot${t * t}=${n(w)}$.`, `グループの中：$${p}\\cdot${s * s}+${n(1 - p)}\\cdot${t * t}=${n(w)}$。`], [`The overall mean is $${n(m)}$, so the group means contribute $${p}\\,(${a}-${n(m)})^2+${n(1 - p)}\\,(${b}-${n(m)})^2=${n(bt)}$.`, `全体の平均は $${n(m)}$ なので、グループの平均の分散は $${p}\\,(${a}-${n(m)})^2+${n(1 - p)}\\,(${b}-${n(m)})^2=${n(bt)}$ です。`], [`Together $${n(w + bt)}$.`, `合わせて $${n(w + bt)}$ です。`]] };
      }
      if (form === 1) {
        const m = r.int(1, 5), L = [m]; for (let k = m + 1; k <= 6; k++) L.push(k, k); const v = mean(L), S = sum(L);
        return { q: [`Two dice are rolled and you are told that the smaller number is $${m}$. What is the expected value of the larger number? A double counts as both.`, `2 つのサイコロを振り、小さいほうの目が $${m}$ だと教えてもらいました。大きいほうの目の期待値はいくらですか。ぞろ目のときは、どちらも同じ数とします。`], a: { type: 'num', v, show: frac(S, L.length) }, set: { y: 1, g: 2, x: m, t: 1 }, hint: ['List the rolls whose smaller number is this one. How many are there?', '小さいほうがこの数になる目の出方を書き出します。何通りありますか。'],
          sol: [[`There are $${L.length}$ such rolls: the double, and two rolls for each larger number from $${m + 1}$ to $6$.`.replace('from $6$ to $6$', '$6$'), `そのような出方は $${L.length}$ 通りです。ぞろ目が 1 通りと、$${m + 1}$${m < 5 ? ' から $6$ まで' : ''}の大きいほうの数それぞれに 2 通りずつあります。`], [`The larger numbers add up to $${m}+2\\,(${Array.from({ length: 6 - m }, (_, i) => m + 1 + i).join('+')})=${S}$, so the mean is $${S}/${L.length}=${f4(v)}$.`, `大きいほうの数の合計は $${m}+2\\,(${Array.from({ length: 6 - m }, (_, i) => m + 1 + i).join('+')})=${S}$ なので、平均は $${S}/${L.length}=${f4(v)}$ です。`]] };
      }
      const N = r.int(4, 40), c = r.int(3, 15);
      return { q: [`On an average day $${N}$ people come to a stall, and each spends $${c}$ on average, whatever the number of visitors. What are the expected takings for a day?`, `ある屋台には 1 日に平均 $${N}$ 人が来て、来る人数に関係なく 1 人あたり平均 $${c}$ を使います。1 日の売り上げの期待値はいくらですか。`], a: { type: 'num', v: N * c }, hint: ['First suppose you know the number of people.', 'まず人数がわかっているとします。'], sol: [[`If exactly $k$ people come, the expected takings are $${c}k$.`, `ちょうど $k$ 人来たときの売り上げの期待値は $${c}k$ です。`], [`Now average over the number of people: $${c}\\,E[N]=${c}\\cdot${N}=${N * c}$.`, `次に人数について平均します：$${c}\\,E[N]=${c}\\cdot${N}=${N * c}$。`]] };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const a = r.int(1, 6), b = r.int(1, 8), c = r.int(1, 8);
        return { q: [`A mouse stands before three doors and picks one at random. The first leads outside after $${a}$ minutes. The second leads back to the start after $${b}$ minutes, the third after $${c}$. Each time it is back, it picks at random again. How long does it take on average to get out?`, `ネズミが 3 つの扉の前にいて、でたらめに 1 つ選びます。1 つ目は $${a}$ 分で外へ出られます。2 つ目は $${b}$ 分後、3 つ目は $${c}$ 分後に元の場所へ戻ります。戻るたびに、またでたらめに選びます。外へ出るまで平均何分かかりますか。`], a: { type: 'num', v: a + b + c, unit: ['minutes', '分'] }, hint: ['Let $E$ be the answer. After coming back, the mouse is exactly where it began.', '答えを $E$ とします。戻ってきたネズミは、初めとまったく同じ状況にいます。'],
          sol: [[`Condition on the first door: $E=\\tfrac13\\cdot${a}+\\tfrac13(${b}+E)+\\tfrac13(${c}+E)$.`, `最初の扉で場合を分けます：$E=\\tfrac13\\cdot${a}+\\tfrac13(${b}+E)+\\tfrac13(${c}+E)$。`], [`So $\\tfrac13E=\\tfrac{${a + b + c}}3$, which gives $E=${a + b + c}$ minutes. No infinite sum was needed.`, `したがって $\\tfrac13E=\\tfrac{${a + b + c}}3$、つまり $E=${a + b + c}$ 分です。無限に続く和は要りません。`]] };
      }
      if (form === 1) {
        const N = r.int(4, 30), vN = r.int(1, 9), m = r.int(2, 9), s = r.int(1, 4), v = N * s * s + vN * m * m;
        return { q: [`The number of customers in an hour has mean $${N}$ and variance $${vN}$. Each spends an amount with mean $${m}$ and standard deviation $${s}$, independently of the others and of their number. What is the variance of the takings?`, `1 時間の客の数は平均 $${N}$、分散 $${vN}$ です。1 人が使う金額は平均 $${m}$、標準偏差 $${s}$ で、ほかの客とも客の数とも独立です。売り上げの分散はいくらですか。`], a: { type: 'num', v }, hint: ['Condition on the number of customers and use the variance in two parts.', '客の数がわかったとして、2 つに分けた分散の式を使います。'],
          sol: [[`Given $k$ customers, the mean is $${m}k$ and the variance is $${co(s * s, 'k')}$.`, `客が $k$ 人とわかっているとき、平均は $${m}k$、分散は $${co(s * s, 'k')}$ です。`], [`The average of the variances is $${s * s}\\cdot${N}=${s * s * N}$. The variance of the means is $${m}^2\\cdot${vN}=${m * m * vN}$.`, `分散の平均は $${s * s}\\cdot${N}=${s * s * N}$、平均の分散は $${m}^2\\cdot${vN}=${m * m * vN}$ です。`], [`Together $${v}$. The uncertain number of customers accounts for ${n(Math.round((100 * m * m * vN) / v))} percent of it.`, `合わせて $${v}$ です。そのうち約 ${n(Math.round((100 * m * m * vN) / v))} パーセントは、客の数が不確かなことから来ています。`]] };
      }
      if (form === 2) {
        const d = r.pick([4, 6, 8, 10, 12, 20]);
        return { q: [`Two dice with $${d}$ faces each are rolled and the first shows $x$. Write the expected value of the larger number as a formula in $x$.`, `面が $${d}$ 個のサイコロを 2 つ振ると、1 つ目は $x$ でした。大きいほうの目の期待値を $x$ の式で書いてください。`], a: { type: 'expr', v: `(x^2-x+${d * (d + 1)})/${2 * d}`, vars: ['x'], dom: { x: [1, d] }, lhs: ['$E=$', '$E=$'] }, hint: [`For how many of the $${d}$ rolls of the second die is the larger number $x$ itself?`, `2 つ目の $${d}$ 通りの目のうち、大きいほうが $x$ そのものになるのは何通りですか。`],
          sol: [[`In $x$ of the $${d}$ cases the larger number is $x$. The others contribute $(x+1)+\\dots+${d}=\\tfrac{${d * (d + 1)}}2-\\tfrac{x(x+1)}2$.`, `$${d}$ 通りのうち $x$ 通りでは、大きいほうは $x$ です。残りの合計は $(x+1)+\\dots+${d}=\\tfrac{${d * (d + 1)}}2-\\tfrac{x(x+1)}2$ です。`], [`So $E=\\tfrac1{${d}}\\left(x^2+\\tfrac{${d * (d + 1)}-x(x+1)}2\\right)=\\dfrac{x^2-x+${d * (d + 1)}}{${2 * d}}$. At $x=${d}$ it gives $${d}$, as it must.`, `したがって $E=\\tfrac1{${d}}\\left(x^2+\\tfrac{${d * (d + 1)}-x(x+1)}2\\right)=\\dfrac{x^2-x+${d * (d + 1)}}{${2 * d}}$ です。$x=${d}$ では当然 $${d}$ になります。`]] };
      }
      const L = r.pick([6, 8, 10, 12, 20, 24, 30]), k = r.int(2, 3), v = L / 2 ** k;
      return { q: [`A stick of length $${L}$ is broken at a random point and I keep the left piece. I break that piece at a random point and keep the left part, ${k === 2 ? 'and stop' : 'and do this once more'}. What is the expected length of what I hold after ${k} breaks?`, `長さ $${L}$ の棒をでたらめな点で折り、左側を残します。残った棒をまたでたらめな点で折り、左側を残します。${k === 2 ? '' : 'これをもう 1 回くり返します。'}${k} 回折った後に残る長さの期待値はいくらですか。`], a: { type: 'num', v }, hint: ['Given the length before a break, what is the expected length after it?', '折る前の長さがわかっているとき、折った後の長さの期待値はいくらですか。'],
        sol: [['If the piece has length $\\ell$ before a break, the part I keep has expected length $\\ell/2$.', '折る前の長さが $\\ell$ なら、残す部分の長さの期待値は $\\ell/2$ です。'], [`Averaging in stages, every break halves the expected length: $${L}/2^${k}=${n(v)}$.`, `段階を分けて平均すると、折るたびに期待値は半分になります：$${L}/2^${k}=${n(v)}$。`]] };
    },
  ];
})();
