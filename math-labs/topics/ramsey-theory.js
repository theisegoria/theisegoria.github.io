'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * 1. Two-colorings of the edges of K_n, stored as one 0/1 entry per edge i<j. monoTriangles lists the monochromatic
   *    triangles; Goodman's identity counts them from the degrees alone: with r_v edges of color 0 and b_v of color 1 at
   *    v, #mono = C(n,3) - (1/2) sum_v r_v b_v, because a triangle that is not monochromatic has exactly two vertices where
   *    its two edges differ in color. pigeonhole(v) is the textbook proof that R(3,3) <= 6: of the n-1 edges at v some
   *    color c has at least 3; if an edge among their far ends has color c it closes a c-triangle with v, otherwise
   *    those far ends span a triangle of the other color.
   * 2. Erdos (1947): color each edge of K_n by a fair coin. A fixed k-set is monochromatic with probability 2^{1-C(k,2)},
   *    so the expected number of monochromatic K_k is E = C(n,k) 2^{1-C(k,2)}. If E < 1, some coloring has none, so
   *    R(k,k) > n; at n = floor(2^{k/2}) one has E < 1 for k >= 3. monoCliques counts monochromatic k-cliques exactly by
   *    extending cliques through common neighborhoods.
   * 3. Van der Waerden: a coloring of {1..n} with no monochromatic k-term arithmetic progression. apSearch runs the
   *    depth-first search that colors 1, 2, 3, ... in turn and backtracks as soon as a progression ending at the newest
   *    number is monochromatic; it counts the progression-free colorings of every [m], records the search for the
   *    animation and finds the first coloring in search order. W(2,3) = 9 and W(2,4) = 35.
   */
  const binom = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return Math.round(r); };
  const binomBig = (n, k) => { if (k < 0 || k > n) return 0n; let r = 1n; for (let i = 1; i <= k; i++) r = (r * BigInt(n - k + i)) / BigInt(i); return r; };
  const mulberry = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  /* ---- 1. edge colorings of K_n ---- */
  const edgeCache = new Map();
  const edgesOf = (n) => { if (!edgeCache.has(n)) { const E = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) E.push([i, j]); edgeCache.set(n, E); } return edgeCache.get(n); };
  const eIdx = (n, i, j) => { if (i > j) [i, j] = [j, i]; return (i * (2 * n - i - 1)) / 2 + (j - i - 1); };
  const randomColoring = (n, seed) => { const rnd = mulberry(seed * 7919 + n * 131 + 17), m = (n * (n - 1)) / 2, c = new Int8Array(m); for (let e = 0; e < m; e++) c[e] = rnd() < 0.5 ? 0 : 1; return c; };
  // pattern 0: extremal (K5: pentagon in color 0, pentagram in color 1; K6: two color-0 triangles on the even and the
  // odd vertices, the bipartite rest in color 1, which has the fewest possible monochromatic triangles, two); 1: random
  function partyPattern(n, kind, seed) {
    if (kind === 1) return randomColoring(n, seed);
    const c = new Int8Array((n * (n - 1)) / 2);
    edgesOf(n).forEach(([i, j], e) => {
      if (n === 5) { const d = j - i; c[e] = d === 1 || d === 4 ? 0 : 1; }
      else c[e] = (i - j) % 2 === 0 ? 0 : 1;
    });
    return c;
  }
  const monoTriangles = (n, col) => { const out = []; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) { const x = col[eIdx(n, a, b)]; if (x === col[eIdx(n, a, c)] && x === col[eIdx(n, b, c)]) out.push([a, b, c, x]); } return out; };
  const degrees = (n, col) => { const r = Array(n).fill(0), b = Array(n).fill(0); edgesOf(n).forEach(([i, j], e) => { if (col[e]) { b[i]++; b[j]++; } else { r[i]++; r[j]++; } }); return { r, b }; };
  const goodman = (n, col) => { const { r, b } = degrees(n, col); return binom(n, 3) - r.reduce((s, x, v) => s + x * b[v], 0) / 2; };
  const goodmanMin = (n) => binom(n, 3) - Math.floor((n / 2) * Math.floor(((n - 1) / 2) ** 2));
  function pigeonhole(n, col, v) {
    const groups = [[], []];
    for (let u = 0; u < n; u++) if (u !== v) groups[col[eIdx(n, u, v)]].push(u);
    const c = groups[0].length >= groups[1].length ? 0 : 1, G = groups[c];
    if (G.length < 3) return { groups, c, G, kind: 'none', tri: null };
    for (let s = 0; s < G.length; s++) for (let t = s + 1; t < G.length; t++) if (col[eIdx(n, G[s], G[t])] === c) return { groups, c, G, kind: 'with-v', tri: [v, G[s], G[t]], color: c };
    return { groups, c, G, kind: 'opposite', tri: [G[0], G[1], G[2]], color: 1 - c };
  }

  /* ---- 2. random colorings and monochromatic cliques ---- */
  function monoCliques(n, col, k, keep = 6) {
    const adj = [0, 1].map(() => Array.from({ length: n }, () => new Uint8Array(n)));
    edgesOf(n).forEach(([a, b], e) => { adj[col[e]][a][b] = 1; adj[col[e]][b][a] = 1; });
    let count = 0; const list = [];
    for (const c of [0, 1]) {
      const A = adj[c], cl = [];
      const rec = (cand) => {
        if (cl.length === k) { count++; if (list.length < keep) list.push([cl.slice(), c]); return; }
        for (let t = 0; t < cand.length; t++) {
          const u = cand[t], nc = [];
          for (let s = t + 1; s < cand.length; s++) if (A[u][cand[s]]) nc.push(cand[s]);
          if (cl.length + 1 + nc.length >= k) { cl.push(u); rec(nc); cl.pop(); }
        }
      };
      rec(Array.from({ length: n }, (_, i) => i));
    }
    return { count, list };
  }
  const expectedMono = (n, k) => binom(n, k) * 2 ** (1 - binom(k, 2));
  // the largest n with C(n,k) 2^{1-C(k,2)} < 1, exactly, in integers
  const erdosBound = (k) => {
    const lim = 1n << BigInt(binom(k, 2) - 1);
    let lo = k - 1, hi = k; while (binomBig(hi, k) < lim) { lo = hi; hi *= 2; } // C(lo,k) < lim <= C(hi,k)
    while (hi - lo > 1) { const mid = Math.floor((lo + hi) / 2); if (binomBig(mid, k) < lim) lo = mid; else hi = mid; }
    return lo;
  };
  const SAMPLES = 300, sampleCache = new Map();
  const sampleCounts = (n, k) => { const key = `${n},${k}`; if (!sampleCache.has(key)) sampleCache.set(key, Array.from({ length: SAMPLES }, (_, s) => monoCliques(n, randomColoring(n, s + 1), k, 0).count)); return sampleCache.get(key); };
  const KNOWN = { 3: [6, 6], 4: [18, 18], 5: [43, 46] };

  /* ---- 3. van der Waerden: progression-free colorings of {1..n} ---- */
  const WV = { 3: 9, 4: 35 };
  const searchCache = new Map();
  function apSearch(k, N, stopAtFirst = false) {
    const key = `${k},${N},${stopAtFirst ? 1 : 0}`;
    if (searchCache.has(key)) return searchCache.get(key);
    const col = new Int8Array(N + 1), cnt = Array(N + 1).fill(0), pos = [], clr = [], ok = [];
    let first = null, done = false;
    cnt[0] = 1;
    const bad = (p) => { for (let d = 1; (k - 1) * d < p; d++) { let m = true; for (let j = 1; j < k && m; j++) if (col[p - j * d] !== col[p]) m = false; if (m) return d; } return 0; };
    const rec = (p) => {
      if (p > N) { if (!first) first = Array.from(col.slice(1)); if (stopAtFirst) done = true; return; }
      for (const c of [0, 1]) {
        if (done) return;
        col[p] = c; const d = bad(p);
        pos.push(p); clr.push(c); ok.push(d);
        if (!d) { cnt[p]++; rec(p + 1); }
      }
    };
    rec(1);
    const res = { k, N, cnt, first, nodes: pos.length, pos: Int16Array.from(pos), clr: Int8Array.from(clr), bad: Int16Array.from(ok) };
    searchCache.set(key, res);
    return res;
  }
  const countFree = (k, m) => apSearch(k, m).cnt[m];
  const extremal = (k) => apSearch(k, WV[k] - 1, true).first;
  const monoAPs = (c, k) => { const n = c.length, out = []; for (let d = 1; (k - 1) * d < n; d++) for (let a = 1; a + (k - 1) * d <= n; a++) { let m = true; for (let j = 1; j < k && m; j++) if (c[a - 1 + j * d] !== c[a - 1]) m = false; if (m) out.push([a, d, c[a - 1]]); } return out; };
  function vdwPattern(n, k, kind, seed) {
    if (kind === 1) { const rnd = mulberry(seed * 104729 + n * 37 + k); return Array.from({ length: n }, () => (rnd() < 0.5 ? 0 : 1)); }
    if (kind === 2) return Array.from({ length: n }, (_, i) => i % 2);
    const ext = extremal(k); return Array.from({ length: n }, (_, i) => ext[i % ext.length]);
  }
  // Schur: colorings of {1..n} with no monochromatic x + y = z (x <= y, or x < y for the weak version)
  const schurFree = (n, weak = false) => { let c = 0; for (let m = 0; m < 1 << n; m++) { const col = (x) => (m >> (x - 1)) & 1; let good = true; for (let x = 1; x <= n && good; x++) for (let y = weak ? x + 1 : x; x + y <= n && good; y++) if (col(x) === col(y) && col(y) === col(x + y)) good = false; if (good) c++; } return c; };

  const M = { binom, binomBig, mulberry, edgesOf, eIdx, randomColoring, partyPattern, monoTriangles, degrees, goodman, goodmanMin, pigeonhole,
    monoCliques, expectedMono, erdosBound, sampleCounts, SAMPLES, KNOWN, WV, apSearch, countFree, extremal, monoAPs, vdwPattern, schurFree };
  (window.LabModels = window.LabModels || {})['ramsey-theory'] = M;

  /* shared drawing helpers */
  const COL = ['c1', 'c2'];
  const CN = [['blue', '青'], ['orange', 'オレンジ']];
  const clickable = (f, elm, fn, label) => { elm.style.cursor = 'pointer'; elm.setAttribute('tabindex', '0'); elm.setAttribute('role', 'button'); elm.setAttribute('aria-label', label); elm.addEventListener('click', fn); elm.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } }); elm.style.pointerEvents = 'all'; f.layers.ui.appendChild(elm); };
  const ring = (i, n, r = 1) => { const a = Math.PI / 2 - (2 * Math.PI * i) / n; return [r * Math.cos(a), r * Math.sin(a)]; };
  const bez = (p, q, c, m = 24) => L.seq(m + 1, (i) => { const t = i / m, s = 1 - t; return [s * s * p[0] + 2 * s * t * c[0] + t * t * q[0], s * s * p[1] + 2 * s * t * c[1] + t * t * q[1]]; });

  /* ================= 1. R(3,3) = 6: the party problem ================= */
  D['ram-party-triangles'] = {
    render(ctx, v) {
      const st = ctx.state, n = clamp(Math.round(v.n), 5, 6), pat = clamp(Math.round(v.pattern), 0, 1), seed = clamp(Math.round(v.seed), 1, 40);
      const key = `${n},${pat},${seed}`;
      if (st.key !== key || !st.col) { st.key = key; st.col = partyPattern(n, pat, seed); }
      const vv = clamp(Math.round(v.v), 1, n) - 1, col = st.col, E = edgesOf(n);
      const tris = monoTriangles(n, col), { r, b } = degrees(n, col), pf = pigeonhole(n, col, vv), sumRB = r.reduce((s, x, i) => s + x * b[i], 0);

      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The complete graph \(K_${n}\) with every edge colored blue or orange. Click an edge to switch its color. Shaded triangles are monochromatic. Drag the gold handle to any vertex \(v\): the proof on the right starts there, and its triangle glows gold here.`,
        tx`すべての辺を青かオレンジに塗った完全グラフ \(K_${n}\) です。辺をクリックすると色が入れ替わります。網かけの三角形は単色の三角形です。金色のハンドルを好きな頂点 \(v\) へドラッグしてください。右の証明はそこから始まり、その証明が見つけた三角形がここで金色に光ります。`));
      const g1 = L.h('div', '', c1);
      const cap2 = L.h('p', 'lab-cap', c2), g2 = L.h('div', '', c2), leg = L.h('div', '', ctx.host);

      const f = L.fig(g1, { x: [-1.32, 1.32], y: [-1.3, 1.3], equal: true, axes: false, grid: false, maxH: 430 });
      const P = L.seq(n, (i) => ring(i, n));
      if (pf.tri) { const [a, bb, c] = pf.tri; for (const [p, q] of [[a, bb], [bb, c], [a, c]]) f.seg(P[p], P[q], { c: 'hl', w: 12, op: 0.42, layer: 'under' }); }
      const inTri = new Set();
      for (const [a, bb, c, x] of tris) {
        f.poly([P[a], P[bb], P[c]], { c: COL[x], fill: COL[x], fo: 0.12, w: 0, layer: 'under' });
        inTri.add(eIdx(n, a, bb)); inTri.add(eIdx(n, a, c)); inTri.add(eIdx(n, bb, c));
      }
      E.forEach(([a, bb], e) => f.seg(P[a], P[bb], { c: COL[col[e]], w: inTri.has(e) ? 4.6 : 2.3, op: inTri.has(e) ? 1 : 0.82 }));
      E.forEach(([a, bb], e) => {
        const pa = P[a], pb = P[bb], s = 0.13, A = [pa[0] + (pb[0] - pa[0]) * s, pa[1] + (pb[1] - pa[1]) * s], B = [pb[0] + (pa[0] - pb[0]) * s, pb[1] + (pa[1] - pb[1]) * s];
        const hit = f.seg(A, B, { c: 'ink', w: 15, op: 0 });
        clickable(f, hit, () => { st.col[e] ^= 1; ctx.redraw(); }, T(`edge from vertex ${a + 1} to vertex ${bb + 1}, ${CN[col[e]][0]}: click to switch`, `頂点 ${a + 1} と頂点 ${bb + 1} を結ぶ辺（${CN[col[e]][1]}）：クリックで色を入れ替えます`));
      });
      P.forEach((p, i) => {
        f.dot(p[0], p[1], { c: 'ink', r: 6, layer: 'main' });
        const q = ring(i, n, 1.17);
        f.text(q[0], q[1], String(i + 1), { anchor: 'middle', dy: 5, c: i === vv ? 'ink' : 'muted', layer: 'main' });
      });
      f.handle(P[vv][0], P[vv][1], { c: 'hl', r: 8.5, label: T(`vertex v, now vertex ${vv + 1}`, `頂点 v（いまは頂点 ${vv + 1}）`), onDrag: (X, Y) => {
        let best = 0, bd = Infinity; P.forEach((p, j) => { const d = (p[0] - X) ** 2 + (p[1] - Y) ** 2; if (d < bd) { bd = d; best = j; } });
        if (best !== vv) ctx.set('v', best + 1);
      } });

      // the pigeonhole proof from v
      const [g0, g1n] = pf.groups, order = [...g0, ...g1n], m = order.length;
      const ys = order.map((u, i) => 1 - (i + (i >= g0.length ? 0.6 : 0)) / (m - 1 + 0.6));
      const yOf = new Map(order.map((u, i) => [u, ys[i]]));
      const f2 = L.fig(g2, { x: [-0.42, 2.78], y: [-0.1, 1.1], aspect: 0.86, axes: false, grid: false, maxH: 430 });
      const V0 = [0, 0.5], X1 = 1.05, arcC = (ya, yb) => [X1 + 0.12 + 1.75 * Math.abs(ya - yb), (ya + yb) / 2];
      const G = pf.G, gold = pf.tri ? new Set([[0, 1], [1, 2], [0, 2]].map(([s, t]) => [pf.tri[s], pf.tri[t]].sort((x, y) => x - y).join())) : new Set();
      const isGold = (a, bb) => gold.has([a, bb].sort((x, y) => x - y).join());
      for (const u of order) {
        const e = eIdx(n, u, vv), q = [X1, yOf.get(u)];
        if (isGold(u, vv)) f2.seg(V0, q, { c: 'hl', w: 11, op: 0.42, layer: 'under' });
        f2.seg(V0, q, { c: COL[col[e]], w: 2.8, op: G.includes(u) || pf.kind === 'none' ? 1 : 0.45 });
      }
      if (G.length >= 3 || pf.kind === 'none') {
        const arcs = pf.kind === 'none' ? [] : G;
        for (let s = 0; s < arcs.length; s++) for (let t = s + 1; t < arcs.length; t++) {
          const a = arcs[s], bb = arcs[t], ya = yOf.get(a), yb = yOf.get(bb), pts = bez([X1, ya], [X1, yb], arcC(ya, yb));
          if (isGold(a, bb)) f2.line(pts, { c: 'hl', w: 11, op: 0.42, layer: 'under' });
          f2.line(pts, { c: COL[col[eIdx(n, a, bb)]], w: 2.6 });
        }
      }
      f2.dot(V0[0], V0[1], { c: 'hl', r: 8, layer: 'main' });
      f2.text(V0[0], V0[1], tx`\(v=${vv + 1}\)`, { anchor: 'end', dx: -13, dy: 5, layer: 'main' });
      for (const u of order) { f2.dot(X1, yOf.get(u), { c: 'ink', r: 5.5, layer: 'main' }); f2.text(X1, yOf.get(u), String(u + 1), { anchor: 'middle', dy: -11, small: true, layer: 'main' }); }
      [g0, g1n].forEach((g, c) => { if (!g.length) return; const yy = g.reduce((s, u) => s + yOf.get(u), 0) / g.length; f2.text(2.74, yy, T(`${g.length} ${CN[c][0]}`, `${CN[c][1]} ${g.length} 本`), { anchor: 'end', dy: 5, small: true, c: COL[c], layer: 'main' }); });

      const tri = pf.tri ? pf.tri.map((x) => x + 1) : null, cN = CN[pf.c], oN = CN[1 - pf.c], an = (w) => (w[0] === 'o' ? 'an' : 'a');
      if (pf.kind === 'with-v') L.setText(cap2, T(tx`The proof from \(v\). The \(${n - 1}\) edges at \(v\) fall into two colors, so one color has at least \(\lceil ${n - 1}/2\rceil=${Math.ceil((n - 1) / 2)}\) of them: here \(${G.length}\) are ${cN[0]}. The arcs on the right are the edges among their far ends. The arc from ${tri[1]} to ${tri[2]} is ${cN[0]} as well, so \(v\), ${tri[1]}, ${tri[2]} is ${an(cN[0])} ${cN[0]} triangle.`,
        tx`\(v\) からの証明です。\(v\) の \(${n - 1}\) 本の辺は 2 色に分かれるので、どちらかの色が少なくとも \(\lceil ${n - 1}/2\rceil=${Math.ceil((n - 1) / 2)}\) 本あります。ここでは \(${G.length}\) 本が${cN[1]}です。右の弧は、それらの辺の行き先どうしを結ぶ辺です。${tri[1]} と ${tri[2]} を結ぶ弧も${cN[1]}なので、\(v\)、${tri[1]}、${tri[2]} は${cN[1]}の三角形です。`));
      else if (pf.kind === 'opposite') L.setText(cap2, T(tx`The proof from \(v\). The \(${n - 1}\) edges at \(v\) fall into two colors, so one color has at least \(${Math.ceil((n - 1) / 2)}\) of them: here \(${G.length}\) are ${cN[0]}. None of the arcs among their far ends is ${cN[0]}, since ${an(cN[0])} ${cN[0]} arc would close ${an(cN[0])} ${cN[0]} triangle with \(v\). So all of them are ${oN[0]}, and ${tri.join(', ')} is ${an(oN[0])} ${oN[0]} triangle.`,
        tx`\(v\) からの証明です。\(v\) の \(${n - 1}\) 本の辺は 2 色に分かれるので、どちらかの色が少なくとも \(${Math.ceil((n - 1) / 2)}\) 本あります。ここでは \(${G.length}\) 本が${cN[1]}です。それらの行き先どうしを結ぶ弧には${cN[1]}のものがありません。${cN[1]}の弧があれば \(v\) と${cN[1]}の三角形を作るからです。したがってすべて${oN[1]}で、${tri.join('、')} は${oN[1]}の三角形です。`));
      else L.setText(cap2, T(tx`The proof from \(v\) needs three edges of one color at \(v\). In \(K_5\) a vertex has only four edges, and here they split \(${g0.length}+${g1n.length}\), so the argument stops. This is exactly the room that lets \(K_5\) avoid monochromatic triangles, and that \(K_6\), with five edges at every vertex, does not have.`,
        tx`\(v\) からの証明には、\(v\) に同じ色の辺が 3 本必要です。\(K_5\) では各頂点の辺は 4 本しかなく、ここでは \(${g0.length}+${g1n.length}\) に分かれるので、議論はここで止まります。この余地こそが \(K_5\) に単色の三角形を避けさせるもので、各頂点に辺が 5 本ある \(K_6\) にはこの余地がありません。`));

      L.legend(leg, [{ c: 'c1', label: T('blue edges', '青い辺') }, { c: 'c2', label: T('orange edges', 'オレンジの辺') }, { c: 'c1', kind: 'fill', label: T('monochromatic triangles', '単色の三角形') }, { c: 'hl', kind: 'dot', label: T(tx`the vertex \(v\) and the triangle its proof finds`, tx`頂点 \(v\) と、その証明が見つける三角形`) }]);

      const tot = binom(n, 3), gm = goodmanMin(n);
      ctx.readout([
        { k: T('monochromatic triangles', '単色の三角形'), v: `\\(${tris.length}\\)`, tone: tris.length ? 'key' : 'good' },
        { k: T(tx`Goodman: \(\binom{n}{3}-\tfrac12\sum_v r_vb_v\)`, tx`グッドマン：\(\binom{n}{3}-\tfrac12\sum_v r_vb_v\)`), v: `\\(${tot}-\\tfrac12\\cdot ${sumRB}=${goodman(n, col)}\\)` },
        { k: T(tx`at \(v\): blue \(r_v\), orange \(b_v\)`, tx`\(v\) で：青 \(r_v\)、オレンジ \(b_v\)`), v: `\\(${r[vv]},\\ ${b[vv]}\\)` },
        { k: T(tx`fewest possible in \(K_${n}\)`, tx`\(K_${n}\) での最小値`), v: `\\(${gm}\\)` },
      ], n === 5
        ? (tris.length === 0 ? T(tx`No monochromatic triangle: this coloring of \(K_5\) shows \(R(3,3)>5\). It is the pentagon in one color and the pentagram in the other, and up to swapping colors and relabelling vertices it is the only one.`, tx`単色の三角形がありません。この \(K_5\) の塗り分けが \(R(3,3)>5\) を示します。一方の色が五角形、もう一方が五芒星で、色の入れ替えと頂点の付け替えを除けば、このような塗り分けはこれしかありません。`)
          : T(tx`Each non-monochromatic triangle has exactly two vertices where its two edges differ in color, and a vertex \(v\) sits at \(r_vb_v\) such corners. That is Goodman's count. Try to reach \(0\): the extremal pattern does it.`, tx`単色でない三角形には、2 辺の色が異なる頂点がちょうど 2 つあり、頂点 \(v\) にはそのような角が \(r_vb_v\) 個あります。これがグッドマンの数え方です。\(0\) を目指してください。極値の配置がそれを実現します。`))
        : T(tx`However you click, the count never drops below \(${gm}\): every one of the \(2^{15}=32768\) colorings of \(K_6\) has a monochromatic triangle, so \(R(3,3)=6\). Goodman's identity gives at least two, since \(r_vb_v\le 2\cdot3\) at every vertex.`, tx`どうクリックしても、数は \(${gm}\) より下がりません。\(K_6\) の \(2^{15}=32768\) 通りの塗り分けのどれにも単色の三角形があるので、\(R(3,3)=6\) です。どの頂点でも \(r_vb_v\le 2\cdot3\) なので、グッドマンの等式から少なくとも 2 個あることがわかります。`));
    },
  };

  /* ================= 2. Erdos: random colorings and the lower bound ================= */
  const log10 = Math.log10;
  const sup = (x) => (x >= 1e4 || (x > 0 && x < 1e-3) ? L.fmt(x, 3) : x >= 100 ? x.toFixed(0) : x >= 1 ? x.toFixed(2) : x.toFixed(4));
  D['ram-erdos-random'] = {
    render(ctx, v) {
      const st = ctx.state, k = clamp(Math.round(v.k), 3, 5), n = clamp(Math.round(v.n), 4, 30), seed = clamp(Math.round(v.seed), 1, 40);
      st.anim?.stop();
      const col = randomColoring(n, seed), mc = monoCliques(n, col, k, 4), Ek = expectedMono(n, k), counts = sampleCounts(n, k), nStar = erdosBound(k);
      const meanAll = counts.reduce((s, x) => s + x, 0) / counts.length, zeroAll = counts.filter((x) => x === 0).length;

      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`One random coloring of \(K_{${n}}\) (sample ${seed}): every edge is blue or orange by a fair coin. Thick edges are monochromatic copies of \(K_${k}\) (up to four drawn), their vertices ringed in gold.`,
        tx`\(K_{${n}}\) のランダムな塗り分けの 1 つです（標本 ${seed}）。各辺を公平な硬貨で青かオレンジにします。太い辺は単色の \(K_${k}\) で（4 個まで描きます）、その頂点を金色の輪で示します。`));
      const g1 = L.h('div', '', c1);
      const capS = L.h('p', 'lab-cap', c1), gS = L.h('div', '', c1), ah = L.h('div', '', c1);
      L.setText(capS, T(tx`The number of monochromatic \(K_${k}\) in ${SAMPLES} independent colorings (dots) and its running mean (blue). Linearity of expectation says the mean is \(E=\binom{${n}}{${k}}2^{1-\binom{${k}}{2}}\) (dashed), whatever the dependence between overlapping cliques.`,
        tx`${SAMPLES} 個の独立な塗り分けでの単色の \(K_${k}\) の個数（点）と、その累積平均（青）です。期待値の線形性により、重なり合うクリークの間に依存があっても、平均は \(E=\binom{${n}}{${k}}2^{1-\binom{${k}}{2}}\)（破線）になります。`));
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The expected number \(E\) of monochromatic \(K_${k}\) as \(n\) grows, on a logarithmic scale (the other clique sizes faint). Drag the gold handle along the curve. Where \(E<1\) (teal) some coloring must have none, since a count that averages below 1 is somewhere 0: there \(R(${k},${k})>n\).`,
        tx`\(n\) を増やしたときの単色の \(K_${k}\) の個数の期待値 \(E\) を、対数目盛で示します（ほかのクリークの大きさは薄く描いています）。金色のハンドルを曲線に沿ってドラッグしてください。\(E<1\) の範囲（青緑）では、平均が 1 未満の個数はどこかで 0 になるので、単色の \(K_${k}\) をもたない塗り分けが必ずあり、そこでは \(R(${k},${k})>n\) です。`));
      const g2 = L.h('div', '', c2), leg = L.h('div', '', ctx.host);

      // the random coloring
      const f = L.fig(g1, { x: [-1.22, 1.22], y: [-1.2, 1.2], equal: true, axes: false, grid: false, maxH: 400 });
      const P = L.seq(n, (i) => ring(i, n)), E = edgesOf(n), thick = new Map(), ringV = new Set();
      for (const [cl, c] of mc.list) { for (let s = 0; s < cl.length; s++) { ringV.add(cl[s]); for (let t = s + 1; t < cl.length; t++) thick.set(eIdx(n, cl[s], cl[t]), c); } }
      const thin = n <= 10 ? 1.6 : n <= 18 ? 1 : 0.7, op = n <= 10 ? 0.7 : n <= 18 ? 0.45 : 0.32;
      E.forEach(([a, b], e) => { if (!thick.has(e)) f.seg(P[a], P[b], { c: COL[col[e]], w: thin, op, layer: 'under' }); });
      for (const [e, c] of thick) { const [a, b] = E[e]; f.seg(P[a], P[b], { c: COL[c], w: 3.6 }); }
      P.forEach((p, i) => { f.dot(p[0], p[1], { c: 'ink', r: n <= 18 ? 4.5 : 3.4, layer: 'main' }); if (ringV.has(i)) f.dot(p[0], p[1], { c: 'hl', r: 9, hollow: true, layer: 'main' }); });

      // the sampling strip (animated)
      const ymax = Math.max(1, Math.max(...counts), 2 * Ek) * 1.08;
      const fs = L.fig(gS, { x: [0, SAMPLES], y: [0, ymax], aspect: 0.36, maxH: 210, xlabel: T('colorings sampled', '標本にした塗り分けの数'), ylabel: tx`\(\#K_${k}\)` });
      fs.hline(Ek, { c: 'c2', w: 2, dash: '6 4', layer: 'main' });
      fs.text(SAMPLES, Ek, tx`\(E=${sup(Ek)}\)`, { anchor: 'end', dx: -4, dy: -7, small: true, c: 'c2', layer: 'main' });
      const runMean = []; { let s = 0; counts.forEach((x, i) => { s += x; runMean.push([i + 1, s / (i + 1)]); }); }
      st.anim = L.animator(ah, (dt, t, lab) => {
        const dur = 4, done = t >= dur, m = done ? SAMPLES : Math.max(1, Math.floor((t / dur) * SAMPLES));
        fs.clear('over');
        for (let i = 0; i < m; i++) fs.dot(i + 0.5, Math.min(counts[i], ymax), { c: 'muted', r: 1.7, layer: 'over' });
        fs.line(runMean.slice(0, m), { c: 'c1', w: 2.6, layer: 'over' });
        const z = counts.slice(0, m).filter((x) => x === 0).length;
        lab.textContent = T(`${m} colorings, mean ${runMean[m - 1][1].toFixed(2)}, with none: ${((100 * z) / m).toFixed(0)}%`, `塗り分け ${m} 個、平均 ${runMean[m - 1][1].toFixed(2)}、単色なし ${((100 * z) / m).toFixed(0)}%`);
        return !done;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Sample colorings', '塗り分けを標本にとる') });

      // E(n) on a log scale
      const f2 = L.fig(g2, { x: [3.5, 30.5], y: [-3.3, 3.6], aspect: 0.82, maxH: 470, xlabel: tx`\(n\)`, ylabel: T(tx`expected number \(E\)`, tx`期待値 \(E\)`),
        ticksX: [[5, '5'], [10, '10'], [15, '15'], [20, '20'], [25, '25'], [30, '30']], ticksY: [[-2, '0.01'], [-1, '0.1'], [0, '1'], [1, '10'], [2, '100'], [3, '1000']] });
      if (nStar >= 4) f2.rect(3.5, -3.3, nStar + 0.5 - 3.5, 6.9, { c: 'c3', fill: 'c3', fo: 0.12, nostroke: true, layer: 'under' });
      f2.hline(0, { c: 'muted', w: 1.4, dash: '5 4' });
      for (const kk of [3, 4, 5]) {
        const pts = []; for (let x = Math.max(4, kk); x <= 30; x++) pts.push([x, clamp(log10(expectedMono(x, kk)), -3.3, 3.6)]);
        f2.line(pts, { c: kk === k ? 'c1' : 'muted', w: kk === k ? 2.8 : 1.3, op: kk === k ? 1 : 0.6 });
        if (kk !== k) { const at = pts.find((p) => p[0] === (kk === 3 ? 10 : kk === 4 ? 14 : 20)); f2.text(at[0], at[1], tx`\(k=${kk}\)`, { anchor: kk < k ? 'end' : 'start', dx: kk < k ? -4 : 4, dy: kk < k ? -7 : 17, small: true, c: 'muted', layer: 'main' }); }
      }
      if (nStar >= 4) { f2.vline(nStar, { c: 'c3', w: 1.6, dash: '4 3' }); f2.text(nStar, 2.35, tx`\(R(${k},${k})>${nStar}\)`, { anchor: 'start', dx: 6, small: true, c: 'c3', layer: 'main' }); }
      const kn = KNOWN[k];
      if (kn[0] <= 30) { f2.vline(kn[0], { c: 'c2', w: 1.6, dash: '2 3' }); f2.text(kn[0], -2.85, tx`\(R(${k},${k})=${kn[0]}\)`, { anchor: kn[0] < 12 ? 'start' : 'end', dx: kn[0] < 12 ? 5 : -5, small: true, c: 'c2', layer: 'main' }); }
      const sq = 2 ** (k / 2);
      if (sq >= 3.5) { f2.vline(sq, { c: 'c4', w: 1.4, dash: '6 3' }); f2.text(sq, -2.45, tx`\(2^{${k}/2}\)`, { anchor: 'start', dx: 6, small: true, c: 'c4', layer: 'main' }); }
      const hy = n >= k ? clamp(log10(Ek), -3.3, 3.6) : -3.3;
      f2.handle(n, hy, { c: 'hl', r: 8, bounds: [4, 30, -3.3, 3.6], label: T(`number of vertices n, now ${n}`, `頂点数 n（いまは ${n}）`), onDrag: (X) => { const nn = clamp(Math.round(X), 4, 30); if (nn !== n) ctx.set('n', nn); } });

      L.legend(leg, [{ c: 'c1', label: T(tx`\(E\) for \(k=${k}\); running mean of the samples`, tx`\(k=${k}\) での \(E\)、標本の累積平均`) }, { c: 'c2', dash: true, label: T(tx`\(E\) in the strip; the true \(R(k,k)\) on the chart`, tx`帯グラフの \(E\)、グラフ上の真の \(R(k,k)\)`) }, { c: 'c3', kind: 'fill', label: T(tx`\(E<1\): a coloring with no monochromatic \(K_k\) exists`, tx`\(E<1\)：単色の \(K_k\) のない塗り分けが存在`) }, { c: 'c4', dash: true, label: tx`\(2^{k/2}\)` }]);

      const knownTeX = kn[0] === kn[1] ? `${kn[0]}` : `${kn[0]}\\le R(${k},${k})\\le ${kn[1]}`;
      ctx.readout([
        { k: tx`\(E=\binom{n}{k}2^{1-\binom{k}{2}}\)`, v: `\\(\\binom{${n}}{${k}}2^{${1 - binom(k, 2)}}=${sup(Ek)}\\)`, tone: Ek < 1 ? 'good' : 'key' },
        { k: T(tx`monochromatic \(K_${k}\) in this coloring`, tx`この塗り分けの単色の \(K_${k}\)`), v: `\\(${mc.count}\\)` },
        { k: T(`mean over ${SAMPLES} samples; share with none`, `${SAMPLES} 標本の平均、単色なしの割合`), v: `\\(${meanAll.toFixed(2)},\\ ${((100 * zeroAll) / SAMPLES).toFixed(0)}\\%\\)` },
        { k: T(tx`Erdős: largest \(n\) with \(E<1\)`, tx`エルデシュ：\(E<1\) となる最大の \(n\)`), v: `\\(${nStar}\\ \\ (2^{${k}/2}\\approx${sq.toFixed(2)})\\)` },
        { k: T(tx`known \(R(${k},${k})\)`, tx`既知の \(R(${k},${k})\)`), v: `\\(${knownTeX}\\)` },
      ], Ek < 1
        ? T(tx`Here \(E<1\), so at least a fraction \(1-E=${(1 - Ek).toFixed(3)}\) of all colorings of \(K_{${n}}\) have no monochromatic \(K_${k}\) at all, and \(R(${k},${k})>${n}\). The argument names no such coloring; finding one explicitly for large \(k\) is still open.`,
          tx`ここでは \(E<1\) なので、\(K_{${n}}\) の塗り分けのうち少なくとも割合 \(1-E=${(1 - Ek).toFixed(3)}\) は単色の \(K_${k}\) をまったくもたず、\(R(${k},${k})>${n}\) です。この議論はそのような塗り分けを一つも名指ししません。大きな \(k\) で具体的に構成することは今も未解決です。`)
        : T(tx`Here \(E\ge1\) and the first-moment argument proves nothing, although colorings with none may still exist, as they do up to \(n=${kn[0] - 1}\). For every \(k\ge3\) the bound \(n=\lfloor 2^{k/2}\rfloor\) has \(E<1\), while the true \(R(k,k)\) lies below \(4^k\).`,
          tx`ここでは \(E\ge1\) で、1 次モーメントの議論からは何も言えません。それでも単色のない塗り分けは存在しうるもので、実際 \(n=${kn[0] - 1}\) までは存在します。\(k\ge3\) ならどの \(k\) でも \(n=\lfloor 2^{k/2}\rfloor\) で \(E<1\) となり、一方で真の \(R(k,k)\) は \(4^k\) より小さくなります。`));
    },
  };

  /* ================= 3. van der Waerden: monochromatic progressions ================= */
  const arcH = (d) => 0.32 + 0.5 * Math.sqrt(d);
  // a row of cells 1..n in figure f, centred on y = 0, with arcs for the given progressions
  function drawRow(f, c, n, aps, k, o = {}) {
    for (const [a, d, x] of aps) {
      for (let j = 0; j < k - 1; j++) {
        const p = a + j * d, q = p + d, h = arcH(d);
        f.line(bez([p, 0.45], [q, 0.45], [(p + q) / 2, 0.45 + 2 * h]), { c: COL[x], w: o.thin ? 1.3 : 2, op: o.thin ? 0.55 : 0.85, layer: 'under' });
      }
    }
    const cellPx = Math.abs(f.X(1) - f.X(0));
    for (let i = 1; i <= n; i++) {
      const x = c[i - 1];
      f.rect(i - 0.42, -0.42, 0.84, 0.84, x === undefined || x < 0 ? { c: 'muted', fill: 'muted', fo: 0.06, w: 1, op: 0.6 } : { c: COL[x], fill: COL[x], fo: 0.82, w: 1.2 });
      if (cellPx >= 15) f.text(i, 0, String(i), { anchor: 'middle', dy: 4, small: true, c: 'ink', layer: 'main' });
    }
  }
  D['ram-arithmetic-progressions'] = {
    render(ctx, v) {
      const st = ctx.state, k = clamp(Math.round(v.k), 3, 4), n = clamp(Math.round(v.n), 3, 36), pat = clamp(Math.round(v.pattern), 0, 2), seed = clamp(Math.round(v.seed), 1, 40);
      const key = `${k},${n},${pat},${seed}`;
      if (st.key !== key || !st.c) { st.key = key; st.c = vdwPattern(n, k, pat, seed); }
      st.anim?.stop();
      const c = st.c, aps = monoAPs(c, k), W = WV[k], full = apSearch(k, W), free = n < W ? full.cnt[n] : 0;
      const srch = apSearch(k, n, true);

      ctx.host.replaceChildren();
      const capA = L.h('p', 'lab-cap', ctx.host), gA = L.h('div', '', ctx.host);
      L.setText(capA, T(tx`The numbers \(1,\dots,${n}\), each colored blue or orange. Click a number to switch its color. Every monochromatic ${k}-term arithmetic progression \(a,\,a+d,\dots,a+${k - 1}d\) is drawn as a chain of arcs in its color, taller for larger \(d\). Van der Waerden's theorem: for \(n\ge W(2,${k})=${W}\) no coloring avoids them all.`,
        tx`数 \(1,\dots,${n}\) をそれぞれ青かオレンジに塗っています。数をクリックすると色が入れ替わります。単色の ${k} 項等差数列 \(a,\,a+d,\dots,a+${k - 1}d\) は、その色の弧のつながりとして描き、\(d\) が大きいほど弧は高くなります。ファン・デル・ヴェルデンの定理により、\(n\ge W(2,${k})=${W}\) ではどの塗り分けもそれらをすべて避けることはできません。`));
      const row = L.h('div', 'lab-row', ctx.host), cB = L.h('div', 'lab-col', row), cC = L.h('div', 'lab-col', row);
      const capB = L.h('p', 'lab-cap', cB), gB1 = L.h('div', '', cB), gB2 = L.h('div', '', cB), ah = L.h('div', '', cB);
      const capC = L.h('p', 'lab-cap', cC), gC = L.h('div', '', cC), leg = L.h('div', '', ctx.host);

      // A: your coloring
      const dMax = Math.max(1, ...aps.map((x) => x[1])), top = 0.45 + arcH(dMax) + 0.25, xr = n + 0.4;
      const fA = L.fig(gA, { x: [0.3, n + 0.7], y: [-0.62, top], aspect: clamp((top + 0.62) / xr, 0.14, 0.42), maxH: 240, axes: false, grid: false });
      drawRow(fA, c, n, aps, k);
      for (let i = 1; i <= n; i++) {
        const hit = fA.rect(i - 0.48, -0.5, 0.96, 1, { c: 'ink', fill: 'ink', fo: 0, op: 0, w: 0 });
        clickable(fA, hit, () => { st.c[i - 1] ^= 1; ctx.redraw(); }, T(`number ${i}, ${CN[c[i - 1]][0]}: click to switch`, `数 ${i}（${CN[c[i - 1]][1]}）：クリックで色を入れ替えます`));
      }

      // B: the backtracking search, animated
      const ok = !!srch.first, total = srch.nodes;
      L.setText(capB, T(tx`A computer proof. Depth-first search colors \(1,2,3,\dots\) in turn, blue first, and backs up whenever the newest number completes a monochromatic progression. ${ok ? tx`For \(n=${n}\) it finds a progression-free coloring after ${total} steps.` : tx`For \(n=${n}\) every branch dies: after ${total} steps no coloring is left, which proves \(W(2,${k})\le ${n}\).`} The trace below is the depth of the search at each step.`,
        tx`コンピュータによる証明です。深さ優先探索で \(1,2,3,\dots\) を順に（先に青で）塗り、新しい数が単色の等差数列を完成させるたびに引き返します。${ok ? tx`\(n=${n}\) では ${total} ステップで等差数列のない塗り分けが見つかります。` : tx`\(n=${n}\) ではすべての枝が行き止まりになり、${total} ステップで塗り分けが残らなくなります。これが \(W(2,${k})\le ${n}\) の証明です。`}下の線は、各ステップでの探索の深さです。`));
      const fB1 = L.fig(gB1, { x: [0.3, n + 0.7], y: [-0.62, 0.45 + arcH(Math.max(1, Math.floor((n - 1) / (k - 1)))) + 0.25], aspect: clamp((1.07 + arcH(Math.max(1, Math.floor((n - 1) / (k - 1))))) / xr, 0.14, 0.42), maxH: 200, axes: false, grid: false });
      const fB2 = L.fig(gB2, { x: [0, total * 1.07], y: [0, n + 0.5], aspect: 0.34, maxH: 170, xlabel: T('search step', '探索のステップ'), ylabel: T('depth', '深さ'), ticksX: [[0, '0'], [total, String(total)]], ticksY: [[0, '0'], [n, String(n)]] });
      const bins = Math.min(total, 420), binW = total / bins, env = [];
      for (let bI = 0; bI < bins; bI++) { let mx = 0; const s0 = Math.floor(bI * binW), s1 = Math.max(s0 + 1, Math.floor((bI + 1) * binW)); for (let s = s0; s < s1; s++) mx = Math.max(mx, srch.pos[s]); env.push([(s0 + s1) / 2, mx]); }
      const cur = new Int8Array(n).fill(-1); let curS = 0;
      const advance = (s) => { if (s < curS) { cur.fill(-1); curS = 0; } for (; curS < s; curS++) { const p = srch.pos[curS]; cur[p - 1] = srch.clr[curS]; for (let q = p; q < n; q++) cur[q] = -1; } };
      st.anim = L.animator(ah, (dt, t, lab) => {
        const dur = clamp(total / 450, 1.2, 9), done = t >= dur, s = done ? total : Math.max(1, Math.floor((t / dur) * total));
        advance(s);
        const last = s - 1, p = srch.pos[last], dBad = srch.bad[last];
        const shown = done && ok ? srch.first : Array.from(cur);
        fB1.clear('under'); fB1.clear('main'); fB1.clear('over');
        const killer = !(done && ok) && dBad ? [[p - (k - 1) * dBad, dBad, srch.clr[last]]] : [];
        drawRow(fB1, shown, n, killer, k);
        if (!(done && ok)) fB1.dot(p, -0.56, { c: 'hl', r: 4, layer: 'over' });
        fB2.clear('over');
        const upto = env.filter((e) => e[0] <= s);
        if (upto.length > 1) fB2.line(upto, { c: 'c4', w: 1.5, layer: 'over' });
        fB2.dot(s, p, { c: 'hl', r: 4, layer: 'over' });
        lab.textContent = T(`step ${s} of ${total}, depth ${p}`, `ステップ ${s} / ${total}、深さ ${p}`);
        return !done;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Run the search', '探索を実行') });

      // C: how many colorings survive
      L.setText(capC, T(tx`The number of colorings of \(\{1,\dots,m\}\) with no monochromatic ${k}-term progression, on a logarithmic scale. It climbs, then collapses to zero at \(m=W(2,${k})=${W}\). The gold bar is \(m=n\).`,
        tx`単色の ${k} 項等差数列をもたない \(\{1,\dots,m\}\) の塗り分けの数を、対数目盛で示します。数は増えたあと、\(m=W(2,${k})=${W}\) でゼロに落ちます。金色の棒が \(m=n\) です。`));
      const cmax = Math.max(...full.cnt.slice(1)), ytop = Math.ceil(log10(cmax) + 0.25);
      const ticksY = []; for (let e = 0; e <= ytop; e++) ticksY.push([e, String(10 ** e)]);
      const step = W > 12 ? 5 : 1, ticksX = []; for (let m = step; m <= W; m += step) ticksX.push([m, String(m)]);
      const fC = L.fig(gC, { x: [0.3, W + 0.7], y: [-0.25, ytop], aspect: 0.78, maxH: 380, xlabel: tx`\(m\)`, ylabel: T('colorings', '塗り分けの数'), ticksX, ticksY });
      for (let m = 1; m <= W; m++) {
        const cm = full.cnt[m], hgt = cm ? Math.max(0.05, log10(cm)) : 0, isN = m === n;
        if (cm) fC.rect(m - 0.38, 0, 0.76, hgt, { c: isN ? 'hl' : 'c3', fill: isN ? 'hl' : 'c3', fo: isN ? 0.9 : 0.55, w: 1 });
        else { fC.dot(m, 0, { c: isN ? 'hl' : 'c2', r: 5, layer: 'main' }); fC.text(m, 0, '0', { anchor: 'middle', dy: -10, small: true, c: 'c2', layer: 'main' }); }
      }

      L.legend(leg, [{ c: 'c1', kind: 'fill', label: T('blue', '青') }, { c: 'c2', kind: 'fill', label: T('orange', 'オレンジ') }, { c: 'c4', label: T('search depth', '探索の深さ') }, { c: 'c3', kind: 'fill', label: T('progression-free colorings', '等差数列のない塗り分け') }, { c: 'hl', kind: 'dot', label: T('the current number or n', '現在の数、または n') }]);

      ctx.readout([
        { k: T(tx`monochromatic ${k}-term progressions here`, tx`ここでの単色の ${k} 項等差数列`), v: `\\(${aps.length}\\)`, tone: aps.length ? 'key' : 'good' },
        { k: T(tx`progression-free colorings of \(\{1,\dots,${n}\}\)`, tx`\(\{1,\dots,${n}\}\) の等差数列のない塗り分け`), v: `\\(${free}\\)`, tone: free ? 'good' : 'warn' },
        { k: tx`\(W(2,${k})\)`, v: `\\(${W}\\)` },
        { k: T('search steps', '探索のステップ数'), v: `\\(${total}\\)` },
      ], aps.length === 0
        ? T(tx`No monochromatic progression: this coloring shows \(W(2,${k})>${n}\).${n === W - 1 ? tx` It is as long as such a coloring can be.` : ''}`, tx`単色の等差数列がありません。この塗り分けが \(W(2,${k})>${n}\) を示します。${n === W - 1 ? 'このような塗り分けとしては最も長いものです。' : ''}`)
        : n >= W ? T(tx`Since \(n\ge ${W}\), clicking can move the progressions around but never remove the last one.`, tx`\(n\ge ${W}\) なので、クリックで等差数列を動かすことはできても、最後の 1 つを消すことはできません。`)
          : T(tx`There are \(${free}\) colorings of \(\{1,\dots,${n}\}\) with no monochromatic ${k}-term progression; try to click your way to one.`, tx`\(\{1,\dots,${n}\}\) には単色の ${k} 項等差数列をもたない塗り分けが \(${free}\) 通りあります。クリックしてそれを探してください。`));
    },
  };
})();
