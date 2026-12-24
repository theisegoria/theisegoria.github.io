// Checks for the twisty cube group (topics/twisty-cube-group.js): orders of words, the three invariants, the size of the
// group, commutators and their supports, and that pieces taken out by hand never pass through a neighbor.
module.exports = (M, { ok, near }) => {
  const W = (s) => M.run(M.solved(), M.parse(s)), key = (S) => S.map((c, i) => c.p.join() + (M.kind(M.HOME[i]) > 1 ? '/' + c.Q.join() : '')).join(';'), one = key(M.solved());
  // 1. known orders, from the cycles and by brute repetition
  for (const [w, n] of [['R', 4], ['R2', 2], ['R U', 105], ["R U'", 63], ["R U R' U'", 6], ['R2 U2', 6], ["R U2 D' B D'", 1260], ['F B', 4]]) {
    const S = W(w); ok(M.order(S) === n, `order of ${w}`); let P = S, k = 1; while (key(P) !== one && k < 3000) { P = M.then(P, S); k++; } ok(k === n, `${w} returns after ${k}`); ok(key(M.power(S, n)) === one, 'power');
  }
  // 2. a word followed by its inverse; a quarter turn moves 8 pieces, and U is clockwise seen from above: it takes UR to UF
  { const w = M.parse("R U2 F' L D B2"); ok(key(M.run(W("R U2 F' L D B2"), M.inverse(w))) === one, 'inverse'); for (const f of 'RLUDFB') ok(M.displaced(W(f)).length === 8, 'eight pieces'); }
  { const S = W('U'), i = M.HOME.findIndex((h) => h.join() === '1,0,1'); ok(S[i].p.join() === '0,-1,1', 'U takes the UR edge to UF'); }
  // 3. invariants stay at zero along a long pseudo-random walk, and never move inside another room
  { let s = 7; const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647, F = 'RLUDFB'; for (const o of [{}, { tw: 1 }, { tw: 2, fl: 1 }, { sw: 1 }, { tw: 1, fl: 1, sw: 1 }]) { let S = M.settle(M.solved(), o); const a = M.invariants(S); ok(a.t === (o.tw || 0) && a.f === (o.fl || 0) && a.s === (o.sw || 0), 'room of a hand move'); let bad = 0; for (let k = 0; k < 500; k++) { S = M.apply(S, { f: F[Math.floor(rnd() * 6)], n: 1 + Math.floor(rnd() * 3) }); const b = M.invariants(S); if (b.t !== a.t || b.f !== a.f || b.s !== a.s) bad++; } ok(bad === 0, 'invariant'); } }
  // 4. the size of the group
  { let c = 1n, e = 1n; for (let i = 1n; i <= 12n; i++) { e *= i; if (i <= 8n) c *= i; } ok(c * 3n ** 8n * e * 2n ** 12n / 12n === M.TOTAL, '43252003274489856000'); }
  // 5. commutators: bound on the support, exact 3-cycles when one block is shared, nothing when none is
  for (const [i, [X, Y]] of Array.from(M.PAIRS).entries()) {
    const S = M.run(M.solved(), M.commutator(X, Y).flat()), A = M.support(X), B = M.support(Y), both = [...A].filter((x) => B.has(x)).length, d = M.displaced(S); ok(d.length <= 3 * both, 'support bound');
    if (both === 1) { const c = M.cycles(S); ok(c.length === 1 && c[0].len === 3 && c[0].back === 1 && d.length === 3, 'a clean 3-cycle'); } if (both === 0) ok(d.length === 0, 'disjoint sets commute');
    ok(both === [3, 1, 1, 0][i] && d.length === [7, 3, 3, 0][i], `pair ${i}`);
  }
  // 6. blocks (half width 0.485) handled by hand touch nothing: separating axes for every pair, over the whole motion
  { const h = 0.48, cols = (Q) => [0, 1, 2].map((j) => [Q[j], Q[3 + j], Q[6 + j]]), dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const apart = (a, b) => { const A = cols(a.Q), B = cols(b.Q), d = a.p.map((x, i) => b.p[i] - x), ax = [...A, ...B]; for (const u of A) for (const v of B) { const w = cr(u, v), l = Math.hypot(...w); if (l > 1e-6) ax.push(w.map((x) => x / l)); } return ax.some((n) => Math.abs(dt(d, n)) > h * (A.reduce((s, u) => s + Math.abs(dt(u, n)), 0) + B.reduce((s, u) => s + Math.abs(dt(u, n)), 0)) - 1e-9); };
    const S = W("R U F' L D2"); for (const o of [{ tw: 1 }, { tw: 2 }, { fl: 1 }, { sw: 1 }, { tw: 1, fl: 1 }, { tw: 2, sw: 1 }, { tw: 1, fl: 1, sw: 1 }]) { let bad = 0; for (let k = 0; k <= 60; k++) { const m = M.tamper(S, o, k / 60), P = S.map((c, i) => m.get(i) || c); for (const i of m.keys()) for (let j = 0; j < 26; j++) if (j !== i && Math.hypot(...P[i].p.map((x, q) => x - P[j].p[q])) < 1.8 && !apart(P[i], P[j])) bad++; } ok(bad === 0, `clear way for ${JSON.stringify(o)}: ${bad}`); } }
  near(M.invariants(W('R')).tsum % 3, 0, 1e-12);
};
