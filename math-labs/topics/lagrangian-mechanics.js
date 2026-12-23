'use strict';
(() => {
  const L = window.Lab, T = (L && L.T) || ((a) => a), D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180, G = 9.81;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  // numbers for TeX and labels: fixed decimals, never an exponent
  const fmt = (x, d = 3) => { if (!Number.isFinite(x)) return '–'; const a = Number(x.toFixed(d)); return (a < 0 ? '-' : '') + String(Math.abs(a)); };

  /* ---------------- models (no DOM) ----------------
   * 1. A bead of mass m slides without friction on a hoop of radius R that a motor spins at the constant rate Omega about
   *    its vertical diameter. One generalized coordinate, the angle theta from the bottom:
   *      L = (m/2) R^2 (theta'^2 + Omega^2 sin^2 theta) + m g R cos theta,
   *      theta'' = sin theta (Omega^2 cos theta - g/R).
   *    L has no explicit time dependence, so the Jacobi integral h = (m/2)R^2 theta'^2 + U_eff is conserved, with
   *    U_eff = -m g R cos theta - (m/2) R^2 Omega^2 sin^2 theta; the ordinary energy is not (the motor works on the bead).
   *    Equilibria: theta = 0 (stable while Omega^2 < g/R, omega^2 = g/R - Omega^2), theta = pi (never stable), and for
   *    Omega^2 > g/R the pair cos theta* = g/(R Omega^2) with omega^2 = Omega^2 sin^2 theta*: a pitchfork at Omega_c.
   *    The hoop's force on the bead, from m a = N + m g in the frame (e_r, e_theta, e_phi):
   *      N_r = -m (R (theta'^2 + Omega^2 sin^2 theta) + g cos theta),  N_phi = 2 m R Omega theta' cos theta,  N_theta = 0.
   * 2. n pendulums of length l, masses m_i, joined by springs k at distance a l from the pivots. For small angles
   *    T = (1/2) theta'^T M theta', V = (1/2) theta^T K theta with M = diag(m_i l^2), K = diag(m_i g l) + k a^2 l^2 Lap,
   *    Lap the path Laplacian. Normal modes solve K v = omega^2 M v; with M-normalised v_j the motion from rest is
   *    theta(t) = sum_j (v_j^T M theta0) v_j cos(omega_j t). For identical pendulums omega_j^2 = g/l + (k a^2/m) lambda_j,
   *    lambda_j the Laplacian eigenvalues (0, 2 for two; 0, 1, 3 for three).
   * 3. A particle (m = 1) in the power-law potential V(r) = r^n / n (log r for n = 0), angular momentum l:
   *    U(r) = l^2/(2 r^2) + V(r); the circular orbit is at r_c = l^(2/(n+2)). Between the turning points the angle swept
   *    from pericentre to apocentre is dphi = int l/r^2 dr / sqrt(2(E - U)); near-circular orbits have dphi -> pi/sqrt(n+2),
   *    and dphi is the same for every bound orbit only for n = -1 (pi) and n = 2 (pi/2): Bertrand's theorem. */
  const BEAD = 0.02;                                   // the bead's mass (kg)
  const hoopAcc = (th, R, Om) => Math.sin(th) * (Om * Om * Math.cos(th) - G / R);
  const hoopU = (th, R, Om) => -G * R * Math.cos(th) - 0.5 * R * R * Om * Om * Math.sin(th) ** 2;          // per unit mass
  const hoopJacobi = (th, w, R, Om) => 0.5 * R * R * w * w + hoopU(th, R, Om);
  const hoopEnergy = (th, w, R, Om) => 0.5 * R * R * (w * w + Om * Om * Math.sin(th) ** 2) - G * R * Math.cos(th);
  const hoopCrit = (R) => Math.sqrt(G / R);
  const hoopLagrangian = (th, w, R, Om) => 0.5 * R * R * (w * w + Om * Om * Math.sin(th) ** 2) + G * R * Math.cos(th);
  function hoopEquilibria(R, Om) {
    const g = G / R, o2 = Om * Om, out = [{ th: 0, w2: g - o2 }, { th: PI, w2: -g - o2 }];
    if (o2 > g) { const t = Math.acos(g / o2), w2 = o2 - (g * g) / o2; out.push({ th: t, w2 }, { th: -t, w2 }); }
    return out.map((e) => ({ ...e, stable: e.w2 > 1e-12 }));
  }
  function hoopRun(R, Om, th0, w0, Tend = 20, dt = 0.0025) {
    const n = Math.round(Tend / dt), th = new Float64Array(n + 1), w = new Float64Array(n + 1), f = (x) => hoopAcc(x, R, Om);
    let a = th0, b = w0; th[0] = a; w[0] = b;
    for (let i = 1; i <= n; i++) {
      const k1a = b, k1b = f(a), k2a = b + 0.5 * dt * k1b, k2b = f(a + 0.5 * dt * k1a), k3a = b + 0.5 * dt * k2b, k3b = f(a + 0.5 * dt * k2a), k4a = b + dt * k3b, k4b = f(a + dt * k3a);
      a += (dt * (k1a + 2 * k2a + 2 * k3a + k4a)) / 6; b += (dt * (k1b + 2 * k2b + 2 * k3b + k4b)) / 6; th[i] = a; w[i] = b;
    }
    const at = (t) => { const u = clamp(t / dt, 0, n), i = Math.min(n - 1, Math.floor(u)), q = u - i; return [th[i] + (th[i + 1] - th[i]) * q, w[i] + (w[i + 1] - w[i]) * q]; };
    return { dt, n, th, w, T: n * dt, at };
  }
  function hoopForces(th, w, R, Om, m = BEAD) {
    const s = Math.sin(th), c = Math.cos(th), acc = hoopAcc(th, R, Om);
    return { Nr: -m * (R * (w * w + Om * Om * s * s) + G * c), Nphi: 2 * m * R * Om * w * c, Nth: m * (R * (acc - Om * Om * s * c) + G * s), acc };
  }
  const hoopPos = (th, phi, R) => [R * Math.sin(th) * Math.cos(phi), R * Math.sin(th) * Math.sin(phi), -R * Math.cos(th)];
  const wrapPi = (x) => ((((x + PI) % TAU) + TAU) % TAU) - PI;

  /* ---- 2. small oscillations ---- */
  function jacobiEig(A0) {
    const n = A0.length, a = A0.map((r) => r.slice()), V = a.map((_, i) => a.map((__, j) => (i === j ? 1 : 0)));
    for (let sweep = 0; sweep < 80; sweep++) {
      let off = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += a[i][j] ** 2;
      if (off < 1e-28) break;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
        if (Math.abs(a[p][q]) < 1e-300) continue;
        const th = 0.5 * Math.atan2(2 * a[p][q], a[q][q] - a[p][p]), c = Math.cos(th), s = Math.sin(th);
        for (let k = 0; k < n; k++) { const x = a[k][p], y = a[k][q]; a[k][p] = c * x - s * y; a[k][q] = s * x + c * y; }
        for (let k = 0; k < n; k++) { const x = a[p][k], y = a[q][k]; a[p][k] = c * x - s * y; a[q][k] = s * x + c * y; }
        for (let k = 0; k < n; k++) { const x = V[k][p], y = V[k][q]; V[k][p] = c * x - s * y; V[k][q] = s * x + c * y; }
      }
    }
    const idx = a.map((_, i) => i).sort((i, j) => a[i][i] - a[j][j]);
    return { vals: idx.map((i) => a[i][i]), vecs: idx.map((i) => V.map((row) => row[i])) };
  }
  // n pendulums (length len, masses m, the second one mu m), springs k at distance a*len from the pivots
  function modes(n, k, a, mu, len = 1, m = 1) {
    const ms = Array.from({ length: n }, (_, i) => m * (i === 1 ? mu : 1)), Md = ms.map((x) => x * len * len), ka = k * a * a * len * len;
    const K = ms.map((mi, i) => ms.map((_, j) => (i === j ? mi * G * len + ka * ((i > 0 ? 1 : 0) + (i < n - 1 ? 1 : 0)) : Math.abs(i - j) === 1 ? -ka : 0)));
    const s = Md.map(Math.sqrt), A = K.map((r, i) => r.map((x, j) => x / (s[i] * s[j]))), E = jacobiEig(A);
    const V = E.vecs.map((u) => {
      const v = u.map((x, i) => x / s[i]), sum = v.reduce((p, x) => p + x, 0);
      const sg = Math.abs(sum) > 1e-9 ? Math.sign(sum) : Math.sign(v.find((x) => Math.abs(x) > 1e-9) || 1);
      return v.map((x) => x * sg);
    });
    return { n, ms, Md, K, ka, len, w2: E.vals, w: E.vals.map((x) => Math.sqrt(Math.max(0, x))), V };
  }
  const modeCoeffs = (sys, th0) => sys.V.map((v) => v.reduce((p, x, i) => p + x * sys.Md[i] * th0[i], 0));
  function modeState(sys, th0, t, cs = modeCoeffs(sys, th0)) {
    const n = sys.n, th = new Array(n).fill(0), thd = new Array(n).fill(0);
    for (let j = 0; j < n; j++) { const w = sys.w[j], co = Math.cos(w * t), si = Math.sin(w * t); for (let i = 0; i < n; i++) { th[i] += cs[j] * sys.V[j][i] * co; thd[i] -= cs[j] * sys.V[j][i] * w * si; } }
    return { th, thd };
  }
  function pendEnergies(sys, th, thd) {
    const E = sys.Md.map((M, i) => 0.5 * M * thd[i] ** 2 + 0.5 * sys.ms[i] * G * sys.len * th[i] ** 2);
    for (let i = 0; i + 1 < sys.n; i++) { const e = 0.5 * sys.ka * (th[i] - th[i + 1]) ** 2; E[i] += e / 2; E[i + 1] += e / 2; }
    return E;
  }
  // direct RK4 integration of M theta'' = -K theta, for the checks
  function modesRk4(sys, th0, Tend, dt = 1e-3) {
    const n = sys.n, f = (x) => x.map((_, i) => -sys.K[i].reduce((p, kij, j) => p + kij * x[j], 0) / sys.Md[i]);
    let x = th0.slice(), u = new Array(n).fill(0);
    const steps = Math.round(Tend / dt);
    for (let s = 0; s < steps; s++) {
      const a1 = f(x), x2 = x.map((q, i) => q + 0.5 * dt * u[i]), u2 = u.map((q, i) => q + 0.5 * dt * a1[i]), a2 = f(x2);
      const x3 = x.map((q, i) => q + 0.5 * dt * u2[i]), u3 = u.map((q, i) => q + 0.5 * dt * a2[i]), a3 = f(x3);
      const x4 = x.map((q, i) => q + dt * u3[i]), u4 = u.map((q, i) => q + dt * a3[i]), a4 = f(x4);
      x = x.map((q, i) => q + (dt / 6) * (u[i] + 2 * u2[i] + 2 * u3[i] + u4[i]));
      u = u.map((q, i) => q + (dt / 6) * (a1[i] + 2 * a2[i] + 2 * a3[i] + a4[i]));
    }
    return { th: x, thd: u };
  }

  /* ---- 3. central forces ---- */
  const cfV = (r, n) => (Math.abs(n) < 1e-12 ? Math.log(r) : r ** n / n);
  const cfU = (r, n, l = 1) => (l * l) / (2 * r * r) + cfV(r, n);
  const cfRc = (n, l = 1) => l ** (2 / (n + 2));
  const cfEc = (n, l = 1) => cfU(cfRc(n, l), n, l);
  const nearCircular = (n) => PI / Math.sqrt(n + 2);
  const GL = (() => {                                  // 8-point Gauss-Legendre nodes and weights on [-1, 1]
    const N = 8, x = [], w = [];
    for (let i = 1; i <= N; i++) {
      let z = Math.cos((PI * (i - 0.25)) / (N + 0.5)), pp = 1;
      for (let it = 0; it < 100; it++) {
        let p1 = 1, p2 = 0; for (let j = 1; j <= N; j++) { const p3 = p2; p2 = p1; p1 = ((2 * j - 1) * z * p2 - (j - 1) * p3) / j; }
        pp = (N * (z * p1 - p2)) / (z * z - 1); const z1 = z; z = z1 - p1 / pp; if (Math.abs(z - z1) < 1e-16) break;
      }
      x.push(z); w.push(2 / ((1 - z * z) * pp * pp));
    }
    return { x, w };
  })();
  function cfTurning(n, E, l = 1) {
    const rc = cfRc(n, l), f = (r) => cfU(r, n, l) - E;
    if (E - cfU(rc, n, l) <= 1e-12 * Math.max(1, Math.abs(E))) return { rmin: rc, rmax: rc, rc, circ: true, bound: true };
    const bis = (lo, hi) => { let flo = f(lo); for (let i = 0; i < 300; i++) { const m = 0.5 * (lo + hi), fm = f(m); if (fm > 0 === flo > 0) { lo = m; flo = fm; } else hi = m; if (hi - lo <= 1e-16 * hi) break; } return 0.5 * (lo + hi); };
    let lo = rc; while (f(lo) < 0) lo *= 0.5;
    const rmin = bis(lo, rc);
    if (n < 0 && E >= 0) return { rmin, rmax: Infinity, rc, circ: false, bound: false };
    let hi = rc * 2; while (f(hi) < 0 && hi < 1e12) hi *= 2;
    return { rmin, rmax: bis(rc, hi), rc, circ: false, bound: true };
  }
  /* Half an orbit, from pericentre outwards: tables of r, the angle phi(r) and the time t(r). Bound orbits use
     r = A - B cos s (s in [0, pi]), unbound ones r = rmin + w^2 out to rOut; both remove the turning-point singularity. */
  function cfHalf(n, E, l = 1, K = 96, rOut = 0) {
    const tp = cfTurning(n, E, l);
    if (tp.circ) { const wr = Math.sqrt((n + 2) * tp.rc ** (n - 2)); return { ...tp, n, l, dphi: nearCircular(n), Th: PI / wr, r: [tp.rc], phi: [0], t: [0] }; }
    const r = [tp.rmin], phi = [0], t = [0];
    let P = 0, Tt = 0, map, s1;
    if (tp.bound) { const A = (tp.rmin + tp.rmax) / 2, B = (tp.rmax - tp.rmin) / 2; s1 = PI; map = (s) => [A - B * Math.cos(s), B * Math.sin(s)]; }
    else { const Ro = Math.max(rOut, tp.rmin * 3); s1 = Math.sqrt(Ro - tp.rmin); map = (w) => [tp.rmin + w * w, 2 * w]; }
    const h = s1 / K;
    for (let k = 0; k < K; k++) {
      for (let i = 0; i < GL.x.length; i++) {
        const s = k * h + (h * (GL.x[i] + 1)) / 2, [rr, dr] = map(s), q = Math.sqrt(Math.max(2 * (E - cfU(rr, n, l)), 1e-300)), j = dr / q;
        P += (h / 2) * GL.w[i] * ((l / (rr * rr)) * j); Tt += (h / 2) * GL.w[i] * j;
      }
      r.push(map((k + 1) * h)[0]); phi.push(P); t.push(Tt);
    }
    if (tp.bound) r[K] = tp.rmax;
    return { ...tp, n, l, dphi: P, Th: Tt, r, phi, t };
  }
  const cfApsidal = (n, E, l = 1) => cfHalf(n, E, l, 32).dphi;
  // the state at local time tau (0..Th) along the outward half: [r, phi]
  function cfAt(H, tau) {
    const t = H.t, K = t.length - 1;
    if (K < 1) return [H.r[0], 0];
    if (tau <= 0) return [H.r[0], 0]; if (tau >= t[K]) return [H.r[K], H.phi[K]];
    let lo = 0, hi = K; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (t[m] <= tau) lo = m; else hi = m; }
    const q = (tau - t[lo]) / (t[hi] - t[lo]);
    return [H.r[lo] + (H.r[hi] - H.r[lo]) * q, H.phi[lo] + (H.phi[hi] - H.phi[lo]) * q];
  }
  // a bound orbit at time tau from the first pericentre (on +x): [x, y, r]
  function cfOrbitAt(H, tau) {
    if (H.circ) { const w = H.l / (H.rc * H.rc); return [H.rc * Math.cos(tau * w), H.rc * Math.sin(tau * w), H.rc]; }
    const j = Math.floor(tau / H.Th), loc = tau - j * H.Th;
    let r, ang;
    if (j % 2 === 0) { const s = cfAt(H, loc); r = s[0]; ang = j * H.dphi + s[1]; }
    else { const s = cfAt(H, H.Th - loc); r = s[0]; ang = j * H.dphi + H.dphi - s[1]; }
    return [r * Math.cos(ang), r * Math.sin(ang), r];
  }
  // apsides held fixed, the exponent varied: the angular momentum and energy that give those turning points
  function cfFixedApsides(n, rmin, rmax) {
    const l2 = (2 * (cfV(rmax, n) - cfV(rmin, n))) / (1 / (rmin * rmin) - 1 / (rmax * rmax)), l = Math.sqrt(l2);
    return { l, E: cfU(rmin, n, l) };
  }
  // RK4 on x'' = -r^(n-2) x, for the checks
  function cfRk4(n, s0, dt, steps, stop) {
    const f = ([x, y, u, w]) => { const r = Math.hypot(x, y), k = r ** (n - 2); return [u, w, -k * x, -k * y]; };
    let s = s0.slice();
    for (let i = 0; i < steps; i++) {
      const k1 = f(s), k2 = f(s.map((q, j) => q + 0.5 * dt * k1[j])), k3 = f(s.map((q, j) => q + 0.5 * dt * k2[j])), k4 = f(s.map((q, j) => q + dt * k3[j]));
      const nx = s.map((q, j) => q + (dt / 6) * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]));
      if (stop && stop(s, nx)) return { s: nx, i, prev: s };
      s = nx;
    }
    return { s, i: steps };
  }

  const M = { G, BEAD, hoopAcc, hoopU, hoopJacobi, hoopEnergy, hoopCrit, hoopLagrangian, hoopEquilibria, hoopRun, hoopForces, hoopPos, wrapPi,
    jacobiEig, modes, modeCoeffs, modeState, pendEnergies, modesRk4,
    cfV, cfU, cfRc, cfEc, nearCircular, cfTurning, cfHalf, cfApsidal, cfAt, cfOrbitAt, cfFixedApsides, cfRk4 };
  (window.LabModels = window.LabModels || {})['lagrangian-mechanics'] = M;
  if (!L || !L.fig) return;                            // the checks load the models alone

  const narrow = (ctx) => (ctx.host.clientWidth || 900) < 560;
  const mN = (x) => fmt(1000 * x, 1);
  // a polyline clipped to a band of y values (curves that run off to infinity)
  function clipLine(f, pts, y0, y1, o) {
    let run = [];
    const flush = () => { if (run.length > 1) f.line(run, o); run = []; };
    for (const p of pts) { if (Number.isFinite(p[1]) && p[1] >= y0 && p[1] <= y1) run.push(p); else flush(); }
    flush();
  }

  /* ================= 1. a bead on a spinning hoop (3D) ================= */
  // the apparatus: a steel hoop on a vertical spindle, driven from below by a motor and held at the top by a bearing
  // on a gantry. Drawn hoop radius 1 (scene units), z up, hoop centre at the origin.
  function buildHoop(S, st) {
    const TH = S.THREE;
    const steel = S.mat('#c9ced4', { metal: 0.92, rough: 0.2 }), alu = S.mat('#b3b9c0', { metal: 0.8, rough: 0.34 });
    const paint = S.mat('#2f343b', { metal: 0.25, rough: 0.48 }), cap = S.mat('#8d939a', { metal: 0.85, rough: 0.3 }), base = S.mat('#54412f', { rough: 0.6, coat: 0.3 });
    const add = (geo, mat, pos, rot, par) => { const m = new TH.Mesh(geo, mat); m.position.set(...pos); if (rot) m.rotation.set(...rot); m.castShadow = true; m.receiveShadow = true; (par || S.scene).add(m); return m; };
    const Z = [PI / 2, 0, 0];                          // CylinderGeometry runs along y; this turns it to z
    add(new TH.BoxGeometry(3.25, 1.05, 0.09), base, [0, 0, -1.665]);
    for (const sx of [-1, 1]) {
      add(new TH.CylinderGeometry(0.09, 0.11, 0.05, 28), alu, [sx * 1.42, 0, -1.595], Z);
      add(new TH.CylinderGeometry(0.038, 0.038, 3.06, 20), alu, [sx * 1.42, 0, -0.06], Z);
    }
    add(new TH.BoxGeometry(3.0, 0.09, 0.07), alu, [0, 0, 1.5]);
    add(new TH.BoxGeometry(0.2, 0.17, 0.12), alu, [0, 0, 1.405]);
    add(new TH.CylinderGeometry(0.06, 0.06, 0.03, 24), cap, [0, 0, 1.335], Z);
    // the motor: a finned body with an end cap and a mounting flange
    add(new TH.CylinderGeometry(0.31, 0.31, 0.32, 40), paint, [0, 0, -1.46], Z);
    for (let i = 0; i < 6; i++) add(new TH.TorusGeometry(0.312, 0.011, 8, 48), paint, [0, 0, -1.585 + 0.05 * i]);
    add(new TH.CylinderGeometry(0.33, 0.33, 0.03, 40), cap, [0, 0, -1.29], Z);
    add(new TH.CylinderGeometry(0.07, 0.07, 0.05, 24), cap, [0, 0, -1.25], Z);
    // the rotating part: spindle, collars, hoop
    st.rot = new TH.Group(); S.add(st.rot);
    add(new TH.CylinderGeometry(0.02, 0.02, 0.26, 16), steel, [0, 0, -1.12], Z, st.rot);
    add(new TH.CylinderGeometry(0.02, 0.02, 0.33, 16), steel, [0, 0, 1.16], Z, st.rot);
    for (const sz of [-1, 1]) add(new TH.CylinderGeometry(0.042, 0.042, 0.075, 20), cap, [0, 0, sz * 1.0], Z, st.rot);
    add(new TH.TorusGeometry(1, 0.019, 18, 200), steel, [0, 0, 0], [PI / 2, 0, 0], st.rot);
    add(new TH.BoxGeometry(0.05, 0.02, 0.012), S.mat('#c2410c', { rough: 0.5 }), [0.06, 0, -1.2], null, st.rot);   // a paint mark on the spindle
    // forces, the bead's path in the room, the circle of relative equilibrium, the angle theta
    st.aN = S.arrow([0, 0, 0], [0, 0, 0.1], { c: 'c1', r: 0.017 });
    st.aP = S.arrow([0, 0, 0], [0, 0, 0.1], { c: 'c2', r: 0.017 });
    st.trace = S.polyline([[0, 0, 0], [0, 0, 0.01]], { c: 'c3', w: 2.6, opacity: 0.95 });
    st.ring = S.polyline([[0, 0, 0], [0, 0, 0.01]], { c: 'muted', w: 1.6, opacity: 0.8 });
    st.arc = S.polyline([[0, 0, 0], [0, 0, 0.01]], { c: 'muted', w: 1.6, opacity: 0.9 });
    st.axis = S.lines([[[0, 0, -1.0], [0, 0, 1.0]]], { c: 'muted', w: 1.2, opacity: 0.5 });
    st.lN = S.label(tx`\(N_r\)`, [0, 0, 0], { small: true, c: 'c1' });
    st.lP = S.label(tx`\(N_\varphi\)`, [0, 0, 0], { small: true, c: 'c2' });
    st.lT = S.label(tx`\(\theta\)`, [0, 0, 0], { small: true, c: 'muted', align: 'middle' });
    st.lO = S.label(tx`\(\Omega\)`, [0.12, 0, 1.24], { small: true, c: 'ink' });
    st.bead = S.handle([0, 0, -1], { r: 0.068, plane: [[0, 1, 0], [0, 0, 0]], onDrag: (q) => {
      const ph = st.phiNow || 0, xp = q.x * Math.cos(ph) + q.y * Math.sin(ph), th = clamp(Math.atan2(xp, -q.z), -175 * DEG, 175 * DEG);
      st.dragT = performance.now(); st.dragging = true;
      clearTimeout(st.relax); st.relax = setTimeout(() => { st.dragging = false; }, 300);
      st.ctx.set('th0', Math.round(th / DEG));
      return hoopPos(th, ph, 1);
    } });
  }
  function placeHoop(st, t) {
    const r = st.run, R = st.R, Om = st.Om, [th, w] = r.at(t % r.T), phi = st.phi0 + Om * t;
    st.phiNow = phi; st.rot.rotation.z = phi;
    const p = hoopPos(th, phi, 1), eph = [-Math.sin(phi), Math.cos(phi), 0], F = hoopForces(th, w, R, Om), k = st.fs;
    st.bead.at(p); st.bead.setPlane(eph, [0, 0, 0]);
    const vN = p.map((x) => x * F.Nr * k), vP = eph.map((x) => x * F.Nphi * k);
    st.aN.set(p, vN); st.aP.set(p, vP);
    const tip = (a, b, s) => a.map((x, i) => x + b[i] * s);
    st.lN.set(tip(p, vN, 1.08)); st.lP.set(tip(p, vP, 1.12)); st.lP.show(Math.abs(F.Nphi * k) > 0.06);
    const pts = [], TR = Math.min(3, 25 / Math.max(Om, 1)); for (let i = 0; i <= 400; i++) { const tau = Math.max(0, t - TR + (TR * i) / 400), [a] = r.at(tau % r.T); pts.push(hoopPos(a, st.phi0 + Om * tau, 1)); }
    st.trace.update(pts);
    const ta = wrapPi(th), arc = L.seq(31, (i) => hoopPos((ta * i) / 30, phi, 0.36));
    st.arc.update(arc); st.lT.set(hoopPos(ta / 2, phi, 0.5));
    st.th = th; st.w = w;
    st.dot2d?.(th, w);
  }

  D['lagr-bead-hoop'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      st.ctx = ctx;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const R = v.R, Om = v.omega, th0 = v.th0 * DEG, Oc = hoopCrit(R), key = [R, Om, v.th0].join();
      st.R = R; st.Om = Om;
      if (st.key !== key) {
        st.key = key; st.run = hoopRun(R, Om, th0, 0, 20, 0.0025); st.t = 0; st.phi0 = st.phiNow ?? 0.55;
        let Emin = Infinity, Emax = -Infinity, Fmax = BEAD * G, lo = Infinity, hi = -Infinity, best = 0, tb = 1.6;
        for (let i = 0; i <= st.run.n; i += 4) {
          const a = st.run.th[i], b = st.run.w[i], E = hoopEnergy(a, b, R, Om), F = hoopForces(a, b, R, Om);
          Emin = Math.min(Emin, E); Emax = Math.max(Emax, E); Fmax = Math.max(Fmax, Math.abs(F.Nr), Math.abs(F.Nphi)); lo = Math.min(lo, a); hi = Math.max(hi, a);
          const t = i * st.run.dt; if (t > 0.9 && t < 3.2 && Math.abs(b) > best) { best = Math.abs(b); tb = t; }
        }
        Object.assign(st, { Emin, Emax, lo, hi, fs: 0.8 / Fmax, tStatic: tb });
      }
      const h = hoopJacobi(th0, 0, R, Om), eqs = hoopEquilibria(R, Om), stab = eqs.filter((e) => e.stable);
      L.setText(st.cap1, T(tx`A bead slides without friction on a steel hoop that the motor spins at \(\Omega=${fmt(Om, 1)}\) rad/s about its vertical diameter. The bead moves by integrating \(\ddot\theta=\sin\theta\,(\Omega^2\cos\theta-g/R)\); the teal curve is its recent path through the room, the gray circle (when \(\Omega>\Omega_c\)) the latitude where it could ride round at rest relative to the hoop. Arrows are the hoop's force on the bead, all to one scale: \(N_r\) in the plane of the hoop, \(N_\varphi\) across it, the push that drags the bead round. Drag the bead to release it somewhere else. The scene is drawn at a fixed size; \(R\) enters through the equations and the readouts.`, tx`摩擦のない鋼の輪の上をビーズが滑ります。輪はモーターによって鉛直な直径のまわりに \(\Omega=${fmt(Om, 1)}\) rad/s で回されています。ビーズの運動は \(\ddot\theta=\sin\theta\,(\Omega^2\cos\theta-g/R)\) を積分して求めています。青緑の曲線は直前に部屋の中でたどった経路、灰色の円（\(\Omega>\Omega_c\) のとき）は輪に対して静止したまま回り続けられる緯度です。矢印は輪がビーズに及ぼす力で、すべて同じ縮尺です。\(N_r\) は輪の面内、\(N_\varphi\) は面に垂直な成分で、ビーズを引きずって回す力です。ビーズをドラッグすると、別の位置から放せます。図は一定の大きさで描いており、\(R\) は式と読み取り値を通して効きます。`));
      L.setText(st.cap2, T(tx`Effective potential per unit mass, \(U_{\rm eff}=-gR\cos\theta-\tfrac12R^2\Omega^2\sin^2\theta\). The orange line is the conserved Jacobi integral \(h\); the bead lives where \(U_{\rm eff}\le h\).`, tx`単位質量あたりの有効ポテンシャル \(U_{\rm eff}=-gR\cos\theta-\tfrac12R^2\Omega^2\sin^2\theta\) です。橙の線は保存されるヤコビ積分 \(h\) で、ビーズは \(U_{\rm eff}\le h\) の範囲を動きます。`));
      L.setText(st.cap3, T(tx`Equilibria against the spin rate: a pitchfork at \(\Omega_c=\sqrt{g/R}=${fmt(Oc, 2)}\) rad/s. Solid branches are stable, dashed unstable; the orange bar is the range the bead covers now. Drag the gold point to change \(\Omega\).`, tx`回転の速さに対する平衡点で、\(\Omega_c=\sqrt{g/R}=${fmt(Oc, 2)}\) rad/s で熊手型の分岐が起こります。実線は安定、破線は不安定な枝で、橙の棒はいまビーズが動く範囲です。金色の点をドラッグすると \(\Omega\) が変わります。`));
      // (a) effective potential
      st.g2.replaceChildren(); st.g3.replaceChildren(); st.leg.replaceChildren();
      const Us = L.sample(-180, 180, 361, (d) => [d, hoopU(d * DEG, R, Om)]), uy = Us.map((p) => p[1]);
      const uMin = Math.min(...uy), uMax = Math.max(...uy, h), pad = 0.12 * (uMax - uMin || 1);
      const xt = [[-180, '−180'], [-90, '−90'], [0, '0'], [90, '90'], [180, '180']];
      const f2 = L.fig(st.g2, { x: [-180, 180], y: [uMin - pad, uMax + pad], aspect: 0.6, maxH: 240, xlabel: T(tx`\(\theta\) (°)`, tx`\(\theta\)（°）`), ylabel: tx`\(U_{\rm eff}\) (J/kg)`, ticksX: xt });
      let run = [];
      const flush = () => { if (run.length > 1) f2.line(run, { c: 'c2', w: 2.2 }); run = []; };
      for (const p of Us) { if (p[1] <= h + 1e-12) run.push([p[0], h]); else flush(); }
      flush();
      f2.line(Us, { c: 'c1', w: 2.6 });
      for (const e of eqs) for (const th of (Math.abs(e.th - PI) < 1e-9 ? [PI, -PI] : [e.th])) f2.dot(th / DEG, hoopU(th, R, Om), { c: 'c3', r: 4.5, hollow: !e.stable, layer: 'main' });
      f2.text(180, h, tx`\(h\)`, { anchor: 'end', dx: -4, dy: 15, small: true, c: 'c2', layer: 'main' });
      // (b) bifurcation diagram
      const OM = 20, f3 = L.fig(st.g3, { x: [0, OM], y: [-180, 180], aspect: 0.6, maxH: 240, xlabel: T(tx`spin rate \(\Omega\) (rad/s)`, tx`回転の速さ \(\Omega\)（rad/s）`), ylabel: T(tx`equilibrium \(\theta\) (°)`, tx`平衡点の \(\theta\)（°）`), ticksY: xt });
      f3.vline(Oc, { c: 'muted', w: 1, dash: '3 3' });
      f3.text(Oc, -180, tx`\(\Omega_c\)`, { anchor: 'start', dx: 4, dy: -6, small: true, c: 'muted', layer: 'main' });
      f3.seg([0, 0], [Math.min(Oc, OM), 0], { c: 'c3', w: 2.6 });
      if (Oc < OM) {
        f3.seg([Oc, 0], [OM, 0], { c: 'c3', w: 2, dash: '5 4' });
        for (const sg of [1, -1]) f3.line(L.sample(Oc, OM, 160, (o) => [o, (sg * Math.acos(Math.min(1, G / (R * o * o)))) / DEG]), { c: 'c3', w: 2.6 });
      }
      const span = [clamp(st.lo / DEG, -180, 180), clamp(st.hi / DEG, -180, 180)];
      f3.seg([Om, span[0]], [Om, span[1]], { c: 'c2', w: 5, op: 0.55 });
      const yH = Om > Oc ? Math.acos(G / (R * Om * Om)) / DEG : 0;
      f3.handle(Om, yH, { c: 'hl', axis: 'x', bounds: [0, OM, -180, 180], label: tx`\(\Omega\)`, onDrag: (x) => ctx.set('omega', Math.round(clamp(x, 0, OM) * 10) / 10) });
      st.dot2d = (th, w) => {
        const a = wrapPi(th);
        f2.clear('over'); f2.dot(a / DEG, hoopU(a, R, Om), { c: 'hl', r: 6, layer: 'over' });
        f3.clear('over'); f3.dot(Om, a / DEG, { c: 'hl', r: 4.5, layer: 'over' });
      };
      L.legend(st.leg, [{ c: 'c1', label: T(tx`effective potential \(U_{\rm eff}\); in-plane force \(N_r\)`, tx`有効ポテンシャル \(U_{\rm eff}\)、面内の力 \(N_r\)`) }, { c: 'c2', label: T(tx`Jacobi integral \(h\); bead's range; cross force \(N_\varphi\)`, tx`ヤコビ積分 \(h\)、ビーズの範囲、面に垂直な力 \(N_\varphi\)`) }, { c: 'c3', label: T('equilibria (open: unstable); path in the room', '平衡点（白抜きは不安定）、部屋の中の経路') }, { kind: 'dot', c: 'hl', label: T(tx`the bead; \(\Omega\) handle`, tx`ビーズ、\(\Omega\) のハンドル`) }]);
      // readout at the shown instant (the finished static frame, or wherever the animation is)
      const [ts, ws] = st.run.at(st.tStatic), Fs = hoopForces(ts, ws, R, Om), s0 = stab[0];
      const items = [
        { k: T(tx`critical rate \(\Omega_c=\sqrt{g/R}\), ratio \(\Omega/\Omega_c\)`, tx`臨界の速さ \(\Omega_c=\sqrt{g/R}\)、比 \(\Omega/\Omega_c\)`), v: tx`\(${fmt(Oc, 3)}\ \mathrm{rad/s},\ ${fmt(Om / Oc, 3)}\)` },
        s0 ? { k: Om < Oc ? T(tx`stable equilibrium \(\theta=0\), \(\omega=\sqrt{g/R-\Omega^2}\)`, tx`安定な平衡点 \(\theta=0\)、\(\omega=\sqrt{g/R-\Omega^2}\)`) : T(tx`stable equilibria \(\theta^*=\pm\arccos(g/R\Omega^2)\), \(\omega=\Omega\sin\theta^*\)`, tx`安定な平衡点 \(\theta^*=\pm\arccos(g/R\Omega^2)\)、\(\omega=\Omega\sin\theta^*\)`), v: tx`\(${fmt(Math.abs(s0.th) / DEG, 1)}^\circ,\ ${fmt(Math.sqrt(s0.w2), 3)}\ \mathrm{rad/s}\ (T=${fmt(TAU / Math.sqrt(s0.w2), 3)}\ \mathrm s)\)`, tone: 'key' }
          : { k: T('stable equilibrium', '安定な平衡点'), v: T(tx`none at exactly \(\Omega=\Omega_c\): the bottom is only marginal`, tx`ちょうど \(\Omega=\Omega_c\) ではなく、底はぎりぎりの状態です`), tone: 'warn' },
        { k: T(tx`Jacobi integral \(h\) (constant), energy \(E\) (varies)`, tx`ヤコビ積分 \(h\)（一定）、エネルギー \(E\)（変化）`), v: tx`\(h=${fmt(1000 * BEAD * h, 2)}\ \mathrm{mJ};\ E\in[${fmt(1000 * BEAD * st.Emin, 2)},\ ${fmt(1000 * BEAD * st.Emax, 2)}]\ \mathrm{mJ}\)` },
        { k: T(tx`hoop's force at \(t=${fmt(st.tStatic, 2)}\) s: \(N_r,\ N_\varphi\) (weight \(mg=${mN(BEAD * G)}\) mN)`, tx`\(t=${fmt(st.tStatic, 2)}\) s での輪の力 \(N_r,\ N_\varphi\)（重さ \(mg=${mN(BEAD * G)}\) mN）`), v: tx`\(${mN(Fs.Nr)},\ ${mN(Fs.Nphi)}\ \mathrm{mN}\)` },
      ];
      ctx.readout(items, T(tx`Bead \(m=20\) g, \(R=${fmt(R, 2)}\) m. The hoop's push across its own plane does work, so the bead's energy \(E\) rises and falls; what stays fixed is the Jacobi integral \(h=E-mR^2\Omega^2\sin^2\theta\), because the Lagrangian does not depend on time.`, tx`ビーズは \(m=20\) g、\(R=${fmt(R, 2)}\) m です。輪の面に垂直な押しが仕事をするので、ビーズのエネルギー \(E\) は増減します。一定に保たれるのはヤコビ積分 \(h=E-mR^2\Omega^2\sin^2\theta\) で、ラグランジアンが時間によらないからです。`));
      // 3D
      const ph = narrow(ctx);
      L.view3d(ctx, v, {
        host: st.v3, aspect: ph ? 1.05 : 0.86, maxH: 560, camera: ph ? [3.9, -6.3, 1.9] : [3.5, -5.6, 1.7], target: [0, 0, -0.12], fov: 31,
        label: T('3D bead on a spinning hoop. Drag the gold bead to release it at another angle; drag elsewhere to rotate the view.', '回転する輪の上のビーズの 3D 図。金色のビーズをドラッグすると別の角度から放せます。他の場所をドラッグすると視点が回ります。'),
        init(S) {
          st.flat = false; st.S = S; st.fitted = false; buildHoop(S, st);
          S.animate((dt) => {
            if (S.reduced()) { placeHoop(st, st.tStatic); return false; }
            if (st.dragging) return true;
            st.t += Math.min(dt, 0.05); placeHoop(st, st.t); return true;
          });
        },
        update(S) {
          const o2 = Om * Om, g = G / R;
          if (o2 > g) { const ts2 = Math.acos(g / o2); st.ring.update(L.seq(181, (i) => hoopPos(ts2, (TAU * i) / 180, 1))); } else st.ring.update([[0, 0, -1], [0, 0, -1]]);
          placeHoop(st, S.reduced() ? st.tStatic : st.t);
          if (!st.fitted) { st.fitted = true; S.fitStage?.(); }
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f = L.fig(st.v3, { x: [-1.45, 1.45], y: [-1.45, 1.45], equal: true, axes: false, grid: false, maxH: 380 });
          f.seg([0, -1.4], [0, 1.4], { c: 'muted', w: 1.4, dash: '5 4' });
          f.circle(0, 0, 1, { c: 'ink', w: 3 });
          for (const e of eqs) f.dot(Math.sin(e.th), -Math.cos(e.th), { c: 'c3', r: 4.5, hollow: !e.stable });
          const [a, b] = st.run.at(st.tStatic), F = hoopForces(a, b, R, Om), p = [Math.sin(a), -Math.cos(a)];
          f.arrow(p, [p[0] + p[0] * F.Nr * st.fs, p[1] + p[1] * F.Nr * st.fs], { c: 'c1', w: 2.6 });
          f.handle(p[0], p[1], { c: 'hl', label: tx`\(\theta\)`, onDrag: (x, y) => ctx.set('th0', Math.round(clamp(Math.atan2(x, -y) / DEG, -175, 175))) });
          L.setText(st.cap1, T(tx`The hoop seen face on, in its own rotating plane; the dashed line is the vertical axis it turns about. Teal dots are the equilibria, hollow where unstable. The gold point is the bead at one instant of its motion, and the blue arrow is \(N_r\), the hoop's force on it in this plane. Drag the bead to release it somewhere else.`, tx`輪を正面から、輪とともに回る面の中で見た図です。破線は回転の鉛直軸です。青緑の点は平衡点で、不安定なものは白抜きです。金色の点は運動のある瞬間のビーズ、青い矢印はこの面内で輪がビーズに及ぼす力 \(N_r\) です。ビーズをドラッグすると別の位置から放せます。`));
        },
      });
      if (!st.__v3 && st.run) st.dot2d(...st.run.at(st.tStatic));
    },
  };

  /* ================= 2. coupled pendulums and their normal modes (2D, animated) ================= */
  const PCOL = ['c1', 'c2', 'c3'];
  // a coil spring between two points, drawn as a zigzag with straight ends
  function spring(f, a, b, o) {
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, nx = -uy, ny = ux, coils = 9, amp = 0.032, pts = [a];
    const e = 0.12;
    pts.push([a[0] + ux * len * e, a[1] + uy * len * e]);
    for (let i = 0; i <= 2 * coils; i++) { const s = e + ((1 - 2 * e) * (i + 0.5)) / (2 * coils + 1), sg = i % 2 ? -1 : 1; pts.push([a[0] + ux * len * s + nx * amp * sg, a[1] + uy * len * s + ny * amp * sg]); }
    pts.push([a[0] + ux * len * (1 - e), a[1] + uy * len * (1 - e)], b);
    f.line(pts, o);
  }
  D['lagr-normal-modes'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const n = Math.round(v.n), k = v.k, a = v.a, mu = v.mu, start = Math.round(v.start), A0 = 0.1, d = 0.55;
      const sys = modes(n, k, a, mu), mode = start > 0 ? Math.min(start, n) - 1 : -1, bad = start > n;
      let th0;
      if (start === 0 || bad) th0 = L.seq(n, (i) => (i === 0 ? A0 : 0));
      else { const vj = sys.V[mode], mx = Math.max(...vj.map(Math.abs)); th0 = vj.map((x) => (A0 * x) / mx); }
      const cs = modeCoeffs(sys, th0), spread = sys.w[n - 1] - sys.w[0], Tb = spread > 1e-9 ? TAU / spread : Infinity;
      const Tw = clamp(Number.isFinite(Tb) ? 2.4 * Tb : 30, 16, 90);
      const at = (t) => modeState(sys, th0, t, cs), E0 = pendEnergies(sys, ...Object.values(at(0))).reduce((p, x) => p + x, 0);
      const row = L.h('div', 'lab-row', ctx.host), cl = L.h('div', 'lab-col', row), cr = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', cl), T(tx`${n} pendulums, \(\ell=1\) m, joined by springs \(k=${fmt(k, 1)}\) N/m clamped at \(a\ell\) below the pivots, drawn to scale. Drag the gold clamp up or down the dashed rest line: the coupling stiffness is \(ka^2\ell^2\).`, tx`${n} 本の振り子（\(\ell=1\) m）を、支点から \(a\ell\) 下に留めたばね（\(k=${fmt(k, 1)}\) N/m）でつないでいます。実寸で描いています。金色の留め具を破線の静止位置に沿って上下にドラッグしてください。結合の硬さは \(ka^2\ell^2\) です。`));
      const xR = [-0.42, (n - 1) * d + 0.42], fa = L.fig(cl, { x: xR, y: [-1.24, 0.14], equal: true, axes: false, grid: false, maxH: 330 });
      fa.rect(xR[0] + 0.04, 0, xR[1] - xR[0] - 0.08, 0.05, { c: 'muted', fill: 'muted', fo: 0.55, w: 1 });
      for (let x = xR[0] + 0.08; x < xR[1] - 0.06; x += 0.07) fa.seg([x, 0.05], [x + 0.05, 0.11], { c: 'muted', w: 1 });
      for (let i = 0; i < n; i++) fa.seg([i * d, 0], [i * d, -1], { c: 'muted', w: 1, dash: '3 4' });
      fa.handle(0, -a, { c: 'hl', axis: 'y', bounds: [0, 0, -1, -0.1], label: tx`\(a\)`, onDrag: (x, y) => ctx.set('a', Math.round(clamp(-y, 0.1, 1) * 100) / 100) });
      // mode shapes
      L.setText(L.h('p', 'lab-cap', cl), T(tx`The normal modes: solutions of \(K\mathbf v=\omega^2M\mathbf v\), each a pattern in which every pendulum swings at one frequency. Arrows show the relative amplitudes.`, tx`基準振動は \(K\mathbf v=\omega^2M\mathbf v\) の解で、どの振り子も一つの振動数で振れるパターンです。矢印は振幅の比を示します。`));
      const fm = L.fig(cl, { x: [-1.6, n - 0.35], y: [-n + 0.45, 0.55], aspect: Math.min(0.5, 0.2 + 0.11 * n), maxH: 150, axes: false, grid: false });
      for (let j = 0; j < n; j++) {
        const vj = sys.V[j], mx = Math.max(...vj.map(Math.abs)), on = j === mode, col = on ? 'c4' : 'muted';
        fm.text(-1.55, -j, tx`\(\omega_${j + 1}=${fmt(sys.w[j], 3)}\)`, { anchor: 'start', small: true, c: col, dy: 4, layer: 'main' });
        for (let i = 0; i < n; i++) {
          const L0 = (0.42 * vj[i]) / mx;
          fm.dot(i, -j, { c: col, r: 3, layer: 'main' });
          if (Math.abs(L0) > 0.02) fm.arrow([i, -j], [i + L0, -j], { c: col, w: on ? 2.6 : 1.8 });
        }
      }
      // angle traces and energy shares
      L.setText(L.h('p', 'lab-cap', cr), T(tx`Angles \(\theta_i(t)\), each about its own baseline, from the exact solution \(\boldsymbol\theta(t)=\sum_j c_j\mathbf v_j\cos\omega_jt\).`, tx`角度 \(\theta_i(t)\) を、それぞれの基準線のまわりに描いています。厳密解 \(\boldsymbol\theta(t)=\sum_j c_j\mathbf v_j\cos\omega_jt\) によります。`));
      const gap = 2.7 * A0, NS = Math.min(3600, Math.round(Tw * 40));
      const ft = L.fig(cr, { x: [0, Tw], y: [-(n - 1) * gap - 1.25 * A0, 2.3 * A0], aspect: 0.3 + 0.11 * n, maxH: 250, xlabel: T(tx`\(t\) (s)`, tx`\(t\)（s）`), ylabel: T('pendulum', '振り子'), ticksY: L.seq(n, (i) => [-i * gap, String(i + 1)]) });
      const samp = L.seq(NS + 1, (q) => (Tw * q) / NS), states = samp.map(at);
      for (let i = 0; i < n; i++) ft.line(samp.map((t, q) => [t, -i * gap + states[q].th[i]]), { c: PCOL[i], w: 1.4 });
      L.setText(L.h('p', 'lab-cap', cr), T(tx`Share of the energy held by each pendulum (its kinetic and gravitational energy, plus half of each spring it touches). The total is constant.`, tx`各振り子がもつエネルギーの割合（運動エネルギーと重力のエネルギーに、つながるばねのエネルギーの半分を加えたもの）です。合計は一定です。`));
      const fe = L.fig(cr, { x: [0, Tw], y: [0, 1.25], aspect: 0.38, maxH: 190, xlabel: T(tx`\(t\) (s)`, tx`\(t\)（s）`), ylabel: T('energy share', 'エネルギーの割合'), ticksY: [[0, '0'], [0.5, '0.5'], [1, '1']] });
      const shares = states.map((s) => pendEnergies(sys, s.th, s.thd).map((x) => x / E0));
      for (let i = 0; i < n; i++) fe.line(samp.map((t, q) => [t, shares[q][i]]), { c: PCOL[i], w: 1.8 });
      const drawAt = (t) => {
        const s = at(t), tt = ((t % Tw) + Tw) % Tw;
        fa.clear('over');
        const att = (i) => [i * d + a * Math.sin(s.th[i]), -a * Math.cos(s.th[i])];
        for (let i = 0; i + 1 < n; i++) spring(fa, att(i), att(i + 1), { c: 'c4', w: 1.6, layer: 'over' });
        for (let i = 0; i < n; i++) {
          const bx = i * d + Math.sin(s.th[i]), by = -Math.cos(s.th[i]), rb = 0.055 * Math.cbrt(sys.ms[i]);
          fa.seg([i * d, 0], [bx, by], { c: 'ink', w: 1.8, layer: 'over' });
          fa.circle(bx, by, rb, { c: PCOL[i], fill: true, fo: 0.92, w: 1.2, layer: 'over' });
          fa.dot(i * d, 0, { c: 'ink', r: 2.5, layer: 'over' });
        }
        ft.clear('over'); fe.clear('over');
        ft.vline(tt, { c: 'hl', w: 1.6, layer: 'over' }); fe.vline(tt, { c: 'hl', w: 1.6, layer: 'over' });
        return tt;
      };
      const tStatic = start === 0 && n === 2 && Number.isFinite(Tb) && Tb / 2 < Tw ? Tb / 2 : 0.37 * Tw;
      ctx.state.anim = L.animator(ctx.host, (dt, t, lb) => { const tt = drawAt(t); if (lb) lb.textContent = `t = ${fmt(tt, 1)} s`; return true; }, { initialT: tStatic, playLabel: T('Play the swing', '振動を再生') });
      drawAt(tStatic);
      L.legend(ctx.host, [...L.seq(n, (i) => ({ c: PCOL[i], label: T(`pendulum ${i + 1}${sys.ms[i] !== 1 ? ` (${fmt(sys.ms[i], 2)} kg)` : ' (1 kg)'}`, `振り子 ${i + 1}${sys.ms[i] !== 1 ? `（${fmt(sys.ms[i], 2)} kg）` : '（1 kg）'}`) })), { c: 'c4', label: T('springs; the mode being driven', 'ばね、励起している基準振動') }, { kind: 'dot', c: 'hl', label: T('clamp height; time cursor', '留め具の高さ、時刻の位置') }]);
      const items = [
        { k: T(tx`mode frequencies \(\omega_j\) from \(\det(K-\omega^2M)=0\)`, tx`基準振動数 \(\omega_j\)（\(\det(K-\omega^2M)=0\) から）`), v: tx`\(${sys.w.map((x) => fmt(x, 4)).join(',\ ')}\ \mathrm{rad/s}\)`, tone: 'key' },
        { k: T(tx`coupling stiffness \(ka^2\ell^2\)`, tx`結合の硬さ \(ka^2\ell^2\)`), v: tx`\(${fmt(k * a * a, 3)}\ \mathrm{N\,m/rad^2}\)` },
        { k: T(tx`mode amplitudes \(c_j=\mathbf v_j^{\mathsf T}M\boldsymbol\theta_0\)`, tx`各基準振動の振幅 \(c_j=\mathbf v_j^{\mathsf T}M\boldsymbol\theta_0\)`), v: tx`\(${cs.map((x) => fmt(x, 4)).join(',\ ')}\)` },
      ];
      if (n === 2 && Number.isFinite(Tb)) items.push({ k: T(tx`beat period \(2\pi/(\omega_2-\omega_1)\), and half of it, the hand-over time (complete only for equal masses)`, tx`うなりの周期 \(2\pi/(\omega_2-\omega_1)\) とその半分の受け渡し時間（完全に移るのは質量が等しいときだけ）`), v: tx`\(${fmt(Tb, 2)}\ \mathrm s,\ ${fmt(Tb / 2, 2)}\ \mathrm s\)`, tone: 'good' });
      if (n === 3 && Number.isFinite(Tb)) items.push({ k: T(tx`slowest pattern repeat \(2\pi/(\omega_3-\omega_1)\)`, tx`最も遅いパターンの目安 \(2\pi/(\omega_3-\omega_1)\)`), v: tx`\(${fmt(Tb, 2)}\ \mathrm s\)` });
      items.push({ k: T(tx`total energy (amplitude \(0.1\) rad)`, tx`全エネルギー（振幅 \(0.1\) rad）`), v: tx`\(${fmt(1000 * E0, 2)}\ \mathrm{mJ}\)` });
      ctx.readout(items, bad ? T('There are only two pendulums, so mode 3 does not exist; pendulum 1 starts alone instead.', '振り子は 2 本なので基準振動 3 はありません。代わりに振り子 1 だけを動かして始めます。')
        : start === 0 ? T(tx`Pendulum 1 starts alone at \(0.1\) rad. That is a mixture of all the modes, and their drifting phases pass the energy back and forth.`, tx`振り子 1 だけを \(0.1\) rad から放します。これはすべての基準振動の混ざり合いで、位相のずれが進むにつれてエネルギーが行き来します。`)
        : T(tx`Mode ${mode + 1} started alone: every pendulum swings at \(\omega_${mode + 1}\) and the energy shares stay fixed for ever.`, tx`基準振動 ${mode + 1} だけを励起しています。どの振り子も \(\omega_${mode + 1}\) で振れ、エネルギーの割合はいつまでも変わりません。`));
    },
  };

  /* ================= 3. the central-force problem (2D, animated) ================= */
  D['lagr-central-force'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const n = Math.round(v.n * 100) / 100, de = v.de, Ec = cfEc(n), E = Ec + de;
      const tp0 = cfTurning(n, E), rOut = tp0.bound ? 0 : Math.max(4, 3 * tp0.rmin), H = cfHalf(n, E, 1, 96, rOut);
      const kepler = Math.abs(n + 1) < 1e-9, harmonic = Math.abs(n - 2) < 1e-9;
      const row = L.h('div', 'lab-row', ctx.host), cl = L.h('div', 'lab-col', row), cr = L.h('div', 'lab-col', row);
      // (a) the effective potential with a draggable energy level
      L.setText(L.h('p', 'lab-cap', cl), T(tx`Effective potential \(U(r)=\ell^2/2r^2+V(r)\) with \(V=r^n/n\), in units with \(m=\ell=1\), so the circular orbit is at \(r_c=1\). The orange level is the energy: motion is allowed only where it lies above the curve. Drag the gold point to change \(E\).`, tx`有効ポテンシャル \(U(r)=\ell^2/2r^2+V(r)\)（\(V=r^n/n\)）を、\(m=\ell=1\) の単位で描いています。円軌道は \(r_c=1\) にあります。橙の水平線がエネルギーで、運動できるのはそれが曲線より上にあるところだけです。金色の点をドラッグすると \(E\) が変わります。`));
      const xr = H.bound ? Math.max(2.2, H.rmax * 1.3) : rOut, yt = Math.max(E + 0.45 * de + 0.2, Ec + 0.7), yb = Ec - 0.14 * (yt - Ec);
      const fu = L.fig(cl, { x: [0, xr], y: [yb, yt], aspect: 0.66, maxH: 280, xlabel: tx`\(r\)`, ylabel: T('energy', 'エネルギー') });
      const rs = L.seq(501, (i) => 0.004 * xr + ((xr - 0.004 * xr) * i) / 500);
      clipLine(fu, rs.map((r) => [r, 1 / (2 * r * r)]), yb, yt, { c: 'muted', w: 1.3, dash: '2 3' });
      clipLine(fu, rs.map((r) => [r, cfV(r, n)]), yb, yt, { c: 'muted', w: 1.3, dash: '6 4' });
      clipLine(fu, rs.map((r) => [r, cfU(r, n)]), yb, yt, { c: 'c1', w: 2.6 });
      fu.seg([0, E], [xr, E], { c: 'c2', w: 1.2, dash: '4 4', op: 0.6 });
      const r2 = H.bound ? H.rmax : xr;
      fu.seg([H.rmin, E], [r2, E], { c: 'c2', w: 2.6 });
      fu.dot(H.rmin, E, { c: 'c2', r: 4, layer: 'main' });
      if (H.circ) fu.text(1, E, tx`\(r_c\)`, { anchor: 'middle', dy: 18, small: true, c: 'c2', layer: 'main' });
      else {
        fu.text(H.rmin, E, tx`\(r_{\min}\)`, { anchor: 'start', dx: 5, dy: -7, small: true, c: 'c2', layer: 'main' });
        if (H.bound) { fu.dot(H.rmax, E, { c: 'c2', r: 4, layer: 'main' }); fu.text(H.rmax, E, tx`\(r_{\max}\)`, { anchor: 'start', dx: 5, dy: -7, small: true, c: 'c2', layer: 'main' }); }
      }
      fu.handle(Math.max(0.06 * xr, 0.45 * H.rmin), E, { c: 'hl', axis: 'y', bounds: [0, xr, Ec, Ec + 2.5], label: tx`\(E\)`, onDrag: (x, y) => ctx.set('de', Math.round(clamp(y - Ec, 0, 2.5) * 100) / 100) });
      // (c) Bertrand: the apsidal angle against the exponent, apsides held fixed
      L.setText(L.h('p', 'lab-cap', cl), T(tx`The angle \(\Delta\varphi\) from pericentre to apocentre, divided by \(\pi\), against the exponent \(n\). Violet: computed exactly with the present turning points held fixed; dashed: the near-circular value \(\pi/\sqrt{n+2}\). Only at \(n=-1\) and \(n=2\) do the two meet for every orbit, so only there does every bound orbit close (Bertrand). Drag the gold point to change \(n\).`, tx`近点から遠点までに回る角 \(\Delta\varphi\) を \(\pi\) で割り、指数 \(n\) に対して描いています。紫は現在の折り返し点を固定したまま厳密に計算した値、破線は円に近い軌道の値 \(\pi/\sqrt{n+2}\) です。二つがどの軌道でも一致するのは \(n=-1\) と \(n=2\) だけで、すべての束縛軌道が閉じるのもそこだけです（ベルトランの定理）。金色の点をドラッグすると \(n\) が変わります。`));
      const fb = L.fig(cl, { x: [-1.8, 3], y: [0.3, 2.4], aspect: 0.5, maxH: 210, xlabel: T(tx`exponent \(n\)`, tx`指数 \(n\)`), ylabel: tx`\(\Delta\varphi/\pi\)`, ticksX: [[-1.5, '−1.5'], [-1, '−1'], [0, '0'], [1, '1'], [2, '2'], [3, '3']] });
      for (const [x, s] of [[-1, T('Kepler', 'ケプラー')], [2, T('harmonic', '調和')]]) { fb.vline(x, { c: 'muted', w: 1, dash: '3 3' }); fb.text(x, 2.4, s, { anchor: 'start', dx: 4, dy: 13, small: true, c: 'muted', layer: 'main' }); }
      fb.line(L.sample(-1.79, 3, 160, (q) => [q, 1 / Math.sqrt(q + 2)]), { c: 'muted', w: 1.6, dash: '6 4' });
      let yHandle = 1 / Math.sqrt(n + 2);
      if (H.bound && !H.circ) {
        const ex = L.sample(-1.79, 3, 72, (q) => { const s = cfFixedApsides(q, H.rmin, H.rmax); return [q, cfApsidal(q, s.E, s.l) / PI]; });
        clipLine(fb, ex, 0.3, 2.4, { c: 'c4', w: 2.4 });
        yHandle = H.dphi / PI;
      }
      fb.dot(-1, 1, { c: 'ink', r: 3, layer: 'main' }); fb.dot(2, 0.5, { c: 'ink', r: 3, layer: 'main' });
      fb.handle(n, clamp(yHandle, 0.3, 2.4), { c: 'hl', axis: 'x', bounds: [-1.8, 3, 0.3, 2.4], label: tx`\(n\)`, onDrag: (x) => ctx.set('n', Math.round(clamp(x, -1.8, 3) * 20) / 20) });
      // (b) the orbit in its plane
      L.setText(L.h('p', 'lab-cap', cr), T(tx`The orbit, built from the quadrature \(\varphi(r)=\int\ell\,dr/r^2\sqrt{2(E-U)}\) and reflected at each turning point. The first radial period is drawn bold; orange dots are the pericentres, which advance by \(2\Delta\varphi\) each time round.`, tx`軌道は求積 \(\varphi(r)=\int\ell\,dr/r^2\sqrt{2(E-U)}\) から作り、折り返し点ごとに折り返して描いています。最初の動径方向の 1 周期を太線で示しました。橙の点は近点で、1 周ごとに \(2\Delta\varphi\) ずつ進みます。`));
      const Rb = H.circ ? 1.3 : H.bound ? H.rmax * 1.12 : rOut, fo = L.fig(cr, { x: [-Rb, Rb], y: [-Rb, Rb], equal: true, axes: false, grid: false, maxH: 380 });
      fo.circle(0, 0, 1, { c: 'muted', w: 1, dash: '3 4' });
      let posAt, Ttot, speed;
      const K = H.r.length - 1;
      if (H.circ) {
        fo.line(L.sample(0, TAU, 240, (a) => [Math.cos(a), Math.sin(a)]), { c: 'c1', w: 2.6 });
        Ttot = TAU; speed = TAU / 4; posAt = (t) => cfOrbitAt(H, t);
      } else if (H.bound) {
        const nh = clamp(2 * Math.round((4 * PI) / H.dphi), 2, 60), pts = [];
        for (let j = 0; j < nh; j++) for (let q = 0; q <= K; q++) {
          const even = j % 2 === 0, kk = even ? q : K - q, r = H.r[kk], ang = j * H.dphi + (even ? H.phi[kk] : H.dphi - H.phi[kk]);
          pts.push([r * Math.cos(ang), r * Math.sin(ang)]);
        }
        fo.line(pts, { c: 'c1', w: 1.5, op: 0.5 });
        fo.line(pts.slice(0, 2 * (K + 1)), { c: 'c1', w: 2.8 });
        for (let j = 0; j < nh; j += 2) { const a = j * H.dphi; fo.dot(H.rmin * Math.cos(a), H.rmin * Math.sin(a), { c: 'c2', r: j === 0 ? 5 : 3.2, layer: 'main' }); }
        const pa = [H.rmax * Math.cos(H.dphi), H.rmax * Math.sin(H.dphi)];
        fo.seg([0, 0], [H.rmin, 0], { c: 'ink', w: 1, dash: '4 3' }); fo.seg([0, 0], pa, { c: 'ink', w: 1, dash: '4 3' });
        const rho = 0.42 * H.rmin;
        fo.line(L.sample(0, Math.min(H.dphi, TAU), 60, (a) => [rho * Math.cos(a), rho * Math.sin(a)]), { c: 'ink', w: 1.3 });
        const am = Math.min(H.dphi, TAU) / 2;
        fo.text((rho + 0.07 * Rb) * Math.cos(am), (rho + 0.07 * Rb) * Math.sin(am), tx`\(\Delta\varphi\)`, { anchor: 'middle', small: true, layer: 'main' });
        Ttot = nh * H.Th; speed = (2 * H.Th) / 3.2; posAt = (t) => cfOrbitAt(H, t);
      } else {
        const pts = [];
        for (let q = K; q >= 0; q--) pts.push([H.r[q] * Math.cos(-H.phi[q]), H.r[q] * Math.sin(-H.phi[q])]);
        for (let q = 1; q <= K; q++) pts.push([H.r[q] * Math.cos(H.phi[q]), H.r[q] * Math.sin(H.phi[q])]);
        fo.line(pts, { c: 'c1', w: 2.8 });
        fo.dot(H.rmin, 0, { c: 'c2', r: 5, layer: 'main' });
        Ttot = 2 * H.Th; speed = Ttot / 5;
        posAt = (t) => { const s = t - H.Th, [r, p] = cfAt(H, Math.abs(s)), a = s < 0 ? -p : p; return [r * Math.cos(a), r * Math.sin(a), r]; };
      }
      fo.dot(0, 0, { c: 'ink', r: 4, layer: 'main' });
      const drawAt = (tau) => {
        const tt = ((tau % Ttot) + Ttot) % Ttot, p = posAt(tt);
        fo.clear('over'); fu.clear('over');
        fo.seg([0, 0], [p[0], p[1]], { c: 'hl', w: 1.4, layer: 'over' }); fo.dot(p[0], p[1], { c: 'hl', r: 6, layer: 'over' });
        if (p[2] <= xr) { fu.seg([p[2], Math.max(yb, cfU(p[2], n))], [p[2], E], { c: 'hl', w: 1.4, dash: '3 3', layer: 'over' }); fu.dot(p[2], E, { c: 'hl', r: 5.5, layer: 'over' }); }
      };
      const tauStatic = H.circ ? 1.1 : H.bound ? 0.62 * 2 * H.Th : 0.72 * Ttot;
      ctx.state.anim = L.animator(ctx.host, (dt, t) => { drawAt(t * speed); return true; }, { initialT: tauStatic / speed, playLabel: T('Play the orbit', '軌道を再生') });
      drawAt(tauStatic);
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`effective potential \(U(r)\); the orbit`, tx`有効ポテンシャル \(U(r)\)、軌道`) }, { c: 'muted', dash: true, label: T(tx`barrier \(\ell^2/2r^2\) (dotted), \(V(r)\) (dashed), near-circular \(\Delta\varphi\); circle \(r_c\)`, tx`障壁 \(\ell^2/2r^2\)（点線）、\(V(r)\)（破線）、円に近い軌道の \(\Delta\varphi\)、円 \(r_c\)`) }, { c: 'c2', label: T('energy level and turning points; pericentres', 'エネルギーの水平線と折り返し点、近点') }, { c: 'c4', label: T(tx`exact \(\Delta\varphi\) at fixed apsides`, tx`軌道端を固定した厳密な \(\Delta\varphi\)`) }, { kind: 'dot', c: 'hl', label: T('the particle; handles', '粒子、ハンドル') }]);
      const kind = H.circ ? T('circular', '円軌道') : !H.bound ? T('unbound: it comes in once and leaves', '非束縛：一度近づいて去っていきます') : kepler ? T('closed: a Kepler ellipse, center of force at a focus', '閉じた軌道：力の中心を焦点とするケプラー楕円') : harmonic ? T('closed: an ellipse centered on the center of force', '閉じた軌道：力の中心を中心とする楕円') : T('bound rosette, precessing', '束縛されたロゼット、歳差運動');
      const items = [
        { k: T('orbit', '軌道'), v: kind, tone: H.bound && (kepler || harmonic || H.circ) ? 'good' : H.bound ? 'key' : 'warn' },
        { k: T(tx`energy \(E\), circular \(E_c=U(1)\)`, tx`エネルギー \(E\)、円軌道の \(E_c=U(1)\)`), v: tx`\(${fmt(E, 3)},\ ${fmt(Ec, 3)}\)` },
        { k: T(tx`turning points \(r_{\min},\ r_{\max}\)`, tx`折り返し点 \(r_{\min},\ r_{\max}\)`), v: H.bound ? tx`\(${fmt(H.rmin, 4)},\ ${fmt(H.rmax, 4)}\)` : tx`\(${fmt(H.rmin, 4)},\ \infty\)` },
      ];
      if (H.bound) {
        items.push({ k: T(tx`apsidal angle \(\Delta\varphi\); near-circular \(180^\circ/\sqrt{n+2}\)`, tx`軌道端の間の角 \(\Delta\varphi\)、円に近い軌道の値 \(180^\circ/\sqrt{n+2}\)`), v: tx`\(${fmt(H.dphi / DEG, 3)}^\circ,\ ${fmt(180 / Math.sqrt(n + 2), 3)}^\circ\)`, tone: 'key' });
        items.push({ k: T(tx`pericentre advance per radial period \(2\Delta\varphi-360^\circ\)`, tx`動径 1 周期あたりの近点の進み \(2\Delta\varphi-360^\circ\)`), v: tx`\(${fmt(2 * H.dphi / DEG - 360, 3)}^\circ\)` });
        items.push({ k: T(tx`radial period \(T_r\)`, tx`動径方向の周期 \(T_r\)`), v: tx`\(${fmt(2 * H.Th, 4)}\)` });
      } else items.push({ k: T(tx`angle turned between far away and pericentre (to \(r=${fmt(rOut, 1)}\))`, tx`遠方（\(r=${fmt(rOut, 1)}\)）から近点までに回る角`), v: tx`\(${fmt(H.dphi / DEG, 2)}^\circ\)` });
      ctx.readout(items, T(tx`Conserved angular momentum turns the plane problem into motion in \(r\) alone, in the potential \(U(r)\). Bertrand's theorem: among power laws only \(n=-1\) and \(n=2\) give closed orbits for every bound energy; elsewhere even a slightly eccentric orbit precesses.`, tx`角運動量が保存されるので、平面の問題は \(U(r)\) の中での \(r\) だけの運動になります。ベルトランの定理によれば、べき乗則の中ですべての束縛エネルギーで閉じた軌道を与えるのは \(n=-1\) と \(n=2\) だけで、それ以外ではわずかに楕円の軌道でも歳差運動します。`));
    },
  };
})();
