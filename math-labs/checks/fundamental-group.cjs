// The fundamental group and covering spaces. (1) Reading a loop in the twice-punctured plane by the order in which it crosses
// the two cuts gives back the word it was built from, and the exponent sums of that word equal the winding numbers computed
// independently from accumulated angles, also after arbitrary pulls of the loop, including pulls across a hole. The
// commutator has winding numbers (0, 0) and a non-empty reduced word. Free reduction: w w^{-1} reduces to e, there are
// 4 * 3^(n-1) reduced words of length n, and the closed walks of length 2m on the 4-valent tree number 1, 4, 28, 232, 2092
// (OEIS A035610), all checked by brute force. (2) Path lifting through the angle increments of e^{2 pi i phi} recovers phi,
// and the lift ends at the degree n for every stage s of the homotopy. (3) Torus: lattice lifts end at the exponent sums for
// every s, ab and ba meet, the commutator closes. Figure-eight: retracting cancelling pairs keeps the endpoint fixed and
// continuous, ends with the reduced walk, ab and ba end at different vertices, and the tree drawing is injective on
// reduced words up to length 5.
module.exports = (M, { ok, near, values }) => {
  const words = (n) => { let out = ['']; for (let k = 0; k < n; k++) out = out.flatMap((w) => [...'aAbB'].map((c) => w + c)); return out; };

  // 1. the punctured plane: building a loop from a word and reading it back
  for (const w of [...M.W1, 'A', 'B', 'bbA', 'abAB'.repeat(2), 'aBAb', 'AAABBB']) {
    const pts = M.loopFromWord(w), raw = M.crossWord(pts);
    ok(raw === w, `the loop built from ${w || 'e'} reads back as ${raw || 'e'}`);
    const [p, q] = M.abel(w);
    near(M.winding(pts, M.HOLES[0]), p, 1e-9); near(M.winding(pts, M.HOLES[1]), q, 1e-9);
    ok(M.minDist(pts, M.HOLES[0]) > 0.3 && M.minDist(pts, M.HOLES[1]) > 0.3, 'the built loops stay clear of the holes');
  }
  const com = M.loopFromWord('abAB');
  ok(Math.abs(M.winding(com, M.HOLES[0])) < 1e-9 && Math.abs(M.winding(com, M.HOLES[1])) < 1e-9 && M.reduce(M.crossWord(com)) === 'abAB', 'the commutator winds 0 times about each hole yet is not trivial');
  ok(M.reduce(M.crossWord(M.loopFromWord('ab'))) !== M.reduce(M.crossWord(M.loopFromWord('ba'))), 'ab and ba are different classes');
  // pulls: the cut word and the angle winding always agree; a pull across p changes the class
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  let changed = 0, kept = 0;
  for (const w of M.W1) {
    let pts = M.loopFromWord(w);
    const idx = M.handleIdx();
    for (let k = 0; k < 40; k++) {
      const i = idx[Math.floor(rnd() * idx.length)];
      pts = M.deform(pts, i, (rnd() - 0.5) * 0.9, (rnd() - 0.5) * 0.9);
      if (Math.min(M.minDist(pts, M.HOLES[0]), M.minDist(pts, M.HOLES[1])) < 1e-3) continue;
      const red = M.reduce(M.crossWord(pts)), [p, q] = M.abel(red);
      near(M.winding(pts, M.HOLES[0]), p, 1e-7); near(M.winding(pts, M.HOLES[1]), q, 1e-7);
      if (red === M.reduce(w)) kept++; else changed++;
    }
  }
  ok(kept > 0 && changed > 0, 'random pulls both keep and change classes, and the two readings always agree');
  {
    const pts = M.loopFromWord('a'); let top = 0; pts.forEach((p, j) => { if (p[1] > pts[top][1]) top = j; });
    const pulled = M.deform(pts, top, 0, -1.3);
    ok(M.reduce(M.crossWord(pulled)) === '' && Math.abs(M.winding(pulled, M.HOLES[0])) < 1e-9, 'pulling the loop a across p makes it trivial');
    const small = M.deform(pts, top, 0.2, 0.3);
    ok(M.reduce(M.crossWord(small)) === 'a', 'a pull that avoids the hole keeps the class a');
  }

  // free reduction and counts on the tree
  for (const w of words(4)) ok(M.reduce(w + M.invWord(w)) === '' && M.reduce(M.reduce(w)) === M.reduce(w), 'w w^{-1} = e, and reduction is idempotent');
  for (let n = 1; n <= 6; n++) { const s = new Set(words(n).map(M.reduce).filter((r) => r.length === n)); ok(s.size === M.reducedCount(n), `${M.reducedCount(n)} reduced words of length ${n}`); }
  values([0, 1, 2, 3, 4].map((m) => words(2 * m).filter((w) => M.reduce(w) === '').length), [1, 4, 28, 232, 2092]);

  // 2. the helix: path lifting recovers phi, and the endpoint is the degree for every s
  for (const n of [-3, -1, 0, 1, 2, 3]) for (const A of [0, 0.25, 0.6]) for (const s of [0, 0.4, 1]) {
    const lift = M.liftByAngles(n, A, s, 800);
    let err = 0; lift.forEach((y, k) => { err = Math.max(err, Math.abs(y - M.phi(n, A, s, k / 800))); });
    ok(err < 1e-9, `lifting by angles recovers phi (n ${n}, A ${A}, s ${s})`);
    near(lift[800], n, 1e-9);
  }
  near(M.phi(2, 0.3, 0, 0.5) - M.phi(2, 0.3, 1, 0.5), 0.3 * Math.sin(2 * Math.PI), 1e-12);
  { const h = 1e-6; near((M.phi(1, 0.35, 0.2, 0.3 + h) - M.phi(1, 0.35, 0.2, 0.3 - h)) / (2 * h), M.dphi(1, 0.35, 0.2, 0.3), 1e-6); ok(M.dphi(1, 0.35, 0, 0.25) < 0, 'with A = 0.35 the degree-1 loop runs backwards for a while'); }

  // 3. torus: lattice lifts
  for (const w of [...M.W3, 'a', 'aaB', 'bbbA']) for (const s of [0, 0.3, 0.75, 1]) {
    values(M.latticeAt(w, s, 0).map((x) => Math.round(x * 1e9) / 1e9 + 0), [0, 0]);
    const e = M.latticeAt(w, s, 1), [p, q] = M.abel(w); near(e[0], p, 1e-12); near(e[1], q, 1e-12);
  }
  values(M.latticeAt('ab', 0, 1), Array.from(M.latticeAt('ba', 0, 1)));
  ok(Math.hypot(...M.latticeAt('ab', 0, 0.5)) > 0.99 && M.latticeAt('ab', 0, 0.5)[1] === 0 && M.latticeAt('ba', 0, 0.5)[0] === 0, 'ab and ba take different routes to (1, 1)');
  { const t = M.torusAt(0.3, 0.7, 0), R = Math.hypot(t[0], t[1]); near((R - 1.55) ** 2 + (t[2] - 0.95) ** 2, 0.62 ** 2, 1e-12); }

  // figure-eight: the tree walk under the retraction homotopy
  for (const w of [...M.W3, 'aAbB', 'abBAba', 'aabBBbAA', 'baB']) {
    const end = M.treeEnd(w), redLen = M.reduce(w).length;
    let prevEnd = null;
    for (const s of [0, 0.2, 0.5, 0.8, 1]) {
      const sm = M.sampleMoves(M.treeMoves(w, s)), last = sm[sm.length - 1].tr;
      near(last[0], end[0], 1e-12); near(last[1], end[1], 1e-12);
      let jump = 0; for (let i = 1; i < sm.length; i++) jump = Math.max(jump, Math.hypot(sm[i].tr[0] - sm[i - 1].tr[0], sm[i].tr[1] - sm[i - 1].tr[1]), Math.hypot(sm[i].f8[0] - sm[i - 1].f8[0], sm[i].f8[1] - sm[i - 1].f8[1]));
      ok(jump < 0.13, `the walk for ${w} at s = ${s} is continuous`);
      prevEnd = last;
    }
    near(M.sampleMoves(M.treeMoves(w, 1)).at(-1).c, redLen, 1e-12);
    near(M.sampleMoves(M.treeMoves(w, 0)).at(-1).c, w.length, 1e-12);
    ok(prevEnd !== null, 'walk sampled');
  }
  { const e1 = M.treeEnd('ab'), e2 = M.treeEnd('ba'), e3 = M.treeEnd('abAB'); ok(Math.hypot(e1[0] - e2[0], e1[1] - e2[1]) > 0.1 && Math.hypot(e3[0], e3[1]) > 0.1, 'on the tree ab and ba end apart and the commutator does not close'); }
  const verts = new Map();
  for (let n = 0; n <= 5; n++) for (const w of new Set(words(n).map(M.reduce))) { const e = M.treeEnd(w); verts.set(`${e[0].toFixed(9)},${e[1].toFixed(9)}`, w); }
  ok(verts.size === 1 + [1, 2, 3, 4, 5].reduce((s, n) => s + M.reducedCount(n), 0), 'distinct reduced words of length at most 5 sit at distinct vertices');
  { const pl = M.pairLevels('abBA'); values(pl.level, [2, 1, 1, 2]); values(pl.partner, [3, 2, 1, 0]); ok(M.pairLevels('abAB').Lm === 0, 'the commutator has no cancelling pair'); }
};
