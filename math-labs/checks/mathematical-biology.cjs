// Mathematical biology: Lotka-Volterra conserves H and small cycles have period 2 pi/sqrt(alpha gamma); with logistic prey the
// Lyapunov function decreases at exactly (alpha/K)(x - x*)^2 and the orbit settles at the equilibrium; the cycle average of the
// predators is alpha; SIR conserves S + I - ln S/R0, its simulated final size and peak match the final-size equation and the
// peak formula, and below the herd-immunity threshold there is no epidemic; the Turing threshold d_c solves d f_u + g_v =
// 2 sqrt(d det J), the band edges are zeros of the growth rate, and a simulated pattern has the spacing of the fastest mode.
module.exports = (M, { ok, near }) => {
  // Lotka-Volterra: H constant along an RK4 orbit; small-amplitude period; cycle averages equal the equilibrium
  const o = { model: 0, alpha: 1, gamma: 0.8, K: 5 };
  const orb = M.ppOrbit(o, 2, 1.6, 40, 0.01), H0 = M.ppH(o, 2, 1.6);
  for (const q of orb.filter((_, i) => i % 500 === 0)) near(M.ppH(o, q[1], q[2]), H0, 1e-7);
  near(M.ppPeriod(M.ppOrbit(o, 0.805, 1, 60, 0.01)), (2 * Math.PI) / Math.sqrt(0.8), 0.01);
  ok(M.ppPeriod(orb) > (2 * Math.PI) / Math.sqrt(0.8) + 0.3, 'large cycles are slower');
  {
    const big = M.ppOrbit({ ...o, gamma: 1.3, alpha: 0.7 }, 3, 2, 200, 0.005), pk = [];
    for (let i = 1; i < big.length - 1; i++) if (big[i][1] > big[i - 1][1] && big[i][1] >= big[i + 1][1]) pk.push(i);
    let sx = 0, sy = 0, n = 0; for (let i = pk[0]; i < pk[pk.length - 1]; i++) { sx += big[i][1]; sy += big[i][2]; n++; }
    near(sx / n, 1.3, 2e-3); near(sy / n, 0.7, 2e-3);
  }
  // logistic prey: dV/dt = -(alpha/K)(x - x*)^2 at random states, V decreasing along the orbit, convergence to equilibrium
  const o2 = { ...o, model: 1 }, [xs, ys] = M.ppEq(o2);
  near(ys, 0.84, 1e-12);
  for (const [x, y] of [[0.5, 2], [2.2, 0.3], [1.3, 1.7]]) {
    const f = M.ppRHS(o2)([x, y]), dV = (1 - xs / x) * f[0] + (1 - ys / y) * f[1];
    near(dV, -(o2.alpha / o2.K) * (x - xs) ** 2, 1e-12);
  }
  const orb2 = M.ppOrbit(o2, 2, 1.6, 120, 0.01);
  let mono = true; for (let i = 10; i < orb2.length; i += 10) if (M.ppLevel(o2, orb2[i][1], orb2[i][2]) > M.ppLevel(o2, orb2[i - 10][1], orb2[i - 10][2]) + 1e-12) mono = false;
  ok(mono, 'Lyapunov function decreases'); near(orb2.at(-1)[1], xs, 1e-3); near(orb2.at(-1)[2], ys, 1e-3);
  const lin = M.ppLinear(o2); near(lin.re, -0.08, 1e-12); near(lin.im, Math.sqrt(0.672 - 0.0064), 1e-12);
  // SIR: invariant, final size, peak, threshold
  const R0 = 2.5, s = M.sir(R0, 7, 0, 1e-6, 400, 0.02), inv = (q) => q[1] + q[2] - Math.log(q[1]) / R0;
  for (const q of s.filter((_, i) => i % 2000 === 0)) near(inv(q), inv(s[0]), 1e-8);
  near(s.at(-1)[3], M.finalSize(R0, 0), 2e-5);
  let ip = 0, sAt = 0; for (const q of s) if (q[2] > ip) { ip = q[2]; sAt = q[1]; }
  near(ip, M.sirPeak(R0, 1 - 1e-6, 1e-6), 1e-5); near(sAt, 1 / R0, 2e-3);
  const z = M.finalSize(R0, 0.4); near(z, 0.6 * (1 - Math.exp(-R0 * z)), 1e-13); near(M.finalSize(R0, 0), 0.892644753609209, 1e-9);
  const below = M.sir(R0, 7, 0.65, 1e-4, 300, 0.05); ok(below.every((q, i) => i === 0 || q[2] <= below[i - 1][2] + 1e-15), 'no epidemic above the herd threshold');
  ok(M.finalSize(0.9, 0) === 0 && M.finalSize(3, 1 - 1 / 3) === 0, 'threshold');
  // Turing: threshold, band edges, fastest mode, simulated spacing
  const dc = M.dCrit(), J = M.JAC, det = J.fu * J.gv - J.fv * J.gu;
  near(dc * J.fu + J.gv, 2 * Math.sqrt(dc * det), 1e-12); near(dc, 8.5676, 1e-4);
  ok(M.band(dc - 0.01, 3000) === null && M.band(dc + 0.01, 3000) !== null, 'band opens at d_c');
  const b = M.band(20, 3000); near(M.growth(b[0], 20, 3000), 0, 1e-6); near(M.growth(b[1], 20, 3000), 0, 1e-6);
  ok(M.growth((b[0] + b[1]) / 2, 20, 3000) > 0 && M.growth(b[0] * 0.9, 20, 3000) < 0 && M.growth(b[1] * 1.1, 20, 3000) < 0, 'band is the unstable set');
  const km = M.kMax(20, 3000); ok(km.k > b[0] && km.k < b[1], 'fastest mode inside the band');
  near(M.kMax(20, 12000).k / km.k, 2, 1e-4);
  const sim = M.turing(20, 3000, 1, 64, { tau: 50, dtg: 0.2, sub: 4 });
  ok(sim.hi - sim.lo > 1, 'pattern forms'); near(sim.spec.peak / (km.k / (2 * Math.PI)), 1, 0.12);
  const flat = M.turing(6, 3000, 1, 64, { tau: 50, dtg: 0.2, sub: 4 }); ok(flat.hi - flat.lo < 0.01, 'no pattern below threshold');
};
