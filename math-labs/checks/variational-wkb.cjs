// Variational principle and WKB: the grid Hamiltonian reproduces the oscillator, quartic, linear (Airy) and anharmonic
// ground states; every trial energy lies above E0, the Gaussian formula matches quadrature and its minimum (a = 2 for
// lambda = 1), the two-parameter minimum beats the Gaussian; Beta/Gamma identities; Bohr-Sommerfeld is exact for
// nu = 2 and its error falls with n; the WKB wave matches the eigenfunction in the middle of the well; the double-well
// splitting is positive, odd minus even, matches the WKB estimate to ~10% and shrinks exponentially with the action.
module.exports = (M, { ok, near }) => {
  // exact ground states
  near(M.exact(0, 0).E, 0.5, 3e-6); near(M.exact(0, 0, 1).E, 1.5, 2e-5); near(M.exact(1, 0).E, 0.667986, 2e-5);
  near(M.exact(2, 0).E, 1.0187929 / Math.cbrt(2), 2e-5); near(M.exact(0, 1).E, 0.803771, 2e-5); near(M.exact(0, 0.1).E, 0.559146, 2e-5);
  // variational bound and Gaussian closed forms
  for (const [m, l] of [[0, 0.5], [1, 0], [2, 0]]) {
    const E0 = M.exact(m, l).E;
    for (const a of [0.4, 1, 2.5]) for (const b of [0, 0.3, 1.5]) ok(M.trial(m, l, a, b) > E0, 'trial energy above the ground state');
    for (const a of [0.5, 1.3, 3]) near(M.trial(m, l, a, 0), M.gaussE(m, l, a), 1e-7);
  }
  near(M.trial(0, 0, 1, 0), 0.5, 1e-10);                          // the exact oscillator ground state is in the family
  { const g = M.gaussMin(0, 1); near(g.a, 2, 1e-6); near(g.E, 0.8125, 1e-9); }
  { const g = M.gaussMin(1, 0); near(g.a, Math.cbrt(6), 1e-6); near(g.E, 3 * Math.cbrt(6) / 8, 1e-9); }
  { const g = M.gaussMin(2, 0); near(g.a, Math.pow(2 / Math.sqrt(Math.PI), 2 / 3), 1e-6); }
  { const t = M.trialMin(0, 1), g = M.gaussMin(0, 1), E0 = M.exact(0, 1).E; ok(t.E < g.E && t.E > E0, 'two parameters beat one and stay above E0'); ok((t.E - E0) / E0 < 1e-4, 'quartic trial within 1e-4'); }
  // special functions
  near(Math.exp(M.gammaLn(5)), 24, 1e-9); near(Math.exp(M.gammaLn(0.5)), Math.sqrt(Math.PI), 1e-12); near(M.beta(0.5, 1.5), Math.PI / 2, 1e-12); near(M.wkbI(2), Math.PI / 4, 1e-12); near(M.wkbI(1), 2 / 3, 1e-12);
  // Bohr-Sommerfeld
  for (let n = 0; n < 6; n++) near(M.wkbE(2, n), Math.SQRT2 * (n + 0.5), 1e-12);
  for (const nu of [1, 4, 6]) { const P = M.powLevels(nu), e = (k) => Math.abs(M.wkbE(nu, k) - P.E[k]) / P.E[k]; ok(e(0) > e(3) && e(3) > e(9), 'WKB error falls with n'); ok(e(9) < 2e-3, 'WKB within 0.2% at n = 9'); near(M.actionOf(nu, M.wkbE(nu, 4)), 2 * Math.PI * 4.5, 1e-9); }
  { const P = M.powLevels(2); near(P.E[5], Math.SQRT2 * 5.5, 2e-4); near(M.powLevels(4).E[0], 0.667986, 3e-5); }
  // WKB wave against the exact eigenfunction near the centre of the well (|x| < x_t/3)
  { const nu = 4, n = 8, P = M.powLevels(nu), psi = M.eigvec(P.G, P.E[n]), E = M.wkbE(nu, n), xt = Math.pow(E, 1 / nu);
    let worst = 0, scale = 0; for (let i = 0; i < P.G.N; i++) { const x = P.G.x[i]; if (Math.abs(x) < xt / 3) { worst = Math.max(worst, Math.abs(Math.abs(psi[i]) - Math.abs(M.wkbPsi(nu, E, n, x)))); scale = Math.max(scale, Math.abs(psi[i])); } }
    ok(worst < 0.08 * scale, 'WKB wave close to the eigenfunction in the classically allowed core'); }
  // double well
  { const W3 = M.doubleWell(3), W4 = M.doubleWell(4), W26 = M.doubleWell(2.6);
    ok(W3.dE > 0 && W4.dE > 0 && W3.dE < 0.02, 'small positive splitting');
    near(W3.dE, 0.013546, 2e-6); near(W3.landau / W3.dE, 1.024, 0.01);
    for (const W of [W26, W3, W4]) ok(Math.abs(W.landau / W.dE - 1) < 0.12, 'WKB splitting within 12%');
    ok(W26.dE / W4.dE > 150, 'splitting shrinks exponentially with the barrier');
    // the even state has no node, the odd state one node at x = 0
    let n0 = 0, n1 = 0; const G = W3.G; for (let i = 1; i < G.N; i++) { if (W3.p0[i] * W3.p0[i - 1] < 0) n0++; if (W3.p1[i] * W3.p1[i - 1] < 0) n1++; } ok(n0 === 0 && n1 === 1, 'even and odd ground pair');
    // the left-localized sum has most of its weight on the left
    let L0 = 0; for (let i = 0; i < G.N; i++) if (G.x[i] < 0) L0 += 0.5 * (W3.p0[i] + W3.p1[i]) ** 2 * G.h; ok(L0 > 0.97, 'psi0 + psi1 sits in the left well');
    near(M.barrierAction(3, 0.5), (() => { const x1 = Math.sqrt(9 - Math.sqrt(36)); let s = 0; const N = 20000; for (let i = 0; i < N; i++) { const x = -x1 + ((i + 0.5) * 2 * x1) / N; s += Math.sqrt(Math.max(0, 2 * (M.dwV(3)(x) - 0.5))) * (2 * x1) / N; } return s; })(), 1e-4); }
};
