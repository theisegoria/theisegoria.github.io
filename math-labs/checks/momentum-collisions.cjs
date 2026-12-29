// Momentum and collisions. (1) The hammer: volume and center of the drawn shapes against fine slicing; the mass-weighted mean of the
// two parts is the parabola at every moment, also after the head has come off; velocities are the derivatives of the positions; the
// total upward momentum falls by m g. (2) The contact: Newton's second law integrated step by step gives the closed forms; momentum
// at every moment, restitution, energy loss, contact time and peak force. (3) The glancing hit: momentum, restitution along the line
// of centers, no change across it, the circle, the right angle; sliding and rolling on cloth against a stepwise integration.
module.exports = (M, { ok, near }) => {
  const G = M.G;
  { let V = 0, X = 0; const H = M.HANDLE, ar = (P) => Math.abs(P.reduce((t, p, i) => { const q = P[(i + 1) % P.length]; return t + p[0] * q[1] - q[0] * p[1]; }, 0) / 2); for (let i = 0; i + 1 < H.length; i++) for (let j = 0; j < 40; j++) { const u = (j + 0.5) / 40, P = H[i][1].map((p, k) => p.map((x, q) => x + u * (H[i + 1][1][k][q] - x))), d = (H[i + 1][0] - H[i][0]) / 40, a = ar(P); V += a * d; X += a * d * (H[i][0] + u * (H[i + 1][0] - H[i][0])); } near(V / M.HS.V, 1, 1e-4); near(X / V, M.HS.x, 1e-5); }
  near(M.MH, 0.119, 5e-4); near(100 * M.HS.x, 14.0, 0.05); near(100 * M.hammer(0.6).c[0], 28.4, 0.05); near(M.VZ, 3.9, 5e-3); near(M.TF, 0.79, 6e-3); near((0.119 * 14 + 0.6 * 31.2) / 0.719, 28.4, 0.06);
  for (const m of [0.2, 0.6, 1]) for (const sp of [0, 1.25, 3]) for (const brk of [false, true]) { const h = M.hammer(m); near(h.M + h.mh, h.m, 1e-12);
    for (const u of [0, 0.23, 0.49, 0.51, 0.8, 1]) { const t = u * M.TF, a = M.at(h, sp, t, h.head, 'head', brk), b = M.at(h, sp, t, h.handle, 'handle', brk), c = M.cm(t); for (const i of [0, 1]) near((h.M * a.r[i] + h.mh * b.r[i]) / h.m, c[i], 1e-9); const p = M.pz(h, sp, t, brk); near(p[2], h.m * (M.VZ - G * t), 1e-9); near(p[2], h.m * M.vcm(t)[1], 1e-9);
      for (const [q, part] of [[h.head, 'head'], [[0, 0], 'handle'], [[0.2, 0.01], 'handle']]) { const d = 1e-5, x = M.at(h, sp, t + d, q, part, brk).r, y = M.at(h, sp, t - d, q, part, brk).r, v = M.at(h, sp, t, q, part, brk).v; for (const i of [0, 1]) near((x[i] - y[i]) / (2 * d), v[i], 1e-5); } } }
  near(M.cm(M.TF)[1], 0, 1e-12);
  { const h = M.hammer(0.6), tb = M.TF / 2; for (const p of ['head', 'handle']) { const a = M.at(h, 2, tb, h[p], p, true).r, b = M.at(h, 2, tb + 1e-9, h[p], p, true).r; near(a[0], b[0], 1e-7); near(a[1], b[1], 1e-7); } }

  for (const [m1, m2, u1, u2] of [[0.2, 0.4, 0.8, 0], [0.6, 0.1, 0.5, -0.6], [0.3, 0.3, 0.8, 0.2]]) for (const e of [1, 0.6, 0.2]) {
    const q = M.bump(m1, m2, u1, u2, e), K2 = M.KB / (e * e), F = (d, load) => (load ? M.KB * d : Math.max(0, K2 * (d - q.dr))); let v1 = u1, v2 = u2, d = 0, dt = q.te / 40000, load = true, pk = 0;
    for (let i = 0; i < 40000; i++) { const f0 = F(d, load), a = v1 - (f0 / m1) * (dt / 2), b = v2 + (f0 / m2) * (dt / 2); d += (a - b) * dt; if (a - b < 0) load = false; const f1 = F(d, load); pk = Math.max(pk, f1); v1 = a - (f1 / m1) * (dt / 2); v2 = b + (f1 / m2) * (dt / 2); if (i % 4000 === 0) { const w = q.v((i + 1) * dt); near(w[0], v1, 1e-3); near(w[1], v2, 1e-3); } }
    near(v1, q.after[0], 1e-3); near(v2, q.after[1], 1e-3); near(pk / q.fmax, 1, 1e-3); near(q.after[1] - q.after[0], e * (u1 - u2), 1e-12); near(m1 * q.after[0] + m2 * q.after[1], m1 * u1 + m2 * u2, 1e-12);
    near(q.ke(-1) - q.ke(9), 0.5 * (1 - e * e) * ((m1 * m2) / (m1 + m2)) * (u1 - u2) ** 2, 1e-12);
    for (const t of [-0.01, 0.004, q.tc, 0.9 * q.te, 0.2]) { const w = q.v(t); near(m1 * w[0] + m2 * w[1], q.M * q.V, 1e-12); ok(q.ke(t) >= q.kcm - 1e-12, 'never below the center of mass energy'); const x = q.x(t + 1e-6), y = q.x(t - 1e-6); near((x[0] - y[0]) / 2e-6, w[0], 2e-4); near((x[1] - y[1]) / 2e-6, w[1], 2e-4); near((m1 * q.x(t)[0] + m2 * q.x(t)[1]) / q.M, q.V * t, 1e-12); }
    near(q.ke(q.tc), q.kcm, 1e-12);
  }
  { const q = M.bump(0.2, 0.4, 0.8, 0, 1); near(q.V, 0.267, 5e-4); near(q.after[0], -0.267, 5e-4); near(q.after[1], 0.533, 5e-4); near(1000 * q.ke(-1), 64, 1e-9); near(1000 * q.ke(9), 64, 1e-9); const c = M.bump(0.2, 0.4, 0.8, 0, 0); near(c.after[0], c.after[1], 1e-12); near(1000 * c.ke(9), 21.3, 0.05); const w = M.bump(0.6, 0.6, 0.8, -0.6, 1); ok(w.dm < 0.045, 'bumpers never squeezed flat'); ok(w.te > 0.01 && w.te < 0.09, 'inside the window'); near(M.bump(0.3, 0.3, 0.7, 0, 1).after[0], 0, 1e-12); }

  for (const b of [-0.95, -0.4, 0, 0.5, 0.9]) for (const e of [0.5, 0.95, 1]) for (const m2 of M.BALL) {
    const q = M.glance(b, e, m2), n = q.n, t = [-n[1], n[0]], dot = (a, c) => a[0] * c[0] + a[1] * c[1], u = [M.VC, 0]; for (const i of [0, 1]) near(M.MB * q.v1[i] + m2 * q.v2[i], M.MB * u[i], 1e-12);
    near(dot(q.v2, n) - dot(q.v1, n), e * dot(u, n), 1e-12); near(dot(q.v1, t), dot(u, t), 1e-12); near(dot(q.v2, t), 0, 1e-12); near(Math.sin(q.f), b, 1e-12);
    const p2 = q.v2.map((x) => (m2 * x) / (M.MB * M.VC)); near(Math.hypot(p2[0] - q.kap / 2, p2[1]), q.kap / 2, 1e-12); near(q.s2, (((1 + e) * M.MB) / (M.MB + m2)) * M.VC * n[0], 1e-12);
    if (e === 1) near(q.k1 / q.k0, 1, 1e-12); if (e === 1 && m2 === M.MB && Math.abs(b) > 0.01) near(dot(q.v1, q.v2), 0, 1e-12); if (b) ok(m2 > 0.5 ? q.open > Math.PI / 2 : m2 < 0.1 ? q.open < Math.PI / 2 : q.open <= Math.PI / 2 + 1e-9, 'which side of a right angle');
    for (const s of [-0.2, -0.05, 0, 0.07, 0.2]) { const w = M.balls(q, s); ok(Math.hypot(w.c[0] - w.o[0], w.c[1] - w.o[1]) > 2 * M.RB - 1e-9, 'balls do not overlap'); ok(w.c[0] > -0.56 && w.o[0] < 0.6 && Math.abs(w.o[1]) < 0.3 && Math.abs(w.c[1]) < 0.3, 'on the cloth'); }
  }
  { const D = 180 / Math.PI, a = M.glance(0.5, 1, M.MB), c = M.glance(0.5, 0.95, M.MB); near(a.s2, 1.73, 5e-3); near(a.s1, 1, 1e-9); near(c.s2, 1.69, 5e-3); near(c.open * D, 87.5, 0.05); near(M.MB / ((4 / 3) * Math.PI * M.RB ** 3), 1740, 10); near(M.BALL[1] / ((4 / 3) * Math.PI * M.RB ** 3), 7850, 10); near(M.BALL[2] / ((4 / 3) * Math.PI * M.RB ** 3), 700, 8); }
  for (const v0 of [0.4, 2]) { let v = v0, w = 0, x = 0, a = 0; const dt = 1e-5; for (let i = 1; i <= 20000; i++) { if (v > w * M.RB + 1e-9) { v -= 0.2 * G * dt; w += ((2.5 * 0.2 * G) / M.RB) * dt; if (v < w * M.RB) { w = v / M.RB; } } else { v -= 0.01 * G * dt; w = v / M.RB; } x += v * dt; a += w * dt; if (i % 5000 === 0) { const s = M.slide(v0, i * dt); near(s.d, x, 2e-4); near(s.v, v, 2e-3); near(s.a, a, 0.02); } } }
};
