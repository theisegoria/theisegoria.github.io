// Elliptic curves: the real group law, point counts over F_p, and the Weierstrass parametrisation of the torus.
module.exports = (E, { ok, near }) => {
  // 1. real group law: sums stay on the curve, O is the identity, inverses, associativity
  const a = -2, b = 1, on = (P) => Math.abs(P[1] * P[1] - E.cub(P[0], a, b)) < 1e-8 * (1 + Math.abs(P[1] * P[1]));
  const P = E.onCurve(-1.2, 1, a, b), Q = E.onCurve(2.1, -1, a, b), R = E.onCurve(0.3, 1, a, b);
  ok(on(E.addR(P, Q, a)) && on(E.addR(P, P, a)), 'P + Q and 2P lie on the curve');
  ok(E.addR(P, null, a) === P && E.addR(P, E.negR(P), a) === null, 'O is the identity and (x, -y) the inverse');
  const l = E.addR(E.addR(P, Q, a), R, a), r = E.addR(P, E.addR(Q, R, a), a);
  near(l[0], r[0], 1e-9); near(l[1], r[1], 1e-9);
  // doubling is the limit of chords
  const P2 = E.addR(P, P, a), Pn = E.addR(P, E.onCurve(-1.2 + 1e-6, 1, a, b), a);
  near(Pn[0], P2[0], 1e-4);
  // 2-torsion: a point with y = 0 doubles to O
  ok(E.addR([1, 0], [1, 0], a) === null, '(1, 0) has order 2 on y^2 = x^3 - 2x + 1');
  // three real roots exactly when 4a^3 + 27b^2 < 0
  ok(E.cubicRoots(-2, 1).length === 3 && E.cubicRoots(1, 1).length === 1, 'root count follows the discriminant');
  E.cubicRoots(-2, 1).forEach((x) => near(E.cub(x, -2, 1), 0, 1e-12));

  // 2. curves over F_p
  for (const p of [7, 13, 47, 97]) {
    const chi = E.chiTable(p); let worst = 0;
    for (let A = 0; A < p; A++) for (let B = 0; B < p; B++) { if (E.singularP(A, B, p)) continue; worst = Math.max(worst, Math.abs(p + 1 - E.countPoints(A, B, p, chi))); }
    ok(worst <= 2 * Math.sqrt(p), `Hasse bound holds for every curve mod ${p}`);
  }
  ok(E.countPoints(2, 3, 97) === E.pointsModP(2, 3, 97).length + 1, 'character sum agrees with enumeration');
  // supersingular families: y^2 = x^3 + x for p = 3 mod 4, y^2 = x^3 + 1 for p = 2 mod 3, both have p + 1 points
  ok([7, 23, 31, 47, 83].every((p) => E.countPoints(1, 0, p) === p + 1), 'y^2 = x^3 + x has p + 1 points when p = 3 mod 4');
  ok([23, 47, 83].every((p) => E.countPoints(0, 1, p) === p + 1), 'y^2 = x^3 + 1 has p + 1 points when p = 2 mod 3');
  // Lagrange: N P = O for every point, and each order divides N
  const p = 61, A = 5, B = 7, pts = E.pointsModP(A, B, p), N = pts.length + 1;
  ok(pts.every((X) => E.mulP(N, X, A, p) === null), 'N P = O for every point');
  ok(pts.every((X) => N % E.orderOf(X, A, p) === 0), 'every order divides #E');
  const [X, Y, Z] = [pts[3], pts[17], pts[29]];
  ok(JSON.stringify(E.addP(E.addP(X, Y, A, p), Z, A, p)) === JSON.stringify(E.addP(X, E.addP(Y, Z, A, p), A, p)), 'associative mod p');
  const { h, n } = E.traceHistogram(13); let tot = 0; for (const c of h.values()) tot += c;
  ok(tot === n && n === 13 * 13 - [...Array(13 * 13).keys()].filter((k) => E.singularP(Math.floor(k / 13), k % 13, 13)).length, 'histogram covers every non-singular curve');

  // 3. the torus: theta-function formula against a direct lattice sum, the differential equation, and the addition theorem
  const t = 1.25, [g2, g3] = E.g2g3(t);
  for (const z of [[0.2, 0.1], [0.31, 0.4], [-0.17, 0.625]]) {
    const w = E.wp(z, t), d = E.wpDirect(z, t, 150);
    near(w[0][0], d[0], 1e-4 * (1 + Math.abs(d[0]))); near(w[0][1], d[1], 1e-4 * (1 + Math.abs(d[1])));
    const lhs = E.cmul(w[1], w[1]), c3 = E.cmul(w[0], E.cmul(w[0], w[0])), rhs = [4 * c3[0] - g2 * w[0][0] - g3, 4 * c3[1] - g2 * w[0][1]];
    near(lhs[0], rhs[0], 1e-8 * Math.abs(rhs[0])); near(lhs[1], rhs[1], 1e-8 * (1 + Math.abs(rhs[1])));
  }
  near(E.g2g3(1)[1], 0, 1e-9);
  near(E.g2g3(1)[0], 189.0727201292, 1e-7);
  const e = E.eRoots(t); near(e[0] + e[1] + e[2], 0, 1e-9);
  e.forEach((x) => near(4 * x * x * x - g2 * x - g3, 0, 1e-7));
  ok(e[0] > e[1] && e[1] > e[2], 'e1 > e2 > e3 for a rectangular lattice');

  // the doughnut is conformal to C/(Z + tiZ): equal stretch in both directions, right angles, outward orientation, exact periods
  for (const tt of [0.7, 1.25, 2]) for (const [x, y] of [[0.05, 0.1], [0.3, 0.4], [-0.21, 0.55], [0.46, 0.2]]) {
    const h1 = 1e-5, dd = (i) => { const A = E.torusPt(x + (i ? 0 : h1), y + (i ? h1 : 0), tt), B = E.torusPt(x - (i ? 0 : h1), y - (i ? h1 : 0), tt); return A.map((q1, k) => (q1 - B[k]) / (2 * h1)); };
    const X1 = dd(0), Y1 = dd(1), dot = (a1, b1) => a1.reduce((s, q1, k) => s + q1 * b1[k], 0), nx = Math.sqrt(dot(X1, X1)), ny = Math.sqrt(dot(Y1, Y1));
    near(nx / ny, 1, 1e-6); near(dot(X1, Y1) / (nx * ny), 0, 1e-6);
    const n1 = [X1[1] * Y1[2] - X1[2] * Y1[1], X1[2] * Y1[0] - X1[0] * Y1[2], X1[0] * Y1[1] - X1[1] * Y1[0]], out = E.torusPt(x, y, tt, 0.1).map((q1, k) => q1 - E.torusPt(x, y, tt)[k]);
    ok(dot(n1, out) > 0, 'the map keeps orientation seen from outside');
    for (const [k1, k2] of [[1, 0], [0, tt]]) E.torusPt(x + k1, y + k2, tt).forEach((q1, k) => near(q1, E.torusPt(x, y, tt)[k], 1e-9));
  }
  { const [x, l] = E.torusUnpt(E.torusPt(0.31, 0.625, 1.25)[0], E.torusPt(0.31, 0.625, 1.25)[2], 1.25); near(x, 0.31, 1e-9); ok(l === 1, 'dragging inverts the map on the circle Im z = t/2'); }

  // 4. associativity exactly over Q on y^2 = x^3 - 16x + 16, the page's worked example, and the multiples of G = (0, 4)
  const q = (x, y) => E.ptQ(x, y), same = (A, B) => JSON.stringify(A, (k, w) => (typeof w === 'bigint' ? w.toString() : w)) === JSON.stringify(B, (k, w) => (typeof w === 'bigint' ? w.toString() : w));
  const PQ = E.addQ(q(0, 4), q(4, -4), -16), QR = E.addQ(q(4, -4), q(-4, 4), -16);
  ok(same(PQ, q(0, -4)) && same(QR, q(1, 1)), 'P + Q = (0, -4) and Q + R = (1, 1)');
  ok(same(E.addQ(PQ, q(-4, 4), -16), q(8, 20)) && same(E.addQ(q(0, 4), QR, -16), q(8, 20)), '(P + Q) + R = P + (Q + R) = (8, 20)');
  const MG = E.multiplesQ(q(0, 4), -16, 60);
  ok([0, 4, -4, 8, 1, 24].every((x, i) => MG[i][0][0] === BigInt(x) && MG[i][0][1] === 1n), 'x(nG) = 0, 4, -4, 8, 1, 24');
  ok(MG[6][0][0] === -20n && MG[6][0][1] === 9n && MG[7][0][0] === 84n && MG[7][0][1] === 25n, 'x(7G) = -20/9, x(8G) = 84/25');
  ok(MG.every((X) => X && (X[1][0] * X[1][0] * X[0][1] ** 3n === (X[0][0] ** 3n - 16n * X[0][0] * X[0][1] ** 2n + 16n * X[0][1] ** 3n) * X[1][1] ** 2n)), 'all 60 multiples lie on the curve exactly');
  near(E.heightQ(MG[59]) / 3600, E.mwHhat(), 5e-4); near(E.heightQ(E.multiplesQ(q(0, 4), -16, 128)[127]) / 128 ** 2, E.mwHhat(), 2e-4);
  const isqrt = (d) => { if (d < 2n) return d; let x = d, y = (x + 1n) / 2n; while (y < x) { x = y; y = (x + d / x) / 2n; } return x; };
  ok(MG.every((X) => { const d = X[0][1], r = isqrt(d); return r * r === d && X[1][1] === r * r * r; }), 'x(nG) = m/e^2 and y(nG) = k/e^3');
  { const P1 = E.onCurve(-3.1, 1, -16, 16), Q1 = E.onCurve(5.2, -1, -16, 16), R1 = E.onCurve(0.7, -1, -16, 16);
    const l1 = E.addR(E.addR(P1, Q1, -16), R1, -16), r1 = E.addR(P1, E.addR(Q1, R1, -16), -16); near(l1[0], r1[0], 1e-8); near(l1[1], r1[1], 1e-8); }

  // 5. Nagell-Lutz and Mazur: the torsion group of each curve of the page
  const want = [[[6], 5], [[2, 2], 3], [[3], 2], [[4], 3], [[5], 4], [[7], 6], [[2], 5], [[1], 0]];
  E.TOR_CURVES.forEach(([A, B], i) => { const R0 = E.nagellLutz(A, B); ok(R0.group.join() === want[i][0].join() && R0.pts.length === want[i][1], `torsion of curve ${i}`); ok(E.MAZUR.some((G) => G.join() === R0.group.join()), 'group is on Mazur list'); });
  { const R8 = E.nagellLutz(0, 8), c = R8.pts.find((X) => X.x === 1 && X.y === 3); ok(c.order === 0 && c.bad[0][0] === -7n && c.bad[0][1] === 4n && c.bad[1][0] === -13n && c.bad[1][1] === 8n, '2(1, 3) = (-7/4, -13/8) on y^2 = x^3 + 8'); }
  ok(E.nagellLutz(0, 1).pts.find((X) => X.x === 2 && X.y === 3).order === 6, '(2, 3) has order 6 on y^2 = x^3 + 1');
  ok(E.MAZUR.length === 15 && E.MAZUR.every((G) => G.reduce((s, x) => s * x, 1) <= 16), 'Mazur: fifteen groups of order at most 16');

  // 6. ECDH on y^2 = x^3 + 2x + 3 over F_97, and Hasse pinning down #E for every prime of the page
  const S97 = E.ecdhSetup(97);
  ok(S97.G.join() === '0,10' && S97.n === 50 && S97.N === 100 && E.hasseMultiples(50, 97).join() === '100', 'p = 97: G = (0, 10), n = 50, #E = 100');
  ok(E.mulP(2, S97.G, 2, 97).join() === '65,32' && E.mulP(6, S97.G, 2, 97).join() === '95,66' && E.mulP(11, S97.G, 2, 97).join() === '17,87', '2G, 6G and 11G');
  ok(E.mulP(6, E.mulP(11, S97.G, 2, 97), 2, 97).join() === '92,81' && E.mulP(16, S97.G, 2, 97).join() === '92,81', 'shared point 66G = 16G = (92, 81)');
  for (const pr of [47, 61, 83, 97, 101, 151, 199, 263]) {
    const S = E.ecdhSetup(pr), hm = E.hasseMultiples(S.n, pr);
    ok(S.N % S.n === 0 && Math.abs(pr + 1 - S.N) <= 2 * Math.sqrt(pr) && hm.includes(S.N), `Lagrange and Hasse for p = ${pr}`);
    ok(S.n <= 4 * Math.sqrt(pr) || hm.length === 1, `one multiple of n in the Hasse interval when n > 4 sqrt p (p = ${pr})`);
    for (const [x, y] of [[5, 9], [13, 22], [7, 40]]) ok(JSON.stringify(E.mulP(x, E.mulP(y, S.G, 2, pr), 2, pr)) === JSON.stringify(E.mulP(y, E.mulP(x, S.G, 2, pr), 2, pr)), 'a(bG) = b(aG)');
  }
  // addition theorem at complex points: p(u+v) = (1/4)((p'(u) - p'(v))/(p(u) - p(v)))^2 - p(u) - p(v)
  for (const [u, v] of [[[0.21, 0.13], [0.07, 0.42]], [[-0.33, 0.5], [0.12, -0.2]]]) {
    const U = E.wp(u, t), V = E.wp(v, t), S = E.wp([u[0] + v[0], u[1] + v[1]], t);
    const k = E.cdiv(E.csub(U[1], V[1]), E.csub(U[0], V[0])), rhs = E.csub(E.csub(E.cmul([0.25, 0], E.cmul(k, k)), U[0]), V[0]);
    near(S[0][0], rhs[0], 1e-8 * (1 + Math.abs(rhs[0]))); near(S[0][1], rhs[1], 1e-8 * (1 + Math.abs(rhs[1])));
  }
  // real points: the chord law on the curve reproduces p and p' of u + v
  const Pp = E.wp([0.21, 0], t), Qp = E.wp([0.12, t / 2], t), Sp = E.wp([0.33, t / 2], t);
  const S2 = E.addW([Pp[0][0], Pp[1][0]], [Qp[0][0], Qp[1][0]], g2);
  near(S2[0], Sp[0][0], 1e-8 * (1 + Math.abs(Sp[0][0]))); near(S2[1], Sp[1][0], 1e-7 * (1 + Math.abs(Sp[1][0])));
  near(Pp[0][1], 0, 1e-9); near(Qp[0][1], 0, 1e-9);
};
