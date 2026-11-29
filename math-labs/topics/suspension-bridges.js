'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, G = 9.81, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  // numbers for TeX and labels: fixed decimals, never an exponent
  const fmt = (x, d = 3) => { if (!Number.isFinite(x)) return '–'; const a = Number(x.toFixed(d)); return (a < 0 ? '-' : '') + String(Math.abs(a)); };

  /* ---------------- models (no DOM) ----------------
   * 1. The main cable. Measured from its lowest point, with H the (constant) horizontal component of the tension, a load
   *    w_d per unit horizontal length (the deck, through the hangers) and w_c per unit length of cable (its own weight) give
   *    H y'' = w_d + w_c sqrt(1 + y'^2). w_c = 0 is the parabola y = w x^2 / 2H with H = w L^2 / 8f; w_d = 0 is the catenary
   *    y = a (cosh(x/a) - 1), a = H / w. The mixed case is integrated by RK4 and H is found by bisection on the sag.
   *    The tension is T = H sqrt(1 + y'^2), largest at the towers. Over a frictionless saddle the backstay carries the same H,
   *    so its tension is H / cos(beta), and the tower takes H (tan theta + tan beta) per cable.
   * 2. Deck modes of a single suspended span, after Irvine (Cable Structures, 1981): the cable tension is the stiffness, the
   *    deck's own bending and the towers are neglected. Antisymmetric modes do not stretch the cable and are taut-string
   *    modes, omega = (2 j pi / L) c. Symmetric modes stretch it and obey tan(b/2) = b/2 - (4 / lambda^2)(b/2)^3,
   *    b = omega L / c, lambda^2 = (8f/L)^2 (E / sigma)(L / L_e). With the whole weight on the cables c^2 = g L^2 / 8f, so
   *    the first antisymmetric vertical mode has frequency sqrt(g / 8f), independent of the mass. Torsion uses the same
   *    equations with the cables at the deck edges, mass radius of gyration r^2 = B^2/8 and an added deck torsional
   *    stiffness GJ = gamma H B^2 / 2: c_t = c sqrt(2 (1 + gamma)), lambda_t^2 = lambda^2 / (1 + gamma).
   * 3. Single-degree torsional flutter: I (theta'' + 2 zeta_s w theta' + w^2 theta) = 1/2 rho U^2 B^2 (K A2* B theta'/U + ...),
   *    K = B w / U. The aerodynamic damping ratio is -rho B^4 A2* / 4I. A thin plate (Theodorsen's function in R. T. Jones's
   *    approximation) has A2* < 0 at every speed; a bluff H-section has A2* rising through zero with the reduced speed. */
  const RAT = { zd: 0.052, hc: 0.008, Ls: 0.3 };   // deck height, cable clearance at midspan and side span, as fractions of L
  const BW = 30, CY = 15;                          // deck width and cable-plane offset (m)

  // half-span solution of H y'' = wd + wc sqrt(1 + y'^2); returns y and slope at N + 1 points from midspan to tower
  function halfCable(L, H, wd, wc, N = 200) {
    const h = L / 2 / N, xs = [0], ys = [0], ps = [0];
    let y = 0, p = 0;
    const fp = (q) => (wd + wc * Math.sqrt(1 + q * q)) / H;
    for (let i = 0; i < N; i++) {
      const k1y = p, k1p = fp(p), k2y = p + 0.5 * h * k1p, k2p = fp(p + 0.5 * h * k1p), k3y = p + 0.5 * h * k2p, k3p = fp(p + 0.5 * h * k2p), k4y = p + h * k3p, k4p = fp(p + h * k3p);
      y += (h / 6) * (k1y + 2 * k2y + 2 * k3y + k4y); p += (h / 6) * (k1p + 2 * k2p + 2 * k3p + k4p);
      xs.push((i + 1) * h); ys.push(y); ps.push(p);
    }
    return { xs, ys, ps };
  }
  const parabolaH = (w, L, f) => (w * L * L) / (8 * f);
  function catenaryA(L, f) {                       // a with a (cosh(L/2a) - 1) = f
    let lo = L / 200, hi = 1e3 * L;
    for (let i = 0; i < 200; i++) { const m = Math.sqrt(lo * hi); if (m * (Math.cosh(L / (2 * m)) - 1) > f) lo = m; else hi = m; }
    return Math.sqrt(lo * hi);
  }
  // s: share of the load that is the cable's own weight (per unit length of cable); w: nominal load per metre
  function cableShape(L, f, s, w, N = 200) {
    const wd = (1 - s) * w, wc = s * w, Hp = parabolaH(w, L, f);
    let H, sol;
    if (wc === 0) { H = Hp; sol = { xs: [], ys: [], ps: [] }; for (let i = 0; i <= N; i++) { const x = (L / 2) * i / N; sol.xs.push(x); sol.ys.push((w * x * x) / (2 * H)); sol.ps.push((w * x) / H); } }
    else {
      let lo = Hp * 0.3, hi = Hp * 3;
      for (let it = 0; it < 60; it++) { const m = 0.5 * (lo + hi), c = halfCable(L, m, wd, wc, 60); if (c.ys[c.ys.length - 1] > f) lo = m; else hi = m; }
      H = 0.5 * (lo + hi); sol = halfCable(L, H, wd, wc, N);
      const sc = f / sol.ys[N]; sol.ys = sol.ys.map((q) => q * sc);       // remove the last bisection residue
    }
    let len = 0; for (let i = 0; i < N; i++) { const dx = sol.xs[i + 1] - sol.xs[i], dy = sol.ys[i + 1] - sol.ys[i]; len += Math.hypot(dx, dy); }
    const pe = sol.ps[N];
    return { L, f, s, w, H, Hp, xs: sol.xs, ys: sol.ys, ps: sol.ps, len: 2 * len, tanTh: pe, Tmax: H * Math.sqrt(1 + pe * pe), at: (x) => { const t = Math.min(N, Math.abs(x) / (L / 2) * N), i = Math.min(N - 1, Math.floor(t)), u = t - i; return sol.ys[i] * (1 - u) + sol.ys[i + 1] * u; } };
  }
  const parabolaLength = (L, n) => (L / 2) * Math.sqrt(1 + 16 * n * n) + (L / (8 * n)) * Math.asinh(4 * n);
  const lengthSeries = (L, n) => L * (1 + (8 / 3) * n * n - (32 / 5) * n ** 4);
  function geom(L, n) {
    const f = n * L, zd = RAT.zd * L, hc = Math.max(3, RAT.hc * L), Ls = RAT.Ls * L, zt = zd + hc + f;
    return { L, n, f, zd, hc, Ls, zt, tanB: (zt - zd) / Ls };
  }
  function saddle(c, g) {                          // forces per cable at a tower top (kN)
    const Tb = c.H * Math.sqrt(1 + g.tanB * g.tanB);
    return { Tmain: c.Tmax, Tb, V: c.H * (c.tanTh + g.tanB), anchorUp: c.H * g.tanB, anchorH: c.H };
  }

  /* ---- 2. modes ---- */
  const E_SIG = 200e3 / 450;                       // E / sigma: 200 GPa steel at 450 MPa dead-load stress
  const lambda2 = (n, es = E_SIG) => (64 * n * n * es) / (1 + 8 * n * n);
  function symRoot(l2, k) {                        // k-th root (k = 1, 2, ...) of tan(y) = y - (4/l2) y^3, returns b = 2y
    const c = 4 / l2, h = (y) => Math.tan(y) - y + c * y * y * y;
    let lo = (k - 0.5) * PI + 1e-9, hi = (k + 0.5) * PI - 1e-9;
    for (let i = 0; i < 200; i++) { const m = 0.5 * (lo + hi); if (h(m) < 0) lo = m; else hi = m; }
    return lo + hi;
  }
  // first `count` modes of one family, sorted by frequency: {b, sym, j}
  function family(l2, count = 6) {
    const out = [];
    for (let j = 1; j <= count; j++) { out.push({ b: 2 * j * PI, sym: false, j }); out.push({ b: symRoot(l2, j), sym: true, j }); }
    return out.sort((p, q) => p.b - q.b).slice(0, count);
  }
  // mode shape on xi in [0, 1], scaled so that max |v| = 1
  function shapeFn(m) {
    const raw = m.sym ? (xi) => 1 - Math.tan(m.b / 2) * Math.sin(m.b * xi) - Math.cos(m.b * xi) : (xi) => Math.sin(m.b * xi);
    let mx = 0; for (let i = 0; i <= 400; i++) { const q = raw(i / 400); if (Math.abs(q) > Math.abs(mx)) mx = q; }
    const sc = 1 / (mx || 1);
    return (xi) => raw(xi) * sc;
  }
  function modes(L, n, gam, count = 6) {
    const l2 = lambda2(n), cv = Math.sqrt((G * L) / (8 * n)), ct = cv * Math.sqrt(2 * (1 + gam));
    const vert = family(l2, count).map((m) => ({ ...m, f: (m.b * cv) / (TAU * L) }));
    const tors = family(l2 / (1 + gam), count).map((m) => ({ ...m, f: (m.b * ct) / (TAU * L) }));
    return { l2, l2t: l2 / (1 + gam), cv, ct, vert, tors };
  }

  /* ---- 3. flutter ---- */
  const FL = { B: 11.9, f0: 0.2, I: 1.6e5, rho: 1.225, D: 2.44, St: 0.11, V0: 4, slope: 0.0327 };
  const mu = FL.I / (FL.rho * FL.B ** 4);
  function theodorsen(k) {                         // R. T. Jones's approximation, C = F + iG
    const t = (A, a) => { const r = a / k; return [A / (1 + r * r), (A * r) / (1 + r * r)]; };
    const p = t(0.165, 0.0455), q = t(0.335, 0.3);
    return { F: 1 - p[0] - q[0], G: -p[1] - q[1] };
  }
  const A2plate = (K) => { const c = theodorsen(K / 2); return -(PI / (8 * K)) * (1 - c.F - (4 * c.G) / K); };
  const A2H = (Vr) => FL.slope * (Vr - FL.V0);
  const reducedSpeed = (U) => U / (FL.f0 * FL.B);
  const A2 = (U, sec) => { const Vr = reducedSpeed(Math.max(U, 1e-6)); return sec === 1 ? A2plate(TAU / Vr) : A2H(Vr); };
  const zetaAero = (U, sec) => -A2(U, sec) / (4 * mu);
  const zetaNet = (U, sec, zs) => zs + zetaAero(U, sec);
  function onset(sec, zs, Umax = 80) {
    if (zetaNet(Umax, sec, zs) > 0) return Infinity;
    let lo = 0.5, hi = Umax;
    if (zetaNet(lo, sec, zs) < 0) return 0;
    for (let i = 0; i < 80; i++) { const m = 0.5 * (lo + hi); if (zetaNet(m, sec, zs) > 0) lo = m; else hi = m; }
    return 0.5 * (lo + hi);
  }
  const theta = (t, z, th0 = 2) => { const w = TAU * FL.f0, q = Math.sqrt(Math.max(1e-12, 1 - z * z)), wd = w * q; return th0 * Math.exp(-z * w * t) * (Math.cos(wd * t) + (z / q) * Math.sin(wd * t)); };   // released from rest at th0
  function simulate(z, th0, tEnd, dt = 0.01) {     // RK4 on theta'' + 2 z w theta' + w^2 theta = 0
    const w = TAU * FL.f0, f = (x, v) => [v, -2 * z * w * v - w * w * x];
    let x = th0, v = 0; const out = [[0, x, v]];
    for (let t = 0; t < tEnd - 1e-12; t += dt) {
      const a = f(x, v), b = f(x + 0.5 * dt * a[0], v + 0.5 * dt * a[1]), c = f(x + 0.5 * dt * b[0], v + 0.5 * dt * b[1]), d = f(x + dt * c[0], v + dt * c[1]);
      x += (dt / 6) * (a[0] + 2 * b[0] + 2 * c[0] + d[0]); v += (dt / 6) * (a[1] + 2 * b[1] + 2 * c[1] + d[1]);
      out.push([t + dt, x, v]);
    }
    return out;
  }

  const M = { RAT, BW, CY, halfCable, parabolaH, catenaryA, cableShape, parabolaLength, lengthSeries, geom, saddle,
    E_SIG, lambda2, symRoot, family, shapeFn, modes, FL, mu, theodorsen, A2plate, A2H, A2, reducedSpeed, zetaAero, zetaNet, onset, theta, simulate };
  (window.LabModels = window.LabModels || {})['suspension-bridges'] = M;

  /* ---------------- the 3D bridge ---------------- */
  const SEC = [[-14, 0], [-7, 0.12], [0, 0.16], [7, 0.12], [14, 0], [15.4, -0.5], [16.1, -1.7], [14.6, -3.4], [9.5, -4.2], [-9.5, -4.2], [-14.6, -3.4], [-16.1, -1.7], [-15.4, -0.5]];
  // build a bridge for span L (m) and sag ratio n; scene units are metres times k = 10 / L. cable(x) gives the cable height
  // above its lowest point. The returned object deforms the main span with defl(x) -> [dz (m), twist (rad)].
  function buildBridge(S, L, n, cable) {
    const TH = S.THREE, g = geom(L, n), k = 10 / L, grp = new TH.Group(), geos = [], q = clamp(L / 1280, 0.35, 1.4);   // q scales the heavy parts with the cable force
    const mt = {
      conc: S.mat('#c9c5bc', { rough: 0.82, coat: 0.05 }), concD: S.mat('#a9a59c', { rough: 0.9, coat: 0 }), steel: S.mat('#9aa1a8', { metal: 0.85, rough: 0.34 }),
      water: S.mat('#4a6e82', { rough: 0.7, coat: 0 }), land: S.mat('#80876c', { rough: 0.95, coat: 0 }), saddle: S.mat('#6f757b', { metal: 0.8, rough: 0.4 }),
    };
    const add = (m) => { m.castShadow = true; m.receiveShadow = true; grp.add(m); geos.push(m.geometry); return m; };
    const box = (sz, c, mat) => { const m = new TH.Mesh(new TH.BoxGeometry(sz[0] * k, sz[1] * k, sz[2] * k), mat); m.position.set(c[0] * k, c[1] * k, c[2] * k); return add(m); };
    const X = L / 2 + g.Ls;
    // water and the two shores
    const w = box([2.3 * X, 0.62 * L, 2], [0, 0, -1], mt.water); w.castShadow = false;
    for (const s of [-1, 1]) {
      box([0.34 * L, 0.62 * L, g.zd - 5], [s * (X - 0.05 * L), 0, (g.zd - 5) / 2], mt.land);
      box([60 * q, 70 * q, 34 * q], [s * (X + 12 * q), 0, g.zd - 8 + 17 * q], mt.conc);                       // anchorage block
    }
    // towers: two tapered legs, portal struts, a caisson and the saddles
    const legs = [];
    for (const s of [-1, 1]) {
      const xt = s * L / 2;
      box([26 * q, 46 + 6 * q, 12], [xt, 0, 2], mt.concD);
      for (const sy of [-1, 1]) {
        const y0 = sy * (CY + 5), y1 = sy * CY;
        const leg = S.sweep((u) => [xt * k, (y0 + (y1 - y0) * u) * k, (6 + (g.zt + 4 - 6) * u) * k], (u) => { const hx = ((9 - 3 * u) / 2) * q * k, hy = ((7 - 2 * u) / 2) * q * k; return [[hx, hy], [-hx, hy], [-hx, -hy], [hx, -hy]]; }, { n: 4, up: [1, 0, 0], add: false, flat: true, c: '#c9c5bc', rough: 0.82, coat: 0.05 });
        add(leg); legs.push(leg);
        box([12 * q, 8 * q, 5 * q], [xt, y1, g.zt + 3 + 2.5 * q], mt.saddle);
      }
      const yAt = (z) => CY + 5 * (1 - (z - 6) / (g.zt + 4 - 6));
      for (const z of [g.zd - 7, g.zd + 0.45 * (g.zt - g.zd), g.zt - 6]) { const yy = yAt(z); box([5.5 * q, 2 * yy, (z === g.zd - 7 ? 6 : 5) * q], [xt, 0, z], mt.conc); }
      // side-span piers
      for (const fr of [1 / 3, 2 / 3]) { const xp = s * (L / 2 + fr * g.Ls); box([8 * q, 22, g.zd - 4], [xp, 0, (g.zd - 4) / 2], mt.concD); }
    }
    S.add(grp);
    // deck: one swept box girder over the whole length, asphalt on top
    const asphalt = new TH.Color('#4b4e52'), steelC = new TH.Color('#b9bec4');
    let dfl = () => [0, 0];
    const xOf = (u) => -X + 2 * X * u;
    const deck = S.sweep((u) => { const x = xOf(u), d = Math.abs(x) < L / 2 ? dfl(x) : [0, 0]; return [x * k, 0, (g.zd + d[0]) * k]; },
      (u) => { const x = xOf(u), th = Math.abs(x) < L / 2 ? dfl(x)[1] : 0, c = Math.cos(th), s = Math.sin(th); return SEC.map(([y, z]) => { const yy = y * c - z * s, zz = y * s + z * c; return [zz * k, -yy * k]; }); },
      { n: 240, up: [0, 0, 1], add: false, colour: (u, j) => (j <= 4 ? asphalt : steelC), rough: 0.6, coat: 0.2 });
    add(deck);
    // cables, backstays and hangers
    const NC = 120, nh = Math.min(96, Math.max(16, Math.round(L / 20)));
    const cablePts = (sy) => Array.from({ length: NC + 1 }, (_, i) => { const x = -L / 2 + (L * i) / NC, d = dfl(x); return [x * k, sy * CY * k, (g.zd + g.hc + cable(x) + d[0] + sy * CY * d[1]) * k]; });
    const cab = [-1, 1].map((sy) => { const m = S.tube(cablePts(sy), { r: 0.022, radial: 10, add: false }); m.material = mt.steel; add(m); return m; });
    for (const s of [-1, 1]) for (const sy of [-1, 1]) { const m = S.tube([[s * L / 2 * k, sy * CY * k, (g.zt + 3) * k], [s * X * k, sy * CY * k, (g.zd + 2) * k]], { r: 0.022, radial: 10, add: false }); m.material = mt.steel; add(m); }
    // hangers: thin steel rods, one instanced mesh
    const nH = (nh - 1) * 2, hg = new TH.InstancedMesh(new TH.CylinderGeometry(1, 1, 1, 6), mt.steel, nH);
    hg.castShadow = false; grp.add(hg); geos.push(hg.geometry);
    const Mx = new TH.Matrix4(), Qz = new TH.Quaternion().setFromUnitVectors(new TH.Vector3(0, 1, 0), new TH.Vector3(0, 0, 1)), Pv = new TH.Vector3(), Sv = new TH.Vector3();
    const setHangers = () => {
      let i = 0;
      for (let j = 1; j < nh; j++) {
        const x = -L / 2 + (L * j) / nh, d = dfl(x);
        for (const sy of [-1, 1]) {
          const zc = g.zd + g.hc + cable(x) + d[0] + sy * CY * d[1], ze = g.zd + d[0] + sy * CY * d[1] - 0.3;
          Pv.set(x * k, sy * CY * k, ((zc + ze) / 2) * k); Sv.set(0.0055, Math.max(1e-4, (zc - ze) * k), 0.0055);
          Mx.compose(Pv, Qz, Sv); hg.setMatrixAt(i++, Mx);
        }
      }
      hg.instanceMatrix.needsUpdate = true; hg.computeBoundingSphere?.();
    };
    hg.frustumCulled = false; setHangers();
    return {
      g, k, X,
      deform(fn) { dfl = fn || (() => [0, 0]); deck.update(); cab[0].update(cablePts(-1)); cab[1].update(cablePts(1)); setHangers(); S.invalidate(); },
      dispose() { S.scene.remove(grp); for (const q of geos) q.dispose(); },
    };
  }
  // the bridge in elevation (2D), metres
  function elevation(f, g, cable, o = {}) {
    const X = g.L / 2 + g.Ls;
    f.rect(-X * 1.06, -0.03 * g.L, 2.12 * X, 0.03 * g.L, { c: 'c1', fill: true, fo: 0.12, nostroke: true, layer: 'under' });
    f.line(L.sample(-g.L / 2, g.L / 2, 160, (x) => [x, g.zd + g.hc + cable(x)]), { c: 'c1', w: 2.4 });
    for (const s of [-1, 1]) { f.seg([s * g.L / 2, 0], [s * g.L / 2, g.zt + 4], { c: 'muted', w: 5 }); f.seg([s * g.L / 2, g.zt + 3], [s * X, g.zd + 2], { c: 'c1', w: 2.4 }); f.rect(s * X - 20, g.zd - 8, 40, 30, { c: 'muted', fill: true, fo: 0.5 }); }
    f.seg([-X, g.zd], [X, g.zd], { c: 'ink', w: 3 });
    const nh = Math.min(48, Math.round(g.L / 40));
    for (let j = 1; j < nh; j++) { const x = -g.L / 2 + (g.L * j) / nh; f.seg([x, g.zd], [x, g.zd + g.hc + cable(x)], { c: 'muted', w: 0.8, op: 0.8 }); }
  }

  /* ---------------- shared frame: a 3D column beside a 2D column ---------------- */
  function frame(ctx) {
    const st = ctx.state;
    if (st.frame && st.frame.isConnected) return st;
    ctx.host.replaceChildren();
    st.frame = L.h('div', '', ctx.host);
    const row = L.h('div', 'lab-row is-wide', st.frame);
    st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
    st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
    st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
    st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
    st.leg = L.h('div', '', st.frame);
    return st;
  }
  const MN = (kN) => kN / 1000;
  const deg1 = (x) => { const a = Math.round(x * 10) / 10; return (a < 0 ? '-' : '') + Math.abs(a).toFixed(1); };

  /* ================= 1. the main cable (3D) ================= */
  D['suspension-cable'] = {
    three: true,
    render(ctx, v) {
      const st = frame(ctx);
      const Lsp = v.L, n = v.n, s = v.s, w = v.w, g = geom(Lsp, n);
      const c = cableShape(Lsp, g.f, s, w), cp = cableShape(Lsp, g.f, 0, w), cc = cableShape(Lsp, g.f, 1, w), sd = saddle(c, g);
      st.c = c; st.g = g;
      L.setText(st.cap1, T(tx`A suspension bridge with real proportions: main span \(L=${fmt(Lsp, 0)}\) m, sag \(f=${fmt(g.f, 1)}\) m. The deck hangs from vertical hangers, the hangers from two main cables, and the cables pass over saddles on the towers to anchorages in the ground. Drag the gold saddle up or down: taller towers mean more sag and less tension. Cables and hangers are drawn several times too thick so that they can be seen.`, tx`実際の比率で描いた吊り橋です。中央径間 \(L=${fmt(Lsp, 0)}\) m、サグ \(f=${fmt(g.f, 1)}\) m です。床版は鉛直なハンガーに吊られ、ハンガーは 2 本の主ケーブルに吊られ、ケーブルは塔の上のサドルを通って地中のアンカレイジへ続きます。金色のサドルを上下にドラッグしてください。塔を高くするとサグが増え、張力が下がります。ケーブルとハンガーは見えるように実際の数倍の太さで描いています。`));
      L.setText(st.cap2, T(tx`How far the cable departs from the parabola with the same span and sag, in metres (up is positive). A deck load alone gives the parabola exactly; the cable's own weight bends it toward the catenary. The gap is of order \(f\,n^2/3\), a tiny fraction of the sag.`, tx`同じ径間とサグをもつ放物線からケーブルがどれだけずれるかを m で示します（上が正）。床版の荷重だけなら放物線そのものになり、ケーブルの自重はそれをカテナリーの方へ曲げます。ずれは \(f\,n^2/3\) 程度で、サグのごく一部です。`));
      L.setText(st.cap3, T(tx`Equilibrium of one saddle: the main-span cable pulls with \(T_{\max}\), the backstay with \(T_b\), and the tower pushes up with \(V\). The horizontal pulls cancel because the saddle cannot carry a horizontal force, so the three arrows close.`, tx`サドル 1 個のつり合いです。中央径間のケーブルが \(T_{\max}\)、バックステイが \(T_b\) で引き、塔が \(V\) で押し上げます。サドルは水平力を受け持てないので水平の引きは打ち消し合い、三つの矢印は閉じます。`));
      // 2D: departure from the parabola
      st.g2.replaceChildren(); st.g3.replaceChildren(); st.leg.replaceChildren();
      const dev = (sh) => L.sample(-Lsp / 2, Lsp / 2, 161, (x) => [x, (sh.at(x) - cp.at(x))]);
      const dc = dev(cc), dm = dev(c);
      const ymin = Math.min(-0.05, ...dc.map((p) => p[1])) * 1.25;
      const f1 = L.fig(st.g2, { x: [-Lsp / 2, Lsp / 2], y: [ymin, -ymin * 0.25], aspect: 0.5, maxH: 220, xlabel: T(tx`distance from midspan \(x\) (m)`, tx`中央からの距離 \(x\)（m）`), ylabel: T('gap (m)', 'ずれ（m）') });
      f1.hline(0, { c: 'ink', w: 1.2 });
      f1.line(dc, { c: 'c2', w: 1.8, dash: '5 4' });
      f1.line(dm, { c: 'c1', w: 2.6 });
      const imin = dc.reduce((b, p, i) => (p[1] < dc[b][1] ? i : b), 0);
      f1.text(dc[imin][0], dc[imin][1], T('catenary', 'カテナリー'), { anchor: 'middle', small: true, dy: 16, c: 'c2' });
      f1.hover((x) => ({ x, y: c.at(x) - cp.at(x), text: tx`${fmt(c.at(x) - cp.at(x), 3)} m` }));
      // 2D: saddle force polygon (per cable, MN)
      const Ty = sd.Tmain, ang = Math.atan(c.tanTh), beta = Math.atan(g.tanB);
      const a1 = [-MN(c.H), -MN(c.H) * c.tanTh], a2 = [MN(c.H), -MN(c.H) * g.tanB];
      const p0 = [0, 0], p1 = [a1[0], a1[1]], p2 = [a1[0] + a2[0], a1[1] + a2[1]];
      const span = Math.max(MN(c.H) * 1.3, MN(sd.V) * 1.15);
      const f2 = L.fig(st.g3, { x: [-MN(c.H) * 1.55, MN(c.H) * 0.75], y: [-MN(sd.V) * 1.12, MN(sd.V) * 0.18], equal: true, axes: false, grid: false, maxH: 230 });
      f2.arrow(p0, p1, { c: 'c1', w: 3 }); f2.arrow(p1, p2, { c: 'c3', w: 3 }); f2.arrow(p2, p0, { c: 'hl', w: 3 });
      f2.text((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, tx`\(T_{\max}=${fmt(MN(Ty), 0)}\) MN`, { anchor: 'end', small: true, dx: -6, dy: -4, c: 'c1' });
      f2.text((p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2, tx`\(T_b=${fmt(MN(sd.Tb), 0)}\) MN`, { anchor: 'end', small: true, dx: -8, dy: 18, c: 'c3' });
      f2.text(0, p2[1] / 2, tx`\(V=${fmt(MN(sd.V), 0)}\) MN`, { anchor: 'start', small: true, dx: 8, c: 'hl' });
      void span; void ang; void beta;
      L.legend(st.leg, [{ c: 'c1', label: T('main cable at the current load share', '現在の荷重配分での主ケーブル') }, { c: 'c2', dash: true, label: T('pure catenary (cable weight only)', '純粋なカテナリー（ケーブルの自重のみ）') }, { c: 'c3', label: T('backstay', 'バックステイ') }, { kind: 'dot', c: 'hl', label: T('tower top: drag to change the sag', '塔頂：ドラッグでサグを変える') }]);
      const lenS = lengthSeries(Lsp, n), gap = Math.max(...dc.map((p) => Math.abs(p[1])));
      ctx.readout([
        { k: tx`\(H=wL^2/8f\) (parabola)`, v: tx`\(${fmt(MN(c.Hp), 1)}\ \mathrm{MN}\)` },
        { k: T('horizontal tension H, this load share', 'この荷重配分での水平張力 H'), v: tx`\(${fmt(MN(c.H), 1)}\ \mathrm{MN}\)`, tone: 'key' },
        { k: T(tx`tension at the tower \(T_{\max}\)`, tx`塔での張力 \(T_{\max}\)`), v: tx`\(${fmt(MN(c.Tmax), 1)}\ \mathrm{MN}\)`, tone: 'key' },
        { k: T('tower compression (two cables), anchorage pull per cable', '塔の圧縮力（ケーブル 2 本分）、ケーブル 1 本あたりのアンカレイジの引張'), v: tx`\(${fmt(MN(2 * sd.V), 0)},\ ${fmt(MN(sd.Tb), 0)}\ \mathrm{MN}\)` },
        { k: T(tx`cable length, and \(L(1+\tfrac83n^2-\tfrac{32}{5}n^4)\)`, tx`ケーブル長と \(L(1+\tfrac83n^2-\tfrac{32}{5}n^4)\)`), v: tx`\(${fmt(c.len, 1)},\ ${fmt(lenS, 1)}\ \mathrm{m}\)` },
        { k: T('largest gap, catenary to parabola', 'カテナリーと放物線の最大のずれ'), v: tx`\(${fmt(gap, 2)}\ \mathrm{m}=${fmt((100 * gap) / g.f, 2)}\%\ \text{of}\ f\)`, tone: 'good' },
      ], T('Halving the sag doubles H, so engineers settle on sag ratios near 1/9 to 1/11: deeper sag needs taller towers, shallower sag needs thicker cables and bigger anchorages.', 'サグを半分にすると H は 2 倍になります。そのため設計者はサグ比を 1/9 から 1/11 程度に落ち着かせます。サグを深くすれば塔が高くなり、浅くすればケーブルが太く、アンカレイジが大きくなります。'));
      const cableAt = (x) => c.at(x);
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.64 : 0.6, maxH: 520, camera: (ctx.host.clientWidth || 900) < 560 ? [15.5, -20, 9] : [12, -15.5, 6.3], target: [0.7, 0, 0.35], fov: 30,
        label: T('3D suspension bridge. Drag the gold saddle to change the sag; drag elsewhere to rotate.', '3D の吊り橋。金色のサドルをドラッグするとサグが変わり、他の場所をドラッグすると回転します。'),
        init(S) {
          st.flat = false; st.S = S; st.bkey = null;
          st.hdl = S.handle([5, CY * 0.01, 1], { r: 0.13, plane: [[0, 1, 0], [0, 0, 0]], onDrag: (q) => {
            const gg = st.g, k = 10 / gg.L, nn = clamp(Math.round(((q.z / k - 7 - gg.zd - gg.hc) / gg.L) * 500) / 500, 0.06, 0.16);
            ctx.set('n', nn);
            const g2 = geom(gg.L, nn); return [(gg.L / 2) * k, CY * k, (g2.zt + 7) * k];
          } });
          st.lab = { cable: S.label(T('main cable', '主ケーブル'), [0, 0, 0], { small: true }), tower: S.label(T('tower', '塔'), [0, 0, 0], { small: true }), anch: S.label(T('anchorage', 'アンカレイジ'), [0, 0, 0], { small: true, align: 'end' }), deck: S.label(T('deck', '床版'), [0, 0, 0], { small: true }) };
        },
        update(S) {
          const gg = st.g, k = 10 / gg.L, key = gg.L + '|' + gg.n + '|' + v.s;
          if (st.bkey !== key) { st.br?.dispose(); st.br = buildBridge(S, gg.L, gg.n, cableAt); st.bkey = key; }
          st.hdl.at([(gg.L / 2) * k, CY * k, (gg.zt + 7) * k]);
          st.hdl.userData.handle.plane = [[0, 1, 0], [0, CY * k, 0]];
          st.lab.cable.set([-0.27 * gg.L * k, -CY * k, (gg.zd + gg.hc + st.c.at(0.27 * gg.L)) * k]);
          st.lab.tower.set([(-gg.L / 2) * k, -CY * k, (gg.zt + 8) * k]);
          st.lab.anch.set([(gg.L / 2 + gg.Ls + 12) * k, 0, (gg.zd + 0.07 * gg.L + 30) * k]);
          st.lab.deck.set([0.18 * gg.L * k, -CY * k, (gg.zd - 6) * k]);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const gg = st.g, X = gg.L / 2 + gg.Ls;
          const f = L.fig(st.v3, { x: [-X * 1.06, X * 1.06], y: [-0.04 * gg.L, (gg.zt + 30) * 1.1], aspect: 0.42, maxH: 340, axes: false, grid: false });
          elevation(f, gg, st.c.at);
          L.h('p', 'lab-cap', st.v3, T('Elevation with heights exaggerated for legibility.', '高さを見やすく誇張した側面図です。'));
          f.handle(gg.L / 2, gg.zt + 4, { c: 'hl', axis: 'y', bounds: [gg.L / 2, gg.L / 2, gg.zd + gg.hc + 0.06 * gg.L + 4, gg.zd + gg.hc + 0.16 * gg.L + 4], label: T('tower top', '塔頂'), onDrag: (x, y) => ctx.set('n', clamp(Math.round(((y - 4 - gg.zd - gg.hc) / gg.L) * 500) / 500, 0.06, 0.16)) });
        },
      });
    },
  };

  /* ================= 2. deck modes (3D) ================= */
  D['deck-modes'] = {
    three: true,
    render(ctx, v) {
      const st = frame(ctx);
      const kind = Math.round(v.kind), idx = Math.round(v.mode) - 1, Lsp = v.L, n = v.n, gam = v.gam;
      const md = modes(Lsp, n, gam), fam = kind ? md.tors : md.vert, m = fam[idx], phi = shapeFn(m);
      st.mode = { kind, m, phi, L: Lsp, n };
      L.setText(st.cap1, T(tx`The span vibrating in mode ${idx + 1} of the ${kind ? 'torsional' : 'vertical'} family at \(${fmt(m.f, 3)}\) Hz. ${kind ? 'In torsion the two cables move in opposite directions and the deck twists about its axis.' : 'In vertical modes both cables and the deck move together.'} Amplitude exaggerated, motion sped up to a period of about two seconds.`, tx`${kind ? 'ねじれ' : '鉛直'}の族のモード ${idx + 1} で、\(${fmt(m.f, 3)}\) Hz で振動する径間です。${kind ? 'ねじれでは 2 本のケーブルが逆向きに動き、床版が軸のまわりにねじれます。' : '鉛直モードでは 2 本のケーブルと床版が一緒に動きます。'}振幅は誇張し、周期が約 2 秒になるよう速めて表示しています。`));
      L.setText(st.cap2, T(tx`Natural frequencies of the first six modes of each family. Filled dots stretch the cable (symmetric), hollow ones do not (antisymmetric). Drag the gold point to choose a mode.`, tx`各族の最初の 6 個のモードの固有振動数です。塗りつぶした点はケーブルを伸ばすモード（対称）、白抜きの点は伸ばさないモード（逆対称）です。金色の点をドラッグしてモードを選んでください。`));
      L.setText(st.cap3, T(tx`The mode shape along the span (solid), against the taut-string sine with the same number of half-waves (dashed). A symmetric mode must keep the cable length almost fixed, so it lifts at the ends to pay for the dip in the middle.`, tx`径間に沿ったモードの形（実線）と、同じ半波の数をもつ張った弦の正弦波（破線）です。対称モードはケーブルの長さをほぼ一定に保たなければならないので、中央のくぼみの分を両側の持ち上がりで埋め合わせます。`));
      st.g2.replaceChildren(); st.g3.replaceChildren(); st.leg.replaceChildren();
      const fmax = Math.max(...md.vert.map((q) => q.f), ...md.tors.map((q) => q.f)) * 1.12;
      const f1 = L.fig(st.g2, { x: [0.5, 6.5], y: [0, fmax], aspect: 0.55, maxH: 230, xlabel: T('mode number', 'モード番号'), ylabel: T('frequency (Hz)', '振動数（Hz）'), ticksX: [1, 2, 3, 4, 5, 6].map((q) => [q, String(q)]) });
      [[md.vert, 'c1', -0.09], [md.tors, 'c2', 0.09]].forEach(([fm, col, dx]) => fm.forEach((q, i) => f1.dot(i + 1 + dx, q.f, { c: col, r: 4.5, hollow: !q.sym })));
      f1.handle(idx + 1 + (kind ? 0.09 : -0.09), m.f, { c: 'hl', axis: 'x', bounds: [1, 6, 0, fmax], label: T('mode', 'モード'), onDrag: (x) => ctx.set('mode', clamp(Math.round(x), 1, 6)) });
      const f2 = L.fig(st.g3, { x: [-Lsp / 2, Lsp / 2], y: [-1.25, 1.25], aspect: 0.42, maxH: 190, xlabel: T(tx`distance from midspan \(x\) (m)`, tx`中央からの距離 \(x\)（m）`), ylabel: kind ? tx`\(\theta/\theta_{\max}\)` : tx`\(v/v_{\max}\)` });
      f2.hline(0, { c: 'ink', w: 1 });
      const halfW = m.sym ? 2 * m.j - 1 : 2 * m.j;
      f2.line(L.sample(-Lsp / 2, Lsp / 2, 200, (x) => [x, Math.sin((halfW * PI * (x / Lsp + 0.5)))]), { c: 'muted', w: 1.4, dash: '5 4' });
      f2.line(L.sample(-Lsp / 2, Lsp / 2, 300, (x) => [x, phi(x / Lsp + 0.5)]), { c: kind ? 'c2' : 'c1', w: 2.6 });
      L.legend(st.leg, [{ c: 'c1', kind: 'dot', label: T('vertical modes', '鉛直モード') }, { c: 'c2', kind: 'dot', label: T('torsional modes', 'ねじれモード') }, { c: 'muted', dash: true, label: T('taut string, same half-waves', '張った弦、同じ半波の数') }, { c: 'hl', kind: 'dot', label: T('selected mode', '選んだモード') }]);
      const av = md.vert.find((q) => !q.sym), at = md.tors.find((q) => !q.sym);
      ctx.readout([
        { k: T('frequency, period', '振動数、周期'), v: tx`\(${fmt(m.f, 3)}\ \mathrm{Hz},\ ${fmt(1 / m.f, 2)}\ \mathrm{s}\)`, tone: 'key' },
        { k: T('shape', '形'), v: m.sym ? T(tx`symmetric, \(\beta=${fmt(m.b / PI, 3)}\pi\)`, tx`対称、\(\beta=${fmt(m.b / PI, 3)}\pi\)`) : T(tx`antisymmetric, \(\beta=${fmt(m.b / PI, 0)}\pi\)`, tx`逆対称、\(\beta=${fmt(m.b / PI, 0)}\pi\)`) },
        { k: T(tx`Irvine's \(\lambda^2\) (vertical, torsional)`, tx`アーヴァインの \(\lambda^2\)（鉛直、ねじれ）`), v: tx`\(${fmt(md.l2, 0)},\ ${fmt(md.l2t, 0)}\)` },
        { k: T(tx`first antisymmetric vertical mode \(\sqrt{g/8f}\)`, tx`最初の逆対称鉛直モード \(\sqrt{g/8f}\)`), v: tx`\(${fmt(av.f, 3)}\ \mathrm{Hz}\)` },
        { k: T('first antisymmetric torsional mode', '最初の逆対称ねじれモード'), v: tx`\(${fmt(at.f, 3)}\ \mathrm{Hz}\)`, tone: 'key' },
      ], T('When the cable is stiff enough to stretch hardly at all (λ² above 4π²), the lowest mode of each family is antisymmetric, with a node at midspan. Tacoma Narrows failed in exactly this shape of torsion.', 'ケーブルがほとんど伸びないほど硬いとき（λ² が 4π² より大きいとき）、各族の最も低いモードは中央に節をもつ逆対称のモードです。タコマナローズ橋はまさにこの形のねじれで崩壊しました。'));
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.64 : 0.62, maxH: 520, camera: (ctx.host.clientWidth || 900) < 560 ? [12, -15.5, 6.6] : [9, -11.6, 4.8], target: [0.4, 0, 0.4], fov: 30,
        label: T('3D suspension bridge vibrating in the selected mode. Drag to rotate.', '選んだモードで振動する 3D の吊り橋。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; st.S = S; st.bkey = null; st.t = 0;
          st.apply = (t) => {
            const M2 = st.mode, Lm = M2.L, amp = Math.cos(TAU * t / 2), A = M2.kind ? 0.2 * amp : 0.022 * Lm * amp;
            st.br.deform((x) => { const p = M2.phi(x / Lm + 0.5); return M2.kind ? [0, A * p] : [A * p, 0]; });
          };
          S.animate((dt) => { if (S.reduced()) { st.apply(0); return false; } st.t += Math.min(dt, 0.05); st.apply(st.t); return true; });
        },
        update(S) {
          const key = st.mode.L + '|' + st.mode.n;
          if (st.bkey !== key) { st.br?.dispose(); const Lm = st.mode.L, nn = st.mode.n; st.br = buildBridge(S, Lm, nn, (x) => (4 * nn * x * x) / Lm); st.bkey = key; }
          st.apply(st.t);
          if (S.reduced()) st.apply(0);
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const M2 = st.mode, g = geom(M2.L, M2.n), X = g.L / 2 + g.Ls, cab = (x) => (4 * M2.n * x * x) / M2.L;
          const f = L.fig(st.v3, { x: [-X * 1.06, X * 1.06], y: [-0.04 * g.L, (g.zt + 30) * 1.1], aspect: 0.42, maxH: 340, axes: false, grid: false });
          elevation(f, g, cab);
          L.h('p', 'lab-cap', st.v3, T('Elevation with heights exaggerated; the deck is drawn at its two extreme positions.', '高さを誇張した側面図で、床版を両端の位置で描いています。'));
          const A = 0.05 * g.L;
          for (const sg of [1, -1]) f.line(L.sample(-g.L / 2, g.L / 2, 160, (x) => [x, g.zd + sg * A * M2.phi(x / g.L + 0.5)]), { c: M2.kind ? 'c2' : 'hl', w: 2, op: sg > 0 ? 1 : 0.45, dash: sg > 0 ? null : '4 3' });
        },
      });
    },
  };

  /* ================= 3. torsional flutter (2D) ================= */
  const SECTIONS = [
    // H-section: deck slab between two plate girders (schematic, metres from the centre)
    { parts: [[[-5.95, 1.22], [-5.65, 1.22], [-5.65, -1.22], [-5.95, -1.22]], [[5.65, 1.22], [5.95, 1.22], [5.95, -1.22], [5.65, -1.22]], [[-5.65, 0.55], [5.65, 0.55], [5.65, 0.25], [-5.65, 0.25]]] },
    { parts: [[[-5.95, 0.1], [-4.9, 0.95], [4.9, 0.95], [5.95, 0.1], [4.3, -1.0], [-4.3, -1.0]]] },
  ];
  D['torsional-flutter'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const U = v.U, zs = v.zeta / 100, sec = Math.round(v.sec);
      const za = zetaAero(U, sec), zn = zs + za, Uc = onset(sec, zs), Vr = reducedSpeed(U), a2 = A2(U, sec), w0 = TAU * FL.f0;
      const TE = 360, TH0 = 2, LIM = 30;
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`A cross-section of the deck, ${sec ? 'here a streamlined box' : 'here the open H-section of Tacoma Narrows: a slab between two 2.4 m plate girders'}, 11.9 m wide, in a wind of \(${fmt(U, 1)}\) m/s. It is given a 2° twist and let go; the angle drawn is the real one. Schematic section; time runs six times fast.`, tx`床版の断面です。${sec ? 'ここでは流線形の箱桁' : 'ここではタコマナローズ橋の開いた H 形断面（2 本の高さ 2.4 m のプレートガーダーの間に床版）'}で、幅 11.9 m、風速 \(${fmt(U, 1)}\) m/s の風を受けています。2° ねじってから放します。描いた角度は実際の角度です。断面は模式図で、時間は 6 倍速で進みます。`));
      const fs = L.fig(c1, { x: [-11, 9], y: [-4.6, 4.6], equal: true, axes: false, grid: false, maxH: 300 });
      for (const y of [-3, -1, 1, 3]) fs.arrow([-10.6, y], [-7.4, y], { c: 'c3', w: 1.8 });
      fs.text(-9, 3.9, fmt(U, 1) + ' m/s', { anchor: 'middle', small: true, c: 'c3', layer: 'main' });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Damping ratio of the twisting against wind speed: the structure's own \(\zeta_s\) (grey) plus the wind's \(\zeta_a=-\rho B^4A_2^*/4I\). Where the net damping (gold) falls below zero, every cycle takes energy from the wind. Drag the gold point to set the wind.`, tx`ねじれの減衰比を風速に対して描いています。構造自身の \(\zeta_s\)（灰色）に風による \(\zeta_a=-\rho B^4A_2^*/4I\) を加えたものです。正味の減衰（金色）がゼロを下回ると、1 周期ごとに風からエネルギーを受け取ります。金色の点をドラッグして風速を決めてください。`));
      const zmin = -0.03, zmax = 0.06;
      const fz = L.fig(c2, { x: [0, 40], y: [zmin, zmax], aspect: 0.62, maxH: 300, xlabel: T(tx`wind speed \(U\) (m/s)`, tx`風速 \(U\)（m/s）`), ylabel: T('damping ratio', '減衰比') });
      fz.rect(0, zmin, 40, -zmin, { c: 'c2', fill: 'c2', fo: 0.1, nostroke: true, layer: 'under' });
      fz.hline(0, { c: 'ink', w: 1.2 });
      fz.hline(zs, { c: 'muted', w: 1.6, dash: '5 4' });
      const cl = (y) => clamp(y, zmin, zmax);
      fz.line(L.sample(0.5, 40, 160, (u) => [u, cl(zetaAero(u, sec))]), { c: 'c1', w: 1.8 });
      fz.line(L.sample(0.5, 40, 160, (u) => [u, cl(zetaNet(u, sec, zs))]), { c: 'hl', w: 2.8 });
      if (Number.isFinite(Uc) && Uc < 40) { fz.vline(Uc, { c: 'c2', w: 1.4, dash: '3 3' }); fz.text(Uc, zmin, tx`\(U_c=${fmt(Uc, 1)}\)`, { anchor: 'end', small: true, dx: -4, dy: -8, c: 'c2' }); }
      if (!sec) fz.text(39.5, zmax, T('positive: the twist dies away', '正：ねじれは減衰する'), { anchor: 'end', small: true, dy: 16, c: 'muted' });
      fz.text(39.5, zmin, T('negative damping: flutter', '負の減衰：フラッター'), { anchor: 'end', small: true, dy: -6, c: 'c2' });
      fz.handle(U, cl(zn), { c: 'hl', axis: 'x', bounds: [0, 40, zmin, zmax], label: T('wind', '風速'), onDrag: (x) => ctx.set('U', clamp(Math.round(x * 2) / 2, 0, 40)) });
      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`The twist \(\theta(t)\) in degrees after the release, with its envelope \(\pm2^\circ e^{-\zeta\omega t}\). Above \(${LIM}^\circ\) the linear model no longer applies and the trace stops.`, tx`放した後のねじれ角 \(\theta(t)\)（度）と、その包絡線 \(\pm2^\circ e^{-\zeta\omega t}\) です。\(${LIM}^\circ\) を超えると線形モデルは使えないので、そこで線を止めます。`));
      const ymax = clamp(TH0 * Math.max(1, Math.exp(-zn * w0 * TE)) * 1.25, 3, LIM * 1.08);
      const ft = L.fig(ctx.host, { x: [0, TE], y: [-ymax, ymax], aspect: 0.28, maxH: 220, xlabel: T('time after release (s)', '放してからの時間（s）'), ylabel: tx`\(\theta\ (^\circ)\)` });
      ft.hline(0, { c: 'ink', w: 1 });
      const env = (t) => TH0 * Math.exp(-zn * w0 * t);
      const tStop = zn < 0 ? Math.min(TE, Math.log(LIM / TH0) / (-zn * w0)) : TE;
      for (const sg of [1, -1]) ft.line(L.sample(0, tStop, 120, (t) => [t, sg * env(t)]), { c: 'c2', w: 1.2, dash: '4 3' });
      const sects = SECTIONS[sec];
      const drawAt = (t) => {
        fs.clear('over'); ft.clear('over');
        const tt = Math.min(t, tStop), th = theta(tt, zn, TH0) * DEG, c = Math.cos(th), s = Math.sin(th);
        for (const part of sects.parts) fs.poly(part.map(([x, y]) => [x * c - y * s, x * s + y * c]), { c: 'ink', fill: 'muted', fo: 0.55, w: 1.4, layer: 'over' });
        fs.seg([-7, 0], [7, 0], { c: 'muted', w: 1, dash: '3 3', layer: 'over' });
        fs.seg([-7 * c, -7 * s], [7 * c, 7 * s], { c: 'hl', w: 2, layer: 'over' });
        fs.text(8.6, -4.2, tx`\(\theta=${deg1(th / DEG)}^\circ\)`, { anchor: 'end', small: true, layer: 'over' });
        const N = Math.max(2, Math.round(tt * 5)), pts = [];
        for (let i = 0; i <= N; i++) { const q = (tt * i) / N; pts.push([q, theta(q, zn, TH0)]); }
        ft.line(pts, { c: 'hl', w: 1.8, layer: 'over' });
        ft.dot(tt, theta(tt, zn, TH0), { c: 'hl', r: 3.5, layer: 'over' });
        if (t >= tStop && tStop < TE) ft.text(tStop, ymax, T('beyond the linear model', '線形モデルの範囲外'), { anchor: 'end', small: true, dx: -6, dy: 12, layer: 'over' });
      };
      ctx.state.anim = L.animator(ctx.host, (dt, t) => { const tt = t * 6; drawAt(tt); return tt < TE ? true : false; }, { autoplay: false, once: true, initialT: 999, playLabel: T('Release the deck', '床版を放す') });
      drawAt(TE);
      L.legend(ctx.host, [{ c: 'muted', dash: true, label: T(tx`structural damping \(\zeta_s\)`, tx`構造減衰 \(\zeta_s\)`) }, { c: 'c1', label: T(tx`aerodynamic damping \(\zeta_a\)`, tx`空力減衰 \(\zeta_a\)`) }, { c: 'hl', label: T(tx`net damping \(\zeta_s+\zeta_a\); the twist`, tx`正味の減衰 \(\zeta_s+\zeta_a\)、ねじれ角`) }, { c: 'c3', label: T('wind', '風') }]);
      const ratio = (FL.rho * FL.B ** 4 * a2) / (4 * FL.I * zs), fsh = (FL.St * U) / FL.D;
      const tDouble = Math.log(2) / (Math.abs(zn) * w0);
      ctx.readout([
        { k: T(tx`reduced speed \(U/fB\), \(A_2^*\)`, tx`換算風速 \(U/fB\)、\(A_2^*\)`), v: tx`\(${fmt(Vr, 2)},\ ${fmt(a2, 3)}\)` },
        { k: T('net damping ratio', '正味の減衰比'), v: tx`\(${fmt(100 * zn, 2)}\%\)`, tone: zn < 0 ? 'warn' : 'good' },
        { k: T('flutter onset', 'フラッターの発生風速'), v: Number.isFinite(Uc) ? tx`\(U_c=${fmt(Uc, 1)}\ \mathrm{m/s}\)` : T('none: the wind always damps', 'なし：風は常に減衰させる'), tone: 'key' },
        { k: T('wind energy in / structural energy out, per cycle', '1 周期あたりの風からの入力 / 構造の散逸'), v: tx`\(${fmt(ratio, 2)}\)`, tone: ratio > 1 ? 'warn' : undefined },
        { k: zn < 0 ? T('amplitude doubles every', '振幅が 2 倍になる時間') : T('amplitude halves every', '振幅が半分になる時間'), v: Number.isFinite(tDouble) && tDouble < 1e6 ? tx`\(${Math.round(tDouble)}\ \mathrm{s}\)` : '–' },
        { k: T('vortex shedding estimate St U/D', 'カルマン渦の放出の見積もり St U/D'), v: tx`\(${fmt(fsh, 2)}\ \mathrm{Hz}\ \text{vs}\ ${FL.f0}\ \mathrm{Hz}\)` },
      ], T('This is not resonance with a periodic push. The twist itself makes the flow push in step with the motion, so the wind acts as negative damping and any small twist grows. A streamlined box, like a thin plate, is damped by the wind at every speed in this single-mode picture.', 'これは周期的な力との共振ではありません。ねじれそのものが、運動とそろった押し方を流れにさせるので、風は負の減衰としてはたらき、どんな小さなねじれも成長します。この単一モードの見方では、流線形の箱桁は薄い板と同じく、どの風速でも風によって減衰させられます。'));
    },
  };
})();
