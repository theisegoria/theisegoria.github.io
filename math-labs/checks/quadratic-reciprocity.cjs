// Quadratic residues and reciprocity. (1) Euler's criterion, a brute-force search for square roots and Gauss's lemma give the
// same Legendre symbol for every pair of odd primes up to 200; reciprocity (p/q)(q/p) = (-1)^((p-1)/2 (q-1)/2) holds for all
// of them; the supplements (-1/p) = (-1)^((p-1)/2) and (2/p) = 1 iff p = +-1 mod 8 hold; exactly (p-1)/2 of the nonzero
// residues are squares. (2) Eisenstein: S1 + S2 counts the whole rectangle, S1 counts the points below the diagonal by brute
// force, and (q/p) = (-1)^S1. (3) Zagier: the map is an involution of S(p) = {x^2 + 4yz = p} with the single fixed point
// (1, 1, k), |S(p)| is odd, the path from that point ends on y = z and gives the unique representation p = a^2 + b^2 with a odd
// (cross-checked by brute force and by r_2(p) = 8), the walk covers S(p) for p <= 197 but only 15 of 29 triples for p = 229,
// and every windmill has area p with Zagier's map
// keeping its cells. Published values: the primes below 100 for which 5 is a residue are 11, 19, 29, 31, 41, 59, 61, 71, 79, 89.
module.exports = (M, { ok, near, values }) => {
  const P = M.PR.filter((n) => n < 200);

  // 1. three computations of the Legendre symbol, and the law itself
  let pairs = 0;
  for (const p of P) for (const q of P) {
    if (p === q) continue;
    const e = M.euler(p, q), b = M.legendreBrute(p, q), g = M.gauss(p, q).mu % 2 ? -1 : 1;
    if (e !== b || e !== g) ok(false, `(${p}/${q}): Euler ${e}, search ${b}, Gauss ${g}`);
    if (M.euler(p, q) * M.euler(q, p) !== M.recipSign(p, q)) ok(false, `reciprocity fails for ${p}, ${q}`);
    pairs++;
  }
  ok(pairs === P.length * (P.length - 1), `Euler, brute force and Gauss's lemma agree, and reciprocity holds, for ${pairs} ordered pairs`);
  ok(M.euler(7, 19) === 1 && M.euler(19, 7) === -1 && M.euler(13, 17) === 1 && M.euler(17, 13) === 1 && M.euler(3, 5) === -1, 'sample symbols (7/19) = 1, (19/7) = -1, (13/17) = (17/13) = 1, (3/5) = -1');
  for (const p of P) {
    ok(M.euler(p - 1, p) === (p % 4 === 1 ? 1 : -1), `(-1/${p}) = (-1)^((p-1)/2)`);
    ok(M.euler(2, p) === ([1, 7].includes(p % 8) ? 1 : -1), `(2/${p}) depends on p mod 8`);
    let sq = 0; for (let a = 1; a < p; a++) if (M.euler(a, p) === 1) sq++;
    ok(sq === (p - 1) / 2, `half of the nonzero residues mod ${p} are squares`);
  }
  values(M.PR.filter((p) => p < 100 && p !== 5 && M.euler(5, p) === 1), [11, 19, 29, 31, 41, 59, 61, 71, 79, 89]);
  { const G = M.gauss(5, 13); values(G.res, [5, 10, 2, 7, 12, 4]); ok(G.mu === 3 && M.euler(5, 13) === -1, "Gauss's lemma for (5/13): three residues above 6.5"); }

  // 2. Eisenstein's lattice count
  for (const p of M.EP) for (const q of M.EP) {
    if (p === q) continue;
    const E = M.eisenstein(p, q);
    if (E.S1 + E.S2 !== E.hp * E.hq || E.S1 !== M.latticeBelow(p, q) || E.on !== 0 || (E.S1 % 2 ? -1 : 1) !== M.euler(q, p)) ok(false, `Eisenstein fails for ${p}, ${q}`);
  }
  { const E = M.eisenstein(17, 11); values([E.S1, E.S2], [19, 21]); values(E.col, [0, 1, 1, 2, 3, 3, 4, 5]); }
  ok(M.eisenstein(7, 7).on === 3, 'with p = q the diagonal meets (p-1)/2 lattice points');

  // 3. Zagier's involution and the windmills
  for (const p of M.PR.filter((n) => n % 4 === 1 && n < 400)) {
    const S = M.triples(p), key = (v) => v.join(','), set = new Set(S.map(key));
    let fixed = 0;
    for (const v of S) {
      const w = M.zag(v);
      if (!set.has(key(w)) || key(M.zag(w)) !== key(v)) ok(false, `Zagier's map is not an involution of S(${p}) at ${key(v)}`);
      if (key(w) === key(v)) fixed++;
      if (v[0] ** 2 + 4 * v[1] * v[2] !== p) ok(false, 'triple off the surface');
    }
    ok(fixed === 1 && set.has(`1,1,${(p - 1) / 4}`) && S.length % 2 === 1, `S(${p}) has ${S.length} points, an odd number, and one fixed point of Zagier's map`);
    const Pa = M.zagPath(p), end = Pa.pts[Pa.pts.length - 1], ab = M.twoSquares(p);
    ok(Pa.endBy === 'swap' && end[1] === end[2] && end[0] === ab[0] && 2 * end[1] === ab[1], `the path for ${p} ends at (${key(end)}), ${p} = ${ab[0]}^2 + ${ab[1]}^2`);
    ok(M.r2(p) === 8, `r_2(${p}) = 8`);
    if (p < 200) for (let j = 0; j < Pa.pts.length; j++) {
      const c = M.cells(Pa.pts[j], Pa.chis[j]);
      if (c.length !== p || new Set(c.map((x) => x[0] + ',' + x[1])).size !== p) ok(false, `windmill of ${key(Pa.pts[j])} does not tile ${p} cells`);
      if (j && Pa.ops[j - 1].kind === 'zag') {
        const a = M.cells(Pa.pts[j - 1], Pa.chis[j - 1]).map((x) => x[0] + ',' + x[1]).sort().join(';'), b = c.map((x) => x[0] + ',' + x[1]).sort().join(';');
        if (a !== b) ok(false, `Zagier's map at step ${j} for ${p} changes the cells`);
      }
    }
  }
  values(M.zagPath(41).pts.map((v) => v.join(',')), ['1,1,10', '1,10,1', '3,1,8', '3,8,1', '5,1,4', '5,4,1', '3,4,2', '3,2,4', '1,2,5', '1,5,2', '5,2,2']);
  ok(M.P41.every((p) => M.zagPath(p).pts.length === M.triples(p).length), 'for every prime in the experiment the walk visits all of S(p)');
  ok(M.zagPath(229).pts.length === 15 && M.triples(229).length === 29, 'for p = 229 the walk visits 15 of the 29 triples');
  ok(M.triples(19).length === 0 && M.twoSquares(19) === null && M.r2(19) === 0, 'a prime 3 mod 4 is not a sum of two squares and S(19) is empty');
  // keeping the cells needs the turn of the pinwheel: without it the middle case fails
  { const v = [1, 2, 2], w = M.zag(v), k = (c) => c.map((x) => x[0] + ',' + x[1]).sort().join(';'); ok(M.zagCase(v) === 1 && k(M.cells(v, 1)) !== k(M.cells(w, 1)) && k(M.cells(v, 1)) === k(M.cells(w, -1)), 'middle case: same cells only with the pinwheel reversed'); }
  near(M.windmill([3, 2, 1]).reduce((s, r) => s + (r[2] - r[0]) * (r[3] - r[1]), 0), 17, 1e-12);
};
