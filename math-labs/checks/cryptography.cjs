// Cryptography: the listed primes are safe primes with a true generator; Diffie-Hellman keys agree; baby-step giant-step
// recovers every tested logarithm within 2 ceil(sqrt(p - 1)) operations; Miller-Rabin never rejects a prime, Carmichael numbers
// fool Fermat for every coprime base, and strong liars respect Rabin's phi(n)/4 bound; Pollard's rho returns true factors and
// Floyd meets at a multiple of the cycle length; LLL preserves |det| and the lattice, meets the Lovasz and size conditions,
// and the subset-sum attack recovers every tested message.
module.exports = (M, { ok, near }) => {
  for (const p of M.PRIMES) {
    ok(M.isPrime(p) && M.isPrime((p - 1) / 2), `safe prime ${p}`);
    const g = M.primRoot(p), seen = new Set(); let e = 1; for (let i = 0; i < p - 1; i++) { seen.add(e); e = (e * g) % p; }
    ok(seen.size === p - 1, 'generator');
    for (const [a, b] of [[123, 456], [p - 3, 17], [2, p - 2]]) {
      const A = M.modpow(g, a, p), B = M.modpow(g, b, p); ok(M.modpow(B, a, p) === M.modpow(A, b, p), 'shared key');
      const r = M.bsgs(g, A, p); ok(r.x !== null && M.modpow(g, r.x, p) === A && r.x === a % (p - 1), 'bsgs');
      ok(r.ops <= 2 * Math.ceil(Math.sqrt(p - 1)), 'bsgs cost');
    }
  }
  ok(M.modpow(2, 340, 341) === 1, "341 is a Fermat pseudoprime"); ok(!M.mrBase(341, 2), 'Miller-Rabin catches the Fermat pseudoprime 341');
  for (const q of [997, 7919, 10007]) ok([2, 3, 5, 7, 11, 13].every((a) => M.mrBase(q, a)), 'primes always pass');
  for (const n of [561, 1105, 1729, 2821, 8911]) { const l = M.liars(n); ok(l.fermat === l.phi, `Carmichael ${n}`); ok(l.strong <= l.phi / 4, 'Rabin bound'); }
  for (const n of [2047, 3277, 4033, 8051, 10403]) { const l = M.liars(n); ok(l.strong <= l.phi / 4 && M.mrBase(n, n - 1), 'bound and n-1 is a liar'); }
  ok(M.mrBase(2047, 2) && M.mrBase(3277, 2) && M.mrBase(4033, 2), 'strong pseudoprimes to base 2');
  for (const [n, c] of [[8051, 1], [10403, 1], [1003, 2], [2047, 1], [4033, 1]]) {
    const r = M.rho(n, c); ok(r.found && n % r.d === 0, `rho ${n}`);
    const s = M.rhoShape(r.d, c), meet = Math.max(1, Math.ceil(s.mu / s.lam) * s.lam); ok(r.k === meet, 'Floyd meets at the first multiple of lambda past mu');
  }
  ok(!M.rho(1003, 1).found, 'rho can fail and needs another c');
  // LLL
  const bases = [[[2, 3, 1], [3, 5, 2], [5, 7, 4]], [[1, 0, 0], [4, 1, 0], [7, 3, 1]], [[5, 7, 2], [9, 13, 4], [3, 8, 11]], [[2, 3, 1], [3, 5, 2], [-6, 2, 5]]];
  for (const B of bases) for (const delta of [0.5, 0.75, 0.99]) {
    const R = M.lll(B, delta).B, G = M.gso(R);
    near(Math.abs(M.det3(R)), Math.abs(M.det3(B)), 1e-9);
    for (let i = 1; i < 3; i++) { for (let j = 0; j < i; j++) ok(Math.abs(G.mu[i][j]) <= 0.5 + 1e-9, 'size reduced'); ok(G.nrm[i] >= (delta - G.mu[i][i - 1] ** 2) * G.nrm[i - 1] - 1e-9, 'Lovasz'); }
    ok(M.defect(R) <= M.defect(B) + 1e-9, 'defect does not grow');
    // every reduced vector is an integer combination of the given basis (same lattice)
    const inv = (m) => { const d = M.det3(m), c = (a, b, e, f) => a * f - b * e; return [[c(m[1][1], m[1][2], m[2][1], m[2][2]), -c(m[0][1], m[0][2], m[2][1], m[2][2]), c(m[0][1], m[0][2], m[1][1], m[1][2])], [-c(m[1][0], m[1][2], m[2][0], m[2][2]), c(m[0][0], m[0][2], m[2][0], m[2][2]), -c(m[0][0], m[0][2], m[1][0], m[1][2])], [c(m[1][0], m[1][1], m[2][0], m[2][1]), -c(m[0][0], m[0][1], m[2][0], m[2][1]), c(m[0][0], m[0][1], m[1][0], m[1][1])]].map((r) => r.map((x) => x / d)); };
    const Bi = inv(B);
    for (const v of R) { const co = [0, 1, 2].map((j) => v[0] * Bi[0][j] + v[1] * Bi[1][j] + v[2] * Bi[2][j]); ok(co.every((x) => Math.abs(x - Math.round(x)) < 1e-9), 'same lattice'); }
  }
  { const R = M.lll(bases[0], 0.75).B; ok(R.every((v) => Math.hypot(...v) === Math.SQRT2), 'hidden fcc basis'); }
  const w = M.knapsack(10, 16, 7);
  ok(M.knapsackAttack(w, new Array(10).fill(0)).density < 0.9408, 'low density');
  for (let m = 1; m < 1024; m += 37) { const x = Array.from({ length: 10 }, (_, i) => (m >> i) & 1); ok(M.knapsackAttack(w, x).ok, `knapsack ${m}`); }
};
