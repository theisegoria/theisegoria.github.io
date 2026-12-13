'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);

  /* ---------------- models (no DOM) ----------------
   * 1. Polygon words. A closed surface is a polygon whose edges are glued in pairs; reading the boundary counterclockwise
   *    gives a word in which every letter appears twice, with exponent -1 where the edge points against the reading
   *    direction. Corners fall into V classes, so chi = V - E + 1, and the surface is orientable exactly when every letter
   *    appears once with each exponent. reduce() brings a word to the normal form a a^-1 (sphere), a1 b1 a1^-1 b1^-1 ...
   *    (genus g) or a1 a1 a2 a2 ... (k cross-caps) by the classical moves: cancel x x^-1, reduce to one vertex class,
   *    gather cross-caps, gather handles, and trade a handle beside a cross-cap for two more cross-caps. Every move except
   *    cancellation is one cut along a diagonal (from corner i, len edges ahead) followed by gluing the two pieces along a
   *    letter g that appears once in each piece; the new edge takes over the name g.
   * 2. Subdivision. The boundary of a slab of unit cubes with g square holes is a polyhedral surface of genus g made of
   *    squares. Catmull-Clark subdivision gives V' = V + E + F, E' = 2E + 4F, F' = 4F on a quad mesh, so V - E + F never
   *    changes, and the surface becomes smooth. Triangulating each square adds one edge and one face. The angle defect
   *    2 pi - (sum of angles) at the vertices of the triangulation adds up to 2 pi chi (Descartes).
   * 3. Connected sums. Two implicit solids F_A < 0 and F_B < 0 are fused by the product blend F_A F_B < k: far apart the
   *    level set is two surfaces, close together a neck forms, which is a connected sum. The surface is extracted by
   *    marching tetrahedra on a Freudenthal grid, and V - E + F is counted on the mesh itself. The Klein bottle is the
   *    classical bottle immersion; its plane of symmetry z = 0 cuts it into two Moebius bands, RP^2 minus a disc each.
   */

  /* ---- 1. words ---- */
  const winv = (w) => w.slice().reverse().map(([l, e]) => [l, -e]);
  const wrot = (w, k) => { const n = w.length; if (!n) return []; k = ((k % n) + n) % n; return w.slice(k).concat(w.slice(0, k)); };
  const wcopy = (w) => w.map(([l, e]) => [l, e]);
  const wTeX = (w) => (w.length ? w.map(([l, e]) => (e > 0 ? l : `${l}^{-1}`)).join('') : '1');
  const wStr = (w) => w.map(([l, e]) => (e > 0 ? l : `${l}'`)).join('');
  const wEq = (a, b) => a.length === b.length && a.every((x, i) => x[0] === b[i][0] && x[1] === b[i][1]);
  // text -> word: letters a-z, inverse marked by ', ^-1, ^{-1}, the superscript -1, or an upper-case letter
  function parseWord(s) {
    s = String(s ?? '').replace(/\s+/g, '').replace(/⁻¹/g, "'").replace(/\^\{?-1\}?/g, "'").replace(/[′’]/g, "'");
    const w = []; let i = 0;
    while (i < s.length) {
      const ch = s[i];
      if (/[a-z]/.test(ch)) { let e = 1; i++; while (s[i] === "'") { e = -e; i++; } w.push([ch, e]); }
      else if (/[A-Z]/.test(ch)) { w.push([ch.toLowerCase(), -1]); i++; }
      else return { error: 'char', ch };
    }
    if (!w.length) return { error: 'empty' };
    const cnt = {}; for (const [l] of w) cnt[l] = (cnt[l] || 0) + 1;
    for (const l of Object.keys(cnt)) if (cnt[l] !== 2) return { error: 'count', ch: l, n: cnt[l] };
    if (w.length > 16) return { error: 'long' };
    return { word: w };
  }
  /* corner classes, Euler characteristic and orientability of a closed polygon word. Corner i is where edge i - 1 ends
     and edge i starts; edge i runs from corner i to corner i + 1, and its letter points that way when the exponent is +1. */
  function wordInfo(w) {
    const n = w.length, par = Array.from({ length: n }, (_, i) => i);
    const find = (i) => (par[i] === i ? i : (par[i] = find(par[i])));
    const uni = (a, b) => { a = find(a); b = find(b); if (a !== b) par[a] = b; };
    const ends = (i) => (w[i][1] > 0 ? [i, (i + 1) % n] : [(i + 1) % n, i]);
    const occ = {}; w.forEach(([l], i) => (occ[l] = occ[l] || []).push(i));
    let orientable = true;
    for (const l of Object.keys(occ)) {
      const o = occ[l]; if (o.length !== 2) continue;
      const [s1, e1] = ends(o[0]), [s2, e2] = ends(o[1]); uni(s1, s2); uni(e1, e2);
      if (w[o[0]][1] === w[o[1]][1]) orientable = false;
    }
    const roots = Array.from({ length: n }, (_, i) => find(i)), cls = [...new Set(roots)];
    const V = cls.length, E = Object.keys(occ).length, chi = V - E + 1;
    return { V, E, F: 1, chi, orientable, cls: roots.map((r) => cls.indexOf(r)), occ, genus: orientable ? (2 - chi) / 2 : 2 - chi };
  }
  // name of the closed surface with Euler characteristic chi
  const surfKey = (chi, orientable) => (orientable ? { o: true, g: (2 - chi) / 2 } : { o: false, k: 2 - chi });
  function surfName(chi, orientable) {
    const s = surfKey(chi, orientable);
    if (s.o) {
      if (s.g === 0) return [tx`the sphere \(S^2\)`, tx`球面 \(S^2\)`];
      if (s.g === 1) return [tx`the torus \(T^2\)`, tx`トーラス \(T^2\)`];
      return [tx`the genus-${s.g} surface \(\Sigma_{${s.g}}\)`, tx`種数 ${s.g} の曲面 \(\Sigma_{${s.g}}\)`];
    }
    if (s.k === 1) return [tx`the projective plane \(\mathbb{RP}^2\)`, tx`射影平面 \(\mathbb{RP}^2\)`];
    if (s.k === 2) return [tx`the Klein bottle \(N_2=\mathbb{RP}^2\#\mathbb{RP}^2\)`, tx`クラインの壺 \(N_2=\mathbb{RP}^2\#\mathbb{RP}^2\)`];
    return [tx`\(N_{${s.k}}\), the sum of ${s.k} projective planes`, tx`\(N_{${s.k}}\)（射影平面 ${s.k} 個の連結和）`];
  }
  // the normal form with the same invariants
  function normalForm(chi, orientable) {
    const L8 = 'abcdefghijklmnop'; const w = [];
    if (orientable) {
      const g = (2 - chi) / 2;
      if (g === 0) return [['a', 1], ['a', -1]];
      for (let i = 0; i < g; i++) { const a = L8[2 * i], b = L8[2 * i + 1]; w.push([a, 1], [b, 1], [a, -1], [b, -1]); }
    } else for (let i = 0; i < 2 - chi; i++) w.push([L8[i], 1], [L8[i], 1]);
    return w;
  }
  /* blocks of a word read from its start: cross-caps x x and handles x y x^-1 y^-1 (any exponents).
     Returns the length of the prefix made of whole blocks, and the blocks found. */
  const isCap = (w, t) => { const n = w.length, p = w[t % n], q = w[(t + 1) % n]; return p[0] === q[0] && p[1] === q[1]; };
  const isHandle = (w, t) => {
    const n = w.length; if (n < 4) return false;
    const p = w[t % n], q = w[(t + 1) % n], r = w[(t + 2) % n], s = w[(t + 3) % n];
    return p[0] !== q[0] && r[0] === p[0] && r[1] === -p[1] && s[0] === q[0] && s[1] === -q[1];
  };
  function blockParse(w) {
    const n = w.length, out = []; let t = 0;
    while (t < n) {
      if (t + 1 < n && isCap(w, t)) { out.push(['c', t]); t += 2; }
      else if (t + 3 < n && isHandle(w, t)) { out.push(['h', t]); t += 4; }
      else break;
    }
    return { len: t, blocks: out };
  }
  // rotation that puts the longest run of whole blocks first
  function bestRot(w) {
    let best = 0, bl = -1;
    for (let r = 0; r < w.length; r++) { const l = blockParse(wrot(w, r)).len; if (l > bl) { bl = l; best = r; } }
    return best;
  }
  const isNormal = (w) => (w.length <= 2 ? true : blockParse(wrot(w, bestRot(w))).len === w.length);

  /* the cut-and-paste move. Piece A is the run of len edges starting at corner i (cyclic); the cut c runs from corner i
     to corner i + len along A. A is glued back along the other copy of g. The new word starts with the edge after A. */
  function cutMove(w, i, len, g) {
    const n = w.length, w2 = wrot(w, i), A = w2.slice(0, len), B = w2.slice(len);
    const Ac = A.concat([['#', -1]]), Bc = B.concat([['#', 1]]);
    const ia = Ac.findIndex((x) => x[0] === g), ib = Bc.findIndex((x) => x[0] === g);
    if (ia < 0 || ib < 0 || Ac.filter((x) => x[0] === g).length !== 1 || Bc.filter((x) => x[0] === g).length !== 1) throw new Error('bad cut');
    const e = Ac[ia][1], f = Bc[ib][1];
    const rest = wrot(Ac, ia).slice(1), ge = winv(rest), rep = f === e ? ge : winv(ge);
    let out = Bc.slice(0, ib).concat(rep, Bc.slice(ib + 1));
    const cIn = ib + rep.findIndex((x) => x[0] === '#');
    out = out.map(([l, x]) => [l === '#' ? g : l, x]);
    return {
      kind: 'cut', before: wcopy(w), after: out, i: ((i % n) + n) % n, len, g,
      gA: (i + ia) % n, gB: (i + len + ib) % n, flip: e === f,
      ins: [ib, rep.length], newIdx: [cIn, out.length - 1], shift: (i + len) % n,
    };
  }
  function cancelMove(w, p) {
    const n = w.length, q = (p + 1) % n, out = [];
    for (let k = 1; k <= n - 2; k++) out.push(w[(q + k) % n]);
    return { kind: 'cancel', before: wcopy(w), after: out.map(([l, e]) => [l, e]), p, letter: w[p][0], shift: (q + 1) % n };
  }
  // put the after word in a rotation that shows its blocks; keep the highlight indices in step
  function rotAfter(m, r) {
    const n = m.after.length; if (!n || !r) return m;
    m.after = wrot(m.after, r); m.shift = (m.shift + r) % (m.before.length);
    const mp = (k) => (((k - r) % n) + n) % n;
    if (m.newIdx) m.newIdx = m.newIdx.map(mp);
    if (m.ins) m.ins = [mp(m.ins[0]), m.ins[1]];
    m.rot = r;
    return m;
  }
  function vertexMove(w) {
    const n = w.length, I = wordInfo(w), cnt = {};
    I.cls.forEach((c) => (cnt[c] = (cnt[c] || 0) + 1));
    // the corner p of the rarest class whose previous corner is in another class
    let best = -1, bc = Infinity;
    for (let p = 0; p < n; p++) {
      const pm = (p - 1 + n) % n;
      if (I.cls[pm] !== I.cls[p] && w[pm][0] !== w[p][0] && cnt[I.cls[p]] < bc) { bc = cnt[I.cls[p]]; best = p; }
    }
    const p = best, i = (p - 1 + n) % n;
    const m = cutMove(w, i, 2, w[p][0]); m.kind = 'vertex'; m.corner = p; m.cls = I.cls[p];
    return m;
  }
  function capMove(w, l) {
    const n = w.length, o = []; w.forEach(([x], i) => { if (x === l) o.push(i); });
    // a X a Y: cut from the end of one copy to the end of the other, so that A = X a
    const m = cutMove(w, (o[0] + 1) % n, o[1] - o[0], l); m.kind = 'cap'; return m;
  }
  function handleMove1(w, a) {
    const n = w.length, o = []; w.forEach(([x], i) => { if (x === a) o.push(i); });
    const p = o[0], q = o[1], inX = (i) => i > p && i < q;
    let b = null;
    for (let i = p + 1; i < q && !b; i++) { const l = w[i][0]; const j = w.findIndex((x, k) => k !== i && x[0] === l); if (!inX(j)) b = l; }
    // A = X b Y, the edges strictly between the two copies of a, taken the way that contains b once
    const m = cutMove(w, (p + 1) % n, q - p - 1, b); m.kind = 'handle1'; m.a = a; m.b = b; return m;
  }
  function handleMove2(w, a, c) {
    // the word has a c a^-1 consecutive (cyclically) and c^-1 elsewhere: cut from the start of c to the start of c^-1
    const n = w.length;
    let t = -1;
    for (let s = 0; s < n; s++) { const x = w[s], y = w[(s + 1) % n], z = w[(s + 2) % n]; if (x[0] === a && y[0] === c && z[0] === a && z[1] === -x[1]) { t = s; break; } }
    const s1 = (t + 1) % n; let s2 = -1;
    for (let k = 1; k < n; k++) if (w[(s1 + k) % n][0] === c) { s2 = k; break; }
    const m = cutMove(w, s1, s2, a); m.kind = 'handle2'; return m;
  }
  function tradeMove(w) {
    const n = w.length;
    for (let t = 0; t < n; t++) {
      if (isCap(w, t) && isHandle(w, t + 2)) { const m = cutMove(w, (t + 1) % n, 3, w[(t + 2) % n][0]); m.kind = 'trade'; return m; }
      if (isHandle(w, t) && isCap(w, t + 4)) { const m = cutMove(w, (t + 2) % n, 3, w[(t + 1) % n][0]); m.kind = 'trade'; return m; }
    }
    return null;
  }
  // letters already sitting in a block (cross-cap pair adjacent, or inside a handle window)
  function blockLetters(w) {
    const n = w.length, s = new Set();
    for (let t = 0; t < n; t++) { if (isCap(w, t)) s.add(w[t][0]); if (isHandle(w, t)) { s.add(w[t][0]); s.add(w[(t + 1) % n][0]); } }
    return s;
  }
  function reduce(w0) {
    let w = wcopy(w0); const moves = [];
    const push = (m) => { rotAfter(m, bestRot(m.after)); moves.push(m); w = m.after; };
    const cancelAll = () => {
      for (let go = true, k = 0; go && w.length > 2 && k < 20; k++) {
        go = false;
        for (let p = 0; p < w.length; p++) { const q = (p + 1) % w.length; if (w[p][0] === w[q][0] && w[p][1] === -w[q][1]) { push(cancelMove(w, p)); go = true; break; } }
      }
    };
    cancelAll();
    for (let k = 0; k < 60 && w.length > 2 && wordInfo(w).V > 1; k++) { push(vertexMove(w)); cancelAll(); }
    for (let k = 0; k < 80 && w.length > 2; k++) {
      const occ = {}; w.forEach(([l, e], i) => (occ[l] = occ[l] || []).push([i, e]));
      const bl = blockLetters(w), n = w.length;
      const cap = Object.keys(occ).find((l) => { const [[i, e], [j, f]] = occ[l]; return e === f && j - i !== 1 && !(i === 0 && j === n - 1); });
      if (cap) { push(capMove(w, cap)); continue; }
      const han = Object.keys(occ).find((l) => { const [[, e], [, f]] = occ[l]; return e === -f && !bl.has(l); });
      if (han) {
        // a x a^-1 already side by side needs only the second cut
        const [[p], [q]] = occ[han];
        if (q - p === 2) { push(handleMove2(w, han, w[p + 1][0])); continue; }
        if (p === 0 && q === n - 2) { push(handleMove2(w, han, w[n - 1][0])); continue; }
        if (p === 1 && q === n - 1) { push(handleMove2(w, han, w[0][0])); continue; }
        const m1 = handleMove1(w, han); push(m1); push(handleMove2(w, han, m1.g)); continue;
      }
      const kinds = blockParse(wrot(w, bestRot(w))).blocks.map((b) => b[0]);
      if (kinds.includes('c') && kinds.includes('h')) { const m = tradeMove(w); if (m) { push(m); continue; } }
      break;
    }
    return { moves, final: w, start: wcopy(w0) };
  }
  // the word after step k (0 = the input)
  const wordAt = (red, k) => (k <= 0 ? red.start : red.moves[Math.min(k, red.moves.length) - 1].after);

  /* ---- polygon geometry for the drawings ---- */
  // corner k of the regular n-gon (n >= 3) of circumradius r centered at c; edge 0 is the bottom edge
  function polyCorners(n, r = 1, c = [0, 0], spin = 0) {
    if (n === 2) return [[c[0] - r, c[1]], [c[0] + r, c[1]]];
    return Array.from({ length: n }, (_, k) => { const a = -PI / 2 - PI / n + (TAU * k) / n + spin; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]; });
  }
  // the rigid motion of the plane taking segment P->Q to P'->Q' (equal lengths), reflected across P'Q' when flip
  function motion(P, Q, P2, Q2, flip) {
    const a1 = Math.atan2(Q[1] - P[1], Q[0] - P[0]), a2 = Math.atan2(Q2[1] - P2[1], Q2[0] - P2[0]);
    let th = a2 - a1; while (th > PI) th -= TAU; while (th <= -PI) th += TAU;
    const ux = Math.cos(a2), uy = Math.sin(a2);
    return (x, s = 1) => {
      // s in [0, 1]: rotate about P while P slides to P', then (if flip) fold across the edge line
      const s1 = flip ? clamp(s / 0.6, 0, 1) : s, s2 = flip ? clamp((s - 0.6) / 0.4, 0, 1) : 0;
      const t = th * ease(s1), c = Math.cos(t), sn = Math.sin(t), e1 = ease(s1);
      const ox = P[0] + (P2[0] - P[0]) * e1, oy = P[1] + (P2[1] - P[1]) * e1;
      const dx = x[0] - P[0], dy = x[1] - P[1];
      let X = ox + c * dx - sn * dy, Y = oy + sn * dx + c * dy;
      if (s2 > 0) {
        const vx = X - P2[0], vy = Y - P2[1], along = vx * ux + vy * uy, px = vx - along * ux, py = vy - along * uy, k = 1 - 2 * ease(s2);
        X = P2[0] + along * ux + k * px; Y = P2[1] + along * uy + k * py;
      }
      return [X, Y];
    };
  }

  /* ---- 2. subdivision of a genus-g polyhedron ---- */
  // boundary squares of the slab of unit cubes (2g+1) x 3 x 1 with holes at (2i+1, 1); a single cube for g = 0
  function slab(g) {
    const W = g === 0 ? 1 : 2 * g + 1, H = g === 0 ? 1 : 3;
    const full = (i, j, k) => i >= 0 && i < W && j >= 0 && j < H && k === 0 && !(g > 0 && j === 1 && i % 2 === 1);
    const P = [], idx = new Map(), F = [];
    const vid = (x, y, z) => { const key = `${x},${y},${z}`; if (!idx.has(key)) { idx.set(key, P.length); P.push([x - W / 2, y - H / 2, z - 0.5]); } return idx.get(key); };
    // outward normal n, tangents t1 x t2 = n, base corner offset
    const dirs = [
      [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 0, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0], [0, 0, 0]],
      [[0, 1, 0], [0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, -1, 0], [1, 0, 0], [0, 0, 1], [0, 0, 0]],
      [[0, 0, 1], [1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 0, -1], [0, 1, 0], [1, 0, 0], [0, 0, 0]],
    ];
    for (let i = 0; i < W; i++) for (let j = 0; j < H; j++) {
      if (!full(i, j, 0)) continue;
      for (const [n, t1, t2, o] of dirs) {
        if (full(i + n[0], j + n[1], n[2])) continue;
        const b = [i + o[0], j + o[1], o[2]];
        const q = [b, [b[0] + t1[0], b[1] + t1[1], b[2] + t1[2]], [b[0] + t1[0] + t2[0], b[1] + t1[1] + t2[1], b[2] + t1[2] + t2[2]], [b[0] + t2[0], b[1] + t2[1], b[2] + t2[2]]];
        F.push(q.map((p) => vid(...p)));
      }
    }
    return { P, F };
  }
  function edgeList(F) {
    const E = new Map();
    F.forEach((f, fi) => f.forEach((a, k) => { const b = f[(k + 1) % f.length], key = a < b ? a * 1e6 + b : b * 1e6 + a; let e = E.get(key); if (!e) { e = { a: Math.min(a, b), b: Math.max(a, b), f: [], id: E.size }; E.set(key, e); } e.f.push(fi); }));
    return E;
  }
  const add3 = (p, q) => [p[0] + q[0], p[1] + q[1], p[2] + q[2]];
  const mul3 = (p, s) => [p[0] * s, p[1] * s, p[2] * s];
  // one Catmull-Clark step on a closed mesh of polygons (quads here)
  function catmull(mesh) {
    const { P, F } = mesh, nV = P.length, E = edgeList(F), es = [...E.values()];
    const fp = F.map((f) => mul3(f.reduce((s, i) => add3(s, P[i]), [0, 0, 0]), 1 / f.length));
    const ep = es.map((e) => mul3(add3(add3(P[e.a], P[e.b]), e.f.reduce((s, fi) => add3(s, fp[fi]), [0, 0, 0])), 1 / (2 + e.f.length)));
    const Qs = P.map(() => [0, 0, 0]), Rs = P.map(() => [0, 0, 0]), nf = new Array(nV).fill(0), ne = new Array(nV).fill(0);
    F.forEach((f, fi) => f.forEach((i) => { Qs[i] = add3(Qs[i], fp[fi]); nf[i]++; }));
    for (const e of es) { const mid = mul3(add3(P[e.a], P[e.b]), 0.5); for (const i of [e.a, e.b]) { Rs[i] = add3(Rs[i], mid); ne[i]++; } }
    const NP = P.map((p, i) => { const n = ne[i], Q = mul3(Qs[i], 1 / nf[i]), R = mul3(Rs[i], 1 / n); return mul3(add3(add3(Q, mul3(R, 2)), mul3(p, n - 3)), 1 / n); });
    const eBase = nV, fBase = nV + es.length;
    const eid = (a, b) => E.get(a < b ? a * 1e6 + b : b * 1e6 + a).id;
    const NF = [];
    F.forEach((f, fi) => { const m = f.length; for (let k = 0; k < m; k++) { const v = f[k], nx = f[(k + 1) % m], pv = f[(k - 1 + m) % m]; NF.push([v, eBase + eid(v, nx), fBase + fi, eBase + eid(pv, v)]); } });
    return { P: NP.concat(ep, fp), F: NF };
  }
  const subdivided = (g, level) => { let m = slab(g); for (let i = 0; i < level; i++) m = catmull(m); return m; };
  const triangulate = (F) => { const out = []; for (const f of F) for (let k = 1; k + 1 < f.length; k++) out.push([f[0], f[k], f[k + 1]]); return out; };
  function counts(F, nV) { const E = edgeList(F); return { V: nV, E: E.size, F: F.length, chi: nV - E.size + F.length }; }
  // predicted counts after one Catmull-Clark step of a quad mesh
  const ccNext = ({ V, E, F }) => ({ V: V + E + F, E: 2 * E + 4 * F, F: 4 * F });
  // angle defect at every vertex of a triangle mesh
  function defects(P, tris) {
    const ang = new Float64Array(P.length), area = new Float64Array(P.length);
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    for (const t of tris) {
      const A = crs(sub(P[t[1]], P[t[0]]), sub(P[t[2]], P[t[0]])), ar = Math.hypot(...A) / 2;
      for (let k = 0; k < 3; k++) {
        const i = t[k], u = sub(P[t[(k + 1) % 3]], P[i]), v = sub(P[t[(k + 2) % 3]], P[i]);
        ang[i] += Math.atan2(Math.hypot(...crs(u, v)), dot(u, v)); area[i] += ar / 3;
      }
    }
    const def = Array.from(ang, (a) => TAU - a);
    return { def, ang: Array.from(ang), area: Array.from(area), total: def.reduce((s, x) => s + x, 0) };
  }

  /* ---- 3. connected sums ---- */
  const TR = 1, Tr = 0.4, SR = 0.9, KBLEND = 0.0203;
  const fTorus = (c) => (x, y, z) => { const q = Math.hypot(x - c, y) - TR; return q * q + z * z - Tr * Tr; };
  const fSphere = (c) => (x, y, z) => (x - c) ** 2 + y * y + z * z - SR * SR;
  // the pair (0: torus # torus, 1: sphere # torus) at separation d in [0, 1]: centers and the blended function
  function pairSetup(pair, d) {
    const gap = 0.02 + 0.85 * d;                        // distance between the two surfaces along the x axis
    const rA = pair === 1 ? SR : TR + Tr, rB = TR + Tr;  // reach of each solid along x toward the other
    const cA = -(rA + gap / 2), cB = rB + gap / 2;
    const FA = pair === 1 ? fSphere(cA) : fTorus(cA), FB = fTorus(cB);
    const F = (x, y, z) => FA(x, y, z) * FB(x, y, z) - KBLEND;
    const box = [[cA - rA - 0.25, cB + rB + 0.25], [-(TR + Tr) - 0.25, TR + Tr + 0.25], [-Math.max(Tr, pair === 1 ? SR : 0) - 0.25, Math.max(Tr, pair === 1 ? SR : 0) + 0.25]];
    return { F, FA, FB, cA, cB, gap, box };
  }
  // the separation below which the neck has formed (the blend crosses zero at the midpoint between the surfaces)
  function fuseGap(pair) {
    // at the midpoint between surfaces both factors are near s*r + s^2/4 (torus) or s*rho + s^2/4 (sphere); bisect on d
    let lo = 0, hi = 1;
    for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2, S = pairSetup(pair, m), xm = (S.cA + (pair === 1 ? SR : TR + Tr) + S.cB - (TR + Tr)) / 2; if (S.F(xm, 0, 0) < 0) lo = m; else hi = m; }
    return lo;
  }
  /* marching tetrahedra on the Freudenthal subdivision of a grid of cubes. Returns positions, triangles (outward,
     normal toward F > 0), and the combinatorial counts. Grid values are nudged off zero so the mesh is a closed manifold. */
  function polygonize(F, box, h) {
    const [[x0, x1], [y0, y1], [z0, z1]] = box;
    const nx = Math.max(2, Math.ceil((x1 - x0) / h)), ny = Math.max(2, Math.ceil((y1 - y0) / h)), nz = Math.max(2, Math.ceil((z1 - z0) / h));
    const hx = (x1 - x0) / nx, hy = (y1 - y0) / ny, hz = (z1 - z0) / nz;
    const sx = 1, sy = nx + 1, sz = (nx + 1) * (ny + 1), N = sz * (nz + 1);
    const val = new Float64Array(N);
    for (let k = 0; k <= nz; k++) for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      let f = F(x0 + i * hx, y0 + j * hy, z0 + k * hz); if (Math.abs(f) < 1e-12) f = 1e-12; val[i + j * sy + k * sz] = f;
    }
    const pos = [], tri = [], vmap = new Map();
    const node = (n) => { const i = n % sy, j = Math.floor(n / sy) % (ny + 1), k = Math.floor(n / sz); return [x0 + i * hx, y0 + j * hy, z0 + k * hz]; };
    const vert = (a, b) => {
      const key = a < b ? a * N + b : b * N + a; let id = vmap.get(key);
      if (id === undefined) { const fa = val[a], fb = val[b], t = fa / (fa - fb), pa = node(a), pb = node(b); id = pos.length / 3; pos.push(pa[0] + t * (pb[0] - pa[0]), pa[1] + t * (pb[1] - pa[1]), pa[2] + t * (pb[2] - pa[2])); vmap.set(key, id); }
      return id;
    };
    const emit = (a, b, c, inside, outside) => {
      // orient so the normal points from the inside node toward the outside node
      const P = (q) => [pos[3 * q], pos[3 * q + 1], pos[3 * q + 2]], A = P(a), B = P(b), C = P(c), pi = node(inside), po = node(outside);
      const u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], v = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
      const nrm = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const s = nrm[0] * (po[0] - pi[0]) + nrm[1] * (po[1] - pi[1]) + nrm[2] * (po[2] - pi[2]);
      if (s >= 0) tri.push(a, b, c); else tri.push(a, c, b);
    };
    const perms = [[sx, sy, sz], [sx, sz, sy], [sy, sx, sz], [sy, sz, sx], [sz, sx, sy], [sz, sy, sx]];
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const c0 = i + j * sy + k * sz;
      let neg = 0; for (const o of [0, sx, sy, sx + sy, sz, sx + sz, sy + sz, sx + sy + sz]) if (val[c0 + o] < 0) neg++;
      if (neg === 0 || neg === 8) continue;
      for (const [p1, p2, p3] of perms) {
        const t = [c0, c0 + p1, c0 + p1 + p2, c0 + p1 + p2 + p3];
        const ins = t.filter((n) => val[n] < 0), out = t.filter((n) => val[n] >= 0);
        if (ins.length === 0 || ins.length === 4) continue;
        if (ins.length === 1 || ins.length === 3) {
          const lone = ins.length === 1 ? ins[0] : out[0], rest = ins.length === 1 ? out : ins;
          const a = vert(lone, rest[0]), b = vert(lone, rest[1]), c = vert(lone, rest[2]);
          if (ins.length === 1) emit(a, b, c, lone, rest[0]); else emit(a, b, c, rest[0], lone);
        } else {
          const [p, q] = ins, [r, s] = out, a = vert(p, r), b = vert(p, s), c = vert(q, s), d2 = vert(q, r);
          emit(a, b, c, p, r); emit(a, c, d2, p, r);
        }
      }
    }
    return { pos, tri, nV: pos.length / 3, grid: [nx, ny, nz] };
  }
  // V, E, F, chi and connected components of a triangle mesh (index list)
  function meshTopology(nV, tri) {
    const E = new Set(), par = new Int32Array(nV).map((_, i) => i);
    const find = (i) => { while (par[i] !== i) { par[i] = par[par[i]]; i = par[i]; } return i; };
    for (let t = 0; t < tri.length; t += 3) for (let k = 0; k < 3; k++) {
      const a = tri[t + k], b = tri[t + ((k + 1) % 3)]; E.add(a < b ? a * nV + b : b * nV + a);
      const ra = find(a), rb = find(b); if (ra !== rb) par[ra] = rb;
    }
    const used = new Set(); for (let t = 0; t < tri.length; t++) used.add(find(tri[t]));
    const F = tri.length / 3, Ec = E.size;
    // chi per component
    const comp = new Map(); for (const r of used) comp.set(r, { V: 0, E: 0, F: 0 });
    for (let v = 0; v < nV; v++) { const c = comp.get(find(v)); if (c) c.V++; }
    for (const key of E) { const a = Math.floor(key / nV); comp.get(find(a)).E++; }
    for (let t = 0; t < tri.length; t += 3) comp.get(find(tri[t])).F++;
    const comps = [...comp.values()].map((c) => ({ ...c, chi: c.V - c.E + c.F })).sort((p, q) => q.V - p.V);
    return { V: nV, E: Ec, F, chi: nV - Ec + F, components: used.size, comps };
  }
  /* the classical bottle immersion of the Klein bottle, u in [0, pi], v in [0, 2 pi]; (0, v) ~ (pi, pi - v).
     z changes sign with sin v, so z = 0 is its plane of symmetry and v in [0, pi] is one Moebius band. */
  function klein(u, v) {
    const cu = Math.cos(u), su = Math.sin(u), cv = Math.cos(v), sv = Math.sin(v);
    const x = (-2 / 15) * cu * (3 * cv - 30 * su + 90 * cu ** 4 * su - 60 * cu ** 6 * su + 5 * cu * cv * su);
    const y = (-1 / 15) * su * (3 * cv - 3 * cu ** 2 * cv - 48 * cu ** 4 * cv + 48 * cu ** 6 * cv - 60 * su + 5 * cu * cv * su - 5 * cu ** 3 * cv * su - 80 * cu ** 5 * cv * su + 80 * cu ** 7 * cv * su);
    const z = (2 / 15) * (3 + 5 * cu * su) * sv;
    return [x, y, z];
  }
  const KS = 0.62, KX = 0.153, KY = 2.103;   // scale and center of the bottle's bounding box
  const kleinScene = (u, v, dz = 0) => { const p = klein(u, v); return [KS * (p[0] - KX), KS * (p[1] - KY), KS * p[2] + dz]; };
  // Euler characteristic of the nu x nv quad grid on the Klein bottle domain with its identifications, or on the half v in [0, pi]
  function kleinGridChi(nu, nv, half) {
    const J = half ? nv / 2 : nv;
    const key = (i, j) => { if (i === nu) { i = 0; j = nv / 2 - j; } if (!half) j = ((j % nv) + nv) % nv; return i * 100000 + j; };
    const Vs = new Set(), Es = new Set(); let F = 0;
    const ed = (a, b) => Es.add(a < b ? a * 1e7 + b : b * 1e7 + a);
    for (let i = 0; i < nu; i++) for (let j = 0; j < J; j++) {
      const q = [key(i, j), key(i + 1, j), key(i + 1, j + 1), key(i, j + 1)];
      q.forEach((x) => Vs.add(x)); for (let k = 0; k < 4; k++) ed(q[k], q[(k + 1) % 4]); F++;
    }
    return { V: Vs.size, E: Es.size, F, chi: Vs.size - Es.size + F };
  }

  const M = { winv, wrot, wTeX, wStr, wEq, parseWord, wordInfo, surfKey, surfName, normalForm, blockParse, bestRot, isNormal,
    cutMove, cancelMove, vertexMove, capMove, handleMove1, handleMove2, tradeMove, reduce, wordAt, polyCorners, motion,
    slab, edgeList, catmull, subdivided, triangulate, counts, ccNext, defects,
    TR, Tr, SR, KBLEND, fTorus, fSphere, pairSetup, fuseGap, polygonize, meshTopology, klein, kleinScene, kleinGridChi };
  (window.LabModels = window.LabModels || {}).surfaces = M;

  /* ================= shared 2D drawing of polygon words ================= */
  const CLS = [['ink', false], ['c4', false], ['c3', false], ['c1', false], ['ink', true], ['c4', true], ['c3', true], ['c1', true]];
  const cent = (pts) => { let x = 0, y = 0; for (const p of pts) { x += p[0]; y += p[1]; } return [x / pts.length, y / pts.length]; };
  // points along edge k of a polygon (straight; a 2-gon is drawn as a lens of two arcs)
  function edgePts(C, k, bulge = 0.5, force = false) {
    const n = C.length, a = C[k], b = C[(k + 1) % n];
    if ((n > 2 && !force) || !(bulge > 0)) return [a, b];
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], h = bulge * Math.hypot(dx, dy) / 2;
    // bulge to the right of the travel direction, so the two edges of a 2-gon bow apart
    const nx = dy / Math.hypot(dx, dy), ny = -dx / Math.hypot(dx, dy);
    return L.sample(0, 1, 24, (t) => { const s = 4 * t * (1 - t); return [a[0] + dx * t + nx * h * s, a[1] + dy * t + ny * h * s]; });
  }
  /* draw a polygon word. o: {fill, fo, layer, hlEdges: Map(index -> color token), wEdge, labels: bool, corners: classes or null,
     lab: (k) -> TeX label override, size: label offset scale} */
  function drawWord(f, C, w, o = {}) {
    const n = C.length, ctr = cent(C), layer = o.layer ?? 'main', sz = o.size ?? 1;
    const ep = (k) => edgePts(C, k, o.bulgeK?.has(k) ? o.bulgeK.get(k) : o.bulge, !!o.bulgeK?.has(k));
    const outline = []; for (let k = 0; k < n; k++) { const e = ep(k); outline.push(...e.slice(0, -1)); }
    if (o.fill) f.poly(outline, { c: o.fill, fill: o.fill, fo: o.fo ?? 0.12, w: 0, layer: o.under ? 'under' : layer });
    for (let k = 0; k < n; k++) {
      if (o.skipLabel?.has(k) && o.skipEdge) continue;
      const E = ep(k), col = o.hlEdges?.get(k) ?? 'ink', wd = o.hlEdges?.has(k) ? (o.wHl ?? 3.4) : (o.wEdge ?? 2);
      f.line(E, { c: col, w: wd, layer, dash: o.dashEdges?.has(k) ? '6 4' : undefined });
      const mi = Math.floor(E.length / 2), m = E.length > 2 ? E[mi] : [(E[0][0] + E[1][0]) / 2, (E[0][1] + E[1][1]) / 2];
      const d0 = E.length > 2 ? [E[mi + 1][0] - E[mi - 1][0], E[mi + 1][1] - E[mi - 1][1]] : [E[1][0] - E[0][0], E[1][1] - E[0][1]];
      const dl = Math.hypot(d0[0], d0[1]) || 1, ux = d0[0] / dl, uy = d0[1] / dl, s = w[k][1] > 0 ? 1 : -1, ah = 0.1 * sz;
      f.arrow([m[0] - s * ux * ah, m[1] - s * uy * ah], [m[0] + s * ux * ah, m[1] + s * uy * ah], { c: col, w: wd + 0.6, layer });
      if (o.labels !== false && !o.skipLabel?.has(k)) {
        let nx = uy, ny = -ux; if ((m[0] - ctr[0]) * nx + (m[1] - ctr[1]) * ny < 0) { nx = -nx; ny = -ny; }
        const lb = o.lab ? o.lab(k) : w[k][0];
        f.text(m[0] + nx * 0.2 * sz, m[1] + ny * 0.2 * sz, tx`\(${lb}\)`, { anchor: 'middle', dy: 5, c: col === 'ink' ? 'ink' : col, layer: 'over' === layer ? 'over' : 'main' });
      }
    }
    if (o.corners) C.forEach((p, k) => { const [c, h] = CLS[o.corners[k] % CLS.length]; f.dot(p[0], p[1], { c, r: 4.6, hollow: h, layer: layer === 'over' ? 'over' : 'main' }); });
  }

  /* ================= 1. polygon words: the normal form by cut and paste ================= */
  const PRESETS = ["aba'b'cc", "abca'b'c'", "abab'", "abcda'b'c'd'", 'abcabc', "abcda'bc'd"];
  const KIND = {
    input: [tx`The polygon as given. Corners of the same color are glued to one point; there are \(V\) colors.`, tx`入力どおりの多角形です。同じ色の角は 1 点に貼り合わされ、色は \(V\) 種類あります。`],
    cancel: [tx`Fold. Two neighboring edges \(x\,x^{-1}\) are zipped together like a fold of paper. Two edges and one corner class disappear, so \(\chi\) is unchanged.`, tx`折りたたみです。隣り合う辺 \(x\,x^{-1}\) を紙を折るように閉じ合わせます。辺が 2 本、角の類が 1 つ消えるので、\(\chi\) は変わりません。`],
    vertex: [tx`Reduce the corners. Cut off the triangle at a corner of a rare class and glue it back along the other copy of its edge. That corner disappears and a corner of a different class takes its place.`, tx`角を減らします。少数派の類の角にある三角形を切り取り、その辺のもう一方の写しに沿って貼り直します。その角が消え、別の類の角が代わりに現れます。`],
    cap: [tx`Gather a cross-cap. The two copies of the glued letter point the same way, so the piece must be turned over to glue it back. The cut becomes a new edge that appears twice in a row: a cross-cap \(x\,x\).`, tx`クロスキャップを集めます。貼り合わせる文字の二つの写しが同じ向きなので、切った部分を裏返さないと貼り直せません。切り口は新しい辺になり、2 回続けて現れます。これがクロスキャップ \(x\,x\) です。`],
    handle1: [tx`Gather a handle, first cut. The letters \(a\) and \(b\) are interleaved as \(a\cdots b\cdots a^{-1}\cdots b^{-1}\); cutting between the two copies of \(a\) and gluing along \(b\) brings \(a\), the cut and \(a^{-1}\) side by side.`, tx`ハンドルを集める最初の切断です。文字 \(a\) と \(b\) は \(a\cdots b\cdots a^{-1}\cdots b^{-1}\) と交互に並んでいます。\(a\) の二つの写しのあいだを切り、\(b\) に沿って貼ると、\(a\)、切り口、\(a^{-1}\) が並びます。`],
    handle2: [tx`Gather a handle, second cut. Cutting from the new edge to its inverse and gluing along \(a\) leaves the four letters as a commutator \(x\,y\,x^{-1}y^{-1}\): one handle.`, tx`ハンドルを集める 2 回目の切断です。新しい辺からその逆までを切り、\(a\) に沿って貼ると、4 文字が交換子 \(x\,y\,x^{-1}y^{-1}\) の形、つまりハンドル 1 個になります。`],
    trade: [tx`Trade a handle for cross-caps. Next to a cross-cap, one cut and paste turns the handle letters into same-direction pairs, and cross-cap moves then gather them: \(T^2\#\mathbb{RP}^2\cong\mathbb{RP}^2\#\mathbb{RP}^2\#\mathbb{RP}^2\).`, tx`ハンドルをクロスキャップに交換します。クロスキャップの隣では、1 回の切り貼りでハンドルの文字が同じ向きの組に変わり、あとはクロスキャップの手順で集まります。\(T^2\#\mathbb{RP}^2\cong\mathbb{RP}^2\#\mathbb{RP}^2\#\mathbb{RP}^2\) です。`],
  };
  const KNAME = { cancel: ['fold', '折りたたみ'], vertex: ['fewer corners', '角を減らす'], cap: ['cross-cap', 'クロスキャップ'], handle1: ['handle, cut 1', 'ハンドル 1'], handle2: ['handle, cut 2', 'ハンドル 2'], trade: ['trade', '交換'] };

  // the drawing of one move: corner positions, pieces, the rigid motion of piece A
  function movePlan(m) {
    const w = m.before, n = w.length, C = polyCorners(n, 1);
    if (m.kind === 'cancel') return { C, n };
    const idxA = Array.from({ length: m.len + 1 }, (_, t) => (m.i + t) % n);
    const idxB = Array.from({ length: n - m.len + 1 }, (_, t) => (m.i + m.len + t) % n);
    const A = idxA.map((k) => C[k]), B = idxB.map((k) => C[k]);
    // arrow start and end of the two copies of g
    const se = (k) => (w[k][1] > 0 ? [C[k], C[(k + 1) % n]] : [C[(k + 1) % n], C[k]]);
    const [PA, QA] = se(m.gA), [PB, QB] = se(m.gB);
    const mo = motion(PA, QA, PB, QB, m.flip);
    return { C, n, idxA, idxB, A, B, mo };
  }
  D['sf-word'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const wi = clamp(Math.round(v.w), 0, PRESETS.length - 1);
      if (st.custom && st.custom.base !== wi) st.custom = null;
      const word = st.custom ? st.custom.word : parseWord(PRESETS[wi]).word;
      const red = reduce(word), N = red.moves.length, k = clamp(Math.round(v.k), 0, 30), kk = Math.min(k, N);
      const I0 = wordInfo(word), name = surfName(I0.chi, I0.orientable);
      ctx.host.replaceChildren();

      // the word box
      const box = L.h('div', '', ctx.host); box.style.cssText = 'display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;margin:0 0 .6rem';
      const lab = L.h('label', '', box, T('Your own word:', '自分の語：')); lab.style.cssText = 'font-size:.92em';
      const inp = L.h('input', '', box); inp.type = 'text'; inp.spellcheck = false; inp.autocomplete = 'off';
      inp.value = st.custom ? st.custom.text : PRESETS[wi]; inp.setAttribute('aria-label', T('Edge word, for example abab\' or aba\'b\'cc', '辺の語（例：abab\' や aba\'b\'cc）'));
      inp.style.cssText = 'font:inherit;font-family:ui-monospace,Menlo,monospace;padding:.25rem .5rem;min-width:11rem;flex:1 1 11rem;max-width:20rem;border:1px solid currentColor;border-radius:6px;background:transparent;color:inherit';
      const btn = L.h('button', '', box, T('Reduce', '簡約する')); btn.type = 'button'; btn.style.cssText = 'font:inherit;padding:.25rem .8rem;border-radius:6px;border:1px solid currentColor;background:transparent;color:inherit;cursor:pointer';
      const hint = L.h('span', '', box); hint.style.cssText = 'font-size:.85em;opacity:.75;flex-basis:100%';
      L.setText(hint, st.err || T(tx`Type letters; mark an inverse with ' (so \(a^{-1}\) is a'). Every letter must appear exactly twice.`, tx`文字を並べ、逆向きには ' をつけます（\(a^{-1}\) は a'）。どの文字もちょうど 2 回使ってください。`));
      if (st.err) { hint.style.opacity = '1'; hint.style.fontWeight = '600'; }
      const apply = () => {
        const r = parseWord(inp.value);
        if (r.error) {
          st.err = r.error === 'count' ? T(`The letter ${r.ch} appears ${r.n} time${r.n === 1 ? '' : 's'}; every letter must appear exactly twice.`, `文字 ${r.ch} が ${r.n} 回現れています。どの文字もちょうど 2 回にしてください。`)
            : r.error === 'long' ? T('At most 8 letters (16 edges), please.', '文字は 8 種類（辺 16 本）までにしてください。')
              : r.error === 'empty' ? T('The word is empty.', '語が空です。') : T(`The character “${r.ch}” is not a letter.`, `「${r.ch}」は文字ではありません。`);
          st.custom = null; ctx.redraw(); return;
        }
        st.err = null; st.custom = { word: r.word, text: inp.value.trim(), base: wi }; ctx.set('k', 1);
      };
      btn.addEventListener('click', apply); inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); apply(); } });

      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1), g1 = L.h('div', '', c1), ah = L.h('div', '', c1);
      const cap2 = L.h('p', 'lab-cap', c2), g2 = L.h('div', '', c2);
      const lad = L.h('ol', '', ctx.host), leg = L.h('div', '', ctx.host);
      lad.style.cssText = 'display:flex;flex-wrap:wrap;gap:.3rem .45rem;list-style:none;padding:0;margin:.7rem 0 .2rem';

      // the ladder of words
      for (let s = 0; s <= N; s++) {
        const li = L.h('li', '', lad), b = L.h('button', '', li); b.type = 'button';
        const ws = s === 0 ? red.start : red.moves[s - 1].after;
        L.setText(b, `${s === 0 ? T('start', '開始') : `${s}. ${T(...KNAME[red.moves[s - 1].kind])}`}  \\(${wTeX(ws)}\\)`);
        b.style.cssText = `font:inherit;font-size:.86em;padding:.2rem .5rem;border-radius:6px;cursor:pointer;color:inherit;border:1px solid ${s === kk ? 'currentColor' : 'transparent'};background:${s === kk ? 'color-mix(in srgb, currentColor 9%, transparent)' : 'transparent'};font-weight:${s === kk ? 600 : 400}`;
        b.setAttribute('aria-pressed', String(s === kk));
        b.addEventListener('click', () => ctx.set('k', s));
      }

      // right: the result of this step, or the normal form at step 0
      const m = kk > 0 ? red.moves[kk - 1] : null;
      const wR = m ? m.after : red.final, nR = wR.length, CR = polyCorners(nR, 1), IR = wordInfo(wR);
      {
        const f = L.fig(g2, { x: [-1.55, 1.55], y: [-1.5, 1.5], equal: true, axes: false, grid: false, maxH: 400 });
        const hl = new Map();
        if (m && m.newIdx) for (const t of m.newIdx) hl.set(t, 'hl');
        if (m && m.ins && m.kind !== 'cancel') {
          // the region that came from piece A, closed by the seam where the old edges were glued
          const [s0, ln] = m.ins, pts = Array.from({ length: ln + 1 }, (_, t) => CR[(s0 + t) % nR]);
          drawWord(f, CR, wR, { fill: 'c1', fo: 0.1, hlEdges: hl, corners: IR.cls, under: true });
          f.poly(pts, { c: 'c3', fill: 'c3', fo: 0.2, w: 0, layer: 'under' });
          f.seg(pts[0], pts[ln], { c: 'c2', w: 2, dash: '6 4' });
        } else drawWord(f, CR, wR, { fill: 'c1', fo: 0.1, hlEdges: hl, corners: IR.cls, under: true });
        L.setText(cap2, m ? T(tx`After step ${kk}: \(${wTeX(wR)}\). The teal part is the piece that was moved and the dashed orange line is the seam where it was glued; the gold edges are the cut, which now carries the old name. \(V=${IR.V}\).`, tx`手順 ${kk} のあと：\(${wTeX(wR)}\)。青緑の部分が動かした部分で、オレンジの破線が貼り合わせた継ぎ目です。金色の辺は切り口で、古い名前を受け継いでいます。\(V=${IR.V}\) です。`)
          : T(tx`The normal form this word reduces to: \(${wTeX(red.final)}\), with \(V=${IR.V}\) corner class${IR.V === 1 ? '' : 'es'}.`, tx`この語がたどり着く標準形 \(${wTeX(red.final)}\) です。角の類は \(V=${IR.V}\) 個です。`));
        if (m && m.kind === 'cancel') L.setText(cap2, T(tx`After step ${kk}: \(${wTeX(wR)}\), two edges shorter. \(V=${IR.V}\).`, tx`手順 ${kk} のあと：\(${wTeX(wR)}\)。辺が 2 本減りました。\(V=${IR.V}\) です。`));
      }

      // left: the move itself
      const wL = m ? m.before : red.start, IL = wordInfo(wL);
      if (!m) {
        const CL = polyCorners(wL.length, 1);
        const f = L.fig(g1, { x: [-1.55, 1.55], y: [-1.5, 1.5], equal: true, axes: false, grid: false, maxH: 400 });
        drawWord(f, CL, wL, { fill: 'c1', fo: 0.12, corners: IL.cls, under: true });
        L.setText(cap1, T(tx`The input \(${wTeX(wL)}\): \(E=${IL.E}\) edge pairs, \(V=${IL.V}\) corner class${IL.V === 1 ? '' : 'es'} (one color each), \(F=1\). ${N ? 'Step through the moves below or press the numbers.' : 'It is already in normal form.'}`, tx`入力 \(${wTeX(wL)}\) です。辺の組は \(E=${IL.E}\)、角の類は \(V=${IL.V}\)（類ごとに 1 色）、\(F=1\) です。${N ? '下の番号を押すか手順を進めてください。' : 'すでに標準形です。'}`));
      } else if (m.kind === 'cancel') {
        const n = wL.length, C = polyCorners(n, 1), p = m.p, q = (p + 1) % n, r2 = (p + 2) % n;
        const f = L.fig(g1, { x: [-1.55, 1.55], y: [-1.5, 1.5], equal: true, axes: false, grid: false, maxH: 400 });
        const hl = new Map([[p, 'c2'], [q, 'c2']]);
        // target: the after polygon (drawn on the right), with the folded pair as a whisker pointing inward
        const nA = n - 2, CA = polyCorners(nA, 1), rot = m.rot || 0, tgtIdx = (c) => ((((c - r2 + n) % n) % nA) - rot + nA) % nA;
        const tgt = C.map((_, c) => (c === q ? null : CA[c === p ? tgtIdx(r2) : tgtIdx(c)]));
        const base = tgt[p]; tgt[q] = [base[0] * 0.45, base[1] * 0.45];
        const bulgeK = new Map(); const skip = new Set([q]);
        const frame = (tau) => {
          f.clear('over');
          const e = ease(tau), C2 = C.map((c, k) => [lerp(c[0], tgt[k][0], e), lerp(c[1], tgt[k][1], e)]);
          if (nA === 2) for (let k = 0; k < n; k++) if (k !== p && k !== q) bulgeK.set(k, 0.55 * e);
          drawWord(f, C2, wL, { fill: 'c1', fo: 0.12, hlEdges: hl, corners: IL.cls, layer: 'over', bulgeK, skipLabel: tau > 0.85 ? skip : null });
        };
        st.anim = L.animator(ah, (dt, t, lb) => { const tau = clamp(t / 1.8, 0, 1); frame(tau); lb.textContent = T(tau < 1 ? 'folding' : 'folded', tau < 1 ? '折りたたみ中' : '折りたたみ完了'); return tau < 1; }, { autoplay: false, once: true, initialT: 999, playLabel: T('Fold', '折りたたむ') });
        L.setText(cap1, T(tx`Step ${kk} of ${N}: the edges \(${m.letter}\) and \(${m.letter}^{-1}\) (orange) meet at a corner that is glued to nothing else. Folding one onto the other closes the polygon up without them.`, tx`手順 ${kk}/${N}：辺 \(${m.letter}\) と \(${m.letter}^{-1}\)（オレンジ）は、ほかのどこにも貼られない角で出会います。一方を他方に重ねて折ると、その 2 本なしで多角形が閉じます。`));
      } else {
        const P = movePlan(m), n = P.n, g = m.g;
        const finalA = P.A.map((x) => P.mo(x, 1));
        const all = P.C.concat(finalA); let bx = [Infinity, -Infinity], by = [Infinity, -Infinity];
        for (const p of all) { bx = [Math.min(bx[0], p[0]), Math.max(bx[1], p[0])]; by = [Math.min(by[0], p[1]), Math.max(by[1], p[1])]; }
        const pad = 0.42, f = L.fig(g1, { x: [bx[0] - pad, bx[1] + pad], y: [by[0] - pad, by[1] + pad], equal: true, axes: false, grid: false, maxH: 420 });
        // piece B stays put
        const wB = P.idxB.slice(0, -1).map((k2) => wL[k2]).concat([[tx`\tilde ${g}`, 1]]);
        const hB = new Map(); P.idxB.slice(0, -1).forEach((k2, t) => { if (k2 === m.gB) hB.set(t, 'c2'); }); hB.set(P.idxB.length - 1, 'hl');
        const clsB = P.idxB.map((k2) => IL.cls[k2]);
        drawWord(f, P.B, wB, { fill: 'c1', fo: 0.12, hlEdges: hB, corners: clsB, under: true, size: 0.9 });
        // piece A moves
        const wA = P.idxA.slice(0, -1).map((k2) => wL[k2]).concat([[tx`\tilde ${g}`, -1]]);
        const hA = new Map(); P.idxA.slice(0, -1).forEach((k2, t) => { if (k2 === m.gA) hA.set(t, 'c2'); }); hA.set(P.idxA.length - 1, 'hl');
        const clsA = P.idxA.map((k2) => IL.cls[k2]);
        f.poly(P.A, { c: 'c3', w: 1.2, dash: '3 3', op: 0.6, layer: 'under' });
        const frame = (tau) => { f.clear('over'); drawWord(f, P.A.map((x) => P.mo(x, tau)), wA, { fill: 'c3', fo: 0.22, hlEdges: hA, corners: clsA, layer: 'over', size: 0.9 }); };
        st.anim = L.animator(ah, (dt, t, lb) => { const tau = clamp(t / 2.4, 0, 1); frame(tau); lb.textContent = T(tau < 1 ? (m.flip && tau > 0.6 ? 'turning the piece over' : 'moving the piece') : 'glued', tau < 1 ? (m.flip && tau > 0.6 ? '裏返し中' : '移動中') : '貼り合わせ完了'); return tau < 1; }, { autoplay: false, once: true, initialT: 999, playLabel: T('Cut and paste', '切って貼る') });
        L.setText(cap1, T(tx`Step ${kk} of ${N}: cut along the gold line \(\tilde ${g}\), move the teal piece (its old place is dashed) and glue it along the two orange edges \(${g}\), so that their arrows agree.${m.flip ? ' The two copies point the same way around their pieces, so the piece has to be turned over: a sign of a non-orientable surface.' : ''}`,
          tx`手順 ${kk}/${N}：金色の線 \(\tilde ${g}\) に沿って切り、青緑の部分を動かして（元の位置は破線）、2 本のオレンジの辺 \(${g}\) を矢印がそろうように貼り合わせます。${m.flip ? '二つの写しはそれぞれの部分を同じ向きに回るので、部分を裏返す必要があります。向き付け不可能な曲面のしるしです。' : ''}`));
      }

      L.legend(leg, [{ c: 'c1', kind: 'fill', label: T('the polygon (piece that stays)', '多角形（動かない部分）') }, { c: 'c3', kind: 'fill', label: T('the piece that is cut off and moved', '切り取って動かす部分') }, { c: 'c2', label: T('the pair of edges being glued', '貼り合わせる辺の組') }, { c: 'hl', label: T('the cut, which becomes a new edge', '切り口（新しい辺になる）') }, { c: 'ink', kind: 'dot', label: T('corners: one color per class', '角：類ごとに 1 色') }]);
      const items = [
        { k: T('step', '手順'), v: `${kk} / ${N}` },
        { k: T('word', '語'), v: m ? tx`\(${wTeX(m.before)}\ \to\ ${wTeX(m.after)}\)` : tx`\(${wTeX(wL)}\)` },
        { k: tx`\(\chi=V-E+F\)`, v: tx`\(${IL.V}-${IL.E}+1=${IL.chi}\)`, tone: 'key' },
        { k: T('orientable', '向き付け可能'), v: I0.orientable ? T('yes', 'はい') : T('no', 'いいえ'), tone: I0.orientable ? 'good' : 'warn' },
        { k: T('normal form', '標準形'), v: tx`\(${wTeX(red.final)}\)` },
        { k: T('surface', '曲面'), v: T(...name), tone: 'good' },
      ];
      ctx.readout(items, T(...KIND[m ? m.kind : 'input']));
    },
  };

  /* ================= 2. V - E + F under subdivision (3D) ================= */
  const meshCache = new Map();
  function meshData(g, level) {
    const key = `${g}:${level}`; if (meshCache.has(key)) return meshCache.get(key);
    const m = subdivided(g, level), tris = triangulate(m.F), d = defects(m.P, tris);
    const out = { P: m.P, Fq: m.F, tris, def: d, q: counts(m.F, m.P.length), t: counts(tris, m.P.length) };
    meshCache.set(key, out); return out;
  }
  const levelCounts = (g, tri) => { let c = counts(slab(g).F, slab(g).P.length); const out = []; for (let l = 0; l <= 3; l++) { out.push(tri ? { V: c.V, E: c.E + c.F, F: 2 * c.F, chi: c.chi } : c); c = { ...ccNext(c), chi: c.chi }; } return out; };
  const camFor = (g) => { const D2 = g === 0 ? 3.4 : 2.3 + 0.95 * (2 * g + 1); return [0.42 * D2, -D2, 0.78 * D2]; };
  // the vertex of the mesh nearest to q, and the edges and angle data around it
  function nearestVertex(P, q) { let b = 0, bd = Infinity; for (let i = 0; i < P.length; i++) { const d = (P[i][0] - q[0]) ** 2 + (P[i][1] - q[1]) ** 2 + (P[i][2] - q[2]) ** 2; if (d < bd) { bd = d; b = i; } } return b; }
  function star(faces, i) { const nb = new Set(); for (const f of faces) { const k = f.indexOf(i); if (k < 0) continue; nb.add(f[(k + 1) % f.length]); nb.add(f[(k - 1 + f.length) % f.length]); } return [...nb]; }
  function defaultProbe(g, P) { const W = g === 0 ? 1 : 2 * g + 1; return nearestVertex(P, g === 0 ? [0.5, -0.5, 0.5] : [1 - W / 2, -0.5, 0.5]); }

  D['sf-euler-mesh'] = {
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
      const g = clamp(Math.round(v.g), 0, 3), lev = clamp(Math.round(v.s), 0, 3), tri = Math.round(v.tri) === 1, curv = Math.round(v.col) === 1;
      const md = meshData(g, lev), faces = tri ? md.tris : md.Fq, cnt = tri ? md.t : md.q;
      if (st.probeG !== g || st.probe == null || st.probe >= md.P.length) { st.probe = defaultProbe(g, meshData(g, 0).P); st.probeG = g; }
      const pi = st.probe, nbP = star(faces, pi), ang = md.def.ang[pi], dfc = md.def.def[pi];
      st.cur = { g, lev, tri, curv, md, faces };

      L.setText(st.cap1, T(tx`A closed surface of genus \(g=${g}\) built from squares${tri ? ', each cut into two triangles' : ''}, after ${lev} round${lev === 1 ? '' : 's'} of subdivision. ${curv ? 'Color shows the angle defect per unit area at each corner: warm where the corner closes up like a cone, cool where it is a saddle.' : ''} Drag the gold point to any corner to read its angle sum.`,
        tx`正方形${tri ? 'を三角形 2 枚ずつに分けたもの' : ''}で作った種数 \(g=${g}\) の閉曲面を、${lev} 回細分したものです。${curv ? '色は各角での単位面積あたりの角度不足を表し、円錐のように閉じる角は暖色、鞍点のような角は寒色です。' : ''}金色の点を好きな角までドラッグすると、その角の角度の和が読めます。`));
      L.setText(st.cap2, T(tx`The counts at every level, on a logarithmic scale. One round of subdivision gives \(V'=V+E+F\), \(E'=2E+4F\), \(F'=4F\) on squares, so \(V'-E'+F'=V-E+F\): the numbers grow about fourfold, their alternating sum never moves.`,
        tx`各段階での個数を対数目盛りで描いています。正方形の細分を 1 回行うと \(V'=V+E+F\)、\(E'=2E+4F\)、\(F'=4F\) となるので \(V'-E'+F'=V-E+F\) です。個数は約 4 倍ずつ増えますが、交代和は動きません。`));

      // counts panel
      st.g2.replaceChildren();
      const LC = levelCounts(g, tri), ymax = Math.log10(Math.max(...LC.map((c) => c.E))) + 0.35;
      const f = L.fig(st.g2, { x: [-0.35, 3.45], y: [0.35, ymax], aspect: 0.86, maxH: 430, xlabel: T('subdivision level', '細分の段階'), ylabel: T('count (log scale)', '個数（対数目盛り）'),
        ticksX: [[0, '0'], [1, '1'], [2, '2'], [3, '3']], ticksY: [[1, '10'], [2, '100'], [3, '1000'], [4, '10⁴']].filter((t) => t[0] < ymax) });
      f.vline(lev, { c: 'hl', w: 6, op: 0.25, layer: 'under' });
      for (const [key, c] of [['V', 'c1'], ['E', 'c2'], ['F', 'c3']]) {
        f.line(LC.map((q, l) => [l, Math.log10(q[key])]), { c, w: 2.4 });
        LC.forEach((q, l) => f.dot(l, Math.log10(q[key]), { c, r: l === lev ? 6 : 4 }));
      }
      { const ys = [['E', 'c2'], ['F', 'c3'], ['V', 'c1']].map(([k2, c]) => [k2, c, Math.log10(LC[3][k2])]); const gap = 0.07 * (ymax - 0.35);
        for (let i = 1; i < 3; i++) if (ys[i - 1][2] - ys[i][2] < gap) ys[i][2] = ys[i - 1][2] - gap;
        for (const [k2, c, y] of ys) f.text(3, y, tx`\(${k2}\)`, { anchor: 'start', dx: 10, dy: 5, c }); }
      LC.forEach((q, l) => f.text(l, 0.62, tx`\(\chi=${q.chi}\)`, { anchor: 'middle', dy: 5, c: l === lev ? 'ink' : 'muted' }));

      L.legend(st.leg, [{ c: 'c1', label: T(tx`vertices \(V\)`, tx`頂点 \(V\)`) }, { c: 'c2', label: T(tx`edges \(E\)`, tx`辺 \(E\)`) }, { c: 'c3', label: T(tx`faces \(F\)`, tx`面 \(F\)`) }, ...(curv ? [{ c: 'pos', kind: 'fill', label: T('positive angle defect', '正の角度不足') }, { c: 'neg', kind: 'fill', label: T('negative angle defect', '負の角度不足') }] : []), { c: 'hl', kind: 'dot', label: T('the probe corner and its edges', '調べる角とその辺') }]);
      const deg = (x) => (x * 180) / PI;
      ctx.readout([
        { k: tx`\(V,\ E,\ F\)`, v: tx`\(${cnt.V},\ ${cnt.E},\ ${cnt.F}\)` },
        { k: tx`\(V-E+F\)`, v: tx`\(${cnt.chi}\)`, tone: 'key' },
        { k: tx`\(g=1-\chi/2\)`, v: tx`\(${1 - cnt.chi / 2}\)` },
        { k: T(tx`\(\sum\) angle defects \(/\,2\pi\)`, tx`角度不足の和 \(/\,2\pi\)`), v: tx`\(${(md.def.total / TAU).toFixed(6).replace('-0.000000', '0.000000')}\)`, tone: 'good' },
        { k: T('probe: edges at the corner', '調べる角に集まる辺'), v: tx`\(${nbP.length}\)` },
        { k: T(tx`probe: angle sum, defect`, tx`調べる角：角度の和、不足`), v: tx`\(${deg(ang).toFixed(1)}^\circ,\ ${deg(dfc).toFixed(1)}^\circ\)`, tone: dfc >= 0 ? 'good' : 'warn' },
      ], T(tx`Each subdivision keeps \(V-E+F=${cnt.chi}=2-2g\), and so does cutting squares into triangles (one more edge, one more face each). Adding up the angle defects of all corners of the triangulation gives \(2\pi\chi\) exactly, however the surface is bent: Descartes' theorem, the discrete Gauss–Bonnet theorem.`,
        tx`細分しても \(V-E+F=${cnt.chi}=2-2g\) は変わらず、正方形を三角形に分けても（辺と面が 1 つずつ増えるので）変わりません。三角形分割のすべての角の角度不足を足すと、曲面をどう曲げても正確に \(2\pi\chi\) になります。デカルトの定理、つまり離散版のガウス・ボネの定理です。`));

      const drawFlat = () => {
        st.v3.replaceChildren();
        const W = g === 0 ? 1.3 : 2 * g + 1.6, ff = L.fig(st.v3, { x: [-W / 2 - 0.3, W / 2 + 0.3], y: [-2.1, 1.7], equal: true, axes: false, grid: false, maxH: 440 });
        const cam = camFor(g), dl = Math.hypot(...cam), d = cam.map((x) => x / dl), rt = [-d[1], d[0], 0], rl = Math.hypot(rt[0], rt[1]); rt[0] /= rl; rt[1] /= rl;
        const up = [d[1] * rt[2] - d[2] * rt[1], d[2] * rt[0] - d[0] * rt[2], d[0] * rt[1] - d[1] * rt[0]];
        const pr = (p) => [p[0] * rt[0] + p[1] * rt[1] + p[2] * rt[2], p[0] * up[0] + p[1] * up[1] + p[2] * up[2]];
        const mf = meshData(g, Math.min(lev, 1)); const seen = new Set();
        for (const fc of mf.Fq) for (let k = 0; k < 4; k++) { const a = fc[k], b = fc[(k + 1) % 4], key = a < b ? a * 1e6 + b : b * 1e6 + a; if (seen.has(key)) continue; seen.add(key); ff.seg(pr(mf.P[a]), pr(mf.P[b]), { c: 'c1', w: 1 }); }
        const pp = pr(meshData(g, Math.min(lev, 1)).P[Math.min(pi, mf.P.length - 1)]); ff.dot(pp[0], pp[1], { c: 'hl', r: 6, layer: 'main' });
        L.setText(st.cap1, T(tx`A wire-frame drawing of the genus-${g} surface built from squares${lev > 1 ? ', shown at subdivision level 1' : ''}, seen from a fixed direction.`, tx`正方形で作った種数 ${g} の曲面を、決まった方向から見た線画です${lev > 1 ? '（細分の段階 1 で表示）' : ''}。`));
      };

      const apply = () => {
        const S = st.S; if (!S || st.flat) return;
        const c = st.cur, THREE = S.THREE, key = `${c.g}:${c.lev}:${c.tri}:${c.curv}`;
        if (st.key !== key) {
          st.key = key;
          if (st.mesh) { S.scene.remove(st.mesh); st.mesh.geometry.dispose(); st.mesh.material.dispose(); }
          const P = c.md.P, n = P.length, pos = new Float32Array(3 * n), col = new Float32Array(3 * n);
          P.forEach((p, i) => { pos[3 * i] = p[0]; pos[3 * i + 1] = p[1]; pos[3 * i + 2] = p[2]; });
          const base = S.colour('c1'), K = P.map((_, i) => c.md.def.def[i] / Math.max(c.md.def.area[i], 1e-9));
          const sorted = K.map(Math.abs).sort((a, b) => a - b), Kmax = Math.max(1e-6, sorted[Math.floor(0.92 * (n - 1))]);
          P.forEach((_, i) => { const cc = c.curv ? S.cmap.div(clamp(K[i] / Kmax, -1, 1) * 0.92) : base; col[3 * i] = cc.r; col[3 * i + 1] = cc.g; col[3 * i + 2] = cc.b; });
          const geo = new THREE.BufferGeometry();
          geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
          geo.setIndex(c.md.tris.flat()); geo.computeVertexNormals();
          const mat = S.mat('c1', { vertexColors: true, rough: 0.42, coat: 0.4, flat: c.lev <= 1 });
          st.mesh = new THREE.Mesh(geo, mat); st.mesh.castShadow = true; st.mesh.receiveShadow = true; S.add(st.mesh);
          const nrm = geo.attributes.normal.array, lift = (i) => [P[i][0] + 0.012 * nrm[3 * i], P[i][1] + 0.012 * nrm[3 * i + 1], P[i][2] + 0.012 * nrm[3 * i + 2]];
          st.lift = lift;
          const segs = [], seen = new Set();
          for (const fc of c.faces) for (let k = 0; k < fc.length; k++) { const a = fc[k], b = fc[(k + 1) % fc.length], kk = a < b ? a * 1e6 + b : b * 1e6 + a; if (seen.has(kk)) continue; seen.add(kk); segs.push([lift(a), lift(b)]); }
          st.edges.update(segs);
          st.pts.update(n <= 300 ? P.map((_, i) => lift(i)) : []);
          if (st.camG !== c.g) { st.camG = c.g; S.look(camFor(c.g), [0, 0, -0.1], true); S.fitStage?.(); }
        }
        const pi2 = st.probe, nb = star(c.faces, pi2);
        st.probeLines.update(nb.map((j) => [st.lift(pi2), st.lift(j)]));
        st.hdl.at(st.lift(pi2));
        S.invalidate();
      };
      st.apply = apply;

      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.78, maxH: 540, camera: camFor(g), target: [0, 0, -0.1], fov: 32,
        label: T('A subdivided surface of genus g. Drag to rotate; drag the gold point to probe a corner.', '細分した種数 g の曲面。ドラッグで回転し、金色の点をドラッグして角を調べます。'),
        init(S) {
          st.flat = false; st.S = S; st.key = null; st.camG = g;
          st.edges = S.lines([], { c: 'ink', opacity: 0.75, w: 1.2 });
          st.pts = S.points([], { c: 'ink', r: 0.022, max: 1400 });
          st.probeLines = S.lines([], { c: 'hl', opacity: 1, w: 3.2 });
          st.hdl = S.handle([0, 0, 0], { c: 'hl', r: 0.075, facing: true, onDrag: (q) => {
            const c = st.cur, i = nearestVertex(c.md.P, [q.x, q.y, q.z]);
            if (i !== st.probe) { st.probe = i; ctx.redraw(); }
            return st.lift(i);
          } });
          st.hdl.castShadow = false;
          apply(); S.fitStage?.();
        },
        update() { apply(); },
        fallback() { st.flat = true; setTimeout(() => drawFlat(), 0); },
      });
      if (st.flat) drawFlat();
    },
  };

  /* ================= 3. connected sums (3D) ================= */
  const PAIRS = [
    { key: 'TT', w1: "aba'b'", w2: "cdc'd'", n1: [tx`T^2`, tx`T^2`], chi: [0, 0], o: true },
    { key: 'ST', w1: "aa'", w2: "bcb'c'", n1: [tx`S^2`, tx`T^2`], chi: [2, 0], o: true },
    { key: 'PP', w1: 'aa', w2: 'bb', n1: [tx`\mathbb{RP}^2`, tx`\mathbb{RP}^2`], chi: [1, 1], o: false },
  ];
  const SEPMAX = 0.9, H_FINE = 0.07, H_DRAFT = 0.11, KJOIN = 0.1;
  // the Moebius bands are glued for d <= KJOIN and lifted apart linearly above it
  const kSep = (d) => (SEPMAX * Math.max(0, d - KJOIN)) / (1 - KJOIN);
  const joinCache = {};
  const joinAt = (pair) => (pair === 2 ? KJOIN : (joinCache[pair] ??= fuseGap(pair)));
  // the polygon panel merges exactly when the surfaces join
  const d2D = (d, pair) => { const j = joinAt(pair); return d >= j ? 0.5 + (0.5 * (d - j)) / (1 - j) : (0.5 * d) / j; };
  // the two polygons with a disc removed (an extra edge e), sliding together and merging into the polygon of w1 w2
  function sumPolygons(w1, w2, d) {
    const ES = 1.25, n1 = w1.length + 1, n2 = w2.length + 1, r1 = ES / (2 * Math.sin(PI / n1)), r2 = ES / (2 * Math.sin(PI / n2));
    const a1 = r1 * Math.cos(PI / n1), a2 = r2 * Math.cos(PI / n2), gap = d > 0.5 ? 1.6 * (d - 0.5) / 0.5 : 0;
    const M1 = polyCorners(n1, r1, [-gap / 2 - a1, 0], PI / 2 - (TAU * (n1 - 1)) / n1);
    const N2 = polyCorners(n2, r2, [gap / 2 + a2, 0], (3 * PI) / 2 - (TAU * (n2 - 1)) / n2);
    // union boundary of w1 w2: M corners 0..n1-1 (corner n1-1 is where e starts = N corner 0), then N corners 1..n2-2
    const U = M1.slice(0, n1).concat(N2.slice(1, n2 - 1));
    const N = U.length, rr = ES / (2 * Math.sin(PI / N)), k1 = n1 - 1;
    const R = Array.from({ length: N }, (_, k) => { const th = PI - (PI * k1) / N + (TAU * k) / N; return [rr * Math.cos(th), rr * Math.sin(th)]; });
    const s = d < 0.5 ? ease((0.5 - d) / 0.5) : 0;
    return { M1, N2, U: U.map((p, k) => [lerp(p[0], R[k][0], s), lerp(p[1], R[k][1], s)]), merged: d <= 0.5, s, k1 };
  }
  D['sf-connected-sum'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1); st.ah = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const pair = clamp(Math.round(v.pair), 0, 2), d = clamp(Math.round(v.d * 100) / 100, 0, 1), PR = PAIRS[pair];
      st.cur = { pair, d };
      const w1 = parseWord(PR.w1).word, w2 = parseWord(PR.w2).word, wS = w1.concat(w2), red = reduce(wS), IS = wordInfo(wS);
      const nm = surfName(IS.chi, IS.orientable), chiSum = PR.chi[0] + PR.chi[1] - 2;

      const draw2D = (dd) => {
        st.g2.replaceChildren();
        const P = sumPolygons(w1, w2, d2D(dd, pair));
        const f = L.fig(st.g2, { x: [-2.95, 2.95], y: [-2.2, 1.8], equal: true, axes: false, grid: false, maxH: 400 });
        const e1 = w1.concat([['e', 1]]), e2 = w2.concat([['e', -1]]);
        if (!P.merged) {
          drawWord(f, P.M1, e1, { fill: 'c1', fo: 0.14, hlEdges: new Map([[w1.length, 'hl']]), under: true, size: 0.85 });
          drawWord(f, P.N2, e2, { fill: 'c3', fo: 0.18, hlEdges: new Map([[w2.length, 'hl']]), under: true, size: 0.85 });
        } else {
          const n1 = w1.length, U = P.U, A = U.slice(0, n1 + 1), B = U.slice(n1).concat([U[0]]);
          f.poly(A, { c: 'c1', fill: 'c1', fo: 0.14, w: 0, layer: 'under' }); f.poly(B, { c: 'c3', fill: 'c3', fo: 0.18, w: 0, layer: 'under' });
          drawWord(f, U, wS, { size: 0.85, bulge: 0.5 });
          f.seg(U[n1], U[0], { c: 'hl', w: 2.2, dash: '6 4' });
        }
        f.text(0, -2.2, P.merged ? tx`\(${wTeX(wS)}\)` : tx`\(${wTeX(w1)}\,e\quad\text{and}\quad ${wTeX(w2)}\,e^{-1}\)`, { anchor: 'middle', dy: -4, c: 'ink' });
      };
      st.draw2D = draw2D;
      draw2D(st.dDraw ?? d);

      const joined = pair === 2 ? d <= KJOIN : d < joinAt(pair);
      L.setText(st.cap1, pair === 2
        ? T(tx`Each projective plane with a disc removed is a Möbius band. Drag the gold point down to bring the two bands together; their boundary circles (gold) close up into the classical Klein bottle. In space the bottle has to pass through itself, and each band already crosses itself along part of that circle.`, tx`円板を取り除いた射影平面はメビウスの帯です。金色の点を下へドラッグして 2 本の帯を近づけると、境界の円（金色）が閉じて、おなじみのクラインの壺になります。空間の中では壺は自分自身を通り抜けるしかなく、各帯もその円の一部で自分自身と交わっています。`)
        : T(tx`The surface \(F_A\,F_B=k\) for the ${pair === 0 ? 'two tori' : 'sphere and the torus'}. Drag the gold point to slide them together: below a critical distance a neck forms, which is exactly removing a disc from each and joining the two circles by a tube. Its \(V-E+F\) is counted on this very mesh.`, tx`${pair === 0 ? '二つのトーラス' : '球面とトーラス'}に対する曲面 \(F_A\,F_B=k\) です。金色の点をドラッグして近づけると、ある距離より近くで首ができます。これはそれぞれから円板を取り除き、二つの円を管でつなぐことにほかなりません。\(V-E+F\) はこのメッシュそのもので数えています。`));
      L.setText(st.cap2, T(tx`The same sum as polygons. Removing a disc adds an edge \(e\) (gold) to each word; gluing along \(e\) concatenates the words, so the polygon of \(${PR.n1[0]}\#${PR.n1[1]}\) is \(${wTeX(wS)}\). The corners where the two discs were cut out become one point, so \(V=V_M+V_N-1\) with \(F=1\), which is why \(\chi\) drops by exactly 2.`, tx`同じ連結和を多角形で見たものです。円板を取り除くと各語に辺 \(e\)（金色）が加わり、\(e\) に沿って貼ると語がつながります。したがって \(${PR.n1[0]}\#${PR.n1[1]}\) の多角形は \(${wTeX(wS)}\) です。円板を切り取った二つの角は 1 点になるので、\(F=1\) のまま \(V=V_M+V_N-1\) となり、\(\chi\) がちょうど 2 だけ減ります。`));
      L.legend(st.leg, [{ c: 'c1', kind: 'fill', label: tx`\(M=${PR.n1[0]}\)` }, { c: 'c3', kind: 'fill', label: tx`\(N=${PR.n1[1]}\)` }, { c: 'hl', label: T('the circles that are glued (edge \\(e\\))', '貼り合わせる円（辺 \\(e\\)）') }]);

      const items = [
        { k: T('summands', '成分'), v: tx`\(${PR.n1[0]}\#${PR.n1[1]}\)` },
        { k: tx`\(\chi(M)+\chi(N)-2\)`, v: tx`\(${PR.chi[0]}+${PR.chi[1]}-2=${chiSum}\)`, tone: 'key' },
        { k: T('word of the sum', '連結和の語'), v: tx`\(${wTeX(wS)}\to ${wTeX(red.final)}\)` },
        { k: T('result', '結果'), v: T(...nm), tone: 'good' },
      ];
      st.items = items; st.joined = joined;
      const finishReadout = (topo) => {
        const it = st.items.slice();
        if (topo) it.splice(2, 0, { k: T(tx`mesh \(V-E+F\)`, tx`メッシュの \(V-E+F\)`), v: tx`\(${topo.V}-${topo.E}+${topo.F}=${topo.chi}\)`, tone: topo.components === 1 ? 'good' : 'warn' }, { k: T('pieces', '連結成分'), v: tx`\(${topo.components}\)` });
        ctx.readout(it, st.joined
          ? T(tx`Joined: one surface with \(\chi=${chiSum}\), ${PR.o ? 'orientable' : 'non-orientable'}, so it is ${nm[0]}. A connected sum removes a disc (\(\chi\) drops by 1) from each summand and glues the two boundary circles (\(\chi=0\)), so \(\chi(M\#N)=\chi(M)+\chi(N)-2\).`, tx`つながりました。\(\chi=${chiSum}\) の${PR.o ? '向き付け可能な' : '向き付け不可能な'}曲面が 1 枚なので、${nm[1]}です。連結和では各成分から円板を取り除き（\(\chi\) が 1 ずつ減る）、二つの境界の円（\(\chi=0\)）を貼り合わせるので、\(\chi(M\#N)=\chi(M)+\chi(N)-2\) です。`)
          : T(tx`Still two separate surfaces, so \(V-E+F\) is the sum \(${PR.chi[0]}+${PR.chi[1]}=${PR.chi[0] + PR.chi[1]}\). Bring them closer.`, tx`まだ別々の 2 枚の曲面なので、\(V-E+F\) は和 \(${PR.chi[0]}+${PR.chi[1]}=${PR.chi[0] + PR.chi[1]}\) です。もっと近づけてください。`));
      };
      st.finishReadout = finishReadout;
      if (pair === 2) finishReadout(null);

      const drawFlat = () => {
        st.v3.replaceChildren();
        const c = st.cur;
        if (c.pair < 2) {
          const S0 = pairSetup(c.pair, c.d), bx = S0.box;
          const ff = L.fig(st.v3, { x: bx[0], y: [-1.75, 1.75], equal: true, axes: false, grid: false, maxH: 420 });
          ff.raster((x, y) => (S0.F(x, y, 0) < 0 ? (S0.FA(x, y, 0) ** 2 < S0.FB(x, y, 0) ** 2 ? 0.75 : 0.35) : 0), { cmap: 'seq', res: 3 });
          L.setText(st.cap1, T(tx`The slice \(z=0\) of the solid \(F_A\,F_B<k\): two rings, or one shape with two holes once the neck forms.`, tx`立体 \(F_A\,F_B<k\) の切り口 \(z=0\) です。二つの輪が、首ができると穴が二つある一つの形になります。`));
        } else {
          const ff = L.fig(st.v3, { x: [-1.4, 1.4], y: [-1.5, 1.5], equal: true, axes: false, grid: false, maxH: 420 });
          const sep = kSep(c.d), pr = (p) => [p[0] * 0.95 + p[1] * 0.3, p[2] + p[1] * 0.35];
          for (let i = 0; i <= 12; i++) { const u = (PI * i) / 12; ff.line(L.sample(0, PI, 40, (vv) => pr(kleinScene(u, vv, sep))), { c: 'c1', w: 1 }); ff.line(L.sample(PI, TAU, 40, (vv) => pr(kleinScene(u, vv, -sep))), { c: 'c3', w: 1 }); }
          L.setText(st.cap1, T('A wire-frame drawing of the two Möbius bands that make up the Klein bottle.', 'クラインの壺をなす 2 本のメビウスの帯の線画です。'));
        }
      };

      const kleinBoundary = (sep, upper) => { const s = upper ? sep : -sep, a = L.sample(0, PI, 90, (u) => kleinScene(u, upper ? 0 : TAU, 0)), b = L.sample(0, PI, 90, (u) => kleinScene(u, PI, 0)); return a.concat(b.slice(1)).map((p) => [p[0], p[1], p[2] + s]); };
      const apply = (hh) => {
        const S = st.S; if (!S || st.flat) return;
        const c = st.cur, dd = st.dDraw ?? c.d, THREE = S.THREE;
        const imp = c.pair < 2;
        if (st.pairShown !== c.pair) {
          st.pairShown = c.pair;
          S.look(c.pair < 2 ? [0.9, -7.4, 5.0] : [2.9, -3.6, 2.5], [0, 0, 0], true);
        }
        if (imp && st.meshKey === `${c.pair}:${dd}:${hh ?? H_FINE}`) { st.finishReadout(st.topo); }
        else if (imp) {
          st.meshKey = `${c.pair}:${dd}:${hh ?? H_FINE}`;
          const P = pairSetup(c.pair, dd), mesh = polygonize(P.F, P.box, hh ?? H_FINE), topo = meshTopology(mesh.nV, mesh.tri);
          const n = mesh.nV, pos = new Float32Array(mesh.pos), nrm = new Float32Array(3 * n), col = new Float32Array(3 * n);
          const cA = S.colour('c1'), cB = S.colour('c3'), tmp = new THREE.Color(), e = 1e-3;
          for (let i = 0; i < n; i++) {
            const x = pos[3 * i], y = pos[3 * i + 1], z = pos[3 * i + 2];
            let gx = P.F(x + e, y, z) - P.F(x - e, y, z), gy = P.F(x, y + e, z) - P.F(x, y - e, z), gz = P.F(x, y, z + e) - P.F(x, y, z - e); const gl = Math.hypot(gx, gy, gz) || 1;
            nrm[3 * i] = gx / gl; nrm[3 * i + 1] = gy / gl; nrm[3 * i + 2] = gz / gl;
            const fa = P.FA(x, y, z) ** 2, fb = P.FB(x, y, z) ** 2, t = fa / (fa + fb + 1e-12);
            tmp.copy(cA).lerp(cB, t); col[3 * i] = tmp.r; col[3 * i + 1] = tmp.g; col[3 * i + 2] = tmp.b;
          }
          const geo = new THREE.BufferGeometry();
          geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
          geo.setIndex(mesh.tri);
          const old = st.imp.geometry; st.imp.geometry = geo; old.dispose();
          st.imp.visible = true; for (const o of st.kl) o.visible = false;
          st.hdl.setPlane([0, 0, 1], [0, 0, 0]); st.hdl.at([P.cB, 0, 0]);
          st.topo = topo; st.finishReadout(topo);
        } else {
          st.meshKey = null;
          const sep = kSep(dd);
          st.kU.update((u, w) => kleinScene(u, w, sep)); st.kL.update((u, w) => kleinScene(u, w, -sep));
          st.bU.update(kleinBoundary(sep, true)); st.bL.update(kleinBoundary(sep, false));
          st.imp.visible = false; for (const o of st.kl) o.visible = true;
          const hp = kleinScene(PI / 4, PI / 2, sep); st.hdl.setPlane([1, 0, 0], hp); st.hdl.at(hp);
        }
        if (!hh) S.fitStage?.();
        S.invalidate();
      };
      st.apply = apply;

      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.74, maxH: 540, camera: pair < 2 ? [0.9, -7.4, 5.0] : [2.9, -3.6, 2.5], target: [0, 0, 0], fov: 34,
        label: T('Two surfaces joined by a connected sum. Drag to rotate; drag the gold point to move them together.', '連結和でつながる二つの曲面。ドラッグで回転し、金色の点をドラッグして近づけます。'),
        init(S) {
          st.flat = false; st.S = S; st.pairShown = pair; st.meshKey = null;
          const THREE = S.THREE;
          st.imp = new THREE.Mesh(new THREE.BufferGeometry(), S.mat('c1', { vertexColors: true, rough: 0.34, coat: 0.6 })); st.imp.castShadow = true; st.imp.receiveShadow = true; S.add(st.imp);
          const o = { u: [0, PI], nu: 140, nv: 70, rough: 0.38, coat: 0.55 };
          st.kU = S.surface((u, w) => kleinScene(u, w, 0), { ...o, v: [0, PI], c: 'c1' });
          st.kL = S.surface((u, w) => kleinScene(u, w, 0), { ...o, v: [PI, TAU], c: 'c3' });
          st.bU = S.tube(kleinBoundary(0, true), { r: 0.022, c: 'hl', closed: true }); st.bL = S.tube(kleinBoundary(0, false), { r: 0.022, c: 'hl', closed: true });
          st.kl = [st.kU, st.kL, st.bU, st.bL];
          st.hdl = S.handle([0, 0, 0], { c: 'hl', r: 0.09, onDrag: (q) => {
            const c = st.cur; let dn;
            if (c.pair < 2) { const rB = TR + Tr; dn = (2 * (q.x - rB) - 0.02) / 0.85; }
            else { const sp = q.z - KS * 0.7333333; dn = sp > 0 ? KJOIN + ((1 - KJOIN) * sp) / SEPMAX : 0; }
            dn = clamp(Math.round(dn * 100) / 100, 0, 1);
            if (dn !== c.d) ctx.set('d', dn);
            const P = c.pair < 2 ? [pairSetup(c.pair, dn).cB, 0, 0] : kleinScene(PI / 4, PI / 2, kSep(dn));
            return P;
          } });
          st.hdl.castShadow = false;
          apply(); S.fitStage?.();
        },
        update() { apply(); },
        fallback() { st.flat = true; setTimeout(() => drawFlat(), 0); },
      });
      if (st.flat) { drawFlat(); if (pair < 2) { const P = pairSetup(pair, d), m = polygonize(P.F, P.box, H_DRAFT); finishReadout(meshTopology(m.nV, m.tri)); } }
      else if (!st.S && pair < 2) finishReadout(null);

      st.anim?.stop(); st.ah.replaceChildren();
      st.anim = L.animator(st.ah, (dt, tt, lb) => {
        const target = st.cur.d, dd = Math.max(target, 1 - tt / 2.6);
        st.dDraw = dd > target ? dd : null;
        st.draw2D(dd);
        if (st.S && !st.flat) st.apply(st.dDraw != null ? H_DRAFT : undefined);
        lb.textContent = T(`distance ${dd.toFixed(2)}`, `距離 ${dd.toFixed(2)}`);
        return dd > target;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Join them', 'つなぐ') });
    },
  };
})();
