'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, frac } = P.util;
  const LN2 = Math.LN2;
  const fact = (k) => { let f = 1; for (let i = 2; i <= k; i++) f *= i; return f; };
  const harm = (k) => { let num = 0, den = 1; for (let i = 1; i <= k; i++) { num = num * i + den; den *= i; const g = gcdI(num, den); num /= g; den /= g; } return [num, den]; };
  function gcdI(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; }
  const signed = (x) => (x < 0 ? `- ${-x}` : `+ ${x}`);
  const dec = (x) => n(x, 4);
  // a n + b, written without 1n or + 0
  const lin = (a, b) => `${a === 1 ? '' : a === -1 ? '-' : a}n${b ? ` ${signed(b)}` : ''}`;
  const pw = (base, k) => (k === 1 ? base : `${base}^{${k}}`);

  /* ---------------- seqser-limits ---------------- */
  const SEQ_EN = ['$a_n = 1 + \\frac{(-1)^n}{n}$', '$a_n = \\left(1 + \\frac1n\\right)^n$', '$a_n = \\frac{\\sin n}{\\sqrt n}$', '$a_n = \\frac{1}{\\ln(n+1)}$', '$a_n = (-1)^n + \\frac1n$'];
  Q['seqser-limits'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const c = r.int(1, 5), k = r.int(1, 9), m = r.pick([10, 20, 50, 100]), N = k * m + 1;
        return {
          q: [`For $a_n = ${c} + \\frac{${k}}{n}$ and $\\varepsilon = \\frac{1}{${m}}$, what is the smallest $N$ such that $|a_n - ${c}| < \\varepsilon$ for every $n \\ge N$?`, `$a_n = ${c} + \\frac{${k}}{n}$、$\\varepsilon = \\frac{1}{${m}}$ について、すべての $n \\ge N$ で $|a_n - ${c}| < \\varepsilon$ となる最小の $N$ はいくらですか。`],
          a: { type: 'int', v: N },
          hint: ['Solve $\\frac{k}{n} < \\varepsilon$ for $n$; the inequality is strict.', '$\\frac{k}{n} < \\varepsilon$ を $n$ について解きます。不等号は狭義です。'],
          sol: [[`$|a_n - ${c}| = \\frac{${k}}{n}$, and $\\frac{${k}}{n} < \\frac{1}{${m}}$ exactly when $n > ${k * m}$.`, `$|a_n - ${c}| = \\frac{${k}}{n}$ で、$\\frac{${k}}{n} < \\frac{1}{${m}}$ となるのはちょうど $n > ${k * m}$ のときです。`],
            [`The term $n = ${k * m}$ gives equality, which fails the strict inequality, so $N = ${N}$. Since $\\frac{k}{n}$ decreases, every later term also lies in the band.`, `$n = ${k * m}$ では等号になり狭義の不等式を満たさないので、$N = ${N}$ です。$\\frac{k}{n}$ は減少するので、それ以降の項もすべて帯の中にあります。`]],
        };
      }
      if (form === 1) {
        const a = r.nz(-6, 6), b = r.int(-9, 9), c = r.int(1, 7), d = r.int(1, 9);
        return {
          q: [`Find $\\displaystyle\\lim_{n \\to \\infty} \\frac{${lin(a, b)}}{${lin(c, d)}}$.`, `$\\displaystyle\\lim_{n \\to \\infty} \\frac{${lin(a, b)}}{${lin(c, d)}}$ を求めてください。`],
          a: { type: 'num', v: a / c, show: frac(a, c) },
          hint: ['Divide the numerator and the denominator by $n$.', '分子と分母を $n$ で割ります。'],
          sol: [[`Dividing by $n$: $\\frac{${a} ${signed(b)}/n}{${c} ${signed(d)}/n}$, and $\\frac{1}{n} \\to 0$.`, `$n$ で割ると $\\frac{${a} ${signed(b)}/n}{${c} ${signed(d)}/n}$ で、$\\frac{1}{n} \\to 0$ です。`],
            [`So the limit is $\\frac{${a}}{${c}} = ${frac(a, c)}$: only the leading coefficients matter.`, `したがって極限は $\\frac{${a}}{${c}} = ${frac(a, c)}$ です。最高次の係数だけが効きます。`]],
        };
      }
      const k = r.pick([0, 1, 2, 4]);
      const opts = [['It converges to $0$', '$0$ に収束する'], ['It converges to $1$', '$1$ に収束する'], ['It converges to $e$', '$e$ に収束する'], ['It diverges', '発散する']];
      const v = [1, 2, 0, null, 3][k];
      const why = [
        ['$|a_n - 1| = \\frac1n \\to 0$: the terms alternate around $1$ but close in on it.', '$|a_n - 1| = \\frac1n \\to 0$ です。項は $1$ のまわりを交互に動きますが、$1$ に迫ります。'],
        ['$(1 + \\frac1n)^n$ increases and is bounded by $3$; its limit is $e = 2.718\\ldots$.', '$(1 + \\frac1n)^n$ は増加し $3$ で上から抑えられ、極限は $e = 2.718\\ldots$ です。'],
        ['$|a_n| \\le \\frac{1}{\\sqrt n} \\to 0$, so $a_n \\to 0$ although $\\sin n$ itself never settles.', '$|a_n| \\le \\frac{1}{\\sqrt n} \\to 0$ なので、$\\sin n$ 自体は落ち着かなくても $a_n \\to 0$ です。'],
        null,
        ['The even terms tend to $1$ and the odd terms to $-1$; no single number is within $\\varepsilon < 1$ of both, so there is no limit, although the sequence is bounded.', '偶数番目の項は $1$ に、奇数番目の項は $-1$ に近づきます。両方から $\\varepsilon < 1$ 以内にある数はないので、数列は有界ですが極限はありません。'],
      ][k];
      return {
        q: [`What happens to ${SEQ_EN[k]} as $n \\to \\infty$?`, `${SEQ_EN[k]} は $n \\to \\infty$ でどうなりますか。`],
        a: { type: 'choice', opts, v, fixed: true },
        hint: ['Look at the even and odd terms separately, or bound $|a_n - L|$ by something that tends to $0$.', '偶数番目と奇数番目の項を分けて見るか、$|a_n - L|$ を $0$ に近づくもので抑えます。'],
        sol: [why, [`${k === 4 ? 'Divergence here does not mean growing without bound: a bounded sequence can still fail to converge.' : 'Convergence means: for every $\\varepsilon > 0$ some $N$ puts every later term within $\\varepsilon$ of the limit.'}`, `${k === 4 ? 'ここでの発散は、限りなく大きくなることではありません。有界な数列でも収束しないことがあります。' : '収束とは、どんな $\\varepsilon > 0$ に対しても、ある $N$ 以降のすべての項が極限から $\\varepsilon$ 以内にあることです。'}`]],
        set: { seq: k, off: 0, eps: 0.1 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const A = r.int(1, 4), C = r.int(1, 5), Dd = r.pick([1, 2, 3, 4, 5, 6]) * r.sign(), B = A * C + Dd, m = r.pick([10, 100]), N = Math.max(1, Math.abs(Dd) * m - C + 1);
        return {
          q: [`Let $a_n = \\frac{${lin(A, B)}}{n + ${C}}$, whose limit is $${A}$. For $\\varepsilon = \\frac{1}{${m}}$, find the smallest $N$ with $|a_n - ${A}| < \\varepsilon$ for all $n \\ge N$.`, `$a_n = \\frac{${lin(A, B)}}{n + ${C}}$ の極限は $${A}$ です。$\\varepsilon = \\frac{1}{${m}}$ について、すべての $n \\ge N$ で $|a_n - ${A}| < \\varepsilon$ となる最小の $N$ を求めてください。`],
          a: { type: 'int', v: N },
          hint: ['Write $a_n - A$ as a single fraction first.', 'まず $a_n - A$ を一つの分数にまとめます。'],
          sol: [[`$a_n - ${A} = \\frac{${lin(A, B)} - ${A === 1 ? '' : A}(n + ${C})}{n + ${C}} = \\frac{${Dd}}{n + ${C}}$, so $|a_n - ${A}| = \\frac{${Math.abs(Dd)}}{n + ${C}}$.`, `$a_n - ${A} = \\frac{${lin(A, B)} - ${A === 1 ? '' : A}(n + ${C})}{n + ${C}} = \\frac{${Dd}}{n + ${C}}$ なので $|a_n - ${A}| = \\frac{${Math.abs(Dd)}}{n + ${C}}$ です。`],
            [`$\\frac{${Math.abs(Dd)}}{n + ${C}} < \\frac{1}{${m}}$ means $n + ${C} > ${Math.abs(Dd) * m}$, that is $n > ${Math.abs(Dd) * m - C}$.`, `$\\frac{${Math.abs(Dd)}}{n + ${C}} < \\frac{1}{${m}}$ は $n + ${C} > ${Math.abs(Dd) * m}$、つまり $n > ${Math.abs(Dd) * m - C}$ を意味します。`],
            [`The distance decreases with $n$, so $N = ${N}$.`, `距離は $n$ とともに減少するので、$N = ${N}$ です。`]],
        };
      }
      if (form === 1) {
        const k = r.pick([2, 3, 5, 7]), j = r.pick([2, 4]), X = k * 10 ** j;
        let s = Math.floor(Math.sqrt(X)); while (s * s > X) s--; while ((s + 1) * (s + 1) <= X) s++;
        const N = s + 1, c = r.int(-3, 3);
        return {
          q: [`For $a_n = ${c} + \\frac{${k}(-1)^n}{n^2}$ and $\\varepsilon = 10^{-${j}}$, find the smallest $N$ such that $|a_n - ${c}| < \\varepsilon$ for every $n \\ge N$.`, `$a_n = ${c} + \\frac{${k}(-1)^n}{n^2}$、$\\varepsilon = 10^{-${j}}$ について、すべての $n \\ge N$ で $|a_n - ${c}| < \\varepsilon$ となる最小の $N$ を求めてください。`],
          a: { type: 'int', v: N },
          hint: ['The sign $(-1)^n$ does not change the distance $|a_n - c|$.', '符号 $(-1)^n$ は距離 $|a_n - c|$ を変えません。'],
          sol: [[`$|a_n - ${c}| = \\frac{${k}}{n^2}$, and $\\frac{${k}}{n^2} < 10^{-${j}}$ means $n^2 > ${X}$.`, `$|a_n - ${c}| = \\frac{${k}}{n^2}$ で、$\\frac{${k}}{n^2} < 10^{-${j}}$ は $n^2 > ${X}$ を意味します。`],
            [`$${s}^2 = ${s * s} \\le ${X} < ${N}^2 = ${N * N}$, so $N = ${N}$. Squaring the denominator made the convergence much faster than $\\frac1n$.`, `$${s}^2 = ${s * s} \\le ${X} < ${N}^2 = ${N * N}$ なので $N = ${N}$ です。分母が 2 乗なので、$\\frac1n$ よりずっと速く収束します。`]],
        };
      }
      const D = r.pick([2, 4, 5]), E = r.pick([10, 15, 20, 25]);
      let last = 0; for (let k = 1; k <= 1000; k++) { const bad = k % 2 ? !(100 < k * (E - D)) : !(100 < k * (E + D)); if (bad) last = k; }
      const N = last + 1, Lt = n(1 + D / 100, 2), et = n(E / 100, 2);
      return {
        q: [`Take $a_n = 1 + \\frac{(-1)^n}{n}$, whose limit is $1$, but test the wrong candidate $L = ${Lt}$ with $\\varepsilon = ${et}$. What is the smallest $N$ with $|a_n - L| < \\varepsilon$ for all $n \\ge N$?`, `$a_n = 1 + \\frac{(-1)^n}{n}$ の極限は $1$ ですが、まちがった候補 $L = ${Lt}$ を $\\varepsilon = ${et}$ で試します。すべての $n \\ge N$ で $|a_n - L| < \\varepsilon$ となる最小の $N$ はいくらですか。`],
        a: { type: 'int', v: N },
        hint: ['Treat the even terms $1 + \\frac1n$ and the odd terms $1 - \\frac1n$ separately; the odd ones sit on the far side of $L$.', '偶数番目の項 $1 + \\frac1n$ と奇数番目の項 $1 - \\frac1n$ を分けて考えます。奇数番目の項は $L$ から遠い側にあります。'],
        sol: [[`Odd $n$: $|a_n - L| = \\frac1n + ${n(D / 100, 2)} < ${et}$ needs $n > \\frac{1}{${n((E - D) / 100, 2)}} = ${n(100 / (E - D), 3)}$. Even $n$: $|a_n - L| < ${et}$ needs $n > \\frac{1}{${n((E + D) / 100, 2)}} = ${n(100 / (E + D), 3)}$.`, `奇数の $n$：$|a_n - L| = \\frac1n + ${n(D / 100, 2)} < ${et}$ には $n > \\frac{1}{${n((E - D) / 100, 2)}} = ${n(100 / (E - D), 3)}$ が必要です。偶数の $n$：$|a_n - L| < ${et}$ には $n > \\frac{1}{${n((E + D) / 100, 2)}} = ${n(100 / (E + D), 3)}$ が必要です。`],
          [`The last term outside the band is $a_{${last}}$, so $N = ${N}$. An $N$ exists because $\\varepsilon > |L - 1| = ${n(D / 100, 2)}$; with $\\varepsilon \\le ${n(D / 100, 2)}$ there would be none, so $L$ is not the limit.`, `帯の外にある最後の項は $a_{${last}}$ なので、$N = ${N}$ です。$\\varepsilon > |L - 1| = ${n(D / 100, 2)}$ なので $N$ が存在しますが、$\\varepsilon \\le ${n(D / 100, 2)}$ では存在しないので、$L$ は極限ではありません。`]],
        set: { seq: 0, off: D / 100, eps: E / 100 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const c = r.pick([-0.4, -0.2, 0, 0.3, 0.5]), v = 1 + Math.abs(c);
        return {
          q: [`For the bounded sequence $a_n = (-1)^n + \\frac1n$ and the candidate $L = ${n(c, 1)}$, what is the infimum of the $\\varepsilon$ for which some $N$ gives $|a_n - L| < \\varepsilon$ for all $n \\ge N$?`, `有界な数列 $a_n = (-1)^n + \\frac1n$ と候補 $L = ${n(c, 1)}$ について、ある $N$ ですべての $n \\ge N$ に対し $|a_n - L| < \\varepsilon$ となるような $\\varepsilon$ の下限はいくらですか。`],
          a: { type: 'num', v, tol: 1e-6 },
          hint: ['The even terms approach $1$ and the odd terms approach $-1$; the band around $L$ must eventually catch both.', '偶数番目の項は $1$ に、奇数番目の項は $-1$ に近づきます。$L$ のまわりの帯は、いずれ両方をとらえなければなりません。'],
          sol: [[`The even terms $1 + \\frac1n$ come arbitrarily close to $1$, so the band needs $\\varepsilon \\ge |1 - L| = ${n(Math.abs(1 - c), 1)}$; the odd terms $-1 + \\frac1n$ need $\\varepsilon \\ge |{-1} - L| = ${n(Math.abs(1 + c), 1)}$.`, `偶数番目の項 $1 + \\frac1n$ はいくらでも $1$ に近づくので、帯には $\\varepsilon \\ge |1 - L| = ${n(Math.abs(1 - c), 1)}$ が必要です。奇数番目の項 $-1 + \\frac1n$ には $\\varepsilon \\ge |{-1} - L| = ${n(Math.abs(1 + c), 1)}$ が必要です。`],
            [`Any $\\varepsilon$ above the larger, $1 + |L| = ${n(v, 1)}$, works, so the infimum is $${n(v, 1)}$. It is never below $1$: no candidate wins for small $\\varepsilon$, which is exactly divergence.`, `大きい方の $1 + |L| = ${n(v, 1)}$ を超える $\\varepsilon$ ならどれでも成り立つので、下限は $${n(v, 1)}$ です。これは決して $1$ を下回らず、小さい $\\varepsilon$ ではどの候補も勝てません。それがまさに発散です。`]],
          set: { seq: 4, off: c, eps: 0.5 },
        };
      }
      if (form === 1) {
        if (r.chance(0.5)) {
          const a = r.nz(-3, 3), b = r.int(1, 3), ab = a * b;
          return {
            q: [`Find $\\displaystyle\\lim_{n \\to \\infty} \\left(1 + \\frac{${a}}{n}\\right)^{${b === 1 ? '' : b}n}$.`, `$\\displaystyle\\lim_{n \\to \\infty} \\left(1 + \\frac{${a}}{n}\\right)^{${b === 1 ? '' : b}n}$ を求めてください。`],
            a: { type: 'num', v: Math.exp(ab), show: `e^{${ab}}` },
            hint: ['Take logarithms and use $\\ln(1 + t) = t + O(t^2)$ as $t \\to 0$.', '対数をとり、$t \\to 0$ で $\\ln(1 + t) = t + O(t^2)$ を使います。'],
            sol: [[`$\\ln$ of the term is $${b === 1 ? '' : b}n \\ln\\left(1 + \\frac{${a}}{n}\\right) = ${b === 1 ? '' : b}n\\left(\\frac{${a}}{n} + O(n^{-2})\\right) \\to ${ab}$.`, `項の対数は $${b === 1 ? '' : b}n \\ln\\left(1 + \\frac{${a}}{n}\\right) = ${b === 1 ? '' : b}n\\left(\\frac{${a}}{n} + O(n^{-2})\\right) \\to ${ab}$ です。`],
              [`Since $\\exp$ is continuous, the limit is $e^{${ab}} = ${dec(Math.exp(ab))}$. The case $a = b = 1$ is the sequence of the experiment.`, `$\\exp$ は連続なので、極限は $e^{${ab}} = ${dec(Math.exp(ab))}$ です。$a = b = 1$ の場合が実験の数列です。`]],
          };
        }
        const a = r.pick([2, 3, 5, 10]);
        return {
          q: [`Find $\\displaystyle\\lim_{n \\to \\infty} n\\left(${a}^{1/n} - 1\\right)$.`, `$\\displaystyle\\lim_{n \\to \\infty} n\\left(${a}^{1/n} - 1\\right)$ を求めてください。`],
          a: { type: 'num', v: Math.log(a), show: `\\ln ${a}` },
          hint: ['Write $a^{1/n} = e^{(\\ln a)/n}$ and expand $e^t = 1 + t + O(t^2)$.', '$a^{1/n} = e^{(\\ln a)/n}$ と書き、$e^t = 1 + t + O(t^2)$ と展開します。'],
          sol: [[`$${a}^{1/n} - 1 = e^{(\\ln ${a})/n} - 1 = \\frac{\\ln ${a}}{n} + O(n^{-2})$.`, `$${a}^{1/n} - 1 = e^{(\\ln ${a})/n} - 1 = \\frac{\\ln ${a}}{n} + O(n^{-2})$ です。`],
            [`Multiplying by $n$ gives $\\ln ${a} + O(\\frac1n) \\to \\ln ${a} = ${dec(Math.log(a))}$: the derivative of $a^t$ at $t = 0$ in disguise.`, `$n$ を掛けると $\\ln ${a} + O(\\frac1n) \\to \\ln ${a} = ${dec(Math.log(a))}$ です。正体は $a^t$ の $t = 0$ での微分係数です。`]],
        };
      }
      const k = r.int(1, 9), m = r.int(0, 6), Lc = r.int(-4, 4);
      return {
        q: [`For $a_n = ${Lc} + \\frac{${k}}{n + ${m}}$, find the threshold $M(\\varepsilon)$ such that $|a_n - ${Lc}| < \\varepsilon$ exactly when $n > M(\\varepsilon)$. Type $\\varepsilon$ as epsilon.`, `$a_n = ${Lc} + \\frac{${k}}{n + ${m}}$ について、$|a_n - ${Lc}| < \\varepsilon$ がちょうど $n > M(\\varepsilon)$ と同値になるしきい値 $M(\\varepsilon)$ を求めてください。$\\varepsilon$ は epsilon と入力します。`],
        a: { type: 'expr', v: `${k}/epsilon - ${m}`, vars: ['epsilon'], dom: { epsilon: [0.01, 0.5] }, lhs: ['$M(\\varepsilon) =$', '$M(\\varepsilon) =$'] },
        hint: ['Solve $\\frac{k}{n + m} < \\varepsilon$ for $n$.', '$\\frac{k}{n + m} < \\varepsilon$ を $n$ について解きます。'],
        sol: [[`$\\frac{${k}}{n + ${m}} < \\varepsilon \\iff n + ${m} > \\frac{${k}}{\\varepsilon} \\iff n > \\frac{${k}}{\\varepsilon} - ${m}$.`, `$\\frac{${k}}{n + ${m}} < \\varepsilon \\iff n + ${m} > \\frac{${k}}{\\varepsilon} \\iff n > \\frac{${k}}{\\varepsilon} - ${m}$ です。`],
          [`So $M(\\varepsilon) = \\frac{${k}}{\\varepsilon} - ${m}$ and $N = \\lfloor M(\\varepsilon) \\rfloor + 1$ (or $1$ if that is smaller). A rule giving an $N$ for every $\\varepsilon$ is a proof that $a_n \\to ${Lc}$.`, `したがって $M(\\varepsilon) = \\frac{${k}}{\\varepsilon} - ${m}$ で、$N = \\lfloor M(\\varepsilon) \\rfloor + 1$（それが 1 より小さければ 1）です。すべての $\\varepsilon$ に $N$ を与える規則は、$a_n \\to ${Lc}$ の証明そのものです。`]],
      };
    },
  ];

  /* ---------------- seqser-tests ---------------- */
  Q['seqser-tests'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.int(1, 6), q = r.pick([2, 3, 4, 5]), pp = r.int(1, q - 1), sgn = r.sign(), num = sgn * pp;
        // sum_{n>=0} a (num/q)^n = a q / (q - num)
        return {
          q: [`Find the sum of the geometric series $\\displaystyle\\sum_{n=0}^{\\infty} ${a}\\left(${frac(num, q)}\\right)^n$.`, `等比級数 $\\displaystyle\\sum_{n=0}^{\\infty} ${a}\\left(${frac(num, q)}\\right)^n$ の和を求めてください。`],
          a: { type: 'num', v: (a * q) / (q - num), show: frac(a * q, q - num) },
          hint: ['$\\sum_{n \\ge 0} a r^n = \\frac{a}{1 - r}$ when $|r| < 1$.', '$|r| < 1$ のとき $\\sum_{n \\ge 0} a r^n = \\frac{a}{1 - r}$ です。'],
          sol: [[`The ratio is $r = ${frac(num, q)}$ with $|r| < 1$, so the partial sums $a\\frac{1 - r^{n+1}}{1 - r}$ converge.`, `公比は $r = ${frac(num, q)}$ で $|r| < 1$ なので、部分和 $a\\frac{1 - r^{n+1}}{1 - r}$ は収束します。`],
            [`The sum is $\\frac{${a}}{1 - (${frac(num, q)})} = ${frac(a * q, q - num)}$.`, `和は $\\frac{${a}}{1 - (${frac(num, q)})} = ${frac(a * q, q - num)}$ です。`]],
          ...(num > 0 ? { set: { series: 1, p: 0, r: Math.round((num / q) * 100) / 100 } } : {}),
        };
      }
      if (form === 1) {
        const p = r.pick([0.5, 0.9, 1, 1.1, 1.5, 2, 3]), conv = p > 1;
        return {
          q: [`Does $\\displaystyle\\sum_{n=1}^{\\infty} \\frac{1}{n^{${p}}}$ converge?`, `$\\displaystyle\\sum_{n=1}^{\\infty} \\frac{1}{n^{${p}}}$ は収束しますか。`],
          a: { type: 'choice', opts: [['Yes, it converges', 'はい、収束する'], ['No, it diverges', 'いいえ、発散する']], v: conv ? 0 : 1, fixed: true },
          hint: ['Compare with $\\int_1^\\infty x^{-p}\\,dx$.', '$\\int_1^\\infty x^{-p}\\,dx$ と比べます。'],
          sol: [[`$\\int_1^{\\infty} x^{-${p}}\\,dx$ is ${conv ? `finite, equal to $\\frac{1}{${p} - 1} = ${n(1 / (p - 1), 3)}$` : 'infinite'}, and by the integral test the series behaves the same way.`, `$\\int_1^{\\infty} x^{-${p}}\\,dx$ は${conv ? `有限で $\\frac{1}{${p} - 1} = ${n(1 / (p - 1), 3)}$ に等しく` : '無限大で'}、積分判定法により級数も同じふるまいをします。`],
            [conv ? `So it converges: the $p$-series converges exactly when $p > 1$.` : `So it diverges${p === 1 ? ': this is the harmonic series, whose terms tend to $0$ and yet whose sum is infinite' : ''}. The $p$-series converges exactly when $p > 1$.`, conv ? `したがって収束します。$p$ 級数が収束するのはちょうど $p > 1$ のときです。` : `したがって発散します${p === 1 ? '。これは調和級数で、項は $0$ に近づくのに和は無限大です' : ''}。$p$ 級数が収束するのはちょうど $p > 1$ のときです。`]],
          set: { series: 0, p },
        };
      }
      const k = r.int(1, 5), [hn, hd] = harm(k);
      return {
        q: [`Find $\\displaystyle\\sum_{n=1}^{\\infty} \\frac{1}{n(n + ${k})}$.`, `$\\displaystyle\\sum_{n=1}^{\\infty} \\frac{1}{n(n + ${k})}$ を求めてください。`],
        a: { type: 'num', v: hn / (hd * k), show: frac(hn, hd * k) },
        hint: ['Use partial fractions: $\\frac{1}{n(n + k)} = \\frac1k\\left(\\frac1n - \\frac{1}{n + k}\\right)$; the series telescopes.', '部分分数 $\\frac{1}{n(n + k)} = \\frac1k\\left(\\frac1n - \\frac{1}{n + k}\\right)$ を使うと、級数は打ち消し合います。'],
        sol: [[`$\\frac{1}{n(n + ${k})} = \\frac{1}{${k}}\\left(\\frac1n - \\frac{1}{n + ${k}}\\right)$, so in $S_N$ everything cancels except $\\frac{1}{${k}}\\left(1 + \\cdots + \\frac{1}{${k}}\\right)$ and ${k} terms that tend to $0$.`, `$\\frac{1}{n(n + ${k})} = \\frac{1}{${k}}\\left(\\frac1n - \\frac{1}{n + ${k}}\\right)$ なので、$S_N$ では $\\frac{1}{${k}}\\left(1 + \\cdots + \\frac{1}{${k}}\\right)$ と $0$ に近づく ${k} 個の項以外はすべて打ち消し合います。`],
          [`The sum is $\\frac{H_{${k}}}{${k}} = ${frac(hn, hd * k)}$, where $H_{${k}} = ${frac(hn, hd)}$.`, `和は $\\frac{H_{${k}}}{${k}} = ${frac(hn, hd * k)}$ です。ここで $H_{${k}} = ${frac(hn, hd)}$ です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const p = r.pick([2, 3, 4]), j = r.pick(p === 2 ? [2, 3] : [3, 4, 6]), X = 10 ** j;
        let N = 1; while (N ** (p - 1) * (p - 1) <= X) N++;
        return {
          q: [`The tail of $\\sum 1/n^{${p}}$ after $N$ terms satisfies $\\zeta(${p}) - S_N \\le \\int_N^{\\infty} x^{-${p}}\\,dx$. What is the smallest $N$ for which this bound guarantees an error below $10^{-${j}}$?`, `$\\sum 1/n^{${p}}$ の $N$ 項より後の残りは $\\zeta(${p}) - S_N \\le \\int_N^{\\infty} x^{-${p}}\\,dx$ を満たします。この評価で誤差が $10^{-${j}}$ より小さいと保証できる最小の $N$ はいくらですか。`],
          a: { type: 'int', v: N },
          hint: ['Evaluate the integral: $\\int_N^\\infty x^{-p}dx = \\frac{N^{1-p}}{p-1}$.', '積分を計算します：$\\int_N^\\infty x^{-p}dx = \\frac{N^{1-p}}{p-1}$。'],
          sol: [[`$\\int_N^{\\infty} x^{-${p}}\\,dx = \\frac{1}{${p - 1 === 1 ? '' : p - 1}N^{${p - 1}}}$, and this is below $10^{-${j}}$ when ${p - 1 === 1 ? '' : `${p - 1}`}$N^{${p - 1}} > ${X}$.`, `$\\int_N^{\\infty} x^{-${p}}\\,dx = \\frac{1}{${p - 1 === 1 ? '' : p - 1}N^{${p - 1}}}$ で、これが $10^{-${j}}$ より小さいのは ${p - 1 === 1 ? '' : `${p - 1}`}$N^{${p - 1}} > ${X}$ のときです。`],
            [`$N = ${N - 1}$ gives ${p - 1 === 1 ? '' : `${p - 1} \\cdot `}$${N - 1}^{${p - 1}} = ${(N - 1) ** (p - 1) * (p - 1)}$, not enough, and $N = ${N}$ gives $${N ** (p - 1) * (p - 1)}$. So $N = ${N}$: the larger $p$, the faster the tail dies.`, `$N = ${N - 1}$ では ${p - 1 === 1 ? '' : `${p - 1} \\cdot `}$${N - 1}^{${p - 1}} = ${(N - 1) ** (p - 1) * (p - 1)}$ で足りず、$N = ${N}$ では $${N ** (p - 1) * (p - 1)}$ です。したがって $N = ${N}$ です。$p$ が大きいほど残りは速く消えます。`]],
          ...(p <= 3 ? { set: { series: 0, p, n: Math.min(Math.max(N, 5), 300) } } : {}),
        };
      }
      if (form === 1) {
        const kind = r.int(0, 3);
        if (kind === 0) {
          const k = r.int(1, 3), c = r.int(2, 6);
          return {
            q: [`For $\\sum_{n \\ge 1} \\frac{${pw('n', k)}}{${c}^n}$, find $\\rho = \\lim_{n \\to \\infty} \\frac{a_{n+1}}{a_n}$.`, `$\\sum_{n \\ge 1} \\frac{${pw('n', k)}}{${c}^n}$ について、$\\rho = \\lim_{n \\to \\infty} \\frac{a_{n+1}}{a_n}$ を求めてください。`],
            a: { type: 'num', v: 1 / c, show: `\\tfrac{1}{${c}}` },
            hint: ['Write the ratio and let $n \\to \\infty$ in $(1 + 1/n)^k$.', '比を書き、$(1 + 1/n)^k$ で $n \\to \\infty$ とします。'],
            sol: [[`$\\frac{a_{n+1}}{a_n} = \\frac{${pw('(n+1)', k)}}{${pw('n', k)}} \\cdot \\frac{${c}^n}{${c}^{n+1}} = \\frac{1}{${c}}${pw('\\left(1 + \\frac1n\\right)', k)}$.`, `$\\frac{a_{n+1}}{a_n} = \\frac{${pw('(n+1)', k)}}{${pw('n', k)}} \\cdot \\frac{${c}^n}{${c}^{n+1}} = \\frac{1}{${c}}${pw('\\left(1 + \\frac1n\\right)', k)}$ です。`],
              [`So $\\rho = \\frac{1}{${c}} < 1$ and the series converges. The power $${pw('n', k)}$ changes nothing in the limit.`, `したがって $\\rho = \\frac{1}{${c}} < 1$ で、級数は収束します。べき $${pw('n', k)}$ は極限では何も変えません。`]],
            set: { series: 1, p: k, r: Math.round(100 / c) / 100 },
          };
        }
        if (kind === 1) {
          const c = r.int(2, 9);
          return {
            q: [`For $\\sum_{n \\ge 1} \\frac{${c}^n}{n!}$, find $\\rho = \\lim_{n \\to \\infty} \\frac{a_{n+1}}{a_n}$.`, `$\\sum_{n \\ge 1} \\frac{${c}^n}{n!}$ について、$\\rho = \\lim_{n \\to \\infty} \\frac{a_{n+1}}{a_n}$ を求めてください。`],
            a: { type: 'num', v: 0, tol: 1e-9 },
            hint: ['$(n+1)! = (n+1) \\cdot n!$.', '$(n+1)! = (n+1) \\cdot n!$ です。'],
            sol: [[`$\\frac{a_{n+1}}{a_n} = \\frac{${c}}{n + 1} \\to 0$.`, `$\\frac{a_{n+1}}{a_n} = \\frac{${c}}{n + 1} \\to 0$ です。`], [`So $\\rho = 0$: the factorial beats every exponential, and the sum is $e^{${c}} - 1 = ${dec(Math.exp(c) - 1)}$.`, `したがって $\\rho = 0$ です。階乗はどんな指数関数にも勝ち、和は $e^{${c}} - 1 = ${dec(Math.exp(c) - 1)}$ です。`]],
          };
        }
        if (kind === 2) {
          return {
            q: ['For $\\sum_{n \\ge 1} \\frac{n!}{n^n}$, find $\\rho = \\lim_{n \\to \\infty} \\frac{a_{n+1}}{a_n}$.', '$\\sum_{n \\ge 1} \\frac{n!}{n^n}$ について、$\\rho = \\lim_{n \\to \\infty} \\frac{a_{n+1}}{a_n}$ を求めてください。'],
            a: { type: 'num', v: 1 / Math.E, show: '\\tfrac1e' },
            hint: ['Simplify the ratio to $\\left(\\frac{n}{n+1}\\right)^n$.', '比を $\\left(\\frac{n}{n+1}\\right)^n$ まで簡単にします。'],
            sol: [['$\\frac{a_{n+1}}{a_n} = \\frac{(n+1)!}{n!} \\cdot \\frac{n^n}{(n+1)^{n+1}} = \\left(\\frac{n}{n+1}\\right)^n = \\left(1 + \\frac1n\\right)^{-n}$.', '$\\frac{a_{n+1}}{a_n} = \\frac{(n+1)!}{n!} \\cdot \\frac{n^n}{(n+1)^{n+1}} = \\left(\\frac{n}{n+1}\\right)^n = \\left(1 + \\frac1n\\right)^{-n}$ です。'],
              ['This tends to $\\frac1e = 0.3679$, which is below $1$, so the series converges. The limit is the first experiment\'s sequence, inverted.', 'これは $\\frac1e = 0.3679$ に近づき、$1$ より小さいので級数は収束します。この極限は、最初の実験の数列の逆数です。']],
          };
        }
        const c = r.int(2, 6);
        return {
          q: [`For $\\sum_{n \\ge 1} \\binom{2n}{n} \\frac{1}{${c}^n}$, find $\\rho = \\lim_{n \\to \\infty} \\frac{a_{n+1}}{a_n}$.`, `$\\sum_{n \\ge 1} \\binom{2n}{n} \\frac{1}{${c}^n}$ について、$\\rho = \\lim_{n \\to \\infty} \\frac{a_{n+1}}{a_n}$ を求めてください。`],
          a: { type: 'num', v: 4 / c, show: frac(4, c) },
          hint: ['$\\binom{2n+2}{n+1} \\big/ \\binom{2n}{n} = \\frac{(2n+1)(2n+2)}{(n+1)^2}$.', '$\\binom{2n+2}{n+1} \\big/ \\binom{2n}{n} = \\frac{(2n+1)(2n+2)}{(n+1)^2}$ です。'],
          sol: [[`$\\frac{a_{n+1}}{a_n} = \\frac{(2n+1)(2n+2)}{(n+1)^2} \\cdot \\frac{1}{${c}} \\to \\frac{4}{${c}}$.`, `$\\frac{a_{n+1}}{a_n} = \\frac{(2n+1)(2n+2)}{(n+1)^2} \\cdot \\frac{1}{${c}} \\to \\frac{4}{${c}}$ です。`],
            [`So $\\rho = ${frac(4, c)}$: the series ${c > 4 ? 'converges' : c < 4 ? 'diverges' : 'is not decided by the ratio test (it diverges, since $\\binom{2n}{n}4^{-n} \\approx 1/\\sqrt{\\pi n}$)'}.`, `したがって $\\rho = ${frac(4, c)}$ で、級数は${c > 4 ? '収束します' : c < 4 ? '発散します' : '比判定法では決まりません（$\\binom{2n}{n}4^{-n} \\approx 1/\\sqrt{\\pi n}$ なので発散します）'}。`]],
        };
      }
      const p = r.pick([1, 2]), j = p === 1 ? r.pick([2, 3, 4]) : r.pick([2, 4, 6]), N = p === 1 ? 10 ** j : 10 ** (j / 2);
      return {
        q: [`By the alternating series bound $|S - S_N| \\le a_{N+1}$, how many terms of $\\sum_{n \\ge 1} \\frac{(-1)^{n+1}}{${pw('n', p)}}$ guarantee an error below $10^{-${j}}$? Give the smallest such $N$.`, `交代級数の評価 $|S - S_N| \\le a_{N+1}$ によれば、$\\sum_{n \\ge 1} \\frac{(-1)^{n+1}}{${pw('n', p)}}$ を何項とれば誤差が $10^{-${j}}$ より小さいと保証できますか。そのような最小の $N$ を答えてください。`],
        a: { type: 'int', v: N },
        hint: ['Require $a_{N+1} = (N+1)^{-p} < 10^{-j}$.', '$a_{N+1} = (N+1)^{-p} < 10^{-j}$ を要求します。'],
        sol: [[`$${pw('(N + 1)', -p)} < 10^{-${j}}$ means $N + 1 > 10^{${p === 1 ? j : j / 2}}$, so $N = ${N}$.`, `$${pw('(N + 1)', -p)} < 10^{-${j}}$ は $N + 1 > 10^{${p === 1 ? j : j / 2}}$ を意味するので、$N = ${N}$ です。`],
          [p === 1 ? `The alternating harmonic series converges to $\\ln 2$, but painfully slowly: each extra digit costs ten times as many terms.` : `With $p = 2$ the sum is $\\frac{\\pi^2}{12}$, and the error shrinks like $N^{-2}$.`, p === 1 ? `交代調和級数は $\\ln 2$ に収束しますが、とても遅く、1 桁増やすごとに 10 倍の項が必要です。` : `$p = 2$ では和は $\\frac{\\pi^2}{12}$ で、誤差は $N^{-2}$ のように小さくなります。`]],
        set: { series: 2, p, n: Math.min(Math.max(N, 5), 300) },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [a, b] = r.pick([[2, 1], [1, 2], [3, 1], [1, 3], [4, 1], [1, 4], [3, 2], [2, 3]]), v = LN2 + 0.5 * Math.log(a / b), Tset = Math.round(v * 100) / 100;
        return {
          q: [`Rearrange $1 - \\frac12 + \\frac13 - \\frac14 + \\cdots$ by taking ${a} positive term${a > 1 ? 's' : ''}, then ${b} negative term${b > 1 ? 's' : ''}, and repeating, each in its original order. What is the sum of the new series?`, `$1 - \\frac12 + \\frac13 - \\frac14 + \\cdots$ を、正の項を ${a} 個、次に負の項を ${b} 個とることを繰り返して並べ替えます（それぞれもとの順序のまま）。新しい級数の和はいくらですか。`],
          a: { type: 'num', v, show: `\\ln 2 + \\tfrac12\\ln\\tfrac{${a}}{${b}}` },
          hint: ['Use $H_m = \\ln m + \\gamma + o(1)$: after $k$ blocks the positive terms sum to $H_{2ak} - \\frac12 H_{ak}$ and the negative ones to $-\\frac12 H_{bk}$.', '$H_m = \\ln m + \\gamma + o(1)$ を使います。$k$ ブロック後、正の項の和は $H_{2ak} - \\frac12 H_{ak}$、負の項の和は $-\\frac12 H_{bk}$ です。'],
          sol: [[`After $k$ blocks: $H_{${2 * a}k} - \\tfrac12 H_{${a}k} - \\tfrac12 H_{${b}k} \\approx \\ln(${2 * a}k) - \\tfrac12\\ln(${a}k) - \\tfrac12\\ln(${b}k)$; the $\\gamma$ terms cancel.`, `$k$ ブロック後：$H_{${2 * a}k} - \\tfrac12 H_{${a}k} - \\tfrac12 H_{${b}k} \\approx \\ln(${2 * a}k) - \\tfrac12\\ln(${a}k) - \\tfrac12\\ln(${b}k)$ で、$\\gamma$ の項は打ち消し合います。`],
            [`That equals $\\ln 2 + \\tfrac12\\ln\\frac{${a}}{${b}} = ${dec(v)}$, and the partial sums inside a block differ from it by terms that tend to $0$.`, `これは $\\ln 2 + \\tfrac12\\ln\\frac{${a}}{${b}} = ${dec(v)}$ に等しく、ブロックの途中の部分和との差は $0$ に近づく項にすぎません。`],
            [`Same terms, different order, different sum: only possible because the series converges conditionally.`, `同じ項でも、順序が違えば和が違います。これは級数が条件収束だからこそ起こります。`]],
          set: { series: 3, T: Tset, n: 200 },
        };
      }
      if (form === 1) {
        const T = r.pick([-0.5, 0, 0.5, 1, 1.5, 2]), v = Math.exp(2 * (T - LN2));
        return {
          q: [`The alternating harmonic series is rearranged greedily to converge to $T = ${T}$: positive terms while the partial sum is at most $T$, negative terms otherwise. In the long run, how many positive terms are used per negative term?`, `交代調和級数を、部分和が $T$ 以下なら正の項、そうでなければ負の項をとる方法で並べ替え、$T = ${T}$ に収束させます。長い目で見て、負の項一つあたり正の項はいくつ使われますか。`],
          a: { type: 'num', v, show: `e^{2(${T} - \\ln 2)}` },
          hint: ['Using positive and negative terms in the ratio $\\alpha : 1$ gives the sum $\\ln 2 + \\frac12\\ln\\alpha$.', '正の項と負の項を $\\alpha : 1$ の比で使うと和は $\\ln 2 + \\frac12\\ln\\alpha$ になります。'],
          sol: [[`With $P$ positive and $Q$ negative terms used, $S \\approx \\ln 2 + \\frac12\\ln\\frac{P}{Q}$.`, `正の項を $P$ 個、負の項を $Q$ 個使うと $S \\approx \\ln 2 + \\frac12\\ln\\frac{P}{Q}$ です。`],
            [`Setting this equal to $${T}$ gives $\\frac{P}{Q} \\to e^{2(${T} - \\ln 2)} = ${dec(v)}$${T < LN2 ? ': fewer positive than negative terms, to pull the sum below $\\ln 2$' : ''}.`, `これを $${T}$ に等しくおくと $\\frac{P}{Q} \\to e^{2(${T} - \\ln 2)} = ${dec(v)}$ です${T < LN2 ? '。和を $\\ln 2$ より下げるため、正の項は負の項より少なくなります' : ''}。`]],
          set: { series: 3, T, n: 300 },
        };
      }
      const k = r.int(0, 2), rv = r.pick([0.3, 0.5, 0.6, 0.8]);
      const ans = ['r/(1-r)', 'r/(1-r)^2', 'r*(1+r)/(1-r)^3'][k], texA = ['\\frac{r}{1-r}', '\\frac{r}{(1-r)^2}', '\\frac{r(1+r)}{(1-r)^3}'][k];
      const val = [rv / (1 - rv), rv / (1 - rv) ** 2, (rv * (1 + rv)) / (1 - rv) ** 3][k];
      const term = ['r^n', 'n r^n', 'n^2 r^n'][k];
      return {
        q: [`Find a closed form for $\\displaystyle\\sum_{n=1}^{\\infty} ${term}$ when $0 < r < 1$.`, `$0 < r < 1$ のとき、$\\displaystyle\\sum_{n=1}^{\\infty} ${term}$ を閉じた式で表してください。`],
        a: { type: 'expr', v: ans, vars: ['r'], dom: { r: [0.1, 0.9] }, lhs: [`$\\sum ${term} =$`, `$\\sum ${term} =$`] },
        hint: [k === 0 ? 'Geometric series starting at $n = 1$.' : 'Start from $\\sum_{n \\ge 1} r^n = \\frac{r}{1-r}$ and apply $r\\frac{d}{dr}$' + (k === 2 ? ' twice.' : '.'), k === 0 ? '$n = 1$ から始まる等比級数です。' : '$\\sum_{n \\ge 1} r^n = \\frac{r}{1-r}$ から出発し、$r\\frac{d}{dr}$ を' + (k === 2 ? '2 回' : '') + '施します。'],
        sol: [[k === 0 ? '$\\sum_{n \\ge 1} r^n = r(1 + r + r^2 + \\cdots) = \\frac{r}{1-r}$.' : `Inside the radius of convergence a power series may be differentiated term by term, and $r\\frac{d}{dr} r^n = n r^n$; applying it ${k === 2 ? 'twice ' : ''}to $\\frac{r}{1-r}$ gives $${texA}$.`, k === 0 ? '$\\sum_{n \\ge 1} r^n = r(1 + r + r^2 + \\cdots) = \\frac{r}{1-r}$ です。' : `収束半径の内側では、べき級数は項別に微分でき、$r\\frac{d}{dr} r^n = n r^n$ です。これを $\\frac{r}{1-r}$ に${k === 2 ? '2 回' : ''}施すと $${texA}$ になります。`],
          [`At $r = ${rv}$ this is $${dec(val)}$, the dashed line of the ratio-test figure with $p = ${k}$.`, `$r = ${rv}$ では $${dec(val)}$ で、$p = ${k}$ の比判定法の図の破線の値です。`]],
        set: { series: 1, p: k, r: rv },
      };
    },
  ];

  /* ---------------- seqser-power ---------------- */
  Q['seqser-power'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(2, 9), up = r.chance(0.5);
        return {
          q: [up ? `Find the radius of convergence of $\\displaystyle\\sum_{n \\ge 0} \\frac{x^n}{${k}^n}$.` : `Find the radius of convergence of $\\displaystyle\\sum_{n \\ge 0} ${k}^n x^n$.`, up ? `$\\displaystyle\\sum_{n \\ge 0} \\frac{x^n}{${k}^n}$ の収束半径を求めてください。` : `$\\displaystyle\\sum_{n \\ge 0} ${k}^n x^n$ の収束半径を求めてください。`],
          a: { type: 'num', v: up ? k : 1 / k, show: up ? String(k) : `\\tfrac{1}{${k}}` },
          hint: ['It is a geometric series in $x/' + k + '$ or in $' + k + 'x$.', '$x/' + k + '$ または $' + k + 'x$ の等比級数です。'],
          sol: [[up ? `The series is $\\sum (x/${k})^n$, which converges exactly when $|x/${k}| < 1$.` : `The series is $\\sum (${k}x)^n$, which converges exactly when $|${k}x| < 1$.`, up ? `級数は $\\sum (x/${k})^n$ で、収束するのはちょうど $|x/${k}| < 1$ のときです。` : `級数は $\\sum (${k}x)^n$ で、収束するのはちょうど $|${k}x| < 1$ のときです。`],
            [`So $R = ${up ? k : `\\frac{1}{${k}}`}$; it is the sum of $\\frac{1}{1 - ${up ? `x/${k}` : `${k}x`}}$, whose pole sits at $x = ${up ? k : `\\frac{1}{${k}}`}$.`, `したがって $R = ${up ? k : `\\frac{1}{${k}}`}$ です。和は $\\frac{1}{1 - ${up ? `x/${k}` : `${k}x`}}$ で、その極が $x = ${up ? k : `\\frac{1}{${k}}`}$ にあります。`]],
        };
      }
      if (form === 1) {
        const a = r.pick([-3, -2, 2, 3, 4]), m = r.int(2, 4);
        return {
          q: [`What is the coefficient of $x^{${m}}$ in the Maclaurin series of $e^{${a}x}$?`, `$e^{${a}x}$ のマクローリン級数における $x^{${m}}$ の係数はいくらですか。`],
          a: { type: 'num', v: a ** m / fact(m), show: frac(a ** m, fact(m)) },
          hint: [`Substitute $${a}x$ into $e^u = \\sum u^k/k!$.`, `$e^u = \\sum u^k/k!$ に $${a}x$ を代入します。`],
          sol: [[`$e^{${a}x} = \\sum_{k \\ge 0} \\frac{(${a}x)^k}{k!}$, so the coefficient of $x^{${m}}$ is $\\frac{(${a})^{${m}}}{${m}!} = \\frac{${a ** m}}{${fact(m)}}$.`, `$e^{${a}x} = \\sum_{k \\ge 0} \\frac{(${a}x)^k}{k!}$ なので、$x^{${m}}$ の係数は $\\frac{(${a})^{${m}}}{${m}!} = \\frac{${a ** m}}{${fact(m)}}$ です。`],
            [`That is $${frac(a ** m, fact(m))}$, which also equals $f^{(${m})}(0)/${m}!$ with $f^{(${m})}(0) = ${a ** m}$.`, `これは $${frac(a ** m, fact(m))}$ で、$f^{(${m})}(0) = ${a ** m}$ として $f^{(${m})}(0)/${m}!$ にも等しくなります。`]],
        };
      }
      const q = r.pick([2, 4, 5]), m = r.int(1, 3);
      let num = 0; for (let k = 0; k <= m; k++) num += (k % 2 ? -1 : 1) * q ** (2 * (m - k));
      const den = q ** (2 * m), terms = Array.from({ length: m + 1 }, (_, k) => (k === 0 ? '1' : `${k % 2 ? '-' : '+'} \\frac{1}{${q ** (2 * k)}}`)).join(' ');
      return {
        q: [`The Taylor polynomial of $\\frac{1}{1+x^2}$ of degree ${2 * m} is $T_{${2 * m}}(x) = ${Array.from({ length: m + 1 }, (_, k) => (k === 0 ? '1' : `${k % 2 ? '-' : '+'} x^{${2 * k}}`)).join(' ')}$. Evaluate $T_{${2 * m}}\\left(\\frac{1}{${q}}\\right)$.`, `$\\frac{1}{1+x^2}$ の ${2 * m} 次のテイラー多項式は $T_{${2 * m}}(x) = ${Array.from({ length: m + 1 }, (_, k) => (k === 0 ? '1' : `${k % 2 ? '-' : '+'} x^{${2 * k}}`)).join(' ')}$ です。$T_{${2 * m}}\\left(\\frac{1}{${q}}\\right)$ を求めてください。`],
        a: { type: 'num', v: num / den, show: frac(num, den) },
        hint: ['Substitute $x^2 = \\frac{1}{' + q * q + '}$.', '$x^2 = \\frac{1}{' + q * q + '}$ を代入します。'],
        sol: [[`$T_{${2 * m}}\\left(\\frac1{${q}}\\right) = ${terms} = ${frac(num, den)}$.`, `$T_{${2 * m}}\\left(\\frac1{${q}}\\right) = ${terms} = ${frac(num, den)}$ です。`],
          [`The true value is $\\frac{1}{1 + 1/${q * q}} = ${frac(q * q, q * q + 1)}$; the difference $${n(Math.abs(num / den - (q * q) / (q * q + 1)), 6)}$ is small because $\\frac1{${q}}$ lies well inside the radius $1$.`, `本当の値は $\\frac{1}{1 + 1/${q * q}} = ${frac(q * q, q * q + 1)}$ です。$\\frac1{${q}}$ が半径 $1$ の十分内側にあるので、差 $${n(Math.abs(num / den - (q * q) / (q * q + 1)), 6)}$ は小さくなります。`]],
        set: { fn: 3, n: 2 * m, x: 1 / q, y: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const kind = r.int(0, 2);
        if (kind === 0) {
          let a = r.nz(-6, 6), b = r.nz(-6, 6); while (Math.abs(a) === Math.abs(b)) b = r.nz(-6, 6);
          const R = Math.min(Math.abs(a), Math.abs(b));
          return {
            q: [`What is the radius of convergence of the Maclaurin series of $\\frac{1}{(x ${signed(-a)})(x ${signed(-b)})}$?`, `$\\frac{1}{(x ${signed(-a)})(x ${signed(-b)})}$ のマクローリン級数の収束半径はいくらですか。`],
            a: { type: 'num', v: R },
            hint: ['The radius is the distance from $0$ to the nearest singularity.', '収束半径は、$0$ から最も近い特異点までの距離です。'],
            sol: [[`The function blows up at $x = ${a}$ and $x = ${b}$, and is analytic everywhere else.`, `関数は $x = ${a}$ と $x = ${b}$ で発散し、それ以外では解析的です。`], [`The nearer one is at distance $${R}$, so $R = ${R}$. Partial fractions give two geometric series, with radii $${Math.abs(a)}$ and $${Math.abs(b)}$; the smaller wins.`, `近い方までの距離は $${R}$ なので $R = ${R}$ です。部分分数に分けると半径 $${Math.abs(a)}$ と $${Math.abs(b)}$ の二つの等比級数になり、小さい方で決まります。`]],
          };
        }
        if (kind === 1) {
          const c = r.int(2, 6);
          return {
            q: [`What is the radius of convergence of the Maclaurin series of $\\frac{1}{x^2 + ${c * c}}$?`, `$\\frac{1}{x^2 + ${c * c}}$ のマクローリン級数の収束半径はいくらですか。`],
            a: { type: 'num', v: c },
            hint: ['The function is smooth on the whole real line; look for its poles in the complex plane.', '関数は実数直線全体で滑らかです。極を複素平面で探します。'],
            sol: [[`$x^2 + ${c * c} = 0$ at $x = \\pm ${c}i$, at distance $${c}$ from $0$.`, `$x^2 + ${c * c} = 0$ となるのは $x = \\pm ${c}i$ で、$0$ からの距離は $${c}$ です。`], [`So $R = ${c}$. Indeed $\\frac{1}{x^2 + ${c * c}} = \\frac{1}{${c * c}}\\sum (-1)^k \\left(\\frac{x}{${c}}\\right)^{2k}$, which needs $|x| < ${c}$.`, `したがって $R = ${c}$ です。実際 $\\frac{1}{x^2 + ${c * c}} = \\frac{1}{${c * c}}\\sum (-1)^k \\left(\\frac{x}{${c}}\\right)^{2k}$ で、これには $|x| < ${c}$ が必要です。`]],
          };
        }
        const u = r.nz(-3, 3), w = r.int(1, 3), s = u * u + w * w;
        return {
          q: [`What is the radius of convergence of the Maclaurin series of $\\frac{1}{x^2 ${signed(-2 * u)}x + ${s}}$?`, `$\\frac{1}{x^2 ${signed(-2 * u)}x + ${s}}$ のマクローリン級数の収束半径はいくらですか。`],
          a: { type: 'num', v: Math.sqrt(s), show: `\\sqrt{${s}}` },
          hint: ['Complete the square to find the complex roots of the denominator.', '平方完成して、分母の複素数の根を求めます。'],
          sol: [[`$x^2 ${signed(-2 * u)}x + ${s} = (x ${signed(-u)})^2 + ${w * w}$ vanishes at $x = ${u} \\pm ${w === 1 ? '' : w}i$.`, `$x^2 ${signed(-2 * u)}x + ${s} = (x ${signed(-u)})^2 + ${w * w}$ は $x = ${u} \\pm ${w === 1 ? '' : w}i$ で 0 になります。`], [`Both poles are at distance $\\sqrt{${u * u} + ${w * w}} = \\sqrt{${s}} = ${dec(Math.sqrt(s))}$ from $0$, so that is $R$.`, `二つの極はどちらも $0$ から距離 $\\sqrt{${u * u} + ${w * w}} = \\sqrt{${s}} = ${dec(Math.sqrt(s))}$ にあるので、それが $R$ です。`]],
        };
      }
      if (form === 1) {
        const j = r.int(3, 8);
        let k = 0; while (3 / fact(k + 1) >= 10 ** -j) k++;
        return {
          q: [`On $[0, 1]$, Lagrange's bound gives $|e^x - T_n(x)| \\le \\frac{e^{\\xi}}{(n+1)!} \\le \\frac{3}{(n+1)!}$. What is the smallest degree $n$ for which this guarantees an error below $10^{-${j}}$?`, `$[0, 1]$ 上では、ラグランジュの評価から $|e^x - T_n(x)| \\le \\frac{e^{\\xi}}{(n+1)!} \\le \\frac{3}{(n+1)!}$ です。これで誤差が $10^{-${j}}$ より小さいと保証できる最小の次数 $n$ はいくらですか。`],
          a: { type: 'int', v: k },
          hint: ['Tabulate $(n+1)!$ until it exceeds $3 \\times 10^{' + j + '}$.', '$(n+1)!$ が $3 \\times 10^{' + j + '}$ を超えるまで並べます。'],
          sol: [[`We need $(n+1)! > 3 \\times 10^{${j}}$. Now $${k}! = ${fact(k)}$ is not enough and $${k + 1}! = ${fact(k + 1)}$ is.`, `$(n+1)! > 3 \\times 10^{${j}}$ が必要です。$${k}! = ${fact(k)}$ では足りず、$${k + 1}! = ${fact(k + 1)}$ なら十分です。`],
            [`So $n = ${k}$. The factorial grows so fast that each extra digit costs only about one more term.`, `したがって $n = ${k}$ です。階乗の増え方がとても速いので、1 桁増やすのに必要な項はおよそ一つだけです。`]],
          set: { fn: 0, n: k, x: 1, y: 0 },
        };
      }
      const kind = r.int(0, 1), a = r.pick([-3, -2, 2, 3]);
      if (kind === 0) {
        return {
          q: [`Find the Taylor polynomial $T_3(x)$ of $\\ln(1 ${signed(a)}x)$ about $0$.`, `$\\ln(1 ${signed(a)}x)$ の $0$ のまわりのテイラー多項式 $T_3(x)$ を求めてください。`],
          a: { type: 'expr', v: `${a}*x - ${a * a}*x^2/2 + ${a ** 3}*x^3/3`, vars: ['x'], lhs: ['$T_3(x) =$', '$T_3(x) =$'] },
          hint: ['Substitute $u = ' + a + 'x$ into $\\ln(1+u) = u - \\frac{u^2}{2} + \\frac{u^3}{3} - \\cdots$.', '$\\ln(1+u) = u - \\frac{u^2}{2} + \\frac{u^3}{3} - \\cdots$ に $u = ' + a + 'x$ を代入します。'],
          sol: [[`With $u = ${a}x$: $u - \\frac{u^2}{2} + \\frac{u^3}{3} = ${a}x - \\frac{${a * a}}{2}x^2 + \\frac{${a ** 3}}{3}x^3$.`, `$u = ${a}x$ とすると $u - \\frac{u^2}{2} + \\frac{u^3}{3} = ${a}x - \\frac{${a * a}}{2}x^2 + \\frac{${a ** 3}}{3}x^3$ です。`],
            [`The series converges for $|${a}x| < 1$, that is $|x| < \\frac{1}{${Math.abs(a)}}$: the singularity has moved to $x = ${frac(-1, a)}$.`, `級数は $|${a}x| < 1$、つまり $|x| < \\frac{1}{${Math.abs(a)}}$ で収束します。特異点が $x = ${frac(-1, a)}$ に移ったからです。`]],
        };
      }
      return {
        q: [`Find the Taylor polynomial $T_3(x)$ of $\\frac{1}{1 ${signed(-a)}x}$ about $0$.`, `$\\frac{1}{1 ${signed(-a)}x}$ の $0$ のまわりのテイラー多項式 $T_3(x)$ を求めてください。`],
        a: { type: 'expr', v: `1 + ${a}*x + ${a * a}*x^2 + ${a ** 3}*x^3`, vars: ['x'], lhs: ['$T_3(x) =$', '$T_3(x) =$'] },
        hint: ['It is a geometric series in $' + a + 'x$.', '$' + a + 'x$ の等比級数です。'],
        sol: [[`$\\frac{1}{1 - u} = 1 + u + u^2 + u^3 + \\cdots$ with $u = ${a}x$.`, `$u = ${a}x$ として $\\frac{1}{1 - u} = 1 + u + u^2 + u^3 + \\cdots$ です。`],
          [`So $T_3(x) = 1 ${signed(a)}x + ${a * a}x^2 ${signed(a ** 3)}x^3$, valid as a series for $|x| < \\frac{1}{${Math.abs(a)}}$.`, `したがって $T_3(x) = 1 ${signed(a)}x + ${a * a}x^2 ${signed(a ** 3)}x^3$ で、級数としては $|x| < \\frac{1}{${Math.abs(a)}}$ で成り立ちます。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.int(1, 4), s = 1 + a * a;
        return {
          q: [`The function $\\frac{1}{1+x^2}$ is expanded in a Taylor series about $x = ${a}$ instead of $0$. What is its radius of convergence?`, `$\\frac{1}{1+x^2}$ を $0$ ではなく $x = ${a}$ のまわりでテイラー展開します。収束半径はいくらですか。`],
          a: { type: 'num', v: Math.sqrt(s), show: `\\sqrt{${s}}` },
          hint: ['The radius is the distance from the centre to the nearest pole, and the poles are $\\pm i$.', '収束半径は中心から最も近い極までの距離で、極は $\\pm i$ です。'],
          sol: [[`The poles $\\pm i$ are at distance $|${a} \\mp i| = \\sqrt{${a * a} + 1}$ from the centre $${a}$.`, `極 $\\pm i$ は中心 $${a}$ から距離 $|${a} \\mp i| = \\sqrt{${a * a} + 1}$ にあります。`],
            [`So $R = \\sqrt{${s}} = ${dec(Math.sqrt(s))}$. On the real line nothing happens at distance $\\sqrt{${s}}$ from $${a}$: the obstruction is visible only in the complex plane.`, `したがって $R = \\sqrt{${s}} = ${dec(Math.sqrt(s))}$ です。実数直線上では $${a}$ から距離 $\\sqrt{${s}}$ のところで何も起きません。障害は複素平面でしか見えません。`]],
        };
      }
      if (form === 1) {
        const q = r.pick([2, 4, 5]), m = r.int(1, 4), den = q ** (2 * m) * (q * q + 1);
        return {
          q: [`Let $T_{${2 * m}}$ be the Taylor polynomial of degree ${2 * m} of $\\frac{1}{1+x^2}$. Find the exact error $\\left|\\frac{1}{1+x^2} - T_{${2 * m}}(x)\\right|$ at $x = \\frac{1}{${q}}$.`, `$\\frac{1}{1+x^2}$ の ${2 * m} 次のテイラー多項式を $T_{${2 * m}}$ とします。$x = \\frac{1}{${q}}$ での誤差 $\\left|\\frac{1}{1+x^2} - T_{${2 * m}}(x)\\right|$ を正確に求めてください。`],
          a: { type: 'num', v: 1 / den, show: frac(1, den), rel: 1e-6 },
          hint: ['Sum the geometric series exactly: $\\sum_{k=0}^{m}(-x^2)^k = \\frac{1 - (-x^2)^{m+1}}{1 + x^2}$.', '等比級数の和を正確に求めます：$\\sum_{k=0}^{m}(-x^2)^k = \\frac{1 - (-x^2)^{m+1}}{1 + x^2}$。'],
          sol: [[`$T_{${2 * m}}(x) = \\sum_{k=0}^{${m}}(-x^2)^k = \\frac{1 - (-x^2)^{${m + 1}}}{1 + x^2}$, so the error is $\\frac{x^{${2 * m + 2}}}{1 + x^2}$ exactly.`, `$T_{${2 * m}}(x) = \\sum_{k=0}^{${m}}(-x^2)^k = \\frac{1 - (-x^2)^{${m + 1}}}{1 + x^2}$ なので、誤差は正確に $\\frac{x^{${2 * m + 2}}}{1 + x^2}$ です。`],
            [`At $x = \\frac1{${q}}$: $\\frac{${q}^{-${2 * m + 2}}}{1 + ${q}^{-2}} = \\frac{1}{${q}^{${2 * m}}(${q * q} + 1)} = ${frac(1, den)}$. The same formula shows that the error grows without bound once $|x| > 1$.`, `$x = \\frac1{${q}}$ では $\\frac{${q}^{-${2 * m + 2}}}{1 + ${q}^{-2}} = \\frac{1}{${q}^{${2 * m}}(${q * q} + 1)} = ${frac(1, den)}$ です。同じ式から、$|x| > 1$ では誤差が限りなく大きくなることも分かります。`]],
          set: { fn: 3, n: 2 * m, x: 1 / q, y: 0 },
        };
      }
      const kind = r.int(0, 2);
      const spec = [
        { s: '\\sum_{k \\ge 0} \\frac{(-1)^k x^{2k+1}}{2k+1}', v: 'arctan(x)', how: ['integrate $\\frac{1}{1+t^2} = \\sum (-1)^k t^{2k}$ from $0$ to $x$ term by term', '$\\frac{1}{1+t^2} = \\sum (-1)^k t^{2k}$ を $0$ から $x$ まで項別に積分する'], tex: '\\arctan x', note: ['At $x = 1$ this gives Leibniz\'s series $1 - \\frac13 + \\frac15 - \\cdots = \\frac{\\pi}{4}$, on the very edge of the disc.', '$x = 1$ ではライプニッツの級数 $1 - \\frac13 + \\frac15 - \\cdots = \\frac{\\pi}{4}$ になります。円板のちょうど縁です。'] },
        { s: '\\sum_{k \\ge 1} \\frac{x^k}{k}', v: '-ln(1-x)', how: ['integrate $\\frac{1}{1-t} = \\sum t^k$ from $0$ to $x$ term by term', '$\\frac{1}{1-t} = \\sum t^k$ を $0$ から $x$ まで項別に積分する'], tex: '-\\ln(1-x)', note: ['At $x = -1$ it is minus the alternating harmonic series, and $-\\ln 2$ is its sum.', '$x = -1$ では交代調和級数の符号を変えたものになり、和は $-\\ln 2$ です。'] },
        { s: '\\sum_{k \\ge 1} k x^{k-1}', v: '1/(1-x)^2', how: ['differentiate $\\frac{1}{1-x} = \\sum x^k$ term by term', '$\\frac{1}{1-x} = \\sum x^k$ を項別に微分する'], tex: '\\frac{1}{(1-x)^2}', note: ['Differentiating does not change the radius: it is still $1$.', '微分しても収束半径は変わらず、やはり $1$ です。'] },
      ][kind];
      return {
        q: [`For $|x| < 1$, which function has the power series $\\displaystyle ${spec.s}$?`, `$|x| < 1$ で、べき級数 $\\displaystyle ${spec.s}$ をもつ関数は何ですか。`],
        a: { type: 'expr', v: spec.v, vars: ['x'], dom: { x: [-0.8, 0.8] }, lhs: ['$f(x) =$', '$f(x) =$'] },
        hint: [`Start from a geometric series and ${spec.how[0]}.`, `等比級数から出発し、${spec.how[1]}ことを考えます。`],
        sol: [[`Inside the radius of convergence a power series can be integrated and differentiated term by term. Here we ${spec.how[0]}.`, `収束半径の内側では、べき級数は項別に積分・微分できます。ここでは${spec.how[1]}のです。`],
          [`This gives $f(x) = ${spec.tex}$. ${spec.note[0]}`, `これにより $f(x) = ${spec.tex}$ となります。${spec.note[1]}`]],
      };
    },
  ];
  /* ---------------- seqser-uniform ---------------- */
  Q['seqser-uniform'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [xt, xv] = r.pick([['\\tfrac12', 0.5], ['0.9', 0.9], ['0.99', 0.99], ['1', 1], ['0', 0], ['\\tfrac{3}{4}', 0.75]]), v = xv === 1 ? 1 : 0;
        return {
          q: [`Let $f_n(x) = x^n$ on $[0, 1]$. What is $\\displaystyle\\lim_{n \\to \\infty} f_n(${xt})$?`, `$[0, 1]$ 上で $f_n(x) = x^n$ とします。$\\displaystyle\\lim_{n \\to \\infty} f_n(${xt})$ はいくらですか。`],
          a: { type: 'num', v, tol: 1e-9 },
          hint: ['For $0 \\le x < 1$, $x^n \\to 0$; at $x = 1$ every term is $1$.', '$0 \\le x < 1$ なら $x^n \\to 0$ で、$x = 1$ ではどの項も $1$ です。'],
          sol: [[xv === 1 ? '$f_n(1) = 1^n = 1$ for every $n$, so the limit is $1$.' : `$${xt} < 1$, so $(${xt})^n \\to 0$${xv === 0 ? ' (every term is already $0$)' : ''}.`, xv === 1 ? 'どの $n$ でも $f_n(1) = 1^n = 1$ なので、極限は $1$ です。' : `$${xt} < 1$ なので $(${xt})^n \\to 0$ です${xv === 0 ? '（どの項もはじめから $0$ です）' : ''}。`],
            ['So the pointwise limit is $0$ on $[0, 1)$ and $1$ at $x = 1$: a discontinuous limit of continuous functions, the sign that the convergence is not uniform.', 'したがって各点での極限は $[0, 1)$ で $0$、$x = 1$ で $1$ です。連続関数の極限が不連続になっていて、これが収束が一様でないしるしです。']],
          set: { fam: 0, n: 20 },
        };
      }
      if (form === 1) {
        const m = r.int(1, 7), nn = m * m;
        return {
          q: [`Find $\\displaystyle\\sup_{0 \\le x \\le 1} \\frac{x}{1 + ${nn}x^2}$.`, `$\\displaystyle\\sup_{0 \\le x \\le 1} \\frac{x}{1 + ${nn}x^2}$ を求めてください。`],
          a: { type: 'num', v: 1 / (2 * m), show: frac(1, 2 * m) },
          hint: ['Set the derivative to zero: $\\frac{1 - nx^2}{(1 + nx^2)^2} = 0$.', '導関数を 0 とおきます：$\\frac{1 - nx^2}{(1 + nx^2)^2} = 0$。'],
          sol: [[`The derivative $\\frac{1 - ${nn}x^2}{(1 + ${nn}x^2)^2}$ vanishes at $x = \\frac{1}{${m}}$, where the function changes from increasing to decreasing.`, `導関数 $\\frac{1 - ${nn}x^2}{(1 + ${nn}x^2)^2}$ は $x = \\frac{1}{${m}}$ で 0 になり、そこで関数は増加から減少に変わります。`],
            [`The maximum is $\\frac{1/${m}}{1 + 1} = ${frac(1, 2 * m)}$. In general it is $\\frac{1}{2\\sqrt n} \\to 0$, so these functions converge to $0$ uniformly.`, `最大値は $\\frac{1/${m}}{1 + 1} = ${frac(1, 2 * m)}$ です。一般には $\\frac{1}{2\\sqrt n} \\to 0$ なので、この関数列は $0$ に一様収束します。`]],
          set: { fam: 1, n: nn },
        };
      }
      return {
        q: ['Each sequence below converges to $0$ at every point of $(0, 1)$. Which one converges uniformly on $[0, 1]$?', '次の関数列はどれも $(0, 1)$ の各点で $0$ に収束します。$[0, 1]$ 上で一様収束するのはどれですか。'],
        a: { type: 'choice', opts: [['$\\frac{x}{1 + nx^2}$', '$\\frac{x}{1 + nx^2}$'], ['$x^n$', '$x^n$'], ['$nx(1 - x^2)^n$', '$nx(1 - x^2)^n$'], ['$x^n(1 - x^n)$', '$x^n(1 - x^n)$']], v: 0 },
        hint: ['Compute $\\sup_{[0,1]}|f_n|$ for each and ask whether it tends to $0$.', 'それぞれ $\\sup_{[0,1]}|f_n|$ を求め、それが $0$ に近づくかを調べます。'],
        sol: [['The sup norms are $\\frac{1}{2\\sqrt n}$, $1$ (approached as $x \\to 1$), about $\\sqrt{n/(2e)}$, and $\\frac14$ for every $n$.', 'sup ノルムはそれぞれ $\\frac{1}{2\\sqrt n}$、$1$（$x \\to 1$ で近づく）、およそ $\\sqrt{n/(2e)}$、どの $n$ でも $\\frac14$ です。'],
          ['Only $\\frac{x}{1 + nx^2}$ has a gap that tends to $0$, so it alone converges uniformly. Uniform convergence is exactly $\\sup|f_n - f| \\to 0$.', '差が $0$ に近づくのは $\\frac{x}{1 + nx^2}$ だけなので、一様収束するのはこれだけです。一様収束とは、まさに $\\sup|f_n - f| \\to 0$ のことです。']],
        set: { fam: 1, n: 30 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const eps = r.pick([0.1, 0.2, 0.25, 0.5]), nn = r.int(2, 20), v = eps ** (1 / nn);
        return {
          q: [`For $f_n(x) = x^n$ with $n = ${nn}$ and the tube of half-width $\\varepsilon = ${eps}$ around the limit $0$, the graph leaves the tube at $x = x_\\varepsilon$ and stays outside on $[x_\\varepsilon, 1]$. Find $x_\\varepsilon$.`, `$f_n(x) = x^n$、$n = ${nn}$ と、極限 $0$ のまわりの半幅 $\\varepsilon = ${eps}$ の管について、グラフは $x = x_\\varepsilon$ で管を出て、$[x_\\varepsilon, 1]$ では外にとどまります。$x_\\varepsilon$ を求めてください。`],
          a: { type: 'num', v, tol: 5e-4 },
          hint: ['Solve $x^n = \\varepsilon$.', '$x^n = \\varepsilon$ を解きます。'],
          sol: [[`$x^{${nn}} = ${eps}$ gives $x_\\varepsilon = ${eps}^{1/${nn}} = ${n(v, 4)}$.`, `$x^{${nn}} = ${eps}$ から $x_\\varepsilon = ${eps}^{1/${nn}} = ${n(v, 4)}$ です。`],
            ['As $n$ grows, $x_\\varepsilon = \\varepsilon^{1/n}$ creeps towards $1$ but never reaches it: some piece of the graph always escapes, so the convergence is not uniform.', '$n$ が大きくなると $x_\\varepsilon = \\varepsilon^{1/n}$ は $1$ に近づきますが、決して届きません。グラフのどこかがいつもはみ出すので、収束は一様ではありません。']],
          set: { fam: 0, n: nn, eps },
        };
      }
      if (form === 1) {
        const eps = r.pick([0.08, 0.1, 0.125, 0.2, 0.25]), N = Math.floor(1 / (4 * eps * eps) + 1e-12) + 1, X = 1 / (4 * eps * eps);
        return {
          q: [`For $f_n(x) = \\frac{x}{1 + nx^2}$ on $[0, 1]$, $\\sup|f_n| = \\frac{1}{2\\sqrt n}$. What is the smallest $N$ such that every $f_n$ with $n \\ge N$ lies inside the tube $|y| < ${eps}$?`, `$[0, 1]$ 上の $f_n(x) = \\frac{x}{1 + nx^2}$ では $\\sup|f_n| = \\frac{1}{2\\sqrt n}$ です。$n \\ge N$ のすべての $f_n$ が管 $|y| < ${eps}$ の中に入る最小の $N$ はいくらですか。`],
          a: { type: 'int', v: N },
          hint: ['Solve $\\frac{1}{2\\sqrt n} < \\varepsilon$, that is $n > \\frac{1}{4\\varepsilon^2}$.', '$\\frac{1}{2\\sqrt n} < \\varepsilon$、つまり $n > \\frac{1}{4\\varepsilon^2}$ を解きます。'],
          sol: [[`$\\frac{1}{2\\sqrt n} < ${eps}$ means $n > \\frac{1}{4 \\cdot ${eps}^2} = ${n(X, 4)}$.`, `$\\frac{1}{2\\sqrt n} < ${eps}$ は $n > \\frac{1}{4 \\cdot ${eps}^2} = ${n(X, 4)}$ を意味します。`],
            [`So $N = ${N}$, and one $N$ serves every $x$ at once: that is what makes the convergence uniform.`, `したがって $N = ${N}$ です。一つの $N$ がすべての $x$ に同時に通用すること、それが一様収束です。`]],
          ...(N <= 60 ? { set: { fam: 1, n: N, eps } } : {}),
        };
      }
      const nn = r.int(1, 60);
      return {
        q: [`Compute $\\displaystyle\\int_0^1 ${nn === 1 ? '' : nn}x(1 - x^2)^{${nn}}\\,dx$.`, `$\\displaystyle\\int_0^1 ${nn === 1 ? '' : nn}x(1 - x^2)^{${nn}}\\,dx$ を計算してください。`],
        a: { type: 'num', v: nn / (2 * nn + 2), show: frac(nn, 2 * nn + 2) },
        hint: ['Substitute $u = 1 - x^2$, $du = -2x\\,dx$.', '$u = 1 - x^2$、$du = -2x\\,dx$ と置換します。'],
        sol: [[`With $u = 1 - x^2$: $\\int_0^1 ${nn === 1 ? '' : nn}x(1 - x^2)^{${nn}}dx = \\frac{${nn}}{2}\\int_0^1 u^{${nn}}du = \\frac{${nn}}{2(${nn + 1})}$.`, `$u = 1 - x^2$ とすると $\\int_0^1 ${nn === 1 ? '' : nn}x(1 - x^2)^{${nn}}dx = \\frac{${nn}}{2}\\int_0^1 u^{${nn}}du = \\frac{${nn}}{2(${nn + 1})}$ です。`],
          [`That is $${frac(nn, 2 * nn + 2)}$. As $n \\to \\infty$ it tends to $\\frac12$, although $f_n(x) \\to 0$ at every point.`, `これは $${frac(nn, 2 * nn + 2)}$ です。$n \\to \\infty$ で $\\frac12$ に近づきますが、各点では $f_n(x) \\to 0$ です。`]],
        set: { fam: 2, n: nn },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const b = r.pick([0.5, 0.8, 0.9]), j = r.pick([2, 3]), eps = 10 ** -j;
        let N = 1; while (b ** N >= eps) N++;
        return {
          q: [`On $[0, ${b}]$ the functions $x^n$ converge to $0$ uniformly. What is the smallest $N$ with $\\sup_{[0, ${b}]} x^n < 10^{-${j}}$ for all $n \\ge N$?`, `$[0, ${b}]$ 上では関数 $x^n$ は $0$ に一様収束します。すべての $n \\ge N$ で $\\sup_{[0, ${b}]} x^n < 10^{-${j}}$ となる最小の $N$ はいくらですか。`],
          a: { type: 'int', v: N },
          hint: ['The sup is attained at the right end: it is $b^n$.', 'sup は右端でとられ、$b^n$ です。'],
          sol: [[`$\\sup_{[0, ${b}]} x^n = ${b}^n$, which decreases in $n$; we need $n > \\frac{${j}\\ln 10}{-\\ln ${b}} = ${n((j * Math.LN10) / -Math.log(b), 3)}$.`, `$\\sup_{[0, ${b}]} x^n = ${b}^n$ は $n$ について減少します。$n > \\frac{${j}\\ln 10}{-\\ln ${b}} = ${n((j * Math.LN10) / -Math.log(b), 3)}$ が必要です。`],
            [`So $N = ${N}$. Staying away from $x = 1$ restores uniform convergence; on the whole of $[0, 1]$ no $N$ exists.`, `したがって $N = ${N}$ です。$x = 1$ から離れていれば一様収束が回復します。$[0, 1]$ 全体ではそのような $N$ は存在しません。`]],
        };
      }
      if (form === 1) {
        const c = r.pick([1, 2, 3, 4, 6]);
        return {
          q: [`Let $f_n(x) = ${c === 1 ? '' : c}nx(1 - x^2)^n$ on $[0, 1]$. Find $\\displaystyle\\lim_{n \\to \\infty} \\int_0^1 f_n(x)\\,dx$, and compare it with $\\int_0^1 \\lim_{n} f_n(x)\\,dx$.`, `$[0, 1]$ 上で $f_n(x) = ${c === 1 ? '' : c}nx(1 - x^2)^n$ とします。$\\displaystyle\\lim_{n \\to \\infty} \\int_0^1 f_n(x)\\,dx$ を求め、$\\int_0^1 \\lim_{n} f_n(x)\\,dx$ と比べてください。`],
          a: { type: 'num', v: c / 2, show: frac(c, 2) },
          hint: ['$\\int_0^1 nx(1 - x^2)^n dx = \\frac{n}{2(n+1)}$.', '$\\int_0^1 nx(1 - x^2)^n dx = \\frac{n}{2(n+1)}$ です。'],
          sol: [[`$\\int_0^1 f_n = \\frac{${c}n}{2(n+1)} \\to ${frac(c, 2)}$.`, `$\\int_0^1 f_n = \\frac{${c}n}{2(n+1)} \\to ${frac(c, 2)}$ です。`],
            ['But $f_n(x) \\to 0$ at every $x$ (for $x > 0$, $(1 - x^2)^n$ decays geometrically and beats the factor $n$), so $\\int_0^1 \\lim f_n = 0$. The limit and the integral cannot be swapped because the convergence is not uniform: the bump grows like $\\sqrt n$.', 'しかし各 $x$ で $f_n(x) \\to 0$ です（$x > 0$ では $(1 - x^2)^n$ が等比的に減衰して因子 $n$ に勝ちます）。したがって $\\int_0^1 \\lim f_n = 0$ です。収束が一様でないので極限と積分は入れ替えられません。山は $\\sqrt n$ のように高くなります。']],
          set: { fam: 2, n: 60 },
        };
      }
      if (r.chance(0.5)) {
        return {
          q: ['Where on $[0, 1]$ does $f_n(x) = nx(1 - x^2)^n$ reach its maximum? Give $x_n$ as a function of $n$.', '$[0, 1]$ 上で $f_n(x) = nx(1 - x^2)^n$ が最大になる点はどこですか。$x_n$ を $n$ の関数として答えてください。'],
          a: { type: 'expr', v: '1/sqrt(2n+1)', vars: ['n'], dom: { n: [1, 40] }, lhs: ['$x_n =$', '$x_n =$'] },
          hint: ['Differentiate: $f_n\'(x) = n(1 - x^2)^{n-1}\\bigl(1 - (2n+1)x^2\\bigr)$.', '微分すると $f_n\'(x) = n(1 - x^2)^{n-1}\\bigl(1 - (2n+1)x^2\\bigr)$ です。'],
          sol: [['$f_n\'(x) = n(1 - x^2)^n - 2n^2x^2(1 - x^2)^{n-1} = n(1 - x^2)^{n-1}\\bigl(1 - (2n+1)x^2\\bigr)$, which changes sign from $+$ to $-$ at $x^2 = \\frac{1}{2n+1}$.', '$f_n\'(x) = n(1 - x^2)^n - 2n^2x^2(1 - x^2)^{n-1} = n(1 - x^2)^{n-1}\\bigl(1 - (2n+1)x^2\\bigr)$ で、$x^2 = \\frac{1}{2n+1}$ で符号が $+$ から $-$ に変わります。'],
            ['So $x_n = \\frac{1}{\\sqrt{2n+1}} \\to 0$: the bump moves into the corner while its height grows like $\\sqrt{n/(2e)}$.', 'したがって $x_n = \\frac{1}{\\sqrt{2n+1}} \\to 0$ です。山は隅へ移動しながら、高さは $\\sqrt{n/(2e)}$ のように増えます。']],
          set: { fam: 2, n: 20 },
        };
      }
      return {
        q: ['Find $\\|f_n\\|_\\infty = \\sup_{0 \\le x \\le 1} \\frac{x}{1 + nx^2}$ as a function of $n \\ge 1$.', '$n \\ge 1$ の関数として $\\|f_n\\|_\\infty = \\sup_{0 \\le x \\le 1} \\frac{x}{1 + nx^2}$ を求めてください。'],
        a: { type: 'expr', v: '1/(2*sqrt(n))', vars: ['n'], dom: { n: [1, 40] }, lhs: ['$\\|f_n\\|_\\infty =$', '$\\|f_n\\|_\\infty =$'] },
        hint: ['The derivative $\\frac{1 - nx^2}{(1 + nx^2)^2}$ vanishes at $x = 1/\\sqrt n$, which lies in $[0, 1]$.', '導関数 $\\frac{1 - nx^2}{(1 + nx^2)^2}$ は $x = 1/\\sqrt n$ で 0 になり、これは $[0, 1]$ の中にあります。'],
        sol: [['The maximum is at $x = \\frac{1}{\\sqrt n}$, with value $\\frac{1/\\sqrt n}{1 + 1} = \\frac{1}{2\\sqrt n}$.', '最大は $x = \\frac{1}{\\sqrt n}$ でとられ、値は $\\frac{1/\\sqrt n}{1 + 1} = \\frac{1}{2\\sqrt n}$ です。'],
          ['Since $\\frac{1}{2\\sqrt n} \\to 0$, the convergence to $0$ is uniform, and an $N$ that works for every $x$ is $N = \\lfloor \\frac{1}{4\\varepsilon^2} \\rfloor + 1$.', '$\\frac{1}{2\\sqrt n} \\to 0$ なので $0$ への収束は一様で、すべての $x$ に通用する $N$ は $N = \\lfloor \\frac{1}{4\\varepsilon^2} \\rfloor + 1$ です。']],
        set: { fam: 1, n: 16 },
      };
    },
  ];
})();
