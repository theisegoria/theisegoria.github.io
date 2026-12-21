// Checks for the number theory models (topics/number-theory.js): Euclid and Bezout, the Chinese remainder theorem,
// Euler's theorem, orders and primitive roots, and the textbook RSA example with p = 61, q = 53.
module.exports = (M, { ok, near }) => {
  // extended Euclid: x a + y b = gcd for many pairs, and the classical 240, 46 example
  for (const [a, b] of [[240, 46], [5, 7], [13, 8], [1071, 462], [99, 78], [17, 5]]) { const E = M.egcd(a, b); ok(E.x * a + E.y * b === E.g && E.g === M.gcd(a, b), `Bezout ${a}, ${b}`); }
  ok(M.egcd(1071, 462).g === 21 && M.egcd(1071, 462).rows.length === 3, 'Euclid 1071, 462 takes three divisions');
  ok(M.egcd(13, 8).rows.length === 5, 'consecutive Fibonacci numbers are the slowest case');
  // CRT: x = 2 mod 5, 3 mod 7 is 17; the textbook Sunzi problem 2 mod 3, 3 mod 5, 2 mod 7 is 23; incompatible moduli have no solution
  ok(M.crt(2, 5, 3, 7).x === 17 && M.crt(2, 5, 3, 7).l === 35, 'CRT 17 mod 35');
  { const a = M.crt(2, 3, 3, 5); const b = M.crt(a.x, a.l, 2, 7); ok(b.x === 23 && b.l === 105, 'Sunzi 23'); }
  ok(M.crt(1, 4, 2, 6) === null && M.crt(1, 4, 3, 6).x === 9 && M.crt(1, 4, 3, 6).l === 12, 'non-coprime moduli');
  for (let m = 2; m <= 12; m++) for (let n = 2; n <= 12; n++) for (const [r, s] of [[0, 1], [1, 1], [m - 1, n - 1]]) { const c = M.crt(r, m, s, n); if (c) ok(M.mod(c.x - r, m) === 0 && M.mod(c.x - s, n) === 0 && c.x < M.lcm(m, n), 'CRT solution satisfies both'); else ok(M.mod(r - s, M.gcd(m, n)) !== 0, 'no solution only when r, s differ mod gcd'); }
  // Euler's totient and Euler's theorem a^phi(n) = 1 for every unit
  ok([1, 1, 2, 2, 4, 2, 6, 4, 6, 4].every((f, i) => M.phi(i + 1 > 1 ? i + 1 : 2) === (i ? f : 1)), 'phi(2..10)');
  ok(M.phi(36) === 12 && M.phi(97) === 96 && M.phi(100) === 40, 'phi values');
  for (let n = 2; n <= 60; n++) ok(M.units(n).every((a) => M.powmod(a, M.phi(n), n) === 1 % n && M.phi(n) % M.ord(a, n) === 0), `Euler and Lagrange mod ${n}`);
  // multiplication by a unit permutes the units: the cycles partition them into phi/ord cosets of equal length
  for (const [a, n] of [[2, 15], [3, 20], [7, 9]]) { const C = M.cyclesOf(a, n), o = M.ord(a, n); ok(C.every((c) => c.length === o) && C.length * o === M.phi(n), `cosets of <${a}> mod ${n}`); }
  // primitive roots: 2 mod 13, 3 mod 7, 5 mod 18; phi(phi(n)) of them when they exist; none mod 8, 12, 15
  ok(M.primRoots(13).includes(2) && M.primRoots(7).includes(3) && M.primRoots(18).join() === '5,11', 'primitive roots');
  for (const n of [2, 3, 4, 5, 9, 11, 25, 27, 49, 10, 22, 50, 26]) ok(M.primRoots(n).length === M.phi(M.phi(n)), `phi(phi(${n})) primitive roots`);
  for (const n of [8, 12, 15, 16, 20, 21, 24]) ok(M.primRoots(n).length === 0, `no primitive root mod ${n}`);
  // RSA with p = 61, q = 53: N = 3233, phi = 3120, e = 17, d = 2753, 65 -> 2790 -> 65
  { const K = M.rsaKeys(61, 53, 17); ok(K.N === 3233 && K.f === 3120 && K.e === 17 && K.d === 2753, 'RSA keys'); ok(M.powmod(65, 17, 3233) === 2790 && M.powmod(2790, 2753, 3233) === 65, 'RSA round trip'); }
  { const K = M.rsaKeys(5, 11); ok(K.e === 3 && K.d === 27 && M.powmod(7, 3, 55) === 13 && M.powmod(13, 27, 55) === 7, 'toy RSA of the page'); }
  // decryption works for every message, including those sharing a factor with squarefree N
  for (const [p, q] of [[3, 5], [5, 11], [7, 13], [11, 17]]) { const K = M.rsaKeys(p, q); let all = true; for (let m = 0; m < K.N; m++) if (M.powmod(M.powmod(m, K.e, K.N), K.d, K.N) !== m) all = false; ok(all, `RSA decrypts every m mod ${K.N}`); }
  near(M.primRoots(41).length, 16, 1e-9);
};
