// Magnetic fusion. (1) The fusion rate matches published Bosch-Hale values; the ignition triple product has its minimum near
// 14 keV and 3e21 keV s / m^3; gain and needed confinement invert each other; powers balance. (2) Solov'ev's field solves the
// Grad-Shafranov equation, has no divergence, and its field lines stay on their surface; the winding number q from the surface
// integral equals the one measured along a traced line; Ampere's law gives the current; q falls as 1/I; a ratio surface closes.
// (3) The simulated deuteron keeps its energy and its toroidal momentum; with no current it climbs at the textbook drift speed
// and is lost; with current it stays; the mirror condition separates trapped from passing orbits. The coil is bending free and
// clears the vessel.
module.exports = (M, { ok, near }) => {
  const PI = Math.PI, TAU = 2 * PI;
  // ---- 1
  for (const [t, s] of [[1, 6.857e-27], [2, 2.977e-25], [5, 1.366e-23], [10, 1.136e-22], [20, 4.33e-22], [50, 8.649e-22]]) near(M.reactivity(t) / s, 1, 2e-3);
  { const [v, t] = M.best(1, true); near(t, 14.2, 0.3); near(v / 2.95e21, 1, 0.02); const [n, t2] = M.best(1); near(n / 1.56e20, 1, 0.01); near(t2, 26, 0.5); }
  for (const t of [6, 14, 30]) { for (const Q of [1, 5, 10]) near(M.gain(t, M.needed(t, Q)) / Q, 1, 1e-9); ok(M.gain(t, 1.01 * M.needed(t, Infinity)) === Infinity && M.gain(t, 0.99 * M.needed(t, Infinity)) > 100, 'ignition is where the gain blows up'); }
  { const t = 15, nt = 1e20, a = M.alpha(t), Q = M.gain(t, nt), aux = (a * M.EF / M.EA) / Q; near((a + aux) / (M.leak(t, nt) + M.brem(t)), 1, 1e-12); ok(!(M.needed(3, Infinity) > 0), 'too cold to ignite at any confinement: radiation wins'); }
  // ---- 2
  for (const g of [M.BIG, M.MID]) { const h = 1e-3 * g.s, A = g.A(15e6 * g.s);
    for (const [R, Z] of [[7 * g.s, 1 * g.s], [5 * g.s, -2 * g.s], [6.2 * g.s, 0.5 * g.s]]) {
      const f = g.lam, dRR = ((f(R + h, Z) - f(R, Z)) / (R + h / 2) - (f(R, Z) - f(R - h, Z)) / (R - h / 2)) * R / (h * h), dZZ = (f(R, Z + h) - 2 * f(R, Z) + f(R, Z - h)) / (h * h); near((dRR + dZZ) / (2 * (1 + M.K ** 2) * R * R), 1, 1e-5);
      const b = (r, z) => g.B(r, z, A), div = ((R + h) * b(R + h, Z)[0] - (R - h) * b(R - h, Z)[0]) / (2 * h * R) + (b(R, Z + h)[2] - b(R, Z - h)[2]) / (2 * h); ok(Math.abs(div) < 1e-6, 'no divergence'); } }
  { const g = M.BIG, I = 15e6; near(g.at(1, 0)[0], 8.2, 1e-9); near(g.at(1, PI)[0], 4.2, 1e-9); near(g.q(0.5, 2 * I) / g.q(0.5, I), 0.5, 1e-9); near(g.q(0.002, I), g.F / (2 * g.Rm ** 3 * M.K * g.A(I)) , 1e-3 * 3);
    ok(g.q(1, I) > 2.6 && g.q(1, I) < 3 && g.q(0.2, I) < g.q(0.6, I), `edge q is ${g.q(1, I).toFixed(2)} at 15 MA`);
    // march the field line equation directly (RK4) and compare the poloidal winding and the surface
    const A = g.A(I), rho = 0.6, d = (R, Z) => { const b = g.B(R, Z, A); return [R * b[0] / b[1], R * b[2] / b[1]]; }; let R = g.at(rho, 0)[0], Z = 0, ph = 0, h = 0.002, th = 0, prev = 0, w = 0; for (let i = 0; i < 40000; i++) { const a = d(R, Z), b = d(R + h * a[0] / 2, Z + h * a[1] / 2), c = d(R + h * b[0] / 2, Z + h * b[1] / 2), e = d(R + h * c[0], Z + h * c[1]); R += h * (a[0] + 2 * b[0] + 2 * c[0] + e[0]) / 6; Z += h * (a[1] + 2 * b[1] + 2 * c[1] + e[1]) / 6; ph += h; th = Math.atan2(Z, R - g.Rm); let dd = th - prev; dd -= TAU * Math.round(dd / TAU); w += dd; prev = th; if (Math.abs(w) > 6 * TAU) break; }
    near(ph / TAU / 6, g.q(rho, I), 2e-3); near(g.rho(R, Z), rho, 1e-6);
    const c = M.closing(g, 0.7, I); near(g.q(c.rho, I), c.m / c.n, 1e-6); const l = g.line(c.rho, I, c.m), e = l[l.length - 1]; near(e[0], l[0][0], 5e-3); near(e[1], l[0][1], 0.03); for (const p of g.line(0.4, I, 9)) if (Math.abs(g.rho(p[0], p[1]) - 0.4) > 1e-3) ok(false, 'line left its surface'); }
  // ---- 3
  { const g = M.MID; const a = M.orbit(g, 0, 100, 60, 0.3, 200e-6); ok(a.lost, 'no current: the deuteron is lost'); const k = Math.floor(a.gc.length * 0.5), v = a.gc[k][2] / a.gc[k][3]; near(v / a.vd, 1, 0.03); near(a.E1, 100, 1e-6);
    const b = M.orbit(g, 3e6, 100, 40, 0.5), c = M.orbit(g, 3e6, 100, 75, 0.5); ok(!b.lost && !c.lost, 'with current it stays'); ok(b.flips === 0 && c.flips >= 2, 'passing and trapped'); near(b.E1, 100, 1e-6); ok(b.dP < 2e-3 && c.dP < 2e-3, `toroidal momentum is conserved (${b.dP.toExponential(1)}, ${c.dP.toExponential(1)})`);
    const la = M.lossAngle(g, 0.5); ok(M.orbit(g, 3e6, 20, la - 4, 0.5).flips === 0 && M.orbit(g, 3e6, 20, la + 4, 0.5, 200e-6).flips > 0, `the turning angle is ${la.toFixed(1)} degrees`); near(Math.sqrt(2 * 100 * M.KEV / M.MD), 3.095e6, 2e3); near(b.rg, M.MD * b.v * Math.sin(40 * PI / 180) / (M.EV * b.Bm), 1e-9); }
  { const c = M.dCoil(2.9, 10.6), g = M.BIG; let min = 9; for (let i = 0; i < 180; i++) { const t = i / 180 * TAU, [R, Z] = g.at(1, t), d = g.dlam(R, Z), n = Math.hypot(...d), p = [R + 0.8 * d[0] / n, Z + 0.8 * d[1] / n]; for (const q of c.loop) min = Math.min(min, Math.hypot(p[0] - q[0], p[1] - q[1])); } ok(min > 0.42, `the vessel clears the coils (${min.toFixed(2)} m from the coil center line)`); near(c.up[c.up.length - 1][1], 0, 1e-9); near(c.up[c.up.length - 1][0], 10.6, 0.01); }
};
