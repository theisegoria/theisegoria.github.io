'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, frac } = P.util;
  const PI = Math.PI, TAU = 2 * PI, EG = 0.5772156649015329;

  /* ---- a small independent toolkit: primes, zeta on the critical line, its zeros ---- */
  const isPrime = (m) => { if (m < 2) return false; for (let d = 2; d * d <= m; d++) if (m % d === 0) return false; return true; };
  const primesTo = (x) => { const o = []; for (let m = 2; m <= x; m++) if (isPrime(m)) o.push(m); return o; };
  const PR = primesTo(200);
  const piCount = (x) => PR.filter((p) => p <= x).length;
  // Lambda(m) as [p, ln p] when m = p^k, else null
  const ppow = (m) => { for (const p of PR) { if (p > m) break; if (m % p === 0) { let q = m; while (q % p === 0) q /= p; return q === 1 ? p : null; } } return null; };
  const psiOf = (x) => { let s = 0; for (let m = 2; m <= x; m++) { const p = ppow(m); if (p) s += Math.log(p); } return s; };
  const lcmTo = (x) => { let l = 1; for (const p of PR) { if (p > x) break; let q = p; while (q * p <= x) q *= p; l *= q; } return l; };
  // zeta(1/2 + it) by Euler-Maclaurin, theta(t) by Stirling's series with the first correction terms
  const B = [1 / 6, -1 / 30, 1 / 42, -1 / 30, 5 / 66, -691 / 2730, 7 / 6, -3617 / 510];
  function zetaHalf(t) {
    const N = 10 + Math.ceil(t / 2); let re = 0, im = 0;
    for (let m = 1; m < N; m++) { const l = Math.log(m), a = Math.exp(-0.5 * l); re += a * Math.cos(t * l); im -= a * Math.sin(t * l); }
    const l = Math.log(N), a = Math.exp(-0.5 * l), ns = [a * Math.cos(t * l), -a * Math.sin(t * l)];
    const mul = (x, y) => [x[0] * y[0] - x[1] * y[1], x[0] * y[1] + x[1] * y[0]];
    const den = 0.25 + t * t, q = [(N * ns[0] * -0.5 + N * ns[1] * t) / den, (N * ns[1] * -0.5 - N * ns[0] * t) / den];
    re += q[0] + ns[0] / 2; im += q[1] + ns[1] / 2;
    let poly = [0.5, t], pw = [ns[0] / N, ns[1] / N], f = 1;
    for (let k = 1; k <= 8; k++) { f *= (2 * k - 1) * (2 * k); const tk = mul(poly, pw); re += (B[k - 1] / f) * tk[0]; im += (B[k - 1] / f) * tk[1]; poly = mul(poly, mul([0.5 + 2 * k - 1, t], [0.5 + 2 * k, t])); pw = [pw[0] / (N * N), pw[1] / (N * N)]; }
    return [re, im];
  }
  const thetaAsym = (t) => (t / 2) * Math.log(t / TAU) - t / 2 - PI / 8 + 1 / (48 * t) + 7 / (5760 * t ** 3);
  const hardy = (t) => { const z = zetaHalf(t), th = thetaAsym(t); return z[0] * Math.cos(th) - z[1] * Math.sin(th); };
  let ZS = null;
  const zeros = () => {
    if (ZS) return ZS;
    ZS = []; let t = 10, f = hardy(t);
    while (ZS.length < 24) { const t2 = t + 0.1, f2 = hardy(t2); if (f * f2 < 0) { let a = t, b = t2, fa = f; for (let i = 0; i < 50; i++) { const m = (a + b) / 2, fm = hardy(m); if (fa * fm <= 0) b = m; else { a = m; fa = fm; } } ZS.push((a + b) / 2); } t = t2; f = f2; }
    return ZS;
  };
  const r2 = (x) => Math.round(x * 100) / 100;

  /* ---------------- zeta-euler-product ---------------- */
  Q['zeta-euler-product'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const p = r.pick([2, 3, 5, 7]), s = r.pick([2, 3]), q = p ** s;
        return {
          q: [`What is the Euler factor $(1 - p^{-s})^{-1}$ for $p = ${p}$ and $s = ${s}$?`, `$p = ${p}$、$s = ${s}$ のとき、オイラー因子 $(1 - p^{-s})^{-1}$ はいくらですか。`],
          a: { type: 'num', v: q / (q - 1), show: frac(q, q - 1) },
          hint: ['$1 - p^{-s} = (p^s - 1)/p^s$; invert it.', '$1 - p^{-s} = (p^s - 1)/p^s$ です。これの逆数をとります。'],
          sol: [[`$p^{-s} = 1/${q}$, so $1 - p^{-s} = ${frac(q - 1, q)}$.`, `$p^{-s} = 1/${q}$ なので、$1 - p^{-s} = ${frac(q - 1, q)}$ です。`],
            [`The factor is $${frac(q, q - 1)} = 1 + ${frac(1, q)} + ${frac(1, q * q)} + \\cdots$: the powers of $${p}$ in the sum $\\sum n^{-s}$.`, `因子は $${frac(q, q - 1)} = 1 + ${frac(1, q)} + ${frac(1, q * q)} + \\cdots$ で、和 $\\sum n^{-s}$ のうち $${p}$ のべきの項にあたります。`]],
          set: { s },
        };
      }
      if (form === 1) {
        const x = r.int(12, 99);
        const ps = PR.filter((p) => p <= x);
        return {
          q: [`How many primes are there up to $x = ${x}$? That is, what is $\\pi(${x})$?`, `$x = ${x}$ 以下の素数はいくつありますか。つまり $\\pi(${x})$ はいくらですか。`],
          a: { type: 'int', v: ps.length },
          hint: ['Cross out multiples of 2, 3, 5 and 7: every composite number below 100 has one of them as a factor.', '2、3、5、7 の倍数を消します。100 未満の合成数は、どれもこのどれかを因数にもちます。'],
          sol: [[`The primes up to $${x}$ are $${ps.join(', ')}$.`, `$${x}$ 以下の素数は $${ps.join(', ')}$ です。`],
            [`So $\\pi(${x}) = ${ps.length}$, the height of the staircase at $x = ${x}$; compare $x/\\ln x = ${n(x / Math.log(x), 2)}$.`, `したがって $\\pi(${x}) = ${ps.length}$ で、これは $x = ${x}$ での階段の高さです。$x/\\ln x = ${n(x / Math.log(x), 2)}$ と比べてください。`]],
          set: { lx: 2 },
        };
      }
      const k = r.int(1, 3), s = r.pick([1, 2]), ps = PR.slice(0, k);
      const num = ps.reduce((a, p) => a * p ** s, 1), den = ps.reduce((a, p) => a * (p ** s - 1), 1);
      return {
        q: [`Compute the truncated Euler product $\\prod_{p \\le ${ps[k - 1]}} (1 - p^{-s})^{-1}$ at $s = ${s}$.`, `$s = ${s}$ での途中までのオイラー積 $\\prod_{p \\le ${ps[k - 1]}} (1 - p^{-s})^{-1}$ を計算してください。`],
        a: { type: 'num', v: num / den, show: frac(num, den) },
        hint: ['Each factor is $p^s/(p^s - 1)$.', '各因子は $p^s/(p^s - 1)$ です。'],
        sol: [[`The factors are $${ps.map((p) => frac(p ** s, p ** s - 1)).join(' \\cdot ')}$.`, `因子は $${ps.map((p) => frac(p ** s, p ** s - 1)).join(' \\cdot ')}$ です。`],
          [`Their product is $${frac(num, den)} = ${n(num / den, 4)}$. ${s === 1 ? 'At $s = 1$ every finite product is finite, although $\\zeta$ has a pole there.' : `It is below $\\zeta(2) = \\pi^2/6 \\approx 1.6449$, because the integers with a prime factor above $${ps[k - 1]}$ are missing.`}`, `積は $${frac(num, den)} = ${n(num / den, 4)}$ です。${s === 1 ? '$\\zeta$ は $s = 1$ に極をもちますが、有限個の因子の積はそこでも有限です。' : `$${ps[k - 1]}$ より大きい素因数をもつ整数が抜けているので、$\\zeta(2) = \\pi^2/6 \\approx 1.6449$ より小さくなります。`}`]],
        set: s === 2 ? { s: 2, np: k } : { np: k },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(3, 6), x = 10 ** k, v = x / Math.log(x);
        return {
          q: [`The prime number theorem says $\\pi(x) \\sim x/\\ln x$. Evaluate $x/\\ln x$ at $x = 10^{${k}}$.`, `素数定理は $\\pi(x) \\sim x/\\ln x$ を主張します。$x = 10^{${k}}$ で $x/\\ln x$ を計算してください。`],
          a: { type: 'num', v, rel: 0.002 },
          hint: ['$\\ln 10^k = k \\ln 10 \\approx 2.302585\\,k$.', '$\\ln 10^k = k \\ln 10 \\approx 2.302585\\,k$ です。'],
          sol: [[`$\\ln 10^{${k}} = ${k} \\times 2.302585 = ${n(k * Math.LN10, 4)}$.`, `$\\ln 10^{${k}} = ${k} \\times 2.302585 = ${n(k * Math.LN10, 4)}$ です。`],
            [`$10^{${k}}/${n(k * Math.LN10, 4)} = ${n(v, 1)}$. The true count $\\pi(10^{${k}})$ is larger: $x/\\ln x$ lags behind, the ratio tends to $1$ only slowly, and $\\operatorname{Li}(x)$ is the far better approximation.`, `$10^{${k}}/${n(k * Math.LN10, 4)} = ${n(v, 1)}$ です。実際の個数 $\\pi(10^{${k}})$ はこれより大きく、$x/\\ln x$ は遅れをとります。比はゆっくりとしか $1$ に近づかず、$\\operatorname{Li}(x)$ のほうがはるかによい近似です。`]],
          set: { lx: k },
        };
      }
      if (form === 1) {
        const h = r.pick([0.05, 0.1, 0.2, 0.25, 0.5]), v = 1 / h + EG;
        return {
          q: [`Near its pole, $\\zeta(s) = \\dfrac{1}{s - 1} + \\gamma + O(s - 1)$ with $\\gamma = 0.5772$. Use this to estimate $\\zeta(${n(1 + h)})$.`, `極の近くでは $\\zeta(s) = \\dfrac{1}{s - 1} + \\gamma + O(s - 1)$、$\\gamma = 0.5772$ です。これを使って $\\zeta(${n(1 + h)})$ を見積もってください。`],
          a: { type: 'num', v, rel: 0.003 },
          hint: ['Put $s - 1 = ' + n(h) + '$.', '$s - 1 = ' + n(h) + '$ を代入します。'],
          sol: [[`$1/(s-1) = 1/${n(h)} = ${n(1 / h)}$.`, `$1/(s-1) = 1/${n(h)} = ${n(1 / h)}$ です。`],
            [`Adding $\\gamma$ gives $${n(v, 4)}$. The pole dominates: $(s - 1)\\zeta(s) = ${n(h * v, 4)}$, close to $1$.`, `$\\gamma$ を加えて $${n(v, 4)}$ です。極が支配的で、$(s - 1)\\zeta(s) = ${n(h * v, 4)}$ は $1$ に近い値です。`]],
          set: { s: r2(1 + h) },
        };
      }
      const k = r.int(2, 5), ps = PR.slice(0, k), prod = ps.reduce((a, p) => a / (1 - p ** -2), 1), z2 = PI * PI / 6, miss = 100 * (1 - prod / z2);
      return {
        q: [`$\\zeta(2) = \\pi^2/6$. What percentage of $\\zeta(2)$ is still missing from the product over the primes $p \\le ${ps[k - 1]}$, that is $100\\,(1 - \\prod/\\zeta(2))$? Two decimals.`, `$\\zeta(2) = \\pi^2/6$ です。素数 $p \\le ${ps[k - 1]}$ にわたる積では、$\\zeta(2)$ の何パーセントがまだ足りませんか。つまり $100\\,(1 - \\prod/\\zeta(2))$ を小数第 2 位まで求めてください。`],
        a: { type: 'num', v: miss, tol: 0.006, unit: ['%', '%'] },
        hint: ['Multiply the factors $p^2/(p^2 - 1)$, then divide by $\\pi^2/6 = 1.644934$.', '因子 $p^2/(p^2 - 1)$ を掛け合わせ、$\\pi^2/6 = 1.644934$ で割ります。'],
        sol: [[`$\\prod = ${ps.map((p) => frac(p * p, p * p - 1)).join(' \\cdot ')} = ${n(prod, 5)}$.`, `$\\prod = ${ps.map((p) => frac(p * p, p * p - 1)).join(' \\cdot ')} = ${n(prod, 5)}$ です。`],
          [`$\\prod/\\zeta(2) = ${n(prod / z2, 5)}$, so $${n(miss, 2)}\\%$ is missing: the share of $\\sum n^{-2}$ carried by the $n$ with a prime factor above $${ps[k - 1]}$.`, `$\\prod/\\zeta(2) = ${n(prod / z2, 5)}$ なので、足りないのは $${n(miss, 2)}\\%$ です。これは $\\sum n^{-2}$ のうち、$${ps[k - 1]}$ より大きい素因数をもつ $n$ が担う割合です。`]],
        set: { s: 2, np: k },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(2, 3), M = r.pick([30, 40, 50, 60, 80, 100]), ps = PR.slice(0, k);
        const sm = []; for (let m = 1; m <= M; m++) { let q = m; for (const p of ps) while (q % p === 0) q /= p; if (q === 1) sm.push(m); }
        return {
          q: [`Expand $\\prod_{p \\le ${ps[k - 1]}} (1 - p^{-s})^{-1}$ as a Dirichlet series $\\sum a_m m^{-s}$. How many $m \\le ${M}$ have $a_m \\ne 0$?`, `$\\prod_{p \\le ${ps[k - 1]}} (1 - p^{-s})^{-1}$ をディリクレ級数 $\\sum a_m m^{-s}$ に展開します。$a_m \\ne 0$ となる $m \\le ${M}$ はいくつありますか。`],
          a: { type: 'int', v: sm.length },
          hint: ['Multiplying the geometric series produces every $m = ' + ps.map((p, i) => `${p}^{e_${i + 1}}`).join('\\,') + '$ exactly once.', '幾何級数を掛け合わせると、$m = ' + ps.map((p, i) => `${p}^{e_${i + 1}}`).join('\\,') + '$ の形の数がちょうど 1 回ずつ現れます。'],
          sol: [[`Each $m$ whose prime factors all lie in $\\{${ps.join(',')}\\}$ appears once, with $a_m = 1$, by unique factorisation; every other $m$ is absent.`, `素因数分解の一意性により、素因数がすべて $\\{${ps.join(',')}\\}$ に入る $m$ はそれぞれ 1 回だけ $a_m = 1$ で現れ、それ以外の $m$ は現れません。`],
            [`Up to $${M}$ these are $${sm.join(', ')}$: $${sm.length}$ numbers. Letting the list of primes grow to all primes recovers every $m$, which is Euler's product formula.`, `$${M}$ までのそれらは $${sm.join(', ')}$ の $${sm.length}$ 個です。素数の列をすべての素数まで伸ばすとすべての $m$ が現れ、これがオイラー積の公式です。`]],
          set: { np: k },
        };
      }
      if (form === 1) {
        const k = r.int(1, 4), ps = PR.slice(0, k), pr = ps.reduce((a, p) => a * (1 - p ** -2), 1);
        return {
          q: [`Two integers are chosen at random, and a prime $p$ divides both with probability $p^{-2}$. Assuming independence, what is the probability that they share no prime factor $p \\le ${ps[k - 1]}$? Four decimals.`, `整数を二つでたらめに選びます。素数 $p$ が両方を割る確率は $p^{-2}$ です。独立性を仮定すると、二つが $p \\le ${ps[k - 1]}$ の素因数を共有しない確率はいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: pr, tol: 0.00006 },
          hint: ['Multiply $1 - p^{-2}$ over the primes: this is the reciprocal of the truncated Euler product at $s = 2$.', '素数にわたって $1 - p^{-2}$ を掛けます。これは $s = 2$ での途中までのオイラー積の逆数です。'],
          sol: [[`$\\prod_{p \\le ${ps[k - 1]}} (1 - p^{-2}) = ${ps.map((p) => frac(p * p - 1, p * p)).join(' \\cdot ')} = ${n(pr, 5)}$.`, `$\\prod_{p \\le ${ps[k - 1]}} (1 - p^{-2}) = ${ps.map((p) => frac(p * p - 1, p * p)).join(' \\cdot ')} = ${n(pr, 5)}$ です。`],
            [`With all primes the product is $1/\\zeta(2) = 6/\\pi^2 \\approx 0.6079$, the probability that two random integers are coprime; the truncated value is larger because fewer primes are excluded.`, `すべての素数にわたる積は $1/\\zeta(2) = 6/\\pi^2 \\approx 0.6079$ で、でたらめな二つの整数が互いに素である確率です。途中までの値は、除く素数が少ないぶん大きくなります。`]],
          set: { s: 2, np: k },
        };
      }
      const p = r.pick([2, 3, 5, 7]);
      return {
        q: [`Taking logarithms, $\\ln\\zeta(s) = -\\sum_p \\ln(1 - p^{-s})$. Differentiate the term for $p = ${p}$, $-\\ln(1 - ${p}^{-s})$, with respect to $s$.`, `対数をとると $\\ln\\zeta(s) = -\\sum_p \\ln(1 - p^{-s})$ です。$p = ${p}$ の項 $-\\ln(1 - ${p}^{-s})$ を $s$ で微分してください。`],
        a: { type: 'expr', v: `-ln(${p})/(${p}^s-1)`, vars: ['s'], dom: { s: [1.2, 3] }, lhs: ['d/ds', 'd/ds'] },
        hint: [`$\\dfrac{d}{ds} ${p}^{-s} = -\\ln ${p} \\cdot ${p}^{-s}$.`, `$\\dfrac{d}{ds} ${p}^{-s} = -\\ln ${p} \\cdot ${p}^{-s}$ です。`],
        sol: [[`By the chain rule the derivative is $-\\dfrac{\\ln ${p} \\cdot ${p}^{-s}}{1 - ${p}^{-s}}$.`, `連鎖律により、導関数は $-\\dfrac{\\ln ${p} \\cdot ${p}^{-s}}{1 - ${p}^{-s}}$ です。`],
          [`Multiplying top and bottom by $${p}^s$ gives $-\\dfrac{\\ln ${p}}{${p}^s - 1} = -\\ln ${p}\\,(${p}^{-s} + ${p}^{-2s} + \\cdots)$. Summed over all $p$ this is $\\zeta'(s)/\\zeta(s) = -\\sum \\Lambda(m) m^{-s}$: the von Mangoldt function appears, and with it $\\psi(x)$.`, `分母と分子に $${p}^s$ を掛けると $-\\dfrac{\\ln ${p}}{${p}^s - 1} = -\\ln ${p}\\,(${p}^{-s} + ${p}^{-2s} + \\cdots)$ です。これをすべての $p$ について足すと $\\zeta'(s)/\\zeta(s) = -\\sum \\Lambda(m) m^{-s}$ となり、フォン・マンゴルト関数が、そしてそれとともに $\\psi(x)$ が現れます。`]],
      };
    },
  ];

  /* ---------------- zeta-critical-line ---------------- */
  Q['zeta-critical-line'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const T = r.int(12, 42), zs = zeros().filter((g) => g <= T);
        return {
          q: [`How many nontrivial zeros $\\tfrac12 + i\\gamma$ of $\\zeta$ have $0 < \\gamma \\le ${T}$?`, `$\\zeta$ の非自明な零点 $\\tfrac12 + i\\gamma$ のうち、$0 < \\gamma \\le ${T}$ を満たすものはいくつありますか。`],
          a: { type: 'int', v: zs.length },
          hint: ['Count the sign changes of Hardy\'s $Z(t)$ on $0 < t \\le ' + T + '$, or the times the path passes through the origin.', `$0 < t \\le ${T}$ でハーディの $Z(t)$ の符号が変わる回数、または曲線が原点を通る回数を数えます。`],
          sol: [[zs.length ? `The zeros up to $${T}$ have $\\gamma = ${zs.map((g) => n(g, 3)).join(',\\ ')}$.` : `The first zero has $\\gamma = ${n(zeros()[0], 3)} > ${T}$.`, zs.length ? `$${T}$ までの零点は $\\gamma = ${zs.map((g) => n(g, 3)).join(',\\ ')}$ です。` : `最初の零点は $\\gamma = ${n(zeros()[0], 3)} > ${T}$ です。`],
            [`So there are $${zs.length}$; the smooth count $\\vartheta(T)/\\pi + 1 = ${n(thetaAsym(T) / PI + 1, 2)}$ agrees to within $1$.`, `したがって $${zs.length}$ 個です。滑らかな近似 $\\vartheta(T)/\\pi + 1 = ${n(thetaAsym(T) / PI + 1, 2)}$ とは $1$ 以内で一致します。`]],
          set: { sig: 0.5, t: T },
        };
      }
      if (form === 1) {
        const g = r.pick([14.13, 21.02, 25.01, 30.42, 32.94, 37.59]), opts = [[`$\\tfrac12 - ${g}i$`, `$\\tfrac12 - ${g}i$`], [`$-\\tfrac12 + ${g}i$`, `$-\\tfrac12 + ${g}i$`], [`$\\tfrac12 + ${n(2 * g)}i$`, `$\\tfrac12 + ${n(2 * g)}i$`], [`$1 + ${g}i$`, `$1 + ${g}i$`]];
        return {
          q: [`$\\rho = \\tfrac12 + ${g}i$ is (to two decimals) a zero of $\\zeta$. Which of these is then also a zero?`, `$\\rho = \\tfrac12 + ${g}i$ は（小数第 2 位までで）$\\zeta$ の零点です。次のうち、やはり零点であるのはどれですか。`],
          a: { type: 'choice', opts, v: 0 },
          hint: ['$\\zeta(\\bar s) = \\overline{\\zeta(s)}$, because the series has real coefficients.', '級数の係数が実数なので $\\zeta(\\bar s) = \\overline{\\zeta(s)}$ です。'],
          sol: [['Since $\\zeta(\\bar s) = \\overline{\\zeta(s)}$, the conjugate $\\bar\\rho$ is a zero; the functional equation also makes $1 - \\rho$ a zero.', '$\\zeta(\\bar s) = \\overline{\\zeta(s)}$ なので、共役 $\\bar\\rho$ も零点です。関数等式により $1 - \\rho$ も零点になります。'],
            [`For a zero on the critical line both give the same point $\\tfrac12 - ${g}i$: the zeros come in conjugate pairs, which is why the figure shows only $t \\ge 0$.`, `臨界線上の零点では、どちらも同じ点 $\\tfrac12 - ${g}i$ になります。零点は共役な対で現れるので、図には $t \\ge 0$ だけを描いています。`]],
        };
      }
      const m = r.int(1, 4), Bm = [1 / 6, -1 / 30, 1 / 42, -1 / 30][m - 1], Bt = ['\\tfrac16', '-\\tfrac1{30}', '\\tfrac1{42}', '-\\tfrac1{30}'][m - 1], v = -Bm / (2 * m);
      const den = Math.round(1 / Math.abs(v));
      return {
        q: [`For $m \\ge 1$, $\\zeta(1 - 2m) = -B_{2m}/(2m)$. With $B_{${2 * m}} = ${Bt}$, what is $\\zeta(${1 - 2 * m})$?`, `$m \\ge 1$ のとき $\\zeta(1 - 2m) = -B_{2m}/(2m)$ です。$B_{${2 * m}} = ${Bt}$ として、$\\zeta(${1 - 2 * m})$ はいくらですか。`],
        a: { type: 'num', v, show: `${v < 0 ? '-' : ''}\\tfrac{1}{${den}}`, rel: 1e-6 },
        hint: ['Substitute $m = ' + m + '$.', '$m = ' + m + '$ を代入します。'],
        sol: [[`$\\zeta(${1 - 2 * m}) = -\\dfrac{B_{${2 * m}}}{${2 * m}} = -\\dfrac{${Bt}}{${2 * m}} = ${v < 0 ? '-' : ''}\\tfrac{1}{${den}}$.`, `$\\zeta(${1 - 2 * m}) = -\\dfrac{B_{${2 * m}}}{${2 * m}} = -\\dfrac{${Bt}}{${2 * m}} = ${v < 0 ? '-' : ''}\\tfrac{1}{${den}}$ です。`],
          ['These values come from the analytic continuation, not from the series $\\sum n^{-s}$, which diverges there; in the landscape they sit to the left of the critical strip.', 'これらの値は解析接続から得られるもので、そこで発散する級数 $\\sum n^{-s}$ からではありません。地形では臨界帯の左側にあたります。']],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const T = r.int(15, 42), v = thetaAsym(T) / PI + 1;
        return {
          q: [`Using $\\vartheta(t) \\approx \\dfrac t2 \\ln\\dfrac{t}{2\\pi} - \\dfrac t2 - \\dfrac\\pi8$, evaluate the smooth zero count $\\vartheta(T)/\\pi + 1$ at $T = ${T}$. Two decimals.`, `$\\vartheta(t) \\approx \\dfrac t2 \\ln\\dfrac{t}{2\\pi} - \\dfrac t2 - \\dfrac\\pi8$ を使って、零点の個数の滑らかな近似 $\\vartheta(T)/\\pi + 1$ を $T = ${T}$ で求めてください。小数第 2 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.012 },
          hint: ['$\\ln(T/2\\pi)$ first; the correction $1/(48T)$ is below $0.002$ here.', 'まず $\\ln(T/2\\pi)$ を求めます。補正項 $1/(48T)$ はここでは $0.002$ 未満です。'],
          sol: [[`$\\ln(${T}/2\\pi) = ${n(Math.log(T / TAU), 4)}$, so $\\vartheta(${T}) \\approx ${n(T / 2, 1)} \\times ${n(Math.log(T / TAU), 4)} - ${n(T / 2, 1)} - 0.3927 = ${n(thetaAsym(T), 3)}$.`, `$\\ln(${T}/2\\pi) = ${n(Math.log(T / TAU), 4)}$ なので、$\\vartheta(${T}) \\approx ${n(T / 2, 1)} \\times ${n(Math.log(T / TAU), 4)} - ${n(T / 2, 1)} - 0.3927 = ${n(thetaAsym(T), 3)}$ です。`],
            [`$\\vartheta(T)/\\pi + 1 = ${n(v, 2)}$, against an actual count of $${zeros().filter((g) => g <= T).length}$: the error $S(T)$ is small and changes sign.`, `$\\vartheta(T)/\\pi + 1 = ${n(v, 2)}$ で、実際の個数は $${zeros().filter((g) => g <= T).length}$ です。誤差 $S(T)$ は小さく、符号を変えます。`]],
          set: { sig: 0.5, t: T },
        };
      }
      if (form === 1) {
        const T = r.pick([20, 50, 100, 200, 500, 1000]), v = TAU / Math.log(T / TAU);
        return {
          q: [`At height $T$ the zeros are spaced on average $2\\pi/\\ln(T/2\\pi)$ apart. What is the mean spacing at $T = ${T}$?`, `高さ $T$ での零点の平均間隔は $2\\pi/\\ln(T/2\\pi)$ です。$T = ${T}$ での平均間隔はいくらですか。`],
          a: { type: 'num', v, rel: 0.003 },
          hint: ['It is the reciprocal of the density $\\vartheta\'(T)/\\pi \\approx \\ln(T/2\\pi)/2\\pi$.', '密度 $\\vartheta\'(T)/\\pi \\approx \\ln(T/2\\pi)/2\\pi$ の逆数です。'],
          sol: [[`$\\ln(${T}/2\\pi) = ${n(Math.log(T / TAU), 4)}$.`, `$\\ln(${T}/2\\pi) = ${n(Math.log(T / TAU), 4)}$ です。`],
            [`$2\\pi/${n(Math.log(T / TAU), 4)} = ${n(v, 4)}$. The zeros crowd together slowly as $T$ grows, like $1/\\ln T$.`, `$2\\pi/${n(Math.log(T / TAU), 4)} = ${n(v, 4)}$ です。$T$ が大きくなると、零点は $1/\\ln T$ のようにゆっくりと密になります。`]],
          ...(T <= 42 ? { set: { sig: 0.5, t: T } } : {}),
        };
      }
      const t = r2(r.real(5, 40, 2)), z = zetaHalf(t), th = thetaAsym(t), Z = z[0] * Math.cos(th) - z[1] * Math.sin(th);
      return {
        q: [`At $t = ${n(t)}$, $\\zeta(\\tfrac12 + it) = ${n(z[0], 4)} ${z[1] < 0 ? '-' : '+'} ${n(Math.abs(z[1]), 4)}i$ and $\\vartheta(t) = ${n(th, 4)}$. Compute Hardy's $Z(t) = e^{i\\vartheta(t)}\\zeta(\\tfrac12 + it)$. Three decimals.`, `$t = ${n(t)}$ で $\\zeta(\\tfrac12 + it) = ${n(z[0], 4)} ${z[1] < 0 ? '-' : '+'} ${n(Math.abs(z[1]), 4)}i$、$\\vartheta(t) = ${n(th, 4)}$ です。ハーディの $Z(t) = e^{i\\vartheta(t)}\\zeta(\\tfrac12 + it)$ を小数第 3 位まで求めてください。`],
        a: { type: 'num', v: Z, tol: 0.003 },
        hint: ['$Z$ is real, so only the real part of the product is needed: $a\\cos\\vartheta - b\\sin\\vartheta$.', '$Z$ は実数なので、積の実部 $a\\cos\\vartheta - b\\sin\\vartheta$ だけを求めれば十分です。'],
        sol: [[`$\\cos\\vartheta = ${n(Math.cos(th), 4)}$, $\\sin\\vartheta = ${n(Math.sin(th), 4)}$.`, `$\\cos\\vartheta = ${n(Math.cos(th), 4)}$、$\\sin\\vartheta = ${n(Math.sin(th), 4)}$ です。`],
          [`$Z = ${n(z[0], 4)} \\times ${n(Math.cos(th), 4)} - (${n(z[1], 4)}) \\times ${n(Math.sin(th), 4)} = ${n(Z, 3)}$. Its absolute value is $|\\zeta(\\tfrac12 + it)| = ${n(Math.hypot(z[0], z[1]), 3)}$, and its sign tells which side of a zero you are on.`, `$Z = ${n(z[0], 4)} \\times ${n(Math.cos(th), 4)} - (${n(z[1], 4)}) \\times ${n(Math.sin(th), 4)} = ${n(Z, 3)}$ です。絶対値は $|\\zeta(\\tfrac12 + it)| = ${n(Math.hypot(z[0], z[1]), 3)}$ で、符号は零点のどちら側にいるかを示します。`]],
        set: { sig: 0.5, t },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(3, 10), f = (t) => thetaAsym(t) / PI + 1 - (k - 0.5);
        let a = 8, b = 60; for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (f(m) < 0) a = m; else b = m; }
        const T = (a + b) / 2;
        return {
          q: [`Using $\\vartheta(t) \\approx \\dfrac t2 \\ln\\dfrac{t}{2\\pi} - \\dfrac t2 - \\dfrac\\pi8$, find the height $T$ at which the smooth count $\\vartheta(T)/\\pi + 1$ equals $${k - 0.5}$, on average halfway between zero number ${k - 1} and zero number ${k}. One decimal.`, `$\\vartheta(t) \\approx \\dfrac t2 \\ln\\dfrac{t}{2\\pi} - \\dfrac t2 - \\dfrac\\pi8$ を使って、滑らかな近似 $\\vartheta(T)/\\pi + 1$ が $${k - 0.5}$ になる高さ $T$ を求めてください。平均すると第 ${k - 1} の零点と第 ${k} の零点の中間です。小数第 1 位まで答えてください。`],
          a: { type: 'num', v: T, tol: 0.06 },
          hint: ['$\\vartheta$ is increasing for $t > 7$: solve by bisection or Newton, starting near the zeros you can see.', '$\\vartheta$ は $t > 7$ で増加します。見えている零点の近くから始めて、二分法かニュートン法で解きます。'],
          sol: [[`We need $\\vartheta(T) = (${k - 0.5} - 1)\\pi = ${n((k - 1.5) * PI, 4)}$.`, `$\\vartheta(T) = (${k - 0.5} - 1)\\pi = ${n((k - 1.5) * PI, 4)}$ となる $T$ を求めます。`],
            [`Bisection gives $T \\approx ${n(T, 2)}$, where $\\vartheta(T) = ${n(thetaAsym(T), 3)}$.`, `二分法で $T \\approx ${n(T, 2)}$ が得られ、そこで $\\vartheta(T) = ${n(thetaAsym(T), 3)}$ です。`],
            [`The actual zeros ${k - 1} and ${k} are at $${n(zeros()[k - 2], 2)}$ and $${n(zeros()[k - 1], 2)}$: one on each side, as the count predicts.`, `実際の第 ${k - 1}、第 ${k} の零点は $${n(zeros()[k - 2], 2)}$ と $${n(zeros()[k - 1], 2)}$ にあり、近似どおり両側に一つずつあります。`]],
          ...(T <= 42 ? { set: { sig: 0.5, t: r2(T) } } : {}),
        };
      }
      if (form === 1) {
        return {
          q: ['Differentiate the approximation $\\vartheta(t) \\approx \\dfrac t2 \\ln\\dfrac{t}{2\\pi} - \\dfrac t2 - \\dfrac\\pi8$ with respect to $t$.', '近似式 $\\vartheta(t) \\approx \\dfrac t2 \\ln\\dfrac{t}{2\\pi} - \\dfrac t2 - \\dfrac\\pi8$ を $t$ で微分してください。'],
          a: { type: 'expr', v: '0.5*ln(t/(2*pi))', vars: ['t'], dom: { t: [10, 60] }, lhs: ["θ'(t)", "θ'(t)"] },
          hint: ['Product rule on $\\tfrac t2 \\ln t$; the constant $-\\tfrac t2 \\ln 2\\pi$ is linear.', '$\\tfrac t2 \\ln t$ には積の微分法を使います。$-\\tfrac t2 \\ln 2\\pi$ は一次式です。'],
          sol: [['$\\dfrac{d}{dt}\\Bigl(\\dfrac t2 \\ln\\dfrac{t}{2\\pi}\\Bigr) = \\dfrac12 \\ln\\dfrac{t}{2\\pi} + \\dfrac12$, and $-\\tfrac t2$ contributes $-\\tfrac12$.', '$\\dfrac{d}{dt}\\Bigl(\\dfrac t2 \\ln\\dfrac{t}{2\\pi}\\Bigr) = \\dfrac12 \\ln\\dfrac{t}{2\\pi} + \\dfrac12$ で、$-\\tfrac t2$ の寄与は $-\\tfrac12$ です。'],
            ['So $\\vartheta\'(t) \\approx \\tfrac12 \\ln(t/2\\pi)$. Divided by $\\pi$ it is the density of zeros: about $\\ln(t/2\\pi)/2\\pi$ zeros per unit of height.', 'したがって $\\vartheta\'(t) \\approx \\tfrac12 \\ln(t/2\\pi)$ です。$\\pi$ で割ると零点の密度になり、高さ 1 あたりおよそ $\\ln(t/2\\pi)/2\\pi$ 個の零点があります。']],
        };
      }
      const sg = r.pick([0, 0.1, 0.2, 0.3, 0.7, 0.8, 0.9, 1]);
      return {
        q: [`Trace $\\zeta(\\sigma + it)$ for $0 \\le t \\le 42$ with $\\sigma = ${sg}$. Does the path pass through the origin?`, `$\\sigma = ${sg}$ として、$0 \\le t \\le 42$ の範囲で $\\zeta(\\sigma + it)$ をたどります。曲線は原点を通りますか。`],
        a: { type: 'choice', opts: [['No: every zero with $0 < t \\le 42$ is on the line $\\sigma = \\tfrac12$', 'いいえ：$0 < t \\le 42$ の零点はすべて直線 $\\sigma = \\tfrac12$ 上にある'], ['Yes, once for every zero, as on the critical line', 'はい、臨界線と同じく零点ごとに 1 回通る'], ['Yes, because the path is a closed curve around the origin', 'はい、曲線は原点を囲む閉曲線だから'], ['It cannot be decided without the Riemann hypothesis', 'リーマン予想なしには決められない']], v: 0 },
        hint: ['The path meets the origin exactly where $\\zeta(\\sigma + it) = 0$. Where are the zeros at these heights?', '曲線が原点を通るのは、ちょうど $\\zeta(\\sigma + it) = 0$ となるところです。この高さの零点はどこにありますか。'],
        sol: [['A point of the path is $0$ exactly when $\\sigma + it$ is a zero of $\\zeta$.', '曲線上の点が $0$ になるのは、$\\sigma + it$ が $\\zeta$ の零点であるときに限ります。'],
          [`The zeros with $0 < t \\le 42$, at $t = ${zeros().filter((g) => g <= 42).map((g) => n(g, 2)).join(',\\ ')}$, have all been located on $\\sigma = \\tfrac12$, so at $\\sigma = ${sg}$ the path misses the origin. This is a finite check, not the Riemann hypothesis, which concerns all heights.`, `$0 < t \\le 42$ の零点 $t = ${zeros().filter((g) => g <= 42).map((g) => n(g, 2)).join(',\\ ')}$ はすべて $\\sigma = \\tfrac12$ 上にあることが確かめられているので、$\\sigma = ${sg}$ では曲線は原点を通りません。これは有限の範囲の確認で、すべての高さについてのリーマン予想とは別です。`]],
        set: { sig: sg, t: 42 },
      };
    },
  ];

  /* ---------------- zeta-explicit-formula ---------------- */
  const wave = (x, g) => { const l = Math.log(x); return -2 * Math.sqrt(x) * (0.5 * Math.cos(g * l) + g * Math.sin(g * l)) / (0.25 + g * g); };
  Q['zeta-explicit-formula'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.chance(0.6) ? r.pick([4, 8, 9, 16, 25, 27, 32, 49, 64, 81, 11, 13, 29, 31, 37, 53]) : r.pick([6, 10, 12, 15, 18, 20, 21, 24, 30, 36, 45, 50]), p = ppow(m);
        return {
          q: [`What is the von Mangoldt function $\\Lambda(${m})$? Four decimals.`, `フォン・マンゴルト関数 $\\Lambda(${m})$ はいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: p ? Math.log(p) : 0, tol: 0.00006, show: p ? `\\ln ${p}` : '0' },
          hint: ['$\\Lambda(m) = \\ln p$ if $m$ is a power of a single prime $p$, and $0$ otherwise.', '$m$ がただ一つの素数 $p$ のべきなら $\\Lambda(m) = \\ln p$、そうでなければ $0$ です。'],
          sol: [[p ? `$${m} = ${p}^{${Math.round(Math.log(m) / Math.log(p))}}$ is a power of the prime $${p}$.` : `$${m}$ has two different prime factors, so it is not a prime power.`, p ? `$${m} = ${p}^{${Math.round(Math.log(m) / Math.log(p))}}$ は素数 $${p}$ のべきです。` : `$${m}$ は異なる二つの素因数をもつので、素数べきではありません。`],
            [p ? `So $\\Lambda(${m}) = \\ln ${p} = ${n(Math.log(p), 4)}$: the height of the step of $\\psi$ at $x = ${m}$.` : `So $\\Lambda(${m}) = 0$ and $\\psi$ has no step at $x = ${m}$.`, p ? `したがって $\\Lambda(${m}) = \\ln ${p} = ${n(Math.log(p), 4)}$ で、これは $x = ${m}$ での $\\psi$ の段の高さです。` : `したがって $\\Lambda(${m}) = 0$ で、$x = ${m}$ では $\\psi$ に段はありません。`]],
          set: { X: Math.max(10, Math.min(100, m + 4)) },
        };
      }
      if (form === 1) {
        const x = r.int(5, 22), l = lcmTo(x), v = Math.log(l);
        return {
          q: [`Compute the Chebyshev function $\\psi(${x}) = \\sum_{p^m \\le ${x}} \\ln p$. Three decimals.`, `チェビシェフ関数 $\\psi(${x}) = \\sum_{p^m \\le ${x}} \\ln p$ を小数第 3 位まで求めてください。`],
          a: { type: 'num', v, tol: 0.0012, show: `\\ln ${l}` },
          hint: ['Each prime $p$ contributes $\\ln p$ once for every power $p, p^2, \\ldots$ up to $x$: the total is $\\ln$ of the least common multiple of $1, \\ldots, x$.', '各素数 $p$ は、$x$ 以下のべき $p, p^2, \\ldots$ ごとに $\\ln p$ を 1 回ずつ与えます。合計は $1, \\ldots, x$ の最小公倍数の対数です。'],
          sol: [[`The highest prime powers up to $${x}$ multiply to $\\operatorname{lcm}(1, \\ldots, ${x}) = ${l}$.`, `$${x}$ 以下の最大の素数べきを掛け合わせると $\\operatorname{lcm}(1, \\ldots, ${x}) = ${l}$ です。`],
            [`So $\\psi(${x}) = \\ln ${l} = ${n(v, 3)}$, already close to $x = ${x}$, as the prime number theorem $\\psi(x) \\sim x$ says.`, `したがって $\\psi(${x}) = \\ln ${l} = ${n(v, 3)}$ で、素数定理 $\\psi(x) \\sim x$ のとおり、すでに $x = ${x}$ に近い値です。`]],
          set: { X: Math.max(10, x) },
        };
      }
      const N = 0, x = r.int(3, 60) + 0.5, base = x - Math.log(TAU) - 0.5 * Math.log(1 - 1 / (x * x));
      return {
        q: [`With no zeros at all, the explicit formula keeps only $x - \\ln 2\\pi - \\tfrac12\\ln(1 - x^{-2})$. Evaluate it at $x = ${x}$. Three decimals.`, `零点をまったく使わないと、明示公式には $x - \\ln 2\\pi - \\tfrac12\\ln(1 - x^{-2})$ だけが残ります。$x = ${x}$ でこれを小数第 3 位まで求めてください。`],
        a: { type: 'num', v: base, tol: 0.0012 },
        hint: ['$\\ln 2\\pi = 1.837877$, and the last term is tiny unless $x$ is close to $1$.', '$\\ln 2\\pi = 1.837877$ です。最後の項は $x$ が $1$ に近くなければごく小さくなります。'],
        sol: [[`$\\ln 2\\pi = 1.8379$ and $-\\tfrac12 \\ln(1 - ${x}^{-2}) = ${n(-0.5 * Math.log(1 - 1 / (x * x)), 5)}$.`, `$\\ln 2\\pi = 1.8379$、$-\\tfrac12 \\ln(1 - ${x}^{-2}) = ${n(-0.5 * Math.log(1 - 1 / (x * x)), 5)}$ です。`],
          [`The value is $${n(base, 3)}$, against $\\psi(${x}) = ${n(psiOf(x), 3)}$: the smooth part follows the trend, and the steps are left to the zeros.`, `値は $${n(base, 3)}$ で、$\\psi(${x}) = ${n(psiOf(x), 3)}$ と比べると、滑らかな部分は傾向をなぞるだけで、段は零点にまかされています。`]],
        set: { N, X: Math.max(10, Math.min(100, Math.ceil(x) + 5)) },
      };
    },
    (r) => {
      const form = r.int(0, 2), k = r.int(1, 8), g = zeros()[k - 1], gs = n(g, 4), gq = Number(g.toFixed(4));
      if (form === 0) {
        const v = TAU / gq;
        return {
          q: [`Zero number ${k} has $\\gamma = ${gs}$. Its wave $-(x^\\rho/\\rho + x^{\\bar\\rho}/\\bar\\rho)$ oscillates like $\\cos(\\gamma \\ln x + \\varphi)$. What is its period in $\\ln x$?`, `${k} 番目の零点は $\\gamma = ${gs}$ です。その波 $-(x^\\rho/\\rho + x^{\\bar\\rho}/\\bar\\rho)$ は $\\cos(\\gamma \\ln x + \\varphi)$ のように振動します。$\\ln x$ についての周期はいくらですか。`],
          a: { type: 'num', v, rel: 0.002 },
          hint: ['$x^{i\\gamma} = e^{i\\gamma \\ln x}$ turns once when $\\gamma \\ln x$ grows by $2\\pi$.', '$x^{i\\gamma} = e^{i\\gamma \\ln x}$ は、$\\gamma \\ln x$ が $2\\pi$ 増えるごとに 1 回転します。'],
          sol: [[`$x^{\\rho} = \\sqrt x\\, e^{i\\gamma \\ln x}$, so the phase is $\\gamma \\ln x$.`, `$x^{\\rho} = \\sqrt x\\, e^{i\\gamma \\ln x}$ なので、位相は $\\gamma \\ln x$ です。`],
            [`The period is $2\\pi/\\gamma = 2\\pi/${gs} = ${n(v, 4)}$: from any $x$ the wave repeats at $x\\,e^{${n(v, 4)}} = ${n(Math.exp(v), 3)}\\,x$. Higher zeros give faster waves, which is how they sharpen the steps.`, `周期は $2\\pi/\\gamma = 2\\pi/${gs} = ${n(v, 4)}$ です。どの $x$ からでも、波は $x\\,e^{${n(v, 4)}} = ${n(Math.exp(v), 3)}\\,x$ でくり返します。高い零点ほど速い波を与え、それが段を鋭くします。`]],
          set: { k },
        };
      }
      if (form === 1) {
        const x = r.int(10, 100), A = 2 * Math.sqrt(x) / Math.hypot(0.5, gq);
        return {
          q: [`Zero number ${k} is $\\rho = \\tfrac12 + ${gs}i$. Its wave has amplitude $2\\sqrt x/|\\rho|$. Evaluate this at $x = ${x}$. Four decimals.`, `${k} 番目の零点は $\\rho = \\tfrac12 + ${gs}i$ です。その波の振幅は $2\\sqrt x/|\\rho|$ です。$x = ${x}$ でこれを小数第 4 位まで求めてください。`],
          a: { type: 'num', v: A, tol: 0.00012 },
          hint: ['$|\\rho| = \\sqrt{1/4 + \\gamma^2}$.', '$|\\rho| = \\sqrt{1/4 + \\gamma^2}$ です。'],
          sol: [[`$|\\rho| = \\sqrt{0.25 + ${gs}^2} = ${n(Math.hypot(0.5, gq), 4)}$ and $2\\sqrt{${x}} = ${n(2 * Math.sqrt(x), 4)}$.`, `$|\\rho| = \\sqrt{0.25 + ${gs}^2} = ${n(Math.hypot(0.5, gq), 4)}$、$2\\sqrt{${x}} = ${n(2 * Math.sqrt(x), 4)}$ です。`],
            [`The amplitude is $${n(A, 4)}$. It grows like $\\sqrt x$ because $\\operatorname{Re}\\rho = \\tfrac12$, and it shrinks like $1/\\gamma$, so the high zeros only add fine detail.`, `振幅は $${n(A, 4)}$ です。$\\operatorname{Re}\\rho = \\tfrac12$ なので $\\sqrt x$ のように大きくなり、$1/\\gamma$ のように小さくなるので、高い零点は細かな形を加えるだけです。`]],
          set: { k, X: x },
        };
      }
      const x = r.int(10, 60) + r.pick([0, 0.5]), v = wave(x, gq);
      return {
        q: [`For the zero $\\rho = \\tfrac12 + ${gs}i$, evaluate its wave $-2\\sqrt x\\,\\dfrac{\\tfrac12\\cos(\\gamma\\ln x) + \\gamma\\sin(\\gamma\\ln x)}{\\tfrac14 + \\gamma^2}$ at $x = ${x}$. Three decimals.`, `零点 $\\rho = \\tfrac12 + ${gs}i$ について、その波 $-2\\sqrt x\\,\\dfrac{\\tfrac12\\cos(\\gamma\\ln x) + \\gamma\\sin(\\gamma\\ln x)}{\\tfrac14 + \\gamma^2}$ を $x = ${x}$ で小数第 3 位まで求めてください。`],
        a: { type: 'num', v, tol: 0.0012 },
        hint: ['Work out $\\gamma \\ln x$ in radians first.', 'まず $\\gamma \\ln x$ をラジアンで求めます。'],
        sol: [[`$\\gamma \\ln x = ${gs} \\times ${n(Math.log(x), 5)} = ${n(gq * Math.log(x), 4)}$, so $\\cos = ${n(Math.cos(gq * Math.log(x)), 4)}$ and $\\sin = ${n(Math.sin(gq * Math.log(x)), 4)}$.`, `$\\gamma \\ln x = ${gs} \\times ${n(Math.log(x), 5)} = ${n(gq * Math.log(x), 4)}$ なので、$\\cos = ${n(Math.cos(gq * Math.log(x)), 4)}$、$\\sin = ${n(Math.sin(gq * Math.log(x)), 4)}$ です。`],
          [`Substituting gives $${n(v, 3)}$, which is this zero's share of the correction $\\psi(x) - x$ at $x = ${x}$.`, `代入すると $${n(v, 3)}$ で、これが $x = ${x}$ での補正 $\\psi(x) - x$ のうち、この零点が担う分です。`]],
        set: { k, X: Math.min(100, Math.ceil(x) + 10) },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.pick([7, 8, 9, 11, 13, 16, 17, 19, 23, 25, 27, 29, 31, 32, 37]), p = ppow(m), v = psiOf(m) - Math.log(p) / 2;
        return {
          q: [`$\\psi$ jumps at $x = ${m}$. With more and more zeros, what value does the explicit formula converge to at exactly $x = ${m}$? Three decimals.`, `$\\psi$ は $x = ${m}$ で跳びます。零点を増やしていくと、ちょうど $x = ${m}$ で明示公式はどの値に収束しますか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.0012 },
          hint: ['Like a Fourier series at a jump, the sum over zeros converges to the average of the left and right limits.', 'フーリエ級数の跳びと同じく、零点にわたる和は左右の極限の平均に収束します。'],
          sol: [[`Just below $${m}$, $\\psi = ${n(psiOf(m - 1), 4)}$; at $${m}$ it jumps by $\\Lambda(${m}) = \\ln ${p} = ${n(Math.log(p), 4)}$.`, `$${m}$ のすぐ手前では $\\psi = ${n(psiOf(m - 1), 4)}$ で、$${m}$ で $\\Lambda(${m}) = \\ln ${p} = ${n(Math.log(p), 4)}$ だけ跳びます。`],
            [`The limit is the midpoint $\\psi_0(${m}) = ${n(psiOf(m - 1), 4)} + \\tfrac12 \\ln ${p} = ${n(v, 3)}$. This is why the formula is stated for $\\psi_0$.`, `極限は中点 $\\psi_0(${m}) = ${n(psiOf(m - 1), 4)} + \\tfrac12 \\ln ${p} = ${n(v, 3)}$ です。公式が $\\psi_0$ について述べられるのはこのためです。`]],
          set: { N: 100, X: Math.max(10, m + 5) },
        };
      }
      if (form === 1) {
        const g = r2(r.real(14, 50, 2));
        return {
          q: [`Write the contribution of the pair $\\rho = \\tfrac12 \\pm ${n(g)}i$, $-(x^\\rho/\\rho + x^{\\bar\\rho}/\\bar\\rho)$, as a real function of $x$.`, `零点の組 $\\rho = \\tfrac12 \\pm ${n(g)}i$ の寄与 $-(x^\\rho/\\rho + x^{\\bar\\rho}/\\bar\\rho)$ を、$x$ の実関数として書いてください。`],
          a: { type: 'expr', v: `-2*sqrt(x)*(0.5*cos(${g}*ln(x))+${g}*sin(${g}*ln(x)))/(0.25+${g}^2)`, vars: ['x'], dom: { x: [2, 40] } },
          hint: ['$x^\\rho/\\rho = \\sqrt x\\, e^{i\\gamma\\ln x}(\\tfrac12 - i\\gamma)/(\\tfrac14 + \\gamma^2)$; a number plus its conjugate is twice its real part.', '$x^\\rho/\\rho = \\sqrt x\\, e^{i\\gamma\\ln x}(\\tfrac12 - i\\gamma)/(\\tfrac14 + \\gamma^2)$ です。複素数とその共役の和は実部の 2 倍です。'],
          sol: [[`$\\dfrac{x^\\rho}{\\rho} = \\dfrac{\\sqrt x\\,(\\cos(${n(g)}\\ln x) + i\\sin(${n(g)}\\ln x))(\\tfrac12 - ${n(g)}i)}{\\tfrac14 + ${n(g)}^2}$.`, `$\\dfrac{x^\\rho}{\\rho} = \\dfrac{\\sqrt x\\,(\\cos(${n(g)}\\ln x) + i\\sin(${n(g)}\\ln x))(\\tfrac12 - ${n(g)}i)}{\\tfrac14 + ${n(g)}^2}$ です。`],
            [`Its real part is $\\sqrt x\\,(\\tfrac12\\cos(${n(g)}\\ln x) + ${n(g)}\\sin(${n(g)}\\ln x))/(\\tfrac14 + ${n(g)}^2)$; doubling and changing the sign gives the answer, a wave of amplitude about $2\\sqrt x/${n(g)}$.`, `その実部は $\\sqrt x\\,(\\tfrac12\\cos(${n(g)}\\ln x) + ${n(g)}\\sin(${n(g)}\\ln x))/(\\tfrac14 + ${n(g)}^2)$ です。2 倍して符号を変えると答えになり、振幅はおよそ $2\\sqrt x/${n(g)}$ の波です。`]],
        };
      }
      const beta = r.pick([0.6, 0.7, 0.75, 0.8, 0.9]);
      return {
        q: [`Suppose some zero had real part $\\beta = ${beta}$ instead of $\\tfrac12$. How would its wave in the explicit formula grow with $x$?`, `ある零点の実部が $\\tfrac12$ ではなく $\\beta = ${beta}$ だったとします。明示公式の中のその波は $x$ とともにどのように大きくなりますか。`],
        a: { type: 'choice', opts: [[`Like $x^{${beta}}$, so $\\psi(x) - x$ could not be $O(x^{1/2 + \\varepsilon})$`, `$x^{${beta}}$ のように大きくなり、$\\psi(x) - x$ は $O(x^{1/2 + \\varepsilon})$ にならない`], ['Like $\\sqrt x$, as for every other zero', 'ほかの零点と同じく $\\sqrt x$ のように'], [`Like $x^{${n(1 - beta)}}$, so it would be harmless`, `$x^{${n(1 - beta)}}$ のように大きくなり、害はない`], ['It would not grow: only the imaginary part matters', '大きくならない：効くのは虚部だけ']], v: 0 },
        hint: ['$|x^\\rho| = x^{\\operatorname{Re}\\rho}$.', '$|x^\\rho| = x^{\\operatorname{Re}\\rho}$ です。'],
        sol: [[`$|x^\\rho/\\rho| = x^{\\beta}/|\\rho| = x^{${beta}}/|\\rho|$, larger than every $\\sqrt x$ wave for large $x$; the functional equation would also give a zero at $1 - \\bar\\rho$ with real part $${n(1 - beta)}$.`, `$|x^\\rho/\\rho| = x^{\\beta}/|\\rho| = x^{${beta}}/|\\rho|$ で、$x$ が大きければどの $\\sqrt x$ の波よりも大きくなります。関数等式により、実部 $${n(1 - beta)}$ の零点 $1 - \\bar\\rho$ も存在することになります。`],
            ['The largest real part among the zeros sets the size of the error in the prime number theorem. All of them at $\\tfrac12$ is the Riemann hypothesis, equivalent to $\\psi(x) = x + O(\\sqrt x\\,\\ln^2 x)$.', '零点の実部の最大値が、素数定理の誤差の大きさを決めます。すべてが $\\tfrac12$ にあるというのがリーマン予想で、$\\psi(x) = x + O(\\sqrt x\\,\\ln^2 x)$ と同値です。']],
      };
    },
  ];
})();
