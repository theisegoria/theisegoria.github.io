'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const PI = Math.PI, TAU = 2 * PI;
  const YES = ['Yes', 'はい'], NO = ['No', 'いいえ'];

  /* ---------------- top-heine-borel ---------------- */
  // the sets for "is it compact?": TeX, compact?, reason en/ja, controls
  const SETS = (r) => {
    const a = r.int(-3, 1), b = a + r.int(1, 4), R = r.int(2, 6), c = b + r.int(1, 3), d = c + r.int(1, 2);
    return [
      [`[${a},${b}]`, true, 'It is closed and bounded in $\\mathbb R$.', '$\\mathbb R$ の有界閉集合です。'],
      [`(${a},${b})`, false, `It is bounded but not closed: the endpoints $${a}$ and $${b}$ are limit points that are missing.`, `有界ですが閉じていません。端点 $${a}$ と $${b}$ は極限点なのに含まれていません。`],
      [`[${a},\\infty)`, false, 'It is closed but not bounded: the cover by $(-\\infty, n)$, $n=1,2,\\dots$ has no finite subcover.', '閉じていますが有界ではありません。$(-\\infty, n)$（$n=1,2,\\dots$）による被覆は有限部分被覆をもちません。'],
      ['\\{0\\}\\cup\\{1/n : n\\ge1\\}', true, 'It is bounded, and closed because it contains its only limit point $0$.', '有界で、ただ一つの極限点 $0$ を含むので閉じています。'],
      ['\\{1/n : n\\ge1\\}', false, 'It is bounded but not closed: $0$ is a limit point outside the set.', '有界ですが閉じていません。$0$ は集合の外にある極限点です。'],
      [`\\{(x,y): x^2+y^2\\le ${R * R}\\}`, true, 'A closed disc is closed and bounded in $\\mathbb R^2$.', '閉円板は $\\mathbb R^2$ の有界閉集合です。'],
      [`\\{(x,y): x^2+y^2< ${R * R}\\}`, false, 'An open disc is bounded but not closed: points of the circle are limit points outside it.', '開円板は有界ですが閉じていません。円周上の点は外にある極限点です。'],
      ['\\mathbb Z', false, 'It is closed but unbounded: the open sets $(k-\\tfrac12,k+\\tfrac12)$ cover it and none can be dropped.', '閉じていますが有界ではありません。開集合 $(k-\\tfrac12,k+\\tfrac12)$ で覆え、どれも取り除けません。'],
      [`[${a},${b}]\\cup[${c},${d}]`, true, 'A finite union of closed bounded intervals is closed and bounded.', '有界閉区間の有限個の和集合は有界閉集合です。'],
      ['\\mathbb Q\\cap[0,1]', false, 'It is bounded but not closed: every irrational number in $[0,1]$ is a limit point outside it.', '有界ですが閉じていません。$[0,1]$ のどの無理数も、外にある極限点です。'],
      ['\\{(x,y): xy=1\\}', false, 'The hyperbola is closed but unbounded.', '双曲線は閉じていますが有界ではありません。'],
      [`\\{(x,y,z): x^2+y^2+z^2=${R * R}\\}`, true, 'A sphere is closed and bounded in $\\mathbb R^3$.', '球面は $\\mathbb R^3$ の有界閉集合です。'],
    ];
  };
  // Lebesgue number of a finite cover of [0,1] by open intervals [[L,R],...]
  function lebesgue(iv) {
    const f = (x) => Math.max(...iv.map(([a, b]) => Math.min(x - a, b - x)));
    const cand = [0, 1]; for (const [a] of iv) for (const [, b] of iv) cand.push((a + b) / 2);
    return Math.min(...cand.filter((x) => x >= 0 && x <= 1).map(f));
  }
  const rho = (s) => (1 - 0.8 * s) / (1 + s);
  Q['top-heine-borel'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [set, cpt, en, ja] = r.pick(SETS(r));
        return {
          q: [`Is the set $${set}$ compact?`, `集合 $${set}$ はコンパクトですか。`],
          a: { type: 'choice', opts: [YES, NO], v: cpt ? 0 : 1, fixed: true },
          hint: ['In $\\mathbb R^n$, the Heine–Borel theorem says: compact exactly when closed and bounded.', '$\\mathbb R^n$ では、ハイネ・ボレルの定理により、コンパクトであることと有界閉集合であることは同じです。'],
          sol: [[en, ja], [cpt ? 'So every open cover of it has a finite subcover: it is compact.' : 'So some open cover has no finite subcover: it is not compact.', cpt ? 'したがってどの開被覆も有限部分被覆をもち、コンパクトです。' : 'したがって有限部分被覆をもたない開被覆があり、コンパクトではありません。']],
        };
      }
      if (form === 1) {
        const a = r.pick([0.3, 0.07, 0.15, 0.045, 0.012, 0.22, 0.034, 0.0085, 0.11, 0.026]), N = Math.floor(1 / a) + 1;
        return {
          q: [`The sets $U_n=(1/n,\\,1)$, $n=1,2,3,\\dots$, cover $(0,1)$. What is the smallest $n$ with $${n(a)}\\in U_n$?`, `集合 $U_n=(1/n,\\,1)$（$n=1,2,3,\\dots$）は $(0,1)$ を覆います。$${n(a)}\\in U_n$ となる最小の $n$ はいくつですか。`],
          a: { type: 'int', v: N },
          hint: ['You need $1/n<x$, that is $n>1/x$.', '$1/n<x$、つまり $n>1/x$ が必要です。'],
          sol: [[`$1/${n(a)}=${n(1 / a, 4)}$, so the smallest integer $n$ above it is $${N}$.`, `$1/${n(a)}=${n(1 / a, 4)}$ なので、これより大きい最小の整数 $n$ は $${N}$ です。`],
            ['Points closer to $0$ need ever larger $n$, which is why no finite subfamily covers $(0,1)$.', '$0$ に近い点ほど大きな $n$ が必要になります。これが、有限個の部分族では $(0,1)$ を覆えない理由です。']],
        };
      }
      const s = r.pick([0.1, 0.2, 0.25, 0.3, 0.4, 0.5]), eps = r.pick([0, 0.005, 0.01, 0.02, 0.05]), x = r.pick([0.2, 0.4, 0.5, 0.6, 0.8, 1]), Lx = x - s * x - eps;
      return {
        q: [`In the cover $U_x=(x-\\delta(x),\\,x+\\delta(x))$ with $\\delta(x)=${n(s)}x+${n(eps)}$, what is the left endpoint of $U_{${n(x)}}$? Four decimals.`, `被覆 $U_x=(x-\\delta(x),\\,x+\\delta(x))$、$\\delta(x)=${n(s)}x+${n(eps)}$ で、$U_{${n(x)}}$ の左端はいくらですか。小数第 4 位まで答えてください。`],
        a: { type: 'num', v: Lx, tol: 5e-5 },
        hint: ['Compute the radius $\\delta(x)$ first.', 'まず半径 $\\delta(x)$ を計算します。'],
        sol: [[`$\\delta(${n(x)})=${n(s)}\\cdot${n(x)}+${n(eps)}=${n(s * x + eps, 4)}$.`, `$\\delta(${n(x)})=${n(s)}\\cdot${n(x)}+${n(eps)}=${n(s * x + eps, 4)}$ です。`],
          [`The left endpoint is $${n(x)}-${n(s * x + eps, 4)}=${n(Lx, 4)}$. The radius shrinks toward $${n(eps)}$ as $x\\to0$.`, `左端は $${n(x)}-${n(s * x + eps, 4)}=${n(Lx, 4)}$ です。$x\\to0$ で半径は $${n(eps)}$ まで縮みます。`]],
        set: { s, eps, cl: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const three = r.chance(0.5);
        let iv;
        if (!three) { const b = r.step(0.2, 0.6, 0.05), c = b + r.step(0.1, 0.3, 0.05); iv = [[-1, c], [b, 2]]; }
        else { const b1 = r.step(0.15, 0.3, 0.05), c1 = b1 + r.step(0.1, 0.2, 0.05), b2 = c1 + r.step(0.1, 0.2, 0.05), c2 = b2 + r.step(0.1, 0.2, 0.05); iv = [[-1, c1], [b1, c2], [b2, 2]]; }
        iv = iv.map(([a, b]) => [Math.round(a * 100) / 100, Math.round(b * 100) / 100]);
        const lam = lebesgue(iv), list = iv.map(([a, b]) => `(${n(a)},\\,${n(b)})`).join(',\\ ');
        const ov = iv.slice(1).map((I, i) => [I[0], iv[i][1]]);
        return {
          q: [`The open intervals $${list}$ cover $[0,1]$. What is the Lebesgue number of this cover: the largest $\\lambda$ such that every interval $(x-\\lambda,x+\\lambda)$ with $x\\in[0,1]$ lies inside one of them?`, `開区間 $${list}$ は $[0,1]$ を覆います。この被覆のルベーグ数、つまり $x\\in[0,1]$ に対する区間 $(x-\\lambda,x+\\lambda)$ がどれも一つの開区間に入るような最大の $\\lambda$ はいくらですか。`],
          a: { type: 'num', v: lam, tol: 1e-6 },
          hint: ['The worst points are in the middle of each overlap.', 'いちばん苦しいのは、各重なりの真ん中の点です。'],
          sol: [[`The overlaps are ${ov.map(([a, b]) => `$(${n(a)},${n(b)})$`).join(', ')}, of half-widths ${ov.map(([a, b]) => `$${n((b - a) / 2, 4)}$`).join(', ')}.`, `重なりは ${ov.map(([a, b]) => `$(${n(a)},${n(b)})$`).join('、')} で、その半分の幅は ${ov.map(([a, b]) => `$${n((b - a) / 2, 4)}$`).join('、')} です。`],
            [`At the middle of an overlap, a ball of radius more than its half-width sticks out of both intervals. Elsewhere there is more room, so $\\lambda=${n(lam, 4)}$.`, `重なりの真ん中では、半分の幅より大きな半径の球は両方の区間からはみ出します。ほかの場所にはもっと余裕があるので、$\\lambda=${n(lam, 4)}$ です。`]],
        };
      }
      if (form === 1) {
        const d = r.pick([0.05, 0.08, 0.1, 0.125, 0.15, 0.2, 0.25, 0.3, 0.07]), N = Math.floor(1 / (2 * d) + 1e-9) + 1;
        return {
          q: [`Open intervals of radius $${n(d)}$, centered at points of $[0,1]$, are to cover $[0,1]$. What is the smallest number of them that can do it?`, `$[0,1]$ の点を中心とする半径 $${n(d)}$ の開区間で $[0,1]$ を覆います。最少で何個必要ですか。`],
          a: { type: 'int', v: N },
          hint: ['Each interval has length $2\\delta$, and open intervals that only touch leave their common endpoint uncovered.', '各区間の長さは $2\\delta$ です。端点で触れ合うだけの開区間は、共通の端点を覆いません。'],
          sol: [[`$n$ open intervals of length $${n(2 * d)}$ cover a closed interval of length 1 only if their total length is strictly more than 1: $${n(2 * d)}\\,n>1$.`, `長さ $${n(2 * d)}$ の開区間 $n$ 個が長さ 1 の閉区間を覆うには、長さの合計が 1 より真に大きいこと、つまり $${n(2 * d)}\\,n>1$ が必要です。`],
            [`So $n>${n(1 / (2 * d), 4)}$, and $n=${N}$ suffices with evenly spaced, overlapping centers.`, `したがって $n>${n(1 / (2 * d), 4)}$ で、中心を等間隔に重なるように置けば $n=${N}$ で足ります。`]],
        };
      }
      const s = r.pick([0.2, 0.3, 0.4, 0.5]), m = r.int(2, 4), rr = rho(s);
      let k = 0; while ((1 - s) * rr ** k >= 10 ** -m) k++;
      return {
        q: [`With $\\varepsilon=0$, the walk in the figure picks centers $x_k=\\rho^k$ with $\\rho=\\frac{1-0.8s}{1+s}$ and $s=${n(s)}$, so member $k$ has left end $x_k(1-s)$. What is the first $k$ for which that left end is below $10^{-${m}}$?`, `$\\varepsilon=0$ のとき、図の手順は中心 $x_k=\\rho^k$（$\\rho=\\frac{1-0.8s}{1+s}$、$s=${n(s)}$）を選ぶので、$k$ 番目の開集合の左端は $x_k(1-s)$ です。左端が初めて $10^{-${m}}$ より小さくなる $k$ はいくつですか。`],
        a: { type: 'int', v: k },
        hint: ['Take logarithms: $(1-s)\\rho^k<10^{-m}$.', '対数をとります。$(1-s)\\rho^k<10^{-m}$ です。'],
        sol: [[`$\\rho=${n(rr, 5)}$, and the condition is $k>\\frac{\\ln(1-s)+${m}\\ln10}{\\ln(1/\\rho)}=${n((Math.log(1 - s) + m * Math.log(10)) / Math.log(1 / rr), 4)}$.`, `$\\rho=${n(rr, 5)}$ で、条件は $k>\\frac{\\ln(1-s)+${m}\\ln10}{\\ln(1/\\rho)}=${n((Math.log(1 - s) + m * Math.log(10)) / Math.log(1 / rr), 4)}$ です。`],
          [`So $k=${k}$. The left ends shrink geometrically but never reach $0$: with $\\varepsilon=0$ no finite stage gets past every small positive number.`, `したがって $k=${k}$ です。左端は等比的に縮みますが決して $0$ には届きません。$\\varepsilon=0$ では、どの有限の段階も小さな正の数をすべて越えることはできません。`]],
        set: { cl: 0, s, eps: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const F = r.pick([
          ['(1/n,\\,1)', '1/N', '1/N', 'Each member grows, so the union of the first $N$ is $U_N=(1/N,1)$.', '各集合は増えていくので、最初の $N$ 個の和集合は $U_N=(1/N,1)$ です。'],
          ['(1/n^2,\\,1)', '1/N^2', '1/N^2', 'The union of the first $N$ is $(1/N^2,1)$.', '最初の $N$ 個の和集合は $(1/N^2,1)$ です。'],
          ['(\\tfrac1{2n},\\,1)', '1/(2N)', '\\tfrac1{2N}', 'The union of the first $N$ is $(\\tfrac1{2N},1)$.', '最初の $N$ 個の和集合は $(\\tfrac1{2N},1)$ です。'],
          ['(\\tfrac1{n+1},\\,1-\\tfrac1{n+1})', '2/(N+1)', '\\tfrac2{N+1}', 'The union of the first $N$ is $(\\tfrac1{N+1},\\tfrac N{N+1})$, which misses an interval of length $\\tfrac1{N+1}$ at each end.', '最初の $N$ 個の和集合は $(\\tfrac1{N+1},\\tfrac N{N+1})$ で、両端で長さ $\\tfrac1{N+1}$ の区間ずつを取りこぼします。'],
        ]);
        return {
          q: [`The sets $U_n=${F[0]}$, $n=1,2,\\dots$, form an open cover of $(0,1)$. As a formula in $N$, what is the total length of the part of $(0,1)$ that $U_1\\cup\\dots\\cup U_N$ fails to cover?`, `集合 $U_n=${F[0]}$（$n=1,2,\\dots$）は $(0,1)$ の開被覆です。$U_1\\cup\\dots\\cup U_N$ が覆いきれない $(0,1)$ の部分の長さの合計を、$N$ の式で答えてください。`],
          a: { type: 'expr', v: F[1], vars: ['N'], dom: { N: [1, 30] }, lhs: ['missing length $=$', '取りこぼす長さ $=$'] },
          hint: ['The members are nested: find the union of the first $N$.', '集合は入れ子になっています。最初の $N$ 個の和集合を求めます。'],
          sol: [[F[3], F[4]], [`The missing length is $${F[2]}$, positive for every $N$: no finite subfamily covers $(0,1)$, so $(0,1)$ is not compact.`, `取りこぼす長さは $${F[2]}$ で、どの $N$ でも正です。有限個の部分族では $(0,1)$ を覆えないので、$(0,1)$ はコンパクトではありません。`]],
        };
      }
      if (form === 1) {
        const pool = SETS(r), good = r.pick(pool.filter((x) => x[1])), bad = r.sample(pool.filter((x) => !x[1]), 3);
        const opts = [good, ...bad].map((x) => [`$${x[0]}$`, `$${x[0]}$`]);
        return {
          q: ['Exactly one of these sets is compact. Which one?', '次の集合のうち、コンパクトなものはちょうど一つです。どれですか。'],
          a: { type: 'choice', opts, v: 0 },
          hint: ['Check closed and bounded for each; a missing limit point or an escape to infinity rules a set out.', 'それぞれ有界閉集合かを確かめます。欠けた極限点や、無限遠への逃げ道があれば除外されます。'],
          sol: [[`$${good[0]}$: ${good[2]}`, `$${good[0]}$：${good[3]}`], ...bad.slice(0, 2).map((x) => [`$${x[0]}$: ${x[2]}`, `$${x[0]}$：${x[3]}`]),
            ['By the Heine–Borel theorem, only the closed and bounded one is compact.', 'ハイネ・ボレルの定理により、有界閉集合のものだけがコンパクトです。']],
        };
      }
      const b = r.step(0.2, 0.6, 0.05), lam = r.step(0.05, 0.15, 0.01), c = b + 2 * lam;
      return {
        q: [`The intervals $(-1,\\,c)$ and $(${n(b)},\\,2)$ cover $[0,1]$. For which $c$ is the Lebesgue number of this cover exactly $${n(lam)}$?`, `区間 $(-1,\\,c)$ と $(${n(b)},\\,2)$ が $[0,1]$ を覆います。この被覆のルベーグ数がちょうど $${n(lam)}$ になるのは $c$ がいくらのときですか。`],
        a: { type: 'num', v: c, tol: 1e-6 },
        hint: ['The Lebesgue number of two overlapping intervals is half the length of the overlap.', '重なり合う二つの区間のルベーグ数は、重なりの長さの半分です。'],
        sol: [[`The overlap is $(${n(b)},c)$, and at its midpoint the room is $\\frac{c-${n(b)}}2$. Near $0$ and $1$ there is more room, since $c$ and $1-${n(b)}$ are larger.`, `重なりは $(${n(b)},c)$ で、その中点での余裕は $\\frac{c-${n(b)}}2$ です。$0$ と $1$ の近くでは $c$ と $1-${n(b)}$ のほうが大きいので、もっと余裕があります。`],
          [`So $\\frac{c-${n(b)}}2=${n(lam)}$ and $c=${n(c, 4)}$. Every subset of $[0,1]$ of diameter below $${n(2 * lam, 4)}$ then lies in one of the two intervals.`, `したがって $\\frac{c-${n(b)}}2=${n(lam)}$ から $c=${n(c, 4)}$ です。このとき直径が $${n(2 * lam, 4)}$ 未満の $[0,1]$ の部分集合は、二つの区間のどちらかに入ります。`]],
      };
    },
  ];

  /* ---------------- top-sine-curve ---------------- */
  const ORD = [['largest', '最大の'], ['second largest', '2 番目に大きい'], ['third largest', '3 番目に大きい'], ['fourth largest', '4 番目に大きい'], ['fifth largest', '5 番目に大きい']];
  const peaksOn = (a) => (1 / a < PI / 2 ? 0 : Math.floor((1 / a - PI / 2) / TAU) + 1);
  const firstCross = (y0, r) => { const a = Math.asin(y0); let best = 0; for (const b of [a, PI - a]) { let m = Math.ceil((1 / r - b) / TAU); if (b + TAU * m <= 1 / r) m++; best = Math.max(best, 1 / (b + TAU * m)); } return best; };
  Q['top-sine-curve'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(0, 4), th = PI / 2 + TAU * k, x = 1 / th;
        return {
          q: [`What is the ${ORD[k][0]} $x$ in $(0,1]$ at which $\\sin(1/x)=1$? Four decimals.`, `$(0,1]$ の中で $\\sin(1/x)=1$ となる $x$ のうち、${ORD[k][1]}ものはいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: x, tol: 5e-5, show: k === 0 ? '\\frac2\\pi' : `\\frac{2}{${4 * k + 1}\\pi}` },
          hint: ['Put $\\theta=1/x$: you need $\\sin\\theta=1$ with $\\theta\\ge1$.', '$\\theta=1/x$ とおくと、$\\theta\\ge1$ で $\\sin\\theta=1$ となる必要があります。'],
          sol: [[`$\\sin\\theta=1$ at $\\theta=\\frac\\pi2+2\\pi m$; larger $x$ means smaller $\\theta$, so take $m=${k}$: $\\theta=${n(th, 5)}$.`, `$\\sin\\theta=1$ となるのは $\\theta=\\frac\\pi2+2\\pi m$ です。$x$ が大きいほど $\\theta$ は小さいので $m=${k}$ をとり、$\\theta=${n(th, 5)}$ です。`],
            [`So $x=1/\\theta=${n(x, 5)}$. The peaks crowd toward $x=0$, spaced like $\\frac1{2\\pi m^2}$.`, `したがって $x=1/\\theta=${n(x, 5)}$ です。山は $x=0$ に向かって密集し、間隔はおよそ $\\frac1{2\\pi m^2}$ です。`]],
          set: { t: Math.round((1 - x) * 1000) / 1000 },
        };
      }
      if (form === 1) {
        const a = r.pick([0.5, 0.2, 0.1, 0.05, 0.03, 0.02, 0.01, 0.008, 0.005]), N = peaksOn(a);
        return {
          q: [`How many local maxima does $\\sin(1/x)$ have on the interval $[${n(a)},\\,1]$?`, `$\\sin(1/x)$ は区間 $[${n(a)},\\,1]$ にいくつの極大をもちますか。`],
          a: { type: 'int', v: N },
          hint: ['With $\\theta=1/x$ the interval becomes $[1,1/a]$, and the maxima are at $\\theta=\\frac\\pi2+2\\pi m$.', '$\\theta=1/x$ とおくと区間は $[1,1/a]$ になり、極大は $\\theta=\\frac\\pi2+2\\pi m$ にあります。'],
          sol: [[`$\\theta$ runs over $[1,\\,${n(1 / a, 4)}]$, and $\\frac\\pi2+2\\pi m\\le${n(1 / a, 4)}$ holds for $m=0,1,\\dots,${N - 1}$.`, `$\\theta$ は $[1,\\,${n(1 / a, 4)}]$ を動き、$\\frac\\pi2+2\\pi m\\le${n(1 / a, 4)}$ が成り立つのは $m=0,1,\\dots,${N - 1}$ です。`],
            [`So there are $${N}$ maxima, and on $(0,1]$ there are infinitely many: the graph never settles down near the bar.`, `したがって極大は $${N}$ 個です。$(0,1]$ 全体では無限個あり、グラフは棒の近くで決して落ち着きません。`]],
          set: { t: Math.round((1 - a) * 1000) / 1000 },
        };
      }
      const y0 = r.pick([-0.8, -0.5, 0, 0.3, 0.6, 1, -1, 1.2, -1.5, 2]), inside = Math.abs(y0) <= 1;
      return {
        q: [`Is the point $(0,${n(y0)})$ in the closure of the graph $G=\\{(x,\\sin\\frac1x):0<x\\le1\\}$?`, `点 $(0,${n(y0)})$ はグラフ $G=\\{(x,\\sin\\frac1x):0<x\\le1\\}$ の閉包に入りますか。`],
        a: { type: 'choice', opts: [YES, NO], v: inside ? 0 : 1, fixed: true },
        hint: ['Look for points of $G$ with $y$ exactly equal to the given height and $x$ as small as you like.', '高さがちょうど与えられた値で、$x$ がいくらでも小さい $G$ の点を探します。'],
        sol: inside
          ? [[`$\\sin\\theta=${n(y0)}$ has solutions $\\theta_m\\to\\infty$, so the points $(1/\\theta_m,\\,${n(y0)})$ of $G$ tend to $(0,${n(y0)})$.`, `$\\sin\\theta=${n(y0)}$ には $\\theta_m\\to\\infty$ となる解があるので、$G$ の点 $(1/\\theta_m,\\,${n(y0)})$ は $(0,${n(y0)})$ に近づきます。`], ['Every neighborhood of the point meets $G$: it is in the closure, on the bar.', 'この点のどの近傍も $G$ と交わるので、閉包に入ります。棒の上の点です。']]
          : [[`Every point of $G$ has $|y|\\le1$, so the band $|y-${n(y0)}|<${n(Math.abs(y0) - 1, 2)}$ around $(0,${n(y0)})$ misses $G$.`, `$G$ のどの点も $|y|\\le1$ なので、$(0,${n(y0)})$ のまわりの帯 $|y-${n(y0)}|<${n(Math.abs(y0) - 1, 2)}$ は $G$ と交わりません。`], ['A neighborhood that misses $G$ means the point is not in its closure.', '$G$ と交わらない近傍があるので、閉包には入りません。']],
        ...(inside ? { set: { y0 } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const y0 = r.pick([-0.9, -0.6, -0.4, -0.2, 0.2, 0.4, 0.5, 0.7, 0.9]), rr = r.pick([0.05, 0.1, 0.15, 0.2, 0.3, 0.4, 0.5]), x = firstCross(y0, rr);
        return {
          q: [`What is the largest $x<${n(rr)}$ with $\\sin(1/x)=${n(y0)}$? This is where $G$ first enters the square neighborhood of side $${n(2 * rr)}$ around $(0,${n(y0)})$ on the level $y=${n(y0)}$. Four significant figures.`, `$\\sin(1/x)=${n(y0)}$ となる $x<${n(rr)}$ のうち最大のものはいくらですか。高さ $y=${n(y0)}$ の上で、$G$ が $(0,${n(y0)})$ のまわりの一辺 $${n(2 * rr)}$ の正方形近傍に初めて入る場所です。有効数字 4 桁で答えてください。`],
          a: { type: 'num', v: x, rel: 5e-4 },
          hint: ['Solve $\\sin\\theta=y_0$ for the smallest $\\theta>1/r$; there are two families, $\\arcsin y_0+2\\pi m$ and $\\pi-\\arcsin y_0+2\\pi m$.', '$\\theta>1/r$ で $\\sin\\theta=y_0$ となる最小の $\\theta$ を求めます。解は $\\arcsin y_0+2\\pi m$ と $\\pi-\\arcsin y_0+2\\pi m$ の二系列です。'],
          sol: [[`$1/r=${n(1 / rr, 4)}$ and $\\arcsin(${n(y0)})=${n(Math.asin(y0), 4)}$.`, `$1/r=${n(1 / rr, 4)}$、$\\arcsin(${n(y0)})=${n(Math.asin(y0), 4)}$ です。`],
            [`The smallest solution above $${n(1 / rr, 4)}$ is $\\theta=${n(1 / x, 4)}$, so $x=${n(x, 5)}$.`, `$${n(1 / rr, 4)}$ より大きい最小の解は $\\theta=${n(1 / x, 4)}$ なので、$x=${n(x, 5)}$ です。`],
            ['Shrinking $r$ only pushes this to a smaller $x$; it never disappears, which is why the bar point is in the closure of $G$.', '$r$ を小さくしても、これがより小さい $x$ へ移るだけで、消えることはありません。だから棒の点は $G$ の閉包に入ります。']],
          set: { y0, r: rr },
        };
      }
      if (form === 1) {
        const t0 = r.step(0.5, 0.95, 0.05), th0 = 1 / (1 - t0);
        let m = Math.ceil((th0 - PI / 2) / TAU); if (PI / 2 + TAU * m <= th0) m++;
        const th = PI / 2 + TAU * m, t = 1 - 1 / th;
        return {
          q: [`The path $\\gamma(t)=(1-t,\\ \\sin\\frac1{1-t})$ runs along $G$ toward the bar. After $t=${n(t0)}$, at what $t$ does it next reach height $y=1$? Four decimals.`, `道 $\\gamma(t)=(1-t,\\ \\sin\\frac1{1-t})$ は $G$ に沿って棒へ向かいます。$t=${n(t0)}$ のあと、次に高さ $y=1$ に達するのは $t$ がいくらのときですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: t, tol: 5e-5 },
          hint: ['Write $\\theta=\\frac1{1-t}$; the height is $\\sin\\theta$.', '$\\theta=\\frac1{1-t}$ とおくと、高さは $\\sin\\theta$ です。'],
          sol: [[`At $t=${n(t0)}$, $\\theta=${n(th0, 4)}$. The next $\\frac\\pi2+2\\pi m$ above it is $${n(th, 4)}$ ($m=${m}$).`, `$t=${n(t0)}$ で $\\theta=${n(th0, 4)}$ です。これより大きい次の $\\frac\\pi2+2\\pi m$ は $${n(th, 4)}$（$m=${m}$）です。`],
            [`So $t=1-1/${n(th, 4)}=${n(t, 5)}$. The gaps between successive peaks shrink to $0$ as $t\\to1$, so the height has no limit there.`, `したがって $t=1-1/${n(th, 4)}=${n(t, 5)}$ です。$t\\to1$ で山と山の間隔は $0$ に縮むので、そこで高さは極限をもちません。`]],
          set: { t: t0 },
        };
      }
      const y0 = r.pick([-0.5, 0, 0.5, 0.25, -0.75, 0.8]), a = r.pick([0.2, 0.1, 0.05, 0.04, 0.02]);
      const as = Math.asin(y0); let cnt = 0;
      for (const b of Math.abs(y0) === 0 ? [0, PI] : [as, PI - as]) for (let m = -1; m < 2000; m++) { const th = b + TAU * m; if (th >= 1 && th <= 1 / a) cnt++; }
      return {
        q: [`How many times does the graph of $\\sin(1/x)$ cross the horizontal line $y=${n(y0)}$ for $x\\in[${n(a)},\\,1]$?`, `$x\\in[${n(a)},\\,1]$ で、$\\sin(1/x)$ のグラフは水平線 $y=${n(y0)}$ と何回交わりますか。`],
        a: { type: 'int', v: cnt },
        hint: ['Count the solutions of $\\sin\\theta=y_0$ with $1\\le\\theta\\le1/a$.', '$1\\le\\theta\\le1/a$ で $\\sin\\theta=y_0$ となる解を数えます。'],
        sol: [[`With $\\theta=1/x$ the range is $[1,\\,${n(1 / a, 4)}]$. The solutions are $${n(as, 4)}+2\\pi m$ and $${n(PI - as, 4)}+2\\pi m$.`, `$\\theta=1/x$ とおくと範囲は $[1,\\,${n(1 / a, 4)}]$ です。解は $${n(as, 4)}+2\\pi m$ と $${n(PI - as, 4)}+2\\pi m$ です。`],
          [`Counting those in range gives $${cnt}$. Each extra $2\\pi$ of $\\theta$ adds two crossings, so near $x=0$ there are infinitely many.`, `範囲内のものを数えると $${cnt}$ 個です。$\\theta$ が $2\\pi$ 増えるごとに交点が 2 個増えるので、$x=0$ の近くには無限個あります。`]],
        set: { y0, t: Math.round((1 - a) * 1000) / 1000 },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const F = r.pick([
          ['zeros of $\\sin(1/x)$', '$\\sin(1/x)$ の零点', '1/(n*pi)', '\\theta=n\\pi', '\\frac1{n\\pi}'],
          ['points where $\\sin(1/x)=1$', '$\\sin(1/x)=1$ となる点', '1/(pi/2+2*pi*(n-1))', '\\theta=\\frac\\pi2+2\\pi(n-1)', '\\frac1{\\pi/2+2\\pi(n-1)}'],
          ['points where $\\sin(1/x)=-1$', '$\\sin(1/x)=-1$ となる点', '1/(3*pi/2+2*pi*(n-1))', '\\theta=\\frac{3\\pi}2+2\\pi(n-1)', '\\frac1{3\\pi/2+2\\pi(n-1)}'],
        ]);
        return {
          q: [`List the ${F[0]} in $(0,1]$ in decreasing order. Give the $n$-th one as a formula in $n$.`, `$(0,1]$ の中の${F[1]}を大きい順に並べます。$n$ 番目のものを $n$ の式で答えてください。`],
          a: { type: 'expr', v: F[2], vars: ['n'], dom: { n: [1, 6] }, lhs: ['$x_n=$', '$x_n=$'] },
          hint: ['Solve for $\\theta=1/x$ first; decreasing $x$ means increasing $\\theta$, starting from the first solution with $\\theta\\ge1$.', 'まず $\\theta=1/x$ について解きます。$x$ が減ることは $\\theta$ が増えることで、$\\theta\\ge1$ を満たす最初の解から始めます。'],
          sol: [[`The solutions with $\\theta\\ge1$, in increasing order, are $${F[3]}$ for $n=1,2,\\dots$.`, `$\\theta\\ge1$ の解を小さい順に並べると $${F[3]}$（$n=1,2,\\dots$）です。`],
            [`So $x_n=${F[4]}$, which tends to $0$: the special points pile up at the bar.`, `したがって $x_n=${F[4]}$ で、これは $0$ に近づきます。特別な点は棒のところに積み重なります。`]],
        };
      }
      if (form === 1) {
        return {
          q: ['Let $S$ be the topologist\'s sine curve, $G$ together with the bar $\\{0\\}\\times[-1,1]$. Which statement is true?', '$S$ を位相幾何学者の正弦曲線、つまり $G$ と棒 $\\{0\\}\\times[-1,1]$ の和集合とします。正しいのはどれですか。'],
          a: { type: 'choice', opts: [['$S$ is connected but not path connected', '$S$ は連結だが弧状連結ではない'], ['$S$ is path connected, since $G$ comes arbitrarily close to the bar', '$G$ が棒にいくらでも近づくので、$S$ は弧状連結である'], ['$S$ is not connected, since $G$ and the bar are disjoint', '$G$ と棒は交わらないので、$S$ は連結ではない'], ['$S$ is connected because $G$ is closed in the plane', '$G$ は平面で閉じているので、$S$ は連結である']], v: 0 },
          hint: ['A set squeezed between a connected set and its closure is connected; a path needs a limit at its endpoint.', '連結集合とその閉包のあいだにある集合は連結です。道はその終点で極限をもつ必要があります。'],
          sol: [['$G$ is connected (a continuous image of $(0,1]$) and $S$ is its closure, so $S$ is connected. $G$ is not closed: its closure adds the bar.', '$G$ は $(0,1]$ の連続像なので連結で、$S$ はその閉包なので連結です。$G$ は閉じておらず、閉包をとると棒が加わります。'],
            ['A path from a point of $G$ to the bar would have $x(t)\\to0$ and therefore $y(t)=\\sin(1/x(t))$ oscillating between $\\pm1$ with no limit: impossible for a continuous path.', '$G$ の点から棒への道があれば $x(t)\\to0$ となり、$y(t)=\\sin(1/x(t))$ は $\\pm1$ のあいだを振動して極限をもちません。連続な道ではありえません。']],
        };
      }
      if (form === 2) {
        const y0 = r.pick([-0.6, -0.3, 0, 0.2, 0.5, 0.8]), rr = r.pick([0.05, 0.1, 0.2, 0.3]);
        let m = Math.max(0, Math.ceil((1 / rr - PI / 2) / PI)), hit = null;
        while (!hit) { const th = PI / 2 + PI * m, y = m % 2 === 0 ? 1 : -1; if (th > 1 / rr && Math.abs(y - y0) >= rr) hit = { th, y, t: 1 - 1 / th }; m++; }
        return {
          q: [`For $\\gamma(1)=(0,${n(y0)})$ to make $\\gamma(t)=(1-t,\\ \\sin\\frac1{1-t})$ continuous, the height would have to stay within $${n(rr)}$ of $${n(y0)}$ once $t>${n(1 - rr)}$. At what first $t>${n(1 - rr)}$ does the path reach a peak or trough $y=\\pm1$ that breaks this? Four decimals.`, `$\\gamma(1)=(0,${n(y0)})$ として $\\gamma(t)=(1-t,\\ \\sin\\frac1{1-t})$ を連続にするには、$t>${n(1 - rr)}$ で高さが $${n(y0)}$ から $${n(rr)}$ 以内にとどまる必要があります。$t>${n(1 - rr)}$ で、これを破る山または谷 $y=\\pm1$ に初めて達するのは $t$ がいくらのときですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: hit.t, tol: 5e-5 },
          hint: ['Peaks and troughs are at $\\theta=\\frac1{1-t}=\\frac\\pi2+\\pi m$; check which of $\\pm1$ is outside the band.', '山と谷は $\\theta=\\frac1{1-t}=\\frac\\pi2+\\pi m$ にあります。$\\pm1$ のどちらが帯の外にあるかを確かめます。'],
          sol: [[`$t>${n(1 - rr)}$ means $\\theta>${n(1 / rr, 4)}$. The band is $(${n(y0 - rr, 2)},\\,${n(y0 + rr, 2)})$.`, `$t>${n(1 - rr)}$ は $\\theta>${n(1 / rr, 4)}$ のことです。帯は $(${n(y0 - rr, 2)},\\,${n(y0 + rr, 2)})$ です。`],
            [`The first extremum outside it is $y=${hit.y}$ at $\\theta=${n(hit.th, 4)}$, that is $t=${n(hit.t, 5)}$.`, `その外にある最初の極値は $\\theta=${n(hit.th, 4)}$ での $y=${hit.y}$ で、$t=${n(hit.t, 5)}$ です。`],
            ['The same happens for every smaller band, so no value of $\\gamma(1)$ on the bar makes the path continuous.', 'どれほど細い帯でも同じことが起こるので、棒の上のどの値を $\\gamma(1)$ にしても道は連続になりません。']],
          set: { y0, r: rr, t: Math.round(hit.t * 1000) / 1000 > 0.995 ? 0.995 : Math.round(hit.t * 1000) / 1000 },
        };
      }
      return {
        q: ['For which function $f$ is $\\{(x,f(x)):0<x\\le1\\}\\cup\\{(0,0)\\}$ path connected?', '$\\{(x,f(x)):0<x\\le1\\}\\cup\\{(0,0)\\}$ が弧状連結になるのは、どの関数 $f$ のときですか。'],
        a: { type: 'choice', opts: [['$f(x)=x\\sin\\frac1x$', '$f(x)=x\\sin\\frac1x$'], ['$f(x)=\\sin\\frac1x$', '$f(x)=\\sin\\frac1x$'], ['$f(x)=\\cos\\frac1x$', '$f(x)=\\cos\\frac1x$'], ['$f(x)=\\sin\\frac1x+\\frac12$', '$f(x)=\\sin\\frac1x+\\frac12$']], v: 0 },
        hint: ['The graph plus the origin is path connected when $f(x)\\to0$ as $x\\to0$.', '$x\\to0$ で $f(x)\\to0$ となるなら、グラフに原点を加えたものは弧状連結です。'],
        sol: [['$|x\\sin\\frac1x|\\le x\\to0$, so $t\\mapsto(t,\\,t\\sin\\frac1t)$ with value $(0,0)$ at $t=0$ is a continuous path into the origin.', '$|x\\sin\\frac1x|\\le x\\to0$ なので、$t=0$ で $(0,0)$ とした $t\\mapsto(t,\\,t\\sin\\frac1t)$ は原点へ入る連続な道です。'],
          ['For the other three, $f(x)$ has no limit at $0$, so no path reaches the origin; the oscillation, not the closeness, is what decides.', 'ほかの三つでは $f(x)$ は $0$ で極限をもたないので、原点に届く道はありません。決め手は近さではなく振動です。']],
      };
    },
  ];

  /* ---------------- top-quotient-gluing ---------------- */
  const SN = [['cylinder', '円柱面'], ['Möbius band', 'メビウスの帯'], ['torus', 'トーラス'], ['Klein bottle', 'クラインの壺']];
  const GL = [{ u: 1, v: 0, w: 'c a d a^{-1}' }, { u: -1, v: 0, w: 'c a d a' }, { u: 1, v: 1, w: 'b a b^{-1} a^{-1}' }, { u: -1, v: 1, w: 'b a b^{-1} a' }];
  const BOUND = [2, 1, 0, 0];
  const wTeX = (w) => w.map(([l, e]) => (e > 0 ? l : `${l}^{-1}`)).join('\\,');
  // V, E, chi, orientability and boundary circles of a polygon word, corners joined by union-find
  function inv(word) {
    const k = word.length, par = [...Array(k).keys()];
    const find = (i) => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; };
    const ends = (i) => (word[i][1] > 0 ? [i, (i + 1) % k] : [(i + 1) % k, i]);
    const pos = {}; word.forEach(([l], i) => { (pos[l] = pos[l] || []).push(i); });
    let orient = true;
    for (const l in pos) if (pos[l].length === 2) { const [i, j] = pos[l], a = ends(i), b = ends(j); par[find(a[0])] = find(b[0]); par[find(a[1])] = find(b[1]); if (word[i][1] === word[j][1]) orient = false; }
    const V = new Set(word.map((_, i) => find(i))).size, E = Object.keys(pos).length;
    return { V, E, chi: V - E + 1, orient };
  }
  const closedName = (I) => {
    if (I.orient) { const g = (2 - I.chi) / 2; return g === 0 ? ['sphere', '球面'] : g === 1 ? ['torus', 'トーラス'] : [`connected sum of ${g} tori`, `${g} 個のトーラスの連結和`]; }
    const c = 2 - I.chi; return c === 1 ? ['projective plane', '射影平面'] : c === 2 ? ['Klein bottle', 'クラインの壺'] : [`connected sum of ${c} projective planes`, `${c} 個の射影平面の連結和`];
  };
  const randWord = (r, p) => { const L = ['a', 'b', 'c'].slice(0, p); return r.shuffle([...L, ...L]).map((l) => [l, r.sign()]); };
  Q['top-quotient-gluing'] = [
    (r) => {
      const form = r.int(0, 2), si = r.int(0, 3), S = GL[si];
      if (form === 0) {
        return {
          q: [`The square is glued by the word $${S.w}$ (a ${SN[si][0]}). How many boundary circles does the result have?`, `正方形を語 $${S.w}$ で貼り合わせます（${SN[si][1]}）。できた曲面の境界の円はいくつありますか。`],
          a: { type: 'int', v: BOUND[si] },
          hint: ['Letters that appear only once are free edges; follow them around through the corners that get identified.', '一度しか現れない文字は貼られない辺です。同一視される角を通ってそれらをたどります。'],
          sol: [[si >= 2 ? 'Every letter appears twice, so every edge is glued and nothing is left free.' : si === 0 ? 'The free edges $c$ and $d$ are glued at no corner to each other: $c$ runs from $(0,0)\\sim(1,0)$ to itself, and so does $d$ from $(1,1)\\sim(0,1)$.' : 'The flip identifies $(0,0)\\sim(1,1)$ and $(1,0)\\sim(0,1)$, so the free edge $c$ ends where $d$ begins, and $d$ ends where $c$ begins.',
            si >= 2 ? 'すべての文字が 2 回現れるので、すべての辺が貼られ、貼られない辺は残りません。' : si === 0 ? '貼られない辺 $c$ と $d$ はどの角でもつながりません。$c$ は $(0,0)\\sim(1,0)$ から自分自身へ戻り、$d$ も $(1,1)\\sim(0,1)$ から自分自身へ戻ります。' : '反転によって $(0,0)\\sim(1,1)$、$(1,0)\\sim(0,1)$ が同一視されるので、貼られない辺 $c$ の終点は $d$ の始点になり、$d$ の終点は $c$ の始点になります。'],
          [`So there ${BOUND[si] === 1 ? 'is' : 'are'} $${BOUND[si]}$ boundary circle${BOUND[si] === 1 ? '' : 's'}.`, `したがって境界の円は $${BOUND[si]}$ 個です。`]],
          set: { surf: si, g: 1 },
        };
      }
      if (form === 1) {
        const bottom = S.v && r.chance(0.4), t = r.step(0.1, 0.9, 0.05);
        const pt = bottom ? [t, 0] : [0, t], tw = bottom ? [t, 1] : [1, S.u < 0 ? 1 - t : t];
        return {
          q: [`In the ${SN[si][0]} made from the square by $${S.w}$, the point $(${n(pt[0])},${n(pt[1])})$ on the ${bottom ? 'bottom' : 'left'} edge is identified with which point of the ${bottom ? 'top' : 'right'} edge?`, `正方形を $${S.w}$ で貼り合わせた${SN[si][1]}で、${bottom ? '下' : '左'}の辺の点 $(${n(pt[0])},${n(pt[1])})$ は${bottom ? '上' : '右'}の辺のどの点と同一視されますか。`],
          a: { type: 'tuple', v: tw, labels: ['$u$', '$v$'], tol: 1e-9 },
          hint: ['Edges with the same letter are glued so that their arrows agree.', '同じ文字の辺は、矢印の向きがそろうように貼り合わせます。'],
          sol: [[bottom ? 'The bottom edge $b$ and the top edge $b$ point the same way, so $(u,0)\\sim(u,1)$.' : S.u < 0 ? 'The two $a$ edges point in opposite directions in the square, so the gluing flips: $(0,v)\\sim(1,1-v)$.' : 'The two $a$ edges point the same way, so $(0,v)\\sim(1,v)$.',
            bottom ? '下の辺 $b$ と上の辺 $b$ は同じ向きなので、$(u,0)\\sim(u,1)$ です。' : S.u < 0 ? '正方形の中で二つの辺 $a$ は逆向きなので、貼り合わせは反転します。$(0,v)\\sim(1,1-v)$ です。' : '二つの辺 $a$ は同じ向きなので、$(0,v)\\sim(1,v)$ です。'],
          [`So $(${n(pt[0])},${n(pt[1])})\\sim(${n(tw[0])},${n(tw[1])})$: one point of the ${SN[si][0]}.`, `したがって $(${n(pt[0])},${n(pt[1])})\\sim(${n(tw[0])},${n(tw[1])})$ で、${SN[si][1]}の 1 点です。`]],
          set: { surf: si, pu: pt[0], pv: pt[1], g: 1 },
        };
      }
      return {
        q: [`Is the ${SN[si][0]}, glued from the square by $${S.w}$, orientable?`, `正方形を $${S.w}$ で貼り合わせた${SN[si][1]}は向き付け可能ですか。`],
        a: { type: 'choice', opts: [YES, NO], v: S.u > 0 ? 0 : 1, fixed: true },
        hint: ['A pair of edges glued with the same exponent, like $a\\dots a$, reverses orientation.', '$a\\dots a$ のように同じ指数で現れる辺の対は、向きを反転させて貼られます。'],
        sol: [[S.u > 0 ? 'Every glued letter appears once with exponent $+1$ and once with $-1$, so a consistent orientation of the square passes across every seam.' : 'The letter $a$ appears twice with exponent $+1$: crossing that seam turns a small clockwise circle into a counterclockwise one.',
          S.u > 0 ? '貼られる文字はどれも指数 $+1$ と $-1$ で 1 回ずつ現れるので、正方形の向きはどの継ぎ目もそのまま越えられます。' : '文字 $a$ は指数 $+1$ で 2 回現れます。その継ぎ目を越えると、小さな時計回りの円が反時計回りになります。'],
        [S.u > 0 ? 'So it is orientable: the blue face stays blue.' : 'So it is not orientable: the blue face continues into the teal one.', S.u > 0 ? 'したがって向き付け可能で、青い面は青いままです。' : 'したがって向き付け不可能で、青い面は青緑の面へ続きます。']],
        set: { surf: si, g: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form < 2) {
        const w = randWord(r, r.int(2, 3)), I = inv(w);
        const ask = form === 0 ? ['the Euler characteristic $\\chi=V-E+F$', 'オイラー標数 $\\chi=V-E+F$'] : ['the number $V$ of vertices (classes of corners)', '頂点の数 $V$（角の同値類の数）'];
        return {
          q: [`A ${w.length}-gon is glued by the word $${wTeX(w)}$, read counterclockwise. What is ${ask[0]} of the resulting surface?`, `${w.length} 角形を、反時計回りに読んだ語 $${wTeX(w)}$ で貼り合わせます。できた曲面の${ask[1]}はいくつですか。`],
          a: { type: 'int', v: form === 0 ? I.chi : I.V },
          hint: ['Follow each corner: the gluing of an edge identifies its start with the start of its partner and its end with the end.', '各角を追いかけます。辺を貼ると、その始点は相手の始点と、終点は相手の終点と同一視されます。'],
          sol: [[`Matching starts and ends of equal letters splits the ${w.length} corners into $V=${I.V}$ class${I.V === 1 ? '' : 'es'}.`, `同じ文字の始点どうし、終点どうしを同一視すると、${w.length} 個の角は $V=${I.V}$ 個の類に分かれます。`],
            [`The edges pair up into $E=${I.E}$ and there is $F=1$ face, so $\\chi=${I.V}-${I.E}+1=${I.chi}$.`, `辺は対になって $E=${I.E}$ 本、面は $F=1$ 枚なので、$\\chi=${I.V}-${I.E}+1=${I.chi}$ です。`],
            [`With ${I.orient ? 'every pair glued in opposite directions the surface is orientable' : 'a pair glued in the same direction the surface is non-orientable'}: it is the ${closedName(I)[0]}.`, `${I.orient ? 'どの対も逆向きに貼られているので向き付け可能' : '同じ向きに貼られる対があるので向き付け不可能'}で、${closedName(I)[1]}です。`]],
        };
      }
      const si = r.int(0, 3), S = GL[si], nearB = S.v && r.chance(0.4);
      const pu = nearB ? r.step(0.2, 0.8, 0.05) : r.step(0.03, 0.1, 0.01), pv = nearB ? r.step(0.03, 0.1, 0.01) : r.step(0.15, 0.85, 0.05);
      const c = nearB ? [pu, pv + 1] : [pu - 1, S.u < 0 ? 1 - pv : pv];
      const c2 = nearB ? c : [pu + 1, S.u < 0 ? 1 - pv : pv];
      return {
        q: [`In the ${SN[si][0]} ($${S.w}$), the disc of radius $0.14$ around $(${n(pu)},${n(pv)})$ runs over the ${nearB ? 'bottom' : 'left'} edge and continues near the ${nearB ? 'top' : 'right'} edge. That second piece is the part inside the square of a disc of radius $0.14$ centered at which point?`, `${SN[si][1]}（$${S.w}$）で、$(${n(pu)},${n(pv)})$ のまわりの半径 $0.14$ の円板は${nearB ? '下' : '左'}の辺を越え、${nearB ? '上' : '右'}の辺の近くに続きます。その二つめの部分は、どの点を中心とする半径 $0.14$ の円板の、正方形の中にある部分ですか。`],
        a: { type: 'tuple', v: c2, labels: ['$u$', '$v$'], tol: 1e-9 },
        hint: ['Carry the center across with the gluing map: it leaves the square, but the disc around it still reaches inside.', '貼り合わせの写像で中心を移します。中心は正方形の外に出ますが、そのまわりの円板は中まで届きます。'],
        sol: [[nearB ? 'Across $b$ the gluing is $(u,v)\\mapsto(u,v+1)$.' : S.u < 0 ? 'Across $a$ the gluing is $(u,v)\\mapsto(u+1,\\,1-v)$, a shift with a flip.' : 'Across $a$ the gluing is $(u,v)\\mapsto(u+1,v)$.',
          nearB ? '$b$ を越える貼り合わせは $(u,v)\\mapsto(u,v+1)$ です。' : S.u < 0 ? '$a$ を越える貼り合わせは $(u,v)\\mapsto(u+1,\\,1-v)$ で、平行移動と反転です。' : '$a$ を越える貼り合わせは $(u,v)\\mapsto(u+1,v)$ です。'],
          [`So the center goes to $(${n(c2[0])},${n(c2[1])})$, and the two pieces fit together into one disc of the quotient: a small open set around a seam point.`, `したがって中心は $(${n(c2[0])},${n(c2[1])})$ に移り、二つの部分は商空間の一枚の円板につながります。継ぎ目の点のまわりの小さな開集合です。`]],
        set: { surf: si, pu, pv, g: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const w = randWord(r, r.int(2, 3)), I = inv(w), right = closedName(I);
        const pool = [['sphere', '球面'], ['torus', 'トーラス'], ['projective plane', '射影平面'], ['Klein bottle', 'クラインの壺'], ['connected sum of 2 tori', '2 個のトーラスの連結和'], ['connected sum of 3 projective planes', '3 個の射影平面の連結和']].filter((x) => x[0] !== right[0]);
        return {
          q: [`Which closed surface does the ${w.length}-gon with word $${wTeX(w)}$ give?`, `語 $${wTeX(w)}$ をもつ ${w.length} 角形から得られる閉曲面はどれですか。`],
          a: { type: 'choice', opts: [right, ...r.sample(pool, 3)], v: 0 },
          hint: ['Closed surfaces are classified by orientability and the Euler characteristic.', '閉曲面は、向き付け可能性とオイラー標数で分類されます。'],
          sol: [[`The corners fall into $V=${I.V}$ class${I.V === 1 ? '' : 'es'}, with $E=${I.E}$ and $F=1$, so $\\chi=${I.chi}$.`, `角は $V=${I.V}$ 個の類に分かれ、$E=${I.E}$、$F=1$ なので $\\chi=${I.chi}$ です。`],
            [I.orient ? 'Each letter occurs once with each exponent, so the surface is orientable, with genus $g=(2-\\chi)/2$.' : 'Some letter occurs twice with the same exponent, so the surface is non-orientable, a sum of $2-\\chi$ projective planes.', I.orient ? 'どの文字も指数 $+1$ と $-1$ で 1 回ずつ現れるので向き付け可能で、種数は $g=(2-\\chi)/2$ です。' : '同じ指数で 2 回現れる文字があるので向き付け不可能で、$2-\\chi$ 個の射影平面の連結和です。'],
            [`It is the ${right[0]}.`, `${right[1]}です。`]],
        };
      }
      if (form === 1) {
        const F = r.pick([
          ['a connected sum of $g$ tori', '$g$ 個のトーラスの連結和', '2-2g', 'g', 'A model is the $4g$-gon $a_1b_1a_1^{-1}b_1^{-1}\\cdots a_gb_ga_g^{-1}b_g^{-1}$, with $V=1$, $E=2g$, $F=1$', 'モデルは $4g$ 角形 $a_1b_1a_1^{-1}b_1^{-1}\\cdots a_gb_ga_g^{-1}b_g^{-1}$ で、$V=1$、$E=2g$、$F=1$ です'],
          ['a connected sum of $k$ projective planes', '$k$ 個の射影平面の連結和', '2-k', 'k', 'A model is the $2k$-gon $a_1a_1a_2a_2\\cdots a_ka_k$, with $V=1$, $E=k$, $F=1$', 'モデルは $2k$ 角形 $a_1a_1a_2a_2\\cdots a_ka_k$ で、$V=1$、$E=k$、$F=1$ です'],
          ['a sphere with $b$ open discs removed', '$b$ 個の開円板を取り除いた球面', '2-b', 'b', 'Removing an open disc deletes one face and keeps $V-E$, so each hole lowers $\\chi$ by $1$ from the sphere\'s $2$', '開円板を一つ取り除くと面が一つ減り $V-E$ は変わらないので、穴一つごとに $\\chi$ は球面の $2$ から $1$ ずつ下がります'],
          ['a torus with $b$ open discs removed', '$b$ 個の開円板を取り除いたトーラス', '-b', 'b', 'Each hole lowers $\\chi$ by $1$ from the torus\'s $0$', '穴一つごとに $\\chi$ はトーラスの $0$ から $1$ ずつ下がります'],
        ]);
        return {
          q: [`Give the Euler characteristic of ${F[0]} as a formula in $${F[3]}$.`, `${F[1]}のオイラー標数を $${F[3]}$ の式で答えてください。`],
          a: { type: 'expr', v: F[2], vars: [F[3]], dom: { [F[3]]: [1, 6] }, lhs: ['$\\chi=$', '$\\chi=$'] },
          hint: ['Use a polygon model and count $V-E+F$, or use $\\chi(X\\#Y)=\\chi(X)+\\chi(Y)-2$.', '多角形のモデルで $V-E+F$ を数えるか、$\\chi(X\\#Y)=\\chi(X)+\\chi(Y)-2$ を使います。'],
          sol: [[`${F[4]}.`, `${F[5]}。`], [`So $\\chi=${F[2]}$. The Euler characteristic, together with orientability and the number of boundary circles, determines a compact surface up to homeomorphism.`, `したがって $\\chi=${F[2]}$ です。オイラー標数は、向き付け可能性と境界の円の数とあわせて、コンパクトな曲面を同相を除いて決定します。`]],
        };
      }
      const orient = r.chance(0.5), m = r.int(2, 5), chi = orient ? 2 - 2 * m : 2 - m;
      return {
        q: [orient ? `The $4g$-gon $a_1b_1a_1^{-1}b_1^{-1}\\cdots a_gb_ga_g^{-1}b_g^{-1}$ is glued into a closed surface with $\\chi=${chi}$. What is $g$?` : `The $2k$-gon $a_1a_1a_2a_2\\cdots a_ka_k$ is glued into a closed surface with $\\chi=${chi}$. What is $k$?`,
          orient ? `$4g$ 角形 $a_1b_1a_1^{-1}b_1^{-1}\\cdots a_gb_ga_g^{-1}b_g^{-1}$ を貼り合わせると、$\\chi=${chi}$ の閉曲面になります。$g$ はいくつですか。` : `$2k$ 角形 $a_1a_1a_2a_2\\cdots a_ka_k$ を貼り合わせると、$\\chi=${chi}$ の閉曲面になります。$k$ はいくつですか。`],
        a: { type: 'int', v: m },
        hint: ['Show that all corners become one vertex, then count edges.', 'すべての角が一つの頂点になることを確かめてから、辺を数えます。'],
        sol: [[orient ? 'Following the corners around shows they are all identified: $V=1$. There are $2g$ edge pairs and one face.' : 'Each $a_ia_i$ joins the corners on both sides, so all corners are identified: $V=1$. There are $k$ edge pairs and one face.', orient ? '角をたどると、すべてが同一視されて $V=1$ になります。辺の対は $2g$ 組、面は 1 枚です。' : '各 $a_ia_i$ が両側の角をつなぐので、すべての角が同一視されて $V=1$ です。辺の対は $k$ 組、面は 1 枚です。'],
          [orient ? `So $\\chi=1-2g+1=2-2g=${chi}$, giving $g=${m}$.` : `So $\\chi=1-k+1=2-k=${chi}$, giving $k=${m}$.`, orient ? `したがって $\\chi=1-2g+1=2-2g=${chi}$ から $g=${m}$ です。` : `したがって $\\chi=1-k+1=2-k=${chi}$ から $k=${m}$ です。`]],
      };
    },
  ];
})();
