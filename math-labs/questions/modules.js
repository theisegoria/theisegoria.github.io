'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};

  /* ---------- shared mathematics (independent of the topic module) ---------- */
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const lcm = (a, b) => (a && b ? Math.abs(a * b) / gcd(a, b) : 0);
  const det2 = (a, b, c, d) => a * d - b * c;
  const det3 = (M) => M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);
  const pm = (rows) => `\\begin{pmatrix}${rows.map((r) => r.join('&')).join('\\\\')}\\end{pmatrix}`;
  // Smith form of a 2x2 integer matrix from its determinantal divisors
  const snf2 = (a, b, c, d) => { const d1 = gcd(gcd(a, b), gcd(c, d)), D = Math.abs(det2(a, b, c, d)); return [d1, d1 ? D / d1 : 0]; };
  // invariant factors of Z/a + Z/b + Z/c via Delta_1 = gcd, Delta_2 = gcd of pairwise products, Delta_3 = abc
  const inv3 = (a, b, c) => { const D1 = gcd(gcd(a, b), c), D2 = gcd(gcd(a * b, b * c), a * c), D3 = a * b * c; return [D1, D2 / D1, D3 / D2]; };
  const groupTeX = (ds) => { const t = ds.filter((x) => x !== 1); return t.length ? t.map((x) => (x ? `\\mathbb Z/${x}` : '\\mathbb Z')).join('\\oplus ') : '0'; };
  const PART = [1, 1, 2, 3, 5, 7, 11, 15, 22];
  const factorize = (n) => { const out = []; for (let p = 2; p * p <= n; p++) { let e = 0; while (n % p === 0) { n /= p; e++; } if (e) out.push([p, e]); } if (n > 1) out.push([n, 1]); return out; };
  const sgnTerm = (k, v, first) => (k === 0 ? '' : `${k < 0 ? '-' : first ? '' : '+'}${Math.abs(k) === 1 ? '' : Math.abs(k)}${v}`);
  const relTeX = (a, b) => `${sgnTerm(a, 'y_1', true)}${sgnTerm(b, 'y_2', !a)}=0`;
  // polynomial helpers: coefficient arrays, constant term first
  const pMul = (p, q) => { const r = new Array(p.length + q.length - 1).fill(0); p.forEach((a, i) => q.forEach((b, j) => { r[i + j] += a * b; })); return r; };
  const lin = (r) => [-r, 1];
  const linTeX = (r) => (r === 0 ? 'x' : `(x${r > 0 ? '-' : '+'}${Math.abs(r)})`);
  const linExpr = (r) => (r === 0 ? 'x' : `(x${r > 0 ? '-' : '+'}${Math.abs(r)})`);
  const powTeX = (r, e) => (e === 0 ? '' : e === 1 ? linTeX(r) : `${linTeX(r)}^{${e}}`);
  const powExpr = (r, e) => (e === 0 ? '1' : e === 1 ? linExpr(r) : `${linExpr(r)}^${e}`);
  const expTeX = (p) => { let s = ''; for (let k = p.length - 1; k >= 0; k--) { const a = p[k]; if (!a) continue; const mon = k === 0 ? '' : k === 1 ? 'x' : `x^{${k}}`, abs = Math.abs(a); s += (s ? (a < 0 ? '-' : '+') : a < 0 ? '-' : '') + (mon && abs === 1 ? '' : abs) + mon; } return s || '0'; };
  const deg = (p) => { let k = p.length - 1; while (k > 0 && !p[k]) k--; return k; };
  const vTeX = (v) => `(${v.join(',')})`;
  const r1 = (x) => Math.round(x * 10) / 10;

  /* ---------------- mod-smith ---------------- */
  const PRE1D = [[6, 10, 15], [3, 4, 5]];
  Q['mod-smith'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 9), o = a * b * c;
        return {
          q: [`The abelian group $G$ has generators $y_1, y_2, y_3$ and relations $${a}y_1 = 0$, $${b}y_2 = 0$, $${c}y_3 = 0$. How many elements does $G$ have?`, `アーベル群 $G$ の生成元は $y_1, y_2, y_3$、関係式は $${a}y_1 = 0$、$${b}y_2 = 0$、$${c}y_3 = 0$ です。$G$ の元はいくつありますか。`],
          a: { type: 'int', v: o },
          hint: ['Diagonal relations split the group into a direct sum of cyclic groups.', '対角な関係式は、群を巡回群の直和に分けます。'],
          sol: [[`The relation matrix is $\\operatorname{diag}(${a},${b},${c})$, so $G \\cong \\mathbb Z/${a} \\oplus \\mathbb Z/${b} \\oplus \\mathbb Z/${c}$.`, `関係行列は $\\operatorname{diag}(${a},${b},${c})$ なので、$G \\cong \\mathbb Z/${a} \\oplus \\mathbb Z/${b} \\oplus \\mathbb Z/${c}$ です。`], [`Its order is $${a}\\cdot${b}\\cdot${c} = ${o}$, the absolute value of the determinant of the relation matrix.`, `位数は $${a}\\cdot${b}\\cdot${c} = ${o}$ で、関係行列の行列式の絶対値に等しくなります。`]],
          ...(PRE1D.some((t) => t.join() === [a, b, c].join()) ? { set: { m: PRE1D.findIndex((t) => t.join() === [a, b, c].join()) + 1, k: 18 } } : {}),
        };
      }
      if (form === 1) {
        const g = r.pick([1, 2, 3, 4, 5, 6]); let a, b, c, d;
        do { a = g * r.int(-5, 5); b = g * r.int(-5, 5); c = g * r.int(-5, 5); d = g * r.int(-5, 5); } while (gcd(gcd(a, b), gcd(c, d)) !== g);
        return {
          q: [`What is the first invariant factor $d_1$ in the Smith normal form of $${pm([[a, b], [c, d]])}$?`, `$${pm([[a, b], [c, d]])}$ のスミス標準形の最初の単因子 $d_1$ はいくつですか。`],
          a: { type: 'int', v: g },
          hint: ['$d_1 = \\Delta_1$ is the gcd of the $1\\times1$ minors, that is, of all the entries.', '$d_1 = \\Delta_1$ は $1\\times1$ 小行列式、つまりすべての成分の gcd です。'],
          sol: [[`Row and column operations over $\\mathbb Z$ do not change the gcd of the entries, and in the Smith form it is the top left entry.`, `整数上の行と列の変形は成分の gcd を変えず、スミス標準形ではそれが左上の成分になります。`], [`$\\gcd(${a},${b},${c},${d}) = ${g}$, so $d_1 = ${g}$.`, `$\\gcd(${a},${b},${c},${d}) = ${g}$ なので $d_1 = ${g}$ です。`]],
        };
      }
      const zeros = r.int(1, 2), ds = [r.int(2, 7), r.int(2, 7), r.int(2, 7)];
      const pos = r.sample([0, 1, 2], zeros); pos.forEach((i) => { ds[i] = 0; });
      return {
        q: [`The relation matrix of a group $\\mathbb Z^3/A\\mathbb Z^3$ is $A = \\operatorname{diag}(${ds.join(',')})$. How many copies of $\\mathbb Z$ (the free rank) does the group contain in its decomposition?`, `群 $\\mathbb Z^3/A\\mathbb Z^3$ の関係行列は $A = \\operatorname{diag}(${ds.join(',')})$ です。分解に現れる $\\mathbb Z$ の個数（自由階数）はいくつですか。`],
        a: { type: 'int', v: zeros },
        hint: ['A zero on the diagonal is a generator with no relation at all.', '対角の 0 は、何の関係式もない生成元です。'],
        sol: [[`Each $0$ on the diagonal gives a summand $\\mathbb Z/0 = \\mathbb Z$, and each nonzero $d$ gives $\\mathbb Z/d$.`, `対角の $0$ はそれぞれ直和成分 $\\mathbb Z/0 = \\mathbb Z$ を与え、0 でない $d$ は $\\mathbb Z/d$ を与えます。`], [`So the group is $${groupTeX(ds)}$ with free rank $3 - \\operatorname{rank}A = ${zeros}$.`, `したがって群は $${groupTeX(ds)}$ で、自由階数は $3 - \\operatorname{rank}A = ${zeros}$ です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        let a, b, c, d, D;
        do { a = r.int(-6, 6); b = r.int(-6, 6); c = r.int(-6, 6); d = r.int(-6, 6); D = det2(a, b, c, d); } while (!D || Math.abs(D) > 60);
        const [d1, d2] = snf2(a, b, c, d);
        return {
          q: [`Find the Smith normal form $\\operatorname{diag}(d_1, d_2)$ of $A = ${pm([[a, b], [c, d]])}$, with $d_1 \\mid d_2$ and both positive.`, `$A = ${pm([[a, b], [c, d]])}$ のスミス標準形 $\\operatorname{diag}(d_1, d_2)$ を求めてください。$d_1 \\mid d_2$ で、どちらも正とします。`],
          a: { type: 'tuple', v: [d1, d2], labels: ['$d_1$', '$d_2$'] },
          hint: ['$d_1$ is the gcd of the entries and $d_1 d_2 = |\\det A|$.', '$d_1$ は成分の gcd で、$d_1 d_2 = |\\det A|$ です。'],
          sol: [[`$\\Delta_1 = \\gcd(${a},${b},${c},${d}) = ${d1}$ and $\\Delta_2 = |\\det A| = |${a}\\cdot${d < 0 ? `(${d})` : d} - ${b < 0 ? `(${b})` : b}\\cdot${c < 0 ? `(${c})` : c}| = ${Math.abs(D)}$.`, `$\\Delta_1 = \\gcd(${a},${b},${c},${d}) = ${d1}$、$\\Delta_2 = |\\det A| = |${a}\\cdot${d < 0 ? `(${d})` : d} - ${b < 0 ? `(${b})` : b}\\cdot${c < 0 ? `(${c})` : c}| = ${Math.abs(D)}$ です。`], [`So $d_1 = ${d1}$ and $d_2 = \\Delta_2/\\Delta_1 = ${d2}$: the group $\\mathbb Z^2/A\\mathbb Z^2$ is $${groupTeX([d1, d2])}$.`, `したがって $d_1 = ${d1}$、$d_2 = \\Delta_2/\\Delta_1 = ${d2}$ で、群 $\\mathbb Z^2/A\\mathbb Z^2$ は $${groupTeX([d1, d2])}$ です。`]],
        };
      }
      if (form === 1) {
        let m, n; do { m = r.int(2, 24); n = r.int(2, 24); } while (gcd(m, n) === 1 && r.chance(0.6));
        const g = gcd(m, n), l = lcm(m, n);
        return {
          q: [`Write $\\mathbb Z/${m} \\oplus \\mathbb Z/${n}$ as $\\mathbb Z/d_1 \\oplus \\mathbb Z/d_2$ with $d_1 \\mid d_2$ (allow $d_1 = 1$).`, `$\\mathbb Z/${m} \\oplus \\mathbb Z/${n}$ を $d_1 \\mid d_2$ となる $\\mathbb Z/d_1 \\oplus \\mathbb Z/d_2$ の形に書いてください（$d_1 = 1$ も可とします）。`],
          a: { type: 'tuple', v: [g, l], labels: ['$d_1$', '$d_2$'] },
          hint: ['Take the Smith form of $\\operatorname{diag}(m, n)$: the gcd of the entries and the determinant.', '$\\operatorname{diag}(m, n)$ のスミス標準形を考えます。成分の gcd と行列式です。'],
          sol: [[`For $\\operatorname{diag}(${m},${n})$, $\\Delta_1 = \\gcd(${m},${n}) = ${g}$ and $\\Delta_2 = ${m * n}$.`, `$\\operatorname{diag}(${m},${n})$ では $\\Delta_1 = \\gcd(${m},${n}) = ${g}$、$\\Delta_2 = ${m * n}$ です。`], [`So $d_1 = ${g}$, $d_2 = ${m * n}/${g} = ${l} = \\operatorname{lcm}(${m},${n})$.${g === 1 ? ` Since $d_1 = 1$, the group is cyclic: this is the Chinese remainder theorem.` : ''}`, `したがって $d_1 = ${g}$、$d_2 = ${m * n}/${g} = ${l} = \\operatorname{lcm}(${m},${n})$ です。${g === 1 ? '$d_1 = 1$ なので群は巡回群で、これは中国の剰余定理です。' : ''}`]],
        };
      }
      let A, D;
      do { A = [[r.int(1, 4), r.int(-3, 3), r.int(-3, 3)], [0, r.int(1, 4), r.int(-3, 3)], [r.int(-2, 2), 0, r.int(1, 4)]]; D = det3(A); } while (!D || Math.abs(D) > 90);
      return {
        q: [`How many elements does $\\mathbb Z^3/A\\mathbb Z^3$ have, for $A = ${pm(A)}$?`, `$A = ${pm(A)}$ のとき、$\\mathbb Z^3/A\\mathbb Z^3$ の元はいくつありますか。`],
        a: { type: 'int', v: Math.abs(D) },
        hint: ['The order is the product of the invariant factors, which is $|\\det A|$.', '位数は単因子の積で、それは $|\\det A|$ です。'],
        sol: [[`Unimodular row and column operations change $\\det A$ at most in sign, and the Smith form has determinant $d_1 d_2 d_3$.`, `ユニモジュラな行と列の変形は $\\det A$ の符号しか変えず、スミス標準形の行列式は $d_1 d_2 d_3$ です。`], [`Expanding, $\\det A = ${D}$, so the group has $${Math.abs(D)}$ elements: the index of the lattice $A\\mathbb Z^3$ in $\\mathbb Z^3$.`, `展開すると $\\det A = ${D}$ なので、群の元は $${Math.abs(D)}$ 個です。これは格子 $A\\mathbb Z^3$ の $\\mathbb Z^3$ における指数です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const pre = r.chance(0.3) ? r.pick(PRE1D) : [r.int(2, 18), r.int(2, 18), r.int(2, 18)], [a, b, c] = pre, ds = inv3(a, b, c);
        const pi = PRE1D.findIndex((t) => t.join() === pre.join());
        return {
          q: [`Find the invariant factors $d_1 \\mid d_2 \\mid d_3$ of $\\mathbb Z/${a} \\oplus \\mathbb Z/${b} \\oplus \\mathbb Z/${c}$ (allow $d_i = 1$).`, `$\\mathbb Z/${a} \\oplus \\mathbb Z/${b} \\oplus \\mathbb Z/${c}$ の単因子 $d_1 \\mid d_2 \\mid d_3$ を求めてください（$d_i = 1$ も可とします）。`],
          a: { type: 'tuple', v: ds, labels: ['$d_1$', '$d_2$', '$d_3$'] },
          hint: ['Use determinantal divisors of $\\operatorname{diag}(a,b,c)$: $\\Delta_1 = \\gcd(a,b,c)$, $\\Delta_2 = \\gcd(ab, bc, ca)$, $\\Delta_3 = abc$.', '$\\operatorname{diag}(a,b,c)$ の行列式因子を使います。$\\Delta_1 = \\gcd(a,b,c)$、$\\Delta_2 = \\gcd(ab, bc, ca)$、$\\Delta_3 = abc$ です。'],
          sol: [[`$\\Delta_1 = ${ds[0]}$, $\\Delta_2 = \\gcd(${a * b}, ${b * c}, ${a * c}) = ${ds[0] * ds[1]}$, $\\Delta_3 = ${a * b * c}$.`, `$\\Delta_1 = ${ds[0]}$、$\\Delta_2 = \\gcd(${a * b}, ${b * c}, ${a * c}) = ${ds[0] * ds[1]}$、$\\Delta_3 = ${a * b * c}$ です。`], [`So $d_1 = ${ds[0]}$, $d_2 = ${ds[1]}$, $d_3 = ${ds[2]}$, and the group is $${groupTeX(ds)}$: the same group, written so that each order divides the next.`, `したがって $d_1 = ${ds[0]}$、$d_2 = ${ds[1]}$、$d_3 = ${ds[2]}$ で、群は $${groupTeX(ds)}$ です。同じ群を、各位数が次を割り切るように書き直したものです。`]],
          ...(pi >= 0 ? { set: { m: pi + 1, k: 18 } } : {}),
        };
      }
      if (form === 1) {
        const ps = r.sample([2, 3, 5, 7], r.int(1, 2)).sort((x, y) => x - y), es = ps.map(() => r.int(1, 4));
        const n = ps.reduce((s, p, i) => s * p ** es[i], 1), cnt = es.reduce((s, e) => s * PART[e], 1);
        return {
          q: [`How many abelian groups of order $${n}$ are there, up to isomorphism?`, `位数 $${n}$ のアーベル群は、同型を除いていくつありますか。`],
          a: { type: 'int', v: cnt },
          hint: ['Split into $p$-parts. A group of order $p^e$ is $\\mathbb Z/p^{e_1}\\oplus\\cdots$ with $e_1+e_2+\\cdots = e$: one group for each partition of $e$.', '$p$ 部分に分けます。位数 $p^e$ の群は $e_1+e_2+\\cdots = e$ となる $\\mathbb Z/p^{e_1}\\oplus\\cdots$ で、$e$ の分割ごとに 1 つです。'],
          sol: [[`$${n} = ${ps.map((p, i) => (es[i] > 1 ? `${p}^{${es[i]}}` : p)).join('\\cdot')}$, and the group is the direct sum of its parts of prime power order.`, `$${n} = ${ps.map((p, i) => (es[i] > 1 ? `${p}^{${es[i]}}` : p)).join('\\cdot')}$ で、群は素数べき位数の部分の直和です。`], [`The numbers of partitions are ${es.map((e) => `$p(${e}) = ${PART[e]}$`).join(', ')}, so there are $${cnt}$ groups.`, `分割数は ${es.map((e) => `$p(${e}) = ${PART[e]}$`).join('、')} なので、群は $${cnt}$ 個です。`]],
        };
      }
      const kind = r.int(0, 2); let a, b, c, d;
      if (kind === 0) { do { a = r.int(-6, 6); b = r.int(-6, 6); c = r.int(-6, 6); d = r.int(-6, 6); } while (gcd(gcd(a, b), gcd(c, d)) !== 1 || !det2(a, b, c, d) || Math.abs(det2(a, b, c, d)) < 2); }
      else if (kind === 1) { const g = r.int(2, 3); do { a = g * r.int(-3, 3); b = g * r.int(-3, 3); c = g * r.int(-3, 3); d = g * r.int(-3, 3); } while (!det2(a, b, c, d)); }
      else { const s = r.nz(-3, 3), g = r.int(2, 3); a = g * r.nz(-2, 2); b = g * r.nz(-2, 2); c = s * a; d = s * b; }
      const [d1, d2] = snf2(a, b, c, d), D = Math.abs(det2(a, b, c, d));
      const opts = [['Yes, it is cyclic of order $|\\det A|$', 'はい。位数 $|\\det A|$ の巡回群です'], ['No: every entry is divisible by some $d_1 > 1$, so it is $\\mathbb Z/d_1 \\oplus \\mathbb Z/d_2$ with $d_1 > 1$', 'いいえ。すべての成分がある $d_1 > 1$ で割り切れるので、$d_1 > 1$ の $\\mathbb Z/d_1 \\oplus \\mathbb Z/d_2$ です'], ['No: $\\det A = 0$ and $d_1 > 1$, so $G \\cong \\mathbb Z/d_1 \\oplus \\mathbb Z$ is infinite and not cyclic', 'いいえ。$\\det A = 0$ かつ $d_1 > 1$ なので、$G \\cong \\mathbb Z/d_1 \\oplus \\mathbb Z$ は無限群で、巡回群ではありません']];
      return {
        q: [`The group $G$ has generators $y_1, y_2$ and relations $${relTeX(a, c)}$ and $${relTeX(b, d)}$. Is $G$ cyclic?`, `群 $G$ の生成元は $y_1, y_2$、関係式は $${relTeX(a, c)}$ と $${relTeX(b, d)}$ です。$G$ は巡回群ですか。`],
        a: { type: 'choice', opts, v: kind, fixed: true },
        hint: ['Put the relations as the columns of a matrix and look at $\\gcd$ of the entries and $\\det$.', '関係式を行列の列に並べ、成分の gcd と行列式を見ます。'],
        sol: [[`The relation matrix is $${pm([[a, b], [c, d]])}$, with $\\gcd$ of the entries $${d1}$ and determinant $${det2(a, b, c, d)}$.`, `関係行列は $${pm([[a, b], [c, d]])}$ で、成分の gcd は $${d1}$、行列式は $${det2(a, b, c, d)}$ です。`], [kind === 0 ? `So $d_1 = 1$, $d_2 = ${D}$ and $G \\cong \\mathbb Z/${D}$ is cyclic.` : kind === 1 ? `So $G \\cong \\mathbb Z/${d1} \\oplus \\mathbb Z/${d2}$; it is not cyclic because no element has order more than $${d2} < ${D}$.` : `So $d_2 = 0$ and $G \\cong ${groupTeX([d1, 0])}$: infinite, and not cyclic because its torsion part $\\mathbb Z/${d1}$ is not trivial (an infinite cyclic group has no elements of finite order except $0$).`, kind === 0 ? `したがって $d_1 = 1$、$d_2 = ${D}$ で、$G \\cong \\mathbb Z/${D}$ は巡回群です。` : kind === 1 ? `したがって $G \\cong \\mathbb Z/${d1} \\oplus \\mathbb Z/${d2}$ です。位数が $${d2} < ${D}$ を超える元がないので、巡回群ではありません。` : `したがって $d_2 = 0$ で、$G \\cong ${groupTeX([d1, 0])}$ です。無限群で、ねじれ部分 $\\mathbb Z/${d1}$ が自明でないので巡回群ではありません（無限巡回群には $0$ 以外に有限位数の元がありません）。`]],
      };
    },
  ];

  /* ---------------- mod-lattice ---------------- */
  const pickLattice = (r, minAbs = 1, maxAbs = 40) => { let a, b, c, d, D; do { a = r.int(-4, 4); b = r.int(-4, 4); c = r.int(-4, 4); d = r.int(-4, 4); D = det2(a, b, c, d); } while (Math.abs(D) < minAbs || Math.abs(D) > maxAbs); return [a, b, c, d, D]; };
  const latQ = (a, b, c, d) => [`the lattice $\\Lambda \\subset \\mathbb Z^2$ spanned by $v_1 = (${a},${c})$ and $v_2 = (${b},${d})$`, `$v_1 = (${a},${c})$ と $v_2 = (${b},${d})$ が張る格子 $\\Lambda \\subset \\mathbb Z^2$`];
  const orderMod = (a, b, c, d, x) => { const D = Math.abs(det2(a, b, c, d)), u = d * x[0] - b * x[1], w = -c * x[0] + a * x[1]; return D / gcd(D, gcd(u, w)); };
  Q['mod-lattice'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [a, b, c, d, D] = pickLattice(r), L1 = latQ(a, b, c, d);
        return {
          q: [`What is the index $[\\mathbb Z^2 : \\Lambda]$ of ${L1[0]}?`, `${L1[1]}の指数 $[\\mathbb Z^2 : \\Lambda]$ はいくつですか。`],
          a: { type: 'int', v: Math.abs(D) },
          hint: ['The index is the area of a fundamental parallelogram, which holds one point of each coset.', '指数は基本平行四辺形の面積で、そこには各剰余類の点がちょうど 1 つずつあります。'],
          sol: [[`The index is $|\\det(v_1\\ v_2)| = |${a}\\cdot${d < 0 ? `(${d})` : d} - ${b < 0 ? `(${b})` : b}\\cdot${c < 0 ? `(${c})` : c}| = ${Math.abs(D)}$.`, `指数は $|\\det(v_1\\ v_2)| = |${a}\\cdot${d < 0 ? `(${d})` : d} - ${b < 0 ? `(${b})` : b}\\cdot${c < 0 ? `(${c})` : c}| = ${Math.abs(D)}$ です。`], [`So $\\mathbb Z^2/\\Lambda$ has $${Math.abs(D)}$ elements, and the parallelogram spanned by $v_1, v_2$ contains $${Math.abs(D)}$ integer points if two of its sides are left open.`, `したがって $\\mathbb Z^2/\\Lambda$ の元は $${Math.abs(D)}$ 個で、$v_1, v_2$ が張る平行四辺形は、2 辺を開いておけば整数点を $${Math.abs(D)}$ 個含みます。`]],
          set: { a, b, c, d },
        };
      }
      if (form === 1) {
        let a, b, c, d, D, x, yes;
        for (;;) {
          [a, b, c, d, D] = pickLattice(r, 2, 16); yes = r.chance(0.5);
          if (yes) { const s = r.int(-2, 2), t = r.int(-2, 2); x = [s * a + t * b, s * c + t * d]; }
          else x = [r.int(-6, 6), r.int(-4, 4)];
          if (Math.abs(x[0]) > 6 || Math.abs(x[1]) > 4) continue;
          const inL = (d * x[0] - b * x[1]) % D === 0 && (-c * x[0] + a * x[1]) % D === 0;
          if (inL === yes) break;
        }
        const L1 = latQ(a, b, c, d), u = d * x[0] - b * x[1], w = -c * x[0] + a * x[1];
        return {
          q: [`Does $x = (${x[0]},${x[1]})$ lie in ${L1[0]}?`, `$x = (${x[0]},${x[1]})$ は${L1[1]}に入りますか。`],
          a: { type: 'choice', opts: [['Yes', 'はい'], ['No', 'いいえ']], v: yes ? 0 : 1, fixed: true },
          hint: ['Solve $s v_1 + t v_2 = x$ and ask whether $s$ and $t$ are integers.', '$s v_1 + t v_2 = x$ を解き、$s$ と $t$ が整数かどうかを調べます。'],
          sol: [[`By Cramer's rule $s = ${u}/${D}$ and $t = ${w}/${D}$.`, `クラメルの公式より $s = ${u}/${D}$、$t = ${w}/${D}$ です。`], [yes ? `Both are integers, so $x \\in \\Lambda$: its coset is $0$ in $\\mathbb Z^2/\\Lambda$.` : `They are not both integers, so $x \\notin \\Lambda$ and $x + \\Lambda$ is a nonzero coset.`, yes ? 'どちらも整数なので $x \\in \\Lambda$ で、その剰余類は $\\mathbb Z^2/\\Lambda$ の $0$ です。' : 'どちらも整数というわけではないので $x \\notin \\Lambda$ で、$x + \\Lambda$ は 0 でない剰余類です。']],
          set: { a, b, c, d, px: x[0], py: x[1] },
        };
      }
      const m = r.int(2, 4), n = r.int(2, 4), x = [r.int(-6, 6), r.int(-4, 4)], k = [((x[0] % m) + m) % m, ((x[1] % n) + n) % n];
      return {
        q: [`Let $\\Lambda = ${m}\\mathbb Z \\times ${n}\\mathbb Z$, spanned by $(${m},0)$ and $(0,${n})$, so that $\\mathbb Z^2/\\Lambda = \\mathbb Z/${m} \\oplus \\mathbb Z/${n}$. Which element is the coset of $x = (${x[0]},${x[1]})$?`, `$(${m},0)$ と $(0,${n})$ が張る $\\Lambda = ${m}\\mathbb Z \\times ${n}\\mathbb Z$ を考えると、$\\mathbb Z^2/\\Lambda = \\mathbb Z/${m} \\oplus \\mathbb Z/${n}$ です。$x = (${x[0]},${x[1]})$ の剰余類はどの元ですか。`],
        a: { type: 'tuple', v: k, labels: [`mod $${m}$`, `mod $${n}$`] },
        hint: ['Reduce each coordinate separately, into $0, 1, \\dots$', '各座標を別々に $0, 1, \\dots$ の範囲へ簡約します。'],
        sol: [[`$${x[0]} \\equiv ${k[0]} \\pmod{${m}}$ and $${x[1]} \\equiv ${k[1]} \\pmod{${n}}$.`, `$${x[0]} \\equiv ${k[0]} \\pmod{${m}}$、$${x[1]} \\equiv ${k[1]} \\pmod{${n}}$ です。`], [`So $x + \\Lambda = (${k[0]}, ${k[1]})$: the point of the fundamental rectangle $[0,${m}) \\times [0,${n})$ in the same coset as $x$.`, `したがって $x + \\Lambda = (${k[0]}, ${k[1]})$ です。これは基本長方形 $[0,${m}) \\times [0,${n})$ の中で $x$ と同じ剰余類に属する点です。`]],
        set: { a: m, b: 0, c: 0, d: n, px: x[0], py: x[1] },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        let a, b, c, d, D, x, o;
        do { [a, b, c, d, D] = pickLattice(r, 3, 24); x = [r.int(-6, 6), r.int(-4, 4)]; o = orderMod(a, b, c, d, x); } while (o === 1);
        const L1 = latQ(a, b, c, d), u = d * x[0] - b * x[1], w = -c * x[0] + a * x[1];
        return {
          q: [`What is the order of $x + \\Lambda$ in $\\mathbb Z^2/\\Lambda$, for $x = (${x[0]},${x[1]})$ and ${L1[0]}?`, `$x = (${x[0]},${x[1]})$、${L1[1]}のとき、$\\mathbb Z^2/\\Lambda$ における $x + \\Lambda$ の位数はいくつですか。`],
          a: { type: 'int', v: o },
          hint: ['$nx \\in \\Lambda$ exactly when $n\\,\\operatorname{adj}(A)\\,x$ is divisible by $\\det A$.', '$nx \\in \\Lambda$ となるのは、$n\\,\\operatorname{adj}(A)\\,x$ が $\\det A$ で割り切れるときちょうどです。'],
          sol: [[`Write $nx = A y$; then $y = n A^{-1}x = n\\,(${u}, ${w})/${D}$.`, `$nx = A y$ と書くと $y = n A^{-1}x = n\\,(${u}, ${w})/${D}$ です。`], [`This is integral exactly when $${Math.abs(D)}/\\gcd(${Math.abs(D)}, ${Math.abs(u)}, ${Math.abs(w)}) = ${o}$ divides $n$, so the order is $${o}$.`, `これが整数になるのは $${Math.abs(D)}/\\gcd(${Math.abs(D)}, ${Math.abs(u)}, ${Math.abs(w)}) = ${o}$ が $n$ を割り切るときちょうどなので、位数は $${o}$ です。`]],
          set: { a, b, c, d, px: x[0], py: x[1] },
        };
      }
      if (form === 1) {
        let a, b, c, d, D; do { [a, b, c, d, D] = pickLattice(r, 2, 32); } while (r.chance(0.6) && gcd(gcd(a, b), gcd(c, d)) === 1);
        const [d1, d2] = snf2(a, b, c, d), L1 = latQ(a, b, c, d);
        return {
          q: [`Write $\\mathbb Z^2/\\Lambda$ as $\\mathbb Z/d_1 \\oplus \\mathbb Z/d_2$ with $d_1 \\mid d_2$, for ${L1[0]}.`, `${L1[1]}について、$\\mathbb Z^2/\\Lambda$ を $d_1 \\mid d_2$ となる $\\mathbb Z/d_1 \\oplus \\mathbb Z/d_2$ の形に書いてください。`],
          a: { type: 'tuple', v: [d1, d2], labels: ['$d_1$', '$d_2$'] },
          hint: ['Smith normal form of $A = (v_1\\ v_2)$: $d_1$ is the gcd of the entries, $d_1 d_2 = |\\det A|$.', '$A = (v_1\\ v_2)$ のスミス標準形です。$d_1$ は成分の gcd、$d_1 d_2 = |\\det A|$ です。'],
          sol: [[`$A = ${pm([[a, b], [c, d]])}$ has $\\gcd$ of entries $${d1}$ and $|\\det A| = ${Math.abs(D)}$.`, `$A = ${pm([[a, b], [c, d]])}$ の成分の gcd は $${d1}$、$|\\det A| = ${Math.abs(D)}$ です。`], [`So $d_1 = ${d1}$, $d_2 = ${d2}$, and $\\mathbb Z^2/\\Lambda \\cong ${groupTeX([d1, d2])}$${d1 === 1 ? ', a cyclic group' : `, which is not cyclic since $\\Lambda \\subset ${d1}\\mathbb Z^2$`}.`, `したがって $d_1 = ${d1}$、$d_2 = ${d2}$ で、$\\mathbb Z^2/\\Lambda \\cong ${groupTeX([d1, d2])}$ です${d1 === 1 ? '。巡回群です。' : `。$\\Lambda \\subset ${d1}\\mathbb Z^2$ なので巡回群ではありません。`}`]],
          set: { a, b, c, d },
        };
      }
      const m = r.int(1, 4), b = r.int(-4, 4), t = r.int(1, 4), N = m * t;
      return {
        q: [`The lattice spanned by $(${m}, 0)$ and $(${b}, t)$ with $t > 0$ has index $${N}$ in $\\mathbb Z^2$. What is $t$?`, `$t > 0$ として $(${m}, 0)$ と $(${b}, t)$ が張る格子の $\\mathbb Z^2$ における指数は $${N}$ です。$t$ はいくつですか。`],
        a: { type: 'int', v: t },
        hint: ['The index is $|\\det|$ of the matrix with these columns.', '指数はこれらを列とする行列の $|\\det|$ です。'],
        sol: [[`$\\det ${pm([[m, b], [0, 't']])} = ${m}t$, and this is the index.`, `$\\det ${pm([[m, b], [0, 't']])} = ${m}t$ で、これが指数です。`], [`So $${m}t = ${N}$ and $t = ${t}$: shearing the second vector sideways by $${b}$ does not change the area of the cell.`, `したがって $${m}t = ${N}$ より $t = ${t}$ です。2 番目のベクトルを横に $${b}$ だけずらしても、基本領域の面積は変わりません。`]],
        set: { a: m, b, c: 0, d: t },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const kind = r.int(0, 3), k = r.int(1, 2);
        const F = [
          { v1: ['t', '1'], v2: ['1', 't'], e: 't^2-1', tex: 't^2-1', dom: [1.5, 5], lo: 2, v3: 8, set3: { a: 3, b: 1, c: 1, d: 3 } },
          { v1: ['t', `${k}`], v2: [`${k}`, 't'], e: `t^2-${k * k}`, tex: `t^2-${k * k}`, dom: [k + 0.5, k + 4], lo: k + 1, v3: 9 - k * k, set3: { a: 3, b: k, c: k, d: 3 } },
          { v1: ['t', '1'], v2: ['t', 't+1'], e: 't^2', tex: 't^2', dom: [0.5, 4], lo: 1, v3: 9, set3: { a: 3, b: 3, c: 1, d: 4 } },
          { v1: ['t+1', 't'], v2: ['t', 't+1'], e: '2t+1', tex: '2t+1', dom: [0.5, 4], lo: 0, v3: 7, set3: { a: 4, b: 3, c: 3, d: 4 } },
        ][kind];
        return {
          q: [`For an integer $t \\ge ${F.lo}$, the lattice $\\Lambda$ is spanned by $v_1 = (${F.v1.join(',')})$ and $v_2 = (${F.v2.join(',')})$. Give the index $[\\mathbb Z^2 : \\Lambda]$ as a formula in $t$.`, `整数 $t \\ge ${F.lo}$ に対し、格子 $\\Lambda$ を $v_1 = (${F.v1.join(',')})$ と $v_2 = (${F.v2.join(',')})$ が張るものとします。指数 $[\\mathbb Z^2 : \\Lambda]$ を $t$ の式で答えてください。`],
          a: { type: 'expr', v: F.e, vars: ['t'], dom: { t: F.dom }, lhs: ['$[\\mathbb Z^2:\\Lambda] =$', '$[\\mathbb Z^2:\\Lambda] =$'] },
          hint: ['The index is $|\\det(v_1\\ v_2)|$.', '指数は $|\\det(v_1\\ v_2)|$ です。'],
          sol: [[`$\\det ${pm([[F.v1[0], F.v2[0]], [F.v1[1], F.v2[1]]])} = ${F.tex}$.`, `$\\det ${pm([[F.v1[0], F.v2[0]], [F.v1[1], F.v2[1]]])} = ${F.tex}$ です。`], [`For $t \\ge ${F.lo}$ this is positive, so it is the index itself; at $t = 3$ the figure shows $${F.v3}$ points in the fundamental domain.`, `$t \\ge ${F.lo}$ ではこれは正なので、そのまま指数です。$t = 3$ の場合、図の基本領域には点が $${F.v3}$ 個あります。`]],
          set: F.set3,
        };
      }
      if (form === 1) {
        const [a, b, c, d] = pickLattice(r, 2, 32), [d1, d2] = snf2(a, b, c, d), cnt = gcd(2, d1) * gcd(2, d2) - 1, L1 = latQ(a, b, c, d);
        return {
          q: [`How many elements of order exactly $2$ does $\\mathbb Z^2/\\Lambda$ have, for ${L1[0]}?`, `${L1[1]}について、$\\mathbb Z^2/\\Lambda$ に位数がちょうど $2$ の元はいくつありますか。`],
          a: { type: 'int', v: cnt },
          hint: ['First find $\\mathbb Z/d_1 \\oplus \\mathbb Z/d_2$. In $\\mathbb Z/d$ the equation $2y = 0$ has $\\gcd(2, d)$ solutions.', 'まず $\\mathbb Z/d_1 \\oplus \\mathbb Z/d_2$ を求めます。$\\mathbb Z/d$ で $2y = 0$ の解は $\\gcd(2, d)$ 個です。'],
          sol: [[`The Smith form gives $\\mathbb Z^2/\\Lambda \\cong ${groupTeX([d1, d2])}$ ($d_1 = ${d1}$, $d_2 = ${d2}$).`, `スミス標準形から $\\mathbb Z^2/\\Lambda \\cong ${groupTeX([d1, d2])}$（$d_1 = ${d1}$、$d_2 = ${d2}$）です。`], [`The solutions of $2y = 0$ number $\\gcd(2,${d1})\\gcd(2,${d2}) = ${cnt + 1}$; removing $y = 0$ leaves $${cnt}$ element${cnt === 1 ? '' : 's'} of order $2$.`, `$2y = 0$ の解は $\\gcd(2,${d1})\\gcd(2,${d2}) = ${cnt + 1}$ 個で、$y = 0$ を除くと位数 $2$ の元は $${cnt}$ 個です。`]],
          set: { a, b, c, d },
        };
      }
      const [a, b, c, d] = pickLattice(r, 2, 32), [d1, d2] = snf2(a, b, c, d), L1 = latQ(a, b, c, d);
      return {
        q: [`What is the smallest positive integer $n$ with $n\\mathbb Z^2 \\subset \\Lambda$, for ${L1[0]}?`, `${L1[1]}について、$n\\mathbb Z^2 \\subset \\Lambda$ となる最小の正の整数 $n$ はいくつですか。`],
        a: { type: 'int', v: d2 },
        hint: ['$n\\mathbb Z^2 \\subset \\Lambda$ means that $n$ kills every element of $\\mathbb Z^2/\\Lambda$: $n$ is its exponent.', '$n\\mathbb Z^2 \\subset \\Lambda$ は、$n$ が $\\mathbb Z^2/\\Lambda$ のすべての元を消すことを意味します。つまり $n$ はその指数（exponent）です。'],
        sol: [[`$\\mathbb Z^2/\\Lambda \\cong ${groupTeX([d1, d2])}$, from $\\gcd = ${d1}$ and $|\\det| = ${d1 * d2}$.`, `gcd $= ${d1}$、$|\\det| = ${d1 * d2}$ より $\\mathbb Z^2/\\Lambda \\cong ${groupTeX([d1, d2])}$ です。`], [`The least $n$ killing every element is the largest invariant factor $d_2 = ${d2}$${d1 > 1 ? `, smaller than the index $${d1 * d2}$ because the group is not cyclic` : ', equal to the index because the group is cyclic'}.`, `すべての元を消す最小の $n$ は最大の単因子 $d_2 = ${d2}$ です${d1 > 1 ? `。群が巡回群でないので、指数 $${d1 * d2}$ より小さくなります。` : '。群が巡回群なので指数と一致します。'}`]],
        set: { a, b, c, d },
      };
    },
  ];

  /* ---------------- mod-cyclic ---------------- */
  // a chain of invariant factors over one or two roots: exponent pairs [[e1, f1], [e2, f2], ...] with e_i <= e_{i+1}
  const chainTeX = (roots, ch) => ch.map((e) => e.map((k, i) => powTeX(roots[i], k)).join('') || '1');
  const chainExpr = (roots, e) => e.map((k, i) => powExpr(roots[i], k)).join('*');
  const randChain = (r) => {
    // dimension 3 to 5, one or two roots, two or three invariant factors
    for (;;) {
      const roots = r.sample([-2, -1, 0, 1, 2, 3], 2), nInv = r.int(2, 3), ch = [];
      let prev = [0, 0];
      for (let i = 0; i < nInv; i++) { const e = [prev[0] + r.int(0, 1), prev[1] + r.int(0, 1)]; if (!e[0] && !e[1]) e[r.int(0, 1)] = 1; ch.push(e); prev = e; }
      const dim = ch.reduce((s, e) => s + e[0] + e[1], 0);
      if (dim >= 3 && dim <= 6) return { roots, ch, dim };
    }
  };
  const vecSet = (A, v) => ({ A, v1: v[0], v2: v[1], v3: v[2] });
  const rv = (r, zero = []) => [0, 1, 2].map((i) => (zero.includes(i) ? 0 : r1(r.pick([-1, 1]) * r.int(2, 15) / 10)));
  Q['mod-cyclic'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const roots = r.sample([-3, -2, -1, 0, 1, 2, 3], r.int(1, 3)), quad = r.chance(0.4);
        let p = [1]; roots.forEach((x) => { p = pMul(p, lin(x)); }); if (quad) p = pMul(p, [1, 0, 1]);
        const dg = deg(p);
        return {
          q: [`What is the dimension over $\\mathbb Q$ of the cyclic module $\\mathbb Q[x]/(f)$ with $f = ${expTeX(p)}$?`, `$f = ${expTeX(p)}$ のとき、巡回加群 $\\mathbb Q[x]/(f)$ の $\\mathbb Q$ 上の次元はいくつですか。`],
          a: { type: 'int', v: dg },
          hint: ['Divide by $f$: every class has a unique remainder of degree less than $\\deg f$.', '$f$ で割ると、どの類にも次数が $\\deg f$ 未満のただ一つの余りがあります。'],
          sol: [[`The classes of $1, x, \\dots, x^{${dg - 1}}$ form a basis, because division by $f$ leaves a unique remainder of degree below $${dg}$.`, `$f$ で割った余りは次数 $${dg}$ 未満でただ一つに決まるので、$1, x, \\dots, x^{${dg - 1}}$ の類が基底になります。`], [`So $\\dim\\mathbb Q[x]/(f) = \\deg f = ${dg}$; on this basis $x$ acts by the companion matrix of $f$.`, `したがって $\\dim\\mathbb Q[x]/(f) = \\deg f = ${dg}$ で、この基底では $x$ は $f$ のコンパニオン行列として作用します。`]],
        };
      }
      if (form === 1) {
        if (r.chance(0.5)) {
          const which = r.int(0, 1), v = which ? rv(r, [0, 1]) : rv(r, [2]);
          const ans = which ? 'x+1' : 'x-1';
          return {
            q: [`Let $A = \\operatorname{diag}(1,1,-1)$ act on $\\mathbb Q^3$. What is the annihilator $\\operatorname{ann}(v)$ (monic) of $v = ${vTeX(v)}$?`, `$A = \\operatorname{diag}(1,1,-1)$ が $\\mathbb Q^3$ に作用するとします。$v = ${vTeX(v)}$ の零化イデアルのモニックな生成元 $\\operatorname{ann}(v)$ は何ですか。`],
            a: { type: 'expr', v: ans, vars: ['x'], lhs: ['$\\operatorname{ann}(v) =$', '$\\operatorname{ann}(v) =$'] },
            hint: ['Check whether $v$ is an eigenvector.', '$v$ が固有ベクトルかどうかを調べます。'],
            sol: [[`$Av = ${vTeX(v.map((x, i) => (i === 2 ? r1(-x) || 0 : x)))} = ${which ? '-' : ''}v$, so $v$ is an eigenvector with eigenvalue $${which ? -1 : 1}$.`, `$Av = ${vTeX(v.map((x, i) => (i === 2 ? r1(-x) || 0 : x)))} = ${which ? '-' : ''}v$ なので、$v$ は固有値 $${which ? -1 : 1}$ の固有ベクトルです。`], [`A nonzero constant does not kill $v$, so $\\operatorname{ann}(v) = ${ans}$ and $\\mathbb Q[x]v$ is the line through $v$.`, `0 でない定数は $v$ を消さないので $\\operatorname{ann}(v) = ${ans}$ で、$\\mathbb Q[x]v$ は $v$ を通る直線です。`]],
            set: vecSet(0, v),
          };
        }
        const lam = r.sample([-3, -2, -1, 0, 1, 2, 3, 4], 3), i = r.int(0, 2), s = r.nz(-3, 3), v = [0, 0, 0]; v[i] = s;
        return {
          q: [`Let $A = \\operatorname{diag}(${lam.join(',')})$ act on $\\mathbb Q^3$. What is $\\operatorname{ann}(v)$ for $v = ${vTeX(v)}$?`, `$A = \\operatorname{diag}(${lam.join(',')})$ が $\\mathbb Q^3$ に作用するとします。$v = ${vTeX(v)}$ の $\\operatorname{ann}(v)$ は何ですか。`],
          a: { type: 'expr', v: linExpr(lam[i]), vars: ['x'], lhs: ['$\\operatorname{ann}(v) =$', '$\\operatorname{ann}(v) =$'] },
          hint: ['$v$ is a multiple of a standard basis vector.', '$v$ は標準基底ベクトルの定数倍です。'],
          sol: [[`$Av = ${lam[i]}v$, so $(A - ${lam[i] < 0 ? `(${lam[i]})` : lam[i]}I)v = 0$.`, `$Av = ${lam[i]}v$ なので $(A - ${lam[i] < 0 ? `(${lam[i]})` : lam[i]}I)v = 0$ です。`], [`No constant kills $v \\ne 0$, so $\\operatorname{ann}(v) = ${linTeX(lam[i]).replace(/^\(|\)$/g, '')}$, of degree 1: $\\mathbb Q[x]v$ is a line.`, `0 でない $v$ を消す定数はないので $\\operatorname{ann}(v) = ${linTeX(lam[i]).replace(/^\(|\)$/g, '')}$ で、次数は 1、$\\mathbb Q[x]v$ は直線です。`]],
        };
      }
      const { roots, ch, dim } = randChain(r), ct = chainTeX(roots, ch);
      return {
        q: [`A $\\mathbb Q[x]$-module $V$ is $${ct.map((t) => `\\mathbb Q[x]/(${t})`).join('\\oplus ')}$. What is $\\dim_{\\mathbb Q} V$?`, `$\\mathbb Q[x]$ 加群 $V$ は $${ct.map((t) => `\\mathbb Q[x]/(${t})`).join('\\oplus ')}$ です。$\\dim_{\\mathbb Q} V$ はいくつですか。`],
        a: { type: 'int', v: dim },
        hint: ['Each summand $\\mathbb Q[x]/(d)$ has dimension $\\deg d$.', '各直和成分 $\\mathbb Q[x]/(d)$ の次元は $\\deg d$ です。'],
        sol: [[`The degrees of the invariant factors are ${ch.map((e) => e[0] + e[1]).join(', ')}.`, `単因子の次数は ${ch.map((e) => e[0] + e[1]).join('、')} です。`], [`Adding them, $\\dim V = ${dim}$, which is also the degree of the characteristic polynomial, the product of the invariant factors.`, `足し合わせると $\\dim V = ${dim}$ で、これは単因子の積である特性多項式の次数でもあります。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const { roots, ch } = randChain(r), ct = chainTeX(roots, ch), last = ch[ch.length - 1], ask = r.int(0, 1);
        const ansE = ask ? ch.map((e) => chainExpr(roots, e)).join('*') : chainExpr(roots, last);
        const chiE = [ch.reduce((s, e) => s + e[0], 0), ch.reduce((s, e) => s + e[1], 0)];
        const ansT = ask ? chiE.map((k, i) => powTeX(roots[i], k)).join('') : ct[ct.length - 1];
        return {
          q: [`A matrix $A$ has invariant factors $${ct.join(',\\ ')}$. What is its ${ask ? 'characteristic' : 'minimal'} polynomial?`, `行列 $A$ の単因子は $${ct.join(',\\ ')}$ です。${ask ? '特性多項式' : '最小多項式'}は何ですか。`],
          a: { type: 'expr', v: ansE, vars: ['x'], lhs: [ask ? '$\\chi_A(x) =$' : '$m_A(x) =$', ask ? '$\\chi_A(x) =$' : '$m_A(x) =$'] },
          hint: [ask ? 'The characteristic polynomial is the product of all the invariant factors.' : 'The minimal polynomial is the last invariant factor, the one all the others divide.', ask ? '特性多項式はすべての単因子の積です。' : '最小多項式は最後の単因子、つまり他のすべてが割り切るものです。'],
          sol: [[`The module is $\\bigoplus_i \\mathbb Q[x]/(d_i)$, and $x$ acts on each summand with characteristic and minimal polynomial $d_i$.`, `加群は $\\bigoplus_i \\mathbb Q[x]/(d_i)$ で、$x$ は各直和成分に特性多項式も最小多項式も $d_i$ であるように作用します。`], [ask ? `So $\\chi_A$ is the product, $${ansT}$.` : `A polynomial kills the sum exactly when every $d_i$ divides it; since they all divide the last one, $m_A = ${ansT}$.`, ask ? `したがって $\\chi_A$ は積 $${ansT}$ です。` : `多項式が直和を消すのは、すべての $d_i$ がそれを割り切るときちょうどです。すべてが最後の単因子を割り切るので $m_A = ${ansT}$ です。`]],
        };
      }
      if (form === 1) {
        const { roots, ch } = randChain(r), ct = chainTeX(roots, ch), i = r.int(0, 1), cnt = ch.filter((e) => e[i] > 0).length;
        return {
          q: [`A matrix $A$ has invariant factors $${ct.join(',\\ ')}$. What is $\\dim\\ker(A - ${roots[i] < 0 ? `(${roots[i]})` : roots[i]}I)$, the number of independent eigenvectors for $${roots[i]}$?`, `行列 $A$ の単因子は $${ct.join(',\\ ')}$ です。$\\dim\\ker(A - ${roots[i] < 0 ? `(${roots[i]})` : roots[i]}I)$、つまり固有値 $${roots[i]}$ の一次独立な固有ベクトルの数はいくつですか。`],
          a: { type: 'int', v: cnt },
          hint: [`$\\dim\\ker d(A) = \\sum_i \\deg\\gcd(d, d_i)$ with $d = ${linTeX(roots[i]).replace(/^\(|\)$/g, '')}$.`, `$d = ${linTeX(roots[i]).replace(/^\(|\)$/g, '')}$ として $\\dim\\ker d(A) = \\sum_i \\deg\\gcd(d, d_i)$ です。`],
          sol: [[`Each invariant factor divisible by $${linTeX(roots[i]).replace(/^\(|\)$/g, '')}$ contributes one eigenvector (one Jordan block for $${roots[i]}$); the others contribute none.`, `$${linTeX(roots[i]).replace(/^\(|\)$/g, '')}$ で割り切れる単因子はそれぞれ固有ベクトルを 1 つ（$${roots[i]}$ のジョルダン細胞を 1 つ）与え、他は何も与えません。`], [`${cnt} of the invariant factors are divisible by it, so the eigenspace has dimension $${cnt}$.`, `それで割り切れる単因子は ${cnt} 個なので、固有空間の次元は $${cnt}$ です。`]],
        };
      }
      const kind = r.int(0, 2), v = kind === 0 ? rv(r, [2]) : kind === 1 ? rv(r, [0, 1]) : rv(r);
      const ans = ['x-1', 'x+1', '(x-1)*(x+1)'][kind], aT = ['x-1', 'x+1', '(x-1)(x+1)'][kind];
      return {
        q: [`$A = \\operatorname{diag}(1,1,-1)$ makes $\\mathbb Q^3$ a $\\mathbb Q[x]$-module. Find $\\operatorname{ann}(v)$ for $v = ${vTeX(v)}$.`, `$A = \\operatorname{diag}(1,1,-1)$ により $\\mathbb Q^3$ を $\\mathbb Q[x]$ 加群とみなします。$v = ${vTeX(v)}$ の $\\operatorname{ann}(v)$ を求めてください。`],
        a: { type: 'expr', v: ans, vars: ['x'], lhs: ['$\\operatorname{ann}(v) =$', '$\\operatorname{ann}(v) =$'] },
        hint: ['Split $v$ into its parts in the eigenspaces for $1$ and $-1$.', '$v$ を固有値 $1$ と $-1$ の固有空間の成分に分けます。'],
        sol: [[`The eigenspace for $1$ is the $xy$-plane and that for $-1$ the $z$-axis; $v$ has ${kind === 0 ? 'only the first part' : kind === 1 ? 'only the second part' : 'both parts nonzero'}.`, `固有値 $1$ の固有空間は $xy$ 平面、$-1$ の固有空間は $z$ 軸で、$v$ は${kind === 0 ? '前者の成分だけ' : kind === 1 ? '後者の成分だけ' : '両方の成分'}をもちます。`], [kind === 2 ? `Neither $A - I$ nor $A + I$ kills $v$, but their product does: $\\operatorname{ann}(v) = (x-1)(x+1)$, the whole minimal polynomial, and $\\mathbb Q[x]v$ is a plane.` : `So $\\operatorname{ann}(v) = ${aT}$, and $\\mathbb Q[x]v$ is a line.`, kind === 2 ? `$A - I$ も $A + I$ も $v$ を消しませんが、その積は消します。$\\operatorname{ann}(v) = (x-1)(x+1)$ は最小多項式そのもので、$\\mathbb Q[x]v$ は平面です。` : `したがって $\\operatorname{ann}(v) = ${aT}$ で、$\\mathbb Q[x]v$ は直線です。`]],
        set: vecSet(0, v),
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        if (r.chance(0.5)) {
          const n = r.int(2, 7), a = r.int(-3, 3);
          return {
            q: [`How many similarity classes of $${n}\\times${n}$ rational matrices have characteristic polynomial $${powTeX(a, n)}$?`, `特性多項式が $${powTeX(a, n)}$ である $${n}\\times${n}$ 有理行列の相似類はいくつありますか。`],
            a: { type: 'int', v: PART[n] },
            hint: ['A class is fixed by its invariant factors $(x-a)^{e_1} \\mid (x-a)^{e_2} \\mid \\cdots$ with $e_1 + e_2 + \\cdots = n$.', '相似類は $e_1 + e_2 + \\cdots = n$ となる単因子 $(x-a)^{e_1} \\mid (x-a)^{e_2} \\mid \\cdots$ で決まります。'],
            sol: [[`The invariant factors are powers $(x-${a})^{e_i}$ with $e_1 \\le e_2 \\le \\cdots$ and $\\sum e_i = ${n}$: a partition of $${n}$, the sizes of the Jordan blocks.`, `単因子は $e_1 \\le e_2 \\le \\cdots$、$\\sum e_i = ${n}$ となるべき $(x-${a})^{e_i}$ で、$${n}$ の分割、つまりジョルダン細胞の大きさです。`], [`There are $p(${n}) = ${PART[n]}$ partitions, so $${PART[n]}$ classes.`, `分割は $p(${n}) = ${PART[n]}$ 通りなので、相似類は $${PART[n]}$ 個です。`]],
          };
        }
        const j = r.int(1, 4), k = r.int(1, 4), [a, b] = r.sample([-2, -1, 0, 1, 2, 3], 2), cnt = PART[j] * PART[k];
        return {
          q: [`How many similarity classes of rational matrices have characteristic polynomial $${powTeX(a, j)}${powTeX(b, k)}$?`, `特性多項式が $${powTeX(a, j)}${powTeX(b, k)}$ である有理行列の相似類はいくつありますか。`],
          a: { type: 'int', v: cnt },
          hint: ['Choose the Jordan block sizes for each eigenvalue independently.', '固有値ごとに、ジョルダン細胞の大きさを独立に選びます。'],
          sol: [[`The block sizes for $${a}$ form a partition of $${j}$ and those for $${b}$ a partition of $${k}$.`, `$${a}$ の細胞の大きさは $${j}$ の分割、$${b}$ の細胞の大きさは $${k}$ の分割です。`], [`So there are $p(${j})\\,p(${k}) = ${PART[j]}\\cdot${PART[k]} = ${cnt}$ classes.`, `したがって相似類は $p(${j})\\,p(${k}) = ${PART[j]}\\cdot${PART[k]} = ${cnt}$ 個です。`]],
        };
      }
      if (form === 1) {
        const kind = r.int(0, 2), v = kind === 0 ? rv(r) : kind === 1 ? rv(r, [2]) : rv(r, [1, 2]), h = 3 - kind;
        return {
          q: [`The shift $A = ${pm([[0, 1, 0], [0, 0, 1], [0, 0, 0]])}$ ($Ae_1 = 0$, $Ae_2 = e_1$, $Ae_3 = e_2$) makes $\\mathbb Q^3$ a $\\mathbb Q[x]$-module. Find $\\operatorname{ann}(v)$ for $v = ${vTeX(v)}$.`, `ずらし $A = ${pm([[0, 1, 0], [0, 0, 1], [0, 0, 0]])}$（$Ae_1 = 0$、$Ae_2 = e_1$、$Ae_3 = e_2$）により $\\mathbb Q^3$ を $\\mathbb Q[x]$ 加群とみなします。$v = ${vTeX(v)}$ の $\\operatorname{ann}(v)$ を求めてください。`],
          a: { type: 'expr', v: h === 1 ? 'x' : `x^${h}`, vars: ['x'], lhs: ['$\\operatorname{ann}(v) =$', '$\\operatorname{ann}(v) =$'] },
          hint: ['Each application of $A$ moves every coordinate one place up and drops the first.', '$A$ を 1 回かけるごとに、各座標が 1 つ上へずれ、先頭の座標は消えます。'],
          sol: [[`$Av = (${v[1]}, ${v[2]}, 0)$ and $A^2v = (${v[2]}, 0, 0)$; the last nonzero coordinate of $v$ is number ${h}.`, `$Av = (${v[1]}, ${v[2]}, 0)$、$A^2v = (${v[2]}, 0, 0)$ で、$v$ の 0 でない最後の座標は第 ${h} 座標です。`], [`So $A^{${h}}v = 0$ but $A^{${h - 1}}v \\ne 0$, and $\\operatorname{ann}(v) = x^{${h}}$: ${h === 3 ? '$v$ generates the whole module, which is cyclic' : `$v$ lies in $\\ker A^{${h}}$, a proper submodule`}.`, `したがって $A^{${h}}v = 0$ ですが $A^{${h - 1}}v \\ne 0$ で、$\\operatorname{ann}(v) = x^{${h}}$ です。${h === 3 ? '$v$ は加群全体を生成し、この加群は巡回加群です。' : `$v$ は真の部分加群 $\\ker A^{${h}}$ に入っています。`}`]],
          set: vecSet(3, v),
        };
      }
      if (form === 2) {
        const kind = r.int(0, 2);
        let v;
        if (kind === 0) { const k = r1(r.pick([-1, 1]) * r.int(2, 15) / 10); v = [k, k, k]; }
        else if (kind === 1) { let p, q; do { p = r.int(-7, 7); q = r.int(-7, 7); } while ((!p && !q) || Math.abs(p + q) > 15); v = [p / 10, q / 10, r1(-(p + q) / 10) || 0]; }
        else { do { v = rv(r); } while (Math.abs(v[0] + v[1] + v[2]) < 0.05 || (v[0] === v[1] && v[1] === v[2])); }
        const ans = ['x-1', 'x^2+x+1', 'x^3-1'][kind], aT = ['x-1', 'x^2+x+1', 'x^3-1'][kind];
        return {
          q: [`The cyclic permutation $A$ with $Ae_1 = e_2$, $Ae_2 = e_3$, $Ae_3 = e_1$ (a third of a turn about $(1,1,1)$) makes $\\mathbb Q^3$ a $\\mathbb Q[x]$-module. Find $\\operatorname{ann}(v)$ for $v = ${vTeX(v)}$.`, `$Ae_1 = e_2$、$Ae_2 = e_3$、$Ae_3 = e_1$ となる巡回置換 $A$（$(1,1,1)$ のまわりの 3 分の 1 回転）により $\\mathbb Q^3$ を $\\mathbb Q[x]$ 加群とみなします。$v = ${vTeX(v)}$ の $\\operatorname{ann}(v)$ を求めてください。`],
          a: { type: 'expr', v: ans, vars: ['x'], lhs: ['$\\operatorname{ann}(v) =$', '$\\operatorname{ann}(v) =$'] },
          hint: ['$x^3 - 1 = (x-1)(x^2+x+1)$: the axis is killed by $x - 1$, and the plane $v_1+v_2+v_3 = 0$ by $x^2+x+1$.', '$x^3 - 1 = (x-1)(x^2+x+1)$ です。軸は $x - 1$ で消え、平面 $v_1+v_2+v_3 = 0$ は $x^2+x+1$ で消えます。'],
          sol: [[kind === 0 ? '$v$ is on the axis $(1,1,1)$, so $Av = v$.' : kind === 1 ? `The coordinates of $v$ add up to $0$, so $v$ lies in the plane of rotation, where $A^2 + A + I = 0$ and no real eigenvector exists.` : 'The coordinates of $v$ do not add up to $0$, and $v$ is not on the axis, so it has nonzero parts both on the axis and in the plane of rotation.', kind === 0 ? '$v$ は軸 $(1,1,1)$ の上にあるので $Av = v$ です。' : kind === 1 ? '$v$ の座標の和が $0$ なので、$v$ は回転の平面に入っており、そこでは $A^2 + A + I = 0$ で、実の固有ベクトルはありません。' : '$v$ の座標の和は $0$ ではなく、$v$ は軸の上にもないので、軸と回転の平面の両方に 0 でない成分をもちます。'], [`So $\\operatorname{ann}(v) = ${aT}$, and $\\mathbb Q[x]v$ has dimension $${[1, 2, 3][kind]}$${kind === 2 ? ': $v$ generates the whole module' : ''}.`, `したがって $\\operatorname{ann}(v) = ${aT}$ で、$\\mathbb Q[x]v$ の次元は $${[1, 2, 3][kind]}$ です${kind === 2 ? '。$v$ は加群全体を生成します' : ''}。`]],
          set: vecSet(5, v),
        };
      }
      const cyc = r.chance(0.5);
      let blocks;
      if (cyc) { blocks = r.pick([[[1, 2], [2, 1]], [[0, 3]], [[1, 1], [-1, 1], [2, 1]], [[2, 2], [0, 2]], [[3, 1], [1, 3]]]); }
      else { blocks = r.pick([[[1, 2], [1, 1]], [[0, 1], [0, 1], [2, 1]], [[2, 2], [2, 2]], [[-1, 1], [-1, 1], [-1, 1]], [[1, 3], [1, 1], [0, 2]]]); }
      const jt = blocks.map(([l, k]) => `J_{${k}}(${l})`).join('\\oplus ');
      return {
        q: [`Is there a vector $v$ with $\\mathbb Q[x]v = \\mathbb Q^n$ (that is, is the module cyclic) for a matrix with Jordan form $${jt}$?`, `ジョルダン標準形が $${jt}$ である行列について、$\\mathbb Q[x]v = \\mathbb Q^n$ となるベクトル $v$ はありますか（つまり、加群は巡回加群ですか）。`],
        a: { type: 'choice', opts: [['Yes: each eigenvalue has a single Jordan block, so there is one invariant factor', 'はい。各固有値のジョルダン細胞が 1 つだけなので、単因子は 1 つです'], ['No: some eigenvalue has two Jordan blocks, so there are at least two invariant factors', 'いいえ。ある固有値のジョルダン細胞が 2 つあるので、単因子は 2 つ以上あります']], v: cyc ? 0 : 1, fixed: true },
        hint: ['The module is cyclic exactly when the minimal polynomial equals the characteristic polynomial.', '加群が巡回加群になるのは、最小多項式が特性多項式に等しいときちょうどです。'],
        sol: [['The minimal polynomial takes the largest block for each eigenvalue; the characteristic polynomial takes all of them.', '最小多項式は各固有値の最大の細胞だけを取り、特性多項式はすべての細胞を取ります。'], [cyc ? 'Here every eigenvalue has one block, so $m = \\chi$ and the module is $\\mathbb Q[x]/(\\chi)$, cyclic.' : 'Here an eigenvalue repeats in two blocks, so $\\deg m < n$ and no single vector can generate: every $\\mathbb Q[x]v$ has dimension at most $\\deg m$.', cyc ? 'ここではどの固有値も細胞が 1 つなので $m = \\chi$ で、加群は巡回加群 $\\mathbb Q[x]/(\\chi)$ です。' : 'ここではある固有値が 2 つの細胞に現れるので $\\deg m < n$ となり、1 つのベクトルでは生成できません。どの $\\mathbb Q[x]v$ も次元は $\\deg m$ 以下です。']],
      };
    },
  ];
})();
