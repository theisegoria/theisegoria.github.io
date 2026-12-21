// Fields in matter: the slab capacitor reduces to C0 and er C0 in its limits, the line integral of E across the gap is V,
// D is continuous through the slab surface and the bound charge is sigma_f (1 - 1/er), and the force on the slab is
// -dU/dx at fixed charge and +dU/dx at fixed voltage (finite differences). At a plane boundary tan th2 / tan th1 = e2/e1
// with E_t and D_n continuous. For the dielectric cylinder the potential is continuous, D_r and E_t are continuous, the
// field inside is 2 e1/(e1+e2) E0, the potential is harmonic, E = -grad V, and the stream function of D is continuous.
// The Jiles-Atherton loop closes on itself, is symmetric (Br and Hc the same on both branches), never exceeds Ms, has a
// positive area, and the anhysteretic susceptibility at the origin is Ms/(3a - alpha Ms).
module.exports = (M, { ok, near }) => {
  const PI = Math.PI;
  // 1. capacitor
  for (const mode of [0, 1]) {
    const e = M.capSlab(0, 4, 0.6, mode); near(e.C / e.C0, 1, 1e-12);
    const full = M.capSlab(1, 4, 1, mode); near(full.C / full.C0, 4, 1e-12);
    near(M.capSlab(1, 7, 0.5, mode).C / e.C0, 1 / (0.5 + 0.5 / 7), 1e-12);   // series of air and slab
    for (const [ins, er, t] of [[0.3, 2.5, 0.4], [0.8, 10, 0.9], [1, 1.5, 0.2]]) {
      const c = M.capSlab(ins, er, t, mode);
      near(M.voltageAcross(c) / c.V, 1, 1e-12);
      near(c.sF1, M.EPS0 * c.Eg, 1e-18); near(c.sF1, M.EPS0 * er * c.Es, 1e-18);
      near(c.sB / c.sF1, 1 - 1 / er, 1e-12);
      near(c.Q, c.sF1 * ins * M.CAP.A + c.sF0 * (1 - ins) * M.CAP.A, 1e-20);
      const h = 1e-6, U = (s) => M.capSlab(s, er, t, mode).U, dUdx = (U(Math.min(1, ins + h)) - U(Math.min(1, ins + h) - 2 * h)) / (2 * h * M.CAP.Lx);
      near(c.F / ((mode ? -1 : 1) * dUdx), 1, 1e-5);
      ok(c.F > 0, 'the slab is always pulled in');
    }
  }
  // fixed charge: the voltage falls by the same factor the capacitance rises
  { const c = M.capSlab(0.5, 3, 1, 1); near(c.V * c.C, c.C0 * M.CAP.V0, 1e-20); }
  // 2. plane boundary
  for (const [e1, e2, th] of [[1, 4, 0.7], [5, 2, 1.2], [2, 2, 0.4]]) {
    const r = M.refract(e1, e2, th);
    near(Math.tan(r.th2) / Math.tan(th), e2 / e1, 1e-12);
    const E1 = M.flatE(e1, e2, th, 0, 1e-9), E2 = M.flatE(e1, e2, th, 0, -1e-9);
    near(E1[0], E2[0], 1e-15); near(e1 * E1[1], e2 * E2[1], 1e-15);
    near(M.flatF(e1, e2, th, 0.7, 1e-12).psiD, M.flatF(e1, e2, th, 0.7, -1e-12).psiD, 1e-9);
  }
  ok(Math.abs(M.refract(1, 3, 0).th2) < 1e-15, 'normal incidence is not bent');
  // 3. dielectric cylinder
  for (const [e1, e2, th] of [[1, 4, 0.3], [3, 1.5, 1.1], [1, 10, 0]]) {
    const k = (e2 - e1) / (e2 + e1);
    for (const b of [0.2, 1.3, 2.9, 4.4]) {
      const n = [Math.cos(b), Math.sin(b)], o = 1 + 1e-9, i = 1 - 1e-9;
      near(M.cylF(e1, e2, th, o * n[0], o * n[1]).V, M.cylF(e1, e2, th, i * n[0], i * n[1]).V, 1e-7);
      near(M.cylF(e1, e2, th, o * n[0], o * n[1]).psiD, M.cylF(e1, e2, th, i * n[0], i * n[1]).psiD, 1e-7);
      const Eo = M.cylE(e1, e2, th, o * n[0], o * n[1]), Ei = M.cylE(e1, e2, th, i * n[0], i * n[1]);
      near(e1 * (Eo[0] * n[0] + Eo[1] * n[1]), e2 * (Ei[0] * n[0] + Ei[1] * n[1]), 1e-7);
      near(Eo[0] * -n[1] + Eo[1] * n[0], Ei[0] * -n[1] + Ei[1] * n[0], 1e-7);
      near(M.cylSigma(e1, e2, th, b), (Eo[0] * n[0] + Eo[1] * n[1]) - (Ei[0] * n[0] + Ei[1] * n[1]), 1e-7);
    }
    const Ein = M.cylE(e1, e2, th, 0.2, -0.3); near(Math.hypot(...Ein), (2 * e1) / (e1 + e2), 1e-12);
    near(Math.hypot(...M.cylE(e1, e2, th, 300, 400)), 1, 1e-4);
    // E = -grad V and Laplace outside
    const h = 1e-5, V = (x, y) => M.cylF(e1, e2, th, x, y).V, [x, y] = [1.4, -0.9], E = M.cylE(e1, e2, th, x, y);
    near(E[0], -(V(x + h, y) - V(x - h, y)) / (2 * h), 1e-7); near(E[1], -(V(x, y + h) - V(x, y - h)) / (2 * h), 1e-7);
    const hh = 1e-3, lap = (V(x + hh, y) + V(x - hh, y) + V(x, y + hh) + V(x, y - hh) - 4 * V(x, y)) / (hh * hh);
    near(lap, 0, 1e-5);
    ok(Math.abs(k) <= 1, 'the cylinder factor is bounded');
  }
  // 4. hysteresis
  near(M.lang(1e-6) / 1e-6, 1 / 3, 1e-9); near(M.lang(50), 1 / Math.tanh(50) - 1 / 50, 1e-12); near(M.lang(2), 1 / Math.tanh(2) - 0.5, 1e-14);
  for (const p of M.MATS) {
    const h = 1e-3 * p.a; near(M.anhyst(p, h) / h / (p.Ms / (3 * p.a - p.al * p.Ms)), 1, 1e-4);
    const lp = M.jaLoop(p, 2 * p.Href);
    const a = lp.loop[0], b = lp.loop[lp.loop.length - 1]; near(a[0], b[0], 1e-9); near(b[1] / a[1], 1, 2e-3);
    near(lp.Mr / -lp.MrU, 1, 0.02); near(lp.Hc / lp.HcU, 1, 0.02);
    ok(lp.Br > 0 && lp.Hc > 0 && lp.area > 0, 'loop has remanence, coercivity and area');
    ok(lp.loop.every(([, m]) => Math.abs(m) < p.Ms), 'M stays below Ms');
    const small = M.jaLoop(p, 0.5 * lp.Hc); ok(small.area < 0.1 * lp.area, 'a minor loop is thinner');
  }
  { const [mild, , hard] = M.MATS.map((p) => M.jaLoop(p, 2 * p.Href)); ok(hard.Hc > 10 * mild.Hc, 'magnet steel is far harder than mild steel'); }
  near(M.currentFor(1000), (1000 * 2 * PI * 0.05) / 200, 1e-12);
};
