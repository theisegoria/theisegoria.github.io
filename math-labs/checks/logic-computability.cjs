// Checks for the logic and computability models (topics/logic-computability.js): Turing machine runs and busy beavers,
// the diagonal table, Goedel numbering, the halting reductions behind Rice's theorem, the diagonal lemma with strings,
// and the Post correspondence problem.
module.exports = (M, { ok, near }) => {
  const runs = M.MACHINES.map((m) => M.runMachine(m));
  // published busy-beaver values: BB(2) halts after 6 steps with 4 ones, BB(4) after 107 steps with 13 ones
  ok(runs[1].length - 1 === 6 && M.countOnes(runs[1].at(-1).tape) === 4, 'BB(2) = 4 ones in 6 steps');
  ok(runs[2].length - 1 === 107 && M.countOnes(runs[2].at(-1).tape) === 13, 'BB(4) = 13 ones in 107 steps');
  // binary increment adds one: 10111 (23) becomes 11000 (24); unary addition 3 + 2 leaves five 1s
  { const t = runs[0].at(-1).tape, ks = [...t.keys()].sort((a, b) => a - b); ok(parseInt(ks.map((k) => t.get(k)).join(''), 2) === 24, '23 + 1 = 24'); }
  ok(M.countOnes(runs[3].at(-1).tape) === 5, '3 + 2 = 5');
  // the flipped diagonal differs from every row of any table
  for (const seed of [1, 7, 23]) { const tab = M.haltTable(10, seed), d = M.diagonal(tab); ok(tab.every((row, i) => row[i] !== d[i]), 'diagonal differs'); }
  // Goedel numbering: 0 = 0 has number 2^6 3^5 5^6, and decoding inverts coding
  ok(M.godel(['0', '=', '0']) === 243000000n, 'code of 0 = 0');
  for (const f of [['∀', 'x', '(', 'x', '=', 'x', ')'], ['S', '0', '+', 'S', '0', '=', 'S', 'S', '0']]) ok(M.decode(M.godel(f)).join('') === f.join(''), 'decode(code) = formula');
  // the halting instances: four halt, two are certified loops
  ok(M.INSTANCES.slice(0, 4).every((I) => M.haltsWithin(I.m)), 'first four instances halt');
  ok(M.LOOPERS.every((m) => M.certifyLoop(m) && !M.haltsWithin(m, 20000)), 'loopers loop');
  ok(!M.certifyLoop(M.MACHINES[2]), 'a halting machine is never certified as looping');
  // Rice: every nontrivial semantic property reduces halting to P or to its complement; the syntactic and the trivial ones do not
  M.PROPS.forEach((P, i) => {
    const v = M.riceVerdict(i);
    if (P.semantic && !P.trivial) ok(v.direct !== v.comp && (v.direct ? P.inK && !P.inEmpty : !P.inK && P.inEmpty), `reduction for property ${i}`);
    else ok(!v.direct && !v.comp, `no reduction for property ${i}`);
  });
  // M' size: write |x| symbols, then M, then K
  ok(M.primeSize(M.INSTANCES[2]) === 5 + 2 + 1, 'size of M prime');
  // diagonal lemma with strings: G = phi(diag(quote psi)) and diag(psi) = G, for every phi
  for (const P of M.PHIS) {
    const fp = M.fixedPoint(P.phi); ok(fp.ok, 'fixed point');
    ok(M.diagStr(fp.psi) === fp.G && fp.G.startsWith(P.phi.split('(x)')[0]), 'G applies phi');
    ok(fp.G.length < M.quote(fp.G).length, 'a sentence is shorter than its own quotation');
  }
  // Post correspondence: known matches, verified letter by letter, are found as shortest matches
  ok(M.pcpSolve(M.PCP[0]).seq.length === 5, "shortest Sipser match has 5 dominoes"); ok(M.isMatch(M.PCP[0], [1, 0, 2, 1, 3]), "Sipser's match abcaaabc");
  ok(M.spell(M.PCP[0], [1, 0, 2, 1, 3])[0] === 'abcaaabc', 'spelled string');
  ok(M.isMatch(M.PCP[1], [2, 1, 2, 0]) && M.pcpSolve(M.PCP[1]).seq.length === 4, 'three-domino match');
  ok(M.isMatch(M.PCP[2], [1, 0, 0, 2]) && M.pcpSolve(M.PCP[2]).seq.length === 4, 'binary match');
  // every solution the search returns is a genuine match, and no shorter one exists (checked by brute force)
  for (const I of M.PCP.slice(0, 3)) {
    const s = M.pcpSolve(I).seq; ok(M.isMatch(I, s), 'search returns a match');
    let shorter = false; const rec = (seq) => { if (seq.length && M.isMatch(I, seq)) shorter = true; if (seq.length < s.length - 1) for (let i = 0; i < I.tiles.length; i++) rec(seq.concat(i)); }; rec([]); ok(!shorter, 'no shorter match');
  }
  // the last instance has no match: every top is longer, and the consistent search dies out
  ok(M.PCP[3].tiles.every((t) => t[0].length > t[1].length) && M.pcpSolve(M.PCP[3]).dead === true, 'no match exists');
};
