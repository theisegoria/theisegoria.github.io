'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, frac } = P.util;
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  // floor(sqrt(N)) for a non-negative safe integer, exactly
  const isq = (N) => { let s = Math.floor(Math.sqrt(N)); while (s * s > N) s--; while ((s + 1) * (s + 1) <= N) s++; return s; };
  const big = (x) => BigInt(x);
  const isqB = (N) => { if (N < 2n) return N; let x = 1n << big(Math.ceil(N.toString(2).length / 2)); for (;;) { const y = (x + N / x) >> 1n; if (y >= x) return x; x = y; } };
  const MS = [2, 3, 5], TG = { 2: 0, 3: 1, 5: 2 };
  // a fraction a/b near sqrt m, in lowest terms, with b in [b0, b1]
  function nearFrac(r, m, b0, b1) {
    for (;;) {
      const b = r.int(b0, b1), k = isq(m * b * b), a = k + r.int(-1, 2);
      if (a >= 1 && a <= 80 && gcd(a, b) === 1) return [a, b];
    }
  }
  const sideOpts = (m) => [[`In $A$: $a^2 < ${m}b^2$`, `$A$ に入る：$a^2 < ${m}b^2$`], [`In $B$: $a^2 > ${m}b^2$`, `$B$ に入る：$a^2 > ${m}b^2$`]];

  /* ---------------- rn-cuts ---------------- */
  Q['rn-cuts'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.pick(MS), [a, b] = nearFrac(r, m, 2, 12), inA = a * a < m * b * b;
        return {
          q: [`The cut of $\\sqrt{${m}}$ splits the positive rationals into $A = \\{q : q^2 < ${m}\\}$ and $B = \\{q : q^2 > ${m}\\}$. Where does $q = ${frac(a, b)}$ belong?`, `$\\sqrt{${m}}$ の切断は、正の有理数を $A = \\{q : q^2 < ${m}\\}$ と $B = \\{q : q^2 > ${m}\\}$ に分けます。$q = ${frac(a, b)}$ はどちらに入りますか。`],
          a: { type: 'choice', opts: sideOpts(m), v: inA ? 0 : 1, fixed: true },
          hint: ['Compare the integers $a^2$ and $m b^2$; no square roots are needed.', '整数 $a^2$ と $m b^2$ を比べます。平方根は必要ありません。'],
          sol: [[`$a^2 = ${a * a}$ and $${m}b^2 = ${m * b * b}$, so $a^2 ${inA ? '<' : '>'} ${m}b^2$.`, `$a^2 = ${a * a}$、$${m}b^2 = ${m * b * b}$ なので $a^2 ${inA ? '<' : '>'} ${m}b^2$ です。`],
            [`So $q = ${frac(a, b)}$ is in $${inA ? 'A' : 'B'}$: the cut is decided by integer arithmetic alone, which is how Dedekind could define $\\sqrt{${m}}$ before knowing it exists.`, `したがって $q = ${frac(a, b)}$ は $${inA ? 'A' : 'B'}$ に入ります。切断は整数の計算だけで決まります。デデキントが $\\sqrt{${m}}$ の存在を知る前にそれを定義できたのはこのためです。`]],
          set: { tgt: TG[m], a, b },
        };
      }
      if (form === 1) {
        const m = r.pick(MS), [a, b] = nearFrac(r, m, 1, 6), num = m * (a + b), den = a + m * b;
        return {
          q: [`For the cut of $\\sqrt{${m}}$ the map $f(x) = \\frac{${m}(x+1)}{x+${m}}$ moves a rational toward the cut. Compute $f(q)$ for $q = ${frac(a, b)}$.`, `$\\sqrt{${m}}$ の切断では、写像 $f(x) = \\frac{${m}(x+1)}{x+${m}}$ が有理数を切断に近づけます。$q = ${frac(a, b)}$ について $f(q)$ を求めてください。`],
          a: { type: 'num', v: num / den, show: frac(num, den) },
          hint: ['Write $q = a/b$ and multiply the top and bottom by $b$: $f(a/b) = \\frac{m(a+b)}{a+mb}$.', '$q = a/b$ とおき、分子と分母に $b$ を掛けます。$f(a/b) = \\frac{m(a+b)}{a+mb}$ です。'],
          sol: [[`$f\\left(${frac(a, b)}\\right) = \\frac{${m}(${a}+${b})}{${a}+${m}\\cdot${b}} = \\frac{${num}}{${den}} = ${frac(num, den)}$.`, `$f\\left(${frac(a, b)}\\right) = \\frac{${m}(${a}+${b})}{${a}+${m}\\cdot${b}} = \\frac{${num}}{${den}} = ${frac(num, den)}$ です。`],
            [`It lies on the same side of $\\sqrt{${m}}$ as $q$ and closer: $|f(q) - \\sqrt{${m}}| = ${n(Math.abs(num / den - Math.sqrt(m)), 5)}$ against $|q - \\sqrt{${m}}| = ${n(Math.abs(a / b - Math.sqrt(m)), 5)}$.`, `$f(q)$ は $\\sqrt{${m}}$ に対して $q$ と同じ側にあり、より近くにあります。$|f(q) - \\sqrt{${m}}| = ${n(Math.abs(num / den - Math.sqrt(m)), 5)}$、$|q - \\sqrt{${m}}| = ${n(Math.abs(a / b - Math.sqrt(m)), 5)}$ です。`]],
          set: { tgt: TG[m], a, b },
        };
      }
      let a, b; do { b = r.int(2, 12); a = Math.floor((7 * b) / 5) + r.int(-1, 1); } while (gcd(a, b) !== 1 || a < 1);
      const inA = 5 * a < 7 * b;
      return {
        q: [`The rational number $\\tfrac75$ makes the cut $A = \\{q < \\tfrac75\\}$, $B = \\{q \\ge \\tfrac75\\}$. Where does $q = ${frac(a, b)}$ belong?`, `有理数 $\\tfrac75$ は切断 $A = \\{q < \\tfrac75\\}$、$B = \\{q \\ge \\tfrac75\\}$ をつくります。$q = ${frac(a, b)}$ はどちらに入りますか。`],
        a: { type: 'choice', opts: [['In $A$', '$A$ に入る'], ['In $B$', '$B$ に入る']], v: inA ? 0 : 1, fixed: true },
        hint: ['$\\frac ab < \\frac75$ exactly when $5a < 7b$.', '$\\frac ab < \\frac75$ となるのは、ちょうど $5a < 7b$ のときです。'],
        sol: [[`$5a = ${5 * a}$ and $7b = ${7 * b}$, so $5a ${inA ? '<' : '\\ge'} 7b$ and $q$ is in $${inA ? 'A' : 'B'}$.`, `$5a = ${5 * a}$、$7b = ${7 * b}$ なので $5a ${inA ? '<' : '\\ge'} 7b$ で、$q$ は $${inA ? 'A' : 'B'}$ に入ります。`],
          ['For this cut $B$ has a smallest element, $\\tfrac75$ itself; that is what makes it the cut of a rational number.', 'この切断では $B$ に最小元 $\\tfrac75$ そのものがあります。それが有理数の切断であるしるしです。']],
        set: { tgt: 3, a, b },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.pick(MS), b = r.int(3, 30), k = isq(m * b * b), A = k * k < m * b * b ? k : k - 1;
        return {
          q: [`Among fractions with denominator $b = ${b}$, find the largest numerator $a$ with $\\frac{a}{${b}} < \\sqrt{${m}}$.`, `分母 $b = ${b}$ の分数のうち、$\\frac{a}{${b}} < \\sqrt{${m}}$ となる最大の分子 $a$ を求めてください。`],
          a: { type: 'int', v: A },
          hint: [`You need the largest $a$ with $a^2 < ${m}\\cdot${b}^2 = ${m * b * b}$.`, `$a^2 < ${m}\\cdot${b}^2 = ${m * b * b}$ となる最大の $a$ が必要です。`],
          sol: [[`$${m}\\cdot${b}^2 = ${m * b * b}$, and $${A}^2 = ${A * A} < ${m * b * b} < ${A + 1}^2 = ${(A + 1) * (A + 1)}$.`, `$${m}\\cdot${b}^2 = ${m * b * b}$ で、$${A}^2 = ${A * A} < ${m * b * b} < ${A + 1}^2 = ${(A + 1) * (A + 1)}$ です。`],
            [`So $a = ${A}$: $\\frac{${A}}{${b}}$ is the last element of $A$ in this row and $\\frac{${A + 1}}{${b}}$ the first of $B$. Neither equals $\\sqrt{${m}}$, since $${m * b * b}$ is not a perfect square.`, `したがって $a = ${A}$ です。$\\frac{${A}}{${b}}$ がこの行で $A$ の最後の元、$\\frac{${A + 1}}{${b}}$ が $B$ の最初の元です。$${m * b * b}$ は平方数ではないので、どちらも $\\sqrt{${m}}$ に等しくありません。`]],
          set: { tgt: TG[m], a: A, b, D: Math.max(2, b) },
        };
      }
      if (form === 1) {
        const m = r.pick(MS), a0 = r.int(1, 2), k = r.int(2, 3);
        let p = big(a0), q = 1n; for (let i = 0; i < k; i++) { const M = big(m); const np = M * (p + q), nq = p + M * q; const g = (function g(x, y) { while (y) [x, y] = [y, x % y]; return x; })(np, nq); p = np / g; q = nq / g; }
        const P2 = Number(p), Q2 = Number(q);
        return {
          q: [`Start at $q_0 = ${a0}$ and apply $f(x) = \\frac{${m}(x+1)}{x+${m}}$ ${k} times. Give $q_{${k}}$ (an exact fraction or a decimal to 6 places).`, `$q_0 = ${a0}$ から始めて $f(x) = \\frac{${m}(x+1)}{x+${m}}$ を ${k} 回当てはめます。$q_{${k}}$ を求めてください（正確な分数か、小数第 6 位まで）。`],
          a: { type: 'num', v: P2 / Q2, tol: 5e-7, show: frac(P2, Q2) },
          hint: ['Use $f(a/b) = \\frac{m(a+b)}{a+mb}$ on the numerator and denominator, and reduce each time.', '分子と分母に $f(a/b) = \\frac{m(a+b)}{a+mb}$ を使い、毎回約分します。'],
          sol: [[`Each step sends $\\frac ab$ to $\\frac{${m}(a+b)}{a+${m}b}$; after ${k} steps $q_{${k}} = ${frac(P2, Q2)} = ${n(P2 / Q2, 7)}$.`, `各段階で $\\frac ab$ は $\\frac{${m}(a+b)}{a+${m}b}$ に移り、${k} 段階で $q_{${k}} = ${frac(P2, Q2)} = ${n(P2 / Q2, 7)}$ となります。`],
            [`Compare $\\sqrt{${m}} = ${n(Math.sqrt(m), 7)}$: the iterates stay rational and on one side, closing in fast but never arriving.`, `$\\sqrt{${m}} = ${n(Math.sqrt(m), 7)}$ と比べてください。反復はずっと有理数で片側にとどまり、すばやく近づきますが到達はしません。`]],
          set: { tgt: TG[m], a: a0, b: 1 },
        };
      }
      const m = r.pick(MS), [a, b] = nearFrac(r, m, 2, 9), fx = (m * (a + b)) / (a + m * b), s = Math.sqrt(m), ratio = Math.abs(fx - s) / Math.abs(a / b - s);
      return {
        q: [`For $q = ${frac(a, b)}$ and $f(x) = \\frac{${m}(x+1)}{x+${m}}$, by what factor does the distance to $\\sqrt{${m}}$ shrink? Compute $\\frac{|f(q)-\\sqrt{${m}}|}{|q-\\sqrt{${m}}|}$ to 4 decimal places.`, `$q = ${frac(a, b)}$、$f(x) = \\frac{${m}(x+1)}{x+${m}}$ について、$\\sqrt{${m}}$ までの距離は何倍になりますか。$\\frac{|f(q)-\\sqrt{${m}}|}{|q-\\sqrt{${m}}|}$ を小数第 4 位まで求めてください。`],
        a: { type: 'num', v: ratio, tol: 6e-5 },
        hint: ['$f(x) - \\sqrt m = \\frac{\\sqrt m(\\sqrt m - 1)(x - \\sqrt m)}{x + m}$, so the ratio is $\\frac{\\sqrt m(\\sqrt m-1)}{q+m}$.', '$f(x) - \\sqrt m = \\frac{\\sqrt m(\\sqrt m - 1)(x - \\sqrt m)}{x + m}$ なので、比は $\\frac{\\sqrt m(\\sqrt m-1)}{q+m}$ です。'],
        sol: [[`$f(x) - \\sqrt{${m}} = \\frac{\\sqrt{${m}}(\\sqrt{${m}}-1)(x-\\sqrt{${m}})}{x+${m}}$, so the ratio is $\\frac{\\sqrt{${m}}(\\sqrt{${m}}-1)}{q+${m}} = \\frac{${n(s * (s - 1), 5)}}{${n(a / b + m, 5)}}$.`, `$f(x) - \\sqrt{${m}} = \\frac{\\sqrt{${m}}(\\sqrt{${m}}-1)(x-\\sqrt{${m}})}{x+${m}}$ なので、比は $\\frac{\\sqrt{${m}}(\\sqrt{${m}}-1)}{q+${m}} = \\frac{${n(s * (s - 1), 5)}}{${n(a / b + m, 5)}}$ です。`],
          [`That is $${n(ratio, 4)}$; as $q \\to \\sqrt{${m}}$ it tends to $\\frac{\\sqrt{${m}}-1}{\\sqrt{${m}}+1} = ${n((s - 1) / (s + 1), 4)}$, a fixed factor per step.`, `これは $${n(ratio, 4)}$ で、$q \\to \\sqrt{${m}}$ では $\\frac{\\sqrt{${m}}-1}{\\sqrt{${m}}+1} = ${n((s - 1) / (s + 1), 4)}$ に近づきます。1 段階ごとに一定の割合です。`]],
        set: { tgt: TG[m], a, b },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.pick([2, 3, 5, 6, 7]);
        return {
          q: [`Let $f(x) = \\frac{${m}(x+1)}{x+${m}}$. Write $f(x) - x$ as a single fraction in $x$.`, `$f(x) = \\frac{${m}(x+1)}{x+${m}}$ とします。$f(x) - x$ を $x$ の一つの分数で表してください。`],
          a: { type: 'expr', v: `(${m}-x^2)/(x+${m})`, vars: ['x'], dom: { x: [0.1, 3] }, lhs: ['$f(x) - x =$', '$f(x) - x =$'] },
          hint: ['Put both terms over the denominator $x + m$.', '両方の項を分母 $x + m$ にそろえます。'],
          sol: [[`$f(x) - x = \\frac{${m}x + ${m} - x^2 - ${m}x}{x+${m}} = \\frac{${m} - x^2}{x+${m}}$.`, `$f(x) - x = \\frac{${m}x + ${m} - x^2 - ${m}x}{x+${m}} = \\frac{${m} - x^2}{x+${m}}$ です。`],
            [`For $x \\ge 0$ this is positive exactly when $x^2 < ${m}$: $f$ moves every element of $A$ up and every element of $B$ down, so $A$ has no largest element and $B$ no smallest.`, `$x \\ge 0$ ではこれが正になるのはちょうど $x^2 < ${m}$ のときです。$f$ は $A$ のどの元も上へ、$B$ のどの元も下へ動かすので、$A$ に最大元はなく $B$ に最小元もありません。`]],
          ...(m in TG ? { set: { tgt: TG[m] } } : {}),
        };
      }
      if (form === 1) {
        const m = r.pick([2, 3, 5, 7]);
        return {
          q: [`Let $f(x) = \\frac{${m}(x+1)}{x+${m}}$. Express $${m} - f(x)^2$ in terms of $x$.`, `$f(x) = \\frac{${m}(x+1)}{x+${m}}$ とします。$${m} - f(x)^2$ を $x$ で表してください。`],
          a: { type: 'expr', v: `${m * (m - 1)}*(${m}-x^2)/(x+${m})^2`, vars: ['x'], dom: { x: [0.1, 3] }, lhs: [`$${m} - f(x)^2 =$`, `$${m} - f(x)^2 =$`] },
          hint: ['Expand $m(x+m)^2 - m^2(x+1)^2$ and collect the terms.', '$m(x+m)^2 - m^2(x+1)^2$ を展開して整理します。'],
          sol: [[`$${m} - f(x)^2 = \\frac{${m}(x+${m})^2 - ${m * m}(x+1)^2}{(x+${m})^2}$, and the numerator is $${m}\\bigl[(1-${m})x^2 + ${m * m} - ${m}\\bigr] = ${m * (m - 1)}(${m} - x^2)$.`, `$${m} - f(x)^2 = \\frac{${m}(x+${m})^2 - ${m * m}(x+1)^2}{(x+${m})^2}$ で、分子は $${m}\\bigl[(1-${m})x^2 + ${m * m} - ${m}\\bigr] = ${m * (m - 1)}(${m} - x^2)$ です。`],
            [`So $${m} - f(x)^2 = \\frac{${m * (m - 1)}(${m} - x^2)}{(x+${m})^2}$ has the same sign as $${m} - x^2$: $f$ never carries a rational across the cut.`, `したがって $${m} - f(x)^2 = \\frac{${m * (m - 1)}(${m} - x^2)}{(x+${m})^2}$ は $${m} - x^2$ と同じ符号で、$f$ は有理数を切断の向こうへ運びません。`]],
        };
      }
      const k = r.int(3, 9), x0 = r.pick([1, 1.2, 1.3]), d0 = 1.4 - x0; let steps = 0; while (d0 / 2 ** steps >= 10 ** -k) steps++;
      return {
        q: [`For the cut of $\\tfrac75$, the lower set $A$ has no largest element: from $x \\in A$ the midpoint $\\frac12(x + \\tfrac75)$ is a larger element of $A$. Starting at $x_0 = ${x0}$, how many midpoint steps are needed before the distance to $\\tfrac75$ is below $10^{-${k}}$?`, `$\\tfrac75$ の切断では、下の集合 $A$ に最大元はありません。$x \\in A$ から中点 $\\frac12(x + \\tfrac75)$ をとると、もっと大きい $A$ の元になります。$x_0 = ${x0}$ から始めて、$\\tfrac75$ までの距離が $10^{-${k}}$ より小さくなるまでに中点の操作は何回必要ですか。`],
        a: { type: 'int', v: steps },
        hint: ['Each step halves the distance, so after $s$ steps it is $d_0/2^s$.', '1 回ごとに距離は半分になるので、$s$ 回後は $d_0/2^s$ です。'],
        sol: [[`The distance starts at $d_0 = ${n(d0, 4)}$ and after $s$ steps is $${n(d0, 4)}/2^s$.`, `距離は $d_0 = ${n(d0, 4)}$ から始まり、$s$ 回後は $${n(d0, 4)}/2^s$ です。`],
          [`$${n(d0, 4)}/2^{${steps - 1}} = ${n(d0 / 2 ** (steps - 1), 4)} \\ge 10^{-${k}}$ but $${n(d0, 4)}/2^{${steps}} = ${n(d0 / 2 ** steps, 4)} < 10^{-${k}}$, so $${steps}$ steps. Every step lands in $A$ again, never on $\\tfrac75$ itself.`, `$${n(d0, 4)}/2^{${steps - 1}} = ${n(d0 / 2 ** (steps - 1), 4)} \\ge 10^{-${k}}$ ですが $${n(d0, 4)}/2^{${steps}} = ${n(d0 / 2 ** steps, 4)} < 10^{-${k}}$ なので $${steps}$ 回です。どの段階でも $A$ の中に戻り、$\\tfrac75$ そのものには届きません。`]],
        set: { tgt: 3 },
      };
    },
  ];

  /* ---------------- rn-sup ---------------- */
  const yesNo = [['Yes', 'はい'], ['No', 'いいえ']];
  Q['rn-sup'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const c = r.int(1, 5), k = r.int(1, 4);
        return {
          q: [`Find $\\sup S$ for $S = \\left\\{${c} - \\frac{${k}}{n} : n = 1, 2, 3, \\dots\\right\\}$.`, `$S = \\left\\{${c} - \\frac{${k}}{n} : n = 1, 2, 3, \\dots\\right\\}$ について $\\sup S$ を求めてください。`],
          a: { type: 'num', v: c },
          hint: ['The terms increase; what do they approach?', '項は増加します。何に近づきますか。'],
          sol: [[`Every term is below $${c}$, so $${c}$ is an upper bound. For any $\\varepsilon > 0$, the term with $n > ${k}/\\varepsilon$ exceeds $${c} - \\varepsilon$, so nothing smaller is an upper bound.`, `どの項も $${c}$ より小さいので $${c}$ は上界です。どんな $\\varepsilon > 0$ に対しても、$n > ${k}/\\varepsilon$ の項は $${c} - \\varepsilon$ を超えるので、それより小さい数は上界ではありません。`],
            [`So $\\sup S = ${c}$, although no element equals it: $S$ has no maximum.`, `したがって $\\sup S = ${c}$ ですが、それに等しい元はなく、$S$ に最大値はありません。`]],
          ...(c === 1 && k === 1 ? { set: { set: 0, u: 1 } } : {}),
        };
      }
      if (form === 1) {
        const u = r.pick([0.9, 0.99, 0.999, 1, 1.05, 1.2]), yes = u >= 1;
        return {
          q: [`Is $u = ${u}$ an upper bound of $S = \\{1 - \\frac1n : n \\ge 1\\}$?`, `$u = ${u}$ は $S = \\{1 - \\frac1n : n \\ge 1\\}$ の上界ですか。`],
          a: { type: 'choice', opts: yesNo, v: yes ? 0 : 1, fixed: true },
          hint: ['An upper bound must be at least every element. Is there an $n$ with $1 - \\frac1n > u$?', '上界はすべての元以上でなければなりません。$1 - \\frac1n > u$ となる $n$ はありますか。'],
          sol: yes ? [[`Every element satisfies $1 - \\frac1n < 1 \\le ${u}$.`, `どの元も $1 - \\frac1n < 1 \\le ${u}$ を満たします。`], [`So $${u}$ is an upper bound${u > 1 ? ', but not the least one: the least is $1$' : ', and in fact the least one'}.`, `したがって $${u}$ は上界です${u > 1 ? '。ただし最小ではなく、最小上界は $1$ です' : '。しかも最小上界です'}。`]]
            : [[`$1 - \\frac1n > ${u}$ when $n > \\frac{1}{1 - ${u}} = ${n(1 / (1 - u), 3)}$, for example $n = ${Math.floor(1 / (1 - u) + 1e-9) + 1}$.`, `$n > \\frac{1}{1 - ${u}} = ${n(1 / (1 - u), 3)}$ なら $1 - \\frac1n > ${u}$ です。たとえば $n = ${Math.floor(1 / (1 - u) + 1e-9) + 1}$ です。`], [`So $${u}$ is not an upper bound: numbers just below the supremum always have elements above them.`, `したがって $${u}$ は上界ではありません。上限のすぐ下の数の上には、いつも元があります。`]],
          set: { set: 0, u, eps: 0.1 },
        };
      }
      const a = r.int(-5, 3), b = a + r.int(1, 6), open = r.chance(0.5);
      return {
        q: [`Find $\\sup S$ for $S = ${open ? '(' : '['}${a}, ${b}${open ? ')' : ']'}$, and decide for yourself whether it is a maximum.`, `$S = ${open ? '(' : '['}${a}, ${b}${open ? ')' : ']'}$ について $\\sup S$ を求めてください。それが最大値かどうかも考えてください。`],
        a: { type: 'num', v: b },
        hint: ['The supremum of an interval is its right end, whether or not the end is included.', '区間の上限は、端点を含むかどうかにかかわらず右端です。'],
        sol: [[`$${b}$ is an upper bound, and any $u < ${b}$ is exceeded by elements of $S$ close to $${b}$.`, `$${b}$ は上界で、$u < ${b}$ ならどんな $u$ も $${b}$ に近い $S$ の元に超えられます。`],
          [open ? `So $\\sup S = ${b}$, but $${b} \\notin S$: the open interval has no maximum.` : `So $\\sup S = ${b}$, and $${b} \\in S$: here the supremum is the maximum.`, open ? `したがって $\\sup S = ${b}$ ですが、$${b} \\notin S$ なので開区間に最大値はありません。` : `したがって $\\sup S = ${b}$ で、$${b} \\in S$ なので、ここでは上限が最大値です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [p, q] = r.pick([[1, 10], [1, 20], [3, 100], [7, 100], [3, 20], [1, 250], [1, 40], [9, 100]]), N = Math.floor(q / p) + 1, eps = p / q;
        return {
          q: [`For $S = \\{1 - \\frac1n\\}$ and $\\varepsilon = ${n(eps, 3)}$, find the first $n$ with $1 - \\frac1n > 1 - \\varepsilon$, the element that shows $1 - \\varepsilon$ is not an upper bound.`, `$S = \\{1 - \\frac1n\\}$、$\\varepsilon = ${n(eps, 3)}$ について、$1 - \\frac1n > 1 - \\varepsilon$ となる最初の $n$ を求めてください。$1 - \\varepsilon$ が上界でないことを示す元です。`],
          a: { type: 'int', v: N },
          hint: ['The inequality is $\\frac1n < \\varepsilon$; it is strict.', '不等式は $\\frac1n < \\varepsilon$ で、狭義です。'],
          sol: [[`$1 - \\frac1n > 1 - \\varepsilon$ means $\\frac1n < ${n(eps, 3)}$, that is $n > ${n(q / p, 4)}$.`, `$1 - \\frac1n > 1 - \\varepsilon$ は $\\frac1n < ${n(eps, 3)}$、つまり $n > ${n(q / p, 4)}$ を意味します。`],
            [`The first such $n$ is $${N}$. Such an $n$ exists for every $\\varepsilon > 0$, which is what makes $1$ the least upper bound.`, `そのような最初の $n$ は $${N}$ です。どの $\\varepsilon > 0$ に対してもそのような $n$ があることが、$1$ を最小上界にしています。`]],
          set: { set: 0, u: 1, eps },
        };
      }
      if (form === 1) {
        let c; do { c = r.int(2, 40); } while (isq(c) ** 2 === c);
        let bn = 1; for (let k = 2; k <= 12; k++) if (k * (bn * bn + c) > bn * (k * k + c)) bn = k;
        return {
          q: [`Find $\\sup S$ for $S = \\left\\{\\frac{n}{n^2 + ${c}} : n = 1, 2, 3, \\dots\\right\\}$.`, `$S = \\left\\{\\frac{n}{n^2 + ${c}} : n = 1, 2, 3, \\dots\\right\\}$ について $\\sup S$ を求めてください。`],
          a: { type: 'num', v: bn / (bn * bn + c), show: frac(bn, bn * bn + c) },
          hint: [`$\\frac{n}{n^2 + c} = \\frac{1}{n + c/n}$ is largest when $n + \\frac cn$ is smallest, near $n = \\sqrt c$; compare the integers on either side.`, `$\\frac{n}{n^2 + c} = \\frac{1}{n + c/n}$ は $n + \\frac cn$ が最小のとき、つまり $n = \\sqrt c$ 付近で最大です。両側の整数を比べます。`],
          sol: [[`$\\frac{n}{n^2 + ${c}} = \\frac{1}{n + ${c}/n}$, and $n + \\frac{${c}}{n}$ is smallest near $\\sqrt{${c}} = ${n(Math.sqrt(c), 3)}$.`, `$\\frac{n}{n^2 + ${c}} = \\frac{1}{n + ${c}/n}$ で、$n + \\frac{${c}}{n}$ は $\\sqrt{${c}} = ${n(Math.sqrt(c), 3)}$ 付近で最小です。`],
            [`Comparing $n = ${Math.floor(Math.sqrt(c))}$ and $n = ${Math.floor(Math.sqrt(c)) + 1}$, the larger term is at $n = ${bn}$: $\\frac{${bn}}{${bn * bn + c}}$. The terms tend to $0$, so this element is the maximum and $\\sup S = ${frac(bn, bn * bn + c)}$.`, `$n = ${Math.floor(Math.sqrt(c))}$ と $n = ${Math.floor(Math.sqrt(c)) + 1}$ を比べると、大きいのは $n = ${bn}$ の $\\frac{${bn}}{${bn * bn + c}}$ です。項は $0$ に近づくので、この元が最大値で $\\sup S = ${frac(bn, bn * bn + c)}$ です。`]],
        };
      }
      const a = r.int(2, 9), wantSup = r.chance(0.5);
      return {
        q: [`For $S = \\left\\{\\frac{(-1)^n\\,${a}}{n} : n \\ge 1\\right\\}$, find $${wantSup ? '\\sup' : '\\inf'} S$.`, `$S = \\left\\{\\frac{(-1)^n\\,${a}}{n} : n \\ge 1\\right\\}$ について $${wantSup ? '\\sup' : '\\inf'} S$ を求めてください。`],
        a: { type: 'num', v: wantSup ? a / 2 : -a, show: wantSup ? frac(a, 2) : String(-a) },
        hint: ['Positive terms come from even $n$, negative ones from odd $n$; each family shrinks in size.', '正の項は偶数の $n$ から、負の項は奇数の $n$ から来ます。どちらも大きさは減っていきます。'],
        sol: [[`The positive terms are $\\frac{${a}}{2}, \\frac{${a}}{4}, \\dots$, the largest being $\\frac{${a}}{2}$; the negative ones are $-${a}, -\\frac{${a}}{3}, \\dots$, the smallest being $-${a}$.`, `正の項は $\\frac{${a}}{2}, \\frac{${a}}{4}, \\dots$ で最大は $\\frac{${a}}{2}$、負の項は $-${a}, -\\frac{${a}}{3}, \\dots$ で最小は $-${a}$ です。`],
          [`So $${wantSup ? '\\sup' : '\\inf'} S = ${wantSup ? frac(a, 2) : -a}$, attained at $n = ${wantSup ? 2 : 1}$. The terms tend to $0$, which is neither the supremum nor the infimum.`, `したがって $${wantSup ? '\\sup' : '\\inf'} S = ${wantSup ? frac(a, 2) : -a}$ で、$n = ${wantSup ? 2 : 1}$ でとられます。項は $0$ に近づきますが、$0$ は上限でも下限でもありません。`]],
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const m = r.pick([2, 3, 5, 7]), k = r.int(2, 5), c = r.int(1, 9), PR = 30;
        const S = isqB(big(m) * 10n ** big(2 * PR)), E = big(c) * 10n ** big(PR - k);
        let N = 1; for (;; N++) { const j = N - 1, d = isqB(big(m) * 10n ** big(2 * j)); if (S - d * 10n ** big(PR - j) < E) break; }
        const eTeX = c === 1 ? `10^{-${k}}` : `${c} \\times 10^{-${k}}`;
        return {
          q: [`Let $d_n$ be $\\sqrt{${m}}$ cut off after $n - 1$ decimal places ($d_1 = ${isq(m)}$, $d_2 = ${n(isq(100 * m) / 10, 1)}$, ...). The set $\\{d_n\\}$ has supremum $\\sqrt{${m}}$. For $\\varepsilon = ${eTeX}$, find the first $n$ with $d_n > \\sqrt{${m}} - \\varepsilon$.`, `$d_n$ を、$\\sqrt{${m}}$ を小数第 $n - 1$ 位で切り捨てた数とします（$d_1 = ${isq(m)}$、$d_2 = ${n(isq(100 * m) / 10, 1)}$、…）。集合 $\\{d_n\\}$ の上限は $\\sqrt{${m}}$ です。$\\varepsilon = ${eTeX}$ について、$d_n > \\sqrt{${m}} - \\varepsilon$ となる最初の $n$ を求めてください。`],
          a: { type: 'int', v: N },
          hint: [`Write out the decimals: $\\sqrt{${m}} = ${n(Math.sqrt(m), 8)}\\ldots$, and look at the gap $\\sqrt{${m}} - d_n$.`, `小数を書き出します。$\\sqrt{${m}} = ${n(Math.sqrt(m), 8)}\\ldots$ として、差 $\\sqrt{${m}} - d_n$ を見ます。`],
          sol: [[`The gap $\\sqrt{${m}} - d_n$ is the tail of the decimal expansion after $n - 1$ places, below $10^{-(n-1)}$.`, `差 $\\sqrt{${m}} - d_n$ は小数展開の第 $n - 1$ 位より後の部分で、$10^{-(n-1)}$ より小さい値です。`],
            [`Checking the digits, the gap first drops below $${eTeX}$ at $n = ${N}$, where $d_{${N}} = ${n(isq(m * 100 ** (N - 1)) / 10 ** (N - 1), N - 1)}$. Every $\\varepsilon$ has such an $n$, yet no $d_n$ equals $\\sqrt{${m}}$: the supremum exists in $\\mathbb R$ only.`, `数字を調べると、差が初めて $${eTeX}$ より小さくなるのは $n = ${N}$ で、$d_{${N}} = ${n(isq(m * 100 ** (N - 1)) / 10 ** (N - 1), N - 1)}$ です。どの $\\varepsilon$ にもこのような $n$ がありますが、$\\sqrt{${m}}$ に等しい $d_n$ はありません。上限は $\\mathbb R$ にしか存在しません。`]],
          ...(m === 2 ? { set: { set: 3, field: 0, u: 1.415, eps: 0.01 } } : {}),
        };
      }
      if (form === 1) {
        const which = r.int(0, 1), d = r.int(2, 40) / 100, u = Number((1 + d).toFixed(2));
        const S = which ? ['$\\{\\sin n : n \\ge 1\\}$', '$\\{\\sin n : n \\ge 1\\}$'] : ['$\\{1 - \\frac1n : n \\ge 1\\}$', '$\\{1 - \\frac1n : n \\ge 1\\}$'];
        return {
          q: [`$u = ${u}$ is an upper bound of $S = $ ${S[0]}. What is the largest $\\varepsilon$ for which no element of $S$ lies in $(u - \\varepsilon, u]$?`, `$u = ${u}$ は $S = $ ${S[1]} の上界です。$(u - \\varepsilon, u]$ に $S$ の元が一つもないような最大の $\\varepsilon$ はいくらですか。`],
          a: { type: 'num', v: d, tol: 1e-6 },
          hint: ['The band is empty exactly when $u - \\varepsilon$ is still an upper bound, that is when $u - \\varepsilon \\ge \\sup S$.', '帯が空になるのは、ちょうど $u - \\varepsilon$ もまだ上界であるとき、つまり $u - \\varepsilon \\ge \\sup S$ のときです。'],
          sol: [[`$\\sup S = 1$ (${which ? '$\\sin n$ comes arbitrarily close to $1$ without reaching it' : 'the terms increase to $1$'}). The band $(u - \\varepsilon, u]$ misses $S$ exactly when $u - \\varepsilon \\ge 1$.`, `$\\sup S = 1$ です（${which ? '$\\sin n$ は 1 に到達せず、いくらでも近づきます' : '項は 1 へ増加します'}）。帯 $(u - \\varepsilon, u]$ が $S$ と交わらないのは、ちょうど $u - \\varepsilon \\ge 1$ のときです。`],
            [`So the largest such $\\varepsilon$ is $u - 1 = ${n(d, 2)}$. For any larger $\\varepsilon$ the band contains elements. Because the band is empty for the smaller ones, $u$ fails the second test: it is an upper bound, but not the least.`, `したがってそのような最大の $\\varepsilon$ は $u - 1 = ${n(d, 2)}$ です。それより大きい $\\varepsilon$ では帯に元が入ります。小さい $\\varepsilon$ では帯が空なので $u$ は第二の判定で不合格になり、上界ではあっても最小ではありません。`]],
          set: { set: which ? 2 : 0, u, eps: d },
        };
      }
      if (form === 2) {
        const a = r.int(1, 5);
        return {
          q: [`For each real $t$, let $g(t) = \\sup\\{tx - ${a === 1 ? '' : a}x^2 : x \\in \\mathbb R\\}$. Find $g(t)$ as a formula in $t$.`, `各実数 $t$ について $g(t) = \\sup\\{tx - ${a === 1 ? '' : a}x^2 : x \\in \\mathbb R\\}$ とします。$g(t)$ を $t$ の式で求めてください。`],
          a: { type: 'expr', v: `t^2/${4 * a}`, vars: ['t'], lhs: ['$g(t) =$', '$g(t) =$'] },
          hint: ['Complete the square in $x$.', '$x$ について平方完成します。'],
          sol: [[`$tx - ${a === 1 ? '' : a}x^2 = \\frac{t^2}{${4 * a}} - ${a === 1 ? '' : a}\\left(x - \\frac{t}{${2 * a}}\\right)^2 \\le \\frac{t^2}{${4 * a}}$, with equality at $x = \\frac{t}{${2 * a}}$.`, `$tx - ${a === 1 ? '' : a}x^2 = \\frac{t^2}{${4 * a}} - ${a === 1 ? '' : a}\\left(x - \\frac{t}{${2 * a}}\\right)^2 \\le \\frac{t^2}{${4 * a}}$ で、等号は $x = \\frac{t}{${2 * a}}$ で成り立ちます。`],
            [`So $g(t) = \\frac{t^2}{${4 * a}}$, a supremum that is attained, hence a maximum. Taking suprema of families like this is how convex duality builds new functions.`, `したがって $g(t) = \\frac{t^2}{${4 * a}}$ で、これはとられる上限、つまり最大値です。このような族の上限をとることで、凸双対性は新しい関数をつくります。`]],
        };
      }
      const m = r.pick([2, 3, 5]), sq = r.pick([4, 9]), s = Math.sqrt(sq);
      return {
        q: [`Which of these sets of rationals has no least upper bound in $\\mathbb Q$?`, `次の有理数の集合のうち、$\\mathbb Q$ に最小上界をもたないものはどれですか。`],
        a: { type: 'choice', opts: [[`$\\{q \\in \\mathbb Q : q^2 < ${m}\\}$`, `$\\{q \\in \\mathbb Q : q^2 < ${m}\\}$`], [`$\\{q \\in \\mathbb Q : q^2 < ${sq}\\}$`, `$\\{q \\in \\mathbb Q : q^2 < ${sq}\\}$`], ['$\\{1 - \\frac1n : n \\ge 1\\}$', '$\\{1 - \\frac1n : n \\ge 1\\}$'], [`$\\{q \\in \\mathbb Q : q < \\tfrac{${m}}{3}\\}$`, `$\\{q \\in \\mathbb Q : q < \\tfrac{${m}}{3}\\}$`]], v: 0 },
        hint: ['In $\\mathbb R$ every one of them has a supremum. Is that supremum rational?', '$\\mathbb R$ ではどれも上限をもちます。その上限は有理数ですか。'],
        sol: [[`The suprema in $\\mathbb R$ are $\\sqrt{${m}}$, $${s}$, $1$ and $\\tfrac{${m}}{3}$. A supremum in $\\mathbb Q$ exists exactly when the real one is rational.`, `$\\mathbb R$ での上限は $\\sqrt{${m}}$、$${s}$、$1$、$\\tfrac{${m}}{3}$ です。$\\mathbb Q$ に上限があるのは、ちょうど実数の上限が有理数のときです。`],
          [`Only $\\sqrt{${m}}$ is irrational, so $\\{q : q^2 < ${m}\\}$ is bounded above in $\\mathbb Q$ but has no least rational upper bound.`, `無理数なのは $\\sqrt{${m}}$ だけなので、$\\{q : q^2 < ${m}\\}$ は $\\mathbb Q$ で上に有界ですが、有理数の最小上界をもちません。`]],
        ...(m === 2 ? { set: { set: 3, field: 1 } } : {}),
      };
    },
  ];

  /* ---------------- rn-nested ---------------- */
  const NONSQ = [2, 3, 5, 6, 7, 8, 10, 11, 12];
  // k bisection steps for sqrt m from [r, r + 1], keeping a^2 <= m < b^2; endpoints as [numerator, 2^k]
  function bisect(m, k) {
    const r0 = isq(m); let pa = r0, pb = r0 + 1, den = 1; const rows = [[pa / den, pb / den]];
    for (let i = 0; i < k; i++) { const mid = pa + pb; pa *= 2; pb *= 2; den *= 2; if (mid * mid <= m * den * den) pa = mid; else pb = mid; rows.push([pa / den, pb / den]); }
    return rows;
  }
  Q['rn-nested'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.pick(NONSQ), k = r.int(2, 10), r0 = isq(m);
        return {
          q: [`Bisection for $\\sqrt{${m}}$ starts from $I_0 = [${r0}, ${r0 + 1}]$ and halves the interval at each step. What is the length of $I_{${k}}$?`, `$\\sqrt{${m}}$ の二分法は $I_0 = [${r0}, ${r0 + 1}]$ から始まり、各段階で区間を半分にします。$I_{${k}}$ の長さはいくらですか。`],
          a: { type: 'num', v: 2 ** -k, show: `\\tfrac{1}{${2 ** k}}` },
          hint: ['Each step halves the length, whichever half is kept.', 'どちらの半分を残しても、各段階で長さは半分になります。'],
          sol: [[`$|I_0| = 1$ and $|I_{j+1}| = \\tfrac12|I_j|$, so $|I_{${k}}| = 2^{-${k}}$.`, `$|I_0| = 1$ かつ $|I_{j+1}| = \\tfrac12|I_j|$ なので $|I_{${k}}| = 2^{-${k}}$ です。`],
            [`That is $\\tfrac{1}{${2 ** k}} = ${n(2 ** -k, 6)}$. The lengths tend to $0$, so the intervals can share at most one point.`, `これは $\\tfrac{1}{${2 ** k}} = ${n(2 ** -k, 6)}$ です。長さは $0$ に近づくので、区間が共有できる点は高々一つです。`]],
          set: { fam: 0, m, K: k },
        };
      }
      if (form === 1) {
        const m = r.pick(NONSQ), k = r.int(1, 4), a = isq(m * 100 ** k) / 10 ** k;
        return {
          q: [`The decimal intervals for $\\sqrt{${m}}$ are $I_k = [d_k, d_k + 10^{-k}]$, where $d_k$ is $\\sqrt{${m}}$ cut off after $k$ decimal places. Give the left end $d_{${k}}$ of $I_{${k}}$.`, `$\\sqrt{${m}}$ の小数の区間は $I_k = [d_k, d_k + 10^{-k}]$ で、$d_k$ は $\\sqrt{${m}}$ を小数第 $k$ 位で切り捨てた数です。$I_{${k}}$ の左端 $d_{${k}}$ を求めてください。`],
          a: { type: 'num', v: a, tol: 10 ** -(k + 2), show: n(a, k) },
          hint: [`$d_k$ is the largest multiple of $10^{-k}$ whose square is at most $${m}$.`, `$d_k$ は、2 乗が $${m}$ 以下となる $10^{-k}$ の倍数のうち最大のものです。`],
          sol: [[`$${n(a, k)}^2 = ${n(a * a, 2 * k)} \\le ${m}$ while $${n(a + 10 ** -k, k)}^2 = ${n((a + 10 ** -k) ** 2, 2 * k)} > ${m}$.`, `$${n(a, k)}^2 = ${n(a * a, 2 * k)} \\le ${m}$ ですが $${n(a + 10 ** -k, k)}^2 = ${n((a + 10 ** -k) ** 2, 2 * k)} > ${m}$ です。`],
            [`So $d_{${k}} = ${n(a, k)}$ and $I_{${k}} = [${n(a, k)}, ${n(a + 10 ** -k, k)}]$. Each further digit picks one tenth of the current interval.`, `したがって $d_{${k}} = ${n(a, k)}$、$I_{${k}} = [${n(a, k)}, ${n(a + 10 ** -k, k)}]$ です。次の桁は、いまの区間の 10 分の 1 を選びます。`]],
          set: { fam: 1, m, K: k },
        };
      }
      const kind = r.int(0, 2);
      const fam = [['$I_k = [0, \\frac1k]$', '$I_k = [0, \\frac1k]$'], ['$I_k = (0, \\frac1k)$', '$I_k = (0, \\frac1k)$'], ['$I_k = [1 - \\frac1k, 1 + \\frac1k]$', '$I_k = [1 - \\frac1k, 1 + \\frac1k]$']][kind];
      const why = [
        ['$0$ lies in every $[0, \\frac1k]$, and any $x > 0$ leaves once $\\frac1k < x$.', '$0$ はどの $[0, \\frac1k]$ にも入り、$x > 0$ は $\\frac1k < x$ となれば外れます。'],
        ['$0$ is in none of them, and any $x > 0$ leaves once $\\frac1k \\le x$: the intersection is empty although the intervals are nested.', '$0$ はどれにも入らず、$x > 0$ は $\\frac1k \\le x$ となれば外れます。入れ子なのに共通部分は空です。'],
        ['$1$ lies in every interval, and any $x \\ne 1$ leaves once $\\frac1k < |x - 1|$.', '$1$ はどの区間にも入り、$x \\ne 1$ は $\\frac1k < |x - 1|$ となれば外れます。'],
      ][kind];
      return {
        q: [`What is $\\bigcap_{k \\ge 1} I_k$ in $\\mathbb R$ for ${fam[0]}?`, `${fam[1]} について、$\\mathbb R$ での $\\bigcap_{k \\ge 1} I_k$ は何ですか。`],
        a: { type: 'choice', opts: [['$\\{0\\}$', '$\\{0\\}$'], ['$\\{1\\}$', '$\\{1\\}$'], ['the empty set', '空集合'], ['infinitely many points', '無限に多くの点']], v: [0, 2, 1][kind], fixed: true },
        hint: ['Which points stay in every interval? Lengths tend to $0$, so at most one can.', 'どの点がすべての区間にとどまりますか。長さが $0$ に近づくので、とどまれるのは高々一点です。'],
        sol: [why, [kind === 1 ? 'Completeness guarantees a common point only for closed bounded intervals; open ones can shrink onto a missing endpoint.' : 'Closed bounded nested intervals with lengths tending to $0$ meet in exactly one point of $\\mathbb R$.', kind === 1 ? '完備性が共通点を保証するのは有界な閉区間だけです。開区間は、含まれない端点へ縮んでいけます。' : '長さが $0$ に近づく有界な閉区間の入れ子は、$\\mathbb R$ のちょうど一点で交わります。']],
        ...(kind === 1 ? { set: { fam: 3 } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.pick(NONSQ), k = r.int(2, 4), rows = bisect(m, k), [a, b] = rows[k];
        const steps = rows.slice(1).map(([x, y], i) => { const [pa, pb] = rows[i], mid = (pa + pb) / 2; return [`$m_${i} = ${n(mid, 6)}$, $m_${i}^2 = ${n(mid * mid, 6)} ${mid * mid <= m ? '\\le' : '>'} ${m}$, keep $[${n(x, 6)}, ${n(y, 6)}]$`, `$m_${i} = ${n(mid, 6)}$、$m_${i}^2 = ${n(mid * mid, 6)} ${mid * mid <= m ? '\\le' : '>'} ${m}$ なので $[${n(x, 6)}, ${n(y, 6)}]$ を残す`]; });
        return {
          q: [`Run ${k} steps of bisection for $\\sqrt{${m}}$ from $I_0 = [${rows[0][0]}, ${rows[0][1]}]$: at each step test the midpoint $c$ and keep the left half if $c^2 > ${m}$, the right half otherwise. Give $I_{${k}} = [a, b]$.`, `$I_0 = [${rows[0][0]}, ${rows[0][1]}]$ から $\\sqrt{${m}}$ の二分法を ${k} 段階行ってください。各段階で中点 $c$ を調べ、$c^2 > ${m}$ なら左半分を、そうでなければ右半分を残します。$I_{${k}} = [a, b]$ を求めてください。`],
          a: { type: 'tuple', v: [a, b], labels: ['$a$', '$b$'], tol: 1e-9 },
          hint: ['Keep the invariant $a^2 \\le m < b^2$: the root stays inside.', '不変条件 $a^2 \\le m < b^2$ を保ちます。根はずっと内側にあります。'],
          sol: [[steps.map((s) => s[0]).join('; ') + '.', steps.map((s) => s[1]).join('、') + '。'],
            [`So $I_{${k}} = [${n(a, 6)}, ${n(b, 6)}]$, of length $2^{-${k}}$, and it contains $\\sqrt{${m}} = ${n(Math.sqrt(m), 6)}$.`, `したがって $I_{${k}} = [${n(a, 6)}, ${n(b, 6)}]$ で、長さは $2^{-${k}}$、$\\sqrt{${m}} = ${n(Math.sqrt(m), 6)}$ を含みます。`]],
          set: { fam: 0, m, K: k },
        };
      }
      if (form === 1) {
        const j = r.int(2, 8); let k = 0; while (2 ** -k >= 10 ** -j) k++;
        return {
          q: [`Bisection starts from an interval of length $1$. After how many steps is the length first below $10^{-${j}}$?`, `二分法は長さ $1$ の区間から始まります。何段階で長さが初めて $10^{-${j}}$ より小さくなりますか。`],
          a: { type: 'int', v: k },
          hint: ['You need $2^{-k} < 10^{-j}$, that is $k > j\\log_2 10 \\approx 3.32\\,j$.', '$2^{-k} < 10^{-j}$、つまり $k > j\\log_2 10 \\approx 3.32\\,j$ が必要です。'],
          sol: [[`$2^{-k} < 10^{-${j}}$ means $k > ${j}\\log_2 10 = ${n(j * Math.log2(10), 3)}$.`, `$2^{-k} < 10^{-${j}}$ は $k > ${j}\\log_2 10 = ${n(j * Math.log2(10), 3)}$ を意味します。`],
            [`So $k = ${k}$: each decimal digit costs about $3.3$ halvings, and the intervals never stop shrinking toward one point.`, `したがって $k = ${k}$ です。小数 1 桁につき約 $3.3$ 回の半分化が必要で、区間は一点に向かって縮み続けます。`]],
          set: { fam: 0, K: k, j: Math.min(8, j) },
        };
      }
      const k = r.int(1, 3), N = 2 ** k, right = r.chance(0.5), num = (N + 1) ** (N + (right ? 1 : 0)), den = N ** (N + (right ? 1 : 0));
      return {
        q: [`The intervals $I_k = \\left[\\left(1 + \\frac1n\\right)^n, \\left(1 + \\frac1n\\right)^{n+1}\\right]$ with $n = 2^k$ close in on $e$. Give the ${right ? 'right' : 'left'} end of $I_{${k}}$ to 5 decimal places.`, `$n = 2^k$ とした区間 $I_k = \\left[\\left(1 + \\frac1n\\right)^n, \\left(1 + \\frac1n\\right)^{n+1}\\right]$ は $e$ に迫ります。$I_{${k}}$ の${right ? '右' : '左'}端を小数第 5 位まで求めてください。`],
        a: { type: 'num', v: num / den, tol: 6e-6 },
        hint: [`Here $n = ${N}$, so the end is $\\left(\\frac{${N + 1}}{${N}}\\right)^{${N + (right ? 1 : 0)}}$.`, `ここでは $n = ${N}$ なので、端点は $\\left(\\frac{${N + 1}}{${N}}\\right)^{${N + (right ? 1 : 0)}}$ です。`],
        sol: [[`$\\left(\\frac{${N + 1}}{${N}}\\right)^{${N + (right ? 1 : 0)}} = \\frac{${num}}{${den}} = ${n(num / den, 5)}$.`, `$\\left(\\frac{${N + 1}}{${N}}\\right)^{${N + (right ? 1 : 0)}} = \\frac{${num}}{${den}} = ${n(num / den, 5)}$ です。`],
          [`Compare $e = 2.71828$: the ${right ? 'right ends decrease' : 'left ends increase'} toward it, and every interval contains it.`, `$e = 2.71828$ と比べてください。${right ? '右端は減少しながら' : '左端は増加しながら'} $e$ に近づき、どの区間も $e$ を含みます。`]],
        set: { fam: 2, K: k },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const j = r.int(2, 16) / 2; let N = 0; while (2 ** -N > 10 ** -j) N++;
        const eT = Number.isInteger(j) ? `10^{-${j}}` : `10^{-${j}}`;
        return {
          q: [`The right ends $c_k = 2^{-k}$ of the open intervals $(0, 2^{-k})$ form a Cauchy sequence. For $\\varepsilon = ${eT}$, find the smallest $N$ with $|c_j - c_k| \\le \\varepsilon$ for all $j, k \\ge N$.`, `開区間 $(0, 2^{-k})$ の右端 $c_k = 2^{-k}$ はコーシー列です。$\\varepsilon = ${eT}$ について、すべての $j, k \\ge N$ で $|c_j - c_k| \\le \\varepsilon$ となる最小の $N$ を求めてください。`],
          a: { type: 'int', v: N },
          hint: ['For $j, k \\ge N$ the differences come as close as you like to $2^{-N}$ but stay below it.', '$j, k \\ge N$ では差はいくらでも $2^{-N}$ に近づきますが、それより小さいままです。'],
          sol: [[`$\\sup_{j, k \\ge N}|2^{-j} - 2^{-k}| = 2^{-N}$, not attained, so the condition is $2^{-N} \\le ${eT}$, that is $N \\ge ${n(j * Math.log2(10), 3)}$.`, `$\\sup_{j, k \\ge N}|2^{-j} - 2^{-k}| = 2^{-N}$ でこれはとられないので、条件は $2^{-N} \\le ${eT}$、つまり $N \\ge ${n(j * Math.log2(10), 3)}$ です。`],
            [`So $N = ${N}$. The sequence is Cauchy and converges to $0$ in $\\mathbb R$, but $0$ is in none of the intervals: the open intervals have empty intersection.`, `したがって $N = ${N}$ です。この列はコーシー列で $\\mathbb R$ では $0$ に収束しますが、$0$ はどの区間にも入らず、開区間の共通部分は空です。`]],
          set: { fam: 3, j, K: Math.min(30, Math.max(N + 2, 6)) },
        };
      }
      if (form === 1) {
        return {
          q: ['For $I_n = \\left[\\left(1 + \\frac1n\\right)^n, \\left(1 + \\frac1n\\right)^{n+1}\\right]$, write the length $|I_n|$ as a formula in $n$.', '$I_n = \\left[\\left(1 + \\frac1n\\right)^n, \\left(1 + \\frac1n\\right)^{n+1}\\right]$ について、長さ $|I_n|$ を $n$ の式で表してください。'],
          a: { type: 'expr', v: '(1+1/n)^n/n', vars: ['n'], dom: { n: [1, 20] }, lhs: ['$|I_n| =$', '$|I_n| =$'] },
          hint: ['Factor out $\\left(1 + \\frac1n\\right)^n$.', '$\\left(1 + \\frac1n\\right)^n$ でくくります。'],
          sol: [['$\\left(1 + \\frac1n\\right)^{n+1} - \\left(1 + \\frac1n\\right)^n = \\left(1 + \\frac1n\\right)^n\\left(1 + \\frac1n - 1\\right) = \\frac1n\\left(1 + \\frac1n\\right)^n$.', '$\\left(1 + \\frac1n\\right)^{n+1} - \\left(1 + \\frac1n\\right)^n = \\left(1 + \\frac1n\\right)^n\\left(1 + \\frac1n - 1\\right) = \\frac1n\\left(1 + \\frac1n\\right)^n$ です。'],
            ['The length is below $\\frac en$ and tends to $0$, so the nested intervals pin down exactly one real number, $e$.', '長さは $\\frac en$ より小さく $0$ に近づくので、入れ子の区間はちょうど一つの実数 $e$ を決めます。']],
          set: { fam: 2 },
        };
      }
      if (form === 2) {
        const d = r.int(2, 7); let k = 0; while (2 ** -k >= 5 * 10 ** -(d + 1)) k++;
        return {
          q: [`Bisection on $[1, 2]$ gives left ends $a_k$ with $0 \\le \\sqrt2 - a_k < 2^{-k}$. Using only this bound, how many steps guarantee $|\\sqrt2 - a_k| < 5 \\times 10^{-${d + 1}}$?`, `$[1, 2]$ での二分法の左端 $a_k$ は $0 \\le \\sqrt2 - a_k < 2^{-k}$ を満たします。この評価だけを使うと、何段階で $|\\sqrt2 - a_k| < 5 \\times 10^{-${d + 1}}$ が保証されますか。`],
          a: { type: 'int', v: k },
          hint: ['Find the smallest $k$ with $2^{-k} \\le 5 \\times 10^{-(d+1)}$.', '$2^{-k} \\le 5 \\times 10^{-(d+1)}$ となる最小の $k$ を求めます。'],
          sol: [[`$2^{-${k - 1}} = ${n(2 ** -(k - 1), 4)}$ is not small enough, while $2^{-${k}} = ${n(2 ** -k, 4)} < 5 \\times 10^{-${d + 1}} = ${n(5 * 10 ** -(d + 1), 4)}$.`, `$2^{-${k - 1}} = ${n(2 ** -(k - 1), 4)}$ では足りず、$2^{-${k}} = ${n(2 ** -k, 4)} < 5 \\times 10^{-${d + 1}} = ${n(5 * 10 ** -(d + 1), 4)}$ です。`],
            [`So ${k} steps. The bound is a guarantee: the actual error may be smaller sooner, but only the bound is known without already knowing $\\sqrt2$.`, `したがって ${k} 段階です。これは保証であり、実際の誤差はもっと早く小さくなることもありますが、$\\sqrt2$ をすでに知っていなければ使えるのはこの評価だけです。`]],
          set: { fam: 0, m: 2, K: k },
        };
      }
      return {
        q: ['Which of these statements is true in $\\mathbb Q$ as well as in $\\mathbb R$?', '次のうち、$\\mathbb R$ だけでなく $\\mathbb Q$ でも正しいのはどれですか。'],
        a: { type: 'choice', opts: [['Every convergent sequence is a Cauchy sequence.', '収束する列はすべてコーシー列である。'], ['Every Cauchy sequence converges.', 'コーシー列はすべて収束する。'], ['Every non-empty set that is bounded above has a least upper bound.', '上に有界な空でない集合はすべて最小上界をもつ。'], ['Nested closed bounded intervals always have a common point.', '有界な閉区間の入れ子は必ず共通点をもつ。']], v: 0 },
        hint: ['Three of the four are forms of completeness; one follows from the triangle inequality alone.', '四つのうち三つは完備性の言い換えで、一つは三角不等式だけから従います。'],
        sol: [['If $a_n \\to L$ then $|a_j - a_k| \\le |a_j - L| + |L - a_k|$, so convergent sequences are Cauchy in any ordered field.', '$a_n \\to L$ なら $|a_j - a_k| \\le |a_j - L| + |L - a_k|$ なので、どんな順序体でも収束列はコーシー列です。'],
          ['The other three fail in $\\mathbb Q$, all for the same reason: the decimals or bisection intervals of $\\sqrt2$ give a Cauchy sequence, a bounded set and nested intervals with nothing rational at the end. They are equivalent forms of the completeness axiom of $\\mathbb R$.', '残りの三つは $\\mathbb Q$ では成り立たず、理由はどれも同じです。$\\sqrt2$ の小数や二分法の区間は、行き着く先に有理数がないコーシー列、有界集合、区間の入れ子を与えます。これらは $\\mathbb R$ の完備性公理の同値な言い換えです。']],
        set: { fam: 0, m: 2, field: 1 },
      };
    },
  ];
})();
