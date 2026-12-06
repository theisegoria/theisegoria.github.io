// p-adic numbers: valuations and the product formula; digits of negative integers; the strong triangle inequality and
// isosceles triangles; the nested-disc layout really nests (children inside, disjoint); Hensel lifts of sqrt 2 in Z_7,
// sqrt -1 in Z_5 and sqrt -7 in Z_2 square to a modulo p^N and match the published leading digits; the failure cases;
// Newton's method doubles the correct digits (2e - 1 for p = 2); expansions of rationals: -1, 1/3 in Z_5, the geometric
// series 1 + p + p^2 + ... = 1/(1 - p), period = ord_b(p), purely periodic exactly for -1 <= r <= 0, digits sum back to r.
module.exports = (M, { ok, near, values }) => {
  // valuations, absolute values, the product formula |n| * prod_p |n|_p = 1
  ok(M.vp(162, 3) === 4 && M.vp(162, 2) === 1 && M.vp(7, 5) === 0 && M.vp(0, 5) === Infinity, 'valuations');
  near(M.absP(162, 3), 1 / 81, 1e-15); near(M.absP(-250, 5), 1 / 125, 1e-15);
  for (const n of [360, 2 * 3 * 5 * 7 * 7, 1000, 4410]) { let prod = n; for (const p of [2, 3, 5, 7]) prod *= M.absP(n, p); near(prod, 1, 1e-12); }
  // |xy|_p = |x|_p |y|_p and the strong triangle inequality, on many pairs
  for (const p of [2, 3, 5, 7]) for (let x = -40; x <= 40; x += 3) for (let y = -37; y <= 41; y += 4) {
    if (x && y) near(M.absP(x * y, p), M.absP(x, p) * M.absP(y, p), 1e-15);
    ok(M.absP(x + y, p) <= Math.max(M.absP(x, p), M.absP(y, p)) + 1e-15, 'ultrametric inequality');
  }
  // digits: -1 = ...(p-1)(p-1), and the digits of n reproduce n mod p^K
  for (const p of [2, 3, 5, 7, 11]) {
    values(M.digits(-1, p, 6), Array(6).fill(p - 1));
    for (const n of [-123, -1, 0, 58, 999]) { const d = M.digits(n, p, 5); const s = d.reduce((a, x, i) => a + x * p ** i, 0); ok(((n - s) % p ** 5 + p ** 5) % p ** 5 === 0, 'digits reproduce n mod p^5'); }
  }
  // every triangle is isosceles with the two largest sides equal
  for (const p of [2, 3, 5]) for (let x = 0; x < 30; x++) for (const y of [1, 9, 27, 54, -8]) for (const z of [0, 4, 81, -3]) {
    if (x === y || y === z || x === z) continue; ok(M.triangle(x, y, z, p).isosceles, 'isosceles');
  }
  ok(M.triangle(7, 34, 16, 3).isosceles && M.vp(34 - 7, 3) === 3 && M.vp(16 - 7, 3) === 2, 'default triangle');
  // the nested discs: each child inside its parent and siblings disjoint, at every level for every p
  for (const p of M.PRIMES) {
    const Tr = M.tree(p);
    for (let k = 0; k < Tr.K; k++) for (let r = 0; r < p ** k; r++) {
      const c = Tr.C[k][r], kids = Array.from({ length: p }, (_, d) => Tr.C[k + 1][r + d * p ** k]);
      for (const q of kids) ok(Math.hypot(q[0] - c[0], q[1] - c[1]) + Tr.R(k + 1) <= Tr.R(k) + 1e-12, 'child inside parent');
      for (let i = 0; i < p; i++) for (let j = i + 1; j < p; j++) ok(Math.hypot(kids[i][0] - kids[j][0], kids[i][1] - kids[j][1]) > 2 * Tr.R(k + 1), 'siblings disjoint');
    }
    for (let r = 0; r < p ** Tr.K; r++) ok(M.nearestLeaf(Tr, ...Tr.C[Tr.K][r]) === r, 'leaf picking');
  }
  // Hensel: sqrt 2 in Z_7 = 3 + 1*7 + 2*7^2 + 6*7^3 + 1*7^4 + 2*7^5 + ..., sqrt -1 in Z_5 = 2 + 1*5 + 2*5^2 + 1*5^3 + 3*5^4 + 4*5^5 + ...
  const sq = (a, p, N, br) => { const H = M.henselSqrt(a, p, N, br); const P = BigInt(p) ** BigInt(N); ok(H.ok && (((H.x * H.x - BigInt(H.u)) % P) + P) % P === 0n, `x^2 = ${a} mod ${p}^${N}`); return H; };
  values(sq(2, 7, 30, 0).digits.slice(0, 6), [3, 1, 2, 6, 1, 2]);
  values(sq(-1, 5, 30, 0).digits.slice(0, 6), [2, 1, 2, 1, 3, 4]);
  values(sq(-1, 5, 30, 1).digits.slice(0, 3), [3, 3, 2]);
  sq(-7, 2, 40, 0); sq(-7, 2, 40, 1); sq(17, 2, 30, 0); sq(10, 13, 20, 1); sq(44, 5, 20, 0);
  { const H = sq(98, 7, 12, 0); ok(H.m === 1 && H.u === 2, '98 = 7^2 * 2'); }
  ok(M.henselSqrt(3, 7, 8).why === 'qnr' && M.henselSqrt(3, 2, 8).why === 'mod8' && M.henselSqrt(14, 7, 8).why === 'odd' && M.henselSqrt(5, 2, 8).why === 'mod8', 'failure cases');
  ok(M.henselSqrt(-7, 2, 8).ok && !M.henselSqrt(-3, 2, 8).ok, '-7 = 1 mod 8 is a 2-adic square, -3 is not');
  // the two roots add to zero
  { const A = M.henselSqrt(2, 7, 20, 0), B = M.henselSqrt(2, 7, 20, 1), P = 7n ** 20n; ok((A.x + B.x) % P === 0n, 'two roots are negatives'); }
  // Newton doubles the correct digits; for p = 2 it turns e into 2e - 1
  { const c = M.newtonSqrt(2, 7, 3, 5).correct; values(c, [1, 2, 4, 8, 16, 32]); }
  { const c = M.newtonSqrt(-1, 5, 2, 5).correct; for (let n = 0; n < 5; n++) ok(c[n + 1] >= 2 * c[n], 'quadratic convergence'); }
  { const c = M.newtonSqrt(-7, 2, 1, 5).correct; for (let n = 0; n < 5; n++) ok(c[n + 1] >= 2 * c[n] - 1, '2-adic Newton'); ok(c[0] >= 2, 'start mod 4'); }
  // expansions
  for (const p of M.PRIMES) {
    const E = M.expansion(-1, 1, p, 14); values(E.digits, Array(14).fill(p - 1)); ok(E.pre === 0 && E.period === 1, '-1 purely periodic');
    const G = M.expansion(-1, p - 1, p, 10); values(G.digits, Array(10).fill(1));   // 1 + p + p^2 + ... = 1/(1 - p)
    const q = M.partial(E, p, 12); near(q.real, p ** 12, 1e-6 * p ** 12); near(q.padic, p ** -12, 1e-18);
  }
  { const E = M.expansion(1, 3, 5, 9); values(E.digits, [2, 3, 1, 3, 1, 3, 1, 3, 1]); ok(E.pre === 1 && E.period === 2, '1/3 in Z_5'); }
  { const E = M.expansion(1, 10, 5, 6); ok(E.v === -1 && E.digits[0] === 3, '1/10 = 5^-1 * (1/2)'); }
  for (const p of [2, 3, 5, 7]) for (let b = 1; b <= 30; b++) {
    if (b % p === 0) continue;
    for (let a = -30; a <= 30; a++) {
      if (a === 0) continue;
      const g = Math.abs(((x, y) => { while (y) [x, y] = [y, x % y]; return x; })(a, b)), A = a / g, B = b / g;
      const E = M.expansion(a, b, p, 12);
      ok((E.pre === 0) === (A / B >= -1 && A / B <= 0), 'purely periodic iff -1 <= r <= 0');
      if (B > 1) ok(E.period === M.ord(p, B), 'period = ord_b(p)');
      const [n, d] = M.rationalOfDigits(E, p); ok(n * BigInt(B) === BigInt(A) * d, 'digits sum back to r');
      for (const k of [1, 4, 9]) ok(M.partial(E, p, k).val >= k, '|S_k - r|_p <= p^-k');
    }
  }
};
