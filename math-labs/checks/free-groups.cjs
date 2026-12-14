// Free groups and presentations. (1) Free reduction is confluent (cancelling leftmost pairs first reaches the stack
// result), there are 4 * 3^(n-1) reduced words of length n, and the Schottky pair a, b with translation length l acts on
// the Poincare disc so that d(0, a.0) = l, the ping-pong caps are disjoint exactly when l > 2 ln(1 + sqrt 2), every
// reduced word sends 0 into the cap of its first letter, and at the threshold the commutator is parabolic (trace -2).
// (2) Todd-Coxeter returns |D_n| = 2n, the (2,3,k) orders 6, 12, 24, 60 = 2/(1/2 + 1/3 + 1/k - 1), collapses
// <x, y | xyx^-1 = y^2, yxy^-1 = x^2> to the trivial group, and does not close for the wallpaper group (2,3,6); every
// finished table is a permutation representation in which all relators act trivially, the rotation model is a faithful
// homomorphism, and the Cayley complex is a sphere (V - E + F = 2). (3) Stallings folding: ranks and indices of the six
// subgroups, Schreier's formula, membership against independent descriptions of the subgroups, independence of the
// generating set, and Hall's numbers 1, 3, 13, 71, 461 of subgroups of index n in F2.
module.exports = (M, { ok, near, values }) => {
  // all reduced words of length <= n
  const words = (n) => { const out = [[]]; let layer = [[]]; for (let l = 1; l <= n; l++) { const nx = []; for (const w of layer) for (let x = 0; x < 4; x++) if (!w.length || w[w.length - 1] !== (x ^ 1)) nx.push(w.concat([x])); out.push(...nx); layer = nx; } return out; };
  const W6 = words(6);
  // 1. free reduction
  let conf = true, seed = 7; const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let it = 0; it < 400; it++) {
    const w = Array.from({ length: Math.floor(rnd() * 14) }, () => Math.floor(rnd() * 4)), red = M.reduce(w), st = M.reductionSteps(w), last = st[st.length - 1].map((i) => w[i]);
    if (JSON.stringify(last) !== JSON.stringify(red) || st.length - 1 !== (w.length - red.length) / 2 || M.reduce(w.concat(M.invWord(w))).length !== 0 || M.reduction(w).reduced.join() !== red.join()) conf = false;
  }
  ok(conf, 'free reduction is confluent: leftmost-first cancellation reaches the stack result, and w w^-1 reduces to 1');
  values([1, 2, 3, 4, 5, 6].map((n) => W6.filter((w) => w.length === n).length), [1, 2, 3, 4, 5, 6].map((n) => M.reducedCount(n)));
  values([0, 1, 2, 3, 6].map((n) => M.ballSize(n)), [1, 5, 17, 53, 1457]);
  // ping-pong
  near(M.tOf(M.ELL_STAR), Math.SQRT1_2, 1e-12);
  near(M.commTrace(Math.SQRT1_2), -2, 1e-9);
  ok([2.0, 2.6, 3.4].every((l) => Math.abs(M.commTrace(M.tOf(l))) > 2.0001), 'beyond the threshold the commutator is hyperbolic');
  for (const l of [1.4, 2.4, 3.3]) near(M.hypDist(M.orbitPoint([2], M.tOf(l))), l, 1e-9);
  let pp = true, distinct = true;
  for (const l of [1.8, 2.4, 3.2]) {
    const t = M.tOf(l), pts = [];
    for (const w of W6) { const z = M.orbitPoint(w, t); pts.push(z); if (w.length && !M.inRegion(z, w[0], t)) pp = false; if (w.length && [0, 1, 2, 3].some((x) => x !== w[0] && M.inRegion(z, x, t))) pp = false; }
    // pseudo-hyperbolic distance |z - w| / |1 - conj(z) w|, which does not shrink near the boundary circle
    if (l < 3) { let mind = Infinity; for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) { const [a, b] = pts[i], [c, d] = pts[j], num = Math.hypot(a - c, b - d), den = Math.hypot(1 - (a * c + b * d), -(a * d - b * c)); mind = Math.min(mind, num / den); } if (!(mind > 1e-3)) distinct = false; }
  }
  ok(pp, 'ping-pong: for l > 2 ln(1 + sqrt 2) every reduced word of length <= 6 sends 0 into the cap of its first letter only');
  ok(distinct, 'the 1457 reduced words of length <= 6 give 1457 distinct orbit points');
  ok(M.pingPongOK(1.77) && !M.pingPongOK(1.75) && Math.abs(M.halfAngle(M.tOf(M.ELL_STAR)) - Math.PI / 4) < 1e-12, 'the caps are disjoint exactly when the half-angle acos(t) is below 45 degrees');
  { let tri = true; for (const w of W6) { const d = M.hypDist(M.orbitPoint(w, M.tOf(2.4))); if (d > w.length * 2.4 + 1e-9 || (w.length && d < 1e-6)) tri = false; } ok(tri, 'd(0, w.0) <= |w| l and is positive for w != 1'); }

  // 2. Todd-Coxeter
  values([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => M.toddCoxeter(M.PRES.dihedral(n)).order), [4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24]);
  values([2, 3, 4, 5].map((k) => M.toddCoxeter(M.PRES.triangle(k)).order), [2, 3, 4, 5].map((k) => M.vonDyckOrder(2, 3, k)));
  values([2, 3, 4, 5].map((k) => M.vonDyckOrder(2, 3, k)), [6, 12, 24, 60]);
  ok(M.toddCoxeter(M.PRES.trivial()).order === 1, 'xyx^-1 = y^2, yxy^-1 = x^2 presents the trivial group');
  ok(!M.toddCoxeter(M.PRES.triangle(6), 300).complete && M.vonDyckOrder(2, 3, 6) === Infinity, 'the (2,3,6) enumeration does not close: the wallpaper group p6 is infinite');
  let perm = true, relOK = true;
  for (const rels of [M.PRES.dihedral(7), M.PRES.triangle(3), M.PRES.triangle(4), M.PRES.triangle(5)]) {
    const tc = M.toddCoxeter(rels), R = tc.reps, idx = new Map(R.map((c, i) => [c, i]));
    for (let x = 0; x < 4; x++) { const img = R.map((c) => idx.get(tc.find(tc.tab[c][x]))); if (new Set(img).size !== R.length || img.some((j) => j === undefined)) perm = false; R.forEach((c) => { if (tc.find(tc.tab[tc.find(tc.tab[c][x])][x ^ 1]) !== c) perm = false; }); }
    for (const c of R) for (const r of rels) { let v = c; for (const x of r) v = tc.find(tc.tab[v][x]); if (v !== c) relOK = false; }
  }
  ok(perm, 'each column of a finished coset table is a permutation, inverse to the column of the inverse generator');
  ok(relOK, 'every relator traced from every coset returns to it');
  let hom = true, inj = true, uni = true;
  for (const [kind, n, k] of [[0, 3, 0], [0, 6, 0], [0, 11, 0], [1, 0, 2], [1, 0, 3], [1, 0, 4], [1, 0, 5]]) {
    const C = M.cayley(kind, n, k), G = C.G, q = [0.31, -0.52, 0.79];
    for (const r of C.rels) if (M.dist3(M.placeWord(G, r, q), q) > 1e-9) hom = false;
    const P = C.tc.reps.map((c) => M.placeWord(G, C.tc.word[c], G.p0));
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) if (M.dist3(P[i], P[j]) < 1e-6) inj = false;
    const idx = new Map(C.tc.reps.map((c, i) => [c, i])), L = C.edges.map((e) => M.dist3(P[idx.get(e.a)], P[idx.get(e.b)]));
    if (Math.max(...L) - Math.min(...L) > 1e-6) uni = false;
  }
  ok(hom, 'the rotation models satisfy the relators: s^2 = r^n = (sr)^2 = 1 and s^2 = t^3 = (st)^k = 1');
  ok(inj, 'the orbit of the base point has |G| distinct points (the action is faithful and the stabilizer trivial)');
  ok(uni, 'at the default base point all edges of the Cayley graph have equal length');
  values([3, 5, 8, 12].map((n) => M.eulerChar(M.cayley(0, n, 0))).concat([2, 3, 4, 5].map((k) => M.eulerChar(M.cayley(1, 0, k)))), [2, 2, 2, 2, 2, 2, 2, 2]);
  values([3, 4, 5].map((k) => M.cayley(1, 0, k).faces.length), [4 + 4, 8 + 6, 20 + 12]);

  // 3. Stallings folding
  const SG = M.SUBS.map((g) => M.stallings(g));
  values(SG.map((q) => q.rank), [3, 4, 3, 1, 3, 2]);
  ok(SG.map((q) => q.index).join() === '2,3,Infinity,Infinity,Infinity,1', 'indices 2, 3, infinite, infinite, infinite, 1');
  ok(SG.every((q) => !q.covering || q.rank === M.schreierRank(q.index)), 'Schreier: rank = 1 + n for every finite-index subgroup of F2');
  const expA = (w) => w.reduce((s, x) => s + (x === 0 ? 1 : x === 1 ? -1 : 0), 0);
  const isPowComm = (w) => { const c = [0, 2, 1, 3], ci = M.invWord(c); if (!w.length) return true; const u = w.length % 4 ? null : w; if (!u) return false; const blk = u.slice(0, 4).join(); if (blk !== c.join() && blk !== ci.join()) return false; for (let i = 0; i < u.length; i += 4) if (u.slice(i, i + 4).join() !== blk) return false; return true; };
  let mem = true;
  for (const w of W6) {
    if (M.readWord(SG[0], w).inH !== (w.length % 2 === 0)) mem = false;
    if (M.readWord(SG[1], w).inH !== (((expA(w) % 3) + 3) % 3 === 0)) mem = false;
    if (!M.readWord(SG[5], w).inH) mem = false;
    if (M.readWord(SG[3], w).inH !== isPowComm(w)) mem = false;
  }
  ok(mem, 'membership: even length (H0), a-exponent divisible by 3 (H1), everything (H5), powers of [a,b] (H3), over all 1457 words');
  let gens = true;
  SG.forEach((q, i) => { const g = M.SUBS[i]; for (const u of g) for (const v of g) for (const e of [[1, 1], [1, -1], [-1, 1]]) { const w = (e[0] > 0 ? u : M.invWord(u)).concat(e[1] > 0 ? v : M.invWord(v)); if (!M.readWord(q, w).inH) gens = false; } });
  ok(gens, 'products of two generators and their inverses always read closed paths');
  { const A = M.stallings(['aa', 'ab', 'ba'].map(M.parse)), B = M.stallings(['aa', 'aB', 'ab', 'bb'].map(M.parse)); ok(A.V === B.V && A.Ecount === B.Ecount && W6.every((w) => M.readWord(A, w).inH === M.readWord(B, w).inH), 'two generating sets of the even-length subgroup fold to the same graph'); }
  values([1, 2, 3, 4, 5].map((n) => M.hallCount(n)), [1, 3, 13, 71, 461]);
  values([1, 2, 3].map((n) => M.hallCount(n, 3)), [1, 7, 97]);
};
