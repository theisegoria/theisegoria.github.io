// Fields and their extensions. Towers: the exact multiplication agrees with complex arithmetic on the actual numbers
// (sqrt2, sqrt3, 2^(1/6), cube root of 2 with omega, 2^(1/4)); for every intermediate field the products d_i e_j number
// [L:K][K:Q] = [L:Q] and have a non-zero coordinate determinant; the minimal polynomials of the primitive elements are the
// published ones (sqrt2+sqrt3: x^4-10x^2+1; sqrt2+cbrt2: x^6-6x^4-4x^3+12x^2-24x-4; cbrt2+omega: x^6+3x^5+6x^4+3x^3+9x+9)
// and vanish at the numbers. Finite fields: exp/log is a bijection, x generates the group of order q-1, distributivity,
// Frobenius is additive, minimal polynomials have coefficients in F_p, degree = Frobenius orbit size and vanish at the
// element; Frobenius cycles count the irreducible polynomials (Gauss: N_2(4)=3, N_2(5)=6, N_3(3)=8, N_7(2)=21) and
// sum d N(d) = p^n. Cubic fields: det[1,a,a^2]^2 disc(f) = disc(m_a), alpha^3 = r0 + r1 a + r2 a^2 exactly, rank 3 unless
// rational, the conjugates are roots of m_a, and disc(x^3-2) = -108, disc(x^3-3x-1) = 81, disc(x^3-x-1) = -23.
module.exports = (M, { ok, near, values }) => {
  const cm = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], ca = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const cpow = (z, k) => { let r = [1, 0]; for (let i = 0; i < k; i++) r = cm(r, z); return r; };
  const om = [-0.5, Math.sqrt(3) / 2];
  const GEN = [[[Math.sqrt(3), 0], [Math.SQRT2, 0]], [[2 ** (1 / 6), 0]], [[Math.cbrt(2), 0], om], [[2 ** 0.25, 0]]];
  const evalV = (F, fi, v) => v.reduce((s, c, k) => { let t = [c, 0]; F.A.exps[k].forEach((e, i) => { t = cm(t, cpow(GEN[fi][i], e)); }); return ca(s, t); }, [0, 0]);
  values(M.FIELDS.map((F) => [...F.minpoly]), [[1, 0, -10, 0, 1], [-4, -24, 12, -4, -6, 0, 1], [9, 9, 0, 3, 6, 3, 1], [-2, 0, 0, 0, 1]]);
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed % 7) - 3; };
  M.FIELDS.forEach((F, fi) => {
    const n = F.A.n;
    for (let t = 0; t < 12; t++) {
      const v = Array.from({ length: n }, rnd), w = Array.from({ length: n }, rnd), x = evalV(F, fi, F.A.mul(v, w)), y = cm(evalV(F, fi, v), evalV(F, fi, w));
      near(x[0], y[0], 1e-8); near(x[1], y[1], 1e-8);
    }
    const th = evalV(F, fi, F.primV), r = F.minpoly.reduceRight((s, c) => ca(cm(s, th), [c, 0]), [0, 0]);
    ok(Math.hypot(r[0], r[1]) < 1e-8, 'the primitive element is a root of its minimal polynomial');
    F.subs.forEach((S, ki) => {
      const tw = M.tower(fi, ki);
      ok(tw.a * tw.b === n && tw.cells.length === n && tw.det !== 0, `tower law for ${F.tex} over ${S.tex}`);
      // every basis element of K over Q really lies in K: the d_i are closed under products up to K-combinations, checked by rank
      const span = S.B.map((d) => d.v), prods = [];
      S.B.forEach((d) => S.B.forEach((e) => prods.push(F.A.mul(d.v, e.v))));
      const T = (vs) => vs[0].map((_, i) => vs.map((u) => u[i]));
      ok(M.rank(T([...span, ...prods])) === S.deg, `the basis of ${S.tex} spans a subring`);
    });
  });
  ok(M.FIELDS.every((F) => F.subs.every((S) => M.FIELDS.indexOf(F) >= 0 && F.A.n % S.deg === 0)), 'every subfield degree divides [L:Q]');
  // finite fields
  M.GF_LIST.forEach(([p, n], fi) => {
    const F = M.gfAt(fi), q = p ** n;
    ok(F && F.q === q && F.exp.length === q - 1 && new Set(F.exp).size === q - 1 && !F.exp.includes(0), `GF(${q}): x generates the multiplicative group`);
    ok(F.exp.every((e, i) => F.log[e] === i), 'log inverts exp');
    const els = Array.from({ length: q }, (_, k) => k), pick = q <= 9 ? els : els.filter((k) => k % 3 === 1);
    ok(pick.every((a) => pick.every((b) => pick.every((c) => F.mul(a, F.add(b, c)) === F.add(F.mul(a, b), F.mul(a, c))))), `GF(${q}) is distributive`);
    ok(els.every((a) => els.every((b) => F.pow(F.add(a, b), p) === F.add(F.pow(a, p), F.pow(b, p)))), `Frobenius is additive on GF(${q})`);
    ok(els.every((a) => {
      const mp = F.minPoly(a), d = a === 0 ? 1 : F.orbit(F.log[a]).length;
      if (mp.length !== d + 1 || mp[d] !== 1 || !mp.every((c) => c < p)) return false;
      let s = 0; for (let k = mp.length - 1; k >= 0; k--) s = F.add(F.mul(s, a), mp[k]);
      return s === 0 && n % d === 0;
    }), `minimal polynomials over F_${p} in GF(${q})`);
    const cyc = [...M.divisorsOf(n)].map((d) => F.orbits().filter((o) => o.length === d).length + (d === 1 ? 1 : 0));
    values(cyc, [...M.divisorsOf(n)].map((d) => M.irreducibleCount(p, d)));
    near(M.divisorsOf(n).reduce((s, d) => s + d * M.irreducibleCount(p, d), 0), q, 1e-9);
    ok(F.subfield(1).every((k) => F.frob(k) === k) && F.subfield(1).length === p - 1, 'the fixed points of Frobenius are F_p');
  });
  values([[2, 4], [2, 5], [3, 3], [7, 2], [2, 8]].map(([p, d]) => M.irreducibleCount(p, d)), [3, 6, 8, 21, 30]);
  values(M.CUBICS.map((C) => M.disc3(C.f)), [-108, 81, -23]);
  values([...M.cubicElement(0, 1, 1, 0).mp], [-3, 3, -3, 1]);
  // cubic fields
  M.CUBICS.forEach((C, ci) => {
    for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) for (let c = -2; c <= 2; c++) {
      const E = M.cubicElement(ci, a, b, c);
      if (E.deg === 1) { if (!(E.vol === 0 && E.rank <= 1)) ok(false, 'a rational element spans a line'); continue; }
      if (E.vol === 0 || E.rank !== 3) ok(false, 'a non-rational element has degree 3');
      const lhs = E.P[3], rhs = [0, 1, 2].map((i) => E.rel[0] * E.P[0][i] + E.rel[1] * E.P[1][i] + E.rel[2] * E.P[2][i]);
      if (lhs.some((x, i) => x !== rhs[i])) ok(false, 'alpha^3 is the combination given by the minimal polynomial');
      if (E.vol ** 2 * M.disc3(C.f) !== M.disc3(E.mp)) ok(false, 'det^2 disc(f) = disc(m_alpha)');
      for (const z of E.conj) { const r = E.mp.reduceRight((s, k) => ca(cm(s, z), [k, 0]), [0, 0]); if (Math.hypot(r[0], r[1]) > 1e-6 * (1 + Math.hypot(...z) ** 3)) ok(false, 'conjugates are roots'); }
    }
    ok(true, `cubic field ${C.tex}: relation, volume, discriminant and conjugates for all 125 elements`);
  });
};
