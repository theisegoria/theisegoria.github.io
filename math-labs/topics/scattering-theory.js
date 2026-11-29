'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  // numbers for TeX: fixed decimals, never an exponent
  const fmt = (x, d = 3) => { if (!Number.isFinite(x)) return '\\infty'; const a = Number(x.toFixed(d)); return (a < 0 ? '-' : '') + String(Math.abs(a)); };
  const sci = (x, s = 3) => { if (!Number.isFinite(x) || x === 0) return fmt(x, s); const e = Math.floor(Math.log10(Math.abs(x))); if (e >= -2 && e <= 4) return fmt(x, Math.max(0, s - 1 - e)); const m = x / 10 ** e; return `${m.toFixed(s - 1)}\\times10^{${e}}`; };

  /* ---------------- models (no DOM) ----------------
   * 1. Rutherford. A charge Z1 e of kinetic energy E is repelled by a point charge Z2 e: V = k / r, k = Z1 Z2 e^2/4 pi eps0
   *    = 1.43996 Z1 Z2 MeV fm. d = k / E is the distance of closest approach head on. With u = 1/r and phi measured from the
   *    direction of the source, the orbit is u = sin(phi)/b + d (cos(phi) - 1)/(2 b^2); it leaves at tan(phi/2) = 2b/d, so the
   *    deflection is theta = 2 atan(d / 2b), b = (d/2) cot(theta/2), r_min = d/2 + sqrt(d^2/4 + b^2) and
   *    dsigma/dOmega = (b / sin theta) |db/dtheta| = (d/4)^2 / sin^4(theta/2). integrateOrbit checks all of this by RK4.
   * 2. Partial waves. Units hbar^2/2m = 1, well radius a = 1: E = k^2, an attractive well of depth V0 = g^2 (g = K0 a).
   *    Inside, K = sqrt(k^2 + g^2); matching logarithmic derivatives at r = a gives
   *    tan delta_l = [k j_l'(k) j_l(K) - K j_l(k) j_l'(K)] / [k y_l'(k) j_l(K) - K y_l(k) j_l'(K)], which for l = 0 is
   *    tan(ka + delta_0) = (k/K) tan(Ka). The hard sphere has tan delta_l = j_l(ka)/y_l(ka). sigma = (4 pi/k^2) sum (2l+1) sin^2 delta_l.
   *    delta_l(k) is made continuous by unwrapping down from large k, where the Born value is small; Levinson's theorem
   *    delta_l(0) = n_l pi then comes out rather than going in.
   * 3. Born approximation. f(q) = -(2m/hbar^2) int V(r) sin(qr)/(qr) r^2 dr. For a charge distribution, electron scattering
   *    is the point-charge (Mott) cross-section times |F(q)|^2, F(q) = (4 pi/Z q) int rho(r) r sin(qr) dr. Uniform sphere:
   *    F = 3 j_1(qR)/(qR), first zero qR = 4.4934. Fermi distribution rho = 1/(1 + exp((r - c)/a)): numerical. Gaussian with the
   *    same rms radius: F = exp(-q^2 <r^2>/6). Yukawa V0 e^{-mu r}/r: f = -V0 / (mu^2 + q^2) (2m/hbar^2 = 1), Rutherford as mu -> 0. */
  const KE = 1.439964;          // e^2 / 4 pi eps0 in MeV fm
  const HBARC = 197.3269804;    // MeV fm
  const ruthTheta = (b, d) => 2 * Math.atan2(d, 2 * b);
  const ruthB = (th, d) => (d / 2) / Math.tan(th / 2);
  const ruthRmin = (b, d) => d / 2 + Math.sqrt((d * d) / 4 + b * b);
  const ruthDsdo = (th, d) => (d / 4) ** 2 / Math.sin(th / 2) ** 4;
  // the exact orbit in its plane: beam along +x, impact offset along +y; from x = -X to radius Rout
  function ruthOrbit(b, d, X, Rout, n = 220) {
    if (b < 1e-6 * d) { const pts = []; for (let i = 0; i <= n; i++) { const s = i / n, x = s < 0.5 ? -X + (X - d) * (s / 0.5) : -d - (Rout - d) * ((s - 0.5) / 0.5); pts.push([x, 0]); } return { pts, theta: PI }; }
    const u = (p) => Math.sin(p) / b + (d * (Math.cos(p) - 1)) / (2 * b * b);
    const phiOut = 2 * Math.atan2(2 * b, d), pPeri = phiOut / 2;
    const bis = (f, lo, hi) => { let flo = f(lo); for (let i = 0; i < 90; i++) { const m = 0.5 * (lo + hi), fm = f(m); if (fm * flo > 0) { lo = m; flo = fm; } else hi = m; } return 0.5 * (lo + hi); };
    const xAt = (p) => -Math.cos(p) / u(p);
    let p0 = 1e-9, p1 = phiOut - 1e-9;
    if (xAt(pPeri) > -X) p0 = bis((p) => xAt(p) + X, 1e-9, pPeri); else p0 = pPeri;
    if (1 / u(pPeri) < Rout) p1 = bis((p) => 1 / u(p) - Rout, pPeri, phiOut - 1e-12); else p1 = pPeri;
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, w = 0.5 - 0.5 * Math.cos(PI * s), p = p0 + (p1 - p0) * (0.35 * s + 0.65 * w), r = 1 / u(p);
      pts.push([-r * Math.cos(p), r * Math.sin(p)]);
    }
    return { pts, theta: PI - phiOut };
  }
  // RK4 integration of the orbit (mass 2, speed 1 at infinity, so E = 1 and the force is d / r^2)
  function integrateOrbit(b, d, R0) {
    R0 = R0 || 2e4 * Math.max(b, d);
    const s = Math.sqrt(1 - d / R0);
    let x = -Math.sqrt(R0 * R0 - (b / s) ** 2), y = b / s, vx = s, vy = 0, rmin = Infinity, steps = 0;
    const acc = (px, py) => { const r = Math.hypot(px, py), c = d / (2 * r * r * r); return [c * px, c * py]; };
    for (;;) {
      const r = Math.hypot(x, y); rmin = Math.min(rmin, r);
      if ((x > 0 || vx < 0) && r > R0 && steps > 10) break;
      const h = 0.002 * Math.max(0.02 * Math.max(d, b), r);
      const [a1x, a1y] = acc(x, y);
      const v2x = vx + 0.5 * h * a1x, v2y = vy + 0.5 * h * a1y, [a2x, a2y] = acc(x + 0.5 * h * vx, y + 0.5 * h * vy);
      const v3x = vx + 0.5 * h * a2x, v3y = vy + 0.5 * h * a2y, [a3x, a3y] = acc(x + 0.5 * h * v2x, y + 0.5 * h * v2y);
      const v4x = vx + h * a3x, v4y = vy + h * a3y, [a4x, a4y] = acc(x + h * v3x, y + h * v3y);
      x += (h / 6) * (vx + 2 * v2x + 2 * v3x + v4x); y += (h / 6) * (vy + 2 * v2y + 2 * v3y + v4y);
      vx += (h / 6) * (a1x + 2 * a2x + 2 * a3x + a4x); vy += (h / 6) * (a1y + 2 * a2y + 2 * a3y + a4y);
      if (++steps > 2e6) break;
    }
    return { theta: Math.atan2(vy, vx), rmin, energy: vx * vx + vy * vy + d / Math.hypot(x, y), steps };
  }
  // a beam spread uniformly over a disc of radius bmax: deflection angles (deterministic generator, Poisson statistics)
  function beamAngles(d, bmax, N, seed = 12345) {
    let s = seed >>> 0; const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return (s + 0.5) / 4294967296; };
    const out = new Float64Array(N);
    for (let i = 0; i < N; i++) out[i] = ruthTheta(bmax * Math.sqrt(rnd()), d);
    return out;
  }
  const nucRadius = (A) => 1.2 * Math.cbrt(A);

  /* spherical Bessel functions j_l, y_l for l = 0..Lmax (Miller's downward recurrence for j, upward for y) */
  function sphBessel(Lmax, x) {
    const j = new Float64Array(Lmax + 2), y = new Float64Array(Lmax + 2), s = Math.sin(x), c = Math.cos(x);
    y[0] = -c / x; y[1] = -c / (x * x) - s / x;
    for (let l = 1; l <= Lmax; l++) y[l + 1] = ((2 * l + 1) / x) * y[l] - y[l - 1];
    const top = Math.max(Lmax + 2, Math.ceil(x)) + 20 + Math.ceil(Math.sqrt(40 * Math.max(Lmax, x, 1))), t = new Float64Array(top + 2);
    t[top] = 1e-300;
    for (let l = top; l >= 1; l--) { t[l - 1] = ((2 * l + 1) / x) * t[l] - t[l + 1]; if (Math.abs(t[l - 1]) > 1e250) for (let m = l - 1; m <= top; m++) t[m] *= 1e-250; }
    const j0 = x < 1e-4 ? 1 - (x * x) / 6 : s / x, j1 = x < 1e-3 ? x / 3 - (x * x * x) / 30 : s / (x * x) - c / x;
    const sc = Math.abs(j0) > Math.abs(j1) ? j0 / t[0] : j1 / t[1];
    for (let l = 0; l <= Lmax + 1; l++) j[l] = t[l] * sc;
    return { j, y };
  }
  // closed forms for l <= 2 (fast, used for the curves), with series for small arguments
  function jl(l, x) {
    if (x < 0.12) { const df = [1, 3, 15][l], x2 = x * x; return (x ** l / df) * (1 - x2 / (2 * (2 * l + 3)) + (x2 * x2) / (8 * (2 * l + 3) * (2 * l + 5))); }
    const s = Math.sin(x), c = Math.cos(x);
    return l === 0 ? s / x : l === 1 ? s / (x * x) - c / x : (3 / (x * x) - 1) * (s / x) - (3 * c) / (x * x);
  }
  function yl(l, x) { const s = Math.sin(x), c = Math.cos(x); return l === 0 ? -c / x : l === 1 ? -c / (x * x) - s / x : (-3 / (x * x) + 1) * (c / x) - (3 * s) / (x * x); }
  const jlp = (l, x) => (l === 0 ? -jl(1, x) : jl(l - 1, x) - ((l + 1) / x) * jl(l, x));
  const ylp = (l, x) => (l === 0 ? -yl(1, x) : yl(l - 1, x) - ((l + 1) / x) * yl(l, x));
  // principal value of delta_l for l <= 2; g = Infinity is the hard sphere
  function delta(l, k, g) {
    if (!Number.isFinite(g)) return Math.atan(jl(l, k) / yl(l, k));
    const K = Math.hypot(k, g), num = k * jlp(l, k) * jl(l, K) - K * jl(l, k) * jlp(l, K), den = k * ylp(l, k) * jl(l, K) - K * yl(l, k) * jlp(l, K);
    return Math.atan(num / den);
  }
  // all phase shifts up to Lmax (principal values)
  function phaseShifts(k, g, Lmax) {
    const out = new Float64Array(Lmax + 1), A = sphBessel(Lmax + 1, k);
    const d1 = (B, l, x) => (l === 0 ? -B.j[1] : B.j[l - 1] - ((l + 1) / x) * B.j[l]);
    const d2 = (B, l, x) => (l === 0 ? -B.y[1] : B.y[l - 1] - ((l + 1) / x) * B.y[l]);
    if (!Number.isFinite(g)) { for (let l = 0; l <= Lmax; l++) out[l] = Math.atan(A.j[l] / A.y[l]); return out; }
    const K = Math.hypot(k, g), B = sphBessel(Lmax + 1, K);
    for (let l = 0; l <= Lmax; l++) { const Jd = d1(B, l, K); out[l] = Math.atan((k * d1(A, l, k) * B.j[l] - K * A.j[l] * Jd) / (k * d2(A, l, k) * B.j[l] - K * A.y[l] * Jd)); }
    return out;
  }
  const lmaxFor = (k, g) => Math.ceil(Number.isFinite(g) ? Math.hypot(k, g) : k) + 12;
  function sigmaTotal(k, g, Lmax) {
    const LL = Lmax ?? lmaxFor(k, g), dl = phaseShifts(k, g, LL), parts = []; let s = 0;
    for (let l = 0; l <= LL; l++) { const t = ((4 * PI) / (k * k)) * (2 * l + 1) * Math.sin(dl[l]) ** 2; parts.push(t); s += t; }
    return { sigma: s, parts, delta: dl };
  }
  // scattering amplitude f(theta) = (1/k) sum (2l+1) e^{i delta} sin(delta) P_l(cos theta), as [re, im]
  function amplitude(k, dl, th) {
    const x = Math.cos(th); let p0 = 1, p1 = x, re = 0, im = 0;
    for (let l = 0; l < dl.length; l++) {
      const P = l === 0 ? 1 : l === 1 ? x : p1, sd = Math.sin(dl[l]), w = (2 * l + 1) * sd;
      re += w * Math.cos(dl[l]) * P; im += w * sd * P;
      if (l >= 1) { const pn = ((2 * l + 1) * x * p1 - l * p0) / (l + 1); p0 = p1; p1 = pn; }
    }
    return [re / k, im / k];
  }
  // continuous delta_l(k) on [0, kmax], unwrapped from k = 80 downwards
  function deltaCurve(l, g, kmax, n) {
    if (!Number.isFinite(g)) {   // the hard sphere has no well: follow it up from k -> 0, where every delta_l -> 0
      let prev = 0, off = 0; const out = [];
      for (let i = 1; i <= n; i++) { const k = (i / n) * kmax, p = delta(l, k, g); while (p + off - prev > PI / 2) off -= PI; while (p + off - prev < -PI / 2) off += PI; prev = p + off; out.push([k, prev]); }
      return out;
    }
    const ks = [];
    for (let k = 80; k > kmax + 1e-9; k -= 0.02) ks.push(k);
    for (let i = n; i >= 1; i--) ks.push((i / n) * kmax);
    let prev = null, off = 0; const out = [];
    for (const k of ks) {
      const p = delta(l, k, g);
      if (prev !== null) { while (p + off - prev > PI / 2) off -= PI; while (p + off - prev < -PI / 2) off += PI; }
      prev = p + off; if (k <= kmax + 1e-9) out.push([k, prev]);
    }
    return out.reverse();
  }
  // number of bound states of angular momentum l <= 2 in the well: thresholds j_{l-1}(g) = 0 (l = 0: g = (n - 1/2) pi)
  const THRESH = [[0.5, 1.5, 2.5, 3.5].map((m) => m * PI), [1, 2, 3].map((m) => m * PI), [4.493409457909064, 7.725251836937707, 10.904121659428899]];
  const boundCount = (l, g) => (Number.isFinite(g) ? THRESH[l].filter((t) => g > t).length : 0);
  // radial wave u_l = r R_l, outside normalised to sin(kr - l pi/2 + delta)
  function radialWave(l, k, g, del) {
    const cd = Math.cos(del), sd = Math.sin(del);
    const out = (r) => k * r * (cd * jl(l, k * r) - sd * yl(l, k * r));
    if (!Number.isFinite(g)) return { out, inn: () => 0, C: 0 };
    const K = Math.hypot(k, g), u1 = out(1), du1 = k * (cd * jl(l, k) - sd * yl(l, k)) + k * k * (cd * jlp(l, k) - sd * ylp(l, k));
    const a = jl(l, K), da = jl(l, K) + K * jlp(l, K), C = (u1 * a + du1 * da) / (a * a + da * da);
    return { out, inn: (r) => C * r * jl(l, K * r), C };
  }

  /* form factors (q in 1/fm, lengths in fm) */
  const FERMI_A = 0.54;
  const ffUniform = (q, R) => { const x = q * R; return x < 1e-4 ? 1 - (x * x) / 10 : (3 * (Math.sin(x) - x * Math.cos(x))) / (x * x * x); };
  const gaussS2 = (R) => (R * R) / 5;   // sigma^2 of the Gaussian with the uniform sphere's rms radius
  const ffGauss = (q, R) => Math.exp(-(q * q * gaussS2(R)) / 2);
  function fermiTable(c, a = FERMI_A, n = 700) {
    const rmax = c + 16 * a, h = rmax / n, r = new Float64Array(n + 1), w = new Float64Array(n + 1);
    for (let i = 0; i <= n; i++) { r[i] = i * h; w[i] = (h / 3) * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) / (1 + Math.exp((r[i] - c) / a)); }
    let m0 = 0, m2 = 0; for (let i = 0; i <= n; i++) { m0 += w[i] * r[i] * r[i]; m2 += w[i] * r[i] ** 4; }
    return { r, w, m0, rms: Math.sqrt(m2 / m0) };
  }
  function ffFermi(q, tab) {
    if (q < 1e-6) return 1;
    let s = 0; for (let i = 1; i < tab.r.length; i++) s += tab.w[i] * tab.r[i] * Math.sin(q * tab.r[i]);
    return s / (q * tab.m0);
  }
  function formFactor(shape, R) {
    if (shape === 1) { const tab = fermiTable(R); return { F: (q) => ffFermi(q, tab), rms: tab.rms, rho: (r) => 1 / (1 + Math.exp((r - R) / FERMI_A)) }; }
    if (shape === 2) { const s2 = gaussS2(R); return { F: (q) => ffGauss(q, R), rms: Math.sqrt(3 * s2), rho: (r) => Math.exp(-(r * r) / (2 * s2)) }; }
    return { F: (q) => ffUniform(q, R), rms: Math.sqrt(0.6) * R, rho: (r) => (r <= R ? 1 : 0) };
  }
  // zeros of F on (0, qmax], refined by bisection
  function ffZeros(F, qmax, n = 1500) {
    const z = []; let qa = 1e-3, fa = F(qa);
    for (let i = 1; i <= n; i++) { const qb = (i / n) * qmax, fb = F(qb); if (fa * fb < 0) { let lo = qa, hi = qb, flo = fa; for (let k = 0; k < 50; k++) { const m = 0.5 * (lo + hi), fm = F(m); if (fm * flo > 0) { lo = m; flo = fm; } else hi = m; } z.push(0.5 * (lo + hi)); } qa = qb; fa = fb; }
    return z;
  }
  // Born amplitude of a central potential by quadrature: f(q) = -(1/q) int_0^rmax r V(r) sin(qr) dr  (2m/hbar^2 = 1)
  function bornRadial(V, q, rmax, n = 40000) {
    const h = rmax / n; let s = 0;
    for (let i = 1; i <= n; i++) { const r = i * h, wgt = i === n ? 1 : i % 2 ? 4 : 2; s += wgt * r * V(r) * Math.sin(q * r); }
    return -(s * h) / 3 / q;
  }
  const bornYukawa = (q, V0, mu) => -V0 / (mu * mu + q * q);
  // point-charge (Mott) cross-section per Z^2 in fm^2/sr for an ultra-relativistic electron of energy E (MeV)
  const mottPerZ2 = (th, E) => ((KE / (2 * E)) ** 2 * Math.cos(th / 2) ** 2) / Math.sin(th / 2) ** 4;

  const M = { KE, HBARC, ruthTheta, ruthB, ruthRmin, ruthDsdo, ruthOrbit, integrateOrbit, beamAngles, nucRadius, sphBessel, jl, yl, delta, phaseShifts, sigmaTotal, amplitude, deltaCurve, boundCount, radialWave, ffUniform, ffGauss, fermiTable, ffFermi, formFactor, ffZeros, bornRadial, bornYukawa, mottPerZ2, FERMI_A };
  (window.LabModels = window.LabModels || {})['scattering-theory'] = M;

  /* ================= 1. Rutherford scattering (3D) ================= */
  const TARGETS = [[79, 197, ['gold', '金']], [47, 108, ['silver', '銀']], [29, 63, ['copper', '銅']], [13, 27, ['aluminium', 'アルミニウム']]];
  const FAN_B = [0.035, 0.07, 0.12, 0.19, 0.28, 0.4, 0.55, 0.72];
  const NBEAM = 40000, SC = 3;   // scene units across the region radius

  function seedNucleus(Z, A, R) {
    // nucleons packed at random inside radius R with a minimum spacing (deterministic)
    let s = 987654321 + A; const rnd = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return s / 4294967296; };
    const pts = [], dmin = 1.55 * Math.cbrt(1) * (R / nucRadius(A));
    let tries = 0;
    while (pts.length < A && tries < 400000) {
      tries++;
      const p = [(2 * rnd() - 1) * R, (2 * rnd() - 1) * R, (2 * rnd() - 1) * R];
      if (Math.hypot(...p) > R - 0.4) continue;
      if (pts.every((q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > dmin * (tries > 200000 ? 0.85 : 1))) pts.push(p);
    }
    const isP = pts.map((_, i) => (i * Z) % A < Z);   // spread the protons evenly through the list
    return { pts, isP };
  }

  D['rutherford-orbits'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      st.anim?.stop();
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2); st.ah = L.h('div', '', st.c2);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const ti = clamp(Math.round(v.tgt), 0, 3), [Z2, A, nm] = TARGETS[ti], E = v.E, d = (KE * 2 * Z2) / E, b = v.b;
      const th = ruthTheta(b, d), rmin = b < 1e-9 ? d : ruthRmin(b, d), Rn = nucRadius(A), Rc = Rn + nucRadius(4), Rr = Math.max(75, 2.2 * d);
      const db = 0.1 * b + 0.6, th2 = ruthTheta(b + db, d);
      st.cur = { d, b, th, th2, db, Rr, Z2, A, Rn };
      L.setText(st.cap1, T(tx`Alpha particles (two protons and two neutrons each, with orange trails) fly in from the left at \(${fmt(E, 1)}\) MeV and are pushed away by a ${nm[0]} nucleus. Every path is an exact hyperbola in a plane through the beam axis; the blue fan shows one such plane, paler for larger offsets. The gold path is the one you set: it comes in along the dashed line at height \(b\) and leaves parallel to the dashed line from the nucleus, turned through \(\theta\). The particles that cross the teal ring at the entrance, between \(b\) and \(b+db\), follow the teal sheet and leave in the directions of the teal band, between \(\theta\) and \(\theta+d\theta\). The pale sphere stands for Geiger and Marsden's zinc sulphide screen. The real screen was centimetres away, where only a particle's final direction counts, so it is drawn at the edge of the frame, and each orange flash marks the final direction of one particle of the simulated beam in the next figure (that beam is \(6d\) wide, which is why nothing lands within \(${fmt((2 * Math.atan(1 / 12)) / DEG, 1)}^\circ\) of straight ahead). Drag the gold sphere to change \(b\). Nucleus, nucleons and alpha particles are drawn to scale; the frame is ${fmt(Rr, 0)} fm in radius.`, tx`アルファ粒子（陽子 2 個と中性子 2 個、オレンジの尾つき）が \(${fmt(E, 1)}\) MeV で左から飛んできて、${nm[1]}の原子核に押し返されます。どの経路もビームの軸を含む平面の中の厳密な双曲線で、青い扇はそのような平面の一つを示し、ずれが大きいほど淡い色です。金色の経路があなたの選んだもので、高さ \(b\) の破線に沿って入り、原子核から伸びる破線と平行に、\(\theta\) だけ向きを変えて出ていきます。入口の青緑の輪、つまり \(b\) と \(b+db\) の間を通る粒子は、青緑の薄い面に沿って進み、青緑の帯の向き、つまり \(\theta\) と \(\theta+d\theta\) の間へ出ていきます。淡い球はガイガーとマースデンの硫化亜鉛スクリーンを表します。実物のスクリーンは数センチメートル先にあり、そこでは粒子の最後の向きだけが効くので、ここでは枠の端に描いています。オレンジの光点ひとつひとつが、次の図の模擬ビームの粒子 1 個の最後の向きです（このビームの幅は \(6d\) なので、正面から \(${fmt((2 * Math.atan(1 / 12)) / DEG, 1)}^\circ\) 以内には何も届きません）。金色の球をドラッグすると \(b\) を変えられます。原子核、核子、アルファ粒子は正しい縮尺で、枠の半径は ${fmt(Rr, 0)} fm です。`));
      L.setText(st.cap2, T(tx`A beam of ${NBEAM.toLocaleString('en')} particles spread evenly over a disc of radius \(6d\), sorted by deflection: counts per unit solid angle (dots, with \(\pm\sqrt N\) bars) against Rutherford's \(d\sigma/d\Omega=(d/4)^2/\sin^4(\theta/2)\). The vertical axis is \(\log_{10}\) of \(d\sigma/d\Omega\) in barns per steradian. Fire the beam to watch the same particles build up as flashes on the screen.`, tx`半径 \(6d\) の円板に一様に広がる ${NBEAM.toLocaleString('en')} 個の粒子のビームを、曲がった角度で仕分けたものです。単位立体角あたりの数（点、誤差棒は \(\pm\sqrt N\)）を、ラザフォードの \(d\sigma/d\Omega=(d/4)^2/\sin^4(\theta/2)\) と比べます。縦軸は \(d\sigma/d\Omega\)（バーン毎ステラジアン）の \(\log_{10}\) です。「ビームを撃つ」を押すと、同じ粒子がスクリーン上の光点としてたまっていく様子が見られます。`));
      L.setText(st.cap3, T(tx`The deflection against the impact parameter, \(\theta=2\arctan(d/2b)\). Once \(b\) drops below \(d/2\), the particle is sent backwards. Drag the gold point.`, tx`衝突パラメーターに対する曲がる角 \(\theta=2\arctan(d/2b)\) です。\(b\) が \(d/2\) より小さくなると、粒子は後ろへはね返されます。金色の点をドラッグしてください。`));

      // histogram of the simulated beam
      st.g2.replaceChildren(); st.ah.replaceChildren();
      const bmax = 6 * d, ang = beamAngles(d, bmax, NBEAM), BW = 10, NB = 18, area = PI * bmax * bmax;
      const dOm = (i) => TAU * (Math.cos(i * BW * DEG) - Math.cos((i + 1) * BW * DEG));
      const theo = (t) => ruthDsdo(t, d) / 100;   // barn/sr
      const yTop = Math.log10(theo(12 * DEG)) + 0.9, yBot = Math.log10(theo(PI)) - 1.2;
      const hf = L.fig(st.g2, { x: [0, 180], y: [yBot, yTop], aspect: 0.5, maxH: 230, xlabel: T(tx`deflection \(\theta\) (°)`, tx`曲がる角 \(\theta\)（°）`), ylabel: tx`\(\log_{10}\) (b/sr)`, ticksX: [0, 30, 60, 90, 120, 150, 180].map((a) => [a, String(a)]) });
      hf.line(L.sample(8, 180, 300, (a) => [a, Math.log10(theo(a * DEG))]), { c: 'c1', w: 2.2 });
      hf.vline(th / DEG, { c: 'hl', dash: '4 3' });
      const drawHist = (count) => {
        hf.clear('over');
        const cnt = new Float64Array(NB);
        for (let i = 0; i < count; i++) { const k = Math.floor(ang[i] / DEG / BW); if (k >= 1 && k < NB) cnt[k]++; }
        for (let k = 1; k < NB; k++) {
          if (!cnt[k]) continue;
          const sc = area / count / dOm(k) / 100, mid = (k + 0.5) * BW, y = Math.log10(cnt[k] * sc);
          const lo = Math.log10(Math.max(cnt[k] - Math.sqrt(cnt[k]), 0.3) * sc), hi = Math.log10((cnt[k] + Math.sqrt(cnt[k])) * sc);
          hf.seg([mid, Math.max(lo, yBot)], [mid, Math.min(hi, yTop)], { c: 'c2', w: 1.6, layer: 'over' });
          hf.dot(mid, y, { c: 'c2', r: 3.6, layer: 'over' });
        }
        let back = 0; for (let i = 0; i < count; i++) if (ang[i] > PI / 2) back++;
        return back;
      };
      let backN = 0;
      st.anim = L.animator(st.ah, (dt, t, lab) => {
        const count = Math.min(NBEAM, Math.round(150 * Math.exp(1.25 * t)));
        backN = drawHist(count); st.hitCount = count; st.setHits?.(count);
        lab.textContent = T(`${count.toLocaleString('en')} particles, ${backN} turned back past 90°`, `${count.toLocaleString('en')} 個、90° を超えてはね返ったもの ${backN} 個`);
        return count < NBEAM;
      }, { autoplay: false, once: true, initialT: 99, playLabel: T('Fire the beam', 'ビームを撃つ') });

      // theta(b)
      st.g3.replaceChildren();
      const BX = 60, tf = L.fig(st.g3, { x: [0, BX], y: [0, 198], aspect: 0.48, maxH: 210, xlabel: T(tx`impact parameter \(b\) (fm)`, tx`衝突パラメーター \(b\)（fm）`), ylabel: tx`\(\theta\) (°)`, ticksY: [0, 45, 90, 135, 180].map((a) => [a, String(a)]) });
      if (b < BX) tf.area(L.sample(b, Math.min(b + db, BX), 30, (x) => [x, ruthTheta(Math.max(x, 1e-6), d) / DEG]), { c: 'c3', fo: 0.35, base: 0 });
      tf.line(L.sample(0.01, BX, 400, (x) => [x, ruthTheta(x, d) / DEG]), { c: 'c1', w: 2.2 });
      if (d / 2 < BX) { tf.vline(d / 2, { c: 'muted', dash: '3 3' }); if (d / 2 > 7) tf.text(d / 2, 186, tx`\(b=d/2\)`, { small: true, anchor: 'start', dx: 4, c: 'muted' }); }
      tf.handle(Math.min(b, BX), th / DEG, { c: 'hl', axis: 'x', bounds: [0, BX, 0, 180], label: T('impact parameter', '衝突パラメーター'), onDrag: (x) => ctx.set('b', Math.round(x * 2) / 2) });

      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', label: T(tx`Rutherford \((d/4)^2/\sin^4(\theta/2)\), \(\theta(b)\)`, tx`ラザフォードの式 \((d/4)^2/\sin^4(\theta/2)\)、\(\theta(b)\)`) }, { c: 'c2', kind: 'dot', label: T('simulated beam: counts, and flashes on the screen', 'ビームの模擬計算：計数とスクリーン上の光点') }, { c: 'hl', kind: 'dot', label: T('the orbit you are dragging', 'ドラッグしている軌道') }, { c: 'c3', kind: 'fill', label: T(tx`ring \(db\) and its band \(d\theta\)`, tx`輪 \(db\) とそれに対応する帯 \(d\theta\)`) }]);
      const touch = rmin < Rc;
      ctx.readout([
        { k: T(tx`head-on closest approach \(d=Z_1Z_2e^2/4\pi\varepsilon_0E\)`, tx`正面衝突での最接近距離 \(d=Z_1Z_2e^2/4\pi\varepsilon_0E\)`), v: tx`\(${fmt(d, 2)}\ \mathrm{fm}\)` },
        { k: T(tx`deflection \(\theta\) at \(b=${fmt(b, 1)}\) fm`, tx`\(b=${fmt(b, 1)}\) fm での曲がる角 \(\theta\)`), v: tx`\(${fmt(th / DEG, 1)}^\circ\)`, tone: 'key' },
        { k: T(tx`closest approach on this orbit \(r_{\min}\)`, tx`この軌道での最接近距離 \(r_{\min}\)`), v: tx`\(${fmt(rmin, 2)}\ \mathrm{fm}\)`, tone: touch ? 'warn' : undefined },
        { k: T(tx`\(d\sigma/d\Omega\) at this angle`, tx`この角での \(d\sigma/d\Omega\)`), v: b < 1e-9 ? tx`\(${sci(theo(PI), 3)}\ \mathrm{b/sr}\)` : tx`\(${sci(theo(th), 3)}\ \mathrm{b/sr}\)` },
        { k: T('nuclear surfaces touch at', '原子核の表面が接する距離'), v: tx`\(${fmt(Rc, 1)}\ \mathrm{fm}\)` },
      ], touch
        ? T('On this orbit the alpha particle reaches the nuclear surface, where the strong force acts and the pure Coulomb law no longer holds. Deviations from Rutherford\'s formula at high energy and large angle were how the size of nuclei was first measured.', 'この軌道では、アルファ粒子が原子核の表面に届きます。そこでは強い力がはたらき、純粋なクーロンの法則は成り立ちません。高いエネルギー、大きな角度でのラザフォードの式からのずれこそが、原子核の大きさを初めて測る手がかりになりました。')
        : T(tx`The whole picture scales with \(d\): halve the energy and every orbit doubles in size with the same shape. The \(1/\sin^4\) law is why a few particles in tens of thousands bounce back, and only a tiny, massive, charged centre can do that.`, tx`図全体は \(d\) に比例して伸び縮みします。エネルギーを半分にすると、どの軌道も形を変えずに 2 倍の大きさになります。数万個に数個の粒子がはね返るのは \(1/\sin^4\) 則のためで、それができるのは小さく重い、電荷をもつ中心だけです。`));

      // an exact orbit in the plane at azimuth phi round the beam axis, in scene units. It is followed out to the frame
      // radius, or a little past its own closest approach when it never comes that near.
      const ph = (b0, phi, X, n = 220) => { const o = ruthOrbit(b0, d, X, Math.max(Rr, 1.12 * (b0 < 1e-9 ? d : ruthRmin(b0, d))), n); const cp = Math.cos(phi), sp = Math.sin(phi), k = SC / Rr; return o.pts.map(([x, y]) => [x * k, y * cp * k, y * sp * k]); };
      const dashes = (a, b, len = 0.085) => { const L0 = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(1, Math.round(L0 / (2 * len))), out = []; for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 0.5) / n; out.push([[a[0] + t0 * (b[0] - a[0]), a[1] + t0 * (b[1] - a[1]), a[2] + t0 * (b[2] - a[2])], [a[0] + t1 * (b[0] - a[0]), a[1] + t1 * (b[1] - a[1]), a[2] + t1 * (b[2] - a[2])]]); } return out; };
      const circle = (fn, n = 120) => { const out = []; for (let i = 0; i < n; i++) out.push([fn((i / n) * TAU), fn(((i + 1) / n) * TAU)]); return out; };
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.95 : 1.02, maxH: 600, camera: [2.5, -12.6, 3.5], target: [-0.1, 0, 0.1], fov: 34, shadows: false,
        label: T('3D Rutherford scattering: a beam of alpha particles deflected by a nucleus, with the screen that records where they go. Drag to rotate, drag the gold sphere to change the impact parameter.', '3D のラザフォード散乱。アルファ粒子のビームが原子核で曲げられ、行き先をスクリーンが記録します。ドラッグで回転、金色の球をドラッグすると衝突パラメーターが変わります。'),
        init(S) {
          const THREE = S.THREE;
          st.flat = false; st.S = S; st.nkey = null; st.hkey = null;
          // the zinc sulphide screen: only its far wall is drawn, so the orbits inside stay in clear view
          const sph = (R) => (a, w) => [R * Math.cos(a), R * Math.sin(a) * Math.cos(w), R * Math.sin(a) * Math.sin(w)];
          st.screen = S.surface(sph(SC), { u: [0, PI], v: [0, TAU], nu: 48, nv: 96, c: S.dark ? '#c9d2bd' : '#aab59a', opacity: S.dark ? 0.07 : 0.11, rough: 0.95, coat: 0, side: THREE.BackSide });
          const grat = [];
          for (const a of [30, 60, 90, 120, 150]) { const p = sph(SC)(a * DEG, 0); grat.push(...circle((w) => sph(SC)(a * DEG, w), 96)); grat.push([[p[0] * 0.985, 0, -p[1] * 0.985], [p[0] * 1.03, 0, -p[1] * 1.03]]); }
          grat.push(...circle((w) => [SC * Math.cos(w), 0, SC * Math.sin(w)], 180));
          st.grat = S.lines(grat, { c: 'muted', opacity: S.dark ? 0.26 : 0.3, w: 1 });
          st.ticks = [30, 60, 90, 120, 150].map((a) => S.label(a + '°', [1.07 * SC * Math.cos(a * DEG), 0, -1.07 * SC * Math.sin(a * DEG)], { small: true, c: 'muted', align: 'middle', dy: 7 }));
          // scintillations: one small flat flash on the screen for every particle of the simulated beam
          const hm = new THREE.MeshBasicMaterial({ color: S.colour('c2'), transparent: true, opacity: S.dark ? 0.85 : 0.8, depthWrite: false, side: THREE.DoubleSide });
          st.hits = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 6), hm, NBEAM);
          st.hits.frustumCulled = false; st.hits.castShadow = false; st.hits.userData.noOcclude = true; st.hits.raycast = () => {}; st.hits.count = 0; S.add(st.hits);
          st.setHits = (n) => { st.hitCount = n; if (st.hits.count !== n) { st.hits.count = n; S.invalidate(); } };
          // the beam axis
          st.axis = S.arrow([-SC * 1.3, 0, 0], [SC * 2.52, 0, 0], { c: 'muted', r: 0.011, head: 0.2, noShadow: true });
          // one plane through the axis: the family of orbits, coloured by impact parameter
          st.fan = S.lines([[[0, 0, 0], [0, 0, 0]]], { colours: [S.cols.c1], opacity: 1, w: 1.9 });
          // the ring b .. b + db at the entrance, the sheet of orbits through it, and the band of directions it feeds
          st.sheet = S.surface(() => [0, 0, 0], { u: [0, 1], v: [0, TAU], nu: 110, nv: 72, c: 'c3', opacity: S.dark ? 0.1 : 0.12, rough: 0.6, coat: 0 });
          st.gen = S.lines([], { c: 'c3', opacity: 0.4, w: 1.1 });
          st.ring = S.surface(() => [0, 0, 0], { u: [0, 1], v: [0, TAU], nu: 2, nv: 96, c: 'c3', opacity: 0.6, rough: 0.5, coat: 0 });
          st.band = S.surface(() => [0, 0, 0], { u: [0, 1], v: [0, TAU], nu: 8, nv: 128, c: 'c3', opacity: 0.58, rough: 0.5, coat: 0 });
          st.edges = S.lines([], { c: 'c3', opacity: 0.95, w: 1.5 });
          // the selected orbit, its asymptotes, and the angle between them marked at the nucleus
          st.hi = S.tube([[-3, 0, 0.5], [0, 0, 0.5], [3, 0, 0.5]], { r: 0.026, c: 'hl', n: 220, glow: S.dark ? 0.25 : 0 });
          st.hiHead = S.arrow([0, 0, 0], [0.3, 0, 0], { c: 'hl', r: 0.03, head: 0.22, noShadow: true });
          st.asym = S.lines([], { c: 'hl', opacity: 0.85, w: 1.4 });
          st.arc = S.lines([], { c: 'hl', opacity: 1, w: 2.6 });
          st.mark = S.sphere([SC, 0, 0], 0.05, { c: 'hl', glow: 0.3 });
          st.dim = S.lines([], { c: 'ink', opacity: 0.85, w: 1.5 });
          // alpha particles: two protons and two neutrons each, with a glow and a short trail
          st.alP = S.points([], { c: '#c8463c', r: 0.03, max: 80 }); st.alN = S.points([], { c: '#9aa3ad', r: 0.03, max: 80 });
          st.alG = S.points([], { c: 'c2', r: 0.08, max: 80, opacity: 0.22, glow: S.dark ? 0.7 : 0.35 });
          st.trail = S.lines([[[0, 0, 0], [0, 0, 0]]], { colours: [S.cols.c2], opacity: 0.95, w: 2.2 });
          st.hdl = S.handle([-SC, 0, 0.5], { c: 'hl', r: 0.075, plane: [[0, 1, 0], [0, 0, 0]], onDrag: (p) => { const c = st.cur, bb = clamp((p.z * c.Rr) / SC, 0, 60); ctx.set('b', Math.round(bb * 2) / 2); return [-SC, 0, (bb * SC) / c.Rr]; } });
          st.lbl = {
            nuc: S.label(T('nucleus', '原子核'), [0, 0, -0.3], { small: true, align: 'middle', dy: 15 }),
            th: S.label(tx`\(\theta\)`, [1, 0, 1], { math: true, align: 'middle', dy: 8 }),
            b: S.label(tx`\(b\)`, [-SC, 0, 0.3], { math: true, align: 'end', dx: -9, dy: 9 }),
            beam: S.label(T('beam', 'ビーム'), [-SC * 1.24, 0, 0], { small: true, align: 'middle', dy: 18 }),
            scr: S.label(T('screen', 'スクリーン'), [1.03 * SC * Math.cos(128 * DEG), 0, 1.03 * SC * Math.sin(128 * DEG)], { small: true, c: 'muted', align: 'end', dx: -4, dy: 0 }),
          };
          const TET = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map((q) => q.map((x) => x / Math.sqrt(3)));
          const posAt = (P, t) => {
            let lo = 0, hi = P.t.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (P.t[m] < t) lo = m; else hi = m; }
            const w = clamp((t - P.t[lo]) / Math.max(1e-9, P.t[hi] - P.t[lo]), 0, 1), a = P.p[lo], c = P.p[hi];
            return [a[0] + w * (c[0] - a[0]), a[1] + w * (c[1] - a[1]), a[2] + w * (c[2] - a[2])];
          };
          st.placeAlphas = () => {
            if (!st.paths) return;
            const rN = st.rN, e = 1.2247 * rN, pp = [], nn = [], gg = [], tr = [], tc = [], NT = 8, plate = S.cols.plate;
            for (const P of st.paths) for (const ph0 of [0]) {
              const span = P.T + 0.5, t = (st.tau * 1.5 + ((P.off + ph0) % 1) * span) % span;
              if (t > P.T) continue;
              const q = posAt(P, t); gg.push(q);
              TET.forEach((o, i) => (i < 2 ? pp : nn).push([q[0] + e * o[0], q[1] + e * o[1], q[2] + e * o[2]]));
              let prev = q;
              for (let j = 1; j <= NT; j++) { const tj = t - j * 0.075; if (tj < 0) break; const r = posAt(P, tj); tr.push([prev, r]); tc.push(S.cols.c2.clone().lerp(plate, (j - 0.5) / NT)); prev = r; }
            }
            st.alP.update(pp, null, pp.map(() => rN)); st.alN.update(nn, null, nn.map(() => rN)); st.alG.update(gg, null, gg.map(() => 2.0 * rN));
            if (tr.length) { st.trail.visible = true; st.trail.update(tr, tc); } else st.trail.visible = false;
          };
          st.tau = 1.3;
          S.animate((dt) => {
            if (S.reduced() || !st.paths) return false;
            st.tau += Math.min(dt || 0.016, 0.05);
            st.placeAlphas(); return true;
          });
        },
        update(S) {
          const c = st.cur, k = SC / c.Rr, X = c.Rr, THREE = S.THREE;
          // nucleus: real nucleons at the right size
          const nkey = c.A + '|' + c.Rr;
          if (st.nkey !== nkey) {
            st.nucP?.removeFromParent?.(); st.nucN?.removeFromParent?.();
            const nu = seedNucleus(c.Z2, c.A, c.Rn), rN = 0.86 * k;
            st.nucP = S.points(nu.pts.filter((_, i) => nu.isP[i]).map((p) => p.map((q) => q * k)), { c: '#c8463c', r: rN, max: 120 });
            st.nucN = S.points(nu.pts.filter((_, i) => !nu.isP[i]).map((p) => p.map((q) => q * k)), { c: '#9aa3ad', r: rN, max: 160 });
            st.nkey = nkey; st.rN = rN;
          }
          // where each particle of the simulated beam lands on the far screen: its final direction, at a random azimuth.
          // The angles do not depend on d (the beam is 6d wide), so this is built once.
          if (!st.hkey) {
            const ang = beamAngles(1, 6, NBEAM), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), P3 = new THREE.Vector3(), N3 = new THREE.Vector3(), Z3 = new THREE.Vector3(0, 0, 1), S3 = new THREE.Vector3(0.011, 0.011, 0.011);
            let s = 24681357; const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return (s + 0.5) / 4294967296; };
            for (let i = 0; i < NBEAM; i++) {
              const a = ang[i], w = TAU * rnd();
              N3.set(Math.cos(a), Math.sin(a) * Math.cos(w), Math.sin(a) * Math.sin(w)); P3.copy(N3).multiplyScalar(SC * 0.992);
              Q.setFromUnitVectors(Z3, N3); M4.compose(P3, Q, S3); st.hits.setMatrixAt(i, M4);
            }
            st.hits.instanceMatrix.needsUpdate = true; st.hkey = 1;
          }
          st.hits.count = st.hitCount ?? NBEAM;
          // the fan of orbits in the plane of the selected one, above and below the axis, paler for larger b
          const segs = [], cols = [], paths = [];
          FAN_B.forEach((fb, i) => {
            const col = S.cols.c1.clone().lerp(S.cols.plate, (0.5 * i) / (FAN_B.length - 1));
            for (const sg of [1, -1]) {
              const pts = ph(fb * c.Rr, (sg * PI) / 2, X, 64);   // few, long segments: the screen-space ribbons have no joins
              for (let m = 0; m + 1 < pts.length; m++) { segs.push([pts[m], pts[m + 1]]); cols.push(col); }
              paths.push(pts);
            }
          });
          st.fan.update(segs, cols);
          const hp = ph(c.b, PI / 2, X); st.hi.update(hp); paths.push(hp);
          { const a = hp[hp.length - 4], q = hp[hp.length - 1], dv = [q[0] - a[0], q[1] - a[1], q[2] - a[2]], n = Math.hypot(...dv) || 1; st.hiHead.set(q, dv.map((x) => (x / n) * 0.3)); }
          // the sheet swept by the selected orbit round the axis, and a few of the orbits on it
          const prof = (u) => { const q = u * (hp.length - 1), i0 = Math.min(hp.length - 2, Math.floor(q)), f = q - i0, a = hp[i0], e = hp[i0 + 1]; return [a[0] + f * (e[0] - a[0]), a[2] + f * (e[2] - a[2])]; };
          st.sheet.update((u, w) => { const [x, r] = prof(u); return [x, r * Math.cos(w), r * Math.sin(w)]; });
          const gen = [];
          for (let j = 0; j < 12; j++) {
            if (j === 3) continue;
            const w = (j / 12) * TAU, pts = hp.filter((_, m) => m % 3 === 0 || m === hp.length - 1).map((q) => [q[0], q[2] * Math.cos(w), q[2] * Math.sin(w)]);
            for (let m = 0; m + 1 < pts.length; m++) gen.push([pts[m], pts[m + 1]]);
            if (c.b > 0.5) paths.push(pts);
          }
          st.gen.update(c.b > 0.25 ? gen : []);
          // travel time along each path: speed sqrt(1 - d/r) in units of the speed at infinity
          st.paths = paths.map((pts, i) => {
            const t = [0]; let acc = 0;
            for (let m = 1; m < pts.length; m++) { const a = pts[m - 1], q = pts[m], r = Math.max(1e-6, Math.hypot(...q) / k), sp = Math.sqrt(Math.max(0.02, 1 - c.d / r)); acc += Math.hypot(q[0] - a[0], q[1] - a[1], q[2] - a[2]) / sp; t.push(acc); }
            return { p: pts, t, T: acc, off: ((i * 0.618034) % 1) };
          });
          // entrance ring at x = -X: where the orbits with impact parameters b and b + db cross that plane (a little outside
          // b itself, since the repulsion has already begun)
          const b0 = c.b * k, q0 = hp[0][2], q1 = ph(c.b + c.db, PI / 2, X)[0][2];
          st.ring.update((u, w) => { const rr = q0 + u * (q1 - q0); return [-SC, rr * Math.cos(w), rr * Math.sin(w)]; });
          // band of final directions on the screen, between theta(b + db) and theta(b)
          const Rb = SC * 0.985, dir = (a, w, R = Rb) => [R * Math.cos(a), R * Math.sin(a) * Math.cos(w), R * Math.sin(a) * Math.sin(w)];
          st.band.update((u, w) => dir(c.th2 + u * (c.th - c.th2), w));
          st.edges.update([...circle((w) => [-SC, q0 * Math.cos(w), q0 * Math.sin(w)], 96), ...circle((w) => [-SC, q1 * Math.cos(w), q1 * Math.sin(w)], 96), ...circle((w) => dir(c.th, w), 128), ...circle((w) => dir(c.th2, w), 128)]);
          // asymptotes: in along z = b, out along the direction theta; they cross at (-d/2, b). The parallel line from the
          // nucleus points at the place on a far screen where the particle lands.
          const C = [(-c.d / 2) * k, 0, b0], e = [Math.cos(c.th), 0, Math.sin(c.th)], Ce = C[0] * e[0] + C[2] * e[2];
          const sOut = -Ce + Math.sqrt(Math.max(0, Ce * Ce - (C[0] * C[0] + C[2] * C[2]) + Rb * Rb)), ra = c.th < 0.5 ? 1.25 : 0.82;
          st.asym.update([...dashes([-SC, 0, b0], C), ...dashes(C, [C[0] + sOut * e[0], 0, C[2] + sOut * e[2]]), ...dashes([0, 0, 0], [Rb * e[0], 0, Rb * e[2]])]);
          const arc = []; { const n = Math.max(8, Math.round(c.th / 0.05)); for (let i = 0; i < n; i++) { const a0 = (i / n) * c.th, a1 = ((i + 1) / n) * c.th; arc.push([[ra * Math.cos(a0), 0, ra * Math.sin(a0)], [ra * Math.cos(a1), 0, ra * Math.sin(a1)]]); } }
          st.arc.update(arc);
          st.mark.at([Rb * e[0], 0, Rb * e[2]]);
          { const la = Math.max(c.th / 2, 0.16); st.lbl.th.set([(ra + 0.22) * Math.cos(la), 0, (ra + 0.22) * Math.sin(la)], tx`\(\theta=${fmt(c.th / DEG, 1)}^\circ\)`); }
          // the impact parameter as a dimension line from the axis to the incoming asymptote
          st.dim.update(b0 > 0.03 ? [[[-SC, 0, 0], [-SC, 0, b0]], [[-SC - 0.07, 0, 0], [-SC + 0.07, 0, 0]], [[-SC - 0.07, 0, b0], [-SC + 0.07, 0, b0]]] : []);
          st.lbl.b.set([-SC, 0, Math.max(0.5 * b0, 0.12)]);
          st.hdl.at([-SC, 0, b0]);
          st.lbl.nuc.set([0, 0, -(c.Rn * k + 0.03)]);
          st.placeAlphas();
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const c = st.cur, X = c.Rr;
          const f = L.fig(st.v3, { x: [-X, X], y: [-X, X], equal: true, axes: false, grid: false, maxH: 460 });
          FAN_B.forEach((fb) => { for (const sg of [1, -1]) f.line(ruthOrbit(fb * X, c.d, X, X).pts.map(([x, y]) => [x, sg * y]), { c: 'c1', w: 1.1, op: 0.6 }); });
          f.line(ruthOrbit(c.b, c.d, X, X).pts, { c: 'hl', w: 2.4 });
          f.circle(0, 0, c.Rn, { c: 'c2', fill: true, fo: 0.8 });
          f.handle(-X * 0.97, Math.min(c.b, X * 0.6), { c: 'hl', axis: 'y', bounds: [-X, X, 0, Math.min(60, X * 0.6)], label: T('impact parameter', '衝突パラメーター'), onDrag: (x, y) => ctx.set('b', Math.round(y * 2) / 2) });
          L.h('p', 'lab-cap', st.v3, T('The same orbits in one plane through the beam axis.', 'ビームの軸を含む一つの平面で見た同じ軌道です。'));
        },
      });
    },
  };

  /* ================= 2. partial waves ================= */
  const KMAX = 5;
  D['partial-waves'] = {
    render(ctx, v) {
      const hard = Math.round(v.mode) === 1, g = hard ? Infinity : v.g, k = v.k, l = clamp(Math.round(v.l), 0, 2);
      const S0 = sigmaTotal(k, g), dl = S0.delta, dsel = dl[l];
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const lname = ['s', 'p', 'd'][l];
      // radial wave
      L.h('p', 'lab-cap', c1, T(tx`The ${lname}-wave (\(l=${l}\)) radial function \(u_l=rR_l\) at \(ka=${fmt(k, 2)}\) (solid), against the free wave with no potential (dashed). Far out the two differ only by a shift: \(\sin(kr-l\pi/2+\delta_l)\) against \(\sin(kr-l\pi/2)\). ${hard ? 'The hard sphere keeps the wave out of \\(r<a\\).' : 'Inside the well (shaded) the wave oscillates faster, with \\(K=\\sqrt{k^2+K_0^2}\\).'}${l === 0 ? ' The thin line continues the outside wave inwards: where it crosses zero is \\(-\\delta_0/k\\), which tends to the scattering length \\(a_s\\) as \\(k\\to0\\).' : ''}`, tx`\(ka=${fmt(k, 2)}\) での ${lname} 波（\(l=${l}\)）の動径関数 \(u_l=rR_l\)（実線）と、ポテンシャルがない自由な波（破線）です。遠くでは両者はずれだけが違い、\(\sin(kr-l\pi/2+\delta_l)\) と \(\sin(kr-l\pi/2)\) になります。${hard ? '剛体球は \\(r<a\\) に波を入れません。' : '井戸の中（網かけ）では波は \\(K=\\sqrt{k^2+K_0^2}\\) で速く振動します。'}${l === 0 ? '細い線は外側の波を内側へ延長したもので、それが 0 を横切る位置 \\(-\\delta_0/k\\) は、\\(k\\to0\\) で散乱長 \\(a_s\\) に近づきます。' : ''}`));
      const W = radialWave(l, k, g, dsel), XR = 10, XL = l === 0 ? -4 : 0;
      let amp = 1e-9; for (let r = 1; r <= XR; r += 0.02) amp = Math.max(amp, Math.abs(W.out(r)), Math.abs(k * r * jl(l, k * r)));
      let ain = 0; for (let r = 0.005; r <= 1; r += 0.005) ain = Math.max(ain, Math.abs(W.inn(r)));
      const sc = 1 / amp, top = Math.min(3.2, Math.max(1.25, ain * sc * 1.1));
      const wf = L.fig(c1, { x: [XL, XR], y: [-top, top], aspect: 0.55, maxH: 270, xlabel: T(tx`radius \(r/a\)`, tx`半径 \(r/a\)`), ylabel: tx`\(u_l\)` });
      wf.rect(0, -top, 1, 2 * top, { c: hard ? 'muted' : 'c3', fill: true, fo: hard ? 0.28 : 0.16, nostroke: true, layer: 'under' });
      wf.hline(0, { c: 'muted' }); wf.vline(0, { c: 'muted', w: 1 });
      wf.line(L.sample(Math.max(0.001, XL > 0 ? XL : 0.001), XR, 500, (r) => [r, clamp(sc * k * r * jl(l, k * r), -top, top)]), { c: 'muted', w: 1.6, dash: '5 4' });
      if (l === 0) wf.line(L.sample(XL, 1, 200, (r) => [r, clamp(sc * Math.sin(k * r + dsel), -top, top)]), { c: 'c1', w: 1, op: 0.7 });
      wf.line(L.sample(1, XR, 500, (r) => [r, clamp(sc * W.out(r), -top, top)]), { c: 'c1', w: 2.4 });
      wf.line(L.sample(0.001, 1, 200, (r) => [r, clamp(sc * W.inn(r), -top, top)]), { c: 'c1', w: 2.4 });
      if (l === 0) {
        // the zero of the extended outside wave nearest the well
        let rz = -dsel / k; const per = PI / k; while (rz < XL) rz += per; while (rz - per >= XL && Math.abs(rz - per - 1) < Math.abs(rz - 1)) rz -= per;
        if (rz <= XR) { wf.dot(rz, 0, { c: 'c2', r: 5, hollow: true }); wf.text(rz, 0, tx`\(-\delta_0/k\)`, { small: true, dy: -12, c: 'c2' }); }
      }
      // effective potential on a square-root energy scale
      L.h('p', 'lab-cap', c1, T(tx`What the wave sees: the well and the centrifugal barrier \(l(l+1)/r^2\), with the energy \(E=k^2\) (units \(\hbar^2/2ma^2\), square-root scale). ${hard ? 'Drag' : 'Drag the floor to deepen the well, and drag'} the gold line to change the energy.`, tx`波が感じるもの、つまり井戸と遠心力の障壁 \(l(l+1)/r^2\) と、エネルギー \(E=k^2\) です（単位 \(\hbar^2/2ma^2\)、平方根目盛り）。${hard ? '' : '床をドラッグすると井戸が深くなり、'}金色の線をドラッグするとエネルギーが変わります。`));
      const sq = (e) => Math.sign(e) * Math.sqrt(Math.abs(e)), ve = (r) => l * (l + 1) / (r * r) - (r < 1 && !hard ? g * g : 0);
      const pf = L.fig(c1, { x: [0, 4], y: [-7.6, 5.6], aspect: 0.5, maxH: 220, xlabel: T(tx`radius \(r/a\)`, tx`半径 \(r/a\)`), ylabel: tx`\(\pm\sqrt{|V|}\)`, ticksY: [[-7, '−49'], [-5, '−25'], [-3, '−9'], [-1, '−1'], [0, '0'], [1, '1'], [3, '9']] });
      pf.hline(0, { c: 'muted' });
      if (hard) pf.rect(0, -7.6, 1, 13.2, { c: 'muted', fill: true, fo: 0.35, nostroke: true });
      const vp = []; for (let r = 0.02; r <= 4; r += 0.005) { if (!hard || r >= 1) vp.push([r, clamp(sq(ve(r)), -7.6, 5.6)]); if (!hard && Math.abs(r - 1) < 0.0026) vp.push([1, clamp(sq(ve(1.0001)), -7.6, 5.6)]); }
      pf.line(vp, { c: 'c4', w: 2.2 });
      pf.seg([0, k], [4, k], { c: 'hl', w: 1.8, dash: '6 4' });
      pf.text(3.95, k, tx`\(E=k^2\)`, { small: true, anchor: 'end', dy: k > 4 ? 16 : -8, c: 'hl' });
      if (!hard) pf.handle(0.5, -g, { c: 'c4', axis: 'y', bounds: [0.5, 0.5, -7, 0], label: T('well depth', '井戸の深さ'), onDrag: (x, y) => ctx.set('g', Math.round(-y * 100) / 100) });
      pf.handle(2.6, k, { c: 'hl', axis: 'y', bounds: [2.6, 2.6, 0.02, KMAX], label: T('energy', 'エネルギー'), onDrag: (x, y) => ctx.set('k', Math.round(y * 100) / 100) });

      // phase shifts against ka
      L.h('p', 'lab-cap', c2, T(tx`Phase shifts \(\delta_l(k)\) for \(l=0,1,2\), followed continuously from high energy. At \(k\to0\) each ends on a whole multiple of \(\pi\): the number of bound states with that \(l\) (Levinson's theorem). A rise through \(\pi/2\) is a resonance.`, tx`\(l=0,1,2\) の位相のずれ \(\delta_l(k)\) を、高いエネルギーから連続的にたどったものです。\(k\to0\) ではどれも \(\pi\) の整数倍で終わり、その整数は角運動量 \(l\) の束縛状態の数です（レビンソンの定理）。\(\pi/2\) を上向きに横切るところが共鳴です。`));
      const curves = [0, 1, 2].map((ll) => deltaCurve(ll, g, KMAX, 600));
      let lo = 0, hi = 0.5; curves.forEach((cv) => cv.forEach(([, y]) => { lo = Math.min(lo, y / PI); hi = Math.max(hi, y / PI); }));
      lo = Math.floor(lo * 2 - 0.2) / 2; hi = Math.ceil(hi * 2 + 0.2) / 2; const hiR = hi + 0.18 * (hi - lo) / 2;
      const tk = [], pl = (y) => { if (y === 0) return '0'; const m = Math.round(Math.abs(y) * 2), sg = y < 0 ? '−' : ''; return sg + (m % 2 ? (m === 1 ? 'π/2' : `${m}π/2`) : (m === 2 ? 'π' : `${m / 2}π`)); };
      for (let y = lo; y <= hi + 1e-9; y += hi - lo > 3 ? 1 : 0.5) tk.push([y, pl(y)]);
      const df = L.fig(c2, { x: [0, KMAX], y: [lo, hiR], aspect: 0.5, maxH: 230, xlabel: tx`\(ka\)`, ylabel: tx`\(\delta_l\)`, ticksY: tk.filter((t) => t[0] <= hi) });
      for (let y = Math.ceil(lo * 2) / 2; y <= hi; y += 0.5) if (!Number.isInteger(y)) df.hline(y, { c: 'muted', dash: '2 4', w: 1 });
      const LC = ['c1', 'c2', 'c3'];
      curves.forEach((cv, ll) => df.line(cv.map(([x, y]) => [x, y / PI]), { c: LC[ll], w: ll === l ? 2.6 : 1.6, op: ll === l ? 1 : 0.8 }));
      df.vline(k, { c: 'hl', dash: '4 3' });
      const dCont = curves[l].reduce((best, p) => (Math.abs(p[0] - k) < Math.abs(best[0] - k) ? p : best), curves[l][0])[1];
      df.dot(k, dCont / PI, { c: 'hl', r: 5 });
      // cross-section against ka
      L.h('p', 'lab-cap', c2, T(tx`Total cross-section \(\sigma=\frac{4\pi}{k^2}\sum(2l+1)\sin^2\delta_l\) in units of the geometric \(\pi a^2\), with the s, p and d parts. ${hard ? 'The hard sphere starts at \\(4\\pi a^2\\), four times its shadow, and falls towards \\(2\\pi a^2\\).' : 'The dashed curve is the s-wave ceiling \\(4\\pi/k^2\\).'}`, tx`全断面積 \(\sigma=\frac{4\pi}{k^2}\sum(2l+1)\sin^2\delta_l\) を幾何学的な \(\pi a^2\) を単位として表し、s、p、d の各成分も示します。${hard ? '剛体球は影の 4 倍の \\(4\\pi a^2\\) から始まり、\\(2\\pi a^2\\) に向かって下がります。' : '破線は s 波の上限 \\(4\\pi/k^2\\) です。'}`));
      const ks = []; for (let i = 1; i <= 700; i++) ks.push((i / 700) * KMAX);
      const sig = ks.map((kk) => { const s = sigmaTotal(kk, g, Math.min(lmaxFor(kk, g), 24)); return [kk, s.sigma / PI, s.parts[0] / PI, s.parts[1] / PI, s.parts[2] / PI]; });
      const smax = Math.max(...sig.filter((p) => p[0] > 0.15).map((p) => p[1])), ytop = Math.min(30, Math.max(6, smax * 1.12));
      const sf = L.fig(c2, { x: [0, KMAX], y: [0, ytop * 1.2], aspect: 0.5, maxH: 230, xlabel: tx`\(ka\)`, ylabel: tx`\(\sigma/\pi a^2\)` });
      if (!hard) sf.line(L.sample(0.05, KMAX, 300, (kk) => [kk, 4 / (kk * kk)]).filter((p) => p[1] <= ytop), { c: 'muted', w: 1.2, dash: '5 4' });
      for (let ll = 0; ll < 3; ll++) sf.line(sig.map((p) => [p[0], Math.min(p[2 + ll], ytop)]), { c: LC[ll], w: 1.3, op: 0.75 });
      sf.line(sig.map((p) => [p[0], Math.min(p[1], ytop)]), { c: 'ink', w: 2.4 });
      if (hard) { sf.hline(4, { c: 'muted', dash: '2 4' }); sf.hline(2, { c: 'muted', dash: '2 4' }); }
      sf.vline(k, { c: 'hl', dash: '4 3' }); sf.dot(k, Math.min(S0.sigma / PI, ytop), { c: 'hl', r: 5 });
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`s wave, \(l=0\)`, tx`s 波、\(l=0\)`) }, { c: 'c2', label: T(tx`p wave, \(l=1\)`, tx`p 波、\(l=1\)`) }, { c: 'c3', label: T(tx`d wave, \(l=2\)`, tx`d 波、\(l=2\)`) }, { c: 'ink', label: T('total cross-section', '全断面積') }, { c: 'hl', kind: 'dot', label: T('current energy', '現在のエネルギー') }]);
      // readout
      const f0 = amplitude(k, S0.delta, 0), opt = ((4 * PI) / k) * f0[1];
      const bc = [0, 1, 2].map((ll) => boundCount(ll, g));
      const as = hard ? 1 : 1 - Math.tan(g) / g;
      const nearRes = !hard && l > 0 && Math.abs(dCont - PI * (Math.round(dCont / PI - 0.5) + 0.5)) < 0.35 && (2 * l + 1) * Math.sin(dsel) ** 2 > 0.8;
      ctx.readout([
        { k: T(tx`phase shift \(\delta_${l}\)`, tx`位相のずれ \(\delta_${l}\)`), v: tx`\(${fmt(dCont, 3)}\ \text{rad}=${fmt(dCont / PI, 3)}\pi\)`, tone: 'key' },
        { k: T(tx`\(\sigma/\pi a^2\) total, and from \(l=${l}\)`, tx`\(\sigma/\pi a^2\) の全体と \(l=${l}\) の分`), v: tx`\(${fmt(S0.sigma / PI, 3)},\ ${fmt(S0.parts[l] / PI, 3)}\)`, tone: 'key' },
        { k: T(tx`optical theorem \(\frac{4\pi}{k}\,\mathrm{Im}\,f(0)\big/\pi a^2\)`, tx`光学定理 \(\frac{4\pi}{k}\,\mathrm{Im}\,f(0)\big/\pi a^2\)`), v: fmt(opt / PI, 3), tone: 'good' },
        { k: T(tx`scattering length \(a_s/a\)`, tx`散乱長 \(a_s/a\)`), v: hard ? '1' : Math.abs(as) > 1e3 ? '\\(\\pm\\infty\\)' : fmt(as, 3) },
        { k: T('bound states s, p, d', '束縛状態の数 s、p、d'), v: hard ? T('none', 'なし') : `${bc[0]}, ${bc[1]}, ${bc[2]}` },
      ], hard
        ? T('A hard sphere scatters four times its geometric shadow at low energy, because a long wave cannot be cast into a sharp shadow: the whole wave is disturbed. At high energy the answer is twice the shadow, the reflected part plus the diffracted part that fills the shadow in.', '剛体球は、低いエネルギーでは幾何学的な影の 4 倍を散乱します。長い波はくっきりした影をつくれず、波全体が乱されるからです。高いエネルギーでは影の 2 倍になり、反射された分と、影を埋める回折した分の和になります。')
        : nearRes
          ? T(tx`Resonance: the energy sits just above a quasi-bound level held in by the centrifugal barrier. The wave piles up inside the well (it is ${fmt(ain, 1)} times the outside amplitude), \(\delta_${l}\) rises through \(\pi/2\) and this partial wave reaches its ceiling \(4\pi(2l+1)/k^2\), the Breit–Wigner peak.`, tx`共鳴です。エネルギーが、遠心力の障壁に閉じ込められた準束縛準位のすぐ上にあります。波は井戸の中に積み上がり（外側の振幅の ${fmt(ain, 1)} 倍）、\(\delta_${l}\) は \(\pi/2\) を上向きに横切り、この部分波は上限 \(4\pi(2l+1)/k^2\) に達します。これがブライト・ウィグナーのピークです。`)
          : T(tx`At low energy only the s wave scatters and \(\sigma\to4\pi a_s^2\). Deepen the well through \(K_0a=\pi/2\): a bound state appears, \(a_s\) passes through infinity and \(\delta_0(0)\) jumps from 0 to \(\pi\). Just below \(K_0a=\pi\) the p wave shows a sharp resonance.`, tx`低いエネルギーでは s 波だけが散乱し、\(\sigma\to4\pi a_s^2\) となります。井戸を \(K_0a=\pi/2\) を越えて深くすると、束縛状態が現れ、\(a_s\) は無限大を通り過ぎ、\(\delta_0(0)\) は 0 から \(\pi\) へ跳びます。\(K_0a=\pi\) のすぐ手前では、p 波に鋭い共鳴が現れます。`));
    },
  };

  /* ================= 3. the Born approximation and form factors ================= */
  const SHAPES = [['uniform sphere', '一様な球'], ['Fermi distribution, the shape of real nuclei', '実際の原子核の形であるフェルミ分布'], ['Gaussian', 'ガウス分布']];
  D['born-form-factor'] = {
    render(ctx, v) {
      const shape = clamp(Math.round(v.shape), 0, 2), R = v.R, E = v.E, kk = E / HBARC, Fm = formFactor(shape, R);
      const QX = 3, zeros = ffZeros(Fm.F, QX), q1 = zeros[0];
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`The charge density \(\rho(r)\) of a ${SHAPES[shape][0]}, relative to its central value. ${shape === 1 ? `The surface thickness is fixed at \\(t=4.4a=${fmt(4.4 * FERMI_A, 2)}\\) fm, as in heavy nuclei. ` : shape === 2 ? 'It has the same rms radius as the uniform sphere of radius \\(R\\). ' : ''}Drag the gold point to change the radius \(R\).`, tx`${SHAPES[shape][1]}の電荷密度 \(\rho(r)\) を、中心の値に対する比で表します。${shape === 1 ? `表面の厚さは、重い原子核と同じ \\(t=4.4a=${fmt(4.4 * FERMI_A, 2)}\\) fm に固定しています。` : shape === 2 ? '半径 \\(R\\) の一様な球と同じ rms 半径をもちます。' : ''}金色の点をドラッグすると半径 \(R\) を変えられます。`));
      const rf = L.fig(c1, { x: [0, 12], y: [0, 1.15], aspect: 0.36, maxH: 160, xlabel: T(tx`radius \(r\) (fm)`, tx`半径 \(r\)（fm）`), ylabel: tx`\(\rho/\rho_0\)` });
      const rhoPts = L.sample(0, 12, 480, (r) => [r, Fm.rho(r)]);
      rf.area(rhoPts, { c: 'c3', fo: 0.3, base: 0 }); rf.line(rhoPts, { c: 'c3', w: 2.2 });
      rf.vline(Fm.rms, { c: 'muted', dash: '3 3' }); rf.text(Fm.rms, 1.06, tx`\(r_{\rm rms}\)`, { small: true, anchor: 'start', dx: 4, c: 'muted' });
      rf.handle(R, shape === 2 ? Fm.rho(R) : 0.5, { c: 'hl', axis: 'x', bounds: [1.5, 9, 0, 1.15], label: T('radius', '半径'), onDrag: (x) => ctx.set('R', Math.round(x * 20) / 20) });
      L.h('p', 'lab-cap', c1, T(tx`The form factor \(|F(q)|^2\), the Fourier transform of \(\rho\) squared, on a logarithmic scale. A sharp edge makes zeros, the first at \(qR=4.493\) for the uniform sphere; the Gaussian has none. Drag the first zero to read the radius off it.`, tx`形状因子 \(|F(q)|^2\)、つまり \(\rho\) のフーリエ変換の 2 乗を対数目盛りで表します。くっきりした縁は零点をつくり、一様な球では最初の零点が \(qR=4.493\) にあります。ガウス分布には零点がありません。最初の零点をドラッグすると、そこから半径を読み取れます。`));
      const YB = -8, ff = L.fig(c1, { x: [0, QX], y: [YB, 1.1], aspect: 0.5, maxH: 230, xlabel: T(tx`momentum transfer \(q\) (fm\(^{-1}\))`, tx`運動量移行 \(q\)（fm\(^{-1}\)）`), ylabel: tx`\(\log_{10}|F|^2\)`, ticksY: [-8, -6, -4, -2, 0].map((y) => [y, String(y).replace('-', '−')]) });
      const lg = (q) => Math.max(YB, Math.log10(Math.max(1e-12, Fm.F(q) ** 2)));
      ff.line(L.sample(0.002, QX, 900, (q) => [q, lg(q)]), { c: 'c1', w: 2.2 });
      if (shape !== 0) ff.line(L.sample(0.002, QX, 600, (q) => [q, Math.max(YB, Math.log10(Math.max(1e-12, ffUniform(q, Math.sqrt(5 / 3) * Fm.rms) ** 2)))]), { c: 'muted', w: 1.2, dash: '4 4' });
      zeros.slice(1).forEach((z) => ff.dot(z, YB + 0.25, { c: 'c1', r: 3.5, hollow: true }));
      if (q1) ff.handle(q1, YB + 0.25, { c: 'hl', axis: 'x', bounds: [0.4, QX, YB, 0], label: T('first zero', '最初の零点'), onDrag: (x) => ctx.set('R', clamp(Math.round(((R * q1) / Math.max(0.3, x)) * 20) / 20, 1.5, 9)) });
      // what the detector sees
      L.h('p', 'lab-cap', c2, T(tx`What a detector at angle \(\theta\) counts for electrons of \(${fmt(E, 0)}\) MeV: the point-charge (Mott) cross-section (dashed) times \(|F(q)|^2\), with \(q=2k\sin(\theta/2)\), \(k=E/\hbar c\). Each zero of \(F\) becomes a dip at a definite angle. The vertical axis is \(\log_{10}\) of \(\frac{1}{Z^2}\frac{d\sigma}{d\Omega}\) in μb/sr.`, tx`\(${fmt(E, 0)}\) MeV の電子について、角度 \(\theta\) の検出器が数えるものです。点電荷の（モットの）断面積（破線）に \(|F(q)|^2\) を掛けたもので、\(q=2k\sin(\theta/2)\)、\(k=E/\hbar c\) です。\(F\) の零点はそれぞれ、決まった角度でのくぼみになります。縦軸は \(\frac{1}{Z^2}\frac{d\sigma}{d\Omega}\)（μb/sr）の \(\log_{10}\) です。`));
      const thLo = 4, thHi = 120, mt = (t) => Math.log10((mottPerZ2(t * DEG, E) / 0.1) * 1e3);   // microbarn/sr per Z^2
      const yHi = Math.ceil(mt(thLo) + 0.3), yLo = Math.floor(mt(thHi) - 7.5);
      const cf = L.fig(c2, { x: [0, thHi], y: [yLo, yHi + 1.2], aspect: 0.98, maxH: 470, xlabel: T(tx`scattering angle \(\theta\) (°)`, tx`散乱角 \(\theta\)（°）`), ylabel: tx`\(\log_{10}\) (μb/sr)`, ticksX: [0, 20, 40, 60, 80, 100, 120].map((a) => [a, String(a)]) });
      cf.line(L.sample(thLo, thHi, 400, (t) => [t, mt(t)]), { c: 'muted', w: 1.4, dash: '5 4' });
      { let run = []; const flush = () => { if (run.length > 1) cf.line(run, { c: 'c1', w: 2.2 }); run = []; };
        for (const [t, y] of L.sample(thLo, thHi, 1400, (t) => { const q = 2 * kk * Math.sin((t * DEG) / 2); return [t, mt(t) + Math.log10(Math.max(1e-30, Fm.F(q) ** 2))]; })) { if (y >= yLo) run.push([t, y]); else { if (run.length) run.push([t, yLo]); flush(); run = [[t, yLo]]; } }
        flush(); }
      const ths = zeros.filter((z) => z < 2 * kk).map((z) => (2 * Math.asin(z / (2 * kk))) / DEG).filter((t) => t > thLo && t < thHi);
      if (ths.length) { cf.vline(ths[0], { c: 'hl', dash: '4 3' }); cf.text(thHi, yHi + 0.55, T(tx`first minimum \(\theta_1=${fmt(ths[0], 1)}^\circ\)`, tx`最初の極小 \(\theta_1=${fmt(ths[0], 1)}^\circ\)`), { small: true, anchor: 'end', dx: -4, c: 'hl' }); }
      L.legend(ctx.host, [{ c: 'c3', kind: 'fill', label: T('charge density', '電荷密度') }, { c: 'c1', label: T(tx`\(|F|^2\) and the cross-section`, tx`\(|F|^2\) と断面積`) }, { c: 'muted', dash: true, label: shape ? T('point charge; uniform sphere with the same rms radius', '点電荷、同じ rms 半径の一様な球') : T('point charge (Mott)', '点電荷（モット）') }, { c: 'hl', dash: true, label: T('first diffraction minimum', '最初の回折の極小') }]);
      ctx.readout([
        { k: T(tx`radius \(R\), rms radius \(\sqrt{\langle r^2\rangle}\)`, tx`半径 \(R\)、rms 半径 \(\sqrt{\langle r^2\rangle}\)`), v: tx`\(${fmt(R, 2)},\ ${fmt(Fm.rms, 3)}\ \mathrm{fm}\)` },
        { k: T(tx`first zero \(q_1\), and \(q_1R\)`, tx`最初の零点 \(q_1\) と \(q_1R\)`), v: q1 ? tx`\(${fmt(q1, 4)}\ \mathrm{fm^{-1}},\ ${fmt(q1 * R, 4)}\)` : T('none', 'なし'), tone: 'key' },
        { k: T(tx`angle of the first minimum at \(${fmt(E, 0)}\) MeV`, tx`\(${fmt(E, 0)}\) MeV での最初の極小の角度`), v: ths.length ? tx`\(${fmt(ths[0], 2)}^\circ\)` : T('out of reach', '届かない') },
        { k: T(tx`radius read off as \(4.493/q_1\)`, tx`\(4.493/q_1\) として読み取った半径`), v: q1 ? tx`\(${fmt(4.4934 / q1, 3)}\ \mathrm{fm}\)` : '–', tone: 'good' },
        { k: T(tx`largest momentum transfer \(2k\)`, tx`最大の運動量移行 \(2k\)`), v: tx`\(${fmt(2 * kk, 3)}\ \mathrm{fm^{-1}}\)` },
      ], shape === 2
        ? T('A Gaussian has no edge, so its form factor falls smoothly with no zeros. The zeros seen in real electron scattering are the signature of a fairly sharp nuclear surface.', 'ガウス分布には縁がないので、形状因子は零点なしに滑らかに下がります。実際の電子散乱で見える零点は、原子核にかなりくっきりした表面があることの証拠です。')
        : T(tx`The smallest feature a beam can resolve is about \(1/q_{\max}=1/2k\): ${q1 && q1 < 2 * kk ? 'this beam reaches the first zero, so the radius can be read off it.' : 'this beam does not reach the first zero; raise the energy.'}`, tx`ビームが見分けられる最小の構造は、およそ \(1/q_{\max}=1/2k\) です。${q1 && q1 < 2 * kk ? 'このビームは最初の零点に届くので、そこから半径を読み取れます。' : 'このビームは最初の零点に届きません。エネルギーを上げてください。'}`));
    },
  };
})();
