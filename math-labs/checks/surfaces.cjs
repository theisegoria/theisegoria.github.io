// Surfaces. Polygon words: the classical words have the classical Euler characteristics and orientability; every
// reduction (random words included) ends in normal form with chi and orientability unchanged at every step, and each
// cut-and-paste move is checked algebraically: with random 2x2 matrices for the letters, and the glued letter's value
// forced by the piece that is cut off, the boundary products before and after have the same trace (they are conjugate).
// The rigid motions map the glued edge onto its partner and turn the piece over exactly when the surface is
// non-orientable there. Subdivision: Catmull-Clark counts follow V' = V + E + F, E' = 2E + 4F, F' = 4F and keep
// V - E + F = 2 - 2g; the angle defects of the triangulation add up to 2 pi chi (Descartes). Connected sums: marching
// tetrahedra recover chi = 0 for a torus, 2 for a sphere, -2 for two fused tori and 0 for a sphere fused to a torus;
// the Klein bottle immersion satisfies its identification, its two halves are Moebius bands with chi = 0.
module.exports = (M, { ok, near }) => {
  const W = (s) => M.parseWord(s).word;
  // 1. invariants of classical words
  const cases = [["aa'", 2, true], ['aa', 1, false], ["aba'b'", 0, true], ["abab'", 0, false], ['aabb', 0, false], ['abab', 1, false],
    ["abca'b'c'", 0, true], ['abcabc', 1, false], ["aba'b'cdc'd'", -2, true], ["abcda'b'c'd'", -2, true], ['aabbcc', -1, false], ["aba'b'cc", -1, false]];
  for (const [w, chi, or] of cases) { const I = M.wordInfo(W(w)); ok(I.chi === chi && I.orientable === or, `${w}: chi ${I.chi}, orientable ${I.orientable}`); }
  ok(M.parseWord('ab').error === 'count' && M.parseWord('a2a').error === 'char' && M.parseWord("aBab").word[1][1] === -1, 'parser rejects bad words and reads capitals as inverses');
  ok(M.wEq(W("a^{-1}b⁻¹ab"), W("a'b'ab")), 'the three ways of writing an inverse agree');

  // 2. reductions
  let rs = 12345; const rnd = () => (rs = (rs * 1103515245 + 12345) % 2147483648) / 2147483648;
  const randWord = (k) => { const arr = []; for (const l of 'abcdefgh'.slice(0, k)) arr.push([l, rnd() < 0.5 ? 1 : -1], [l, rnd() < 0.5 ? 1 : -1]); for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
  // random 2x2 matrices
  const mm = (A, B) => [A[0] * B[0] + A[1] * B[2], A[0] * B[1] + A[1] * B[3], A[2] * B[0] + A[3] * B[2], A[2] * B[1] + A[3] * B[3]];
  const minv = (A) => { const d = A[0] * A[3] - A[1] * A[2]; return [A[3] / d, -A[1] / d, -A[2] / d, A[0] / d]; };
  const prod = (w, val) => w.reduce((P, [l, e]) => mm(P, e > 0 ? val[l] : minv(val[l])), [1, 0, 0, 1]);
  const randMat = () => { for (;;) { const A = [rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1]; if (Math.abs(A[0] * A[3] - A[1] * A[2]) > 0.2) return A; } };
  let moves = 0, traceErr = 0, bad = 0, flipErr = 0;
  for (let t = 0; t < 400; t++) {
    const w = randWord(1 + Math.floor(rnd() * 6)), I = M.wordInfo(w), r = M.reduce(w);
    const F = M.wordInfo(r.final);
    if (F.chi !== I.chi || F.orientable !== I.orientable || !M.isNormal(r.final)) bad++;
    for (const m of r.moves) {
      moves++;
      const A = M.wordInfo(m.after); if (A.chi !== I.chi || A.orientable !== I.orientable) bad++;
      if (m.kind === 'cancel') { if (m.after.length !== m.before.length - 2) bad++; continue; }
      if (m.after.length !== m.before.length) bad++;
      // values: every letter but g random; the cut c is the product along piece A; g is forced by piece A
      const n = m.before.length, val = {}; for (const [l] of m.before) val[l] = randMat();
      const wr = M.wrot(m.before, m.i), Apath = wr.slice(0, m.len), ia = Apath.findIndex((x) => x[0] === m.g);
      // solve Apath = c for g: Apath = X g^e Y, so g^e = X^-1 c Y^-1 with c random
      const c = randMat(), X = prod(Apath.slice(0, ia), val), Y = prod(Apath.slice(ia + 1), val);
      let ge = mm(mm(minv(X), c), minv(Y)); if (Apath[ia][1] < 0) ge = minv(ge); val[m.g] = ge;
      const before = prod(m.before, val), afterVal = { ...val, [m.g]: c };
      const after = prod(m.after, afterVal);
      traceErr = Math.max(traceErr, Math.abs(before[0] + before[3] - after[0] - after[3]) / (1 + Math.abs(before[0] + before[3])));
      // the rigid motion takes the arrow of g in piece A onto its partner, turned over exactly when the copies agree
      const C = M.polyCorners(n, 1), se = (k) => (m.before[k][1] > 0 ? [C[k], C[(k + 1) % n]] : [C[(k + 1) % n], C[k]]);
      const [PA, QA] = se(m.gA), [PB, QB] = se(m.gB), mo = M.motion(PA, QA, PB, QB, m.flip);
      const p1 = mo(PA, 1), q1 = mo(QA, 1);
      if (Math.hypot(p1[0] - PB[0], p1[1] - PB[1]) > 1e-9 || Math.hypot(q1[0] - QB[0], q1[1] - QB[1]) > 1e-9) flipErr++;
      // the moved piece lies on the far side of the glued edge from the rest of the polygon
      const idxA = Array.from({ length: m.len + 1 }, (_, s) => (m.i + s) % n), cA = idxA.map((k) => mo(C[k], 1)).reduce((s, p) => [s[0] + p[0] / idxA.length, s[1] + p[1] / idxA.length], [0, 0]);
      const side = (p) => (QB[0] - PB[0]) * (p[1] - PB[1]) - (QB[1] - PB[1]) * (p[0] - PB[0]);
      if (side(cA) * side([0, 0]) >= 0) flipErr++;
    }
  }
  ok(bad === 0 && moves > 300, `random reductions: ${moves} moves, ${bad} failures`);
  ok(traceErr < 1e-9, `every cut and paste preserves the boundary product up to conjugacy (trace error ${traceErr})`);
  ok(flipErr === 0, `rigid motions glue the piece outside, flipping exactly when needed (${flipErr} failures)`);
  { const r = M.reduce(W("aba'b'cc")); ok(M.isNormal(r.final) && r.final.every(([l], i) => r.final[i ^ 1][0] === l) && r.moves.some((m) => m.kind === 'trade'), 'torus # RP2 becomes three cross-caps'); }
  { const r = M.reduce(W("abab'")); ok(r.moves.length === 1 && r.moves[0].kind === 'cap' && r.moves[0].flip && M.wordInfo(r.final).V === 1, 'the Klein bottle word needs one flipped cut to become two cross-caps'); }
  { const r = M.reduce(W("abcda'b'c'd'")); ok(r.final.length === 8 && M.blockParse(M.wrot(r.final, M.bestRot(r.final))).blocks.every((b) => b[0] === 'h'), 'the octagon with opposite sides glued is two handles'); }
  for (const [chi, or] of [[2, true], [0, true], [-4, true], [1, false], [-3, false]]) { const N = M.normalForm(chi, or), I = M.wordInfo(N); ok(I.chi === chi && I.orientable === or && M.isNormal(N), `normal form for chi ${chi}`); }

  // 3. subdivision
  for (let g = 0; g <= 3; g++) {
    let m = M.slab(g), c = M.counts(m.F, m.P.length);
    ok(c.chi === 2 - 2 * g && m.F.every((f) => f.length === 4), `slab of genus ${g}: chi ${c.chi}`);
    for (let l = 1; l <= 3; l++) {
      const pred = M.ccNext(c); m = M.catmull(m); c = M.counts(m.F, m.P.length);
      ok(c.V === pred.V && c.E === pred.E && c.F === pred.F && c.chi === 2 - 2 * g, `Catmull-Clark level ${l}, genus ${g}`);
      const tc = M.counts(M.triangulate(m.F), m.P.length); ok(tc.E === c.E + c.F && tc.F === 2 * c.F && tc.chi === c.chi, 'triangulating adds one edge and one face per square');
      if (l <= 2) near(M.defects(m.P, M.triangulate(m.F)).total, 2 * Math.PI * (2 - 2 * g), 1e-8);
    }
  }
  { const cube = M.slab(0), d = M.defects(cube.P, M.triangulate(cube.F)); d.def.forEach((x) => near(x, Math.PI / 2, 1e-12)); }

  // 4. connected sums by marching tetrahedra
  const topo = (F, box, h = 0.08) => { const P = M.polygonize(F, box, h); return M.meshTopology(P.nV, P.tri); };
  { const t = topo(M.fTorus(0), [[-1.6, 1.6], [-1.6, 1.6], [-0.6, 0.6]]); ok(t.chi === 0 && t.components === 1, `torus mesh chi ${t.chi}`); }
  { const t = topo(M.fSphere(0), [[-1.1, 1.1], [-1.1, 1.1], [-1.1, 1.1]]); ok(t.chi === 2 && t.components === 1, `sphere mesh chi ${t.chi}`); }
  for (const [pair, chiJ, chiS] of [[0, -2, 0], [1, 0, 2]]) {
    const j = M.fuseGap(pair);
    const a = M.pairSetup(pair, Math.max(0, j - 0.12)), b = M.pairSetup(pair, Math.min(1, j + 0.12));
    const ta = topo(a.F, a.box), tb = topo(b.F, b.box);
    ok(ta.components === 1 && ta.chi === chiJ, `joined pair ${pair}: chi ${ta.chi}`);
    ok(tb.components === 2 && tb.chi === chiS, `separate pair ${pair}: chi ${tb.chi} = chi(M) + chi(N)`);
    const S1 = M.pairSetup(pair, j - 1e-6), S2 = M.pairSetup(pair, j + 1e-6), mid = (S) => (S.cA + (pair === 1 ? M.SR : M.TR + M.Tr) + S.cB - (M.TR + M.Tr)) / 2;
    ok(S1.F(mid(S1), 0, 0) < 0 && S2.F(mid(S2), 0, 0) > 0, 'the neck opens at the computed separation');
  }

  // 5. the Klein bottle and its two Moebius bands
  for (let i = 0; i <= 20; i++) { const v = (2 * Math.PI * i) / 20, p = M.klein(0, v), q = M.klein(Math.PI, Math.PI - v); near(Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]), 0, 1e-12); }
  for (let i = 1; i < 10; i++) { const u = (Math.PI * i) / 10, v = 0.7 * i, p = M.klein(u, v), q = M.klein(u, -v); near(p[0], q[0], 1e-12); near(p[2], -q[2], 1e-12); }
  { const K = M.kleinGridChi(24, 32, false), H = M.kleinGridChi(24, 32, true); ok(K.chi === 0 && H.chi === 0 && K.F === 2 * H.F, `Klein grid chi ${K.chi}, Moebius half chi ${H.chi}`); }
  ok(M.wordInfo(W('aabb')).chi === 1 + 1 - 2 && M.wordInfo(W("aba'b'cdc'd'")).chi === 0 + 0 - 2, 'concatenated words: chi(M # N) = chi(M) + chi(N) - 2');
};
