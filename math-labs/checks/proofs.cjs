// Proofs: the four forms of an implication agree with their truth tables, the statement and its contrapositive fail at
// exactly the same integers (as do the converse and the inverse), and the counterexamples quoted on the page are the
// right ones; the n^2 even, odd-square and perfect-square equivalences hold far beyond the plotted range, and no
// n = 3 mod 4 is a sum of two squares. The tromino tiling covers every square of a 2^n board except the hole exactly
// once with (4^n - 1)/3 genuine L-trominoes, for every hole on boards up to 16 x 16. The stamp model reproduces
// Sylvester's ab - a - b and (a - 1)(b - 1)/2, the strong-induction chain proves only true amounts and proves all of
// them from n0 = ab - a - b + 1. The descent step maps the Pell near-misses of sqrt 2 down to (1, 1), multiplies the
// defect by m^2 - k, keeps a = sqrt(k) b on its line with 0 < b' < b, and Tennenbaum's areas balance by the defect.
module.exports = (M, { ok, near }) => {
  // 1. truth tables: P => Q is (not P) or Q; contrapositive equivalent; converse equivalent to inverse
  for (const r of M.truthTable()) {
    ok(r.v[0] === (!r.p || r.q), 'P => Q is not-P or Q');
    ok(r.v[0] === r.v[2] && r.v[1] === r.v[3], 'statement = contrapositive and converse = inverse, row by row');
  }
  ok(M.truthTable().filter((r) => !r.v[0]).length === 1 && !M.truthTable()[1].v[0], 'an implication fails in exactly one row: P true, Q false');
  ok(M.truthTable().some((r) => r.v[0] !== r.v[1]), 'an implication is not equivalent to its converse');
  for (let pi = 0; pi < M.PAIRS.length; pi++) {
    const N = 200, c = [0, 1, 2, 3].map((f) => M.counterexamples(pi, f, N).join(','));
    ok(c[0] === c[2] && c[1] === c[3], `pair ${pi}: counterexamples of contrapositive and inverse match`);
    const R = M.regions(pi, N);
    ok(R.tt.length + R.tf.length + R.ft.length + R.ff.length === N && R.tf.join(',') === c[0] && R.ft.join(',') === c[1], `pair ${pi}: regions`);
  }
  // the specific facts the page states
  ok(M.counterexamples(0, 0, 200).length === 0 && M.counterexamples(0, 1, 200)[0] === 2, '4 | n => n even; converse fails at 2');
  ok(M.counterexamples(2, 0, 200).join(',') === '2' && M.counterexamples(2, 1, 200)[0] === 1 && M.counterexamples(2, 1, 200)[1] === 9, 'primes are odd fails only at 2; converse fails at 1 and 9');
  ok(M.counterexamples(5, 0, 200).length === 0 && M.counterexamples(5, 1, 200)[0] === 6, 'n = 3 mod 4 => not a sum of two squares; converse fails at 6');
  for (const pi of [1, 3, 4]) ok(M.counterexamples(pi, 0, 2000).length === 0 && M.counterexamples(pi, 1, 2000).length === 0, `pair ${pi} is an equivalence up to 2000`);
  for (let n = 1; n <= 3000; n++) {
    if (n % 4 === 3 && M.twoSquares(n)) ok(false, `${n} = 3 mod 4 is a sum of two squares`);
    const t = M.twoSquares(n); if (t && t[0] * t[0] + t[1] * t[1] !== n) ok(false, 'two-squares witness');
  }
  near(M.divisorCount(36), 9); near(M.divisorCount(97), 2); near(M.divisorCount(360), 24);
  ok([2, 3, 5, 7, 11, 97].every(M.isPrime) && ![0, 1, 4, 9, 91, 561].some(M.isPrime), 'primality');

  // 2. trominoes
  for (let n = 1; n <= 4; n++) {
    const S = 2 ** n;
    for (let hx = 0; hx < S; hx++) for (let hy = 0; hy < S; hy++) {
      const pcs = M.tromino(n, hx, hy), cov = new Int32Array(S * S);
      if (pcs.length !== (4 ** n - 1) / 3) ok(false, 'tromino count');
      for (const p of pcs) {
        const xs = p.cells.map((c) => c[0]), ys = p.cells.map((c) => c[1]);
        if (p.cells.length !== 3 || Math.max(...xs) - Math.min(...xs) !== 1 || Math.max(...ys) - Math.min(...ys) !== 1) ok(false, 'piece is an L-tromino');
        for (const [x, y] of p.cells) cov[y * S + x]++;
        const poly = M.trominoPoly(p); let area = 0; for (let i = 0; i < poly.length; i++) { const u = poly[i], w = poly[(i + 1) % poly.length]; area += u[0] * w[1] - w[0] * u[1]; }
        if (poly.length !== 6 || Math.abs(area / 2 - 3) > 1e-12) ok(false, 'outline is a counter-clockwise L of area 3');
        for (const [x, y] of p.cells) if (Math.abs(x + 0.5 - p.mx) > 1 || Math.abs(y + 0.5 - p.my) > 1) ok(false, 'cells around the centre');
      }
      for (let i = 0; i < S * S; i++) if (cov[i] !== (i === hy * S + hx ? 0 : 1)) ok(false, `board ${S}, hole (${hx}, ${hy}): square ${i} covered ${cov[i]} times`);
    }
    ok(true, `every hole on the ${S} x ${S} board tiles`);
  }
  { const pcs = M.tromino(5, 19, 6); ok(pcs.length === 341 && pcs.filter((p) => p.level === 0).length === 1 && pcs.filter((p) => p.level === 4).length === 256, '32 x 32: 341 pieces, 4^j at level j');
    ok(pcs[0].q === 1, 'top-level piece leaves open the quarter with the hole (lower right)'); }

  // 3. stamps: Sylvester and the strong induction
  for (let a = 3; a <= 7; a++) for (let b = 4; b <= 9; b++) {
    if (M.gcd(a, b) !== 1) { ok(M.frobenius(a, b) === Infinity && !M.pay(a, b, a * b * 10 + 1), 'gcd > 1: some amounts never paid'); continue; }
    const g = M.frobenius(a, b); let miss = 0;
    for (let n = 0; n <= g + a * b; n++) { const r = M.pay(a, b, n); if (r) { if (r[0] * a + r[1] * b !== n || r[0] < 0 || r[1] < 0) ok(false, 'representation'); } else { miss++; if (n > g) ok(false, `${n} > ${g} unpaid`); } }
    ok(!M.pay(a, b, g) && miss === (a - 1) * (b - 1) / 2, `Sylvester for (${a}, ${b})`);
    for (let n0 = 0; n0 <= g + 3; n0++) {
      const rows = M.strongProof(a, b, n0, g + 3 * a);
      if (rows.some((r) => r.proved && !r.truth)) ok(false, 'the induction proved a false amount');
      if ((M.firstFailingBase(a, b, n0) === null) !== rows.every((r) => r.proved)) ok(false, 'all base cases hold iff every amount is reached');
    }
    ok(M.firstFailingBase(a, b, g + 1) === null && M.firstFailingBase(a, b, g) === g, `n0 = ${g + 1} is the first start that works`);
  }

  // 4. descent
  { const ch = M.descent(2, 99, 70); ok(ch.steps.map((s) => s.a + '/' + s.b).join(' ') === '99/70 41/29 17/12 7/5 3/2 1/1' && ch.reason === 'zero', 'Pell chain of sqrt 2');
    ok(ch.steps.every((s, j) => s.d === (j % 2 ? -1 : 1)), 'defect alternates +1, -1'); }
  let seed = 7; const rnd = () => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return seed / 4294967296; };
  for (const k of [2, 3, 5, 6, 7, 8, 10, 11, 13]) {
    const m = M.isqrt(k);
    ok(m * m < k && k < (m + 1) * (m + 1), `isqrt(${k})`);
    for (let i = 0; i < 40; i++) {
      const b = 1 + Math.floor(rnd() * 70), a = 1 + Math.floor(rnd() * 99), ch = M.descent(k, a, b);
      for (let j = 1; j < ch.steps.length; j++) { const s0 = ch.steps[j - 1], s1 = ch.steps[j]; if (s1.d !== (m * m - k) * s0.d || !(0 < s1.b && s1.b < s0.b)) ok(false, 'step multiplies the defect by m^2 - k and shrinks b'); }
      ok(ch.steps.length < 40 && ch.reason !== 'cap', 'an integer chain always stops');
    }
    for (const b of [1, 7.5, 70, 1e4]) { const r = M.descentReal(k, b); near(r.a / r.b, Math.sqrt(k), 1e-9); ok(r.b > 0 && r.b < b, 'exact solutions descend forever'); }
  }
  { const ch = M.descent(4, 60, 30); ok(ch.steps[0].d === 0 && ch.steps.length === 1 && ch.reason === 'zero', 'for k = 4 the step gives b\' = 0'); }
  for (const [a, b] of [[99, 70], [41, 29], [17, 12], [10, 7], [13, 9]]) {
    const lv = M.tennenbaum(a, b);
    for (const l of lv) if (l.b < l.a && l.a < 2 * l.b) near(l.overlap ** 2 - 2 * l.gap ** 2, -(l.a ** 2 - 2 * l.b ** 2), 1e-12);
    for (let j = 1; j < lv.length; j++) { const p = lv[j - 1], q = lv[j]; near(q.o[0] - p.o[0], p.a - p.b); near(q.a, p.overlap); ok(q.o[0] + q.a <= p.o[0] + p.a, 'nested inside'); }
  }
};
