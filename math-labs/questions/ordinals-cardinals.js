'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};

  /* ---------- ordinals below omega^omega as coefficient lists: c[d] is the coefficient of omega^d ---------- */
  const fill = (c) => Array.from(c, (x) => x || 0);
  const trim = (c) => { const a = fill(c); while (a.length && !a[a.length - 1]) a.pop(); return a; };
  const deg = (c) => c.length - 1;
  const oadd = (a, b) => {
    a = trim(a); b = trim(b); if (!b.length) return a;
    const e = deg(b), out = b.slice(); out[e] = (a[e] || 0) + b[e];
    for (let d = e + 1; d < a.length; d++) out[d] = a[d];
    return trim(out);
  };
  const omul = (a, b) => {
    a = trim(a); b = trim(b); if (!a.length || !b.length) return [];
    const da = deg(a), ca = a[da]; let res = [];
    for (let f = deg(b); f >= 0; f--) {
      const d = b[f]; if (!d) continue;
      let piece; if (f > 0) { piece = []; piece[da + f] = d; } else { piece = a.slice(); piece[da] = ca * d; }
      res = oadd(res, fill(piece));
    }
    return res;
  };
  const ocmp = (a, b) => { a = trim(a); b = trim(b); if (a.length !== b.length) return a.length < b.length ? -1 : 1; for (let d = a.length - 1; d >= 0; d--) if (a[d] !== b[d]) return a[d] < b[d] ? -1 : 1; return 0; };
  const otex = (c) => {
    c = trim(c); if (!c.length) return '0';
    const out = [];
    for (let d = c.length - 1; d >= 0; d--) {
      const k = c[d]; if (!k) continue;
      if (d === 0) out.push(String(k));
      else { const p = d === 1 ? '\\omega' : `\\omega^{${d}}`; out.push(k === 1 ? p : `${p}\\cdot ${k}`); }
    }
    return out.join('+');
  };
  const par = (c) => (trim(c).filter(Boolean).length > 1 ? `(${otex(c)})` : otex(c));
  const MENU = [[1], [2], [0, 1], [1, 1], [2, 1], [0, 2], [0, 0, 1], [1, 0, 1]];
  const mi = (c) => MENU.findIndex((m) => ocmp(m, c) === 0);
  const setOf = (al, be, op) => { const i = mi(al), j = mi(be); return i >= 0 && j >= 0 ? { set: { al: i, be: j, op } } : {}; };
  const pqr = (c) => { c = trim(c); return [c[2] || 0, c[1] || 0, c[0] || 0]; };
  const tup = (c) => ({ type: 'tuple', v: pqr(c), labels: ['$p$', '$q$', '$r$'] });
  const FORM = ['Write the answer as $\\omega^2\\cdot p+\\omega\\cdot q+r$.', '答えを $\\omega^2\\cdot p+\\omega\\cdot q+r$ の形で書いてください。'];
  const randOrd = (r, maxDeg, minDeg = 0) => { const d = r.int(minDeg, maxDeg), c = []; for (let i = 0; i <= d; i++) c[i] = i === d ? r.int(1, 3) : r.chance(0.6) ? r.int(1, 4) : 0; return trim(c); };
  const perms = (xs) => (xs.length <= 1 ? [xs] : xs.flatMap((x, i) => perms([...xs.slice(0, i), ...xs.slice(i + 1)]).map((p) => [x, ...p])));
  const pair = (a, b) => ((a + b) * (a + b + 1)) / 2 + b;

  Q['oc-ordinal-arith'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const n = r.int(1, 5), left = r.chance(0.5), res = left ? [0, 1] : [n, 1];
        const opts = [[`$\\omega$`, `$\\omega$`], [`$\\omega+${n}$`, `$\\omega+${n}$`], [`$\\omega\\cdot ${n + 1}$`, `$\\omega\\cdot ${n + 1}$`], [`$${n + 1}$`, `$${n + 1}$`]];
        const v = left ? 0 : 1;
        return {
          q: [left ? `What is the ordinal $${n}+\\omega$?` : `What is the ordinal $\\omega+${n}$?`, left ? `順序数 $${n}+\\omega$ は何ですか。` : `順序数 $\\omega+${n}$ は何ですか。`],
          a: { type: 'choice', opts, v },
          hint: ['$\\alpha+\\beta$ is the order type of $\\alpha$ followed by $\\beta$. Ask whether the result has a last element.', '$\\alpha+\\beta$ は $\\alpha$ のあとに $\\beta$ を続けた順序型です。結果に最後の要素があるかどうかを考えてください。'],
          sol: left
            ? [[`$${n}+\\omega$ is ${n} points followed by a copy of $0<1<2<\\cdots$. Relabel the first ${n} as $0,\\dots,${n - 1}$ and the $k$-th point of the copy as $${n}+k$: every natural number is used exactly once, in order.`, `$${n}+\\omega$ は ${n} 個の点のあとに $0<1<2<\\cdots$ の写しを続けたものです。最初の ${n} 個を $0,\\dots,${n - 1}$、写しの $k$ 番目を $${n}+k$ と番号をつけ直すと、どの自然数もちょうど一度ずつ順に使われます。`], ['So $' + n + '+\\omega=\\omega$: the finite piece is absorbed. It has no last element, just like $\\omega$.', `したがって $${n}+\\omega=\\omega$ で、有限の部分は吸収されます。$\\omega$ と同じく最後の要素がありません。`]]
            : [[`$\\omega+${n}$ is all of $\\omega$ followed by ${n} more points. The last of these is greater than every natural number, and it is the last element.`, `$\\omega+${n}$ は $\\omega$ 全体のあとに ${n} 個の点を続けたものです。その最後の点はどの自然数よりも大きく、最後の要素になります。`], [`$\\omega$ has no last element, so $\\omega+${n}\\neq\\omega$: it is a new ordinal, written $\\omega+${n}$.`, `$\\omega$ には最後の要素がないので $\\omega+${n}\\neq\\omega$ で、これは新しい順序数 $\\omega+${n}$ です。`]],
          ...(n <= 2 ? { set: { al: n - 1, be: 2, op: left ? 0 : 1 } } : {}),
        };
      }
      if (form === 1) {
        const n = r.int(2, 5), left = r.chance(0.5);
        const opts = [[`$\\omega$`, `$\\omega$`], [`$\\omega\\cdot ${n}$`, `$\\omega\\cdot ${n}$`], [`$\\omega^{${n}}$`, `$\\omega^{${n}}$`], [`$\\omega+${n}$`, `$\\omega+${n}$`]];
        return {
          q: [left ? `What is the ordinal $${n}\\cdot\\omega$?` : `What is the ordinal $\\omega\\cdot ${n}$?`, left ? `順序数 $${n}\\cdot\\omega$ は何ですか。` : `順序数 $\\omega\\cdot ${n}$ は何ですか。`],
          a: { type: 'choice', opts, v: left ? 0 : 1 },
          hint: ['$\\alpha\\cdot\\beta$ is $\\beta$ copies of $\\alpha$, one after another.', '$\\alpha\\cdot\\beta$ は $\\alpha$ の写しを $\\beta$ 個つぎつぎに並べたものです。'],
          sol: left
            ? [[`$${n}\\cdot\\omega$ is $\\omega$ copies of a block of ${n} points: $${n}+${n}+${n}+\\cdots$.`, `$${n}\\cdot\\omega$ は ${n} 個の点のかたまりを $\\omega$ 個並べたもの、つまり $${n}+${n}+${n}+\\cdots$ です。`], [`Numbering the points in order uses each natural number once, so $${n}\\cdot\\omega=\\omega$, while $\\omega\\cdot ${n}=\\omega+\\cdots+\\omega$ is ${n} copies of $\\omega$.`, `点を順に番号づけるとどの自然数も一度ずつ使われるので $${n}\\cdot\\omega=\\omega$ です。一方 $\\omega\\cdot ${n}=\\omega+\\cdots+\\omega$ は $\\omega$ の写し ${n} 個です。`]]
            : [[`$\\omega\\cdot ${n}$ is ${n} copies of $\\omega$, one after another: $\\omega+\\cdots+\\omega$.`, `$\\omega\\cdot ${n}$ は $\\omega$ の写しを ${n} 個つぎつぎに並べたもの、つまり $\\omega+\\cdots+\\omega$ です。`], [`It has ${n - 1} limit points after $0$, so it is not $\\omega$, and it is smaller than $\\omega^2$ (which needs $\\omega$ copies). The answer is $\\omega\\cdot ${n}$.`, `$0$ のほかに極限点が ${n - 1} 個あるので $\\omega$ ではなく、$\\omega$ 個の写しが必要な $\\omega^2$ より小さいです。答えは $\\omega\\cdot ${n}$ です。`]],
          ...(n === 2 ? { set: { al: 1, be: 2, op: left ? 2 : 3 } } : {}),
        };
      }
      const a = r.int(0, 6), b = r.int(0, 6), k = a + b, N = pair(a, b);
      return {
        q: [`As a set, $\\omega^2=\\omega\\cdot\\omega$ is $\\mathbb N\\times\\mathbb N$, and Cantor's pairing $\\pi(a,b)=\\tfrac12(a+b)(a+b+1)+b$ lists it along diagonals. Which natural number does the element $\\omega\\cdot ${a}+${b}$ go to?`, `集合としては $\\omega^2=\\omega\\cdot\\omega$ は $\\mathbb N\\times\\mathbb N$ で、カントールの対関数 $\\pi(a,b)=\\tfrac12(a+b)(a+b+1)+b$ はそれを対角線に沿って並べます。要素 $\\omega\\cdot ${a}+${b}$ はどの自然数に送られますか。`],
        a: { type: 'int', v: N },
        hint: ['The diagonal $a+b=k$ starts at the triangular number $\\tfrac12k(k+1)$.', '対角線 $a+b=k$ は三角数 $\\tfrac12k(k+1)$ から始まります。'],
        sol: [[`Here $a+b=${k}$, and the diagonals before it hold $\\tfrac12\\cdot${k}\\cdot${k + 1}=${(k * (k + 1)) / 2}$ pairs.`, `ここで $a+b=${k}$ で、それより前の対角線には $\\tfrac12\\cdot${k}\\cdot${k + 1}=${(k * (k + 1)) / 2}$ 個の組があります。`], [`Adding $b=${b}$ gives $\\pi(${a},${b})=${N}$. So $\\omega^2$ is countable: a longer order type, the same cardinal $\\aleph_0$.`, `$b=${b}$ を足すと $\\pi(${a},${b})=${N}$ です。したがって $\\omega^2$ は可算です。順序型は長くても、基数は同じ $\\aleph_0$ です。`]],
        set: { al: 2, be: 2, op: 2 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        let al, be;
        do { al = randOrd(r, 2); be = randOrd(r, 2, 1); } while (ocmp(al, []) === 0);
        const s = oadd(al, be), wrong = trim([0, 1, 2].map((d) => (al[d] || 0) + (be[d] || 0)));
        return {
          q: [`Compute $${par(al)}+${par(be)}$. ${FORM[0]}`, `$${par(al)}+${par(be)}$ を計算してください。${FORM[1]}`],
          a: tup(s),
          hint: ['Terms of the left summand below the leading power of the right summand are absorbed.', '右の項の最高次のべきより低い左の項は吸収されます。'],
          sol: [[`The right summand starts with $\\omega^{${deg(be)}}$. Every term of $${otex(al)}$ of lower degree is swallowed, since $\\omega^i+\\omega^{${deg(be)}}=\\omega^{${deg(be)}}$ for $i<${deg(be)}$.`, `右の項は $\\omega^{${deg(be)}}$ から始まります。$i<${deg(be)}$ なら $\\omega^i+\\omega^{${deg(be)}}=\\omega^{${deg(be)}}$ なので、$${otex(al)}$ のそれより低い次数の項はすべて飲み込まれます。`], [`Terms of equal degree add, higher ones stay: the sum is $${otex(s)}$.${ocmp(s, wrong) ? ` Adding coefficients degree by degree would give $${otex(wrong)}$, which is wrong.` : ''}`, `同じ次数の係数は足され、高い次数の項は残ります。和は $${otex(s)}$ です。${ocmp(s, wrong) ? `次数ごとに係数を足すと $${otex(wrong)}$ になりますが、これは誤りです。` : ''}`]],
          ...setOf(al, be, 0),
        };
      }
      if (form === 1) {
        const al = randOrd(r, 2, 1), n = r.int(2, 4), s = omul(al, [n]);
        return {
          q: [`Compute $${par(al)}\\cdot ${n}$. ${FORM[0]}`, `$${par(al)}\\cdot ${n}$ を計算してください。${FORM[1]}`],
          a: tup(s),
          hint: [`$\\alpha\\cdot ${n}=\\alpha+\\cdots+\\alpha$ (${n} times). Add the copies from the left.`, `$\\alpha\\cdot ${n}=\\alpha+\\cdots+\\alpha$（${n} 個）です。左から足していきます。`],
          sol: [[`$\\alpha\\cdot ${n}$ is $${otex(al)}$ added to itself ${n} times. In each sum the lower terms of one copy are absorbed by the leading term $\\omega^{${deg(al)}}$ of the next.`, `$\\alpha\\cdot ${n}$ は $${otex(al)}$ を ${n} 回足したものです。和をとるたびに、一つの写しの低い項は次の写しの先頭の項 $\\omega^{${deg(al)}}$ に吸収されます。`], [`Only the leading coefficient is multiplied and the tail of the last copy survives: $${otex(s)}$.`, `先頭の係数だけが ${n} 倍になり、最後の写しの残りの項が生き残ります。答えは $${otex(s)}$ です。`]],
          ...(n === 2 ? setOf(al, [2], 2) : {}),
        };
      }
      let al, be, s;
      do { al = randOrd(r, 1); be = randOrd(r, 1, 1); s = omul(al, be); } while (deg(s) > 2 || !trim(al).length);
      return {
        q: [`Compute $${par(al)}\\cdot${par(be)}$. ${FORM[0]}`, `$${par(al)}\\cdot${par(be)}$ を計算してください。${FORM[1]}`],
        a: tup(s),
        hint: ['Distribute on the left only: $\\alpha(\\beta+\\gamma)=\\alpha\\beta+\\alpha\\gamma$, and $\\alpha\\cdot\\omega=\\omega^{d+1}$ when $\\alpha$ has degree $d$.', '左からの分配だけが成り立ちます。$\\alpha(\\beta+\\gamma)=\\alpha\\beta+\\alpha\\gamma$ で、$\\alpha$ の次数が $d$ なら $\\alpha\\cdot\\omega=\\omega^{d+1}$ です。'],
        sol: [[`Split the right factor into its terms and multiply $\\alpha=${otex(al)}$ by each: a term $\\omega\\cdot c$ gives $\\omega^{${deg(al) + 1}}\\cdot c$, a finite $d$ gives $\\alpha\\cdot d$.`, `右の因子を項に分け、$\\alpha=${otex(al)}$ にそれぞれを掛けます。項 $\\omega\\cdot c$ からは $\\omega^{${deg(al) + 1}}\\cdot c$、有限の $d$ からは $\\alpha\\cdot d$ が出ます。`], [`Adding the pieces in order gives $${otex(s)}$.`, `それらを順に足すと $${otex(s)}$ です。`]],
        ...setOf(al, be, 2),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const pool = [[1], [2], [0, 1], [1, 1], [0, 2], [0, 0, 1], [1, 0, 1], [0, 1, 1]];
        const xs = r.sample(pool, 3), vals = new Map();
        for (const p of perms(xs)) { const s = oadd(oadd(p[0], p[1]), p[2]); vals.set(otex(s), s); }
        const list = [...vals.keys()];
        return {
          q: [`How many different ordinals are there among the sums $\\alpha+\\beta+\\gamma$, taken over all six orders of the three ordinals $${xs.map(otex).join(',\\ ')}$?`, `三つの順序数 $${xs.map(otex).join(',\\ ')}$ を 6 通りの順に並べた和 $\\alpha+\\beta+\\gamma$ の中に、異なる順序数はいくつありますか。`],
          a: { type: 'int', v: list.length },
          hint: ['In each sum, a term is absorbed by a later term of higher degree.', 'どの和でも、ある項はあとに来る次数の高い項に吸収されます。'],
          sol: [[`Working out the six sums gives the values $${list.join(',\\ ')}$.`, `6 通りの和を計算すると $${list.join(',\\ ')}$ になります。`], [`So there are ${list.length} different results. Addition of ordinals is associative but far from commutative.`, `したがって異なる結果は ${list.length} 個です。順序数の加法は結合的ですが、可換からはほど遠いのです。`]],
        };
      }
      if (form === 1) {
        let al, be, xi;
        do { al = randOrd(r, 2); be = randOrd(r, 2, 1); } while (ocmp(al, be) >= 0 || !trim(al).length);
        for (let p = 0; p <= 6 && !xi; p++) for (let q = 0; q <= 6 && !xi; q++) for (let s = 0; s <= 8 && !xi; s++) if (ocmp(oadd(al, [s, q, p]), be) === 0) xi = trim([s, q, p]);
        return {
          q: [`Find the ordinal $\\xi$ with $${par(al)}+\\xi=${otex(be)}$. ${FORM[0]}`, `$${par(al)}+\\xi=${otex(be)}$ を満たす順序数 $\\xi$ を求めてください。${FORM[1]}`],
          a: tup(xi),
          hint: ['$\\xi$ is the order type of the part of $\\beta$ that comes after $\\alpha$. Subtraction works on the left only.', '$\\xi$ は $\\beta$ のうち $\\alpha$ より後ろの部分の順序型です。引き算は左側からしかできません。'],
          sol: [[`Since $${otex(al)}<${otex(be)}$, the elements of $${otex(be)}$ that are $\\ge ${otex(al)}$ form a well-order, and its type $\\xi$ is the unique solution.`, `$${otex(al)}<${otex(be)}$ なので、$${otex(be)}$ の要素のうち $${otex(al)}$ 以上のものは整列集合をなし、その型 $\\xi$ がただ一つの解です。`], [`Here $\\xi=${otex(xi)}$; check: $${par(al)}+${par(xi)}=${otex(be)}$. A finite or small left part can be swallowed, so $\\xi$ may even equal $\\beta$.`, `ここでは $\\xi=${otex(xi)}$ です。確かめると $${par(al)}+${par(xi)}=${otex(be)}$ です。左の小さな部分は飲み込まれるので、$\\xi$ が $\\beta$ そのものになることもあります。`]],
        };
      }
      const a = r.pick([[1, 1], [2, 1], [0, 1], [1]]), b = r.pick([[1], [2], [1, 1]]), n = r.int(2, 4);
      const lhs = omul(oadd(a, b), [n]), rhs = oadd(omul(a, [n]), omul(b, [n]));
      return {
        q: [`Compute $\\bigl(${par(a)}+${par(b)}\\bigr)\\cdot ${n}$. ${FORM[0]}`, `$\\bigl(${par(a)}+${par(b)}\\bigr)\\cdot ${n}$ を計算してください。${FORM[1]}`],
        a: tup(lhs),
        hint: ['Add first, then multiply by the finite number on the right. Do not distribute from the right.', '先に足してから、右から有限の数を掛けます。右からの分配はできません。'],
        sol: [[`First $${par(a)}+${par(b)}=${otex(oadd(a, b))}$, then ${n} copies of it give $${otex(lhs)}$.`, `まず $${par(a)}+${par(b)}=${otex(oadd(a, b))}$ で、その写し ${n} 個は $${otex(lhs)}$ です。`], [`Distributing from the right would give $${otex(rhs)}$${ocmp(lhs, rhs) ? ', which is different: $(\\alpha+\\beta)\\gamma=\\alpha\\gamma+\\beta\\gamma$ fails for ordinals' : ', which happens to agree here, but $(\\alpha+\\beta)\\gamma=\\alpha\\gamma+\\beta\\gamma$ fails in general (try $(\\omega+1)\\cdot2$)'}.`, `右から分配すると $${otex(rhs)}$ になり、${ocmp(lhs, rhs) ? '答えと違います。順序数では $(\\alpha+\\beta)\\gamma=\\alpha\\gamma+\\beta\\gamma$ は成り立ちません' : 'ここではたまたま一致しますが、一般には $(\\alpha+\\beta)\\gamma=\\alpha\\gamma+\\beta\\gamma$ は成り立ちません（$(\\omega+1)\\cdot2$ で試してください）'}。`]],
      };
    },
  ];

  /* ---------- Goodstein sequences ---------- */
  // hereditary base-b notation of a BigInt: terms [exponent notation, digit], highest power first
  const her = (n, b) => { const t = []; let e = 0n; while (n > 0n) { const d = n % b; if (d) t.unshift([her(e, b), d]); n /= b; e += 1n; } return t; };
  const ev = (t, B) => t.reduce((s, [e, d]) => s + d * B ** ev(e, B), 0n);
  const bump = (n, b) => ev(her(n, b), b + 1n) - 1n;
  // the ordinal: replace the base by omega
  const ordTeX = (t) => (t.length ? t.map(([e, d]) => { if (!e.length) return String(d); const isOne = e.length === 1 && !e[0][0].length && e[0][1] === 1n, p = isOne ? '\\omega' : `\\omega^{${ordTeX(e)}}`; return d === 1n ? p : `${p}\\cdot ${d}`; }).join('+') : '0');
  const herTeX = (t, b) => (t.length ? t.map(([e, d]) => { if (!e.length) return String(d); const isOne = e.length === 1 && !e[0][0].length && e[0][1] === 1n, p = isOne ? String(b) : `${b}^{${herTeX(e, b)}}`; return d === 1n ? p : `${d}\\cdot ${p}`; }).join('+') : '0');
  // the same, with exponents left as plain numbers (the usual mistake)
  const flatTeX = (n) => { const t = []; let e = 0; while (n > 0) { if (n % 2) t.unshift(e === 0 ? '1' : e === 1 ? '\\omega' : `\\omega^{${e}}`); n = Math.floor(n / 2); e++; } return t.join('+'); };
  const gseq = (m, b0, cap) => { let v = BigInt(m), b = BigInt(b0); const out = [v]; while (v > 0n && out.length <= cap) { v = bump(v, b); b += 1n; out.push(v); } return out; };
  const polyB = (c2, c1, c0, v = 'b') => [c2 ? `${c2 === 1 ? '' : c2}${v}^2` : '', c1 ? `${c1 === 1 ? '' : c1}${v}` : '', c0 ? String(c0) : ''].filter(Boolean).join('+') || '0';

  Q['oc-goodstein'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        let m; do { m = r.int(4, 40); } while (ordTeX(her(BigInt(m), 2n)) === flatTeX(m));
        const t = her(BigInt(m), 2n), right = ordTeX(t), flat = flatTeX(m), opts = [right, flat, `\\omega^{${m}}`, `${m}\\cdot\\omega`];
        const uniq = [...new Set(opts)];
        return {
          q: [`Write $${m}$ in hereditary base 2 and replace every 2 by $\\omega$. Which ordinal do you get?`, `$${m}$ を遺伝的な 2 進法で書き、2 をすべて $\\omega$ に置き換えます。どの順序数が得られますか。`],
          a: { type: 'choice', opts: uniq.map((x) => [`$${x}$`, `$${x}$`]), v: 0 },
          hint: ['Hereditary: the exponents are written in base 2 as well, and their exponents too.', '遺伝的とは、指数も 2 進法で書き、その指数もまた 2 進法で書くことです。'],
          sol: [[`In hereditary base 2, $${m}=${herTeX(t, 2)}$: every exponent is itself a sum of powers of 2.`, `遺伝的な 2 進法では $${m}=${herTeX(t, 2)}$ です。どの指数も 2 のべきの和で書かれています。`], [`Replacing each 2 by $\\omega$ gives $${right}$. Leaving the exponents as numbers would give $${flat}$, which is not the ordinal of the Goodstein argument.`, `2 を $\\omega$ に置き換えると $${right}$ です。指数を数のまま残すと $${flat}$ になりますが、これはグッドスタインの議論で使う順序数ではありません。`]],
          ...(m <= 7 ? { set: { m } } : {}),
        };
      }
      if (form === 1) {
        const m = r.int(3, 30), t = her(BigInt(m), 2n), nx = bump(BigInt(m), 2n);
        return {
          q: [`The Goodstein sequence of $${m}$ starts with $G_0=${m}$ in base 2. What is $G_1$?`, `$${m}$ のグッドスタイン数列は 2 進法の $G_0=${m}$ から始まります。$G_1$ はいくつですか。`],
          a: { type: 'int', v: Number(nx) },
          hint: ['Write the number in hereditary base 2, change every 2 into a 3, evaluate, then subtract 1.', '数を遺伝的な 2 進法で書き、2 をすべて 3 に変えて計算し、1 を引きます。'],
          sol: [[`$${m}=${herTeX(t, 2)}$. Changing every 2 into 3 gives $${herTeX(t, 3)}=${ev(t, 3n)}$.`, `$${m}=${herTeX(t, 2)}$ です。2 をすべて 3 に変えると $${herTeX(t, 3)}=${ev(t, 3n)}$ です。`], [`Subtracting 1 gives $G_1=${nx}$. The value can jump up, while the ordinal $${ordTeX(t)}$ moves down.`, `1 を引いて $G_1=${nx}$ です。値は跳ね上がることがありますが、順序数 $${ordTeX(t)}$ は下がります。`]],
          ...(m <= 7 ? { set: { m } } : {}),
        };
      }
      const b = r.int(3, 9), c2 = r.int(1, b - 1), c1 = r.int(0, b - 1), c0 = r.int(1, b - 1), n = c2 * b * b + c1 * b + c0, B = b + 1, nx = c2 * B * B + c1 * B + c0 - 1;
      return {
        q: [`A Goodstein sequence has reached base $${b}$ with the value $${n}=${c2}\\cdot ${b}^2+${c1}\\cdot ${b}+${c0}$. What is the next term?`, `グッドスタイン数列が底 $${b}$ で値 $${n}=${c2}\\cdot ${b}^2+${c1}\\cdot ${b}+${c0}$ に達しました。次の項はいくつですか。`],
        a: { type: 'int', v: nx },
        hint: [`Keep the digits, change the base from ${b} to ${B}, then subtract 1.`, `数字はそのままで底を ${b} から ${B} に変え、1 を引きます。`],
        sol: [[`With the base changed to ${B}: $${c2}\\cdot${B}^2+${c1}\\cdot${B}+${c0}=${nx + 1}$.`, `底を ${B} に変えると $${c2}\\cdot${B}^2+${c1}\\cdot${B}+${c0}=${nx + 1}$ です。`], [`Subtracting 1 gives ${nx}. The ordinal falls from $${otex([c0, c1, c2])}$ to $${otex([c0 - 1, c1, c2])}$.`, `1 を引いて ${nx} です。順序数は $${otex([c0, c1, c2])}$ から $${otex([c0 - 1, c1, c2])}$ へ下がります。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.int(4, 9), k = r.int(2, 3), s = gseq(m, 2, k);
        return {
          q: [`Compute the term $G_${k}$ of the Goodstein sequence that starts at $G_0=${m}$ in base 2.`, `2 進法の $G_0=${m}$ から始まるグッドスタイン数列の項 $G_${k}$ を求めてください。`],
          a: { type: 'int', v: Number(s[k]) },
          hint: ['Step $j$ goes from base $j+2$ to base $j+3$: rewrite hereditarily each time, since the number has changed.', 'ステップ $j$ は底 $j+2$ から底 $j+3$ へ進みます。数が変わるので、毎回遺伝的に書き直します。'],
          sol: s.slice(1, k + 1).map((x, j) => [`Base ${j + 2} to ${j + 3}: $${s[j]}=${herTeX(her(s[j], BigInt(j + 2)), j + 2)}$ becomes $${herTeX(her(s[j], BigInt(j + 2)), j + 3)}-1=${x}$.`, `底 ${j + 2} から ${j + 3} へ：$${s[j]}=${herTeX(her(s[j], BigInt(j + 2)), j + 2)}$ は $${herTeX(her(s[j], BigInt(j + 2)), j + 3)}-1=${x}$ になります。`]).concat([[`So $G_${k}=${s[k]}$.`, `したがって $G_${k}=${s[k]}$ です。`]]),
          ...(m <= 7 ? { set: { m } } : {}),
        };
      }
      if (form === 1) {
        const k = r.int(1, 12), s = gseq(4, 2, k), t = her(s[k], BigInt(k + 2)), c = [0, 0, 0];
        for (const [e, d] of t) c[Number(ev(e, BigInt(k + 2)))] = Number(d);
        return {
          q: [`In the Goodstein sequence of 4, the term $G_{${k}}=${s[k]}$ is written in base $${k + 2}$. What is its ordinal? Write it as $\\omega^2\\cdot p+\\omega\\cdot q+r$.`, `4 のグッドスタイン数列で、項 $G_{${k}}=${s[k]}$ は底 $${k + 2}$ で書かれます。その順序数は何ですか。$\\omega^2\\cdot p+\\omega\\cdot q+r$ の形で答えてください。`],
          a: { type: 'tuple', v: [c[2], c[1], c[0]], labels: ['$p$', '$q$', '$r$'] },
          hint: [`Find the base-${k + 2} digits of ${s[k]}; they become the coefficients.`, `${s[k]} の ${k + 2} 進法の数字を求めます。それが係数になります。`],
          sol: [[`$${s[k]}=${herTeX(t, k + 2)}$ in base ${k + 2}.`, `底 ${k + 2} で $${s[k]}=${herTeX(t, k + 2)}$ です。`], [`Replacing the base by $\\omega$ gives $${ordTeX(t)}$. The value has grown from 4, but the ordinal is far below $\\omega^\\omega$, where it started.`, `底を $\\omega$ に置き換えると $${ordTeX(t)}$ です。値は 4 から増えましたが、順序数は出発点の $\\omega^\\omega$ よりずっと下にあります。`]],
          set: { m: 4, N: Math.max(4, k) },
        };
      }
      const b = r.int(2, 6), c = r.int(1, Math.min(2, b - 1)), d = r.int(1, b - 1), n = c * b + d, s = gseq(n, b, 100000);
      return {
        q: [`A Goodstein sequence is started at the value $${n}=${c === 1 ? '' : `${c}\\cdot `}${b}+${d}$ in base $${b}$ (then base $${b + 1}$, and so on). After how many steps does it reach 0?`, `グッドスタイン数列を底 $${b}$ の値 $${n}=${c === 1 ? '' : `${c}\\cdot `}${b}+${d}$ から始めます（次は底 $${b + 1}$、以下同様）。何ステップで 0 に達しますか。`],
        a: { type: 'int', v: s.length - 1 },
        hint: ['Follow the ordinal $\\omega\\cdot c+d$: the units run down to 0, then one $\\omega$ is broken into (base minus 1) units.', '順序数 $\\omega\\cdot c+d$ を追います。一の位が 0 まで減ると、$\\omega$ が一つ崩れて（底 − 1）個の一になります。'],
        sol: [[`The ordinal starts at $${otex([d, c])}$. Each step lowers it: first the units count down, and whenever they are 0 a copy of $\\omega$ turns into a finite number one less than the new base.`, `順序数は $${otex([d, c])}$ から始まります。各ステップで下がります。まず一の位が減り、それが 0 になるたびに $\\omega$ の一つが新しい底より 1 小さい有限の数に変わります。`], [`Running the steps, the sequence ${s.slice(0, 5).join(', ')}${s.length > 5 ? ', …' : ''} reaches 0 after ${s.length - 1} steps.`, `ステップを実行すると、数列 ${s.slice(0, 5).join(', ')}${s.length > 5 ? ', …' : ''} は ${s.length - 1} ステップで 0 に達します。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const c2 = r.int(1, 3), c1 = r.int(0, 3), c0 = r.int(0, 2);
        // the next term: digits of the bumped number minus 1, as [expr, TeX, ordinal TeX]
        const tB = (k, x) => (k === 0 ? '' : k === 1 ? x : `${k}${x}`);
        const join = (...ps) => ps.filter(Boolean).join('+') || '0';
        let ans, show, ord, why;
        if (c0 > 0) { ans = `${c2}*(b+1)^2+${c1}*(b+1)+${c0 - 1}`; show = join(tB(c2, '(b+1)^2'), tB(c1, '(b+1)'), c0 > 1 ? String(c0 - 1) : ''); ord = otex([c0 - 1, c1, c2]); why = 0; }
        else if (c1 > 0) { ans = `${c2}*(b+1)^2+${c1 - 1}*(b+1)+b`; show = join(tB(c2, '(b+1)^2'), tB(c1 - 1, '(b+1)'), 'b'); ord = join(otex([0, c1 - 1, c2]), 'b'); why = 1; }
        else { ans = `${c2 - 1}*(b+1)^2+b*(b+1)+b`; show = join(tB(c2 - 1, '(b+1)^2'), 'b(b+1)', 'b'); ord = join(c2 > 1 ? otex([0, 0, c2 - 1]) : '', '\\omega\\cdot b', 'b'); why = 2; }
        const W = [['The units digit is positive, so subtracting 1 only lowers it', '一の位が正なので、1 を引くと一の位が下がるだけです'],
          ['The units digit is 0, so subtracting 1 borrows from the $(b+1)$ place and the new units digit is $(b+1)-1=b$', '一の位が 0 なので、1 を引くと $(b+1)$ の位から借り、新しい一の位は $(b+1)-1=b$ になります'],
          ['The two lower digits are 0, so subtracting 1 borrows from the $(b+1)^2$ place and both lower digits become $(b+1)-1=b$', '下の二つの位が 0 なので、1 を引くと $(b+1)^2$ の位から借り、下の二つの位はどちらも $(b+1)-1=b$ になります']][why];
        return {
          q: [`At base $b$ (with $b>4$) a Goodstein term is $${polyB(c2, c1, c0)}$, its digits being ${c2}, ${c1}, ${c0}. Give the next term as an expression in $b$.`, `底 $b$（$b>4$）でグッドスタイン数列の項が $${polyB(c2, c1, c0)}$ で、数字は ${c2}, ${c1}, ${c0} です。次の項を $b$ の式で答えてください。`],
          a: { type: 'expr', v: ans, vars: ['b'], dom: { b: [5, 12] } },
          hint: ['Replace $b$ by $b+1$, then subtract 1. If the units digit is 0, the subtraction borrows from the next digit.', '$b$ を $b+1$ に置き換えてから 1 を引きます。一の位が 0 なら、引き算で上の位から借ります。'],
          sol: [[`Bumping the base gives $${polyB(c2, c1, c0, '(b+1)')}$.`, `底を上げると $${polyB(c2, c1, c0, '(b+1)')}$ です。`], [`${W[0]}: the next term is $${show}$.`, `${W[1]}。次の項は $${show}$ です。`], [`The ordinal drops from $${otex([c0, c1, c2])}$ to $${ord}$ (with the finite number $b$ in the coefficients), even though the value grows.`, `値は増えても、順序数は $${otex([c0, c1, c2])}$ から $${ord}$（係数に有限の数 $b$ が入ります）へ下がります。`]],
        };
      }
      if (form === 1) {
        const b = r.int(3, 6), B = b + 1, right = `\\omega^{${b}}\\cdot ${b}+\\omega^{${b - 1}}\\cdot ${b}+\\cdots+\\omega\\cdot ${b}+${b}`;
        const opts = [right, `\\omega^{\\omega}`, `\\omega^{${B}}`, `\\omega^{\\omega}\\cdot ${b}`];
        return {
          q: [`A Goodstein term at base $${b}$ is $${b}^{${b}}$, whose ordinal is $\\omega^\\omega$. What is the ordinal of the next term, written in base $${B}$?`, `底 $${b}$ のグッドスタイン数列の項が $${b}^{${b}}$ で、その順序数は $\\omega^\\omega$ です。底 $${B}$ で書いた次の項の順序数は何ですか。`],
          a: { type: 'choice', opts: opts.map((x) => [`$${x}$`, `$${x}$`]), v: 0 },
          hint: [`The next term is $${B}^{${B}}-1$. What are its base-${B} digits?`, `次の項は $${B}^{${B}}-1$ です。その ${B} 進法の数字は何ですか。`],
          sol: [[`The next term is $${B}^{${B}}-1$, and in base ${B} every one of its ${B} digits is ${b}: $${B}^{${B}}-1=\\sum_{i=0}^{${b}}${b}\\cdot${B}^i$.`, `次の項は $${B}^{${B}}-1$ で、${B} 進法ではその ${B} 個の数字がすべて ${b} です。$${B}^{${B}}-1=\\sum_{i=0}^{${b}}${b}\\cdot${B}^i$ です。`], [`Its ordinal is $${right}$, which is less than $\\omega^\\omega$. The limit $\\omega^\\omega$ has no predecessor, so the descent has to land on some $\\omega^n\\cdot c+\\cdots$ far below it.`, `その順序数は $${right}$ で、$\\omega^\\omega$ より小さいです。極限 $\\omega^\\omega$ には直前の順序数がないので、下降はそのずっと下の $\\omega^n\\cdot c+\\cdots$ に着地するしかありません。`]],
        };
      }
      const m = r.int(1, 3), s = gseq(m, 2, 50), k = r.int(0, s.length - 2);
      return {
        q: [`The Goodstein sequence of $${m}$ is ${s.join(', ')}. What is the ordinal of the term $G_{${k}}=${s[k]}$ (base $${k + 2}$)? Give it as $\\omega\\cdot q+r$, answering the pair $(q,r)$.`, `$${m}$ のグッドスタイン数列は ${s.join(', ')} です。項 $G_{${k}}=${s[k]}$（底 $${k + 2}$）の順序数は何ですか。$\\omega\\cdot q+r$ の形で、組 $(q,r)$ を答えてください。`],
        a: { type: 'tuple', v: [Number(s[k] / BigInt(k + 2)), Number(s[k] % BigInt(k + 2))], labels: ['$q$', '$r$'] },
        hint: ['A number below the square of the base has two digits; the ordinal keeps them as coefficients of $\\omega$ and 1.', '底の 2 乗より小さい数は 2 桁です。順序数ではそれが $\\omega$ と 1 の係数になります。'],
        sol: [[`In base ${k + 2}, $${s[k]}=${s[k] / BigInt(k + 2)}\\cdot${k + 2}+${s[k] % BigInt(k + 2)}$.`, `底 ${k + 2} で $${s[k]}=${s[k] / BigInt(k + 2)}\\cdot${k + 2}+${s[k] % BigInt(k + 2)}$ です。`], [`So the ordinal is $\\omega\\cdot ${s[k] / BigInt(k + 2)}+${s[k] % BigInt(k + 2)}$. Along the sequence these ordinals fall strictly, which is why it reaches 0 after ${s.length - 1} steps.`, `したがって順序数は $\\omega\\cdot ${s[k] / BigInt(k + 2)}+${s[k] % BigInt(k + 2)}$ です。数列に沿ってこれらの順序数は狭義に減少するので、${s.length - 1} ステップで 0 に達します。`]],
        set: { m },
      };
    },
  ];

  /* ---------- Cantor-Schroeder-Bernstein ---------- */
  const sg = (n) => (n % 2 === 0 ? n + 2 : n === 1 ? 0 : n - 2), sgi = (m) => (m === 0 ? 1 : m % 2 === 0 ? m - 2 : m + 2);
  const FQ = [
    { t: 'n+1', f: (n) => n + 1, i: (m) => (m > 0 ? m - 1 : null) },
    { t: '2n', f: (n) => 2 * n, i: (m) => (m % 2 ? null : m / 2) },
    { t: 'n', f: (n) => n, i: (m) => m },
    { t: '\\sigma(n)', f: sg, i: sgi },
  ];
  const GQ = [
    { t: 'm+1', f: (m) => m + 1, i: (n) => (n > 0 ? n - 1 : null) },
    { t: '2m+1', f: (m) => 2 * m + 1, i: (n) => (n % 2 ? (n - 1) / 2 : null) },
    { t: 'm', f: (m) => m, i: (n) => n },
    { t: '2m', f: (m) => 2 * m, i: (n) => (n % 2 ? null : n / 2) },
  ];
  const lin = (p, q, v) => ({ t: `${p === 1 ? '' : p}${v}${q ? `+${q}` : ''}`, f: (x) => p * x + q, i: (y) => (y >= q && (y - q) % p === 0 ? (y - q) / p : null) });
  // walk back from x in A: who starts the chain?
  const back = (F, G, x) => {
    const path = [['A', x]]; let s = 'A', y = x;
    for (let k = 0; k < 600; k++) {
      const p = s === 'A' ? G.i(y) : F.i(y);
      if (p === null) return { type: s, path };
      s = s === 'A' ? 'B' : 'A'; y = p;
      if (s === 'A' && y === x) return { type: 'cycle', path };
      path.push([s, y]);
    }
    return { type: 'Z', path };
  };
  const chainTeX = (path) => path.slice().reverse().map(([s, y]) => `${y}_{${s}}`).join('\\to ');
  const TY = { A: ['It starts in $A$', '$A$ から始まります'], B: ['It starts in $B$', '$B$ から始まります'], cycle: ['It closes up into a cycle', '巡回して閉じています'], Z: ['It has no start and runs forever in both directions', '始点がなく、両方向に無限に続きます'] };
  const hOf = (F, G, a, t) => (t.type === 'B' ? G.i(a) : F.f(a));
  const why = (F, G, a, t) => {
    const p = t.path, last = p[p.length - 1];
    if (t.type === 'A' || t.type === 'B') return [`Going backwards: $${chainTeX(p)}$, and $${last[1]}_{${last[0]}}$ has no preimage under $${last[0] === 'A' ? 'g' : 'f'}$, so the chain starts there.`, `逆にたどると $${chainTeX(p)}$ で、$${last[1]}_{${last[0]}}$ は $${last[0] === 'A' ? 'g' : 'f'}$ による逆像をもたないので、鎖はそこから始まります。`];
    if (t.type === 'cycle') return [`Going backwards: $${chainTeX(p)}$, and the next step back returns to $${a}_A$: the chain is a cycle of length ${p.length}.`, `逆にたどると $${chainTeX(p)}$ で、もう一歩戻ると $${a}_A$ に戻ります。鎖は長さ ${p.length} の巡回です。`];
    return [`Going backwards never stops and never repeats: $${chainTeX(p.slice(0, 5))}$, and so on, with the numbers growing.`, `逆にたどっても止まらず、繰り返しもしません。$${chainTeX(p.slice(0, 5))}$ と続き、数は大きくなっていきます。`];
  };

  Q['oc-csb'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const fi = r.int(0, 3), gi = r.int(0, 3), a = r.int(0, 15), F = FQ[fi], G = GQ[gi], t = back(F, G, a);
        const order = ['A', 'B', 'cycle', 'Z'];
        return {
          q: [`Take $A=B=\\mathbb N$ with $f(n)=${F.t}$ and $g(m)=${G.t}$${fi === 3 ? ', where $\\sigma(n)=n+2$ for even $n$, $\\sigma(1)=0$ and $\\sigma(n)=n-2$ for odd $n\\ge3$' : ''}. What does the chain through $${a}\\in A$ look like?`, `$A=B=\\mathbb N$、$f(n)=${F.t}$、$g(m)=${G.t}$ とします${fi === 3 ? '（$\\sigma(n)$ は偶数 $n$ で $n+2$、$\\sigma(1)=0$、奇数 $n\\ge3$ で $n-2$）' : ''}。$${a}\\in A$ を通る鎖はどのような形ですか。`],
          a: { type: 'choice', opts: order.map((k) => TY[k]), v: order.indexOf(t.type), fixed: true },
          hint: ['Walk backwards: from $a\\in A$ ask for $g^{-1}(a)$, then $f^{-1}$ of that, and so on.', '逆にたどります。$a\\in A$ から $g^{-1}(a)$ を求め、次にその $f^{-1}$ を求め、と続けます。'],
          sol: [why(F, G, a, t), [`${TY[t.type][0]}, so $h(${a})=${hOf(F, G, a, t)}$.`, `${TY[t.type][1]}。したがって $h(${a})=${hOf(F, G, a, t)}$ です。`]],
          set: { f: fi, g: gi, a },
        };
      }
      if (form === 1) {
        const p = r.int(1, 3), q = r.int(0, 3), N = r.int(10, 30), G = lin(p, q, 'm');
        let cnt = 0; for (let n = 0; n < N; n++) if (G.i(n) === null) cnt++;
        return {
          q: [`With $g(m)=${G.t}$ from $B=\\mathbb N$ to $A=\\mathbb N$, how many of the elements $0,1,\\dots,${N - 1}$ of $A$ have no preimage under $g$, so that a chain starts at them?`, `$B=\\mathbb N$ から $A=\\mathbb N$ への $g(m)=${G.t}$ について、$A$ の要素 $0,1,\\dots,${N - 1}$ のうち $g$ による逆像をもたず、そこから鎖が始まるものはいくつありますか。`],
          a: { type: 'int', v: cnt },
          hint: [`$n$ is hit exactly when $n\\ge${q}$ and $n-${q}$ is divisible by ${p}.`, `$n$ が像に入るのは、$n\\ge${q}$ かつ $n-${q}$ が ${p} で割り切れるときちょうどです。`],
          sol: [[`The image of $g$ in $\\{0,\\dots,${N - 1}\\}$ has ${N - cnt} elements.`, `$\\{0,\\dots,${N - 1}\\}$ に入る $g$ の像は ${N - cnt} 個です。`], [`So ${cnt} elements are missed, and each of them begins a chain $a\\to f(a)\\to g(f(a))\\to\\cdots$ on which $h=f$.`, `したがって ${cnt} 個が像から外れ、そのそれぞれから鎖 $a\\to f(a)\\to g(f(a))\\to\\cdots$ が始まり、その上では $h=f$ です。`]],
        };
      }
      const bad = r.pick([['\\lfloor n/2\\rfloor', 0, 1], ['n \\bmod 5', 0, 5], ['|n-3|', 2, 4], ['\\lceil n/3\\rceil', 1, 2]]);
      const good = r.sample(['n+3', '2n+1', 'n^2', '2^n', '3n'], 3);
      return {
        q: ['Which of these maps $\\mathbb N\\to\\mathbb N$ is not an injection, and so cannot be used as $f$ or $g$ in the Schröder–Bernstein argument?', '次の写像 $\\mathbb N\\to\\mathbb N$ のうち単射でないもの、つまりシュレーダー・ベルンシュタインの議論で $f$ や $g$ に使えないものはどれですか。'],
        a: { type: 'choice', opts: [[`$n\\mapsto ${bad[0]}$`, `$n\\mapsto ${bad[0]}$`], ...good.map((x) => [`$n\\mapsto ${x}$`, `$n\\mapsto ${x}$`])], v: 0 },
        hint: ['Look for two different inputs with the same output.', '異なる二つの入力で同じ出力になるものを探します。'],
        sol: [[`$n\\mapsto ${bad[0]}$ sends both ${bad[1]} and ${bad[2]} to the same number, so it is not injective.`, `$n\\mapsto ${bad[0]}$ は ${bad[1]} と ${bad[2]} を同じ数に送るので、単射ではありません。`], ['The others are strictly increasing, hence injective. An injection $A\\to B$ is exactly what $|A|\\le|B|$ means.', 'ほかは狭義単調増加なので単射です。単射 $A\\to B$ があることが、まさに $|A|\\le|B|$ の意味です。']],
      };
    },
    (r) => {
      const form = r.int(0, 1);
      let F, G, a, setv = {};
      if (form === 0) { const fi = r.int(0, 3), gi = r.int(0, 3); F = FQ[fi]; G = GQ[gi]; a = r.int(0, 15); setv = { set: { f: fi, g: gi, a } }; }
      else { F = lin(r.int(1, 3), r.int(0, 2), 'n'); G = lin(r.int(1, 3), r.int(0, 2), 'm'); a = r.int(0, 30); }
      const t = back(F, G, a), h = hOf(F, G, a, t);
      return {
        q: [`With $A=B=\\mathbb N$, $f(n)=${F.t}$ and $g(m)=${G.t}$${F === FQ[3] ? ', where $\\sigma(n)=n+2$ for even $n$, $\\sigma(1)=0$ and $\\sigma(n)=n-2$ for odd $n\\ge3$' : ''}, the Schröder–Bernstein bijection is $h=g^{-1}$ on chains that start in $B$ and $h=f$ on all others. What is $h(${a})$?`, `$A=B=\\mathbb N$、$f(n)=${F.t}$、$g(m)=${G.t}$${F === FQ[3] ? '（$\\sigma(n)$ は偶数 $n$ で $n+2$、$\\sigma(1)=0$、奇数 $n\\ge3$ で $n-2$）' : ''} とします。シュレーダー・ベルンシュタインの全単射は、$B$ から始まる鎖では $h=g^{-1}$、それ以外では $h=f$ です。$h(${a})$ はいくつですか。`],
        a: { type: 'int', v: h },
        hint: [`Trace the chain of $${a}_A$ backwards until it stops, repeats or clearly runs forever.`, `$${a}_A$ の鎖を、止まるか、繰り返すか、明らかに無限に続くまで逆にたどります。`],
        sol: [why(F, G, a, t), t.type === 'B' ? [`The chain starts in $B$, so $h(${a})=g^{-1}(${a})=${h}$.`, `鎖は $B$ から始まるので $h(${a})=g^{-1}(${a})=${h}$ です。`] : [`The chain does not start in $B$, so $h(${a})=f(${a})=${h}$.`, `鎖は $B$ から始まらないので $h(${a})=f(${a})=${h}$ です。`]],
        ...setv,
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const kind = r.int(0, 2); let num, den, x, hx, tex;
        if (kind === 0) { const k = r.int(0, 5); num = 1; den = 2 ** k; x = 1 / den; hx = x / 2; tex = k === 0 ? '1' : `\\tfrac1{${den}}`; }
        else if (kind === 1) { const gcd = (u, w) => (w ? gcd(w, u % w) : u); do { den = r.pick([3, 5, 6, 7, 8, 10, 12]); num = r.int(1, den - 1); const g0 = gcd(num, den); num /= g0; den /= g0; } while (num === 1 && (den & (den - 1)) === 0); x = num / den; hx = x; tex = `\\tfrac{${num}}{${den}}`; }
        else { x = 0; hx = 0; tex = '0'; }
        return {
          q: [`Let $A=[0,1]$, $B=[0,1)$, $f(x)=x/2$ from $A$ to $B$, and $g(y)=y$ from $B$ to $A$. For the Schröder–Bernstein bijection $h:[0,1]\\to[0,1)$, what is $h(${tex})$?`, `$A=[0,1]$、$B=[0,1)$ とし、$A$ から $B$ への $f(x)=x/2$ と、$B$ から $A$ への $g(y)=y$ を考えます。シュレーダー・ベルンシュタインの全単射 $h:[0,1]\\to[0,1)$ で、$h(${tex})$ はいくつですか。`],
          a: { type: 'num', v: hx, tol: 1e-9 },
          hint: ['The only point of $A$ outside $g(B)$ is 1. Which points lie on the chain that starts there?', '$g(B)$ に入らない $A$ の点は 1 だけです。そこから始まる鎖にはどの点が乗っていますか。'],
          sol: [['The chain starting at $1\\in A$ is $1\\to\\tfrac12\\to\\tfrac12\\to\\tfrac14\\to\\tfrac14\\to\\cdots$, alternating between $A$ and $B$. On it $h=f$, so $h(2^{-k})=2^{-k-1}$; $0$ is fixed by both maps and forms a cycle, so $h(0)=f(0)=0$.', '$1\\in A$ から始まる鎖は $1\\to\\tfrac12\\to\\tfrac12\\to\\tfrac14\\to\\tfrac14\\to\\cdots$ で、$A$ と $B$ を交互にたどります。その上では $h=f$ なので $h(2^{-k})=2^{-k-1}$ です。$0$ はどちらの写像でも動かず巡回をなすので、$h(0)=f(0)=0$ です。'],
            [`Any other $x$: walking back, $x\\leftarrow 2x\\leftarrow 4x\\leftarrow\\cdots$ eventually lands in $B$ above $\\tfrac12$, outside the image of $f$, so the chain starts in $B$ and $h(x)=g^{-1}(x)=x$.`, `それ以外の $x$ は、逆にたどると $x\\leftarrow 2x\\leftarrow 4x\\leftarrow\\cdots$ がいずれ $B$ の $\\tfrac12$ より上、つまり $f$ の像の外に着くので、鎖は $B$ から始まり $h(x)=g^{-1}(x)=x$ です。`],
            [`So $h(${tex})=${kind === 0 ? `\\tfrac1{${2 * den}}` : tex}$: Hilbert's hotel moves only the points $1,\\tfrac12,\\tfrac14,\\dots$ to make room.`, `したがって $h(${tex})=${kind === 0 ? `\\tfrac1{${2 * den}}` : tex}$ です。ヒルベルトのホテルのように、$1,\\tfrac12,\\tfrac14,\\dots$ だけを動かして場所を空けています。`]],
        };
      }
      if (form === 1) {
        const p = r.pick([2, 3]), N = r.int(20, 60);
        let cnt = 0; for (let a = 1; a <= N; a++) { let k = 0, x = a; while (x % p === 0) { x /= p; k++; } if (k % 2) cnt++; }
        return {
          q: [`Let $f(n)=${p}n$ from $A=\\mathbb N$ to $B=\\mathbb N$ and $g(m)=${p}m$ back. Among $a=1,2,\\dots,${N}$ in $A$, how many lie on a chain that starts in $B$?`, `$A=\\mathbb N$ から $B=\\mathbb N$ への $f(n)=${p}n$ と、逆向きの $g(m)=${p}m$ を考えます。$A$ の $a=1,2,\\dots,${N}$ のうち、$B$ から始まる鎖に乗っているものはいくつありますか。`],
          a: { type: 'int', v: cnt },
          hint: [`Walking back divides by ${p} at each step and alternates sides. Write $a=${p}^k u$ with $u$ not divisible by ${p}.`, `逆にたどるたびに ${p} で割り、側が入れ替わります。$a=${p}^k u$（$u$ は ${p} で割り切れない）と書きます。`],
          sol: [[`From $a=${p}^k u$ the walk back is $a_A\\leftarrow (a/${p})_B\\leftarrow (a/${p}^2)_A\\leftarrow\\cdots\\leftarrow u$, ${'$k$'} steps, and it stops at $u$, which has no preimage. It ends in $B$ exactly when $k$ is odd.`, `$a=${p}^k u$ から逆にたどると $a_A\\leftarrow (a/${p})_B\\leftarrow (a/${p}^2)_A\\leftarrow\\cdots\\leftarrow u$ と $k$ ステップ進み、逆像をもたない $u$ で止まります。$k$ が奇数のときちょうど $B$ で終わります。`], [`Counting $a\\le${N}$ with $k$ odd gives ${cnt}. On those $h(a)=a/${p}$, elsewhere $h(a)=${p}a$ (and $h(0)=0$ on the cycle $0\\leftrightarrow0$).`, `$a\\le${N}$ で $k$ が奇数のものを数えると ${cnt} 個です。それらでは $h(a)=a/${p}$、それ以外では $h(a)=${p}a$ です（巡回 $0\\leftrightarrow0$ の上では $h(0)=0$）。`]],
          ...(p === 2 && N >= 15 ? { set: { f: 1, g: 3 } } : {}),
        };
      }
      const d = [r.int(0, 9), r.int(0, 9), r.int(1, 9)], e = [r.int(0, 9), r.int(0, 9), r.int(1, 9)];
      const zs = d.map((x, i) => `${x}${e[i]}`).join(''), z = Number(`0.${zs}`);
      return {
        q: [`Interleaving decimal digits sends $(x,y)\\in[0,1)^2$ to $z=0.x_1y_1x_2y_2x_3y_3\\ldots$. What is $z$ for $x=0.${d.join('')}$ and $y=0.${e.join('')}$? (Use the expansions that do not end in repeating 9s.)`, `小数の数字を交互に並べると、$(x,y)\\in[0,1)^2$ は $z=0.x_1y_1x_2y_2x_3y_3\\ldots$ に送られます。$x=0.${d.join('')}$、$y=0.${e.join('')}$ のとき $z$ はいくつですか。（9 が無限に続かない展開を使います。）`],
        a: { type: 'num', v: z, tol: 5e-9, show: `0.${zs}` },
        hint: ['Take one digit of $x$, then one of $y$, and repeat.', '$x$ の数字を一つ、次に $y$ の数字を一つと、交互に取ります。'],
        sol: [[`Alternating the digits ${d.join(', ')} with ${e.join(', ')} gives $z=0.${zs}$.`, `数字 ${d.join(', ')} と ${e.join(', ')} を交互に並べると $z=0.${zs}$ です。`], ['This map is injective but not onto: no pair gives $0.1909090\\ldots$, which would need $y=0.999\\ldots$. With the injection $x\\mapsto(x,0)$ the other way, Schröder–Bernstein gives a bijection, so $|[0,1)^2|=|[0,1)|$ and $|\\mathbb R^2|=|\\mathbb R|$.', 'この写像は単射ですが全射ではありません。$0.1909090\\ldots$ には $y=0.999\\ldots$ が必要なので、どの組からも得られません。逆向きの単射 $x\\mapsto(x,0)$ と合わせると、シュレーダー・ベルンシュタインの定理で全単射が得られ、$|[0,1)^2|=|[0,1)|$、したがって $|\\mathbb R^2|=|\\mathbb R|$ です。']],
      };
    },
  ];
})();
