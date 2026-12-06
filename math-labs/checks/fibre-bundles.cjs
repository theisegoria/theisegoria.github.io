// Fibre bundles: sections interpolate their four values and have the twisted periodicity s(phi + 2 pi) = eps s(phi); every
// section of the Mobius bundle has an odd number of transverse zeros, and on the cylinder a constant section has none; the band
// closes up with its fibre glued by (-1)^k and unrolls without stretching its core; the Hopf map sends every point of a fibre
// to its base point, the projected fibres lie on the torus R = 1/cos(theta/2), r = tan(theta/2), and any two are linked once
// (Gauss integral); the horizontal lift round a cap returns shifted by half the solid angle, in either gauge, round a
// geodesic octant by pi/4 (half its area, Girard), and the eight octants together give 2 pi, Chern number 1; a tiny loop
// gives holonomy / area = 1/2, the curvature of the Hopf connection.
module.exports = (M, { ok, near }) => {
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  let seed = 11; const rnd = () => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return seed / 4294967296; };
  const angErr = (a, b) => Math.abs(M.wrapPi(a - b));
  // 1. sections of line bundles over the circle
  for (const eps of [1, -1]) {
    for (let t = 0; t < 30; t++) {
      const vals = [0, 1, 2, 3].map(() => Math.round((2 * rnd() - 1) * 20) / 20 || 0.05), co = M.sectionCoeffs(vals, eps);
      M.NODES.forEach((p, j) => near(M.sectionAt(co, eps, p), vals[j], 1e-12));
      for (const p of [0.3, 1.7, 4.1]) near(M.sectionAt(co, eps, p + TAU), eps * M.sectionAt(co, eps, p), 1e-12);
      const z = M.sectionZeros(co, eps);
      for (const p of z) near(M.sectionAt(co, eps, p), 0, 1e-9);
      if (eps < 0) ok(z.length % 2 === 1, `a section of the Mobius bundle has an odd number of zeros (got ${z.length})`);
      else ok(z.length % 2 === 0, `a section of the cylinder has an even number of zeros (got ${z.length})`);
    }
  }
  ok(M.sectionZeros(M.sectionCoeffs([0.6, 0.6, 0.6, 0.6], 1), 1).length === 0, 'a constant section of the cylinder never vanishes');
  { const co = M.sectionCoeffs([0.6, 0.6, 0.6, 0.6], -1); ok(M.sectionZeros(co, -1).length >= 1, 'equal values on the Mobius bundle still force a zero'); }
  // 2. the band: glued by (-1)^k when closed; the core keeps its length 2 pi R however far it is opened
  for (let k = 0; k < 4; k++) for (const t of [-0.8, 0.3, 1]) {
    const a = M.bandPoint(TAU, t, k, 0), b = M.bandPoint(0, (k % 2 ? -1 : 1) * t, k, 0);
    for (let i = 0; i < 3; i++) near(a[i], b[i], 1e-12);
  }
  for (const u of [0, 0.4, 0.999, 1]) {
    let len = 0, prev = M.bandPoint(0, 0, 1, u);
    for (let i = 1; i <= 4000; i++) { const q = M.bandPoint((i / 4000) * TAU, 0, 1, u); len += Math.hypot(q[0] - prev[0], q[1] - prev[1], q[2] - prev[2]); prev = q; }
    near(len, TAU * M.BAND.R, 1e-5);
    // the fibre direction stays a unit vector perpendicular to the core
    const F = M.bandFrame(2.2, 3, u); near(Math.hypot(...F.d), 1, 1e-12); near(M.dot3(F.d, F.tan), 0, 1e-12);
  }
  { const F = M.bandFrame(1.3, 1, 1); near(F.d[2], 1, 1e-12); }   // fully opened: every fibre stands upright
  // 3. the Hopf fibration
  for (let t = 0; t < 12; t++) {
    const th = PI * rnd(), ph = TAU * rnd(), s = M.sph(th, ph);
    for (const tt of [0, 1.1, 2.9, 5]) { const x = M.hopf4(th, ph, tt), q = M.hopfMap(x); near(Math.hypot(...x), 1, 1e-12); for (let i = 0; i < 3; i++) near(q[i], s[i], 1e-12); }
  }
  for (const d of [20, 60, 90, 120]) {
    const th = d * DEG, R = M.torusRadii(th), pts = M.fibre(th, 0.7, 90);
    for (const p of pts) near((Math.hypot(p[0], p[1]) - R.R) ** 2 + p[2] ** 2, R.r * R.r, 1e-9);
  }
  near(M.torusRadii(PI / 2).R, Math.SQRT2, 1e-12); near(M.torusRadii(PI / 2).r, 1, 1e-12);
  for (const [a, b] of [[[0, 0], [PI / 2, PI]], [[0.6, 0.3], [1.9, 2.5]], [[1.2, -1], [1.2, 1.4]], [[PI / 2, 0], [PI / 2, 0.4]]]) {
    near(Math.abs(M.linking(M.fibre(a[0], a[1], 400), M.fibre(b[0], b[1], 400))), 1, 2e-3);
  }
  // two disjoint round circles that are not linked give zero
  { const A = Array.from({ length: 300 }, (_, i) => [Math.cos((i / 300) * TAU), Math.sin((i / 300) * TAU), 0]), B = A.map((p) => [p[0] + 3, p[1], p[2]]); near(M.linking(A, B), 0, 1e-6); }
  // 4. holonomy of the Hopf connection
  for (let t = 0; t < 16; t++) {
    const cth = PI * rnd(), cph = TAU * rnd() - PI, rho = (5 + 170 * rnd()) * DEG, pts = M.capLoop(cth, cph, rho, 720), half = M.capSolidAngle(rho) / 2;
    const g = M.gaugeFor(cth, rho);
    ok(angErr(M.loopHolonomy(pts, 1, g), half) < 1e-4, `cap holonomy is half the solid angle (cth ${cth.toFixed(2)}, rho ${rho.toFixed(2)})`);
    ok(angErr(M.loopHolonomy(pts, 2, g), 2 * half) < 2e-4, 'degree 2 doubles it');
    // a loop through neither pole: both gauges agree
    if (Math.abs(cth - rho) > 0.2 && Math.abs(PI - cth - rho) > 0.2) ok(angErr(M.loopHolonomy(pts, 1, 1), M.loopHolonomy(pts, 1, -1)) < 1e-6, 'the holonomy does not depend on the gauge');
    // the same circle run backwards
    ok(angErr(M.loopHolonomy(pts.slice().reverse(), 1, g), -half) < 1e-4, 'reversing the loop reverses the holonomy');
  }
  near(M.loopHolonomy(M.capLoop(0, 0, PI / 2, 720), 1, 1), PI, 1e-9);   // the equator: half of 2 pi
  // geodesic octant (area pi/2 by Girard): holonomy pi/4; the eight octants tile the sphere, total 2 pi c1 with c1 = 1
  const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], neg = (v) => v.map((q) => -q);
  near(M.loopHolonomy(M.geodesicLoop([X, Y, Z], 400), 1, 1), PI / 4, 1e-6);
  let total = 0;
  for (const sx of [1, -1]) for (const sy of [1, -1]) for (const sz of [1, -1]) {
    let V = [sx > 0 ? X : neg(X), sy > 0 ? Y : neg(Y), sz > 0 ? Z : neg(Z)];
    if (sx * sy * sz < 0) V = [V[0], V[2], V[1]];   // keep every octant anticlockwise seen from outside
    const loop = M.geodesicLoop(V, 400), g = sz > 0 ? 1 : -1, h = M.loopHolonomy(loop, 1, g);
    near(h, PI / 4, 1e-6); total += h;
  }
  near(total / TAU, 1, 1e-6);
  // curvature density: a tiny cap anywhere gives holonomy / area -> 1/2
  for (const [cth, cph] of [[0.4, 1], [1.6, -2], [2.7, 0.2]]) { const rho = 0.01, h = M.loopHolonomy(M.capLoop(cth, cph, rho, 400), 1, M.gaugeFor(cth, rho)); near(h / M.capSolidAngle(rho), 0.5, 1e-4); }
};
