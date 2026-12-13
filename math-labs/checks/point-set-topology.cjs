// Point-set topology. Heine-Borel: the extracted members follow the affine recurrence x_{k+1} = rho x_k - shift in
// closed form; with eps > 0 the finite family really covers the set (dense sampling) and its centers lie in the set;
// with eps = 0 the centers are exactly x_0 rho^k, every member has the same logarithmic length log((1+s)/(1-s)),
// and no finite family reaches 0; the Lebesgue number agrees with a brute-force minimum and with a hand example.
// Sine curve: the crossings of a level satisfy sin(1/x) = y0 and are the largest ones below r (compared with a fine
// scan); the peak count on [a, 1] matches a direct count of local maxima; escape times are at height +-1 outside the
// band and accumulate at t = 1. Quotients: the polygon words give the classical Euler characteristics, orientability
// and boundary counts; the 3D embedding is the flat square at g = 0, and at g = 1 glued edges coincide point for point,
// the cylinder is round and the torus satisfies its implicit equation; the reduction map undoes every lift.
module.exports = (M, { ok, near }) => {
  // 1. Heine-Borel
  for (const s of [0.1, 0.3, 0.6]) for (const eps of [0.002, 0.01, 0.05]) for (const closed of [true, false]) {
    const ch = M.hbChain(closed, s, eps);
    ok(ch.finite, `eps > 0 gives a finite subcover (s=${s}, eps=${eps})`);
    const unclamped = ch.clamped ? ch.iv.length - 1 : ch.iv.length;
    for (let k = 0; k < unclamped; k++) near(ch.iv[k].x, M.hbClosedForm(closed, s, eps, k), 1e-9);
    let miss = 0; for (let i = closed ? 0 : 1; i <= 4000; i++) { const y = i / 4000; if (!(closed || y < 1)) continue; if (!M.hbCovers(ch.iv, y)) miss++; }
    ok(miss === 0, `the finite family covers the set (misses ${miss})`);
    ok(ch.iv.every((I) => (closed ? I.x >= 0 && I.x <= 1 : I.x > 0 && I.x < 1)), 'every member is centered at a point of the set');
    for (let k = 0; k + 1 < ch.iv.length; k++) ok(ch.iv[k + 1].R > ch.iv[k].L && ch.iv[k + 1].L < ch.iv[k].L, 'consecutive members overlap and move left');
    const lb = M.lebesgue(ch.iv, closed ? 0 : 1e-12, 1); let brute = Infinity;
    for (let i = 0; i <= 20000; i++) brute = Math.min(brute, lb.f(i / 20000));
    ok(lb.lambda > 0 && lb.lambda <= brute + 1e-12 && brute - lb.lambda < 1e-4, `Lebesgue number ${lb.lambda} vs scan ${brute}`);
  }
  for (const s of [0.15, 0.4]) for (const closed of [true, false]) {
    const ch = M.hbChain(closed, s, 0, 120), rho = M.hbRho(s), x0 = M.hbStart(closed, s);
    ok(!ch.finite && ch.iv.length === 120 && ch.iv.every((I) => I.L > 0), 'eps = 0: no member reaches 0');
    near(rho, (1 - 0.8 * s) / (1 + s), 1e-15);
    for (const k of [0, 5, 40, 119]) near(ch.iv[k].x / (x0 * rho ** k), 1, 1e-10);
    for (const k of [3, 60]) near(Math.log(ch.iv[k].R / ch.iv[k].L), Math.log((1 + s) / (1 - s)), 1e-10);
  }
  { // two intervals (-1, 0.6) and (0.4, 2) on [0, 1]: Lebesgue number (0.6 - 0.4) / 2 = 0.1, at x = 0.5
    const lb = M.lebesgue([{ L: -1, R: 0.6 }, { L: 0.4, R: 2 }]); near(lb.lambda, 0.1, 1e-12); near(lb.at, 0.5, 1e-12);
  }

  // 2. the topologist's sine curve
  for (const y0 of [-1, -0.7, 0, 0.4, 0.95, 1]) for (const r of [0.03, 0.2, 0.5]) {
    const cr = M.crossings(y0, r, 6);
    ok(cr.length === 6 && cr.every((x, i) => x < r && (i === 0 || x < cr[i - 1])), 'crossings below r, decreasing');
    for (const x of cr) near(Math.sin(1 / x), y0, 1e-9);
    // nothing crosses the level between cr[0] and r: scan sin(1/x) - y0 for a sign change or touch
    const th0 = 1 / r, th1 = 1 / cr[0]; let found = false;
    for (let i = 1; i < 4000; i++) { const th = th0 + ((th1 - th0) * i) / 4000; if (Math.abs(Math.sin(th) - y0) < 1e-6 && th < th1 - 0.01) found = true; }
    if (Math.abs(Math.abs(y0) - 1) > 1e-9) for (let i = 1; i < 4000; i++) { const a = th0 + ((th1 - th0) * (i - 1)) / 4000, b = th0 + ((th1 - th0) * i) / 4000; if ((Math.sin(a) - y0) * (Math.sin(b) - y0) < 0 && b < th1 - 1e-6) found = true; }
    ok(!found, 'no crossing between r and the reported largest crossing');
  }
  for (const a of [0.9, 0.5, 0.1, 0.03, 0.004]) {
    let cnt = 0; const n = 400000, th1 = 1 / a;
    for (let i = 1; i < n; i++) { const t0 = 1 + ((th1 - 1) * (i - 1)) / n, t1 = 1 + ((th1 - 1) * i) / n, t2 = 1 + ((th1 - 1) * (i + 1)) / n; if (Math.sin(t1) > Math.sin(t0) && Math.sin(t1) >= Math.sin(t2) && Math.sin(t1) > 0.99) cnt++; }
    ok(cnt === M.peaksOn(a), `peaks of sin(1/x) on [${a}, 1]: ${cnt} vs ${M.peaksOn(a)}`);
  }
  { const e = M.escapes(0.3, 0.1, 12); ok(e.length === 12 && e.every((p) => p.t > 0.9 && Math.abs(p.y - 0.3) >= 0.1), 'escapes lie past t = 1 - r, outside the band');
    for (const p of e) near(M.pathAt(p.t)[1], p.y, 1e-9);
    ok(e[11].t > e[0].t && 1 - e[11].t < (1 - e[0].t) / 2, 'escape times accumulate at t = 1'); }

  // 3. quotients of the square
  const W = (s) => s.split(' ').map((x) => [x[0], x.endsWith("'") ? -1 : 1]);
  const cases = [['a b a\' b\'', 0, true, 0], ['a b a b\'', 0, false, 0], ['a b a b', 1, false, 0], ['a a\'', 2, true, 0], ['a a', 1, false, 0],
    ['a b a\' b\' c d c\' d\'', -2, true, 0], ['a a b b c c', -1, false, 0], ['c a d a\'', 0, true, 2], ['c a d a', 0, false, 1], ['c', 1, true, 1]];
  for (const [w, chi, or, b] of cases) { const I = M.wordInvariants(W(w)); ok(I.chi === chi && I.orientable === or && I.b === b, `${w}: chi ${I.chi}, orientable ${I.orientable}, boundary ${I.b}`); }
  near(M.wordInvariants(W('a b a\' b\' c d c\' d\'')).genus, 2, 1e-12);
  near(M.wordInvariants(W('a a b b c c')).genus, 3, 1e-12);
  for (let si = 0; si < 4; si++) {
    const S = M.SURF[si], I = M.wordInvariants(S.word);
    ok(I.chi === 0 && I.orientable === (S.u > 0) && I.b === (S.v ? 0 : S.u > 0 ? 2 : 1), `invariants of ${S.key}`);
    for (const [u, v] of [[0.1, 0.2], [0.7, 0.9], [0, 0.5], [1, 1]]) { const p = M.embed(si, 0, u, v); near(p[0], M.SQ * (u - 0.5), 1e-12); near(p[1], 0, 1e-12); near(p[2], M.SQ * (v - 0.5), 1e-12); }
    let gap = 0;
    for (let i = 0; i <= 50; i++) {
      const v = i / 50, a = M.embed(si, 1, 0, v), b = M.embed(si, 1, 1, S.u < 0 ? 1 - v : v); gap = Math.max(gap, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]));
      if (S.v) { const c = M.embed(si, 1, v, 0), d = M.embed(si, 1, v, 1); gap = Math.max(gap, Math.hypot(c[0] - d[0], c[1] - d[1], c[2] - d[2])); }
    }
    ok(gap < 1e-9, `${S.key}: glued edges coincide (gap ${gap})`);
    let open = 0; for (let i = 0; i <= 20; i++) { const a = M.embed(si, 0.9, 0, i / 20), b = M.embed(si, 0.9, 1, S.u < 0 ? 1 - i / 20 : i / 20); open = Math.max(open, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])); }
    ok(open > 0.05, `${S.key}: not yet glued before the end`);
    for (const [x, y] of [[1.3, 0.2], [-0.4, 0.7], [0.5, 1.6], [2.2, -0.3]]) {
      const [u, v] = M.reduceUV(si, x, y); ok(u >= 0 && u <= 1 && v >= 0 && v <= 1, 'reduction lands in the square');
      if (S.v || (y >= 0 && y <= 1)) ok(M.lifts(si, u, v).some((c) => Math.abs(c[0] - x) < 1e-9 && Math.abs(c[1] - y) < 1e-9) || Math.abs(x) > 1.5, 'the point is a lift of its reduction');
    }
  }
  for (let i = 0; i <= 30; i++) for (const v of [0, 0.3, 0.8]) { const p = M.embed(0, 1, i / 30, v); near(Math.hypot(p[0], p[1]), M.SURF[0].Rf, 1e-9); }
  { const r = M.SQ / (2 * Math.PI), R = M.SURF[2].Rf; for (let i = 0; i < 40; i++) { const p = M.embed(2, 1, (i * 0.137) % 1, (i * 0.291) % 1); near((Math.hypot(p[0], p[1]) - R) ** 2 + p[2] ** 2, r * r, 1e-9); } }
};
