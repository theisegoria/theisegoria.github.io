// Helicopter rotors: the swashplate plane produces exactly the commanded pitch through links at the lead angle; the
// flapping solution in hover matches gamma (theta0/8 - lambda/6) with no first harmonics, and in forward flight the
// advancing blade flaps up (beta1s > 0 in the beta0 - beta1c cos - beta1s sin convention used); momentum theory gives
// v_h, joins the vortex-ring fit continuously in hover, has the windmill branch, and ideal autorotation satisfies
// V_c + v_i = 0 near -1.78 v_h.
module.exports = (M, { ok, near }) => {
  const DEG = Math.PI / 180, rh = 0.27, R = Math.hypot(0.42, rh), d = Math.atan2(rh, 0.42);
  for (const [t0, c, s] of [[6, 0, -4], [8, 3, -2], [2, -5, 5]]) {
    const P = M.plate(t0 * DEG, c * DEG, s * DEG, rh, R, d);
    for (const psi of [0, 0.7, 2, 4.4]) near(M.plateZ(P, R, psi + d) / rh, M.pitch(psi, t0 * DEG, c * DEG, s * DEG), 1e-12);
  }
  for (const [g, th, lam] of [[8, 8, 0.05], [5, 10, 0.03], [11, 6, 0.07]]) {
    const F = M.flapping({ mu: 0, th0: th * DEG, lam, gamma: g });
    near(F.b0, M.hoverConing(g, th * DEG, lam), 3e-4); near(F.b1c, 0, 1e-6); near(F.b1s, 0, 1e-6);
  }
  const G = M.flapping({ mu: 0.3, th0: 8 * DEG, lam: 0.05, gamma: 8 });
  ok(G.b1s > 0, 'advancing side flaps up, with the maximum near psi = 180');
  ok(G.b1c > 0, 'with no cyclic the disc tilts back');
  near(M.vh(2000 * 9.81, 1.225, 5), 10.0977, 1e-3);
  near(M.inducedRatio(0), 1, 1e-12); near(M.inducedRatio(1e-9), 1, 1e-6); near(M.inducedRatio(-1e-9), 1, 1e-6);
  near(M.inducedRatio(3), -1.5 + Math.sqrt(3.25), 1e-12); near(M.inducedRatio(-3), 1.5 - Math.sqrt(1.25), 1e-12);
  const xa = M.autorotation(); near(xa + M.inducedRatio(xa), 0, 1e-9); near(xa, -1.7766, 1e-3);
  // momentum identity in climb: T = 2 rho A v_i (V_c + v_i), i.e. x_i (x + x_i) = 1 in hover units
  for (const x of [0.5, 1, 2.5]) { const xi = M.inducedRatio(x); near(xi * (x + xi), 1, 1e-12); }
  // linkage over the whole range of the controls: links keep their length, the exact pitch stays near the small-angle law, the scissors always reach, the jacks stay inside their stroke
  { let worst = 0; const D3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    for (const t0 of [0, 6, 14]) for (const c of [-8, 0, 8]) for (const s of [-8, 0, 8]) { const P = M.plate(t0 * DEG, c * DEG, s * DEG, M.RH, M.RP, M.DL);
      for (let k = 0; k < 24; k++) { const az = (k / 24) * 2 * Math.PI, m = M.pitch(az, t0 * DEG, c * DEG, s * DEG), th = M.bladePitch(P, az, m); near(D3(M.ringPoint(P, az + M.DL, M.RP, M.UP + M.LUG), M.hornTip(az, th)), M.LINK, 1e-9); worst = Math.max(worst, Math.abs(th - m) / DEG);
        const A = M.ringPoint(P, az, 0.44, M.UP + 0.03), B = [0.2 * Math.cos(az), 0.2 * Math.sin(az), 1.08], E = M.elbow(A, B, 0.3); near(D3(A, E), 0.3, 1e-9); near(D3(E, B), 0.3, 1e-9); }
      { const A = [0, 0.33, 0.12], B = M.ringPoint(P, Math.PI / 2, 0.47, -0.03), E = M.elbow(A, B, 0.3); near(D3(A, E), 0.3, 1e-9); near(D3(E, B), 0.3, 1e-9); }
      for (const a of [Math.PI / 6, (5 * Math.PI) / 6, 1.5 * Math.PI]) { const l = D3([0.62 * Math.cos(a), 0.62 * Math.sin(a), -0.2], M.ringPoint(P, a, 0.62, -0.035)); ok(l > 0.452 + 0.07 && l < 0.54 + 0.452, 'rod stays in its barrel'); } }
    ok(worst < 1.2, 'exact pitch within about a degree of the small-angle law, was ' + worst); }
  // the drawn stream: the disc's width at the disc, half the area far down a hovering wake, mass conserved
  near(M.wakeRadius(0, 0, 1), 1, 1e-12); near(M.wakeRadius(1e6, 0, 1) ** 2, 0.5, 1e-6); for (const q of [-2, 0.5, 3]) near(M.wakeRadius(q, 1, 0.618) ** 2 * M.wakeSpeed(q, 1, 0.618), 1.618, 1e-12);
};
