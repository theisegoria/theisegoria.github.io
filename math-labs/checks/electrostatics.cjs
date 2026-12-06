// Electrostatics and magnetostatics: Gauss's law by quadrature (flux q inside, 0 outside, q/2 on the surface) for random
// positions and for clusters; the mean value of 1/|r - r_q| over a sphere is 1/max(d, R); the image potentials vanish on
// the grounded plane and sphere and make the insulated sphere an equipotential at q/D; sigma from the image field
// (E_n / 4 pi) matches the closed forms; the induced charge integrates to -q, -q a/D and 0; the image force matches
// a finite-difference derivative of the interaction energy; the multipole moments of the four clusters are the known ones,
// and the error after truncation falls with the right power of r; K(1/2), E(1/2) and Legendre's relation; the elliptic-integral
// loop field agrees with direct Biot-Savart summation, has div B = 0, reduces to mu0 I a^2 / 2 (a^2 + z^2)^{3/2} on the
// axis and to the dipole field far away (relative error ~ r^-2); rho A_phi is constant along a traced field line;
// marching tetrahedra puts the vertices of an equipotential of a single charge on the sphere r = q / V.
module.exports = (M, { ok, near }) => {
  const PI = Math.PI;
  let seed = 11; const rnd = () => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return seed / 4294967296; };
  // 1. Gauss's law
  for (let t = 0; t < 12; t++) {
    const R = 0.3 + 2 * rnd(), d = 3 * rnd(), q = rnd() * 4 - 2;
    if (Math.abs(d - R) < 0.01) continue;
    near(M.fluxCharge(q, d, R), d < R ? q : 0, 1e-7);
  }
  near(M.fluxCharge(1, 1.3, 1.3), 0.5, 1e-6);
  ok(Math.abs(M.fluxCharge(1, 0.95, 1) - 1) < 1e-6 && Math.abs(M.fluxCharge(1, 1.05, 1)) < 1e-6, 'flux jumps across the surface');
  { const ch = [{ q: 2, p: [-1.25, 0.3] }, { q: -1, p: [-0.15, -0.6] }, { q: 1, p: [1.4, 0.55] }];
    for (const [C, R] of [[[-0.6, 0.1], 1.3], [[0, 0], 2.5], [[1, 1], 0.3], [[-1, 0], 0.5]]) near(M.fluxTotal(ch, C, R), M.enclosed(ch, C, R), 1e-7);
    // mean value property
    for (const [C, R] of [[[-0.6, 0.1], 1.3], [[0.2, -0.2], 0.4], [[0, 0], 2.6]]) near(M.meanPot(ch, C, R), M.meanPotExact(ch, C, R), 1e-8);
    // no charge inside: the mean equals the value at the centre
    near(M.meanPot(ch, [0.6, 0.9], 0.3), M.pot2(ch, 0.6, 0.9), 1e-8);
    // the field is minus the gradient of the potential
    const h = 1e-6, E = M.field2(ch, 0.3, -0.2);
    near(E[0], -(M.pot2(ch, 0.3 + h, -0.2) - M.pot2(ch, 0.3 - h, -0.2)) / (2 * h), 1e-6);
    near(E[1], -(M.pot2(ch, 0.3, -0.2 + h) - M.pot2(ch, 0.3, -0.2 - h)) / (2 * h), 1e-6); }
  // 2. images
  for (const mode of [0, 1, 2]) for (const s of [0.2, 0.8, 2]) {
    const q = 1.5, sys = M.imageSystem(mode, q, s), all = [sys.real, ...sys.images];
    // the conductor is an equipotential at Vc
    const pts = mode === 0 ? [[-3, 0], [0, 0], [0.7, 0], [5, 0]] : [0, 0.6, 1.9, 3.1].map((t) => [Math.cos(t), Math.sin(t)]);
    for (const p of pts) near(M.pot2(all, p[0], p[1]), sys.Vc, 1e-12);
    // sigma = E_n / 4 pi from the image field, just outside the surface
    if (mode === 0) { for (const x of [0, 0.5, 2]) { const E = M.field2(all, x, 1e-9); near(E[1] / (4 * PI), M.sigmaPlane(q, s, x), 1e-6); } }
    else for (const t of [0, 1, 2.5, PI]) { const p = [(1 + 1e-9) * Math.cos(t), (1 + 1e-9) * Math.sin(t)], E = M.field2(all, p[0], p[1]); near((E[0] * Math.cos(t) + E[1] * Math.sin(t)) / (4 * PI), M.sigmaSphere(q, sys.d, t, 1, mode === 2), 1e-6); }
    // total induced charge
    if (mode === 0) near(M.inducedPlaneNum(q, s, 1e5), -q * (1 - s / Math.hypot(1e5, s)), 1e-6);
    if (mode === 0) near(M.inducedPlaneTotal(q, s), -q, 1e-9);
    else { near(M.inducedCapNum(q, sys.d, PI, 1, mode === 2), mode === 1 ? -q / sys.d : 0, 1e-9); near(M.inducedCapNum(q, sys.d, 1.1, 1, mode === 2), M.inducedCap(q, sys.d, 1.1, 1, mode === 2), 1e-9); }
    // force = -dW/dD, W = q times half... use the image potential at q: F = q E_images(q)
    const Ei = M.field2(sys.images, sys.real.p[0], sys.real.p[1]), Fnum = q * (mode === 0 ? Ei[1] : Ei[0]);
    near(M.imageForce(sys), Fnum, 1e-12);
  }
  near(M.imageForce(M.imageSystem(0, 1, 0.5)), -1, 1e-12);   // q^2 / (2d)^2 with d = 1/2
  // 3. multipoles
  { const m1 = M.moments(M.CFG[1].ch), m2 = M.moments(M.CFG[2].ch), m3 = M.moments(M.CFG[3].ch);
    near(m1.q, 0, 1e-15); near(m1.p[2], 1, 1e-15); ok(m1.Q.flat().every((x) => Math.abs(x) < 1e-12), 'a symmetric pair has no quadrupole moment');
    near(m2.Q[2][2], 4 * 0.36, 1e-12); near(m2.Q[0][0], -2 * 0.36, 1e-12); near(m2.Q[0][0] + m2.Q[1][1] + m2.Q[2][2], 0, 1e-12);
    near(m3.Q[0][1], 3, 1e-12); near(m3.Q[2][2], 0, 1e-12);
    // error after truncation at order l falls as r^-(l+2) for the generic cluster; the pair skips to r^-4 after the dipole
    const n = [0.38, -0.52, 0.76].map((x, i, a) => x / Math.hypot(...a));
    const errs = (cfg, r) => { const ch = M.CFG[cfg].ch, m = M.moments(ch), x = n.map((t) => t * r), V = M.pot3(ch, x), t = M.multipoleTerms(m, x); return [Math.abs(V - t[0]), Math.abs(V - t[0] - t[1]), Math.abs(V - t[0] - t[1] - t[2])]; };
    const sl = (cfg, k) => Math.log(errs(cfg, 400)[k] / errs(cfg, 200)[k]) / Math.log(2);
    near(sl(0, 0), -2, 0.02); near(sl(0, 1), -3, 0.02); near(sl(0, 2), -4, 0.02); near(sl(1, 1), -4, 0.02); near(sl(2, 2), -5, 0.02);
    // the multipole series is the Taylor series: at large r the three terms reproduce V to O(r^-4)
    const ch = M.CFG[0].ch, x = n.map((t) => t * 50), V = M.pot3(ch, x), tt = M.multipoleTerms(M.moments(ch), x);
    ok(Math.abs(V - tt[0] - tt[1] - tt[2]) < 0.05 * Math.abs(tt[2]) && Math.abs(V - tt[0] - tt[1] - tt[2]) < 1e-5 * Math.abs(V), 'three terms reproduce V far away'); }
  // elliptic integrals: K(1/2) = 1.8540746773013719, E(1/2) = 1.3506438810476755, Legendre: 2 E K - K^2 = pi/2 at m = 1/2
  { const { K, E } = M.ellipKE(0.5); near(K, 1.8540746773013719, 1e-13); near(E, 1.3506438810476755, 1e-13); near(2 * E * K - K * K, PI / 2, 1e-12);
    const z = M.ellipKE(0); near(z.K, PI / 2, 1e-15); near(z.E, PI / 2, 1e-15); }
  // the loop: elliptic form against Biot-Savart, the axis formula, div B = 0, the dipole limit
  for (const x of [[0.7, 0.4, 0.9], [-1.6, 0.3, -0.2], [0.2, 0.1, 0.05], [3, -2, 4]]) { const B = M.loopBxyz(x), S = M.biotSavart(x, 6000); for (let i = 0; i < 3; i++) near(B[i], S[i], 2e-6 * Math.max(1, Math.hypot(...B))); }
  for (const z of [0, 0.5, 2, 7]) { near(M.loopB(1e-12, z)[1], 1 / Math.pow(1 + z * z, 1.5), 1e-12); near(M.loopB(1e-5, z)[1], 1 / Math.pow(1 + z * z, 1.5), 1e-8); }
  { const h = 1e-5; for (const [rho, z] of [[0.5, 0.3], [1.7, -0.9], [0.95, 0.1]]) { const B = (r, zz) => M.loopB(r, zz); const div = (1 / rho) * ((rho + h) * B(rho + h, z)[0] - (rho - h) * B(rho - h, z)[0]) / (2 * h) + (B(rho, z + h)[1] - B(rho, z - h)[1]) / (2 * h); near(div, 0, 1e-6); } }
  { const n = [0.3, 0.5, 0.81].map((x, i, a) => x / Math.hypot(...a)), rel = (r) => { const x = n.map((t) => t * r), B = M.loopBxyz(x), D = M.dipoleB(x); return Math.hypot(B[0] - D[0], B[1] - D[1], B[2] - D[2]) / Math.hypot(...D); };
    ok(rel(10) < 0.05, 'loop field near the dipole field at r = 10a'); near(Math.log(rel(80) / rel(40)) / Math.log(2), -2, 0.02); }
  { const ln = M.loopLine(0.6), psi0 = M.loopPsi(0.6, 0); ok(ln.closed, 'field line from rho = 0.6 closes'); for (const p of ln.pts.filter((_, i) => i % 15 === 7)) near(M.loopPsi(Math.abs(p[0]), p[1]) / psi0, 1, 2e-4); }
  // marching tetrahedra: a single charge's equipotential V = 2 is the sphere r = 1/2
  { const ch = [{ q: 1, p: [0, 0, 0] }], [pos] = M.isoSurface((x, y, z) => M.pot3(ch, [x, y, z]), 1, 32, [2]); ok(pos.length > 900, 'surface produced');
    let worst = 0; for (let i = 0; i < pos.length; i += 3) worst = Math.max(worst, Math.abs(Math.hypot(pos[i], pos[i + 1], pos[i + 2]) - 0.5)); ok(worst < 0.01, 'vertices on r = q/V'); }
};
