'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  // numbers for TeX: fixed decimals, no exponent, no negative zero
  const fmt = (x, d = 3) => { if (!Number.isFinite(x)) return '\\infty'; const a = Number(x.toFixed(d)); return a === 0 ? '0' : (a < 0 ? '-' : '') + String(Math.abs(a)); };
  const sci = (x, d = 2) => { if (!Number.isFinite(x)) return '\\infty'; if (x === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(x))); if (e >= -2 && e <= 3) return fmt(x, Math.max(0, d + 1 - Math.max(e, 0))); return `${fmt(x / 10 ** e, d)}\\times10^{${e}}`; };

  /* ---------------- models (no DOM) ----------------
   * Units: 1/(4 pi eps0) = 1, so a point charge q has potential q/r and field q r_hat/r^2, and Gauss's law reads
   * eps0 Phi = q_enc, i.e. the flux in units of 1/eps0 is the enclosed charge. Lengths are in units of a.
   * 1. Point charges in the plane z = 0 (their real 3D fields, sliced). The flux of one charge through a sphere of
   *    radius R whose centre is a distance d away: put the axis through the charge, then by symmetry
   *    eps0 Phi = (q/2) int_{-1}^{1} R^2 (R - d u) / (R^2 + d^2 - 2 R d u)^{3/2} du, integrated by adaptive Simpson
   *    after u = 1 - s^2 (which removes the endpoint singularity when the charge sits on the sphere). It is q, 0 or q/2.
   *    The mean of 1/|r - r_q| over the sphere is (1/2) int du / sqrt(R^2 + d^2 - 2 R d u) = 1/max(d, R).
   * 2. Images. Grounded plane y = 0, charge q at height d: image -q at -d; sigma(x) = -q d / (2 pi (x^2 + d^2)^{3/2})
   *    in the slice through the charge (rho = |x|), induced charge within radius rho -q (1 - d / sqrt(rho^2 + d^2)).
   *    Grounded sphere of radius a, charge at distance D from the centre: image q' = -q a/D at b = a^2/D;
   *    sigma(theta) = -q (D^2 - a^2) / (4 pi a (a^2 + D^2 - 2 a D cos theta)^{3/2}); an insulated neutral sphere adds
   *    q'' = q a/D at the centre and the uniform q/(4 pi a D). sigma = E_n / (4 pi) in these units.
   * 3. Multipoles about the origin: q = sum q_i, p = sum q_i x_i, Q_jk = sum q_i (3 x_j x_k - r^2 delta_jk);
   *    V ~ q/r + p.n/r^2 + n.Q.n/(2 r^3). A circular loop of radius a in z = 0 carrying I anticlockwise seen from +z:
   *    exact B from the complete elliptic integrals (AGM), in units of mu0 I / (2a), the field at the centre, so
   *    B_dip = (a^3 / 2 r^3)(3 (z_hat.n) n - z_hat); Biot-Savart by summing N straight pieces, as a check. */

  // adaptive Simpson
  function simpson(f, a, b, eps = 1e-11, depth = 40) {
    const c = 0.5 * (a + b), fa = f(a), fb = f(b), fc = f(c);
    const rec = (a, b, fa, fb, fc, S, eps, k) => {
      const c = 0.5 * (a + b), d = 0.5 * (a + c), e = 0.5 * (c + b), fd = f(d), fe = f(e);
      const Sl = ((c - a) / 6) * (fa + 4 * fd + fc), Sr = ((b - c) / 6) * (fc + 4 * fe + fb), S2 = Sl + Sr;
      // the tolerance never falls below rounding level, so a near-singular spike cannot force a full tree
      if (k <= 0 || Math.abs(S2 - S) <= 15 * Math.max(eps, 1e-13 * (Math.abs(Sl) + Math.abs(Sr)), 1e-15)) return S2 + (S2 - S) / 15;
      return rec(a, c, fa, fc, fd, Sl, eps / 2, k - 1) + rec(c, b, fc, fb, fe, Sr, eps / 2, k - 1);
    };
    return rec(a, b, fa, fb, fc, ((b - a) / 6) * (fa + 4 * fc + fb), eps, depth);
  }
  const S2 = Math.SQRT2;
  // eps0 * flux of a charge q a distance d from the centre of a sphere of radius R
  function fluxCharge(q, d, R, eps = 1e-11) {
    const g = (s) => {
      const u = 1 - s * s, den = R * R + d * d - 2 * R * d * u;
      if (den < 1e-28) return 2 * s * (Math.abs(d - R) < 1e-12 ? 1 / (2 * S2 * Math.max(s, 1e-300)) : 0);
      return (2 * s * R * R * (R - d * u)) / Math.pow(den, 1.5);
    };
    // the integrand peaks within about w of s = 0 when the charge is near the sphere: split there
    const w = Math.abs(R - d) / Math.sqrt(R * d + 1e-300), cut = Math.min(S2 / 2, Math.max(4 * w, 1e-6));
    return 0.5 * q * (simpson(g, 0, cut, eps / 2) + simpson(g, cut, S2, eps / 2));
  }
  // mean over the sphere of q / |r - r_q|
  function meanPotCharge(q, d, R) {
    const g = (s) => { const u = 1 - s * s, den = R * R + d * d - 2 * R * d * u; return den < 1e-28 ? (Math.abs(d - R) < 1e-12 ? S2 / R : 0) : (2 * s) / Math.sqrt(den); };
    return 0.5 * q * simpson(g, 0, S2, 1e-11);
  }
  const dist2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const pot2 = (ch, x, y) => { let s = 0; for (const c of ch) s += c.q / Math.hypot(x - c.p[0], y - c.p[1]); return s; };
  const field2 = (ch, x, y) => { let ex = 0, ey = 0; for (const c of ch) { const dx = x - c.p[0], dy = y - c.p[1], r2 = dx * dx + dy * dy, r3 = r2 * Math.sqrt(r2); ex += (c.q * dx) / r3; ey += (c.q * dy) / r3; } return [ex, ey]; };
  const fluxTotal = (ch, C, R, eps) => ch.reduce((s, c) => s + (c.q ? fluxCharge(c.q, dist2(c.p, C), R, eps) : 0), 0);
  const enclosed = (ch, C, R) => ch.reduce((s, c) => s + (dist2(c.p, C) < R ? c.q : 0), 0);
  const meanPot = (ch, C, R) => ch.reduce((s, c) => s + (c.q ? meanPotCharge(c.q, dist2(c.p, C), R) : 0), 0);
  const meanPotExact = (ch, C, R) => ch.reduce((s, c) => s + c.q / Math.max(dist2(c.p, C), R), 0);

  // images
  const sigmaPlane = (q, d, x) => (-q * d) / (TAU * Math.pow(x * x + d * d, 1.5));
  const inducedPlane = (q, d, rho) => -q * (1 - d / Math.hypot(rho, d));
  const sigmaSphere = (q, Dd, th, a = 1, neutral = false) => (-q * (Dd * Dd - a * a)) / (4 * PI * a * Math.pow(a * a + Dd * Dd - 2 * a * Dd * Math.cos(th), 1.5)) + (neutral ? q / (4 * PI * a * Dd) : 0);
  // induced charge on the cap 0..theta, closed form (grounded part) plus the uniform part if neutral
  const inducedCap = (q, Dd, th, a = 1, neutral = false) => -(q * (Dd * Dd - a * a)) / (2 * Dd) * (1 / (Dd - a) - 1 / Math.sqrt(a * a + Dd * Dd - 2 * a * Dd * Math.cos(th))) + (neutral ? (q * a * (1 - Math.cos(th))) / (2 * Dd) : 0);
  // the same by numerical integration of sigma
  const inducedCapNum = (q, Dd, th, a = 1, neutral = false) => simpson((t) => TAU * a * a * sigmaSphere(q, Dd, t, a, neutral) * Math.sin(t), 0, th, 1e-12);
  const inducedPlaneNum = (q, d, rho) => simpson((r) => TAU * r * sigmaPlane(q, d, r), 0, rho, 1e-12);
  // over the whole plane, with rho = d tan(alpha) so the infinite range becomes [0, pi/2)
  const inducedPlaneTotal = (q, d) => simpson((al) => (al >= PI / 2 ? 0 : TAU * d * Math.tan(al) * sigmaPlane(q, d, d * Math.tan(al)) * d / Math.cos(al) ** 2), 0, PI / 2, 1e-13);
  // the image system: mode 0 plane (conductor y < 0, charge at (0, s)); 1 grounded sphere; 2 insulated neutral sphere
  // (sphere radius 1 at the origin, charge at (1 + s, 0)). Returns the real charge, its images and the conductor's potential.
  function imageSystem(mode, q, s) {
    if (mode === 0) return { mode, q, d: s, real: { q, p: [0, s] }, images: [{ q: -q, p: [0, -s] }], Vc: 0, inside: (x, y) => y < 0 };
    const Dd = 1 + s, b = 1 / Dd, qi = -q / Dd, images = [{ q: qi, p: [b, 0] }];
    if (mode === 2) images.push({ q: q / Dd, p: [0, 0] });
    return { mode, q, d: Dd, b, qi, real: { q, p: [Dd, 0] }, images, Vc: mode === 2 ? q / Dd : 0, inside: (x, y) => x * x + y * y < 1 };
  }
  // force on the real charge (positive = away from the conductor)
  function imageForce(sys) {
    if (sys.mode === 0) return -(sys.q * sys.q) / (4 * sys.d * sys.d);
    let F = (sys.q * sys.qi) / (sys.d - sys.b) ** 2;
    if (sys.mode === 2) F += (sys.q * (sys.q / sys.d)) / (sys.d * sys.d);
    return F;
  }

  // multipoles
  const CFG = [
    { ch: [{ q: 2, p: [0.45, 0.15, 0.35] }, { q: -1, p: [-0.5, 0.35, -0.15] }, { q: 1, p: [0.05, -0.55, -0.4] }] },
    { ch: [{ q: 1, p: [0, 0, 0.5] }, { q: -1, p: [0, 0, -0.5] }] },
    { ch: [{ q: 1, p: [0, 0, 0.6] }, { q: -2, p: [0, 0, 0] }, { q: 1, p: [0, 0, -0.6] }] },
    { ch: [{ q: 1, p: [0.5, 0.5, 0] }, { q: -1, p: [-0.5, 0.5, 0] }, { q: 1, p: [-0.5, -0.5, 0] }, { q: -1, p: [0.5, -0.5, 0] }] },
  ];
  function moments(ch) {
    let q = 0; const p = [0, 0, 0], Q = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (const c of ch) {
      const x = c.p, r2 = x[0] * x[0] + x[1] * x[1] + x[2] * x[2]; q += c.q;
      for (let i = 0; i < 3; i++) { p[i] += c.q * x[i]; for (let j = 0; j < 3; j++) Q[i][j] += c.q * (3 * x[i] * x[j] - (i === j ? r2 : 0)); }
    }
    return { q, p, Q };
  }
  const pot3 = (ch, x) => { let s = 0; for (const c of ch) s += c.q / Math.hypot(x[0] - c.p[0], x[1] - c.p[1], x[2] - c.p[2]); return s; };
  const grad3 = (ch, x) => { const g = [0, 0, 0]; for (const c of ch) { const d = [x[0] - c.p[0], x[1] - c.p[1], x[2] - c.p[2]], r2 = d[0] * d[0] + d[1] * d[1] + d[2] * d[2], r3 = r2 * Math.sqrt(r2); for (let i = 0; i < 3; i++) g[i] -= (c.q * d[i]) / r3; } return g; };
  // the three terms at the point x
  function multipoleTerms(m, x) {
    const r = Math.hypot(x[0], x[1], x[2]), n = x.map((t) => t / r);
    let nQn = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) nQn += n[i] * m.Q[i][j] * n[j];
    return [m.q / r, (m.p[0] * n[0] + m.p[1] * n[1] + m.p[2] * n[2]) / (r * r), nQn / (2 * r * r * r)];
  }
  // complete elliptic integrals K(m), E(m), parameter m = k^2, by the arithmetic-geometric mean
  function ellipKE(m) {
    let a = 1, b = Math.sqrt(1 - m), s = 0.5 * m, pw = 0.5;
    for (let i = 0; i < 40; i++) { const c = 0.5 * (a - b), an = 0.5 * (a + b); b = Math.sqrt(a * b); a = an; pw *= 2; s += pw * c * c; if (Math.abs(c) < 1e-17) break; }
    const K = PI / (2 * a); return { K, E: K * (1 - s) };
  }
  // loop of radius a (default 1): [B_rho, B_z] in units of mu0 I / (2a)
  function loopB(rho, z, a = 1) {
    if (rho < 1e-9) return [0, (a * a * a) / Math.pow(a * a + z * z, 1.5)];
    const A2 = (a + rho) ** 2 + z * z, B2 = (a - rho) ** 2 + z * z, m = (4 * a * rho) / A2, { K, E } = ellipKE(m), sA = Math.sqrt(A2), k = a / (PI * sA);
    return [((k * z) / rho) * (-K + ((a * a + rho * rho + z * z) / B2) * E), k * (K + ((a * a - rho * rho - z * z) / B2) * E)];
  }
  const loopBxyz = (x, a = 1) => { const rho = Math.hypot(x[0], x[1]), [br, bz] = loopB(rho, x[2], a); return rho < 1e-9 ? [0, 0, bz] : [(br * x[0]) / rho, (br * x[1]) / rho, bz]; };
  // Biot-Savart: (a / 2 pi) sum dl x R / |R|^3 over N straight pieces, in the same units
  function biotSavart(x, N = 720, a = 1) {
    const B = [0, 0, 0];
    for (let i = 0; i < N; i++) {
      const t0 = (i / N) * TAU, t1 = ((i + 1) / N) * TAU, tm = 0.5 * (t0 + t1);
      const dl = [a * (Math.cos(t1) - Math.cos(t0)), a * (Math.sin(t1) - Math.sin(t0)), 0], P = [a * Math.cos(tm), a * Math.sin(tm), 0];
      const R = [x[0] - P[0], x[1] - P[1], x[2] - P[2]], r3 = Math.pow(R[0] * R[0] + R[1] * R[1] + R[2] * R[2], 1.5);
      B[0] += (dl[1] * R[2] - dl[2] * R[1]) / r3; B[1] += (dl[2] * R[0] - dl[0] * R[2]) / r3; B[2] += (dl[0] * R[1] - dl[1] * R[0]) / r3;
    }
    return B.map((b) => (b * a) / TAU);
  }
  const dipoleB = (x, a = 1) => { const r = Math.hypot(x[0], x[1], x[2]), n = x.map((t) => t / r), k = (a * a * a) / (2 * r * r * r); return [k * 3 * n[2] * n[0], k * 3 * n[2] * n[1], k * (3 * n[2] * n[2] - 1)]; };
  // flux function psi = rho A_phi (constant along field lines), in units of mu0 I / (2 pi) ... times a, for the checks
  function loopPsi(rho, z, a = 1) {
    if (rho < 1e-12) return 0;
    const m = (4 * a * rho) / ((a + rho) ** 2 + z * z), { K, E } = ellipKE(m), k = Math.sqrt(m);
    return rho * (2 / k) * Math.sqrt(a / rho) * ((1 - m / 2) * K - E);
  }
  // marching tetrahedra: the surface fn = level over the cube [-B, B]^3 with N cells a side; returns flat triangle positions
  const TETS = [[0, 5, 1, 6], [0, 1, 2, 6], [0, 2, 3, 6], [0, 3, 7, 6], [0, 7, 4, 6], [0, 4, 5, 6]];
  const CORN = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]];
  function isoSurface(fn, B, N, levels) {
    const M1 = N + 1, h = (2 * B) / N, g = new Float64Array(M1 * M1 * M1);
    for (let k = 0; k <= N; k++) for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const v = fn(-B + i * h, -B + j * h, -B + k * h); g[(k * M1 + j) * M1 + i] = Number.isFinite(v) ? clamp(v, -1e6, 1e6) : 1e6; }
    const out = levels.map(() => []), cv = new Float64Array(8), cp = CORN.map(() => [0, 0, 0]);
    for (let k = 0; k < N; k++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      let lo = Infinity, hi = -Infinity;
      for (let c = 0; c < 8; c++) { const o = CORN[c], val = g[((k + o[2]) * M1 + j + o[1]) * M1 + i + o[0]]; cv[c] = val; if (val < lo) lo = val; if (val > hi) hi = val; cp[c][0] = -B + (i + o[0]) * h; cp[c][1] = -B + (j + o[1]) * h; cp[c][2] = -B + (k + o[2]) * h; }
      levels.forEach((lev, li) => {
        if (lev < lo || lev > hi) return;
        const arr = out[li];
        for (const t of TETS) {
          const pos = [], neg = [];
          for (const c of t) (cv[c] > lev ? pos : neg).push(c);
          if (!pos.length || !neg.length) continue;
          const ed = (a, b) => { const s = (lev - cv[a]) / (cv[b] - cv[a]); return [cp[a][0] + s * (cp[b][0] - cp[a][0]), cp[a][1] + s * (cp[b][1] - cp[a][1]), cp[a][2] + s * (cp[b][2] - cp[a][2])]; };
          if (pos.length === 1 || neg.length === 1) { const [o, r] = pos.length === 1 ? [pos[0], neg] : [neg[0], pos]; arr.push(...ed(o, r[0]), ...ed(o, r[1]), ...ed(o, r[2])); }
          else { const [p0, p1] = pos, [n0, n1] = neg, A = ed(p0, n0), Bq = ed(p0, n1), C = ed(p1, n1), Dq = ed(p1, n0); arr.push(...A, ...Bq, ...C, ...A, ...C, ...Dq); }
        }
      });
    }
    return out.map((a) => new Float32Array(a));
  }
  // loop field lines in the meridian plane through azimuth phi: seeds on the disc at rho0, traced by RK4 in arclength
  function loopLine(rho0, a = 1, Rmax = 7.5) {
    const dir = (p) => { const [br, bz] = loopB(Math.abs(p[0]), p[1], a), s = Math.sign(p[0]) || 1, m = Math.hypot(br, bz) || 1; return [(s * br) / m, bz / m]; };
    let p = [rho0, 0]; const pts = [p];
    for (let k = 0; k < 2400; k++) {
      const dw = Math.hypot(Math.abs(p[0]) - a, p[1]), h = clamp(0.012 + 0.045 * dw, 0.012, 0.16);
      const k1 = dir(p), k2 = dir([p[0] + (h / 2) * k1[0], p[1] + (h / 2) * k1[1]]), k3 = dir([p[0] + (h / 2) * k2[0], p[1] + (h / 2) * k2[1]]), k4 = dir([p[0] + h * k3[0], p[1] + h * k3[1]]);
      const q = [p[0] + (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), p[1] + (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])];
      if (k > 10 && p[1] < 0 && q[1] >= 0 && Math.abs(q[0]) < a) { pts.push([rho0, 0]); return { pts, closed: true }; }
      p = q; pts.push(p);
      if (Math.hypot(p[0], p[1]) > Rmax) return { pts, closed: false };
    }
    return { pts, closed: false };
  }

  const M = { simpson, fluxCharge, meanPotCharge, pot2, field2, fluxTotal, enclosed, meanPot, meanPotExact, sigmaPlane, inducedPlane, inducedPlaneNum, inducedPlaneTotal, sigmaSphere, inducedCap, inducedCapNum, imageSystem, imageForce, CFG, moments, pot3, grad3, multipoleTerms, ellipKE, loopB, loopBxyz, biotSavart, dipoleB, loopPsi, isoSurface, loopLine };
  (window.LabModels = window.LabModels || {}).electrostatics = M;

  /* ---------------- shared drawing helpers ---------------- */
  // marching squares: one point list with null breaks, all levels together
  function contours(fn, x0, x1, y0, y1, nx, ny, levels) {
    const g = new Float64Array((nx + 1) * (ny + 1));
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) g[j * (nx + 1) + i] = fn(x0 + ((x1 - x0) * i) / nx, y0 + ((y1 - y0) * j) / ny);
    const out = [], dx = (x1 - x0) / nx, dy = (y1 - y0) / ny;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const v = [g[j * (nx + 1) + i], g[j * (nx + 1) + i + 1], g[(j + 1) * (nx + 1) + i + 1], g[(j + 1) * (nx + 1) + i]];
      if (v.some((q) => !Number.isFinite(q))) continue;
      const lo = Math.min(...v), hi = Math.max(...v), X = x0 + i * dx, Y = y0 + j * dy;
      const P = [[X, Y], [X + dx, Y], [X + dx, Y + dy], [X, Y + dy]];
      for (const c of levels) {
        if (c < lo || c >= hi) continue;
        const pts = [];
        for (let e = 0; e < 4; e++) { const p = v[e] - c, q = v[(e + 1) % 4] - c; if ((p < 0) !== (q < 0)) { const t = p / (p - q); pts.push([P[e][0] + t * (P[(e + 1) % 4][0] - P[e][0]), P[e][1] + t * (P[(e + 1) % 4][1] - P[e][1])]); } }
        if (pts.length >= 2) { out.push(pts[0], pts[1], null); if (pts.length === 4) out.push(pts[2], pts[3], null); }
      }
    }
    return out;
  }
  const tone = (q) => (q > 0 ? 'pos' : q < 0 ? 'neg' : 'muted');
  const qstr = (q) => (q > 0 ? '+' : q < 0 ? '−' : '') + (Math.abs(q) === 1 ? '' : fmt(Math.abs(q), 1)) + (q === 0 ? '0' : '');
  const qtex = (q) => (q > 0 ? '+' : q < 0 ? '-' : '') + (q === 0 ? '0' : fmt(Math.abs(q), 2)) + 'q';
  const cmV = (u, s) => { const w = Number.isFinite(u) ? Math.tanh(u / s) : Math.sign(u) || 0; return L.cmaps.div(0.88 * w); };

  /* ================= 1. Gauss's law and the potential ================= */
  const X1 = [-2.8, 2.8], Y1 = [-1.75, 1.75], RMAX = 3.2;
  const DEFPOS = [[-1.25, 0.3], [-0.15, -0.6], [1.4, 0.55]];
  const LEV1 = [0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4, 6].flatMap((x) => [x, -x]).concat([0]);
  D['estat-gauss'] = {
    render(ctx, v) {
      const st = ctx.state;
      st.anim?.stop();
      if (!st.pos) st.pos = DEFPOS.map((p) => p.slice());
      const qs = [v.q1, v.q2, v.q3], ch = st.pos.map((p, i) => ({ q: qs[i], p })), live = ch.filter((c) => c.q !== 0), C = [v.cx, v.cy];
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Three point charges in the plane \(z=0\), with their full three-dimensional fields: the potential \(V\) as colour, equipotentials as thin lines, field lines leaving positive charges and ending on negative ones. The gold circle is the slice through a Gaussian sphere; its rim is warm where \(\mathbf E\cdot\hat{\mathbf n}>0\) (flux out) and cool where flux goes in. Drag the charges, the centre of the sphere and the point on its rim.`, tx`平面 \(z=0\) に置いた三つの点電荷と、その 3 次元の場です。電位 \(V\) を色で、等電位線を細い線で示し、力線は正の電荷から出て負の電荷で終わります。金色の円はガウス球の断面で、縁は \(\mathbf E\cdot\hat{\mathbf n}>0\)（外向きの流束）のところで暖色、流束が入るところで寒色になります。電荷、球の中心、縁の点をドラッグできます。`));
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The flux through the sphere, times \(\varepsilon_0\), as its radius grows from \(0\) with the centre fixed. The solid curve is the surface integral computed numerically; the dashed steps are the enclosed charge. They agree, jumping by \(q_i\) exactly as the sphere swallows each charge. Press Play to grow it.`, tx`中心を固定して半径を \(0\) から大きくしたときの、球を貫く流束の \(\varepsilon_0\) 倍です。実線は面積分を数値的に計算したもの、破線の階段は囲まれた電荷です。両者は一致し、球が電荷を飲み込むたびにちょうど \(q_i\) だけ跳びます。再生すると球が膨らみます。`));
      const f = L.fig(c1, { x: X1, y: Y1, equal: true, axes: false, grid: false, maxH: 470 });
      const phi = (x, y) => pot2(live, x, y);
      f.raster((x, y) => cmV(phi(x, y), 2.2), { res: 2 });
      f.line(contours(phi, X1[0], X1[1], Y1[0], Y1[1], f.small ? 90 : 140, f.small ? 56 : 88, LEV1), { c: 'ink', w: 0.9, op: 0.42, layer: 'under' });
      // field lines: a number proportional to |q| from each charge of the sign that has more charge
      const qp = live.filter((c) => c.q > 0).reduce((s, c) => s + c.q, 0), qn = -live.filter((c) => c.q < 0).reduce((s, c) => s + c.q, 0), sign = qp >= qn ? 1 : -1;
      const emit = live.filter((c) => c.q * sign > 0), sinks = live.filter((c) => c.q * sign < 0), seeds = [];
      emit.forEach((c) => { const n = Math.round(8 * Math.abs(c.q)); for (let k = 0; k < n; k++) { const t = ((k + 0.5) / n) * TAU + 0.2; seeds.push([c.p[0] + 0.07 * Math.cos(t), c.p[1] + 0.07 * Math.sin(t)]); } });
      if (seeds.length) f.stream((x, y) => { const e = field2(live, x, y); return [sign * e[0], sign * e[1]]; }, seeds, { both: false, c: 'ink', w: 1.25, op: 0.62, h: 0.014, steps: 900, stop: (p) => sinks.some((c) => Math.hypot(p[0] - c.p[0], p[1] - c.p[1]) < 0.06) });
      ch.forEach((c, i) => {
        f.handle(c.p[0], c.p[1], { c: tone(c.q), r: 11, label: T(`charge ${i + 1}`, `電荷 ${i + 1}`), bounds: [X1[0] + 0.15, X1[1] - 0.15, Y1[0] + 0.15, Y1[1] - 0.15], onDrag: (x, y) => { st.pos[i] = [x, y]; ctx.redraw(); } });
        f.text(c.p[0], c.p[1], tx`\(q_${i + 1}\)`, { c: 'ink', anchor: 'start', dx: 13, dy: -9, small: true, layer: 'main' });
      });
      f.handle(C[0], C[1], { c: 'hl', r: 7, label: T('centre of the Gaussian sphere', 'ガウス球の中心'), bounds: [-2.4, 2.4, -1.5, 1.5], snap: 0.05, onDrag: (x, y) => { ctx.set('cx', x, true); ctx.set('cy', y); } });
      const RIM = 35 * DEG;
      f.handle(C[0] + v.R * Math.cos(RIM), C[1] + v.R * Math.sin(RIM), { c: 'hl', r: 7, label: T('radius of the Gaussian sphere', 'ガウス球の半径'), onDrag: (x, y) => ctx.set('R', clamp(Math.hypot(x - C[0], y - C[1]), 0.2, 2.6)) });

      // the flux staircase
      const dists = ch.map((c) => dist2(c.p, C));
      const curve = L.sample(0.004, RMAX, 240, (R) => [R, fluxTotal(live, C, R, 1e-8)]);
      const qin = (R) => enclosed(live, C, R);
      let lo = 0, hi = 0; for (const [, y] of curve) { lo = Math.min(lo, y); hi = Math.max(hi, y); }
      lo = Math.floor(lo - 0.6); hi = Math.ceil(hi + 0.6);
      const g = L.fig(c2, { x: [0, RMAX], y: [lo, hi], aspect: 0.72, maxH: 360, xlabel: T(tx`radius \(R\)`, tx`半径 \(R\)`), ylabel: tx`\(\varepsilon_0\Phi\ /\ q\)`, ticksY: L.seq(hi - lo + 1, (i) => [lo + i, String(lo + i)]).filter((t, i, a) => a.length < 9 || t[0] % 2 === 0) });
      g.hline(0, { c: 'muted', w: 1 });
      ch.forEach((c, i) => { if (c.q && dists[i] < RMAX) { g.vline(dists[i], { c: tone(c.q), dash: '2 4', w: 1, op: 0.8 }); g.text(dists[i], hi, tx`\(q_${i + 1}\)`, { c: tone(c.q), anchor: 'middle', dy: 14, small: true }); } });
      const steps = []; let prev = qin(0.001); steps.push([0, prev]);
      [...dists].map((d, i) => [d, i]).sort((a, b) => a[0] - b[0]).forEach(([d]) => { if (d < RMAX) { steps.push([d, prev]); prev = qin(d + 1e-9); steps.push([d, prev]); } });
      steps.push([RMAX, prev]);
      g.line(steps, { c: 'c2', w: 2, dash: '6 4' });
      g.line(curve, { c: 'c1', w: 1.4, op: 0.45 });
      g.handle(v.R, fluxTotal(live, C, v.R), { c: 'hl', axis: 'x', bounds: [0.2, 2.6, lo, hi], label: T('radius', '半径'), onDrag: (x) => ctx.set('R', x) });
      st.ah = L.h('div', '', c2);

      const drawR = (R) => {
        f.clear('over'); g.clear('over');
        // the sphere's slice, its rim coloured by the sign of E.n, enclosed charges ringed in gold
        f.circle(C[0], C[1], R, { c: 'hl', fill: true, fo: 0.07, w: 0, layer: 'over' });
        const n = 144; let segP = [], cur = null;
        const flush = () => { if (segP.length > 1) f.line(segP, { c: cur, w: 3.4, layer: 'over' }); };
        for (let k = 0; k <= n; k++) {
          const t = (k / n) * TAU, p = [C[0] + R * Math.cos(t), C[1] + R * Math.sin(t)], e = field2(live, p[0], p[1]), en = e[0] * Math.cos(t) + e[1] * Math.sin(t), cc = en >= 0 ? 'pos' : 'neg';
          if (cc !== cur) { if (segP.length) segP.push(p); flush(); segP = [p]; cur = cc; } else segP.push(p);
        }
        flush();
        f.circle(C[0], C[1], R, { c: 'hl', w: 1, dash: '3 3', layer: 'over' });
        ch.forEach((c, i) => { if (c.q && dists[i] < R) f.circle(c.p[0], c.p[1], 0.17, { c: 'hl', w: 2.2, layer: 'over' }); });
        f.text(C[0] + R * Math.cos(RIM), C[1] + R * Math.sin(RIM), tx`\(R\)`, { c: 'hl', anchor: 'start', dx: 9, dy: -6, layer: 'over' });
        const done = curve.filter((p) => p[0] <= R);
        if (done.length > 1) g.line(done, { c: 'c1', w: 2.6, layer: 'over' });
        g.dot(R, fluxTotal(live, C, R), { c: 'hl', r: 4.5, layer: 'over' });
      };
      st.anim = L.animator(st.ah, (dt, t, lab) => { const u = Math.min(1, t / 4); drawR(Math.max(0.01, u * v.R)); lab.textContent = T(`R = ${(u * v.R).toFixed(2)}`, `R = ${(u * v.R).toFixed(2)}`); return u < 1; }, { autoplay: false, once: true, initialT: 99, playLabel: T('Grow the sphere', '球を膨らませる') });

      L.legend(ctx.host, [{ c: 'pos', kind: 'fill', label: T('positive potential, outward flux', '正の電位、外向きの流束') }, { c: 'neg', kind: 'fill', label: T('negative potential, inward flux', '負の電位、内向きの流束') }, { c: 'ink', label: T('field lines and equipotentials', '力線と等電位線') }, { c: 'c1', label: T(tx`\(\varepsilon_0\oint\mathbf E\cdot d\mathbf A\), numerical`, tx`\(\varepsilon_0\oint\mathbf E\cdot d\mathbf A\)（数値計算）`) }, { c: 'c2', dash: true, label: T(tx`enclosed charge \(q_{\rm enc}\)`, tx`囲まれた電荷 \(q_{\rm enc}\)`) }]);
      const F = fluxTotal(live, C, v.R), Q = enclosed(live, C, v.R), mean = meanPot(live, C, v.R), meanX = meanPotExact(live, C, v.R), inside = ch.filter((c, i) => c.q && dists[i] < v.R).length;
      const onRim = ch.some((c, i) => c.q && Math.abs(dists[i] - v.R) < 0.02);
      ctx.readout([
        { k: T(tx`enclosed charge \(q_{\rm enc}\)`, tx`囲まれた電荷 \(q_{\rm enc}\)`), v: tx`\(${fmt(Q, 2)}\,q\)`, tone: 'key' },
        { k: T(tx`\(\varepsilon_0\Phi=\varepsilon_0\oint\mathbf E\cdot d\mathbf A\), by quadrature`, tx`数値積分した \(\varepsilon_0\Phi=\varepsilon_0\oint\mathbf E\cdot d\mathbf A\)`), v: tx`\(${fmt(F, 6)}\,q\)`, tone: Math.abs(F - Q) < 1e-6 ? 'good' : 'warn' },
        { k: T('charges inside', '内部の電荷の数'), v: String(inside) },
        { k: T(tx`mean of \(V\) over the sphere`, tx`球面上の \(V\) の平均`), v: tx`\(${fmt(mean, 4)}\)` },
        { k: tx`\(\sum_{\rm out}q_i/d_i+\sum_{\rm in}q_i/R\)`, v: tx`\(${fmt(meanX, 4)}\)` },
        { k: T(tx`\(V\) at the centre`, tx`中心の \(V\)`), v: tx`\(${fmt(phi(C[0], C[1]), 4)}\)` },
      ], onRim
        ? T('A charge sits on the sphere: half of its flux goes through, and the integral gives half its charge.', '電荷が球面上にあります。流束の半分だけが通り抜け、積分はその電荷の半分になります。')
        : T(tx`Potentials are in units of \(q/4\pi\varepsilon_0 a\) and lengths in \(a\). Charges outside contribute flux in and out in equal measure. The mean of \(V\) over a sphere equals the potential the outside charges make at its centre, plus \(q_{\rm enc}/R\): so where there is no charge, \(V\) has no maximum or minimum.`, tx`電位は \(q/4\pi\varepsilon_0 a\)、長さは \(a\) を単位とします。外側の電荷による流束は、入る量と出る量が等しくなります。球面上の \(V\) の平均は、外側の電荷が中心につくる電位に \(q_{\rm enc}/R\) を加えたものに等しくなります。そのため電荷のないところで \(V\) は極大にも極小にもなりません。`));
    },
  };

  /* ================= 2. images: grounded plane, grounded sphere, insulated sphere ================= */
  const BOX2 = [{ x: [-2.9, 2.9], y: [-1.1, 2.95] }, { x: [-1.75, 4.1], y: [-1.92, 1.92] }];
  D['estat-images'] = {
    render(ctx, v) {
      const mode = Math.round(v.mode), q = v.q, s = v.s, sys = imageSystem(mode, q, s), box = BOX2[mode ? 1 : 0];
      const all = [sys.real, ...sys.images];
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), mode === 0
        ? T(tx`A charge \(q\) at height \(d\) above a grounded conducting plane. Above the plane the potential is exactly that of \(q\) and an image \(-q\) at depth \(d\) (dashed): it is zero on the plane and has the right charge in the region, so by uniqueness it is the solution. Below, inside the metal, \(V=0\) and there is no field. The band on the surface is the induced charge. Drag the charge.`, tx`接地した導体平面の上、高さ \(d\) に置いた電荷 \(q\) です。平面より上の電位は、\(q\) と深さ \(d\) にある鏡像 \(-q\)（破線）の電位にちょうど等しくなります。これは平面上で 0 になり、領域の中に正しい電荷をもつので、一意性によってこれが解です。下側の金属の中では \(V=0\) で、場はありません。表面の帯は誘導電荷です。電荷をドラッグしてください。`)
        : T(tx`A charge \(q\) at distance \(D\) from the centre of a conducting sphere of radius \(a\). The image \(q'=-qa/D\) at \(b=a^2/D\) (dashed) makes the sphere an equipotential at \(V=0\)${mode === 2 ? tx`; an insulated sphere that carries no net charge also needs \(+qa/D\) at its centre, which raises it to \(V=q/D\)` : ''}. Outside, the potential of \(q\) and its images is the true potential. The band on the surface is the induced charge. Drag the charge.`, tx`半径 \(a\) の導体球の中心から距離 \(D\) にある電荷 \(q\) です。\(b=a^2/D\) にある鏡像 \(q'=-qa/D\)（破線）によって、球面は \(V=0\) の等電位面になります${mode === 2 ? tx`。正味の電荷をもたない絶縁された球では、さらに中心に \(+qa/D\) が必要で、球の電位は \(V=q/D\) に上がります` : ''}。外側では、\(q\) と鏡像の電位が本当の電位です。表面の帯は誘導電荷です。電荷をドラッグしてください。`));
      L.setText(L.h('p', 'lab-cap', c2), mode === 0
        ? T(tx`Induced surface charge \(\sigma\) along the plane, in units of \(q/a^2\), and the charge \(Q(\rho)\) induced within a distance \(\rho\) of the foot of the perpendicular. It creeps towards \(-q\): all of the field lines end on the plane, but only slowly, as \(1/\rho\).`, tx`平面に沿った誘導表面電荷 \(\sigma\)（単位 \(q/a^2\)）と、垂線の足から距離 \(\rho\) 以内に誘導される電荷 \(Q(\rho)\) です。\(Q\) は \(-q\) にゆっくり近づきます。力線はすべて平面で終わりますが、その近づき方は \(1/\rho\) のように遅いのです。`)
        : T(tx`Induced surface charge \(\sigma\) against the angle \(\theta\) from the point nearest the charge, and the charge \(Q(\theta)\) on the cap up to \(\theta\), integrated numerically. ${mode === 1 ? tx`It ends at \(-qa/D\): only part of the flux of \(q\) reaches a grounded sphere.` : tx`It ends at \(0\): the near side is negative, the far side positive.`}`, tx`電荷に最も近い点から測った角 \(\theta\) に対する誘導表面電荷 \(\sigma\) と、\(\theta\) までの帽子の部分の電荷 \(Q(\theta)\)（数値積分）です。${mode === 1 ? tx`\(Q\) は \(-qa/D\) で終わります。接地した球に届くのは \(q\) の流束の一部だけです。` : tx`\(Q\) は \(0\) で終わります。近い側は負に、遠い側は正に帯電します。`}`));
      const f = L.fig(c1, { x: box.x, y: box.y, equal: true, axes: false, grid: false, maxH: 470 });
      const V = (x, y) => (sys.inside(x, y) ? sys.Vc : pot2(all, x, y));
      const Vout = (x, y) => (sys.inside(x, y) ? NaN : pot2(all, x, y));
      f.raster((x, y) => cmV(V(x, y), 1.6), { res: 2 });
      const lev = [0.1, 0.2, 0.35, 0.5, 0.75, 1, 1.5, 2, 3, 5].flatMap((x) => [x * q, -x * q]);
      f.line(contours(Vout, box.x[0], box.x[1], box.y[0], box.y[1], f.small ? 100 : 150, f.small ? 66 : 100, lev), { c: 'ink', w: 0.9, op: 0.4, layer: 'under' });
      // field lines from q; with an insulated sphere also from the positively charged far side
      const E = (x, y) => field2(all, x, y), seeds = [], nq = Math.round(14 * q);
      for (let k = 0; k < nq; k++) { const t = ((k + 0.5) / nq) * TAU + (mode ? PI : -PI / 2); seeds.push([sys.real.p[0] + 0.07 * Math.cos(t), sys.real.p[1] + 0.07 * Math.sin(t)]); }
      if (mode === 2) {
        // quantiles of the positive surface charge in the slice, mirrored
        const th0 = Math.acos(clamp((1 + sys.d * sys.d - Math.pow(((sys.d * sys.d - 1) * sys.d), 2 / 3)) / (2 * sys.d), -1, 1));
        // positive charge on the far cap, theta0..pi, and one line per side for each 0.1 q of it, placed at its quantiles
        const qPlus = -inducedCap(q, sys.d, th0, 1, true), nP = Math.max(1, Math.round(5 * qPlus));
        for (let k = 0; k < nP; k++) {
          const target = ((k + 0.5) / nP) * qPlus; let lo = th0, hi = PI;
          for (let it = 0; it < 40; it++) { const mid = 0.5 * (lo + hi); if (inducedCap(q, sys.d, mid, 1, true) - inducedCap(q, sys.d, th0, 1, true) < target) lo = mid; else hi = mid; }
          for (const sg of [1, -1]) seeds.push([1.03 * Math.cos(sg * lo), 1.03 * Math.sin(sg * lo)]);
        }
      }
      f.stream((x, y) => E(x, y), seeds, { both: false, c: 'ink', w: 1.25, op: 0.62, h: 0.012, steps: 1100, stop: (p) => sys.inside(p[0], p[1]) });
      // the conductor, the induced charge band, the images
      const sMax = mode === 0 ? Math.abs(sigmaPlane(q, s, 0)) : Math.max(Math.abs(sigmaSphere(q, sys.d, 0, 1, mode === 2)), Math.abs(sigmaSphere(q, sys.d, PI, 1, mode === 2)));
      if (mode === 0) {
        f.rect(box.x[0], box.y[0], box.x[1] - box.x[0], -box.y[0], { c: 'muted', fill: true, fo: 0.32, nostroke: true });
        for (let i = 0; i < 160; i++) { const x0 = box.x[0] + ((box.x[1] - box.x[0]) * i) / 160, x1 = x0 + (box.x[1] - box.x[0]) / 160, sg = sigmaPlane(q, s, 0.5 * (x0 + x1)); f.seg([x0, -0.035], [x1, -0.035], { c: sg < 0 ? 'neg' : 'pos', w: 5, op: 0.08 + 0.92 * Math.abs(sg) / sMax }); }
        f.seg([box.x[0], 0], [box.x[1], 0], { c: 'ink', w: 1.4 });
        f.text(box.x[0], box.y[0], T(String.raw`grounded conductor, \(V=0\)`, String.raw`接地した導体、\(V=0\)`), { anchor: 'start', dx: 8, dy: -10, small: true, c: 'ink' });
      } else {
        f.circle(0, 0, 1, { c: 'muted', fill: true, fo: 0.32, w: 0 });
        for (let i = 0; i < 180; i++) { const t0 = (i / 180) * TAU, t1 = ((i + 1) / 180) * TAU, sg = sigmaSphere(q, sys.d, 0.5 * (t0 + t1), 1, mode === 2); f.line([[0.965 * Math.cos(t0), 0.965 * Math.sin(t0)], [0.965 * Math.cos(t1), 0.965 * Math.sin(t1)]], { c: sg < 0 ? 'neg' : 'pos', w: 5, op: 0.08 + 0.92 * Math.abs(sg) / sMax }); }
        f.circle(0, 0, 1, { c: 'ink', w: 1.4 });
        f.text(-0.62, -0.86, mode === 1 ? tx`\(V=0\)` : tx`\(V=q/D\)`, { small: true, c: 'ink', anchor: 'middle', dy: 4 });
      }
      if (mode === 0 && -s < box.y[0] + 0.12) { f.arrow([0, box.y[0] + 0.45], [0, box.y[0] + 0.05], { c: tone(-q), w: 1.6, dash: '3 2' }); f.text(0, box.y[0] + 0.25, T(tx`image \(-q\) at depth \(d\), below the frame`, tx`鏡像 \(-q\) は深さ \(d\)、図の下の外`), { c: 'ink', anchor: 'start', dx: 10, dy: 4, small: true, layer: 'over' }); }
      sys.images.forEach((im, i) => {
        if (mode === 0 && -s < box.y[0] + 0.12) return;
        f.circle(im.p[0], im.p[1], 0.09, { c: tone(im.q), w: 1.8, dash: '3 2' });
        const lbl = mode === 0 ? tx`image \(-q\)` : i === 0 ? tx`\(q'=${fmt(im.q, 3)}\)` : tx`\(+${fmt(im.q, 3)}\)`;
        f.text(im.p[0], im.p[1], mode === 0 ? T(lbl, tx`鏡像 \(-q\)`) : lbl, { c: 'ink', anchor: mode === 0 ? 'start' : i === 0 ? 'end' : 'middle', dx: mode === 0 ? 14 : i === 0 ? -8 : 0, dy: mode === 0 ? 4 : i === 0 ? -14 : 24, small: true, layer: 'over' });
      });
      // dimension: d or D
      if (mode === 0) { f.seg([0.42, 0], [0.42, s], { c: 'c2', w: 1.6, dash: '4 3' }); f.text(0.42, s / 2, tx`\(d\)`, { c: 'c2', anchor: 'start', dx: 6, dy: 5 }); }
      else { f.seg([0, -1.35], [sys.d, -1.35], { c: 'c2', w: 1.4, dash: '4 3' }); f.text(sys.d / 2, -1.35, tx`\(D\)`, { c: 'c2', anchor: 'middle', dy: 18 }); f.seg([0, 0], [Math.cos(2.3), Math.sin(2.3)], { c: 'ink', w: 1, op: 0.6 }); f.text(0.5 * Math.cos(2.3), 0.5 * Math.sin(2.3), tx`\(a\)`, { c: 'ink', anchor: 'end', dx: -4, dy: -4, small: true }); }
      const rp = sys.real.p;
      f.handle(rp[0], rp[1], { c: 'hl', r: 11, label: T('the charge q', '電荷 q'), axis: mode === 0 ? 'y' : 'x', bounds: mode === 0 ? [-1, 1, 0.1, 2.5] : [1.1, 3.5, -1, 1], onDrag: (x, y) => ctx.set('s', mode === 0 ? y : x - 1) });
      f.text(rp[0], rp[1], tx`\(q\)`, { c: 'ink', anchor: 'start', dx: 14, dy: -10, layer: 'over' });

      // sigma and the induced charge
      const neutral = mode === 2;
      const sig = mode === 0 ? L.sample(-4, 4, 321, (x) => [x, sigmaPlane(q, s, x)]) : L.sample(0, 180, 241, (a) => [a, sigmaSphere(q, sys.d, a * DEG, 1, neutral)]);
      const sl = Math.min(...sig.map((p) => p[1])), sh = Math.max(...sig.map((p) => p[1])), pad = 0.1 * (sh - sl || 1);
      const g1 = L.fig(c2, mode === 0 ? { x: [-4, 4], y: [sl - pad, Math.max(sh, 0) + pad], aspect: 0.48, maxH: 220, xlabel: T(tx`position along the plane \(x\)`, tx`平面に沿った位置 \(x\)`), ylabel: tx`\(\sigma\)` } : { x: [0, 180], y: [sl - pad, Math.max(sh, 0) + pad], aspect: 0.48, maxH: 220, xlabel: T(tx`angle \(\theta\) (°)`, tx`角 \(\theta\)（°）`), ylabel: tx`\(\sigma\)`, ticksX: [0, 45, 90, 135, 180].map((a) => [a, String(a)]) });
      g1.hline(0, { c: 'muted', w: 1 });
      g1.area(sig, { c: 'neg', base: 0, fo: 0.18 });
      g1.line(sig, { c: 'c1', w: 2.2 });
      const Qcurve = mode === 0 ? L.sample(0, 8, 161, (r) => [r, inducedPlaneNum(q, s, r)]) : L.sample(0, 180, 121, (a) => [a, inducedCapNum(q, sys.d, a * DEG, 1, neutral)]);
      const Qtot = mode === 0 ? -q : neutral ? 0 : -q / sys.d, ql = Math.min(Qtot, ...Qcurve.map((p) => p[1])), qh = Math.max(0, ...Qcurve.map((p) => p[1]));
      const g2 = L.fig(c2, mode === 0 ? { x: [0, 8], y: [ql - 0.12 * q, qh + 0.12 * q], aspect: 0.48, maxH: 220, xlabel: T(tx`radius \(\rho\) on the plane`, tx`平面上の半径 \(\rho\)`), ylabel: tx`\(Q(\rho)\)` } : { x: [0, 180], y: [ql - 0.12 * q, qh + 0.12 * q], aspect: 0.48, maxH: 220, xlabel: T(tx`cap angle \(\theta\) (°)`, tx`帽子の角 \(\theta\)（°）`), ylabel: tx`\(Q(\theta)\)`, ticksX: [0, 45, 90, 135, 180].map((a) => [a, String(a)]) });
      g2.hline(0, { c: 'muted', w: 1 });
      g2.hline(Qtot, { c: 'c2', w: 1.4, dash: '6 4' });
      g2.text(mode === 0 ? 8 : 180, Qtot, mode === 0 ? tx`\(-q\)` : neutral ? '0' : tx`\(-qa/D\)`, { c: 'c2', anchor: 'end', dx: -6, dy: 16, small: true });
      g2.line(Qcurve, { c: 'c1', w: 2.2 });
      const Qnum = mode === 0 ? inducedPlaneTotal(q, s) : inducedCapNum(q, sys.d, PI, 1, neutral);
      if (mode === 0) { g2.vline(s, { c: 'muted', dash: '2 4' }); g2.dot(s, inducedPlane(q, s, s), { c: 'hl', r: 4 }); }

      L.legend(ctx.host, [{ c: 'hl', kind: 'dot', label: T('real charge (drag)', '実際の電荷（ドラッグ）') }, { c: tone(-q), kind: 'line', dash: true, label: T('image charges, not really there', '鏡像電荷（実在しない）') }, { c: 'neg', kind: 'fill', label: T('negative induced charge', '負の誘導電荷') }, { c: 'pos', kind: 'fill', label: T('positive induced charge', '正の誘導電荷') }, { c: 'c1', label: tx`\(\sigma,\ Q\)` }]);
      const F = imageForce(sys);
      const items = mode === 0
        ? [{ k: T('image charge and its depth', '鏡像電荷とその深さ'), v: tx`\(-${fmt(q, 2)}\,q,\ \ ${fmt(s, 2)}\,a\)` },
          { k: T(tx`\(\sigma\) at the foot, \(-q/2\pi d^2\)`, tx`垂線の足での \(\sigma=-q/2\pi d^2\)`), v: tx`\(${fmt(sigmaPlane(q, s, 0), 4)}\)` },
          { k: T(tx`induced charge within \(\rho=d\)`, tx`\(\rho=d\) 以内の誘導電荷`), v: tx`\(${fmt(inducedPlane(q, s, s), 4)}\ \ (=-q(1-1/\sqrt2))\)` }]
        : [{ k: T(tx`image \(q'=-qa/D\) at \(b=a^2/D\)`, tx`鏡像 \(q'=-qa/D\)、位置 \(b=a^2/D\)`), v: tx`\(${fmt(sys.qi, 4)},\ \ b=${fmt(sys.b, 4)}\)` },
          { k: T(tx`\(\sigma\) nearest and farthest`, tx`最も近い点と遠い点の \(\sigma\)`), v: tx`\(${fmt(sigmaSphere(q, sys.d, 0, 1, neutral), 4)},\ ${fmt(sigmaSphere(q, sys.d, PI, 1, neutral), 4)}\)` },
          ...(neutral ? [{ k: T('potential of the sphere', '球の電位'), v: tx`\(${fmt(sys.Vc, 4)}\)` }] : [])];
      ctx.readout([
        ...items,
        { k: T(tx`total induced charge, \(\oint\sigma\,dA\)`, tx`誘導電荷の合計 \(\oint\sigma\,dA\)`), v: tx`\(${fmt(Qnum, 5)}\,q\)`, tone: Math.abs(Qnum - Qtot) < 1e-6 ? 'good' : 'warn' },
        { k: T('force on q (towards the conductor)', 'q にはたらく力（導体の向き）'), v: tx`\(${fmt(-F, 4)}\)`, tone: 'key' },
      ], T(tx`Units: lengths in \(a\), charge in \(q_0\), potential in \(q_0/4\pi\varepsilon_0a\), \(\sigma\) in \(q_0/a^2\), force in \(q_0^2/4\pi\varepsilon_0a^2\). The force on \(q\) is exactly the Coulomb pull of its images${mode === 0 ? tx`, \(q^2/(2d)^2\)` : ''}.`, tx`単位：長さは \(a\)、電荷は \(q_0\)、電位は \(q_0/4\pi\varepsilon_0a\)、\(\sigma\) は \(q_0/a^2\)、力は \(q_0^2/4\pi\varepsilon_0a^2\) です。\(q\) にはたらく力は、ちょうど鏡像からのクーロン引力です${mode === 0 ? tx`（\(q^2/(2d)^2\)）` : ''}。`));
    },
  };

  /* ================= 3. multipoles in 3D, and the current loop ================= */
  const LOOP = 4, R0 = 1.25, R1 = 40, FIT = [16, 32];
  const sph = (th, ph) => [Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th)];
  const mulv = (a, k) => a.map((x) => x * k), norm3 = (a) => Math.hypot(a[0], a[1], a[2]);
  // the curves of the log-log panel along the direction n
  function radialCurves(cfg, n) {
    const rs = L.seq(181, (i) => R0 * Math.pow(R1 / R0, i / 180));
    if (cfg === LOOP) return rs.map((r) => { const x = mulv(n, r), B = loopBxyz(x), Bd = dipoleB(x), d = [B[0] - Bd[0], B[1] - Bd[1], B[2] - Bd[2]]; return { r, mag: norm3(B), dip: norm3(Bd), err: [norm3(d) / norm3(Bd)] }; });
    const ch = CFG[cfg].ch, m = moments(ch);
    // rounding leaves about 1e-16 of the individual 1/r terms; anything below that floor is zero
    const fl = (x, r) => { const f = 1e-13 * ch.reduce((s, c) => s + Math.abs(c.q), 0) / r; return Math.abs(x) < f ? 0 : Math.abs(x); };
    return rs.map((r) => { const x = mulv(n, r), V = pot3(ch, x), t = multipoleTerms(m, x); return { r, mag: fl(V, r), err: [fl(V - t[0], r), fl(V - t[0] - t[1], r), fl(V - t[0] - t[1] - t[2], r)] }; });
  }
  const slopeOf = (cfg, n, k) => { const e = FIT.map((r) => { const c = radialCurves1(cfg, n, r); return c.err[k]; }); return Math.log(e[1] / e[0]) / Math.log(FIT[1] / FIT[0]); };
  function radialCurves1(cfg, n, r) {
    const x = mulv(n, r);
    if (cfg === LOOP) { const B = loopBxyz(x), Bd = dipoleB(x); return { err: [norm3([B[0] - Bd[0], B[1] - Bd[1], B[2] - Bd[2]]) / norm3(Bd)] }; }
    const ch = CFG[cfg].ch, m = moments(ch), V = pot3(ch, x), t = multipoleTerms(m, x);
    const f = 1e-13 * ch.reduce((s, c) => s + Math.abs(c.q), 0) / r, fl = (x) => (Math.abs(x) < f ? 0 : Math.abs(x));
    return { err: [fl(V - t[0]), fl(V - t[0] - t[1]), fl(V - t[0] - t[1] - t[2])] };
  }
  const lg = (x) => (x > 0 ? Math.log10(x) : -Infinity);
  // the equipotential surfaces through the probe: extent from rays, then marching tetrahedra on a cube that holds them
  function equipotentials(ch, V0, rProbe, N) {
    const lvl = Math.abs(V0), dirs = [], GA = PI * (3 - Math.sqrt(5));
    for (let i = 0; i < 240; i++) { const z = 1 - (2 * (i + 0.5)) / 240, rr = Math.sqrt(1 - z * z); dirs.push([rr * Math.cos(i * GA), rr * Math.sin(i * GA), z]); }
    let ext = rProbe;
    for (const u of dirs) for (let k = 0; k <= 48; k++) { const t = 3 * rProbe * Math.pow(0.04 / 3, k / 48); if (t < ext) break; if (Math.abs(pot3(ch, mulv(u, t))) >= lvl) { ext = t; break; } }
    const B = Math.max(1.1, 1.06 * Math.min(ext, 3 * rProbe));
    const surf = isoSurface((x, y, z) => pot3(ch, [x, y, z]), B, N, [lvl, -lvl]);
    // normals along grad V (pointing to higher potential, flipped for the negative level so they face outward from
    // the charge it wraps), and every triangle wound to agree with them, so front faces are consistent
    const normals = surf.map((pos, li) => {
      const nn = new Float32Array(pos.length), sg = li === 0 ? -1 : 1;
      for (let i = 0; i < pos.length; i += 3) { const g = grad3(ch, [pos[i], pos[i + 1], pos[i + 2]]), m = (norm3(g) || 1) * sg; nn[i] = g[0] / m; nn[i + 1] = g[1] / m; nn[i + 2] = g[2] / m; }
      for (let t = 0; t < pos.length; t += 9) {
        const ax = pos[t + 3] - pos[t], ay = pos[t + 4] - pos[t + 1], az = pos[t + 5] - pos[t + 2], bx = pos[t + 6] - pos[t], by = pos[t + 7] - pos[t + 1], bz = pos[t + 8] - pos[t + 2];
        const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx, avg = [0, 1, 2].map((k) => nn[t + k] + nn[t + 3 + k] + nn[t + 6 + k]);
        if (cx * avg[0] + cy * avg[1] + cz * avg[2] < 0) for (let k = 0; k < 3; k++) { let s = pos[t + 3 + k]; pos[t + 3 + k] = pos[t + 6 + k]; pos[t + 6 + k] = s; s = nn[t + 3 + k]; nn[t + 3 + k] = nn[t + 6 + k]; nn[t + 6 + k] = s; }
      }
      return nn;
    });
    return { pos: surf, normals, ext: Math.min(ext, 3 * rProbe), B };
  }
  const SEEDS = [0.22, 0.42, 0.6, 0.76, 0.89];
  const viewFor3 = (ext) => { const d = 3.4 * Math.max(ext, 1.7), az = -58 * DEG, el = 24 * DEG; return { pos: [d * Math.cos(el) * Math.cos(az), d * Math.cos(el) * Math.sin(az), d * Math.sin(el)], tgt: [0, 0, 0] }; };

  D['estat-multipoles'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const cfg = Math.round(v.cfg), loop = cfg === LOOP, r = v.r, th = v.th * DEG, ph = v.ph * DEG, n = sph(th, ph), P = mulv(n, r);
      const cur = { cfg, loop, r, n, P, th, ph };
      if (!loop) { cur.ch = CFG[cfg].ch; cur.m = moments(cur.ch); cur.V = pot3(cur.ch, P); cur.t = multipoleTerms(cur.m, P); }
      else { cur.B = loopBxyz(P); cur.Bd = dipoleB(P); }
      st.cur = cur;
      const nodalP = !loop && Math.abs(cur.V) < 1e-9 * cur.ch.reduce((s, h) => s + Math.abs(h.q), 0) / r;
      L.setText(st.cap1, loop
        ? T(tx`A circular copper loop of radius \(a\), whose two leads run side by side so that their fields cancel, carrying a steady current \(I\) (orange cones). The blue tubes are field lines of the exact Biot–Savart field in two planes through the axis; every one links the wire. At the gold probe point the gold arrow is the exact field and the blue one the field of a point magnetic dipole \(m=I\pi a^2\), drawn to the same scale. Drag the probe over the sphere; drag elsewhere to turn the view.`, tx`半径 \(a\) の円形の銅線ループに定常電流 \(I\)（橙色の円錐）が流れています。2 本の引き出し線は並べて引き出してあり、その場は打ち消し合います。青い管は、軸を含む二つの面での正確なビオ・サバールの場の力線で、どれも導線と鎖のようにつながっています。金色のプローブ点では、金色の矢印が正確な場、青い矢印が点磁気双極子 \(m=I\pi a^2\) の場で、同じ縮尺で描いています。プローブは球面上でドラッグでき、それ以外の場所をドラッグすると視点が回ります。`)
        : T(tx`A cluster of point charges (beads; ${cfg === 0 ? 'net charge \\(2q\\)' : 'no net charge'}) and the two equipotential surfaces \(V=\pm V_P\) through the gold probe point \(P\). Close in they wrap the individual charges; move \(P\) outwards and they swell into the shape of the leading multipole: a sphere for a net charge, two lobes for a dipole, the four-leaf or banded shapes of a quadrupole. Drag \(P\) over the sphere of radius \(r\); drag elsewhere to turn the view.${r > 4.5 ? ' The beads are drawn larger than to scale.' : ''}${nodalP ? tx` Here \(P\) lies on the surface \(V=0\), which the symmetry of the cluster fixes; move it off to see the equipotentials.` : ''}`, tx`点電荷の集まり（玉。${cfg === 0 ? '正味の電荷は \\(2q\\)' : '正味の電荷は 0'}）と、金色のプローブ点 \(P\) を通る二つの等電位面 \(V=\pm V_P\) です。近いところでは面は個々の電荷を包みますが、\(P\) を外へ動かすと面は膨らんで、最初に現れる多重極の形に近づきます。正味の電荷なら球、双極子なら二つの房、四重極なら四つ葉や帯の形です。\(P\) は半径 \(r\) の球面上でドラッグでき、それ以外の場所をドラッグすると視点が回ります。${r > 4.5 ? '玉は実際より大きく描いています。' : ''}${nodalP ? tx`いま \(P\) は、電荷の配置の対称性で決まる面 \(V=0\) の上にあります。等電位面を見るには \(P\) をずらしてください。` : ''}`));
      L.setText(st.cap2, loop
        ? T(tx`Along the ray from the centre through \(P\): the exact field \(|\mathbf B|\), the dipole field, and their relative difference, on logarithmic axes in units of \(\mu_0I/2a\). The difference falls as \(r^{-2}\): the loop is a dipole to that accuracy. Drag the gold point to set \(r\).`, tx`中心から \(P\) を通る半直線に沿った、正確な場 \(|\mathbf B|\)、双極子の場、そしてその相対差です。両対数で、単位は \(\mu_0I/2a\) です。差は \(r^{-2}\) のように減ります。ループはその精度で双極子です。金色の点をドラッグすると \(r\) が変わります。`)
        : T(tx`Along the ray from the centre through \(P\): \(|V|\) and the error left after keeping the monopole, dipole and quadrupole terms, on logarithmic axes. Each error falls as the next power of \(1/r\) that the cluster actually has; the label at the right is the slope measured between \(r=16\) and \(32\). Drag the gold point to set \(r\).`, tx`中心から \(P\) を通る半直線に沿った \(|V|\) と、単極子・双極子・四重極の項まで残したときの誤差です。両対数で描いています。どの誤差も、その電荷の集まりが実際にもつ次の \(1/r\) のべきで減ります。右端の数字は \(r=16\) から \(32\) の間で測った傾きです。金色の点をドラッグすると \(r\) が変わります。`));

      // ---- the log-log panel ----
      st.g2.replaceChildren();
      const curves = radialCurves(cfg, n), xs = [Math.log10(R0), Math.log10(R1)];
      const series = loop ? [{ key: 'mag', c: 'ink' }, { key: 'dip', c: 'c2', dash: '6 4' }, { key: 0, c: 'c1' }] : [{ key: 'mag', c: 'ink' }, { key: 0, c: 'c1' }, { key: 1, c: 'c2' }, { key: 2, c: 'c3' }];
      const val = (c, s) => (typeof s.key === 'number' ? c.err[s.key] : c[s.key]);
      let yh = -Infinity, yl = Infinity;
      for (const c of curves) for (const s of series) { const y = lg(val(c, s)); if (Number.isFinite(y)) { yh = Math.max(yh, y); yl = Math.min(yl, y); } }
      const empty = !Number.isFinite(yh);
      if (empty) { yh = 0; yl = -8; }
      yh = Math.ceil(yh + 0.2); yl = Math.max(yh - 11, Math.floor(yl - 0.2));
      const sup = (k) => (k === 0 ? '1' : '10' + String(k).replace('-', '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]));
      const g = L.fig(st.g2, { x: [xs[0], xs[1] + 0.32], y: [yl, yh], aspect: 0.86, maxH: 430, xlabel: T(tx`distance \(r/a\)`, tx`距離 \(r/a\)`), ylabel: loop ? '' : tx`\(|V|\), \(|V-V_{\le\ell}|\)`, ticksX: [[0.1, '1.25'], [Math.log10(2), '2'], [Math.log10(5), '5'], [1, '10'], [Math.log10(20), '20'], [Math.log10(40), '40']], ticksY: L.seq(yh - yl + 1, (i) => yl + i).filter((k) => (yh - yl > 7 ? k % 2 === 0 : true)).map((k) => [k, sup(k)]) });
      g.rect(Math.log10(8), yl, xs[1] - Math.log10(8), yh - yl, { c: 'muted', fill: true, fo: 0.07, nostroke: true });
      for (const s of series) {
        const pts = [];
        for (const c of curves) { const y = lg(val(c, s)); pts.push(Number.isFinite(y) && y > yl - 1 ? [Math.log10(c.r), Math.max(y, yl - 0.05)] : null); }
        g.line(pts.filter((p, i, a) => p || (a[i - 1] && a[i + 1])), { c: s.c, w: 2.2, dash: s.dash });
        const last = curves[curves.length - 1], ly = lg(val(last, s));
        if (typeof s.key === 'number' && Number.isFinite(ly) && ly > yl) {
          const k = slopeOf(cfg, n, s.key);
          g.text(xs[1], ly, Number.isFinite(k) ? tx`\(r^{${fmt(k, 1)}}\)` : '', { c: s.c, anchor: 'start', dx: 5, dy: 4, small: true });
        }
      }
      if (empty) g.text(0.5 * (xs[0] + xs[1]), -4, T(tx`\(V=0\) all along this ray, by symmetry`, tx`対称性により、この半直線上ではどこでも \(V=0\)`), { c: 'ink', anchor: 'middle' });
      const yP = lg(loop ? radialCurves1(cfg, n, r).err[0] : Math.abs(cur.V));
      g.vline(Math.log10(r), { c: 'hl', w: 1.4, dash: '3 3' });
      g.handle(Math.log10(r), Number.isFinite(yP) ? clamp(yP, yl, yh) : yl, { c: 'hl', axis: 'x', bounds: [Math.log10(1.5), Math.log10(8), yl, yh], label: T('distance r', '距離 r'), onDrag: (x) => ctx.set('r', clamp(Math.round(Math.pow(10, x) * 10) / 10, 1.5, 8)) });

      // ---- legend and readout ----
      st.leg.replaceChildren();
      if (loop) L.legend(st.leg, [{ c: 'c2', kind: 'fill', label: T('copper loop and current', '銅線ループと電流') }, { c: 'c1', label: T('field lines, exact field', '力線（正確な場）') }, { c: 'hl', label: T(tx`exact \(\mathbf B\) at \(P\)`, tx`\(P\) での正確な \(\mathbf B\)`) }, { c: 'c1', label: T(tx`dipole \(\mathbf B\) at \(P\)`, tx`\(P\) での双極子の \(\mathbf B\)`) }, { c: 'ink', label: tx`\(|\mathbf B|\)` }, { c: 'c2', dash: true, label: tx`\(|\mathbf B_{\rm dip}|\)` }, { c: 'c1', label: T('relative difference', '相対差') }]);
      else L.legend(st.leg, [{ c: 'pos', kind: 'fill', label: T(tx`\(V=+|V_P|\), positive charge`, tx`\(V=+|V_P|\)、正の電荷`) }, { c: 'neg', kind: 'fill', label: T(tx`\(V=-|V_P|\), negative charge`, tx`\(V=-|V_P|\)、負の電荷`) }, { c: 'ink', label: tx`\(|V|\)` }, { c: 'c1', label: T('error after the monopole', '単極子までの誤差') }, { c: 'c2', label: T('after the dipole', '双極子までの誤差') }, { c: 'c3', label: T('after the quadrupole', '四重極までの誤差') }]);
      if (loop) {
        const rel = radialCurves1(cfg, n, r).err[0];
        ctx.readout([
          { k: T(tx`moment \(m=I\pi a^2\)`, tx`モーメント \(m=I\pi a^2\)`), v: tx`\(\pi\,Ia^2\ \hat{\mathbf z}\)` },
          { k: T(tx`exact \(\mathbf B\) at \(P\)`, tx`\(P\) での正確な \(\mathbf B\)`), v: tx`\((${sci(cur.B[0], 3)},\ ${sci(cur.B[1], 3)},\ ${sci(cur.B[2], 3)})\)` },
          { k: T(tx`dipole \(\mathbf B\) at \(P\)`, tx`\(P\) での双極子の \(\mathbf B\)`), v: tx`\((${sci(cur.Bd[0], 3)},\ ${sci(cur.Bd[1], 3)},\ ${sci(cur.Bd[2], 3)})\)` },
          { k: T('relative difference', '相対差'), v: tx`\(${sci(rel, 3)}\)`, tone: 'key' },
          { k: T(tx`measured power of \(r\)`, tx`測った \(r\) のべき`), v: tx`\(${fmt(slopeOf(cfg, n, 0), 3)}\)`, tone: 'good' },
        ], T(tx`Field in units of \(\mu_0I/2a\), the field at the centre of the loop. Far away \(\mathbf B\to\frac{\mu_0}{4\pi}\frac{3(\mathbf m\cdot\hat{\mathbf r})\hat{\mathbf r}-\mathbf m}{r^3}\), the same shape as the field of an electric dipole.`, tx`場の単位は、ループの中心での場 \(\mu_0I/2a\) です。遠くでは \(\mathbf B\to\frac{\mu_0}{4\pi}\frac{3(\mathbf m\cdot\hat{\mathbf r})\hat{\mathbf r}-\mathbf m}{r^3}\) となり、電気双極子の場と同じ形です。`));
      } else {
        const m = cur.m, Q = m.Q, comps = [];
        [['xx', 0, 0], ['yy', 1, 1], ['zz', 2, 2], ['xy', 0, 1], ['xz', 0, 2], ['yz', 1, 2]].forEach(([nm, i, j]) => { if (Math.abs(Q[i][j]) > 1e-9) comps.push(tx`Q_{${nm}}=${fmt(Q[i][j], 3)}`); });
        const sl = [0, 1, 2].map((k) => slopeOf(cfg, n, k));
        ctx.readout([
          { k: T(tx`total charge, dipole \(\mathbf p\)`, tx`全電荷、双極子 \(\mathbf p\)`), v: tx`\(${fmt(m.q, 2)},\ (${fmt(m.p[0], 3)},\ ${fmt(m.p[1], 3)},\ ${fmt(m.p[2], 3)})\)` },
          { k: T(tx`quadrupole \(Q_{jk}\)`, tx`四重極 \(Q_{jk}\)`), v: comps.length ? tx`\(${comps.join(',\\ ')}\)` : '0' },
          { k: T(tx`\(V\) at \(P\), exact`, tx`\(P\) での正確な \(V\)`), v: tx`\(${sci(cur.V, 4)}\)`, tone: 'key' },
          { k: T('monopole, dipole, quadrupole terms', '単極子・双極子・四重極の項'), v: tx`\(${sci(cur.t[0], 3)},\ ${sci(cur.t[1], 3)},\ ${sci(cur.t[2], 3)}\)` },
          { k: T('error after each', 'それぞれまでの誤差'), v: tx`\(${sci(Math.abs(cur.V - cur.t[0]), 2)},\ ${sci(Math.abs(cur.V - cur.t[0] - cur.t[1]), 2)},\ ${sci(Math.abs(cur.V - cur.t[0] - cur.t[1] - cur.t[2]), 2)}\)` },
          { k: T(tx`measured powers of \(r\)`, tx`測った \(r\) のべき`), v: tx`\(${sl.map((k) => (Number.isFinite(k) ? fmt(k, 2) : '-')).join(',\\ ')}\)`, tone: 'good' },
        ], T(tx`Potential in units of \(q/4\pi\varepsilon_0a\), moments about the centre of the figure. A term that vanishes for this cluster leaves the error unchanged: ${cfg === 1 ? 'the pair has no quadrupole moment, so the error after the dipole already falls as \\(r^{-4}\\)' : cfg === 0 ? 'here every term is present' : 'a quadrupole has no charge and no dipole moment'}. Along a direction where a term happens to vanish the slopes steepen.`, tx`電位の単位は \(q/4\pi\varepsilon_0a\) で、モーメントは図の中心のまわりでとっています。この電荷の集まりで消える項は、誤差を変えません。${cfg === 1 ? 'この対には四重極モーメントがないので、双極子までの誤差はすでに \\(r^{-4}\\) のように減ります' : cfg === 0 ? 'ここではどの項も現れます' : '四重極には電荷も双極子モーメントもありません'}。ある項がたまたま消える方向では、傾きは急になります。`));
      }

      // ---- the 3D scene ----
      const view0 = viewFor3(loop ? Math.max(2.4, 1.1 * r) : 1.25 * r);
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.86, maxH: 560, camera: view0.pos, target: view0.tgt, fov: 34,
        label: T('3D view of point charges with their equipotential surfaces, or a current loop with its field lines. Drag to rotate, drag the gold point to move the probe.', '点電荷と等電位面、または電流ループと力線の 3D 表示。ドラッグで回転、金色の点をドラッグするとプローブが動きます。'),
        init(S) {
          st.flat = false; st.S = S; st.userCam = false; st.viewE = null;
          S.controls.addEventListener('start', () => { st.userCam = true; });
          S.wrap.querySelector('.lab3d-reset')?.addEventListener('click', () => { st.userCam = false; st.viewE = null; S.invalidate(); setTimeout(() => ctx.redraw(), 0); });
          const THREE = S.THREE;
          // charges of every configuration, shown one configuration at a time
          st.beads = CFG.map((c) => c.ch.map((h) => ({ m: S.sphere(h.p, 0.08, { c: tone(h.q) }), l: S.label(tx`\(${h.q > 0 ? '+' : '-'}${Math.abs(h.q) === 1 ? '' : Math.abs(h.q)}q\)`, h.p, { small: true, c: 'ink', align: 'middle', dy: -12 }), h })));
          for (const b of st.beads.flat()) { b.m.material.metalness = 0.35; b.m.material.roughness = 0.22; }
          // equipotential meshes
          const mk = (tok, op) => { const mesh = new THREE.Mesh(new THREE.BufferGeometry(), S.mat(tok, { opacity: op, rough: 0.3, coat: 0.7, side: THREE.FrontSide })); mesh.castShadow = false; mesh.raycast = () => {}; S.add(mesh); return mesh; };
          st.isoP = mk('pos', 0.5); st.isoN = mk('neg', 0.5);
          // the copper loop with twisted leads, and the current arrows
          const copper = S.mat('#b87333', { metal: 0.92, rough: 0.28, coat: 0.2 });
          const gap = 0.045, path = [];
          for (let i = 0; i <= 12; i++) path.push([gap, -2.7 + (1.7 - 0.04) * (i / 12), 0]);
          for (let i = 0; i <= 260; i++) { const t = -PI / 2 + Math.asin(gap) + ((TAU - 2 * Math.asin(gap)) * i) / 260; path.push([Math.cos(t), Math.sin(t), 0]); }
          for (let i = 0; i <= 12; i++) path.push([-gap, -1 + 0.04 - (1.7 - 0.04) * (i / 12), 0]);
          st.wire = S.tube(path, { r: 0.028, c: '#b87333' }); st.wire.material = copper;
          st.cones = [30, 120, 210].map((a) => { const t = a * DEG, m = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 24), S.mat('c2', { rough: 0.3 })); m.position.set(Math.cos(t), Math.sin(t), 0); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-Math.sin(t), Math.cos(t), 0)); S.add(m); return m; });
          st.flines = [];
          for (const phi of [0, PI / 2]) for (const rho0 of SEEDS) {
            const ln = loopLine(rho0).pts;
            for (const sg of [1, -1]) st.flines.push(S.tube(ln.map(([rr, z]) => [sg * rr * Math.cos(phi), sg * rr * Math.sin(phi), z]), { r: 0.014, c: 'c1' }));
          }
          st.lblI = S.label(tx`\(I\)`, [Math.cos(120 * DEG) * 1.18, Math.sin(120 * DEG) * 1.18, 0.12], { c: 'c2', math: true });
          // probe: radial line, meridian ring, handle, arrows
          st.ray = S.fatLines('hl', 0.9, 1.6); S.add(st.ray);
          st.ring = S.fatLines('muted', 0.55, 1.2); S.add(st.ring);
          st.arB = S.arrow([0, 0, 0], [0, 0, 0.1], { c: 'hl', r: 0.02 }); st.arD = S.arrow([0, 0, 0], [0, 0, 0.1], { c: 'c1', r: 0.02 });
          st.lblP = S.label(tx`\(P\)`, P, { c: 'hl', math: true, dx: 10, dy: -10 });
          st.hdl = S.handle(P, { c: 'hl', r: 0.08, sphere: [[0, 0, 0], r], onDrag: (q) => {
            const rr = Math.hypot(q.x, q.y, q.z) || 1, t = clamp(Math.round(Math.acos(clamp(q.z / rr, -1, 1)) / DEG), 0, 180); let f = Math.round(Math.atan2(q.y, q.x) / DEG / 5) * 5; if (f < 0) f += 360; if (f >= 360) f -= 360;
            ctx.set('th', t, true); ctx.set('ph', f); return mulv(sph(t * DEG, f * DEG), st.cur.r);
          } });
        },
        update(S) {
          const c = st.cur, THREE = S.THREE;
          st.beads.forEach((set, i) => set.forEach((b) => { b.m.visible = !c.loop && i === c.cfg; b.l.show(!c.loop && i === c.cfg); }));
          st.wire.visible = c.loop; st.cones.forEach((m) => { m.visible = c.loop; }); st.flines.forEach((m) => { m.visible = c.loop; }); st.lblI.show(c.loop);
          let ext;
          if (!c.loop) {
            const nodal = Math.abs(c.V) < 1e-9 * c.ch.reduce((s, h) => s + Math.abs(h.q), 0) / c.r;
            const N = S.wrap.clientWidth < 500 ? 30 : 38, eq = nodal ? { pos: [new Float32Array(0), new Float32Array(0)], normals: [new Float32Array(0), new Float32Array(0)], ext: c.r } : equipotentials(c.ch, c.V, c.r, N), posIdx = c.V >= 0 ? 0 : 1;
            [[st.isoP, posIdx], [st.isoN, 1 - posIdx]].forEach(([mesh, k]) => {
              const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(eq.pos[k], 3)); geo.setAttribute('normal', new THREE.BufferAttribute(eq.normals[k], 3)); geo.computeBoundingSphere();
              mesh.geometry.dispose(); mesh.geometry = geo; mesh.visible = eq.pos[k].length > 0 && !(k !== posIdx && Math.abs(c.V) < 1e-12);
            });
            ext = Math.max(1.2, eq.ext);
            const br = Math.max(0.075, 0.016 * ext);
            st.beads[c.cfg].forEach((b) => { b.m.scale.setScalar(br * (0.85 + 0.15 * Math.abs(b.h.q))); b.l.set([b.h.p[0], b.h.p[1], b.h.p[2] + 1.2 * br]); });
          } else { st.isoP.visible = st.isoN.visible = false; ext = Math.max(2.4, 1.1 * c.r); }
          // probe
          st.hdl.userData.handle.sphere = [[0, 0, 0], c.r];
          if (!S.wrap.classList.contains('is-dragging')) st.hdl.at(c.P);
          st.hdl.scale.setScalar(Math.max(0.08, 0.016 * ext));
          st.lblP.set(c.P);
          st.ray.seg([0, 0, 0, ...c.P]);
          const ring = []; for (let i = 0; i < 96; i++) { const a = sph((i / 96) * TAU, c.ph), b = sph(((i + 1) / 96) * TAU, c.ph); ring.push(...mulv(a, c.r), ...mulv(b, c.r)); }
          st.ring.seg(ring);
          st.arB.visible = st.arD.visible = c.loop;
          if (c.loop) { const k = (0.32 * c.r) / norm3(c.Bd); st.arB.set(c.P, mulv(c.B, k)); st.arD.set(c.P, mulv(c.Bd, k)); }
          // camera: follow the size of the picture until the reader turns it
          if (!st.userCam && (st.viewE === null || Math.abs(st.viewE - ext) > 0.02 * ext) && !S.wrap.classList.contains('is-dragging')) { const w = viewFor3(ext); S.look(w.pos, w.tgt, true); st.viewE = ext; }
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const c = st.cur, H = c.loop ? 3 : Math.max(1.6, 1.4 * c.r);
          const f = L.fig(st.v3, { x: [-H, H], y: [-H, H], equal: true, axes: false, grid: false, maxH: 460 });
          const e1 = [Math.cos(c.ph), Math.sin(c.ph), 0], at = (s, z) => [s * e1[0], s * e1[1], z];
          if (c.loop) {
            for (const rho0 of SEEDS) { const ln = loopLine(rho0, 1, 2 * H).pts; f.line(ln, { c: 'c1', w: 1.6 }); f.line(ln.map(([s, z]) => [-s, z]), { c: 'c1', w: 1.6 }); }
            f.dot(1, 0, { c: 'c2', r: 6 }); f.dot(-1, 0, { c: 'c2', r: 6 });
          } else {
            const fn = (s, z) => pot3(c.ch, at(s, z));
            f.raster((s, z) => cmV(fn(s, z), Math.abs(c.V) * 3 + 1e-9), { res: 3 });
            f.line(contours(fn, -H, H, -H, H, 120, 120, [c.V, -c.V]), { c: 'ink', w: 1.8 });
          }
          const sP = c.r * Math.sin(c.th), zP = c.r * Math.cos(c.th);
          f.circle(0, 0, c.r, { c: 'muted', dash: '3 3', w: 1 });
          f.handle(sP, zP, { c: 'hl', label: T('probe P', 'プローブ P'), onDrag: (x, y) => ctx.set('th', clamp(Math.round(Math.atan2(Math.abs(x), y) / DEG), 0, 180)) });
          L.h('p', 'lab-cap', st.v3, T('The plane through the axis and the probe: the equipotentials through P, or the field lines of the loop.', '軸とプローブを含む平面です。P を通る等電位線、またはループの力線を示します。'));
        },
      });
    },
  };
})();
