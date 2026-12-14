'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};

  /* ---------- shared mathematics (independent of the topic module) ---------- */
  const binom = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return Math.round(r); };
  const C2 = (k) => (k * (k - 1)) / 2;
  const mulberry = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const eIdx = (n, i, j) => { if (i > j) [i, j] = [j, i]; return (i * (2 * n - i - 1)) / 2 + (j - i - 1); };
  const monoTri = (n, c) => { let t = 0; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let d = b + 1; d < n; d++) { const x = c[eIdx(n, a, b)]; if (x === c[eIdx(n, a, d)] && x === c[eIdx(n, b, d)]) t++; } return t; };
  const goodmanMin = (n) => binom(n, 3) - Math.floor((n / 2) * Math.floor(((n - 1) / 2) ** 2));
  const expected = (n, k) => binom(n, k) * 2 ** (1 - C2(k));
  const erdos = (k) => { let n = k; while (binom(n + 1, k) < 2 ** (C2(k) - 1)) n++; return n; };
  // the topic's random coloring of {1..n}, mirrored so that "Show in the figure" shows the same coloring
  const vdwRandom = (n, k, seed) => { const rnd = mulberry(seed * 104729 + n * 37 + k); return Array.from({ length: n }, () => (rnd() < 0.5 ? 0 : 1)); };
  const monoAPs = (c, k) => { const n = c.length, out = []; for (let d = 1; (k - 1) * d < n; d++) for (let a = 1; a + (k - 1) * d <= n; a++) { let m = true; for (let j = 1; j < k && m; j++) if (c[a - 1 + j * d] !== c[a - 1]) m = false; if (m) out.push([a, d, c[a - 1]]); } return out; };
  // all progression-free colorings of [m], by depth-first search
  const freeList = (k, m) => { const out = [], col = []; const rec = (p) => { if (p > m) { out.push(col.slice()); return; } for (const c of [0, 1]) { col[p - 1] = c; let bad = false; for (let d = 1; (k - 1) * d < p && !bad; d++) { let s = true; for (let j = 1; j < k && s; j++) if (col[p - 1 - j * d] !== c) s = false; if (s) bad = true; } if (!bad) rec(p + 1); } col.length = p - 1; }; rec(1); return out; };
  const schurFree = (n, weak) => { let c = 0; for (let m = 0; m < 1 << n; m++) { const col = (x) => (m >> (x - 1)) & 1; let good = true; for (let x = 1; x <= n && good; x++) for (let y = weak ? x + 1 : x; x + y <= n && good; y++) if (col(x) === col(y) && col(y) === col(x + y)) good = false; if (good) c++; } return c; };
  const setsTeX = (c, v) => { const a = []; c.forEach((x, i) => { if (x === v) a.push(i + 1); }); return a.length ? `\\{${a.join(',')}\\}` : '\\varnothing'; };
  const W = { 3: 9, 4: 35 };
  const fracTeX = (num, pow) => `\\frac{${num}}{2^{${pow}}}`;

  /* ---------------- ram-party-triangles ---------------- */
  const inParty = (n) => (n === 5 || n === 6 ? { set: { n } } : {});
  Q['ram-party-triangles'] = [
    (r) => {
      const form = r.int(0, 3), n = r.int(4, 15);
      if (form === 0) return {
        q: [`How many edges does the complete graph $K_{${n}}$ have, that is, how many edges must be colored?`, `完全グラフ $K_{${n}}$ には辺が何本ありますか。つまり、何本の辺を塗る必要がありますか。`],
        a: { type: 'int', v: binom(n, 2) },
        hint: ['Every pair of vertices is joined by exactly one edge.', 'どの 2 頂点もちょうど 1 本の辺で結ばれます。'],
        sol: [[`An edge is a choice of 2 of the ${n} vertices, so there are $\\binom{${n}}{2}=\\frac{${n}\\cdot${n - 1}}{2}=${binom(n, 2)}$ edges.`, `辺は ${n} 個の頂点から 2 個を選ぶことなので、$\\binom{${n}}{2}=\\frac{${n}\\cdot${n - 1}}{2}=${binom(n, 2)}$ 本です。`], [`Each of them gets one of two colors independently, which is why there are $2^{${binom(n, 2)}}$ colorings.`, `それぞれが独立に 2 色のどちらかをとるので、塗り分けは $2^{${binom(n, 2)}}$ 通りあります。`]],
        ...inParty(n),
      };
      if (form === 1) return {
        q: [`How many triangles does $K_{${n}}$ contain?`, `$K_{${n}}$ には三角形がいくつ含まれますか。`],
        a: { type: 'int', v: binom(n, 3) },
        hint: ['A triangle is determined by its three vertices.', '三角形は 3 つの頂点で決まります。'],
        sol: [[`Any 3 of the ${n} vertices span a triangle, since all three edges are present.`, `${n} 個の頂点のどの 3 個も、3 本の辺がすべてあるので三角形を張ります。`], [`So there are $\\binom{${n}}{3}=${binom(n, 3)}$ triangles, each of which a coloring may or may not make monochromatic.`, `したがって三角形は $\\binom{${n}}{3}=${binom(n, 3)}$ 個で、塗り分けによって単色になったりならなかったりします。`]],
        ...inParty(n),
      };
      if (form === 2) {
        const rv = r.int(0, n - 1);
        return {
          q: [`In a blue and orange coloring of $K_{${n}}$, a vertex $v$ has $r_v=${rv}$ blue edges. How many orange edges $b_v$ does it have?`, `$K_{${n}}$ の青とオレンジの塗り分けで、頂点 $v$ には青い辺が $r_v=${rv}$ 本あります。オレンジの辺 $b_v$ は何本ですか。`],
          a: { type: 'int', v: n - 1 - rv },
          hint: ['Every vertex of $K_n$ is joined to all the others.', '$K_n$ の各頂点は、ほかのすべての頂点と結ばれています。'],
          sol: [[`$v$ has $n-1=${n - 1}$ edges in all, and each is blue or orange.`, `$v$ の辺は全部で $n-1=${n - 1}$ 本で、どれも青かオレンジです。`], [`So $b_v=${n - 1}-${rv}=${n - 1 - rv}$, and $v$ is a corner with two colors in $r_vb_v=${rv * (n - 1 - rv)}$ triangles.`, `したがって $b_v=${n - 1}-${rv}=${n - 1 - rv}$ で、$v$ は $r_vb_v=${rv * (n - 1 - rv)}$ 個の三角形で 2 色が出会う角になります。`]],
          ...inParty(n),
        };
      }
      const v = Math.ceil((n - 1) / 2);
      return {
        q: [`In any blue and orange coloring of $K_{${n}}$, at least how many of the edges at a given vertex must have the same color?`, `$K_{${n}}$ の青とオレンジのどんな塗り分けでも、ある頂点の辺のうち少なくとも何本は同じ色になりますか。`],
        a: { type: 'int', v },
        hint: ['Pigeonhole: split the edges at the vertex into two color classes.', '鳩の巣原理です。その頂点の辺を 2 つの色に分けます。'],
        sol: [[`The vertex has ${n - 1} edges in two colors. If each color had at most ${v - 1}, there would be at most ${2 * (v - 1)} < ${n - 1} edges.`, `その頂点には 2 色の辺が ${n - 1} 本あります。どちらの色も ${v - 1} 本以下なら、辺は ${2 * (v - 1)} < ${n - 1} 本以下になってしまいます。`], [`So some color has at least $\\lceil ${n - 1}/2\\rceil=${v}$ edges${v >= 3 ? ', enough to start the proof that a monochromatic triangle exists' : ''}.`, `したがってどちらかの色は少なくとも $\\lceil ${n - 1}/2\\rceil=${v}$ 本あります${v >= 3 ? '。これは単色の三角形が存在することの証明を始めるのに十分です' : ''}。`]],
        ...inParty(n),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const n = r.int(5, 7), m = C2(n), c = Array.from({ length: m }, () => (r.chance(0.5) ? 0 : 1));
        const rr = Array(n).fill(0); for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (!c[eIdx(n, i, j)]) { rr[i]++; rr[j]++; }
        const prods = rr.map((x) => x * (n - 1 - x)), S = prods.reduce((s, x) => s + x, 0), v = binom(n, 3) - S / 2;
        return {
          q: [`A coloring of $K_{${n}}$ has blue degrees $r_v=${rr.join(',')}$ at its ${n} vertices. How many monochromatic triangles does it have?`, `$K_{${n}}$ のある塗り分けで、${n} 個の頂点の青い次数は $r_v=${rr.join(',')}$ です。単色の三角形はいくつありますか。`],
          a: { type: 'int', v },
          hint: ['A triangle that is not monochromatic has exactly two vertices where its two edges have different colors. Count those corners with $r_vb_v$.', '単色でない三角形には、2 辺の色が異なる頂点がちょうど 2 つあります。そのような角を $r_vb_v$ で数えます。'],
          sol: [[`With $b_v=${n - 1}-r_v$ the products $r_vb_v$ are $${prods.join(',')}$, summing to $${S}$.`, `$b_v=${n - 1}-r_v$ とすると、積 $r_vb_v$ は $${prods.join(',')}$ で、和は $${S}$ です。`], [`Each non-monochromatic triangle is counted twice, so there are $${S}/2=${S / 2}$ of them.`, `単色でない三角形はそれぞれ 2 回数えられるので、その個数は $${S}/2=${S / 2}$ です。`], [`Goodman's identity: $\\binom{${n}}{3}-${S / 2}=${binom(n, 3)}-${S / 2}=${v}$ triangles are monochromatic (a direct count gives ${monoTri(n, c)}).`, `グッドマンの等式により、単色の三角形は $\\binom{${n}}{3}-${S / 2}=${binom(n, 3)}-${S / 2}=${v}$ 個です（直接数えても ${monoTri(n, c)} 個です）。`]],
          ...inParty(n),
        };
      }
      if (form === 1) {
        const n = r.int(3, 7), m = C2(n);
        return {
          q: [`How many blue and orange colorings of the edges of $K_{${n}}$ are there, counting colorings of labelled vertices as different whenever some edge differs?`, `$K_{${n}}$ の辺の青とオレンジの塗り分けは何通りありますか。頂点には番号が付いていて、どれか 1 本の辺でも色が違えば別の塗り分けと数えます。`],
          a: { type: 'int', v: 2 ** m },
          hint: ['Count the edges first; each is colored independently.', 'まず辺を数えます。各辺は独立に塗られます。'],
          sol: [[`$K_{${n}}$ has $\\binom{${n}}{2}=${m}$ edges, each blue or orange.`, `$K_{${n}}$ には $\\binom{${n}}{2}=${m}$ 本の辺があり、それぞれ青かオレンジです。`], [`So there are $2^{${m}}=${2 ** m}$ colorings${n === 6 ? ', and every one of them has a monochromatic triangle' : n === 5 ? ', of which exactly 12 (the labelled pentagons) avoid monochromatic triangles' : ''}.`, `したがって塗り分けは $2^{${m}}=${2 ** m}$ 通りです${n === 6 ? '。そのすべてに単色の三角形があります' : n === 5 ? '。そのうち単色の三角形を避けるのは、番号付きの五角形にあたるちょうど 12 通りです' : ''}。`]],
          ...inParty(n),
        };
      }
      const n = r.int(5, 12), e = Math.ceil(n / 2), o = Math.floor(n / 2), v = binom(e, 3) + binom(o, 3);
      return {
        q: [`Number the vertices of $K_{${n}}$ by $1,\\dots,${n}$. Color an edge blue when its endpoints have the same parity and orange otherwise. How many monochromatic triangles are there?`, `$K_{${n}}$ の頂点に $1,\\dots,${n}$ と番号を付けます。両端の偶奇が同じ辺を青、違う辺をオレンジに塗ります。単色の三角形はいくつありますか。`],
        a: { type: 'int', v },
        hint: ['The orange edges form a complete bipartite graph between odd and even vertices. Can it contain a triangle?', 'オレンジの辺は奇数の頂点と偶数の頂点の間の完全 2 部グラフをなします。三角形を含みえますか。'],
        sol: [[`Orange edges join odd to even, and a triangle would need an odd cycle in a bipartite graph, so no triangle is orange.`, `オレンジの辺は奇数と偶数を結び、三角形は 2 部グラフの中の奇閉路になってしまうので、オレンジの三角形はありません。`], [`Blue edges form two complete graphs, on the ${e} odd and the ${o} even vertices, with $\\binom{${e}}{3}+\\binom{${o}}{3}=${binom(e, 3)}+${binom(o, 3)}=${v}$ triangles.`, `青い辺は奇数の ${e} 頂点と偶数の ${o} 頂点の上の 2 つの完全グラフで、三角形は $\\binom{${e}}{3}+\\binom{${o}}{3}=${binom(e, 3)}+${binom(o, 3)}=${v}$ 個です。`], [`Goodman's minimum for $K_{${n}}$ is ${goodmanMin(n)}, so this coloring is ${v === goodmanMin(n) ? 'optimal' : 'not optimal'}.`, `$K_{${n}}$ でのグッドマンの最小値は ${goodmanMin(n)} なので、この塗り分けは${v === goodmanMin(n) ? '最適です' : '最適ではありません'}。`]],
        ...(n === 6 ? { set: { n: 6, pattern: 0 } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const n = r.int(4, 14), half = Math.floor(((n - 1) / 2) ** 2), S = Math.floor((n / 2) * half), v = binom(n, 3) - S;
        return {
          q: [`What is the fewest monochromatic triangles that a blue and orange coloring of $K_{${n}}$ can have?`, `$K_{${n}}$ の青とオレンジの塗り分けで、単色の三角形の個数の最小値はいくつですか。`],
          a: { type: 'int', v },
          hint: ['Use Goodman: make every $r_vb_v$ as large as possible, with $r_v+b_v=n-1$.', 'グッドマンの等式を使います。$r_v+b_v=n-1$ のもとで、どの $r_vb_v$ もできるだけ大きくします。'],
          sol: [[`The count is $\\binom{${n}}{3}-\\tfrac12\\sum_v r_vb_v$, and $r_vb_v\\le\\lfloor (${n - 1}/2)^2\\rfloor=${half}$ since $r_v+b_v=${n - 1}$.`, `個数は $\\binom{${n}}{3}-\\tfrac12\\sum_v r_vb_v$ で、$r_v+b_v=${n - 1}$ なので $r_vb_v\\le\\lfloor (${n - 1}/2)^2\\rfloor=${half}$ です。`], [`The number of non-monochromatic triangles is an integer at most $\\lfloor ${n}\\cdot${half}/2\\rfloor=${S}$, and Goodman showed this is attained.`, `単色でない三角形の個数は $\\lfloor ${n}\\cdot${half}/2\\rfloor=${S}$ 以下の整数で、グッドマンはこれが達成されることを示しました。`], [`So at least $\\binom{${n}}{3}-${S}=${binom(n, 3)}-${S}=${v}$ triangles are monochromatic${v === 0 ? `, and $K_{${n}}$ can avoid them altogether` : ''}.`, `したがって少なくとも $\\binom{${n}}{3}-${S}=${binom(n, 3)}-${S}=${v}$ 個の三角形が単色です${v === 0 ? `。$K_{${n}}$ では単色の三角形を完全に避けられます` : ''}。`]],
          ...inParty(n),
        };
      }
      if (form === 1) {
        const c = r.int(2, 5), seq = [3]; for (let i = 2; i <= c; i++) seq.push(i * (seq[i - 2] - 1) + 2);
        const prev = seq[c - 2], v = seq[c - 1];
        return {
          q: [`The pigeonhole proof of $R(3,3)\\le 6$ extends to $c$ colors: a vertex with enough edges has more than $R_{c-1}-1$ of them in one color. Starting from $R_1=3$ and using $R_c\\le c\\,(R_{c-1}-1)+2$, what bound does this give for $R_${c}$, the triangle Ramsey number for ${c} colors?`, `$R(3,3)\\le 6$ の鳩の巣原理による証明は $c$ 色に拡張できます。辺の多い頂点では、ある色の辺が $R_{c-1}-1$ 本より多くなります。$R_1=3$ から始めて $R_c\\le c\\,(R_{c-1}-1)+2$ を使うと、${c} 色の三角形のラムゼー数 $R_${c}$ にはどんな上界が得られますか。`],
          a: { type: 'int', v },
          hint: ['With $c(R_{c-1}-1)+1$ edges at a vertex, one color has $R_{c-1}$ of them; among their far ends either that color closes a triangle or only $c-1$ colors remain.', '頂点に $c(R_{c-1}-1)+1$ 本の辺があれば、ある色が $R_{c-1}$ 本あります。その行き先どうしでは、その色が三角形を閉じるか、残りの $c-1$ 色しか使われないかのどちらかです。'],
          sol: [[`The recursion gives $R_1\\le3$, ${seq.slice(1).map((x, i) => `$R_${i + 2}\\le ${i + 2}(${seq[i]}-1)+2=${x}$`).join(', ')}.`, `漸化式から $R_1\\le3$、${seq.slice(1).map((x, i) => `$R_${i + 2}\\le ${i + 2}(${seq[i]}-1)+2=${x}$`).join('、')} が得られます。`], [`A vertex of $K_{${v}}$ has $${v - 1}=${c}(${prev}-1)+1$ edges, so one color has $${prev}$ of them, and the complete graph on their far ends either uses that color (a triangle with the vertex) or is a $K_{${prev}}$ in ${c - 1} colors.`, `$K_{${v}}$ の頂点には $${v - 1}=${c}(${prev}-1)+1$ 本の辺があるので、ある色が $${prev}$ 本あり、その行き先どうしの完全グラフはその色を使う（頂点と三角形をなす）か、${c - 1} 色の $K_{${prev}}$ になります。`], [`So $R_${c}\\le ${v}$.${c === 3 ? ' Here the bound is exact: $R(3,3,3)=17$.' : c === 2 ? ' This is $R(3,3)\\le6$, which is exact.' : ''}`, `したがって $R_${c}\\le ${v}$ です。${c === 3 ? 'この場合は上界がちょうど正しく、$R(3,3,3)=17$ です。' : c === 2 ? 'これは $R(3,3)\\le6$ で、ちょうど正しい値です。' : ''}`]],
        };
      }
      if (form === 2) {
        const s = r.int(3, 6), t = r.int(3, 6), v = binom(s + t - 2, s - 1);
        return {
          q: [`Using $R(s,t)\\le R(s-1,t)+R(s,t-1)$ with $R(2,t)=t$ and $R(s,2)=s$, what upper bound do you get for $R(${s},${t})$?`, `$R(s,t)\\le R(s-1,t)+R(s,t-1)$ と $R(2,t)=t$、$R(s,2)=s$ を使うと、$R(${s},${t})$ にはどんな上界が得られますか。`],
          a: { type: 'int', v },
          hint: ['The recursion is Pascal\'s rule, so the bound is a binomial coefficient.', 'この漸化式はパスカルの規則なので、上界は二項係数になります。'],
          sol: [[`The boundary values $R(2,t)=t=\\binom{t}{1}$ and $R(s,2)=s=\\binom{s}{s-1}$ match $\\binom{s+t-2}{s-1}$, and Pascal's rule $\\binom{s+t-2}{s-1}=\\binom{s+t-3}{s-2}+\\binom{s+t-3}{s-1}$ matches the recursion.`, `境界値 $R(2,t)=t=\\binom{t}{1}$ と $R(s,2)=s=\\binom{s}{s-1}$ は $\\binom{s+t-2}{s-1}$ に一致し、パスカルの規則 $\\binom{s+t-2}{s-1}=\\binom{s+t-3}{s-2}+\\binom{s+t-3}{s-1}$ は漸化式に一致します。`], [`So $R(${s},${t})\\le\\binom{${s + t - 2}}{${s - 1}}=${v}$ (Erdős and Szekeres, 1935).${s === 3 && t === 3 ? ' For $R(3,3)$ it is exact.' : s + t === 7 ? ' The true value of $R(3,4)$ is 9.' : ''}`, `したがって $R(${s},${t})\\le\\binom{${s + t - 2}}{${s - 1}}=${v}$ です（エルデシュとセケレシュ、1935 年）。${s === 3 && t === 3 ? '$R(3,3)$ ではちょうど正しい値です。' : s + t === 7 ? '$R(3,4)$ の真の値は 9 です。' : ''}`]],
        };
      }
      const n = r.int(3, 8), yes = n <= 5;
      return {
        q: [`Is there a blue and orange coloring of $K_{${n}}$ with no monochromatic triangle?`, `単色の三角形をもたない $K_{${n}}$ の青とオレンジの塗り分けはありますか。`],
        a: { type: 'choice', opts: [['Yes', 'はい'], ['No', 'いいえ']], v: yes ? 0 : 1, fixed: true },
        hint: ['Compare $n$ with $R(3,3)=6$.', '$n$ を $R(3,3)=6$ と比べます。'],
        sol: [[yes ? `$K_{${n}}$ sits inside $K_5$, and the pentagon in one color with the pentagram in the other has no monochromatic triangle, so its restriction to ${n} vertices has none either.` : `$K_{${n}}$ contains $K_6$, and in $K_6$ any vertex has 5 edges, 3 of one color, whose far ends close a triangle of one color or the other.`, yes ? `$K_{${n}}$ は $K_5$ に含まれ、一方の色を五角形、もう一方を五芒星にした塗り分けには単色の三角形がないので、その ${n} 頂点への制限にもありません。` : `$K_{${n}}$ は $K_6$ を含みます。$K_6$ ではどの頂点にも辺が 5 本あって同じ色が 3 本あり、その行き先どうしでどちらかの色の三角形が閉じます。`], [yes ? `So yes, which is why $R(3,3)>5$.` : `So no coloring works, because $R(3,3)=6\\le ${n}$.`, yes ? 'したがって「はい」で、これが $R(3,3)>5$ の理由です。' : `したがってどの塗り分けもうまくいきません。$R(3,3)=6\\le ${n}$ だからです。`]],
        ...(n === 5 ? { set: { n: 5, pattern: 0 } } : n === 6 ? { set: { n: 6 } } : {}),
      };
    },
  ];

  /* ---------------- ram-erdos-random ---------------- */
  const inErdos = (n, k) => (n >= 4 && n <= 30 && k >= 3 && k <= 5 ? { set: { n, k } } : {});
  Q['ram-erdos-random'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(3, 6), m = C2(k), den = 2 ** (m - 1);
        return {
          q: [`Each edge of $K_n$ is colored blue or orange by a fair coin. What is the probability that a fixed set of ${k} vertices spans a monochromatic $K_${k}$?`, `$K_n$ の各辺を公平な硬貨で青かオレンジに塗ります。決まった ${k} 個の頂点が単色の $K_${k}$ を張る確率はいくつですか。`],
          a: { type: 'num', v: 1 / den, show: `\\frac{1}{${den}}` },
          hint: ['Count the edges inside the set; all of them must agree, in either color.', 'その集合の内部の辺を数えます。どちらかの色ですべてがそろう必要があります。'],
          sol: [[`The set spans $\\binom{${k}}{2}=${m}$ edges, all blue with probability $2^{-${m}}$ and all orange with probability $2^{-${m}}$.`, `この集合は $\\binom{${k}}{2}=${m}$ 本の辺を張り、すべて青である確率は $2^{-${m}}$、すべてオレンジである確率も $2^{-${m}}$ です。`], [`So the probability is $2\\cdot 2^{-${m}}=2^{1-${m}}=1/${den}$.`, `したがって確率は $2\\cdot 2^{-${m}}=2^{1-${m}}=1/${den}$ です。`]],
          ...inErdos(r.int(6, 20), k),
        };
      }
      if (form === 1) {
        const n = r.int(6, 30), k = r.int(3, 5);
        return {
          q: [`How many sets of ${k} vertices does $K_{${n}}$ have, each a potential monochromatic $K_${k}$?`, `$K_{${n}}$ には ${k} 個の頂点の集合がいくつありますか。それぞれが単色の $K_${k}$ の候補です。`],
          a: { type: 'int', v: binom(n, k) },
          hint: ['Choose the vertices; the order does not matter.', '頂点を選びます。順序は関係ありません。'],
          sol: [[`The number of ${k}-element subsets of ${n} vertices is $\\binom{${n}}{${k}}$.`, `${n} 個の頂点の ${k} 元部分集合の個数は $\\binom{${n}}{${k}}$ です。`], [`$\\binom{${n}}{${k}}=${binom(n, k)}$, the number of indicator variables summed in the expectation.`, `$\\binom{${n}}{${k}}=${binom(n, k)}$ で、これが期待値で足し合わせる指示変数の個数です。`]],
          ...inErdos(n, k),
        };
      }
      const k = r.int(3, 9);
      return {
        q: [`How many edges must agree in color for a set of ${k} vertices to be a monochromatic $K_${k}$?`, `${k} 個の頂点の集合が単色の $K_${k}$ になるには、何本の辺の色がそろう必要がありますか。`],
        a: { type: 'int', v: C2(k) },
        hint: ['Every pair among the vertices is an edge.', '頂点のどの 2 個の組も辺です。'],
        sol: [[`The ${k} vertices span $\\binom{${k}}{2}=${C2(k)}$ edges.`, `${k} 個の頂点は $\\binom{${k}}{2}=${C2(k)}$ 本の辺を張ります。`], [`This exponent grows like $k^2/2$ while the number of $k$-sets grows only like $n^k$, which is the source of the bound $R(k,k)>2^{k/2}$.`, `この指数は $k^2/2$ のように増え、$k$ 個の集合の数は $n^k$ のようにしか増えません。これが上界 $R(k,k)>2^{k/2}$ の源です。`]],
        ...inErdos(r.int(6, 20), Math.min(5, Math.max(3, k))),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(3, 5), n = r.int(Math.max(5, k + 1), 30), m = C2(k) - 1, v = expected(n, k);
        return {
          q: [`In a uniformly random blue and orange coloring of $K_{${n}}$, what is the expected number of monochromatic $K_${k}$?`, `$K_{${n}}$ の一様にランダムな青とオレンジの塗り分けで、単色の $K_${k}$ の個数の期待値はいくつですか。`],
          a: { type: 'num', v, show: fracTeX(binom(n, k), m) },
          hint: ['Write the count as a sum of indicators, one for each set of $k$ vertices, and use linearity of expectation.', '個数を $k$ 個の頂点の集合ごとの指示変数の和に書き、期待値の線形性を使います。'],
          sol: [[`There are $\\binom{${n}}{${k}}=${binom(n, k)}$ sets of ${k} vertices, each monochromatic with probability $2^{1-\\binom{${k}}{2}}=2^{-${m}}$.`, `${k} 個の頂点の集合は $\\binom{${n}}{${k}}=${binom(n, k)}$ 個あり、それぞれ確率 $2^{1-\\binom{${k}}{2}}=2^{-${m}}$ で単色です。`], [`By linearity, $E=${binom(n, k)}/2^{${m}}\\approx ${v.toPrecision(4)}$, even though overlapping sets are not independent.`, `線形性により $E=${binom(n, k)}/2^{${m}}\\approx ${v.toPrecision(4)}$ です。重なり合う集合が独立でなくてもこれは成り立ちます。`], [v < 1 ? `Since $E<1$, some coloring has none: $R(${k},${k})>${n}$.` : `Since $E\\ge1$, this argument alone says nothing about $R(${k},${k})$ versus ${n}.`, v < 1 ? `$E<1$ なので、単色の $K_${k}$ をもたない塗り分けが存在し、$R(${k},${k})>${n}$ です。` : `$E\\ge1$ なので、この議論だけでは $R(${k},${k})$ と ${n} の大小について何も言えません。`]],
          ...inErdos(n, k),
        };
      }
      if (form === 1) {
        const k = r.int(4, 5), n = r.int(k + 1, k === 4 ? 9 : 14), m = C2(k) - 1, v = expected(n, k), yes = v < 1;
        return {
          q: [`Does the first-moment argument (expected number of monochromatic $K_${k}$ below 1) prove $R(${k},${k})>${n}$?`, `1 次モーメントの議論（単色の $K_${k}$ の個数の期待値が 1 未満）で $R(${k},${k})>${n}$ が証明できますか。`],
          a: { type: 'choice', opts: [['Yes', 'はい'], ['No', 'いいえ']], v: yes ? 0 : 1, fixed: true },
          hint: ['Compute $E=\\binom{n}{k}2^{1-\\binom{k}{2}}$ and compare it with 1.', '$E=\\binom{n}{k}2^{1-\\binom{k}{2}}$ を計算して 1 と比べます。'],
          sol: [[`$E=\\binom{${n}}{${k}}/2^{${m}}=${binom(n, k)}/${2 ** m}\\approx ${v.toPrecision(3)}$.`, `$E=\\binom{${n}}{${k}}/2^{${m}}=${binom(n, k)}/${2 ** m}\\approx ${v.toPrecision(3)}$ です。`], [yes ? `This is below 1, so the count is 0 for some coloring: yes, $R(${k},${k})>${n}$.` : `This is at least 1, so the argument fails here${k === 4 && n < 18 ? `, although $R(4,4)=18$ shows that good colorings of $K_{${n}}$ still exist` : k === 5 ? `, although $R(5,5)\\ge43$ shows that good colorings of $K_{${n}}$ still exist` : ''}.`, yes ? 'これは 1 未満なので、ある塗り分けでは個数が 0 です。したがって「はい」で、$R(' + k + ',' + k + ')>' + n + '$ です。' : `これは 1 以上なので、ここでは議論がうまくいきません${k === 4 && n < 18 ? `。ただし $R(4,4)=18$ なので、$K_{${n}}$ のよい塗り分けは実際には存在します` : k === 5 ? `。ただし $R(5,5)\\ge43$ なので、$K_{${n}}$ のよい塗り分けは実際には存在します` : ''}。`]],
          ...inErdos(n, k),
        };
      }
      const n = r.int(5, 30), v = binom(n, 3) / 4;
      return {
        q: [`What is the expected number of monochromatic triangles in a random blue and orange coloring of $K_{${n}}$?`, `$K_{${n}}$ のランダムな青とオレンジの塗り分けで、単色の三角形の個数の期待値はいくつですか。`],
        a: { type: 'num', v, show: `\\frac{${binom(n, 3)}}{4}` },
        hint: ['A triangle has 3 edges, so it is monochromatic with probability $2\\cdot 2^{-3}$.', '三角形には辺が 3 本あるので、単色である確率は $2\\cdot 2^{-3}$ です。'],
        sol: [[`There are $\\binom{${n}}{3}=${binom(n, 3)}$ triangles, each monochromatic with probability $1/4$.`, `三角形は $\\binom{${n}}{3}=${binom(n, 3)}$ 個あり、それぞれ確率 $1/4$ で単色です。`], [`So $E=${binom(n, 3)}/4=${v}$. Compare Goodman's minimum ${goodmanMin(n)}: a random coloring is about ${(v / Math.max(1, goodmanMin(n))).toFixed(1)} times worse than the best.`, `したがって $E=${binom(n, 3)}/4=${v}$ です。グッドマンの最小値 ${goodmanMin(n)} と比べると、ランダムな塗り分けは最良のものの約 ${(v / Math.max(1, goodmanMin(n))).toFixed(1)} 倍です。`]],
        set: { n, k: 3 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(4, 9), ns = erdos(k), m = C2(k) - 1, lim = 2 ** m;
        return {
          q: [`For $k=${k}$, find the largest $n$ for which $\\binom{n}{${k}}2^{1-\\binom{${k}}{2}}<1$, the lower bound $R(${k},${k})>n$ that Erdős's argument gives.`, `$k=${k}$ のとき、$\\binom{n}{${k}}2^{1-\\binom{${k}}{2}}<1$ となる最大の $n$ を求めてください。これがエルデシュの議論が与える下界 $R(${k},${k})>n$ です。`],
          a: { type: 'int', v: ns },
          hint: [`You need $\\binom{n}{${k}}<2^{${m}}=${lim}$. Increase $n$ until it fails.`, `$\\binom{n}{${k}}<2^{${m}}=${lim}$ が必要です。成り立たなくなるまで $n$ を増やします。`],
          sol: [[`The condition is $\\binom{n}{${k}}<2^{\\binom{${k}}{2}-1}=2^{${m}}=${lim}$.`, `条件は $\\binom{n}{${k}}<2^{\\binom{${k}}{2}-1}=2^{${m}}=${lim}$ です。`], [`$\\binom{${ns}}{${k}}=${binom(ns, k)}<${lim}$ but $\\binom{${ns + 1}}{${k}}=${binom(ns + 1, k)}\\ge ${lim}$.`, `$\\binom{${ns}}{${k}}=${binom(ns, k)}<${lim}$ ですが、$\\binom{${ns + 1}}{${k}}=${binom(ns + 1, k)}\\ge ${lim}$ です。`], [`So $n=${ns}$ and $R(${k},${k})>${ns}$, already above $2^{${k}/2}\\approx ${(2 ** (k / 2)).toFixed(1)}$.`, `したがって $n=${ns}$ で、$R(${k},${k})>${ns}$ です。これはすでに $2^{${k}/2}\\approx ${(2 ** (k / 2)).toFixed(1)}$ を超えています。`]],
          ...(k <= 5 && ns >= 4 ? { set: { k, n: ns } } : {}),
        };
      }
      if (form === 1) {
        const k = r.int(3, 4), m = C2(k) - 1, den = 2 ** m * (k === 3 ? 6 : 24), poly = k === 3 ? 'n(n-1)(n-2)' : 'n(n-1)(n-2)(n-3)';
        return {
          q: [`As a function of $n$, what is the expected number $E(n)$ of monochromatic $K_${k}$ in a random two-coloring of $K_n$? Give a polynomial in $n$.`, `$K_n$ のランダムな 2 色の塗り分けでの単色の $K_${k}$ の個数の期待値 $E(n)$ を、$n$ の関数として求めてください。$n$ の多項式で答えてください。`],
          a: { type: 'expr', v: `${poly}/${den}`, vars: ['n'], dom: { n: [5, 30] }, lhs: ['$E(n)=$', '$E(n)=$'] },
          hint: [`Multiply $\\binom{n}{${k}}$ by the probability $2^{1-\\binom{${k}}{2}}$.`, `$\\binom{n}{${k}}$ に確率 $2^{1-\\binom{${k}}{2}}$ を掛けます。`],
          sol: [[`$\\binom{n}{${k}}=\\frac{${poly}}{${k === 3 ? 6 : 24}}$ and $2^{1-\\binom{${k}}{2}}=2^{-${m}}$.`, `$\\binom{n}{${k}}=\\frac{${poly}}{${k === 3 ? 6 : 24}}$、$2^{1-\\binom{${k}}{2}}=2^{-${m}}$ です。`], [`So $E(n)=\\frac{${poly}}{${den}}$, a polynomial of degree ${k}; it first reaches 1 at $n=${erdos(k) + 1}$.`, `したがって $E(n)=\\frac{${poly}}{${den}}$ で、${k} 次の多項式です。初めて 1 に達するのは $n=${erdos(k) + 1}$ です。`]],
          ...inErdos(Math.max(4, erdos(k) + 1), k),
        };
      }
      const k = r.int(4, 5), n = r.int(k + 1, erdos(k)), m = C2(k) - 1, e = expected(n, k), v = 1 - e;
      return {
        q: [`For $n=${n}$ and $k=${k}$, at least what fraction of all two-colorings of $K_{${n}}$ have no monochromatic $K_${k}$? Give the bound $1-E$ to three decimals.`, `$n=${n}$、$k=${k}$ のとき、$K_{${n}}$ の 2 色の塗り分けのうち、単色の $K_${k}$ をもたないものは少なくともどれだけの割合ですか。下界 $1-E$ を小数第 3 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.0015 },
        hint: ['Markov: the probability that a nonnegative integer count is at least 1 is at most its expectation.', 'マルコフの不等式：非負整数の個数が 1 以上になる確率は、その期待値以下です。'],
        sol: [[`$E=\\binom{${n}}{${k}}/2^{${m}}=${binom(n, k)}/${2 ** m}=${e.toFixed(4)}$.`, `$E=\\binom{${n}}{${k}}/2^{${m}}=${binom(n, k)}/${2 ** m}=${e.toFixed(4)}$ です。`], [`$P(\\text{count}\\ge1)\\le E$, so $P(\\text{count}=0)\\ge 1-E=${v.toFixed(3)}$.`, `$P(\\text{個数}\\ge1)\\le E$ なので、$P(\\text{個数}=0)\\ge 1-E=${v.toFixed(3)}$ です。`], [`Such colorings are therefore ${v > 0.5 ? 'the majority' : 'a positive fraction'}, yet the argument does not point to any particular one.`, `したがってそのような塗り分けは${v > 0.5 ? '多数派' : '正の割合で存在するもの'}ですが、この議論は特定の 1 つを指し示しません。`]],
        ...inErdos(n, k),
      };
    },
  ];

  /* ---------------- ram-arithmetic-progressions ---------------- */
  const CN = [['blue', '青'], ['orange', 'オレンジ']];
  Q['ram-arithmetic-progressions'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(3, 4), n = r.int(9, 36), d = r.int(1, Math.floor((n - 1) / (k - 1))), v = n - (k - 1) * d;
        return {
          q: [`How many ${k}-term arithmetic progressions with common difference $d=${d}$ lie in $\\{1,\\dots,${n}\\}$?`, `公差 $d=${d}$ の ${k} 項等差数列は、$\\{1,\\dots,${n}\\}$ の中にいくつありますか。`],
          a: { type: 'int', v },
          hint: ['The progression is fixed by its first term $a$, and its last term $a+(k-1)d$ must not exceed $n$.', '等差数列は初項 $a$ で決まり、末項 $a+(k-1)d$ は $n$ を超えてはいけません。'],
          sol: [[`The terms are $a,a+${d},\\dots,a+${(k - 1) * d}$, so $1\\le a\\le ${n}-${(k - 1) * d}$.`, `項は $a,a+${d},\\dots,a+${(k - 1) * d}$ なので、$1\\le a\\le ${n}-${(k - 1) * d}$ です。`], [`That gives $${n}-${(k - 1) * d}=${v}$ progressions.`, `したがって等差数列は $${n}-${(k - 1) * d}=${v}$ 個です。`]],
          set: { k, n },
        };
      }
      if (form === 1) {
        const n = r.int(5, 24); let v = 0; for (let d = 1; 2 * d < n; d++) v += n - 2 * d;
        return {
          q: [`How many 3-term arithmetic progressions $a<a+d<a+2d$ (with $d\\ge1$) lie in $\\{1,\\dots,${n}\\}$?`, `$\\{1,\\dots,${n}\\}$ の中に 3 項等差数列 $a<a+d<a+2d$（$d\\ge1$）はいくつありますか。`],
          a: { type: 'int', v },
          hint: ['Sum over the common difference $d$ the number $n-2d$ of possible first terms.', '公差 $d$ ごとに、初項の候補の数 $n-2d$ を足し合わせます。'],
          sol: [[`For each $d$ with $2d<${n}$ there are $${n}-2d$ first terms, for $d=1,\\dots,${Math.floor((n - 1) / 2)}$.`, `$2d<${n}$ を満たす各 $d$ について初項は $${n}-2d$ 個あり、$d=1,\\dots,${Math.floor((n - 1) / 2)}$ です。`], [`The sum is $${Array.from({ length: Math.floor((n - 1) / 2) }, (_, i) => n - 2 * (i + 1)).join('+')}=${v}$, which equals $\\lfloor (${n}-1)^2/4\\rfloor$.`, `和は $${Array.from({ length: Math.floor((n - 1) / 2) }, (_, i) => n - 2 * (i + 1)).join('+')}=${v}$ で、$\\lfloor (${n}-1)^2/4\\rfloor$ に等しくなります。`]],
          ...(n <= 36 ? { set: { k: 3, n } } : {}),
        };
      }
      const k = r.int(3, 4), n = r.int(7, 36), v = Math.floor((n - 1) / (k - 1));
      return {
        q: [`What is the largest common difference of a ${k}-term arithmetic progression inside $\\{1,\\dots,${n}\\}$?`, `$\\{1,\\dots,${n}\\}$ の中の ${k} 項等差数列の公差の最大値はいくつですか。`],
        a: { type: 'int', v },
        hint: ['Start at 1 and fit $k-1$ steps of size $d$ below $n$.', '1 から始めて、大きさ $d$ の $k-1$ 歩を $n$ 以下に収めます。'],
        sol: [[`We need $1+${k - 1}d\\le ${n}$, so $d\\le (${n}-1)/${k - 1}$.`, `$1+${k - 1}d\\le ${n}$ が必要なので、$d\\le (${n}-1)/${k - 1}$ です。`], [`The largest integer is $d=${v}$, the tallest arc the figure can draw.`, `最大の整数は $d=${v}$ で、図に描かれる最も高い弧にあたります。`]],
        set: { k, n },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const n = r.int(7, 13), seed = r.int(1, 40), c = vdwRandom(n, 3, seed), aps = monoAPs(c, 3), v = aps.length;
        const list = aps.slice(0, 6).map(([a, d]) => `(${a},${a + d},${a + 2 * d})`).join(',');
        return {
          q: [`The numbers $1,\\dots,${n}$ are colored with blue $=${setsTeX(c, 0)}$ and orange $=${setsTeX(c, 1)}$. How many monochromatic 3-term arithmetic progressions are there?`, `数 $1,\\dots,${n}$ を、青 $=${setsTeX(c, 0)}$、オレンジ $=${setsTeX(c, 1)}$ と塗ります。単色の 3 項等差数列はいくつありますか。`],
          a: { type: 'int', v },
          hint: ['A 3-term progression $a,b,c$ has $a+c=2b$: for each pair of the same color with even sum, check whether the midpoint has that color too.', '3 項等差数列 $a,b,c$ では $a+c=2b$ です。同じ色の 2 数で和が偶数の組について、中点も同じ色かを調べます。'],
          sol: [[`Check each color class for $x<z$ with $x+z$ even and $(x+z)/2$ in the same class.`, `各色の集合で、$x<z$、$x+z$ が偶数、$(x+z)/2$ も同じ集合、となる組を調べます。`], [v ? `The monochromatic ones are ${list}${aps.length > 6 ? ' and more' : ''}, ${v} in all.` : 'There are none: this coloring is progression-free.', v ? `単色のものは ${list}${aps.length > 6 ? 'など' : ''}で、全部で ${v} 個です。` : '1 つもありません。この塗り分けは等差数列を含みません。']],
          set: { k: 3, n, pattern: 1, seed },
        };
      }
      if (form === 1) {
        const k = r.chance(0.6) ? 3 : 4, m = k === 3 ? r.int(3, 9) : r.int(5, 14), L = freeList(k, m), v = L.length;
        return {
          q: [`How many blue and orange colorings of $\\{1,\\dots,${m}\\}$ contain no monochromatic ${k}-term arithmetic progression?`, `単色の ${k} 項等差数列を含まない $\\{1,\\dots,${m}\\}$ の青とオレンジの塗り分けは何通りありますか。`],
          a: { type: 'int', v },
          hint: ['Color $1,2,3,\\dots$ in turn and abandon a branch as soon as the newest number completes a monochromatic progression.', '$1,2,3,\\dots$ を順に塗り、新しい数が単色の等差数列を完成させたらすぐにその枝を捨てます。'],
          sol: [[`A coloring survives only if no prefix ever closes a monochromatic progression, so a depth-first search over prefixes counts them exactly.`, `塗り分けが残るのは、どの段階でも単色の等差数列を閉じないときだけなので、前から順に塗る深さ優先探索で正確に数えられます。`], [`The search leaves ${v} coloring${v === 1 ? '' : 's'} of $\\{1,\\dots,${m}\\}$${v ? `, half of them blue at 1 by symmetry` : `: so $W(2,${k})\\le ${m}$`}.`, `探索の結果、$\\{1,\\dots,${m}\\}$ の塗り分けは ${v} 通り残ります${v ? '。対称性により、その半分は 1 が青です' : `。したがって $W(2,${k})\\le ${m}$ です`}。`]],
          set: { k, n: m },
        };
      }
      const m = r.int(3, 7), L = freeList(3, m), c = r.pick(L);
      const ok = [0, 1].filter((x) => monoAPs([...c, x], 3).length === 0), v = ok.length;
      return {
        q: [`The coloring blue $=${setsTeX(c, 0)}$, orange $=${setsTeX(c, 1)}$ of $\\{1,\\dots,${m}\\}$ has no monochromatic 3-term progression. In how many of the two colors can $${m + 1}$ be painted without creating one?`, `$\\{1,\\dots,${m}\\}$ の塗り分け 青 $=${setsTeX(c, 0)}$、オレンジ $=${setsTeX(c, 1)}$ には単色の 3 項等差数列がありません。$${m + 1}$ を 2 色のうち何色で塗れば、単色の等差数列を作らずにすみますか。色の数で答えてください。`],
        a: { type: 'int', v },
        hint: [`Look for $a$ and $a+d$ of one color with $a+2d=${m + 1}$.`, `$a+2d=${m + 1}$ となる同じ色の $a$ と $a+d$ を探します。`],
        sol: [[`Painting $${m + 1}$ in a color is forbidden when some $x<y\\le ${m}$ of that color has $2y-x=${m + 1}$.`, `ある色の $x<y\\le ${m}$ で $2y-x=${m + 1}$ となるものがあれば、$${m + 1}$ をその色で塗ることはできません。`], [`Checking both colors, ${v === 2 ? 'both are allowed' : v === 1 ? `only ${CN[ok[0]][0]} is allowed` : 'neither is allowed: this branch of the search dies'}, so the answer is ${v}.`, `両方の色を調べると、${v === 2 ? 'どちらも塗れます' : v === 1 ? `${CN[ok[0]][1]}だけが塗れます` : 'どちらも塗れず、探索のこの枝は行き止まりです'}。したがって答えは ${v} です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const p = r.int(3, 6); let R; do { R = []; for (let i = 0; i < p; i++) if (r.chance(0.5)) R.push(i); } while (R.length === 0 || R.length === p);
        const col = (x) => (R.includes(x % p) ? 0 : 1), N = 40; let best = Infinity, ex = null;
        for (let d = 1; d <= p && best === Infinity; d++) for (let a = 1; a + 2 * d <= N; a++) if (col(a) === col(a + d) && col(a) === col(a + 2 * d)) { best = d; ex = a; break; }
        const resTeX = R.join(',');
        return {
          q: [`Color $1,\\dots,40$ blue when $x\\bmod ${p}\\in\\{${resTeX}\\}$ and orange otherwise. What is the smallest common difference of a monochromatic 3-term arithmetic progression?`, `$1,\\dots,40$ を、$x\\bmod ${p}\\in\\{${resTeX}\\}$ なら青、そうでなければオレンジに塗ります。単色の 3 項等差数列の公差の最小値はいくつですか。`],
          a: { type: 'int', v: best },
          hint: [`A difference of ${p} always works, since $a$, $a+${p}$, $a+${2 * p}$ have the same residue. Check the smaller differences first.`, `公差 ${p} は必ずうまくいきます。$a$、$a+${p}$、$a+${2 * p}$ は同じ剰余をもつからです。まず小さい公差を調べます。`],
          sol: [[`Any coloring with period ${p} has the monochromatic progression $a,a+${p},a+${2 * p}$, so the answer is at most ${p}.`, `周期 ${p} の塗り分けには必ず単色の等差数列 $a,a+${p},a+${2 * p}$ があるので、答えは ${p} 以下です。`], [`Checking $d=1,2,\\dots$ in turn, the first monochromatic one is $${ex},${ex + best},${ex + 2 * best}$, with $d=${best}$.`, `$d=1,2,\\dots$ と順に調べると、最初に見つかる単色のものは $${ex},${ex + best},${ex + 2 * best}$ で、$d=${best}$ です。`]],
        };
      }
      if (form === 1) {
        const weak = r.chance(0.5), n = r.int(2, weak ? 6 : 4), v = schurFree(n, weak);
        return {
          q: [`How many blue and orange colorings of $\\{1,\\dots,${n}\\}$ have no monochromatic solution of $x+y=z$${weak ? ' with $x\\ne y$' : ' (with $x=y$ allowed)'}?`, `$\\{1,\\dots,${n}\\}$ の青とオレンジの塗り分けのうち、$x+y=z$ の単色の解${weak ? '（$x\\ne y$）' : '（$x=y$ も許す）'}をもたないものは何通りありますか。`],
          a: { type: 'int', v },
          hint: [weak ? 'Without $x=y$, $1+1=2$ is not a solution, so 1 and 2 may share a color.' : 'Since $1+1=2$, the numbers 1 and 2 must get different colors.', weak ? '$x=y$ を許さないと $1+1=2$ は解ではないので、1 と 2 は同じ色でもかまいません。' : '$1+1=2$ なので、1 と 2 は違う色でなければなりません。'],
          sol: [[`List the triples $x+y=z\\le ${n}$${weak ? ' with $x<y$' : ''} and discard every coloring that makes one of them monochromatic.`, `$x+y=z\\le ${n}$ となる組${weak ? '（$x<y$）' : ''}を書き出し、そのどれかを単色にする塗り分けを除きます。`], [`${v} of the $2^{${n}}$ colorings survive. ${weak ? 'The largest $n$ with a survivor is 8, the weak Schur number $WS(2)$.' : 'The largest $n$ with a survivor is 4 (blue $\\{1,4\\}$, orange $\\{2,3\\}$), so the Schur number is $S(2)=4$.'}`, `$2^{${n}}$ 通りのうち ${v} 通りが残ります。${weak ? '残るものがある最大の $n$ は 8 で、これが弱シューア数 $WS(2)$ です。' : '残るものがある最大の $n$ は 4（青 $\\{1,4\\}$、オレンジ $\\{2,3\\}$）で、シューア数は $S(2)=4$ です。'}`]],
        };
      }
      if (form === 2) {
        const k = r.int(3, 4), ask = r.int(0, 1), w = W[k], v = ask ? freeList(k, w - 1).length : w;
        return {
          q: [ask ? `$W(2,${k})=${w}$. How many colorings of $\\{1,\\dots,${w - 1}\\}$ avoid a monochromatic ${k}-term arithmetic progression?` : `What is the smallest $n$ such that every blue and orange coloring of $\\{1,\\dots,n\\}$ contains a monochromatic ${k}-term arithmetic progression?`,
            ask ? `$W(2,${k})=${w}$ です。単色の ${k} 項等差数列を避ける $\\{1,\\dots,${w - 1}\\}$ の塗り分けは何通りありますか。` : `$\\{1,\\dots,n\\}$ のどんな青とオレンジの塗り分けにも単色の ${k} 項等差数列が含まれるような、最小の $n$ はいくつですか。`],
          a: { type: 'int', v },
          hint: ['Run the backtracking search in the figure for the two lengths around the threshold.', '図の後戻り探索を、境目の前後の長さで実行します。'],
          sol: [[`The search finds a progression-free coloring of $\\{1,\\dots,${w - 1}\\}$ (for example ${k === 3 ? '$\\{1,2,5,6\\}$ blue' : 'the one in the figure'}) and none of $\\{1,\\dots,${w}\\}$, so $W(2,${k})=${w}$.`, `探索は $\\{1,\\dots,${w - 1}\\}$ の等差数列のない塗り分け（例えば${k === 3 ? ' $\\{1,2,5,6\\}$ を青にしたもの' : '図に示したもの'}）を見つけ、$\\{1,\\dots,${w}\\}$ には見つけないので、$W(2,${k})=${w}$ です。`], [ask ? `At length ${w - 1} exactly ${v} colorings survive, closed under swapping the colors${k === 3 ? ' and under reversal $x\\mapsto 9-x$' : ''}.` : `So the answer is ${w}.`, ask ? `長さ ${w - 1} ではちょうど ${v} 通りが残り、その集まりは色の入れ替え${k === 3 ? 'と反転 $x\\mapsto 9-x$ ' : ''}で閉じています。` : `したがって答えは ${w} です。`]],
          set: { k, n: ask ? w - 1 : w },
        };
      }
      const k = r.int(3, 4), p = r.int(2, 5), N = r.int((k - 1) * p + 3, 36), v = N - (k - 1) * p;
      return {
        q: [`A coloring of $\\{1,\\dots,${N}\\}$ repeats with period ${p}: the color of $x$ depends only on $x\\bmod ${p}$. Exactly how many ${k}-term progressions with common difference ${p} are monochromatic?`, `$\\{1,\\dots,${N}\\}$ の塗り分けが周期 ${p} で繰り返します。つまり $x$ の色は $x\\bmod ${p}$ だけで決まります。公差 ${p} の ${k} 項等差数列のうち、単色のものはちょうどいくつありますか。`],
        a: { type: 'int', v },
        hint: ['All terms of a progression with difference $p$ have the same residue mod $p$.', '公差 $p$ の等差数列の項は、どれも $p$ を法として同じ剰余をもちます。'],
        sol: [[`Every progression $a,a+${p},\\dots,a+${(k - 1) * p}$ stays in one residue class, so all of them are monochromatic whatever the pattern.`, `等差数列 $a,a+${p},\\dots,a+${(k - 1) * p}$ はどれも 1 つの剰余類にとどまるので、模様によらずすべて単色です。`], [`There are $${N}-${(k - 1) * p}=${v}$ of them. This is why a periodic coloring can never witness $W(2,k)>n$ once $n>(k-1)p$.`, `その個数は $${N}-${(k - 1) * p}=${v}$ です。このため、$n>(k-1)p$ になると周期的な塗り分けは $W(2,k)>n$ の証拠になりえません。`]],
        set: p === 2 ? { k, n: N, pattern: 2 } : { k, n: N },
      };
    },
  ];
})();
