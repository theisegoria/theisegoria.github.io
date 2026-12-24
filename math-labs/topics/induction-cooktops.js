'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, MU0 = 4e-7 * PI, clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * A flat coil under the glass carries current at 20 to 100 kHz. Its changing field drives a mirror-image sheet of
   * current in the pan base, confined to a skin depth delta = sqrt(rho / (pi f mu0 mu_r)). The base then looks like a
   * resistor of surface resistance R_s = rho / min(delta, thickness) ohms per square, and the heat per unit area is
   * (1/2) R_s K^2 for a sheet current of amplitude K.
   * Seen from the coil the pan is a resistance in series with the coil's inductance; with a capacitor this is a series
   * resonant circuit, P = V^2 R / (R^2 + (wL - 1/wC)^2), driven by a half-bridge whose fundamental is (sqrt2/pi) V_dc.
   * Heat pattern: the induced current flows in the ring under the winding, so heating is zero at the centre.
   */
  const PANS = [
    { en: 'cast iron', ja: '鋳鉄', rho: 1.0e-7, mu: 200, t: 4e-3, k: 50, R: 4.0 },
    { en: 'magnetic stainless steel', ja: '磁性ステンレス', rho: 6.0e-7, mu: 100, t: 0.8e-3, k: 25, R: 5.0 },
    { en: 'non-magnetic stainless steel', ja: '非磁性ステンレス', rho: 7.2e-7, mu: 1, t: 0.8e-3, k: 16, R: 1.1 },
    { en: 'aluminum', ja: 'アルミニウム', rho: 2.8e-8, mu: 1, t: 3e-3, k: 230, R: 0.16 },
    { en: 'copper', ja: '銅', rho: 1.7e-8, mu: 1, t: 2e-3, k: 400, R: 0.12 },
  ];
  const skin = (rho, mu, f) => Math.sqrt(rho / (PI * f * MU0 * mu));
  const rs = (p, f) => p.rho / Math.min(skin(p.rho, p.mu, f), p.t);
  const sheetCurrent = (p, f, watts, area = 0.0226) => Math.sqrt((2 * watts) / (rs(p, f) * area));     // A/m for a ring 3 to 9 cm
  const CKT = { L: 80e-6, C: 0.33e-6, vdc: 325, rcoil: 0.08 };
  const f0 = (c = CKT) => 1 / (TAU * Math.sqrt(c.L * c.C));
  const v1 = (c = CKT) => (Math.SQRT2 / PI) * c.vdc;
  function drive(f, Rpan, c = CKT) { const w = TAU * f, X = w * c.L - 1 / (w * c.C), R = Rpan + c.rcoil, I = v1(c) / Math.hypot(R, X); return { I, P: I * I * Rpan, loss: I * I * c.rcoil, Q: (TAU * f0(c) * c.L) / R, X, eff: Rpan / R }; }
  const R1 = 0.03, R2 = 0.09;
  const ringHeat = (r) => { const s = 0.006, e = (x) => 0.5 * (1 + Math.tanh(x / s)); return e(r - R1) * e(R2 - r); };      // 0..1
  function spread(r, len) { if (len < 1e-4) return ringHeat(r); let s = 0, w = 0; for (let i = -40; i <= 40; i++) { const x = r + (i / 40) * 3 * len, g = Math.exp(-0.5 * ((x - r) / len) ** 2); s += g * ringHeat(Math.abs(x)); w += g; } return s / w; }
  const spreadLen = (p) => 0.004 + 0.03 * Math.sqrt(p.k * p.t / (230 * 3e-3));
  const M = { PANS, MU0, skin, rs, sheetCurrent, CKT, f0, v1, drive, ringHeat, spread, spreadLen, R1, R2 };
  (window.LabModels = window.LabModels || {})['induction-cooktops'] = M;
  const PN = (i) => T(PANS[i].en, PANS[i].ja);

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

  /* The magnetic field of the coil between a ferrite sheet (z = 0, mu taken as infinite) and the pan (z = ZP), solved
   * with Hankel transforms: A(r, z) = sum over turns of a * integral of J1(k a) J1(k r) G(k, z) dk, where G obeys
   * G'' = k^2 G, G' = 0 on the ferrite, jumps by -2k in slope at the coil, and meets the slab impedance of the pan.
   * Field lines are the curves r A = constant, taken at the instant of peak coil current, at equal steps of flux.
   */
  const J1 = (x) => { const y = x * x; if (x < 8) return (x * (72362614232 + y * (-7895059235 + y * (242396853.1 + y * (-2972611.439 + y * (15704.4826 - y * 30.16036606)))))) / (144725228442 + y * (2300535178 + y * (18583304.74 + y * (99447.43394 + y * (376.9991397 + y))))); const z = 8 / x, w = z * z, p = x - 2.356194491, a = 1 + w * (0.00183105 + w * (-3.516396496e-5 + w * (2.457520174e-6 - w * 2.40337019e-7))), b = 0.04687499995 + w * (-2.002690873e-4 + w * (8.449199096e-6 + w * (-8.8228987e-7 + w * 1.05787412e-7))); return Math.sqrt(0.636619772 / x) * (Math.cos(p) * a - z * Math.sin(p) * b); };
  const ZC = 0.0064, ZP = 0.02, NTURN = 22;                                                      // coil and pan above the ferrite, m, as drawn
  const cplx = { mul: (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], div: (a, b) => { const d = b[0] ** 2 + b[1] ** 2; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; }, add: (a, b) => [a[0] + b[0], a[1] + b[1]] };
  function coilField(p, f = 24000) {
    const dk = 1.5, nk = 260, nr = 76, dr = 0.002, nz = 40, zs = Array.from({ length: nz + 1 }, (_, j) => (ZP * j) / nz), g = 1 / skin(p.rho, p.mu, f), ys = [g / p.mu, g / p.mu], t = [g * p.t, g * p.t];
    // tanh of a complex number x + ix
    const e2 = Math.exp(-2 * Math.min(t[0], 20)), th = cplx.div([1 - e2 * Math.cos(2 * t[1]), e2 * Math.sin(2 * t[1])], [1 + e2 * Math.cos(2 * t[1]), -e2 * Math.sin(2 * t[1])]);
    const psi = zs.map(() => new Float64Array(nr + 1));
    for (let q = 1; q <= nk; q++) {
      const k = q * dk; let s = 0; for (let i = 0; i < NTURN; i++) { const a = R1 + ((R2 - R1) * (i + 0.5)) / NTURN; s += a * J1(k * a); }
      const yin = cplx.div(cplx.mul(ys, cplx.add([k, 0], cplx.mul(ys, th))), cplx.add(ys, cplx.mul([k, 0], th))), Z = [yin[0] / k, yin[1] / k], u = k * (ZP - ZC), ch = Math.cosh(u), sh = Math.sinh(u), tn = Math.tanh(k * ZC);
      const fC = [ch + Z[0] * sh, Z[1] * sh], B = cplx.div([2, 0], [sh + Z[0] * ch + fC[0] * tn, Z[1] * ch + fC[1] * tn]), al = cplx.mul(B, fC), chc = Math.cosh(k * ZC);
      const G = zs.map((z) => { if (z <= ZC) return (al[0] * Math.cosh(k * z)) / chc; const w = k * (ZP - z); return cplx.mul(B, [Math.cosh(w) + Z[0] * Math.sinh(w), Z[1] * Math.sinh(w)])[0]; });
      for (let i = 1; i <= nr; i++) { const c = s * J1(k * i * dr) * dk * i * dr; for (let j = 0; j <= nz; j++) psi[j][i] += c * G[j]; }
    }
    return { psi, zs, dr, nr };
  }
  function fieldLines(p, step = 0.15) {
    const { psi, zs, dr, nr } = coilField(p), top = psi.map((row) => { let m = 0, at = 0; row.forEach((x, i) => { if (x > m) { m = x; at = i; } }); return [m, at * dr]; }), lines = [];
    for (let c = step / 2; c < Math.max(...top.map((q) => q[0])); c += step) {
      const inn = [], out = []; let capHi = null, capLo = null;
      zs.forEach((z, j) => { const [m, at] = top[j]; if (m < c) { const o = j > 0 ? top[j - 1] : null; if (o && o[0] >= c) { const u = (o[0] - c) / (o[0] - m); capHi = [o[1], zs[j - 1] + (z - zs[j - 1]) * u]; } return; }
        if (j > 0 && top[j - 1][0] < c && !inn.length) { const o = top[j - 1], u = (c - o[0]) / (m - o[0]); capLo = [at, zs[j - 1] + (z - zs[j - 1]) * u]; }
        const row = psi[j], k0 = Math.round(at / dr); let a = k0, b = k0; while (a > 0 && row[a - 1] >= c) a--; while (b < nr && row[b + 1] >= c) b++;
        inn.push([(a - (row[a] - c) / (row[a] - row[a - 1])) * dr, z]); out.push(b >= nr ? [nr * dr, z] : [(b + (row[b] - c) / (row[b] - row[b + 1])) * dr, z]); });
      if (inn.length) lines.push({ c, pts: [...(capLo ? [capLo] : []), ...inn, ...(capHi ? [capHi] : []), ...out.reverse()], pan: !capHi, ferrite: !capLo });
    }
    return lines;
  }
  Object.assign(M, { coilField, fieldLines, ZP, ZC, J1 });

  /* ================= 1. the hob and the pan (3D) ================= */
  function buildHob(S) {
    const TH = S.THREE, g = (S.root = new TH.Group()), P = parts(S), CUT = 1.5 * PI, ZB = 0.3, ZF = 0.1;       // 1 unit = 100 mm; pan base at ZB, ferrite top at ZF
    const sheet = S.mat('#7f858c', { metal: 0.35, rough: 0.66, coat: 0 }), ferr = S.mat('#2b2c30', { rough: 0.72, coat: 0 }), former = S.mat('#d9d3c4', { rough: 0.6, coat: 0 }), copper = S.mat('#b8683a', { metal: 0.92, rough: 0.34, coat: 0.5 }), copperCut = S.mat('#e2a074', { metal: 0.85, rough: 0.5, coat: 0 }), ceran = S.mat('#121317', { rough: 0.12, coat: 1, coatRough: 0.05 }), ceranCut = S.mat('#3a4046', { rough: 0.3, coat: 0.4 }), black = S.mat('#1b1c1f', { rough: 0.5, coat: 0.2 }), alu = S.mat('#d3d6da', { metal: 0.55, rough: 0.55, coat: 0 }), white = S.mat('#efece4', { rough: 0.45 });
    // the box: floor, and walls round the part that is not cut away
    P.plate([[-1.57, -1.72, 0.1], [1.57, -1.72, 0.1], [1.57, 1.47, 0.1], [-1.57, 1.47, 0.1]], 0.02, sheet, { at: [0, 0, -0.02] });
    P.plate([[0, -1.72], [-1.57, -1.72, 0.1], [-1.57, 1.47, 0.1], [1.57, 1.47, 0.1], [1.57, 0], [1.55, 0], [1.55, 1.45, 0.08], [-1.55, 1.45, 0.08], [-1.55, -1.7, 0.08], [0, -1.7]], 0.26, sheet);
    // glass-ceramic top, 4 mm, cut away over the front right quarter; the printed ring and the touch controls
    P.plate([[0, 0], [1.6, 0], [1.6, 1.5, 0.12], [-1.6, 1.5, 0.12], [-1.6, -1.75, 0.12], [0, -1.75]], 0.04, ceran, { at: [0, 0, 0.26], bevel: 0.006 });
    const print = S.mat('#8f949b', { rough: 0.6, coat: 0 }); P.add(new TH.RingGeometry(1.3, 1.312, 120, 1, 0.01, CUT - 0.02), print, { at: [0, 0, ZB + 0.0012] });
    for (const x of [-1.25, -0.95, -0.65, -0.35]) P.add(new TH.RingGeometry(0.075, 0.083, 40), print, { at: [x, -1.52, ZB + 0.0012] });
    for (const [x, w, h] of [[-1.25, 0.012, 0.05], [-0.95, 0.06, 0.012], [-0.65, 0.06, 0.012], [-0.65, 0.012, 0.06]]) P.add(new TH.PlaneGeometry(w, h), print, { at: [x, -1.52, ZB + 0.0013] });
    // aluminum shield on springs, eight ferrite bars, the plastic former and the coil: 22 turns of stranded wire, 30 to 90 mm radius
    P.turn([[0, 0.03], [1.02, 0.03], [1.02, 0.045], [0, 0.045]], alu); for (let k = 0; k < 4; k++) { const a = PI / 4 + (k * PI) / 2 + 0.2; P.bar([0.93 * Math.cos(a), 0.93 * Math.sin(a), 0], [0.93 * Math.cos(a), 0.93 * Math.sin(a), 0.03], 0.03, sheet); }
    for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; P.block(0.6, 0.13, 0.055, 0.008, ferr, { at: [0.62 * Math.cos(a), 0.62 * Math.sin(a), 0.0725], rot: [0, 0, a] }); }
    const KEEP = 1.75 * PI; P.turn([[0.22, ZF], [0.95, ZF], [0.95, 0.152, 0.01], [0.93, 0.152], [0.93, 0.145], [0.25, 0.145], [0.25, 0.152], [0.22, 0.152, 0.01]], former, { len: KEEP, seg: 112 });
    const zc = ZF + ZC * 10 - 0.007;
    for (let i = 0; i < NTURN; i++) { const c = new TH.Curve(), rr = (t) => (R1 + ((R2 - R1) * (i + 0.15 + t * 0.7)) / NTURN) * 10; c.getPoint = (t, v = new TH.Vector3()) => { const a = t * KEEP, r = rr(t); return v.set(r * Math.cos(a), r * Math.sin(a), zc); }; P.pipe(c, 0.0122, copper, { seg: 96, radial: 8 });
      P.add(new TH.CircleGeometry(0.0122, 12), copperCut, { at: [rr(0), -0.0006, zc], dir: [0, -1, 0] }); P.add(new TH.CircleGeometry(0.0122, 12), copperCut, { at: [rr(1) * Math.cos(KEEP), rr(1) * Math.sin(KEEP), zc], dir: [-Math.sin(KEEP), Math.cos(KEEP), 0] }); }
    // temperature sensor pressed against the glass at the center
    P.turn([[0, 0.045], [0.1, 0.045, 0.01], [0.1, 0.12, 0.01], [0, 0.12]], black, { seg: 40 }); P.turn([[0, 0.12], [0.045, 0.12], [0.045, 0.25, 0.02], [0, 0.25]], white, { seg: 32 });
    // the inverter: board, heat sink with two transistors, resonance and smoothing capacitors, choke, controller
    const z0 = 0.076, pcb = S.mat('#14583a', { rough: 0.42, coat: 0.5 }), film = S.mat('#d9a92f', { rough: 0.45 }), film2 = S.mat('#3f6ea8', { rough: 0.45 }), core = S.mat('#3e7d5a', { rough: 0.6 });
    P.plate([[0.1, -1.66, 0.03], [1.5, -1.66, 0.03], [1.5, -1.1, 0.03], [0.1, -1.1, 0.03]], 0.016, pcb, { at: [0, 0, 0.06] }); for (const [x, y] of [[0.16, -1.6], [1.44, -1.6], [0.16, -1.16], [1.44, -1.16]]) P.bar([x, y, 0], [x, y, z0 + 0.012], 0.025, alu);
    P.block(0.44, 0.3, 0.03, 0.004, alu, { at: [0.46, -1.31, z0 + 0.015], k: 1 }); for (let k = 0; k < 9; k++) P.block(0.44, 0.012, 0.13, 0.003, alu, { at: [0.46, -1.45 + k * 0.035, z0 + 0.09], k: 1 });
    for (const x of [0.36, 0.56]) { P.block(0.15, 0.045, 0.17, 0.008, black, { at: [x, -1.49, z0 + 0.1] }); for (const q of [-0.05, 0, 0.05]) P.block(0.012, 0.012, 0.04, 0.002, alu, { at: [x + q, -1.49, z0 + 0.01], k: 1 }); }
    P.block(0.3, 0.13, 0.16, 0.012, film, { at: [0.93, -1.24, z0 + 0.08] }); P.block(0.3, 0.13, 0.16, 0.012, film, { at: [0.93, -1.4, z0 + 0.08] }); P.block(0.17, 0.09, 0.12, 0.01, film2, { at: [0.87, -1.56, z0 + 0.06] });
    for (const [x, y] of [[1.36, -1.52], [1.23, -1.52]]) { P.turn([[0, z0], [0.055, z0], [0.055, z0 + 0.16, 0.008], [0, z0 + 0.16]], S.mat('#22304d', { rough: 0.4 }), { at: [x, y, 0], seg: 32 }); P.turn([[0, 0], [0.047, 0], [0.047, 0.002], [0, 0.002]], alu, { at: [x, y, z0 + 0.16], seg: 32 }); }
    P.add(new TH.TorusGeometry(0.1, 0.04, 14, 40), core, { at: [1.3, -1.27, z0 + 0.05] }); for (let k = 0; k < 18; k++) { const a = (k / 18) * TAU; P.add(new TH.TorusGeometry(0.049, 0.008, 8, 20).rotateX(PI / 2), copper, { at: [1.3 + 0.1 * Math.cos(a), -1.27 + 0.1 * Math.sin(a), z0 + 0.05], rot: [0, 0, a] }); }
    P.block(0.12, 0.12, 0.02, 0.004, black, { at: [1.06, -1.57, z0 + 0.012], k: 1 });
    { const a = KEEP - 0.02, r = 0.905; P.pipe([[r * Math.cos(a) - 0.05, r * Math.sin(a) - 0.05, zc], [r * Math.cos(a) + 0.06, r * Math.sin(a) + 0.03, zc, 0.05], [0.83, -0.86, 0.13, 0.08], [0.73, -1.13, 0.2, 0.05], [0.73, -1.13, z0]], 0.02, S.mat('#b63a2e', { rough: 0.6, coat: 0.1 }), { seg: 60 }); P.pipe([[0.24, -0.1, 0.07], [0.33, -0.33, 0.06, 0.1], [0.42, -0.9, 0.055, 0.1], [0.6, -1.13, 0.2, 0.05], [0.6, -1.13, z0]], 0.02, S.mat('#2b2d31', { rough: 0.6, coat: 0.1 }), { seg: 70 }); }
    P.flush();
    // the five pans: base thickness as in the model, wall, handle; each is built once, when first chosen
    const LOOK = [['#3b3d42', { metal: 0.55, rough: 0.58, coat: 0 }, '#8d9197', 0.042], ['#ccd0d5', { metal: 1, rough: 0.24, coat: 0 }, '#e3e5e8', 0.012], ['#d6d3cd', { metal: 1, rough: 0.3, coat: 0 }, '#ecebe8', 0.012], ['#b9bdc3', { metal: 0.95, rough: 0.46, coat: 0 }, '#dfe2e6', 0.028], ['#c4764a', { metal: 1, rough: 0.24, coat: 0.3 }, '#eeb08c', 0.02]], pans = [];
    const size = 256, cv = document.createElement('canvas'); cv.width = cv.height = size; const heat = new TH.CanvasTexture(cv); heat.colorSpace = TH.SRGBColorSpace;
    const STOPS = [[0, 0, 0], [70, 12, 4], [190, 40, 10], [245, 110, 28], [255, 200, 105]], hue = (u) => { const q = clamp(u, 0, 1) * 4, i = Math.min(3, Math.floor(q)), w = q - i; return STOPS[i].map((c, k) => c + (STOPS[i + 1][k] - c) * w); };
    const build = (i) => {
      const p = PANS[i], [c, o, cc, w] = LOOK[i], t = p.t * 10, m = S.mat(c, o), mc = S.mat(cc, { metal: 0.75, rough: 0.5, coat: 0 }), pg = new TH.Group(), iron = i === 0, H = iron ? 0.52 : 0.5, rT = iron ? 1.24 : 1.27; S.root = pg;
      P.turn([[0, ZB], [1.07, ZB, 0.03], [rT, ZB + H, w * 0.45], [rT - w, ZB + H, w * 0.45], [1.07 - w * 0.75, ZB + t, 0.09], [0, ZB + t]], m, { len: CUT, cut: mc, seg: 120 });
      const A = (118 * PI) / 180, ux = Math.cos(A), uy = Math.sin(A);
      if (iron) { const out = [[-0.02, -0.13], [0.16, -0.085, 0.1], [0.85, -0.1, 0.5], [1.08, -0.1, 0.1], [1.08, 0.1, 0.1], [0.85, 0.1, 0.5], [0.16, 0.085, 0.1], [-0.02, 0.13]], hole = [[0.82, 0], ...Array.from({ length: 15 }, (_, k) => { const a = -PI / 2 + (k / 14) * PI; return [0.96 + 0.05 * Math.cos(a), 0.05 * Math.sin(a)]; })]; P.plate(out, 0.06, m, { holes: [hole], bevel: 0.02, at: [1.19 * ux, 1.19 * uy, ZB + H - 0.08], rot: [0, 0, A] }); }
      else { const hs = S.mat('#c9cdd2', { metal: 1, rough: 0.32, coat: 0 }); const sw = S.sweep((u) => { const s = 1.2 + 1.55 * u, z = ZB + H - 0.13 + 0.42 * Math.sin((u * PI) / 2) ** 1.4; return [s * ux, s * uy, z]; }, (u) => { const a = 0.075 + 0.045 * Math.sin(PI * u) ** 2 + 0.02 * u, b = 0.028; return Array.from({ length: 28 }, (_, j) => { const q = (j / 28) * TAU, cq = Math.cos(q), sq = Math.sin(q); return [b * Math.sign(sq) * Math.abs(sq) ** 0.7, a * Math.sign(cq) * Math.abs(cq) ** 0.7]; }); }, { add: false, caps: true, n: 48, up: [0, 0, 1] }); P.add(sw.geometry, hs); for (const q of [-0.06, 0.06]) { const x = 1.17 * ux - q * uy, y = 1.17 * uy + q * ux; P.turn([[0, 0], [0.035, 0], [0.028, 0.018, 0.01], [0, 0.022]], hs, { at: [x, y, ZB + H - 0.12], dir: [-ux, -uy, 0.1], seg: 20 }); } }
      P.flush();
      const gm = S.mat(c, o); gm.emissive.set('#ffffff'); gm.emissiveMap = heat; gm.emissiveIntensity = 0.95;
      const top = new TH.Mesh(new TH.RingGeometry(0.0001, 1, 120, 1, 0, CUT), gm); top.position.z = ZB + t + 0.0015; pg.add(top);
      for (const [rz, dx, dy] of [[0, 0, -0.0012], [-PI / 2, 0.0012, 0]]) { const q = new TH.PlaneGeometry(1, t), U = q.attributes.uv; for (let k = 0; k < U.count; k++) U.setXY(k, 0.5 + 0.5 * U.getX(k), 0.5); q.translate(0.5, 0, 0).rotateX(PI / 2); const mm = new TH.Mesh(q, gm); mm.rotation.z = rz; mm.position.set(dx, dy, ZB + t / 2); pg.add(mm); }
      g.add(pg); S.root = g; return (pans[i] = pg);
    };
    // field lines, computed; induced current, drawn on where the pan has been cut away, and the current in the coil
    const loops = S.lines([], { c: 'c1', opacity: 0.95, w: 1.6, add: false }); g.add(loops); const cone = new TH.InstancedMesh(new TH.ConeGeometry(0.02, 0.055, 14), S.mat('c1', { rough: 0.4 }), 64); cone.frustumCulled = false; g.add(cone);
    const flow = (r, z, c, sg, a0, a1) => { const m = S.mat(c, { rough: 0.45, coat: 0.2 }), gr = new TH.Group(); S.root = gr; const cu = new TH.Curve(), am = a0 + (a1 - a0) * 0.52; cu.getPoint = (t, v = new TH.Vector3()) => { const a = a0 + (a1 - a0) * t; return v.set(r * Math.cos(a), r * Math.sin(a), z); }; P.pipe(cu, 0.011, m, { seg: 40, radial: 10 }); P.turn([[0, 0], [0.034, 0], [0, 0.1]], m, { at: [r * Math.cos(am), r * Math.sin(am), z], dir: [-sg * Math.sin(am), sg * Math.cos(am), 0], seg: 24 }); P.flush(); S.root = g; g.add(gr); };
    for (const r of [0.42, 0.6, 0.78]) flow(r, ZB + 0.004, 'c2', -1, -PI / 2 + 0.02, -0.02); flow(0.69, zc + 0.026, 'c3', 1, -PI / 2 + 0.06, -PI / 4 - 0.06);
    const Q = new TH.Quaternion(), Mx = new TH.Matrix4(), one = new TH.Vector3(1, 1, 1), up = new TH.Vector3(0, 1, 0), memo = [];
    const setPan = (i, level) => {
      const p = PANS[i], works = p.R > 0.5, len = spreadLen(p), ctx2 = cv.getContext('2d'), im = ctx2.createImageData(size, size), lut = Array.from({ length: 129 }, (_, k) => hue(works ? 0.25 + spread((k / 128) * 0.1, len) * (0.25 + 0.5 * level) : 0).map((q, n) => (works ? q * Math.min(1, spread((k / 128) * 0.1, len) * 2.2) : 0)));
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const r = Math.min(128, Math.hypot(x - 127.5, y - 127.5)), c = lut[Math.round(r)], o = 4 * (y * size + x); im.data[o] = c[0]; im.data[o + 1] = c[1]; im.data[o + 2] = c[2]; im.data[o + 3] = 255; } ctx2.putImageData(im, 0, 0); heat.needsUpdate = true;
      if (!pans[i]) build(i); pans.forEach((q, k) => { if (q) q.visible = k === i; });
      const lines = (memo[i] ??= fieldLines(p)), seg = []; let n = 0;
      for (const L1 of lines) {
        const w = L1.pts.map((q) => [q[0] * 10, ZF + q[1] * 10]); if (Math.max(...w.map((q) => q[0])) > 1.45) continue;
        const half = w.length / 2, ring = L1.ferrite ? [[w[0][0], w[0][1] - 0.02], ...w, [w[w.length - 1][0], w[w.length - 1][1] - 0.02]] : [...w]; ring.push(ring[0]);
        for (const [cs, sn, ox, oy] of [[1, 0, 0, -0.072], [0, -1, 0.004, 0]]) { const at = (q) => [q[0] * cs + ox, q[0] * sn + oy, q[1]]; for (let j = 0; j + 1 < ring.length; j++) seg.push([at(ring[j]), at(ring[j + 1])]);
          if (w.length > 24) for (const j of [Math.floor(half * 0.62)]) { const a = at(w[j]), b = at(w[j + 1]), dv = new TH.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]); if (n < 64 && dv.length() > 1e-6) { Q.setFromUnitVectors(up, dv.normalize()); cone.setMatrixAt(n++, Mx.compose(new TH.Vector3(...a), Q, one)); } } }
      }
      cone.count = n; cone.instanceMatrix.needsUpdate = true; loops.update(seg); S.invalidate();
    };
    S.add(g);
    return { g, setPan };
  }
  D['induction-hob'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
      if (!st.frame || !st.frame.isConnected) { ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); const row = L.h('div', 'lab-row is-wide', st.frame); st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row); st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1); st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2); st.leg = L.h('div', '', st.frame); }
      const p = PANS[v.pan], f = 24000, d = drive(f * 1.25, p.R), works = p.R > 0.5, len = spreadLen(p);
      L.setText(st.cap1, T(tx`An induction hob with a ${p.en} pan, one quarter cut away. Under the glass lies a flat spiral of copper wire on ferrite bars, and its magnetic field (blue) loops up to the pan and back. The field reverses 48 000 times a second and drives a ring of current round the base of the pan (red), against the current in the coil (green). ${works ? 'The base heats as any resistor does; the glass is warmed only by the pan.' : 'This metal has too little resistance to turn the current into useful heat, so the hob switches itself off.'} The space between coil and pan is drawn about twice too tall so that the field can be seen.`, tx`${p.ja}の鍋を載せた IH クッキングヒーターを、4 分の 1 だけ切り取って示しています。ガラスの下には、フェライトの棒の上に、銅線の平たい渦巻きがあります。その磁場（青）は鍋まで上がって戻る輪になります。磁場は毎秒 48 000 回向きを変え、鍋の底に、コイルの電流（緑）と逆向きの輪状の電流（赤）を流します。${works ? '鍋の底は、ほかの抵抗と同じように発熱し、ガラスは鍋から伝わる熱で温まるだけです。' : 'この金属は抵抗が小さすぎて、電流を十分な熱に変えられないので、調理器は自動で止まります。'}磁場が見えるように、コイルと鍋の間は実際の約 2 倍の高さに描いています。`));
      L.setText(st.cap2, T(tx`Where the heat appears across the base of the pan (dashed), and how it has spread by the time it reaches the food (solid). Current is induced only under the winding, between 3 and 9 cm from the center, so the heat arrives as a ring. A thick base that conducts well spreads it; a thin steel base leaves the ring in the food.`, tx`鍋の底のどこで熱が発生するか（破線）と、それが食品に届くまでにどう広がるか（実線）を示します。電流が誘導されるのは、中心から 3 から 9 cm の巻線の真上だけなので、熱は輪の形で現れます。熱をよく伝える厚い底は熱を広げますが、薄い鋼の底では、輪がそのまま食品に現れます。`));
      st.g2.replaceChildren();
      const g = L.fig(st.g2, { x: [0, 11], y: [0, 1.25], aspect: 0.8, maxH: 400, xlabel: T('distance from the center of the pan (cm)', '鍋の中心からの距離（cm）'), ylabel: T('heating (1 = under the winding)', '加熱（1 = 巻線の真上）'), ticksY: [[0, '0'], [0.25, '0.25'], [0.5, '0.5'], [0.75, '0.75'], [1, '1']] });
      g.rect(3, 0, 6, 1.25, { c: 'c2', fill: 'c2', fo: 0.07, nostroke: true, layer: 'under' }); g.text(6, 0.04, T('above the winding', '巻線の真上'), { small: true });
      const sm = L.sample(0, 11, 120, (r) => spread(r / 100, len)); g.area(sm, { c: 'c2', fo: 0.18, base: 0 }); g.line(sm, { c: 'c2', w: 2.8 }); g.line(L.sample(0, 11, 200, (r) => ringHeat(r / 100)), { c: 'ink', w: 1.6, dash: '5 4' });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('magnetic field', '磁場') }, { c: 'c3', label: T('current in the coil', 'コイルの電流') }, { c: 'c2', label: T('induced current; heat at the food', '誘導電流、食品側の熱') }, { c: 'ink', dash: true, label: T('heat generated in the base', '底で発生する熱') }]);
      ctx.readout([
        { k: T('pan', '鍋'), v: PN(v.pan) + ' · ' + (works ? T('heats', '加熱できる') : T('rejected: too little resistance', '加熱できない：抵抗が小さすぎる')), tone: works ? 'good' : 'bad' },
        { k: T('depth the current reaches at 24 kHz', '24 kHz で電流が届く深さ'), v: tx`\(${fmt(skin(p.rho, p.mu, f) * 1000, 2)}\ \mathrm{mm}\)` },
        { k: T('resistance the coil sees', 'コイルから見た抵抗'), v: tx`\(${fmt(p.R, 2)}\ \Omega\)`, tone: 'key' },
        { k: T('share of the power that reaches the pan', '鍋に届く電力の割合'), v: tx`\(${fmt(100 * d.eff, 0)}\,\%\)` },
        { k: T('center of the base against the hottest ring, at the food', '食品側での、底の中心 ÷ 最も熱い輪'), v: tx`\(${fmt(100 * spread(0, len) / Math.max(...sm.map((q) => q[1])), 0)}\,\%\)` },
      ], T('The coil and the pan are the two windings of a transformer whose secondary is a single shorted turn. Because the heat is made in the pan itself, about 85 per cent of the electricity reaches the food, against roughly 40 per cent for a gas flame.', 'コイルと鍋は、二次側が短絡した 1 巻きである変圧器の二つの巻線に当たります。熱が鍋そのものの中で作られるので、電気の約 85 % が食品に届きます。ガスの炎では約 40 % です。'));
      const phone = (ctx.host.clientWidth || 900) < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.9, maxH: 560, camera: [3.4, -5.3, 4.3], target: [-0.02, -0.02, 0.1], fov: phone ? 34 : 33, shadows: true, maxPolar: 1.5,
        label: T('3D cutaway of an induction hob and pan. Drag to rotate.', 'IH クッキングヒーターと鍋の 3D 断面。ドラッグで回転できます。'),
        init(S) { st.flat = false; st.hob = buildHob(S); const lab = (en, ja, p0, to, al) => S.label(T(en, ja), p0, { small: true, to, align: al ?? 'middle' });
          lab('coil', 'コイル', [1.95, -0.95, 0.05], [0.56, -0.62, 0.175]); lab('ferrite', 'フェライト', [2.0, -0.42, 0.1], [0.88, -0.05, 0.09]); lab('glass top', 'ガラス天板', [1.75, 0.95, 0.75], [1.4, 0.45, 0.3]); st.heatL = lab('heat in the base', '底で出る熱', [0.35, 0.9, 1.35], [0.2, 0.55, 0.35]); lab('drive circuit', '駆動回路', [1.75, -1.35, -0.35], [1.36, -1.5, 0.2]); },
        update() { st.heatL.show(works); st.hob.setPan(v.pan, v.lev / 9); },
        fallback() { st.flat = true; st.v3.replaceChildren(); const f2 = L.fig(st.v3, { x: [-13, 13], y: [-2, 11], equal: true, maxH: 300, axes: false, grid: false }); f2.rect(-12, 3.2, 24, 0.5, { c: 'ink', fill: 'ink', fo: 0.5 }); f2.poly([[-12, 3.7], [-12.3, 9.5], [-12, 9.5], [-11.7, 4.1], [11.7, 4.1], [12, 9.5], [12.3, 9.5], [12, 3.7]], { c: 'ink', fill: 'grid', fo: 0.6 }); for (let k = 0; k < 22; k++) for (const sgn of [-1, 1]) f2.circle(sgn * (3 + (6 * k) / 21), 2.2, 0.12, { c: 'c2', fill: 'c2', fo: 1 }); },
      });
    },
  };

  /* ================= 2. why only some pans work ================= */
  D['pan-materials'] = {
    render(ctx, v) {
      const p = PANS[v.pan], f = v.f * 1000, lg = Math.log10, d = skin(p.rho, p.mu, f), R = rs(p, f), Kc = sheetCurrent(p, f, 2000);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`How deep the induced current reaches into each metal, against frequency. A changing field cannot get far into a conductor: the current it starts screens the metal behind it. The screening is far stronger in a magnetic metal, so in iron the current is squeezed into a layer thinner than a hair. Drag the gold point.`, tx`誘導電流がそれぞれの金属の中へ届く深さを、周波数に対して描いています。変化する磁場は、導体の奥までは入れません。磁場が流す電流が、その奥の金属を遮蔽するからです。磁性のある金属では遮蔽がはるかに強く、鉄では電流が髪の毛より薄い層に押し込められます。金色の点をドラッグしてください。`));
      const a = L.fig(c1, { x: [1, 2.2], y: [-2, 1.25], aspect: 0.7, maxH: 340, xlabel: T('frequency (kHz)', '周波数（kHz）'), ylabel: T('skin depth (mm)', '表皮深さ（mm）'), ticksX: [[1, '10'], [lg(20), '20'], [lg(50), '50'], [2, '100']], ticksY: [[-2, '0.01'], [-1, '0.1'], [0, '1'], [1, '10']] });
      PANS.forEach((q, i) => a.line(L.sample(1, 2.2, 40, (x) => lg(skin(q.rho, q.mu, 10 ** x * 1000) * 1000)), { c: i === v.pan ? 'c1' : 'muted', w: i === v.pan ? 2.8 : 1.4 }));
      PANS.forEach((q, i) => { const x0 = [2.17, 1.72, 2.17, 1.5, 1.16][i]; a.text(x0, lg(skin(q.rho, q.mu, 10 ** x0 * 1000) * 1000), T(['cast iron', 'magnetic steel', 'stainless steel', 'aluminum', 'copper'][i], ['鋳鉄', '磁性鋼', 'ステンレス', 'アルミ', '銅'][i]), { small: true, anchor: i > 2 ? 'middle' : 'end', dy: [-8, 16, -8, -7, 14][i], c: i === v.pan ? 'c1' : 'muted' }); });
      a.handle(lg(v.f), lg(d * 1000), { c: 'hl', axis: 'x', bounds: [1, 2.2, -2, 1.25], label: T('frequency', '周波数'), onDrag: (x) => ctx.set('f', clamp(Math.round(10 ** x), 10, 150)) });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Resistance of one square of each pan base as the induced current sees it, at \(${v.f}\) kHz. A thin current layer in a poor conductor is a large resistance, and for the same coil current the heat is in proportion to it. Aluminum and copper conduct too well and too deeply: the same current makes a few per cent of the heat.`, tx`\(${v.f}\) kHz で、誘導電流から見た鍋の底の正方形一つ分の抵抗です。伝導の悪い金属の薄い電流層は大きな抵抗になり、同じコイル電流なら、発熱はこれに比例します。アルミニウムと銅は電気をよく通しすぎ、電流も深く入りすぎるので、同じ電流でも熱は数パーセントしか生じません。`));
      const top = Math.max(...PANS.map((q) => rs(q, f))) * 1e3 * 1.32, b = L.fig(c2, { x: [0.4, 5.6], y: [0, top], aspect: 0.7, maxH: 340, ylabel: T('surface resistance (mΩ per square)', '表面抵抗（mΩ/□）'), ticksX: PANS.map((q, i) => [i + 1, T(['cast iron', 'steel', 'stainless', 'aluminum', 'copper'][i], ['鋳鉄', '鋼', 'ステンレス', 'アルミ', '銅'][i])]) });
      PANS.forEach((q, i) => { const y = rs(q, f) * 1e3; b.rect(i + 0.68, 0, 0.64, y, { c: i === v.pan ? 'c1' : 'muted', fill: i === v.pan ? 'c1' : 'muted', fo: 0.6 }); b.text(i + 1, y, fmt(y, y < 0.1 ? 3 : 2), { small: true, dy: -8 }); });
      L.legend(ctx.host, [{ c: 'c1', label: T('the chosen pan', '選んだ鍋') }, { c: 'muted', label: T('the others', 'ほかの鍋') }]);
      ctx.readout([
        { k: T('skin depth', '表皮深さ'), v: tx`\(${fmt(d * 1000, 3)}\ \mathrm{mm}\)` + (d > p.t ? ' · ' + T('deeper than the base is thick', '底の厚さより深い') : '') },
        { k: T('surface resistance', '表面抵抗'), v: tx`\(${fmt(R * 1e3, 3)}\ \mathrm{m\Omega}\)`, tone: 'key' },
        { k: T('heat for the same current, compared with cast iron', '同じ電流での発熱、鋳鉄との比'), v: tx`\(${fmt((100 * R) / rs(PANS[0], f), 0)}\,\%\)` },
        { k: T('current in the base for 2 kW', '2 kW に必要な底の電流'), v: tx`\(${fmt(Kc / 1000, 1)}\ \mathrm{kA/m}\)`, tone: Kc > 30000 ? 'bad' : 'good' },
      ], T('A magnet that sticks to the base is the usual shop test, and it is a test of exactly the right property. Pans of aluminum or copper sold for induction have a disc of magnetic steel bonded underneath.', '底に磁石が付くかどうかが、店での普通の見分け方です。これは、まさに必要な性質を調べています。IH 用として売られるアルミニウムや銅の鍋は、底に磁性のある鋼の円板を貼り合わせています。'));
    },
  };

  /* ================= 3. the resonant drive ================= */
  D['resonant-drive'] = {
    render(ctx, v) {
      const p = PANS[v.pan], R = v.on === 1 ? p.R : 0.02, f = v.f * 1000, d = drive(f, R), fr = f0(), cap = f < fr;
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Power delivered to the pan against the frequency at which two transistors switch the coil. The coil and a capacitor in series ring at \(${fmt(fr / 1000, 1)}\) kHz; the hob sets its power by how far above that note it drives them, the further the weaker. Drag the gold point.`, tx`二つのトランジスターがコイルを切り替える周波数に対する、鍋に届く電力です。コイルと直列のコンデンサーは \(${fmt(fr / 1000, 1)}\) kHz で共振します。調理器は、それよりどれだけ高い周波数で駆動するかで電力を決めます。離れるほど弱くなります。金色の点をドラッグしてください。`));
      const a = L.fig(c1, { x: [20, 80], y: [0, 6.5], aspect: 0.7, maxH: 340, xlabel: T('switching frequency (kHz)', 'スイッチング周波数（kHz）'), ylabel: T('power into the pan (kW)', '鍋への電力（kW）') });
      a.rect(20, 0, fr / 1000 - 20, 6.5, { c: 'c2', fill: 'c2', fo: 0.08, nostroke: true, layer: 'under' }); a.text(20.8, 4.9, T('not used', '使わない'), { small: true, anchor: 'start' }); a.text(fr / 1000 + 6, 5.4, T('driven above resonance', '共振より上で駆動'), { small: true, anchor: 'start' });
      PANS.forEach((q, i) => { if (i !== v.pan) a.line(L.sample(20, 80, 480, (x) => drive(x * 1000, q.R).P / 1000), { c: 'muted', w: 1.2 }); });
      a.line(L.sample(20, 80, 600, (x) => drive(x * 1000, R).P / 1000), { c: 'c1', w: 2.8 });
      a.handle(v.f, Math.min(6.4, d.P / 1000), { c: 'hl', axis: 'x', bounds: [20, 80, 0, 6.5], label: T('switching frequency', 'スイッチング周波数'), onDrag: (x) => ctx.set('f', clamp(Math.round(x * 2) / 2, 20, 80)) });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Current in the coil over the same range, on a log scale. With a pan on, its resistance limits the current. Lift the pan and the only resistance left is the coil’s own: near resonance the current would be hundreds of amperes, so the hob tests with a short burst first and refuses to start if the circuit rings too freely.`, tx`同じ範囲でのコイルの電流を、対数目盛りで示します。鍋が載っていれば、その抵抗が電流を制限します。鍋を外すと、残る抵抗はコイル自身のものだけです。共振の近くでは電流が数百アンペアになるので、調理器はまず短いパルスで試し、回路の減衰が小さすぎれば動作を始めません。`));
      const lg = Math.log10, b = L.fig(c2, { x: [20, 80], y: [0, 3.9], aspect: 0.7, maxH: 340, xlabel: T('switching frequency (kHz)', 'スイッチング周波数（kHz）'), ylabel: T('coil current (A rms)', 'コイル電流（A 実効値）'), ticksY: [[0, '1'], [1, '10'], [2, '100'], [3, '1000']] });
      b.line(L.sample(20, 80, 900, (x) => lg(drive(x * 1000, 0.02).I)), { c: 'c2', w: 2 }); b.line(L.sample(20, 80, 400, (x) => lg(drive(x * 1000, p.R).I)), { c: 'c1', w: 2.6 }); b.vline(v.f, { c: 'hl', dash: '4 3' }); b.dot(v.f, lg(d.I), { c: 'hl', r: 5.5 });
      L.legend(ctx.host, [{ c: 'c1', label: T('with this pan', 'この鍋があるとき') }, { c: 'c2', label: T('no pan', '鍋がないとき') }, { c: 'muted', label: T('other pans', 'ほかの鍋') }]);
      ctx.readout([
        { k: T('power into the pan', '鍋への電力'), v: tx`\(${fmt(d.P, 0)}\ \mathrm{W}\)`, tone: cap ? 'warn' : 'key' },
        { k: T('coil current, heat lost in the coil', 'コイル電流、コイルで失う熱'), v: tx`\(${fmt(d.I, 1)}\ \mathrm{A},\ ${fmt(d.loss, 0)}\ \mathrm{W}\)`, tone: d.I > 60 ? 'bad' : undefined },
        { k: T('efficiency of the transfer', '電力の伝達効率'), v: tx`\(${fmt(100 * d.eff, 0)}\,\%\)` },
        { k: T('quality factor of the circuit', '回路の品質係数'), v: tx`\(${fmt(d.Q, 1)}\)`, tone: d.Q > 20 ? 'warn' : 'good' },
      ], T('Driving above resonance keeps the load inductive, so current lags voltage and each transistor switches on while its partner’s current is still flowing the helpful way, with almost no loss. This is why a hob that handles two kilowatts needs only a small fan.', '共振より高い周波数で駆動すると、負荷は誘導性のままで、電流は電圧より遅れます。各トランジスターは、相手側の電流がまだ都合のよい向きに流れている間にオンになるので、損失がほとんどありません。2 キロワットを扱う調理器が小さなファンで足りるのはそのためです。'));
    },
  };
})();
