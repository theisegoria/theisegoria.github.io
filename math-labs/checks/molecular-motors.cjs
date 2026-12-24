// Molecular motors: the synthase's energy balance, its worked example and the bookkeeping of its three pockets; the rotor clears the
// stator at every angle; Feynman's ratchet has no drift at one temperature, runs backward with a hot pawl, stalls at Carnot's limit,
// and its random runs reproduce the mean drift; the pawl never cuts into the wheel during a click; kinesin's published values,
// stall force and hand-over-hand geometry.
module.exports = (M, { ok, near }) => {
  const { synthase, pocket, openness, atpMade, BETA_AZ, ratchet, ratchetRun, WH, TH, kinesin, KN, KB } = M, G = M.geom;
  // 1. ATP synthase
  { const E = synthase(10, 180, 10); near(E.inE / 1000, 173.7, 0.05); near(E.dGp / 1000, 50.1, 0.05); near(E.out / 1000, 150.3, 0.05); near(E.dpEq, 155.8, 0.1); near(E.torque, 45.9, 0.05); ok(E.dir === 1, 'ten subunits at 180 mV make ATP'); }
  { const E = synthase(8, 180, 10); ok(E.dir === -1, 'eight subunits at 180 mV cannot'); near(synthase(8, E.dpEq, 10).net, 0, 1e-6); near(E.dpEq / synthase(14, 180, 10).dpEq, 14 / 8, 1e-12); }
  { const E = synthase(12, 200, 3), W = E.torque * 2 * Math.PI; near(W * 6.02214076e23 * 1e-21, E.inE, 1); }     // torque times a full turn is the energy of c protons
  near(synthase(10, 100, 1000).dGp - synthase(10, 100, 100).dGp, 8.314463 * 310.15 * Math.log(10), 1e-6);
  near(atpMade(360 + 47) - atpMade(47), 3, 1e-12); near(atpMade(-3600 + 47) - atpMade(47), -30, 1e-12);
  for (let a = 0; a < 360; a += 3) { const st = BETA_AZ.map((b) => pocket(a - b)); ok(st.reduce((s, p) => s + p.open, 0) <= 1.0000001, 'never more than one pocket’s worth of opening'); ok(st.filter((p) => p.what === 'atp' || p.what === 'join').length <= 1, 'one tight pocket at a time'); }
  near(openness(0), 1, 1e-12); near(openness(120), 0, 1e-12); near(openness(-200), openness(160), 1e-12);
  // rotor against stator, by height, with the lobes at every angle
  { const B = G.synthBeads(15), S = {}; for (const k of ['alpha', 'betaU', 'betaL', 'gamma', 'eps', 'a', 'c', 'stalk']) S[k] = G.skin(B[k], 0.3);
    const bin = {}, put = (z, r) => { const k = Math.round(z * 2); bin[k] = Math.min(bin[k] ?? 99, r); }, each = (q, f) => { for (let i = 0; i < q.pos.length; i += 3) f(q.pos[i], q.pos[i + 1], q.pos[i + 2]); };
    for (const k of ['alpha', 'betaU']) each(S[k], (x, y, z) => put(z, Math.hypot(x, y)));
    for (let d = 0; d <= 28; d += 7) each(S.betaL, (x, y, z) => { const [X, Z] = G.lobe(x, z, (d * Math.PI) / 180); put(Z, Math.hypot(X, y)); });
    let worst = 9; for (const k of ['gamma', 'eps']) each(S[k], (x, y, z) => { const b = bin[Math.round(z * 2)]; if (b !== undefined) worst = Math.min(worst, b - Math.hypot(x, y)); }); ok(worst > 0, 'the shaft turns without touching the head');
    let ringOut = 0, aIn = 99, stIn = 99, bOut = 0; const r2 = G.ringR(15).outer; each(S.c, (x, y, z) => { ringOut = Math.max(ringOut, Math.hypot(r2 + x, y)); void z; }); each(S.a, (x, y) => { aIn = Math.min(aIn, Math.hypot(x, y)); }); ok(aIn > ringOut, 'the a subunit stands clear of the ring');
    each(S.betaU, (x, y, z) => { if (z > 7.5 && z < 14) bOut = Math.max(bOut, Math.hypot(x, y)); }); each(S.stalk, (x, y, z) => { if (z > 7.5 && z < 14) stIn = Math.min(stIn, Math.hypot(x, y)); }); ok(stIn > bOut, 'the outer stalk stands clear of the head');
    let up = 0, n = 0; const q = S.alpha; for (let i = 0; i < q.idx.length; i += 3) { const p = [0, 1, 2].map((j) => q.pos.slice(3 * q.idx[i + j], 3 * q.idx[i + j] + 3)), u = p[1].map((x, j) => x - p[0][j]), v = p[2].map((x, j) => x - p[0][j]), c = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], m = q.nor.slice(3 * q.idx[i], 3 * q.idx[i] + 3); n++; if (c[0] * m[0] + c[1] * m[1] + c[2] * m[2] > 0) up++; } ok(up / n > 0.98, 'surface triangles face outward'); }
  // 2. the ratchet
  near(ratchet(300, 300, 0).net, 0, 1e-15); ok(ratchet(300, 400, 0).net < 0, 'a hot pawl runs it backward'); ok(ratchet(300, 300, 0.1).net < 0, 'at one temperature no load can be lifted');
  { const R = ratchet(450, 300, 0.25); near(R.a, Math.exp(-2.5), 1e-12); near(R.b, Math.exp(-3), 1e-12); near(100 * R.net, 3.23, 0.005); near(R.eta, 0.2, 1e-12); near(R.xs, 0.5, 1e-12); near(ratchet(450, 300, R.xs).net, 0, 1e-15); near(R.xs / (1 + R.xs), R.carnot, 1e-12); near(R.Q1 - R.Q2, R.W, 1e-12); }
  { let s = 0; const R = ratchet(450, 300, 0.1), t = 400; for (let i = 1; i <= 400; i++) s += ratchetRun(450, 300, 0.1, t, i).at(-1)[1]; near(s / 400 / (R.net * t), 1, 0.06); }
  { let worst = 9; const out = M.pawlOutline(), rest = WH.q0; for (let s = 0; s <= 1.0001; s += 0.01) { const c = M.click(s), d = c.q - rest; for (let i = 0; i < out.length; i++) { const a = out[i], b = out[(i + 1) % out.length]; for (let t = 0; t < 1; t += 0.1) { const x = a[0] + (b[0] - a[0]) * t - WH.piv[0], y = a[1] + (b[1] - a[1]) * t - WH.piv[1], u = x * Math.cos(d) - y * Math.sin(d) + WH.piv[0], w = x * Math.sin(d) + y * Math.cos(d) + WH.piv[1], an = Math.atan2(u, w) + c.phi + 1e-6, f = (((an % TH) + TH) % TH) / TH; worst = Math.min(worst, Math.hypot(u, w) - (WH.ROOT + (WH.TIP - WH.ROOT) * f)); } } } ok(worst > -0.012, 'the pawl rides on the wheel without cutting into it'); }
  near(M.click(0).phi, 0, 1e-6); near(M.click(1).phi, TH, 1e-9); near(M.click(0.7199).q, M.click(0.7201).q, 2e-3); near(M.click(0.7199).phi, M.click(0.7201).phi, 2e-3);
  // 3. kinesin
  near(kinesin(1.05, 1e9).kcat * 8, 814, 6); near(kinesin(1.05, 2000).Km, 85, 7); near(kinesin(0, 2000).Km, 79, 1);                  // published speeds and Michaelis constant at 1.05 pN
  near(kinesin(0, 1000).stall, 7.04, 0.01); near(kinesin(kinesin(0, 1).stall, 1000).v, 0, 1e-9); ok(kinesin(9, 1000).v < 0, 'walks backward beyond stall');
  { const K = kinesin(5, 1000); near(K.kcat, 66.5, 0.1); near(K.Km, 232.5, 0.5); near(K.k, 53.9, 0.1); near(K.R, 6.94, 0.01); near(K.v, 330.7, 0.5); near(K.eff, 0.345, 2e-3); }
  near(kinesin(0, kinesin(0, 1).Km).k, KN.k0 / 2, 1e-9); near(kinesin(0, 1).sig ** 2 * KN.kap, KB * 298, 1e-12);
  { let mx = 0; for (let s = 0; s <= 1.0001; s += 0.02) for (const sg of [1, -1]) { const W = M.walker(4, s, sg); for (const h of W.heads) mx = Math.max(mx, Math.hypot(h[0] + M.STEP.nl[0] - W.J[0], h[1] - W.J[1], h[2] + M.STEP.hz + M.STEP.nl[2] - W.J[2])); } ok(mx < M.STEP.nlMax, 'the neck linkers never stretch past 15 residues'); }
  { const a = M.walker(4, 1, 1), b = M.walker(5, null), c = M.walker(4, 1, -1), d = M.walker(3, null); for (const [p, q] of [[a, b], [c, d]]) { near(p.J[0], q.J[0], 1e-9); for (const i of [0, 1]) near(p.heads[i][0], q.heads[i][0], 1e-9); } }
  { const q = G.skin(G.headBeads(), 0.3), H = []; for (let i = 0; i < q.pos.length; i += 12) H.push([q.pos[i], q.pos[i + 1], q.pos[i + 2]]); let g = 9; for (let s = 0; s <= 1.0001; s += 0.1) { const W = M.walker(0, s, 1), d = W.heads[W.mov].map((x, i) => x - W.heads[1 - W.mov][i]); for (const a of H) for (const b of H) g = Math.min(g, Math.hypot(a[0] + d[0] - b[0], a[1] + d[1] - b[1], a[2] + d[2] - b[2])); } ok(g > 0.3, 'the swinging head clears the bound one'); }
};
