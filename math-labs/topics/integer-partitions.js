'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
  // numbers for TeX: fixed decimals, no exponent, no negative zero
  const fmt = (x, d = 3) => { if (!Number.isFinite(x)) return '\\infty'; const a = Number(x.toFixed(d)); return a === 0 ? '0' : (a < 0 ? '-' : '') + String(Math.abs(a)); };
  // integers (Number or BigInt) for TeX: thin spaces between groups of three, or a power of ten when very long
  const big = (x) => {
    const s = String(x), neg = s[0] === '-', d = neg ? s.slice(1) : s;
    if (d.length > 15) return (neg ? '-' : '') + `${d[0]}.${d.slice(1, 4)}\\times10^{${d.length - 1}}`;
    return (neg ? '-' : '') + d.replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
  };
  const tup = (l) => (l && l.length ? `(${l.join(',')})` : tx`\varnothing`);

  /* ---------------- models (no DOM) ----------------
   * 1. Partitions of n as Young diagrams (English convention: rows of boxes, longest on top). Conjugation reflects the
   *    diagram in its main diagonal. Franklin's involution acts on partitions into distinct parts: with s the smallest
   *    part and sigma the length of the slope (the run of parts l_1, l_1 - 1, ... down the right edge), it moves the
   *    bottom row onto the slope when s <= sigma and the slope down into a new bottom row when s > sigma. It changes the
   *    number of parts by one, and it is undefined exactly for (2k-1, ..., k) and (2k, ..., k+1), whose sizes are the
   *    pentagonal numbers k(3k -+ 1)/2. That proves Euler's pentagonal number theorem.
   * 2. The coefficients of prod_{k <= K} 1/(1 - x^k) count partitions with parts at most K. p(n) follows from Euler's
   *    recurrence p(n) = sum_j (-1)^{j+1} [p(n - j(3j-1)/2) + p(n - j(3j+1)/2)], exact as Number up to n = 299 and as
   *    BigInt beyond. Hardy-Ramanujan: p(n) ~ exp(pi sqrt(2n/3)) / (4 n sqrt 3).
   * 3. Plane partitions in an a x b x c box: heights h[i][j] in 0..c, weakly decreasing along rows and columns. MacMahon:
   *    the number is prod_{i<=a, j<=b} (i + j + c - 1)/(i + j - 1), and the volume generating function is the same product
   *    with every integer m replaced by 1 - q^m. Seen from the direction (1, 1, 1) the stack is a tiling of a hexagon
   *    with sides a, b, c, a, b, c by ab + bc + ca lozenges. A uniformly random stack is drawn exactly by coupling from
   *    the past with the monotone single-cube Markov chain, and for large boxes its frozen corners are bounded by the
   *    ellipse inscribed in the hexagon (Cohn, Larsen and Propp).
   */
  const SQ3 = Math.sqrt(3);

  /* ---- 1. partitions ---- */
  const partCache = new Map();
  // all partitions of n, parts in decreasing order, in reverse lexicographic order: (n), (n-1, 1), (n-2, 2), ...
  function partitions(n) {
    if (partCache.has(n)) return partCache.get(n);
    const out = [], cur = [];
    const rec = (rem, max) => {
      if (rem === 0) { out.push(cur.slice()); return; }
      for (let k = Math.min(rem, max); k >= 1; k--) { cur.push(k); rec(rem - k, k); cur.pop(); }
    };
    rec(n, n); partCache.set(n, out);
    return out;
  }
  const isDistinct = (l) => l.every((x, i) => i === 0 || x < l[i - 1]);
  const distinctPartitions = (n) => partitions(n).filter(isDistinct);
  const sumOf = (l) => l.reduce((s, x) => s + x, 0);
  const conjugate = (l) => { const out = []; for (let j = 1; j <= (l[0] || 0); j++) { let c = 0; for (const x of l) if (x >= j) c++; out.push(c); } return out; };
  const durfee = (l) => { let d = 0; while (d < l.length && l[d] >= d + 1) d++; return d; };
  const slope = (l) => { let s = 1; while (s < l.length && l[s] === l[0] - s) s++; return s; };
  // Franklin's involution. Cells are [row, column], 0-based; moves list where each moved box starts and ends.
  function franklin(l) {
    const r = l.length, s = l[r - 1], sig = slope(l);
    if (sig === r && (s === sig || s === sig + 1)) return { image: null, kind: 'fixed', s, sig, k: r, pent: s === sig ? r : -r, moves: [] };
    if (s <= sig) {
      const image = l.slice(0, r - 1).map((x, i) => (i < s ? x + 1 : x)), moves = [];
      for (let c = 0; c < s; c++) moves.push({ from: [r - 1, c], to: [c, l[c]] });
      return { image, kind: 'A', s, sig, moves };
    }
    const image = l.map((x, i) => (i < sig ? x - 1 : x)).concat([sig]), moves = [];
    for (let i = 0; i < sig; i++) moves.push({ from: [i, l[i] - 1], to: [r, i] });
    return { image, kind: 'B', s, sig, moves };
  }
  // generalised pentagonal numbers g = j(3j - 1)/2 for j = 1, -1, 2, -2, ... with the sign (-1)^(j+1) of p(n - g)
  function pentagonalTerms(N) {
    const out = [];
    for (let k = 1; ; k++) {
      const g1 = (k * (3 * k - 1)) / 2, g2 = (k * (3 * k + 1)) / 2, sg = k % 2 ? 1 : -1;
      if (g1 > N) break;
      out.push({ g: g1, j: k, sign: sg });
      if (g2 <= N) out.push({ g: g2, j: -k, sign: sg });
    }
    return out;
  }
  const pCache = [1];
  function pTable(N) {
    for (let n = pCache.length; n <= N; n++) { let s = 0; for (const t of pentagonalTerms(n)) s += t.sign * pCache[n - t.g]; pCache[n] = s; }
    return pCache.slice(0, N + 1);
  }
  const pOf = (n) => (n < 0 ? 0 : pTable(n)[n]);
  function pBig(N) {
    const p = [1n];
    for (let n = 1; n <= N; n++) { let s = 0n; for (const t of pentagonalTerms(n)) s += (t.sign > 0 ? 1n : -1n) * p[n - t.g]; p.push(s); }
    return p;
  }
  // coefficients of prod_{k=1}^{K} 1/(1 - x^k) up to x^N: partitions with every part at most K
  function pBounded(K, N) {
    const c = new Array(N + 1).fill(0); c[0] = 1;
    for (let k = 1; k <= K; k++) for (let m = k; m <= N; m++) c[m] += c[m - k];
    return c;
  }
  // coefficients of prod_{k>=1} (1 - x^k) up to x^N, by direct multiplication
  function eulerProduct(N) {
    const c = new Array(N + 1).fill(0); c[0] = 1;
    for (let k = 1; k <= N; k++) for (let m = N; m >= k; m--) c[m] -= c[m - k];
    return c;
  }
  // partitions of n into distinct parts, split by the parity of the number of parts
  function distinctParity(N) {
    const e = new Array(N + 1).fill(0), o = new Array(N + 1).fill(0); e[0] = 1;
    for (let k = 1; k <= N; k++) for (let m = N; m >= k; m--) { e[m] += o[m - k]; o[m] += e[m - k]; }
    return { e, o };
  }
  // p(n, k): partitions of n into exactly k parts, by p(n, k) = p(n - 1, k - 1) + p(n - k, k)
  function pParts(N) {
    const t = Array.from({ length: N + 1 }, () => new Array(N + 1).fill(0)); t[0][0] = 1;
    for (let n = 1; n <= N; n++) for (let k = 1; k <= n; k++) t[n][k] = t[n - 1][k - 1] + (n - k >= k ? t[n - k][k] : 0);
    return t;
  }
  // partitions into distinct odd parts (= self-conjugate partitions)
  function distinctOdd(N) {
    const c = new Array(N + 1).fill(0); c[0] = 1;
    for (let k = 1; k <= N; k += 2) for (let m = N; m >= k; m--) c[m] += c[m - k];
    return c;
  }
  const hardyRamanujan = (n) => Math.exp(Math.PI * Math.sqrt((2 * n) / 3)) / (4 * n * SQ3);
  const logHR = (n) => Math.PI * Math.sqrt((2 * n) / 3) - Math.log(4 * n * SQ3);
  // log p(n) from a BigInt, accurate to double precision
  const logBig = (x) => { const s = x.toString(), k = Math.max(0, s.length - 17); return Math.log(Number(s.slice(0, s.length - k))) + k * Math.LN10; };

  /* ---- 3. plane partitions in a box ---- */
  // heights are a flat Int16Array, h[i * b + j], i < a along x, j < b along y
  const H = (h, b, i, j) => h[i * b + j];
  function isPlanePartition(h, a, b, c) {
    for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) {
      const v = h[i * b + j];
      if (v < 0 || v > c || !Number.isInteger(v)) return false;
      if (i + 1 < a && h[(i + 1) * b + j] > v) return false;
      if (j + 1 < b && h[i * b + j + 1] > v) return false;
    }
    return true;
  }
  const volume = (h) => { let s = 0; for (const v of h) s += v; return s; };
  // can a cube go into cell (i, j, k)? It must sit on the column top, under the box lid, with both inner neighbours taller
  const canAdd = (h, a, b, c, i, j, k) => i >= 0 && j >= 0 && i < a && j < b && k === h[i * b + j] && k < c && (i === 0 || h[(i - 1) * b + j] > k) && (j === 0 || h[i * b + j - 1] > k);
  // can the cube in cell (i, j, k) come out? It must be the column top with both outer neighbours lower
  const canRemove = (h, a, b, c, i, j, k) => i >= 0 && j >= 0 && i < a && j < b && k === h[i * b + j] - 1 && k >= 0 && (i === a - 1 || h[(i + 1) * b + j] <= k) && (j === b - 1 || h[i * b + j + 1] <= k);
  // MacMahon's box formula, exact
  function macmahon(a, b, c) {
    let num = 1n, den = 1n;
    for (let i = 1; i <= a; i++) for (let j = 1; j <= b; j++) { num *= BigInt(i + j + c - 1); den *= BigInt(i + j - 1); }
    return num / den;
  }
  // the volume generating function prod (1 - q^{i+j+c-1}) / (1 - q^{i+j-1}): coefficient v counts stacks of volume v
  const qCache = new Map();
  function macmahonQ(a, b, c) {
    const key = a + ',' + b + ',' + c;
    if (qCache.has(key)) return qCache.get(key);
    const D = a * b * c, P = new Array(D + 1).fill(0n); P[0] = 1n;
    // multiply by (1 - q^{m+c}) / (1 - q^m) one factor at a time as power series truncated at degree D: exact, since the
    // product is a polynomial of degree abc
    for (let i = 1; i <= a; i++) for (let j = 1; j <= b; j++) {
      const m = i + j - 1, M = m + c;
      for (let k = D; k >= M; k--) P[k] -= P[k - M];
      for (let k = m; k <= D; k++) P[k] += P[k - m];
    }
    qCache.set(key, P);
    return P;
  }
  // brute force for small boxes: every plane partition, by filling cells in order
  function enumeratePP(a, b, c) {
    const h = new Int16Array(a * b), out = [];
    const rec = (idx) => {
      if (idx === a * b) { out.push(Int16Array.from(h)); return; }
      const i = Math.floor(idx / b), j = idx % b;
      let hi = c; if (i > 0) hi = Math.min(hi, h[(i - 1) * b + j]); if (j > 0) hi = Math.min(hi, h[i * b + j - 1]);
      for (let v = 0; v <= hi; v++) { h[idx] = v; rec(idx + 1); }
    };
    rec(0);
    return out;
  }
  // unrestricted plane partitions of n: prod 1/(1 - q^k)^k
  function planePartitionCounts(N) {
    const c = new Array(N + 1).fill(0); c[0] = 1;
    for (let k = 1; k <= N; k++) for (let rep = 0; rep < k; rep++) for (let m = k; m <= N; m++) c[m] += c[m - k];
    return c;
  }
  /* The single-cube chain: pick a column and a direction from step t's own random word, and add or remove the top cube
     there if the result is still a plane partition. The proposal is symmetric, so the uniform distribution is
     stationary, and the update is monotone in the heights, so coupling from the past applies: run the chain from time
     -T to 0 from the empty and the full box with the same random words, doubling T until both end in the same stack.
     That stack is an exact uniform sample. */
  const hash32 = (x) => { x = Math.imul(x ^ (x >>> 16), 0x7feb352d); x = Math.imul(x ^ (x >>> 15), 0x846ca68b); return (x ^ (x >>> 16)) >>> 0; };
  const word = (seed, t) => hash32((t + Math.imul(seed, 0x9e3779b1)) | 0);
  function chainStep(h, a, b, c, w) {
    const n = a * b, s = Math.floor(((w >>> 1) / 2147483648) * n), i = Math.floor(s / b), j = s - i * b, v = h[s];
    if (w & 1) { if (v < c && (i === 0 || h[s - b] > v) && (j === 0 || h[s - 1] > v)) h[s] = v + 1; }
    else if (v > 0 && (i === a - 1 || h[s + b] < v) && (j === b - 1 || h[s + 1] < v)) h[s] = v - 1;
  }
  const sampleCache = new Map();
  function cftp(a, b, c, seed) {
    const key = [a, b, c, seed].join(',');
    if (sampleCache.has(key)) return sampleCache.get(key);
    const n = a * b;
    for (let T = 256; ; T *= 2) {
      const lo = new Int16Array(n), hi = new Int16Array(n).fill(c);
      for (let t = -T; t < 0; t++) { const w = word(seed, t); chainStep(lo, a, b, c, w); chainStep(hi, a, b, c, w); }
      let same = true; for (let k = 0; k < n; k++) if (lo[k] !== hi[k]) { same = false; break; }
      if (same) { const res = { h: lo, T, seed }; if (sampleCache.size > 40) sampleCache.clear(); sampleCache.set(key, res); return res; }
    }
  }
  // run the chain from the empty box for the steps -T .. -T + steps - 1 (the animation); at steps = T it is the sample
  function chainFromEmpty(a, b, c, seed, T, steps, h = new Int16Array(a * b), from = 0) {
    for (let t = -T + from; t < -T + steps; t++) chainStep(h, a, b, c, word(seed, t));
    return h;
  }
  // the isometric view from (1, 1, 1): x runs down-left, y down-right, z up
  const iso = (x, y, z) => [((y - x) * SQ3) / 2, z - (x + y) / 2];
  /* the visible faces as lozenges. Each records its type (0: horizontal, 1: facing +x, 2: facing +y), its corners in
     space, the empty cell in front of it and the cube behind it (null on the floor and the walls) */
  function lozenges(h, a, b, c) {
    const out = [];
    for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) {
      const z = h[i * b + j];
      out.push({ type: 0, P: [[i, j, z], [i + 1, j, z], [i + 1, j + 1, z], [i, j + 1, z]], front: [i, j, z], back: z > 0 ? [i, j, z - 1] : null });
    }
    for (let j = 0; j < b; j++) for (let i = 0; i <= a; i++) {
      const lo = i < a ? h[i * b + j] : 0, hi = i > 0 ? h[(i - 1) * b + j] : c;
      for (let z = lo; z < hi; z++) out.push({ type: 1, P: [[i, j, z], [i, j + 1, z], [i, j + 1, z + 1], [i, j, z + 1]], front: [i, j, z], back: i > 0 ? [i - 1, j, z] : null });
    }
    for (let i = 0; i < a; i++) for (let j = 0; j <= b; j++) {
      const lo = j < b ? h[i * b + j] : 0, hi = j > 0 ? h[i * b + j - 1] : c;
      for (let z = lo; z < hi; z++) out.push({ type: 2, P: [[i, j, z], [i + 1, j, z], [i + 1, j, z + 1], [i, j, z + 1]], front: [i, j, z], back: j > 0 ? [i, j - 1, z] : null });
    }
    return out;
  }
  // the six sides of the hexagon in the isometric plane, and the inscribed ellipse x^T A^{-1} x = 1 about its centre,
  // from the three tangency conditions n^T A n = d^2 (the other three sides follow by central symmetry)
  function hexagon(a, b, c) { return [iso(a, 0, 0), iso(a, b, 0), iso(0, b, 0), iso(0, b, c), iso(0, 0, c), iso(a, 0, c)]; }
  function inscribedEllipse(a, b, c) {
    const V = hexagon(a, b, c), C = iso(a / 2, b / 2, c / 2), rows = [], rhs = [], sides = [];
    for (let k = 0; k < 6; k++) {
      const p = V[k], q = V[(k + 1) % 6], dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy), n = [dy / len, -dx / len];
      const d = n[0] * (p[0] - C[0]) + n[1] * (p[1] - C[1]);
      sides.push({ n, d });
      if (k < 3) { rows.push([n[0] * n[0], 2 * n[0] * n[1], n[1] * n[1]]); rhs.push(d * d); }
    }
    const det3 = (m) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
    const dd = det3(rows), sol = [0, 1, 2].map((col) => det3(rows.map((r, i) => r.map((x, j) => (j === col ? rhs[i] : x)))) / dd);
    const A = [[sol[0], sol[1]], [sol[1], sol[2]]];
    const l11 = Math.sqrt(A[0][0]), l21 = A[1][0] / l11, l22 = Math.sqrt(Math.max(0, A[1][1] - l21 * l21));
    const point = (t) => [C[0] + l11 * Math.cos(t), C[1] + l21 * Math.cos(t) + l22 * Math.sin(t)];
    return { A, C, sides, point };
  }

  const M = { partitions, distinctPartitions, isDistinct, sumOf, conjugate, durfee, slope, franklin, pentagonalTerms, pTable, pOf, pBig, pBounded,
    eulerProduct, distinctParity, pParts, distinctOdd, hardyRamanujan, logHR, logBig,
    isPlanePartition, volume, canAdd, canRemove, macmahon, macmahonQ, enumeratePP, planePartitionCounts, chainStep, cftp, chainFromEmpty,
    iso, lozenges, hexagon, inscribedEllipse };
  (window.LabModels = window.LabModels || {})['integer-partitions'] = M;

  /* ================= 1. Young diagrams: conjugation and Franklin's involution ================= */
  // cell (i, j) = row i, column j occupies [j, j + 1] x [-i - 1, -i]
  const cellPts = (i, j, ins = 0.05) => [[j + ins, -i - ins], [j + 1 - ins, -i - ins], [j + 1 - ins, -i - 1 + ins], [j + ins, -i - 1 + ins]];
  const cellsOf = (l) => { const out = []; l.forEach((x, i) => { for (let j = 0; j < x; j++) out.push([i, j]); }); return out; };
  // the flip about the diagonal y = -x seen in perspective: the component across the diagonal shrinks by cos(theta)
  const flipPt = (p, th) => { const u = (p[0] - p[1]) / 2, w = ((p[0] + p[1]) / 2) * Math.cos(th); return [u + w, -u + w]; };
  const KINDF = { A: ['bottom row onto the slope', '最下行を斜辺へ'], B: ['slope down to a new bottom row', '斜辺を新しい最下行へ'], fixed: ['no image: exceptional', '像なし：例外'] };
  D['partn-young'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const n = clamp(Math.round(v.n), 1, 20), op = Math.round(v.op) === 1 ? 1 : 0;
      const list = op === 0 ? partitions(n) : distinctPartitions(n), cnt = list.length, k = clamp(Math.round(v.k), 1, cnt), lam = list[k - 1];
      const r = lam.length, l1 = lam[0], fr = op === 1 ? franklin(lam) : null, img = op === 0 ? conjugate(lam) : fr.image, d = durfee(lam);
      const ext = Math.max(l1, r, img ? Math.max(img[0], img.length) : 0, 4);
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1), g1 = L.h('div', '', c1), cap2 = L.h('p', 'lab-cap', c2), g2 = L.h('div', '', c2), ah = L.h('div', '', c2);
      const cap3 = L.h('p', 'lab-cap', ctx.host), g3 = L.h('div', '', ctx.host), leg = L.h('div', '', ctx.host);
      const box = { x: [-0.35, ext + 0.35], y: [-ext - 0.35, 0.35], equal: true, axes: false, grid: false, maxH: 300 };
      const f1 = L.fig(g1, box), f2 = L.fig(g2, box);
      const diag = (f) => f.seg([0, 0], [ext + 0.2, -ext - 0.2], { c: 'muted', w: 1.3, dash: '5 4', layer: 'under' });
      const drawCells = (f, cells, o, layer = 'main') => { for (const [i, j] of cells) f.poly(cellPts(i, j), { c: o.c, fill: o.fill ?? o.c, fo: o.fo ?? 0.78, w: 1.1, layer }); };
      if (op === 0) {
        L.setText(cap1, T(tx`The Young diagram of \(\lambda=${tup(lam)}\), a partition of \(n=${n}\): row \(i\) has \(\lambda_i\) boxes. The violet square is the Durfee square, the largest square inside, here \(${d}\times${d}\); the dashed line is the diagonal.`, tx`\(n=${n}\) の分割 \(\lambda=${tup(lam)}\) のヤング図形です。第 \(i\) 行に \(\lambda_i\) 個の箱があります。紫の正方形はダーフィー正方形で、中に収まる最大の正方形です。ここでは \(${d}\times${d}\) です。破線は対角線です。`));
        L.setText(cap2, T(tx`Reflect every box in the diagonal: rows become columns. The result is the conjugate \(\lambda'=${tup(img)}\), again a partition of \(${n}\). Press Play to watch the flip.`, tx`すべての箱を対角線について折り返すと、行が列になります。結果は共役分割 \(\lambda'=${tup(img)}\) で、これも \(${n}\) の分割です。再生を押すと折り返す様子が見えます。`));
        diag(f1); drawCells(f1, cellsOf(lam), { c: 'c1' });
        if (d > 0) f1.rect(0, -d, d, d, { c: 'c4', fill: 'c4', fo: 0.14, w: 2.6 });
        diag(f2);
      } else {
        const bottom = Array.from({ length: fr.s }, (_, j) => [r - 1, j]), slopeCells = Array.from({ length: fr.sig }, (_, i) => [i, lam[i] - 1]);
        L.setText(cap1, T(tx`\(\lambda=${tup(lam)}\), a partition of \(${n}\) into distinct parts. Orange: the bottom row, the smallest part \(s=${fr.s}\). Teal: the slope, the ${fr.sig} box${fr.sig > 1 ? 'es' : ''} at the ends of the rows \(\lambda_1,\lambda_1-1,\dots\), so \(\sigma=${fr.sig}\).`, tx`\(\lambda=${tup(lam)}\) は \(${n}\) の相異なる部分への分割です。オレンジは最下行で、最小の部分 \(s=${fr.s}\) です。青緑は斜辺で、行 \(\lambda_1,\lambda_1-1,\dots\) の右端にある ${fr.sig} 個の箱なので \(\sigma=${fr.sig}\) です。`));
        L.setText(cap2, fr.kind === 'fixed'
          ? T(tx`Here the bottom row and the slope share a box and neither move gives distinct parts, so Franklin's map has no image. This happens only for \((2k-1,\dots,k)\) and \((2k,\dots,k+1)\), of size \(k(3k\mp1)/2\).`, tx`ここでは最下行と斜辺が箱を共有していて、どちらの移動でも相異なる部分になりません。フランクリンの写像には像がありません。これが起こるのは \((2k-1,\dots,k)\) と \((2k,\dots,k+1)\) だけで、大きさは \(k(3k\mp1)/2\) です。`)
          : fr.kind === 'A' ? T(tx`Since \(s\le\sigma\), the bottom row is laid along the slope, one box on each of the top \(${fr.s}\) rows. The image \(${tup(img)}\) has one part fewer.`, tx`\(s\le\sigma\) なので、最下行を斜辺に沿って並べ、上の \(${fr.s}\) 行に 1 個ずつ加えます。像 \(${tup(img)}\) は部分が一つ少なくなります。`)
            : T(tx`Since \(s>\sigma\), the slope is lifted off and laid down as a new bottom row of \(${fr.sig}\) boxes. The image \(${tup(img)}\) has one part more.`, tx`\(s>\sigma\) なので、斜辺を取り外し、\(${fr.sig}\) 個の箱の新しい最下行として置きます。像 \(${tup(img)}\) は部分が一つ多くなります。`));
        drawCells(f1, cellsOf(lam), { c: 'c1' });
        drawCells(f1, slopeCells, { c: 'c3', fo: 0.9 });
        drawCells(f1, bottom, { c: 'c2', fo: 0.9 });
        f1.text(-0.12, -r + 0.5, tx`\(s\)`, { anchor: 'end', small: true, c: 'c2', dy: 5 });
        f1.text(l1 + 0.18, -0.5, tx`\(\sigma\)`, { anchor: 'start', small: true, c: 'c3', dy: 5 });
      }
      // the second figure: the map applied box by box
      const movedTo = new Set((fr?.moves || []).map((m) => m.to.join(',')));
      const finalFrame = () => {
        f2.clear('over');
        if (op === 0) {
          drawCells(f2, cellsOf(img), { c: 'c1' }, 'over');
          if (d > 0) f2.rect(0, -d, d, d, { c: 'c4', fill: 'c4', fo: 0.14, w: 2.6, layer: 'over' });
        } else if (fr.kind === 'fixed') {
          drawCells(f2, cellsOf(lam), { c: 'muted', fo: 0.35 }, 'over');
          f2.text(ext / 2, -ext + 0.35, T('no image', '像なし'), { c: 'c2', layer: 'over' });
        } else {
          drawCells(f2, cellsOf(img).filter((c) => !movedTo.has(c.join(','))), { c: 'c1' }, 'over');
          drawCells(f2, fr.moves.map((m) => m.to), { c: 'hl', fo: 0.95 }, 'over');
        }
      };
      st.anim = L.animator(ah, (dt, t, lab) => {
        const dur = 2.6, u = t / dur;
        if (u >= 1) { finalFrame(); lab.textContent = op === 0 ? T('conjugate', '共役') : T(...KINDF[fr.kind]); return false; }
        f2.clear('over');
        if (op === 0) {
          const th = PI * ease((u - 0.1) / 0.8);
          for (const [i, j] of cellsOf(lam)) f2.poly(cellPts(i, j).map((p) => flipPt(p, th)), { c: 'c1', fill: 'c1', fo: 0.45 + 0.4 * Math.abs(Math.cos(th)), w: 1.1, layer: 'over' });
          lab.textContent = T(`flip ${Math.round((th / PI) * 180)}°`, `折り返し ${Math.round((th / PI) * 180)}°`);
        } else {
          const fromSet = new Set(fr.moves.map((m) => m.from.join(',')));
          drawCells(f2, cellsOf(lam).filter((c) => !fromSet.has(c.join(','))), { c: 'c1' }, 'over');
          const s = ease((u - 0.15) / 0.7);
          for (const m of fr.moves) {
            const a = cellPts(...m.from), b = cellPts(...m.to), lift = 0.9 * Math.sin(PI * s);
            f2.poly(a.map((p, q) => [p[0] + (b[q][0] - p[0]) * s + lift * 0.5, p[1] + (b[q][1] - p[1]) * s + lift]), { c: 'hl', fill: 'hl', fo: 0.95, w: 1.1, layer: 'over' });
          }
          lab.textContent = fr.kind === 'fixed' ? T(...KINDF.fixed) : T(...KINDF[fr.kind]);
        }
        return true;
      }, { autoplay: false, once: true, initialT: 99, playLabel: op === 0 ? T('Flip', '折り返す') : T('Move the boxes', '箱を動かす') });

      // the third figure: what the bijection proves
      if (op === 0) {
        const tab = pParts(n)[n], top = Math.max(...tab) * 1.18 + 0.5;
        L.setText(cap3, T(tx`For every \(k\), the number of partitions of \(${n}\) into exactly \(k\) parts (blue) equals the number whose largest part is \(k\) (orange), because conjugation swaps the two. Drag the gold handle to pick a number of parts.`, tx`どの \(k\) についても、\(${n}\) をちょうど \(k\) 個の部分に分ける分割の数（青）は、最大の部分が \(k\) である分割の数（オレンジ）に等しくなります。共役がこの二つを入れ替えるからです。金色のハンドルをドラッグすると部分の個数を選べます。`));
        const tk = []; for (let q = 1; q <= n; q++) if (n <= 12 || q % 2 === 1 || q === n) tk.push([q, String(q)]);
        const f3 = L.fig(g3, { x: [0.4, n + 0.6], y: [0, top], aspect: 0.3, maxH: 250, minH: 190, xlabel: tx`\(k\)`, ylabel: T('partitions', '分割の数'), ticksX: tk });
        for (let q = 1; q <= n; q++) {
          if (!tab[q]) continue;
          f3.rect(q - 0.4, 0, 0.38, tab[q], { c: 'c1', fill: 'c1', fo: q === r ? 0.95 : 0.55, w: q === r ? 2 : 1 });
          f3.rect(q + 0.02, 0, 0.38, tab[q], { c: 'c2', fill: 'c2', fo: q === l1 ? 0.95 : 0.55, w: q === l1 ? 2 : 1 });
        }
        f3.text(r - 0.2, tab[r], tx`\(${r}\)`, { dy: -7, small: true, c: 'c1' });
        f3.handle(r, tab[r], { c: 'hl', axis: 'x', bounds: [1, n, 0, top], label: T('number of parts', '部分の個数'), onDrag: (x) => {
          const want = clamp(Math.round(x), 1, n), idx = list.findIndex((p) => p.length === want);
          if (idx >= 0 && idx + 1 !== k) ctx.set('k', idx + 1);
        } });
      } else {
        const XM = 30, par = distinctParity(XM), diff = par.e.map((e, i) => e - par.o[i]);
        L.setText(cap3, T(tx`Franklin's map pairs partitions with an even and an odd number of distinct parts, so their difference \(e(m)-o(m)\) is \(0\) except at the pentagonal numbers \(m=j(3j-1)/2\), where it is \((-1)^j\). These are the coefficients of \(\prod_{k\ge1}(1-x^k)\). Drag the gold handle to change \(n\).`, tx`フランクリンの写像は、相異なる部分の個数が偶数の分割と奇数の分割を組にします。そのため差 \(e(m)-o(m)\) は、五角数 \(m=j(3j-1)/2\) で \((-1)^j\) になる以外は \(0\) です。これが \(\prod_{k\ge1}(1-x^k)\) の係数です。金色のハンドルをドラッグすると \(n\) が変わります。`));
        const f3 = L.fig(g3, { x: [-0.6, XM + 0.6], y: [-1.75, 1.75], aspect: 0.3, maxH: 250, minH: 190, xlabel: tx`\(m\)`, ylabel: tx`\(e(m)-o(m)\)`, ticksY: [[-1, '−1'], [0, '0'], [1, '1']] });
        for (let m = 0; m <= XM; m++) {
          const y = diff[m];
          if (y !== 0) f3.seg([m, 0], [m, y], { c: y > 0 ? 'pos' : 'neg', w: 2.4 });
          f3.dot(m, y, { c: y === 0 ? 'muted' : y > 0 ? 'pos' : 'neg', r: y === 0 ? 2.6 : 4.6 });
        }
        for (const t of pentagonalTerms(XM)) f3.text(t.g, diff[t.g], tx`\(${t.j}\)`, { dy: diff[t.g] > 0 ? -9 : 19, small: true, c: 'muted' });
        f3.handle(n, diff[n], { c: 'hl', axis: 'x', bounds: [1, 20, -1.75, 1.75], label: tx`\(n\)`, onDrag: (x) => { const nn = clamp(Math.round(x), 1, 20); if (nn !== n) ctx.set('n', nn); } });
      }
      L.legend(leg, op === 0
        ? [{ c: 'c1', kind: 'fill', label: T(tx`boxes; partitions with \(k\) parts`, tx`箱、部分が \(k\) 個の分割`) }, { c: 'c2', kind: 'fill', label: T(tx`partitions with largest part \(k\)`, tx`最大の部分が \(k\) の分割`) }, { c: 'c4', kind: 'fill', label: T('Durfee square', 'ダーフィー正方形') }]
        : [{ c: 'c2', kind: 'fill', label: T(tx`bottom row, \(s\) boxes`, tx`最下行、\(s\) 個の箱`) }, { c: 'c3', kind: 'fill', label: T(tx`slope, \(\sigma\) boxes`, tx`斜辺、\(\sigma\) 個の箱`) }, { c: 'hl', kind: 'fill', label: T('moved boxes', '動かした箱') }, { c: 'pos', kind: 'dot', label: tx`\(+1\)` }, { c: 'neg', kind: 'dot', label: tx`\(-1\)` }]);
      if (op === 0) {
        const self = img.length === lam.length && img.every((x, i) => x === lam[i]);
        ctx.readout([
          { k: T('partition', '分割'), v: tx`\(\lambda=${tup(lam)}\)`, tone: 'key' },
          { k: T('conjugate', '共役'), v: tx`\(\lambda'=${tup(img)}\)`, tone: 'key' },
          { k: T('parts, largest part', '部分の個数、最大の部分'), v: tx`\(\ell(\lambda)=${r},\ \lambda_1=${l1}\)` },
          { k: T('Durfee square', 'ダーフィー正方形'), v: tx`\(d=${d}\)` },
          { k: T('this partition', 'この分割'), v: T(tx`\(${k}\) of \(p(${n})=${pOf(n)}\)`, tx`\(p(${n})=${pOf(n)}\) 個中 \(${k}\) 番目`) },
        ], self ? T(tx`Self-conjugate: \(\lambda'=\lambda\). Peeling the diagram into hooks around the diagonal gives distinct odd parts, so self-conjugate partitions of \(${n}\) are as many as partitions into distinct odd parts: \(${distinctOdd(n)[n]}\).`, tx`自己共役です：\(\lambda'=\lambda\)。対角線のまわりのかぎ形に分けると相異なる奇数の部分が得られるので、\(${n}\) の自己共役分割の数は相異なる奇数への分割の数 \(${distinctOdd(n)[n]}\) に等しくなります。`)
          : T(tx`Conjugation exchanges the number of parts with the largest part, \(\ell(\lambda')=\lambda_1\), and keeps the Durfee square. It is its own inverse: \(\lambda''=\lambda\).`, tx`共役は部分の個数と最大の部分を入れ替え（\(\ell(\lambda')=\lambda_1\)）、ダーフィー正方形を保ちます。自分自身の逆写像でもあります：\(\lambda''=\lambda\)。`));
      } else {
        const par = distinctParity(n), pent = pentagonalTerms(n).find((t) => t.g === n);
        ctx.readout([
          { k: T('partition', '分割'), v: tx`\(\lambda=${tup(lam)}\), ` + T(`${r} parts`, `部分 ${r} 個`), tone: 'key' },
          { k: tx`\(s,\ \sigma\)`, v: tx`\(${fr.s},\ ${fr.sig}\)` },
          { k: T('image', '像'), v: img ? tx`\(${tup(img)}\), ` + T(`${img.length} parts`, `部分 ${img.length} 個`) : T('none', 'なし'), tone: img ? 'good' : 'warn' },
          { k: T('even, odd number of parts', '部分の個数が偶数、奇数'), v: tx`\(e(${n})=${par.e[n]},\ o(${n})=${par.o[n]}\)` },
          { k: tx`\(e(${n})-o(${n})\)`, v: tx`\(${par.e[n] - par.o[n]}\)`, tone: 'key' },
        ], pent ? T(tx`\(n=${n}\) is the pentagonal number with \(j=${pent.j}\), so exactly one partition is left unpaired and \(e-o=(-1)^{${Math.abs(pent.j)}}=${par.e[n] - par.o[n]}\).`, tx`\(n=${n}\) は \(j=${pent.j}\) の五角数なので、組にならない分割がちょうど一つ残り、\(e-o=(-1)^{${Math.abs(pent.j)}}=${par.e[n] - par.o[n]}\) です。`)
          : T(tx`\(n=${n}\) is not pentagonal: every partition into distinct parts is paired with one whose number of parts has the other parity, so \(e=o\).`, tx`\(n=${n}\) は五角数ではありません。相異なる部分への分割はどれも、部分の個数の偶奇が逆のものと組になるので \(e=o\) です。`));
      }
    },
  };

  /* ================= 2. the generating function, Euler's recurrence, growth and congruences ================= */
  const log10 = (x) => Math.log10(x), BASE = -0.35;
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const powTicks = (top) => { const t = [], step = top > 7 ? 2 : 1; for (let e = 0; e <= top; e += step) t.push([e, e <= 2 ? String(10 ** e) : '10' + String(e).split('').map((q) => SUP[+q]).join('')]); return t; };
  const MODS = [[5, 4], [7, 5], [11, 6]];
  D['partn-generating'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const K = clamp(Math.round(v.K), 1, 20), N = clamp(Math.round(v.N), 1, 120), view = clamp(Math.round(v.view), 0, 2), [mod, res0] = MODS[clamp(Math.round(v.mod), 0, 2)];
      const P = pTable(140), W = clamp(N, 20, 60), coef = pBounded(K, Math.max(W, N));
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1), g1 = L.h('div', '', c1), ah = L.h('div', '', c1), cap2 = L.h('p', 'lab-cap', c2), g2 = L.h('div', '', c2), g2b = L.h('div', '', c2), leg = L.h('div', '', ctx.host);

      // left: the product switched on factor by factor
      L.setText(cap1, T(tx`Coefficients of \(\prod_{k=1}^{${K}}\frac{1}{1-x^k}\) up to \(x^{${W}}\), on a log scale. Expanding \(\frac1{1-x^k}=1+x^k+x^{2k}+\cdots\) chooses how many parts equal \(k\), so the coefficient of \(x^m\) counts partitions of \(m\) with every part at most \(${K}\). Grey outlines are \(p(m)\), the limit as all factors are switched on.`, tx`\(\prod_{k=1}^{${K}}\frac{1}{1-x^k}\) の \(x^{${W}}\) までの係数を対数目盛で示します。\(\frac1{1-x^k}=1+x^k+x^{2k}+\cdots\) を展開することは、\(k\) に等しい部分をいくつ使うかを選ぶことなので、\(x^m\) の係数はすべての部分が \(${K}\) 以下である \(m\) の分割の数です。灰色の枠は、すべての因子を入れた極限 \(p(m)\) です。`));
      const topL = log10(P[W]) + 0.35;
      const f1 = L.fig(g1, { x: [-0.8, W + 0.8], y: [BASE, topL], aspect: 0.72, maxH: 420, xlabel: tx`\(m\)`, ylabel: T('coefficient', '係数'), ticksY: powTicks(Math.floor(topL)) });
      const bw = Math.min(0.42, 0.42 * (40 / W) + 0.1);
      for (let m = 0; m <= W; m++) f1.rect(m - bw, BASE, 2 * bw, log10(P[m]) - BASE, { c: 'muted', fill: 'muted', fo: 0.1, w: 1, layer: 'under' });
      const drawBars = (cs, prev, s) => {
        f1.clear('over');
        for (let m = 0; m <= W; m++) {
          const y1 = cs[m] > 0 ? log10(cs[m]) : BASE, y0 = prev && prev[m] > 0 ? log10(prev[m]) : BASE, y = y0 + (y1 - y0) * s;
          if (y > BASE + 1e-6) f1.rect(m - bw, BASE, 2 * bw, y - BASE, { c: m === N ? 'hl' : 'c1', fill: m === N ? 'hl' : 'c1', fo: 0.82, w: 1, layer: 'over' });
        }
      };
      st.anim = L.animator(ah, (dt, t, lab) => {
        const per = 0.75, ph = t / per;
        if (ph >= K + 0.4) { drawBars(coef, null, 1); lab.textContent = T(`all ${K} factors`, `${K} 個の因子すべて`); return false; }
        const kk = Math.min(K, Math.floor(ph) + 1), s = ease(Math.min(1, (ph - (kk - 1)) / 0.8));
        drawBars(pBounded(kk, W), kk > 1 ? pBounded(kk - 1, W) : [1], s);
        lab.textContent = T(`switching on 1/(1 − x^${kk})`, `1/(1 − x^${kk}) を加えています`);
        return true;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Multiply in the factors', '因子を掛けていく') });
      if (N > W) f1.text(W, topL - 0.25, T(tx`\(N=${N}\) is off this chart`, tx`\(N=${N}\) はこの図の外です`), { anchor: 'end', small: true, c: 'muted' });

      // right: one of three views
      let f2;
      const handleN = (f, y, bounds) => f.handle(N, y, { c: 'hl', axis: 'x', bounds, label: tx`\(N\)`, onDrag: (x) => { const nn = clamp(Math.round(x), 1, 120); if (nn !== N) ctx.set('N', nn); } });
      if (view === 0) {
        const XM = Math.min(120, Math.max(30, N + 10)), terms = pentagonalTerms(N), topR = log10(P[XM]) + 0.6;
        L.setText(cap2, T(tx`Euler's recurrence: multiplying \(\sum p(m)x^m\) by \(\prod(1-x^k)=1-x-x^2+x^5+x^7-x^{12}-\cdots\) gives \(1\), so \(p(N)\) is a signed sum of earlier values, one for each generalised pentagonal number \(g\le N\). Arcs bring \(p(N-g)\) to \(p(N)\): warm with \(+\), cool with \(-\).`, tx`オイラーの漸化式です。\(\sum p(m)x^m\) に \(\prod(1-x^k)=1-x-x^2+x^5+x^7-x^{12}-\cdots\) を掛けると \(1\) になるので、\(p(N)\) は、\(N\) 以下の一般五角数 \(g\) ごとに一つずつ、前の値の符号付きの和になります。弧は \(p(N-g)\) を \(p(N)\) に運び、暖色が \(+\)、寒色が \(-\) です。`));
        f2 = L.fig(g2, { x: [-1, XM + 1], y: [BASE, topR], aspect: 0.72, maxH: 420, xlabel: tx`\(m\)`, ylabel: tx`\(p(m)\)`, ticksY: powTicks(Math.floor(topR)) });
        for (let m = 0; m <= XM; m++) f2.dot(m, log10(P[m]), { c: 'muted', r: 2.2, op: m <= N ? 0.9 : 0.4 });
        const yN = log10(P[N]);
        for (const t of terms) {
          const m = N - t.g, y0 = log10(P[m]), peak = Math.max(y0, yN) + 0.25 + 0.03 * t.g, c = t.sign > 0 ? 'pos' : 'neg';
          f2.line(L.sample(0, 1, 30, (u) => [m + (N - m) * u, (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * peak + u * u * yN]), { c, w: 1.6, op: 0.75 });
          f2.dot(m, y0, { c, r: 4.2 });
        }
        handleN(f2, yN, [1, XM, BASE, topR]);
      } else if (view === 1) {
        const XM = 120, topR = log10(P[XM]) + 0.5;
        L.setText(cap2, T(tx`\(p(n)\) (dots) against the Hardy and Ramanujan asymptotic \(\frac{1}{4n\sqrt3}e^{\pi\sqrt{2n/3}}\) (curve), on a log scale: \(\log p(n)\) grows like \(\sqrt n\), slower than any exponential. Below, the ratio of the two creeps up toward \(1\), with an error of order \(1/\sqrt n\).`, tx`\(p(n)\)（点）とハーディとラマヌジャンの漸近式 \(\frac{1}{4n\sqrt3}e^{\pi\sqrt{2n/3}}\)（曲線）を対数目盛で比べます。\(\log p(n)\) は \(\sqrt n\) のように増え、どんな指数関数よりも遅いのです。下の図では、両者の比が \(1/\sqrt n\) 程度の誤差で \(1\) にゆっくり近づきます。`));
        f2 = L.fig(g2, { x: [0, XM + 1], y: [BASE, topR], aspect: 0.6, maxH: 360, xlabel: tx`\(n\)`, ylabel: tx`\(p(n)\)`, ticksY: powTicks(Math.floor(topR)) });
        for (let m = 1; m <= XM; m++) if (m % 2 === 0 || m < 20) f2.dot(m, log10(P[m]), { c: 'c1', r: m === N ? 0 : 2.6, layer: 'main' });
        f2.line(L.sample(1, XM, 240, (x) => [x, logHR(x) / Math.LN10]), { c: 'c2', w: 1.8, layer: 'over' });
        handleN(f2, log10(P[N]), [1, XM, BASE, topR]);
        const f3 = L.fig(g2b, { x: [0, XM + 1], y: [0.6, 1.12], aspect: 0.32, maxH: 200, minH: 150, xlabel: tx`\(n\)`, ylabel: tx`\(p(n)/\text{HR}(n)\)` });
        f3.hline(1, { c: 'muted' });
        f3.line(L.seq(XM, (i) => [i + 1, P[i + 1] / hardyRamanujan(i + 1)]), { c: 'c3', w: 2.2 });
        f3.dot(N, P[N] / hardyRamanujan(N), { c: 'hl', r: 5.5 });
      } else {
        const R = 12, nMax = mod * R - 1;
        L.setText(cap2, T(tx`\(p(n)\bmod ${mod}\) for \(n=0,\dots,${nMax}\), written in rows of \(${mod}\) so that each column is one residue class of \(n\). Gold cells are divisible by \(${mod}\). Ramanujan proved that the column \(n\equiv${res0}\pmod{${mod}}\) (outlined) is gold all the way down: \(p(${mod}k+${res0})\equiv0\pmod{${mod}}\).`, tx`\(n=0,\dots,${nMax}\) の \(p(n)\bmod ${mod}\) を \(${mod}\) 個ずつの行に並べたので、各列が \(n\) の一つの剰余類です。金色のマスは \(${mod}\) で割り切れます。ラマヌジャンは、枠で囲んだ列 \(n\equiv${res0}\pmod{${mod}}\) が下まで金色であること、つまり \(p(${mod}k+${res0})\equiv0\pmod{${mod}}\) を証明しました。`));
        f2 = L.fig(g2, { x: [-1.7, mod + 0.15], y: [-R - 0.15, 1.05], equal: true, axes: false, grid: false, maxH: 470 });
        for (let c = 0; c < mod; c++) f2.text(c + 0.5, 0.42, String(c), { small: true, c: 'muted' });
        for (let rr = 0; rr < R; rr++) f2.text(-0.25, -rr - 0.5, String(rr * mod), { anchor: 'end', small: true, c: 'muted', dy: 4 });
        for (let nn = 0; nn <= nMax; nn++) {
          const c = nn % mod, rr = Math.floor(nn / mod), z = P[nn] % mod === 0;
          f2.rect(c + 0.04, -rr - 0.96, 0.92, 0.92, { c: z ? 'hl' : 'muted', fill: z ? 'hl' : 'muted', fo: z ? 0.6 : 0.07, w: 0.8, nostroke: !z });
          f2.text(c + 0.5, -rr - 0.5, String(P[nn] % mod), { small: true, dy: 4, c: z ? 'ink' : 'muted' });
        }
        f2.rect(res0, -R, 1, R, { c: 'c2', fill: false, w: 2.6 });
        if (N <= nMax) {
          const c = N % mod, rr = Math.floor(N / mod);
          f2.rect(c + 0.02, -rr - 0.98, 0.96, 0.96, { c: 'c1', fill: false, w: 3 });
          f2.handle(c + 0.5, -rr - 0.5, { c: 'hl', r: 6, label: tx`\(N\)`, bounds: [0, mod - 0.01, -R + 0.01, 0], onDrag: (x, y) => { const nn = clamp(Math.floor(-y) * mod + Math.floor(x), 1, 120); if (nn !== N) ctx.set('N', nn); } });
        }
      }
      L.legend(leg, [{ c: 'c1', kind: 'fill', label: T(tx`parts at most \(K\)`, tx`部分が \(K\) 以下`) }, { c: 'muted', kind: 'fill', label: tx`\(p(m)\)` },
        ...(view === 0 ? [{ c: 'pos', kind: 'dot', label: T('added term', '加える項') }, { c: 'neg', kind: 'dot', label: T('subtracted term', '引く項') }]
          : view === 1 ? [{ c: 'c2', label: T('Hardy and Ramanujan', 'ハーディとラマヌジャン') }, { c: 'c3', label: T('ratio', '比') }]
            : [{ c: 'hl', kind: 'fill', label: T(tx`\(p(n)\equiv0\)`, tx`\(p(n)\equiv0\)`) }, { c: 'c2', label: T('Ramanujan\'s column', 'ラマヌジャンの列') }])]);
      const items = [
        { k: T(tx`\([x^{${N}}]\prod_{k\le ${K}}(1-x^k)^{-1}\)`, tx`\([x^{${N}}]\prod_{k\le ${K}}(1-x^k)^{-1}\)`), v: tx`\(${big(coef[N])}\)` },
        { k: tx`\(p(${N})\)`, v: tx`\(${big(P[N])}\)`, tone: 'key' },
      ];
      let note;
      if (view === 0) {
        const terms = pentagonalTerms(N), show = terms.slice(0, 4).map((t, i) => (i === 0 ? '' : t.sign > 0 ? '+' : '-') + `p(${N - t.g})`).join('') + (terms.length > 4 ? (terms[4].sign > 0 ? '+' : '-') + '\\cdots' : '');
        items.push({ k: T('terms in the recurrence', '漸化式の項数'), v: tx`\(${terms.length}\)` });
        items.push({ k: T('recurrence', '漸化式'), v: tx`\(p(${N})=${show}\)` });
        note = T(tx`Only about \(2\sqrt{2N/3}\) earlier values are needed, here ${terms.length}, so the whole table up to \(N\) costs about \(N^{3/2}\) additions. MacMahon computed \(p(200)=3\,972\,999\,029\,388\) this way by hand.`, tx`必要な前の値は約 \(2\sqrt{2N/3}\) 個で、ここでは ${terms.length} 個です。したがって \(N\) までの表全体は約 \(N^{3/2}\) 回の足し算で作れます。マクマホンはこの方法で \(p(200)=3\,972\,999\,029\,388\) を手で計算しました。`);
      } else if (view === 1) {
        const hr = hardyRamanujan(N);
        items.push({ k: tx`\(\text{HR}(${N})\)`, v: tx`\(${hr < 1e6 ? fmt(hr, 1) : big(Math.round(hr))}\)` });
        items.push({ k: T('ratio', '比'), v: tx`\(${fmt(P[N] / hr, 4)}\)` });
        note = T(tx`The ratio tends to \(1\) but slowly: it is still about \(0.986\) at \(n=1000\). Rademacher turned the asymptotic into an exact convergent series for \(p(n)\).`, tx`比は \(1\) に近づきますが、ゆっくりです。\(n=1000\) でもまだ約 \(0.986\) です。ラデマッハーはこの漸近式を \(p(n)\) の厳密な収束級数に仕上げました。`);
      } else {
        const rN = P[N] % mod, onCol = N % mod === res0;
        items.push({ k: tx`\(p(${N})\bmod ${mod}\)`, v: tx`\(${rN}\)`, tone: rN === 0 ? 'good' : undefined });
        items.push({ k: tx`\(${N}\bmod ${mod}\)`, v: tx`\(${N % mod}\)` });
        note = onCol ? T(tx`\(${N}\equiv${res0}\pmod{${mod}}\), so Ramanujan's congruence forces \(${mod}\mid p(${N})\).`, tx`\(${N}\equiv${res0}\pmod{${mod}}\) なので、ラマヌジャンの合同式から \(${mod}\mid p(${N})\) です。`)
          : T(tx`Off the special column the residues look random. Ramanujan's three congruences, for 5, 7 and 11, come from the arithmetic of \(\prod(1-x^k)\) and modular forms; Ono and then Ahlgren showed that congruences of this kind exist for every modulus prime to 6, on finer progressions.`, tx`特別な列以外では、剰余はでたらめに見えます。5、7、11 についてのラマヌジャンの三つの合同式は、\(\prod(1-x^k)\) の算術とモジュラー形式から来ています。のちにオノ、続いてアールグレンが、6 と互いに素なすべての法について、より細かい等差数列の上でこの種の合同式があることを示しました。`);
      }
      ctx.readout(items, note);
    },
  };

  /* ================= 3. plane partitions in a box (3D) ================= */
  const TYPE_C = ['c1', 'c2', 'c3'];   // horizontal faces, faces toward +x, faces toward +y: the three lozenge directions
  const BOXMAX = 12;
  // a hand-built stack to start from: heights c (1 - (i/a)^1.5)(1 - (j/b)^1.5), rounded down, so rows and columns decrease
  const startStack = (a, b, c) => { const h = new Int16Array(a * b); for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) h[i * b + j] = Math.floor(c * (1 - (i / a) ** 1.5) * (1 - (j / b) ** 1.5) + 0.35); return h; };
  // keep what still fits when the box changes: min(h, c) on the cells that remain is again a plane partition
  const refit = (old, a, b, c) => { const h = new Int16Array(a * b); for (let i = 0; i < Math.min(a, old.a); i++) for (let j = 0; j < Math.min(b, old.b); j++) h[i * b + j] = Math.min(c, old.h[i * old.b + j]); return h; };
  const camFor = (a, b, c) => { const m = Math.max(a, b, c), d = 3.6 * m + 3, u = [1, 0.84, 0.8], l = Math.hypot(...u); return [a / 2 + (d * u[0]) / l, b / 2 + (d * u[1]) / l, c * 0.42 + (d * u[2]) / l]; };
  const tgtFor = (a, b, c) => [a / 2, b / 2, c * 0.42];
  const inQuad = (q, x, y) => { let sg = 0; for (let k = 0; k < 4; k++) { const p = q[k], r = q[(k + 1) % 4], cr = (r[0] - p[0]) * (y - p[1]) - (r[1] - p[1]) * (x - p[0]); if (Math.abs(cr) < 1e-12) continue; if (sg === 0) sg = Math.sign(cr); else if (Math.sign(cr) !== sg) return false; } return true; };
  const probs = (a, b, c) => { const Q = macmahonQ(a, b, c), lt = logBig(Q.reduce((s, x) => s + x, 0n)); return Q.map((x) => (x > 0n ? Math.exp(logBig(x) - lt) : 0)); };
  D['partn-plane'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2); st.ah = L.h('div', '', st.c2);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const a = clamp(Math.round(v.a), 1, BOXMAX), b = clamp(Math.round(v.b), 1, BOXMAX), c = clamp(Math.round(v.c), 1, BOXMAX);
      const mode = Math.round(v.mode) === 1 ? 1 : 0, tool = Math.round(v.tool) === 1 ? 1 : 0, seed = clamp(Math.round(v.seed), 1, 99);
      if (!st.hand) st.hand = { a, b, c, h: startStack(a, b, c) };
      else if (st.hand.a !== a || st.hand.b !== b || st.hand.c !== c) st.hand = { a, b, c, h: refit(st.hand, a, b, c) };
      const smp = mode === 1 ? cftp(a, b, c, seed) : null, h = mode === 1 ? smp.h : st.hand.h, vol = volume(h);
      st.cur = { a, b, c, mode, tool, seed, h, smp };
      const msg = st.msg; st.msg = null;

      // every click, in 3D or on the tiling, comes here with the empty cell in front of a face and the cube behind it
      const act = (front, back) => {
        const cu = st.cur, hh = Int16Array.from(cu.h), B = cu.b;
        if (cu.tool === 0) {
          if (front && canAdd(hh, cu.a, cu.b, cu.c, ...front)) hh[front[0] * B + front[1]]++;
          else { st.msg = front && front[2] >= cu.c ? 'full' : 'noadd'; ctx.redraw(); return; }
        } else if (back && canRemove(hh, cu.a, cu.b, cu.c, ...back)) hh[back[0] * B + back[1]]--;
        else { st.msg = back ? 'noremove' : 'wall'; ctx.redraw(); return; }
        st.hand = { a: cu.a, b: cu.b, c: cu.c, h: hh };
        if (cu.mode === 1) ctx.set('mode', 0); else ctx.redraw();
      };
      st.act = act;

      const drawTiling = (host, hh, large) => {
        host.replaceChildren();
        const V = hexagon(a, b, c), xs = V.map((p) => p[0]), ys = V.map((p) => p[1]);
        const pad = 0.45 + 0.09 * Math.max(a, b, c), f = L.fig(host, { x: [Math.min(...xs) - pad - 0.3 - 0.12 * Math.max(a, b, c), Math.max(...xs) + pad + 0.3 + 0.12 * Math.max(a, b, c)], y: [Math.min(...ys) - pad, Math.max(...ys) + pad], equal: true, axes: false, grid: false, maxH: large ? 520 : 380 });
        const lz = lozenges(hh, a, b, c), quads = lz.map((z) => z.P.map((p) => iso(...p)));
        lz.forEach((z, k) => f.poly(quads[k], { c: 'plate', fill: TYPE_C[z.type], fo: 0.8, w: a * b * c > 400 ? 0.6 : 1 }));
        f.line([...V, V[0]], { c: 'ink', w: 1.4 });
        if (mode === 1) { const E = inscribedEllipse(a, b, c); f.line(L.sample(0, TAU, 180, (t) => E.point(t)), { c: 'hl', w: 2.4, dash: '7 5', layer: 'over' }); }
        const C0 = iso(a / 2, b / 2, c / 2), side = (p, q, s) => { const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], dx = m[0] - C0[0], dy = m[1] - C0[1], l = Math.hypot(dx, dy); const off = 0.25 + 0.05 * Math.max(a, b, c); f.text(m[0] + (off * dx) / l, m[1] + (off * dy) / l, s, { small: true, c: 'muted', dy: dy < 0 ? 12 : 0, anchor: dx > 0.4 * l ? 'start' : dx < -0.4 * l ? 'end' : 'middle' }); };
        side(V[1], V[2], tx`\(a=${a}\)`); side(V[0], V[1], tx`\(b=${b}\)`); side(V[2], V[3], tx`\(c=${c}\)`);
        f.svg.addEventListener('click', (e) => {
          const r = f.svg.getBoundingClientRect(), x = f.IX(((e.clientX - r.left) * f.W) / r.width), y = f.IY(((e.clientY - r.top) * f.H) / r.height);
          const k = quads.findIndex((q) => inQuad(q, x, y));
          if (k >= 0) st.act(lz[k].front, lz[k].back);
        });
        f.svg.style.cursor = 'pointer';
        return f;
      };
      st.cap2.style.display = st.flat ? 'none' : '';
      const drawSide = () => {
        if (!st.flat) drawTiling(st.g2, st.cur.h, false); else st.g2.replaceChildren();
      };

      // captions
      L.setText(st.cap1, T(tx`A plane partition in an \(${a}\times${b}\times${c}\) box: stacks of unit cubes pushed into the corner of a room, never taller than the stacks behind them or to their left. Click a face to ${tool === 0 ? 'add a cube in front of it' : 'remove the cube behind it'}; drag the gold corner to resize the box; drag elsewhere to turn the room.`, tx`\(${a}\times${b}\times${c}\) の箱の中の平面分割です。部屋の隅に押し込んだ単位立方体の積み重ねで、どの柱も奥や左の柱より高くなりません。面をクリックすると${tool === 0 ? 'その手前に立方体を加え' : 'その奥の立方体を取り除き'}ます。金色の角をドラッグすると箱の大きさが変わり、それ以外の場所をドラッグすると部屋が回ります。`));
      L.setText(st.cap2, T(tx`The same stack seen along \((1,1,1)\): a tiling of the hexagon with sides \(${a},${b},${c}\) by lozenges of three orientations. Every stack uses exactly \(ab=${a * b}\) blue, \(bc=${b * c}\) orange and \(ca=${c * a}\) teal lozenges.${mode === 1 ? tx` The dashed ellipse is the inscribed one, the limit of the boundary of the frozen corners.` : ''} You can click here too.`, tx`同じ積み重ねを \((1,1,1)\) の方向から見たもので、辺が \(${a},${b},${c}\) の六角形を 3 方向のひし形で敷き詰めています。どの積み重ねでも、青がちょうど \(ab=${a * b}\) 枚、オレンジが \(bc=${b * c}\) 枚、青緑が \(ca=${c * a}\) 枚です。${mode === 1 ? '破線は内接楕円で、凍結した角の境界の極限です。' : ''}ここをクリックしても操作できます。`));
      L.setText(st.cap3, T(tx`How the \(${big(macmahon(a, b, c))}\) stacks in this box are spread over the volume, from MacMahon's \(q\)-product. The distribution is symmetric about \(abc/2=${fmt((a * b * c) / 2, 1)}\) (dashed); gold marks this stack.`, tx`この箱に入る \(${big(macmahon(a, b, c))}\) 通りの積み重ねが体積についてどう分布するかを、マクマホンの \(q\) 積から求めました。分布は \(abc/2=${fmt((a * b * c) / 2, 1)}\)（破線）について対称で、金色がこの積み重ねです。`));

      // the volume distribution
      st.g3.replaceChildren();
      const pr = probs(a, b, c).map((x) => 100 * x), V3 = a * b * c, pmax = Math.max(...pr);
      const f3 = L.fig(st.g3, { x: [0, Math.max(1, V3)], y: [0, pmax * 1.18], aspect: 0.36, maxH: 220, minH: 160, xlabel: T('volume', '体積'), ylabel: T('percent', 'パーセント') });
      f3.area(pr.map((p, k) => [k, p]), { c: 'c4', fo: 0.22 });
      f3.line(pr.map((p, k) => [k, p]), { c: 'c4', w: 1.8 });
      f3.vline(V3 / 2, { c: 'muted' });
      f3.vline(vol, { c: 'hl', dash: false, w: 2 }); f3.dot(vol, pr[vol], { c: 'hl', r: 5.5 });
      drawSide();

      // the Markov chain behind the sample
      st.ah.replaceChildren();
      if (mode === 1) {
        let hA = null, done = 0, ran = false, last = -1;
        const dur = 7, Tn = smp.T;
        st.anim = L.animator(st.ah, (dt, t, lab) => {
          if (t >= dur) {
            if (ran) { st.show?.(smp.h); drawSide(); }
            lab.textContent = T(`from the empty box: exact sample after ${Tn} steps`, `空の箱から ${Tn} ステップ後の厳密なサンプル`);
            return false;
          }
          ran = true;
          const target = Math.floor((Tn * t) / dur);
          if (!hA || target < done) { hA = new Int16Array(a * b); done = 0; }
          chainFromEmpty(a, b, c, seed, Tn, target, hA, done); done = target;
          st.show?.(hA);
          if (t - last > 0.12) { last = t; if (!st.flat) drawTiling(st.g2, hA, false); else drawTiling(st.v3, hA, true); }
          lab.textContent = T(`step ${target} of ${Tn}, volume ${volume(hA)}`, `${Tn} ステップ中 ${target}、体積 ${volume(hA)}`);
          return true;
        }, { autoplay: false, once: true, initialT: 999, playLabel: T('Run the chain', '連鎖を再生') });
      }

      L.legend(st.leg, [{ c: 'c1', kind: 'fill', label: T('horizontal faces', '水平な面') }, { c: 'c2', kind: 'fill', label: T(tx`faces toward \(+x\)`, tx`\(+x\) 向きの面`) }, { c: 'c3', kind: 'fill', label: T(tx`faces toward \(+y\)`, tx`\(+y\) 向きの面`) }, ...(mode === 1 ? [{ c: 'hl', dash: true, label: T('inscribed ellipse (arctic curve)', '内接楕円（北極曲線）') }] : []), { c: 'c4', kind: 'fill', label: T('volume distribution', '体積の分布') }]);
      const Q = macmahonQ(a, b, c), MSG = {
        noadd: T('That cube cannot go in: it must sit on the floor or on a cube, with a cube or a wall behind it on both inner sides.', 'そこには立方体を置けません。床か立方体の上にあり、内側の 2 方向の両方に立方体か壁がなければなりません。'),
        full: T(tx`The box is full there: no stack may be taller than \(c=${c}\).`, tx`そこは箱がいっぱいです。どの柱も \(c=${c}\) より高くできません。`),
        noremove: T('That cube cannot come out: another cube rests on it or in front of it.', 'その立方体は取り除けません。上か手前に別の立方体がのっています。'),
        wall: T('That is the floor or a wall of the room, not a cube.', 'そこは部屋の床か壁で、立方体ではありません。'),
      };
      ctx.readout([
        { k: T('box', '箱'), v: tx`\(${a}\times${b}\times${c}\)` },
        { k: T('volume', '体積'), v: tx`\(|\pi|=${vol}\)`, tone: 'key' },
        { k: T('stacks in the box (MacMahon)', '箱に入る積み重ね（マクマホン）'), v: tx`\(${big(macmahon(a, b, c))}\)` },
        { k: T(tx`stacks of volume ${vol}`, tx`体積 ${vol} の積み重ね`), v: tx`\(${big(Q[vol])}\)` },
        { k: T('lozenges', 'ひし形'), v: tx`\(${a * b}+${b * c}+${c * a}=${a * b + b * c + c * a}\)` },
      ], msg ? MSG[msg] : mode === 1 ? T(tx`An exact uniform sample, drawn by coupling from the past over ${smp.T} steps of the single-cube chain. For a large box the four corners freeze into flat stacks and walls, and the disordered middle fills the inscribed ellipse; the volume concentrates near \(abc/2\).`, tx`一つの立方体を出し入れする連鎖の ${smp.T} ステップにわたる過去からのカップリングで得た、厳密に一様なサンプルです。大きな箱では四隅が平らな積み重ねや壁として凍結し、乱れた中央部が内接楕円を満たします。体積は \(abc/2\) の近くに集中します。`)
        : T(tx`MacMahon: the number of stacks in the box is \(\prod_{i\le a,\,j\le b}\frac{i+j+c-1}{i+j-1}\). Adding or removing one cube changes the volume by one, and every stack can be reached from the empty box this way.`, tx`マクマホンによれば、箱に入る積み重ねの数は \(\prod_{i\le a,\,j\le b}\frac{i+j+c-1}{i+j-1}\) です。立方体を一つ加えるか取り除くと体積は 1 変わり、どの積み重ねにも空の箱からこの操作でたどり着けます。`));

      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.92, maxH: 560, camera: camFor(a, b, c), target: tgtFor(a, b, c), fov: 30,
        label: T('3D stack of unit cubes in the corner of a room. Drag to rotate, click a face to add or remove a cube, drag the gold corner to resize the box.', '部屋の隅に積んだ単位立方体の 3D 表示。ドラッグで回転、面をクリックで立方体の出し入れ、金色の角をドラッグで箱の大きさを変更します。'),
        init(S) {
          st.flat = false; st.S = S; st.dims = null;
          const THREE = S.THREE;
          // a cube with rounded edges (radius 0.07, gap 0.03), coloured by the direction of each face
          const g = new THREE.BoxGeometry(1, 1, 1, 6, 6, 6), pos = g.attributes.position, nrm = g.attributes.normal, cols = new Float32Array(pos.count * 3);
          const s = 0.97, rr = 0.07, e = s / 2 - rr, faceCol = [S.colour('c2'), S.colour('c3'), S.colour('c1')];
          for (const grp of g.groups) {
            const col = faceCol[Math.floor(grp.materialIndex / 2)];
            for (let q = grp.start; q < grp.start + grp.count; q++) { const vi = g.index.getX(q); cols[3 * vi] = col.r; cols[3 * vi + 1] = col.g; cols[3 * vi + 2] = col.b; }
          }
          for (let vi = 0; vi < pos.count; vi++) {
            const p = [pos.getX(vi) * s, pos.getY(vi) * s, pos.getZ(vi) * s], qv = p.map((x) => clamp(x, -e, e)), dv = p.map((x, k) => x - qv[k]), l = Math.hypot(...dv) || 1;
            pos.setXYZ(vi, qv[0] + (rr * dv[0]) / l, qv[1] + (rr * dv[1]) / l, qv[2] + (rr * dv[2]) / l); nrm.setXYZ(vi, dv[0] / l, dv[1] / l, dv[2] / l);
          }
          g.setAttribute('color', new THREE.BufferAttribute(cols, 3)); g.clearGroups();
          st.inst = new THREE.InstancedMesh(g, S.mat('c1', { vertexColors: true, rough: 0.34, coat: 0.6, coatRough: 0.16 }), BOXMAX ** 3);
          st.inst.count = 0; st.inst.castShadow = st.inst.receiveShadow = true; st.inst.frustumCulled = false; st.cells = [];
          S.add(st.inst);
          const tint = (tok) => S.colour(tok).clone().lerp(S.colour('plate'), 0.45);
          const quad = (col) => { const m = new THREE.Mesh(new THREE.BufferGeometry(), S.mat(col, { rough: 0.62, coat: 0.12 })); m.receiveShadow = true; S.add(m); return m; };
          st.floor = quad(tint('c1')); st.wallX = quad(tint('c2')); st.wallY = quad(tint('c3'));
          st.grid = S.lines([], { c: 'ink', opacity: S.dark ? 0.22 : 0.18, w: 1 });
          st.edges = S.lines([], { c: 'muted', opacity: 0.75, w: 1.4 });
          st.lab = [S.label(tx`\(a\)`, [0, 0, 0], { math: true, c: 'muted' }), S.label(tx`\(b\)`, [0, 0, 0], { math: true, c: 'muted' }), S.label(tx`\(c\)`, [0, 0, 0], { math: true, c: 'muted' })];
          st.hdl = S.handle([a, b, c], { c: 'hl', r: 0.24, facing: true, label: tx`\((a,b,c)\)`, onDrag: (q) => {
            const cu = st.cur, na = clamp(Math.round(q.x), 1, BOXMAX), nb = clamp(Math.round(q.y), 1, BOXMAX), nc = clamp(Math.round(q.z), 1, BOXMAX);
            if (na !== cu.a || nb !== cu.b || nc !== cu.c) { ctx.set('a', na, true); ctx.set('b', nb, true); ctx.set('c', nc); }
            return [na, nb, nc];
          } });
          // clicks (a press and release without dragging) add or remove a cube
          const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); let down = null;
          S.canvas.addEventListener('pointerdown', (ev) => { down = S.wrap.classList.contains('is-dragging') ? null : { x: ev.clientX, y: ev.clientY, t: performance.now() }; }, { capture: true });
          S.canvas.addEventListener('pointerup', (ev) => {
            if (!down || Math.hypot(ev.clientX - down.x, ev.clientY - down.y) > 6 || performance.now() - down.t > 700) { down = null; return; }
            down = null;
            const rc = S.canvas.getBoundingClientRect(); ndc.set(((ev.clientX - rc.left) / rc.width) * 2 - 1, -((ev.clientY - rc.top) / rc.height) * 2 + 1);
            ray.setFromCamera(ndc, S.camera);
            const hit = ray.intersectObjects([st.inst, st.floor, st.wallX, st.wallY], false)[0];
            if (!hit) return;
            const cu = st.cur, p = hit.point, fl = (x, m) => clamp(Math.floor(x), 0, m - 1);
            if (hit.object === st.inst) {
              const cell = st.cells[hit.instanceId], n0 = hit.face.normal, ax = [0, 1, 2].reduce((m, k) => (Math.abs(n0.getComponent(k)) > Math.abs(n0.getComponent(m)) ? k : m), 0), sg = Math.sign(n0.getComponent(ax));
              const front = cell.slice(); front[ax] += sg;
              st.act(front, cell);
            } else if (hit.object === st.floor) st.act([fl(p.x, cu.a), fl(p.y, cu.b), 0], null);
            else if (hit.object === st.wallX) st.act([0, fl(p.y, cu.b), fl(p.z, cu.c)], null);
            else st.act([fl(p.x, cu.a), 0, fl(p.z, cu.c)], null);
          });
          st.show = (hh) => {
            const S2 = st.S; if (!S2 || st.flat) return;
            const cu = st.cur, Mx = new THREE.Matrix4(); let n = 0; st.cells.length = 0;
            for (let i = 0; i < cu.a; i++) for (let j = 0; j < cu.b; j++) for (let k = 0; k < hh[i * cu.b + j]; k++) { Mx.makeTranslation(i + 0.5, j + 0.5, k + 0.5); st.inst.setMatrixAt(n, Mx); st.cells[n++] = [i, j, k]; }
            st.inst.count = n; st.inst.instanceMatrix.needsUpdate = true; S2.invalidate();
          };
        },
        update(S) {
          const cu = st.cur, THREE = S.THREE, A = cu.a, B = cu.b, C = cu.c, key = [A, B, C].join(',');
          if (st.dims !== key) {
            const setQuad = (m, P) => { const gq = new THREE.BufferGeometry(); gq.setAttribute('position', new THREE.Float32BufferAttribute([...P[0], ...P[1], ...P[2], ...P[0], ...P[2], ...P[3]], 3)); gq.computeVertexNormals(); m.geometry.dispose(); m.geometry = gq; };
            setQuad(st.floor, [[0, 0, 0], [A, 0, 0], [A, B, 0], [0, B, 0]]);
            setQuad(st.wallX, [[0, 0, 0], [0, B, 0], [0, B, C], [0, 0, C]]);
            setQuad(st.wallY, [[0, 0, 0], [0, 0, C], [A, 0, C], [A, 0, 0]]);
            const gs = [], z0 = 0.004;
            for (let i = 0; i <= A; i++) gs.push([[i, 0, z0], [i, B, z0]], [[i, z0, 0], [i, z0, C]]);
            for (let j = 0; j <= B; j++) gs.push([[0, j, z0], [A, j, z0]], [[z0, j, 0], [z0, j, C]]);
            for (let k = 0; k <= C; k++) gs.push([[z0, 0, k], [z0, B, k]], [[0, z0, k], [A, z0, k]]);
            st.grid.update(gs);
            const P = (x, y, z) => [x * A, y * B, z * C], E = [];
            for (const [p, q] of [[[1, 0, 0], [1, 1, 0]], [[0, 1, 0], [1, 1, 0]], [[1, 0, 0], [1, 0, 1]], [[0, 1, 0], [0, 1, 1]], [[1, 1, 0], [1, 1, 1]], [[0, 0, 1], [1, 0, 1]], [[0, 0, 1], [0, 1, 1]], [[1, 0, 1], [1, 1, 1]], [[0, 1, 1], [1, 1, 1]]]) E.push([P(...p), P(...q)]);
            st.edges.update(E);
            st.lab[0].set([A / 2, B + 0.7, 0]); st.lab[1].set([A + 0.7, B / 2, 0]); st.lab[2].set([A + 0.45, B + 0.45, C / 2]);
            const cam = camFor(A, B, C), tg = tgtFor(A, B, C), dist = Math.hypot(cam[0] - tg[0], cam[1] - tg[1], cam[2] - tg[2]);
            S.controls.minDistance = dist * 0.4; S.controls.maxDistance = dist * 2.2;
            S.look(cam, tg, true);
            st.dims = key;
            S.fitStage();
          }
          st.show(cu.h);
          st.hdl.at([A, B, C]);
          S.invalidate();
        },
        fallback() {
          st.flat = true;
          L.setText(st.cap1, T(tx`A plane partition in an \(${a}\times${b}\times${c}\) box, drawn as the lozenge tiling seen along \((1,1,1)\). Click a lozenge to ${tool === 0 ? 'add a cube in front of it' : 'remove the cube behind it'}.`, tx`\(${a}\times${b}\times${c}\) の箱の中の平面分割を、\((1,1,1)\) の方向から見たひし形の敷き詰めとして描いています。ひし形をクリックすると${tool === 0 ? 'その手前に立方体を加え' : 'その奥の立方体を取り除き'}ます。`));
          drawTiling(st.v3, st.cur.h, true); st.g2.replaceChildren(); st.cap2.style.display = 'none';
        },
      });
      if (st.flat) { L.setText(st.cap1, T(tx`A plane partition in an \(${a}\times${b}\times${c}\) box, drawn as the lozenge tiling seen along \((1,1,1)\). Click a lozenge to ${tool === 0 ? 'add a cube in front of it' : 'remove the cube behind it'}.`, tx`\(${a}\times${b}\times${c}\) の箱の中の平面分割を、\((1,1,1)\) の方向から見たひし形の敷き詰めとして描いています。ひし形をクリックすると${tool === 0 ? 'その手前に立方体を加え' : 'その奥の立方体を取り除き'}ます。`)); drawTiling(st.v3, h, true); st.g2.replaceChildren(); }
    },
  };
})();
