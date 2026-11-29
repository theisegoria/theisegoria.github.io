// Geophysical fluids: the RK4-integrated rotating-frame equations on a parabolic turntable give inertial circles of radius
// U/f centred to the right of the launch velocity and closing after 2 pi/f; the integrated path, turned into the room frame,
// matches the closed-form ellipse (parabolic dish) and straight line (flat table); f = 2 Omega sin(phi) with the real Earth
// rate; the steady wind satisfies f k x u + k u = -grad p / rho, has the geostrophic speed |grad p|/(rho f) without friction
// and crosses the isobars at atan(k/f) with it; the pressure gradient matches finite differences; a parcel released from rest
// conserves energy without friction on an f-plane; the Lorenz fixed points C+- are equilibria, the Hopf value
// sigma(sigma+beta+3)/(sigma-beta-1) = 24.74 is where the complex pair crosses the imaginary axis, the largest Lyapunov
// exponent is 0.906 within tolerance, the trace of the Jacobian is -(sigma+1+beta) and a small volume shrinks at that rate,
// and the Nusselt number of Lorenz's truncation is 1 + 2z/rho.
module.exports = (M, { ok, near }) => {
  const PI = Math.PI, TAU = 2 * PI;
  // 1. inertial circles from the integrated rotating-frame equations
  for (const [Om, r0, U, alpha] of [[1.5, 10, 15, 90], [2.5, 6, 30, 200], [0.8, 0, 8, 45], [3, 18, 12, 315]]) {
    const o = { Om, r0, U, alpha, dish: 0 }, ic = M.inertialCircle(o), run = M.turntable({ ...o, T: TAU / (2 * Om), n: 4000 });
    near(ic.r, U / (2 * Om), 1e-12); near(ic.period, PI / Om, 1e-12);
    let dev = 0; for (const p of run.rot) dev = Math.max(dev, Math.abs(Math.hypot(p[0] - ic.c[0], p[1] - ic.c[1]) - ic.r));
    ok(dev < 1e-8 * Math.max(1, ic.r), `inertial circle radius U/f (dev ${dev})`);
    const end = run.rot[run.rot.length - 1], ve = run.vel[run.vel.length - 1];
    near(end[0], r0, 1e-7); near(end[1], 0, 1e-7); near(ve[0], U * Math.cos((alpha * PI) / 180), 1e-7);   // closes after 2 pi / f
    // a quarter period in: velocity turned clockwise by 90 degrees (deflection to the right)
    const q = M.turntable({ ...o, T: TAU / (8 * Om), n: 2000 }), vq = q.vel[q.vel.length - 1], a = (alpha * PI) / 180;
    near(vq[0], U * Math.cos(a - PI / 2), 1e-7); near(vq[1], U * Math.sin(a - PI / 2), 1e-7);
  }
  // 2. the rotating-frame path is the room-frame solution turned by -Omega t
  for (const dish of [0, 1]) for (const [Om, r0, U, alpha] of [[1.5, 10, 15, 90], [1, 12, 20, 160], [2, 5, 10, 270]]) {
    const o = { Om, r0, U, alpha, dish }, run = M.turntable(o);
    let e = 0; run.t.forEach((t, i) => { const x = M.turntableExact(o, t); e = Math.max(e, Math.hypot(x.rot[0] - run.rot[i][0], x.rot[1] - run.rot[i][1]), Math.hypot(x.ine[0] - run.ine[i][0], x.ine[1] - run.ine[i][1])); });
    ok(e < 1e-6, `rotating path = transformed inertial path (dish ${dish}, err ${e})`);
    if (dish === 1) { // straight line in the room
      const p = run.ine, a = p[0], b = p[p.length - 1]; let dmax = 0;
      for (const c of p) dmax = Math.max(dmax, Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / Math.hypot(b[0] - a[0], b[1] - a[1]));
      ok(dmax < 1e-6, 'flat table: straight line in the room');
    }
  }
  // released at rest in the room on the parabolic dish: a circle of radius r0/2 through the centre in the rotating frame
  { const o = { Om: 2, r0: 12, U: 24, alpha: 270, dish: 0 }, ic = M.inertialCircle(o); near(ic.r, 6, 1e-12); near(ic.c[0], 6, 1e-12); near(Math.abs(ic.c[1]), 0, 1e-12); }
  // 3. Earth's Coriolis parameter
  near(M.OMEGA_E, 7.2921e-5, 1e-9); near(M.coriolisF(90), 2 * 7.2921e-5, 1e-12); near(M.coriolisF(30), 7.2921e-5, 1e-12);
  near(TAU / M.coriolisF(45) / 3600, 16.92, 0.01);
  // 4. geostrophic and frictional balance
  for (const [gx, gy, lat, k] of [[1.2e-3, -0.4e-3, 45, 0], [-2e-3, 0.7e-3, -30, 0], [0.9e-3, 0.9e-3, 50, 3e-5], [1e-3, 0, 20, 1e-5]]) {
    const f = M.coriolisF(lat), [u, v] = M.balancedWind(gx, gy, f, k), rho = M.RHO;
    near(-f * v + k * u, -gx / rho, 1e-12); near(f * u + k * v, -gy / rho, 1e-12);
    const sp = Math.hypot(u, v), gm = Math.hypot(gx, gy);
    if (k === 0) { near(sp, M.geoSpeed(gm, f), 1e-12); near(u * gx + v * gy, 0, 1e-15); }   // along the isobars
    else { const ang = Math.acos(-(u * gx + v * gy) / (sp * gm)); near(PI / 2 - ang, Math.atan(k / Math.abs(f)), 1e-9); near(sp, gm / (rho * Math.hypot(f, k)), 1e-12); }
  }
  near(M.geoSpeed(400 / 3e5, M.coriolisF(45)), 10.77, 0.01);
  // northern hemisphere: anticlockwise round a low (wind at a point east of the low points north)
  { const F = M.pressureField({ hx: 1e5, hy: 1e5, lx: 0, ly: 0, dp: 10, L: 500 }), g = F.grad(300, 0), w = M.balancedWind(g[0], g[1], M.coriolisF(45), 0); ok(w[1] > 0 && Math.abs(w[0]) < 1e-9, 'cyclonic flow anticlockwise in the north');
    const w2 = M.balancedWind(g[0], g[1], M.coriolisF(-45), 0); ok(w2[1] < 0, 'clockwise in the south'); }
  { const P = { hx: -650, hy: 180, lx: 600, ly: -120, dp: 16, L: 500 }, F = M.pressureField(P), h = 1e-4;
    for (const [x, y] of [[0, 300], [-400, -200], [700, 50]]) { const g = F.grad(x, y); near(g[0], ((F.p(x + h, y) - F.p(x - h, y)) / (2 * h)) * 0.1, 1e-9); near(g[1], ((F.p(x, y + h) - F.p(x, y - h)) / (2 * h)) * 0.1, 1e-9); }
    // energy u^2/2 + p/rho is conserved by a frictionless parcel (Coriolis does no work)
    const f = M.coriolisF(45), pr = M.parcel(F, f, 0, -40, 520, 20, 60), E = (i) => 0.5 * (pr.vel[i][0] ** 2 + pr.vel[i][1] ** 2) + (F.p(pr.pts[i][0], pr.pts[i][1]) * 100) / M.RHO;
    let de = 0; for (let i = 0; i < pr.pts.length; i++) de = Math.max(de, Math.abs(E(i) - E(0))); ok(de < 1e-3, `parcel energy conserved (${de})`); }
  // 5. Lorenz
  const s = 10, b = 8 / 3;
  for (const r of [5, 28, 40]) { const C = M.lzFixed(r, b); near(C[0][0], Math.sqrt(b * (r - 1)), 1e-12); near(C[0][2], r - 1, 1e-12);
    for (const p of C) { const q = M.lzStep(p, s, r, b, 0.01); near(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), 0, 1e-10); } }
  ok(M.lzFixed(0.8, b).length === 0, 'no C+- below rho = 1');
  near(M.lzHopf(s, b), 24.7368, 1e-4);
  { let lo = 15, hi = 35; for (let i = 0; i < 80; i++) { const m = 0.5 * (lo + hi); if (Math.max(...M.lzEigC(s, m, b).map((e) => e[0])) > 0) hi = m; else lo = m; } near(lo, M.lzHopf(s, b), 1e-6);
    const e = M.lzEigC(s, M.lzHopf(s, b), b).find((q) => q[1] > 0); near(e[1] ** 2, b * (s + M.lzHopf(s, b)), 1e-6); }
  { const e = M.lzEigC(s, 28, b), A = s + b + 1, B = b * (s + 28), C = 2 * s * b * 27;
    for (const [re, im] of e) { const zr = re, zi = im; const z2r = zr * zr - zi * zi, z2i = 2 * zr * zi, z3r = z2r * zr - z2i * zi, z3i = z2r * zi + z2i * zr; near(z3r + A * z2r + B * zr + C, 0, 1e-6); near(z3i + A * z2i + B * zi, 0, 1e-6); }
    near(e.reduce((t, q) => t + q[0], 0), -(s + 1 + b), 1e-9); }
  { const eo = M.lzEigO(s, 0.5, b); ok(eo.every((x) => x < 0), 'origin stable below rho = 1'); ok(M.lzEigO(s, 2, b)[0] > 0, 'origin unstable above rho = 1'); }
  near(M.lzLyap(s, 28, b, { T: 1000, h: 0.01, trans: 20 }), 0.906, 0.025);
  ok(Math.abs(M.lzLyap(s, 15, b, { T: 200 })) < 0.05 || M.lzLyap(s, 15, b, { T: 200 }) < 0, 'no chaos at rho = 15');
  near(M.lzDiv(s, b), -(s + 1 + b), 1e-12);
  { // a small tetrahedron of initial conditions shrinks as exp(-(s+1+b) t)
    const p0 = [1, 2, 20], e = 1e-6, pts = [p0, [p0[0] + e, p0[1], p0[2]], [p0[0], p0[1] + e, p0[2]], [p0[0], p0[1], p0[2] + e]];
    const vol = (P) => { const a = P[1].map((x, i) => x - P[0][i]), c = P[2].map((x, i) => x - P[0][i]), d = P[3].map((x, i) => x - P[0][i]); return a[0] * (c[1] * d[2] - c[2] * d[1]) - a[1] * (c[0] * d[2] - c[2] * d[0]) + a[2] * (c[0] * d[1] - c[1] * d[0]); };
    const v0 = vol(pts), t = 0.4, n = 400; let P = pts; for (let i = 0; i < n; i++) P = P.map((p) => M.lzStep(p, s, 28, b, t / n));
    near(Math.log(vol(P) / v0) / t, -(s + 1 + b), 2e-3); }
  near(M.nusselt(27, 28), 1 + 54 / 28, 1e-12);
  { // Nusselt number from the temperature field: -dT/dz at the bottom, averaged in x
    const X = 8, Y = 8, Z = 27, r = 28, h = 1e-6; let m = 0; const n = 400; for (let i = 0; i < n; i++) { const x = ((i + 0.5) / n) * 2 * Math.SQRT2; m += -(M.rollTemp(Y, Z, r, x, h) - M.rollTemp(Y, Z, r, x, 0)) / h; } near(m / n, M.nusselt(Z, r), 1e-4); }
};
