'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, yes = ['Yes', 'はい'], no = ['No', 'いいえ'];
  const s3 = (x) => sig(x, 3), s4 = (x) => sig(x, 4);
  const pn = (x, p) => (p === Infinity ? Math.max(...x.map(Math.abs)) : Math.pow(x.reduce((s, v) => s + Math.abs(v) ** p, 0), 1 / p));
  const vec = (x) => `(${x.map((v) => n(v)).join(', ')})`;

  /* ---------------- bs-baire ---------------- */
  Q['bs-baire'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const which = r.int(0, 3);
        const QS = [['the rationals $\\mathbb Q$ as a subset of $\\mathbb R$', '$\\mathbb R$ の部分集合としての有理数 $\\mathbb Q$', 0], ['the interval $[0, 1]$ as a subset of itself', 'それ自身の部分集合としての区間 $[0, 1]$', 1], ['a finite set of points in $\\mathbb R$', '$\\mathbb R$ の有限個の点の集合', 0], ['the Cantor set as a subset of $\\mathbb R$', '$\\mathbb R$ の部分集合としてのカントール集合', 0]][which];
        return {
          q: [`Is ${QS[0]} meager, that is, a countable union of nowhere dense sets? (Answer No if it is not meager.)`, `${QS[1]}はやせた集合、つまりどこでも稠密でない集合の可算個の和ですか。（やせていなければ「いいえ」と答えてください。）`],
          a: { type: 'choice', opts: [yes, no], v: QS[2], fixed: true },
          hint: ['A single point is nowhere dense in $\\mathbb R$; Baire forbids a complete space from being meager in itself.', '1 点は $\\mathbb R$ でどこでも稠密ではありません。ベールの定理により、完備空間はそれ自身の中でやせていることはありません。'],
          sol: [[which === 1 ? '$[0, 1]$ is complete, so by Baire it is not a countable union of nowhere dense closed sets.' : which === 3 ? 'The Cantor set is closed with empty interior, so it is nowhere dense, hence meager.' : 'It is a countable union of points, and each point is closed with empty interior in $\\mathbb R$.', which === 1 ? '$[0, 1]$ は完備なので、ベールの定理によりどこでも稠密でない閉集合の可算個の和ではありません。' : which === 3 ? 'カントール集合は内部が空な閉集合なので、どこでも稠密でなく、したがってやせています。' : 'これは点の可算個の和で、各点は $\\mathbb R$ で内部が空な閉集合です。'], [`So the answer is ${QS[2] === 0 ? 'Yes' : 'No'}.`, `したがって答えは「${QS[2] === 0 ? 'はい' : 'いいえ'}」です。`]],
        };
      }
      const A = r.pick([0.02, 0.03, 0.045, 0.054, 0.09]), P0 = r.pick([0.004, 0.005, 0.008, 0.01, 0.02]);
      if (form === 1) return {
        q: [`A triangle wave has amplitude $A = ${n(A)}$ (it runs between $-A$ and $A$) and period $P = ${n(P0)}$. What is the absolute value of its slope?`, `三角波の振幅は $A = ${n(A)}$（$-A$ から $A$ まで動きます）、周期は $P = ${n(P0)}$ です。傾きの絶対値はいくつですか。`],
        a: { type: 'num', v: (4 * A) / P0 },
        hint: ['In half a period it rises from $-A$ to $A$.', '半周期で $-A$ から $A$ まで上がります。'],
        sol: [[`It climbs $2A = ${n(2 * A)}$ in $P/2 = ${n(P0 / 2)}$.`, `$P/2 = ${n(P0 / 2)}$ の間に $2A = ${n(2 * A)}$ 上がります。`], [`So the slope is $4A/P = ${s4((4 * A) / P0)}$: a tiny wave can be very steep, which is how $g$ stays close to $f$ yet escapes $E_n$.`, `よって傾きは $4A/P = ${s4((4 * A) / P0)}$ です。小さな波でも非常に急になりえます。$g$ が $f$ に近いまま $E_n$ から抜け出すのはこのしくみです。`]],
      };
      const Lp = r.pick([0, 1.5, 2.1, 3, 5]), nn = r.int(3, 40), A2 = r.pick([0.02, 0.045, 0.054]);
      return {
        q: [`A polygon $p$ has slopes at most $L_p = ${n(Lp)}$. Adding a triangle wave of slope $s$, what is the smallest $s$ that guarantees every slope of $g$ exceeds $n = ${nn}$?`, `折れ線 $p$ の傾きは $L_p = ${n(Lp)}$ 以下です。傾き $s$ の三角波を足すとき、$g$ のすべての傾きが $n = ${nn}$ を超えることを保証する最小の $s$ はいくつですか（境界値で答えてください）。`],
        a: { type: 'num', v: nn + Lp },
        hint: ['On a piece where both are linear, the slope of $g$ is at least $s - L_p$.', '両方が直線の区間では、$g$ の傾きは少なくとも $s - L_p$ です。'],
        sol: [['The slopes add, and the worst case is $p$ sloping against the wave: $|g\'| \\ge s - L_p$.', '傾きは足し合わされ、最悪の場合は $p$ が波と逆向きに傾くときで、$|g\'| \\ge s - L_p$ です。'], [`So $s > n + L_p = ${n(nn + Lp)}$ is needed; the lab takes $s = 2(n + L_p)$ for room to spare.`, `したがって $s > n + L_p = ${n(nn + Lp)}$ が必要です。実験では余裕をもって $s = 2(n + L_p)$ としています。`]],
        set: { n: nn },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const eps = r.pick([0.04, 0.06, 0.1, 0.12, 0.2]), Lp = r.pick([1.2, 2.14, 3, 4.5]), nn = r.int(5, 50), A = 0.45 * eps, K = Math.ceil((nn + Lp) / (2 * A));
        return {
          q: [`With $\\varepsilon = ${n(eps)}$, the lab adds a triangle wave of amplitude $A = 0.45\\varepsilon$ and slope at least $2(n + L_p)$ to a polygon with $L_p = ${n(Lp)}$, for $n = ${nn}$. With a whole number of teeth on $[0, 1]$, how many teeth are needed at least?`, `$\\varepsilon = ${n(eps)}$ のとき、実験では $L_p = ${n(Lp)}$ の折れ線に、振幅 $A = 0.45\\varepsilon$、傾き $2(n + L_p)$ 以上の三角波を足します（$n = ${nn}$）。$[0, 1]$ に整数個の歯を並べるとき、少なくともいくつの歯が必要ですか。`],
          a: { type: 'int', v: K },
          hint: ['Slope $4A/P \\ge 2(n + L_p)$ gives $P \\le 2A/(n + L_p)$, and the number of teeth is $1/P$.', '傾き $4A/P \\ge 2(n + L_p)$ から $P \\le 2A/(n + L_p)$ で、歯の数は $1/P$ です。'],
          sol: [[`$A = ${n(A, 4)}$ and $P \\le 2A/(n + L_p) = ${n((2 * A) / (nn + Lp), 5)}$.`, `$A = ${n(A, 4)}$、$P \\le 2A/(n + L_p) = ${n((2 * A) / (nn + Lp), 5)}$ です。`], [`So at least $\\lceil (n + L_p)/2A \\rceil = ${K}$ teeth: the smaller the ball and the larger $n$, the finer the zigzag, but it always fits.`, `したがって歯は少なくとも $\\lceil (n + L_p)/2A \\rceil = ${K}$ 個です。球が小さく $n$ が大きいほどジグザグは細かくなりますが、常に収まります。`]],
          set: { n: nn, eps },
        };
      }
      const Qd = r.pick([3, 4, 5, 6]), cands = [];
      for (let q = 1; q <= Qd; q++) for (let p = 0; p <= q; p++) cands.push(p / q);
      const fr = [...new Set(cands.map((v) => +v.toFixed(12)))].sort((a, b) => a - b);
      let x; do { x = r.int(3, 97) / 100; } while (fr.some((v) => Math.abs(v - x) < 1e-9));
      const lo = Math.max(...fr.filter((v) => v < x)), hi = Math.min(...fr.filter((v) => v > x));
      return {
        q: [`$F$ is the set of fractions in $[0, 1]$ with denominator at most $${Qd}$. How long is the gap of $[0, 1]\\setminus F$ that contains $x = ${n(x)}$?`, `$F$ を、分母が $${Qd}$ 以下の $[0, 1]$ の分数の集合とします。$[0, 1]\\setminus F$ のすき間のうち $x = ${n(x)}$ を含むものの長さはいくつですか。`],
        a: { type: 'num', v: hi - lo, tol: 1e-4 },
        hint: ['Find the nearest fraction with small denominator on each side of $x$.', '$x$ の両側で、分母が小さい最も近い分数を探します。'],
        sol: [[`The neighbors of $${n(x)}$ in $F$ are $${n(lo, 4)}$ and $${n(hi, 4)}$.`, `$F$ の中での $${n(x)}$ の両隣は $${n(lo, 4)}$ と $${n(hi, 4)}$ です。`], [`The gap has length $${n(hi - lo, 4)}$. $F$ is finite and closed, so its complement is open and dense, and Baire's argument picks a closed interval inside such a gap.`, `すき間の長さは $${n(hi - lo, 4)}$ です。$F$ は有限で閉じているので補集合は開いていて稠密であり、ベールの議論はそうしたすき間の中に閉区間を選びます。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const eps = r.pick([0.001, 0.01, 0.05, 0.1]);
        return {
          q: [`Enumerate the rationals $q_1, q_2, \\dots$ and let $U = \\bigcup_i (q_i - \\varepsilon 2^{-i}, q_i + \\varepsilon 2^{-i})$ with $\\varepsilon = ${n(eps)}$. $U$ is open and dense. What upper bound does this give for the total length of $U$?`, `有理数を $q_1, q_2, \\dots$ と並べ、$\\varepsilon = ${n(eps)}$ として $U = \\bigcup_i (q_i - \\varepsilon 2^{-i}, q_i + \\varepsilon 2^{-i})$ とします。$U$ は開いていて稠密です。$U$ の長さの合計の上界はいくつになりますか。`],
          a: { type: 'num', v: 2 * eps },
          hint: ['Add the lengths of the intervals.', '区間の長さを足し合わせます。'],
          sol: [[`The lengths are $2\\varepsilon 2^{-i}$, summing to $2\\varepsilon = ${n(2 * eps)}$.`, `長さは $2\\varepsilon 2^{-i}$ で、和は $2\\varepsilon = ${n(2 * eps)}$ です。`], ['So the intersection of $U$ over $\\varepsilon = 1/k$ is a dense $G_\\delta$ of measure zero: comeager yet null. Baire category and measure measure different kinds of largeness.', 'したがって $\\varepsilon = 1/k$ についての $U$ の共通部分は測度 0 の稠密な $G_\\delta$ 集合で、補集合はやせているのに測度 0 です。ベールのカテゴリーと測度は、異なる種類の大きさを測っています。']],
        };
      }
      return {
        q: ['Why does the proof that nowhere differentiable functions are generic use the sup norm on $C[0, 1]$ rather than the $L^1$ norm?', 'いたるところ微分不可能な関数が一般的であることの証明で、$L^1$ ノルムではなく $C[0, 1]$ の上限ノルムを使うのはなぜですか。'],
        a: { type: 'choice', opts: [['$C[0,1]$ with $L^1$ norm is not complete, so Baire does not apply', '$L^1$ ノルムの $C[0,1]$ は完備でないので、ベールの定理が使えないから'], ['The $L^1$ norm is not a norm on $C[0,1]$', '$L^1$ ノルムは $C[0,1]$ 上のノルムではないから'], ['Every continuous function is differentiable in the $L^1$ norm', '$L^1$ ノルムではすべての連続関数が微分可能だから'], ['The sets $E_n$ are open in the sup norm', '上限ノルムでは集合 $E_n$ が開集合だから']], v: 0 },
        hint: ['Baire needs a complete metric space.', 'ベールの定理には完備距離空間が必要です。'],
        sol: [['$(C[0,1], \\|\\cdot\\|_1)$ is a normed space, but its completion is $L^1$, so Cauchy sequences can leave it; Baire\'s nested balls need a limit inside the space.', '$(C[0,1], \\|\\cdot\\|_1)$ はノルム空間ですが、その完備化は $L^1$ なので、コーシー列が空間の外へ出ていくことがあります。ベールの入れ子の球には、空間の中に極限が必要です。'], ['The sets $E_n$ are closed (not open) in the sup norm, which is what makes them nowhere dense once their interior is shown empty.', '$E_n$ は上限ノルムで（開集合ではなく）閉集合で、内部が空であることを示せばどこでも稠密でないことになります。']],
      };
    },
  ];

  /* ---------------- bs-lebesgue ---------------- */
  Q['bs-lebesgue'] = [
    (r) => {
      const form = r.int(0, 2), m = r.int(2, 60);
      if (form === 0) return {
        q: [`What is the value of the Dirichlet kernel $D_{${m}}(0) = \\sum_{|k|\\le ${m}} e^{ik\\cdot0}$?`, `ディリクレ核の値 $D_{${m}}(0) = \\sum_{|k|\\le ${m}} e^{ik\\cdot0}$ はいくつですか。`],
        a: { type: 'int', v: 2 * m + 1 },
        hint: ['Every term is $1$.', 'どの項も $1$ です。'],
        sol: [[`There are $2n + 1 = ${2 * m + 1}$ terms, each equal to $1$.`, `項は $2n + 1 = ${2 * m + 1}$ 個あり、どれも $1$ です。`], ['The peak grows linearly in $n$ while its width shrinks like $1/n$, so the area under the main lobe stays bounded; it is the slowly decaying side lobes that make $\\int|D_n|$ grow.', '山の高さは $n$ に比例して増え、幅は $1/n$ のように縮むので、主な山の下の面積は有界のままです。$\\int|D_n|$ を増大させるのは、ゆっくり減衰する横の山です。']],
        set: { n: m },
      };
      if (form === 1) return {
        q: [`How many zeros does $D_{${m}}(t) = \\sin((n + \\tfrac12)t)/\\sin(t/2)$ have in $0 < t < \\pi$?`, `$D_{${m}}(t) = \\sin((n + \\tfrac12)t)/\\sin(t/2)$ は $0 < t < \\pi$ にいくつ零点をもちますか。`],
        a: { type: 'int', v: m },
        hint: ['Solve $(n + \\tfrac12)t = j\\pi$.', '$(n + \\tfrac12)t = j\\pi$ を解きます。'],
        sol: [[`The zeros are $t_j = 2\\pi j/(2n + 1)$, and $t_j < \\pi$ means $j < n + \\tfrac12$.`, `零点は $t_j = 2\\pi j/(2n + 1)$ で、$t_j < \\pi$ は $j < n + \\tfrac12$ を意味します。`], [`So $j = 1, \\dots, ${m}$: $${m}$ zeros, and $${m}$ sign changes that the norming function $f_n$ must follow.`, `したがって $j = 1, \\dots, ${m}$ で零点は $${m}$ 個あり、ノルムを達成する関数 $f_n$ が追わなければならない符号の変化も $${m}$ 回です。`]],
        set: { n: m },
      };
      return {
        q: ['Find the Lebesgue constant $L_1 = \\tfrac{1}{2\\pi}\\int_{-\\pi}^{\\pi}|1 + 2\\cos t|\\,dt$.', 'ルベーグ定数 $L_1 = \\tfrac{1}{2\\pi}\\int_{-\\pi}^{\\pi}|1 + 2\\cos t|\\,dt$ を求めてください。'],
        a: { type: 'num', v: 1 / 3 + (2 * Math.sqrt(3)) / PI, show: '\\tfrac13 + \\tfrac{2\\sqrt3}{\\pi}' },
        hint: ['$1 + 2\\cos t$ changes sign at $t = 2\\pi/3$.', '$1 + 2\\cos t$ は $t = 2\\pi/3$ で符号を変えます。'],
        sol: [['On $[0, \\pi]$: $\\int_0^{2\\pi/3}(1 + 2\\cos t)\\,dt = \\tfrac{2\\pi}{3} + \\sqrt3$ and $-\\int_{2\\pi/3}^{\\pi}(1 + 2\\cos t)\\,dt = \\sqrt3 - \\tfrac{\\pi}{3}$.', '$[0, \\pi]$ 上で $\\int_0^{2\\pi/3}(1 + 2\\cos t)\\,dt = \\tfrac{2\\pi}{3} + \\sqrt3$、$-\\int_{2\\pi/3}^{\\pi}(1 + 2\\cos t)\\,dt = \\sqrt3 - \\tfrac{\\pi}{3}$ です。'], [`Adding and dividing by $\\pi$: $L_1 = \\tfrac13 + \\tfrac{2\\sqrt3}{\\pi} \\approx ${n(1 / 3 + (2 * Math.sqrt(3)) / PI, 4)}$, already above $1$.`, `足して $\\pi$ で割ると $L_1 = \\tfrac13 + \\tfrac{2\\sqrt3}{\\pi} \\approx ${n(1 / 3 + (2 * Math.sqrt(3)) / PI, 4)}$ で、すでに $1$ を超えています。`]],
        set: { n: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.pick([10, 50, 100, 1000, 10000, 1000000]), v = (4 / (PI * PI)) * Math.log(m) + 1.2703;
        return {
          q: [`Estimate the Lebesgue constant $L_n$ for $n = ${m}$ from $L_n \\approx \\tfrac{4}{\\pi^2}\\ln n + 1.2703$.`, `$L_n \\approx \\tfrac{4}{\\pi^2}\\ln n + 1.2703$ から、$n = ${m}$ のルベーグ定数 $L_n$ を見積もってください。`],
          a: { type: 'num', v, rel: 0.005 },
          hint: ['$4/\\pi^2 \\approx 0.4053$.', '$4/\\pi^2 \\approx 0.4053$ です。'],
          sol: [[`$\\ln ${m} = ${n(Math.log(m), 4)}$, so $L_n \\approx 0.4053\\times${n(Math.log(m), 4)} + 1.2703 = ${n(v, 4)}$.`, `$\\ln ${m} = ${n(Math.log(m), 4)}$ なので $L_n \\approx 0.4053\\times${n(Math.log(m), 4)} + 1.2703 = ${n(v, 4)}$ です。`], ['Unbounded, but only logarithmically: that is why divergence of a continuous Fourier series is invisible in practice, yet forced by Banach–Steinhaus.', '有界ではありませんが、増え方は対数的です。連続関数のフーリエ級数の発散が実際には見えないのに、バナッハ–シュタインハウスの定理によって必然であるのはこのためです。']],
          ...(m <= 200 ? { set: { n: m } } : {}),
        };
      }
      if (form === 1) {
        const a = [r.int(-3, 3), r.int(-3, 3), r.int(-3, 3), r.int(-3, 3), r.int(-3, 3)], m = r.int(1, 4), v = a.slice(0, m + 1).reduce((s, c) => s + c, 0);
        const terms = a.map((c, k) => (c === 0 ? '' : `${c > 0 ? '+' : '-'} ${Math.abs(c) === 1 && k ? '' : Math.abs(c)}${k ? (k === 1 ? '\\cos t' : `\\cos ${k}t`) : ''}`)).filter(Boolean).join(' ').replace(/^\+ /, '') || '0';
        return {
          q: [`For $f(t) = ${terms}$, find the partial sum $S_${m}f(0)$.`, `$f(t) = ${terms}$ のとき、部分和 $S_${m}f(0)$ を求めてください。`],
          a: { type: 'int', v },
          hint: ['$S_n$ keeps the frequencies $|k| \\le n$ and drops the rest; then set $t = 0$.', '$S_n$ は $|k| \\le n$ の周波数を残し、残りを捨てます。それから $t = 0$ とします。'],
          sol: [[`$S_${m}f$ keeps the terms with frequency at most $${m}$: their coefficients are $${a.slice(0, m + 1).join(', ')}$.`, `$S_${m}f$ は周波数が $${m}$ 以下の項を残し、その係数は $${a.slice(0, m + 1).join(', ')}$ です。`], [`At $t = 0$ each cosine is $1$, so $S_${m}f(0) = ${v}$. This is the functional $f \\mapsto \\tfrac{1}{2\\pi}\\int f\\,D_${m}$ evaluated on a trigonometric polynomial.`, `$t = 0$ ではどの余弦も $1$ なので $S_${m}f(0) = ${v}$ です。これは汎関数 $f \\mapsto \\tfrac{1}{2\\pi}\\int f\\,D_${m}$ を三角多項式で評価したものです。`]],
        };
      }
      const Lt = r.pick([3, 4, 5, 6]), m = Math.exp(((Lt - 1.2703) * PI * PI) / 4);
      return {
        q: [`Using $L_n \\approx \\tfrac{4}{\\pi^2}\\ln n + 1.2703$, roughly how large must $n$ be for $L_n$ to reach $${Lt}$?`, `$L_n \\approx \\tfrac{4}{\\pi^2}\\ln n + 1.2703$ を使うと、$L_n$ が $${Lt}$ に達するには $n$ はおよそどれだけ大きくなければなりませんか。`],
        a: { type: 'num', v: m, rel: 0.02 },
        hint: ['Solve for $\\ln n$, then exponentiate.', '$\\ln n$ について解き、指数をとります。'],
        sol: [[`$\\ln n = \\tfrac{\\pi^2}{4}(${Lt} - 1.2703) = ${n(((Lt - 1.2703) * PI * PI) / 4, 4)}$.`, `$\\ln n = \\tfrac{\\pi^2}{4}(${Lt} - 1.2703) = ${n(((Lt - 1.2703) * PI * PI) / 4, 4)}$ です。`], [`So $n \\approx ${s3(m)}$: each extra unit of $L_n$ multiplies $n$ by $e^{\\pi^2/4} \\approx 11.8$.`, `よって $n \\approx ${s3(m)}$ です。$L_n$ が 1 増えるごとに $n$ は $e^{\\pi^2/4} \\approx 11.8$ 倍になります。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.int(2, 6);
        return {
          q: [`Give $\\sum_{k=-${m}}^{${m}} e^{ikt}$ in closed form as a function of $t$.`, `$\\sum_{k=-${m}}^{${m}} e^{ikt}$ を $t$ の関数として閉じた形で答えてください。`],
          a: { type: 'expr', v: `sin(${m + 0.5}*t)/sin(t/2)`, vars: ['t'], dom: { t: [0.35, 2.9] }, lhs: [`$D_${m}(t) =$`, `$D_${m}(t) =$`] },
          hint: ['Sum the geometric series and multiply top and bottom by $e^{-it/2}$.', '等比級数を足し、分子と分母に $e^{-it/2}$ を掛けます。'],
          sol: [[`$\\sum_{k=-n}^{n} e^{ikt} = e^{-int}\\frac{e^{i(2n+1)t} - 1}{e^{it} - 1} = \\frac{e^{i(n+1/2)t} - e^{-i(n+1/2)t}}{e^{it/2} - e^{-it/2}}$.`, `$\\sum_{k=-n}^{n} e^{ikt} = e^{-int}\\frac{e^{i(2n+1)t} - 1}{e^{it} - 1} = \\frac{e^{i(n+1/2)t} - e^{-i(n+1/2)t}}{e^{it/2} - e^{-it/2}}$ です。`], [`So $D_${m}(t) = \\sin(${n(m + 0.5)}t)/\\sin(t/2)$.`, `よって $D_${m}(t) = \\sin(${n(m + 0.5)}t)/\\sin(t/2)$ です。`]],
          set: { n: m },
        };
      }
      if (form === 1) {
        const which = r.int(0, 1);
        return {
          q: [which ? 'Operators $T_k$ on a Banach space have $\\|T_k\\| = k$. Must some $x$ have $\\sup_k \\|T_kx\\| = \\infty$?' : 'Operators $T_k$ on a normed space that is not complete have $\\|T_k\\| = k$. Must some $x$ have $\\sup_k \\|T_kx\\| = \\infty$?', which ? 'バナッハ空間上の作用素 $T_k$ が $\\|T_k\\| = k$ を満たします。$\\sup_k \\|T_kx\\| = \\infty$ となる $x$ が必ずありますか。' : '完備でないノルム空間上の作用素 $T_k$ が $\\|T_k\\| = k$ を満たします。$\\sup_k \\|T_kx\\| = \\infty$ となる $x$ が必ずありますか。'],
          a: { type: 'choice', opts: [yes, no], v: which ? 0 : 1, fixed: true },
          hint: ['Uniform boundedness requires completeness of the domain.', '一様有界性原理には定義域の完備性が必要です。'],
          sol: which
            ? [['If $\\sup_k \\|T_kx\\| < \\infty$ for every $x$, Banach–Steinhaus would give $\\sup_k \\|T_k\\| < \\infty$.', 'すべての $x$ で $\\sup_k \\|T_kx\\| < \\infty$ なら、バナッハ–シュタインハウスの定理により $\\sup_k \\|T_k\\| < \\infty$ となります。'], ['That contradicts $\\|T_k\\| = k$, so such an $x$ exists; in fact such $x$ form a dense $G_\\delta$.', 'これは $\\|T_k\\| = k$ に矛盾するので、そうした $x$ は存在します。実際、そうした $x$ は稠密な $G_\\delta$ 集合をなします。']]
            : [['Without completeness the conclusion can fail: on finitely supported sequences let $T_kx = k\\,x_k\\,e_1$, so $\\|T_k\\| = k$.', '完備性がないと結論は成り立たないことがあります。有限個の項だけが 0 でない数列の空間で $T_kx = k\\,x_k\\,e_1$ とすると、$\\|T_k\\| = k$ です。'], ['For each such $x$ only finitely many $T_kx$ are nonzero, so $\\sup_k\\|T_kx\\| < \\infty$ for every $x$: no.', 'そうした $x$ ごとに 0 でない $T_kx$ は有限個なので、すべての $x$ で $\\sup_k\\|T_kx\\| < \\infty$ です。答えは「いいえ」です。']],
        };
      }
      return {
        q: ['The Fejér means $\\sigma_n f = \\tfrac{1}{n+1}\\sum_{k=0}^{n} S_kf$ have kernel $F_n \\ge 0$ with $\\tfrac{1}{2\\pi}\\int F_n = 1$. What is the norm of $f \\mapsto \\sigma_nf(0)$ on $C(\\mathbb T)$?', 'フェイエール平均 $\\sigma_n f = \\tfrac{1}{n+1}\\sum_{k=0}^{n} S_kf$ の核 $F_n$ は $F_n \\ge 0$、$\\tfrac{1}{2\\pi}\\int F_n = 1$ を満たします。$C(\\mathbb T)$ 上の汎関数 $f \\mapsto \\sigma_nf(0)$ のノルムはいくつですか。'],
        a: { type: 'num', v: 1, tol: 1e-6 },
        hint: ['The norm of $f \\mapsto \\tfrac{1}{2\\pi}\\int fK$ is $\\tfrac{1}{2\\pi}\\int|K|$.', '$f \\mapsto \\tfrac{1}{2\\pi}\\int fK$ のノルムは $\\tfrac{1}{2\\pi}\\int|K|$ です。'],
        sol: [['Since $F_n \\ge 0$, $\\tfrac{1}{2\\pi}\\int|F_n| = \\tfrac{1}{2\\pi}\\int F_n = 1$.', '$F_n \\ge 0$ なので $\\tfrac{1}{2\\pi}\\int|F_n| = \\tfrac{1}{2\\pi}\\int F_n = 1$ です。'], ['The norms are bounded, so uniform boundedness raises no obstruction, and indeed $\\sigma_nf \\to f$ uniformly for every continuous $f$ (Fejér).', 'ノルムは有界なので一様有界性原理による障害はなく、実際すべての連続関数 $f$ で $\\sigma_nf \\to f$ が一様に成り立ちます（フェイエール）。']],
      };
    },
  ];

  /* ---------------- bs-hahn-banach ---------------- */
  const PK = [1, 1.5, 2, 3, 4, Infinity];
  Q['bs-hahn-banach'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const x = [r.int(-4, 4), r.int(-4, 4), r.nz(-4, 4)].map((v) => v / 2), pi = r.pick([0, 2, 5]), p = PK[pi];
        return {
          q: [`Find $\\|x\\|_{${p === Infinity ? '\\infty' : p}}$ for $x = ${vec(x)}$.`, `$x = ${vec(x)}$ の $\\|x\\|_{${p === Infinity ? '\\infty' : p}}$ を求めてください。`],
          a: { type: 'num', v: pn(x, p) },
          hint: [p === Infinity ? 'The largest absolute coordinate.' : p === 1 ? 'The sum of the absolute values.' : 'The square root of the sum of squares.', p === Infinity ? '座標の絶対値の最大値です。' : p === 1 ? '絶対値の和です。' : '2 乗の和の平方根です。'],
          sol: [[`$\\|x\\|_{${p === Infinity ? '\\infty' : p}} = ${p === Infinity ? `\\max(${x.map((v) => n(Math.abs(v))).join(', ')})` : p === 1 ? x.map((v) => n(Math.abs(v))).join(' + ') : `\\sqrt{${x.map((v) => n(v * v)).join(' + ')}}`} = ${s4(pn(x, p))}$.`, `$\\|x\\|_{${p === Infinity ? '\\infty' : p}} = ${p === Infinity ? `\\max(${x.map((v) => n(Math.abs(v))).join(', ')})` : p === 1 ? x.map((v) => n(Math.abs(v))).join(' + ') : `\\sqrt{${x.map((v) => n(v * v)).join(' + ')}}`} = ${s4(pn(x, p))}$ です。`], [`So $x$ lies ${pn(x, p) > 1 ? 'outside' : 'inside'} the unit ball of this norm.`, `したがって $x$ はこのノルムの単位球の${pn(x, p) > 1 ? '外' : '内側'}にあります。`]],
          ...(x.every((v) => Math.abs(v) <= 2) ? { set: { pk: pi, x1: x[0], x2: x[1], x3: x[2] } } : {}),
        };
      }
      if (form === 1) {
        const p = r.pick([1.25, 1.5, 3, 4, 5]);
        return {
          q: [`What is the exponent $q$ of the dual norm of $\\ell^{${p}}$, with $\\tfrac1p + \\tfrac1q = 1$?`, `$\\tfrac1p + \\tfrac1q = 1$ を満たす、$\\ell^{${p}}$ の双対ノルムの指数 $q$ はいくつですか。`],
          a: { type: 'num', v: p / (p - 1) },
          hint: ['$q = p/(p - 1)$.', '$q = p/(p - 1)$ です。'],
          sol: [[`$q = ${p}/${n(p - 1)} = ${s4(p / (p - 1))}$.`, `$q = ${p}/${n(p - 1)} = ${s4(p / (p - 1))}$ です。`], ['Hölder\'s inequality $|\\sum f_iy_i| \\le \\|f\\|_q\\|y\\|_p$ says this $q$-norm is exactly the norm of $f$ as a functional on $\\ell^p$.', 'ヘルダーの不等式 $|\\sum f_iy_i| \\le \\|f\\|_q\\|y\\|_p$ は、この $q$ ノルムが $\\ell^p$ 上の汎関数としての $f$ のノルムにちょうど等しいことを述べています。']],
        };
      }
      const pi = r.pick([0, 2, 5]), p = PK[pi], x = pi === 0 ? r.pick([[1, 0, 0.5], [1.2, 0.6, 0.9], [0, 1, 0]]) : pi === 5 ? r.pick([[1.2, 1.2, 0.9], [1.2, 0.6, 0.9], [1, -1, 1]]) : [1.2, 0.6, 0.9];
      const cnt = pi === 2 ? 1 : pi === 0 ? 2 ** x.filter((v) => v === 0).length : x.filter((v) => Math.abs(v) === pn(x, Infinity)).length, uniq = cnt === 1;
      return {
        q: [`In $\\ell^{${p === Infinity ? '\\infty' : p}}(\\mathbb R^3)$, is the norming functional of $x = ${vec(x)}$ (norm $1$, $f(x) = \\|x\\|$) unique?`, `$\\ell^{${p === Infinity ? '\\infty' : p}}(\\mathbb R^3)$ で、$x = ${vec(x)}$ のノルム付け汎関数（ノルム $1$、$f(x) = \\|x\\|$）は一意ですか。`],
        a: { type: 'choice', opts: [yes, no], v: uniq ? 0 : 1, fixed: true },
        hint: ['Unique exactly when the unit sphere is smooth at $x/\\|x\\|$.', '単位球面が $x/\\|x\\|$ で滑らかなときにちょうど一意です。'],
        sol: [[pi === 2 ? 'The Euclidean sphere is smooth everywhere: $f = x/|x|$ only.' : pi === 0 ? `In $\\ell^1$, $f_i = \\operatorname{sgn}x_i$ where $x_i \\ne 0$, and any value in $[-1, 1]$ where $x_i = 0$; here ${cnt === 1 ? 'no coordinate vanishes' : 'a coordinate vanishes'}.` : `In $\\ell^\\infty$, $f$ must put all its weight on coordinates where $|x_i| = \\|x\\|_\\infty$; here there ${cnt === 1 ? 'is one such coordinate' : `are ${cnt}`}.`, pi === 2 ? 'ユークリッド球面はいたるところ滑らかで、$f = x/|x|$ だけです。' : pi === 0 ? `$\\ell^1$ では、$x_i \\ne 0$ の座標で $f_i = \\operatorname{sgn}x_i$、$x_i = 0$ の座標では $[-1, 1]$ のどの値でもかまいません。ここでは${cnt === 1 ? '0 になる座標はありません' : '0 になる座標があります'}。` : `$\\ell^\\infty$ では、$f$ は $|x_i| = \\|x\\|_\\infty$ となる座標だけに重みを置かなければなりません。ここではそうした座標は ${cnt} 個です。`], [uniq ? 'So it is unique.' : 'So it is not unique: $x/\\|x\\|$ sits on an edge or a corner, where many planes support the ball.', uniq ? 'したがって一意です。' : 'したがって一意ではありません。$x/\\|x\\|$ は稜か角にあり、そこでは多くの平面が球を支えます。']],
        set: { pk: pi, x1: x[0], x2: x[1], x3: x[2] },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const x = [r.nz(-4, 4), r.nz(-4, 4), r.nz(-4, 4)].map((v) => v / 2), i = r.int(0, 2), l = Math.hypot(...x);
        return {
          q: [`In $\\ell^2(\\mathbb R^3)$, find coordinate $f_${i + 1}$ of the norming functional of $x = ${vec(x)}$.`, `$\\ell^2(\\mathbb R^3)$ で、$x = ${vec(x)}$ のノルム付け汎関数の座標 $f_${i + 1}$ を求めてください。`],
          a: { type: 'num', v: x[i] / l, tol: 0.0015 },
          hint: ['For $p = 2$ the norming functional is $x/|x|$.', '$p = 2$ ではノルム付け汎関数は $x/|x|$ です。'],
          sol: [[`$|x| = \\sqrt{${x.map((v) => n(v * v)).join(' + ')}} = ${s4(l)}$.`, `$|x| = \\sqrt{${x.map((v) => n(v * v)).join(' + ')}} = ${s4(l)}$ です。`], [`$f_${i + 1} = ${n(x[i])}/${s4(l)} = ${n(x[i] / l, 4)}$; the supporting plane $f(y) = 1$ is the tangent plane of the unit sphere at $x/|x|$.`, `$f_${i + 1} = ${n(x[i])}/${s4(l)} = ${n(x[i] / l, 4)}$ です。支持平面 $f(y) = 1$ は $x/|x|$ での単位球面の接平面です。`]],
          ...(x.every((v) => Math.abs(v) <= 2) ? { set: { pk: 2, x1: x[0], x2: x[1], x3: x[2] } } : {}),
        };
      }
      const x = [r.nz(-3, 3), r.nz(-3, 3), r.nz(-3, 3)].map((v) => v / 2), y = [r.int(-3, 3), r.int(-3, 3), r.int(-3, 3)].map((v) => v / 2), f = x.map(Math.sign), v = f.reduce((s, c, i) => s + c * y[i], 0);
      return {
        q: [`In $\\ell^1(\\mathbb R^3)$ let $f$ be the norming functional of $x = ${vec(x)}$. Evaluate $f(y)$ for $y = ${vec(y)}$.`, `$\\ell^1(\\mathbb R^3)$ で $x = ${vec(x)}$ のノルム付け汎関数を $f$ とします。$y = ${vec(y)}$ での $f(y)$ を求めてください。`],
        a: { type: 'num', v, tol: 1e-6 },
        hint: ['With no zero coordinate, $f = (\\operatorname{sgn}x_1, \\operatorname{sgn}x_2, \\operatorname{sgn}x_3)$.', '0 の座標がなければ $f = (\\operatorname{sgn}x_1, \\operatorname{sgn}x_2, \\operatorname{sgn}x_3)$ です。'],
        sol: [[`$f = ${vec(f)}$, which has $\\|f\\|_\\infty = 1$ and $f(x) = \\|x\\|_1 = ${n(pn(x, 1))}$.`, `$f = ${vec(f)}$ で、$\\|f\\|_\\infty = 1$、$f(x) = \\|x\\|_1 = ${n(pn(x, 1))}$ です。`], [`$f(y) = ${n(v)}$, and as Hölder demands $|f(y)| \\le \\|y\\|_1 = ${n(pn(y, 1))}$.`, `$f(y) = ${n(v)}$ で、ヘルダーの不等式のとおり $|f(y)| \\le \\|y\\|_1 = ${n(pn(y, 1))}$ です。`]],
        set: { pk: 0, x1: x[0], x2: x[1], x3: x[2] },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const x = [r.nz(-3, 3), r.nz(-3, 3), r.nz(-3, 3)].map((v) => v / 2), i = r.int(0, 2), nx = pn(x, 3), v = (Math.sign(x[i]) * x[i] * x[i]) / (nx * nx);
        return {
          q: [`In $\\ell^3(\\mathbb R^3)$ find coordinate $f_${i + 1}$ of the norming functional of $x = ${vec(x)}$.`, `$\\ell^3(\\mathbb R^3)$ で、$x = ${vec(x)}$ のノルム付け汎関数の座標 $f_${i + 1}$ を求めてください。`],
          a: { type: 'num', v, tol: 0.0015 },
          hint: ['Equality in Hölder: $f_i = \\operatorname{sgn}(x_i)|x_i|^{p-1}/\\|x\\|_p^{p-1}$.', 'ヘルダーの等号条件：$f_i = \\operatorname{sgn}(x_i)|x_i|^{p-1}/\\|x\\|_p^{p-1}$ です。'],
          sol: [[`$\\|x\\|_3 = (${x.map((c) => n(Math.abs(c) ** 3, 4)).join(' + ')})^{1/3} = ${s4(nx)}$.`, `$\\|x\\|_3 = (${x.map((c) => n(Math.abs(c) ** 3, 4)).join(' + ')})^{1/3} = ${s4(nx)}$ です。`], [`$f_${i + 1} = \\operatorname{sgn}(${n(x[i])})\\,${n(x[i] * x[i], 4)}/${n(nx * nx, 4)} = ${n(v, 4)}$; then $\\|f\\|_{3/2} = 1$ and $f(x) = \\|x\\|_3$.`, `$f_${i + 1} = \\operatorname{sgn}(${n(x[i])})\\,${n(x[i] * x[i], 4)}/${n(nx * nx, 4)} = ${n(v, 4)}$ です。このとき $\\|f\\|_{3/2} = 1$、$f(x) = \\|x\\|_3$ です。`]],
          set: { pk: 3, x1: x[0], x2: x[1], x3: x[2] },
        };
      }
      if (form === 1) {
        const x = [r.nz(-4, 4), r.nz(-4, 4), r.nz(-4, 4)].map((v) => v / 2), pi = r.pick([2, 0]), p = PK[pi], nx = pn(x, p), f = pi === 2 ? x.map((c) => c / nx) : x.map(Math.sign), d = (nx - 1) / Math.hypot(...f);
        return {
          q: [`In $\\ell^{${p}}(\\mathbb R^3)$, how far (in Euclidean distance) is $x = ${vec(x)}$ from the supporting plane $\\{y : f(y) = 1\\}$ of its norming functional $f$?`, `$\\ell^{${p}}(\\mathbb R^3)$ で、$x = ${vec(x)}$ はそのノルム付け汎関数 $f$ の支持平面 $\\{y : f(y) = 1\\}$ から（ユークリッド距離で）どれだけ離れていますか。`],
          a: { type: 'num', v: Math.abs(d), tol: 0.002 },
          hint: ['The distance from $x$ to $\\{f = c\\}$ is $|f(x) - c|/|f|_2$, and $f(x) = \\|x\\|_p$.', '$x$ から $\\{f = c\\}$ までの距離は $|f(x) - c|/|f|_2$ で、$f(x) = \\|x\\|_p$ です。'],
          sol: [[`$\\|x\\|_${p} = ${s4(nx)}$ and $f = ${vec(f.map((c) => +c.toFixed(4)))}$ with $|f|_2 = ${s4(Math.hypot(...f))}$.`, `$\\|x\\|_${p} = ${s4(nx)}$、$f = ${vec(f.map((c) => +c.toFixed(4)))}$ で $|f|_2 = ${s4(Math.hypot(...f))}$ です。`], [`The distance is $|${s4(nx)} - 1|/${s4(Math.hypot(...f))} = ${n(Math.abs(d), 4)}$${nx > 1 ? ': the plane separates $x$ from the ball' : ': here $x$ is inside the ball, on the same side as the origin'}.`, `距離は $|${s4(nx)} - 1|/${s4(Math.hypot(...f))} = ${n(Math.abs(d), 4)}$ です${nx > 1 ? '。平面は $x$ と球を分離しています' : '。ここでは $x$ は球の内側、原点と同じ側にあります'}。`]],
          ...(x.every((v) => Math.abs(v) <= 2) ? { set: { pk: pi, x1: x[0], x2: x[1], x3: x[2] } } : {}),
        };
      }
      const which = r.int(0, 1);
      return {
        q: [which ? 'Which example shows that the closed graph theorem needs completeness?' : 'Which example shows that the open mapping theorem (bounded bijection has bounded inverse) needs completeness?', which ? '閉グラフ定理に完備性が必要であることを示す例はどれですか。' : '開写像定理（有界な全単射には有界な逆写像がある）に完備性が必要であることを示す例はどれですか。'],
        a: { type: 'choice', opts: which
          ? [['$f \\mapsto f\'$ from $(C^1[0,1], \\|\\cdot\\|_\\infty)$ to $C[0,1]$', '$(C^1[0,1], \\|\\cdot\\|_\\infty)$ から $C[0,1]$ への $f \\mapsto f\'$'], ['$f \\mapsto \\int_0^x f$ on $C[0,1]$', '$C[0,1]$ 上の $f \\mapsto \\int_0^x f$'], ['A linear functional on $\\mathbb R^3$', '$\\mathbb R^3$ 上の線形汎関数'], ['The identity on $\\ell^2$', '$\\ell^2$ 上の恒等写像']]
          : [['The identity from $(C[0,1], \\|\\cdot\\|_\\infty)$ to $(C[0,1], \\|\\cdot\\|_1)$', '$(C[0,1], \\|\\cdot\\|_\\infty)$ から $(C[0,1], \\|\\cdot\\|_1)$ への恒等写像'], ['The identity from $\\ell^1$ to $\\ell^1$', '$\\ell^1$ から $\\ell^1$ への恒等写像'], ['A rotation of $\\mathbb R^3$', '$\\mathbb R^3$ の回転'], ['$f \\mapsto 2f$ on $C[0,1]$', '$C[0,1]$ 上の $f \\mapsto 2f$']], v: 0 },
        hint: ['Look for a space that is not complete in the norm used.', '使っているノルムで完備でない空間を探します。'],
        sol: which
          ? [['Differentiation has a closed graph: if $f_k \\to f$ and $f_k\' \\to g$ uniformly, then $f\' = g$.', '微分のグラフは閉じています。$f_k \\to f$、$f_k\' \\to g$ が一様収束すれば $f\' = g$ です。'], ['Yet it is unbounded ($\\sin kx$ has $\\|f\\| = 1$, $\\|f\'\\| = k$); the theorem is not contradicted because $C^1$ with the sup norm is not complete.', 'それでも有界ではありません（$\\sin kx$ は $\\|f\\| = 1$、$\\|f\'\\| = k$）。定理に矛盾しないのは、上限ノルムの $C^1$ が完備でないからです。']]
          : [['$\\|f\\|_1 \\le \\|f\\|_\\infty$, so the identity is bounded and bijective.', '$\\|f\\|_1 \\le \\|f\\|_\\infty$ なので、恒等写像は有界な全単射です。'], ['Its inverse is unbounded: a tall thin spike has small $L^1$ norm and sup norm $1$. No contradiction, because $(C[0,1], \\|\\cdot\\|_1)$ is not complete.', 'その逆は有界ではありません。高く細いとがりは $L^1$ ノルムが小さく上限ノルムは $1$ です。$(C[0,1], \\|\\cdot\\|_1)$ が完備でないので矛盾はありません。']],
      };
    },
  ];
})();
