'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, C0 = 299792458, clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * Cavity: a closed metal box a x b x d supports standing waves with whole numbers of half-wavelengths along each side,
   * f = (c/2) sqrt((m/a)^2 + (n/b)^2 + (p/d)^2). On a horizontal plane the heating of a thin load follows
   * sin^2(m pi x/a) sin^2(n pi y/b). A turntable replaces the pattern by its average round each circle.
   * Water: Debye relaxation eps = eps_inf + (eps_s - eps_inf)/(1 + i w tau); absorbed power density 2 pi f eps0 eps'' E^2;
   * penetration depth (power falls to 1/e) = lambda0 / (2 pi sqrt(2 eps' (sqrt(1 + tan^2) - 1))).
   * Magnetron: electrons leave a hot cathode of radius ra towards an anode of radius rb across a voltage V, in a magnetic
   * field B along the axis. Above the Hull cut-off B_c = sqrt(8 m V / e) / (rb (1 - ra^2/rb^2)) they curve back and miss.
   */
  const BOX = { a: 0.33, b: 0.33, d: 0.21 }, F0 = 2.45e9;
  const modeFreq = (m, n, p, B = BOX) => (C0 / 2) * Math.hypot(m / B.a, n / B.b, p / B.d);
  function modesNear(f0 = F0, span = 0.06e9) { const out = []; for (let m = 0; m <= 8; m++) for (let n = 0; n <= 8; n++) for (let p = 0; p <= 6; p++) { if ((m === 0) + (n === 0) + (p === 0) > 1) continue; const f = modeFreq(m, n, p); if (Math.abs(f - f0) <= span) out.push({ m, n, p, f }); } return out.sort((x, y) => Math.abs(x.f - f0) - Math.abs(y.f - f0)); }
  const MODES = [[3, 3, 2], [2, 5, 0], [1, 5, 1], [2, 4, 2], [5, 2, 0]];
  const heat = (x, y, m, n) => Math.sin((m * PI * x) / BOX.a) ** 2 * Math.sin((n * PI * y) / BOX.b) ** 2;       // 0..1
  function ringAverage(r, m, n) { let s = 0; const N = 180; for (let i = 0; i < N; i++) { const t = (i / N) * TAU; s += heat(BOX.a / 2 + r * Math.cos(t), BOX.b / 2 + r * Math.sin(t), m, n); } return s / N; }
  function uniformity(m, n, turn, R = 0.13) { let lo = Infinity, hi = 0; if (turn) { for (let r = 0; r <= R; r += R / 40) { const v = ringAverage(r, m, n); lo = Math.min(lo, v); hi = Math.max(hi, v); } } else for (let i = 0; i <= 60; i++) for (let j = 0; j <= 60; j++) { const x = BOX.a / 2 - R + (2 * R * i) / 60, y = BOX.b / 2 - R + (2 * R * j) / 60; if (Math.hypot(x - BOX.a / 2, y - BOX.b / 2) > R) continue; const v = heat(x, y, m, n); lo = Math.min(lo, v); hi = Math.max(hi, v); } return { lo, hi, ratio: lo / hi }; }
  const water = (Tc) => ({ es: 87.74 - 0.4008 * Tc + 9.398e-4 * Tc * Tc - 1.41e-6 * Tc ** 3, einf: 5.2, tau: 8.3e-12 * Math.exp(1900 * (1 / (Tc + 273.15) - 1 / 298.15)) });   // 8.3 ps at 25 C, about 3 ps at 80 C
  function eps(f, Tc = 25) { const w = water(Tc), x = TAU * f * w.tau, de = w.es - w.einf; return { re: w.einf + de / (1 + x * x), im: (de * x) / (1 + x * x) }; }
  const depth = (er, ei, f) => { const t = ei / er; return (C0 / f) / (TAU * Math.sqrt(2 * er * (Math.sqrt(1 + t * t) - 1))); };
  const ICE = { re: 3.2, im: 0.003 };
  const heatTime = (grams, dT, watts, eff = 0.9) => (grams * 4.186 * dT) / (watts * eff);
  const ME = 9.109e-31, QE = 1.602e-19, TUBE = { ra: 0.002, rb: 0.0045 };
  const hullB = (V, t = TUBE) => Math.sqrt((8 * ME * V) / QE) / (t.rb * (1 - (t.ra / t.rb) ** 2));
  function orbit(V, B, t = TUBE, steps = 6000) {       // planar motion in the radial field of a cylindrical diode and uniform axial B
    const k = V / Math.log(t.rb / t.ra), wc = (QE * B) / ME, dt = (TAU / Math.max(wc, 1e9)) / 400, pts = []; let x = t.ra, y = 0, vx = 0, vy = 0, rmax = t.ra, hit = false;
    for (let i = 0; i < steps; i++) { const r = Math.hypot(x, y), Er = -k / r, ax = (-QE / ME) * (Er * x / r) - wc * vy * -1 * -1, ay = (-QE / ME) * (Er * y / r) + wc * vx * -1 * -1;
      vx += (ax) * dt; vy += (ay) * dt; x += vx * dt; y += vy * dt; const rr = Math.hypot(x, y); rmax = Math.max(rmax, rr); if (i % 6 === 0) pts.push([x, y]); if (rr >= t.rb) { hit = true; pts.push([x, y]); break; } if (rr < t.ra) break; }
    return { pts, rmax, hit };
  }
  const M = { BOX, F0, modeFreq, modesNear, MODES, heat, ringAverage, uniformity, water, eps, depth, ICE, heatTime, hullB, orbit, TUBE, ME, QE };
  (window.LabModels = window.LabModels || {})['microwave-ovens'] = M;

  /* ---------------- geometry workshop: creased normals, rounded boxes, turned parts, and one mesh per material ---------------- */
  function shop(S, root) {
    const TH = S.THREE, bins = new Map(), D2 = PI / 180;
    // normals averaged only across edges flatter than `deg`, so rounds are smooth and corners stay crisp
    const crease = (geo, deg = 35) => {
      const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position.array, n = p.length / 3, F = new Float32Array(n), A = new Float32Array(n / 3), out = new Float32Array(n * 3), at = new Map(), keys = new Array(n), c = Math.cos(deg * D2);
      for (let i = 0; i < n; i += 3) {
        const a = 3 * i, ux = p[a + 3] - p[a], uy = p[a + 4] - p[a + 1], uz = p[a + 5] - p[a + 2], vx = p[a + 6] - p[a], vy = p[a + 7] - p[a + 1], vz = p[a + 8] - p[a + 2];
        const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1; A[i / 3] = l; F[i] = x / l; F[i + 1] = y / l; F[i + 2] = z / l;
      }
      for (let i = 0; i < n; i++) { const k = keys[i] = `${Math.round(p[3 * i] * 2e4)},${Math.round(p[3 * i + 1] * 2e4)},${Math.round(p[3 * i + 2] * 2e4)}`; const q = at.get(k); if (q) q.push(i - (i % 3)); else at.set(k, [i - (i % 3)]); }
      for (let i = 0; i < n; i++) { const f = i - (i % 3); let x = 0, y = 0, z = 0; for (const j of at.get(keys[i])) if (F[j] * F[f] + F[j + 1] * F[f + 1] + F[j + 2] * F[f + 2] > c) { const w = A[j / 3]; x += w * F[j]; y += w * F[j + 1]; z += w * F[j + 2]; } const l = Math.hypot(x, y, z) || 1; out[3 * i] = x / l; out[3 * i + 1] = y / l; out[3 * i + 2] = z / l; }
      g.setAttribute('normal', new TH.BufferAttribute(out, 3)); return g;
    };
    // outline of a w x h rectangle with corner radius r, centered at (x, y); o.hole adds holes made the same way
    const path = (P, w, h, r, x = 0, y = 0) => { const a = w / 2, b = h / 2; r = Math.max(1e-4, Math.min(r, a, b)); P.moveTo(x - a + r, y - b); P.lineTo(x + a - r, y - b); P.absarc(x + a - r, y - b + r, r, -PI / 2, 0); P.lineTo(x + a, y + b - r); P.absarc(x + a - r, y + b - r, r, 0, PI / 2); P.lineTo(x - a + r, y + b); P.absarc(x - a + r, y + b - r, r, PI / 2, PI); P.lineTo(x - a, y - b + r); P.absarc(x - a + r, y - b + r, r, PI, 1.5 * PI); return P; };
    const rr = (w, h, r = 0.05, x = 0, y = 0) => path(new TH.Shape(), w, h, r, x, y);
    const hole = (sh, w, h, r = 0.05, x = 0, y = 0) => { sh.holes.push(path(new TH.Path(), w, h, r, x, y)); return sh; };
    const bore = (sh, r, x = 0, y = 0) => { const p = new TH.Path(); p.absarc(x, y, r, 0, TAU, true); sh.holes.push(p); return sh; };
    // a flat shape given thickness along z, from 0 to t, with a small rounded edge
    const slab = (sh, t, bev = 0.008, seg = 10) => { const b = Math.min(bev, t * 0.45); const g = new TH.ExtrudeGeometry(sh, { depth: t - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 2, curveSegments: seg }); g.translate(0, 0, b); return crease(g); };
    // a box w (x) by d (y) by h (z), centered, with rounded upright edges and softened rims
    const rbox = (w, d, h, r = 0.03, bev = 0.01) => { const g = slab(rr(w, d, r), h, bev, 6); g.translate(0, 0, -h / 2); return g; };
    // a turned part about the z axis from a [radius, z] profile
    const turn = (pts, seg = 64, deg = 35) => crease(new TH.LatheGeometry(pts.map(([r, z]) => new TH.Vector2(Math.max(r, 1e-5), z)), seg).rotateX(PI / 2), deg);
    const rod = (r, h, seg = 32, ch = Math.min(0.012, r * 0.2)) => turn([[0, -h / 2], [r - ch, -h / 2], [r, -h / 2 + ch], [r, h / 2 - ch], [r - ch, h / 2], [0, h / 2]], seg);
    const tube = (r1, r0, h, seg = 48, ch = 0.006) => turn([[r0, -h / 2], [r1 - ch, -h / 2], [r1, -h / 2 + ch], [r1, h / 2 - ch], [r1 - ch, h / 2], [r0, h / 2], [r0, -h / 2]], seg);
    const wire = (pts, r = 0.02, o = {}) => new TH.TubeGeometry(new TH.CatmullRomCurve3(pts.map((p) => new TH.Vector3(...p)), !!o.closed, 'centripetal'), o.n ?? pts.length * 10, r, o.k ?? 8, !!o.closed);
    // collect geometry by parent and material; done() makes one mesh of each
    const put = (mat, geo, at = [0, 0, 0], rot, par = root) => {
      const g = geo.index ? geo.toNonIndexed() : geo.clone(); if (rot) g.applyMatrix4(new TH.Matrix4().makeRotationFromEuler(new TH.Euler(...rot))); g.translate(...at);
      let m = bins.get(par); if (!m) bins.set(par, (m = new Map())); if (!m.has(mat)) m.set(mat, []); m.get(mat).push(g); return g;
    };
    const done = () => {
      const made = []; for (const [par, m] of bins) for (const [mat, list] of m) {
        const n = list.reduce((s, g) => s + g.attributes.position.count, 0), geo = new TH.BufferGeometry();
        for (const [k, w] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = new Float32Array(n * w); let o = 0; for (const g of list) { if (g.attributes[k]) a.set(g.attributes[k].array, o); o += g.attributes.position.count * w; } geo.setAttribute(k, new TH.BufferAttribute(a, w)); }
        const mesh = new TH.Mesh(geo, mat); mesh.castShadow = (mat.opacity ?? 1) >= 0.6 && !(mat.transmission > 0.5); mesh.receiveShadow = true; par.add(mesh); made.push(mesh); list.length = 0;
      }
      bins.clear(); return made;
    };
    return { TH, crease, rr, hole, bore, slab, rbox, turn, rod, tube, wire, put, done };
  }
  // names of parts inside a case go away while the case is between them and the eye: items are [label, point], boxes [x0, y0, z0, x1, y1, z1]
  function veil(S, items, boxes) {
    const TH = S.THREE, B = boxes.map((b) => new TH.Box3(new TH.Vector3(b[0], b[1], b[2]), new TH.Vector3(b[3], b[4], b[5]))), ray = new TH.Ray(), hit = new TH.Vector3();
    const go = () => { for (const [it, p] of items) { ray.origin.set(...p); ray.direction.copy(S.camera.position).sub(ray.origin).normalize(); it.show(!B.some((b) => ray.intersectBox(b, hit))); } };
    S.controls.addEventListener('change', go); go();
  }
  /* ================= 1. the cavity: hot and cold spots (3D) ================= */
  // heat scale of a thermal camera: dark violet (nothing) through red and orange to pale yellow (the hottest spot)
  const HEAT = [[24, 13, 58], [84, 24, 104], [158, 40, 100], [214, 72, 66], [245, 137, 34], [250, 203, 62], [253, 246, 190]];
  const heatRGB = (v) => { const t = clamp(v, 0, 1) * (HEAT.length - 1), i = Math.min(HEAT.length - 2, Math.floor(t)), k = t - i; return HEAT[i].map((c, j) => c + (HEAT[i + 1][j] - c) * k); };
  const PLATE = 0.13;                                                       // radius of the food layer, m
  function buildOven(S) {
    const root = new S.THREE.Group(), W = shop(S, root), { TH, rr, hole, bore, slab, rbox, turn, rod, tube, wire, put } = W;
    const K = 10, a = BOX.a * K, b = BOX.b * K, d = BOX.d * K, z0 = 0.35, top = z0 + d, XZ = [PI / 2, 0, 0], YZ = [0, PI / 2, PI / 2];     // 1 unit = 100 mm
    const M3 = {
      enamel: S.mat('#e3e4e0', { rough: 0.34, coat: 0.5 }), shell: S.mat('#8e959c', { metal: 0.5, rough: 0.45, coat: 0.2 }), cut: S.mat('#b6563f', { rough: 0.6, coat: 0.1 }),
      zinc: S.mat('#c6cbd0', { metal: 0.9, rough: 0.34, coat: 0.1 }), alu: S.mat('#d6dade', { metal: 0.92, rough: 0.3, coat: 0.1 }), ferrite: S.mat('#2c2d31', { rough: 0.72, coat: 0 }),
      copper: S.mat('#c8713a', { metal: 0.9, rough: 0.28, coat: 0.2 }), lac: S.mat('#a9481d', { metal: 0.45, rough: 0.34, coat: 0.7 }), fine: S.mat('#7f3418', { metal: 0.3, rough: 0.45, coat: 0.5 }), iron: S.mat('#6d7177', { metal: 0.75, rough: 0.5, coat: 0.1 }),
      gloss: S.mat('#17181b', { rough: 0.22, coat: 0.9 }), black: S.mat('#26282c', { rough: 0.5, coat: 0.2 }), gray: S.mat('#c9ccce', { rough: 0.42, coat: 0.35 }), rubber: S.mat('#1c1c1d', { rough: 0.85, coat: 0 }),
      nylon: S.mat('#f1efe8', { rough: 0.45, coat: 0.3 }), clay: S.mat('#ecd3c6', { rough: 0.55, coat: 0.2 }), brass: S.mat('#c9a24a', { metal: 0.9, rough: 0.35 }), pcb: S.mat('#1f6a45', { rough: 0.4 }), red: S.mat('#b3261e', { rough: 0.4 }), white: S.mat('#ecebe6', { rough: 0.45 }),
      glass: S.mat('#dff0f2', { glass: true, rough: 0.03, thickness: 0.06 }),
    };
    // --- case: base pan on rubber feet, left side and back of the painted wrap, all cut level with the cavity's roof
    put(M3.shell, rbox(5.26, 3.72, 0.05, 0.06), [0.7, 0.07, 0.155]);
    for (const x of [-1.6, 3.0]) for (const y of [-1.5, 1.65]) put(M3.rubber, turn([[0, 0], [0.15, 0], [0.17, 0.03], [0.17, 0.13], [0, 0.13]], 28), [x, y, 0]);
    put(M3.shell, rbox(0.03, 3.6, top - 0.18, 0.01, 0.004), [-1.92, 0.1, (top + 0.18) / 2]); put(M3.shell, rbox(5.25, 0.03, top - 0.18, 0.01, 0.004), [0.7, 1.89, (top + 0.18) / 2]);
    const rim = (x0, y0, x1, y1, t = 0.05) => put(M3.cut, rbox(Math.abs(x1 - x0) + t, Math.abs(y1 - y0) + t, 0.03, 0.012, 0.006), [(x0 + x1) / 2, (y0 + y1) / 2, top + 0.008]);
    rim(-1.92, -1.68, -1.92, 1.89); rim(-1.9, 1.89, 3.3, 1.89);
    // --- cavity: enameled steel, roof removed; the front half of the right wall is cut down so that the plate can be seen
    put(M3.enamel, rbox(a + 0.04, b + 0.02, 0.03, 0.01, 0.004), [0, 0, z0 - 0.02]);
    put(M3.enamel, rbox(0.03, b, d, 0.004, 0.002), [-a / 2 - 0.015, 0, z0 + d / 2]); put(M3.enamel, rbox(a + 0.06, 0.03, d, 0.004, 0.002), [0, b / 2 + 0.015, z0 + d / 2]);
    put(M3.enamel, slab(rr(a - 0.5, d - 0.5, 0.18), 0.03, 0.014, 12), [0, b / 2 + 0.002, z0 + d / 2], XZ);                                      // stiffening panels pressed into the back and left walls
    put(M3.enamel, slab(rr(b - 0.9, d - 0.5, 0.18), 0.03, 0.014, 12), [-a / 2 - 0.004, 0.2, z0 + d / 2], YZ);
    const cutLine = [[-1.65, 0.62], [-1.2, 0.66], [-0.85, 0.82], [-0.62, 1.2], [-0.5, 1.75], [-0.42, 2.2], [-0.4, top]], crv = new TH.CatmullRomCurve3(cutLine.map(([y, z]) => new TH.Vector3(0, y, z)), false, 'centripetal').getPoints(60);
    { const sh = new TH.Shape(); sh.moveTo(b / 2, z0); sh.lineTo(b / 2, top); for (const p of [...crv].reverse()) sh.lineTo(p.y, p.z); sh.lineTo(-b / 2, z0); sh.closePath(); hole(sh, 0.44, 0.64, 0.05, 0.2, 1.9);
      put(M3.enamel, slab(sh, 0.03, 0.002, 6), [a / 2, 0, 0], YZ); put(M3.cut, wire(crv.map((p) => [a / 2 + 0.015, p.y, p.z]), 0.024, { n: 90, k: 8 })); rim(a / 2 + 0.015, -0.4, a / 2 + 0.015, b / 2); }
    rim(-a / 2 - 0.015, -b / 2, -a / 2 - 0.015, b / 2 + 0.015); rim(-a / 2, b / 2 + 0.015, a / 2, b / 2 + 0.015);
    // front frame that the door closes against, and rows of ventilation holes in the left wall
    { const fr = rr(3.72, 0.2, 0.02, 0, 0.26); put(M3.enamel, slab(fr, 0.04, 0.012), [0, -b / 2, 0], XZ); put(M3.enamel, slab(rr(0.2, d + 0.1, 0.02, -1.76, z0 + d / 2 - 0.05), 0.04, 0.012), [0, -b / 2, 0], XZ); }
    { const g = new TH.CylinderGeometry(0.03, 0.03, 0.012, 14).rotateZ(PI / 2); for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) put(M3.black, g, [-a / 2 + 0.027, 0.62 + i * 0.09 + (j % 2) * 0.045, 1.55 + j * 0.085]); }
    // --- turntable: motor coupling, roller ring with three wheels, glass tray with a raised rim
    const table = new TH.Group(); table.position.z = z0; root.add(table);
    put(M3.nylon, turn([[0, 0], [0.14, 0], [0.16, 0.03], [0.16, 0.08], [0.1, 0.13], [0, 0.13]], 36), [0, 0, 0], undefined, table);
    for (let i = 0; i < 3; i++) { const t = (i / 3) * TAU; put(M3.nylon, rbox(0.8, 0.09, 0.05, 0.03), [0.52 * Math.cos(t), 0.52 * Math.sin(t), 0.075], [0, 0, t], table); put(M3.gray, rod(0.075, 0.09, 24), [1.0 * Math.cos(t), 1.0 * Math.sin(t), 0.078], [0, PI / 2, t], table); }
    put(M3.nylon, new TH.TorusGeometry(0.92, 0.035, 12, 96), [0, 0, 0.08], undefined, table);
    const tray = new TH.Mesh(turn([[0, 0.155], [1.3, 0.155], [1.38, 0.175], [1.47, 0.27], [1.505, 0.285], [1.52, 0.27], [1.5, 0.245], [1.41, 0.145], [1.33, 0.118], [0, 0.118]], 128), M3.glass); tray.castShadow = true; table.add(tray);
    // --- the thin layer of food: a polar grid colored by the heat it has collected
    const nr = 44, nt = 132, R = PLATE * K, zf = 0.235, FN = (nr + 1) * nt, fp = new Float32Array((FN + 2 * nt) * 3), fc = new Float32Array((FN + 2 * nt) * 3), idx = [];
    for (let i = 0; i <= nr; i++) for (let j = 0; j < nt; j++) { const r = (R * i) / nr, t = (j / nt) * TAU, x = r * Math.cos(t), y = r * Math.sin(t), e = clamp((R - r) / 0.09, 0, 1), k = 3 * (i * nt + j); fp[k] = x; fp[k + 1] = y; fp[k + 2] = zf - 0.045 * (1 - Math.sqrt(1 - (1 - e) ** 2)) + 0.012 * S.noise.fbm3(x * 5 + 9, y * 5 + 4, 1, 3); }
    for (let q = 0; q < 2; q++) for (let j = 0; j < nt; j++) { const t = (j / nt) * TAU, k = 3 * (FN + q * nt + j), r = q ? R - 0.02 : R + 0.004; fp[k] = r * Math.cos(t); fp[k + 1] = r * Math.sin(t); fp[k + 2] = q ? 0.157 : 0.19; }
    for (let i = 0; i < nr + 2; i++) for (let j = 0; j < nt; j++) { const p = i * nt + j, q = i * nt + ((j + 1) % nt), s = p + nt, u = q + nt; idx.push(p, s, q, q, s, u); }
    const fg = new TH.BufferGeometry(); fg.setIndex(idx); fg.setAttribute('position', new TH.BufferAttribute(fp, 3)); fg.setAttribute('color', new TH.BufferAttribute(fc, 3)); fg.computeVertexNormals();
    const food = new TH.Mesh(fg, S.mat('#ffffff', { vertexColors: true, rough: 0.62, coat: 0.12, coatRough: 0.5 })); food.castShadow = food.receiveShadow = true; table.add(food);
    const lut = Array.from({ length: 256 }, (_, i) => { const c = heatRGB(i / 255); return new TH.Color().setRGB(c[0] / 255, c[1] / 255, c[2] / 255, TH.SRGBColorSpace); }), acc = new Float32Array(FN); let wt = 0;
    const reset = () => { acc.fill(0); wt = 0; };
    // add the heating at table angle `ang` with weight w, then color by the running mean
    const heatUp = (m, n, ang, w) => { const ca = Math.cos(ang), sa = Math.sin(ang), mx = (m * PI) / a, ny = (n * PI) / b; for (let k = 0; k < FN; k++) { const x = fp[3 * k], y = fp[3 * k + 1], s = Math.sin(mx * (a / 2 + x * ca - y * sa)), q = Math.sin(ny * (b / 2 + x * sa + y * ca)); acc[k] += w * s * s * q * q; } wt += w; };
    const paint = () => { for (let k = 0; k < FN + 2 * nt; k++) { const c = lut[Math.round(255 * clamp(acc[Math.min(k, FN - nt + ((k - FN + 2 * nt) % nt))] / wt, 0, 1))]; fc[3 * k] = c.r; fc[3 * k + 1] = c.g; fc[3 * k + 2] = c.b; } fg.attributes.color.needsUpdate = true; S.invalidate(); };
    // --- the field pattern at plate level, lifted out of the open top of the box
    const zw = top + 0.62, NW = 72, wg = new TH.PlaneGeometry(a, b, NW, NW), wc = new Float32Array(wg.attributes.position.count * 4); wg.setAttribute('color', new TH.BufferAttribute(wc, 4));
    const wm = S.mat('#ffffff', { vertexColors: true, rough: 0.35, coat: 0.5, opacity: 0.999, depthWrite: true }); const wave = new TH.Mesh(wg, wm); wave.position.z = zw; wave.castShadow = false; root.add(wave);
    const cp = S.colour('pos'), cn = S.colour('neg');
    const setWave = (m, n, c0) => { const p = wg.attributes.position; for (let i = 0; i < p.count; i++) { const e = Math.sin((m * PI * (p.getX(i) + a / 2)) / a) * Math.sin((n * PI * (p.getY(i) + b / 2)) / b), v = e * c0, s = Math.abs(e), c = v >= 0 ? cp : cn; p.setZ(i, 0.26 * v); wc[4 * i] = c.r; wc[4 * i + 1] = c.g; wc[4 * i + 2] = c.b; wc[4 * i + 3] = 0.1 + 0.8 * Math.abs(v) ** 0.7 * (0.35 + 0.65 * s); } p.needsUpdate = true; wg.attributes.color.needsUpdate = true; wg.computeVertexNormals(); };
    { const c = [[-a / 2, -b / 2], [a / 2, -b / 2], [a / 2, b / 2], [-a / 2, b / 2]]; root.add(S.lines([...c.map(([x, y], i) => [[x, y, zw], [...c[(i + 1) % 4], zw]]), ...c.map(([x, y], i) => [[x, y, i === 1 ? 0.62 : top], [x, y, zw]])], { c: 'muted', opacity: 0.55, w: 1.2, add: false })); }
    // --- magnetron on the waveguide: its axis runs along x, the antenna reaches into the duct
    const mag = new TH.Group(); mag.matrixAutoUpdate = false; mag.matrix.makeBasis(new TH.Vector3(0, 0, 1), new TH.Vector3(0, 1, 0), new TH.Vector3(-1, 0, 0)).setPosition(2.54, 0.95, 1.88); root.add(mag);
    for (const z of [-0.36, 0.33]) put(M3.zinc, slab(bore(rr(0.86, 0.8, 0.05), 0.15), 0.03, 0.008, 20), [0, 0, z], undefined, mag);                        // steel yoke: two end plates, two sides
    for (const x of [-0.43, 0.4]) put(M3.zinc, rbox(0.03, 0.8, 0.7, 0.006, 0.004), [x + 0.015, 0, 0], undefined, mag);
    for (const z of [-0.255, 0.255]) put(M3.ferrite, tube(0.29, 0.11, 0.135, 48, 0.014), [0, 0, z], undefined, mag);                                          // ring magnets
    put(M3.copper, tube(0.2, 0.12, 0.36, 48), [0, 0, 0], undefined, mag);
    for (let i = 0; i < 6; i++) put(M3.alu, slab(bore(rr(0.78, 0.74, 0.03), 0.2), 0.013, 0.004, 20), [0, 0, -0.17 + i * 0.066], undefined, mag);              // cooling fins
    put(M3.brass, new TH.TorusGeometry(0.165, 0.026, 12, 48), [0, 0, 0.375], undefined, mag); put(M3.clay, turn([[0, 0.36], [0.095, 0.36], [0.095, 0.5], [0.075, 0.52], [0, 0.52]], 36), [0, 0, 0], undefined, mag); put(M3.alu, turn([[0, 0.5], [0.085, 0.5], [0.09, 0.51], [0.09, 0.66], [0.07, 0.7], [0, 0.71]], 36), [0, 0, 0], undefined, mag);
    put(M3.zinc, rbox(0.56, 0.6, 0.3, 0.04, 0.014), [0, 0, -0.52], undefined, mag); put(M3.nylon, rbox(0.2, 0.26, 0.1, 0.02), [0.06, -0.36, -0.52], undefined, mag); for (const y of [-0.05, 0.05]) put(M3.brass, rbox(0.06, 0.1, 0.012, 0.004, 0.002), [0.06 + y, -0.42, -0.52], undefined, mag);
    // waveguide: a flat duct along the wall, its top removed; the opening into the cavity is at its near end
    { const x0 = a / 2 + 0.03, x1 = x0 + 0.44, y0 = -0.1, y1 = 1.42, zb = 1.45, zt = 2.31, t = 0.025;
      put(M3.zinc, rbox(x1 - x0, y1 - y0, t, 0.01, 0.004), [(x0 + x1) / 2, (y0 + y1) / 2, zb]); put(M3.zinc, slab(bore(rr(y1 - y0, zt - zb, 0.01, (y0 + y1) / 2, (zb + zt) / 2), 0.15, 0.95, 1.88), t, 0.004, 24), [x1 - t, 0, 0], YZ);
      for (const y of [y0, y1]) put(M3.zinc, rbox(x1 - x0, t, zt - zb, 0.008, 0.004), [(x0 + x1) / 2, y, (zb + zt) / 2]);
      const e = (xa, ya, xb, yb) => put(M3.cut, rbox(Math.abs(xb - xa) + 0.04, Math.abs(yb - ya) + 0.04, 0.026, 0.01, 0.005), [(xa + xb) / 2, (ya + yb) / 2, zt + 0.008]); e(x0, y0, x1, y0); e(x0, y1, x1, y1); e(x1 - t / 2, y0, x1 - t / 2, y1);
      put(M3.nylon, rbox(0.012, 0.56, 0.74, 0.004, 0.002), [a / 2 - 0.012, 0.2, 1.9]); }                                                                         // mica sheet over the opening, cavity side
    // --- high-voltage transformer: a stack of E-I steel laminations, enameled primary below, fine secondary above
    const tr = new TH.Group(); tr.position.set(2.5, 0.72, 0.18); root.add(tr);
    { const sh = hole(hole(rr(1.1, 0.92, 0.015, 0, 0.46), 0.19, 0.56, 0.01, -0.275, 0.46), 0.19, 0.56, 0.01, 0.275, 0.46), g = slab(sh, 0.026, 0.004, 2); for (let i = 0; i < 20; i++) put(M3.iron, g, [-0.31 + i * 0.031, 0, 0.03], YZ, tr);
      put(M3.zinc, rbox(0.72, 1.3, 0.03, 0.03), [0, 0, 0.015], undefined, tr);
      const loop = (w, h, r) => { const p = path3(w, h, r); return p; }, path3 = (w, h, r) => { const s = rr(w, h, r).getPoints(8); return s.slice(0, -1); };
      for (let k = 0; k < 7; k++) for (let q = 0; q < 2; q++) { const o = 0.05 + q * 0.055, pts = loop(0.62 + 2 * o, 0.36 + 2 * o, o + 0.03).map((p) => [p.x, p.y, 0.245 + k * 0.036]); put(M3.lac, wire(pts, 0.0185, { closed: true, n: 72, k: 7 }), [0, 0, 0], undefined, tr); }
      const sec = hole(rr(0.62 + 0.34, 0.36 + 0.34, 0.15), 0.62, 0.36, 0.03); put(M3.fine, slab(sec, 0.21, 0.02, 10), [0, 0, 0.545], undefined, tr); put(M3.white, slab(hole(rr(0.99, 0.72, 0.16), 0.63, 0.37, 0.03), 0.018, 0.004, 10), [0, 0, 0.518], undefined, tr);
      for (const y of [-0.12, 0.12]) put(M3.brass, rbox(0.012, 0.06, 0.14, 0.003, 0.002), [0.47, y, 0.8], undefined, tr); }
    // --- capacitor strapped to the base, fan with its shroud at the back, control board behind the panel
    { const c = [2.5, -0.78, 0.42]; put(M3.alu, slab(rr(0.58, 0.36, 0.18), 1.02, 0.02, 16), [c[0], c[1] + 0.5, c[2]], XZ); put(M3.black, slab(rr(0.5, 0.28, 0.14), 0.03, 0.008, 16), [c[0], c[1] - 0.52, c[2]], XZ); for (const x of [-0.12, 0.12]) { put(M3.brass, rbox(0.07, 0.13, 0.014, 0.004, 0.002), [c[0] + x, c[1] - 0.6, c[2]]); put(M3.white, rod(0.05, 0.04, 20), [c[0] + x, c[1] - 0.56, c[2]], XZ); }
      put(M3.zinc, slab(hole(rr(0.62, 0.4, 0.2), 0.585, 0.365, 0.18), 0.12, 0.004, 16), [c[0], c[1] + 0.06, c[2]], XZ); }
    const fan = new TH.Group(); fan.position.set(2.5, 1.66, 1.72); root.add(fan);
    put(M3.black, slab(bore(rr(1.24, 1.24, 0.08), 0.54), 0.05, 0.012, 40), [2.5, 1.64, 1.72], XZ); put(M3.black, tube(0.57, 0.535, 0.2, 64), [2.5, 1.66, 1.72], XZ); put(M3.black, turn([[0, -0.08], [0.13, -0.08], [0.16, -0.05], [0.16, 0.1], [0, 0.1]], 36), [0, 0, 0], XZ, fan);
    for (let k = 0; k < 6; k++) { const B = [], n = 10; for (let i = 0; i <= n; i++) for (const s of [0, 1]) { const r = 0.14 + (0.37 * i) / n, an = (k / 6) * TAU + (s - 0.5) * (0.95 - 0.35 * (i / n)), tw = (s - 0.5) * (0.17 - 0.05 * (i / n)); B.push([r * Math.cos(an), tw, r * Math.sin(an)]); } const pos = []; for (let i = 0; i < n; i++) { const q = 2 * i, F = [B[q], B[q + 1], B[q + 2], B[q + 2], B[q + 1], B[q + 3]]; for (const p of F) pos.push(...p); } const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.BufferAttribute(new Float32Array(pos), 3)); put(M3.gray, W.crease(g, 60), [0, 0, 0], undefined, fan); }
    put(M3.iron, rbox(0.5, 0.12, 0.4, 0.02), [2.5, 1.8, 1.62]); for (let k = 0; k < 4; k++) { const t = (k / 4) * TAU + PI / 4; put(M3.black, rbox(0.42, 0.03, 0.035, 0.006), [2.5 + 0.35 * Math.cos(t), 1.72, 1.72 + 0.35 * Math.sin(t)], [0, -t, 0]); }
    { put(M3.pcb, rbox(1.26, 0.03, 1.5, 0.02, 0.004), [2.55, -1.55, 1.5]); put(M3.black, rbox(0.26, 0.2, 0.18, 0.02), [2.95, -1.43, 1.3]); put(M3.black, rbox(0.26, 0.2, 0.18, 0.02), [2.95, -1.43, 1.55]); put(M3.brass, rbox(0.3, 0.22, 0.3, 0.02), [2.3, -1.43, 1.2]); put(M3.black, rod(0.07, 0.26, 24), [2.95, -1.42, 2.0], XZ); put(M3.black, rbox(0.4, 0.04, 0.4, 0.01), [2.4, -1.52, 1.9]); }
    // --- wiring: high-voltage lead to the capacitor, heater leads to the magnetron
    put(M3.red, wire([[2.97, 0.6, 1.05], [3.1, 0.5, 1.1], [3.12, 0.2, 0.9], [2.9, -0.4, 0.62], [2.68, -1.2, 0.62], [2.62, -1.42, 0.44]], 0.024, { n: 70 })); put(M3.red, wire([[2.38, -1.42, 0.44], [2.3, -1.3, 0.75], [2.55, -0.7, 1.05], [2.95, 0.1, 1.5], [3.06, 0.5, 1.94]], 0.024, { n: 70 })); put(M3.white, wire([[2.97, 0.84, 1.05], [3.16, 0.8, 1.2], [3.24, 0.6, 1.4], [3.18, 0.44, 1.75], [3.06, 0.5, 1.9]], 0.02, { n: 60 }));
    // --- control panel: glossy fascia with a printed face
    put(M3.gloss, slab(rr(1.5, 2.36, 0.06), 0.3, 0.025, 8), [2.575, -1.72, 1.36], XZ);
    { const cv = document.createElement('canvas'), w = (cv.width = 512), h = (cv.height = 832), g = cv.getContext('2d'); g.fillStyle = '#17181b'; g.fillRect(0, 0, w, h); const box = (x, y, bw, bh, r, f, s) => { g.beginPath(); g.roundRect(x, y, bw, bh, r); if (f) { g.fillStyle = f; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = 3; g.stroke(); } };
      box(56, 60, 400, 150, 14, '#050a0b', '#33363b'); g.fillStyle = '#6ff3df'; g.font = '600 112px ui-monospace, Menlo, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#3fd8c4'; g.shadowBlur = 18; g.fillText('1:27', 256, 140); g.shadowBlur = 0;
      g.font = '500 44px -apple-system, Helvetica, sans-serif'; ['1', '2', '3', '4', '5', '6', '7', '8', '9', '–', '0', '+'].forEach((t, i) => { const x = 56 + (i % 3) * 138, y = 250 + Math.floor(i / 3) * 96; box(x, y, 124, 78, 14, '#26282d', '#3f434a'); g.fillStyle = '#d9dcdf'; g.fillText(t, x + 62, y + 41); });
      box(56, 660, 192, 104, 18, '#26282d', '#3f434a'); box(264, 660, 192, 104, 18, '#2a6b57', '#4b9a83'); g.fillStyle = '#d9dcdf'; g.fillRect(134, 692, 38, 38); g.beginPath(); g.moveTo(342, 686); g.lineTo(342, 738); g.lineTo(386, 712); g.closePath(); g.fill();
      const t = new TH.CanvasTexture(cv); t.colorSpace = TH.SRGBColorSpace; t.anisotropy = 8; const face = new TH.Mesh(new TH.PlaneGeometry(1.4, 2.275), S.mat('#ffffff', { map: t, rough: 0.28, coat: 0.7 })); face.rotation.x = PI / 2; face.position.set(2.575, -2.0215, 1.36); face.receiveShadow = true; root.add(face); }
    // --- door, swung open: glossy outside, metal screen in the window, and the shallow choke groove round the edge
    const door = new TH.Group(); door.position.set(-1.9, -1.72, 0); door.rotation.z = -100 * PI / 180; root.add(door);
    put(M3.gloss, slab(hole(rr(3.62, 2.36, 0.06), 2.5, 1.42, 0.12), 0.2, 0.025, 10), [1.86, -0.08, 1.36], XZ, door); put(M3.gray, slab(hole(rr(3.46, 2.2, 0.08), 2.46, 1.38, 0.1), 0.09, 0.014, 10), [1.86, 0, 1.36], XZ, door);
    put(M3.black, slab(hole(rr(3.3, 2.04, 0.07), 3.2, 1.94, 0.05), 0.02, 0.004, 8), [1.86, 0.006, 1.36], XZ, door);
    for (const z of [0.75, 2.05]) put(M3.nylon, rbox(0.1, 0.2, 0.09, 0.02), [3.56, 0.08, z], undefined, door);
    put(M3.alu, rod(0.065, 1.7, 28), [3.35, -0.46, 1.36], undefined, door); for (const z of [0.72, 2.08]) put(M3.alu, rod(0.045, 0.2, 20), [3.35, -0.37, z], XZ, door);
    { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'); g.fillStyle = 'rgba(112,116,123,1)'; g.fillRect(0, 0, 128, 128); g.globalCompositeOperation = 'destination-out'; for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) { const x = (i + (j % 2 ? 0.5 : 0)) * 32, y = j * 32; g.beginPath(); g.arc(x, y, 11.5, 0, TAU); g.fill(); } const t = new TH.CanvasTexture(cv); t.colorSpace = TH.SRGBColorSpace; t.wrapS = t.wrapT = TH.RepeatWrapping; t.repeat.set(2.5 / 0.12, 1.42 / 0.12); t.anisotropy = 8;
      const m = S.mat('#ffffff', { map: t, metal: 0.3, rough: 0.6, coat: 0, opacity: 0.999 }); const s = new TH.Mesh(new TH.PlaneGeometry(2.5, 1.42), m); s.rotation.x = PI / 2; s.position.set(1.86, -0.1, 1.36); door.add(s); }
    W.done(); root.position.set(-0.35, 0.6, 0); S.add(root);
    return { root, table, fan, reset, heatUp, paint, setWave, zf, z0, zw, wt: () => wt, at: (x, y, z) => [x + root.position.x, y + root.position.y, z] };
  }
  // y-axis caption set above the frame, so that no curve can run through it
  const PAD = (o = {}) => ({ l: 46, r: 14, t: 32, b: 44, ...o });
  const yTitle = (f, s) => { const t = f.text(f.x[0], f.y[1], s, { anchor: 'start', dx: 0, dy: -11, layer: 'over' }); t.setAttribute('class', 'lab-axlabel lab-ylabel'); return t; };
  D['cavity-modes'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
      if (!st.frame || !st.frame.isConnected) { ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); st.key = L.h('div', '', st.frame); const row = L.h('div', 'lab-row', st.frame); st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row); st.cap3 = L.h('p', 'lab-cap', st.c1); st.g1 = L.h('div', '', st.c1); st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2); st.leg = L.h('div', '', st.frame); st.spot = st.spot ?? { r: 0.07, a: -0.6 }; }
      const [m, n, p] = MODES[v.mode], f = modeFreq(m, n, p), turn = v.turn === 1, u = uniformity(m, n, turn), u0 = uniformity(m, n, false), R = PLATE, sp = st.spot, cx = BOX.a / 2, cy = BOX.b / 2;
      const along = (r) => heat(cx + r * Math.cos(sp.a), cy + r * Math.sin(sp.a), m, n);
      const fresh = !st.q || st.q.m !== m || st.q.n !== n || st.q.turn !== turn; st.q = { m, n, turn };
      L.setText(st.cap1, T(tx`A microwave oven with its door open and its roof cut away. The magnetron, on the right behind the control panel, sends waves along a short metal duct into the steel box, where they reflect and settle into a standing pattern. The rippling sheet is the electric field at the height of the plate, lifted out of the box so that you can see both, and slowed down several billion times. The food is colored by the heat it has collected. ${turn ? 'As the turntable carries it round, the hot spots smear into rings.' : 'With the turntable stopped, the hot spots stay where they are and the cold lines stay cold.'} Drag the gold marker over the food.`, tx`扉を開け、天井を切り取った電子レンジです。右側の操作パネルの奥にあるマグネトロンが、短い金属の管を通して鋼の箱へ波を送り込みます。波は箱の中で反射し、定在波の模様に落ち着きます。波打つ面は皿の高さでの電場で、両方が見えるように箱の上へ持ち上げ、数十億倍ゆっくり動かしています。食品の色は、これまでに受け取った熱を表します。${turn ? 'ターンテーブルが食品を運ぶにつれて、熱い点は輪の形にならされていきます。' : 'ターンテーブルを止めると、熱い点は動かず、冷たい線は冷たいままです。'}金色の印を食品の上でドラッグしてください。`));
      L.setText(st.cap3, T('The heating pattern from above, with the plate (white circle) and the path of the gold marker. The heat goes as the square of the field, so crests and troughs both cook.', '温まり方の模様を上から見た図です。白い円は皿、破線は金色の印の通り道です。熱は電場の 2 乗に比例するので、山も谷も同じように加熱します。'));
      L.setText(st.cap2, T('Heating from the center of the plate out to its rim, along the line through the marker: with the plate stopped (dashed), and averaged over a full turn (solid). Turning evens out everything except the center, which never moves, and any rings the pattern happens to have.', '印を通る線に沿って、皿の中心から縁までの温まり方を示します。破線は皿を止めたとき、実線は 1 回転の平均です。回転は、動かない中心と、模様がたまたまもつ輪を除いて、すべてを均します。'));
      st.key.replaceChildren(); { const k = L.h('div', 'lab-legend', st.key); k.style.cssText = 'display:flex;flex-wrap:nowrap;white-space:nowrap;align-items:center;gap:10px;margin:0 4px 12px;font-size:.82rem;color:var(--lab-muted)'; L.h('span', '', k, T('no heating', '温まらない')); const bar = L.h('span', '', k); bar.style.cssText = `flex:0 1 220px;min-width:60px;height:10px;border-radius:5px;background:linear-gradient(90deg,${HEAT.map((c) => `rgb(${c})`).join(',')})`; L.h('span', '', k, T('hottest spot', '最も熱い点')); }
      st.g1.replaceChildren(); st.g2.replaceChildren();
      const pl = L.fig(st.g1, { x: [0, 33], y: [0, 33], equal: true, maxH: 400, grid: false, xlabel: T('across the oven (cm)', '横方向（cm）'), pad: PAD(), ticksX: [0, 10, 20, 30].map((q) => [q, String(q)]), ticksY: [0, 10, 20, 30].map((q) => [q, String(q)]) }); yTitle(pl, T('from front to back (cm)', '手前から奥（cm）'));
      pl.raster((x, y) => heatRGB(heat(x / 100, y / 100, m, n)), { res: 3 });
      const white = (e, w, o, dash) => { e.style.stroke = '#fff'; e.style.strokeWidth = w; e.style.opacity = o; if (dash) e.style.strokeDasharray = dash; return e; };
      white(pl.circle(16.5, 16.5, 100 * R, { c: 'ink' }), 1.6, 0.95); white(pl.circle(16.5, 16.5, 100 * sp.r, { c: 'ink' }), 1.2, turn ? 0.85 : 0, '4 4');
      white(pl.line([[16.5, 16.5], [16.5 + 100 * R * Math.cos(sp.a), 16.5 + 100 * R * Math.sin(sp.a)]], { c: 'ink' }), 1.2, 0.6);
      st.dotP = pl.dot(0, 0, { c: 'hl', r: 6 }); st.dotP.style.stroke = '#fff'; st.dotP.style.strokeWidth = 1.6;
      const g = L.fig(st.g2, { x: [0, 13], y: [0, 1.04], aspect: 3, maxH: pl.H, xlabel: T('distance from the center of the plate (cm)', '皿の中心からの距離（cm）'), ticksY: [0, 0.25, 0.5, 0.75, 1].map((q) => [q, String(q)]), pad: PAD() }); yTitle(g, T('heating (1 = hottest spot)', '温まり方（1 = 最も熱い点）'));
      const av = L.sample(0, 13, 160, (r) => ringAverage(r / 100, m, n)); g.area(av, { c: 'c2', fo: 0.14, base: 0 }); g.line(L.sample(0, 13, 160, (r) => along(r / 100)), { c: 'muted', w: 1.8, dash: '5 4' }); g.line(av, { c: 'c2', w: 2.8 });
      if (turn) { let lo = 1, hi = 0; for (let i = 0; i < 240; i++) { const q = heat(cx + sp.r * Math.cos((i / 240) * TAU), cy + sp.r * Math.sin((i / 240) * TAU), m, n); lo = Math.min(lo, q); hi = Math.max(hi, q); } g.line([[100 * sp.r, lo], [100 * sp.r, hi]], { c: 'hl', w: 5, op: 0.28 }); }
      st.dotG = g.dot(100 * sp.r, 0, { c: 'hl', r: 6 }); st.dotG.style.stroke = 'var(--lab-plate)'; st.dotG.style.strokeWidth = 1.6;
      st.mark = (ang) => { const t = sp.a + ang, x = cx + sp.r * Math.cos(t), y = cy + sp.r * Math.sin(t); st.dotP.setAttribute('cx', pl.X(100 * x).toFixed(1)); st.dotP.setAttribute('cy', pl.Y(100 * y).toFixed(1)); st.dotG.setAttribute('cy', g.Y(heat(x, y, m, n)).toFixed(1)); };
      st.mark(turn ? st.ang ?? 0 : 0);
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c2', label: T('averaged over a turn', '1 回転の平均') }, { c: 'muted', dash: true, label: T('plate stopped', '皿を止めたとき') }, { c: 'hl', kind: 'dot', label: T('marked spot, at this moment', '印の場所、この瞬間') }]);
      ctx.readout([
        { k: T('standing wave: half-waves across, deep, high', '定在波：横、奥行き、高さ方向の半波長の数'), v: tx`\(${m},\ ${n},\ ${p}\)` },
        { k: T('its frequency', 'その周波数'), v: tx`\(${fmt(f / 1e9, 3)}\ \mathrm{GHz}\)`, tone: 'key' },
        { k: T('distance between hot spots, across and deep', '熱い点の間隔、横と奥行き'), v: tx`\(${fmt((100 * BOX.a) / m, 1)}\ \text{${T('and', 'と')}}\ ${fmt((100 * BOX.b) / n, 1)}\ \mathrm{cm}\)` },
        { k: T('marked spot: heating stopped, averaged over a turn', '印の場所：停止時、1 回転の平均'), v: tx`\(${fmt(100 * along(sp.r), 0)}\,\%,\ ${fmt(100 * ringAverage(sp.r, m, n), 0)}\,\%\)` },
        { k: T('coldest spot as a share of the hottest: stopped, turning', '最も冷たい点 ÷ 最も熱い点：停止、回転'), v: tx`\(${fmt(100 * u0.ratio, 0)}\,\%,\ ${fmt(100 * uniformity(m, n, true).ratio, 0)}\,\%\)`, tone: u.ratio > 0.3 ? 'good' : 'warn' },
        { k: T('patterns within 60 MHz of 2.45 GHz in this box', 'この箱で 2.45 GHz から 60 MHz 以内にある模様の数'), v: String(modesNear().length) },
      ], T('The free-space wavelength at 2.45 GHz is 12.2 cm, so hot spots sit from about 6 cm apart upward. Ovens without a turntable stir the pattern instead, with a slowly turning metal fan in the duct.', '2.45 GHz の自由空間での波長は 12.2 cm なので、熱い点の間隔は約 6 cm 以上になります。ターンテーブルのないレンジは、管の中でゆっくり回る金属の羽根で、模様のほうをかき混ぜます。'));
      const wide = (ctx.host.clientWidth || 900) >= 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: wide ? 0.58 : 0.8, maxH: 560, maxPolar: 1.5, camera: wide ? [5.9, -11.1, 11.9] : [6.6, -13.2, 14.2], target: wide ? [-0.18, -0.5, 1.45] : [-0.42, -0.7, 1.72], fov: wide ? 25 : 24.5, scale: 5,
        label: T('3D view of an open microwave oven with its magnetron, its standing wave and the heating pattern on the plate. Drag to rotate.', '開けた電子レンジの 3D 図。マグネトロン、定在波、皿の上の加熱の模様を示します。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; st.shown = null; const o = (st.ov = buildOven(S)); st.t = 0; st.ang = 0; const P = o.at;
          const tag = (en, jp, p, to, k = {}) => S.label(T(en, jp), P(...p), { small: true, to: P(...to), ...k });
          const inside = [], keep = (item, to) => inside.push([item, P(...to)]);
          keep(tag('magnetron', 'マグネトロン', [3.5, 1.5, 3.0], [2.9, 0.75, 2.33]), [2.9, 0.75, 2.33]); tag('standing wave', '定在波', [-2.5, 1.2, 3.35], [-1.1, 1.1, o.zw + 0.22], { align: 'end' });
          if (wide) { keep(tag('waveguide', '導波管', [2.5, 1.9, 3.35], [1.9, 0.5, 2.3]), [1.9, 0.5, 2.3]); keep(tag('transformer', '変圧器', [3.9, 0.1, 0.75], [3.0, 0.55, 0.72]), [3.0, 0.55, 0.72]); keep(tag('turntable', 'ターンテーブル', [-0.55, -2.6, 0.3], [-0.45, -1.42, 0.62], { align: 'middle' }), [-0.45, -1.42, 0.62]); tag('metal screen', '金属の網', [-3.2, -3.6, 2.9], [-2.1, -3.4, 1.9], { align: 'end' }); }
          { const [ox, oy] = P(0, 0, 0), bx = (x0, y0, z0, x1, y1, z1) => [x0 + ox, y0 + oy, z0, x1 + ox, y1 + oy, z1]; veil(S, inside, [bx(-1.94, -1.7, 0.2, -1.9, 1.89, 2.4), bx(-1.9, 1.88, 0.2, 3.3, 1.91, 2.4), bx(1.65, 0, 0.35, 1.68, 1.65, 2.4), bx(1.84, -2.02, 0.2, 3.3, -1.5, 2.5)]); }
          const put = () => { const t = st.spot.a + (st.q.turn ? st.ang : 0); return P(10 * st.spot.r * Math.cos(t), 10 * st.spot.r * Math.sin(t), o.z0 + o.zf + 0.07); };
          st.pin = S.handle(put(), { r: 0.085, c: 'hl', plane: [[0, 0, 1], [0, 0, o.z0 + o.zf + 0.07]], onDrag: (q) => { const [ox, oy] = P(0, 0, 0), x = q.x - ox, y = q.y - oy, r = Math.min(PLATE, Math.hypot(x, y) / 10); st.spot.r = Math.max(0.002, r); st.spot.a = Math.atan2(y, x) - (st.q.turn ? st.ang : 0); clearTimeout(st.tm); st.tm = setTimeout(() => ctx.redraw(), 30); return put(); } });
          st.draw = (dt) => {
            const q = st.q; st.t += dt; o.fan.rotation.y += dt * 9; o.setWave(q.m, q.n, Math.cos(st.t * 2.2));
            if (q.turn) { const w = dt * 0.6; if (w && st.done < 3 * TAU) { for (let k = 0; k < 2; k++) o.heatUp(q.m, q.n, st.ang + (w * (k + 0.5)) / 2, w / 2); st.done += w; o.paint(); } st.ang += w; }
            o.table.rotation.z = st.ang; st.pin.at(put()); st.mark(q.turn ? st.ang : 0);
          };
          S.animate((dt) => { if (S.reduced()) return false; st.draw(Math.min(0.05, dt || 0.016)); return true; });
        },
        update(S) {
          const o = st.ov, q = st.q; if (st.shown !== q.m * 100 + q.n * 10 + +q.turn || fresh) {
            st.shown = q.m * 100 + q.n * 10 + +q.turn; o.reset(); st.done = 0; if (!q.turn) st.ang = 0;
            if (q.turn && S.reduced()) for (let i = 0; i < 90; i++) o.heatUp(q.m, q.n, ((i + 0.5) / 90) * TAU, 1); else o.heatUp(q.m, q.n, st.ang, q.turn ? 0.02 : 1); o.paint();
          }
          st.draw(0); S.invalidate();
        },
        fallback() { st.flat = true; st.v3.replaceChildren(); const f2 = L.fig(st.v3, { x: [0, 33], y: [0, 33], equal: true, maxH: 380, grid: false }); f2.raster((x, y) => heatRGB(turn && Math.hypot(x - 16.5, y - 16.5) < 13 ? ringAverage(Math.hypot(x - 16.5, y - 16.5) / 100, m, n) : heat(x / 100, y / 100, m, n)), { res: 6 }); const c = f2.circle(16.5, 16.5, 13, { c: 'ink' }); c.style.stroke = '#fff'; },
      });
    },
  };
  /* ================= 2. why water heats: molecules turning in the field (3D), the loop they trace, permittivity and depth ================= */
  // Orientation polarization in units of its static value: the real part of exp(i w t) / (1 + i w tau)
  const lagOf = (f, Tc) => { const x = TAU * f * water(Tc).tau; return { phi: Math.atan(x), amp: 1 / Math.sqrt(1 + x * x) }; };
  M.lagOf = lagOf;
  function buildWater(S) {
    const TH = S.THREE, NX = 7, NY = 3, NZ = 4, sp = 0.86, N = NX * NY * NZ, g = new TH.Group();
    // oxygen and hydrogen at the real bond length (0.096 nm) and angle (104.5 degrees), balls at 80 per cent of their van der Waals size; 1 unit = 0.34 nm
    const u = 1 / 0.34, bond = 0.0957 * u, half = (104.5 / 2) * (PI / 180), rO = 0.152 * 0.8 * u, rH = 0.11 * 0.8 * u;
    const O = new TH.InstancedMesh(new TH.SphereGeometry(rO, 24, 16), S.mat('#c23a2e', { rough: 0.3, coat: 0.6 }), N), H = new TH.InstancedMesh(new TH.SphereGeometry(rH, 20, 12), S.mat('#f0eee8', { rough: 0.32, coat: 0.5 }), 2 * N);
    for (const m of [O, H]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m); }
    const rnd = (i, k) => { const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); }, mol = [];
    for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) for (let k = 0; k < NZ; k++) { const n = mol.length, c = 2 * rnd(n, 1) - 1, s = Math.sqrt(1 - c * c), a = TAU * rnd(n, 2);
      mol.push({ p: new TH.Vector3((i - (NX - 1) / 2) * sp + 1.1 * (rnd(n, 3) - 0.5), (j - (NY - 1) / 2) * sp + 1.1 * (rnd(n, 4) - 0.5), (k - (NZ - 1) / 2) * sp + 1.1 * (rnd(n, 5) - 0.5)), d: new TH.Vector3(s * Math.cos(a), s * Math.sin(a), c * 0.75).normalize(), spin: TAU * rnd(n, 6), ph: TAU * rnd(n, 7), w: 0.5 + 0.9 * rnd(n, 8) }); }
    // the disorder of a liquid: from a jumbled start, neighbors push each other out to 0.29 nm inside a box
    { const hx = (NX * sp) / 2 - 0.35, hy = (NY * sp) / 2 - 0.35, hz = (NZ * sp) / 2 - 0.35, dm = 0.29 * u, v = new TH.Vector3(); for (let it = 0; it < 90; it++) { for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { v.subVectors(mol[i].p, mol[j].p); const r = v.length(); if (r < dm && r > 1e-6) { v.multiplyScalar((0.3 * (dm - r)) / r); mol[i].p.add(v); mol[j].p.sub(v); } } for (const m of mol) { m.p.x = clamp(m.p.x, -hx, hx); m.p.y = clamp(m.p.y, -hy, hy); m.p.z = clamp(m.p.z, -hz, hz); } } }
    const d = new TH.Vector3(), ex = new TH.Vector3(), t1 = new TH.Vector3(), t2 = new TH.Vector3(), m4 = new TH.Matrix4(), q = new TH.Vector3();
    // P: the average turn, -1 to 1, along z; t: seconds, for the small restless motion of the liquid
    const set = (P, t) => {
      for (let i = 0; i < N; i++) { const m = mol[i], wob = 0.16;
        d.copy(m.d); d.x += wob * Math.sin(m.w * 2.3 * t + m.ph); d.y += wob * Math.cos(m.w * 1.9 * t + 1.7 * m.ph); d.normalize(); d.z += 2.4 * P; d.normalize();
        t1.set(-d.y, d.x, 0); if (t1.lengthSq() < 1e-4) t1.set(1, 0, 0); t1.normalize(); t2.crossVectors(d, t1); const s = m.spin + 0.25 * Math.sin(m.w * t + m.ph); ex.copy(t1).multiplyScalar(Math.cos(s)).addScaledVector(t2, Math.sin(s));
        q.copy(m.p); q.x += 0.03 * Math.sin(1.7 * m.w * t + m.ph); q.z += 0.03 * Math.cos(1.3 * m.w * t + 2 * m.ph); q.addScaledVector(d, -0.25 * bond);
        O.setMatrixAt(i, m4.makeTranslation(q.x, q.y, q.z)); for (const k of [0, 1]) { const h = k ? -1 : 1; H.setMatrixAt(2 * i + k, m4.makeTranslation(q.x + bond * (Math.cos(half) * d.x + h * Math.sin(half) * ex.x), q.y + bond * (Math.cos(half) * d.y + h * Math.sin(half) * ex.y), q.z + bond * (Math.cos(half) * d.z + h * Math.sin(half) * ex.z))); }
      }
      O.instanceMatrix.needsUpdate = H.instanceMatrix.needsUpdate = true; S.invalidate();
    };
    S.add(g);
    // the field on the left, the average turn of the molecules on the right, each an arrow about a fixed middle
    const xa = (NX / 2) * sp + 0.8, arr = (x, c) => { const a = S.arrow([x, 0, 0], [0, 0, 1], { c, r: 0.075, head: 0.42 }), b = S.sphere([x, 0, 0], 0.11, { c }); void b; return (v) => { const L0 = 1.75 * v; if (Math.abs(L0) < 0.03) a.visible = false; else { a.set([x, 0, 0], [0, 0, L0]); const h = a.children[1].scale; h.x = h.z = Math.min(h.x, 0.48 * h.y); a.children[0].scale.x = a.children[0].scale.z = Math.min(0.075, 0.5 * h.x); } }; };
    S.lines([[[-xa, 0, -1.75], [-xa, 0, 1.75]], [[xa, 0, -1.75], [xa, 0, 1.75]], ...[-xa, xa].flatMap((x) => [-1.75, 1.75].map((z) => [[x - 0.14, 0, z], [x + 0.14, 0, z]]))], { c: 'muted', opacity: 0.6, w: 1.3 });
    return { set, E: arr(-xa, 'c1'), P: arr(xa, 'c2'), xa };
  }
  D['dielectric-heating'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, f = 10 ** v.lf * 1e9, Tc = v.T, e = eps(f, Tc), dp = depth(e.re, e.im, f), e245 = eps(F0, Tc), d245 = depth(e245.re, e245.im, F0), lg = Math.log10, { phi, amp } = lagOf(f, Tc), wide = (ctx.host.clientWidth || 900) >= 560;
      if (!st.frame || !st.frame.isConnected) { ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); const r1 = L.h('div', 'lab-row is-wide', st.frame), a = L.h('div', 'lab-col', r1), b = L.h('div', 'lab-col', r1), r2 = L.h('div', 'lab-row', st.frame), c = L.h('div', 'lab-col', r2), d = L.h('div', 'lab-col', r2); r2.style.marginTop = '10px'; st.cap = [a, b, c, d].map((x) => L.h('p', 'lab-cap', x)); [st.v3, st.g0, st.g1, st.g2] = [a, b, c, d].map((x) => L.h('div', '', x)); }
      st.q = { phi, amp }; const T0 = 2.6;                                       // seconds shown per cycle of the field
      L.setText(st.cap[0], T('Water molecules in an alternating electric field: oxygen red, hydrogen white. The hydrogen side is slightly positive, so the field (left arrow) tries to turn it along. The right arrow is the average turn of all the molecules. One cycle of the field is stretched to 2.6 seconds, and the alignment is greatly exaggerated: in an oven the molecules line up by only a few parts in a million.', '交流の電場の中の水分子です。赤が酸素、白が水素です。水素の側がわずかに正なので、電場（左の矢印）はそれを自分の向きに回そうとします。右の矢印は、すべての分子の向きの平均です。電場の 1 周期を 2.6 秒に引き延ばし、向きのそろい方は大きく誇張しています。レンジの中で実際にそろうのは、100 万分の数ほどです。'));
      L.setText(st.cap[1], T(tx`The average turn against the field through one cycle. If the molecules kept step the point would run up and down one line. Because they lag, it goes round a loop, and the area inside the loop is the energy left behind as heat in each cycle.`, tx`1 周期の間の、電場に対する平均の向きです。分子が遅れずについていけば、点は 1 本の線の上を往復します。実際には遅れるので点は輪を描き、その内側の面積が、1 周期ごとに熱として残るエネルギーです。`));
      L.setText(st.cap[2], T(tx`The two halves of the response of water at \(${Tc}\) °C. Slowly turning fields are followed, and the energy is stored and given back (blue). Near 20 GHz the lag costs the most, and the most energy becomes heat (orange). Far above that they cannot follow at all. Drag the gold point.`, tx`\(${Tc}\) °C の水の応答を 2 つに分けて示します。ゆっくり変わる電場には分子がついていき、エネルギーは蓄えられて戻ります（青）。20 GHz 付近では遅れによる損失が最も大きく、最も多くのエネルギーが熱になります（橙）。それよりずっと高い周波数では、まったくついていけません。金色の点をドラッグしてください。`));
      L.setText(st.cap[3], T('How deep the waves get before 63 per cent of their power is absorbed. An oven does not use the frequency that heats water fastest: that would cook only the outer millimeter. At 2.45 GHz the waves reach a centimeter or two in, and deeper as the food warms. Ice barely absorbs at all.', 'パワーの 63 % が吸収されるまでに、波がどこまで深く届くかを示します。レンジは、水を最も速く温める周波数を使いません。それでは表面の 1 ミリメートルほどしか加熱できないからです。2.45 GHz では、波は 1 から 2 センチメートルの深さまで届き、食品が温まるとさらに深く届きます。氷はほとんど吸収しません。'));
      for (const h of [st.g0, st.g1, st.g2]) h.replaceChildren();
      // loop of average turn against field
      const g0 = L.fig(st.g0, { x: [-1.18, 1.18], y: [-1.18, 1.18], aspect: 3, maxH: wide ? Math.round((st.v3.clientWidth || 500) * 0.72) : 330, xlabel: T('electric field', '電場'), pad: PAD({ l: 38 }), ticksX: [[-1, '−1'], [0, '0'], [1, '1']], ticksY: [[-1, '−1'], [0, '0'], [1, '1']] }); yTitle(g0, T('average turn (1 = keeping step)', '向きの平均（1 = 完全に追従）'));
      const loop = L.sample(0, TAU, 160, (t) => [Math.cos(t), amp * Math.cos(t - phi)]); g0.line([[-1, -1], [1, 1]], { c: 'muted', dash: '4 4', w: 1.2 }); g0.poly(loop, { c: 'c2', fill: 'c2', fo: 0.2, w: 2.6 });
      if (amp * Math.sin(phi) > 0.2) g0.text(0.34, -0.12 * amp, T('heat', '熱'), { c: 'c2', small: true, dy: 8, layer: 'main' });
      st.dot = g0.dot(1, amp * Math.cos(phi), { c: 'hl', r: 6 }); st.dot.style.stroke = 'var(--lab-plate)'; st.dot.style.strokeWidth = 1.6; st.ring = (t) => { st.dot.setAttribute('cx', g0.X(Math.cos(t)).toFixed(1)); st.dot.setAttribute('cy', g0.Y(amp * Math.cos(t - phi)).toFixed(1)); };
      const tk = [[-1, '0.1'], [0, '1'], [lg(2.45), '2.45'], [1, '10'], [2, '100']], sm = !wide;
      const a = L.fig(st.g1, { x: [-1, 2.3], y: [0, 88], aspect: 0.74, maxH: 350, xlabel: T('frequency (GHz)', '周波数（GHz）'), ticksX: tk, pad: PAD() }); yTitle(a, T('relative permittivity', '比誘電率'));
      a.vline(lg(2.45), { c: 'c3', dash: '4 3' }); a.line(L.sample(-1, 2.3, 200, (x) => eps(10 ** x * 1e9, Tc).re), { c: 'c1', w: 2.6 }); a.area(L.sample(-1, 2.3, 200, (x) => eps(10 ** x * 1e9, Tc).im), { c: 'c2', fo: 0.12, base: 0 }); a.line(L.sample(-1, 2.3, 200, (x) => eps(10 ** x * 1e9, Tc).im), { c: 'c2', w: 2.6 });
      a.text(-0.92, eps(1e8, Tc).re, tx`${T('stored,', '蓄える')} \(\varepsilon'\)`, { c: 'c1', anchor: 'start', dy: 20 }); { const xp = lg(1 / (TAU * water(Tc).tau) / 1e9); a.text(Math.min(xp, 1.55) - 0.1, eps(10 ** xp * 1e9, Tc).im * 0.3, tx`${T('heat,', '熱')} \(\varepsilon''\)`, { c: 'c2', dy: 6 }); } a.text(lg(2.45), 88, T('oven', 'レンジ'), { c: 'c3', small: true, anchor: 'start', dx: 6, dy: 16 });
      a.dot(v.lf, e.re, { c: 'c1', r: 4 }); a.handle(v.lf, e.im, { c: 'hl', axis: 'x', bounds: [-1, 2.3, 0, 88], label: T('frequency', '周波数'), onDrag: (x) => ctx.set('lf', clamp(Math.round(x * 50) / 50, -1, 2.3)) });
      const b = L.fig(st.g2, { x: [-1, 2.3], y: [-2, 3.6], aspect: 0.74, maxH: 350, xlabel: T('frequency (GHz)', '周波数（GHz）'), ticksX: tk, ticksY: [[-2, '0.01'], [-1, '0.1'], [0, '1'], [1, '10'], [2, '100'], [3, '1000']], pad: PAD({ l: 52 }) }); yTitle(b, T('depth at which 37 % of the power is left (cm)', 'パワーが 37 % になる深さ（cm）'));
      const dl = (er, ei, x) => lg(100 * depth(er, ei, 10 ** x * 1e9)), wd = (T1) => (x) => { const q = eps(10 ** x * 1e9, T1); return dl(q.re, q.im, x); };
      b.vline(lg(2.45), { c: 'c3', dash: '4 3' }); b.line(L.sample(-1, 2.3, 200, (x) => dl(ICE.re, ICE.im, x)), { c: 'muted', w: 1.8 }); if (Tc !== 80) b.line(L.sample(-1, 2.3, 200, wd(80)), { c: 'c2', w: 1.6, dash: '5 4' }); b.line(L.sample(-1, 2.3, 200, wd(Tc)), { c: 'c1', w: 2.8 });
      b.text(1.75, dl(ICE.re, ICE.im, 1.75), T('ice', '氷'), { c: 'muted', small: true, anchor: 'start', dx: 4, dy: -8 }); if (Tc < 65) b.text(0.62, wd(80)(0.62), T('water at 80 °C', '80 °C の水'), { c: 'c2', small: true, anchor: 'start', dx: 8, dy: -4 }); b.text(-0.94, wd(Tc)(wide ? 0.1 : 0.42), T(`water at ${Tc} °C`, `${Tc} °C の水`), { c: 'c1', small: true, anchor: 'start', dy: 10 });
      b.dot(v.lf, lg(100 * dp), { c: 'hl', r: 6 });
      ctx.readout([
        { k: T('how far the molecules lag behind the field', '分子が電場から遅れる角度'), v: tx`\(${fmt((phi * 180) / PI, 1)}^\circ\)`, tone: 'key' },
        { k: T('stored and lost parts at this frequency', 'この周波数での蓄える成分と失う成分'), v: tx`\(\varepsilon'=${fmt(e.re, 1)},\ \varepsilon''=${fmt(e.im, 1)}\)` },
        { k: T('depth in water here, at 2.45 GHz', 'ここでの水の中の深さ、2.45 GHz での深さ'), v: tx`\(${fmt(dp * 100, dp < 0.001 ? 3 : 2)},\ ${fmt(d245 * 100, 2)}\ \mathrm{cm}\)`, tone: 'key' },
        { k: T('depth in ice at 2.45 GHz', '2.45 GHz での氷の中の深さ'), v: tx`\(${fmt(depth(ICE.re, ICE.im, F0), 1)}\ \mathrm{m}\)` },
        { k: T('wavelength inside water at 2.45 GHz', '2.45 GHz での水の中の波長'), v: tx`\(${fmt((100 * C0) / F0 / Math.sqrt(e245.re), 2)}\ \mathrm{cm}\)` },
        { k: T('a 250 g cup from 20 °C to 80 °C at 800 W', '250 g のカップを 800 W で 20 °C から 80 °C に'), v: tx`\(${fmt(heatTime(250, 60, 800), 0)}\ \mathrm{s}\)` },
      ], T('Defrosting is slow because ice hardly absorbs, and treacherous because the first patch to melt absorbs thousands of times more than the ice around it and runs away. The defrost setting switches the power off for most of each cycle to let heat spread by conduction.', '解凍に時間がかかるのは、氷がほとんど吸収しないからです。また、最初に溶けた部分が周りの氷の数千倍も吸収して一気に熱くなるので、むらができます。解凍モードは、各周期の大部分で電力を切り、熱が伝導で広がるのを待ちます。'));
      L.view3d(ctx, v, {
        host: st.v3, aspect: wide ? 0.72 : 0.8, maxH: 420, camera: wide ? [2.5, -21.4, 3.6] : [2.5, -22, 3.6], target: [0, 0, 0.1], fov: wide ? 19.6 : 20.6, scale: 4, maxPolar: 1.55,
        label: T('3D view of water molecules turning in an alternating electric field. Drag to rotate.', '交流の電場の中で向きを変える水分子の 3D 図。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; const w = (st.w = buildWater(S)); st.t = st.t ?? 0; st.th = st.th ?? 0.35;
          S.label(T('electric field', '電場'), [-w.xa, 0, 2.3], { small: true, align: 'middle', dx: 0, c: 'c1' }); S.label(T('average turn', '向きの平均'), [w.xa, 0, 2.3], { small: true, align: 'middle', dx: 0, c: 'c2' });
          st.draw = (dt) => { st.t += dt; st.th = (st.th + (TAU * dt) / T0) % TAU; const E = Math.cos(st.th), P = st.q.amp * Math.cos(st.th - st.q.phi); w.set(P, st.t); w.E(E); w.P(P); st.ring(st.th); };
          S.animate((dt) => { if (S.reduced()) return false; st.draw(Math.min(0.05, dt || 0.016)); return true; });
        },
        update() { st.draw(0); },
        fallback() { st.flat = true; st.v3.replaceChildren(); const h = L.fig(st.v3, { x: [0, 2], y: [-1.15, 1.15], aspect: 0.6, maxH: 330, xlabel: T('time (cycles of the field)', '時間（電場の周期）') }); h.line(L.sample(0, 2, 200, (t) => Math.cos(TAU * t)), { c: 'c1', w: 2.4 }); h.line(L.sample(0, 2, 200, (t) => amp * Math.cos(TAU * t - phi)), { c: 'c2', w: 2.4 }); L.legend(st.v3, [{ c: 'c1', label: T('electric field', '電場') }, { c: 'c2', label: T('average turn of the molecules', '分子の向きの平均') }]); },
      });
    },
  };
  /* ================= 3. the magnetron: cut open (3D), end on, the cut-off curve, and the flight in time ================= */
  // the tube of a domestic oven, 1 unit = 10 mm, axis along z; a 108 degree wedge facing the reader is cut out of everything but the cathode
  function buildTube(S) {
    const root = new S.THREE.Group(), W = shop(S, root), { TH, slab, rod, tube, wire, put, crease } = W, CUT = 0.3 * PI;
    const mt = {
      cu: S.mat('#c8713a', { metal: 0.92, rough: 0.3, coat: 0.1 }), cuCut: S.mat('#d98a58', { metal: 0.35, rough: 0.5, coat: 0.1 }), fe: S.mat('#9aa0a6', { metal: 0.85, rough: 0.38, coat: 0.1 }), feCut: S.mat('#b6563f', { rough: 0.6, coat: 0.1 }),
      al: S.mat('#d5d9dd', { metal: 0.9, rough: 0.32, coat: 0.1 }), zinc: S.mat('#c3c8cd', { metal: 0.85, rough: 0.36, coat: 0.1 }), fer: S.mat('#2b2c30', { rough: 0.75, coat: 0 }), ferCut: S.mat('#4a4b50', { rough: 0.85, coat: 0 }),
      clay: S.mat('#eed5c9', { rough: 0.55, coat: 0.25 }), moly: S.mat('#8d9196', { metal: 0.8, rough: 0.4 }), hot: S.mat('#5a1c06', { glow: 1, glowColour: '#ff7a12', rough: 0.9, coat: 0 }), brass: S.mat('#c9a24a', { metal: 0.9, rough: 0.35 }),
    };
    // a part turned about the axis with the wedge missing, its two cut faces closed; angles run from -y towards +x
    const sector = (pts, mat, capM, seg = 72) => { const cl = [...pts, pts[0]]; put(mat, crease(new TH.LatheGeometry(cl.map(([r, z]) => new TH.Vector2(Math.max(r, 1e-4), z)), seg, CUT, TAU - 2 * CUT).rotateX(PI / 2), 30));
      for (const a of [CUT, -CUT]) { const g = new TH.ShapeGeometry(new TH.Shape(pts.map(([r, z]) => new TH.Vector2(r, z)))); g.applyMatrix4(new TH.Matrix4().makeBasis(new TH.Vector3(Math.sin(a), -Math.cos(a), 0), new TH.Vector3(0, 0, 1), new TH.Vector3(-Math.cos(a), -Math.sin(a), 0))); put(capM, g); } };
    const box = (r0, r1, z0, z1) => [[r0, z0], [r1, z0], [r1, z1], [r0, z1]], at = (r, a) => [r * Math.sin(a), -r * Math.cos(a)];
    sector(box(1.75, 1.95, -1.42, 1.42), mt.cu, mt.cuCut);                                                                  // anode cylinder
    for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU, w = a > PI ? a - TAU : a; if (Math.abs(w) < CUT) continue;                        // vanes: 1.9 mm thick, 9.5 mm tall, tips 4.5 mm from the axis
      const g = slab(new TH.Shape([[0.45, -0.095], [1.77, -0.095], [1.77, 0.095], [0.45, 0.095]].map((p) => new TH.Vector2(...p))), 0.95, 0.012); put(mt.cu, g, [0, 0, -0.475], [0, 0, a - PI / 2]); }
    for (const z of [-0.5, 0.42]) for (const r of [0.8, 0.96]) sector(box(r, r + 0.075, z, z + 0.08), mt.cu, mt.cuCut, 60);              // straps joining alternate vanes
    for (const s of [1, -1]) {
      sector([[0.42, 0.72 * s], [0.56, 0.7 * s], [1.2, 1.28 * s], [1.76, 1.28 * s], [1.76, 1.42 * s], [1.14, 1.42 * s], [0.5, 0.86 * s], [0.42, 0.84 * s]], mt.fe, mt.feCut);     // iron pole pieces, funneling the field into the gap
      sector(box(1.12, 2.72, s > 0 ? 1.46 : -2.71, s > 0 ? 2.71 : -1.46), mt.fer, mt.ferCut, 84); sector(box(0.78, 0.86, s > 0 ? 1.42 : -2.95, s > 0 ? 2.95 : -1.42), mt.zinc, mt.feCut);
    }
    // cooling fins and steel frame, with the same wedge removed: outline of a rectangle, less the wedge, less a round hole
    const plate = (hx, hy, r) => { const sh = new TH.Shape(), P = (a) => { const s = Math.sin(a), c = -Math.cos(a), k = Math.min(Math.abs(s) > 1e-6 ? hx / Math.abs(s) : 1e9, Math.abs(c) > 1e-6 ? hy / Math.abs(c) : 1e9); return [k * s, k * c]; }, n = 60, v = (p) => new TH.Vector2(...p), pts = [];
      const [ax, ay] = P(CUT); pts.push([ax, ay]); for (const c of [[hx, -hy], [hx, hy], [-hx, hy], [-hx, -hy]]) if (!(Math.abs(c[0]) > Math.abs(ax) + 1e-6 && false)) { const an = Math.atan2(c[0], -c[1]); if (Math.abs(an) > CUT) pts.push(c); } pts.push(P(-CUT)); for (let i = 0; i <= n; i++) pts.push(at(r, -CUT - ((TAU - 2 * CUT) * i) / n)); sh.setFromPoints(pts.map(v)); return sh; };
    for (let i = 0; i < 5; i++) put(mt.al, slab(plate(4.15, 3.5, 1.96), 0.06, 0.015), [0, 0, -1.03 + i * 0.5]);
    put(mt.zinc, slab(plate(4.3, 3.7, 0.87), 0.14, 0.03), [0, 0, 2.73]); put(mt.zinc, slab(plate(4.3, 3.7, 0.87), 0.14, 0.03), [0, 0, -2.87]); { const y0 = -4.23 / Math.tan(CUT); for (const s of [1, -1]) put(mt.zinc, W.rbox(0.14, 3.7 - y0, 5.74, 0.04, 0.03), [4.23 * s, (3.7 + y0) / 2, 0]); }
    // output side: braided gasket, alumina insulator, antenna and the copper lead that feeds it from one vane
    sector(L.seq(20, (i) => [1.12 + 0.15 * Math.cos((i / 20) * TAU), 3.02 + 0.15 * Math.sin((i / 20) * TAU)]), mt.brass, mt.brass); sector(box(0.5, 0.78, 2.95, 3.95), mt.clay, mt.clay); put(mt.zinc, W.turn([[0.45, 3.95], [0.76, 3.95], [0.8, 4.0], [0.8, 5.0], [0.7, 5.2], [0.3, 5.26], [0, 5.26]], 56));
    put(mt.cu, wire([[0, 1.25, 0.45], [0, 1.25, 0.62], [0, 0.95, 0.95], [0, 0.42, 1.5], [0, 0.1, 2.1], [0, 0, 2.8], [0, 0, 4.4]], 0.075, { n: 90, k: 12 }));
    // cathode: a glowing coil of thoriated tungsten between two end hats, on molybdenum rods through the ceramic stem
    { const pts = [], n = 260, tn = 8.5; for (let i = 0; i <= n; i++) { const t = i / n, a = t * tn * TAU; pts.push([0.165 * Math.cos(a), 0.165 * Math.sin(a), -0.5 + t]); } put(mt.hot, wire(pts, 0.035, { n: 520, k: 8 })); }
    put(mt.moly, rod(0.045, 4.6, 16), [0, 0, -1.72]); put(mt.moly, rod(0.045, 3.0, 16), [0.3, 0, -2.2]); for (const z of [0.58, -0.62]) put(mt.moly, W.turn([[0, -0.05], [0.34, -0.05], [0.36, -0.03], [0.36, 0.01], [0.2, 0.05], [0, 0.05]], 40), [0, 0, z]);
    sector(box(0.42, 0.78, -3.7, -2.95), mt.clay, mt.clay); put(mt.clay, rod(0.78, 0.25, 56), [0, 0, -3.82]);
    W.done(); S.add(root); return { root, tube, CUT };
  }
  D['magnetron-orbits'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, V = v.kv * 1000, B = v.b / 1000, Bc = hullB(V), o = orbit(V, B), mm = 1000, wide = (ctx.host.clientWidth || 900) >= 560, wc = (QE * B) / ME, dt = (TAU / Math.max(wc, 1e9)) / 400, TT = Math.max(2, o.pts.length - 1) * 6 * dt;
      if (!st.frame || !st.frame.isConnected) { ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); const r1 = L.h('div', 'lab-row', st.frame), a = L.h('div', 'lab-col', r1), b = L.h('div', 'lab-col', r1), r2 = L.h('div', 'lab-row', st.frame), c = L.h('div', 'lab-col', r2), d = L.h('div', 'lab-col', r2); r2.style.marginTop = '10px'; st.cap = [a, b, c, d].map((x) => L.h('p', 'lab-cap', x)); [st.v3, st.g0, st.g1, st.g2] = [a, b, c, d].map((x) => L.h('div', '', x)); }
      // where electron k is after t seconds of real time: it is launched again, from another place on the cathode, each time it lands
      const where = (k, n, t) => { const q = t / TT + k / n, c = Math.floor(q), s = (q - c) * (o.pts.length - 1), i = Math.min(o.pts.length - 2, Math.floor(s)), u = s - i, A = o.pts[i], E = o.pts[i + 1], x = A[0] + (E[0] - A[0]) * u, y = A[1] + (E[1] - A[1]) * u, a = (k / n) * TAU + c * 2.4; return [mm * (x * Math.cos(a) - y * Math.sin(a)), mm * (x * Math.sin(a) + y * Math.cos(a)), c, q - c]; };
      st.where = where; st.TT = TT;
      L.setText(st.cap[0], T('A domestic magnetron with a wedge cut out. Two black ring magnets, joined by the steel frame, send their field along the axis through the gap between the glowing cathode and the ten copper vanes of the anode. The spaces between the vanes are the resonant cavities; a lead from one vane carries the power up to the antenna.', '家庭用のマグネトロンを、くさび形に切り開いた図です。鋼の枠でつながれた 2 つの黒い輪の磁石が、赤く光る陰極と、銅の陽極の 10 枚の羽根との隙間に、軸方向の磁場を通します。羽根と羽根の間が共振する空洞です。1 枚の羽根から出た導線が、電力を上のアンテナへ運びます。'));
      L.setText(st.cap[1], T('The gap seen along the axis, with the field pointing out of the page. Each gold dot is one electron, slowed ten billion times. With a weak field it flies across to the vanes; with a strong one it is bent back and skims round the cathode, past the mouths of the cavities.', '軸の方向から見た隙間です。磁場は紙面から手前を向いています。金色の点はそれぞれ 1 個の電子で、100 億倍ゆっくり動かしています。磁場が弱いと羽根まで飛びます。強いと曲げ戻され、空洞の口の前を通って陰極の周りをかすめます。'));
      L.setText(st.cap[2], T('The field needed to stop electrons reaching the anode, against the voltage. A magnetron works above this line, in the shaded region. Drag the gold point to set voltage and field.', '電子が陽極に届かなくなるのに必要な磁場を、電圧に対して描いています。マグネトロンは、この線より上の色を付けた領域で働きます。金色の点をドラッグして、電圧と磁場を決めてください。'));
      L.setText(st.cap[3], T('How far one electron is from the axis as time passes. For comparison, one full swing of the 2.45 GHz wave takes 408 picoseconds.', '1 個の電子の、軸からの距離の時間変化です。比べると、2.45 GHz の波の 1 回の振動は 408 ピコ秒です。'));
      for (const h of [st.g0, st.g1, st.g2]) h.replaceChildren();
      const R = 7.6, f = L.fig(st.g0, { x: [-R, R], y: [-R, R], equal: true, maxH: 440, axes: false, grid: false });
      const P = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
      for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU + PI / 2, h = 0.95, n = [-Math.sin(a), Math.cos(a)], e = (r, s) => { const p = P(r, a); return [p[0] + s * h * n[0], p[1] + s * h * n[1]]; }, r0 = Math.sqrt(4.5 * 4.5 - h * h); f.poly([e(r0, -1), ...L.seq(5, (i) => P(4.5, a - Math.asin(h / 4.5) * (1 - (2 * (i + 0.5)) / 5))), e(r0, 1), e(12, 1), e(12, -1)], { c: 'c2', fill: 'c2', fo: 0.3, w: 1.6 }); }
      f.circle(0, 0, 4.5, { c: 'muted', w: 1, dash: '3 4' }); f.circle(0, 0, 2, { c: 'c2', fill: 'hl', fo: 0.35, w: 1.8 }); f.text(0, 0, T('cathode', '陰極'), { small: true, dy: 4 }); f.text(0, 6.2, T('vane', '羽根'), { small: true, dy: 4 }); { const p = P(6.3, PI / 2 + TAU / 20); f.text(p[0], p[1], T('cavity', '空洞'), { small: true, c: 'muted', dy: 4 }); }
      { const q = P(6.5, -PI / 5); f.circle(q[0], q[1], 0.42, { c: 'c1', w: 1.8, fill: 'plate', fo: 1 }); f.dot(q[0], q[1], { c: 'c1', r: 2.6, layer: 'main' }); f.text(q[0], q[1], tx`\(\mathbf{B}\)`, { c: 'c1', dx: 16, dy: 6 }); }
      const NE = 12, path = (a) => o.pts.map(([x, y]) => [mm * (x * Math.cos(a) - y * Math.sin(a)), mm * (x * Math.sin(a) + y * Math.cos(a))]); for (let k = 1; k < NE; k++) f.line(path((k / NE) * TAU), { c: 'hl', w: 1, op: 0.28 }); f.line(path(0), { c: 'hl', w: 2.6 });
      st.dots = L.seq(NE, (k) => { const d = f.dot(0, 0, { c: 'hl', r: k ? 3.4 : 5 }); d.style.stroke = 'var(--lab-plate)'; d.style.strokeWidth = 1; return d; });
      const g = L.fig(st.g1, { x: [0.5, 6], y: [0, 300], aspect: 0.74, maxH: 350, xlabel: T('anode voltage (kV)', '陽極電圧（kV）'), pad: PAD() }); yTitle(g, T('magnetic field (mT)', '磁場（mT）'));
      const cv = L.sample(0.5, 6, 80, (x) => hullB(x * 1000) * 1000); g.poly([...cv, [6, 300], [0.5, 300]], { c: 'c1', fill: 'c1', fo: 0.12, w: 0, layer: 'under' }); g.line(cv, { c: 'c1', w: 2.6 }); g.text(2.2, 215, T('electrons turn back', '電子は曲がって戻る'), { c: 'c1', small: true }); g.text(4.55, 18, T('electrons reach the anode', '電子は陽極に届く'), { c: 'muted', small: true });
      g.handle(v.kv, v.b, { c: 'hl', bounds: [0.5, 6, 20, 300], label: T('voltage and field', '電圧と磁場'), onDrag: (x, y) => { ctx.set('kv', clamp(Math.round(x * 10) / 10, 0.5, 6), true); ctx.set('b', clamp(Math.round(y / 2) * 2, 20, 300)); } });
      const ps = 1e12, Tm = Math.max(120, Math.ceil((TT * ps) / 50) * 50), q = L.fig(st.g2, { x: [0, Tm], y: [1.6, 4.9], aspect: 0.74, maxH: 350, xlabel: T('time (picoseconds)', '時間（ピコ秒）'), ticksY: [[2, '2'], [3, '3'], [4, '4']], pad: PAD() }); yTitle(q, T('distance from the axis (mm)', '軸からの距離（mm）'));
      q.rect(0, 4.5, Tm, 0.6, { c: 'c2', fill: 'c2', fo: 0.25, nostroke: true, layer: 'under' }); q.rect(0, 1, Tm, 1, { c: 'hl', fill: 'hl', fo: 0.2, nostroke: true, layer: 'under' }); q.hline(4.5, { c: 'c2', dash: false, w: 1.6 }); q.hline(2, { c: 'c2', dash: false, w: 1.6 }); q.text(Tm, 4.7, T('anode', '陽極'), { small: true, anchor: 'end', dx: -8, dy: 4 }); q.text(Tm, 1.8, T('cathode', '陰極'), { small: true, anchor: 'end', dx: -8, dy: 4 });
      const rt = o.pts.map((p, i) => [i * 6 * dt * ps, mm * Math.hypot(p[0], p[1])]); q.line(rt, { c: 'hl', w: 2.8 }); st.dotR = q.dot(0, 2, { c: 'hl', r: 6 }); st.dotR.style.stroke = 'var(--lab-plate)'; st.dotR.style.strokeWidth = 1.6;
      st.flat2 = (t) => { for (let k = 0; k < NE; k++) { const w = where(k, NE, t); st.dots[k].setAttribute('cx', f.X(w[0]).toFixed(1)); st.dots[k].setAttribute('cy', f.Y(w[1]).toFixed(1)); if (k === 0) { st.dotR.setAttribute('cx', q.X(w[3] * TT * ps).toFixed(1)); st.dotR.setAttribute('cy', q.Y(Math.hypot(w[0], w[1])).toFixed(1)); } } };
      st.flat2(st.clock ?? 0.45 * TT);
      ctx.readout([
        { k: T('cut-off field at this voltage', 'この電圧での遮断磁場'), v: tx`\(${fmt(Bc * 1000, 0)}\ \mathrm{mT}\)`, tone: 'key' },
        { k: T('electron', '電子'), v: o.hit ? T('reaches the anode: no oscillation', '陽極に届く：発振しない') : T('turns back and circles', '曲がって戻り、回る'), tone: o.hit ? 'warn' : 'good' },
        { k: T('furthest it gets from the axis, of 4.5 mm', '軸から最も離れる距離（陽極は 4.5 mm）'), v: tx`\(${fmt(o.rmax * 1000, 2)}\ \mathrm{mm}\)` },
        { k: T('time of flight', '飛行時間'), v: tx`\(${fmt(TT * ps, 0)}\ \mathrm{ps}\)` },
        { k: T('speed it would gain crossing the full voltage', '全電圧を横切ったときに得る速さ'), v: tx`\(${fmt(Math.sqrt((2 * QE * V) / ME) / C0 * 100, 0)}\,\%\ \text{${T('of light', '（光速比）')}}\)` },
      ], T('A domestic magnetron runs at about 4 kV and 300 mA and turns roughly 70 per cent of that into microwaves, which is unusually good for a vacuum tube and is why a design from the 1940s is still in every kitchen.', '家庭用のマグネトロンは約 4 kV、300 mA で動作し、その約 70 % をマイクロ波に変えます。真空管としては異例に高い効率で、1940 年代の設計が今もすべての台所にあるのはそのためです。'));
      L.view3d(ctx, v, {
        host: st.v3, aspect: 1, maxH: 440, camera: [4.6, -20, 13.4], target: [0, 0, 0.45], fov: 31, scale: 7, maxPolar: 1.6,
        label: T('3D cutaway of a magnetron with electrons circling its cathode. Drag to rotate.', '陰極の周りを電子が回るマグネトロンの断面の 3D 図。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; buildTube(S); const NQ = 54; st.cloud = S.points(L.seq(NQ, () => [0, 0, 0]), { c: 'hl', r: 0.062, glow: 0.35, max: NQ });
          const tag = (en, jp, p, to, k) => S.label(T(en, jp), p, { small: true, to, ...k });
          const inside = [], keep = (en, jp, p, to, k) => inside.push([tag(en, jp, p, to, k), to]);
          tag('antenna', 'アンテナ', [2.4, 0, 5.4], [0.72, -0.3, 4.7]); keep('magnet', '磁石', [-3.0, 1, 5.2], [-1.75, -1.27, 2.1], { align: 'end' }); keep('hot cathode', '熱い陰極', [1.5, -5, -2.0], [0.12, -0.16, -0.3]); keep('anode vane', '陽極の羽根', [-1.7, -5, -3.0], [-1.25, -0.5, -0.1], { align: 'end' }); keep('cooling fins', '冷却フィン', [4.4, -3.4, -3.9], [3.2, -2.4, -0.98]);
          veil(S, inside, [[-4.3, -3, -2.87, -4.16, 3.7, 2.87], [4.16, -3, -2.87, 4.3, 3.7, 2.87], [-4.3, -0.5, 2.73, 4.3, 3.7, 2.87], [-4.3, -0.5, -2.87, 4.3, 3.7, -2.73], [-1.3, 0.3, -1.4, 1.3, 1.9, 1.4]]);
          st.draw = (d) => { st.clock = (st.clock ?? 0.45 * st.TT) + d * 1e-10; st.cloud.update(L.seq(NQ, (k) => { const w = st.where(k, NQ, st.clock); return [w[0] / 10, w[1] / 10, -0.4 + 0.8 * ((k * 0.8191725 + w[2] * 0.37) % 1)]; })); st.flat2(st.clock); };
          S.animate((d) => { if (S.reduced()) return false; st.draw(Math.min(0.05, d || 0.016)); return true; });
        },
        update() { st.draw(0); },
        fallback() { st.flat = true; st.v3.replaceChildren(); const w = L.fig(st.v3, { x: [-21, 21], y: [-21, 21], equal: true, maxH: 420, axes: false, grid: false }); w.circle(0, 0, 19.5, { c: 'c2', fill: 'c2', fo: 0.3, w: 1.6 }); w.circle(0, 0, 17.5, { c: 'c2', fill: 'plate', fo: 1, w: 1.4 }); for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU + PI / 2, c = Math.cos(a), s = Math.sin(a), e = (r, h) => [r * c - h * s, r * s + h * c]; w.poly([e(4.5, -0.95), e(17.7, -0.95), e(17.7, 0.95), e(4.5, 0.95)], { c: 'c2', fill: 'c2', fo: 0.3, w: 1.4 }); } w.circle(0, 0, 8, { c: 'c2', w: 2.4 }); w.circle(0, 0, 9.6, { c: 'c2', w: 2.4 }); w.circle(0, 0, 2, { c: 'c2', fill: 'hl', fo: 0.6, w: 1.4 }); w.text(0, 18.5, T('anode', '陽極'), { small: true, dy: 4 }); },
      });
    },
  };
})();
