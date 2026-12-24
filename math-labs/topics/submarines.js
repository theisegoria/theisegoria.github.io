'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  /* ---------------- models (no DOM) ----------------
   * A generic boat 70 m long and 8 m across. Ballast: air in tanks open to the sea at the bottom obeys Boyle's law, so its
   * lift falls with depth; vertical motion with added mass equal to the mass and quadratic drag.
   * Depth keeping: sea water and a ring-framed steel hull are both compressed by depth, the hull more; the difference is a
   * negative spring. A density layer adds a positive one; stern planes and a hovering pump are controlled by depth and rate.
   * Trim: tan(theta) = w l / (W BG). Hull: hoop stress pR/t, and the buckling pressure of a tube held round at intervals L,
   * from the von Mises equation for hydrostatic pressure, least over the number of lobes n.
   */
  const G = 9.81, RHO = 1025, P0 = 101325, HA = P0 / (RHO * G);      // HA: depth of water that weighs one atmosphere
  const BOAT = { L: 70, R: 4, V0: 2400, Vb: 300, bottles: 6000, Cd: 0.9 };
  const M0 = RHO * BOAT.V0;                                          // mass at neutral trim, kg
  const airVol = (A, z) => Math.min(BOAT.Vb, A / (1 + Math.max(0, z) / HA));
  const netUp = (A, w, z) => RHO * airVol(A, z) - 1000 * w;           // kg of lift
  const critDepth = (A, w) => (w <= 0 ? Infinity : RHO * BOAT.Vb <= 1000 * w ? 0 : Math.max(0, HA * ((RHO * A) / (1000 * w) - 1)));
  const airToEmpty = (z) => BOAT.Vb * (1 + z / HA);
  function ride(z0, A, w, tEnd = 400, dt = 0.25, zMax = 400) {
    const m = M0 + 1000 * w, me = 2 * m, kd = 0.5 * RHO * BOAT.Cd * BOAT.L * 2 * BOAT.R, f = (z, v) => (-G * netUp(A, w, z) - kd * v * Math.abs(v)) / me; let z = z0, v = 0, a = A; const out = [[0, z]];
    for (let t = dt; t <= tEnd + 1e-9; t += dt) {
      a = Math.min(a, BOAT.Vb * (1 + z / HA)); A = a;                 // air that no longer fits bubbles out
      const v1 = v + (dt / 2) * f(z, v), z1 = z + (dt / 2) * v; v += dt * f(z1, v1); z += dt * v1;
      if (z <= 0) { z = 0; v = 0; if (netUp(A, w, 0) >= 0) { out.push([t, 0]); out.end = 'surface'; break; } }
      if (z >= zMax) { out.push([t, zMax]); out.end = 'deep'; break; } out.push([t, z]);
    }
    return out;
  }
  // how much of the cross-section stands above the water when a share q of the volume does: height above the axis over R
  const waterline = (q) => { let a = -1, b = 1; const F = (h) => (Math.acos(h) - h * Math.sqrt(1 - h * h)) / PI; for (let i = 0; i < 50; i++) { const c = (a + b) / 2; if (F(c) > q) a = c; else b = c; } return (a + b) / 2; };

  const STEEL = { E: 207e9, nu: 0.3, sy: 550e6 }, HULL = { R: 4, t: 0.04, smear: 1.3 }, KW = 2.34e9;
  const kHull = (R = HULL.R, t = HULL.t * HULL.smear) => (R / (STEEL.E * t)) * (2.5 - 2 * STEEL.nu);   // volume strain per Pa
  // change of net buoyancy per meter of extra depth (N/m); negative means heavier with depth
  const spring = (layer) => G * BOAT.V0 * (layer + RHO * RHO * G * (1 / KW - kHull()));
  const tauOf = (k) => Math.sqrt((2 * M0) / Math.abs(k));
  const PLANE = { S: 14, cl: 3.2, max: 25 * DEG, kp: 0.04 }, PUMP = { max: 60 };
  /* depth error x (m, down positive); mode 0 nothing, 1 planes, 2 hovering pump */
  function hover(x0, layer, U, mode, tEnd = 3600, dt = 1) {
    const k = spring(layer), me = 2 * M0, kd = 0.5 * RHO * BOAT.Cd * BOAT.L * 2 * BOAT.R, V = U * 0.5144, a = (0.5 * RHO * V * V * PLANE.S * PLANE.cl) / me, kv = a > 1e-9 ? (2 * 0.8 * Math.sqrt(PLANE.kp * a)) / a : 0;
    let x = x0, v = 0, w = 0; const out = [[0, x, 0, 0]];
    for (let t = dt; t <= tEnd + 1e-9; t += dt) {
      const de = mode === 1 ? clamp(PLANE.kp * x + kv * v, -PLANE.max, PLANE.max) : 0;
      if (mode === 2) { const want = 180 * x + 26000 * v; w += clamp(want - w, -PUMP.max * dt, PUMP.max * dt); }   // kg of water pumped out
      const f = (q, s) => (-k * q - G * w - kd * s * Math.abs(s)) / me - a * de; const v1 = v + (dt / 2) * f(x, v), x1 = x + (dt / 2) * v; v += dt * f(x1, v1); x += dt * v1;
      out.push([t, x, de, w]); if (Math.abs(x) > 60) break;
    }
    return out;
  }
  const trim = (w, BG, l = 44) => Math.atan((1000 * w * l) / (M0 * BG));
  function mises(Lf, n, R = HULL.R, t = HULL.t) { const lam = (PI * R) / Lf, b = (t * t) / (12 * R * R * (1 - STEEL.nu ** 2)); return ((STEEL.E * t) / R / (n * n - 1 + (lam * lam) / 2)) * (1 / ((n / lam) ** 2 + 1) ** 2 + b * (n * n - 1 + lam * lam) ** 2); }
  function buckle(Lf, R = HULL.R, t = HULL.t) { let p = Infinity, n = 2; for (let i = 2; i <= 40; i++) { const q = mises(Lf, i, R, t); if (q < p) { p = q; n = i; } } return { p, n, z: p / (RHO * G) }; }
  const wt = (Lf, R = HULL.R, t = HULL.t) => { const d = 2 * R; return (2.42 * STEEL.E * (t / d) ** 2.5) / ((1 - STEEL.nu ** 2) ** 0.75 * (Lf / d - 0.45 * Math.sqrt(t / d))); };
  const hoop = (z, R = HULL.R, t = HULL.t) => (RHO * G * z * R) / t, zYield = () => (STEEL.sy * HULL.t) / (HULL.R * RHO * G);
  const M = { G, RHO, HA, BOAT, M0, airVol, netUp, critDepth, airToEmpty, ride, waterline, STEEL, HULL, KW, kHull, spring, tauOf, hover, trim, mises, buckle, wt, hoop, zYield };
  (window.LabModels = window.LabModels || {})['submarines'] = M;

  /* ---------------- geometry of the boat, in meters; x toward the bow, z up ---------------- */
  const XB = 35, XS = -35, R0 = BOAT.R;
  const ro = (x) => (x > 25 ? R0 * Math.sqrt(Math.max(0, 1 - ((x - 25) / 10) ** 2.2)) : x > -9 ? R0 : R0 * Math.max(0.09, 1 - Math.pow((-9 - x) / 26, 1.75) * 0.93));   // outer skin
  const RP = 3.62, PF = 23.4, PA = -17.5;                               // pressure hull: radius, forward and after ends of the tube
  const rp = (x) => { if (x > PF) { const u = (x - PF) / 2.4; return u >= 1 ? 0 : RP * Math.sqrt(1 - u * u); } if (x < PA) { const u = (PA - x) / 2.0, e = 2.62; return u >= 1 ? 0 : e * Math.sqrt(1 - u * u); } return x < -9 ? lerp(RP, 2.62, (-9 - x) / (-9 - PA)) : RP; };
  const TANKS = [[22.2, 31.6], [-27.6, -16.6]];                         // main ballast tanks (between the skins), forward and aft
  const fine = (a, b, n) => L.seq(n + 1, (i) => a + ((b - a) * (1 - Math.cos((PI * i) / n))) / 2);
  const paints = (S) => ({ skin: S.mat('#3b4752', { rough: 0.55, coat: 0.25, coatRough: 0.5 }), red: S.mat('#7d3a33', { rough: 0.6, coat: 0.2 }), cut: S.mat('#c65a3c', { rough: 0.6, coat: 0.1 }), hull: S.mat('#d9d4c4', { rough: 0.55, coat: 0.2 }), cutP: S.mat('#e0a33a', { rough: 0.5, coat: 0.2 }), steel: S.mat('#8d949b', { metal: 0.85, rough: 0.35 }), brass: S.mat('#b98a45', { metal: 0.95, rough: 0.24 }), dark: S.mat('#2a2f35', { rough: 0.5, coat: 0.3 }), deck: S.mat('#8f8b80', { rough: 0.7, coat: 0.1 }), green: S.mat('#5f8573', { rough: 0.45, coat: 0.4 }), gray: S.mat('#aeb4b8', { rough: 0.45, coat: 0.4 }), blueM: S.mat('#4d6e8c', { rough: 0.45, coat: 0.4 }) });
  // a body of revolution about the x axis; a0..a1 is the range of angle from the top toward +y
  const turned = (S, r, xs, a0, a1, mat, nv = 64) => { const TH = S.THREE, n = xs.length, pos = [], idx = []; for (const x of xs) for (let j = 0; j <= nv; j++) { const a = lerp(a0, a1, j / nv), q = r(x); pos.push(x, q * Math.sin(a), q * Math.cos(a)); } for (let i = 0; i < n - 1; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); } const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); if (a1 - a0 > TAU - 1e-6) { const N = g.attributes.normal; for (let i = 0; i < n; i++) { const a = i * (nv + 1), b = a + nv, v = [0, 1, 2].map((k) => N.array[3 * a + k] + N.array[3 * b + k]), q = Math.hypot(...v) || 1; for (const c of [a, b]) N.setXYZ(c, v[0] / q, v[1] / q, v[2] / q); } } const m = new TH.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m; };
  const foil = (c, t, k = 14) => { const p = S0.naca(t, 0, 0.4, k); return p.map(([a, b]) => [(0.32 - a) * c, b * c]); }; let S0 = null;
  // a fin: aerofoil sections from root to tip along `dir`; half: keep only y >= 0
  const fin = (S, root, tip, c0, c1, t, sweep, mat, half) => { S0 = S; const TH = S.THREE, n = 12, sec = foil(1, t), pos = [], idx = [], m = sec.length, d = tip.map((q, i) => q - root[i]), len = Math.hypot(...d), u = d.map((q) => q / len), nrm = [0, -u[2], u[1]]; for (let i = 0; i <= n; i++) { const s = i / n, round = s > 0.86 ? Math.sqrt(1 - ((s - 0.86) / 0.145) ** 2) : 1, c = lerp(c0, c1, s) * (0.35 + 0.65 * round); for (const [a, b] of sec) { let e = b * c * (0.4 + 0.6 * round); if (half) e = Math.max(0, e); pos.push(root[0] + d[0] * s - sweep * s + a * c, root[1] + d[1] * s + nrm[1] * e, root[2] + d[2] * s + nrm[2] * e); } } for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + ((j + 1) % m); idx.push(a, b, a + m, a + m, b, b + m); } const base = n * m; for (let j = 1; j < m - 1; j++) idx.push(base, base + j, base + j + 1); const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const q = new TH.Mesh(g, mat); q.castShadow = q.receiveShadow = true; return q; };
  function propeller(S, P) {
    const TH = S.THREE, g = new TH.Group(), hub = turned(S, (x) => (x > -0.6 ? 0.42 : 0.42 * Math.sqrt(Math.max(0, 1 - ((-0.6 - x) / 0.95) ** 2))), fine(-1.55, 0.5, 24), 0, TAU, P.brass, 40); g.add(hub); S0 = S;
    const n = 16, sec = S.naca(0.07, 0.03, 0.4, 8), m = sec.length, pos = [], idx = []; for (let i = 0; i <= n; i++) { const s = i / n, r = 0.38 + 1.62 * s, c = 0.75 * Math.sin(PI * clamp(0.18 + 0.8 * s, 0, 1)) ** 0.7 + 0.05, sk = -0.95 * s * s + 0.15 * s, b = Math.atan(1.35 / r); for (const [a, e] of sec) { const q = (a - 0.5) * c, w = e * c, ax = q * Math.sin(b) + w * Math.cos(b), ta = q * Math.cos(b) - w * Math.sin(b), th = sk + ta / r; pos.push(ax - 0.15 * s, r * Math.sin(th), r * Math.cos(th)); } } for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + ((j + 1) % m); idx.push(a, b, a + m, a + m, b, b + m); } const geo = new TH.BufferGeometry(); geo.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const im = new TH.InstancedMesh(geo, P.brass, 7), mx = new TH.Matrix4(); for (let i = 0; i < 7; i++) im.setMatrixAt(i, mx.makeRotationX((i / 7) * TAU)); im.castShadow = true; im.frustumCulled = false; g.add(im); g.position.x = XS - 0.2; return g;
  }
  const SAIL = { x: 9, c: 11, h: 4.2, t: 0.2 };
  // the complete boat from outside; returns the moving stern planes
  function wholeBoat(S, P) {
    const TH = S.THREE, B = new TH.Group(), xs = [...fine(-34.9, 25, 90), ...fine(25, 35, 40).slice(1)]; B.add(turned(S, ro, xs, 0, TAU, P.skin, 96));
    B.add(fin(S, [SAIL.x, 0, 3.4], [SAIL.x, 0, 3.6 + SAIL.h], SAIL.c, SAIL.c * 0.9, SAIL.t, 0.4, P.skin)); for (const s of [-1, 1]) B.add(fin(S, [SAIL.x + 2.4, s * 0.6, 6.1], [SAIL.x + 2.4, s * 4.4, 6.1], 2.2, 1.6, 0.13, 0.3, P.skin));
    for (const [x, h, r] of [[8.4, 9.6, 0.13], [7.5, 9.0, 0.16], [6.6, 8.5, 0.2]]) { const c = new TH.Mesh(new TH.CylinderGeometry(r, r, h - 7, 20).rotateX(PI / 2), P.steel); c.position.set(x, 0, (h + 7) / 2); c.castShadow = true; B.add(c); const k = new TH.Mesh(new TH.SphereGeometry(r * 1.25, 20, 14), P.dark); k.position.set(x, 0, h); B.add(k); }
    const pl = []; B.add(fin(S, [-28.4, 0, 0.8], [-28.4, 0, 5.4], 4.6, 3.0, 0.12, 0.8, P.skin)); B.add(fin(S, [-28.4, 0, -0.8], [-28.4, 0, -4.6], 4.6, 3.0, 0.12, 0.8, P.skin));
    for (const s of [-1, 1]) { B.add(fin(S, [-27.6, s * 0.8, 0], [-27.6, s * 4.9, 0], 2.6, 1.9, 0.14, 0.5, P.skin)); const g = new TH.Group(); g.position.set(-29.15, 0, 0); g.add(fin(S, [-0.5, s * 1.3, 0], [-0.5, s * 4.9, 0], 2.1, 1.7, 0.12, 0.3, P.red)); B.add(g); pl.push(g); }
    const pr = propeller(S, P); B.add(pr); return { B, planes: pl, prop: pr };
  }
  // the boat split along its middle: the half with y >= 0, its cut faces painted, machinery inside
  function halfBoat(S, P) {
    const TH = S.THREE, B = new TH.Group(), xs = [...fine(-34.9, 25, 80), ...fine(25, 35, 36).slice(1)];
    const add = (g, m, p, r) => { const q = new TH.Mesh(g, m); if (p) q.position.set(...p); if (r) q.rotation.set(...r); q.castShadow = q.receiveShadow = true; B.add(q); return q; };
    const plate = (pts, mat) => add(new TH.ShapeGeometry(new TH.Shape(pts.map(([x, z]) => new TH.Vector2(x, z)))).rotateX(PI / 2), mat);
    B.add(turned(S, ro, xs, 0, PI, P.skin, 48)); const ri = (x) => Math.max(0, ro(x) - 0.13), xi = xs.filter((x) => ri(x) > 0.02); B.add(turned(S, ri, xi, 0, PI, P.gray, 48));
    for (const s of [1, -1]) plate([...xs.map((x) => [x, s * ro(x)]), ...xi.slice().reverse().map((x) => [x, s * ri(x)])], P.cut);
    const xp = [...fine(PA - 2, PA, 16), ...fine(PA, PF, 50).slice(1), ...fine(PF, PF + 2.4, 20).slice(1)], rq = (x) => { const v = rp(x); return v <= 0.17 ? 0 : v - 0.17; }; B.add(turned(S, rp, xp, 0, PI, P.steel, 48)); B.add(turned(S, rq, xp, 0, PI, P.hull, 48)); for (const s of [1, -1]) plate([...xp.map((x) => [x, s * rp(x)]), ...xp.slice().reverse().map((x) => [x, s * rq(x)])], P.cutP);
    // ring frames inside the pressure hull
    { const g = new TH.TorusGeometry(1, 0.026, 6, 48, PI).rotateY(PI / 2), im = new TH.InstancedMesh(g, P.hull, 50), mx = new TH.Matrix4(); let n = 0; for (let x = PA + 0.8; x < PF; x += 0.85) { const r = rq(x) - 0.05; mx.makeScale(2.2, r, r); mx.setPosition(x, 0, 0); im.setMatrixAt(n++, mx); } im.count = n; im.frustumCulled = false; B.add(im); }
    // bulkheads and decks
    const half = (r, x, t, mat) => { const s = new TH.Shape(); s.absarc(0, 0, r, -PI / 2, PI / 2); const m = add(new TH.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 40 }).rotateX(PI / 2).rotateZ(PI / 2), mat); const b = new TH.Box3().setFromObject(m); m.position.x = x - (b.min.x + b.max.x) / 2; if (b.min.y < -0.01) { m.scale.y = -1; } return m; };
    for (const x of [-6, 5, 16]) half(rq(x) - 0.02, x, 0.12, P.hull);
    const deck = (x0, x1, z) => { const w = (x) => Math.sqrt(Math.max(0, (rq(x) - 0.03) ** 2 - z * z)), a = L.seq(13, (i) => lerp(x0, x1, i / 12)), s = new TH.Shape([[x0, 0], ...a.map((x) => [x, w(x)]), [x1, 0]].map(([x, y]) => new TH.Vector2(x, y))); add(new TH.ExtrudeGeometry(s, { depth: 0.09, bevelEnabled: false }).translate(0, 0, z), P.deck); };
    deck(5.1, 15.9, 1.15); deck(5.1, 15.9, -1.15); deck(16.1, 23.2, 0.7); deck(16.1, 23.2, -1.3); deck(-5.9, 4.9, -1.25); deck(-5.9, 4.9, 1.2); deck(-17.2, -6.1, -1.3);
    // machinery: batteries, engines, motor and shaft, torpedo tubes, consoles, bunks
    const box = (x, y, z, a, b, c, m) => add(new TH.BoxGeometry(a, b, c), m, [x, y, z]), cyl = (x, y, z, r, l, m, seg = 32) => add(new TH.CylinderGeometry(r, r, l, seg).rotateZ(PI / 2), m, [x, y, z]);
    for (let i = 0; i < 9; i++) box(5.9 + i * 1.15, 1.1, -1.95, 0.95, 1.6, 0.85, P.green); for (let i = 0; i < 6; i++) box(16.9 + i * 1.05, 0.95, -1.95, 0.85, 1.4, 0.75, P.green);
    for (const x of [-3.7, 1.0]) { box(x, 1.2, -0.45, 3.6, 1.3, 1.1, P.green); for (let i = 0; i < 6; i++) cyl(x - 1.45 + i * 0.58, 1.2, 0.3, 0.2, 0.42, P.steel, 20).rotation.y = PI / 2; cyl(x, 1.2, 0.72, 0.16, 3.3, P.steel); }
    cyl(-11.2, 0.0, -0.2, 1.05, 3.4, P.blueM, 48); for (let i = 0; i < 7; i++) cyl(-12.6 + i * 0.46, 0, -0.2, 1.09, 0.08, P.steel, 48); cyl(-24.7, 0, -0.0, 0.2, 21, P.steel, 28); box(-8.2, 1.3, -0.45, 1.6, 1.0, 1.6, P.gray); box(-15.2, 1.2, -0.55, 1.3, 0.9, 1.4, P.gray);
    for (const [y, z] of [[0.75, 0.15], [0.75, -0.75], [2.0, 0.05]]) { cyl(24.4, y, z, 0.29, 7.4, P.steel); cyl(20.65, y, z, 0.33, 0.14, P.brass); } for (const z of [1.15, 1.75]) cyl(19.0, 0.9, z, 0.26, 4.9, P.blueM);
    for (let i = 0; i < 5; i++) { box(6.6 + i * 1.7, 1.9, 2.0, 1.15, 0.7, 1.15, P.dark); box(6.6 + i * 1.7, 1.54, 2.2, 0.9, 0.03, 0.5, P.blueM); } for (let i = 0; i < 4; i++) for (const z of [-0.65, 0.05]) box(7.0 + i * 2.4, 1.9, z, 2.0, 0.85, 0.16, P.gray);
    for (const x of [8.4, 7.5]) add(new TH.CylinderGeometry(0.12, 0.12, x === 8.4 ? 8.2 : 7.4, 20).rotateX(PI / 2), P.steel, [x, 0.12, x === 8.4 ? 5.4 : 5.2]);
    // sail, fins, propeller
    B.add(fin(S, [SAIL.x, 0, 3.75], [SAIL.x, 0, 3.6 + SAIL.h], SAIL.c, SAIL.c * 0.9, SAIL.t, 0.4, P.skin, true)); B.add(fin(S, [SAIL.x + 2.4, 0.6, 6.1], [SAIL.x + 2.4, 4.4, 6.1], 2.2, 1.6, 0.13, 0.3, P.skin));
    B.add(fin(S, [-28.4, 0, 0.8], [-28.4, 0, 5.4], 4.6, 3.0, 0.12, 0.8, P.skin)); B.add(fin(S, [-28.4, 0, -0.8], [-28.4, 0, -4.6], 4.6, 3.0, 0.12, 0.8, P.skin)); B.add(fin(S, [-28.2, 0.8, 0], [-28.2, 4.9, 0], 4.2, 2.8, 0.13, 0.7, P.skin));
    const pr = propeller(S, P); B.add(pr);
    // tank end walls
    const wall = (x) => { const a = rp(x), b = ri(x); for (const s of [1, -1]) box(x, 0.02, (s * (Math.max(a, 0) + b)) / 2, 0.12, 0.04, b - a, P.cut); if (a <= 0) half(b, x, 0.1, P.gray); };
    wall(TANKS[0][1]); wall(TANKS[1][0]); for (const x of [TANKS[0][0], TANKS[1][1]]) for (const s of [1, -1]) box(x, 0.02, (s * (rp(x) + ri(x))) / 2, 0.14, 0.04, ri(x) - rp(x), P.cut);
    return { B, prop: pr, ri, plate, box, cyl, add };
  }
  // water lying in a tank between the skins up to height h (relative to the axis): the cut face and the free surface
  function tankWater(S, B, ri) {
    const TH = S.THREE, mk = (m) => { const q = new TH.Mesh(new TH.BufferGeometry(), m); q.receiveShadow = true; q.visible = false; B.add(q); return q; }, face = mk(new TH.MeshStandardMaterial({ color: '#2f7fb8', roughness: 0.25, side: TH.DoubleSide })), top = mk(new TH.MeshStandardMaterial({ color: '#8cc7e6', roughness: 0.12, side: TH.DoubleSide }));
    return { set(x0, x1, frac) {
      const n = 60, xs = L.seq(n + 1, (i) => lerp(x0, x1, i / n)), area = (h) => { let a = 0; for (const x of xs) { const o = ri(x), p = rp(x), seg = (r) => (h >= r ? PI * r * r : h <= -r ? 0 : r * r * Math.acos(-h / r) + h * Math.sqrt(r * r - h * h)); a += seg(o) - seg(p); } return a; };
      let lo = -4, hi = 4; const full = area(4); for (let i = 0; i < 40; i++) { const c = (lo + hi) / 2; if (area(c) < frac * full) lo = c; else hi = c; } const h = (lo + hi) / 2, pos = [], idx = [], tp = [], ti = [];
      const strip = (za, zb) => { const b = pos.length / 3; xs.forEach((x, i) => { pos.push(x, -0.012, za(x), x, -0.012, Math.max(za(x), zb(x))); if (i < n) idx.push(b + 2 * i, b + 2 * i + 1, b + 2 * i + 2, b + 2 * i + 2, b + 2 * i + 1, b + 2 * i + 3); }); };
      strip((x) => -ri(x), (x) => Math.min(-rp(x), h)); strip((x) => rp(x), (x) => Math.min(ri(x), h));
      xs.forEach((x, i) => { const o = ri(x), p = rp(x), a = Math.abs(h) < p ? Math.sqrt(p * p - h * h) : 0, b = Math.abs(h) < o ? Math.sqrt(o * o - h * h) : 0; tp.push(x, a, h, x, Math.max(a, b), h); if (i < n) ti.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 2, 2 * i + 1, 2 * i + 3); });
      for (const [m, p, q] of [[face, pos, idx], [top, tp, ti]]) { const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(p, 3)); g.setIndex(q); g.computeVertexNormals(); m.geometry.dispose(); m.geometry = g; m.visible = frac > 0.002; } top.visible = frac > 0.002 && frac < 0.998; return h;
    } };
  }
  const K3 = 0.1;   // scene units per meter
  const setup = (ctx, st) => { ctx.host.replaceChildren(); st.anim?.stop(); st.anim = null; st.playing = false; st.frame = L.h('div', '', ctx.host); st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); st.bar = L.h('div', '', st.frame); const row = L.h('div', 'lab-row', st.frame); st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row); st.cap2 = L.h('p', 'lab-cap', st.c1); st.g2 = L.h('div', '', st.c1); st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2); st.leg = L.h('div', '', st.frame); };
  const onPause = (st, fn) => st.bar.addEventListener('click', () => setTimeout(() => { if (st.playing && st.bar.querySelector('.lab-play')?.getAttribute('aria-pressed') === 'false') { st.playing = false; fn(); } }, 0));
  const flatQ = () => /[?&]flat\b/.test(location.search);

  /* ================= 1. ballast (3D) ================= */
  D['sub-ballast'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx; st.v = v; if (!st.frame || !st.frame.isConnected) setup(ctx, st);
      const flat = st.flat || flatQ(), F = netUp(v.A, v.w, v.z), zc = critDepth(v.A, v.w), path = ride(v.z, v.A, v.w); st.path = path; if (!st.playing) { st.zz = v.z; st.tt = 0; }
      L.setText(st.cap1, (flat ? T('A section through the boat. ', '艦の断面です。') : T('A boat 70 m long split down the middle. ', '全長 70 m の艦を中央で割っています。')) + T('Between the outer skin and the thick pressure hull (yellow edge), at bow and stern, lie the main ballast tanks. They are open to the sea at the bottom; blue is water, the space above it is compressed air. The boat is drawn to scale, a generic design with simplified machinery and skins drawn thicker than they are.', '外板と、厚い耐圧殻（黄色の縁）の間の、艦首と艦尾にあるのがメインバラストタンクです。底は海に開いていて、青が水、その上の空間が圧縮空気です。艦は縮尺どおりの一般的な設計で、機械は簡略化し、板の厚さは実際より厚く描いています。'));
      L.setText(st.cap2, T('Net lift against depth for the air now in the tanks. The same air takes up less room deeper down, so its lift falls. Drag the gold point to change the depth. The hollow point is a balance that cannot last: above it the boat rises, below it the boat sinks.', '今タンクにある空気による、深さに対する正味の浮力です。同じ空気でも深いほど体積が縮むので、浮力は減ります。金色の点をドラッグすると深さが変わります。白抜きの点は、続かないつり合いです。それより上では艦は浮き上がり、下では沈みます。'));
      L.setText(st.cap3, T('What happens if the boat is let go here with the engines stopped.', '推進を止めて、ここで艦を放すとどうなるかを示しています。'));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const lim = 340, f = L.fig(st.g2, { x: [-lim, lim], y: [300, 0], aspect: 0.8, maxH: 330, xlabel: T('net lift (tonnes)', '正味の浮力（トン）'), ylabel: T('depth (m)', '深さ（m）'), ticksY: [0, 50, 100, 150, 200, 250, 300].map((x) => [x, String(x)]) });
      f.line(L.sample(0, 300, 200, (z) => z).map(([z]) => [netUp(v.A, v.w, z) / 1000, z]), { c: 'c1', w: 2.6 }); if (zc > 0 && zc < 300) f.dot(0, zc, { c: 'c2', hollow: true, r: 6 });
      f.text(lim * 0.96, 285, T('rises', '浮く'), { small: true, anchor: 'end', c: 'c3' }); f.text(-lim * 0.96, 285, T('sinks', '沈む'), { small: true, anchor: 'start', c: 'c2' });
      f.handle(F / 1000, v.z, { c: 'hl', axis: 'y', bounds: [-lim, lim, 0, 300], label: T('depth', '深さ'), onDrag: (x, y) => ctx.set('z', Math.round(y)) });
      const te = Math.max(60, path[path.length - 1][0]), g = L.fig(st.g3, { x: [0, te], y: [400, 0], aspect: 0.8, maxH: 330, xlabel: T('time (s)', '時間（s）'), ylabel: T('depth (m)', '深さ（m）'), ticksY: [0, 100, 200, 300, 400].map((x) => [x, String(x)]) });
      g.line(path, { c: path.end === 'surface' ? 'c3' : 'c2', w: 2.6 }); st.g = g; st.dot = () => { g.clear('over'); g.dot(st.tt, st.zz, { c: 'hl', r: 6 }); }; st.dot();
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('net lift', '正味の浮力') }, { c: 'c3', label: T('the boat surfaces', '艦が浮上する') }, { c: 'c2', label: T('the boat sinks', '艦が沈む') }, { c: 'hl', kind: 'dot', label: T('now', '現在') }]);
      const need = airToEmpty(v.z), Va = airVol(v.A, v.z);
      ctx.readout([{ k: T('air space in the tanks', 'タンク内の空気の体積'), v: tx`\(${fmt(Va, 0)}\ \mathrm{m^3}\)` }, { k: T('net lift', '正味の浮力'), v: tx`\(${fmt(F / 1000, 0)}\ \mathrm{t}\)`, tone: F >= 0 ? 'good' : 'warn' }, { k: T('air needed to empty the tanks here', 'ここでタンクを空にするのに要る空気'), v: tx`\(${fmt(need, 0)}\ \mathrm{m^3}\)`, tone: need > BOAT.bottles ? 'warn' : undefined }, { k: T('depth of the unstable balance', '不安定なつり合いの深さ'), v: Number.isFinite(zc) && v.A > 0 && zc > 0 ? tx`\(${fmt(zc, 0)}\ \mathrm{m}\)` : T('none', 'なし'), tone: 'key' }],
        v.A === 0 && v.w === 0 ? T('Tanks full, no extra weight: the boat weighs exactly what it displaces. This is how a submarine travels, and only small trim tanks inside the hull are adjusted.', 'タンクは満水で、余分な重さもありません。艦の重さは押しのけた水の重さとちょうど等しくなります。潜水艦はこの状態で航行し、調整するのは艦内の小さなトリムタンクだけです。')
          : F < 0 ? T('Too deep for this much air. As the boat sinks, the air is squeezed further and the lift shrinks: the fall feeds itself. More air or forward speed is needed, at once.', 'この空気の量には深すぎます。沈むほど空気はさらに縮み、浮力が減って、沈下が自分を加速させます。すぐに、もっと多くの空気か、前進する速さが必要です。')
            : T('The boat rises, the air expands and pushes out still more water, and the lift grows on the way up. Air that no longer fits bubbles out of the open bottoms.', '艦が上がると空気が膨らんでさらに水を押し出し、浮力は上がるほど大きくなります。入りきらなくなった空気は、開いた底から泡になって出ていきます。'));
      if (!st.anim) { st.anim = L.animator(st.bar, (dt, t, lab) => { if (dt === 0 && !st.playing) { lab.textContent = T('10 times real speed', '実際の 10 倍の速さ'); return true; } if (!st.playing) { st.playing = true; st.tt = 0; st.air = st.v.A; } st.tt += dt * 10; const p = st.path, i = Math.min(p.length - 1, Math.floor(st.tt / 0.25)); st.zz = p[i][1]; st.air = Math.min(st.air, BOAT.Vb * (1 + st.zz / HA)); st.dot(); st.move3?.(); lab.textContent = `${fmt(Math.min(st.tt, p[p.length - 1][0]), 0)} s, ${fmt(st.zz, 0)} m`; if (i >= p.length - 1) { st.tt = p[p.length - 1][0]; st.playing = false; st.hold = true; return false; } return true; }, { autoplay: false, once: true, duration: 0, playLabel: T('Let go', '放す') }); onPause(st, () => { st.hold = true; }); }
      const phone = (ctx.host.clientWidth || 900) < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.72 : 0.44, maxH: 520, camera: phone ? [1.6, -11.8, 3.6] : [1.7, -8.0, 2.3], target: [0, 0, phone ? 0.12 : 0.18], fov: phone ? 36 : 29, label: T('3D submarine split down the middle, with water and air in its ballast tanks. Drag to rotate.', '中央で割った潜水艦の 3D 模型と、バラストタンクの水と空気。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; S.backdrop(); const TH = S.THREE, P = paints(S), H = halfBoat(S, P); st.H = H; H.B.scale.setScalar(K3); S.add(H.B); st.w1 = tankWater(S, H.B, H.ri); st.w2 = tankWater(S, H.B, H.ri);
          st.sea = new TH.Mesh(new TH.PlaneGeometry(9.4, 3.4, 60, 20), new TH.MeshStandardMaterial({ color: '#5fa9d0', roughness: 0.15, transparent: true, opacity: 0.42, side: TH.DoubleSide, depthWrite: false })); st.sea.position.set(0, 1.7, 0); S.add(st.sea); st.edge = S.polyline([[-4.7, 0, 0], [4.7, 0, 0]], { c: 'c1', w: 2 });
          const lb = (s, p, to) => S.label(s, p, { small: true, align: 'middle', to }); lb(T('forward ballast tank', '前部バラストタンク'), [2.9, 0, 0.98], [2.75, 0, 0.3]); lb(T('after ballast tank', '後部バラストタンク'), [-2.0, 0, 0.9], [-2.15, 0, 0.23]); lb(T('pressure hull', '耐圧殻'), [-0.5, 0, 0.86], [-0.5, 0, 0.36]); lb(T('batteries', '電池'), [1.0, 0, -0.75], [1.05, 0.03, -0.2]); st.ls = S.label('', [-3.4, 0, 0.6], { small: true });
          st.bub = S.points(L.seq(70, () => [0, 0, -9]), { c: '#e7f4fb', r: 0.018, max: 70, rough: 0.1 }); st.bub.castShadow = false;
          st.move3 = () => {
            const A = st.playing || st.hold ? st.air ?? st.v.A : st.v.A, z = st.zz, Va = airVol(A, z), q = 1 - Va / BOAT.Vb; for (const [w, [a, b]] of [[st.w1, TANKS[0]], [st.w2, TANKS[1]]]) w.set(a, b, q);
            const surf = z <= 0.01, h = surf ? waterline(clamp(((netUp(A, st.v.w, 0) / RHO) / (BOAT.V0 + BOAT.Vb)), 0.0005, 0.4)) * 0.4 : Math.min(1.35, 0.42 + z * 0.1); st.sea.position.z = h; st.edge.update([[-4.7, 0, h], [4.7, 0, h]]); const vis = surf || z < 10; st.sea.visible = st.edge.visible = vis; st.ls.set([-4.4, 0, vis ? h + 0.02 : 1.1], vis ? T('sea surface', '海面') : T(`surface ${fmt(z, 0)} m above`, `海面は ${fmt(z, 0)} m 上`));
            const on = st.playing && A > 0 && A >= BOAT.Vb * (1 + z / HA) - 1e-6 && z > 0.5; st.bub.update(L.seq(70, (i) => { if (!on) return [0, 0, -40]; const k = (i * 0.8191725 + st.tt * 0.12) % 1, x = (i % 2 ? 2.75 : -2.2) + 0.35 * (((i * 0.6710436) % 1) - 0.5) * 2, s = (i * 0.5497005) % 1; return [x, 0.38 + 0.12 * s, -0.36 + 1.5 * k]; })); S.invalidate();
          };
        },
        update() { if (!st.playing) st.hold = false; st.move3(); },
        fallback() {
          st.flat = true; st.v3.replaceChildren(); const f2 = L.fig(st.v3, { x: [-37, 37], y: [-8, 11], equal: true, axes: false, grid: false, maxH: 300 }), xs = L.seq(141, (i) => -35 + i * 0.5), xp = xs.filter((x) => rp(x) > 0);
          for (const [a, b] of TANKS) { const xt = L.seq(41, (i) => lerp(a, b, i / 40)), h = lerp(-4, 4, 1 - Va / BOAT.Vb); f2.poly([...xt.map((x) => [x, Math.min(h, ro(x))]), ...xt.slice().reverse().map((x) => [x, -ro(x)])], { c: 'c1', fo: 0.5, w: 0 }); }
          f2.poly([...xp.map((x) => [x, rp(x)]), ...xp.slice().reverse().map((x) => [x, -rp(x)])], { c: 'c2', fill: 'plate', fo: 1, w: 2.4 }); f2.poly([...xs.map((x) => [x, ro(x)]), ...xs.slice().reverse().map((x) => [x, -ro(x)])], { c: 'ink', fo: 0, w: 2 }); f2.poly([[4, 4], [5, 7.8], [13.6, 7.8], [14.2, 4]], { c: 'ink', fo: 0.12, w: 2 });
        },
      });
    },
  };

  /* ================= 2. keeping depth (3D) ================= */
  D['sub-depth'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx; st.v = v; if (!st.frame || !st.frame.isConnected) setup(ctx, st);
      const flat = st.flat || flatQ(), mode = Math.round(v.mode), Gm = v.layer / 1000, k = spring(Gm), path = hover(v.x0, Gm, v.U, mode), free = hover(v.x0, Gm, 0, 0); st.path = path; if (!st.playing) st.tt = 0;
      L.setText(st.cap1, flat ? T('The drift of a boat nudged away from its perfect balance is drawn in the graphs below.', 'つり合いから少しずらした艦の漂いを、下のグラフに描いています。') : T(tx`A boat in perfect balance, nudged away from the dashed line. The boat and its drift are drawn to one scale, with marks every 5 m; the picture stops at 15 m. The red parts are the stern planes, with their tilt exaggerated. Darker water is denser.`, tx`完全につり合った艦を、破線の深さから少しずらしました。艦と漂いは同じ縮尺で、目盛りは 5 m ごとです。図は 15 m で止まります。赤い部分は後部の潜舵で、傾きは大きめに描いています。濃い色の水ほど密度が大きくなっています。`));
      L.setText(st.cap2, T('Distance from the ordered depth, measured downward. The dashed curve is the same boat left alone.', '命じられた深さからの距離で、下向きを正としています。破線は、同じ艦を何もせずに放っておいた場合です。'));
      L.setText(st.cap3, k < 0 ? T('The energy landscape of depth is a hilltop: balance at the very top, and every step away makes the slope steeper. Drag the ball to set the nudge.', '深さに対するエネルギーの地形は丘の頂上です。つり合うのは頂点だけで、離れるほど坂が急になります。球をドラッグすると、ずらす量が決まります。') : T('With a dense layer below, the landscape becomes a bowl, and the boat comes back by itself. Drag the ball to set the nudge.', '下に密度の大きい層があると地形は鉢になり、艦はひとりでに戻ってきます。球をドラッグすると、ずらす量が決まります。'));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const mx = Math.max(3, Math.min(60, Math.max(...path.map((q) => Math.abs(q[1])), Math.min(20, ...[Math.max(...free.map((q) => Math.abs(q[1])))])) * 1.1)), f = L.fig(st.g2, { x: [0, 60], y: [mx, -mx * 0.6], aspect: 0.72, maxH: 300, xlabel: T('time (minutes)', '時間（分）'), ylabel: T('drift (m)', 'ずれ（m）'), ticksY: L.ticks(-mx * 0.6, mx, 5).map((q) => [q, fmt(q, 1)]) });
      f.hline(0, { c: 'muted' }); f.line(free.map((q) => [q[0] / 60, q[1]]), { c: 'c2', w: 1.6, dash: '5 4' }); f.line(path.map((q) => [q[0] / 60, q[1]]), { c: 'c1', w: 2.6 }); st.f = f;
      const U0 = (x) => (k * x * x) / 2 / 1000, um = Math.max(0.3, Math.abs(U0(6))), g = L.fig(st.g3, { x: [-6, 6], y: k < 0 ? [-um * 1.1, um * 0.45] : [-um * 0.25, um * 1.2], aspect: 0.72, maxH: 300, xlabel: T('drift (m, down is positive)', 'ずれ（m、下向きが正）'), ylabel: 'kJ' }); g.area(L.sample(-6, 6, 100, U0), { c: 'c4', fo: 0.14, base: k < 0 ? -um * 1.1 : -um * 0.25 }); g.line(L.sample(-6, 6, 100, U0), { c: 'c4', w: 2.6 });
      g.handle(v.x0, U0(v.x0), { c: 'hl', axis: 'x', bounds: [-5, 5, -1e9, 1e9], label: T('nudge', 'ずらす量'), onDrag: (x) => ctx.set('x0', Math.round(x * 2) / 2) });
      st.paint = () => { const i = Math.min(path.length - 1, Math.round(st.tt)), q = path[i]; f.clear('over'); f.dot(q[0] / 60, q[1], { c: 'hl', r: 6 }); }; st.paint();
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('drift', 'ずれ') }, { c: 'c2', dash: true, label: T('left alone', '放っておいた場合') }, { c: 'c4', label: T('energy', 'エネルギー') }]);
      const last = path[path.length - 1], tau = tauOf(k);
      ctx.readout([{ k: T('change of weight against buoyancy per meter deeper', '1 m 深くなるごとの、浮力に対する重さの増加'), v: tx`\(${fmt(-k / G, 1)}\ \mathrm{kg}\)`, tone: k < 0 ? 'warn' : 'good' }, { k: k < 0 ? T(tx`time for the drift to grow \(e\) times`, tx`ずれが \(e\) 倍になる時間`) : T('period of the slow swing', 'ゆっくりした揺れの周期'), v: tx`\(${fmt((k < 0 ? tau : TAU * tau) / 60, 1)}\ \mathrm{min}\)`, tone: 'key' }, { k: T('drift after an hour', '1 時間後のずれ'), v: last[0] < 3599 ? T('more than 60 m', '60 m 以上') : tx`\(${fmt(last[1], 1)}\ \mathrm{m}\)` }],
        mode === 1 && v.U < 1 ? T('Planes need water flowing over them. Without speed they are useless, and the boat drifts as if they were not there.', '潜舵は、水が流れていなければ働きません。速さがなければ役に立たず、艦は潜舵がないかのように漂います。') : mode === 1 ? T('Lift from the planes grows with the square of the speed. Even at a walking pace it easily outweighs the few kilograms per meter of the instability.', '潜舵の揚力は速さの 2 乗で増えます。歩くほどの速さでも、1 m あたり数 kg の不安定さを楽に上回ります。') : mode === 2 ? T('A pump moves a few hundred kilograms of water in and out of a small tank. It works at rest, but it must never stop.', 'ポンプが小さなタンクに数百 kg の水を出し入れします。止まったままでも働きますが、休むことはできません。') : k < 0 ? T('Deeper water is a little denser, but the hull is squeezed more than half as much again, so the boat gets heavier for its size as it sinks and lighter as it rises. The push is tiny, and patient.', '深い水はわずかに密度が大きくなりますが、艦体はその 1.6 倍ほど縮みます。そのため艦は、沈むほど体積のわりに重く、浮くほど軽くなります。押す力はごくわずかですが、休みなく働きます。') : T('Cold or salty water below makes a layer the boat can rest on. Submariners call it sitting on the layer.', '下にある冷たい水や塩分の濃い水が、艦が乗っていられる層をつくります。'));
      if (!st.anim) { st.anim = L.animator(st.bar, (dt, t, lab) => { if (dt === 0 && !st.playing) { lab.textContent = T('one hour in 20 seconds', '1 時間を 20 秒で'); return true; } if (!st.playing) { st.playing = true; st.tt = 0; } st.tt += dt * 180; st.paint?.(); st.move3?.(dt); const e = st.path[st.path.length - 1][0]; lab.textContent = T(`${fmt(Math.min(e, st.tt) / 60, 0)} min`, `${fmt(Math.min(e, st.tt) / 60, 0)} 分`); if (st.tt >= e) { st.tt = e; st.playing = false; return false; } return true; }, { autoplay: false, once: true, duration: 0, playLabel: T('Let it drift', '漂わせる') }); onPause(st, () => {}); }
      const phone = (ctx.host.clientWidth || 900) < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.85 : 0.5, maxH: 540, camera: phone ? [-4.6, -12.2, 2.2] : [-3.1, -9.0, 1.7], target: [0.02, 0, -0.02], fov: phone ? 38 : 30, label: T('3D submarine drifting away from its ordered depth. Drag to rotate.', '命じられた深さから漂っていく潜水艦の 3D 模型。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; S.backdrop(); const TH = S.THREE, P = paints(S), W = wholeBoat(S, P); st.W = W; W.B.scale.setScalar(K3); S.add(W.B);
          // the water column as a wall behind the boat, darker where denser
          const g = new TH.PlaneGeometry(9.7, 4.3, 1, 40).rotateX(PI / 2), c = new Float32Array(g.attributes.position.count * 3); g.setAttribute('color', new TH.BufferAttribute(c, 3)); st.wall = new TH.Mesh(g, new TH.MeshBasicMaterial({ vertexColors: true, side: TH.DoubleSide })); st.wall.position.set(0.75, 2.2, 0); st.wall.receiveShadow = false; S.add(st.wall);
          st.dash = S.lines(L.seq(23, (i) => [[-3.95 + i * 0.41, 2.17, 0], [-3.71 + i * 0.41, 2.17, 0]]), { c: 'hl', w: 2.4, opacity: 0.95 }); S.lines(L.seq(7, (i) => { const z = (i - 3) * 5 * K3; return [[5.15, 2.17, z], [5.5, 2.17, z]]; }), { c: 'ink', w: 1.6, opacity: 0.8 });
          S.label(T('ordered depth', '命じられた深さ'), [-3.95, 2.17, 0.5], { small: true }); st.shadow = S.lines([], { c: 'hl', w: 2, opacity: 0.9 });
          st.paintWall = () => { const p = g.attributes.position, a = new TH.Color(S.dark ? '#2c6f93' : '#a8d3e6'), b = new TH.Color(S.dark ? '#0b2a44' : '#3f7fa6'), q = new TH.Color(), Gl = st.v.layer; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), u = 0.5 - z / 4.3, s = Gl > 0 ? lerp(0.25 + 0.2 * u, 0.1 + 0.9 * sm(0.3, 0.7, u), clamp(Gl / 12, 0, 1)) : 0.25 + 0.2 * u; q.copy(a).lerp(b, s); c[3 * i] = q.r; c[3 * i + 1] = q.g; c[3 * i + 2] = q.b; } g.attributes.color.needsUpdate = true; };
          st.pa = 0; st.move3 = (dt = 0) => { const q = st.path[Math.min(st.path.length - 1, Math.round(st.tt))], z = clamp(-q[1] * K3, -1.5, 1.5); st.W.B.position.z = z; for (const pl of st.W.planes) pl.rotation.y = -clamp(q[2] * 1.6, -0.6, 0.6); st.pa += dt * st.v.U * 0.9; st.W.prop.rotation.x = st.pa; st.shadow.update(Math.abs(z) > 0.02 ? [[[4.75, 2.17, 0], [4.75, 2.17, z]], [[4.6, 2.17, z], [4.9, 2.17, z]]] : []); S.invalidate(); };
        },
        update() { st.paintWall(); st.move3(); },
        fallback() { st.flat = true; st.v3.replaceChildren(); const f2 = L.fig(st.v3, { x: [-40, 40], y: [-12, 12], equal: true, axes: false, grid: false, maxH: 260 }), z = clamp(-v.x0, -6, 6), xs = L.seq(141, (i) => -35 + i * 0.5); f2.hline(0, { c: 'hl' }); f2.poly([...xs.map((x) => [x, z + ro(x)]), ...xs.slice().reverse().map((x) => [x, z - ro(x)])], { c: 'c1', fo: 0.3, w: 2 }); },
      });
    },
  };

  /* ================= 3. trim, and the squeeze (3D) ================= */
  D['sub-hull'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx; st.v = v; if (!st.frame || !st.frame.isConnected) setup(ctx, st);
      const flat = st.flat || flatQ(), view = Math.round(v.view), th = trim(v.w, v.BG), B = buckle(v.Lf), zy = zYield(), zmax = Math.min(B.z, zy), s = hoop(v.z), dead = v.z >= zmax, byB = B.z < zy; st.B = B; st.th = th;
      L.setText(st.cap1, view === 0 ? T('Trim: water is pumped through a pipe between two small tanks at the ends of the pressure hull. Under water the boat hangs from its center of buoyancy \\(B\\) (blue) like a pendulum with its center of gravity \\(G\\) (gold) just below. The distance between them is drawn four times too large.', 'トリムです。耐圧殻の両端にある 2 つの小さなタンクの間で、管を通して水をポンプで移します。水中の艦は、浮心 \\(B\\)（青）からぶら下がり、そのすぐ下に重心 \\(G\\)（金色）がある振り子のようなものです。2 点の間の距離は 4 倍に描いています。')
        : T('A length of pressure hull 8 m across, 40 mm thick, with a quarter cut away to show the ring frames. Color shows the hoop stress: gray-blue is low, gold is close to the strength of the steel, red is beyond it. When the plating buckles, the dents are drawn much enlarged, with the number of lobes that the theory gives.', '直径 8 m、板厚 40 mm の耐圧殻の一部で、リングフレームが見えるように 4 分の 1 を切り取っています。色は円周応力で、灰青は低く、金色は鋼の強さに近く、赤はそれを超えています。板が座屈するとへこみを大きく誇張して描きます。へこみの数は理論の値です。'));
      L.setText(st.cap2, T('Tilt against the water moved. The curve is nearly straight at first; a smaller distance between \\(B\\) and \\(G\\) makes the boat more sensitive. Drag the gold point.', '移した水の量に対する傾きです。初めはほぼ直線で、\\(B\\) と \\(G\\) の間の距離が小さいほど敏感になります。金色の点をドラッグしてください。'));
      L.setText(st.cap3, T('Depth at which the hull fails, against the spacing of its frames. Under the blue curve and the dashed line it holds. Close frames: the steel yields first. Wide spacing: the plating buckles long before. Drag the gold point.', 'フレームの間隔に対する、艦体が壊れる深さです。青い曲線と破線の両方より浅ければ持ちこたえます。間隔が狭ければ鋼が先に降伏し、広ければそのずっと前に板が座屈します。金色の点をドラッグしてください。'));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const f = L.fig(st.g2, { x: [-8, 8], y: [-50, 50], aspect: 0.75, maxH: 300, xlabel: T('water moved forward (tonnes)', '艦首側へ移した水（トン）'), ylabel: T('bow down (degrees)', '艦首下げ（度）') }); f.line(L.sample(-8, 8, 160, (w) => trim(w, v.BG) / DEG), { c: 'c3', w: 2.6 }); f.handle(v.w, th / DEG, { c: 'hl', axis: 'x', bounds: [-8, 8, -90, 90], label: T('water moved', '移した水'), onDrag: (x) => { ctx.set('view', 0, true); ctx.set('w', Math.round(x * 5) / 5); } });
      const lx = Math.log10, g = L.fig(st.g3, { x: [lx(0.5), lx(16)], y: [900, 0], aspect: 0.75, maxH: 300, xlabel: T('spacing of the frames (m)', 'フレームの間隔（m）'), ylabel: T('depth (m)', '深さ（m）'), ticksX: [0.5, 1, 2, 4, 8, 16].map((x) => [lx(x), String(x)]), ticksY: [0, 200, 400, 600, 800].map((x) => [x, String(x)]) });
      const cv = L.sample(lx(0.5), lx(16), 160, (x) => Math.min(1100, buckle(10 ** x).z)); g.area(cv.map(([x, y]) => [x, Math.min(y, zy)]), { c: 'c3', fo: 0.13, base: 0 }); g.line(cv, { c: 'c1', w: 2.6 }); g.hline(zy, { c: 'c2', dash: '6 4', w: 2 }); g.text(lx(15), zy, T('steel yields', '鋼が降伏'), { small: true, anchor: 'end', dy: -7, c: 'c2' }); g.text(lx(9), 170, T('plating buckles', '板が座屈'), { small: true, dy: 26, c: 'c1' }); g.text(lx(0.56), 90, T('safe', '安全'), { small: true, anchor: 'start', c: 'c3' });
      g.handle(lx(v.Lf), v.z, { c: 'hl', bounds: [lx(0.5), lx(16), 0, 900], label: T('spacing and depth', '間隔と深さ'), onDrag: (x, y) => { ctx.set('view', 1, true); ctx.set('Lf', Math.round(10 ** x * 10) / 10, true); ctx.set('z', Math.round(y / 5) * 5); } });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c3', label: T('tilt; safe region', '傾き、安全な範囲') }, { c: 'c1', label: T('buckling', '座屈') }, { c: 'c2', dash: true, label: T('yield', '降伏') }]);
      ctx.readout(view === 0 ? [{ k: T('moment of the water moved', '移した水のモーメント'), v: tx`\(${fmt(v.w * 44, 0)}\ \mathrm{t\,m}\)` }, { k: T(tx`tilt \(\theta\)`, tx`傾き \(\theta\)`), v: tx`\(${fmt(th / DEG, 1)}^\circ\)`, tone: 'key' }, { k: T('bow and stern apart in depth', '艦首と艦尾の深さの差'), v: tx`\(${fmt(70 * Math.sin(Math.abs(th)), 1)}\ \mathrm{m}\)` }]
        : [{ k: T('sea pressure', '水圧'), v: tx`\(${fmt((RHO * G * v.z) / 1e6, 2)}\ \mathrm{MPa}\)` }, { k: T(tx`hoop stress \(\sigma=pR/t\)`, tx`円周応力 \(\sigma=pR/t\)`), v: tx`\(${fmt(s / 1e6, 0)}\ \mathrm{MPa}\)`, tone: s > STEEL.sy ? 'warn' : undefined }, { k: T('buckling depth, number of lobes', '座屈する深さ、へこみの数'), v: tx`\(${fmt(B.z, 0)}\ \mathrm{m},\ ${B.n}\)` }, { k: T('failure depth', '壊れる深さ'), v: tx`\(${fmt(zmax, 0)}\ \mathrm{m}\)`, tone: 'key' }],
        view === 0 ? (Math.abs(th) > 25 * DEG ? T('A few tonnes out of 2460 have tipped the whole boat steeply. On the surface the wide waterplane would hold it nearly level; under water only the small distance between B and G does.', '2460 トンのうちのわずか数トンで、艦全体が急に傾きました。水上なら広い水線面がほぼ水平に保ちますが、水中で支えるのは、B と G の間の小さな距離だけです。') : T('Even a crew walking aft can be felt. The officer who keeps the balance reckons every torpedo, every tonne of fuel and every meal.', '乗員が艦尾へ歩くだけでも影響が出ます。つり合いを受けもつ士官は、魚雷 1 本、燃料 1 トン、食料に至るまで計算に入れます。'))
          : dead ? (byB ? T('The plating has buckled between the frames while the stress was still far below the strength of the steel. A thin round shell fails by losing its roundness, and only something that holds it round can prevent it.', '応力が鋼の強さよりずっと低いうちに、フレームの間で板が座屈しました。薄い丸い殻は丸さを失って壊れるので、防ぐには丸く保つものが要ります。') : T('The steel itself has yielded: with frames this close the shell stays round to the end, and all of the metal’s strength has been used.', '鋼そのものが降伏しました。フレームがこれだけ狭ければ、殻は最後まで丸いままで、金属の強さをすべて使い切っています。'))
            : T(`The hull holds, with ${fmt(zmax - v.z, 0)} m in hand. Real boats keep to about two thirds or less of the failure depth.`, `艦体は持ちこたえていて、余裕は ${fmt(zmax - v.z, 0)} m です。実際の艦は、壊れる深さのおよそ 3 分の 2 以下にとどめます。`));
      const phone = (ctx.host.clientWidth || 900) < 560, cam = view === 0 ? (phone ? [[1.6, -12.4, 2.6], [0, 0, 0]] : [[1.3, -8.6, 1.8], [0, 0, 0.05]]) : [[-4.4, -6.2, 3.3], [0, 0, -0.05]];
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.85 : 0.52, maxH: 540, camera: cam[0], target: cam[1], fov: phone ? 37 : 31, label: T('3D submarine tilted by moving water, and a length of its pressure hull under pressure. Drag to rotate.', '水の移動で傾く潜水艦と、圧力を受ける耐圧殻の一部の 3D 模型。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; S.backdrop(); const TH = S.THREE, P = paints(S), H = halfBoat(S, P); st.lv = -1; st.boat = new TH.Group(); H.B.scale.setScalar(K3); st.boat.add(H.B); S.add(st.boat); st.WT = [tankWater(S, H.B, H.ri), tankWater(S, H.B, H.ri)]; TANKS.forEach(([a, b], i) => st.WT[i].set(a, b, 1));
          // trim tanks, their water and the pipe
          const wat = new TH.MeshStandardMaterial({ color: '#2f7fb8', roughness: 0.2 }), glass = S.mat('#cfe3ee', { opacity: 0.3, rough: 0.1 }); st.tw = [[21.9, 1], [-16.0, -1]].map(([x]) => { const y0 = -0.25, h = 2.1, z0 = -2.45; const sh = new TH.Mesh(new TH.BoxGeometry(2.2, 0.95, h), glass); sh.position.set(x, y0, z0 + h / 2); H.B.add(sh); H.B.add(S.lines([[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([a, b], i, q) => { const c = q[(i + 1) % 4], p = (u, z) => [x + u[0] * 1.1, y0 + u[1] * 0.475, z]; return [[p([a, b], z0), p(c, z0)], [p([a, b], z0 + h), p(c, z0 + h)], [p([a, b], z0), p([a, b], z0 + h)]]; }), { c: 'c1', w: 1.8, opacity: 0.95, add: false })); const m = new TH.Mesh(new TH.BoxGeometry(2.1, 0.85, 1), wat); m.position.set(x, y0, z0); H.B.add(m); return { m, z0, h }; });
          H.B.add(S.tube([[21.9, -0.25, -2.5], [21.2, -0.25, -2.95], [19.5, -0.25, -3.05], [-13.8, -0.25, -3.05], [-15.3, -0.25, -2.95], [-16.0, -0.25, -2.5]], { r: 0.09, c: '#c87f45', metal: 0.9, rough: 0.25, add: false })); const pu = new TH.Mesh(new TH.CylinderGeometry(0.4, 0.4, 0.6, 28).rotateX(PI / 2), P.brass); pu.position.set(4, -0.3, -2.9); H.B.add(pu);
          st.Bm = S.sphere([0, -0.06, 0], 0.075, { c: 'c1', add: false }); st.Gm = S.sphere([0, -0.06, 0], 0.075, { c: 'hl', add: false }); st.boat.add(st.Bm, st.Gm); st.up = S.arrow([0, -0.06, 0], [0, 0, 1], { c: 'c1', r: 0.018 }); st.dn = S.arrow([0, -0.06, 0], [0, 0, -1], { c: 'hl', r: 0.018 }); st.lb = S.label(tx`\(B\)`, [0, 0, 0], { small: true }); st.lg = S.label(tx`\(G\)`, [0, 0, 0], { small: true }); st.hz = S.lines(L.seq(26, (i) => [[-4.4 + i * 0.35, 0.6, 0], [-4.22 + i * 0.35, 0.6, 0]]), { c: 'muted', w: 1.4, opacity: 0.8 });
          // the length of hull: outer and inner skin, cut edges, frames
          st.ring = new TH.Group(); S.add(st.ring); st.LS = 8.4; st.rk = 0.36; const nA = 190, nX = 110, A0 = -0.18 * PI, A1 = 1.32 * PI; Object.assign(st, { nA, nX, A0, A1 });
          st.skin = S.surface((u, w) => [u, w, 0], { u: [0, 1], v: [0, 1], nu: nX, nv: nA, colour: () => new TH.Color(1, 1, 1), rough: 0.42, coat: 0.3, add: false }); st.inn = S.surface((u, w) => [u, w, 0], { u: [0, 1], v: [0, 1], nu: nX, nv: nA, colour: () => new TH.Color(1, 1, 1), rough: 0.5, coat: 0.2, add: false }); st.ring.add(st.skin, st.inn); st.e1 = S.surface((u, w) => [u, w, 0], { u: [0, 1], v: [0, 1], nu: nX, nv: 1, c: '#e0a33a', add: false }); st.e2 = S.surface((u, w) => [u, w, 0], { u: [0, 1], v: [0, 1], nu: nX, nv: 1, c: '#e0a33a', add: false }); st.r1 = S.surface((u, w) => [u, w, 0], { u: [0, 1], v: [0, 1], nu: 1, nv: nA, c: '#e0a33a', add: false }); st.r2 = S.surface((u, w) => [u, w, 0], { u: [0, 1], v: [0, 1], nu: 1, nv: nA, c: '#e0a33a', add: false }); st.ring.add(st.e1, st.e2, st.r1, st.r2);
          st.frM = S.mat('#8d949b', { metal: 0.8, rough: 0.36 }); st.frG = new TH.Group(); st.ring.add(st.frG); st.arr = L.seq(15, () => { const q = S.arrow([0, 0, 0], [0, 0, 1], { c: 'c1', r: 0.022, add: false }); st.ring.add(q); return q; }); st.lf = S.label(T('ring frame', 'リングフレーム'), [0, 0, 0], { small: true, align: 'middle', to: [0, 0, 0] });
          // a T-shaped frame swept round the inside
          st.frame3 = () => { const pr = [[0, 0.05], [0, -0.05], [-0.34, -0.05], [-0.34, -0.17], [-0.42, -0.17], [-0.42, 0.17], [-0.34, 0.17], [-0.34, 0.05]].map(([r, x]) => [r * 0.9, x * 0.7]), m = pr.length, n = 140, pos = [], idx = []; const R = HULL.R - 0.095; for (let i = 0; i <= n; i++) { const a = lerp(A0, A1, i / n); for (const [r, x] of pr) pos.push(x * st.rk, (R + r) * st.rk * Math.sin(a), (R + r) * st.rk * Math.cos(a)); } for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + ((j + 1) % m); idx.push(a, a + m, b, b, a + m, b + m); } for (const o of [0, n * m]) for (const t of [[0, 1, 2], [0, 2, 7], [2, 3, 4], [2, 4, 7], [4, 5, 7], [5, 6, 7]]) idx.push(o + t[0], o + t[1], o + t[2]); const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setIndex(idx); const q = g.toNonIndexed(); q.computeVertexNormals(); return q; }; st.fg = st.frame3();
          st.build = () => {
            const Lf = st.v.Lf, k = st.rk, LS = st.LS, over = st.v.z / st.B.z, amp = 0.62 * sm(0.985, 1.25, over) * Math.min(1, 1.6 / Math.sqrt(st.B.n / 4)), n = st.B.n, sh = clamp(hoop(st.v.z) / STEEL.sy, 0, 1.2), sq = 1 - 0.02 * Math.min(1, sh), xw = (x) => (Lf > LS ? Math.cos((PI * x) / Lf) : Math.sin((PI * (x + LS / 2 - ((LS / 2) % Lf) + 40 * Lf)) / Lf)), W = (x, a) => amp * xw(x) * Math.cos(n * a), X = (u) => (u - 0.5) * LS, A = (w) => lerp(A0, A1, w), pt = (u, w, d) => { const x = X(u), a = A(w), r = (HULL.R * sq + W(x, a) - d) * k; return [x * k, r * Math.sin(a), r * Math.cos(a)]; };
            const col = (u, w) => { const e = sh + (amp > 0 ? 0.6 * Math.abs(W(X(u), A(w))) : 0); return e < 1 ? S.cmap.seq(0.1 + 0.62 * e).lerp(new TH.Color('#c9cdd1'), 0.35 * (1 - e)) : new TH.Color('#c23a28'); };
            st.skin.update((u, w) => pt(u, w, 0), col); st.inn.update((u, w) => pt(u, w, 0.09), col); st.e1.update((u, w) => pt(u, 0, 0.09 * w)); st.e2.update((u, w) => pt(u, 1, 0.09 * w)); st.r1.update((u, w) => pt(0, w, 0.09 * u)); st.r2.update((u, w) => pt(1, w, 0.09 * u));
            st.frG.clear(); st.frG.scale.set(1, sq, sq); const xs = []; if (Lf <= LS) for (let x = -LS / 2 + ((LS / 2) % Lf); x <= LS / 2 + 1e-6; x += Lf) if (Math.abs(x) < LS / 2 - 0.05) xs.push(x); if (Lf <= LS) { const im = new TH.InstancedMesh(st.fg, st.frM, Math.max(1, xs.length)), mx = new TH.Matrix4(); im.count = xs.length; xs.forEach((x, i) => im.setMatrixAt(i, mx.makeTranslation(x * k, 0, 0))); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; st.frG.add(im); } st.nf = xs.length;
            const len = 0.12 + 0.75 * clamp(st.v.z / 900, 0, 1); st.arr.forEach((q, i) => { const x = (-1 + (i % 3)) * 2.6 * k, a = lerp(A0 + 0.25, A1 - 0.2, Math.floor(i / 3) / 4), r = HULL.R * k + 0.05; q.set([x, (r + len) * Math.sin(a), (r + len) * Math.cos(a)], [0, -len * Math.sin(a), -len * Math.cos(a)]); q.visible = st.v.z > 5; });
            const fx = xs.length ? xs[Math.min(1, xs.length - 1)] * k : 0; st.lf.show(xs.length > 0 && Math.round(st.v.view) === 1); const a = 1.27 * PI; st.lf.set([-2.25, -0.5, -0.95]); st.lf.point([fx, (HULL.R - 0.4) * k * Math.sin(a), (HULL.R - 0.4) * k * Math.cos(a)]);
          };
        },
        update(S) {
          const w = Math.round(st.v.view); if (st.lv !== w) { st.lv = w; st.boat.visible = st.up.visible = st.dn.visible = st.hz.visible = w === 0; st.ring.visible = w === 1; st.lb.show(w === 0); st.lg.show(w === 0); st.lf.show(w === 1); S.look(cam[0], cam[1], true); }
          if (w === 1) { st.build(); return S.invalidate(); }
          const t = st.th; st.boat.rotation.y = t; const b = 4 * st.v.BG * K3, B0 = [0, -0.1, 0.05], rot = ([x, y, z]) => [x * Math.cos(t) + z * Math.sin(t), y, -x * Math.sin(t) + z * Math.cos(t)]; st.Bm.at(B0); const sx = (st.v.w * 44 * 4 * K3) / (M0 / 1000), G0 = [sx, -0.1, B0[2] - b]; st.Gm.at(G0); const Bw = rot(B0), Gw = rot(G0); st.up.set(Bw, [0, 0, 0.85]); st.dn.set(Gw, [0, 0, -0.85]); st.lb.set([Bw[0] + 0.08, Bw[1], Bw[2] + 0.06]); st.lg.set([Gw[0] + 0.08, Gw[1], Gw[2] - 0.1]);
          st.tw.forEach((q, i) => { const f2 = clamp(0.5 + (i === 0 ? 1 : -1) * st.v.w / 17, 0.02, 0.98); q.m.scale.z = f2 * q.h; q.m.position.z = q.z0 + (f2 * q.h) / 2; }); S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren(); if (view === 0) { const f2 = L.fig(st.v3, { x: [-40, 40], y: [-26, 26], equal: true, axes: false, grid: false, maxH: 340 }), c = Math.cos(th), q = Math.sin(th), R = (x, z) => [x * c + z * q, -x * q + z * c], xs = L.seq(141, (i) => -35 + i * 0.5); f2.hline(0, { c: 'muted' }); f2.poly([...xs.map((x) => R(x, ro(x))), ...xs.slice().reverse().map((x) => R(x, -ro(x)))], { c: 'c1', fo: 0.25, w: 2 }); f2.poly([[4, 4], [5, 7.8], [13.6, 7.8], [14.2, 4]].map(([a, b]) => R(a, b)), { c: 'c1', fo: 0.25, w: 2 }); }
          else { const f2 = L.fig(st.v3, { x: [-6, 6], y: [-5.4, 5.4], equal: true, axes: false, grid: false, maxH: 340 }), am = dead && byB ? 0.5 : 0; f2.poly(L.sample(0, TAU, 240, (a) => { const r = 4 + am * Math.cos(B.n * a); return [r * Math.cos(a), r * Math.sin(a)]; }), { c: dead ? 'c2' : 'c1', fo: 0.08, w: 5 }); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, l = 0.3 + v.z / 900; f2.arrow([(4.3 + l) * Math.cos(a), (4.3 + l) * Math.sin(a)], [4.3 * Math.cos(a), 4.3 * Math.sin(a)], { c: 'c1', w: 1.8 }); } }
        },
      });
    },
  };
})();
