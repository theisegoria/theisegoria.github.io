// Scattering theory: an RK4-integrated Coulomb orbit reproduces theta = 2 atan(d/2b), r_min and, by differentiating b(theta),
// Rutherford's (d/4)^2/sin^4(theta/2); the drawn hyperbola leaves at the same angle and conserves energy; the simulated beam
// histogram matches the cross-section; the spherical Bessel routine matches closed forms; the hard sphere goes to 4 pi a^2 at
// low energy and towards 2 pi a^2 as (ka)^(-2/3) at high energy; the square-well s-wave obeys tan(ka + delta0) = (k/K) tan Ka and
// agrees with a direct numerical integration of the radial equation (also for l = 1); the optical theorem and the angular
// integral of |f|^2 both equal the partial-wave sum; Levinson's theorem delta_l(0) = n_l pi holds across the thresholds; the low
// energy cross-section is 4 pi a_s^2; the p-wave resonance reaches the unitarity ceiling; the uniform-sphere form factor has its
// first zero at x = 4.4934, matches its numerical Fourier transform and gives F ~ 1 - q^2 <r^2>/6; the numerical Born integral
// of a Yukawa potential matches -V0/(mu^2 + q^2) and tends to the Rutherford amplitude as mu -> 0.
module.exports = (M, { ok, near }) => {
  const PI = Math.PI, DEG = PI / 180;
  // 1. orbits
  for (const [b, d] of [[0.2, 1], [0.5, 1], [1, 1], [3, 1], [10, 1], [7.5, 29.5]]) {
    const o = M.integrateOrbit(b, d);
    near(o.theta, M.ruthTheta(b, d), 1e-6); near(o.rmin, M.ruthRmin(b, d), 1e-4 * M.ruthRmin(b, d)); near(o.energy, 1, 1e-7);
    near(M.ruthB(o.theta, d), b, 1e-5 * Math.max(1, b));
  }
  for (const b of [0.3, 1, 2.5]) {
    const d = 1, h = 1e-3, t1 = M.integrateOrbit(b - h, d).theta, t2 = M.integrateOrbit(b + h, d).theta, th = M.integrateOrbit(b, d).theta;
    near((b / Math.sin(th)) * Math.abs((2 * h) / (t2 - t1)) / M.ruthDsdo(th, d), 1, 1e-5);
  }
  near(M.ruthTheta(0.5, 1), PI / 2, 1e-12); near(M.ruthRmin(0, 2), 2, 1e-12);
  // the drawn hyperbola: last segment points along theta, energy (1 - d/r) v^2 ... the point at r = Rout lies on the orbit
  { const d = 29.55, b = 15, o = M.ruthOrbit(b, d, 75, 1e5, 2000), p = o.pts, a = p[p.length - 2], e = p[p.length - 1];
    near(Math.atan2(e[1] - a[1], e[0] - a[0]), M.ruthTheta(b, d), 2e-3); near(Math.atan2(p[1][1] - p[0][1], p[1][0] - p[0][0]), 0, 0.05);
    let rmin = Infinity; for (const q of p) rmin = Math.min(rmin, Math.hypot(...q)); near(rmin, M.ruthRmin(b, d), 1e-3 * rmin); near(p[0][0], -75, 1e-6); }
  // the simulated beam: fraction beyond 90 degrees = (d/2)^2 / bmax^2
  { const d = 2, ang = M.beamAngles(d, 6 * d, 40000); let n = 0; for (const t of ang) if (t > PI / 2) n++; const exp = 40000 / 144; ok(Math.abs(n - exp) < 4 * Math.sqrt(exp), 'beam back-scattered fraction within 4 sigma'); }
  // 2. Bessel functions
  for (const x of [0.05, 0.7, 2.3, 9.1, 40]) {
    const B = M.sphBessel(30, x);
    near(B.j[0], Math.sin(x) / x, 1e-12); near(B.j[1], M.jl(1, x), 1e-10); near(B.j[2], M.jl(2, x), 1e-9); near(B.y[2], M.yl(2, x), 1e-9 * Math.max(1, Math.abs(B.y[2])));
    // Wronskian j_l y_{l-1} - j_{l-1} y_l = 1/x^2
    for (const l of [1, 5, 12, 25]) near((B.j[l] * B.y[l - 1] - B.j[l - 1] * B.y[l]) * x * x, 1, 1e-8);
  }
  // 3. hard sphere
  near(M.sigmaTotal(0.001, Infinity).sigma / PI, 4, 1e-5); near(M.sigmaTotal(0.05, Infinity).sigma / (4 * PI), 1 - 0.05 ** 2 / 3, 2e-4);
  near(M.delta(0, 0.8, Infinity), -0.8, 1e-12);
  { const c = M.deltaCurve(0, Infinity, 5, 500); near(c[c.length - 1][1], -5, 1e-9); const c1 = M.deltaCurve(1, Infinity, 5, 500); near(c1[c1.length - 1][1], -5 + Math.atan(5), 1e-9); }
  { const s1 = M.sigmaTotal(100, Infinity).sigma / PI - 2, s2 = M.sigmaTotal(400, Infinity).sigma / PI - 2;
    ok(s2 > 0 && s2 < 0.05, 'hard sphere approaches 2 pi a^2'); near(s1 / s2, 4 ** (2 / 3), 0.05); }
  // 4. square well s-wave and a direct integration of u'' = (l(l+1)/r^2 - g^2 - k^2) u
  const integ = (l, k, g) => {
    let inside = true; const f = (r) => (r > 0 ? l * (l + 1) / (r * r) : 0) - (inside ? g * g : 0) - k * k;
    let r = 0, u = 0, du = l === 0 ? 1 : 0; const R = 1 + 8 / k, N1 = 40000, h1 = 1 / N1;
    if (l > 0) { r = 1e-3; u = r ** (l + 1) * (1 - ((g * g + k * k) * r * r) / (2 * (2 * l + 3))); du = (l + 1) * r ** l; }
    const steps = Math.round((1 - r) / h1); let h = (1 - r) / steps, i = 0;
    while (r < R - 1e-12) { if (i === steps) { h = 1e-4; inside = false; r = 1; } i++; if (r === 0) { /* RK4 is fine at r = 0 for l = 0 since f(0) is multiplied by u = 0 */ } const k1 = [du, f(r) * u], k2 = [du + 0.5 * h * k1[1], f(r + 0.5 * h) * (u + 0.5 * h * k1[0])], k3 = [du + 0.5 * h * k2[1], f(r + 0.5 * h) * (u + 0.5 * h * k2[0])], k4 = [du + h * k3[1], f(r + h) * (u + h * k3[0])];
      u += (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); du += (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]); r += h; }
    // match u = A k r (cos d j_l - sin d y_l) at r using u and u'
    const jj = M.jl(l, k * r), yy = M.yl(l, k * r), e = 1e-6, dj = (M.jl(l, k * (r + e)) * (r + e) - M.jl(l, k * (r - e)) * (r - e)) / (2 * e), dy = (M.yl(l, k * (r + e)) * (r + e) - M.yl(l, k * (r - e)) * (r - e)) / (2 * e);
    // u/u' = (cos j r - sin y r)/(cos dj - sin dy)  ->  tan d = (u dj - du r jj)/(u dy - du r yy)
    return Math.atan((u * dj - du * r * jj) / (u * dy - du * r * yy));
  };
  for (const [k, g] of [[0.5, 1.2], [1, 3], [0.2, 2], [2.5, 5.5]]) {
    const d0 = M.delta(0, k, g), K = Math.hypot(k, g); near(Math.tan(k + d0), (k / K) * Math.tan(K), 1e-9 * Math.max(1, Math.abs(Math.tan(K))));
    near(M.phaseShifts(k, g, 3)[0], d0, 1e-9); near(M.phaseShifts(k, g, 3)[2], M.delta(2, k, g), 1e-8);
    near(Math.tan(integ(0, k, g)), Math.tan(d0), 2e-5 * Math.max(1, Math.abs(Math.tan(d0))));
    near(Math.tan(integ(1, k, g)), Math.tan(M.delta(1, k, g)), 2e-5 * Math.max(1, Math.abs(Math.tan(M.delta(1, k, g)))));
  }
  // 5. optical theorem and the angular integral of |f|^2
  for (const [k, g] of [[0.7, 2.2], [2.3, 4.1], [1.5, Infinity]]) {
    const S = M.sigmaTotal(k, g), f0 = M.amplitude(k, S.delta, 0); near(((4 * PI) / k) * f0[1], S.sigma, 1e-10 * S.sigma);
    let s = 0; const n = 4000; for (let i = 0; i < n; i++) { const th = ((i + 0.5) / n) * PI, f = M.amplitude(k, S.delta, th); s += (f[0] ** 2 + f[1] ** 2) * Math.sin(th) * (PI / n); }
    near(2 * PI * s, S.sigma, 1e-5 * S.sigma);
  }
  // 6. Levinson's theorem: delta_l(0+) = n_l pi
  for (const g of [0.8, 1.4, 1.8, 2.9, 3.4, 4.3, 4.7, 6.5]) for (const l of [0, 1, 2]) {
    const c = M.deltaCurve(l, g, 1, 2000), d0 = c[0][1]; near(d0 / PI, M.boundCount(l, g), l === 0 ? 0.03 : 1e-3); near(c[c.length - 1][0], 1, 1e-12);
  }
  // low energy: sigma -> 4 pi a_s^2, a_s = 1 - tan g / g
  for (const g of [0.6, 1, 2.2, 4]) { const as = 1 - Math.tan(g) / g; near(M.sigmaTotal(1e-3, g).sigma / (4 * PI * as * as), 1, 2e-3); }
  // the p-wave resonance below g = pi reaches the unitarity ceiling 12 pi / k^2
  { const c = M.deltaCurve(1, 3, 2, 4000); let kr = 0; for (let i = 1; i < c.length; i++) if (c[i - 1][1] < PI / 2 && c[i][1] >= PI / 2) kr = c[i][0];
    ok(kr > 0.55 && kr < 0.65, 'p-wave resonance near ka = 0.59'); near(M.sigmaTotal(kr, 3).parts[1] / ((12 * PI) / (kr * kr)), 1, 2e-3); }
  // 7. form factors
  { let lo = 4, hi = 5; for (let i = 0; i < 60; i++) { const m = 0.5 * (lo + hi); if (M.ffUniform(m, 1) > 0) lo = m; else hi = m; } near(lo, 4.493409457909064, 1e-9);
    const z = M.ffZeros(M.formFactor(0, 7).F, 3); near(z[0] * 7, 4.493409457909064, 1e-7); near(z[1] * 7, 7.725251836937707, 1e-7); }
  for (const q of [0.2, 0.7, 1.4]) { const tab = { r: [], w: [], m0: 0 }, R = 5, n = 2000, h = R / n; for (let i = 0; i <= n; i++) { tab.r.push(i * h); tab.w.push((h / 3) * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2)); } tab.m0 = tab.r.reduce((s, r, i) => s + tab.w[i] * r * r, 0); near(M.ffFermi(q, tab), M.ffUniform(q, R), 1e-7); }
  for (const s of [0, 1, 2]) { const F = M.formFactor(s, 6), q = 0.01; near((1 - F.F(q)) / (q * q / 6), F.rms ** 2, 2e-3 * F.rms ** 2); }
  near(M.formFactor(1, 6.38).rms, 5.33, 0.01);
  // 8. Born approximation: Yukawa by quadrature, and the Rutherford limit with q = 2k sin(theta/2)
  for (const [q, mu] of [[0.5, 1], [1.3, 0.4], [2, 2]]) near(M.bornRadial((r) => (2.5 * Math.exp(-mu * r)) / r, q, 60 / mu), M.bornYukawa(q, 2.5, mu), 1e-6);
  { const kw = 1.7, kc = 3.1, d = kc / (kw * kw);   // V = kc / r, E = kw^2 (hbar^2/2m = 1)
    for (const th of [0.3, 1, 2.5]) { const q = 2 * kw * Math.sin(th / 2), f = M.bornYukawa(q, kc, 1e-5); near((f * f) / M.ruthDsdo(th, d), 1, 1e-8);
      near(M.bornRadial((r) => (kc * Math.exp(-0.01 * r)) / r, q, 3000, 300000) / (-kc / (q * q)), 1, 2e-3 + (0.01 / q) ** 2 * 2); } }
  near(M.mottPerZ2(PI / 2, 450) / (((M.KE / 900) ** 2 * 0.5) / 0.25), 1, 1e-12);
};
