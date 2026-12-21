// Critical phenomena: Landau minima m0 = sqrt(-t), depth -t^2/4, chi = 1/t above and 1/(2|t|) below, m ~ h^(1/3) at t = 0;
// the first-order case appears at t = 1/4 and switches at t = 3/16 with m^2 = 3/4; Onsager's Tc and M(2.0) = 0.9113; a simulated
// 128 x 128 lattice at T = 2.0 matches M within 2%; finite-size scaling at Tc gives beta/nu near 1/8 and gamma/nu near 7/4 (not
// mean field); block spins flow to order below Tc and to disorder above; Migdal-Kadanoff fixed point K* = 0.3047, nu = 1.338,
// the worked-example iterates, and the one-dimensional recursion has no nontrivial fixed point.
module.exports = (M, { ok, near }) => {
  for (const t of [-0.04, -0.25, -0.81]) { const e = M.eq(t); near(e.m, Math.sqrt(-t), 1e-9); near(e.f, -t * t / 4, 1e-12); near(1 / e.curv, 1 / (2 * Math.abs(t)), 1e-9); }
  for (const t of [0.1, 0.5]) { const e = M.eq(t); near(e.m, 0, 1e-9); near(1 / e.curv, 1 / t, 1e-9); }
  for (const h of [0.01, 0.1, 0.2]) near(M.eq(0, h).m, Math.cbrt(h), 1e-6);
  ok(M.minima(0.26, 0, 1).length === 1 && M.minima(0.24, 0, 1).length === 3, 'ordered minima appear below t = 1/4');
  { const a = M.minima(3 / 16 + 1e-4, 0, 1), b = M.minima(3 / 16 - 1e-4, 0, 1); ok(Math.abs(M.eq(3 / 16 + 1e-4, 0, 1).m) < 1e-9 && Math.abs(M.eq(3 / 16 - 1e-4, 0, 1).m) > 0.8, 'first-order jump at 3/16'); near(b[2].m ** 2, 0.75, 2e-3); ok(a.length === 3, 'three minima near t1'); }
  ok(M.minima(-0.01, 0, 1).length === 2, 'm = 0 loses stability below t = 0');
  near(M.TC, 2.269185, 1e-6); near(M.onsager(2.0), 0.91132, 1e-5); near(M.onsager(M.TC + 1e-3), 0, 1e-15);
  { const lat = M.lattice(128, 2.0, 3, 30), q = M.measure(lat, 10); near(q.mabs / M.onsager(2.0), 1, 0.02);
    let s = 0; for (const v of lat.S) s += v; near(s, lat.sum, 0.5); }
  { let b = 0, g = 0; for (const seed of [1, 2, 3]) { const F = M.fss(seed); b += F.betaNu / 3; g += F.gammaNu / 3; } near(b, 0.125, 0.025); near(g, 1.75, 0.06); ok(b < 0.3 && g < 1.9, 'not mean field'); }
  { const lo = M.flow(2.0, 1), hi = M.flow(2.8, 1); ok(lo[3].G > lo[0].G && lo[3].G > 0.97, 'ordered flow'); ok(hi[2].G < hi[0].G && hi[2].G < 0.25, 'disordered flow'); ok(lo.map((q) => q.Ln).join() === '243,81,27,9', 'three blockings'); }
  { const F = M.mkFixed(); near(F.K, 0.304689, 1e-6); near(F.lam, 1.67857, 1e-5); near(F.nu, 1.33827, 1e-5); near(M.mk(F.K), F.K, 1e-12); }
  { let K = 0.33; const want = [0.3479, 0.3792, 0.4354]; for (const w of want) { K = M.mk(K); near(K, w, 1e-4); } K = 0.28; for (const w of [0.2640, 0.2385, 0.1997]) { K = M.mk(K); near(K, w, 1e-4); } }
  for (const K of [0.1, 0.5, 1, 3]) ok(M.mk1(K) < K, 'the 1D chain always flows to zero coupling');
};
