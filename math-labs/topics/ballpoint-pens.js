'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, G = 9.80665, clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * Line: width 0.45 d and film thickness 0.4 um per mm of ball diameter (fits to a medium ballpoint that writes
   * about 2 km on 0.4 g of ink). Rolling without slipping: 1 / (pi d) turns per metre.
   * Feed: ink of viscosity mu in a tube of radius r, column length LC, tilted theta from point-down, with gas
   * pressure dp behind it: Poiseuille flow Q = pi r^4 (rho g cos(theta) + dp / LC) / (8 mu).
   * Rheology: power-law ink, viscosity = K (shear rate)^(n - 1). Shear rate in the gap = speed / gap.
   */
  const RHO = 1050, LC = 0.09;
  const lineWidth = (d) => 0.45 * d;                                                                 // mm
  const film = (d) => 0.4 * d;                                                                       // micrometres
  const inkPerMetre = (d) => lineWidth(d) * 1e-3 * film(d) * 1e-6 * RHO * 1e9;                       // micrograms per metre
  const writeLength = (grams, d) => (grams * 1e-3) / RHO / (lineWidth(d) * 1e-3 * film(d) * 1e-6);    // m
  const turnsPerMetre = (d) => 1000 / (PI * d);
  const ballRpm = (v, d) => v * turnsPerMetre(d) * 60;                                               // v in m/s
  const demand = (v, d) => v * lineWidth(d) * 1e-3 * film(d) * 1e-6 * 1e9;                           // microlitres per second
  const supply = (rmm, mu, tiltDeg = 0, dpBar = 0) => ((PI * (rmm / 1000) ** 4 * (RHO * G * Math.cos((tiltDeg * PI) / 180) + (dpBar * 1e5) / LC)) / (8 * mu)) * 1e9;   // microlitres per second, negative = away from the ball
  const creep = (rmm, mu, tiltDeg = 0, dpBar = 0) => (supply(rmm, mu, tiltDeg, dpBar) * 1e-9) / (PI * (rmm / 1000) ** 2) * 1000;   // mm/s
  const visc = (rate, K, n) => K * Math.max(rate, 1e-9) ** (n - 1);                                   // Pa s
  const stress = (rate, K, n) => K * Math.max(rate, 0) ** n;                                          // Pa
  const drag = (v, gapUm, K, n, d = 1) => stress(v / (gapUm * 1e-6), K, n) * 2 * PI * (d / 2000) ** 2;   // N
  const M = { RHO, LC, lineWidth, film, inkPerMetre, writeLength, turnsPerMetre, ballRpm, demand, supply, creep, visc, stress, drag };
  (window.LabModels = window.LabModels || {})['ballpoint-pens'] = M;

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

  /* ================= 1. the tip (3D) ================= */
  const TILT = 0.42, SLOW = 100, unitSpeed = (cmPerS) => (cmPerS * 10 * 2) / SLOW;                 // pen tilt; 1 unit = 0.5 mm, so a ball of diameter d mm has radius d; drawn speed, units per second
  function buildTip(S) {
    const TH = S.THREE, g = (S.root = new TH.Group()), P = parts(S), A0 = -PI / 4, CUT = 1.5 * PI, rad = PI / 180;
    const brass = S.mat('#c99e4c', { metal: 1, rough: 0.26, coat: 0 }), brassCut = S.mat('#ecd08c', { metal: 0.6, rough: 0.5, coat: 0 }), carbide = S.mat('#8d939b', { metal: 1, rough: 0.16, coat: 0 }), pit = S.mat('#4b5058', { metal: 0.7, rough: 0.6, coat: 0 }), ink = S.mat('#1a2c8c', { rough: 0.16, coat: 1, coatRough: 0.06 }), film = S.mat('#ffffff', { rough: 0.12, coat: 1, opacity: 0.99, map: S.canvasTexture(256, 4, (u) => [30, 52, 168, 255 * (0.22 + 0.7 * (0.5 - 0.5 * Math.cos(TAU * u)) ** 1.5)]) }), tube = S.mat('#e4ebef', { rough: 0.3, coat: 0.5, opacity: 0.42, side: TH.FrontSide }), tubeCut = S.mat('#f3f6f7', { rough: 0.5, coat: 0.1 });
    // paper, 0.1 mm thick, with a fibrous surface; the surface and the line slide past under the pen
    const { fbm3 } = S.noise, LP = 5.2, bump = S.canvasTexture(384, 384, (u, v) => { const a = u * TAU, b = v * TAU, n = fbm3(3.2 * Math.cos(a) + 9, 3.2 * Math.sin(a), 3.2 * Math.cos(b) + 2.4 * Math.sin(b), 5), f = Math.abs(fbm3(7 * Math.cos(a), 7 * Math.sin(a) + 5, 9 * Math.sin(b) + 5 * Math.cos(b), 4) - 0.5) * 2, c = 255 * clamp(0.35 + 0.5 * n + 0.35 * f, 0, 1); return [c, c, c]; }, { linear: true }); bump.wrapT = TH.RepeatWrapping; bump.repeat.set(2, 1.08);
    const paperM = S.mat('#f6f3ea', { rough: 0.94, coat: 0, bumpMap: bump, bumpScale: 1.6 }), sheet = new TH.Mesh(new TH.BoxGeometry(2 * LP, 5.6, 0.2), paperM); sheet.position.set(-0.2, 0, -0.1); sheet.receiveShadow = true; g.add(sheet);
    const lineT = S.canvasTexture(768, 96, (u, v) => { const a = u * TAU, n = fbm3(9 * Math.cos(a), 9 * Math.sin(a), v * 5, 4), e = Math.min(v, 1 - v) + 0.16 * (n - 0.5), k = clamp((e - 0.035) / 0.05, 0, 1), gap = fbm3(26 * Math.cos(a) + 3, 26 * Math.sin(a), v * 14, 3) > 0.69 ? 0.72 : 1, d = 0.86 + 0.28 * (n - 0.5); return [28 * d, 44 * d, 142 * d, 255 * k * gap]; }), lineM = new TH.MeshPhysicalMaterial({ map: lineT, transparent: true, roughness: 0.55, depthWrite: false }); lineM.polygonOffset = true; lineM.polygonOffsetFactor = -2; lineM.polygonOffsetUnits = -4;
    const line = new TH.Mesh(new TH.PlaneGeometry(1, 1), lineM); line.receiveShadow = true; g.add(line); lineT.repeat.set(1, 1);
    const pens = {}; let cur = null;
    const build = (d) => {
      const R = d, pen = new TH.Group(), Rs = 1.045 * R, th0 = Math.asin(0.4 / 1.045), th1 = 115 * rad, on = (r, th) => [r * Math.sin(th), r * Math.cos(th)], arcP = (r, a, b, n) => Array.from({ length: n + 1 }, (_, i) => on(r, a + ((b - a) * i) / n)); pen.position.z = R; pen.rotation.y = TILT; S.root = pen;
      const rim = on(Rs, th1), rOut = 1.15 * R, zs = Math.min(4.9, rim[1] + (2.3 - rOut) / 0.242), b = 0.4 * R, zb = Math.max(1.9, 1.9 * R);
      // the tip: socket with its rim turned in past the widest part of the ball, fine duct, wide bore, collar and tail
      P.turn([...arcP(Rs, th1, th0, 40), [b, zb, 0.05], [1.15, zb + 0.75, 0.12], [1.15, 7.0], [2.0, 7.0, 0.05], [2.0, 6.0], [2.62, 6.0, 0.05], [2.62, 5.62, 0.05], [2.3, 5.62], [2.3, zs, 0.4], [rOut, rim[1] + 0.02 * R, 0.05 * R]], brass, { a0: A0, len: CUT, cut: brassCut, seg: 132 });
      // ink: reservoir, duct, the film round the ball (far too thick here) and five feed grooves cut into the seat
      P.turn([...arcP(1.008 * R, 0, th0, 10), [b - 0.003, zb, 0.05], [1.147, zb + 0.75, 0.12], [1.147, 7.002], [1.997, 7.002], [1.997, 8.0], [0, 8.0]], ink, { a0: A0, len: CUT, seg: 110 });
      P.turn([...arcP(Rs - 0.002 * R, th0, th1 - 0.02, 36), ...arcP(1.006 * R, th1 - 0.02, th0, 36)], ink, { a0: A0, len: CUT, seg: 110 });
      for (let k = 0; k < 5; k++) { const a = A0 + (k * TAU) / 5, w = 0.13, e = on(Rs, 58 * rad); if (k === 4) continue; P.turn([...arcP(Rs - 0.004 * R, th0, 58 * rad, 12), [e[0] + 0.02 * R, e[1] + 0.12 * R, 0.05 * R], [b - 0.01 * R, 1.75 * R]], ink, { a0: k === 0 ? a - 0.01 : a - w, len: k === 0 ? w + 0.01 : 2 * w, seg: 8 }); }
      // the refill tube, pushed over the tail
      P.turn([[2.003, 6.02], [3.0, 6.02, 0.12], [3.0, 8.35], [2.003, 8.35]], tube, { a0: A0, len: CUT, cut: tubeCut, seg: 110 });
      // ink on the open part of the ball: fresh in front, a trace behind
      { const s = new TH.SphereGeometry(1.012 * R, 72, 20, 0, TAU, th1 - 0.02, 172 * rad - th1 + 0.02); s.rotateX(PI / 2); P.add(s, film); }
      P.flush(); pen.userData.meshes.forEach((m) => { if (m.material === tube) m.renderOrder = 2; });
      const ball = new TH.Group(); pen.add(ball); const bm = new TH.Mesh(new TH.SphereGeometry(R, 96, 64), carbide); bm.castShadow = true; ball.add(bm); const N = 90, dots = new TH.InstancedMesh(new TH.CircleGeometry(1, 14), pit, N), Q = new TH.Quaternion(), M4 = new TH.Matrix4(), z = new TH.Vector3(0, 0, 1), n = new TH.Vector3(); for (let k = 0; k < N; k++) { const w = 1 - (2 * (k + 0.5)) / N, ph = k * 2.399963, s = Math.sqrt(1 - w * w), r = R * (0.018 + 0.03 * ((k * 0.754877) % 1)); n.set(s * Math.cos(ph), s * Math.sin(ph), w); Q.setFromUnitVectors(z, n); dots.setMatrixAt(k, M4.compose(n.clone().multiplyScalar(1.0025 * R), Q, new TH.Vector3(r, r, r))); } ball.add(dots); pen.userData.ball = ball;
      g.add(pen); S.root = g; return pen;
    };
    S.add(g);
    const setD = (d) => { const key = d.toFixed(1); pens[key] ??= build(d); for (const k in pens) pens[k].visible = k === key; cur = pens[key]; const w = 2 * lineWidth(d), x0 = -0.2 - LP; line.scale.set(0.12 * d - x0, w, 1); line.position.set((x0 + 0.12 * d) / 2, 0, 0.004); lineT.repeat.x = (0.12 * d - x0) / LP; st.R = d; };
    const st = { R: 1 };
    const move = (s) => { cur.userData.ball.rotation.y = (s / st.R) % TAU; bump.offset.x = ((s * bump.repeat.x) / (2 * LP)) % 1; lineT.offset.x = (s / LP) % 1; };
    return { setD, move };
  }
  D['pen-tip'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
      if (!st.frame || !st.frame.isConnected) { ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); const row = L.h('div', 'lab-row is-wide', st.frame); st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row); st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1); st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2); st.leg = L.h('div', '', st.frame); }
      const d = v.d, w = lineWidth(d), len = writeLength(0.4, d); st.v = v;
      L.setText(st.cap1, T(tx`The tip of a ballpoint pen cut open, about 20 times life size. A ball of tungsten carbide \(${fmt(d, 1)}\) mm across sits in a brass socket whose rim is crimped just past its widest point, so it can turn but cannot fall out. Ink from the tube reaches the back of the ball through a narrow duct and grooves in its seat. As the pen moves, the paper turns the ball, the inked side comes round in front, and a film of ink is pressed onto the paper. The gap round the ball is drawn about 20 times too wide, and the motion is slowed 100 times.`, tx`ボールペンの先端の断面で、実物の約 20 倍です。直径 \(${fmt(d, 1)}\) mm のタングステンカーバイドのボールが真鍮の受け座に収まり、縁がボールの最も太い部分のすぐ先でかしめられているので、ボールは回れますが、抜け落ちません。管のインクは、細い穴と受け座の溝を通ってボールの裏に届きます。ペンが動くと、紙がボールを回し、インクの付いた面が前側に回ってきて、インクの膜が紙に押し付けられます。ボールの周りのすき間は実際の約 20 倍に広げ、動きは 100 分の 1 の速さで示しています。`));
      L.setText(st.cap2, T(tx`Distance a pen can write on 0.4 g of ink against the diameter of its ball. A bigger ball lays a wider line and a thicker film, so the distance falls with the square of the diameter. Drag the gold point.`, tx`0.4 g のインクで書ける距離を、ボールの直径に対して描いています。ボールが大きいほど線は太く、膜は厚くなるので、距離は直径の 2 乗に反比例して短くなります。金色の点をドラッグしてください。`));
      st.g2.replaceChildren();
      const g = L.fig(st.g2, { x: [0.2, 1.6], y: [0, 26], aspect: 0.8, maxH: 400, xlabel: T('diameter of the ball (mm)', 'ボールの直径（mm）'), ylabel: T('writing distance (km)', '書ける距離（km）') });
      g.line(L.sample(0.27, 1.6, 120, (q) => writeLength(0.4, q) / 1000), { c: 'c1', w: 2.8 });
      g.handle(d, len / 1000, { c: 'hl', axis: 'x', bounds: [0.3, 1.6, 0, 26], label: T('ball diameter', 'ボールの直径'), onDrag: (x) => ctx.set('d', clamp(Math.round(x * 10) / 10, 0.3, 1.6)) });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('distance on 0.4 g of ink', '0.4 g のインクで書ける距離') }]);
      ctx.readout([
        { k: T('width of the line', '線の幅'), v: tx`\(${fmt(w, 2)}\ \mathrm{mm}\)`, tone: 'key' },
        { k: T('thickness of the ink film', 'インクの膜の厚さ'), v: tx`\(${fmt(film(d), 2)}\ \mu\mathrm{m}\)` },
        { k: T('ink used per meter', '1 m あたりのインク'), v: tx`\(${fmt(inkPerMetre(d), 0)}\ \mu\mathrm{g}\)` },
        { k: T('writes, on 0.4 g', '0.4 g で書ける距離'), v: tx`\(${fmt(len / 1000, 1)}\ \mathrm{km}\)`, tone: 'good' },
        { k: T('ball turns, per meter', '1 m あたりのボールの回転'), v: tx`\(${fmt(turnsPerMetre(d), 0)}\)` },
        { k: T('ball speed at ' + fmt(v.v, 0) + ' cm/s', '毎秒 ' + fmt(v.v, 0) + ' cm でのボールの回転数'), v: tx`\(${fmt(ballRpm(v.v / 100, d), 0)}\ \mathrm{rpm}\)` },
      ], T('Over the life of the pen the ball turns hundreds of thousands of times in its socket, sealed and lubricated by nothing but the ink.', 'ペンを使い切るまでに、ボールは受け座の中で数十万回回ります。密封も潤滑も、インクだけで行われます。'));
      const phone = (ctx.host.clientWidth || 900) < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.98, maxH: 580, camera: [3.2, -22.5, 9.2], target: [0.45, 0, 3.95], fov: phone ? 32.5 : 31.5, shadows: true, maxPolar: 1.54,
        label: T('3D cutaway of a ballpoint pen tip writing on paper. Drag to rotate.', '紙に書いているボールペンの先端の 3D 断面。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; st.tp = buildTip(S); st.s = 0; st.tp.setD(st.v.d); const lab = (en, ja, p, to) => S.label(T(en, ja), p, { small: true, to, align: 'middle' });
          st.lab = [lab('ball', 'ボール', [5.5, 0, 1.55], [0.6, -0.8, 0.9])]; lab('ink', 'インク', [-1.4, 0, 6.6], [2.6, -0.2, 6.2]); lab('brass socket', '真鍮の受け座', [-2.9, 0, 4.1], [0.15, -1.1, 3.4]); lab('refill tube', '替え芯の管', [6.2, 0, 4.7], [5.1, -1.6, 6.7]); lab('line of ink', 'インクの線', [-4.9, 0, 2.2], [-3.9, -0.05, 0.02]);
          st.draw = (dt) => { st.s += dt * unitSpeed(st.v.v); st.tp.move(st.s); };
          S.animate((dt) => { if (S.reduced()) return false; st.draw(Math.min(0.05, dt || 0.016)); return true; });
        },
        update(S) { const R = st.v.d; st.tp.setD(R); st.lab[0].point([0.62 * R, -0.75 * R, 0.8 * R]); st.draw(0); S.invalidate(); },
        fallback() { st.flat = true; st.v3.replaceChildren(); const f2 = L.fig(st.v3, { x: [-4, 4], y: [-0.5, 9], equal: true, maxH: 340, axes: false, grid: false }); f2.circle(0, 1, 1, { c: 'ink', fill: 'grid', fo: 0.7, w: 1.6 }); f2.poly([[1.1, 0.6], [2.4, 6], [2.4, 9], [1.7, 9], [1.7, 5.2], [0.32, 4.2], [0.32, 2]], { c: 'ink', fill: 'c3', fo: 0.3, w: 1.4 }); f2.poly([[-1.1, 0.6], [-2.4, 6], [-2.4, 9], [-1.7, 9], [-1.7, 5.2], [-0.32, 4.2], [-0.32, 2]], { c: 'ink', fill: 'c3', fo: 0.3, w: 1.4 }); f2.rect(-0.32, 2, 0.64, 2.2, { c: 'c1', fill: 'c1', fo: 0.6, w: 0 }); f2.seg([-4, 0], [4, 0], { c: 'ink', w: 2 }); },
      });
    },
  };

  /* ================= 2. feeding the ball ================= */
  D['ink-feed'] = {
    render(ctx, v) {
      const mu = 10 ** v.lmu, sup = supply(v.r, mu, v.tilt, v.dp), dem = demand(v.v / 100, 1), cr = creep(v.r, mu, v.tilt, v.dp);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`How fast the ink column can creep toward the ball (blue) against the thickness of the ink, on logarithmic scales, with the pen tilted \(${fmt(v.tilt, 0)}\)° from point-down. The dashed line is what writing at \(${fmt(v.v, 0)}\) cm/s takes away. Ink as thin as water would pour out; ballpoint paste, ten thousand times thicker, arrives only a little faster than it is used. Drag the gold point.`, tx`インクの柱がボールに向かって進める速さ（青）を、インクの粘度に対して、両対数で描いています。ペンは、先端を真下にした向きから \(${fmt(v.tilt, 0)}\)° 傾いています。破線は、毎秒 \(${fmt(v.v, 0)}\) cm で書くときに使われる量です。水のように薄いインクは流れ出てしまいます。水の 1 万倍濃いボールペンのインクは、使われる量より少し速い程度でしか届きません。金色の点をドラッグしてください。`));
      const a = L.fig(c1, { x: [-3, 2], y: [-4, 5], aspect: 0.7, maxH: 350, xlabel: T('viscosity (Pa s, power of ten)', '粘度（Pa s、10 の何乗か）'), ylabel: T('flow (μL/s, power of ten)', '流量（μL/s、10 の何乗か）') });
      a.hline(Math.log10(dem), { c: 'c2', dash: '5 4' }); const s1 = supply(v.r, 1, v.tilt, v.dp);
      if (s1 > 0) a.line(L.sample(-3, 2, 30, (q) => Math.log10(supply(v.r, 10 ** q, v.tilt, v.dp))), { c: 'c1', w: 2.8 });
      a.text(-2.9, -3.5, T('water', '水'), { small: true, anchor: 'start' }); a.text(1, -3.5, T('ballpoint paste', 'ボールペンのインク'), { small: true, anchor: 'middle' });
      a.handle(v.lmu, s1 > 0 ? clamp(Math.log10(sup), -4, 5) : -4, { c: 'hl', axis: 'x', bounds: [-3, 2, -4, 5], label: T('viscosity', '粘度'), onDrag: (x) => ctx.set('lmu', clamp(Math.round(x * 10) / 10, -3, 2)) });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`How fast the ink column moves along the tube against the tilt of the pen. Point-down it is drawn toward the ball. Past horizontal it slides the other way, and after a few seconds the ball runs dry. Gas pressure behind the ink, 2.4 bar in a pressurized refill, overwhelms gravity, which is how a pen is made to write upside down.`, tx`インクの柱が管に沿って動く速さを、ペンの傾きに対して描いています。先端が下を向いているときは、ボールのほうへ引かれます。水平を超えると逆向きに滑り、数秒でボールが乾きます。インクの後ろに気体の圧力（2.4 bar）をかけると、重力をはるかに上回ります。逆さまでも書けるペンは、こうして作られます。`));
      const cr0 = creep(v.r, mu, 0, v.dp), gas = creep(v.r, mu, 0, 2.4), hi = [0.3, 1, 3, 10, 30, 100, 300, 1000, 3000, 1e4, 3e4, 1e5, 3e5, 1e6].find((q) => q >= 1.25 * cr0) ?? 1e7, kU = hi > 1000 ? 1000 : 1, lo = v.dp > 0 && creep(v.r, mu, 180, v.dp) > 0 ? 0 : -hi * 0.68, step = 10 ** Math.floor(Math.log10(hi)) * (hi / 10 ** Math.floor(Math.log10(hi)) > 2 ? 1 : 0.2);
      const b = L.fig(c2, { x: [0, 180], y: [lo, hi], ...(kU > 1 ? { ticksY: Array.from({ length: 24 }, (_, i) => (i - 10) * step).filter((q) => q >= lo && q <= hi * 1.001).map((q) => [q, fmt(q / kU, 3)]) } : {}), aspect: 0.7, maxH: 350, xlabel: T('tilt from point-down (degrees)', '先端を真下にした向きからの傾き（度）'), ylabel: T('ink moves toward the ball (', 'インクがボールへ進む速さ（') + (kU > 1 ? 'm/s' : 'mm/s') + T(')', '）') });
      b.hline(0, { c: 'muted', dash: '4 4' }); if (gas < hi) { b.line(L.sample(0, 180, 90, (q) => creep(v.r, mu, q, 2.4)), { c: 'muted', w: 1.4 }); b.text(178, creep(v.r, mu, 178, 2.4), T('2.4 bar of gas', '気体 2.4 bar'), { small: true, anchor: 'end', dy: v.dp > 2.4 ? 16 : -8, c: 'muted' }); } else { b.arrow([150, hi * 0.4], [150, hi * 0.95], { c: 'muted', w: 1.6 }); b.text(145, hi * 0.46, T('2.4 bar of gas: ' + (gas > 1000 ? fmt(gas / 1000, 0) + ' m/s,' : fmt(gas, 0) + ' mm/s,'), '気体 2.4 bar：' + (gas > 1000 ? fmt(gas / 1000, 0) + ' m/s、' : fmt(gas, 0) + ' mm/s、')), { small: true, anchor: 'end' }); b.text(145, hi * 0.46, T('off the top of this scale', 'この目盛りの外'), { small: true, anchor: 'end', dy: 14 }); }
      b.line(L.sample(0, 180, 90, (q) => creep(v.r, mu, q, v.dp)), { c: 'c1', w: 2.8 }); b.dot(v.tilt, cr, { c: 'hl', r: 6 });
      L.legend(ctx.host, [{ c: 'c1', label: T('what the tube can deliver', '管が送れる量') }, { c: 'c2', dash: true, label: T('what writing uses', '書くときに使う量') }]);
      ctx.readout([
        { k: T('viscosity, against water', '粘度、水との比'), v: tx`\(${fmt(mu, mu < 1 ? 3 : 1)}\ \mathrm{Pa\,s},\ \times${fmt(mu / 0.001, 0)}\)` },
        { k: T('the tube can deliver', '管が送れる量'), v: tx`\(${fmt(sup, Math.abs(sup) < 1 ? 3 : 1)}\ \mu\mathrm{L/s}\)`, tone: 'key' },
        { k: T('writing uses', '書くときに使う量'), v: tx`\(${fmt(dem, 3)}\ \mu\mathrm{L/s}\)` },
        { k: T('ratio', '比'), v: tx`\(\times${fmt(sup / dem, 1)}\)`, tone: sup < dem ? 'warn' : sup > 100 * dem ? 'warn' : 'good' },
        { k: T('left alone, the column moves at', '放置したときの柱の速さ'), v: tx`\(${fmt(cr, 3)}\ \mathrm{mm/s}\)` },
      ], T(sup < 0 ? 'The ink is sliding away from the ball. The pen writes for a moment on what is in the socket and then skips.' : sup < dem ? 'The tube cannot keep up, and the line thins and skips.' : sup > 100 * dem ? 'Far more could arrive than is used. Only the close fit of the ball stands between this ink and a blot.' : 'Supply is ahead of demand without being far ahead: the ball meters the ink and the paste does not leak.', sup < 0 ? 'インクは、ボールから離れる向きに滑っています。受け座に残ったインクでしばらく書けますが、その後かすれます。' : sup < dem ? '管の供給が追いつかず、線が細くなり、かすれます。' : sup > 100 * dem ? '使う量よりはるかに多くが届きます。このインクがにじまないのは、ボールがぴったり収まっているからにすぎません。' : '供給は需要を上回りますが、大きくは上回りません。ボールがインクの量を調節し、インクは漏れません。'));
    },
  };

  /* ================= 3. ink that thins when sheared ================= */
  D['ink-rheology'] = {
    render(ctx, v) {
      const rate = v.v / 100 / (v.gap * 1e-6), mu = visc(rate, v.K, v.n), F = drag(v.v / 100, v.gap, v.K, v.n), rest = visc(0.1, v.K, v.n);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Viscosity of the ink against how fast it is being sheared, on logarithmic scales. Ink sitting in the tube is barely sheared at all (left). Ink in the gap of \(${fmt(v.gap, 1)}\) μm between a rolling ball and its socket is sheared a hundred thousand times a second (right). An ink whose long molecules line up with the flow can be stiff in the tube and runny in the gap. Drag the gold point to change how strongly it thins.`, tx`インクの粘度を、ずり速度に対して両対数で描いています。管の中にあるインクは、ほとんどずり変形を受けません（左）。回るボールと受け座の間の \(${fmt(v.gap, 1)}\) μm のすき間にあるインクは、毎秒 10 万回の速さでずり変形を受けます（右）。長い分子が流れに沿って並ぶインクは、管の中では固く、すき間ではさらさらになります。金色の点をドラッグして、薄まり方の強さを変えてください。`));
      const a = L.fig(c1, { x: [-2, 6], y: [-3.6, 3.6], aspect: 0.7, maxH: 350, xlabel: T('shear rate (per second, power of ten)', 'ずり速度（毎秒、10 の何乗か）'), ylabel: T('viscosity (Pa s, power of ten)', '粘度（Pa s、10 の何乗か）') });
      a.hline(-3, { c: 'muted', dash: '4 4' }); a.text(-1.9, -3, T('water', '水'), { small: true, anchor: 'start', dy: -6 }); a.line([[-2, Math.log10(v.K)], [6, Math.log10(v.K)]], { c: 'muted', w: 1.4 }); a.text(3.4, Math.log10(v.K), T('ink that does not thin', '薄まらないインク'), { small: true, anchor: 'middle', dy: -7, c: 'muted' }); a.line(L.sample(-2, 6, 40, (q) => Math.log10(visc(10 ** q, v.K, v.n))), { c: 'c1', w: 2.8 });
      a.vline(Math.log10(rate), { c: 'c2', dash: '4 3' });
      a.handle(Math.log10(rate), clamp(Math.log10(mu), -3.5, 3.5), { c: 'hl', axis: 'y', bounds: [-2, 6, -3.6, 3.6], label: T('thinning', '薄まり方'), onDrag: (x, y) => ctx.set('n', clamp(Math.round((1 + (y - Math.log10(v.K)) / Math.log10(rate)) * 20) / 20, 0.2, 1)) });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Drag of the ink on the ball against writing speed, on a logarithmic scale, for this ink (blue) and for one of the same resting thickness that does not thin (gray). Without thinning the pen would take more force to push than the hand presses down with. With it, the drag barely changes with speed.`, tx`インクがボールに及ぼす抵抗を、書く速さに対して、対数目盛りで描いています。青はこのインク、灰色は、静止時の濃さが同じで薄まらないインクです。薄まらなければ、ペンを押し進めるのに、手が押し付ける力より大きな力が必要になります。薄まるインクでは、抵抗は速さによってほとんど変わりません。`));
      const lgF = (q, n) => Math.log10(drag(q / 100, v.gap, v.K, n)), lo = Math.min(-3, Math.floor(lgF(2, v.n))), b = L.fig(c2, { x: [0, 30], y: [lo, 1.9], aspect: 0.7, maxH: 350, xlabel: T('writing speed (cm/s)', '書く速さ（cm/s）'), ylabel: T('drag on the ball (N)', 'ボールにかかる抵抗（N）'), ticksY: Array.from({ length: 2 - lo }, (_, i) => [lo + i, ['10', '1', '0.1', '0.01', '0.001', '10⁻⁴', '10⁻⁵', '10⁻⁶'][1 - lo - i]]) });
      b.seg([0, 0], [30, 0], { c: 'c3', dash: '5 4', w: 1.6, layer: 'over' }); b.text(29.5, 0, T('the hand presses down with about 1 N', '手が押し付ける力は約 1 N'), { small: true, anchor: 'end', dy: 14 }); b.line(L.sample(0.02, 30, 300, (q) => lgF(q, 1)), { c: 'muted', w: 1.4 }); b.line(L.sample(0.02, 30, 300, (q) => lgF(q, v.n)), { c: 'c1', w: 2.8 }); b.dot(v.v, Math.log10(F), { c: 'hl', r: 6 });
      L.legend(ctx.host, [{ c: 'c1', label: T('this ink', 'このインク') }, { c: 'muted', label: T('ink that does not thin', '薄まらないインク') }, { c: 'c2', dash: true, label: T('shear rate in the gap', 'すき間でのずり速度') }, { c: 'c3', dash: true, label: T('pressing force of the hand', '手が押し付ける力') }]);
      ctx.readout([
        { k: T('shear rate in the gap', 'すき間でのずり速度'), v: tx`\(${fmt(rate / 1000, 0)}\times10^{3}\ \mathrm{s^{-1}}\)` },
        { k: T('viscosity at rest in the tube', '管の中で静止しているときの粘度'), v: tx`\(${fmt(rest, 1)}\ \mathrm{Pa\,s}\)` },
        { k: T('viscosity in the gap', 'すき間での粘度'), v: tx`\(${fmt(mu, 3)}\ \mathrm{Pa\,s}\)`, tone: 'key' },
        { k: T('thinner by', '薄まる倍率'), v: tx`\(\times${fmt(rest / mu, 0)}\)` },
        { k: T('drag on the ball', 'ボールにかかる抵抗'), v: tx`\(${fmt(F * 1000, 0)}\ \mathrm{mN}\)`, tone: F > 0.3 ? 'warn' : 'good' },
      ], T('Gel pens push this further: their ink is nearly solid at rest, so it can be loaded with pigment without settling, and thin as water under the ball.', 'ゲルインクのペンは、これをさらに進めたものです。インクは静止時にはほとんど固体なので、顔料を多く含んでも沈まず、ボールの下では水のように薄くなります。'));
    },
  };
})();
