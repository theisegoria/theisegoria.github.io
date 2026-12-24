'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), deg = (r) => (r * 180) / PI;

  /* ---------------- models (no DOM) ----------------
   * Each rib pivots at the top of the shaft. A stretcher of length s joins a point a along the rib to a runner that
   * slides on the shaft a distance d below the top. Rib, stretcher and shaft form a triangle, so by the cosine rule
   *   cos(phi) = (a^2 + d^2 - s^2) / (2 a d),  phi being the angle between rib and shaft.
   * Closed: d = a + s (phi = 0). The tip of a rib of length Lr moves Lr dphi for each dd of runner travel.
   * Wind: F = 1/2 rho v^2 Cd A on a canopy of projected area pi (Lr sin(phi))^2, shared by n ribs and spread evenly
   * along each. Beyond the stretcher joint a rib is a cantilever: M = w (Lr - a)^2 / 2, tip deflection
   * w (Lr - a)^4 / (8 E I).
   */
  const ribAngle = (d, a, s) => Math.acos(clamp((a * a + d * d - s * s) / (2 * a * d), -1, 1));
  const closedD = (a, s) => a + s;
  function runnerFor(phi, a, s) { let lo = Math.abs(a - s) + 1e-6, hi = a + s; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (ribAngle(m, a, s) > phi) lo = m; else hi = m; } return (lo + hi) / 2; }
  const leverage = (d, a, s, Lr) => { const h = 1e-5; return (Lr * Math.abs(ribAngle(d + h, a, s) - ribAngle(d - h, a, s))) / (2 * h); };   // tip travel per unit runner travel
  const maxAngle = (a, s) => (s < a ? Math.asin(s / a) : PI);
  const MATS = [{ E: 200e9, I: 4.0e-12, Z: 4.0e-9, S: 1200e6 }, { E: 40e9, I: 7.37e-12, Z: 4.21e-9, S: 900e6 }, { E: 120e9, I: 3.2e-12, Z: 2.13e-9, S: 1500e6 }];
  const RHO = 1.2, CD = 1.4;
  const canopyArea = (Lr, phi) => PI * (Lr * Math.sin(phi)) ** 2;
  const windForce = (v, Lr, phi = 1.4) => 0.5 * RHO * v * v * CD * canopyArea(Lr, phi);
  function ribLoad(v, Lr, n, mat, a = 0.25, phi = 1.4) { const F = windForce(v, Lr, phi), w = F / n / Lr, c = Lr - a, Mb = (w * c * c) / 2, m = MATS[mat], stress = Mb / m.Z, defl = (w * c ** 4) / (8 * m.E * m.I); return { F, w, Mb, stress, frac: stress / m.S, defl, flips: defl > 0.35 * c, breaks: stress > m.S }; }
  function critical(Lr, n, mat, what) { let lo = 0, hi = 80; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2, r = ribLoad(m, Lr, n, mat); if (what === 'flip' ? r.flips : r.breaks) hi = m; else lo = m; } return (lo + hi) / 2; }
  const M = { ribAngle, closedD, runnerFor, leverage, maxAngle, MATS, canopyArea, windForce, ribLoad, critical };
  (window.LabModels = window.LabModels || {}).umbrellas = M;

  const A0 = 0.25, S0 = 0.27, LR = 0.55, PHI_OPEN = (78 * PI) / 180;

  /* ---------------- solid parts for the scene ----------------
   * Closed solids with true corners: bodies turned about z (whole or cut open, with flat section faces), rounded blocks,
   * extruded outlines, round bars and pipes. Parts that share a group and a material are merged into one mesh by flush().
   */
  function parts(S) {
    const TH = S.THREE, bins = [], V3 = (p) => new TH.Vector3(p[0], p[1], p[2]);
    const make = (pos, nor, idx) => { const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new TH.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g; };
    // round the corners of a path: every point may carry a radius as its last entry (dim 2 or 3); true circular arcs
    const round = (pts, dim = 2, closed = true, k = 6) => {
      const out = [], n = pts.length;
      pts.forEach((p, i) => {
        const r = p[dim]; if (!r || (!closed && (i === 0 || i === n - 1))) { out.push(p.slice(0, dim)); return; }
        const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], u = [], v = []; let la = 0, lb = 0, c = 0;
        for (let d = 0; d < dim; d++) { u[d] = a[d] - p[d]; v[d] = b[d] - p[d]; la += u[d] ** 2; lb += v[d] ** 2; } la = Math.sqrt(la); lb = Math.sqrt(lb); for (let d = 0; d < dim; d++) { u[d] /= la; v[d] /= lb; c += u[d] * v[d]; }
        const half = Math.acos(Math.min(1, Math.max(-1, c))) / 2, t = Math.min(r / Math.tan(half), 0.49 * la, 0.49 * lb), w = Math.sin(half);
        for (let j = 0; j <= k; j++) { const s = j / k, B0 = (1 - s) ** 2, B1 = 2 * s * (1 - s) * w, B2 = s * s, W = B0 + B1 + B2, q = []; for (let d = 0; d < dim; d++) q[d] = (B0 * (p[d] + u[d] * t) + B1 * p[d] + B2 * (p[d] + v[d] * t)) / W; out.push(q); }
      });
      return out;
    };
    const arc = (cx, cz, r, a0, a1, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + r * Math.cos(a), cz + r * Math.sin(a)]; });
    const place = (g, o) => {
      const q = new TH.Quaternion(); if (o.dir) q.setFromUnitVectors(new TH.Vector3(0, 0, 1), V3(o.dir).normalize()); if (o.rot) q.multiply(new TH.Quaternion().setFromEuler(new TH.Euler(...o.rot)));
      return g.applyMatrix4(new TH.Matrix4().compose(V3(o.at ?? [0, 0, 0]), q, V3(o.scale ?? [1, 1, 1])));
    };
    const add = (g, mat, o = {}) => { place(g, o); const to = o.to ?? S.root; let b = bins.find((q) => q.to === to && q.mat === mat); if (!b) bins.push((b = { to, mat, list: [] })); b.list.push(g); return g; };
    // a body turned about z from a closed outline [r, z, corner radius?]; o.len < 2 pi leaves it cut open, o.cut paints the section
    const turn = (outline, mat, o = {}) => {
      let out = round(outline, 2, true, o.k ?? 6).filter((p, i, a) => { const q = a[(i + 1) % a.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-6; });
      const n = out.length, a0 = o.a0 ?? 0, len = o.len ?? TAU, seg = o.seg ?? 96, cr = Math.cos(o.crease ?? 0.62); let A = 0; for (let i = 0; i < n; i++) { const p = out[i], q = out[(i + 1) % n]; A += p[0] * q[1] - q[0] * p[1]; } if (A < 0) out = out.reverse();
      const N = out.map((p, i) => { const q = out[(i + 1) % n], dr = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dr, dz); return [dz / l, -dr / l]; });
      const nm = (e, f) => { const a = N[e], b = N[f]; if (a[0] * b[0] + a[1] * b[1] < cr) return a; const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y); return [x / l, y / l]; };
      const pos = [], nor = [], idx = [];
      for (let e = 0; e < n; e++) { const p = out[e], q = out[(e + 1) % n]; if (p[0] < 1e-6 && q[0] < 1e-6) continue; const na = nm(e, (e + n - 1) % n), nb = nm(e, (e + 1) % n), b = pos.length / 3;
        for (let j = 0; j <= seg; j++) { const a = a0 + (len * j) / seg, c = Math.cos(a), s = Math.sin(a); pos.push(p[0] * c, p[0] * s, p[1], q[0] * c, q[0] * s, q[1]); nor.push(na[0] * c, na[0] * s, na[1], nb[0] * c, nb[0] * s, nb[1]); }
        for (let j = 0; j < seg; j++) { const i = b + 2 * j; idx.push(i, i + 2, i + 1, i + 2, i + 3, i + 1); } }
      add(make(pos, nor, idx), mat, o);
      if (len < TAU - 1e-6) {
        const tri = TH.ShapeUtils.triangulateShape(out.map((p) => new TH.Vector2(p[0], p[1])), []), cp = [], cn = [], ci = [];
        for (const [a, sg] of [[a0, 1], [a0 + len, -1]]) { const b = cp.length / 3, c = Math.cos(a), s = Math.sin(a); for (const p of out) { cp.push(p[0] * c, p[0] * s, p[1]); cn.push(sg * s, -sg * c, 0); }
          for (const [i, j, k] of tri) { const w = (out[j][0] - out[i][0]) * (out[k][1] - out[i][1]) - (out[k][0] - out[i][0]) * (out[j][1] - out[i][1]); if (w * sg > 0) ci.push(b + i, b + j, b + k); else ci.push(b + i, b + k, b + j); } }
        add(make(cp, cn, ci), o.cut ?? mat, o);
      }
    };
    // a block with rounded edges, centered on o.at
    const block = (w, d, h, r, mat, o = {}) => {
      const sg = 2 * (o.k ?? 2) + 1, g = new TH.BoxGeometry(1, 1, 1, sg, sg, sg).toNonIndexed(), P = g.attributes.position, Q = g.attributes.normal, b = [w / 2 - r, d / 2 - r, h / 2 - r], hs = 0.5 / sg, u = new TH.Vector3();
      for (let i = 0; i < P.count; i++) { u.fromBufferAttribute(P, i); const s = [Math.sign(u.x), Math.sign(u.y), Math.sign(u.z)]; u.set(u.x - s[0] * hs, u.y - s[1] * hs, u.z - s[2] * hs).normalize(); P.setXYZ(i, b[0] * s[0] + u.x * r, b[1] * s[1] + u.y * r, b[2] * s[2] + u.z * r); Q.setXYZ(i, u.x, u.y, u.z); }
      return add(g, mat, o);
    };
    // a flat outline [x, y, corner radius?] with holes, thickness h upward from z = 0, edges broken by o.bevel
    const plate = (outline, h, mat, o = {}) => {
      const sh = new TH.Shape(round(outline, 2, true, o.k ?? 8).map((p) => new TH.Vector2(p[0], p[1]))); for (const q of o.holes ?? []) sh.holes.push(new TH.Path(q.map((p) => new TH.Vector2(p[0], p[1]))));
      const bv = o.bevel ?? 0, g = new TH.ExtrudeGeometry(sh, { depth: h - 2 * bv, bevelEnabled: bv > 0, bevelSize: bv, bevelThickness: bv, bevelOffset: -bv, bevelSegments: 2, curveSegments: 10 }); g.translate(0, 0, bv);
      return add(g, mat, o);
    };
    // a round bar from a to b with a small chamfer
    const bar = (a, b, r, mat, o = {}) => { const d = V3(b).sub(V3(a)), l = d.length(), c = Math.min(o.chamfer ?? r * 0.2, r * 0.9, l * 0.4), r2 = o.r2 ?? r; turn([[0, 0], [r, 0, c], [r2, l, c], [0, l]], mat, { seg: 24, ...o, k: 3, at: a, dir: [d.x, d.y, d.z] }); };
    // a pipe along a polyline whose corners [x, y, z, bend radius] are rounded
    const path = (pts, k = 8) => new TH.CatmullRomCurve3(round(pts, 3, false, k).map(V3), false, 'centripetal');
    const pipe = (pts, r, mat, o = {}) => { const c = pts.getPoint ? pts : path(pts), g = new TH.TubeGeometry(c, o.seg ?? 90, r, o.radial ?? 14, false); if (!o.uv) g.deleteAttribute('uv'); return add(g, mat, o); };
    const flush = () => {
      for (const { to, mat, list } of bins) {
        const uv = list.every((g) => g.attributes.uv), pos = [], nor = [], tx2 = [], idx = []; let n = 0;
        for (const g of list) { const P = g.attributes.position, c = P.count; for (const x of P.array) pos.push(x); for (const x of g.attributes.normal.array) nor.push(x); if (uv) for (const x of g.attributes.uv.array) tx2.push(x); if (g.index) for (const i of g.index.array) idx.push(i + n); else for (let i = 0; i < c; i++) idx.push(i + n); n += c; g.dispose(); }
        const g = make(pos, nor, idx); if (uv) g.setAttribute('uv', new TH.Float32BufferAttribute(tx2, 2));
        const m = new TH.Mesh(g, mat), solid = (mat.opacity ?? 1) >= 0.6; m.castShadow = solid; m.receiveShadow = solid; to.add(m); (to.userData.meshes ??= []).push(m);
      }
      bins.length = 0;
    };
    return { round, arc, add, turn, block, plate, bar, path, pipe, flush, V3 };
  }

  /* ---------------- shape of the frame and the cloth (no DOM) ----------------
   * Units of 100 mm. A rib is straight from its hinge to the stretcher joint and bends down beyond it as the cloth comes
   * tight (a drawn effect, up to BEND radians at the tip; its length never changes). The cloth between two ribs cannot
   * stretch: a strip of width W(r), the chord at full opening, is folded outward into a pleat of the same length when the
   * chord c(r) is shorter. The tangent of the pleat turns by theta(s) = m tanh(k x)/tanh k, x = 1 - 2s/W, with m chosen
   * so that the chord comes out right.
   */
  const RL = 5.5, RA = 2.5, RS = 2.7, EH = 0.125, BEND = 0.36, RIBR = 0.026, LIFT = 0.0325, NB8 = 8, NR = 26, NA = 64;
  const tight = (phi) => { const u = clamp((phi - (60 * PI) / 180) / ((18 * PI) / 180), 0, 1); return u * u * (3 - 2 * u); };
  const ribLine = (phi) => { const out = [], n = NR, sub = 6; let x = EH, z = 0; out.push([x, z, phi]); for (let j = 1; j <= n; j++) { for (let q = 0; q < sub; q++) { const r = ((j - 1 + (q + 0.5) / sub) / n) * RL, a = phi - BEND * tight(phi) * Math.max(0, (r - RA) / (RL - RA)); x += (Math.sin(a) * RL) / n / sub; z -= (Math.cos(a) * RL) / n / sub; } const r = (j / n) * RL; out.push([x, z, phi - BEND * tight(phi) * Math.max(0, (r - RA) / (RL - RA))]); } return out; };
  const OPEN = ribLine(PHI_OPEN);
  const pleat = (() => { const tab = [], N = 72, M1 = 64; const prof = (m, k) => { const pts = [[0, 0]]; let x = 0, h = 0; for (let i = 0; i < M1; i++) { const u = 1 - (2 * (i + 0.5)) / M1, th = (m * Math.tanh(k * u)) / Math.tanh(k); x += Math.cos(th) / M1; h += Math.sin(th) / M1; pts.push([x, h]); } return pts; };
    for (let i = 0; i <= N; i++) { const q = i / N, k = 0.4 + 7 * (1 - q) ** 2; let lo = 0, hi = 2; for (let j = 0; j < 40; j++) { const m = (lo + hi) / 2; if (prof(m, k)[M1][0] > q) lo = m; else hi = m; } const p = prof(lo, k), row = []; for (let a = 0; a <= NA; a++) { const s = (a / NA) * M1, b = Math.min(M1 - 1, Math.floor(s)), w = s - b; row.push([p[b][0] + (p[b + 1][0] - p[b][0]) * w - p[M1][0] / 2, p[b][1] + (p[b + 1][1] - p[b][1]) * w]); } tab.push(row); }
    return (q, a) => { const u = clamp(q, 0, 1) * N, i = Math.min(N - 1, Math.floor(u)), w = u - i, A = tab[i][a], B = tab[i + 1][a]; return [A[0] + (B[0] - A[0]) * w, A[1] + (B[1] - A[1]) * w]; }; })();
  // a point of the cloth between two ribs: j along the rib, a across; furl (0 to 1) rolls the pleats round the shaft
  function clothPoint(line, j, a, furl) {
    const u = a / NA, hem = 1 - 0.05 * Math.sin(PI * u) * (j / NR) ** 2, jj = j * hem, j0 = Math.min(NR - 1, Math.floor(jj)), w = jj - j0, P0 = line[j0], P1 = line[j0 + 1], O0 = OPEN[j0], O1 = OPEN[j0 + 1], R = P0[0] + (P1[0] - P0[0]) * w, z = P0[1] + (P1[1] - P0[1]) * w, ang = P0[2] + (P1[2] - P0[2]) * w, RO = O0[0] + (O1[0] - O0[0]) * w, s8 = 2 * Math.sin(PI / NB8), W = s8 * RO, [px, ph] = pleat(R / RO, a);
    let rad = R * Math.cos(PI / NB8) + ph * W * Math.cos(ang) + LIFT * Math.cos(ang), tan = px * W, zz = z + ph * W * Math.sin(ang) + LIFT * Math.sin(ang), az = Math.atan2(tan, rad), rho = Math.hypot(rad, tan);
    if (furl > 0) { const r0 = 0.17, extra = Math.max(0, rho - r0), rw = r0 + 0.045 * extra, turn = Math.log(1 + (0.045 * extra) / r0) / 0.045; rho = rho + (Math.min(rho, rw) - rho) * furl; az += furl * turn; }
    return [rho, az, zz];
  }
  Object.assign(M, { ribLine, clothPoint, NR, NA, RIBR });

  /* ================= 1. the umbrella (3D) ================= */
  function buildUmbrella(S) {
    const TH = S.THREE, g = (S.root = new TH.Group()), P = parts(S), ZT = 8.2;                        // 1 unit = 100 mm; the ribs hinge at height ZT
    const steel = S.mat('#cdd1d6', { metal: 1, rough: 0.24, coat: 0 }), ribM = S.mat('#c3c8ce', { metal: 0.25, rough: 0.5, coat: 0 }), black = S.mat('#1c1d20', { rough: 0.45, coat: 0.3 }), brass = S.mat('#c9a052', { metal: 1, rough: 0.25, coat: 0 }), wood = S.mat('#8b5a32', { rough: 0.42, coat: 0.8, coatRough: 0.12 }), dwood = S.mat('#6d4323', { rough: 0.45, coat: 0.8 });
    ribM.emissive.set('#aeb4bc'); ribM.emissiveIntensity = S.dark ? 0.32 : 0.42;                    // thin bars keep their light under ambient occlusion
    // shaft, ferrule, top notch, the cap over the cloth, the catch that holds the runner
    P.turn([[0, 0.9], [0.05, 0.9], [0.05, ZT + 0.12], [0, ZT + 0.12]], steel, { seg: 28 }); P.turn([[0, ZT + 0.12], [0.056, ZT + 0.12], [0.05, ZT + 0.62, 0.03], [0.026, ZT + 0.74, 0.02], [0, ZT + 0.75]], black, { seg: 32 }); P.turn([[0.05, ZT - 0.09], [0.106, ZT - 0.07, 0.012], [0.106, ZT + 0.05, 0.012], [0.05, ZT + 0.06]], black, { seg: 40 }); P.turn([[0.05, ZT + 0.11], [0.2, ZT + 0.055], [0.205, ZT + 0.075, 0.01], [0.07, ZT + 0.16, 0.03], [0.05, ZT + 0.165]], black, { seg: 48 });
    P.plate([[0.045, 0.0], [0.105, 0.0, 0.01], [0.05, 0.3, 0.05], [0.045, 0.3]], 0.03, steel, { at: [0, 0.015, ZT - 1.66 - 0.72 - 0.3], rot: [PI / 2, 0, 0] });
    // handle: a turned crook of polished wood with a brass collar and a cup for the tips
    { const c = [[0, 0, 1.75], [0, 0, 0.42]]; for (let i = 1; i <= 26; i++) { const a = (i / 26) * PI; c.push([0.46 - 0.46 * Math.cos(a), 0, 0.42 - 0.46 * Math.sin(a)]); } c.push([0.92, 0, 0.6]); P.pipe(new TH.CatmullRomCurve3(c.map(P.V3), false, 'centripetal'), 0.125, wood, { seg: 150, radial: 28 }); P.add(new TH.SphereGeometry(0.125, 28, 16), wood, { at: [0.92, 0, 0.6], scale: [1, 1, 0.55] }); P.turn([[0, 1.72], [0.128, 1.72], [0.134, 1.74, 0.01], [0.134, 1.86, 0.01], [0.05, 1.88], [0, 1.88]], brass, { seg: 48 }); P.turn([[0.05, 1.86], [0.12, 1.88, 0.02], [0.2, 2.05, 0.02], [0.175, 2.05, 0.01], [0.1, 1.93, 0.02], [0.05, 1.93]], dwood, { seg: 56 }); }
    P.flush();
    // runner: a slotted crown on a long sleeve, with the thumb ring
    const runner = new TH.Group(); g.add(runner); S.root = runner; P.turn([[0.053, 0.05], [0.1, 0.05, 0.01], [0.1, -0.06, 0.01], [0.078, -0.09, 0.02], [0.078, -0.5, 0.01], [0.115, -0.53, 0.02], [0.115, -0.68, 0.03], [0.078, -0.7, 0.01], [0.053, -0.7]], black, { seg: 48 }); P.flush(); S.root = g;
    // eight equal sectors: rib, stretcher, joint and tip are drawn once and repeated by instancing
    const Mx = new TH.Matrix4(), Rz = Array.from({ length: NB8 }, (_, i) => new TH.Matrix4().makeRotationZ((i * TAU) / NB8 + PI / 8)), inst = (geo, mat, n = NB8) => { const m = new TH.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.castShadow = true; g.add(m); return m; };
    const KR = 10, rn = (NR + 1) * KR, rp = new Float32Array(rn * 3), rq = new Float32Array(rn * 3), ri = []; for (let j = 0; j < NR; j++) for (let k = 0; k < KR; k++) { const a = j * KR + k, b = j * KR + ((k + 1) % KR); ri.push(a, b, a + KR, b, b + KR, a + KR); } const ribG = new TH.BufferGeometry(); ribG.setAttribute('position', new TH.BufferAttribute(rp, 3)); ribG.setAttribute('normal', new TH.BufferAttribute(rq, 3)); ribG.setIndex(ri);
    const ribs = inst(ribG, ribM); Rz.forEach((m, i) => ribs.setMatrixAt(i, m)); const bars = inst(new TH.CylinderGeometry(0.021, 0.021, 1, 12).rotateX(PI / 2), ribM), forks = inst(new TH.CapsuleGeometry(0.03, 0.05, 6, 14), brass), tips = inst(new TH.CapsuleGeometry(0.032, 0.07, 8, 16), black);
    // the cloth: eight panels with sewn seams and a pale band at the hem
    const np = (NR + 1) * (NA + 1), cp = new Float32Array(NB8 * np * 3), cc = new Float32Array(cp.length), ci = []; for (let i = 0; i < NB8; i++) for (let j = 0; j < NR; j++) for (let k = 0; k < NA; k++) { const p = i * np + j * (NA + 1) + k; ci.push(p, p + NA + 1, p + 1, p + 1, p + NA + 1, p + NA + 2); }
    const base = new TH.Color('#24508f'), pale = new TH.Color('#efe7d3'), q = new TH.Color(); for (let i = 0; i < NB8; i++) for (let j = 0; j <= NR; j++) for (let k = 0; k <= NA; k++) { const o = (i * np + j * (NA + 1) + k) * 3, seam = k < 2 || k > NA - 2 ? 0.62 : 1; q.copy(j >= NR - 1 ? pale : base).multiplyScalar(seam); cc[o] = q.r; cc[o + 1] = q.g; cc[o + 2] = q.b; }
    const geo = new TH.BufferGeometry(); geo.setAttribute('position', new TH.BufferAttribute(cp, 3)); geo.setAttribute('color', new TH.BufferAttribute(cc, 3)); geo.setIndex(ci); const clothM = S.mat('c1', { vertexColors: true, rough: 0.78, coat: 0, sheen: 0.5, sheenColour: new TH.Color('#9fb6dc') }); clothM.emissive.set('#2a5aa3'); clothM.emissiveIntensity = S.dark ? 0.12 : 0.22; const cloth = new TH.Mesh(geo, clothM); cloth.frustumCulled = false; g.add(cloth);
    const zA = new TH.Vector3(0, 0, 1), yA = new TH.Vector3(0, 1, 0), Q = new TH.Quaternion(), pv = new TH.Vector3(), dv = new TH.Vector3(), sv = new TH.Vector3();
    const set = (phi, d) => {
      const D1 = d * 10, line = ribLine(phi); runner.position.z = ZT - D1;
      line.forEach(([x, z, a], j) => { const r = RIBR - 0.006 * (j / NR); for (let k = 0; k < KR; k++) { const t = (k / KR) * TAU, c = Math.cos(t), s = Math.sin(t), o = 3 * (j * KR + k), nx = c * Math.cos(a), nz = c * Math.sin(a); rp[o] = x + r * nx; rp[o + 1] = r * s; rp[o + 2] = ZT + z + r * nz; rq[o] = nx; rq[o + 1] = s; rq[o + 2] = nz; } }); ribG.attributes.position.needsUpdate = ribG.attributes.normal.needsUpdate = true;
      // the stretcher runs beside the rib, from the runner to the joint: length RS at every opening
      const J = [EH + RA * Math.sin(phi), ZT - RA * Math.cos(phi)], R0 = [EH, ZT - D1]; dv.set(J[0] - R0[0], 0, J[1] - R0[1]); const len = dv.length(); Q.setFromUnitVectors(zA, dv.normalize()); Mx.compose(pv.set((J[0] + R0[0]) / 2, 0.0485, (J[1] + R0[1]) / 2), Q, sv.set(1, 1, len)); Rz.forEach((m, i) => bars.setMatrixAt(i, m.clone().multiply(Mx)));
      Q.setFromUnitVectors(yA, dv.set(Math.sin(phi), 0, -Math.cos(phi))); Mx.compose(pv.set(J[0], 0.016, J[1]), Q, sv.set(1, 1, 1)); Rz.forEach((m, i) => forks.setMatrixAt(i, m.clone().multiply(Mx)));
      const E = line[NR]; Q.setFromUnitVectors(yA, dv.set(Math.sin(E[2]), 0, -Math.cos(E[2]))); Mx.compose(pv.set(E[0], 0, ZT + E[1]), Q, sv); Rz.forEach((m, i) => tips.setMatrixAt(i, m.clone().multiply(Mx))); for (const m of [bars, forks, tips]) m.instanceMatrix.needsUpdate = true;
      const f0 = clamp(1 - phi / 0.16, 0, 1), furl = f0 * f0 * (3 - 2 * f0); for (let j = 0; j <= NR; j++) for (let k = 0; k <= NA; k++) { const [rho, az, z] = clothPoint(line, j, k, furl); for (let i = 0; i < NB8; i++) { const a = az + ((i + 0.5) * TAU) / NB8 + PI / 8, o = (i * np + j * (NA + 1) + k) * 3; cp[o] = rho * Math.cos(a); cp[o + 1] = rho * Math.sin(a); cp[o + 2] = ZT + z; } }
      geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); return len;
    };
    S.add(g);
    return { set, ZT };
  }
  D['umbrella-frame'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
      if (!st.frame || !st.frame.isConnected) { ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); const row = L.h('div', 'lab-row is-wide', st.frame); st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row); st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1); st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2); st.leg = L.h('div', '', st.frame); }
      const dC = closedD(A0, S0), dO = runnerFor(PHI_OPEN, A0, S0), d = dC + (dO - dC) * v.open, phi = ribAngle(d, A0, S0); st.q = { phi, d };
      L.setText(st.cap1, T(tx`An umbrella seen from below. Eight ribs are hinged in a notched ring at the top of the shaft. Each is propped by a short stretcher, hinged at one end to the rib and at the other to a runner that slides on the shaft. Push the runner up and every stretcher swings its rib outward at once, drawing the cloth tight between the tips. Drag the gold ball on the runner. The slight droop of the open ribs is the bend that the pull of the cloth gives them.`, tx`傘を下から見た図です。8 本の親骨が、中棒の上端にある切り込みの付いた輪（上ろくろ）にちょうつがいで留められています。それぞれの親骨は、短い受け骨で支えられています。受け骨は、一方の端が親骨に、もう一方の端が、中棒の上を滑る下ろくろに、ちょうつがいで留められています。下ろくろを押し上げると、すべての受け骨が同時に親骨を外側に振り、先端の間の布をぴんと張ります。下ろくろの金色の球をドラッグしてください。開いた親骨がわずかに垂れているのは、布に引かれて曲がっているためです。`));
      L.setText(st.cap2, T(tx`Angle of the ribs to the shaft against the distance of the runner below the top. Rib, stretcher and shaft make a triangle with two fixed sides, \(${fmt(A0 * 1000, 0)}\) mm and \(${fmt(S0 * 1000, 0)}\) mm, and one that changes, so the angle follows from the cosine rule. The ribs swing out quickly at first and more and more slowly toward the end, which gives the hand its greatest leverage just where the cloth pulls hardest. Drag the gold point.`, tx`親骨と中棒のなす角を、上端から下ろくろまでの距離に対して描いています。親骨、受け骨、中棒は三角形を作り、二つの辺は \(${fmt(A0 * 1000, 0)}\) mm と \(${fmt(S0 * 1000, 0)}\) mm で一定、一つの辺が変化するので、角度は余弦定理から決まります。親骨は、最初は速く開き、終わりに近づくほどゆっくり動きます。そのため、布が最も強く引くところで、手は最も大きなてこの効果を得ます。金色の点をドラッグしてください。`));
      st.g2.replaceChildren();
      const g = L.fig(st.g2, { x: [100, 540], y: [0, 100], aspect: 0.8, maxH: 400, xlabel: T('runner below the top (mm)', '上端から下ろくろまでの距離（mm）'), ylabel: T('rib angle to the shaft (degrees)', '親骨と中棒のなす角（度）') });
      g.line(L.sample(dO * 1000, dC * 1000, 120, (q) => deg(ribAngle(q / 1000, A0, S0))), { c: 'c1', w: 2.8 }); g.vline(dO * 1000, { c: 'muted', dash: '4 3' });
      g.handle(d * 1000, deg(phi), { c: 'hl', axis: 'x', bounds: [dO * 1000, dC * 1000, 0, 100], label: T('runner', '下ろくろ'), onDrag: (x) => ctx.set('open', clamp(Math.round(((x / 1000 - dC) / (dO - dC)) * 50) / 50, 0, 1)) });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('rib angle', '親骨の角度') }, { c: 'muted', dash: true, label: T('fully open, held by the catch', '全開、はじきで留まる位置') }]);
      ctx.readout([
        { k: T('runner below the top', '上端から下ろくろまで'), v: tx`\(${fmt(d * 1000, 0)}\ \mathrm{mm}\)` },
        { k: T('rib angle to the shaft', '親骨と中棒のなす角'), v: tx`\(${fmt(deg(phi), 0)}^\circ\)`, tone: 'key' },
        { k: T('width across the tips', '先端の間の幅'), v: tx`\(${fmt(2 * LR * Math.sin(phi) * 1000, 0)}\ \mathrm{mm}\)` },
        { k: T('tips move, per mm of runner', '下ろくろ 1 mm あたりの先端の動き'), v: tx`\(${fmt(leverage(d, A0, S0, LR), 1)}\ \mathrm{mm}\)` },
        { k: T('runner travel, closed to open', '閉じた状態から全開までの下ろくろの移動'), v: tx`\(${fmt((dC - dO) * 1000, 0)}\ \mathrm{mm}\)` },
      ], T('One sliding part drives all eight ribs through the same angle, because every rib and stretcher is the same triangle turned round the shaft.', '滑る部品一つが、8 本の親骨すべてを同じ角度だけ動かします。どの親骨と受け骨も、中棒の周りに回した同じ三角形だからです。'));
      const phone = (ctx.host.clientWidth || 900) < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.96, maxH: 580, camera: [13.2, -18.6, -1.4], target: [0, 0, 4.72], fov: phone ? 28.5 : 27.5, maxPolar: 2.6,
        label: T('3D umbrella frame and canopy that opens. Drag to rotate.', '開閉する傘の骨と布の 3D 表示。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; st.um = buildUmbrella(S); const dO2 = runnerFor(PHI_OPEN, A0, S0), dC2 = closedD(A0, S0), ZT = st.um.ZT; st.um.set(PHI_OPEN, dO2); S.fitStage(); if (S.studio?.floor) S.studio.floor.visible = false;
          const n = S.V([13.2, -18.6, 0]).normalize(); st.ball = S.handle([0, 0, ZT - st.q.d * 10 - 0.6], { r: 0.17, c: 'hl', plane: [[n.x, n.y, 0], [0, 0, 0]], onDrag: (p) => { const d1 = clamp((ZT - 0.6 - p.z) / 10, dO2, dC2), op = clamp(Math.round(((d1 - dC2) / (dO2 - dC2)) * 50) / 50, 0, 1); st.ctx.set('open', op); return [0, 0, ZT - (dC2 + (dO2 - dC2) * op) * 10 - 0.6]; } });
          const lab = (en, ja, p, to) => S.label(T(en, ja), p, { small: true, to, align: 'middle' }); st.lab = { rib: lab('rib', '親骨', [0, 0, 0], [0, 0, 0]), str: lab('stretcher', '受け骨', [0, 0, 0], [0, 0, 0]), run: lab('runner', '下ろくろ', [0, 0, 0], [0, 0, 0]) };
        },
        update(S) {
          const { phi, d } = st.q, ZT = st.um.ZT, zr = ZT - d * 10, J = [EH + RA * Math.sin(phi), ZT - RA * Math.cos(phi)], at = (r, z, k) => { const a = (k * TAU) / NB8 + PI / 8; return [r * Math.cos(a), r * Math.sin(a), z]; }; st.um.set(phi, d); st.ball.at([0, 0, zr - 0.6]);
          const w = Math.sin(phi), side = (x, z) => [0.816 * x, 0.579 * x, z]; st.lab.run.set(side(1.5 + 0.5 * w, Math.max(2.4, Math.min(zr - 1.1, 2.6 + w)))).point([0.06, -0.03, zr - 0.3]); st.lab.str.set(side(-1.6 - 1.2 * w, 2.9 + 0.8 * w)).point(at((EH + J[0]) / 2, (zr + J[1]) / 2, 3)).show(phi > 0.5); st.lab.rib.set(side(1.5 + 2.9 * w, 2.7 + 1.3 * w)).point(at(EH + (J[0] - EH) * 1.4, ZT - RA * 1.4 * Math.cos(phi), 1)).show(phi > 0.5); S.invalidate();
        },
        fallback() { st.flat = true; st.v3.replaceChildren(); const f2 = L.fig(st.v3, { x: [-6, 6], y: [-1, 10], equal: true, maxH: 320, axes: false, grid: false }); f2.seg([0, 0], [0, 9], { c: 'ink', w: 3 }); for (const s of [-1, 1]) { f2.seg([0, 9], [s * 5.5 * Math.sin(phi), 9 - 5.5 * Math.cos(phi)], { c: 'c1', w: 2.4 }); f2.seg([0, 9 - d * 10], [s * 2.5 * Math.sin(phi), 9 - 2.5 * Math.cos(phi)], { c: 'c2', w: 2 }); } },
      });
    },
  };

  /* ================= 2. one triangle, many umbrellas ================= */
  D['rib-linkage'] = {
    render(ctx, v) {
      const a = v.a / 1000, s = v.s / 1000, dC = closedD(a, s), pm = maxAngle(a, s), want = Math.min(PHI_OPEN, pm - 0.01), dO = runnerFor(want, a, s), d = dC + (dO - dC) * v.open, phi = ribAngle(d, a, s), lev = leverage(d, a, s, LR);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`One rib, its stretcher and the shaft, drawn to scale. The stretcher meets the rib \(${fmt(v.a, 0)}\) mm from the top and is \(${fmt(v.s, 0)}\) mm long. Closed, the three lie in a line. As the runner rises, the triangle opens. Drag the gold point up and down the shaft.`, tx`1 本の親骨、その受け骨、中棒を、縮尺どおりに描いています。受け骨は、上端から \(${fmt(v.a, 0)}\) mm の位置で親骨につながり、長さは \(${fmt(v.s, 0)}\) mm です。閉じた状態では、三つは一直線に並びます。下ろくろが上がると、三角形が開きます。金色の点を、中棒に沿って上下にドラッグしてください。`));
      const f = L.fig(c1, { x: [-80, 620], y: [-620, 60], equal: true, aspect: 0.9, maxH: 380, axes: false, grid: false });
      f.seg([0, 30], [0, -620], { c: 'ink', w: 3 }); const tip = [LR * 1000 * Math.sin(phi), -LR * 1000 * Math.cos(phi)], J = [v.a * Math.sin(phi), -v.a * Math.cos(phi)];
      f.line(L.sample(0, phi, 30, (q) => 0).map((_, i) => { const q = (phi * i) / 29; return [90 * Math.sin(q), -90 * Math.cos(q)]; }), { c: 'muted', w: 1.2 }); f.seg([0, 0], [tip[0], tip[1]], { c: 'c1', w: 3 }); f.seg([0, -d * 1000], [J[0], J[1]], { c: 'c2', w: 3 }); f.dot(0, 0, { c: 'ink', r: 4 }); f.dot(J[0], J[1], { c: 'ink', r: 4 }); f.dot(tip[0], tip[1], { c: 'c1', r: 4 }); f.text(0, -600, T('shaft', '中棒'), { small: true, anchor: 'start', dx: 8 }); f.text(60, -110, fmt(deg(phi), 0) + '°', { small: true, anchor: 'start' });
      f.handle(0, -d * 1000, { c: 'hl', axis: 'y', bounds: [-80, 620, -dC * 1000, -dO * 1000], label: T('runner', '下ろくろ'), onDrag: (x, y) => ctx.set('open', clamp(Math.round(((-y / 1000 - dC) / (dO - dC)) * 50) / 50, 0, 1)) });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`How far the tip of the rib moves for each millimeter the runner is pushed, against the runner's position. Where this is large a small push moves the tips a long way, but it takes a large force on the runner to hold a given pull at the tips: the two trade exactly. The gray curves have the stretcher joined 60 mm nearer the top and 60 mm further out.`, tx`下ろくろを 1 mm 押すごとに、親骨の先端がどれだけ動くかを、下ろくろの位置に対して描いています。この値が大きいところでは、小さな押しで先端が大きく動きますが、先端の決まった引く力を支えるには、下ろくろに大きな力が必要です。二つは、ちょうど入れ替わる関係にあります。灰色の曲線は、受け骨のつなぎ目を 60 mm 上端寄りにした場合と、60 mm 外側にした場合です。`));
      const b = L.fig(c2, { x: [0, 600], y: [0, 6.8], aspect: 0.9, maxH: 380, xlabel: T('runner below the top (mm)', '上端から下ろくろまでの距離（mm）'), ylabel: T('tip travel per mm of runner (mm)', '下ろくろ 1 mm あたりの先端の動き（mm）') });
      [[a - 0.06, T('60 mm nearer the top', '60 mm 上端寄り')], [a + 0.06, T('60 mm further out', '60 mm 外側')]].filter((q) => q[0] > 0.08).forEach(([aa, name]) => { const c0 = closedD(aa, s), o0 = runnerFor(Math.min(PHI_OPEN, maxAngle(aa, s) - 0.01), aa, s); b.line(L.sample(o0 * 1000, c0 * 1000 - 0.5, 240, (q) => leverage(q / 1000, aa, s, LR)), { c: 'muted', w: 1.4 }); b.text(o0 * 1000, leverage(o0 + 1e-4, aa, s, LR), name, { small: true, anchor: o0 > 0.42 ? 'end' : 'start', dx: aa < a ? -64 : o0 > 0.42 ? 20 : 6, dy: aa < a ? -10 : 14, c: 'muted' }); });
      b.line(L.sample(dO * 1000, dC * 1000 - 0.5, 300, (q) => leverage(q / 1000, a, s, LR)), { c: 'c3', w: 2.8 }); b.dot(d * 1000, Math.min(6.7, lev), { c: 'hl', r: 6 });
      L.legend(ctx.host, [{ c: 'c1', label: T('rib', '親骨') }, { c: 'c2', label: T('stretcher', '受け骨') }, { c: 'c3', label: T('tip travel per mm of runner', '下ろくろ 1 mm あたりの先端の動き') }, { c: 'muted', label: T('stretcher joined elsewhere', '受け骨のつなぎ目を変えた場合') }]);
      ctx.readout([
        { k: T('rib angle', '親骨の角度'), v: tx`\(${fmt(deg(phi), 0)}^\circ\)`, tone: 'key' },
        { k: T('widest this frame can open', 'この骨組みが開ける最大の角度'), v: tx`\(${fmt(Math.min(180, deg(pm)), 0)}^\circ\)`, tone: pm < PHI_OPEN ? 'warn' : undefined },
        { k: T('runner travel, closed to open', '閉じた状態から全開までの下ろくろの移動'), v: tx`\(${fmt((dC - dO) * 1000, 0)}\ \mathrm{mm}\)` },
        { k: T('tip travel per mm of runner', '下ろくろ 1 mm あたりの先端の動き'), v: tx`\(${fmt(lev, 2)}\ \mathrm{mm}\)` },
        { k: T('push on the runner to hold 1 N at each of 8 tips', '8 本の先端それぞれの 1 N を支える下ろくろの力'), v: tx`\(${fmt(8 * lev, 1)}\ \mathrm{N}\)` },
        { k: T('folded length of the frame', '骨組みをたたんだ長さ'), v: tx`\(${fmt(Math.max(LR, dC) * 1000, 0)}\ \mathrm{mm}\)` },
      ], T(pm < PHI_OPEN ? 'The stretcher is shorter than the distance to its joint, so the rib cannot swing past the point where the stretcher stands square to the shaft.' : 'A folding umbrella uses the same triangle twice: each rib is jointed part-way along, and a second small linkage unfolds the outer half as the first opens the inner.', pm < PHI_OPEN ? '受け骨が、つなぎ目までの距離より短いので、親骨は、受け骨が中棒に直角になる位置より先へは振れません。' : '折りたたみ傘は、同じ三角形を二回使います。それぞれの親骨は途中に関節があり、一つ目の仕組みが内側の半分を開く間に、二つ目の小さな仕組みが外側の半分を広げます。'));
    },
  };

  /* ================= 3. wind ================= */
  D['umbrella-wind'] = {
    render(ctx, v) {
      const Lr = v.Lr / 1000, r = ribLoad(v.wind, Lr, v.n, v.mat), vf = critical(Lr, v.n, v.mat, 'flip'), vb = critical(Lr, v.n, v.mat, 'break');
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Force of the wind on an open canopy \(${fmt(2 * Lr * Math.sin(1.4) * 1000, 0)}\) mm across, held square to it. It rises with the square of the wind speed. The marks are a fresh breeze (9 m/s), a near gale (15 m/s) and a storm (25 m/s). Drag the gold point.`, tx`風に正面を向けた、幅 \(${fmt(2 * Lr * Math.sin(1.4) * 1000, 0)}\) mm の開いた傘に、風が及ぼす力です。力は、風速の 2 乗で増えます。印は、疾風（9 m/s）、強風（15 m/s）、暴風（25 m/s）です。金色の点をドラッグしてください。`));
      const a = L.fig(c1, { x: [0, 30], y: [0, 700], aspect: 0.7, maxH: 350, xlabel: T('wind speed (m/s)', '風速（m/s）'), ylabel: T('force on the canopy (N)', '傘にかかる力（N）') });
      [[9, 'fresh breeze', '疾風'], [15, 'near gale', '強風'], [25, 'storm', '暴風']].forEach(([q, en, ja]) => { const F = windForce(q, Lr); if (F > 660) return; a.seg([q, 0], [q, F], { c: 'muted', w: 1.2, dash: '3 4' }); a.dot(q, F, { c: 'muted', r: 3.5 }); a.text(q, F, T(en, ja), { small: true, anchor: 'end', dx: -8, dy: -5 }); }); a.line(L.sample(0, 30, 90, (q) => windForce(q, Lr)), { c: 'c1', w: 2.8 });
      a.handle(v.wind, Math.min(690, r.F), { c: 'hl', axis: 'x', bounds: [0, 30, 0, 700], label: T('wind speed', '風速'), onDrag: (x) => ctx.set('wind', clamp(Math.round(x), 0, 30)) });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`How far the tip of a rib is bent back by that wind, for ribs of spring steel, glass fiber and carbon fiber. Beyond its stretcher a rib is a springy rod fixed at one end. When the tips have bent back past the dashed line the canopy turns inside out; the cross on each curve is where the rib itself breaks or kinks.`, tx`その風で、親骨の先端がどれだけ後ろに曲げられるかを、ばね鋼、ガラス繊維、炭素繊維の親骨について描いています。受け骨より先の親骨は、一端を固定した、ばねのような棒です。先端が破線を超えて曲がると、傘は裏返ります。それぞれの曲線の × 印は、親骨そのものが折れるか、座屈する点です。`));
      const cth = 0.35 * (Lr - 0.25) * 1000, b = L.fig(c2, { x: [0, 30], y: [0, 350], aspect: 0.7, maxH: 350, xlabel: T('wind speed (m/s)', '風速（m/s）'), ylabel: T('tip bent back by (mm)', '先端が曲げられる量（mm）') });
      b.hline(cth, { c: 'muted', dash: '5 4' }); [0, 1, 2].forEach((m) => { const vbk = critical(Lr, v.n, m, 'break'); b.line(L.sample(0, Math.min(30, vbk), 90, (q) => ribLoad(q, Lr, v.n, m).defl * 1000), { c: m === v.mat ? ['c1', 'c2', 'c3'][m] : 'muted', w: m === v.mat ? 2.8 : 1.4 }); const yb = ribLoad(Math.min(30, vbk), Lr, v.n, m).defl * 1000; if (vbk <= 30 && yb < 345) b.text(vbk, yb, '×', { anchor: 'middle', dy: 5 }); const xe = Math.min(30, vbk, 30 * Math.sqrt([190, 310, 250][m] / Math.max(1e-9, ribLoad(30, Lr, v.n, m).defl * 1000))); b.text(xe, ribLoad(xe, Lr, v.n, m).defl * 1000, T(['steel', 'glass fiber', 'carbon fiber'][m], ['鋼', 'ガラス繊維', '炭素繊維'][m]), { small: true, anchor: m === 1 ? 'end' : 'start', dx: m === 1 ? -12 : 10, dy: m === 1 ? 2 : 4, c: m === v.mat ? ['c1', 'c2', 'c3'][m] : 'muted' }); });
      b.dot(v.wind, Math.min(345, r.defl * 1000), { c: 'hl', r: 6 });
      L.legend(ctx.host, [...(v.mat === 0 ? [{ c: 'c1', label: T('force; steel ribs, as chosen', '力、選んだ鋼の親骨') }] : [{ c: 'c1', label: T('force', '力') }, { c: ['c1', 'c2', 'c3'][v.mat], label: v.mat === 1 ? T('glass-fiber ribs, as chosen', '選んだガラス繊維の親骨') : T('carbon-fiber ribs, as chosen', '選んだ炭素繊維の親骨') }]), { c: 'muted', label: T('the other two materials', 'ほかの二つの材料') }, { c: 'muted', dash: true, label: T('canopy turns inside out', '傘が裏返る') }]);
      ctx.readout([
        { k: T('force on the canopy', '傘にかかる力'), v: tx`\(${fmt(r.F, 0)}\ \mathrm{N}\ (${fmt(r.F / 9.81, 1)}\ \mathrm{kg})\)`, tone: 'key' },
        { k: T('load along each rib', '親骨 1 本に沿った荷重'), v: tx`\(${fmt(r.w, 1)}\ \mathrm{N/m}\)` },
        { k: T('bending at the stretcher joint', '受け骨のつなぎ目での曲げ'), v: tx`\(${fmt(r.Mb, 2)}\ \mathrm{N\,m}\)` },
        { k: T('stress in the rib, of its strength', '親骨の応力（強度に対する割合）'), v: tx`\(${fmt(r.stress / 1e6, 0)}\ \mathrm{MPa},\ ${fmt(100 * r.frac, 0)}\ \%\)`, tone: r.breaks ? 'warn' : 'good' },
        { k: T('tip bent back by', '先端が曲げられる量'), v: tx`\(${fmt(r.defl * 1000, 0)}\ \mathrm{mm}\)`, tone: r.flips ? 'warn' : undefined },
        { k: T('turns inside out at, breaks at', '裏返る風速、折れる風速'), v: tx`\(${fmt(vf, 0)},\ ${fmt(vb, 0)}\ \mathrm{m/s}\)` },
      ], T(vf < vb ? 'These ribs bend far enough to let the canopy flip well before they break, so the umbrella can be turned back the right way. That is the idea behind flexible storm umbrellas.' : 'These ribs are stiff enough to hold their shape until the metal gives. The umbrella resists longer, and then fails for good.', vf < vb ? 'この親骨は、折れるよりずっと前に、傘が裏返るほど大きく曲がります。そのため、傘は元に戻せます。これが、しなやかな耐風傘の考え方です。' : 'この親骨は、金属が耐えられなくなるまで形を保つほど硬いものです。傘は長く持ちこたえますが、その後は、元に戻らない形で壊れます。'));
    },
  };
})();
