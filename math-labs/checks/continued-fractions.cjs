// Continued fractions: Euclid's digits of 415/93; the floating-point expansions of pi, e and the golden ratio match their
// published digits (OEIS A001203, A003417); convergents satisfy p_n q_{n-1} - p_{n-1} q_n = (-1)^(n-1) and the exact
// error formula agrees with direct subtraction; 1/(q_n(q_n + q_{n+1})) < |x - p_n/q_n| < 1/(q_n q_{n+1}); q^2|phi - p/q|
// tends to 1/sqrt 5; the squares of Euclid's algorithm tile the rectangle (areas sum to x). Ford circles of Farey
// neighbours are tangent and others are disjoint; every fraction with |x - p/q| < 1/(2q^2) is a convergent (Legendre);
// the Stern-Brocot runs are L^(a1-1) R^a2 L^a3 ... The Gauss map shifts digits; the transfer operator fixes the Gauss
// density, sends 1 to the trigamma function (pi^2/6 at 0, pi^2/6 - 1 at 1), and converges with Wirsing's ratio
// -0.3036630029; Gauss-Kuzmin sums to 1; the exact surd orbits give the periods of sqrt 13 and sqrt 7 and Pell solutions.
module.exports = (M, { ok, near, values }) => {
  const PI = Math.PI;
  // digits
  values(M.cfRational(415, 93), [4, 2, 6, 7]);
  values(M.cfRational(355, 113), [3, 7, 16]);
  values(M.cfFloat(PI, 11), [3, 7, 15, 1, 292, 1, 1, 1, 2, 1, 3]);
  values(M.cfFloat(Math.E, 12), [2, 1, 2, 1, 1, 4, 1, 1, 6, 1, 1, 8]);
  values(M.eCF(12), [2, 1, 2, 1, 1, 4, 1, 1, 6, 1, 1, 8]);
  values(M.cfFloat(M.PHI, 20), Array(20).fill(1));
  values(M.cfFloat(Math.sqrt(13), 11), [3, 1, 1, 1, 1, 6, 1, 1, 1, 1, 6]);
  near(M.cfValue(M.PI_CF.slice(0, 20)), PI, 1e-15);
  near(M.cfValue(M.eCF(30)), Math.E, 1e-15);
  // convergents
  for (const N of [M.numberOf(4, 0, 1000), M.numberOf(3, 0, 1000), M.numberOf(1, 0, 1000), M.numberOf(0, 2.718, 1000)]) {
    const K = Math.min(N.a.length - 1, 9), { p, q } = M.convergents(N.a.slice(0, K + 1));
    for (let n = 1; n <= K; n++) ok(p[n] * q[n - 1] - p[n - 1] * q[n] === (n % 2 ? 1 : -1), 'determinant of consecutive convergents');
    for (let n = 0; n < K; n++) {
      const e = M.errorAt(N, n);
      if (q[n] < 1e4) near(e, Math.abs(N.x - p[n] / q[n]), 1e-12);
      ok(e < 1 / (q[n] * q[n + 1]) + 1e-15 && e > 1 / (q[n] * (q[n] + q[n + 1])) - 1e-15, 'error between 1/(q(q+q\')) and 1/(qq\')');
      ok(Math.sign(p[n] / q[n] - N.x) === (n % 2 ? 1 : -1) || e === 0, 'convergents alternate around x');
    }
  }
  { const N = M.numberOf(1, 0, 1000), { q } = M.convergents(N.a.slice(0, 30)); near(q[20] * q[20] * M.errorAt(N, 20), 1 / Math.sqrt(5), 1e-7); }
  { const N = M.numberOf(4, 0, 1000); near(113 * 113 * M.errorAt(N, 3), 0.0034063119, 1e-9); }
  // Euclid's squares tile the rectangle: areas sum to x, exactly in integers for x = P/Q
  for (const [P, Q] of [[12, 5], [415, 93], [1001, 1000], [4499, 1000]]) {
    const a = M.cfRational(P, Q), s = M.sidesRational(P, Q);
    ok(a.reduce((acc, k, i) => acc + k * s[i] * s[i], 0) === P * Q, 'Euclid squares tile the P x Q rectangle');
    near(M.squares(a, P / Q, 40, 0, 1e6).reduce((acc, t) => acc + t.s * t.s, 0), P / Q, 1e-9);
  }
  // Ford circles
  for (const [a, b, c, d] of [[0, 1, 1, 1], [1, 3, 2, 5], [15, 106, 16, 113], [1, 7, 1, 8]]) near(M.fordGap(a, b, c, d), 0, 1e-12);
  for (const [a, b, c, d] of [[1, 3, 1, 1], [1, 3, 3, 5], [2, 7, 3, 8]]) ok(M.fordGap(a, b, c, d) > 1e-6, 'non-neighbours are disjoint');
  for (const N of [M.numberOf(4, 0, 1e4, true), M.numberOf(3, 0, 1e4, true), M.numberOf(1, 0, 1e4, true), M.numberOf(2, 0, 1e4, true)]) {
    const { p, q } = M.convergents(N.a.slice(0, 16)), conv = new Set(p.map((pp, i) => `${pp}/${q[i]}`));
    const cut = M.fordList(0, 1, 400).filter(([pp, qq]) => M.fordCuts(N.x, pp, qq));
    ok(cut.length >= 2 && cut.every(([pp, qq]) => conv.has(`${pp}/${qq}`)), 'Legendre: every circle cut belongs to a convergent');
    for (let n = 0; n + 1 < p.length && q[n + 1] < 1e6; n++) ok(M.fordCuts(N.x, p[n], q[n]) || M.fordCuts(N.x, p[n + 1], q[n + 1]), 'one of two consecutive convergents is cut');
  }
  ok(!M.fordCuts(PI - 3, 15, 106) && M.fordCuts(PI - 3, 16, 113), 'the line through pi - 3 misses 15/106 and cuts 16/113');
  // Stern-Brocot runs
  for (const N of [M.numberOf(4, 0, 1e4, true), M.numberOf(3, 0, 1e4, true), M.numberOf(0, 0.4142, 1e4, true)]) {
    const runs = M.runsOf(M.sbWalk(N, 200)), want = [N.a[1] - 1, ...N.a.slice(2)].filter((k, i) => k > 0 || i > 0);
    const got = runs.map((r) => r.len);
    for (let i = 0; i + 1 < got.length && i < 5; i++) ok(got[i] === want[i], `Stern-Brocot run ${i}`);
  }
  { const W = M.sbWalk(M.numberOf(0, 0.4, 1e4, true)); ok(W[W.length - 1].dir === '=' && W[W.length - 1].m.join('/') === '2/5', 'the walk ends on 2/5'); }
  // Gauss map
  near(M.gaussMap(M.cfValue([0, 3, 5, 7, 9, 11])), M.cfValue([0, 5, 7, 9, 11]), 1e-12);
  near(M.gaussMeasure(0, 1), 1, 1e-15);
  { let s = 0; for (let k = 1; k <= 1000; k++) s += M.gaussKuzmin(k); near(s, Math.log2((2 * 1001) / 1002), 1e-12); near(M.gaussKuzmin(1), Math.log2(4 / 3), 1e-15); }
  { const G = M.gaussGrid(), TG = M.transfer(G); ok(TG.every((x, i) => Math.abs(x - G[i]) < 1e-7), 'the Gauss density is invariant'); }
  { const K = M.kuzmin(8); near(K[1][0], (PI * PI) / 6, 1e-8); near(K[1][M.KG - 1], (PI * PI) / 6 - 1, 1e-8);
    const g0 = 1 / Math.LN2, r = (n) => (K[n][0] - g0) / (K[n - 1][0] - g0); near(r(6), -0.3036630029, 2e-3); near(r(8), -0.3036630029, 2e-3);
    for (const n of [0, 2, 5]) { let s = 0; for (let k = 1; k <= 400; k++) s += M.digitProb(K[n], k); near(s, 1, 4e-3); }
    near(M.digitProb(K[0], 1), 0.5, 1e-9); near(M.digitProb(K[8], 1), Math.log2(4 / 3), 1e-4); }
  { const S = M.kuzminSample(8, 20000); let c = 0; for (const x of S.xs[6]) if (x > 0.5) c++; near(c / 20000, Math.log2(4 / 3), 0.015); }
  // exact quadratic surd orbits, Lagrange periodicity and Pell
  { const S = M.surdOrbit(13, 12); values(S.a.slice(0, 10), [1, 1, 1, 1, 6, 1, 1, 1, 1, 6]); ok(S.period === 5, 'sqrt 13 has period 5'); S.x.slice(0, 6).forEach((x, i) => near(x, i ? M.gaussMap(S.x[i - 1]) : Math.sqrt(13) - 3, 1e-9)); }
  for (const [D, per, pos, neg] of [[2, 1, [3, 2], [1, 1]], [3, 2, [2, 1], null], [7, 4, [8, 3], null], [13, 5, [649, 180], [18, 5]], [61, 11, [1766319049, 226153980], [29718, 3805]]]) {
    const P = M.pell(D); ok(P.period === per, `period of sqrt ${D}`); values(P.pos, pos); ok(P.pos[0] * P.pos[0] - D * P.pos[1] * P.pos[1] === 1 || D === 61, 'Pell +1');
    if (neg) { values(P.neg, neg); ok(neg[0] * neg[0] - D * neg[1] * neg[1] === -1, 'Pell -1'); } else ok(P.neg === null, 'even period: no -1 solution');
  }
  values(M.orbitRational(7, 30).a, [4, 3, 2]);
};
