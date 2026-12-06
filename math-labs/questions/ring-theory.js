'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { terms } = P.util;
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a; };
  const mod = (a, m) => ((a % m) + m) % m;
  const isPrime = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  const primeFactors = (n) => { const out = []; for (let p = 2; p * p <= n; p++) if (n % p === 0) { let e = 0; while (n % p === 0) { n /= p; e++; } out.push([p, e]); } if (n > 1) out.push([n, 1]); return out; };
  const phi = (n) => primeFactors(n).reduce((a, [p, e]) => a * (p - 1) * p ** (e - 1), 1);
  const lcm = (a, b) => (a / gcd(a, b)) * b;
  const crt = (r, m, s, n) => { for (let k = 0; k < lcm(m, n); k++) if (k % m === mod(r, m) && k % n === mod(s, n)) return k; return null; };
  const inv = (a, N) => { for (let x = 1; x < N; x++) if ((a * x) % N === 1) return x; return null; };
  const coef = (x, y, u) => { if (!y) return String(x); const im = (Math.abs(y) === 1 ? '' : Math.abs(y)) + u; if (!x) return (y < 0 ? '-' : '') + im; return x + (y < 0 ? ' - ' : ' + ') + im; };
  const gT = (x, y) => coef(x, y, 'i');
  const qT = (x, y) => coef(x, y, '\\sqrt{-5}');
  const par = (s) => (/[+-]/.test(s.slice(1)) || s.startsWith('-') ? `(${s})` : s);
  const gmul = (z, w) => [z[0] * w[0] - z[1] * w[1], z[0] * w[1] + z[1] * w[0]];
  const qmul = (z, w) => [z[0] * w[0] - 5 * z[1] * w[1], z[0] * w[1] + z[1] * w[0]];
  const gmodr = (z, w) => { const n = w[0] * w[0] + w[1] * w[1], re = z[0] * w[0] + z[1] * w[1], im = z[1] * w[0] - z[0] * w[1], q = [Math.round(re / n), Math.round(im / n)], p = gmul(q, w); return [z[0] - p[0], z[1] - p[1]]; };
  const inR = (x, lo, hi) => x >= lo && x <= hi;

  /* ---------------- ring-gaussian ---------------- */
  Q['ring-gaussian'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 2) {
        const z = [r.nz(-4, 4), r.nz(-4, 4)], w = [r.nz(-3, 3), r.int(-3, 3)], p = gmul(z, w);
        return {
          q: [`Multiply in $\\mathbb Z[i]$: what is $(${gT(...z)})(${gT(...w)})$? Give the real and imaginary parts.`, `$\\mathbb Z[i]$ で積 $(${gT(...z)})(${gT(...w)})$ を計算し、実部と虚部を答えてください。`],
          a: { type: 'tuple', v: p, labels: ['$\\operatorname{Re}$', '$\\operatorname{Im}$'] },
          hint: ['Expand and use $i^2 = -1$.', '展開して $i^2 = -1$ を使います。'],
          sol: [[`$(a+bi)(c+di) = (ac - bd) + (ad + bc)i$ with $a = ${z[0]}$, $b = ${z[1]}$, $c = ${w[0]}$, $d = ${w[1]}$.`, `$(a+bi)(c+di) = (ac - bd) + (ad + bc)i$ に $a = ${z[0]}$、$b = ${z[1]}$、$c = ${w[0]}$、$d = ${w[1]}$ を代入します。`],
            [`The product is $${gT(...p)}$; its norm $${p[0] * p[0] + p[1] * p[1]}$ is the product of the norms $${z[0] ** 2 + z[1] ** 2}\\cdot${w[0] ** 2 + w[1] ** 2}$, as it must be.`, `積は $${gT(...p)}$ です。そのノルム $${p[0] * p[0] + p[1] * p[1]}$ は、ノルムの積 $${z[0] ** 2 + z[1] ** 2}\\cdot${w[0] ** 2 + w[1] ** 2}$ に等しく、確かに乗法的です。`]],
        };
      }
      const a = r.nz(-4, 4), b = r.int(-4, 4), N = a * a + b * b;
      if (form === 0) return {
        q: [`What is the norm $N(\\alpha) = \\alpha\\bar\\alpha$ of the Gaussian integer $\\alpha = ${gT(a, b)}$?`, `ガウス整数 $\\alpha = ${gT(a, b)}$ のノルム $N(\\alpha) = \\alpha\\bar\\alpha$ はいくらですか。`],
        a: { type: 'int', v: N },
        hint: ['$N(a + bi) = (a + bi)(a - bi) = a^2 + b^2$.', '$N(a + bi) = (a + bi)(a - bi) = a^2 + b^2$ です。'],
        sol: [[`$N(${gT(a, b)}) = ${par(String(a))}^2 + ${par(String(b))}^2 = ${a * a} + ${b * b} = ${N}$.`, `$N(${gT(a, b)}) = ${par(String(a))}^2 + ${par(String(b))}^2 = ${a * a} + ${b * b} = ${N}$ です。`],
          ['It is the squared distance from the origin, and the area of the square spanned by $\\alpha$ and $i\\alpha$.', 'これは原点からの距離の 2 乗で、$\\alpha$ と $i\\alpha$ が張る正方形の面積でもあります。']],
        set: { a, b },
      };
      return {
        q: [`How many residue classes does $\\mathbb Z[i]$ have modulo $\\alpha = ${gT(a, b)}$? That is, what is the index $[\\mathbb Z[i] : (\\alpha)]$?`, `$\\mathbb Z[i]$ には $\\alpha = ${gT(a, b)}$ を法とする剰余類がいくつありますか。つまり指数 $[\\mathbb Z[i] : (\\alpha)]$ はいくらですか。`],
        a: { type: 'int', v: N },
        hint: ['The ideal $(\\alpha)$ is a square lattice with sides $\\alpha$ and $i\\alpha$. Compare areas.', 'イデアル $(\\alpha)$ は 2 辺が $\\alpha$ と $i\\alpha$ の正方格子です。面積を比べます。'],
        sol: [[`$(\\alpha)$ is spanned by $\\alpha = (${a}, ${b})$ and $i\\alpha = (${-b}, ${a})$; the square they span has area $${a}^2 + ${par(String(b))}^2 = ${N}$.`, `$(\\alpha)$ は $\\alpha = (${a}, ${b})$ と $i\\alpha = (${-b}, ${a})$ で張られ、その正方形の面積は $${a}^2 + ${par(String(b))}^2 = ${N}$ です。`],
          [`A cell of $\\mathbb Z[i]$ has area $1$, so the index is $${N} = N(\\alpha)$: the gold square holds ${N} orange points.`, `$\\mathbb Z[i]$ の基本領域の面積は $1$ なので、指数は $${N} = N(\\alpha)$ です。金色の正方形の中にはオレンジの点が ${N} 個あります。`]],
        set: { a, b },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const p = r.pick([2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53]), ans = p === 2 ? 2 : p % 4 === 1 ? 0 : 1;
        return {
          q: [`What happens to the rational prime $${p}$ in $\\mathbb Z[i]$?`, `有理素数 $${p}$ は $\\mathbb Z[i]$ でどうなりますか。`],
          a: { type: 'choice', opts: [['It splits into two non-associate Gaussian primes', '同伴でない二つのガウス素数に分解する'], ['It stays prime (inert)', '素数のまま（惰性）'], ['It ramifies: a unit times the square of one Gaussian prime', '分岐する：単元と一つのガウス素数の 2 乗の積になる']], v: ans, fixed: true },
          hint: ['Look at $p \\bmod 4$, and remember $p = (x + yi)(x - yi)$ exactly when $p = x^2 + y^2$.', '$p \\bmod 4$ を見ます。$p = (x + yi)(x - yi)$ となるのは、ちょうど $p = x^2 + y^2$ のときです。'],
          sol: ans === 2 ? [['$2 = (1 + i)(1 - i)$ and $1 - i = -i(1 + i)$, so $2 = -i(1 + i)^2$.', '$2 = (1 + i)(1 - i)$ で、$1 - i = -i(1 + i)$ なので、$2 = -i(1 + i)^2$ です。'], ['One prime appearing twice: $2$ ramifies, the only rational prime that does in $\\mathbb Z[i]$.', '一つの素数が 2 回現れるので、$2$ は分岐します。$\\mathbb Z[i]$ で分岐する有理素数は $2$ だけです。']]
            : ans === 0 ? [[`$${p} \\equiv 1 \\pmod 4$, and by Fermat's two-square theorem $${p} = x^2 + y^2$ for some integers.`, `$${p} \\equiv 1 \\pmod 4$ なので、フェルマーの二平方定理により、ある整数で $${p} = x^2 + y^2$ と書けます。`], ['Then $p = (x + yi)(x - yi)$, two Gaussian primes of norm $p$ that are not associates: $p$ splits.', 'すると $p = (x + yi)(x - yi)$ となり、ノルム $p$ の同伴でない二つのガウス素数に分かれます。$p$ は分解します。']]
              : [[`$${p} \\equiv 3 \\pmod 4$, while every square is $0$ or $1 \\bmod 4$, so $${p} \\ne x^2 + y^2$.`, `$${p} \\equiv 3 \\pmod 4$ ですが、平方数は 4 で割ると $0$ か $1$ 余るので、$${p} \\ne x^2 + y^2$ です。`], ['A proper factor of $p$ would have norm $p$, which is impossible, so $p$ stays prime and $\\mathbb Z[i]/(p)$ is a field with $p^2$ elements.', '$p$ の真の因子のノルムは $p$ になるはずですが、それは不可能なので $p$ は素数のままで、$\\mathbb Z[i]/(p)$ は元が $p^2$ 個の体です。']],
          set: ans === 2 ? { a: 1, b: 1 } : ans === 1 && p <= 3 ? { a: p, b: 0 } : undefined,
        };
      }
      if (form === 1) {
        const p = r.pick([5, 13, 17, 29, 37, 41, 53, 61, 73, 89, 97]); let x = 0, y = 0;
        for (let t = 1; 2 * t * t < p; t++) { const u = Math.round(Math.sqrt(p - t * t)); if (u * u + t * t === p) { x = u; y = t; } }
        return {
          q: [`The prime $${p}$ splits in $\\mathbb Z[i]$ as $(x + yi)(x - yi)$ with $x > y > 0$. Find $x$ and $y$.`, `素数 $${p}$ は $\\mathbb Z[i]$ で $x > y > 0$ として $(x + yi)(x - yi)$ と分解します。$x$ と $y$ を求めてください。`],
          a: { type: 'tuple', v: [x, y], labels: ['$x$', '$y$'] },
          hint: ['You need $x^2 + y^2 = p$. Try the squares below $p$.', '$x^2 + y^2 = p$ が必要です。$p$ より小さい平方数を試します。'],
          sol: [[`$(x + yi)(x - yi) = x^2 + y^2$, so we need $x^2 + y^2 = ${p}$.`, `$(x + yi)(x - yi) = x^2 + y^2$ なので、$x^2 + y^2 = ${p}$ が必要です。`],
            [`$${x}^2 + ${y}^2 = ${x * x} + ${y * y} = ${p}$, so $${p} = (${x} + ${y === 1 ? '' : y}i)(${x} - ${y === 1 ? '' : y}i)$, two Gaussian primes of norm ${p}.`, `$${x}^2 + ${y}^2 = ${x * x} + ${y * y} = ${p}$ なので、$${p} = (${x} + ${y === 1 ? '' : y}i)(${x} - ${y === 1 ? '' : y}i)$ で、ノルム ${p} のガウス素数二つに分かれます。`]],
          set: x <= 4 ? { a: x, b: y } : undefined,
        };
      }
      const be = [r.nz(-2, 2), r.nz(-2, 2)], ga = [r.nz(-3, 3), r.int(-3, 3)], al = gmul(be, ga), nb = be[0] ** 2 + be[1] ** 2;
      const num = gmul(al, [be[0], -be[1]]);
      return {
        q: [`Divide in $\\mathbb Z[i]$: $\\beta = ${gT(...be)}$ divides $\\alpha = ${gT(...al)}$. Find $\\alpha / \\beta$.`, `$\\mathbb Z[i]$ で割り算をします。$\\beta = ${gT(...be)}$ は $\\alpha = ${gT(...al)}$ を割り切ります。$\\alpha / \\beta$ を求めてください。`],
        a: { type: 'tuple', v: ga, labels: ['$\\operatorname{Re}$', '$\\operatorname{Im}$'] },
        hint: ['Multiply numerator and denominator by $\\bar\\beta$.', '分子と分母に $\\bar\\beta$ を掛けます。'],
        sol: [[`$\\dfrac{\\alpha}{\\beta} = \\dfrac{\\alpha\\bar\\beta}{N(\\beta)}$ with $\\alpha\\bar\\beta = (${gT(...al)})(${gT(be[0], -be[1])}) = ${gT(...num)}$ and $N(\\beta) = ${nb}$.`, `$\\dfrac{\\alpha}{\\beta} = \\dfrac{\\alpha\\bar\\beta}{N(\\beta)}$ で、$\\alpha\\bar\\beta = (${gT(...al)})(${gT(be[0], -be[1])}) = ${gT(...num)}$、$N(\\beta) = ${nb}$ です。`],
          [`Both parts are divisible by ${nb}, so $\\alpha/\\beta = ${gT(...ga)}$ lies in $\\mathbb Z[i]$: $\\alpha$ is in the ideal $(\\beta)$, one of its blue points.`, `どちらの成分も ${nb} で割り切れるので、$\\alpha/\\beta = ${gT(...ga)}$ は $\\mathbb Z[i]$ に入ります。$\\alpha$ はイデアル $(\\beta)$ の青い点の一つです。`]],
        set: { a: be[0], b: be[1] },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const N = r.pick([5, 9, 10, 13, 15, 18, 20, 21, 25, 45, 50, 65, 85, 100, 125, 130]); let cnt = 0, d1 = 0, d3 = 0;
        for (let x = -12; x <= 12; x++) for (let y = -12; y <= 12; y++) if (x * x + y * y === N) cnt++;
        const divs = []; for (let d = 1; d <= N; d++) if (N % d === 0) { divs.push(d); if (d % 4 === 1) d1++; if (d % 4 === 3) d3++; }
        return {
          q: [`How many Gaussian integers have norm exactly $${N}$?`, `ノルムがちょうど $${N}$ のガウス整数はいくつありますか。`],
          a: { type: 'int', v: cnt },
          hint: ['Count the divisors of $N$ that are $1 \\bmod 4$ and those that are $3 \\bmod 4$: the number is $4(d_1 - d_3)$.', '$N$ の約数のうち 4 で割って 1 余るものと 3 余るものを数えます。個数は $4(d_1 - d_3)$ です。'],
          sol: [[`The divisors of ${N} are $${divs.join(', ')}$: $d_1 = ${d1}$ of them are $1 \\bmod 4$ and $d_3 = ${d3}$ are $3 \\bmod 4$.`, `${N} の約数は $${divs.join(', ')}$ で、4 で割って 1 余るものが $d_1 = ${d1}$ 個、3 余るものが $d_3 = ${d3}$ 個です。`],
            [`By unique factorisation in $\\mathbb Z[i]$ the count is $4(d_1 - d_3) = 4(${d1} - ${d3}) = ${cnt}$, the factor 4 being the four units.`, `$\\mathbb Z[i]$ での一意分解から、個数は $4(d_1 - d_3) = 4(${d1} - ${d3}) = ${cnt}$ です。4 は四つの単元から来ます。`],
            [cnt ? `${cnt} lattice points lie on the circle of radius $\\sqrt{${N}}$.` : `No lattice point lies on the circle of radius $\\sqrt{${N}}$: a prime $3 \\bmod 4$ divides ${N} to an odd power.`, cnt ? `半径 $\\sqrt{${N}}$ の円の上に格子点が ${cnt} 個あります。` : `半径 $\\sqrt{${N}}$ の円の上には格子点がありません。4 で割って 3 余る素数が ${N} を奇数乗で割るからです。`]],
        };
      }
      if (form === 1) {
        let de, g1, g2;
        do { de = [r.nz(-2, 2), r.int(-2, 2)]; g1 = [r.nz(-3, 3), r.int(-3, 3)]; g2 = [r.int(-3, 3), r.nz(-3, 3)]; } while (g1[0] * g2[1] === g1[1] * g2[0]);
        const al = gmul(de, g1), be = gmul(de, g2);
        let x = al, y = be; const chain = [];
        while (y[0] || y[1]) { const rem = gmodr(x, y); chain.push(rem); x = y; y = rem; }
        const Ng = x[0] ** 2 + x[1] ** 2;
        return {
          q: [`$\\mathbb Z[i]$ is a principal ideal domain, so $(\\alpha, \\beta) = (\\delta)$ for a single $\\delta$. For $\\alpha = ${gT(...al)}$ and $\\beta = ${gT(...be)}$, what is $N(\\delta)$?`, `$\\mathbb Z[i]$ は単項イデアル整域なので、ある一つの $\\delta$ で $(\\alpha, \\beta) = (\\delta)$ となります。$\\alpha = ${gT(...al)}$、$\\beta = ${gT(...be)}$ のとき、$N(\\delta)$ はいくらですか。`],
          a: { type: 'int', v: Ng },
          hint: ['Run Euclid\'s algorithm: divide, round the quotient to the nearest Gaussian integer, keep the remainder.', 'ユークリッドの互除法を使います。割って商を最も近いガウス整数に丸め、余りを残します。'],
          sol: [[`Euclid's algorithm works because every remainder has smaller norm: the remainders are $${chain.map((q) => gT(...q)).join(',\\ ')}$.`, `余りのノルムが必ず小さくなるので、ユークリッドの互除法が使えます。余りは順に $${chain.map((q) => gT(...q)).join(',\\ ')}$ です。`],
            [`The last non-zero remainder is $\\delta = ${gT(...x)}$, a greatest common divisor, and $N(\\delta) = ${Ng}$.`, `最後の 0 でない余りが最大公約元 $\\delta = ${gT(...x)}$ で、$N(\\delta) = ${Ng}$ です。`],
            [`So $(\\alpha, \\beta) = (${gT(...x)})$, an ideal of index ${Ng}; it does not matter which associate of $\\delta$ you take.`, `したがって $(\\alpha, \\beta) = (${gT(...x)})$ で、指数 ${Ng} のイデアルです。$\\delta$ をどの同伴元にとっても同じです。`]],
        };
      }
      const c = r.nz(-3, 3), d = r.nz(-3, 3), n2 = c * c + d * d;
      return {
        q: [`Let $\\beta = ${gT(c, d)}$. For $\\alpha = x + yi$ with real $x, y$, write $N(\\alpha\\beta)$ as an expression in $x$ and $y$.`, `$\\beta = ${gT(c, d)}$ とします。実数 $x, y$ について $\\alpha = x + yi$ のとき、$N(\\alpha\\beta)$ を $x$ と $y$ の式で表してください。`],
        a: { type: 'expr', v: `${n2}*(x^2+y^2)`, vars: ['x', 'y'], dom: { x: [-2, 2], y: [-2, 2] }, lhs: ['$N(\\alpha\\beta) =$', '$N(\\alpha\\beta) =$'] },
        hint: ['The norm is multiplicative.', 'ノルムは乗法的です。'],
        sol: [[`$N(\\alpha\\beta) = N(\\alpha)N(\\beta)$, because $\\alpha\\beta\\,\\overline{\\alpha\\beta} = \\alpha\\bar\\alpha\\,\\beta\\bar\\beta$.`, `$\\alpha\\beta\\,\\overline{\\alpha\\beta} = \\alpha\\bar\\alpha\\,\\beta\\bar\\beta$ なので、$N(\\alpha\\beta) = N(\\alpha)N(\\beta)$ です。`],
          [`$N(\\beta) = ${c * c} + ${d * d} = ${n2}$ and $N(\\alpha) = x^2 + y^2$, so $N(\\alpha\\beta) = ${n2}(x^2 + y^2)$.`, `$N(\\beta) = ${c * c} + ${d * d} = ${n2}$、$N(\\alpha) = x^2 + y^2$ なので、$N(\\alpha\\beta) = ${n2}(x^2 + y^2)$ です。`],
          [`Geometrically, multiplying by $\\beta$ turns the plane and scales areas by ${n2}: that is why $(\\beta)$ has index ${n2}.`, `幾何的には、$\\beta$ を掛けると平面が回転し、面積が ${n2} 倍になります。$(\\beta)$ の指数が ${n2} なのはそのためです。`]],
        set: { a: c, b: d },
      };
    },
  ];

  /* ---------------- ring-crt ---------------- */
  const COP = []; for (let m = 2; m <= 9; m++) for (let n = 2; n <= 9; n++) if (m !== n && gcd(m, n) === 1) COP.push([m, n]);
  const NONCOP = []; for (let m = 2; m <= 9; m++) for (let n = 2; n <= 9; n++) if (gcd(m, n) > 1) NONCOP.push([m, n]);
  Q['ring-crt'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [m, n] = r.pick(COP), N = m * n, k = r.int(1, N - 1);
        return {
          q: [`Under the Chinese remainder map $\\mathbb Z/${N} \\to \\mathbb Z/${m} \\times \\mathbb Z/${n}$, where does $k = ${k}$ go?`, `中国剰余定理の写像 $\\mathbb Z/${N} \\to \\mathbb Z/${m} \\times \\mathbb Z/${n}$ で、$k = ${k}$ はどこへ移りますか。`],
          a: { type: 'tuple', v: [k % m, k % n], labels: [`$k \\bmod ${m}$`, `$k \\bmod ${n}$`] },
          hint: ['Reduce $k$ modulo each factor separately.', '$k$ をそれぞれの法で別々に割った余りを求めます。'],
          sol: [[`$${k} = ${Math.floor(k / m)}\\cdot${m} + ${k % m}$ and $${k} = ${Math.floor(k / n)}\\cdot${n} + ${k % n}$.`, `$${k} = ${Math.floor(k / m)}\\cdot${m} + ${k % m}$、$${k} = ${Math.floor(k / n)}\\cdot${n} + ${k % n}$ です。`],
            [`So $${k} \\mapsto (${k % m}, ${k % n})$: row ${k % m}, column ${k % n} of the grid.`, `したがって $${k} \\mapsto (${k % m}, ${k % n})$ で、格子の ${k % m} 行 ${k % n} 列です。`]],
          set: { m, n, r: k % m, s: k % n },
        };
      }
      if (form === 1) {
        const N = r.pick([6, 8, 9, 10, 12, 14, 15, 18, 20, 21, 24, 28, 30, 35, 36, 40, 42, 45]), k = r.int(2, N - 1), g = gcd(k, N);
        const sp = COP.find(([m, n]) => m * n === N);
        return {
          q: [`Is $${k}$ a unit in $\\mathbb Z/${N}$?`, `$${k}$ は $\\mathbb Z/${N}$ の単元ですか。`],
          a: { type: 'choice', opts: [['Yes', 'はい'], ['No: it is a zero divisor', 'いいえ：零因子です']], v: g === 1 ? 0 : 1, fixed: true },
          hint: ['$k$ is a unit modulo $N$ exactly when $\\gcd(k, N) = 1$.', '$k$ が $N$ を法とする単元であるのは、ちょうど $\\gcd(k, N) = 1$ のときです。'],
          sol: g === 1 ? [[`$\\gcd(${k}, ${N}) = 1$, so Bézout gives $${k}u + ${N}v = 1$ for some integers.`, `$\\gcd(${k}, ${N}) = 1$ なので、ベズーの等式により、ある整数で $${k}u + ${N}v = 1$ となります。`], [`Then $${k}u \\equiv 1$: the inverse is $${inv(k, N)}$, since $${k}\\cdot${inv(k, N)} = ${k * inv(k, N)} \\equiv 1 \\pmod{${N}}$.`, `すると $${k}u \\equiv 1$ で、逆元は $${inv(k, N)}$ です。$${k}\\cdot${inv(k, N)} = ${k * inv(k, N)} \\equiv 1 \\pmod{${N}}$ だからです。`]]
            : [[`$\\gcd(${k}, ${N}) = ${g} > 1$.`, `$\\gcd(${k}, ${N}) = ${g} > 1$ です。`], [`Then $${k}\\cdot${N / g} = ${(k / g) * N} \\equiv 0 \\pmod{${N}}$ with $${N / g} \\not\\equiv 0$, so $${k}$ is a zero divisor and cannot have an inverse.`, `すると $${k}\\cdot${N / g} = ${(k / g) * N} \\equiv 0 \\pmod{${N}}$ で、$${N / g} \\not\\equiv 0$ なので、$${k}$ は零因子で、逆元をもちません。`]],
          set: sp ? { m: sp[0], n: sp[1], r: k % sp[0], s: k % sp[1] } : undefined,
        };
      }
      const [m, n] = r.chance(0.5) ? r.pick(COP) : r.pick(NONCOP), l = lcm(m, n);
      return {
        q: [`In $\\mathbb Z/${m} \\times \\mathbb Z/${n}$, how many different elements does the path $0, (1,1), (2,2), \\dots$ of multiples of $(1,1)$ visit?`, `$\\mathbb Z/${m} \\times \\mathbb Z/${n}$ で、$(1,1)$ の倍数の道筋 $0, (1,1), (2,2), \\dots$ は異なる元をいくつ訪れますか。`],
        a: { type: 'int', v: l },
        hint: ['$k(1,1) = (0,0)$ needs $m \\mid k$ and $n \\mid k$.', '$k(1,1) = (0,0)$ には $m \\mid k$ かつ $n \\mid k$ が必要です。'],
        sol: [[`$k(1,1) = (k \\bmod ${m}, k \\bmod ${n})$ returns to $(0,0)$ first when $k$ is a common multiple, the least being $\\operatorname{lcm}(${m}, ${n}) = ${l}$.`, `$k(1,1) = (k \\bmod ${m}, k \\bmod ${n})$ が初めて $(0,0)$ に戻るのは $k$ が公倍数のときで、最小のものは $\\operatorname{lcm}(${m}, ${n}) = ${l}$ です。`],
          [l === m * n ? `That is all ${m * n} elements: $\\gcd = 1$ and the map from $\\mathbb Z/${m * n}$ is onto.` : `Only ${l} of the ${m * n} elements: $\\gcd(${m}, ${n}) = ${gcd(m, n)}$, so the map from $\\mathbb Z/${m * n}$ is not onto.`, l === m * n ? `${m * n} 個すべてです。$\\gcd = 1$ で、$\\mathbb Z/${m * n}$ からの写像は全射です。` : `${m * n} 個のうち ${l} 個だけです。$\\gcd(${m}, ${n}) = ${gcd(m, n)}$ なので、$\\mathbb Z/${m * n}$ からの写像は全射ではありません。`]],
        set: { m, n },
      };
    },
    (r) => {
      const form = r.int(0, 2), [m, n] = r.pick(COP), N = m * n;
      if (form === 0) {
        const a = r.int(0, m - 1), b = r.int(0, n - 1), k = crt(a, m, b, n), mi = inv(m % n, n), ni = inv(n % m, m);
        return {
          q: [`Find the $k$ in $\\{0, 1, \\dots, ${N - 1}\\}$ with $k \\equiv ${a} \\pmod{${m}}$ and $k \\equiv ${b} \\pmod{${n}}$.`, `$k \\equiv ${a} \\pmod{${m}}$ かつ $k \\equiv ${b} \\pmod{${n}}$ となる $k \\in \\{0, 1, \\dots, ${N - 1}\\}$ を求めてください。`],
          a: { type: 'int', v: k },
          hint: [`Write $k = ${a} + ${m}t$ and choose $t$ so that $k \\equiv ${b} \\pmod{${n}}$.`, `$k = ${a} + ${m}t$ とおき、$k \\equiv ${b} \\pmod{${n}}$ となるように $t$ を選びます。`],
          sol: [[`$k = ${a} + ${m}t$ needs $${m}t \\equiv ${b - a} \\pmod{${n}}$. Since $${m}^{-1} \\equiv ${mi} \\pmod{${n}}$, $t \\equiv ${mod((b - a) * mi, n)}$.`, `$k = ${a} + ${m}t$ には $${m}t \\equiv ${b - a} \\pmod{${n}}$ が必要です。$${m}^{-1} \\equiv ${mi} \\pmod{${n}}$ なので、$t \\equiv ${mod((b - a) * mi, n)}$ です。`],
            [`So $k = ${a} + ${m}\\cdot${mod((b - a) * mi, n)} = ${k}$. Check: $${k} \\bmod ${m} = ${k % m}$, $${k} \\bmod ${n} = ${k % n}$.`, `したがって $k = ${a} + ${m}\\cdot${mod((b - a) * mi, n)} = ${k}$ です。確認：$${k} \\bmod ${m} = ${k % m}$、$${k} \\bmod ${n} = ${k % n}$。`],
            [`It is unique in $\\mathbb Z/${N}$ because $\\gcd(${m}, ${n}) = 1$; the inverse $${n}^{-1} \\equiv ${ni} \\pmod{${m}}$ would give the same answer from the other side.`, `$\\gcd(${m}, ${n}) = 1$ なので、$\\mathbb Z/${N}$ の中でただ一つです。反対側から $${n}^{-1} \\equiv ${ni} \\pmod{${m}}$ を使っても同じ答えになります。`]],
          set: { m, n, r: a, s: b },
        };
      }
      if (form === 1) {
        let k; do { k = r.int(2, N - 1); } while (gcd(k, N) !== 1);
        const ki = inv(k, N);
        return {
          q: [`Find the inverse of $${k}$ in $\\mathbb Z/${N}$, as a number in $\\{1, \\dots, ${N - 1}\\}$.`, `$\\mathbb Z/${N}$ での $${k}$ の逆元を、$\\{1, \\dots, ${N - 1}\\}$ の数で答えてください。`],
          a: { type: 'int', v: ki },
          hint: [`Invert coordinatewise: $${k} \\mapsto (${k % m}, ${k % n})$ in $\\mathbb Z/${m} \\times \\mathbb Z/${n}$.`, `成分ごとに逆元をとります。$\\mathbb Z/${m} \\times \\mathbb Z/${n}$ で $${k} \\mapsto (${k % m}, ${k % n})$ です。`],
          sol: [[`$${k} \\mapsto (${k % m}, ${k % n})$, whose inverse is $(${inv(k % m, m) ?? 0}, ${inv(k % n, n) ?? 0})$ in $\\mathbb Z/${m} \\times \\mathbb Z/${n}$.`, `$${k} \\mapsto (${k % m}, ${k % n})$ で、$\\mathbb Z/${m} \\times \\mathbb Z/${n}$ での逆元は $(${inv(k % m, m) ?? 0}, ${inv(k % n, n) ?? 0})$ です。`],
            [`Back in $\\mathbb Z/${N}$ that pair is $${ki}$, and indeed $${k}\\cdot${ki} = ${k * ki} = ${Math.floor((k * ki) / N)}\\cdot${N} + 1$.`, `$\\mathbb Z/${N}$ に戻すとこの組は $${ki}$ で、実際 $${k}\\cdot${ki} = ${k * ki} = ${Math.floor((k * ki) / N)}\\cdot${N} + 1$ です。`]],
          set: { m, n, r: k % m, s: k % n },
        };
      }
      const cnt = 2 ** primeFactors(N).length;
      return {
        q: [`How many idempotents ($e^2 = e$) does $\\mathbb Z/${N}$ have?`, `$\\mathbb Z/${N}$ には冪等元（$e^2 = e$）がいくつありますか。`],
        a: { type: 'int', v: cnt },
        hint: ['In $\\mathbb Z/p^a$ the only idempotents are $0$ and $1$. Split $N$ into prime powers.', '$\\mathbb Z/p^a$ の冪等元は $0$ と $1$ だけです。$N$ を素数べきに分けます。'],
        sol: [[`$${N} = ${primeFactors(N).map(([p, e]) => (e > 1 ? `${p}^{${e}}` : p)).join('\\cdot')}$, so by the Chinese remainder theorem $\\mathbb Z/${N}$ is a product of ${primeFactors(N).length} rings $\\mathbb Z/p^a$.`, `$${N} = ${primeFactors(N).map(([p, e]) => (e > 1 ? `${p}^{${e}}` : p)).join('\\cdot')}$ なので、中国剰余定理により $\\mathbb Z/${N}$ は ${primeFactors(N).length} 個の環 $\\mathbb Z/p^a$ の直積です。`],
          ['In $\\mathbb Z/p^a$, $e(e - 1) \\equiv 0$ forces $p^a \\mid e$ or $p^a \\mid e - 1$, because $e$ and $e - 1$ are coprime: only $0$ and $1$.', '$\\mathbb Z/p^a$ では、$e$ と $e - 1$ は互いに素なので、$e(e - 1) \\equiv 0$ から $p^a \\mid e$ または $p^a \\mid e - 1$ となり、$0$ と $1$ だけです。'],
          [`An idempotent of the product chooses $0$ or $1$ in each factor: $2^{${primeFactors(N).length}} = ${cnt}$, the ringed cells of the grid.`, `直積の冪等元は各成分で $0$ か $1$ を選ぶので、$2^{${primeFactors(N).length}} = ${cnt}$ 個です。格子で輪に囲まれたマスがそれです。`]],
        set: { m, n },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [m, n] = r.pick(COP), N = m * n, e = crt(1, m, 0, n);
        return {
          q: [`Find the idempotent $e \\in \\mathbb Z/${N}$ that corresponds to $(1, 0)$ in $\\mathbb Z/${m} \\times \\mathbb Z/${n}$.`, `$\\mathbb Z/${m} \\times \\mathbb Z/${n}$ の $(1, 0)$ に対応する冪等元 $e \\in \\mathbb Z/${N}$ を求めてください。`],
          a: { type: 'int', v: e },
          hint: [`$e$ is a multiple of ${n} that is $1 \\bmod ${m}$.`, `$e$ は ${n} の倍数で、${m} で割ると 1 余る数です。`],
          sol: [[`We need $e \\equiv 1 \\pmod{${m}}$ and $e \\equiv 0 \\pmod{${n}}$. Among $0, ${n}, ${2 * n}, \\dots$ the first that is $1 \\bmod ${m}$ is $${e}$.`, `$e \\equiv 1 \\pmod{${m}}$ かつ $e \\equiv 0 \\pmod{${n}}$ が必要です。$0, ${n}, ${2 * n}, \\dots$ のうち、${m} で割って 1 余る最初の数は $${e}$ です。`],
            [`Check: $${e}^2 = ${e * e} \\equiv ${(e * e) % N} \\pmod{${N}}$. Its partner $1 - e \\equiv ${mod(1 - e, N)}$ corresponds to $(0, 1)$, and $e(1 - e) = 0$.`, `確認：$${e}^2 = ${e * e} \\equiv ${(e * e) % N} \\pmod{${N}}$ です。相方の $1 - e \\equiv ${mod(1 - e, N)}$ は $(0, 1)$ に対応し、$e(1 - e) = 0$ です。`],
            [`The pair $e, 1 - e$ splits every element as $x = xe + x(1 - e)$: this is the ring decomposition $\\mathbb Z/${N} \\cong \\mathbb Z/${m} \\times \\mathbb Z/${n}$ seen from inside.`, `この組 $e, 1 - e$ によって、どの元も $x = xe + x(1 - e)$ と分かれます。これが内側から見た環の分解 $\\mathbb Z/${N} \\cong \\mathbb Z/${m} \\times \\mathbb Z/${n}$ です。`]],
          set: { m, n, r: 1, s: 0 },
        };
      }
      if (form === 1) {
        const which = r.int(0, 1);
        return which === 0 ? {
          q: ['For distinct primes $p$ and $q$, how many zero divisors (non-zero non-units) does $\\mathbb Z/pq$ have? Give an expression in $p$ and $q$.', '異なる素数 $p$ と $q$ について、$\\mathbb Z/pq$ には零因子（0 でも単元でもない元）がいくつありますか。$p$ と $q$ の式で答えてください。'],
          a: { type: 'expr', v: 'p+q-2', vars: ['p', 'q'], dom: { p: [2, 9], q: [2, 9] }, lhs: ['$\\#\\{\\text{zero divisors}\\} =$', '$\\#\\{\\text{零因子}\\} =$'] },
          hint: ['Count units with the Chinese remainder theorem, then subtract.', '中国剰余定理で単元を数えてから引きます。'],
          sol: [['$\\mathbb Z/pq \\cong \\mathbb Z/p \\times \\mathbb Z/q$, and $(x, y)$ is a unit exactly when $x \\ne 0$ and $y \\ne 0$: $(p - 1)(q - 1)$ units.', '$\\mathbb Z/pq \\cong \\mathbb Z/p \\times \\mathbb Z/q$ で、$(x, y)$ が単元なのはちょうど $x \\ne 0$ かつ $y \\ne 0$ のときなので、単元は $(p - 1)(q - 1)$ 個です。'],
            ['The rest, minus $0$, are zero divisors: $pq - (p - 1)(q - 1) - 1 = p + q - 2$.', '残りから $0$ を除いたものが零因子で、$pq - (p - 1)(q - 1) - 1 = p + q - 2$ 個です。'],
            ['They are the non-zero elements on the two axes of the grid: row $0$ or column $0$.', 'これらは格子の 2 本の軸、つまり $0$ 行目か $0$ 列目にある 0 以外の元です。']],
        } : {
          q: ['For distinct primes $p$ and $q$, how many units does $\\mathbb Z/p^2q$ have? Give an expression in $p$ and $q$.', '異なる素数 $p$ と $q$ について、$\\mathbb Z/p^2q$ には単元がいくつありますか。$p$ と $q$ の式で答えてください。'],
          a: { type: 'expr', v: 'p*(p-1)*(q-1)', vars: ['p', 'q'], dom: { p: [2, 9], q: [2, 9] }, lhs: ['$\\varphi(p^2q) =$', '$\\varphi(p^2q) =$'] },
          hint: ['Split with the Chinese remainder theorem and count units in each factor.', '中国剰余定理で分け、各成分の単元を数えます。'],
          sol: [['$\\mathbb Z/p^2q \\cong \\mathbb Z/p^2 \\times \\mathbb Z/q$, and units are pairs of units.', '$\\mathbb Z/p^2q \\cong \\mathbb Z/p^2 \\times \\mathbb Z/q$ で、単元は単元の組です。'],
            ['$\\mathbb Z/p^2$ has $p^2 - p$ units (all but the multiples of $p$) and $\\mathbb Z/q$ has $q - 1$.', '$\\mathbb Z/p^2$ の単元は $p$ の倍数以外の $p^2 - p$ 個、$\\mathbb Z/q$ の単元は $q - 1$ 個です。'],
            ['So $\\varphi(p^2q) = p(p - 1)(q - 1)$: Euler\'s function is multiplicative because of the Chinese remainder theorem.', 'したがって $\\varphi(p^2q) = p(p - 1)(q - 1)$ です。オイラー関数が乗法的なのは中国剰余定理のおかげです。']],
        };
      }
      const [m, n] = r.pick(COP), N = m * n; let cnt = 0; for (let x = 0; x < N; x++) if ((x * x) % N === 1 % N) cnt++;
      const cm = (() => { let c = 0; for (let x = 0; x < m; x++) if ((x * x) % m === 1 % m) c++; return c; })(), cn = (() => { let c = 0; for (let x = 0; x < n; x++) if ((x * x) % n === 1 % n) c++; return c; })();
      return {
        q: [`How many solutions does $x^2 \\equiv 1 \\pmod{${N}}$ have in $\\mathbb Z/${N}$?`, `$\\mathbb Z/${N}$ で $x^2 \\equiv 1 \\pmod{${N}}$ の解はいくつありますか。`],
        a: { type: 'int', v: cnt },
        hint: [`Solve it in $\\mathbb Z/${m}$ and in $\\mathbb Z/${n}$ separately, then combine.`, `$\\mathbb Z/${m}$ と $\\mathbb Z/${n}$ で別々に解いてから組み合わせます。`],
        sol: [[`By the Chinese remainder theorem $x$ is a solution exactly when $x \\bmod ${m}$ solves it mod ${m} and $x \\bmod ${n}$ solves it mod ${n}.`, `中国剰余定理により、$x$ が解であるのは、ちょうど $x \\bmod ${m}$ が ${m} を法として、$x \\bmod ${n}$ が ${n} を法として解であるときです。`],
          [`Mod ${m} there ${cm === 1 ? 'is 1 solution' : `are ${cm} solutions`} and mod ${n} there ${cn === 1 ? 'is 1' : `are ${cn}`}, by checking the residues.`, `剰余を調べると、${m} を法とする解は ${cm} 個、${n} を法とする解は ${cn} 個です。`],
          [`Every pair gives one solution: $${cm}\\cdot${cn} = ${cnt}$. Square roots of $1$ multiply under the decomposition, which is why a composite modulus can have more than two.`, `組の一つ一つが解を一つ与えるので、$${cm}\\cdot${cn} = ${cnt}$ 個です。1 の平方根の個数は分解によって掛け算になるので、合成数の法では 2 個より多くなることがあります。`]],
        set: { m, n, r: 1, s: 1 },
      };
    },
  ];

  /* ---------------- ring-ideals ---------------- */
  const qn = (x, y) => x * x + 5 * y * y;
  // Hermite normal form {A, B + C sqrt -5} of the ideal (alpha, beta) of Z[sqrt -5]
  const hnf = (gens) => {
    let rows = []; for (const [x, y] of gens) if (x || y) rows.push([x, y], [-5 * y, x]);
    if (!rows.length) return null;
    for (let it = 0; it < 200; it++) {
      rows = rows.filter((q) => q[0] || q[1]); const nz = rows.filter((q) => q[1] !== 0); if (nz.length <= 1) break;
      nz.sort((p, q) => Math.abs(p[1]) - Math.abs(q[1])); const pv = nz[0];
      for (const q of rows) if (q !== pv && q[1] !== 0) { const k = Math.trunc(q[1] / pv[1]); q[0] -= k * pv[0]; q[1] -= k * pv[1]; }
    }
    const pv = rows.find((q) => q[1] !== 0); let A = 0; for (const q of rows) if (q[1] === 0) A = gcd(A, q[0]);
    let B = pv[0], C = pv[1]; if (C < 0) { B = -B; C = -C; }
    return { A, B: mod(B, A), C };
  };
  const reduce = (a, b, c) => { for (let it = 0; it < 200; it++) { if (b > a || b <= -a) { const k = Math.floor((a - b) / (2 * a)); b += 2 * a * k; c = (b * b + 20) / (4 * a); } if (a > c) { [a, c] = [c, a]; b = -b; continue; } if (a === c && b < 0) b = -b; break; } return [a, b, c]; };
  const formOf = (I) => [I.A / I.C, (2 * I.B) / I.C, (I.B * I.B + 5 * I.C * I.C) / (I.A * I.C)];
  const formTeX = ([a, b, c]) => terms([[a, 'x^2'], [b, 'xy'], [c, 'y^2']]);
  const elemNorm = (n) => { for (let y = 0; 5 * y * y <= n; y++) { const x = Math.round(Math.sqrt(n - 5 * y * y)); if (x * x + 5 * y * y === n) return [x, y]; } return null; };
  const omega = (n) => primeFactors(n).reduce((s, [, e]) => s + e, 0);
  const randPair = (r) => { let al, be, I; do { al = [r.int(-6, 6), r.int(-2, 2)]; be = [r.int(-6, 6), r.int(-2, 2)]; I = hnf([al, be]); } while (!I || I.A * I.C === 1 || (al[0] === be[0] && al[1] === be[1])); return [al, be, I]; };
  Q['ring-ideals'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const x = r.nz(-6, 6), y = r.nz(-2, 2), N = qn(x, y);
        return {
          q: [`What is the norm $N(\\alpha) = \\alpha\\bar\\alpha$ of $\\alpha = ${qT(x, y)}$ in $\\mathbb Z[\\sqrt{-5}]$?`, `$\\mathbb Z[\\sqrt{-5}]$ の元 $\\alpha = ${qT(x, y)}$ のノルム $N(\\alpha) = \\alpha\\bar\\alpha$ はいくらですか。`],
          a: { type: 'int', v: N },
          hint: ['$N(x + y\\sqrt{-5}) = (x + y\\sqrt{-5})(x - y\\sqrt{-5}) = x^2 + 5y^2$.', '$N(x + y\\sqrt{-5}) = (x + y\\sqrt{-5})(x - y\\sqrt{-5}) = x^2 + 5y^2$ です。'],
          sol: [[`$N = ${par(String(x))}^2 + 5\\cdot${par(String(y))}^2 = ${x * x} + ${5 * y * y} = ${N}$.`, `$N = ${par(String(x))}^2 + 5\\cdot${par(String(y))}^2 = ${x * x} + ${5 * y * y} = ${N}$ です。`],
            [`It is also the index of the principal ideal $(\\alpha)$: with $\\beta = 0$ the figure shows $(\\alpha)$, and its gold cell is ${N} times a cell of the ring.`, `これは単項イデアル $(\\alpha)$ の指数でもあります。$\\beta = 0$ とすると図は $(\\alpha)$ を示し、金色の平行四辺形は環の基本領域の ${N} 倍です。`]],
          set: { a1: x, b1: y, a2: 0, b2: 0 },
        };
      }
      if (form === 1) {
        const u = [r.nz(-4, 4), r.nz(-2, 2)], w = [r.nz(-4, 4), r.int(-2, 2)], p = qmul(u, w);
        return {
          q: [`Multiply in $\\mathbb Z[\\sqrt{-5}]$: $(${qT(...u)})(${qT(...w)}) = x + y\\sqrt{-5}$. Find $x$ and $y$.`, `$\\mathbb Z[\\sqrt{-5}]$ で積 $(${qT(...u)})(${qT(...w)}) = x + y\\sqrt{-5}$ を計算し、$x$ と $y$ を求めてください。`],
          a: { type: 'tuple', v: p, labels: ['$x$', '$y$'] },
          hint: ['Expand and use $(\\sqrt{-5})^2 = -5$.', '展開して $(\\sqrt{-5})^2 = -5$ を使います。'],
          sol: [[`$(a + b\\sqrt{-5})(c + d\\sqrt{-5}) = (ac - 5bd) + (ad + bc)\\sqrt{-5}$ with $a = ${u[0]}$, $b = ${u[1]}$, $c = ${w[0]}$, $d = ${w[1]}$.`, `$(a + b\\sqrt{-5})(c + d\\sqrt{-5}) = (ac - 5bd) + (ad + bc)\\sqrt{-5}$ に $a = ${u[0]}$、$b = ${u[1]}$、$c = ${w[0]}$、$d = ${w[1]}$ を代入します。`],
            [`The product is $${qT(...p)}$, and its norm $${qn(...p)} = ${qn(...u)}\\cdot${qn(...w)}$.`, `積は $${qT(...p)}$ で、そのノルムは $${qn(...p)} = ${qn(...u)}\\cdot${qn(...w)}$ です。`]],
        };
      }
      const n = r.pick([2, 3, 4, 5, 6, 7, 9, 10, 11, 14, 20, 21, 23, 24, 29, 30, 41, 43]), el = elemNorm(n);
      return {
        q: [`Is there an element of $\\mathbb Z[\\sqrt{-5}]$ with norm exactly $${n}$?`, `$\\mathbb Z[\\sqrt{-5}]$ にノルムがちょうど $${n}$ の元はありますか。`],
        a: { type: 'choice', opts: [['Yes', 'はい'], ['No', 'いいえ']], v: el ? 0 : 1, fixed: true },
        hint: [`Try $y = 0, 1, \\dots$ with $5y^2 \\le ${n}$ and see whether $${n} - 5y^2$ is a square.`, `$5y^2 \\le ${n}$ となる $y = 0, 1, \\dots$ を試し、$${n} - 5y^2$ が平方数になるかを見ます。`],
        sol: el ? [[`$${el[0]}^2 + 5\\cdot${el[1]}^2 = ${n}$, so $${qT(el[0], el[1])}$ has norm ${n}.`, `$${el[0]}^2 + 5\\cdot${el[1]}^2 = ${n}$ なので、$${qT(el[0], el[1])}$ のノルムは ${n} です。`]]
          : [[`$${n} - 5y^2$ for $y = ${Array.from({ length: Math.floor(Math.sqrt(n / 5)) + 1 }, (_, i) => i).join(', ')}$ gives $${Array.from({ length: Math.floor(Math.sqrt(n / 5)) + 1 }, (_, i) => n - 5 * i * i).join(', ')}$, none a perfect square.`, `$y = ${Array.from({ length: Math.floor(Math.sqrt(n / 5)) + 1 }, (_, i) => i).join(', ')}$ に対して $${n} - 5y^2$ は $${Array.from({ length: Math.floor(Math.sqrt(n / 5)) + 1 }, (_, i) => n - 5 * i * i).join(', ')}$ で、どれも平方数ではありません。`],
            [`So no element has norm ${n}.${[2, 3, 7, 23, 43].includes(n) ? ` This is why ${n} has no proper factors here, and why the ideals of norm ${n} cannot be principal.` : ''}`, `したがってノルム ${n} の元はありません。${[2, 3, 7, 23, 43].includes(n) ? `${n} がここで真の因子をもたないこと、そしてノルム ${n} のイデアルが単項になりえないことは、これによります。` : ''}`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [p, rr] = r.pick([[3, 1], [3, 2], [7, 3], [7, 4], [23, 8], [23, 15], [29, 13], [41, 6], [43, 9], [47, 18]]);
        return {
          q: [`Let $I = (${p},\\ ${rr} + \\sqrt{-5})$ in $\\mathbb Z[\\sqrt{-5}]$, where $${rr}^2 \\equiv -5 \\pmod{${p}}$. What is $N(I) = [\\mathbb Z[\\sqrt{-5}] : I]$?`, `$\\mathbb Z[\\sqrt{-5}]$ で $I = (${p},\\ ${rr} + \\sqrt{-5})$ とします。ここで $${rr}^2 \\equiv -5 \\pmod{${p}}$ です。$N(I) = [\\mathbb Z[\\sqrt{-5}] : I]$ はいくらですか。`],
          a: { type: 'int', v: p },
          hint: ['Show that $\\{p,\\ r + \\sqrt{-5}\\}$ is already a $\\mathbb Z$-basis of $I$, then compute the index from the basis.', '$\\{p,\\ r + \\sqrt{-5}\\}$ がすでに $I$ の $\\mathbb Z$ 基底であることを示し、基底から指数を計算します。'],
          sol: [[`$\\sqrt{-5}(${rr} + \\sqrt{-5}) = -5 + ${rr}\\sqrt{-5} = ${rr}(${rr} + \\sqrt{-5}) - (${rr * rr} + 5)$, and $${rr * rr + 5} = ${(rr * rr + 5) / p}\\cdot${p}$, so it lies in the $\\mathbb Z$-span of $${p}$ and $${rr} + \\sqrt{-5}$; so does $${p}\\sqrt{-5} = ${p}(${rr} + \\sqrt{-5}) - ${rr}\\cdot${p}$.`, `$\\sqrt{-5}(${rr} + \\sqrt{-5}) = -5 + ${rr}\\sqrt{-5} = ${rr}(${rr} + \\sqrt{-5}) - (${rr * rr} + 5)$ で、$${rr * rr + 5} = ${(rr * rr + 5) / p}\\cdot${p}$ なので、これは $${p}$ と $${rr} + \\sqrt{-5}$ の $\\mathbb Z$ 上の張る範囲に入ります。$${p}\\sqrt{-5} = ${p}(${rr} + \\sqrt{-5}) - ${rr}\\cdot${p}$ も同様です。`],
            [`So $I = ${p}\\mathbb Z + (${rr} + \\sqrt{-5})\\mathbb Z$, whose basis matrix $\\begin{pmatrix} ${p} & 0 \\\\ ${rr} & 1 \\end{pmatrix}$ has determinant ${p}: $N(I) = ${p}$.`, `したがって $I = ${p}\\mathbb Z + (${rr} + \\sqrt{-5})\\mathbb Z$ で、基底の行列 $\\begin{pmatrix} ${p} & 0 \\\\ ${rr} & 1 \\end{pmatrix}$ の行列式は ${p} です。$N(I) = ${p}$ です。`],
            [`An ideal of prime norm is a prime ideal. ${elemNorm(p) ? `There is an element of norm ${p}, so this one is principal, generated by such an element.` : `No element has norm ${p}, so this one is not principal.`}`, `ノルムが素数のイデアルは素イデアルです。${elemNorm(p) ? `ノルム ${p} の元があるので、このイデアルは単項で、その元で生成されます。` : `ノルム ${p} の元はないので、このイデアルは単項ではありません。`}`]],
          set: p <= 6 ? { a1: p, b1: 0, a2: rr, b2: 1 } : undefined,
        };
      }
      if (form === 1) {
        const [n, x, y, p, q] = r.pick([[6, 1, 1, 2, 3], [9, 2, 1, 3, 3], [14, 3, 1, 2, 7], [46, 1, 3, 2, 23], [49, 2, 3, 7, 7], [69, 8, 1, 3, 23], [86, 9, 1, 2, 43]]);
        return {
          q: [`In $\\mathbb Z$, $${n} = ${p}\\cdot${q}$. Find positive integers $x, y$ with $${n} = (x + y\\sqrt{-5})(x - y\\sqrt{-5})$, a second factorisation in $\\mathbb Z[\\sqrt{-5}]$.`, `$\\mathbb Z$ では $${n} = ${p}\\cdot${q}$ です。$\\mathbb Z[\\sqrt{-5}]$ での 2 通り目の分解 $${n} = (x + y\\sqrt{-5})(x - y\\sqrt{-5})$ となる正の整数 $x, y$ を求めてください。`],
          a: { type: 'tuple', v: [x, y], labels: ['$x$', '$y$'] },
          hint: [`You need $x^2 + 5y^2 = ${n}$.`, `$x^2 + 5y^2 = ${n}$ が必要です。`],
          sol: [[`$(x + y\\sqrt{-5})(x - y\\sqrt{-5}) = x^2 + 5y^2$, and $${x}^2 + 5\\cdot${y}^2 = ${x * x} + ${5 * y * y} = ${n}$.`, `$(x + y\\sqrt{-5})(x - y\\sqrt{-5}) = x^2 + 5y^2$ で、$${x}^2 + 5\\cdot${y}^2 = ${x * x} + ${5 * y * y} = ${n}$ です。`],
            [`All four factors are irreducible: a proper factor of any of them would have norm ${p === q ? p : `${p} or ${q}`}, and no element has ${p === q ? 'that norm' : 'either norm'}. So $${n} = ${p}\\cdot${q} = (${qT(x, y)})(${qT(x, -y)})$ are two genuinely different factorisations into irreducibles.`, `四つの因子はどれも既約です。真の因子があればノルムは ${p === q ? p : `${p} か ${q}`} になるはずですが、そのノルムの元はありません。したがって $${n} = ${p}\\cdot${q} = (${qT(x, y)})(${qT(x, -y)})$ は、既約元への本当に異なる二つの分解です。`],
            [`In ideals both are the same product of four prime ideals of norms ${p}, ${p}, ${q}, ${q}, grouped differently.`, `イデアルで見ると、どちらもノルム ${p}, ${p}, ${q}, ${q} の四つの素イデアルの同じ積を、別の組み合わせでまとめたものです。`]],
          set: x <= 6 && y <= 2 && p <= 6 ? { a1: x, b1: y, a2: p, b2: 0 } : undefined,
        };
      }
      let x, y; do { x = r.nz(-6, 6); y = r.nz(-2, 2); } while (gcd(x, y) !== 1 || qn(x, y) < 6);
      const N = qn(x, y), pf = primeFactors(N), om = omega(N);
      return {
        q: [`How many prime ideals, counted with multiplicity, are there in the factorisation of the principal ideal $(${qT(x, y)})$ of $\\mathbb Z[\\sqrt{-5}]$?`, `$\\mathbb Z[\\sqrt{-5}]$ の単項イデアル $(${qT(x, y)})$ の素イデアル分解には、重複度をこめて素イデアルがいくつ現れますか。`],
        a: { type: 'int', v: om },
        hint: ['Factor the norm. Since $x$ and $y$ have no common factor, no rational prime divides the element, so every prime ideal factor has prime norm.', 'ノルムを素因数分解します。$x$ と $y$ に共通因子がないので、どの有理素数もこの元を割らず、素イデアル因子のノルムはどれも素数です。'],
        sol: [[`$N = ${par(String(x))}^2 + 5\\cdot${par(String(y))}^2 = ${N} = ${pf.map(([p, e]) => (e > 1 ? `${p}^{${e}}` : p)).join('\\cdot')}$.`, `$N = ${par(String(x))}^2 + 5\\cdot${par(String(y))}^2 = ${N} = ${pf.map(([p, e]) => (e > 1 ? `${p}^{${e}}` : p)).join('\\cdot')}$ です。`],
          ['The norm of ideals is multiplicative, and an inert prime $p$ dividing the element would divide both coordinates, so every prime ideal here has norm a rational prime.', 'イデアルのノルムは乗法的です。惰性な素数 $p$ がこの元を割るなら両方の座標を割るはずなので、ここに現れる素イデアルのノルムはどれも有理素数です。'],
          [`So the count is the number of prime factors of ${N} with multiplicity: ${om}.`, `したがって個数は ${N} の素因数の個数（重複度こみ）で、${om} です。`]],
        set: { a1: x, b1: y, a2: 0, b2: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [al, be, I] = randPair(r), fm = formOf(I), red = reduce(...fm), pr = red[0] === 1, N = I.A * I.C;
        return {
          q: [`Is the ideal $I = (${qT(...al)},\\ ${qT(...be)})$ of $\\mathbb Z[\\sqrt{-5}]$ principal?`, `$\\mathbb Z[\\sqrt{-5}]$ のイデアル $I = (${qT(...al)},\\ ${qT(...be)})$ は単項ですか。`],
          a: { type: 'choice', opts: [['Yes', 'はい'], ['No', 'いいえ']], v: pr ? 0 : 1, fixed: true },
          hint: ['Find a $\\mathbb Z$-basis $\\{A,\\ B + C\\sqrt{-5}\\}$, then ask whether some element of $I$ has norm $N(I) = AC$.', '$\\mathbb Z$ 基底 $\\{A,\\ B + C\\sqrt{-5}\\}$ を求め、$I$ にノルム $N(I) = AC$ の元があるかを調べます。'],
          sol: [[`Row-reducing $\\alpha, \\alpha\\sqrt{-5}, \\beta, \\beta\\sqrt{-5}$ gives the basis $\\{${I.A},\\ ${qT(I.B, I.C)}\\}$, so $N(I) = ${I.A}\\cdot${I.C} = ${N}$.`, `$\\alpha, \\alpha\\sqrt{-5}, \\beta, \\beta\\sqrt{-5}$ を行基本変形すると基底 $\\{${I.A},\\ ${qT(I.B, I.C)}\\}$ が得られ、$N(I) = ${I.A}\\cdot${I.C} = ${N}$ です。`],
            [`For $\\gamma = ${I.A}u + (${qT(I.B, I.C)})v$, $N(\\gamma)/N(I) = ${formTeX(fm)}$ with $x = u$, $y = v$, which reduces to $${formTeX(red)}$.`, `$\\gamma = ${I.A}u + (${qT(I.B, I.C)})v$ について $N(\\gamma)/N(I) = ${formTeX(fm)}$（$x = u$、$y = v$）で、これを簡約すると $${formTeX(red)}$ です。`],
            [pr ? 'This form takes the value $1$, so some $\\gamma \\in I$ has $N(\\gamma) = N(I)$, and then $(\\gamma) \\subseteq I$ with equal index forces $I = (\\gamma)$: principal.' : 'This form never takes the value $1$, so no element of $I$ has norm $N(I)$; a generator would need exactly that norm, so $I$ is not principal.',
              pr ? 'この形式は値 $1$ をとるので、$N(\\gamma) = N(I)$ となる $\\gamma \\in I$ があります。すると $(\\gamma) \\subseteq I$ で指数が等しいので $I = (\\gamma)$ となり、単項です。' : 'この形式は値 $1$ をとらないので、$I$ にはノルム $N(I)$ の元がありません。生成元ならちょうどそのノルムをもつはずなので、$I$ は単項ではありません。']],
          set: { a1: al[0], b1: al[1], a2: be[0], b2: be[1] },
        };
      }
      if (form === 1) {
        const [al, be, I] = randPair(r), N = I.A * I.C;
        return {
          q: [`What is the norm $N(I) = [\\mathbb Z[\\sqrt{-5}] : I]$ of the ideal $I = (${qT(...al)},\\ ${qT(...be)})$?`, `イデアル $I = (${qT(...al)},\\ ${qT(...be)})$ のノルム $N(I) = [\\mathbb Z[\\sqrt{-5}] : I]$ はいくらですか。`],
          a: { type: 'int', v: N },
          hint: ['$I$ is spanned over $\\mathbb Z$ by $\\alpha$, $\\alpha\\sqrt{-5}$, $\\beta$, $\\beta\\sqrt{-5}$. Row-reduce to a basis and take the determinant. It also divides $\\gcd(N(\\alpha), N(\\beta))$.', '$I$ は $\\mathbb Z$ 上 $\\alpha$、$\\alpha\\sqrt{-5}$、$\\beta$、$\\beta\\sqrt{-5}$ で張られます。行基本変形で基底にして行列式をとります。答えは $\\gcd(N(\\alpha), N(\\beta))$ を割ります。'],
          sol: [[`In coordinates $(x, y)$ for $x + y\\sqrt{-5}$ the four spanning vectors are $(${al[0]}, ${al[1]})$, $(${-5 * al[1]}, ${al[0]})$, $(${be[0]}, ${be[1]})$, $(${-5 * be[1]}, ${be[0]})$.`, `$x + y\\sqrt{-5}$ を座標 $(x, y)$ で表すと、張る四つのベクトルは $(${al[0]}, ${al[1]})$、$(${-5 * al[1]}, ${al[0]})$、$(${be[0]}, ${be[1]})$、$(${-5 * be[1]}, ${be[0]})$ です。`],
            [`Euclid on the second coordinate, then on the first, gives the basis $(${I.A}, 0)$, $(${I.B}, ${I.C})$, that is $\\{${I.A},\\ ${qT(I.B, I.C)}\\}$.`, `第 2 座標、続いて第 1 座標にユークリッドの互除法を使うと、基底 $(${I.A}, 0)$、$(${I.B}, ${I.C})$、つまり $\\{${I.A},\\ ${qT(I.B, I.C)}\\}$ が得られます。`],
            [`The index is the determinant $${I.A}\\cdot${I.C} = ${N}$, which divides $\\gcd(${qn(...al)}, ${qn(...be)}) = ${gcd(qn(...al), qn(...be))}$ as it should.`, `指数は行列式 $${I.A}\\cdot${I.C} = ${N}$ で、確かに $\\gcd(${qn(...al)}, ${qn(...be)}) = ${gcd(qn(...al), qn(...be))}$ を割ります。`]],
          set: { a1: al[0], b1: al[1], a2: be[0], b2: be[1] },
        };
      }
      const [p, rr] = r.pick([[2, 1], [3, 1], [3, 2], [7, 3], [7, 4], [23, 8], [43, 9]]), c = (rr * rr + 5) / p;
      return {
        q: [`Every element of $I = (${p},\\ ${rr} + \\sqrt{-5})$ is $\\gamma = ${p}x + (${rr} + \\sqrt{-5})y$ with integers $x, y$. Write $N(\\gamma)/${p}$ as an expression in $x$ and $y$.`, `$I = (${p},\\ ${rr} + \\sqrt{-5})$ の元はどれも、整数 $x, y$ を用いて $\\gamma = ${p}x + (${rr} + \\sqrt{-5})y$ と書けます。$N(\\gamma)/${p}$ を $x$ と $y$ の式で表してください。`],
        a: { type: 'expr', v: `${p}*x^2+${2 * rr}*x*y+${c}*y^2`, vars: ['x', 'y'], dom: { x: [-2, 2], y: [-2, 2] }, lhs: [`$N(\\gamma)/${p} =$`, `$N(\\gamma)/${p} =$`] },
        hint: ['$\\gamma = (px + ry) + y\\sqrt{-5}$, so $N(\\gamma) = (px + ry)^2 + 5y^2$.', '$\\gamma = (px + ry) + y\\sqrt{-5}$ なので、$N(\\gamma) = (px + ry)^2 + 5y^2$ です。'],
        sol: [[`$N(\\gamma) = (${p}x + ${rr}y)^2 + 5y^2 = ${p * p}x^2 + ${2 * p * rr}xy + ${rr * rr + 5}y^2$.`, `$N(\\gamma) = (${p}x + ${rr}y)^2 + 5y^2 = ${p * p}x^2 + ${2 * p * rr}xy + ${rr * rr + 5}y^2$ です。`],
          [`Dividing by $N(I) = ${p}$: $${p}x^2 + ${2 * rr}xy + ${c}y^2$, an integral form of discriminant $${4 * rr * rr} - 4\\cdot${p}\\cdot${c} = -20$.`, `$N(I) = ${p}$ で割ると $${p}x^2 + ${2 * rr}xy + ${c}y^2$ で、判別式 $${4 * rr * rr} - 4\\cdot${p}\\cdot${c} = -20$ の整数係数の形式です。`],
          [elemNorm(p) ? `It reduces to $x^2 + 5y^2$, so $I$ is principal.` : `It reduces to $2x^2 + 2xy + 3y^2$, which never equals $1$: $I$ is not principal, and its class is the non-trivial element of the class group.`, elemNorm(p) ? 'これは $x^2 + 5y^2$ に簡約されるので、$I$ は単項です。' : 'これは $2x^2 + 2xy + 3y^2$ に簡約され、値 $1$ をとらないので、$I$ は単項ではなく、その類は類群の自明でない元です。']],
        set: p <= 6 ? { a1: p, b1: 0, a2: rr, b2: 1 } : undefined,
      };
    },
  ];
})();
