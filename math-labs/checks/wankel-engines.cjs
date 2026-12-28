// The Wankel engine. (1) The housing curve is the path of a pen on a ring rolling without slip; all three corners stay on it; the gears turn
// 3 : 2. (2) The rotor's flank stays inside the housing at every shaft angle and touches it; the chamber areas measured from the outlines
// follow Vmin + Vs/2 (1 + cos 2 theta) with Vs = 3 sqrt(3) e (R + a) b = 654.7 cm^3 for the 13B, and add up to a constant. (3) The seal leans
// by at most arcsin(3e/R). (4) The ideal cycle: efficiency against the loop area, torque from virtual work against the work of a cycle.
module.exports = (M, { ok, near, values }) => {
  const PI = Math.PI, r = (x) => (x * PI) / 180, d = (x) => (x * 180) / PI, g = M.REF, { e, R } = g;
  // 1
  for (const al of [0.3, 2, 5.1, 11]) {
    for (let k = 0; k < 3; k++) { const p = M.place([R * Math.cos((2 * PI * k) / 3), R * Math.sin((2 * PI * k) / 3)], e, al), q = M.H(e, R, al + 2 * PI * k); near(p[0], q[0], 1e-9); near(p[1], q[1], 1e-9); }
    // the point of the ring at the contact -2e(cos, sin) stands still
    const h = 1e-5, c = [-2 * e * Math.cos(al), -2 * e * Math.sin(al)], C = M.center(e, al), f = al / 3, l = [c[0] - C[0], c[1] - C[1]], q = [l[0] * Math.cos(f) + l[1] * Math.sin(f), -l[0] * Math.sin(f) + l[1] * Math.cos(f)], A = M.place(q, e, al + h), B = M.place(q, e, al - h);
    near(Math.hypot(...l), 3 * e, 1e-9); near(Math.hypot(A[0] - B[0], A[1] - B[1]) / (2 * h), 0, 1e-4);
  }
  near(M.H(e, R, 0)[0], R + e, 1e-12); near(Math.hypot(...M.H(e, R, 1.5 * PI)), R - e, 1e-9); { const a = M.wall(e, R, 2, 1), b = M.H(e, R, 1); near(Math.hypot(a[0] - b[0], a[1] - b[1]), 2, 1e-12); }
  // 2
  near(M.displacement(g), 654.715, 1e-3); near(M.displacement(g), 654, 1);
  for (const [E, Q] of [[15, 103], [17, 85], [6, 120]]) {
    const F = M.flank(E, Q, 60); near(Math.hypot(...F[30]), Q - 2 * E, 1e-6); near(Math.hypot(...F[0]), Q, 1e-9); near(Math.hypot(...F[60]), Q, 1e-9); for (let i = 0; i <= 60; i++) near(Math.hypot(...F[i]), Math.hypot(...F[60 - i]), 1e-6);
    // clearance of the flank to the corner path, by the distance to a fine polygon of the path measured along the ray from the center
    const rho = new Float64Array(3600), N = 60000; for (let i = 0; i < N; i++) { const p = M.H(E, Q, (6 * PI * i) / N), t = Math.floor((((d(Math.atan2(p[1], p[0])) + 360) % 360)) * 10); rho[t] = Math.hypot(...p); }
    let mn = 1e9; for (let a = 0; a < 1080; a += 5) for (let i = 2; i < 59; i++) { const p = M.place(F[i], E, r(a)), t = Math.floor((((d(Math.atan2(p[1], p[0])) + 360) % 360)) * 10); mn = Math.min(mn, rho[t] - Math.hypot(...p)); }
    ok(mn > -0.15 && mn < 0.3, `rotor e = ${E}, R = ${Q} fits the housing and touches it (clearance ${mn.toFixed(3)} mm)`);
    const s = { e: E, R: Q, a: 0, b: 80 }, v0 = M.volume(s, 0, r(90), 900); for (const a of [0, 60, 200, 360, 500]) near(M.volume(s, 0, r(a), 900) / M.vLaw(s, M.faceAngle(0, r(a)), v0), 1, 5e-5);
  }
  { const v0 = M.volume(g, 0, r(90), 600), big = M.volume(g, 0, r(360), 600); near((big - v0) / M.displacement(g), 1, 1.5e-3); for (const a of [10, 130, 300]) near(M.volume(g, 0, r(a), 300) + M.volume(g, 1, r(a), 300) + M.volume(g, 2, r(a), 300), 3 * (v0 + M.displacement(g) / 2), 2.5); }
  values([1, 100, 300, 400, 700, 1000].map((a) => M.strokeOf(M.faceAngle(0, r(a)))), [1, 2, 2, 3, 0, 1]);
  // 3
  for (const [E, Q] of [[15, 103], [17, 80]]) { let m = 0; for (let i = 0; i < 20000; i++) m = Math.max(m, Math.abs(M.lean(E, Q, (6 * PI * i) / 20000))); near(m, M.leanMax(E, Q), 1e-6); } near(d(M.leanMax(15, 103)), 25.906, 1e-3); near(M.leanMax(1, 6), PI / 6, 1e-12);
  near(M.compMax(15, 103), 17.94, 0.02); near(M.compMax(17, 103), 15.8, 0.05); ok(M.compMax(1, 9) > M.compMax(1, 7), 'a larger K compresses more');
  // 4
  near(M.eff(9), 1 - 9 ** -0.4, 1e-12); near(M.cyclePV(PI / 2 - 1e-9, 9, 1).p, 9 ** 1.4, 1e-5); near(M.cyclePV(PI / 2 + 1e-9, 9, 1).p, 75.67, 0.01);
  for (const [q, load] of [[9, 1], [10.5, 0.5], [7, 0.8]]) {
    const Vs = M.displacement(g) * 1e-6, Vc = Vs / (q - 1); let loop = 0, tq = 0; const n = 6000; for (let i = 0; i < 4 * n; i++) { const a = -PI / 2 + ((i + 0.5) * PI) / (2 * n), h = PI / (4 * n), c = M.cyclePV(a, q, load); loop += c.p * 1e5 * (M.cyclePV(a + h * 0.999, q, load).v - M.cyclePV(a - h * 0.999, q, load).v) * Vc / 0.999; }
    for (let i = 0; i < 3600; i++) tq += (M.torque(g, (2 * PI * (i + 0.5)) / 3600, q, load) * 2 * PI) / 3600; const W = M.workCycle(g, q, load); near(loop / W, 1, 1e-3); near(tq / W, 1, 1e-4);
  }
  near(M.workCycle(g, 9, 1), 646.1, 0.1); { const s = M.surfaceRatio(g, 9); ok(s[0] / s[1] > 1.6 && s[0] / s[1] < 2.2, 'about twice the wall of a piston chamber'); near(s[1], 2.125, 1e-3); }
};
