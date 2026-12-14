// Algebraic number theory. (1) Forms: the discriminants -400 <= D < 0 of class number one are exactly the thirteen
// D = -3, -4, -7, -8, -11, -12, -16, -19, -27, -28, -43, -67, -163 (nine of them fundamental, Heegner-Baker-Stark);
// published class numbers h(-23) = 3, h(-47) = 5, h(-71) = 7, h(-56) = 4, h(-84) = 4, h(-199) = 9, h(-311) = 19;
// Dirichlet's formula h = -(1/|D|) sum chi(a) a agrees with the count of reduced forms for every fundamental D < -4;
// reduction is invariant under SL2(Z); composition is closed, commutative, associative, has identity and inverses,
// and gives (Z/2)^2 for D = -84 and Z/4 for D = -56. (2) Pure cubic fields: the norm form equals sigma1 |sigma2|^2,
// disc(x^3 - m) = -27 m^2 from the embeddings, AM-GM |N| <= (g/3)^3, the body has volume pi t^3/6, at t* the body holds a
// nonzero point of each ideal with norm <= M_K N(I), and every prime of norm <= M_K has a generator, so h = 1 for m = 2, 3, 5, 6.
// (3) Quadratic fields: the splitting type depends only on p mod |D|; p = x^2 + 5y^2 iff p = 1, 9 mod 20; for p != 23,
// p = x^2 + xy + 6y^2 iff x^3 - x - 1 has three roots mod p; r_2(p) = 8 for p = 1 mod 4.
module.exports = (M, { ok, near, values }) => {
  // 1. class numbers
  values(M.DISCS.filter((D) => M.classNumber(D) === 1), [-3, -4, -7, -8, -11, -12, -16, -19, -27, -28, -43, -67, -163]);
  values(M.DISCS.filter((D) => M.isFund(D) && M.classNumber(D) === 1), [-3, -4, -7, -8, -11, -19, -43, -67, -163]);
  values([-23, -47, -71, -56, -84, -199, -311].map(M.classNumber), [3, 5, 7, 4, 4, 9, 19]);
  values(M.reducedForms(-23).map((f) => f.join(',')), ['1,1,6', '2,-1,3', '2,1,3']);
  let nf = 0;
  for (const D of M.DISCS) if (M.isFund(D) && D < -4) { if (M.dirichletH(D) !== M.classNumber(D)) ok(false, `Dirichlet's formula fails at ${D}`); nf++; }
  ok(nf > 100, `Dirichlet's class number formula matches the reduced forms for ${nf} fundamental discriminants`);
  // reduction is an invariant of proper equivalence
  const act = ([a, b, c], [p, q, r, s]) => { const f = (x, y) => a * x * x + b * x * y + c * y * y; return [f(p, r), 2 * (a * p * q + c * r * s) + b * (p * s + q * r), f(q, s)]; };
  const mats = [[1, 1, 0, 1], [0, -1, 1, 0], [2, 1, 1, 1], [3, -2, -1, 1], [1, 0, 3, 1], [5, 2, 2, 1]];
  let red = 0;
  for (const D of M.DISCS.filter((D) => D % 7 === 0 || D > -60)) for (const f of M.reducedForms(D)) for (const g of mats) { const h = act(act(f, g), mats[(g[0] + 1) % mats.length]); if (M.disc(h) !== D || !M.sameF(M.reduce(h), f)) ok(false, `reduction not invariant at ${D}`); red++; }
  ok(red > 300, `${red} SL2(Z)-transforms reduce back to their reduced form`);
  // group laws
  let laws = 0;
  for (const D of M.DISCS) {
    const F = M.reducedForms(D), e = M.identity(D), key = (f) => f.join(','), S = new Set(F.map(key));
    for (const f of F) {
      if (!M.sameF(M.compose(f, e), f) || !M.sameF(M.compose(f, M.inverse(f)), e)) ok(false, `identity or inverse fails at ${D}`);
      for (const g of F) { const fg = M.compose(f, g); if (!S.has(key(fg)) || !M.sameF(fg, M.compose(g, f))) ok(false, `closure or commutativity fails at ${D}`); }
    }
    if (F.length <= 12) for (const f of F) for (const g of F) for (const h of F) if (!M.sameF(M.compose(M.compose(f, g), h), M.compose(f, M.compose(g, h)))) ok(false, `associativity fails at ${D}`);
    if (F.reduce((s, f) => s + M.orderOf(f), 0) < F.length) ok(false, 'orders');
    laws++;
  }
  ok(laws === M.DISCS.length, `composition is a commutative group law for all ${laws} discriminants`);
  values(M.groupStructure(-84), [2, 2]); values(M.groupStructure(-56), [4]); values(M.compose([2, 1, 3], [2, 1, 3]), [2, -1, 3]);
  ok(M.DISCS.every((D) => M.groupStructure(D).reduce((s, n) => s * n, 1) === M.classNumber(D)), 'the invariant factors multiply to h(D)');

  // 2. pure cubic fields
  for (const m of M.CUBIC_M) {
    const K = M.cubic(m), al = K.al, w = [-0.5, Math.sqrt(3) / 2];
    const th = [[al, 0], [al * w[0], al * w[1]], [al * w[0], -al * w[1]]];
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
    let pr = [1, 0]; for (const [i, j] of [[0, 1], [0, 2], [1, 2]]) pr = mul(pr, sub(th[i], th[j]));
    const dsc = mul(pr, pr); near(dsc[0], -27 * m * m, 1e-8 * m * m); near(dsc[1], 0, 1e-8 * m * m);
    near(K.M, (4 / Math.PI) * (6 / 27) * Math.sqrt(27 * m * m), 1e-12);
    for (const q of M.latticePoints(K, 12)) {
      const e = q.e, n2 = e[0] * (e[1] * e[1] + e[2] * e[2]);
      if (Math.abs(n2 - q.N) > 1e-7 * (1 + Math.abs(q.N))) ok(false, `norm form disagrees with the embeddings at ${q.v}`);
      if (Math.abs(q.N) > (q.g / 3) ** 3 + 1e-9) ok(false, 'AM-GM bound violated');
    }
    for (const p of [1, 2, 3, 5]) {
      const P = p === 1 ? null : M.primesAbove(m, p)[0], NI = P ? P.N : 1, ts = M.tStar(K, NI);
      near(M.bodyVol(ts), 8 * M.covol(K, NI), 1e-9 * M.bodyVol(ts));
      const ins = M.latticePoints(K, ts).filter((q) => q.v.some((c) => c) && (!P || M.inIdeal(P, q.v)));
      ok(ins.length > 0 && ins.every((q) => Math.abs(q.N) <= K.M * NI + 1e-9 && Math.abs(q.N) % NI === 0), `Q(cbrt ${m}), ideal of norm ${NI}: the body at t* holds ${ins.length} points, all of norm <= M_K N(I) and divisible by N(I)`);
      if (P) { let c = 0; for (let a = 0; a < p; a++) for (let b = 0; b < p; b++) for (let cc = 0; cc < p; cc++) if (M.inIdeal(P, [a, b, cc])) c++; ok(c === p * p, `(${p}, alpha - r) has index ${p}`); }
    }
    const pf = M.classOneProof(m);
    ok(pf.h1 && pf.rows.every((r) => Math.abs(M.cnorm(m, r.gen.v)) === r.P.N && M.inIdeal(r.P, r.gen.v)), `h(Q(cbrt ${m})) = 1: every prime of norm <= ${K.M.toFixed(2)} has a generator`);
    for (let p = 2; p < 60; p++) if (M.isPrime(p)) { const ps = M.primesAbove(m, p); if (ps.reduce((s, P) => s * P.N ** P.e, 1) !== p ** 3) ok(false, `sum e f = 3 fails at ${p}`); }
  }
  // volume of the body |x| + 2|w| <= 1 by integration
  { let v = 0; const n = 20000; for (let i = 0; i < n; i++) { const x = -1 + (2 * (i + 0.5)) / n, r = (1 - Math.abs(x)) / 2; v += Math.PI * r * r * (2 / n); } near(v, M.bodyVol(1), 1e-6); }

  // 3. splitting in quadratic fields
  const P = Array.from(M.PRIMES.filter((p) => p < 400));
  for (const Q of M.QFIELDS) {
    const n = Math.abs(Q.D), byClass = new Map();
    for (const p of P) { const t = M.splitType(Q.D, p), k = p % n; if (n % p) { if (byClass.has(k) && byClass.get(k) !== t) ok(false, `splitting is not a function of p mod ${n}`); byClass.set(k, t); } }
    ok(byClass.size > 0, `d = ${Q.d}: the splitting type of p depends only on p mod ${n}`);
    const sp = P.filter((p) => M.splitType(Q.D, p) === 'split').length, ine = P.filter((p) => M.splitType(Q.D, p) === 'inert').length;
    ok(Math.abs(sp - ine) < 0.25 * P.length, `d = ${Q.d}: ${sp} split and ${ine} inert primes below 400`);
  }
  values(P.filter((p) => p !== 5 && p !== 2 && M.represents(M.qField(-20), p).length > 0), P.filter((p) => [1, 9].includes(p % 20)));
  ok(P.filter((p) => M.behaviour(-20, p) === 'splitN').every((p) => [3, 7].includes(p % 20)), 'for d = -5 the non-principal split primes are 3, 7 mod 20');
  const roots3 = (p) => { let c = 0; for (let x = 0; x < p; x++) if (((x * x * x - x - 1) % p + p) % p === 0) c++; return c; };
  ok(P.filter((p) => p !== 23).every((p) => (M.represents(M.qField(-23), p).length > 0) === (roots3(p) === 3)), 'p = x^2 + xy + 6y^2 iff x^3 - x - 1 splits completely mod p');
  values(P.filter((p) => p < 200 && M.behaviour(-23, p) === 'splitP'), [59, 101, 167, 173]);
  ok(P.filter((p) => p % 4 === 1).every((p) => M.represents(M.qField(-4), p).length === 8), 'r_2(p) = 8 for p = 1 mod 4');
  ok(M.QFIELDS.filter((Q) => Q.D > 0).every((Q) => P.every((p) => M.behaviour(Q.D, p) !== 'splitN')), 'Z[sqrt 2] and Z[(1 + sqrt 5)/2] are PIDs: every split prime has a generator');
};
