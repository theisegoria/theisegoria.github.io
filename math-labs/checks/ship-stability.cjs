// Ship stability: a box barge reproduces KB = T/2, BM = B^2/12T and the wall-sided GZ exactly; the ship's GZ slope at
// zero heel equals GM = KM - KG; GZ is odd; KN is independent of KG; volume is conserved at every heel; the free-surface
// loss of GM equals rho i / V at small angles; a load gives the small-angle heel tan(phi) = w y / (Delta GM);
// the roll period of the simulation matches 2 pi k / sqrt(g GM); the linear RAO peaks near 1/(2 zeta); the worked numbers.
module.exports = (M, { ok, near }) => {
  const DEG = Math.PI / 180;
  // box barge 60 x 10 x 6 m at draft 3 m with KG 3.5 m
  { const B = M.makeBox(60, 10, 6), g = M.gzCurve(B, 3, 3.5);
    near(g.V, 1800, 1e-6); near(g.KB, 1.5, 1e-9); near(g.BM, 100 / 36, 1e-9); near(g.GM, 1.5 + 100 / 36 - 3.5, 1e-9);
    for (const a of [5, 15, 25]) near(g.gz(a * DEG), g.wall(a * DEG), 2e-4);
    ok(g.gz(40 * DEG) < g.wall(40 * DEG), 'past deck-edge immersion the wall-sided formula overshoots');
    near(g.deckEdge, Math.atan(3 / 5) / DEG, 1e-9);
    // area to 30 degrees against the wall-sided integral (deck edge at 31 degrees)
    const GM = g.GM, BM = g.BM, wallArea = (b) => { let s = 0; const n = 600; for (let i = 0; i < n; i++) { const x = ((i + 0.5) * b) / n; s += Math.sin(x) * (GM + 0.5 * BM * Math.tan(x) ** 2) * (b / n); } return s; };
    near(g.A30, wallArea(30 * DEG), 2e-4); }
  // the ship
  const H = M.SHIPH, c = M.gzCurve(H, 5, 4.6);
  near(c.disp, 4451.2, 0.5); near(c.KB, 2.569, 2e-3); near(c.BM, 2.820, 2e-3); near(c.GM, c.KM - 4.6, 1e-12);
  near(c.gz(0.5 * DEG) / Math.sin(0.5 * DEG), c.GM, 3e-3);                       // initial slope is GM
  near(M.gzCurve(H, 5, 5.2).gz(20 * DEG), c.gz(20 * DEG) - 0.6 * Math.sin(20 * DEG), 1e-12);   // KN independent of KG
  for (const a of [10, 35, 70]) { const w = M.waterline(H, a * DEG, c.V); near(w.V / c.V, 1, 1e-6); near(c.kn.f(-a * DEG), -c.kn.f(a * DEG), 1e-12); }
  near(c.gzMax, 0.395, 3e-3); ok(c.iMax >= 27 && c.iMax <= 31, 'maximum GZ near 29 degrees'); near(c.vanish, 56.9, 0.3); ok(c.pass, 'design loading passes the IMO criteria');
  { const hi = M.gzCurve(H, 5, 5.2); ok(!hi.pass && hi.GM > 0.15 && hi.crit.filter((x) => !x.ok).length === 5, 'high G fails five criteria with positive GM'); }
  // B moves to the low side, and the upright B is on the centreline
  { const w0 = M.waterline(H, 0, c.V), w1 = M.waterline(H, 10 * DEG, c.V); near(w0.By, 0, 1e-9); ok(w1.By > 0.3 && w1.By < 0.7, 'B moves towards the immersed side'); near(w0.d, 5, 1e-6); }
  // free surface: the liquid's lateral shift equals the virtual rise rho i / V at small angles
  { const L0 = M.loadCase(0, 0, 1, true), a = 1 * DEG, loss = (L0.gzFrozen(a) - L0.gz(a)) / Math.sin(a);
    near(loss, L0.FS, 0.01 * L0.FS + 1e-3); near(L0.FS, 1728 / L0.V, 1e-9); near(L0.phi, 0, 1e-12); }
  // a deck load: equilibrium where GZ = 0, matching the small-angle heel for a small moment
  { const L1 = M.loadCase(60, 4, 2, false); near(L1.phi / DEG, 4.27, 0.02); near(L1.gz(L1.phi), 0, 1e-6); near(L1.disp, c.disp + 60, 1e-6);
    const Ls = M.loadCase(10, 1, 1, false); near(Math.tan(Ls.phi), (10 * 1) / (Ls.disp * Ls.GM), 0.03 * Math.tan(Ls.phi));
    const L2 = M.loadCase(60, 4, 2, true); near(L2.phi / DEG, 7.97, 0.03); ok(L2.phi > 1.8 * L1.phi, 'the slack tank nearly doubles the heel');
    near(M.loadCase(60, -4, 2, true).phi, -L2.phi, 1e-9); }
  // rolling: small free oscillations have the period 2 pi k / sqrt(g GM)
  { const k = M.SHIP.k, R = M.roll(c.gz, c.GM, k, 0, 1e9, 0, 120); near(R.Tn, (2 * Math.PI * k) / Math.sqrt(9.81 * c.GM), 1e-9);
    const f = () => (p) => c.GM * Math.sin(p);   // a pure GM sin(phi) restoring curve
    const R2 = M.roll(f(), c.GM, k, 0.05, R.Tn * 3, 1 * DEG, 400); near(R2.amp / DEG, 1 / Math.sqrt((1 - 1 / 9) ** 2 + (2 * 0.05 / 3) ** 2), 0.02);
    const R3 = M.roll(f(), c.GM, k, 0.05, R.Tn, 0.5 * DEG, 600); near(R3.amp / (0.5 * DEG), 1 / (2 * 0.05), 0.4); }
  near(M.rao(1, 0.1), 5, 1e-12); near(M.rao(0, 0.3), 1, 1e-12); ok(M.rao(1.5, 0.05) < 1, 'above resonance the ship rolls less than the wave slope');
  // worked example of the rolling experiment
  { const R = M.roll(c.gz, c.GM, M.SHIP.k, 0.035, 12, 2 * DEG, 240); near(R.Tn, 11.67, 0.01); near(R.amp / DEG, 15.3, 0.2); ok(R.amp < 2 * DEG * M.rao(R.Tn / 12, 0.035), 'nonlinear softening lowers the resonant roll'); }
};
