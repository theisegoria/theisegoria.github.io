'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};

  /* ---------- shared mathematics (independent of the topic module) ---------- */
  const isPrime = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  const primes = (lo, hi, f = () => true) => { const o = []; for (let n = lo; n <= hi; n++) if (n > 2 && isPrime(n) && f(n)) o.push(n); return o; };
  const mod = (a, m) => ((a % m) + m) % m;
  const powmod = (b, e, m) => { let r = 1; b = mod(b, m); while (e > 0) { if (e & 1) r = (r * b) % m; b = (b * b) % m; e = Math.floor(e / 2); } return r; };
  const leg = (a, p) => { a = mod(a, p); if (!a) return 0; return powmod(a, (p - 1) / 2, p) === 1 ? 1 : -1; };
  const gaussRes = (a, p) => { const o = []; for (let k = 1; k <= (p - 1) / 2; k++) o.push(mod(k * a, p)); return o; };
  const eis = (p, q) => { const hp = (p - 1) / 2, hq = (q - 1) / 2, col = [], row = []; for (let x = 1; x <= hp; x++) col.push(Math.floor((q * x) / p)); for (let y = 1; y <= hq; y++) row.push(Math.floor((p * y) / q)); const S1 = col.reduce((s, c) => s + c, 0), S2 = row.reduce((s, c) => s + c, 0); return { hp, hq, col, row, S1, S2 }; };
  const zagCase = ([x, y, z]) => (x < y - z ? 0 : x < 2 * y ? 1 : 2);
  const zag = (v) => { const [x, y, z] = v, c = zagCase(v); return c === 0 ? [x + 2 * z, z, y - x - z] : c === 1 ? [2 * y - x, y, x - y + z] : [x - 2 * y, x - y + z, y]; };
  const swap = ([x, y, z]) => [x, z, y];
  const triples = (p) => { const S = []; for (let x = 1; x * x < p; x += 2) { const m = p - x * x; if (m % 4) continue; const n = m / 4; for (let y = 1; y <= n; y++) if (n % y === 0) S.push([x, y, n / y]); } return S; };
  const path = (p) => { let v = [1, 1, (p - 1) / 4], s = true; const pts = [v]; for (;;) { const w = s ? swap(v) : zag(v); if (w[0] === v[0] && w[1] === v[1] && w[2] === v[2]) return pts; pts.push(w); v = w; s = !s; } };
  const twoSq = (p) => { for (let a = 1; a * a < p; a += 2) { const b = Math.round(Math.sqrt(p - a * a)); if (b * b === p - a * a) return [a, b]; } return null; };
  const factor = (n) => { const f = []; for (let d = 2; d * d <= n; d++) while (n % d === 0) { f.push(d); n /= d; } if (n > 1) f.push(n); return f; };

  const L = (a, p) => `\\left(\\frac{${a}}{${p}}\\right)`;
  const sg = (s) => (s > 0 ? '+1' : '-1');
  const pm = [['$+1$', '$+1$'], ['$-1$', '$-1$']];
  const yn = [['Yes', 'はい'], ['No', 'いいえ']];
  const T3 = (v) => `(${v[0]}, ${v[1]}, ${v[2]})`;
  const TP = primes(3, 67), EP = primes(3, 31), P41 = primes(5, 197, (n) => n % 4 === 1);
  const sqList = (p) => { const o = []; for (let x = 1; x <= (p - 1) / 2; x++) o.push(`${x}^2\\equiv${(x * x) % p}`); return o.join(',\\ '); };
  const sqSet = (p) => [...new Set(Array.from({ length: (p - 1) / 2 }, (_, i) => ((i + 1) * (i + 1)) % p))].sort((a, b) => a - b);
  const set1 = (a, p) => (TP.includes(a) && TP.includes(p) ? { set: { p: a, q: p } } : {});
  const recip = (p, q) => ((((p - 1) / 2) * ((q - 1) / 2)) % 2 ? -1 : 1);

  /* ---------------- qr-legendre-table ---------------- */
  Q['qr-legendre-table'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const p = r.pick(primes(5, 23)), a = r.int(2, p - 1), s = leg(a, p), S = sqSet(p);
        return {
          q: [`Is $${a}$ a square modulo $${p}$, that is, does $x^2\\equiv ${a}\\pmod{${p}}$ have a solution?`, `$${a}$ は $${p}$ を法として平方数ですか。つまり $x^2\\equiv ${a}\\pmod{${p}}$ は解をもちますか。`],
          a: { type: 'choice', opts: yn, v: s > 0 ? 0 : 1, fixed: true },
          hint: [`Square $1, 2, \\dots, ${(p - 1) / 2}$ modulo $${p}$; the other half give the same squares, since $(-x)^2=x^2$.`, `$1, 2, \\dots, ${(p - 1) / 2}$ を $${p}$ を法として 2 乗します。$(-x)^2=x^2$ なので、残りの半分は同じ平方数を与えます。`],
          sol: [[`The squares are $${sqList(p)}$.`, `平方数は $${sqList(p)}$ です。`], [`So the nonzero squares modulo $${p}$ are $\\{${S.join(', ')}\\}$, and $${a}$ is ${s > 0 ? '' : 'not '}among them: $${L(a, p)}=${sg(s)}$.`, `したがって $${p}$ を法とする 0 でない平方数は $\\{${S.join(', ')}\\}$ で、$${a}$ はその中に${s > 0 ? 'あります' : 'ありません'}。$${L(a, p)}=${sg(s)}$ です。`]],
          ...set1(a, p),
        };
      }
      if (form === 1) {
        const p = r.pick(primes(5, 29)), a = r.int(2, p - 2), e = (p - 1) / 2, v = powmod(a, e, p);
        return {
          q: [`Compute $${a}^{${e}}\\bmod ${p}$ as a number from $0$ to $${p - 1}$. What does it say about $${L(a, p)}$?`, `$${a}^{${e}}\\bmod ${p}$ を $0$ から $${p - 1}$ までの数で求めてください。これは $${L(a, p)}$ について何を教えますか。`],
          a: { type: 'int', v },
          hint: ['Square repeatedly and reduce after every step. Euler\'s criterion says the answer can only be $1$ or $p-1$.', '2 乗をくり返し、そのたびに剰余をとります。オイラーの規準により、答えは $1$ か $p-1$ のどちらかです。'],
          sol: [[`By Fermat, $${a}^{${p - 1}}\\equiv1$, so $${a}^{${e}}$ is a square root of $1$ modulo the prime $${p}$, which is $\\pm1$.`, `フェルマーの小定理より $${a}^{${p - 1}}\\equiv1$ なので、$${a}^{${e}}$ は素数 $${p}$ を法とする $1$ の平方根、つまり $\\pm1$ です。`], [`Reducing step by step gives $${a}^{${e}}\\equiv ${v}\\pmod{${p}}$, so by Euler's criterion $${L(a, p)}=${sg(v === 1 ? 1 : -1)}$.`, `順に剰余をとると $${a}^{${e}}\\equiv ${v}\\pmod{${p}}$ なので、オイラーの規準により $${L(a, p)}=${sg(v === 1 ? 1 : -1)}$ です。`]],
          ...set1(a, p),
        };
      }
      const p = r.pick(primes(7, 67));
      return {
        q: [`How many of the residues $1, 2, \\dots, ${p - 1}$ are squares modulo $${p}$?`, `剰余 $1, 2, \\dots, ${p - 1}$ のうち、$${p}$ を法として平方数であるものはいくつですか。`],
        a: { type: 'int', v: (p - 1) / 2 },
        hint: ['When do $x^2$ and $y^2$ agree modulo a prime?', '素数を法として $x^2$ と $y^2$ が一致するのはどんなときですか。'],
        sol: [[`If $x^2\\equiv y^2$ then $${p}$ divides $(x-y)(x+y)$, so $y\\equiv\\pm x$: the map $x\\mapsto x^2$ is two-to-one on the $${p - 1}$ nonzero residues.`, `$x^2\\equiv y^2$ なら $${p}$ は $(x-y)(x+y)$ を割るので $y\\equiv\\pm x$ です。写像 $x\\mapsto x^2$ は $${p - 1}$ 個の 0 でない剰余の上で 2 対 1 です。`], [`So there are $${p - 1}/2=${(p - 1) / 2}$ nonzero squares and as many nonsquares: in each row of the table, half the cells are $+1$.`, `したがって 0 でない平方数は $${p - 1}/2=${(p - 1) / 2}$ 個で、非平方数も同じ数だけあります。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const p = r.pick(primes(7, 31)), a = r.pick(TP.filter((n) => n !== p)), res = gaussRes(a, p), big = res.filter((x) => x > p / 2), mu = big.length;
        return {
          q: [`Use Gauss's lemma for $${L(a, p)}$: how many of the residues of $${a}k$ modulo $${p}$, for $k=1,\\dots,${(p - 1) / 2}$, exceed $${p}/2$?`, `$${L(a, p)}$ にガウスの補題を使います。$k=1,\\dots,${(p - 1) / 2}$ に対する $${a}k$ の $${p}$ を法とする剰余のうち、$${p}/2$ より大きいものはいくつですか。`],
          a: { type: 'int', v: mu },
          hint: [`Reduce $${a}\\bmod ${p}=${a % p}$ first, then add it to itself, reducing each time.`, `まず $${a}\\bmod ${p}=${a % p}$ とし、それを足していき、そのたびに剰余をとります。`],
          sol: [[`The residues are $${res.join(', ')}$.`, `剰余は $${res.join(', ')}$ です。`], [`Those above $${p / 2}$ are $${big.length ? big.join(', ') : '\\text{none}'}$, so $\\mu=${mu}$.`, `$${p / 2}$ より大きいのは ${big.length ? `$${big.join(', ')}$` : 'ありません'}。したがって $\\mu=${mu}$ です。`], [`Gauss's lemma gives $${L(a, p)}=(-1)^{${mu}}=${sg(mu % 2 ? -1 : 1)}$, which Euler's criterion confirms.`, `ガウスの補題より $${L(a, p)}=(-1)^{${mu}}=${sg(mu % 2 ? -1 : 1)}$ で、オイラーの規準でも確かめられます。`]],
          ...set1(a, p),
        };
      }
      if (form === 1) {
        const [p, q] = r.sample(TP, 2), s = leg(p, q), t = leg(q, p), e = recip(p, q);
        return {
          q: [`Given that $${L(p, q)}=${sg(s)}$, what is $${L(q, p)}$?`, `$${L(p, q)}=${sg(s)}$ のとき、$${L(q, p)}$ はいくつですか。`],
          a: { type: 'choice', opts: pm, v: t > 0 ? 0 : 1, fixed: true },
          hint: ['Look at both primes modulo 4.', '両方の素数を 4 で割った余りを見ます。'],
          sol: [[`Here $${p}\\equiv${p % 4}$ and $${q}\\equiv${q % 4}\\pmod 4$, so $\\frac{p-1}2\\cdot\\frac{q-1}2=${(p - 1) / 2}\\cdot${(q - 1) / 2}$ is ${e > 0 ? 'even' : 'odd'}.`, `$${p}\\equiv${p % 4}$、$${q}\\equiv${q % 4}\\pmod 4$ なので、$\\frac{p-1}2\\cdot\\frac{q-1}2=${(p - 1) / 2}\\cdot${(q - 1) / 2}$ は${e > 0 ? '偶数' : '奇数'}です。`], [`Reciprocity gives $${L(p, q)}${L(q, p)}=${sg(e)}$, so $${L(q, p)}=${sg(t)}$: the two symbols ${e > 0 ? 'agree' : 'are opposite, as both primes are $3\\bmod 4$'}.`, `相互法則より $${L(p, q)}${L(q, p)}=${sg(e)}$ なので $${L(q, p)}=${sg(t)}$ です。二つの記号は${e > 0 ? '一致します' : '逆です（両方とも $4$ を法として $3$ だからです）'}。`]],
          set: { p, q },
        };
      }
      const p = r.pick(primes(5, 23)), q = r.pick(TP.filter((n) => n > p)), e = recip(p, q), red = q % p, s2 = leg(red, p), s = leg(p, q), S = sqSet(p);
      return {
        q: [`Use reciprocity to compute $${L(p, q)}$.`, `相互法則を使って $${L(p, q)}$ を求めてください。`],
        a: { type: 'choice', opts: pm, v: s > 0 ? 0 : 1, fixed: true },
        hint: [`Turn it over to $${L(q, p)}$, then reduce $${q}$ modulo $${p}$.`, `$${L(q, p)}$ にひっくり返し、$${q}$ を $${p}$ で割った余りに置き換えます。`],
        sol: [[`Reciprocity: $${L(p, q)}=${sg(e)}\\cdot${L(q, p)}$, because $${(p - 1) / 2}\\cdot${(q - 1) / 2}$ is ${e > 0 ? 'even' : 'odd'}.`, `相互法則より、$${(p - 1) / 2}\\cdot${(q - 1) / 2}$ が${e > 0 ? '偶数' : '奇数'}なので $${L(p, q)}=${sg(e)}\\cdot${L(q, p)}$ です。`], [`Since $${q}\\equiv${red}\\pmod{${p}}$, $${L(q, p)}=${L(red, p)}$, and the nonzero squares modulo $${p}$ are $\\{${S.join(', ')}\\}$, so it is $${sg(s2)}$.`, `$${q}\\equiv${red}\\pmod{${p}}$ なので $${L(q, p)}=${L(red, p)}$ です。$${p}$ を法とする 0 でない平方数は $\\{${S.join(', ')}\\}$ なので、これは $${sg(s2)}$ です。`], [`Hence $${L(p, q)}=${sg(e)}\\cdot(${sg(s2)})=${sg(s)}$: $${p}$ is ${s > 0 ? '' : 'not '}a square modulo $${q}$.`, `よって $${L(p, q)}=${sg(e)}\\cdot(${sg(s2)})=${sg(s)}$ で、$${p}$ は $${q}$ を法として平方数${s > 0 ? 'です' : 'ではありません'}。`]],
        set: { p, q },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const p = r.pick(primes(41, 199));
        let a, f, tries = 0;
        do { f = r.sample([2, 3, 5, 7, 11, 13], r.int(2, 3)); if (r.chance(0.3)) f.push(f[0]); a = f.reduce((x, y) => x * y, 1); } while ((a >= p || a < 6) && tries++ < 50);
        if (a >= p) { f = [2, 3]; a = 6; }
        f.sort((x, y) => x - y);
        const parts = f.map((l) => {
          if (l === 2) return { l, v: leg(2, p), en: `$${L(2, p)}=${sg(leg(2, p))}$ since $${p}\\equiv${p % 8}\\pmod 8$`, ja: `$${p}\\equiv${p % 8}\\pmod 8$ より $${L(2, p)}=${sg(leg(2, p))}$` };
          const e = recip(l, p), m = p % l;
          return { l, v: leg(l, p), en: `$${L(l, p)}=${sg(e)}\\cdot${L(m, l)}=${sg(leg(l, p))}$`, ja: `$${L(l, p)}=${sg(e)}\\cdot${L(m, l)}=${sg(leg(l, p))}$` };
        });
        const s = leg(a, p);
        return {
          q: [`Compute $${L(a, p)}$, where $${p}$ is prime.`, `$${L(a, p)}$ を求めてください。$${p}$ は素数です。`],
          a: { type: 'choice', opts: pm, v: s > 0 ? 0 : 1, fixed: true },
          hint: ['The symbol is multiplicative in the top entry. Use $(2/p)$ by $p\\bmod 8$ and reciprocity for each odd prime factor.', '記号は上の数について乗法的です。$(2/p)$ は $p\\bmod 8$ で、奇素因数には相互法則を使います。'],
          sol: [[`Factor: $${a}=${f.join('\\cdot')}$, so $${L(a, p)}=${f.map((l) => L(l, p)).join('')}$.`, `素因数分解すると $${a}=${f.join('\\cdot')}$ なので、$${L(a, p)}=${f.map((l) => L(l, p)).join('')}$ です。`], [parts.map((x) => x.en).join('; ') + '.', parts.map((x) => x.ja).join('、') + 'です。'], [`Multiplying, $${L(a, p)}=${sg(s)}$: $${a}$ is ${s > 0 ? '' : 'not '}a square modulo $${p}$.`, `掛け合わせて $${L(a, p)}=${sg(s)}$ です。$${a}$ は $${p}$ を法として平方数${s > 0 ? 'です' : 'ではありません'}。`]],
        };
      }
      if (form === 1) {
        const CL = [
          ['$p\\equiv1\\pmod 4$', '$p\\equiv1\\pmod 4$'], ['$p\\equiv\\pm1\\pmod 8$', '$p\\equiv\\pm1\\pmod 8$'], ['$p\\equiv\\pm1\\pmod{12}$', '$p\\equiv\\pm1\\pmod{12}$'],
          ['$p\\equiv\\pm1\\pmod 5$', '$p\\equiv\\pm1\\pmod 5$'], ['$p\\equiv1\\pmod 3$', '$p\\equiv1\\pmod 3$'], ['$p\\equiv1\\pmod{12}$', '$p\\equiv1\\pmod{12}$'], ['$p\\equiv\\pm1\\pmod 3$', '$p\\equiv\\pm1\\pmod 3$'],
        ];
        const cases = [
          { a: -1, k: 0, why: ['Euler: $(-1)^{(p-1)/2}=1$ exactly when $(p-1)/2$ is even.', 'オイラーの規準より、$(-1)^{(p-1)/2}=1$ となるのは $(p-1)/2$ が偶数のときちょうどです。'] },
          { a: 2, k: 1, why: ['The second supplement: $(2/p)=(-1)^{(p^2-1)/8}$, which is $+1$ exactly for $p\\equiv\\pm1\\pmod 8$.', '第 2 補充法則 $(2/p)=(-1)^{(p^2-1)/8}$ は、$p\\equiv\\pm1\\pmod 8$ のときちょうど $+1$ です。'] },
          { a: 3, k: 2, why: ['Reciprocity: $(3/p)=(-1)^{(p-1)/2}(p/3)$. Both factors are $+1$ for $p\\equiv1\\pmod{12}$, both $-1$ for $p\\equiv11$, and they differ for $p\\equiv5,7$.', '相互法則より $(3/p)=(-1)^{(p-1)/2}(p/3)$ です。$p\\equiv1\\pmod{12}$ では両方 $+1$、$p\\equiv11$ では両方 $-1$、$p\\equiv5,7$ では異なります。'] },
          { a: 5, k: 3, why: ['Since $5\\equiv1\\pmod 4$, $(5/p)=(p/5)$, and the squares modulo 5 are $1$ and $4$.', '$5\\equiv1\\pmod 4$ なので $(5/p)=(p/5)$ で、5 を法とする平方数は $1$ と $4$ です。'] },
          { a: -3, k: 4, why: ['$(-3/p)=(-1/p)(3/p)=(-1)^{(p-1)/2}\\cdot(-1)^{(p-1)/2}(p/3)=(p/3)$, which is $+1$ exactly for $p\\equiv1\\pmod 3$.', '$(-3/p)=(-1/p)(3/p)=(-1)^{(p-1)/2}\\cdot(-1)^{(p-1)/2}(p/3)=(p/3)$ で、これは $p\\equiv1\\pmod 3$ のときちょうど $+1$ です。'] },
        ];
        const c = r.pick(cases), wrong = r.sample([0, 1, 2, 3, 4, 5, 6].filter((k) => k !== c.k), 3), opts = [CL[c.k], ...wrong.map((k) => CL[k])];
        return {
          q: Math.abs(c.a) > 2 ? [`For which primes $p>${Math.abs(c.a)}$ is $${c.a}$ a square modulo $p$?`, `$${Math.abs(c.a)}$ より大きい素数 $p$ のうち、$${c.a}$ が $p$ を法として平方数になるのはどれですか。`] : [`For which odd primes $p$ is $${c.a}$ a square modulo $p$?`, `奇素数 $p$ のうち、$${c.a}$ が $p$ を法として平方数になるのはどれですか。`],
          a: { type: 'choice', opts, v: 0 },
          hint: ['Reduce the question to a congruence condition on $p$ with Euler\'s criterion, the supplements and reciprocity.', 'オイラーの規準、補充法則、相互法則を使って、$p$ についての合同条件に直します。'],
          sol: [c.why, [`So $${c.a}$ is a square modulo $p$ exactly when ${CL[c.k][0]}; for example $${L(c.a, 13)}=${sg(leg(c.a, 13))}$ and $${L(c.a, 11)}=${sg(leg(c.a, 11))}$.`, `したがって $${c.a}$ が $p$ を法として平方数になるのは ${CL[c.k][1]} のときちょうどです。たとえば $${L(c.a, 13)}=${sg(leg(c.a, 13))}$、$${L(c.a, 11)}=${sg(leg(c.a, 11))}$ です。`]],
        };
      }
      const p = r.pick(primes(11, 103, (n) => n % 4 === 3)), x0 = r.int(2, (p - 1) / 2), a = (x0 * x0) % p, e = (p + 1) / 4, rr = powmod(a, e, p), ans = Math.min(rr, p - rr);
      return {
        q: [`$${a}$ is a square modulo the prime $${p}\\equiv3\\pmod 4$. Find the smallest positive $x$ with $x^2\\equiv${a}\\pmod{${p}}$.`, `$${a}$ は素数 $${p}\\equiv3\\pmod 4$ を法として平方数です。$x^2\\equiv${a}\\pmod{${p}}$ を満たす最小の正の $x$ を求めてください。`],
        a: { type: 'int', v: ans },
        hint: [`Try $x=${a}^{(p+1)/4}=${a}^{${e}}$ and use Euler's criterion.`, `$x=${a}^{(p+1)/4}=${a}^{${e}}$ を試し、オイラーの規準を使います。`],
        sol: [[`Euler's criterion gives $${a}^{${(p - 1) / 2}}\\equiv1$, so $(${a}^{${e}})^2=${a}\\cdot${a}^{${(p - 1) / 2}}\\equiv${a}$: the exponent $(p+1)/4$ is an integer because $p\\equiv3\\pmod 4$.`, `オイラーの規準より $${a}^{${(p - 1) / 2}}\\equiv1$ なので、$(${a}^{${e}})^2=${a}\\cdot${a}^{${(p - 1) / 2}}\\equiv${a}$ です。$p\\equiv3\\pmod 4$ なので指数 $(p+1)/4$ は整数です。`], [`Computing, $${a}^{${e}}\\equiv${rr}\\pmod{${p}}$. The two roots are $${rr}$ and $${p}-${rr}=${p - rr}$, and the smaller is $${ans}$; indeed $${ans}^2=${ans * ans}\\equiv${a}$.`, `計算すると $${a}^{${e}}\\equiv${rr}\\pmod{${p}}$ です。二つの根は $${rr}$ と $${p}-${rr}=${p - rr}$ で、小さいほうは $${ans}$ です。実際 $${ans}^2=${ans * ans}\\equiv${a}$ です。`]],
      };
    },
  ];

  /* ---------------- qr-eisenstein-lattice ---------------- */
  const pair = (r, lo, hi, lo2 = 3, hi2 = 31) => { const p = r.pick(primes(lo, hi)); const q = r.pick(primes(lo2, hi2).filter((n) => n !== p)); return [p, q]; };
  const fl = (a, b, c) => `\\lfloor ${a}\\cdot${b}/${c}\\rfloor`;
  Q['qr-eisenstein-lattice'] = [
    (r) => {
      const form = r.int(0, 2), [p, q] = pair(r, 3, 31), E = eis(p, q);
      if (form === 0) return {
        q: [`How many lattice points $(x,y)$ with $x,y\\ge1$ lie inside the rectangle $0<x<${p}/2$, $0<y<${q}/2$?`, `$x,y\\ge1$ の格子点 $(x,y)$ のうち、長方形 $0<x<${p}/2$、$0<y<${q}/2$ の内部にあるものはいくつですか。`],
        a: { type: 'int', v: E.hp * E.hq },
        hint: ['Count the possible $x$ and the possible $y$ separately.', '$x$ の候補と $y$ の候補を別々に数えます。'],
        sol: [[`$x$ runs over $1,\\dots,${E.hp}$ and $y$ over $1,\\dots,${E.hq}$, since $${p}/2$ and $${q}/2$ are not integers.`, `$${p}/2$ と $${q}/2$ は整数ではないので、$x$ は $1,\\dots,${E.hp}$、$y$ は $1,\\dots,${E.hq}$ を動きます。`], [`So there are $${E.hp}\\cdot${E.hq}=${E.hp * E.hq}$ points, the exponent in $(-1)^{\\frac{p-1}2\\cdot\\frac{q-1}2}$.`, `したがって $${E.hp}\\cdot${E.hq}=${E.hp * E.hq}$ 個で、これが $(-1)^{\\frac{p-1}2\\cdot\\frac{q-1}2}$ の指数です。`]],
        set: { p, q },
      };
      if (form === 1) {
        const x = r.int(1, E.hp), c = E.col[x - 1];
        return {
          q: [`In the rectangle for $p=${p}$, $q=${q}$, how many lattice points of the column $x=${x}$ lie below the diagonal $y=\\tfrac{${q}}{${p}}x$?`, `$p=${p}$、$q=${q}$ の長方形で、列 $x=${x}$ の格子点のうち、対角線 $y=\\tfrac{${q}}{${p}}x$ より下にあるものはいくつですか。`],
          a: { type: 'int', v: c },
          hint: ['The points below the diagonal in that column are $y=1,2,\\dots$ up to the height of the diagonal.', 'その列で対角線より下にある点は、$y=1,2,\\dots$ から対角線の高さまでです。'],
          sol: [[`At $x=${x}$ the diagonal has height $${q}\\cdot${x}/${p}=${((q * x) / p).toFixed(3)}$.`, `$x=${x}$ での対角線の高さは $${q}\\cdot${x}/${p}=${((q * x) / p).toFixed(3)}$ です。`], [`The points below it are $y=1,\\dots,${c}$, so there are $${fl(q, x, p)}=${c}$ of them.`, `その下にある点は $y=1,\\dots,${c}$ なので、$${fl(q, x, p)}=${c}$ 個です。`]],
          set: { p, q },
        };
      }
      const y = r.int(1, E.hq), c = E.row[y - 1];
      return {
        q: [`In the rectangle for $p=${p}$, $q=${q}$, how many lattice points of the row $y=${y}$ lie to the left of (above) the diagonal $y=\\tfrac{${q}}{${p}}x$?`, `$p=${p}$、$q=${q}$ の長方形で、行 $y=${y}$ の格子点のうち、対角線 $y=\\tfrac{${q}}{${p}}x$ より左（上）にあるものはいくつですか。`],
        a: { type: 'int', v: c },
        hint: ['The diagonal meets the row $y$ at $x=py/q$.', '対角線は行 $y$ と $x=py/q$ で交わります。'],
        sol: [[`The diagonal crosses the row $y=${y}$ at $x=${p}\\cdot${y}/${q}=${((p * y) / q).toFixed(3)}$.`, `対角線は行 $y=${y}$ と $x=${p}\\cdot${y}/${q}=${((p * y) / q).toFixed(3)}$ で交わります。`], [`The points to its left are $x=1,\\dots,${c}$: $${fl(p, y, q)}=${c}$ points.`, `その左の点は $x=1,\\dots,${c}$ で、$${fl(p, y, q)}=${c}$ 個です。`]],
        set: { p, q },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [p, q] = pair(r, 3, 13), E = eis(p, q);
        return {
          q: [`Compute $S_1=\\sum_{x=1}^{${E.hp}}\\lfloor ${q}x/${p}\\rfloor$, the number of lattice points below the diagonal for $p=${p}$, $q=${q}$.`, `$p=${p}$、$q=${q}$ で対角線より下にある格子点の数 $S_1=\\sum_{x=1}^{${E.hp}}\\lfloor ${q}x/${p}\\rfloor$ を求めてください。`],
          a: { type: 'int', v: E.S1 },
          hint: ['Compute each floor separately and add.', '床関数を一つずつ計算して足します。'],
          sol: [[`The column counts are $${E.col.join(', ')}$.`, `各列の個数は $${E.col.join(', ')}$ です。`], [`Their sum is $S_1=${E.S1}$, which is ${E.S1 % 2 ? 'odd' : 'even'}, so by Eisenstein's lemma $${L(q, p)}=${sg(E.S1 % 2 ? -1 : 1)}$.`, `合計は $S_1=${E.S1}$ で${E.S1 % 2 ? '奇数' : '偶数'}なので、アイゼンシュタインの補題より $${L(q, p)}=${sg(E.S1 % 2 ? -1 : 1)}$ です。`]],
          set: { p, q },
        };
      }
      const [p, q] = pair(r, 5, 31, 5, 31), E = eis(p, q);
      if (form === 1) return {
        q: [`For $p=${p}$ and $q=${q}$ there are $S_1=${E.S1}$ lattice points below the diagonal. How many lie above it, $S_2$?`, `$p=${p}$、$q=${q}$ では対角線より下に $S_1=${E.S1}$ 個の格子点があります。上にあるもの $S_2$ はいくつですか。`],
        a: { type: 'int', v: E.S2 },
        hint: ['No lattice point of the rectangle lies on the diagonal.', '長方形の格子点で対角線上にあるものはありません。'],
        sol: [[`The rectangle holds $${E.hp}\\cdot${E.hq}=${E.hp * E.hq}$ points, and none lies on the diagonal: $y/x=${q}/${p}$ with $x<${p}$ is impossible.`, `長方形には $${E.hp}\\cdot${E.hq}=${E.hp * E.hq}$ 個の点があり、対角線上の点はありません。$x<${p}$ で $y/x=${q}/${p}$ とはなり得ないからです。`], [`So $S_2=${E.hp * E.hq}-${E.S1}=${E.S2}$, and $${L(p, q)}=(-1)^{${E.S2}}=${sg(E.S2 % 2 ? -1 : 1)}$.`, `したがって $S_2=${E.hp * E.hq}-${E.S1}=${E.S2}$ で、$${L(p, q)}=(-1)^{${E.S2}}=${sg(E.S2 % 2 ? -1 : 1)}$ です。`]],
        set: { p, q },
      };
      return {
        q: [`For $p=${p}$ and $q=${q}$, $S_1=\\sum_{x}\\lfloor qx/p\\rfloor=${E.S1}$. What is $${L(q, p)}$?`, `$p=${p}$、$q=${q}$ では $S_1=\\sum_{x}\\lfloor qx/p\\rfloor=${E.S1}$ です。$${L(q, p)}$ はいくつですか。`],
        a: { type: 'choice', opts: pm, v: E.S1 % 2 ? 1 : 0, fixed: true },
        hint: ["Eisenstein's lemma: $(q/p)=(-1)^{S_1}$ for odd $q$.", 'アイゼンシュタインの補題：奇数 $q$ に対して $(q/p)=(-1)^{S_1}$ です。'],
        sol: [[`$S_1=${E.S1}$ is ${E.S1 % 2 ? 'odd' : 'even'}, so $${L(q, p)}=(-1)^{${E.S1}}=${sg(E.S1 % 2 ? -1 : 1)}$.`, `$S_1=${E.S1}$ は${E.S1 % 2 ? '奇数' : '偶数'}なので、$${L(q, p)}=(-1)^{${E.S1}}=${sg(E.S1 % 2 ? -1 : 1)}$ です。`], [`Check with Euler: $${q}^{${E.hp}}\\equiv${powmod(q, E.hp, p)}\\pmod{${p}}$.`, `オイラーの規準で確かめると $${q}^{${E.hp}}\\equiv${powmod(q, E.hp, p)}\\pmod{${p}}$ です。`]],
        set: { p, q },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.pick([2, 4, 6]);
        const ex = primes(3, 40).filter((n) => isPrime(n + k)).slice(0, 3).map((n) => `(${n},${n + k})`).join(', ');
        return {
          q: [`Let $p$ and $q=p+${k}$ both be prime (for example ${ex}). Write the number of lattice points in the rectangle $0<x<p/2$, $0<y<q/2$ as a formula in $p$.`, `$p$ と $q=p+${k}$ がどちらも素数であるとします（たとえば ${ex}）。長方形 $0<x<p/2$、$0<y<q/2$ の格子点の数を $p$ の式で表してください。`],
          a: { type: 'expr', v: `(p-1)*(p+${k - 1})/4`, vars: ['p'], dom: { p: [3, 40] }, lhs: ['$N(p) =$', '$N(p) =$'] },
          hint: ['The rectangle has $\\frac{p-1}2$ columns and $\\frac{q-1}2$ rows.', '長方形には $\\frac{p-1}2$ 列、$\\frac{q-1}2$ 行あります。'],
          sol: [[`There are $\\frac{p-1}2$ columns and $\\frac{q-1}2=\\frac{p+${k - 1}}2$ rows.`, `列は $\\frac{p-1}2$ 本、行は $\\frac{q-1}2=\\frac{p+${k - 1}}2$ 本です。`], [`So $N(p)=\\frac{(p-1)(p+${k - 1})}4$; for instance $p=${primes(3, 40).filter((n) => isPrime(n + k))[0]}$ gives $${(() => { const n = primes(3, 40).filter((m) => isPrime(m + k))[0]; return ((n - 1) * (n + k - 1)) / 4; })()}$. Its parity decides whether $${L('p', 'q')}$ and $${L('q', 'p')}$ agree.`, `したがって $N(p)=\\frac{(p-1)(p+${k - 1})}4$ です。たとえば $p=${primes(3, 40).filter((n) => isPrime(n + k))[0]}$ では $${(() => { const n = primes(3, 40).filter((m) => isPrime(m + k))[0]; return ((n - 1) * (n + k - 1)) / 4; })()}$ です。その偶奇が $${L('p', 'q')}$ と $${L('q', 'p')}$ が一致するかどうかを決めます。`]],
        };
      }
      if (form === 1) {
        const [p, q] = pair(r, 11, 31, 11, 31), E = eis(p, q);
        return {
          q: [`For $p=${p}$ and $q=${q}$, find $S_1$ (points below the diagonal) and $S_2$ (points above), and from them both Legendre symbols.`, `$p=${p}$、$q=${q}$ について、$S_1$（対角線の下の点の数）と $S_2$（上の点の数）を求め、そこから二つのルジャンドル記号を求めてください。`],
          a: { type: 'tuple', v: [E.S1, E.S2], labels: ['$S_1$', '$S_2$'] },
          hint: ['Compute one sum by columns; the other is the rectangle count minus it.', '一方の和を列ごとに計算し、もう一方は長方形の点の総数から引きます。'],
          sol: [[`Column counts $\\lfloor ${q}x/${p}\\rfloor$: $${E.col.join(', ')}$, so $S_1=${E.S1}$.`, `列ごとの個数 $\\lfloor ${q}x/${p}\\rfloor$ は $${E.col.join(', ')}$ なので $S_1=${E.S1}$ です。`], [`The rectangle holds $${E.hp}\\cdot${E.hq}=${E.hp * E.hq}$ points, so $S_2=${E.S2}$ (row by row: $${E.row.join(', ')}$).`, `長方形には $${E.hp}\\cdot${E.hq}=${E.hp * E.hq}$ 個の点があるので $S_2=${E.S2}$ です（行ごとには $${E.row.join(', ')}$）。`], [`Hence $${L(q, p)}=${sg(E.S1 % 2 ? -1 : 1)}$ and $${L(p, q)}=${sg(E.S2 % 2 ? -1 : 1)}$, ${(E.hp * E.hq) % 2 ? 'opposite, since both primes are $3\\bmod 4$' : 'equal, since one of the primes is $1\\bmod 4$'}.`, `よって $${L(q, p)}=${sg(E.S1 % 2 ? -1 : 1)}$、$${L(p, q)}=${sg(E.S2 % 2 ? -1 : 1)}$ で、${(E.hp * E.hq) % 2 ? '両方の素数が $4$ を法として $3$ なので逆になります' : '一方の素数が $4$ を法として $1$ なので一致します'}。`]],
          set: { p, q },
        };
      }
      const p = r.pick(primes(5, 31));
      return {
        q: [`If we took $q=p=${p}$, how many lattice points of the rectangle $0<x,y<${p}/2$ would lie on the diagonal, spoiling the count?`, `もし $q=p=${p}$ とすると、長方形 $0<x,y<${p}/2$ の格子点のうち、対角線上に乗って数え上げを損なうものはいくつありますか。`],
        a: { type: 'int', v: (p - 1) / 2 },
        hint: ['With $p=q$ the diagonal is $y=x$.', '$p=q$ なら対角線は $y=x$ です。'],
        sol: [[`The diagonal is $y=x$, which passes through $(1,1),\\dots,(${(p - 1) / 2},${(p - 1) / 2})$.`, `対角線は $y=x$ で、$(1,1),\\dots,(${(p - 1) / 2},${(p - 1) / 2})$ を通ります。`], [`That is $${(p - 1) / 2}$ points. For $p\\neq q$ a point on $y=\\tfrac qp x$ with $0<x<p$ would need $p\\mid x$, so there are none, and the two triangles split the rectangle exactly.`, `つまり $${(p - 1) / 2}$ 個です。$p\\neq q$ なら、$0<x<p$ で $y=\\tfrac qp x$ 上にある点には $p\\mid x$ が必要なので、そのような点はなく、二つの三角形が長方形をちょうど分けます。`]],
        set: { p, q: p },
      };
    },
  ];

  /* ---------------- qr-zagier-windmill ---------------- */
  const CASEN = [['$x<y-z$', '$x<y-z$'], ['$y-z<x<2y$', '$y-z<x<2y$'], ['$x>2y$', '$x>2y$']];
  const RULE = ['(x+2z,\\ z,\\ y-x-z)', '(2y-x,\\ y,\\ x-y+z)', '(x-2y,\\ x-y+z,\\ y)'];
  const setP = (p, end = false) => (P41.includes(p) ? { set: end ? { p, step: path(p).length - 1 } : { p } } : {});
  const zagSol = (v, w) => { const c = zagCase(v); return [`For $${T3(v)}$: $y-z=${v[1] - v[2]}$ and $2y=${2 * v[1]}$, so the case is ${CASEN[c][0]} and the rule is $${RULE[c]}$, giving $${T3(w)}$.`, `$${T3(v)}$ では $y-z=${v[1] - v[2]}$、$2y=${2 * v[1]}$ なので、場合は ${CASEN[c][1]} で、規則 $${RULE[c]}$ により $${T3(w)}$ になります。`]; };
  Q['qr-zagier-windmill'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const p = r.pick(primes(5, 199)), yes = p % 4 === 1, ab = twoSq(p);
        return {
          q: [`Is the prime $${p}$ a sum of two squares of integers?`, `素数 $${p}$ は二つの整数の平方の和ですか。`],
          a: { type: 'choice', opts: yn, v: yes ? 0 : 1, fixed: true },
          hint: ['Look at $p$ modulo 4 and at the squares modulo 4.', '$p$ を 4 で割った余りと、平方数を 4 で割った余りを見ます。'],
          sol: yes
            ? [[`$${p}\\equiv1\\pmod 4$, and by Fermat's theorem every such prime is a sum of two squares.`, `$${p}\\equiv1\\pmod 4$ で、フェルマーの定理によりそのような素数はすべて二つの平方の和です。`], [`Here $${p}=${ab[0]}^2+${ab[1]}^2$, which the path in the figure finds as the triple $(${ab[0]},${ab[1] / 2},${ab[1] / 2})$.`, `ここでは $${p}=${ab[0]}^2+${ab[1]}^2$ で、図の道はこれを三つ組 $(${ab[0]},${ab[1] / 2},${ab[1] / 2})$ として見つけます。`]]
            : [[`Squares are $0$ or $1$ modulo 4, so a sum of two squares is $0$, $1$ or $2$ modulo 4.`, `平方数は 4 を法として $0$ か $1$ なので、二つの平方の和は 4 を法として $0$、$1$、$2$ のどれかです。`], [`But $${p}\\equiv3\\pmod 4$, so it is not a sum of two squares, and the set $\\{x^2+4yz=${p}\\}$ is empty.`, `しかし $${p}\\equiv3\\pmod 4$ なので二つの平方の和ではなく、集合 $\\{x^2+4yz=${p}\\}$ は空です。`]],
          ...(yes ? setP(p, true) : {}),
        };
      }
      if (form === 1) {
        if (r.chance(0.5)) return {
          q: ['For a prime $p\\equiv1\\pmod 4$, the fixed point of Zagier\'s map is $(1,1,z)$. Write $z$ as a formula in $p$.', '素数 $p\\equiv1\\pmod 4$ に対して、ザギエの写像の固定点は $(1,1,z)$ です。$z$ を $p$ の式で表してください。'],
          a: { type: 'expr', v: '(p-1)/4', vars: ['p'], dom: { p: [5, 200] }, lhs: ['$z(p) =$', '$z(p) =$'] },
          hint: ['The point lies on $x^2+4yz=p$ with $x=y=1$.', 'この点は $x=y=1$ で $x^2+4yz=p$ の上にあります。'],
          sol: [['With $x=y=1$ the equation reads $1+4z=p$.', '$x=y=1$ なら方程式は $1+4z=p$ です。'], ['So $z=(p-1)/4$, an integer exactly because $p\\equiv1\\pmod 4$; the middle case of the map sends $(1,1,z)$ to $(2-1,\\,1,\\,1-1+z)$, itself.', 'したがって $z=(p-1)/4$ で、$p\\equiv1\\pmod 4$ だからこそ整数です。写像の中央の場合は $(1,1,z)$ を $(2-1,\\,1,\\,1-1+z)$、つまり自分自身に送ります。']],
        };
        const p = r.pick(P41);
        return {
          q: [`What is the fixed point $(1,1,z)$ of Zagier's map for $p=${p}$? Give $z$.`, `$p=${p}$ に対するザギエの写像の固定点 $(1,1,z)$ の $z$ を求めてください。`],
          a: { type: 'int', v: (p - 1) / 4 },
          hint: ['Put $x=y=1$ into $x^2+4yz=p$.', '$x^2+4yz=p$ に $x=y=1$ を代入します。'],
          sol: [[`$1+4z=${p}$ gives $z=${(p - 1) / 4}$.`, `$1+4z=${p}$ より $z=${(p - 1) / 4}$ です。`], [`Since $x=1$ lies between $y-z=${1 - (p - 1) / 4}$ and $2y=2$, the middle rule applies and returns $(1,1,${(p - 1) / 4})$ unchanged.`, `$x=1$ は $y-z=${1 - (p - 1) / 4}$ と $2y=2$ の間にあるので中央の規則が適用され、$(1,1,${(p - 1) / 4})$ はそのまま戻ります。`]],
          set: { p, step: 0 },
        };
      }
      const p = r.pick(P41.filter((n) => n > 5)), v = r.pick(triples(p));
      return {
        q: [`A windmill has a central $${v[0]}\\times${v[0]}$ square and four $${v[1]}\\times${v[2]}$ rectangles. How many unit cells does it have?`, `ある風車は、中央の $${v[0]}\\times${v[0]}$ の正方形と $${v[1]}\\times${v[2]}$ の長方形 4 枚からなります。単位セルはいくつありますか。`],
        a: { type: 'int', v: v[0] * v[0] + 4 * v[1] * v[2] },
        hint: ['Square plus four rectangles.', '正方形と長方形 4 枚の和です。'],
        sol: [[`$${v[0]}^2+4\\cdot${v[1]}\\cdot${v[2]}=${v[0] * v[0]}+${4 * v[1] * v[2]}=${p}$.`, `$${v[0]}^2+4\\cdot${v[1]}\\cdot${v[2]}=${v[0] * v[0]}+${4 * v[1] * v[2]}=${p}$ です。`], [`So $${T3(v)}$ is one of the points of $S(${p})=\\{x^2+4yz=${p}\\}$ drawn on the surface.`, `したがって $${T3(v)}$ は曲面上に描いた $S(${p})=\\{x^2+4yz=${p}\\}$ の点の一つです。`]],
        set: { p },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const p = r.pick(P41.filter((n) => n > 5 && n <= 113)), v = r.pick(triples(p).filter((t) => !(t[0] === 1 && t[1] === 1))), w = zag(v);
        return {
          q: [`Apply Zagier's map to $${T3(v)}\\in S(${p})$.`, `$${T3(v)}\\in S(${p})$ にザギエの写像を施してください。`],
          a: { type: 'tuple', v: w, labels: ['$x$', '$y$', '$z$'] },
          hint: ['Decide first which of $x<y-z$, $y-z<x<2y$, $x>2y$ holds.', 'まず $x<y-z$、$y-z<x<2y$、$x>2y$ のどれが成り立つかを決めます。'],
          sol: [zagSol(v, w), [`Check: $${w[0]}^2+4\\cdot${w[1]}\\cdot${w[2]}=${w[0] * w[0] + 4 * w[1] * w[2]}$, so the image is again in $S(${p})$, and applying the map once more returns $${T3(v)}$.`, `確かめると $${w[0]}^2+4\\cdot${w[1]}\\cdot${w[2]}=${w[0] * w[0] + 4 * w[1] * w[2]}$ で、像はまた $S(${p})$ に入り、もう一度写像を施すと $${T3(v)}$ に戻ります。`]],
          set: { p },
        };
      }
      if (form === 1) {
        const p = r.pick([13, 17, 29, 37, 41, 53, 61]), S = triples(p), byX = {};
        for (const t of S) (byX[t[0]] ||= []).push(t);
        const lines = Object.keys(byX).map((x) => `x=${x}:\\ yz=${(p - x * x) / 4}`).join(',\\ ');
        return {
          q: [`How many triples of positive integers $(x,y,z)$ satisfy $x^2+4yz=${p}$?`, `$x^2+4yz=${p}$ を満たす正の整数の三つ組 $(x,y,z)$ はいくつありますか。`],
          a: { type: 'int', v: S.length },
          hint: ['$x$ must be odd with $x^2<p$; for each such $x$ count the factorizations of $(p-x^2)/4$ as $yz$.', '$x$ は $x^2<p$ を満たす奇数です。そのような各 $x$ について、$(p-x^2)/4$ を $yz$ と分解する方法を数えます。'],
          sol: [[`The possible values are $${lines}$.`, `可能な値は $${lines}$ です。`], [`Counting ordered factorizations gives $|S(${p})|=${S.length}$, an odd number, as it must be: Zagier's map pairs off all points but one.`, `順序つきの分解を数えると $|S(${p})|=${S.length}$ で、奇数です。ザギエの写像が 1 点を除くすべての点を組にするので、そうでなければなりません。`]],
          set: { p },
        };
      }
      const p = r.pick(P41), ab = twoSq(p);
      return {
        q: [`Write $${p}=a^2+b^2$ with $a$ odd and $b$ even.`, `$${p}=a^2+b^2$ を $a$ 奇数、$b$ 偶数で表してください。`],
        a: { type: 'tuple', v: ab, labels: ['$a$', '$b$'] },
        hint: ['Try odd $a$ and check whether $p-a^2$ is a perfect square, or follow the path in the figure to its end $(x,y,y)$.', '奇数 $a$ を試して $p-a^2$ が平方数かどうか調べるか、図の道を終点 $(x,y,y)$ までたどります。'],
        sol: [[`The path ends at $(${ab[0]},${ab[1] / 2},${ab[1] / 2})$, a fixed point of the swap, so $${p}=${ab[0]}^2+4\\cdot${ab[1] / 2}^2$.`, `道は入れ替えの固定点 $(${ab[0]},${ab[1] / 2},${ab[1] / 2})$ で終わるので、$${p}=${ab[0]}^2+4\\cdot${ab[1] / 2}^2$ です。`], [`That is $${p}=${ab[0]}^2+${ab[1]}^2=${ab[0] * ab[0]}+${ab[1] * ab[1]}$, and this representation is unique up to order and signs.`, `つまり $${p}=${ab[0]}^2+${ab[1]}^2=${ab[0] * ab[0]}+${ab[1] * ab[1]}$ で、この表し方は順序と符号を除いて一意です。`]],
        ...setP(p, true),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const p = r.pick([13, 17, 29, 37, 41, 53]), P = path(p), N = P.length - 1;
        return {
          q: [`Start at $(1,1,${(p - 1) / 4})\\in S(${p})$ and apply the swap $(x,y,z)\\mapsto(x,z,y)$, then Zagier's map, alternately, until you reach a point with $y=z$. How many moves does it take?`, `$(1,1,${(p - 1) / 4})\\in S(${p})$ から出発し、入れ替え $(x,y,z)\\mapsto(x,z,y)$ とザギエの写像を交互に施して、$y=z$ の点に着くまで続けます。何回の操作が必要ですか。`],
          a: { type: 'int', v: N },
          hint: ['Write the triples down one after another; each Zagier step needs its case.', '三つ組を順に書いていきます。ザギエの写像のたびに場合を判定します。'],
          sol: [[`The path is $${P.map(T3).join('\\to ')}$.`, `道は $${P.map(T3).join('\\to ')}$ です。`], [`That is $${N}$ moves, ending at $${T3(P[N])}$, so $${p}=${P[N][0]}^2+${2 * P[N][1]}^2$.`, `つまり $${N}$ 回の操作で $${T3(P[N])}$ に着き、$${p}=${P[N][0]}^2+${2 * P[N][1]}^2$ です。`]],
          set: { p, step: N },
        };
      }
      if (form === 1) {
        const p = r.pick(primes(5, 199)), n = p % 4 === 1 ? 8 : 0, ab = twoSq(p);
        return {
          q: [`How many pairs of integers $(a,b)$, signs and order counted, satisfy $a^2+b^2=${p}$?`, `$a^2+b^2=${p}$ を満たす整数の組 $(a,b)$ は、符号と順序を区別して何組ありますか。`],
          a: { type: 'int', v: n },
          hint: ['If $p=a^2+b^2$ has one solution, the others come from signs and swapping.', '$p=a^2+b^2$ に解が一つあれば、他の解は符号と入れ替えから得られます。'],
          sol: n
            ? [[`$${p}\\equiv1\\pmod 4$ and $${p}=${ab[0]}^2+${ab[1]}^2$ with $${ab[0]}\\neq${ab[1]}$, both nonzero.`, `$${p}\\equiv1\\pmod 4$ で、$${p}=${ab[0]}^2+${ab[1]}^2$、$${ab[0]}\\neq${ab[1]}$ でどちらも 0 ではありません。`], ['Four sign choices times two orders give $8$ lattice points on the circle, and the representation of a prime is unique, so there are no more.', '符号の選び方 4 通りと順序 2 通りで、円の上に $8$ 個の格子点があります。素数の表し方は一意なので、それ以外はありません。']]
            : [[`$${p}\\equiv3\\pmod 4$, while $a^2+b^2$ is $0$, $1$ or $2$ modulo 4.`, `$${p}\\equiv3\\pmod 4$ ですが、$a^2+b^2$ は 4 を法として $0$、$1$、$2$ のどれかです。`], ['So there are no solutions: the circle $a^2+b^2=p$ passes through no lattice point.', 'したがって解はなく、円 $a^2+b^2=p$ はどの格子点も通りません。']],
          ...(n ? setP(p, true) : {}),
        };
      }
      const p = r.pick(P41.filter((n) => n > 5 && n <= 113)), w = r.pick(triples(p).filter((t) => !(t[0] === 1 && t[1] === 1))), v = zag(w);
      return {
        q: [`Find the triple $v\\in S(${p})$ whose image under Zagier's map is $${T3(w)}$.`, `ザギエの写像による像が $${T3(w)}$ になる三つ組 $v\\in S(${p})$ を求めてください。`],
        a: { type: 'tuple', v, labels: ['$x$', '$y$', '$z$'] },
        hint: ['Zagier\'s map is an involution: it is its own inverse.', 'ザギエの写像は対合、つまり自分自身の逆写像です。'],
        sol: [['Because the map is an involution, $v$ is the image of $' + T3(w) + '$ itself.', '写像は対合なので、$v$ は $' + T3(w) + '$ 自身の像です。'], zagSol(w, v), [`Indeed applying the map to $${T3(v)}$ gives back $${T3(w)}$.`, `実際、$${T3(v)}$ に写像を施すと $${T3(w)}$ に戻ります。`]],
        set: { p },
      };
    },
  ];
})();
