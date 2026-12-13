'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { frac } = P.util;

  /* ---------- shared mathematics (independent of the topic module) ---------- */
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const lcm = (a, b) => (a / gcd(a, b)) * b;
  const divisors = (m) => { const d = []; for (let i = 1; i <= m; i++) if (m % i === 0) d.push(i); return d; };
  const mobius = (m) => { let r = 1; for (let p = 2; p * p <= m; p++) if (m % p === 0) { m /= p; if (m % p === 0) return 0; r = -r; } return m > 1 ? -r : r; };
  const irr = (p, d) => divisors(d).reduce((s, e) => s + mobius(d / e) * p ** e, 0) / d;
  const phi = (m) => { let r = 0; for (let k = 1; k <= m; k++) if (gcd(k, m) === 1) r++; return r; };
  const sqfree = (k) => { for (let p = 2; p * p <= k; p++) while (k % (p * p) === 0) k /= p * p; return k; };
  // a polynomial c[k] x^k as TeX, highest power first
  const poly = (c, v = 'x') => {
    let s = '';
    for (let k = c.length - 1; k >= 0; k--) {
      const a = c[k]; if (!a) continue;
      const mono = k === 0 ? '' : k === 1 ? v : `${v}^{${k}}`, mag = Math.abs(a), coef = mono && mag === 1 ? '' : String(mag);
      s += (a < 0 ? '-' : s ? '+' : '') + coef + mono;
    }
    return s || '0';
  };
  // the same polynomial as a plain expression for the answer checker
  const polyExpr = (c) => c.map((a, k) => (a ? `${a < 0 ? '-' : '+'}${Math.abs(a)}*x^${k}` : '')).join('').replace(/^\+/, '') || '0';
  const pmul = (A, B) => { const r = new Array(A.length + B.length - 1).fill(0); A.forEach((a, i) => B.forEach((b, j) => { r[i + j] += a * b; })); return r; };
  const padd = (A, B) => Array.from({ length: Math.max(A.length, B.length) }, (_, i) => (A[i] || 0) + (B[i] || 0));
  const pscale = (A, k) => A.map((a) => a * k);
  const ppow = (A, k) => { let r = [1]; for (let i = 0; i < k; i++) r = pmul(r, A); return r; };
  const trim = (A) => { const r = A.slice(); while (r.length > 1 && !r[r.length - 1]) r.pop(); return r; };
  // sum c_k (x - a)^k / b^k ... used to substitute x -> (x - a)/b in a cubic and clear denominators: b^3 f((x - a)/b)
  const shiftScale = (f, a, b) => { let r = [0]; f.forEach((c, k) => { r = padd(r, pscale(pmul(ppow([-a, 1], k), [b ** (f.length - 1 - k)]), c)); }); return trim(r); };

  /* finite fields: the same construction as the experiment (first primitive monic polynomial) */
  const GFL = [[2, 2], [2, 3], [3, 2], [2, 4], [5, 2], [3, 3], [2, 5], [7, 2]];
  const GFC = {};
  function gf(fi) {
    if (GFC[fi]) return GFC[fi];
    const [p, n] = GFL[fi], q = p ** n, m = q - 1;
    const digits = (e) => { const d = []; for (let k = 0; k < n; k++) { d.push(e % p); e = Math.floor(e / p); } return d; };
    const code = (d) => d.reduceRight((s, x) => s * p + x, 0);
    for (let fc = 1; fc < q; fc++) {
      const c = digits(fc); if (c[0] === 0) continue;
      const exp = [], log = new Array(q).fill(-1); let d = digits(1), good = true;
      for (let i = 0; i < m; i++) {
        const e = code(d); if (log[e] >= 0) { good = false; break; }
        log[e] = i; exp.push(e);
        const top = d[n - 1], nx = [0, ...d.slice(0, n - 1)]; d = nx.map((x, k) => (((x - top * c[k]) % p) + p) % p);
      }
      if (!good || code(d) !== 1) continue;
      const tex = (e) => poly(digits(e), '\\alpha');
      return (GFC[fi] = { fi, p, n, q, m, f: [...c, 1], exp, log, digits, tex, ftex: poly([...c, 1], '\\alpha') });
    }
    return null;
  }
  const gfIndex = (p, n) => GFL.findIndex(([a, b]) => a === p && b === n);
  const frob = (F, i) => (F.p * i) % F.m;
  const orbit = (F, i) => { const o = [i]; let j = frob(F, i); while (j !== i) { o.push(j); j = frob(F, j); } return o; };

  /* the towers of the experiment */
  const TW = [
    { top: 0, L: '\\mathbb Q(\\sqrt2,\\sqrt3)', n: 4, subs: [[1, '\\mathbb Q(\\sqrt2)', 2], [2, '\\mathbb Q(\\sqrt3)', 2], [3, '\\mathbb Q(\\sqrt6)', 2]] },
    { top: 1, L: '\\mathbb Q(\\sqrt2,\\sqrt[3]{2})', n: 6, subs: [[1, '\\mathbb Q(\\sqrt2)', 2], [2, '\\mathbb Q(\\sqrt[3]{2})', 3]] },
    { top: 2, L: '\\mathbb Q(\\sqrt[3]{2},\\omega)', n: 6, subs: [[1, '\\mathbb Q(\\omega)', 2], [2, '\\mathbb Q(\\sqrt[3]{2})', 3], [3, '\\mathbb Q(\\omega\\sqrt[3]{2})', 3], [4, '\\mathbb Q(\\omega^2\\sqrt[3]{2})', 3]] },
    { top: 3, L: '\\mathbb Q(\\sqrt[4]{2})', n: 4, subs: [[1, '\\mathbb Q(\\sqrt2)', 2]] },
  ];
  const SQF = [2, 3, 5, 6, 7, 10, 11, 13, 14, 15];
  const root = (k, a) => (k === 2 ? `\\sqrt{${a}}` : `\\sqrt[${k}]{${a}}`);

  /* ---------------- fe-tower ---------------- */
  Q['fe-tower'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.int(2, 7), b = r.int(2, 7);
        return {
          q: [`Fields $\\mathbb Q\\subset K\\subset L$ satisfy $[K:\\mathbb Q]=${b}$ and $[L:K]=${a}$. What is $[L:\\mathbb Q]$?`, `体 $\\mathbb Q\\subset K\\subset L$ が $[K:\\mathbb Q]=${b}$、$[L:K]=${a}$ を満たします。$[L:\\mathbb Q]$ はいくつですか。`],
          a: { type: 'int', v: a * b },
          hint: ['Degrees multiply along a tower.', '次数は塔に沿って掛け算されます。'],
          sol: [[`A basis of $L$ over $\\mathbb Q$ is given by the $${b}\\cdot${a}$ products $d_ie_j$ of a basis $d_i$ of $K/\\mathbb Q$ and a basis $e_j$ of $L/K$.`, `$K/\\mathbb Q$ の基底 $d_i$ と $L/K$ の基底 $e_j$ の積 $d_ie_j$ の $${b}\\cdot${a}$ 個が、$L$ の $\\mathbb Q$ 上の基底になります。`], [`So $[L:\\mathbb Q]=[L:K][K:\\mathbb Q]=${a}\\cdot${b}=${a * b}$.`, `したがって $[L:\\mathbb Q]=[L:K][K:\\mathbb Q]=${a}\\cdot${b}=${a * b}$ です。`]],
        };
      }
      if (form === 1) {
        const k = r.int(2, 7), a = r.pick([2, 3, 5, 7, 11]);
        return {
          q: [`What is the degree $[\\mathbb Q(${root(k, a)}):\\mathbb Q]$?`, `次数 $[\\mathbb Q(${root(k, a)}):\\mathbb Q]$ はいくつですか。`],
          a: { type: 'int', v: k },
          hint: ['Find the minimal polynomial: is $x^n-p$ irreducible for a prime $p$?', '最小多項式を求めます。素数 $p$ について $x^n-p$ は既約でしょうか。'],
          sol: [[`$${root(k, a)}$ is a root of $x^{${k}}-${a}$, which is irreducible over $\\mathbb Q$ by Eisenstein's criterion at the prime $${a}$.`, `$${root(k, a)}$ は $x^{${k}}-${a}$ の根で、この多項式は素数 $${a}$ についてのアイゼンシュタインの判定法により $\\mathbb Q$ 上既約です。`], [`So it is the minimal polynomial, and the degree of the extension is its degree, $${k}$, with basis $1,${root(k, a)},\\dots$ up to the power $${k - 1}$.`, `したがってこれが最小多項式で、拡大の次数はその次数 $${k}$ です。基底は $1,${root(k, a)},\\dots$ の $${k - 1}$ 乗までです。`]],
        };
      }
      const T0 = r.pick(TW), s = r.pick(T0.subs);
      return {
        q: [`In the tower $\\mathbb Q\\subset ${s[1]}\\subset ${T0.L}$, how many products $d_ie_j$ does the product basis have?`, `塔 $\\mathbb Q\\subset ${s[1]}\\subset ${T0.L}$ で、積の基底 $d_ie_j$ はいくつの元からなりますか。`],
        a: { type: 'int', v: T0.n },
        hint: ['Count the rows and the columns of the grid.', '格子の行と列の数を数えます。'],
        sol: [[`There are $[K:\\mathbb Q]=${s[2]}$ rows $d_i$ and $[L:K]=${T0.n / s[2]}$ columns $e_j$.`, `行 $d_i$ は $[K:\\mathbb Q]=${s[2]}$ 個、列 $e_j$ は $[L:K]=${T0.n / s[2]}$ 個です。`], [`So there are $${s[2]}\\cdot${T0.n / s[2]}=${T0.n}=[L:\\mathbb Q]$ products, a basis of $L$ over $\\mathbb Q$.`, `したがって積は $${s[2]}\\cdot${T0.n / s[2]}=${T0.n}=[L:\\mathbb Q]$ 個で、$L$ の $\\mathbb Q$ 上の基底になります。`]],
        set: { top: T0.top, mid: s[0] },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        let a = r.pick(SQF), b = r.pick(SQF); while (b === a) b = r.pick(SQF);
        // sometimes the second radicand is a times a square, so its root is already in Q(sqrt a)
        const k = r.pick([2, 3]), b2 = r.chance(0.35) ? a * k * k : b, eq = sqfree(b2) === a, d = eq ? 2 : 4;
        return {
          q: [`What is $[\\mathbb Q(\\sqrt{${a}},\\sqrt{${b2}}):\\mathbb Q]$?`, `$[\\mathbb Q(\\sqrt{${a}},\\sqrt{${b2}}):\\mathbb Q]$ はいくつですか。`],
          a: { type: 'int', v: d },
          hint: ['Is the second square root already in $\\mathbb Q(\\sqrt a)$? Its elements are $u+v\\sqrt a$.', '2 番目の平方根はすでに $\\mathbb Q(\\sqrt a)$ に入っていますか。その元は $u+v\\sqrt a$ の形です。'],
          sol: eq
            ? [[`$\\sqrt{${b2}}=${k}\\sqrt{${a}}$ already lies in $\\mathbb Q(\\sqrt{${a}})$.`, `$\\sqrt{${b2}}=${k}\\sqrt{${a}}$ はすでに $\\mathbb Q(\\sqrt{${a}})$ に入っています。`], [`So the field is $\\mathbb Q(\\sqrt{${a}})$, of degree $2$: adjoining a second root changed nothing.`, `したがってこの体は $\\mathbb Q(\\sqrt{${a}})$ で次数は $2$ です。2 番目の根を添加しても何も変わりません。`]]
            : [[`If $\\sqrt{${b2}}=u+v\\sqrt{${a}}$ with $u,v\\in\\mathbb Q$, squaring gives $2uv=0$, so $${b2}$ would be $u^2$ or $${a}v^2$; neither is possible because $${b2}$ and $${a * b2}$ are not squares.`, `$\\sqrt{${b2}}=u+v\\sqrt{${a}}$（$u,v\\in\\mathbb Q$）なら、2 乗して $2uv=0$ となり、$${b2}$ は $u^2$ か $${a}v^2$ になるはずです。$${b2}$ も $${a * b2}$ も平方数でないので、どちらも不可能です。`], [`So $[\\mathbb Q(\\sqrt{${a}},\\sqrt{${b2}}):\\mathbb Q(\\sqrt{${a}})]=2$, and by the tower law the degree is $2\\cdot2=4$.`, `したがって $[\\mathbb Q(\\sqrt{${a}},\\sqrt{${b2}}):\\mathbb Q(\\sqrt{${a}})]=2$ で、塔の法則から次数は $2\\cdot2=4$ です。`]],
          ...(a === 2 && b2 === 3 ? { set: { top: 0, mid: 1 } } : {}),
        };
      }
      if (form === 1) {
        const r1 = r.int(2, 6), r2 = r.int(2, 6), N = lcm(r1, r2);
        return {
          q: [`What is $[\\mathbb Q(${root(r1, 2)},${root(r2, 2)}):\\mathbb Q]$?`, `$[\\mathbb Q(${root(r1, 2)},${root(r2, 2)}):\\mathbb Q]$ はいくつですか。`],
          a: { type: 'int', v: N },
          hint: ['Both roots are powers of one root of $2$.', '二つの根はどちらも 2 の一つのべき根の累乗です。'],
          sol: [[`With $t=${root(N, 2)}$ we have $${root(r1, 2)}=t^{${N / r1}}$ and $${root(r2, 2)}=t^{${N / r2}}$, so the field lies in $\\mathbb Q(t)$, of degree $${N}$ since $x^{${N}}-2$ is irreducible.`, `$t=${root(N, 2)}$ とおくと $${root(r1, 2)}=t^{${N / r1}}$、$${root(r2, 2)}=t^{${N / r2}}$ なので、この体は $\\mathbb Q(t)$ に含まれます。$x^{${N}}-2$ は既約なので $\\mathbb Q(t)$ の次数は $${N}$ です。`], [`Conversely the degree is divisible by $${r1}$ and $${r2}$, hence by $\\operatorname{lcm}(${r1},${r2})=${N}$, so the field is all of $\\mathbb Q(t)$ and the degree is $${N}$.`, `逆に次数は $${r1}$ と $${r2}$ で割り切れるので $\\operatorname{lcm}(${r1},${r2})=${N}$ でも割り切れ、この体は $\\mathbb Q(t)$ 全体で、次数は $${N}$ です。`]],
          ...((r1 === 2 && r2 === 3) || (r1 === 3 && r2 === 2) ? { set: { top: 1, mid: r1 === 2 ? 1 : 2 } } : {}),
        };
      }
      const A = r.int(0, 1), B = r.int(0, 2), e = 3 * A + 2 * B, c = 2 ** Math.floor(e / 6), k = e % 6;
      const dt = ['1', '\\sqrt2'][A], et = ['1', '\\sqrt[3]{2}', '\\sqrt[3]{4}'][B];
      const prod = A === 0 ? et : B === 0 ? dt : `${dt}\\,${et}`;
      return {
        q: [`In the tower $\\mathbb Q\\subset\\mathbb Q(\\sqrt2)\\subset\\mathbb Q(\\sqrt[6]{2})$ the product $${prod}$ equals $c\\cdot2^{k/6}$ with $c$ an integer and $0\\le k<6$. Find $c$ and $k$.`, `塔 $\\mathbb Q\\subset\\mathbb Q(\\sqrt2)\\subset\\mathbb Q(\\sqrt[6]{2})$ で、積 $${prod}$ は整数 $c$ と $0\\le k<6$ を用いて $c\\cdot2^{k/6}$ と書けます。$c$ と $k$ を求めてください。`],
        a: { type: 'tuple', v: [c, k], labels: ['$c$', '$k$'] },
        hint: ['Write each factor as a power of $2^{1/6}$ and add exponents.', '各因子を $2^{1/6}$ のべきで書き、指数を足します。'],
        sol: [[`$${dt}=2^{${3 * A}/6}$ and $${et}=2^{${2 * B}/6}$, so the product is $2^{${e}/6}$.`, `$${dt}=2^{${3 * A}/6}$、$${et}=2^{${2 * B}/6}$ なので、積は $2^{${e}/6}$ です。`], [`${e >= 6 ? `Since $2^{6/6}=2$, this is $2\\cdot2^{${k}/6}$.` : `The exponent is already below $6$.`} So $c=${c}$ and $k=${k}$: each product is a multiple of a power-basis element, which is why the products form a basis.`, `${e >= 6 ? `$2^{6/6}=2$ なので、これは $2\\cdot2^{${k}/6}$ です。` : '指数はすでに $6$ 未満です。'}したがって $c=${c}$、$k=${k}$ です。各積はべき基底の元の定数倍で、だから積の全体が基底になります。`]],
        set: { top: 1, mid: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const n = r.pick([4, 6, 8, 9, 10, 12, 15, 16]), d = r.pick([2, 3, 4, 5, 6]), yes = n % d === 0;
        return {
          q: [`A field $L$ has $[L:\\mathbb Q]=${n}$. Can $L$ contain an element whose minimal polynomial over $\\mathbb Q$ has degree $${d}$?`, `体 $L$ は $[L:\\mathbb Q]=${n}$ を満たします。$L$ は、$\\mathbb Q$ 上の最小多項式の次数が $${d}$ の元を含むことができますか。`],
          a: { type: 'choice', opts: [[`Only if $${d}$ divides $${n}$; ${yes ? 'here it does, so it can' : 'here it does not, so it cannot'}`, `$${d}$ が $${n}$ を割り切るときだけで、${yes ? 'ここでは割り切るので含みえます' : 'ここでは割り切らないので含みません'}`], [`Only if $${d}$ divides $${n}$; ${yes ? 'here it does not, so it cannot' : 'here it does, so it can'}`, `$${d}$ が $${n}$ を割り切るときだけで、${yes ? 'ここでは割り切らないので含みません' : 'ここでは割り切るので含みえます'}`], [`Yes, whenever $${d}\\le${n}$`, `$${d}\\le${n}$ なら常に含みえます`], ['No, a field of finite degree contains only elements of that degree', 'いいえ、有限次の体はその次数の元しか含みません']], v: 0, fixed: true },
          hint: ['Put $\\mathbb Q(\\alpha)$ in the middle of a tower.', '$\\mathbb Q(\\alpha)$ を塔の真ん中に置きます。'],
          sol: [[`If $\\alpha\\in L$ then $\\mathbb Q\\subset\\mathbb Q(\\alpha)\\subset L$, and $[\\mathbb Q(\\alpha):\\mathbb Q]$ is the degree of the minimal polynomial of $\\alpha$.`, `$\\alpha\\in L$ なら $\\mathbb Q\\subset\\mathbb Q(\\alpha)\\subset L$ で、$[\\mathbb Q(\\alpha):\\mathbb Q]$ は $\\alpha$ の最小多項式の次数です。`], [`By the tower law $${n}=[L:\\mathbb Q(\\alpha)]\\cdot[\\mathbb Q(\\alpha):\\mathbb Q]$, so the degree of $\\alpha$ must divide $${n}$. ${yes ? `$${d}$ divides $${n}$, and for example $\\mathbb Q(\\sqrt[${n}]{2})$ contains $\\sqrt[${d}]{2}=2^{${n / d}/${n}}$, of degree $${d}$.` : `$${d}$ does not divide $${n}$, so no such element exists.`}`, `塔の法則から $${n}=[L:\\mathbb Q(\\alpha)]\\cdot[\\mathbb Q(\\alpha):\\mathbb Q]$ なので、$\\alpha$ の次数は $${n}$ を割り切らなければなりません。${yes ? `$${d}$ は $${n}$ を割り切り、たとえば $\\mathbb Q(\\sqrt[${n}]{2})$ は次数 $${d}$ の元 $\\sqrt[${d}]{2}=2^{${n / d}/${n}}$ を含みます。` : `$${d}$ は $${n}$ を割り切らないので、そのような元はありません。`}`]],
        };
      }
      if (form === 1) {
        let a = r.pick(SQF), b = r.pick(SQF); while (b === a || sqfree(a * b) === 1) b = r.pick(SQF);
        const c = [(a - b) ** 2, 0, -2 * (a + b), 0, 1];
        return {
          q: [`Find the minimal polynomial of $\\theta=\\sqrt{${a}}+\\sqrt{${b}}$ over $\\mathbb Q$.`, `$\\theta=\\sqrt{${a}}+\\sqrt{${b}}$ の $\\mathbb Q$ 上の最小多項式を求めてください。`],
          a: { type: 'expr', v: polyExpr(c), vars: ['x'], lhs: ['$m_\\theta(x)=$', '$m_\\theta(x)=$'] },
          hint: ['Square twice, isolating the remaining root each time.', '残った根を片側に寄せて、2 回 2 乗します。'],
          sol: [[`$\\theta^2=${a + b}+2\\sqrt{${a * b}}$, so $(\\theta^2-${a + b})^2=${4 * a * b}$, which expands to $\\theta^4-${2 * (a + b)}\\theta^2+${(a - b) ** 2}=0$.`, `$\\theta^2=${a + b}+2\\sqrt{${a * b}}$ なので $(\\theta^2-${a + b})^2=${4 * a * b}$ で、展開すると $\\theta^4-${2 * (a + b)}\\theta^2+${(a - b) ** 2}=0$ です。`], [`It has degree $4=[\\mathbb Q(\\sqrt{${a}},\\sqrt{${b}}):\\mathbb Q]$, and $\\theta$ generates that field (its four conjugates $\\pm\\sqrt{${a}}\\pm\\sqrt{${b}}$ are distinct), so the polynomial is irreducible: $${poly(c)}$.`, `次数は $4=[\\mathbb Q(\\sqrt{${a}},\\sqrt{${b}}):\\mathbb Q]$ で、$\\theta$ はこの体を生成する（四つの共役 $\\pm\\sqrt{${a}}\\pm\\sqrt{${b}}$ が相異なる）ので、この多項式は既約です：$${poly(c)}$。`]],
          ...(a * b === 6 ? { set: { top: 0, mid: 1 } } : {}),
        };
      }
      const k = r.int(1, 4), sub = TW[2].subs[k - 1], over = 6 / sub[2], m = r.pick([2, 3, 5, 6, 7]);
      const subTex = sub[1].replace(/\{2\}/g, `{${m}}`), Ltex = `\\mathbb Q(\\sqrt[3]{${m}},\\omega)`;
      return {
        q: [`Let $\\omega=e^{2\\pi i/3}$ and $L=${Ltex}$, the splitting field of $x^3-${m}$. What is $[L:${subTex}]$?`, `$\\omega=e^{2\\pi i/3}$、$L=${Ltex}$（$x^3-${m}$ の分解体）とします。$[L:${subTex}]$ はいくつですか。`],
        a: { type: 'int', v: over },
        hint: ['First find $[L:\\mathbb Q]$, then divide.', 'まず $[L:\\mathbb Q]$ を求めて割ります。'],
        sol: [[`$[\\mathbb Q(\\sqrt[3]{${m}}):\\mathbb Q]=3$ and $\\omega\\notin\\mathbb R$ has degree $2$, so $[L:\\mathbb Q]$ is divisible by $2$ and $3$ and is at most $6$: it is $6$.`, `$[\\mathbb Q(\\sqrt[3]{${m}}):\\mathbb Q]=3$、$\\omega\\notin\\mathbb R$ の次数は $2$ なので、$[L:\\mathbb Q]$ は $2$ と $3$ で割り切れ、$6$ 以下です。よって $6$ です。`], [`$[${subTex}:\\mathbb Q]=${sub[2]}$, so $[L:${subTex}]=6/${sub[2]}=${over}$ by the tower law.`, `$[${subTex}:\\mathbb Q]=${sub[2]}$ なので、塔の法則から $[L:${subTex}]=6/${sub[2]}=${over}$ です。`]],
        ...(m === 2 ? { set: { top: 2, mid: sub[0] } } : {}),
      };
    },
  ];

  /* ---------------- fe-finite-field ---------------- */
  const Fq = (F) => `\\mathbb F_{${F.q}}`;
  const intro = (F) => [`Let $${Fq(F)}=\\mathbb F_{${F.p}}[\\alpha]/(${F.ftex})$, where $g=\\alpha$ generates the multiplicative group.`, `$${Fq(F)}=\\mathbb F_{${F.p}}[\\alpha]/(${F.ftex})$ とし、$g=\\alpha$ が乗法群を生成するとします。`];
  Q['fe-finite-field'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const p = r.pick([2, 3, 5, 7]), n = r.int(2, p === 2 ? 6 : 3), fi = gfIndex(p, n);
        return {
          q: [`$f$ is an irreducible polynomial of degree $${n}$ over $\\mathbb F_{${p}}$. How many elements does the field $\\mathbb F_{${p}}[x]/(f)$ have?`, `$f$ は $\\mathbb F_{${p}}$ 上の次数 $${n}$ の既約多項式です。体 $\\mathbb F_{${p}}[x]/(f)$ の元はいくつありますか。`],
          a: { type: 'int', v: p ** n },
          hint: ['Its elements are the remainders of degree below $n$.', '元は次数が $n$ 未満の余りです。'],
          sol: [[`Every element is $c_0+c_1x+\\dots+c_{${n - 1}}x^{${n - 1}}$ with $${n}$ coefficients in $\\mathbb F_{${p}}$: a vector space of dimension $${n}$ over $\\mathbb F_{${p}}$.`, `各元は $c_0+c_1x+\\dots+c_{${n - 1}}x^{${n - 1}}$ の形で、係数 $${n}$ 個が $\\mathbb F_{${p}}$ の元です。つまり $\\mathbb F_{${p}}$ 上の $${n}$ 次元ベクトル空間です。`], [`So there are $${p}^{${n}}=${p ** n}$ elements.`, `したがって元は $${p}^{${n}}=${p ** n}$ 個です。`]],
          ...(fi >= 0 ? { set: { fld: fi } } : {}),
        };
      }
      if (form === 1) {
        const fi = r.int(0, GFL.length - 1), F = gf(fi), i = r.int(1, F.m - 1), o = F.m / gcd(i, F.m);
        return {
          q: [`In $${Fq(F)}$ the non-zero elements are the powers of a generator $g$. What is the multiplicative order of $g^{${i}}$?`, `$${Fq(F)}$ の 0 でない元は生成元 $g$ の累乗です。$g^{${i}}$ の乗法的位数はいくつですか。`],
          a: { type: 'int', v: o },
          hint: [`$g$ has order $${F.m}$.`, `$g$ の位数は $${F.m}$ です。`],
          sol: [[`$(g^{${i}})^k=1$ exactly when $${F.m}$ divides $${i}k$, that is when $${F.m / gcd(i, F.m)}$ divides $k$.`, `$(g^{${i}})^k=1$ となるのは $${F.m}$ が $${i}k$ を割り切るとき、つまり $${F.m / gcd(i, F.m)}$ が $k$ を割り切るときです。`], [`So the order is $${F.m}/\\gcd(${i},${F.m})=${o}$: the star of powers in the figure closes after $${o}$ steps.`, `したがって位数は $${F.m}/\\gcd(${i},${F.m})=${o}$ で、図の累乗の星形は $${o}$ 歩で閉じます。`]],
          set: { fld: fi, a: i, view: 0 },
        };
      }
      const fi = r.int(0, GFL.length - 1), F = gf(fi);
      return {
        q: [`What is the characteristic of $${Fq(F)}$, the least $k\\ge1$ with $\\underbrace{1+\\dots+1}_{k}=0$?`, `$${Fq(F)}$ の標数、つまり $\\underbrace{1+\\dots+1}_{k}=0$ となる最小の $k\\ge1$ はいくつですか。`],
        a: { type: 'int', v: F.p },
        hint: [`$${F.q}$ is a power of one prime.`, `$${F.q}$ は一つの素数のべきです。`],
        sol: [[`$${F.q}=${F.p}^{${F.n}}$, and the field contains $\\mathbb F_{${F.p}}=\\{0,1,\\dots,${F.p - 1}\\}$, generated by $1$.`, `$${F.q}=${F.p}^{${F.n}}$ で、この体は $1$ で生成される $\\mathbb F_{${F.p}}=\\{0,1,\\dots,${F.p - 1}\\}$ を含みます。`], [`Adding $1$ to itself $${F.p}$ times gives $0$, and no fewer will do: the characteristic is $${F.p}$.`, `$1$ を $${F.p}$ 回足すと $0$ になり、それより少ない回数ではなりません。標数は $${F.p}$ です。`]],
        set: { fld: fi, view: 2 },
      };
    },
    (r) => {
      const form = r.int(0, 3), fi = r.int(0, GFL.length - 1), F = gf(fi), m = F.m, i = r.int(1, m - 1), j = r.int(1, m - 1);
      if (form === 0) return {
        q: [`${intro(F)[0]} With $a=g^{${i}}$ and $b=g^{${j}}$, the product is $ab=g^k$ with $0\\le k<${m}$. Find $k$.`, `${intro(F)[1]}$a=g^{${i}}$、$b=g^{${j}}$ のとき、積は $0\\le k<${m}$ として $ab=g^k$ と書けます。$k$ を求めてください。`],
        a: { type: 'int', v: (i + j) % m },
        hint: [`Exponents add modulo $${m}$.`, `指数は $${m}$ を法として足されます。`],
        sol: [[`$ab=g^{${i}+${j}}=g^{${i + j}}$, and $g^{${m}}=1$.`, `$ab=g^{${i}+${j}}=g^{${i + j}}$ で、$g^{${m}}=1$ です。`], [`So $k=${i + j}\\bmod ${m}=${(i + j) % m}$, and $ab=${F.tex(F.exp[(i + j) % m])}$: multiplying by $b$ turns the circle by $${j}$ steps.`, `したがって $k=${i + j}\\bmod ${m}=${(i + j) % m}$ で、$ab=${F.tex(F.exp[(i + j) % m])}$ です。$b$ を掛けると円が $${j}$ 目盛り回ります。`]],
        set: { fld: fi, a: i, b: j, view: 0 },
      };
      if (form === 1) return {
        q: [`In $${Fq(F)}$, which has characteristic $${F.p}$, the Frobenius map sends $g^{${i}}$ to $g^k$ with $0\\le k<${m}$. Find $k$.`, `標数 $${F.p}$ の $${Fq(F)}$ で、フロベニウス写像は $g^{${i}}$ を $g^k$（$0\\le k<${m}$）へ送ります。$k$ を求めてください。`],
        a: { type: 'int', v: (F.p * i) % m },
        hint: [`Frobenius is $x\\mapsto x^{${F.p}}$.`, `フロベニウス写像は $x\\mapsto x^{${F.p}}$ です。`],
        sol: [[`$(g^{${i}})^{${F.p}}=g^{${F.p * i}}$.`, `$(g^{${i}})^{${F.p}}=g^{${F.p * i}}$ です。`], [`Reducing modulo $${m}$ gives $k=${(F.p * i) % m}$: on exponents Frobenius is multiplication by $${F.p}$.`, `$${m}$ を法として $k=${(F.p * i) % m}$ です。指数の上では、フロベニウス写像は $${F.p}$ 倍です。`]],
        set: { fld: fi, a: i, view: 1 },
      };
      if (form === 2) return {
        q: [`How many elements of $${Fq(F)}$ generate its multiplicative group (primitive elements)?`, `$${Fq(F)}$ の元のうち、乗法群を生成するもの（原始元）はいくつありますか。`],
        a: { type: 'int', v: phi(m) },
        hint: [`The multiplicative group is cyclic of order $${m}$.`, `乗法群は位数 $${m}$ の巡回群です。`],
        sol: [[`$g^i$ generates exactly when its order $${m}/\\gcd(i,${m})$ equals $${m}$, that is when $\\gcd(i,${m})=1$.`, `$g^i$ が生成元になるのは、位数 $${m}/\\gcd(i,${m})$ が $${m}$ に等しいとき、つまり $\\gcd(i,${m})=1$ のときです。`], [`There are $\\varphi(${m})=${phi(m)}$ such exponents $i$ in $0\\le i<${m}$.`, `$0\\le i<${m}$ でそのような $i$ は $\\varphi(${m})=${phi(m)}$ 個です。`]],
        set: { fld: fi, view: 0 },
      };
      const o = orbit(F, i);
      return {
        q: [`In $${Fq(F)}$, what is the degree over $\\mathbb F_{${F.p}}$ of the minimal polynomial of $g^{${i}}$?`, `$${Fq(F)}$ で、$g^{${i}}$ の $\\mathbb F_{${F.p}}$ 上の最小多項式の次数はいくつですか。`],
        a: { type: 'int', v: o.length },
        hint: ['Count the distinct conjugates $a,a^p,a^{p^2},\\dots$', '相異なる共役 $a,a^p,a^{p^2},\\dots$ を数えます。'],
        sol: [[`Frobenius multiplies exponents by $${F.p}$ modulo $${m}$: $${o.join('\\to ')}\\to${o[0]}$.`, `フロベニウス写像は指数を $${m}$ を法として $${F.p}$ 倍します：$${o.join('\\to ')}\\to${o[0]}$。`], [`The minimal polynomial is $\\prod(x-a^{${F.p}^k})$ over these ${o.length} conjugates, so its degree is $${o.length}$ and $g^{${i}}$ lies in $\\mathbb F_{${F.p ** o.length}}$.`, `最小多項式はこれら ${o.length} 個の共役にわたる $\\prod(x-a^{${F.p}^k})$ なので、次数は $${o.length}$ で、$g^{${i}}$ は $\\mathbb F_{${F.p ** o.length}}$ に入ります。`]],
        set: { fld: fi, a: i, view: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const p = r.pick([2, 2, 3, 5]), d = r.int(2, p === 2 ? 7 : 4), N = irr(p, d), fi = gfIndex(p, d);
        const terms = divisors(d).map((e) => ({ e, mu: mobius(d / e) })).filter((t) => t.mu);
        return {
          q: [`How many monic irreducible polynomials of degree $${d}$ are there over $\\mathbb F_{${p}}$?`, `$\\mathbb F_{${p}}$ 上の次数 $${d}$ のモニック既約多項式はいくつありますか。`],
          a: { type: 'int', v: N },
          hint: [`Every element of $\\mathbb F_{${p}^{${d}}}$ is a root of exactly one monic irreducible polynomial whose degree divides $${d}$.`, `$\\mathbb F_{${p}^{${d}}}$ の各元は、次数が $${d}$ を割り切るちょうど一つのモニック既約多項式の根です。`],
          sol: [[`Counting the roots in $\\mathbb F_{${p}^{${d}}}$ gives $\\sum_{e\\mid ${d}}eN(e)=${p}^{${d}}$, and Möbius inversion gives $N(${d})=\\frac1{${d}}\\sum_{e\\mid ${d}}\\mu(${d}/e)\\,${p}^e$.`, `$\\mathbb F_{${p}^{${d}}}$ の根を数えると $\\sum_{e\\mid ${d}}eN(e)=${p}^{${d}}$ で、メビウスの反転公式から $N(${d})=\\frac1{${d}}\\sum_{e\\mid ${d}}\\mu(${d}/e)\\,${p}^e$ です。`], [`Here $N(${d})=\\frac1{${d}}(${terms.map((t) => `${t.mu < 0 ? '-' : '+'}${p}^{${t.e}}`).join('').replace(/^\+/, '')})=${N}$: in the figure these are the Frobenius cycles of length $${d}$.`, `ここでは $N(${d})=\\frac1{${d}}(${terms.map((t) => `${t.mu < 0 ? '-' : '+'}${p}^{${t.e}}`).join('').replace(/^\+/, '')})=${N}$ です。図ではこれが長さ $${d}$ のフロベニウスの巡回です。`]],
          ...(fi >= 0 ? { set: { fld: fi, view: 1 } } : {}),
        };
      }
      if (form === 1) {
        const p = r.pick([2, 3, 5]), n = r.int(2, 8), d = r.int(1, n - 1), yes = n % d === 0, fi = gfIndex(p, n);
        return {
          q: [`Does $\\mathbb F_{${p}^{${n}}}$ contain a subfield with $${p}^{${d}}$ elements?`, `$\\mathbb F_{${p}^{${n}}}$ は元が $${p}^{${d}}$ 個の部分体を含みますか。`],
          a: { type: 'choice', opts: [[`${yes ? 'Yes' : 'No'}, because $${d}$ ${yes ? 'divides' : 'does not divide'} $${n}$`, `${yes ? 'はい' : 'いいえ'}。$${d}$ は $${n}$ を${yes ? '割り切る' : '割り切らない'}からです`], [`${yes ? 'No' : 'Yes'}, because $${d}$ ${yes ? 'divides' : 'does not divide'} $${n}$`, `${yes ? 'いいえ' : 'はい'}。$${d}$ は $${n}$ を${yes ? '割り切る' : '割り切らない'}からです`], [`Yes, because $${p}^{${d}}<${p}^{${n}}$`, `はい。$${p}^{${d}}<${p}^{${n}}$ だからです`], [`Yes, because $${p}^{${d}}-1$ divides $${p}^{${n}}-1$ for every $d<n$`, `はい。$d<n$ なら常に $${p}^{${d}}-1$ は $${p}^{${n}}-1$ を割り切るからです`]], v: 0, fixed: true },
          hint: ['Use the tower law over $\\mathbb F_p$.', '$\\mathbb F_p$ 上の塔の法則を使います。'],
          sol: [[`If $K\\subset\\mathbb F_{${p}^{${n}}}$ has $${p}^{${d}}$ elements then $[K:\\mathbb F_{${p}}]=${d}$ and $${n}=[\\mathbb F_{${p}^{${n}}}:K]\\cdot${d}$, so $${d}$ must divide $${n}$.`, `$K\\subset\\mathbb F_{${p}^{${n}}}$ の元が $${p}^{${d}}$ 個なら $[K:\\mathbb F_{${p}}]=${d}$ で、$${n}=[\\mathbb F_{${p}^{${n}}}:K]\\cdot${d}$ なので、$${d}$ は $${n}$ を割り切らなければなりません。`], yes ? [`Conversely, when $${d}\\mid${n}$ the roots of $x^{${p}^{${d}}}-x$ form such a subfield, so the answer is yes.`, `逆に $${d}\\mid${n}$ なら $x^{${p}^{${d}}}-x$ の根がそのような部分体をなすので、答えは「はい」です。`] : [`$${d}$ does not divide $${n}$, so there is none, even though $${p}^{${d}}<${p}^{${n}}$.`, `$${d}$ は $${n}$ を割り切らないので、$${p}^{${d}}<${p}^{${n}}$ であっても、そのような部分体はありません。`]],
          ...(fi >= 0 ? { set: { fld: fi, view: 2 } } : {}),
        };
      }
      const fi = r.pick([0, 1, 2, 3, 5]), F = gf(fi), m = F.m, i = r.int(2, m - 1), inv = (m - i) % m, a = F.exp[i], dg = F.digits(F.exp[inv]);
      const labels = Array.from({ length: F.n }, (_, k) => `$c_{${F.n - 1 - k}}$`);
      return {
        q: [`${intro(F)[0]} Write the inverse of $a=${F.tex(a)}$ as $${Array.from({ length: F.n }, (_, k) => `c_{${F.n - 1 - k}}${F.n - 1 - k ? `\\alpha${F.n - 1 - k > 1 ? `^{${F.n - 1 - k}}` : ''}` : ''}`).join('+')}$ with each $c_k\\in\\{0,\\dots,${F.p - 1}\\}$.`, `${intro(F)[1]}$a=${F.tex(a)}$ の逆元を、各 $c_k\\in\\{0,\\dots,${F.p - 1}\\}$ として $${Array.from({ length: F.n }, (_, k) => `c_{${F.n - 1 - k}}${F.n - 1 - k ? `\\alpha${F.n - 1 - k > 1 ? `^{${F.n - 1 - k}}` : ''}` : ''}`).join('+')}$ の形で書いてください。`],
        a: { type: 'tuple', v: dg.slice().reverse(), labels },
        hint: ['Find the exponent of $a$ by listing powers of $\\alpha$, then use $g^{-i}=g^{q-1-i}$.', '$\\alpha$ の累乗を並べて $a$ の指数を求め、$g^{-i}=g^{q-1-i}$ を使います。'],
        sol: [[`Reducing powers of $\\alpha$ with $${F.ftex}=0$ shows $a=\\alpha^{${i}}$.`, `$${F.ftex}=0$ を使って $\\alpha$ の累乗を簡約すると $a=\\alpha^{${i}}$ です。`], [`So $a^{-1}=\\alpha^{${m}-${i}}=\\alpha^{${inv}}=${F.tex(F.exp[inv])}$, and indeed $\\alpha^{${i}}\\alpha^{${inv}}=\\alpha^{${m}}=1$.`, `したがって $a^{-1}=\\alpha^{${m}-${i}}=\\alpha^{${inv}}=${F.tex(F.exp[inv])}$ で、確かに $\\alpha^{${i}}\\alpha^{${inv}}=\\alpha^{${m}}=1$ です。`]],
        set: { fld: fi, a: i, b: inv, view: 0 },
      };
    },
  ];

  /* ---------------- fe-minimal-polynomial ---------------- */
  const CUB = [{ s: [2, 0, 0], tex: 'x^3-2', t: '\\theta^3=2', m: 2 }, { s: [1, 3, 0], tex: 'x^3-3x-1', t: '\\theta^3=3\\theta+1' }, { s: [1, 1, 0], tex: 'x^3-x-1', t: '\\theta^3=\\theta+1' }];
  const fOf = (C) => [-C.s[0], -C.s[1], -C.s[2], 1];
  const mulTh = (C, v) => [C.s[0] * v[2], v[0] + C.s[1] * v[2], v[1] + C.s[2] * v[2]];
  const multMatrix = (C, al) => { const c0 = al, c1 = mulTh(C, c0), c2 = mulTh(C, c1); return [0, 1, 2].map((i) => [c0[i], c1[i], c2[i]]); };
  const det3 = (A) => A[0][0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1]) - A[0][1] * (A[1][0] * A[2][2] - A[1][2] * A[2][0]) + A[0][2] * (A[1][0] * A[2][1] - A[1][1] * A[2][0]);
  const charPoly3 = (A) => { const tr = A[0][0] + A[1][1] + A[2][2], m2 = A[0][0] * A[1][1] - A[0][1] * A[1][0] + A[0][0] * A[2][2] - A[0][2] * A[2][0] + A[1][1] * A[2][2] - A[1][2] * A[2][1]; return [-det3(A), m2, -tr, 1].map((x) => x + 0); };
  const elTex = (a, b, c, th = '\\theta') => { const v = [[a, ''], [b, th], [c, `${th}^2`]]; let s = ''; for (const [k, mo] of v) { if (!k) continue; const mag = Math.abs(k), co = mo && mag === 1 ? '' : String(mag); s += (k < 0 ? '-' : s ? '+' : '') + co + mo; } return s || '0'; };
  const inBox = (...xs) => xs.every((x) => x >= -2 && x <= 2);
  Q['fe-minimal-polynomial'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const ci = r.int(0, 2), C = CUB[ci], a = r.int(-2, 2), rat = r.chance(0.3), b = rat ? 0 : r.int(-2, 2), c = rat ? 0 : b === 0 ? r.nz(-2, 2) : r.int(-2, 2), d = b || c ? 3 : 1;
        return {
          q: [`$\\theta$ is a root of the irreducible cubic $${C.tex}$. What is the degree over $\\mathbb Q$ of $\\alpha=${elTex(a, b, c)}$?`, `$\\theta$ は既約な 3 次式 $${C.tex}$ の根です。$\\alpha=${elTex(a, b, c)}$ の $\\mathbb Q$ 上の次数はいくつですか。`],
          a: { type: 'int', v: d },
          hint: ['The degree of $\\alpha$ divides $[\\mathbb Q(\\theta):\\mathbb Q]=3$.', '$\\alpha$ の次数は $[\\mathbb Q(\\theta):\\mathbb Q]=3$ を割り切ります。'],
          sol: [[`$\\mathbb Q\\subset\\mathbb Q(\\alpha)\\subset\\mathbb Q(\\theta)$, so $[\\mathbb Q(\\alpha):\\mathbb Q]$ divides $3$: it is $1$ or $3$.`, `$\\mathbb Q\\subset\\mathbb Q(\\alpha)\\subset\\mathbb Q(\\theta)$ なので、$[\\mathbb Q(\\alpha):\\mathbb Q]$ は $3$ を割り切り、$1$ か $3$ です。`], d === 1 ? [`Here $\\alpha=${a}$ is rational, so the degree is $1$.`, `ここでは $\\alpha=${a}$ は有理数なので、次数は $1$ です。`] : [`Here $\\alpha$ is not rational, because $1,\\theta,\\theta^2$ are linearly independent over $\\mathbb Q$; so the degree is $3$.`, `ここでは $1,\\theta,\\theta^2$ が $\\mathbb Q$ 上一次独立なので $\\alpha$ は有理数ではなく、次数は $3$ です。`]],
          set: { fld: ci, a, b, c },
        };
      }
      if (form === 1) {
        const k = r.int(2, 5), m = r.pick([2, 3, 5, 7, 11, 13]);
        return {
          q: [`Find the minimal polynomial of $${root(k, m)}$ over $\\mathbb Q$.`, `$${root(k, m)}$ の $\\mathbb Q$ 上の最小多項式を求めてください。`],
          a: { type: 'expr', v: `x^${k}-${m}`, vars: ['x'], lhs: ['$m(x)=$', '$m(x)=$'] },
          hint: ['Raise to the power that removes the root, then check irreducibility.', '根が消えるまで累乗し、既約性を確かめます。'],
          sol: [[`$(${root(k, m)})^{${k}}=${m}$, so it is a root of $x^{${k}}-${m}$.`, `$(${root(k, m)})^{${k}}=${m}$ なので、これは $x^{${k}}-${m}$ の根です。`], [`$x^{${k}}-${m}$ is irreducible by Eisenstein's criterion at $${m}$, so it is the minimal polynomial and $[\\mathbb Q(${root(k, m)}):\\mathbb Q]=${k}$.`, `$x^{${k}}-${m}$ は $${m}$ についてのアイゼンシュタインの判定法で既約なので、これが最小多項式で、$[\\mathbb Q(${root(k, m)}):\\mathbb Q]=${k}$ です。`]],
          ...(k === 3 && m === 2 ? { set: { fld: 0, a: 0, b: 1, c: 0 } } : {}),
        };
      }
      const a = r.nz(-4, 4), n = r.pick([2, 3, 5, 6, 7, 10]), c = [a * a - n, -2 * a, 1];
      return {
        q: [`Find the minimal polynomial of $${a}+\\sqrt{${n}}$ over $\\mathbb Q$.`, `$${a}+\\sqrt{${n}}$ の $\\mathbb Q$ 上の最小多項式を求めてください。`],
        a: { type: 'expr', v: polyExpr(c), vars: ['x'], lhs: ['$m(x)=$', '$m(x)=$'] },
        hint: ['Isolate the square root and square.', '平方根を片側に寄せて 2 乗します。'],
        sol: [[`$x-(${a})=\\sqrt{${n}}$, so $(x-(${a}))^2=${n}$.`, `$x-(${a})=\\sqrt{${n}}$ なので $(x-(${a}))^2=${n}$ です。`], [`That is $${poly(c)}=0$; it has no rational root since $${n}$ is not a square, so it is irreducible and the degree is $2$.`, `つまり $${poly(c)}=0$ で、$${n}$ は平方数でないので有理数の根をもたず既約です。次数は $2$ です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2), ci = r.int(0, 2), C = CUB[ci];
      if (form === 0) {
        const a = r.int(-2, 2), b = r.nz(-2, 2), mp = shiftScale(fOf(C), a, b);
        return {
          q: [`$\\theta$ is a root of $${C.tex}$. Find the minimal polynomial of $\\alpha=${elTex(a, b, 0)}$.`, `$\\theta$ は $${C.tex}$ の根です。$\\alpha=${elTex(a, b, 0)}$ の最小多項式を求めてください。`],
          a: { type: 'expr', v: polyExpr(mp), vars: ['x'], lhs: ['$m_\\alpha(x)=$', '$m_\\alpha(x)=$'] },
          hint: ['Solve for $\\theta$ in terms of $\\alpha$ and substitute into the cubic.', '$\\theta$ を $\\alpha$ で表して 3 次式に代入します。'],
          sol: [[`$\\theta=(\\alpha-(${a}))/(${b})$, and $f(\\theta)=0$ with $f=${C.tex}$.`, `$\\theta=(\\alpha-(${a}))/(${b})$ で、$f=${C.tex}$ について $f(\\theta)=0$ です。`], [`Multiplying $f\\bigl((x-(${a}))/(${b})\\bigr)$ by $(${b})^3$ gives the monic cubic $${poly(mp)}$, which is irreducible because $\\alpha$ has degree $3$. It is the relation the teal path draws.`, `$f\\bigl((x-(${a}))/(${b})\\bigr)$ に $(${b})^3$ を掛けると、モニックな 3 次式 $${poly(mp)}$ になります。$\\alpha$ の次数は $3$ なのでこれは既約です。青緑の道が描く関係式です。`]],
          set: { fld: ci, a, b, c: 0 },
        };
      }
      if (form === 1) {
        const a = r.int(-2, 2), b = r.int(-2, 2), c = r.nz(-2, 2), M3 = multMatrix(CUB[0], [a, b, c]);
        const al2 = [0, 1, 2].map((k) => M3[k][0] * a + M3[k][1] * b + M3[k][2] * c);
        return {
          q: [`In $\\mathbb Q(\\theta)$ with $\\theta^3=2$, write $\\alpha^2$ for $\\alpha=${elTex(a, b, c)}$ as $u+v\\theta+w\\theta^2$.`, `$\\theta^3=2$ の $\\mathbb Q(\\theta)$ で、$\\alpha=${elTex(a, b, c)}$ の $\\alpha^2$ を $u+v\\theta+w\\theta^2$ の形で書いてください。`],
          a: { type: 'tuple', v: al2, labels: ['$u$', '$v$', '$w$'] },
          hint: ['Expand, then replace $\\theta^3$ by $2$ and $\\theta^4$ by $2\\theta$.', '展開してから $\\theta^3$ を $2$、$\\theta^4$ を $2\\theta$ に置き換えます。'],
          sol: [[`$(a+b\\theta+c\\theta^2)^2=a^2+2ab\\theta+(b^2+2ac)\\theta^2+2bc\\theta^3+c^2\\theta^4$, with $a=${a}$, $b=${b}$, $c=${c}$.`, `$(a+b\\theta+c\\theta^2)^2=a^2+2ab\\theta+(b^2+2ac)\\theta^2+2bc\\theta^3+c^2\\theta^4$ で、$a=${a}$、$b=${b}$、$c=${c}$ です。`], [`With $\\theta^3=2$, $\\theta^4=2\\theta$ this is $(a^2+4bc)+(2ab+2c^2)\\theta+(b^2+2ac)\\theta^2=${elTex(...al2)}$: the blue arrow in the figure.`, `$\\theta^3=2$、$\\theta^4=2\\theta$ を使うと $(a^2+4bc)+(2ab+2c^2)\\theta+(b^2+2ac)\\theta^2=${elTex(...al2)}$ で、図の青い矢印です。`]],
          set: { fld: 0, a, b, c },
        };
      }
      const a = r.int(-2, 2), b = r.int(-2, 2), c = r.nz(-2, 2), N = det3(multMatrix(C, [a, b, c]));
      return {
        q: [`$\\theta$ is a root of $${C.tex}$. The norm of $\\alpha=${elTex(a, b, c)}$ is the determinant of multiplication by $\\alpha$ on $\\mathbb Q(\\theta)$, the product of its three conjugates. Compute it.`, `$\\theta$ は $${C.tex}$ の根です。$\\alpha=${elTex(a, b, c)}$ のノルムは、$\\mathbb Q(\\theta)$ 上の $\\alpha$ 倍写像の行列式で、三つの共役の積です。これを計算してください。`],
        a: { type: 'int', v: N },
        hint: ['The columns of the matrix are $\\alpha$, $\\alpha\\theta$, $\\alpha\\theta^2$ in the basis $1,\\theta,\\theta^2$.', '行列の列は基底 $1,\\theta,\\theta^2$ での $\\alpha$、$\\alpha\\theta$、$\\alpha\\theta^2$ の座標です。'],
        sol: [[`Using $${C.t}$, the columns are $\\alpha=${elTex(a, b, c)}$, $\\alpha\\theta=${elTex(...mulTh(C, [a, b, c]))}$ and $\\alpha\\theta^2=${elTex(...mulTh(C, mulTh(C, [a, b, c])))}$.`, `$${C.t}$ を使うと、列は $\\alpha=${elTex(a, b, c)}$、$\\alpha\\theta=${elTex(...mulTh(C, [a, b, c]))}$、$\\alpha\\theta^2=${elTex(...mulTh(C, mulTh(C, [a, b, c])))}$ です。`], [`The determinant is $${N}$. It is minus the constant term of $m_\\alpha$, and it is not $0$ because $\\alpha\\neq0$ has an inverse.`, `行列式は $${N}$ です。これは $m_\\alpha$ の定数項の符号を変えたもので、$\\alpha\\neq0$ は逆元をもつので $0$ ではありません。`]],
        set: { fld: ci, a, b, c },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.pick([2, 3, 5]), a = r.int(-3, 3), b = r.nz(-2, 2), D0 = a ** 3 + m * b ** 3;
        const v = [[a * a, D0], [-a * b, D0], [b * b, D0]], t = `\\sqrt[3]{${m}}`;
        return {
          q: [`Write $1/(${a ? `${a}${b < 0 ? '-' : '+'}` : b < 0 ? '-' : ''}${Math.abs(b) === 1 ? '' : Math.abs(b)}${t})$ as $u+v${t}+w${t}^2$ with $u,v,w\\in\\mathbb Q$.`, `$1/(${a ? `${a}${b < 0 ? '-' : '+'}` : b < 0 ? '-' : ''}${Math.abs(b) === 1 ? '' : Math.abs(b)}${t})$ を $u,v,w\\in\\mathbb Q$ として $u+v${t}+w${t}^2$ の形で書いてください。`],
          a: { type: 'tuple', v: v.map(([p, q]) => p / q), labels: ['$u$', '$v$', '$w$'], tol: 1e-4 },
          hint: ['Use $x^3+y^3=(x+y)(x^2-xy+y^2)$ with $y=b\\sqrt[3]{m}$.', '$y=b\\sqrt[3]{m}$ として $x^3+y^3=(x+y)(x^2-xy+y^2)$ を使います。'],
          sol: [[`With $t=${t}$, $(${elTex(a, b, 0, 't')})\\bigl(${elTex(a * a, -a * b, b * b, 't')}\\bigr)=(${a})^3+(${b})^3t^3=${a ** 3}+${m * b ** 3}=${D0}$.`, `$t=${t}$ とおくと $(${elTex(a, b, 0, 't')})\\bigl(${elTex(a * a, -a * b, b * b, 't')}\\bigr)=(${a})^3+(${b})^3t^3=${a ** 3}+${m * b ** 3}=${D0}$ です。`], [`So the inverse is $\\bigl(${elTex(a * a, -a * b, b * b, 't')}\\bigr)/(${D0})$, that is $u=${frac(a * a, D0)}$, $v=${frac(-a * b, D0)}$, $w=${frac(b * b, D0)}$. Inverses exist because multiplication by a non-zero element is invertible.`, `したがって逆元は $\\bigl(${elTex(a * a, -a * b, b * b, 't')}\\bigr)/(${D0})$ で、$u=${frac(a * a, D0)}$、$v=${frac(-a * b, D0)}$、$w=${frac(b * b, D0)}$ です。0 でない元を掛ける写像は可逆なので、逆元が存在します。`]],
          ...(m === 2 && inBox(a) ? { set: { fld: 0, a, b, c: 0 } } : {}),
        };
      }
      if (form === 1) {
        const a = r.pick([2, 3, 5]), b = r.pick([2, 3, 5, 7]);
        const L1 = [-b, 3 * a, 0, 1], R1 = [a, 0, 3], mp = trim(padd(pmul(L1, L1), pscale(pmul(R1, R1), -a)));
        return {
          q: [`Find the minimal polynomial of $\\theta=\\sqrt{${a}}+\\sqrt[3]{${b}}$ over $\\mathbb Q$ (it has degree $6$).`, `$\\theta=\\sqrt{${a}}+\\sqrt[3]{${b}}$ の $\\mathbb Q$ 上の最小多項式を求めてください（次数は $6$ です）。`],
          a: { type: 'expr', v: polyExpr(mp), vars: ['x'], lhs: ['$m_\\theta(x)=$', '$m_\\theta(x)=$'] },
          hint: [`Cube $\\theta-\\sqrt{${a}}=\\sqrt[3]{${b}}$, collect the terms with $\\sqrt{${a}}$ on one side and square.`, `$\\theta-\\sqrt{${a}}=\\sqrt[3]{${b}}$ を 3 乗し、$\\sqrt{${a}}$ を含む項を片側に集めて 2 乗します。`],
          sol: [[`$(\\theta-\\sqrt{${a}})^3=${b}$ expands to $\\theta^3+${3 * a}\\theta-${b}=\\sqrt{${a}}\\,(3\\theta^2+${a})$.`, `$(\\theta-\\sqrt{${a}})^3=${b}$ を展開すると $\\theta^3+${3 * a}\\theta-${b}=\\sqrt{${a}}\\,(3\\theta^2+${a})$ です。`], [`Squaring, $(\\theta^3+${3 * a}\\theta-${b})^2-${a}(3\\theta^2+${a})^2=0$, that is $${poly(mp)}=0$. Its degree $6=[\\mathbb Q(\\sqrt{${a}},\\sqrt[3]{${b}}):\\mathbb Q]$, by the tower law with $\\gcd(2,3)=1$, so it is the minimal polynomial.`, `2 乗すると $(\\theta^3+${3 * a}\\theta-${b})^2-${a}(3\\theta^2+${a})^2=0$、つまり $${poly(mp)}=0$ です。次数 $6$ は、$\\gcd(2,3)=1$ と塔の法則から $[\\mathbb Q(\\sqrt{${a}},\\sqrt[3]{${b}}):\\mathbb Q]$ に等しいので、これが最小多項式です。`]],
        };
      }
      const ci = r.int(0, 2), C = CUB[ci], a = r.int(-2, 2), b = r.int(-2, 2), c = r.nz(-2, 2), mp = charPoly3(multMatrix(C, [a, b, c]));
      return {
        q: [`$\\theta$ is a root of $${C.tex}$. Find the minimal polynomial of $\\alpha=${elTex(a, b, c)}$.`, `$\\theta$ は $${C.tex}$ の根です。$\\alpha=${elTex(a, b, c)}$ の最小多項式を求めてください。`],
        a: { type: 'expr', v: polyExpr(mp), vars: ['x'], lhs: ['$m_\\alpha(x)=$', '$m_\\alpha(x)=$'] },
        hint: ['It is the characteristic polynomial of multiplication by $\\alpha$ in the basis $1,\\theta,\\theta^2$.', '基底 $1,\\theta,\\theta^2$ での $\\alpha$ 倍写像の固有多項式です。'],
        sol: [[`Using $${C.t}$, multiplication by $\\alpha$ sends $1,\\theta,\\theta^2$ to $${elTex(a, b, c)}$, $${elTex(...mulTh(C, [a, b, c]))}$, $${elTex(...mulTh(C, mulTh(C, [a, b, c])))}$.`, `$${C.t}$ を使うと、$\\alpha$ 倍写像は $1,\\theta,\\theta^2$ をそれぞれ $${elTex(a, b, c)}$、$${elTex(...mulTh(C, [a, b, c]))}$、$${elTex(...mulTh(C, mulTh(C, [a, b, c])))}$ に送ります。`], [`By Cayley-Hamilton the matrix satisfies its characteristic polynomial, so $\\alpha$ does too: $${poly(mp)}$. Its trace is $${-mp[2]}$ and its determinant (the norm) $${-mp[0]}$.`, `ケイリー・ハミルトンの定理より、行列は自身の固有多項式を満たすので、$\\alpha$ も満たします：$${poly(mp)}$。トレースは $${-mp[2]}$、行列式（ノルム）は $${-mp[0]}$ です。`], [`Since $\\alpha$ is not rational its degree is $3$, so this cubic is the minimal polynomial.`, `$\\alpha$ は有理数でないので次数は $3$ で、この 3 次式が最小多項式です。`]],
        set: { fld: ci, a, b, c },
      };
    },
  ];
})();
