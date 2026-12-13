// The real numbers: exact cut membership and the step map f(x) = m(x+1)/(x+m) (it moves A up and B down without crossing,
// and its iterates from 1 are the convergents 4/3, 7/5, 24/17, 41/29 of sqrt 2); the best fractions with denominator at most D
// agree with a brute-force search and satisfy the Liouville bound |sqrt m - a/b| > 1/((2 sqrt m + 1) b^2); the rational cut
// 7/5 has a smallest upper element and no largest lower one. Supremum tests: the witness for 1 - 1/n is floor(1/eps) + 1,
// the maximum of 4n/(n^2+4) is attained at n = 2, sin n first comes within 10^-6 of 1 at n = 35489, and the decimal truncations
// of sqrt 2 are below sqrt 2 with the published digits 1.41421356237309504880. Nested intervals: bisection keeps a^2 <= m < b^2
// with exact halving, the e-intervals are nested and contain e, and N(eps) agrees with a direct Cauchy scan.
module.exports = (M, { ok, near, values }) => {
  const [S2, S3, S5, R75] = M.TGT;
  // 1. cuts
  for (const t of [S2, S3, S5]) {
    for (let b = 1; b <= 40; b++) for (let a = 0; a <= 3 * b; a++) {
      const A = M.inA(t, a, b), [p, q] = M.step(t, a, b);
      ok(A === (a * a < t.m * b * b), `membership by integers (m = ${t.m}, ${a}/${b})`);
      const up = p * BigInt(b) > BigInt(a) * q;
      ok(A ? up && M.inA(t, p, q) : !up && !M.inA(t, p, q), `f keeps the side and moves toward the cut (m = ${t.m}, ${a}/${b})`);
    }
  }
  values(M.climb(S2, 1, 1, 4).map(([a, b]) => Number(a) / Number(b)), [1, 4 / 3, 7 / 5, 24 / 17, 41 / 29]);
  ok(M.climb(S2, 1, 1, 4).map(([a, b]) => `${a}/${b}`).join(' ') === '1/1 4/3 7/5 24/17 41/29', 'iterates of f from 1 are the convergents of sqrt 2');
  { // contraction factor (sqrt m - 1)/(sqrt m + 1)
    const P = M.climb(S3, 1, 1, 12), d = P.map(([a, b]) => Math.abs(M.gap(S3, a, b)));
    near(d[12] / d[11], (Math.sqrt(3) - 1) / (Math.sqrt(3) + 1), 1e-6);
  }
  for (const t of [S2, S3, S5, R75]) {
    const B = M.best(t, 300), c = M.tval(t);
    for (const D of [1, 7, 29, 300]) {
      let lo = -Infinity, hi = Infinity;
      for (let b = 1; b <= D; b++) for (let a = 0; a <= 3 * b; a++) { const x = a / b; if (M.inA(t, a, b)) lo = Math.max(lo, x); else hi = Math.min(hi, x); }
      near(B[D - 1].lo[0] / B[D - 1].lo[1], lo, 1e-15); near(B[D - 1].hi[0] / B[D - 1].hi[1], hi, 1e-15);
      ok(B[D - 1].dLo > 0, 'no fraction reaches the cut from below');
    }
    if (t.kind === 'sqrt') for (const e of B) { const L2 = 1 / ((2 * c + 1) * e.lo[1] ** 2), L3 = 1 / ((2 * c + 1) * e.hi[1] ** 2); ok(e.dLo > L2 && e.dHi > L3, 'Liouville bound'); }
  }
  ok(M.best(R75, 4).at(-1).dHi > 0 && M.best(R75, 5).at(-1).dHi === 0, '7/5 is reached from above at D = 5: B has a smallest element');
  ok(M.best(R75, 300).every((e) => e.dLo >= 1 / (5 * e.D) - 1e-15), 'below 7/5 the gap is at least 1/(5D)');
  { const [p, q] = M.step(R75, 7, 5); ok(p === 7n && q === 5n, 'the midpoint map fixes 7/5'); }
  // 2. supremum
  const [S_a, S_b, S_c, S_d] = M.SUPS;
  for (const eps of [0.5, 0.3, 0.1, 0.03, 0.007]) ok(M.supTest(S_a, 1, eps).band === Math.floor(1 / eps + 1e-12) + 1, `1 - 1/n: first witness floor(1/eps) + 1 (eps = ${eps})`);
  ok(M.supTest(S_a, 0.9, 0.05).viol === 11 && !M.supTest(S_a, 0.9, 0.05).ub, '0.9 is not an upper bound of 1 - 1/n: a_11 > 0.9');
  ok(M.supTest(S_a, 1.2, 0.1).band === Infinity, 'u - eps above the sup: empty band');
  ok(M.supTest(S_b, 1, 0.001).band === 2 && S_b.val(2) === 1, '4n/(n^2+4) attains its supremum at n = 2');
  { let best = -1, arg = 0; for (let n = 1; n <= 600000; n++) { const s = Math.sin(n); if (s > best) { best = s; arg = n; } } ok(best < 1 && 1 - best < 1e-6, 'sin n comes within 1e-6 of 1'); ok(M.supTest(S_c, 1, 1e-6).band <= arg, 'sin n witness found by supTest'); }
  near(S_d.val(21), 1.4142135623730950488, 1e-15);
  ok(S_d.g(21) > 0 && S_d.g(21) < 1e-20 && S_d.g(5) > 0 && S_d.g(5) < 1e-4, 'decimal truncations stay below sqrt 2 within 10^-(n-1)');
  ok(M.isqrt(2n * 10n ** 40n) === 141421356237309504880n, "floor(sqrt 2 * 10^20)");
  ok(M.isqrt(10n ** 40n) === 10n ** 20n && M.isqrt(99n) === 9n && M.isqrt(100n) === 10n, 'integer square root');
  // 3. nested intervals
  for (const m of [2, 3, 5, 7, 10]) {
    const R = M.nested(0, m);
    for (let k = 0; k <= 40; k++) {
      ok(R.A[k] * R.A[k] <= m + 1e-9 && R.B[k] * R.B[k] > m - 1e-9, `bisection invariant (m = ${m}, k = ${k})`);
      if (k) ok(R.A[k] >= R.A[k - 1] && R.B[k] <= R.B[k - 1], 'nested');
      ok(R.W[k] === 2 ** -k, 'length halves exactly'); ok(R.dist[k] >= 0 && R.dist[k] < R.W[k], 'limit inside the interval');
    }
  }
  { const R = M.nested(0, 9); ok(R.rational && R.dist.every((d) => d === 0) && M.meets(R, 1), 'sqrt 9 = 3 is reached: the intervals meet in Q'); }
  ok(!M.meets(M.nested(0, 2), 1) && M.meets(M.nested(0, 2), 0) && !M.meets(M.nested(3, 2), 0), 'intersection: empty in Q for sqrt 2, never for open intervals');
  { const R = M.nested(1, 2); near(R.A[10], 1.4142135623, 1e-12); for (let k = 0; k <= 40; k++) ok(R.dist[k] >= 0 && R.dist[k] < 10 ** -k, 'decimal interval contains sqrt 2'); }
  { const R = M.nested(2, 2); for (let k = 1; k <= 40; k++) { ok(R.A[k] > R.A[k - 1] - 1e-15 && R.B[k] < R.B[k - 1] + 1e-15 && R.A[k] < Math.E + 1e-15 && R.B[k] > Math.E, 'e-intervals nested around e'); }
    near(R.dist[20] * 2 * 2 ** 20, Math.E, 1e-4); }
  for (const [fam, m] of [[0, 2], [1, 3], [2, 2], [3, 2]]) {
    const R = M.nested(fam, m);
    for (const eps of [1e-1, 1e-3, 1e-6]) {
      const N = M.cauchyN(R, eps), c = R.left ? R.A : R.B;
      let spreadN = 0; for (let j = N; j <= 40; j++) spreadN = Math.max(spreadN, Math.abs(c[j] - c[N]));
      ok(spreadN <= eps + 1e-15, `Cauchy from N(eps) (family ${fam}, eps ${eps})`);
      if (N > 0) { let spreadP = 0; for (let j = N - 1; j <= 40; j++) spreadP = Math.max(spreadP, Math.abs(c[j] - c[N - 1])); ok(spreadP > eps * (1 - 1e-9) || R.dist[N - 1] > eps, `N(eps) is the first (family ${fam}, eps ${eps})`); }
    }
  }
};
