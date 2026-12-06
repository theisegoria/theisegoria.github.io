// Partitions and generating functions. Partitions: brute-force enumeration agrees with Euler's pentagonal recurrence,
// with the product expansion and with the published values p(100), p(200), p(1000); conjugation and Franklin's
// involution are involutions with the stated effect, and Franklin's fixed points are exactly the pentagonal ones, so
// e(n) - o(n) reproduces prod (1 - x^k); Glaisher-type identities (distinct = odd parts, self-conjugate = distinct odd
// parts, k parts = largest part k); Ramanujan's three congruences; the Hardy-Ramanujan ratio rises toward 1.
// Plane partitions: MacMahon's box formula and its q-analogue agree with brute force; the q-polynomial is palindromic
// with total equal to the box count; unrestricted plane partitions 1, 1, 3, 6, 13, 24, 48, 86, 160, 282, 500 (OEIS A000219);
// the coupled chain returns plane partitions, the animation from the empty box ends at the sample, and on a small box
// the samples are uniform; the lozenge counts are ab, bc, ca; the ellipse touches all six sides of the hexagon.
module.exports = (M, { ok, near, values }) => {
  // 1. counting partitions three ways
  const P = M.pTable(60);
  for (let n = 0; n <= 22; n++) ok(M.partitions(n).length === P[n], `p(${n}) by enumeration`);
  values(M.pBounded(60, 60), Array.from(P));
  ok(M.pTable(200)[200] === 3972999029388 && M.pTable(100)[100] === 190569292, 'p(100), p(200) (MacMahon)');
  const PB = M.pBig(1000);
  ok(PB[1000] === 24061467864032622473692149727991n, 'p(1000)');
  ok(PB.slice(0, 201).every((x, i) => Number(x) === M.pTable(200)[i]), 'BigInt and Number tables agree');
  // every partition is a partition of n with parts in decreasing order, and no two are equal
  for (const n of [7, 12, 16]) {
    const L = M.partitions(n), keys = new Set(L.map((l) => l.join(',')));
    ok(keys.size === L.length && L.every((l) => M.sumOf(l) === n && l.every((x, i) => i === 0 || x <= l[i - 1])), `partitions of ${n} are distinct and valid`);
  }
  // 2. conjugation: an involution that preserves n, swaps length and largest part, keeps the Durfee square
  for (const n of [9, 14, 18]) for (const l of M.partitions(n)) {
    const c = M.conjugate(l);
    if (M.sumOf(c) !== n || c.length !== l[0] || c[0] !== l.length || M.durfee(c) !== M.durfee(l) || M.conjugate(c).join() !== l.join()) { ok(false, `conjugation fails on ${l}`); }
  }
  ok(true, 'conjugation');
  const PK = M.pParts(20);
  for (const n of [10, 15, 20]) for (let k = 1; k <= n; k++) ok(PK[n][k] === M.partitions(n).filter((l) => l.length === k).length && PK[n][k] === M.partitions(n).filter((l) => l[0] === k).length, `p(${n}, ${k}) = largest part ${k}`);
  // self-conjugate = distinct odd parts
  const DO = M.distinctOdd(20);
  for (let n = 1; n <= 20; n++) ok(M.partitions(n).filter((l) => M.conjugate(l).join() === l.join()).length === DO[n], `self-conjugate ${n}`);
  // Euler: distinct parts = odd parts
  for (let n = 1; n <= 22; n++) ok(M.distinctPartitions(n).length === M.partitions(n).filter((l) => l.every((x) => x % 2)).length, `distinct = odd at ${n}`);
  // 3. Franklin's involution
  const EP = M.eulerProduct(40), DP = M.distinctParity(40);
  for (let n = 1; n <= 22; n++) {
    let fixed = 0, bad = 0;
    for (const l of M.distinctPartitions(n)) {
      const f = M.franklin(l);
      if (f.kind === 'fixed') { fixed++; continue; }
      const g = M.franklin(f.image);
      if (!M.isDistinct(f.image) || M.sumOf(f.image) !== n || Math.abs(f.image.length - l.length) !== 1 || g.kind === 'fixed' || g.image.join() !== l.join()) bad++;
      // the boxes it moves start in lambda and end in the image
      const cellsIn = (lam, [i, j]) => i < lam.length && j < lam[i];
      if (!f.moves.every((m) => cellsIn(l, m.from) && cellsIn(f.image, m.to))) bad++;
    }
    const pent = M.pentagonalTerms(n).some((t) => t.g === n);
    ok(bad === 0 && fixed === (pent ? 1 : 0), `Franklin at ${n}: ${bad} bad, ${fixed} fixed`);
  }
  for (let n = 0; n <= 40; n++) ok(DP.e[n] - DP.o[n] === EP[n], `pentagonal number theorem at ${n}`);
  values(M.pentagonalTerms(40).map((t) => t.g), [1, 2, 5, 7, 12, 15, 22, 26, 35, 40]);
  // 4. Ramanujan's congruences
  for (let k = 0; 5 * k + 4 <= 1000; k++) if (PB[5 * k + 4] % 5n !== 0n) ok(false, `p(5k+4) at ${k}`);
  for (let k = 0; 7 * k + 5 <= 1000; k++) if (PB[7 * k + 5] % 7n !== 0n) ok(false, `p(7k+5) at ${k}`);
  for (let k = 0; 11 * k + 6 <= 1000; k++) if (PB[11 * k + 6] % 11n !== 0n) ok(false, `p(11k+6) at ${k}`);
  ok(PB[3] % 5n !== 0n && PB[13] % 5n !== 0n, 'other residues are not all zero');
  // 5. Hardy-Ramanujan: the ratio increases toward 1 (0.956 at 100, 0.986 at 1000)
  const ratio = (n) => Math.exp(M.logBig(PB[n]) - M.logHR(n));
  near(ratio(100), M.pTable(100)[100] / M.hardyRamanujan(100), 1e-9);
  ok([10, 50, 100, 200, 500, 1000].every((n, i, a) => i === 0 || ratio(n) > ratio(a[i - 1])), 'ratio increases');
  near(ratio(1000), 0.98605, 2e-4); near(ratio(100), 0.95628, 2e-4);

  // 6. plane partitions: MacMahon against brute force
  for (const [a, b, c] of [[1, 1, 5], [1, 3, 4], [2, 2, 2], [2, 3, 2], [3, 3, 3], [2, 4, 3], [3, 3, 4]]) {
    const all = M.enumeratePP(a, b, c);
    ok(BigInt(all.length) === M.macmahon(a, b, c), `MacMahon ${a}x${b}x${c}`);
    const byVol = new Array(a * b * c + 1).fill(0); for (const h of all) byVol[M.volume(h)]++;
    values(M.macmahonQ(a, b, c).map(Number), byVol);
    ok(all.every((h) => M.isPlanePartition(h, a, b, c)), 'enumerated stacks are plane partitions');
  }
  ok(M.macmahon(2, 2, 2) === 20n && M.macmahon(3, 3, 3) === 980n, 'known values 20 and 980');
  for (const [a, b, c] of [[5, 6, 7], [12, 12, 12]]) {
    const Q = M.macmahonQ(a, b, c);
    ok(Q.reduce((s, x) => s + x, 0n) === M.macmahon(a, b, c) && Q.every((x, i) => x === Q[Q.length - 1 - i] && x > 0n), `q-MacMahon ${a}x${b}x${c} is palindromic with the right total`);
  }
  values(M.planePartitionCounts(10), [1, 1, 3, 6, 13, 24, 48, 86, 160, 282, 500]);
  // 7. sampling: valid, reproducible from the empty box, uniform on a small box, mean volume abc/2
  for (const [a, b, c, s] of [[4, 4, 4, 1], [7, 5, 3, 9], [12, 12, 12, 2]]) {
    const smp = M.cftp(a, b, c, s);
    ok(M.isPlanePartition(smp.h, a, b, c), 'sample is a plane partition');
    ok(M.chainFromEmpty(a, b, c, s, smp.T, smp.T).join() === Array.from(smp.h).join(), 'the chain from the empty box ends at the sample');
  }
  {
    const counts = new Map(); let vs = 0; const NS = 4000;
    for (let s = 1; s <= NS; s++) { const h = M.cftp(2, 2, 2, s * 7919).h, key = h.join(); counts.set(key, (counts.get(key) || 0) + 1); vs += M.volume(h); }
    ok(counts.size === 20, `all 20 stacks of the 2x2x2 box occur (${counts.size})`);
    let chi = 0; for (const n of counts.values()) chi += (n - NS / 20) ** 2 / (NS / 20);
    ok(chi < 45, `uniform on the 2x2x2 box (chi-square ${chi.toFixed(1)} on 19 degrees of freedom)`);
    near(vs / NS, 4, 0.12);
  }
  // 8. lozenges and the inscribed ellipse
  for (const [a, b, c] of [[3, 5, 4], [8, 8, 8], [2, 7, 5]]) {
    const h = M.cftp(a, b, c, 3).h, lz = M.lozenges(h, a, b, c), cnt = [0, 0, 0];
    for (const z of lz) cnt[z.type]++;
    values(cnt, [a * b, b * c, c * a]);
    const E = M.inscribedEllipse(a, b, c);
    for (const sd of E.sides) near(sd.n[0] * sd.n[0] * E.A[0][0] + 2 * sd.n[0] * sd.n[1] * E.A[0][1] + sd.n[1] * sd.n[1] * E.A[1][1], sd.d * sd.d, 1e-9);
    // points of the ellipse lie inside the hexagon and touch each side once
    const pts = Array.from({ length: 2000 }, (_, i) => E.point((2 * Math.PI * i) / 2000));
    for (const sd of E.sides) { const m = Math.max(...pts.map((p) => sd.n[0] * (p[0] - E.C[0]) + sd.n[1] * (p[1] - E.C[1]))); near(m, sd.d, 1e-4); }
  }
  // for a cube box the ellipse is the inscribed circle of the regular hexagon, radius (sqrt 3 / 2) a
  { const E = M.inscribedEllipse(6, 6, 6); near(E.A[0][0], 27, 1e-9); near(E.A[1][1], 27, 1e-9); near(E.A[0][1], 0, 1e-9); }
};
