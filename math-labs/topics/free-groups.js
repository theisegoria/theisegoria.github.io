'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw, fmt = L.fmt;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * Words in the free group F(a, b) are arrays of letters 0 = a, 1 = a^-1, 2 = b, 3 = b^-1, so the inverse of a letter is
   * x ^ 1. Free reduction cancels adjacent inverse pairs with a stack; the result does not depend on the order of the
   * cancellations, and reductionSteps replays them leftmost pair first.
   * 1. The Schottky representation: a acts on the Poincare disc as the hyperbolic translation z -> (z + t)/(1 + t z) along
   *    the real axis, t = tanh(l/2), so that d(0, a.0) = l, and b is the same translation along the imaginary axis. The
   *    orbit of 0 under the reduced words, joined by geodesics, is the Cayley graph of F2. The isometric circles of the four
   *    letters (centres e^{i theta}/t, radius sqrt(1 - t^2)/t, orthogonal to the unit circle) bound the ping-pong regions
   *    U_a, U_A, U_b, U_B; letter x maps the complement of U_{x^-1} into U_x. They are disjoint exactly when t > 1/sqrt 2,
   *    that is l > 2 ln(1 + sqrt 2), and then every non-empty reduced word sends 0 into the region of its first letter,
   *    so no such word acts trivially and the group they generate is free.
   * 2. Todd-Coxeter coset enumeration (HLT strategy with Holt's coincidence routine) on a two-generator presentation, with
   *    the trivial subgroup, recording every table entry with the step that made it. A faithful action by isometries
   *    (rotations of the sphere for the dihedral and the (2,3,k) triangle groups with k < 6, plane isometries for k = 6)
   *    places each coset w at w.p0, so the coset table becomes the Cayley graph and each relator cycle a face.
   * 3. Stallings folding: a bouquet of loops spelling the generators of a subgroup H of F2 is folded (two edges with the
   *    same label leaving or entering one vertex are identified) until the labelling is deterministic, then hairs are cut.
   *    The core graph decides membership (w is in H iff reduced w reads a closed path at the base), has rank E - V + 1,
   *    and H has finite index n iff the graph is a covering of the rose, in which case n = V and rank = 1 + n (Schreier).
   */
  const inv = (x) => x ^ 1;
  const parse = (s) => [...s].map((ch) => 'aAbB'.indexOf(ch));
  const reduce = (w) => { const s = []; for (const x of w) { if (s.length && s[s.length - 1] === inv(x)) s.pop(); else s.push(x); } return s; };
  const reduction = (w) => {
    const st = [], keep = Array(w.length).fill(true), pairs = [];
    w.forEach((x, i) => { if (st.length && w[st[st.length - 1]] === inv(x)) { const j = st.pop(); keep[i] = keep[j] = false; pairs.push([j, i]); } else st.push(i); });
    return { keep, pairs, reduced: st.map((i) => w[i]) };
  };
  const reductionSteps = (w) => {
    let cur = w.map((_, i) => i); const out = [cur.slice()];
    for (;;) { let k = -1; for (let i = 0; i + 1 < cur.length; i++) if (w[cur[i]] === inv(w[cur[i + 1]])) { k = i; break; } if (k < 0) break; cur = cur.slice(0, k).concat(cur.slice(k + 2)); out.push(cur.slice()); }
    return out;
  };
  const invWord = (w) => w.slice().reverse().map(inv);
  const reducedCount = (n, k = 2) => (n === 0 ? 1 : 2 * k * (2 * k - 1) ** (n - 1));
  const ballSize = (n, k = 2) => { let s = 0; for (let j = 0; j <= n; j++) s += reducedCount(j, k); return s; };
  const wordTeX = (w) => {
    if (!w.length) return '1';
    const out = []; let i = 0;
    while (i < w.length) { let j = i; while (j < w.length && w[j] === w[i]) j++; const g = w[i] < 2 ? 'a' : 'b', e = (j - i) * (w[i] & 1 ? -1 : 1); out.push(e === 1 ? g : `${g}^{${e}}`); i = j; }
    return out.join('');
  };
  const letterTeX = (x) => ['a', 'a^{-1}', 'b', 'b^{-1}'][x];

  /* ---- 1. Mobius transformations of the disc, complex numbers as [re, im] ---- */
  const cm = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const ca = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const cdiv = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
  const I2 = [[1, 0], [0, 0], [0, 0], [1, 0]];
  // a: [[1, t], [t, 1]], a^-1: [[1, -t], [-t, 1]], b: [[1, i t], [-i t, 1]], b^-1: [[1, -i t], [i t, 1]]
  const genMat = (x, t) => { const s = x & 1 ? -1 : 1; return x < 2 ? [[1, 0], [s * t, 0], [s * t, 0], [1, 0]] : [[1, 0], [0, s * t], [0, -s * t], [1, 0]]; };
  const mmul = (M, N) => [ca(cm(M[0], N[0]), cm(M[1], N[2])), ca(cm(M[0], N[1]), cm(M[1], N[3])), ca(cm(M[2], N[0]), cm(M[3], N[2])), ca(cm(M[2], N[1]), cm(M[3], N[3]))];
  const mob = (M, z) => cdiv(ca(cm(M[0], z), M[1]), ca(cm(M[2], z), M[3]));
  const wordMat = (w, t) => w.reduce((M, x) => mmul(M, genMat(x, t)), I2);
  const orbitPoint = (w, t) => mob(wordMat(w, t), [0, 0]);
  const hypDist = (z) => 2 * Math.atanh(Math.min(1 - 1e-15, Math.hypot(z[0], z[1])));
  const tOf = (ell) => Math.tanh(ell / 2);
  const ELL_STAR = 2 * Math.log(1 + Math.SQRT2);
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const G0 = (x, t) => [DIRS[x][0] * t, DIRS[x][1] * t];
  // the region U_x: inside the isometric circle centred at e^{i theta_x}/t
  const regionCircle = (x, t) => ({ c: [DIRS[x][0] / t, DIRS[x][1] / t], r: Math.sqrt(1 - t * t) / t });
  const inRegion = (z, x, t) => { const { c, r } = regionCircle(x, t); return Math.hypot(z[0] - c[0], z[1] - c[1]) < r + 1e-12; };
  const halfAngle = (t) => Math.acos(t); // the arc of the unit circle cut off by each region
  const pingPongOK = (ell) => tOf(ell) > Math.SQRT1_2;
  function regionPoly(x, t, m = 48) {
    const { c, r } = regionCircle(x, t), th = Math.atan2(DIRS[x][1], DIRS[x][0]), al = halfAngle(t), pts = [];
    for (let j = 0; j <= m; j++) { const u = th - al + (2 * al * j) / m; pts.push([Math.cos(u), Math.sin(u)]); }
    const p1 = [Math.cos(th + al) - c[0], Math.sin(th + al) - c[1]], p2 = [Math.cos(th - al) - c[0], Math.sin(th - al) - c[1]];
    let f1 = Math.atan2(p1[1], p1[0]), f2 = Math.atan2(p2[1], p2[0]);
    const mid = th + Math.PI; // the arc passes on the side facing the origin
    const norm = (a) => { while (a - mid > Math.PI) a -= 2 * Math.PI; while (a - mid < -Math.PI) a += 2 * Math.PI; return a; };
    f1 = norm(f1); f2 = norm(f2);
    for (let j = 1; j < m; j++) { const u = f1 + ((f2 - f1) * j) / m; pts.push([c[0] + r * Math.cos(u), c[1] + r * Math.sin(u)]); }
    return pts;
  }
  // a geodesic edge from g.0 to g x.0, sampled evenly in hyperbolic length
  function edgePts(M, x, t, m) {
    const e = G0(x, t), r0 = Math.atanh(t), pts = [];
    for (let j = 0; j <= m; j++) { const s = Math.tanh((j / m) * r0) / t; pts.push(mob(M, [e[0] * s, e[1] * s])); }
    return pts;
  }
  function treeEdges(t, depth) {
    const out = [];
    const rec = (M, last, d) => {
      if (d > depth) return;
      for (let x = 0; x < 4; x++) {
        if (last >= 0 && x === inv(last)) continue;
        out.push({ pts: edgePts(M, x, t, Math.max(2, 12 - 2 * d)), x, d });
        rec(mmul(M, genMat(x, t)), x, d + 1);
      }
    };
    rec(I2, -1, 1);
    return out;
  }
  // normalised trace of the commutator [a, b] = a b a^-1 b^-1 (each generator matrix has determinant 1 - t^2)
  const commTrace = (t) => { const M = wordMat([0, 2, 1, 3], t), tr = ca(M[0], M[3]); return tr[0] / (1 - t * t) ** 2; };

  /* ---- 2. Todd-Coxeter ---- */
  function toddCoxeter(rels, limit = 400, snap = false) {
    const tab = [], p = [], word = [], defStep = [], events = [], hist = [], snaps = [];
    let step = 0, queue = [];
    const find = (c) => { while (p[c] !== c) c = p[c]; return c; };
    const define = (c, x) => {
      const d = tab.length; tab.push([-1, -1, -1, -1]); p.push(d); word.push(c < 0 ? [] : word[c].concat([x])); defStep.push(c < 0 ? -1 : step);
      if (c >= 0) { tab[c][x] = d; tab[d][x ^ 1] = c; events.push([step, c, x, d]); }
      return d;
    };
    const merge = (k, l) => { k = find(k); l = find(l); if (k === l) return; if (l < k) [k, l] = [l, k]; p[l] = k; queue.push(l); };
    const coincidence = (a, b) => {
      queue = []; merge(a, b);
      for (let qi = 0; qi < queue.length; qi++) {
        const e = queue[qi];
        for (let x = 0; x < 4; x++) {
          const f = tab[e][x]; if (f < 0) continue;
          tab[f][x ^ 1] = -1;
          const e1 = find(e), f1 = find(f);
          if (tab[e1][x] >= 0) merge(f1, tab[e1][x]);
          else if (tab[f1][x ^ 1] >= 0) merge(e1, tab[f1][x ^ 1]);
          else { tab[e1][x] = f1; tab[f1][x ^ 1] = e1; events.push([step, e1, x, f1]); }
        }
      }
    };
    const scanFill = (c, R) => {
      const n = R.length; let f = c, b = c, i = 0, j = n - 1;
      for (let guard = 0; guard < 10000; guard++) {
        while (i <= j && tab[f][R[i]] >= 0) { f = tab[f][R[i]]; i++; }
        if (i > j) { if (f !== b) coincidence(f, b); return; }
        while (j >= i && tab[b][R[j] ^ 1] >= 0) { b = tab[b][R[j] ^ 1]; j--; }
        if (j < i) { coincidence(f, b); return; }
        if (i === j) { tab[f][R[i]] = b; tab[b][R[i] ^ 1] = f; events.push([step, f, R[i], b]); return; }
        define(f, R[i]);
      }
    };
    const alive = () => { let a = 0; for (let c = 0; c < p.length; c++) if (p[c] === c) a++; return a; };
    const snapshot = () => { const A = [], E = []; for (let c = 0; c < p.length; c++) if (p[c] === c) { A.push(c); for (const x of [0, 2]) if (tab[c][x] >= 0) E.push([c, x, tab[c][x]]); } return { A, E }; };
    define(-1, 0);
    hist.push({ defined: 1, alive: 1 }); if (snap) snaps.push(snapshot());
    let complete = true;
    for (let c = 0; c < tab.length; c++) {
      if (p[c] === c) for (const R of rels) { scanFill(c, R); if (p[c] !== c) break; }
      if (p[c] === c) for (let x = 0; x < 4; x++) if (tab[c][x] < 0) define(c, x);
      step++;
      hist.push({ defined: tab.length, alive: alive() });
      if (snap) snaps.push(snapshot());
      if (tab.length > limit) { complete = false; break; }
    }
    const reps = []; for (let c = 0; c < p.length; c++) if (p[c] === c) reps.push(c);
    return { tab, p, find, word, defStep, events, hist, snaps, complete, steps: step, order: complete ? reps.length : Infinity, reps };
  }
  // the presentations on show; generator 0 is s (an involution except in the last one), generator 1 is r or t
  const PRES = {
    dihedral: (n) => [[0, 0], Array(n).fill(2), [0, 2, 0, 2]],
    triangle: (k) => [[0, 0], [2, 2, 2], Array.from({ length: 2 * k }, (_, i) => (i % 2 ? 2 : 0))],
    trivial: () => [[0, 2, 1, 3, 3], [2, 0, 3, 1, 1]],
  };
  const vonDyckOrder = (l, m, n) => { const s = 1 / l + 1 / m + 1 / n - 1; return s > 1e-12 ? Math.round((2 / s) * 1e6) / 1e6 : Infinity; };

  // rotations of space and isometries of the plane, as functions on [x, y, z]
  const rot = (ax, th) => { const [u, v, w] = ax, c = Math.cos(th), s = Math.sin(th), C = 1 - c; return [[c + u * u * C, u * v * C - w * s, u * w * C + v * s], [v * u * C + w * s, c + v * v * C, v * w * C - u * s], [w * u * C - v * s, w * v * C + u * s, c + w * w * C]]; };
  const apply3 = (R) => (q) => [R[0][0] * q[0] + R[0][1] * q[1] + R[0][2] * q[2], R[1][0] * q[0] + R[1][1] * q[1] + R[1][2] * q[2], R[2][0] * q[0] + R[2][1] * q[1] + R[2][2] * q[2]];
  const nrm = (q) => { const l = Math.hypot(q[0], q[1], q[2]); return [q[0] / l, q[1] / l, q[2] / l]; };
  const dist3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  function geometry(kind, n, k) {
    if (kind === 0) {
      const s = rot([1, 0, 0], Math.PI), r = rot([0, 0, 1], (2 * Math.PI) / n), ri = rot([0, 0, 1], (-2 * Math.PI) / n);
      // r-edges have length 2 sin(pi/n) and s-edges 2h on the unnormalised point (1, 0, h): equal when h = sin(pi/n)
      return { type: 'sphere', maps: [apply3(s), apply3(s), apply3(r), apply3(ri)], p0: nrm([1, 0, Math.sin(Math.PI / n)]), axes: [[1, 0, 0], [0, 0, 1]] };
    }
    if (kind === 1 && k < 6) {
      const ct = (2 * Math.cos(Math.PI / k)) / Math.sqrt(3), th = Math.acos(clamp(ct, -1, 1)), e = [Math.sin(th), 0, Math.cos(th)], f = [0, 0, 1];
      const s = rot(e, Math.PI), t = rot(f, (2 * Math.PI) / 3), ti = rot(f, (-2 * Math.PI) / 3), S = apply3(s), Tt = apply3(t);
      // the base point on the mirror arc from e to f where the s-edge and the t-edge have equal length
      let lo = 0, hi = 1, q = e;
      for (let it = 0; it < 60; it++) { const m = (lo + hi) / 2; q = nrm([e[0] * (1 - m) + f[0] * m, 0, e[2] * (1 - m) + f[2] * m]); if (dist3(q, S(q)) < dist3(q, Tt(q))) lo = m; else hi = m; }
      return { type: 'sphere', maps: [S, S, Tt, apply3(ti)], p0: q, axes: [e, f] };
    }
    if (kind === 1 && k === 6) {
      // p6: t rotates by 120 degrees about the origin, s by 180 degrees about (1, 0); st rotates by 60 degrees
      const c = Math.cos((2 * Math.PI) / 3), sn = Math.sin((2 * Math.PI) / 3);
      const S = (q) => [2 - q[0], -q[1], 0], Tt = (q) => [c * q[0] - sn * q[1], sn * q[0] + c * q[1], 0], Ti = (q) => [c * q[0] + sn * q[1], -sn * q[0] + c * q[1], 0];
      const lam = 2 / (2 + Math.sqrt(3));
      return { type: 'plane', maps: [S, S, Tt, Ti], p0: [lam, 0, 0], axes: [[1, 0, 0], [0, 0, 0]] };
    }
    return { type: null, maps: null, p0: null };
  }
  const placeWord = (G, w, p0) => { let q = p0; for (let i = w.length - 1; i >= 0; i--) q = G.maps[w[i]](q); return q; };
  const relatorOf = (kind, n, k) => (kind === 0 ? PRES.dihedral(n) : kind === 1 ? PRES.triangle(k) : PRES.trivial());
  // the Cayley graph and Cayley complex read off a finished (or truncated) coset table
  function cayley(kind, n, k) {
    const rels = relatorOf(kind, n, k), limit = kind === 1 && k === 6 ? 170 : 600;
    const tc = toddCoxeter(rels, limit, kind === 2), { tab, find, events } = tc;
    const appear = new Map();
    for (const [s, c, x, d] of events) { let a = find(c), b = find(d), y = x; if (y & 1) { [a, b] = [b, a]; y ^= 1; } const key = `${a},${y},${b}`; if (!appear.has(key) || appear.get(key) > s) appear.set(key, s); }
    const vAppear = new Map(); tc.defStep.forEach((s, c) => { const r = find(c); if (!vAppear.has(r) || vAppear.get(r) > s) vAppear.set(r, s); });
    const edges = [];
    for (const c of tc.reps) for (const x of [0, 2]) {
      const d = tab[c][x]; if (d < 0) continue;
      const D2 = find(d), back = tab[D2][x], invol = back >= 0 && find(back) === c;
      if (D2 === c || (invol && D2 < c)) continue;
      edges.push({ a: c, b: D2, x, undirected: invol, step: appear.get(`${c},${x},${D2}`) ?? (invol ? appear.get(`${D2},${x},${c}`) ?? tc.steps : tc.steps) });
    }
    const faces = [];
    if (kind !== 2) {
      const seen = new Set();
      rels.forEach((R, ri) => {
        if (R.length < 3) return;
        for (const c of tc.reps) {
          const cyc = [c]; let v = c, okc = true;
          for (const x of R) { const d = tab[v][x]; if (d < 0) { okc = false; break; } v = find(d); cyc.push(v); }
          if (!okc || v !== c) continue;
          cyc.pop();
          const key = ri + ':' + cyc.slice().sort((p, q) => p - q).join(',');
          if (seen.has(key)) continue; seen.add(key);
          let st = 0; for (let i = 0; i < R.length; i++) { const x = R[i], a = cyc[i], b = cyc[(i + 1) % R.length]; const key2 = x & 1 ? `${b},${x ^ 1},${a}` : `${a},${x},${b}`; const alt = x & 1 ? `${a},${x ^ 1},${b}` : `${b},${x},${a}`; st = Math.max(st, appear.get(key2) ?? appear.get(alt) ?? tc.steps); }
          faces.push({ verts: cyc, rel: ri, step: st });
        }
      });
    }
    return { tc, rels, edges, faces, vAppear, G: geometry(kind, n, k) };
  }
  const eulerChar = (C) => C.tc.reps.length - C.edges.length + C.faces.length;

  /* ---- 3. Stallings folding ---- */
  function stallings(words) {
    let nv = 1; const E0 = [], petal = [];
    words.forEach((w, i) => { let cur = 0; w.forEach((x, j) => { const nxt = j === w.length - 1 ? 0 : nv++; if (nxt) petal[nxt] = [i, j + 1, w.length]; const lab = x >> 1; E0.push(x & 1 ? [nxt, lab, cur, i] : [cur, lab, nxt, i]); cur = nxt; }); });
    const par = Array.from({ length: nv }, (_, i) => i), find = (v) => (par[v] === v ? v : (par[v] = find(par[v])));
    let E = E0.map((e) => e.slice());
    const frames = [{ par: par.slice(), E: E.map((e) => e.slice()), pair: null, kind: 'start' }];
    for (let guard = 0; guard < 400; guard++) {
      let hit = null;
      for (let i = 0; i < E.length && !hit; i++) for (let j = i + 1; j < E.length; j++) {
        if (E[i][1] !== E[j][1]) continue;
        if (E[i][0] === E[j][0]) { hit = [i, j, 2]; break; }
        if (E[i][2] === E[j][2]) { hit = [i, j, 0]; break; }
      }
      if (!hit) break;
      frames[frames.length - 1].pair = [hit[0], hit[1]];
      const [i, j, k] = hit, a = find(E[i][k]), b = find(E[j][k]);
      if (a !== b) par[Math.max(a, b)] = Math.min(a, b);
      E.splice(j, 1);
      E = E.map(([u, l, v, g]) => [find(u), l, find(v), g]);
      frames.push({ par: par.map((_, v) => find(v)), E: E.map((e) => e.slice()), pair: null, kind: 'fold' });
    }
    // cut hairs: a vertex other than the base with one edge end on it carries no closed reduced path
    for (let guard = 0; guard < 400; guard++) {
      const deg = new Map(); for (const [u, , v] of E) { deg.set(u, (deg.get(u) || 0) + 1); deg.set(v, (deg.get(v) || 0) + 1); }
      const idx = E.findIndex(([u, , v]) => (u !== 0 && deg.get(u) === 1) || (v !== 0 && deg.get(v) === 1));
      if (idx < 0) break;
      frames[frames.length - 1].pair = [idx];
      E.splice(idx, 1);
      frames.push({ par: par.map((_, v) => find(v)), E: E.map((e) => e.slice()), pair: null, kind: 'trim' });
    }
    const verts = [...new Set([0, ...E.flatMap(([u, , v]) => [u, v])])].sort((a, b) => a - b);
    const out = (v, l) => E.filter((e) => e[0] === v && e[1] === l).length, inn = (v, l) => E.filter((e) => e[2] === v && e[1] === l).length;
    const covering = verts.every((v) => [0, 1].every((l) => out(v, l) === 1 && inn(v, l) === 1));
    const V = verts.length, Ecount = E.length, rank = Ecount - V + 1;
    return { nv, E0, petal, frames, E, verts, V, Ecount, rank, covering, index: covering ? V : Infinity, finalRep: (v) => frames[frames.length - 1].par[v] };
  }
  // read a word from the base of a folded graph: the path and whether it closes up
  function readWord(SG, w) {
    const r = reduce(w); let v = 0; const path = [0], edges = [];
    for (let i = 0; i < r.length; i++) {
      const x = r[i], l = x >> 1, ei = SG.E.findIndex((q) => (x & 1 ? q[2] === v : q[0] === v) && q[1] === l);
      if (ei < 0) return { inH: false, path, edges, stuck: i, end: v, reduced: r };
      const e = SG.E[ei]; edges.push(ei); v = x & 1 ? e[0] : e[2]; path.push(v);
    }
    return { inH: v === 0, path, edges, stuck: -1, end: v, reduced: r };
  }
  const schreierRank = (n, k = 2) => 1 + n * (k - 1);
  // Hall's count of subgroups of index n in the free group of rank k
  // a_n = n (n!)^{k-1} - sum_{j<n} ((n-j)!)^{k-1} a_j
  const hallCount = (n, k = 2) => { const f = [1]; for (let i = 1; i <= n; i++) f[i] = f[i - 1] * i; const a = [0]; for (let m = 1; m <= n; m++) { let s = m * f[m] ** (k - 1); for (let j = 1; j < m; j++) s -= f[m - j] ** (k - 1) * a[j]; a[m] = s; } return a[n]; };

  const SUBS = [['aa', 'ab', 'ba'], ['aaa', 'b', 'abA', 'Aba'], ['aa', 'bb', 'abab'], ['abAB'], ['b', 'abA', 'aabAA'], ['aab', 'aaab']].map((g) => g.map(parse));
  const TESTS = ['aa', 'ab', 'abAB', 'aaabAAA', 'baaB'].map(parse);
  const WORDS = ['abAB', 'abBab', 'abAaBa', 'aabAAB', 'bAaBBb', 'aBbAbab'].map(parse);

  const M = { inv, parse, reduce, reduction, reductionSteps, invWord, reducedCount, ballSize, wordTeX, genMat, mmul, mob, wordMat, orbitPoint, hypDist, tOf, ELL_STAR, regionCircle, inRegion, halfAngle, pingPongOK, regionPoly, edgePts, treeEdges, commTrace,
    toddCoxeter, PRES, vonDyckOrder, geometry, placeWord, relatorOf, cayley, eulerChar, dist3, stallings, readWord, schreierRank, hallCount, SUBS, TESTS, WORDS };
  (window.LabModels = window.LabModels || {})['free-groups'] = M;

  /* ================= 1. the Cayley graph of F2 in the hyperbolic disc: words, reduction, ping-pong ================= */
  const GEN_C = ['c1', 'c1', 'c2', 'c2'];
  const REG_NAME = ['U_a', 'U_{a^{-1}}', 'U_b', 'U_{b^{-1}}'];
  D['fgp-pingpong'] = {
    render(ctx, v) {
      const st = ctx.state, ell = clamp(+v.ell || 1.9, 1.2, 3.6), depth = clamp(Math.round(v.depth), 2, 6), wi = clamp(Math.round(v.w), 0, WORDS.length - 1);
      if (st.wkey !== wi || !st.word) { st.wkey = wi; st.word = WORDS[wi].slice(); }
      st.anim?.stop();
      const t = tOf(ell), w = st.word, red = reduction(w), r = red.reduced, ok = pingPongOK(ell);
      ctx.host.replaceChildren();
      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`The Cayley graph of the free group \(F(a,b)\) drawn in the Poincaré disc: \(a\) is the hyperbolic translation by \(\ell\) along the horizontal diameter (blue edges), \(b\) the same along the vertical one (orange edges), and each group element \(g\) sits at the point \(g\cdot 0\). Every vertex has four edges and no path ever closes up: the graph is a tree. The shaded caps are the ping-pong regions \(U_x\); nested inside them are their images under the group, one for every reduced word, and the gold outlines are the nested caps that contain \(w\cdot 0\), one for each letter of the reduced word. Drag the gold endpoint to a neighboring vertex to append a letter, or use the keys; stepping back along an edge appends an inverse letter, and that pair cancels.`,
        tx`自由群 \(F(a,b)\) のケイリーグラフをポアンカレ円板に描いています。\(a\) は水平な直径に沿った距離 \(\ell\) の双曲的平行移動（青い辺）、\(b\) は垂直な直径に沿った同じ移動（オレンジの辺）で、群の各元 \(g\) は点 \(g\cdot 0\) に置かれます。どの頂点にも 4 本の辺があり、閉じる道は一つもありません。つまりこのグラフは木です。網かけの部分がピンポン領域 \(U_x\) で、その中には群による像が既約語ごとに入れ子になっています。金色の輪郭は \(w\cdot 0\) を含む入れ子の領域で、既約語の文字ごとに 1 つずつあります。金色の終点を隣の頂点へドラッグすると文字が 1 つ付け加わります。下のキーも使えます。辺を逆戻りすると逆元の文字が付け加わり、その組は打ち消し合います。`));
      const g1 = L.h('div', '', ctx.host), line = L.h('p', 'lab-cap', ctx.host), keys = L.h('div', '', ctx.host), ah = L.h('div', '', ctx.host), leg = L.h('div', '', ctx.host);
      const f = L.fig(g1, { x: [-1.2, 1.2], y: [-1.16, 1.16], equal: true, axes: false, grid: false, maxH: 600 });
      // ping-pong regions and their names
      for (let x = 0; x < 4; x++) {
        f.poly(regionPoly(x, t), { c: GEN_C[x], fill: GEN_C[x], fo: ok ? 0.13 : 0.09, w: 1.2, op: ok ? 0.7 : 0.45, layer: 'under' });
        const la = [33, 147, 57, -57][x] * Math.PI / 180, lp = [1.07 * Math.cos(la), 1.07 * Math.sin(la)];
        f.text(lp[0], lp[1], `\\(${REG_NAME[x]}\\)`, { anchor: lp[0] < 0 ? 'end' : 'start', dy: lp[1] < 0 ? 12 : 0, small: true, c: GEN_C[x], layer: 'main' });
      }
      f.line(L.sample(0, L.TAU, 240, (u) => [Math.cos(u), Math.sin(u)]), { c: 'ink', w: 1.4, op: 0.85, layer: 'under' });
      // the nested images u(U_x) of the caps: every reduced word w = x1 ... xn has its own region x1 ... x(n-1)(U_xn)
      const caps = [0, 1, 2, 3].map((x) => regionPoly(x, t, 36));
      const nest = (M, last, d, first) => {
        if (d > (ok ? Math.min(4, depth) : 2)) return;
        for (let x = 0; x < 4; x++) { if (x === inv(last)) continue; f.poly(caps[x].map((z) => mob(M, z)), { c: GEN_C[first], fill: GEN_C[first], fo: 0.1, w: 0.7, op: 0.55, layer: 'under' }); nest(mmul(M, genMat(x, t)), x, d + 1, first); }
      };
      for (let x = 0; x < 4; x++) nest(genMat(x, t), x, 2, x);
      // the regions that contain w.0: its address, one nested cap per letter
      { let M = I2; const rw = reduction(st.word).reduced; for (let k = 0; k < Math.min(rw.length, 5); k++) { f.poly(caps[rw[k]].map((z) => mob(M, z)), { c: 'hl', fill: false, w: 1.8 - 0.25 * k, op: 0.95, layer: 'under' }); M = mmul(M, genMat(rw[k], t)); } }
      for (const e of treeEdges(t, depth)) { f.line(e.pts, { c: GEN_C[e.x], w: Math.max(0.5, 2.4 * 0.8 ** (e.d - 1)), op: 0.9 - 0.06 * e.d }); if (e.d <= 3) { const q = e.pts[e.pts.length - 1]; f.dot(q[0], q[1], { c: 'ink', r: 3.4 - 0.6 * e.d, layer: 'main' }); } }
      f.dot(0, 0, { c: 'ink', r: 4.5, layer: 'main' });
      f.text(0, 0, tx`\(1\)`, { anchor: 'end', dx: -7, dy: -7, small: true, layer: 'main' });
      // the walk: prefix elements, kept edges gold, cancelled spurs violet
      const prefix = [[]]; for (let i = 0; i < w.length; i++) prefix.push(reduce(prefix[i].concat([w[i]])));
      const drawWalk = (idx, mark) => {
        for (let q = 0; q < idx.length; q++) {
          const i = idx[q], g = reduce(idx.slice(0, q).map((j) => w[j]));
          const pts = edgePts(wordMat(g, t), w[i], t, 14), cancel = !red.keep[i] && !mark;
          const hot = mark && (q === mark[0] || q === mark[1]);
          f.line(pts, { c: hot ? 'c4' : cancel ? 'c4' : 'hl', w: hot ? 4.4 : cancel ? 2.4 : 4.2, dash: cancel ? '5 4' : false, op: 0.95, layer: 'over', arrow: !cancel && q === idx.length - 1 });
        }
      };
      const end = orbitPoint(r, t);
      const drawEnd = () => {
        f.dot(end[0], end[1], { c: 'hl', r: 6, layer: 'over' });
        const rr = Math.hypot(end[0], end[1]), ux = rr > 1e-9 ? end[0] / rr : 0.6, uy = rr > 1e-9 ? end[1] / rr : 0.8;
        f.text(end[0], end[1], tx`\(w\cdot 0\)`, { anchor: ux > 0.35 ? 'start' : ux < -0.35 ? 'end' : 'middle', dx: 16 * ux, dy: -16 * uy + 5, small: true, layer: 'over' });
      };
      drawWalk(w.map((_, i) => i), null); drawEnd();
      f.handle(end[0], end[1], { c: 'hl', r: 7, label: T('end of the word', '語の終点'), onDrag: (X, Y) => {
        const cur = reduce(st.word); let best = -1, bd = Math.hypot(X - end[0], Y - end[1]);
        for (let x = 0; x < 4; x++) { const z = orbitPoint(reduce(cur.concat([x])), t), d = Math.hypot(X - z[0], Y - z[1]); if (d < bd) { bd = d; best = x; } }
        if (best >= 0 && st.word.length < 24) { st.word = st.word.concat([best]); ctx.redraw(); }
      } });
      L.setText(line, T(tx`\(w=${wordTeX(w)}\)\(\;\longrightarrow\;\)reduced \(${wordTeX(r)}\)${r.length ? '' : tx`, the identity`}`, tx`\(w=${wordTeX(w)}\)\(\;\longrightarrow\;\)既約形 \(${wordTeX(r)}\)${r.length ? '' : tx`（単位元）`}`));
      keys.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin:4px 0 6px';
      for (let x = 0; x < 4; x++) { const b = L.h('button', 'lab-sym', keys); b.type = 'button'; L.setText(b, `\\(${letterTeX(x)}\\)`); b.setAttribute('aria-label', T(`append ${['a', 'a inverse', 'b', 'b inverse'][x]}`, `${['a', 'a の逆元', 'b', 'b の逆元'][x]}を付け加える`)); b.addEventListener('click', () => { if (st.word.length < 24) { st.word = st.word.concat([x]); ctx.redraw(); } }); }
      const ub = L.h('button', 'lab-sym is-wide', keys, T('undo', '取り消し')); ub.type = 'button'; ub.addEventListener('click', () => { st.word = st.word.slice(0, -1); ctx.redraw(); });
      const cb = L.h('button', 'lab-sym is-wide', keys, T('empty word', '空の語')); cb.type = 'button'; cb.addEventListener('click', () => { st.word = []; ctx.redraw(); });
      L.legend(leg, [{ c: 'c1', label: T(tx`edges \(g\to ga\)`, tx`辺 \(g\to ga\)`) }, { c: 'c2', label: T(tx`edges \(g\to gb\)`, tx`辺 \(g\to gb\)`) }, { c: 'hl', label: T('the reduced word: a geodesic', '既約語：測地線') }, { c: 'c4', dash: true, label: T('cancelled pairs: spurs walked out and back', '打ち消された組：往復した枝') }]);

      const steps = reductionSteps(w), K = steps.length - 1;
      st.anim = L.animator(ah, (dt, tt, lab) => {
        const dur = Math.max(1.6, 0.9 * K), done = tt >= dur, k = done ? K : Math.min(K, Math.floor((tt / dur) * (K + 1)));
        f.clear('over');
        if (done) drawWalk(w.map((_, i) => i), null);
        else {
          const idx = steps[k], nxt = steps[k + 1];
          let pos = -1; if (nxt) for (let q = 0; q < idx.length; q++) if (!nxt.includes(idx[q])) { pos = q; break; }
          drawWalk(idx, pos >= 0 ? [pos, pos + 1] : [-1, -1]);
        }
        drawEnd();
        lab.textContent = T(`letters: ${done ? w.length : steps[k].length}`, `文字数：${done ? w.length : steps[k].length}`);
        return !done;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Cancel pairs one at a time', '組を 1 つずつ打ち消す') });

      const dist = hypDist(end), first = r.length ? r[0] : -1;
      const inFirst = first >= 0 && inRegion(end, first, t);
      ctx.readout([
        { k: T(tx`length \(|w|\), reduced length`, tx`長さ \(|w|\)、既約な長さ`), v: `\\(${w.length},\\ ${r.length}\\)` },
        { k: T('cancelled pairs', '打ち消された組'), v: `\\(${red.pairs.length}\\)` },
        { k: tx`\(t=\tanh(\ell/2)\)`, v: `\\(${fmt(t, 3)}\\)`, tone: ok ? 'good' : 'warn' },
        { k: T('ping-pong regions', 'ピンポン領域'), v: ok ? T('disjoint', '互いに素') : T('overlapping', '重なっている'), tone: ok ? 'good' : 'warn' },
        { k: tx`\(d(0,\,w\cdot 0)\)`, v: `\\(${fmt(dist, 3)}\\le ${r.length}\\ell=${fmt(r.length * ell, 3)}\\)`, tone: 'key' },
        { k: T(tx`\(w\cdot 0\) lies in`, tx`\(w\cdot 0\) のある領域`), v: first < 0 ? tx`\(\{0\}\)` : inFirst ? `\\(${REG_NAME[first]}\\)` : T('no single region', '一つの領域に入らない'), tone: first < 0 || inFirst ? 'good' : 'warn' },
      ], ok
        ? T(tx`Since \(\ell>2\ln(1+\sqrt2)\approx${fmt(ELL_STAR, 4)}\), each letter \(x\) maps everything outside \(U_{x^{-1}}\) into \(U_x\). Reading a reduced word from the right, \(0\) is pushed into the region of each letter in turn and ends in the region of the first letter, never back at \(0\). So no reduced word except the empty one acts trivially: \(a\) and \(b\) generate a free group.`,
          tx`\(\ell>2\ln(1+\sqrt2)\approx${fmt(ELL_STAR, 4)}\) なので、各文字 \(x\) は \(U_{x^{-1}}\) の外側全体を \(U_x\) の中へ写します。既約語を右から読むと、\(0\) は各文字の領域へ順に押し込まれ、最初の文字の領域で止まり、\(0\) には決して戻りません。したがって空の語以外の既約語は自明に作用せず、\(a\) と \(b\) は自由群を生成します。`)
        : T(tx`For \(\ell\le2\ln(1+\sqrt2)\approx${fmt(ELL_STAR, 4)}\) the caps overlap and the ping-pong argument no longer applies, so the picture proves nothing, and the drawn tree may cross itself. At \(\ell=2\ln(1+\sqrt2)\) the caps touch and the commutator \(aba^{-1}b^{-1}\) becomes parabolic: the quotient of the disc is a once-punctured torus.`,
          tx`\(\ell\le2\ln(1+\sqrt2)\approx${fmt(ELL_STAR, 4)}\) では領域が重なり、ピンポン論法は使えないので、この図は何も証明しません。描いた木が自分自身と交差することもあります。\(\ell=2\ln(1+\sqrt2)\) では領域が接し、交換子 \(aba^{-1}b^{-1}\) が放物型になります。円板の商は穴が 1 つあいたトーラスです。`));
    },
  };

  /* ================= 2. presentations: Todd-Coxeter and the Cayley complex (3D) ================= */
  const IVORY = '#ddd6c8', RSPH = 1.55;
  const presTeX = (kind, n, k) => (kind === 0 ? `\\langle s,r\\mid s^2,\\ r^{${n}},\\ (sr)^2\\rangle` : kind === 1 ? `\\langle s,t\\mid s^2,\\ t^3,\\ (st)^{${k}}\\rangle` : tx`\langle x,y\mid xyx^{-1}y^{-2},\ yxy^{-1}x^{-2}\rangle`);
  const GN = [['s', 'r'], ['s', 't'], ['x', 'y']];
  const cayCache = new Map();
  const getCayley = (kind, n, k) => { const key = kind === 0 ? `d${n}` : kind === 1 ? `t${k}` : 'x'; if (!cayCache.has(key)) cayCache.set(key, cayley(kind, n, k)); return [key, cayCache.get(key)]; };
  // positions of the vertices (Map rep -> [x, y, z]), the visible edges and faces at a step of the enumeration
  function sceneAt(C, pstep, p0, scale) {
    const pos = new Map(), E = [], F = [];
    if (C.G.type) {
      for (const c of C.tc.reps) if ((C.vAppear.get(c) ?? 0) < pstep) { const q = placeWord(C.G, C.tc.word[c], p0); pos.set(c, [q[0] * scale, q[1] * scale, q[2] * scale]); }
      for (const e of C.edges) if (e.step < pstep && pos.has(e.a) && pos.has(e.b)) E.push({ a: pos.get(e.a), b: pos.get(e.b), x: e.x, undirected: e.undirected });
      for (const fc of C.faces) if (fc.step < pstep && fc.verts.every((u) => pos.has(u))) F.push({ pts: fc.verts.map((u) => pos.get(u)), rel: fc.rel });
    } else {
      const sn = C.tc.snaps[Math.min(pstep, C.tc.snaps.length - 1)], m = sn.A.length;
      sn.A.forEach((c, i) => { const a = (2 * Math.PI * i) / m + Math.PI / 2; pos.set(c, m === 1 ? [0, 0, 0.4] : [1.45 * Math.cos(a), 1.45 * Math.sin(a), 0.4]); });
      for (const [c, x, d] of sn.E) if (c !== d && pos.has(c) && pos.has(d)) E.push({ a: pos.get(c), b: pos.get(d), x, undirected: false });
    }
    return { pos, E, F };
  }
  const clusterCount = (pts, tol) => { const reps = []; for (const p of pts) if (!reps.some((q) => dist3(p, q) < tol)) reps.push(p); return reps.length; };
  D['fgp-todd-coxeter'] = {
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
      const kind = clamp(Math.round(v.pres), 0, 2), n = clamp(Math.round(v.n), 3, 12), k = clamp(Math.round(v.k), 2, 6), prog = clamp(Math.round(v.prog), 0, 100);
      const [key, C] = getCayley(kind, n, k), S = C.tc.steps, pstep = Math.round((prog / 100) * S), G = C.G;
      if (st.key !== key) {
        st.key = key; st.p0 = G.p0 ? G.p0.slice() : null;
        if (G.type === 'plane') { let mx = 0; for (const c of C.tc.reps) { const q = placeWord(G, C.tc.word[c], G.p0); mx = Math.max(mx, Math.hypot(q[0], q[1])); } st.scale = 2.25 / mx; } else st.scale = RSPH;
      }
      st.cur = { C, pstep, kind, n, k, key };
      const [g0, g1] = GN[kind], ord = C.tc.order, fin = Number.isFinite(ord);
      const capText = kind === 0
        ? T(tx`The Cayley graph of the dihedral group \(${presTeX(0, n, k)}\) built from its coset table: vertex \(g\) sits at \(g\cdot p_0\) for the rotation group of a ${n}-gonal prism, orange rods join \(g\) to \(gs\), blue arrows join \(g\) to \(gr\). A relator traced from any vertex closes up, and the closed relator loops are filled in: the two \(${n}\)-gons from \(r^{${n}}\) and the squares from \((sr)^2\). Drag the gold vertex \(1\) to move \(p_0\) over the sphere.`, tx`二面体群 \(${presTeX(0, n, k)}\) のケイリーグラフを剰余類表から組み立てたものです。${n} 角柱の回転群で、頂点 \(g\) は \(g\cdot p_0\) に置かれ、オレンジの棒は \(g\) と \(gs\) を、青い矢印は \(g\) と \(gr\) を結びます。どの頂点から関係子をたどっても閉じ、閉じた関係子のループは面として塗られます。\(r^{${n}}\) からの 2 枚の \(${n}\) 角形と、\((sr)^2\) からの正方形です。金色の頂点 \(1\) をドラッグすると、球面上で \(p_0\) が動きます。`)
        : kind === 1
          ? T(tx`The Cayley graph of \(${presTeX(1, n, k)}\) built from its coset table. ${k < 6 ? tx`The group acts by rotations of the sphere (\(s\) a half turn, \(t\) a third of a turn), and vertex \(g\) sits at \(g\cdot p_0\).` : tx`The group acts by isometries of the plane (\(s\) a half turn about one point, \(t\) a third of a turn about another), and vertex \(g\) sits at \(g\cdot p_0\); the enumeration never closes and is stopped.`} Orange rods: \(g\to gs\). Blue arrows: \(g\to gt\). Teal triangles are the loops \(t^3\), violet \(${2 * k}\)-gons the loops \((st)^{${k}}\). Drag the gold vertex \(1\) to move \(p_0\).`, tx`\(${presTeX(1, n, k)}\) のケイリーグラフを剰余類表から組み立てたものです。${k < 6 ? tx`この群は球面の回転として作用し（\(s\) は半回転、\(t\) は 3 分の 1 回転）、頂点 \(g\) は \(g\cdot p_0\) に置かれます。` : tx`この群は平面の等長変換として作用し（\(s\) はある点のまわりの半回転、\(t\) は別の点のまわりの 3 分の 1 回転）、頂点 \(g\) は \(g\cdot p_0\) に置かれます。列挙は終わらないので途中で止めています。`}オレンジの棒は \(g\to gs\)、青い矢印は \(g\to gt\) です。青緑の三角形はループ \(t^3\)、紫の \(${2 * k}\) 角形はループ \((st)^{${k}}\) です。金色の頂点 \(1\) をドラッグすると \(p_0\) が動きます。`)
          : T(tx`The coset table of \(${presTeX(2, n, k)}\) while it is being filled: the live cosets sit on a ring, orange arrows are \(c\to cx\), blue arrows \(c\to cy\). As the relators are scanned, cosets that must be equal are found and merged, and the table finally collapses to a single coset: this innocent-looking presentation defines the trivial group.`, tx`\(${presTeX(2, n, k)}\) の剰余類表を埋めていく途中の様子です。生きている剰余類を輪の上に並べ、オレンジの矢印は \(c\to cx\)、青い矢印は \(c\to cy\) です。関係子を走査するうちに、等しくなければならない剰余類が見つかって併合され、最後には表がただ 1 つの剰余類につぶれます。この無害に見える表示は自明な群を定めています。`);
      L.setText(st.cap1, capText);
      L.setText(st.cap2, T(tx`Todd–Coxeter enumeration of the cosets of the trivial subgroup. Each step processes one live coset: every relator is traced from it, new cosets are defined where the trace runs into a gap, and where a trace closes on the wrong coset the two are identified (a coincidence). Blue: cosets defined so far. Orange: cosets still alive. Drag the gold point to scrub through the enumeration.${fin ? tx` It stops when the table is complete, with \(|G|=${ord}\) live cosets.` : ' This group is infinite, so the table is never complete.'}`,
        tx`自明な部分群の剰余類のトッド・コクセター列挙です。各ステップで生きている剰余類を 1 つ処理します。そこからすべての関係子をたどり、たどる途中で空欄に当たれば新しい剰余類を定義し、たどった結果が違う剰余類で閉じれば 2 つを同一視します（一致）。青はそれまでに定義した剰余類の数、オレンジはまだ生きている剰余類の数です。金色の点をドラッグすると列挙を前後にたどれます。${fin ? tx`表が完成すると止まり、生きている剰余類は \(|G|=${ord}\) 個です。` : 'この群は無限なので、表は決して完成しません。'}`));

      // the enumeration chart
      const hist = C.tc.hist, ymax = Math.max(...hist.map((h) => h.defined)) * 1.08;
      st.g2.replaceChildren();
      const fc = L.fig(st.g2, { x: [0, Math.max(1, S)], y: [0, ymax], aspect: 0.8, maxH: 420, xlabel: T('step (cosets processed)', 'ステップ（処理した剰余類）'), ylabel: T('number of cosets', '剰余類の数') });
      fc.line(hist.map((h, i) => [i, h.defined]), { c: 'c1', w: 2 });
      fc.line(hist.map((h, i) => [i, h.alive]), { c: 'c2', w: 2.6 });
      if (fin) { fc.hline(ord, { c: 'hl', w: 1.6, dash: '6 4' }); fc.text(S * 0.04, ord, `\\(|G|=${ord}\\)`, { anchor: 'start', dy: -7, small: true, c: 'ink' }); }
      fc.vline(pstep, { c: 'muted', w: 1.2, dash: '3 3' });
      fc.handle(pstep, hist[pstep].alive, { c: 'hl', axis: 'x', bounds: [0, S, 0, ymax], label: T('enumeration step', '列挙のステップ'), onDrag: (X) => ctx.set('prog', Math.round((clamp(X, 0, S) / Math.max(1, S)) * 100)) });

      L.legend(st.leg, [{ c: 'c2', label: T(tx`\(g\to g${g0}\)`, tx`\(g\to g${g0}\)`) }, { c: 'c1', label: T(tx`\(g\to g${g1}\)`, tx`\(g\to g${g1}\)`) }, ...(kind === 2 ? [] : [{ c: 'c3', kind: 'fill', label: T(`faces of ${kind === 0 ? tx`\(r^{${n}}\)` : tx`\(t^3\)`}`, `${kind === 0 ? tx`\(r^{${n}}\)` : tx`\(t^3\)`} の面`) }, { c: 'c4', kind: 'fill', label: T(`faces of ${kind === 0 ? tx`\((sr)^2\)` : tx`\((st)^{${k}}\)`}`, `${kind === 0 ? tx`\((sr)^2\)` : tx`\((st)^{${k}}\)`} の面`) }]), { c: 'hl', kind: 'dot', label: T(tx`the identity, at \(p_0\)`, tx`単位元（\(p_0\) の位置）`) }]);

      const readout = (orbit) => {
        const h = hist[pstep], scn = st.lastScene;
        ctx.readout([
          { k: T('presentation', '表示'), v: `\\(${presTeX(kind, n, k)}\\)` },
          { k: tx`\(|G|\)`, v: fin ? `\\(${ord}\\)` : T(tx`\(\infty\) (stopped)`, tx`\(\infty\)（打ち切り）`), tone: 'key' },
          { k: T('step, defined, alive', 'ステップ、定義数、生存数'), v: `\\(${pstep}/${S},\\ ${h.defined},\\ ${h.alive}\\)` },
          { k: T('most cosets ever defined', '定義した剰余類の総数'), v: `\\(${hist[hist.length - 1].defined}\\)` },
          ...(kind === 2 ? [] : [{ k: T(tx`\(V-E+F\) (complete)`, tx`\(V-E+F\)（完成時）`), v: fin ? `\\(${C.tc.reps.length}-${C.edges.length}+${C.faces.length}=${eulerChar(C)}\\)` : T('not closed', '閉じない') }, { k: T(tx`distinct points \(g\cdot p_0\)`, tx`相異なる点 \(g\cdot p_0\)`), v: orbit == null ? '…' : `\\(${orbit}\\)`, tone: fin && orbit != null && orbit < ord ? 'warn' : 'good' }]),
        ], kind === 2
          ? T(tx`Both relators look harmless, yet they force \(x=y=1\): the coset table rises to ${Math.max(...hist.map((q) => q.alive))} live cosets and then collapses. No algorithm can decide in general whether a finite presentation defines the trivial group (Adian and Rabin), so Todd–Coxeter halts exactly when the group is finite, and may run forever otherwise.`, tx`どちらの関係子も無害に見えますが、\(x=y=1\) を強制します。剰余類表の生存数は ${Math.max(...hist.map((q) => q.alive))} まで増えてからつぶれます。有限表示が自明な群を定めるかどうかを一般に判定するアルゴリズムは存在しないので（アジャンとラビン）、トッド・コクセター法は群が有限のときにちょうど停止し、そうでなければ永遠に走り続けることもあります。`)
          : fin
            ? T(tx`The complete table has ${ord} rows and gives the group's regular action; its graph, with every relator loop filled in, is the Cayley complex, here a sphere: \(V-E+F=2\). A vertex \(g\cdot p_0\) merges with others exactly when \(p_0\) is moved onto a rotation axis, where its stabilizer is not trivial.`, tx`完成した表は ${ord} 行で、群の正則作用を与えます。そのグラフのすべての関係子ループに面を張ったものがケイリー複体で、ここでは球面です（\(V-E+F=2\)）。頂点 \(g\cdot p_0\) がほかと重なるのは、\(p_0\) を回転軸の上へ動かして固定部分群が自明でなくなるときちょうどです。`)
            : T(tx`Here \(1/2+1/3+1/6=1\), so the group tiles the Euclidean plane: it is the wallpaper group \(p6\), and the Cayley complex is the plane tiled by triangles and 12-gons. The enumeration was stopped at ${C.tc.tab.length} cosets; some of them still await identification.`, tx`ここでは \(1/2+1/3+1/6=1\) なので、群はユークリッド平面を敷き詰めます。これは壁紙群 \(p6\) で、ケイリー複体は三角形と 12 角形で敷き詰めた平面です。列挙は ${C.tc.tab.length} 個の剰余類で止めており、その一部はまだ同一視を待っています。`));
      };

      const apply = () => {
        const Sc = st.S3; if (!Sc || st.flat) return;
        const cur = st.cur, CC = cur.C, THREE = Sc.THREE, scn = sceneAt(CC, cur.pstep, st.p0, st.scale);
        const up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), m4 = new THREE.Matrix4(), sv = new THREE.Vector3();
        const cnt = [0, 0], ccnt = [0, 0], rr = CC.G.type === 'plane' ? 0.02 : 0.024;
        for (const e of scn.E) {
          const A = new THREE.Vector3(...e.a), B = new THREE.Vector3(...e.b), d = B.clone().sub(A), len = d.length(), g = e.x === 0 ? 0 : 1;
          if (len < 1e-6) continue;
          const dir = d.clone().normalize(); q.setFromUnitVectors(up, dir);
          m4.compose(A.clone().add(B).multiplyScalar(0.5), q, sv.set(rr, len, rr)); st.rod[g].setMatrixAt(cnt[g]++, m4);
          if (!e.undirected) { const hl = Math.min(0.11, len * 0.2); m4.compose(A.clone().addScaledVector(d, 0.58), q, sv.set(rr * 2.5, hl, rr * 2.5)); st.cone[g].setMatrixAt(ccnt[g]++, m4); }
        }
        for (let g = 0; g < 2; g++) { st.rod[g].count = cnt[g]; st.rod[g].instanceMatrix.needsUpdate = true; st.cone[g].count = ccnt[g]; st.cone[g].instanceMatrix.needsUpdate = true; }
        const P = [...scn.pos.values()];
        st.balls.update(P.length ? P : [[0, 0, -50]], P.map(() => Sc.colour(IVORY)), P.map(() => (CC.G.type === 'plane' ? 0.06 : 0.07)));
        for (let r = 0; r < 2; r++) {
          const arr = [];
          for (const fcx of scn.F) { if (fcx.rel !== r + 1) continue; const m = fcx.pts.length, c = [0, 0, 0]; fcx.pts.forEach((p) => { c[0] += p[0] / m; c[1] += p[1] / m; c[2] += p[2] / m; }); for (let i = 0; i < m; i++) { const a = fcx.pts[i], b = fcx.pts[(i + 1) % m]; arr.push(...c, ...a, ...b); } }
          const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(arr.length ? arr : [0, 0, 0, 0, 0, 0, 0, 0, 0], 3)); geo.computeVertexNormals();
          st.face[r].geometry.dispose(); st.face[r].geometry = geo; st.face[r].visible = arr.length > 0;
        }
        const o = st.hdl.userData.handle;
        if (CC.G.type === 'sphere') { o.sphere = [[0, 0, 0], st.scale]; delete o.plane; } else { delete o.sphere; o.plane = [[0, 0, 1], [0, 0, 0]]; }
        st.hdl.enable(!!CC.G.type);
        if (CC.G.type) st.hdl.at(st.p0.map((x) => x * st.scale));
        const nb = [CC.tc.tab[0][0], CC.tc.tab[0][2]].map((c) => (c >= 0 ? CC.tc.find(c) : -1));
        st.lab.forEach((lb, i) => { const pp = scn.pos.get(nb[i]); const show = !!CC.G.type && pp && nb[i] !== 0; lb.show(!!show); if (show) lb.set(pp, `\\(${GN[cur.kind][i]}\\)`); });
        if (st.fitKey !== cur.key) { st.fitKey = cur.key; Sc.fitStage?.(); }
        st.lastScene = scn;
        readout(CC.G.type ? clusterCount(CC.tc.reps.map((c) => placeWord(CC.G, CC.tc.word[c], st.p0)), 0.02) : null);
        Sc.invalidate();
      };
      const drawFallback = () => {
        st.v3.replaceChildren();
        const cur = st.cur, scn = sceneAt(cur.C, cur.pstep, st.p0 || [0, 0, 1], st.scale);
        const cam = nrm([4.2, -5.2, 3.0]), ux = nrm([-cam[1], cam[0], 0]), uy = [cam[1] * ux[2] - cam[2] * ux[1], cam[2] * ux[0] - cam[0] * ux[2], cam[0] * ux[1] - cam[1] * ux[0]];
        const pr = (p) => [p[0] * ux[0] + p[1] * ux[1] + p[2] * ux[2], p[0] * uy[0] + p[1] * uy[1] + p[2] * uy[2]];
        const ff = L.fig(st.v3, { x: [-2.5, 2.5], y: [-2.2, 2.2], equal: true, axes: false, grid: false, maxH: 460 });
        for (const fcx of scn.F) ff.poly(fcx.pts.map(pr), { c: fcx.rel === 1 ? 'c3' : 'c4', fill: fcx.rel === 1 ? 'c3' : 'c4', fo: 0.12, w: 0, op: 0, layer: 'under' });
        for (const e of scn.E) { const a = pr(e.a), b = pr(e.b); if (e.undirected) ff.seg(a, b, { c: e.x === 0 ? 'c2' : 'c1', w: 2 }); else ff.arrow(a, b, { c: e.x === 0 ? 'c2' : 'c1', w: 1.6 }); }
        for (const p of scn.pos.values()) { const a = pr(p); ff.dot(a[0], a[1], { c: 'ink', r: 2.6, layer: 'main' }); }
        if (st.p0) { const a = pr(st.p0.map((x) => x * st.scale)); ff.dot(a[0], a[1], { c: 'hl', r: 6, layer: 'over' }); }
        st.lastScene = scn; readout(null);
      };

      st.apply = apply;
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.92, maxH: 560, camera: [4.2, -5.2, 3.0], target: [0, 0, 0], fov: 32,
        label: T('A 3D model of the Cayley graph and Cayley complex of a finitely presented group. Drag to rotate; drag the gold vertex to move the base point.', '有限表示群のケイリーグラフとケイリー複体の 3D 模型。ドラッグで回転、金色の頂点で基点を動かせます。'),
        init(Sc) {
          st.flat = false; st.S3 = Sc; const THREE = Sc.THREE;
          const cyl = new THREE.CylinderGeometry(1, 1, 1, 12), cone = new THREE.ConeGeometry(1, 1, 16);
          const mk = (geo, c) => { const m = new THREE.InstancedMesh(geo, Sc.mat(c, { rough: 0.3, coat: 0.7 }), 900); m.count = 0; m.frustumCulled = false; m.castShadow = true; Sc.add(m); return m; };
          st.rod = [mk(cyl, 'c2'), mk(cyl, 'c1')]; st.cone = [mk(cone, 'c2'), mk(cone, 'c1')];
          st.balls = Sc.points([[0, 0, 0]], { max: 900, r: 0.07, colours: [Sc.colour(IVORY)], rough: 0.25, coat: 0.85 });
          const fm = (c) => { const m = new THREE.Mesh(new THREE.BufferGeometry(), Sc.mat(c, { opacity: 0.36, rough: 0.5 })); m.userData.noOcclude = true; Sc.add(m); return m; };
          st.face = [fm('c3'), fm('c4')];
          st.lab = [Sc.label('', [0, 0, 0], { math: true, small: true }), Sc.label('', [0, 0, 0], { math: true, small: true })];
          st.hdl = Sc.handle([0, 0, 0], { c: 'hl', r: 0.1, label: tx`\(1\)`, sphere: [[0, 0, 0], RSPH], onDrag: (qv) => {
            const CC = st.cur.C; if (!CC.G.type) return null;
            if (CC.G.type === 'sphere') { st.p0 = nrm([qv.x, qv.y, qv.z]); st.apply(); return st.p0.map((x) => x * st.scale); }
            const raw = [qv.x / st.scale, qv.y / st.scale, 0], l = Math.hypot(raw[0], raw[1]); if (l > 1.6) { raw[0] *= 1.6 / l; raw[1] *= 1.6 / l; }
            st.p0 = raw; st.apply(); return raw.map((x) => x * st.scale);
          } });
          st.hdl.castShadow = false;
          apply();
        },
        update() { apply(); },
        fallback() { st.flat = true; setTimeout(() => drawFallback(), 0); },
      });
      if (st.flat) drawFallback();
      else if (!st.S3) readout(null);
    },
  };

  /* ================= 3. subgroups of free groups: Stallings folding and Schreier's formula ================= */
  const LAB_C = ['c1', 'c2'];
  function foldLayout(SG, words) {
    const m = words.length, init = Array.from({ length: SG.nv }, () => [0, 0]);
    for (let v = 1; v < SG.nv; v++) {
      const [i, j, Lw] = SG.petal[v], th = Math.PI / 2 + (2 * Math.PI * i) / m, R = 1 / (2 * Math.sin(Math.PI / Lw));
      const c = [R * Math.cos(th), R * Math.sin(th)], a = th + Math.PI + (2 * Math.PI * j) / Lw;
      init[v] = [c[0] + R * Math.cos(a), c[1] + R * Math.sin(a)];
    }
    const last = SG.frames[SG.frames.length - 1], fpar = last.par, verts = SG.verts;
    const mean = (rep, par) => { let x = 0, y = 0, c = 0; for (let v = 0; v < SG.nv; v++) if (par[v] === rep) { x += init[v][0]; y += init[v][1]; c++; } return c ? [x / c, y / c] : [0, 0]; };
    const fin = new Map(verts.map((u) => [u, mean(u, fpar)]));
    const pairs = new Set(); for (const [u, , w] of SG.E) if (u !== w) pairs.add(u < w ? `${u},${w}` : `${w},${u}`);
    const adj = [...pairs].map((s) => s.split(',').map(Number));
    // a few hundred steps of a spring embedder, deterministic, base kept at the origin
    for (let it = 0; it < 400; it++) {
      const F = new Map(verts.map((u) => [u, [0, 0]]));
      for (const a of verts) for (const b of verts) { if (a >= b) continue; const pa = fin.get(a), pb = fin.get(b); let dx = pa[0] - pb[0], dy = pa[1] - pb[1]; let d = Math.hypot(dx, dy); if (d < 1e-3) { dx = 0.01 * (a - b); dy = 0.013; d = Math.hypot(dx, dy); } const f = 0.5 / (d * d); F.get(a)[0] += (f * dx) / d; F.get(a)[1] += (f * dy) / d; F.get(b)[0] -= (f * dx) / d; F.get(b)[1] -= (f * dy) / d; }
      for (const [a, b] of adj) { const pa = fin.get(a), pb = fin.get(b), dx = pb[0] - pa[0], dy = pb[1] - pa[1], d = Math.max(1e-6, Math.hypot(dx, dy)), f = 0.35 * (d - 1.25); F.get(a)[0] += (f * dx) / d; F.get(a)[1] += (f * dy) / d; F.get(b)[0] -= (f * dx) / d; F.get(b)[1] -= (f * dy) / d; }
      const step = 0.12 * (1 - it / 400) + 0.01;
      for (const u of verts) { const p = fin.get(u), g = F.get(u), l = Math.hypot(g[0], g[1]), s = Math.min(step, l) / (l || 1); p[0] += g[0] * s; p[1] += g[1] * s; }
      const b0 = fin.get(0); for (const u of verts) if (u !== 0) { fin.get(u)[0] -= b0[0]; fin.get(u)[1] -= b0[1]; } b0[0] = 0; b0[1] = 0;
    }
    const K = SG.frames.length;
    const frameVerts = (k) => { const fr = SG.frames[k], s0 = k === K - 1 || K === 1 ? 1 : k / (K - 1), s = s0 * s0 * (3 - 2 * s0), reps = new Set([0]); fr.E.forEach(([u, , w]) => { reps.add(u); reps.add(w); }); const pos = new Map(); for (const r of reps) { const a = mean(r, fr.par), f = fin.get(fpar[r]) || a; pos.set(r, [a[0] + (f[0] - a[0]) * s, a[1] + (f[1] - a[1]) * s]); } return pos; };
    return { init, fin, frameVerts };
  }
  const subTeX = (gens) => `\\langle ${gens.map(wordTeX).join(',\\ ')}\\rangle`;
  D['fgp-stallings'] = {
    render(ctx, v) {
      const st = ctx.state, hi = clamp(Math.round(v.H), 0, SUBS.length - 1), ti = clamp(Math.round(v.test), 0, TESTS.length - 1);
      st.anim?.stop();
      const gens = SUBS[hi], SG = stallings(gens), lay = foldLayout(SG, gens), test = TESTS[ti], rw = readWord(SG, test), K = SG.frames.length;
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The subgroup \(H=${subTeX(gens)}\) of \(F(a,b)\). Start with one loop at the base vertex for each generator, spelling it with blue \(a\)-edges and orange \(b\)-edges (an inverse letter is an edge read backwards). Then fold: wherever two edges with the same label leave, or enter, the same vertex, glue them together. Play shows each fold, the gold pair being the next to be glued. The folded graph \(\Gamma_H\) is the same for every generating set of \(H\).`,
        tx`\(F(a,b)\) の部分群 \(H=${subTeX(gens)}\) です。まず生成元ごとに基点から 1 本ずつループを描き、青い \(a\) の辺とオレンジの \(b\) の辺でその語をつづります（逆元の文字は辺を逆向きに読むことです）。次に折りたたみます。同じラベルの 2 本の辺が同じ頂点から出ているか、同じ頂点に入っているところでは、それらを貼り合わせます。再生すると折りたたみを 1 回ずつ見られ、金色の組が次に貼り合わされる辺です。折りたたんだグラフ \(\Gamma_H\) は、\(H\) のどの生成系から始めても同じになります。`));
      const g1 = L.h('div', '', c1), ah = L.h('div', '', c1);
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Schreier's formula: a subgroup of index \(n\) in a free group of rank \(k\) is free of rank \(1+n(k-1)\), here \(n+1\) (dashed line). Finite-index subgroups are exactly those whose folded graph is a covering, with one edge of each label entering and leaving every vertex; then \(n\) is the number of vertices. The hollow dots are the other subgroups of this experiment that have finite index; the gold dot is \(H\).`,
        tx`シュライアーの公式：階数 \(k\) の自由群の指数 \(n\) の部分群は、階数 \(1+n(k-1)\) の自由群で、ここでは \(n+1\) です（破線）。指数が有限の部分群は、折りたたんだグラフが被覆になっているもの、つまりどの頂点にも各ラベルの辺がちょうど 1 本ずつ入って出ているものにちょうど一致し、そのとき \(n\) は頂点の数です。白抜きの点はこの実験のほかの部分群のうち指数が有限のもので、金色の点が \(H\) です。`));
      const g2 = L.h('div', '', c2), leg = L.h('div', '', ctx.host);

      // the frame of the whole animation
      const allP = [...lay.init, ...lay.fin.values()], xs = allP.map((p) => p[0]), ys = allP.map((p) => p[1]);
      const x0 = Math.min(...xs) - 0.75, x1 = Math.max(...xs) + 0.75, y0 = Math.min(...ys) - 0.75, y1 = Math.max(...ys) + 0.75;
      const f = L.fig(g1, { x: [x0, x1], y: [y0, y1], equal: true, axes: false, grid: false, maxH: 470 });
      const bez = (a, b, o) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, c = [mx - (dy / l) * o * 2, my + (dx / l) * o * 2]; return L.seq(19, (i) => { const s = i / 18, u = 1 - s; return [u * u * a[0] + 2 * u * s * c[0] + s * s * b[0], u * u * a[1] + 2 * u * s * c[1] + s * s * b[1]]; }); };
      const drawFrame = (k, final) => {
        f.clear('main'); f.clear('over');
        const fr = SG.frames[k], pos = lay.frameVerts(k), cen = [0, 0]; for (const p of pos.values()) { cen[0] += p[0] / pos.size; cen[1] += p[1] / pos.size; }
        const groups = new Map(), loops = new Map();
        fr.E.forEach((e, i) => { const [u, , w] = e; if (u === w) { if (!loops.has(u)) loops.set(u, []); loops.get(u).push(i); } else { const key = u < w ? `${u},${w}` : `${w},${u}`; if (!groups.has(key)) groups.set(key, []); groups.get(key).push(i); } });
        const hot = new Set(fr.pair || []), pathE = new Set(final ? rw.edges : []);
        const drawEdge = (i, pts) => {
          const [, l] = fr.E[i], isHot = hot.has(i), onPath = pathE.has(i);
          if (onPath) f.line(pts, { c: rw.inH ? 'c3' : 'c4', w: 9, op: 0.35, layer: 'main' });
          f.line(pts, { c: isHot ? 'hl' : LAB_C[l], w: isHot ? 4.2 : 2.6, layer: 'main' });
          const mI = Math.floor(pts.length / 2), a = pts[mI - 1], b = pts[mI + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, m = pts[mI], h = 0.1;
          f.arrow([m[0] - ((b[0] - a[0]) / d) * h, m[1] - ((b[1] - a[1]) / d) * h], [m[0] + ((b[0] - a[0]) / d) * h, m[1] + ((b[1] - a[1]) / d) * h], { c: isHot ? 'hl' : LAB_C[l], w: 2.2, layer: 'main' });
        };
        for (const [key, ids] of groups) {
          const [lo] = key.split(',').map(Number), m = ids.length;
          ids.forEach((i, j) => { const [u, , w] = fr.E[i], o = m === 1 ? 0 : (j - (m - 1) / 2) * 0.3, sg = u === lo ? 1 : -1; drawEdge(i, bez(pos.get(u), pos.get(w), o * sg)); });
        }
        for (const [u, ids] of loops) {
          const p = pos.get(u); let dx = p[0] - cen[0], dy = p[1] - cen[1]; const dl = Math.hypot(dx, dy); if (dl < 1e-6) { dx = 0; dy = 1; } else { dx /= dl; dy /= dl; }
          const base = Math.atan2(dy, dx);
          const stepA = pos.size === 1 ? L.TAU / ids.length : 1.5;
          ids.forEach((i, j) => { const ang = base + (j - (ids.length - 1) / 2) * stepA, rl = 0.26, c = [p[0] + rl * Math.cos(ang), p[1] + rl * Math.sin(ang)]; drawEdge(i, L.seq(25, (q) => { const a = ang + Math.PI + (q / 24) * L.TAU; return [c[0] + rl * Math.cos(a), c[1] + rl * Math.sin(a)]; })); });
        }
        for (const [r, p] of pos) f.dot(p[0], p[1], { c: 'ink', r: r === 0 ? 5.5 : 4.2, layer: 'over' });
        const b0 = pos.get(0); f.dot(b0[0], b0[1], { c: 'c3', r: 11, hollow: true, layer: 'over' });
        f.text(b0[0], b0[1], T('base', '基点'), { anchor: 'start', dx: 13, dy: 18, small: true, c: 'c3', layer: 'over' });
        if (final && rw.end !== 0 && pos.has(rw.end)) { const pe = pos.get(rw.end); f.dot(pe[0], pe[1], { c: 'c4', r: 10, hollow: true, layer: 'over' }); }
      };
      drawFrame(K - 1, true);
      st.anim = L.animator(ah, (dt, tt, lab) => {
        const dur = Math.max(2, 0.85 * (K - 1)), done = tt >= dur, k = done ? K - 1 : Math.min(K - 1, Math.floor((tt / dur) * K));
        drawFrame(k, done);
        lab.textContent = T(`folds: ${k}/${K - 1}`, `折りたたみ：${k}/${K - 1}`);
        return !done;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Fold step by step', '1 回ずつ折りたたむ') });

      // Schreier's line
      const fs = L.fig(g2, { x: [0, 6.6], y: [0, 7.6], aspect: 0.95, maxH: 380, xlabel: T(tx`index \(n=[F_2:H]\)`, tx`指数 \(n=[F_2:H]\)`), ylabel: T(tx`rank of \(H\)`, tx`\(H\) の階数`), ticksX: [1, 2, 3, 4, 5, 6].map((q) => [q, String(q)]), ticksY: [1, 3, 5, 7].map((q) => [q, String(q)]) });
      fs.line([[0, 1], [6.6, 7.6]], { c: 'c4', w: 1.6, dash: '6 4' });
      fs.text(4.3, 5.3, tx`\(r=1+n\)`, { anchor: 'end', dx: -8, small: true, c: 'c4', layer: 'main' });
      SUBS.forEach((g, i) => { if (i === hi) return; const q = stallings(g); if (q.covering) fs.dot(q.index, q.rank, { c: 'muted', r: 5, hollow: true, layer: 'main' }); });
      if (SG.covering) { fs.dot(SG.index, SG.rank, { c: 'hl', r: 8, layer: 'main' }); fs.text(SG.index, SG.rank, tx`\(H\)`, { anchor: 'end', dx: -11, dy: -6, layer: 'main' }); }
      else fs.text(6.4, 1.3, T(tx`\(H\): infinite index, rank \(${SG.rank}\)`, tx`\(H\)：指数は無限、階数 \(${SG.rank}\)`), { anchor: 'end', small: true, c: 'ink', layer: 'main' });

      L.legend(leg, [{ c: 'c1', label: T(tx`edges labeled \(a\)`, tx`ラベル \(a\) の辺`) }, { c: 'c2', label: T(tx`edges labeled \(b\)`, tx`ラベル \(b\) の辺`) }, { c: 'hl', label: T('the next pair to fold', '次に折りたたむ組') }, { c: rw.inH ? 'c3' : 'c4', label: T(tx`reading the test word \(w=${wordTeX(test)}\)`, tx`試しの語 \(w=${wordTeX(test)}\) を読む道`) }]);
      ctx.readout([
        { k: T('generators given', '与えた生成元'), v: `\\(${gens.length}\\)` },
        { k: T(tx`folded graph: \(V\), \(E\)`, tx`折りたたんだグラフ：\(V\)、\(E\)`), v: `\\(${SG.V},\\ ${SG.Ecount}\\)` },
        { k: T(tx`rank \(E-V+1\)`, tx`階数 \(E-V+1\)`), v: `\\(${SG.rank}\\)`, tone: 'key' },
        { k: T(tx`index \([F_2:H]\)`, tx`指数 \([F_2:H]\)`), v: SG.covering ? `\\(${SG.index}\\)` : tx`\(\infty\)` },
        { k: T('Schreier', 'シュライアー'), v: SG.covering ? `\\(1+${SG.index}\\cdot(2-1)=${schreierRank(SG.index)}\\)` : T('not a covering', '被覆ではない'), tone: SG.covering ? 'good' : 'warn' },
        { k: T(tx`is \(w=${wordTeX(test)}\) in \(H\)?`, tx`\(w=${wordTeX(test)}\) は \(H\) に入るか`), v: rw.inH ? T('yes', 'はい') : T('no', 'いいえ'), tone: rw.inH ? 'good' : 'warn' },
      ], rw.inH
        ? T(tx`Reading \(w\) from the base along the folded graph returns to the base, so \(w\in H\). Since folding is deterministic, there is only one path to try: membership in a finitely generated subgroup of a free group is decided by this walk.`, tx`折りたたんだグラフ上で基点から \(w\) を読むと基点に戻るので、\(w\in H\) です。折りたたみによって辺のたどり方は一通りに決まるので、試す道は 1 本だけです。自由群の有限生成部分群への所属は、この歩みで判定できます。`)
        : rw.stuck >= 0
          ? T(tx`Reading \(w\) from the base gets stuck after ${rw.stuck} letter${rw.stuck === 1 ? '' : 's'}: there is no edge to follow, so \(w\notin H\). This can only happen when \(H\) has infinite index, since a covering has every edge available everywhere.`, tx`基点から \(w\) を読むと、${rw.stuck} 文字目のあとでたどる辺がなくなって止まるので、\(w\notin H\) です。被覆ならどこでもすべての辺がそろっているので、このようなことが起きるのは \(H\) の指数が無限のときだけです。`)
          : T(tx`Reading \(w\) from the base ends at a different vertex (violet ring), so \(w\notin H\); it lies in the coset that this vertex represents.`, tx`基点から \(w\) を読むと別の頂点（紫の輪）で終わるので、\(w\notin H\) です。\(w\) はこの頂点が表す剰余類に入っています。`));
    },
  };
})();
