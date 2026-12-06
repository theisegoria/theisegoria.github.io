'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, frac, terms } = P.util;
  const t = String.raw;
  const d4 = (x) => n(x, 4);
  const sgn = (x) => (x < 0 ? t`- ${-x}` : t`+ ${x}`);
  // a x + b, written without 1x or + 0
  const lin = (a, b, v = 'x') => `${a === 1 ? '' : a === -1 ? '-' : a}${v}${b ? ` ${sgn(b)}` : ''}`;
  const r2 = (x) => Math.round(x * 100) / 100;
  const xm = (a, v = 'x') => (a < 0 ? `${v} + ${-a}` : a === 0 ? v : `${v} - ${a}`);
  const cf = (c) => (c === 1 ? '' : c === -1 ? '-' : String(c));

  /* ---------------- calc1-limits ---------------- */
  Q['calc1-limits'] = [
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const a = r.nz(-6, 6), A = a * a;
        return {
          q: [t`Find $\displaystyle\lim_{x \to ${a}} \frac{x^2 - ${A}}{x ${sgn(-a)}}$.`, t`$\displaystyle\lim_{x \to ${a}} \frac{x^2 - ${A}}{x ${sgn(-a)}}$ を求めてください。`],
          a: { type: 'num', v: 2 * a },
          hint: ['Factor the numerator; the value at the point itself does not matter.', '分子を因数分解します。その点での値そのものは関係ありません。'],
          sol: [[t`For $x \ne ${a}$, $\frac{x^2 - ${A}}{x ${sgn(-a)}} = \frac{(x ${sgn(-a)})(x ${sgn(a)})}{x ${sgn(-a)}} = x ${sgn(a)}$.`, t`$x \ne ${a}$ では $\frac{x^2 - ${A}}{x ${sgn(-a)}} = \frac{(x ${sgn(-a)})(x ${sgn(a)})}{x ${sgn(-a)}} = x ${sgn(a)}$ です。`],
            [t`The limit only looks at $x \ne ${a}$, so it is $${a} ${sgn(a)} = ${2 * a}$, although the expression has no value at $x = ${a}$: a removable discontinuity.`, t`極限は $x \ne ${a}$ だけを見るので、式が $x = ${a}$ で定義されていなくても、極限は $${a} ${sgn(a)} = ${2 * a}$ です。これは除去可能な不連続点です。`]],
        };
      }
      if (form === 1) {
        const k = r.nz(-7, 7), m = r.int(1, 6);
        return {
          q: [t`Find $\displaystyle\lim_{x \to 0} \frac{\sin(${k}x)}{${m === 1 ? '' : m}x}$.`, t`$\displaystyle\lim_{x \to 0} \frac{\sin(${k}x)}{${m === 1 ? '' : m}x}$ を求めてください。`],
          a: { type: 'num', v: k / m, show: frac(k, m) },
          hint: ['Use $\\lim_{u \\to 0} \\frac{\\sin u}{u} = 1$ with $u = kx$.', '$u = kx$ として $\\lim_{u \\to 0} \\frac{\\sin u}{u} = 1$ を使います。'],
          sol: [[t`Write $\frac{\sin(${k}x)}{${m === 1 ? '' : m}x} = \frac{${k}}{${m}} \cdot \frac{\sin(${k}x)}{${k}x}$.`, t`$\frac{\sin(${k}x)}{${m === 1 ? '' : m}x} = \frac{${k}}{${m}} \cdot \frac{\sin(${k}x)}{${k}x}$ と書きます。`],
            [t`As $x \to 0$, $u = ${k}x \to 0$ and $\frac{\sin u}{u} \to 1$, so the limit is $${frac(k, m)}$.`, t`$x \to 0$ のとき $u = ${k}x \to 0$ で $\frac{\sin u}{u} \to 1$ なので、極限は $${frac(k, m)}$ です。`]],
        };
      }
      if (form === 2) {
        const c = r.int(-3, 3), p = r.nz(-4, 4), q0 = r.int(-5, 5), s = r.nz(-4, 4), same = r.chance(0.5);
        const left = p * c + q0, q2 = same ? left - s * c : left - s * c + r.nz(-3, 3), right = s * c + q2;
        return {
          q: [t`Let $f(x) = ${lin(p, q0)}$ for $x < ${c}$ and $f(x) = ${lin(s, q2)}$ for $x \ge ${c}$. Does $\lim_{x \to ${c}} f(x)$ exist?`, t`$x < ${c}$ で $f(x) = ${lin(p, q0)}$、$x \ge ${c}$ で $f(x) = ${lin(s, q2)}$ とします。$\lim_{x \to ${c}} f(x)$ は存在しますか。`],
          a: { type: 'choice', opts: [['Yes', 'はい'], ['No', 'いいえ']], v: same ? 0 : 1, fixed: true },
          hint: ['Compare the limits from the left and from the right.', '左からの極限と右からの極限を比べます。'],
          sol: [[t`From the left, $f(x) \to ${p} \cdot ${c < 0 ? `(${c})` : c} ${sgn(q0)} = ${left}$; from the right, $f(x) \to ${s} \cdot ${c < 0 ? `(${c})` : c} ${sgn(q2)} = ${right}$.`, t`左からは $f(x) \to ${p} \cdot ${c < 0 ? `(${c})` : c} ${sgn(q0)} = ${left}$、右からは $f(x) \to ${s} \cdot ${c < 0 ? `(${c})` : c} ${sgn(q2)} = ${right}$ です。`],
            same ? [t`The one-sided limits agree, so the limit exists and equals $${left}$; here it also equals $f(${c})$, so $f$ is continuous at $${c}$.`, t`片側極限が一致するので極限は存在し、$${left}$ です。これは $f(${c})$ にも等しいので、$f$ は $${c}$ で連続です。`]
              : [t`The one-sided limits differ, $${left} \ne ${right}$: a jump. No band narrower than the jump can hold values from both sides, so there is no limit.`, t`片側極限が $${left} \ne ${right}$ と異なり、跳びがあります。跳びより狭い帯は両側の値を同時に含めないので、極限はありません。`]],
        };
      }
      const a = r.pick([0.5, 1, 1.5]), eps = r.step(0.1, 1, 0.05), x = Math.sqrt(a * a + eps);
      return {
        q: [t`For $f(x) = x^2$ near $a = ${a}$ with $L = ${a * a}$ and $\varepsilon = ${eps}$, at which $x > ${a}$ does the graph first leave the band $|f(x) - L| < \varepsilon$? Give 4 decimals.`, t`$f(x) = x^2$ を $a = ${a}$ の近くで、$L = ${a * a}$、$\varepsilon = ${eps}$ として考えます。グラフが帯 $|f(x) - L| < \varepsilon$ から最初に出る $x > ${a}$ はどこですか。小数第 4 位まで答えてください。`],
        a: { type: 'num', v: x, tol: 6e-5, show: t`\sqrt{${n(a * a + eps, 4)}}` },
        hint: ['On the right of $a$ the graph rises; it leaves the band at the top edge.', '$a$ の右ではグラフは上がるので、帯の上の縁で外に出ます。'],
        sol: [[t`For $x > ${a}$, $x^2$ increases, so it leaves the band where $x^2 = L + \varepsilon = ${n(a * a + eps, 4)}$.`, t`$x > ${a}$ では $x^2$ は増加するので、$x^2 = L + \varepsilon = ${n(a * a + eps, 4)}$ で帯を出ます。`],
          [t`So $x = \sqrt{${n(a * a + eps, 4)}} = ${d4(x)}$, and the right-hand distance is $${d4(x - a)}$, a candidate for $\delta$.`, t`したがって $x = \sqrt{${n(a * a + eps, 4)}} = ${d4(x)}$ で、右側の距離 $${d4(x - a)}$ が $\delta$ の候補になります。`]],
        set: { fn: 0, a, eps, off: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const m = r.nz(-6, 6), b = r.int(-5, 5), a = r.int(-3, 3), eps = r.pick([0.1, 0.03, 0.06, 0.12, 0.3]);
        const dl = eps / Math.abs(m);
        return {
          q: [t`For $f(x) = ${lin(m, b)}$ at $a = ${a}$ and $\varepsilon = ${eps}$, what is the largest $\delta$ such that $0 < |${xm(a)}| < \delta$ implies $|f(x) - f(${a})| < \varepsilon$?`, t`$f(x) = ${lin(m, b)}$、$a = ${a}$、$\varepsilon = ${eps}$ について、$0 < |${xm(a)}| < \delta$ ならば $|f(x) - f(${a})| < \varepsilon$ となる最大の $\delta$ はいくらですか。`],
          a: { type: 'num', v: dl, show: frac(Math.round(eps * 100), Math.abs(m) * 100) },
          hint: ['$|f(x) - f(a)| = |m|\\,|x - a|$ for a straight line.', '直線では $|f(x) - f(a)| = |m|\\,|x - a|$ です。'],
          sol: [[t`$|f(x) - f(${a})| = |${m}(${xm(a)})| = ${Math.abs(m)}\,|${xm(a)}|$.`, t`$|f(x) - f(${a})| = |${m}(${xm(a)})| = ${Math.abs(m)}\,|${xm(a)}|$ です。`],
            [t`This is below $${eps}$ exactly when $|${xm(a)}| < ${eps}/${Math.abs(m)} = ${d4(dl)}$, so $\delta = ${d4(dl)}$: the steeper the line, the smaller $\delta$.`, t`これが $${eps}$ 未満になるのはちょうど $|${xm(a)}| < ${eps}/${Math.abs(m)} = ${d4(dl)}$ のときなので、$\delta = ${d4(dl)}$ です。直線が急なほど $\delta$ は小さくなります。`]],
        };
      }
      if (form === 1) {
        const a = r.pick([0.5, 1, 1.5, -0.5, -1, -1.5]), eps = r.step(0.05, 0.6, 0.05), A = Math.abs(a);
        const dR = Math.sqrt(a * a + eps) - A, dL = a * a > eps ? A - Math.sqrt(a * a - eps) : Infinity, dl = Math.min(dR, dL);
        return {
          q: [t`For $f(x) = x^2$ at $a = ${a}$ with $L = ${a * a}$ and $\varepsilon = ${eps}$, find the largest $\delta$. Give 4 decimals.`, t`$f(x) = x^2$、$a = ${a}$、$L = ${a * a}$、$\varepsilon = ${eps}$ について、最大の $\delta$ を求めてください。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: dl, tol: 6e-5 },
          hint: ['Find where $x^2 = L \\pm \\varepsilon$ on both sides of $a$ and take the nearer one.', '$a$ の両側で $x^2 = L \\pm \\varepsilon$ となる点を求め、近い方をとります。'],
          sol: [[t`Moving away from $0$ the graph leaves the band where $x^2 = ${n(a * a + eps, 4)}$, at distance $\sqrt{${n(a * a + eps, 4)}} - ${A} = ${d4(dR)}$ from $a$.`, t`$0$ から遠ざかる側では、グラフは $x^2 = ${n(a * a + eps, 4)}$ で帯を出ます。$a$ からの距離は $\sqrt{${n(a * a + eps, 4)}} - ${A} = ${d4(dR)}$ です。`],
            [Number.isFinite(dL) ? t`Towards $0$ it leaves where $x^2 = ${n(a * a - eps, 4)}$, at distance $${A} - \sqrt{${n(a * a - eps, 4)}} = ${d4(dL)}$.` : t`Towards $0$ it never leaves: $L - \varepsilon = ${n(a * a - eps, 4)} < 0 \le x^2$.`, Number.isFinite(dL) ? t`$0$ に向かう側では $x^2 = ${n(a * a - eps, 4)}$ で出て、距離は $${A} - \sqrt{${n(a * a - eps, 4)}} = ${d4(dL)}$ です。` : t`$0$ に向かう側では外に出ません。$L - \varepsilon = ${n(a * a - eps, 4)} < 0 \le x^2$ だからです。`],
            [t`The smaller distance is $\delta = ${d4(dl)}$. Since $\sqrt{\ }$ is concave, the side away from $0$, where the graph is steeper, always wins.`, t`小さい方の距離が $\delta = ${d4(dl)}$ です。$\sqrt{\ }$ は上に凸なので、グラフが急な $0$ から遠い側がいつも小さくなります。`]],
          set: { fn: 0, a, eps, off: 0 },
        };
      }
      if (form === 2) {
        const len = r.pick([1, 2, 3, 4]), dd = r.int(2, 6);
        let k = 0; while (len / 2 ** k >= 10 ** -dd) k++;
        return {
          q: [t`Bisection starts on an interval of length $${len}$. How many steps are needed before the interval is shorter than $10^{-${dd}}$?`, t`二分法を長さ $${len}$ の区間から始めます。区間が $10^{-${dd}}$ より短くなるまでに何歩必要ですか。`],
          a: { type: 'int', v: k },
          hint: ['After $k$ steps the length is $\\frac{\\ell}{2^k}$.', '$k$ 歩後の長さは $\\frac{\\ell}{2^k}$ です。'],
          sol: [[t`After $k$ steps the length is $${len}/2^k$, and we need $2^k > ${len} \times 10^{${dd}}$.`, t`$k$ 歩後の長さは $${len}/2^k$ で、$2^k > ${len} \times 10^{${dd}}$ が必要です。`],
            [t`$2^{${k - 1}} = ${2 ** (k - 1)}$ is not enough and $2^{${k}} = ${2 ** k}$ is, so $${k}$ steps. Each step buys one binary digit, about $0.3$ decimal digits.`, t`$2^{${k - 1}} = ${2 ** (k - 1)}$ では足りず、$2^{${k}} = ${2 ** k}$ で足りるので $${k}$ 歩です。一歩ごとに 2 進数で 1 桁、10 進数ではおよそ $0.3$ 桁ずつ精度が上がります。`]],
        };
      }
      const N = r.pick([2, 3, 5, 6, 7]), q = N === 2 ? 2 : r.pick([N, 3]), K = 3;
      let p0 = 0, q0 = Math.max(q, Math.ceil(Math.sqrt(N))); const steps = [];
      for (let k = 0; k < K; k++) { const m = (p0 + q0) / 2; steps.push([m, m * m < N]); if (m * m < N) p0 = m; else q0 = m; }
      const Q0 = Math.max(q, Math.ceil(Math.sqrt(N)));
      return {
        q: [t`Apply three steps of bisection to $x^2 = ${N}$ on $[0, ${Q0}]$. What is the final interval $[p, q]$?`, t`$[0, ${Q0}]$ で $x^2 = ${N}$ に二分法を 3 歩使います。最後の区間 $[p, q]$ はどうなりますか。`],
        a: { type: 'tuple', v: [p0, q0], labels: ['$p$', '$q$'], tol: 1e-9 },
        hint: ['At each midpoint $m$, keep the half on which $x^2 - N$ still changes sign.', '各中点 $m$ で、$x^2 - N$ の符号がまだ変わる半分を残します。'],
        sol: steps.map(([m, low], i) => [t`Step ${i + 1}: $m = ${m}$, $m^2 = ${m * m} ${low ? '<' : '>'} ${N}$, so keep the ${low ? 'right' : 'left'} half.`, t`第 ${i + 1} 歩：$m = ${m}$、$m^2 = ${m * m} ${low ? '<' : '>'} ${N}$ なので、${low ? '右' : '左'}半分を残します。`]).concat([[t`The interval $[${p0}, ${q0}]$ has length $${Q0}/8$ and contains $\sqrt{${N}} = ${d4(Math.sqrt(N))}$.`, t`区間 $[${p0}, ${q0}]$ の長さは $${Q0}/8$ で、$\sqrt{${N}} = ${d4(Math.sqrt(N))}$ を含みます。`]]),
        set: N === 2 && Q0 === 2 ? { fn: 0, steps: 3 } : undefined,
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const c = r.nz(-3, 3), m = r.int(-5, 5), j = r.int(-4, 4), k = (c * c + j - m) / c;
        return {
          q: [t`For which $k$ is $f$ continuous, where $f(x) = kx ${sgn(m)}$ for $x < ${c}$ and $f(x) = x^2 ${sgn(j)}$ for $x \ge ${c}$?`, t`$x < ${c}$ で $f(x) = kx ${sgn(m)}$、$x \ge ${c}$ で $f(x) = x^2 ${sgn(j)}$ とします。$f$ が連続になる $k$ はいくらですか。`],
          a: { type: 'num', v: k, show: frac(c * c + j - m, c) },
          hint: ['Both pieces are continuous; only the join at $x = c$ matters. Match the one-sided limits.', 'どちらの部分も連続なので、つなぎ目 $x = c$ だけが問題です。片側極限を一致させます。'],
          sol: [[t`The left limit at $${c}$ is $${cf(c)}k ${sgn(m)}$ and the right limit (and value) is $${c * c} ${sgn(j)} = ${c * c + j}$.`, t`$${c}$ での左極限は $${cf(c)}k ${sgn(m)}$、右極限（と値）は $${c * c} ${sgn(j)} = ${c * c + j}$ です。`],
            [t`Setting them equal, $${cf(c)}k = ${c * c + j - m}$, so $k = ${frac(c * c + j - m, c)}$. Any other $k$ leaves a jump of size $|${cf(c)}k ${sgn(m - c * c - j)}|$.`, t`等しいとおくと $${cf(c)}k = ${c * c + j - m}$ なので、$k = ${frac(c * c + j - m, c)}$ です。それ以外の $k$ では大きさ $|${cf(c)}k ${sgn(m - c * c - j)}|$ の跳びが残ります。`]],
        };
      }
      if (form === 1) {
        const L = r.pick([-0.4, -0.3, -0.2, -0.1, 0.1, 0.2, 0.3, 0.4, 0]), th = 1 + Math.abs(L);
        return {
          q: [t`For $f(x) = \sin\frac1x$ at $a = 0$ with the candidate $L = ${L}$, a $\delta$ exists exactly when $\varepsilon$ is greater than some threshold. What is the threshold?`, t`$f(x) = \sin\frac1x$ を $a = 0$、候補 $L = ${L}$ で考えます。$\delta$ が存在するのは、$\varepsilon$ がある閾値より大きいときに限ります。その閾値はいくらですか。`],
          a: { type: 'num', v: th },
          hint: ['Every neighbourhood of $0$ contains points where $\\sin\\frac1x = 1$ and points where it equals $-1$.', '$0$ のどんな近傍にも、$\\sin\\frac1x = 1$ となる点と $-1$ となる点があります。'],
          sol: [[t`In every interval $(0, \delta)$, $\sin\frac1x$ takes the values $1$ and $-1$ (at $x = \frac{1}{(2k + 1/2)\pi}$ and $x = \frac{1}{(2k + 3/2)\pi}$).`, t`どんな区間 $(0, \delta)$ でも、$\sin\frac1x$ は値 $1$ と $-1$ をとります（$x = \frac{1}{(2k + 1/2)\pi}$ と $x = \frac{1}{(2k + 3/2)\pi}$ で）。`],
            [t`The band must contain both: $L + \varepsilon > 1$ and $L - \varepsilon < -1$, that is $\varepsilon > 1 + |L| = ${n(th, 2)}$. Then every $\delta$ works, since $|\sin\frac1x - L| \le 1 + |L|$ everywhere.`, t`帯は両方を含まなければならないので、$L + \varepsilon > 1$ かつ $L - \varepsilon < -1$、つまり $\varepsilon > 1 + |L| = ${n(th, 2)}$ です。このとき $|\sin\frac1x - L| \le 1 + |L|$ がどこでも成り立つので、どの $\delta$ でもかまいません。`],
            ['Since this works only for large $\\varepsilon$, never for every $\\varepsilon > 0$, the limit does not exist.', 'これは大きな $\\varepsilon$ でしか成り立たず、すべての $\\varepsilon > 0$ では成り立たないので、極限は存在しません。']],
          set: { fn: 3, a: 0, off: L, eps: r2(th) },
        };
      }
      if (form === 2) {
        const c = r.int(2, 5), eps = r.pick([0.1, 0.2, 0.5, 1]), dl = 2 * c * eps - eps * eps;
        return {
          q: [t`For $f(x) = \sqrt x$ at $a = ${c * c}$, so $L = ${c}$, and $\varepsilon = ${eps}$, find the largest $\delta$.`, t`$f(x) = \sqrt x$ を $a = ${c * c}$（したがって $L = ${c}$）、$\varepsilon = ${eps}$ で考えます。最大の $\delta$ を求めてください。`],
          a: { type: 'num', v: dl },
          hint: ['Solve $\\sqrt x = L \\pm \\varepsilon$ on each side and compare the distances to $a$.', '両側で $\\sqrt x = L \\pm \\varepsilon$ を解き、$a$ までの距離を比べます。'],
          sol: [[t`The graph leaves the band at $x = (${c} - ${eps})^2 = ${n((c - eps) ** 2, 4)}$ on the left and $x = (${c} + ${eps})^2 = ${n((c + eps) ** 2, 4)}$ on the right.`, t`グラフは左では $x = (${c} - ${eps})^2 = ${n((c - eps) ** 2, 4)}$、右では $x = (${c} + ${eps})^2 = ${n((c + eps) ** 2, 4)}$ で帯を出ます。`],
            [t`The distances are $2 \cdot ${c} \cdot ${eps} - ${eps}^2 = ${n(dl, 4)}$ and $2 \cdot ${c} \cdot ${eps} + ${eps}^2 = ${n(dl + 2 * eps * eps, 4)}$. The smaller is $\delta = ${n(dl, 4)}$: $\sqrt x$ is steeper on the left, so the left side decides.`, t`距離は $2 \cdot ${c} \cdot ${eps} - ${eps}^2 = ${n(dl, 4)}$ と $2 \cdot ${c} \cdot ${eps} + ${eps}^2 = ${n(dl + 2 * eps * eps, 4)}$ です。小さい方の $\delta = ${n(dl, 4)}$ が答えです。$\sqrt x$ は左側の方が急なので、左側で決まります。`]],
        };
      }
      const J = r.pick([1, 2, 3, 0.5, 1.5, 4]);
      return {
        q: [t`Let $f(x) = \frac x2$ for $x < 0$ and $f(x) = ${J} + \frac x2$ for $x \ge 0$. Over all candidates $L$, what is the smallest $\varepsilon_0$ such that every $\varepsilon > \varepsilon_0$ has a $\delta$ at $a = 0$, for a suitable $L$?`, t`$x < 0$ で $f(x) = \frac x2$、$x \ge 0$ で $f(x) = ${J} + \frac x2$ とします。適当な $L$ を選べば $a = 0$ で $\varepsilon > \varepsilon_0$ のすべてに $\delta$ が存在する、そのような最小の $\varepsilon_0$ はいくらですか。`],
        a: { type: 'num', v: J / 2 },
        hint: ['The band must eventually hold values near $0$ (from the left) and near the right-hand limit.', '帯は、（左からの）$0$ の近くの値と右極限の近くの値の両方を含まなければなりません。'],
        sol: [[t`The one-sided limits are $0$ and $${J}$. A band $(L - \varepsilon, L + \varepsilon)$ that contains values arbitrarily close to both needs $2\varepsilon > ${J}$, at best with $L = ${n(J / 2, 2)}$.`, t`片側極限は $0$ と $${J}$ です。両方にいくらでも近い値を含む帯 $(L - \varepsilon, L + \varepsilon)$ には $2\varepsilon > ${J}$ が必要で、最善は $L = ${n(J / 2, 2)}$ のときです。`],
          [t`So $\varepsilon_0 = ${n(J / 2, 2)}$, half the jump. For $\varepsilon \le ${n(J / 2, 2)}$ no $L$ wins, which is exactly why the limit does not exist.`, t`したがって $\varepsilon_0 = ${n(J / 2, 2)}$ で、跳びの半分です。$\varepsilon \le ${n(J / 2, 2)}$ ではどの $L$ も勝てず、これがまさに極限が存在しない理由です。`]],
        set: J === 1 ? { fn: 2, a: 0, off: 0, eps: 0.5 } : undefined,
      };
    },
  ];

  /* ---------------- calc1-derivative ---------------- */
  const cubicD = (x0, h) => x0 * x0 - 1 + x0 * h + (h * h) / 3; // secant slope of x^3/3 - x
  Q['calc1-derivative'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const x0 = r.nz(-5, 5), h = r.pick([0.1, 0.01, 0.5, -0.1, -0.01, 1, 2]), D = 2 * x0 + h;
        return {
          q: [t`For $f(x) = x^2$, compute the secant slope $\frac{f(x_0 + h) - f(x_0)}{h}$ at $x_0 = ${x0}$ with $h = ${h}$.`, t`$f(x) = x^2$ について、$x_0 = ${x0}$、$h = ${h}$ での割線の傾き $\frac{f(x_0 + h) - f(x_0)}{h}$ を計算してください。`],
          a: { type: 'num', v: D, tol: 1e-9 },
          hint: ['Expand $(x_0 + h)^2$ before dividing by $h$.', '$h$ で割る前に $(x_0 + h)^2$ を展開します。'],
          sol: [[t`$\frac{(x_0 + h)^2 - x_0^2}{h} = \frac{2x_0h + h^2}{h} = 2x_0 + h$.`, t`$\frac{(x_0 + h)^2 - x_0^2}{h} = \frac{2x_0h + h^2}{h} = 2x_0 + h$ です。`],
            [t`So the slope is $2 \cdot ${x0 < 0 ? `(${x0})` : x0} ${sgn(h)} = ${n(D, 4)}$. As $h \to 0$ it tends to $f'(${x0}) = ${2 * x0}$.`, t`したがって傾きは $2 \cdot ${x0 < 0 ? `(${x0})` : x0} ${sgn(h)} = ${n(D, 4)}$ です。$h \to 0$ で $f'(${x0}) = ${2 * x0}$ に近づきます。`]],
        };
      }
      if (form === 1) {
        const a = r.nz(-4, 4), b = r.int(-5, 5), c = r.int(-6, 6), d = r.int(-9, 9);
        const fT = terms([[a, 'x^3'], [b, 'x^2'], [c, 'x'], [d, '']]), dT = terms([[3 * a, 'x^2'], [2 * b, 'x'], [c, '']]) || '0';
        return {
          q: [t`Differentiate $f(x) = ${fT}$.`, t`$f(x) = ${fT}$ を微分してください。`],
          a: { type: 'expr', v: `${3 * a}*x^2+(${2 * b})*x+(${c})`, vars: ['x'], dom: { x: [-2, 2] }, lhs: ["$f'(x) =$", "$f'(x) =$"] },
          hint: ['Use $\\frac{d}{dx}x^k = kx^{k-1}$ term by term; constants differentiate to $0$.', '各項に $\\frac{d}{dx}x^k = kx^{k-1}$ を使います。定数の微分は $0$ です。'],
          sol: [[t`Term by term: $\frac{d}{dx}(${terms([[a, 'x^3']])}) = ${3 * a}x^2$, $\frac{d}{dx}(${terms([[b, 'x^2']]) || '0'}) = ${terms([[2 * b, 'x']]) || '0'}$, $\frac{d}{dx}(${terms([[c, 'x']]) || '0'}) = ${c}$, and the constant gives $0$.`, t`項ごとに $\frac{d}{dx}(${terms([[a, 'x^3']])}) = ${3 * a}x^2$、$\frac{d}{dx}(${terms([[b, 'x^2']]) || '0'}) = ${terms([[2 * b, 'x']]) || '0'}$、$\frac{d}{dx}(${terms([[c, 'x']]) || '0'}) = ${c}$ で、定数は $0$ です。`],
            [t`So $f'(x) = ${dT}$, the slope of the tangent at every $x$.`, t`したがって $f'(x) = ${dT}$ で、これが各 $x$ での接線の傾きです。`]],
        };
      }
      const x0 = r2(r.step(-2.4, 2.4, 0.2)), s = x0 * x0 - 1;
      return {
        q: [t`What is the slope of the tangent to $f(x) = \tfrac13x^3 - x$ at $x_0 = ${x0}$?`, t`$f(x) = \tfrac13x^3 - x$ の $x_0 = ${x0}$ での接線の傾きはいくらですか。`],
        a: { type: 'num', v: s, tol: 1e-9 },
        hint: ["The slope of the tangent is $f'(x_0)$.", "接線の傾きは $f'(x_0)$ です。"],
        sol: [[t`$f'(x) = x^2 - 1$, so $f'(${x0}) = ${n(x0 * x0, 4)} - 1 = ${n(s, 4)}$.`, t`$f'(x) = x^2 - 1$ なので、$f'(${x0}) = ${n(x0 * x0, 4)} - 1 = ${n(s, 4)}$ です。`],
          [s > 0 ? 'The slope is positive: $f$ is increasing there.' : s < 0 ? 'The slope is negative: $f$ is decreasing there.' : 'The slope is zero: this is a turning point.', s > 0 ? '傾きが正なので、そこで $f$ は増加しています。' : s < 0 ? '傾きが負なので、そこで $f$ は減少しています。' : '傾きが $0$ なので、ここは極値をとる点です。']],
        set: { fn: 0, x0, h: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        let x0, h, D, cs;
        do { x0 = r2(r.step(-2.4, 2.4, 0.1)); h = r2(r.step(-2, 2, 0.1)); } while (Math.abs(h) < 0.5 || Math.abs(x0 + h) > 2.6);
        D = cubicD(x0, h); const rt = Math.sqrt(D + 1), lo = Math.min(x0, x0 + h), hi = Math.max(x0, x0 + h);
        cs = [-rt, rt].filter((c) => c > lo + 1e-9 && c < hi - 1e-9);
        const c = Math.max(...cs);
        return {
          q: [t`For $f(x) = \tfrac13x^3 - x$ on the interval between $${x0}$ and $${r2(x0 + h)}$, find the point $c$ promised by the mean value theorem${cs.length > 1 ? ' (there are two; give the larger)' : ''}. Give 4 decimals.`, t`$f(x) = \tfrac13x^3 - x$ の $${x0}$ と $${r2(x0 + h)}$ の間の区間で、平均値の定理が保証する点 $c$ を求めてください${cs.length > 1 ? '（二つあるので大きい方）' : ''}。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: c, tol: 6e-5 },
          hint: ["Compute the secant slope $D$, then solve $f'(c) = c^2 - 1 = D$.", "割線の傾き $D$ を求め、$f'(c) = c^2 - 1 = D$ を解きます。"],
          sol: [[t`The secant slope is $D = x_0^2 - 1 + x_0h + \tfrac13h^2 = ${d4(D)}$ with $x_0 = ${x0}$, $h = ${h}$.`, t`割線の傾きは $x_0 = ${x0}$、$h = ${h}$ として $D = x_0^2 - 1 + x_0h + \tfrac13h^2 = ${d4(D)}$ です。`],
            [t`$c^2 - 1 = ${d4(D)}$ gives $c = \pm${d4(rt)}$, and ${cs.length > 1 ? 'both lie' : t`only $${d4(c)}$ lies`} in the open interval.`, t`$c^2 - 1 = ${d4(D)}$ から $c = \pm${d4(rt)}$ で、開区間に入るのは${cs.length > 1 ? '両方' : t` $${d4(c)}$ だけ`}です。`],
            [t`So $c = ${d4(c)}$: there the tangent is parallel to the secant.`, t`したがって $c = ${d4(c)}$ で、そこで接線は割線に平行です。`]],
          set: { fn: 0, x0, h },
        };
      }
      if (form === 1) {
        const p = r.int(1, 4), q = r.int(-6, 6), sg = r.sign(), wantMax = r.chance(0.5);
        const fT = sg > 0 ? terms([[1, 'x^3'], [-3 * p * p, 'x'], [q, '']]) : terms([[-1, 'x^3'], [3 * p * p, 'x'], [q, '']]);
        const ans = (sg > 0) === wantMax ? -p : p;
        return {
          q: [t`At which $x$ does $f(x) = ${fT}$ have its local ${wantMax ? 'maximum' : 'minimum'}?`, t`$f(x) = ${fT}$ が極${wantMax ? '大' : '小'}となる $x$ はいくらですか。`],
          a: { type: 'num', v: ans },
          hint: ["Solve $f'(x) = 0$, then use the sign of $f''$.", "$f'(x) = 0$ を解き、$f''$ の符号を使います。"],
          sol: [[t`$f'(x) = ${sg > 0 ? '' : '-'}3x^2 ${sg > 0 ? '-' : '+'} ${3 * p * p} = ${sg > 0 ? '' : '-'}3(x^2 - ${p * p})$, which vanishes at $x = \pm${p}$.`, t`$f'(x) = ${sg > 0 ? '' : '-'}3x^2 ${sg > 0 ? '-' : '+'} ${3 * p * p} = ${sg > 0 ? '' : '-'}3(x^2 - ${p * p})$ で、$x = \pm${p}$ で $0$ になります。`],
            [t`$f''(x) = ${sg > 0 ? '' : '-'}6x$: at $x = ${ans}$ it is $${6 * sg * ans}$, ${wantMax ? 'negative, so the graph is concave down there: a maximum' : 'positive, so the graph is concave up there: a minimum'}.`, t`$f''(x) = ${sg > 0 ? '' : '-'}6x$ は $x = ${ans}$ で $${6 * sg * ans}$ と${wantMax ? '負なので、グラフはそこで上に凸で極大です' : '正なので、グラフはそこで下に凸で極小です'}。`]],
        };
      }
      const k = r.int(2, 5), which = r.int(0, 2);
      const F = [
        { f: t`x^2 e^{${k}x}`, v: `(2*x+${k}*x^2)*exp(${k}*x)`, s: t`(2x + ${k}x^2)e^{${k}x}`, why: ['the product rule $(uv)\' = u\'v + uv\'$', '積の微分法 $(uv)\' = u\'v + uv\'$'] },
        { f: t`\sin(${k}x^2)`, v: `${2 * k}*x*cos(${k}*x^2)`, s: t`${2 * k}x\cos(${k}x^2)`, why: ['the chain rule $(g(u))\' = g\'(u)\\,u\'$', '連鎖律 $(g(u))\' = g\'(u)\\,u\'$'] },
        { f: t`\ln(x^2 + ${k})`, v: `2*x/(x^2+${k})`, s: t`\frac{2x}{x^2 + ${k}}`, why: ['the chain rule with $(\\ln u)\' = u\'/u$', '$(\\ln u)\' = u\'/u$ による連鎖律'] },
      ][which];
      return {
        q: [t`Differentiate $f(x) = ${F.f}$.`, t`$f(x) = ${F.f}$ を微分してください。`],
        a: { type: 'expr', v: F.v, vars: ['x'], dom: { x: [-1.2, 1.2] }, lhs: ["$f'(x) =$", "$f'(x) =$"] },
        hint: [`Use ${F.why[0]}.`, `${F.why[1]}を使います。`],
        sol: [[`Apply ${F.why[0]}.`, `${F.why[1]}を使います。`], [t`The result is $f'(x) = ${F.s}$.`, t`結果は $f'(x) = ${F.s}$ です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const p = r.int(0, 3), q = p + r.int(1, 4), c = Math.sqrt((p * p + p * q + q * q) / 3);
        return {
          q: [t`For $f(x) = x^3$ on $[${p}, ${q}]$, find the point $c$ of the mean value theorem. Give 4 decimals.`, t`$[${p}, ${q}]$ 上の $f(x) = x^3$ について、平均値の定理の点 $c$ を求めてください。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: c, tol: 6e-5, show: t`\sqrt{${frac(p * p + p * q + q * q, 3)}}` },
          hint: ['$\\frac{q^3 - p^3}{q - p} = p^2 + pq + q^2$.', '$\\frac{q^3 - p^3}{q - p} = p^2 + pq + q^2$ です。'],
          sol: [[t`The secant slope is $\frac{${q}^3 - ${p}^3}{${q} - ${p}} = ${p * p} + ${p * q} + ${q * q} = ${p * p + p * q + q * q}$.`, t`割線の傾きは $\frac{${q}^3 - ${p}^3}{${q} - ${p}} = ${p * p} + ${p * q} + ${q * q} = ${p * p + p * q + q * q}$ です。`],
            [t`$3c^2 = ${p * p + p * q + q * q}$ gives $c = \sqrt{${frac(p * p + p * q + q * q, 3)}} = ${d4(c)}$, which does lie in $(${p}, ${q})$, as the theorem promises.`, t`$3c^2 = ${p * p + p * q + q * q}$ から $c = \sqrt{${frac(p * p + p * q + q * q, 3)}} = ${d4(c)}$ で、定理のとおり $(${p}, ${q})$ に入っています。`]],
        };
      }
      if (form === 1) {
        const k = r.int(1, 3);
        return {
          q: [t`For $f(x) = |x^2 - ${k * k}|$, find the left and right derivatives at $x = ${k}$.`, t`$f(x) = |x^2 - ${k * k}|$ について、$x = ${k}$ での左微分係数と右微分係数を求めてください。`],
          a: { type: 'tuple', v: [-2 * k, 2 * k], labels: ["$f'_-$", "$f'_+$"] },
          hint: ['Remove the absolute value separately on each side of the corner.', '角の両側で別々に絶対値をはずします。'],
          sol: [[t`Just left of $${k}$, $x^2 < ${k * k}$, so $f(x) = ${k * k} - x^2$ with slope $-2x \to ${-2 * k}$.`, t`$${k}$ のすぐ左では $x^2 < ${k * k}$ なので $f(x) = ${k * k} - x^2$ で、傾きは $-2x \to ${-2 * k}$ です。`],
            [t`Just right, $f(x) = x^2 - ${k * k}$ with slope $2x \to ${2 * k}$. The one-sided slopes differ, so $f'(${k})$ does not exist although $f$ is continuous there.`, t`すぐ右では $f(x) = x^2 - ${k * k}$ で、傾きは $2x \to ${2 * k}$ です。片側の傾きが異なるので、$f$ はそこで連続ですが $f'(${k})$ は存在しません。`]],
          set: k === 1 ? { fn: 3, x0: 1, h: 0.5 } : undefined,
        };
      }
      if (form === 2) {
        const a = r.nz(-3, 3), b = r.int(-6, 6), c = r.int(-5, 5), d = r.int(-5, 5), xi = -b / (3 * a);
        const fT = terms([[a, 'x^3'], [b, 'x^2'], [c, 'x'], [d, '']]);
        return {
          q: [t`Where is the inflection point of $f(x) = ${fT}$?`, t`$f(x) = ${fT}$ の変曲点の $x$ 座標はいくらですか。`],
          a: { type: 'num', v: xi, show: frac(-b, 3 * a) },
          hint: ["An inflection point is where $f''$ changes sign.", "変曲点は $f''$ の符号が変わる点です。"],
          sol: [[t`$f''(x) = ${6 * a}x ${sgn(2 * b)}$, a line with non-zero slope, so it changes sign at its zero.`, t`$f''(x) = ${6 * a}x ${sgn(2 * b)}$ は傾きが $0$ でない直線なので、零点で符号が変わります。`],
            [t`$f''(x) = 0$ at $x = ${frac(-2 * b, 6 * a)}$: the concavity switches there. Every cubic has exactly one inflection point, at $-\frac{b}{3a}$.`, t`$x = ${frac(-2 * b, 6 * a)}$ で $f''(x) = 0$ となり、そこで凹凸が入れ替わります。三次関数には変曲点が $-\frac{b}{3a}$ にちょうど一つあります。`]],
        };
      }
      const k = r.nz(-4, 4);
      return {
        q: [t`For $f(x) = x^3$ at $x_0 = ${k}$, write the difference quotient $D(h) = \frac{f(x_0 + h) - f(x_0)}{h}$ as a polynomial in $h$.`, t`$f(x) = x^3$、$x_0 = ${k}$ について、差分商 $D(h) = \frac{f(x_0 + h) - f(x_0)}{h}$ を $h$ の多項式で表してください。`],
        a: { type: 'expr', v: `${3 * k * k}+(${3 * k})*h+h^2`, vars: ['h'], dom: { h: [-1.5, 1.5] }, lhs: ['$D(h) =$', '$D(h) =$'] },
        hint: ['Expand $(x_0 + h)^3 = x_0^3 + 3x_0^2h + 3x_0h^2 + h^3$.', '$(x_0 + h)^3 = x_0^3 + 3x_0^2h + 3x_0h^2 + h^3$ と展開します。'],
        sol: [[t`$(${k} + h)^3 - (${k})^3 = ${3 * k * k}h ${sgn(3 * k)}h^2 + h^3$.`, t`$(${k} + h)^3 - (${k})^3 = ${3 * k * k}h ${sgn(3 * k)}h^2 + h^3$ です。`],
          [t`Dividing by $h$: $D(h) = ${terms([[3 * k * k, ''], [3 * k, 'h'], [1, 'h^2']])}$, which is defined for $h \ne 0$ and tends to $f'(${k}) = ${3 * k * k}$ as $h \to 0$.`, t`$h$ で割ると $D(h) = ${terms([[3 * k * k, ''], [3 * k, 'h'], [1, 'h^2']])}$ で、$h \ne 0$ で定義され、$h \to 0$ で $f'(${k}) = ${3 * k * k}$ に近づきます。`]],
      };
    },
  ];

  /* ---------------- calc1-integral ---------------- */
  const LABF = [
    { tex: t`\cos t`, f: Math.cos, A: Math.sin, Atex: t`\sin X` },
    { tex: t`\frac{1}{1 + t}`, f: (x) => 1 / (1 + x), A: (x) => Math.log1p(x), Atex: t`\ln(1 + X)` },
    { tex: t`e^{-t^2}`, f: (x) => Math.exp(-x * x) },
  ];
  Q['calc1-integral'] = [
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const b = r.int(1, 6), m = r.int(2, 10), v = (b * b * (m - 1)) / (2 * m);
        return {
          q: [t`Compute the left Riemann sum of $f(t) = t$ on $[0, ${b}]$ with $n = ${m}$ equal strips.`, t`$[0, ${b}]$ 上の $f(t) = t$ の左端点リーマン和を、等しい幅の帯 $n = ${m}$ 本で計算してください。`],
          a: { type: 'num', v, show: frac(b * b * (m - 1), 2 * m) },
          hint: ['The strips have width $h = b/n$ and left ends $0, h, 2h, \\dots, (n-1)h$.', '帯の幅は $h = b/n$ で、左端は $0, h, 2h, \\dots, (n-1)h$ です。'],
          sol: [[t`$h = ${frac(b, m)}$, and the sum is $h(0 + h + \dots + ${m - 1}h) = h^2 \cdot \frac{${m - 1} \cdot ${m}}{2}$.`, t`$h = ${frac(b, m)}$ で、和は $h(0 + h + \dots + ${m - 1}h) = h^2 \cdot \frac{${m - 1} \cdot ${m}}{2}$ です。`],
            [t`That is $\frac{${b * b}}{${m * m}} \cdot ${(m * (m - 1)) / 2} = ${frac(b * b * (m - 1), 2 * m)}$, below the true area $${frac(b * b, 2)}$ because $f$ increases and the left ends are the lowest points.`, t`これは $\frac{${b * b}}{${m * m}} \cdot ${(m * (m - 1)) / 2} = ${frac(b * b * (m - 1), 2 * m)}$ で、真の面積 $${frac(b * b, 2)}$ より小さくなります。$f$ は増加し、左端が最も低い点だからです。`]],
        };
      }
      if (form === 1) {
        const k = r.int(2, 5), which = r.int(0, 2);
        const G = [[t`\left(t^2 + ${k}\sin t\right)`, `x^2+${k}*sin(x)`, t`x^2 + ${k}\sin x`], [t`\sqrt{1 + t^{${k}}}`, `sqrt(1+x^${k})`, t`\sqrt{1 + x^{${k}}}`], [t`e^{-${k}t^2}`, `exp(-${k}*x^2)`, t`e^{-${k}x^2}`]][which];
        return {
          q: [t`Find $\displaystyle\frac{d}{dx}\int_0^x ${G[0]}\,dt$.`, t`$\displaystyle\frac{d}{dx}\int_0^x ${G[0]}\,dt$ を求めてください。`],
          a: { type: 'expr', v: G[1], vars: ['x'], dom: { x: [0.2, 1.8] } },
          hint: ['The fundamental theorem: the area function grows at the rate of the height of the curve.', '基本定理：面積関数は曲線の高さの速さで増えます。'],
          sol: [[t`$A(x) = \int_0^x ${G[0]}\,dt$ is the accumulated area, and its integrand is continuous.`, t`$A(x) = \int_0^x ${G[0]}\,dt$ はたまった面積で、被積分関数は連続です。`],
            [t`By the fundamental theorem $A'(x)$ is the integrand at $t = x$: $${G[2]}$. No antiderivative is needed${which ? ', which is fortunate, since this one has none in elementary terms' : ''}.`, t`基本定理により、$A'(x)$ は被積分関数の $t = x$ での値 $${G[2]}$ です。原始関数を求める必要はありません${which ? '。この関数には初等関数で書ける原始関数がないので、これは好都合です' : ''}。`]],
        };
      }
      if (form === 2) {
        const a = r.nz(-4, 4), c = r.int(-5, 5), b = r.int(1, 4), num = a * b * b * b + 3 * c * b;
        return {
          q: [t`Evaluate $\displaystyle\int_0^{${b}} \left(${terms([[a, 't^2'], [c, '']])}\right) dt$.`, t`$\displaystyle\int_0^{${b}} \left(${terms([[a, 't^2'], [c, '']])}\right) dt$ を計算してください。`],
          a: { type: 'num', v: num / 3, show: frac(num, 3) },
          hint: ['Find an antiderivative $F$ and use $F(b) - F(0)$.', '原始関数 $F$ を求め、$F(b) - F(0)$ を使います。'],
          sol: [[t`An antiderivative is $F(t) = ${terms([[a / 3, 't^3'], [c, 't']]).replace(/(-?\d+\.\d+)/g, (m) => frac(Math.round(Number(m) * 3), 3))}$, since $F'(t)$ is the integrand.`, t`$F'(t)$ が被積分関数になるので、原始関数は $F(t) = ${terms([[a / 3, 't^3'], [c, 't']]).replace(/(-?\d+\.\d+)/g, (m) => frac(Math.round(Number(m) * 3), 3))}$ です。`],
            [t`So the integral is $F(${b}) - F(0) = ${frac(a * b * b * b, 3)} ${sgn(c * b)} = ${frac(num, 3)}$, the signed area under the parabola.`, t`したがって積分は $F(${b}) - F(0) = ${frac(a * b * b * b, 3)} ${sgn(c * b)} = ${frac(num, 3)}$ で、放物線の下の符号つき面積です。`]],
        };
      }
      const X = r2(r.step(0.5, 4, 0.01)), v = Math.sin(X);
      return {
        q: [t`Let $A(x) = \int_0^x \cos t\,dt$. Find $A(${X})$ to 4 decimals.`, t`$A(x) = \int_0^x \cos t\,dt$ とします。$A(${X})$ を小数第 4 位まで求めてください。`],
        a: { type: 'num', v, tol: 6e-5 },
        hint: ['$\\sin$ is an antiderivative of $\\cos$.', '$\\sin$ は $\\cos$ の原始関数です。'],
        sol: [[t`$A(${X}) = \sin ${X} - \sin 0 = ${d4(v)}$.`, t`$A(${X}) = \sin ${X} - \sin 0 = ${d4(v)}$ です。`],
          [X > Math.PI / 2 ? t`Past $t = \frac{\pi}{2} = 1.5708$ the cosine is negative, so the area there counts against the total and $A$ decreases.` : t`On $[0, ${X}]$ the cosine is positive, so $A$ is still increasing.`, X > Math.PI / 2 ? t`$t = \frac{\pi}{2} = 1.5708$ を過ぎると余弦は負なので、そこでの面積は合計から引かれ、$A$ は減少します。` : t`$[0, ${X}]$ では余弦は正なので、$A$ はまだ増加しています。`]],
        set: { fn: 0, X },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const b = r.int(1, 3), m = r.int(2, 6), num = b ** 3 * (4 * m * m - 1), den = 12 * m * m;
        return {
          q: [t`Compute the midpoint sum of $f(t) = t^2$ on $[0, ${b}]$ with $n = ${m}$ strips, exactly.`, t`$[0, ${b}]$ 上の $f(t) = t^2$ の中点和を、帯 $n = ${m}$ 本で正確に計算してください。`],
          a: { type: 'num', v: num / den, show: frac(num, den) },
          hint: ['The midpoints are $(k + \\tfrac12)h$ with $h = b/n$; use $\\sum_{k=0}^{n-1}(k + \\tfrac12)^2 = \\frac{n^3}{3} - \\frac{n}{12}$.', '中点は $h = b/n$ として $(k + \\tfrac12)h$ です。$\\sum_{k=0}^{n-1}(k + \\tfrac12)^2 = \\frac{n^3}{3} - \\frac{n}{12}$ を使います。'],
          sol: [[t`$h = ${frac(b, m)}$ and $M_n = h^3 \sum_{k=0}^{${m - 1}} (k + \tfrac12)^2 = h^3\left(\frac{n^3}{3} - \frac{n}{12}\right)$.`, t`$h = ${frac(b, m)}$ で、$M_n = h^3 \sum_{k=0}^{${m - 1}} (k + \tfrac12)^2 = h^3\left(\frac{n^3}{3} - \frac{n}{12}\right)$ です。`],
            [t`This is $\frac{b^3}{3} - \frac{b^3}{12n^2} = ${frac(b ** 3, 3)} - ${frac(b ** 3, 12 * m * m)} = ${frac(num, den)}$.`, t`これは $\frac{b^3}{3} - \frac{b^3}{12n^2} = ${frac(b ** 3, 3)} - ${frac(b ** 3, 12 * m * m)} = ${frac(num, den)}$ です。`],
            [t`The error $-\frac{b^3}{12n^2}$ is exactly $-\frac{h^2}{24}(f'(b) - f'(0))$, so it falls like $\frac{1}{n^2}$.`, t`誤差 $-\frac{b^3}{12n^2}$ はちょうど $-\frac{h^2}{24}(f'(b) - f'(0))$ なので、$\frac{1}{n^2}$ のように減ります。`]],
        };
      }
      if (form === 1) {
        const fi = r.int(0, 2), X = r.pick([1, 1.5, 2, 3, 4]), F = LABF[fi], T2 = (X / 4) * (F.f(0) + 2 * F.f(X / 2) + F.f(X));
        return {
          q: [t`Use the trapezoid rule with $n = 2$ to estimate $\int_0^{${X}} ${F.tex}\,dt$. Give 4 decimals.`, t`台形則（$n = 2$）で $\int_0^{${X}} ${F.tex}\,dt$ を見積もってください。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: T2, tol: 6e-5 },
          hint: ['$T_2 = \\frac h2\\bigl(f(0) + 2f(h) + f(2h)\\bigr)$ with $h = X/2$.', '$h = X/2$ として $T_2 = \\frac h2\\bigl(f(0) + 2f(h) + f(2h)\\bigr)$ です。'],
          sol: [[t`$h = ${X / 2}$, and $f(0) = ${d4(F.f(0))}$, $f(${X / 2}) = ${d4(F.f(X / 2))}$, $f(${X}) = ${d4(F.f(X))}$.`, t`$h = ${X / 2}$ で、$f(0) = ${d4(F.f(0))}$、$f(${X / 2}) = ${d4(F.f(X / 2))}$、$f(${X}) = ${d4(F.f(X))}$ です。`],
            [t`$T_2 = \frac{${X / 2}}{2}\bigl(${d4(F.f(0))} + 2 \cdot ${d4(F.f(X / 2))} + ${d4(F.f(X))}\bigr) = ${d4(T2)}$.`, t`$T_2 = \frac{${X / 2}}{2}\bigl(${d4(F.f(0))} + 2 \cdot ${d4(F.f(X / 2))} + ${d4(F.f(X))}\bigr) = ${d4(T2)}$ です。`],
            [F.A ? t`The exact value is $${F.Atex.replace('X', String(X))} = ${d4(F.A(X))}$; two strips already land within $${n(Math.abs(T2 - F.A(X)), 2)}$.` : 'Two chords already follow the bell curve closely; refining $n$ shrinks the error like $\\frac{1}{n^2}$.', F.A ? t`厳密値は $${F.Atex.replace('X', String(X))} = ${d4(F.A(X))}$ で、帯 2 本でも誤差は $${n(Math.abs(T2 - F.A(X)), 2)}$ 以内です。` : '弦 2 本でもすでにベル曲線によく沿っています。$n$ を増やすと誤差は $\\frac{1}{n^2}$ のように減ります。']],
          set: { fn: fi, rule: 3, X, n: 2 },
        };
      }
      if (form === 2) {
        const rule = r.int(0, 3), fi = r.int(0, 2), X = r.pick([1, 2, 3, 3.5]), m = r.pick([4, 8, 16]);
        const R = ['left endpoint', 'right endpoint', 'midpoint', 'trapezoid'][rule], Rj = ['左端点', '右端点', '中点', '台形'][rule];
        return {
          q: [t`The ${R} sum for $\int_0^{${X}} ${LABF[fi].tex}\,dt$ with $n = ${m}$ has some error. Roughly what happens to the error when $n$ is doubled to $${2 * m}$?`, t`$\int_0^{${X}} ${LABF[fi].tex}\,dt$ の${Rj}和（$n = ${m}$）には誤差があります。$n$ を $${2 * m}$ に倍にすると、誤差はおよそどうなりますか。`],
          a: { type: 'choice', opts: [['It stays the same', '変わらない'], ['It is halved', '半分になる'], ['It is quartered', '4 分の 1 になる'], ['It is divided by 8', '8 分の 1 になる']], v: rule < 2 ? 1 : 2, fixed: true },
          hint: ['Ask how the leading error term depends on the strip width $h$.', '主要な誤差項が帯の幅 $h$ にどう依存するかを考えます。'],
          sol: [[rule < 2 ? t`For the ${R} rule the error is about $\mp\frac h2\bigl(f(X) - f(0)\bigr)$, proportional to $h$.` : t`For the ${R} rule the error is about $${rule === 2 ? '-\\frac{h^2}{24}' : '\\frac{h^2}{12}'}\bigl(f'(X) - f'(0)\bigr)$, proportional to $h^2$.`, rule < 2 ? t`${Rj}則の誤差はおよそ $\mp\frac h2\bigl(f(X) - f(0)\bigr)$ で、$h$ に比例します。` : t`${Rj}則の誤差はおよそ $${rule === 2 ? '-\\frac{h^2}{24}' : '\\frac{h^2}{12}'}\bigl(f'(X) - f'(0)\bigr)$ で、$h^2$ に比例します。`],
            [rule < 2 ? 'Doubling $n$ halves $h$, so the error is halved: a line of slope $-1$ on the log-log plot.' : 'Doubling $n$ halves $h$, so the error is quartered: a line of slope $-2$ on the log-log plot.', rule < 2 ? '$n$ を倍にすると $h$ は半分になるので、誤差は半分になります。両対数グラフでは傾き $-1$ の直線です。' : '$n$ を倍にすると $h$ は半分になるので、誤差は 4 分の 1 になります。両対数グラフでは傾き $-2$ の直線です。']],
          set: { fn: fi, rule, X, n: m },
        };
      }
      const k = r.int(1, 6), b = r.int(2, 9), v = k * Math.log(b);
      return {
        q: [t`Evaluate $\displaystyle\int_1^{${b}} \frac{${k}}{t}\,dt$ to 4 decimals.`, t`$\displaystyle\int_1^{${b}} \frac{${k}}{t}\,dt$ を小数第 4 位まで計算してください。`],
        a: { type: 'num', v, tol: 6e-5, show: t`${k === 1 ? '' : k}\ln ${b}` },
        hint: ['$\\ln t$ is an antiderivative of $\\frac1t$ for $t > 0$.', '$t > 0$ では $\\ln t$ が $\\frac1t$ の原始関数です。'],
        sol: [[t`$\int_1^{${b}} \frac{${k}}{t}\,dt = ${k}(\ln ${b} - \ln 1) = ${k}\ln ${b}$.`, t`$\int_1^{${b}} \frac{${k}}{t}\,dt = ${k}(\ln ${b} - \ln 1) = ${k}\ln ${b}$ です。`],
          [t`Numerically $${d4(v)}$. In fact $\ln x$ can be defined as $\int_1^x \frac{dt}{t}$, and the fundamental theorem then gives $(\ln x)' = \frac1x$ at once.`, t`数値では $${d4(v)}$ です。実は $\ln x$ は $\int_1^x \frac{dt}{t}$ として定義でき、基本定理からただちに $(\ln x)' = \frac1x$ が得られます。`]],
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const which = r.int(0, 2), m = r.int(2, 4), k = r.int(2, 5);
        const G = [
          { q: t`\int_0^{x^{${m}}} \cos t\,dt`, v: `${m}*x^${m - 1}*cos(x^${m})`, s: t`${m}x^{${m - 1}}\cos(x^{${m}})`, w: [t`$A(x^{${m}})$ with $A' = \cos$, so the chain rule gives $A'(x^{${m}}) \cdot ${m}x^{${m - 1}}$.`, t`$A' = \cos$ となる $A$ を使うと $A(x^{${m}})$ なので、連鎖律により $A'(x^{${m}}) \cdot ${m}x^{${m - 1}}$ です。`] },
          { q: t`\int_0^{${k}x} e^{-t^2}\,dt`, v: `${k}*exp(-${k * k}*x^2)`, s: t`${k}e^{-${k * k}x^2}`, w: [t`$A(${k}x)$ with $A'(u) = e^{-u^2}$, so the derivative is $${k}e^{-(${k}x)^2}$.`, t`$A'(u) = e^{-u^2}$ となる $A$ を使うと $A(${k}x)$ なので、微分は $${k}e^{-(${k}x)^2}$ です。`] },
          { q: t`\int_x^{x^2} \frac{dt}{t}`, v: '1/x', s: t`\frac1x`, w: [t`$A(x^2) - A(x)$ with $A' = \frac1t$, so the derivative is $\frac{2x}{x^2} - \frac1x$.`, t`$A' = \frac1t$ となる $A$ を使うと $A(x^2) - A(x)$ なので、微分は $\frac{2x}{x^2} - \frac1x$ です。`] },
        ][which];
        return {
          q: [t`Find $\displaystyle\frac{d}{dx}${G.q}$ (for $x > 0$).`, t`$\displaystyle\frac{d}{dx}${G.q}$ を求めてください（$x > 0$）。`],
          a: { type: 'expr', v: G.v, vars: ['x'], dom: { x: [0.4, 1.4] } },
          hint: ['Write the integral as $A(\\text{upper}) - A(\\text{lower})$ with $A\' = $ the integrand, then use the chain rule.', '被積分関数を導関数にもつ $A$ を使って積分を $A(\\text{上端}) - A(\\text{下端})$ と書き、連鎖律を使います。'],
          sol: [G.w, [t`So the answer is $${G.s}$.`, t`したがって答えは $${G.s}$ です。`]],
        };
      }
      if (form === 1) {
        const p = r.int(1, 3), q = p + r.int(1, 3), up = r.chance(0.5);
        const fT = up ? t`(t - ${p})(${q} - t)` : t`(t - ${p})(t - ${q})`, ans = up ? q : p;
        return {
          q: [t`Let $A(x) = \int_0^x ${fT}\,dt$ for $x \ge 0$. At which $x > 0$ does $A$ have a local maximum?`, t`$x \ge 0$ で $A(x) = \int_0^x ${fT}\,dt$ とします。$A$ が極大となる $x > 0$ はどこですか。`],
          a: { type: 'num', v: ans },
          hint: ["$A'(x)$ is the integrand at $x$; a local maximum is where it changes from positive to negative.", "$A'(x)$ は $x$ での被積分関数の値です。極大は、それが正から負に変わるところです。"],
          sol: [[t`$A'(x) = ${fT.replace(/t/g, 'x')}$, which vanishes at $x = ${p}$ and $x = ${q}$.`, t`$A'(x) = ${fT.replace(/t/g, 'x')}$ は $x = ${p}$ と $x = ${q}$ で $0$ になります。`],
            [up ? t`It is negative before $${p}$, positive between $${p}$ and $${q}$, negative after $${q}$: area is added until $x = ${q}$ and removed after, so the maximum is at $${q}$.` : t`It is positive before $${p}$, negative between $${p}$ and $${q}$, positive after: area is added until $x = ${p}$ and removed until $${q}$, so the local maximum is at $${p}$.`, up ? t`$${p}$ より前で負、$${p}$ と $${q}$ の間で正、$${q}$ より後で負です。面積は $x = ${q}$ まで加わり、その後は引かれるので、極大は $${q}$ です。` : t`$${p}$ より前で正、$${p}$ と $${q}$ の間で負、その後で正です。面積は $x = ${p}$ まで加わり、$${q}$ までは引かれるので、極大は $${p}$ です。`]],
        };
      }
      if (form === 2) {
        const b = r.int(1, 4), dd = r.int(2, 5);
        let m = 1; while (b ** 3 / (12 * m * m) >= 10 ** -dd) m++;
        return {
          q: [t`The midpoint sum for $\int_0^{${b}} t^2\,dt$ with $n$ strips has error exactly $\frac{${b ** 3}}{12n^2}$. What is the smallest $n$ that makes the error less than $10^{-${dd}}$?`, t`$\int_0^{${b}} t^2\,dt$ の中点和（帯 $n$ 本）の誤差はちょうど $\frac{${b ** 3}}{12n^2}$ です。誤差を $10^{-${dd}}$ 未満にする最小の $n$ はいくらですか。`],
          a: { type: 'int', v: m },
          hint: ['Solve $\\frac{b^3}{12n^2} < 10^{-d}$ for $n$, then round up to the next whole number.', '$\\frac{b^3}{12n^2} < 10^{-d}$ を $n$ について解き、次の整数に切り上げます。'],
          sol: [[t`We need $n^2 > \frac{${b ** 3}}{12} \times 10^{${dd}} = ${n((b ** 3 * 10 ** dd) / 12, 4)}$, that is $n > ${n(Math.sqrt((b ** 3 * 10 ** dd) / 12), 4)}$.`, t`$n^2 > \frac{${b ** 3}}{12} \times 10^{${dd}} = ${n((b ** 3 * 10 ** dd) / 12, 4)}$、つまり $n > ${n(Math.sqrt((b ** 3 * 10 ** dd) / 12), 4)}$ が必要です。`],
            [t`So $n = ${m}$. Each extra decimal digit costs a factor $\sqrt{10} \approx 3.16$ more strips; for a rule of order $\frac1n$ it would cost a factor $10$.`, t`したがって $n = ${m}$ です。小数をもう 1 桁正しくするには帯を $\sqrt{10} \approx 3.16$ 倍にする必要があります。$\frac1n$ の次数の規則なら $10$ 倍です。`]],
        };
      }
      const c = r.pick([1, 2, 3]), k = r.pick([0.5, 1, 2]), X = r2(c + r.step(0.25, 2, 0.25)), v = c - k * (X - c);
      return {
        q: [t`Let $f(t) = 1$ for $t < ${c}$ and $f(t) = -${k}$ for $t \ge ${c}$, and $A(x) = \int_0^x f(t)\,dt$. Find $A(${X})$.`, t`$t < ${c}$ で $f(t) = 1$、$t \ge ${c}$ で $f(t) = -${k}$ とし、$A(x) = \int_0^x f(t)\,dt$ とします。$A(${X})$ を求めてください。`],
        a: { type: 'num', v, tol: 1e-9 },
        hint: ['Split the integral at the jump.', '跳びのところで積分を分けます。'],
        sol: [[t`$\int_0^{${c}} 1\,dt = ${c}$ and $\int_{${c}}^{${X}} (-${k})\,dt = -${k} \cdot ${n(X - c, 2)} = ${n(-k * (X - c), 4)}$.`, t`$\int_0^{${c}} 1\,dt = ${c}$、$\int_{${c}}^{${X}} (-${k})\,dt = -${k} \cdot ${n(X - c, 2)} = ${n(-k * (X - c), 4)}$ です。`],
          [t`So $A(${X}) = ${n(v, 4)}$. $A$ is continuous but has a corner at $${c}$: its slope jumps from $1$ to $-${k}$, so $A'(${c})$ does not exist.`, t`したがって $A(${X}) = ${n(v, 4)}$ です。$A$ は連続ですが $${c}$ に角があり、傾きが $1$ から $-${k}$ に跳ぶので、$A'(${c})$ は存在しません。`]],
        set: c === 2 && k === 0.5 && X <= 4 ? { fn: 3, X } : undefined,
      };
    },
  ];
})();
