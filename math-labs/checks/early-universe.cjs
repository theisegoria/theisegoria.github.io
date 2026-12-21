// Early universe: g* = 10.75 before and 3.36 after e+e- annihilation; t = 1.32 s at 1 MeV after it; the neutron fraction
// starts in equilibrium and freezes near 0.15 (the Bernstein-Brown-Feinberg value); helium rises with N_nu by about 0.013
// per species and with tau_n; the deuterium Saha prefactor is 16.3. Recombination: Saha is half done near z = 1370, the
// three-level atom near z = 1270, the visibility peaks within 2 percent of Planck's z* = 1090 and leaves x_e ~ 3e-4.
// Geometry: r_s and 100 theta* agree with Planck 2018 (144.4 Mpc, 1.0411), l_1 ~ 220 for a flat universe and rises with
// open curvature. The Planck spectrum peaks at 160.2 GHz with 384 MJy/sr and integrates to sigma T^4.
module.exports = (M, { ok, near }) => {
  near(M.gHi(3), 10.75, 1e-12); near(M.gLo(3), 3.363, 0.001); near(M.timeLate(1, 3), 1.32, 0.005); near(M.SAHA_D, 16.3, 0.05);
  const B = M.bbn(879.4, 3, 6.1e-10);
  near(B.curve[0].X, 1 / (1 + Math.exp(0.1)), 1e-12);
  near(B.Xf, 0.15, 0.006);
  ok(B.curve.every((p) => p.X >= p.Xeq - 1e-12), 'the neutron fraction never falls below equilibrium');
  ok(B.Tf > 0.5 && B.Tf < 1, 'freeze-out between 0.5 and 1 MeV'); ok(B.Tn > 0.07 && B.Tn < 0.09, 'bottleneck near 0.08 MeV');
  { const d = (M.bbn(879.4, 4, 6.1e-10).Y - M.bbn(879.4, 2, 6.1e-10).Y) / 2; ok(d > 0.01 && d < 0.018, 'dY/dN_nu about 0.013'); }
  ok(M.bbn(900, 3, 6.1e-10).Y > M.bbn(860, 3, 6.1e-10).Y, 'a longer neutron lifetime makes more helium');
  near(B.Y, 0.235, 0.012);
  // recombination
  const R = M.recombination(0.0224);
  near(R.zHalfSaha, 1370, 20); ok(R.zHalf > 1200 && R.zHalf < 1320, 'three-level atom half recombined near z = 1270');
  near(R.zStar / 1090, 1, 0.02); ok(R.xRes > 1e-4 && R.xRes < 1e-3, 'residual ionization ~ 3e-4');
  ok(R.tau.every((t, i) => i === 0 || t >= R.tau[i - 1]), 'optical depth grows with z');
  near(M.sahaX(1800, 0.0224), 1, 0.01); ok(M.sahaX(1000, 0.0224) < 1e-3, 'Saha predicts full recombination by z = 1000');
  ok(M.recombination(0.03).zHalfSaha > R.zHalfSaha, 'more baryons per photon recombine earlier');
  // geometry
  const G = M.geometry(0, 0.0224);
  near(G.rs, 144.4, 1); near(100 * G.th, 1.0411, 0.003); near(G.DM / 1000, 13.87, 0.1); near(G.l1, 220, 3);
  ok(M.geometry(0.05, 0.0224).l1 > G.l1 && M.geometry(-0.05, 0.0224).l1 < G.l1, 'open curvature moves the peak to higher l');
  ok(M.soundHorizon(0.03) < M.soundHorizon(0.0224), 'baryon loading slows sound');
  near(M.wienGHz(), 160.23, 0.02); near(M.planck(160.23), 383.9, 0.5);
  { let s = 0; for (let nu = 0.05; nu < 3000; nu += 0.1) s += M.planck(nu) * 0.1; near((Math.PI * s * 1e-20 * 1e9) / (5.670374e-8 * 2.7255 ** 4), 1, 1e-3); }
};
