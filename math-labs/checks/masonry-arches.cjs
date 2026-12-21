// Masonry: arch geometry and weight in closed form; the line of thrust satisfies global equilibrium and returns to its
// right-hand springing; the least thickness of a semicircular arch under self-weight is Milankovitch's 0.1075 with the
// intrados hinge near 54.5 degrees from the crown; the lower-bound (static) and upper-bound (kinematic) collapse loads
// agree for every shape; a funicular check (a heavier load means a larger thrust). Domes: the hoop force changes sign at
// 51.83 degrees, N_phi = -wR/(1+cos), membrane equilibrium of the cap; Pier: closed forms and the worked example.
module.exports = (M, { ok, near }) => {
  const D = Math.PI / 180;
  { const A = M.build(0, 10, 0.15, 1.5, 168); near(A.W, Math.PI * 5 * 0.75 * 1.5 * M.GAMMA, 1e-9); near(A.J[0].I[0], -4.625, 1e-12); near(A.J[168].E[0], 5.375, 1e-12); near(A.rise, 5, 1e-12); }
  { const A = M.build(2, 10, 0.1, 1, 176); near(A.rise, 10 * Math.sin(Math.PI / 3), 1e-12); near(A.J[88].a, (2 * Math.PI) / 3, 1e-12); const S = M.build(1, 10, 0.1, 1, 120); near(S.J[0].I[1] + S.J[0].E[1], 0, 1e-12); near(S.R, 10 / Math.sqrt(3), 1e-12); }
  // statics of a line of thrust
  { const A = M.build(0, 10, 0.15, 1.5, 168), Ld = M.loads(A, 50, -2), T = M.thrustLine(A, Ld, 90, 0.2, -0.3); near(T.VL + T.VR, A.W + 50, 1e-9); near(T.e[0], 0.2, 1e-12); near(T.e[168], -0.3, 1e-9);
    const B = M.bestLine(A, Ld, null, 8); ok(B.emax < 1, 'a 0.75 m arch carries 50 kN'); ok(M.bestLine(A, M.loads(A, 120, -2), null, 8).H > B.H, 'more load, more thrust'); }
  // Milankovitch: least thickness and hinge position
  { const tm = M.minThickness(0, 10); near(tm, 0.1075, 0.0006); const A = M.build(0, 10, tm * 1.0005, 1, 240), T = M.bestLine(A, M.loads(A));
    const hs = M.touching(T, A.J.map((_, i) => i), 0.995).filter((h) => h.s < 0); ok(hs.some((h) => h.j < 120) && hs.some((h) => h.j > 120), 'intrados hinges on both sides');
    let jl = 0; for (let j = 0; j < 120; j++) if (T.e[j] < T.e[jl]) jl = j; near(A.J[jl].a / D - 90, 54.5, 0.5); }
  // lower and upper bounds meet
  for (const kind of [0, 1, 2]) {
    const nv = [21, 15, 22][kind], A = M.build(kind, 10, 0.15, 1.5, nv * 8), joints = A.J.map((_, i) => i).filter((i) => i % 8 === 0), xP = -2.4, C = M.collapse(A, M.loads(A), xP, joints);
    ok(Number.isFinite(C.P) && C.P > 0, 'a collapse mechanism exists'); ok(M.bestLine(A, M.loads(A, 0.99 * C.P, xP), null, 8).emax <= 1.002, 'safe below the kinematic load'); ok(M.bestLine(A, M.loads(A, 1.01 * C.P, xP), null, 8).emax > 1, 'no line fits above it');
  }
  { const A = M.build(0, 10, 0.15, 1.5, 168), C = M.collapse(A, M.loads(A), -2.4, A.J.map((_, i) => i).filter((i) => i % 8 === 0)); near(C.P, 84.35, 0.05); ok(C.sd[0] !== C.sd[1] && C.sd[1] !== C.sd[2], 'hinges alternate'); }
  // finite mechanism keeps the links rigid
  { const H = [[-4.6, 0], [-2, 4.2], [2.4, 4.7], [5.4, 0]], m = M.mechanism(H, 0.03), d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
    near(d(m.H[0], m.H[1]), d(H[0], H[1]), 1e-12); near(d(m.H[1], m.H[2]), d(H[1], H[2]), 1e-9); near(d(m.H[2], m.H[3]), d(H[2], H[3]), 1e-9); }
  // domes
  { const w = 26.4, R = 20, z = M.hoopZeros(0, w, R, 0, Math.PI / 2); ok(z.length === 1, 'one change of sign'); near(z[0], Math.acos((Math.sqrt(5) - 1) / 2), 1e-9); near(z[0] / D, 51.827, 0.001);
    for (const ph of [0.3, 0.9, 1.4]) { const N = M.dome(ph, 0, w, R); near(N.Nphi, (-w * R) / (1 + Math.cos(ph)), 1e-9); near(N.Nth, w * R * (1 / (1 + Math.cos(ph)) - Math.cos(ph)), 1e-9);
      near(-N.Nphi * 2 * Math.PI * R * Math.sin(ph) * Math.sin(ph), M.domeWeight(0, ph, w, R), 1e-6); }
    near(M.dome(Math.PI / 2, 0, w, R).Nth, w * R, 1e-9); near(M.dome(1e-3, 0, w, R).Nphi, -w * R / 2, 1e-3); near(M.domeWeight(0, Math.PI / 2, w, R) / 1000, 66.35, 0.01);
    near(M.hoopZeros(12 * D, w, R, 0, Math.PI / 2)[0] / D, 53.58, 0.01); ok(M.hoopZeros(0, w, R, 0, 45 * D).length === 0, 'a shallow dome has no hoop tension'); }
  // pier
  { const H = M.vaultThrust(600, 12, 5); near(H, 180, 1e-12); const P0 = M.pier({ H, b: 3.5, hp: 0 }); near(P0.base, 2.919, 0.001); near(P0.FS, 1.497, 0.001); near(P0.slide, 180 / 154, 1e-12);
    const P1 = M.pier({ H, b: 3.5, hp: (180 / 0.6 - 154) / (M.GAMMA * 1.96) }); near(P1.slide, 0.6, 1e-12); ok(P1.base < P0.base, 'a pinnacle steadies the base too'); }
};
