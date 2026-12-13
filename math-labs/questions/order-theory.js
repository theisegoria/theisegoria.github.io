'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};

  /* ---------- shared mathematics (independent of the topic module) ---------- */
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const lcm = (a, b) => (a / gcd(a, b)) * b;
  const factor = (n) => { const f = []; let m = n; for (let p = 2; p * p <= m; p++) if (m % p === 0) { let e = 0; while (m % p === 0) { m /= p; e++; } f.push([p, e]); } if (m > 1) f.push([m, 1]); return f; };
  const divisors = (n) => { const d = []; for (let k = 1; k <= n; k++) if (n % k === 0) d.push(k); return d; };
  const bigOmega = (n) => factor(n).reduce((s, [, e]) => s + e, 0);
  const mob = (n) => { const f = factor(n); return f.some(([, e]) => e > 1) ? 0 : f.length % 2 ? -1 : 1; };
  const fact = (k) => (k <= 1 ? 1 : k * fact(k - 1));
  const binom = (n, k) => (k < 0 || k > n ? 0 : Math.round(fact(n) / (fact(k) * fact(n - k))));
  const popcount = (m) => { let c = 0; while (m) { c += m & 1; m >>= 1; } return c; };
  // n = 2^3 3^2 5 as TeX
  const facTeX = (n) => factor(n).map(([p, e]) => (e === 1 ? `${p}` : `${p}^{${e}}`)).join('\\cdot ');
  const NICE = [12, 18, 20, 24, 28, 30, 36, 40, 42, 45, 48, 60, 72, 84, 90, 96, 100, 108, 120, 126, 144, 150, 180, 210, 240, 252, 300, 360];
  const SQF = [30, 42, 66, 70, 78, 102, 105, 110, 130, 154, 165, 170, 190, 210, 330];
  const setLat = (n) => ({ set: { lat: 0, n } });
  const PR = [2, 3, 5, 7];
  const dOf = (S) => { let d = 1; for (let i = 0; i < 4; i++) if (S & (1 << i)) d *= PR[i]; return d; };
  const primesOf = (S) => PR.filter((_, i) => S & (1 << i));
  const listEN = (a) => (a.length === 1 ? `${a[0]}` : a.length === 2 ? `${a[0]} and ${a[1]}` : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);
  const listJA = (a) => a.join('、');
  const none = (N, n) => { let s = 0; for (let T = 0; T < 1 << n; T++) s += (popcount(T) % 2 ? -1 : 1) * Math.floor(N / dOf(T)); return s; };
  const exactly = (N, S, n) => { let s = 0; for (let T = 0; T < 1 << n; T++) if ((T & S) === S) s += (popcount(T & ~S) % 2 ? -1 : 1) * Math.floor(N / dOf(T)); return s; };
  const ieTeX = (N, S, n) => { const t = []; for (let T = 0; T < 1 << n; T++) if ((T & S) === S) t.push([popcount(T & ~S), T]); t.sort((a, b) => a[0] - b[0] || dOf(a[1]) - dOf(b[1])); return t.map(([k, T], i) => `${i === 0 ? (k % 2 ? '-' : '') : k % 2 ? '-' : '+'}\\lfloor ${N}/${dOf(T)}\\rfloor`).join(''); };
  const ieNum = (N, S, n) => { const t = []; for (let T = 0; T < 1 << n; T++) if ((T & S) === S) t.push([popcount(T & ~S), T]); t.sort((a, b) => a[0] - b[0] || dOf(a[1]) - dOf(b[1])); return t.map(([k, T], i) => `${i === 0 ? (k % 2 ? '-' : '') : k % 2 ? '-' : '+'}${Math.floor(N / dOf(T))}`).join(''); };
  // longest increasing subsequence with one witness
  const lisSeq = (s) => { const n = s.length, len = Array(n).fill(1), prev = Array(n).fill(-1); for (let j = 0; j < n; j++) for (let i = 0; i < j; i++) if (s[i] < s[j] && len[i] + 1 > len[j]) { len[j] = len[i] + 1; prev[j] = i; } let e = 0; for (let j = 1; j < n; j++) if (len[j] > len[e]) e = j; const out = []; while (e >= 0) { out.unshift(s[e]); e = prev[e]; } return out; };
  const randPerm = (r, n) => r.shuffle(Array.from({ length: n }, (_, i) => i + 1));
  const permTeX = (s) => s.join('\\,');

  /* ---------------- ord-divisor-lattice ---------------- */
  const incomparablePair = (r, n) => {
    const d = divisors(n).filter((x) => x > 1 && x < n), pairs = [];
    for (const a of d) for (const b of d) if (a < b && b % a !== 0) pairs.push([a, b]);
    return r.pick(pairs);
  };
  const LATNAMES = [null, ['the diamond $M_3$', 'ダイヤモンド $M_3$'], ['the pentagon $N_5$', '五角形 $N_5$'], ['the lattice of partitions of $\\{1,2,3,4\\}$ under refinement', '細分による $\\{1,2,3,4\\}$ の分割の束'], ['the lattice of subspaces of $\\mathbb F_2^3$', '$\\mathbb F_2^3$ の部分空間の束']];
  Q['ord-divisor-lattice'] = [
    (r) => {
      const form = r.int(0, 2), n = r.pick(NICE.filter((x) => factor(x).length >= 2));
      if (form === 0) {
        const [a, b] = incomparablePair(r, n), join = r.chance(0.5), v = join ? lcm(a, b) : gcd(a, b);
        return {
          q: [`In the divisor lattice $D(${n})$, ordered by divisibility, what is the ${join ? 'join' : 'meet'} $${a} \\${join ? 'vee' : 'wedge'} ${b}$?`, `整除関係で順序づけた約数の束 $D(${n})$ で、${join ? '結び' : '交わり'} $${a} \\${join ? 'vee' : 'wedge'} ${b}$ は何ですか。`],
          a: { type: 'int', v },
          hint: [join ? 'The join is the least common upper bound: the smallest number both divide.' : 'The meet is the greatest common lower bound: the largest number dividing both.', join ? '結びは最小の共通上界、つまり両方で割り切れる最小の数です。' : '交わりは最大の共通下界、つまり両方を割り切る最大の数です。'],
          sol: [[`Upper bounds of $${a}$ and $${b}$ in $D(${n})$ are the common multiples dividing $${n}$, lower bounds are the common divisors.`, `$D(${n})$ での $${a}$ と $${b}$ の上界は $${n}$ を割る公倍数、下界は公約数です。`], [`So the ${join ? 'join is $\\operatorname{lcm}' : 'meet is $\\gcd'}(${a},${b}) = ${v}$, ${join ? `which divides $${n}$, so it lies in the lattice` : 'the largest common divisor'}.`, `したがって${join ? '結びは $\\operatorname{lcm}' : '交わりは $\\gcd'}(${a},${b}) = ${v}$ です${join ? `。これは $${n}$ を割るので束に入っています` : ''}。`]],
          ...setLat(n),
        };
      }
      if (form === 1) {
        const f = factor(n), v = f.reduce((s, [, e]) => s * (e + 1), 1);
        return {
          q: [`How many elements does the divisor lattice $D(${n})$ have?`, `約数の束 $D(${n})$ の元はいくつありますか。`],
          a: { type: 'int', v },
          hint: ['Factor $n$; a divisor chooses each prime exponent independently.', '$n$ を素因数分解します。約数は各素数の指数を独立に選びます。'],
          sol: [[`$${n} = ${facTeX(n)}$, and a divisor has each exponent between 0 and the exponent in $${n}$.`, `$${n} = ${facTeX(n)}$ で、約数の各指数は 0 から $${n}$ での指数までです。`], [`So $|D(${n})| = ${f.map(([, e]) => `(${e}+1)`).join('')} = ${v}$: the lattice is a product of ${f.length} chains.`, `したがって $|D(${n})| = ${f.map(([, e]) => `(${e}+1)`).join('')} = ${v}$ です。この束は ${f.length} 本の鎖の積です。`]],
          ...setLat(n),
        };
      }
      const ds = divisors(n).filter((d) => d < n), d = r.pick(ds), ups = factor(n).filter(([p]) => (n / d) % p === 0).map(([p]) => p);
      return {
        q: [`In the Hasse diagram of $D(${n})$, how many edges go up from the element $${d}$, that is, how many elements cover it?`, `$D(${n})$ のハッセ図で、元 $${d}$ から上へ伸びる辺は何本ですか。つまり、$${d}$ を被覆する元はいくつありますか。`],
        a: { type: 'int', v: ups.length },
        hint: ['An element covering $d$ is $dp$ for a single prime $p$, and it must still divide $n$.', '$d$ を被覆する元は、ある 1 つの素数 $p$ について $dp$ の形で、$n$ を割り切る必要があります。'],
        sol: [[`$e$ covers $d$ exactly when $e/d$ is prime, so the candidates are $${d}p$ for primes $p$ dividing $${n}/${d} = ${n / d}$.`, `$e/d$ が素数のときちょうど $e$ は $d$ を被覆するので、候補は $${n}/${d} = ${n / d}$ を割る素数 $p$ についての $${d}p$ です。`], [`Those primes are ${ups.length ? listEN(ups) : 'none'}, so ${ups.length} element${ups.length === 1 ? '' : 's'} cover${ups.length === 1 ? 's' : ''} $${d}$.`, `その素数は${ups.length ? listJA(ups) : 'ありません'}${ups.length ? 'なので' : 'から'}、$${d}$ を被覆する元は ${ups.length} 個です。`]],
        ...setLat(n),
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const n = r.pick(NICE), f = factor(n), tot = f.reduce((s, x) => s * (x[1] + 1), 1), v = f.reduce((s, [, e]) => s + (e * tot) / (e + 1), 0);
        return {
          q: [`How many edges does the Hasse diagram of $D(${n})$ have?`, `$D(${n})$ のハッセ図には辺が何本ありますか。`],
          a: { type: 'int', v },
          hint: ['Each edge raises one prime exponent by one. Count, for each prime, the divisors whose exponent of that prime can still go up.', '各辺は 1 つの素数の指数を 1 だけ上げます。素数ごとに、その素数の指数をまだ上げられる約数を数えます。'],
          sol: [[`$${n} = ${facTeX(n)}$ has $${tot}$ divisors. An edge $d \\to dp$ exists when the exponent of $p$ in $d$ is below its maximum $e_p$.`, `$${n} = ${facTeX(n)}$ の約数は $${tot}$ 個です。辺 $d \\to dp$ があるのは、$d$ での $p$ の指数が最大値 $e_p$ より小さいときです。`], [`For each prime that is a fraction $e_p/(e_p+1)$ of the divisors: $${f.map(([, e]) => `${tot}\\cdot\\frac{${e}}{${e + 1}}`).join('+')} = ${v}$ edges.`, `各素数について、それは約数の $e_p/(e_p+1)$ の割合です。$${f.map(([, e]) => `${tot}\\cdot\\frac{${e}}{${e + 1}}`).join('+')} = ${v}$ 本です。`]],
          ...setLat(n),
        };
      }
      if (form === 1) {
        const n = r.pick(NICE.filter((x) => x >= 60)), ds = divisors(n), a = r.pick(ds.filter((d) => d < n / 4)), b = r.pick(ds.filter((d) => d % a === 0 && d > a)), q = b / a, v = mob(q);
        return {
          q: [`What is the Möbius function $\\mu(${a}, ${b})$ of the divisor lattice $D(${n})$?`, `約数の束 $D(${n})$ のメビウス関数 $\\mu(${a}, ${b})$ はいくつですか。`],
          a: { type: 'int', v },
          hint: ['The interval $[a,b]$ in a divisor lattice looks exactly like $D(b/a)$.', '約数の束の区間 $[a,b]$ は $D(b/a)$ とまったく同じ形をしています。'],
          sol: [[`$[${a}, ${b}] \\cong D(${q})$ via $d \\mapsto d/${a}$, so $\\mu(${a}, ${b}) = \\mu(${q})$, the classical Möbius function.`, `$d \\mapsto d/${a}$ により $[${a}, ${b}] \\cong D(${q})$ なので、$\\mu(${a}, ${b}) = \\mu(${q})$、つまり古典的なメビウス関数です。`], [`$${q} = ${facTeX(q)}$ ${v === 0 ? 'has a square factor, so $\\mu = 0$' : `is squarefree with ${factor(q).length} prime factor${factor(q).length === 1 ? '' : 's'}, so $\\mu = (-1)^{${factor(q).length}} = ${v}$`}.`, `$${q} = ${facTeX(q)}$ は${v === 0 ? '平方因子をもつので $\\mu = 0$ です' : `平方因子をもたず素因数が ${factor(q).length} 個なので $\\mu = (-1)^{${factor(q).length}} = ${v}$ です`}。`]],
          ...setLat(n),
        };
      }
      if (form === 2) {
        const n = r.pick(NICE.filter((x) => bigOmega(x) >= 4)), R = bigOmega(n), k = r.int(1, R - 1), v = divisors(n).filter((d) => bigOmega(d) === k).length;
        return {
          q: [`How many elements of $D(${n})$ sit at rank ${k}, that is, have exactly ${k} prime factors counted with multiplicity?`, `$D(${n})$ の元のうち、階数 ${k}、つまり重複を込めてちょうど ${k} 個の素因数をもつものはいくつありますか。`],
          a: { type: 'int', v },
          hint: [`Write a divisor as a choice of exponents below those of $${facTeX(n)}$ adding up to ${k}.`, `約数を、$${facTeX(n)}$ の指数以下で和が ${k} になる指数の選び方として書きます。`],
          sol: [[`The rank of $d$ is the sum of its exponents, and the lattice has rank $${R}$ from $1$ to $${n}$.`, `$d$ の階数は指数の和で、束の階数は $1$ から $${n}$ まで $${R}$ です。`], [`Listing exponent vectors with sum ${k} gives ${v} divisors: ${divisors(n).filter((d) => bigOmega(d) === k).join(', ')}.`, `和が ${k} の指数ベクトルを列挙すると ${v} 個の約数が得られます：${divisors(n).filter((d) => bigOmega(d) === k).join('、')}。`]],
          ...setLat(n),
        };
      }
      const n = r.pick(SQF.filter((x) => x <= 360)), ds = divisors(n).filter((d) => d > 1 && d < n), d = r.pick(ds), v = n / d;
      return {
        q: [`In $D(${n})$ the bottom is $1$ and the top is $${n}$. Find the complement of $${d}$: the element $c$ with $${d} \\wedge c = 1$ and $${d} \\vee c = ${n}$.`, `$D(${n})$ の最小元は $1$、最大元は $${n}$ です。$${d}$ の補元、つまり $${d} \\wedge c = 1$ かつ $${d} \\vee c = ${n}$ を満たす元 $c$ を求めてください。`],
        a: { type: 'int', v },
        hint: ['You need $\\gcd(d,c) = 1$ and $\\operatorname{lcm}(d,c) = n$; since $n$ is squarefree, give $c$ exactly the primes $d$ lacks.', '$\\gcd(d,c) = 1$ と $\\operatorname{lcm}(d,c) = n$ が必要です。$n$ は平方因子をもたないので、$d$ にない素数をちょうど $c$ に入れます。'],
        sol: [[`$${n} = ${facTeX(n)}$ is squarefree, so $\\gcd(${d}, c) = 1$ and $\\operatorname{lcm}(${d}, c) = ${n}$ force $c = ${n}/${d}$.`, `$${n} = ${facTeX(n)}$ は平方因子をもたないので、$\\gcd(${d}, c) = 1$ と $\\operatorname{lcm}(${d}, c) = ${n}$ から $c = ${n}/${d}$ に決まります。`], [`So $c = ${v}$. For squarefree $n$ the lattice $D(n)$ is Boolean, and complements are unique because it is distributive.`, `したがって $c = ${v}$ です。平方因子をもたない $n$ では $D(n)$ はブール束で、分配的なので補元はただ一つです。`]],
        ...setLat(n),
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const k = r.int(0, 4), n = k === 0 ? r.pick(NICE) : 60, ans = [0, 1, 2, 2, 1][k];
        const opts = [['Distributive', '分配束'], ['Modular but not distributive', 'モジュラーだが分配的でない'], ['Not modular', 'モジュラーでない']];
        const name = k === 0 ? [`the divisor lattice $D(${n})$`, `約数の束 $D(${n})$`] : LATNAMES[k];
        const why = [
          ['gcd and lcm act on each prime exponent as min and max, and min and max distribute over each other; equivalently it contains neither $N_5$ nor $M_3$.', '最大公約数と最小公倍数は各素数の指数に min と max として働き、min と max は互いに分配します。同じことですが、$N_5$ も $M_3$ も含みません。'],
          ['it is $M_3$ itself: $a \\wedge (b \\vee c) = a$ while $(a \\wedge b) \\vee (a \\wedge c) = \\hat 0$. It has no pentagon, so it is modular.', 'それ自体が $M_3$ です。$a \\wedge (b \\vee c) = a$ ですが $(a \\wedge b) \\vee (a \\wedge c) = \\hat 0$ です。五角形を含まないのでモジュラーです。'],
          ['it is $N_5$ itself, and with $a < c$ the modular law fails: $a \\vee (b \\wedge c) = a$ but $(a \\vee b) \\wedge c = c$.', 'それ自体が $N_5$ で、$a < c$ についてモジュラー律が成り立ちません。$a \\vee (b \\wedge c) = a$ ですが $(a \\vee b) \\wedge c = c$ です。'],
          ['it contains a pentagon: $1|2|3|4 < 12|3|4 < 12|34$ with $13|24$ beside them, whose joins with both are $1234$ and meets are the bottom.', '五角形を含みます。$1|2|3|4 < 12|3|4 < 12|34$ と、その横の $13|24$ で、どちらとの結びも $1234$、交わりも最小元です。'],
          ['subspace lattices satisfy the modular law (dimension of a sum plus dimension of an intersection is additive), but three lines in a plane form a diamond $M_3$.', '部分空間の束はモジュラー律を満たします（和の次元と共通部分の次元の和が加法的だからです）。しかし平面内の 3 本の直線はダイヤモンド $M_3$ をなします。'],
        ][k];
        return {
          q: [`Classify ${name[0]}.`, `${name[1]}を分類してください。`],
          a: { type: 'choice', opts, v: ans, fixed: true },
          hint: ['Look for a pentagon $N_5$ (not modular) or a diamond $M_3$ (modular, not distributive) among its elements.', '元の中に五角形 $N_5$（モジュラーでない）やダイヤモンド $M_3$（モジュラーだが分配的でない）がないか探します。'],
          sol: [[`Dedekind: modular exactly when there is no $N_5$ sublattice. Birkhoff: distributive exactly when there is neither $N_5$ nor $M_3$.`, `デデキント：$N_5$ を部分束として含まないときちょうどモジュラーです。バーコフ：$N_5$ も $M_3$ も含まないときちょうど分配的です。`], [`Here ${why[0]}`, `ここでは、${why[1]}`]],
          set: { lat: k, n },
        };
      }
      if (form === 1) {
        const n = r.pick(NICE), f = factor(n), R = bigOmega(n), v = fact(R) / f.reduce((s, [, e]) => s * fact(e), 1);
        return {
          q: [`How many maximal chains does $D(${n})$ have, that is, how many ways are there to climb from $1$ to $${n}$ one prime at a time?`, `$D(${n})$ には極大鎖がいくつありますか。つまり、素数を 1 つずつ掛けて $1$ から $${n}$ まで登る方法は何通りありますか。`],
          a: { type: 'int', v },
          hint: ['A maximal chain is an ordering of the multiset of prime factors of $n$.', '極大鎖は、$n$ の素因数の多重集合の並べ方です。'],
          sol: [[`$${n} = ${facTeX(n)}$ has $${R}$ prime factors with multiplicity, and each maximal chain multiplies them in one order.`, `$${n} = ${facTeX(n)}$ は重複を込めて $${R}$ 個の素因数をもち、各極大鎖はそれらをある順序で掛けていきます。`], [`Orders of a multiset: $\\frac{${R}!}{${f.map(([, e]) => `${e}!`).join('\\,')}} = ${v}$.`, `多重集合の並べ方は $\\frac{${R}!}{${f.map(([, e]) => `${e}!`).join('\\,')}} = ${v}$ 通りです。`]],
          ...setLat(n),
        };
      }
      if (form === 2) {
        const pent = r.chance(0.5), names = pent ? ['\\hat 0', 'a', 'c', 'b', '\\hat 1'] : ['\\hat 0', 'a', 'b', 'c', '\\hat 1'];
        const leq = (i, j) => i === j || i === 0 || j === 4 || (pent && i === 1 && j === 2);
        const bound = (i, j, low) => { let best = -1; for (let k = 0; k < 5; k++) { if (low ? !(leq(k, i) && leq(k, j)) : !(leq(i, k) && leq(j, k))) continue; if (best < 0 || (low ? leq(best, k) : leq(k, best))) best = k; } return best; };
        const me = (i, j) => bound(i, j, true), jo = (i, j) => bound(i, j, false);
        let x, y, z, l, rr, tries = 0;
        do { x = r.int(1, 3); y = r.int(1, 3); z = r.int(1, 3); l = me(x, jo(y, z)); rr = jo(me(x, y), me(x, z)); } while ((l === rr || y === z) && tries++ < 60);
        const ask = r.chance(0.5), v = ask ? l : rr;
        return {
          q: [`In ${pent ? 'the pentagon $N_5$ ($\\hat 0 < a < c < \\hat 1$ and $\\hat 0 < b < \\hat 1$)' : 'the diamond $M_3$ ($\\hat 0 < a, b, c < \\hat 1$)'}, let $x = ${names[x]}$, $y = ${names[y]}$, $z = ${names[z]}$. Which element is $${ask ? 'x \\wedge (y \\vee z)' : '(x \\wedge y) \\vee (x \\wedge z)'}$?`, `${pent ? '五角形 $N_5$（$\\hat 0 < a < c < \\hat 1$、$\\hat 0 < b < \\hat 1$）' : 'ダイヤモンド $M_3$（$\\hat 0 < a, b, c < \\hat 1$）'}で、$x = ${names[x]}$、$y = ${names[y]}$、$z = ${names[z]}$ とします。$${ask ? 'x \\wedge (y \\vee z)' : '(x \\wedge y) \\vee (x \\wedge z)'}$ はどの元ですか。`],
          a: { type: 'choice', opts: names.map((s) => [`$${s}$`, `$${s}$`]), v, fixed: true },
          hint: ['Compute the inner meets and joins first, reading them off the diagram.', '内側の交わりと結びを先に、図から読み取って計算します。'],
          sol: [[`$y \\vee z = ${names[jo(y, z)]}$, so $x \\wedge (y \\vee z) = ${names[l]}$; and $x \\wedge y = ${names[me(x, y)]}$, $x \\wedge z = ${names[me(x, z)]}$, so $(x \\wedge y) \\vee (x \\wedge z) = ${names[rr]}$.`, `$y \\vee z = ${names[jo(y, z)]}$ なので $x \\wedge (y \\vee z) = ${names[l]}$ です。また $x \\wedge y = ${names[me(x, y)]}$、$x \\wedge z = ${names[me(x, z)]}$ なので $(x \\wedge y) \\vee (x \\wedge z) = ${names[rr]}$ です。`], [`The answer is $${names[v]}$, and ${l === rr ? 'the two sides agree for this triple' : 'the two sides differ: this triple witnesses that the lattice is not distributive'}.`, `答えは $${names[v]}$ で、${l === rr ? 'この 3 元では両辺が一致します' : '両辺が異なります。この 3 元が、束が分配的でないことの証拠です'}。`]],
          set: { lat: pent ? 2 : 1 },
        };
      }
      const c = r.int(0, 3), qq = r.pick([2, 3, 5, 7]);
      const cases = [
        { v: -6, set: { lat: 3 }, q: ['Compute the Möbius function $\\mu(\\hat 0, \\hat 1)$ of the lattice $\\Pi_4$ of partitions of $\\{1,2,3,4\\}$, from all singletons to the single block.', '$\\{1,2,3,4\\}$ の分割の束 $\\Pi_4$ で、すべて 1 点の分割から 1 つのブロックまでのメビウス関数 $\\mu(\\hat 0, \\hat 1)$ を計算してください。'],
          hint: ['Above the bottom there are 6 partitions with one pair joined ($\\mu = -1$), then 4 of type $123|4$ (interval $\\cong \\Pi_3 = M_3$) and 3 of type $12|34$ (interval $\\cong B_2$).', '最小元の上には、1 組だけを合わせた分割が 6 個（$\\mu = -1$）、次に $123|4$ 型が 4 個（区間は $\\Pi_3 = M_3$ と同型）、$12|34$ 型が 3 個（区間は $B_2$ と同型）あります。'],
          sol: [['The rank-2 values are $\\mu = 2$ for each $123|4$ type ($M_3$: $-(1-3)$) and $\\mu = 1$ for each $12|34$ type ($B_2$: $-(1-2)$).', '階数 2 の値は、$123|4$ 型それぞれで $\\mu = 2$（$M_3$ では $-(1-3)$）、$12|34$ 型それぞれで $\\mu = 1$（$B_2$ では $-(1-2)$）です。'], ['So $\\mu(\\hat 0, \\hat 1) = -(1 - 6 + 4\\cdot 2 + 3\\cdot 1) = -6 = (-1)^3\\,3!$, the case $n = 4$ of $\\mu(\\Pi_n) = (-1)^{n-1}(n-1)!$.', 'したがって $\\mu(\\hat 0, \\hat 1) = -(1 - 6 + 4\\cdot 2 + 3\\cdot 1) = -6 = (-1)^3\\,3!$ で、$\\mu(\\Pi_n) = (-1)^{n-1}(n-1)!$ の $n = 4$ の場合です。']] },
        { v: -8, set: { lat: 4 }, q: ['Compute the Möbius function $\\mu(0, V)$ of the lattice of subspaces of $V = \\mathbb F_2^3$.', '$V = \\mathbb F_2^3$ の部分空間の束のメビウス関数 $\\mu(0, V)$ を計算してください。'],
          hint: ['There are 7 lines and 7 planes; each plane contains 3 lines, so its interval looks like $M_3$.', '直線が 7 本、平面が 7 枚あり、各平面は 3 本の直線を含むので、その区間は $M_3$ の形です。'],
          sol: [['Each line has $\\mu = -1$; each plane has $\\mu = -(1 - 3) = 2$.', '各直線で $\\mu = -1$、各平面で $\\mu = -(1 - 3) = 2$ です。'], ['So $\\mu(0, V) = -(1 - 7 + 7\\cdot 2) = -8 = (-1)^3 2^{3}$, as the formula $(-1)^m q^{m(m-1)/2}$ predicts.', 'したがって $\\mu(0, V) = -(1 - 7 + 7\\cdot 2) = -8 = (-1)^3 2^{3}$ で、公式 $(-1)^m q^{m(m-1)/2}$ の予言どおりです。']] },
        { v: qq, q: [`Compute the Möbius function $\\mu(0, V)$ of the lattice of subspaces of the plane $V = \\mathbb F_{${qq}}^2$.`, `平面 $V = \\mathbb F_{${qq}}^2$ の部分空間の束のメビウス関数 $\\mu(0, V)$ を計算してください。`],
          hint: [`Count the lines through the origin: each is spanned by a nonzero vector, and each contains $${qq - 1}$ of them.`, `原点を通る直線を数えます。各直線は零でないベクトルで張られ、そのようなベクトルを $${qq - 1}$ 個含みます。`],
          sol: [[`There are $(${qq}^2 - 1)/(${qq} - 1) = ${qq + 1}$ lines, each with $\\mu = -1$, and nothing else between $0$ and $V$: the lattice is $M_{${qq + 1}}$.`, `直線は $(${qq}^2 - 1)/(${qq} - 1) = ${qq + 1}$ 本で、それぞれ $\\mu = -1$ です。$0$ と $V$ の間にはほかに何もなく、束は $M_{${qq + 1}}$ です。`], [`So $\\mu(0, V) = -(1 - ${qq + 1}) = ${qq}$. For $q \\ge 2$ there are at least 3 lines, so the plane already contains a diamond and is not distributive.`, `したがって $\\mu(0, V) = -(1 - ${qq + 1}) = ${qq}$ です。$q \\ge 2$ では直線が 3 本以上あるので、平面はすでにダイヤモンドを含み、分配的ではありません。`]] },
        { v: 0, q: ['Compute the Möbius function $\\mu(\\hat 0, \\hat 1)$ of the pentagon $N_5$ from its recursion, and then $\\mu(\\hat 0, c)$ for the middle element $c$ of its long side. Give $\\mu(\\hat 0, c)$.', '五角形 $N_5$ で漸化式から $\\mu(\\hat 0, \\hat 1)$ を計算し、次に長い辺の中間の元 $c$ について $\\mu(\\hat 0, c)$ を求めてください。$\\mu(\\hat 0, c)$ を答えてください。'], set: { lat: 2 },
          hint: ['On the long side $\\hat 0 < a < c$: the interval $[\\hat 0, c]$ is a chain of three elements.', '長い辺 $\\hat 0 < a < c$ では、区間 $[\\hat 0, c]$ は 3 元の鎖です。'],
          sol: [['$\\mu(\\hat 0, a) = \\mu(\\hat 0, b) = -1$, and $\\mu(\\hat 0, c) = -(1 - 1) = 0$, since only $\\hat 0$ and $a$ lie below $c$.', '$\\mu(\\hat 0, a) = \\mu(\\hat 0, b) = -1$ で、$c$ の下には $\\hat 0$ と $a$ しかないので $\\mu(\\hat 0, c) = -(1 - 1) = 0$ です。'], ['Then $\\mu(\\hat 0, \\hat 1) = -(1 - 1 - 1 + 0) = 1$. On a chain the Möbius function vanishes beyond one step, as for squares in $D(n)$.', 'すると $\\mu(\\hat 0, \\hat 1) = -(1 - 1 - 1 + 0) = 1$ です。鎖ではメビウス関数は 2 段以上離れると 0 になり、$D(n)$ の平方因子の場合と同じです。']] },
      ];
      const C = cases[c];
      return { q: C.q, a: { type: 'int', v: C.v }, hint: C.hint, sol: C.sol, ...(C.set ? { set: C.set } : {}) };
    },
  ];

  /* ---------------- ord-boolean-cube ---------------- */
  const pickN = (r) => r.int(40, 300);
  const setB = (n, N, S) => ({ set: { np: n === 4 ? 1 : 0, N, S } });
  Q['ord-boolean-cube'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const n = r.pick([3, 4]), N = pickN(r); let S; do { S = r.int(1, (1 << n) - 1); } while (popcount(S) < 2);
        const ps = primesOf(S), d = dOf(S), v = Math.floor(N / d);
        return {
          q: [`How many integers from 1 to ${N} are divisible by ${ps.length === 2 ? 'both' : 'all of'} ${listEN(ps)}?`, `1 から ${N} までの整数のうち、${listJA(ps)}のすべてで割り切れるものはいくつありますか。`],
          a: { type: 'int', v },
          hint: ['Divisible by distinct primes at once means divisible by their product.', '異なる素数すべてで割り切れることは、その積で割り切れることと同じです。'],
          sol: [[`Divisibility by ${listEN(ps)} together is divisibility by $d_S = ${d}$.`, `${listJA(ps)}のすべてで割り切れることは $d_S = ${d}$ で割り切れることです。`], [`The multiples of ${d} up to ${N} number $\\lfloor ${N}/${d} \\rfloor = ${v}$: this is the count at the vertex $S$ of the cube.`, `${N} 以下の ${d} の倍数は $\\lfloor ${N}/${d} \\rfloor = ${v}$ 個です。これが立方体の頂点 $S$ での個数です。`]],
          ...setB(n, N, S),
        };
      }
      if (form === 1) {
        const n = r.int(3, 6), U = 'abcdef'.slice(0, n).split(''); let S, T; do { S = r.int(0, (1 << n) - 1); T = r.int(0, (1 << n) - 1); } while ((S & T) !== S || S === T);
        const st = (M) => { const a = U.filter((_, i) => M & (1 << i)); return a.length ? `\\{${a.join(',')}\\}` : '\\varnothing'; }, k = popcount(T & ~S), v = k % 2 ? -1 : 1;
        return {
          q: [`In the Boolean lattice of subsets of $\\{${U.join(',')}\\}$, what is the Möbius function $\\mu(S, T)$ for $S = ${st(S)}$ and $T = ${st(T)}$?`, `$\\{${U.join(',')}\\}$ の部分集合のブール束で、$S = ${st(S)}$、$T = ${st(T)}$ のときのメビウス関数 $\\mu(S, T)$ はいくつですか。`],
          a: { type: 'int', v },
          hint: ['In a Boolean lattice $\\mu(S,T) = (-1)^{|T \\setminus S|}$ when $S \\subseteq T$.', 'ブール束では、$S \\subseteq T$ のとき $\\mu(S,T) = (-1)^{|T \\setminus S|}$ です。'],
          sol: [[`$S \\subseteq T$ and $T \\setminus S$ has ${k} element${k === 1 ? '' : 's'}; the interval $[S,T]$ is a Boolean lattice of rank ${k}.`, `$S \\subseteq T$ で、$T \\setminus S$ は ${k} 個の元をもちます。区間 $[S,T]$ は階数 ${k} のブール束です。`], [`So $\\mu(S,T) = (-1)^{${k}} = ${v}$: the product of ${k} copies of $\\mu = -1$ on a two-element chain.`, `したがって $\\mu(S,T) = (-1)^{${k}} = ${v}$ です。2 元の鎖での $\\mu = -1$ を ${k} 個掛けたものです。`]],
        };
      }
      const n = r.int(3, 7), kind = r.int(0, 2), k = r.int(1, n - 1);
      const v = kind === 0 ? binom(n, k) : kind === 1 ? n * 2 ** (n - 1) : 2 ** k;
      return {
        q: kind === 0 ? [`How many elements of rank ${k} does the Boolean lattice $B_{${n}}$ of subsets of a ${n}-element set have?`, `${n} 元集合の部分集合のブール束 $B_{${n}}$ には、階数 ${k} の元がいくつありますか。`]
          : kind === 1 ? [`How many edges does the Hasse diagram of $B_{${n}}$, the ${n}-dimensional cube, have?`, `$B_{${n}}$、つまり ${n} 次元立方体のハッセ図には辺が何本ありますか。`]
          : [`In $B_{${n}}$, how many elements lie in an interval $[S, T]$ with $|T \\setminus S| = ${k}$?`, `$B_{${n}}$ で、$|T \\setminus S| = ${k}$ の区間 $[S, T]$ には元がいくつありますか。`],
        a: { type: 'int', v },
        hint: kind === 0 ? ['Rank is size: count the subsets of that size.', '階数は大きさです。その大きさの部分集合を数えます。'] : kind === 1 ? ['Each edge adds one element to a subset that lacks it.', '各辺は、ある元を含まない部分集合にその元を 1 つ加えます。'] : ['A set between $S$ and $T$ is $S$ plus any subset of $T \\setminus S$.', '$S$ と $T$ の間の集合は、$S$ に $T \\setminus S$ の任意の部分集合を加えたものです。'],
        sol: kind === 0 ? [[`Elements of rank ${k} are the ${k}-element subsets.`, `階数 ${k} の元は ${k} 元部分集合です。`], [`There are $\\binom{${n}}{${k}} = ${v}$ of them.`, `それは $\\binom{${n}}{${k}} = ${v}$ 個あります。`]]
          : kind === 1 ? [[`An edge joins $T$ to $T \\cup \\{i\\}$ for an element $i \\notin T$, so it is a choice of $i$ (${n} ways) and of a subset $T$ of the other ${n - 1} elements.`, `辺は、$i \\notin T$ を満たす元 $i$ について $T$ と $T \\cup \\{i\\}$ を結びます。したがって辺は、$i$ の選び方（${n} 通り）と、残り ${n - 1} 元の部分集合 $T$ の選び方で決まります。`], [`That gives $${n} \\cdot 2^{${n - 1}} = ${v}$ edges.`, `辺は $${n} \\cdot 2^{${n - 1}} = ${v}$ 本です。`]]
          : [[`The interval $[S,T]$ is isomorphic to the Boolean lattice of subsets of $T \\setminus S$.`, `区間 $[S,T]$ は $T \\setminus S$ の部分集合のブール束と同型です。`], [`So it has $2^{${k}} = ${v}$ elements, and its Möbius values alternate in sign by rank.`, `したがって元は $2^{${k}} = ${v}$ 個で、そのメビウス関数の値は階数ごとに符号が交互になります。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2), n = r.pick([3, 3, 4]), N = pickN(r), ps = PR.slice(0, n);
      if (form === 0) {
        const v = none(N, n);
        return {
          q: [`How many integers from 1 to ${N} are divisible by none of ${listEN(ps)}?`, `1 から ${N} までの整数のうち、${listJA(ps)}のどれでも割り切れないものはいくつありますか。`],
          a: { type: 'int', v },
          hint: ['Inclusion and exclusion: alternate signs over all sets of primes, counting multiples of each product.', '包除原理です。素数のすべての集合について、積の倍数の個数を符号を交互にして足します。'],
          sol: [[`Möbius inversion on the Boolean lattice at $S = \\varnothing$: $${ieTeX(N, 0, n)}$.`, `$S = \\varnothing$ でのブール束上のメビウス反転です。$${ieTeX(N, 0, n)}$ です。`], [`Numerically $${ieNum(N, 0, n)} = ${v}$.`, `数値では $${ieNum(N, 0, n)} = ${v}$ です。`]],
          ...setB(n, N, 0),
        };
      }
      if (form === 1) {
        const v = N - none(N, n);
        return {
          q: [`How many integers from 1 to ${N} are divisible by at least one of ${listEN(ps)}?`, `1 から ${N} までの整数のうち、${listJA(ps)}の少なくとも 1 つで割り切れるものはいくつありますか。`],
          a: { type: 'int', v },
          hint: ['Count those divisible by none, then subtract from the total.', 'どれでも割り切れないものを数えて、全体から引きます。'],
          sol: [[`Divisible by none: $${ieNum(N, 0, n)} = ${none(N, n)}$ by inclusion and exclusion.`, `どれでも割り切れないものは、包除原理で $${ieNum(N, 0, n)} = ${none(N, n)}$ 個です。`], [`So $${N} - ${none(N, n)} = ${v}$ are divisible by at least one.`, `したがって少なくとも 1 つで割り切れるものは $${N} - ${none(N, n)} = ${v}$ 個です。`]],
          ...setB(n, N, 0),
        };
      }
      let S; do { S = r.int(1, (1 << n) - 2); } while (!S);
      const v = exactly(N, S, n), inS = primesOf(S), out = ps.filter((p) => !inS.includes(p));
      return {
        q: [`How many integers from 1 to ${N} are divisible by ${listEN(inS)} but ${out.length === 1 ? `not by ${out[0]}` : `by none of ${listEN(out)}`}?`, `1 から ${N} までの整数のうち、${listJA(inS)}${inS.length > 1 ? 'のすべて' : ''}で割り切れ、${out.length === 1 ? `${out[0]} では` : `${listJA(out)}のどれでも`}割り切れないものはいくつありますか。`],
        a: { type: 'int', v },
        hint: ['Sum over the sets $T \\supseteq S$ with sign $(-1)^{|T \\setminus S|}$ the counts $\\lfloor N/d_T \\rfloor$.', '$T \\supseteq S$ を満たす集合にわたって、$\\lfloor N/d_T \\rfloor$ を符号 $(-1)^{|T \\setminus S|}$ をつけて足します。'],
        sol: [[`Möbius inversion over the interval above $S = \\{${inS.join(',')}\\}$: $${ieTeX(N, S, n)}$.`, `$S = \\{${inS.join(',')}\\}$ より上の区間でのメビウス反転です。$${ieTeX(N, S, n)}$ です。`], [`Numerically $${ieNum(N, S, n)} = ${v}$.`, `数値では $${ieNum(N, S, n)} = ${v}$ です。`]],
        ...setB(n, N, S),
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const k = r.int(2, 4), ps = r.sample(PR, k).sort((a, b) => a - b), P = ps.reduce((s, p) => s * p, 1), num = ps.reduce((s, p) => s * (p - 1), 1), g = gcd(num, P);
        return {
          q: [`Let $n$ be a multiple of ${P}. As a formula in $n$, how many integers from 1 to $n$ are divisible by none of ${listEN(ps)}?`, `$n$ を ${P} の倍数とします。1 から $n$ までの整数のうち、${listJA(ps)}のどれでも割り切れないものの個数を $n$ の式で表してください。`],
          a: { type: 'expr', v: `${num / g}*n/${P / g}`, vars: ['n'], dom: { n: [30, 400] } },
          hint: ['When $d$ divides $n$, $\\lfloor n/d \\rfloor = n/d$ exactly, and the alternating sum factors.', '$d$ が $n$ を割るとき $\\lfloor n/d \\rfloor = n/d$ がちょうど成り立ち、交代和は因数分解できます。'],
          sol: [[`Every $d_T$ divides $n$, so the inclusion and exclusion sum is $n\\sum_T (-1)^{|T|}/d_T$.`, `どの $d_T$ も $n$ を割るので、包除原理の和は $n\\sum_T (-1)^{|T|}/d_T$ です。`], [`That sum factors as $n${ps.map((p) => `\\left(1-\\frac1{${p}}\\right)`).join('')} = \\frac{${num}}{${P}}\\,n$, the density of integers prime to ${P}, which is $\\varphi(${P})/${P}$.`, `この和は $n${ps.map((p) => `\\left(1-\\frac1{${p}}\\right)`).join('')} = \\frac{${num}}{${P}}\\,n$ と因数分解され、${P} と互いに素な整数の密度 $\\varphi(${P})/${P}$ を表します。`]],
        };
      }
      if (form === 1) {
        const m = r.int(4, 8); let v = 0; for (let k = 0; k <= m; k++) v += ((k % 2 ? -1 : 1) * fact(m)) / fact(k);
        v = Math.round(v);
        return {
          q: [`How many permutations of $\\{1,\\dots,${m}\\}$ fix no point (derangements)?`, `$\\{1,\\dots,${m}\\}$ の置換のうち、どの点も動かさないものがない置換（完全順列）はいくつありますか。`],
          a: { type: 'int', v },
          hint: ['Let $A_i$ be the permutations fixing $i$. A set $T$ of fixed points leaves $(m - |T|)!$ permutations; apply inclusion and exclusion over the Boolean lattice of $T$.', '$A_i$ を $i$ を固定する置換の集合とします。固定点の集合 $T$ に対して置換は $(m - |T|)!$ 個残ります。$T$ のブール束上で包除原理を使います。'],
          sol: [[`$D_{${m}} = \\sum_{k=0}^{${m}} (-1)^k \\binom{${m}}{k} (${m}-k)! = ${m}!\\sum_{k=0}^{${m}} \\frac{(-1)^k}{k!}$.`, `$D_{${m}} = \\sum_{k=0}^{${m}} (-1)^k \\binom{${m}}{k} (${m}-k)! = ${m}!\\sum_{k=0}^{${m}} \\frac{(-1)^k}{k!}$ です。`], [`This equals ${v}, the nearest integer to $${m}!/e$.`, `これは ${v} で、$${m}!/e$ に最も近い整数です。`]],
        };
      }
      if (form === 2) {
        const k = r.int(2, 4), m = r.int(k + 1, k + 3); let v = 0; for (let j = 0; j <= k; j++) v += (j % 2 ? -1 : 1) * binom(k, j) * (k - j) ** m;
        return {
          q: [`How many functions from a ${m}-element set onto a ${k}-element set are surjective?`, `${m} 元集合から ${k} 元集合への写像のうち、全射であるものはいくつありますか。`],
          a: { type: 'int', v },
          hint: ['For a set $J$ of missed values there are $(k - |J|)^m$ functions avoiding them; invert over the Boolean lattice of $J$.', '値の集合 $J$ を取らない写像は $(k - |J|)^m$ 個あります。$J$ のブール束上で反転します。'],
          sol: [[`Surjections $= \\sum_{j=0}^{${k}} (-1)^j \\binom{${k}}{j} (${k}-j)^{${m}}$.`, `全射の個数は $\\sum_{j=0}^{${k}} (-1)^j \\binom{${k}}{j} (${k}-j)^{${m}}$ です。`], [`Evaluating: $${Array.from({ length: k }, (_, j) => `${j === 0 ? '' : j % 2 ? '-' : '+'}${binom(k, j)}\\cdot ${k - j}^{${m}}`).join('')} = ${v}$.`, `計算すると $${Array.from({ length: k }, (_, j) => `${j === 0 ? '' : j % 2 ? '-' : '+'}${binom(k, j)}\\cdot ${k - j}^{${m}}`).join('')} = ${v}$ です。`]],
        };
      }
      const ps = r.sample([2, 3, 5, 7, 11, 13], 3).sort((a, b) => a - b), es = ps.map(() => r.int(1, 2)), m = ps.reduce((s, p, i) => s * p ** es[i], 1);
      if (m > 4000) { const mm = ps[0] * ps[1] * ps[2]; return { q: [`Use inclusion and exclusion to compute Euler's $\\varphi(${mm})$, the number of integers from 1 to ${mm} prime to ${mm}.`, `包除原理を使って、オイラーの $\\varphi(${mm})$、つまり 1 から ${mm} までで ${mm} と互いに素な整数の個数を求めてください。`], a: { type: 'int', v: ps.reduce((s, p) => s * (p - 1), 1) }, hint: ['Exclude multiples of each prime factor, add back multiples of pairs, and so on.', '各素因数の倍数を除き、2 つの積の倍数を足し戻し、以下同様にします。'], sol: [[`$\\varphi(${mm}) = ${mm}${ps.map((p) => `\\left(1-\\frac1{${p}}\\right)`).join('')}$.`, `$\\varphi(${mm}) = ${mm}${ps.map((p) => `\\left(1-\\frac1{${p}}\\right)`).join('')}$ です。`], [`$= ${ps.map((p) => p - 1).join('\\cdot ')} = ${ps.reduce((s, p) => s * (p - 1), 1)}$.`, `$= ${ps.map((p) => p - 1).join('\\cdot ')} = ${ps.reduce((s, p) => s * (p - 1), 1)}$ です。`]] }; }
      const v = ps.reduce((s, p, i) => s * p ** (es[i] - 1) * (p - 1), 1);
      return {
        q: [`Use inclusion and exclusion to compute Euler's $\\varphi(${m})$, where $${m} = ${facTeX(m)}$.`, `包除原理を使って、オイラーの $\\varphi(${m})$ を求めてください。ここで $${m} = ${facTeX(m)}$ です。`],
        a: { type: 'int', v },
        hint: ['Only the distinct primes matter: exclude multiples of each, add back multiples of each pair, subtract multiples of all three.', '効くのは異なる素数だけです。それぞれの倍数を除き、2 つずつの積の倍数を足し戻し、3 つすべての積の倍数を引きます。'],
        sol: [[`The Boolean lattice of $\\{${ps.join(',')}\\}$ gives $\\varphi(${m}) = ${m}\\sum_{T}\\frac{(-1)^{|T|}}{d_T} = ${m}${ps.map((p) => `\\left(1-\\frac1{${p}}\\right)`).join('')}$.`, `$\\{${ps.join(',')}\\}$ のブール束から $\\varphi(${m}) = ${m}\\sum_{T}\\frac{(-1)^{|T|}}{d_T} = ${m}${ps.map((p) => `\\left(1-\\frac1{${p}}\\right)`).join('')}$ です。`], [`So $\\varphi(${m}) = ${v}$.`, `したがって $\\varphi(${m}) = ${v}$ です。`]],
      };
    },
  ];

  /* ---------------- ord-chains-antichains ---------------- */
  const ptsTeX = (P) => P.map(([a, b]) => `(${a},${b})`).join(',\\ ');
  const randPts = (r, n) => { const P = []; const used = new Set(); while (P.length < n) { const a = r.int(1, 9), b = r.int(1, 9), k = `${a},${b}`; if (!used.has(k)) { used.add(k); P.push([a, b]); } } return P; };
  const le = (p, q) => p[0] <= q[0] && p[1] <= q[1];
  Q['ord-chains-antichains'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const n = r.int(6, 8), s = randPerm(r, n), w = lisSeq(s);
        return {
          q: [`The points $(i, \\sigma(i))$ of the permutation $\\sigma = ${permTeX(s)}$ are ordered by $(x,y) \\le (x',y')$ when $x \\le x'$ and $y \\le y'$. How many elements does a longest chain have?`, `置換 $\\sigma = ${permTeX(s)}$ の点 $(i, \\sigma(i))$ に、$x \\le x'$ かつ $y \\le y'$ のとき $(x,y) \\le (x',y')$ という順序を入れます。最長の鎖は何個の元をもちますか。`],
          a: { type: 'int', v: w.length },
          hint: ['A chain is a set of points that rise from left to right: an increasing subsequence.', '鎖は左から右へ上がっていく点の集まり、つまり増加部分列です。'],
          sol: [[`Chains are increasing subsequences of $${permTeX(s)}$; one longest is $${permTeX(w)}$.`, `鎖は $${permTeX(s)}$ の増加部分列です。最長のものの一つは $${permTeX(w)}$ です。`], [`So the height is ${w.length}, and by Mirsky the points split into ${w.length} antichains (decreasing subsequences) and no fewer.`, `したがって高さは ${w.length} で、ミルスキーの定理により、点は ${w.length} 個の反鎖（減少部分列）に分けられ、それより少なくはできません。`]],
        };
      }
      if (form === 1) {
        let p, q; do { p = [r.int(1, 9), r.int(1, 9)]; q = [r.int(1, 9), r.int(1, 9)]; } while (p[0] === q[0] && p[1] === q[1]);
        const v = le(p, q) ? 0 : le(q, p) ? 1 : 2;
        return {
          q: [`In the product order on the plane, how are $p = (${p[0]},${p[1]})$ and $q = (${q[0]},${q[1]})$ related?`, `平面の積順序で、$p = (${p[0]},${p[1]})$ と $q = (${q[0]},${q[1]})$ はどのような関係にありますか。`],
          a: { type: 'choice', opts: [['$p < q$', '$p < q$'], ['$q < p$', '$q < p$'], ['They are incomparable', '比較できない']], v, fixed: true },
          hint: ['Compare both coordinates: one point is below the other only if it is lower or equal in each.', '両方の座標を比べます。一方が他方より下になるのは、どちらの座標でも小さいか等しいときだけです。'],
          sol: [[`$${p[0]} ${p[0] <= q[0] ? '\\le' : '>'} ${q[0]}$ and $${p[1]} ${p[1] <= q[1] ? '\\le' : '>'} ${q[1]}$.`, `$${p[0]} ${p[0] <= q[0] ? '\\le' : '>'} ${q[0]}$ かつ $${p[1]} ${p[1] <= q[1] ? '\\le' : '>'} ${q[1]}$ です。`], [v === 2 ? 'The coordinates disagree, so neither point is below the other: in a partial order, unlike a total order, some pairs are incomparable.' : `Both coordinates point the same way, so ${v === 0 ? '$p < q$' : '$q < p$'}.`, v === 2 ? '座標の大小が食い違うので、どちらも他方の下にはありません。全順序と違い、半順序では比較できない組があります。' : `両方の座標が同じ向きなので ${v === 0 ? '$p < q$' : '$q < p$'} です。`]],
        };
      }
      const h = r.int(2, 6), n = r.int(h + 3, 40), v = Math.ceil(n / h);
      return {
        q: [`A poset has ${n} elements and no chain with more than ${h} elements. What is the largest size of an antichain it is guaranteed to contain?`, `ある半順序集合は ${n} 個の元をもち、${h} 個より多くの元をもつ鎖はありません。必ず含まれる反鎖の大きさは、最大でいくつと保証できますか。`],
        a: { type: 'int', v },
        hint: ['Mirsky: the elements split into as many antichains as the length of a longest chain.', 'ミルスキーの定理：元は、最長の鎖の長さと同じ個数の反鎖に分けられます。'],
        sol: [[`The levels give at most ${h} antichains covering all ${n} elements.`, `レベルによって、${n} 個の元すべてを高々 ${h} 個の反鎖で覆えます。`], [`By pigeonhole one of them has at least $\\lceil ${n}/${h} \\rceil = ${v}$ elements, and ${h} chains of sizes as equal as possible show no larger antichain is guaranteed.`, `鳩の巣原理により、そのうち一つは少なくとも $\\lceil ${n}/${h} \\rceil = ${v}$ 個の元をもちます。大きさをできるだけそろえた ${h} 本の鎖の例から、これより大きな反鎖は保証されません。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const n = r.int(6, 8), s = randPerm(r, n), d = lisSeq(s.map((x) => -x)).map((x) => -x);
        return {
          q: [`For the points $(i, \\sigma(i))$ of $\\sigma = ${permTeX(s)}$ under the product order, what is the fewest number of chains (increasing subsequences) that together contain every point?`, `$\\sigma = ${permTeX(s)}$ の点 $(i, \\sigma(i))$ に積順序を入れたとき、すべての点を含む鎖（増加部分列）の最小本数はいくつですか。`],
          a: { type: 'int', v: d.length },
          hint: ['Dilworth: the fewest chains equals the largest antichain, here a longest decreasing subsequence.', 'ディルワースの定理：鎖の最小本数は最大の反鎖の大きさに等しく、ここでは最長の減少部分列です。'],
          sol: [[`Antichains are decreasing subsequences; a longest one is $${permTeX(d)}$, with ${d.length} points, and no chain can hold two of them.`, `反鎖は減少部分列です。最長のものの一つは ${d.length} 点の $${permTeX(d)}$ で、どの鎖もそのうち 2 点を含めません。`], [`So at least ${d.length} chains are needed, and by Dilworth's theorem ${d.length} suffice.`, `したがって少なくとも ${d.length} 本の鎖が必要で、ディルワースの定理により ${d.length} 本で足ります。`]],
        };
      }
      if (form === 1) {
        const n = r.int(6, 9), P = randPts(r, n), mx = P.filter((p) => !P.some((q) => q !== p && le(p, q)));
        return {
          q: [`How many maximal elements does the set $\\{${ptsTeX(P)}\\}$ have under the product order?`, `積順序のもとで、集合 $\\{${ptsTeX(P)}\\}$ には極大元がいくつありますか。`],
          a: { type: 'int', v: mx.length },
          hint: ['A point is maximal when no other point is at least as large in both coordinates.', '両方の座標で同じかそれ以上の点がほかにないとき、その点は極大です。'],
          sol: [[`The maximal points are $${ptsTeX(mx)}$: each has no other point to its upper right.`, `極大な点は $${ptsTeX(mx)}$ で、どれも右上にほかの点がありません。`], [`So there are ${mx.length}. They form an antichain (the Pareto front), and every chain climbs to one of them.`, `したがって ${mx.length} 個です。これらは反鎖（パレート前線）をなし、どの鎖も登っていくとそのどれかに着きます。`]],
        };
      }
      const w = r.int(2, 6), n = r.int(w + 3, 40), v = Math.ceil(n / w);
      return {
        q: [`A poset with ${n} elements has no antichain with more than ${w} elements. How long a chain must it contain?`, `${n} 個の元をもつ半順序集合には、${w} 個より多くの元をもつ反鎖がありません。少なくとも何個の元をもつ鎖を含みますか。`],
        a: { type: 'int', v },
        hint: ['Dilworth: it is covered by $w$ chains.', 'ディルワースの定理：$w$ 本の鎖で覆われます。'],
        sol: [[`By Dilworth's theorem the ${n} elements lie in at most ${w} chains.`, `ディルワースの定理により、${n} 個の元は高々 ${w} 本の鎖に入ります。`], [`One chain has at least $\\lceil ${n}/${w} \\rceil = ${v}$ elements.`, `そのうち 1 本は少なくとも $\\lceil ${n}/${w} \\rceil = ${v}$ 個の元をもちます。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.int(3, 8), b = r.int(3, 8), v = (a - 1) * (b - 1) + 1;
        return {
          q: [`What is the smallest $n$ such that every sequence of $n$ distinct real numbers has an increasing subsequence of length ${a} or a decreasing subsequence of length ${b}?`, `相異なる $n$ 個の実数からなるどの列も、長さ ${a} の増加部分列か長さ ${b} の減少部分列をもつような、最小の $n$ はいくつですか。`],
          a: { type: 'int', v },
          hint: ['Read the sequence as points $(i, s_i)$: chains are increasing runs, antichains decreasing ones, and $n \\le w\\,h$.', '列を点 $(i, s_i)$ と見ます。鎖は増加部分列、反鎖は減少部分列で、$n \\le w\\,h$ です。'],
          sol: [[`If the height is at most ${a - 1} and the width at most ${b - 1}, Mirsky gives $n \\le ${a - 1}\\cdot ${b - 1} = ${(a - 1) * (b - 1)}$. So $n = ${v}$ forces one of them.`, `高さが ${a - 1} 以下で幅が ${b - 1} 以下なら、ミルスキーの定理から $n \\le ${a - 1}\\cdot ${b - 1} = ${(a - 1) * (b - 1)}$ です。したがって $n = ${v}$ ならどちらかが必ず現れます。`], [`It is sharp: ${b - 1} decreasing blocks of ${a - 1} increasing terms each give ${(a - 1) * (b - 1)} terms with neither (Erdős and Szekeres).`, `これは最良です。${a - 1} 項の増加ブロックを ${b - 1} 個、減少する順に並べると、どちらももたない ${(a - 1) * (b - 1)} 項の列ができます（エルデシュとセケレシュ）。`]],
        };
      }
      if (form === 1) {
        const m = r.int(3, 10), v = binom(m, Math.floor(m / 2));
        return {
          q: [`What is the width of the Boolean lattice $B_{${m}}$, the largest family of subsets of a ${m}-element set in which no set contains another?`, `ブール束 $B_{${m}}$ の幅、つまり ${m} 元集合の部分集合族で、どの集合もほかの集合を含まないもののうち最大のものの大きさはいくつですか。`],
          a: { type: 'int', v },
          hint: ['Sperner: a middle rank is a largest antichain. Every maximal chain meets an antichain at most once.', 'シュペルナーの定理：真ん中の階数が最大の反鎖です。どの極大鎖も反鎖とは高々 1 回しか交わりません。'],
          sol: [[`A $k$-set lies on $k!(${m}-k)!$ of the $${m}!$ maximal chains, at least $\\lfloor ${m}/2 \\rfloor!\\,\\lceil ${m}/2 \\rceil!$, and the chains through an antichain are distinct, so $|A| \\le ${m}!/(\\lfloor ${m}/2\\rfloor!\\lceil ${m}/2\\rceil!)$ (the LYM argument).`, `$k$ 元集合は $${m}!$ 本の極大鎖のうち $k!(${m}-k)!$ 本に乗り、これは $\\lfloor ${m}/2 \\rfloor!\\,\\lceil ${m}/2 \\rceil!$ 以上です。反鎖を通る鎖はすべて異なるので $|A| \\le ${m}!/(\\lfloor ${m}/2\\rfloor!\\lceil ${m}/2\\rceil!)$ です（LYM の議論）。`], [`The middle rank attains it: the width is $\\binom{${m}}{${Math.floor(m / 2)}} = ${v}$.`, `真ん中の階数がこれを達成するので、幅は $\\binom{${m}}{${Math.floor(m / 2)}} = ${v}$ です。`]],
        };
      }
      const n = r.pick(NICE), R = bigOmega(n), counts = Array(R + 1).fill(0); for (const d of divisors(n)) counts[bigOmega(d)]++;
      const w = Math.max(...counts);
      return {
        q: [`For the divisor lattice $D(${n})$, give its height (the number of elements in a longest chain) and its width (the size of a largest antichain).`, `約数の束 $D(${n})$ について、高さ（最長の鎖の元の個数）と幅（最大の反鎖の大きさ）を答えてください。`],
        a: { type: 'tuple', v: [R + 1, w], labels: ['$h$', '$w$'] },
        hint: ['A longest chain multiplies in one prime at a time. For the width, the largest rank is an antichain, and for divisor lattices it is a largest one (de Bruijn, Tengbergen and Kruyswijk).', '最長の鎖は素数を 1 つずつ掛けていきます。幅については、最も大きい階数が反鎖で、約数の束ではそれが最大の反鎖です（ド・ブライン、テンベルゲン、クライスウェイク）。'],
        sol: [[`$${n} = ${facTeX(n)}$ has ${R} prime factors with multiplicity, so a longest chain has ${R + 1} elements.`, `$${n} = ${facTeX(n)}$ は重複を込めて ${R} 個の素因数をもつので、最長の鎖は ${R + 1} 個の元をもちます。`], [`The ranks have sizes ${counts.join(', ')}; the largest is ${w}, and that is the width.`, `各階数の大きさは ${counts.join('、')} で、最大は ${w} です。これが幅です。`]],
      };
    },
  ];
})();
