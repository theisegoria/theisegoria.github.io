// Railway wheelsets: rolling radii and the pure-rolling curve radius; Klingel's path solves y'' = -lambda y/(r0 b) and has the
// closed-form wavelength; a low-speed simulation with no springs reproduces that wavelength; the eigenvalues solve the
// characteristic quartic and agree with Routh-Hurwitz about the critical speed; the hunting frequency near V_c is close to the
// kinematic one; V_c falls with conicity and rises with yaw stiffness; flange contact bounds the unstable motion; cant formulas
// and the worked examples are reproduced.
module.exports = (M, { ok, near }) => {
  const W = M.WS, TAU = 2 * Math.PI;
  // geometry and worked example 1
  { const R = M.radii(0.003, 0.05); near(R.rL, 0.46015, 1e-12); near(R.rR, 0.45985, 1e-12); near(R.dr, 2 * 0.05 * 0.003, 1e-15); }
  near(M.curveRadius(0.003, 0.05), 2300, 1e-9); near(M.curveRadius(0.007, 0.05), 985.714, 1e-3); near(M.klingel(0.05), 16.5046, 1e-4); near(M.klingel(0.025), 23.341, 1e-3);
  near(M.offsetFor(M.curveRadius(0.0042, 0.13), 0.13), 0.0042, 1e-15);
  ok(M.curveRadius(0, 0.05) === Infinity, 'centred wheelset runs straight');
  // Klingel's path satisfies the ODE and the kinematic yaw relation
  for (const [lam, y0, x] of [[0.05, 0.004, 3.1], [0.2, -0.002, 7.4], [0.1, 0.006, 0.6]]) {
    const h = 1e-3, f = (s) => M.kinPath(s, y0, lam).y, d2 = (f(x + h) - 2 * f(x) + f(x - h)) / (h * h);
    near(d2, (-lam / (W.r0 * W.b)) * f(x), 1e-6); near(M.kinPath(x, y0, lam).psi, (f(x + h) - f(x - h)) / (2 * h), 1e-8);
    near(f(M.klingel(lam)), y0, 1e-12);
  }
  // a slow free wheelset (no springs, no flange) weaves at Klingel's wavelength
  { const lam = 0.1, s = M.simulate(20 / 3.6, lam, 0, 0.003, 60, { ky: 0, flange: false, n: 3000 }), zc = [];
    for (let i = 1; i < s.length; i++) if (s[i - 1].y > 0 !== s[i].y > 0) zc.push(s[i - 1].x + (s[i].x - s[i - 1].x) * (s[i - 1].y / (s[i - 1].y - s[i].y)));
    ok(zc.length >= 8, 'several half waves'); near((zc[zc.length - 1] - zc[0]) / ((zc.length - 1) / 2), M.klingel(lam), 0.012 * M.klingel(lam)); }
  // eigenvalues solve the quartic; product of roots = a0/a4; sum = -a3/a4
  for (const V of [30, 70, 120]) {
    const c = M.charPoly(V, 0.12, 3e6), z = M.roots(c);
    const ev = (s) => { let r = [c[0], 0]; for (let i = 1; i < 5; i++) r = [r[0] * s[0] - r[1] * s[1] + c[i], r[0] * s[1] + r[1] * s[0]]; return Math.hypot(...r); };
    for (const s of z) ok(ev(s) / c[4] < 1e-6, 'root residual');
    near(z.reduce((a, s) => a + s[0], 0), -c[1] / c[0], 1e-6 * Math.abs(c[1] / c[0]));
    let pr = [1, 0]; for (const s of z) pr = [pr[0] * s[0] - pr[1] * s[1], pr[0] * s[1] + pr[1] * s[0]]; near(pr[0], c[4] / c[0], 1e-6 * c[4] / c[0]);
  }
  // Routh-Hurwitz and the eigenvalues agree at the critical speed; worked example 2
  { const Vc = M.vCrit(0.1, 2e6); near(Vc * 3.6, 287.8, 0.1);
    ok(M.huntingMode(Vc * 0.98, 0.1, 2e6).sigma < 0 && M.huntingMode(Vc * 1.02, 0.1, 2e6).sigma > 0, 'eigenvalues cross at V_c');
    const H = M.huntingMode(Vc, 0.1, 2e6); near(H.f, Vc / M.klingel(0.1), 0.02 * H.f);
    const H250 = M.huntingMode(250 / 3.6, 0.1, 2e6); near(H250.f, 6.0, 0.01); near(H250.zeta, 0.0468, 5e-4);
    near(M.huntingMode(300 / 3.6, 0.1, 2e6).sigma, 0.675, 0.01);
    near(M.vCrit(0.05, 2e6) * 3.6, 410.0, 0.2); near(M.vCrit(0.1, 1e6) * 3.6, 223.3, 0.2); }
  // monotone trends
  { let prev = Infinity, mono = true; for (const lam of [0.03, 0.06, 0.1, 0.15, 0.25, 0.4]) { const v = M.vCrit(lam, 2e6); if (!(v < prev)) mono = false; prev = v; } ok(mono, 'V_c falls as conicity rises'); }
  { let prev = 0, mono = true; for (const kp of [0.5e6, 1e6, 2e6, 4e6, 8e6]) { const v = M.vCrit(0.25, kp); if (!(v > prev)) mono = false; prev = v; } ok(mono, 'V_c rises with yaw stiffness'); }
  // below V_c the motion decays; above it flange contact bounds it in a limit cycle
  { const a = M.simulate(250 / 3.6, 0.1, 2e6, 0.003, 150), b = M.simulate(350 / 3.6, 0.1, 2e6, 0.003, 200);
    ok(Math.abs(a[a.length - 1].y) < 0.0005, 'stable run settles');
    const late = b.slice(Math.floor(b.length * 0.6)).map((q) => Math.abs(q.y)), amp = Math.max(...late);
    ok(amp > W.flange && amp < W.flange + 0.003, 'limit cycle sits at the flanges'); }
  // cant: worked example 3 and identities
  { const C = M.cant(160, 1200, 120, 0.2); near(C.Eeq, 251.696, 1e-3); near(C.D, 131.696, 1e-3); near(C.aq, 0.85601, 1e-5); near(C.ap, 1.2 * C.aq, 1e-12); near(C.vEq, 110.66, 0.01); near(C.phi * 180 / Math.PI, 4.937, 0.01);
    near(M.cant(C.vEq, 1200, 120).aq, 0, 1e-9); near(C.aApprox, (9.81 * C.D / 1000) / 1.5, 1e-9);
    near((9.81 * 0.153) / 1.5, 1.0006, 1e-4); near(Math.hypot(C.aq, C.an), Math.hypot(C.ac, 9.81), 1e-9); }
};
