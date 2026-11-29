// Computational complexity: nMax inverts each running time exactly (n^2 at 10^9 gives 31622, 2^n gives 29, n! gives
// 12); DPLL agrees with brute force on small random formulas and its satisfying assignments really satisfy; the sweep
// is easy at alpha = 2 and alpha = 7 and hardest near the threshold, with P(sat) falling through 1/2 between 4 and 5;
// the first-moment bound is ln 2 / ln(8/7) = 5.19; the colouring encoding has 4n + 3m clauses and a colouring is
// proper exactly when its assignment satisfies them; colouring counts match known chromatic polynomials.
module.exports = (M, { ok, near }) => {
  ok(M.nMax(2, 9) === 31622 && M.nMax(3, 9) === 1000 && M.nMax(4, 9) === 29 && M.nMax(5, 9) === 12 && M.nMax(0, 9) === 1e9, 'nMax at 10^9 operations');
  for (const [k, L] of [[1, 6], [1, 12], [5, 20], [4, 30.3], [2, 7.3]]) {
    const n = M.nMax(k, L), lg = M.CLASSES[k].lg; ok(lg(n) <= L + 1e-9 && lg(n + 1) > L, `nMax is the largest n for class ${k} at 10^${L}`);
  }
  near(M.log10Fact(20), Math.log10(2432902008176640000), 1e-12); near(M.lgamma(10.5) / Math.LN10, M.log10Fact(9.5), 1e-12); near(Math.exp(M.lgamma(5)), 24, 1e-9);
  // DPLL is correct: agrees with exhaustive search, and returned assignments satisfy the formula
  let agree = 0;
  for (let s = 0; s < 60; s++) {
    const n = 8 + (s % 5), m = Math.round((3 + (s % 7) * 0.5) * n), cl = M.random3SAT(n, m, 900 + s), r = M.dpll(n, cl);
    if (r.sat === M.bruteSAT(n, cl)) agree++;
    if (r.sat) ok(M.satisfies(cl, r.val), 'DPLL assignment satisfies its formula');
  }
  ok(agree === 60, `DPLL matches brute force on all 60 formulas (${agree})`);
  { const cl = M.random3SAT(30, 120, 5); ok(cl.every((c) => c.length === 3 && new Set(c.map(Math.abs)).size === 3 && c.every((l) => Math.abs(l) >= 1 && Math.abs(l) <= 30)), 'clauses use three distinct variables'); }
  // the phase transition, on the grid the lab shows (n = 40)
  const ai = (a) => M.AS.indexOf(a), row = M.AS.map((a, i) => M.sweepCell(40, i));
  ok(row[ai(2)].p === 1 && row[ai(7)].p === 0, 'satisfiable at alpha = 2, unsatisfiable at alpha = 7');
  const med = row.map((c) => c.med), peakA = M.AS[med.indexOf(Math.max(...med))];
  ok(peakA >= 3.8 && peakA <= 5.2, `median cost peaks near the threshold (${peakA})`);
  ok(Math.max(...med) > 2.5 * med[ai(2)] && Math.max(...med) > 1.5 * med[ai(7)], 'the peak stands above both sides');
  ok(row[ai(4)].p > 0.5 && row[ai(5)].p < 0.5, 'P(sat) crosses one half between alpha = 4 and 5');
  ok(Math.max(...M.AS.map((a, i) => M.sweepCell(20, i).med)) < Math.max(...med), 'the peak grows with n');
  // the numbers quoted in the worked example
  ok(row[ai(3.8)].p.toFixed(2) === '0.98' && row[ai(5)].p.toFixed(2) === '0.10' && med[ai(2)] === 24 && med[ai(4.2)] === 91 && med[ai(7)] === 33, 'quoted n = 40 values');
  ok(Math.max(...M.AS.map((a, i) => M.sweepCell(50, i).med)) === 157, 'quoted n = 50 peak');
  ok(M.nMax(2, 9 + Math.log10(86400)) === 9295160 && M.nMax(4, 9 + Math.log10(86400)) === 46 && M.nMax(5, 9 + Math.log10(86400)) === 16 && M.nMax(4, 9 + Math.log10(4.355e17)) === 88 && M.nMax(5, 9 + Math.log10(4.355e17)) === 26, 'quoted reaches for a day and for the age of the universe');
  ok(M.backtrackTrace(M.GRAPHS[2]).nodes === 1848, 'quoted Grötzsch search length');
  near(M.firstMoment(3), Math.LN2 / Math.log(8 / 7), 1e-12); near(M.firstMoment(3), 5.1909, 1e-4); near(M.firstMoment(2), Math.LN2 / Math.log(4 / 3), 1e-12);
  near(M.lnExpectedSolutions(20, 100), 20 * Math.LN2 + 100 * Math.log(7 / 8), 1e-12);
  // the 3-colouring reduction
  for (const g of M.GRAPHS) {
    const cnf = M.cnfColouring(g); ok(cnf.cl.length === 4 * g.n + 3 * g.E.length, 'clause count 4n + 3m');
    const r = M.dpll(cnf.nvars, cnf.cl); ok(r.sat === (M.countColourings(g, 3) > 0), 'DPLL on the encoding decides 3-colourability');
    const t = M.backtrackTrace(g); ok(!!t.found === r.sat && (!t.found || M.isProper(g, t.found)), 'backtracking agrees');
  }
  { // every colouring of the wheel: proper exactly when its assignment satisfies the encoding (3^6 cases, with no colour too)
    const g = M.GRAPHS[0], cnf = M.cnfColouring(g); let bad = 0;
    for (let s = 0; s < 4 ** g.n; s++) { const col = Array.from({ length: g.n }, (_, i) => Math.floor(s / 4 ** i) % 4); if (M.isProper(g, col) !== M.satisfies(cnf.cl, M.assignmentOf(col))) bad++; }
    ok(bad === 0, 'colouring proper <=> assignment satisfies');
  }
  ok(M.countColourings(M.GRAPHS[1], 3) === 120, 'Petersen graph has 120 proper 3-colourings');
  ok(M.countColourings(M.GRAPHS[0], 3) === 0 && M.countColourings(M.GRAPHS[0], 4) === 4 * M.chromCycle(5, 3), 'odd wheel: 0 three-colourings, 4 P(C5, 3) four-colourings');
  ok(M.countColourings(M.GRAPHS[2], 3) === 0 && M.countColourings(M.GRAPHS[2], 4) > 0, 'Grötzsch graph has chromatic number 4');
  { const cyc = { n: 7, E: Array.from({ length: 7 }, (_, i) => [i, (i + 1) % 7]) }; cyc.adj = Array.from({ length: 7 }, (_, i) => [(i + 6) % 7, (i + 1) % 7]); ok(M.countColourings(cyc, 3) === M.chromCycle(7, 3) && M.chromCycle(7, 3) === 126, 'cycle C7: 2^7 - 2'); }
};
