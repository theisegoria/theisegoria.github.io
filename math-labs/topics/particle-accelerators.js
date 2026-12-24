'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180, C0 = 299792458, MP = 938.27208816, ME = 0.51099895069;     // masses in MeV
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;

  /* ---------------- models (no DOM) ----------------
   * Cyclotron: a proton crosses the gap between the dees twice a turn and gains V cos(phase); between crossings it runs a half
   * circle of radius p / qB. The phase slips because the turning rate falls as 1 / gamma, unless the field grows with radius.
   * Beam line: thick-lens matrices for alternating quadrupoles and drifts, exact cosh and cos; envelopes from the beam matrix.
   * Synchrotron: B rho = p / q; radiated energy per turn 4 pi r_e m c^2 beta^3 gamma^4 / 3 rho; longitudinal kick-and-drift map.
   */
  const f0 = (B) => (B * C0 * C0) / (TAU * MP * 1e6);                 // turning rate of a slow proton (Hz)
  const mom = (K, m = MP) => Math.sqrt(K * K + 2 * K * m);             // momentum in MeV/c for kinetic energy K
  const RP = 0.5;                                                       // radius at which the beam leaves the dees (m)
  function cyclotron(B, V, df, shaped, K0 = 0.03) {                     // field at the center (T), gap voltage (kV), radio frequency offset (fraction)
    const f = f0(B) * (1 + df), T1 = [], rOf = (K) => { const p = mom(K); return shaped ? ((p / (K + MP)) * MP * 1e6) / (C0 * B) : (p * 1e6) / (C0 * B); };
    let K = K0, ph = 0, x = rOf(K0 + V * 5e-4), side = 1, end = 'turns', t = 0;
    for (let k = 0; k < 1200; k++) {
      const dK = V * 1e-3 * Math.cos(ph); K += dK; if (K <= K0 / 2) { end = 'phase'; break; }
      const g = 1 + K / MP, r = rOf(K), fr = shaped ? f0(B) : f0(B) / g; T1.push({ k, K, r, ph, x, side, t }); t += 1 / (2 * fr); x -= side * 2 * r; side = -side;
      if (Math.max(r, Math.abs(x)) >= RP) { end = 'out'; break; }
      ph += PI * (f / fr - 1); if (Math.cos(ph) <= 0) { end = 'phase'; break; }
    }
    return { steps: T1, end, K: T1.length ? T1[T1.length - 1].K : 0, n: T1.length / 2, f, t, r: T1.length ? T1[T1.length - 1].r : 0 };
  }
  // the energy an edge orbit of radius r would have
  function edgeEnergy(B, r = RP, shaped = false) { if (shaped) { const b = (r * C0 * B) / (MP * 1e6); return MP * (1 / Math.sqrt(1 - b * b) - 1); } const p = (C0 * B * r) / 1e6; return Math.sqrt(p * p + MP * MP) - MP; }

  /* the focusing line */
  const LQ = 0.4, APER = 0.06, LINE = 12, mul = (a, b) => [a[0] * b[0] + a[1] * b[2], a[0] * b[1] + a[1] * b[3], a[2] * b[0] + a[3] * b[2], a[2] * b[1] + a[3] * b[3]];
  const drift = (l) => [1, l, 0, 1], quad = (k, l) => { if (Math.abs(k) < 1e-12) return drift(l); const w = Math.sqrt(Math.abs(k)), a = w * l; return k > 0 ? [Math.cos(a), Math.sin(a) / w, -w * Math.sin(a), Math.cos(a)] : [Math.cosh(a), Math.sinh(a) / w, w * Math.sinh(a), Math.cosh(a)]; };
  const kOf = (G, p) => G / (3.33564 * p);                              // focusing strength 1/m^2 for gradient G (T/m), momentum p (GeV/c)
  const cell = (k, d) => mul(quad(k, LQ / 2), mul(drift(d - LQ), mul(quad(-k, LQ), mul(drift(d - LQ), quad(k, LQ / 2)))));      // middle of one focusing magnet to the next
  function lattice(G, d, p) {
    const k = kOf(G, p), X = cell(k, d), Y = cell(-k, d), info = (m) => { const c = (m[0] + m[3]) / 2, ok = Math.abs(c) < 1, mu = ok ? Math.acos(c) : NaN; return { c, ok, mu, beta: ok ? Math.abs(m[1]) / Math.sin(mu) : NaN }; };
    return { k, X, Y, x: info(X), y: info(Y), f: 1 / (Math.sqrt(k) * Math.sin(Math.sqrt(k) * LQ) || 1e-12), thin: 1 / (k * LQ || 1e-12) };
  }
  const magnets = (d) => { const a = []; for (let i = 0; i * d <= LINE + 1e-9; i++) a.push({ s: i * d, sign: i % 2 ? -1 : 1 }); return a; };
  // transfer matrices from s = 0 (middle of the first, focusing magnet) to a grid of points, in both planes
  function along(G, d, p, n = 480) {
    const k = kOf(G, p), out = []; let X = [1, 0, 0, 1], Y = [1, 0, 0, 1], s = 0; const mg = magnets(d), kAt = (z) => { for (const m of mg) if (Math.abs(z - m.s) < LQ / 2) return m.sign * k; return 0; };
    const cuts = [...new Set([...Array.from({ length: n + 1 }, (_, i) => (i / n) * LINE), ...mg.flatMap((m) => [m.s - LQ / 2, m.s + LQ / 2])].filter((z) => z >= 0 && z <= LINE).map((z) => Number(z.toFixed(9))))].sort((a, b) => a - b);
    out.push({ s: 0, X, Y }); for (let i = 1; i < cuts.length; i++) { const z = cuts[i], q = kAt((z + s) / 2); X = mul(quad(q, z - s), X); Y = mul(quad(-q, z - s), Y); s = z; out.push({ s, X, Y }); } return out;
  }
  const EMIT = 6e-5, B0F = 4;                                           // rms emittance (m rad); starting beta when no matched beam exists
  function beam(G, d, p) {
    const Lt = lattice(G, d, p), P = along(G, d, p), bx = Lt.x.ok ? Lt.x.beta : B0F, by = Lt.y.ok ? Lt.y.beta : B0F, sg = (m, b) => Math.sqrt(EMIT * (m[0] * m[0] * b + (m[1] * m[1]) / b));
    return { ...Lt, stable: Lt.x.ok && Lt.y.ok, pts: P.map((q) => ({ s: q.s, sx: sg(q.X, bx), sy: sg(q.Y, by), X: q.X, Y: q.Y })), bx, by };
  }

  /* the ring */
  const rigid = (E, m) => { const g = (E * 1000) / m, p = Math.sqrt(Math.max(0, g * g - 1)) * m * 1e-3; return { g, p, beta: Math.sqrt(1 - 1 / (g * g)) }; };     // E total energy (GeV)
  const RCL = 2.8179403205e-15;                                         // classical electron radius
  function ring(E, rho, electron) {
    const m = electron ? ME : MP, r = rigid(E, m), B = (r.p * 1e9) / (C0 * rho), r0 = RCL * (ME / m), U = ((4 * PI) / 3) * r0 * m * 1e6 * r.beta ** 3 * r.g ** 4 / rho;     // eV per turn
    const wc = (1.5 * C0 * r.g ** 3) / rho, Ec = 6.582119569e-16 * wc;                  // critical photon energy (eV)
    return { ...r, B, U, Ec, lam: 1239.841984e-9 / Ec, frac: U / (E * 1e9), cone: 1 / r.g };
  }
  const maxE = (B, rho, m) => Math.sqrt((0.299792458 * B * rho) ** 2 + (m * 1e-3) ** 2);
  // radius at which an electron loses the fraction x of its energy each turn
  const lossRadius = (E, x) => ring(E, 1, true).U / (x * E * 1e9);
  // longitudinal map below transition: phase on the rising slope, w the scaled energy error, a = 2 pi Qs
  const QS = 0.025, stepRF = (ph, w, ps, a = TAU * QS) => { const w1 = w + (a * (Math.sin(ph) - Math.sin(ps))) / Math.cos(ps); return [ph - a * w1, w1]; };
  const ham = (ph, w, ps) => (w * w * Math.cos(ps)) / 2 + Math.cos(ph) + ph * Math.sin(ps);      // conserved by the smooth motion; separatrix through pi - ps
  function bucket(ps) {                          // right edge (unstable point), left edge, half-height, area relative to ps = 0
    const pu = PI - ps, Hs = ham(pu, 0, ps), w2 = (ph) => (2 * (Hs - Math.cos(ph) - ph * Math.sin(ps))) / Math.cos(ps); let a = ps, b = ps - TAU; if (ps < 1e-6) b = -PI; else { let lo = ps; while (lo > b && -w2(lo) > 0) lo -= 0.01; b = lo; }
    const w = (ph) => { const q = -w2(ph); return q > 0 ? Math.sqrt(q) : 0; }; void a; return { pu, pl: b, w, h: w(ps) };
  }
  const area = (ps) => { const q = bucket(ps), n = 4000; let s = 0; for (let i = 0; i < n; i++) s += 2 * q.w(lerp(q.pl, q.pu, (i + 0.5) / n)) * ((q.pu - q.pl) / n); return s * Math.sqrt(Math.cos(ps)); };
  const M = { f0, mom, cyclotron, edgeEnergy, RP, MP, ME, mul, drift, quad, kOf, cell, lattice, magnets, along, beam, LQ, APER, LINE, EMIT, ring, rigid, maxE, lossRadius, stepRF, ham, bucket, area, QS };
  (window.LabModels = window.LabModels || {})['particle-accelerators'] = M;

  /* ---------------- shared 3D parts ---------------- */
  const paints = (S) => ({ yoke: S.mat('#8d969f', { metal: 0.55, rough: 0.45 }), steel: S.mat('#cfd4da', { metal: 0.9, rough: 0.24 }), copper: S.mat('#d08a52', { metal: 0.95, rough: 0.22 }), coil: S.mat('#8a4a2c', { metal: 0.35, rough: 0.42, coat: 0.5 }), wind: S.mat('#5b4438', { metal: 0.45, rough: 0.4, coat: 0.5 }), dark: S.mat('#3a4047', { metal: 0.4, rough: 0.5 }), cut: S.mat('#b7bfc7', { metal: 0.45, rough: 0.55 }), white: S.mat('#eceef0', { rough: 0.4 }) });
  // a thin tube through many points, rebuilt fast, drawn after clear parts
  function cord(S, mat, radial = 6) {
    const TH = S.THREE, m = new TH.Mesh(new TH.BufferGeometry(), mat); m.frustumCulled = false; mat.transparent = true; mat.depthWrite = true; m.renderOrder = 5;
    m.draw = (P, r) => {
      const n = P.length; if (n < 2) { m.visible = false; return m; } m.visible = true; const pos = new Float32Array(n * radial * 3), nor = new Float32Array(n * radial * 3), idx = new Uint32Array((n - 1) * radial * 6); let N = [0, 0, 1];
      for (let i = 0; i < n; i++) {
        const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)]; let t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const l = Math.hypot(...t) || 1; t = t.map((q) => q / l);
        const k = N[0] * t[0] + N[1] * t[1] + N[2] * t[2]; let q = [N[0] - k * t[0], N[1] - k * t[1], N[2] - k * t[2]], ql = Math.hypot(...q); if (ql < 1e-3) { q = [0, t[2], -t[1]]; ql = Math.hypot(...q) || 1; } N = q.map((x) => x / ql);
        const B = [t[1] * N[2] - t[2] * N[1], t[2] * N[0] - t[0] * N[2], t[0] * N[1] - t[1] * N[0]];
        for (let j = 0; j < radial; j++) { const c = Math.cos((j / radial) * TAU), s = Math.sin((j / radial) * TAU), o = (i * radial + j) * 3; for (let x = 0; x < 3; x++) { const v = c * N[x] + s * B[x]; nor[o + x] = v; pos[o + x] = P[i][x] + r * v; } if (i < n - 1) { const e = i * radial + j, f = i * radial + ((j + 1) % radial); idx.set([e, e + radial, f, f, e + radial, f + radial], (i * radial + j) * 6); } }
      }
      m.geometry.dispose(); const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.BufferAttribute(pos, 3)); g.setAttribute('normal', new TH.BufferAttribute(nor, 3)); g.setIndex(new TH.BufferAttribute(idx, 1)); m.geometry = g; S.invalidate(); return m;
    };
    return m;
  }
  // join geometries into one
  function weld(TH, list) {
    const P = [], N = [], I = []; let base = 0; for (const g of list) { const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); } if (g.index) for (let i = 0; i < g.index.count; i++) I.push(base + g.index.getX(i)); else for (let i = 0; i < p.count; i++) I.push(base + i); base += p.count; g.dispose(); }
    const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new TH.Float32BufferAttribute(N, 3)); g.setIndex(I); return g;
  }
  /* a four-pole magnet of bore radius a and length len along x, as three geometries; poles at the angles listed (degrees) */
  function quadParts(TH, a, len, angles = [45, 135, 225, 315]) {
    const iron = [], coil = [], tip = [], put = (sh, l, ang, x0) => { const g = new TH.ExtrudeGeometry(sh, { depth: l, bevelEnabled: false, curveSegments: 8 }); g.translate(0, 0, x0 ?? -l / 2); const c = Math.cos(ang), s = Math.sin(ang); g.applyMatrix4(new TH.Matrix4().makeBasis(new TH.Vector3(0, c, s), new TH.Vector3(0, -s, c), new TH.Vector3(1, 0, 0))); return g; };
    for (const d of angles) {
      const ang = d * DEG, V = (u, w) => new TH.Vector2(u * a, w * a), p = []; for (let i = 0; i <= 14; i++) { const w = lerp(-0.78, 0.78, i / 14); p.push(V(Math.sqrt(1 + w * w), w)); } const head = [...p, V(1.75, 0.92), V(1.75, -0.92)]; tip.push(put(new TH.Shape(head), len, ang));
      iron.push(put(new TH.Shape([V(1.75, -0.92), V(1.75, 0.92), V(3.95, 0.92), V(3.95, -0.92)]), len, ang), put(new TH.Shape([V(3.95, -1.8), V(2.95, -2.95), V(4.05, -4.05), V(5.3, -2.3), V(5.3, 2.3), V(4.05, 4.05), V(2.95, 2.95), V(3.95, 1.8)]), len, ang));
      // winding: two straight sides and two ends round the pole
      for (const sg of [1, -1]) coil.push(put(new TH.Shape([V(1.95, sg * 0.97), V(3.3, sg * 0.97), V(3.3, sg * 1.5), V(1.95, sg * 1.5)]), len + 0.05 * a, ang));
      const end = new TH.Shape([V(1.95, -1.5), V(3.3, -1.5), V(3.3, 1.5), V(1.95, 1.5)]); coil.push(put(end, 0.55 * a, ang, len / 2 + 0.02 * a), put(end, 0.55 * a, ang, -len / 2 - 0.57 * a));
    }
    return { iron: weld(TH, iron), coil: weld(TH, coil), tip: weld(TH, tip) };
  }

  /* the cyclotron, in units of 0.1 m; the gap between the dees lies along x, the beam plane is z = 0 */
  function buildCyclotron(S) {
    const TH = S.THREE, MT = paints(S), root = new TH.Group(); S.add(root); const add = (g, m, sh = true) => { const q = new TH.Mesh(g, m); q.castShadow = sh; q.receiveShadow = true; root.add(q); return q; }, box = (s, p, m) => { const g = new TH.BoxGeometry(...s); g.translate(...p); return add(g, m); };
    // surface of revolution about z over a range of azimuth (radians)
    const turn = (pts, mat, a0 = 0, a = TAU, seg = 96) => { const g = new TH.LatheGeometry(pts.map((q) => new TH.Vector2(...q)), seg, 0, a); g.rotateX(PI / 2); g.rotateZ(PI / 2 + a0); return add(g, mat); };
    const ringSec = (r0, r1, z0, z1) => [[r0, z0], [r1, z0], [r1, z1], [r0, z1], [r0, z0]];
    const RPo = 5.9, G = 0.95;                                              // pole radius and half gap
    // lower pole and coil, whole; upper pole and coil, back half only
    turn([[0, -G - 2.2], [RPo, -G - 2.2], [RPo, -G - 0.12], [RPo - 0.12, -G], [0, -G]], MT.steel); turn(ringSec(6.15, 7.7, -G - 1.95, -G - 0.45), MT.coil); for (const z of [-G - 1.55, -G - 1.2, -G - 0.85]) turn(ringSec(6.1, 7.75, z - 0.02, z + 0.02), MT.dark);
    const YC = 2.5, seg = (r0, r1, z0, z1, mat) => { const a1 = Math.asin(YC / r1), p = []; for (let i = 0; i <= 60; i++) { const a = lerp(a1, PI - a1, i / 60); p.push(new TH.Vector2(r1 * Math.cos(a), r1 * Math.sin(a))); } if (r0 > 0) { const a0 = Math.asin(YC / r0); for (let i = 60; i >= 0; i--) { const a = lerp(a0, PI - a0, i / 60); p.push(new TH.Vector2(r0 * Math.cos(a), r0 * Math.sin(a))); } } const g = new TH.ExtrudeGeometry(new TH.Shape(p), { depth: z1 - z0, bevelEnabled: false, curveSegments: 4 }); g.translate(0, 0, z0); add(g, mat); };
    seg(0, RPo, G, G + 2.2, MT.steel); seg(6.15, 7.7, G + 0.45, G + 1.95, MT.coil); for (const z of [G + 1.55, G + 1.2, G + 0.85]) seg(6.1, 7.75, z - 0.02, z + 0.02, MT.dark);
    // yoke: base, two legs, and the back part of the top beam
    box([22, 11, 2.2], [0, 0, -G - 3.3], MT.yoke); for (const sg of [1, -1]) box([2.6, 5.5, 2 * G + 4.4], [sg * 9.7, 2.75, 0], MT.yoke); box([22, 3.0, 2.2], [0, 4.0, G + 3.3], MT.yoke);
    // vacuum chamber: floor lip and a low ring wall, with two ports where a beam can leave
    for (const a of [40, 220]) turn(ringSec(5.55, 5.75, -0.8, 0.45), MT.steel, a * DEG, 156 * DEG);
    // two hollow dees: floor, curved wall and (at the back) stems; lids left off
    const dee = (sg) => { const r = 5.25, y0 = 0.28, a0 = Math.asin(y0 / r), arcPts = []; for (let i = 0; i <= 48; i++) { const a = lerp(a0, PI - a0, i / 48); arcPts.push(new TH.Vector2(r * Math.cos(a), sg * r * Math.sin(a))); } const floor = new TH.ExtrudeGeometry(new TH.Shape(arcPts), { depth: 0.07, bevelEnabled: false }); floor.translate(0, 0, -0.55); add(floor, MT.copper);
      const wall = turn(ringSec(r - 0.07, r, -0.55, 0.4), MT.copper, (sg > 0 ? 0 : PI) + 25 * DEG, PI - a0 - 25 * DEG, 64); void wall; };
    dee(1); dee(-1);
    const rod = (a, b, r, m) => { const A = new TH.Vector3(...a), B = new TH.Vector3(...b), l = A.distanceTo(B), g = new TH.CylinderGeometry(r, r, l, 24); g.applyMatrix4(new TH.Matrix4().compose(A.clone().add(B).multiplyScalar(0.5), new TH.Quaternion().setFromUnitVectors(new TH.Vector3(0, 1, 0), B.clone().sub(A).normalize()), new TH.Vector3(1, 1, 1))); return add(g, m); };
    for (const x of [-1.5, 1.5]) { rod([x, 5.0, -0.1], [x, 10.6, -0.1], 0.22, MT.copper); rod([x, 5.76, -0.1], [x, 6.05, -0.1], 0.42, MT.white); rod([x, 7.9, -0.1], [x, 10.7, -0.1], 0.55, MT.steel); }
    rod([0, 0, -0.95], [0, 0, -0.35], 0.12, MT.white);                          // ion source
    return { root, MT, add, box, rod };
  }
  const halfTurn = (st, m = 26) => Array.from({ length: m + 1 }, (_, i) => { const a = (i / m) * PI, c = st.x - st.side * st.r; return [c + st.side * st.r * Math.cos(a), st.r * Math.sin(a) * st.side, 0]; });     // counterclockwise: side +1 runs y > 0 from +x to -x

  /* the ring: bending magnets, four-pole magnets between them, a cavity and the beam pipe */
  const RG = 7, NC = 12;                               // drawn radius and number of cells
  function buildRing(S) {
    const TH = S.THREE, MT = paints(S), root = new TH.Group(); S.add(root); const inst = (geo, mat, list) => { const im = new TH.InstancedMesh(geo, mat, list.length); list.forEach((m, i) => im.setMatrixAt(i, m)); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; root.add(im); return im; };
    const cellA = TAU / NC, half = 0.27 * cellA, arcSweep = (sec, a = half) => { const m = S.sweep((u) => { const x = lerp(-a, a, u); return [RG * Math.cos(x), RG * Math.sin(x), 0]; }, () => sec, { n: 16, up: [1, 0, 0], caps: true, add: false, c: '#888' }); return m.geometry; };
    const rect = (r0, r1, z0, z1) => [[r0, z0], [r1, z0], [r1, z1], [r0, z1]];
    // C-shaped magnets open to the outside, where the light comes out: back leg inside the ring, two poles, two coils
    const iron = weld(TH, [arcSweep(rect(-0.95, -0.5, -0.62, 0.62)), arcSweep(rect(-0.5, 0.34, 0.3, 0.62)), arcSweep(rect(-0.5, 0.34, -0.62, -0.3)), arcSweep(rect(-0.2, 0.24, 0.13, 0.3)), arcSweep(rect(-0.2, 0.24, -0.3, -0.13))]), coil = weld(TH, [arcSweep(rect(-0.46, -0.23, 0.13, 0.28), half * 1.05), arcSweep(rect(-0.46, -0.23, -0.28, -0.13), half * 1.05), arcSweep(rect(0.27, 0.45, 0.13, 0.28), half * 1.05), arcSweep(rect(0.27, 0.45, -0.28, -0.13), half * 1.05)]);
    const at = (a) => new TH.Matrix4().makeRotationZ(a), bend = Array.from({ length: NC }, (_, i) => at((i + 0.5) * cellA)); const ir = inst(iron, S.mat('c1', { metal: 0.35, rough: 0.36 }), bend); inst(coil, MT.coil, bend); void ir;
    // one four-pole magnet each side of every straight, except the straight that holds the cavity (angle 0)
    const Q = quadParts(TH, 0.12, 0.42), qs = []; for (let i = 1; i < NC; i++) for (const sg of [1, -1]) { const a = i * cellA + sg * 0.115 * cellA, m = new TH.Matrix4().makeRotationZ(a + PI / 2); m.setPosition(RG * Math.cos(a), RG * Math.sin(a), 0); qs.push(m); }
    inst(Q.iron, S.mat('c2', { metal: 0.35, rough: 0.36 }), qs); inst(Q.coil, MT.wind, qs); inst(Q.tip, MT.steel, qs);
    // beam pipe, cavity of three rounded cells, stands
    const pipe = new TH.Mesh(new TH.TorusGeometry(RG, 0.075, 14, 240), MT.steel); pipe.castShadow = true; root.add(pipe);
    { const prof = [], w = 0.225; for (let i = 0; i <= 72; i++) { const x = (i / 72) * 3 * w * 2 - 3 * w; prof.push(new TH.Vector2(0.11 + 0.36 * Math.pow(Math.abs(Math.cos((x / (2 * w)) * PI)), 0.7), x)); } const g = new TH.LatheGeometry(prof, 48); const c = new TH.Mesh(g, MT.copper); c.position.set(RG, 0, 0); c.castShadow = true; root.add(c); }
    const legs = [...Array.from({ length: NC }, (_, i) => { const a = (i + 0.5) * cellA; return new TH.Matrix4().makeRotationZ(a).setPosition((RG - 0.4) * Math.cos(a), (RG - 0.4) * Math.sin(a), -0.95); }), ...qs.map((m) => { const p = new TH.Vector3().setFromMatrixPosition(m); return new TH.Matrix4().makeRotationZ(Math.atan2(p.y, p.x)).setPosition(p.x, p.y, -0.96); })]; inst(new TH.BoxGeometry(0.34, 0.34, 0.66), MT.dark, legs);
    // injection line coming in on a tangent
    { const a = 3 * cellA, d = [-Math.sin(a), Math.cos(a)], P = (s, o) => [RG * Math.cos(a) + d[0] * s + Math.cos(a) * o, RG * Math.sin(a) + d[1] * s + Math.sin(a) * o, 0]; const line = []; for (let i = 0; i <= 30; i++) { const s = -5.2 + (i / 30) * 5.0, o = 0.0 + 0.11 * s * s * 0.42; line.push(P(s, o)); } const t = S.tube(line, { r: 0.055, c: '#cfd4da', metal: 0.9, rough: 0.25, add: false }); root.add(t); }
    return { root, MT, cellA };
  }

  /* ================= 1. the cyclotron (3D) ================= */
  D['pa-cyclotron'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, ph = ctx.host.clientWidth < 560, shaped = Math.round(v.shape) === 1, C = cyclotron(v.B, v.V, v.df / 100, shaped); Object.assign(st, { v, C });
      if (!st.frame || !st.frame.isConnected) {
        st.anim?.stop(); ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); st.bar = L.h('div', '', st.frame);
        const row = L.h('div', 'lab-row', st.frame); st.a = L.h('div', 'lab-col', row); st.b = L.h('div', 'lab-col', row); st.cap2 = L.h('p', 'lab-cap', st.a); st.g2 = L.h('div', '', st.a); st.cap3 = L.h('p', 'lab-cap', st.b); st.g3 = L.h('div', '', st.b); st.f = 1; st.again = true;
        st.anim = L.animator(st.bar, (dt, t, lab) => { if (dt > 0) { if (st.f >= 1 && st.again) st.f = 0; st.again = false; const n = st.C.steps.length; st.f = Math.min(1, st.f + dt / clamp(n / 14, 5, 14)); } st.show?.(st.f); const i = Math.min(st.C.steps.length - 1, Math.floor(st.f * st.C.steps.length)); lab.textContent = T(`turn ${Math.floor(i / 2) + 1}, ${fmt(st.C.steps[i].K, 2)} MeV`, `${Math.floor(i / 2) + 1} 周目、${fmt(st.C.steps[i].K, 2)} MeV`); if (st.f >= 1) { st.again = true; return false; } return true; }, { autoplay: false, playLabel: T('Inject', '入射する') });
      }
      L.setText(st.cap1, st.__flat ? T('The path of a proton seen from above. The gap between the two dees runs across the middle.', '上から見た陽子の道筋です。2 つの電極の隙間は、中央を横に走っています。') : T(tx`A cyclotron with its front cut open: the near part of the upper pole, coil and yoke is gone, and the lids of the two hollow copper dees are off. The proton starts in the center and is kicked every time it crosses the gap between the dees. The orange arrow shows which way the voltage pushes. Press Inject.`, tx`前側を切り開いたサイクロトロンです。上の磁極、コイル、鉄の枠の手前側を外し、中空の 2 つの銅の電極（ディー）のふたも外してあります。陽子は中心から出発し、電極の間の隙間を渡るたびに押されます。オレンジの矢印は、電圧が押す向きです。「入射する」を押してください。`));
      L.setText(st.cap2, T(tx`Energy gained, turn by turn. The dashed line is the energy at which a proton would reach the edge of the magnet.`, tx`1 周ごとに増えていくエネルギーです。破線は、陽子が磁石の縁に届くときのエネルギーです。`));
      L.setText(st.cap3, T(tx`When the proton crosses the gap, measured against the radio wave. At \(0^\circ\) it gets the full push; at \(\pm90^\circ\) it gets none.`, tx`電波に対して、陽子がいつ隙間を渡るかです。\(0^\circ\) なら最大限に押され、\(\pm90^\circ\) ではまったく押されません。`));
      const s = C.steps, nT = Math.max(4, C.n * 1.05), Ke = edgeEnergy(v.B, RP, shaped), top = Math.max(C.K, Ke) * 1.15; st.g2.replaceChildren(); st.g3.replaceChildren();
      const f = L.fig(st.g2, { x: [0, nT], y: [0, top], aspect: 0.72, maxH: 300, xlabel: T('turn', '周回の数'), ylabel: T('energy (MeV)', 'エネルギー（MeV）') }); f.hline(Ke, { c: 'muted', dash: '6 4' }); f.line(s.map((q) => [q.k / 2, q.K]), { c: 'c1', w: 2.6 }); f.dot(C.n, C.K, { c: 'hl', r: 6 });
      const h = L.fig(st.g3, { x: [0, nT], y: [-118, 118], aspect: 0.72, maxH: 300, xlabel: T('turn', '周回の数'), ylabel: T('timing (degrees of the wave)', 'タイミング（波の角度）'), ticksY: [[-90, '−90'], [-45, '−45'], [0, '0'], [45, '45'], [90, '90']] }); for (const y of [90, -90]) h.hline(y, { c: 'c2', dash: '6 4' }); h.text(nT * 0.02, 90, T('too late: pushed backward', '遅すぎる：逆に押される'), { small: true, anchor: 'start', dy: 16, c: 'c2' }); h.line(s.map((q) => [q.k / 2, q.ph / DEG]), { c: 'c1', w: 2.6 }); h.dot(C.n, s[s.length - 1].ph / DEG, { c: 'hl', r: 6 });
      ctx.readout([
        { k: T('energy reached', '到達したエネルギー'), v: tx`\(${fmt(C.K, 1)}\ \mathrm{MeV}\)`, tone: 'key' }, { k: T('result', '結果'), v: C.end === 'out' ? T('reaches the edge', '縁に届いた') : T('falls out of step', '足並みが乱れた'), tone: C.end === 'out' ? 'good' : 'warn' }, { k: T('turns', '周回の数'), v: fmt(C.n, 0) }, { k: T('radio frequency', '電波の周波数'), v: tx`\(${fmt(C.f / 1e6, 2)}\ \mathrm{MHz}\)` },
        { k: T('radius of the last turn', '最後の周回の半径'), v: tx`\(${fmt(C.r * 100, 1)}\ \mathrm{cm}\)` }, { k: T('speed', '速さ'), v: tx`\(${fmt(100 * Math.sqrt(1 - 1 / (1 + C.K / MP) ** 2), 1)}\%\)` + T(' of light', '（光の速さに対して）') },
      ], C.end === 'out' ? (shaped ? T('The field grows toward the edge just enough to make up for the growing mass, so every turn takes the same time and the push always comes at the right moment.', '磁場が縁へ向かって少しずつ強くなり、増えていく質量をちょうど補います。どの周回も同じ時間で終わり、いつも正しいタイミングで押されます。') : T('It gets out before the timing goes wrong. A strong push and few turns are the only cure in an even field.', 'タイミングが狂う前に外へ出られました。一様な磁場では、強く押して周回を減らすしか手がありません。')) : T('A fast proton acts heavier than a slow one, so it takes longer to go round. It arrives later and later at the gap, until the voltage has turned against it.', '速い陽子は遅い陽子より重くなったようにふるまい、1 周に時間がかかります。隙間に着くのがだんだん遅れ、ついには電圧の向きが逆になってしまいます。'));
      L.view3d(ctx, v, {
        host: st.v3, aspect: ph ? 0.95 : 0.62, maxH: 600, camera: [6, -24, 17.5], target: [0, 0, -0.5], fov: ph ? 44 : 33, envIntensity: 0.95, keyIntensity: 1.4,
        label: T('3D cutaway of a cyclotron with a proton spiraling outward. Drag to rotate.', '陽子がらせんを描いて外へ広がるサイクロトロンの 3D 断面模型。ドラッグで回転します。'),
        init(S) {
          S.backdrop(); const mc = buildCyclotron(S); st.path = cord(S, S.mat('#ffb81f', { glow: 0.6, rough: 0.35 })); S.add(st.path); st.ball = S.sphere([0, 0, 0], 0.17, { c: '#fff0b8', glow: 1.5 }); st.ball.castShadow = false; st.kick = S.arrow([0, 0, 0], [0, 1, 0], { c: 'c2', r: 0.06, glow: 0.4, noShadow: true }); st.out = cord(S, S.mat('#ffb81f', { glow: 0.6, rough: 0.35 })); S.add(st.out); void mc;
          const lb = (t, p, to) => S.label(t, p, { small: true, align: 'middle', to }); lb(T('upper pole (cut)', '上の磁極（断面）'), [-3.4, 0, 6.6], [-3.2, 2.5, 2.3]); lb(T('coil', 'コイル'), [9.4, -5.4, 1.6], [7.2, -2.2, -1.4]); lb(T('copper dees', '銅の電極'), [-7.8, -6.6, 1.2], [-3.6, -3.7, 0.3]); lb(T('iron yoke', '鉄の枠'), [9.7, -4.6, -4.8], [9.4, -5.5, -4.2]);
          st.show = (k) => {
            const s2 = st.C.steps, x = k * s2.length, i = Math.min(s2.length - 1, Math.floor(x)), fr = k >= 1 ? 1 : x - i, P = []; for (let j = 0; j <= i; j++) { const seg = halfTurn(s2[j]).map((q) => q.map((c) => c * 10)); if (j < i) P.push(...seg.slice(0, -1)); else P.push(...seg.slice(0, Math.max(2, Math.ceil(fr * 26) + 1))); }
            st.path.draw(P, clamp((2.4 * s2[s2.length - 1].r) / (s2.length / 2), 0.009, 0.035)); const a = fr * PI, q = s2[i], c = q.x - q.side * q.r; st.ball.at([(c + q.side * q.r * Math.cos(a)) * 10, q.side * q.r * Math.sin(a) * 10, 0]);
            // the push at the gap: direction and size of the voltage now (the wave runs half a cycle per half turn)
            const e = Math.cos(q.ph + a) * q.side; st.kick.set([q.x * 10 + (q.side > 0 ? 0.9 : -0.9), -0.7 * e, 0.5], [0, 1.4 * e, 0]);
            if (k >= 1 && st.C.end === 'out') { const xe = (q.x - 2 * q.side * q.r) * 10; st.out.draw([[xe, 0, 0], [xe, -q.side * 5, 0], [xe, -q.side * 11, 0]], 0.032); } else st.out.draw([], 0);
          };
        },
        update() { st.show(st.f ?? 1); },
        fallback() { if (!st.__flat) { st.__flat = true; setTimeout(() => ctx.redraw()); } st.v3.replaceChildren(); const m = L.fig(st.v3, { x: [-58, 58], y: [-58, 58], equal: true, maxH: 430, xlabel: 'cm' }); m.circle(0, 0, 52, { c: 'muted', w: 2 }); m.seg([-52, 0], [52, 0], { c: 'c2', w: 2 }); m.line(s.flatMap((q) => halfTurn(q, 16).map((p) => [p[0] * 100, p[1] * 100])), { c: 'hl', w: 1.3 }); },
      });
    },
  };

  /* ================= 2. strong focusing (3D) ================= */
  const XS = 2.5, YS = 10;                          // drawn units per meter, along and across the beam
  D['pa-focusing'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, ph = ctx.host.clientWidth < 560, R = beam(v.G, v.d, v.p), x0 = v.x0 / 1000; Object.assign(st, { v, R });
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); const row = L.h('div', 'lab-row is-wide', st.frame); st.a = L.h('div', 'lab-col', row); st.b = L.h('div', 'lab-col', row); st.cap2 = L.h('p', 'lab-cap', st.a); st.g2 = L.h('div', '', st.a); st.leg = L.h('div', '', st.a); st.cap3 = L.h('p', 'lab-cap', st.b); st.g3 = L.h('div', '', st.b);
      }
      L.setText(st.cap1, st.__flat ? T('Beam width along the line, sideways above and up-and-down below.', 'ビームの幅です。上が左右、下が上下の幅を表します。') : T(tx`A line of four-pole magnets with their upper halves lifted off, except the last. Blue magnets squeeze the beam sideways and let it spread up and down; orange ones do the opposite. The glowing body is the beam, the gold thread one particle in it. Drag the gold point to start that particle off center. The line is 12 m long, drawn four times shorter than true.`, tx`4 つの磁極をもつ磁石の列です。最後の 1 台を除いて、上半分を外してあります。青い磁石はビームを左右に絞って上下には広げ、オレンジの磁石はその逆をします。光る立体がビーム、金色の糸がその中の 1 個の粒子です。金色の点をドラッグすると、粒子の出発点を中心からずらせます。列の長さは 12 m で、長さ方向は 4 分の 1 に縮めて描いています。`));
      L.setText(st.cap2, T(tx`Half-width of the beam (two standard deviations): sideways upward, up-and-down downward. Bars mark the magnets; the dashed lines are the walls. Gold is the single particle.`, tx`ビームの半幅（標準偏差の 2 倍）です。上側に左右の幅、下側に上下の幅を描いています。帯は磁石、破線は管の壁です。金色は 1 個の粒子です。`));
      L.setText(st.cap3, T(tx`The gold particle each time it passes the middle of a blue magnet: how far off center, and at what angle. A stable line keeps it on one ellipse.`, tx`金色の粒子が青い磁石の中央を通るたびの、中心からのずれと進む角度です。安定な列なら、点は 1 つの楕円の上にとどまります。`));
      st.g2.replaceChildren(); st.g3.replaceChildren(); const mm = 75, f = L.fig(st.g2, { x: [0, LINE], y: [-mm, mm], aspect: 0.62, maxH: 330, xlabel: T('distance along the line (m)', '列に沿った距離（m）'), ylabel: 'mm' }); for (const m of magnets(v.d)) f.rect(Math.max(0, m.s - LQ / 2), -mm, m.s === 0 ? LQ / 2 : LQ, 2 * mm, { c: m.sign > 0 ? 'c1' : 'c2', fo: 0.2, nostroke: true, layer: 'under' });
      for (const y of [60, -60]) f.hline(y, { c: 'ink', dash: '6 4', w: 1.2 }); const cap = (x) => Math.min(x, 400), P = R.pts; f.area(P.map((q) => [q.s, cap(2000 * q.sx)]), { c: 'c1', fo: 0.28 }); f.area(P.map((q) => [q.s, -cap(2000 * q.sy)]), { c: 'c2', fo: 0.28 }); f.line(P.map((q) => [q.s, cap(2000 * q.sx)]), { c: 'c1', w: 2.2 }); f.line(P.map((q) => [q.s, -cap(2000 * q.sy)]), { c: 'c2', w: 2.2 }); f.line(P.map((q) => [q.s, clamp(q.X[0] * x0 * 1000, -400, 400)]), { c: 'hl', w: 2 });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('sideways', '左右') }, { c: 'c2', label: T('up and down', '上下') }, { c: 'hl', label: T('one particle', '1 個の粒子') }]);
      let q = [x0, 0]; const pts = [q]; for (let i = 0; i < 80; i++) { q = [R.X[0] * q[0] + R.X[1] * q[1], R.X[2] * q[0] + R.X[3] * q[1]]; if (Math.abs(q[0]) > 0.2) break; pts.push(q); } const xm = R.stable ? Math.max(12, Math.abs(v.x0) * 1.35) : 70, ym = R.stable ? Math.max(4, (Math.abs(v.x0) / R.bx) * 1.35) : 60, g = L.fig(st.g3, { x: [-xm, xm], y: [-ym, ym], aspect: 0.95, maxH: 330, xlabel: T('off center (mm)', '中心からのずれ（mm）'), ylabel: T('angle (thousandths)', '角度（1000 分の 1）') });
      if (R.stable) { const J = Math.abs(v.x0); g.line(L.sample(0, TAU, 90, (a) => [J * Math.cos(a), (J / R.bx) * Math.sin(a)]), { c: 'c1', w: 1.4, op: 0.6 }); } pts.forEach((p, i) => g.dot(p[0] * 1000, p[1] * 1000, { c: i === 0 ? 'c2' : 'hl', r: i === 0 ? 6 : 3.5 }));
      const w = Math.max(...P.map((z) => 2000 * Math.max(z.sx, z.sy)));
      ctx.readout([
        { k: T('the line is', 'この列は'), v: R.stable ? T('stable', '安定') : v.G === 0 ? T('without focusing', '集束なし') : T('unstable', '不安定'), tone: R.stable ? 'good' : 'warn' }, { k: T('focal length of one magnet', '磁石 1 台の焦点距離'), v: v.G > 0 ? tx`\(${fmt(R.f, 2)}\ \mathrm{m}\)` : '∞', tone: 'key' }, { k: T('spacing', '間隔'), v: tx`\(${fmt(v.d, 1)}\ \mathrm{m}\)` },
        { k: T('swing per pair of magnets', '磁石 1 組あたりの振動の進み'), v: R.stable ? tx`\(${fmt(R.x.mu / DEG, 0)}^\circ\)` : T('none', 'なし') }, { k: T('widest point of the beam', 'ビームの最大の半幅'), v: w > 500 ? T('lost on the wall', '壁に当たって失われる') : tx`\(${fmt(w, 0)}\ \mathrm{mm}\)`, tone: w > 60 ? 'warn' : undefined },
      ], R.stable ? T('A lens bends hardest what is farthest from the center. The beam is always wide in the magnet that squeezes it and narrow in the one that spreads it, so the squeezing wins.', 'レンズは、中心から遠いものほど強く曲げます。ビームは、絞る磁石の中ではいつも太く、広げる磁石の中では細いので、差し引きで絞る方が勝ちます。') : v.G === 0 ? T('With no magnets every small angle keeps growing into distance, and the beam simply spreads.', '磁石がなければ、わずかな角度もそのまま距離になって広がり、ビームは太くなる一方です。') : T('The magnets are too strong for their spacing. Particles are thrown across the axis so hard that each magnet finds them farther out than the last.', '間隔のわりに磁石が強すぎます。粒子は中心を越えて強く振られ、磁石に着くたびに前より外側にいます。'));
      L.view3d(ctx, v, {
        host: st.v3, aspect: ph ? 0.95 : 0.56, maxH: 580, camera: [-15, -26, 17], target: [0.6, 0, -0.9], fov: ph ? 58 : 33, envIntensity: 0.95, keyIntensity: 1.4,
        label: T('3D line of four-pole magnets with a beam passing through. Drag to rotate.', '4 極の磁石の列をビームが通り抜ける 3D 模型。ドラッグで回転します。'),
        init(S) {
          S.backdrop(); const TH = S.THREE, MT = paints(S), a = APER * YS, low = quadParts(TH, a, LQ * XS, [225, 315]), all = quadParts(TH, a, LQ * XS), blue = S.mat('c1', { metal: 0.35, rough: 0.35 }), org = S.mat('c2', { metal: 0.35, rough: 0.35 });
          const mk = (g, m, n) => { const im = new TH.InstancedMesh(g, m, n); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; S.add(im); return im; }; st.mg = { b: mk(low.iron, blue, 13), o: mk(low.iron, org, 13), c: mk(low.coil, MT.wind, 26), t: mk(low.tip, MT.steel, 26) }; st.last = new TH.Group(); S.add(st.last); st.lastIron = new TH.Mesh(all.iron, blue); for (const m of [st.lastIron, new TH.Mesh(all.coil, MT.wind), new TH.Mesh(all.tip, MT.steel)]) { m.castShadow = m.receiveShadow = true; st.last.add(m); } st.cols = [blue, org];
          st.beds = mk(new TH.BoxGeometry(0.8, 3.2, 1.0), MT.dark, 14); const rail = new TH.Mesh(new TH.BoxGeometry(LINE * XS + 3, 3.8, 0.3), MT.yoke); rail.position.z = -4.45; rail.castShadow = rail.receiveShadow = true; S.add(rail);
          st.body = S.surface(() => [0, 0, 0], { u: [0, 1], v: [0, 1], nu: 260, nv: 28, c: S.dark ? '#ffd98a' : '#ffb347', glow: 0.35, opacity: 0.62, rough: 0.5, coat: 0 }); st.body.castShadow = false; st.thread = cord(S, S.mat('#ffb81f', { glow: 0.7, rough: 0.35 })); S.add(st.thread);
          st.h = S.handle([0, 0, 0], { r: 0.24, plane: [[1, 0, 0], [-LINE * XS / 2 - 0.9, 0, 0]], onDrag: (p) => { ctx.set('x0', (p.y / YS) * 1000); return [-LINE * XS / 2 - 0.9, (st.v.x0 / 1000) * YS, 0]; } });
          S.label(T('squeezes sideways', '左右に絞る'), [-15.2, 0, 4.4], { small: true, c: 'c1', align: 'middle', to: [-15, -1.9, -0.75] }); S.label(T('squeezes up and down', '上下に絞る'), [-8.6, 0, 5.4], { small: true, c: 'c2', align: 'middle', to: [-11.25, 1.9, -0.75] });
        },
        update(S) {
          const TH = S.THREE, mg = magnets(st.v.d), X = (s) => s * XS - LINE * XS / 2, M4 = new TH.Matrix4(), n = mg.length; let b = 0, o = 0; mg.forEach((m, i) => { M4.makeTranslation(X(m.s), 0, 0); if (i < n - 1) { if (m.sign > 0) st.mg.b.setMatrixAt(b++, M4); else st.mg.o.setMatrixAt(o++, M4); st.mg.c.setMatrixAt(i, M4); st.mg.t.setMatrixAt(i, M4); } M4.makeTranslation(X(m.s), 0, -3.8); st.beds.setMatrixAt(i, M4); }); st.mg.b.count = b; st.mg.o.count = o; st.mg.c.count = st.mg.t.count = n - 1; st.beds.count = n; for (const m of [st.mg.b, st.mg.o, st.mg.c, st.mg.t, st.beds]) m.instanceMatrix.needsUpdate = true;
          st.last.position.x = X(mg[n - 1].s); st.lastIron.material = st.cols[mg[n - 1].sign > 0 ? 0 : 1];
          // the beam ends where its edge meets the wall
          const P2 = st.R.pts, N = P2.length - 1, stop = P2.findIndex((z) => 2 * Math.max(z.sx, z.sy) > 0.075), E = stop < 0 ? N : Math.max(4, stop); st.body.update((u, w) => { const z = P2[Math.round(u * E)], a = w * TAU; return [X(z.s), 2 * z.sx * YS * Math.cos(a), 2 * z.sy * YS * Math.sin(a)]; });
          const y0 = st.v.x0 / 1000, th = []; for (const z of P2) { const y = z.X[0] * y0; if (Math.abs(y) > 0.075) break; th.push([X(z.s), y * YS, 0]); } st.thread.draw([[X(0) - 0.9, y0 * YS, 0], ...th], 0.06); st.h.at([X(0) - 0.9, y0 * YS, 0]); S.invalidate();
        },
        fallback() { if (!st.__flat) { st.__flat = true; setTimeout(() => ctx.redraw()); } st.v3.replaceChildren(); const m = L.fig(st.v3, { x: [0, LINE], y: [-75, 75], aspect: 0.4, maxH: 340, xlabel: 'm', ylabel: 'mm' }); for (const z of magnets(v.d)) m.rect(z.s - LQ / 2, -75, LQ, 150, { c: z.sign > 0 ? 'c1' : 'c2', fo: 0.3, nostroke: true }); m.area(R.pts.map((z) => [z.s, cap(2000 * z.sx)]), { c: 'c1' }); m.area(R.pts.map((z) => [z.s, -cap(2000 * z.sy)]), { c: 'c2' }); },
      });
    },
  };

  /* ================= 3. the synchrotron (3D) ================= */
  const NAMED = [['LHC', 6800, 2804, 0], ['LEP', 104.5, 3026, 1], ['SPring-8', 8, 39.3, 1]];
  const eV = (x) => (x >= 1e9 ? [x / 1e9, 'GeV'] : x >= 1e6 ? [x / 1e6, 'MeV'] : x >= 1e3 ? [x / 1e3, 'keV'] : x >= 0.1 ? [x, 'eV'] : [x, 'eV']);
  const evTex = (x) => { const [a, u] = eV(x); return a < 0.01 ? tx`\(${a.toExponential(1).replace(/e([+-]?)(\d+)/, (_, s, d) => `\\times10^{${s === '-' ? '-' : ''}${d}}`)}\ \mathrm{${u}}\)` : tx`\(${fmt(a, a < 10 ? 2 : a < 100 ? 1 : 0)}\ \mathrm{${u}}\)`; };
  D['pa-synchrotron'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, ph = ctx.host.clientWidth < 560, el = Math.round(v.kind) === 1, E = Math.pow(10, v.lE), rho = Math.pow(10, v.lr), R = ring(E, rho, el), ps = v.ps * DEG, B = bucket(ps); Object.assign(st, { v, R, el, ps, B });
      if (!st.frame || !st.frame.isConnected) {
        st.anim?.stop(); ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); st.bar = L.h('div', '', st.frame); const row = L.h('div', 'lab-row', st.frame); st.a = L.h('div', 'lab-col', row); st.b = L.h('div', 'lab-col', row); st.cap2 = L.h('p', 'lab-cap', st.a); st.g2 = L.h('div', '', st.a); st.cap3 = L.h('p', 'lab-cap', st.b); st.g3 = L.h('div', '', st.b); st.leg = L.h('div', '', st.frame);
        st.seed = () => { st.cl = L.seq(260, (i) => { const a = (i * 0.8191725) % 1, b = (i * 0.6710436) % 1; return [st.ps + (a - 0.5) * 3.2, (b - 0.5) * 1.6]; }); st.turn = 0; }; st.seed();
        st.go = (n) => { for (let j = 0; j < n; j++) { st.cl = st.cl.map(([p, w]) => (Math.abs(p) > 30 ? [p, w] : stepRF(p, w, st.ps))); st.turn++; } }; st.go(60);
        st.anim = L.animator(st.bar, (dt, t, lab) => { if (dt > 0) { st.acc = (st.acc ?? 0) + dt * 24; const n = Math.floor(st.acc); st.acc -= n; if (n) { st.go(n); st.cloud?.(); } } lab.textContent = T(`${st.turn} turns`, `${st.turn} 周`); return true; }, { autoplay: false, restart: true, onRestart: () => { st.seed(); st.cloud?.(); } });
      }
      if (st.lastPs !== v.ps) { if (st.lastPs !== undefined) { st.seed(); st.go(60); } st.lastPs = v.ps; }
      L.setText(st.cap1, st.__flat ? T('The ring from above, with its bunches.', '上から見た輪と、その中の粒子の塊です。') : T(tx`A small synchrotron: blue bending magnets, orange four-pole magnets, one copper cavity at the front right, and bunches of particles (gold) in the pipe. The ring always looks the same size here; the slider sets its true bending radius. For fast electrons, each blue magnet throws out a fan of light. The fans are drawn far wider than they are.`, tx`小型のシンクロトロンです。青い磁石が軌道を曲げ、オレンジの 4 極の磁石がビームを絞ります。右手前の銅の部品が加速空洞で、管の中を粒子の塊（金色）が回ります。輪はいつも同じ大きさで描いており、本当の曲げ半径はスライダーで決めます。速い電子の場合、青い磁石のそれぞれから光が扇のように飛び出します。扇は実際よりずっと広く描いています。`));
      L.setText(st.cap2, T(tx`The bunch against the radio wave (gray). Across: when a particle arrives. Up: its extra energy. Inside the curve it is caught and circles; outside it is lost.`, tx`電波（灰色）に対する粒子の塊です。横は到着のタイミング、縦は余分なエネルギーです。曲線の内側の粒子は捕まって回り続け、外側の粒子は失われます。`));
      L.setText(st.cap3, T(tx`Radius against energy. Left of the blue lines iron or superconducting magnets are strong enough; along the orange line electrons lose a thousandth of their energy on every turn. Drag the gold point.`, tx`エネルギーと半径の関係です。青い線より左なら、鉄の磁石や超伝導磁石の強さで足ります。オレンジの線の上では、電子が 1 周ごとにエネルギーの 1000 分の 1 を失います。金色の点をドラッグしてください。`));
      st.g2.replaceChildren(); st.g3.replaceChildren(); const f = L.fig(st.g2, { x: [-PI, PI], y: [-2.6, 2.6], aspect: 0.86, maxH: 340, xlabel: T('arrival time (phase of the wave)', '到着のタイミング（波の位相）'), ylabel: T('extra energy', '余分なエネルギー'), piX: true, ticksY: [[0, '0']] }); st.fig = f;
      f.line(L.sample(-PI, PI, 120, (x) => [x, 2.2 * Math.sin(x)]), { c: 'muted', w: 1.8 }); f.hline(2.2 * Math.sin(ps), { c: 'muted', w: 1 }); const top = L.sample(B.pl, B.pu, 160, (x) => [x, B.w(x)]).filter((q) => q[0] >= -PI); f.poly([...top, ...top.slice().reverse().map((q) => [q[0], -q[1]])], { c: 'c3', w: 2.2, fo: 0.12 }); f.dot(ps, 2.2 * Math.sin(ps), { c: 'c2', r: 5, layer: 'main' }); f.text(-PI, 2.2 * Math.sin(ps), T('push needed', '必要な強さ'), { small: true, anchor: 'start', dx: 6, dy: -6, layer: 'main', c: 'c2' });
      st.cloud = () => { f.clear('over'); for (const [p, w] of st.cl) if (Math.abs(p) < PI && Math.abs(w) < 2.6) f.dot(p, w, { c: 'hl', r: 2.4 }); }; st.cloud();
      const h = L.fig(st.g3, { x: [-0.3, 4], y: [0, 4], aspect: 0.86, maxH: 340, xlabel: T('energy (GeV)', 'エネルギー（GeV）'), ylabel: T('bending radius (m)', '曲げ半径（m）'), ticksX: [[0, '1'], [1, '10'], [2, '100'], [3, '1000'], [4, '10⁴']], ticksY: [[0, '1'], [1, '10'], [2, '100'], [3, '1000'], [4, '10⁴']] }), m = el ? ME : MP; for (const [b, da, t] of [[2, '', T('iron, 2 T', '鉄 2 T')], [8.3, '6 4', T('superconducting, 8.3 T', '超伝導 8.3 T')]]) { h.line(L.sample(-0.3, 4, 90, (x) => { const g = Math.pow(10, x); return g * 1000 > m * 1.0005 ? [x, Math.log10((rigid(g, m).p * 1e9) / (C0 * b))] : [x, NaN]; }), { c: 'c1', w: 2.2, dash: da || undefined }); const x = b === 2 ? 2.35 : 1.9, y = Math.log10((Math.pow(10, x) * 1e9) / (C0 * b)); h.text(x, y, t, { small: true, anchor: b === 2 ? 'end' : 'start', dx: b === 2 ? -8 : 6, dy: b === 2 ? 0 : 14, c: 'c1' }); }
      h.line(L.sample(-0.3, 4, 60, (x) => [x, Math.log10(lossRadius(Math.pow(10, x), 1e-3))]), { c: 'c2', w: 2.2, op: el ? 1 : 0.35 }); h.text(1.05, 3.3, T('electrons lose 1/1000 a turn', '電子が 1 周で 1/1000 を失う'), { small: true, anchor: 'end', dx: 40, c: 'c2' }); for (const [t, e, r, k] of NAMED) if ((k === 1) === el || k === 1) { h.dot(Math.log10(e), Math.log10(r), { c: 'ink', r: 4 }); h.text(Math.log10(e), Math.log10(r), t, { small: true, dy: -9 }); }
      h.handle(v.lE, v.lr, { c: 'hl', label: T('energy and radius', 'エネルギーと半径'), bounds: [-0.3, 4, 0.5, 3.6], onDrag: (x, y) => { ctx.set('lE', x, true); ctx.set('lr', y); } });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c3', label: T('region where particles are caught', '粒子が捕まる領域') }, { c: 'muted', label: T('radio wave', '電波') }, { c: 'hl', kind: 'dot', label: T('particles; your ring', '粒子、選んだ輪') }]);
      const inside = st.cl.filter(([p, w]) => p > B.pl - 0.3 && p < B.pu && Math.abs(w) <= B.w(clamp(p, B.pl, B.pu)) + 0.05).length / st.cl.length, hard = R.B > 8.4;
      ctx.readout([
        { k: T('field the magnets need', '磁石に必要な磁場'), v: tx`\(${fmt(R.B, R.B < 1 ? 3 : 2)}\ \mathrm{T}\)`, tone: hard ? 'warn' : 'key' }, { k: T('energy lost as light each turn', '1 周ごとに光で失うエネルギー'), v: evTex(R.U), tone: R.frac > 0.05 ? 'warn' : undefined }, { k: T('typical photon', '典型的な光子'), v: evTex(R.Ec) },
        { k: T('time runs slower for it by', '粒子の時間の遅れ'), v: tx`\(${fmt(R.g, R.g < 100 ? 1 : 0)}\)` + T(' times', ' 倍') }, { k: T('particles still caught', '捕まっている粒子'), v: tx`\(${fmt(100 * inside, 0)}\%\)` },
      ], hard ? T('No magnet built for a ring this large holds such a field. Make the ring bigger or the energy smaller.', 'この強さの磁場を保てる加速器用の磁石はありません。輪を大きくするか、エネルギーを下げてください。') : el && R.frac > 0.02 ? T('The electrons throw away so much light that the cavity can hardly refill them. This is what stops electron rings, not the magnets.', '電子が光として捨てるエネルギーが多すぎて、加速空洞で補うのが難しくなっています。電子の輪の限界を決めるのは、磁石ではなくこの光です。') : el ? T('Electrons shine. The light leaves along the direction of flight, and rings like this are built to use it.', '電子は光を出します。光は飛ぶ方向に沿って出ていき、それを使うためにつくられた輪もあります。') : T('Protons are 1836 times heavier than electrons and hardly shine at all. For them the limit is the strength of the bending magnets.', '陽子は電子の 1836 倍も重く、ほとんど光りません。陽子の限界を決めるのは、軌道を曲げる磁石の強さです。'));
      L.view3d(ctx, v, {
        host: st.v3, aspect: ph ? 0.9 : 0.56, maxH: 580, camera: [9.5, -14.5, 9.6], target: [0.2, -0.3, -0.5], fov: ph ? 50 : 36, envIntensity: 0.95, keyIntensity: 1.4,
        label: T('3D model of a synchrotron ring with bunches going round. Drag to rotate.', '粒子の塊が回るシンクロトロンの 3D 模型。ドラッグで回転します。'),
        init(S) {
          S.backdrop(); const TH = S.THREE, rg = buildRing(S); st.bun = S.points(L.seq(48, () => [0, 0, 0]), { c: '#ffb81f', r: 0.11, glow: 1.0, coat: 0 }); st.bun.renderOrder = 6; st.bun.material.depthTest = false; st.bun.castShadow = false;
          // light: one flat fan per bending magnet, opening outward from the arc
          const fan = new TH.BufferGeometry(), P = [], I = [], a = 0.27 * rg.cellA, n = 24; for (let i = 0; i <= n; i++) { const t = lerp(-a, a, i / n), c = Math.cos(t), s = Math.sin(t), l = 4.4; P.push(RG * c, RG * s, 0, RG * c - s * l, RG * s + c * l, 0); if (i < n) I.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 2, 2 * i + 1, 2 * i + 3); } const cc = []; for (let i = 0; i <= n; i++) cc.push(1, 1, 1, 1, 1, 1, 1, 0.06); fan.setAttribute('position', new TH.Float32BufferAttribute(P, 3)); fan.setAttribute('color', new TH.Float32BufferAttribute(cc, 4)); fan.setIndex(I); fan.computeVertexNormals();
          st.fanM = new TH.MeshBasicMaterial({ color: '#ffffff', vertexColors: true, transparent: true, opacity: 0.6, side: TH.DoubleSide, depthWrite: false }); st.fans = new TH.InstancedMesh(fan, st.fanM, NC); for (let i = 0; i < NC; i++) st.fans.setMatrixAt(i, new TH.Matrix4().makeRotationZ((i + 0.5) * rg.cellA)); st.fans.frustumCulled = false; st.fans.renderOrder = 4; S.add(st.fans);
          const lb = (t, p, to) => S.label(t, p, { small: true, align: 'middle', to }); lb(T('cavity', '加速空洞'), [9.4, -0.6, 1.9], [7, 0, 0.4]); lb(T('bending magnet', '曲げる磁石'), [-2.6, -9.3, 1.4], [-1.85, -6.9, 0.55]); lb(T('four-pole magnet', '4 極の磁石'), [1.3, -4.2, 1.5], [0.42, -6.95, 0.55]); lb(T('injection', '入射'), [6.4, 8.2, 1.4], [3.6, 7.3, 0.05]);
          st.place = (t) => { const q = []; for (let b = 0; b < 6; b++) for (let k = 0; k < 8; k++) { const [p, w] = st.cl[(b * 8 + k) * 5], a2 = t + (b / 6) * TAU + clamp(p - st.ps, -1.2, 1.2) * 0.035; q.push([(RG + 0.02 * w) * Math.cos(a2), (RG + 0.02 * w) * Math.sin(a2), 0.02 * Math.sin(k * 2.4)]); } st.bun.update(q); };
          S.animate((dt) => { if (S.reduced()) return false; st.t = (st.t ?? 0.2) + Math.min(dt, 0.05) * 0.8; st.place(st.t); return true; });
        },
        update(S) { st.place(st.t ?? 0.2); const k = clamp((Math.log10(Math.max(st.R.U, 1e-6)) - 2) / 6, 0, 1), lc = clamp((Math.log10(st.R.Ec) - 0) / 4.5, 0, 1); st.fans.visible = k > 0; st.fanM.opacity = 0.2 + 0.8 * k; st.fanM.color.set(lc < 0.2 ? '#ff7a3c' : lc < 0.3 ? '#ffd24a' : lc < 0.45 ? '#7fc8ff' : S.dark ? '#a98bff' : '#7a55e0'); S.invalidate(); },
        fallback() { if (!st.__flat) { st.__flat = true; setTimeout(() => ctx.redraw()); } st.v3.replaceChildren(); const z = L.fig(st.v3, { x: [-10, 10], y: [-10, 10], equal: true, axes: false, grid: false, maxH: 400 }); z.circle(0, 0, 7, { c: 'muted', w: 3 }); for (let i = 0; i < 12; i++) { const a = ((i + 0.5) / 12) * TAU, b = 0.14; z.line(L.sample(a - b, a + b, 8, (t) => [7 * Math.cos(t), 7 * Math.sin(t)]), { c: 'c1', w: 12 }); if (R.U > 100) z.arrow([7 * Math.cos(a), 7 * Math.sin(a)], [7 * Math.cos(a) - 3 * Math.sin(a), 7 * Math.sin(a) + 3 * Math.cos(a)], { c: 'c4', w: 2 }); } for (let i = 0; i < 6; i++) z.dot(7 * Math.cos(0.3 + (i / 6) * TAU), 7 * Math.sin(0.3 + (i / 6) * TAU), { c: 'hl', r: 6 }); },
      });
    },
  };
})();
