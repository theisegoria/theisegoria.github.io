'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const PI = Math.PI;
  const YES = ['Yes', 'はい'], NO = ['No', 'いいえ'];

  /* ---------------- shared: polygon words ---------------- */
  const wTeX = (w) => w.map(([l, e]) => (e > 0 ? l : `${l}^{-1}`)).join('');
  // corner classes, chi and orientability of a closed polygon word (every letter twice)
  function info(w) {
    const m = w.length, par = Array.from({ length: m }, (_, i) => i);
    const find = (i) => (par[i] === i ? i : (par[i] = find(par[i])));
    const ends = (i) => (w[i][1] > 0 ? [i, (i + 1) % m] : [(i + 1) % m, i]);
    const occ = {}; w.forEach(([l], i) => (occ[l] = occ[l] || []).push(i));
    let orientable = true;
    for (const l of Object.keys(occ)) {
      const [i, j] = occ[l], [s1, e1] = ends(i), [s2, e2] = ends(j);
      par[find(s1)] = find(s2); par[find(e1)] = find(e2);
      if (w[i][1] === w[j][1]) orientable = false;
    }
    const roots = Array.from({ length: m }, (_, i) => find(i)), cls = [...new Set(roots)];
    const V = cls.length, E = Object.keys(occ).length;
    return { V, E, chi: V - E + 1, orientable, classes: cls.map((c) => roots.map((r, i) => (r === c ? i : -1)).filter((i) => i >= 0)) };
  }
  // a random closed word on k letters, shuffled with the seeded source
  const randWord = (r, k) => { const arr = []; for (const l of 'abcde'.slice(0, k)) arr.push([l, r.sign()], [l, r.sign()]); return r.shuffle(arr); };
  // the name of the closed surface with these invariants: [en TeX, ja TeX]
  function sname(chi, o) {
    if (o) { const g = (2 - chi) / 2; return g === 0 ? ['the sphere $S^2$', '球面 $S^2$'] : g === 1 ? ['the torus $T^2$', 'トーラス $T^2$'] : [`the genus-${g} surface $\\Sigma_{${g}}$`, `種数 ${g} の曲面 $\\Sigma_{${g}}$`]; }
    const k = 2 - chi; return k === 1 ? ['the projective plane $\\mathbb{RP}^2$', '射影平面 $\\mathbb{RP}^2$'] : k === 2 ? ['the Klein bottle $N_2$', 'クラインの壺 $N_2$'] : [`$N_{${k}}$, the sum of ${k} projective planes`, `$N_{${k}}$（射影平面 ${k} 個の連結和）`];
  }
  const nf = (chi, o) => { if (o) { const g = (2 - chi) / 2; if (!g) return 'aa^{-1}'; let s = ''; for (let i = 0; i < g; i++) { const a = 'abcdefgh'[2 * i], b = 'abcdefgh'[2 * i + 1]; s += `${a}${b}${a}^{-1}${b}^{-1}`; } return s; } let s = ''; for (let i = 0; i < 2 - chi; i++) s += 'abcdefgh'[i].repeat(2); return s; };
  const PRESETS = ["aba'b'cc", "abca'b'c'", "abab'", "abcda'b'c'd'", 'abcabc', "abcda'bc'd"];
  const parse = (s) => { const w = []; for (let i = 0; i < s.length; i++) { if (s[i + 1] === "'") { w.push([s[i], -1]); i++; } else w.push([s[i], 1]); } return w; };
  // a word to ask about: sometimes one of the lab's presets (so the figure can show it), otherwise random
  function pickWord(r, kmin, kmax) {
    if (r.chance(0.35)) { const i = r.int(0, PRESETS.length - 1), w = parse(PRESETS[i]); if (w.length / 2 >= kmin && w.length / 2 <= kmax) return { w, set: { w: i, k: 0 } }; }
    return { w: randWord(r, r.int(kmin, kmax)), set: null };
  }
  const classText = (I) => I.classes.map((c) => `\\{${c.join(',')}\\}`).join(',\\ ');
  const withSet = (o, set) => (set ? { ...o, set } : o);

  Q['sf-word'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const { w, set } = pickWord(r, 2, 3), I = info(w), same = Object.entries(w.reduce((a, [l, e]) => ((a[l] = (a[l] || []).concat(e)), a), {})).find(([, es]) => es[0] === es[1]);
        return withSet({
          q: [`Is the surface with edge word $${wTeX(w)}$ orientable?`, `辺の語が $${wTeX(w)}$ の曲面は向き付け可能ですか。`],
          a: { type: 'choice', opts: [YES, NO], v: I.orientable ? 0 : 1, fixed: true },
          hint: ['Look for a letter that appears twice with the same exponent.', '同じ指数で 2 回現れる文字を探します。'],
          sol: [same ? [`The letter $${same[0]}$ appears twice with exponent $${same[1][0] > 0 ? '+1' : '-1'}$, so gluing those edges turns the paper over: a Möbius band sits inside.`, `文字 $${same[0]}$ が指数 $${same[1][0] > 0 ? '+1' : '-1'}$ で 2 回現れるので、その辺を貼ると紙が裏返ります。中にメビウスの帯があります。`]
            : ['Every letter appears once as $x$ and once as $x^{-1}$, so each gluing matches the two sides of the paper consistently.', 'どの文字も $x$ と $x^{-1}$ で 1 回ずつ現れるので、どの貼り合わせも紙の表裏をそろえてつなぎます。'],
            [I.orientable ? 'So the surface is orientable.' : 'So the surface is not orientable.', I.orientable ? 'したがって向き付け可能です。' : 'したがって向き付け不可能です。']],
        }, set);
      }
      if (form === 1) {
        const k = r.int(2, 6), V = r.int(1, k), chi = V - k + 1;
        return {
          q: [`A polygon with $${2 * k}$ edges is glued in $${k}$ pairs, and its corners fall into $V=${V}$ classes. What is the Euler characteristic of the closed surface?`, `辺が $${2 * k}$ 本の多角形を $${k}$ 組に貼り合わせると、角は $V=${V}$ 個の類に分かれました。できる閉曲面のオイラー標数はいくつですか。`],
          a: { type: 'int', v: chi },
          hint: ['One face, one edge per glued pair, one vertex per corner class.', '面は 1 枚、辺は貼り合わせる組ごとに 1 本、頂点は角の類ごとに 1 個です。'],
          sol: [[`$V=${V}$, $E=${k}$, $F=1$.`, `$V=${V}$、$E=${k}$、$F=1$ です。`], [`$\\chi=${V}-${k}+1=${chi}$. It does not depend on how the polygon is later cut and pasted.`, `$\\chi=${V}-${k}+1=${chi}$ です。あとで多角形をどう切り貼りしても変わりません。`]],
        };
      }
      const o = r.chance(0.5), m = r.int(1, 4), chi = o ? 2 - 2 * m : 2 - m, word = nf(chi, o);
      return {
        q: [`The normal-form word $${word}$ is read around a polygon. What is the Euler characteristic of the surface?`, `標準形の語 $${word}$ を多角形のまわりに読みます。この曲面のオイラー標数はいくつですか。`],
        a: { type: 'int', v: chi },
        hint: ['In a normal form every corner is glued to one point.', '標準形ではすべての角が 1 点に貼られます。'],
        sol: [[`All corners become one vertex, so $V=1$; there are $E=${word.replace(/\^\{-1\}/g, '').length / 2}$ letters and $F=1$.`, `すべての角が 1 つの頂点になるので $V=1$、文字は $E=${word.replace(/\^\{-1\}/g, '').length / 2}$ 個、$F=1$ です。`],
          [`$\\chi=1-${word.replace(/\^\{-1\}/g, '').length / 2}+1=${chi}$: this is ${sname(chi, o)[0]}.`, `$\\chi=1-${word.replace(/\^\{-1\}/g, '').length / 2}+1=${chi}$ で、${sname(chi, o)[1]}です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2), { w, set } = pickWord(r, 2, 4), I = info(w);
      if (form === 0) {
        return withSet({
          q: [`Into how many points are the corners of the polygon $${wTeX(w)}$ glued? Number the corners $0,1,\\dots,${w.length - 1}$, corner $i$ being where edge $i$ starts.`, `多角形 $${wTeX(w)}$ の角は、いくつの点に貼り合わされますか。角に $0,1,\\dots,${w.length - 1}$ と番号をつけ、角 $i$ は辺 $i$ の始まりとします。`],
          a: { type: 'int', v: I.V },
          hint: ['Each glued pair identifies the start of one copy with the start of the other (in the arrow direction), and likewise the ends.', '貼り合わせる各組は、矢印の向きで一方の始点を他方の始点と、終点を終点と同一視します。'],
          sol: [['Follow the identifications pair by pair, joining classes as you go.', '組ごとに同一視をたどり、類をつなげていきます。'], [`The classes are $${classText(I)}$, so $V=${I.V}$.`, `類は $${classText(I)}$ なので $V=${I.V}$ です。`],
            [`With $E=${I.E}$ and $F=1$ this gives $\\chi=${I.chi}$.`, `$E=${I.E}$、$F=1$ と合わせて $\\chi=${I.chi}$ です。`]],
        }, set);
      }
      if (form === 1) {
        return withSet({
          q: [`What is the Euler characteristic of the surface with edge word $${wTeX(w)}$?`, `辺の語が $${wTeX(w)}$ の曲面のオイラー標数はいくつですか。`],
          a: { type: 'int', v: I.chi },
          hint: ['Count the corner classes $V$, the letters $E$, and use $F=1$.', '角の類 $V$ と文字の数 $E$ を数え、$F=1$ を使います。'],
          sol: [[`The corner classes are $${classText(I)}$: $V=${I.V}$.`, `角の類は $${classText(I)}$ で、$V=${I.V}$ です。`], [`$\\chi=V-E+F=${I.V}-${I.E}+1=${I.chi}$.`, `$\\chi=V-E+F=${I.V}-${I.E}+1=${I.chi}$ です。`]],
        }, set);
      }
      const names = [[2, true], [0, true], [-2, true], [1, false], [0, false], [-1, false], [-2, false]];
      const right = names.findIndex(([c, o]) => c === I.chi && o === I.orientable);
      const wrong = names.map((x, i) => i).filter((i) => i !== right && (names[i][0] === I.chi || Math.abs(names[i][0] - I.chi) === 1));
      const opts = [right, ...r.sample(wrong, Math.min(3, wrong.length))].map((i) => sname(...names[i]));
      return withSet({
        q: [`Which closed surface has the edge word $${wTeX(w)}$?`, `辺の語が $${wTeX(w)}$ の閉曲面はどれですか。`],
        a: { type: 'choice', opts, v: 0 },
        hint: ['Two numbers decide it: $\\chi$ and orientability.', '$\\chi$ と向き付け可能性の二つで決まります。'],
        sol: [[`Corner classes $${classText(I)}$ give $V=${I.V}$, so $\\chi=${I.V}-${I.E}+1=${I.chi}$.`, `角の類 $${classText(I)}$ から $V=${I.V}$、$\\chi=${I.V}-${I.E}+1=${I.chi}$ です。`],
          [I.orientable ? 'Every letter appears with both exponents: orientable.' : 'Some letter appears twice with the same exponent: not orientable.', I.orientable ? 'どの文字も両方の指数で現れるので向き付け可能です。' : '同じ指数で 2 回現れる文字があるので向き付け不可能です。'],
          [`By the classification theorem it is ${sname(I.chi, I.orientable)[0]}, normal form $${nf(I.chi, I.orientable)}$.`, `分類定理により${sname(I.chi, I.orientable)[1]}で、標準形は $${nf(I.chi, I.orientable)}$ です。`]],
      }, set);
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const g = r.int(1, 4), k = r.int(1, 4), m = 2 * g + k;
        return withSet({
          q: [`The surface $\\Sigma_{${g}}\\#N_{${k}}$ (${g} handle${g > 1 ? 's' : ''} and ${k} cross-cap${k > 1 ? 's' : ''}) is homeomorphic to $N_m$. Find $m$.`, `曲面 $\\Sigma_{${g}}\\#N_{${k}}$（ハンドル ${g} 個とクロスキャップ ${k} 個）は $N_m$ と同相です。$m$ を求めてください。`],
          a: { type: 'int', v: m },
          hint: ['Next to a cross-cap, each handle trades for two cross-caps; or compare Euler characteristics.', 'クロスキャップの隣では、ハンドル 1 個がクロスキャップ 2 個に交換できます。オイラー標数で比べることもできます。'],
          sol: [[`$\\chi=(2-2\\cdot${g})+(2-${k})-2=${2 - 2 * g - k}$, and the sum is non-orientable because $N_{${k}}$ is.`, `$\\chi=(2-2\\cdot${g})+(2-${k})-2=${2 - 2 * g - k}$ で、$N_{${k}}$ が向き付け不可能なので和も向き付け不可能です。`],
            [`A non-orientable closed surface with $\\chi=2-m$ is $N_m$, so $m=${m}$: each handle counts as two cross-caps, as in $T^2\\#\\mathbb{RP}^2\\cong N_3$.`, `$\\chi=2-m$ の向き付け不可能な閉曲面は $N_m$ なので $m=${m}$ です。$T^2\\#\\mathbb{RP}^2\\cong N_3$ のように、ハンドル 1 個はクロスキャップ 2 個に数えます。`]],
        }, g === 1 && k === 1 ? { w: 0, k: 3 } : null);
      }
      if (form === 1) {
        const nn = r.int(2, 7), o = r.chance(0.4), chi = 2 - nn;
        if (o) {
          return {
            q: ['A closed orientable surface is a polygon with $4g$ edges glued in pairs with all corners glued to one point. As a formula in $g$, what is its Euler characteristic?', '向き付け可能な閉曲面が、辺 $4g$ 本を組にして貼り、すべての角を 1 点に貼った多角形で表されています。オイラー標数を $g$ の式で答えてください。'],
            a: { type: 'expr', v: '2-2g', vars: ['g'], dom: { g: [1, 6] }, lhs: ['$\\chi=$', '$\\chi=$'] },
            hint: ['Count $V$, $E$ and $F$ in terms of $g$.', '$V$、$E$、$F$ を $g$ で表します。'],
            sol: [['$V=1$, $E=2g$ (the $4g$ edges pair up), $F=1$.', '$V=1$、$E=2g$（$4g$ 本の辺が組になる）、$F=1$ です。'], ['$\\chi=1-2g+1=2-2g$: each handle lowers $\\chi$ by 2.', '$\\chi=1-2g+1=2-2g$ で、ハンドル 1 個ごとに $\\chi$ が 2 減ります。']],
          };
        }
        return {
          q: [`A non-orientable surface is a polygon with $${2 * nn}$ edges glued in $${nn}$ pairs, all corners glued to one point. It is $N_k$. Find $k$.`, `向き付け不可能な曲面が、辺 $${2 * nn}$ 本を $${nn}$ 組に貼り、すべての角を 1 点に貼った多角形で表されています。これは $N_k$ です。$k$ を求めてください。`],
          a: { type: 'int', v: nn },
          hint: ['Compute $\\chi$ and use $\\chi(N_k)=2-k$.', '$\\chi$ を計算し、$\\chi(N_k)=2-k$ を使います。'],
          sol: [[`$\\chi=1-${nn}+1=${chi}$.`, `$\\chi=1-${nn}+1=${chi}$ です。`], [`Non-orientable with $\\chi=${chi}=2-k$ gives $k=${nn}$, whatever the order of the letters.`, `向き付け不可能で $\\chi=${chi}=2-k$ なので、文字の並びによらず $k=${nn}$ です。`]],
        };
      }
      const { w, set } = pickWord(r, 3, 4), I = info(w), right = nf(I.chi, I.orientable);
      const ok = (c, o) => (o ? c <= 2 && c % 2 === 0 : c <= 1);
      const alts = [[I.chi, !I.orientable], [I.chi + 1, I.orientable], [I.chi - 1, I.orientable], [I.chi - 2, I.orientable], [I.chi + 2, I.orientable], [I.chi + 1, !I.orientable], [I.chi - 1, !I.orientable]]
        .filter(([c, o]) => ok(c, o)).map(([c, o]) => nf(c, o)).filter((x, i, a) => x !== right && a.indexOf(x) === i);
      const opts = [right, ...r.sample(alts, Math.min(3, alts.length))].map((x) => [`$${x}$`, `$${x}$`]);
      return withSet({
        q: [`Cutting and pasting the polygon $${wTeX(w)}$ ends in a normal form. Which one?`, `多角形 $${wTeX(w)}$ を切り貼りすると標準形になります。どれですか。`],
        a: { type: 'choice', opts, v: 0 },
        hint: ['Cut and paste never changes $\\chi$ or orientability, so compute both from the word you have.', '切り貼りで $\\chi$ も向き付け可能性も変わらないので、手元の語から両方を計算します。'],
        sol: [[`Corner classes $${classText(I)}$, so $\\chi=${I.V}-${I.E}+1=${I.chi}$.`, `角の類は $${classText(I)}$ なので $\\chi=${I.V}-${I.E}+1=${I.chi}$ です。`],
          [I.orientable ? 'It is orientable, so the normal form is made of handles.' : 'It is not orientable, so the normal form is made of cross-caps.', I.orientable ? '向き付け可能なので、標準形はハンドルからなります。' : '向き付け不可能なので、標準形はクロスキャップからなります。'],
          [`The normal form with these invariants is $${right}$, ${sname(I.chi, I.orientable)[0]}.`, `この不変量をもつ標準形は $${right}$ で、${sname(I.chi, I.orientable)[1]}です。`]],
      }, set ? { w: set.w, k: 30 } : null);
    },
  ];

  /* ---------------- sf-euler-mesh ---------------- */
  // counts of the genus-g slab of unit cubes (a cube when g = 0): all faces squares, so E = 2F
  const slab = (g) => (g === 0 ? { V: 8, E: 12, F: 6 } : { V: 16 * g + 16, E: 2 * (18 * g + 14), F: 18 * g + 14 });
  const cc = ({ V, E, F }) => ({ V: V + E + F, E: 2 * E + 4 * F, F: 4 * F });
  const at = (g, s) => { let c = slab(g); for (let i = 0; i < s; i++) c = cc(c); return c; };
  const POLY = [
    ['a cube', '立方体', 8, 6], ['a regular octahedron', '正八面体', 6, 8], ['a regular dodecahedron', '正十二面体', 20, 12], ['a regular icosahedron', '正二十面体', 12, 20],
    ['a truncated icosahedron (a football)', '切頂二十面体（サッカーボール）', 60, 32], ['a cuboctahedron', '立方八面体', 12, 14], ['a square pyramid', '四角錐', 5, 5], ['a triangular prism', '三角柱', 6, 5],
  ];
  // vertex figures: faces (as numbers of sides) around every vertex of a convex polyhedron
  const VFIG = [[[3, 3, 3], 'tetrahedron', '正四面体'], [[4, 4, 4], 'cube', '立方体'], [[3, 3, 3, 3], 'octahedron', '正八面体'], [[5, 5, 5], 'dodecahedron', '正十二面体'], [[3, 3, 3, 3, 3], 'icosahedron', '正二十面体'],
    [[5, 6, 6], 'truncated icosahedron', '切頂二十面体'], [[3, 4, 3, 4], 'cuboctahedron', '立方八面体'], [[4, 6, 8], 'truncated cuboctahedron', '斜切頂立方八面体'], [[3, 3, 3, 3, 5], 'snub dodecahedron', 'ねじれ十二面体'], [[3, 6, 6], 'truncated tetrahedron', '切頂四面体']];
  const angle = (q) => 180 - 360 / q;
  Q['sf-euler-mesh'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const g = r.int(0, 5), chi = 2 - 2 * g;
        return withSet({
          q: [`A triangulated closed orientable surface has $V-E+F=${chi}$. What is its genus?`, `三角形分割された向き付け可能な閉曲面で $V-E+F=${chi}$ でした。種数はいくつですか。`],
          a: { type: 'int', v: g },
          hint: ['$\\chi=2-2g$ for the surface with $g$ handles.', 'ハンドル $g$ 個の曲面では $\\chi=2-2g$ です。'],
          sol: [[`$2-2g=${chi}$ gives $g=${g}$.`, `$2-2g=${chi}$ から $g=${g}$ です。`], ['Any triangulation of the same surface gives the same number, which is why it detects the genus.', '同じ曲面のどの三角形分割でも同じ数になるので、種数がわかります。']],
        }, g <= 3 ? { g, tri: 1 } : null);
      }
      if (form === 1) {
        const [en, ja, V, F] = r.pick(POLY), E = V + F - 2;
        return {
          q: [`${en[0].toUpperCase() + en.slice(1)} has $V=${V}$ vertices and $F=${F}$ faces. How many edges does it have?`, `${ja}は頂点が $V=${V}$ 個、面が $F=${F}$ 枚です。辺は何本ですか。`],
          a: { type: 'int', v: E },
          hint: ['Its surface is a sphere, so $V-E+F=2$.', '表面は球面なので $V-E+F=2$ です。'],
          sol: [[`$E=V+F-2=${V}+${F}-2=${E}$.`, `$E=V+F-2=${V}+${F}-2=${E}$ です。`], ['Euler\'s formula holds for every convex polyhedron because its surface is a sphere.', '凸多面体の表面は球面なので、オイラーの公式はどの凸多面体でも成り立ちます。']],
        };
      }
      const g = r.int(0, 3), s = r.int(0, 2), c = at(g, s);
      return withSet({
        q: [`The genus-${g} surface in the figure, at subdivision level $${s}$, has $F=${c.F}$ squares. Cutting each square into two triangles adds how many edges?`, `図の種数 ${g} の曲面は、細分の段階 $${s}$ で正方形が $F=${c.F}$ 枚あります。各正方形を三角形 2 枚に分けると、辺は何本増えますか。`],
        a: { type: 'int', v: c.F },
        hint: ['One diagonal per square.', '正方形 1 枚につき対角線が 1 本です。'],
        sol: [[`Each square gets one new edge, its diagonal, and becomes two faces: $E$ and $F$ both rise by $${c.F}$.`, `各正方形に新しい辺（対角線）が 1 本加わり、面は 2 枚になります。$E$ も $F$ も $${c.F}$ 増えます。`], ['So $V-E+F$ does not change.', 'したがって $V-E+F$ は変わりません。']],
      }, { g, s, tri: 1 });
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const g = r.int(0, 3), s = r.int(0, 2), c = at(g, s), nx = cc(c), key = r.pick(['V', 'E', 'F']);
        const how = { V: [`$V'=V+E+F=${c.V}+${c.E}+${c.F}=${nx.V}$: every old vertex stays, and every edge and every face gets a new point.`, `$V'=V+E+F=${c.V}+${c.E}+${c.F}=${nx.V}$ です。古い頂点は残り、辺と面にそれぞれ新しい点が加わります。`],
          E: [`$E'=2E+4F=2\\cdot${c.E}+4\\cdot${c.F}=${nx.E}$: every edge is split in two and every square gets four new edges to its center point.`, `$E'=2E+4F=2\\cdot${c.E}+4\\cdot${c.F}=${nx.E}$ です。各辺が 2 本に分かれ、各正方形に中心点への新しい辺が 4 本できます。`],
          F: [`$F'=4F=4\\cdot${c.F}=${nx.F}$: every square becomes four.`, `$F'=4F=4\\cdot${c.F}=${nx.F}$ です。各正方形が 4 枚になります。`] };
        return withSet({
          q: [`A mesh of squares has $V=${c.V}$, $E=${c.E}$, $F=${c.F}$. After one round of Catmull–Clark subdivision, what is $${key}'$?`, `正方形のメッシュで $V=${c.V}$、$E=${c.E}$、$F=${c.F}$ です。カトマル・クラーク細分を 1 回行ったあとの $${key}'$ はいくつですか。`],
          a: { type: 'int', v: nx[key] },
          hint: ['New points: one per old vertex, one per edge, one per face. Each square becomes four squares.', '新しい点は、古い頂点ごと、辺ごと、面ごとに 1 個です。各正方形は 4 枚の正方形になります。'],
          sol: [how[key], [`Check: $${nx.V}-${nx.E}+${nx.F}=${nx.V - nx.E + nx.F}=${c.V}-${c.E}+${c.F}$.`, `確かめ：$${nx.V}-${nx.E}+${nx.F}=${nx.V - nx.E + nx.F}=${c.V}-${c.E}+${c.F}$ です。`]],
        }, { g, s: s + 1, tri: 0 });
      }
      if (form === 1) {
        const g = r.int(0, 3), chi = 2 - 2 * g, k = r.chance(0.5);
        return withSet({
          q: [`What is the sum of the angle defects $2\\pi-\\sum\\theta$ over all vertices of any triangulation of the genus-${g} surface? ${k ? 'Give it in radians.' : 'Give it in degrees.'}`, `種数 ${g} の曲面のどの三角形分割でも、すべての頂点での角度不足 $2\\pi-\\sum\\theta$ の和はいくつですか。${k ? 'ラジアンで答えてください。' : '度で答えてください。'}`],
          a: k ? { type: 'num', v: 2 * PI * chi, tol: 0.01, show: `${chi === 0 ? '0' : `${2 * chi}\\pi`}` } : { type: 'num', v: 360 * chi, tol: 0.5, unit: ['degrees', '度'] },
          hint: ['Descartes\' theorem: the total defect is $2\\pi\\chi$.', 'デカルトの定理：角度不足の総和は $2\\pi\\chi$ です。'],
          sol: [[`$\\chi=2-2\\cdot${g}=${chi}$.`, `$\\chi=2-2\\cdot${g}=${chi}$ です。`], [`Total defect $=2\\pi\\chi=${chi === 0 ? '0' : `${2 * chi}\\pi`}$${k ? '' : ` $=${360 * chi}^\\circ$`}. ${g >= 1 ? 'The saddle corners around the holes must outweigh the cone-like corners outside.' : 'For a convex polyhedron this is the familiar $720^\\circ$.'}`,
            `角度不足の総和は $2\\pi\\chi=${chi === 0 ? '0' : `${2 * chi}\\pi`}$${k ? '' : ` $=${360 * chi}^\\circ$`} です。${g >= 1 ? '穴のまわりの鞍点のような角が、外側の円錐のような角に勝たなければなりません。' : '凸多面体ではおなじみの $720^\\circ$ です。'}`]],
        }, g <= 3 ? { g, tri: 1, col: 1 } : null);
      }
      const g = r.int(0, 3), s = r.int(0, 3), c = at(g, s), F0 = slab(g).F;
      return withSet({
        q: [`The genus-${g} surface starts with $F_0=${F0}$ squares. How many squares does it have after $${s}$ rounds of subdivision?`, `種数 ${g} の曲面ははじめ正方形が $F_0=${F0}$ 枚です。細分を $${s}$ 回行ったあと、正方形は何枚ですか。`],
        a: { type: 'int', v: c.F },
        hint: ['Each round multiplies the squares by four.', '1 回ごとに正方形は 4 倍になります。'],
        sol: [[`$F_${s}=4^{${s}}\\cdot${F0}=${c.F}$.`, `$F_${s}=4^{${s}}\\cdot${F0}=${c.F}$ です。`], [`Then $E_${s}=2F_${s}=${c.E}$ and $V_${s}=\\chi+E_${s}-F_${s}=${c.V}$.`, `このとき $E_${s}=2F_${s}=${c.E}$、$V_${s}=\\chi+E_${s}-F_${s}=${c.V}$ です。`]],
      }, { g, s, tri: 0 });
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const g = r.int(0, 3), F0 = slab(g).F, chi = 2 - 2 * g;
        return withSet({
          q: [`The genus-${g} surface built from $F_0=${F0}$ squares is subdivided $s$ times. As a formula in $s$, how many vertices does it have?`, `正方形 $F_0=${F0}$ 枚で作った種数 ${g} の曲面を $s$ 回細分します。頂点の数を $s$ の式で答えてください。`],
          a: { type: 'expr', v: `${chi}+${F0}*4^s`, vars: ['s'], dom: { s: [0, 3] }, lhs: ['$V_s=$', '$V_s=$'] },
          hint: ['Find $F_s$ and $E_s$ first; on a closed mesh of squares $4F=2E$.', 'まず $F_s$ と $E_s$ を求めます。正方形の閉じたメッシュでは $4F=2E$ です。'],
          sol: [[`$F_s=${F0}\\cdot4^s$, and each square has 4 edges, each edge 2 squares, so $E_s=2F_s$.`, `$F_s=${F0}\\cdot4^s$ で、正方形 1 枚に辺は 4 本、辺 1 本に正方形は 2 枚なので $E_s=2F_s$ です。`],
            [`$V_s=\\chi+E_s-F_s=${chi}+${F0}\\cdot4^s$, since $\\chi=${chi}$ at every level.`, `どの段階でも $\\chi=${chi}$ なので $V_s=\\chi+E_s-F_s=${chi}+${F0}\\cdot4^s$ です。`]],
        }, { g, tri: 0 });
      }
      if (form === 1) {
        // at least as many vertices as Heawood's bound for a triangulation of genus g
        const g = r.int(0, 4), Vmin = Math.ceil((7 + Math.sqrt(1 + 48 * g)) / 2), F = 2 * r.int(Math.max(Vmin, 4) - 2 + 2 * g, 40 + 2 * g), E = (3 * F) / 2, V = 2 - 2 * g + E - F;
        return withSet({
          q: [`A closed orientable surface is triangulated with $F=${F}$ triangles and $V=${V}$ vertices. What is its genus?`, `向き付け可能な閉曲面が、三角形 $F=${F}$ 枚、頂点 $V=${V}$ 個で三角形分割されています。種数はいくつですか。`],
          a: { type: 'int', v: g },
          hint: ['Every triangle has 3 edges and every edge lies on 2 triangles.', '三角形には辺が 3 本あり、各辺は 2 枚の三角形にのります。'],
          sol: [[`$3F=2E$, so $E=${E}$.`, `$3F=2E$ なので $E=${E}$ です。`], [`$\\chi=${V}-${E}+${F}=${V - E + F}$, and $2-2g=${V - E + F}$ gives $g=${g}$.`, `$\\chi=${V}-${E}+${F}=${V - E + F}$ で、$2-2g=${V - E + F}$ から $g=${g}$ です。`]],
        }, g <= 3 ? { g, tri: 1 } : null);
      }
      const [fig, en, ja] = r.pick(VFIG), sum = fig.reduce((s, q) => s + angle(q), 0), def = 360 - sum, V = Math.round(720 / def);
      return withSet({
        q: [`Every vertex of a convex ${en} is surrounded by regular polygons with ${fig.join(', ')} sides. How many vertices does it have?`, `凸の${ja}のどの頂点のまわりにも、辺の数が ${fig.join('、')} の正多角形が集まっています。頂点はいくつありますか。`],
        a: { type: 'int', v: V },
        hint: ['Find the angle defect at one vertex; the defects add up to $720^\\circ$.', '1 つの頂点での角度不足を求めます。角度不足の総和は $720^\\circ$ です。'],
        sol: [[`The angles at a vertex are ${fig.map((q) => `$${n(angle(q), 2)}^\\circ$`).join(', ')}, total $${n(sum, 2)}^\\circ$, so the defect is $${n(def, 2)}^\\circ$.`, `頂点での角は ${fig.map((q) => `$${n(angle(q), 2)}^\\circ$`).join('、')} で、合計 $${n(sum, 2)}^\\circ$ なので、角度不足は $${n(def, 2)}^\\circ$ です。`],
          [`All vertices look alike, so $V\\cdot${n(def, 2)}^\\circ=720^\\circ$ and $V=${V}$ (Descartes, with $\\chi=2$).`, `どの頂点も同じなので $V\\cdot${n(def, 2)}^\\circ=720^\\circ$、$V=${V}$ です（デカルトの定理、$\\chi=2$）。`]],
      }, { g: 0, col: 1 });
    },
  ];

  /* ---------------- sf-connected-sum ---------------- */
  // surfaces as [chi, orientable, TeX]
  const SURF = [[2, true, 'S^2'], [0, true, 'T^2'], [-2, true, '\\Sigma_2'], [-4, true, '\\Sigma_3'], [1, false, '\\mathbb{RP}^2'], [0, false, 'K'], [-1, false, 'N_3']];
  const sumName = (chi, o) => sname(chi, o);
  const pairSet = (a, b) => { const k = [a, b].sort().join(''); return k === '11' ? { pair: 0, d: 0 } : k === '01' ? { pair: 1, d: 0 } : k === '44' ? { pair: 2, d: 0 } : null; };
  Q['sf-connected-sum'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const i = r.int(0, SURF.length - 1), j = r.int(0, SURF.length - 1), [c1, , t1] = SURF[i], [c2, , t2] = SURF[j];
        return withSet({
          q: [`What is the Euler characteristic of $${t1}\\#${t2}$?`, `$${t1}\\#${t2}$ のオイラー標数はいくつですか。`],
          a: { type: 'int', v: c1 + c2 - 2 },
          hint: ['Removing a disc lowers $\\chi$ by 1; gluing along a circle adds $\\chi(S^1)=0$.', '円板を取り除くと $\\chi$ は 1 減り、円に沿って貼るときは $\\chi(S^1)=0$ を加えます。'],
          sol: [[`$\\chi(${t1})=${c1}$ and $\\chi(${t2})=${c2}$.`, `$\\chi(${t1})=${c1}$、$\\chi(${t2})=${c2}$ です。`], [`$\\chi=${c1}+${c2}-2=${c1 + c2 - 2}$.`, `$\\chi=${c1}+${c2}-2=${c1 + c2 - 2}$ です。`]],
        }, pairSet(i, j));
      }
      if (form === 1) {
        const i = r.int(0, SURF.length - 1), j = r.int(0, SURF.length - 1), o = SURF[i][1] && SURF[j][1];
        return withSet({
          q: [`Is $${SURF[i][2]}\\#${SURF[j][2]}$ orientable?`, `$${SURF[i][2]}\\#${SURF[j][2]}$ は向き付け可能ですか。`],
          a: { type: 'choice', opts: [YES, NO], v: o ? 0 : 1, fixed: true },
          hint: ['A Möbius band in either summand survives in the sum.', 'どちらかの成分にメビウスの帯があれば、和にも残ります。'],
          sol: [[o ? 'Both summands are orientable, and their orientations can be matched along the gluing circle.' : 'One summand contains a Möbius band away from the removed disc, and it is still there in the sum.', o ? '二つの成分はどちらも向き付け可能で、貼り合わせの円に沿って向きをそろえられます。' : '一方の成分には、取り除く円板から離れたところにメビウスの帯があり、和にもそのまま残ります。'],
            [o ? 'So the sum is orientable.' : 'So the sum is not orientable.', o ? 'したがって和は向き付け可能です。' : 'したがって和は向き付け不可能です。']],
        }, pairSet(i, j));
      }
      const j = r.int(0, SURF.length - 1), [c, o, t] = SURF[j];
      const opts = [[`$${t}$`, `$${t}$`], ...r.sample(SURF.filter((x) => x[2] !== t).map((x) => [`$${x[2]}$`, `$${x[2]}$`]), 3)];
      return withSet({
        q: [`The connected sum $S^2\\#${t}$ is homeomorphic to which surface?`, `連結和 $S^2\\#${t}$ はどの曲面と同相ですか。`],
        a: { type: 'choice', opts, v: 0 },
        hint: ['A sphere with a disc removed is a disc.', '球面から円板を取り除くと円板になります。'],
        sol: [['Removing a disc from $S^2$ leaves a disc, and gluing a disc back into the hole just fills it.', '$S^2$ から円板を取り除くと円板が残り、それを穴に貼ると穴が埋まるだけです。'], [`So $S^2\\#${t}\\cong ${t}$; check: $\\chi=2+${c}-2=${c}$. The sphere is the identity for $\\#$.`, `したがって $S^2\\#${t}\\cong ${t}$ です。確かめ：$\\chi=2+${c}-2=${c}$。球面は $\\#$ の単位元です。`]],
      }, t === 'T^2' ? { pair: 1, d: 0 } : null);
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const g = r.int(1, 5), h = r.int(1, 5);
        return withSet({
          q: [`$\\Sigma_{${g}}\\#\\Sigma_{${h}}$ is a closed orientable surface. What is its genus?`, `$\\Sigma_{${g}}\\#\\Sigma_{${h}}$ は向き付け可能な閉曲面です。種数はいくつですか。`],
          a: { type: 'int', v: g + h },
          hint: ['Compute $\\chi$ and solve $2-2g=\\chi$.', '$\\chi$ を求め、$2-2g=\\chi$ を解きます。'],
          sol: [[`$\\chi=(2-${2 * g})+(2-${2 * h})-2=${2 - 2 * (g + h)}$.`, `$\\chi=(2-${2 * g})+(2-${2 * h})-2=${2 - 2 * (g + h)}$ です。`], [`$2-2g=${2 - 2 * (g + h)}$ gives genus $${g + h}$: handles simply add.`, `$2-2g=${2 - 2 * (g + h)}$ から種数は $${g + h}$ です。ハンドルはそのまま足し算されます。`]],
        }, g === 1 && h === 1 ? { pair: 0, d: 0 } : null);
      }
      if (form === 1) {
        const a = r.int(1, 5), b = r.int(1, 5);
        return withSet({
          q: [`$N_{${a}}\\#N_{${b}}\\cong N_k$. Find $k$.`, `$N_{${a}}\\#N_{${b}}\\cong N_k$ です。$k$ を求めてください。`],
          a: { type: 'int', v: a + b },
          hint: ['$\\chi(N_k)=2-k$.', '$\\chi(N_k)=2-k$ です。'],
          sol: [[`$\\chi=(2-${a})+(2-${b})-2=${2 - a - b}$, non-orientable.`, `$\\chi=(2-${a})+(2-${b})-2=${2 - a - b}$ で、向き付け不可能です。`], [`So $k=${a + b}$: the words $a_1a_1\\cdots$ simply concatenate.`, `したがって $k=${a + b}$ です。語 $a_1a_1\\cdots$ がそのままつながります。`]],
        }, a === 1 && b === 1 ? { pair: 2, d: 0 } : null);
      }
      const g = r.int(1, 4), k = r.int(1, 3);
      return {
        q: [`$\\Sigma_{${g}}\\#N_{${k}}\\cong N_m$. Find $m$.`, `$\\Sigma_{${g}}\\#N_{${k}}\\cong N_m$ です。$m$ を求めてください。`],
        a: { type: 'int', v: 2 * g + k },
        hint: ['The sum is non-orientable; compare Euler characteristics.', '和は向き付け不可能です。オイラー標数で比べます。'],
        sol: [[`$\\chi=(2-${2 * g})+(2-${k})-2=${2 - 2 * g - k}$.`, `$\\chi=(2-${2 * g})+(2-${k})-2=${2 - 2 * g - k}$ です。`], [`$2-m=${2 - 2 * g - k}$ gives $m=${2 * g + k}$: in the presence of a cross-cap each handle is worth two cross-caps.`, `$2-m=${2 - 2 * g - k}$ から $m=${2 * g + k}$ です。クロスキャップがあると、ハンドル 1 個はクロスキャップ 2 個分になります。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const o = r.chance(0.5);
        return o ? {
          q: ['As a formula in $n$, what is the Euler characteristic of the connected sum of $n$ tori?', '$n$ 個のトーラスの連結和のオイラー標数を $n$ の式で答えてください。'],
          a: { type: 'expr', v: '2-2n', vars: ['n'], dom: { n: [1, 8] }, lhs: ['$\\chi=$', '$\\chi=$'] },
          hint: ['Each $\\#$ adds $\\chi(T^2)=0$ and subtracts 2.', '$\\#$ を 1 回行うごとに $\\chi(T^2)=0$ を足して 2 を引きます。'],
          sol: [['$n$ tori are joined by $n-1$ connected sums: $\\chi=n\\cdot0-2(n-1)$.', '$n$ 個のトーラスは $n-1$ 回の連結和でつながります。$\\chi=n\\cdot0-2(n-1)$ です。'], ['$\\chi=2-2n$, the surface of genus $n$.', '$\\chi=2-2n$ で、種数 $n$ の曲面です。']],
        } : {
          q: ['As a formula in $n$, what is the Euler characteristic of the connected sum of $n$ projective planes?', '$n$ 個の射影平面の連結和のオイラー標数を $n$ の式で答えてください。'],
          a: { type: 'expr', v: '2-n', vars: ['n'], dom: { n: [1, 8] }, lhs: ['$\\chi=$', '$\\chi=$'] },
          hint: ['$\\chi(\\mathbb{RP}^2)=1$.', '$\\chi(\\mathbb{RP}^2)=1$ です。'],
          sol: [['$\\chi=n\\cdot1-2(n-1)$.', '$\\chi=n\\cdot1-2(n-1)$ です。'], ['$\\chi=2-n$: each cross-cap lowers $\\chi$ by one.', '$\\chi=2-n$ で、クロスキャップ 1 個ごとに $\\chi$ が 1 減ります。']],
        };
      }
      if (form === 1) {
        const g = r.int(0, 3), h = r.int(1, 4), tot = g + h;
        return {
          q: [`A closed orientable surface $M$ satisfies $\\Sigma_{${g}}\\#M\\cong\\Sigma_{${tot}}$. What is $\\chi(M)$?`, `向き付け可能な閉曲面 $M$ が $\\Sigma_{${g}}\\#M\\cong\\Sigma_{${tot}}$ をみたします。$\\chi(M)$ はいくつですか。`],
          a: { type: 'int', v: 2 - 2 * h },
          hint: ['Write $\\chi$ of both sides and solve.', '両辺の $\\chi$ を書いて解きます。'],
          sol: [[`$(2-${2 * g})+\\chi(M)-2=2-${2 * tot}$.`, `$(2-${2 * g})+\\chi(M)-2=2-${2 * tot}$ です。`], [`So $\\chi(M)=${2 - 2 * h}$ and $M\\cong\\Sigma_{${h}}$: genus can be subtracted because the classification makes the sum cancellative for orientable surfaces.`, `したがって $\\chi(M)=${2 - 2 * h}$、$M\\cong\\Sigma_{${h}}$ です。分類定理により、向き付け可能な曲面では種数を引き算できます。`]],
        };
      }
      const cases = [
        ['K\\#T^2', 4, 'The Klein bottle is $N_2$, and a handle next to a cross-cap is worth two: $N_2\\#T^2\\cong N_4$.', 'クラインの壺は $N_2$ で、クロスキャップの隣のハンドルは 2 個分なので $N_2\\#T^2\\cong N_4$ です。'],
        ['K\\#\\mathbb{RP}^2', 3, '$N_2\\#N_1\\cong N_3$, the same surface as $T^2\\#\\mathbb{RP}^2$ (Dyck\'s theorem).', '$N_2\\#N_1\\cong N_3$ で、$T^2\\#\\mathbb{RP}^2$ と同じ曲面です（ダイクの定理）。'],
        ['T^2\\#\\mathbb{RP}^2', 3, 'One trade turns the handle into two cross-caps: $N_3$.', '1 回の交換でハンドルがクロスキャップ 2 個になり、$N_3$ です。'],
        ['K\\#K', 4, '$N_2\\#N_2\\cong N_4$.', '$N_2\\#N_2\\cong N_4$ です。'],
        ['\\Sigma_2\\#\\mathbb{RP}^2', 5, 'Two handles beside a cross-cap become four cross-caps: $N_5$.', 'クロスキャップの隣の 2 個のハンドルはクロスキャップ 4 個になり、$N_5$ です。'],
      ];
      const [t, k, en, ja] = r.pick(cases), chi = 2 - k;
      return {
        q: [`$${t}\\cong N_k$. Find $k$.`, `$${t}\\cong N_k$ です。$k$ を求めてください。`],
        a: { type: 'int', v: k },
        hint: ['Non-orientable surfaces are classified by $\\chi$ alone.', '向き付け不可能な曲面は $\\chi$ だけで分類されます。'],
        sol: [[`$\\chi=${chi}$ and the sum is non-orientable, so $2-k=${chi}$.`, `$\\chi=${chi}$ で和は向き付け不可能なので $2-k=${chi}$ です。`], [en, ja]],
      };
    },
  ];
})();
