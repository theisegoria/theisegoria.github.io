// Ramsey theory. (1) R(3,3) = 6: the pentagon/pentagram coloring of K5 has no monochromatic triangle and is, up to
// isomorphism, the only one (exactly 12 of the 1024 colorings); every one of the 32768 colorings of K6 has one.
// Goodman's identity C(n,3) - (1/2) sum r_v b_v equals the direct count on every coloring of K5 and K6, and the minimum
// over all colorings is Goodman's closed form (0, 2 for n = 5, 6; also checked for n = 4 and n = 7 exhaustively). The
// pigeonhole proof from any vertex of K6 always returns a genuine monochromatic triangle. (2) Erdos: the exact average of
// the monochromatic K_k count over all colorings of small K_n equals C(n,k) 2^{1-C(k,2)}; the clique counter agrees with
// brute force over all k-subsets; the first-moment bound is 3, 6, 11 for k = 3, 4, 5 and exceeds 2^{k/2} for all
// 3 <= k <= 40. (3) Van der Waerden: W(2,3) = 9 and W(2,4) = 35 (published values), the counts of progression-free
// colorings of [m] for 3-term progressions are 2, 4, 6, 10, 14, 20, 16, 6, 0, the search agrees with brute force over
// all 2^m colorings, and Schur's S(2) = 4 and the weak Schur number WS(2) = 8.
module.exports = (M, { ok, near, values }) => {
  const all = (n, fn) => { const m = (n * (n - 1)) / 2; for (let mask = 0; mask < 1 << m; mask++) { const c = new Int8Array(m); for (let e = 0; e < m; e++) c[e] = (mask >> e) & 1; if (fn(c) === false) return false; } return true; };

  // 1. R(3,3) = 6
  ok(M.monoTriangles(5, M.partyPattern(5, 0, 1)).length === 0, 'the pentagon and pentagram coloring of K5 has no monochromatic triangle');
  let free5 = 0; all(5, (c) => { if (M.monoTriangles(5, c).length === 0) free5++; });
  ok(free5 === 12, `exactly 12 colorings of K5 avoid monochromatic triangles (the 5!/10 = 12 labelled pentagons), got ${free5}`);
  ok(all(6, (c) => M.monoTriangles(6, c).length > 0), 'every one of the 2^15 colorings of K6 has a monochromatic triangle');
  let gOK = true; const mins = {};
  for (const n of [4, 5, 6]) { let mn = Infinity; all(n, (c) => { const t = M.monoTriangles(n, c).length; if (t !== M.goodman(n, c)) gOK = false; mn = Math.min(mn, t); }); mins[n] = mn; }
  ok(gOK, "Goodman's identity equals the direct count on every coloring of K4, K5 and K6");
  values([mins[4], mins[5], mins[6]], [M.goodmanMin(4), M.goodmanMin(5), M.goodmanMin(6)]);
  values([M.goodmanMin(4), M.goodmanMin(5), M.goodmanMin(6), M.goodmanMin(7), M.goodmanMin(8)], [0, 0, 2, 4, 8]);
  { // K7 exhaustively through Goodman's identity: 2^21 colorings, degrees updated incrementally
    const n = 7, E = M.edgesOf(n), m = E.length; let mn = Infinity;
    for (let mask = 0; mask < 1 << m; mask++) { const r = [0, 0, 0, 0, 0, 0, 0]; for (let e = 0; e < m; e++) if ((mask >> e) & 1) { r[E[e][0]]++; r[E[e][1]]++; } let s = 0; for (let v = 0; v < n; v++) s += r[v] * (6 - r[v]); mn = Math.min(mn, 35 - s / 2); }
    ok(mn === M.goodmanMin(7), `the fewest monochromatic triangles in a coloring of K7 is ${mn}, Goodman's value 4`);
  }
  const pg = M.partyPattern(6, 0, 1); ok(M.monoTriangles(6, pg).length === 2, 'the two-triangle coloring of K6 attains the minimum, 2');
  let proofOK = true;
  all(6, (c) => { for (let v = 0; v < 6; v++) { const pf = M.pigeonhole(6, c, v); if (!pf.tri) { proofOK = false; return false; } const [a, b, d] = pf.tri, x = c[M.eIdx(6, a, b)]; if (x !== c[M.eIdx(6, a, d)] || x !== c[M.eIdx(6, b, d)] || x !== pf.color) { proofOK = false; return false; } } });
  ok(proofOK, 'the pigeonhole proof from every vertex of every coloring of K6 finds a monochromatic triangle');

  // 2. Erdos: expectation, clique counting, the bound
  for (const [n, k] of [[5, 3], [6, 3], [6, 4]]) { let s = 0, cnt = 0; all(n, (c) => { s += M.monoCliques(n, c, k, 0).count; cnt++; }); near(s / cnt, M.expectedMono(n, k), 1e-12); }
  let cliqueOK = true;
  for (let seed = 1; seed <= 25; seed++) for (const [n, k] of [[9, 3], [10, 4], [12, 4], [12, 5]]) {
    const c = M.randomColoring(n, seed); let brute = 0;
    for (let mask = 0; mask < 1 << n; mask++) { let pc = 0, t = mask; while (t) { pc += t & 1; t >>= 1; } if (pc !== k) continue; const V = []; for (let i = 0; i < n; i++) if ((mask >> i) & 1) V.push(i); const x = c[M.eIdx(n, V[0], V[1])]; let mono = true; for (let a = 0; a < k && mono; a++) for (let b = a + 1; b < k && mono; b++) if (c[M.eIdx(n, V[a], V[b])] !== x) mono = false; if (mono) brute++; }
    if (brute !== M.monoCliques(n, c, k, 0).count) cliqueOK = false;
  }
  ok(cliqueOK, 'monochromatic clique counts agree with brute force over all k-subsets');
  values([3, 4, 5].map(M.erdosBound), [3, 6, 11]);
  let beats = true; for (let k = 3; k <= 40; k++) if (M.erdosBound(k) < Math.floor(2 ** (k / 2))) beats = false;
  ok(beats, 'the first-moment bound is at least floor(2^{k/2}) for 3 <= k <= 40, so R(k,k) > 2^{k/2}');
  { const s = M.sampleCounts(12, 3), mean = s.reduce((a, b) => a + b, 0) / s.length; ok(Math.abs(mean - M.expectedMono(12, 3)) < 4 * Math.sqrt(30 / s.length), `the sample mean ${mean.toFixed(2)} is within sampling error of E = 27.5`); }

  // 3. van der Waerden and Schur
  values([M.countFree(3, 8), M.countFree(3, 9), M.countFree(4, 34), M.countFree(4, 35)].map((x) => (x > 0 ? 1 : 0)), [1, 0, 1, 0]);
  values(M.apSearch(3, 9).cnt.slice(1), [2, 4, 6, 10, 14, 20, 16, 6, 0]);
  ok(M.monoAPs(M.extremal(3), 3).length === 0 && M.extremal(3).length === 8 && M.monoAPs(M.extremal(4), 4).length === 0 && M.extremal(4).length === 34, 'the extremal colorings of [8] and [34] contain no monochromatic progression');
  let apOK = true;
  for (const k of [3, 4]) for (let m = 1; m <= 14; m++) { let c = 0; for (let mask = 0; mask < 1 << m; mask++) { const col = Array.from({ length: m }, (_, i) => (mask >> i) & 1); if (M.monoAPs(col, k).length === 0) c++; } if (c !== M.countFree(k, m)) apOK = false; }
  ok(apOK, 'the search counts agree with brute force over all 2^m colorings for m <= 14');
  values([M.schurFree(4), M.schurFree(5), M.schurFree(8, true), M.schurFree(9, true)].map((x) => (x > 0 ? 1 : 0)), [1, 0, 1, 0]);
};
