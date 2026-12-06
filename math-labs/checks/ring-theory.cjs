// Ring theory. Gaussian integers: the half-open square spanned by alpha and i alpha holds exactly N(alpha) integer points,
// pairwise incongruent mod alpha, and every integer point is congruent to one of them; factorisations multiply back to
// alpha with a unit left over and only Gaussian primes as factors; Fermat's two-square theorem for p = 1 mod 4 and its
// failure for p = 3 mod 4. Z/m x Z/n: the CRT preimage satisfies both congruences and is unique, the map is a bijection
// exactly when gcd = 1, the orbit of 1 has lcm(m, n) elements, phi and the idempotent count (2^omega) match brute force,
// and units / idempotents agree across the isomorphism. Z[sqrt -5]: the textbook ideal identities (2) = p2^2,
// (3) = p3 p3bar, (1 +- sqrt -5) = p2 p3 (bar), norms multiply, every norm form has discriminant -20 and reduces to one of
// the two reduced forms (class number 2 by enumeration), and principal-by-form, principal-by-search, class parity of the
// prime factorisation and the reduced tau all agree; 2, 3, 1 +- sqrt -5 are irreducible although 6 has two factorisations.
module.exports = (M, { ok, near }) => {
  let seed = 7; const rnd = () => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return seed / 4294967296; };
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));

  // 1. Gaussian integers
  for (let a = -6; a <= 6; a++) for (let b = -6; b <= 6; b++) {
    if (!a && !b) continue;
    const N = M.gnorm(a, b), reps = M.cosetReps(a, b);
    ok(reps.length === N, `index of (${a}+${b}i) is its norm`);
    if (N <= 20) {
      for (let i = 0; i < reps.length; i++) for (let j = i + 1; j < reps.length; j++) ok(!M.inGaussIdeal([reps[i][0] - reps[j][0], reps[i][1] - reps[j][1]], [a, b]), 'representatives are incongruent');
      for (let x = -9; x <= 9; x += 3) for (let y = -9; y <= 9; y += 4) ok(reps.some((q) => M.inGaussIdeal([x - q[0], y - q[1]], [a, b])), 'every point is congruent to a representative');
    }
    const fz = M.gaussFactor(a, b);
    let prod = fz.unit.slice();
    ok(M.gnorm(fz.unit[0], fz.unit[1]) === 1, 'leftover is a unit');
    for (const f of fz.factors) { ok(M.isGaussPrime(f.pi[0], f.pi[1]), 'factors are Gaussian primes'); for (let e = 0; e < f.e; e++) prod = M.gmul(prod, f.pi); }
    ok(prod[0] === a && prod[1] === b, `factorisation of ${a}+${b}i multiplies back`);
    const r = M.gmod([7, -5], [a, b]); ok(M.gnorm(r[0], r[1]) < N && M.inGaussIdeal([7 - r[0], -5 - r[1]], [a, b]), 'division with small remainder');
  }
  for (let p = 2; p < 400; p++) if (M.isPrime(p)) {
    const two = M.twoSquares(p);
    if (p % 4 === 1) ok(two && two[0] * two[0] + two[1] * two[1] === p && two[0] > two[1], `Fermat: ${p} is a sum of two squares`);
    if (p % 4 === 3) ok(two === null && M.isGaussPrime(p, 0), `${p} is inert`);
    if (p % 4 === 1) ok(!M.isGaussPrime(p, 0), `${p} splits`);
  }
  { const f = M.gaussFactor(2, 0); ok(f.factors.length === 1 && f.factors[0].e === 2 && f.unit[0] === 0 && f.unit[1] === -1, '2 = -i (1 + i)^2'); }
  { const f = M.gaussFactor(3, 1); ok(f.factors.length === 2 && f.unit[0] === 0 && f.unit[1] === -1, '3 + i = -i (1 + i)(1 + 2i)'); }
  // Gaussian primes up to norm 100 in the first quadrant: 1+i, 3, 7, and two for each p = 1 mod 4 below 100 (11 primes) -> 2 + 2*11 = 24 plus 1+i
  { let c = 0; for (let x = 1; x <= 10; x++) for (let y = 0; y <= 10; y++) if (x * x + y * y <= 100 && M.isGaussPrime(x, y)) c++; ok(c === 25, `first-quadrant Gaussian primes of norm <= 100: ${c}`); }

  // 2. Z/m x Z/n
  for (let m = 2; m <= 12; m++) for (let n = 2; n <= 12; n++) {
    const g = M.gcd(m, n), l = (m / g) * n, seen = new Set();
    for (let r = 0; r < m; r++) for (let s = 0; s < n; s++) {
      const k = M.crt(r, m, s, n);
      ok((k !== null) === ((r - s) % g === 0), 'solvable exactly when r = s mod gcd');
      if (k !== null) { ok(k >= 0 && k < l && k % m === r && k % n === s, 'CRT preimage'); seen.add(k); }
    }
    ok(seen.size === l, 'preimages fill Z/lcm');
    ok(M.orbitOne(m, n).length === l && new Set(M.orbitOne(m, n).map((q) => q.join(','))).size === l, 'orbit of 1 has lcm elements');
    if (g === 1) {
      ok(M.phi(m) * M.phi(n) === M.phi(m * n), 'phi is multiplicative on coprime arguments');
      for (let k = 0; k < m * n; k++) { const z = M.zstatus(k, m * n), q = M.pairStatus(k % m, m, k % n, n); ok(z.unit === q.unit && z.idem === q.idem, 'units and idempotents correspond'); }
    }
    for (let r = 0; r < m; r++) for (let s = 0; s < n; s++) { const an = M.annihilator(r, m, s, n); if (an) ok((an[0] || an[1]) && (r * an[0]) % m === 0 && (s * an[1]) % n === 0, 'annihilator is non-zero and kills the element'); }
  }
  for (let N = 2; N <= 60; N++) {
    let u = 0, e = 0; for (let k = 0; k < N; k++) { if (M.gcd(k, N) === 1) u++; if ((k * k) % N === k) e++; }
    ok(u === M.phi(N) && e === M.idemCount(N), `phi(${N}) and idempotent count`);
  }
  ok(M.phi(2) * M.phi(2) !== M.phi(4) && M.crt(1, 2, 0, 2) === null, 'CRT fails for gcd > 1');

  // 3. Z[sqrt -5]
  const H = (g) => M.idealHNF(g);
  const P2 = [[2, 0], [1, 1]], P3 = [[3, 0], [1, 1]], P3b = [[3, 0], [1, -1]];
  { const I = H(P2); ok(I.A === 2 && I.B === 1 && I.C === 1 && M.idealNorm(I) === 2, 'p2 = {2, 1 + sqrt -5}'); }
  ok(M.idealEq(H(M.idealMul(P2, P2)), H([[2, 0]])), '(2) = p2^2');
  ok(M.idealEq(H(M.idealMul(P3, P3b)), H([[3, 0]])), '(3) = p3 p3bar');
  ok(M.idealEq(H(M.idealMul(P2, P3)), H([[1, 1]])), '(1 + sqrt -5) = p2 p3');
  ok(M.idealEq(H(M.idealMul(P2, P3b)), H([[1, -1]])), '(1 - sqrt -5) = p2 p3bar');
  ok(!M.principalGen(H(P2)) && !M.principalGen(H(P3)), 'p2 and p3 are not principal');
  for (const nrm of [2, 3]) { let found = false; for (let x = -3; x <= 3; x++) for (let y = -1; y <= 1; y++) if (M.qnorm(x, y) === nrm) found = true; ok(!found, `no element of norm ${nrm}, so 2, 3, 1 +- sqrt -5 are irreducible`); }
  ok(M.qmul([1, 1], [1, -1])[0] === 6 && M.qmul([1, 1], [1, -1])[1] === 0, '(1 + sqrt -5)(1 - sqrt -5) = 6');
  // reduced forms of discriminant -20: exactly two
  { const red = []; for (let a = 1; a * a <= 20 / 3; a++) for (let b = -a + 1; b <= a; b++) { if ((b * b + 20) % (4 * a)) continue; const c = (b * b + 20) / (4 * a); if (c < a || (a === c && b < 0)) continue; red.push([a, b, c].join(',')); } ok(red.length === 2 && red.includes('1,0,5') && red.includes('2,2,3'), `class number of disc -20: ${red}`); }
  let princ = 0, non = 0;
  for (let it = 0; it < 400; it++) {
    const al = [ri(-6, 6), ri(-2, 2)], be = [ri(-6, 6), ri(-2, 2)], ga = [ri(-4, 4), ri(-2, 2)], de = [ri(-4, 4), ri(-2, 2)];
    const I = H([al, be]), J = H([ga, de]);
    if (!I || !J) continue;
    ok(M.inIdeal(I, al) && M.inIdeal(I, be) && M.inIdeal(I, M.qmul(al, [0, 1])), 'generators and their multiples lie in I');
    ok(I.A % I.C === 0 && I.B % I.C === 0, 'C divides A and B');
    const fm = M.normForm(I); ok(fm.every(Number.isInteger) && fm[1] * fm[1] - 4 * fm[0] * fm[2] === -20, 'norm form is integral of discriminant -20');
    const fr = M.reduceForm(...fm), key = fr.join(',');
    ok(key === '1,0,5' || key === '2,2,3', `reduces to a reduced form (${key})`);
    const gen = M.principalGen(I), fac = M.idealFactor([al, be]);
    ok(M.isPrincipalForm(fr) === !!gen, 'principal by form agrees with a generator search');
    ok(M.classParity(fac) === (M.isPrincipalForm(fr) ? 0 : 1), 'class parity of the prime factorisation agrees');
    if (gen) ok(M.idealEq(H([gen]), I), 'the found element generates I');
    ok(fac.reduce((p, q) => p * q.norm ** q.e, 1) === M.idealNorm(I), 'prime ideal norms multiply to N(I)');
    const t = M.tauPath(I).at(-1); near(Math.abs(t[0]), M.isPrincipalForm(fr) ? 0 : 0.5, 1e-9); near(t[1], M.isPrincipalForm(fr) ? Math.sqrt(5) : Math.sqrt(5) / 2, 1e-9);
    ok(M.idealNorm(H(M.idealMul([al, be], [ga, de]))) === M.idealNorm(I) * M.idealNorm(J), 'N(IJ) = N(I) N(J)');
    if (al[0] || al[1]) ok(M.idealNorm(H([al])) === M.qnorm(...al), 'N((alpha)) = N(alpha)');
    const [u, w] = M.reducedBasis(I); near(Math.abs(u[0] * w[1] - u[1] * w[0]), M.idealNorm(I) * Math.sqrt(5), 1e-7);
    if (M.isPrincipalForm(fr)) princ++; else non++;
  }
  ok(princ > 40 && non > 40, `both classes occur (${princ}, ${non})`);
  ok(M.primesOver(3)[0].kind === 'split' && M.primesOver(11)[0].kind === 'inert' && M.primesOver(29)[0].principal && !M.primesOver(7)[0].principal, 'splitting of 3, 11, 29, 7');
};
