'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;

  /* ---------- shared mathematics (independent of the topic module) ---------- */
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const divisors = (m) => { const d = []; for (let i = 1; i <= m; i++) if (m % i === 0) d.push(i); return d; };
  const primeFactors = (m) => { const out = []; for (let p = 2; p <= m; p++) if (m % p === 0) { out.push(p); while (m % p === 0) m /= p; } return out; };
  const split = (N, p) => { let a = 0, m = N; while (m % p === 0) { m /= p; a++; } return { a, m }; };
  const app3 = (A, v) => [0, 1, 2].map((i) => A[i][0] * v[0] + A[i][1] * v[1] + A[i][2] * v[2]);
  const det3 = (m) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const ROT = [];
  for (const p of [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) for (let s = 0; s < 8; s++) {
    const m = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; for (let i = 0; i < 3; i++) m[i][p[i]] = (s >> i) & 1 ? -1 : 1;
    if (det3(m) === 1) ROT.push(m);
  }
  const FACES = [[0, 0, 1], [1, 0, 0], [0, 1, 0], [0, -1, 0], [-1, 0, 0], [0, 0, -1]];
  const nameOf = (v) => FACES.map((f, i) => (dot3(f, v) === 1 ? String(i + 1) : '')).join('');
  const EDGES = [], VERTS = [];
  for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) for (const c of [-1, 0, 1]) { const z = (a !== 0) + (b !== 0) + (c !== 0); if (z === 2) EDGES.push([a, b, c]); if (z === 3) VERTS.push([a, b, c]); }
  EDGES.sort((p, q) => Number(nameOf(p)) - Number(nameOf(q))); VERTS.sort((p, q) => Number(nameOf(p)) - Number(nameOf(q)));
  const OBJS = [FACES, EDGES, VERTS];
  const ONE = [1, 1, 1];
  const SUB = [
    ['O', () => true], ['T', (m) => { const w = app3(m, ONE); return w[0] * w[1] * w[2] === 1; }], ['D_4', (m) => Math.abs(m[2][2]) === 1],
    ['D_3', (m) => Math.abs(dot3(app3(m, ONE), ONE)) === 3], ['C_4', (m) => m[2][2] === 1], ['C_3', (m) => dot3(app3(m, ONE), ONE) === 3],
  ].map(([tex, t]) => ({ tex, H: ROT.filter(t) }));
  const SUBDESC = [
    ['all rotations of the cube', '立方体のすべての回転'], ['the rotations of the inscribed tetrahedron', '内接する正四面体の回転'], ['the rotations that keep the 1-6 axis', '1-6 軸を保つ回転'],
    ['the rotations that keep the long diagonal through corners 123 and 456', '頂点 123 と 456 を通る対角線を保つ回転'], ['the quarter turns about the 1-6 axis', '1-6 軸のまわりの 4 分の 1 回転'], ['the turns about the diagonal through corner 123', '頂点 123 を通る対角線のまわりの回転'],
  ];
  const idxOf = (objs, v) => objs.findIndex((o) => o[0] === v[0] && o[1] === v[1] && o[2] === v[2]);
  const orbitOf = (H, t, xi) => [...new Set(H.map((g) => idxOf(OBJS[t], app3(g, OBJS[t][xi]))))].sort((a, b) => a - b);
  const stabOf = (H, t, xi) => H.filter((g) => idxOf(OBJS[t], app3(g, OBJS[t][xi])) === xi).length;
  const orbitSizes = (H, t) => { const seen = new Set(), out = []; OBJS[t].forEach((_, i) => { if (seen.has(i)) return; const o = orbitOf(H, t, i); o.forEach((j) => seen.add(j)); out.push(o.length); }); return out.sort((a, b) => a - b); };
  const W = [['face', '面'], ['edge', '辺'], ['vertex', '頂点']], WS = [['faces', '面'], ['edges', '辺'], ['vertices', '頂点']];
  const nm = (t, i) => nameOf(OBJS[t][i]);

  /* necklaces */
  const necklaces = (N, k) => { let s = 0; for (let j = 0; j < N; j++) s += k ** gcd(N, j); return s / N; };
  const reflSum = (N, k) => (N % 2 ? N * k ** ((N + 1) / 2) : (N / 2) * (k ** (N / 2 + 1) + k ** (N / 2)));
  const bracelets = (N, k) => { let s = 0; for (let j = 0; j < N; j++) s += k ** gcd(N, j); return (s + reflSum(N, k)) / (2 * N); };
  const die = (k) => (k ** 6 + 3 * k ** 4 + 12 * k ** 3 + 8 * k ** 2) / 24;
  const gcdTerms = (N, k) => Array.from({ length: N }, (_, j) => `${k}^{${gcd(N, j)}}`).join('+');

  /* small permutation groups */
  const pcomp = (a, b) => b.map((x) => a[x]);
  const pkey = (a) => a.join(',');
  const pinv = (a) => { const r = []; a.forEach((x, i) => { r[x] = i; }); return r; };
  function closure(gens) {
    const id = gens[0].map((_, i) => i), seen = new Map([[pkey(id), id]]), q = [id];
    while (q.length) { const x = q.shift(); for (const g of gens) { const y = pcomp(g, x), k = pkey(y); if (!seen.has(k)) { seen.set(k, y); q.push(y); } } }
    return [...seen.values()];
  }
  const order = (a) => { const id = pkey(a.map((_, i) => i)); let x = a, k = 1; while (pkey(x) !== id) { x = pcomp(a, x); k++; } return k; };
  function sylowCount(gens, p) {
    const G = closure(gens), N = G.length, { a } = split(N, p), ppow = (k) => { while (k % p === 0) k /= p; return k === 1; };
    let gs = [], Pk = [pkey(G[0].map((_, i) => i))], size = 1, grown = true;
    while (size < p ** a && grown) {
      grown = false;
      for (const g of G) {
        if (Pk.includes(pkey(g)) || !ppow(order(g))) continue;
        const S = closure([...gs, g]);
        if (ppow(S.length)) { gs = [...gs, g]; Pk = S.map(pkey); size = S.length; grown = true; break; }
      }
    }
    const Pel = closure(gs.length ? gs : [G[0].map((_, i) => i)]), subs = new Set();
    for (const g of G) subs.add(Pel.map((x) => pkey(pcomp(pcomp(g, x), pinv(g)))).sort().join('|'));
    return { N, np: subs.size, size: p ** a };
  }
  const cyc = (k, f) => Array.from({ length: k }, (_, i) => f(i));
  const LABG = [
    { gi: 0, tex: 'S_3', gens: [[1, 2, 0], [1, 0, 2]], d: ['the symmetric group on 3 letters', '3 文字の対称群'] },
    { gi: 3, tex: 'D_5', gens: [cyc(5, (i) => (i + 1) % 5), cyc(5, (i) => (5 - i) % 5)], d: ['the symmetries of a regular pentagon', '正五角形の対称性の群'] },
    { gi: 4, tex: 'A_4', gens: [[1, 2, 0, 3], [1, 0, 3, 2]], d: ['the even permutations of 4 letters', '4 文字の偶置換の群'] },
    { gi: 5, tex: 'D_6', gens: [cyc(6, (i) => (i + 1) % 6), cyc(6, (i) => (6 - i) % 6)], d: ['the symmetries of a regular hexagon', '正六角形の対称性の群'] },
    { gi: 8, tex: 'F_{20}', gens: [cyc(5, (i) => (i + 1) % 5), cyc(5, (i) => (2 * i) % 5)], d: ['the maps $x\\mapsto ax+b$ of $\\mathbb F_5$ with $a\\neq0$', '$\\mathbb F_5$ の写像 $x\\mapsto ax+b$（$a\\neq0$）の群'] },
    { gi: 9, tex: 'C_7\\rtimes C_3', gens: [cyc(7, (i) => (i + 1) % 7), cyc(7, (i) => (2 * i) % 7)], d: ['the maps $x\\mapsto ax+b$ of $\\mathbb F_7$ with $a\\in\\{1,2,4\\}$', '$\\mathbb F_7$ の写像 $x\\mapsto ax+b$（$a\\in\\{1,2,4\\}$）の群'] },
    { gi: 10, tex: 'S_4', gens: [[1, 2, 3, 0], [1, 0, 2, 3]], d: ['the symmetric group on 4 letters', '4 文字の対称群'] },
  ];
  const admissible = (N, p) => { const { m } = split(N, p); return divisors(m).filter((d) => d % p === 1); };

  /* ---------------- ga-cube-rotations ---------------- */
  const POLY = [
    { en: 'regular tetrahedron', ja: '正四面体', F: 4, fp: 3, V: 4, vp: 3, E: 6 },
    { en: 'cube', ja: '立方体', F: 6, fp: 4, V: 8, vp: 3, E: 12 },
    { en: 'regular octahedron', ja: '正八面体', F: 8, fp: 3, V: 6, vp: 4, E: 12 },
    { en: 'regular dodecahedron', ja: '正十二面体', F: 12, fp: 5, V: 20, vp: 3, E: 30 },
    { en: 'regular icosahedron', ja: '正二十面体', F: 20, fp: 3, V: 12, vp: 5, E: 30 },
  ];
  Q['ga-cube-rotations'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const t = r.int(0, 2), xi = r.int(0, OBJS[t].length - 1), s = stabOf(ROT, t, xi);
        const axis = [['the axis through its center and the opposite face', '中心と向かいの面を通る軸'], ['the axis through its midpoint and the opposite edge', '中点と向かいの辺を通る軸'], ['the long diagonal through it', 'それを通る長い対角線']][t];
        return {
          q: [`How many rotations of a cube (the identity included) leave ${W[t][0]} ${nm(t, xi)} of the die where it is?`, `立方体の回転のうち（恒等変換も含めて）、サイコロの${W[t][1]} ${nm(t, xi)} を動かさないものはいくつありますか。`],
          a: { type: 'int', v: s },
          hint: ['A rotation that fixes a point on the surface must turn about the axis through that point.', '表面の 1 点を動かさない回転は、その点を通る軸のまわりの回転です。'],
          sol: [[`Such a rotation turns about ${axis[0]}.`, `そのような回転は${axis[1]}のまわりの回転です。`], [`The turns about it that carry the cube onto itself are ${s === 4 ? '$0^\\circ, 90^\\circ, 180^\\circ, 270^\\circ$' : s === 3 ? '$0^\\circ, 120^\\circ, 240^\\circ$' : '$0^\\circ, 180^\\circ$'}, so the stabilizer has order ${s} and the orbit has $24/${s} = ${24 / s}$ ${WS[t][0]}.`, `その軸のまわりで立方体を自分自身に重ねる回転は ${s === 4 ? '$0^\\circ, 90^\\circ, 180^\\circ, 270^\\circ$' : s === 3 ? '$0^\\circ, 120^\\circ, 240^\\circ$' : '$0^\\circ, 180^\\circ$'} なので、固定部分群の位数は ${s} で、軌道の${WS[t][1]}の数は $24/${s} = ${24 / s}$ です。`]],
          set: { grp: 0, obj: t, x: xi, g: 0 },
        };
      }
      if (form === 1) {
        const N = r.pick([12, 24, 48, 60, 120, 168]), ds = divisors(N).filter((d) => d > 1 && d < N), s = r.pick(ds);
        return {
          q: [`A group of order $${N}$ acts on a set, and the stabilizer of a point $x$ has order $${s}$. How many points are in the orbit of $x$?`, `位数 $${N}$ の群がある集合に作用し、点 $x$ の固定部分群の位数は $${s}$ です。$x$ の軌道には何個の点がありますか。`],
          a: { type: 'int', v: N / s },
          hint: ['$|Gx|\\cdot|G_x| = |G|$.', '$|Gx|\\cdot|G_x| = |G|$ です。'],
          sol: [[`The elements sending $x$ to a given orbit point form one coset of $G_x$, of size $${s}$.`, `$x$ を軌道の決まった点へ送る元は $G_x$ の一つの剰余類をなし、その個数は $${s}$ です。`], [`So $|Gx| = ${N}/${s} = ${N / s}$: the cosets of the stabilizer correspond one to one with the points of the orbit.`, `したがって $|Gx| = ${N}/${s} = ${N / s}$ です。固定部分群の剰余類と軌道の点が一対一に対応しています。`]],
        };
      }
      const P0 = r.pick(POLY);
      return {
        q: [`The rotations of a ${P0.en} act transitively on its ${P0.F} faces, and the rotations fixing one face are the ${P0.fp} turns about its center. How many rotational symmetries does the ${P0.en} have?`, `${P0.ja}の回転は ${P0.F} 枚の面に推移的に作用し、1 枚の面を動かさない回転はその中心のまわりの ${P0.fp} 個の回転です。${P0.ja}の回転対称性はいくつありますか。`],
        a: { type: 'int', v: P0.F * P0.fp },
        hint: ['Orbit times stabilizer.', '軌道の大きさ × 固定部分群の位数です。'],
        sol: [[`The orbit of a face is all ${P0.F} faces and its stabilizer has ${P0.fp} elements.`, `面の軌道は ${P0.F} 枚すべてで、固定部分群は ${P0.fp} 個の元をもちます。`], [`So the group has $${P0.F}\\times${P0.fp} = ${P0.F * P0.fp}$ elements${P0.F === 6 ? ', the 24 of this experiment' : ''}.`, `したがって群の位数は $${P0.F}\\times${P0.fp} = ${P0.F * P0.fp}$ です${P0.F === 6 ? '。この実験の 24 個です' : ''}。`]],
        ...(P0.F === 6 ? { set: { grp: 0, obj: 0, x: 0, g: 0 } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 2), gi = r.int(1, 5), t = r.int(0, 2), xi = r.int(0, OBJS[t].length - 1), S0 = SUB[gi], h = S0.H.length;
      const orb = orbitOf(S0.H, t, xi), s = stabOf(S0.H, t, xi), sizes = orbitSizes(S0.H, t);
      const intro = [`Let $${S0.tex}$ be ${SUBDESC[gi][0]}, a group of order $${h}$.`, `$${S0.tex}$ を${SUBDESC[gi][1]}の群とします。位数は $${h}$ です。`];
      if (form === 0) return {
        q: [`${intro[0]} How many ${WS[t][0]} of the die lie in the orbit of ${W[t][0]} ${nm(t, xi)}?`, `${intro[1]}サイコロの${W[t][1]} ${nm(t, xi)} の軌道には、何個の${WS[t][1]}がありますか。`],
        a: { type: 'int', v: orb.length },
        hint: [`Find the rotations in $${S0.tex}$ that fix ${W[t][0]} ${nm(t, xi)}, then divide.`, `$${S0.tex}$ のうち${W[t][1]} ${nm(t, xi)} を動かさない回転を数えて割ります。`],
        sol: [[`The stabilizer of ${W[t][0]} ${nm(t, xi)} in $${S0.tex}$ has ${s} element${s > 1 ? 's' : ''}.`, `$${S0.tex}$ における${W[t][1]} ${nm(t, xi)} の固定部分群は ${s} 個の元をもちます。`], [`So the orbit has $${h}/${s} = ${orb.length}$ ${orb.length > 1 ? WS[t][0] : W[t][0]}: $\\{${orb.map((j) => nm(t, j)).join(',')}\\}$.`, `したがって軌道の${WS[t][1]}の数は $${h}/${s} = ${orb.length}$ で、$\\{${orb.map((j) => nm(t, j)).join(',')}\\}$ です。`]],
        set: { grp: gi, obj: t, x: xi, g: 0 },
      };
      if (form === 1) return {
        q: [`${intro[0]} Into how many orbits does it split the ${OBJS[t].length} ${WS[t][0]} of the die?`, `${intro[1]}この群はサイコロの ${OBJS[t].length} 個の${WS[t][1]}をいくつの軌道に分けますか。`],
        a: { type: 'int', v: sizes.length },
        hint: ['Each orbit has size $|H|/|H_x|$, and the orbits fill the whole set.', '各軌道の大きさは $|H|/|H_x|$ で、軌道を合わせると集合全体になります。'],
        sol: [[`Working through the ${WS[t][0]}, the orbit sizes are $${sizes.join('+')} = ${OBJS[t].length}$.`, `${WS[t][1]}を順に調べると、軌道の大きさは $${sizes.join('+')} = ${OBJS[t].length}$ です。`], [`So there are ${sizes.length} orbits; each size divides $|${S0.tex}| = ${h}$, as orbit-stabilizer requires.`, `したがって軌道は ${sizes.length} 個です。どの大きさも $|${S0.tex}| = ${h}$ を割り切り、軌道・固定部分群定理と合っています。`]],
        set: { grp: gi, obj: t, x: xi, g: 0 },
      };
      return {
        q: [`${intro[0]} Its orbit through ${W[t][0]} ${nm(t, xi)} has ${orb.length} ${orb.length > 1 ? WS[t][0] : W[t][0]}. How many elements of $${S0.tex}$ fix ${W[t][0]} ${nm(t, xi)}?`, `${intro[1]}${W[t][1]} ${nm(t, xi)} を通る軌道には ${orb.length} 個の${WS[t][1]}があります。$${S0.tex}$ の元のうち、${W[t][1]} ${nm(t, xi)} を動かさないものはいくつありますか。`],
        a: { type: 'int', v: s },
        hint: ['$|H_x| = |H|/|Hx|$.', '$|H_x| = |H|/|Hx|$ です。'],
        sol: [[`By orbit-stabilizer, $|H_x| = ${h}/${orb.length} = ${s}$.`, `軌道・固定部分群定理より $|H_x| = ${h}/${orb.length} = ${s}$ です。`], [s > 1 ? `They are the identity and ${s - 1} turn${s > 2 ? 's' : ''} about the axis through ${W[t][0]} ${nm(t, xi)}.` : `Only the identity: no rotation in $${S0.tex}$ has its axis through ${W[t][0]} ${nm(t, xi)}.`, s > 1 ? `恒等変換と、${W[t][1]} ${nm(t, xi)} を通る軸のまわりの ${s - 1} 個の回転です。` : `恒等変換だけです。$${S0.tex}$ には${W[t][1]} ${nm(t, xi)} を通る軸のまわりの回転がありません。`]],
        set: { grp: gi, obj: t, x: xi, g: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const P0 = r.pick(POLY.slice(2).concat([POLY[0]])), G = P0.F * P0.fp;
        return {
          q: [`The rotation group of the ${P0.en} has order $${G}$. A rotation fixing a vertex turns about the axis through it, and ${P0.vp} such rotations exist; a rotation fixing an edge (its midpoint) is the identity or a half turn. How many vertices $V$ and edges $E$ does it have?`, `${P0.ja}の回転群の位数は $${G}$ です。頂点を動かさない回転はその頂点を通る軸のまわりの回転で、${P0.vp} 個あります。辺（の中点）を動かさない回転は恒等変換と半回転です。頂点の数 $V$ と辺の数 $E$ はいくつですか。`],
          a: { type: 'tuple', v: [P0.V, P0.E], labels: ['$V$', '$E$'] },
          hint: ['The rotation group is transitive on vertices and on edges, so each count is $|G|$ divided by a stabilizer order.', '回転群は頂点にも辺にも推移的に作用するので、どちらの数も $|G|$ を固定部分群の位数で割ったものです。'],
          sol: [[`$V = ${G}/${P0.vp} = ${P0.V}$ and $E = ${G}/2 = ${P0.E}$.`, `$V = ${G}/${P0.vp} = ${P0.V}$、$E = ${G}/2 = ${P0.E}$ です。`], [`Check with Euler: $V - E + F = ${P0.V} - ${P0.E} + ${P0.F} = 2$, with $F = ${G}/${P0.fp} = ${P0.F}$ from the faces.`, `オイラーの公式で確かめると、面から $F = ${G}/${P0.fp} = ${P0.F}$ で、$V - E + F = ${P0.V} - ${P0.E} + ${P0.F} = 2$ です。`]],
        };
      }
      if (form === 1) {
        const gi = r.int(0, 5), t = r.int(0, 2), H = SUB[gi].H, xi = r.int(0, OBJS[t].length - 1);
        const orb = orbitOf(H, t, xi), inOrb = r.chance(0.6), choices = OBJS[t].map((_, j) => j).filter((j) => j !== xi && orb.includes(j) === inOrb);
        const yi = choices.length ? r.pick(choices) : xi, s = stabOf(H, t, xi), cnt = orb.includes(yi) ? s : 0;
        return {
          q: [`In $${SUB[gi].tex}$ (${SUBDESC[gi][0]}, order $${H.length}$), how many elements send ${W[t][0]} ${nm(t, xi)} of the die to ${W[t][0]} ${nm(t, yi)}?`, `$${SUB[gi].tex}$（${SUBDESC[gi][1]}の群、位数 $${H.length}$）の元のうち、サイコロの${W[t][1]} ${nm(t, xi)} を${W[t][1]} ${nm(t, yi)} へ送るものはいくつありますか。`],
          a: { type: 'int', v: cnt },
          hint: ['If $g_0x = y$, the elements with $gx = y$ are exactly the coset $g_0H_x$.', '$g_0x = y$ なら、$gx = y$ となる元はちょうど剰余類 $g_0H_x$ です。'],
          sol: cnt ? [[`${W[t][0][0].toUpperCase() + W[t][0].slice(1)} ${nm(t, yi)} is in the orbit $\\{${orb.map((j) => nm(t, j)).join(',')}\\}$, so some $g_0$ sends ${nm(t, xi)} there.`, `${W[t][1]} ${nm(t, yi)} は軌道 $\\{${orb.map((j) => nm(t, j)).join(',')}\\}$ に入っているので、${nm(t, xi)} をそこへ送る $g_0$ があります。`], [`The elements doing so form $g_0H_x$, which has $|H_x| = ${H.length}/${orb.length} = ${s}$ elements: one column of the table.`, `そのような元の全体は $g_0H_x$ で、個数は $|H_x| = ${H.length}/${orb.length} = ${s}$ です。表の 1 列にあたります。`]]
            : [[`The orbit of ${nm(t, xi)} is $\\{${orb.map((j) => nm(t, j)).join(',')}\\}$, which does not contain ${nm(t, yi)}.`, `${nm(t, xi)} の軌道は $\\{${orb.map((j) => nm(t, j)).join(',')}\\}$ で、${nm(t, yi)} を含みません。`], ['So no element of the group sends one to the other: the answer is 0, and the two lie in different orbits.', 'したがって一方を他方へ送る元はなく、答えは 0 です。二つは別々の軌道にあります。']],
          set: { grp: gi, obj: t, x: xi, g: 0 },
        };
      }
      const pairs = [];
      for (let gi = 0; gi < 6; gi++) for (let t = 0; t < 3; t++) {
        const prof = orbitSizes(SUB[gi].H, t).join(',');
        if (SUB.every((S, j) => j === gi || orbitSizes(S.H, t).join(',') !== prof)) pairs.push([gi, t, prof]);
      }
      const [gi, t, prof] = r.pick(pairs), opts = SUB.map((S) => [`$${S.tex}$, order $${S.H.length}$`, `$${S.tex}$（位数 $${S.H.length}$）`]);
      return {
        q: [`Which subgroup of the cube's rotations splits the ${OBJS[t].length} ${WS[t][0]} of the die into orbits of sizes $${prof.split(',').join(', ')}$?`, `立方体の回転群のどの部分群が、サイコロの ${OBJS[t].length} 個の${WS[t][1]}を大きさ $${prof.split(',').join(', ')}$ の軌道に分けますか。`],
        a: { type: 'choice', opts, v: gi, fixed: true },
        hint: ['Every orbit size divides the order of the group, and an orbit of size 1 needs every element to fix that object.', '軌道の大きさはどれも群の位数を割り切ります。大きさ 1 の軌道があるなら、すべての元がその対象を動かしません。'],
        sol: [[`Every orbit size divides $|H|$, so $|H|$ is a multiple of ${Math.max(...prof.split(',').map(Number))}; and $|H| = |Hx|\\cdot|H_x|$ for each orbit.`, `軌道の大きさはどれも $|H|$ を割り切るので、$|H|$ は ${Math.max(...prof.split(',').map(Number))} の倍数です。また各軌道について $|H| = |Hx|\\cdot|H_x|$ です。`], [`Checking the rest, only $${SUB[gi].tex}$ (${SUBDESC[gi][0]}) gives the orbit sizes $${prof.split(',').join(', ')}$ on the ${WS[t][0]}.`, `残りを調べると、${WS[t][1]}の軌道の大きさが $${prof.split(',').join(', ')}$ になるのは $${SUB[gi].tex}$（${SUBDESC[gi][1]}の群）だけです。`]],
        set: { grp: gi, obj: t, x: 0, g: 0 },
      };
    },
  ];

  /* ---------------- ga-burnside ---------------- */
  Q['ga-burnside'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const N = r.int(4, 12), j = r.int(1, N - 1), d = gcd(N, j);
        return {
          q: [`The rotation $r^{${j}}$ moves each bead of a ${N}-bead necklace ${j} places around. Into how many cycles does it split the beads?`, `回転 $r^{${j}}$ は ${N} 個のビーズのネックレスの各ビーズを ${j} 個先へ動かします。ビーズはいくつの巡回に分かれますか。`],
          a: { type: 'int', v: d },
          hint: ['A bead returns to its place after $N/\\gcd(N,j)$ steps.', 'ビーズは $N/\\gcd(N,j)$ 回で元の位置に戻ります。'],
          sol: [[`Each cycle has length $${N}/\\gcd(${N},${j}) = ${N / d}$, the order of $r^{${j}}$.`, `各巡回の長さは $r^{${j}}$ の位数 $${N}/\\gcd(${N},${j}) = ${N / d}$ です。`], [`So there are $\\gcd(${N},${j}) = ${d}$ cycles of ${N / d} beads each.`, `したがって巡回は $\\gcd(${N},${j}) = ${d}$ 個で、それぞれ ${N / d} 個のビーズからなります。`]],
          set: { mode: 0, n: N },
        };
      }
      if (form === 1) {
        const N = r.int(4, 12), j = r.int(1, N - 1), k = r.int(2, 4), d = gcd(N, j);
        return {
          q: [`With ${k} colors, how many colorings of a ${N}-bead necklace are left unchanged by the rotation $r^{${j}}$?`, `${k} 色で ${N} 個のビーズのネックレスを塗るとき、回転 $r^{${j}}$ で変わらない塗り方は何通りですか。`],
          a: { type: 'int', v: k ** d },
          hint: ['A fixed coloring is constant on each cycle of the rotation.', '変わらない塗り方は、回転の各巡回の上で同じ色です。'],
          sol: [[`$r^{${j}}$ has $\\gcd(${N},${j}) = ${d}$ cycles.`, `$r^{${j}}$ の巡回は $\\gcd(${N},${j}) = ${d}$ 個です。`], [`Each cycle takes one of ${k} colors freely, so $|\\mathrm{Fix}(r^{${j}})| = ${k}^{${d}} = ${k ** d}$.`, `各巡回に ${k} 色から自由に 1 色を選べるので、$|\\mathrm{Fix}(r^{${j}})| = ${k}^{${d}} = ${k ** d}$ です。`]],
          set: { mode: 0, n: N, k },
        };
      }
      const N = r.int(3, 12), through = N % 2 ? 1 : r.int(0, 1), c = N % 2 ? (N + 1) / 2 : through ? N / 2 + 1 : N / 2;
      const where = N % 2 ? ['through one bead and the gap opposite it', '1 個のビーズとその向かいのすき間を通る'] : through ? ['through two opposite beads', '向かい合う 2 個のビーズを通る'] : ['through two opposite gaps between beads', 'ビーズの間の向かい合う 2 つのすき間を通る'];
      return {
        q: [`A bracelet of ${N} beads is flipped over about an axis ${where[0]}. Into how many cycles does this reflection split the beads?`, `${N} 個のビーズのブレスレットを、${where[1]}軸のまわりに裏返します。この鏡映でビーズはいくつの巡回に分かれますか。`],
        a: { type: 'int', v: c },
        hint: ['Beads on the axis stay put; the others swap in pairs.', '軸の上のビーズは動かず、ほかのビーズは 2 個ずつ入れ替わります。'],
        sol: [[`${N % 2 ? 1 : through ? 2 : 0} bead${(N % 2 ? 1 : through ? 2 : 0) === 1 ? ' lies' : 's lie'} on the axis, and the other ${N - (N % 2 ? 1 : through ? 2 : 0)} pair off.`, `軸の上のビーズは ${N % 2 ? 1 : through ? 2 : 0} 個で、残りの ${N - (N % 2 ? 1 : through ? 2 : 0)} 個は 2 個ずつ組になります。`], [`That makes $${N % 2 ? 1 : through ? 2 : 0} + ${(N - (N % 2 ? 1 : through ? 2 : 0)) / 2} = ${c}$ cycles, so the reflection fixes $k^{${c}}$ colorings.`, `巡回は $${N % 2 ? 1 : through ? 2 : 0} + ${(N - (N % 2 ? 1 : through ? 2 : 0)) / 2} = ${c}$ 個で、この鏡映が固定する塗り方は $k^{${c}}$ 通りです。`]],
        set: { mode: 1, n: N },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const N = r.int(3, 10), k = r.int(2, 4), v = necklaces(N, k);
        return {
          q: [`How many different necklaces of ${N} beads can be made with ${k} colors, if two necklaces are the same when one is a rotation of the other?`, `${k} 色のビーズ ${N} 個でネックレスを作ります。回転して重なるものを同じとみなすと、何通りできますか。`],
          a: { type: 'int', v },
          hint: ['Average $k^{\\gcd(N,j)}$ over the $N$ rotations.', '$N$ 個の回転について $k^{\\gcd(N,j)}$ を平均します。'],
          sol: [[`The rotations $r^0,\\dots,r^{${N - 1}}$ fix $${gcdTerms(N, k)}$ colorings.`, `回転 $r^0,\\dots,r^{${N - 1}}$ が固定する塗り方は $${gcdTerms(N, k)}$ 通りです。`], [`The sum is $${v * N}$; divided by $${N}$ that gives $${v}$ necklaces.`, `合計は $${v * N}$ で、$${N}$ で割ると $${v}$ 通りです。`]],
          set: { mode: 0, n: N, k },
        };
      }
      if (form === 1) {
        const N = r.int(3, 10), k = r.int(2, 3), v = bracelets(N, k), rs = reflSum(N, k);
        return {
          q: [`How many different bracelets of ${N} beads can be made with ${k} colors, if rotations and flips count as the same?`, `${k} 色のビーズ ${N} 個でブレスレットを作ります。回転と裏返しで重なるものを同じとみなすと、何通りできますか。`],
          a: { type: 'int', v },
          hint: ['The group is $D_N$ with $2N$ elements: add the reflections to the rotation sum.', '群は $2N$ 個の元をもつ $D_N$ です。回転の和に鏡映の分を加えます。'],
          sol: [[`The rotations contribute $${gcdTerms(N, k)} = ${necklaces(N, k) * N}$.`, `回転の寄与は $${gcdTerms(N, k)} = ${necklaces(N, k) * N}$ です。`], [N % 2 ? `Each of the ${N} reflections has $${(N + 1) / 2}$ cycles: $${N}\\cdot${k}^{${(N + 1) / 2}} = ${rs}$.` : `Half the ${N} reflections have $${N / 2 + 1}$ cycles and half have $${N / 2}$: $${N / 2}(${k}^{${N / 2 + 1}} + ${k}^{${N / 2}}) = ${rs}$.`, N % 2 ? `${N} 個の鏡映はどれも $${(N + 1) / 2}$ 個の巡回をもつので $${N}\\cdot${k}^{${(N + 1) / 2}} = ${rs}$ です。` : `${N} 個の鏡映の半分は $${N / 2 + 1}$ 個、残りの半分は $${N / 2}$ 個の巡回をもつので $${N / 2}(${k}^{${N / 2 + 1}} + ${k}^{${N / 2}}) = ${rs}$ です。`], [`Total $${necklaces(N, k) * N + rs}$, divided by $${2 * N}$: $${v}$ bracelets.`, `合計 $${necklaces(N, k) * N + rs}$ を $${2 * N}$ で割って $${v}$ 通りです。`]],
          set: { mode: 1, n: N, k },
        };
      }
      const k = r.int(2, 6), v = die(k);
      return {
        q: [`Each face of a cube is painted one of ${k} colors (colors may repeat). How many different cubes are there, if two cubes that can be turned to look alike are the same?`, `立方体の各面を ${k} 色のどれかで塗ります（同じ色を何度使ってもかまいません）。回して同じに見えるものを同じとみなすと、何通りの立方体がありますか。`],
        a: { type: 'int', v },
        hint: ['Sort the 24 rotations by kind: how many cycles does each kind make on the faces?', '24 個の回転を種類で分け、それぞれが面にいくつの巡回を作るか数えます。'],
        sol: [['Identity: 6 cycles. Six quarter turns: 3 cycles. Three half turns about face axes: 4. Eight vertex turns: 2. Six edge half turns: 3.', '恒等変換は 6 巡回、4 分の 1 回転 6 個は 3 巡回、面を通る軸の半回転 3 個は 4 巡回、頂点を通る軸の回転 8 個は 2 巡回、辺を通る軸の半回転 6 個は 3 巡回です。'], [`So the sum is $${k}^6 + 3\\cdot${k}^4 + 12\\cdot${k}^3 + 8\\cdot${k}^2 = ${v * 24}$.`, `したがって合計は $${k}^6 + 3\\cdot${k}^4 + 12\\cdot${k}^3 + 8\\cdot${k}^2 = ${v * 24}$ です。`], [`Divided by 24: $${v}$ different cubes.`, `24 で割って $${v}$ 通りです。`]],
        ...(k <= 4 ? { set: { mode: 2, k } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['Write the number of ways to color the faces of a cube with $k$ colors, up to rotation, as a function of $k$.', '立方体の面を $k$ 色で塗る方法の数を、回転で同一視して、$k$ の関数として書いてください。'],
        a: { type: 'expr', v: '(k^6+3*k^4+12*k^3+8*k^2)/24', vars: ['k'], dom: { k: [1, 5] }, lhs: ['$N(k) =$', '$N(k) =$'] },
        hint: ['Each rotation fixes $k^{c}$ colorings, where $c$ is its number of cycles on the faces.', '各回転は $k^{c}$ 通りの塗り方を固定します。$c$ は面の上の巡回の数です。'],
        sol: [['The cycle counts are 6 (identity), 3 (six quarter turns), 4 (three face half turns), 2 (eight vertex turns), 3 (six edge half turns).', '巡回の数は、恒等変換 6、4 分の 1 回転 6 個が 3、面の半回転 3 個が 4、頂点の回転 8 個が 2、辺の半回転 6 個が 3 です。'], ['Burnside gives $N(k) = \\frac{1}{24}(k^6 + 3k^4 + 12k^3 + 8k^2)$.', 'バーンサイドの補題から $N(k) = \\frac{1}{24}(k^6 + 3k^4 + 12k^3 + 8k^2)$ です。'], ['At $k = 2$ this is 10, and it is an integer for every $k$, as a count must be.', '$k = 2$ では 10 で、数え上げの結果なのでどの $k$ でも整数になります。']],
        set: { mode: 2, k: 2 },
      };
      if (form === 1) {
        const p = r.pick([3, 5, 7, 11]);
        return {
          q: [`Write the number of necklaces of $${p}$ beads in $k$ colors, up to rotation, as a function of $k$.`, `$k$ 色のビーズ $${p}$ 個のネックレスの数を、回転で同一視して、$k$ の関数として書いてください。`],
          a: { type: 'expr', v: `(k^${p}+${p - 1}*k)/${p}`, vars: ['k'], dom: { k: [1, 4] }, lhs: ['$N(k) =$', '$N(k) =$'] },
          hint: [`$${p}$ is prime: what is $\\gcd(${p}, j)$ for $0 < j < ${p}$?`, `$${p}$ は素数です。$0 < j < ${p}$ のとき $\\gcd(${p}, j)$ はいくらですか。`],
          sol: [[`The identity fixes $k^{${p}}$ colorings; every other rotation has $\\gcd(${p}, j) = 1$ cycle and fixes only the $k$ one-color necklaces.`, `恒等変換は $k^{${p}}$ 通りを固定します。ほかの回転は $\\gcd(${p}, j) = 1$ 個の巡回しかもたず、1 色だけの $k$ 通りしか固定しません。`], [`So $N(k) = \\frac{1}{${p}}(k^{${p}} + ${p - 1}k)$.`, `したがって $N(k) = \\frac{1}{${p}}(k^{${p}} + ${p - 1}k)$ です。`], [`That this is an integer is Fermat's little theorem: $${p} \\mid k^{${p}} - k$.`, `これが整数であることはフェルマーの小定理 $${p} \\mid k^{${p}} - k$ にほかなりません。`]],
          set: { mode: 0, n: p, k: 2 },
        };
      }
      const N = r.int(4, 7), k0 = r.int(3, 5), M = necklaces(N, k0 - 1) + 1 + r.int(0, Math.max(0, necklaces(N, k0) - necklaces(N, k0 - 1) - 1));
      let k = 1; while (necklaces(N, k) < M) k++;
      return {
        q: [`What is the least number of colors $k$ that gives at least $${M}$ different necklaces of ${N} beads, up to rotation?`, `回転で同一視したとき、${N} 個のビーズのネックレスが $${M}$ 通り以上できるような色の数 $k$ の最小値はいくつですか。`],
        a: { type: 'int', v: k },
        hint: ['The count increases with $k$: evaluate it at successive $k$.', '数は $k$ とともに増えるので、$k$ を順に代入します。'],
        sol: [[`With ${k - 1} colors there are $${necklaces(N, k - 1)}$ necklaces, fewer than $${M}$.`, `${k - 1} 色では $${necklaces(N, k - 1)}$ 通りで、$${M}$ より少なくなります。`], [`With ${k} colors there are $\\frac{1}{${N}}(${gcdTerms(N, k)}) = ${necklaces(N, k)}$, enough, so $k = ${k}$.`, `${k} 色では $\\frac{1}{${N}}(${gcdTerms(N, k)}) = ${necklaces(N, k)}$ 通りで足りるので、$k = ${k}$ です。`]],
        ...(k <= 4 ? { set: { mode: 0, n: N, k } } : {}),
      };
    },
  ];

  /* ---------------- ga-sylow ---------------- */
  const SETP = { 12: { grp: 4, p: 1, g: 0 }, 21: { grp: 9, p: 0, g: 0 }, 24: { grp: 10, p: 1, g: 0 }, 20: { grp: 8, p: 1, g: 0 }, 10: { grp: 3, p: 0, g: 0 }, 6: { grp: 0, p: 0, g: 0 } };
  const ORDERS = [12, 18, 20, 24, 28, 30, 36, 40, 42, 45, 48, 56, 60, 63, 72, 84, 100, 105, 120, 200];
  const pw = (p, a) => (a === 1 ? `${p}` : `${p}^{${a}}`);
  const facTex = (N) => primeFactors(N).map((p) => pw(p, split(N, p).a)).join('\\cdot ');
  Q['ga-sylow'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const N = r.pick(ORDERS), p = r.pick(primeFactors(N)), { a, m } = split(N, p);
        return {
          q: [`A group has order $${N}$. What is the order of its Sylow $${p}$-subgroups?`, `位数 $${N}$ の群があります。そのシロー $${p}$ 部分群の位数はいくつですか。`],
          a: { type: 'int', v: p ** a },
          hint: ['A Sylow $p$-subgroup has order the largest power of $p$ dividing $|G|$.', 'シロー $p$ 部分群の位数は、$|G|$ を割り切る $p$ の最大のべきです。'],
          sol: [[`$${N} = ${facTex(N)}$, so the largest power of $${p}$ dividing it is $${pw(p, a)}$.`, `$${N} = ${facTex(N)}$ なので、これを割り切る $${p}$ の最大のべきは $${pw(p, a)}$ です。`], [`A Sylow $${p}$-subgroup has order $${p ** a}$ and index $${m}$, prime to $${p}$.`, `シロー $${p}$ 部分群の位数は $${p ** a}$ で、指数 $${m}$ は $${p}$ と互いに素です。`]],
        };
      }
      if (form === 1) {
        const N = r.pick(ORDERS), s = r.pick(divisors(N).filter((d) => d > 1 && d < N));
        return {
          q: [`In a group of order $${N}$, the conjugacy class of $x$ has $${s}$ elements. What is the order of the centralizer $C_G(x)$?`, `位数 $${N}$ の群で、$x$ の共役類は $${s}$ 個の元からなります。中心化群 $C_G(x)$ の位数はいくつですか。`],
          a: { type: 'int', v: N / s },
          hint: ['Conjugation is an action; the class is an orbit and the centralizer is its stabilizer.', '共役は作用で、共役類は軌道、中心化群はその固定部分群です。'],
          sol: [[`By orbit-stabilizer for the conjugation action, $|\\mathrm{cl}(x)|\\cdot|C_G(x)| = |G|$.`, `共役による作用の軌道・固定部分群定理から、$|\\mathrm{cl}(x)|\\cdot|C_G(x)| = |G|$ です。`], [`So $|C_G(x)| = ${N}/${s} = ${N / s}$, and every class size divides $|G|$.`, `したがって $|C_G(x)| = ${N}/${s} = ${N / s}$ で、どの共役類の大きさも $|G|$ を割り切ります。`]],
        };
      }
      const N = r.pick(ORDERS), ps = primeFactors(N).filter((q) => split(N, q).m > 1), p = ps.length ? r.pick(ps) : primeFactors(N)[0], { m } = split(N, p);
      const ad = admissible(N, p), yes = r.chance(0.5) && ad.length > 0;
      const bad = [];
      for (let c = 2; c <= 3 * m + 1; c++) if (!ad.includes(c) && (c % p === 1 || m % c === 0)) bad.push(c);
      const c = yes || !bad.length ? r.pick(ad) : r.pick(bad), isOk = ad.includes(c);
      return {
        q: [`Could a group of order $${N}$ have exactly $${c}$ Sylow $${p}$-subgroups?`, `位数 $${N}$ の群が、ちょうど $${c}$ 個のシロー $${p}$ 部分群をもつことはありえますか。`],
        a: { type: 'choice', opts: [['Yes, Sylow III allows it', 'はい、シローの第 3 定理に反しません'], ['No', 'いいえ']], v: isOk ? 0 : 1, fixed: true },
        hint: [`$n_${p}$ must divide $${m}$ and be $\\equiv 1 \\pmod{${p}}$.`, `$n_${p}$ は $${m}$ を割り切り、$${p}$ を法として 1 と合同でなければなりません。`],
        sol: [[`$${N} = ${facTex(N)}$, so $n_${p}$ divides $${m}$ and $n_${p} \\equiv 1 \\pmod{${p}}$.`, `$${N} = ${facTex(N)}$ なので、$n_${p}$ は $${m}$ を割り切り、$n_${p} \\equiv 1 \\pmod{${p}}$ です。`], [isOk ? `$${c}$ divides $${m}$ and leaves remainder 1 on division by $${p}$, so it passes both tests.` : `$${c}$ ${m % c === 0 ? `divides $${m}$ but leaves remainder $${c % p}$ on division by $${p}$` : `does not divide $${m}$`}, so it is impossible.`, isOk ? `$${c}$ は $${m}$ を割り切り、$${p}$ で割った余りは 1 なので、両方の条件を満たします。` : `$${c}$ は${m % c === 0 ? `$${m}$ を割り切りますが、$${p}$ で割った余りが $${c % p}$ です` : `$${m}$ を割り切りません`}。したがってありえません。`], [`The admissible values are $${ad.join(', ')}$.`, `許される値は $${ad.join(', ')}$ です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const N = r.pick(ORDERS), p = r.pick(primeFactors(N)), { m } = split(N, p), ad = admissible(N, p);
        return {
          q: [`For a group of order $${N}$, how many values of $n_${p}$, the number of Sylow $${p}$-subgroups, do the Sylow theorems allow?`, `位数 $${N}$ の群について、シロー $${p}$ 部分群の個数 $n_${p}$ としてシローの定理が許す値はいくつありますか。`],
          a: { type: 'int', v: ad.length },
          hint: [`List the divisors of $${m}$ and keep those that are $1$ more than a multiple of $${p}$.`, `$${m}$ の約数を並べ、$${p}$ の倍数より 1 大きいものを残します。`],
          sol: [[`$${N} = ${facTex(N)}$, so $n_${p} \\mid ${m}$. The divisors of $${m}$ are $${divisors(m).join(', ')}$.`, `$${N} = ${facTex(N)}$ なので $n_${p} \\mid ${m}$ です。$${m}$ の約数は $${divisors(m).join(', ')}$ です。`], [`Those $\\equiv 1 \\pmod{${p}}$ are $${ad.join(', ')}$: ${ad.length} value${ad.length > 1 ? 's' : ''}.${ad.length === 1 ? ` So the Sylow $${p}$-subgroup is normal in every group of order $${N}$.` : ''}`, `そのうち $${p}$ を法として 1 と合同なのは $${ad.join(', ')}$ で、${ad.length} 個です。${ad.length === 1 ? `したがって位数 $${N}$ のどの群でもシロー $${p}$ 部分群は正規です。` : ''}`]],
        };
      }
      if (form === 1) {
        const G0 = r.pick(LABG), primes = primeFactors(closure(G0.gens).length), pi = r.int(0, primes.length - 1), p = primes[pi], S = sylowCount(G0.gens, p);
        const { m } = split(S.N, p);
        return {
          q: [`Let $G = ${G0.tex}$, ${G0.d[0]}, of order $${S.N}$. How many Sylow $${p}$-subgroups does it have?`, `$G = ${G0.tex}$（${G0.d[1]}、位数 $${S.N}$）とします。シロー $${p}$ 部分群はいくつありますか。`],
          a: { type: 'int', v: S.np },
          hint: [`The candidates are the divisors of $${m}$ that are $\\equiv 1 \\pmod ${p}$; then find which one actually occurs, for instance by counting elements of order $${p}$.`, `候補は $${m}$ の約数のうち $${p}$ を法として 1 と合同なものです。実際にどれになるかは、たとえば位数 $${p}$ の元を数えて決めます。`],
          sol: [[`Sylow III allows $n_${p} \\in \\{${admissible(S.N, p).join(', ')}\\}$, and each Sylow $${p}$-subgroup has order $${S.size}$.`, `シローの第 3 定理より $n_${p} \\in \\{${admissible(S.N, p).join(', ')}\\}$ で、シロー $${p}$ 部分群の位数は $${S.size}$ です。`], [`In $${G0.tex}$ the subgroups of order $${S.size}$ are found to be ${S.np === 1 ? 'a single normal subgroup' : `$${S.np}$ conjugate subgroups`}, so $n_${p} = ${S.np}$ and the normalizer of each has order $${S.N}/${S.np} = ${S.N / S.np}$.`, `$${G0.tex}$ で位数 $${S.size}$ の部分群を調べると${S.np === 1 ? 'ただ一つの正規部分群' : `互いに共役な $${S.np}$ 個の部分群`}なので、$n_${p} = ${S.np}$ で、それぞれの正規化群の位数は $${S.N}/${S.np} = ${S.N / S.np}$ です。`]],
          set: { grp: G0.gi, p: pi, g: 0 },
        };
      }
      const N = r.pick([3, 4, 5, 6, 7, 8, 9, 10, 12]), odd = N % 2 === 1, cl = odd ? (N + 3) / 2 : N / 2 + 3, grp = { 4: 1, 5: 3, 6: 5, 8: 7 }[N];
      return {
        q: [`How many conjugacy classes does the dihedral group $D_{${N}}$ (the ${2 * N} symmetries of a regular ${N}-gon) have?`, `二面体群 $D_{${N}}$（正 ${N} 角形の ${2 * N} 個の対称性）の共役類はいくつありますか。`],
        a: { type: 'int', v: cl },
        hint: ['Conjugating a rotation by a reflection inverts it; reflections are conjugate when their axes are related by a rotation.', '回転を鏡映で共役すると逆回転になります。鏡映は、軸が回転で移り合うとき共役です。'],
        sol: odd ? [[`Rotations: $\\{e\\}$ and the $${(N - 1) / 2}$ pairs $\\{r^j, r^{-j}\\}$.`, `回転は $\\{e\\}$ と $${(N - 1) / 2}$ 組の $\\{r^j, r^{-j}\\}$ です。`], [`All $${N}$ reflections form one class, since $${N}$ is odd. Class equation $${2 * N} = 1 + ${Array((N - 1) / 2).fill(2).join(' + ')} + ${N}$: ${cl} classes.`, `$${N}$ が奇数なので、$${N}$ 個の鏡映はすべて一つの類です。類等式は $${2 * N} = 1 + ${Array((N - 1) / 2).fill(2).join(' + ')} + ${N}$ で、${cl} 個です。`]]
          : [[`Rotations: $\\{e\\}$, $\\{r^{${N / 2}}\\}$ (both central) and $${N / 2 - 1}$ pairs $\\{r^j, r^{-j}\\}$.`, `回転は $\\{e\\}$、$\\{r^{${N / 2}}\\}$（どちらも中心の元）と $${N / 2 - 1}$ 組の $\\{r^j, r^{-j}\\}$ です。`], [`The reflections split into two classes of $${N / 2}$ (axes through vertices, axes through edge midpoints). Class equation $${2 * N} = 1 + 1 + ${Array(N / 2 - 1).fill(2).join(' + ')}${N / 2 - 1 ? ' + ' : ''}${N / 2} + ${N / 2}$: ${cl} classes.`, `鏡映は $${N / 2}$ 個ずつの二つの類（頂点を通る軸と辺の中点を通る軸）に分かれます。類等式は $${2 * N} = 1 + 1 + ${Array(N / 2 - 1).fill(2).join(' + ')}${N / 2 - 1 ? ' + ' : ''}${N / 2} + ${N / 2}$ で、${cl} 個です。`]],
        ...(grp !== undefined ? { set: { grp, p: 0, g: 0 } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const cands = [];
        for (let N = 12; N <= 200; N++) {
          const ps = primeFactors(N); if (ps.length < 2) continue;
          const forced = ps.filter((p) => admissible(N, p).length === 1);
          if (forced.length === 1) cands.push([N, forced[0]]);
        }
        const [N, p] = r.pick(cands), others = primeFactors(N).filter((q) => q !== p);
        return {
          q: [`Exactly one prime $p$ dividing $${N}$ has its Sylow $p$-subgroup forced to be normal in every group of order $${N}$ by Sylow's third theorem alone. Which prime?`, `$${N}$ を割り切る素数 $p$ のうち、シローの第 3 定理だけから、位数 $${N}$ のどの群でもシロー $p$ 部分群が正規になるものがちょうど一つあります。どの素数ですか。`],
          a: { type: 'int', v: p },
          hint: ['For each prime, list the divisors of the index that are $\\equiv 1$ mod $p$; normal means $n_p = 1$ is the only option.', '各素数について、指数の約数のうち $p$ を法として 1 と合同なものを並べます。正規とは $n_p = 1$ しかないことです。'],
          sol: [[`$${N} = ${facTex(N)}$. For $p = ${p}$ the index is $${split(N, p).m}$ and the only admissible value is $n_${p} = 1$.`, `$${N} = ${facTex(N)}$ です。$p = ${p}$ では指数は $${split(N, p).m}$ で、許される値は $n_${p} = 1$ だけです。`], [others.map((q) => `For $${q}$: $n_${q} \\in \\{${admissible(N, q).join(', ')}\\}$.`).join(' ') + ` So only $p = ${p}$ is forced, and no group of order $${N}$ is simple.`, others.map((q) => `$${q}$ では $n_${q} \\in \\{${admissible(N, q).join(', ')}\\}$ です。`).join('') + `したがって強制されるのは $p = ${p}$ だけで、位数 $${N}$ の単純群は存在しません。`]],
        };
      }
      if (form === 1) {
        const C = r.pick([[12, 3, 4, 'A_4'], [21, 3, 7, 'C_7\\rtimes C_3'], [24, 3, 4, 'S_4'], [20, 5, 1, 'F_{20}'], [10, 2, 5, 'D_5'], [60, 5, 6, 'A_5'], [60, 3, 10, 'A_5'], [56, 7, 8, null], [6, 2, 3, 'S_3'], [168, 7, 8, '\\mathrm{GL}(3,2)']]);
        const [N, p, np, name] = C, v = np * (p - 1);
        return {
          q: [`${name ? `The group $${name}$` : 'A group'} of order $${N}$ has $${np}$ Sylow $${p}$-subgroup${np > 1 ? 's' : ''}. How many of its elements have order $${p}$?`, `位数 $${N}$ の${name ? `群 $${name}$` : '群'}はシロー $${p}$ 部分群を $${np}$ 個もちます。位数 $${p}$ の元はいくつありますか。`],
          a: { type: 'int', v },
          hint: [`$${p}^2$ does not divide $${N}$, so each Sylow $${p}$-subgroup is cyclic of order $${p}$; two of them meet only in $e$.`, `$${p}^2$ は $${N}$ を割り切らないので、シロー $${p}$ 部分群はどれも位数 $${p}$ の巡回群で、二つは $e$ でしか交わりません。`],
          sol: [[`Each Sylow $${p}$-subgroup has $${p - 1}$ elements of order $${p}$, and every element of order $${p}$ generates one of them.`, `各シロー $${p}$ 部分群は位数 $${p}$ の元を $${p - 1}$ 個もち、位数 $${p}$ の元はどれもそのどれか一つを生成します。`], [`So there are $${np}\\times${p - 1} = ${v}$ elements of order $${p}$${np > 1 ? `, leaving $${N - v}$ for everything else` : ''}.`, `したがって位数 $${p}$ の元は $${np}\\times${p - 1} = ${v}$ 個です${np > 1 ? `。残りの元は $${N - v}$ 個です` : ''}。`]],
          ...(SETP[N] ? { set: SETP[N] } : {}),
        };
      }
      return {
        q: ['A non-abelian group of order $p^3$ has center of order $p$, and every element outside the center has a centralizer of order $p^2$. Write its number of conjugacy classes as a function of $p$.', '位数 $p^3$ の非可換群の中心の位数は $p$ で、中心の外の元の中心化群の位数はどれも $p^2$ です。共役類の数を $p$ の関数として書いてください。'],
        a: { type: 'expr', v: 'p^2+p-1', vars: ['p'], dom: { p: [2, 7] }, lhs: ['$k(G) =$', '$k(G) =$'] },
        hint: ['A class outside the center has $|G|/|C_G(x)| = p$ elements.', '中心の外の共役類は $|G|/|C_G(x)| = p$ 個の元からなります。'],
        sol: [['The center gives $p$ classes of size 1.', '中心から大きさ 1 の類が $p$ 個できます。'], ['The other $p^3 - p$ elements fall into classes of size $p^3/p^2 = p$, so there are $(p^3 - p)/p = p^2 - 1$ of them.', '残りの $p^3 - p$ 個の元は大きさ $p^3/p^2 = p$ の類に分かれるので、その数は $(p^3 - p)/p = p^2 - 1$ です。'], ['In all $k(G) = p^2 + p - 1$: for $p = 2$ that is 5, the class count of $D_4$ and of $Q_8$.', '合計 $k(G) = p^2 + p - 1$ です。$p = 2$ では 5 で、$D_4$ と $Q_8$ の共役類の数と一致します。']],
        set: { grp: 2, p: 0, g: 0 },
      };
    },
  ];
})();
