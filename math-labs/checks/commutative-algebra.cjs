// Commutative algebra. (1) The points of V(f, g, h) for the sphere, the cylinder and the plane satisfy all three equations,
// lie on the elimination curve 4a^2 y^2 = (4 - z^2)(z^2 + 4a^2 - 4), and their number changes exactly at the critical
// heights c^2 = 4 - 4a^2 and c^2 = 4; the sampled real curve lies on both surfaces. (2) Buchberger's algorithm reproduces
// the reduced Groebner bases published in Cox, Little and O'Shea (Ideals, Varieties, and Algorithms, 2.7: {x^2, xy,
// y^2 - x/2} for x^3 - 2xy, x^2 y - 2y^2 + x in grlex) and the lex elimination y^4 - 4y^2 + 1 for the circle and the
// hyperbola; every S-polynomial reduces to 0, the generators reduce to 0, and the standard monomials count the points
// with multiplicity. The chain I_n = (x, ..., xy^n) in k[x, xy, xy^2, ...] is strictly increasing. (3) Factorization
// mod p: sum of e f equals the degree for every prime, ramification exactly at the primes dividing the discriminant,
// splitting in Z[i] exactly for p = 1 mod 4 (with p = a^2 + b^2), and Chebotarev densities for x^3 - 2 (1/6, 1/2, 1/3).
module.exports = (M, { ok, near, values }) => {
  // 1. zero sets
  let onAll = true, onElim = true;
  for (const a of [0.5, 0.8, 1, 1.3, 1.6]) for (const c of [-1.9, -1.1, 0.3, 1.2, 1.75]) {
    const fb = M.fiber(a, c);
    for (const p of fb.pts) {
      if (Math.abs(M.F(p)) > 1e-9 || Math.abs(M.G(p, a)) > 1e-9 || Math.abs(p[2] - c) > 1e-12) onAll = false;
      if (Math.abs(p[1] * p[1] - M.elimQ(a, p[2])) > 1e-9) onElim = false;
    }
  }
  ok(onAll && onElim, 'the real points of V(f, g, h) satisfy f = g = h = 0 and the elimination equation');
  let curveOK = true;
  for (const a of [0.45, 0.9, 1, 1.25, 1.6]) for (const lp of M.curveLoops(a, 160)) for (const p of lp) if (Math.abs(M.F(p)) > 1e-9 || Math.abs(M.G(p, a)) > 1e-9) curveOK = false;
  ok(curveOK, 'the sampled curve lies on the sphere and on the cylinder');
  // real point counts: 2 strictly between the critical heights, 0 outside, double points at them
  values([0.6, 0.8, 1].map((a) => M.fiber(a, M.criticalC(a)[0]).kind), [1, 1, 1]);
  values([M.fiber(0.6, 1.0).nReal, M.fiber(0.6, 1.8).nReal, M.fiber(0.6, 2.3).nReal, M.fiber(1.4, 0).nReal, M.fiber(1, 0).nReal], [0, 2, 0, 2, 1]);
  near(M.YOf(1, 0), 0, 1e-12);
  // at a = 1 (Viviani) the projection is 4y^2 = z^2 (4 - z^2): a node at the origin
  near(M.elimQ(1, 1.2), 1.44 * (4 - 1.44) / 4, 1e-12);

  // 2. Buchberger
  const clo = M.runIdeal(0, 1);
  values(clo.red.map(M.polyTeX), ['x^{2}', 'xy', 'y^{2}-\\tfrac{1}{2}x']);
  values(M.runIdeal(1, 0).red.map(M.polyTeX), ['x+y^{3}-4y', 'y^{4}-4y^{2}+1']);
  values(M.runIdeal(2, 0).red.map(M.polyTeX), ['x^{2}-1', 'y^{2}']);
  let gbOK = true, memb = true;
  for (let id = 0; id < 4; id++) for (let o = 0; o < 2; o++) {
    const r = M.runIdeal(id, o);
    if (!M.isGroebner(r.G, r.cmp) || !M.isGroebner(r.red, r.cmp)) gbOK = false;
    for (const f of r.Fs) if (!M.inIdeal(f, r.red, r.cmp)) memb = false;
    for (const g of r.red) if (!M.inIdeal(g, r.G, r.cmp)) memb = false;
  }
  ok(gbOK && memb, 'all S-polynomials reduce to 0, and the reduced basis generates the same ideal');
  // a non-member: x is not in the ideal of the circle and the hyperbola (the points do not all have x = 0)
  ok(!M.inIdeal(M.poly([[1, 0, 1]], M.ORDERS[0]), M.runIdeal(1, 0).red, M.ORDERS[0]), 'x is not in (x^2 + y^2 - 4, xy - 1)');
  // standard monomials count the points with multiplicity, in both orders
  values([0, 1, 2, 3].map((id) => M.runIdeal(id, 0).std.length), [3, 4, 4, 4]);
  values([0, 1, 2, 3].map((id) => M.runIdeal(id, 1).std.length), [3, 4, 4, 4]);
  // the circle meets the hyperbola where y^4 - 4y^2 + 1 = 0: four real roots y^2 = 2 +- sqrt 3
  for (const s of [1, -1]) for (const t of [1, -1]) { const y = s * Math.sqrt(2 + t * Math.sqrt(3)), x = 1 / y; near(x * x + y * y, 4, 1e-12); }
  // the non-Noetherian chain is strictly increasing, and in R every I_n contains all of x^2 k[x, y]
  let chain = true;
  for (let n = 0; n < 30; n++) { if (M.inChain(1, n + 1, n) || !M.inChain(1, n, n)) chain = false; if (!M.inChain(2, 40, n)) chain = false; if (M.inChain(0, 3, n)) chain = false; }
  ok(chain, 'xy^(n+1) is never in (x, xy, ..., xy^n) in k[x, xy, xy^2, ...]');

  // 3. Spec Z[x]/(f) over Spec Z
  const primes = M.primesUpTo(3000);
  let ef = true, ram = true;
  for (const R of M.RINGS) {
    const n = R.f.length - 1, rp = M.primeFactors(R.disc);
    for (const p of primes) {
      const fac = M.factorModP(R.f, p), s = fac.reduce((t, q) => t + q.e * q.deg, 0);
      if (s !== n) ef = false;
      if ((M.splitType(fac, n) === 'ramified') !== rp.includes(p)) ram = false;
    }
  }
  ok(ef, 'sum of e_i f_i equals the degree for every prime below 3000');
  ok(ram, 'a prime ramifies exactly when it divides the discriminant');
  let gauss = true;
  for (const p of primes) {
    const t = M.splitType(M.factorModP([1, 0, 1], p), 2);
    if (p === 2) { if (t !== 'ramified') gauss = false; continue; }
    if ((t === 'split') !== (p % 4 === 1)) gauss = false;
    if (t === 'split') { const ab = M.twoSquares(p); if (!ab || ab[0] ** 2 + ab[1] ** 2 !== p) gauss = false; }
  }
  ok(gauss, 'p splits in Z[i] exactly when p = 1 mod 4, and then p = a^2 + b^2');
  const cnt = M.typeCounts([-2, 0, 0, 1], 20000);
  near(cnt.split / cnt.total, 1 / 6, 0.012); near(cnt.partial / cnt.total, 1 / 2, 0.012); near(cnt.inert / cnt.total, 1 / 3, 0.012);
  const cw = M.typeCounts([1, 1, 1], 20000);
  near(cw.split / cw.total, 1 / 2, 0.01);
  // p splits in Z[omega] exactly when p = 1 mod 3
  ok(primes.every((p) => p === 3 || (M.splitType(M.factorModP([1, 1, 1], p), 2) === 'split') === (p % 3 === 1)), 'p splits in Z[omega] exactly when p = 1 mod 3');
};
