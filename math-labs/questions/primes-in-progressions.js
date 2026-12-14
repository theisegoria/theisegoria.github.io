'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};

  /* ---------- shared mathematics (independent of the topic module) ---------- */
  const isPrime = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  const primesTo = (n) => { const o = []; for (let k = 2; k <= n; k++) if (isPrime(k)) o.push(k); return o; };
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const units = (q) => { const u = []; for (let a = 1; a < q; a++) if (gcd(a, q) === 1) u.push(a); return u; };
  const phi = (q) => units(q).length;
  const sqrtsOf = (a, q) => { let c = 0; for (let x = 0; x < q; x++) if ((x * x) % q === a % q) c++; return c; };
  const isSq = (a, q) => sqrtsOf(a, q) > 0;
  const ord = (b, q) => { let x = b % q, o = 1; while (x !== 1) { x = (x * b) % q; o++; } return o; };
  const inv = (a, q) => { for (let x = 1; x < q; x++) if ((a * x) % q === 1) return x; return 0; };
  const piq = (x, q, a) => primesTo(x).filter((p) => p % q === a).length;
  const chi4 = (n) => (n % 2 === 0 ? 0 : n % 4 === 1 ? 1 : -1);
  const chi3 = (n) => (n % 3 === 0 ? 0 : n % 3 === 1 ? 1 : -1);
  const QS = [3, 4, 5, 8];
  const yn = [['Yes', 'はい'], ['No', 'いいえ']];
  const list = (arr) => arr.join(', ');
  const f4 = (x) => x.toFixed(4);
  // a primitive root of a prime p and the discrete logarithms base g
  const primRoot = (p) => { for (let g = 2; g < p; g++) if (ord(g, p) === p - 1) return g; return 0; };
  const dlog = (n, g, p) => { let x = 1; for (let k = 0; k < p - 1; k++) { if (x === n % p) return k; x = (x * g) % p; } return -1; };
  const IPOW = [['$1$', '$1$'], ['$i$', '$i$'], ['$-1$', '$-1$'], ['$-i$', '$-i$']];

  /* ---------------- pap-prime-race ---------------- */
  Q['pap-prime-race'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const qi = r.int(0, 1), q = QS[qi], a = r.pick(units(q)), x = r.int(30, 90), ps = primesTo(x).filter((p) => p % q === a);
        return {
          q: [`How many primes $p\\le ${x}$ satisfy $p\\equiv ${a}\\pmod{${q}}$? That is, find $\\pi(${x};${q},${a})$.`, `$p\\le ${x}$ で $p\\equiv ${a}\\pmod{${q}}$ を満たす素数はいくつですか。つまり $\\pi(${x};${q},${a})$ を求めてください。`],
          a: { type: 'int', v: ps.length },
          hint: [`List the primes up to $${x}$ and reduce each modulo $${q}$.`, `$${x}$ までの素数を書き出し、それぞれ $${q}$ で割った余りを見ます。`],
          sol: [[`The primes up to $${x}$ that are $\\equiv ${a}\\pmod{${q}}$ are $${list(ps)}$.`, `$${x}$ 以下で $${a}\\pmod{${q}}$ と合同な素数は $${list(ps)}$ です。`], [`So $\\pi(${x};${q},${a})=${ps.length}$, one of the ${phi(q)} counts that race in the figure.`, `したがって $\\pi(${x};${q},${a})=${ps.length}$ で、図で競争している ${phi(q)} 個の個数の一つです。`]],
          set: { q: qi, X: 2 },
        };
      }
      if (form === 1) {
        const q = r.pick([5, 6, 7, 8, 9, 10, 12, 14, 15, 16, 18, 20, 24, 30]), U = units(q);
        return {
          q: [`How many residue classes modulo $${q}$ contain infinitely many primes?`, `$${q}$ を法とする剰余類のうち、素数を無限に含むものはいくつですか。`],
          a: { type: 'int', v: U.length },
          hint: ['A class $a$ with $\\gcd(a,q)>1$ can contain at most one prime. Dirichlet\'s theorem covers every other class.', '$\\gcd(a,q)>1$ の類 $a$ には素数が高々一つしかありません。それ以外のすべての類はディリクレの定理で扱えます。'],
          sol: [[`If $d=\\gcd(a,${q})>1$, every member of the class is divisible by $d$, so the class holds at most the prime $d$ itself.`, `$d=\\gcd(a,${q})>1$ なら、その類のすべての数は $d$ で割り切れるので、類に含まれる素数は高々 $d$ 自身だけです。`], [`The classes with $\\gcd(a,${q})=1$ are $${list(U)}$, and by Dirichlet's theorem each contains infinitely many primes: $\\varphi(${q})=${U.length}$ classes.`, `$\\gcd(a,${q})=1$ の類は $${list(U)}$ で、ディリクレの定理によりどれも素数を無限に含みます。全部で $\\varphi(${q})=${U.length}$ 個です。`]],
        };
      }
      const qi = r.int(0, 3), q = QS[qi], a = r.pick(units(q)), s = isSq(a, q), roots = [];
      for (let x = 1; x < q; x++) if ((x * x) % q === a) roots.push(x);
      return {
        q: [`Is $${a}$ a square modulo $${q}$, so that its class is one that trails in the prime race?`, `$${a}$ は $${q}$ を法として平方数ですか。つまり、その類は素数の競争で後れをとる側ですか。`],
        a: { type: 'choice', opts: yn, v: s ? 0 : 1, fixed: true },
        hint: [`Square $1,\\dots,${q - 1}$ modulo $${q}$.`, `$1,\\dots,${q - 1}$ を $${q}$ を法として 2 乗します。`],
        sol: [[`The squares of the units modulo $${q}$ are $${list([...new Set(units(q).map((x) => (x * x) % q))])}$.`, `$${q}$ を法とする単元の平方は $${list([...new Set(units(q).map((x) => (x * x) % q))])}$ です。`], [s ? `$${a}$ is among them (for example $${roots[0]}^2\\equiv${a}$), so primes $\\equiv ${a}$ tend to lag behind the non-square classes.` : `$${a}$ is not among them, so primes $\\equiv ${a}$ tend to lead the square classes.`, s ? `$${a}$ はその中にあります（たとえば $${roots[0]}^2\\equiv${a}$）。したがって $${a}$ と合同な素数は非平方類に後れをとりがちです。` : `$${a}$ はその中にありません。したがって $${a}$ と合同な素数は平方類より先行しがちです。`]],
        set: { q: qi, X: 4 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const x = r.int(60, 220), a1 = piq(x, 4, 1), a3 = piq(x, 4, 3);
        return {
          q: [`Find $\\pi(${x};4,1)$ and $\\pi(${x};4,3)$.`, `$\\pi(${x};4,1)$ と $\\pi(${x};4,3)$ を求めてください。`],
          a: { type: 'tuple', v: [a1, a3], labels: ['$\\pi(x;4,1)$', '$\\pi(x;4,3)$'], tol: 0.01 },
          hint: ['Every odd prime is $1$ or $3$ modulo $4$; $2$ is in neither class.', '奇素数はどれも $4$ を法として $1$ か $3$ です。$2$ はどちらの類にも入りません。'],
          sol: [[`There are $${primesTo(x).length}$ primes up to $${x}$; leaving out $2$, $${a1}$ are $\\equiv1$ and $${a3}$ are $\\equiv3\\pmod 4$.`, `$${x}$ 以下の素数は $${primesTo(x).length}$ 個で、$2$ を除くと $${a1}$ 個が $1$、$${a3}$ 個が $3\\pmod 4$ と合同です。`], [`The lead of the class $3$ is $${a3 - a1}$, ${a3 > a1 ? 'positive, as it is for every $x<26861$' : 'not positive, which is a tie'}.`, `類 $3$ のリードは $${a3 - a1}$ で、${a3 > a1 ? '$x<26861$ のすべてと同じく正です' : '正ではなく同数です'}。`]],
          set: { q: 1, X: 2.25 },
        };
      }
      if (form === 1) {
        const qi = r.int(2, 3), q = QS[qi], x = r.int(80, 200), U = units(q), a = r.pick(U), cs = U.map((b) => piq(x, q, b)), tot = cs.reduce((s, c) => s + c, 0), ph = U.length, ca = cs[U.indexOf(a)], dev = ca - tot / ph;
        return {
          q: [`Up to $x=${x}$, the counts $\\pi(x;${q},a)$ for $a=${list(U)}$ are $${list(cs)}$. What is $\\pi(x;${q},${a})-\\tfrac1{${ph}}\\pi^{*}(x)$, where $\\pi^{*}(x)$ counts the primes up to $x$ not dividing $${q}$?`, `$x=${x}$ までの個数 $\\pi(x;${q},a)$（$a=${list(U)}$）は $${list(cs)}$ です。$\\pi(x;${q},${a})-\\tfrac1{${ph}}\\pi^{*}(x)$ はいくつですか。ここで $\\pi^{*}(x)$ は $x$ 以下で $${q}$ を割らない素数の個数です。`],
          a: { type: 'num', v: dev, tol: 0.01 },
          hint: ['$\\pi^{*}(x)$ is the sum of the counts.', '$\\pi^{*}(x)$ は個数の合計です。'],
          sol: [[`$\\pi^{*}(${x})=${cs.join('+')}=${tot}$, so the average class has $${tot}/${ph}=${(tot / ph).toFixed(2)}$ primes.`, `$\\pi^{*}(${x})=${cs.join('+')}=${tot}$ なので、平均的な類の素数は $${tot}/${ph}=${(tot / ph).toFixed(2)}$ 個です。`], [`The class $${a}$ has $${ca}$, so its deviation is $${ca}-${(tot / ph).toFixed(2)}=${dev.toFixed(2)}$${isSq(a, q) ? ', and $' + a + '$ is a square modulo $' + q + '$' : ''}.`, `類 $${a}$ には $${ca}$ 個あるので、偏差は $${ca}-${(tot / ph).toFixed(2)}=${dev.toFixed(2)}$ です${isSq(a, q) ? '。$' + a + '$ は $' + q + '$ を法として平方数です' : ''}。`]],
          set: { q: qi, X: 2.25 },
        };
      }
      const N = r.pick([31, 37, 41, 47, 53, 59, 61, 71, 79, 89, 97, 101, 113, 127]), x = N * N, k = primesTo(N).length - 1, h = k / 2;
      return {
        q: [`The primes are balanced between $1$ and $3\\pmod 4$ only after each prime square $p^2\\le x$ is added with weight $\\tfrac12$, and every odd $p^2$ is $\\equiv1\\pmod 4$. So the class $3$ leads by about $\\tfrac12$ times the number of odd primes up to $\\sqrt x$. Evaluate this estimate at $x=${x}$.`, `素数の平方 $p^2\\le x$ を重み $\\tfrac12$ で加えて初めて $1$ と $3\\pmod 4$ の素数は釣り合い、奇数の $p^2$ はどれも $1\\pmod 4$ と合同です。したがって類 $3$ は、$\\sqrt x$ 以下の奇素数の個数の約 $\\tfrac12$ 倍だけ先行します。この見積もりを $x=${x}$ で計算してください。`],
        a: { type: 'num', v: h, tol: 0.01 },
        hint: [`$\\sqrt{${x}}=${N}$. Count the primes up to $${N}$ and leave out $2$.`, `$\\sqrt{${x}}=${N}$ です。$${N}$ 以下の素数を数え、$2$ を除きます。`],
        sol: [[`There are $${k + 1}$ primes up to $${N}$, so $${k}$ odd ones.`, `$${N}$ 以下の素数は $${k + 1}$ 個なので、奇素数は $${k}$ 個です。`], [`Half of that is $${h}$: an estimate of the average lead of the class $3$ near $x=${x}$, around which the true lead oscillates.`, `その半分は $${h}$ で、$x=${x}$ 付近での類 $3$ の平均的なリードの見積もりです。実際のリードはこのまわりで振動します。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(2, 7);
        let c1 = 0, c3 = 0, p = 2;
        for (let n = 3; ; n += 2) { if (!isPrime(n)) continue; if (n % 4 === 1) c1++; else c3++; if (c3 - c1 === k) { p = n; break; } }
        return {
          q: [`What is the smallest prime $p$ at which the lead $\\pi(p;4,3)-\\pi(p;4,1)$ first reaches $${k}$?`, `リード $\\pi(p;4,3)-\\pi(p;4,1)$ が初めて $${k}$ に達する最小の素数 $p$ はいくつですか。`],
          a: { type: 'int', v: p },
          hint: ['The lead changes only at odd primes: up by one at $p\\equiv3$, down by one at $p\\equiv1$.', 'リードは奇素数でのみ変わります。$p\\equiv3$ で 1 増え、$p\\equiv1$ で 1 減ります。'],
          sol: [[`Walk through the odd primes $3,5,7,11,13,\\dots$ keeping the running lead: each $p\\equiv3\\pmod 4$ adds $1$ and each $p\\equiv1$ subtracts $1$.`, `奇素数 $3,5,7,11,13,\\dots$ を順にたどり、リードを更新します。$p\\equiv3\\pmod 4$ ごとに $1$ 足し、$p\\equiv1$ ごとに $1$ 引きます。`], [`It first equals $${k}$ at $p=${p}$, where $\\pi(${p};4,3)=${c3}$ and $\\pi(${p};4,1)=${c1}$. The lead must arrive at a prime $\\equiv3\\pmod 4$, since only those raise it.`, `初めて $${k}$ になるのは $p=${p}$ で、$\\pi(${p};4,3)=${c3}$、$\\pi(${p};4,1)=${c1}$ です。リードを上げるのは $3\\pmod 4$ の素数だけなので、到達点はそのような素数です。`]],
          set: { q: 1, X: 3 },
        };
      }
      if (form === 1) {
        const F = r.pick([[4, 1, 26861, 26863], [4, 1, 616841, 616843]]);
        return {
          q: [`At $x=${F[2]}$ the primes $\\equiv1\\pmod 4$ take the lead from the primes $\\equiv3$ for the ${F[2] === 26861 ? 'first' : 'second'} time. What is $\\pi(${F[2] - 1};4,3)-\\pi(${F[2] - 1};4,1)$, the lead just before?`, `$x=${F[2]}$ で、$1\\pmod 4$ の素数が $3$ の素数から${F[2] === 26861 ? '初めて' : '2 度目に'}リードを奪います。その直前のリード $\\pi(${F[2] - 1};4,3)-\\pi(${F[2] - 1};4,1)$ はいくつですか。`],
          a: { type: 'int', v: 0 },
          hint: ['The lead moves by exactly one at each odd prime.', 'リードは奇素数ごとにちょうど 1 だけ動きます。'],
          sol: [[`At $x=${F[2]}$ the lead becomes negative for the first time in a while, so it is $-1$ there, and it was not negative just before.`, `$x=${F[2]}$ でリードはしばらくぶりに負になるので、そこでは $-1$ で、直前は負ではありませんでした。`], [`Since the prime $${F[2]}\\equiv1\\pmod 4$ lowers the lead by exactly $1$, the lead before it was $0$: a tie, which the next prime $${F[3]}\\equiv3$ restores.`, `素数 $${F[2]}\\equiv1\\pmod 4$ はリードをちょうど $1$ 下げるので、直前のリードは $0$、つまり同数です。次の素数 $${F[3]}\\equiv3$ で再び同数に戻ります。`]],
          set: { q: 1, X: F[2] === 26861 ? 4.5 : 6 },
        };
      }
      const q = r.pick([8, 12, 15, 16, 20, 21, 24, 35]), n1 = sqrtsOf(1, q), alt = r.pick(units(q).filter((a) => isSq(a, q) && a !== 1).concat([1])), na = sqrtsOf(alt, q);
      return {
        q: [`In the race modulo $q$, a class $a$ is held back by an amount proportional to $N(a)-1$, where $N(a)$ is the number of solutions of $x^2\\equiv a\\pmod q$. For $q=${q}$, find $N(1)$.`, `$q$ を法とする競争では、類 $a$ は $N(a)-1$ に比例する量だけ後れをとります。ここで $N(a)$ は $x^2\\equiv a\\pmod q$ の解の個数です。$q=${q}$ について $N(1)$ を求めてください。`],
        a: { type: 'int', v: n1 },
        hint: ['Count $x\\bmod q$ with $x^2\\equiv1$; by the Chinese remainder theorem, multiply the counts for the prime power factors.', '$x^2\\equiv1$ を満たす $x\\bmod q$ を数えます。中国剰余定理により、素数べきの因子ごとの個数を掛け合わせます。'],
        sol: [[`The solutions of $x^2\\equiv1\\pmod{${q}}$ are $${list(units(q).filter((x) => (x * x) % q === 1))}$, so $N(1)=${n1}$.`, `$x^2\\equiv1\\pmod{${q}}$ の解は $${list(units(q).filter((x) => (x * x) % q === 1))}$ なので $N(1)=${n1}$ です。`], [`Every square class has the same number of square roots, ${alt === 1 ? '' : `for example $N(${alt})=${na}$, `}while a non-square has $N=0$. So every square class trails by the same average offset, proportional to $N(1)-1=${n1 - 1}$, against $1$ for an odd prime modulus, where $N(1)=2$.`, `平方類はどれも同じ個数の平方根をもち${alt === 1 ? '' : `（たとえば $N(${alt})=${na}$）`}、非平方類では $N=0$ です。したがって平方類はどれも同じ平均的なずれだけ後れをとり、そのずれは $N(1)-1=${n1 - 1}$ に比例します。$N(1)=2$ である奇素数の法では $1$ です。`]],
        ...(q === 8 ? { set: { q: 3, X: 6 } } : {}),
      };
    },
  ];

  /* ---------------- pap-characters ---------------- */
  const PR13 = [5, 7, 11, 13];
  Q['pap-characters'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const q = r.int(3, 16), U = units(q);
        return {
          q: [`How many Dirichlet characters are there modulo $${q}$?`, `$${q}$ を法とするディリクレ指標はいくつありますか。`],
          a: { type: 'int', v: U.length },
          hint: ['A character is a homomorphism from the unit group $(\\mathbb Z/q\\mathbb Z)^\\times$ to the nonzero complex numbers; a finite abelian group has as many characters as elements.', '指標は単元群 $(\\mathbb Z/q\\mathbb Z)^\\times$ から 0 でない複素数への準同型です。有限アーベル群の指標の個数は元の個数に等しくなります。'],
          sol: [[`The units modulo $${q}$ are $${list(U)}$, so the group has $\\varphi(${q})=${U.length}$ elements.`, `$${q}$ を法とする単元は $${list(U)}$ なので、群の位数は $\\varphi(${q})=${U.length}$ です。`], [`So there are $${U.length}$ characters, one row of the table each.`, `したがって指標は $${U.length}$ 個で、表の行が一つずつ対応します。`]],
          set: { q },
        };
      }
      if (form === 1) {
        const q = r.pick([4, 6, 8, 9, 10, 12, 14, 15, 16]), n = r.pick([...Array(q - 1).keys()].map((k) => k + 1).filter((k) => gcd(k, q) > 1));
        return {
          q: [`Let $\\chi$ be any Dirichlet character modulo $${q}$. What is $\\chi(${n})$?`, `$\\chi$ を $${q}$ を法とする任意のディリクレ指標とします。$\\chi(${n})$ はいくつですか。`],
          a: { type: 'int', v: 0 },
          hint: ['Look at $\\gcd(n,q)$.', '$\\gcd(n,q)$ を見ます。'],
          sol: [[`$\\gcd(${n},${q})=${gcd(n, q)}>1$, so $${n}$ is not a unit modulo $${q}$.`, `$\\gcd(${n},${q})=${gcd(n, q)}>1$ なので、$${n}$ は $${q}$ を法とする単元ではありません。`], [`By definition a Dirichlet character vanishes off the units: $\\chi(${n})=0$. This is why the classes sharing a factor with $q$ drop out of the count of primes.`, `定義によりディリクレ指標は単元以外で $0$ なので $\\chi(${n})=0$ です。$q$ と共通因数をもつ類が素数の数え上げから落ちるのはこのためです。`]],
          set: { q, n },
        };
      }
      const q = r.pick([5, 13]), g = 2, k = r.int(1, q - 2), n = (() => { let x = 1; for (let i = 0; i < k; i++) x = (x * g) % q; return x; })(), v = k % 4;
      return {
        q: [`A character modulo $${q}$ has $\\chi(2)=i$. Since $2$ is a primitive root, $${n}=2^{${k}}$ in $(\\mathbb Z/${q}\\mathbb Z)^\\times$. What is $\\chi(${n})$?`, `$${q}$ を法とする指標が $\\chi(2)=i$ を満たします。$2$ は原始根で、$(\\mathbb Z/${q}\\mathbb Z)^\\times$ において $${n}=2^{${k}}$ です。$\\chi(${n})$ はいくつですか。`],
        a: { type: 'choice', opts: IPOW, v, fixed: true },
        hint: ['A character is multiplicative.', '指標は乗法的です。'],
        sol: [[`$\\chi(${n})=\\chi(2)^{${k}}=i^{${k}}$.`, `$\\chi(${n})=\\chi(2)^{${k}}=i^{${k}}$ です。`], [`Since $i^4=1$ and $${k}\\equiv${v}\\pmod 4$, $\\chi(${n})=${['1', 'i', '-1', '-i'][v]}$.`, `$i^4=1$ で $${k}\\equiv${v}\\pmod 4$ なので $\\chi(${n})=${['1', 'i', '-1', '-i'][v]}$ です。`]],
        set: { q, n },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const q = r.int(5, 16), U = units(q), a = r.pick(U), n = r.chance(0.35) ? a : r.pick(U), ph = U.length, s = n === a ? ph : 0, b = (n * inv(a, q)) % q;
        return {
          q: [`Compute $\\sum_\\chi\\overline{\\chi(${a})}\\chi(${n})$, the sum over all Dirichlet characters modulo $${q}$.`, `$${q}$ を法とするすべてのディリクレ指標にわたる和 $\\sum_\\chi\\overline{\\chi(${a})}\\chi(${n})$ を求めてください。`],
          a: { type: 'int', v: s },
          hint: ['$\\overline{\\chi(a)}\\chi(n)=\\chi(na^{-1})$, and summing a character value over all characters gives $\\varphi(q)$ or $0$.', '$\\overline{\\chi(a)}\\chi(n)=\\chi(na^{-1})$ で、一つの元での値をすべての指標について足すと $\\varphi(q)$ か $0$ になります。'],
          sol: [[`Each term is $\\chi(${n}\\cdot${a}^{-1})=\\chi(${b})$, since $${a}^{-1}\\equiv${inv(a, q)}\\pmod{${q}}$.`, `$${a}^{-1}\\equiv${inv(a, q)}\\pmod{${q}}$ なので、各項は $\\chi(${n}\\cdot${a}^{-1})=\\chi(${b})$ です。`], [b === 1 ? `Every character takes the value $1$ at $1$, so the sum is $\\varphi(${q})=${ph}$: the indicator of $n\\equiv a$, times $\\varphi(q)$.` : `Since $${b}\\not\\equiv1$, some character has $\\psi(${b})\\neq1$; multiplying by $\\psi$ permutes the characters, so the sum $S$ satisfies $\\psi(${b})S=S$ and $S=0$.`, b === 1 ? `どの指標も $1$ では値 $1$ をとるので、和は $\\varphi(${q})=${ph}$ です。これは $n\\equiv a$ の指示関数の $\\varphi(q)$ 倍です。` : `$${b}\\not\\equiv1$ なので $\\psi(${b})\\neq1$ となる指標 $\\psi$ があります。$\\psi$ を掛けると指標が並べ替わるので、和 $S$ は $\\psi(${b})S=S$ を満たし、$S=0$ です。`]],
          set: { q, a, n },
        };
      }
      if (form === 1) {
        const q = r.pick([7, 9, 11, 13, 14, 15, 16]), U = units(q), a = r.pick(U), n = r.pick(U.filter((x) => x !== a)), b = (n * inv(a, q)) % q, d = ord(b, q), ph = U.length;
        return {
          q: [`Modulo $${q}$, the walk in the figure adds the numbers $\\overline{\\chi(${a})}\\chi(${n})=\\chi(${b})$ over all characters. Each value is a $d$th root of unity, where $d$ is the order of $${b}$. How many times does each $d$th root of unity occur?`, `$${q}$ を法として、図の歩みはすべての指標にわたって $\\overline{\\chi(${a})}\\chi(${n})=\\chi(${b})$ を足します。各値は $d$ 乗根で、$d$ は $${b}$ の位数です。それぞれの $d$ 乗根は何回現れますか。`],
          a: { type: 'int', v: ph / d },
          hint: ['First find the order $d$ of $b$; the map $\\chi\\mapsto\\chi(b)$ is a homomorphism onto the $d$th roots of unity.', 'まず $b$ の位数 $d$ を求めます。写像 $\\chi\\mapsto\\chi(b)$ は $d$ 乗根全体への準同型です。'],
          sol: [[`The powers of $${b}$ modulo $${q}$ return to $1$ after $d=${d}$ steps.`, `$${q}$ を法とする $${b}$ のべきは $d=${d}$ 回で $1$ に戻ります。`], [`The map $\\chi\\mapsto\\chi(${b})$ is onto the $${d}$th roots of unity, so each is hit by $\\varphi(${q})/${d}=${ph}/${d}=${ph / d}$ characters, and they add to $0$: the walk closes.`, `写像 $\\chi\\mapsto\\chi(${b})$ は $${d}$ 乗根全体への全射なので、それぞれに $\\varphi(${q})/${d}=${ph}/${d}=${ph / d}$ 個の指標が対応し、合計は $0$ になります。歩みは閉じます。`]],
          set: { q, a, n, order: 1 },
        };
      }
      const q = r.int(3, 16), U = units(q), sq1 = U.filter((x) => (x * x) % q === 1);
      return {
        q: [`How many of the Dirichlet characters modulo $${q}$ are real, that is, take only the values $0$ and $\\pm1$?`, `$${q}$ を法とするディリクレ指標のうち、実指標、つまり値が $0$ と $\\pm1$ だけのものはいくつですか。`],
        a: { type: 'int', v: sq1.length },
        hint: ['A character is real exactly when $\\chi^2$ is principal. Count the elements $x$ with $x^2\\equiv1$.', '指標が実であるのは $\\chi^2$ が単位指標のときちょうどです。$x^2\\equiv1$ を満たす元 $x$ を数えます。'],
        sol: [[`The real characters are the characters of the quotient by the squares, and there are as many of them as elements with $x^2\\equiv1$.`, `実指標は平方数のなす部分群による商群の指標で、その個数は $x^2\\equiv1$ を満たす元の個数に等しくなります。`], [`Modulo $${q}$ those elements are $${list(sq1)}$, so there are $${sq1.length}$ real characters${sq1.length > 1 ? `, including the principal one; the other $${sq1.length - 1}$ are the hard case of Dirichlet's proof` : ', only the principal one'}.`, `$${q}$ を法とするそのような元は $${list(sq1)}$ なので、実指標は $${sq1.length}$ 個です${sq1.length > 1 ? `。単位指標を含み、残りの $${sq1.length - 1}$ 個がディリクレの証明の難所です` : '。単位指標だけです'}。`]],
        set: { q },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const q = r.pick(PR13.slice(1)), g = primRoot(q), n = r.int(2, q - 1), k = dlog(n, g, q), m = r.pick([4].filter(() => (q - 1) % 4 === 0).concat([2])), v = m === 4 ? k % 4 : 2 * (k % 2);
        return {
          q: [`Modulo $${q}$, $${g}$ is a primitive root. Let $\\chi$ be the character with $\\chi(${g})=${m === 4 ? 'i' : '-1'}$. Find $\\chi(${n})$.`, `$${q}$ を法として $${g}$ は原始根です。$\\chi(${g})=${m === 4 ? 'i' : '-1'}$ を満たす指標を $\\chi$ とします。$\\chi(${n})$ を求めてください。`],
          a: { type: 'choice', opts: IPOW, v, fixed: true },
          hint: [`Write $${n}$ as a power of $${g}$ modulo $${q}$.`, `$${n}$ を $${q}$ を法として $${g}$ のべきで表します。`],
          sol: [[`The powers of $${g}$ modulo $${q}$ give $${n}\\equiv${g}^{${k}}$.`, `$${q}$ を法とする $${g}$ のべきを計算すると $${n}\\equiv${g}^{${k}}$ です。`], [`So $\\chi(${n})=\\chi(${g})^{${k}}=(${m === 4 ? 'i' : '-1'})^{${k}}=${['1', 'i', '-1', '-i'][v]}$.${m === 2 ? ` This character is the Legendre symbol modulo $${q}$.` : ''}`, `したがって $\\chi(${n})=\\chi(${g})^{${k}}=(${m === 4 ? 'i' : '-1'})^{${k}}=${['1', 'i', '-1', '-i'][v]}$ です。${m === 2 ? `この指標は $${q}$ を法とするルジャンドル記号です。` : ''}`]],
          set: { q, n },
        };
      }
      if (form === 1) {
        const q = r.pick([7, 9, 11, 13, 15, 16]), U = units(q), n = r.pick(U.filter((x) => x !== 1)), d = ord(n, q), ph = U.length;
        return {
          q: [`How many Dirichlet characters modulo $${q}$ satisfy $\\chi(${n})=1$?`, `$${q}$ を法とするディリクレ指標のうち、$\\chi(${n})=1$ を満たすものはいくつですか。`],
          a: { type: 'int', v: ph / d },
          hint: ['$\\chi(n)=1$ exactly when $\\chi$ is trivial on the subgroup generated by $n$.', '$\\chi(n)=1$ となるのは、$\\chi$ が $n$ で生成される部分群の上で自明なときちょうどです。'],
          sol: [[`$${n}$ has order $${d}$ modulo $${q}$, so it generates a subgroup $H$ of order $${d}$.`, `$${n}$ の $${q}$ を法とする位数は $${d}$ なので、位数 $${d}$ の部分群 $H$ を生成します。`], [`The characters trivial on $H$ are the characters of the quotient group, which has $${ph}/${d}=${ph / d}$ elements: $${ph / d}$ characters. In the table, column $${n}$ shows a blue needle in exactly that many rows.`, `$H$ の上で自明な指標は商群の指標で、商群の位数は $${ph}/${d}=${ph / d}$ なので、$${ph / d}$ 個です。表の列 $${n}$ では、ちょうどその数の行に青い針があります。`]],
          set: { q, n },
        };
      }
      const q = r.pick([5, 7, 8, 9, 12, 13]), U = units(q), a = r.pick(U), ph = U.length;
      return {
        q: [`Orthogonality gives $\\sum_{p\\le x,\\ p\\equiv ${a}\\ (${q})}f(p)=\\frac1{c}\\sum_\\chi\\overline{\\chi(${a})}\\sum_{p\\le x}\\chi(p)f(p)$ for any function $f$. What is the constant $c$?`, `直交性により、任意の関数 $f$ に対して $\\sum_{p\\le x,\\ p\\equiv ${a}\\ (${q})}f(p)=\\frac1{c}\\sum_\\chi\\overline{\\chi(${a})}\\sum_{p\\le x}\\chi(p)f(p)$ が成り立ちます。定数 $c$ はいくつですか。`],
        a: { type: 'int', v: ph },
        hint: ['Exchange the two sums and use the orthogonality relation for each prime $p$.', '二つの和を交換し、各素数 $p$ について直交関係を使います。'],
        sol: [[`Exchanging the sums, the coefficient of $f(p)$ is $\\sum_\\chi\\overline{\\chi(${a})}\\chi(p)$, which is $\\varphi(${q})$ for $p\\equiv${a}$ and $0$ otherwise.`, `和を交換すると $f(p)$ の係数は $\\sum_\\chi\\overline{\\chi(${a})}\\chi(p)$ で、これは $p\\equiv${a}$ なら $\\varphi(${q})$、そうでなければ $0$ です。`], [`So $c=\\varphi(${q})=${ph}$. With $f(p)=p^{-s}$ this turns the count over one class into ${ph} sums over all primes, one for each $L$-function.`, `したがって $c=\\varphi(${q})=${ph}$ です。$f(p)=p^{-s}$ とすると、一つの類にわたる和が、$L$ 関数ごとに一つずつ、全素数にわたる ${ph} 個の和に変わります。`]],
        set: { q, a },
      };
    },
  ];

  /* ---------------- pap-l-one ---------------- */
  const SN = (chi, N) => { let s = 0; for (let n = 1; n <= N; n++) s += chi(n) / n; return s; };
  const terms = (chi, N) => { const o = []; for (let n = 1; n <= N; n++) { const c = chi(n); if (c) o.push(`${c > 0 ? (o.length ? '+' : '') : '-'}\\tfrac1{${n}}`); } return o.join(''); };
  Q['pap-l-one'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const N = r.int(5, 13), s = SN(chi4, N);
        return {
          q: [`For $\\chi_4$, the character modulo $4$ with $\\chi_4(1)=1$ and $\\chi_4(3)=-1$, compute the partial sum $S_{${N}}=\\sum_{n\\le ${N}}\\chi_4(n)/n$ to four decimal places.`, `$\\chi_4(1)=1$、$\\chi_4(3)=-1$ を満たす $4$ を法とする指標 $\\chi_4$ について、部分和 $S_{${N}}=\\sum_{n\\le ${N}}\\chi_4(n)/n$ を小数第 4 位まで求めてください。`],
          a: { type: 'num', v: s, tol: 6e-5 },
          hint: ['The even $n$ contribute nothing; the odd ones alternate in sign.', '偶数の $n$ は寄与しません。奇数の項は符号が交互になります。'],
          sol: [[`$S_{${N}}=${terms(chi4, N)}$.`, `$S_{${N}}=${terms(chi4, N)}$ です。`], [`This equals $${f4(s)}$. The sums approach $L(1,\\chi_4)=\\pi/4=0.7854$ from alternate sides: Leibniz's series.`, `これは $${f4(s)}$ です。部分和は交互に両側から $L(1,\\chi_4)=\\pi/4=0.7854$ に近づきます。ライプニッツの級数です。`]],
          set: { q: 4, j: 1, logN: 1 },
        };
      }
      if (form === 1) {
        const n = r.int(101, 9999), v = chi4(n);
        return {
          q: [`What is $\\chi_4(${n})$, for the nonprincipal character modulo $4$?`, `$4$ を法とする単位指標でない指標について、$\\chi_4(${n})$ はいくつですか。`],
          a: { type: 'choice', opts: [['$1$', '$1$'], ['$-1$', '$-1$'], ['$0$', '$0$']], v: v === 1 ? 0 : v === -1 ? 1 : 2, fixed: true },
          hint: ['Only $n\\bmod 4$ matters.', '$n\\bmod 4$ だけで決まります。'],
          sol: [[`$${n}\\equiv${n % 4}\\pmod 4$.`, `$${n}\\equiv${n % 4}\\pmod 4$ です。`], [`So $\\chi_4(${n})=${v}$: $\\chi_4$ is $1$ on $1\\bmod 4$, $-1$ on $3\\bmod 4$ and $0$ on the even numbers.`, `したがって $\\chi_4(${n})=${v}$ です。$\\chi_4$ は $1\\bmod 4$ で $1$、$3\\bmod 4$ で $-1$、偶数で $0$ です。`]],
        };
      }
      const q = r.pick([3, 4, 5, 7, 8, 9, 11, 12, 13, 16]), ph = phi(q);
      return {
        q: [`For each class $a$ coprime to $${q}$, $\\sum_{p\\le x,\\ p\\equiv a}1/p=c\\ln\\ln x+O(1)$. What is $c$?`, `$${q}$ と互いに素な各類 $a$ について $\\sum_{p\\le x,\\ p\\equiv a}1/p=c\\ln\\ln x+O(1)$ です。$c$ はいくつですか。`],
        a: { type: 'num', v: 1 / ph, tol: 1e-4 },
        hint: ['The full sum $\\sum_{p\\le x}1/p$ is $\\ln\\ln x+O(1)$ (Mertens), and Dirichlet\'s theorem shares it equally among the classes.', '全体の和 $\\sum_{p\\le x}1/p$ は $\\ln\\ln x+O(1)$ で（メルテンス）、ディリクレの定理によりそれが各類に等しく分けられます。'],
        sol: [[`There are $\\varphi(${q})=${ph}$ classes that contain infinitely many primes.`, `素数を無限に含む類は $\\varphi(${q})=${ph}$ 個です。`], [`Each gets the same share, so $c=1/${ph}=${(1 / ph).toFixed(4)}$: the slope of every curve in the figure.`, `どの類も同じ割合を得るので $c=1/${ph}=${(1 / ph).toFixed(4)}$ で、図のどの曲線の傾きもこれです。`]],
        set: { q },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const N = r.int(6, 14), s = SN(chi3, N);
        return {
          q: [`For the character $\\chi_3$ modulo $3$ ($\\chi_3(1)=1$, $\\chi_3(2)=-1$), compute $S_{${N}}=\\sum_{n\\le ${N}}\\chi_3(n)/n$ to four decimal places. Its limit is $L(1,\\chi_3)=\\pi/(3\\sqrt3)\\approx0.6046$.`, `$3$ を法とする指標 $\\chi_3$（$\\chi_3(1)=1$、$\\chi_3(2)=-1$）について、$S_{${N}}=\\sum_{n\\le ${N}}\\chi_3(n)/n$ を小数第 4 位まで求めてください。極限は $L(1,\\chi_3)=\\pi/(3\\sqrt3)\\approx0.6046$ です。`],
          a: { type: 'num', v: s, tol: 6e-5 },
          hint: ['The terms come in pairs $\\tfrac1{3k+1}-\\tfrac1{3k+2}$; multiples of $3$ contribute $0$.', '項は $\\tfrac1{3k+1}-\\tfrac1{3k+2}$ の組になります。$3$ の倍数は $0$ です。'],
          sol: [[`$S_{${N}}=${terms(chi3, N)}$.`, `$S_{${N}}=${terms(chi3, N)}$ です。`], [`This is $${f4(s)}$, within $${f4(Math.abs(s - Math.PI / (3 * Math.sqrt(3))))}$ of $\\pi/(3\\sqrt3)$.`, `これは $${f4(s)}$ で、$\\pi/(3\\sqrt3)$ との差は $${f4(Math.abs(s - Math.PI / (3 * Math.sqrt(3))))}$ です。`]],
          set: { q: 3, j: 1, logN: 1 },
        };
      }
      if (form === 1) {
        const K = r.pick([50, 100, 250, 500, 1000, 2500]), N = 2 * K - 1, e = 1 / (4 * K);
        return {
          q: [`The partial sum $S_{${N}}$ of $\\sum\\chi_4(n)/n$ has $${K}$ nonzero terms. Estimate $\\pi/4-S_{${N}}$ using the fact that for an alternating series with terms $1/(2k+1)$ the error after $K$ terms is close to half the next term.`, `$\\sum\\chi_4(n)/n$ の部分和 $S_{${N}}$ には 0 でない項が $${K}$ 個あります。項が $1/(2k+1)$ の交代級数では、$K$ 項までの誤差が次の項のほぼ半分であることを使って、$\\pi/4-S_{${N}}$ を見積もってください。`],
          a: { type: 'num', v: e, rel: 0.02 },
          hint: [`The next term is $1/(2K+1)=1/${2 * K + 1}$; the sign of the error follows the sign of that term.`, `次の項は $1/(2K+1)=1/${2 * K + 1}$ で、誤差の符号はその項の符号に従います。`],
          sol: [[`After $K=${K}$ terms (an even number) the next term is $+1/${2 * K + 1}$, so $S_{${N}}$ lies below $\\pi/4$.`, `$K=${K}$ 項（偶数個）のあと、次の項は $+1/${2 * K + 1}$ なので、$S_{${N}}$ は $\\pi/4$ より小さくなります。`], [`Half of it is about $1/(4K)=${e.toExponential(2).replace(/e([+-]\d+)/, (m, x) => `\\times10^{${Number(x)}}`)}$. The sums converge, but only like $1/N$: the slow approach the figure shows on a log scale.`, `その半分は約 $1/(4K)=${e.toExponential(2).replace(/e([+-]\d+)/, (m, x) => `\\times10^{${Number(x)}}`)}$ です。部分和は収束しますが、その速さは $1/N$ 程度で、図の対数目盛で見えるゆっくりした近づき方です。`]],
          set: { q: 4, j: 1, logN: Math.round(Math.log10(N) * 20) / 20 },
        };
      }
      const P = r.pick([[3, 5], [3, 5, 7], [3, 5, 7, 11], [3, 5, 7, 11, 13]]), fac = P.map((p) => 1 / (1 - chi4(p) / p)), prod = fac.reduce((s, x) => s * x, 1);
      return {
        q: [`$L(1,\\chi_4)$ has the Euler product $\\prod_p(1-\\chi_4(p)/p)^{-1}$. Compute the partial product over $p\\in\\{${list(P)}\\}$ to four decimal places.`, `$L(1,\\chi_4)$ にはオイラー積 $\\prod_p(1-\\chi_4(p)/p)^{-1}$ があります。$p\\in\\{${list(P)}\\}$ にわたる部分積を小数第 4 位まで求めてください。`],
        a: { type: 'num', v: prod, tol: 6e-5 },
        hint: ['$\\chi_4(p)=1$ for $p\\equiv1$ and $-1$ for $p\\equiv3\\pmod 4$.', '$p\\equiv1$ なら $\\chi_4(p)=1$、$p\\equiv3\\pmod 4$ なら $-1$ です。'],
        sol: [[`The factors are ${P.map((p, i) => `$(1${chi4(p) > 0 ? '-' : '+'}\\tfrac1{${p}})^{-1}=${f4(fac[i])}$`).join(', ')}.`, `因子は ${P.map((p, i) => `$(1${chi4(p) > 0 ? '-' : '+'}\\tfrac1{${p}})^{-1}=${f4(fac[i])}$`).join('、')} です。`], [`Their product is $${f4(prod)}$, against $\\pi/4=0.7854$. The product converges (conditionally) to a nonzero value; a zero of $L(1,\\chi)$ would have to come from the product collapsing.`, `積は $${f4(prod)}$ で、$\\pi/4=0.7854$ と比べられます。積は（条件収束で）0 でない値に収束します。$L(1,\\chi)$ が $0$ になるとしたら、この積が崩れる場合だけです。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const q = r.pick([3, 4, 5, 7, 8, 9, 11, 12, 13, 16]), ph = phi(q), a = r.pick(units(q));
        return {
          q: [`Give the main term of $\\sum_{p\\le x,\\ p\\equiv ${a}\\ (\\mathrm{mod}\\ ${q})}\\frac1p$ as a function of $x$ (without the bounded constant).`, `$\\sum_{p\\le x,\\ p\\equiv ${a}\\ (\\mathrm{mod}\\ ${q})}\\frac1p$ の主要項を $x$ の関数として答えてください（有界な定数項は除きます）。`],
          a: { type: 'expr', v: `ln(ln(x))/${ph}`, vars: ['x'], dom: { x: [3, 60] } },
          hint: ['Combine Mertens\' theorem with the equal share for each of the $\\varphi(q)$ classes.', 'メルテンスの定理と、$\\varphi(q)$ 個の類への等しい配分を組み合わせます。'],
          sol: [[`Near $s=1$ the principal character contributes $\\tfrac1{\\varphi(${q})}\\ln\\tfrac1{s-1}$, and every other character a bounded amount because $L(1,\\chi)\\neq0$.`, `$s=1$ の近くで単位指標は $\\tfrac1{\\varphi(${q})}\\ln\\tfrac1{s-1}$ を与え、ほかの指標は $L(1,\\chi)\\neq0$ なので有界な量しか与えません。`], [`Translated to sums up to $x$, this is $\\tfrac1{${ph}}\\ln\\ln x$, which tends to infinity: there are infinitely many primes $\\equiv${a}\\pmod{${q}}$.`, `$x$ までの和に直すと $\\tfrac1{${ph}}\\ln\\ln x$ で、これは無限大に発散します。したがって $${a}\\pmod{${q}}$ と合同な素数は無限に存在します。`]],
          set: { q, a },
        };
      }
      if (form === 1) {
        const base = r.pick([['4', chi4, Math.PI / 4, '\\pi/4', [3, 5, 7]], ['3', chi3, Math.PI / (3 * Math.sqrt(3)), '\\pi/(3\\sqrt3)', [2, 5, 7]]]), rr = r.pick(base[4]), m = Number(base[0]) * rr, c = base[1](rr), v = base[2] * (1 - c / rr);
        return {
          q: [`The character modulo $${m}$ induced by $\\chi_{${base[0]}}$ agrees with $\\chi_{${base[0]}}$ except that it vanishes on multiples of $${rr}$. Given $L(1,\\chi_{${base[0]}})=${base[3]}$, find its value at $s=1$ to four decimal places.`, `$\\chi_{${base[0]}}$ から誘導される $${m}$ を法とする指標は、$${rr}$ の倍数で $0$ になることを除いて $\\chi_{${base[0]}}$ と一致します。$L(1,\\chi_{${base[0]}})=${base[3]}$ のとき、その $s=1$ での値を小数第 4 位まで求めてください。`],
          a: { type: 'num', v, tol: 6e-5 },
          hint: ['Removing the prime $r$ removes one factor from the Euler product.', '素数 $r$ を取り除くと、オイラー積から因子が一つ消えます。'],
          sol: [[`The Euler product loses the factor $(1-\\chi_{${base[0]}}(${rr})/${rr})^{-1}$, so $L(1,\\chi)=L(1,\\chi_{${base[0]}})(1-\\chi_{${base[0]}}(${rr})/${rr})$.`, `オイラー積から因子 $(1-\\chi_{${base[0]}}(${rr})/${rr})^{-1}$ が消えるので、$L(1,\\chi)=L(1,\\chi_{${base[0]}})(1-\\chi_{${base[0]}}(${rr})/${rr})$ です。`], [`With $\\chi_{${base[0]}}(${rr})=${c}$ this is $${base[3]}\\cdot${c > 0 ? `\\tfrac{${rr - 1}}{${rr}}` : `\\tfrac{${rr + 1}}{${rr}}`}=${f4(v)}$, still nonzero: an imprimitive character inherits $L(1,\\chi)\\neq0$.`, `$\\chi_{${base[0]}}(${rr})=${c}$ なので $${base[3]}\\cdot${c > 0 ? `\\tfrac{${rr - 1}}{${rr}}` : `\\tfrac{${rr + 1}}{${rr}}`}=${f4(v)}$ で、やはり 0 ではありません。原始的でない指標も $L(1,\\chi)\\neq0$ を受け継ぎます。`]],
          ...(m <= 16 ? { set: { q: m } } : {}),
        };
      }
      const q = r.pick([5, 7, 8, 9, 11, 12, 13, 15, 16, 21, 24]), U = units(q), real = U.filter((x) => (x * x) % q === 1).length - 1, cpx = U.length - 1 - real;
      return {
        q: [`Of the $\\varphi(${q})-1=${U.length - 1}$ nonprincipal characters modulo $${q}$, how many are real? For those, $L(1,\\chi)\\neq0$ is the hard part of Dirichlet's proof.`, `$${q}$ を法とする単位指標でない $\\varphi(${q})-1=${U.length - 1}$ 個の指標のうち、実指標はいくつですか。実指標に対する $L(1,\\chi)\\neq0$ がディリクレの証明の難所です。`],
        a: { type: 'int', v: real },
        hint: ['Real characters correspond to the elements $x$ with $x^2\\equiv1$; leave out the principal character.', '実指標は $x^2\\equiv1$ を満たす元 $x$ に対応します。単位指標は除きます。'],
        sol: [[`Modulo $${q}$ there are $${real + 1}$ solutions of $x^2\\equiv1$, hence $${real + 1}$ real characters, one of them principal: $${real}$ nonprincipal real characters.`, `$${q}$ を法として $x^2\\equiv1$ の解は $${real + 1}$ 個なので、実指標は $${real + 1}$ 個で、そのうち一つが単位指標です。単位指標でない実指標は $${real}$ 個です。`], [`The other $${cpx}$ are complex. For them a zero at $s=1$ is ruled out quickly: the product $\\prod_\\chi L(s,\\chi)\\ge1$ for real $s>1$ could not survive a zero of both $\\chi$ and $\\bar\\chi$. A real $\\chi$ needs a separate argument, such as the class number formula.`, `残りの $${cpx}$ 個は複素指標です。これらについては $s=1$ での零点はすぐに否定できます。実数 $s>1$ で $\\prod_\\chi L(s,\\chi)\\ge1$ なので、$\\chi$ と $\\bar\\chi$ がともに零点をもつことはありえないからです。実指標には類数公式のような別の議論が必要です。`]],
        ...(q <= 16 ? { set: { q } } : {}),
      };
    },
  ];
})();
