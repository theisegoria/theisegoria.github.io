// Algorithms: the recursion-tree sum equals the recurrence and the closed forms for merge sort, Karatsuba and Strassen,
// with the master-theorem ratio T(n)/bound converging; edit distances match published values and the LCS identity
// D = m + n - 2 LCS when substitution costs 2, and form a metric; the knapsack table equals brute force over all subsets;
// randomized quicksort's mean equals 2(n+1)H_n - 4n (also the recurrence and the pair sum of 2/(j-i+1)), simulations agree,
// adjacent ranks are always compared, and a sorted input with the first key as pivot costs n(n-1)/2.
module.exports = (M, { ok, near }) => {
  // recursion tree = recurrence, and closed forms
  for (const [a, b, d] of [[2, 2, 1], [3, 2, 1], [7, 2, 2], [1, 2, 0], [4, 3, 1.5], [8, 2, 3]]) for (let k = 0; k <= 9; k++) near(M.masterTotal(a, b, d, k), M.recursive(a, b, d, k), 1e-9 * M.recursive(a, b, d, k));
  for (let k = 1; k <= 12; k++) {
    ok(M.masterTotal(2, 2, 1, k) === (k + 1) * 2 ** k, `merge sort ${k}`);
    ok(M.masterTotal(3, 2, 1, k) === 3 ** (k + 1) - 2 ** (k + 1), `Karatsuba ${k}`);
    near(M.masterTotal(7, 2, 2, k), (7 / 3) * 7 ** k - (4 / 3) * 4 ** k, 1e-12 * 7 ** (k + 1));
    ok(M.masterTotal(1, 2, 0, k) === k + 1, `binary search ${k}`);
  }
  ok(M.masterTotal(3, 2, 1, 6) === 2059 && M.masterTotal(2, 2, 1, 6) === 448, 'worked examples');
  // classification and convergence of T(n)/bound to a constant (case 1 and 3), or (k+1)/k -> 1 (case 2)
  ok(M.classify(2, 2, 1).kase === 2 && M.classify(3, 2, 1).kase === 1 && M.classify(2, 2, 2).kase === 3 && M.classify(1, 2, 0).kase === 2, 'master cases');
  near(M.classify(7, 2, 2).crit, Math.log2(7), 1e-12);
  { const r = (a, b, d, k) => M.masterTotal(a, b, d, k) / M.masterBound(a, b, d, k);
    near(r(3, 2, 1, 40), 3 - 2 * (2 / 3) ** 40, 1e-9); near(r(2, 2, 2, 40), 2, 1e-9); near(r(2, 2, 1, 1000), 1.001, 1e-9); }
  // edit distance: published values
  const ed = (s, t, c = 1) => M.editTable(s, t, c).value;
  ok(ed('kitten', 'sitting') === 3 && ed('sunday', 'saturday') === 3 && ed('intention', 'execution') === 5, 'Levenshtein values');
  ok(ed('intention', 'execution', 2) === 8, 'Jurafsky-Martin distance 8 with substitution cost 2');
  // LCS identity, metric axioms and a valid traceback, on random strings
  const R = M.rng(99), word = (n) => Array.from({ length: n }, () => 'abcd'[Math.floor(R() * 4)]).join('');
  for (let trial = 0; trial < 150; trial++) {
    const s = word(1 + Math.floor(R() * 8)), t = word(1 + Math.floor(R() * 8)), u = word(1 + Math.floor(R() * 8));
    ok(ed(s, t, 2) === s.length + t.length - 2 * M.lcs(s, t), 'LCS identity');
    ok(ed(s, t) === ed(t, s) && ed(s, u) <= ed(s, t) + ed(t, u) && (ed(s, t) === 0) === (s === t), 'metric');
    const E = M.editTable(s, t, 1), cost = E.ops.reduce((acc, o) => acc + (o === 'M' ? 0 : 1), 0);
    ok(cost === E.value && E.path[0][0] === 0 && E.path[0][1] === 0, 'traceback cost');
  }
  // knapsack against brute force over all 2^5 subsets, every capacity
  for (let W = 0; W <= 16; W++) {
    let best = 0;
    for (let mask = 0; mask < 32; mask++) { let w = 0, v = 0; M.ITEMS.forEach((it, i) => { if (mask & (1 << i)) { w += it.w; v += it.v; } }); if (w <= W) best = Math.max(best, v); }
    const K = M.knapsack(M.ITEMS, W);
    ok(K.value === best, `knapsack ${W}`);
    ok(K.take.reduce((acc, i) => acc + M.ITEMS[i - 1].v, 0) === best && K.take.reduce((acc, i) => acc + M.ITEMS[i - 1].w, 0) <= W, 'knapsack traceback');
  }
  ok(M.knapsack(M.ITEMS, 10).value === 14 && M.knapsack(M.ITEMS, 9).value === 12 && M.greedyRatio(M.ITEMS, 9) === 11, 'worked example and greedy failure');
  // quicksort: closed form = recurrence = pair sum
  const C = M.expectedRecurrence(300);
  for (const n of [2, 3, 10, 64, 300]) {
    near(M.expectedComparisons(n), C[n], 1e-9 * n * n);
    let s = 0; for (let d = 1; d < n; d++) s += ((n - d) * 2) / (d + 1);
    near(M.expectedComparisons(n), s, 1e-9 * n * n);
  }
  near(M.expectedComparisons(10), 24.4373015873, 1e-8);
  // simulation of random pivots on random inputs
  for (const n of [32, 128]) {
    const TR = M.trials(n, 0, 0, 1500), Ec = M.expectedComparisons(n);
    ok(Math.abs(TR.mean - Ec) < 4 * TR.sd / Math.sqrt(1500), `simulated mean ${n}`);
    const TR2 = M.trials(n, 1, 0, 600);   // sorted input, random pivot: same law
    ok(Math.abs(TR2.mean - Ec) < 4 * TR2.sd / Math.sqrt(600), `sorted input random pivot ${n}`);
  }
  ok(M.runOnce(100, 1, 1, 1, false).comps === 4950 && M.runOnce(100, 1, 1, 1, false).depth === 99, 'sorted + first pivot is quadratic');
  // adjacent ranks are always compared; ranks 0 and n-1 with probability 2/n
  { let far = 0; const n = 40, R2 = 2000;
    for (let k = 0; k < R2; k++) { const run = M.runOnce(n, 0, 0, 5000 + k, true), seen = new Set(run.pairs.map(([p, q]) => Math.min(p, q) * n + Math.max(p, q)));
      if (k < 50) ok([...Array(n - 1).keys()].every((i) => seen.has(i * n + i + 1)), 'neighbors compared');
      if (seen.has(n - 1)) far++; }
    near(far / R2, 2 / n, 0.02); }
  // lower bound below the mean, and the leading term
  ok(M.log2Factorial(1000) < M.expectedComparisons(1000), 'information bound');
  { const n = 1e5; near((M.expectedComparisons(n) - 2 * n * Math.log(n)) / n, 2 * 0.5772156649 - 4, 1e-3); }
};
