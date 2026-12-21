'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const PI = Math.PI;

  /* ---------- homology over the two-element field, from first principles ---------- */
  const rank2 = (M) => {
    if (!M.length || !M[0].length) return 0;
    const a = M.map((r) => r.slice()); let k = 0;
    for (let j = 0; j < a[0].length && k < a.length; j++) {
      const r = a.findIndex((row, i) => i >= k && row[j]); if (r < 0) continue;
      [a[k], a[r]] = [a[r], a[k]];
      for (let i = 0; i < a.length; i++) if (i !== k && a[i][j]) for (let q = j; q < a[i].length; q++) a[i][q] ^= a[k][q];
      k++;
    }
    return k;
  };
  const betti = (nv, E, F) => {
    const d1 = Array.from({ length: nv }, (_, i) => E.map((e) => Number(e.includes(i))));
    const d2 = E.map((e) => F.map((f) => Number(e.every((i) => f.includes(i)))));
    const r1 = rank2(d1), r2 = rank2(d2);
    return [nv - r1, E.length - r1 - r2, F.length - r2, r1, r2];
  };
  const VN = 'abcdefgh';
  const ename = (e) => VN[e[0]] + VN[e[1]];

  // the square of the experiment: stage s has edges ALL_E[0..min(5,s)) and faces ALL_F[0..s-5)
  const ALL_E = [[0, 1], [1, 2], [2, 3], [0, 3], [0, 2]], ALL_F = [[0, 1, 2], [0, 2, 3]];
  const stageCx = (s) => ({ E: ALL_E.slice(0, Math.min(5, s)), F: ALL_F.slice(0, Math.max(0, s - 5)) });

  Q.complex = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const V = r.int(4, 12), c = r.int(1, 3), cap = (V - c + 1) * (V - c) / 2, E = r.int(V - c, Math.min(cap, V - c + 4));
        return {
          q: [`A graph has $V = ${V}$ vertices, $E = ${E}$ edges and $${c}$ connected component${c > 1 ? 's' : ''}. How many independent cycles does it have ($\\beta_1$)?`, `頂点 $V = ${V}$、辺 $E = ${E}$、連結成分 $${c}$ 個のグラフがあります。独立な閉路はいくつありますか（$\\beta_1$）。`],
          a: { type: 'int', v: E - V + c },
          hint: ['With no faces, $\\beta_1 = E - \\operatorname{rank}\\partial_1$ and $\\operatorname{rank}\\partial_1 = V - \\beta_0$.', '面がなければ $\\beta_1 = E - \\operatorname{rank}\\partial_1$ で、$\\operatorname{rank}\\partial_1 = V - \\beta_0$ です。'],
          sol: [[`$\\operatorname{rank}\\partial_1 = V - \\beta_0 = ${V} - ${c} = ${V - c}$: a spanning forest needs that many edges.`, `$\\operatorname{rank}\\partial_1 = V - \\beta_0 = ${V} - ${c} = ${V - c}$ で、全域森にはちょうどこれだけの辺が必要です。`], [`$\\beta_1 = E - \\operatorname{rank}\\partial_1 = ${E} - ${V - c} = ${E - V + c}$: every edge beyond the forest closes one new cycle.`, `$\\beta_1 = E - \\operatorname{rank}\\partial_1 = ${E} - ${V - c} = ${E - V + c}$ です。森を超える辺は1本ごとに新しい閉路を1つ閉じます。`]],
        };
      }
      if (form === 1) {
        const s = r.int(0, 7), { E, F } = stageCx(s), b = betti(4, E, F);
        return {
          q: [`At stage $${s}$ of the construction (${E.length} edge${E.length === 1 ? '' : 's'}${F.length ? `, ${F.length} face${F.length > 1 ? 's' : ''}` : ''}), how many connected components are there ($\\beta_0$)?`, `構成の段階 $${s}$（辺 ${E.length} 本${F.length ? `、面 ${F.length} 枚` : ''}）では、連結成分はいくつありますか（$\\beta_0$）。`],
          a: { type: 'int', v: b[0] },
          hint: ['$\\beta_0 = V - \\operatorname{rank}\\partial_1$; faces play no part.', '$\\beta_0 = V - \\operatorname{rank}\\partial_1$ で、面は関係しません。'],
          sol: [[`The edges so far are ${E.length ? E.map((e) => `$${ename(e)}$`).join(', ') : 'none'}, and $\\operatorname{rank}\\partial_1 = ${b[3]}$.`, `ここまでの辺は ${E.length ? E.map((e) => `$${ename(e)}$`).join('、') : 'ありません'}で、$\\operatorname{rank}\\partial_1 = ${b[3]}$ です。`], [`$\\beta_0 = 4 - ${b[3]} = ${b[0]}$.`, `$\\beta_0 = 4 - ${b[3]} = ${b[0]}$ です。`]],
          set: { stage: s },
        };
      }
      const V = r.int(3, 9);
      return {
        q: [`A connected graph has $${V}$ vertices. What is the rank of its boundary matrix $\\partial_1$ over the two-element field?`, `頂点 $${V}$ 個の連結グラフがあります。2元体上の境界行列 $\\partial_1$ の階数はいくつですか。`],
        a: { type: 'int', v: V - 1 },
        hint: ['The kernel of $\\partial_0$ is everything; what does the image of $\\partial_1$ miss?', '$\\partial_0$ の核は全体です。$\\partial_1$ の像に入らないものは何でしょうか。'],
        sol: [['Each column of $\\partial_1$ has two ones, so every boundary has an even number of vertices: the image lies in the sums of an even number of vertices.', '$\\partial_1$ の各列には 1 が2つあるので、境界はどれも偶数個の頂点の和です。像は偶数個の頂点の和の中にあります。'], [`For a connected graph it is all of that subspace, which has dimension $${V} - 1 = ${V - 1}$. So $\\beta_0 = ${V} - ${V - 1} = 1$.`, `連結グラフでは像はその部分空間全体で、次元は $${V} - 1 = ${V - 1}$ です。よって $\\beta_0 = ${V} - ${V - 1} = 1$ です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const s = r.int(1, 7), { E, F } = stageCx(s), b = betti(4, E, F);
        return {
          q: [`At stage $${s}$ of the square (${E.length} edge${E.length === 1 ? '' : 's'}, ${F.length} face${F.length === 1 ? '' : 's'}), compute $\\beta_1 = E - \\operatorname{rank}\\partial_1 - \\operatorname{rank}\\partial_2$.`, `正方形の段階 $${s}$（辺 ${E.length} 本、面 ${F.length} 枚）で $\\beta_1 = E - \\operatorname{rank}\\partial_1 - \\operatorname{rank}\\partial_2$ を計算してください。`],
          a: { type: 'int', v: b[1] },
          hint: ['Count how many edges join different components (that is the rank of $\\partial_1$) and how many independent face boundaries there are.', '異なる成分をつなぐ辺の数（これが $\\partial_1$ の階数）と、独立な面の境界の数を数えます。'],
          sol: [[`$\\operatorname{rank}\\partial_1 = ${b[3]}$ and $\\operatorname{rank}\\partial_2 = ${b[4]}$.`, `$\\operatorname{rank}\\partial_1 = ${b[3]}$、$\\operatorname{rank}\\partial_2 = ${b[4]}$ です。`], [`$\\beta_1 = ${E.length} - ${b[3]} - ${b[4]} = ${b[1]}$.`, `$\\beta_1 = ${E.length} - ${b[3]} - ${b[4]} = ${b[1]}$ です。`], [b[1] ? `${b[1]} independent loop${b[1] > 1 ? 's' : ''} bound${b[1] > 1 ? '' : 's'} nothing yet.` : 'Every cycle is now a boundary: no holes.', b[1] ? `${b[1]} 個の独立なループがまだ何の境界にもなっていません。` : 'すべての閉路が境界になり、穴はありません。']],
          set: { stage: s },
        };
      }
      if (form === 1) {
        const nv = r.int(4, 6);
        const all = []; for (let i = 0; i < nv; i++) for (let j = i + 1; j < nv; j++) all.push([i, j]);
        const E = r.sample(all, r.int(nv - 1, Math.min(all.length, nv + 3))).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
        const b = betti(nv, E, []);
        return {
          q: [`The graph on vertices $${VN.slice(0, nv).split('').join(', ')}$ has edges $${E.map(ename).join(', ')}$. Find $(\\beta_0, \\beta_1)$.`, `頂点 $${VN.slice(0, nv).split('').join(', ')}$ のグラフの辺は $${E.map(ename).join(', ')}$ です。$(\\beta_0, \\beta_1)$ を求めてください。`],
          a: { type: 'tuple', v: [b[0], b[1]], labels: ['$\\beta_0$', '$\\beta_1$'], tol: 1e-9 },
          hint: ['Find the components first; then $\\beta_1 = E - V + \\beta_0$.', 'まず連結成分を求め、$\\beta_1 = E - V + \\beta_0$ を使います。'],
          sol: [[`Following the edges gives $\\beta_0 = ${b[0]}$ component${b[0] > 1 ? 's' : ''}, so $\\operatorname{rank}\\partial_1 = ${nv} - ${b[0]} = ${b[3]}$.`, `辺をたどると連結成分は $\\beta_0 = ${b[0]}$ 個で、$\\operatorname{rank}\\partial_1 = ${nv} - ${b[0]} = ${b[3]}$ です。`], [`$\\beta_1 = ${E.length} - ${b[3]} = ${b[1]}$.`, `$\\beta_1 = ${E.length} - ${b[3]} = ${b[1]}$ です。`]],
        };
      }
      const which = r.int(0, 2);
      const F = [[[0, 1, 2], [0, 2, 3]], [[0, 1, 2]], [[0, 1, 3], [1, 2, 3]]][which];
      const cnt = new Map(); F.forEach((t) => [[t[0], t[1]], [t[1], t[2]], [t[0], t[2]]].forEach((e) => { const k = ename(e); cnt.set(k, (cnt.get(k) || 0) + 1); }));
      const bd = [...cnt].filter(([, c]) => c % 2).map(([k]) => k).sort();
      return {
        q: [`Over the two-element field, how many edges are in the boundary of the 2-chain $${F.map((t) => t.map((i) => VN[i]).join('')).join(' + ')}$?`, `2元体上で、2-チェイン $${F.map((t) => t.map((i) => VN[i]).join('')).join(' + ')}$ の境界には何本の辺が含まれますか。`],
        a: { type: 'int', v: bd.length },
        hint: ['Add the boundaries of the faces; an edge shared by two faces appears twice and cancels.', '各面の境界を足します。2枚の面が共有する辺は2回現れて打ち消されます。'],
        sol: [[`The face boundaries contribute ${[...cnt].map(([k, c]) => `$${k}$${c > 1 ? ` (${c} times)` : ''}`).join(', ')}.`, `面の境界から ${[...cnt].map(([k, c]) => `$${k}$${c > 1 ? `（${c} 回）` : ''}`).join('、')} が出てきます。`], [`Mod 2 the boundary is $${bd.join(' + ')}$: ${bd.length} edges.${F.length === 2 ? ' The shared edge has cancelled, which is why two faces glued along an edge have a single loop as boundary.' : ''}`, `2を法として境界は $${bd.join(' + ')}$ で、辺は ${bd.length} 本です。${F.length === 2 ? '共有する辺は打ち消されます。辺で貼り合わせた2枚の面の境界が1つのループになるのはこのためです。' : ''}`]],
        set: which === 0 ? { stage: 7 } : which === 1 ? { stage: 6 } : undefined,
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(1, 4), nv = 4;
        const all = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]], tris = [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]].slice(0, k);
        const b = betti(nv, all, tris);
        return {
          q: [`Take the complete graph on four vertices and fill $${k}$ of its four triangles. Find $(\\beta_0, \\beta_1, \\beta_2)$ over the two-element field.`, `4頂点の完全グラフをとり、4枚の三角形のうち $${k}$ 枚を埋めます。2元体上で $(\\beta_0, \\beta_1, \\beta_2)$ を求めてください。`],
          a: { type: 'tuple', v: [b[0], b[1], b[2]], labels: ['$\\beta_0$', '$\\beta_1$', '$\\beta_2$'], tol: 1e-9 },
          hint: ['$K_4$ alone has $\\beta_1 = 6 - 3 = 3$. Each filled triangle kills a cycle, unless its boundary is already a sum of the others.', '$K_4$ だけなら $\\beta_1 = 6 - 3 = 3$ です。埋めた三角形は1つずつ閉路を消しますが、その境界がすでに他の和になっていれば別です。'],
          sol: [[`$\\operatorname{rank}\\partial_1 = 3$, and the ${k} triangle boundar${k > 1 ? 'ies have' : 'y has'} rank $${b[4]}$${k === 4 ? ': the four boundaries sum to zero mod 2, so only three are independent' : ''}.`, `$\\operatorname{rank}\\partial_1 = 3$ で、${k} 枚の三角形の境界の階数は $${b[4]}$ です${k === 4 ? '。4つの境界の和は2を法として 0 なので、独立なのは3つだけです' : ''}。`], [`$\\beta_1 = 6 - 3 - ${b[4]} = ${b[1]}$ and $\\beta_2 = ${k} - ${b[4]} = ${b[2]}$.`, `$\\beta_1 = 6 - 3 - ${b[4]} = ${b[1]}$、$\\beta_2 = ${k} - ${b[4]} = ${b[2]}$ です。`], [k === 4 ? 'All four faces make the hollow tetrahedron, a sphere: the dependency among the faces is the enclosed void, $\\beta_2 = 1$.' : `Check: $\\chi = 4 - 6 + ${k} = ${4 - 6 + k} = ${b[0]} - ${b[1]} + ${b[2]}$.`, k === 4 ? '4枚すべてで中空の四面体、つまり球面になります。面どうしの従属関係が囲まれた空洞 $\\beta_2 = 1$ です。' : `確認：$\\chi = 4 - 6 + ${k} = ${4 - 6 + k} = ${b[0]} - ${b[1]} + ${b[2]}$。`]],
        };
      }
      if (form === 1) {
        return {
          q: ['Write $\\beta_1$ of the complete graph $K_n$ (no faces) as a function of $n$.', '完全グラフ $K_n$（面なし）の $\\beta_1$ を $n$ の関数で表してください。'],
          a: { type: 'expr', v: '(n-1)*(n-2)/2', vars: ['n'], dom: { n: [3, 12] }, lhs: ['$\\beta_1(K_n) =$', '$\\beta_1(K_n) =$'] },
          hint: ['$K_n$ has $n(n-1)/2$ edges and is connected.', '$K_n$ は辺を $n(n-1)/2$ 本もち、連結です。'],
          sol: [['$\\beta_1 = E - V + \\beta_0 = \\tfrac{n(n-1)}{2} - n + 1$.', '$\\beta_1 = E - V + \\beta_0 = \\tfrac{n(n-1)}{2} - n + 1$ です。'], ['This simplifies to $\\tfrac{(n-1)(n-2)}{2}$: the edges among the $n - 1$ vertices other than a hub, each closing a triangle with the hub.', '整理すると $\\tfrac{(n-1)(n-2)}{2}$ です。中心の1頂点以外の $n - 1$ 頂点どうしを結ぶ辺が、それぞれ中心と三角形を閉じます。'], ['In a Vietoris–Rips filtration all of these cycles are born, and almost all are filled by triangles at once; persistence is what tells the few long-lived ones apart.', 'ヴィートリス・リップスのフィルトレーションではこれらの閉路がすべて生まれ、ほとんどはすぐに三角形で埋まります。少数の長く生き残るものを見分けるのがパーシステンスです。']],
        };
      }
      const s = r.int(1, 7), prev = stageCx(s - 1), cur = stageCx(s), b0 = betti(4, prev.E, prev.F), b1 = betti(4, cur.E, cur.F);
      const added = s <= 5 ? `the edge $${ename(ALL_E[s - 1])}$` : `the face $${ALL_F[s - 6].map((i) => VN[i]).join('')}$`;
      const addedJ = s <= 5 ? `辺 $${ename(ALL_E[s - 1])}$` : `面 $${ALL_F[s - 6].map((i) => VN[i]).join('')}$`;
      const opts = [['$\\beta_0$ drops by one', '$\\beta_0$ が1減る'], ['$\\beta_1$ rises by one', '$\\beta_1$ が1増える'], ['$\\beta_1$ drops by one', '$\\beta_1$ が1減る'], ['$\\beta_2$ rises by one', '$\\beta_2$ が1増える']];
      const ans = b1[0] < b0[0] ? 0 : b1[1] > b0[1] ? 1 : b1[1] < b0[1] ? 2 : 3;
      return {
        q: [`Going from stage $${s - 1}$ to stage $${s}$ adds ${added}. What happens to the Betti numbers?`, `段階 $${s - 1}$ から段階 $${s}$ へ進むと${addedJ}が加わります。ベッチ数はどう変わりますか。`],
        a: { type: 'choice', opts, v: ans, fixed: true },
        hint: ['A new $k$-simplex either raises $\\operatorname{rank}\\partial_k$ (it kills a $(k-1)$-cycle) or creates a new $k$-cycle. Never both.', '新しい $k$ 単体は、$\\operatorname{rank}\\partial_k$ を上げる（$(k-1)$ 次の閉路を消す）か、新しい $k$ 次の閉路を作るかのどちらかで、両方は起きません。'],
        sol: [[`Before: $(\\beta_0, \\beta_1, \\beta_2) = (${b0.slice(0, 3).join(', ')})$. After: $(${b1.slice(0, 3).join(', ')})$.`, `前：$(\\beta_0, \\beta_1, \\beta_2) = (${b0.slice(0, 3).join(', ')})$。後：$(${b1.slice(0, 3).join(', ')})$ です。`], [[`The boundary of the new edge joins two different components, so $\\operatorname{rank}\\partial_1$ rises and $\\beta_0$ drops.`, `The new edge's endpoints are already connected, so it closes a cycle and $\\beta_1$ rises.`, `The new face's boundary was a cycle that bounded nothing; now it is a boundary and $\\beta_1$ drops.`, 'The face boundary was already a boundary, so a 2-cycle appears.'][ans], [`新しい辺の境界は異なる2つの成分をつなぐので、$\\operatorname{rank}\\partial_1$ が上がり $\\beta_0$ が減ります。`, '新しい辺の両端はすでにつながっているので閉路が閉じ、$\\beta_1$ が増えます。', '新しい面の境界は何の境界でもない閉路でしたが、境界になったので $\\beta_1$ が減ります。', '面の境界はすでに境界だったので、2次元のサイクルが現れます。'][ans]]],
        set: { stage: s },
      };
    },
  ];

  /* ---------- 2. persistence ---------- */
  function persistence(pts) {
    const m = pts.length, d = (i, j) => Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
    const S = [];
    for (let i = 0; i < m; i++) S.push({ v: 0, dim: 0, key: `${i}`, verts: [i] });
    for (let i = 0; i < m; i++) for (let j = i + 1; j < m; j++) S.push({ v: d(i, j), dim: 1, key: `${i},${j}`, verts: [i, j] });
    for (let i = 0; i < m; i++) for (let j = i + 1; j < m; j++) for (let k = j + 1; k < m; k++) S.push({ v: Math.max(d(i, j), d(i, k), d(j, k)), dim: 2, key: `${i},${j},${k}`, verts: [i, j, k] });
    S.sort((a, b) => a.v - b.v || a.dim - b.dim);
    const idx = new Map(S.map((s, i) => [s.key, i]));
    const cols = S.map((s) => (s.dim === 0 ? [] : s.dim === 1 ? [idx.get(`${s.verts[0]}`), idx.get(`${s.verts[1]}`)] : [idx.get(`${s.verts[0]},${s.verts[1]}`), idx.get(`${s.verts[0]},${s.verts[2]}`), idx.get(`${s.verts[1]},${s.verts[2]}`)]).sort((a, b) => a - b));
    const low = new Map(), bars = [], paired = new Set();
    for (let j = 0; j < S.length; j++) {
      let c = cols[j];
      while (c.length && low.has(c[c.length - 1])) { const o = cols[low.get(c[c.length - 1])], s = new Set(c); o.forEach((x) => (s.has(x) ? s.delete(x) : s.add(x))); c = [...s].sort((a, b) => a - b); }
      cols[j] = c;
      if (c.length) { const i = c[c.length - 1]; low.set(i, j); paired.add(i); paired.add(j); if (S[j].v - S[i].v > 1e-9) bars.push({ dim: S[i].dim, b: S[i].v, d: S[j].v }); }
    }
    S.forEach((s, i) => { if (!paired.has(i) && s.dim === 0) bars.push({ dim: 0, b: 0, d: Infinity }); });
    return bars;
  }
  const ngon = (m) => Array.from({ length: m }, (_, i) => [Math.cos(2 * PI * i / m), Math.sin(2 * PI * i / m)]);
  const chord = (m, k) => 2 * Math.sin(k * PI / m);
  const upStep = (x) => Math.min(2.1, Math.ceil((x + 1e-9) / 0.05) * 0.05);
  const cxAt = (pts, eps) => {
    const m = pts.length, d = (i, j) => Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]), E = [], F = [];
    for (let i = 0; i < m; i++) for (let j = i + 1; j < m; j++) if (d(i, j) <= eps + 1e-9) E.push([i, j]);
    for (let i = 0; i < m; i++) for (let j = i + 1; j < m; j++) for (let k = j + 1; k < m; k++) if (d(i, j) <= eps + 1e-9 && d(i, k) <= eps + 1e-9 && d(j, k) <= eps + 1e-9) F.push([i, j, k]);
    return { E, F, b: betti(m, E, F) };
  };
  Q.filtration = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.int(5, 12), dd = chord(m, 1);
        return {
          q: [`$${m}$ points sit evenly on the unit circle. At which threshold $\\varepsilon$ do neighbouring points first get joined by an edge?`, `$${m}$ 個の点が単位円上に等間隔に並んでいます。隣どうしの点が初めて辺で結ばれる閾値 $\\varepsilon$ はいくつですか。`],
          a: { type: 'num', v: dd, tol: 0.002 },
          hint: ['Disks of diameter $\\varepsilon$ touch when the distance between centres is $\\varepsilon$.', '直径 $\\varepsilon$ の円板は、中心間の距離が $\\varepsilon$ のときに触れ合います。'],
          sol: [[`Neighbours subtend $2\\pi/${m}$ at the centre, so their distance is the chord $2\\sin(\\pi/${m}) = ${n(dd, 4)}$.`, `隣どうしの点は中心角 $2\\pi/${m}$ をなすので、距離は弦の長さ $2\\sin(\\pi/${m}) = ${n(dd, 4)}$ です。`], [`At $\\varepsilon = ${n(dd, 3)}$ all $${m}$ edges appear at once: the components merge and a loop is born.`, `$\\varepsilon = ${n(dd, 3)}$ で $${m}$ 本の辺が一斉に現れ、連結成分が合流してループが生まれます。`]],
          set: m === 8 ? { eps: upStep(dd) } : undefined,
        };
      }
      if (form === 1) {
        const m = r.int(4, 12);
        return {
          q: [`A cloud of $${m}$ distinct points is filtered by the Vietoris–Rips complex. How many $H_0$ bars does the barcode have, counting the one that never dies?`, `相異なる $${m}$ 点の点群をヴィートリス・リップス複体でフィルトレーションします。決して消えない1本も含め、$H_0$ のバーは何本ありますか。`],
          a: { type: 'int', v: m },
          hint: ['At $\\varepsilon = 0$ every point is its own component.', '$\\varepsilon = 0$ では各点がそれぞれ1つの連結成分です。'],
          sol: [[`Each of the $${m}$ points is born as a component at $\\varepsilon = 0$, so there are $${m}$ bars.`, `$${m}$ 個の点はどれも $\\varepsilon = 0$ で連結成分として生まれるので、バーは $${m}$ 本です。`], [`$${m - 1}$ of them die as edges merge components; the last lives forever because the cloud is eventually connected.`, `そのうち $${m - 1}$ 本は辺が成分を合流させるときに消え、最後の1本は点群が最終的に連結になるので永遠に生き残ります。`]],
        };
      }
      const eps = r.step(0.1, 2.1, 0.05), { E, b } = cxAt(ngon(8), eps);
      return {
        q: [`For the figure's starting cloud (eight points evenly on the unit circle) at $\\varepsilon = ${n(eps)}$, how many edges does the complex have?`, `図の最初の点群（単位円上に等間隔の8点）で $\\varepsilon = ${n(eps)}$ のとき、複体の辺は何本ですか。`],
        a: { type: 'int', v: E.length },
        hint: ['The possible distances are the chords $2\\sin(k\\pi/8)$ for $k = 1, 2, 3, 4$; there are $8$ pairs at each of $k = 1, 2, 3$ and $4$ at $k = 4$.', '距離は弦 $2\\sin(k\\pi/8)$（$k = 1, 2, 3, 4$）で、$k = 1, 2, 3$ ではそれぞれ $8$ 組、$k = 4$ では $4$ 組です。'],
        sol: [[`Chords: $${[1, 2, 3, 4].map((k) => n(chord(8, k), 3)).join(', ')}$. Those $\\le ${n(eps)}$ are present.`, `弦の長さは $${[1, 2, 3, 4].map((k) => n(chord(8, k), 3)).join(', ')}$ で、$${n(eps)}$ 以下のものが存在します。`], [`That gives $${E.length}$ edges, with $\\beta_0 = ${b[0]}$ and $\\beta_1 = ${b[1]}$.`, `辺は $${E.length}$ 本で、$\\beta_0 = ${b[0]}$、$\\beta_1 = ${b[1]}$ です。`]],
        set: { eps },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const eps = r.pick([0.3, 0.8, 1, 1.2, 1.5, 1.8, 1.85, 1.9, 2]), { b, F } = cxAt(ngon(8), eps);
        return {
          q: [`Eight points evenly on the unit circle, at threshold $\\varepsilon = ${n(eps)}$. Find $(\\beta_0, \\beta_1)$.`, `単位円上に等間隔の8点で、閾値 $\\varepsilon = ${n(eps)}$ のとき $(\\beta_0, \\beta_1)$ を求めてください。`],
          a: { type: 'tuple', v: [b[0], b[1]], labels: ['$\\beta_0$', '$\\beta_1$'], tol: 1e-9 },
          hint: ['Compare $\\varepsilon$ with the chords $0.765$, $1.414$, $1.848$, $2$. The octagon\'s loop is filled once triangles through every third point exist.', '$\\varepsilon$ を弦の長さ $0.765$、$1.414$、$1.848$、$2$ と比べます。3つおきの点を通る三角形ができると八角形のループは埋まります。'],
          sol: [[eps < chord(8, 1) ? 'Below the first chord there are no edges: eight separate points.' : `Edges up to length $${n(eps)}$ connect all eight points, and there are $${F.length}$ filled triangles.`, eps < chord(8, 1) ? '最初の弦より小さいので辺はなく、8つの孤立点です。' : `長さ $${n(eps)}$ までの辺で8点はすべてつながり、埋まった三角形は $${F.length}$ 枚です。`], [`Reducing the boundary matrices gives $\\beta_0 = ${b[0]}$, $\\beta_1 = ${b[1]}$.${b[1] ? ' The loop around the circle is still open.' : ''}`, `境界行列を簡約すると $\\beta_0 = ${b[0]}$、$\\beta_1 = ${b[1]}$ です。${b[1] ? '円を一周するループはまだ埋まっていません。' : ''}`]],
          set: { eps },
        };
      }
      const a = r.pick([0.4, 0.5, 0.6, 0.8, 1]), bb = r.pick([0.6, 0.8, 1, 1.2, 1.5].filter((x) => x > a)), dg = Math.hypot(a, bb);
      return {
        q: [`Four points form an $${a} \\times ${bb}$ rectangle. Over which interval $[\\text{birth}, \\text{death})$ of $\\varepsilon$ does its $H_1$ bar live?`, `4点が $${a} \\times ${bb}$ の長方形をなしています。その $H_1$ のバーは $\\varepsilon$ のどの区間 $[\\text{誕生}, \\text{消滅})$ に存在しますか。`],
        a: { type: 'tuple', v: [bb, dg], labels: [['birth', '誕生'], ['death', '消滅']], tol: 0.002 },
        hint: ['The loop closes when the last side appears; triangles need a diagonal.', 'ループは最後の辺が現れたときに閉じます。三角形には対角線が必要です。'],
        sol: [[`At $\\varepsilon = ${a}$ the short sides join the points in pairs; at $\\varepsilon = ${bb}$ the long sides close the rectangle: the loop is born.`, `$\\varepsilon = ${a}$ で短い辺が点を2つずつ結び、$\\varepsilon = ${bb}$ で長い辺が長方形を閉じてループが生まれます。`], [`Triangles need a diagonal, of length $\\sqrt{${a}^2 + ${bb}^2} = ${n(dg, 4)}$; then both diagonals and all four triangles fill the loop at once.`, `三角形には長さ $\\sqrt{${a}^2 + ${bb}^2} = ${n(dg, 4)}$ の対角線が必要で、そのとき2本の対角線と4枚の三角形がループを一度に埋めます。`], [`The bar is $[${bb}, ${n(dg, 3)})$; its length $${n(dg - bb, 3)}$ measures how round the hole is.`, `バーは $[${bb}, ${n(dg, 3)})$ で、長さ $${n(dg - bb, 3)}$ は穴の丸さを表します。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const m = r.int(5, 10), bars = persistence(ngon(m)).filter((x) => x.dim === 1).sort((x, y) => (y.d - y.b) - (x.d - x.b)), top = bars[0];
        return {
          q: [`$${m}$ points sit evenly on the unit circle. The Vietoris–Rips filtration has one long $H_1$ bar. At which $\\varepsilon$ does it die?`, `$${m}$ 個の点が単位円上に等間隔に並んでいます。ヴィートリス・リップスのフィルトレーションには長い $H_1$ のバーが1本あります。それは $\\varepsilon$ がいくつで消えますか。`],
          a: { type: 'num', v: top.d, tol: 0.002 },
          hint: ['The loop dies when triangles can wrap all the way round: their sides must span at least a third of the circle.', '三角形が円を一周して覆えるようになるとループは消えます。三角形の辺が円の3分の1以上にわたる必要があります。'],
          sol: [[`The bar is born at the neighbour chord $2\\sin(\\pi/${m}) = ${n(top.b, 4)}$.`, `バーは隣どうしの弦 $2\\sin(\\pi/${m}) = ${n(top.b, 4)}$ で生まれます。`], [`Reducing the boundary matrix over the two-element field, the loop's class is killed by a triangle at $\\varepsilon = ${n(top.d, 4)} = 2\\sin(${Math.round(Math.asin(top.d / 2) * m / PI)}\\pi/${m})$, the first chord to span at least a third of the circle, when triangles that surround the centre appear.`, `2元体上で境界行列を簡約すると、ループの類は $\\varepsilon = ${n(top.d, 4)} = 2\\sin(${Math.round(Math.asin(top.d / 2) * m / PI)}\\pi/${m})$ で三角形により消されます。円の3分の1以上にわたる最初の弦の長さで、中心を囲む三角形が現れるときです。`], ['Long bars like this one are the signal; the circle is detected from a finite sample.', 'このような長いバーが信号で、有限個の標本から円が検出されます。']],
          set: m === 8 ? { eps: upStep(top.d) } : undefined,
        };
      }
      const xs = [0]; const k = r.int(4, 6);
      for (let i = 1; i < k; i++) xs.push(Number((xs[i - 1] + r.pick([0.1, 0.2, 0.3, 0.5, 0.8, 1.2])).toFixed(2)));
      const gaps = xs.slice(1).map((x, i) => Number((x - xs[i]).toFixed(2)));
      const G = Math.max(...gaps);
      return {
        q: [`Points on a line at $x = ${xs.join(', ')}$. What is the death time of the longest finite $H_0$ bar?`, `直線上の点 $x = ${xs.join(', ')}$ があります。有限な $H_0$ のバーのうち最も長いものが消える時刻はいくつですか。`],
        a: { type: 'num', v: G, tol: 1e-3 },
        hint: ['Components merge along the shortest available edges: here, the gaps between neighbours.', '連結成分は利用できる最短の辺に沿って合流します。ここでは隣どうしの間隔です。'],
        sol: [[`The gaps are $${gaps.join(', ')}$; each $H_0$ bar dies when its gap is bridged.`, `間隔は $${gaps.join(', ')}$ で、各 $H_0$ のバーはその間隔が橋渡しされたときに消えます。`], [`The last merge happens at the largest gap, $${G}$: the barcode's longest finite $H_0$ bar measures the widest split in the data.`, `最後の合流は最大の間隔 $${G}$ で起こります。最も長い有限な $H_0$ のバーは、データの最も大きな切れ目を測ります。`]],
      };
    },
  ];

  /* ---------- 3. Euler characteristic ---------- */
  const POLY = [['cube', '立方体', 8, 12, 6], ['octahedron', '正八面体', 6, 12, 8], ['icosahedron', '正二十面体', 12, 30, 20], ['dodecahedron', '正十二面体', 20, 30, 12], ['triangular prism', '三角柱', 6, 9, 5], ['square pyramid', '四角錐', 5, 8, 5], ['pentagonal prism', '五角柱', 10, 15, 7]];
  const SURF = [['a disk', '円板', [1, 0, 0], 0], ['a sphere', '球面', [1, 0, 1], 1], ['an annulus', '円環', [1, 1, 0], 2], ['a torus', 'トーラス', [1, 2, 1], 3], ['a genus-2 surface', '種数2の曲面', [1, 4, 1], -1], ['a Möbius band', 'メビウスの帯', [1, 1, 0], -1]];
  Q.euler = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [en, ja, V, E, F] = r.pick(POLY);
        return {
          q: [`The surface of a ${en} has $V = ${V}$, $E = ${E}$, $F = ${F}$. What is its Euler characteristic?`, `${ja}の表面は $V = ${V}$、$E = ${E}$、$F = ${F}$ です。オイラー標数はいくつですか。`],
          a: { type: 'int', v: V - E + F },
          hint: ['$\\chi = V - E + F$, whatever shape the faces have.', '面の形によらず $\\chi = V - E + F$ です。'],
          sol: [[`$\\chi = ${V} - ${E} + ${F} = ${V - E + F}$.`, `$\\chi = ${V} - ${E} + ${F} = ${V - E + F}$ です。`], ['Every convex polyhedron is a sphere topologically, so it always gets $2$, the same as the tetrahedron in the figure.', '凸多面体はどれも位相的には球面なので、図の四面体と同じく必ず $2$ になります。']],
          set: { solid: 1 },
        };
      }
      if (form === 1) {
        const [en, ja, b, sv] = r.pick(SURF.slice(0, 5));
        return {
          q: [`The Betti numbers of ${en} are $(\\beta_0, \\beta_1, \\beta_2) = (${b.join(', ')})$. What is its Euler characteristic?`, `${ja}のベッチ数は $(\\beta_0, \\beta_1, \\beta_2) = (${b.join(', ')})$ です。オイラー標数はいくつですか。`],
          a: { type: 'int', v: b[0] - b[1] + b[2] },
          hint: ['Alternate the signs.', '符号を交互にとります。'],
          sol: [[`$\\chi = ${b[0]} - ${b[1]} + ${b[2]} = ${b[0] - b[1] + b[2]}$.`, `$\\chi = ${b[0]} - ${b[1]} + ${b[2]} = ${b[0] - b[1] + b[2]}$ です。`], ['Any triangulation gives the same $V - E + F$: the counts depend on the triangulation, the alternating sum does not.', 'どの三角形分割でも $V - E + F$ は同じです。個数は分割によりますが、交代和はよりません。']],
          set: sv >= 0 ? { solid: sv } : undefined,
        };
      }
      const which = r.int(0, 3), D = [[7, 12, 6], [4, 6, 4], [12, 24, 12], [9, 27, 18]][which];
      return {
        q: [`Count the finished ${['disk', 'sphere (tetrahedron surface)', 'annulus', '3 × 3 torus'][which]} in the figure: $(V, E, F)$?`, `図の完成した${['円板', '球面（四面体の表面）', '円環', '3 × 3 のトーラス'][which]}を数えてください。$(V, E, F)$ はいくつですか。`],
        a: { type: 'tuple', v: D, labels: ['$V$', '$E$', '$F$'], tol: 1e-9 },
        hint: [which === 3 ? 'Glued corners and sides count once.' : 'Count each shared edge once.', which === 3 ? '貼り合わせた角と辺は1回だけ数えます。' : '共有される辺は1回だけ数えます。'],
        sol: [[`$(V, E, F) = (${D.join(', ')})$.`, `$(V, E, F) = (${D.join(', ')})$ です。`], [`So $\\chi = ${D[0]} - ${D[1]} + ${D[2]} = ${D[0] - D[1] + D[2]}$.${which >= 1 && which !== 2 ? ' Each edge lies on exactly two triangles, so $3F = 2E$: the surface is closed.' : ''}`, `よって $\\chi = ${D[0]} - ${D[1]} + ${D[2]} = ${D[0] - D[1] + D[2]}$ です。${which >= 1 && which !== 2 ? '各辺はちょうど2枚の三角形に属するので $3F = 2E$ で、曲面は閉じています。' : ''}`]],
        set: { solid: which },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [chi, en, ja] = r.pick([[2, 'a sphere', '球面'], [0, 'a torus', 'トーラス'], [-2, 'a genus-2 surface', '種数2の曲面'], [1, 'a projective plane', '射影平面']]), V = r.int(Math.max(4, 7 - chi), 14);
        return {
          q: [`A triangulation of ${en} ($\\chi = ${chi}$) has $V = ${V}$ vertices. How many edges does it have?`, `${ja}（$\\chi = ${chi}$）の三角形分割の頂点が $V = ${V}$ 個です。辺は何本ありますか。`],
          a: { type: 'int', v: 3 * (V - chi) },
          hint: ['In a closed triangulated surface every edge borders exactly two triangles, so $3F = 2E$.', '閉じた三角形分割の曲面では各辺がちょうど2枚の三角形に接するので $3F = 2E$ です。'],
          sol: [['Put $F = \\tfrac23 E$ into $V - E + F = \\chi$: $V - \\tfrac13 E = \\chi$.', '$F = \\tfrac23 E$ を $V - E + F = \\chi$ に代入すると $V - \\tfrac13 E = \\chi$ です。'], [`$E = 3(V - \\chi) = 3(${V} - (${chi})) = ${3 * (V - chi)}$, and $F = ${2 * (V - chi)}$.`, `$E = 3(V - \\chi) = 3(${V} - (${chi})) = ${3 * (V - chi)}$、$F = ${2 * (V - chi)}$ です。`]],
          set: chi === 2 && V === 4 ? { solid: 1 } : chi === 0 && V === 9 ? { solid: 3 } : undefined,
        };
      }
      if (form === 1) {
        const m = r.int(1, 6), V = m === 6 ? 7 : m + 2, E = m === 6 ? 12 : 2 * m + 1, F = m;
        return {
          q: [`The hexagonal disk is built as a fan around its centre. After $${m}$ triangle${m > 1 ? 's' : ''} have been placed, what are $(V, E, F)$?`, `六角形の円板を中心のまわりの扇形として組み立てます。三角形を $${m}$ 枚置いた後の $(V, E, F)$ はいくつですか。`],
          a: { type: 'tuple', v: [V, E, F], labels: ['$V$', '$E$', '$F$'], tol: 1e-9 },
          hint: ['Each new triangle shares one edge with the last; the sixth shares two.', '新しい三角形は直前のものと1辺を共有します。6枚目は2辺を共有します。'],
          sol: [[m < 6 ? `The first triangle brings $3$ vertices and $3$ edges; each later one adds $1$ vertex and $2$ edges. So $V = ${V}$, $E = ${E}$, $F = ${F}$.` : 'The last triangle adds no vertex and only one edge, since it closes the fan: $V = 7$, $E = 12$, $F = 6$.', m < 6 ? `最初の三角形で頂点 $3$、辺 $3$、その後は1枚ごとに頂点 $1$、辺 $2$ が増えます。よって $V = ${V}$、$E = ${E}$、$F = ${F}$ です。` : '最後の三角形は扇を閉じるので、頂点は増えず辺は1本だけ増えます。$V = 7$、$E = 12$、$F = 6$ です。'], [`$\\chi = ${V} - ${E} + ${F} = 1$ at this stage, as at every stage: each step adds $(1, 2, 1)$ or $(0, 1, 1)$, which leave $V - E + F$ unchanged.`, `この段階でも $\\chi = ${V} - ${E} + ${F} = 1$ で、どの段階でも同じです。各手順で $(1, 2, 1)$ か $(0, 1, 1)$ が加わり、$V - E + F$ は変わりません。`]],
          set: { solid: 0 },
        };
      }
      const g = r.int(0, 5);
      return {
        q: [`A closed orientable surface of genus $${g}$ (a sphere with $${g}$ handle${g === 1 ? '' : 's'}) has $\\beta_0 = \\beta_2 = 1$. What is $\\beta_1$, and so $\\chi$? Give $\\chi$.`, `種数 $${g}$ の向き付け可能な閉曲面（$${g}$ 個の取っ手をつけた球面）では $\\beta_0 = \\beta_2 = 1$ です。$\\beta_1$ はいくつで、したがって $\\chi$ はいくつですか。$\\chi$ を答えてください。`],
        a: { type: 'int', v: 2 - 2 * g },
        hint: ['Each handle carries two independent loops: one around it and one through it.', '取っ手1つにつき独立なループが2つあります。取っ手を回るものと、取っ手をくぐるものです。'],
        sol: [[`$\\beta_1 = 2g = ${2 * g}$.`, `$\\beta_1 = 2g = ${2 * g}$ です。`], [`$\\chi = 1 - ${2 * g} + 1 = ${2 - 2 * g}$.${g === 0 ? ' The sphere in the figure.' : g === 1 ? ' The torus in the figure.' : ''}`, `$\\chi = 1 - ${2 * g} + 1 = ${2 - 2 * g}$ です。${g === 0 ? '図の球面です。' : g === 1 ? '図のトーラスです。' : ''}`]],
        set: g === 0 ? { solid: 1 } : g === 1 ? { solid: 3 } : undefined,
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [chi, en, ja] = r.pick([[2, 'a sphere', '球面'], [0, 'a torus', 'トーラス'], [1, 'a projective plane', '射影平面'], [-2, 'a genus-2 surface', '種数2の曲面'], [-4, 'a genus-3 surface', '種数3の曲面']]);
        let V = 4; while (3 * (V - chi) > V * (V - 1) / 2 || V - chi <= 0) V++;
        return {
          q: [`In a triangulation every pair of vertices is joined by at most one edge, so $E \\le V(V - 1)/2$. What is the smallest $V \\ge 4$ this allows for ${en} ($\\chi = ${chi}$)?`, `三角形分割では2頂点を結ぶ辺は高々1本なので $E \\le V(V - 1)/2$ です。${ja}（$\\chi = ${chi}$）に対して、これが許す $V \\ge 4$ の最小値はいくつですか。`],
          a: { type: 'int', v: V },
          hint: ['Use $E = 3(V - \\chi)$ for a closed triangulated surface.', '閉じた三角形分割の曲面では $E = 3(V - \\chi)$ です。'],
          sol: [[`The condition is $3(V - ${chi < 0 ? `(${chi})` : chi}) \\le V(V - 1)/2$, that is $V^2 - 7V + 6\\chi \\ge 0$.`, `条件は $3(V - ${chi < 0 ? `(${chi})` : chi}) \\le V(V - 1)/2$、すなわち $V^2 - 7V + 6\\chi \\ge 0$ です。`], [`The smallest solution with $V \\ge 4$ is $V = ${V}$${chi === 0 ? ': the seven-vertex torus exists, so the bound is sharp. The figure\'s torus uses $9$.' : chi === 2 ? ': the tetrahedron in the figure.' : chi === -2 ? '; for genus two the true minimum is $10$, one of the rare cases where this bound is not reached.' : '.'}`, `$V \\ge 4$ での最小の解は $V = ${V}$ です${chi === 0 ? '。7頂点のトーラスが実在するので、この評価は最良です。図のトーラスは $9$ 個を使っています。' : chi === 2 ? '。図の四面体です。' : chi === -2 ? '。種数2では実際の最小値は $10$ で、この評価に届かない数少ない例外の1つです。' : '。'}`]],
          set: chi === 2 ? { solid: 1 } : chi === 0 ? { solid: 3 } : undefined,
        };
      }
      if (form === 1) {
        const k = r.int(1, 5), base = r.pick([[2, 'a sphere', '球面'], [0, 'a torus', 'トーラス']]);
        return {
          q: [`Cut $${k}$ ${k > 1 ? 'disjoint ' : ''}open disk${k > 1 ? 's' : ''} out of ${base[1]}. What is the Euler characteristic of what is left?`, `${base[2]}から${k > 1 ? '互いに交わらない' : ''}開円板を $${k}$ 枚切り取ります。残りのオイラー標数はいくつですか。`],
          a: { type: 'int', v: base[0] - k },
          hint: ['Triangulate so each disk is a single triangle: removing it deletes one face and nothing else.', '各円板がちょうど1枚の三角形になるように分割します。それを取り除くと面が1枚減るだけです。'],
          sol: [[`Removing an open triangle lowers $F$ by one and keeps $V$ and $E$, so $\\chi$ drops by $1$ per disk.`, `開いた三角形を取り除くと $V$ と $E$ はそのままで $F$ が1減るので、円板1枚ごとに $\\chi$ が $1$ 減ります。`], [`$\\chi = ${base[0]} - ${k} = ${base[0] - k}$.${base[0] === 2 && k === 1 ? ' A sphere minus a disk is a disk.' : base[0] === 2 && k === 2 ? ' A sphere minus two disks is an annulus.' : ''}`, `$\\chi = ${base[0]} - ${k} = ${base[0] - k}$ です。${base[0] === 2 && k === 1 ? '球面から円板を除くと円板です。' : base[0] === 2 && k === 2 ? '球面から円板を2枚除くと円環です。' : ''}`]],
          set: base[0] === 2 && k <= 2 ? { solid: k === 1 ? 0 : 2 } : undefined,
        };
      }
      const pick = r.int(0, 2);
      const cases = [
        { en: 'Glue two disks along their boundary circles.', ja: '2枚の円板を境界の円に沿って貼り合わせます。', parts: [1, 1], cut: 0, cutEn: 'a circle', cutJa: '円', ans: 2, what: ['a sphere', '球面'] },
        { en: 'Glue the two boundary circles of an annulus to each other.', ja: '円環の2つの境界円を互いに貼り合わせます。', parts: [0], cut: 0, cutEn: 'a circle', cutJa: '円', ans: 0, what: ['a torus (or a Klein bottle)', 'トーラス（またはクラインの壺）'] },
        { en: 'Join two tori by a tube: remove a disk from each and glue in an annulus.', ja: '2つのトーラスを管でつなぎます。それぞれから円板を除き、円環を貼り込みます。', parts: [-1, -1, 0], cut: 0, cutEn: 'two circles', cutJa: '2つの円', ans: -2, what: ['a genus-2 surface', '種数2の曲面'] },
      ][pick];
      return {
        q: [`${cases.en} What is the Euler characteristic of the result?`, `${cases.ja}結果のオイラー標数はいくつですか。`],
        a: { type: 'int', v: cases.ans },
        hint: ['$\\chi(A \\cup B) = \\chi(A) + \\chi(B) - \\chi(A \\cap B)$, and a circle has $\\chi = 0$.', '$\\chi(A \\cup B) = \\chi(A) + \\chi(B) - \\chi(A \\cap B)$ で、円の $\\chi$ は $0$ です。'],
        sol: [[`The pieces have $\\chi = ${cases.parts.join(', ')}$ and they meet in ${cases.cutEn}, with $\\chi = 0$.`, `部品の $\\chi$ は $${cases.parts.join(', ')}$ で、${cases.cutJa}（$\\chi = 0$）で交わります。`], [`So $\\chi = ${cases.parts.join(' + ').replace(/\+ -/g, '- ')} - 0 = ${cases.ans}$: ${cases.what[0]}.`, `よって $\\chi = ${cases.parts.join(' + ').replace(/\+ -/g, '- ')} - 0 = ${cases.ans}$ で、${cases.what[1]}です。`]],
        set: pick === 0 ? { solid: 1 } : undefined,
      };
    },
  ];
  /* ---------- 4. torsion and coefficients ---------- */
  const SURFS = [['torus', 'トーラス', [1, 2, 1], [], 0], ['Klein bottle', 'クラインの壺', [1, 1, 0], [2], 0], ['projective plane', '射影平面', [1, 0, 0], [2], 1]];
  const grpTeX = (free, tors) => { const p = []; if (free) p.push(free === 1 ? '\\mathbb Z' : `\\mathbb Z^{${free}}`); tors.forEach((t) => p.push(`\\mathbb Z/${t}`)); return p.length ? p.join('\\oplus ') : '0'; };
  Q['at-coefficients'] = [
    (r) => {
      const k = r.int(0, 2), S = SURFS[k];
      if (r.int(0, 1) === 0) return {
        q: [`The ${S[0]} has $H_1(\\mathbb Z)=${grpTeX(S[2][1], S[3])}$. What is its first Betti number over $\\mathbb Q$?`, `${S[1]}の $H_1(\\mathbb Z)=${grpTeX(S[2][1], S[3])}$ です。$\\mathbb Q$ 上の第1ベッチ数はいくつですか。`],
        a: { type: 'int', v: S[2][1] },
        hint: ['Rational coefficients keep the free part and erase the torsion.', '有理数係数は自由部分を残し、ねじれを消します。'],
        sol: [[`$\\mathbb Z/m\\otimes\\mathbb Q=0$, so only the free summands survive.`, `$\\mathbb Z/m\\otimes\\mathbb Q=0$ なので、自由な直和成分だけが残ります。`], [`$\\beta_1(\\mathbb Q)=${S[2][1]}$.`, `$\\beta_1(\\mathbb Q)=${S[2][1]}$ です。`]],
        set: { surf: k, ring: 1 },
      };
      return {
        q: [`What is the Euler characteristic of the ${S[0]}?`, `${S[1]}のオイラー標数はいくつですか。`],
        a: { type: 'int', v: S[2][0] - S[2][1] + S[2][2] },
        hint: ['Use the rational Betti numbers, or $V-E+F$ of any triangulation.', '有理数係数のベッチ数か、任意の三角形分割の $V-E+F$ を使います。'],
        sol: [[`$\\beta(\\mathbb Q)=(${S[2].join(',')})$.`, `$\\beta(\\mathbb Q)=(${S[2].join(',')})$ です。`], [`$\\chi=${S[2][0]}-${S[2][1]}+${S[2][2]}=${S[2][0] - S[2][1] + S[2][2]}$, the same over every field.`, `$\\chi=${S[2][0]}-${S[2][1]}+${S[2][2]}=${S[2][0] - S[2][1] + S[2][2]}$ で、どの体でも同じです。`]],
        set: { surf: k },
      };
    },
    (r) => {
      const a = r.int(0, 3), m = r.pick([2, 3, 4, 5, 6]), c = r.int(0, 2), ev = m % 2 === 0 ? 1 : 0;
      const b = [1, a + ev, c + ev];
      return {
        q: [`A space has $H_0=\\mathbb Z$, $H_1=${grpTeX(a, [m])}$ and $H_2=${grpTeX(c, [])}$, and no higher homology. Find its Betti numbers over $\\mathbb F_2$.`, `ある空間の $H_0=\\mathbb Z$、$H_1=${grpTeX(a, [m])}$、$H_2=${grpTeX(c, [])}$ で、それより高次のホモロジーはありません。$\\mathbb F_2$ 上のベッチ数を求めてください。`],
        a: { type: 'tuple', v: b, labels: ['$\\beta_0$', '$\\beta_1$', '$\\beta_2$'] },
        hint: ['$\\beta_k(\\mathbb F_2)=\\beta_k(\\mathbb Q)+t_k+t_{k-1}$, where $t_k$ counts the summands $\\mathbb Z/m$ of $H_k$ with $m$ even.', '$\\beta_k(\\mathbb F_2)=\\beta_k(\\mathbb Q)+t_k+t_{k-1}$ です。$t_k$ は $H_k$ の $m$ が偶数の直和成分 $\\mathbb Z/m$ の個数です。'],
        sol: [[`Rationally $\\beta=(1,${a},${c})$, and $t_1=${ev}$ because $m=${m}$ is ${ev ? 'even' : 'odd'}.`, `有理数係数では $\\beta=(1,${a},${c})$ で、$m=${m}$ は${ev ? '偶数' : '奇数'}なので $t_1=${ev}$ です。`], [`So $\\beta(\\mathbb F_2)=(1,\\,${a}+${ev},\\,${c}+${ev})=(${b.join(',')})$.${ev ? '' : ' Odd torsion is invisible mod 2.'}`, `よって $\\beta(\\mathbb F_2)=(1,\\,${a}+${ev},\\,${c}+${ev})=(${b.join(',')})$ です。${ev ? '' : '奇数位数のねじれは2を法とすると見えません。'}`]],
      };
    },
    (r) => {
      if (r.int(0, 1) === 0) return {
        q: ['Which closed surface has $H_1(\\mathbb Z)=\\mathbb Z/2$?', '$H_1(\\mathbb Z)=\\mathbb Z/2$ となる閉曲面はどれですか。'],
        a: { type: 'choice', opts: [['the projective plane', '射影平面'], ['the Klein bottle', 'クラインの壺'], ['the torus', 'トーラス'], ['the sphere', '球面']], v: 0 },
        hint: ['Glue a square as $abab$: the boundary of the square is twice one loop, and there is only one independent loop.', '正方形を $abab$ と貼り合わせます。正方形の境界は1つのループの2倍で、独立なループは1つしかありません。'],
        sol: [['For the projective plane the square has boundary $2(a-b)$ and $a-b$ generates all loops, so $H_1=\\mathbb Z/2$.', '射影平面では正方形の境界は $2(a-b)$ で、$a-b$ がすべてのループを生成するので $H_1=\\mathbb Z/2$ です。'], ['The Klein bottle has $\\mathbb Z\\oplus\\mathbb Z/2$, the torus $\\mathbb Z^2$, the sphere $0$.', 'クラインの壺は $\\mathbb Z\\oplus\\mathbb Z/2$、トーラスは $\\mathbb Z^2$、球面は $0$ です。']],
        set: { surf: 2, ring: 0 },
      };
      const m = r.int(2, 9), ev = m % 2 === 0;
      return {
        q: [`A disk is glued to a circle along its boundary by a map that wraps $${m}$ times around the circle. Its $H_1(\\mathbb Z)=\\mathbb Z/${m}$. What is its first Betti number over $\\mathbb F_2$?`, `円板の境界を、円周を $${m}$ 回巻く写像で円周に貼り合わせます。その $H_1(\\mathbb Z)=\\mathbb Z/${m}$ です。$\\mathbb F_2$ 上の第1ベッチ数はいくつですか。`],
        a: { type: 'int', v: ev ? 1 : 0 },
        hint: [`Reduce the boundary map $\\partial_2=(${m})$ modulo 2.`, `境界写像 $\\partial_2=(${m})$ を2を法として考えます。`],
        sol: [[`The chain complex is $\\mathbb Z\\xrightarrow{${m}}\\mathbb Z\\xrightarrow{0}\\mathbb Z$. Over $\\mathbb F_2$ the map $${m}$ becomes ${ev ? '0' : '1, an isomorphism'}.`, `チェイン複体は $\\mathbb Z\\xrightarrow{${m}}\\mathbb Z\\xrightarrow{0}\\mathbb Z$ です。$\\mathbb F_2$ 上では写像 $${m}$ は${ev ? '0' : '1、つまり同型'}になります。`], [`So $\\beta_1(\\mathbb F_2)=${ev ? 1 : 0}$${ev ? ' and also $\\beta_2(\\mathbb F_2)=1$: mod 2 the disk becomes a cycle' : ': torsion of odd order is invisible mod 2'}.`, `よって $\\beta_1(\\mathbb F_2)=${ev ? 1 : 0}$ です${ev ? '。さらに $\\beta_2(\\mathbb F_2)=1$ で、2を法とすると円板はサイクルになります' : '。奇数位数のねじれは2を法とすると見えません'}。`]],
      };
    },
  ];

  /* ---------- 5. Borsuk-Ulam ---------- */
  Q['at-borsuk'] = [
    (r) => {
      const a = r.step(-3, 3, 0.5) || 1.5, b = r.step(-3, 3, 0.5) || -0.5;
      return {
        q: [`For $g(x)=f(x)-f(-x)$ on the sphere, $g(x)=(${n(a)},\\,${n(b)})$ at some point $x$. What is $g(-x)$?`, `球面上の $g(x)=f(x)-f(-x)$ について、ある点 $x$ で $g(x)=(${n(a)},\\,${n(b)})$ です。$g(-x)$ は何ですか。`],
        a: { type: 'tuple', v: [-a, -b], labels: ['$g_1$', '$g_2$'] },
        sol: [['$g(-x)=f(-x)-f(x)=-g(x)$: $g$ is odd.', '$g(-x)=f(-x)-f(x)=-g(x)$ で、$g$ は奇関数です。'], [`So $g(-x)=(${n(-a)},\\,${n(-b)})$. This is why the zeros of $g$ come in antipodal pairs.`, `よって $g(-x)=(${n(-a)},\\,${n(-b)})$ です。$g$ の零点が対蹠点の組で現れるのはこのためです。`]],
      };
    },
    (r) => {
      if (r.int(0, 1) === 0) {
        const A = r.pick([1, 2, 3, -1, -2]), B = r.pick([1, 2, 3, -1, -2, 0.5]), Cc = r.pick([1, 2, -1]), th = ((Math.atan2(-A, B) * 180 / PI) % 180 + 180) % 180;
        return {
          q: [`On the circle, $f(\\theta)=${A}\\cos\\theta${B < 0 ? '-' : '+'}${n(Math.abs(B))}\\sin\\theta${Cc < 0 ? '-' : '+'}${Math.abs(Cc)}\\cos2\\theta$. Find the angle $\\theta\\in[0^\\circ,180^\\circ)$ with $f(\\theta)=f(\\theta+180^\\circ)$, to one decimal.`, `円周上で $f(\\theta)=${A}\\cos\\theta${B < 0 ? '-' : '+'}${n(Math.abs(B))}\\sin\\theta${Cc < 0 ? '-' : '+'}${Math.abs(Cc)}\\cos2\\theta$ です。$f(\\theta)=f(\\theta+180^\\circ)$ となる $\\theta\\in[0^\\circ,180^\\circ)$ を小数第1位まで求めてください。`],
          a: { type: 'num', v: th, tol: 0.06, unit: ['°', '°'] },
          hint: ['$\\cos2\\theta$ takes the same value at antipodal points, so it cancels in $g$.', '$\\cos2\\theta$ は対蹠点で同じ値をとるので、$g$ では打ち消し合います。'],
          sol: [[`$g(\\theta)=2(${A}\\cos\\theta${B < 0 ? '-' : '+'}${n(Math.abs(B))}\\sin\\theta)$.`, `$g(\\theta)=2(${A}\\cos\\theta${B < 0 ? '-' : '+'}${n(Math.abs(B))}\\sin\\theta)$ です。`], [`It vanishes where $\\tan\\theta=${n(-A / B, 4)}$, at $\\theta=${n(th, 2)}^\\circ$ and its antipode $${n(th + 180, 2)}^\\circ$.`, `$\\tan\\theta=${n(-A / B, 4)}$ となる所、つまり $\\theta=${n(th, 2)}^\\circ$ とその対蹠点 $${n(th + 180, 2)}^\\circ$ で0になります。`]],
        };
      }
      const k = r.pick([1, 3, 5, 7]);
      return {
        q: [`On the circle, $f(\\theta)=\\cos(${k}\\theta)$. How many antipodal pairs $\\{\\theta,\\theta+\\pi\\}$ have $f(\\theta)=f(\\theta+\\pi)$?`, `円周上で $f(\\theta)=\\cos(${k}\\theta)$ です。$f(\\theta)=f(\\theta+\\pi)$ となる対蹠点の組 $\\{\\theta,\\theta+\\pi\\}$ はいくつありますか。`],
        a: { type: 'int', v: k },
        hint: [`For odd $k$, $\\cos(k(\\theta+\\pi))=-\\cos(k\\theta)$.`, `$k$ が奇数なら $\\cos(k(\\theta+\\pi))=-\\cos(k\\theta)$ です。`],
        sol: [[`$g(\\theta)=2\\cos(${k}\\theta)$, which has $${2 * k}$ zeros on the circle.`, `$g(\\theta)=2\\cos(${k}\\theta)$ は円周上に $${2 * k}$ 個の零点をもちます。`], [`They pair up as $\\theta,\\theta+\\pi$: $${k}$ pairs, an odd number, as the degree argument predicts.`, `それらは $\\theta,\\theta+\\pi$ の組になり、$${k}$ 組です。写像度の議論のとおり奇数です。`]],
      };
    },
    (r) => {
      if (r.int(0, 1) === 0) return {
        q: ['Which statement is false?', '次のうち誤っているものはどれですか。'],
        a: { type: 'choice', opts: [['Any three continuous functions on $S^2$ agree at some antipodal pair', '$S^2$ 上の任意の3つの連続関数は、ある対蹠点の組で一致する'], ['Any two continuous functions on $S^2$ agree at some antipodal pair', '$S^2$ 上の任意の2つの連続関数は、ある対蹠点の組で一致する'], ['Any continuous function on the circle agrees at some antipodal pair', '円周上の任意の連続関数は、ある対蹠点の組で一致する'], ['Any continuous map of the closed disk to itself has a fixed point', '閉円板からそれ自身への任意の連続写像は不動点をもつ']], v: 0 },
        hint: ['Try the coordinate functions of the sphere.', '球面の座標関数を試してください。'],
        sol: [['The three coordinates $x\\mapsto(x_1,x_2,x_3)$ never agree at $x$ and $-x$, because $x\\ne-x$.', '3つの座標 $x\\mapsto(x_1,x_2,x_3)$ は $x\\ne-x$ なので、$x$ と $-x$ で決して一致しません。'], ['The other three are Borsuk–Ulam in dimensions 2 and 1, and Brouwer.', 'ほかの3つは2次元と1次元のボルスク・ウラムの定理、そしてブラウワーの定理です。']],
      };
      const k = r.int(1, 8), odd = k % 2 === 1;
      return {
        q: [`Is the circle map $z\\mapsto z^{${k}}$ odd, that is, does it satisfy $h(-z)=-h(z)$?`, `円周の写像 $z\\mapsto z^{${k}}$ は奇写像、つまり $h(-z)=-h(z)$ を満たしますか。`],
        a: { type: 'choice', opts: [['yes', 'はい'], ['no', 'いいえ']], v: odd ? 0 : 1, fixed: true },
        sol: [[`$(-z)^{${k}}=(-1)^{${k}}z^{${k}}$.`, `$(-z)^{${k}}=(-1)^{${k}}z^{${k}}$ です。`], [`${odd ? 'So it is odd, with odd degree ' + k + ', as every odd circle map must have.' : 'So it is even, not odd; its degree ' + k + ' is even, and no odd map has even degree.'}`, `${odd ? 'よって奇写像で、写像度は奇数の ' + k + ' です。円周の奇写像はすべて奇数の写像度をもちます。' : 'よって奇写像ではなく偶写像です。写像度 ' + k + ' は偶数で、奇写像が偶数の写像度をもつことはありません。'}`]],
      };
    },
  ];

  /* ---------- 6. Brouwer and Sperner ---------- */
  const r2 = (x) => Math.round(x * 100) / 100;
  const randBar = (r) => { const a = r.int(1, 8), b = r.int(1, 9 - a), c = 10 - a - b; return [a / 10, b / 10, c / 10]; };
  Q['at-sperner'] = [
    (r) => {
      let v, fv, lab;
      do { v = randBar(r); fv = randBar(r); lab = [0, 1, 2].find((i) => fv[i] < v[i]); } while (lab === undefined);
      return {
        q: [`A vertex has barycentric coordinates $v=(${v.map((x) => n(x)).join(',\\,')})$ and $f(v)=(${fv.map((x) => n(x)).join(',\\,')})$. Which label does the rule "smallest $i$ with $f(v)_i<v_i$" give?`, `ある頂点の重心座標が $v=(${v.map((x) => n(x)).join(',\\,')})$、$f(v)=(${fv.map((x) => n(x)).join(',\\,')})$ です。「$f(v)_i<v_i$ となる最小の $i$」という規則ではどのラベルになりますか。`],
        a: { type: 'int', v: lab + 1 },
        sol: [[`Compare coordinate by coordinate: ${[0, 1, 2].map((i) => `$${n(fv[i])}${fv[i] < v[i] ? '<' : '\\ge'}${n(v[i])}$`).join(', ')}.`, `座標ごとに比べます：${[0, 1, 2].map((i) => `$${n(fv[i])}${fv[i] < v[i] ? '<' : '\\ge'}${n(v[i])}$`).join('、')}。`], [`The first drop is in coordinate $${lab + 1}$, so the label is $${lab + 1}$. Some coordinate always drops unless $f(v)=v$, because both sum to 1.`, `最初に減るのは第 $${lab + 1}$ 座標なのでラベルは $${lab + 1}$ です。どちらも和が1なので、$f(v)=v$ でない限りどれかの座標は必ず減ります。`]],
      };
    },
    (r) => {
      const s = r.pick([0.2, 0.4, 0.5, 0.6]), q = randBar(r), v = randBar(r);
      const fv = [(1 - s) * v[2] + s * q[0], (1 - s) * v[0] + s * q[1], (1 - s) * v[1] + s * q[2]], lab = [0, 1, 2].find((i) => fv[i] < v[i] - 1e-12);
      return {
        q: [`With $\\gamma=1$, $s=${n(s)}$ and $q=(${q.map((x) => n(x)).join(',\\,')})$, the map is $f(\\lambda)=(1-s)P\\lambda+s\\,q$ with $P(\\lambda_1,\\lambda_2,\\lambda_3)=(\\lambda_3,\\lambda_1,\\lambda_2)$. Compute $f(v)$ for $v=(${v.map((x) => n(x)).join(',\\,')})$.`, `$\\gamma=1$、$s=${n(s)}$、$q=(${q.map((x) => n(x)).join(',\\,')})$ のとき、写像は $f(\\lambda)=(1-s)P\\lambda+s\\,q$（$P(\\lambda_1,\\lambda_2,\\lambda_3)=(\\lambda_3,\\lambda_1,\\lambda_2)$）です。$v=(${v.map((x) => n(x)).join(',\\,')})$ に対して $f(v)$ を計算してください。`],
        a: { type: 'tuple', v: fv, labels: ['$f_1$', '$f_2$', '$f_3$'] },
        sol: [[`$P v=(${n(v[2])},\\,${n(v[0])},\\,${n(v[1])})$.`, `$P v=(${n(v[2])},\\,${n(v[0])},\\,${n(v[1])})$ です。`], [`$f(v)=${n(1 - s)}\\,Pv+${n(s)}\\,q=(${fv.map((x) => n(x, 4)).join(',\\,')})$, whose coordinates still sum to 1.`, `$f(v)=${n(1 - s)}\\,Pv+${n(s)}\\,q=(${fv.map((x) => n(x, 4)).join(',\\,')})$ で、座標の和は1のままです。`]].concat(lab === undefined ? [] : [[`Its Sperner label is $${lab + 1}$, the first coordinate that drops.`, `シュペルナーのラベルは、最初に減る座標の $${lab + 1}$ です。`]]),
      };
    },
    (r) => {
      if (r.int(0, 1) === 0) {
        const s = r.pick([0.3, 0.5, 0.6, 0.8]), q = randBar(r), c = 1 - s;
        // solve l = c P l + s q, P l = (l3, l1, l2): l1 = c l3 + s q1, l2 = c l1 + s q2, l3 = c l2 + s q3
        const l3 = (s * q[2] + c * s * q[1] + c * c * s * q[0]) / (1 - c ** 3), l1 = c * l3 + s * q[0], l2 = c * l1 + s * q[1];
        const xy = [l2 + 0.5 * l3, l3 * Math.sqrt(3) / 2];
        return {
          q: [`Find the fixed point of $f(\\lambda)=(1-s)P\\lambda+s\\,q$ with $s=${n(s)}$, $q=(${q.map((x) => n(x)).join(',\\,')})$ and $P(\\lambda_1,\\lambda_2,\\lambda_3)=(\\lambda_3,\\lambda_1,\\lambda_2)$.`, `$s=${n(s)}$、$q=(${q.map((x) => n(x)).join(',\\,')})$、$P(\\lambda_1,\\lambda_2,\\lambda_3)=(\\lambda_3,\\lambda_1,\\lambda_2)$ のとき、$f(\\lambda)=(1-s)P\\lambda+s\\,q$ の不動点を求めてください。`],
          a: { type: 'tuple', v: [l1, l2, l3], labels: ['$\\lambda_1$', '$\\lambda_2$', '$\\lambda_3$'], tol: 2e-3 },
          hint: ['Write $\\lambda_1=c\\lambda_3+sq_1$, $\\lambda_2=c\\lambda_1+sq_2$, $\\lambda_3=c\\lambda_2+sq_3$ with $c=1-s$, and substitute around the cycle.', '$c=1-s$ として $\\lambda_1=c\\lambda_3+sq_1$、$\\lambda_2=c\\lambda_1+sq_2$、$\\lambda_3=c\\lambda_2+sq_3$ と書き、順に代入します。'],
          sol: [[`Going around the cycle, $\\lambda_3(1-c^3)=s(q_3+cq_2+c^2q_1)$, so $\\lambda_3=${n(l3, 4)}$.`, `一巡すると $\\lambda_3(1-c^3)=s(q_3+cq_2+c^2q_1)$ なので $\\lambda_3=${n(l3, 4)}$ です。`], [`Then $\\lambda_1=${n(l1, 4)}$ and $\\lambda_2=${n(l2, 4)}$. Because $f$ contracts distances by $1-s$, this fixed point is unique, and Sperner's triangles shrink onto it.`, `すると $\\lambda_1=${n(l1, 4)}$、$\\lambda_2=${n(l2, 4)}$ です。$f$ は距離を $1-s$ 倍に縮めるので不動点は一意で、シュペルナーの三角形はそこへ縮んでいきます。`]],
          set: { s, gamma: 1, qx: r2(q[1] + 0.5 * q[2]), qy: r2(q[2] * Math.sqrt(3) / 2) },
        };
      }
      return {
        q: ['A program reports that a Sperner-labeled subdivision of a triangle contains exactly four fully labeled small triangles. What do you conclude?', 'あるプログラムが、三角形のシュペルナーのラベル付けをした細分に全ラベルの小三角形がちょうど4個あると報告しました。何がいえますか。'],
        a: { type: 'choice', opts: [['The count is wrong: it must be odd', '数が誤っている：奇数でなければならない'], ['The map has four fixed points', '写像には不動点が4つある'], ['The subdivision is too coarse to say anything', '細分が粗すぎて何もいえない'], ['The labeling has no fixed point', 'ラベル付けには不動点がない']], v: 0 },
        hint: ['Count the edges labeled $\\{1,2\\}$ twice, once from the small triangles and once along the boundary.', 'ラベル $\\{1,2\\}$ の辺を、小三角形の側からと境界に沿ってとの2通りに数えます。'],
        sol: [['Each fully labeled triangle has one $\\{1,2\\}$ edge, every other triangle has zero or two, interior edges are counted twice, and the side from corner 1 to corner 2 carries an odd number of $\\{1,2\\}$ edges.', '全ラベル三角形は $\\{1,2\\}$ の辺を1本、ほかの三角形は0本か2本もち、内部の辺は2回数えられます。頂点1から頂点2への辺には奇数本の $\\{1,2\\}$ の辺があります。'], ['So the number of fully labeled triangles is odd, and four is impossible: the count must contain an error.', 'よって全ラベル三角形の数は奇数で、4個はありえません。数え方に誤りがあります。']],
      };
    },
  ];
})();
