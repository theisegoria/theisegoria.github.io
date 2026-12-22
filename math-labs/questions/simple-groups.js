'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};

  /* ---------- shared mathematics (independent of the topic module) ---------- */
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const fact = (k) => (k <= 1 ? 1 : k * fact(k - 1));
  const factor = (n) => { const f = []; let m = n; for (let p = 2; p * p <= m; p++) if (m % p === 0) { let e = 0; while (m % p === 0) { m /= p; e++; } f.push([p, e]); } if (m > 1) f.push([m, 1]); return f; };
  const bigOmega = (n) => factor(n).reduce((s, [, e]) => s + e, 0);
  const facTeX = (n) => factor(n).map(([p, e]) => (e === 1 ? `${p}` : `${p}^{${e}}`)).join('\\cdot ');
  const vp = (n, p) => { let e = 0; while (n % p === 0) { n /= p; e++; } return e; };
  const listEN = (a) => (a.length === 1 ? `${a[0]}` : a.length === 2 ? `${a[0]} and ${a[1]}` : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);
  // permutations of {0,...,n-1}; products act right to left
  const mul = (a, b) => b.map((x) => a[x]);
  const inv = (a) => { const r = Array(a.length); a.forEach((v, i) => { r[v] = i; }); return r; };
  const cyc = (n, pts) => { const p = Array.from({ length: n }, (_, i) => i); pts.forEach((x, i) => { p[x] = pts[(i + 1) % pts.length]; }); return p; };
  const cycles = (a) => { const seen = Array(a.length).fill(false), out = []; for (let i = 0; i < a.length; i++) { if (seen[i]) continue; const c = []; let j = i; while (!seen[j]) { seen[j] = true; c.push(j); j = a[j]; } if (c.length > 1) out.push(c); } return out; };
  const pTeX = (a) => { const c = cycles(a); return c.length ? c.map((z) => `(${z.map((x) => x + 1).join('\\,')})`).join('') : 'e'; };
  const pOrd = (a) => cycles(a).reduce((l, c) => (l * c.length) / gcd(l, c.length), 1);
  const isEven = (a) => cycles(a).reduce((s, c) => s + c.length - 1, 0) % 2 === 0;
  const comm = (g, h) => mul(mul(mul(inv(g), inv(h)), g), h);
  const isId = (a) => a.every((x, i) => x === i);
  const allPerms = (n) => { const out = [], rec = (a, rest) => { if (!rest.length) { out.push(a); return; } rest.forEach((x, i) => rec([...a, x], [...rest.slice(0, i), ...rest.slice(i + 1)])); }; rec([], Array.from({ length: n }, (_, i) => i)); return out; };
  const S4 = allPerms(4), A4 = S4.filter(isEven);
  const inV4 = (a) => isEven(a) && cycles(a).every((c) => c.length === 2) ;
  const randPerm = (r, list) => r.pick(list);
  const yesNo = [['Yes', 'はい'], ['No', 'いいえ']];

  /* ---------------- sg-icosahedron ---------------- */
  // axis types of the five Platonic solids: [count of axes, order]
  const SOLIDS = [
    { en: 'regular tetrahedron', ja: '正四面体', n: 12, F: 4, s: 3, axes: [[4, 3, 'through a vertex and the opposite face', '頂点と向かいの面を通る'], [3, 2, 'through midpoints of opposite edges', '向かい合う辺の中点を通る']] },
    { en: 'cube', ja: '立方体', n: 24, F: 6, s: 4, axes: [[3, 4, 'through centers of opposite faces', '向かい合う面の中心を通る'], [4, 3, 'through opposite vertices', '向かい合う頂点を通る'], [6, 2, 'through midpoints of opposite edges', '向かい合う辺の中点を通る']] },
    { en: 'regular octahedron', ja: '正八面体', n: 24, F: 8, s: 3, axes: [[3, 4, 'through opposite vertices', '向かい合う頂点を通る'], [4, 3, 'through centers of opposite faces', '向かい合う面の中心を通る'], [6, 2, 'through midpoints of opposite edges', '向かい合う辺の中点を通る']] },
    { en: 'regular dodecahedron', ja: '正十二面体', n: 60, F: 12, s: 5, axes: [[6, 5, 'through centers of opposite faces', '向かい合う面の中心を通る'], [10, 3, 'through opposite vertices', '向かい合う頂点を通る'], [15, 2, 'through midpoints of opposite edges', '向かい合う辺の中点を通る']] },
    { en: 'regular icosahedron', ja: '正二十面体', n: 60, F: 20, s: 3, axes: [[6, 5, 'through opposite vertices', '向かい合う頂点を通る'], [10, 3, 'through centers of opposite faces', '向かい合う面の中心を通る'], [15, 2, 'through midpoints of opposite edges', '向かい合う辺の中点を通る']] },
  ];
  const ofOrder = (S, m) => S.axes.reduce((s, [cnt, n]) => { let k = 0; for (let j = 1; j < n; j++) if (n / gcd(n, j) === m) k++; return s + cnt * k; }, 0);
  // the icosahedral classes: [size, axis kind, angle text, controls]
  const ICL = [
    { size: 15, en: 'a half turn about an edge axis', ja: '辺の軸のまわりの半回転', set: { ax: 32, pw: 1 }, ty: 2, ord: 2 },
    { size: 20, en: 'a turn by $\\pm120^\\circ$ about a face axis', ja: '面の軸のまわりの $\\pm120^\\circ$ 回転', set: { ax: 12, pw: 1 }, ty: 1, ord: 3 },
    { size: 12, en: 'a turn by $\\pm72^\\circ$ about a vertex axis', ja: '頂点の軸のまわりの $\\pm72^\\circ$ 回転', set: { ax: 4, pw: 1 }, ty: 0, ord: 5 },
    { size: 12, en: 'a turn by $\\pm144^\\circ$ about a vertex axis', ja: '頂点の軸のまわりの $\\pm144^\\circ$ 回転', set: { ax: 4, pw: 2 }, ty: 0, ord: 5 },
  ];
  const CEQ = [
    { tex: 'S_3', en: 'the symmetric group $S_3$', ja: '対称群 $S_3$', cl: [1, 2, 3] },
    { tex: 'D_4', en: 'the dihedral group $D_4$', ja: '二面体群 $D_4$', cl: [1, 1, 2, 2, 2] },
    { tex: 'D_5', en: 'the dihedral group $D_5$', ja: '二面体群 $D_5$', cl: [1, 2, 2, 5] },
    { tex: 'A_4', en: 'the alternating group $A_4$', ja: '交代群 $A_4$', cl: [1, 3, 4, 4] },
    { tex: 'S_4', en: 'the symmetric group $S_4$', ja: '対称群 $S_4$', cl: [1, 3, 6, 6, 8] },
    { tex: 'A_5', en: 'the alternating group $A_5$', ja: '交代群 $A_5$', cl: [1, 15, 20, 12, 12] },
    { tex: 'A_6', en: 'the alternating group $A_6$', ja: '交代群 $A_6$', cl: [1, 45, 40, 40, 90, 72, 72] },
  ];
  const unions = (cl) => { const rest = cl.slice(1), out = []; for (let m = 0; m < 1 << rest.length; m++) { let s = 1; const used = []; rest.forEach((c, i) => { if (m & (1 << i)) { s += c; used.push(i + 1); } }); out.push({ s, used }); } return out; };
  const ceqTeX = (cl) => `${cl.reduce((a, b) => a + b, 0)}=${cl.join('+')}`;
  Q['sg-icosahedron'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const S = r.pick(SOLIDS), ms = [...new Set(S.axes.flatMap(([, n]) => { const o = []; for (let j = 1; j < n; j++) o.push(n / gcd(n, j)); return o; }))], m = r.pick(ms), v = ofOrder(S, m);
        const parts = S.axes.map(([cnt, n, en, ja]) => { let k = 0; for (let j = 1; j < n; j++) if (n / gcd(n, j) === m) k++; return { cnt, n, en, ja, k }; }).filter((x) => x.k);
        return {
          q: [`How many rotations of order ${m} does the rotation group of the ${S.en} contain?`, `${S.ja}の回転群には、位数 ${m} の回転がいくつありますか。`],
          a: { type: 'int', v },
          hint: ['List the axes of each kind and the rotations of that order about one axis.', '軸の種類ごとに本数と、1 本の軸のまわりのその位数の回転の個数を数えます。'],
          sol: [...parts.map((x) => [`There are ${x.cnt} axes ${x.en}, each carrying ${x.k} rotation${x.k > 1 ? 's' : ''} of order ${m} (multiples of $360^\\circ/${x.n}$), giving $${x.cnt}\\cdot ${x.k}=${x.cnt * x.k}$.`, `${x.ja}軸は ${x.cnt} 本あり、それぞれに位数 ${m} の回転（$360^\\circ/${x.n}$ の倍数）が ${x.k} 個あるので、$${x.cnt}\\cdot ${x.k}=${x.cnt * x.k}$ 個です。`]),
            [`In total $${v}$ rotations of order ${m}, out of $|G|=${S.n}$.`, `合計で位数 ${m} の回転は $${v}$ 個で、$|G|=${S.n}$ のうちの一部です。`]],
          ...(S.n === 60 && S.F === 20 ? { set: m === 2 ? { ax: 32, pw: 1 } : m === 3 ? { ax: 12, pw: 1 } : { ax: 4, pw: 1 } } : {}),
        };
      }
      if (form === 1) {
        const S = r.pick(SOLIDS), v = S.F * S.s;
        return {
          q: [`Use the orbit-stabilizer theorem on the faces to find the order of the rotation group of the ${S.en}, which has ${S.F} faces, each a regular polygon with ${S.s} sides.`, `面についての軌道・固定部分群定理を使って、${S.ja}の回転群の位数を求めてください。${S.ja}には ${S.F} 個の面があり、各面は正 ${S.s} 角形です。`],
          a: { type: 'int', v },
          hint: ['The orbit of a face is all the faces; its stabilizer is the turns about the axis through its center.', '1 つの面の軌道はすべての面で、固定部分群はその中心を通る軸のまわりの回転です。'],
          sol: [[`Rotations act transitively on the faces, so the orbit of one face has ${S.F} elements.`, `回転は面に推移的に作用するので、1 つの面の軌道は ${S.F} 個です。`], [`The rotations fixing that face are the ${S.s} turns by multiples of $360^\\circ/${S.s}$ about its axis, so $|G|=${S.F}\\cdot ${S.s}=${v}$.`, `その面を固定する回転は、軸のまわりの $360^\\circ/${S.s}$ の倍数の回転 ${S.s} 個なので、$|G|=${S.F}\\cdot ${S.s}=${v}$ です。`]],
          ...(S.F === 20 ? { set: { ax: 12, pw: 1 } } : {}),
        };
      }
      const n = r.pick([2, 3, 4, 5, 6]), j = r.pick(Array.from({ length: n - 1 }, (_, i) => i + 1)), deg = (360 * j) / n, v = n / gcd(n, j);
      return {
        q: [`A rotation turns by $${deg}^\\circ$. What is its order, the smallest $m\\ge1$ with $g^m=e$?`, `$${deg}^\\circ$ 回る回転があります。その位数、つまり $g^m=e$ となる最小の $m\\ge1$ はいくつですか。`],
        a: { type: 'int', v },
        hint: ['Find the smallest number of turns that adds up to a whole multiple of $360^\\circ$.', '何回回すと $360^\\circ$ のちょうど整数倍になるかを考えます。'],
        sol: [[`$m$ turns by $${deg}^\\circ$ give $${deg}m^\\circ$, which must be a multiple of $360^\\circ$.`, `$${deg}^\\circ$ を $m$ 回で $${deg}m^\\circ$ になり、これが $360^\\circ$ の倍数でなければなりません。`], [`The smallest such $m$ is $360/\\gcd(360,${deg})=${v}$.`, `そのような最小の $m$ は $360/\\gcd(360,${deg})=${v}$ です。`]],
        ...(n === 5 ? { set: { ax: 4, pw: j } } : n === 3 ? { set: { ax: 12, pw: j } } : n === 2 ? { set: { ax: 32, pw: 1 } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const C = r.pick(ICL), v = 60 / C.size;
        return {
          q: [`In the rotation group of the icosahedron ($|G|=60$), the conjugacy class of ${C.en} has ${C.size} elements. What is the order of the centralizer $C_G(g)$ of such a rotation $g$?`, `正二十面体の回転群（$|G|=60$）で、${C.ja}の共役類は ${C.size} 個の元からなります。そのような回転 $g$ の中心化群 $C_G(g)$ の位数はいくつですか。`],
          a: { type: 'int', v },
          hint: ['Conjugation is an action of $G$ on itself; the class is an orbit and the centralizer the stabilizer.', '共役は $G$ の自分自身への作用で、共役類は軌道、中心化群は固定部分群です。'],
          sol: [[`By orbit-stabilizer, $|C|\\cdot|C_G(g)|=|G|$, so $|C_G(g)|=60/${C.size}=${v}$.`, `軌道・固定部分群定理より $|C|\\cdot|C_G(g)|=|G|$ なので、$|C_G(g)|=60/${C.size}=${v}$ です。`], [v === 4 ? 'The four rotations are the identity and the half turns about the three perpendicular axes of the frame: a Klein four-group.' : `They are the ${v} rotations about the same axis as $g$.`, v === 4 ? '4 つの回転は、恒等変換と、枠をなす直交する 3 本の軸のまわりの半回転で、クラインの四元群です。' : `$g$ と同じ軸のまわりの ${v} 個の回転です。`]],
          set: C.set,
        };
      }
      if (form === 1) {
        const pick = r.sample([0, 1, 2, 3], r.int(1, 3)).sort(), v = 1 + pick.reduce((s, i) => s + ICL[i].size, 0);
        const mask = { u15: pick.includes(0) ? 1 : 0, u20: pick.includes(1) ? 1 : 0, u12a: pick.includes(2) ? 1 : 0, u12b: pick.includes(3) ? 1 : 0 };
        const namesEN = pick.map((i) => ICL[i].en.replace(/^a /, 'every ').replace(/^an /, 'every ')), namesJA = pick.map((i) => `${ICL[i].ja}すべて`);
        return {
          q: [`In the rotation group of the icosahedron, let $U$ consist of the identity together with ${listEN(namesEN)}. What is $|U|$?`, `正二十面体の回転群で、$U$ を単位元と${namesJA.join('、')}からなる集合とします。$|U|$ はいくつですか。`],
          a: { type: 'int', v },
          hint: ['The class sizes are 15 (half turns), 20 (thirds of a turn), 12 and 12 (fifths and two-fifths).', '共役類の大きさは 15（半回転）、20（3 分の 1 回転）、12 と 12（5 分の 1 と 5 分の 2 回転）です。'],
          sol: [[`$|U|=1+${pick.map((i) => ICL[i].size).join('+')}=${v}$.`, `$|U|=1+${pick.map((i) => ICL[i].size).join('+')}=${v}$ です。`], [60 % v === 0 ? `${v} divides 60, so the test does not rule $U$ out by itself.` : `${v} does not divide 60, so by Lagrange's theorem $U$ is not a subgroup, and in particular not a normal subgroup.`, 60 % v === 0 ? `${v} は 60 を割り切るので、この判定だけでは $U$ を除外できません。` : `${v} は 60 を割り切らないので、ラグランジュの定理より $U$ は部分群ではなく、まして正規部分群ではありません。`]],
          set: { ax: 4, pw: 1, ...mask },
        };
      }
      const C = r.pick(ICL), v = C.ty;
      const opts = [['a 5-cycle', '5 次の巡回置換'], ['a 3-cycle', '3 次の巡回置換'], ['a product of two disjoint transpositions', '共通部分のない 2 つの互換の積'], ['a single transposition', '1 つの互換']];
      return {
        q: [`The 15 edge axes of the icosahedron form five frames of three perpendicular axes, and each rotation permutes the five frames. What kind of permutation does ${C.en} give?`, `正二十面体の 15 本の辺の軸は、直交する 3 本ずつの 5 つの枠をなし、どの回転も 5 つの枠を並べ替えます。${C.ja}はどのような置換を与えますか。`],
        a: { type: 'choice', opts, v },
        hint: ['The order of the permutation must equal the order of the rotation, and it must be even.', '置換の位数は回転の位数に等しく、しかも偶置換でなければなりません。'],
        sol: [[`The rotation has order ${C.ord}, and the map to permutations of the frames is injective, so the permutation also has order ${C.ord}.`, `回転の位数は ${C.ord} で、枠の置換への写像は単射なので、置換の位数も ${C.ord} です。`], [`The image lies in $A_5$, so the permutation is even: ${['a 5-cycle', 'a 3-cycle', 'of type $(a\\,b)(c\\,d)$'][C.ty]}. A single transposition is odd and never occurs.`, `像は $A_5$ に入るので置換は偶置換で、${['5 次の巡回置換', '3 次の巡回置換', '$(a\\,b)(c\\,d)$ 型'][C.ty]}です。1 つの互換は奇置換なので現れません。`]],
        set: C.set,
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const G = r.pick(CEQ), n = G.cl.reduce((a, b) => a + b, 0), U = unions(G.cl), good = U.filter((u) => n % u.s === 0), v = good.length;
        const sizes = [...new Set(good.map((u) => u.s))].sort((a, b) => a - b);
        return {
          q: [`The class equation of ${G.en} is $${ceqTeX(G.cl)}$. How many unions of conjugacy classes that contain the identity class have a size dividing $${n}$? (Count different unions separately, even when their sizes agree.)`, `${G.ja}の類等式は $${ceqTeX(G.cl)}$ です。単位元の類を含む共役類の和集合のうち、大きさが $${n}$ を割り切るものはいくつありますか。（大きさが同じでも、異なる和集合は別に数えます。）`],
          a: { type: 'int', v },
          hint: ['Run through the subsets of the non-identity classes, add 1, and test divisibility.', '単位元以外の共役類の部分集合をすべて調べ、1 を足して割り切れるかを確かめます。'],
          sol: [[`There are $2^{${G.cl.length - 1}}=${U.length}$ unions containing $\\{e\\}$; the sizes dividing $${n}$ are ${sizes.map((s) => `$${s}$`).join(', ')}, reached by ${v} union${v === 1 ? '' : 's'}.`, `$\\{e\\}$ を含む和集合は $2^{${G.cl.length - 1}}=${U.length}$ 通りあり、$${n}$ を割り切る大きさは ${sizes.map((s) => `$${s}$`).join('、')} で、それを与える和集合は ${v} 個です。`],
            [v === 2 ? `Only $\\{e\\}$ and the whole group pass, so $${G.tex}$ has no proper nontrivial normal subgroup: it is simple.` : `Passing the test is necessary for a normal subgroup but not sufficient; here more than the two trivial candidates pass, and $${G.tex}$ is in fact not simple.`, v === 2 ? `通るのは $\\{e\\}$ と群全体だけなので、$${G.tex}$ には自明でない真の正規部分群がなく、単純です。` : `この判定に通ることは正規部分群であるための必要条件にすぎません。ここでは自明な 2 つ以外にも通るものがあり、実際 $${G.tex}$ は単純ではありません。`]],
          ...(G.tex === 'A_5' ? { set: { u15: 0, u20: 0, u12a: 0, u12b: 0 } } : {}),
        };
      }
      const G = r.pick(CEQ.filter((g) => g.tex !== 'A_6')), n = G.cl.reduce((a, b) => a + b, 0), ci = r.int(1, G.cl.length - 1);
      const cands = unions(G.cl).filter((u) => u.used.includes(ci) && n % u.s === 0).map((u) => u.s), v = Math.min(...cands);
      return {
        q: [`The class equation of ${G.en} is $${ceqTeX(G.cl)}$ (classes listed in this order). A normal subgroup $N$ contains an element of the class of size $${G.cl[ci]}$ listed in position ${ci + 1}. Counting alone, what is the smallest order $N$ could have?`, `${G.ja}の類等式は $${ceqTeX(G.cl)}$ です（共役類はこの順に並べています）。正規部分群 $N$ が、${ci + 1} 番目に並んだ大きさ $${G.cl[ci]}$ の共役類の元を含むとします。数え上げだけから、$N$ の位数として考えられる最小の値はいくつですか。`],
        a: { type: 'int', v },
        hint: ['$N$ contains the whole class and $e$, is a union of classes, and its order divides $|G|$.', '$N$ はその共役類全体と $e$ を含み、共役類の和集合であり、位数は $|G|$ を割り切ります。'],
        sol: [[`$N\\supseteq\\{e\\}\\cup C$ with $|C|=${G.cl[ci]}$, so $|N|$ is $1+${G.cl[ci]}$ plus the sizes of any further classes.`, `$N\\supseteq\\{e\\}\\cup C$、$|C|=${G.cl[ci]}$ なので、$|N|$ は $1+${G.cl[ci]}$ にほかの共役類の大きさを足したものです。`], [`The smallest such sum dividing $${n}$ is $${v}$.${v === n ? ` So $N=${G.tex}$: any normal subgroup containing this class is the whole group.` : ''}`, `そのような和で $${n}$ を割り切る最小のものは $${v}$ です。${v === n ? `したがって $N=${G.tex}$ で、この共役類を含む正規部分群は群全体しかありません。` : ''}`]],
        ...(G.tex === 'A_5' ? { set: { ...ICL[ci - 1].set, u15: ci === 1 ? 1 : 0, u20: ci === 2 ? 1 : 0, u12a: ci === 3 ? 1 : 0, u12b: ci === 4 ? 1 : 0 } } : {}),
      };
    },
  ];

  /* ---------------- sg-composition ---------------- */
  const ZN = [12, 18, 20, 24, 28, 30, 36, 40, 42, 45, 48, 60, 63, 66, 70, 72, 84, 90, 100, 105, 108, 120];
  const setZ = (n) => (n === 12 ? { set: { grp: 0, ser: 1 } } : n === 30 ? { set: { grp: 1, ser: 1 } } : {});
  const zFactors = (n) => factor(n).map(([p, e]) => (e === 1 ? `\\mathbb Z/${p}` : `${e}\\times\\mathbb Z/${p}`)).join(',\\ ');
  const nSeries = (n) => { const f = factor(n); return fact(bigOmega(n)) / f.reduce((s, [, e]) => s * fact(e), 1); };
  Q['sg-composition'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const n = r.pick(ZN), v = bigOmega(n);
        return {
          q: [`What is the length of a composition series of the cyclic group $\\mathbb Z/${n}$, that is, how many composition factors does it have?`, `巡回群 $\\mathbb Z/${n}$ の組成列の長さ、つまり組成因子の個数はいくつですか。`],
          a: { type: 'int', v },
          hint: ['Each step of a composition series of a cyclic group has prime index.', '巡回群の組成列の各段の指数は素数です。'],
          sol: [[`$${n}=${facTeX(n)}$, and the orders of the factors multiply to $${n}$, each a prime.`, `$${n}=${facTeX(n)}$ で、因子の位数はどれも素数で、積は $${n}$ です。`], [`So there are as many factors as prime factors counted with multiplicity: $${v}$, namely $${zFactors(n)}$.`, `したがって因子の個数は重複込めた素因数の個数 $${v}$ で、因子は $${zFactors(n)}$ です。`]],
          ...setZ(n),
        };
      }
      if (form === 1) {
        const n = r.pick(ZN.filter((x) => factor(x).length >= 2)), f = factor(n), [p, e] = r.pick(f);
        return {
          q: [`How many of the composition factors of $\\mathbb Z/${n}$ are isomorphic to $\\mathbb Z/${p}$?`, `$\\mathbb Z/${n}$ の組成因子のうち、$\\mathbb Z/${p}$ と同型なものはいくつありますか。`],
          a: { type: 'int', v: e },
          hint: ['Jordan–Hölder for cyclic groups is the prime factorization.', '巡回群についてのジョルダン・ヘルダーの定理は素因数分解そのものです。'],
          sol: [[`$${n}=${facTeX(n)}$. Every composition series peels off one prime at a time.`, `$${n}=${facTeX(n)}$ です。どの組成列も素数を 1 つずつはがします。`], [`The prime $${p}$ occurs $${e}$ time${e === 1 ? '' : 's'}, so $\\mathbb Z/${p}$ occurs $${e}$ time${e === 1 ? '' : 's'} among the factors, in every series.`, `素数 $${p}$ は $${e}$ 回現れるので、どの組成列でも因子に $\\mathbb Z/${p}$ が $${e}$ 回現れます。`]],
          ...setZ(n),
        };
      }
      const k = r.int(3, 5), ps = Array.from({ length: k }, () => r.pick([2, 2, 3, 3, 5, 7])), v = ps.reduce((a, b) => a * b, 1);
      return {
        q: [`A finite group has composition factors $${ps.map((p) => `\\mathbb Z/${p}`).join(',\\ ')}$. What is its order?`, `ある有限群の組成因子は $${ps.map((p) => `\\mathbb Z/${p}`).join(',\\ ')}$ です。この群の位数はいくつですか。`],
        a: { type: 'int', v },
        hint: ['Orders multiply up a chain: $|G|=\\prod|H_{i+1}/H_i|$.', '鎖に沿って位数は掛け合わされます。$|G|=\\prod|H_{i+1}/H_i|$ です。'],
        sol: [[`By Lagrange, $|H_{i+1}|=|H_{i+1}/H_i|\\,|H_i|$ at each step.`, `ラグランジュの定理より、各段で $|H_{i+1}|=|H_{i+1}/H_i|\\,|H_i|$ です。`], [`So $|G|=${ps.join('\\cdot ')}=${v}$. The factors fix the order but not the group itself.`, `したがって $|G|=${ps.join('\\cdot ')}=${v}$ です。因子は位数を決めますが、群そのものは決めません。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const n = r.pick(ZN), f = factor(n), v = nSeries(n), Om = bigOmega(n);
        return {
          q: [`How many composition series does the cyclic group $\\mathbb Z/${n}$ have?`, `巡回群 $\\mathbb Z/${n}$ には組成列が何本ありますか。`],
          a: { type: 'int', v },
          hint: ['A subgroup of a cyclic group is determined by its order, so a series is an order in which to multiply in the prime factors.', '巡回群の部分群は位数で決まるので、組成列とは素因数を掛けていく順番のことです。'],
          sol: [[`$${n}=${facTeX(n)}$ has $${Om}$ prime factors counted with multiplicity, and each subgroup of $\\mathbb Z/${n}$ is the unique one of its order.`, `$${n}=${facTeX(n)}$ の素因数は重複込めて $${Om}$ 個で、$\\mathbb Z/${n}$ の部分群はその位数のものが 1 つだけです。`], [`So series correspond to arrangements of the multiset of primes: $\\frac{${Om}!}{${f.map(([, e]) => `${e}!`).join('\\,')}}=${v}$.`, `したがって組成列は素数の多重集合の並べ方に対応し、$\\frac{${Om}!}{${f.map(([, e]) => `${e}!`).join('\\,')}}=${v}$ 本です。`]],
          ...setZ(n),
        };
      }
      if (form === 1) {
        const n = r.pick([3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20]), v = vp(n, 2) + 1;
        return {
          q: [`The dihedral group $D_{${n}}$ of the regular ${n}-gon has order $${2 * n}$ and contains the rotations as a cyclic normal subgroup $C_{${n}}$ of index 2. How many of its composition factors are $\\mathbb Z/2$?`, `正 ${n} 角形の二面体群 $D_{${n}}$ は位数 $${2 * n}$ で、回転全体が指数 2 の巡回正規部分群 $C_{${n}}$ をなします。組成因子のうち $\\mathbb Z/2$ はいくつありますか。`],
          a: { type: 'int', v },
          hint: ['Build a series through $C_n$: the factors of $C_n$, then $D_n/C_n$.', '$C_n$ を通る組成列を作ります。$C_n$ の因子と、$D_n/C_n$ です。'],
          sol: [[`A composition series of $C_{${n}}$ followed by $C_{${n}}\\lhd D_{${n}}$ is a composition series of $D_{${n}}$, with last factor $D_{${n}}/C_{${n}}\\cong\\mathbb Z/2$.`, `$C_{${n}}$ の組成列に $C_{${n}}\\lhd D_{${n}}$ をつなげると $D_{${n}}$ の組成列になり、最後の因子は $D_{${n}}/C_{${n}}\\cong\\mathbb Z/2$ です。`], [`$${n}=${facTeX(n)}$ contributes $${v - 1}$ factor${v - 1 === 1 ? '' : 's'} $\\mathbb Z/2$, so there are $${v - 1}+1=${v}$ in all, in every series by Jordan–Hölder.`, `$${n}=${facTeX(n)}$ から $\\mathbb Z/2$ が $${v - 1}$ 個出るので、全部で $${v - 1}+1=${v}$ 個で、ジョルダン・ヘルダーの定理よりどの組成列でも同じです。`]],
          ...(n === 4 ? { set: { grp: 2, ser: 1 } } : {}),
        };
      }
      const p = r.pick([2, 3, 5, 7]), k = r.int(2, 6), v = k;
      return {
        q: [`A group $G$ has order $${p}^{${k}}=${p ** k}$. How long is each of its composition series? (Every group of prime power order is solvable.)`, `群 $G$ の位数は $${p}^{${k}}=${p ** k}$ です。その組成列の長さはいくつですか。（素数べき位数の群はすべて可解です。）`],
        a: { type: 'int', v },
        hint: ['In a solvable group every composition factor is cyclic of prime order.', '可解群の組成因子はどれも素数位数の巡回群です。'],
        sol: [[`Each factor is $\\mathbb Z/q$ for a prime $q$ dividing $|G|$, so every factor is $\\mathbb Z/${p}$.`, `各因子は $|G|$ を割る素数 $q$ についての $\\mathbb Z/q$ なので、どれも $\\mathbb Z/${p}$ です。`], [`Their orders multiply to $${p}^{${k}}$, so there are exactly $${k}$ of them, whatever the group.`, `それらの位数の積が $${p}^{${k}}$ なので、群によらずちょうど $${k}$ 個です。`]],
        ...(p === 2 && k === 3 ? { set: { grp: 2, ser: 1 } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const p = r.pick([2, 3, 5, 7, 11]), dim = r.pick([2, 2, 3]), v = dim === 2 ? p + 1 : (p * p + p + 1) * (p + 1);
        return {
          q: [`How many composition series does $${dim === 2 ? `\\mathbb Z/${p}\\times\\mathbb Z/${p}` : `(\\mathbb Z/${p})^3`}$ have?`, `$${dim === 2 ? `\\mathbb Z/${p}\\times\\mathbb Z/${p}` : `(\\mathbb Z/${p})^3`}$ には組成列が何本ありますか。`],
          a: { type: 'int', v },
          hint: ['The group is a vector space over $\\mathbb F_p$ and its subgroups are subspaces; a composition series is a chain of subspaces going up one dimension at a time.', 'この群は $\\mathbb F_p$ 上のベクトル空間で、部分群は部分空間です。組成列は次元が 1 ずつ増える部分空間の鎖です。'],
          sol: dim === 2
            ? [[`A series is $0\\lhd L\\lhd G$ with $L$ a line, a subgroup of order $${p}$; every subgroup is normal since the group is abelian.`, `組成列は $0\\lhd L\\lhd G$ の形で、$L$ は直線、つまり位数 $${p}$ の部分群です。可換群なのでどの部分群も正規です。`], [`There are $(${p}^2-1)/(${p}-1)=${p}+1=${v}$ lines, hence ${v} series, all with factors $\\mathbb Z/${p},\\mathbb Z/${p}$.`, `直線は $(${p}^2-1)/(${p}-1)=${p}+1=${v}$ 本あるので組成列は ${v} 本で、因子はどれも $\\mathbb Z/${p},\\mathbb Z/${p}$ です。`]]
            : [[`A series is a complete flag $0\\subset L\\subset P\\subset G$: choose a line $L$ in $(${p}^3-1)/(${p}-1)=${p * p + p + 1}$ ways.`, `組成列は完全旗 $0\\subset L\\subset P\\subset G$ です。直線 $L$ の選び方は $(${p}^3-1)/(${p}-1)=${p * p + p + 1}$ 通りです。`], [`Then a plane $P\\supset L$ corresponds to a line in $G/L\\cong(\\mathbb Z/${p})^2$: $${p}+1$ ways. In all $${p * p + p + 1}\\cdot ${p + 1}=${v}$ series, with the same three factors.`, `次に平面 $P\\supset L$ は $G/L\\cong(\\mathbb Z/${p})^2$ の直線に対応し、$${p}+1$ 通りです。合計 $${p * p + p + 1}\\cdot ${p + 1}=${v}$ 本で、因子は同じ 3 つです。`]],
          ...(p === 2 && dim === 2 ? { set: { grp: 3, ser: 1 } } : {}),
        };
      }
      if (form === 1) {
        const N = r.pick([4, 6, 9, 10, 12, 15, 18, 20]), Qg = r.pick([{ tex: 'S_3', f: [2, 3], ja: 'S_3' }, { tex: 'A_4', f: [2, 2, 3] }, { tex: 'D_4', f: [2, 2, 2] }, { tex: '\\mathbb Z/6', f: [2, 3] }, { tex: 'A_5', f: [60] }]);
        const fN = factor(N).flatMap(([p, e]) => Array(e).fill(p)), all = [...fN, ...Qg.f], c2 = all.filter((x) => x === 2).length, c3 = all.filter((x) => x === 3).length, c5 = all.filter((x) => x === 5).length;
        const hasA5 = Qg.f[0] === 60;
        return {
          q: [`A group $G$ has a normal subgroup $N\\cong\\mathbb Z/${N}$ with $G/N\\cong ${Qg.tex}$. Count its composition factors isomorphic to $\\mathbb Z/2$, $\\mathbb Z/3$ and $\\mathbb Z/5$.`, `群 $G$ には正規部分群 $N\\cong\\mathbb Z/${N}$ があり、$G/N\\cong ${Qg.tex}$ です。組成因子のうち $\\mathbb Z/2$、$\\mathbb Z/3$、$\\mathbb Z/5$ と同型なものをそれぞれ数えてください。`],
          a: { type: 'tuple', v: [c2, c3, c5], labels: ['$\\mathbb Z/2$', '$\\mathbb Z/3$', '$\\mathbb Z/5$'] },
          hint: ['Splice a composition series of $N$ under the preimage of one of $G/N$: the factors of $G$ are those of $N$ together with those of $G/N$.', '$N$ の組成列の上に、$G/N$ の組成列の逆像をつなげます。$G$ の因子は $N$ の因子と $G/N$ の因子を合わせたものです。'],
          sol: [[`$N\\cong\\mathbb Z/${N}$ has factors $${fN.map((p) => `\\mathbb Z/${p}`).join(',\\ ')}$.`, `$N\\cong\\mathbb Z/${N}$ の因子は $${fN.map((p) => `\\mathbb Z/${p}`).join(',\\ ')}$ です。`], [hasA5 ? `$A_5$ is simple, so it is a single composition factor and contributes no cyclic factors.` : `$${Qg.tex}$ has factors $${Qg.f.map((p) => `\\mathbb Z/${p}`).join(',\\ ')}$.`, hasA5 ? '$A_5$ は単純なのでそれ自体が 1 つの組成因子で、巡回群の因子は増えません。' : `$${Qg.tex}$ の因子は $${Qg.f.map((p) => `\\mathbb Z/${p}`).join(',\\ ')}$ です。`], [`Together: $${c2}$ copies of $\\mathbb Z/2$, $${c3}$ of $\\mathbb Z/3$, $${c5}$ of $\\mathbb Z/5$${hasA5 ? ', and one $A_5$, so $G$ is not solvable' : ''}.`, `合わせて $\\mathbb Z/2$ が $${c2}$ 個、$\\mathbb Z/3$ が $${c3}$ 個、$\\mathbb Z/5$ が $${c5}$ 個${hasA5 ? 'で、さらに $A_5$ が 1 つあるので $G$ は可解ではありません' : 'です'}。`]],
        };
      }
      const Z = (n) => `$\\mathbb Z/${n}$`;
      const pairs = [[Z(4), '$\\mathbb Z/2\\times\\mathbb Z/2$'], ['$D_4$', '$Q_8$'], [Z(6), '$S_3$'], [Z(8), '$D_4$'], [Z(12), '$A_4$']];
      const wrong = [[Z(6), Z(4)], ['$A_5$', Z(60)], ['$Q_8$', Z(12)], ['$S_3$', Z(4)], ['$S_5$', '$A_5$'], ['$D_4$', Z(6)]];
      const pr = r.pick(pairs), others = r.sample(wrong, 3), opts = [[`${pr[0]} and ${pr[1]}`, `${pr[0]} と ${pr[1]}`], ...others.map((w) => [`${w[0]} and ${w[1]}`, `${w[0]} と ${w[1]}`])];
      return {
        q: ['Which pair consists of two non-isomorphic groups with the same composition factors?', '同じ組成因子をもつ、同型でない 2 つの群の組はどれですか。'],
        a: { type: 'choice', opts, v: 0 },
        hint: ['Compare orders first, then the prime factors of the solvable ones; a simple nonabelian group is its own single factor.', 'まず位数を比べ、可解なものは素因数を比べます。非可換単純群はそれ自体が 1 つの因子です。'],
        sol: [[`${pr[0]} and ${pr[1]} have the same order and the same cyclic factors of prime order, but they are not isomorphic.`, `${pr[0]} と ${pr[1]} は位数も素数位数の巡回因子も同じですが、同型ではありません。`], ['In the other pairs the orders differ, or one group has the simple factor $A_5$ and the other only cyclic factors. The factors are the building blocks, not the way they are glued together.', 'ほかの組は位数が違うか、一方が単純因子 $A_5$ をもち他方は巡回因子だけです。因子は部品であって、つなぎ方までは決めません。']],
        ...(pr[1] === '$Q_8$' ? { set: { grp: 3, ser: 1 } } : {}),
      };
    },
  ];

  /* ---------------- sg-derived-series ---------------- */
  const commSol = (g, h, c) => [[`$g^{-1}=${pTeX(inv(g))}$ and $h^{-1}=${pTeX(inv(h))}$; compose right to left, so $[g,h]=g^{-1}h^{-1}gh$ applies $h$ first.`, `$g^{-1}=${pTeX(inv(g))}$、$h^{-1}=${pTeX(inv(h))}$ です。右から左へ合成するので、$[g,h]=g^{-1}h^{-1}gh$ ではまず $h$ を作用させます。`], [`Following each point through the four permutations gives $[g,h]=${pTeX(c)}$.`, `各点を 4 つの置換に順に通すと $[g,h]=${pTeX(c)}$ になります。`]];
  const DLEN = [{ tex: 'S_3', en: 'S_3', v: 2, grp: 0, chain: 'S_3\\triangleright A_3\\triangleright 1' }, { tex: 'D_4', v: 2, grp: 1, chain: 'D_4\\triangleright\\{e,r^2\\}\\triangleright 1' }, { tex: 'Q_8', v: 2, grp: 2, chain: 'Q_8\\triangleright\\{\\pm1\\}\\triangleright 1' }, { tex: 'A_4', v: 2, grp: 3, chain: 'A_4\\triangleright V_4\\triangleright 1' }, { tex: 'S_4', v: 3, grp: 4, chain: 'S_4\\triangleright A_4\\triangleright V_4\\triangleright 1' }, { tex: '\\mathbb Z/6', v: 1, chain: '\\mathbb Z/6\\triangleright 0' }];
  const depthS4 = (c) => (isId(c) ? 3 : inV4(c) ? 2 : isEven(c) ? 1 : 0);
  Q['sg-derived-series'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const n = r.int(4, 6), pts = r.sample(Array.from({ length: n }, (_, i) => i), 4), share = r.int(0, 2);
        const g = cyc(n, [pts[0], pts[1]]), h = share === 0 ? cyc(n, [pts[2], pts[3]]) : share === 1 ? cyc(n, [pts[1], pts[2]]) : cyc(n, [pts[1], pts[0]]);
        const c = comm(g, h), v = pOrd(c);
        return {
          q: [`In $S_${n}$, let $g=${pTeX(g)}$ and $h=${pTeX(h)}$. What is the order of the commutator $[g,h]=g^{-1}h^{-1}gh$?`, `$S_${n}$ で $g=${pTeX(g)}$、$h=${pTeX(h)}$ とします。交換子 $[g,h]=g^{-1}h^{-1}gh$ の位数はいくつですか。`],
          a: { type: 'int', v },
          hint: ['Transpositions that share no point commute; two that share one point generate a copy of $S_3$.', '共通の点がない互換は可換です。1 点を共有する 2 つの互換は $S_3$ と同型な群を生成します。'],
          sol: [...commSol(g, h, c), [v === 1 ? 'The commutator is trivial because $g$ and $h$ commute.' : 'Two transpositions sharing a point give a 3-cycle, of order 3, which lies in $A_n$ as every commutator must.', v === 1 ? '$g$ と $h$ が可換なので交換子は自明です。' : '1 点を共有する 2 つの互換からは位数 3 の 3 次巡回置換ができ、すべての交換子と同じく $A_n$ に入ります。']],
          ...(n === 4 ? { set: { grp: 4, k: 0 } } : n === 5 ? { set: { grp: 6, k: 0 } } : {}),
        };
      }
      if (form === 1) {
        const g = randPerm(r, S4.filter((p) => !isId(p))), h = randPerm(r, S4.filter((p) => !isId(p))), c = comm(g, h), v = pOrd(c);
        return {
          q: [`In $S_4$, let $g=${pTeX(g)}$ and $h=${pTeX(h)}$. What is the order of $[g,h]=g^{-1}h^{-1}gh$?`, `$S_4$ で $g=${pTeX(g)}$、$h=${pTeX(h)}$ とします。$[g,h]=g^{-1}h^{-1}gh$ の位数はいくつですか。`],
          a: { type: 'int', v },
          hint: ['Compute $g^{-1}$ and $h^{-1}$ by reversing cycles, then follow each of the points 1 to 4 through $h$, $g$, $h^{-1}$, $g^{-1}$ in that order.', '巡回を逆にして $g^{-1}$ と $h^{-1}$ を求め、1 から 4 の各点を $h$、$g$、$h^{-1}$、$g^{-1}$ の順に通します。'],
          sol: [...commSol(g, h, c), [`Its order is the least common multiple of its cycle lengths: $${v}$.`, `位数は巡回の長さの最小公倍数で $${v}$ です。`]],
          set: { grp: 4, k: 0 },
        };
      }
      const G = r.pick([{ tex: 'S_3', n: 6, d: 3, grp: 0 }, { tex: 'S_4', n: 24, d: 12, grp: 4 }, { tex: 'S_5', n: 120, d: 60, grp: 6 }, { tex: 'A_4', n: 12, d: 4, grp: 3 }, { tex: 'Q_8', n: 8, d: 2, grp: 2 }, { tex: 'D_4', n: 8, d: 2, grp: 1 }, { tex: '\\mathbb Z/10', n: 10, d: 1 }]), v = G.n / G.d;
      return {
        q: [`The commutator subgroup of $${G.tex}$ has order $${G.d}$. What is the order of the abelianization $G/G'$?`, `$${G.tex}$ の交換子部分群の位数は $${G.d}$ です。可換化 $G/G'$ の位数はいくつですか。`],
        a: { type: 'int', v },
        hint: ["Lagrange: $|G/G'|=|G|/|G'|$.", "ラグランジュの定理より $|G/G'|=|G|/|G'|$ です。"],
        sol: [[`$|G/G'|=${G.n}/${G.d}=${v}$.`, `$|G/G'|=${G.n}/${G.d}=${v}$ です。`], [`$G/G'$ is the largest abelian quotient of $G$: every homomorphism to an abelian group factors through it.`, `$G/G'$ は $G$ の最大の可換な剰余群で、可換群への準同型はすべてこれを経由します。`]],
        ...(G.grp !== undefined ? { set: { grp: G.grp, k: 1 } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const n = r.int(3, 12), even = n % 2 === 0, ask = r.int(0, 1), dOrd = even ? n / 2 : n, v = ask ? dOrd : (2 * n) / dOrd;
        return {
          q: [ask ? `What is the order of the commutator subgroup of the dihedral group $D_{${n}}$ of order $${2 * n}$?` : `What is the order of the abelianization $D_{${n}}/D_{${n}}'$ of the dihedral group of order $${2 * n}$?`, ask ? `位数 $${2 * n}$ の二面体群 $D_{${n}}$ の交換子部分群の位数はいくつですか。` : `位数 $${2 * n}$ の二面体群の可換化 $D_{${n}}/D_{${n}}'$ の位数はいくつですか。`],
          a: { type: 'int', v },
          hint: ['With $r$ a rotation by $360^\\circ/n$ and $s$ a reflection, $[r,s]=r^{-1}sr s=r^{-2}$, and the commutators generate $\\langle r^2\\rangle$.', '$r$ を $360^\\circ/n$ 回転、$s$ を鏡映とすると $[r,s]=r^{-1}srs=r^{-2}$ で、交換子は $\\langle r^2\\rangle$ を生成します。'],
          sol: [[`Since $srs=r^{-1}$, $[r,s]=r^{-1}(srs)=r^{-2}$, and every commutator is a power of $r^2$; so $D_{${n}}'=\\langle r^2\\rangle$.`, `$srs=r^{-1}$ より $[r,s]=r^{-1}(srs)=r^{-2}$ で、交換子はすべて $r^2$ のべきなので $D_{${n}}'=\\langle r^2\\rangle$ です。`], [`$r^2$ has order $${dOrd}$ because $n=${n}$ is ${even ? 'even' : 'odd'}, so $|D_{${n}}'|=${dOrd}$ and $|D_{${n}}/D_{${n}}'|=${2 * n}/${dOrd}=${(2 * n) / dOrd}$.`, `$n=${n}$ は${even ? '偶数' : '奇数'}なので $r^2$ の位数は $${dOrd}$ で、$|D_{${n}}'|=${dOrd}$、$|D_{${n}}/D_{${n}}'|=${2 * n}/${dOrd}=${(2 * n) / dOrd}$ です。`]],
          ...(n === 4 ? { set: { grp: 1, k: 1 } } : n === 3 ? { set: { grp: 0, k: 1 } } : {}),
        };
      }
      if (form === 1) {
        const G = r.pick(DLEN), v = G.v;
        return {
          q: [`What is the derived length of $${G.tex}$, the number of steps its derived series takes to reach the trivial group?`, `$${G.tex}$ の導来長、つまり導来列が自明な群に達するまでの段数はいくつですか。`],
          a: { type: 'int', v },
          hint: ['Find $G\'$, then the commutator subgroup of that, until you reach $1$.', "$G'$ を求め、さらにその交換子部分群を求めて、$1$ に達するまで続けます。"],
          sol: [[`The derived series is $${G.chain}$.`, `導来列は $${G.chain}$ です。`], [`That is $${v}$ step${v === 1 ? '' : 's'}${v === 1 ? ': an abelian group has trivial commutator subgroup' : ''}.`, `したがって $${v}$ 段です${v === 1 ? '。可換群の交換子部分群は自明です' : ''}。`]],
          ...(G.grp !== undefined ? { set: { grp: G.grp, k: 0 } } : {}),
        };
      }
      const k = r.int(0, 3), ord = [24, 12, 4, 1][k], nm = ['S_4', 'A_4', 'V_4', '1'][k];
      return {
        q: [`What is the order of the term $G^{(${k})}$ of the derived series of $G=S_4$?`, `$G=S_4$ の導来列の項 $G^{(${k})}$ の位数はいくつですか。`],
        a: { type: 'int', v: ord },
        hint: ["$S_4'=A_4$ because $S_4/A_4$ is abelian and $A_4$ is generated by commutators; then $A_4'=V_4$ and $V_4'=1$.", "$S_4/A_4$ は可換で、$A_4$ は交換子で生成されるので $S_4'=A_4$ です。さらに $A_4'=V_4$、$V_4'=1$ です。"],
        sol: [['The derived series of $S_4$ is $S_4\\triangleright A_4\\triangleright V_4\\triangleright 1$, of orders $24,12,4,1$.', '$S_4$ の導来列は $S_4\\triangleright A_4\\triangleright V_4\\triangleright 1$ で、位数は $24,12,4,1$ です。'], [`So $G^{(${k})}=${nm}$, of order $${ord}$.`, `したがって $G^{(${k})}=${nm}$ で、位数は $${ord}$ です。`]],
        set: { grp: 4, k },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const n = r.int(2, 9), solv = n <= 4;
        return {
          q: [`Is the symmetric group $S_${n}$ solvable?`, `対称群 $S_${n}$ は可解ですか。`],
          a: { type: 'choice', opts: yesNo, v: solv ? 0 : 1, fixed: true },
          hint: ['For $n\\ge5$ the alternating group $A_n$ is simple and nonabelian.', '$n\\ge5$ では交代群 $A_n$ は単純で非可換です。'],
          sol: solv
            ? [[`${n <= 2 ? `$S_${n}$ is abelian.` : n === 3 ? '$S_3\\triangleright A_3\\triangleright 1$ with abelian quotients $\\mathbb Z/2$, $\\mathbb Z/3$.' : '$S_4\\triangleright A_4\\triangleright V_4\\triangleright 1$ with abelian quotients.'}`, `${n <= 2 ? `$S_${n}$ は可換です。` : n === 3 ? '$S_3\\triangleright A_3\\triangleright 1$ で、剰余群 $\\mathbb Z/2$、$\\mathbb Z/3$ は可換です。' : '$S_4\\triangleright A_4\\triangleright V_4\\triangleright 1$ で、剰余群はどれも可換です。'}`], ['The derived series reaches $1$, so the group is solvable.', '導来列が $1$ に達するので可解です。']]
            : [[`$S_${n}'=A_${n}$, and $A_${n}$ is simple and not abelian, so $A_${n}'$ is a nontrivial normal subgroup of $A_${n}$, hence $A_${n}'=A_${n}$.`, `$S_${n}'=A_${n}$ で、$A_${n}$ は単純かつ非可換なので、$A_${n}'$ は $A_${n}$ の自明でない正規部分群であり、$A_${n}'=A_${n}$ です。`], ['The series stops at $A_n$ and never reaches $1$: not solvable. This is why the general equation of degree $n\\ge5$ is not solvable by radicals.', '列は $A_n$ で止まり $1$ に達しないので可解ではありません。これが、次数 $n\\ge5$ の一般方程式が冪根で解けない理由です。']],
          ...(n === 3 ? { set: { grp: 0, k: 0 } } : n === 4 ? { set: { grp: 4, k: 0 } } : n === 5 ? { set: { grp: 6, k: 1 } } : {}),
        };
      }
      if (form === 1) {
        const others = r.sample([24, 36, 40, 48, 54, 56, 72, 80, 96, 100, 108, 112, 144, 200], 3), opts = [['$60$', '$60$'], ...others.map((x) => [`$${x}$`, `$${x}$`])];
        return {
          q: ['For which of these orders does a group that is not solvable exist?', '次の位数のうち、可解でない群が存在するのはどれですか。'],
          a: { type: 'choice', opts, v: 0 },
          hint: ["Burnside's theorem: a group of order $p^aq^b$ with $p,q$ prime is solvable.", 'バーンサイドの定理：$p,q$ を素数として位数 $p^aq^b$ の群は可解です。'],
          sol: [[`${others.map((x) => `$${x}=${facTeX(x)}$`).join(', ')} each have at most two prime factors, so by Burnside's $p^aq^b$ theorem every group of these orders is solvable.`, `${others.map((x) => `$${x}=${facTeX(x)}$`).join('、')} はどれも素因数が 2 種類以下なので、バーンサイドの $p^aq^b$ 定理より、これらの位数の群はすべて可解です。`], ['$60=2^2\\cdot3\\cdot5$ is the order of $A_5$, which is simple and not abelian, hence not solvable; it is the smallest such order.', '$60=2^2\\cdot3\\cdot5$ は単純で非可換な $A_5$ の位数で、$A_5$ は可解ではありません。これが最小の位数です。']],
          set: { grp: 5, k: 0 },
        };
      }
      const pool = r.chance(0.5) ? A4 : S4, g = randPerm(r, pool.filter((p) => !isId(p))), h = randPerm(r, pool.filter((p) => !isId(p))), c = comm(g, h), dd = depthS4(c);
      const opts = [['in $A_4$ but not in $V_4$', '$A_4$ に入るが $V_4$ には入らない'], ['in $V_4$ but not trivial', '$V_4$ に入るが自明ではない'], ['the identity', '単位元'], ['odd, outside $A_4$', '奇置換で $A_4$ の外']];
      return {
        q: [`In $S_4$, with derived series $S_4\\triangleright A_4\\triangleright V_4\\triangleright 1$, let $g=${pTeX(g)}$ and $h=${pTeX(h)}$. Where does $[g,h]$ lie?`, `導来列が $S_4\\triangleright A_4\\triangleright V_4\\triangleright 1$ である $S_4$ で、$g=${pTeX(g)}$、$h=${pTeX(h)}$ とします。$[g,h]$ はどこに入りますか。`],
        a: { type: 'choice', opts, v: dd === 1 ? 0 : dd === 2 ? 1 : dd === 3 ? 2 : 3, fixed: true },
        hint: [pool === A4 ? 'Both $g$ and $h$ lie in $A_4$, so $[g,h]$ lies in $A_4\'=V_4$.' : 'Every commutator is even, so it lies in $S_4\'=A_4$; compute it to see how deep.', pool === A4 ? "$g$ も $h$ も $A_4$ に入るので、$[g,h]$ は $A_4'=V_4$ に入ります。" : '交換子はいつも偶置換なので $S_4\'=A_4$ に入ります。どこまで深いかは計算して確かめます。'],
        sol: [...commSol(g, h, c), [dd === 3 ? '$g$ and $h$ commute, so the commutator is the identity.' : dd === 2 ? 'It is a product of two disjoint transpositions, an element of $V_4$.' : 'It is a 3-cycle: in $A_4$ but not in $V_4$.', dd === 3 ? '$g$ と $h$ は可換なので、交換子は単位元です。' : dd === 2 ? '共通部分のない 2 つの互換の積なので $V_4$ の元です。' : '3 次巡回置換なので、$A_4$ に入りますが $V_4$ には入りません。']],
        set: { grp: pool === A4 ? 3 : 4, k: pool === A4 ? 1 : 0 },
      };
    },
  ];
})();
