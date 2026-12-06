// Linear waves: the junction solution is continuous with continuous tension force (T u_x) at x = 0 for any z, and
// conserves power (R^2 + z T^2 = 1); fixed and free ends are the limits z -> infinity and z -> 0; the standing-wave
// envelope found by sampling a whole period equals sqrt(1 + R^2 + 2R cos 2kx) and its ratio max/min is the SWR = z.
// Dispersion: analytic group velocities match numerical derivatives of omega(k); the packet centre moves at v_g; a
// string packet translates rigidly; the free Schrodinger packet spreads exactly as s0 sqrt(1 + (alpha t / s0^2)^2).
// Drum: Bessel values and zeros against published tables (Abramowitz and Stegun 9.5), orthogonality and the norm
// formula by quadrature, the struck head's modal energies summing to (1/2) integral v0^2 (Parseval), a strike on the
// nodal circle of (0,2) or at the centre exciting none of the forbidden modes, and the modal sum solving the wave equation.
module.exports = (M, { ok, near }) => {
  const PI = Math.PI;
  /* ---- 1. junction ---- */
  for (const z of [0.1, 0.5, 2, 3, 12]) {
    const R = M.refl(z), T = M.trans(z);
    near(R * R + z * T * T, 1, 1e-12);
    near(1 + R, T, 1e-12);
    for (const t of [4.5, 5.6, 6.3, 7.1]) {
      const h = 1e-5, yl = M.junctionY(-h, t, 0, z), yr = M.junctionY(h, t, 0, z);
      near(yl, yr, 1e-4);
      // tension equal on both sides, so the slopes must match: dy/dx from the left equals dy/dx from the right
      const sl = (M.junctionY(-h, t, 0, z) - M.junctionY(-3 * h, t, 0, z)) / (2 * h), sr = (M.junctionY(3 * h, t, 0, z) - M.junctionY(h, t, 0, z)) / (2 * h);
      near(sl, sr, 2e-3 * (1 + Math.abs(sl)));
    }
  }
  ok(Math.abs(M.refl(1e6) + 1) < 1e-5 && Math.abs(M.trans(1e-6) - 2) < 1e-5, 'fixed and free ends are the limits of a junction');
  { const y = (x) => M.junctionY(x, 9, 1, 1); near(y(0), 0, 1e-12); }                              // fixed end does not move
  { const h = 1e-5, s = (M.junctionY(0, 9, 2, 1) - M.junctionY(-2 * h, 9, 2, 1)) / (2 * h); near(s, 0, 1e-3); near(M.junctionY(0, 6, 2, 1), 2, 1e-12); }
  // energy carried by the pulses: power ~ Z (dy/dt)^2, integrated over the pulse; before = after
  for (const z of [0.4, 3]) {
    const ek = (x0, x1, t, Z) => { let s = 0; const n = 20000, dx = (x1 - x0) / n, h = 1e-5; for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * dx, v = (M.junctionY(x, t + h, 0, z) - M.junctionY(x, t - h, 0, z)) / (2 * h); s += Z * v * v * dx; } return s; };
    // kinetic energy density is mu v^2 / 2 and mu = Z^2 / T, so per unit tension it is Z^2 v^2 / 2; equal kinetic and potential parts
    const before = ek(-30, 0, 0, 1), after = ek(-30, 0, 16, 1) + ek(0, 60, 16, z * z);
    near(after / before, 1, 1e-3);
  }
  // standing wave: sample a period and compare the envelope and the SWR
  for (const z of [0.25, 3]) {
    const k = 2 * PI / 4; let mx = 0, mn = Infinity;
    for (const x of [-0.37, -1.2, -2.9]) { let a = 0; for (let i = 0; i < 400; i++) a = Math.max(a, Math.abs(M.standY(x, (i / 400) * 4, 0, z, k))); near(a, M.standEnv(x, 0, z, k), 1e-4); }
    for (let i = 0; i <= 2000; i++) { const e = M.standEnv(-4 * i / 2000, 0, z, k); mx = Math.max(mx, e); mn = Math.min(mn, e); }
    near(mx / mn, M.swr(z), 1e-6); near(M.swr(z), Math.max(z, 1 / z), 1e-12);
    ok(z > 1 ? M.standEnv(0, 0, z, k) < M.standEnv(-1, 0, z, k) : M.standEnv(0, 0, z, k) > M.standEnv(-1, 0, z, k), 'heavier string: minimum at the junction; lighter: maximum');
  }
  /* ---- 2. dispersion ---- */
  for (const mode of [0, 1, 2, 3]) for (const k of [3, 4.7, 7]) {
    const h = 1e-5; near(M.vGroup(mode, k), (M.omega(mode, k + h) - M.omega(mode, k - h)) / (2 * h), 1e-8);
    near(M.DISP[mode].d2(k), (M.omega(mode, k + h) - 2 * M.omega(mode, k) + M.omega(mode, k - h)) / (h * h), 1e-4);
  }
  near(M.vGroup(1, 4) / M.vPhase(1, 4), 0.5, 1e-12);
  near(M.vGroup(2, 4) * M.vPhase(2, 4), 1, 1e-12);
  near(M.vGroup(3, 4) / M.vPhase(3, 4), 2, 1e-12);
  {
    const sp0 = M.packetSpec(0, 4, 2), a = M.packetAt(sp0, 0.3, 0), b = M.packetAt(sp0, 25.3, 25);
    near(a[0], b[0], 1e-9); near(a[1], b[1], 1e-9);                                          // rigid translation at c
    near(a[0], Math.exp(-0.09 / 16) * Math.cos(1.2), 1e-6);                                // psi(x, 0) is the intended Gaussian
    const sp3 = M.packetSpec(3, 4, 1.6);
    for (const t of [0, 20, 40]) { const s = M.packetStats(sp3, t, -30, 0.04, 3000); near(s.width, 1.6 * Math.sqrt(1 + (0.125 * t / 2.56) ** 2), 2e-4); near(s.mean, M.vGroup(3, 4) * t, 1e-6); }
    const sp1 = M.packetStats(M.packetSpec(1, 5, 2.5), 30, -30, 0.04, 3000);
    near(sp1.mean / (M.vGroup(1, 5) * 30), 1, 3e-3);                                       // the deep-water packet moves at v_g, not v_p
    ok(Math.abs(sp1.mean - M.vPhase(1, 5) * 30) > 20, 'and is far from where the crests would put it');
    // packetRow (complex rotation) agrees with direct summation
    const re = new Float64Array(500), im = new Float64Array(500); M.packetRow(sp3, 17, -5, 0.07, 500, re, im);
    const d = M.packetAt(sp3, -5 + 0.07 * 433, 17); near(re[433], d[0], 1e-10); near(im[433], d[1], 1e-10);
  }
  /* ---- 3. drum ---- */
  near(M.besselJ(0, 1), 0.7651976865579666, 1e-12);
  near(M.besselJ(1, 2.5), 0.4970941024642741, 1e-12);
  near(M.besselJ(5, 10), -0.2340615281867936, 1e-12);
  near(M.besselJ(0, 30), -0.0863679835810403, 1e-11);
  const Z = M.drumZeros();
  [[0, 0, 2.404825557695773], [0, 1, 5.520078110286311], [0, 2, 8.653727912911013], [1, 0, 3.831705970207512], [1, 1, 7.015586669815619], [2, 0, 5.135622301840683], [3, 0, 6.380161895923984], [4, 0, 7.588342434503805]].forEach(([m, i, j]) => near(Z[m][i], j, 1e-10));
  { // orthogonality and the norm, by Simpson's rule on [0, 1]
    const quad = (f) => { const n = 2000; let s = f(0) + f(1); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(i / n); return s / (3 * n); };
    near(quad((r) => M.besselJ(0, Z[0][0] * r) * M.besselJ(0, Z[0][1] * r) * r), 0, 1e-9);
    near(quad((r) => M.besselJ(2, Z[2][0] * r) * M.besselJ(2, Z[2][2] * r) * r), 0, 1e-9);
    const md = M.drumModes().find((q) => q.m === 3 && q.n === 2);
    near(PI * quad((r) => M.besselJ(3, md.j * r) ** 2 * r), md.N, 1e-9);
  }
  {
    const sk = M.strike(0.37, 0.12);
    near(sk.E / sk.E0, 1, 1e-6);                                                             // Parseval: modal energies add up to the strike's
    near(M.drumV(sk, 0.37, 0, 0), 1, 2e-4); near(M.drumV(sk, 0.9, 1.1, 0), Math.exp(-(0.9 ** 2 + 0.37 ** 2 - 2 * 0.9 * 0.37 * Math.cos(1.1)) / 0.0144), 2e-4);
    near(M.drumU(sk, 0.5, 0.4, 0), 0, 1e-12);                                                  // released flat
    const nod = M.strike(Z[0][0] / Z[0][1], 0.12); ok(nod.modes.find((q) => q.m === 0 && q.n === 2).frac < 1e-20, 'strike on the nodal circle of (0,2) leaves it silent');
    const cen = M.strike(0, 0.15); ok(cen.modes.every((q) => q.m === 0 || q.frac < 1e-25), 'centre strike excites only m = 0');
    // the modal sum obeys u_tt = u_rr + u_r / r + u_thth / r^2 at an interior point
    const h = 2e-3, r = 0.55, th = 0.7, t = 0.8, u = (a, b, c) => M.drumU(sk, a, b, c);
    const utt = (u(r, th, t + h) - 2 * u(r, th, t) + u(r, th, t - h)) / (h * h);
    const lap = (u(r + h, th, t) - 2 * u(r, th, t) + u(r - h, th, t)) / (h * h) + (u(r + h, th, t) - u(r - h, th, t)) / (2 * h * r) + (u(r, th + h, t) - 2 * u(r, th, t) + u(r, th - h, t)) / (h * h * r * r);
    near(utt / lap, 1, 2e-3);
    near(M.drumU(sk, 1, 0.3, 0.9), 0, 1e-12);                                                  // fixed rim
  }
  near(M.drumHz(Z[0][0]), 229.4, 0.5);
};
