// Astrophysical fluids: Jeans scalings (M_J ~ T^1.5 n^-0.5) and the marginal mode; the thin disk's temperature peak at
// 49/36 r_in, its total power equal to G M Mdot / 2 r_in, the spectrum integrating to the same power and the
// nu^(1/3) law of L_nu between the edges; the Sedov-Taylor constant xi0 against the published 1.1517 (gamma 5/3)
// and 1.033 (gamma 7/5), the jump conditions, the central pressure and the t^(2/5) law.
module.exports = (M, { ok, near }) => {
  // Jeans
  const a = M.jeans(1000, 10), b = M.jeans(1000, 40), c = M.jeans(4000, 10);
  near(b.MJ / a.MJ, 8, 1e-9); near(c.MJ / a.MJ, 0.5, 1e-9); near(a.lam / M.PC, 0.6700, 2e-3);
  near(M.jeansW2(1), 0, 1e-15); ok(M.jeansMode(0.8, 3) > 1 && Math.abs(M.jeansMode(1.5, 3)) <= 1, 'long waves grow, short waves oscillate');
  near(a.MJ, (Math.pow(Math.PI, 2.5) / 6) * Math.pow(a.cs, 3) / (Math.pow(M.G, 1.5) * Math.sqrt(a.rho)), a.MJ * 1e-12);
  { const Mc = 3 * a.MJ, lam = M.cloudLambda(Mc, a.rho); near(Math.pow(lam / a.lam, 3), 3, 1e-9); }
  // accretion disk
  for (const o of [0, 1, 2]) {
    const d = M.disk(o, -1), x = [1.3, 49 / 36, 1.42].map((k) => d.Tr(k * d.rin));
    ok(x[1] > x[0] && x[1] > x[2], 'temperature peaks at 49/36 r_in');
    near(M.diskPower(d, d.rin, 1e7 * d.rin, 8000) / d.L, 1, 2e-3);
    near(d.L / d.LE, 0.1, 1e-12);
  }
  { const d = M.disk(1, -1); near(d.LE / (10 * M.MSUN), 1.2572e31 / M.MSUN, 1e-3 * 1.2572e31 / M.MSUN);
    let s = 0; const lo = Math.log(1e12), hi = Math.log(1e21), n = 500, h = (hi - lo) / n;
    for (let i = 0; i < n; i++) { const nu = Math.exp(lo + (i + 0.5) * h); s += M.diskLnu(d, nu, d.rin, 1e4 * d.rin) * nu * h; }
    near(s / M.diskPower(d, d.rin, 1e4 * d.rin), 1, 2e-3);
    // between the outer and inner edges L_nu ~ nu^(1/3)
    const d2 = M.disk(2, -1), R2 = 1e7 * d2.rin, Tout = d2.Tr(R2), nu1 = (M.KB * Math.sqrt(Tout * d2.Tmax)) / M.HP, nu2 = 2 * nu1;
    const slope = Math.log(M.diskLnu(d2, nu2, d2.rin, R2, 1500) / M.diskLnu(d2, nu1, d2.rin, R2, 1500)) / Math.log(2);
    near(slope, 1 / 3, 0.01);
    // T_max scales as M^(-1/4) at fixed Eddington fraction (both black holes have r_in = 6GM/c^2)
    near(M.disk(1, -1).Tmax / M.disk(2, -1).Tmax, Math.pow(1e7, 0.25), 1e-6);
  }
  // Sedov-Taylor
  const s5 = M.sedov(5 / 3), s7 = M.sedov(1.4);
  near(s5.xi0, 1.1517, 2e-4); near(s7.xi0, 1.033, 1e-3);
  near(s5.F(1), 0.75, 1e-12); near(s5.Gf(1), 4, 1e-12); near(s7.Gf(1), 6, 1e-12);
  near(s5.Hf(0.01) / s5.Hf(1), 0.306, 0.01); ok(s5.Gf(0.3) < 0.05, 'the interior is nearly empty');
  // near the centre the gas moves homologously: u = (2/5)(r/t)/gamma, i.e. f/xi -> 1/gamma
  near(s5.F(0.02) / 0.02, 3 / 5, 5e-3);
  const b1 = M.blast(1e44, 1, 5 / 3, 1000 * M.YR), b2 = M.blast(1e44, 1, 5 / 3, 32000 * M.YR);
  near(b2.R / b1.R, 4, 1e-9); near(b1.vs, (0.4 * b1.R) / (1000 * M.YR), 1e-6); near(b1.R / M.PC, 4.985, 5e-3);
};
