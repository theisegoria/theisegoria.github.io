'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { terms, gcd } = P.util;

  const lin = (a, b) => terms([[a, 'x'], [b, '']]);
  const ex = (a, b) => `${a}*x${b < 0 ? '-' : '+'}${Math.abs(b)}`;
  const co = (b) => (b === 1 ? '' : b === -1 ? '-' : `${b}*`);
  const els = (n) => `${n} element${n === 1 ? '' : 's'}`;
  const chainTeX = (n) => (n <= 3 ? Array.from({ length: n }, (_, i) => i).join(' \\le ') : `0 \\le 1 \\le \\dots \\le ${n - 1}`);
  const choose = (n, k) => { let c = 1; for (let i = 1; i <= k; i++) c = c * (n - k + i) / i; return Math.round(c); };
  const perms = (n) => { const out = []; const rec = (cur, used) => { if (cur.length === n) { out.push(cur.slice()); return; } for (let i = 0; i < n; i++) if (!used[i]) { used[i] = true; cur.push(i); rec(cur, used); cur.pop(); used[i] = false; } }; rec([], []); return out; };

  /* ---------- composition, identities, associativity ---------- */
  const MAPS = [
    ['x + 1', 'x+1', (x) => x + 1, 'add one', '1 を加える'],
    ['2x', '2x', (x) => 2 * x, 'double', '2 倍する'],
    ['x^2', 'x^2', (x) => x * x, 'square', '2 乗する'],
    ['x - 3', 'x-3', (x) => x - 3, 'subtract three', '3 を引く'],
    ['3x', '3x', (x) => 3 * x, 'triple', '3 倍する'],
  ];

  Q['cat-composition'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [f, g] = r.sample(MAPS, 2), x0 = r.int(-3, 4), gf = r.chance(0.5);
        const first = gf ? f : g, second = gf ? g : f;
        const v = second[2](first[2](x0));
        return {
          q: [`Let $f(x) = ${f[0]}$ and $g(x) = ${g[0]}$. Compute $(${gf ? 'g \\circ f' : 'f \\circ g'})(${x0})$.`, `$f(x) = ${f[0]}$、$g(x) = ${g[0]}$ とします。$(${gf ? 'g \\circ f' : 'f \\circ g'})(${x0})$ を求めてください。`],
          a: { type: 'int', v },
          hint: [`Read ${gf ? '$g \\circ f$' : '$f \\circ g$'} from right to left: apply ${gf ? '$f$' : '$g$'} first.`, `${gf ? '$g \\circ f$' : '$f \\circ g$'} は右から左へ読みます。先に ${gf ? '$f$' : '$g$'} を適用します。`],
          sol: [[`${gf ? '$f' : '$g'}(${x0}) = ${first[2](x0)}$.`, `${gf ? '$f' : '$g'}(${x0}) = ${first[2](x0)}$ です。`], [`${gf ? '$g' : '$f'}(${first[2](x0)}) = ${v}$, so the composite gives ${v}. The other order generally gives a different number: composition is not commutative.`, `${gf ? '$g' : '$f'}(${first[2](x0)}) = ${v}$ なので、合成の値は ${v} です。順序を逆にすると一般に別の値になります。合成は可換ではありません。`]],
        };
      }
      if (form === 1) {
        const objs = ['A', 'B', 'C', 'D'];
        const arrows = [];
        const k = r.int(4, 6);
        const names = ['f', 'g', 'h', 'k', 'm', 'n'];
        const seen = new Set();
        while (arrows.length < k) {
          const s = r.pick(objs), t = r.pick(objs);
          const key = s + t;
          if (seen.has(key)) continue; seen.add(key);
          arrows.push({ n: names[arrows.length], s, t });
        }
        let cnt = 0; const comps = [];
        for (const u of arrows) for (const v of arrows) if (u.t === v.s) { cnt++; comps.push(`${v.n} \\circ ${u.n}`); }
        return {
          q: [`A category has non-identity arrows ${arrows.map((a) => `$${a.n} : ${a.s} \\to ${a.t}$`).join(', ')}. For how many ordered pairs $(u, v)$ of these arrows (the two may be the same arrow) is the composite $v \\circ u$ defined?`, `ある圏の恒等射以外の射が ${arrows.map((a) => `$${a.n} : ${a.s} \\to ${a.t}$`).join('、')} です。これらの射の順序つきの組 $(u, v)$（同じ射でもかまいません）のうち、合成 $v \\circ u$ が定義できるものはいくつですか。`],
          a: { type: 'int', v: cnt },
          hint: ['$v \\circ u$ is defined exactly when the target of $u$ equals the source of $v$.', '$v \\circ u$ が定義できるのは、$u$ の終域と $v$ の始域が等しいときだけです。'],
          sol: [[`Check each pair for target of $u$ = source of $v$. The defined composites are ${comps.length ? comps.map((c) => `$${c}$`).join(', ') : 'none'}.`, `各組について、$u$ の終域が $v$ の始域に等しいかを調べます。定義できる合成は ${comps.length ? comps.map((c) => `$${c}$`).join('、') : 'ありません'}。`], [`That is ${cnt} pair${cnt === 1 ? '' : 's'}. Composition is a partial operation: it only exists when the types match, which is what separates a category from a monoid.`, `${cnt} 組です。合成は型が合うときだけ存在する部分的な演算で、そこが圏とモノイドの違いです。`]],
        };
      }
      const [f, g, h] = r.sample(MAPS, 3), x0 = r.int(-2, 3);
      const left = h[2](g[2](f[2](x0)));
      return {
        q: [`With $f(x) = ${f[0]}$, $g(x) = ${g[0]}$ and $h(x) = ${h[0]}$, compute $(h \\circ (g \\circ f))(${x0})$.`, `$f(x) = ${f[0]}$、$g(x) = ${g[0]}$、$h(x) = ${h[0]}$ のとき、$(h \\circ (g \\circ f))(${x0})$ を求めてください。`],
        a: { type: 'int', v: left },
        hint: ['Do the innermost function first: $f$, then $g$, then $h$.', '一番内側から順に、$f$、$g$、$h$ を適用します。'],
        sol: [[`$f(${x0}) = ${f[2](x0)}$, then $g(${f[2](x0)}) = ${g[2](f[2](x0))}$, then $h(${g[2](f[2](x0))}) = ${left}$.`, `$f(${x0}) = ${f[2](x0)}$、次に $g(${f[2](x0)}) = ${g[2](f[2](x0))}$、次に $h(${g[2](f[2](x0))}) = ${left}$ です。`], [`The other grouping, $((h \\circ g) \\circ f)(${x0})$, uses the same three steps in the same order, so it also gives ${left}: associativity changes the brackets, never the order.`, `もう一方の括弧づけ $((h \\circ g) \\circ f)(${x0})$ も同じ 3 段階を同じ順序で行うので、やはり ${left} です。結合律が変えるのは括弧であって、順序ではありません。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.nz(-3, 4), b = r.int(-4, 5), c = r.nz(-3, 4), d = r.int(-4, 5), gf = r.chance(0.5);
        const [F, G] = gf ? [[a, b], [c, d]] : [[c, d], [a, b]];
        // result is G(F(x)): coefficient
        const A = G[0] * F[0], B = G[0] * F[1] + G[1];
        return {
          q: [`Let $f(x) = ${lin(a, b)}$ and $g(x) = ${lin(c, d)}$. Find the formula for $${gf ? 'g \\circ f' : 'f \\circ g'}$.`, `$f(x) = ${lin(a, b)}$、$g(x) = ${lin(c, d)}$ とします。$${gf ? 'g \\circ f' : 'f \\circ g'}$ の式を求めてください。`],
          a: { type: 'expr', v: ex(A, B), vars: ['x'], dom: { x: [-2, 3] }, lhs: [`$(${gf ? 'g \\circ f' : 'f \\circ g'})(x) =$`, `$(${gf ? 'g \\circ f' : 'f \\circ g'})(x) =$`] },
          hint: [`Substitute the formula for ${gf ? '$f$' : '$g$'} into ${gf ? '$g$' : '$f$'}.`, `${gf ? '$f$' : '$g$'} の式を ${gf ? '$g$' : '$f$'} に代入します。`],
          sol: [[`${gf ? '$g(f(x))' : '$f(g(x))'} = ${gf ? lin(c, d).replace(/x/g, `(${lin(a, b)})`) : lin(a, b).replace(/x/g, `(${lin(c, d)})`)}$.`, `${gf ? '$g(f(x))' : '$f(g(x))'} = ${gf ? lin(c, d).replace(/x/g, `(${lin(a, b)})`) : lin(a, b).replace(/x/g, `(${lin(c, d)})`)}$ です。`], [`Expanding gives $${lin(A, B)}$. Composing two linear maps multiplies the slopes and carries the shift through the outer slope.`, `展開すると $${lin(A, B)}$ です。1 次関数を合成すると傾きは掛け合わされ、ずれは外側の傾きを通って運ばれます。`]],
        };
      }
      if (form === 1) {
        const a = r.int(1, 4), b = r.nz(-3, 4), c = r.int(-4, 5), kind = r.int(0, 1);
        // h(g(f(x))) with f = x + a, g = x^2, h = b x + c
        const v = `${co(b)}(x+${a})^2${c < 0 ? '-' : '+'}${Math.abs(c)}`;
        return {
          q: [`Let $f(x) = x + ${a}$, $g(x) = x^2$ and $h(x) = ${lin(b, c)}$. Find the formula for $h \\circ g \\circ f$.`, `$f(x) = x + ${a}$、$g(x) = x^2$、$h(x) = ${lin(b, c)}$ とします。$h \\circ g \\circ f$ の式を求めてください。`],
          a: { type: 'expr', v, vars: ['x'], dom: { x: [-2, 3] }, lhs: ['$(h \\circ g \\circ f)(x) =$', '$(h \\circ g \\circ f)(x) =$'] },
          hint: ['Work from the inside: $f$ first, then $g$, then $h$.', '内側から順に、$f$、$g$、$h$ です。'],
          sol: [[`$g(f(x)) = (x + ${a})^2$, then $h$ of that is $${b === 1 ? '' : b === -1 ? '-' : b}(x + ${a})^2 ${c < 0 ? '-' : '+'} ${Math.abs(c)}$.`, `$g(f(x)) = (x + ${a})^2$ で、その $h$ は $${b === 1 ? '' : b === -1 ? '-' : b}(x + ${a})^2 ${c < 0 ? '-' : '+'} ${Math.abs(c)}$ です。`], ['Regrouping as $(h \\circ g) \\circ f$ or $h \\circ (g \\circ f)$ gives the same function, but the order $f, g, h$ cannot change: squaring before shifting would give a different formula.', '$(h \\circ g) \\circ f$ と $h \\circ (g \\circ f)$ のどちらの括弧づけでも同じ関数ですが、$f, g, h$ の順序は変えられません。平方をずらす前に行えば別の式になります。']],
        };
      }
      const V = r.int(3, 5), edges = [];
      const pairs = []; for (let i = 0; i < V; i++) for (let j = i + 1; j < V; j++) pairs.push([i, j]);
      const chosen = r.sample(pairs, r.int(V - 1, Math.min(pairs.length, V + 1)));
      const adj = Array.from({ length: V }, () => Array(V).fill(0));
      chosen.forEach(([i, j]) => { adj[i][j] = 1; });
      const count = () => { let total = V; const num = Array(V).fill(0); for (let s = 0; s < V; s++) { const cnt = Array(V).fill(0); cnt[s] = 1; for (let j = s; j < V; j++) for (let k = j + 1; k < V; k++) if (adj[j][k]) cnt[k] += cnt[j]; for (let j = s + 1; j < V; j++) total += cnt[j]; } return total; };
      const total = count();
      const lab = 'ABCDE';
      return {
        q: [`A directed graph has vertices ${lab.slice(0, V).split('').map((c) => `$${c}$`).join(', ')} and edges ${chosen.sort((x, y) => x[0] - y[0] || x[1] - y[1]).map(([i, j]) => `$${lab[i]} \\to ${lab[j]}$`).join(', ')}. The free category it generates has a path of any length as an arrow, including a length-0 path (identity) at each vertex. How many arrows does it have?`, `有向グラフの頂点は ${lab.slice(0, V).split('').map((c) => `$${c}$`).join('、')}、辺は ${chosen.map(([i, j]) => `$${lab[i]} \\to ${lab[j]}$`).join('、')} です。このグラフが生成する自由圏では、任意の長さの道が射で、各頂点の長さ 0 の道が恒等射です。射は全部でいくつありますか。`],
        a: { type: 'int', v: total },
        hint: ['Count paths by their source. Each path of length 0 is an identity; longer paths are chains of edges.', '始点ごとに道を数えます。長さ 0 の道は恒等射で、それより長い道は辺の連なりです。'],
        sol: [[`There are ${V} identities. The longer paths, counted by source and target, add ${total - V} more (the graph has no cycles, so every path is finite and there are finitely many).`, `恒等射は ${V} 個です。始点と終点ごとに数えると、長い道がさらに ${total - V} 本あります（グラフに閉路がないので、道は有限で本数も有限です）。`], [`In total ${total} arrows. A graph is not yet a category: the free category adds the identities and all composites, and associativity holds automatically because joining paths is concatenation.`, `合わせて射は ${total} 個です。グラフはそのままでは圏ではありません。自由圏は恒等射とすべての合成を加えたもので、道の連結は結合的なので結合律は自動的に成り立ちます。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.int(2, 4), c = r.int(2, 4), t = r.int(-3, 3);
        const b = (a - 1) * t, d = (c - 1) * t;
        // f = a x + b, g = c x + d' ; commute iff d'(a-1) = b(c-1). choose b random multiple; solve d'
        const b2 = (a - 1) * r.nz(-3, 3);
        const dsol = b2 * (c - 1) / (a - 1);
        return {
          q: [`Let $f(x) = ${lin(a, b2)}$ and $g(x) = ${c}x + d$. For which value of $d$ do $f \\circ g$ and $g \\circ f$ agree, so that $f$ and $g$ commute?`, `$f(x) = ${lin(a, b2)}$、$g(x) = ${c}x + d$ とします。$f \\circ g$ と $g \\circ f$ が一致して $f$ と $g$ が可換になるのは、$d$ がいくつのときですか。`],
          a: { type: 'num', v: dsol, tol: 1e-9 },
          hint: ['Compute both composites as linear functions and compare the constant terms (the slopes agree automatically).', '2 つの合成を 1 次関数として計算し、定数項を比べます（傾きは自動的に一致します）。'],
          sol: [[`$f(g(x)) = ${a}(${c}x + d) ${b2 < 0 ? '-' : '+'} ${Math.abs(b2)} = ${a * c}x + ${a}d ${b2 < 0 ? '-' : '+'} ${Math.abs(b2)}$ and $g(f(x)) = ${c}(${lin(a, b2)}) + d = ${a * c}x + ${c * b2} + d$.`, `$f(g(x)) = ${a}(${c}x + d) ${b2 < 0 ? '-' : '+'} ${Math.abs(b2)} = ${a * c}x + ${a}d ${b2 < 0 ? '-' : '+'} ${Math.abs(b2)}$、$g(f(x)) = ${c}(${lin(a, b2)}) + d = ${a * c}x + ${c * b2} + d$ です。`], [`Equal constants: $${a}d + (${b2}) = ${c * b2} + d$, so $${a - 1}\\,d = ${c * b2 - b2}$ and $d = ${dsol}$.`, `定数項が等しいので $${a}d + (${b2}) = ${c * b2} + d$ から $${a - 1}\\,d = ${c * b2 - b2}$、よって $d = ${dsol}$ です。`], ['Commuting is a special coincidence, not the rule. In general $d(a - 1) = b(c - 1)$ is the condition for these two affine maps.', '可換になるのは例外的な偶然で、一般的な性質ではありません。この 2 つのアフィン写像の条件は $d(a - 1) = b(c - 1)$ です。']],
        };
      }
      if (form === 1) {
        const k = r.int(0, 3), m = k + r.int(1, 4);
        return {
          q: [`A category has one object and one non-identity arrow $f : * \\to *$ generating everything, subject only to the law $f^{${m}} = f^{${k}}$ (where $f^0 = \\mathrm{id}$). How many distinct arrows does it have?`, `ある圏には対象が 1 つあり、恒等射以外の射 $f : * \\to *$ がすべてを生成します。法則は $f^{${m}} = f^{${k}}$ だけです（$f^0 = \\mathrm{id}$）。異なる射は全部でいくつありますか。`],
          a: { type: 'int', v: m },
          hint: ['List $f^0, f^1, f^2, \\dots$ and see where the law forces a repeat.', '$f^0, f^1, f^2, \\dots$ を並べて、法則がどこで重複を強いるかを見ます。'],
          sol: [[`The arrows are $f^0, f^1, \\dots$, and the law says $f^{${m}} = f^{${k}}$, so everything from $f^{${m}}$ on repeats an earlier arrow.`, `射は $f^0, f^1, \\dots$ で、法則 $f^{${m}} = f^{${k}}$ により $f^{${m}}$ 以降はすべて前の射の繰り返しです。`], [`The distinct arrows are $f^0, \\dots, f^{${m - 1}}$: ${m} of them. ${k === 0 ? 'Here $f$ is invertible, so this is a cyclic group.' : 'Here $f$ is not invertible, so this is a monoid but not a group.'} A one-object category is exactly a monoid.`, `異なる射は $f^0, \\dots, f^{${m - 1}}$ の ${m} 個です。${k === 0 ? 'この $f$ は可逆なので、巡回群です。' : 'この $f$ は可逆ではないので、モノイドですが群ではありません。'}対象が 1 つの圏はちょうどモノイドです。`]],
        };
      }
      const n = 3;
      const mode = r.int(0, 2);
      let tab = [[0, 1, 2], [1, 2, 0], [2, 0, 1]];
      if (mode === 1) tab = [[0, 0, 0], [0, 1, 1], [0, 1, 2]].map((row, i) => row.map((v, j) => Math.max(i, j)));
      if (mode === 2) tab = Array.from({ length: n }, () => Array.from({ length: n }, () => r.int(0, n - 1)));
      if (mode === 0 && r.chance(0.6)) { const i = r.int(0, 2), j = r.int(0, 2); tab[i][j] = (tab[i][j] + r.int(1, 2)) % 3; }
      let bad = 0; const eg = [];
      for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < n; z++) if (tab[tab[x][y]][z] !== tab[x][tab[y][z]]) { bad++; if (eg.length < 1) eg.push([x, y, z]); }
      const L = 'abc';
      const arr = `\\begin{array}{c|ccc} * & a & b & c \\\\ \\hline ${tab.map((row, i) => `${L[i]} & ${row.map((v) => L[v]).join(' & ')}`).join(' \\\\ ')} \\end{array}`;
      return {
        q: [`A composition rule on three arrows is given by $${arr}$ (the entry in row $x$, column $y$ is $x * y$). For how many of the 27 triples $(x, y, z)$ does $(x * y) * z$ differ from $x * (y * z)$?`, `3 つの射の合成の規則が $${arr}$ で与えられています（行 $x$、列 $y$ の値が $x * y$）。27 通りの $(x, y, z)$ のうち、$(x * y) * z$ と $x * (y * z)$ が異なるものはいくつですか。`],
        a: { type: 'int', v: bad },
        hint: ['Check triples one at a time; stop being surprised if the count is zero, since some tables are associative.', '組を 1 つずつ調べます。結合的な表もあるので、答えが 0 でも驚く必要はありません。'],
        sol: [[bad ? `For example $(${L[eg[0][0]]} * ${L[eg[0][1]]}) * ${L[eg[0][2]]} = ${L[tab[tab[eg[0][0]][eg[0][1]]][eg[0][2]]]}$ but $${L[eg[0][0]]} * (${L[eg[0][1]]} * ${L[eg[0][2]]}) = ${L[tab[eg[0][0]][tab[eg[0][1]][eg[0][2]]]]}$.` : 'Every one of the 27 triples gives the same result both ways.', bad ? `たとえば $(${L[eg[0][0]]} * ${L[eg[0][1]]}) * ${L[eg[0][2]]} = ${L[tab[tab[eg[0][0]][eg[0][1]]][eg[0][2]]]}$ ですが、$${L[eg[0][0]]} * (${L[eg[0][1]]} * ${L[eg[0][2]]}) = ${L[tab[eg[0][0]][tab[eg[0][1]][eg[0][2]]]]}$ です。` : '27 通りの組すべてで、どちらの括弧づけでも同じ結果になります。'], [bad ? `In all, ${bad} triple${bad === 1 ? '' : 's'} fail, so this rule is not associative and cannot be the composition of a category.` : 'The rule is associative, so it satisfies the first law of a category (it still needs identities for the second).', bad ? `合計 ${bad} 組で失敗するので、この規則は結合的ではなく、圏の合成にはなれません。` : 'この規則は結合的なので圏の第 1 の法則を満たします（第 2 の法則には恒等射が別に必要です）。']],
      };
    },
  ];

  /* ---------- functors between posets, monoids ---------- */
  const monoMaps = (srcN, rel, tgtN, strict) => {
    let cnt = 0; const total = Math.pow(tgtN, srcN);
    for (let code = 0; code < total; code++) {
      const f = []; let c = code; for (let i = 0; i < srcN; i++) { f.push(c % tgtN); c = Math.floor(c / tgtN); }
      if (rel.every(([a, b]) => (strict ? f[a] < f[b] : f[a] <= f[b]))) cnt++;
    }
    return cnt;
  };
  const chainRel = (m) => { const rel = []; for (let i = 0; i < m; i++) for (let j = i + 1; j < m; j++) rel.push([i, j]); return rel; };
  const POSETS = [
    { n: 3, rel: [[0, 2], [1, 2]], en: 'the poset on $a, b, c$ with $a \\le c$ and $b \\le c$ (and nothing else besides identities)', ja: '$a \\le c$ と $b \\le c$ だけ（恒等射を除く）が成り立つ $a, b, c$ 上の半順序集合' },
    { n: 3, rel: [[2, 0], [2, 1]], en: 'the poset on $a, b, c$ with $c \\le a$ and $c \\le b$ (and nothing else besides identities)', ja: '$c \\le a$ と $c \\le b$ だけ（恒等射を除く）が成り立つ $a, b, c$ 上の半順序集合' },
    { n: 4, rel: [[0, 1], [0, 2], [0, 3], [1, 3], [2, 3]], en: 'the diamond poset on $a, b, c, d$ with $a \\le b \\le d$ and $a \\le c \\le d$ ($b$ and $c$ incomparable)', ja: '$a \\le b \\le d$ と $a \\le c \\le d$ をもつ（$b$ と $c$ は比較できない）菱形の半順序集合' },
    { n: 4, rel: [[0, 2], [1, 2], [1, 3]], en: 'the zigzag poset on $a, b, c, d$ with $a \\le c$, $b \\le c$ and $b \\le d$ (and nothing else besides identities)', ja: '$a \\le c$、$b \\le c$、$b \\le d$ だけ（恒等射を除く）が成り立つ $a, b, c, d$ 上のジグザグの半順序集合' },
    { n: 2, rel: [], en: 'the poset on $a, b$ with $a$ and $b$ incomparable', ja: '$a$ と $b$ が比較できない $a, b$ 上の半順序集合' },
  ];

  Q['cat-functors'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const n = r.int(3, 5);
        const F = [r.int(0, n), r.int(0, n), r.int(0, n)];
        const ok = F[0] <= F[1] && F[1] <= F[2];
        const bad = F[0] > F[1] ? [0, 1] : [1, 2];
        return {
          q: [`Between the poset categories $0 \\le 1 \\le 2$ and $${chainTeX(n + 1)}$, the assignment $F(0) = ${F[0]}$, $F(1) = ${F[1]}$, $F(2) = ${F[2]}$ is proposed. Can it be extended to a functor?`, `半順序集合の圏 $0 \\le 1 \\le 2$ から $${chainTeX(n + 1)}$ への対応 $F(0) = ${F[0]}$、$F(1) = ${F[1]}$、$F(2) = ${F[2]}$ が提案されました。これは関手に拡張できますか。`],
          a: { type: 'choice', fixed: true, v: ok ? 0 : 1, opts: [['Yes, it is monotone', 'はい、単調です'], ['No, it reverses an order relation', 'いいえ、順序関係を逆にします']] },
          hint: ['A functor must send every arrow $a \\to b$ (that is, $a \\le b$) to an arrow $F(a) \\to F(b)$.', '関手は、すべての射 $a \\to b$（つまり $a \\le b$）を射 $F(a) \\to F(b)$ に移さなければなりません。'],
          sol: [[ok ? `$${F[0]} \\le ${F[1]} \\le ${F[2]}$, so each arrow $a \\le b$ goes to an arrow $F(a) \\le F(b)$.` : `The arrow $${bad[0]} \\to ${bad[1]}$ would go to $${F[bad[0]]} \\to ${F[bad[1]]}$, but the target has no such arrow because $${F[bad[0]]} > ${F[bad[1]]}$.`, ok ? `$${F[0]} \\le ${F[1]} \\le ${F[2]}$ なので、各射 $a \\le b$ は射 $F(a) \\le F(b)$ に移ります。` : `射 $${bad[0]} \\to ${bad[1]}$ は $${F[bad[0]]} \\to ${F[bad[1]]}$ に移るはずですが、$${F[bad[0]]} > ${F[bad[1]]}$ なので終域にその射はありません。`], [ok ? 'Composites and identities are preserved automatically, because between posets there is at most one arrow in each hom-set. So a functor between posets is exactly a monotone map.' : 'So no functor has these values on objects. A functor between posets is exactly a monotone map.', ok ? '半順序集合の間では射の集合が高々 1 個なので、合成と恒等射は自動的に保たれます。したがって半順序集合の間の関手は、ちょうど単調写像です。' : '以上より、この対象の対応をもつ関手はありません。半順序集合の間の関手は、ちょうど単調写像です。']],
        };
      }
      if (form === 1) {
        const mode = r.int(0, 1);
        if (mode === 0) {
          const n = r.int(3, 9);
          return {
            q: [`The chain $${chainTeX(n)}$ is a category with one arrow $a \\to b$ whenever $a \\le b$. How many arrows does it have in total, counting identities?`, `鎖 $${chainTeX(n)}$ は、$a \\le b$ のたびに射 $a \\to b$ が 1 本ある圏です。恒等射を含めて、射は全部でいくつありますか。`],
            a: { type: 'int', v: n * (n + 1) / 2 },
            hint: ['Count pairs $(a, b)$ with $a \\le b$.', '$a \\le b$ となる組 $(a, b)$ を数えます。'],
            sol: [[`There are ${n} identities and $\\binom{${n}}{2} = ${n * (n - 1) / 2}$ arrows with $a < b$.`, `恒等射が ${n} 本、$a < b$ の射が $\\binom{${n}}{2} = ${n * (n - 1) / 2}$ 本あります。`], [`The total is $${n}(${n}+1)/2 = ${n * (n + 1) / 2}$. Every non-identity arrow is a composite of the ${n - 1} generating ones.`, `合計は $${n}(${n}+1)/2 = ${n * (n + 1) / 2}$ 本です。恒等射以外の射はすべて、${n - 1} 本の生成射の合成です。`]],
          };
        }
        const N = r.pick([12, 18, 20, 24, 30, 36, 45]);
        const ds = []; for (let d = 1; d <= N; d++) if (N % d === 0) ds.push(d);
        let cnt = 0; for (const a of ds) for (const b of ds) if (b % a === 0) cnt++;
        return {
          q: [`Let $D_{${N}}$ be the divisors of ${N}, with one arrow $a \\to b$ whenever $a$ divides $b$. How many arrows does this category have, counting identities?`, `${N} の約数全体 $D_{${N}}$ を、$a$ が $b$ を割り切るとき射 $a \\to b$ が 1 本ある圏とみなします。恒等射を含めて、射は全部でいくつありますか。`],
          a: { type: 'int', v: cnt },
          hint: ['Count the pairs $(a, b)$ of divisors with $a \\mid b$.', '約数の組 $(a, b)$ で $a \\mid b$ となるものを数えます。'],
          sol: [[`The divisors are ${ds.join(', ')} (${ds.length} objects).`, `約数は ${ds.join('、')} の ${ds.length} 個です。`], [`Counting pairs with $a \\mid b$ gives ${cnt}, of which ${ds.length} are identities. Divisibility is reflexive, antisymmetric and transitive, so this is a poset and hence a category.`, `$a \\mid b$ となる組は ${cnt} 個で、そのうち ${ds.length} 個が恒等射です。整除は反射的・反対称的・推移的なので半順序集合であり、したがって圏です。`]],
        };
      }
      const k = r.int(2, 4), m = r.int(2, 4), a = r.int(0, m - 1), b = a + r.int(1, 3);
      return {
        q: [`The functor $F$ from the chain $${chainTeX(m + 1)}$ to the chain $${chainTeX(m * k + 1)}$ is given by $F(i) = ${k}i$. Which arrow does $F$ send the arrow $${a} \\to ${b > m ? m : b}$ to? Give the source and target of $F$ of that arrow.`, `鎖 $${chainTeX(m + 1)}$ から鎖 $${chainTeX(m * k + 1)}$ への関手 $F$ を $F(i) = ${k}i$ で定めます。$F$ は射 $${a} \\to ${b > m ? m : b}$ をどの射に移しますか。移した射の始域と終域を答えてください。`],
        a: { type: 'tuple', v: [k * a, k * Math.min(b, m)], labels: [['source', '始域'], ['target', '終域']] },
        hint: ['A functor sends the arrow $a \\to b$ to the arrow $F(a) \\to F(b)$.', '関手は射 $a \\to b$ を射 $F(a) \\to F(b)$ に移します。'],
        sol: [[`$F(${a}) = ${k * a}$ and $F(${Math.min(b, m)}) = ${k * Math.min(b, m)}$.`, `$F(${a}) = ${k * a}$、$F(${Math.min(b, m)}) = ${k * Math.min(b, m)}$ です。`], [`So the arrow goes to $${k * a} \\to ${k * Math.min(b, m)}$, which exists because $${k * a} \\le ${k * Math.min(b, m)}$. A functor acts on arrows as well as on objects.`, `したがって射は $${k * a} \\to ${k * Math.min(b, m)}$ に移ります。$${k * a} \\le ${k * Math.min(b, m)}$ なのでこの射が存在します。関手は対象だけでなく射にも作用します。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.int(2, 4), n = r.int(2, 6);
        const v = monoMaps(m, chainRel(m), n, false);
        return {
          q: [`How many functors are there from the chain $${chainTeX(m)}$ (${m} objects) to the chain $${chainTeX(n)}$ (${n} objects)?`, `鎖 $${chainTeX(m)}$（対象 ${m} 個）から鎖 $${chainTeX(n)}$（対象 ${n} 個）への関手はいくつありますか。`],
          a: { type: 'int', v },
          hint: ['Functors between posets are monotone maps. Count non-decreasing sequences $F(0) \\le F(1) \\le \\dots$.', '半順序集合の間の関手は単調写像です。非減少列 $F(0) \\le F(1) \\le \\dots$ を数えます。'],
          sol: [[`A functor is a non-decreasing sequence of ${m} values in $\\{0, \\dots, ${n - 1}\\}$.`, `関手は、$\\{0, \\dots, ${n - 1}\\}$ の値をとる長さ ${m} の非減少列です。`], [`Choosing a multiset of size ${m} from ${n} values gives $\\binom{${n + m - 1}}{${m}} = ${v}$. Collapsing several objects to one is allowed, so these include non-injective functors.`, `${n} 個の値から重複を許して ${m} 個選ぶ方法の数は $\\binom{${n + m - 1}}{${m}} = ${v}$ です。複数の対象を 1 つに潰してもよいので、単射でない関手も含まれます。`]],
        };
      }
      if (form === 1) {
        const n = r.int(3, 8), a = r.int(0, n - 1), b = r.int(0, n - 1);
        const v = b >= a ? b - a + 1 : 0;
        return {
          q: [`A functor $F$ from $0 \\le 1 \\le 2$ to $${chainTeX(n)}$ has $F(0) = ${a}$ and $F(2) = ${b}$. How many choices are there for $F(1)$?`, `関手 $F$ : $0 \\le 1 \\le 2$ → $${chainTeX(n)}$ について、$F(0) = ${a}$、$F(2) = ${b}$ です。$F(1)$ の選び方は何通りですか。`],
          a: { type: 'int', v },
          hint: ['The arrows $0 \\to 1$ and $1 \\to 2$ force $F(0) \\le F(1) \\le F(2)$.', '射 $0 \\to 1$ と $1 \\to 2$ から $F(0) \\le F(1) \\le F(2)$ が従います。'],
          sol: [[`We need $${a} \\le F(1) \\le ${b}$.`, `$${a} \\le F(1) \\le ${b}$ が必要です。`], [v ? `The integers from ${a} to ${b} give ${v} choice${v === 1 ? '' : 's'}.` : `Since $${a} > ${b}$, no value fits: the composite $0 \\to 2$ would have to go to a backwards arrow, so no such functor exists.`, v ? `${a} から ${b} までの整数が ${v} 通りです。` : `$${a} > ${b}$ なので値がありません。合成 $0 \\to 2$ が逆向きの射に移ることになり、そのような関手は存在しません。`]],
        };
      }
      const m = r.int(2, 4), n = r.int(m, 7);
      const v = choose(n, m);
      return {
        q: [`How many functors from the chain with ${m} objects to the chain with ${n} objects are injective on objects?`, `対象が ${m} 個の鎖から対象が ${n} 個の鎖への関手のうち、対象について単射なものはいくつありますか。`],
        a: { type: 'int', v },
        hint: ['An injective monotone map is strictly increasing. Choose which ones are hit.', '単射な単調写像は狭義単調増加です。どの対象が像になるかを選びます。'],
        sol: [[`A strictly increasing map is determined by its set of ${m} values, chosen from ${n}.`, `狭義単調増加な写像は、${n} 個から選んだ ${m} 個の値の集合で決まります。`], [`That is $\\binom{${n}}{${m}} = ${v}$, since the order then fixes which value goes to which object.`, `順序によってどの値がどの対象に対応するかが決まるので、$\\binom{${n}}{${m}} = ${v}$ 通りです。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const po = r.pick(POSETS), n = r.int(2, 4);
        const v = monoMaps(po.n, po.rel, n, false);
        return {
          q: [`Take ${po.en}, viewed as a category. How many functors are there from it to the chain $${chainTeX(n)}$?`, `${po.ja}を圏とみなします。そこから鎖 $${chainTeX(n)}$ への関手はいくつありますか。`],
          a: { type: 'int', v },
          hint: ['Functors are monotone maps. Count assignments of values to elements that respect every relation.', '関手は単調写像です。すべての関係を保つように、各要素に値を割り当てる方法を数えます。'],
          sol: [[`Enumerating all $${n}^{${po.n}} = ${Math.pow(n, po.n)}$ assignments and keeping those with $F(x) \\le F(y)$ whenever $x \\le y$ leaves ${v}.`, `$${n}^{${po.n}} = ${Math.pow(n, po.n)}$ 通りの割り当てをすべて調べ、$x \\le y$ のとき $F(x) \\le F(y)$ となるものを残すと ${v} 通りです。`], [`So there are ${v} functors. The more relations the source has, the fewer functors it admits: the discrete two-point category admits all $${n}^2$.`, `したがって関手は ${v} 個です。始域の関係が多いほど関手は少なくなり、離散的な 2 点の圏ではすべての $${n}^2$ 通りが関手になります。`]],
        };
      }
      const m = r.int(2, 12), n = r.int(2, 12);
      let cnt = 0; for (let x = 0; x < n; x++) if ((m * x) % n === 0) cnt++;
      return {
        q: [`The cyclic group $\\mathbb Z/${m}$ is a category with one object and ${m} arrows (all invertible). How many functors are there from $\\mathbb Z/${m}$ to $\\mathbb Z/${n}$ (that is, group homomorphisms)?`, `巡回群 $\\mathbb Z/${m}$ は、対象が 1 つで射が ${m} 本（すべて可逆）の圏です。$\\mathbb Z/${m}$ から $\\mathbb Z/${n}$ への関手（つまり群準同型）はいくつありますか。`],
        a: { type: 'int', v: cnt },
        hint: ['A functor is determined by where it sends the generator $1$. Which targets $x$ are allowed?', '関手は生成元 $1$ の行き先で決まります。行き先 $x$ として許されるのはどれでしょうか。'],
        sol: [[`The generator must go to some $x \\in \\mathbb Z/${n}$ with $${m}x = 0$, since $1$ added ${m} times is the identity.`, `生成元の行き先 $x \\in \\mathbb Z/${n}$ は、$1$ を ${m} 回合成すると恒等射になるので、$${m}x = 0$ を満たす必要があります。`], [`Counting such $x$ gives ${cnt}, which equals $\\gcd(${m}, ${n}) = ${gcd(m, n)}$. Functors out of a one-object category remember only where the generators go and which relations they keep.`, `そのような $x$ は ${cnt} 個で、$\\gcd(${m}, ${n}) = ${gcd(m, n)}$ に等しくなります。対象が 1 つの圏からの関手は、生成元の行き先と、関係が保たれるかどうかだけで決まります。`]],
      };
    },
  ];

  /* ---------- shared helpers for the newer questions ---------- */
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const X3 = '\\{0,1,2\\}';
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const values = (f, name = 'f') => f.map((y, x) => `$${name}(${x}) = ${y}$`).join(', ');
  const valuesJa = (f, name = 'f') => f.map((y, x) => `$${name}(${x}) = ${y}$`).join('、');
  const sort2 = ([x, y]) => [Math.min(x, y), Math.max(x, y)];
  const monotone = (r, n, top) => range(n).map(() => r.int(0, top)).sort((a, b) => a - b);

  /* ---------- natural transformations ---------- */
  Q['cat-naturality'] = [
    (r) => {
      if (r.chance(0.35)) {
        const a = r.int(2, 4), b = r.int(-2, 3), x0 = r.int(-3, 3), shift = r.chance(0.5);
        const f = (x) => a * x + b;
        const route1 = shift ? [f(x0), f(x0 + 1)] : [f(x0), f(x0)];
        const route2 = shift ? [f(x0), f(x0) + 1] : [f(x0), f(x0)];
        return {
          q: shift
            ? [`Let $f(x) = ${lin(a, b)}$ and $\\eta(x) = (x, x + 1)$ (a candidate natural transformation from the identity to the "squaring" functor $D(X) = X \\times X$, $D(f) = f \\times f$). Compute both routes at $x = ${x0}$: first apply $\\eta$ then $D(f)$, and first apply $f$ then $\\eta$. Give the second coordinates of the two results.`, `$f(x) = ${lin(a, b)}$、$\\eta(x) = (x, x + 1)$ とします（恒等関手から $D(X) = X \\times X$、$D(f) = f \\times f$ で定まる関手への自然変換の候補です）。$x = ${x0}$ で 2 つの道を計算します。$\\eta$ のあとに $D(f)$ を適用する道と、$f$ のあとに $\\eta$ を適用する道です。2 つの結果の第 2 成分を答えてください。`]
            : [`Let $f(x) = ${lin(a, b)}$ and $\\Delta(x) = (x, x)$. Compute both routes at $x = ${x0}$: first $\\Delta$ then $f \\times f$, and first $f$ then $\\Delta$. Give the second coordinates of the two results.`, `$f(x) = ${lin(a, b)}$、$\\Delta(x) = (x, x)$ とします。$x = ${x0}$ で 2 つの道を計算します。$\\Delta$ のあとに $f \\times f$ を適用する道と、$f$ のあとに $\\Delta$ を適用する道です。2 つの結果の第 2 成分を答えてください。`],
          a: { type: 'tuple', v: [route1[1], route2[1]], labels: [['route 1 (copy first)', '道 1（先に複製）'], ['route 2 (map first)', '道 2（先に写像）']] },
          hint: shift ? ['Route 1 gives $(f(x), f(x+1))$. Route 2 gives $(f(x), f(x) + 1)$.', '道 1 は $(f(x), f(x+1))$、道 2 は $(f(x), f(x) + 1)$ です。'] : ['In both routes you are just copying the value $f(x)$.', 'どちらの道も、値 $f(x)$ を複製するだけです。'],
          sol: shift
            ? [[`Route 1: $\\eta(${x0}) = (${x0}, ${x0 + 1})$, then $f \\times f$ gives $(${f(x0)}, ${f(x0 + 1)})$. Route 2: $f(${x0}) = ${f(x0)}$, then $\\eta$ gives $(${f(x0)}, ${f(x0) + 1})$.`, `道 1：$\\eta(${x0}) = (${x0}, ${x0 + 1})$ に $f \\times f$ を適用して $(${f(x0)}, ${f(x0 + 1)})$。道 2：$f(${x0}) = ${f(x0)}$ に $\\eta$ を適用して $(${f(x0)}, ${f(x0) + 1})$。`], [`The second coordinates are ${route1[1]} and ${route2[1]}${route1[1] === route2[1] ? ', which happen to agree here. Naturality needs agreement for every $f$ and every $x$, and this $\\eta$ fails already for $f(x) = 2x$.' : ', which differ, so naturality fails. One disagreement is enough to reject a natural transformation.'}`, `第 2 成分は ${route1[1]} と ${route2[1]} で${route1[1] === route2[1] ? '、ここでは偶然一致します。自然性はすべての $f$ とすべての $x$ で一致することを要求し、この $\\eta$ は $f(x) = 2x$ ですでに失敗します。' : '、一致しないので自然性は成り立ちません。反例が 1 つあれば自然変換でないと言えます。'}`]]
            : [[`Route 1: $(${x0}, ${x0}) \\mapsto (${f(x0)}, ${f(x0)})$. Route 2: $${f(x0)} \\mapsto (${f(x0)}, ${f(x0)})$.`, `道 1：$(${x0}, ${x0}) \\mapsto (${f(x0)}, ${f(x0)})$。道 2：$${f(x0)} \\mapsto (${f(x0)}, ${f(x0)})$ です。`], [`Both second coordinates are ${f(x0)}. For the diagonal this happens for every $f$ and every $x$, because both routes compute $(f(x), f(x))$: that is naturality of $\\Delta$.`, `どちらの第 2 成分も ${f(x0)} です。対角写像では、どの $f$、どの $x$ でも両方の道が $(f(x), f(x))$ を計算するので一致します。これが $\\Delta$ の自然性です。`]],
        };
      }
      const f = range(3).map(() => r.int(0, 2)), [i, j] = r.sample([0, 1, 2], 2), p = [i, j];
      const one = sort2(p).map((x) => f[x]), two = sort2(p.map((x) => f[x])), eq = one[0] === two[0] && one[1] === two[1];
      return {
        q: [`On $${X3}$ let ${values(f)}, and let $s(x, y) = (\\min(x,y), \\max(x,y))$. Starting from $(${i}, ${j})$, go round the square both ways. Give the first coordinate of $(f \\times f)(s(${i}, ${j}))$ and the first coordinate of $s(f(${i}), f(${j}))$.`,
          `$${X3}$ 上で ${valuesJa(f)} とし、$s(x, y) = (\\min(x,y), \\max(x,y))$ とします。$(${i}, ${j})$ から出発して、四角形を 2 通りにたどります。$(f \\times f)(s(${i}, ${j}))$ の第 1 成分と、$s(f(${i}), f(${j}))$ の第 1 成分を答えてください。`],
        a: { type: 'tuple', v: [one[0], two[0]], labels: [['sort first', '先に並べ替え'], ['apply $f$ first', '先に $f$']] },
        hint: ['Do the two operations in the stated order, one step at a time.', '2 つの操作を、書かれた順に 1 つずつ行います。'],
        sol: [[`Sorting first gives $(${sort2(p).join(',')})$, and then $f$ gives $(${one.join(',')})$.`, `先に並べ替えると $(${sort2(p).join(',')})$ で、次に $f$ を適用すると $(${one.join(',')})$ です。`],
          [`Applying $f$ first gives $(${p.map((x) => f[x]).join(',')})$, and then sorting gives $(${two.join(',')})$.`, `先に $f$ を適用すると $(${p.map((x) => f[x]).join(',')})$ で、次に並べ替えると $(${two.join(',')})$ です。`],
          [eq ? 'The routes agree at this element. One agreement is not a proof of naturality.' : 'The routes disagree, so sorting is not natural with respect to this function.', eq ? 'この要素では 2 つの道が一致します。ただし、1 回の一致は自然性の証明にはなりません。' : '2 つの道は一致しません。したがって並べ替えは、この関数について自然ではありません。']],
        set: { eta: 3, f0: f[0], f1: f[1], f2: f[2], i, j },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const n = r.int(3, 9), c = r.int(1, n - 1), g = gcd(n, c), v = n ** g;
        if (v > 5000) return {
          q: [`A function $f : \\mathbb Z/${n} \\to \\mathbb Z/${n}$ makes the square for $x \\mapsto x + 1$ commute, so $f(x + 1) = f(x) + 1$, and $f(0) = ${c}$. Find $f(${n - 1})$, as a number from 0 to ${n - 1}.`, `関数 $f : \\mathbb Z/${n} \\to \\mathbb Z/${n}$ について $x \\mapsto x + 1$ の四角形が可換で、$f(x + 1) = f(x) + 1$ とします。$f(0) = ${c}$ のとき、$f(${n - 1})$ を 0 から ${n - 1} までの数で答えてください。`],
          a: { type: 'int', v: (c + n - 1) % n }, hint: ['Apply the rule repeatedly, starting at 0.', '0 から始めて、規則を繰り返し使います。'],
          sol: [[`Repeating the rule gives $f(x) = ${c} + x$ modulo ${n}.`, `規則を繰り返すと、${n} を法として $f(x) = ${c} + x$ です。`], [`So $f(${n - 1})$ is $${c + n - 1}$ modulo ${n}, that is ${(c + n - 1) % n}. One value decides the whole function.`, `したがって $f(${n - 1})$ は ${n} を法として $${c + n - 1}$、つまり ${(c + n - 1) % n} です。1 つの値が関数全体を決めます。`]] };
        return {
          q: [`Let $\\eta(x) = x + ${c}$ on $\\mathbb Z/${n}$. For how many functions $f : \\mathbb Z/${n} \\to \\mathbb Z/${n}$ does the square commute, that is $f(x + ${c}) = f(x) + ${c}$ for all $x$?`, `$\\mathbb Z/${n}$ 上で $\\eta(x) = x + ${c}$ とします。四角形が可換になる、つまりすべての $x$ で $f(x + ${c}) = f(x) + ${c}$ となる関数 $f : \\mathbb Z/${n} \\to \\mathbb Z/${n}$ はいくつありますか。`],
          a: { type: 'int', v },
          hint: [`How many cycles does $x \\mapsto x + ${c}$ have on $\\mathbb Z/${n}$? The value of $f$ at one point decides it on the whole cycle.`, `$x \\mapsto x + ${c}$ は $\\mathbb Z/${n}$ 上にいくつの巡回をもちますか。1 点での $f$ の値が、その巡回全体での値を決めます。`],
          sol: [[`Adding ${c} splits $\\mathbb Z/${n}$ into $\\gcd(${n}, ${c}) = ${g}$ ${g === 1 ? 'cycle' : 'cycles'} of length ${n / g}.`, `${c} を足す操作は、$\\mathbb Z/${n}$ を長さ ${n / g} の巡回 $\\gcd(${n}, ${c}) = ${g}$ 個に分けます。`],
            [`On each cycle $f$ is fixed by one free value among ${n}, and going round the cycle is consistent because $${n / g} \\cdot ${c}$ is a multiple of ${n}. So there are $${n}^{${g}} = ${v}$ such functions out of $${n}^{${n}}$.`, `各巡回で $f$ は ${n} 通りの自由な値 1 つで決まり、$${n / g} \\cdot ${c}$ が ${n} の倍数なので一周しても矛盾しません。したがって $${n}^{${n}}$ 個のうち $${n}^{${g}} = ${v}$ 個です。`]],
        };
      }
      if (form === 1) {
        const f = range(3).map(() => r.int(0, 2)); let bad = 0;
        for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) { const a = sort2([x, y]).map((z) => f[z]), b = sort2([f[x], f[y]]); if (a[0] !== b[0] || a[1] !== b[1]) bad++; }
        const inv = [[0, 1], [0, 2], [1, 2]].filter(([x, y]) => f[x] > f[y]);
        return {
          q: [`On $${X3}$ let ${values(f)}. Sorting is $s(x, y) = (\\min, \\max)$. At how many of the 9 pairs $(x, y)$ do the two routes $(f \\times f) \\circ s$ and $s \\circ (f \\times f)$ disagree?`, `$${X3}$ 上で ${valuesJa(f)} とします。並べ替えは $s(x, y) = (\\min, \\max)$ です。9 個の組 $(x, y)$ のうち、2 つの道 $(f \\times f) \\circ s$ と $s \\circ (f \\times f)$ が一致しないものはいくつですか。`],
          a: { type: 'int', v: bad },
          hint: ['The routes disagree exactly when $f$ reverses the order of the two entries.', '2 つの道が一致しないのは、$f$ が 2 つの成分の順序を逆にするときだけです。'],
          sol: [[inv.length ? `$f$ reverses the order for ${inv.map(([x, y]) => `$${x} < ${y}$`).join(', ')}.` : '$f$ never reverses an order: it is monotone.', inv.length ? `$f$ が順序を逆にするのは ${inv.map(([x, y]) => `$${x} < ${y}$`).join('、')} です。` : '$f$ は順序を逆にしません。つまり単調です。'],
            [`Each reversal spoils both $(x, y)$ and $(y, x)$, so the count is $2 \\cdot ${inv.length} = ${bad}$. ${bad ? 'One failure is enough to rule out naturality.' : 'The square commutes for this $f$, but not for every $f$.'}`, `1 つの逆転で $(x, y)$ と $(y, x)$ の両方が一致しなくなるので、個数は $2 \\cdot ${inv.length} = ${bad}$ です。${bad ? '1 つの失敗だけで自然性は否定されます。' : 'この $f$ では四角形は可換ですが、すべての $f$ でそうなるわけではありません。'}`]],
          set: { eta: 3, f0: f[0], f1: f[1], f2: f[2] },
        };
      }
      const n = r.int(4, 7), F = monotone(r, 2, n - 1); let v = 0;
      for (let a = F[0]; a < n; a++) for (let b = Math.max(a, F[1]); b < n; b++) v++;
      return {
        q: [`Between posets there is a natural transformation $F \\Rightarrow G$ exactly when $F(x) \\le G(x)$ for all $x$. Let $F$ be the functor from $0 \\le 1$ to $${chainTeX(n)}$ with $F(0) = ${F[0]}$ and $F(1) = ${F[1]}$. How many functors $G$ admit a natural transformation $F \\Rightarrow G$?`, `半順序集合の間では、自然変換 $F \\Rightarrow G$ が存在するのは、すべての $x$ で $F(x) \\le G(x)$ となるときちょうどです。$0 \\le 1$ から $${chainTeX(n)}$ への関手 $F$ を $F(0) = ${F[0]}$、$F(1) = ${F[1]}$ とします。自然変換 $F \\Rightarrow G$ をもつ関手 $G$ はいくつありますか。`],
        a: { type: 'int', v },
        hint: ['$G$ must itself be monotone, and lie above $F$ at both objects.', '$G$ 自身も単調で、しかも 2 つの対象の両方で $F$ 以上でなければなりません。'],
        sol: [[`Count pairs $G(0) \\le G(1) \\le ${n - 1}$ with $G(0) \\ge ${F[0]}$ and $G(1) \\ge ${F[1]}$.`, `$G(0) \\ge ${F[0]}$、$G(1) \\ge ${F[1]}$、$G(0) \\le G(1) \\le ${n - 1}$ を満たす組を数えます。`],
          [`For $G(0) = ${range(n - F[0]).map((k) => k + F[0]).join(', ')}$ the numbers of choices of $G(1)$ are $${range(n - F[0]).map((k) => n - Math.max(k + F[0], F[1])).join(', ')}$, which add up to ${v}. The naturality squares commute by themselves, since a poset has at most one arrow between two objects.`, `$G(0) = ${range(n - F[0]).map((k) => k + F[0]).join(', ')}$ に対する $G(1)$ の選び方は順に $${range(n - F[0]).map((k) => n - Math.max(k + F[0], F[1])).join(', ')}$ 通りで、合計は ${v} です。半順序集合では 2 つの対象の間の射が高々 1 本なので、自然性の四角形は自動的に可換です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.nz(-2, 3), b = r.int(-2, 3);
        return {
          q: [`Let $f(x) = ${terms([[a, 'x^2'], [b, 'x']])}$ and $\\eta(x) = (x, x + 1)$. Along the two routes of the naturality square, the second coordinates are $f(x + 1)$ and $f(x) + 1$. Find their difference $f(x + 1) - f(x) - 1$ as a function of $x$.`, `$f(x) = ${terms([[a, 'x^2'], [b, 'x']])}$、$\\eta(x) = (x, x + 1)$ とします。自然性の四角形の 2 つの道の第 2 成分は $f(x + 1)$ と $f(x) + 1$ です。差 $f(x + 1) - f(x) - 1$ を $x$ の関数として求めてください。`],
          a: { type: 'expr', v: ex(2 * a, a + b - 1), vars: ['x'], dom: { x: [-3, 3] }, lhs: ['$f(x + 1) - f(x) - 1 =$', '$f(x + 1) - f(x) - 1 =$'] },
          hint: ['Expand $f(x + 1)$ and subtract.', '$f(x + 1)$ を展開して引きます。'],
          sol: [[`$f(x + 1) = ${terms([[a, '(x + 1)^2'], [b, '(x + 1)']])} = ${terms([[a, 'x^2'], [2 * a + b, 'x'], [a + b, '']])}$.`, `$f(x + 1) = ${terms([[a, '(x + 1)^2'], [b, '(x + 1)']])} = ${terms([[a, 'x^2'], [2 * a + b, 'x'], [a + b, '']])}$ です。`], [`Subtracting $f(x) + 1$ leaves $${terms([[2 * a, 'x'], [a + b - 1, '']])}$. It is not identically zero (the diagonal-like rule would need it to be), so $\\eta$ is not natural.`, `$f(x) + 1$ を引くと $${terms([[2 * a, 'x'], [a + b - 1, '']])}$ が残ります。これは恒等的には 0 でない（自然変換なら 0 でなければならない）ので、$\\eta$ は自然ではありません。`]],
        };
      }
      if (form === 1) {
        const m = r.int(1, 4), k = r.int(1, 4), v = m ** k;
        return {
          q: [`Let $D_n$ be the functor on sets with $D_n(X) = X^{n}$, the set of $n$-tuples. How many natural transformations $D_{${m}} \\Rightarrow D_{${k}}$ are there?`, `集合の圏上の関手 $D_n$ を $D_n(X) = X^{n}$（$n$ 個組の集合）とします。自然変換 $D_{${m}} \\Rightarrow D_{${k}}$ はいくつありますか。`],
          a: { type: 'int', v },
          hint: ['A natural rule may move, copy or drop entries, but may not look at them. How many ways are there to fill each output slot?', '自然な規則は成分を動かしたり、複製したり、捨てたりできますが、中身を見ることはできません。各出力の位置を埋める方法は何通りありますか。'],
          sol: [[`Apply the rule to the tuple $(1, \\dots, ${m})$ of distinct labels. Its output is ${k === 1 ? 'one label' : `${k} labels`}, and naturality forces every other value.`, `異なる名札の組 $(1, \\dots, ${m})$ に規則を適用します。出力は名札 ${k} 個で、ほかのすべての値は自然性から決まります。`],
            [`Each of the ${plural(k, 'output slot')} copies one of the ${plural(m, 'input slot')}, so there are $${m}^{${k}} = ${v}$. This is the Yoneda lemma, since $D_{${m}}$ is $\\mathrm{Hom}(\\{1,\\dots,${m}\\}, -)$.`, `${k} 個の出力の位置それぞれが ${m} 個の入力の位置の 1 つを写すので、$${m}^{${k}} = ${v}$ 個です。$D_{${m}}$ は $\\mathrm{Hom}(\\{1,\\dots,${m}\\}, -)$ なので、これは米田の補題です。`]],
        };
      }
      const n = r.int(2, 6), k = r.int(2, 5), v = choose(n + k - 1, n);
      return {
        q: [`Let $X = \\{1, \\dots, ${n}\\}$ and $Y = \\{1, \\dots, ${k}\\}$ with their usual order. For how many functions $f : X \\to Y$ does sorting pairs commute with $f \\times f$?`, `通常の順序をもつ $X = \\{1, \\dots, ${n}\\}$ と $Y = \\{1, \\dots, ${k}\\}$ を考えます。組の並べ替えが $f \\times f$ と可換になる関数 $f : X \\to Y$ はいくつありますか。`],
        a: { type: 'int', v },
        hint: ['What must $f$ do to a pair $x < y$ for both routes to agree?', '2 つの道が一致するために、$f$ は $x < y$ の組をどう移さなければなりませんか。'],
        sol: [['For $x < y$ the routes give $(f(x), f(y))$ and the sorted version of it. They agree exactly when $f(x) \\le f(y)$, so $f$ must be monotone.', '$x < y$ のとき、2 つの道は $(f(x), f(y))$ とそれを並べ替えたものを与えます。一致するのは $f(x) \\le f(y)$ のときだけなので、$f$ は単調でなければなりません。'],
          [`Monotone maps are multisets of size ${n} from ${k} values: $\\binom{${n + k - 1}}{${n}} = ${v}$, out of $${k}^{${n}} = ${k ** n}$ functions. Sorting is natural for posets and monotone maps, but not for sets.`, `単調写像は ${k} 個の値からなる大きさ ${n} の重複集合なので $\\binom{${n + k - 1}}{${n}} = ${v}$ 個で、関数は全部で $${k}^{${n}} = ${k ** n}$ 個です。並べ替えは半順序集合と単調写像については自然ですが、集合については自然ではありません。`]],
      };
    },
  ];

  /* ---------- limits and colimits ---------- */
  const glue = (n, pairs) => { const p = range(n), find = (i) => { while (p[i] !== i) i = p[i]; return i; }; let c = n; for (const [a, b] of pairs) { const i = find(a), j = find(b); if (i !== j) { p[i] = j; c--; } } return c; };
  Q['cat-limits'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.int(2, 6), b = r.int(2, 6), t = r.int(0, 1);
        return {
          q: t === 0 ? [`In the category of sets, $A$ has ${a} elements and $B$ has ${b}. How many elements does the product $A \\times B$ have?`, `集合の圏で、$A$ の要素は ${a} 個、$B$ の要素は ${b} 個です。積 $A \\times B$ の要素は何個ですか。`] : [`$A$ has ${a} elements and $B$ has ${b}. For a fixed $a_0 \\in A$, how many elements $(a, b)$ of $A \\times B$ satisfy $\\pi_A(a, b) = a_0$?`, `$A$ の要素は ${a} 個、$B$ の要素は ${b} 個です。$A$ の固定した要素 $a_0$ に対し、$\\pi_A(a, b) = a_0$ を満たす $A \\times B$ の要素 $(a, b)$ はいくつですか。`],
          a: { type: 'int', v: t === 0 ? a * b : b },
          hint: t === 0 ? ['Elements of the product are pairs.', '積の要素は順序対です。'] : ['The first coordinate is pinned to $a_0$; the second is free.', '第 1 成分は $a_0$ に固定され、第 2 成分は自由です。'],
          sol: t === 0 ? [[`A pair picks one element of each: $${a} \\cdot ${b} = ${a * b}$.`, `組は各集合から要素を 1 つずつ選んだものなので、$${a} \\cdot ${b} = ${a * b}$ です。`], ['The projections $\\pi_A$ and $\\pi_B$ read off the two coordinates.', '射影 $\\pi_A$、$\\pi_B$ は 2 つの成分を読み取ります。']] : [[`The elements are $(a_0, b)$ with $b$ any of the ${b} elements of $B$.`, `要素は $(a_0, b)$ の形で、$b$ は $B$ の ${b} 個のどれでもよいです。`], [`So the fiber of $\\pi_A$ over each point has ${b} elements, and ${a} fibers of size ${b} make up the ${a * b} elements of the product.`, `したがって $\\pi_A$ の各点の上のファイバーは ${b} 個の要素をもち、大きさ ${b} のファイバーが ${a} 個で積の ${a * b} 個の要素になります。`]],
        };
      }
      if (form === 1) {
        const al = r.int(-3, 4), be = r.int(1, 3), x0 = r.int(-3, 3);
        return {
          q: [`Let $p(x) = x + ${al < 0 ? '(' + al + ')' : al}$ and $q(x) = ${be === 1 ? '' : be}x^2$ be functions $\\mathbb R \\to \\mathbb R$. The pairing $\\langle p, q \\rangle : \\mathbb R \\to \\mathbb R \\times \\mathbb R$ is the unique map with $\\pi_1 \\circ \\langle p, q \\rangle = p$ and $\\pi_2 \\circ \\langle p, q \\rangle = q$. Find $\\langle p, q \\rangle(${x0})$.`, `$p(x) = x + ${al < 0 ? '(' + al + ')' : al}$、$q(x) = ${be === 1 ? '' : be}x^2$ を $\\mathbb R \\to \\mathbb R$ の関数とします。対 $\\langle p, q \\rangle : \\mathbb R \\to \\mathbb R \\times \\mathbb R$ は、$\\pi_1 \\circ \\langle p, q \\rangle = p$ と $\\pi_2 \\circ \\langle p, q \\rangle = q$ を満たす唯一の写像です。$\\langle p, q \\rangle(${x0})$ を求めてください。`],
          a: { type: 'tuple', v: [x0 + al, be * x0 * x0], labels: [['first coordinate', '第 1 成分'], ['second coordinate', '第 2 成分']] },
          hint: ['The two projections must return $p$ and $q$, which leaves no freedom in the two coordinates.', '2 つの射影が $p$ と $q$ を返さなければならないので、2 つの成分に自由度はありません。'],
          sol: [[`The first coordinate is $p(${x0}) = ${x0 + al}$, and the second is $q(${x0}) = ${be * x0 * x0}$.`, `第 1 成分は $p(${x0}) = ${x0 + al}$、第 2 成分は $q(${x0}) = ${be * x0 * x0}$ です。`], [`So $\\langle p, q \\rangle(${x0}) = (${x0 + al}, ${be * x0 * x0})$. In Set the map is forced to be $x \\mapsto (p(x), q(x))$, which is the "exactly one" in the universal property.`, `したがって $\\langle p, q \\rangle(${x0}) = (${x0 + al}, ${be * x0 * x0})$ です。Set ではこの写像は $x \\mapsto (p(x), q(x))$ に決まってしまい、これが普遍性の「ただ 1 つ」にあたります。`]],
        };
      }
      const n = r.int(0, 5), dir = r.int(0, 1);
      return {
        q: dir === 0 ? [`In the category of sets, how many arrows are there from a set with ${els(n)} to a one-point set $1$?`, `集合の圏で、要素が ${n} 個の集合から 1 点集合 $1$ への射はいくつありますか。`] : [`In the category of sets, how many arrows are there from a one-point set $1$ to a set with ${els(n)}?`, `集合の圏で、1 点集合 $1$ から要素が ${n} 個の集合への射はいくつありますか。`],
        a: { type: 'int', v: dir === 0 ? 1 : n },
        hint: dir === 0 ? ['Each element must go to the single point.', '各要素は唯一の点に移るしかありません。'] : ['The image of the single point is a choice of one element.', '1 点の行き先は、要素を 1 つ選ぶことです。'],
        sol: dir === 0 ? [['Every element is sent to the one point, so there is exactly one such function, even when the set is empty.', 'すべての要素が唯一の点に移るので、そのような関数はちょうど 1 つです。集合が空でも同じです。'], ['That is what "terminal object" means: exactly one arrow from every object.', 'これが「終対象」の意味です。どの対象からもちょうど 1 本の射が出ます。']] : [[`An arrow $1 \\to X$ picks the image of the one point, an element of $X$: ${n} choices.`, `射 $1 \\to X$ は 1 点の行き先、つまり $X$ の要素を選ぶことなので、${n} 通りです。`], ['Elements of a set are the same thing as arrows out of the one-point set. This is how category theory recovers "elements" from arrows.', '集合の要素は、1 点集合から出る射と同じものです。圏論はこうして射から「要素」を取り戻します。']],
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const x = r.int(1, 4), a = r.int(2, 3), b = r.int(2, 3), kind = r.int(0, 2);
        const v = kind === 0 ? Math.pow(a * b, x) : kind === 1 ? Math.pow(b, x) : 1;
        return {
          q: [`Let $|X| = ${x}$, $|A| = ${a}$ and $|B| = ${b}$. ${kind === 0 ? 'How many functions $h : X \\to A \\times B$ are there?' : kind === 1 ? 'Fix a function $p : X \\to A$. How many functions $h : X \\to A \\times B$ satisfy $\\pi_A \\circ h = p$?' : 'Fix functions $p : X \\to A$ and $q : X \\to B$. How many functions $h : X \\to A \\times B$ satisfy both $\\pi_A \\circ h = p$ and $\\pi_B \\circ h = q$?'}`, `$|X| = ${x}$、$|A| = ${a}$、$|B| = ${b}$ とします。${kind === 0 ? '関数 $h : X \\to A \\times B$ はいくつありますか。' : kind === 1 ? '関数 $p : X \\to A$ を固定します。$\\pi_A \\circ h = p$ を満たす関数 $h : X \\to A \\times B$ はいくつありますか。' : '関数 $p : X \\to A$ と $q : X \\to B$ を固定します。$\\pi_A \\circ h = p$ と $\\pi_B \\circ h = q$ をともに満たす関数 $h : X \\to A \\times B$ はいくつありますか。'}`],
          a: { type: 'int', v },
          hint: ['A function $h$ into $A \\times B$ chooses a pair for every element of $X$. Which parts of each pair are already forced?', '$A \\times B$ への関数 $h$ は、$X$ の各要素に対して組を 1 つ選びます。各組のどの部分がすでに決まっているでしょうか。'],
          sol: kind === 0
            ? [[`Each of the ${x} inputs chooses one of $${a} \\cdot ${b} = ${a * b}$ pairs: $${a * b}^{${x}}$.`, `${x} 個の入力それぞれが $${a} \\cdot ${b} = ${a * b}$ 個の組から 1 つを選ぶので $${a * b}^{${x}}$ です。`], [`That is ${v}, which equals $|A|^{${x}} \\cdot |B|^{${x}}$: a map into the product is a pair of maps $(p, q)$, one into each factor.`, `${v} 個で、これは $|A|^{${x}} \\cdot |B|^{${x}}$ に等しくなります。積への写像は、各因子への写像の組 $(p, q)$ です。`]]
            : kind === 1
              ? [[`The first coordinate of each $h(x)$ is forced to be $p(x)$. Only the second coordinate is free: ${b} choices for each of the ${x} inputs.`, `各 $h(x)$ の第 1 成分は $p(x)$ に決まります。自由なのは第 2 成分だけで、${x} 個の入力それぞれに ${b} 通りです。`], [`So there are $${b}^{${x}} = ${v}$ such maps, one for each possible $q : X \\to B$.`, `したがってそのような写像は $${b}^{${x}} = ${v}$ 個で、$q : X \\to B$ の選び方 1 つにつき 1 個です。`]]
              : [[`Both coordinates of every $h(x)$ are forced: $h(x) = (p(x), q(x))$.`, `すべての $h(x)$ の両方の成分が決まり、$h(x) = (p(x), q(x))$ です。`], ['So there is exactly one such map, $\\langle p, q \\rangle$. This is the universal property of the product: existence and uniqueness.', 'したがってそのような写像は $\\langle p, q \\rangle$ ただ 1 つです。これが積の普遍性、つまり存在と一意性です。']],
        };
      }
      if (form === 1) {
      const A = r.int(1, 3), B = r.int(1, 3), X = r.int(2, 3);
      return {
        q: [`The coproduct (disjoint union) $A + B$ of sets with ${A} and ${B} elements has ${A + B} elements. How many functions $A + B \\to X$ are there when $|X| = ${X}$?`, `要素が ${A} 個と ${B} 個の集合 $A$、$B$ の余積（非交和）$A + B$ は ${A + B} 個の要素をもちます。$|X| = ${X}$ のとき、関数 $A + B \\to X$ はいくつありますか。`],
        a: { type: 'int', v: Math.pow(X, A + B) },
        hint: ['Each element of the disjoint union picks an output independently.', '非交和の各要素が、独立に出力を選びます。'],
        sol: [[`There are ${A + B} elements, each with ${X} possible outputs: $${X}^{${A + B}}$.`, `要素は ${A + B} 個で、それぞれ出力が ${X} 通りあるので $${X}^{${A + B}}$ です。`], [`That is ${Math.pow(X, A + B)} $= ${X}^{${A}} \\cdot ${X}^{${B}}$, the number of pairs (a map out of $A$, a map out of $B$). This is the universal property of the coproduct: arrows out of $A + B$ are pairs of arrows.`, `${Math.pow(X, A + B)} $= ${X}^{${A}} \\cdot ${X}^{${B}}$ で、($A$ からの写像, $B$ からの写像) の組の個数に等しくなります。これが余積の普遍性で、$A + B$ から出る射は射の組です。`]],
      };
      }
      const nz = 3, f = range(form === 2 ? 4 : 5).map(() => r.int(0, nz - 1));
      if (form === 2) {
        const g = range(r.int(2, 4)).map(() => r.int(0, nz - 1)), cf = range(nz).map((z) => f.filter((y) => y === z).length), cg = range(nz).map((z) => g.filter((y) => y === z).length), v = cf.reduce((s, x, z) => s + x * cg[z], 0);
        return {
          q: [`Let $f : \\{0,1,2,3\\} \\to ${X3}$ have values $(${f.join(',')})$ and let $g$ on ${g.length} elements have values $(${g.join(',')})$. How many elements does the pullback of $f$ and $g$ have?`, `$f : \\{0,1,2,3\\} \\to ${X3}$ の値を順に $(${f.join(',')})$、${g.length} 個の要素上の $g$ の値を順に $(${g.join(',')})$ とします。$f$ と $g$ の引き戻しの要素は何個ですか。`],
          a: { type: 'int', v },
          hint: ['Count pairs $(x, y)$ with $f(x) = g(y)$, one common value at a time.', '$f(x) = g(y)$ となる組 $(x, y)$ を、共通の値ごとに数えます。'],
          sol: [[`The values 0, 1, 2 are taken $${cf.join(', ')}$ times by $f$ and $${cg.join(', ')}$ times by $g$.`, `値 0、1、2 をとる回数は、$f$ が順に $${cf.join(', ')}$ 回、$g$ が順に $${cg.join(', ')}$ 回です。`], [`Multiply and add: $${cf.map((x, z) => `${x} \\cdot ${cg[z]}`).join(' + ')} = ${v}$. The pullback is a product taken fiber by fiber.`, `掛けて足すと $${cf.map((x, z) => `${x} \\cdot ${cg[z]}`).join(' + ')} = ${v}$ です。引き戻しは、ファイバーごとにとった積です。`]],
          set: { shape: 2 },
        };
      }
      const g = range(5).map(() => r.int(0, nz - 1)), E = range(5).filter((x) => f[x] === g[x]);
      return {
        q: [`Let $f, g : \\{0,1,2,3,4\\} \\to ${X3}$ have values $(${f.join(',')})$ and $(${g.join(',')})$. How many elements does their equalizer have?`, `$f, g : \\{0,1,2,3,4\\} \\to ${X3}$ の値を順に $(${f.join(',')})$、$(${g.join(',')})$ とします。イコライザの要素は何個ですか。`],
        a: { type: 'int', v: E.length },
        hint: ['The equalizer is the subset where the two functions agree.', 'イコライザは、2 つの関数が一致する部分集合です。'],
        sol: [[E.length ? `They agree at $${E.join(', ')}$.` : 'They agree nowhere, so the equalizer is empty.', E.length ? `一致するのは $${E.join(', ')}$ です。` : '一致する要素はないので、イコライザは空集合です。'], [`So the equalizer has ${plural(E.length, 'element')}. A map $h$ into the domain satisfies $f \\circ h = g \\circ h$ exactly when its values lie in this subset.`, `したがってイコライザの要素は ${E.length} 個です。定義域への写像 $h$ が $f \\circ h = g \\circ h$ を満たすのは、値がこの部分集合に入るときちょうどです。`]],
        set: { shape: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.pick([1, 2, 3]), b = r.pick([1, 2, 3].filter((x) => a * x <= 6)), which = r.int(0, 2);
        const n = a * b;
        const Pel = []; for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) Pel.push([i, j]);
        const Qel = []; for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) Qel.push([j, i]);
        let cnt = 0;
        for (const pm of perms(n)) {
          let ok = true;
          for (let k = 0; k < n && ok; k++) {
            const [i, j] = Pel[k], [qj, qi] = Qel[pm[k]];
            if (which === 0 && qi !== i) ok = false;
            if (which === 1 && qj !== j) ok = false;
            if (which === 2 && (qi !== i || qj !== j)) ok = false;
          }
          if (ok) cnt++;
        }
        return {
          q: [`The products $A \\times B$ and $B \\times A$ (with $|A| = ${a}$, $|B| = ${b}$) are isomorphic. Among all ${n}! bijections $\\varphi : A \\times B \\to B \\times A$, how many ${which === 0 ? 'satisfy $\\pi_A \\circ \\varphi = \\pi_A$ (the $A$-coordinate is preserved)' : which === 1 ? 'satisfy $\\pi_B \\circ \\varphi = \\pi_B$ (the $B$-coordinate is preserved)' : 'preserve both coordinates'}?`, `積 $A \\times B$ と $B \\times A$（$|A| = ${a}$、$|B| = ${b}$）は同型です。${n}! 個の全単射 $\\varphi : A \\times B \\to B \\times A$ のうち、${which === 0 ? '$\\pi_A \\circ \\varphi = \\pi_A$（$A$ 成分を保つ）を満たすもの' : which === 1 ? '$\\pi_B \\circ \\varphi = \\pi_B$（$B$ 成分を保つ）を満たすもの' : '両方の成分を保つもの'}はいくつですか。`],
          a: { type: 'int', v: cnt },
          hint: ['Count the bijections that keep the named coordinate fixed: elements with the same coordinate value can be permuted among themselves.', '指定した成分を保つ全単射を数えます。その成分の値が同じ要素どうしは、互いに入れ替えられます。'],
          sol: [[which === 2 ? 'Preserving both coordinates leaves no freedom: $\\varphi(i, j) = (j, i)$ is forced.' : `Keeping one coordinate fixed splits the ${n} elements into ${which === 0 ? a : b} groups of ${which === 0 ? b : a}, and each group may be permuted freely: $(${which === 0 ? b : a}!)^{${which === 0 ? a : b}}$.`, which === 2 ? '両方の成分を保つと自由度はなく、$\\varphi(i, j) = (j, i)$ に決まります。' : `片方の成分を保つと、${n} 個の要素は大きさ ${which === 0 ? b : a} のグループ ${which === 0 ? a : b} 個に分かれ、各グループ内は自由に並べ替えられます。$(${which === 0 ? b : a}!)^{${which === 0 ? a : b}}$ です。`], [`The count is ${cnt}. Only the single bijection compatible with both projections is "the" isomorphism of the universal property: a product is unique up to a unique isomorphism commuting with the projections.`, `個数は ${cnt} です。両方の射影と両立する全単射はただ 1 つで、それが普遍性の同型です。積は、射影と可換な唯一の同型を除いて一意に定まります。`]],
        };
      }
      if (form === 1) {
        const nx = r.int(3, 5), ny = r.int(2, 4), k = r.int(2, 4), f = range(k).map(() => r.int(0, nx - 1)), g = range(k).map(() => r.int(0, ny - 1)), v = glue(nx + ny, f.map((a, i) => [a, nx + g[i]]));
        return {
          q: [`Let $S = \\{0, \\dots, ${k - 1}\\}$, $|X| = ${nx}$ and $|Y| = ${ny}$. The maps $f : S \\to X$ and $g : S \\to Y$ have values $(${f.join(',')})$ and $(${g.join(',')})$. How many elements does the pushout of $X$ and $Y$ over $S$ have?`, `$S = \\{0, \\dots, ${k - 1}\\}$、$|X| = ${nx}$、$|Y| = ${ny}$ とします。$f : S \\to X$ と $g : S \\to Y$ の値は順に $(${f.join(',')})$、$(${g.join(',')})$ です。$S$ 上の $X$ と $Y$ の押し出しの要素は何個ですか。`],
          a: { type: 'int', v },
          hint: ['Start with the disjoint union and glue one pair at a time. A gluing lowers the count only if the two points were still separate.', '非交和から始めて、組を 1 つずつ貼り合わせます。個数が減るのは、2 点がまだ別々だったときだけです。'],
          sol: [[`The disjoint union has $${nx} + ${ny} = ${nx + ny}$ points. The links are ${f.map((a, i) => `$x_{${a}} \\sim y_{${g[i]}}$`).join(', ')}.`, `非交和には $${nx} + ${ny} = ${nx + ny}$ 個の点があります。貼り合わせは ${f.map((a, i) => `$x_{${a}} \\sim y_{${g[i]}}$`).join('、')} です。`],
            [`Of these ${k} links, ${nx + ny - v} ${nx + ny - v === 1 ? 'joins' : 'join'} two separate classes and ${k - (nx + ny - v)} ${k - (nx + ny - v) === 1 ? 'is' : 'are'} already implied. That leaves $${nx + ny} - ${nx + ny - v} = ${v}$ classes.`, `この ${k} 個のうち、別々の類をつなぐのは ${nx + ny - v} 個で、残りの ${k - (nx + ny - v)} 個はすでに従います。したがって類は $${nx + ny} - ${nx + ny - v} = ${v}$ 個です。`]],
          set: { shape: 5 },
        };
      }
      const n = r.int(4, 7), k = r.int(2, 4), t = r.int(2, 3), f = range(k).map(() => r.int(0, n - 1)), g = range(k).map(() => r.int(0, n - 1)), c = glue(n, f.map((a, i) => [a, g[i]])), v = t ** c;
      return {
        q: [`Let $f, g : \\{0,\\dots,${k - 1}\\} \\to \\{0,\\dots,${n - 1}\\}$ have values $(${f.join(',')})$ and $(${g.join(',')})$. How many functions $h$ from $\\{0,\\dots,${n - 1}\\}$ to a set with ${t} elements satisfy $h \\circ f = h \\circ g$?`, `$f, g : \\{0,\\dots,${k - 1}\\} \\to \\{0,\\dots,${n - 1}\\}$ の値を順に $(${f.join(',')})$、$(${g.join(',')})$ とします。$\\{0,\\dots,${n - 1}\\}$ から ${t} 個の要素をもつ集合への関数 $h$ のうち、$h \\circ f = h \\circ g$ を満たすものはいくつありますか。`],
        a: { type: 'int', v },
        hint: ['Such maps are the same as maps out of the coequalizer. How many classes does it have?', 'そのような写像は、コイコライザから出る写像と同じです。類はいくつありますか。'],
        sol: [[`Gluing ${f.map((a, i) => `$${a} \\sim ${g[i]}$`).join(', ')} leaves ${plural(c, 'class').replace('classs', 'classes')}.`, `${f.map((a, i) => `$${a} \\sim ${g[i]}$`).join('、')} を貼り合わせると、類は ${c} 個になります。`], [`$h$ must be constant on each class and is otherwise free, which gives $${t}^{${c}} = ${v}$. This is the universal property of the coequalizer.`, `$h$ は各類の上で一定でなければならず、それ以外は自由なので $${t}^{${c}} = ${v}$ 個です。これがコイコライザの普遍性です。`]],
        set: { shape: 4 },
      };
    },
  ];

  /* ---------- adjunctions ---------- */
  const radj = (F, q) => { let b = -1; F.forEach((v, p) => { if (v <= q) b = p; }); return b; };
  Q['cat-adjunctions'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(2, 9), x = r.int(10, 99), v = Math.floor(x / k);
        return {
          q: [`Multiplication by ${k} is a functor $m \\mapsto ${k}m$ on the poset of integers. Its right adjoint $G$ satisfies $${k}m \\le x \\iff m \\le G(x)$. Find $G(${x})$.`, `${k} 倍する写像 $m \\mapsto ${k}m$ は、整数の半順序集合上の関手です。その右随伴 $G$ は $${k}m \\le x \\iff m \\le G(x)$ を満たします。$G(${x})$ を求めてください。`],
          a: { type: 'int', v }, hint: [`$G(${x})$ is the largest $m$ with $${k}m \\le ${x}$.`, `$G(${x})$ は $${k}m \\le ${x}$ を満たす最大の $m$ です。`],
          sol: [[`$${k} \\cdot ${v} = ${k * v} \\le ${x}$ but $${k} \\cdot ${v + 1} = ${k * (v + 1)} > ${x}$.`, `$${k} \\cdot ${v} = ${k * v} \\le ${x}$ ですが、$${k} \\cdot ${v + 1} = ${k * (v + 1)} > ${x}$ です。`], [`So $G(${x}) = ${v}$: the right adjoint of multiplication is division rounded down.`, `したがって $G(${x}) = ${v}$ です。掛け算の右随伴は、切り捨ての割り算です。`]],
        };
      }
      if (form === 1) {
        const F = [0, ...monotone(r, 4, 8)], q = r.int(0, 8), v = radj(F, q);
        return {
          q: [`A monotone map $F$ from $0 \\le \\dots \\le 4$ to $0 \\le \\dots \\le 8$ has values $(${F.join(',')})$. Find $G(${q})$ for its right adjoint $G$.`, `$0 \\le \\dots \\le 4$ から $0 \\le \\dots \\le 8$ への単調写像 $F$ の値を順に $(${F.join(',')})$ とします。右随伴 $G$ について $G(${q})$ を求めてください。`],
          a: { type: 'int', v }, hint: ['$G(q)$ is the largest $p$ with $F(p) \\le q$.', '$G(q)$ は $F(p) \\le q$ を満たす最大の $p$ です。'],
          sol: [[`The values of $F$ that are at most ${q} are $${F.filter((y) => y <= q).join(', ')}$, taken at $p = ${F.map((y, p) => [y, p]).filter(([y]) => y <= q).map(([, p]) => p).join(', ')}$.`, `${q} 以下の $F$ の値は $${F.filter((y) => y <= q).join(', ')}$ で、$p = ${F.map((y, p) => [y, p]).filter(([y]) => y <= q).map(([, p]) => p).join(', ')}$ でとります。`], [`The largest such $p$ is ${v}, so $G(${q}) = ${v}$.`, `そのような $p$ の最大値は ${v} なので、$G(${q}) = ${v}$ です。`]],
        };
      }
      const x = r.int(1, 3), a = r.int(1, 3), b = r.int(2, 3), v = b ** (x * a);
      return {
        q: [`Let $|X| = ${x}$, $|A| = ${a}$ and $|B| = ${b}$. Currying is a bijection between functions $X \\times A \\to B$ and functions $X \\to B^A$. How many functions are there on each side?`, `$|X| = ${x}$、$|A| = ${a}$、$|B| = ${b}$ とします。カリー化は、関数 $X \\times A \\to B$ と関数 $X \\to B^A$ の間の全単射です。それぞれの側に関数はいくつありますか。`],
        a: { type: 'int', v }, hint: ['Count the left side: one value of $B$ for each pair.', '左側を数えます。各組に $B$ の値が 1 つずつ対応します。'],
        sol: [[`On the left there are $${x} \\cdot ${a} = ${x * a}$ inputs with ${b} choices each: $${b}^{${x * a}} = ${v}$.`, `左側には入力が $${x} \\cdot ${a} = ${x * a}$ 個あり、それぞれ ${b} 通りなので $${b}^{${x * a}} = ${v}$ です。`], [`On the right $|B^A| = ${b ** a}$ and $${b ** a}^{${x}} = ${v}$ as well. This is the adjunction $(-) \\times A \\dashv (-)^A$.`, `右側では $|B^A| = ${b ** a}$ で、やはり $${b ** a}^{${x}} = ${v}$ です。これが随伴 $(-) \\times A \\dashv (-)^A$ です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const F = [0, ...monotone(r, 3, 6)], qs = r.sample([1, 2, 3, 4, 5, 6], 3).sort((x, y) => x - y), v = qs.map((q) => radj(F, q));
        return {
          q: [`The monotone map $F$ from $0 \\le \\dots \\le 3$ to $0 \\le \\dots \\le 6$ has values $(${F.join(',')})$. Find $G(${qs[0]})$, $G(${qs[1]})$ and $G(${qs[2]})$ for its right adjoint $G$.`, `$0 \\le \\dots \\le 3$ から $0 \\le \\dots \\le 6$ への単調写像 $F$ の値を順に $(${F.join(',')})$ とします。右随伴 $G$ について、$G(${qs[0]})$、$G(${qs[1]})$、$G(${qs[2]})$ を求めてください。`],
          a: { type: 'tuple', v, labels: qs.map((q) => `$G(${q})$`) }, hint: ['For each $q$ find the last $p$ whose value is still at most $q$.', '各 $q$ について、値がまだ $q$ 以下である最後の $p$ を探します。'],
          sol: [[`$G(q)$ is the largest $p$ with $F(p) \\le q$, which gives ${qs.map((q, i) => `$G(${q}) = ${v[i]}$`).join(', ')}.`, `$G(q)$ は $F(p) \\le q$ を満たす最大の $p$ なので、${qs.map((q, i) => `$G(${q}) = ${v[i]}$`).join('、')} です。`], ['The values of $G$ are again monotone, as they must be for a functor.', '$G$ の値もやはり単調です。関手であるためには、そうでなければなりません。']],
        };
      }
      if (form === 1) {
        const k = r.int(3, 9), x = r.int(20, 120), v = Math.ceil(x / k);
        return {
          q: [`The functor $m \\mapsto ${k}m$ on the integers also has a left adjoint $H$, with $H(x) \\le m \\iff x \\le ${k}m$. Find $H(${x})$.`, `整数上の関手 $m \\mapsto ${k}m$ には左随伴 $H$ もあり、$H(x) \\le m \\iff x \\le ${k}m$ を満たします。$H(${x})$ を求めてください。`],
          a: { type: 'int', v }, hint: [`$H(${x})$ is the smallest $m$ with $${x} \\le ${k}m$.`, `$H(${x})$ は $${x} \\le ${k}m$ を満たす最小の $m$ です。`],
          sol: [[`$${k} \\cdot ${v - 1} = ${k * (v - 1)} < ${x} \\le ${k * v} = ${k} \\cdot ${v}$.`, `$${k} \\cdot ${v - 1} = ${k * (v - 1)} < ${x} \\le ${k * v} = ${k} \\cdot ${v}$ です。`], [`So $H(${x}) = ${v}$, division rounded up. The same functor has rounding down on its right and rounding up on its left.`, `したがって $H(${x}) = ${v}$ で、切り上げの割り算です。同じ関手の右随伴が切り捨て、左随伴が切り上げになっています。`]],
        };
      }
      const s = r.int(2, 6), d = r.int(2, 7);
      return {
        q: [`The free real vector space on a set $S$ with ${s} elements is $\\mathbb R^{${s}}$. What is the dimension of the space of linear maps from it to a vector space $W$ of dimension ${d}?`, `要素が ${s} 個の集合 $S$ 上の自由な実ベクトル空間は $\\mathbb R^{${s}}$ です。そこから ${d} 次元のベクトル空間 $W$ への線形写像全体の空間は何次元ですか。`],
        a: { type: 'int', v: s * d }, hint: ['A linear map out of a free space is the same as an arbitrary function from $S$ to $W$.', '自由な空間から出る線形写像は、$S$ から $W$ への任意の関数と同じものです。'],
        sol: [[`By the adjunction, linear maps from the free space to $W$ are functions $S \\to W$: one vector for each of the ${s} elements.`, `随伴により、自由な空間から $W$ への線形写像は関数 $S \\to W$、つまり ${s} 個の要素それぞれに 1 つのベクトルを選ぶことです。`], [`Each vector has ${d} coordinates, so the dimension is $${s} \\cdot ${d} = ${s * d}$: the entries of a $${d} \\times ${s}$ matrix.`, `各ベクトルには座標が ${d} 個あるので、次元は $${s} \\cdot ${d} = ${s * d}$ です。これは $${d} \\times ${s}$ 行列の成分の個数です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
      const A = r.int(1, 3), B = r.int(1, 3), Xs = r.int(2, 3);
      const left = Math.pow(Xs, A) * Math.pow(Xs, B);
      return {
        q: [`Let $|A| = ${A}$, $|B| = ${B}$ and $|X| = ${Xs}$. The "exponential" $X^A$ is the set of all functions $A \\to X$. How many elements does $X^A \\times X^B$ have?`, `$|A| = ${A}$、$|B| = ${B}$、$|X| = ${Xs}$ とします。「指数」$X^A$ は、関数 $A \\to X$ の集合です。$X^A \\times X^B$ の要素は何個ですか。`],
        a: { type: 'int', v: left },
        hint: ['Count $X^A$ and $X^B$ separately, then use the product rule.', '$X^A$ と $X^B$ を別々に数え、積の法則を使います。'],
        sol: [[`$|X^A| = ${Xs}^{${A}} = ${Math.pow(Xs, A)}$ and $|X^B| = ${Xs}^{${B}} = ${Math.pow(Xs, B)}$.`, `$|X^A| = ${Xs}^{${A}} = ${Math.pow(Xs, A)}$、$|X^B| = ${Xs}^{${B}} = ${Math.pow(Xs, B)}$ です。`], [`The product has ${left} elements, which is also $|X^{A + B}| = ${Xs}^{${A + B}}$: functions out of a disjoint union are pairs of functions. In category language, $X^A \\times X^B \\cong X^{A + B}$.`, `積の要素は ${left} 個で、これは $|X^{A + B}| = ${Xs}^{${A + B}}$ とも一致します。非交和から出る関数は関数の組です。圏の言葉では $X^A \\times X^B \\cong X^{A + B}$ です。`]],
      };
      }
      if (form === 1) {
        const good = r.chance(0.5), F = [good ? 0 : r.int(1, 3)]; while (F.length < 4) F.push(r.int(F[F.length - 1], 7));
        return {
          q: [`A monotone map $F$ from $0 \\le \\dots \\le 3$ to $0 \\le \\dots \\le 7$ has values $(${F.join(',')})$. Does it have a right adjoint?`, `$0 \\le \\dots \\le 3$ から $0 \\le \\dots \\le 7$ への単調写像 $F$ の値を順に $(${F.join(',')})$ とします。右随伴はありますか。`],
          a: { type: 'choice', v: good ? 0 : 1, opts: [['Yes, because $F(0) = 0$', 'はい。$F(0) = 0$ だからです'], ['No, because $F(0) \\ne 0$', 'いいえ。$F(0) \\ne 0$ だからです'], ['Yes, every monotone map has one', 'はい。どの単調写像にもあります'], ['No, because $F$ is not a bijection', 'いいえ。$F$ が全単射でないからです']] },
          hint: ['Try to compute $G(0)$.', '$G(0)$ を計算してみてください。'],
          sol: [[good ? '$G(q)$ is the largest $p$ with $F(p) \\le q$. Since $F(0) = 0$, such a $p$ exists for every $q$.' : `$G(0)$ would be the largest $p$ with $F(p) \\le 0$, but every value of $F$ is at least ${F[0]}, so there is none.`, good ? '$G(q)$ は $F(p) \\le q$ を満たす最大の $p$ です。$F(0) = 0$ なので、どの $q$ にもそのような $p$ があります。' : `$G(0)$ は $F(p) \\le 0$ を満たす最大の $p$ のはずですが、$F$ の値はすべて ${F[0]} 以上なので、そのような $p$ はありません。`],
            ['In general a left adjoint preserves all colimits. In a finite chain the only colimit that a monotone map can miss is the empty one, the least element.', '一般に、左随伴はすべての余極限を保ちます。有限の鎖の間の単調写像が保ちそこなう余極限は、空の余極限、つまり最小元だけです。']],
        };
      }
      const nx = r.int(5, 7), ny = 3, f = range(nx).map(() => r.int(0, ny - 1)), U = r.sample(range(nx), r.int(nx - 3, nx - 1)).sort((a, b) => a - b);
      const V = range(ny).filter((y) => f.every((z, x) => z !== y || U.includes(x)));
      return {
        q: [`A function $f$ from $\\{0,\\dots,${nx - 1}\\}$ to $${X3}$ has values $(${f.join(',')})$. The preimage functor $f^{-1}$ on subsets has a right adjoint $\\forall_f$, with $f^{-1}(V) \\subseteq U \\iff V \\subseteq \\forall_f(U)$. How many elements does $\\forall_f(\\{${U.join(',')}\\})$ have?`, `$\\{0,\\dots,${nx - 1}\\}$ から $${X3}$ への関数 $f$ の値を順に $(${f.join(',')})$ とします。部分集合の逆像をとる関手 $f^{-1}$ には右随伴 $\\forall_f$ があり、$f^{-1}(V) \\subseteq U \\iff V \\subseteq \\forall_f(U)$ を満たします。$\\forall_f(\\{${U.join(',')}\\})$ の要素は何個ですか。`],
        a: { type: 'int', v: V.length },
        hint: ['Test each $y$ separately with $V = \\{y\\}$: is its whole fiber inside $U$? An empty fiber passes.', '$V = \\{y\\}$ として $y$ を 1 つずつ調べます。ファイバー全体が $U$ に入りますか。空のファイバーは条件を満たします。'],
        sol: [[`The fibers over 0, 1, 2 are ${range(ny).map((y) => `$\\{${range(nx).filter((x) => f[x] === y).join(',')}\\}$`).join(', ')}.`, `0、1、2 の上のファイバーは順に ${range(ny).map((y) => `$\\{${range(nx).filter((x) => f[x] === y).join(',')}\\}$`).join('、')} です。`],
          [`${V.length ? `Those contained in $U$ lie over $${V.join(', ')}$` : 'None of them is contained in $U$'}, so the answer is ${V.length}. This adjoint is "for all", and the left adjoint of $f^{-1}$, the image, is "there exists".`, `${V.length ? `$U$ に含まれるのは $${V.join(', ')}$ の上のファイバー` : '$U$ に含まれるファイバーはないの'}${V.length ? 'なので' : 'で'}、答えは ${V.length} です。この随伴は「すべての」を表し、$f^{-1}$ の左随伴である像は「存在する」を表します。`]],
      };
    },
  ];

  /* ---------- the Yoneda lemma ---------- */
  const GRAPHS = [[4, [[0, 1], [0, 1], [1, 2], [2, 0], [2, 3], [3, 3]]], [4, [[0, 1], [1, 2], [2, 3], [3, 0]]], [4, [[0, 1], [1, 2], [2, 0], [3, 3]]]];
  const randGraph = (r) => { const n = r.int(3, 4), k = r.int(4, 6); return [n, range(k).map(() => [r.int(0, n - 1), r.int(0, n - 1)])]; };
  const listE = (E, sep) => E.map(([a, b]) => `$${a} \\to ${b}$`).join(sep);
  Q['cat-yoneda'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.int(1, 4), k = r.int(1, 3), v = a ** k;
        return {
          q: [`Let $|A| = ${a}$ and let $F(X) = X^{${k}}$ be the functor of ${k === 1 ? 'elements' : `${k}-tuples`} on sets. How many natural transformations $\\mathrm{Hom}(A, -) \\Rightarrow F$ are there?`, `$|A| = ${a}$ とし、集合の圏上の関手 $F(X) = X^{${k}}$ を考えます。自然変換 $\\mathrm{Hom}(A, -) \\Rightarrow F$ はいくつありますか。`],
          a: { type: 'int', v }, hint: ['The Yoneda lemma: they correspond to the elements of $F(A)$.', '米田の補題により、$F(A)$ の要素と対応します。'],
          sol: [[`They are in bijection with $F(A) = A^{${k}}$.`, `$F(A) = A^{${k}}$ と 1 対 1 に対応します。`], [`That set has $${a}^{${k}} = ${v}$ ${v === 1 ? 'element' : 'elements'}. The element belonging to $\\alpha$ is $\\alpha_A(\\mathrm{id}_A)$.`, `この集合の要素は $${a}^{${k}} = ${v}$ 個です。$\\alpha$ に対応する要素は $\\alpha_A(\\mathrm{id}_A)$ です。`]],
        };
      }
      if (form === 1) {
        const [n, E] = randGraph(r), edge = r.chance(0.6);
        return {
          q: [`A graph $G$ has vertices $0, \\dots, ${n - 1}$ and edges ${listE(E, ', ')} (repeated entries are different edges). How many graph maps are there from ${edge ? 'a single edge with its two ends' : 'a single vertex'} into $G$?`, `グラフ $G$ の頂点は $0, \\dots, ${n - 1}$、辺は ${listE(E, '、')} です（同じ表記が 2 回あれば別の辺です）。${edge ? '両端のついた 1 本の辺' : '1 つの頂点'}から $G$ へのグラフの写像はいくつありますか。`],
          a: { type: 'int', v: edge ? E.length : n }, hint: [edge ? 'Once the edge is placed, are its ends still free?' : 'There is no edge to respect.', edge ? '辺を置いたとき、両端にはまだ自由がありますか。' : '保つべき辺はありません。'],
          sol: [[edge ? 'The image of the edge can be any edge of $G$, and the two ends must follow it.' : 'The vertex may go to any vertex.', edge ? '辺の像は $G$ のどの辺でもよく、両端はそれに従います。' : '頂点はどの頂点に移してもかまいません。'], [edge ? `So there are ${E.length}, one for each edge: the Yoneda lemma for graphs.` : `So there are ${n}. A single vertex represents the functor that sends a graph to its set of vertices.`, edge ? `したがって辺ごとに 1 つ、${E.length} 個です。これがグラフについての米田の補題です。` : `したがって ${n} 個です。1 つの頂点は、グラフをその頂点集合に移す関手を表現します。`]],
        };
      }
      const n = r.int(3, 12), g = r.int(1, n - 1), x = r.int(1, n - 1), v = (g + x) % n;
      return {
        q: [`Regard $\\mathbb Z/${n}$ as a category with one object. A natural transformation $\\alpha$ from its Hom functor to itself has $\\alpha(0) = ${g}$. Find $\\alpha(${x})$, as a number from 0 to ${n - 1}.`, `$\\mathbb Z/${n}$ を対象が 1 つの圏とみなします。その Hom 関手から自分自身への自然変換 $\\alpha$ が $\\alpha(0) = ${g}$ を満たすとき、$\\alpha(${x})$ を 0 から ${n - 1} までの数で答えてください。`],
        a: { type: 'int', v }, hint: ['Naturality says $\\alpha(x + y) = x + \\alpha(y)$. Put $y = 0$.', '自然性は $\\alpha(x + y) = x + \\alpha(y)$ ということです。$y = 0$ とします。'],
        sol: [[`With $y = 0$, $\\alpha(${x}) = ${x} + \\alpha(0) = ${x} + ${g} = ${x + g}$.`, `$y = 0$ とすると $\\alpha(${x}) = ${x} + \\alpha(0) = ${x} + ${g} = ${x + g}$ です。`], [`Modulo ${n} this is ${v}. The value at the identity decides $\\alpha$, so there are exactly ${n} such transformations. This is Cayley's theorem.`, `${n} を法とすると ${v} です。単位元での値が $\\alpha$ を決めるので、このような自然変換はちょうど ${n} 個あります。これがケイリーの定理です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const gi = r.int(0, 2), [n, E] = GRAPHS[gi], e = r.int(0, E.length - 1), good = r.chance(0.4), s = good || r.chance(0.4) ? E[e][0] : r.int(0, n - 1), t = good || r.chance(0.4) ? E[e][1] : r.int(0, n - 1);
        const oks = s === E[e][0], okt = t === E[e][1];
        return {
          q: [`A graph has edges ${E.map(([a, b], i) => `$e_${i} : ${a} \\to ${b}$`).join(', ')}. A family sends the generic edge $e$ to $e_${e}$, its source $s$ to $${s}$ and its target $t$ to $${t}$. Is it natural, that is, a graph map?`, `グラフの辺は ${E.map(([a, b], i) => `$e_${i} : ${a} \\to ${b}$`).join('、')} です。ある族は、一般の辺 $e$ を $e_${e}$ に、始点 $s$ を $${s}$ に、終点 $t$ を $${t}$ に移します。これは自然、つまりグラフの写像ですか。`],
          a: { type: 'choice', fixed: true, v: oks && okt ? 0 : !oks && okt ? 1 : oks ? 2 : 3, opts: [['Yes', 'はい'], ['No, only the source is wrong', 'いいえ、始点だけが違います'], ['No, only the target is wrong', 'いいえ、終点だけが違います'], ['No, both ends are wrong', 'いいえ、両端とも違います']] },
          hint: [`Read off the ends of $e_${e}$.`, `$e_${e}$ の両端を読み取ります。`],
          sol: [[`$e_${e}$ runs from $${E[e][0]}$ to $${E[e][1]}$.`, `$e_${e}$ は $${E[e][0]}$ から $${E[e][1]}$ への辺です。`], [oks && okt ? 'Both ends match, so the naturality squares for source and target commute.' : `Naturality requires $(s, t) \\mapsto (${E[e].join(', ')})$, but the family uses $(${s}, ${t})$.`, oks && okt ? '両端が一致するので、始点と終点についての自然性の四角形は可換です。' : `自然性には $(s, t) \\mapsto (${E[e].join(', ')})$ が必要ですが、この族は $(${s}, ${t})$ を使っています。`]],
          set: { graph: gi, e, mode: 1, s, t },
        };
      }
      if (form === 1) {
        const [n, E] = randGraph(r), inn = range(n).map((v) => E.filter(([, b]) => b === v).length), out = range(n).map((v) => E.filter(([a]) => a === v).length), v = inn.reduce((s, x, i) => s + x * out[i], 0);
        return {
          q: [`A graph $G$ on $0, \\dots, ${n - 1}$ has edges ${listE(E, ', ')} (repeated entries are different edges). How many graph maps are there from the path $a \\to b \\to c$ into $G$?`, `頂点 $0, \\dots, ${n - 1}$ をもつグラフ $G$ の辺は ${listE(E, '、')} です（同じ表記が 2 回あれば別の辺です）。道 $a \\to b \\to c$ から $G$ へのグラフの写像はいくつありますか。`],
          a: { type: 'int', v }, hint: ['Choose where the middle vertex $b$ goes, then count edges in and edges out.', '真ん中の頂点 $b$ の行き先を選び、入る辺と出る辺を数えます。'],
          sol: [[`The numbers of edges coming in at $0, \\dots, ${n - 1}$ are $${inn.join(', ')}$, and going out $${out.join(', ')}$.`, `頂点 $0, \\dots, ${n - 1}$ に入る辺の数は $${inn.join(', ')}$、出る辺の数は $${out.join(', ')}$ です。`], [`The count is $${inn.map((x, i) => `${x} \\cdot ${out[i]}`).join(' + ')} = ${v}$. The two edges are glued at $b$, so this is a pullback.`, `個数は $${inn.map((x, i) => `${x} \\cdot ${out[i]}`).join(' + ')} = ${v}$ です。2 本の辺は $b$ で貼り合わされているので、これは引き戻しです。`]],
        };
      }
      const a = r.int(2, 5), b = r.int(1, 4), v = a ** b;
      return {
        q: [`On sets, let $|A| = ${a}$ and $|B| = ${b}$. How many natural transformations $\\mathrm{Hom}(A, -) \\Rightarrow \\mathrm{Hom}(B, -)$ are there?`, `集合の圏で $|A| = ${a}$、$|B| = ${b}$ とします。自然変換 $\\mathrm{Hom}(A, -) \\Rightarrow \\mathrm{Hom}(B, -)$ はいくつありますか。`],
        a: { type: 'int', v }, hint: ['Apply the Yoneda lemma with $F = \\mathrm{Hom}(B, -)$. Watch the direction of the arrows.', '$F = \\mathrm{Hom}(B, -)$ として米田の補題を使います。射の向きに注意してください。'],
        sol: [['They correspond to the elements of $F(A) = \\mathrm{Hom}(B, A)$: the direction is reversed.', '$F(A) = \\mathrm{Hom}(B, A)$ の要素と対応します。向きが逆になります。'], [`There are $|A|^{|B|} = ${a}^{${b}} = ${v}$ functions $B \\to A$, and each acts by composing on the right.`, `関数 $B \\to A$ は $|A|^{|B|} = ${a}^{${b}} = ${v}$ 個あり、それぞれ右から合成することで働きます。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [n, E] = randGraph(r), k = E.length, v = k * n * n - k;
        return {
          q: [`A graph has ${n} vertices and ${k} edges. A family of functions from $y(E)$, one edge $e$ with ends $s$ and $t$, picks an edge for $e$ and vertices for $s$ and $t$, with no condition. How many of these families are not natural?`, `あるグラフには頂点が ${n} 個、辺が ${k} 本あります。1 本の辺 $e$ とその両端 $s$、$t$ からなる $y(E)$ からの関数の族は、条件なしに $e$ の行き先の辺と $s$、$t$ の行き先の頂点を選びます。このうち自然でないものはいくつありますか。`],
          a: { type: 'int', v }, hint: ['Count all families, then subtract the natural ones, which the Yoneda lemma counts.', '族をすべて数え、そこから自然なものを引きます。自然なものの個数は米田の補題でわかります。'],
          sol: [[`There are $${k} \\cdot ${n}^2 = ${k * n * n}$ families in all.`, `族は全部で $${k} \\cdot ${n}^2 = ${k * n * n}$ 個です。`], [`The natural ones correspond to the ${k} edges, so $${k * n * n} - ${k} = ${v}$ are not natural. The shape of the graph does not matter.`, `自然なものは ${k} 本の辺と対応するので、自然でないものは $${k * n * n} - ${k} = ${v}$ 個です。グラフの形には関係しません。`]],
        };
      }
      if (form === 1) {
        const [n, E] = randGraph(r), m = (a, b) => E.filter(([s, t]) => s === a && t === b).length; let v = 0;
        for (const a of range(n)) for (const b of range(n)) for (const c of range(n)) v += m(a, b) * m(b, c) * m(c, a);
        const loops = range(n).reduce((s, a) => s + m(a, a) ** 3, 0);
        return {
          q: [`A graph on $0, \\dots, ${n - 1}$ has edges ${listE(E, ', ')} (repeated entries are different edges). How many graph maps are there from the directed triangle $a \\to b \\to c \\to a$ into it? Vertices may be sent to the same place.`, `頂点 $0, \\dots, ${n - 1}$ をもつグラフの辺は ${listE(E, '、')} です（同じ表記が 2 回あれば別の辺です）。有向三角形 $a \\to b \\to c \\to a$ からこのグラフへの写像はいくつありますか。複数の頂点が同じ場所に移ってもかまいません。`],
          a: { type: 'int', v }, hint: ['Count closed walks of three edges with a marked starting point. A loop walked three times counts once.', '始点を指定した、辺 3 本の閉じた歩道を数えます。ループを 3 回まわる歩道は 1 回と数えます。'],
          sol: [[`A map is a closed walk of length 3 from the image of $a$, so the number is the trace of the cube of the adjacency matrix.`, `写像は $a$ の像から出る長さ 3 の閉じた歩道なので、個数は隣接行列の 3 乗のトレースです。`], [`The trace is ${v}, of which ${loops} ${loops === 1 ? 'stays' : 'stay'} at a single vertex. This number is a probe that the counts of vertices and edges alone cannot replace.`, `トレースは ${v} で、そのうち ${loops} 個は 1 つの頂点にとどまります。この数は、頂点と辺の個数だけでは置き換えられない探り針です。`]],
        };
      }
      const N = r.pick([12, 18, 20, 24, 28, 30, 36, 40, 42, 45, 60]), divs = (m) => range(m).map((i) => i + 1).filter((d) => m % d === 0), D = divs(N), a = r.pick(D.filter((d) => d > 1)), below = divs(a);
      return {
        q: [`In the poset of divisors of ${N} there is an arrow $d \\to x$ exactly when $d \\mid x$. An unknown object $x$ receives an arrow from exactly these objects: $${r.shuffle(below).join(', ')}$. What is $x$?`, `${N} の約数の半順序集合では、$d \\mid x$ のときちょうど 1 本の射 $d \\to x$ があります。未知の対象 $x$ に射をもつ対象は、ちょうど $${r.shuffle(below).join(', ')}$ です。$x$ は何ですか。`],
        a: { type: 'int', v: a }, hint: ['$x$ itself is on the list, because of the identity arrow.', '恒等射があるので、$x$ 自身もこの一覧に入っています。'],
        sol: [['The list contains $x$, and everything on it divides $x$. So $x$ is the element that all the others divide.', '一覧には $x$ が含まれ、載っているものはすべて $x$ を割り切ります。したがって $x$ は、ほかのすべてで割り切れる元です。'], [`That is ${a}. This is the Yoneda principle in a poset: an object is determined by the arrows into it.`, `それは ${a} です。これは半順序集合における米田の原理で、対象はそこへ入る射によって決まります。`]],
      };
    },
  ];
})();
