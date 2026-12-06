// Morse theory: the height function on the tilted torus has exactly the four critical points with values
// +-R sin(beta) +- r and the predicted indices, is degenerate along two circles at beta = 0, and the sublevel sets
// measured on a triangulated torus have exactly the Betti numbers that handle attachment predicts. On the plane the
// landscape's critical points satisfy #min - #saddle + #max = 1 (Poincare-Hopf on a disc with outward gradient), and the
// grid Euler characteristic of {f <= c} equals the alternating count below c; the birth-death normal form x^3 - tx + y^2
// has the closed-form pair. On the flat torus the Morse complex built by counting flow lines mod 2 always has the
// homology (1, 2, 1) of the torus, d1 d2 = 0 mod 2, and the Morse inequalities hold.
module.exports = (M, { ok, near }) => {
  const PI = Math.PI, R = M.TR;
  let seed = 7; const rnd = () => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return seed / 4294967296; };
  const fd = 1e-5;

  // 1. the torus: gradient by finite differences, critical points, indices, critical values
  for (let i = 0; i < 12; i++) {
    const r = 0.4 + rnd(), beta = (2 + 88 * rnd()) * PI / 180, u = 6 * rnd(), v = 6 * rnd();
    const g = M.torusGrad(u, v, r, beta);
    near(g[0], (M.torusF(u + fd, v, r, beta) - M.torusF(u - fd, v, r, beta)) / (2 * fd), 1e-7);
    near(g[1], (M.torusF(u, v + fd, r, beta) - M.torusF(u, v - fd, r, beta)) / (2 * fd), 1e-7);
    const H = M.torusHess(u, v, r, beta);
    near(H[0], (M.torusGrad(u + fd, v, r, beta)[0] - M.torusGrad(u - fd, v, r, beta)[0]) / (2 * fd), 1e-6);
    near(H[1], (M.torusGrad(u, v + fd, r, beta)[0] - M.torusGrad(u, v - fd, r, beta)[0]) / (2 * fd), 1e-6);
    near(H[2], (M.torusGrad(u, v + fd, r, beta)[1] - M.torusGrad(u, v - fd, r, beta)[1]) / (2 * fd), 1e-6);
    near(M.torusPt(u, v, r, beta)[2], M.torusF(u, v, r, beta), 1e-12);            // the height really is z
    const C = M.torusCrit(r, beta);
    ok(C.morse && C.pts.length === 4, 'four critical points');
    const want = [-R * Math.sin(beta) - r, -R * Math.sin(beta) + r, R * Math.sin(beta) - r, R * Math.sin(beta) + r].sort((a, b) => a - b);
    C.pts.forEach((p, k) => near(p.value, want[k], 1e-12));
    let alt = 0;
    for (const p of C.pts) {
      const gg = M.torusGrad(p.u, p.v, r, beta); near(gg[0], 0, 1e-12); near(gg[1], 0, 1e-12);
      const h = M.torusHess(p.u, p.v, r, beta), tr = h[0] + h[2], det = h[0] * h[2] - h[1] * h[1], disc = Math.sqrt(Math.max(0, tr * tr / 4 - det));
      const neg = [tr / 2 - disc, tr / 2 + disc].filter((l) => l < 0).length;
      ok(Math.abs(det) > 1e-6, 'nondegenerate for beta > 0');
      ok(neg === p.index, `index is the number of negative eigenvalues (${neg} vs ${p.index})`);
      alt += p.index === 1 ? -1 : 1;
    }
    ok(alt === 0, 'min - saddles + max = chi(torus) = 0');
    ok(C.pts[0].index === 0 && C.pts[3].index === 2, 'lowest is a minimum, highest a maximum');
  }
  // at beta = 0 the critical set is two circles and the Hessian is degenerate on them
  { const C = M.torusCrit(0.8, 0); ok(!C.morse && C.circles.length === 2, 'beta = 0 is not Morse');
    for (const q of C.circles) for (const u of [0, 1, 2.5, 4]) { const g = M.torusGrad(u, q.v, 0.8, 0); near(g[0], 0, 1e-12); near(g[1], 0, 1e-12); const h = M.torusHess(u, q.v, 0.8, 0); near(h[0] * h[2] - h[1] * h[1], 0, 1e-12); near(M.torusF(u, q.v, 0.8, 0), q.value, 1e-12); } }

  // 2. sublevel sets on the triangulated torus agree with handle attachment, at every tilt
  for (const [r, deg] of [[0.8, 90], [0.8, 60], [1.2, 37], [0.6, 8], [0.5, 75], [0.8, 0]]) {
    const beta = deg * PI / 180, Fl = M.torusFiltration(r, beta, 120, 48), C = M.torusCrit(r, beta);
    const lv = C.morse ? C.pts.map((p) => p.value) : C.circles.map((q) => q.value);
    const probes = [lv[0] - 0.3]; for (let k = 0; k + 1 < lv.length; k++) if (lv[k + 1] - lv[k] > 0.12) probes.push((lv[k] + lv[k + 1]) / 2); probes.push(lv[lv.length - 1] + 0.3);
    for (const c of probes) { const a = M.filtAt(Fl, c), p = M.torusPredicted(r, beta, c); ok(a.b0 === p[0] && a.b1 === p[1] && a.b2 === p[2], `Betti numbers at r=${r}, beta=${deg}, c=${c.toFixed(2)}: (${a.b0},${a.b1},${a.b2}) vs (${p})`); }
    const top = M.filtAt(Fl, 99); ok(top.V === Fl.N && top.E === 3 * Fl.N && top.F === 2 * Fl.N && top.chi === 0, 'the whole triangulated torus: V - E + F = 0');
  }
  // the tie R sin(beta) = r: both saddles at one level, two 1-handles at once
  { const r = 1, beta = Math.asin(r / R), C = M.torusCrit(r, beta); near(C.pts[1].value, C.pts[2].value, 1e-12); near(C.pts[1].value, 0, 1e-12);
    const Fl = M.torusFiltration(r, beta, 120, 48); ok(M.filtAt(Fl, -0.2).b1 === 0 && M.filtAt(Fl, 0.2).b1 === 2, 'b1 jumps 0 -> 2 at the double saddle level'); }
  // waterline points lie on the level
  { const r = 0.8, beta = 1.1, n1 = 120, n2 = 48, val = M.torusGridValues(r, beta, n1, n2);
    for (const ln of M.contour(val, n1, n2, 0.37, true, true)) for (const [i, j] of ln) near(M.torusF((2 * PI * i) / n1, (2 * PI * j) / n2, r, beta), 0.37, 0.02); }

  // 3. landscapes on the plane
  const configs = M.PRESETS.map((p) => p.feats);
  for (let i = 0; i < 8; i++) configs.push(Array.from({ length: 3 + (i % 3) }, () => { const a = 2 * PI * rnd(), m = 2.3 * Math.sqrt(rnd()); return [m * Math.cos(a), m * Math.sin(a), (rnd() < 0.5 ? -1 : 1) * (0.5 + rnd())]; }));
  for (const feats of configs) {
    // the gradient points outward on the boundary circle
    let minRad = Infinity; for (let k = 0; k < 720; k++) { const a = (2 * PI * k) / 720, x = M.LS.R * Math.cos(a), y = M.LS.R * Math.sin(a), g = M.landGrad(feats, x, y); minRad = Math.min(minRad, (g[0] * x + g[1] * y) / M.LS.R); }
    ok(minRad > 0.1, `grad f points outward on the boundary (${minRad})`);
    const x0 = rnd() - 0.5, y0 = rnd() - 0.5, g = M.landGrad(feats, x0, y0), H = M.landHess(feats, x0, y0);
    near(g[0], (M.landF(feats, x0 + fd, y0) - M.landF(feats, x0 - fd, y0)) / (2 * fd), 1e-7);
    near(H[1], (M.landGrad(feats, x0, y0 + fd)[0] - M.landGrad(feats, x0, y0 - fd)[0]) / (2 * fd), 1e-6);
    near(H[2], (M.landGrad(feats, x0, y0 + fd)[1] - M.landGrad(feats, x0, y0 - fd)[1]) / (2 * fd), 1e-6);
    const crit = M.landCrit(feats), n = M.counts(crit);
    for (const p of crit) { const gg = M.landGrad(feats, p.x, p.y); ok(Math.hypot(gg[0], gg[1]) < 1e-9, 'critical point'); }
    ok(n[0] - n[1] + n[2] === 1, `Poincare-Hopf on the disc: ${n[0]} - ${n[1]} + ${n[2]} = 1`);
    ok(n[0] >= 1, 'at least one minimum');
    const Fl = M.landFiltration(feats, 121), vals = crit.map((p) => p.value);
    for (let k = 0; k + 1 < vals.length; k++) if (vals[k + 1] - vals[k] > 0.1) { const c = (vals[k] + vals[k + 1]) / 2; ok(M.filtAt(Fl, c).chi === M.morseSum(crit, c), `grid chi equals the alternating count at c=${c.toFixed(2)}`); }
    const top = M.filtAt(Fl, 99); ok(top.b0 === 1 && top.chi === 1, 'the whole disc: one piece, chi = 1');
  }
  // 4. birth and death: the normal form, and a sweep of the landscape
  for (const t of [0.3, 1, 2.7]) {
    const c = M.cuspCrit(t); ok(c.length === 2 && c[0].index === 0 && c[1].index === 1, 'two critical points for t > 0');
    near(c[0].x - c[1].x, 2 * Math.sqrt(t / 3), 1e-12); near(c[1].value - c[0].value, 4 * (t / 3) ** 1.5, 1e-12);
    for (const p of c) near(3 * p.x * p.x - t, 0, 1e-12);
  }
  ok(M.cuspCrit(-0.5).length === 0 && M.cuspCrit(0)[0].degenerate, 'none for t < 0, degenerate at t = 0');
  { let prev = null, jumps = 0;
    for (let k = 0; k <= 60; k++) {
      const amp = -1.5 + k / 20, fs = M.PRESETS[0].feats.map((q, i) => (i ? q : [q[0], q[1], amp])), n = M.counts(M.landCrit(fs)), tot = n[0] + n[1] + n[2];
      ok(n[0] - n[1] + n[2] === 1, 'the alternating count survives the sweep');
      if (prev !== null && tot !== prev) { ok(Math.abs(tot - prev) % 2 === 0, 'critical points are born and die in pairs'); jumps++; }
      prev = tot;
    }
    ok(jumps >= 1, 'the sweep passes a birth or death'); }

  // 5. the flat torus and the Morse complex
  for (let i = 0; i < 6; i++) {
    const P = { a: 0.5 + rnd(), h: 2.4 * rnd() - 1.2, bx: rnd(), by: rnd() }, x = rnd(), y = rnd(), g = M.ftGrad(P, x, y), H = M.ftHess(P, x, y);
    near(g[0], (M.ftF(P, x + fd, y) - M.ftF(P, x - fd, y)) / (2 * fd), 1e-6); near(g[1], (M.ftF(P, x, y + fd) - M.ftF(P, x, y - fd)) / (2 * fd), 1e-6);
    near(H[0], (M.ftGrad(P, x + fd, y)[0] - M.ftGrad(P, x - fd, y)[0]) / (2 * fd), 1e-4); near(H[1], (M.ftGrad(P, x, y + fd)[0] - M.ftGrad(P, x, y - fd)[0]) / (2 * fd), 1e-4);
    near(M.ftF(P, x + 1, y - 1), M.ftF(P, x, y), 1e-12);                                  // it is a function on the torus
  }
  { const a = 0.7, mc = M.morseComplex({ a, h: 0, bx: 0.3, by: 0.3 }), byIdx = (k) => mc.crit.filter((c) => c.index === k);
    ok(mc.n.join() === '1,2,1', 'h = 0: one minimum, two saddles, one maximum');
    near(byIdx(2)[0].value, 1 + a, 1e-12); near(byIdx(0)[0].value, -1 - a, 1e-12);
    const sv = byIdx(1).map((c) => c.value).sort((p, q) => p - q); near(sv[0], a - 1, 1e-12); near(sv[1], 1 - a, 1e-12);
    ok(mc.d2.flat().every((x) => x === 2) && mc.d1.flat().every((x) => x === 2), 'every count is 2, so both boundary maps vanish mod 2');
    ok(mc.betti.join() === '1,2,1', 'homology of the torus'); }
  ok(M.rankZ2([[1, 1, 0], [0, 1, 1], [1, 0, 1]]) === 2 && M.rankZ2([[2, 2], [2, 4]]) === 0 && M.rankZ2([[1, 0], [0, 1]]) === 2, 'ranks over Z/2');
  let seen = 0;
  for (let i = 0; i < 14; i++) {
    const P = { a: 0.5 + rnd(), h: (rnd() < 0.5 ? -1 : 1) * (1 + 1.4 * rnd()), bx: rnd(), by: rnd() }, mc = M.morseComplex(P);
    if (!mc.complete || mc.near) continue;
    seen++;
    ok(mc.betti.join() === '1,2,1', `Morse homology of the torus is (1,2,1), got (${mc.betti}) with n = (${mc.n})`);
    for (let m = 0; m < mc.n[0]; m++) for (let p = 0; p < mc.n[2]; p++) { let s = 0; for (let q = 0; q < mc.n[1]; q++) s += mc.d1[m][q] * mc.d2[q][p]; ok(s % 2 === 0, 'd1 d2 = 0 mod 2'); }
    ok(mc.n[0] >= 1 && mc.n[1] >= 2 && mc.n[2] >= 1 && mc.n[1] - mc.n[0] >= 1 && mc.n[0] - mc.n[1] + mc.n[2] === 0, 'Morse inequalities');
    for (const c of mc.crit) ok(Math.abs(c.det) > 1e-8, 'nondegenerate');
    for (const fl of mc.flows) ok(fl.to && fl.to.index === (fl.kind === 'up' ? 2 : 0), 'each flow line ends at an extremum of the right kind');
  }
  ok(seen >= 8, 'enough Morse-Smale samples');
};
