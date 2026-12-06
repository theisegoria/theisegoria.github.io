// Riemann zeta: the Euler-Maclaurin zeta reproduces zeta(2) = pi^2/6, zeta(4) = pi^4/90, zeta(3) (Apery), zeta(0) = -1/2,
// zeta(-1) = -1/12, zeta(-3) = 1/120 and zeta(1/2); near the pole (s - 1) zeta(s) -> 1 and zeta(s) - 1/(s - 1) -> Euler's gamma;
// the functional equation zeta(s) = chi(s) zeta(1 - s) holds at points across the strip; Hardy's Z(t) is real; the first ten
// computed zeros and the hundredth agree with the published ordinates (Odlyzko's tables) and N(100) = 29; the count of zeros
// up to T follows theta(T)/pi + 1 within 1; the truncated Euler product equals the sum over smooth numbers, lies below zeta and
// tends to it; Mertens' product theorem; pi(x) and li(x) at powers of ten; psi(x) = ln lcm(1..n); the explicit formula with
// 100 zeros reproduces psi between prime powers, gives the midpoint at a jump, and improves on 10 zeros.
module.exports = (M, { ok, near }) => {
  const PI = Math.PI, EG = 0.5772156649015329;
  // special values
  near(M.zeta(2)[0], PI ** 2 / 6, 1e-13); near(M.zeta(4)[0], PI ** 4 / 90, 1e-13); near(M.zeta(3)[0], 1.2020569031595942, 1e-13);
  near(M.zeta(0)[0], -0.5, 1e-13); near(M.zeta(-1)[0], -1 / 12, 1e-12); near(M.zeta(-3)[0], 1 / 120, 1e-10);
  near(M.zeta(0.5)[0], -1.4603545088095868, 1e-13); near(M.zeta(2)[1], 0, 1e-15);
  ok(M.zeta(-2)[0] ** 2 + M.zeta(-4)[0] ** 2 < 1e-18, 'trivial zeros at -2 and -4');
  // the pole: s = 1 + 2^-20 is exact in binary
  { const e = 2 ** -20, z = M.zeta(1 + e)[0]; near(e * z, 1, 1e-6); near(z - 1 / e, EG, 1e-5); ok(M.zeta(1)[0] === Infinity, 'pole at 1'); }
  // conjugate symmetry and the functional equation
  for (const [a, b] of [[0.3, 5], [0.1, 17.5], [0.7, 33], [-0.5, 40], [0.5, 100], [0.2, 230], [0.9, 3]]) {
    const z = M.zeta(a, b), w = M.zeta(1 - a, -b), c = M.chi(a, b), r = [c[0] * w[0] - c[1] * w[1], c[0] * w[1] + c[1] * w[0]];
    ok(Math.hypot(z[0] - r[0], z[1] - r[1]) < 1e-10 * Math.max(1, Math.hypot(z[0], z[1])), `functional equation at ${a}+${b}i`);
    const zc = M.zeta(a, -b); near(zc[0], z[0], 1e-12); near(zc[1], -z[1], 1e-12);
  }
  for (const t of [3, 10, 31.7, 77, 150, 236]) near(M.hardyZc(t)[1], 0, 1e-10);
  near(M.theta(0), 0, 1e-12);
  // zeros against published values
  const pub = [14.134725141734693, 21.022039638771555, 25.010857580145688, 30.424876125859513, 32.935061587739189,
    37.586178158825671, 40.918719012147495, 43.327073280914999, 48.005150881167159, 49.773832477672302];
  const zs = M.zeros(100);
  pub.forEach((g, i) => near(zs[i], g, 1e-9));
  near(zs[99], 236.524229665816205, 1e-9);
  for (const g of zs.slice(0, 30)) { const z = M.zeta(0.5, g); ok(Math.hypot(z[0], z[1]) < 1e-9, 'zeta vanishes at each zero'); }
  ok(M.zerosBelow(100).length === 29, 'N(100) = 29');
  for (const T of [20, 50, 100, 150, 200, 236]) ok(Math.abs(M.zerosBelow(T).length - M.rvm(T)) < 1.5, `N(T) follows theta/pi + 1 at ${T}`);
  // Euler product
  near(M.eulerProduct(2, 3), 1.5, 1e-14);                                   // (4/3)(9/8): the sum over 2^a 3^b
  { let s = 0; for (let a = 0; a < 60; a++) for (let b = 0; b < 40; b++) s += 2 ** (-3 * a) * 3 ** (-3 * b); near(M.eulerProduct(3, 3), s, 1e-14); }
  for (const s of [1.2, 2, 3.5]) ok(M.eulerProduct(s, 97) < M.zeta(s)[0] && M.eulerProduct(s, 97) > M.dirichletSum(s, 97), 'sum < product < zeta');
  near(M.eulerProduct(2, 100000) / M.zeta(2)[0], 1, 2e-6);
  near(M.eulerProduct(1, 100000) / Math.log(100000), Math.exp(EG), 0.01);     // Mertens: prod p/(p-1) ~ e^gamma ln P
  ok(M.eulerProduct(2, 7) / M.zeta(2)[0] < M.eulerProduct(2, 97) / M.zeta(2)[0], 'more primes, closer');
  // primes and li
  [[100, 25], [1000, 168], [10000, 1229], [100000, 9592], [1000000, 78498]].forEach(([x, c]) => ok(M.primePi(x) === c, `pi(${x}) = ${c}`));
  near(M.li(2), 1.0451637801174927, 1e-12); near(M.li(1e6), 78627.549159462182, 1e-6); near(M.Li(1e6), 78626.504, 1e-3);
  // psi
  near(M.psi(10), Math.log(2520), 1e-12); near(M.psi(20), Math.log(232792560), 1e-12); near(M.psi(100), 94.0453112293574, 1e-9);
  near(M.vonMangoldt(27), Math.log(3), 1e-15); ok(M.vonMangoldt(12) === 0, 'Lambda(12) = 0'); near(M.vonMangoldt(97), Math.log(97), 1e-15);
  // explicit formula
  let e10 = 0, e100 = 0;
  for (const x of [10.5, 20.5, 26.5, 50.5, 62.5, 74.5]) { const p = M.psi(x), r100 = M.explicitPsi(x, 100); ok(Math.abs(r100 - p) < 0.25, `explicit formula at ${x}`); e100 += Math.abs(r100 - p); e10 += Math.abs(M.explicitPsi(x, 10) - p); }
  ok(e100 < e10, 'more zeros, better');
  near(M.explicitPsi(7, 100), M.psi(6.5) + Math.log(7) / 2, 0.05);         // the midpoint at a jump
  near(M.explicitPsi(30.5, 0), 30.5 - Math.log(2 * PI) - 0.5 * Math.log(1 - 30.5 ** -2), 1e-12);
};
