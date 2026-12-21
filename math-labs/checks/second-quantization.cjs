// Second quantization: bosonic ladder amplitudes and the number operator; the truncated commutator is the identity except
// at the cut-off; fermionic anticommutators {c_k, c_l†} = delta_kl and {c_k, c_l} = 0 on every basis state of four modes;
// photon statistics (normalization, means, variances, g2) of number, coherent and thermal light; Wigner functions are
// normalized with the right values at the origin and quadrature variance; Casimir pressure and the -1/12 of the mode sum.
module.exports = (M, { ok, near }) => {
  // bosons: a†a counts, and [a, a†] = 1 on a state
  { const s = [2, 0, 1, 3]; for (let k = 0; k < 4; k++) { const dn = M.apply(s, k, 'a', false); const back = dn.ns ? M.apply(dn.ns, k, 'c', false) : { amp: 0 }; near(dn.amp * back.amp, s[k], 1e-12); const up = M.apply(s, k, 'c', false), down = M.apply(up.ns, k, 'a', false); near(up.amp * down.amp - dn.amp * back.amp, 1, 1e-12); } }
  near(M.apply([2, 0, 1, 3], 0, 'c', false).amp, Math.sqrt(3), 1e-12); ok(M.apply([0, 1, 1, 0], 0, 'a', false).amp === 0, 'annihilating the empty mode gives zero');
  // truncated matrices: [a, a†] = diag(1, ..., 1, -N)
  { const N = 6, A = M.truncA(N), C = M.comm(A, M.tr(A)); for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) near(C[i][j], i === j ? (i < N ? 1 : -N) : 0, 1e-12);
    const Nop = M.mul(M.tr(A), A); for (let i = 0; i <= N; i++) near(Nop[i][i], i, 1e-12); }
  // fermions on four modes: build c_k as matrices on all 16 occupation states and check the canonical anticommutators
  { const states = []; for (let s = 0; s < 16; s++) states.push([0, 1, 2, 3].map((b) => (s >> b) & 1)); const idx = (ns) => ns.reduce((s, x, b) => s + (x << b), 0);
    const mat = (k, op) => { const m = states.map(() => new Array(16).fill(0)); states.forEach((ns, j) => { const r = M.apply(ns, k, op, true); if (r.ns) m[idx(r.ns)][j] = r.amp; }); return m; };
    const add = (A, B) => A.map((r, i) => r.map((x, j) => x + B[i][j]));
    let bad = 0;
    for (let k = 0; k < 4; k++) for (let l = 0; l < 4; l++) {
      const ack = add(M.mul(mat(k, 'a'), mat(l, 'c')), M.mul(mat(l, 'c'), mat(k, 'a'))), aa = add(M.mul(mat(k, 'a'), mat(l, 'a')), M.mul(mat(l, 'a'), mat(k, 'a')));
      for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { if (Math.abs(ack[i][j] - (i === j && k === l ? 1 : 0)) > 1e-12) bad++; if (Math.abs(aa[i][j]) > 1e-12) bad++; }
    }
    ok(bad === 0, 'fermionic operators obey the canonical anticommutation relations');
    const cc = M.mul(mat(2, 'c'), mat(2, 'c')); ok(cc.every((r) => r.every((x) => x === 0)), 'c† squared vanishes'); }
  near(M.apply([1, 0, 1, 1], 2, 'a', true).amp, -1, 1e-15); ok(M.apply([1, 0, 1, 1], 2, 'c', true).amp === 0, 'Pauli');
  // photon statistics
  for (const m of [0.5, 4, 9.5]) for (const kind of [1, 2]) {
    let s0 = 0, s1 = 0, s2 = 0, f2 = 0; for (let n = 0; n < 600; n++) { const P = M.dist(kind, m, n); s0 += P; s1 += n * P; s2 += n * n * P; f2 += n * (n - 1) * P; }
    const S = M.stats(kind, m); near(s0, 1, 1e-9); near(s1, m, 1e-8); near(s2 - s1 * s1, S.var, 1e-6); near(f2 / (s1 * s1), S.g2, 1e-8); near((S.var - m) / m, S.Q, 1e-12);
  }
  near(M.poisson(4, 4), 0.1954, 1e-4); near(M.thermal(4, 0), 0.2, 1e-12); near(M.thermal(4, 4), 0.08192, 1e-6); near(M.stats(0, 4).g2, 0.75, 1e-12);
  // Wigner functions: unit integral, W_n(0,0) = (-1)^n / pi, quadrature variance n + 1/2 (number), 1/2 (coherent)
  for (const [kind, m] of [[0, 3], [0, 4], [1, 4], [2, 2.5]]) {
    const W = M.wigner(kind, m, 0.7), h = 0.04; let s = 0, sx = 0, sxx = 0;
    for (let x = -11; x <= 11; x += h) for (let p = -11; p <= 11; p += h) { const w = W(x, p) * h * h; s += w; sx += x * w; sxx += x * x * w; }
    near(s, 1, 1e-6); near(sxx - sx * sx, M.sdX(kind, m) ** 2, 1e-5);
  }
  near(M.wigner(0, 3, 0)(0, 0), -1 / Math.PI, 1e-12); near(M.wigner(0, 4, 0)(0, 0), 1 / Math.PI, 1e-12); near(M.laguerre(3, 2), (-8 + 36 - 36 + 6) / 6, 1e-12);
  // Casimir
  near(M.HBARC, 3.16152677e-26, 1e-33); near(M.casimirP(1e-6), 1.3001e-3, 1e-7); near(M.casimirP(1e-7), 13.001, 1e-3); near(M.casimirP(0.5e-6) / M.casimirP(1e-6), 16, 1e-12);
  near(M.casimirE(1e-6), -4.3338e-10, 1e-13); { const a = 0.8e-6, d = 1e-12; near(-(M.casimirE(a + d) - M.casimirE(a - d)) / (2 * d), -M.casimirP(a), 1e-6); }
  ok(Math.abs(M.casimirP(10.6e-9) - 101325) < 2000, 'one atmosphere near 10.6 nm');
  for (const e of [0.2, 0.05, 0.01]) near(M.regSum(e) - 1 / (e * e), -1 / 12 + (e * e) / 240, 1e-6);
  { let s = 0; for (let n = 1; n < 20000; n++) s += n * Math.exp(-0.01 * n); near(s, M.regSum(0.01), 1e-6); }
};
