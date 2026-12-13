'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, frac } = P.util;
  const t = String.raw;
  const d4 = (x) => n(x, 4);
  const fact = (k) => { let r = 1; for (let j = 2; j <= k; j++) r *= j; return r; };
  const sgn = (x) => (x < 0 ? t`- ${-x}` : t`+ ${x}`);
  const cf = (c) => (c === 1 ? '' : c === -1 ? '-' : String(c));
  const r1 = (x) => Math.round(x * 10) / 10;
  // the quartic of the first experiment and its derivative
  const qf = (x) => x ** 4 / 4 - x * x + 0.3 * x, qd = (x) => x ** 3 - 2 * x + 0.3;
  function rootsIn(g, a, b, N = 2000) {
    const out = []; let u = a + (b - a) / N, gu = g(u);
    for (let i = 2; i < N; i++) {
      const w = a + ((b - a) * i) / N, gw = g(w);
      if (gu === 0) out.push(u);
      else if (gu * gw < 0) { let p = u, q = w, gp = gu; for (let k = 0; k < 60; k++) { const m = (p + q) / 2, gm = g(m); if (gm * gp <= 0) q = m; else { p = m; gp = gm; } } out.push((p + q) / 2); }
      u = w; gu = gw;
    }
    return out;
  }

  /* ---------------- mvt-rolle ---------------- */
  Q['mvt-rolle'] = [
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const p = r.nz(-4, 4), q0 = r.int(-6, 6), a = r.int(-5, 3), b = a + r.int(1, 6);
        return {
          q: [t`For $f(x) = ${cf(p)}x^2 ${sgn(q0)}x$ on $[${a}, ${b}]$, find the point $c$ given by the mean value theorem.`, t`$[${a}, ${b}]$ 上の $f(x) = ${cf(p)}x^2 ${sgn(q0)}x$ について、平均値の定理が与える点 $c$ を求めてください。`],
          a: { type: 'num', v: (a + b) / 2 },
          hint: ['For a quadratic, $f\'$ is linear, so solve $f\'(c) = m$ directly.', '二次関数では $f\'$ が一次式なので、$f\'(c) = m$ を直接解きます。'],
          sol: [[t`The chord slope is $m = \frac{f(${b}) - f(${a})}{${b} - (${a})} = ${p}(${a} + ${b}) ${sgn(q0)} = ${p * (a + b) + q0}$.`, t`弦の傾きは $m = \frac{f(${b}) - f(${a})}{${b} - (${a})} = ${p}(${a} + ${b}) ${sgn(q0)} = ${p * (a + b) + q0}$ です。`],
            [t`$f'(c) = ${2 * p}c ${sgn(q0)} = ${p * (a + b) + q0}$ gives $c = \frac{${a} + ${b}}{2} = ${n((a + b) / 2)}$: for every parabola the mean value point is the midpoint.`, t`$f'(c) = ${2 * p}c ${sgn(q0)} = ${p * (a + b) + q0}$ から $c = \frac{${a} + ${b}}{2} = ${n((a + b) / 2)}$ です。放物線ではどれも、平均値の点は中点になります。`]],
        };
      }
      if (form === 1) {
        const k = r.int(1, 6);
        return {
          q: [t`$f(x) = x^3 - ${cf(k * k)}x$ satisfies $f(-${k}) = f(${k}) = 0$. Find the positive point $c$ in $(-${k}, ${k})$ given by Rolle's theorem.`, t`$f(x) = x^3 - ${cf(k * k)}x$ は $f(-${k}) = f(${k}) = 0$ を満たします。ロルの定理が与える $(-${k}, ${k})$ 内の正の点 $c$ を求めてください。`],
          a: { type: 'num', v: k / Math.sqrt(3), show: t`\frac{${k}}{\sqrt3}` },
          hint: ['Rolle: equal end values, so look for $f\'(c) = 0$.', 'ロルの定理：端の値が等しいので、$f\'(c) = 0$ となる点を探します。'],
          sol: [[t`$f'(x) = 3x^2 - ${k * k}$, which vanishes at $x = \pm\frac{${k}}{\sqrt3}$.`, t`$f'(x) = 3x^2 - ${k * k}$ で、これは $x = \pm\frac{${k}}{\sqrt3}$ で $0$ になります。`],
            [t`Both lie in $(-${k}, ${k})$; the positive one is $c = ${d4(k / Math.sqrt(3))}$, where $f$ has its trough.`, t`どちらも $(-${k}, ${k})$ にあり、正の方は $c = ${d4(k / Math.sqrt(3))}$ で、$f$ はそこで谷をもちます。`]],
        };
      }
      if (form === 2) {
        const a = r.int(-3, 2), b = a + r.int(1, 4);
        return {
          q: [t`For $f(x) = x^3$ on $[${a}, ${b}]$, what value must $f'(c)$ take at a mean value point $c$?`, t`$[${a}, ${b}]$ 上の $f(x) = x^3$ について、平均値の点 $c$ で $f'(c)$ はどんな値をとりますか。`],
          a: { type: 'int', v: a * a + a * b + b * b },
          hint: ['$f\'(c)$ equals the slope of the chord.', '$f\'(c)$ は弦の傾きに等しくなります。'],
          sol: [[t`$m = \frac{${b}^3 - (${a})^3}{${b} - (${a})} = ${b ** 3 - a ** 3}/${b - a}$.`, t`$m = \frac{${b}^3 - (${a})^3}{${b} - (${a})} = ${b ** 3 - a ** 3}/${b - a}$ です。`],
            [t`So $f'(c) = ${a * a + a * b + b * b}$, which is $a^2 + ab + b^2$: the average of the slope $3x^2$ over the interval.`, t`したがって $f'(c) = ${a * a + a * b + b * b}$ で、これは $a^2 + ab + b^2$、つまり区間での傾き $3x^2$ の平均です。`]],
        };
      }
      const cases = [
        { f: t`f(x) = |x|^{2/3}`, I: t`[-1, 1]`, v: 1, why: [t`$f$ is continuous, but has a cusp at $0$ inside the interval, where $f'$ does not exist; indeed $f'$ is negative on the left and positive on the right, never $0 = m$.`, t`$f$ は連続ですが、区間の内部の $0$ に尖点があり、そこで $f'$ は存在しません。実際 $f'$ は左で負、右で正で、$m = 0$ になることはありません。`], set: { fn: 2, a: -1, b: 1 } },
        { f: t`f(x) = x - \lfloor x \rfloor`, I: t`[0.5, 1.5]`, v: 0, why: [t`$f$ jumps at $x = 1$, so it is not continuous on the interval; $f' = 1$ wherever it exists, but $m = 0$.`, t`$f$ は $x = 1$ で跳ぶので、区間上で連続ではありません。$f'$ は存在するところではいつも $1$ ですが、$m = 0$ です。`], set: { fn: 3, a: 0.5, b: 1.5 } },
        { f: t`f(x) = \sqrt{4 - x^2}`, I: t`[-2, 2]`, v: 2, why: [t`$f$ is continuous on $[-2, 2]$ and differentiable on the open interval; vertical tangents at the endpoints do not matter. The point is $c = 0$.`, t`$f$ は $[-2, 2]$ で連続で、開区間で微分可能です。端点での垂直な接線は関係ありません。点は $c = 0$ です。`], set: { fn: 4, a: -2, b: 2 } },
        { f: t`f(x) = \frac1x`, I: t`[-1, 1]`, v: 0, why: [t`$\frac1x$ is not even defined at $0$, so it is not continuous on $[-1, 1]$; $m = 1$ but $f'(x) = -\frac{1}{x^2} < 0$ everywhere.`, t`$\frac1x$ は $0$ で定義すらされないので、$[-1, 1]$ で連続ではありません。$m = 1$ ですが、いたるところ $f'(x) = -\frac{1}{x^2} < 0$ です。`] },
      ];
      const C = r.pick(cases);
      return {
        q: [t`Does the mean value theorem apply to $${C.f}$ on $${C.I}$? If not, which hypothesis fails?`, t`$${C.I}$ 上の $${C.f}$ に平均値の定理は使えますか。使えないなら、どの仮定が崩れていますか。`],
        a: { type: 'choice', opts: [['Continuity on the closed interval fails', '閉区間での連続性が崩れている'], ['Differentiability on the open interval fails', '開区間での微分可能性が崩れている'], ['Both hypotheses hold; the theorem applies', '両方の仮定が成り立ち、定理が使える']], v: C.v, fixed: true },
        hint: ['Check continuity on $[a, b]$, then differentiability on $(a, b)$ only.', '$[a, b]$ での連続性を確かめ、次に $(a, b)$ だけで微分可能性を確かめます。'],
        sol: [C.why, [t`The theorem needs both hypotheses; when one fails, a point $c$ may or may not exist.`, t`定理には両方の仮定が必要です。一方が崩れると、点 $c$ はあることもないこともあります。`]],
        ...(C.set ? { set: C.set } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const a = r.int(0, 3), b = a + r.int(1, 4), c = Math.sqrt((a * a + a * b + b * b) / 3);
        return {
          q: [t`Find the mean value point $c$ of $f(x) = x^3$ on $[${a}, ${b}]$. Give 4 decimals.`, t`$[${a}, ${b}]$ 上の $f(x) = x^3$ の平均値の点 $c$ を求めてください。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: c, tol: 6e-5, show: t`\sqrt{${frac(a * a + a * b + b * b, 3)}}` },
          hint: ['The chord slope of $x^3$ is $a^2 + ab + b^2$; set $3c^2$ equal to it.', '$x^3$ の弦の傾きは $a^2 + ab + b^2$ です。$3c^2$ をそれに等しくおきます。'],
          sol: [[t`$m = ${a}^2 + ${a}\cdot${b} + ${b}^2 = ${a * a + a * b + b * b}$.`, t`$m = ${a}^2 + ${a}\cdot${b} + ${b}^2 = ${a * a + a * b + b * b}$ です。`],
            [t`$3c^2 = ${a * a + a * b + b * b}$ gives $c = ${d4(c)}$, inside $(${a}, ${b})$ and to the right of the midpoint $${n((a + b) / 2)}$, because $f'$ grows faster on the right.`, t`$3c^2 = ${a * a + a * b + b * b}$ から $c = ${d4(c)}$ で、$(${a}, ${b})$ の中、中点 $${n((a + b) / 2)}$ より右にあります。右側ほど $f'$ が速く大きくなるからです。`]],
        };
      }
      if (form === 1) {
        const p = r.int(1, 4), q = p + r.int(1, 4), c = ((p + q) / 2) ** 2;
        return {
          q: [t`Find the mean value point $c$ of $f(x) = \sqrt{x}$ on $[${p * p}, ${q * q}]$.`, t`$[${p * p}, ${q * q}]$ 上の $f(x) = \sqrt{x}$ の平均値の点 $c$ を求めてください。`],
          a: { type: 'num', v: c },
          hint: ['$\\frac{\\sqrt b - \\sqrt a}{b - a} = \\frac{1}{\\sqrt a + \\sqrt b}$.', '$\\frac{\\sqrt b - \\sqrt a}{b - a} = \\frac{1}{\\sqrt a + \\sqrt b}$ です。'],
          sol: [[t`$m = \frac{${q} - ${p}}{${q * q} - ${p * p}} = \frac{1}{${p + q}}$.`, t`$m = \frac{${q} - ${p}}{${q * q} - ${p * p}} = \frac{1}{${p + q}}$ です。`],
            [t`$\frac{1}{2\sqrt c} = \frac{1}{${p + q}}$ gives $\sqrt c = ${n((p + q) / 2)}$ and $c = ${n(c)}$, left of the midpoint $${n((p * p + q * q) / 2)}$ since $\sqrt x$ is concave.`, t`$\frac{1}{2\sqrt c} = \frac{1}{${p + q}}$ から $\sqrt c = ${n((p + q) / 2)}$、$c = ${n(c)}$ です。$\sqrt x$ は上に凸なので、中点 $${n((p * p + q * q) / 2)}$ より左にあります。`]],
        };
      }
      if (form === 2) {
        const k = r.int(1, 4), c = Math.expm1(k) / k;
        return {
          q: [t`Find the mean value point $c$ of $f(x) = \ln x$ on $[1, e^{${k}}]$. Give 4 decimals.`, t`$[1, e^{${k}}]$ 上の $f(x) = \ln x$ の平均値の点 $c$ を求めてください。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: c, tol: 6e-5, show: t`\frac{e^{${k}} - 1}{${k}}` },
          hint: ['$f\'(c) = \\frac1c$ must equal the chord slope.', '$f\'(c) = \\frac1c$ が弦の傾きに等しくなければなりません。'],
          sol: [[t`$m = \frac{\ln e^{${k}} - \ln 1}{e^{${k}} - 1} = \frac{${k}}{e^{${k}} - 1}$.`, t`$m = \frac{\ln e^{${k}} - \ln 1}{e^{${k}} - 1} = \frac{${k}}{e^{${k}} - 1}$ です。`],
            [t`$\frac1c = m$ gives $c = \frac{e^{${k}} - 1}{${k}} = ${d4(c)}$: the logarithmic mean of $1$ and $e^{${k}}$.`, t`$\frac1c = m$ から $c = \frac{e^{${k}} - 1}{${k}} = ${d4(c)}$ です。これは $1$ と $e^{${k}}$ の対数平均です。`]],
        };
      }
      let a, b, cs;
      do { a = r1(r.real(-2.3, 1.2, 1)); b = r1(a + r.real(0.8, 3.2, 1)); } while (b > 2.3);
      const m = (qf(b) - qf(a)) / (b - a); cs = rootsIn((x) => qd(x) - m, a, b);
      return {
        q: [t`For $f(x) = \tfrac14x^4 - x^2 + 0.3x$ on $[${a}, ${b}]$, how many points $c$ in $(${a}, ${b})$ satisfy $f'(c) = \frac{f(${b}) - f(${a})}{${b} - (${a})}$?`, t`$[${a}, ${b}]$ 上の $f(x) = \tfrac14x^4 - x^2 + 0.3x$ について、$f'(c) = \frac{f(${b}) - f(${a})}{${b} - (${a})}$ を満たす $(${a}, ${b})$ 内の点 $c$ はいくつありますか。`],
        a: { type: 'int', v: cs.length },
        hint: ['Compute $m$, then count the solutions of $c^3 - 2c + 0.3 = m$ inside the interval.', '$m$ を計算し、区間内で $c^3 - 2c + 0.3 = m$ の解を数えます。'],
        sol: [[t`$m = \frac{${d4(qf(b))} - (${d4(qf(a))})}{${n(b - a, 1)}} = ${d4(m)}$.`, t`$m = \frac{${d4(qf(b))} - (${d4(qf(a))})}{${n(b - a, 1)}} = ${d4(m)}$ です。`],
          [t`The cubic $c^3 - 2c + 0.3 - (${d4(m)}) = 0$ has ${cs.length === 1 ? 'one root' : `${cs.length} roots`} in the interval: $c = ${cs.map(d4).join(',\ ')}$. The theorem promised at least one; each is a peak or trough of the tilted graph.`, t`三次方程式 $c^3 - 2c + 0.3 - (${d4(m)}) = 0$ は区間内に ${cs.length} 個の根 $c = ${cs.map(d4).join(',\ ')}$ をもちます。定理が約束したのは少なくとも一つで、それぞれが傾けたグラフの山か谷です。`]],
        set: { fn: 0, a, b },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const f0 = r.int(-5, 5), K = r.int(2, 6), T0 = r.int(2, 8), lo = r.chance(0.5);
        const v = lo ? f0 - K * T0 : f0 + K * T0;
        return {
          q: [t`A differentiable $f$ has $f(0) = ${f0}$ and $|f'(x)| \le ${K}$ for all $x$. What is the ${lo ? 'smallest' : 'largest'} possible value of $f(${T0})$?`, t`微分可能な $f$ が $f(0) = ${f0}$ で、すべての $x$ で $|f'(x)| \le ${K}$ を満たします。$f(${T0})$ のとりうる${lo ? '最小' : '最大'}の値はいくらですか。`],
          a: { type: 'int', v },
          hint: ['The mean value theorem turns a bound on $f\'$ into a bound on $f(b) - f(a)$.', '平均値の定理は、$f\'$ の評価を $f(b) - f(a)$ の評価に変えます。'],
          sol: [[t`$f(${T0}) - f(0) = f'(c)\cdot ${T0}$ for some $c$, and $|f'(c)| \le ${K}$, so $|f(${T0}) - ${f0 < 0 ? `(${f0})` : f0}| \le ${K * T0}$.`, t`ある $c$ で $f(${T0}) - f(0) = f'(c)\cdot ${T0}$ で、$|f'(c)| \le ${K}$ なので $|f(${T0}) - ${f0 < 0 ? `(${f0})` : f0}| \le ${K * T0}$ です。`],
            [t`The bound is attained by the line $f(x) = ${f0} ${lo ? '-' : '+'} ${K}x$, so the ${lo ? 'smallest' : 'largest'} value is $${v}$.`, t`この評価は直線 $f(x) = ${f0} ${lo ? '-' : '+'} ${K}x$ で達成されるので、${lo ? '最小' : '最大'}の値は $${v}$ です。`]],
        };
      }
      if (form === 1) {
        const N = r.int(3, 12), d = r.int(1, 9), est = N + d / (2 * N);
        return {
          q: [t`Apply the mean value theorem to $\sqrt{x}$ on $[${N * N}, ${N * N + d}]$ to get an upper bound for $\sqrt{${N * N + d}}$. Give the bound $${N} + \frac{${d}}{2\cdot${N}}$ as a decimal.`, t`$[${N * N}, ${N * N + d}]$ 上の $\sqrt{x}$ に平均値の定理を使い、$\sqrt{${N * N + d}}$ の上からの評価を求めてください。評価 $${N} + \frac{${d}}{2\cdot${N}}$ を小数で答えてください。`],
          a: { type: 'num', v: est, tol: 6e-5 },
          hint: ['$f\'(c) = \\frac{1}{2\\sqrt c}$ is largest at the left end.', '$f\'(c) = \\frac{1}{2\\sqrt c}$ は左端で最大です。'],
          sol: [[t`$\sqrt{${N * N + d}} - ${N} = \frac{${d}}{2\sqrt c}$ for some $c \in (${N * N}, ${N * N + d})$.`, t`ある $c \in (${N * N}, ${N * N + d})$ で $\sqrt{${N * N + d}} - ${N} = \frac{${d}}{2\sqrt c}$ です。`],
            [t`Since $\sqrt c > ${N}$, the increase is below $\frac{${d}}{${2 * N}}$, so $\sqrt{${N * N + d}} < ${d4(est)}$; the true value is $${d4(Math.sqrt(N * N + d))}$.`, t`$\sqrt c > ${N}$ なので増加量は $\frac{${d}}{${2 * N}}$ より小さく、$\sqrt{${N * N + d}} < ${d4(est)}$ です。本当の値は $${d4(Math.sqrt(N * N + d))}$ です。`]],
        };
      }
      if (form === 2) {
        const which = r.int(0, 2);
        const C = [
          { f: 'x^3', I: '[0, b]', v: 'b/sqrt(3)', dom: { b: [0.5, 4] }, s: [t`$m = b^2$ and $f'(c) = 3c^2$, so $c^2 = \frac{b^2}{3}$ and $c = \frac{b}{\sqrt3}$.`, t`$m = b^2$、$f'(c) = 3c^2$ なので $c^2 = \frac{b^2}{3}$、$c = \frac{b}{\sqrt3}$ です。`] },
          { f: t`\frac1x`, I: '[1, b]', v: 'sqrt(b)', dom: { b: [1.2, 6] }, s: [t`$m = \frac{1/b - 1}{b - 1} = -\frac1b$ and $f'(c) = -\frac{1}{c^2}$, so $c^2 = b$ and $c = \sqrt b$, the geometric mean of $1$ and $b$.`, t`$m = \frac{1/b - 1}{b - 1} = -\frac1b$、$f'(c) = -\frac{1}{c^2}$ なので $c^2 = b$、$c = \sqrt b$ で、$1$ と $b$ の幾何平均です。`] },
          { f: 'e^x', I: '[0, b]', v: 'ln((exp(b)-1)/b)', dom: { b: [0.3, 3] }, s: [t`$m = \frac{e^b - 1}{b}$ and $f'(c) = e^c$, so $c = \ln\frac{e^b - 1}{b}$.`, t`$m = \frac{e^b - 1}{b}$、$f'(c) = e^c$ なので $c = \ln\frac{e^b - 1}{b}$ です。`] },
        ][which];
        return {
          q: [t`Find the mean value point $c$ of $f(x) = ${C.f}$ on $${C.I}$ as a function of $b$.`, t`$${C.I}$ 上の $f(x) = ${C.f}$ の平均値の点 $c$ を $b$ の関数として求めてください。`],
          a: { type: 'expr', v: C.v, vars: ['b'], dom: C.dom, lhs: ['$c =$', '$c =$'] },
          hint: ['Write the chord slope in terms of $b$ and solve $f\'(c) = m$ for $c$.', '弦の傾きを $b$ で書き、$f\'(c) = m$ を $c$ について解きます。'],
          sol: [C.s, [t`The formula gives a point strictly inside the interval for every $b$ in range, as the theorem promises.`, t`この式は範囲のどの $b$ でも区間の内部の点を与え、定理の約束どおりです。`]],
        };
      }
      const k = r.int(1, 5), b = k * Math.sqrt(3);
      return {
        q: [t`For $f(x) = x^3$ on $[0, b]$ the mean value point is $c = ${k}$. Find $b$. Give 4 decimals.`, t`$[0, b]$ 上の $f(x) = x^3$ の平均値の点が $c = ${k}$ です。$b$ を求めてください。小数第 4 位まで答えてください。`],
        a: { type: 'num', v: b, tol: 6e-5, show: t`${k}\sqrt3` },
        hint: ['First find $c$ as a function of $b$.', 'まず $c$ を $b$ の関数として求めます。'],
        sol: [[t`$m = b^2 = 3c^2$, so $c = \frac{b}{\sqrt3}$.`, t`$m = b^2 = 3c^2$ なので $c = \frac{b}{\sqrt3}$ です。`],
          [t`$c = ${k}$ gives $b = ${k}\sqrt3 = ${d4(b)}$: the mean value point always sits at the fraction $\frac{1}{\sqrt3} \approx 0.577$ of the interval.`, t`$c = ${k}$ から $b = ${k}\sqrt3 = ${d4(b)}$ です。平均値の点はいつも区間の $\frac{1}{\sqrt3} \approx 0.577$ の位置にあります。`]],
      };
    },
  ];

  /* ---------------- mvt-taylor ---------------- */
  Q['mvt-taylor'] = [
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const m = r.nz(-3, 3), k = r.int(2, 5);
        return {
          q: [t`What is the coefficient of $x^{${k}}$ in the Maclaurin series of $e^{${cf(m)}x}$?`, t`$e^{${cf(m)}x}$ のマクローリン級数での $x^{${k}}$ の係数はいくらですか。`],
          a: { type: 'num', v: m ** k / fact(k), show: frac(m ** k, fact(k)) },
          hint: ['The coefficient of $x^k$ is $\\frac{f^{(k)}(0)}{k!}$.', '$x^k$ の係数は $\\frac{f^{(k)}(0)}{k!}$ です。'],
          sol: [[t`Each derivative brings down a factor $${m}$: $f^{(${k})}(0) = (${m})^{${k}} = ${m ** k}$.`, t`微分するたびに因子 $${m}$ が出るので、$f^{(${k})}(0) = (${m})^{${k}} = ${m ** k}$ です。`],
            [t`Dividing by $${k}! = ${fact(k)}$ gives $${frac(m ** k, fact(k))}$, the same as substituting $${cf(m)}x$ into $\sum \frac{u^k}{k!}$.`, t`$${k}! = ${fact(k)}$ で割ると $${frac(m ** k, fact(k))}$ で、$\sum \frac{u^k}{k!}$ に $${cf(m)}x$ を代入したものと同じです。`]],
        };
      }
      if (form === 1) {
        const k = r.int(1, 9), v = (k % 2 ? 1 : -1) / k;
        return {
          q: [t`What is the coefficient of $x^{${k}}$ in the Maclaurin series of $\ln(1 + x)$?`, t`$\ln(1 + x)$ のマクローリン級数での $x^{${k}}$ の係数はいくらですか。`],
          a: { type: 'num', v, show: frac(k % 2 ? 1 : -1, k) },
          hint: ['$f^{(k)}(x) = (-1)^{k-1}\\frac{(k-1)!}{(1+x)^k}$.', '$f^{(k)}(x) = (-1)^{k-1}\\frac{(k-1)!}{(1+x)^k}$ です。'],
          sol: [[t`$f^{(${k})}(0) = (-1)^{${k - 1}}(${k - 1})! = ${(k % 2 ? 1 : -1) * fact(k - 1)}$.`, t`$f^{(${k})}(0) = (-1)^{${k - 1}}(${k - 1})! = ${(k % 2 ? 1 : -1) * fact(k - 1)}$ です。`],
            [t`Divided by $${k}!$ this is $${frac(k % 2 ? 1 : -1, k)}$: the series is $x - \frac{x^2}{2} + \frac{x^3}{3} - \dots$, whose terms shrink only like $\frac1k$.`, t`$${k}!$ で割ると $${frac(k % 2 ? 1 : -1, k)}$ です。級数は $x - \frac{x^2}{2} + \frac{x^3}{3} - \dots$ で、項は $\frac1k$ のようにしか小さくなりません。`]],
        };
      }
      if (form === 2) {
        const which = r.int(0, 1), a = r.step(which ? -0.5 : -2.5, 2.5, 0.5), R = which ? 1 + a : Math.hypot(1, a);
        return {
          q: [which ? t`What is the radius of convergence of the Taylor series of $\ln(1 + x)$ about $a = ${a}$?` : t`What is the radius of convergence of the Taylor series of $\frac{1}{1 + x^2}$ about $a = ${a}$?`, which ? t`$\ln(1 + x)$ の $a = ${a}$ のまわりのテイラー級数の収束半径はいくらですか。` : t`$\frac{1}{1 + x^2}$ の $a = ${a}$ のまわりのテイラー級数の収束半径はいくらですか。`],
          a: { type: 'num', v: R, show: which ? undefined : t`\sqrt{${n(1 + a * a)}}` },
          hint: ['The radius is the distance from $a$ to the nearest singularity in the complex plane.', '収束半径は、複素平面で $a$ から最も近い特異点までの距離です。'],
          sol: [which ? [t`The only singularity of $\ln(1 + z)$ is $z = -1$.`, t`$\ln(1 + z)$ の特異点は $z = -1$ だけです。`] : [t`$\frac{1}{1 + z^2}$ has poles at $z = \pm i$, invisible on the real line.`, t`$\frac{1}{1 + z^2}$ は $z = \pm i$ に極をもち、実軸上からは見えません。`],
            [which ? t`Its distance from $${a}$ is $${n(R)}$, so the series converges for $|x - ${a < 0 ? `(${a})` : a}| < ${n(R)}$.` : t`Their distance from $${a}$ is $\sqrt{1 + ${n(a * a)}} = ${d4(R)}$, so the series converges for $|x - ${a < 0 ? `(${a})` : a}| < ${d4(R)}$.`, which ? t`$${a}$ からの距離は $${n(R)}$ なので、級数は $|x - ${a < 0 ? `(${a})` : a}| < ${n(R)}$ で収束します。` : t`$${a}$ からの距離は $\sqrt{1 + ${n(a * a)}} = ${d4(R)}$ なので、級数は $|x - ${a < 0 ? `(${a})` : a}| < ${d4(R)}$ で収束します。`]],
          set: { fn: which ? 2 : 3, a, n: 8, x: Math.round((a + 0.5) * 100) / 100 },
        };
      }
      const x = r.step(0.2, 1.6, 0.1), v = 1 - x * x / 2;
      return {
        q: [t`Use the degree-2 Maclaurin polynomial of $\cos x$ to approximate $\cos ${n(x, 1)}$.`, t`$\cos x$ の 2 次のマクローリン多項式を使って $\cos ${n(x, 1)}$ を近似してください。`],
        a: { type: 'num', v, tol: 5e-5 },
        hint: ['$P_2(x) = 1 - \\frac{x^2}{2}$.', '$P_2(x) = 1 - \\frac{x^2}{2}$ です。'],
        sol: [[t`$P_2(${n(x, 1)}) = 1 - \frac{${n(x * x, 2)}}{2} = ${d4(v)}$.`, t`$P_2(${n(x, 1)}) = 1 - \frac{${n(x * x, 2)}}{2} = ${d4(v)}$ です。`],
          [t`The true value is $${d4(Math.cos(x))}$; the error is about the next term $\frac{x^4}{24} = ${d4(x ** 4 / 24)}$.`, t`本当の値は $${d4(Math.cos(x))}$ で、誤差はおよそ次の項 $\frac{x^4}{24} = ${d4(x ** 4 / 24)}$ です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const k = r.int(2, 5), x = r.step(0.5, 2, 0.5); let s = 0; const parts = [];
        for (let j = 0; j <= k; j++) { s += x ** j / fact(j); parts.push(j === 0 ? '1' : j === 1 ? n(x) : t`\frac{${n(x)}^{${j}}}{${fact(j)}}`); }
        return {
          q: [t`Evaluate the degree-${k} Maclaurin polynomial of $e^x$ at $x = ${n(x)}$. Give 4 decimals.`, t`$e^x$ の ${k} 次のマクローリン多項式の $x = ${n(x)}$ での値を求めてください。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: s, tol: 6e-5 },
          hint: ['$P_n(x) = \\sum_{k=0}^n \\frac{x^k}{k!}$.', '$P_n(x) = \\sum_{k=0}^n \\frac{x^k}{k!}$ です。'],
          sol: [[t`$P_{${k}}(${n(x)}) = ${parts.join(' + ')} = ${d4(s)}$.`, t`$P_{${k}}(${n(x)}) = ${parts.join(' + ')} = ${d4(s)}$ です。`],
            [t`$e^{${n(x)}} = ${d4(Math.exp(x))}$, so the error is $${d4(Math.exp(x) - s)}$, below the Lagrange bound $e^{${n(x)}}\frac{${n(x)}^{${k + 1}}}{${k + 1}!} = ${d4(Math.exp(x) * x ** (k + 1) / fact(k + 1))}$.`, t`$e^{${n(x)}} = ${d4(Math.exp(x))}$ なので誤差は $${d4(Math.exp(x) - s)}$ で、ラグランジュ評価 $e^{${n(x)}}\frac{${n(x)}^{${k + 1}}}{${k + 1}!} = ${d4(Math.exp(x) * x ** (k + 1) / fact(k + 1))}$ より小さくなります。`]],
          set: { fn: 0, a: 0, n: k, x },
        };
      }
      if (form === 1) {
        const k = r.pick([1, 3, 5, 7]), x = r.step(0.5, 3, 0.5), B = x ** (k + 1) / fact(k + 1);
        return {
          q: [t`Bound the error of the degree-${k} Maclaurin polynomial of $\sin x$ at $x = ${n(x)}$ using the Lagrange remainder with $|f^{(${k + 1})}| \le 1$. Give 4 significant figures.`, t`$\sin x$ の ${k} 次のマクローリン多項式の $x = ${n(x)}$ での誤差を、$|f^{(${k + 1})}| \le 1$ を使ったラグランジュの剰余で評価してください。有効数字 4 桁で答えてください。`],
          a: { type: 'num', v: B, rel: 1e-3 },
          hint: ['$|R_n(x)| \\le \\max|f^{(n+1)}| \\frac{|x - a|^{n+1}}{(n+1)!}$.', '$|R_n(x)| \\le \\max|f^{(n+1)}| \\frac{|x - a|^{n+1}}{(n+1)!}$ です。'],
          sol: [[t`$|R_{${k}}(${n(x)})| \le \frac{${n(x)}^{${k + 1}}}{${k + 1}!} = \frac{${n(x ** (k + 1), 4)}}{${fact(k + 1)}} = ${n(B, 6)}$.`, t`$|R_{${k}}(${n(x)})| \le \frac{${n(x)}^{${k + 1}}}{${k + 1}!} = \frac{${n(x ** (k + 1), 4)}}{${fact(k + 1)}} = ${n(B, 6)}$ です。`],
            [t`The actual error is $${n(Math.abs(Math.sin(x) - (() => { let s = 0; for (let j = 1; j <= k; j += 2) s += ((j % 4 === 1 ? 1 : -1) * x ** j) / fact(j); return s; })()), 6)}$, inside the bound.`, t`実際の誤差は $${n(Math.abs(Math.sin(x) - (() => { let s = 0; for (let j = 1; j <= k; j += 2) s += ((j % 4 === 1 ? 1 : -1) * x ** j) / fact(j); return s; })()), 6)}$ で、評価の内側にあります。`]],
          set: { fn: 1, a: 0, n: k, x },
        };
      }
      if (form === 2) {
        const p = r.int(3, 8); let N = 0; while (Math.E / fact(N + 1) >= 10 ** -p) N++;
        return {
          q: [t`Using the Lagrange bound $\frac{e}{(n+1)!}$ for $e^x$ about $0$ at $x = 1$, what is the smallest degree $n$ that guarantees an error below $10^{-${p}}$?`, t`$e^x$ を $0$ のまわりで展開し、$x = 1$ でのラグランジュ評価 $\frac{e}{(n+1)!}$ を使います。誤差が $10^{-${p}}$ 未満であることを保証する最小の次数 $n$ はいくらですか。`],
          a: { type: 'int', v: N },
          hint: ['Find the first $n$ with $(n+1)! > e \\cdot 10^{p}$.', '$(n+1)! > e \\cdot 10^{p}$ となる最初の $n$ を探します。'],
          sol: [[t`We need $(n+1)! > e\cdot10^{${p}} \approx ${n(Math.E * 10 ** p, 4)}$.`, t`$(n+1)! > e\cdot10^{${p}} \approx ${n(Math.E * 10 ** p, 4)}$ が必要です。`],
            [t`$${N}! = ${fact(N)}$ is too small and $${N + 1}! = ${fact(N + 1)}$ is enough, so $n = ${N}$: the factorial makes the error fall faster than any geometric rate.`, t`$${N}! = ${fact(N)}$ では足りず、$${N + 1}! = ${fact(N + 1)}$ なら十分なので $n = ${N}$ です。階乗のおかげで、誤差はどんな等比的な速さよりも速く小さくなります。`]],
          set: { fn: 0, a: 0, n: Math.min(N, 20), x: 1 },
        };
      }
      const h = r.pick([0.1, 0.2, 0.3, -0.1, -0.2, 0.4, 0.5]), v = 2 + h / 4 - h * h / 64;
      return {
        q: [t`Approximate $\sqrt{${n(4 + h)}}$ with the degree-2 Taylor polynomial of $\sqrt x$ about $4$. Give 5 decimals.`, t`$\sqrt x$ の $4$ のまわりの 2 次のテイラー多項式で $\sqrt{${n(4 + h)}}$ を近似してください。小数第 5 位まで答えてください。`],
        a: { type: 'num', v, tol: 6e-6 },
        hint: ['$f(4) = 2$, $f\'(4) = \\frac14$, $f\'\'(4) = -\\frac{1}{32}$.', '$f(4) = 2$、$f\'(4) = \\frac14$、$f\'\'(4) = -\\frac{1}{32}$ です。'],
        sol: [[t`$P_2(4 + h) = 2 + \frac h4 - \frac{h^2}{64}$ with $h = ${n(h)}$.`, t`$h = ${n(h)}$ として $P_2(4 + h) = 2 + \frac h4 - \frac{h^2}{64}$ です。`],
          [t`This gives $${n(v, 6)}$, against the true $${n(Math.sqrt(4 + h), 6)}$: the error, about $\frac{h^3}{512}$, is tiny because $h$ is small.`, t`これは $${n(v, 6)}$ で、本当の値は $${n(Math.sqrt(4 + h), 6)}$ です。誤差はおよそ $\frac{h^3}{512}$ で、$h$ が小さいのでごくわずかです。`]],
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const which = r.int(0, 2), k = r.nz(-3, 3);
        const tm = (c, mono, first) => { const mag = Math.abs(c) === 1 && mono ? '' : String(Math.abs(c)); return first ? `${c < 0 ? '-' : ''}${mag}${mono}` : `${c < 0 ? '-' : '+'} ${mag}${mono}`; };
        const C = [
          { f: t`\sin(${cf(k)}x)`, deg: 3, v: `(${k})*x - (${k ** 3})*x^3/6`, s: `${tm(k, 'x', true)} ${k > 0 ? '-' : '+'} \\frac{${Math.abs(k ** 3) === 1 ? '' : Math.abs(k ** 3)}x^3}{6}` },
          { f: t`e^{${cf(k)}x}`, deg: 2, v: `1 + (${k})*x + (${k * k})*x^2/2`, s: `1 ${tm(k, 'x')} + \\frac{${k * k === 1 ? '' : k * k}x^2}{2}` },
          { f: t`\frac{1}{1 - ${cf(k)}x}`.replace('- -', '+ '), deg: 3, v: `1 + (${k})*x + (${k * k})*x^2 + (${k ** 3})*x^3`, s: `1 ${tm(k, 'x')} ${tm(k * k, 'x^2')} ${tm(k ** 3, 'x^3')}` },
        ][which];
        return {
          q: [t`Write the degree-${C.deg} Maclaurin polynomial of $${C.f}$.`, t`$${C.f}$ の ${C.deg} 次のマクローリン多項式を書いてください。`],
          a: { type: 'expr', v: C.v, vars: ['x'], dom: { x: [-0.4, 0.4] }, lhs: [t`$P_{${C.deg}}(x) =$`, t`$P_{${C.deg}}(x) =$`] },
          hint: ['Substitute into a known series rather than differentiating.', '微分するより、知っている級数に代入します。'],
          sol: [[which === 0 ? t`$\sin u = u - \frac{u^3}{6} + \dots$ with $u = ${cf(k)}x$.` : which === 1 ? t`$e^u = 1 + u + \frac{u^2}{2} + \dots$ with $u = ${cf(k)}x$.` : t`$\frac{1}{1-u} = 1 + u + u^2 + u^3 + \dots$ with $u = ${cf(k)}x$.`, which === 0 ? t`$u = ${cf(k)}x$ として $\sin u = u - \frac{u^3}{6} + \dots$ を使います。` : which === 1 ? t`$u = ${cf(k)}x$ として $e^u = 1 + u + \frac{u^2}{2} + \dots$ を使います。` : t`$u = ${cf(k)}x$ として $\frac{1}{1-u} = 1 + u + u^2 + u^3 + \dots$ を使います。`],
            [t`So $P_{${C.deg}}(x) = ${C.s}$. A Taylor polynomial is unique, so any route to it gives the same answer.`, t`したがって $P_{${C.deg}}(x) = ${C.s}$ です。テイラー多項式は一意なので、どの道筋でも同じ答えになります。`]],
        };
      }
      if (form === 1) {
        const which = r.int(0, 2), k = r.int(1, 4);
        const C = [
          { q: t`\lim_{x \to 0} \frac{\sin(${cf(k)}x) - ${cf(k)}x}{x^3}`, v: -(k ** 3) / 6, s: frac(-(k ** 3), 6), e: t`\sin(${cf(k)}x) - ${cf(k)}x = -\frac{${cf(k ** 3)}x^3}{6} + O(x^5)` },
          { q: t`\lim_{x \to 0} \frac{e^{${cf(k)}x} - 1 - ${cf(k)}x}{x^2}`, v: (k * k) / 2, s: frac(k * k, 2), e: t`e^{${cf(k)}x} - 1 - ${cf(k)}x = \frac{${cf(k * k)}x^2}{2} + O(x^3)` },
          { q: t`\lim_{x \to 0} \frac{\cos(${cf(k)}x) - 1 + \frac{${cf(k * k)}x^2}{2}}{x^4}`, v: k ** 4 / 24, s: frac(k ** 4, 24), e: t`\cos(${cf(k)}x) - 1 + \frac{${cf(k * k)}x^2}{2} = \frac{${cf(k ** 4)}x^4}{24} + O(x^6)` },
        ][which];
        return {
          q: [t`Use Taylor's theorem to find $\displaystyle ${C.q}$.`, t`テイラーの定理を使って $\displaystyle ${C.q}$ を求めてください。`],
          a: { type: 'num', v: C.v, show: C.s },
          hint: ['Expand the numerator until the first term that survives.', '分子を、消えずに残る最初の項まで展開します。'],
          sol: [[t`$${C.e}$.`, t`$${C.e}$ です。`], [t`Dividing and letting $x \to 0$ leaves $${C.s}$: the limit is the first non-vanishing Taylor coefficient.`, t`割って $x \to 0$ とすると $${C.s}$ が残ります。極限は、消えない最初のテイラー係数です。`]],
        };
      }
      if (form === 2) {
        const which = r.int(0, 1);
        if (which === 0) {
          const xv = r.pick([1, 0.5, 2]);
          return {
            q: [t`$f(x) = e^{-1/x^2}$ (with $f(0) = 0$) has every derivative $0$ at $x = 0$. What is the sum of its Taylor series about $0$ at $x = ${xv}$?`, t`$f(x) = e^{-1/x^2}$（$f(0) = 0$）は $x = 0$ でのすべての導関数が $0$ です。$0$ のまわりのテイラー級数の $x = ${xv}$ での和はいくらですか。`],
            a: { type: 'choice', opts: [['$0$', '$0$'], [t`$e^{-1/${xv * xv}} = ${d4(Math.exp(-1 / (xv * xv)))}$`, t`$e^{-1/${xv * xv}} = ${d4(Math.exp(-1 / (xv * xv)))}$`], ['The series diverges', '級数は発散する'], ['$1$', '$1$']], v: 0 },
            hint: ['Write out the coefficients $\\frac{f^{(k)}(0)}{k!}$.', '係数 $\\frac{f^{(k)}(0)}{k!}$ を書き出してみます。'],
            sol: [[t`Every coefficient is $0$, so the series is $0 + 0x + 0x^2 + \dots$ and its sum is $0$ for every $x$.`, t`係数はすべて $0$ なので級数は $0 + 0x + 0x^2 + \dots$ で、どの $x$ でも和は $0$ です。`],
              [t`But $f(${xv}) = ${d4(Math.exp(-1 / (xv * xv)))} \ne 0$: the series converges everywhere, to the wrong function. Smooth does not mean analytic.`, t`しかし $f(${xv}) = ${d4(Math.exp(-1 / (xv * xv)))} \ne 0$ です。級数はいたるところで収束しますが、収束先は違う関数です。滑らかであっても解析的とは限りません。`]],
            set: { fn: 4, a: 0, n: 10, x: xv },
          };
        }
        const xv = r.pick([1.2, 1.5, 2, 0.8, 0.5]), conv = xv < 1;
        return {
          q: [t`Does the Maclaurin series $1 - x^2 + x^4 - x^6 + \dots$ of $\frac{1}{1 + x^2}$ converge at $x = ${xv}$, where the function is perfectly smooth?`, t`$\frac{1}{1 + x^2}$ のマクローリン級数 $1 - x^2 + x^4 - x^6 + \dots$ は、関数が完全に滑らかな $x = ${xv}$ で収束しますか。`],
          a: { type: 'choice', opts: [['Yes', 'はい'], ['No', 'いいえ']], v: conv ? 0 : 1, fixed: true },
          hint: ['Find the radius of convergence from the complex singularities.', '複素数の特異点から収束半径を求めます。'],
          sol: [[t`The poles at $\pm i$ are at distance $1$ from $0$, so the radius of convergence is $1$.`, t`極 $\pm i$ は $0$ から距離 $1$ にあるので、収束半径は $1$ です。`],
            [conv ? t`$|${xv}| < 1$, so the geometric series in $-x^2$ converges, to $${d4(1 / (1 + xv * xv))}$.` : t`$|${xv}| \ge 1$, so the terms $(-x^2)^k$ do not tend to $0$ and the series diverges, although $\frac{1}{1 + x^2}$ is smooth on the whole real line.`, conv ? t`$|${xv}| < 1$ なので $-x^2$ の等比級数は収束し、和は $${d4(1 / (1 + xv * xv))}$ です。` : t`$|${xv}| \ge 1$ なので項 $(-x^2)^k$ は $0$ に近づかず、級数は発散します。$\frac{1}{1 + x^2}$ は実軸全体で滑らかなのにです。`]],
          set: { fn: 3, a: 0, n: 12, x: xv },
        };
      }
      const a = r.step(0.5, 3, 0.5), R = Math.hypot(1, a), k2 = n(1 + a * a);
      return {
        q: [t`About which center $a > 0$ does the Taylor series of $\frac{1}{1 + x^2}$ have radius of convergence $\sqrt{${k2}}$?`, t`$\frac{1}{1 + x^2}$ のテイラー級数の収束半径が $\sqrt{${k2}}$ になる中心 $a > 0$ はどこですか。`],
        a: { type: 'num', v: a },
        hint: ['The radius is the distance from $a$ to $\\pm i$.', '収束半径は $a$ から $\\pm i$ までの距離です。'],
        sol: [[t`$R(a) = |a - i| = \sqrt{1 + a^2}$.`, t`$R(a) = |a - i| = \sqrt{1 + a^2}$ です。`],
          [t`$\sqrt{1 + a^2} = \sqrt{${k2}}$ gives $a = ${a}$: moving the center away from $0$ moves it away from the poles, and the interval of convergence grows.`, t`$\sqrt{1 + a^2} = \sqrt{${k2}}$ から $a = ${a}$ です。中心を $0$ から遠ざけると極からも遠ざかり、収束区間が広がります。`]],
        set: { fn: 3, a, n: 8, x: Math.round((a + R * 0.5) * 100) / 100 },
      };
    },
  ];

  /* ---------------- mvt-lhopital ---------------- */
  const omc = (x) => 2 * Math.sin(x / 2) ** 2;
  Q['mvt-lhopital'] = [
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const k = r.nz(-5, 5), m = r.nz(-5, 5);
        return {
          q: [t`Find $\displaystyle\lim_{x \to 0} \frac{e^{${cf(k)}x} - 1}{\sin(${cf(m)}x)}$.`, t`$\displaystyle\lim_{x \to 0} \frac{e^{${cf(k)}x} - 1}{\sin(${cf(m)}x)}$ を求めてください。`],
          a: { type: 'num', v: k / m, show: frac(k, m) },
          hint: ['Both parts vanish at $0$: differentiate top and bottom.', '分子も分母も $0$ で $0$ になります。それぞれを微分します。'],
          sol: [[t`The form is $\frac00$; the derivatives are $${cf(k)}e^{${cf(k)}x}$ and $${cf(m)}\cos(${cf(m)}x)$.`, t`$\frac00$ の形で、導関数は $${cf(k)}e^{${cf(k)}x}$ と $${cf(m)}\cos(${cf(m)}x)$ です。`],
            [t`Their ratio at $0$ is $\frac{${k}}{${m}} = ${frac(k, m)}$, and L'Hôpital's rule makes this the limit.`, t`それらの $0$ での比は $\frac{${k}}{${m}} = ${frac(k, m)}$ で、ロピタルの定理によりこれが極限です。`]],
        };
      }
      if (form === 1) {
        const k = r.int(2, 6);
        return {
          q: [t`Find $\displaystyle\lim_{x \to 1} \frac{\ln x}{x^{${k}} - 1}$.`, t`$\displaystyle\lim_{x \to 1} \frac{\ln x}{x^{${k}} - 1}$ を求めてください。`],
          a: { type: 'num', v: 1 / k, show: frac(1, k) },
          hint: ['Differentiate numerator and denominator.', '分子と分母を微分します。'],
          sol: [[t`At $x = 1$ both vanish. The derivatives are $\frac1x$ and $${cf(k)}x^{${k - 1}}$.`, t`$x = 1$ でどちらも $0$ です。導関数は $\frac1x$ と $${cf(k)}x^{${k - 1}}$ です。`],
            [t`At $x = 1$ their ratio is $\frac{1}{${k}}$, so the limit is $${frac(1, k)}$.`, t`$x = 1$ での比は $\frac{1}{${k}}$ なので、極限は $${frac(1, k)}$ です。`]],
        };
      }
      if (form === 2) {
        const k = r.int(1, 6);
        return {
          q: [t`Find $\displaystyle\lim_{x \to 0} \frac{1 - \cos(${cf(k)}x)}{x^2}$.`, t`$\displaystyle\lim_{x \to 0} \frac{1 - \cos(${cf(k)}x)}{x^2}$ を求めてください。`],
          a: { type: 'num', v: (k * k) / 2, show: frac(k * k, 2) },
          hint: ['Apply the rule twice.', '定理を二回使います。'],
          sol: [[t`First: $\frac{${cf(k)}\sin(${cf(k)}x)}{2x}$, still $\frac00$. Second: $\frac{${cf(k * k)}\cos(${cf(k)}x)}{2}$.`, t`一回目で $\frac{${cf(k)}\sin(${cf(k)}x)}{2x}$ となり、まだ $\frac00$ です。二回目で $\frac{${cf(k * k)}\cos(${cf(k)}x)}{2}$ となります。`],
            [t`At $0$ this is $${frac(k * k, 2)}$${k === 1 ? ': the slope of the curve $(t^2, 1 - \\cos t)$ at the origin in the figure' : ''}.`, t`$0$ ではこれは $${frac(k * k, 2)}$ です${k === 1 ? '。図の曲線 $(t^2, 1 - \\cos t)$ の原点での傾きです' : ''}。`]],
          ...(k === 1 ? { set: { fn: 0, x: 0.3 } } : {}),
        };
      }
      const b = r.int(2, 9);
      return {
        q: [t`Find $\displaystyle\lim_{x \to 0} \frac{${b}^x - 1}{x}$. Give 4 decimals.`, t`$\displaystyle\lim_{x \to 0} \frac{${b}^x - 1}{x}$ を求めてください。小数第 4 位まで答えてください。`],
        a: { type: 'num', v: Math.log(b), tol: 6e-5, show: t`\ln ${b}` },
        hint: ['$\\frac{d}{dx} b^x = b^x \\ln b$.', '$\\frac{d}{dx} b^x = b^x \\ln b$ です。'],
        sol: [[t`Both parts vanish at $0$; the derivatives are $${b}^x\ln ${b}$ and $1$.`, t`どちらも $0$ で $0$ になり、導関数は $${b}^x\ln ${b}$ と $1$ です。`],
          [t`So the limit is $\ln ${b} = ${d4(Math.log(b))}$, the slope of $${b}^x$ at $0$.`, t`したがって極限は $\ln ${b} = ${d4(Math.log(b))}$ で、$${b}^x$ の $0$ での傾きです。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        let p, q; do { p = r.int(2, 6); q = r.int(1, 5); } while (q >= p);
        const x = r.int(1, 5), c = x * (q / p) ** (1 / (p - q));
        return {
          q: [t`Cauchy's mean value theorem for $f(t) = t^{${p}}$ and $g(t) = t^{${q}}$ on $[0, ${x}]$ gives a point $c$ with $\frac{f(${x})}{g(${x})} = \frac{f'(c)}{g'(c)}$. Find $c$. Give 4 decimals.`, t`$[0, ${x}]$ 上の $f(t) = t^{${p}}$ と $g(t) = t^{${q}}$ にコーシーの平均値の定理を使うと、$\frac{f(${x})}{g(${x})} = \frac{f'(c)}{g'(c)}$ となる点 $c$ が得られます。$c$ を求めてください。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: c, tol: 6e-5 },
          hint: ['$\\frac{f\'}{g\'} = \\frac{p}{q}t^{p-q}$.', '$\\frac{f\'}{g\'} = \\frac{p}{q}t^{p-q}$ です。'],
          sol: [[t`$\frac{f(${x})}{g(${x})} = ${x}^{${p - q}} = ${x ** (p - q)}$ and $\frac{f'(c)}{g'(c)} = \frac{${p}}{${q}}c^{${p - q}}$.`, t`$\frac{f(${x})}{g(${x})} = ${x}^{${p - q}} = ${x ** (p - q)}$、$\frac{f'(c)}{g'(c)} = \frac{${p}}{${q}}c^{${p - q}}$ です。`],
            [t`So $c^{${p - q}} = \frac{${q}}{${p}}\cdot${x ** (p - q)}$ and $c = ${d4(c)}$, inside $(0, ${x})$ as promised.`, t`したがって $c^{${p - q}} = \frac{${q}}{${p}}\cdot${x ** (p - q)}$、$c = ${d4(c)}$ で、約束どおり $(0, ${x})$ の中にあります。`]],
        };
      }
      if (form === 1) {
        const which = r.int(0, 1), k = r.int(1, 4);
        const C = which ? { q: t`\frac{\tan(${cf(k)}x) - ${cf(k)}x}{x^3}`, v: k ** 3 / 3, s: frac(k ** 3, 3), e: t`\tan u - u \approx \frac{u^3}{3}` } : { q: t`\frac{${cf(k)}x - \sin(${cf(k)}x)}{x^3}`, v: k ** 3 / 6, s: frac(k ** 3, 6), e: t`u - \sin u \approx \frac{u^3}{6}` };
        return {
          q: [t`Find $\displaystyle\lim_{x \to 0} ${C.q}$.`, t`$\displaystyle\lim_{x \to 0} ${C.q}$ を求めてください。`],
          a: { type: 'num', v: C.v, show: C.s },
          hint: ['Three rounds of L\'Hôpital, or one Taylor expansion.', 'ロピタルの定理を三回、またはテイラー展開を一回使います。'],
          sol: [[t`With $u = ${cf(k)}x$, $${C.e}$, which three applications of the rule also give.`, t`$u = ${cf(k)}x$ とおくと $${C.e}$ で、定理を三回使っても同じになります。`],
            [t`So the quotient tends to $\frac{${k ** 3}}{${which ? 3 : 6}} = ${C.s}$.`, t`したがって商は $\frac{${k ** 3}}{${which ? 3 : 6}} = ${C.s}$ に近づきます。`]],
          ...(k === 1 && !which ? { set: { fn: 1, x: 0.5 } } : {}),
        };
      }
      const x = r.step(0.4, 2.8, 0.1), k = omc(x) / (x * x);
      let lo = 1e-9, hi = x; const g = (c) => Math.sin(c) / (2 * c) - k; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (g(m) > 0) lo = m; else hi = m; }
      const c = (lo + hi) / 2;
      return {
        q: [t`For $f(t) = 1 - \cos t$ and $g(t) = t^2$ on $[0, ${n(x, 1)}]$, find the Cauchy point $c$ with $\frac{\sin c}{2c} = \frac{1 - \cos ${n(x, 1)}}{${n(x, 1)}^2}$. Give 3 decimals.`, t`$[0, ${n(x, 1)}]$ 上の $f(t) = 1 - \cos t$ と $g(t) = t^2$ について、$\frac{\sin c}{2c} = \frac{1 - \cos ${n(x, 1)}}{${n(x, 1)}^2}$ となるコーシーの点 $c$ を求めてください。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: c, tol: 6e-4 },
        hint: ['$\\frac{\\sin c}{2c}$ decreases on $(0, \\pi)$, so bisect.', '$\\frac{\\sin c}{2c}$ は $(0, \\pi)$ で減少するので、二分法を使います。'],
        sol: [[t`The chord slope is $\frac{1 - \cos ${n(x, 1)}}{${n(x * x, 2)}} = ${d4(k)}$.`, t`弦の傾きは $\frac{1 - \cos ${n(x, 1)}}{${n(x * x, 2)}} = ${d4(k)}$ です。`],
          [t`Solving $\frac{\sin c}{2c} = ${d4(k)}$ on $(0, ${n(x, 1)})$ gives $c = ${n(c, 4)}$, about $${n(c / x, 3)}$ of the way along; for small $x$ the ratio tends to $\frac{1}{\sqrt2} \approx 0.707$.`, t`$(0, ${n(x, 1)})$ で $\frac{\sin c}{2c} = ${d4(k)}$ を解くと $c = ${n(c, 4)}$ で、区間のおよそ $${n(c / x, 3)}$ の位置です。$x$ が小さいとこの比は $\frac{1}{\sqrt2} \approx 0.707$ に近づきます。`]],
        set: { fn: 0, x },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        return {
          q: [t`$\frac{f(x)}{g(x)} = \frac{x^2\sin(1/x)}{\sin x}$ near $0$: the ratio of derivatives $\frac{2x\sin(1/x) - \cos(1/x)}{\cos x}$ has no limit. What is $\lim_{x \to 0}\frac{f(x)}{g(x)}$?`, t`$0$ の近くの $\frac{f(x)}{g(x)} = \frac{x^2\sin(1/x)}{\sin x}$ について、導関数の比 $\frac{2x\sin(1/x) - \cos(1/x)}{\cos x}$ は極限をもちません。$\lim_{x \to 0}\frac{f(x)}{g(x)}$ はどうなりますか。`],
          a: { type: 'choice', opts: [['It exists and equals $0$', '存在して $0$ に等しい'], ['It does not exist, because $f\'/g\'$ has no limit', '$f\'/g\'$ が極限をもたないので存在しない'], ['It exists and equals $1$', '存在して $1$ に等しい'], ['It does not exist, because $\\sin(1/x)$ oscillates', '$\\sin(1/x)$ が振動するので存在しない']], v: 0 },
          hint: ['Split the quotient as $\\frac{x}{\\sin x}\\cdot x\\sin\\frac1x$.', '商を $\\frac{x}{\\sin x}\\cdot x\\sin\\frac1x$ に分けます。'],
          sol: [[t`$\frac{x}{\sin x} \to 1$ and $|x\sin\frac1x| \le |x| \to 0$, so the quotient tends to $0$.`, t`$\frac{x}{\sin x} \to 1$、$|x\sin\frac1x| \le |x| \to 0$ なので、商は $0$ に近づきます。`],
            [t`L'Hôpital's rule only runs one way: a limit of $\frac{f'}{g'}$ forces the same limit of $\frac fg$, but $\frac fg$ can converge when $\frac{f'}{g'}$ does not.`, t`ロピタルの定理は一方向にしか働きません。$\frac{f'}{g'}$ に極限があれば $\frac fg$ も同じ極限をもちますが、$\frac{f'}{g'}$ が収束しなくても $\frac fg$ が収束することはあります。`]],
          set: { fn: 4, x: 0.3 },
        };
      }
      if (form === 1) {
        let p, q; do { p = r.int(2, 5); q = r.int(1, 4); } while (q >= p);
        const ratio = (q / p) ** (1 / (p - q));
        return {
          q: [t`For $f(t) = t^{${p}}$ and $g(t) = t^{${q}}$ on $[0, x]$, find the Cauchy point $c$ as a function of $x$.`, t`$[0, x]$ 上の $f(t) = t^{${p}}$ と $g(t) = t^{${q}}$ について、コーシーの点 $c$ を $x$ の関数として求めてください。`],
          a: { type: 'expr', v: `x*(${q}/${p})^(1/${p - q})`, vars: ['x'], lhs: ['$c =$', '$c =$'] },
          hint: ['Set $x^{p-q} = \\frac pq c^{p-q}$.', '$x^{p-q} = \\frac pq c^{p-q}$ とおきます。'],
          sol: [[t`$\frac{f(x)}{g(x)} = x^{${p - q}}$ and $\frac{f'(c)}{g'(c)} = \frac{${p}}{${q}}c^{${p - q}}$.`, t`$\frac{f(x)}{g(x)} = x^{${p - q}}$、$\frac{f'(c)}{g'(c)} = \frac{${p}}{${q}}c^{${p - q}}$ です。`],
            [t`So $c = x\left(\frac{${q}}{${p}}\right)^{1/${p - q}} \approx ${d4(ratio)}\,x$: a fixed fraction of the interval, which is why $c \to 0$ as $x \to 0$ and the two ratios share their limit.`, t`したがって $c = x\left(\frac{${q}}{${p}}\right)^{1/${p - q}} \approx ${d4(ratio)}\,x$ で、区間の一定の割合の位置です。そのため $x \to 0$ で $c \to 0$ となり、二つの比が同じ極限をもちます。`]],
        };
      }
      if (form === 2) {
        const k = r.int(1, 6), K = (k * k) / 2;
        return {
          q: [t`Find $k > 0$ such that $\displaystyle\lim_{x \to 0} \frac{1 - \cos(kx)}{x^2} = ${frac(k * k, 2)}$.`, t`$\displaystyle\lim_{x \to 0} \frac{1 - \cos(kx)}{x^2} = ${frac(k * k, 2)}$ となる $k > 0$ を求めてください。`],
          a: { type: 'num', v: k },
          hint: ['First compute the limit as a function of $k$.', 'まず極限を $k$ の関数として求めます。'],
          sol: [[t`Two applications of the rule give $\frac{k^2\cos(kx)}{2} \to \frac{k^2}{2}$.`, t`定理を二回使うと $\frac{k^2\cos(kx)}{2} \to \frac{k^2}{2}$ です。`],
            [t`$\frac{k^2}{2} = ${n(K)}$ gives $k^2 = ${k * k}$ and $k = ${k}$.`, t`$\frac{k^2}{2} = ${n(K)}$ から $k^2 = ${k * k}$、$k = ${k}$ です。`]],
        };
      }
      const which = r.int(0, 1);
      if (which === 0) {
        return {
          q: [t`Find $\displaystyle\lim_{x \to 0}\left(\frac{1}{\sin^2 x} - \frac{1}{x^2}\right)$.`, t`$\displaystyle\lim_{x \to 0}\left(\frac{1}{\sin^2 x} - \frac{1}{x^2}\right)$ を求めてください。`],
          a: { type: 'num', v: 1 / 3, show: t`\tfrac13` },
          hint: ['Combine into one fraction $\\frac{x^2 - \\sin^2 x}{x^2\\sin^2 x}$, then expand.', '一つの分数 $\\frac{x^2 - \\sin^2 x}{x^2\\sin^2 x}$ にまとめてから展開します。'],
          sol: [[t`$\sin^2 x = x^2 - \frac{x^4}{3} + O(x^6)$, so the numerator is $\frac{x^4}{3} + O(x^6)$ and the denominator is $x^4 + O(x^6)$.`, t`$\sin^2 x = x^2 - \frac{x^4}{3} + O(x^6)$ なので、分子は $\frac{x^4}{3} + O(x^6)$、分母は $x^4 + O(x^6)$ です。`],
            [t`The limit is $\frac13$; L'Hôpital would need four rounds, which is why expansions are usually quicker.`, t`極限は $\frac13$ です。ロピタルの定理では四回必要で、展開の方がたいてい速いのはそのためです。`]],
        };
      }
      const k = r.int(1, 3);
      return {
        q: [t`Find $\displaystyle\lim_{x \to 0} \frac{e^{${cf(k)}x} - 1 - ${cf(k)}x - \frac{${cf(k * k)}x^2}{2}}{x^3}$.`, t`$\displaystyle\lim_{x \to 0} \frac{e^{${cf(k)}x} - 1 - ${cf(k)}x - \frac{${cf(k * k)}x^2}{2}}{x^3}$ を求めてください。`],
        a: { type: 'num', v: k ** 3 / 6, show: frac(k ** 3, 6) },
        hint: ['Each application of the rule removes one term of the numerator.', '定理を一回使うごとに、分子の項が一つ消えます。'],
        sol: [[t`Three applications give $\frac{${cf(k ** 3)}e^{${cf(k)}x}}{6}$.`, t`三回使うと $\frac{${cf(k ** 3)}e^{${cf(k)}x}}{6}$ になります。`],
          [t`At $0$ this is $${frac(k ** 3, 6)}$, the coefficient of $x^3$ in the Taylor series of $e^{${cf(k)}x}$.`, t`$0$ ではこれは $${frac(k ** 3, 6)}$ で、$e^{${cf(k)}x}$ のテイラー級数の $x^3$ の係数です。`]],
      };
    },
  ];
})();
