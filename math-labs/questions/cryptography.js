'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const modpow = (b, e, m) => { let r = 1 % m, x = ((b % m) + m) % m; while (e > 0) { if (e & 1) r = (r * x) % m; x = (x * x) % m; e = Math.floor(e / 2); } return r; };
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const isPrime = (m) => { if (m < 2) return false; for (let d = 2; d * d <= m; d++) if (m % d === 0) return false; return true; };
  const factors = (m) => { const f = []; for (let d = 2; d * d <= m; d++) while (m % d === 0) { if (!f.includes(d)) f.push(d); m /= d; } if (m > 1 && !f.includes(m)) f.push(m); return f; };
  const primRoot = (p) => { const fs = factors(p - 1); for (let g = 2; g < p; g++) if (fs.every((q) => modpow(g, (p - 1) / q, p) !== 1)) return g; return null; };
  const SMALL = [11, 13, 19, 23, 29, 37, 47, 53, 59];
  const LIST = [107, 263, 719, 1019, 2579, 5087, 10007, 20123];

  /* ---------------- crypt-diffie-hellman ---------------- */
  Q['crypt-diffie-hellman'] = [
    (r) => {
      const form = r.int(0, 2), p = r.pick(SMALL), g = primRoot(p);
      if (form === 0) {
        const a = r.int(2, p - 2);
        return {
          q: [`Compute $${g}^{${a}}\\bmod ${p}$.`, `$${g}^{${a}}\\bmod ${p}$ を計算してください。`],
          a: { type: 'int', v: modpow(g, a, p) },
          hint: ['Square repeatedly and reduce after each step.', '2 乗を繰り返し、そのたびに余りをとります。'],
          sol: [[`Write $${a}$ in binary and multiply the needed squares $${g}^{1},${g}^{2},${g}^{4},\\ldots$ modulo $${p}$.`, `$${a}$ を 2 進法で書き、必要な 2 乗 $${g}^{1},${g}^{2},${g}^{4},\\ldots$ を $${p}$ を法として掛けます。`], [`$${g}^{${a}}\\equiv${modpow(g, a, p)}\\pmod{${p}}$.`, `$${g}^{${a}}\\equiv${modpow(g, a, p)}\\pmod{${p}}$ です。`]],
        };
      }
      if (form === 1) {
        const a = r.int(2, p - 2), b = r.int(2, p - 2), A = modpow(g, a, p), B = modpow(g, b, p), K = modpow(B, a, p);
        return {
          q: [`With $p=${p}$, $g=${g}$, Alice's secret is $a=${a}$ and Bob publishes $B=${B}$. What key does Alice compute?`, `$p=${p}$、$g=${g}$ で、アリスの秘密は $a=${a}$、ボブは $B=${B}$ を公開しています。アリスが計算する鍵はいくつですか。`],
          a: { type: 'int', v: K },
          hint: ['$K=B^a\\bmod p$.', '$K=B^a\\bmod p$ です。'],
          sol: [[`$K=${B}^{${a}}\\bmod ${p}=${K}$.`, `$K=${B}^{${a}}\\bmod ${p}=${K}$ です。`], [`Bob gets the same from $A^b=${A}^{${b}}$, since both equal $g^{ab}$.`, `ボブも $A^b=${A}^{${b}}$ から同じ値を得ます。どちらも $g^{ab}$ に等しいからです。`]],
        };
      }
      const pi = r.int(0, 7), q = LIST[pi], m = Math.ceil(Math.sqrt(q - 1));
      return {
        q: [`For $p=${q}$, how many baby steps $m=\\lceil\\sqrt{p-1}\\rceil$ does baby-step giant-step store?`, `$p=${q}$ のとき、ベビーステップ・ジャイアントステップ法が記録するベビーステップの数 $m=\\lceil\\sqrt{p-1}\\rceil$ はいくつですか。`],
        a: { type: 'int', v: m },
        hint: ['Take the square root of $p-1$ and round up.', '$p-1$ の平方根を切り上げます。'],
        sol: [[`$\\sqrt{${q - 1}}\\approx${n(Math.sqrt(q - 1), 3)}$.`, `$\\sqrt{${q - 1}}\\approx${n(Math.sqrt(q - 1), 3)}$ です。`], [`$m=${m}$: at most $${m}$ giant steps follow, so about $${2 * m}$ operations in all.`, `$m=${m}$ です。ジャイアントステップは多くても $${m}$ 回なので、全部で約 $${2 * m}$ 回の演算です。`]],
        set: { pi },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.int(2, 104), b = r.int(2, 104), p = 107, g = 2, K = modpow(g, (a * b) % (p - 1), p);
        return {
          q: [`In the experiment's smallest field, $p=107$, $g=2$, with $a=${a}$ and $b=${b}$, what is the shared key?`, `実験の最小の体 $p=107$、$g=2$ で $a=${a}$、$b=${b}$ のとき、共有鍵はいくつですか。`],
          a: { type: 'int', v: K },
          hint: ['$K=g^{ab}$, and exponents can be reduced modulo $p-1=106$.', '$K=g^{ab}$ で、指数は $p-1=106$ を法として小さくできます。'],
          sol: [[`$ab=${a * b}\\equiv${(a * b) % 106}\\pmod{106}$.`, `$ab=${a * b}\\equiv${(a * b) % 106}\\pmod{106}$ です。`], [`$K=2^{${(a * b) % 106}}\\bmod107=${K}$; the eavesdropper sees $A=${modpow(2, a, 107)}$ and $B=${modpow(2, b, 107)}$ only.`, `$K=2^{${(a * b) % 106}}\\bmod107=${K}$ です。盗聴者に見えるのは $A=${modpow(2, a, 107)}$ と $B=${modpow(2, b, 107)}$ だけです。`]],
          set: { pi: 0, a, b },
        };
      }
      if (form === 1) {
        const pi = r.int(0, 7), q = LIST[pi], m = Math.ceil(Math.sqrt(q - 1)), speed = (q - 1) / 2 / (2 * m);
        return {
          q: [`For $p=${q}$, roughly how many times fewer group operations does baby-step giant-step ($2m$) need than the average brute-force search ($(p-1)/2$)?`, `$p=${q}$ のとき、ベビーステップ・ジャイアントステップ法（$2m$ 回）の群演算は、平均的な総当たり（$(p-1)/2$ 回）の約何分の 1 ですか。`],
          a: { type: 'num', v: speed, rel: 0.01 },
          hint: [`$m=\\lceil\\sqrt{p-1}\\rceil=${m}$.`, `$m=\\lceil\\sqrt{p-1}\\rceil=${m}$ です。`],
          sol: [[`Brute force: $${(q - 1) / 2}$; baby-step giant-step: $${2 * m}$.`, `総当たりは $${(q - 1) / 2}$ 回、ベビーステップ・ジャイアントステップ法は $${2 * m}$ 回です。`], [`Ratio $${n(speed, 3)}$, about $\\sqrt p/4$: the advantage itself grows with $p$.`, `比は $${n(speed, 3)}$ で、約 $\\sqrt p/4$ です。有利さそのものが $p$ とともに大きくなります。`]],
          set: { pi },
        };
      }
      const p = r.pick(SMALL), g = r.int(2, p - 2), fs = factors(p - 1), gen = fs.every((q) => modpow(g, (p - 1) / q, p) !== 1);
      return {
        q: [`Is $g=${g}$ a generator of the nonzero residues modulo $${p}$?`, `$g=${g}$ は $${p}$ を法とする 0 でない剰余の生成元ですか。`],
        a: { type: 'choice', opts: [['Yes', 'はい'], ['No', 'いいえ']], v: gen ? 0 : 1, fixed: true },
        hint: [`Check $g^{(p-1)/q}\\ne1$ for each prime $q$ dividing $p-1=${p - 1}$.`, `$p-1=${p - 1}$ を割る各素数 $q$ について $g^{(p-1)/q}\\ne1$ を確かめます。`],
        sol: [[fs.map((q) => `$${g}^{${(p - 1) / q}}\\equiv${modpow(g, (p - 1) / q, p)}$`).join(', ') + '.', fs.map((q) => `$${g}^{${(p - 1) / q}}\\equiv${modpow(g, (p - 1) / q, p)}$`).join('、') + ' です。'], gen ? ['None is $1$, so the order of $g$ is $p-1$: a generator.', 'どれも $1$ でないので、$g$ の位数は $p-1$ で、生成元です。'] : ['One of them is $1$, so the order of $g$ is a proper divisor of $p-1$.', 'どれかが $1$ なので、$g$ の位数は $p-1$ の真の約数です。']],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const p = r.pick([11, 13, 19, 23]), g = primRoot(p), a = r.int(2, p - 2), A = modpow(g, a, p);
        return {
          q: [`Find the discrete logarithm: the exponent $0\\le a<${p - 1}$ with $${g}^a\\equiv${A}\\pmod{${p}}$.`, `離散対数を求めてください：$${g}^a\\equiv${A}\\pmod{${p}}$ となる指数 $0\\le a<${p - 1}$ です。`],
          a: { type: 'int', v: a },
          hint: ['List the powers of $g$ until you reach the target, or use baby steps and giant steps.', '目標に達するまで $g$ のべきを並べるか、ベビーステップとジャイアントステップを使います。'],
          sol: [[`The powers of $${g}$ modulo $${p}$ run through every nonzero residue.`, `$${p}$ を法とした $${g}$ のべきは、0 でないすべての剰余を走ります。`], [`$${g}^{${a}}\\equiv${A}$, so $a=${a}$: easy here only because $p$ is tiny.`, `$${g}^{${a}}\\equiv${A}$ なので $a=${a}$ です。ここでやさしいのは $p$ がごく小さいからにすぎません。`]],
        };
      }
      if (form === 1) {
        const bits = r.pick([512, 1024, 2048, 3072]);
        return {
          q: [`A generic attack on discrete logarithms in a group of prime order about $2^{${bits}}$ needs about how many bits of work, $\\log_2$ of the operation count?`, `位数が約 $2^{${bits}}$ の素数である群の離散対数に対する汎用攻撃には、約何ビット分の仕事（演算回数の $\\log_2$）が必要ですか。`],
          a: { type: 'num', v: bits / 2, rel: 0.01 },
          hint: ['Baby-step giant-step and Pollard take about $\\sqrt q$ operations, and no generic method does much better.', 'ベビーステップ・ジャイアントステップ法やポラードの方法は約 $\\sqrt q$ 回の演算を要し、汎用の方法でそれより大幅に速いものはありません。'],
          sol: [[`$\\sqrt{2^{${bits}}}=2^{${bits / 2}}$.`, `$\\sqrt{2^{${bits}}}=2^{${bits / 2}}$ です。`], [`About $${bits / 2}$ bits: a group of order $2^{256}$ gives 128-bit security, which is why elliptic-curve keys are 256 bits long.`, `約 $${bits / 2}$ ビットです。位数 $2^{256}$ の群は 128 ビットの安全性を与えます。楕円曲線の鍵が 256 ビットなのはそのためです。`]],
        };
      }
      return {
        q: ['Write the number of group operations of baby-step giant-step, $2\\sqrt{p}$, divided into the average brute-force cost $p/2$, as a function of $p$.', '平均的な総当たりの手間 $p/2$ を、ベビーステップ・ジャイアントステップ法の群演算の回数 $2\\sqrt p$ で割った値を $p$ の関数として書いてください。'],
        a: { type: 'expr', v: 'sqrt(p)/4', vars: ['p'], dom: { p: [100, 20000] }, lhs: ['$\\text{speed-up}(p)=$', '$\\text{高速化}(p)=$'] },
        hint: ['Simplify $\\frac{p/2}{2\\sqrt p}$.', '$\\frac{p/2}{2\\sqrt p}$ を整理します。'],
        sol: [['$\\frac{p/2}{2\\sqrt p}=\\frac{p}{4\\sqrt p}$.', '$\\frac{p/2}{2\\sqrt p}=\\frac{p}{4\\sqrt p}$ です。'], ['$=\\sqrt p/4$: for a 2048-bit prime the speed-up is astronomical, yet $2^{1024}$ operations remain.', '$=\\sqrt p/4$ です。2048 ビットの素数では高速化は天文学的ですが、それでも $2^{1024}$ 回の演算が残ります。']],
      };
    },
  ];

  /* ---------------- crypt-primality ---------------- */
  const NS = [561, 1105, 1729, 2047, 3277, 4033, 8911, 1003, 8051, 10403, 997, 7919];
  const mr = (m, a) => { let d = m - 1, s = 0; while (d % 2 === 0) { d /= 2; s++; } let x = modpow(a, d, m); const seq = [x]; if (x === 1 || x === m - 1) return { pass: true, seq, s, d }; for (let k = 1; k < s; k++) { x = (x * x) % m; seq.push(x); if (x === m - 1) return { pass: true, seq, s, d }; } return { pass: false, seq, s, d }; };
  const phi = (m) => { let r0 = m; for (const q of factors(m)) r0 = (r0 / q) * (q - 1); return r0; };
  Q['crypt-primality'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const ni = r.int(0, 11), m = NS[ni]; let d = m - 1, s = 0; while (d % 2 === 0) { d /= 2; s++; }
        return {
          q: [`Write $n-1=2^sd$ with $d$ odd for $n=${m}$. What is $s$?`, `$n=${m}$ について、$d$ を奇数として $n-1=2^sd$ と書きます。$s$ はいくつですか。`],
          a: { type: 'int', v: s },
          hint: ['Halve $n-1$ until it is odd.', '$n-1$ を奇数になるまで半分にします。'],
          sol: [[`$${m - 1}=2^{${s}}\\cdot${d}$.`, `$${m - 1}=2^{${s}}\\cdot${d}$ です。`], [`$s=${s}$: Miller–Rabin looks at $a^{${d}}$ and up to $${s - 1}$ further squarings.`, `$s=${s}$ です。ミラー・ラビン判定は $a^{${d}}$ と、そこから多くて $${s - 1}$ 回の 2 乗を見ます。`]],
          set: { ni },
        };
      }
      if (form === 1) {
        const m = r.pick([15, 21, 33, 35, 39, 51, 55, 65, 91]), a = r.pick([2, 4, 8].filter((x) => gcd(x, m) === 1)), v = modpow(a, m - 1, m);
        return {
          q: [`Fermat test: compute $${a}^{${m - 1}}\\bmod ${m}$.`, `フェルマー判定：$${a}^{${m - 1}}\\bmod ${m}$ を計算してください。`],
          a: { type: 'int', v },
          hint: ['Repeated squaring, reducing modulo $n$ each time.', '繰り返し 2 乗し、そのたびに $n$ で余りをとります。'],
          sol: [[`$${a}^{${m - 1}}\\equiv${v}\\pmod{${m}}$.`, `$${a}^{${m - 1}}\\equiv${v}\\pmod{${m}}$ です。`], [v === 1 ? [`It is $1$: base $${a}$ is a Fermat liar for the composite $${m}$.`, `$1$ なので、底 $${a}$ は合成数 $${m}$ に対するフェルマーの偽証者です。`] : [`Not $1$, so $${m}$ is composite, proved without a factor.`, `$1$ ではないので、因数を見つけずに $${m}$ が合成数だと証明されました。`]][0]],
        };
      }
      const pq = r.pick([[5, 7], [7, 11], [11, 13], [13, 17], [101, 103], [83, 97]]), m = pq[0] * pq[1], f = ((pq[0] - 1) * (pq[1] - 1)) / 4;
      return {
        q: [`Rabin's bound: at most how many strong liars can $n=${m}=${pq[0]}\\cdot${pq[1]}$ have?`, `ラビンの上界によると、$n=${m}=${pq[0]}\\cdot${pq[1]}$ の強い偽証者は多くていくつですか。`],
        a: { type: 'num', v: f, tol: 0.01 },
        hint: ['$\\varphi(pq)=(p-1)(q-1)$.', '$\\varphi(pq)=(p-1)(q-1)$ です。'],
        sol: [[`$\\varphi(${m})=${pq[0] - 1}\\cdot${pq[1] - 1}=${4 * f}$.`, `$\\varphi(${m})=${pq[0] - 1}\\cdot${pq[1] - 1}=${4 * f}$ です。`], [`At most $${n(f, 2)}$ of the $${m - 1}$ bases lie, so a random base exposes $n$ with probability at least $3/4$.`, `$${m - 1}$ 個の底のうち偽証者は多くて $${n(f, 2)}$ 個なので、ランダムな底は少なくとも $3/4$ の確率で $n$ の正体を暴きます。`]],
        ...(m === 10403 || m === 8051 ? { set: { ni: m === 10403 ? 9 : 8 } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.pick([341, 561, 645, 1105, 1387, 1729, 2047, 2465, 2701, 2821, 3277]), t = mr(m, 2);
        return {
          q: [`Run Miller–Rabin on $n=${m}$ with base $2$. Is $2$ a witness or a strong liar?`, `$n=${m}$ に底 $2$ でミラー・ラビン判定を行います。$2$ は証人ですか、強い偽証者ですか。`],
          a: { type: 'choice', opts: [['a witness: n is composite', '証人：n は合成数'], ['a strong liar: the test passes', '強い偽証者：判定を通る']], v: t.pass ? 1 : 0, fixed: true },
          hint: [`$n-1=2^{${t.s}}\\cdot${t.d}$: look at $2^{${t.d}}$ and its squares.`, `$n-1=2^{${t.s}}\\cdot${t.d}$ なので、$2^{${t.d}}$ とその 2 乗を見ます。`],
          sol: [[`The sequence is $${t.seq.join(',\\ ')}$ modulo $${m}$.`, `数列は $${m}$ を法として $${t.seq.join(',\\ ')}$ です。`], t.pass ? [`It starts at $1$ or reaches $-1\\equiv${m - 1}$: $2$ is a strong liar although $${m}=${factors(m).join('\\cdot')}$.`, `$1$ から始まるか $-1\\equiv${m - 1}$ に達するので、$${m}=${factors(m).join('\\cdot')}$ なのに $2$ は強い偽証者です。`] : [`It never reaches $-1$ in time, so $2$ is a witness and $${m}$ is composite.`, `時間内に $-1$ に達しないので、$2$ は証人で $${m}$ は合成数です。`]],
        };
      }
      if (form === 1) {
        const ni = r.int(0, 9), m = NS[ni], c = r.int(1, 9); let x = 2; for (let i = 0; i < 3; i++) x = (x * x + c) % m;
        return {
          q: [`Pollard's rho on $n=${m}$ with $x_0=2$ and $x_{i+1}=x_i^2+${c}\\bmod n$. What is $x_3$?`, `$n=${m}$ に $x_0=2$、$x_{i+1}=x_i^2+${c}\\bmod n$ でポラードのロー法を使います。$x_3$ はいくつですか。`],
          a: { type: 'int', v: x },
          hint: ['Iterate three times, reducing modulo $n$.', '$n$ で余りをとりながら 3 回繰り返します。'],
          sol: [[`$x_1=${(4 + c) % m}$, $x_2=${((4 + c) ** 2 + c) % m}$.`, `$x_1=${(4 + c) % m}$、$x_2=${((4 + c) ** 2 + c) % m}$ です。`], [`$x_3=${x}$; the tortoise compares $x_i$ with the hare's $x_{2i}$ through $\\gcd(x_i-x_{2i},n)$.`, `$x_3=${x}$ です。亀は $x_i$ を、うさぎの $x_{2i}$ と $\\gcd(x_i-x_{2i},n)$ で比べます。`]],
          set: { ni, c },
        };
      }
      const o = r.pick([[561, [3, 11, 17], true], [1105, [5, 13, 17], true], [1729, [7, 13, 19], true], [2821, [7, 13, 31], true], [1001, [7, 11, 13], false], [385, [5, 7, 11], false], [1309, [7, 11, 17], false], [2465, [5, 17, 29], true]]);
      return {
        q: [`Is $${o[0]}=${o[1].join('\\cdot')}$ a Carmichael number?`, `$${o[0]}=${o[1].join('\\cdot')}$ はカーマイケル数ですか。`],
        a: { type: 'choice', opts: [['Yes', 'はい'], ['No', 'いいえ']], v: o[2] ? 0 : 1, fixed: true },
        hint: ["Korselt's criterion: squarefree and $p-1\\mid n-1$ for every prime $p\\mid n$.", 'コルセルトの判定法：平方因子をもたず、$n$ を割るすべての素数 $p$ について $p-1\\mid n-1$ です。'],
        sol: [[`$n-1=${o[0] - 1}$; ${o[1].map((q) => `$${q - 1}${(o[0] - 1) % (q - 1) === 0 ? '\\mid' : '\\nmid'}${o[0] - 1}$`).join(', ')}.`, `$n-1=${o[0] - 1}$ で、${o[1].map((q) => `$${q - 1}${(o[0] - 1) % (q - 1) === 0 ? '\\mid' : '\\nmid'}${o[0] - 1}$`).join('、')} です。`], o[2] ? ['All divide, so every coprime base is a Fermat liar.', 'すべて割り切るので、互いに素なすべての底がフェルマーの偽証者です。'] : ['One fails, so some coprime base exposes it to the Fermat test.', '割り切れないものがあるので、互いに素などれかの底がフェルマー判定でその正体を暴きます。']],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const p = r.pick([101, 1009, 10007, 100003, 1000003]), e = Math.sqrt((Math.PI * p) / 2);
        return {
          q: [`About how many steps does the rho sequence take to repeat modulo a prime $p=${p}$, by the birthday estimate $\\sqrt{\\pi p/2}$?`, `素数 $p=${p}$ を法として、ロー法の数列が繰り返すまでのステップ数は、誕生日の見積もり $\\sqrt{\\pi p/2}$ でおよそいくつですか。`],
          a: { type: 'num', v: e, rel: 0.01 },
          hint: ['Random values in a set of size $p$ collide after about $\\sqrt{\\pi p/2}$ draws.', '大きさ $p$ の集合からランダムに選ぶと、約 $\\sqrt{\\pi p/2}$ 回で値が重なります。'],
          sol: [[`$\\sqrt{\\pi\\cdot${p}/2}$.`, `$\\sqrt{\\pi\\cdot${p}/2}$ です。`], [`About $${n(e, 4)}$ steps, against $p$ for trial division: the work grows like $n^{1/4}$ for the smallest factor of $n$.`, `約 $${n(e, 4)}$ ステップで、試し割りの $p$ 回と比べてずっと少なく、手間は $n$ の最小の因数について $n^{1/4}$ のように増えます。`]],
        };
      }
      if (form === 1) {
        const k = r.int(3, 20);
        return {
          q: [`A composite number survives $${k}$ independent random Miller–Rabin bases. What is the largest possible probability of that, as $\\log_{10}$?`, `合成数がランダムで独立な $${k}$ 個の底によるミラー・ラビン判定を通り抜ける確率の最大値を、$\\log_{10}$ で答えてください。`],
          a: { type: 'num', v: -k * Math.log10(4), tol: 0.01 },
          hint: ['Each base lets a composite through with probability at most $1/4$.', '各底が合成数を通す確率は多くて $1/4$ です。'],
          sol: [[`The bound is $4^{-${k}}$.`, `上界は $4^{-${k}}$ です。`], [`$\\log_{10}4^{-${k}}=-${k}\\log_{10}4=${n(-k * Math.log10(4), 4)}$; in practice the error is far smaller still.`, `$\\log_{10}4^{-${k}}=-${k}\\log_{10}4=${n(-k * Math.log10(4), 4)}$ です。実際の誤り確率はこれよりさらにずっと小さくなります。`]],
        };
      }
      const pq = r.pick([[7, 11], [11, 13], [13, 17], [17, 19], [19, 23]]), m = pq[0] * pq[1];
      let x = 2; while (!((x * x) % m === 1 && x !== 1 && x !== m - 1)) x++;
      const g = gcd(x - 1, m);
      return {
        q: [`Modulo $n=${m}$, $x=${x}$ satisfies $x^2\\equiv1$ but $x\\not\\equiv\\pm1$. What is $\\gcd(x-1,n)$?`, `$n=${m}$ を法として $x=${x}$ は $x^2\\equiv1$ を満たしますが $x\\not\\equiv\\pm1$ です。$\\gcd(x-1,n)$ はいくつですか。`],
        a: { type: 'int', v: g },
        hint: ['$n$ divides $(x-1)(x+1)$ but neither factor.', '$n$ は $(x-1)(x+1)$ を割りますが、どちらの因数も割りません。'],
        sol: [[`$\\gcd(${x - 1},${m})$ by Euclid's algorithm.`, `ユークリッドの互除法で $\\gcd(${x - 1},${m})$ を求めます。`], [`$=${g}$, a proper factor: a nontrivial square root of $1$ factors $n$ at once.`, `$=${g}$ で、真の約数です。$1$ の自明でない平方根があれば、ただちに $n$ が因数分解できます。`]],
      };
    },
  ];

  /* ---------------- crypt-lattice-lll ---------------- */
  const det3 = (B) => B[0][0] * (B[1][1] * B[2][2] - B[1][2] * B[2][1]) - B[0][1] * (B[1][0] * B[2][2] - B[1][2] * B[2][0]) + B[0][2] * (B[1][0] * B[2][1] - B[1][1] * B[2][0]);
  const rnd = (r, k) => Array.from({ length: k }, () => r.int(-4, 4));
  Q['crypt-lattice-lll'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const b3 = rnd(r, 3), B = [[2, 3, 1], [3, 5, 2], b3], d = det3(B);
        return {
          q: [`What is $\\det B$ for $\\mathbf b_1=(2,3,1)$, $\\mathbf b_2=(3,5,2)$, $\\mathbf b_3=(${b3.join(',')})$?`, `$\\mathbf b_1=(2,3,1)$、$\\mathbf b_2=(3,5,2)$、$\\mathbf b_3=(${b3.join(',')})$ の $\\det B$ はいくつですか。`],
          a: { type: 'int', v: d },
          hint: ['Expand along the third row: $\\mathbf b_1\\times\\mathbf b_2=(1,-1,1)$.', '3 行目で展開します。$\\mathbf b_1\\times\\mathbf b_2=(1,-1,1)$ です。'],
          sol: [['$\\det B=\\mathbf b_3\\cdot(\\mathbf b_1\\times\\mathbf b_2)=\\mathbf b_3\\cdot(1,-1,1)$.', '$\\det B=\\mathbf b_3\\cdot(\\mathbf b_1\\times\\mathbf b_2)=\\mathbf b_3\\cdot(1,-1,1)$ です。'], [`$=${b3[0]}-(${b3[1]})+(${b3[2]})=${d}$${d === 0 ? ': the vectors are dependent and span no lattice of full rank' : ''}.`, `$=${b3[0]}-(${b3[1]})+(${b3[2]})=${d}$ です。`]],
          set: { x: b3[0], y: b3[1], z: b3[2] },
        };
      }
      if (form === 1) {
        const v = rnd(r, 3), L2 = Math.hypot(...v);
        if (L2 === 0) v[0] = 1;
        return {
          q: [`What is the length of the lattice vector $(${v.join(',')})$?`, `格子ベクトル $(${v.join(',')})$ の長さはいくらですか。`],
          a: { type: 'num', v: Math.hypot(...v), rel: 0.002 },
          hint: ['$\\sqrt{x^2+y^2+z^2}$.', '$\\sqrt{x^2+y^2+z^2}$ です。'],
          sol: [[`$\\sqrt{${v.map((t) => t * t).join('+')}}$.`, `$\\sqrt{${v.map((t) => t * t).join('+')}}$ です。`], [`$=${n(Math.hypot(...v), 4)}$.`, `$=${n(Math.hypot(...v), 4)}$ です。`]],
        };
      }
      const b1 = [r.int(2, 5), r.int(0, 3)], b2 = [r.int(5, 15), r.int(1, 6)], mu = (b1[0] * b2[0] + b1[1] * b2[1]) / (b1[0] ** 2 + b1[1] ** 2), q = Math.round(mu);
      return {
        q: [`Size reduction in the plane: by which integer multiple of $\\mathbf b_1=(${b1.join(',')})$ should $\\mathbf b_2=(${b2.join(',')})$ be reduced?`, `平面での大きさの簡約：$\\mathbf b_2=(${b2.join(',')})$ から $\\mathbf b_1=(${b1.join(',')})$ の何倍を引けばよいですか。`],
        a: { type: 'int', v: q },
        hint: ['Round $\\mu=\\mathbf b_2\\cdot\\mathbf b_1/|\\mathbf b_1|^2$ to the nearest integer.', '$\\mu=\\mathbf b_2\\cdot\\mathbf b_1/|\\mathbf b_1|^2$ を最も近い整数に丸めます。'],
        sol: [[`$\\mu=${b1[0] * b2[0] + b1[1] * b2[1]}/${b1[0] ** 2 + b1[1] ** 2}=${n(mu, 4)}$.`, `$\\mu=${b1[0] * b2[0] + b1[1] * b2[1]}/${b1[0] ** 2 + b1[1] ** 2}=${n(mu, 4)}$ です。`], [`Subtract $${q}\\mathbf b_1$: $\\mathbf b_2-${q}\\mathbf b_1=(${b2[0] - q * b1[0]},${b2[1] - q * b1[1]})$, now with $|\\mu|\\le\\tfrac12$.`, `$${q}\\mathbf b_1$ を引くと $\\mathbf b_2-${q}\\mathbf b_1=(${b2[0] - q * b1[0]},${b2[1] - q * b1[1]})$ となり、$|\\mu|\\le\\tfrac12$ になります。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const t = r.int(1, 9), s2 = r.int(1, 4), d = Math.hypot(1, 0) * Math.hypot(t, s2) / s2;
        return {
          q: [`What is the orthogonality defect $|\\mathbf b_1||\\mathbf b_2|/|\\det B|$ of the plane basis $(1,0)$, $(${t},${s2})$?`, `平面の基底 $(1,0)$、$(${t},${s2})$ の直交性の欠陥 $|\\mathbf b_1||\\mathbf b_2|/|\\det B|$ はいくらですか。`],
          a: { type: 'num', v: d, rel: 0.003 },
          hint: ['$\\det B=1\\cdot' + s2 + '-0\\cdot' + t + '$.', '$\\det B=1\\cdot' + s2 + '-0\\cdot' + t + '$ です。'],
          sol: [[`$|\\mathbf b_2|=\\sqrt{${t * t + s2 * s2}}$ and $\\det B=${s2}$.`, `$|\\mathbf b_2|=\\sqrt{${t * t + s2 * s2}}$、$\\det B=${s2}$ です。`], [`Defect $${n(d, 4)}$; reducing $\\mathbf b_2$ by $${Math.round(t)}\\mathbf b_1$ gives $(0,${s2})$ and defect $1$.`, `欠陥は $${n(d, 4)}$ です。$\\mathbf b_2$ から $${Math.round(t)}\\mathbf b_1$ を引くと $(0,${s2})$ になり、欠陥は $1$ です。`]],
        };
      }
      if (form === 1) {
        const n1 = r.int(4, 25), mu = r.int(-5, 5) / 10, n2 = r.int(1, 25), delta = r.pick([0.75, 0.99]), holds = n2 >= (delta - mu * mu) * n1;
        return {
          q: [`With $|\\mathbf b_1^*|^2=${n1}$, $|\\mathbf b_2^*|^2=${n2}$, $\\mu_{21}=${mu}$ and $\\delta=${delta}$, does the Lovász condition hold, or does LLL swap?`, `$|\\mathbf b_1^*|^2=${n1}$、$|\\mathbf b_2^*|^2=${n2}$、$\\mu_{21}=${mu}$、$\\delta=${delta}$ のとき、ロヴァースの条件は成り立ちますか、それとも LLL は入れ替えますか。`],
          a: { type: 'choice', opts: [['It holds: move on', '成り立つ：先へ進む'], ['It fails: swap the two vectors', '成り立たない：2 つのベクトルを入れ替える']], v: holds ? 0 : 1, fixed: true },
          hint: ['Compare $|\\mathbf b_2^*|^2$ with $(\\delta-\\mu^2)|\\mathbf b_1^*|^2$.', '$|\\mathbf b_2^*|^2$ と $(\\delta-\\mu^2)|\\mathbf b_1^*|^2$ を比べます。'],
          sol: [[`$(\\delta-\\mu^2)|\\mathbf b_1^*|^2=(${delta}-${n(mu * mu, 2)})\\cdot${n1}=${n((delta - mu * mu) * n1, 4)}$.`, `$(\\delta-\\mu^2)|\\mathbf b_1^*|^2=(${delta}-${n(mu * mu, 2)})\\cdot${n1}=${n((delta - mu * mu) * n1, 4)}$ です。`], holds ? [`$${n2}$ is at least that, so the pair is reduced enough.`, `$${n2}$ はそれ以上なので、この組は十分に簡約されています。`] : [`$${n2}$ is smaller, so LLL swaps: the shorter Gram–Schmidt length moves forward.`, `$${n2}$ のほうが小さいので、LLL は入れ替えます。短いグラム・シュミットの長さが前に来ます。`]],
          set: { delta },
        };
      }
      const msg = r.int(1, 1023), w = [33151, 34798, 64779, 55673, 49854, 46056, 48045, 40629, 50899, 56682], x = w.map((_, i) => (msg >> i) & 1), s = w.reduce((t, a, i) => t + a * x[i], 0);
      return {
        q: [`The experiment's knapsack has weights $${w.join(',\\ ')}$. The message $${msg}$ has bits (lowest first) $${x.join('')}$. What is the ciphertext $s=\\sum a_ix_i$?`, `この実験のナップサックの重みは $${w.join(',\\ ')}$ です。メッセージ $${msg}$ のビット（下位から）は $${x.join('')}$ です。暗号文 $s=\\sum a_ix_i$ はいくつですか。`],
        a: { type: 'int', v: s },
        hint: ['Add the weights whose bit is 1.', 'ビットが 1 の重みを足します。'],
        sol: [[`$s=${w.filter((_, i) => x[i]).join('+') || '0'}$.`, `$s=${w.filter((_, i) => x[i]).join('+') || '0'}$ です。`], [`$s=${s}$; recovering the bits from $s$ alone is the subset-sum problem that LLL solves here.`, `$s=${s}$ です。$s$ だけからビットを取り戻すのが部分和問題で、ここでは LLL がそれを解きます。`]],
        set: { msg },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.pick([8, 10, 16, 20, 40]), bits = r.pick([16, 24, 32, 64]);
        return {
          q: [`A knapsack has $${k}$ weights of about $${bits}$ bits. What is its density $n/\\log_2\\max a_i$?`, `ナップサックに約 $${bits}$ ビットの重みが $${k}$ 個あります。密度 $n/\\log_2\\max a_i$ はいくらですか。`],
          a: { type: 'num', v: k / bits, rel: 0.003 },
          hint: ['Divide the number of weights by their bit length.', '重みの個数をそのビット長で割ります。'],
          sol: [[`$${k}/${bits}$.`, `$${k}/${bits}$ です。`], [`$=${n(k / bits, 4)}$, ${k / bits < 0.9408 ? 'below' : 'above'} the CJLOSS threshold $0.9408$: lattice reduction ${k / bits < 0.9408 ? 'is expected to' : 'is not guaranteed to'} find the message.`, `$=${n(k / bits, 4)}$ で、CJLOSS の閾値 $0.9408$ ${k / bits < 0.9408 ? 'を下回るので、格子簡約でメッセージが見つかると期待できます' : 'を上回るので、格子簡約で見つかる保証はありません'}。`]],
        };
      }
      if (form === 1) return {
        q: ['For the plane basis $(1,0)$, $(t,1)$, write the orthogonality defect as a function of $t$.', '平面の基底 $(1,0)$、$(t,1)$ について、直交性の欠陥を $t$ の関数として書いてください。'],
        a: { type: 'expr', v: 'sqrt(1+t^2)', vars: ['t'], dom: { t: [-3, 3] }, lhs: ['$\\text{defect}(t)=$', '$\\text{欠陥}(t)=$'] },
        hint: ['$\\det B=1$ for every $t$.', 'どの $t$ でも $\\det B=1$ です。'],
        sol: [['$|\\mathbf b_1||\\mathbf b_2|/|\\det B|=1\\cdot\\sqrt{1+t^2}/1$.', '$|\\mathbf b_1||\\mathbf b_2|/|\\det B|=1\\cdot\\sqrt{1+t^2}/1$ です。'], ['$\\sqrt{1+t^2}$: shearing grows the defect without changing the lattice, and size reduction to $|t|\\le\\tfrac12$ brings it below $\\sqrt{5}/2$.', '$\\sqrt{1+t^2}$ です。せん断は格子を変えずに欠陥を大きくし、$|t|\\le\\tfrac12$ への大きさの簡約で $\\sqrt5/2$ 以下に戻ります。']],
      };
      const k = r.pick([6, 8, 10, 12, 16]);
      return {
        q: [`In the scaled CJLOSS lattice for $${k}$ weights, the message vector is $(2x_1-1,\\ldots,2x_n-1,0)$. What is its length?`, `$${k}$ 個の重みに対する尺度を変えた CJLOSS 格子で、メッセージのベクトルは $(2x_1-1,\\ldots,2x_n-1,0)$ です。その長さはいくらですか。`],
        a: { type: 'num', v: Math.sqrt(k), rel: 0.002, show: `\\sqrt{${k}}` },
        hint: ['Every entry is $\\pm1$ except the last, which is $0$.', '最後の 0 を除いて、すべての成分は $\\pm1$ です。'],
        sol: [[`$${k}$ entries of $\\pm1$ and a zero.`, `$\\pm1$ の成分が $${k}$ 個と 0 が 1 個です。`], [`Length $\\sqrt{${k}}\\approx${n(Math.sqrt(k), 4)}$, whatever the message: tiny next to the weights of about $2^{16}$, so it stands out as the short vector LLL finds.`, `メッセージによらず長さは $\\sqrt{${k}}\\approx${n(Math.sqrt(k), 4)}$ です。約 $2^{16}$ の重みと比べてとても小さいので、LLL が見つける短いベクトルとして際立ちます。`]],
      };
    },
  ];
})();
