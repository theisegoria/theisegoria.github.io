'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, frac } = P.util;
  const t = String.raw;
  const d4 = (x) => n(x, 4);
  const YES = [['Yes', 'はい'], ['No', 'いいえ']];
  const par = (x) => (x < 0 ? `(${n(x)})` : n(x));
  const cub = (x) => x * x * x - 3 * x;
  // real roots of x^3 - 3x = c (trigonometric / hyperbolic closed forms)
  const cubRoots = (c) => {
    if (Math.abs(c) <= 2) { const th = Math.acos(Math.max(-1, Math.min(1, c / 2))); const xs = [0, 1, 2].map((k) => 2 * Math.cos((th + 2 * Math.PI * k) / 3)); return xs.filter((x, i) => xs.findIndex((y) => Math.abs(x - y) < 1e-7) === i); }
    const u = Math.cbrt(Math.abs(c) / 2 + Math.sqrt((c * c) / 4 - 1)); return [Math.sign(c) * (u + 1 / u)];
  };
  const phi = (q) => { let r = 0; for (let p = 1; p <= q; p++) { let a = p, b = q; while (b) [a, b] = [b, a % b]; if (a === 1) r++; } return r; };
  const minDen = (k, m) => { for (let q = 1; q <= m; q++) { const p = Math.floor((q * k + m - 1) / m); if (p * m <= q * (k + 1)) return q; } return m; };

  /* ---------------- lc-image ---------------- */
  Q['lc-image'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.pick([-2, -1.5, -1, -0.5, 0, 0.5]), b = r.pick([-1, -0.5, 0, 0.5, 1, 1.5, 2].filter((x) => x > a + 0.4));
        const cands = [a, b, ...[-1, 1].filter((x) => x > a && x < b)], vals = cands.map(cub), M = Math.max(...vals), xm = cands[vals.indexOf(M)];
        return {
          q: [t`Find the maximum of $f(x) = x^3 - 3x$ on the closed interval $[${n(a)}, ${n(b)}]$.`, t`閉区間 $[${n(a)}, ${n(b)}]$ での $f(x) = x^3 - 3x$ の最大値を求めてください。`],
          a: { type: 'num', v: M },
          hint: ['Compare the values at the ends with the values at the turning points $x = \\pm1$ that lie inside.', '両端での値と、内部にある極値の点 $x = \\pm1$ での値を比べます。'],
          sol: [[t`$f'(x) = 3x^2 - 3$ vanishes at $x = \pm1$; the candidates in $[${n(a)}, ${n(b)}]$ are $${cands.map(n).join(',\\ ')}$.`, t`$f'(x) = 3x^2 - 3$ は $x = \pm1$ で $0$ になり、$[${n(a)}, ${n(b)}]$ での候補は $${cands.map(n).join(',\\ ')}$ です。`],
            [t`Their values are $${vals.map((v) => n(v)).join(',\\ ')}$; the largest is $${n(M)}$, at $x = ${n(xm)}$.`, t`その値は $${vals.map((v) => n(v)).join(',\\ ')}$ で、最大は $x = ${n(xm)}$ での $${n(M)}$ です。`],
            ['The extreme value theorem guarantees that this maximum exists, because the interval is closed and bounded and $f$ is continuous.', '区間が閉じていて有界で、$f$ が連続なので、最大値・最小値の定理によりこの最大値は存在します。']],
          set: { fn: 0, a, b, ends: 0 },
        };
      }
      if (form === 1) {
        const u = r.int(-6, 2), w = u + r.int(3, 8), inside = r.chance(0.6), c = inside ? r.int(u + 1, w - 1) : r.chance(0.5) ? w + r.int(1, 4) : u - r.int(1, 4), swap = r.chance(0.5);
        const fa = swap ? w : u, fb = swap ? u : w;
        return {
          q: [t`$f$ is continuous on $[0, 1]$ with $f(0) = ${fa}$ and $f(1) = ${fb}$. Must $f(x) = ${c}$ have a solution in $[0, 1]$?`, t`$f$ は $[0, 1]$ で連続で、$f(0) = ${fa}$、$f(1) = ${fb}$ です。$f(x) = ${c}$ は $[0, 1]$ に必ず解をもちますか。`],
          a: { type: 'choice', opts: YES, v: inside ? 0 : 1, fixed: true },
          hint: ['The intermediate value theorem only speaks about values between $f(0)$ and $f(1)$.', '中間値の定理が述べているのは、$f(0)$ と $f(1)$ の間の値についてだけです。'],
          sol: inside ? [[t`$${c}$ lies between $${u}$ and $${w}$, the values at the ends.`, t`$${c}$ は両端の値 $${u}$ と $${w}$ の間にあります。`], ['By the intermediate value theorem a continuous function takes every value between its end values, so a solution exists.', '中間値の定理により、連続関数は両端の値の間のすべての値をとるので、解は存在します。']]
            : [[t`$${c}$ lies outside $[${u}, ${w}]$.`, t`$${c}$ は $[${u}, ${w}]$ の外にあります。`], [t`The theorem gives nothing here: $f$ may well stay between $${u}$ and $${w}$ (a straight line does), so a solution need not exist, although it might.`, t`定理はここでは何も言いません。$f$ は $${u}$ と $${w}$ の間にとどまるかもしれず（直線ならそうです）、解は存在するかもしれませんが、必ずあるとは限りません。`]],
        };
      }
      const cross = r.chance(0.6), k = cross ? r.int(-2, 0) : r.int(-2, 1), a = Math.round((k + r.pick([0.1, 0.2, 0.3, 0.4])) * 10) / 10, b = cross ? a + r.pick([0.8, 0.9, 1.1]) : a + r.pick([0.3, 0.4, 0.5]);
      const bb = Math.round(b * 10) / 10, sup = cross ? 1 : bb - k;
      return {
        q: [t`Find $\sup\,\{x - \lfloor x\rfloor : x \in [${n(a)}, ${n(bb)}]\}$, the supremum of the fractional part on this closed interval.`, t`閉区間での小数部分の上限 $\sup\,\{x - \lfloor x\rfloor : x \in [${n(a)}, ${n(bb)}]\}$ を求めてください。`],
        a: { type: 'num', v: sup },
        hint: ['Does the interval contain an integer other than its left end?', '区間は左端以外に整数を含みますか。'],
        sol: cross ? [[t`The interval contains the integer $${k + 1}$, and just to its left the fractional part is $1 - h$ for small $h > 0$.`, t`区間は整数 $${k + 1}$ を含み、そのすぐ左では小数部分は小さな $h > 0$ に対して $1 - h$ です。`], [t`So the supremum is $1$, but it is never attained: at $${k + 1}$ the value drops to $0$. A discontinuous function on a closed interval can miss its supremum.`, t`したがって上限は $1$ ですが、決してとられません。$${k + 1}$ で値は $0$ に落ちます。閉区間上でも不連続な関数は上限をとらないことがあります。`]]
          : [[t`On $[${n(a)}, ${n(bb)}]$ the fractional part is $x - (${k})$, continuous and increasing.`, t`$[${n(a)}, ${n(bb)}]$ で小数部分は $x - (${k})$ で、連続かつ増加です。`], [t`So the supremum is the value at the right end, $${n(bb)} - (${k}) = ${n(sup)}$, and it is attained.`, t`したがって上限は右端での値 $${n(bb)} - (${k}) = ${n(sup)}$ で、実際にとられます。`]],
        set: { fn: 1, a, b: bb, ends: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const c = r.pick([-2.5, -1.5, -1, -0.5, 0.5, 1, 1.5, 2.5]), a = r.pick([-2, -1.5, -1, -0.5, 0]), b = r.pick([0.5, 1, 1.5, 2].filter((x) => x > a));
        const xs = cubRoots(c).filter((x) => x >= a - 1e-9 && x <= b + 1e-9);
        return {
          q: [t`How many solutions does $x^3 - 3x = ${n(c)}$ have in $[${n(a)}, ${n(b)}]$?`, t`$x^3 - 3x = ${n(c)}$ は $[${n(a)}, ${n(b)}]$ にいくつ解をもちますか。`],
          a: { type: 'int', v: xs.length },
          hint: ['$x^3 - 3x$ increases on $(-\\infty, -1]$, decreases on $[-1, 1]$ and increases on $[1, \\infty)$; apply the intermediate value theorem on each monotone piece.', '$x^3 - 3x$ は $(-\\infty, -1]$ で増加、$[-1, 1]$ で減少、$[1, \\infty)$ で増加します。単調な部分ごとに中間値の定理を使います。'],
          sol: [[t`The turning values are $f(-1) = 2$ and $f(1) = -2$, and $f(${n(a)}) = ${n(cub(a))}$, $f(${n(b)}) = ${n(cub(b))}$.`, t`極値は $f(-1) = 2$ と $f(1) = -2$ で、$f(${n(a)}) = ${n(cub(a))}$、$f(${n(b)}) = ${n(cub(b))}$ です。`],
            [t`On each monotone piece inside the interval, $f$ takes the value $${n(c)}$ exactly once if $${n(c)}$ lies between the piece's end values, and not at all otherwise.`, t`区間内の単調な部分ごとに、$${n(c)}$ がその両端の値の間にあればちょうど一度、そうでなければ一度もとりません。`],
            [t`Counting gives ${xs.length} solution${xs.length === 1 ? '' : 's'}${xs.length ? t`: $x \approx ${xs.map(d4).join(',\\ ')}$` : ''}.`, t`数えると ${xs.length} 個${xs.length ? t`で、$x \approx ${xs.map(d4).join(',\\ ')}$ です` : 'です'}。`]],
          set: { fn: 0, a, b, ends: 0, c },
        };
      }
      if (form === 1) {
        const a = r.pick([-2, -1.5, -0.5, 0, 0.5]), b = r.pick([-1, -0.5, 0.5, 1.5, 2].filter((x) => x > a + 0.4));
        const ends = [[a, cub(a)], [b, cub(b)]], ints = [-1, 1].filter((x) => x > a && x < b).map((x) => [x, cub(x)]);
        const all = ends.concat(ints), M = Math.max(...all.map((p) => p[1])), att = ints.some((p) => Math.abs(p[1] - M) < 1e-12);
        return {
          q: [t`Does $f(x) = x^3 - 3x$ attain its supremum on the open interval $(${n(a)}, ${n(b)})$?`, t`$f(x) = x^3 - 3x$ は開区間 $(${n(a)}, ${n(b)})$ で上限をとりますか。`],
          a: { type: 'choice', opts: YES, v: att ? 0 : 1, fixed: true },
          hint: ['Find the maximum on the closed interval, then ask whether some interior point reaches it.', '閉区間での最大値を求めてから、内部の点でその値に達するかを考えます。'],
          sol: [[t`On $[${n(a)}, ${n(b)}]$ the candidates are the ends${ints.length ? t` and $x = ${ints.map((p) => n(p[0])).join(',\\ ')}$` : ''}, with values $${all.map((p) => n(p[1])).join(',\\ ')}$; the maximum is $${n(M)}$.`, t`$[${n(a)}, ${n(b)}]$ での候補は両端${ints.length ? t`と $x = ${ints.map((p) => n(p[0])).join(',\\ ')}$` : ''}で、値は $${all.map((p) => n(p[1])).join(',\\ ')}$、最大は $${n(M)}$ です。`],
            att ? [t`It is reached at an interior turning point, so the open interval keeps it: the supremum $${n(M)}$ is attained.`, t`内部の極値の点でとられるので、開区間でも残ります。上限 $${n(M)}$ はとられます。`]
              : [t`It is reached only at an end, which the open interval leaves out; values approach $${n(M)}$ but never equal it, so the supremum is not attained.`, t`それは開区間が除く端でしかとられません。値は $${n(M)}$ に近づきますが等しくはならないので、上限はとられません。`]],
          set: { fn: 0, a, b, ends: 1 },
        };
      }
      const k = r.int(3, 70);
      let lo = 0, hi = 5; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (m * m * m + m - k > 0) hi = m; else lo = m; }
      const m = Math.floor(lo), g = (x) => x * x * x + x - k;
      return {
        q: [t`The equation $x^3 + x = ${k}$ has exactly one real root. Find the integer $m$ with the root in $[m, m + 1)$.`, t`方程式 $x^3 + x = ${k}$ はちょうど一つの実数解をもちます。解が $[m, m + 1)$ にある整数 $m$ を求めてください。`],
        a: { type: 'int', v: m },
        hint: ['$g(x) = x^3 + x - k$ is continuous and increasing: look for a sign change between consecutive integers.', '$g(x) = x^3 + x - k$ は連続で増加します。連続する整数の間で符号が変わるところを探します。'],
        sol: [[t`Let $g(x) = x^3 + x - ${k}$, increasing because $g'(x) = 3x^2 + 1 > 0$, so there is at most one root.`, t`$g(x) = x^3 + x - ${k}$ とします。$g'(x) = 3x^2 + 1 > 0$ なので増加し、解は高々一つです。`],
          [t`$g(${m}) = ${g(m)} ${g(m) === 0 ? '=' : '<'} 0$ and $g(${m + 1}) = ${g(m + 1)} > 0$.`, t`$g(${m}) = ${g(m)} ${g(m) === 0 ? '=' : '<'} 0$、$g(${m + 1}) = ${g(m + 1)} > 0$ です。`],
          [t`By the intermediate value theorem the root lies in $[${m}, ${m + 1})$; it is $x \approx ${d4(lo)}$.`, t`中間値の定理により、解は $[${m}, ${m + 1})$ にあり、$x \approx ${d4(lo)}$ です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const len = r.pick([1, 2, 4, 3]), d = r.int(3, 7);
        let k = 0; while (len / 2 ** k >= 10 ** -d) k++;
        return {
          q: [t`Bisection starts from an interval of length $${len}$ on which a continuous $f$ changes sign. How many halvings make the interval shorter than $10^{-${d}}$?`, t`連続な $f$ の符号が変わる長さ $${len}$ の区間から二分法を始めます。区間を $10^{-${d}}$ より短くするには、何回半分にすればよいですか。`],
          a: { type: 'int', v: k },
          hint: ['After $k$ halvings the length is $L/2^k$; solve $L/2^k < 10^{-d}$.', '$k$ 回半分にすると長さは $L/2^k$ です。$L/2^k < 10^{-d}$ を解きます。'],
          sol: [[t`We need $${len}/2^k < 10^{-${d}}$, that is $2^k > ${len} \times 10^{${d}}$, so $k > \log_2(${len} \times 10^{${d}}) = ${d4(Math.log2(len * 10 ** d))}$.`, t`$${len}/2^k < 10^{-${d}}$、つまり $2^k > ${len} \times 10^{${d}}$ が必要なので、$k > \log_2(${len} \times 10^{${d}}) = ${d4(Math.log2(len * 10 ** d))}$ です。`],
            [t`The smallest such integer is $k = ${k}$. Each step keeps a half on which $f$ still changes sign, so a root lies within $10^{-${d}}$ of any point of the final interval.`, t`そのような最小の整数は $k = ${k}$ です。各段階で $f$ の符号が変わる半分を残すので、最後の区間のどの点からも $10^{-${d}}$ 以内に解があります。`]],
        };
      }
      if (form === 1) {
        const p = r.pick([-2, -1, -0.5]), q = r.pick([0.5, 1, 2]), A = 1 / p, B = 1 / q;
        return {
          q: [t`Let $f(x) = 1/x$ for $x \ne 0$ and $f(0) = 0$. What is the image $f([${n(p)}, ${n(q)}])$?`, t`$x \ne 0$ で $f(x) = 1/x$、$f(0) = 0$ とします。像 $f([${n(p)}, ${n(q)}])$ はどれですか。`],
          a: { type: 'choice', opts: [[t`$(-\infty, ${n(A)}] \cup \{0\} \cup [${n(B)}, \infty)$`, t`$(-\infty, ${n(A)}] \cup \{0\} \cup [${n(B)}, \infty)$`], [t`$(-\infty, ${n(A)}] \cup [${n(B)}, \infty)$`, t`$(-\infty, ${n(A)}] \cup [${n(B)}, \infty)$`], [t`$[${n(A)}, ${n(B)}]$`, t`$[${n(A)}, ${n(B)}]$`], [t`$(-\infty, \infty)$`, t`$(-\infty, \infty)$`]], v: 0 },
          hint: ['Treat the negative part, the point $0$ and the positive part separately.', '負の部分、点 $0$、正の部分を別々に考えます。'],
          sol: [[t`On $[${n(p)}, 0)$, $1/x$ decreases from $${n(A)}$ to $-\infty$, giving $(-\infty, ${n(A)}]$; on $(0, ${n(q)}]$ it decreases from $+\infty$ to $${n(B)}$, giving $[${n(B)}, \infty)$.`, t`$[${n(p)}, 0)$ では $1/x$ は $${n(A)}$ から $-\infty$ へ減少して $(-\infty, ${n(A)}]$ を与え、$(0, ${n(q)}]$ では $+\infty$ から $${n(B)}$ へ減少して $[${n(B)}, \infty)$ を与えます。`],
            ['The point $0$ adds the value $f(0) = 0$. The image is unbounded and not an interval: on a closed bounded interval the discontinuity at $0$ defeats both the extreme value and the intermediate value theorems.', '点 $0$ は値 $f(0) = 0$ を加えます。像は有界でなく、区間でもありません。閉じた有界区間上でも、$0$ での不連続性が最大値・最小値の定理と中間値の定理の両方を成り立たなくします。']],
          set: { fn: 2, a: p, b: q, ends: 0 },
        };
      }
      const a = r.pick([0.02, 0.03, 0.05, 0.06, 0.08, 0.1]), b = r.pick([0.4, 0.5, 1, 2]);
      const k0 = Math.ceil(1 / (b * Math.PI)), k1 = Math.floor(1 / (a * Math.PI)), cnt = k1 - k0 + 1;
      return {
        q: [t`How many solutions does $\sin(1/x) = 0$ have in $[${n(a)}, ${n(b)}]$?`, t`$\sin(1/x) = 0$ は $[${n(a)}, ${n(b)}]$ にいくつ解をもちますか。`],
        a: { type: 'int', v: cnt },
        hint: ['$\\sin(1/x) = 0$ exactly when $1/x = k\\pi$; count the integers $k$ with $1/b \\le k\\pi \\le 1/a$.', '$\\sin(1/x) = 0$ となるのは $1/x = k\\pi$ のときです。$1/b \\le k\\pi \\le 1/a$ を満たす整数 $k$ を数えます。'],
        sol: [[t`The solutions are $x = \frac{1}{k\pi}$, and $x \in [${n(a)}, ${n(b)}]$ means $${d4(1 / (b * Math.PI))} \le k \le ${d4(1 / (a * Math.PI))}$.`, t`解は $x = \frac{1}{k\pi}$ で、$x \in [${n(a)}, ${n(b)}]$ は $${d4(1 / (b * Math.PI))} \le k \le ${d4(1 / (a * Math.PI))}$ を意味します。`],
          [t`So $k = ${k0}, \ldots, ${k1}$: $${cnt}$ solutions. The count grows like $\frac{1}{\pi a}$ as the left end approaches $0$, where the solutions accumulate.`, t`したがって $k = ${k0}, \ldots, ${k1}$ で、解は $${cnt}$ 個です。左端が $0$ に近づくと個数は $\frac{1}{\pi a}$ のように増え、解は $0$ に集積します。`]],
        set: { fn: 3, a, b, ends: 0, c: 0 },
      };
    },
  ];

  /* ---------------- lc-uniform ---------------- */
  const UC = [
    [t`$x^2$ on $[0, 5]$`, t`$[0, 5]$ 上の $x^2$`, 0, 'a continuous function on a closed bounded interval is uniformly continuous (Heine and Cantor)', '閉じた有界区間上の連続関数は一様連続です（ハイネ・カントールの定理）'],
    [t`$x^2$ on $\mathbb R$`, t`$\mathbb R$ 上の $x^2$`, 1, 'the best $\\delta$ near $x_0$ is about $\\varepsilon/(2|x_0|)$, which tends to $0$', '$x_0$ の近くでの最良の $\\delta$ はおよそ $\\varepsilon/(2|x_0|)$ で、$0$ に近づきます'],
    [t`$\tfrac1x$ on $(0, 1]$`, t`$(0, 1]$ 上の $\tfrac1x$`, 1, 'the points $\\tfrac1k$ and $\\tfrac1{k+1}$ get arbitrarily close while their values differ by $1$', '点 $\\tfrac1k$ と $\\tfrac1{k+1}$ はいくらでも近づくのに、値は $1$ ずつ異なります'],
    [t`$\tfrac1x$ on $[1, \infty)$`, t`$[1, \infty)$ 上の $\tfrac1x$`, 0, 'its slope is at most $1$ in size there, so $\\delta = \\varepsilon$ works everywhere', 'そこでは傾きの大きさが $1$ 以下なので、どこでも $\\delta = \\varepsilon$ でうまくいきます'],
    [t`$\sqrt x$ on $[0, \infty)$`, t`$[0, \infty)$ 上の $\sqrt x$`, 0, '$|\\sqrt x - \\sqrt y| \\le \\sqrt{|x - y|}$, so $\\delta = \\varepsilon^2$ works everywhere', '$|\\sqrt x - \\sqrt y| \\le \\sqrt{|x - y|}$ なので、どこでも $\\delta = \\varepsilon^2$ でうまくいきます'],
    [t`$\sin(x^2)$ on $\mathbb R$`, t`$\mathbb R$ 上の $\sin(x^2)$`, 1, 'the points $\\sqrt{k\\pi}$ and $\\sqrt{k\\pi + \\pi/2}$ get arbitrarily close while the values differ by $1$', '点 $\\sqrt{k\\pi}$ と $\\sqrt{k\\pi + \\pi/2}$ はいくらでも近づくのに、値は $1$ ずつ異なります'],
    [t`$\sin x$ on $\mathbb R$`, t`$\mathbb R$ 上の $\sin x$`, 0, '$|\\sin x - \\sin y| \\le |x - y|$, so $\\delta = \\varepsilon$ works everywhere', '$|\\sin x - \\sin y| \\le |x - y|$ なので、どこでも $\\delta = \\varepsilon$ でうまくいきます'],
    [t`$e^x$ on $\mathbb R$`, t`$\mathbb R$ 上の $e^x$`, 1, 'its slope $e^x$ is unbounded, and $e^{x + h} - e^x = e^x(e^h - 1)$ is large for any fixed $h > 0$ when $x$ is large', '傾き $e^x$ は有界でなく、どんな $h > 0$ を固定しても、$x$ が大きければ $e^{x + h} - e^x = e^x(e^h - 1)$ は大きくなります'],
    [t`$\arctan x$ on $\mathbb R$`, t`$\mathbb R$ 上の $\arctan x$`, 0, 'its slope $\\frac{1}{1 + x^2}$ is at most $1$, so $\\delta = \\varepsilon$ works everywhere', '傾き $\\frac{1}{1 + x^2}$ は $1$ 以下なので、どこでも $\\delta = \\varepsilon$ でうまくいきます'],
    [t`$\ln x$ on $(0, 1]$`, t`$(0, 1]$ 上の $\ln x$`, 1, 'it is unbounded near $0$, and a uniformly continuous function on a bounded interval is bounded', '$0$ の近くで有界でなく、有界区間上の一様連続関数は有界だからです'],
  ];
  const LIP = [
    [t`$\sqrt x$ on $[0, 1]$`, t`$[0, 1]$ 上の $\sqrt x$`, 1, 'its slope $\\frac{1}{2\\sqrt x}$ is unbounded near $0$, but $\\delta = \\varepsilon^2$ works everywhere', '傾き $\\frac{1}{2\\sqrt x}$ は $0$ の近くで有界でありませんが、どこでも $\\delta = \\varepsilon^2$ でうまくいきます'],
    [t`$x^2$ on $[0, 1]$`, t`$[0, 1]$ 上の $x^2$`, 0, '$|x^2 - y^2| = |x + y|\\,|x - y| \\le 2|x - y|$', '$|x^2 - y^2| = |x + y|\\,|x - y| \\le 2|x - y|$ です'],
    [t`$x^2$ on $\mathbb R$`, t`$\mathbb R$ 上の $x^2$`, 2, 'for fixed $h$, $(x + h)^2 - x^2 = 2xh + h^2$ grows without bound', '$h$ を固定すると $(x + h)^2 - x^2 = 2xh + h^2$ は限りなく大きくなります'],
    [t`$|x|$ on $\mathbb R$`, t`$\mathbb R$ 上の $|x|$`, 0, '$\\bigl||x| - |y|\\bigr| \\le |x - y|$', '$\\bigl||x| - |y|\\bigr| \\le |x - y|$ です'],
    [t`$x\sin\tfrac1x$ on $(0, 1]$`, t`$(0, 1]$ 上の $x\sin\tfrac1x$`, 1, 'it extends continuously to $[0, 1]$ with value $0$ at $0$, so it is uniformly continuous, but its slope $\\sin\\tfrac1x - \\tfrac1x\\cos\\tfrac1x$ is unbounded', '$0$ での値を $0$ として $[0, 1]$ に連続に拡張できるので一様連続ですが、傾き $\\sin\\tfrac1x - \\tfrac1x\\cos\\tfrac1x$ は有界でありません'],
    [t`$\sin\tfrac1x$ on $(0, 1]$`, t`$(0, 1]$ 上の $\sin\tfrac1x$`, 2, 'it has no limit at $0$, while a uniformly continuous function on $(0, 1]$ would extend continuously to $0$', '$0$ で極限をもたないのに、$(0, 1]$ 上の一様連続関数なら $0$ まで連続に拡張できるはずだからです'],
    [t`$\tfrac1x$ on $(0, 1]$`, t`$(0, 1]$ 上の $\tfrac1x$`, 2, 'it is unbounded on a bounded interval', '有界区間上で有界でないからです'],
  ];
  Q['lc-uniform'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.nz(-9, 9), b = r.int(-5, 5), eps = r.pick([0.1, 0.03, 0.06, 0.12, 0.3, 0.45]);
        return {
          q: [t`For $f(x) = ${m}x ${b < 0 ? '-' : '+'} ${Math.abs(b)}$ on $\mathbb R$ and $\varepsilon = ${eps}$, what is the largest $\delta$ that works at every point $x_0$?`, t`$\mathbb R$ 上の $f(x) = ${m}x ${b < 0 ? '-' : '+'} ${Math.abs(b)}$ と $\varepsilon = ${eps}$ について、すべての点 $x_0$ で使える最大の $\delta$ はいくらですか。`],
          a: { type: 'num', v: eps / Math.abs(m), show: frac(Math.round(eps * 100), Math.abs(m) * 100) },
          hint: ['For a straight line $|f(x) - f(x_0)| = |m|\\,|x - x_0|$ wherever $x_0$ is.', '直線では、$x_0$ がどこでも $|f(x) - f(x_0)| = |m|\\,|x - x_0|$ です。'],
          sol: [[t`$|f(x) - f(x_0)| = ${Math.abs(m)}\,|x - x_0|$, which is below $${eps}$ exactly when $|x - x_0| < ${eps}/${Math.abs(m)}$.`, t`$|f(x) - f(x_0)| = ${Math.abs(m)}\,|x - x_0|$ で、これが $${eps}$ より小さいのは $|x - x_0| < ${eps}/${Math.abs(m)}$ のときです。`],
            [t`So $\delta = ${d4(eps / Math.abs(m))}$, the same at every $x_0$: a straight line is uniformly continuous.`, t`したがって $\delta = ${d4(eps / Math.abs(m))}$ で、どの $x_0$ でも同じです。直線は一様連続です。`]],
        };
      }
      if (form === 1) {
        const x0 = r.pick([0.5, 1, 1.5, 2, 2.5]), eps = r.pick([0.1, 0.2, 0.3, 0.5, 0.6]), xr = Math.sqrt(x0 * x0 + eps), dl = x0 * x0 >= eps ? x0 - Math.sqrt(x0 * x0 - eps) : Infinity;
        return {
          q: [t`For $f(x) = x^2$ at $x_0 = ${x0}$ with $\varepsilon = ${eps}$, what is the largest $\delta$ with $|f(x) - f(x_0)| < \varepsilon$ whenever $|x - x_0| < \delta$? Give 4 decimals.`, t`$f(x) = x^2$、$x_0 = ${x0}$、$\varepsilon = ${eps}$ について、$|x - x_0| < \delta$ ならば $|f(x) - f(x_0)| < \varepsilon$ となる最大の $\delta$ を小数第 4 位まで求めてください。`],
          a: { type: 'num', v: xr - x0, tol: 6e-5 },
          hint: ['The graph rises faster on the right of $x_0$, so it leaves the band first there.', 'グラフは $x_0$ の右側でより速く上がるので、先にそちらで帯を出ます。'],
          sol: [[t`On the right the graph leaves the band where $x^2 = ${x0 * x0} + ${eps}$, at $x = ${d4(xr)}$, a distance $${d4(xr - x0)}$.`, t`右側ではグラフは $x^2 = ${x0 * x0} + ${eps}$、つまり $x = ${d4(xr)}$ で帯を出て、距離は $${d4(xr - x0)}$ です。`],
            [Number.isFinite(dl) ? t`On the left it leaves at $x = \sqrt{${n(x0 * x0 - eps)}}$, a distance $${d4(dl)}$, which is larger.` : t`On the left $x^2$ would have to fall below $0$, so it never leaves the band there.`, Number.isFinite(dl) ? t`左側では $x = \sqrt{${n(x0 * x0 - eps)}}$ で出て、距離は $${d4(dl)}$ でより大きくなります。` : t`左側では $x^2$ が $0$ より小さくならなければならないので、帯を出ることはありません。`],
            [t`So $\delta = ${d4(xr - x0)}$, close to $\varepsilon/(2x_0) = ${d4(eps / (2 * x0))}$.`, t`したがって $\delta = ${d4(xr - x0)}$ で、$\varepsilon/(2x_0) = ${d4(eps / (2 * x0))}$ に近い値です。`]],
          set: { fn: 0, x0, eps, R: 4 },
        };
      }
      const [en, ja, v, why, wja] = r.pick(UC);
      return {
        q: [t`Is ${en} uniformly continuous?`, t`${ja} は一様連続ですか。`],
        a: { type: 'choice', opts: YES, v, fixed: true },
        hint: ['Ask whether one $\\delta$ can serve every point for a given $\\varepsilon$, or whether the graph gets steeper and steeper.', 'ある $\\varepsilon$ に対して一つの $\\delta$ がすべての点で使えるか、それともグラフがどんどん急になるかを考えます。'],
        sol: [[v === 0 ? t`Yes: ${why}.` : t`No: ${why}.`, v === 0 ? t`はい。${wja}。` : t`いいえ。${wja}。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const R = r.pick([1.5, 2, 2.5, 3, 3.5, 4]), eps = r.pick([0.1, 0.2, 0.25, 0.4, 0.5, 0.8]), d = R - Math.sqrt(R * R - eps);
        return {
          q: [t`For $f(x) = x^2$ on $[0, ${R}]$ and $\varepsilon = ${eps}$, what is the largest $\delta$ that works at every $x_0 \in [0, ${R}]$? Give 4 decimals.`, t`$[0, ${R}]$ 上の $f(x) = x^2$ と $\varepsilon = ${eps}$ について、すべての $x_0 \in [0, ${R}]$ で使える最大の $\delta$ を小数第 4 位まで求めてください。`],
          a: { type: 'num', v: d, tol: 6e-5, show: t`${R} - \sqrt{${n(R * R - eps)}}` },
          hint: ['The graph is steepest at the right end; the worst point sits where the band edge is reached exactly at $x = R$.', 'グラフは右端で最も急です。最悪の点は、帯の縁にちょうど $x = R$ で達するところにあります。'],
          sol: [[t`The best $\delta$ at $x_0$ is the distance to where $x^2 = x_0^2 \pm \varepsilon$, and it shrinks as $x_0$ grows.`, t`$x_0$ での最良の $\delta$ は $x^2 = x_0^2 \pm \varepsilon$ となる点までの距離で、$x_0$ が大きくなるほど小さくなります。`],
            [t`The smallest value comes at $x_0 = \sqrt{R^2 - \varepsilon} = ${d4(Math.sqrt(R * R - eps))}$ (and again at $x_0 = R$, from the left): $\delta = R - \sqrt{R^2 - \varepsilon} = ${d4(d)}$.`, t`最小値は $x_0 = \sqrt{R^2 - \varepsilon} = ${d4(Math.sqrt(R * R - eps))}$ で（左側からは $x_0 = R$ でも）とられ、$\delta = R - \sqrt{R^2 - \varepsilon} = ${d4(d)}$ です。`],
            [t`It is about $\varepsilon/(2R) = ${d4(eps / (2 * R))}$: positive on every bounded interval, but tending to $0$ as $R \to \infty$.`, t`これはおよそ $\varepsilon/(2R) = ${d4(eps / (2 * R))}$ で、有界区間ではいつも正ですが、$R \to \infty$ で $0$ に近づきます。`]],
          set: { fn: 0, eps, R },
        };
      }
      if (form === 1) {
        const R = r.pick([1.5, 2, 2.5, 3, 4]), eps = r.pick([0.1, 0.2, 0.3, 0.5]), d = eps / (R * (R - eps));
        return {
          q: [t`For $f(x) = \tfrac1x$ on $[${frac(10, R * 10)}, 3]$ and $\varepsilon = ${eps}$, what is the largest $\delta$ that works at every $x_0$ of the interval? Give 4 decimals.`, t`$[${frac(10, R * 10)}, 3]$ 上の $f(x) = \tfrac1x$ と $\varepsilon = ${eps}$ について、区間のすべての $x_0$ で使える最大の $\delta$ を小数第 4 位まで求めてください。`],
          a: { type: 'num', v: d, tol: 6e-5, show: frac(2 * Math.round(eps * 10), Math.round(2 * R) * (5 * Math.round(2 * R) - Math.round(eps * 10))) },
          hint: ['The graph is steepest at the left end $x_0 = 1/R$; there it can only leave the band on the right.', 'グラフは左端 $x_0 = 1/R$ で最も急で、そこでは右側でしか帯を出られません。'],
          sol: [[t`At $x_0 = \tfrac1{${R}}$, $f(x_0) = ${R}$ and the graph leaves the band where $\tfrac1x = ${R} - ${eps}$, at $x = ${d4(1 / (R - eps))}$.`, t`$x_0 = \tfrac1{${R}}$ では $f(x_0) = ${R}$ で、グラフは $\tfrac1x = ${R} - ${eps}$、つまり $x = ${d4(1 / (R - eps))}$ で帯を出ます。`],
            [t`So $\delta = \frac{1}{R - \varepsilon} - \frac1R = \frac{\varepsilon}{R(R - \varepsilon)} = ${d4(d)}$, and every other $x_0$ allows a larger $\delta$.`, t`したがって $\delta = \frac{1}{R - \varepsilon} - \frac1R = \frac{\varepsilon}{R(R - \varepsilon)} = ${d4(d)}$ で、ほかのどの $x_0$ でもより大きな $\delta$ が使えます。`],
            ['As the interval reaches towards $0$ this shrinks like $\\varepsilon/R^2$: that is why $\\tfrac1x$ is not uniformly continuous on $(0, 3]$.', '区間が $0$ に向かって伸びると、これは $\\varepsilon/R^2$ のように小さくなります。これが $\\tfrac1x$ が $(0, 3]$ で一様連続でない理由です。']],
          set: { fn: 1, eps, R },
        };
      }
      const s = r.pick([1, 1.5, 2]), x0 = s * s, eps = r.pick([0.1, 0.2, 0.3, 0.4]), d = 2 * eps * s - eps * eps;
      return {
        q: [t`For $f(x) = \sqrt x$ at $x_0 = ${x0}$ with $\varepsilon = ${eps}$, what is the largest $\delta$ with $|\sqrt x - \sqrt{x_0}| < \varepsilon$ whenever $|x - x_0| < \delta$, $x \ge 0$?`, t`$f(x) = \sqrt x$、$x_0 = ${x0}$、$\varepsilon = ${eps}$ について、$x \ge 0$、$|x - x_0| < \delta$ ならば $|\sqrt x - \sqrt{x_0}| < \varepsilon$ となる最大の $\delta$ はいくらですか。`],
        a: { type: 'num', v: d },
        hint: ['$\\sqrt x$ is concave, so it falls faster on the left: compare $(\\sqrt{x_0} \\pm \\varepsilon)^2$ with $x_0$.', '$\\sqrt x$ は上に凸なので、左側でより速く下がります。$(\\sqrt{x_0} \\pm \\varepsilon)^2$ と $x_0$ を比べます。'],
        sol: [[t`The band is left at $\sqrt x = ${s} \pm ${eps}$, that is at $x = ${n((s + eps) ** 2)}$ and $x = ${n((s - eps) ** 2)}$.`, t`帯を出るのは $\sqrt x = ${s} \pm ${eps}$、つまり $x = ${n((s + eps) ** 2)}$ と $x = ${n((s - eps) ** 2)}$ です。`],
          [t`The distances are $${n((s + eps) ** 2 - x0)}$ and $${n(x0 - (s - eps) ** 2)}$; the smaller, $2\varepsilon\sqrt{x_0} - \varepsilon^2 = ${n(d)}$, is $\delta$.`, t`距離は $${n((s + eps) ** 2 - x0)}$ と $${n(x0 - (s - eps) ** 2)}$ で、小さいほうの $2\varepsilon\sqrt{x_0} - \varepsilon^2 = ${n(d)}$ が $\delta$ です。`],
          [t`It is at least $\varepsilon^2 = ${n(eps * eps)}$ for every $x_0$, which is why $\sqrt x$ is uniformly continuous on $[0, \infty)$.`, t`どの $x_0$ でも $\varepsilon^2 = ${n(eps * eps)}$ 以上であり、これが $\sqrt x$ が $[0, \infty)$ で一様連続である理由です。`]],
        set: { fn: 2, x0, eps, R: 4 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const eps = r.pick([0.2, 0.25, 0.4, 0.5, 0.8, 1]);
        return {
          q: [t`For $f(x) = \tfrac1x$ on $[r, 3]$ with $\varepsilon = ${eps}$ and $0 < r \le 0.7$, find the best uniform $\delta$ as a function of $r$.`, t`$\varepsilon = ${eps}$、$0 < r \le 0.7$ として、$[r, 3]$ 上の $f(x) = \tfrac1x$ について、最良の一様な $\delta$ を $r$ の関数として求めてください。`],
          a: { type: 'expr', v: `${eps}*r^2/(1-${eps}*r)`, vars: ['r'], dom: { r: [0.1, 0.7] }, lhs: [t`$\delta(r) =$`, t`$\delta(r) =$`] },
          hint: ['The worst point is the left end $x_0 = r$; find where $\\tfrac1x = \\tfrac1r - \\varepsilon$.', '最悪の点は左端 $x_0 = r$ です。$\\tfrac1x = \\tfrac1r - \\varepsilon$ となる点を求めます。'],
          sol: [[t`At $x_0 = r$ the graph leaves the band on the right where $\tfrac1x = \tfrac1r - ${eps}$, at $x = \frac{r}{1 - ${eps}r}$ (inside $[r, 3]$ because $r \le 0.7$).`, t`$x_0 = r$ では、グラフは右側で $\tfrac1x = \tfrac1r - ${eps}$ となる $x = \frac{r}{1 - ${eps}r}$ で帯を出ます（$r \le 0.7$ なので $[r, 3]$ の中です）。`],
            [t`So $\delta(r) = \frac{r}{1 - ${eps}r} - r = \frac{${eps}\,r^2}{1 - ${eps}\,r}$; every other $x_0$ allows more.`, t`したがって $\delta(r) = \frac{r}{1 - ${eps}r} - r = \frac{${eps}\,r^2}{1 - ${eps}\,r}$ で、ほかのどの $x_0$ でもより大きくとれます。`],
            [t`As $r \to 0$, $\delta(r) \approx ${eps}\,r^2 \to 0$: on $(0, 3]$ no single $\delta$ works, so $\tfrac1x$ is continuous there but not uniformly continuous.`, t`$r \to 0$ で $\delta(r) \approx ${eps}\,r^2 \to 0$ となります。$(0, 3]$ ではどの一つの $\delta$ もうまくいかないので、$\tfrac1x$ はそこで連続ですが一様連続ではありません。`]],
        };
      }
      if (form === 1) {
        const eps = r.pick([0.2, 0.4, 0.5, 1]), dd = r.pick([0.02, 0.05, 0.1]), R = (eps + dd * dd) / (2 * dd);
        return {
          q: [t`For $f(x) = x^2$ on $[0, R]$ with $\varepsilon = ${eps}$, the best uniform $\delta$ is $R - \sqrt{R^2 - \varepsilon}$. For which $R$ is it exactly $${dd}$?`, t`$[0, R]$ 上の $f(x) = x^2$ と $\varepsilon = ${eps}$ では、最良の一様な $\delta$ は $R - \sqrt{R^2 - \varepsilon}$ です。これがちょうど $${dd}$ になる $R$ はいくらですか。`],
          a: { type: 'num', v: R },
          hint: ['Isolate the square root and square.', '平方根を片側に移してから 2 乗します。'],
          sol: [[t`$\sqrt{R^2 - ${eps}} = R - ${dd}$ gives $R^2 - ${eps} = R^2 - ${2 * dd}R + ${n(dd * dd)}$.`, t`$\sqrt{R^2 - ${eps}} = R - ${dd}$ から $R^2 - ${eps} = R^2 - ${2 * dd}R + ${n(dd * dd)}$ です。`],
            [t`So $R = \frac{\varepsilon + \delta^2}{2\delta} = ${n(R)}$. Halving $\delta$ roughly doubles $R$: the domain on which a given $\delta$ serves is bounded, and no $\delta$ serves all of $[0, \infty)$.`, t`したがって $R = \frac{\varepsilon + \delta^2}{2\delta} = ${n(R)}$ です。$\delta$ を半分にすると $R$ はほぼ 2 倍になります。与えられた $\delta$ が使える定義域は有界で、$[0, \infty)$ 全体で使える $\delta$ はありません。`]],
        };
      }
      const [en, ja, v, why, wja] = r.pick(LIP);
      const opts = [['Lipschitz, hence uniformly continuous', 'リプシッツ連続（したがって一様連続）'], ['Uniformly continuous but not Lipschitz', '一様連続だがリプシッツ連続でない'], ['Continuous but not uniformly continuous', '連続だが一様連続でない']];
      return {
        q: [t`Classify ${en}.`, t`${ja} を分類してください。`],
        a: { type: 'choice', opts, v, fixed: true },
        hint: ['Lipschitz means $|f(x) - f(y)| \\le K|x - y|$, a bounded slope; uniform continuity only asks for one $\\delta$ per $\\varepsilon$.', 'リプシッツ連続とは $|f(x) - f(y)| \\le K|x - y|$、つまり傾きが有界なことです。一様連続性は、各 $\\varepsilon$ に一つの $\\delta$ を求めるだけです。'],
        sol: [[t`${opts[v][0]}: ${why}.`, t`${opts[v][1]}です。${wja}。`], ['Lipschitz implies uniformly continuous with $\\delta = \\varepsilon/K$, which implies continuous; neither arrow reverses.', 'リプシッツ連続なら $\\delta = \\varepsilon/K$ として一様連続で、一様連続なら連続です。どちらの矢印も逆は成り立ちません。']],
      };
    },
  ];

  /* ---------------- lc-darboux ---------------- */
  const MONO = [
    [t`x^2`, (x) => x * x, '2*x'], [t`x^3`, (x) => x ** 3, '3*x^2'], [t`\sqrt x`, Math.sqrt, ''], [t`e^x`, Math.exp, ''], [t`2x + 1`, (x) => 2 * x + 1, ''],
  ];
  const INTEG = [
    [t`a monotone function on $[0, 1]$`, t`$[0, 1]$ 上の単調関数`, 0, 'for the uniform partition $U - L = |f(1) - f(0)|/n \\to 0$', '等分割で $U - L = |f(1) - f(0)|/n \\to 0$ となるからです'],
    [t`a bounded function on $[0, 1]$ with discontinuities only at the points $\tfrac1k$`, t`点 $\tfrac1k$ でだけ不連続な $[0, 1]$ 上の有界関数`, 0, 'its discontinuities form a countable set, of measure zero (Lebesgue\'s criterion); concretely, a short interval near $0$ covers all but finitely many of them', '不連続点は可算集合で測度 $0$ だからです（ルベーグの判定法）。具体的には、$0$ の近くの短い区間が有限個を除くすべてを覆います'],
    [t`Dirichlet's function $\mathbf 1_{\mathbb Q}$ on $[0, 1]$`, t`$[0, 1]$ 上のディリクレの関数 $\mathbf 1_{\mathbb Q}$`, 1, 'every piece of every partition contains rationals and irrationals, so $U = 1$ and $L = 0$ always', 'どの分割のどの区間にも有理数と無理数があるので、いつも $U = 1$、$L = 0$ だからです'],
    [t`$f(x) = \tfrac1x$ on $(0, 1]$, $f(0) = 0$`, t`$(0, 1]$ で $f(x) = \tfrac1x$、$f(0) = 0$`, 1, 'it is unbounded, so the first piece of every partition has supremum $+\\infty$; Riemann integrability requires boundedness', '有界でないので、どの分割でも最初の区間の上限が $+\\infty$ になります。リーマン積分可能であるには有界性が必要です'],
    [t`$\sin\tfrac1x$ on $(0, 1]$, $f(0) = 0$`, t`$(0, 1]$ で $\sin\tfrac1x$、$f(0) = 0$`, 0, 'it is bounded and discontinuous only at $0$: the first piece contributes at most $2\\times$ its width, and the rest is continuous', '有界で、不連続なのは $0$ だけだからです。最初の区間の寄与はその幅の $2$ 倍以下で、残りは連続です'],
    [t`Thomae's function on $[0, 1]$`, t`$[0, 1]$ 上のトマエの関数`, 0, 'only finitely many points have $f \\ge \\varepsilon$, so a fine partition makes $U < 2\\varepsilon$ while $L = 0$', '$f \\ge \\varepsilon$ となる点は有限個しかないので、十分細かい分割で $L = 0$ のまま $U < 2\\varepsilon$ にできるからです'],
    [t`$\mathbf 1_{\mathbb Q}(x)\cdot x$ on $[0, 1]$`, t`$[0, 1]$ 上の $\mathbf 1_{\mathbb Q}(x)\cdot x$`, 1, 'it is discontinuous at every $x > 0$, a set of positive measure; on each piece $M_k - m_k$ is the right end, so $U - L = U \\ge \\tfrac12$', '$x > 0$ のすべてで不連続で、これは測度が正の集合だからです。各区間で $M_k - m_k$ は右端の値なので $U - L = U \\ge \\tfrac12$ です'],
  ];
  Q['lc-darboux'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const ai = r.int(1, 9), bi0 = r.int(1, 8), al = ai / 10, be = (bi0 >= ai ? bi0 + 1 : bi0) / 10, m = r.int(1, 30), c = r.pick([[t`\tfrac{1}{\sqrt2}`, Math.SQRT1_2], [t`\tfrac{1}{\pi}`, 1 / Math.PI], [t`\tfrac{1}{e}`, 1 / Math.E]]);
        const diff = Math.abs(be - al) / m;
        return {
          q: [t`$f = ${al}$ on $[0, ${c[0]})$ and $f = ${be}$ on $[${c[0]}, 1]$. For the partition of $[0, 1]$ into $n = ${m}$ equal pieces, find $U - L$.`, t`$[0, ${c[0]})$ で $f = ${al}$、$[${c[0]}, 1]$ で $f = ${be}$ とします。$[0, 1]$ を $n = ${m}$ 等分する分割で $U - L$ を求めてください。`],
          a: { type: 'num', v: diff },
          hint: ['Only a piece that contains the jump has $M_k \\ne m_k$.', '跳びを含む区間だけで $M_k \\ne m_k$ となります。'],
          sol: [[t`$${c[0]}$ is irrational, so it is not a grid point and lies inside exactly one piece, of width $\tfrac1{${m}}$.`, t`$${c[0]}$ は無理数なので格子点ではなく、幅 $\tfrac1{${m}}$ のちょうど一つの区間の内部にあります。`],
            [t`There $M_k - m_k = |${be} - ${al}| = ${n(Math.abs(be - al))}$, and elsewhere $0$, so $U - L = ${n(Math.abs(be - al))}/${m} = ${n(diff)}$.`, t`そこで $M_k - m_k = |${be} - ${al}| = ${n(Math.abs(be - al))}$、それ以外では $0$ なので、$U - L = ${n(Math.abs(be - al))}/${m} = ${n(diff)}$ です。`]],
          set: c[1] === Math.SQRT1_2 && al === 0.3 && be === 0.8 ? { fn: 1, n: m } : undefined,
        };
      }
      if (form === 1) {
        const [tex, f] = r.pick(MONO), m = r.int(2, 40), diff = (f(1) - f(0)) / m;
        return {
          q: [t`For $f(x) = ${tex}$ on $[0, 1]$ and the partition into $n = ${m}$ equal pieces, find $U - L$.`, t`$[0, 1]$ 上の $f(x) = ${tex}$ と、$n = ${m}$ 等分する分割について、$U - L$ を求めてください。`],
          a: { type: 'num', v: diff },
          hint: ['For an increasing function the supremum on a piece is at its right end and the infimum at its left end.', '増加関数では、区間での上限は右端に、下限は左端にあります。'],
          sol: [[t`$f$ increases, so $M_k - m_k = f(x_k) - f(x_{k-1})$ on each piece of width $\tfrac1{${m}}$.`, t`$f$ は増加するので、幅 $\tfrac1{${m}}$ の各区間で $M_k - m_k = f(x_k) - f(x_{k-1})$ です。`],
            [t`The sum telescopes: $U - L = \tfrac1{${m}}\bigl(f(1) - f(0)\bigr) = ${n(f(1) - f(0))}/${m} = ${n(diff)}$, which tends to $0$, so $f$ is integrable.`, t`和は打ち消し合って $U - L = \tfrac1{${m}}\bigl(f(1) - f(0)\bigr) = ${n(f(1) - f(0))}/${m} = ${n(diff)}$ となり、$0$ に近づくので $f$ は積分可能です。`]],
        };
      }
      const m = r.int(2, 60);
      return {
        q: [t`For Dirichlet's function ($1$ on rationals, $0$ on irrationals) on $[0, 1]$ and the partition into $${m}$ equal pieces, find $U$ and $L$.`, t`$[0, 1]$ 上のディリクレの関数（有理数で $1$、無理数で $0$）と、$${m}$ 等分する分割について、$U$ と $L$ を求めてください。`],
        a: { type: 'tuple', v: [1, 0], labels: ['$U$', '$L$'] },
        hint: ['Every interval of positive length contains both rationals and irrationals.', '長さが正のどんな区間にも、有理数と無理数の両方があります。'],
        sol: [['On each piece $M_k = 1$ and $m_k = 0$, because rationals and irrationals are both dense.', '有理数も無理数も稠密なので、各区間で $M_k = 1$、$m_k = 0$ です。'], [t`So $U = \sum 1\cdot\tfrac1{${m}} = 1$ and $L = 0$, for this and every other partition: the upper and lower integrals are $1$ and $0$, and $f$ is not Riemann integrable.`, t`したがってこの分割でもほかのどの分割でも $U = \sum 1\cdot\tfrac1{${m}} = 1$、$L = 0$ です。上積分と下積分は $1$ と $0$ で、$f$ はリーマン積分可能ではありません。`]],
        set: { fn: 3, n: m },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.int(2, 6); let U = 0, Lo = 0; for (let k = 0; k < m; k++) { Lo += k * k; U += (k + 1) * (k + 1); }
        return {
          q: [t`For $f(x) = x^2$ on $[0, 1]$ and the partition into $${m}$ equal pieces, find the upper sum $U$ and the lower sum $L$.`, t`$[0, 1]$ 上の $f(x) = x^2$ と、$${m}$ 等分する分割について、上の和 $U$ と下の和 $L$ を求めてください。`],
          a: { type: 'tuple', v: [U / m ** 3, Lo / m ** 3], labels: ['$U$', '$L$'] },
          hint: ['On $[\\tfrac{k-1}{n}, \\tfrac kn]$ the supremum of $x^2$ is $(\\tfrac kn)^2$ and the infimum $(\\tfrac{k-1}{n})^2$.', '$[\\tfrac{k-1}{n}, \\tfrac kn]$ で $x^2$ の上限は $(\\tfrac kn)^2$、下限は $(\\tfrac{k-1}{n})^2$ です。'],
          sol: [[t`$U = \frac{1}{${m}}\sum_{k=1}^{${m}}\bigl(\tfrac{k}{${m}}\bigr)^2 = \frac{${U}}{${m ** 3}} = ${d4(U / m ** 3)}$.`, t`$U = \frac{1}{${m}}\sum_{k=1}^{${m}}\bigl(\tfrac{k}{${m}}\bigr)^2 = \frac{${U}}{${m ** 3}} = ${d4(U / m ** 3)}$ です。`],
            [t`$L = \frac{1}{${m}}\sum_{k=0}^{${m - 1}}\bigl(\tfrac{k}{${m}}\bigr)^2 = \frac{${Lo}}{${m ** 3}} = ${d4(Lo / m ** 3)}$.`, t`$L = \frac{1}{${m}}\sum_{k=0}^{${m - 1}}\bigl(\tfrac{k}{${m}}\bigr)^2 = \frac{${Lo}}{${m ** 3}} = ${d4(Lo / m ** 3)}$ です。`],
            [t`They bracket $\int_0^1 x^2\,dx = \tfrac13$, and $U - L = \tfrac1{${m}}$ shrinks as the partition is refined.`, t`両者は $\int_0^1 x^2\,dx = \tfrac13$ をはさみ、$U - L = \tfrac1{${m}}$ は分割を細かくすると小さくなります。`]],
        };
      }
      if (form === 1) {
        const m = 4 * r.int(1, 30);
        return {
          q: [t`For $f(x) = \tfrac12 + \tfrac25\sin 2\pi x$ on $[0, 1]$ and the partition into $n = ${m}$ equal pieces, find $U - L$.`, t`$[0, 1]$ 上の $f(x) = \tfrac12 + \tfrac25\sin 2\pi x$ と、$n = ${m}$ 等分する分割について、$U - L$ を求めてください。`],
          a: { type: 'num', v: 1.6 / m, show: frac(8, 5 * m) },
          hint: ['Because $4 \\mid n$, the turning points $\\tfrac14$ and $\\tfrac34$ are grid points, so $f$ is monotone on every piece.', '$4 \\mid n$ なので極値の点 $\\tfrac14$ と $\\tfrac34$ は格子点で、$f$ はどの区間でも単調です。'],
          sol: [[t`On a monotone piece $M_k - m_k = |f(x_k) - f(x_{k-1})|$, so $U - L = \tfrac1n\sum|f(x_k) - f(x_{k-1})|$.`, t`単調な区間では $M_k - m_k = |f(x_k) - f(x_{k-1})|$ なので、$U - L = \tfrac1n\sum|f(x_k) - f(x_{k-1})|$ です。`],
            ['The sum is the total variation: $f$ rises $0.4$, falls $0.8$ and rises $0.4$, so it is $1.6$.', '和は全変動で、$f$ は $0.4$ 上がり、$0.8$ 下がり、$0.4$ 上がるので $1.6$ です。'],
            [t`$U - L = 1.6/${m} = ${n(1.6 / m)}$.`, t`$U - L = 1.6/${m} = ${n(1.6 / m)}$ です。`]],
          set: { fn: 0, n: m },
        };
      }
      const m = r.int(2, 8); const qs = []; for (let k = 0; k < m; k++) qs.push(minDen(k, m));
      const num = qs.reduce((s, q) => s + 1 / q, 0) / m;
      return {
        q: [t`Thomae's function is $\tfrac1q$ at $\tfrac pq$ in lowest terms and $0$ at irrationals. Find the upper sum $U$ on $[0, 1]$ for the partition into $${m}$ equal pieces.`, t`トマエの関数は、既約分数 $\tfrac pq$ で $\tfrac1q$、無理数で $0$ です。$[0, 1]$ を $${m}$ 等分する分割での上の和 $U$ を求めてください。`],
        a: { type: 'num', v: num },
        hint: ['On each piece the supremum is $\\tfrac1q$ for the smallest denominator $q$ of a fraction in the piece, endpoints included.', '各区間での上限は、端点も含めてその区間にある分数の最小の分母 $q$ についての $\\tfrac1q$ です。'],
        sol: [[t`The smallest denominators on the pieces $[\tfrac{k}{${m}}, \tfrac{k+1}{${m}}]$ are $${qs.join(',\\ ')}$.`, t`各区間 $[\tfrac{k}{${m}}, \tfrac{k+1}{${m}}]$ での最小の分母は $${qs.join(',\\ ')}$ です。`],
          [t`So $U = \tfrac1{${m}}\bigl(${qs.map((q) => (q === 1 ? '1' : t`\tfrac1{${q}}`)).join(' + ')}\bigr) = ${d4(num)}$, while $L = 0$ because every piece contains irrationals.`, t`したがって $U = \tfrac1{${m}}\bigl(${qs.map((q) => (q === 1 ? '1' : t`\tfrac1{${q}}`)).join(' + ')}\bigr) = ${d4(num)}$ で、どの区間にも無理数があるので $L = 0$ です。`]],
        set: { fn: 2, n: m },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [tex, f] = r.pick(MONO), tol = r.pick([0.01, 0.005, 0.002, 0.001]), V = f(1) - f(0); let m = 1; while (V / m >= tol) m++;
        return {
          q: [t`For $f(x) = ${tex}$ on $[0, 1]$, what is the smallest number $n$ of equal pieces with $U - L < ${tol}$?`, t`$[0, 1]$ 上の $f(x) = ${tex}$ について、$U - L < ${tol}$ となる等分の数 $n$ の最小値はいくらですか。`],
          a: { type: 'int', v: m },
          hint: ['For a monotone function $U - L = |f(1) - f(0)|/n$ on the uniform partition.', '単調関数では、等分割で $U - L = |f(1) - f(0)|/n$ です。'],
          sol: [[t`$U - L = \frac{f(1) - f(0)}{n} = \frac{${d4(V)}}{n}$, and this is below $${tol}$ when $n > ${d4(V / tol)}$.`, t`$U - L = \frac{f(1) - f(0)}{n} = \frac{${d4(V)}}{n}$ で、これが $${tol}$ より小さいのは $n > ${d4(V / tol)}$ のときです。`],
            [t`The smallest such $n$ is $${m}$. Every tolerance can be met in this way, which is the proof that monotone functions are integrable.`, t`そのような最小の $n$ は $${m}$ です。どんな許容誤差もこのように達成できることが、単調関数が積分可能であることの証明です。`]],
        };
      }
      if (form === 1) {
        const m = r.int(2, 9); let cnt = 1; for (let q = 1; q <= m; q++) cnt += phi(q);
        return {
          q: [t`How many points $x \in [0, 1]$ have Thomae's function $f(x) \ge \tfrac1{${m}}$?`, t`$[0, 1]$ の点 $x$ でトマエの関数が $f(x) \ge \tfrac1{${m}}$ となるものはいくつありますか。`],
          a: { type: 'int', v: cnt },
          hint: ['$f(x) \\ge \\tfrac1m$ exactly at the fractions $\\tfrac pq$ in lowest terms with $q \\le m$; count them with Euler\'s $\\varphi$.', '$f(x) \\ge \\tfrac1m$ となるのは、$q \\le m$ の既約分数 $\\tfrac pq$ のときだけです。オイラーの $\\varphi$ で数えます。'],
          sol: [[t`For $q = 1$ there are two points, $0$ and $1$; for each $q \ge 2$ there are $\varphi(q)$ fractions $\tfrac pq$ in lowest terms in $(0, 1)$.`, t`$q = 1$ では $0$ と $1$ の二点、$q \ge 2$ では $(0, 1)$ に既約分数 $\tfrac pq$ が $\varphi(q)$ 個あります。`],
            [t`Total: $1 + \sum_{q=1}^{${m}}\varphi(q) = ${cnt}$. Only finitely many points stick up above any level $\varepsilon$; covering them with tiny pieces makes $U < 2\varepsilon$, so Thomae's function is integrable with integral $0$.`, t`合計 $1 + \sum_{q=1}^{${m}}\varphi(q) = ${cnt}$ 個です。どの水準 $\varepsilon$ でも、それを超える点は有限個しかありません。それらを小さな区間で覆うと $U < 2\varepsilon$ となるので、トマエの関数は積分可能で、積分は $0$ です。`]],
        };
      }
      const [en, ja, v, why, wja] = r.pick(INTEG);
      return {
        q: [t`Is ${en} Riemann integrable?`, t`${ja} はリーマン積分可能ですか。`],
        a: { type: 'choice', opts: YES, v, fixed: true },
        hint: ['Lebesgue\'s criterion: a bounded function on $[a, b]$ is Riemann integrable exactly when its discontinuities form a set of measure zero.', 'ルベーグの判定法：$[a, b]$ 上の有界関数がリーマン積分可能であるのは、不連続点の集合が測度 $0$ のときで、そのときに限ります。'],
        sol: [[v === 0 ? t`Yes: ${why}.` : t`No: ${why}.`, v === 0 ? t`はい。${wja}。` : t`いいえ。${wja}。`]],
      };
    },
  ];
})();
