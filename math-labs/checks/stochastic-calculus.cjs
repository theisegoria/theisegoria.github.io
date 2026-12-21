// Stochastic calculus: the lambda-sums of f = W^2 satisfy S_lambda = W_1^2 + (2 lambda - 1) Q exactly on every mesh, the quadratic
// variation tends to 1, and the error of Ito's formula for e^W falls with the mesh while the ordinary chain rule stays off by
// about (1/2) int e^W dt; the normal distribution function matches published values; the Black-Scholes call is 10.4506 for
// (100, 100, 5%, 20%, 1 year), satisfies the PDE, put-call parity and the finite-difference Greeks; Euler-Maruyama has strong
// order 1/2 and Milstein order 1 on shared paths, the weak error of Euler-Maruyama is S0 |(1 + mu h)^N - e^mu|; discrete delta
// hedging has mean error near zero and spread close to Derman-Kamal, falling like 1/sqrt(N).
module.exports = (M, { ok, near }) => {
  const dW = M.fineBM(3);
  for (const m of [3, 7, 12]) {
    const W = M.coarse(dW, m);
    for (const lam of [0, 0.3, 0.5, 1]) { const R = M.itoSums(W, 0, lam); near(R.S, W[W.length - 1] ** 2 + (2 * lam - 1) * R.Q, 1e-10); }
  }
  { const R = M.itoSums(M.coarse(dW, 14), 0, 0); near(R.Q, 1, 0.05); near(R.C, 1, 1e-12); }
  { const e = (m) => { const R = M.itoSums(M.coarse(dW, m), 2, 0); return { ito: Math.abs(R.S0 + R.C - R.D), chain: Math.abs(R.S0 - R.D), C: R.C }; };
    const a = e(4), b = e(14); ok(b.ito < a.ito && b.ito < 0.03, 'Ito formula error shrinks'); near(b.chain / b.C, 1, 0.08); }
  { let s = 0; for (let seed = 1; seed <= 300; seed++) { const W = M.coarse(M.fineBM(seed), 6); s += M.itoSums(W, 0, 0).S0 / 2; } near(s / 300, 0, 0.1); }
  near(M.Phi(0), 0.5, 1e-15); near(M.Phi(1.96), 0.9750021048517795, 1e-12); near(M.Phi(-1), 0.15865525393145707, 1e-12); near(M.Phi(-3), 0.0013498980316301, 1e-14); near(M.Phi(2.5) + M.Phi(-2.5), 1, 1e-15);
  near(M.bs(100, 0.05, 0.2, 1).V, 10.450583572185565, 1e-6);
  for (const [S, r, sg, tau] of [[90, 0.03, 0.3, 0.7], [130, 0.01, 0.5, 0.2], [70, 0.08, 0.15, 1]]) {
    const B = M.bs(S, r, sg, tau), h = 1e-3;
    near(B.Th + 0.5 * sg * sg * S * S * B.G + r * S * B.D - r * B.V, 0, 1e-9);
    near((M.bs(S + h, r, sg, tau).V - M.bs(S - h, r, sg, tau).V) / (2 * h), B.D, 1e-6);
    near((M.bs(S + h, r, sg, tau).V - 2 * B.V + M.bs(S - h, r, sg, tau).V) / (h * h), B.G, 1e-4);
    near((M.bs(S, r, sg, tau - h).V - M.bs(S, r, sg, tau + h).V) / (2 * h), B.Th, 2e-4);
    const put = M.KS * Math.exp(-r * tau) * M.Phi(-B.d2) - S * M.Phi(-B.d1); near(B.V - put, S - M.KS * Math.exp(-r * tau), 1e-10);
  }
  near(M.bs(130, 0.03, 0.3, 0).V, 30, 1e-12); near(M.bs(70, 0.03, 0.3, 0).V, 0, 1e-12);
  { const G = M.gbmPaths(0.08, 0.35, 400, 2027), E = M.strongErrors(G, 0.08, 0.35);
    near(E[3].em / E[5].em, 2, 0.35); near(E[3].mil / E[5].mil, 4, 0.7); ok(E[7].mil < E[7].em / 10, 'Milstein beats Euler-Maruyama');
    near(E[3].weak, 100 * Math.abs(Math.pow(1.005, 16) - Math.exp(0.08)), 1e-12); near(E[3].weak / E[4].weak, 2, 0.05);
    near(G.reduce((s, p) => s + p.ST, 0) / G.length, 100 * Math.exp(0.08), 3.5); }
  { const a = M.hedgeSim(0.25, 0.03, 0.1, 3, 3000, 11), b = M.hedgeSim(0.25, 0.03, 0.1, 7, 3000, 11);
    near(a.sd / b.sd, 4, 0.45); near(b.sd / M.dkSd(0.25, 0.03, 128), 1, 0.1); near(b.mean, 0, 0.08);
    const c = M.hedgeSim(0.25, 0.03, -0.15, 7, 3000, 11); near(c.sd / b.sd, 1, 0.12); }
};
