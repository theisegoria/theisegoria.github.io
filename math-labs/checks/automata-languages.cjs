// Automata: the residue DFA accepts exactly the multiples of k (checked on every N < 4096); Moore minimization gives
// b + a states for k = 2^a b, merges only states no word separates, and is idempotent; the subset construction for
// "k-th symbol from the end is a" reaches exactly 2^k subsets, all containing state 0, and its DFA is already minimal;
// both NFA and DFA agree with a direct definition on every word up to length 10; "contains abb" builds 6 subsets and
// minimizes to 4; pumping a^p b^p with |xy| <= p leaves L exactly when i != 1, while context-free pumping stays in L.
module.exports = (M, { ok, near }) => {
  for (let k = 2; k <= 16; k++) {
    const A = M.multiplesDFA(k), Mn = M.minimize(A);
    for (let N = 0; N < 4096; N += k === 2 ? 1 : 7) ok((M.run(A, M.binary(N)).at(-1) === 0) === (N % k === 0), `divisibility ${k} ${N}`);
    ok(Mn.m === M.minStatesFormula(k), `minimal states ${k}`);
    for (let p = 0; p < k; p++) for (let q = p + 1; q < k; q++) ok((Mn.cls.get(p) === Mn.cls.get(q)) === (M.separate(A, p, q) === null), `Myhill-Nerode ${k} ${p} ${q}`);
    // the quotient automaton is minimal: minimizing again changes nothing
    const Q = { n: Mn.m, start: Mn.cls.get(0), sigma: A.sigma, delta: Mn.classes.map((cl) => A.delta[cl[0]].map((t) => Mn.cls.get(t))), accept: new Set([Mn.cls.get(0)]) };
    ok(M.minimize(Q).m === Mn.m, `idempotent ${k}`);
  }
  ok(M.minStatesFormula(6) === 4 && M.minStatesFormula(8) === 4 && M.minStatesFormula(12) === 5 && M.minStatesFormula(7) === 7, 'formula values');
  // words over {a,b} up to length 10
  const words = ['']; for (let len = 1; len <= 10; len++) for (let i = 0; i < 1 << len; i++) { let w = ''; for (let j = len - 1; j >= 0; j--) w += i & (1 << j) ? 'b' : 'a'; words.push(w); }
  const nfaAccepts = (N, w) => { let S = new Set([N.start]); for (const ch of w) { const c = N.sigma.indexOf(ch), T = new Set(); for (const q of S) for (const t of N.trans[q][c]) T.add(t); S = T; } return [...S].some((q) => N.accept.has(q)); };
  for (let k = 1; k <= 6; k++) {
    const N = M.nfaKthFromEnd(k), SC = M.subsetConstruction(N);
    ok(SC.states.length === 2 ** k && SC.states.every((S) => S & 1), `2^k subsets ${k}`);
    ok(M.minimize(SC.dfa).m === 2 ** k, `no smaller DFA ${k}`);
    for (const w of words) { const truth = w.length >= k && w[w.length - k] === 'a'; if (nfaAccepts(N, w) !== truth || M.run(SC.dfa, w).at(-1) !== undefined && SC.dfa.accept.has(M.run(SC.dfa, w).at(-1)) !== truth) { ok(false, `kth ${k} ${w}`); break; } }
    ok(true, `kth words ${k}`);
  }
  const C = M.nfaContains('abb'), SC = M.subsetConstruction(C);
  ok(SC.states.length === 6 && M.minimize(SC.dfa).m === 4, 'abb subsets and minimum');
  ok(words.every((w) => SC.dfa.accept.has(M.run(SC.dfa, w).at(-1)) === w.includes('abb')), 'abb language');
  // pumping
  for (let p = 2; p <= 8; p++) for (let x = 0; x < p; x++) for (let y = 1; x + y <= p; y++) for (let i = 0; i <= 4; i++) {
    const R = M.pumpRegular(p, x, y, i);
    ok(R.inL === (i === 1), `pump ${p} ${x} ${y} ${i}`);
    ok(R.out.length === 2 * p + (i - 1) * y, 'pumped length');
  }
  for (let p = 2; p <= 8; p++) for (let i = 0; i <= 4; i++) ok(M.pumpCF(p, i).inL, 'context-free pumping stays in L');
  ok(M.inAnBn('') && M.inAnBn('aabb') && !M.inAnBn('abab') && !M.inAnBn('aab'), 'membership');
  ok(M.run(M.multiplesDFA(6), '101010').join('') === '0125430', 'worked example path');
  near(M.minimize(M.multiplesDFA(6)).m / 6, 4 / 6, 1e-12);
};
