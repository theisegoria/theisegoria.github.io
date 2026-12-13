'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const PI = Math.PI;
  const r2 = (x) => Math.round(x * 100) / 100;

  /* ---------------- uc-dini ---------------- */
  Q['uc-dini'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.pick([2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20]), N = k * k;
        return {
          q: [`For $f_n(x) = \\sqrt{x^2 + 1/n}$ on $[-1, 1]$, with limit $|x|$, what is $\\sup_x |f_n(x) - |x||$ when $n = ${N}$?`, `$[-1, 1]$ 上の $f_n(x) = \\sqrt{x^2 + 1/n}$（極限は $|x|$）について、$n = ${N}$ のとき $\\sup_x |f_n(x) - |x||$ はいくらですか。`],
          a: { type: 'num', v: 1 / k, show: `\\tfrac{1}{${k}}` },
          hint: ['The gap $\\sqrt{x^2 + 1/n} - |x|$ is largest where $|x|$ is smallest.', '差 $\\sqrt{x^2 + 1/n} - |x|$ は $|x|$ が最も小さいところで最大です。'],
          sol: [[`The error $\\sqrt{x^2 + 1/n} - |x| = \\dfrac{1/n}{\\sqrt{x^2 + 1/n} + |x|}$ decreases as $|x|$ grows, so the worst point is $x = 0$.`, `誤差 $\\sqrt{x^2 + 1/n} - |x| = \\dfrac{1/n}{\\sqrt{x^2 + 1/n} + |x|}$ は $|x|$ とともに減るので、最も悪い点は $x = 0$ です。`], [`There it equals $1/\\sqrt{${N}} = 1/${k}$, and since this tends to $0$ the convergence is uniform.`, `そこでの値は $1/\\sqrt{${N}} = 1/${k}$ で、これが $0$ に近づくので収束は一様です。`]],
          set: { fam: 0, n: N },
        };
      }
      if (form === 1) {
        const b = r.pick([0.5, 0.6, 0.7, 0.8, 0.9]), N = r.int(2, 6), v = Math.pow(b, N);
        return {
          q: [`On $[0, ${b}]$ the functions $x^n$ decrease to $0$. What is $\\sup_x x^n$ when $n = ${N}$? Give four decimals.`, `$[0, ${b}]$ の上で $x^n$ は $0$ へ減少します。$n = ${N}$ のとき $\\sup_x x^n$ はいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.00006 },
          hint: ['$x^n$ is increasing in $x$.', '$x^n$ は $x$ について増加関数です。'],
          sol: [[`Since $x^n$ increases with $x$, the supremum over $[0, ${b}]$ is the value at the right end.`, `$x^n$ は $x$ とともに増えるので、$[0, ${b}]$ での上限は右端での値です。`], [`$${b}^{${N}} = ${n(v, 4)}$. It tends to $0$ as $n$ grows because $${b} < 1$, so the convergence on $[0, ${b}]$ is uniform.`, `$${b}^{${N}} = ${n(v, 4)}$ です。$${b} < 1$ なので $n$ を増やせば $0$ に近づき、$[0, ${b}]$ での収束は一様です。`]],
          set: { fam: 1, b, n: N },
        };
      }
      const k = r.int(0, 2);
      const cases = [
        ['$x^n$ on $[0, 1)$', '$[0, 1)$ 上の $x^n$', 0],
        ['$n x e^{-n x}$ on $[0, 1]$', '$[0, 1]$ 上の $n x e^{-n x}$', 1],
        ['$x^n$ on $[0, 1]$', '$[0, 1]$ 上の $x^n$', 2],
      ];
      const [en, ja, v] = cases[k];
      return {
        q: [`The convergence of ${en} is not uniform. Which hypothesis of Dini's theorem fails?`, `${ja} の収束は一様ではありません。ディニの定理のどの仮定が成り立っていませんか。`],
        a: { type: 'choice', opts: [['The domain is not compact', '定義域がコンパクトでない'], ['The sequence is not monotone in $n$', '関数列が $n$ について単調でない'], ['The limit is not continuous', '極限が連続でない'], ['None: Dini applies', 'なし：ディニの定理が使える']], v },
        hint: ['Check the three hypotheses one by one: compact domain, monotone in $n$, continuous limit.', '3 つの仮定を順に確かめます。コンパクトな定義域、$n$ についての単調性、極限の連続性です。'],
        sol: [[['$x^n$ decreases in $n$ and its limit $0$ on $[0, 1)$ is continuous, but $[0, 1)$ is not closed, hence not compact.', '$n x e^{-n x}$ tends to the continuous limit $0$ on the compact $[0, 1]$, but at a fixed $x$ it first rises and then falls in $n$.', '$x^n$ decreases on the compact $[0, 1]$, but its limit is $0$ for $x < 1$ and $1$ at $x = 1$, which is not continuous.'][k], ['$x^n$ は $n$ について減少し、$[0, 1)$ での極限 $0$ は連続ですが、$[0, 1)$ は閉じていないのでコンパクトではありません。', '$n x e^{-n x}$ はコンパクトな $[0, 1]$ の上で連続な極限 $0$ に近づきますが、固定した $x$ では $n$ についていったん増えてから減ります。', '$x^n$ はコンパクトな $[0, 1]$ の上で減少しますが、極限は $x < 1$ で $0$、$x = 1$ で $1$ となり、連続ではありません。'][k]], ['So Dini cannot be applied, and indeed the supremum of the error does not tend to $0$.', 'したがってディニの定理は使えず、実際に誤差の上限は $0$ に近づきません。']],
        ...(k === 0 ? { set: { fam: 1, b: 1 } } : k === 1 ? { set: { fam: 2 } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const eps = r.pick([0.06, 0.07, 0.08, 0.09, 0.1, 0.12, 0.15, 0.2, 0.25, 0.3]), N = Math.floor(1 / (eps * eps) + 1e-9) + 1;
        return {
          q: [`For $f_n(x) = \\sqrt{x^2 + 1/n}$ on $[-1, 1]$, what is the smallest $n$ with $\\sup_x |f_n(x) - |x|| < ${eps}$?`, `$[-1, 1]$ 上の $f_n(x) = \\sqrt{x^2 + 1/n}$ について、$\\sup_x |f_n(x) - |x|| < ${eps}$ となる最小の $n$ はいくつですか。`],
          a: { type: 'int', v: N },
          hint: ['The supremum is $1/\\sqrt n$, reached at $x = 0$.', '上限は $x = 0$ でとる $1/\\sqrt n$ です。'],
          sol: [[`The supremum of the error is $1/\\sqrt n$, so we need $1/\\sqrt n < ${eps}$, that is $n > 1/${eps}^2 = ${n(1 / (eps * eps), 3)}$.`, `誤差の上限は $1/\\sqrt n$ なので、$1/\\sqrt n < ${eps}$、つまり $n > 1/${eps}^2 = ${n(1 / (eps * eps), 3)}$ が必要です。`], [`The smallest such integer is $${N}$; from then on every $f_n$ lies inside the tube of half-width $${eps}$, because the sequence decreases.`, `そのような最小の整数は $${N}$ です。列は減少するので、それ以降のすべての $f_n$ が半幅 $${eps}$ の管の中にあります。`]],
          set: { fam: 0, eps, n: N },
        };
      }
      if (form === 1) {
        const b = r.pick([0.6, 0.7, 0.75, 0.8, 0.85, 0.9]), eps = r.pick([0.01, 0.02, 0.05, 0.1, 0.2]), q = Math.log(eps) / Math.log(b), N = Math.floor(q + 1e-9) + 1;
        return {
          q: [`On $[0, ${b}]$, what is the smallest $n$ with $\\sup_x x^n < ${eps}$?`, `$[0, ${b}]$ の上で、$\\sup_x x^n < ${eps}$ となる最小の $n$ はいくつですか。`],
          a: { type: 'int', v: N },
          hint: ['The supremum is $b^n$. Take logarithms, remembering that $\\ln b < 0$.', '上限は $b^n$ です。$\\ln b < 0$ に注意して対数をとります。'],
          sol: [[`The supremum is $${b}^n$, and $${b}^n < ${eps}$ means $n \\ln ${b} < \\ln ${eps}$.`, `上限は $${b}^n$ で、$${b}^n < ${eps}$ は $n \\ln ${b} < \\ln ${eps}$ と同じです。`], [`Dividing by the negative $\\ln ${b}$ flips the inequality: $n > \\ln ${eps} / \\ln ${b} = ${n(q, 3)}$.`, `負の数 $\\ln ${b}$ で割ると不等号が逆になり、$n > \\ln ${eps} / \\ln ${b} = ${n(q, 3)}$ です。`], [`So $n = ${N}$: one stage that serves every $x \\in [0, ${b}]$ at once.`, `したがって $n = ${N}$ で、これは $[0, ${b}]$ のすべての $x$ に同時に通用する段階です。`]],
          set: { fam: 1, b, eps, n: Math.min(N, 400) },
        };
      }
      const eps = r.pick([0.1, 0.2, 0.25, 0.3, 0.4, 0.5]), x = r.pick([0.1, 0.2, 0.25, 0.4, 0.5, 0.75]), q = 1 / (eps * (2 * x + eps)), N = Math.floor(q + 1e-9) + 1;
      return {
        q: [`For $f_n(x) = \\sqrt{x^2 + 1/n}$ at the single point $x = ${x}$, what is the smallest $n$ with $f_n(${x}) - ${x} < ${eps}$?`, `$f_n(x) = \\sqrt{x^2 + 1/n}$ の 1 点 $x = ${x}$ だけを考えます。$f_n(${x}) - ${x} < ${eps}$ となる最小の $n$ はいくつですか。`],
        a: { type: 'int', v: N },
        hint: ['Move $x$ to the right side and square: $x^2 + 1/n < (x + \\varepsilon)^2$.', '$x$ を右辺へ移して 2 乗します：$x^2 + 1/n < (x + \\varepsilon)^2$。'],
        sol: [[`$\\sqrt{${x}^2 + 1/n} < ${x} + ${eps}$ is $1/n < (${x} + ${eps})^2 - ${x}^2 = ${eps}(2 \\cdot ${x} + ${eps}) = ${n(eps * (2 * x + eps), 4)}$.`, `$\\sqrt{${x}^2 + 1/n} < ${x} + ${eps}$ は $1/n < (${x} + ${eps})^2 - ${x}^2 = ${eps}(2 \\cdot ${x} + ${eps}) = ${n(eps * (2 * x + eps), 4)}$ と同じです。`], [`So $n > ${n(q, 3)}$ and $N_\\varepsilon(${x}) = ${N}$, smaller than the $${Math.floor(1 / (eps * eps) + 1e-9) + 1}$ needed at $x = 0$: the threshold depends on the point, but it is bounded.`, `したがって $n > ${n(q, 3)}$ で $N_\\varepsilon(${x}) = ${N}$ です。$x = 0$ で必要な $${Math.floor(1 / (eps * eps) + 1e-9) + 1}$ より小さく、しきい値は点によって変わりますが有界です。`]],
        set: { fam: 0, eps, n: Math.min(N, 400) },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const p = r.pick([0, 1, 2, 3]), pw = p === 0 ? '' : p === 1 ? 'n' : `n^{${p}}`;
        return {
          q: [`Let $f_n(x) = ${pw} x e^{-n x}$ on $[0, \\infty)$. Find $\\sup_x f_n(x)$ as a function of $n$.`, `$[0, \\infty)$ 上の $f_n(x) = ${pw} x e^{-n x}$ について、$\\sup_x f_n(x)$ を $n$ の式で求めてください。`],
          a: { type: 'expr', v: `n^(${p - 1})*exp(-1)`, vars: ['n'], dom: { n: [1, 6] } },
          hint: ['Differentiate $x e^{-n x}$: the maximum is where $1 - n x = 0$.', '$x e^{-n x}$ を微分します。最大は $1 - n x = 0$ のところです。'],
          sol: [['$\\frac{d}{dx}\\, x e^{-n x} = (1 - n x) e^{-n x}$ vanishes at $x = 1/n$, where $x e^{-n x} = \\frac{1}{n e}$.', '$\\frac{d}{dx}\\, x e^{-n x} = (1 - n x) e^{-n x}$ は $x = 1/n$ で 0 になり、そこで $x e^{-n x} = \\frac{1}{n e}$ です。'], [`Multiplying by $${pw || '1'}$ gives $\\sup f_n = n^{${p - 1}}/e$.`, `$${pw || '1'}$ を掛けて $\\sup f_n = n^{${p - 1}}/e$ です。`], [p === 0 ? 'This tends to $0$, so the convergence to $0$ is uniform even though the domain is not compact.' : p === 1 ? 'This is $1/e$ for every $n$: pointwise convergence to $0$, never uniform.' : 'This grows without bound: the bump gets taller while every point still tends to $0$.', p === 0 ? 'これは $0$ に近づくので、定義域がコンパクトでなくても $0$ への収束は一様です。' : p === 1 ? 'どの $n$ でも $1/e$ です。各点では $0$ に収束しますが、一様には収束しません。' : 'これは限りなく大きくなります。どの点でも $0$ に近づくのに、こぶは高くなる一方です。']],
          ...(p === 1 ? { set: { fam: 2 } } : {}),
        };
      }
      if (form === 1) {
        const p = r.pick([1, 2, 3, 4]);
        return {
          q: [`Let $f_n(x) = \\sqrt{x^2 + n^{-${p}}}$ on $[-1, 1]$. Find $\\sup_x |f_n(x) - |x||$ as a function of $n$.`, `$[-1, 1]$ 上の $f_n(x) = \\sqrt{x^2 + n^{-${p}}}$ について、$\\sup_x |f_n(x) - |x||$ を $n$ の式で求めてください。`],
          a: { type: 'expr', v: `n^(-${p}/2)`, vars: ['n'], dom: { n: [1, 6] } },
          hint: ['As before, the worst point is $x = 0$.', 'これまでと同じく、最も悪い点は $x = 0$ です。'],
          sol: [[`The error $\\dfrac{n^{-${p}}}{\\sqrt{x^2 + n^{-${p}}} + |x|}$ is largest at $x = 0$.`, `誤差 $\\dfrac{n^{-${p}}}{\\sqrt{x^2 + n^{-${p}}} + |x|}$ は $x = 0$ で最大です。`], [`There it is $\\sqrt{n^{-${p}}} = n^{-${p}/2}$, which tends to $0$; Dini's theorem predicted uniform convergence without this computation, since the sequence decreases on a compact interval to a continuous limit.`, `そこでの値は $\\sqrt{n^{-${p}}} = n^{-${p}/2}$ で、$0$ に近づきます。列はコンパクトな区間で連続な極限へ減少するので、ディニの定理はこの計算なしに一様収束を予言していました。`]],
        };
      }
      const N = r.pick([2, 3, 4, 5, 8, 10]), eps = r.pick([0.05, 0.1, 0.2, 0.3]), b = Math.pow(eps, 1 / N);
      return {
        q: [`For $x^n$ on $[0, b]$, find the largest $b$ for which $\\sup_x x^{${N}} \\le ${eps}$. Give three decimals.`, `$[0, b]$ 上の $x^n$ について、$\\sup_x x^{${N}} \\le ${eps}$ となる最大の $b$ を求めてください。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: b, tol: 0.0006 },
        hint: ['The supremum is $b^{n}$; solve for $b$.', '上限は $b^{n}$ なので、$b$ について解きます。'],
        sol: [[`The supremum is $b^{${N}}$, so the condition is $b^{${N}} \\le ${eps}$.`, `上限は $b^{${N}}$ なので、条件は $b^{${N}} \\le ${eps}$ です。`], [`Hence $b = ${eps}^{1/${N}} = ${n(b, 3)}$. As $n$ grows the allowed $b$ moves towards $1$ but never reaches it, which is the non-compact end of $[0, 1)$ in action.`, `したがって $b = ${eps}^{1/${N}} = ${n(b, 3)}$ です。$n$ を増やすと許される $b$ は $1$ に近づきますが届きません。これが $[0, 1)$ のコンパクトでない端のはたらきです。`]],
        set: b >= 0.5 ? { fam: 1, n: N, eps, b: r2(b) } : { fam: 1, n: N, eps },
      };
    },
  ];

  /* ---------------- uc-mtest ---------------- */
  const geoTail = (k, r) => Math.pow(r, k + 1) / (1 - r);
  Q['uc-mtest'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const rr = r.pick([0.5, 0.6, 0.75, 0.8, 0.9]), k = r.int(1, 8), v = geoTail(k, rr);
        return {
          q: [`On the disc $|z| \\le ${rr}$, the M-test bounds the error of $S_n(z) = \\sum_{k=0}^{n} z^k$ by $M_n = \\sum_{k>n} ${rr}^k$. What is $M_{${k}}$? Four decimals.`, `円板 $|z| \\le ${rr}$ の上で、M 判定法は $S_n(z) = \\sum_{k=0}^{n} z^k$ の誤差を $M_n = \\sum_{k>n} ${rr}^k$ で抑えます。$M_{${k}}$ はいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.00006 },
          hint: ['A geometric tail: $\\sum_{k>n} r^k = r^{n+1}/(1 - r)$.', '等比級数の残りです：$\\sum_{k>n} r^k = r^{n+1}/(1 - r)$。'],
          sol: [[`$M_{${k}} = \\dfrac{${rr}^{${k + 1}}}{1 - ${rr}} = \\dfrac{${n(Math.pow(rr, k + 1), 5)}}{${n(1 - rr, 2)}} = ${n(v, 4)}$.`, `$M_{${k}} = \\dfrac{${rr}^{${k + 1}}}{1 - ${rr}} = \\dfrac{${n(Math.pow(rr, k + 1), 5)}}{${n(1 - rr, 2)}} = ${n(v, 4)}$ です。`], [`Every $z$ with $|z| \\le ${rr}$ has $|1/(1 - z) - S_{${k}}(z)| \\le ${n(v, 4)}$, with equality at $z = ${rr}$.`, `$|z| \\le ${rr}$ のすべての $z$ で $|1/(1 - z) - S_{${k}}(z)| \\le ${n(v, 4)}$ が成り立ち、$z = ${rr}$ で等号になります。`]],
          set: { ser: 0, n: k, r: rr },
        };
      }
      if (form === 1) {
        const k = r.int(0, 2);
        const S = [['$\\sum_k z^k / k!$', 'R=\\infty', 0], ['$\\sum_k z^k / k^2$', 'R=1', 1], ['$\\sum_k k!\\, z^k$', 'R=0', 2]][k];
        return {
          q: [`What is the radius of convergence of ${S[0]}?`, `${S[0]} の収束半径はいくらですか。`],
          a: { type: 'choice', opts: [['$R = \\infty$', '$R = \\infty$'], ['$R = 1$', '$R = 1$'], ['$R = 0$', '$R = 0$']], v: S[2] },
          hint: ['Use the ratio test: $R = \\lim |c_k / c_{k+1}|$ when the limit exists.', '比判定法を使います。極限が存在すれば $R = \\lim |c_k / c_{k+1}|$ です。'],
          sol: [[['$|c_k / c_{k+1}| = k + 1 \\to \\infty$.', '$|c_k / c_{k+1}| = (k+1)^2/k^2 \\to 1$.', '$|c_k / c_{k+1}| = 1/(k + 1) \\to 0$.'][k], ['$|c_k / c_{k+1}| = k + 1 \\to \\infty$ です。', '$|c_k / c_{k+1}| = (k+1)^2/k^2 \\to 1$ です。', '$|c_k / c_{k+1}| = 1/(k + 1) \\to 0$ です。'][k]], [`So $${S[1]}$; the M-test then gives uniform convergence on every closed disc $|z| \\le r$ with $r < R$.`, `したがって $${S[1]}$ で、M 判定法により、$r < R$ を満たす閉円板 $|z| \\le r$ のそれぞれで一様収束します。`]],
          ...(k === 0 ? { set: { ser: 3 } } : {}),
        };
      }
      const k = r.int(0, 30);
      return {
        q: [`What is $\\sum_{k > ${k}} \\frac{1}{k(k+1)}$?`, `$\\sum_{k > ${k}} \\frac{1}{k(k+1)}$ はいくらですか。`],
        a: { type: 'num', v: 1 / (k + 1), show: `\\tfrac{1}{${k + 1}}` },
        hint: ['$\\frac{1}{k(k+1)} = \\frac1k - \\frac{1}{k+1}$, so the sum telescopes.', '$\\frac{1}{k(k+1)} = \\frac1k - \\frac{1}{k+1}$ なので、和は打ち消し合います。'],
        sol: [[`The partial sums of $\\sum_{k=${k + 1}}^{K} \\left(\\frac1k - \\frac{1}{k+1}\\right)$ equal $\\frac{1}{${k + 1}} - \\frac{1}{K+1}$, which tends to $\\frac{1}{${k + 1}}$.`, `$\\sum_{k=${k + 1}}^{K} \\left(\\frac1k - \\frac{1}{k+1}\\right)$ の部分和は $\\frac{1}{${k + 1}} - \\frac{1}{K+1}$ で、$\\frac{1}{${k + 1}}$ に近づきます。`], [`This is the M-test bound for $\\sum z^k/(k(k+1))$ on the closed disc $|z| \\le 1$, boundary included, after $n = ${k}$ terms.`, `これは $n = ${k}$ 項の後の、境界を含む閉円板 $|z| \\le 1$ 上での $\\sum z^k/(k(k+1))$ に対する M 判定法の上界です。`]],
        set: { ser: 1, n: k, r: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const rr = r.pick([0.5, 0.6, 0.7, 0.8, 0.9]), eps = r.pick([0.01, 0.001, 0.0001]);
        let k = 0; while (geoTail(k, rr) >= eps) k++;
        return {
          q: [`For $\\sum_{k\\ge0} z^k$ on $|z| \\le ${rr}$, what is the smallest $n$ for which the M-test guarantees $|1/(1-z) - S_n(z)| < ${eps}$ everywhere on the disc?`, `$|z| \\le ${rr}$ 上の $\\sum_{k\\ge0} z^k$ について、円板全体で $|1/(1-z) - S_n(z)| < ${eps}$ を M 判定法が保証する最小の $n$ はいくつですか。`],
          a: { type: 'int', v: k },
          hint: ['Solve $r^{n+1}/(1 - r) < \\varepsilon$ with logarithms.', '$r^{n+1}/(1 - r) < \\varepsilon$ を対数で解きます。'],
          sol: [[`We need $${rr}^{n+1} < ${eps}(1 - ${rr}) = ${n(eps * (1 - rr), 6)}$, that is $n + 1 > \\ln(${n(eps * (1 - rr), 6)}) / \\ln ${rr} = ${n(Math.log(eps * (1 - rr)) / Math.log(rr), 3)}$.`, `$${rr}^{n+1} < ${eps}(1 - ${rr}) = ${n(eps * (1 - rr), 6)}$、つまり $n + 1 > \\ln(${n(eps * (1 - rr), 6)}) / \\ln ${rr} = ${n(Math.log(eps * (1 - rr)) / Math.log(rr), 3)}$ が必要です。`], [`So $n = ${k}$, and since the bound is attained at $z = ${rr}$ no smaller $n$ works.`, `したがって $n = ${k}$ です。上界は $z = ${rr}$ で到達するので、これより小さい $n$ では足りません。`]],
          ...(k <= 40 ? { set: { ser: 0, r: rr, n: k } } : {}),
        };
      }
      if (form === 1) {
        const k = r.int(1, 6), rr = r.pick([1, 2]);
        let s = 0, t = 1; for (let j = 0; j <= k; j++) { s += t; t *= rr / (j + 1); }
        const v = Math.exp(rr) - s;
        return {
          q: [`For $e^z = \\sum z^k/k!$ on $|z| \\le ${rr}$, compute the M-test bound $M_{${k}} = \\sum_{k>${k}} ${rr}^k/k!$. Four decimals.`, `$|z| \\le ${rr}$ 上の $e^z = \\sum z^k/k!$ について、M 判定法の上界 $M_{${k}} = \\sum_{k>${k}} ${rr}^k/k!$ を計算してください。小数第 4 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.00006 },
          hint: [`The whole series $\\sum_k ${rr}^k/k!$ is $e^{${rr}}$; subtract the first terms.`, `級数全体 $\\sum_k ${rr}^k/k!$ は $e^{${rr}}$ なので、最初の項を引きます。`],
          sol: [[`$\\sum_{k \\le ${k}} ${rr}^k/k! = ${n(s, 5)}$ and $e^{${rr}} = ${n(Math.exp(rr), 5)}$.`, `$\\sum_{k \\le ${k}} ${rr}^k/k! = ${n(s, 5)}$、$e^{${rr}} = ${n(Math.exp(rr), 5)}$ です。`], [`So $M_{${k}} = ${n(v, 4)}$, which is exactly the error $|e^{z} - S_{${k}}(z)|$ at $z = ${rr}$, where every term is positive.`, `したがって $M_{${k}} = ${n(v, 4)}$ で、これはすべての項が正になる $z = ${rr}$ での誤差 $|e^{z} - S_{${k}}(z)|$ にちょうど等しくなります。`]],
          set: { ser: 3, n: k, r: rr },
        };
      }
      const rr = r.pick([0.2, 0.25, 0.5, 0.6, 0.75, 0.8]), k = r.int(0, 3);
      let s = 0; for (let j = 1; j <= k; j++) s += Math.pow(rr, j) / j;
      const v = -Math.log(1 - rr) - s;
      return {
        q: [`For $\\log(1+z) = \\sum_{k\\ge1} (-1)^{k+1} z^k / k$ on $|z| \\le ${rr}$, compute $\\sup_{|z| \\le ${rr}} |\\log(1+z) - S_{${k}}(z)|$. Four decimals.`, `$|z| \\le ${rr}$ 上の $\\log(1+z) = \\sum_{k\\ge1} (-1)^{k+1} z^k / k$ について、$\\sup_{|z| \\le ${rr}} |\\log(1+z) - S_{${k}}(z)|$ を計算してください。小数第 4 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.00006 },
        hint: ['At $z = -r$ every term of the tail has the same sign, so the M-test bound $\\sum_{k>n} r^k/k$ is attained there.', '$z = -r$ では残りのすべての項が同じ符号になるので、M 判定法の上界 $\\sum_{k>n} r^k/k$ はそこで到達されます。'],
        sol: [[`The bound is $\\sum_{k>${k}} ${rr}^k/k = -\\ln(1 - ${rr}) - \\sum_{k=1}^{${k}} ${rr}^k/k = ${n(-Math.log(1 - rr), 5)} - ${n(s, 5)}$.`, `上界は $\\sum_{k>${k}} ${rr}^k/k = -\\ln(1 - ${rr}) - \\sum_{k=1}^{${k}} ${rr}^k/k = ${n(-Math.log(1 - rr), 5)} - ${n(s, 5)}$ です。`], [`That is $${n(v, 4)}$, and it is the actual supremum because at $z = -${rr}$ the terms $(-1)^{k+1}(-${rr})^k/k = -${rr}^k/k$ all point the same way.`, `これは $${n(v, 4)}$ で、$z = -${rr}$ では項 $(-1)^{k+1}(-${rr})^k/k = -${rr}^k/k$ がすべて同じ向きなので、実際の上限です。`]],
        set: { ser: 2, n: k, r: rr },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(1, 9);
        return {
          q: [`For $\\sum_{k\\ge0} z^k$, write the M-test bound $M_{${k}}(r) = \\sup_{|z| \\le r} |1/(1-z) - S_{${k}}(z)|$ as a function of $r \\in (0, 1)$.`, `$\\sum_{k\\ge0} z^k$ について、M 判定法の上界 $M_{${k}}(r) = \\sup_{|z| \\le r} |1/(1-z) - S_{${k}}(z)|$ を $r \\in (0, 1)$ の式で書いてください。`],
          a: { type: 'expr', v: `r^${k + 1}/(1-r)`, vars: ['r'], dom: { r: [0.1, 0.9] } },
          hint: ['$1/(1-z) - S_n(z) = z^{n+1}/(1-z)$.', '$1/(1-z) - S_n(z) = z^{n+1}/(1-z)$ です。'],
          sol: [[`The error is $z^{${k + 1}}/(1 - z)$, and on $|z| \\le r$ we have $|z^{${k + 1}}| \\le r^{${k + 1}}$ and $|1 - z| \\ge 1 - r$, with both equalities at $z = r$.`, `誤差は $z^{${k + 1}}/(1 - z)$ で、$|z| \\le r$ では $|z^{${k + 1}}| \\le r^{${k + 1}}$、$|1 - z| \\ge 1 - r$ が成り立ち、どちらも $z = r$ で等号です。`], [`So $M_{${k}}(r) = r^{${k + 1}}/(1 - r)$, finite for each $r < 1$ but unbounded as $r \\to 1$: uniform on each smaller closed disc, not on the open unit disc.`, `したがって $M_{${k}}(r) = r^{${k + 1}}/(1 - r)$ です。各 $r < 1$ で有限ですが $r \\to 1$ で有界でなく、小さい閉円板それぞれでは一様、開単位円板では一様ではありません。`]],
          set: { ser: 0, n: k },
        };
      }
      if (form === 1) {
        const k = r.int(0, 3);
        const S = [
          ['$\\sum z^k$ on the open disc $|z| < 1$', '開円板 $|z| < 1$ 上の $\\sum z^k$', 1],
          ['$\\sum z^k / (k(k+1))$ on the closed disc $|z| \\le 1$', '閉円板 $|z| \\le 1$ 上の $\\sum z^k / (k(k+1))$', 0],
          ['$\\sum z^k / k!$ on the whole plane', '平面全体での $\\sum z^k / k!$', 1],
          ['$\\sum z^k$ on the closed disc $|z| \\le 0.99$', '閉円板 $|z| \\le 0.99$ 上の $\\sum z^k$', 0],
        ][k];
        return {
          q: [`Does ${S[0]} converge uniformly?`, `${S[0]} は一様収束しますか。`],
          a: { type: 'choice', opts: [['Yes', 'はい'], ['No', 'いいえ']], v: S[2], fixed: true },
          hint: ['Uniform means $\\sup |f - S_n| \\to 0$ over the whole set. Look for a convergent majorant $\\sum M_k$, or for points where the error stays large.', '一様とは、集合全体での $\\sup |f - S_n| \\to 0$ のことです。収束する優級数 $\\sum M_k$ を探すか、誤差が大きいままの点を探します。'],
          sol: [[[
            'For each $n$, the error $|z|^{n+1}/|1-z|$ is unbounded as $z \\to 1$ inside the disc.',
            'On $|z| \\le 1$, $|z^k / (k(k+1))| \\le 1/(k(k+1))$ and $\\sum 1/(k(k+1)) = 1$ converges.',
            'For each $n$, the tail at $z = r$ is $\\sum_{k>n} r^k/k!$, which tends to $\\infty$ as $r \\to \\infty$.',
            'On $|z| \\le 0.99$, $|z^k| \\le 0.99^k$ and $\\sum 0.99^k$ converges.'][k], [
            '各 $n$ で、誤差 $|z|^{n+1}/|1-z|$ は円板の中で $z \\to 1$ とすると有界でありません。',
            '$|z| \\le 1$ では $|z^k / (k(k+1))| \\le 1/(k(k+1))$ で、$\\sum 1/(k(k+1)) = 1$ は収束します。',
            '各 $n$ で、$z = r$ での残りは $\\sum_{k>n} r^k/k!$ で、$r \\to \\infty$ で $\\infty$ になります。',
            '$|z| \\le 0.99$ では $|z^k| \\le 0.99^k$ で、$\\sum 0.99^k$ は収束します。'][k]],
          [S[2] === 0 ? 'By the M-test the convergence is uniform.' : 'So $\\sup |f - S_n| = \\infty$ for every $n$: the convergence is pointwise but not uniform.', S[2] === 0 ? 'M 判定法により収束は一様です。' : 'したがってどの $n$ でも $\\sup |f - S_n| = \\infty$ で、収束は各点収束ですが一様ではありません。']],
          set: { ser: [0, 1, 3, 0][k], ...(k === 3 ? { r: 0.95 } : k === 1 ? { r: 1 } : {}) },
        };
      }
      const eps = r.pick([0.2, 0.1, 0.05, 0.04, 0.03, 0.025, 0.02]);
      let k = 0; while (1 / (k + 1) >= eps) k++;
      return {
        q: [`For $f(z) = \\sum_{k\\ge1} z^k/(k(k+1))$, how many terms $n$ are needed so that $|f(z) - S_n(z)| < ${eps}$ for every $z$ in the closed disc $|z| \\le 1$?`, `$f(z) = \\sum_{k\\ge1} z^k/(k(k+1))$ について、閉円板 $|z| \\le 1$ のすべての $z$ で $|f(z) - S_n(z)| < ${eps}$ となるには、何項 $n$ が必要ですか。`],
        a: { type: 'int', v: k },
        hint: ['The tail bound on $|z| \\le 1$ is $\\sum_{k>n} 1/(k(k+1)) = 1/(n+1)$, attained at $z = 1$.', '$|z| \\le 1$ での残りの上界は $\\sum_{k>n} 1/(k(k+1)) = 1/(n+1)$ で、$z = 1$ で到達します。'],
        sol: [[`We need $1/(n+1) < ${eps}$, so $n + 1 > ${n(1 / eps, 3)}$.`, `$1/(n+1) < ${eps}$、つまり $n + 1 > ${n(1 / eps, 3)}$ が必要です。`], [`The smallest such $n$ is $${k}$. Since the error at $z = 1$ equals the bound, fewer terms fail there: the M-test answer is sharp, and it holds on the boundary circle too.`, `そのような最小の $n$ は $${k}$ です。$z = 1$ での誤差は上界に等しいので、それより少ない項数ではそこで失敗します。M 判定法の答えは最良で、境界の円の上でも成り立ちます。`]],
        set: k <= 40 ? { ser: 1, r: 1, n: k } : { ser: 1, r: 1 },
      };
    },
  ];

  /* ---------------- uc-weierstrass ---------------- */
  const AS = [0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.75, 0.8, 0.9];
  Q['uc-weierstrass'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.pick(AS), N = r.int(1, 10), v = Math.pow(a, N) / (1 - a);
        return {
          q: [`For $W(x) = \\sum_{k\\ge0} a^k \\cos(\\pi b^k x)$ with $a = ${a}$, the M-test bounds $|W - W_N|$ by $\\sum_{k\\ge N} a^k$. What is this bound for $N = ${N}$? Four decimals.`, `$a = ${a}$ の $W(x) = \\sum_{k\\ge0} a^k \\cos(\\pi b^k x)$ について、M 判定法は $|W - W_N|$ を $\\sum_{k\\ge N} a^k$ で抑えます。$N = ${N}$ のときこの上界はいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.00006 },
          hint: ['$\\sum_{k\\ge N} a^k = a^N/(1 - a)$.', '$\\sum_{k\\ge N} a^k = a^N/(1 - a)$ です。'],
          sol: [[`$\\sum_{k\\ge ${N}} ${a}^k = ${a}^{${N}}/(1 - ${a}) = ${n(Math.pow(a, N), 5)}/${n(1 - a, 2)} = ${n(v, 4)}$.`, `$\\sum_{k\\ge ${N}} ${a}^k = ${a}^{${N}}/(1 - ${a}) = ${n(Math.pow(a, N), 5)}/${n(1 - a, 2)} = ${n(v, 4)}$ です。`], ['The bound does not depend on $x$ or on $b$, so $W_N \\to W$ uniformly, and $W$ is continuous as a uniform limit of continuous functions. At $x = 0$ the bound is reached.', '上界は $x$ にも $b$ にもよらないので $W_N \\to W$ は一様収束で、$W$ は連続関数の一様極限として連続です。$x = 0$ で上界に達します。']],
          set: { a, N: Math.min(N, 12) },
        };
      }
      if (form === 1) {
        const k = r.int(2, 30), which = r.int(0, 1);
        return which === 0 ? {
          q: [`Let $f_n(x) = \\sin(n^2 x)/n$. What is $\\sup_x |f_n'(x)|$ for $n = ${k}$?`, `$f_n(x) = \\sin(n^2 x)/n$ とします。$n = ${k}$ のとき $\\sup_x |f_n'(x)|$ はいくらですか。`],
          a: { type: 'int', v: k },
          hint: ['Differentiate: the chain rule brings out a factor $n^2$.', '微分すると、合成関数の微分で $n^2$ が前に出ます。'],
          sol: [[`$f_n'(x) = n^2 \\cos(n^2 x)/n = n \\cos(n^2 x)$, whose largest absolute value is $n = ${k}$.`, `$f_n'(x) = n^2 \\cos(n^2 x)/n = n \\cos(n^2 x)$ で、その絶対値の最大は $n = ${k}$ です。`], [`Meanwhile $\\sup |f_n| = 1/${k}$: the functions converge uniformly to $0$ while their derivatives do not converge at all.`, `一方 $\\sup |f_n| = 1/${k}$ です。関数は一様に $0$ へ収束するのに、導関数はまったく収束しません。`]],
        } : {
          q: [`Let $f_n(x) = \\sin(n^2 x)/n$. What is $\\sup_x |f_n(x)|$ for $n = ${k}$?`, `$f_n(x) = \\sin(n^2 x)/n$ とします。$n = ${k}$ のとき $\\sup_x |f_n(x)|$ はいくらですか。`],
          a: { type: 'num', v: 1 / k, show: `\\tfrac{1}{${k}}` },
          hint: ['$|\\sin| \\le 1$, with equality somewhere.', '$|\\sin| \\le 1$ で、どこかで等号になります。'],
          sol: [[`$|\\sin(n^2 x)| \\le 1$ with equality at $x = \\pi/(2n^2)$, so $\\sup |f_{${k}}| = 1/${k}$.`, `$|\\sin(n^2 x)| \\le 1$ で、$x = \\pi/(2n^2)$ で等号なので $\\sup |f_{${k}}| = 1/${k}$ です。`], ['This tends to $0$: uniform convergence to $0$, even though the slopes $n\\cos(n^2x)$ grow.', 'これは $0$ に近づくので $0$ へ一様収束しますが、傾き $n\\cos(n^2x)$ は大きくなります。']],
        };
      }
      const a = r.pick(AS), b = r.pick([3, 5, 7]), at1 = r.int(0, 1);
      return {
        q: [`For $W(x) = \\sum_{k\\ge0} ${a}^k \\cos(${b}^k \\pi x)$, what is $W(${at1})$? Four decimals.`, `$W(x) = \\sum_{k\\ge0} ${a}^k \\cos(${b}^k \\pi x)$ について、$W(${at1})$ はいくらですか。小数第 4 位まで答えてください。`],
        a: { type: 'num', v: (at1 ? -1 : 1) / (1 - a), tol: 0.00006 },
        hint: [at1 ? `$${b}^k$ is odd, so $\\cos(${b}^k \\pi) = -1$.` : '$\\cos 0 = 1$.', at1 ? `$${b}^k$ は奇数なので $\\cos(${b}^k \\pi) = -1$ です。` : '$\\cos 0 = 1$ です。'],
        sol: [[at1 ? `Every term is $${a}^k \\cdot (-1)$, so $W(1) = -\\sum ${a}^k$.` : `Every term is $${a}^k$, so $W(0) = \\sum ${a}^k$.`, at1 ? `どの項も $${a}^k \\cdot (-1)$ なので $W(1) = -\\sum ${a}^k$ です。` : `どの項も $${a}^k$ なので $W(0) = \\sum ${a}^k$ です。`], [`The geometric sum is $1/(1 - ${a}) = ${n(1 / (1 - a), 4)}$, so $W(${at1}) = ${n((at1 ? -1 : 1) / (1 - a), 4)}$, ${at1 ? 'the minimum' : 'the maximum'} of $W$.`, `等比級数の和は $1/(1 - ${a}) = ${n(1 / (1 - a), 4)}$ なので $W(${at1}) = ${n((at1 ? -1 : 1) / (1 - a), 4)}$ で、これは $W$ の${at1 ? '最小値' : '最大値'}です。`]],
        set: { a, b },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.pick([0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9]), b = r.pick([3, 5, 7]), rough = a * b >= 1;
        return {
          q: [`Is $W(x) = \\sum_k ${a}^k \\cos(${b}^k \\pi x)$ differentiable?`, `$W(x) = \\sum_k ${a}^k \\cos(${b}^k \\pi x)$ は微分可能ですか。`],
          a: { type: 'choice', opts: [['Yes, continuously differentiable everywhere', 'はい、至るところ連続微分可能'], ['No, differentiable nowhere', 'いいえ、どこでも微分できない']], v: rough ? 1 : 0, fixed: true },
          hint: ['Compare $ab$ with $1$: the differentiated series has terms of size $\\pi (ab)^k$.', '$ab$ を $1$ と比べます。項別に微分した級数の項の大きさは $\\pi (ab)^k$ です。'],
          sol: [[`Here $ab = ${n(a * b, 3)}$.`, `ここでは $ab = ${n(a * b, 3)}$ です。`], [rough ? 'Since $ab \\ge 1$, Hardy\'s theorem says $W$ is continuous but has no derivative at any point.' : 'Since $ab < 1$, the differentiated series is dominated by $\\pi \\sum (ab)^k < \\infty$, converges uniformly, and $W$ is continuously differentiable.', rough ? '$ab \\ge 1$ なので、ハーディの定理により $W$ は連続ですが、どの点でも微分できません。' : '$ab < 1$ なので、項別に微分した級数は $\\pi \\sum (ab)^k < \\infty$ で抑えられて一様収束し、$W$ は連続微分可能です。']],
          set: { a, b },
        };
      }
      if (form === 1) {
        const a = r.pick([0.4, 0.5, 0.6, 0.7, 0.8]), eps = r.pick([0.5, 0.2, 0.1, 0.05]);
        let N = 1; while (Math.pow(a, N) / (1 - a) >= eps) N++;
        return {
          q: [`With $a = ${a}$, what is the smallest $N$ for which $\\sup_x |W(x) - W_N(x)| < ${eps}$?`, `$a = ${a}$ のとき、$\\sup_x |W(x) - W_N(x)| < ${eps}$ となる最小の $N$ はいくつですか。`],
          a: { type: 'int', v: N },
          hint: ['The supremum is exactly $a^N/(1 - a)$, reached at $x = 0$.', '上限はちょうど $a^N/(1 - a)$ で、$x = 0$ で到達します。'],
          sol: [[`We need $${a}^N < ${eps}(1 - ${a}) = ${n(eps * (1 - a), 4)}$, so $N > \\ln(${n(eps * (1 - a), 4)})/\\ln ${a} = ${n(Math.log(eps * (1 - a)) / Math.log(a), 3)}$.`, `$${a}^N < ${eps}(1 - ${a}) = ${n(eps * (1 - a), 4)}$、つまり $N > \\ln(${n(eps * (1 - a), 4)})/\\ln ${a} = ${n(Math.log(eps * (1 - a)) / Math.log(a), 3)}$ が必要です。`], [`So $N = ${N}$: with that many terms the graph of $W_N$ stays within $${eps}$ of $W$ everywhere, however rough $W$ is.`, `したがって $N = ${N}$ です。これだけの項があれば、$W$ がどれほどぎざぎざでも、$W_N$ のグラフは至るところで $W$ から $${eps}$ 以内にあります。`]],
          ...(N <= 12 ? { set: { a, N } } : {}),
        };
      }
      const a = r.pick([0.5, 0.6, 0.7, 0.8, 0.9]), b = r.pick([3, 5, 7]), al = Math.log(1 / a) / Math.log(b);
      return {
        q: [`For $W(x) = \\sum_k ${a}^k \\cos(${b}^k \\pi x)$, compute the Hölder exponent $\\alpha = \\log(1/a)/\\log b$. Three decimals.`, `$W(x) = \\sum_k ${a}^k \\cos(${b}^k \\pi x)$ について、ヘルダー指数 $\\alpha = \\log(1/a)/\\log b$ を計算してください。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: al, tol: 0.0006 },
        hint: ['Natural or common logarithms give the same ratio.', '自然対数でも常用対数でも、比は同じです。'],
        sol: [[`$\\alpha = \\ln(1/${a})/\\ln ${b} = ${n(Math.log(1 / a), 4)}/${n(Math.log(b), 4)} = ${n(al, 3)}$.`, `$\\alpha = \\ln(1/${a})/\\ln ${b} = ${n(Math.log(1 / a), 4)}/${n(Math.log(b), 4)} = ${n(al, 3)}$ です。`], [al < 1 ? `So $|W(x+h) - W(x)| \\le C|h|^{${n(al, 3)}}$, and difference quotients can grow like $h^{${n(al - 1, 3)}}$: no derivative.` : `Since $\\alpha \\ge 1$ (that is, $ab \\le 1$), the graph is not rough in this sense; for $ab < 1$ it is even continuously differentiable.`, al < 1 ? `したがって $|W(x+h) - W(x)| \\le C|h|^{${n(al, 3)}}$ で、差分商は $h^{${n(al - 1, 3)}}$ のように大きくなりえて、微分係数はありません。` : `$\\alpha \\ge 1$（つまり $ab \\le 1$）なので、この意味でのぎざぎざはありません。$ab < 1$ ならさらに連続微分可能です。`]],
        set: { a, b },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.pick([0.4, 0.5, 0.6, 0.7, 0.8, 0.9]), b = r.pick([3, 5, 7]), c = a * b;
        return {
          q: [`For $W_N(x) = \\sum_{k=0}^{N-1} ${a}^k \\cos(${b}^k \\pi x)$, the M-test bound on the derivative is $\\pi \\sum_{k=0}^{N-1} (ab)^k$. Write it in closed form as a function of $N$.`, `$W_N(x) = \\sum_{k=0}^{N-1} ${a}^k \\cos(${b}^k \\pi x)$ について、導関数に対する M 判定法の上界は $\\pi \\sum_{k=0}^{N-1} (ab)^k$ です。これを $N$ の式で閉じた形に書いてください。`],
          a: { type: 'expr', v: `pi*((${c})^N-1)/(${c}-1)`, vars: ['N'], dom: { N: [1, 6] } },
          hint: ['A finite geometric sum: $\\sum_{k=0}^{N-1} q^k = (q^N - 1)/(q - 1)$.', '有限の等比級数です：$\\sum_{k=0}^{N-1} q^k = (q^N - 1)/(q - 1)$。'],
          sol: [[`Here $q = ab = ${n(c, 3)}$, so the bound is $\\pi\\,\\dfrac{${n(c, 3)}^N - 1}{${n(c, 3)} - 1}$.`, `ここでは $q = ab = ${n(c, 3)}$ なので、上界は $\\pi\\,\\dfrac{${n(c, 3)}^N - 1}{${n(c, 3)} - 1}$ です。`], [c > 1 ? 'Since $ab > 1$ it grows like $(ab)^N$: the partial sums converge uniformly, but their slopes have no uniform bound.' : 'Since $ab < 1$ it stays below $\\pi/(1 - ab)$: the derivatives converge uniformly too.', c > 1 ? '$ab > 1$ なので $(ab)^N$ のように増えます。部分和は一様収束しますが、その傾きには一様な上界がありません。' : '$ab < 1$ なので $\\pi/(1 - ab)$ より小さいままで、導関数も一様収束します。']],
          set: { a, b },
        };
      }
      if (form === 1) {
        const b = r.pick([3, 5, 7]), al = r.pick([0.2, 0.25, 0.5, 0.75]), a = Math.pow(b, -al);
        return {
          q: [`With $b = ${b}$, which $a$ gives the Weierstrass function the Hölder exponent $\\alpha = ${al}$? Four decimals.`, `$b = ${b}$ のとき、ワイエルシュトラス関数のヘルダー指数が $\\alpha = ${al}$ となる $a$ はいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: a, tol: 0.00006 },
          hint: ['Invert $\\alpha = \\log(1/a)/\\log b$.', '$\\alpha = \\log(1/a)/\\log b$ を $a$ について解きます。'],
          sol: [[`$\\log(1/a) = \\alpha \\log b$ gives $a = b^{-\\alpha} = ${b}^{-${al}}$.`, `$\\log(1/a) = \\alpha \\log b$ から $a = b^{-\\alpha} = ${b}^{-${al}}$ です。`], [`So $a = ${n(a, 4)}$, and $ab = ${n(a * b, 3)} \\ge 1$: the function is nowhere differentiable, rougher the smaller $\\alpha$ is.`, `したがって $a = ${n(a, 4)}$ で、$ab = ${n(a * b, 3)} \\ge 1$ なのでどこでも微分できません。$\\alpha$ が小さいほどぎざぎざが強くなります。`]],
          ...(a >= 0.2 && a <= 0.95 ? { set: { a: Math.round(a * 100) / 100, b } } : {}),
        };
      }
      const p = r.int(1, 4), q = r.int(1, 3);
      return {
        q: [`Let $f_n(x) = \\sin(n^${p} x)/n^${q}$. Find $\\sup_x |f_n'(x)|$ as a function of $n$.`, `$f_n(x) = \\sin(n^${p} x)/n^${q}$ とします。$\\sup_x |f_n'(x)|$ を $n$ の式で求めてください。`],
        a: { type: 'expr', v: `n^(${p - q})`, vars: ['n'], dom: { n: [1, 5] } },
        hint: ['Differentiate; the inner derivative is $n^p$.', '微分します。内側の微分は $n^p$ です。'],
        sol: [[`$f_n'(x) = n^{${p}} \\cos(n^{${p}} x)/n^{${q}}$, so $\\sup |f_n'| = n^{${p - q}}$.`, `$f_n'(x) = n^{${p}} \\cos(n^{${p}} x)/n^{${q}}$ なので $\\sup |f_n'| = n^{${p - q}}$ です。`], [`Since $\\sup|f_n| = n^{-${q}} \\to 0$ the functions converge uniformly; the derivatives ${p > q ? 'blow up' : p === q ? 'stay bounded, but $\\cos(n^p x)$ does not converge for most $x$' : 'tend to $0$ uniformly, so the limit may be differentiated term by term'}.`, `$\\sup|f_n| = n^{-${q}} \\to 0$ なので関数は一様収束します。導関数は${p > q ? '発散します' : p === q ? '有界ですが、$\\cos(n^p x)$ は多くの $x$ で収束しません' : '一様に $0$ へ近づくので、極限を項ごとに微分できます'}。`]],
      };
    },
  ];
})();
