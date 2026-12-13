'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * 1. A finite poset is given by its elements and the relation leq. build() computes meets and joins (greatest lower
   *    and least upper bounds, -1 where none exists), the covering relation (the edges of the Hasse diagram) and the rank
   *    of each element (the length of the longest chain from a minimal element). The lattices on show: the divisors of n
   *    under divisibility (meet = gcd, join = lcm), the diamond M3, the pentagon N5, the partitions of {1,2,3,4} under
   *    refinement, and the subspaces of F_2^3 under inclusion. A lattice is modular exactly when it has no sublattice
   *    isomorphic to N5 (Dedekind) and distributive exactly when it has neither N5 nor M3 (Birkhoff); findN5 and findM3
   *    search for such sublattices directly, and the brute-force law checks confirm the theorem on every lattice.
   * 2. The Boolean lattice of subsets of n primes. A subset T corresponds to the squarefree number d_T, the integers up
   *    to N divisible by every prime of T number floor(N / d_T), and Mobius inversion on the Boolean lattice, with
   *    mu(S, T) = (-1)^{|T \ S|}, recovers the number divisible by exactly the primes of S: inclusion-exclusion.
   * 3. Points in the unit square under the product order (x <= x' and y <= y'). Height (longest chain) by dynamic
   *    programming and the Mirsky partition into antichains by level; width by Dilworth, through a maximum matching in the
   *    bipartite comparability graph (n - matching chains) and Konig's theorem for an antichain of the same size.
   */
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const lcm = (a, b) => (a / gcd(a, b)) * b;
  const factor = (n) => { const f = []; let m = n; for (let p = 2; p * p <= m; p++) if (m % p === 0) { let e = 0; while (m % p === 0) { m /= p; e++; } f.push([p, e]); } if (m > 1) f.push([m, 1]); return f; };
  const divisors = (n) => { const d = []; for (let k = 1; k <= n; k++) if (n % k === 0) d.push(k); return d; };
  const bigOmega = (n) => factor(n).reduce((s, [, e]) => s + e, 0);
  const mobiusN = (n) => { const f = factor(n); return f.some(([, e]) => e > 1) ? 0 : f.length % 2 ? -1 : 1; };
  const popcount = (m) => { let c = 0; while (m) { c += m & 1; m >>= 1; } return c; };

  function build(names, leqFn, extra = {}) {
    const n = names.length, leq = names.map((_, i) => names.map((__, j) => !!leqFn(i, j)));
    const lt = (i, j) => i !== j && leq[i][j];
    const bound = (i, j, low) => {
      let best = -1;
      for (let k = 0; k < n; k++) {
        if (low ? !(leq[k][i] && leq[k][j]) : !(leq[i][k] && leq[j][k])) continue;
        if (best < 0 || (low ? leq[best][k] : leq[k][best])) best = k;
      }
      if (best < 0) return -1;
      for (let k = 0; k < n; k++) if (low ? leq[k][i] && leq[k][j] && !leq[k][best] : leq[i][k] && leq[j][k] && !leq[best][k]) return -1;
      return best;
    };
    const meet = names.map((_, i) => names.map((__, j) => bound(i, j, true)));
    const join = names.map((_, i) => names.map((__, j) => bound(i, j, false)));
    const covers = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (lt(i, j)) { let c = true; for (let k = 0; k < n && c; k++) if (lt(i, k) && lt(k, j)) c = false; if (c) covers.push([i, j]); }
    const below = names.map((_, i) => leq.reduce((s, row) => s + (row[i] ? 1 : 0), 0));
    const order = names.map((_, i) => i).sort((a, b) => below[a] - below[b]);
    const rank = Array(n).fill(0);
    for (const j of order) for (const [a, b] of covers) if (b === j) rank[j] = Math.max(rank[j], rank[a] + 1);
    const isLattice = meet.every((r) => r.every((x) => x >= 0)) && join.every((r) => r.every((x) => x >= 0));
    const bottom = order[0], top = order[n - 1];
    return { n, names, leq, lt, meet, join, covers, rank, order, isLattice, bottom, top, ...extra };
  }

  function divisorLattice(N) {
    const d = divisors(N), f = factor(N), primes = f.map((x) => x[0]);
    const exps = d.map((x) => primes.map((p) => { let e = 0; while (x % p === 0) { x /= p; e++; } return e; }));
    const k = primes.length;
    return build(d.map(String), (i, j) => d[j] % d[i] === 0, { kind: 'div', N, vals: d, primes, maxExp: f.map((x) => x[1]), exps, key: (i) => exps[i].reduce((s, e, t) => s + e * (t - (k - 1) / 2), 0) + d[i] * 1e-9 });
  }
  const M3 = build(['0', 'a', 'b', 'c', '1'], (i, j) => i === j || i === 0 || j === 4, { kind: 'M3', tex: [tx`\(\hat 0\)`, tx`\(a\)`, tx`\(b\)`, tx`\(c\)`, tx`\(\hat 1\)`], pos: [[0, 0], [-1.4, 1], [0, 1], [1.4, 1], [0, 2]] });
  const N5 = build(['0', 'a', 'c', 'b', '1'], (i, j) => i === j || i === 0 || j === 4 || (i === 1 && j === 2), { kind: 'N5', tex: [tx`\(\hat 0\)`, tx`\(a\)`, tx`\(c\)`, tx`\(b\)`, tx`\(\hat 1\)`], pos: [[0, 0], [-1, 1], [-1, 2], [1, 1.5], [0, 3]] });
  // set partitions of {1, 2, 3, 4} as restricted growth strings
  function partitions(m) {
    const out = [], rec = (a) => { if (a.length === m) { out.push(a.slice()); return; } const mx = Math.max(-1, ...a); for (let b = 0; b <= mx + 1; b++) { a.push(b); rec(a); a.pop(); } };
    rec([]); return out;
  }
  const blocksOf = (rgs) => { const B = []; rgs.forEach((b, i) => { (B[b] ||= []).push(i + 1); }); return B; };
  const refines = (P, Q) => P.every((_, i) => P.every((__, j) => P[i] !== P[j] || Q[i] === Q[j]));
  const PART = (() => {
    const P = partitions(4);
    const names = P.map((p) => blocksOf(p).map((b) => b.join('')).join('|'));
    return build(names, (i, j) => refines(P[i], P[j]), { kind: 'part', rgs: P, tex: names.map((s) => `\\(${s}\\)`), bary: true, key: (i) => i });
  })();
  // subspaces of F_2^3: sets of vectors 0..7 that contain 0 and are closed under xor
  const SUB = (() => {
    const subs = [];
    for (let m = 0; m < 128; m++) {
      const S = [0]; for (let v = 1; v < 8; v++) if (m & (1 << (v - 1))) S.push(v);
      if (S.every((a) => S.every((b) => S.includes(a ^ b)))) subs.push(S);
    }
    subs.sort((a, b) => a.length - b.length || a[a.length - 1] - b[b.length - 1]);
    const bits = (v) => [(v >> 2) & 1, (v >> 1) & 1, v & 1].join('');
    const dot = (u, x) => popcount(u & x) % 2;
    const tex = subs.map((S) => {
      if (S.length === 1) return tx`\(0\)`;
      if (S.length === 8) return tx`\(\mathbb F_2^3\)`;
      if (S.length === 2) return `\\(\\langle ${bits(S[1])}\\rangle\\)`;
      const u = [1, 2, 3, 4, 5, 6, 7].find((w) => S.every((x) => dot(w, x) === 0));
      return `\\(${bits(u)}^{\\perp}\\)`;
    });
    return build(subs.map((S) => S.join(',')), (i, j) => subs[i].every((x) => subs[j].includes(x)), { kind: 'sub', subs, tex, bary: true, key: (i) => i });
  })();
  const FIXED = [null, M3, N5, PART, SUB];
  const latCache = new Map();
  const lattice = (kind, N) => { if (kind > 0) return FIXED[kind]; if (!latCache.has(N)) latCache.set(N, divisorLattice(N)); return latCache.get(N); };

  // Dedekind and Birkhoff: search for a pentagon or a diamond sublattice
  function findN5(Lt) {
    const { n, leq, lt, meet, join } = Lt;
    for (let a = 0; a < n; a++) for (let c = 0; c < n; c++) {
      if (!lt(a, c)) continue;
      for (let b = 0; b < n; b++) {
        if (leq[a][b] || leq[b][a] || leq[c][b] || leq[b][c]) continue;
        if (join[a][b] === join[c][b] && meet[a][b] === meet[c][b]) return [meet[a][b], a, c, b, join[a][b]];
      }
    }
    return null;
  }
  function findM3(Lt) {
    const { n, leq, meet, join } = Lt;
    const inc = (x, y) => !leq[x][y] && !leq[y][x];
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
      if (!inc(a, b)) continue;
      for (let c = b + 1; c < n; c++) {
        if (!inc(a, c) || !inc(b, c)) continue;
        const j = join[a][b], m = meet[a][b];
        if (join[a][c] === j && join[b][c] === j && meet[a][c] === m && meet[b][c] === m) return [m, a, b, c, j];
      }
    }
    return null;
  }
  const distributiveAt = (Lt, x, y, z) => [Lt.meet[x][Lt.join[y][z]], Lt.join[Lt.meet[x][y]][Lt.meet[x][z]]];
  function isDistributiveBrute(Lt) { for (let x = 0; x < Lt.n; x++) for (let y = 0; y < Lt.n; y++) for (let z = 0; z < Lt.n; z++) { const [l, r] = distributiveAt(Lt, x, y, z); if (l !== r) return false; } return true; }
  function isModularBrute(Lt) { const { n, leq, meet, join } = Lt; for (let x = 0; x < n; x++) for (let z = 0; z < n; z++) { if (!leq[x][z]) continue; for (let y = 0; y < n; y++) if (join[x][meet[y][z]] !== meet[join[x][y]][z]) return false; } return true; }
  const classify = (Lt) => (findN5(Lt) ? 2 : findM3(Lt) ? 1 : 0); // 0 distributive, 1 modular only, 2 not modular
  // join-irreducible elements: exactly one lower cover
  const joinIrreducibles = (Lt) => Array.from({ length: Lt.n }, (_, i) => i).filter((i) => Lt.covers.filter(([, b]) => b === i).length === 1);
  // Mobius function mu(i, j) of a poset, by the recursion over the interval [i, j]
  function mobius(Lt, i, j) {
    if (!Lt.leq[i][j]) return 0;
    const mu = new Map(); mu.set(i, 1);
    for (const k of Lt.order) { if (k === i || !Lt.leq[i][k] || !Lt.leq[k][j]) continue; let s = 0; for (const [t, v] of mu) if (Lt.leq[t][k]) s += v; mu.set(k, s ? -s : 0); }
    return mu.get(j);
  }
  const countMaximalChains = (Lt) => { const f = Array(Lt.n).fill(0); f[Lt.bottom] = 1; for (const j of Lt.order) for (const [a, b] of Lt.covers) if (b === j) f[j] += f[a]; return f[Lt.top]; };

  // Hasse layout: rank as height; within a rank, ordered by a key (or by barycenters of neighbors) and evenly spaced
  function layout(Lt) {
    if (Lt.pos) return Lt.pos;
    if (Lt._pos) return Lt._pos;
    const R = Math.max(...Lt.rank), rows = Array.from({ length: R + 1 }, () => []), key = Lt.key || ((i) => i);
    Lt.rank.forEach((r, i) => rows[r].push(i));
    rows.forEach((a) => a.sort((i, j) => key(i) - key(j)));
    const x = Array(Lt.n).fill(0), place = () => rows.forEach((a) => a.forEach((i, k) => { x[i] = k - (a.length - 1) / 2; }));
    place();
    if (Lt.bary) {
      const nb = (i, up) => Lt.covers.filter((c) => c[up ? 0 : 1] === i).map((c) => x[c[up ? 1 : 0]]);
      const mean = (a, d) => (a.length ? a.reduce((s, v) => s + v, 0) / a.length : d);
      for (let pass = 0; pass < 6; pass++) {
        for (let r = 1; r <= R; r++) { rows[r].sort((i, j) => mean(nb(i, false), x[i]) - mean(nb(j, false), x[j]) || key(i) - key(j)); place(); }
        for (let r = R - 1; r >= 0; r--) { rows[r].sort((i, j) => mean(nb(i, true), x[i]) - mean(nb(j, true), x[j]) || key(i) - key(j)); place(); }
      }
    }
    Lt._pos = Lt.rank.map((r, i) => [x[i], r]);
    return Lt._pos;
  }

  /* ---- 2. the Boolean lattice of subsets of n primes ---- */
  const PR = [2, 3, 5, 7];
  const dOf = (S) => { let d = 1; for (let i = 0; i < 4; i++) if (S & (1 << i)) d *= PR[i]; return d; };
  const atLeast = (N, S) => Math.floor(N / dOf(S));
  const muBool = (S, T) => ((S & T) === S ? (popcount(T & ~S) % 2 ? -1 : 1) : 0);
  // Mobius inversion: the number of k <= N whose set of prime divisors among the first n primes is exactly S
  const exactly = (N, S, n) => { let s = 0; for (let T = 0; T < 1 << n; T++) if ((T & S) === S) s += muBool(S, T) * atLeast(N, T); return s; };
  const primeSet = (k, n) => { let S = 0; for (let i = 0; i < n; i++) if (k % PR[i] === 0) S |= 1 << i; return S; };
  const exactlyBrute = (N, S, n) => { let c = 0; for (let k = 1; k <= N; k++) if (primeSet(k, n) === S) c++; return c; };
  const BDIR = { 3: { th: [90, 210, 330], r: [1, 1, 1] }, 4: { th: [20, 110, 200, 290], r: [1, 1, 0.56, 0.56] } };
  const vpos = (S, n) => { const g = BDIR[n], hs = n === 3 ? 1.25 : 1.2, hz = n === 3 ? 0.95 : 0.78; let x = 0, y = 0, z = 0.32; for (let i = 0; i < n; i++) if (S & (1 << i)) { const a = (g.th[i] * Math.PI) / 180; x += hs * g.r[i] * Math.cos(a); y += hs * g.r[i] * Math.sin(a); z += hz; } return [x, y, z]; };
  const cubeEdges = (n) => { const E = []; for (let S = 0; S < 1 << n; S++) for (let i = 0; i < n; i++) if (!(S & (1 << i))) E.push([S, S | (1 << i)]); return E; };

  /* ---- 3. points under the product order ---- */
  const mulberry = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  function makePoints(n, shape, seed) {
    const rnd = mulberry(seed * 7919 + n * 31 + shape * 1013), pts = [];
    if (shape === 3) { const s = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [s[i], s[j]] = [s[j], s[i]]; } for (let i = 0; i < n; i++) pts.push([(i + 1) / (n + 1), (s[i] + 1) / (n + 1)]); return pts; }
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      if (shape === 0) pts.push([0.06 + 0.88 * rnd(), 0.06 + 0.88 * rnd()]);
      else if (shape === 1) pts.push([clamp(t + 0.2 * (rnd() - 0.5), 0.04, 0.96), clamp(t + 0.34 * (rnd() - 0.5), 0.04, 0.96)]);
      else pts.push([clamp(t + 0.2 * (rnd() - 0.5), 0.04, 0.96), clamp(1 - t + 0.34 * (rnd() - 0.5), 0.04, 0.96)]);
    }
    return pts;
  }
  // a strict partial order: coordinatewise <=, ties between equal points broken by index
  const pLess = (P, i, j) => i !== j && P[i][0] <= P[j][0] && P[i][1] <= P[j][1] && (P[i][0] < P[j][0] || P[i][1] < P[j][1] || i < j);
  function posetOf(P) {
    const n = P.length, less = P.map((_, i) => P.map((__, j) => pLess(P, i, j)));
    const order = P.map((_, i) => i).sort((a, b) => P[a][0] - P[b][0] || P[a][1] - P[b][1] || a - b);
    // levels: the longest chain ending at each point (Mirsky)
    const level = Array(n).fill(1), prev = Array(n).fill(-1);
    for (const j of order) for (const i of order) { if (i === j) break; if (less[i][j] && level[i] + 1 > level[j]) { level[j] = level[i] + 1; prev[j] = i; } }
    const height = n ? Math.max(...level) : 0;
    let end = level.indexOf(height); const longest = [];
    while (end >= 0) { longest.unshift(end); end = prev[end]; }
    // maximum matching in the comparability bipartite graph (Kuhn)
    const matchR = Array(n).fill(-1), matchL = Array(n).fill(-1);
    const tryK = (i, seen) => { for (let j = 0; j < n; j++) if (less[i][j] && !seen[j]) { seen[j] = true; if (matchR[j] < 0 || tryK(matchR[j], seen)) { matchR[j] = i; matchL[i] = j; return true; } } return false; };
    for (const i of order) tryK(i, Array(n).fill(false));
    const m = matchL.filter((j) => j >= 0).length, width = n - m;
    const chains = []; for (const i of order) if (matchR[i] < 0) { const c = [i]; let k = i; while (matchL[k] >= 0) { k = matchL[k]; c.push(k); } chains.push(c); }
    // Konig: alternating reachability from unmatched left vertices gives a minimum vertex cover; its complement is an antichain
    const ZL = Array(n).fill(false), ZR = Array(n).fill(false), stack = [];
    for (let i = 0; i < n; i++) if (matchL[i] < 0) { ZL[i] = true; stack.push(i); }
    while (stack.length) { const i = stack.pop(); for (let j = 0; j < n; j++) if (less[i][j] && !ZR[j] && matchL[i] !== j) { ZR[j] = true; const k = matchR[j]; if (k >= 0 && !ZL[k]) { ZL[k] = true; stack.push(k); } } }
    const antichain = []; for (let i = 0; i < n; i++) if (ZL[i] && !ZR[i]) antichain.push(i);
    const covers = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (less[i][j]) { let c = true; for (let k = 0; k < n && c; k++) if (less[i][k] && less[k][j]) c = false; if (c) covers.push([i, j]); }
    const maximal = P.map((_, i) => i).filter((i) => !P.some((__, j) => less[i][j]));
    const minimal = P.map((_, i) => i).filter((i) => !P.some((__, j) => less[j][i]));
    const matchEdges = order.filter((i) => matchL[i] >= 0).map((i) => [i, matchL[i]]);
    return { n, less, order, level, height, longest, width, chains, antichain, covers, maximal, minimal, matchEdges };
  }
  const isChain = (po, S) => S.every((a) => S.every((b) => a === b || po.less[a][b] || po.less[b][a]));
  const isAntichain = (po, S) => S.every((a) => S.every((b) => !po.less[a][b]));
  // chains after gluing the first k matching edges (union-find), each sorted along the order
  function partialChains(po, k) {
    const par = po.order.map((_, i) => i), find = (i) => (par[i] === i ? i : (par[i] = find(par[i])));
    for (const [a, b] of po.matchEdges.slice(0, k)) par[find(a)] = find(b);
    const g = new Map(); for (const i of po.order) { const r = find(i); if (!g.has(r)) g.set(r, []); g.get(r).push(i); }
    return [...g.values()];
  }
  const lis = (s) => { const t = []; for (const x of s) { let lo = 0, hi = t.length; while (lo < hi) { const m = (lo + hi) >> 1; if (t[m] < x) lo = m + 1; else hi = m; } t[lo] = x; } return t.length; };

  const M = { gcd, lcm, factor, divisors, bigOmega, mobiusN, popcount, build, divisorLattice, M3, N5, PART, SUB, lattice, findN5, findM3, distributiveAt, isDistributiveBrute, isModularBrute, classify, joinIrreducibles, mobius, countMaximalChains, layout,
    PR, dOf, atLeast, muBool, exactly, exactlyBrute, primeSet, vpos, cubeEdges, makePoints, pLess, posetOf, isChain, isAntichain, partialChains, lis };
  (window.LabModels = window.LabModels || {})['order-theory'] = M;

  /* ================= 1. Hasse diagrams: divisor lattices and the two forbidden lattices ================= */
  const nameTeX = (Lt, i) => (Lt.kind === 'div' ? `\\(${Lt.vals[i]}\\)` : Lt.tex[i]);
  const bare = (s) => s.replace(/^\\\(/, '').replace(/\\\)$/, '');
  const supTeX = (p, e) => (e === 1 ? `${p}` : `${p}^{${e}}`);
  function defaultSel(Lt) {
    const w5 = findN5(Lt); if (w5) return [w5[2], w5[1], w5[3]];
    const w3 = findM3(Lt); if (w3) return [w3[1], w3[2], w3[3]];
    const { n, leq, rank, meet, join } = Lt; let best = null, bs = -Infinity;
    for (let a = n - 1; a >= 0; a--) for (let b = 0; b < n; b++) {
      if (a === b || leq[a][b] || leq[b][a]) continue;
      const s = rank[join[a][b]] - rank[meet[a][b]] - 0.5 * Math.abs(rank[a] - rank[b]) + 0.01 * rank[a];
      if (s > bs) { bs = s; best = [a, b]; }
    }
    if (!best) return [Lt.top, Lt.bottom, Lt.bottom];
    const [a, b] = best; let c = -1, cs = -Infinity;
    for (let k = 0; k < n; k++) { if (k === a || k === b) continue; const s = (!leq[k][a] && !leq[a][k] ? 2 : 0) + (!leq[k][b] && !leq[b][k] ? 2 : 0) - Math.abs(rank[k] - (rank[a] + rank[b]) / 2); if (s > cs) { cs = s; c = k; } }
    return [a, b, c < 0 ? Lt.bottom : c];
  }
  const KINDS = [['the divisors of \\(n\\)', '\\(n\\) の約数'], ['the diamond \\(M_3\\)', 'ダイヤモンド \\(M_3\\)'], ['the pentagon \\(N_5\\)', '五角形 \\(N_5\\)'], ['the partitions of \\(\\{1,2,3,4\\}\\)', '\\(\\{1,2,3,4\\}\\) の分割'], ['the subspaces of \\(\\mathbb F_2^3\\)', '\\(\\mathbb F_2^3\\) の部分空間']];
  const SEL = [['c1', 'x'], ['c2', 'y'], ['c3', 'z']];
  D['ord-divisor-lattice'] = {
    render(ctx, v) {
      const st = ctx.state, kind = clamp(Math.round(v.lat), 0, 4), N = clamp(Math.round(v.n), 2, 360);
      const Lt = lattice(kind, N), key = kind ? `k${kind}` : `n${N}`;
      if (st.key !== key || !st.sel) { st.key = key; st.sel = defaultSel(Lt); }
      const [x, y, z] = st.sel, pos = layout(Lt), mxy = Lt.meet[x][y], jxy = Lt.join[x][y];
      const cls = classify(Lt), w5 = findN5(Lt), wit = w5 || findM3(Lt);
      const [lhs, rhs] = distributiveAt(Lt, x, y, z);

      ctx.host.replaceChildren();
      const row = L.h('div', kind >= 3 ? 'lab-row is-wide' : 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The Hasse diagram of ${KINDS[kind][0]}${kind === 0 ? tx`, \(n=${N}\)` : ''}: each edge goes up from an element to one that covers it, and \(u\le w\) exactly when an upward path joins them. Drag the three handles \(x\), \(y\), \(z\) onto any elements. The gold rings mark the meet \(x\wedge y\) (greatest lower bound) and the join \(x\vee y\) (least upper bound).${kind === 0 ? tx` Here \(u\le w\) means \(u\mid w\), so the meet is the gcd and the join is the lcm.` : ''}`,
        tx`${KINDS[kind][1]}のハッセ図です${kind === 0 ? tx`（\(n=${N}\)）` : ''}。各辺は、ある元からそれを被覆する元へ上向きに伸び、上向きの道で結ばれるときちょうど \(u\le w\) です。3 つのハンドル \(x\)、\(y\)、\(z\) を好きな元へドラッグしてください。金色の輪は交わり \(x\wedge y\)（最大下界）と結び \(x\vee y\)（最小上界）を示します。${kind === 0 ? tx`ここでは \(u\le w\) は \(u\mid w\) のことなので、交わりは最大公約数、結びは最小公倍数です。` : ''}`));
      const g1 = L.h('div', '', c1);
      const cap2 = L.h('p', 'lab-cap', c2), g2 = L.h('div', '', c2), leg = L.h('div', '', ctx.host);

      // the Hasse diagram
      const xs = pos.map((p) => p[0]), R = Math.max(...pos.map((p) => p[1])), xlo = Math.min(...xs), xhi = Math.max(...xs);
      const f = L.fig(g1, { x: [xlo - 1.0, xhi + 1.15], y: [-0.62, R + 0.62], aspect: clamp(((R + 1.24) / (xhi - xlo + 2.15)) * 1.2, 0.74, 1.1), maxH: 480, axes: false, grid: false });
      for (const [a, b] of Lt.covers) f.seg(pos[a], pos[b], { c: 'muted', w: 1.5, op: 0.85, layer: 'under' });
      if (wit && kind >= 3) {
        const [o, a, b, c, i] = wit, E = w5 ? [[o, a], [a, b], [b, i], [o, c], [c, i]] : [[o, a], [o, b], [o, c], [a, i], [b, i], [c, i]];
        for (const [p, q] of E) f.seg(pos[p], pos[q], { c: 'c4', w: 4, op: 0.45, dash: '7 5', layer: 'under' });
      }
      for (const s of [x, y]) for (const t of [mxy, jxy]) if (s !== t) f.seg(pos[s], pos[t], { c: 'hl', w: 1.8, dash: '3 4', op: 0.95, layer: 'under' });
      const rowIdx = pos.map((p, i) => pos.filter((q) => q[1] === p[1] && q[0] < p[0]).length), rowLen = pos.map((p) => pos.filter((q) => q[1] === p[1]).length);
      for (let i = 0; i < Lt.n; i++) {
        f.dot(pos[i][0], pos[i][1], { c: 'ink', r: 4.2, layer: 'main' });
        f.text(pos[i][0], pos[i][1], nameTeX(Lt, i), { anchor: 'start', dx: 8, dy: rowLen[i] > 5 && rowIdx[i] % 2 ? 17 : -8, small: true });
      }
      f.dot(pos[mxy][0], pos[mxy][1], { c: 'hl', r: 12, hollow: true, layer: 'main' });
      f.dot(pos[jxy][0], pos[jxy][1], { c: 'hl', r: 12, hollow: true, layer: 'main' });
      if (mxy === jxy) f.text(pos[mxy][0], pos[mxy][1], tx`\(x\wedge y=x\vee y\)`, { anchor: 'middle', dy: 33, small: true });
      else { f.text(pos[jxy][0], pos[jxy][1], tx`\(x\vee y\)`, { anchor: 'middle', dy: -22, small: true }); f.text(pos[mxy][0], pos[mxy][1], tx`\(x\wedge y\)`, { anchor: 'middle', dy: 33, small: true }); }
      const offs = [[-14, 5, 'end'], [-11, 21, 'end'], [11, 21, 'start']];
      st.sel.forEach((i, k) => {
        const [c, nm] = SEL[k], [px, py] = pos[i];
        f.text(px, py, `\\(${nm}\\)`, { anchor: offs[k][2], dx: offs[k][0] - (k === 1 && i === x ? 8 : 0), dy: offs[k][1], c, math: true });
        f.handle(px + (k - 1) * 0.06 * (st.sel.filter((j) => j === i).length > 1 ? 1 : 0), py, { c, r: 7, label: T(`element ${nm}`, `元 ${nm}`), onDrag: (X, Y) => {
          let b = -1, bd = Infinity; pos.forEach((p, j) => { const d = (p[0] - X) ** 2 + (p[1] - Y) ** 2; if (d < bd) { bd = d; b = j; } });
          if (b !== st.sel[k]) { st.sel[k] = b; ctx.redraw(); }
        } });
      });

      // the second view: Birkhoff's representation, or the forbidden sublattice
      if (kind === 0) {
        const E = Lt.exps, k = Lt.primes.length, mE = Math.max(...Lt.maxExp);
        L.setText(cap2, T(tx`Birkhoff's representation. The join-irreducible elements of \(D(${N})\) are the prime powers dividing \(${N}\), one chain for each prime. Every divisor is the set of prime powers below it: \(x\) is the blue bar and \(y\) the orange one. The meet keeps the shorter bar in each column (an intersection: the gcd takes minimum exponents, dashed gold), the join the taller (a union: the lcm takes maximum exponents, solid gold). Intersection and union distribute over each other, so every divisor lattice is distributive.`,
          tx`バーコフの表現定理です。\(D(${N})\) の結び既約元は \(${N}\) を割る素数べきで、素数ごとに 1 本の鎖をなします。各約数は、その下にある素数べきの集合です。\(x\) が青い棒、\(y\) がオレンジの棒です。交わりは各列で短い方の棒を残し（共通部分、つまり最大公約数は指数の最小値をとります。金色の破線）、結びは長い方を残します（和集合、つまり最小公倍数は指数の最大値をとります。金色の実線）。共通部分と和集合は互いに分配するので、どの約数の束も分配束です。`));
        const f2 = L.fig(g2, { x: [-0.6, k - 0.1], y: [0, mE + 0.95], aspect: clamp((mE + 1.2) / (k + 0.6), 0.75, 1.15), maxH: 440, axes: false, grid: false });
        for (let i = 0; i < k; i++) {
          const ex = E[x][i], ey = E[y][i], lo = Math.min(ex, ey), hi = Math.max(ex, ey);
          f2.seg([i, 0.45], [i, Lt.maxExp[i] + 0.25], { c: 'muted', w: 1.3, layer: 'under' });
          if (ex) f2.rect(i - 0.31, 0.45, 0.24, ex, { c: 'c1', fill: 'c1', fo: 0.55, w: 1.2 });
          if (ey) f2.rect(i + 0.07, 0.45, 0.24, ey, { c: 'c2', fill: 'c2', fo: 0.55, w: 1.2 });
          f2.seg([i - 0.4, lo + 0.45], [i + 0.4, lo + 0.45], { c: 'hl', w: 2.6, dash: '4 3' });
          f2.seg([i - 0.4, hi + 0.45], [i + 0.4, hi + 0.45], { c: 'hl', w: 2.6 });
          for (let e = 1; e <= Lt.maxExp[i]; e++) { f2.dot(i, e, { c: 'ink', r: 4, layer: 'over' }); f2.text(i + 0.36, e, `\\(${supTeX(Lt.primes[i], e)}\\)`, { anchor: 'start', dx: 4, dy: 5, small: true }); }
          f2.text(i, 0.45, tx`\(p=${Lt.primes[i]}\)`, { anchor: 'middle', dy: 18, small: true, c: 'muted' });
        }
      } else {
        const W = w5 ? N5 : M3, wp = W.pos, [o, a, b, c, i] = wit, map = [o, a, b, c, i];
        L.setText(cap2, w5
          ? T(tx`A pentagon \(N_5\) inside the lattice (violet): \(\hat 0<a<c<\hat 1\) and \(b\) beside them, with \(a\vee b=c\vee b\) and \(a\wedge b=c\wedge b\). Taking \(x=c\), \(y=a\), \(z=b\) gives \(c\wedge(a\vee b)=c\) but \((c\wedge a)\vee(c\wedge b)=a\). Dedekind: a lattice is modular exactly when it contains no \(N_5\). Birkhoff: it is distributive exactly when it contains neither \(N_5\) nor \(M_3\).`,
            tx`束の中にある五角形 \(N_5\)（紫）です。\(\hat 0<a<c<\hat 1\) で、\(b\) はその横にあり、\(a\vee b=c\vee b\)、\(a\wedge b=c\wedge b\) です。\(x=c\)、\(y=a\)、\(z=b\) とすると \(c\wedge(a\vee b)=c\) ですが \((c\wedge a)\vee(c\wedge b)=a\) です。デデキントの定理：束がモジュラーであるのは \(N_5\) を含まないときちょうどです。バーコフの定理：分配的であるのは \(N_5\) も \(M_3\) も含まないときちょうどです。`)
          : T(tx`A diamond \(M_3\) inside the lattice (violet): three elements \(a\), \(b\), \(c\) with the same pairwise joins and the same pairwise meets. Then \(a\wedge(b\vee c)=a\) but \((a\wedge b)\vee(a\wedge c)=\hat 0\). The lattice has no pentagon, so it is modular (Dedekind), but the diamond stops it being distributive (Birkhoff).`,
            tx`束の中にあるダイヤモンド \(M_3\)（紫）です。3 つの元 \(a\)、\(b\)、\(c\) は、どの 2 つの結びも等しく、どの 2 つの交わりも等しくなります。すると \(a\wedge(b\vee c)=a\) ですが \((a\wedge b)\vee(a\wedge c)=\hat 0\) です。この束は五角形を含まないのでモジュラーですが（デデキント）、ダイヤモンドがあるため分配的ではありません（バーコフ）。`));
        const f2 = L.fig(g2, { x: [-2.3, 2.3], y: [-0.55, (w5 ? 3 : 2) + 0.6], aspect: w5 ? 0.95 : 0.78, maxH: 400, axes: false, grid: false });
        for (const [p, q] of W.covers) f2.seg(wp[p], wp[q], { c: 'c4', w: 3.2 });
        const roles = w5 ? [tx`\hat 0`, 'a', 'c', 'b', tx`\hat 1`] : [tx`\hat 0`, 'a', 'b', 'c', tx`\hat 1`];
        const lSide = w5 ? 2 : 1, rSide = w5 ? 1 : 0;
        for (let k = 0; k < 5; k++) {
          f2.dot(wp[k][0], wp[k][1], { c: 'c4', r: 6, layer: 'main' });
          const nm = bare(nameTeX(Lt, map[k])), lab = kind >= 3 ? `\\(${roles[k]}=${nm}\\)` : `\\(${roles[k]}\\)`;
          f2.text(wp[k][0], wp[k][1], lab, { anchor: wp[k][0] < -0.2 ? 'end' : 'start', dx: wp[k][0] < -0.2 ? -17 : 17, dy: 5 });
        }
        f2.dot(wp[lSide][0], wp[lSide][1], { c: 'c1', r: 12, hollow: true, layer: 'main' });
        f2.dot(wp[rSide][0], wp[rSide][1], { c: 'c2', r: 12, hollow: true, layer: 'main' });
        f2.text(wp[lSide][0], wp[lSide][1], w5 ? tx`\(x\wedge(y\vee z)\)` : tx`\(x\wedge(y\vee z)\)`, { anchor: 'end', dx: -16, dy: -16, small: true, c: 'c1' });
        f2.text(wp[rSide][0], wp[rSide][1], tx`\((x\wedge y)\vee(x\wedge z)\)`, { anchor: w5 ? 'end' : 'middle', dx: w5 ? -16 : 0, dy: w5 ? 26 : 30, small: true, c: 'c2' });
      }

      const legItems = [{ c: 'c1', kind: 'dot', label: tx`\(x\)` }, { c: 'c2', kind: 'dot', label: tx`\(y\)` }, { c: 'c3', kind: 'dot', label: tx`\(z\)` }, { c: 'hl', kind: 'dot', label: T(tx`meet \(x\wedge y\) and join \(x\vee y\)`, tx`交わり \(x\wedge y\) と結び \(x\vee y\)`) }];
      if (wit) legItems.push({ c: 'c4', dash: true, label: w5 ? T(tx`a pentagon \(N_5\) inside`, tx`内部の五角形 \(N_5\)`) : T(tx`a diamond \(M_3\) inside`, tx`内部のダイヤモンド \(M_3\)`) });
      L.legend(leg, legItems);

      const nm = (i) => bare(nameTeX(Lt, i)), CL = [T('distributive', '分配束'), T('modular, not distributive', 'モジュラーだが分配的でない'), T('not modular', 'モジュラーでない')];
      const eq = lhs === rhs;
      ctx.readout([
        { k: T(tx`meet \(x\wedge y\)`, tx`交わり \(x\wedge y\)`), v: kind === 0 ? `\\(\\gcd(${nm(x)},${nm(y)})=${nm(mxy)}\\)` : `\\(${nm(mxy)}\\)` },
        { k: T(tx`join \(x\vee y\)`, tx`結び \(x\vee y\)`), v: kind === 0 ? `\\(\\operatorname{lcm}(${nm(x)},${nm(y)})=${nm(jxy)}\\)` : `\\(${nm(jxy)}\\)` },
        { k: tx`\(x\wedge(y\vee z)\)`, v: `\\(${nm(lhs)}\\)`, tone: eq ? 'good' : 'warn' },
        { k: tx`\((x\wedge y)\vee(x\wedge z)\)`, v: `\\(${nm(rhs)}\\)`, tone: eq ? 'good' : 'warn' },
        { k: T('the lattice is', '束の種類'), v: CL[cls], tone: 'key' },
        { k: T(tx`elements, maximal chains`, tx`元の数、極大鎖の数`), v: `\\(${Lt.n},\\ ${countMaximalChains(Lt)}\\)` },
      ], eq
        ? (cls === 0 ? T(tx`The distributive law holds here, and in \(D(n)\) it holds for every triple: gcd and lcm act on each prime exponent separately as min and max, and \(\min(a,\max(b,c))=\max(\min(a,b),\min(a,c))\).`, tx`ここでは分配法則が成り立ち、\(D(n)\) ではどの 3 元についても成り立ちます。最大公約数と最小公倍数は素数ごとの指数に別々に min と max として働き、\(\min(a,\max(b,c))=\max(\min(a,b),\min(a,c))\) だからです。`)
          : T(tx`The distributive law happens to hold for this triple. Move the handles onto the violet ${w5 ? tx`pentagon (\(x=c\), \(y=a\), \(z=b\))` : tx`diamond (\(x=a\), \(y=b\), \(z=c\))`} to see it fail.`, tx`この 3 元ではたまたま分配法則が成り立っています。ハンドルを紫の${w5 ? tx`五角形（\(x=c\)、\(y=a\)、\(z=b\)）` : tx`ダイヤモンド（\(x=a\)、\(y=b\)、\(z=c\)）`}へ動かすと、成り立たなくなる様子が見えます。`))
        : T(tx`The distributive law fails: \(x\wedge(y\vee z)=${nm(lhs)}\) but \((x\wedge y)\vee(x\wedge z)=${nm(rhs)}\). One inequality always holds, \((x\wedge y)\vee(x\wedge z)\le x\wedge(y\vee z)\), and here it is strict.`, tx`分配法則が成り立ちません。\(x\wedge(y\vee z)=${nm(lhs)}\) ですが \((x\wedge y)\vee(x\wedge z)=${nm(rhs)}\) です。不等式 \((x\wedge y)\vee(x\wedge z)\le x\wedge(y\vee z)\) は常に成り立ち、ここではそれが真の不等式になっています。`));
    },
  };

  /* ================= 2. the Boolean lattice and Mobius inversion (3D) ================= */
  const setTeX = (S, n) => { const a = []; for (let i = 0; i < n; i++) if (S & (1 << i)) a.push(PR[i]); return a.length ? `\\{${a.join(',')}\\}` : tx`\varnothing`; };
  const STEEL = '#b3b9c0', IVORY = '#ddd6c8';
  D['ord-boolean-cube'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const n = Math.round(v.np) >= 1 ? 4 : 3, N = clamp(Math.round(v.N), 1, 300), S = clamp(Math.round(v.S), 0, 15) & ((1 << n) - 1);
      st.cur = { n, N, S };
      const V = 1 << n, k = popcount(S), dS = dOf(S), val = exactly(N, S, n), brute = exactlyBrute(N, S, n);
      L.setText(st.cap1, T(tx`The Boolean lattice of all subsets of \(\{${PR.slice(0, n).join(',')}\}\) as a ball-and-rod model: ${n === 3 ? 'a cube' : 'a four-dimensional cube projected into space'}, standing on the empty set, with the height of each ball equal to the size of its subset. A subset \(T\) is labelled by the product \(d_T\) of its primes. Drag the gold handle to choose \(S\). The balls of the interval \([S,\,\text{all}]\) carry \(\lfloor N/d_T\rfloor\), the number of integers up to \(N\) divisible by every prime of \(T\), coloured by the sign \(\mu(S,T)=(-1)^{|T\setminus S|}\).`,
        tx`\(\{${PR.slice(0, n).join(',')}\}\) のすべての部分集合からなるブール束を、球と棒の模型で示しています。${n === 3 ? '立方体' : '4 次元立方体を空間へ射影したもの'}が空集合を下にして立ち、各球の高さは部分集合の大きさです。部分集合 \(T\) には素数の積 \(d_T\) をラベルとして付けています。金色のハンドルをドラッグして \(S\) を選んでください。区間 \([S,\,\text{全体}]\) の球には、\(N\) 以下で \(T\) のすべての素数で割り切れる整数の個数 \(\lfloor N/d_T\rfloor\) を付け、符号 \(\mu(S,T)=(-1)^{|T\setminus S|}\) で色分けしています。`));
      L.setText(st.cap2, T(tx`The integers \(1,\dots,${N}\). Shaded blue: divisible by every prime of \(S=${setTeX(S, n)}\), the set counted at the bottom of the interval. Orange: divisible by exactly those primes among \(${PR.slice(0, n).join(',')}\) and by no other. The alternating sum over the interval counts the orange cells.`,
        tx`整数 \(1,\dots,${N}\) です。青い網かけは \(S=${setTeX(S, n)}\) のすべての素数で割り切れる数で、区間のいちばん下で数えている集合です。オレンジは \(${PR.slice(0, n).join(',')}\) のうちちょうどそれらの素数で割り切れ、ほかでは割り切れない数です。区間の上での交代和がオレンジのマスの数を数えます。`));

      const draw2D = () => {
        st.g2.replaceChildren();
        const cols = N <= 60 ? 10 : N <= 150 ? 15 : 20, rows = Math.ceil(N / cols);
        const f = L.fig(st.g2, { x: [0, cols], y: [0, rows], equal: true, axes: false, grid: false, maxH: 480 });
        const cellPx = Math.abs(f.X(1) - f.X(0)), showNum = cellPx >= 21;
        for (let q = 1; q <= N; q++) {
          const c = (q - 1) % cols, r = Math.floor((q - 1) / cols), ps = primeSet(q, n), ex = ps === S, inA = (ps & S) === S;
          f.rect(c + 0.05, rows - 1 - r + 0.05, 0.9, 0.9, { c: ex ? 'c2' : inA ? 'c1' : 'muted', fill: ex ? 'c2' : inA ? 'c1' : 'muted', fo: ex ? 0.78 : inA ? 0.26 : 0.05, w: 0.8, op: ex || inA ? 0.9 : 0.3 });
          if (showNum) f.text(c + 0.5, rows - 1 - r + 0.5, String(q), { anchor: 'middle', dy: 4, small: true, c: ex ? 'ink' : inA ? 'ink' : 'muted' });
        }
      };
      draw2D();

      L.legend(st.leg, [
        { c: 'pos', kind: 'dot', label: T(tx`\(\mu(S,T)=+1\)`, tx`\(\mu(S,T)=+1\)`) }, { c: 'neg', kind: 'dot', label: T(tx`\(\mu(S,T)=-1\)`, tx`\(\mu(S,T)=-1\)`) },
        { c: 'c1', label: T(tx`rods of the interval \([S,\text{all}]\); cells divisible by \(d_S\)`, tx`区間 \([S,\text{全体}]\) の棒、\(d_S\) で割り切れるマス`) },
        { c: 'c2', kind: 'fill', label: T('cells with exactly the primes of S', 'ちょうど S の素数をもつマス') }, { c: 'hl', kind: 'dot', label: T(tx`the handle: the subset \(S\)`, tx`ハンドル：部分集合 \(S\)`) }]);

      const terms = []; for (let T2 = 0; T2 < V; T2++) if ((T2 & S) === S) terms.push([popcount(T2 & ~S), muBool(S, T2), atLeast(N, T2)]);
      terms.sort((a, b) => a[0] - b[0]);
      const sumTeX = terms.map(([, s, c], i) => (i === 0 ? `${s < 0 ? '-' : ''}${c}` : `${s < 0 ? '-' : '+'}${c}`)).join('');
      ctx.readout([
        { k: T(tx`subset \(S\), \(d_S\)`, tx`部分集合 \(S\)、\(d_S\)`), v: `\\(S=${setTeX(S, n)},\\ d_S=${dS}\\)` },
        { k: tx`\(|A_S|=\lfloor N/d_S\rfloor\)`, v: `\\(${atLeast(N, S)}\\)` },
        { k: T(tx`\(\sum_{T\supseteq S}\mu(S,T)\lfloor N/d_T\rfloor\)`, tx`\(\sum_{T\supseteq S}\mu(S,T)\lfloor N/d_T\rfloor\)`), v: `\\(${sumTeX}=${val}\\)`, tone: 'key' },
        { k: T('counted directly', '直接数えた数'), v: `\\(${brute}\\)`, tone: brute === val ? 'good' : 'warn' },
      ], S === 0
        ? T(tx`With \(S=\varnothing\) this is inclusion and exclusion: of the integers up to \(${N}\), \(${val}\) are divisible by none of \(${PR.slice(0, n).join(',')}\). Each integer divisible by exactly \(j\ge1\) of the primes is counted \(\sum_i(-1)^i\binom ji=(1-1)^j=0\) times, which is the Möbius function of the Boolean lattice at work.`,
          tx`\(S=\varnothing\) のときが包除原理です。\(${N}\) 以下の整数のうち、\(${PR.slice(0, n).join(',')}\) のどれでも割り切れないものは \(${val}\) 個です。ちょうど \(j\ge1\) 個の素数で割り切れる整数は \(\sum_i(-1)^i\binom ji=(1-1)^j=0\) 回数えられ、ここでブール束のメビウス関数が働いています。`)
        : T(tx`The interval above \(S\) is itself a Boolean lattice of rank \(${n - k}\), and Möbius inversion on it turns the counts \(\lfloor N/d_T\rfloor\) of integers divisible by at least the primes of \(T\) into the count \(${val}\) of those divisible by exactly the primes of \(S\).`,
          tx`\(S\) より上の区間は、それ自体が階数 \(${n - k}\) のブール束です。そこでのメビウス反転が、少なくとも \(T\) の素数で割り切れる整数の個数 \(\lfloor N/d_T\rfloor\) を、ちょうど \(S\) の素数で割り切れる整数の個数 \(${val}\) に変えます。`));

      const ballCol = (T2, Sc) => ((T2 & st.cur.S) === st.cur.S ? (muBool(st.cur.S, T2) > 0 ? 'pos' : 'neg') : IVORY);
      const labelText = (T2) => { const c = st.cur, inI = (T2 & c.S) === c.S, d = dOf(T2); const cnt = atLeast(c.N, T2); return inI ? `\\(${d}:\\ ${cnt === 0 ? '' : muBool(c.S, T2) > 0 ? '+' : '-'}${cnt}\\)` : `\\(${d}\\)`; };
      const drawFallback = () => {
        st.v3.replaceChildren();
        const c = st.cur, VV = 1 << c.n, Q3 = Array.from({ length: VV }, (_, T2) => vpos(T2, c.n));
        // the viewing direction that keeps the subsets of each size furthest apart
        let phi = 0, bestGap = -1;
        for (let a = 0; a < 180; a += 1) { const u = (a * Math.PI) / 180, xs2 = Q3.map((q) => q[0] * Math.cos(u) + q[1] * Math.sin(u)); let g = Infinity; for (let i = 0; i < VV; i++) for (let j = i + 1; j < VV; j++) if (popcount(i) === popcount(j)) g = Math.min(g, Math.abs(xs2[i] - xs2[j])); if (g > bestGap) { bestGap = g; phi = u; } }
        const P = Q3.map((q) => [q[0] * Math.cos(phi) + q[1] * Math.sin(phi), q[2]]);
        const xs = P.map((p) => p[0]);
        const ff = L.fig(st.v3, { x: [Math.min(...xs) - 0.9, Math.max(...xs) + 1.1], y: [0, Math.max(...P.map((p) => p[1])) + 0.5], aspect: 1.0, maxH: 460, axes: false, grid: false });
        for (const [a, b] of cubeEdges(c.n)) { const inI = (a & c.S) === c.S; ff.seg(P[a], P[b], { c: inI ? 'c1' : 'muted', w: inI ? 2.6 : 1.2, op: inI ? 0.9 : 0.6 }); }
        for (let T2 = 0; T2 < VV; T2++) { const inI = (T2 & c.S) === c.S; ff.dot(P[T2][0], P[T2][1], { c: inI ? (muBool(c.S, T2) > 0 ? 'pos' : 'neg') : 'muted', r: inI ? 6 : 4, layer: 'main' }); ff.text(P[T2][0], P[T2][1], labelText(T2), { anchor: 'start', dx: 8, dy: -6, small: true }); }
        ff.dot(P[c.S][0], P[c.S][1], { c: 'hl', r: 11, hollow: true, layer: 'over' });
        L.setText(st.cap1, T(tx`The Boolean lattice drawn flat (a projection), with each subset at the height of its size. Choose \(S\) with the slider.`, tx`ブール束を平面に射影して描いたもので、各部分集合はその大きさの高さにあります。\(S\) はスライダーで選んでください。`));
      };

      const apply = () => {
        const Sc = st.S3; if (!Sc || st.flat) return;
        const c = st.cur, VV = 1 << c.n, E = cubeEdges(c.n), P = Array.from({ length: VV }, (_, T2) => vpos(T2, c.n));
        st.balls.update(P, P.map((_, T2) => Sc.colour(ballCol(T2, Sc))), P.map((_, T2) => ((T2 & c.S) === c.S ? 0.135 : 0.095)));
        st.rods.forEach((tb, i) => {
          if (i >= E.length) { tb.visible = false; return; }
          const [a, b] = E[i], inI = (a & c.S) === c.S;
          tb.update([P[a], P[b]]); tb.visible = true;
          tb.material.color.copy(Sc.colour(inI ? 'c1' : STEEL)); tb.material.metalness = inI ? 0.15 : 0.85; tb.material.roughness = inI ? 0.3 : 0.28;
        });
        st.labs.forEach((lb, T2) => { if (T2 >= VV) { lb.show(false); return; } lb.show(true); lb.set(P[T2], labelText(T2)); });
        st.hdl.at(P[c.S]);
        Sc.invalidate();
      };

      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.95, maxH: 560, camera: [5.6, -6.6, 4.1], target: [0, 0, 1.6], fov: 32,
        label: T('A ball-and-rod model of the Boolean lattice of subsets. Drag to rotate; drag the gold handle to choose a subset.', '部分集合のブール束の球と棒の模型の 3D 図。ドラッグで回転、金色のハンドルで部分集合を選べます。'),
        init(Sc) {
          st.flat = false; st.S3 = Sc;
          st.rods = Array.from({ length: 32 }, () => Sc.tube([[0, 0, 0], [0, 0, 0.01]], { r: 0.03, c: STEEL, metal: 0.85, rough: 0.28, n: 2 }));
          st.balls = Sc.points([[0, 0, 0]], { max: 16, r: 0.1, colours: [Sc.colour(IVORY)], rough: 0.22, coat: 0.85 });
          st.labs = Array.from({ length: 16 }, () => Sc.label('', [0, 0, 0], { math: true, small: true, dx: 22, dy: -16 }));
          st.hdl = Sc.handle([0, 0, 0], { c: 'hl', r: 0.17, facing: true, onDrag: (q) => {
            const c = st.cur; let best = 0, bd = Infinity;
            for (let T2 = 0; T2 < 1 << c.n; T2++) { const p = vpos(T2, c.n), d = (p[0] - q.x) ** 2 + (p[1] - q.y) ** 2 + (p[2] - q.z) ** 2; if (d < bd) { bd = d; best = T2; } }
            if (best !== c.S) ctx.set('S', best);
            return vpos(best, c.n);
          } });
          st.hdl.castShadow = false;
          apply(); Sc.fitStage?.();
        },
        update() { apply(); },
        fallback() { st.flat = true; setTimeout(() => drawFallback(), 0); },
      });
      if (st.flat) drawFallback();
    },
  };

  /* ================= 3. chains, antichains, Dilworth and Mirsky ================= */
  D['ord-chains-antichains'] = {
    render(ctx, v) {
      const st = ctx.state, n = clamp(Math.round(v.n), 4, 24), shape = clamp(Math.round(v.shape), 0, 3), seed = clamp(Math.round(v.seed), 1, 40);
      const key = `${n},${shape},${seed}`;
      if (st.key !== key || !st.pts) { st.key = key; st.pts = makePoints(n, shape, seed); }
      st.anim?.stop();
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Points of the square, ordered by \((x,y)\le(x',y')\) when \(x\le x'\) and \(y\le y'\): a point lies below another when it is to its lower left. Grey segments are the covering relations. Drag any point. Blue: a cover by the fewest possible chains. Orange rings: an antichain with as many points as there are chains, so no smaller cover exists (Dilworth). Play glues the chains together one link at a time, starting from one chain per point.`,
        tx`正方形の点に、\(x\le x'\) かつ \(y\le y'\) のとき \((x,y)\le(x',y')\) という順序を入れています。ある点が別の点より下にあるのは、その左下にあるときです。灰色の線分は被覆関係です。どの点もドラッグできます。青は、できるだけ少ない鎖による被覆です。オレンジの輪は、鎖と同じ数の点をもつ反鎖で、これより少ない被覆はありえないことを示しています（ディルワース）。再生すると、1 点ずつの鎖から始めて、鎖を 1 本ずつつないでいきます。`));
      const g1 = L.h('div', '', c1), ah = L.h('div', '', c1);
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The same poset cut into antichains by level: a point has level \(k\) when the longest chain ending at it has \(k\) elements. Each dashed violet staircase is one level, an antichain. The orange chain is a longest chain, and it meets every level exactly once (Mirsky, the dual of Dilworth). Teal rings mark the maximal elements.`,
        tx`同じ半順序集合を、レベルによって反鎖に分けたものです。ある点で終わる最長の鎖が \(k\) 個の元をもつとき、その点のレベルは \(k\) です。紫の破線の階段がそれぞれ 1 つのレベル、つまり反鎖です。オレンジの鎖は最長の鎖で、どのレベルともちょうど 1 回ずつ出会います（ミルスキー、ディルワースの双対）。青緑の輪は極大元です。`));
      const g2 = L.h('div', '', c2), leg = L.h('div', '', ctx.host);
      const P = st.pts, po = posetOf(P), m = po.matchEdges.length;
      const sorted = (S) => S.slice().sort((a, b) => P[a][0] - P[b][0] || P[a][1] - P[b][1]);
      const base = (g) => {
        const f = L.fig(g, { x: [0, 1], y: [0, 1], equal: true, maxH: 430, xlabel: tx`\(x\)`, ylabel: tx`\(y\)`, ticksX: [[0, '0'], [0.5, '0.5'], [1, '1']], ticksY: [[0, '0'], [0.5, '0.5'], [1, '1']] });
        for (const [a, b] of po.covers) f.seg(P[a], P[b], { c: 'muted', w: 1, op: 0.55, layer: 'under' });
        return f;
      };
      const drawLeft = (kGlue) => {
        g1.replaceChildren();
        const f = base(g1), chains = kGlue == null ? po.chains : partialChains(po, kGlue);
        for (const ch of chains) { const s = sorted(ch); if (s.length > 1) f.line(s.map((i) => P[i]), { c: 'c1', w: 3.4, op: 0.85 }); else f.dot(P[s[0]][0], P[s[0]][1], { c: 'c1', r: 10, hollow: true, layer: 'under' }); }
        if (kGlue == null) {
          const A = sorted(po.antichain);
          if (A.length > 1) f.line(A.map((i) => P[i]), { c: 'c2', w: 1.4, dash: '4 4', op: 0.8 });
          for (const i of A) f.dot(P[i][0], P[i][1], { c: 'c2', r: 12, hollow: true, layer: 'main' });
        }
        P.forEach((p, i) => f.handle(p[0], p[1], { c: 'ink', r: 5.5, bounds: [0.02, 0.98, 0.02, 0.98], label: T(`point ${i + 1}`, `点 ${i + 1}`), onDrag: (X, Y) => { st.pts[i] = [X, Y]; ctx.redraw(); } }));
      };
      drawLeft(null);

      const f2 = base(g2), H = po.height;
      for (let k = 1; k <= H; k++) {
        const A = sorted(P.map((_, i) => i).filter((i) => po.level[i] === k));
        if (A.length > 1) f2.line(A.map((i) => P[i]), { c: 'c4', w: 1.8, dash: '6 4', op: 0.85 });
      }
      if (po.longest.length > 1) f2.line(po.longest.map((i) => P[i]), { c: 'c2', w: 3.4, op: 0.9 });
      for (const i of po.maximal) f2.dot(P[i][0], P[i][1], { c: 'c3', r: 11, hollow: true, layer: 'main' });
      P.forEach((p, i) => { f2.dot(p[0], p[1], { c: po.longest.includes(i) ? 'c2' : 'ink', r: 4.5, layer: 'main' }); f2.text(p[0], p[1], String(po.level[i]), { anchor: 'start', dx: 6, dy: 13, small: true, c: 'c4' }); });

      L.legend(leg, [{ c: 'c1', label: T(tx`a minimum chain cover (\(w\) chains)`, tx`最小の鎖被覆（\(w\) 本の鎖）`) }, { c: 'c2', kind: 'dot', label: T(tx`a largest antichain (left); a longest chain (right)`, tx`最大の反鎖（左）、最長の鎖（右）`) }, { c: 'c4', dash: true, label: T(tx`levels: the Mirsky antichains (\(h\) of them)`, tx`レベル：ミルスキーの反鎖（\(h\) 個）`) }, { c: 'c3', kind: 'dot', label: T('maximal elements', '極大元') }]);

      st.anim = L.animator(ah, (dt, t, lab) => {
        const dur = Math.max(2.4, 0.5 * m), done = t >= dur, k = done ? m : Math.min(m, Math.floor((t / dur) * (m + 1)));
        drawLeft(done ? null : k);
        lab.textContent = T(`chains: ${n - k}`, `鎖の数：${n - k}`);
        return !done;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Glue the chains', '鎖をつなぐ') });

      const w = po.width, nMax = po.maximal.length;
      ctx.readout([
        { k: T(tx`height \(h\) (longest chain)`, tx`高さ \(h\)（最長の鎖）`), v: `\\(${H}\\)` },
        { k: T(tx`width \(w\) (largest antichain)`, tx`幅 \(w\)（最大の反鎖）`), v: `\\(${w}\\)`, tone: 'key' },
        { k: T('fewest chains covering P', 'P を覆う鎖の最小本数'), v: `\\(${po.chains.length}=w\\)`, tone: po.chains.length === w && po.antichain.length === w ? 'good' : 'warn' },
        { k: T('fewest antichains covering P', 'P を覆う反鎖の最小個数'), v: `\\(${H}=h\\)` },
        { k: tx`\(n\le w\,h\)`, v: `\\(${n}\\le ${w}\\cdot ${H}=${w * H}\\)` },
        { k: T('maximal elements', '極大元'), v: `\\(${nMax}\\)` },
      ], T(tx`Every chain here is finite, so it has a top element, an upper bound, and climbing any chain upward ends at one of the \(${nMax}\) maximal elements. Zorn's lemma claims the same for an infinite poset in which every chain has an upper bound; there the climb need not end, and the axiom of choice is what supplies a maximal element.`,
        tx`ここではどの鎖も有限なので最大の元、つまり上界をもち、どの鎖を上へたどっても \(${nMax}\) 個の極大元のどれかに行き着きます。ツォルンの補題は、どの鎖も上界をもつ無限の半順序集合についても同じことを主張します。そこでは登る過程が終わるとは限らず、極大元を保証するのは選択公理です。`));
    },
  };
})();
