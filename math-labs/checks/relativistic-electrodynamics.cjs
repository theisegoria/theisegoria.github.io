// Relativistic electrodynamics. (1) Boosting the field tensor, F' = Lambda F Lambda^T, gives the textbook field
// transformation, and E^2 - B^2 and E.B are invariant; two successive boosts compose by velocity addition. The wire:
// neutral in its own frame, net line charge -gamma v u lambda0 = -gamma v I / c^2 in a frame moving at v, field gamma v B,
// force gamma times the lab force, invariant equal in both frames. (2) A uniformly moving charge: Gauss's law (flux 4 pi
// for any speed), transverse field gamma, longitudinal 1/gamma^2, impulse 2/beta independent of gamma, longitudinal peak
// 0.385. (3) Circular motion: the angular distribution integrates to (8 pi / 3) gamma^4 (Larmor-Lienard) and reduces to
// a dipole at low speed; the received pulse width scales as 1/gamma^3; a 3 GeV, 1.3 T ring has R = 7.70 m,
// hbar omega_c = 0.665 E^2 B keV = 7.78 keV, and U0 = 88.46 keV E^4 / R.
module.exports = (M, { ok, near }) => {
  // 1. tensor boost against the explicit field transformation, and the invariants
  for (const [E, B, b] of [[[0.3, -0.7, 0.2], [0.5, 0.1, -0.4], 0.6], [[0, 0, 0], [0, 0, -1], 0.9], [[1, 2, -1], [-0.3, 0.8, 0.6], -0.45]]) {
    const F = M.boostTensor(M.tensor(E, B), b), got = M.fromTensor(F), want = M.boostEB(E, B, b);
    for (let i = 0; i < 3; i++) { near(got.E[i], want.E[i], 1e-12); near(got.B[i], want.B[i], 1e-12); }
    ok(Math.abs(F[1][2] + F[2][1]) < 1e-12 && Math.abs(F[0][0]) < 1e-12, 'boosted tensor stays antisymmetric');
    const I0 = M.invariants(E, B), I1 = M.invariants(want.E, want.B);
    near(I1[0], I0[0], 1e-12); near(I1[1], I0[1], 1e-12);
  }
  // two boosts compose by relativistic velocity addition
  { const E = [0.2, 0.4, -0.1], B = [0.3, -0.5, 0.7], a = 0.5, c = 0.6, s = (a + c) / (1 + a * c);
    const two = M.boostEB(M.boostEB(E, B, a).E, M.boostEB(E, B, a).B, c), one = M.boostEB(E, B, s);
    for (let i = 0; i < 3; i++) { near(two.E[i], one.E[i], 1e-12); near(two.B[i], one.B[i], 1e-12); } }
  // the wire: neutral at rest, net charge -gamma u v from the contracted spacings
  near(M.wireCharges(0, 0.7).net, 0, 1e-12);
  for (const [v, u] of [[0.6, 0.5], [0.3, 0.9], [0.95, 0.1]]) {
    const w = M.wireCharges(v, u);
    near(w.net, -M.gam(v) * u * v, 1e-12);
    near(w.ion, 1 / w.sIon, 1e-12); near(-w.ele, 1 / w.sEle, 1e-12);
  }
  { const W = M.wireFields(10, 0.01, 0.6);
    near(W.B, 2e-4, 1e-12); near(W.Ep, 4.5e4, 60); near(W.Bp, 2.5e-4, 1e-12); near(W.Fp / W.F, 1.25, 1e-12);
    near(W.invP / W.inv, 1, 1e-12);
    // the net charge's own field 2 lambda'/(4 pi eps0 r) equals gamma v B
    near(Math.abs(W.lam) / (2 * Math.PI * M.EPS0 * 0.01), W.Ep, 1e-6 * W.Ep);
  }
  // 2. Gauss's law for a moving charge: flux through a sphere about the present position is 4 pi (units q/4 pi eps0)
  for (const b of [0, 0.5, 0.9, 0.99]) {
    const n = 20000; let s = 0; for (let i = 0; i < n; i++) { const th = ((i + 0.5) / n) * Math.PI; s += M.movingE(b, 1, th) * 2 * Math.PI * Math.sin(th) * (Math.PI / n); }
    near(s, 4 * Math.PI, 2e-4);
  }
  near(M.movingE(0.8, 1, Math.PI / 2), 5 / 3, 1e-12); near(M.movingE(0.8, 1, 0), 0.36, 1e-12);
  near(Math.tan(M.lineAngle(0.3, 0.8)), (5 / 3) * Math.tan(0.3), 1e-12);
  // impulse of the passing pulse is 2/beta whatever gamma; the longitudinal pulse integrates to zero
  for (const b of [0.3, 0.9, 0.999]) {
    const g = M.gam(b), span = 60 / (g * b), n = 200000; let ip = 0, il = 0;
    for (let i = 0; i < n; i++) { const t = -span + ((i + 0.5) / n) * 2 * span, P = M.passPulse(b, t); ip += P[0] * (2 * span / n); il += P[1] * (2 * span / n); }
    near(ip, 2 / b, 2e-3 * (2 / b)); near(il, 0, 1e-9);
  }
  { let mx = 0; for (let i = 0; i < 4000; i++) mx = Math.max(mx, -M.passPulse(0.97, i / 4000)[1]); near(mx, 0.3849, 2e-4); }
  // FWHM formula agrees with the pulse itself
  { const b = 0.9, w = M.pulseFWHM(b) / 2, g = M.gam(b); near(M.passPulse(b, w)[0], g / 2, 1e-9); }
  // 3. the angular distribution of circular motion integrates to (8 pi / 3) gamma^4, and is a dipole at low speed
  for (const b of [0.01, 0.5, 0.9]) near(M.synchTotal(b) / ((8 * Math.PI / 3) * M.gam(b) ** 4), 1, 2e-4);
  near(M.synchF(1e-9, Math.PI / 2, 0), 0, 1e-8); near(M.synchF(1e-9, Math.PI / 2, Math.PI / 2), 1, 1e-8);
  // pulse width scales as 1/gamma^3
  { const a = M.orbitPulse(6).fwhm, c = M.orbitPulse(12).fwhm; near(a / c, 8, 0.25); }
  // a 3 GeV ring with 1.3 T dipoles
  { const R = M.ring(3, 1.3);
    near(R.R, 7.698, 2e-3); near(R.Ec, R.EcRule, 2e-3 * R.Ec); near(R.Ec, 7.78, 0.01);
    near(R.U0, (88.46 * 81) / R.R, 0.002 * R.U0); near(R.cone, 0.1703, 2e-4); }
};
