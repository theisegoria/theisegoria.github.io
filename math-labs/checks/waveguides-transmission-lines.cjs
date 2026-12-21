// Waveguides and transmission lines: reflection coefficients of short, open and matched loads; a step on the line settles
// to the d.c. divider V_s Z_L/(Z_L + Z_s) after the bounces (geometric series); a matched load sends nothing back; the
// voltage obeys the wave equation (finite differences). WR-90: TE10 cutoff 6.557 GHz, TE20 13.11 GHz; v_p v_g = c^2;
// beta -> k far above cutoff; the TE field vanishes on the walls it is parallel to. Cavity: f_mnp from the formula, no TE
// mode with p = 0, the lowest mode of the WR-90 box, TE/TM degeneracy for m, n, p >= 1, the cavity field is divergence
// free and tangential E vanishes on the walls, and the mode count of a large box approaches Weyl's law.
module.exports = (M, { ok, near }) => {
  const C = M.C, PI = Math.PI;
  // 1. transmission line
  near(M.gamma(0, false), -1, 1e-15); near(M.gamma(50, false), 0, 1e-15); near(M.gamma(123, true), 1, 1e-15); near(M.gamma(150, false), 0.5, 1e-15);
  near(M.launch(50), 0.5, 1e-15);
  for (const [RL, RS, open] of [[100, 50, false], [25, 10, false], [0, 30, false], [1, 75, true], [200, 200, false]]) {
    const GL = M.gamma(RL, open), GS = M.gamma(RS, false), Vp = M.launch(RS);
    const v = M.lineV(1, 400.5, GL, GS, Vp, M.unitStep, 400).V;
    near(v, open ? 1 : RL / (RL + RS), 1e-6);
  }
  { const matched = M.lineV(0.3, 1.7, 0, 0, 0.5); near(matched.bwd, 0, 1e-15); near(matched.fwd, 0, 1e-6); ok(M.lineV(0.3, 0.3, 0, 0, 0.5).V > 0.49, 'pulse arrives on time'); }
  { // wave equation V_tt = V_xx away from the ends
    const GL = 0.4, GS = -0.3, Vp = 0.5, V = (x, t) => M.lineV(x, t, GL, GS, Vp).V, h = 1e-3;
    for (const [x, t] of [[0.4, 1.36], [0.7, 2.6], [0.2, 0.25]]) { const vtt = (V(x, t + h) - 2 * V(x, t) + V(x, t - h)) / (h * h), vxx = (V(x + h, t) - 2 * V(x, t) + V(x - h, t)) / (h * h); near(vtt - vxx, 0, 1e-3 * (1 + Math.abs(vtt))); } }
  // 2. waveguide
  near(M.cutoff(1, 0) / 1e9, 6.5571, 1e-3); near(M.cutoff(2, 0) / 1e9, 13.1142, 2e-3); near(M.cutoff(0, 1) / 1e9, 14.7535, 2e-3);
  for (const f of [8e9, 10e9, 12e9, 20e9]) { const g = M.guide(f, 1, 0); near((g.vp * g.vg) / (C * C), 1, 1e-12); near(g.beta * g.beta + g.kc * g.kc, g.k * g.k, 1e-6 * g.k * g.k); }
  near(M.guide(1e13, 1, 0).beta / M.guide(1e13, 1, 0).k, 1, 1e-6);
  { const g = M.guide(5e9, 1, 0); ok(!g.prop && g.alpha > 0, 'TE10 is cut off at 5 GHz'); near(g.alpha * g.alpha, g.kc * g.kc - g.k * g.k, 1e-6 * g.kc * g.kc); }
  for (const [m, n] of M.MODES) for (const t of [0.13, 0.5, 0.77]) {
    near(M.teE(m, n, t, 0, 1, 0.44)[0], 0, 1e-12); near(M.teE(m, n, t, 0.44, 1, 0.44)[0], 0, 1e-12);   // E_y on the top and bottom walls
    near(M.teE(m, n, 0, t * 0.44, 1, 0.44)[1], 0, 1e-12); near(M.teE(m, n, 1, t * 0.44, 1, 0.44)[1], 0, 1e-12);   // E_z on the side walls
  }
  // 3. cavity
  const a = M.WR90.a, b = M.WR90.b, d = 0.03, modes = M.cavityModes(a, b, d, 30e9);
  ok(modes.every((q) => !(q.type === 'TE' && q.p === 0)) && modes.every((q) => !(q.type === 'TM' && (q.m === 0 || q.n === 0))), 'allowed indices only');
  near(modes[0].f, (C / 2) * Math.hypot(1 / a, 1 / d), 1);
  ok(modes[0].type === 'TE' && modes[0].m === 1 && modes[0].n === 0 && modes[0].p === 1, 'TE101 is the lowest mode');
  near(modes[0].f / 1e9, 8.2439, 2e-3);
  { const te = modes.find((q) => q.type === 'TE' && q.m === 1 && q.n === 1 && q.p === 1), tm = modes.find((q) => q.type === 'TM' && q.m === 1 && q.n === 1 && q.p === 1); near(te.f, tm.f, 1e-6); }
  for (const md of modes.slice(0, 12)) {
    const h = 1e-6, E = (x, y, z) => M.cavityE(md, a, b, d, x, y, z), [x, y, z] = [0.37 * a, 0.61 * b, 0.23 * d];
    const div = (E(x + h, y, z)[0] - E(x - h, y, z)[0] + E(x, y + h, z)[1] - E(x, y - h, z)[1] + E(x, y, z + h)[2] - E(x, y, z - h)[2]) / (2 * h);
    const scale = Math.hypot(...E(x, y, z)) * 1000 + 1;
    near(div / scale, 0, 1e-4);
    near(E(0, y, z)[1], 0, 1e-9 * scale); near(E(0, y, z)[2], 0, 1e-9 * scale);   // tangential E on x = 0
    near(E(x, y, 0)[0], 0, 1e-9 * scale); near(E(x, y, d)[1], 0, 1e-9 * scale);   // on the end walls
  }
  { const A = 0.5, B = 0.4, Dd = 0.3, f = 8e9, N = M.cavityModes(A, B, Dd, f, 60).length; near(N / M.weyl(A, B, Dd, f), 1, 0.02); }
};
