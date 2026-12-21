// Galaxies and dark matter: the Bessel fits match tabulated values; Freeman's exponential disk peaks at 2.15 Rd with
// v^2 = 0.3870 G Md / Rd and turns Keplerian far out; the enclosed disk mass tends to Md; the isothermal halo tends to vinf
// and its v^2 r / G equals the mass of its density law. The N-body cluster conserves energy, relaxes to 2K/|W| near 1, and the
// projected virial estimator recovers the true mass to about 20 percent. Lens images satisfy the lens equation, the point-lens
// magnifications obey mu+ + mu- = A and mu+ - |mu-| = 1, and theta_E for 1e12 Msun at 1 and 2 Gpc is about 2 arcsec.
module.exports = (M, { ok, near }) => {
  near(M.besI0(1), 1.2660658778, 2e-7); near(M.besI1(1), 0.5651591040, 2e-7); near(M.besK0(1), 0.4210244382, 2e-7); near(M.besK1(1), 0.6019072302, 2e-7);
  near(M.besK0(5), 0.0036910983, 1e-8); near(M.besI0(5), 27.239871824, 2e-5);
  { let b = [0, 0]; for (let R = 0.5; R < 5; R += 0.0005) { const v = M.diskV2(R, 1, 1); if (v > b[1]) b = [R, v]; } near(b[0], 2.15, 0.01); near(b[1] / M.GK, 0.3870, 0.0005); }
  near((M.diskV2(60, 1, 1) * 60) / M.GK, 1, 0.005);
  near(M.diskMass(40, 1, 1), 1, 1e-12); near(M.diskMass(1, 1, 1), 1 - 2 / Math.E, 1e-12);
  near(Math.sqrt(M.haloV2(2000, 200, 4)), 200, 0.7);
  { // halo: v^2 r / G equals the integral of 4 pi r^2 rho
    const vh = 180, rc = 5, r0 = 12, rho0 = M.haloRho0(vh, rc); let m = 0; const n = 20000;
    for (let i = 0; i < n; i++) { const r = ((i + 0.5) * r0) / n; m += (4 * Math.PI * r * r * rho0) / (1 + (r / rc) ** 2) * (r0 / n); }
    near(m / M.dynMass(r0, Math.sqrt(M.haloV2(r0, vh, rc))), 1, 1e-6);
  }
  near(M.periodMyr(8, 220), 223.4, 0.5);
  // N-body cluster
  for (const q of [0.3, 1]) {
    const c = M.cluster(q, 1), f0 = c.frames[0], fl = c.frames[c.frames.length - 1];
    near(f0.Q, q, 1e-9); near(fl.E / f0.E, 1, 1e-3);
    let Q = 0, Mv = 0, k = 0; for (const f of c.frames) if (f.t > 8) { Q += f.Q; Mv += f.Mest; k++; }
    near(Q / k, 1, 0.1); near(Mv / k, 1, 0.2);
  }
  { const c = M.cluster(0.3, 1); ok(c.frames.slice(0, 20).some((f) => f.Q > 1.3), 'a cold cluster overshoots during collapse'); }
  // lensing
  for (const model of [0, 1]) for (const b of [0.1, 0.5, 0.9, 1.6]) {
    for (const im of M.images(model, b)) { const [ax] = M.deflect(model, im.th, 0); near(im.th - ax, b, 1e-12); }
    near(M.images(model, b).reduce((s, im) => s + Math.abs(im.mu), 0), M.totalMag(model, b), 1e-12);
  }
  for (const b of [0.2, 1, 3]) { const [p, m] = M.images(0, b); near(p.mu - m.mu, 1, 1e-12); }
  near(M.totalMag(0, 1), 3 / Math.sqrt(5), 1e-12);
  near((M.thetaE(1e12, 1e9, 2e9, 1e9) * 180 * 3600) / Math.PI, 2.018, 0.005);
  near(M.ringMass(M.thetaE(3e14, 1e9, 2e9, 1e9), 1e9, 2e9, 1e9), 3e14, 1);
};
