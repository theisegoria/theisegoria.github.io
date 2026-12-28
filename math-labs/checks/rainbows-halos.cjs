// Rainbows and halos. (1) The turning ray found in closed form is a true extremum of the traced angle, and the bows stand at the angles
// that follow from Stull's refractive indices (42.3 and 40.4 degrees, 50.5 and 53.9); the ray path obeys Snell's law and the law of
// reflection; light is conserved in the brightness profile; nothing is seen between the bows. (2) The visible share of the circle agrees
// with a count of directions. (3) The least bend of the ice prism matches a scan, halos at 21.7 and 45.3 degrees; rays traced through whole
// hexagonal prisms never come out between 1 and 21.5 degrees by two refractions, and flat plates put their light at the height of the Sun.
module.exports = (M, { ok, near }) => {
  const PI = Math.PI, d = (x) => (x * 180) / PI, r = (x) => (x * PI) / 180, dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0), nr = M.nWater(0.7), nv = M.nWater(0.4);
  near(nr, 1.3315, 1e-12); near(M.nWater(0.55), 1.3357, 1e-12); near(M.nIce(0.65), 1.3078, 1e-12);
  // 1
  near(d(M.bow(nr, 1)), 42.297, 5e-4); near(d(M.bow(nv, 1)), 40.421, 5e-4); near(d(M.bow(nr, 2)), 50.497, 5e-4); near(d(M.bow(nv, 2)), 53.885, 5e-4); near(d(M.bowI(nr, 1)), 59.498, 5e-4); near(Math.sin(M.bowI(nr, 1)), 0.8616, 5e-5);
  for (const k of [1, 2]) for (const n of [nr, nv]) {
    const B = Math.sin(M.bowI(n, k)), t = M.bow(n, k); let ext = k === 1 ? 0 : 9; for (let i = 0; i < 20000; i++) { const a = M.bowAngle(i / 20000, n, k); ext = k === 1 ? Math.max(ext, a) : Math.min(ext, a); }
    near(ext, t, 1e-7); near((M.deflect(B + 1e-5, n, k) - M.deflect(B - 1e-5, n, k)) / 2e-5, 0, 1e-6);
    for (const b of [0.3, 0.86]) { const P = M.path(b, n, k, 3, 3), dir = P.slice(1).map((q, i) => { const v = [q[0] - P[i][0], q[1] - P[i][1]], l = Math.hypot(...v); return [v[0] / l, v[1] / l]; }), sn = (u, p) => Math.abs(u[0] * p[1] - u[1] * p[0]);
      for (let j = 1; j < P.length - 1; j++) near(Math.hypot(...P[j]), 1, 1e-12); near(sn(dir[0], P[1]), n * sn(dir[1], P[1]), 1e-12); near(n * sn(dir[k + 1], P[k + 2]), sn(dir[k + 2], P[k + 2]), 1e-12); near(dot(dir[1], P[2]), -dot(dir[2], P[2]), 1e-12);
      near(Math.acos(-dir[k + 2][0]), M.bowAngle(b, n, k), 1e-10); }
  }
  near(M.fres(1e-9, 1.3315), (0.3315 / 2.3315) ** 2, 1e-12); near(M.fres(Math.atan(1.3315), 1.3315), 0.5 * Math.sin(2 * Math.atan(1.3315) - PI / 2) ** 2, 1e-9);
  { const h = M.profile(nr, 1, 20000, 0); let s = 0, w = 0; for (let q = 0; q < h.length; q++) s += h[q] * 2 * (Math.cos(r(q * M.BIN)) - Math.cos(r((q + 1) * M.BIN))); for (let i = 0; i < 20000; i++) w += M.through(Math.sqrt((i + 0.5) / 20000), nr, 1) / 20000; near(s, w, 1e-9); }
  { const mid = Math.max(...M.skyAt(46)), out = Math.max(...M.skyAt(65)), ins = Math.max(...M.skyAt(38)); ok(mid < 1e-6 && ins > 50 * mid && out > mid, 'dark band between the bows'); const red = M.skyAt(42.2), blue = M.skyAt(40.5); ok(red[0] > 5 * Math.abs(red[2]) && blue[2] > blue[0], 'red outside, violet inside'); }
  // 2
  for (const [h, dip] of [[20, 0], [35, 0], [20, 25], [55, 25]]) { const t = r(42.3), H = r(h); let c = 0; const N = 20000; for (let i = 0; i < N; i++) { const w = (2 * PI * (i + 0.5)) / N, s = Math.cos(H) * Math.sin(t) * Math.cos(w) - Math.sin(H) * Math.cos(t); if (Math.asin(s) > -r(dip)) c++; } near(M.share(t, H, r(dip)), c / N, 2e-4); }
  near(M.share(r(42.3), 0), 0.5, 1e-12); near(M.share(r(42.3), r(20)), 0.369, 5e-4); near(M.share(r(42.3), r(50)), 0, 1e-12); near(M.share(r(42.3), r(20), PI / 2), 1, 1e-12);
  // 3
  const ni = M.nIce(0.65); for (const [A, v] of [[60, 21.673], [90, 45.263]]) { let m = 9, at = 0; for (let i = 0; i < 9000; i++) { const x = M.devIce(r(i / 100), ni, r(A)); if (x < m) { m = x; at = i / 100; } } near(d(M.devMin(ni, r(A))), v, 1e-3); near(m, M.devMin(ni, r(A)), 1e-7); near(at, d(M.iMin(ni, r(A))), 0.02); ok(Number.isNaN(M.devIce(M.iTIR(ni, r(A)) - 1e-6, ni, r(A))) && Number.isFinite(M.devIce(M.iTIR(ni, r(A)) + 1e-6, ni, r(A))), 'edge of total reflection'); }
  ok(Number.isNaN(M.devMin(ni, r(120))), 'no light through neighboring sides'); near(M.sundog(ni, 0), M.devMin(ni, r(60)), 1e-12); near(d(M.sundog(ni, r(30))), 24.60, 5e-3);
  { const u = M.refract([Math.sin(0.7), 0, -Math.cos(0.7)], [0, 0, 1], 1 / ni); near(Math.hypot(...u), 1, 1e-12); near(u[0], Math.sin(0.7) / ni, 1e-12); }
  { const g = M.rng(5); let low = 0, ring = 0, wide = 0, dogs = 0, level = 0; for (let i = 0; i < 24000; i++) { const o = M.crystalRay([-1, 0, 0], M.crystalFrame(2, g), 1, ni, g); if (!o) continue; near(Math.hypot(...o.out), 1, 1e-9); if (o.hits !== 1) continue; const t = d(Math.acos(Math.max(-1, Math.min(1, -o.out[0])))); if (t > 1 && t < 21.6) low++; if (t >= 21.6 && t < 24) ring++; if (t >= 30 && t < 32.4) wide++; }
    ok(low === 0, 'no light bent by less than the least bend'); ok(ring > 2.5 * wide, 'the ring is the brightest place');
    const h = r(20), s = [-Math.cos(h), 0, -Math.sin(h)]; for (let i = 0; i < 12000; i++) { const o = M.crystalRay(s, M.crystalFrame(1e-6, g), 0.4, ni, g); if (!o) continue; const t = d(Math.acos(Math.max(-1, Math.min(1, dot(o.out, s))))); if (t > 5 && t < 30) { dogs++; if (Math.abs(d(Math.asin(-o.out[2])) - 20) < 0.01) level++; } } ok(dogs > 300 && level === dogs, 'sun dogs stand level with the Sun'); }
};
