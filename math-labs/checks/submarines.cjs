// Submarines: Boyle's law and the unstable depth; which way a released boat goes on either side of it; energy conservation of
// the drag-free ride; hull and water compressibility, growth time of the drift against cosh, bowl oscillation; planes useless
// at rest and stabilizing under way, pump stabilizing; trim moments; von Mises against the free ring, the Windenburg-Trilling
// formula and the yield depth.
module.exports = (M, { ok, near }) => {
  near(M.HA, 10.08, 0.01); near(M.airVol(3000, 9 * M.HA), 300, 1e-9); near(M.airVol(3000, 19 * M.HA), 150, 1e-9); near(M.airVol(1000, 0), 300, 1e-12);
  { const z = M.critDepth(2000, 120); near(z, 162, 0.2); near(M.netUp(2000, 120, z), 0, 1e-6); ok(M.ride(z - 5, 2000, 120).end === 'surface' && M.ride(z + 5, 2000, 120, 900).end === 'deep', 'rises above the balance, sinks below it'); ok(M.critDepth(6000, 0) === Infinity && M.critDepth(6000, 400) === 0, 'no weight, never sinks; too much, never rises'); }
  near(M.airToEmpty(200), 6254, 1); near(M.netUp(2000, 120, 100) / 1000, 67.7, 0.1);
  // terminal speed: a steady 120 t of extra weight against drag
  { const p = M.ride(0, 0, 120, 400, 0.25, 1e4), n = p.length, v = (p[n - 1][0] === p[n - 2][0] ? 0 : (p[n - 1][1] - p[n - 41][1]) / (p[n - 1][0] - p[n - 41][0])); near(v, Math.sqrt((120000 * M.G) / (0.5 * M.RHO * M.BOAT.Cd * M.BOAT.L * 8)), 0.02); }
  near(M.waterline(0.5), 0, 1e-9); { const h = M.waterline(0.11); near((Math.acos(h) - h * Math.sqrt(1 - h * h)) / Math.PI, 0.11, 1e-9); }
  // compressibility: thin closed tube by superposing hoop and axial strain
  { const { E, nu } = M.STEEL, R = 4, t = 0.052, p = 1e6, sh = (p * R) / t, sa = sh / 2, eh = (sh - nu * sa) / E, ea = (sa - nu * sh) / E; near(M.kHull() * p, 2 * eh + ea, 1e-9); ok(M.kHull() > 1 / M.KW, 'the hull is squeezed more than the water'); near(-M.spring(0) / M.G, 6.9, 0.05); near(M.tauOf(M.spring(0)), 270, 1); }
  { const tau = M.tauOf(M.spring(0)); for (const t of [200, 500]) near(M.hover(0.05, 0, 0, 0)[t][1] / (0.05 * Math.cosh(t / tau)), 1, 0.02); ok(M.spring(0.02) > 0, 'a dense layer makes the spring positive'); const P = 2 * Math.PI * M.tauOf(M.spring(0.02)), h = M.hover(0.01, 0.02, 0, 0); near(h[Math.round(P / 2)][1], -0.01, 1e-3); }
  { const end = (a) => Math.abs(a[a.length - 1][1]); ok(M.hover(1, 0, 0, 1).length === M.hover(1, 0, 0, 0).length, 'planes do nothing at rest'); ok(end(M.hover(3, 0, 3, 1)) < 0.05 && end(M.hover(3, 0, 0, 2)) < 0.05 && end(M.hover(3, 0, 0, 0)) > 50, 'planes under way and the pump at rest hold the depth'); ok(M.hover(5, 0, 2, 1).every((q) => Math.abs(q[2]) <= 25 * Math.PI / 180 + 1e-9), 'plane angle is limited'); }
  // trim
  near(M.trim(1, 0.25) * 180 / Math.PI, 4.09, 0.01); near(Math.tan(M.trim(2, 0.25)), 88000 / (M.M0 * 0.25), 1e-12); near(M.trim(-3, 0.3), -M.trim(3, 0.3), 1e-12); near(Math.tan(M.trim(2, 0.5)) * 2, Math.tan(M.trim(2, 0.25)), 1e-12);
  // buckling
  near(M.mises(1e6, 2) / ((M.STEEL.E / (4 * (1 - 0.09))) * 1e-6), 1, 1e-4); near(M.buckle(1e6).n, 2, 1e-9);
  for (const L of [1, 1.5, 2, 4, 8]) near(M.buckle(L).p / M.wt(L), 1, 0.03);
  { let last = Infinity; for (let L = 0.5; L <= 16; L += 0.5) { const p = M.buckle(L).p; ok(p < last, 'wider spacing, weaker hull'); last = p; } } ok(M.buckle(1).n > M.buckle(8).n, 'closer frames, more lobes'); near(M.buckle(4).n, 8, 1e-9); near(M.buckle(4).z, 201, 1); near(M.buckle(16).z, 49, 1);
  near(M.zYield(), 547, 1); near(M.hoop(300) / 1e6, 301.7, 0.3); ok(M.buckle(1.5).z > M.zYield() && M.buckle(1.8).z < M.zYield(), 'the two failures cross near 1.6 m');
};
