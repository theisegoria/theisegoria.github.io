// Existence and uniqueness: Picard iterates of y' = y are the Taylor polynomials of y0 e^t and those of y' = -2ty the
// Taylor polynomials of y0 e^{-t^2}; the limits match the exact solutions, and for y' = sin y + cos t an independent RK4
// solution; the steps obey the factorial bound d0 (LT)^k/k! and contract by 1/2 in the weighted norm with lambda = 2L.
// Every member of the family for y' = |y|^alpha solves the equation, stays inside the funnel, and leaves 0 after the
// Osgood time y^{1-alpha}/(1-alpha); for alpha > 1 the solution blows up at the predicted time. The blow-up solutions
// satisfy their equations, exit the band |y| <= B at the predicted time, and their gap obeys Gronwall's bound, with the
// exact identity Delta(t) = Delta0 / ((1 - a t)(1 - b t)) for y' = y^2.
module.exports = (M, { ok, near }) => {
  const fact = (k) => { let p = 1; for (let j = 2; j <= k; j++) p *= j; return p; };
  // 1. Picard iterates against closed forms
  for (const [y0, Tm] of [[1, 1.5], [-0.7, 3], [1.2, 0.5]]) {
    const P = M.picard(0, y0, Tm, 8);
    for (let k = 0; k <= 8; k++) {
      let err = 0;
      P.ts.forEach((t, i) => { let s = 0; for (let j = 0; j <= k; j++) s += t ** j / fact(j); err = Math.max(err, Math.abs(P.its[k][i] - y0 * s)); });
      ok(err < 1e-6 * Math.max(1, Math.abs(y0) * Math.exp(Tm)), `y'=y iterate ${k} is the Taylor polynomial (y0=${y0}, T=${Tm}), err ${err}`);
    }
  }
  { const y0 = 1.3, P = M.picard(1, y0, 2, 6); let err = 0;
    // Taylor polynomial of e^{-t^2} of degree 2k: sum_{j<=k} (-t^2)^j / j!
    P.ts.forEach((t, i) => { let s = 0; for (let j = 0; j <= 6; j++) s += (-t * t) ** j / fact(j); err = Math.max(err, Math.abs(P.its[6][i] - y0 * s)); });
    ok(err < 1e-5, `y'=-2ty iterate 6 is the Taylor polynomial of y0 e^{-t^2}, err ${err}`); }
  for (const [mode, y0, Tm] of [[0, 1, 2], [0, -1.5, 3], [1, 1.5, 3], [1, -0.4, 1]]) {
    const R = M.picardRun(mode, y0, Tm); let err = 0;
    R.ts.forEach((t, i) => { err = Math.max(err, Math.abs(R.lim[i] - M.PF[mode].exact(t, y0))); });
    ok(err < 1e-6 * Math.max(1, Math.abs(y0) * Math.exp(Tm)), `Picard limit equals the exact solution (mode ${mode}), err ${err}`);
  }
  { // nonlinear: independent RK4 with a fine step
    const f = (t, y) => Math.sin(y) + Math.cos(t);
    for (const [y0, Tm] of [[0.5, 3], [-1.5, 2.2]]) {
      const R = M.picardRun(2, y0, Tm), steps = 6000, h = Tm / steps; let y = y0, t = 0;
      for (let i = 0; i < steps; i++) { const k1 = f(t, y), k2 = f(t + h / 2, y + (h / 2) * k1), k3 = f(t + h / 2, y + (h / 2) * k2), k4 = f(t + h, y + h * k3); y += (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4); t += h; }
      near(R.lim[R.lim.length - 1], y, 1e-6);
    }
  }
  // factorial bound and the weighted-norm contraction
  for (const [mode, y0, Tm] of [[0, 1, 3], [1, 1.5, 3], [2, 0.5, 2.5], [2, -1, 0.5], [1, 0.8, 0.4]]) {
    const R = M.picardRun(mode, y0, Tm), LT = R.L * Tm;
    for (let k = 0; k < R.d.length; k++) ok(R.d[k] <= M.factBound(R.d[0], LT, k) * (1 + 1e-6) + 1e-13, `factorial bound, mode ${mode}, k=${k}`);
    for (let k = 1; k < R.dl.length; k++) if (R.dl[k - 1] > 1e-12) ok(R.dl[k] <= 0.5 * R.dl[k - 1] * (1 + 1e-6), `weighted-norm contraction 1/2, mode ${mode}, k=${k}`);
  }
  { const R = M.picardRun(0, 1, 0.5); for (let k = 1; k < 10; k++) ok(R.d[k] <= 0.5 * R.d[k - 1] * (1 + 1e-9), 'LT = 1/2 < 1: a sup-norm contraction'); }
  { const R = M.picardRun(1, 1.5, 3); ok(Math.max(...R.d) > 50 * R.d[0], 'with LT = 18 the steps first grow before they fall'); ok(R.e[12] < R.e[6], 'and they do fall'); }

  // 2. y' = |y|^alpha
  const dd = (fn, t, h = 1e-5) => (fn(t + h) - fn(t - h)) / (2 * h);
  for (const al of [0.25, 0.5, 0.75, 0.9]) {
    for (const [t0, y0, c] of [[0, 0, 1], [0, 0, -1.2], [0.5, 0.8, -2], [-1, -0.6, 2.2], [1, 1.2, 0]]) {
      const y = M.nuSol(al, t0, y0, c);
      near(y(t0), y0, 1e-12);
      const [lo, hi] = M.funnel(al, t0, y0);
      for (let t = -2.9; t <= 2.9; t += 0.137) {
        near(dd(y, t), M.nuF(al, y(t)), 2e-4);
        ok(lo(t) <= y(t) + 1e-12 && y(t) <= hi(t) + 1e-12, `member inside the funnel, alpha=${al}, t=${t.toFixed(2)}`);
      }
      near(dd(lo, 0.31), M.nuF(al, lo(0.31)), 2e-4); near(dd(hi, -0.43), M.nuF(al, hi(-0.43)), 2e-4);
    }
    // Osgood: the time to climb from 0 to y is int_0^y ds/s^alpha, and the solution leaving 0 at c arrives exactly then
    for (const yv of [0.3, 1, 1.4]) {
      const q = Math.ceil(3 / (1 - al)); let s = 0; const n = 200000; for (let i = 0; i < n; i++) { const x = (i + 0.5) / n, u = x ** q * yv, du = q * x ** (q - 1) * yv / n; s += du / u ** al; }
      near(s / M.escapeTime(al, yv), 1, 1e-4);
      near(M.upB(al, 0.4)(0.4 + M.escapeTime(al, yv)), yv, 1e-9);
    }
    // two different solutions through the same point: non-uniqueness
    { const p1 = M.nuSol(al, 0, 0, 0.5)(2.9), p2 = M.nuSol(al, 0, 0, 1)(2.9); ok(p1 > 0 && p2 > 0 && p1 > 1.2 * p2, 'distinct solutions through (0,0)'); }
  }
  near(M.nuSol(0.5, 0, 0, 1)(3), 1, 1e-12);                     // y = (t - c)^2 / 4 for y' = sqrt|y|
  for (const al of [1, 1.3, 1.5]) for (const y0 of [0.7, -0.9]) {
    const y = M.nuSol(al, 0.2, y0, 0);
    for (const t of [-0.5, 0.1, 0.4]) if (Number.isFinite(y(t))) near(dd(y, t), M.nuF(al, y(t)), 2e-4 * (1 + Math.abs(y(t)) ** al));
  }
  { const tb = M.blowTime(1.5, 0, 1); near(tb, 2, 1e-12); const y = M.lipSol(1.5, 0, 1); ok(y(tb - 1e-6) > 1e10 && Number.isNaN(y(tb + 1e-6)), 'alpha = 3/2 blows up at t = 2'); }

  // 3. blow-up and Gronwall
  for (let mode = 0; mode < 3; mode++) for (const y0 of [-1.5, -0.4, 0.6, 1.8]) {
    const [a, b] = M.BU[mode].life(y0);
    for (const t of [-2.5, -1, -0.3, 0, 0.4, 1.1, 2.7]) if (t > a && t < b) near(dd((s) => M.BU[mode].sol(s, y0), t, 1e-6) / M.BU[mode].f(M.buAt(mode, t, y0)), 1, 1e-5);
    if (Number.isFinite(b)) ok(Math.abs(M.BU[mode].sol(b - 1e-7, y0)) > 1e5, `mode ${mode} blows up at the right end`);
    if (Number.isFinite(a)) ok(Math.abs(M.BU[mode].sol(a + 1e-7, y0)) > 1e2, `mode ${mode} blows up at the left end`);
    for (const B of [0.8, 2, 3.5]) { const te = M.exitTime(mode, y0, B); if (te > 0 && Number.isFinite(te)) near(Math.abs(M.BU[mode].sol(te, y0)), B, 1e-9); }
  }
  near(M.BU[1].life(0.3)[1] - M.BU[1].life(0.3)[0], Math.PI, 1e-15);
  for (const [mode, ya, yb, B] of [[0, 0.5, 0.7, 2], [1, -0.5, 0.2, 3], [2, 1, 1.4, 1.5], [0, -1, 0.3, 1.2]]) {
    const G = M.gronwall(mode, ya, yb, B);
    for (let i = 0; i <= 50; i++) { const t = (G.tau * i) / 50; ok(M.sep(mode, ya, yb, t) <= G.bound(t) * (1 + 1e-12), `Gronwall bound, mode ${mode}, t=${t.toFixed(3)}`); }
  }
  for (const [a, b] of [[0.5, 0.7], [-1, 0.3]]) for (const t of [0.2, 0.9, 1.3]) if (1 - a * t > 0 && 1 - b * t > 0) near(M.sep(0, a, b, t), Math.abs(b - a) / ((1 - a * t) * (1 - b * t)), 1e-12);
};
