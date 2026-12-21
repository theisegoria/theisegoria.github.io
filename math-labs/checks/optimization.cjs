// Checks for the optimization models (topics/optimization.js): gradient-descent multipliers, KKT points on the polygon,
// Newton's method on Boyd's exponential test function, and the heavy-ball rate.
module.exports = (M, { ok, near }) => {
  // gradient descent on (x^2 + k y^2)/2 multiplies each coordinate by 1 - eta and 1 - eta k
  { const m = M.descentModel(4, 0.4, [2, 1]); near(m.rho, 0.6, 1e-12); near(m.pts[3][0], 2 * 0.6 ** 3, 1e-12); near(m.pts[3][1], (1 - 1.6) ** 3, 1e-12); }
  // KKT, convex case: an interior center is its own minimizer with all multipliers zero
  { const P = M.kktPoints(0.8, 0.6, 1); ok(P.length === 1, 'one KKT point'); near(P[0].x, 0.8, 1e-12); near(P[0].y, 0.6, 1e-12); ok(P[0].mu.every((u) => u === 0), 'no active multipliers'); }
  // convex case outside the polygon: KKT holds (stationarity, feasibility, dual feasibility, complementary slackness), and it beats a grid search
  for (const [a, b, s] of [[3, 2, 0], [3, 2, 1], [-0.5, 3, 1], [2.6, -0.6, 0]]) {
    const gam = M.KGAM[s], P = M.kktPoints(a, b, gam), p = P[0], F = M.kktF(a, b, gam);
    ok(P.length === 1, 'convex: unique KKT point');
    const gx = 2 * (p.x - a) + p.mu.reduce((t, u, i) => t + u * M.KA[i][0], 0), gy = 2 * gam * (p.y - b) + p.mu.reduce((t, u, i) => t + u * M.KA[i][1], 0);
    near(gx, 0, 1e-9); near(gy, 0, 1e-9);
    ok(M.KA.every((r, i) => p.mu[i] >= -1e-12 && Math.abs(p.mu[i] * (M.KC[i] - r[0] * p.x - r[1] * p.y)) < 1e-9), 'complementary slackness');
    let best = Infinity; for (let i = 0; i <= 300; i++) for (let j = 0; j <= 300; j++) { const x = 2.25 * i / 300, y = 2 * j / 300; if (x + 2 * y <= 4 && 2 * x + y <= 4.5) best = Math.min(best, F(x, y)); }
    ok(p.f <= best + 1e-12 && p.f > best - 1e-2, 'KKT point is the global minimum');
  }
  // the vertex (5/3, 7/6) when the center is at (3, 2) with gamma 1: multipliers 2/9 and 11/9
  { const p = M.kktPoints(3, 2, 1)[0]; near(p.x, 5 / 3, 1e-12); near(p.y, 7 / 6, 1e-12); near(p.mu[2], 2 / 9, 1e-12); near(p.mu[3], 11 / 9, 1e-12); }
  // nonconvex case: several KKT points, the best of them is the grid minimum
  { const P = M.kktPoints(1, 0.8, -1), F = M.kktF(1, 0.8, -1); ok(P.length >= 2, 'several KKT points');
    let best = Infinity; for (let i = 0; i <= 400; i++) for (let j = 0; j <= 400; j++) { const x = 2.25 * i / 400, y = 2 * j / 400; if (x + 2 * y <= 4 && 2 * x + y <= 4.5) best = Math.min(best, F(x, y)); }
    near(P[0].f, best, 2e-3); ok(P[0].f <= best + 1e-12, 'enumeration finds the global minimum'); }
  // Newton: the minimizer is (-ln 2 / 2, 0) with p* = 2 sqrt 2 e^{-0.1}; gradient vanishes there
  { const g = M.ngrad(...M.XSTAR); near(g[0], 0, 1e-12); near(g[1], 0, 1e-12); near(M.nf(...M.XSTAR), M.PSTAR, 1e-12); }
  // the Hessian matches finite differences of the gradient
  { const x = -0.7, y = 0.2, h = 1e-6, H = M.nhess(x, y), gp = M.ngrad(x + h, y), gm = M.ngrad(x - h, y); near((gp[0] - gm[0]) / (2 * h), H[0][0], 1e-5); near((gp[1] - gm[1]) / (2 * h), H[1][0], 1e-5); }
  // quadratic convergence: pure Newton from (-1.4, 0.4) reaches 1e-12 within 6 steps, and the error ratio e_{k+1}/e_k^2 stays bounded
  { const R = M.newtonRun(-1.4, 0.4, 3), i = R.err.findIndex((e) => e < 1e-12); ok(i > 0 && i <= 6, 'Newton fast');
    const q = R.err.slice(1, 5).map((e, k) => e / R.err[k] ** 2); ok(q.every((r) => r < 5), 'quadratic error ratio bounded');
    const G = M.newtonRun(-1.4, 0.4, 0), j = G.err.findIndex((e) => e < 1e-12); ok(j > 3 * i, 'gradient descent much slower'); const Fz = M.newtonRun(-1.4, 0.4, 2), jz = Fz.err.findIndex((e) => e < 1e-12); ok(jz > 3 * i, 'frozen Hessian converges only linearly'); ok(M.newtonRun(-1.4, 0.4, 1).err.every((e, k) => Math.abs(e - R.err[k]) < 1e-15), 'damped Newton takes full steps here');
    ok(G.err.every((e, k) => k === 0 || e <= G.err[k - 1] + 1e-15), 'backtracking descent is monotone'); }
  // the Newton decrement predicts the gap near the optimum: lambda^2/2 ~ f - p*
  { const p = [M.XSTAR[0] + 0.01, 0.005], S = M.newtonStep(...p); near(S.lam2 / 2 / (M.nf(...p) - M.PSTAR), 1, 0.02); }
  // heavy ball: at the tuned (alpha, beta) the rate is (sqrt k - 1)/(sqrt k + 1); a simulation decays at that rate
  for (const k of [9, 30, 100]) {
    const a = M.hbAlpha(k), b = M.hbBeta(k), r = (Math.sqrt(k) - 1) / (Math.sqrt(k) + 1);
    near(M.hbRate(k, a, b), r, 1e-6);
    const run = M.hbRun(k, a, b, [1, 1], 400), est = Math.pow(run.vals[400] / run.vals[200], 1 / 400);
    ok(Math.abs(est - r) < 0.02, 'simulated heavy-ball rate');
  }
  // with beta = 0 the heavy ball is gradient descent, rate (k-1)/(k+1) at alpha = 2/(1+k)
  near(M.hbRate(30, 2 / 31, 0), 29 / 31, 1e-12);
};
