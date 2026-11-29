'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const LOG2_10 = Math.log2(10);
  const grp = (x) => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, '{,}');      // 1234567 -> 1{,}234{,}567 inside TeX
  const lgFact = (k) => { let s = 0; for (let i = 2; i <= k; i++) s += Math.log10(i); return s; };
  const nlognMax = (B) => { let lo = 2, hi = B; if (2 > B) return 1; while (hi - lo > 1) { const mid = Math.floor((lo + hi) / 2); if (mid * Math.log2(mid) <= B) lo = mid; else hi = mid; } return lo; };
  const factMax = (e) => { let k = 1; while (lgFact(k + 1) <= e + 1e-12) k++; return k; };
  const sat = (n, a) => Math.round(a * n);
  const AS = Array.from({ length: 26 }, (_, i) => Math.round((2 + 0.2 * i) * 10) / 10), NS = [10, 15, 20, 25, 30, 35, 40, 45, 50];

  /* ---------------- growth-race ---------------- */
  Q['growth-race'] = [
    (r) => {
      const form = r.int(0, 3);
      if (form <= 2) {
        const d = form === 0 ? 2 : form === 2 ? 3 : 0, rr = r.int(6, 12);
        const s2 = r.pick([0, 1, 2, 3, 4].filter((q) => !d || (rr + q) % d === 0)), e = rr + s2;
        const v = d ? 10 ** (e / d) : Math.floor(e / Math.log10(2)), tex = d ? `n^${d}` : '2^n';
        return {
          q: [`A computer does $10^{${rr}}$ operations per second and runs for $10^{${s2}}$ s. What is the largest input size $n$ an algorithm taking exactly $${tex}$ operations can finish?`, `毎秒 $10^{${rr}}$ 回の演算をする計算機を $10^{${s2}}$ 秒動かします。ちょうど $${tex}$ 回の演算をするアルゴリズムが処理し終えられる最大の入力の大きさ $n$ はいくつですか。`],
          a: { type: 'int', v },
          hint: [`The budget is $B=10^{${e}}$ operations; solve $${tex}\\le B$.`, `予算は $B=10^{${e}}$ 回です。$${tex}\\le B$ を解きます。`],
          sol: [[`Budget: $10^{${rr}}\\times10^{${s2}}=10^{${e}}$ operations.`, `予算は $10^{${rr}}\\times10^{${s2}}=10^{${e}}$ 回です。`],
            d ? [`$n^${d}\\le10^{${e}}$ gives $n\\le10^{${e / d}}$, so $n=${grp(v)}$.`, `$n^${d}\\le10^{${e}}$ から $n\\le10^{${e / d}}$、よって $n=${grp(v)}$ です。`]
              : [`$2^n\\le10^{${e}}$ gives $n\\le ${e}\\log_2 10=${n(e * LOG2_10, 3)}$, so $n=${v}$: an exponential algorithm stops at tiny inputs even with a big budget.`, `$2^n\\le10^{${e}}$ から $n\\le ${e}\\log_2 10=${n(e * LOG2_10, 3)}$、よって $n=${v}$ です。予算が大きくても、指数時間のアルゴリズムはごく小さな入力で止まります。`]],
          set: { r: rr, t: s2, k: 0 },
        };
      }
      const sets = [
        [['$1.01^n$', '$1.01^n$'], ['$n^{10}$', '$n^{10}$'], ['$1000\\,n^3$', '$1000\\,n^3$'], ['$n^2\\log_2 n$', '$n^2\\log_2 n$']],
        [['$n!$', '$n!$'], ['$10^n$', '$10^n$'], ['$n^{100}$', '$n^{100}$'], ['$2^{n}\\,n^{5}$', '$2^{n}\\,n^{5}$']],
        [['$2^{\\sqrt n}$', '$2^{\\sqrt n}$'], ['$n^{20}$', '$n^{20}$'], ['$n^3\\log n$', '$n^3\\log n$'], ['$10^6\\,n^2$', '$10^6\\,n^2$']],
      ];
      const k = r.int(0, 2), why = [['Any exponential $c^n$ with $c>1$ eventually beats every polynomial, however small $c-1$ is: $\\log(1.01^n)=n\\log1.01$ grows linearly while $\\log n^{10}=10\\log n$ grows only logarithmically.', '$c>1$ の指数関数 $c^n$ は、$c-1$ がどれほど小さくても、いずれすべての多項式を追い越します。$\\log(1.01^n)=n\\log1.01$ は線形に増えますが、$\\log n^{10}=10\\log n$ は対数的にしか増えません。'], ['$\\log n!\\approx n\\log n-n$ grows faster than $n\\log10$, the logarithm of $10^n$; so $n!$ eventually exceeds $10^n$, and every function on the list.', '$\\log n!\\approx n\\log n-n$ は $10^n$ の対数 $n\\log10$ より速く増えるので、$n!$ はいずれ $10^n$ を超え、表のすべての関数を超えます。'], ['$\\log 2^{\\sqrt n}=\\sqrt n\\log2$ grows faster than $\\log n^{20}=20\\log n$, so the subexponential $2^{\\sqrt n}$ still beats every polynomial in the end.', '$\\log 2^{\\sqrt n}=\\sqrt n\\log2$ は $\\log n^{20}=20\\log n$ より速く増えるので、指数より遅い $2^{\\sqrt n}$ も最後にはすべての多項式を追い越します。']][k];
      return {
        q: ['Which running time grows fastest as $n\\to\\infty$?', '$n\\to\\infty$ で最も速く増える実行時間はどれですか。'],
        a: { type: 'choice', opts: sets[k], v: 0 },
        hint: ['Compare logarithms: polynomials have $\\log T=O(\\log n)$.', '対数で比べます。多項式では $\\log T=O(\\log n)$ です。'],
        sol: [why, ['Constant factors and large exponents only delay the crossing; they never prevent it.', '定数倍や大きな指数は追い越しを遅らせるだけで、防ぐことはできません。']],
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const d = r.int(1, 3), j = r.int(1, 6), v = 10 ** (j / d);
        return {
          q: [`An algorithm takes $n^${d}$ operations. The computer becomes $10^{${j}}$ times faster. By what factor does the largest input it can finish in the same time grow?`, `$n^${d}$ 回の演算をするアルゴリズムがあります。計算機が $10^{${j}}$ 倍速くなると、同じ時間で処理できる最大の入力は何倍になりますか。`],
          a: { type: 'num', v, show: d === 1 ? `10^{${j}}` : `10^{${j}/${d}}` },
          hint: ['Solve $n^d\\le kB$ and compare with $n^d\\le B$.', '$n^d\\le kB$ を解いて $n^d\\le B$ と比べます。'],
          sol: [[`$n_{\\max}=B^{1/${d}}$, so multiplying $B$ by $10^{${j}}$ multiplies $n_{\\max}$ by $(10^{${j}})^{1/${d}}$.`, `$n_{\\max}=B^{1/${d}}$ なので、$B$ を $10^{${j}}$ 倍すると $n_{\\max}$ は $(10^{${j}})^{1/${d}}$ 倍になります。`], [`That is a factor of $${n(v, 4)}$: a polynomial algorithm turns faster hardware into proportionally larger inputs.`, `倍率は $${n(v, 4)}$ です。多項式時間のアルゴリズムは、速い計算機をそれに見合う大きな入力に変えられます。`]],
          set: { k: j },
        };
      }
      if (form === 1) {
        const j = r.int(1, 6), v = j * LOG2_10;
        return {
          q: [`An algorithm takes $2^n$ operations. The computer becomes $10^{${j}}$ times faster. By about how much does the largest input it can finish in the same time increase?`, `$2^n$ 回の演算をするアルゴリズムがあります。計算機が $10^{${j}}$ 倍速くなると、同じ時間で処理できる最大の入力はおよそいくつ増えますか。`],
          a: { type: 'num', v, tol: 0.01, show: `${j}\\log_2 10` },
          hint: ['$2^{n+\\Delta}=2^\\Delta\\cdot2^n$: which $\\Delta$ makes $2^\\Delta=10^j$?', '$2^{n+\\Delta}=2^\\Delta\\cdot2^n$ です。$2^\\Delta=10^j$ となる $\\Delta$ はいくつでしょうか。'],
          sol: [[`$n_{\\max}=\\log_2 B$, so $B\\to10^{${j}}B$ adds $\\log_2 10^{${j}}=${j}\\log_2 10$.`, `$n_{\\max}=\\log_2 B$ なので、$B\\to10^{${j}}B$ で $\\log_2 10^{${j}}=${j}\\log_2 10$ が足されます。`], [`That is about $${n(v, 3)}$: a ${j === 1 ? 'tenfold' : `$10^{${j}}$-fold`} speed-up buys only a few more variables.`, `およそ $${n(v, 3)}$ です。$10^{${j}}$ 倍の高速化で得られるのは、変数がわずか数個増えることだけです。`]],
          set: { k: j },
        };
      }
      if (form === 2) {
        const e = r.int(4, 9), B = 10 ** e, v = nlognMax(B);
        return {
          q: [`What is the largest integer $n$ with $n\\log_2 n\\le10^{${e}}$?`, `$n\\log_2 n\\le10^{${e}}$ を満たす最大の整数 $n$ はいくつですか。`],
          a: { type: 'int', v },
          hint: ['Start from $n\\approx B/\\log_2 B$ and correct once; then check the neighbours.', '$n\\approx B/\\log_2 B$ から始めて一度補正し、前後の整数を確かめます。'],
          sol: [[`A first guess $n_0=10^{${e}}/\\log_2 10^{${e}}=${n(B / (e * LOG2_10), 1)}$; then $n_1=10^{${e}}/\\log_2 n_0=${n(B / Math.log2(B / (e * LOG2_10)), 1)}$.`, `最初の見積もりは $n_0=10^{${e}}/\\log_2 10^{${e}}=${n(B / (e * LOG2_10), 1)}$、次に $n_1=10^{${e}}/\\log_2 n_0=${n(B / Math.log2(B / (e * LOG2_10)), 1)}$ です。`], [`Checking integers near it: $${grp(v)}\\log_2 ${grp(v)}=${n(v * Math.log2(v), 1)}\\le10^{${e}}$ but $${grp(v + 1)}\\log_2 ${grp(v + 1)}>10^{${e}}$, so $n=${grp(v)}$, almost as far as a linear algorithm would reach.`, `近くの整数を確かめると、$${grp(v)}\\log_2 ${grp(v)}=${n(v * Math.log2(v), 1)}\\le10^{${e}}$ ですが $${grp(v + 1)}\\log_2 ${grp(v + 1)}>10^{${e}}$ なので、$n=${grp(v)}$ です。線形のアルゴリズムとほとんど変わらないところまで届きます。`]],
        };
      }
      const e = r.int(6, 30), v = factMax(e);
      return {
        q: [`A brute-force search tries all $n!$ orderings (say, of the cities in a tour). With a budget of $10^{${e}}$ orderings, what is the largest $n$?`, `しらみつぶし探索で $n!$ 通りの並べ方（たとえば巡回する都市の順序）をすべて試します。予算が $10^{${e}}$ 通りのとき、最大の $n$ はいくつですか。`],
        a: { type: 'int', v },
        hint: ['Add $\\log_{10}2+\\log_{10}3+\\cdots$ until the sum passes the exponent.', '$\\log_{10}2+\\log_{10}3+\\cdots$ を、和が指数を超えるまで足します。'],
        sol: [[`$\\log_{10}${v}!=${n(lgFact(v), 4)}\\le${e}$ and $\\log_{10}${v + 1}!=${n(lgFact(v + 1), 4)}>${e}$.`, `$\\log_{10}${v}!=${n(lgFact(v), 4)}\\le${e}$ で、$\\log_{10}${v + 1}!=${n(lgFact(v + 1), 4)}>${e}$ です。`], [`So $n=${v}$; multiplying the budget by ten adds less than one city once $n>10$.`, `よって $n=${v}$ です。$n>10$ になると、予算を 10 倍しても都市は一つも増えません。`]],
        set: { r: Math.min(15, Math.max(3, e - 4)), t: e - Math.min(15, Math.max(3, e - 4)), k: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const d = r.int(2, 8); let last = 1; for (let m = 1; m <= 200; m++) if (m * Math.LN2 <= d * Math.log(m) + 1e-12) last = m;
        const v = last + 1;
        return {
          q: [`From which $N$ on is $2^n>n^{${d}}$ for every $n\\ge N$? Give the smallest such $N$.`, `どの $N$ から先、すべての $n\\ge N$ で $2^n>n^{${d}}$ となりますか。そのような最小の $N$ を答えてください。`],
          a: { type: 'int', v },
          hint: ['Compare $n\\ln2$ with $' + d + '\\ln n$; the polynomial wins for a while, then loses for good.', '$n\\ln2$ と $' + d + '\\ln n$ を比べます。しばらくは多項式が勝ちますが、やがて永久に負けます。'],
          sol: [[`$2^n\\le n^{${d}}$ exactly when $n\\ln2\\le${d}\\ln n$. The last such $n$ is $${last}$: $2^{${last}}=${n(2 ** last, 6)}\\le${last}^{${d}}=${n(last ** d, 6)}$.`, `$2^n\\le n^{${d}}$ となるのは $n\\ln2\\le${d}\\ln n$ のときです。そのような最後の $n$ は $${last}$ で、$2^{${last}}=${n(2 ** last, 6)}\\le${last}^{${d}}=${n(last ** d, 6)}$ です。`], [`At $n=${v}$: $2^{${v}}=${n(2 ** v, 6)}>${v}^{${d}}=${n(v ** d, 6)}$, and $n\\ln2-${d}\\ln n$ only increases after that, so $N=${v}$. Below the crossing the exponential algorithm can even be the faster one.`, `$n=${v}$ では $2^{${v}}=${n(2 ** v, 6)}>${v}^{${d}}=${n(v ** d, 6)}$ で、その後 $n\\ln2-${d}\\ln n$ は増える一方なので、$N=${v}$ です。交差点より手前では、指数時間のアルゴリズムの方が速いことさえあります。`]],
        };
      }
      if (form === 1) {
        const d = r.int(1, 4), q = r.int(1, 2), j = d * q, a0 = r.int(2, 5);
        return {
          q: [`After a $10^{${j}}$-fold speed-up, the largest input an algorithm can finish in a fixed time grows from $10^{${a0}}$ to $10^{${a0 + q}}$. If its running time is $n^d$, what is $d$?`, `$10^{${j}}$ 倍の高速化のあと、一定時間で処理できる最大の入力が $10^{${a0}}$ から $10^{${a0 + q}}$ に増えました。実行時間が $n^d$ なら、$d$ はいくつですか。`],
          a: { type: 'int', v: d },
          hint: ['The reach grows by the factor $k^{1/d}$.', '届く範囲は $k^{1/d}$ 倍になります。'],
          sol: [[`The reach grew by $10^{${q}}$, and it should grow by $(10^{${j}})^{1/d}=10^{${j}/d}$.`, `範囲は $10^{${q}}$ 倍になりました。これは $(10^{${j}})^{1/d}=10^{${j}/d}$ に等しいはずです。`], [`So $${j}/d=${q}$ and $d=${d}$. An exponential algorithm would instead have gained only about $${n(j * LOG2_10, 3)}$ in $n$.`, `よって $${j}/d=${q}$、$d=${d}$ です。指数時間のアルゴリズムなら、$n$ はおよそ $${n(j * LOG2_10, 3)}$ 増えるだけだったはずです。`]],
          set: { k: Math.min(6, j) },
        };
      }
      const which = r.int(0, 1), d = r.int(1, 4);
      if (which === 0) {
        return {
          q: [`An algorithm takes $T(n)=n^{${d}}\\,2^n$ steps. Find $T(n+1)/T(n)$ as a function of $n$.`, `$T(n)=n^{${d}}\\,2^n$ 手順のアルゴリズムがあります。$T(n+1)/T(n)$ を $n$ の関数として求めてください。`],
          a: { type: 'expr', v: `2*((n+1)/n)^${d}`, vars: ['n'], dom: { n: [1, 6] }, lhs: ['$T(n+1)/T(n)=$', '$T(n+1)/T(n)=$'] },
          hint: ['Divide the two expressions factor by factor.', '二つの式を因子ごとに割ります。'],
          sol: [[`$\\dfrac{(n+1)^{${d}}2^{n+1}}{n^{${d}}2^n}=2\\left(\\dfrac{n+1}{n}\\right)^{${d}}$.`, `$\\dfrac{(n+1)^{${d}}2^{n+1}}{n^{${d}}2^n}=2\\left(\\dfrac{n+1}{n}\\right)^{${d}}$ です。`], ['As $n\\to\\infty$ the ratio tends to 2: one more input element doubles the work, the signature of exponential time; the polynomial factor washes out.', '$n\\to\\infty$ で比は 2 に近づきます。入力が一つ増えるたびに仕事が倍になるのが指数時間の特徴で、多項式の因子は効かなくなります。']],
        };
      }
      return {
        q: [`An algorithm takes $T(n)=n^{${d}}\\log_2 n$ steps. Find $T(2n)/T(n)$ as a function of $n$.`, `$T(n)=n^{${d}}\\log_2 n$ 手順のアルゴリズムがあります。$T(2n)/T(n)$ を $n$ の関数として求めてください。`],
        a: { type: 'expr', v: `${2 ** d}*(1+1/log2(n))`, vars: ['n'], dom: { n: [2, 40] }, lhs: ['$T(2n)/T(n)=$', '$T(2n)/T(n)=$'] },
        hint: ['$\\log_2(2n)=1+\\log_2 n$.', '$\\log_2(2n)=1+\\log_2 n$ です。'],
        sol: [[`$\\dfrac{(2n)^{${d}}\\log_2(2n)}{n^{${d}}\\log_2 n}=${2 ** d}\\cdot\\dfrac{1+\\log_2 n}{\\log_2 n}=${2 ** d}\\left(1+\\dfrac{1}{\\log_2 n}\\right)$.`, `$\\dfrac{(2n)^{${d}}\\log_2(2n)}{n^{${d}}\\log_2 n}=${2 ** d}\\cdot\\dfrac{1+\\log_2 n}{\\log_2 n}=${2 ** d}\\left(1+\\dfrac{1}{\\log_2 n}\\right)$ です。`], [`Doubling the input multiplies the work by a factor that tends to $2^{${d}}=${2 ** d}$: polynomial time means doubling costs a fixed factor, independent of $n$.`, `入力を 2 倍にすると仕事は $2^{${d}}=${2 ** d}$ に近づく倍率で増えます。多項式時間とは、倍にする代価が $n$ によらない一定の倍率であるということです。`]],
      };
    },
  ];

  /* ---------------- sat-threshold ---------------- */
  Q['sat-threshold'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const nn = r.pick(NS), a = r.pick(AS), m = sat(nn, a);
        return {
          q: [`A random 3-SAT formula has $n=${nn}$ variables and clause ratio $\\alpha=${a}$. How many clauses does it have (rounded to an integer)?`, `ランダム 3-SAT の論理式が変数 $n=${nn}$ 個、節の比 $\\alpha=${a}$ をもちます。節はいくつありますか（整数に丸めてください）。`],
          a: { type: 'int', v: m },
          hint: ['$m=\\alpha n$.', '$m=\\alpha n$ です。'],
          sol: [[`$m=\\alpha n=${a}\\times${nn}=${n(a * nn, 3)}$, so $m=${m}$ clauses of three literals each.`, `$m=\\alpha n=${a}\\times${nn}=${n(a * nn, 3)}$ なので、三つのリテラルからなる節が $m=${m}$ 個です。`], [`That is $${3 * m}$ literal occurrences, about $${n((3 * m) / nn, 3)}$ per variable.`, `リテラルの出現は $${3 * m}$ 回、変数一つあたり約 $${n((3 * m) / nn, 3)}$ 回です。`]],
          set: { a, n: nn },
        };
      }
      if (form === 1) {
        const k = r.int(2, 6), v = 1 - 2 ** -k;
        return {
          q: [`A clause of $k=${k}$ literals on distinct variables. What is the probability that a uniformly random assignment satisfies it?`, `異なる変数の上の $k=${k}$ 個のリテラルからなる節があります。一様にランダムな割り当てがこの節を充足する確率はいくつですか。`],
          a: { type: 'num', v, tol: 1e-6, show: `1-2^{-${k}}` },
          hint: ['A clause fails only when every one of its literals is false.', '節が偽になるのは、すべてのリテラルが偽のときだけです。'],
          sol: [[`Each literal is false with probability $\\tfrac12$, independently, so all ${k} are false with probability $2^{-${k}}=${n(2 ** -k, 5)}$.`, `各リテラルは独立に確率 $\\tfrac12$ で偽なので、${k} 個すべてが偽になる確率は $2^{-${k}}=${n(2 ** -k, 5)}$ です。`], [`So the clause is satisfied with probability $${n(v, 5)}$; for 3-SAT this is the $\\tfrac78$ in the first-moment bound.`, `よって節が充足される確率は $${n(v, 5)}$ です。3-SAT ではこれが一次モーメントの評価に現れる $\\tfrac78$ です。`]],
        };
      }
      const nn = r.pick(NS);
      return {
        q: [`How many truth assignments must exhaustive search consider for a formula with $n=${nn}$ variables?`, `変数 $n=${nn}$ 個の論理式で、しらみつぶし探索が調べなければならない真偽の割り当てはいくつですか。`],
        a: { type: 'int', v: 2 ** nn },
        hint: ['Each variable is true or false independently.', '各変数は独立に真か偽です。'],
        sol: [[`Two choices for each of ${nn} variables: $2^{${nn}}=${grp(2 ** nn)}$.`, `${nn} 個の変数それぞれに 2 通りなので、$2^{${nn}}=${grp(2 ** nn)}$ 通りです。`], ['DPLL in the experiment needs only tens or hundreds of nodes at this size, because unit propagation and early conflicts prune almost all of them.', '実験の DPLL はこの大きさでも数十から数百のノードしか必要としません。単位伝播と早い段階での矛盾によって、ほとんどが刈り取られるからです。']],
        set: { n: nn },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const nn = r.pick([10, 15, 20, 25, 30]), a = r.pick(AS.filter((x) => x >= 3 && x <= 6)), m = sat(nn, a), v = 2 ** nn * (7 / 8) ** m;
        return {
          q: [`For a random 3-SAT formula with $n=${nn}$ variables and $m=${m}$ clauses ($\\alpha=${a}$), what is the expected number of satisfying assignments?`, `変数 $n=${nn}$ 個、節 $m=${m}$ 個（$\\alpha=${a}$）のランダム 3-SAT の論理式で、充足する割り当ての個数の期待値はいくつですか。`],
          a: { type: 'num', v, show: `2^{${nn}}(7/8)^{${m}}` },
          hint: ['Linearity of expectation: add up, over all assignments, the probability that it satisfies every clause.', '期待値の線形性を使います。すべての割り当てについて、それがすべての節を充足する確率を足し合わせます。'],
          sol: [[`A fixed assignment satisfies each clause with probability $\\tfrac78$, independently over the $${m}$ clauses: $(7/8)^{${m}}=${n((7 / 8) ** m, 4)}$.`, `決まった割り当てが各節を充足する確率は $\\tfrac78$ で、$${m}$ 個の節について独立なので $(7/8)^{${m}}=${n((7 / 8) ** m, 4)}$ です。`], [`Times $2^{${nn}}$ assignments: $\\mathbb E[X]=${n(v, 4)}$.`, `割り当ての個数 $2^{${nn}}$ を掛けて $\\mathbb E[X]=${n(v, 4)}$ です。`], [v < 1 ? `Below 1, so by Markov's inequality at most $${n(v, 3)}$ of such formulas are satisfiable.` : 'Above 1, yet this does not prove most formulas are satisfiable: the solutions can cluster in a few formulas.', v < 1 ? `1 より小さいので、マルコフの不等式により、このような論理式のうち充足可能なのは多くても $${n(v, 3)}$ の割合です。` : '1 より大きくても、ほとんどの論理式が充足可能とは言えません。解が少数の論理式に固まっているかもしれないからです。']],
          set: { a, n: nn },
        };
      }
      if (form === 1) {
        const k = r.int(2, 6), v = Math.LN2 / -Math.log(1 - 2 ** -k);
        return {
          q: [`For random $${k}$-SAT, at what clause ratio $\\alpha$ does the expected number of solutions, $2^n(1-2^{-${k}})^{\\alpha n}$, stop growing with $n$?`, `ランダム $${k}$-SAT で、解の個数の期待値 $2^n(1-2^{-${k}})^{\\alpha n}$ が $n$ とともに増えなくなる節の比 $\\alpha$ はいくつですか。`],
          a: { type: 'num', v, show: `\\ln2/\\ln\\frac{${2 ** k}}{${2 ** k - 1}}` },
          hint: ['Set the base $2(1-2^{-k})^\\alpha$ equal to 1.', '底 $2(1-2^{-k})^\\alpha$ を 1 とおきます。'],
          sol: [[`$\\mathbb E[X]=\\bigl(2(1-2^{-${k}})^{\\alpha}\\bigr)^n$ is flat when $\\ln2+\\alpha\\ln(1-2^{-${k}})=0$.`, `$\\mathbb E[X]=\\bigl(2(1-2^{-${k}})^{\\alpha}\\bigr)^n$ が増えも減りもしないのは $\\ln2+\\alpha\\ln(1-2^{-${k}})=0$ のときです。`], [`$\\alpha=\\ln2/\\ln\\frac{${2 ** k}}{${2 ** k - 1}}=${n(v, 4)}$. Above it formulas are unsatisfiable with high probability; the true threshold lies lower${k === 3 ? ' (about 4.267 for 3-SAT)' : k === 2 ? ' (exactly 1 for 2-SAT)' : ''}.`, `$\\alpha=\\ln2/\\ln\\frac{${2 ** k}}{${2 ** k - 1}}=${n(v, 4)}$ です。これより上では論理式は高い確率で充足不能です。本当のしきい値はもっと低いところにあります${k === 3 ? '（3-SAT では約 4.267）' : k === 2 ? '（2-SAT ではちょうど 1）' : ''}。`]],
        };
      }
      const nn = r.pick([20, 25, 30, 35, 40]), a = r.pick(AS.filter((x) => x >= 5.6)), m = sat(nn, a), v = 2 ** nn * (7 / 8) ** m;
      return {
        q: [`Markov's inequality says $\\Pr[X\\ge1]\\le\\mathbb E[X]$. What upper bound does it give on the probability that a random 3-SAT formula with $n=${nn}$, $m=${m}$ is satisfiable?`, `マルコフの不等式は $\\Pr[X\\ge1]\\le\\mathbb E[X]$ を与えます。$n=${nn}$、$m=${m}$ のランダム 3-SAT の論理式が充足可能である確率に、どんな上界を与えますか。`],
        a: { type: 'num', v },
        hint: ['$X$ is the number of solutions; the formula is satisfiable exactly when $X\\ge1$.', '$X$ は解の個数で、論理式が充足可能であるのは $X\\ge1$ のときに限ります。'],
        sol: [[`$\\mathbb E[X]=2^{${nn}}(7/8)^{${m}}=${n(v, 4)}$.`, `$\\mathbb E[X]=2^{${nn}}(7/8)^{${m}}=${n(v, 4)}$ です。`], [`So $\\Pr[\\text{sat}]\\le${n(v, 4)}$. In the experiment the measured fraction at this point is far smaller still: the first-moment bound is true but loose.`, `よって $\\Pr[\\text{sat}]\\le${n(v, 4)}$ です。実験でのこの点の実測の割合はさらにずっと小さく、一次モーメントの評価は正しいけれども緩いことが分かります。`]],
        set: { a, n: nn },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.pick([4, 4.5, 5, 5.5, 6, 6.5]);
        return {
          q: [`For random 3-SAT at clause ratio $\\alpha=${a}$, write the expected number of solutions $\\mathbb E[X]$ as a function of $n$ (take $m=\\alpha n$ exactly).`, `節の比 $\\alpha=${a}$ のランダム 3-SAT で、解の個数の期待値 $\\mathbb E[X]$ を $n$ の関数として書いてください（$m=\\alpha n$ をそのまま使います）。`],
          a: { type: 'expr', v: `2^n*(7/8)^(${a}*n)`, vars: ['n'], dom: { n: [1, 4] }, lhs: ['$\\mathbb E[X]=$', '$\\mathbb E[X]=$'] },
          hint: ['$2^n$ assignments, each satisfying all $m$ clauses with probability $(7/8)^m$.', '割り当ては $2^n$ 通りで、それぞれがすべての $m$ 個の節を確率 $(7/8)^m$ で充足します。'],
          sol: [[`$\\mathbb E[X]=2^n(7/8)^{${a}n}=\\bigl(2\\cdot(7/8)^{${a}}\\bigr)^n$.`, `$\\mathbb E[X]=2^n(7/8)^{${a}n}=\\bigl(2\\cdot(7/8)^{${a}}\\bigr)^n$ です。`], [`The base is $${n(2 * (7 / 8) ** a, 4)}$, ${2 * (7 / 8) ** a < 1 ? 'below 1, so the expectation decays exponentially and almost no formula is satisfiable for large $n$.' : 'above 1, so the expectation grows; this alone does not decide satisfiability, since the solutions may be concentrated in few formulas.'}`, `底は $${n(2 * (7 / 8) ** a, 4)}$ で、${2 * (7 / 8) ** a < 1 ? '1 より小さいので期待値は指数的に減り、$n$ が大きければほとんどの論理式は充足不能です。' : '1 より大きいので期待値は増えます。ただし解が少数の論理式に集中しているかもしれないので、これだけでは充足可能性は決まりません。'}`]],
          set: { a: Math.min(7, a), n: 30 },
        };
      }
      if (form === 1) {
        const a = r.pick([5.6, 6, 6.4, 7]), p = r.int(2, 6), rate = a * Math.log(8 / 7) - Math.LN2, v = Math.ceil((p * Math.LN10) / rate);
        return {
          q: [`At clause ratio $\\alpha=${a}$, how many variables $n$ are needed before the first-moment bound alone guarantees $\\Pr[\\text{sat}]\\le10^{-${p}}$? (Take $m=\\alpha n$ exactly; give the smallest integer.)`, `節の比 $\\alpha=${a}$ で、一次モーメントの評価だけで $\\Pr[\\text{sat}]\\le10^{-${p}}$ が保証されるには、変数がいくつ必要ですか（$m=\\alpha n$ をそのまま使い、最小の整数を答えてください）。`],
          a: { type: 'int', v },
          hint: ['Require $n\\bigl(\\alpha\\ln\\frac87-\\ln2\\bigr)\\ge p\\ln10$.', '$n\\bigl(\\alpha\\ln\\frac87-\\ln2\\bigr)\\ge p\\ln10$ を要求します。'],
          sol: [[`$\\ln\\mathbb E[X]=n(\\ln2-${a}\\ln\\tfrac87)=-${n(rate, 4)}\\,n$.`, `$\\ln\\mathbb E[X]=n(\\ln2-${a}\\ln\\tfrac87)=-${n(rate, 4)}\\,n$ です。`], [`We need $${n(rate, 4)}\\,n\\ge${p}\\ln10=${n(p * Math.LN10, 4)}$, so $n\\ge${n((p * Math.LN10) / rate, 4)}$ and $n=${v}$.`, `$${n(rate, 4)}\\,n\\ge${p}\\ln10=${n(p * Math.LN10, 4)}$ が必要なので、$n\\ge${n((p * Math.LN10) / rate, 4)}$、よって $n=${v}$ です。`], ['Closer to 5.19 the rate shrinks to zero and the guarantee needs ever larger $n$; below 5.19 the method says nothing.', '5.19 に近づくと減り方は 0 に近づき、保証にはいくらでも大きな $n$ が必要になります。5.19 より下では、この方法は何も言えません。']],
        };
      }
      const k = r.int(0, 1);
      const opts = k === 0
        ? [['The value 4.267 is a statistical-physics prediction that matches experiments; what is proven is a sharp transition located between about 3.52 and 4.49.', '4.267 は実験と一致する統計物理の予測値です。証明されているのは、転移が急であり、その位置がおよそ 3.52 から 4.49 の間にあることです。'], ['The threshold 4.267 was proved by Cook and Levin in 1971.', 'しきい値 4.267 は 1971 年にクックとレヴィンが証明しました。'], ['Formulas at α = 4.27 are always unsatisfiable.', 'α = 4.27 の論理式はつねに充足不能です。'], ['Hard random formulas near the threshold show that P ≠ NP.', 'しきい値の近くの難しいランダムな論理式は、P ≠ NP を示しています。']]
        : [['2-SAT can be solved in polynomial (indeed linear) time, while 3-SAT is NP-complete.', '2-SAT は多項式時間（実際には線形時間）で解けますが、3-SAT は NP 完全です。'], ['2-SAT and 3-SAT are both NP-complete, since each clause is still an OR.', '節はどちらも OR なので、2-SAT も 3-SAT も NP 完全です。'], ['3-SAT is easy on average, so it is in P.', '3-SAT は平均的には易しいので P に属します。'], ['DPLL solves every 3-SAT formula in polynomial time thanks to unit propagation.', '単位伝播のおかげで、DPLL はどんな 3-SAT の論理式も多項式時間で解きます。']];
      return {
        q: ['Which statement is correct?', '正しい記述はどれですか。'],
        a: { type: 'choice', opts: opts.map(([e, j]) => [e.replace('α', '$\\alpha$').replace('P ≠ NP', '$\\mathrm{P}\\ne\\mathrm{NP}$'), j.replace('α', '$\\alpha$').replace('P ≠ NP', '$\\mathrm{P}\\ne\\mathrm{NP}$')]), v: 0 },
        hint: ['Separate what is proved, what is measured and what is open.', '証明されたこと、測定されたこと、未解決のことを区別します。'],
        sol: k === 0
          ? [['The location 4.267 comes from the cavity method and agrees with large experiments; Friedgut (1999) proved the transition is sharp, and the best rigorous bounds are about 3.52 and 4.49.', '4.267 という位置はキャビティ法によるもので、大規模な実験と一致します。フリードグート（1999 年）は転移が急であることを証明し、厳密に分かっている範囲はおよそ 3.52 から 4.49 です。'], ['Cook and Levin proved SAT NP-complete, not anything about random formulas; at the threshold about half the formulas are satisfiable for large $n$; and average-case hardness of one distribution says nothing about P versus NP, which is open.', 'クックとレヴィンが証明したのは SAT の NP 完全性で、ランダムな論理式についてではありません。しきい値では $n$ が大きいとき論理式のおよそ半分が充足可能です。一つの分布での平均的な難しさは、未解決の P 対 NP について何も教えてくれません。']]
          : [['2-SAT clauses are implications ($a\\lor b$ means $\\lnot a\\Rightarrow b$); a formula is unsatisfiable exactly when some $x$ and $\\lnot x$ imply each other, which strongly connected components detect in linear time.', '2-SAT の節は含意です（$a\\lor b$ は $\\lnot a\\Rightarrow b$ を意味します）。論理式が充足不能になるのは、ある $x$ と $\\lnot x$ が互いを含意するときに限り、これは強連結成分で線形時間で判定できます。'], ['3-SAT is NP-complete (Karp, 1972); DPLL takes exponential time on some families of formulas, and being easy on average is not the same as being in P.', '3-SAT は NP 完全です（カープ、1972 年）。DPLL は論理式のある族では指数時間を要し、平均的に易しいことは P に属することとは違います。']],
      };
    },
  ];

  /* ---------------- colouring-certificate ---------------- */
  const GR = [{ n: 6, m: 10, en: 'the wheel with a hub and a 5-cycle', ja: '中心と 5 角形からなる車輪' }, { n: 10, m: 15, en: 'the Petersen graph', ja: 'ピーターセングラフ' }, { n: 11, m: 20, en: 'the Grötzsch graph', ja: 'グレッチュグラフ' }, { n: 20, m: 30, en: 'the dodecahedron', ja: '正十二面体' }];
  Q['colouring-certificate'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const useLab = r.chance(0.5), gi = r.int(0, 3), nn = useLab ? GR[gi].n : r.int(5, 30), mm = useLab ? GR[gi].m : r.int(nn, 3 * nn);
        return {
          q: [useLab ? `How many clauses does the 3-colouring formula of ${GR[gi].en} ($n=${nn}$, $m=${mm}$) have?` : `A graph has $n=${nn}$ vertices and $m=${mm}$ edges. How many clauses does its 3-colouring formula have?`, useLab ? `${GR[gi].ja}（$n=${nn}$、$m=${mm}$）の 3 彩色の論理式には節がいくつありますか。` : `頂点 $n=${nn}$ 個、辺 $m=${mm}$ 本のグラフがあります。その 3 彩色の論理式には節がいくつありますか。`],
          a: { type: 'int', v: 4 * nn + 3 * mm },
          hint: ['One “at least one colour” clause and three “at most one” clauses per vertex, three clauses per edge.', '頂点ごとに「少なくとも一色」の節が 1 個と「高々一色」の節が 3 個、辺ごとに節が 3 個です。'],
          sol: [[`Vertices: $${nn}\\times(1+3)=${4 * nn}$. Edges: $${mm}\\times3=${3 * mm}$.`, `頂点の分は $${nn}\\times(1+3)=${4 * nn}$、辺の分は $${mm}\\times3=${3 * mm}$ です。`], [`Total $4n+3m=${4 * nn + 3 * mm}$, linear in the size of the graph: the reduction itself is cheap.`, `合計 $4n+3m=${4 * nn + 3 * mm}$ で、グラフの大きさに比例します。帰着そのものは安価です。`]],
          ...(useLab ? { set: { g: gi, mode: 0 } } : {}),
        };
      }
      if (form === 1) {
        const nn = r.int(5, 30);
        return {
          q: [`How many colourings, proper or not, does blind search have to consider when 3-colouring a graph with $n=${nn}$ vertices?`, `頂点 $n=${nn}$ 個のグラフを 3 彩色するとき、やみくもな探索が考えなければならない彩色（正しいかどうかを問わない）はいくつですか。`],
          a: { type: 'int', v: 3 ** nn },
          hint: ['Each vertex independently gets one of three colours.', '各頂点が独立に三色のうち一つをとります。'],
          sol: [[`$3^{${nn}}=${grp(3 ** nn)}$.`, `$3^{${nn}}=${grp(3 ** nn)}$ 通りです。`], ['Checking any single one of them takes only one pass over the edges; the difficulty lies entirely in the number of candidates.', 'そのうちどれか一つを確かめるのは辺を一巡するだけです。難しさはすべて候補の数にあります。']],
        };
      }
      const k = r.pick([3, 4, 5]), nn = 2 * r.int(3, 15);
      return {
        q: [`A graph is ${k}-regular (every vertex has degree ${k}) with $n=${nn}$ vertices. How many edge comparisons does it take to verify a proposed colouring?`, `頂点 $n=${nn}$ 個の ${k} 正則グラフ（すべての頂点の次数が ${k}）があります。提示された彩色を確かめるのに、辺の比較は何回必要ですか。`],
        a: { type: 'int', v: (k * nn) / 2 },
        hint: ['Count edges with the handshake lemma: the degrees add up to twice the number of edges.', '握手補題で辺を数えます。次数の和は辺の数の 2 倍です。'],
        sol: [[`$m=\\tfrac12\\sum\\deg=\\tfrac12\\cdot${k}\\cdot${nn}=${(k * nn) / 2}$.`, `$m=\\tfrac12\\sum\\deg=\\tfrac12\\cdot${k}\\cdot${nn}=${(k * nn) / 2}$ です。`], [`One comparison per edge: $${(k * nn) / 2}$ checks verify the certificate, against $3^{${nn}}$ candidates to search.`, `辺ごとに 1 回比較するので、$${(k * nn) / 2}$ 回の確認で証明書が検証できます。探索なら候補は $3^{${nn}}$ 通りです。`]],
        ...(k === 3 && (nn === 10 || nn === 20) ? { set: { g: nn === 10 ? 1 : 3, mode: 0 } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const nn = r.int(3, 20), v = 2 ** nn + (nn % 2 ? -2 : 2);
        return {
          q: [`How many proper 3-colourings does the cycle $C_{${nn}}$ have?`, `閉路 $C_{${nn}}$ の正しい 3 彩色はいくつありますか。`],
          a: { type: 'int', v },
          hint: ['The chromatic polynomial of a cycle is $(k-1)^n+(-1)^n(k-1)$.', '閉路の彩色多項式は $(k-1)^n+(-1)^n(k-1)$ です。'],
          sol: [['Colour around the cycle: $k(k-1)^{n-1}$ ways for the path, minus the colourings whose ends agree, which are colourings of $C_{n-1}$; solving the recursion gives $(k-1)^n+(-1)^n(k-1)$.', '閉路に沿って彩色すると道としては $k(k-1)^{n-1}$ 通りで、そこから両端が一致するもの、つまり $C_{n-1}$ の彩色を引きます。この漸化式を解くと $(k-1)^n+(-1)^n(k-1)$ になります。'], [`With $k=3$: $2^{${nn}}${nn % 2 ? '-' : '+'}2=${grp(v)}$.${nn % 2 ? ' An odd cycle needs all three colours, and it can be 3-coloured.' : ''}`, `$k=3$ で $2^{${nn}}${nn % 2 ? '-' : '+'}2=${grp(v)}$ です。${nn % 2 ? '奇数長の閉路には三色すべてが必要ですが、3 彩色は可能です。' : ''}`]],
        };
      }
      if (form === 1) {
        const nn = r.int(3, 12), k = r.int(3, 5), v = k * (k - 1) ** (nn - 1);
        return {
          q: [`How many proper colourings with $k=${k}$ colours does a tree with $n=${nn}$ vertices have?`, `頂点 $n=${nn}$ 個の木の、$k=${k}$ 色による正しい彩色はいくつありますか。`],
          a: { type: 'int', v },
          hint: ['Colour a root, then each new vertex only has to avoid its parent.', '根を塗り、その後は新しい頂点ごとに親の色だけを避ければよいです。'],
          sol: [[`$${k}$ choices for the root and $${k - 1}$ for each of the other $${nn - 1}$ vertices.`, `根に $${k}$ 通り、残りの $${nn - 1}$ 個の頂点にそれぞれ $${k - 1}$ 通りです。`], [`$${k}\\cdot${k - 1}^{${nn - 1}}=${grp(v)}$, the same for every tree: without cycles, greedy colouring never gets stuck.`, `$${k}\\cdot${k - 1}^{${nn - 1}}=${grp(v)}$ で、どんな木でも同じです。閉路がなければ、貪欲な彩色は行き詰まりません。`]],
        };
      }
      const nn = r.int(2, 6), k = r.int(3, 7); let v = 1; const fs = []; for (let i = 0; i < nn; i++) { fs.push(k - i); v *= k - i; if (k - i === 0) break; }
      return {
        q: [`How many proper colourings with $k=${k}$ colours does the complete graph $K_{${nn}}$ have?`, `完全グラフ $K_{${nn}}$ の、$k=${k}$ 色による正しい彩色はいくつありますか。`],
        a: { type: 'int', v: Math.max(0, v) },
        hint: ['Every two vertices are adjacent, so all colours must differ.', 'どの二頂点も隣接しているので、色はすべて異なっていなければなりません。'],
        sol: [[`Choose distinct colours in order: $${fs.join('\\cdot')}$.`, `異なる色を順に選びます：$${fs.join('\\cdot')}$ です。`], [nn > k ? `A factor is zero: $K_{${nn}}$ cannot be coloured with ${k} colours.` : `$=${grp(v)}$, every vertex a different colour.`, nn > k ? `因子に 0 が現れるので、$K_{${nn}}$ は ${k} 色では塗れません。` : `$=${grp(v)}$ で、すべての頂点が異なる色になります。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const c = r.int(3, 12), v = c % 2 ? 0 : 6;
        return {
          q: [`The wheel $W$ is a cycle of $${c}$ vertices plus a hub joined to all of them. How many proper 3-colourings does it have?`, `車輪 $W$ は、$${c}$ 個の頂点からなる閉路と、それらすべてにつながる中心からなります。正しい 3 彩色はいくつありますか。`],
          a: { type: 'int', v },
          hint: ['The hub uses one colour, so the rim must be coloured with the other two.', '中心が一色を使うので、外周は残りの二色で塗らなければなりません。'],
          sol: [['3 choices for the hub; the rim is then a cycle that must be 2-coloured, which is possible (in exactly 2 ways) only if its length is even.', '中心に 3 通り。外周は二色で塗るべき閉路になり、それができるのは長さが偶数のときだけで、そのとき塗り方はちょうど 2 通りです。'], [c % 2 ? `The rim has odd length ${c}, so there are 0 colourings: the wheel needs 4 colours. No colouring you try can prove this; the proof is the parity argument.` : `The rim has even length ${c}: $3\\cdot2=6$ colourings.`, c % 2 ? `外周の長さ ${c} は奇数なので、彩色は 0 通りです。車輪には 4 色が必要です。どんな彩色を試してもこれは証明できず、証明は偶奇の議論です。` : `外周の長さ ${c} は偶数なので、$3\\cdot2=6$ 通りです。`]],
          ...(c === 5 ? { set: { g: 0, mode: 1 } } : {}),
        };
      }
      if (form === 1) {
        const nn = r.int(3, 9);
        return {
          q: [`Write the number of proper colourings of the cycle $C_{${nn}}$ with $k$ colours as a polynomial in $k$.`, `閉路 $C_{${nn}}$ を $k$ 色で正しく塗る方法の数を、$k$ の多項式として書いてください。`],
          a: { type: 'expr', v: `(k-1)^${nn}${nn % 2 ? '-' : '+'}(k-1)`, vars: ['k'], dom: { k: [3, 7] }, lhs: [`$P(C_{${nn}},k)=$`, `$P(C_{${nn}},k)=$`] },
          hint: ['Paths: $k(k-1)^{n-1}$. Subtract colourings in which the two ends of the path agree.', '道なら $k(k-1)^{n-1}$ です。道の両端が一致する彩色を引きます。'],
          sol: [['Deletion and contraction of one edge: $P(C_n,k)=P(\\text{path}_n,k)-P(C_{n-1},k)=k(k-1)^{n-1}-P(C_{n-1},k)$, with $P(C_3,k)=k(k-1)(k-2)$.', '一本の辺の削除と縮約から $P(C_n,k)=P(\\text{道}_n,k)-P(C_{n-1},k)=k(k-1)^{n-1}-P(C_{n-1},k)$ で、$P(C_3,k)=k(k-1)(k-2)$ です。'], [`The solution is $(k-1)^{${nn}}${nn % 2 ? '-' : '+'}(k-1)$; at $k=3$ it gives $${2 ** nn + (nn % 2 ? -2 : 2)}$, at $k=2$ it gives $${nn % 2 ? 0 : 2}$${nn % 2 ? ', confirming that an odd cycle is not 2-colourable' : ''}.`, `解は $(k-1)^{${nn}}${nn % 2 ? '-' : '+'}(k-1)$ です。$k=3$ では $${2 ** nn + (nn % 2 ? -2 : 2)}$、$k=2$ では $${nn % 2 ? 0 : 2}$ で${nn % 2 ? '、奇数長の閉路が 2 彩色できないことが確かめられます' : 'す'}。`]],
        };
      }
      const lgOps = r.pick([9, 10, 12]), days = r.pick([1, 30, 365]), B = 10 ** lgOps * 86400 * days;
      let v = 2; for (let nn = 2; nn <= 80; nn += 2) if (3 ** nn * 1.5 * nn <= B) v = nn;
      return {
        q: [`Blind search for a 3-colouring of a 3-regular graph tries all $3^n$ colourings and checks each with $m=3n/2$ comparisons. At $10^{${lgOps}}$ comparisons per second for ${days === 1 ? 'one day' : days + ' days'}, what is the largest even $n$ it can finish?`, `3 正則グラフの 3 彩色をやみくもに探すと、$3^n$ 通りの彩色をすべて試し、それぞれを $m=3n/2$ 回の比較で確かめます。毎秒 $10^{${lgOps}}$ 回の比較で ${days} 日間続けるとき、処理し終えられる最大の偶数 $n$ はいくつですか。`],
        a: { type: 'int', v },
        hint: ['Compare $\\log_{10}(1.5\\,n\\,3^n)$ with the logarithm of the budget.', '$\\log_{10}(1.5\\,n\\,3^n)$ と予算の対数を比べます。'],
        sol: [[`The budget is $10^{${lgOps}}\\times${86400 * days}=${n(B, 4)}$ comparisons.`, `予算は $10^{${lgOps}}\\times${86400 * days}=${n(B, 4)}$ 回の比較です。`], [`At $n=${v}$ the search costs $1.5\\cdot${v}\\cdot3^{${v}}=${n(1.5 * v * 3 ** v, 4)}$, within budget; at $n=${v + 2}$ it costs $${n(1.5 * (v + 2) * 3 ** (v + 2), 4)}$, too much.`, `$n=${v}$ では探索のコストは $1.5\\cdot${v}\\cdot3^{${v}}=${n(1.5 * v * 3 ** v, 4)}$ で予算内、$n=${v + 2}$ では $${n(1.5 * (v + 2) * 3 ** (v + 2), 4)}$ で超えてしまいます。`], [`So $n=${v}$: each extra pair of vertices costs a factor of 9, which is why verifying is easy and blind searching is hopeless.`, `よって $n=${v}$ です。頂点が二つ増えるごとに 9 倍かかります。確かめるのは易しく、やみくもに探すのは絶望的なのはそのためです。`]],
      };
    },
  ];
})();
