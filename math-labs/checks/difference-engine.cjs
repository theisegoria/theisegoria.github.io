// Difference engine: repeated addition reproduces every polynomial exactly; the n-th difference of a degree-n
// polynomial is n! a_n h^n and the next is zero; running the engine equals Newton's forward formula; Euler's polynomial
// is prime for x = 0..39 and f(40) = 41^2; the engine's wheel positions land on the right digits after every half turn
// and the carry warnings appear exactly where a place overflows; carry timing: worst case N - 1 steps, anticipating 1.
module.exports = (M, { ok, near }) => {
  const E = M.POLYS[0].f;
  { const R = M.run(M.diffs(E, 2, 0), 60); ok(R.every((d, x) => d[0] === E(x) && d[1] === 2 * x + 2 && d[2] === 2), 'engine reproduces x^2 + x + 41 and its differences'); }
  ok(Array.from({ length: 40 }, (_, x) => M.isPrime(E(x))).every(Boolean), 'Euler polynomial prime for x = 0..39');
  ok(E(40) === 1681 && 1681 === 41 * 41 && !M.isPrime(E(40)), 'f(40) = 41^2');
  // n-th differences of polynomials
  { const a = 3, h = 0.25, f = (x) => a * x ** 4 - x ** 3 + 2; const Dv = M.diffs(f, 5, 0.3, h); near(Dv[4], 24 * a * h ** 4, 1e-9); near(Dv[5], 0, 1e-9); }
  near(M.diffs((x) => x ** 3 - 2 * x, 3, 0, 0.1)[3], 6 * 0.001, 1e-12);
  // the engine is Newton's forward-difference formula
  for (const F of M.FUNCS) { const Dv = M.diffs(F.f, 3, F.x0, 0.07), R = M.run(Dv, 25); for (const m of [3, 11, 25]) near(R[m][0], M.newton(Dv, m), 1e-9); }
  // a polynomial of degree <= k is exact; sin is not, and its error matches the first neglected term for a short run
  { const T = M.tabulate(0, 3, 0.1, 80); ok(T.every((r) => Math.abs(r.err) < 1e-9 * Math.max(1, Math.abs(r.tr))), 'cubic exact with four columns'); }
  { const T = M.tabulate(1, 3, 0.05, 20), r = T[20]; near(r.err, -0.0206, 2e-4); near(r.lead, 0.0171, 2e-4); ok(Math.abs(r.err + r.lead) < 0.25 * Math.abs(r.err), 'leading neglected term predicts the error'); ok(Math.abs(M.tabulate(1, 3, 0.05, 40)[40].err) > 15 * Math.abs(r.err), 'error grows like m^4'); }
  near(M.binom(20, 4), 4845, 1e-9);
  // wheels after whole and half turns show the right digits; a warning stands exactly where a place overflowed
  for (const t of [0, 1, 7, 23.5, 39, 40, 59.5]) {
    const S = M.engineAt(0, t, 4), n = Math.floor(t), want = M.diffs(E, 2, n), half = t - n >= 0.5;
    if (half) { want[0] = E(n + 1); }
    const shown = S.cols.map((col) => col.reduce((s, p, i) => s + ((Math.round(p) % 10 + 10) % 10) * 10 ** i, 0));
    if (!half) ok(shown[0] === want[0] && shown[1] === want[1] && shown[2] === want[2], 'wheels show the table at rest');
    else ok(shown[0] === E(n + 1), 'after the first half turn the value column holds the next entry');
  }
  { const S = M.engineAt(0, 7.0 + 0.5 * 0.72, 4); ok(S.warn[0][0] && S.warn[0][1] && !S.warn[0][2], '97 + 16: units and tens wheels raise warnings'); }
  { const ad = M.addDigits(97, 16, 4); ok(ad.out.join('') === '3110' && ad.cin.join('') === '0110', 'digits and carries of 97 + 16'); }
  // carrying
  { const C = M.carryTimes(Array(31).fill(9), [1, ...Array(30).fill(0)]); ok(C.ripple === 30 && C.anticipating === 1 && C.out.every((d) => d === 0), 'row of nines plus one: 30 successive steps, one anticipating'); }
  { const C = M.carryTimes([5, 5, 0], [5, 5, 0]); ok(C.ripple === 1 && C.out.join('') === '011', '55 + 55: both carries generated at once'); }
  { const C = M.carryTimes([1, 2, 3], [4, 5, 6]); ok(C.ripple === 0 && C.anticipating === 0, 'no carries, no carry steps'); }
  { const m4 = M.meanLongest(4), m31 = M.meanLongest(31); ok(m4 < m31 && m31 < 2.5 && m31 > 1.5, 'random additions need only a couple of steps'); }
};
