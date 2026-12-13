'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};

  /* ---------- shared mathematics (independent of the topic module) ---------- */
  const num = (x, d = 3) => { const a = Number(x.toFixed(d)); return String(Object.is(a, -0) || a === 0 ? 0 : a); };
  const r2 = (x) => Math.round(x * 100) / 100;
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const fracTex = (p, q) => { const g = gcd(p, q); p /= g; q /= g; return q === 1 ? String(p) : `\\tfrac{${p}}{${q}}`; };
  const vecTex = (v) => `(${v.join(',\\ ')})`;
  const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
  const len = (v) => Math.sqrt(dot(v, v));
  // integer vectors whose Euclidean length is an integer
  const QUAD = [[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [2, 10, 11, 15], [6, 6, 7, 11], [3, 4, 12, 13]];
  const signed = (r, v) => v.map((x) => x * r.sign());
  const quadVec = (r) => { const q = r.pick(QUAD); return { v: signed(r, r.shuffle(q.slice(0, 3))), n: q[3] }; };
  const pmean = (xs, p) => (p === 0 ? Math.exp(xs.reduce((s, x) => s + Math.log(x), 0) / xs.length) : (xs.reduce((s, x) => s + x ** p, 0) / xs.length) ** (1 / p));
  const X5 = (r, lo = 0.2, hi = 3.2) => r.step(lo, hi, 0.05);
  const W3 = [[0.5, 0.3, 0.2], [0.2, 0.5, 0.3], [0.25, 0.25, 0.5], [0.4, 0.4, 0.2], [0.6, 0.2, 0.2], [0.1, 0.3, 0.6]];
  const setJ = (fn, xs, ws) => ({ fn, x1: xs[0], x2: xs[1], x3: xs[2], w1: ws[0], w2: ws[1], w3: ws[2] });

  /* ---------------- ineq-jensen ---------------- */
  // [f, interval, kind, f'' as TeX, extra words (en, ja)]
  const CLASS = [
    ['e^{2x}', '\\mathbb R', 0, "4e^{2x}>0", '', ''],
    ['\\ln x', '(0,\\infty)', 1, "-1/x^2<0", '', ''],
    ['x^3', '\\mathbb R', 2, '6x', ', which changes sign at $0$', '。$0$ で符号が変わります'],
    ['x^3', '(0,\\infty)', 0, '6x>0', '', ''],
    ['1/x', '(0,\\infty)', 0, '2/x^3>0', '', ''],
    ['\\sqrt x', '(0,\\infty)', 1, '-\\tfrac14x^{-3/2}<0', '', ''],
    ['\\sin x', '(0,\\pi)', 1, '-\\sin x<0', '', ''],
    ['\\sin x', '(0,2\\pi)', 2, '-\\sin x', ', which changes sign at $\\pi$', '。$\\pi$ で符号が変わります'],
    ['x\\ln x', '(0,\\infty)', 0, '1/x>0', '', ''],
    ['-x^2+5x', '\\mathbb R', 1, '-2<0', '', ''],
    ['x^4', '\\mathbb R', 0, '12x^2\\ge0', ', which vanishes only at $x=0$', '。0 になるのは $x=0$ だけです'],
    ['\\arctan x', '\\mathbb R', 2, '-2x/(1+x^2)^2', ', which changes sign at $0$', '。$0$ で符号が変わります'],
  ];
  const KIND = [['Convex', '凸'], ['Concave', '凹'], ['Neither', 'どちらでもない']];
  Q['ineq-jensen'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const xs = [X5(r, 0.2, 1.2), X5(r, 1.3, 2.2), X5(r, 2.3, 3.2)], ws = r.pick(W3), xb = dot(xs, ws);
        return {
          q: [`Three points $x_1=${xs[0]}$, $x_2=${xs[1]}$, $x_3=${xs[2]}$ carry weights $w=(${ws.join(',\\ ')})$. What is the weighted mean $\\bar x=\\sum w_ix_i$?`, `3 点 $x_1=${xs[0]}$、$x_2=${xs[1]}$、$x_3=${xs[2]}$ に重み $w=(${ws.join(',\\ ')})$ がついています。重みつき平均 $\\bar x=\\sum w_ix_i$ はいくつですか。`],
          a: { type: 'num', v: xb, tol: 0.002 },
          hint: ['Multiply each point by its weight and add; the weights already sum to 1.', '各点に重みを掛けて足します。重みの和はすでに 1 です。'],
          sol: [[`$\\bar x=${ws[0]}\\cdot${xs[0]}+${ws[1]}\\cdot${xs[1]}+${ws[2]}\\cdot${xs[2]}=${num(xb, 4)}$.`, `$\\bar x=${ws[0]}\\cdot${xs[0]}+${ws[1]}\\cdot${xs[1]}+${ws[2]}\\cdot${xs[2]}=${num(xb, 4)}$ です。`], ['This is the $x$-coordinate of the gold point: the weighted mean of the points of the graph sits directly above or below $\\bar x$.', 'これは金色の点の $x$ 座標です。グラフ上の点の重みつき平均は、$\\bar x$ の真上か真下にあります。']],
          set: setJ(0, xs, ws),
        };
      }
      if (form === 1) {
        const [fx, dom, k, why, exEN, exJA] = r.pick(CLASS);
        return {
          q: [`Is $f(x)=${fx}$ convex, concave, or neither on $${dom}$?`, `$f(x)=${fx}$ は $${dom}$ 上で凸ですか、凹ですか、それともどちらでもありませんか。`],
          a: { type: 'choice', opts: KIND, v: k, fixed: true },
          hint: ['Look at the sign of $f\'\'$ on the whole interval.', '区間全体での $f\'\'$ の符号を見ます。'],
          sol: [[`On $${dom}$, $f''(x)=${why}$${exEN}.`, `$${dom}$ 上で $f''(x)=${why}$ です${exJA ? exJA : ''}。`.replace('。。', '。').replace('です。$', 'です。$')], [k === 0 ? 'A twice differentiable function with $f\'\'\\ge0$ on an interval is convex there: its chords lie above its graph, and Jensen\'s inequality $f(\\bar x)\\le\\sum w_if(x_i)$ holds.' : k === 1 ? 'With $f\'\'\\le0$ the function is concave: chords lie below the graph and Jensen\'s inequality reverses.' : 'Where $f\'\'$ changes sign the graph has an inflection point, so some chords lie above it and some below: Jensen\'s inequality fails in both directions.', k === 0 ? '区間で $f\'\'\\ge0$ となる 2 回微分可能な関数は凸です。弦はグラフの上にあり、イェンセンの不等式 $f(\\bar x)\\le\\sum w_if(x_i)$ が成り立ちます。' : k === 1 ? '$f\'\'\\le0$ なので凹関数です。弦はグラフの下にあり、イェンセンの不等式は逆向きになります。' : '$f\'\'$ の符号が変わる点は変曲点なので、グラフの上にある弦も下にある弦もあり、イェンセンの不等式はどちら向きにも成り立ちません。']],
        };
      }
      const pick = r.pick([[1, 'e^x', 0], [2, '-\\ln x', 0], [3, '\\sqrt x', 1], [0, 'x^2', 0]]);
      const a = X5(r, 0.2, 1.4), b = X5(r, 1.8, 3.2);
      const opts = [[`$f\\bigl(\\tfrac{a+b}2\\bigr)\\le\\tfrac{f(a)+f(b)}2$`, `$f\\bigl(\\tfrac{a+b}2\\bigr)\\le\\tfrac{f(a)+f(b)}2$`], [`$f\\bigl(\\tfrac{a+b}2\\bigr)\\ge\\tfrac{f(a)+f(b)}2$`, `$f\\bigl(\\tfrac{a+b}2\\bigr)\\ge\\tfrac{f(a)+f(b)}2$`], ['It depends on $a$ and $b$', '$a$ と $b$ による']];
      return {
        q: [`For $f(x)=${pick[1]}$ and $a=${a}$, $b=${b}$, which is true?`, `$f(x)=${pick[1]}$、$a=${a}$、$b=${b}$ のとき、正しいのはどれですか。`],
        a: { type: 'choice', opts, v: pick[2], fixed: true },
        hint: ['Decide whether $f$ is convex or concave, then compare the chord with the graph at the midpoint.', '$f$ が凸か凹かを決め、中点で弦とグラフを比べます。'],
        sol: [[pick[2] === 0 ? `$f''>0$, so $f$ is convex and the chord from $(a,f(a))$ to $(b,f(b))$ lies above the graph.` : '$f\'\'=-\\tfrac14x^{-3/2}<0$, so $f$ is concave and the chord lies below the graph.', pick[2] === 0 ? '$f\'\'>0$ なので $f$ は凸で、$(a,f(a))$ から $(b,f(b))$ への弦はグラフの上にあります。' : '$f\'\'=-\\tfrac14x^{-3/2}<0$ なので $f$ は凹で、弦はグラフの下にあります。'], ['The midpoint of the chord has height $\\tfrac{f(a)+f(b)}2$ and the graph at $\\tfrac{a+b}2$ has height $f\\bigl(\\tfrac{a+b}2\\bigr)$: this is Jensen with weights $\\tfrac12,\\tfrac12$, and it holds for every $a,b$, not just these.', '弦の中点の高さは $\\tfrac{f(a)+f(b)}2$、$\\tfrac{a+b}2$ でのグラフの高さは $f\\bigl(\\tfrac{a+b}2\\bigr)$ です。これは重み $\\tfrac12,\\tfrac12$ のイェンセンの不等式で、この $a,b$ に限らずすべての $a,b$ で成り立ちます。']],
        set: setJ(pick[0], [a, b, b], [0.5, 0.5, 0]),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const xs = [X5(r, 0.2, 1.2), X5(r, 1.3, 2.2), X5(r, 2.3, 3.2)], ws = r.pick(W3), xb = dot(xs, ws);
        const m2 = dot(ws, xs.map((x) => x * x)), gap = m2 - xb * xb;
        return {
          q: [`For $f(x)=x^2$, points $x=(${xs.join(',\\ ')})$ and weights $w=(${ws.join(',\\ ')})$, compute the Jensen gap $\\sum w_if(x_i)-f(\\bar x)$.`, `$f(x)=x^2$、点 $x=(${xs.join(',\\ ')})$、重み $w=(${ws.join(',\\ ')})$ について、イェンセンの差 $\\sum w_if(x_i)-f(\\bar x)$ を求めてください。`],
          a: { type: 'num', v: gap, tol: 0.002 },
          hint: ['Compute $\\bar x$ first, then the weighted mean of the squares; or compute the weighted variance directly.', 'まず $\\bar x$ を、次に 2 乗の重みつき平均を求めます。重みつき分散を直接計算しても構いません。'],
          sol: [[`$\\bar x=${num(xb, 4)}$, so $f(\\bar x)=${num(xb * xb, 4)}$.`, `$\\bar x=${num(xb, 4)}$ なので $f(\\bar x)=${num(xb * xb, 4)}$ です。`], [`$\\sum w_ix_i^2=${num(m2, 4)}$, so the gap is $${num(m2, 4)}-${num(xb * xb, 4)}=${num(gap, 4)}$.`, `$\\sum w_ix_i^2=${num(m2, 4)}$ なので、差は $${num(m2, 4)}-${num(xb * xb, 4)}=${num(gap, 4)}$ です。`], ['For $x^2$ the gap is exactly the weighted variance $\\sum w_i(x_i-\\bar x)^2$, which is why it is never negative and vanishes only when all the weighted points coincide.', '$x^2$ では差はちょうど重みつき分散 $\\sum w_i(x_i-\\bar x)^2$ です。だから決して負にならず、重みのある点がすべて一致するときに限り 0 になります。']],
          set: setJ(0, xs, ws),
        };
      }
      if (form === 1) {
        const a = X5(r, 0.2, 1.5), b = X5(r, 1.8, 3.2), m = (Math.exp(a) + Math.exp(b)) / 2, c = Math.exp((a + b) / 2), gap = m - c;
        return {
          q: [`For $f(x)=e^x$ with equal weights on $a=${a}$ and $b=${b}$, compute $\\tfrac{f(a)+f(b)}2-f\\bigl(\\tfrac{a+b}2\\bigr)$ to three decimal places.`, `$f(x)=e^x$ で $a=${a}$、$b=${b}$ に等しい重みをおくとき、$\\tfrac{f(a)+f(b)}2-f\\bigl(\\tfrac{a+b}2\\bigr)$ を小数第 3 位まで求めてください。`],
          a: { type: 'num', v: gap, tol: 0.002 },
          hint: ['Note that $\\tfrac{e^a+e^b}2-e^{(a+b)/2}=\\tfrac12\\bigl(e^{a/2}-e^{b/2}\\bigr)^2$.', '$\\tfrac{e^a+e^b}2-e^{(a+b)/2}=\\tfrac12\\bigl(e^{a/2}-e^{b/2}\\bigr)^2$ に注意します。'],
          sol: [[`$\\tfrac{e^{${a}}+e^{${b}}}2=${num(m, 4)}$ and $e^{${num((a + b) / 2, 3)}}=${num(c, 4)}$.`, `$\\tfrac{e^{${a}}+e^{${b}}}2=${num(m, 4)}$、$e^{${num((a + b) / 2, 3)}}=${num(c, 4)}$ です。`], [`The gap is $${num(gap, 4)}=\\tfrac12\\bigl(e^{${num(a / 2, 3)}}-e^{${num(b / 2, 3)}}\\bigr)^2$: the chord's midpoint sits that far above the graph.`, `差は $${num(gap, 4)}=\\tfrac12\\bigl(e^{${num(a / 2, 3)}}-e^{${num(b / 2, 3)}}\\bigr)^2$ です。弦の中点はグラフよりこれだけ上にあります。`]],
          set: setJ(1, [a, b, b], [0.5, 0.5, 0]),
        };
      }
      const [a, b] = r.pick([[0.5, 1], [0.5, 1.5], [0.5, 2], [0.5, 3], [1, 2], [1, 3], [1.5, 3], [0.4, 1.6], [0.8, 3.2], [0.2, 1.8], [0.25, 2.25]]), gap = Math.log((a + b) / 2 / Math.sqrt(a * b));
      return {
        q: [`For $f(x)=-\\ln x$ with equal weights on $a=${a}$ and $b=${b}$, compute the Jensen gap $\\tfrac{f(a)+f(b)}2-f\\bigl(\\tfrac{a+b}2\\bigr)$ to three decimal places.`, `$f(x)=-\\ln x$ で $a=${a}$、$b=${b}$ に等しい重みをおくとき、イェンセンの差 $\\tfrac{f(a)+f(b)}2-f\\bigl(\\tfrac{a+b}2\\bigr)$ を小数第 3 位まで求めてください。`],
        a: { type: 'num', v: gap, tol: 0.002 },
        hint: ['Combine the logarithms: the gap is $\\ln\\frac{(a+b)/2}{\\sqrt{ab}}$.', '対数をまとめると、差は $\\ln\\frac{(a+b)/2}{\\sqrt{ab}}$ になります。'],
        sol: [[`$-\\tfrac{\\ln a+\\ln b}2+\\ln\\tfrac{a+b}2=\\ln\\frac{(a+b)/2}{\\sqrt{ab}}=\\ln\\frac{${num((a + b) / 2, 3)}}{${num(Math.sqrt(a * b), 4)}}$.`, `$-\\tfrac{\\ln a+\\ln b}2+\\ln\\tfrac{a+b}2=\\ln\\frac{(a+b)/2}{\\sqrt{ab}}=\\ln\\frac{${num((a + b) / 2, 3)}}{${num(Math.sqrt(a * b), 4)}}$ です。`], [`That is $${num(gap, 4)}$. Since the gap is $\\ge0$, the arithmetic mean is at least the geometric mean: Jensen for $-\\ln$ is the AM–GM inequality.`, `これは $${num(gap, 4)}$ です。差が $0$ 以上なので相加平均は相乗平均以上です。$-\\ln$ に対するイェンセンの不等式は相加相乗平均の不等式そのものです。`]],
        set: setJ(2, [a, b, b], [0.5, 0.5, 0]),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.pick([0.5, 1, 1.2]), d = r.pick([1, 1.5, 2]), b = a + d, c = d * d;
        return {
          q: [`For $f(x)=x^2$, put weight $1-t$ on $x_1=${a}$ and weight $t$ on $x_2=${b}$. Give the Jensen gap $(1-t)f(x_1)+tf(x_2)-f\\bigl((1-t)x_1+tx_2\\bigr)$ as a function of $t$.`, `$f(x)=x^2$ で、$x_1=${a}$ に重み $1-t$、$x_2=${b}$ に重み $t$ をおきます。イェンセンの差 $(1-t)f(x_1)+tf(x_2)-f\\bigl((1-t)x_1+tx_2\\bigr)$ を $t$ の関数として答えてください。`],
          a: { type: 'expr', v: `${c}*t*(1-t)`, vars: ['t'], dom: { t: [0.05, 0.95] }, lhs: ['$\\text{gap}(t)=$', '$\\text{差}(t)=$'] },
          hint: ['Expand both terms; everything linear in $t$ cancels.', '両方の項を展開します。$t$ について 1 次の部分は打ち消し合います。'],
          sol: [[`$(1-t)\\cdot${num(a * a)}+t\\cdot${num(b * b)}-\\bigl(${a}+${d}t\\bigr)^2=${num(a * a)}+${num(b * b - a * a)}t-${num(a * a)}-${num(2 * a * d)}t-${num(c)}t^2$.`, `$(1-t)\\cdot${num(a * a)}+t\\cdot${num(b * b)}-\\bigl(${a}+${d}t\\bigr)^2=${num(a * a)}+${num(b * b - a * a)}t-${num(a * a)}-${num(2 * a * d)}t-${num(c)}t^2$ です。`], [`This simplifies to $${c}t-${c}t^2=${c}\\,t(1-t)=(x_2-x_1)^2\\,t(1-t)$.`, `整理すると $${c}t-${c}t^2=${c}\\,t(1-t)=(x_2-x_1)^2\\,t(1-t)$ です。`], ['It vanishes at $t=0$ and $t=1$, where all the weight is on one point, and is largest at $t=\\tfrac12$: the chord is farthest above the parabola at its midpoint.', '重みが 1 点に集まる $t=0$ と $t=1$ で 0 になり、$t=\\tfrac12$ で最大になります。弦は中点で放物線から最も離れます。']],
          set: setJ(0, [a, b, b], [0.5, 0.5, 0]),
        };
      }
      if (form === 1) {
        const k = r.int(2, 3), m = r.int(1, 3), s = (k + 1) * m, best = k ** k * (s / (k + 1)) ** (k + 1);
        return {
          q: [`Positive numbers $x,y$ satisfy $x+y=${s}$. What is the largest possible value of $xy^{${k}}$?`, `正の数 $x,y$ が $x+y=${s}$ を満たします。$xy^{${k}}$ の最大値はいくつですか。`],
          a: { type: 'num', v: best },
          hint: [`Split $y$ into ${k} equal parts and apply AM–GM to the ${k + 1} numbers $x,\\tfrac y${k},\\dots,\\tfrac y${k}$.`, `$y$ を ${k} 等分し、${k + 1} 個の数 $x,\\tfrac y${k},\\dots,\\tfrac y${k}$ に相加相乗平均の不等式を使います。`],
          sol: [[`$xy^{${k}}=${k ** k}\\,x\\bigl(\\tfrac y${k}\\bigr)^{${k}}$, and the ${k + 1} factors $x,\\tfrac y${k},\\dots$ have sum $x+y=${s}$.`, `$xy^{${k}}=${k ** k}\\,x\\bigl(\\tfrac y${k}\\bigr)^{${k}}$ で、${k + 1} 個の因子 $x,\\tfrac y${k},\\dots$ の和は $x+y=${s}$ です。`], [`By AM–GM (Jensen for $-\\ln$) their product is at most $\\bigl(\\tfrac{${s}}{${k + 1}}\\bigr)^{${k + 1}}=${m ** (k + 1)}$, with equality when all factors equal $${m}$, that is $x=${m}$, $y=${k * m}$.`, `相加相乗平均の不等式（$-\\ln$ に対するイェンセンの不等式）により、積は $\\bigl(\\tfrac{${s}}{${k + 1}}\\bigr)^{${k + 1}}=${m ** (k + 1)}$ 以下で、等号はすべての因子が $${m}$、つまり $x=${m}$、$y=${k * m}$ のときです。`], [`So the maximum is $${k ** k}\\cdot${m ** (k + 1)}=${best}$, reached at $x=${m}$, $y=${k * m}$, with no calculus needed.`, `したがって最大値は $${k ** k}\\cdot${m ** (k + 1)}=${best}$ で、$x=${m}$、$y=${k * m}$ で達成されます。微分は必要ありません。`]],
        };
      }
      const d = r.pick([0.5, 1, 1.5, 2, 2.5]), G = (d * d) / 4, a = X5(r, 0.2, 3.2 - d);
      return {
        q: [`For $f(x)=x^2$ and equal weights on two points, the Jensen gap is $${num(G, 4)}$. How far apart are the two points?`, `$f(x)=x^2$ で 2 点に等しい重みをおくと、イェンセンの差は $${num(G, 4)}$ です。2 点はどれだけ離れていますか。`],
        a: { type: 'num', v: d },
        hint: ['With weights $\\tfrac12,\\tfrac12$ the gap is the variance $\\bigl(\\tfrac{b-a}2\\bigr)^2$.', '重み $\\tfrac12,\\tfrac12$ では、差は分散 $\\bigl(\\tfrac{b-a}2\\bigr)^2$ です。'],
        sol: [['$\\tfrac{a^2+b^2}2-\\bigl(\\tfrac{a+b}2\\bigr)^2=\\tfrac{(a-b)^2}4$.', '$\\tfrac{a^2+b^2}2-\\bigl(\\tfrac{a+b}2\\bigr)^2=\\tfrac{(a-b)^2}4$ です。'], [`So $(b-a)^2=4\\cdot${num(G, 4)}=${num(4 * G, 4)}$ and $|b-a|=${d}$. Only the distance is determined, not where the points are: the gap of $x^2$ does not change when both points are shifted.`, `したがって $(b-a)^2=4\\cdot${num(G, 4)}=${num(4 * G, 4)}$、$|b-a|=${d}$ です。決まるのは距離だけで、位置は決まりません。$x^2$ の差は 2 点を同時にずらしても変わらないからです。`]],
        set: setJ(0, [a, r2(a + d), r2(a + d)], [0.5, 0.5, 0]),
      };
    },
  ];

  /* ---------------- ineq-holder ---------------- */
  // exponents p with a clean conjugate q = p/(p-1): [p numerator, p denominator]
  const PQ = [[3, 2], [3, 1], [4, 1], [4, 3], [5, 4], [5, 1], [6, 5], [5, 2], [5, 3], [7, 4]];
  const pSet = (p) => (p >= 1 && p <= 8 && Math.abs(p * 20 - Math.round(p * 20)) < 1e-9 ? { set: { p } } : {});
  Q['ineq-holder'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [a, b] = r.pick(PQ), p = a / b;
        return {
          q: [`What is the conjugate exponent $q$ of $p=${fracTex(a, b)}$, that is, the $q$ with $\\tfrac1p+\\tfrac1q=1$?`, `$p=${fracTex(a, b)}$ の共役指数 $q$、つまり $\\tfrac1p+\\tfrac1q=1$ となる $q$ はいくつですか。`],
          a: { type: 'num', v: a / (a - b), show: fracTex(a, a - b) },
          hint: ['Solve $\\tfrac1q=1-\\tfrac1p$, or use $q=\\tfrac{p}{p-1}$.', '$\\tfrac1q=1-\\tfrac1p$ を解くか、$q=\\tfrac{p}{p-1}$ を使います。'],
          sol: [[`$\\tfrac1q=1-${fracTex(b, a)}=${fracTex(a - b, a)}$, so $q=${fracTex(a, a - b)}$.`, `$\\tfrac1q=1-${fracTex(b, a)}=${fracTex(a - b, a)}$ なので $q=${fracTex(a, a - b)}$ です。`], [`The pair is symmetric: the conjugate of $${fracTex(a, a - b)}$ is $${fracTex(a, b)}$ again. ${p > 2 ? 'A large $p$ goes with a $q$ near 1' : p < 2 ? 'A $p$ near 1 goes with a large $q$' : 'Only $p=2$ is its own conjugate'}, as the cube and the octahedron are dual.`, `この組は対称で、$${fracTex(a, a - b)}$ の共役はまた $${fracTex(a, b)}$ です。${p > 2 ? '大きな $p$ には 1 に近い $q$ が対応します' : p < 2 ? '1 に近い $p$ には大きな $q$ が対応します' : '自分自身と共役なのは $p=2$ だけです'}。立方体と正八面体が双対であるのと同じです。`]],
          ...pSet(p),
        };
      }
      if (form === 1) {
        const which = r.int(0, 2), Qv = quadVec(r), v = which === 1 ? Qv.v : signed(r, [r.int(1, 9), r.int(0, 9), r.int(1, 9)]);
        const val = which === 0 ? v.reduce((s, x) => s + Math.abs(x), 0) : which === 1 ? Qv.n : Math.max(...v.map(Math.abs));
        const pt = ['1', '2', '\\infty'][which];
        return {
          q: [`Compute $\\|v\\|_{${pt}}$ for $v=${vecTex(v)}$.`, `$v=${vecTex(v)}$ について $\\|v\\|_{${pt}}$ を求めてください。`],
          a: { type: 'num', v: val },
          hint: [['Add the absolute values.', 'Square, add, take the square root.', 'Take the largest absolute value.'][which], ['絶対値を足します。', '2 乗して足し、平方根をとります。', '絶対値の最大をとります。'][which]],
          sol: [[which === 0 ? `$\\|v\\|_1=${v.map(Math.abs).join('+')}=${val}$.` : which === 1 ? `$\\|v\\|_2=\\sqrt{${v.map((x) => x * x).join('+')}}=\\sqrt{${val * val}}=${val}$.` : `$\\|v\\|_\\infty=\\max(${v.map(Math.abs).join(',')})=${val}$.`, which === 0 ? `$\\|v\\|_1=${v.map(Math.abs).join('+')}=${val}$ です。` : which === 1 ? `$\\|v\\|_2=\\sqrt{${v.map((x) => x * x).join('+')}}=\\sqrt{${val * val}}=${val}$ です。` : `$\\|v\\|_\\infty=\\max(${v.map(Math.abs).join(',')})=${val}$ です。`], ['The unit balls of these three norms are the octahedron, the round ball and the cube; for every $v$, $\\|v\\|_\\infty\\le\\|v\\|_2\\le\\|v\\|_1$.', 'この三つのノルムの単位球は正八面体、球、立方体です。どの $v$ でも $\\|v\\|_\\infty\\le\\|v\\|_2\\le\\|v\\|_1$ が成り立ちます。']],
          ...(which < 2 ? { set: { p: which + 1 } } : {}),
        };
      }
      const U = quadVec(r), V = quadVec(r), ip = dot(U.v, V.v), bound = U.n * V.n;
      return {
        q: [`For $u=${vecTex(U.v)}$ and $v=${vecTex(V.v)}$, what upper bound does the Cauchy–Schwarz inequality give for $|\\langle u,v\\rangle|$?`, `$u=${vecTex(U.v)}$、$v=${vecTex(V.v)}$ のとき、コーシー＝シュワルツの不等式は $|\\langle u,v\\rangle|$ にどんな上界を与えますか。`],
        a: { type: 'num', v: bound },
        hint: ['The bound is $|u|\\,|v|$.', '上界は $|u|\\,|v|$ です。'],
        sol: [[`$|u|=${U.n}$ and $|v|=${V.n}$, so $|\\langle u,v\\rangle|\\le${bound}$.`, `$|u|=${U.n}$、$|v|=${V.n}$ なので $|\\langle u,v\\rangle|\\le${bound}$ です。`], [`In fact $\\langle u,v\\rangle=${ip}$, so the ratio is $\\cos\\theta=${num(ip / bound, 4)}$; the bound is reached only when $u$ and $v$ are parallel.`, `実際には $\\langle u,v\\rangle=${ip}$ なので、比は $\\cos\\theta=${num(ip / bound, 4)}$ です。上界に達するのは $u$ と $v$ が平行なときだけです。`]],
        set: { p: 2 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const which = r.int(0, 2), y = signed(r, [r.int(1, 7), r.int(0, 7), r.int(1, 7)]);
        const pt = ['1', '2', '\\infty'][which], qt = ['\\infty', '2', '1'][which];
        const Y2 = dot(y, y), val = which === 0 ? Math.max(...y.map(Math.abs)) : which === 1 ? Math.sqrt(Y2) : y.reduce((s, x) => s + Math.abs(x), 0);
        return {
          q: [`What is the largest value of $\\langle x,y\\rangle$ over all $x\\in\\mathbb R^3$ with $\\|x\\|_{${pt}}\\le1$, for $y=${vecTex(y)}$?`, `$y=${vecTex(y)}$ のとき、$\\|x\\|_{${pt}}\\le1$ となるすべての $x\\in\\mathbb R^3$ にわたる $\\langle x,y\\rangle$ の最大値はいくつですか。`],
          a: { type: 'num', v: val, show: which === 1 && !Number.isInteger(val) ? `\\sqrt{${Y2}}` : undefined },
          hint: ['By Hölder the answer is the dual norm $\\|y\\|_q$ with $\\tfrac1p+\\tfrac1q=1$.', 'ヘルダーの不等式により、答えは双対ノルム $\\|y\\|_q$（$\\tfrac1p+\\tfrac1q=1$）です。'],
          sol: [[`The conjugate of $p=${pt}$ is $q=${qt}$, and Hölder gives $\\langle x,y\\rangle\\le\\|x\\|_{${pt}}\\|y\\|_{${qt}}\\le\\|y\\|_{${qt}}$.`, `$p=${pt}$ の共役は $q=${qt}$ で、ヘルダーの不等式から $\\langle x,y\\rangle\\le\\|x\\|_{${pt}}\\|y\\|_{${qt}}\\le\\|y\\|_{${qt}}$ です。`], [which === 0 ? `The vertex $x=\\pm e_i$ on the axis of the largest $|y_i|$ attains it: $\\|y\\|_\\infty=${val}$.` : which === 1 ? `The point $x=y/|y|$ attains it: $|y|=\\sqrt{${Y2}}\\approx${num(val, 4)}$.` : `The cube corner $x=(\\operatorname{sgn}y_i)$ attains it: $\\|y\\|_1=${val}$.`, which === 0 ? `$|y_i|$ が最大の軸上の頂点 $x=\\pm e_i$ で達成されます。$\\|y\\|_\\infty=${val}$ です。` : which === 1 ? `点 $x=y/|y|$ で達成されます。$|y|=\\sqrt{${Y2}}\\approx${num(val, 4)}$ です。` : `立方体の頂点 $x=(\\operatorname{sgn}y_i)$ で達成されます。$\\|y\\|_1=${val}$ です。`], ['Geometrically, the plane with normal $y$ is pushed out until it touches the ball; the value on that plane is the answer.', '幾何学的には、法線 $y$ の平面を球に接するまで押し出したときの、その平面上の値が答えです。']],
          ...(which < 2 ? { set: { p: which + 1 } } : {}),
        };
      }
      if (form === 1) {
        const U = quadVec(r), V = quadVec(r), ip = dot(U.v, V.v), th = (Math.acos(ip / (U.n * V.n)) * 180) / Math.PI;
        return {
          q: [`Find the angle between $u=${vecTex(U.v)}$ and $v=${vecTex(V.v)}$, in degrees, to one decimal place.`, `$u=${vecTex(U.v)}$ と $v=${vecTex(V.v)}$ のなす角を、度で小数第 1 位まで求めてください。`],
          a: { type: 'num', v: th, tol: 0.1, unit: ['°', '°'] },
          hint: ['Cauchy–Schwarz guarantees that $\\langle u,v\\rangle/(|u||v|)$ lies in $[-1,1]$, so it is the cosine of an angle.', 'コーシー＝シュワルツの不等式により $\\langle u,v\\rangle/(|u||v|)$ は $[-1,1]$ にあるので、ある角の余弦です。'],
          sol: [[`$\\langle u,v\\rangle=${ip}$, $|u|=${U.n}$, $|v|=${V.n}$.`, `$\\langle u,v\\rangle=${ip}$、$|u|=${U.n}$、$|v|=${V.n}$ です。`], [`$\\cos\\theta=\\tfrac{${ip}}{${U.n * V.n}}=${num(ip / (U.n * V.n), 4)}$, so $\\theta=${num(th, 1)}^\\circ$.`, `$\\cos\\theta=\\tfrac{${ip}}{${U.n * V.n}}=${num(ip / (U.n * V.n), 4)}$ なので $\\theta=${num(th, 1)}^\\circ$ です。`], ['The definition of angle in $\\mathbb R^n$ rests on Cauchy–Schwarz: without it the cosine could leave $[-1,1]$.', '$\\mathbb R^n$ での角の定義はコーシー＝シュワルツの不等式に支えられています。それがなければ余弦が $[-1,1]$ をはみ出しかねません。']],
          set: { p: 2 },
        };
      }
      const which = r.int(0, 1);
      if (which === 0) {
        const Y = quadVec(r), xs = Y.v.map((t) => t / Y.n);
        return {
          q: [`Find the point $x^*$ with $|x^*|=1$ that maximizes $\\langle x,y\\rangle$ for $y=${vecTex(Y.v)}$.`, `$y=${vecTex(Y.v)}$ について、$|x|=1$ の範囲で $\\langle x,y\\rangle$ を最大にする点 $x^*$ を求めてください。`],
          a: { type: 'tuple', v: xs, labels: ['$x_1$', '$x_2$', '$x_3$'], tol: 0.002 },
          hint: ['Equality in Cauchy–Schwarz needs $x$ parallel to $y$, pointing the same way.', 'コーシー＝シュワルツの不等式の等号には、$x$ が $y$ と同じ向きに平行であることが必要です。'],
          sol: [[`$|y|=${Y.n}$, so $x^*=y/|y|=\\bigl(${Y.v.map((t) => fracTex(t, Y.n)).join(',\\ ')}\\bigr)$.`, `$|y|=${Y.n}$ なので $x^*=y/|y|=\\bigl(${Y.v.map((t) => fracTex(t, Y.n)).join(',\\ ')}\\bigr)$ です。`], [`There $\\langle x^*,y\\rangle=|y|=${Y.n}$, the largest value, and the plane $\\langle x,y\\rangle=${Y.n}$ is tangent to the unit sphere at $x^*$.`, `そこで $\\langle x^*,y\\rangle=|y|=${Y.n}$ が最大値で、平面 $\\langle x,y\\rangle=${Y.n}$ は単位球面に $x^*$ で接します。`]],
          set: { p: 2 },
        };
      }
      const y = signed(r, r.shuffle([r.int(1, 3), r.int(4, 6), r.int(7, 9)])), k = y.map(Math.abs).indexOf(Math.max(...y.map(Math.abs))), xs = y.map((t, i) => (i === k ? Math.sign(t) : 0));
      return {
        q: [`Find the point $x^*$ with $\\|x^*\\|_1=1$ that maximizes $\\langle x,y\\rangle$ for $y=${vecTex(y)}$.`, `$y=${vecTex(y)}$ について、$\\|x\\|_1=1$ の範囲で $\\langle x,y\\rangle$ を最大にする点 $x^*$ を求めてください。`],
        a: { type: 'tuple', v: xs, labels: ['$x_1$', '$x_2$', '$x_3$'], tol: 0.002 },
        hint: ['$\\langle x,y\\rangle\\le\\sum|x_i||y_i|\\le\\max|y_i|\\sum|x_i|$: put all the mass on the largest $|y_i|$.', '$\\langle x,y\\rangle\\le\\sum|x_i||y_i|\\le\\max|y_i|\\sum|x_i|$ です。重みをすべて最大の $|y_i|$ にのせます。'],
        sol: [[`The largest $|y_i|$ is $|y_${k + 1}|=${Math.abs(y[k])}$.`, `最大の $|y_i|$ は $|y_${k + 1}|=${Math.abs(y[k])}$ です。`], [`So $x^*=${vecTex(xs)}$, a vertex of the octahedron, with $\\langle x^*,y\\rangle=${Math.abs(y[k])}=\\|y\\|_\\infty$: the plane with normal $y$ first meets the octahedron at a corner.`, `したがって $x^*=${vecTex(xs)}$ は正八面体の頂点で、$\\langle x^*,y\\rangle=${Math.abs(y[k])}=\\|y\\|_\\infty$ です。法線 $y$ の平面は正八面体に頂点で最初に触れます。`]],
        set: { p: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [pa, pb] = r.pick([[3, 1], [3, 2], [4, 1], [2, 1], [4, 3], [5, 1]]), qa = pa, qb = pa - pb, qs = qb === 1 ? String(qa) : `${qa}/${qb}`;
        return {
          q: [`In $\\mathbb R^2$ with $p=${fracTex(pa, pb)}$, give the largest value of $x_1+t\\,x_2$ over the unit ball $\\|x\\|_p\\le1$, as a function of $t>0$.`, `$\\mathbb R^2$ で $p=${fracTex(pa, pb)}$ とします。単位球 $\\|x\\|_p\\le1$ 上での $x_1+t\\,x_2$ の最大値を、$t>0$ の関数として答えてください。`],
          a: { type: 'expr', v: `(1+t^(${qs}))^(1/(${qs}))`, vars: ['t'], dom: { t: [0.3, 3] }, lhs: ['$h(t)=$', '$h(t)=$'] },
          hint: ['The largest value of $\\langle x,y\\rangle$ over the $\\ell^p$ ball is $\\|y\\|_q$; here $y=(1,t)$.', '$\\ell^p$ の球上での $\\langle x,y\\rangle$ の最大値は $\\|y\\|_q$ です。ここでは $y=(1,t)$ です。'],
          sol: [[`The conjugate exponent is $q=${fracTex(qa, qb)}$.`, `共役指数は $q=${fracTex(qa, qb)}$ です。`], [`By Hölder, $x_1+tx_2\\le\\|x\\|_p\\,\\|(1,t)\\|_q\\le\\bigl(1+t^{${fracTex(qa, qb)}}\\bigr)^{${fracTex(qb, qa)}}$, with equality at $x_i=\\operatorname{sgn}(y_i)(|y_i|/\\|y\\|_q)^{q-1}$.`, `ヘルダーの不等式により $x_1+tx_2\\le\\|x\\|_p\\,\\|(1,t)\\|_q\\le\\bigl(1+t^{${fracTex(qa, qb)}}\\bigr)^{${fracTex(qb, qa)}}$ で、等号は $x_i=\\operatorname{sgn}(y_i)(|y_i|/\\|y\\|_q)^{q-1}$ のときです。`], [`This $h$ is the support function of the ball, and it is itself the $\\ell^q$ norm of $(1,t)$: the dual of the $\\ell^{${fracTex(pa, pb)}}$ norm is the $\\ell^{${fracTex(qa, qb)}}$ norm.`, `この $h$ は球の支持関数で、それ自体が $(1,t)$ の $\\ell^q$ ノルムです。$\\ell^{${fracTex(pa, pb)}}$ ノルムの双対は $\\ell^{${fracTex(qa, qb)}}$ ノルムです。`]],
          ...pSet(pa / pb),
        };
      }
      if (form === 1) {
        const Y = quadVec(r), d = r.int(1, 4) * r.sign() * (r.chance(0.5) ? Y.n : 1), m = (d * d) / (Y.n * Y.n);
        const [a, b, c] = Y.v;
        return {
          q: [`Find the minimum of $x^2+y^2+z^2$ subject to $${a}x${b < 0 ? '-' : '+'}${Math.abs(b)}y${c < 0 ? '-' : '+'}${Math.abs(c)}z=${d}$.`, `$${a}x${b < 0 ? '-' : '+'}${Math.abs(b)}y${c < 0 ? '-' : '+'}${Math.abs(c)}z=${d}$ のもとで $x^2+y^2+z^2$ の最小値を求めてください。`],
          a: { type: 'num', v: m, show: fracTex(d * d, Y.n * Y.n) },
          hint: ['Apply Cauchy–Schwarz to $(a,b,c)$ and $(x,y,z)$.', '$(a,b,c)$ と $(x,y,z)$ にコーシー＝シュワルツの不等式を使います。'],
          sol: [[`$|${d}|=|\\langle(${a},${b},${c}),(x,y,z)\\rangle|\\le${Y.n}\\sqrt{x^2+y^2+z^2}$, since $|(${a},${b},${c})|=${Y.n}$.`, `$|(${a},${b},${c})|=${Y.n}$ なので $|${d}|=|\\langle(${a},${b},${c}),(x,y,z)\\rangle|\\le${Y.n}\\sqrt{x^2+y^2+z^2}$ です。`], [`So $x^2+y^2+z^2\\ge\\tfrac{${d * d}}{${Y.n * Y.n}}=${fracTex(d * d, Y.n * Y.n)}$, with equality when $(x,y,z)$ is parallel to $(${a},${b},${c})$: the foot of the perpendicular from the origin to the plane.`, `したがって $x^2+y^2+z^2\\ge\\tfrac{${d * d}}{${Y.n * Y.n}}=${fracTex(d * d, Y.n * Y.n)}$ で、等号は $(x,y,z)$ が $(${a},${b},${c})$ に平行なとき、つまり原点から平面に下ろした垂線の足で成り立ちます。`]],
          set: { p: 2 },
        };
      }
      const n = r.int(2, 4), [qa, qb] = r.pick([[3, 2], [2, 1], [4, 3], [3, 1], [5, 4], [4, 1]]), pa = qa, pb = qa - qb, p = pa / pb;
      return {
        q: [`For some $p>1$, the largest value of $x_1+\\dots+x_${n}$ over the unit ball $\\|x\\|_p\\le1$ of $\\mathbb R^${n}$ is $${n}^{${fracTex(qb, qa)}}$. What is $p$?`, `ある $p>1$ について、$\\mathbb R^${n}$ の単位球 $\\|x\\|_p\\le1$ 上での $x_1+\\dots+x_${n}$ の最大値は $${n}^{${fracTex(qb, qa)}}$ です。$p$ はいくつですか。`],
        a: { type: 'num', v: p, show: fracTex(pa, pb) },
        hint: ['The maximum is $\\|(1,\\dots,1)\\|_q=n^{1/q}$.', '最大値は $\\|(1,\\dots,1)\\|_q=n^{1/q}$ です。'],
        sol: [[`By Hölder the maximum is $\\|(1,\\dots,1)\\|_q=${n}^{1/q}$, so $\\tfrac1q=${fracTex(qb, qa)}$.`, `ヘルダーの不等式により最大値は $\\|(1,\\dots,1)\\|_q=${n}^{1/q}$ なので $\\tfrac1q=${fracTex(qb, qa)}$ です。`], [`Then $\\tfrac1p=1-${fracTex(qb, qa)}=${fracTex(pb, pa)}$ and $p=${fracTex(pa, pb)}$. As a check, the maximizer is $x=${n}^{-1/p}(1,\\dots,1)$, where the plane $x_1+\\dots+x_${n}=\\text{const}$ touches the ball.`, `すると $\\tfrac1p=1-${fracTex(qb, qa)}=${fracTex(pb, pa)}$ で、$p=${fracTex(pa, pb)}$ です。確かめると、最大点は $x=${n}^{-1/p}(1,\\dots,1)$ で、そこで平面 $x_1+\\dots+x_${n}=\\text{一定}$ が球に接します。`]],
        ...pSet(p),
      };
    },
  ];

  /* ---------------- ineq-power-means ---------------- */
  // pairs with a whole-number geometric mean
  const SQ = [[1, 4], [1, 9], [2, 8], [4, 9], [3, 12], [2, 18], [9, 16], [4, 25], [1, 16], [5, 20], [3, 27], [8, 18]];
  const MNAME = [['the harmonic mean $\\tfrac{2ab}{a+b}$', '調和平均 $\\tfrac{2ab}{a+b}$'], ['the geometric mean $\\sqrt{ab}$', '相乗平均 $\\sqrt{ab}$'], ['the arithmetic mean $\\tfrac{a+b}2$', '相加平均 $\\tfrac{a+b}2$'], ['the quadratic mean $\\sqrt{\\tfrac{a^2+b^2}2}$', '二乗平均 $\\sqrt{\\tfrac{a^2+b^2}2}$']];
  Q['ineq-power-means'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [a, b] = r.shuffle(r.pick(SQ)), am = (a + b) / 2, gm = Math.sqrt(a * b);
        return {
          q: [`Find the arithmetic mean and the geometric mean of $a=${a}$ and $b=${b}$.`, `$a=${a}$ と $b=${b}$ の相加平均と相乗平均を求めてください。`],
          a: { type: 'tuple', v: [am, gm], labels: ['$\\tfrac{a+b}2$', '$\\sqrt{ab}$'] },
          hint: ['$\\tfrac{a+b}2$ and $\\sqrt{ab}$.', '$\\tfrac{a+b}2$ と $\\sqrt{ab}$ です。'],
          sol: [[`$\\tfrac{${a}+${b}}2=${num(am)}$ and $\\sqrt{${a}\\cdot${b}}=\\sqrt{${a * b}}=${gm}$.`, `$\\tfrac{${a}+${b}}2=${num(am)}$、$\\sqrt{${a}\\cdot${b}}=\\sqrt{${a * b}}=${gm}$ です。`], [`The difference $${num(am - gm)}$ is $\\tfrac{(\\sqrt a-\\sqrt b)^2}2$, positive because $a\\ne b$.`, `差 $${num(am - gm)}$ は $\\tfrac{(\\sqrt a-\\sqrt b)^2}2$ で、$a\\ne b$ なので正です。`]],
        };
      }
      if (form === 1) {
        const [a, b] = r.pick([[3, 6], [2, 6], [4, 12], [6, 12], [10, 15], [3, 15], [12, 24], [5, 20], [2, 3], [4, 6]]), hm = (2 * a * b) / (a + b);
        return {
          q: [`A car drives a fixed distance at ${a} km/h and returns the same distance at ${b} km/h. Its average speed is the harmonic mean of the two speeds. What is it?`, `車がある距離を時速 ${a} km で走り、同じ距離を時速 ${b} km で戻ります。平均の速さは二つの速さの調和平均です。いくつですか。`],
          a: { type: 'num', v: hm, unit: ['km/h', 'km/h'] },
          hint: ['$H=\\tfrac{2ab}{a+b}$: total distance over total time.', '$H=\\tfrac{2ab}{a+b}$ は、全距離を全時間で割ったものです。'],
          sol: [[`$H=\\tfrac{2\\cdot${a}\\cdot${b}}{${a}+${b}}=\\tfrac{${2 * a * b}}{${a + b}}=${num(hm, 3)}$ km/h.`, `$H=\\tfrac{2\\cdot${a}\\cdot${b}}{${a}+${b}}=\\tfrac{${2 * a * b}}{${a + b}}=${num(hm, 3)}$ km/h です。`], [`It is less than the arithmetic mean $${num((a + b) / 2)}$: the slow leg takes longer, so it counts for more. That is $H\\le A$ at work.`, `これは相加平均 $${num((a + b) / 2)}$ より小さくなります。遅い区間のほうが時間がかかるので重く数えられるからで、$H\\le A$ の一例です。`]],
        };
      }
      const big = r.chance(0.5), a = r.step(0.5, 3, 0.5), b0 = r.step(0.5, 3, 0.5), b = b0 === a ? (a === 3 ? 1 : a + 0.5) : b0;
      return {
        q: [`For $a=${a}$ and $b=${b}$, which of these four means is the ${big ? 'largest' : 'smallest'}?`, `$a=${a}$、$b=${b}$ のとき、次の四つの平均のうち${big ? '最大' : '最小'}のものはどれですか。`],
        a: { type: 'choice', opts: MNAME, v: big ? 3 : 0 },
        hint: ['The power means $M_p$ increase with $p$: $H=M_{-1}$, $G=M_0$, $A=M_1$, $Q=M_2$.', 'べき平均 $M_p$ は $p$ について増加します。$H=M_{-1}$、$G=M_0$、$A=M_1$、$Q=M_2$ です。'],
        sol: [[`Here $H=${num((2 * a * b) / (a + b))}$, $G=${num(Math.sqrt(a * b))}$, $A=${num((a + b) / 2)}$, $Q=${num(Math.sqrt((a * a + b * b) / 2))}$.`, `ここで $H=${num((2 * a * b) / (a + b))}$、$G=${num(Math.sqrt(a * b))}$、$A=${num((a + b) / 2)}$、$Q=${num(Math.sqrt((a * a + b * b) / 2))}$ です。`], [`So the ${big ? 'largest is $Q$' : 'smallest is $H$'}, as it is for every pair with $a\\ne b$: the order $H<G<A<Q$ never changes.`, `したがって${big ? '最大は $Q$' : '最小は $H$'}です。$a\\ne b$ ならどの組でもそうで、$H<G<A<Q$ の順序は変わりません。`]],
        set: { a, b, p: big ? 2 : -1 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [a, b] = r.shuffle(r.pick(SQ)), d = (a + b) / 2 - Math.sqrt(a * b);
        return {
          q: [`For $a=${a}$ and $b=${b}$, by how much does the arithmetic mean exceed the geometric mean?`, `$a=${a}$、$b=${b}$ のとき、相加平均は相乗平均よりどれだけ大きいですか。`],
          a: { type: 'num', v: d },
          hint: ['$\\tfrac{a+b}2-\\sqrt{ab}=\\tfrac12(\\sqrt a-\\sqrt b)^2$.', '$\\tfrac{a+b}2-\\sqrt{ab}=\\tfrac12(\\sqrt a-\\sqrt b)^2$ です。'],
          sol: [[`$\\tfrac{${a}+${b}}2-\\sqrt{${a * b}}=${num((a + b) / 2)}-${Math.sqrt(a * b)}=${num(d)}$.`, `$\\tfrac{${a}+${b}}2-\\sqrt{${a * b}}=${num((a + b) / 2)}-${Math.sqrt(a * b)}=${num(d)}$ です。`], [`Check: $\\tfrac12(\\sqrt{${a}}-\\sqrt{${b}})^2=${num(0.5 * (Math.sqrt(a) - Math.sqrt(b)) ** 2)}$. In the pinwheel with sides $\\sqrt a$ and $\\sqrt b$, the hole $(\\sqrt a-\\sqrt b)^2$ is four times this gap.`, `確かめると $\\tfrac12(\\sqrt{${a}}-\\sqrt{${b}})^2=${num(0.5 * (Math.sqrt(a) - Math.sqrt(b)) ** 2)}$ です。辺が $\\sqrt a$ と $\\sqrt b$ の風車の図では、穴 $(\\sqrt a-\\sqrt b)^2$ がこの差の 4 倍です。`]],
        };
      }
      if (form === 1) {
        const a = r.step(0.5, 3, 0.5), b0 = r.step(0.5, 3, 0.5), b = b0 === a ? (a === 3 ? 1 : a + 0.5) : b0;
        const [p, pt] = r.pick([[3, '3'], [-2, '-2'], [0.5, '\\tfrac12'], [-0.5, '-\\tfrac12'], [4, '4'], [-1, '-1']]), m = pmean([a, b], p);
        return {
          q: [`Compute the power mean $M_{${pt}}(a,b)=\\bigl(\\tfrac{a^{${pt}}+b^{${pt}}}2\\bigr)^{1/(${pt})}$ for $a=${a}$, $b=${b}$, to three decimal places.`, `$a=${a}$、$b=${b}$ について、べき平均 $M_{${pt}}(a,b)=\\bigl(\\tfrac{a^{${pt}}+b^{${pt}}}2\\bigr)^{1/(${pt})}$ を小数第 3 位まで求めてください。`],
          a: { type: 'num', v: m, tol: 0.002 },
          hint: ['Raise to the power, average, then take the inverse power.', 'べき乗して平均し、逆のべきをとります。'],
          sol: [[`$\\tfrac{${a}^{${pt}}+${b}^{${pt}}}2=${num((a ** p + b ** p) / 2, 5)}$.`, `$\\tfrac{${a}^{${pt}}+${b}^{${pt}}}2=${num((a ** p + b ** p) / 2, 5)}$ です。`], [`Raising to $1/(${pt})$ gives $M_{${pt}}=${num(m, 4)}$, which lies between $\\min=${Math.min(a, b)}$ and $\\max=${Math.max(a, b)}$ ${p > 0 ? `and above the geometric mean $${num(Math.sqrt(a * b), 4)}$` : `and below the geometric mean $${num(Math.sqrt(a * b), 4)}$`}, as the ladder requires.`, `$1/(${pt})$ 乗すると $M_{${pt}}=${num(m, 4)}$ で、$\\min=${Math.min(a, b)}$ と $\\max=${Math.max(a, b)}$ の間にあり、${p > 0 ? `相乗平均 $${num(Math.sqrt(a * b), 4)}$ より大きく` : `相乗平均 $${num(Math.sqrt(a * b), 4)}$ より小さく`}なっています。べき平均の順序どおりです。`]],
          set: { a, b, p },
        };
      }
      const kind = r.int(0, 2);
      if (kind === 0) {
        const P = r.int(3, 12) * 4;
        return {
          q: [`A rectangle has perimeter ${P}. What is its largest possible area?`, `周の長さが ${P} の長方形があります。面積の最大値はいくつですか。`],
          a: { type: 'num', v: (P / 4) ** 2 },
          hint: ['With sides $a,b$ the perimeter fixes $a+b$; AM–GM bounds $ab$.', '辺を $a,b$ とすると、周の長さが $a+b$ を決めます。相加相乗平均の不等式で $ab$ を評価します。'],
          sol: [[`$a+b=${P / 2}$, so $\\sqrt{ab}\\le\\tfrac{a+b}2=${P / 4}$.`, `$a+b=${P / 2}$ なので $\\sqrt{ab}\\le\\tfrac{a+b}2=${P / 4}$ です。`], [`Hence $ab\\le${(P / 4) ** 2}$, with equality for the square of side ${P / 4}.`, `したがって $ab\\le${(P / 4) ** 2}$ で、等号は一辺 ${P / 4} の正方形のときです。`]],
        };
      }
      if (kind === 1) {
        const s = r.int(1, 5), S = 6 * s * s;
        return {
          q: [`A closed rectangular box has surface area ${S}. What is its largest possible volume?`, `表面積が ${S} の閉じた直方体の箱があります。体積の最大値はいくつですか。`],
          a: { type: 'num', v: s ** 3 },
          hint: ['Apply AM–GM to the three face areas $ab$, $bc$, $ca$.', '三つの面の面積 $ab$、$bc$、$ca$ に相加相乗平均の不等式を使います。'],
          sol: [[`$2(ab+bc+ca)=${S}$, so the three face areas average $${S / 6}$.`, `$2(ab+bc+ca)=${S}$ なので、三つの面の面積の平均は $${S / 6}$ です。`], [`AM–GM gives $(abc)^{2/3}=\\sqrt[3]{ab\\cdot bc\\cdot ca}\\le${S / 6}$, so $abc\\le${S / 6}^{3/2}=${s ** 3}$.`, `相加相乗平均の不等式から $(abc)^{2/3}=\\sqrt[3]{ab\\cdot bc\\cdot ca}\\le${S / 6}$ なので、$abc\\le${S / 6}^{3/2}=${s ** 3}$ です。`], [`Equality needs equal faces, that is the cube of side ${s}: of all boxes with the same surface, the cube holds the most.`, `等号には面が等しいこと、つまり一辺 ${s} の立方体が必要です。表面積が同じ箱のうち、立方体がいちばん多く入ります。`]],
        };
      }
      const s = r.int(1, 5), V = s ** 3;
      return {
        q: [`A closed rectangular box has volume ${V}. What is its smallest possible surface area?`, `体積が ${V} の閉じた直方体の箱があります。表面積の最小値はいくつですか。`],
        a: { type: 'num', v: 6 * s * s },
        hint: ['Apply AM–GM to $ab$, $bc$, $ca$, whose product is $V^2$.', '積が $V^2$ になる $ab$、$bc$、$ca$ に相加相乗平均の不等式を使います。'],
        sol: [[`$\\tfrac{ab+bc+ca}3\\ge\\sqrt[3]{(abc)^2}=${V}^{2/3}=${s * s}$.`, `$\\tfrac{ab+bc+ca}3\\ge\\sqrt[3]{(abc)^2}=${V}^{2/3}=${s * s}$ です。`], [`So the surface $2(ab+bc+ca)\\ge6\\cdot${s * s}=${6 * s * s}$, reached by the cube of side ${s}.`, `したがって表面積 $2(ab+bc+ca)\\ge6\\cdot${s * s}=${6 * s * s}$ で、一辺 ${s} の立方体で達成されます。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const kind = r.int(0, 1);
        if (kind === 0) {
          return {
            q: ['For $k>0$, give the minimum of $x+\\dfrac kx$ over $x>0$, as a function of $k$.', '$k>0$ のとき、$x>0$ にわたる $x+\\dfrac kx$ の最小値を $k$ の関数として答えてください。'],
            a: { type: 'expr', v: '2*sqrt(k)', vars: ['k'], dom: { k: [0.3, 5] }, lhs: ['$\\min=$', '$\\min=$'] },
            hint: ['AM–GM on the two terms: their product does not depend on $x$.', '二つの項に相加相乗平均の不等式を使います。積は $x$ によりません。'],
            sol: [['$\\tfrac12\\bigl(x+\\tfrac kx\\bigr)\\ge\\sqrt{x\\cdot\\tfrac kx}=\\sqrt k$.', '$\\tfrac12\\bigl(x+\\tfrac kx\\bigr)\\ge\\sqrt{x\\cdot\\tfrac kx}=\\sqrt k$ です。'], ['So $x+\\tfrac kx\\ge2\\sqrt k$, with equality when the two terms are equal, $x=\\sqrt k$. A fixed product makes the sum smallest when the parts are equal.', 'したがって $x+\\tfrac kx\\ge2\\sqrt k$ で、等号は二つの項が等しい $x=\\sqrt k$ のときです。積が一定なら、和は各部分が等しいとき最小になります。']],
          };
        }
        return {
          q: ['For $k>0$, give the minimum of $x^2+\\dfrac kx$ over $x>0$, as a function of $k$.', '$k>0$ のとき、$x>0$ にわたる $x^2+\\dfrac kx$ の最小値を $k$ の関数として答えてください。'],
          a: { type: 'expr', v: '3*(k^2/4)^(1/3)', vars: ['k'], dom: { k: [0.3, 5] }, lhs: ['$\\min=$', '$\\min=$'] },
          hint: ['Split $\\tfrac kx$ into two equal halves so that the product of three terms is constant.', '3 項の積が一定になるように、$\\tfrac kx$ を半分ずつ 2 項に分けます。'],
          sol: [['$x^2+\\tfrac k{2x}+\\tfrac k{2x}\\ge3\\sqrt[3]{x^2\\cdot\\tfrac k{2x}\\cdot\\tfrac k{2x}}=3\\sqrt[3]{k^2/4}$.', '$x^2+\\tfrac k{2x}+\\tfrac k{2x}\\ge3\\sqrt[3]{x^2\\cdot\\tfrac k{2x}\\cdot\\tfrac k{2x}}=3\\sqrt[3]{k^2/4}$ です。'], ['Equality holds when $x^2=\\tfrac k{2x}$, that is $x=(k/2)^{1/3}$, which is also where the derivative $2x-k/x^2$ vanishes.', '等号は $x^2=\\tfrac k{2x}$、つまり $x=(k/2)^{1/3}$ のときで、これは導関数 $2x-k/x^2$ が 0 になる点でもあります。']],
        };
      }
      if (form === 1) {
        const [a, b] = r.pick([[8, 2], [9, 1], [12, 3], [18, 2], [16, 4], [10, 4], [9, 4], [25, 1], [7, 3], [6, 2]]), m = (a + b) / 2;
        return {
          q: [`Two positive numbers have arithmetic mean $${num(m)}$ and product $${a * b}$. Find them, larger first.`, `二つの正の数の相加平均は $${num(m)}$、積は $${a * b}$ です。大きいほうから順に求めてください。`],
          a: { type: 'tuple', v: [a, b], labels: ['$a$', '$b$'] },
          hint: ['$a,b=A\\pm\\sqrt{A^2-G^2}$, where $A^2-G^2=\\bigl(\\tfrac{a-b}2\\bigr)^2$.', '$A^2-G^2=\\bigl(\\tfrac{a-b}2\\bigr)^2$ なので $a,b=A\\pm\\sqrt{A^2-G^2}$ です。'],
          sol: [[`$A^2-G^2=${num(m * m)}-${a * b}=${num(m * m - a * b)}=\\bigl(\\tfrac{a-b}2\\bigr)^2$, so $\\tfrac{a-b}2=${num((a - b) / 2)}$.`, `$A^2-G^2=${num(m * m)}-${a * b}=${num(m * m - a * b)}=\\bigl(\\tfrac{a-b}2\\bigr)^2$ なので $\\tfrac{a-b}2=${num((a - b) / 2)}$ です。`], [`Then $a=${num(m)}+${num((a - b) / 2)}=${a}$ and $b=${num(m)}-${num((a - b) / 2)}=${b}$. In the pinwheel, the square of side $a+b$ minus the four rectangles leaves the hole of side $a-b=${a - b}$.`, `すると $a=${num(m)}+${num((a - b) / 2)}=${a}$、$b=${num(m)}-${num((a - b) / 2)}=${b}$ です。風車の図では、一辺 $a+b$ の正方形から 4 枚の長方形を除くと、一辺 $a-b=${a - b}$ の穴が残ります。`]],
        };
      }
      const [xs, g] = r.pick([[[1, 2, 4], 2], [[1, 3, 9], 3], [[2, 4, 8], 4], [[1, 8, 27], 6], [[1, 4, 16], 4], [[3, 6, 12], 6], [[2, 3, 36], 6], [[1, 5, 25], 5]]);
      const lim = r.int(0, 3), ys = r.shuffle(xs.slice());
      const [val, lt] = lim <= 1 ? [g, '0'] : lim === 2 ? [Math.max(...xs), '+\\infty'] : [Math.min(...xs), '-\\infty'];
      return {
        q: [`Let $M_p=\\bigl(\\tfrac{x_1^p+x_2^p+x_3^p}3\\bigr)^{1/p}$ for $x=(${ys.join(',\\ ')})$. What is $\\lim_{p\\to${lt}}M_p$?`, `$x=(${ys.join(',\\ ')})$ について $M_p=\\bigl(\\tfrac{x_1^p+x_2^p+x_3^p}3\\bigr)^{1/p}$ とします。$\\lim_{p\\to${lt}}M_p$ はいくつですか。`],
        a: { type: 'num', v: val },
        hint: [lt === '0' ? 'Take logarithms: $\\ln M_p=\\tfrac1p\\ln\\bigl(\\tfrac13\\sum x_i^p\\bigr)$ and expand $x_i^p=1+p\\ln x_i+O(p^2)$.' : 'Factor out the largest (or smallest) $x_i$.', lt === '0' ? '対数をとると $\\ln M_p=\\tfrac1p\\ln\\bigl(\\tfrac13\\sum x_i^p\\bigr)$ です。$x_i^p=1+p\\ln x_i+O(p^2)$ と展開します。' : '最大（または最小）の $x_i$ をくくり出します。'],
        sol: lt === '0'
          ? [['$\\tfrac13\\sum x_i^p=1+\\tfrac p3\\sum\\ln x_i+O(p^2)$, so $\\ln M_p\\to\\tfrac13\\sum\\ln x_i$.', '$\\tfrac13\\sum x_i^p=1+\\tfrac p3\\sum\\ln x_i+O(p^2)$ なので $\\ln M_p\\to\\tfrac13\\sum\\ln x_i$ です。'], [`The limit is the geometric mean $\\sqrt[3]{${xs.join('\\cdot')}}=\\sqrt[3]{${xs[0] * xs[1] * xs[2]}}=${g}$: this is why $M_0$ is defined to be the geometric mean, which makes $p\\mapsto M_p$ continuous.`, `極限は相乗平均 $\\sqrt[3]{${xs.join('\\cdot')}}=\\sqrt[3]{${xs[0] * xs[1] * xs[2]}}=${g}$ です。$M_0$ を相乗平均と定めるのはこのためで、そうすると $p\\mapsto M_p$ が連続になります。`]]
          : [[`$M_p=${val}\\bigl(\\tfrac13\\sum(x_i/${val})^p\\bigr)^{1/p}$, and the sum inside tends to $1$ (only $x_i=${val}$ survives) while staying between $\\tfrac13$ and $1$.`, `$M_p=${val}\\bigl(\\tfrac13\\sum(x_i/${val})^p\\bigr)^{1/p}$ で、中の和は $\\tfrac13$ と $1$ の間にあって（$x_i=${val}$ の項だけが残り）$1$ に近づきます。`], [`Since $(\\tfrac13)^{1/p}\\to1$, the limit is $${val}$, the ${lim === 2 ? 'largest' : 'smallest'} of the numbers: the two ends of the ladder are $\\max$ and $\\min$.`, `$(\\tfrac13)^{1/p}\\to1$ なので、極限は数のうち${lim === 2 ? '最大' : '最小'}の $${val}$ です。べき平均の両端は $\\max$ と $\\min$ です。`]],
      };
    },
  ];
})();
