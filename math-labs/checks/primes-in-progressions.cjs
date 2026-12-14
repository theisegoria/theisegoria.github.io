// Primes in arithmetic progressions. (1) The sieve gives pi(10^6) = 78498 and the published class counts
// pi(10^6; 4, 1) = 39175, pi(10^6; 4, 3) = 39322, pi(10^6; 3, 1) = 39231, pi(10^6; 3, 2) = 39266; the first x with
// pi(x; 4, 1) > pi(x; 4, 3) is 26861 (Leech 1957), with counts 1473 and 1472; there is no reversal mod 3 below 10^6
// (the first is at 608981813029); the race envelopes agree with direct counts. (2) Dirichlet characters: phi(q) of
// them, multiplicative, rows and columns orthogonal, the number of real characters is the number of elements of order
// at most 2. (3) L(1, chi) from the digamma formula matches the class number formula closed forms (pi/4, pi/(3 sqrt 3),
// 2 ln(golden ratio)/sqrt 5, ...), matches the partial sums to within q/N (Leibniz's error 1/(4K) for chi_4) and is nonzero for every nonprincipal
// character mod q <= 30; the Meissel-Mertens constant 0.2614972 appears in sum 1/p - ln ln x.
module.exports = (M, { ok, near, values }) => {
  const P = M.primes();
  ok(P.length === 78498 && P[0] === 2 && P[P.length - 1] === 999983, 'pi(10^6) = 78498, the last prime below 10^6 is 999983');
  { const C = M.piq(1e6, 4); values([C.c[1], C.c[3]], [39175, 39322]); }
  { const C = M.piq(1e6, 3); values([C.c[1], C.c[2]], [39231, 39266]); }
  { const C = M.piq(1e6, 8); values([C.c[1], C.c[3], C.c[5], C.c[7]], [19552, 19653, 19623, 19669]); }
  ok(M.firstReversal(4) === 26861, 'the first lead of primes 1 mod 4 is at 26861');
  { const C = M.piq(26861, 4), B = M.piq(26860, 4); ok(C.c[1] === 1473 && C.c[3] === 1472, 'pi(26861;4,1) = 1473 > 1472'); ok(B.c[1] <= B.c[3], 'tied or behind just before 26861'); }
  ok(M.firstReversal(3) === null, 'no reversal mod 3 below 10^6');
  { const R = M.race(4, 1e6, 64); ok(R.runs.length === 53 && R.runs[1][0] === 616841 && R.runs[52][1] === 633799, '53 reversal intervals mod 4 below 10^6, the later ones between 616841 and 633799'); ok(R.share > 0.97, `primes 3 mod 4 lead on ${R.share} of [2, 10^6]`); values(R.cnt, [39175, 39322]); }
  { const R = M.race(8, 1e6, 32); ok(R.runs.length === 0 && R.share > 0.9999, 'mod 8: the class 1 is never strictly ahead of 3, 5 or 7 below 10^6, and is last on 99.99% of [2, 10^6]'); }
  { const R = M.race(3, 1e6, 32); ok(R.share === 1, 'mod 3: primes 2 mod 3 lead at every x below 10^6'); }
  // the envelope at the end of the race equals the direct count
  { const R = M.race(5, 1e5, 50), C = M.piq(1e5, 5); R.U.forEach((a, s) => { const e = C.c[a] - C.tot / 4; ok(R.mn[s][49] <= e + 1e-9 && e <= R.mx[s][49] + 1e-9, `race envelope of class ${a} contains its final value`); }); values(R.cnt, Array.from(R.U, (a) => C.c[a])); }

  // 2. characters
  for (let q = 3; q <= 30; q++) {
    const G = M.charGroup(q), ph = M.phi(q);
    ok(G.chars.length === ph && G.chars[0].ord === 1, `phi(${q}) = ${ph} characters, the first principal`);
    for (let j = 0; j < ph; j++) for (let k = 0; k < ph; k++) { const z = M.rowInner(q, j, k); if (Math.abs(z[0] - (j === k ? ph : 0)) > 1e-9 || Math.abs(z[1]) > 1e-9) ok(false, `rows ${j}, ${k} mod ${q} not orthogonal`); }
    for (const a of G.U) for (const n of G.U) { const z = M.orthoSum(q, a, n); if (Math.abs(z[0] - (a === n ? ph : 0)) > 1e-9 || Math.abs(z[1]) > 1e-9) ok(false, `column orthogonality fails mod ${q} at ${a}, ${n}`); }
    for (let j = 0; j < ph; j++) for (const a of G.U) for (const b of G.U) { const x = M.chiVal(G, j, a), y = M.chiVal(G, j, b), z = M.chiVal(G, j, (a * b) % q); if (Math.abs(x[0] * y[0] - x[1] * y[1] - z[0]) > 1e-9 || Math.abs(x[0] * y[1] + x[1] * y[0] - z[1]) > 1e-9) ok(false, `chi_${j} mod ${q} not multiplicative`); }
    const inv = G.U.filter((a) => (a * a) % q === 1).length;
    ok(G.chars.filter((c) => c.real).length === inv, `mod ${q}: ${inv} real characters`);
  }
  ok(M.charGroup(7).chars.map((c) => c.ord).join() === '1,2,3,3,6,6' && M.charGroup(8).chars.every((c) => c.real), 'character orders mod 7; mod 8 all real');
  ok(M.mulOrder(3, 7) === 6 && M.mulOrder(2, 7) === 3 && M.inverse(3, 7) === 5, 'orders and inverses mod 7');

  // 3. L(1, chi)
  near(M.digamma(1), -0.5772156649015329, 1e-13);
  near(M.digamma(0.25) - M.digamma(0.75), -Math.PI, 1e-12);
  near(M.L1(4, 1)[0], Math.PI / 4, 1e-12);
  near(M.L1(3, 1)[0], Math.PI / (3 * Math.sqrt(3)), 1e-12);
  near(M.L1(5, 1)[0], 2 * Math.log((1 + Math.sqrt(5)) / 2) / Math.sqrt(5), 1e-12);
  near(M.L1(7, 1)[0], Math.PI / Math.sqrt(7), 1e-12);
  // every real nonprincipal character mod q <= 16 has a closed form from the class number formula
  for (let q = 3; q <= 16; q++) { const G = M.charGroup(q); G.chars.forEach((c, j) => { if (j && c.real) ok(M.closedForm(M.L1(q, j)) !== null, `L(1, chi_${j} mod ${q}) has a closed form`); }); }
  let minAbs = Infinity;
  for (let q = 3; q <= 30; q++) { const G = M.charGroup(q); for (let j = 1; j < G.phi; j++) { const z = M.L1(q, j); minAbs = Math.min(minAbs, Math.hypot(z[0], z[1])); } }
  ok(minAbs > 0.2, `|L(1, chi)| >= ${minAbs.toFixed(3)} for every nonprincipal character mod q <= 30`);
  for (const [q, j] of [[4, 1], [5, 2], [7, 3], [13, 5], [16, 4]]) {
    const S = M.partialSums(q, j, 10000), z = M.L1(q, j);
    ok(Math.hypot(S.re[10000] - z[0], S.im[10000] - z[1]) < q / 10000, `partial sums mod ${q} converge to L(1, chi_${j})`);
  }
  { const S = M.partialSums(4, 1, 10000); near(S.re[9999], Math.PI / 4 - 1 / 20000, 1e-9); }  // Leibniz: 5000 terms fall short of pi/4 by 1/(4K) = 1/20000
  // sums of 1/p
  { const R = M.recipSums(4); near(R.tot[R.tot.length - 1] - Math.log(Math.log(1e6)), 0.2614972128, 1e-3); }
  { const R = M.recipSums(5), n = R.xs.length - 1, k3 = R.xs.findIndex((x) => x >= 1000);
    R.ys.forEach((ys) => { const s = (ys[n] - ys[k3]) / (Math.log(Math.log(1e6)) - Math.log(Math.log(R.xs[k3]))); ok(Math.abs(s - 0.25) < 0.05, `slope ${s.toFixed(3)} near 1/4`); }); }
};
