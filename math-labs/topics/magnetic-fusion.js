'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180, EV = 1.602176634e-19, KEV = 1e3 * EV, MU0 = 4e-7 * PI, MD = 3.3435837768e-27;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;

  /* ---------------- models (no DOM) ----------------
   * Power balance of a uniform 50:50 deuterium-tritium plasma with equal temperatures: Bosch-Hale reactivity, alpha heating
   * (3.52 of 17.59 MeV per reaction), bremsstrahlung, and losses 3nT / tau_E. The gain Q is fusion power over outside heating.
   * Magnetic field: Solov'ev's exact solution of the Grad-Shafranov equation, psi = A [R^2 Z^2 + (k^2/4)(R^2 - Rm^2)^2], R B_phi = F.
   * Particle: the full Lorentz force in that field, stepped with Boris's method.
   */
  function reactivity(t) {                         // m^3/s, t in keV; Bosch and Hale 1992, 0.2 to 100 keV
    const C = [1.17302e-9, 1.51361e-2, 7.51886e-2, 4.60643e-3, 1.35e-2, -1.0675e-4, 1.366e-5], th = t / (1 - (t * (C[1] + t * (C[3] + t * C[5]))) / (1 + t * (C[2] + t * (C[4] + t * C[6])))), xi = Math.cbrt((34.3827 * 34.3827) / (4 * th));
    return C[0] * th * Math.sqrt(xi / (1124656 * t * t * t)) * Math.exp(-3 * xi) * 1e-6;
  }
  const EF = 17590, EA = 3520, CB = 5.35e-37;
  // powers divided by n^2, in W m^3
  const alpha = (t) => 0.25 * reactivity(t) * EA * KEV, brem = (t, z = 1) => CB * z * Math.sqrt(t), leak = (t, nt) => (3 * t * KEV) / nt;
  function gain(t, nt, z = 1) { const a = alpha(t), need = leak(t, nt) + brem(t, z) - a; return need <= 0 ? Infinity : (a * EF / EA) / need; }
  // the n tau needed for gain Q at temperature t (Infinity: ignition); NaN if no confinement is good enough
  function needed(t, Q, z = 1) { const d = alpha(t) * (1 + (Number.isFinite(Q) ? EF / EA / Q : 0)) - brem(t, z); return d > 0 ? (3 * t * KEV) / d : NaN; }
  function best(z = 1, triple = false) { let m = [Infinity, 0]; for (let t = 4; t <= 100; t += 0.05) { const v = needed(t, Infinity, z) * (triple ? t : 1); if (v < m[0]) m = [v, t]; } return m; }
  // center values from the tables of Wurzel and Hsu: ion temperature (keV), n tau (m^-3 s)
  const PINS = [['T-3', 1969, 0.3, 6.8e16], ['PLT', 1976, 1.54, 2.1e18], ['Alcator C', 1984, 1.5, 7.8e19], ['JET', 1991, 18.6, 3.3e19], ['TFTR', 1995, 43, 1.8e19], ['JT-60U', 1996, 45, 1.1e19], ['DIII-D', 1997, 18.1, 2.0e19], ['EAST', 2016, 1.8, 2.0e18], ['ASDEX Upgrade', 2016, 8, 2.8e18], ['ITER', 0, 20, 3.7e20]];

  /* the ring: s = 1 has a plasma from R = 4.2 to 8.2 m */
  const K = 1.7;
  function ring(s, F) {
    const Ro = 8.2 * s, Ri = 4.2 * s, Rm = Math.sqrt((Ro * Ro + Ri * Ri) / 2), g = { s, F, Ro, Ri, Rm };
    g.lam = (R, Z) => R * R * Z * Z + (K * K / 4) * (R * R - Rm * Rm) ** 2;
    g.dlam = (R, Z) => [2 * R * Z * Z + K * K * R * (R * R - Rm * Rm), 2 * R * R * Z];
    g.w = (rho) => (K / 2) * ((Rm + rho * (Ro - Rm)) ** 2 - Rm * Rm);       // surface through the outer midplane at Rm + rho (Ro - Rm); lam = w^2
    g.rho = (R, Z) => (Math.sqrt(Rm * Rm + (2 / K) * Math.sqrt(g.lam(R, Z))) - Rm) / (Ro - Rm);
    g.at = (rho, t) => { const w = g.w(rho), R = Math.sqrt(Rm * Rm + ((2 * w) / K) * Math.cos(t)); return [R, (w * Math.sin(t)) / R]; };
    // around one surface with unit A: integral of dl F / (R |grad lam|) = toroidal angle, and the current it encloses
    g.around = (rho, n = 720) => {
      const w = g.w(rho), phi = new Float64Array(n + 1); let I = 0;
      for (let i = 0; i < n; i++) { const t = ((i + 0.5) / n) * TAU, [R, Z] = g.at(rho, t), d = g.dlam(R, Z), G = Math.hypot(...d), dR = (-w / K) * Math.sin(t) / R, dZ = (w * Math.cos(t) - Z * dR) / R, dl = Math.hypot(dR, dZ) * (TAU / n); phi[i + 1] = phi[i] + (F * dl) / (R * G); I += (G / R) * dl; }
      return { phi, I: I / MU0 };
    };
    g.I1 = g.around(1).I;                               // current for A = 1
    g.A = (I) => I / g.I1;                              // amplitude for current I (amperes)
    g.q = (rho, I) => g.around(Math.max(rho, 0.002), 360).phi[360] / TAU / g.A(I);
    g.B = (R, Z, A) => { const d = g.dlam(R, Z); return [(-A * d[1]) / R, F / R, (A * d[0]) / R]; };     // (B_R, B_phi, B_Z)
    // field line on one surface: N turns the long way, points per turn m; [R, Z, phi]
    g.line = (rho, I, N, m = 90) => { const T0 = g.around(rho), A = g.A(I), per = T0.phi[720] / A, out = []; let j = 0; for (let k = 0; k <= N * m; k++) { const ph = (TAU * k) / m, full = Math.floor(ph / per + 1e-12), x = (ph - full * per) * A; if (k && x < T0.phi[j]) j = 0; while (j < 719 && T0.phi[j + 1] < x) j++; const f = clamp((x - T0.phi[j]) / (T0.phi[j + 1] - T0.phi[j]), 0, 1), [R, Z] = g.at(rho, ((j + f) / 720) * TAU); out.push([R, Z, ph]); } return out; };
    return g;
  }
  const BIG = ring(1, 5.3 * 6.2), MID = ring(0.5, 3 * 3.1);
  const RATIOS = (() => { const a = []; for (let n = 1; n <= 4; n++) for (let m = 1; m <= 12 * n; m++) { let g = m, h = n; while (h) [g, h] = [h, g % h]; if (g === 1) a.push({ m, n, q: m / n }); } return a.sort((x, y) => x.q - y.q); })();
  // the surface nearest to rho whose q is a ratio m/n with n up to 4
  function closing(g, rho, I) {
    const q0 = g.q(0.02, I), q1 = g.q(1, I), q = g.q(rho, I); let b = null; for (const r of RATIOS) if (r.q > q0 && r.q < q1 && (!b || Math.abs(r.q - q) < Math.abs(b.q - q))) b = r;
    if (!b) return null; let lo = 0.02, hi = 1; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (g.q(m, I) < b.q) lo = m; else hi = m; } return { ...b, rho: (lo + hi) / 2 };
  }
  /* one deuteron: energy (keV), pitch angle (velocity against the field, degrees), start on the outer midplane */
  function orbit(g, I, E, pitch, rho0, tmax = 90e-6, keep = true) {
    const A = I > 0 ? g.A(I) : 0, qm = EV / MD, v = Math.sqrt((2 * E * KEV) / MD), Bv = (x, y, z) => { const R = Math.hypot(x, y), b = g.B(R, z, A); return [(b[0] * x - b[1] * y) / R, (b[0] * y + b[1] * x) / R, b[2]]; };
    const R0 = g.Rm + rho0 * (g.Ro - g.Rm), b0 = Bv(R0, 0, 0), Bm = Math.hypot(...b0), u = b0.map((q) => q / Bm), e1 = [1, 0, 0], c = Math.cos(pitch * DEG), s = Math.sin(pitch * DEG);
    // guiding center starts at R0: offset the particle by one gyroradius; gyration in the plane of e1 and e2 = u x e1
    const e2 = [u[1] * e1[2] - u[2] * e1[1], u[2] * e1[0] - u[0] * e1[2], u[0] * e1[1] - u[1] * e1[0]], om = qm * Bm, rg = (v * s) / om;
    let p = [R0 + rg, 0, 0], V = u.map((q, i) => v * (c * q - s * e2[i])); const dt = TAU / om / 24, n = Math.ceil(tmax / dt), gc = [], full = [], vp = []; let lost = false, i = 0, flips = 0, last = 0, turns = 0;
    const mid = (x, W) => x.map((q, j) => q - (W[j] * dt) / 2), L0 = (x0, W, x = mid(x0, W)) => MD * (x[0] * W[1] - x[1] * W[0]) + EV * A * g.lam(Math.hypot(x[0], x[1]), x[2]); let Pp = null, Pq = 0; const P0 = L0(p, V);
    const every = 6;
    for (; i <= n; i++) {
      const b = Bv(...p); if (i % every === 0) {
        const B2 = b[0] ** 2 + b[1] ** 2 + b[2] ** 2, k = 1 / (qm * B2), G = [p[0] + k * (V[1] * b[2] - V[2] * b[1]), p[1] + k * (V[2] * b[0] - V[0] * b[2]), p[2] + k * (V[0] * b[1] - V[1] * b[0])], pv = (V[0] * b[0] + V[1] * b[1] + V[2] * b[2]) / Math.sqrt(B2);
        if (Pp === null) Pp = Math.atan2(G[1], G[0]); else { let d = Math.atan2(G[1], G[0]) - Pp; d -= TAU * Math.round(d / TAU); turns += d / TAU; Pp += d; }
        gc.push([G[0], G[1], G[2], i * dt]); vp.push(pv / v); if (last && Math.sign(pv) !== last) flips++; last = Math.sign(pv); if (g.rho(Math.hypot(G[0], G[1]), G[2]) > 1) { lost = true; break; }
      }
      if (keep && i % 2 === 0) full.push([p[0], p[1], p[2]]);
      const h = (qm * dt) / 2, t = b.map((q) => q * h), t2 = t[0] ** 2 + t[1] ** 2 + t[2] ** 2, V1 = [V[0] + V[1] * t[2] - V[2] * t[1], V[1] + V[2] * t[0] - V[0] * t[2], V[2] + V[0] * t[1] - V[1] * t[0]], f = 2 / (1 + t2);
      V = [V[0] + f * (V1[1] * t[2] - V1[2] * t[1]), V[1] + f * (V1[2] * t[0] - V1[0] * t[2]), V[2] + f * (V1[0] * t[1] - V1[1] * t[0])]; p = [p[0] + V[0] * dt, p[1] + V[1] * dt, p[2] + V[2] * dt];
    }
    Pq = L0(p, V); return { gc, full, vp, lost, t: Math.min(i, n) * dt, dt, v, rg, flips, turns, E1: (0.5 * MD * (V[0] ** 2 + V[1] ** 2 + V[2] ** 2)) / KEV, dP: Math.abs(Pq - P0) / (MD * v * R0), vd: (v * v * (c * c + (s * s) / 2)) / (om * R0), Bm };
  }
  // trapped if the field on the inner side of the surface is strong enough to turn the particle back
  const trapped = (g, rho, pitch, I = 3e6) => { const b = (t) => { const [R, Z] = g.at(rho, t); return Math.hypot(...g.B(R, Z, g.A(I))); }; return Math.sin(pitch * DEG) ** 2 > b(0) / b(PI); };
  const lossAngle = (g, rho, I = 3e6) => { const b = (t) => { const [R, Z] = g.at(rho, t); return Math.hypot(...g.B(R, Z, g.A(I))); }; return Math.asin(Math.sqrt(b(0) / b(PI))) / DEG; };
  // the D-shaped coil that carries its own pull without bending: radius of curvature proportional to R
  function dCoil(r1, r2, n = 60) { const k = 2 / Math.log(r2 / r1), P = [[r1, 0]]; const m = n * 20; let R = r1, z = 0; for (let i = 0; i < m; i++) { const a = PI / 2 - ((i + 0.5) / m) * PI, ds = ((R / k) * PI) / m; R += Math.cos(a) * ds; z += Math.sin(a) * ds; if ((i + 1) % 20 === 0) P.push([R, z]); } const h = -z, up = P.map((p) => [p[0], p[1] + h]); return { up, h, loop: [...up, ...up.slice(0, -1).reverse().map((p) => [p[0], -p[1]])] }; }
  const M = { reactivity, alpha, brem, leak, gain, needed, best, PINS, ring, BIG, MID, closing, orbit, trapped, lossAngle, dCoil, K, MD, EV, KEV, MU0, EF, EA };
  (window.LabModels = window.LabModels || {})['magnetic-fusion'] = M;

  /* ---------------- shared 3D parts: the machine ---------------- */
  const cyl = (R, ph, Z) => [R * Math.cos(ph), R * Math.sin(ph), Z];
  // point of the plasma edge pushed out by d along the normal of the surface
  const offset = (g, t, d, rho = 1) => { const [R, Z] = g.at(rho, t), n = g.dlam(R, Z), m = Math.hypot(...n) || 1; return [R + (d * n[0]) / m, Z + (d * n[1]) / m]; };
  // a round line through many points, rebuilt fast; frames follow the major radius, which suits lines on a torus
  function cord(S, mat, radial = 7) {
    const TH = S.THREE, m = new TH.Mesh(new TH.BufferGeometry(), mat); m.frustumCulled = false; m.castShadow = false; mat.transparent = true; mat.depthWrite = true; m.renderOrder = 5;     // drawn after the clear skins, so they do not tint it
    m.draw = (P, r) => {
      const n = P.length, pos = new Float32Array(n * radial * 3), nor = new Float32Array(n * radial * 3), idx = new Uint32Array(Math.max(0, n - 1) * radial * 6); let N = [0, 0, 1];
      for (let i = 0; i < n; i++) {
        const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)]; let t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const l = Math.hypot(...t) || 1; t = t.map((q) => q / l);
        const k = N[0] * t[0] + N[1] * t[1] + N[2] * t[2]; let q = [N[0] - k * t[0], N[1] - k * t[1], N[2] - k * t[2]]; let ql = Math.hypot(...q); if (ql < 1e-3) { q = Math.abs(t[0]) < 0.8 ? [0, t[2], -t[1]] : [-t[2], 0, t[0]]; ql = Math.hypot(...q); } N = q.map((x) => x / ql);
        const B = [t[1] * N[2] - t[2] * N[1], t[2] * N[0] - t[0] * N[2], t[0] * N[1] - t[1] * N[0]];
        for (let j = 0; j < radial; j++) { const c = Math.cos((j / radial) * TAU), s = Math.sin((j / radial) * TAU), o = (i * radial + j) * 3; for (let x = 0; x < 3; x++) { const v = c * N[x] + s * B[x]; nor[o + x] = v; pos[o + x] = P[i][x] + r * v; } if (i < n - 1) { const e = i * radial + j, f = i * radial + ((j + 1) % radial), z = (i * radial + j) * 6; idx.set([e, e + radial, f, f, e + radial, f + radial], z); } }
      }
      m.geometry.dispose(); const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.BufferAttribute(pos, 3)); g.setAttribute('normal', new TH.BufferAttribute(nor, 3)); g.setIndex(new TH.BufferAttribute(idx, 1)); m.geometry = g; S.invalidate(); return m;
    };
    return m;
  }
  /* coils, vessel, tiles, solenoid and ring coils round the plasma of ring g; the sector [p0, p1] (radians) is left open */
  function buildMachine(S, g, p0, p1, o = {}) {
    const TH = S.THREE, s = g.s, root = new TH.Group(); S.add(root); const open = (ph) => { const x = (((ph - p0) % TAU) + TAU) % TAU; return x < p1 - p0; };
    const add = (geo, mat, par = root) => { const m = new TH.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; par.add(m); return m; };
    const steel = S.mat('#c3c9d0', { metal: 0.85, rough: 0.34 }), dark = S.mat('#59616b', { metal: 0.7, rough: 0.42 }), copper = S.mat('#c77b45', { metal: 0.9, rough: 0.3 }), tileM = S.mat('#8b9199', { metal: 0.55, rough: 0.4 }), cutM = S.mat('#a9b1ba', { metal: 0.5, rough: 0.5 }), blueM = S.mat('#5f7f9e', { metal: 0.45, rough: 0.4 });
    // eighteen D-shaped coils: a steel case with a copper band let into its face
    const D0 = dCoil(2.9 * s, 10.6 * s), loop = D0.loop, nl = loop.length;
    { const at = (u) => { const x = u * (nl - 1), i = Math.min(nl - 2, Math.floor(x)), f = x - i; return [lerp(loop[i][0], loop[i + 1][0], f), 0, lerp(loop[i][1], loop[i + 1][1], f)]; };
      const straight = (u) => at(u); const path = (u) => { const L1 = 2 * D0.h, tot = L1 / 0.0001; void tot; return u < 0.16 ? [2.9 * s, 0, lerp(-D0.h, D0.h, u / 0.16)] : straight((u - 0.16) / 0.84); };
      const rect = (a, b, r) => { const p = []; for (const [sx, sy, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let k = 0; k <= 3; k++) { const an = (a0 + k / 3) * PI / 2; p.push([sx * (a - r) + r * Math.cos(an), sy * (b - r) + r * Math.sin(an)]); } return p; };
      const inst = []; for (let i = 0; i < 18; i++) { const ph = (i + 0.5) * TAU / 18; if (!open(ph)) inst.push(ph); }
      for (const [sec, mat] of [[rect(0.4 * s, 0.36 * s, 0.07 * s), steel], [rect(0.3 * s, 0.385 * s, 0.03 * s), copper]]) { const m = S.sweep(path, () => sec, { n: 150, up: [1, 0, 0], add: false, c: '#888' }), im = new TH.InstancedMesh(m.geometry, mat, inst.length), M4 = new TH.Matrix4(); inst.forEach((ph, i) => { M4.makeRotationZ(ph); im.setMatrixAt(i, M4); }); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; root.add(im); }
      // feet and base ring
      const feet = new TH.InstancedMesh(new TH.BoxGeometry(0.5 * s, 0.4 * s, 1.5 * s), dark, inst.length), M4 = new TH.Matrix4(); inst.forEach((ph, i) => { M4.makeRotationZ(ph).setPosition(...cyl(5.2 * s, ph, -7.13 * s)); feet.setMatrixAt(i, M4); }); feet.castShadow = true; feet.frustumCulled = false; root.add(feet); }
    const arc = TAU - (p1 - p0), lathe = (pts, mat, seg = 96, a0 = p1, a = arc) => { const l = new TH.LatheGeometry(pts.map((q) => new TH.Vector2(...q)), seg, 0, a); l.rotateX(PI / 2); l.rotateZ(PI / 2 + a0); const m = add(l, mat); return m; };
    lathe([[4.6 * s, -8.15 * s], [5.8 * s, -8.15 * s], [5.8 * s, -7.86 * s], [4.6 * s, -7.86 * s], [4.6 * s, -8.15 * s]], dark);
    // vessel wall with its cut faces, and the tiles that line it
    const NT = 120, wall = (d, mat) => S.surface((u, v) => { const [R, Z] = offset(g, v * TAU, d * s); return cyl(R, p1 + u * arc, Z); }, { u: [0, 1], v: [0, 1], nu: 90, nv: NT, add: false }), W1 = wall(0.4), W2 = wall(0.78); W1.material = dark; W2.material = steel; root.add(W1, W2);
    for (const ph of [p0, p1]) { const pts = (d) => Array.from({ length: NT }, (_, i) => new TH.Vector2(...offset(g, (i / NT) * TAU, d * s))), sh = new TH.Shape(pts(0.78)); sh.holes.push(new TH.Path(pts(0.4).reverse())); const f = new TH.ShapeGeometry(sh); f.rotateX(PI / 2); f.rotateZ(ph); add(f, cutM).castShadow = false; }
    { const nph = Math.max(6, Math.round((arc / TAU) * 54)), nt = 30, im = new TH.InstancedMesh(new TH.BoxGeometry(1, 1, 1), tileM, nph * nt), M4 = new TH.Matrix4(), X = new TH.Vector3(), Y = new TH.Vector3(), Z3 = new TH.Vector3(); let k = 0;
      // equal steps of length round the wall
      const fine = Array.from({ length: 601 }, (_, i) => offset(g, (i / 600) * TAU, 0.33 * s)), len = [0]; for (let i = 1; i <= 600; i++) len.push(len[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1])); const at = (l) => { let i = 1; while (i < 600 && len[i] < l) i++; const f = (l - len[i - 1]) / (len[i] - len[i - 1]); return [lerp(fine[i - 1][0], fine[i][0], f), lerp(fine[i - 1][1], fine[i][1], f)]; }; const Lt = len[600];
      for (let j = 0; j < nt; j++) { const c = at(((j + 0.5) / nt) * Lt), a = at((j / nt) * Lt + 1e-6), b = at(((j + 1) / nt) * Lt - 1e-6), ds = Math.hypot(b[0] - a[0], b[1] - a[1]), tR = (b[0] - a[0]) / ds, tZ = (b[1] - a[1]) / ds; for (let i = 0; i < nph; i++) { const ph = p1 + ((i + 0.5) / nph) * arc, cs = Math.cos(ph), sn = Math.sin(ph); X.set(-sn, cs, 0).multiplyScalar(((c[0] * arc) / nph) * 0.93); Y.set(tR * cs, tR * sn, tZ).multiplyScalar(ds * 0.93); Z3.set(tZ * cs, tZ * sn, -tR).multiplyScalar(0.07 * s); M4.makeBasis(X, Y, Z3).setPosition(c[0] * cs, c[0] * sn, c[1]); im.setMatrixAt(k++, M4); } }
      im.castShadow = false; im.receiveShadow = true; im.frustumCulled = false; root.add(im); }
    // central solenoid in six modules, and six ring coils outside the D coils
    for (let i = 0; i < 6; i++) { const z = (-5.4 + 1.83 * i) * s; lathe([[1.35 * s, z], [2.15 * s, z], [2.15 * s, z + 1.68 * s], [1.35 * s, z + 1.68 * s], [1.35 * s, z]], copper, 56, 0, TAU); }
    { const pick = [0.28, 0.6, 0.87]; for (const f of pick) { const i = Math.round(f * (D0.up.length - 1)), a = D0.up[i - 1], b = D0.up[Math.min(D0.up.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], c = [D0.up[i][0] + n[0] * 0.95 * s, D0.up[i][1] + n[1] * 0.95 * s], h = 0.42 * s; for (const sg of [1, -1]) lathe([[c[0] - h, sg * (c[1] - h)], [c[0] + h, sg * (c[1] - h)], [c[0] + h, sg * (c[1] + h)], [c[0] - h, sg * (c[1] + h)], [c[0] - h, sg * (c[1] - h)]], blueM); } }
    if (o.flat) root.visible = false;
    return { root, D0 };
  }
  // the plasma as a clear rosy skin over the whole ring
  function plasmaSkin(S, g, rho, op, nu = 120, c = '#e86aa6') { const m = S.surface((u, v) => { const [R, Z] = g.at(rho, v * TAU); return cyl(R, u * TAU, Z); }, { u: [0, 1], v: [0, 1], nu, nv: 60, c, opacity: op, rough: 0.6, coat: 0, glow: S.dark ? 0.16 : 0.12 }); m.castShadow = false; m.renderOrder = 2; return m; }

  /* ================= 1. how hot, how dense, how long (3D landscape) ================= */
  const TX = (t) => (Math.log10(t) - 0.7) * 3.0, NY = (nt) => (Math.log10(nt) - 19) * 1.55, QZ = (Q) => { const q = Math.log10(Math.max(Q, 1e-30)); return q >= 0 ? Math.min(q, 1.7) * 0.95 : -2.0 * (1 - Math.exp(q * 0.55)); };
  const T0 = 0.25, T1 = 100, N0 = 5e16, N1 = 3e21, LT = [Math.log10(T0), Math.log10(T1)], LN = [Math.log10(N0), Math.log10(N1)];
  const qText = (Q) => (Q === Infinity || Q > 200 ? T('ignited', '自己点火') : Q >= 0.1 ? fmt(Q, 2) : fmt(Q, 4));
  D['mf-lawson'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, ph = ctx.host.clientWidth < 560, t = Math.pow(10, v.lt), nt = Math.pow(10, v.ln), z = v.z, Q = gain(t, nt, z), n = 1e20, MW = n * n / 1e6; st.v = v;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame);
        const row = L.h('div', 'lab-row', st.frame); st.a = L.h('div', 'lab-col', row); st.b = L.h('div', 'lab-col', row); st.cap2 = L.h('p', 'lab-cap', st.a); st.g2 = L.h('div', '', st.a); st.cap3 = L.h('p', 'lab-cap', st.b); st.g3 = L.h('div', '', st.b); st.leg = L.h('div', '', st.frame);
      }
      const flat = st.__flat;
      L.setText(st.cap1, flat ? T(tx`The gain \(Q\) as a map: temperature across, density times holding time up. The deeper the blue, the higher the gain; the pale band at the top is ignition. Drag the gold point.`, tx`利得 \(Q\) の地図です。横は温度、縦は密度と閉じ込め時間の積です。青が濃いほど利得が高く、上の白い帯は自己点火です。金色の点をドラッグしてください。`)
        : T(tx`Height is the gain \(Q\). The water level is breakeven, \(Q=1\); the flat top is ignition, where the plasma heats itself. Pins are real machines, standing at the temperature and density measured in the very center. Some are named. Drag the gold pin. Depths under water are compressed.`, tx`高さは利得 \(Q\) です。水面が損益分岐点の \(Q=1\)、平らな頂上が、プラズマが自分で自分を温める自己点火です。ピンは実在の装置で、プラズマの中心で測った温度と密度の位置に立っています。一部に名前を付けています。金色のピンをドラッグしてください。水面下の深さは縮めて描いています。`));
      L.setText(st.cap2, T(tx`Heating and losses against temperature, for \(10^{20}\) nuclei per cubic meter and the holding time you chose. Where the heating by fusion climbs over the losses, nothing more need be added.`, tx`1 立方メートルあたり \(10^{20}\) 個の原子核と、選んだ閉じ込め時間での、加熱と損失です。核融合による加熱が損失を上回るところでは、外から熱を加える必要がありません。`));
      L.setText(st.cap3, T(tx`The density times holding time needed at each temperature for \(Q=1\), \(Q=10\) and ignition. Dots are the machines on their pins.`, tx`それぞれの温度で、\(Q=1\)、\(Q=10\)、自己点火に必要な、密度と閉じ込め時間の積です。点はピンの装置です。`));
      st.g2.replaceChildren(); st.g3.replaceChildren(); const lg = (x) => Math.log10(Math.max(x, 1e-12)), ticks = [[0, '1'], [0.301, '2'], [0.699, '5'], [1, '10'], [1.301, '20'], [1.699, '50'], [2, '100']];
      const f = L.fig(st.g2, { x: [0, 2], y: [-4, 1.5], aspect: 0.72, maxH: 310, xlabel: T('temperature (keV)', '温度（keV）'), ylabel: T('MW per cubic meter', 'MW / m³'), ticksX: ticks, ticksY: [[-4, '10⁻⁴'], [-3, '10⁻³'], [-2, '0.01'], [-1, '0.1'], [0, '1'], [1, '10']] });
      const ser = (fn, o) => f.line(L.sample(0, 2, 120, (x) => [x, lg(fn(Math.pow(10, x)) * MW)]), o); ser(alpha, { c: 'c2', w: 2.6 }); ser((x) => leak(x, nt) + brem(x, z), { c: 'c1', w: 2.6 }); ser((x) => brem(x, z), { c: 'c4', w: 1.6, dash: '5 4' });
      if (t >= 1) { f.vline(v.lt, { c: 'hl' }); f.dot(v.lt, lg(alpha(t) * MW), { c: 'hl', r: 5 }); f.dot(v.lt, lg((leak(t, nt) + brem(t, z)) * MW), { c: 'hl', r: 5 }); }
      const h = L.fig(st.g3, { x: [0, 2], y: [18, 21.5], aspect: 0.72, maxH: 310, xlabel: T('temperature (keV)', '温度（keV）'), ylabel: tx`\(n\tau_E\) (s/m³)`, ticksX: ticks, ticksY: [[18, '10¹⁸'], [19, '10¹⁹'], [20, '10²⁰'], [21, '10²¹']] });
      const cur = (q, o) => h.line(L.sample(0, 2, 160, (x) => { const y = needed(Math.pow(10, x), q, z); return [x, y > 0 && y < 1e23 ? Math.log10(y) : NaN]; }), o); cur(1, { c: 'c3', w: 2.2 }); cur(10, { c: 'c1', w: 2.2 }); cur(Infinity, { c: 'c2', w: 2.6 });
      for (const p of PINS) if (p[2] >= 1 && p[3] > 1e18) h.dot(Math.log10(p[2]), Math.log10(p[3]), { c: 'ink', r: 3.4, hollow: !p[1] }); h.text(Math.log10(20), Math.log10(3.7e20), 'ITER', { small: true, anchor: 'start', dx: 7, dy: 4 }); h.text(Math.log10(18.6), Math.log10(3.3e19), 'JET', { small: true, anchor: 'end', dx: -6, dy: 2 });
      h.handle(clamp(v.lt, 0, 2), clamp(v.ln, 18, 21.5), { c: 'hl', label: T('your plasma', 'あなたのプラズマ'), bounds: [0, 2, 18, LN[1]], onDrag: (x, y) => { ctx.set('lt', x, true); ctx.set('ln', y); } });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c2', label: T('left: heating by fusion; right: ignition', '左：核融合による加熱、右：自己点火') }, { c: 'c1', label: T(tx`left: all losses; right: \(Q=10\)`, tx`左：すべての損失、右：\(Q=10\)`) }, { c: 'c4', dash: true, label: T('left: loss by X-rays', '左：X 線による損失') }, { c: 'c3', label: T(tx`right: \(Q=1\)`, tx`右：\(Q=1\)`) }]);
      const b = best(z);
      ctx.readout([
        { k: T(tx`gain \(Q\)`, tx`利得 \(Q\)`), v: qText(Q), tone: 'key' }, { k: T('temperature', '温度'), v: tx`\(${fmt(t, t < 3 ? 2 : 1)}\ \mathrm{keV}\)` + T(` (${fmt(t * 11.6, t < 3 ? 1 : 0)} million °C)`, `（${fmt(t * 1160, 0)} 万 °C）`) },
        { k: T(tx`holding time at \(10^{20}\) per m³`, tx`\(10^{20}\) 個/m³ での閉じ込め時間`), v: tx`\(${fmt(nt / n, nt / n < 0.1 ? 4 : 2)}\ \mathrm{s}\)` }, { k: T('fusion power', '核融合出力'), v: tx`\(${fmt(alpha(t) * MW * EF / EA, 3)}\ \mathrm{MW/m^3}\)` },
        { k: T('easiest temperature to ignite', '最も点火しやすい温度'), v: b[0] < Infinity ? tx`\(${fmt(b[1], 0)}\ \mathrm{keV}\)` : T('never ignites', '点火しない') },
      ], Q === Infinity ? T('The helium nuclei made by fusion now carry in more heat than the plasma loses. The heaters can be switched off.', '核融合で生まれたヘリウム原子核が運びこむ熱が、プラズマの失う熱を上回りました。加熱装置を止められます。')
        : Q >= 1 ? T('More power comes out of the reactions than goes in as heating, but the plasma would still go out without its heaters.', '反応から出る出力が、加熱に使う分を上回りました。しかし、加熱を止めればプラズマは消えてしまいます。')
          : t < 4 ? T('Too cold. The nuclei repel each other and almost never touch, and what heat there is escapes as X-rays. Holding on longer hardly helps.', '温度が低すぎます。原子核は反発し合ってほとんど触れ合わず、熱は X 線として逃げます。長く閉じ込めても、あまり助けになりません。') : T('Hot enough to react, but the heat leaks away too soon. More density or a longer hold is needed.', '反応するだけの温度はありますが、熱が早く逃げすぎます。密度を上げるか、もっと長く閉じ込める必要があります。'));
      L.view3d(ctx, v, {
        host: st.v3, aspect: ph ? 0.95 : 0.6, maxH: 580, camera: [-9.2, -11.6, 6.6], target: [-0.35, -0.15, -0.55], fov: ph ? 45 : 32, envIntensity: 0.7,
        label: T('3D landscape of fusion gain. Drag to rotate; drag the gold pin to move your plasma.', '核融合の利得を高さで表した 3D の地形。ドラッグで回転、金色のピンをドラッグするとプラズマが動きます。'),
        init(S) {
          S.backdrop(); const C = S.cols, TH = S.THREE, col = (Q2, slope) => { const q = Math.log10(Math.max(Q2, 1e-12)), sand = new TH.Color('#d8c08a'), grass = new TH.Color('#6f9a55'), rock = new TH.Color('#9a8f86'), deep = new TH.Color('#1d3b5c'), shallow = new TH.Color('#6fa3ac'); void C; void slope; if (q < -0.03) return deep.clone().lerp(shallow, clamp(1 + q / 2.6, 0, 1)); if (q < 0.12) return sand; if (q < 0.8) return sand.clone().lerp(grass, clamp((q - 0.12) / 0.35, 0, 1)); if (q < 1.69) return grass.clone().lerp(rock, clamp((q - 0.8) / 0.7, 0, 1)); return new TH.Color('#f2efe9'); };
          st.land = S.surface(() => [0, 0, 0], { u: [0, 1], v: [0, 1], nu: 150, nv: 190, colour: () => C.c1, rough: 0.82, coat: 0, metal: 0 }); st.col = col;
          const x0 = TX(T0), x1 = TX(T1), y0 = NY(N0), y1 = NY(N1); st.skirt = S.surface(() => [0, 0, 0], { u: [0, 1], v: [0, 1], nu: 400, nv: 1, c: '#7d6a58', rough: 0.9, coat: 0 });
          st.box = [x0, x1, y0, y1]; const water = S.box([x1 - x0, y1 - y0, 0.004], [(x0 + x1) / 2, (y0 + y1) / 2, 0], { c: '#5fa8c8', opacity: 0.42, rough: 0.12, coat: 1 }); water.castShadow = false; water.renderOrder = 3;
          st.edge = S.polyline([[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0], [x0, y0, 0]], { c: 'ink', opacity: 0.35, w: 1 });
          st.shore = S.lines([], { c: 'ink', w: 2, opacity: 0.7 });
          st.pins = PINS.map((p) => { const g = new TH.Group(); S.add(g); const red = S.mat(p[1] ? '#c8402f' : '#ffffff', { rough: 0.25, coat: 0.9 }), rod = new TH.Mesh(new TH.CylinderGeometry(0.022, 0.022, 1, 12), S.mat('#c9ced4', { metal: 0.9, rough: 0.25 })); rod.geometry.rotateX(PI / 2); const head = new TH.Mesh(new TH.SphereGeometry(0.1, 24, 16), red); rod.castShadow = head.castShadow = true; g.add(rod, head); const big = ['T-3', 'PLT', 'JET', 'TFTR', 'ITER', 'Alcator C'].includes(p[0]) && !(ph && (p[0] === 'TFTR' || p[0] === 'PLT')); return { p, g, rod, head, lab: big ? S.label(p[1] ? `${p[0]} ${p[1]}` : T('ITER (planned)', 'ITER（計画）'), [0, 0, 0], { small: true, align: p[0] === 'TFTR' ? 'start' : p[0] === 'JET' ? 'end' : 'middle', dy: -8 }) : null }; });
          st.my = { rod: new TH.Mesh(new TH.CylinderGeometry(0.035, 0.035, 1, 14), S.mat('hl', { metal: 0.6, rough: 0.25 })) }; st.my.rod.geometry.rotateX(PI / 2); S.add(st.my.rod);
          st.h = S.handle([0, 0, 0], { r: 0.15, plane: [[0, 0, 1], [0, 0, 0]], bounds: [x0, x1, y0, y1], onDrag: (q) => { ctx.set('lt', q.x / 3 + 0.7, true); ctx.set('ln', q.y / 1.55 + 19); return [TX(Math.pow(10, st.v.lt)), NY(Math.pow(10, st.v.ln)), st.hz]; } });
          S.label(T('hotter', '高温'), [x1 - 0.4, y0 - 0.75, -1.9], { small: true, c: 'muted' }); S.label(T('denser, held longer', '高密度・長時間'), [x0 - 0.7, y1 - 2.2, -1.9], { small: true, align: 'end', c: 'muted' }); st.li = ph ? null : S.label(T('ignition', '自己点火'), [1.6, 2.5, 1.7], { small: true, align: 'middle', dy: -4 }); S.label(T(tx`water level: \(Q=1\)`, tx`水面：\(Q=1\)`), [x0 + 0.2, y0 + 0.4, 0], { small: true, align: 'start' });
        },
        update(S) {
          const z2 = st.v.z, [x0, x1, y0, y1] = st.box, H = (x, y) => { const q = gain(Math.pow(10, x / 3 + 0.7), Math.pow(10, y / 1.55 + 19), z2); return [QZ(q), q]; };
          if (st.z !== z2) {
            st.z = z2; let last = 0; // rows of the mesh follow the shore (Q = 1) and the rim of the cliff (Q = 50), so that both edges stay clean
            const rows = Array.from({ length: 151 }, (_, i) => { const t3 = Math.pow(10, lerp(x0, x1, i / 150) / 3 + 0.7), g3 = (q) => { const y = needed(t3, q, z2); return y > 0 ? NY(y) : 1e9; }, yB = clamp(g3(50), y0 + 0.4, y1 - 0.03), yA = clamp(g3(1), y0 + 0.2, yB - 0.06); return [yA, yB]; });
            st.land.update((u, w) => { const x = lerp(x0, x1, u), [yA, yB] = rows[Math.round(u * 150)], y = w < 0.5 ? lerp(y0, yA, w / 0.5) : w < 0.85 ? lerp(yA, yB, (w - 0.5) / 0.35) : lerp(yB, y1, (w - 0.85) / 0.15), [h2, q] = H(x, y); last = q; return [x, y, h2]; }, () => st.col(last));
            const per = 2 * (x1 - x0 + y1 - y0), P = (s) => { let d = s * per; if (d < x1 - x0) return [x0 + d, y0]; d -= x1 - x0; if (d < y1 - y0) return [x1, y0 + d]; d -= y1 - y0; if (d < x1 - x0) return [x1 - d, y1]; d -= x1 - x0; return [x0, y1 - d]; }; st.skirt.update((u, w) => { const [x, y] = P(Math.min(u, 0.99999)); return [x, y, w ? H(x, y)[0] : -2.25]; });
            const seg = []; let pv = null; for (let i = 0; i <= 160; i++) { const lt = lerp(LT[0], LT[1], i / 160), y = needed(Math.pow(10, lt), 1, z2), p = y > N0 && y < N1 ? [TX(Math.pow(10, lt)), NY(y), 0.012] : null; if (p && pv) seg.push([pv, p]); pv = p; } st.shore.update(seg);
          }
          const place = (g, t3, n3, hd) => { const q = gain(t3, n3, z2), b0 = QZ(q), top = Math.max(b0, 0) + hd; g.position.set(TX(t3), NY(n3), 0); return [b0, top]; };
          for (const q of st.pins) { const [b0, top] = place(q.g, q.p[2], q.p[3], 0.75); q.rod.scale.z = top - b0; q.rod.position.z = (top + b0) / 2; q.head.position.z = top; q.lab?.set([TX(q.p[2]), NY(q.p[3]), top + 0.1]); }
          const t4 = Math.pow(10, st.v.lt), n4 = Math.pow(10, st.v.ln), b0 = QZ(gain(t4, n4, z2)), top = Math.max(b0, 0) + 1.25; st.hz = top; st.my.rod.position.set(TX(t4), NY(n4), (top + b0) / 2); st.my.rod.scale.z = top - b0; st.h.setPlane([0, 0, 1], [0, 0, top]); st.h.at([TX(t4), NY(n4), top]); S.invalidate();
        },
        fallback() {
          if (!st.__flat) { st.__flat = true; setTimeout(() => ctx.redraw()); } st.v3.replaceChildren(); const m = L.fig(st.v3, { x: LT, y: [17, LN[1]], aspect: 0.55, maxH: 430, xlabel: T('temperature (keV)', '温度（keV）'), ylabel: tx`\(n\tau_E\) (s/m³)`, ticksX: [[-0.301, '0.5'], ...ticks], ticksY: [[17, '10¹⁷'], [18, '10¹⁸'], [19, '10¹⁹'], [20, '10²⁰'], [21, '10²¹']] }); m.raster((x, y) => { const q = gain(Math.pow(10, x), Math.pow(10, y), z); return L.cmaps.seq(q === Infinity ? 0 : clamp(0.85 + 0.12 * Math.log10(q), 0.05, 1)); }, { res: 4 });
          m.line(L.sample(0.3, 2, 100, (x) => { const y = needed(Math.pow(10, x), 1, z); return [x, y > 0 ? Math.log10(y) : NaN]; }), { c: 'c3', w: 2 }); m.line(L.sample(0.3, 2, 100, (x) => { const y = needed(Math.pow(10, x), Infinity, z); return [x, y > 0 ? Math.log10(y) : NaN]; }), { c: 'c2', w: 2.5 }); for (const p of PINS) if (p[3] > 1e17) { m.dot(Math.log10(p[2]), Math.log10(p[3]), { c: 'ink', r: 4 }); m.text(Math.log10(p[2]), Math.log10(p[3]), p[0], { small: true, dy: -8 }); }
          m.handle(v.lt, clamp(v.ln, 17, LN[1]), { c: 'hl', label: T('your plasma', 'あなたのプラズマ'), onDrag: (x, y) => { ctx.set('lt', x, true); ctx.set('ln', y); } });
        },
      });
    },
  };

  /* ================= 2. the bottle woven from field lines (3D) ================= */
  const wrap = (x) => x - TAU * Math.round(x / TAU);
  D['mf-torus'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, ph = ctx.host.clientWidth < 560, g = BIG, I = v.I * 1e6, cl = Math.round(v.snap) === 1 ? closing(g, v.rho, I) : null, rho = cl ? cl.rho : v.rho, N = Math.round(v.turns), q = g.q(rho, I), qe = g.q(1, I); Object.assign(st, { v, rho, N, I });
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame);
        const row = L.h('div', 'lab-row', st.frame); st.a = L.h('div', 'lab-col', row); st.b = L.h('div', 'lab-col', row); st.cap2 = L.h('p', 'lab-cap', st.a); st.g2 = L.h('div', '', st.a); st.cap3 = L.h('p', 'lab-cap', st.b); st.g3 = L.h('div', '', st.b);
      }
      L.setText(st.cap1, st.__flat ? T('The ring seen from above, with one field line winding round it.', '上から見た輪と、その上を巻いていく 1 本の磁力線です。') : T(tx`A reactor-sized ring, 16 m across the plasma, with a third of its coils and wall left out. One magnetic field line (gold) winds over a nested surface inside the pink plasma. A bright point runs along it. Drag the gold point to choose a deeper or shallower surface.`, tx`発電炉の大きさの輪です。プラズマの差し渡しは 16 m で、コイルと壁の 3 分の 1 を外して描いています。1 本の磁力線（金色）が、桃色のプラズマの中の入れ子になった面の上を巻いていきます。明るい点がその上を走ります。金色の点をドラッグすると、深い面や浅い面を選べます。`));
      L.setText(st.cap2, T(tx`One slice through the ring. Each time the line comes round it pierces the slice once. The dots trace out its surface.`, tx`輪を縦に切った断面です。磁力線は 1 周するごとに、この断面を 1 回貫きます。点が集まって面の形が現れます。`));
      L.setText(st.cap3, T(tx`Turns the long way for each turn the short way, from the center to the edge. Dashed: simple ratios, where a line closes on itself.`, tx`短い方向に 1 周する間に、長い方向に何周するかを、中心から縁まで描いています。破線は簡単な比で、磁力線が閉じるところです。`));
      const line = g.line(rho, I, Math.max(N, 1)); st.line = line; st.g2.replaceChildren(); st.g3.replaceChildren();
      const f = L.fig(st.g2, { x: [2.9, 9.3], y: [-4.3, 4.3], equal: true, maxH: 400, xlabel: T('distance from the axis of the ring (m)', '輪の中心軸からの距離（m）') }); const con = (r, o) => f.line(L.sample(0, TAU, 120, (t) => g.at(r, t)), o); for (const r of [0.2, 0.4, 0.6, 0.8]) con(r, { c: 'muted', w: 0.9, op: 0.6 }); con(1, { c: 'c4', w: 2 }); con(rho, { c: 'hl', w: 1.2, op: 0.6 });
      f.line(L.sample(0, TAU, 120, (t) => offset(g, t, 0.4)), { c: 'ink', w: 3 }); for (let k = 0; k <= Math.max(N, 1); k++) { const p = line[k * 90]; f.dot(p[0], p[1], { c: k === 0 ? 'c2' : 'hl', r: k === 0 ? 5.5 : 4 }); }
      f.handle(...g.at(rho, 0), { c: 'hl', axis: 'x', label: T('choose the surface', '面を選ぶ'), bounds: [g.Rm + 0.1, g.Ro, 0, 0], onDrag: (x) => ctx.set('rho', (x - g.Rm) / (g.Ro - g.Rm)) });
      const qm = Math.max(4, qe * 1.12), h = L.fig(st.g3, { x: [0, 1], y: [0, qm], aspect: 0.95, maxH: 400, xlabel: T('from the center (0) to the edge (1)', '中心（0）から縁（1）まで'), ylabel: tx`\(q\)` }); for (const y of [1, 1.5, 2, 3, 4, 5, 6, 8]) if (y < qm) { h.hline(y, { c: 'muted', w: 0.9 }); } h.line(L.sample(0.01, 1, 60, (x) => [x, g.q(x, I)]), { c: 'c1', w: 2.6 }); h.dot(rho, q, { c: 'hl', r: 6 }); h.hline(2, { c: 'c2', dash: '6 4', w: 1.6 }); h.text(0.02, 2, T('edge must stay above 2', '縁はここより上に保つ'), { small: true, anchor: 'start', dy: -6, c: 'c2' });
      ctx.readout([
        { k: T(tx`winding \(q\) of this line`, tx`この磁力線の巻き \(q\)`), v: fmt(q, 3), tone: 'key' }, { k: T('closes on itself', '閉じるか'), v: cl ? T(`yes, after ${cl.m} turns the long way and ${cl.n} the short way`, `長い方向に ${cl.m} 周、短い方向に ${cl.n} 周で閉じる`) : T('no simple ratio', '簡単な比ではない') },
        { k: T(tx`\(q\) at the edge`, tx`縁での \(q\)`), v: fmt(qe, 2), tone: qe < 2 ? 'warn' : qe < 3 ? undefined : 'good' }, { k: T('field at the center of the plasma', 'プラズマの中心の磁場'), v: tx`\(${fmt(g.F / g.Rm, 1)}\ \mathrm{T}\)` }, { k: T('length of line drawn', '描いた磁力線の長さ'), v: tx`\(${fmt(line.reduce((a, p, i) => (i ? a + Math.hypot(p[0] * (p[2] - line[i - 1][2]), p[0] - line[i - 1][0], p[1] - line[i - 1][1]) : 0), 0), 0)}\ \mathrm{m}\)` },
      ], qe < 2 ? T('Too much current. With fewer than two turns at the edge the whole column of plasma can buckle like an overtwisted rope, and the discharge ends in milliseconds.', '電流が大きすぎます。縁での巻きが 2 を下回ると、ねじりすぎた縄のようにプラズマ全体が折れ曲がり、放電は数ミリ秒で終わります。') : cl ? T('A closed line touches only a few places on its surface. Small ripples in the field repeat there turn after turn and grow, so these surfaces are the weak spots.', '閉じた磁力線は、面の上のわずかな場所しか通りません。磁場の小さな乱れが同じ場所で周回ごとに重なって大きくなるので、こうした面が弱点になります。') : T('A line that never closes ends up covering its whole surface. Heat runs along it freely, but to get out it must step from surface to surface.', '閉じない磁力線は、やがて面全体を覆います。熱は磁力線に沿って自由に走りますが、外へ出るには面から面へと移らなければなりません。'));
      L.view3d(ctx, v, {
        host: st.v3, aspect: ph ? 0.95 : 0.62, maxH: 620, camera: [15.5, -24, 13.5], target: [0.3, -0.6, -0.9], fov: ph ? 46 : 34, envIntensity: 0.95, keyIntensity: 1.4,
        label: T('3D cutaway of a tokamak with a field line winding round the plasma. Drag to rotate.', 'プラズマに巻きつく磁力線を示した、トカマクの 3D 断面模型。ドラッグで回転します。'),
        init(S) {
          S.backdrop(); buildMachine(S, g, -115 * DEG, 5 * DEG); plasmaSkin(S, g, 1, S.dark ? 0.13 : 0.15); st.sk = plasmaSkin(S, g, 0.6, S.dark ? 0.2 : 0.2, 120, '#d13f8f');
          st.cord = cord(S, S.mat('#ffb81f', { glow: 0.55, rough: 0.35, coat: 0.4 })); S.add(st.cord); st.run = S.sphere([0, 0, 0], 0.2, { c: '#fff3c4', glow: 1.6 }); st.run.castShadow = false;
          st.h = S.handle([8, 0, 0], { r: 0.26, plane: [[Math.sin(-55 * DEG), -Math.cos(-55 * DEG), 0], [0, 0, 0]], onDrag: (p) => { ctx.set('rho', clamp((Math.hypot(p.x, p.y) - g.Rm) / (g.Ro - g.Rm), 0.05, 1)); return cyl(...[g.at(st.rho, 0)[0], -55 * DEG, 0]); } });
          const lb = (t, p, to) => S.label(t, p, { small: true, align: 'middle', to }); lb(T('D-shaped coils', 'D 字形のコイル'), [-12, -4, 4.6], [-9.95, -1.75, 2.4]); lb(T('central coil', '中心のコイル'), [0, 0, 7.9], [0, -1.6, 5.4]); lb(T('wall and tiles', '壁とタイル'), [12.4, 1.5, 5.6], [7.9, 1.0, 2.8]); lb(T('plasma', 'プラズマ'), [2.5, -11.6, -3.4], [2.6, -7.0, -1.6]);
          S.animate((dt) => { if (S.reduced()) return false; st.tt = ((st.tt ?? 0) + Math.min(dt, 0.05) * 150) % (st.P.length - 1); const i = Math.floor(st.tt), k = st.tt - i; st.run.at(st.P[i].map((x, j) => lerp(x, st.P[i + 1][j], k))); return true; });
        },
        update(S) {
          const P = st.P = st.line.map((p) => cyl(p[0], p[2] - 55 * DEG, p[1])); st.cord.draw(P, 0.062); st.sk.update((a, b) => { const [R, Z] = g.at(st.rho * 0.985, b * TAU); return cyl(R, a * TAU, Z); }); st.h.at(cyl(g.at(st.rho, 0)[0], -55 * DEG, 0)); st.tt = Math.min(st.tt ?? 60, P.length - 2); st.run.at(P[Math.floor(st.tt)]); S.invalidate();
        },
        fallback() { if (!st.__flat) { st.__flat = true; setTimeout(() => ctx.redraw()); } st.v3.replaceChildren(); const m = L.fig(st.v3, { x: [-9.5, 9.5], y: [-9.5, 9.5], equal: true, axes: false, grid: false, maxH: 430 }); m.circle(0, 0, 8.2, { c: 'c4', w: 2 }); m.circle(0, 0, 4.2, { c: 'c4', w: 2 }); m.line(line.map((p) => [p[0] * Math.cos(p[2]), p[0] * Math.sin(p[2])]), { c: 'hl', w: 1.8 }); },
      });
    },
  };

  /* ================= 3. why a plain ring leaks (3D) ================= */
  D['mf-drift'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, ph = ctx.host.clientWidth < 560, g = MID, O = orbit(g, v.I * 1e6, v.E, v.pitch, v.r0, 130e-6), O0 = v.I > 0 ? orbit(g, 0, v.E, v.pitch, v.r0, 130e-6, false) : O; Object.assign(st, { v, O });
      if (!st.frame || !st.frame.isConnected) {
        st.anim?.stop(); ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); st.bar = L.h('div', '', st.frame);
        const row = L.h('div', 'lab-row', st.frame); st.a = L.h('div', 'lab-col', row); st.b = L.h('div', 'lab-col', row); st.cap2 = L.h('p', 'lab-cap', st.a); st.g2 = L.h('div', '', st.a); st.cap3 = L.h('p', 'lab-cap', st.b); st.g3 = L.h('div', '', st.b); st.leg = L.h('div', '', st.frame); st.f = 1;
        st.anim = L.animator(st.bar, (dt, t, lab) => { if (dt > 0) st.f = Math.min(1, (st.f >= 1 && st.again ? 0 : st.f) + dt / 9); st.again = false; st.show?.(st.f); lab.textContent = T(`${fmt(st.f * st.O.t * 1e6, 1)} millionths of a second`, `100 万分の ${fmt(st.f * st.O.t * 1e6, 1)} 秒`); if (st.f >= 1) { st.again = true; return false; } return true; }, { autoplay: false, playLabel: T('Release', '放つ') }); st.again = true;
      }
      const tr = O.flips > 0;
      L.setText(st.cap1, st.__flat ? T('The path of one deuteron seen from above.', '上から見た、1 個の重水素原子核の道筋です。') : T(tx`One deuteron in a ring half the size of the one above. The blue band is its real, tightly coiled path; the gold line is the middle of the coil. The near half of the machine is left off. Press Release to follow it.`, tx`上の実験の半分の大きさの輪の中の、重水素の原子核 1 個です。青い帯が実際の、細かく巻いた道筋で、金色の線はその巻きの中心です。装置の手前側は外してあります。「放つ」を押すと、動きを追えます。`));
      L.setText(st.cap2, T(tx`The same path folded into one slice of the ring: only the distance from the axis and the height are kept. Purple is the edge of the plasma.`, tx`同じ道筋を、輪の断面 1 枚に重ねたものです。中心軸からの距離と高さだけを残しています。紫はプラズマの縁です。`));
      L.setText(st.cap3, T(tx`Height against time. The dashed line is the same particle with no current in the plasma: a steady climb at the predicted drift speed.`, tx`時間に対する高さです。破線は、プラズマに電流がない場合の同じ粒子で、予測どおりの速さで上がり続けます。`));
      st.g2.replaceChildren(); st.g3.replaceChildren(); const f = L.fig(st.g2, { x: [1.8, 4.4], y: [-2, 2], equal: true, maxH: 400, xlabel: T('distance from the axis of the ring (m)', '輪の中心軸からの距離（m）') }); const con = (r, o) => f.line(L.sample(0, TAU, 120, (t) => g.at(r, t)), o);
      if (v.I > 0) for (const r of [0.25, 0.5, 0.75]) con(r, { c: 'muted', w: 0.9, op: 0.6 }); con(1, { c: 'c4', w: 2 }); const RZ = (p) => [Math.hypot(p[0], p[1]), p[2]], step = Math.max(1, Math.ceil(O.full.length / 9000)); f.line(O.full.filter((_, i) => i % step === 0).map(RZ), { c: 'c1', w: 0.7, op: 0.45 }); f.line(O.gc.map(RZ), { c: 'hl', w: 2.2 }); f.dot(...RZ(O.gc[0]), { c: 'c2', r: 5 }); if (O.lost) f.dot(...RZ(O.gc[O.gc.length - 1]), { c: 'ink', r: 5, hollow: true });
      f.handle(...RZ(O.gc[0]), { c: 'c2', axis: 'x', label: T('starting point', '出発点'), bounds: [g.Rm + 0.05, g.Ro, 0, 0], onDrag: (x) => ctx.set('r0', (x - g.Rm) / (g.Ro - g.Rm)) });
      const tm = 130, h = L.fig(st.g3, { x: [0, tm], y: [-1.9, 1.9], aspect: 0.95, maxH: 400, xlabel: T('time (millionths of a second)', '時間（100 万分の 1 秒）'), ylabel: T('height (m)', '高さ（m）') }); h.line([[0, 0], [tm, O0.vd * tm * 1e-6]], { c: 'muted', w: 1.8, dash: '6 4' }); h.line(O.gc.map((p) => [p[3] * 1e6, p[2]]), { c: 'hl', w: 2.4 });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'hl', label: T('middle of the coil', '巻きの中心') }, { c: 'c1', label: T('real path', '実際の道筋') }, { c: 'c4', label: T('edge of the plasma', 'プラズマの縁') }]);
      ctx.readout([
        { k: T('what happens', '結果'), v: O.lost ? T('lost', '逃げた') : v.I === 0 ? T('climbing', '上昇中') : tr ? T('held: turns back and forth', '閉じ込め：行き来する') : T('held: circles the ring', '閉じ込め：回り続ける'), tone: O.lost || v.I === 0 ? 'warn' : 'good' }, { k: T('speed', '速さ'), v: tx`\(${fmt(O.v / 1000, 0)}\ \mathrm{km/s}\)` }, { k: T('radius of the coil', '巻きの半径'), v: tx`\(${fmt(O.rg * 100, 2)}\ \mathrm{cm}\)` },
        { k: T('drift speed in a plain ring', '単なる輪でのずれの速さ'), v: tx`\(${fmt(O0.vd / 1000, 1)}\ \mathrm{km/s}\)` }, { k: T('trips round the ring', '輪を回った回数'), v: fmt(Math.abs(O.turns), 1) }, { k: T('mirrored if its angle exceeds', '折り返す角度の境目'), v: v.I > 0 ? tx`\(${fmt(lossAngle(g, v.r0, v.I * 1e6), 0)}^\circ\)` : T('no mirror', '折り返しなし') },
      ], v.I === 0 ? T('The field is stronger on the inside of the ring, so the coil is tighter there and never quite closes. The deuteron slides upward; an electron would slide downward.', '磁場は輪の内側ほど強いので、巻きは内側で小さくなり、きちんと閉じません。重水素の原子核は上へずれ、電子なら下へずれます。') : O.lost ? T('The twist is too weak for this particle. It strays so far from its surface that it meets the edge.', 'この粒子には、ねじれが弱すぎます。面から大きく外れて、縁に達してしまいました。') : tr ? T('It has too little speed along the field to reach the strong field on the inside. It bounces, and the drift opens its path into a banana shape.', '磁力線に沿う速さが足りず、内側の強い磁場まで届きません。途中で跳ね返り、ずれによって道筋がバナナの形に開きます。') : T('The twisted field carries it over the top and then under the bottom. The same upward slide takes it outward above and inward below, and the two cancel.', 'ねじれた磁場に運ばれて、上を通り、次に下を通ります。同じ上向きのずれが、上では外へ、下では内へはたらき、打ち消し合います。'));
      L.view3d(ctx, v, {
        host: st.v3, aspect: ph ? 0.95 : 0.6, maxH: 600, camera: [3.4, -12.2, 5.6], target: [0, -0.5, -0.35], fov: ph ? 45 : 31, envIntensity: 0.95, keyIntensity: 1.4,
        label: T('3D path of a deuteron in a ring-shaped magnetic field. Drag to rotate.', '輪の形の磁場の中を進む重水素原子核の 3D 模型。ドラッグで回転します。'),
        init(S) {
          S.backdrop(); buildMachine(S, g, -205 * DEG, 25 * DEG); plasmaSkin(S, g, 1, S.dark ? 0.1 : 0.11); st.gy = S.lines([], { c: 'c1', w: 1.8, opacity: 0.9 }); st.gy.renderOrder = 6; st.gcl = cord(S, S.mat('#ffb81f', { glow: 0.6, rough: 0.35 }), 7); S.add(st.gcl); st.ball = S.sphere([0, 0, 0], 0.085, { c: 'c2', glow: 0.6 }); st.start = S.sphere([0, 0, 0], 0.06, { c: 'c2' });
          st.up = S.arrow([0, 0, 0], [0, 0, 1], { c: 'c2', r: 0.03 }); st.lu = S.label(T('drift', 'ずれの向き'), [0, 0, 0], { small: true });
          const rot = -90 * DEG, cs = Math.cos(rot), sn = Math.sin(rot); st.turn = (p) => [p[0] * cs - p[1] * sn, p[0] * sn + p[1] * cs, p[2]];
          st.show = (k) => { const O2 = st.O, n = O2.gc.length, m = Math.max(2, Math.round(k * (n - 1)) + 1), sk = Math.max(1, Math.ceil(m / 2600)), G = []; for (let i = 0; i < m; i += sk) G.push(st.turn(O2.gc[i])); if ((m - 1) % sk) G.push(st.turn(O2.gc[m - 1])); st.gcl.draw(G, 0.009);
            // the coiled path: the last stretch while it runs, the whole of it once it is done
            const e = Math.min(O2.full.length - 1, (m - 1) * 3), a = k < 1 ? Math.max(0, e - 6000) : 0, seg = []; for (let i = a; i < e; i++) seg.push([st.turn(O2.full[i]), st.turn(O2.full[i + 1])]); st.gy.update(seg); st.ball.at(st.turn(O2.full[e])); };
        },
        update(S) { st.show(st.f ?? 1); const p = st.turn(st.O.gc[0]); st.start.at(p); st.up.set([p[0] * 1.32, p[1] * 1.32, -0.4], [0, 0, clamp(st.O.vd / 14000, 0.3, 1.8)]); st.lu.set([p[0] * 1.36, p[1] * 1.36, -0.2]); S.invalidate(); },
        fallback() { if (!st.__flat) { st.__flat = true; setTimeout(() => ctx.redraw()); } st.v3.replaceChildren(); const m = L.fig(st.v3, { x: [-4.6, 4.6], y: [-4.6, 4.6], equal: true, axes: false, grid: false, maxH: 430 }); m.circle(0, 0, 4.1, { c: 'c4', w: 2 }); m.circle(0, 0, 2.1, { c: 'c4', w: 2 }); m.line(O.gc.map((p) => [p[0], p[1]]), { c: 'hl', w: 1.8 }); m.dot(O.gc[0][0], O.gc[0][1], { c: 'c2', r: 5 }); },
      });
    },
  };
})();
