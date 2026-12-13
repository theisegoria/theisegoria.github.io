// Factorization domains: the Euclidean minimum of each imaginary quadratic ring (closed form against a numerical
// maximum of min |z - q|^2), the norm-Euclidean list d = -1, -2, -3, -7, -11 among the ten rings, division with remainder
// and the Euclidean algorithm in Z[i] (remainders shrink, the gcd divides both). |O/(u)| = N(u) by brute force; universal
// side divisors exist exactly for the norm-Euclidean rings and not for d = -19, -43, whose norm forms miss 2 and 3.
// Polynomials: exact discriminants (x^3 - 2: -108, x^3 - x - 1 style cubics, Phi_5: 125, x^5 - x - 1: 2869, Phi_9: -3^9),
// x^4 + 4 = (x^2 + 2x + 2)(x^2 - 2x + 2), Eisenstein for Phi_p(x + 1), the mod p patterns of Phi_5, Phi_9 (order of p),
// x^3 - 2 (p = 2 mod 3 gives [1, 2]), x^4 + 1 (never irreducible mod p), and Gauss's content.
module.exports = (M, { ok, near, values }) => {
  // Euclidean minima: closed form, numerical maximum on a fine grid near the predicted hole
  for (const d of M.RINGS) {
    const R = M.getRing(d), N = M.euclidMinNumeric(R, 120);
    ok(N.M <= R.M + 1e-9 && N.M > R.M * 0.98, `Euclidean minimum of d = ${d}`);
    const [x, y] = R.emb(0, 0), hx = R.hole[0], hy = R.hole[1];
    near(M.minNorm(R, hx, hy), R.M, 1e-9);
    // nothing is deeper than the hole: sample around it
    let worst = 0; for (let i = -10; i <= 10; i++) for (let j = -10; j <= 10; j++) worst = Math.max(worst, M.minNorm(R, hx + i * 0.004, hy + j * 0.004));
    ok(worst <= R.M + 1e-12 && x === 0 && y === 0, 'the hole is a local maximum');
  }
  values(M.RINGS.filter((d) => M.getRing(d).M < 1), [-1, -2, -3, -7, -11]);
  near(M.getRing(-3).M, 1 / 3, 1e-12); near(M.getRing(-7).M, 4 / 7, 1e-12); near(M.getRing(-11).M, 9 / 11, 1e-12); near(M.getRing(-5).M, 1.5, 1e-12); near(M.getRing(-19).M, 25 / 19, 1e-12);
  // units: 4 in Z[i], 6 in Z[omega], 2 elsewhere
  values(M.RINGS.map((d) => M.getRing(d).units.length), [4, 2, 6, 2, 2, 2, 2, 2, 2, 2]);
  // division with remainder in the norm-Euclidean rings always shrinks the norm
  for (const d of [-1, -2, -3, -7, -11]) {
    const R = M.getRing(d);
    for (let a = -6; a <= 6; a++) for (let b = -3; b <= 3; b++) for (const be of [[2, 1], [3, -1], [1, 2], [4, 1]]) {
      const r = M.divide(R, [a, b], be);
      const back = R.mul(r.q, be);
      ok(back[0] + r.r[0] === a && back[1] + r.r[1] === b && r.Nr < r.Nb, 'alpha = q beta + r with N(r) < N(beta)');
    }
  }
  // the Euclidean algorithm in Z[i]: gcd(11 + 3i, 1 + 8i) divides both and has norm gcd-compatible
  { const R = M.getRing(-1), E = M.euclidGcd(R, [11, 3], [1, 8]), g = E.g, Ng = R.norm(g[0], g[1]);
    for (const x of [[11, 3], [1, 8]]) { const r = M.divide(R, x, g); ok(r.Nr === 0, 'the gcd divides'); }
    ok(Ng === 5 && E.steps.every((s, i) => i === 0 || s.Nb < E.steps[i - 1].Nb), 'norms of the remainders decrease; gcd has norm 5'); }
  // |O/(u)| = N(u)
  for (const d of [-1, -3, -7, -19, -43]) { const R = M.getRing(d); for (const u of [[2, 0], [1, 1], [2, 1], [3, -1]]) ok(M.countClasses(R, u) === R.norm(u[0], u[1]), `|O/(u)| = N(u) for d = ${d}`); }
  // universal side divisors exist exactly for the norm-Euclidean rings among d = -1, -2, -3, -7, -11, -19, -43
  values([-1, -2, -3, -7, -11, -19, -43].map((d) => M.sideDivisors(M.getRing(d), 4).length > 0), [true, true, true, true, true, false, false]);
  for (const d of [-19, -43]) { const V = M.normValues(M.getRing(d), 40); ok(!V.has(2) && !V.has(3) && V.has(4) && V.has(1), 'the norm form misses 2 and 3'); }
  ok(M.sideDivisor(M.getRing(-1), [2, 1]).usd && M.sideDivisor(M.getRing(-1), [1, 1]).usd && !M.sideDivisor(M.getRing(-1), [3, 0]).usd, 'side divisors of Z[i]: 1 + i and 2 + i, not 3');
  // polynomials
  values(M.POLYS.map((P) => String(M.discriminant(P.f))), ['256', '-108', '125', '81', '147456', '16384', '2869', '-19683', '-36531']);
  values([M.discriminant([-1, -1, 0, 1]), M.discriminant([1, 3, 1])].map(Number), [-23, 5]);
  values(M.polyMul([2, 2, 1], [2, -2, 1]), [4, 0, 0, 0, 1]);
  values(M.shift([1, 1, 1, 1, 1], 1), [5, 10, 10, 5, 1]);
  for (const p of [3, 5, 7, 11]) { const f = new Array(p).fill(1); ok(M.eisenstein(M.shift(f, 1), p).ok, `Phi_${p}(x + 1) is Eisenstein at ${p}`); }
  ok(M.eisenstein(M.shift([1, 0, 0, 0, 1], 1), 2).ok && !M.eisenstein([1, 0, 0, 0, 1], 2).ok && !M.eisenstein([4, 0, 0, 0, 1], 2).ok, 'Eisenstein: x^4 + 1 after the shift, never x^4 + 4');
  const ordMod = (p, n) => { let k = 1, x = p % n; while (x !== 1) { x = (x * p) % n; k++; } return k; };
  const pats = (i) => M.patterns(i);
  for (const r of pats(2)) if (r.p !== 5) { const o = ordMod(r.p, 5); values(r.degs, new Array(4 / o).fill(o)); }
  for (const r of pats(7)) if (r.p !== 3) { const o = ordMod(r.p, 9); values(r.degs, new Array(6 / o).fill(o)); }
  for (const r of pats(1)) if (r.p > 3 && r.p % 3 === 2) values(r.degs, [1, 2]);
  ok(pats(0).every((r) => r.degs.length > 1) && pats(4).every((r) => r.degs.length > 1), 'x^4 + 1 and x^4 - 10x^2 + 1 are reducible mod every prime');
  ok(pats(3).every((r) => r.p === 3 || JSON.stringify(r.degs) === '[3]' || JSON.stringify(r.degs) === '[1,1,1]'), 'a cyclic cubic splits as [1,1,1] or [3]');
  // degrees always add up to n at good primes
  M.POLYS.forEach((P, i) => pats(i).forEach((r) => { if (r.degs) ok(r.degs.reduce((a, b) => a + b, 0) === P.f.length - 1, 'degrees add up'); }));
  values([M.content(M.POLYS[8].f), M.content([4, 6, 8]), M.content([3, 5])], [3, 2, 1]);
  // Newton polygon of Phi_5(x + 1) at 5 is one segment from (0, 1) to (4, 0)
  values(M.newton(M.shift([1, 1, 1, 1, 1], 1), 5).hull.flat(), [0, 1, 4, 0]);
};
