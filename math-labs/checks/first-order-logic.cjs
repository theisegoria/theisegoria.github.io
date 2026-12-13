// Mathematical logic: first-order logic, completeness and compactness. (1) Tarski's truth definition: for each two-quantifier
// sentence, the table reading (inner quantifier on rows, outer on the column of verdicts) agrees with the recursive
// definition on every directed graph with up to 3 vertices, and the number of graphs on n labeled vertices (loops allowed)
// satisfying each sentence matches its closed form: (2^n - 1)^n for "every vertex has an out-neighbor",
// 2^(n^2) - (2^n - 1)^n for a universal sink, 2^(n(n+1)/2) symmetric relations, 3^C(n,2) 2^n total ones,
// 2^(n^2) - (2^n - 2)^n with a source. The quantifier swap is strict: forall-exists holds in the directed cycle while
// exists-forall fails. (2) Compactness: the fragment T_n holds in the finite model exactly when c > n, in both readings, so
// every fragment has a model and none of them works for all n; the limit windows put c above every numeral, keep a
// predecessor for every nonzero element, keep a and b in different components with degrees 1 and 2. (3) The tableau:
// the four valid presets close, the two invalid ones end with an open finished branch whose structure falsifies the
// sentence, the quantifier swap never finishes, and on 400 random propositional formulas the tableau closes exactly when
// the truth table says the formula is valid, every open finished branch giving a falsifying valuation.
module.exports = (M, { ok, near, values }) => {
  const { At, Not, And, Or, Imp, All, Ex } = M;

  // 1. Tarski: table reading = recursive definition, on all graphs with n <= 3
  let agree = 0;
  for (const n of [1, 2, 3]) for (const g of M.allGraphs(n)) for (const phi of M.PH1) {
    if (M.evalTwo(g, phi).value !== M.sat(M.graphM(g), phi)) { ok(false, 'table reading disagrees with the truth definition'); return; }
    agree++;
  }
  ok(agree === M.PH1.length * (2 + 16 + 512), 'table reading agrees with the truth definition on every graph with up to 3 vertices');
  for (const n of [1, 2, 3]) {
    values(M.PH1.slice(0, 5).map((p) => M.countModels(p, n)), [(2 ** n - 1) ** n, 2 ** (n * n) - (2 ** n - 1) ** n, 2 ** (n * (n + 1) / 2), 3 ** (n * (n - 1) / 2) * 2 ** n, 2 ** (n * n) - (2 ** n - 2) ** n]);
  }
  ok(M.countModels(M.PH1[5], 2) === 0 && M.countModels(M.PH1[5], 1) === 0, 'no graph on 1 or 2 vertices has a one-way edge out of every vertex');
  for (const n of [3, 4, 5, 6]) {
    const cyc = M.presetAdj(0, n);
    ok(M.evalTwo(cyc, M.PH1[0]).value && !M.evalTwo(cyc, M.PH1[1]).value, `forall-exists holds and exists-forall fails in the directed ${n}-cycle`);
  }
  // exists-forall always implies forall-exists, checked on every graph with 3 vertices
  let imp = true; for (const g of M.allGraphs(3)) if (M.sat(M.graphM(g), M.Ex('y', M.All('x', At('E', 'x', 'y')))) && !M.sat(M.graphM(g), M.All('x', M.Ex('y', At('E', 'x', 'y'))))) imp = false;
  ok(imp, 'exists y forall x E(x,y) implies forall x exists y E(x,y) in every 3-vertex graph');

  // 2. compactness
  for (const mode of [0, 1]) for (let n = 1; n <= 30; n++) {
    ok(M.leastModel(mode, n) === n + 1, `the least model of T_${n} has c = ${n + 1} (mode ${mode})`);
    ok(!M.fragmentHolds(mode, n, n) && M.fragmentHolds(mode, n, n + 7), `T_${n}: c = n fails, c = n + 7 works`);
    ok(M.trueCount(mode, n, 5) === Math.min(n, 4), `with c = 5, exactly min(n, 4) sentences of T_${n} hold`);
  }
  for (let len = 0; len <= 20; len++) ok(M.pathDist(len) === len, `the path of length ${len} has its ends at distance ${len}`);
  for (const k of [0, 1, 3]) {
    const R = 40, pts = M.limitOrder(k, R), c = [1, 0];
    ok(pts.filter((p) => p[0] === 0).every((p) => M.lessOrder(p, c)), 'every numeral lies below c in N + Z');
    ok(pts.every((p) => (p[0] === 0 && p[1] === 0) || (p[0] > 0 && p[1] === -R) || pts.some((q) => q[0] === p[0] && q[1] === p[1] - 1)), 'every nonzero element has a predecessor');
    // linear: trichotomy and transitivity on a sample
    let lin = true; for (let i = 0; i < pts.length; i += 7) for (let j = 0; j < pts.length; j += 11) { const p = pts[i], q = pts[j]; const s = (M.lessOrder(p, q) ? 1 : 0) + (M.lessOrder(q, p) ? 1 : 0) + (p[0] === q[0] && p[1] === q[1] ? 1 : 0); if (s !== 1) lin = false; }
    ok(lin, 'the order on N + Z x (k + 1) is a linear order');
    const G = M.limitGraph(k, R);
    ok(M.graphDist(G, 'a0', 'b0') === Infinity, 'a and b lie in different components of the limit graph');
    near(M.graphDist(G, 'a0', `a${R}`), R, 1e-9);
    const deg = new Map(G.V.map((x) => [x, 0])); for (const [u, w] of G.Ed) { deg.set(u, deg.get(u) + 1); deg.set(w, deg.get(w) + 1); }
    ok(deg.get('a0') === 1 && deg.get('b0') === 1 && G.V.filter((x) => !/[ab]0$/.test(x) && !x.endsWith(`${R}`)).every((x) => deg.get(x) === 2), 'a and b have degree 1, every interior vertex degree 2');
  }

  // 3. tableaux on the presets
  M.PRE3.forEach((phi, i) => {
    const tb = M.tableau(phi, 60);
    if (M.VALID3[i]) ok(tb.closed && tb.finished, `preset ${i} is valid and its tableau closes`);
    else if (i < 6) {
      const sat = tb.leaves.find((l) => l.st === 'sat');
      ok(tb.finished && !!sat, `preset ${i} ends with a finished open branch`);
      const cm = M.countermodel(tb.branch(sat), phi);
      ok(!M.sat(cm, phi), `the open branch of preset ${i} is a countermodel`);
      ok(cm.dom.length === 2, `the countermodel of preset ${i} has two elements`);
    } else {
      ok(!tb.finished && tb.steps === 60, 'the invalid quantifier swap keeps the search running');
      const id = { dom: [0, 1], I: { R: (x, y) => x === y }, c: {} };
      ok(!M.sat(id, phi), 'yet the identity on two elements is a countermodel');
    }
  });

  // soundness and completeness of the propositional fragment against truth tables
  let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const atoms = ['p', 'q', 'r'];
  const gen = (d) => {
    if (d === 0 || rnd() < 0.25) return At(atoms[Math.floor(rnd() * 3)]);
    const k = Math.floor(rnd() * 4);
    if (k === 0) return Not(gen(d - 1));
    return [And, Or, Imp][k - 1](gen(d - 1), gen(d - 1));
  };
  const valuation = (bits) => ({ dom: [0], I: { p: () => !!(bits & 1), q: () => !!(bits & 2), r: () => !!(bits & 4) }, c: {} });
  let agreeT = 0, validN = 0;
  for (let t = 0; t < 400; t++) {
    const phi = gen(4);
    let valid = true; for (let b = 0; b < 8; b++) if (!M.sat(valuation(b), phi)) valid = false;
    const tb = M.tableau(phi, 400);
    if (!tb.finished) { ok(false, 'a propositional tableau must terminate'); continue; }
    if (tb.closed !== valid) { ok(false, `tableau and truth table disagree on ${M.ser(phi)}`); continue; }
    for (const leaf of tb.leaves.filter((l) => l.st === 'sat')) {
      const lits = tb.branch(leaf).map((l) => l.f).filter((f) => f[0] === 'atom' || (f[0] === 'not' && f[1][0] === 'atom'));
      let bits = 0; for (const f of lits) if (f[0] === 'atom') bits |= 1 << atoms.indexOf(f[1]);
      if (M.sat(valuation(bits), phi)) { ok(false, 'an open branch must give a falsifying valuation'); }
    }
    agreeT++; if (valid) validN++;
  }
  ok(agreeT === 400 && validN > 10 && validN < 390, `the tableau decides validity on 400 random formulas (${validN} valid)`);
  // the drinker sentence needs a nonempty domain: it is false in no one-element structure
  ok([true, false].every((b) => M.sat({ dom: [0], I: { P: () => b }, c: {} }, M.PRE3[3])), 'the drinker sentence holds in both one-element structures');
};
