// Ordinals and cardinals. (1) Cantor normal form arithmetic against the textbook identities: 1 + w = w, 2 w = w,
// (w + 1) 2 = w 2 + 1, (w + 1) w = w^2, associativity of + and . and left distributivity on all triples from the menu,
// failure of right distributivity, agreement with N on finite ordinals; every matchstick layout is strictly increasing
// and the map from the top row to the result is strictly increasing (an order isomorphism onto an initial part).
// Cantor pairing is a bijection N x N -> N. (2) Goodstein: hereditary notation evaluates back, G(1), G(2), G(3) by hand,
// G(4) against OEIS A056193, and the ordinals fall strictly at every step for m = 1..7 over 240 steps, as does the order
// embedding used to plot them. (3) Schroeder-Bernstein: for all 16 pairs of injections h is injective on A and onto B
// (checked on windows), h is f or g^{-1} pointwise, sigma is a bijection with a single two-way orbit, and for f = 2n,
// g = 2m the chain type follows the 2-adic valuation exactly.
module.exports = (M, { ok, near, values }) => {
  const { nat, OMEGA: w, add, mul, cmp, tex } = M, W2 = [[nat(2), 1]];
  const eq = (a, b, msg) => ok(cmp(a, b) === 0, `${msg}: ${tex(a)} = ${tex(b)}`);

  // 1. arithmetic
  eq(add(nat(1), w), w, '1 + w'); ok(cmp(add(w, nat(1)), w) > 0, 'w + 1 > w');
  eq(mul(nat(2), w), w, '2 w'); eq(mul(w, nat(2)), add(w, w), 'w 2 = w + w');
  eq(mul(add(w, nat(1)), nat(2)), add([[nat(1), 2]], nat(1)), '(w+1) 2');
  eq(mul(add(w, nat(1)), w), W2, '(w+1) w'); eq(mul(w, w), W2, 'w w');
  eq(add(nat(3), W2), W2, '3 + w^2'); eq(add(w, W2), W2, 'w + w^2');
  ok(cmp(mul(add(nat(1), nat(1)), w), add(mul(nat(1), w), mul(nat(1), w))) !== 0, 'right distributivity fails: (1+1) w != w + w');
  const MENU = M.MENU;
  for (const a of MENU) for (const b of MENU) for (const c of MENU) {
    eq(add(add(a, b), c), add(a, add(b, c)), 'associative +');
    eq(mul(mul(a, b), c), mul(a, mul(b, c)), 'associative .');
    eq(mul(a, add(b, c)), add(mul(a, b), mul(a, c)), 'left distributive');
  }
  for (let p = 0; p < 7; p++) for (let q = 0; q < 7; q++) { eq(add(nat(p), nat(q)), nat(p + q), 'finite sum'); eq(mul(nat(p), nat(q)), nat(p * q), 'finite product'); }
  for (let ai = 0; ai < MENU.length; ai++) for (let bi = 0; bi < MENU.length; bi++) for (let op = 0; op < 4; op++) {
    const R = M.arith(MENU[ai], MENU[bi], op);
    let inc = true;
    for (let i = 1; i < R.bot.length; i++) inc = inc && cmp(R.bot[i - 1].o, R.bot[i].o) < 0 && R.bot[i - 1].x < R.bot[i].x;
    for (let i = 1; i < R.top.length; i++) inc = inc && cmp(R.top[i - 1].img, R.top[i].img) < 0 && R.top[i - 1].x < R.top[i].x;
    ok(inc && R.top.every((e) => cmp(e.img, R.res) < 0), `layouts and the map to ${tex(R.res)} are strictly increasing`);
    ok(cmp(R.top[0].img, nat(0)) === 0 && R.bot.length > 0, 'the least element goes to 0');
  }
  { const s = new Set(); for (let a = 0; a < 40; a++) for (let b = 0; a + b < 40; b++) s.add(M.pair(a, b)); ok(s.size === 820 && Math.max(...s) === 819, 'Cantor pairing: the first 40 diagonals fill 0..819 exactly once'); }

  // 2. Goodstein
  for (const b of [2n, 3n, 5n, 10n]) for (const n of [0n, 1n, 7n, 26n, 255n, 1000n, 123456789n]) ok(M.evalRep(M.hered(n, b), b) === n, `hereditary base ${b} of ${n} evaluates back`);
  values(M.goodstein(1, 10).vals.map(Number), [1, 0]); values(M.goodstein(2, 10).vals.map(Number), [2, 2, 1, 0]);
  values(M.goodstein(3, 10).vals.map(Number), [3, 3, 3, 2, 1, 0]);
  values(M.goodstein(4, 19).vals.map(Number), [4, 26, 41, 60, 83, 109, 139, 173, 211, 253, 299, 348, 401, 458, 519, 584, 653, 726, 803, 884]);
  eq(M.goodstein(4, 1).ords[0], [[w, 1]], 'the ordinal of 4 = 2^2 is w^w');
  eq(M.goodstein(4, 1).ords[1], add(mul(W2, nat(2)), add(mul(w, nat(2)), nat(2))), 'the ordinal of 26 = 2.3^2+2.3+2');
  for (let m = 1; m <= 7; m++) {
    const G = M.goodstein(m, 240); let down = true, pdown = true;
    for (let k = 1; k < G.ords.length; k++) { down = down && cmp(G.ords[k], G.ords[k - 1]) < 0; pdown = pdown && M.gpos(G.ords[k]) < M.gpos(G.ords[k - 1]); }
    ok(down && pdown, `G(${m}): the ordinals and their plotted positions fall at every step`);
    if (m >= 4) ok(G.vals.length === 241 && G.vals[240] > G.vals[0], `G(${m}) is still running and larger than it started after 240 steps`);
  }
  near(M.gpos(w), 0.5, 1e-12); near(M.gpos(W2), 0.75, 1e-12); near(M.gpos([[w, 1]]), 1, 1e-12);

  // 3. Schroeder-Bernstein
  for (let m = 0; m < 200; m++) ok(M.sigma(M.sigmaInv(m)) === m && M.sigmaInv(M.sigma(m)) === m, 'sigma is a bijection');
  { const seen = new Set([0]); let x = 0, y = 0; for (let k = 0; k < 60; k++) { x = M.sigma(x); y = M.sigmaInv(y); seen.add(x); seen.add(y); } ok([...Array(60).keys()].every((n) => seen.has(n)), 'one two-way orbit of sigma covers 0..59'); }
  for (let fi = 0; fi < 4; fi++) for (let gi = 0; gi < 4; gi++) {
    const F = M.FS[fi], G = M.GS[gi], img = new Map(); let inj = true, pointwise = true;
    for (let n = 0; n < 50; n++) { ok(F.inv(F.f(n)) === n && G.inv(G.f(n)) === n, 'the listed inverses invert'); }
    for (let a = 0; a < 400; a++) {
      const h = M.hMap(F, G, a); if (img.has(h)) inj = false; img.set(h, a);
      if (h !== F.f(a) && h !== G.inv(a)) pointwise = false;
    }
    ok(inj && pointwise, `h is injective and pointwise f or g^{-1} (f = ${F.t}, g = ${G.t})`);
    ok([...Array(100).keys()].every((m) => img.has(m)), `h is onto 0..99 of B (f = ${F.t}, g = ${G.t})`);
  }
  {
    const F = M.FS[1], G = M.GS[3];
    ok(M.trace(F, G, 'A', 0).type === 'cycle', '0 lies on a 2-cycle for f = 2n, g = 2m');
    for (let a = 1; a < 300; a++) { let k = 0, x = a; while (x % 2 === 0) { x /= 2; k++; } ok(M.trace(F, G, 'A', a).type === (k % 2 ? 'B' : 'A'), `chain of ${a} follows its 2-adic valuation`); }
    ok(M.trace(M.FS[3], M.GS[2], 'A', 5).type === 'Z', 'sigma with the identity gives a chain infinite in both directions');
  }
};
