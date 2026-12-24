'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), rad = (d) => (d * PI) / 180, mod = (x, m) => ((x % m) + m) % m;

  /* ---------------- models (no DOM) ----------------
   * One turn of the main shaft makes one stitch; angles in degrees, 0 = needle at the top.
   * Needle tip height (mm above the cloth): 2 + 12 cos(theta). Take-up lever highest at 70, lowest at 250.
   * The rotary hook turns twice per stitch and its point passes the needle at 205, just after the needle has
   * started to rise and thrown a loop. It carries the loop round the bobbin case over the next 170 degrees of the
   * shaft; the take-up then pulls it up through the cloth. The feed moves the cloth while the needle is clear.
   * Needle bar as a slider-crank: x = r cos(t) + sqrt(l^2 - r^2 sin^2(t)).
   * Knot position in the cloth, as a fraction of its thickness from the top: Tb / (Tu + Tb) weighted.
   */
  const needleTip = (th) => 2 + 12 * Math.cos(rad(th));
  const takeUp = (th) => 42 + 24 * Math.cos(rad(th - 70));
  const hookAngle = (th) => 90 - 2 * (th - 205);                                                       // degrees, in the plane of the hook
  const loopPhase = (th) => { const q = mod(th - 205, 360); return q < 170 ? { stage: 1, f: q / 170 } : q < 235 ? { stage: 2, f: 1 - (q - 170) / 65 } : { stage: 0, f: 0 }; };
  const feedProgress = (th) => { const q = mod(th - 290, 360); if (q < 140) { const u = q / 140; return u * u * (3 - 2 * u); } return q < 165 ? 1 : 0; };
  const needleInCloth = (th) => needleTip(th) < 0;
  function sliderCrank(thDeg, r, l) { const t = rad(thDeg), s = Math.sin(t), c = Math.cos(t), root = Math.sqrt(l * l - r * r * s * s); return { x: r * c + root - l, v: -r * s - (r * r * s * c) / root, a: -r * c - (r * r * (c * c - s * s)) / root - (r ** 4 * s * s * c * c) / root ** 3 }; }   // per radian, per radian^2
  const needlePeak = (spm, strokeMm, rodMm = 45) => { const w = (spm * TAU) / 60, r = strokeMm / 2000, l = rodMm / 1000; let vm = 0, am = 0; for (let d = 0; d < 360; d += 1) { const q = sliderCrank(d, r, l); vm = Math.max(vm, Math.abs(q.v * w)); am = Math.max(am, Math.abs(q.a * w * w)); } return { v: vm, a: am, w }; };
  const knotDepth = (Tu, Tb) => clamp(0.5 + 1.5 * ((Tb - Tu) / (Tb + Tu)), -0.15, 1.15);                // 0 = top surface, 1 = underside
  const threadUse = (Ls, t, depth) => { const d = clamp(depth, 0, 1); return { top: Ls + 2 * t * d, bob: Ls + 2 * t * (1 - d) }; };
  const eyePasses = (loopMm, Ls, t, depth) => (2 * loopMm) / threadUse(Ls, t, depth).top;
  const M = { needleTip, takeUp, hookAngle, loopPhase, feedProgress, needleInCloth, sliderCrank, needlePeak, knotDepth, threadUse, eyePasses };
  (window.LabModels = window.LabModels || {})['sewing-machines'] = M;

  /* ---------------- modeling helpers for the 3D scenes ----------------
   * Outlines are lists of [a, b]. extY draws one in the x-z plane and extrudes it along y, extX in the y-z plane along x,
   * extZ in the x-y plane along z. crease() smooths an extrusion except across real edges. bake() welds all the parts of a
   * group that share a material into one mesh, so a machine of a hundred parts costs a handful of draw calls.
   */
  const tools = (S) => {
    const TH = S.THREE, V = (x, y, z) => new TH.Vector3(x, y, z);
    const arc = (cx, cz, r, a0, a1, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + r * Math.cos(a), cz + r * Math.sin(a)]; });
    const circ = (r, n = 64, cx = 0, cz = 0) => arc(cx, cz, r, 0, TAU, n).slice(0, n);
    const rrect = (x0, z0, x1, z1, r, n = 10) => [...arc(x1 - r, z0 + r, r, -PI / 2, 0, n), ...arc(x1 - r, z1 - r, r, 0, PI / 2, n), ...arc(x0 + r, z1 - r, r, PI / 2, PI, n), ...arc(x0 + r, z0 + r, r, PI, 1.5 * PI, n)];
    const shape = (pts, holes = []) => { const s = new TH.Shape(pts.map((p) => new TH.Vector2(p[0], p[1]))); for (const h of holes) s.holes.push(new TH.Path(h.map((p) => new TH.Vector2(p[0], p[1])))); return s; };
    const crease = (geo, deg = 32) => {
      const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position.array, n = p.length / 9, fn = new Float32Array(n * 3), at = new Map(), out = new Float32Array(p.length), lim = Math.cos((deg * PI) / 180);
      const key = (i) => `${Math.round(p[i] * 2e4)},${Math.round(p[i + 1] * 2e4)},${Math.round(p[i + 2] * 2e4)}`, keys = new Array(n * 3);
      for (let f = 0; f < n; f++) { const o = f * 9, ax = p[o + 3] - p[o], ay = p[o + 4] - p[o + 1], az = p[o + 5] - p[o + 2], bx = p[o + 6] - p[o], by = p[o + 7] - p[o + 1], bz = p[o + 8] - p[o + 2]; fn[3 * f] = ay * bz - az * by; fn[3 * f + 1] = az * bx - ax * bz; fn[3 * f + 2] = ax * by - ay * bx; for (let k = 0; k < 3; k++) { const q = key(o + 3 * k); keys[3 * f + k] = q; const l = at.get(q); if (l) l.push(f); else at.set(q, [f]); } }
      const len = (f) => Math.hypot(fn[3 * f], fn[3 * f + 1], fn[3 * f + 2]) || 1e-12;
      for (let f = 0; f < n; f++) { const lf = len(f); for (let k = 0; k < 3; k++) { let x = 0, y = 0, z = 0; for (const h of at.get(keys[3 * f + k])) { const d = (fn[3 * f] * fn[3 * h] + fn[3 * f + 1] * fn[3 * h + 1] + fn[3 * f + 2] * fn[3 * h + 2]) / (lf * len(h)); if (d >= lim) { x += fn[3 * h]; y += fn[3 * h + 1]; z += fn[3 * h + 2]; } } const l = Math.hypot(x, y, z) || 1, o = 9 * f + 3 * k; out[o] = x / l; out[o + 1] = y / l; out[o + 2] = z / l; } }
      g.setAttribute('normal', new TH.BufferAttribute(out, 3)); return g;
    };
    const extrude = (pts, d, holes, bev) => { const s = pts.isShape ? pts : shape(pts, holes), b = bev || 0; return new TH.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelOffset: -b, bevelThickness: b, bevelSegments: b > 0 ? 2 : 0, curveSegments: 1 }).translate(0, 0, b); };
    const cyc = new TH.Matrix4().makeBasis(V(0, 1, 0), V(0, 0, 1), V(1, 0, 0));
    const extY = (pts, y0, y1, holes, bev) => crease(extrude(pts, y1 - y0, holes, bev).rotateX(PI / 2).translate(0, y1, 0), 19);
    const extX = (pts, x0, x1, holes, bev) => crease(extrude(pts, x1 - x0, holes, bev).applyMatrix4(cyc).translate(x0, 0, 0), 19);
    const extZ = (pts, z0, z1, holes, bev) => crease(extrude(pts, z1 - z0, holes, bev).translate(0, 0, z0), 19);
    const faceY = (pts, y, holes) => new TH.ShapeGeometry(shape(pts, holes)).rotateX(PI / 2).translate(0, y, 0);
    const lathe = (prof, n = 64, a0 = 0, da = TAU) => crease(new TH.LatheGeometry(prof.map((p) => new TH.Vector2(p[0], p[1])), n, a0, da).rotateX(PI / 2), 28);            // [radius, z] about the z axis
    const latheY = (prof, n = 64) => lathe(prof, n).rotateX(-PI / 2);                                                          // [radius, y] about the y axis
    const cylZ = (r, z0, z1, x = 0, y = 0, n = 40, r1 = r) => new TH.CylinderGeometry(r1, r, z1 - z0, n).rotateX(PI / 2).translate(x, y, (z0 + z1) / 2);
    const cylY = (r, y0, y1, x = 0, z = 0, n = 48, r1 = r) => new TH.CylinderGeometry(r1, r, y1 - y0, n).translate(x, (y0 + y1) / 2, z);                                // r at y0, r1 at y1
    const cylX = (r, x0, x1, y = 0, z = 0, n = 40, r1 = r) => new TH.CylinderGeometry(r, r1, x1 - x0, n).rotateZ(PI / 2).translate((x0 + x1) / 2, y, z);
    const box = (x0, y0, z0, x1, y1, z1) => new TH.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    // a surface through fn(i, j), i = 0..n, j = 0..m, creased
    const grid = (n, m, fn, deg) => { const g = new TH.BufferGeometry(), pos = [], idx = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) pos.push(...fn(i, j)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return crease(g, deg); };
    const hex = (af) => arc(0, 0, af / Math.sqrt(3), 0, TAU, 6).slice(0, 6);
    const put = (parent, geo, mat) => { const m = new TH.Mesh(geo, mat); parent.add(m); return m; };
    const solid = (m) => { const o = (m.material.opacity ?? 1) >= 0.6 && !(m.material.transmission > 0.5); m.castShadow = o; m.receiveShadow = o; return m; };
    const bake = (group) => {
      group.updateMatrixWorld(true); const inv = group.matrixWorld.clone().invert(), by = new Map(), kids = [];
      group.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && !o.userData.keep) { kids.push(o); const l = by.get(o.material); if (l) l.push(o); else by.set(o.material, [o]); } });
      for (const [mat, list] of by) {
        const gs = list.map((o) => { const c = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()); return c.applyMatrix4(inv.clone().multiply(o.matrixWorld)); }), n = gs.reduce((s, q) => s + q.attributes.position.count, 0), out = new TH.BufferGeometry();
        const uv = gs.every((q) => q.attributes.uv); for (const [k, w] of [['position', 3], ['normal', 3], ...(uv ? [['uv', 2]] : [])]) { const a = new Float32Array(n * w); let at = 0; for (const q of gs) { a.set(q.attributes[k].array, at); at += q.attributes[k].array.length; } out.setAttribute(k, new TH.BufferAttribute(a, w)); }
        gs.forEach((q) => q.dispose()); const m = solid(new TH.Mesh(out, mat)); list.forEach((o) => { o.parent.remove(o); o.geometry.dispose(); }); group.add(m);
      }
      for (const o of [...group.children]) if (o.isGroup && !o.children.length) group.remove(o);
      return group;
    };
    /* a round cord of fixed topology through a list of points: smooth, and cheap enough to move every frame */
    const cord = (r, mat, max = 400, k = 8) => {
      const pos = new Float32Array(max * k * 3), nor = new Float32Array(max * k * 3), idx = []; for (let i = 0; i + 1 < max; i++) for (let j = 0; j < k; j++) { const a = i * k + j, b = i * k + ((j + 1) % k); idx.push(a, b, a + k, b, b + k, a + k); }
      const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.BufferAttribute(pos, 3)); g.setAttribute('normal', new TH.BufferAttribute(nor, 3)); g.setIndex(idx); const m = solid(new TH.Mesh(g, mat)); m.frustumCulled = false; m.userData.keep = true;
      const T0 = V(), N = V(), B = V(), P = [];
      m.set = (pts, sub = 4) => {                                                                    // pts: [x, y, z]; centripetal-like rounding through every point
        P.length = 0; const q = pts.filter((p, i) => i === 0 || Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1], p[2] - pts[i - 1][2]) > 1e-4), n = q.length;
        const tan = q.map((p, i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(n - 1, i + 1)], la = Math.hypot(p[0] - a[0], p[1] - a[1], p[2] - a[2]), lb = Math.hypot(b[0] - p[0], b[1] - p[1], b[2] - p[2]), l = Math.min(la || lb, lb || la); let d = [0, 1, 2].map((c) => (la ? (p[c] - a[c]) / la : 0) + (lb ? (b[c] - p[c]) / lb : 0)); const dl = Math.hypot(...d) || 1; return { d: d.map((c) => c / dl), l }; });
        for (let i = 0; i + 1 < n; i++) { const a = q[i], b = q[i + 1], L0 = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), ma = Math.min(tan[i].l, L0) , mb = Math.min(tan[i + 1].l, L0); for (let s = 0; s < sub; s++) { const u = s / sub, u2 = u * u, u3 = u2 * u, h0 = 2 * u3 - 3 * u2 + 1, h1 = u3 - 2 * u2 + u, h2 = 3 * u2 - 2 * u3, h3 = u3 - u2; P.push([0, 1, 2].map((c) => h0 * a[c] + h1 * ma * tan[i].d[c] + h2 * b[c] + h3 * mb * tan[i + 1].d[c])); } }
        P.push(q[n - 1]); const M = Math.min(P.length, max); N.set(0, 0, 0);
        for (let i = 0; i < M; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)]; T0.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); if (i === 0) N.set(Math.abs(T0.x) < 0.8 ? 1 : 0, Math.abs(T0.x) < 0.8 ? 0 : 1, 0); N.addScaledVector(T0, -N.dot(T0)); if (N.lengthSq() < 1e-9) N.set(T0.y, T0.z, T0.x).addScaledVector(T0, -(T0.y * T0.x + T0.z * T0.y + T0.x * T0.z)); N.normalize(); B.crossVectors(T0, N);
          for (let j = 0; j < k; j++) { const t = (j / k) * TAU, c = Math.cos(t), s = Math.sin(t), o = (i * k + j) * 3, x = c * N.x + s * B.x, y = c * N.y + s * B.y, z = c * N.z + s * B.z; pos[o] = P[i][0] + r * x; pos[o + 1] = P[i][1] + r * y; pos[o + 2] = P[i][2] + r * z; nor[o] = x; nor[o + 1] = y; nor[o + 2] = z; } }
        g.setDrawRange(0, Math.max(0, M - 1) * k * 6); g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; m.visible = M > 1; return m;
      };
      return m;
    };
    return { TH, V, arc, circ, rrect, shape, crease, extY, extX, extZ, faceY, lathe, latheY, cylX, cylY, cylZ, box, grid, hex, put, solid, bake, cord };
  };
  /* ================= 1. the lockstitch (3D) =================
   * 1 unit = 10 mm. x: the cloth is fed toward -x; y: along the arm, away from the reader; z: up, 0 at the top of the cloth.
   * The seam, the needle and the cut through the bed, plate, foot and cloth all lie in the plane y = 0.
   */
  const SL = 0.45, HZ = -2.15, HR = 1.66, ZS = 10.9, CR = 1.2, LEV = 4.6, LR = 0.65, PV = [1.35, ZS + LR], EX = 1.81, CLT = 0.16, D2 = 7.4;
  const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const lever = (th) => { const s = (takeUp(th) - 42) / 10 / LEV, c = Math.sqrt(1 - s * s); return { psi: Math.asin(s), eye: [EX, PV[0] - LEV * c, PV[1] + LEV * s], roller: [PV[0] - LR * s, PV[1] - LR * c] }; };       // eyelet height follows takeUp() exactly
  function buildSewing(S) {
    const K = tools(S), { TH, V, arc, circ, rrect, extY, extX, extZ, faceY, latheY, lathe, cylX, cylY, cylZ, box, grid, put, bake, cord } = K, g = new TH.Group();
    const enamel = S.mat('#7fa598', { rough: 0.32, coat: 0.7, coatRough: 0.12 }), inner = S.mat('#ece8dc', { rough: 0.8, coat: 0 }), cut = S.mat('#b4553c', { rough: 0.8, coat: 0 }), steel = S.mat('#d8dce0', { metal: 1, rough: 0.2, coat: 0 }), satin = S.mat('#aab0b7', { metal: 1, rough: 0.36, coat: 0 }), dark = S.mat('#5a6067', { metal: 0.95, rough: 0.4, coat: 0 }), rubber = S.mat('#26282c', { rough: 0.75, coat: 0 }), brass = S.mat('#c79a45', { metal: 1, rough: 0.28, coat: 0 }), tin = S.mat('#d9b262', { metal: 1, rough: 0.24, coat: 0 }),  hole = S.mat('#15161a', { rough: 0.9, coat: 0 });
    const red = S.mat('c2', { rough: 0.7, coat: 0 }), blue = S.mat('c1', { rough: 0.7, coat: 0 }), wood = S.mat('#caa877', { rough: 0.6, coat: 0.2 });
    /* ---- the casting: free arm, pillar, arm and head, cut open on the side toward the reader ---- */
    const cast = new TH.Group(); g.add(cast);
    const ringOpen = (x0, z0, x1, z1, r, t, gapL, gapR) => { const o = [[gapR, z1], ...arc(x1 - r, z1 - r, r, PI / 2, 0), ...arc(x1 - r, z0 + r, r, 0, -PI / 2), ...arc(x0 + r, z0 + r, r, -PI / 2, -PI), ...arc(x0 + r, z1 - r, r, PI, PI / 2), [gapL, z1]], q = r - t, i = [[gapL, z1 - t], ...arc(x0 + r, z1 - r, q, PI / 2, PI), ...arc(x0 + r, z0 + r, q, PI, 1.5 * PI), ...arc(x1 - r, z0 + r, q, -PI / 2, 0), ...arc(x1 - r, z1 - r, q, 0, PI / 2), [gapR, z1 - t]]; return [...o, ...i]; };
    const bed = ringOpen(-3.7, -5.4, 3.7, -CLT, 0.9, 0.3, -2.9, 1.3); put(cast, extY(bed, 0, 2.4), enamel); put(cast, faceY(bed, -0.006), cut);
    put(cast, extY(rrect(-3.7, -5.4, 3.7, -CLT, 0.9), 2.4, 3.4, [rrect(-3.4, -5.1, 3.4, -CLT - 0.3, 0.6)]), enamel);
    put(cast, extY(rrect(-3.39, -5.09, 3.39, -CLT - 0.31, 0.59), 0.004, 3.4, [rrect(-3.36, -5.06, 3.36, -CLT - 0.34, 0.56)]), inner);
    { const half = [[-1.2, -CLT], ...arc(2.8, -CLT - 0.9, 0.9, PI / 2, 0), ...arc(2.8, -4.5, 0.9, 0, -PI / 2), [-2.4, -5.4], [-2.4, -5.1], ...arc(2.8, -4.5, 0.6, -PI / 2, 0), ...arc(2.8, -CLT - 0.9, 0.6, 0, PI / 2), [-1.2, -CLT - 0.3]]; put(cast, extY(half, 3.4, 6.7), enamel); put(cast, extY([[2.7, -CLT], ...half.slice(1, -1), [2.7, -CLT - 0.3]], 6.7, 8.6), enamel); put(cast, box(-1.215, 3.4, -CLT - 0.3, -1.2, 6.7, -CLT), cut); put(cast, box(-2.415, 3.4, -5.4, -2.4, 8.6, -5.1), cut); }
    put(cast, extY(rrect(-3.36, -5.06, 3.36, -CLT - 0.34, 0.56), 3.0, 3.3, [circ(0.5, 40, 0, HZ)]), inner); put(cast, cylY(0.78, 2.6, 3.0, 0, HZ), inner);                                                        // web and bearing of the hook shaft
    const AZ0 = 8.9, AZ1 = 14.2, HX = 2.9;
    { const c = [[-1.5, AZ1], ...arc(HX - 1.2, AZ1 - 1.2, 1.2, PI / 2, 0), ...arc(HX - 0.7, AZ0 + 0.7, 0.7, 0, -PI / 2), [-1.5, AZ0], [-1.5, AZ0 + 0.3], ...arc(HX - 0.7, AZ0 + 0.7, 0.4, -PI / 2, 0), ...arc(HX - 1.2, AZ1 - 1.2, 0.9, 0, PI / 2), [-1.5, AZ1 - 0.3]]; put(cast, extY(c, 2.4, 6.2), enamel); for (const [a, b, y1] of [[AZ1 - 0.3, AZ1, 8.6], [AZ0, AZ0 + 0.3, 6.2]]) put(cast, box(-1.515, 2.4, a, -1.5, y1, b), cut);
      const c2 = [[-1.5, AZ1], ...arc(HX - 1.2, AZ1 - 1.2, 1.2, PI / 2, 0), [HX, -CLT - 0.4], [HX - 0.3, -CLT - 0.4], ...arc(HX - 1.2, AZ1 - 1.2, 0.9, 0, PI / 2), [-1.5, AZ1 - 0.3]]; put(cast, extY(c2, 6.2, 8.6), enamel);
      put(cast, extY([[-HX, -CLT - 0.4], [HX, -CLT - 0.4], ...arc(HX - 1.2, AZ1 - 1.2, 1.2, 0, PI / 2), ...arc(-HX + 1.2, AZ1 - 1.2, 1.2, PI / 2, PI)], 8.6, 8.9, [circ(0.5, 40, 0, ZS)]), enamel); put(cast, extY(rrect(-3.7, -5.4, 3.7, -CLT, 0.9), 8.6, 8.9), enamel); put(cast, cylY(0.85, 8.3, 8.6, 0, ZS), enamel); }
    { const hd = rrect(-HX, 4.7, HX, AZ1, 1.2); put(cast, extY(hd, -1.7, 2.4, [rrect(-HX + 0.28, 4.98, HX - 0.28, AZ1 - 0.28, 0.92)], 0.05), enamel); put(cast, extY(rrect(-HX + 0.27, 4.97, HX - 0.27, AZ1 - 0.27, 0.93), -1.62, 2.3, [rrect(-HX + 0.31, 5.01, HX - 0.31, AZ1 - 0.31, 0.89)]), inner);
      put(cast, extY(rrect(-HX + 0.3, 5, HX - 0.3, AZ1 - 0.3, 0.9), 2.12, 2.38, [circ(0.5, 40, 0, ZS)]), inner); put(cast, latheRing(0.5, 0.85, 1.95, 2.12), inner);
      for (const [x, z] of [[-2.2, 5.4], [2.2, 5.4], [-2.2, 13.5], [2.2, 13.5]]) { put(cast, cylY(0.24, -1.6, 0.4, x, z, 28), inner); put(cast, cylY(0.1, -1.606, -1.5, x, z, 20), hole); } }
    function latheRing(r0, r1, y0, y1) { return extY(circ(r1, 56, 0, ZS), y0, y1, [circ(r0, 40, 0, ZS)]); }
    put(cast, lathe([[0.37, 4.6], [0.6, 4.6], [0.6, 5.35], [0.52, 5.45], [0.37, 5.45], [0.37, 4.6]], 40), brass); put(cast, lathe([[0.37, 13.35], [0.55, 13.35], [0.6, 14.35], [0.37, 14.35], [0.37, 13.35]], 40), brass);          // needle-bar bushings
    put(cast, lathe([[0.31, 4.55], [0.5, 4.55], [0.5, 5.3], [0.31, 5.3], [0.31, 4.55]], 36).translate(-1.15, 0, 0), brass); put(cast, box(-1.45, 0.25, 8.35, -0.85, 2.14, 8.85), inner); put(cast, cylZ(0.48, 8.35, 8.85, -1.15, 0), inner);
    /* ---- needle plate, cut through the hole, with slots for the feed teeth ---- */
    put(cast, extZ([[-2.9, 0], [-2.66, 0], [-2.66, 0.17], [-0.5, 0.17], [-0.5, 0], [-0.11, 0], ...arc(0, 0, 0.11, PI, 0, 14), [0.11, 0], [1.3, 0], [1.3, 2.39], [-2.9, 2.39]], -CLT - 0.12, -CLT, [rrect(-2.68, 0.4, 1.06, 0.68, 0.06, 4)]), steel);
    put(cast, box(-2.9, 2.0, -0.46, 1.3, 2.4, -CLT - 0.12), satin);
    /* ---- presser bar and the right-hand half of the foot ---- */
    put(cast, cylZ(0.29, 1.2, 9.05, -1.15, 0, 32), steel); { const pts = []; for (let i = 0; i <= 150; i++) { const u = i / 150; pts.push(V(-1.15 + 0.4 * Math.cos(u * TAU * 7), 0.4 * Math.sin(u * TAU * 7), 5.75 + 2.5 * u)); } put(cast, new TH.TubeGeometry(new TH.CatmullRomCurve3(pts), 260, 0.055, 7), satin); put(cast, cylZ(0.47, 5.55, 5.72, -1.15, 0), satin); }
    { const sole = [[-1.6, 0.1], [-1.5, 0.02], [-1.4, 0], [0.75, 0], ...arc(0.75, 1.1, 1.1, -PI / 2, -0.62, 10), ...arc(0.75, 1.1, 0.94, -0.62, -PI / 2, 10), [-1.4, 0.16], [-1.55, 0.16]], heel = [[-1.6, 0.1], [-1.5, 0.02], [-1.4, 0], [-0.3, 0], [-0.3, 0.16], [-1.55, 0.16]]; put(cast, extY(sole, 0.15, 0.78, [], 0.02), steel); put(cast, extY(heel, 0, 0.16), steel); put(cast, faceY(heel, -0.006), cut);
      put(cast, extX([[-0.02, 0.15], [0.5, 0.15], [0.34, 0.8], [0.34, 1.75], [-0.34, 1.75], [-0.34, 0.8]].map((p) => [p[0], p[1]]), -1.45, -0.85, [], 0.04), steel); put(cast, cylX(0.13, -2.0, -1.4, 0, 1.45, 24), brass); put(cast, cylX(0.27, -2.35, -2.0, 0, 1.45, 28), brass); }
    /* ---- tab that stops the bobbin case turning ---- */
    put(cast, box(-0.56, -0.3, -0.4, -0.36, 0.05, -CLT - 0.12), satin); put(cast, box(-0.56, -0.3, -0.9, -0.36, -0.17, -0.28), satin);
    /* ---- thread guides, tension discs, spool ---- */
    const TZ = 7.5, loopWire = (p, ax, r = 0.17) => { const t = new TH.TorusGeometry(r, 0.035, 8, 28); if (ax === 'x') t.rotateY(PI / 2); if (ax === 'z') t.rotateX(PI / 2); return t.translate(...p); };
    put(cast, cylX(0.12, 2.8, 4.35, -0.9, TZ, 24), steel); for (const s of [0, 1]) put(cast, lathe([[0.12, 0.02], [0.5, 0.03], [0.74, 0.17], [0.78, 0.17], [0.52, 0], [0.12, -0.02]], 48).rotateY(s ? PI / 2 : -PI / 2).translate(s ? 3.33 : 3.27, -0.9, TZ), steel);
    { const pts = []; for (let i = 0; i <= 70; i++) { const u = i / 70, r = 0.34 - 0.12 * u; pts.push(V(3.45 + 0.5 * u, -0.9 + r * Math.cos(u * TAU * 4), TZ + r * Math.sin(u * TAU * 4))); } put(cast, new TH.TubeGeometry(new TH.CatmullRomCurve3(pts), 140, 0.035, 6), satin); put(cast, extX(K.circ(0.34, 48).map((p, i) => { const k = i % 4 < 2 ? 1 : 0.92; return [p[0] * k - 0.9, p[1] * k + TZ]; }), 3.95, 4.35, [], 0.03), brass); put(cast, cylX(0.34, 2.86, 3.02, -0.9, TZ, 36), satin); }
    const G1 = [1.9, -1.0, 14.62], G2 = [3.12, -1.0, 13.1], G3 = [3.12, -2.05, 8.6], G4 = [0.72, -2.0, 5.2];
    put(cast, loopWire(G1, 'x'), satin); put(cast, cylZ(0.05, 14.1, 14.46, G1[0], G1[1], 12), satin); put(cast, loopWire(G2, 'z'), satin); put(cast, cylX(0.05, 2.8, 2.96, G2[1], G2[2], 12), satin); put(cast, loopWire(G3, 'z'), satin); put(cast, cylY(0.05, -1.9, -1.6, 2.78, G3[2], 12), satin); put(cast, cylX(0.05, 2.78, 2.96, -1.9, G3[2], 12), satin); put(cast, loopWire(G4, 'z'), satin); put(cast, cylY(0.05, -1.86, -1.62, G4[0], G4[2], 12), satin);
    { const y = 5.0, x = 0.7, z0 = AZ1; put(cast, cylZ(1.0, z0, z0 + 0.12, x, y), satin); put(cast, cylZ(0.12, z0, z0 + 3.6, x, y, 20), steel); put(cast, lathe([[0.16, z0 + 0.13], [1.0, z0 + 0.13], [1.0, z0 + 0.3], [0.5, z0 + 0.5], [0.5, z0 + 2.9], [1.0, z0 + 3.1], [1.0, z0 + 3.27], [0.16, z0 + 3.27]]).translate(x, y, 0), wood);
      const prof = [[0.5, z0 + 0.46]]; for (let i = 0; i <= 88; i++) prof.push([0.9 + (i % 2 ? 0.022 : -0.012), z0 + 0.5 + (2.4 * i) / 88]); prof.push([0.5, z0 + 2.94]); put(cast, lathe(prof, 56).translate(x, y, 0), red); }
    bake(cast);
    /* ---- arm shaft: handwheel, crank with its pin, the grooved cam that swings the take-up lever, upper pulley ---- */
    const top = new TH.Group(); top.position.z = ZS; g.add(top);
    const RB = 1.55, Y0 = 0.8, Y1 = 1.92, gr = (i, n) => { const th = (360 * i) / n, L0 = lever(th).roller; return { a: rad(th) + Math.atan2(L0[1] - ZS, RB), y: L0[0] }; };
    put(top, grid(200, 7, (i, j) => { const q = gr(i, 200), y = [Y0, Y0, q.y - 0.15, q.y - 0.15, q.y + 0.15, q.y + 0.15, Y1, Y1][j], r = [0.4, RB, RB, RB - 0.2, RB - 0.2, RB, RB, 0.4][j]; return [r * Math.cos(q.a), y, r * Math.sin(q.a)]; }, 34), satin);
    put(top, extY([...arc(0, 0, 1.42, -PI * 0.92, -PI * 0.08, 40), ...arc(0, CR, 0.46, 0, PI, 20)], 0.6, Y0 + 0.01, [], 0.03), steel); put(top, cylY(0.17, 0.37, 0.7, 0, CR, 28), steel); put(top, cylY(0.265, 0.385, 0.6, 0, CR, 36), brass);                                        // counterweighted crank, pin and roller
    put(top, cylY(0.4, 1.9, 11, 0, 0, 40), steel); put(top, cylY(0.62, 3.0, 3.5, 0, 0, 40), satin); put(top, cylY(0.09, 2.98, 3.52, 0, 0.6, 12), hole);
    const R1 = 1.9, R2 = 0.95, DZ = ZS - HZ, al = Math.asin((R1 - R2) / DZ), Lt = Math.sqrt(DZ * DZ - (R1 - R2) ** 2), A1 = PI + 2 * al, A2 = PI - 2 * al, LB = R1 * A1 + R2 * A2 + 2 * Lt, NB = Math.round(LB / ((TAU * R1) / 48));
    const BP = R1 * (PI + al), G0 = -al - (BP - R1 * A1 - Lt) / R2 - rad(500);                            // phases that set the belt's teeth in the grooves of both pulleys
    const pulley = (r, teeth, y0, y1) => { const pts = []; for (let i = 0; i < teeth; i++) for (const [f, rr] of [[-0.27, 1], [-0.2, 0], [0.2, 0], [0.27, 1]]) { const a = ((i + f) / teeth) * TAU; pts.push([(r - 0.03 - 0.1 * (1 - rr)) * Math.cos(a), (r - 0.03 - 0.1 * (1 - rr)) * Math.sin(a)]); } return extY(pts, y0, y1); };              // a groove is centered on every angle 2 pi i / teeth
    put(top, pulley(R1, 48, D2 - 0.42, D2 + 0.42), satin); for (const y of [D2 - 0.52, D2 + 0.42]) put(top, extY(circ(R1 + 0.12, 80), y, y + 0.1, [0, 1, 2, 3].map((k) => circ(0.42, 28, 1.12 * Math.cos((k * PI) / 2 + PI / 4), 1.12 * Math.sin((k * PI) / 2 + PI / 4)))), satin);
    put(top, lathe([[0, 9.0], [3.1, 9.0], [3.35, 9.15], [3.4, 9.4], [3.4, 9.85], [3.3, 10.05], [3.05, 10.1], [2.8, 9.9], [2.75, 9.6], [1.2, 9.55], [1.1, 10.2], [0.95, 10.35], [0, 10.35]], 96).rotateX(-PI / 2), S.mat('#e6e9ec', { metal: 1, rough: 0.1, coat: 0 }));
    bake(top);
    /* ---- needle bar with its slotted crosshead, needle ---- */
    const bar = new TH.Group(); g.add(bar);                                                               // origin: the needle point
    { const stad = (hx, hz) => [...arc(hx, 0, hz, -PI / 2, PI / 2, 16), ...arc(-hx, 0, hz, PI / 2, 1.5 * PI, 16)], up = ZS - 0.2; put(bar, extY(stad(1.18, 0.5).map((p) => [p[0], p[1] + up]), 0.4, 0.58, [stad(1.2, 0.27).map((p) => [p[0], p[1] + up])], 0.02), steel);
      put(bar, extY(rrect(-0.62, up - 1.25, 0.62, up - 0.4, 0.12), -0.52, 0.58, [], 0.05), steel); put(bar, cylY(0.17, -0.6, -0.5, 0, up - 0.83, 24), dark); put(bar, cylZ(0.355, 2.95, 14.9, 0, 0, 40), steel); put(bar, cylZ(0.355, 14.9, 14.98, 0, 0, 40, 0.28), steel);
      put(bar, cylZ(0.47, 2.72, 3.5, 0, 0, 40), satin); put(bar, cylX(0.13, 0.4, 0.75, 0, 3.12, 20), satin); put(bar, extX(circ(0.27, 40).map((p, i) => [p[0] * (i % 4 < 2 ? 1 : 0.9), 3.12 + p[1] * (i % 4 < 2 ? 1 : 0.9)]), 0.75, 1.1), satin); put(bar, loopWire([0.1, -0.56, 2.86], 'z', 0.1), satin); }
    put(bar, lathe([[0, 0], [0.012, 0.02], [0.045, 0.2], [0.05, 0.3], [0.05, 1.7], [0.1, 1.9], [0.1, 2.8]], 28), steel); for (const s of [-1, 1]) put(bar, new TH.SphereGeometry(1, 14, 10).scale(0.02, 0.006, 0.055).translate(0, s * 0.049, 0.3), hole); put(bar, box(-0.012, -0.0515, 0.42, 0.012, -0.046, 1.7), hole);
    bake(bar);
    /* ---- take-up lever ---- */
    const tk = new TH.Group(); tk.position.set(0, PV[0], PV[1]); g.add(tk);
    { const a = 0.1, L1 = LEV, top_ = [], bot = [], n = 18; for (let i = 0; i <= n; i++) { const u = i / n, w = 0.3 - 0.17 * u, y = -0.3 - (L1 - 0.42) * u, b = 0.26 * Math.sin(PI * u); top_.push([y, b + w]); bot.unshift([y, b - w]); }
      put(tk, extX([...arc(0, 0, 0.42, 0.5, PI - 0.75, 14), ...top_, ...arc(-L1, 0, 0.24, 0.9, TAU - 0.9, 18), ...bot, ...arc(0, 0, 0.42, PI + 0.75, 1.5 * PI - 0.45, 6), ...arc(0, -LR, 0.2, PI, TAU, 10), ...arc(0, 0, 0.42, -PI / 2 + 0.45, 0.5, 8)], EX - 0.09, EX + 0.09, [circ(0.1, 20, -L1, 0)], 0.02), steel);
      put(tk, cylX(0.26, EX + 0.09, 2.63, 0, 0, 32), satin); put(tk, cylX(0.13, EX - 0.16, EX - 0.09, 0, 0, 24), dark); put(tk, cylX(0.08, RB - 0.18, EX, 0, -LR, 20), steel); put(tk, cylX(0.135, RB - 0.18, EX - 0.12, 0, -LR, 28), brass); }
    bake(tk);
    /* ---- hook: shaft, basket and its pointed rim ---- */
    const hook = new TH.Group(); hook.position.z = HZ; g.add(hook);                                       // built with its point at angle 0
    { const N = 150, span = rad(292), sec = (i) => { const s = (span * i) / N, d = (s * 180) / PI, w = smooth(0, 30, d) , e = smooth(292, 262, d), y0 = 0.1 - 0.03 * w, y1 = 0.13 + (0.97 * smooth(4, 80, d)) * (0.25 + 0.75 * e), ri = 1.56 + 0.08 * (1 - w), ro = 1.67 + 0.03 * w; return { s, y0, y1, ri, ro }; };
      put(hook, grid(N, 4, (i, j) => { const q = sec(i), [r, y] = [[q.ri, q.y0], [q.ro, q.y0], [q.ro, q.y1], [q.ri, q.y1], [q.ri, q.y0]][j]; return [r * Math.cos(q.s), y, r * Math.sin(q.s)]; }, 40), tin); for (const i of [0, N]) { const q = sec(i); put(hook, grid(1, 1, (a, b) => { const r = b ? q.ro : q.ri; return [r * Math.cos(q.s), a ? q.y1 : q.y0, r * Math.sin(q.s)]; }), tin); }
      put(hook, extY([[0, 0], ...arc(0, 0, 1.69, rad(62), rad(262), 60)], 1.0, 1.12), tin); put(hook, cylY(0.75, 1.0, 1.35, 0, 0), tin); put(hook, cylY(0.56, 1.35, 2.2, 0, 0), satin); for (const a of [0.4, 2.5]) put(hook, new TH.CylinderGeometry(0.11, 0.11, 0.05, 18).rotateZ(PI / 2).translate(0.56, 1.8, 0).rotateY(-a), hole); put(hook, cylY(0.35, 1.3, 8.4, 0, 0, 36), steel);
      put(hook, pulley(R2, 24, D2 - 0.42, D2 + 0.42).rotateY(-G0), satin); for (const y of [D2 - 0.52, D2 + 0.42]) put(hook, cylY(R2 + 0.12, y, y + 0.1, 0, 0, 56), satin); }
    bake(hook);
    /* ---- bobbin and its case: they float in the hook and do not turn. A quarter of the case is cut away ---- */
    const cs = new TH.Group(); cs.position.z = HZ; g.add(cs);
    { const a0 = rad(-82), a1 = rad(8), sect = (r, r0) => [...arc(0, 0, r, a1, a0 + TAU, 90), ...(r0 ? arc(0, 0, r0, a0 + TAU, a1, 60) : [[0, 0]])], notch = (r) => [...arc(0, 0, r, Math.acos(-0.62 / r), Math.acos(0.17 / r) + TAU, 90), [0.17, 1.02], [-0.62, 1.02]];
      put(cs, extY(notch(1.46), -0.14, 0.05), satin); put(cs, cylY(1.4, 0.07, 0.93, 0, 0, 72), satin); put(cs, extY(sect(1.27, 1.16), -1.0, -0.14, [], 0), steel); put(cs, extY(sect(1.27), -1.06, -0.98, [circ(0.17, 24)], 0.02), steel);
      for (const a of [a0, a1]) { const c = Math.cos(a), s = Math.sin(a), e = a === a0 ? -0.004 : 0.004; put(cs, grid(1, 1, (i, j) => { const r = j ? 1.265 : 1.165, y = i ? -0.15 : -1.05; return [r * c - e * s, y, r * s + e * c]; }), cut); put(cs, grid(1, 1, (i, j) => { const r = j ? 1.26 : 0.18, y = i ? -0.985 : -1.055; return [r * c - e * s, y, r * s + e * c]; }), cut); }
      put(cs, extY([...arc(-0.98, 0, 0.27, PI / 2, 1.5 * PI, 14), ...arc(0.02, 0, 0.27, -PI / 2, PI / 2, 14)], -1.13, -1.05, [circ(0.17, 24)], 0.02), satin); put(cs, cylY(0.13, -1.12, -0.2, 0, 0, 24), dark);
      put(cs, extY([...arc(0, 0, 1.33, rad(100), rad(158), 20), ...arc(0, 0, 1.275, rad(158), rad(100), 20)], -0.82, -0.42), dark); put(cs, cylZ(0.08, 1.31, 1.37, 0, -0.62, 18).rotateY(-rad(38)), brass);
      put(cs, extY(sect(1.05), -0.95, -0.9, [circ(0.3, 24)]), steel); put(cs, cylY(1.05, -0.2, -0.15, 0, 0, 64), steel); const prof = [[0.3, -0.885]]; for (let i = 0; i <= 26; i++) prof.push([0.3 + (0.58 * i) / 26, -0.885 + (i % 2 ? 0.018 : 0)]); for (let i = 0; i <= 24; i++) prof.push([0.9 + (i % 2 ? 0.02 : -0.01), -0.87 + (0.66 * i) / 24]); put(cs, lathe(prof, 72).rotateX(-PI / 2), blue); }
    bake(cs);
    /* ---- feed dog ---- */
    const dog = new TH.Group(); g.add(dog); { const saw = (x0, x1) => { const p = [[x0, -0.17], [x0, 0]], n = Math.round((x1 - x0) / 0.12), w = (x1 - x0) / n; for (let i = 0; i < n; i++) p.push([x0 + w * i + 0.02, 0], [x0 + w * (i + 1), -0.06]); p.push([x1, -0.17]); return p; }; put(dog, extY(saw(-2.14, -0.6), 0.02, 0.15), dark); put(dog, extY(saw(-2.14, 0.98), 0.43, 0.65), dark); put(dog, box(-2.14, 0.02, -0.17, -0.95, 0.65, -0.12), dark); }
    bake(dog);
    /* ---- belt between the shafts: 48 teeth above, 24 below, so the hook turns twice ---- */
    const beltAt = (s) => { s = mod(s, LB); if (s < R1 * A1) { const a = PI + al - s / R1; return [R1 * Math.cos(a), ZS + R1 * Math.sin(a), a]; } s -= R1 * A1; if (s < Lt) { const a = -al, u = s / Lt; return [R1 * Math.cos(a) + (R2 - R1) * Math.cos(a) * u, ZS + R1 * Math.sin(a) + (HZ - ZS + (R2 - R1) * Math.sin(a)) * u, a]; } s -= Lt; if (s < R2 * A2) { const a = -al - s / R2; return [R2 * Math.cos(a), HZ + R2 * Math.sin(a), a]; } s -= R2 * A2; const a = PI + al, u = s / Lt; return [R2 * Math.cos(a) + (R1 - R2) * Math.cos(a) * u, HZ + R2 * Math.sin(a) + (ZS - HZ + (R1 - R2) * Math.sin(a)) * u, a]; };
    { const n = 260, m = put(g, grid(n, 4, (i, j) => { const p = beltAt((LB * i) / n), [o, y] = [[0, -0.36], [0.07, -0.36], [0.07, 0.36], [0, 0.36], [0, -0.36]][j]; return [p[0] + o * Math.cos(p[2]), D2 + y, p[1] + o * Math.sin(p[2])]; }, 34), rubber); K.solid(m); }
    const teeth = new TH.InstancedMesh(new TH.BoxGeometry(0.1, 0.7, 0.1), rubber, NB); teeth.frustumCulled = false; g.add(teeth); const M4 = new TH.Matrix4(), Q = new TH.Quaternion(), UY = V(0, 1, 0), ONE = V(1, 1, 1);
    /* ---- cloth: two layers lying over the free arm, their weave carried along by the feed ---- */
    const XF = 2.8, RC = 0.9, BEND = 1.42, TAIL = 1.7, LEN = XF + (RC + CLT / 2) * BEND + TAIL;
    const drape = (s, n) => { const sg = Math.sign(s) || 1, a = Math.abs(s), zc = -CLT - RC; if (a <= XF) return [s, n]; const w = Math.min((a - XF) / (RC + CLT / 2), BEND), r = RC + CLT + n, t = Math.max(0, a - XF - (RC + CLT / 2) * BEND); return [sg * (XF + r * Math.sin(w) + t * Math.cos(BEND)), zc + r * Math.cos(w) - t * Math.sin(BEND)]; };       // s along the cloth, n above its top face
    const weave = (h, l) => { const c = new TH.Color(h), t = S.canvasTexture(64, 64, (u, w, x, y, z, i, j) => { const a = (i >> 3) & 1, b = (j >> 3) & 1, p = (i & 7) / 7 - 0.5, q = (j & 7) / 7 - 0.5, over = (a + b) & 1, f = l * (over ? 1 - 1.5 * p * p : 0.9 - 1.6 * q * q); return [255 * Math.min(1, c.r ** 0.4545 * f), 255 * Math.min(1, c.g ** 0.4545 * f), 255 * Math.min(1, c.b ** 0.4545 * f)]; }); t.wrapT = TH.RepeatWrapping; return t; };
    const texs = [], WID = 3.2, NS = 96, sheet = (n0, n1, col) => { const t = weave(col, 1.05); texs.push(t); const face = (n, up) => { const geo = new TH.BufferGeometry(), p = [], uv = [], idx = []; for (let i = 0; i <= NS; i++) for (const y of [0, WID]) { const s = -LEN + (2 * LEN * i) / NS, d = drape(s, n); p.push(d[0], y, d[1]); uv.push(s / SL, y / SL); } for (let i = 0; i < NS; i++) { const a = 2 * i; if (up) idx.push(a, a + 2, a + 1, a + 2, a + 3, a + 1); else idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } geo.setAttribute('position', new TH.Float32BufferAttribute(p, 3)); geo.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals(); return geo; };
      const m = S.mat('#ffffff', { rough: 0.95, coat: 0, map: t }), plain = S.mat(col, { rough: 0.95, coat: 0 }); K.solid(put(g, face(n1, true), m)); K.solid(put(g, face(n0, false), m)); const rim = new TH.Group(); g.add(rim); for (const y of [0, WID]) put(rim, grid(NS, 1, (i, j) => { const d = drape(-LEN + (2 * LEN * i) / NS, j ? n1 : n0); return [d[0], y, d[1]]; }), plain); for (const s of [-LEN, LEN]) put(rim, grid(1, 1, (i, j) => { const d = drape(s, j ? n1 : n0); return [d[0], i ? WID : 0, d[1]]; }), plain); bake(rim); };
    sheet(-0.076, 0, '#e6d9bd'); sheet(-0.16, -0.084, '#b9c7bd');
    /* ---- threads, drawn three times as thick as they are ---- */
    const RT = 0.045, up = cord(RT, red, 620, 8), lo = cord(RT, blue, 420, 8); g.add(up, lo); S.add(g);
    const E0 = [-0.3, -0.62, HZ + 1.33], BE = rad(90 - 340 + 38);
    const seamTop = (hc, k0) => { const out = []; for (let k = k0; ; k++) { const s = hc - k * SL; if (s - 0.05 < -LEN) break; const p = (ds, n, y) => { const d = drape(Math.max(-LEN - 0.02, s + ds), n); return [d[0], y, d[1]]; }; if (k > k0) out.push(p(0.06, 0.03, -0.03)); if (k > k0) out.push(p(0.045, -0.05, -0.045), p(0, -0.115, -0.06), p(-0.045, -0.05, -0.02)); out.push(p(-0.06, 0.03, -0.02)); if (s - SL / 2 > -LEN) out.push(p(-SL / 2, 0.042, -0.02)); } return out; };
    const seamLow = (hc, k0) => { const out = []; for (let k = k0; ; k++) { const s = hc - k * SL; if (s - 0.05 < -LEN) break; const p = (ds, n, y) => { const d = drape(Math.max(-LEN - 0.02, s + ds), n); return [d[0], y, d[1]]; }; out.push(p(0.07, -0.19, -0.03), p(0.04, -0.12, -0.02), p(0, -0.045, -0.02), p(-0.04, -0.12, -0.06), p(-0.07, -0.19, -0.03)); if (s - SL / 2 > -LEN) out.push(p(-SL / 2, -0.2, -0.03)); } return out; };
    const cap = 1.36, leg = (O, B, face, n = 13) => { const dx = B[0] - O[0], dz = B[2] - O[2], L2 = dx * dx + dz * dz, t0 = clamp(-(O[0] * dx + (O[2] - HZ) * dz) / L2, 0, 1), dm = Math.hypot(O[0] + t0 * dx, O[2] - HZ + t0 * dz), w = smooth(1.36, 0.95, dm), out = []; for (let i = 0; i <= n; i++) { const t = i / n; let x = O[0] + t * dx, z = O[2] - HZ + t * dz, y = O[1] + t * (B[1] - O[1]) + face * w * smooth(0, 0.3, t) * smooth(1, 0.76, t); const r = Math.hypot(x, z); if (y > -1.12 && y < 0 && r < cap && r > 1e-6 && face < 0) { if (cap - r < 0.22 * (y + 1.18) / 0.2 && w < 0.9) { x *= cap / r; z *= cap / r; } else y = -1.18; } out.push([x, y, z + HZ]); } return out; };          // straight from O to B, but passing in front of the case (face < 0) or behind it
    const api = {};
    const set = (th) => {
      const zt = needleTip(th) / 10, lv = lever(th), lp = loopPhase(th), fp = feedProgress(th), inC = needleInCloth(th), q95 = mod(th - 95, 360), fresh = q95 < 110, hc = -SL * fp, k0 = fresh ? 1 : 0;        // fresh: the hole under the needle has no stitch in it yet
      bar.position.z = zt; tk.rotation.x = -lv.psi; api.mid = [EX + 0.1, (PV[0] + lv.eye[1]) / 2, (PV[1] + lv.eye[2]) / 2 + 0.25]; top.rotation.y = rad(th); hook.rotation.y = -rad(hookAngle(th));
      const lift = smooth(262, 288, th) - smooth(72, 95, th) + (th < 95 ? 1 : 0), back = th >= 95 && th < 290 ? 1 - smooth(105, 262, th) : fp; dog.position.set(-SL * back, 0, -CLT - 0.09 + 0.115 * clamp(lift, 0, 1));
      const run = (R1 * rad(th)); for (let i = 0; i < NB; i++) { const p = beltAt(run + (LB * i) / NB + BP), c = Math.cos(p[2]), s = Math.sin(p[2]); Q.setFromAxisAngle(UY, -p[2]); teeth.setMatrixAt(i, M4.compose(V(p[0] - 0.05 * c, D2, p[1] - 0.05 * s), Q, ONE)); } teeth.instanceMatrix.needsUpdate = true;
      for (const t of texs) t.offset.x = fp;
      /* upper thread: spool, guides, tension discs, take-up eyelet, needle, then the stitch being made and the seam */
      const eye = zt + 0.3, a = [[-0.2, 5.0, AZ1 + 1.7], [G1[0] - 0.2, G1[1] + 0.35, G1[2] + 0.05], G1, [G2[0] - 0.1, G2[1], 14.3], [G2[0], G2[1], G2[2]], [3.3, -0.62, 8.6], [3.3, -0.6, TZ], [3.3, -0.9, TZ - 0.28], [3.3, -1.2, TZ], G3, [lv.eye[0] + 0.12, lv.eye[1] - 0.02, lv.eye[2] - 0.1], [lv.eye[0], lv.eye[1], lv.eye[2] + 0.07], [lv.eye[0] - 0.12, lv.eye[1], lv.eye[2] - 0.1], G4, [0.1, -0.56, zt + 2.86], [0, -0.095, eye + 1.3], [0, -0.09, eye + 0.08], [0, 0, eye], [0, 0.085, eye + 0.06]];
      const hole0 = (z, y = -0.02) => [hc, y, z], ang = 90 - 2 * mod(th - 205, 360), be = 2 * mod(th - 205, 360), ba = rad(ang + 38 * smooth(0, 70, be)), B = [1.64 * Math.cos(ba), 0.02, HZ + 1.64 * Math.sin(ba)]; let Qp = null;
      if (fresh) { if (inC) { const bulge = smooth(180, 205, th); a.push([0.02, 0.09 + 0.2 * bulge, eye * 0.6 - 0.1 * 0.4], [0, 0.07, -0.05], [-0.05, 0, 0.035]); } a.push(...seamTop(0, 1)); }
      else if (lp.stage === 1) { const O1 = inC ? a.pop() : hole0(-0.2, 0.02); if (!inC) a.push(hole0(0.03), hole0(-0.08)); const L1 = leg(O1, B, 0.02); a.push(...L1, ...leg(hole0(-0.22, -0.03), B, -1.2).reverse().slice(1)); a.push(hole0(-0.08, -0.03), [hc - 0.05, -0.02, 0.03]); a.push(...seamTop(hc, 0)); }
      else { const f = lp.stage === 2 ? lp.f : 0, B0 = [1.64 * Math.cos(BE), 0, HZ + 1.64 * Math.sin(BE)], bx = hc + (B0[0] - hc) * f, bz = -0.115 + (B0[2] + 0.115) * f, w = 0.42 * Math.sqrt(f) * (1 - 0.35 * f) + 0.02; Qp = [bx, -0.05, bz]; const dx = bx - hc, dz = bz - 0.0, dl = Math.hypot(dx, dz) || 1, px = -dz / dl, pz = dx / dl, side = (u, s, y) => [hc + dx * u + s * w * px * Math.sin(PI * Math.min(1, u * 0.95) ** 1.5) , y, dz * u + s * w * pz * Math.sin(PI * Math.min(1, u * 0.95) ** 1.5)]; a.push([hc + 0.05, -0.03, 0.03]); if (f > 0.02) { for (const u of [0.15, 0.4, 0.65, 0.88]) a.push(side(u, 1, 0.02 - 0.05 * u)); a.push(Qp); for (const u of [0.88, 0.65, 0.4, 0.15]) a.push(side(u, -1, -0.07 + 0.02 * u)); } else a.push([hc + 0.045, -0.045, -0.05], Qp, [hc - 0.045, -0.02, -0.05]); a.push(...seamTop(hc, 0)); }
      up.set(a, 4);
      /* lower thread: out of the case under its leaf spring, up to the last finished stitch */
      const done = !fresh && lp.stage !== 1, k1 = fresh ? 1 : done ? 0 : 1, sx = hc - k1 * SL + 0.07, b = [[-0.62, -0.62, HZ + 1.21], E0, [E0[0] + 0.03, -0.42, HZ + 1.56]];
      if (done && lp.stage === 2 && lp.f > 0.02) { const s1 = hc - SL + 0.07, zl = -0.195, u = clamp((Qp[0] - E0[0]) / ((s1 - E0[0]) || 1e-6), 0, 1), zline = E0[2] + (zl - E0[2]) * u; if (Qp[2] > zline - 0.02) b.push([Qp[0] + 0.02, -0.05, Qp[2] + 0.06]); b.push([s1 - 0.0, -0.03, zl]); b.push(...seamLow(hc, 1).slice(1)); } else b.push([sx + 0.02, -0.06, -0.24], ...seamLow(hc, k1));
      lo.set(b, 4);
    };
    api.set = set; return api;
  }
  const VIEWS = { all: { pos: [-25, -46.9, 15.9], tgt: [-0.5, 2.2, 6.05] }, near: { pos: [-5.2, -14.6, 1.6], tgt: [-0.35, -0.1, -1.35] } };
  D['lockstitch-hook'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx; st.view = st.view || 'all';
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); const row = L.h('div', 'lab-row is-wide', st.frame); st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row); st.cap1 = L.h('p', 'lab-cap', st.c1); const box = L.h('div', '', st.c1); st.v3 = L.h('div', '', box); st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        const seg = L.h('div', 'lab-seg', box); seg.setAttribute('role', 'radiogroup'); seg.setAttribute('aria-label', T('View of the machine', 'ミシンの表示')); seg.style.margin = '8px 4px 2px'; st.seg = seg;
        for (const [k, name] of [['all', T('whole machine', 'ミシン全体')], ['near', T('close-up of the hook', '釜の拡大')]]) { const b = L.h('button', '', seg, name); b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.k = k; b.addEventListener('click', () => { st.view = k; mark(); st.go?.(); }); }
        const mark = () => { for (const b of seg.children) b.setAttribute('aria-checked', String(b.dataset.k === st.view)); }; mark();
      }
      const th = v.th; st.p = v; st.th = th;
      L.setText(st.cap1, T(tx`A small sewing machine with its face plate off and its bed, foot and cloth cut through at the needle. The arm is shortened and the threads are drawn three times too thick. The pin on the crank runs in a level slot, so the needle bar rises and falls as a pure cosine. A groove in the cam behind it swings the take-up lever. The toothed belt runs from a pulley of 48 teeth to one of 24, so the hook turns twice for each stitch.`, tx`面板を外し、ベッド、押さえ、布を針の位置で切った、小型のミシンです。アームは短くしてあり、糸は実際の 3 倍の太さで描いています。クランクのピンは水平な溝の中を動くので、針棒は純粋な余弦で上下します。その後ろのカムの溝が、天びんを揺らします。歯付きベルトは 48 歯のプーリーから 24 歯のプーリーにかかっているので、釜は 1 針ごとに 2 回転します。`));
      L.setText(st.cap2, T(tx`Timing through one turn of the main shaft; heights in millimeters. The hook’s point meets the needle at \(205\)°, when the needle has risen about 1 mm from the bottom, and carries the loop until \(15\)° of the next turn. The take-up lever gives out thread while the loop grows and takes it back as the loop is cast off. The cloth moves only while the needle is out of it. Drag the gold point.`, tx`主軸 1 回転の間のタイミングで、高さの単位は mm です。剣先は、針が最下点から約 1 mm 上がった \(205\)° で針と出会い、次の回転の \(15\)° まで輪を運びます。天びんは、輪が大きくなる間は糸を繰り出し、輪が外れると糸を引き戻します。布が動くのは、針が布から抜けている間だけです。金色の点をドラッグしてください。`));
      const TU = (q) => takeUp(q) - takeUp(250) + 22, FD = (q) => -25 + 5 * feedProgress(q);
      st.g2.replaceChildren();
      const g = L.fig(st.g2, { x: [0, 360], y: [-38, 80], aspect: 1.05, maxH: 440, xlabel: T('main shaft angle (degrees)', '主軸の角度（度）'), ticksX: [0, 90, 180, 270, 360].map((q) => [q, String(q)]), ticksY: [[70, '48'], [22, '0'], [14, '14'], [0, '0'], [-10, '−10']] });
      g.rect(205, -36, 155, 116, { c: 'c2', fill: 'c2', fo: 0.06, nostroke: true, layer: 'under' }); g.rect(0, -36, 15, 116, { c: 'c2', fill: 'c2', fo: 0.06, nostroke: true, layer: 'under' });
      g.line(L.sample(0, 360, 160, (q) => TU(q)), { c: 'c1', w: 2.4 }); g.line(L.sample(0, 360, 160, (q) => needleTip(q)), { c: 'c2', w: 2.6 }); g.line(L.sample(0, 94.9, 90, FD), { c: 'c3', w: 2.4 }); g.line(L.sample(95, 360, 120, FD), { c: 'c3', w: 2.4 });
      g.rect(205, -35, 155, 4.5, { c: 'c2', fill: 'c2', fo: 0.75, nostroke: true, rx: 2 }); g.rect(0, -35, 15, 4.5, { c: 'c2', fill: 'c2', fo: 0.75, nostroke: true, rx: 2 });
      g.text(84, 74, T('take-up lever', '天びん'), { c: 'c1', small: true, layer: 'main' }); g.text(8, 3, T('cloth', '布'), { c: 'muted', small: true, anchor: 'start', layer: 'main' }); g.text(70, 11, T('needle point', '針先'), { c: 'c2', small: true, anchor: 'start', layer: 'main' }); g.text(150, -22, T('cloth fed', '布の送り'), { c: 'c3', small: true, layer: 'main' }); g.text(198, -34.5, T('loop on the hook', '釜に掛かった輪'), { c: 'c2', small: true, anchor: 'end', layer: 'main' });
      const ph = g.group('over'), pv = L.el('line', { y1: g.pad.t, y2: g.pad.t + g.ph, style: 'stroke:var(--lab-hl);stroke-width:1.4' }, ph), pd = [[TU, 'c1'], [needleTip, 'c2'], [FD, 'c3']].map(([f, c]) => ({ f, el: L.el('circle', { r: 4.2, class: 'lab-dot', style: `fill:var(--lab-${c})` }, ph) }));
      st.head = (q) => { pv.setAttribute('x1', g.X(q)); pv.setAttribute('x2', g.X(q)); for (const p of pd) { p.el.setAttribute('cx', g.X(q)); p.el.setAttribute('cy', g.Y(p.f(q))); } };
      g.handle(th, needleTip(th), { c: 'hl', axis: 'x', bounds: [0, 359, -38, 80], label: T('shaft angle', '主軸の角度'), onDrag: (x) => { if (st.p.run > 0) ctx.set('run', 0, true); ctx.set('th', clamp(Math.round(x / 5) * 5, 0, 355)); } });
      st.read = (q) => { const lp = loopPhase(q), stage = lp.stage === 1 ? T('the hook is carrying the loop round the bobbin', '釜が輪を運んでボビンの周りを回している') : lp.stage === 2 ? T('the take-up lever is pulling the loop tight', '天びんが輪を引き締めている') : needleInCloth(q) ? T('the needle is carrying thread down through the cloth', '針が糸を布の下へ運んでいる') : T('the needle is on its way down to the cloth', '針が布へ下りている'), h = needleTip(q);
        ctx.readout([
          { k: T('now', 'いま'), v: stage, tone: 'key' },
          { k: T('needle point', '針先'), v: tx`\(${fmt(Math.abs(h), 1)}\ \mathrm{mm}\ \text{${T(h < 0 ? 'below the top of the cloth' : 'above the cloth', h < 0 ? '布の表面より下' : '布の上')}}\)` },
          { k: T('hook has turned, since it took the loop', '輪を取ってからの釜の回転'), v: lp.stage === 1 ? tx`\(${fmt(2 * mod(q - 205, 360), 0)}^\circ\)` : T('no loop on it', '輪なし') },
          { k: T('take-up lever, above its lowest point', '天びんの高さ（最下点から）'), v: tx`\(${fmt(takeUp(q) - takeUp(250), 0)}\ \mathrm{mm}\)` },
          { k: T('cloth fed, of one stitch', '布の送り（1 針に対する割合）'), v: tx`\(${fmt(100 * feedProgress(q), 0)}\ \%\)` },
        ], T('The trick is that the bobbin case is not fixed to anything: it floats in the hook, held from turning by a finger, so a loop of thread can pass all the way round it. A needle with its eye at the point makes that possible.', '工夫は、ボビンケースがどこにも固定されていないことにあります。ケースは釜の中に浮いていて、回り止めの突起で回転だけが止められているので、糸の輪がその周りを完全に一周できます。先端に穴のある針が、これを可能にしています。')); };
      const now = st.sw && st.p.run > 0 && !st.calm ? st.run : th; st.head(now); st.read(now);
      const phone = (ctx.host.clientWidth || 900) < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 1.3 : 1.22, maxH: 660, camera: VIEWS.all.pos, target: VIEWS.all.tgt, fov: 25, minDistance: 8, scale: 14, keyDir: [-0.35, -0.95, 0.95],
        label: T('3D sewing machine, cut open to show the needle, rotary hook, bobbin and take-up lever forming a lockstitch. Drag to rotate.', '本縫いを作る針、回転釜、ボビン、天びんが見えるように切り開いたミシンの 3D 表示。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; S.backdrop(); st.calm = S.reduced(); st.sw = buildSewing(S); st.run = st.th; st.sw.set(st.th);
          const lab = (t, p, to, set, o = {}) => ({ set, item: S.label(t, p, { small: true, to, ...o }) });
          st.labs = [lab(T('take-up lever', '天びん'), [4.3, -3, 14.9], [EX + 0.1, -1.2, 11.75], 'all'), lab(T('crank in a slot', '溝の中のクランク'), [-5.2, -2, 14.9], [-1.3, 0.4, ZS + 0.9], 'all', { align: 'end' }), lab(T('tension discs', '糸調子皿'), [4.9, -1, 9.4], [3.5, -0.9, 8.1], 'all'), lab(T('needle', '針'), [2.3, 0, 2.6], [0.06, 0, 1.5], 'all'), lab(T('hook', '釜'), [4.4, 0, -2.6], [1.62, 0.1, -2.6], 'all'), lab(T('bobbin', 'ボビン'), [4.4, 0, -4.2], [0.5, -0.9, -2.6], 'all'), lab(T('belt, 48 to 24 teeth', 'ベルト（48 歯と 24 歯）'), [-5.6, D2, 4.6], [-1.6, D2, 5.4], 'all', { align: 'end' }),
            lab(T('needle', '針'), [1.7, 0, 1.05], [0.05, 0, 0.75], 'near'), lab(T('presser foot', '押さえ'), [-2.7, 0, 1.5], [-1.2, 0, 0.55], 'near', { align: 'end' }), lab(T('hook', '釜'), [2.35, 0, -1.2], [1.6, 0.1, -1.75], 'near'), lab(T('bobbin thread', '下糸のボビン'), [2.3, -0.9, -3.3], [0.62, -0.9, -2.5], 'near'), lab(T('bobbin case', 'ボビンケース'), [-2.5, -1, -3.5], [-0.9, -1.05, -2.75], 'near', { align: 'end' }), lab(T('feed teeth', '送り歯'), [-2.6, 0, -1.05], [-1.7, 0.02, -0.3], 'near', { align: 'end' })];
          const sync = () => st.labs[0].item.point(st.sw.mid); sync(); const show = () => { for (const l of st.labs) l.item.show(l.set === st.view); S.invalidate(); };
          st.go = (snap) => { const q = VIEWS[st.view], k = phone && st.view === 'near' ? 1.12 : 1, to = q.pos.map((c, i) => q.tgt[i] + (c - q.tgt[i]) * k); show(); if (snap || S.reduced()) { S.look(to, q.tgt, true); return; } st.fly = { t: 0, p0: S.camera.position.toArray(), g0: S.controls.target.toArray(), p1: to, g1: q.tgt }; S.invalidate(); };
          st.go(true); let since = 0;
          S.animate((dt) => {
            const h = Math.min(0.05, dt || 0.016); let more = false;
            if (st.fly) { const f = st.fly; f.t = Math.min(1, f.t + h / 0.9); const u = smooth(0, 1, f.t), mix = (a, b) => a.map((c, i) => c + (b[i] - c) * u), p = mix(f.p0, f.p1), q = mix(f.g0, f.g1); S.look(p, q, f.t >= 1); if (f.t >= 1) st.fly = null; more = true; }
            if (!S.reduced() && st.p.run > 0) { st.run = mod(st.run + h * 48, 360); st.sw.set(st.run); sync(); st.head(st.run); since += h; if (since > 0.25) { since = 0; st.read(st.run); } more = true; }
            return more;
          });
        },
        update(S) { if (!(st.p.run > 0) || S.reduced() || st.was !== st.th) { st.run = st.th; st.sw.set(st.th); st.labs[0].item.point(st.sw.mid); st.head(st.th); st.read(st.th); } st.was = st.th; S.invalidate(); },
        fallback() { st.flat = true; st.seg.style.display = 'none'; st.v3.replaceChildren(); const f2 = L.fig(st.v3, { x: [-4, 4], y: [-4.6, 3.4], equal: true, maxH: 340, axes: false, grid: false }), z = needleTip(th) / 10, a = rad(hookAngle(th)); f2.rect(-4, -CLT, 8, CLT, { c: 'ink', fill: 'grid', fo: 0.8, w: 1 }); f2.seg([0, z], [0, z + 3], { c: 'ink', w: 3 }); f2.line(L.seq(60, (i) => { const q = a + (i / 59) * rad(292); return [HR * Math.cos(q), HZ + HR * Math.sin(q)]; }), { c: 'ink', w: 4 }); f2.dot(HR * Math.cos(a), HZ + HR * Math.sin(a), { c: 'hl', r: 5 }); f2.circle(0, HZ, 1.25, { c: 'ink', fill: 'none', w: 2 }); f2.circle(0, HZ, 0.95, { c: 'c1', fill: 'c1', fo: 0.5 }); },
      });
    },
  };

  /* ================= 2. where the threads lock ================= */
  D['stitch-tension'] = {
    render(ctx, v) {
      const dp = knotDepth(v.tu, v.tb), use = threadUse(v.ls, v.t, dp), n = 6;
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`A seam cut lengthways, \(${fmt(v.t, 1)}\) mm thick, with a stitch every \(${fmt(v.ls, 1)}\) mm. At each hole the upper thread (red) dips in, loops round the lower thread (blue) and comes back out. The two threads pull against each other, and the crossing settles where their pulls balance. With equal tension it lies hidden in the middle of the cloth. Drag the gold point up or down to change the balance.`, tx`縫い目を縦に切った断面で、厚さは \(${fmt(v.t, 1)}\) mm、\(${fmt(v.ls, 1)}\) mm ごとに 1 針です。それぞれの穴で、上糸（赤）が入り込み、下糸（青）に引っ掛かって、再び出てきます。二本の糸は互いに引き合い、交わる点は、引く力がつり合うところに落ち着きます。張力が等しければ、布の中央に隠れます。金色の点を上下にドラッグして、つり合いを変えてください。`));
      const W = n * v.ls, a = L.fig(c1, { x: [-v.ls * 0.5, W + v.ls * 0.5], y: [-v.t * 1.6, v.t * 0.9], aspect: 0.5, maxH: 300, axes: false, grid: false });
      const zk = -v.t * dp, sx = Math.abs(a.X(1) - a.X(0)), sy = Math.abs(a.Y(1) - a.Y(0)), hx = 5 / sx, hy = 5 / sy, xa = -v.ls * 0.5, xb = W + v.ls * 0.5, yT = 3 / sy, yB = -v.t - 3 / sy;
      a.rect(xa, -v.t / 2, xb - xa, v.t / 2, { c: 'muted', fill: 'c3', fo: 0.16, w: 0.8 }); a.rect(xa, -v.t, xb - xa, v.t / 2, { c: 'muted', fill: 'c3', fo: 0.3, w: 0.8 });
      { const m = Math.min(46, Math.round(((xb - xa) * sx) / 9)); for (const [y0, op] of [[-v.t / 4, 0.32], [(-3 * v.t) / 4, 0.42]]) for (let i = 0; i < m; i++) L.el('circle', { cx: a.X(xa + ((i + 0.5) * (xb - xa)) / m), cy: a.Y(y0) + (i % 2 ? -4 : 4), r: 3, style: `fill:var(--lab-c3);fill-opacity:${op};stroke:var(--lab-c3);stroke-opacity:0.45;stroke-width:0.7` }, a.layers.main); }        // the yarns that run across the seam, cut through
      // each thread runs along its own face, dips into the hole and turns round the other at the crossing, like two links of a chain
      const dip = (x, y0, dir) => { const yb = dir < 0 ? Math.min(y0, zk) : Math.max(y0, zk), flat = Math.abs(yb - y0) < 3 * hy, turn = L.seq(13, (i) => { const q = (i / 12) * PI; return [x - hx * Math.cos(q), yb + dir * hy * Math.sin(q)]; }), rnd = (sg) => L.seq(7, (i) => { const q = ((sg < 0 ? i : 6 - i) / 6) * (PI / 2); return [x + sg * (hx + 1.6 * hx * (1 - Math.sin(q))), y0 + dir * 1.6 * hy * (1 - Math.cos(q))]; }); return flat ? [[x - 3 * hx, y0], [x, y0 + dir * hy * 0.8], [x + 3 * hx, y0]] : [...rnd(-1), ...turn, ...rnd(1)]; };
      const holes = L.seq(n + 1, (k) => k * v.ls), up = [[xa, yT], ...holes.flatMap((x) => dip(x, yT, -1)), [xb, yT]], lo = [[xa, yB], ...holes.flatMap((x) => dip(x, yB, 1)), [xb, yB]];
      a.line(up, { c: 'c2', w: 4.6 }); a.line(lo, { c: 'plate', w: 6.4 }); a.line(lo, { c: 'c1', w: 4.6 });
      for (const x of holes) { const q = dip(x, yT, -1), m = q.length; if (m > 3) { const half = q.slice(Math.floor(m / 2), Math.floor(m / 2) + 8); a.line(half, { c: 'c2', w: 4.6 }); } }
      a.handle(3 * v.ls, zk, { c: 'hl', axis: 'y', bounds: [0, W, -v.t * 1.15, v.t * 0.15], label: T('where the threads lock', '糸が交わる位置'), onDrag: (x, y) => { const want = clamp(-y / v.t, -0.15, 1.15), r = (want - 0.5) / 1.5, tb = v.tb, tu = clamp((tb * (1 - r)) / (1 + r), 0.2, 3); ctx.set('tu', Math.round(tu * 20) / 20); } });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Thread used in each meter of seam against the length of the stitch, for this thickness of cloth. Each stitch uses one stitch length along the surface plus the trip down to the crossing and back. Short stitches in thick cloth spend most of their thread going in and out. The two threads share the total according to where the crossing lies.`, tx`この厚さの布で、縫い目 1 m あたりに使う糸の長さを、1 針の長さに対して描いています。1 針ごとに、表面に沿った 1 針分の長さと、交わる点まで下りて戻る分を使います。厚い布を細かく縫うと、糸のほとんどが出入りに使われます。二本の糸は、交わる点の位置に応じて、合計を分け合います。`));
      const ymax = Math.max(2, Math.ceil(2 * (1 + 2 * v.t * Math.max(dp, 1 - dp))) / 2) * 1.08, b = L.fig(c2, { x: [1, 6], y: [0.8, ymax], aspect: 0.6, maxH: 300, xlabel: T('stitch length (mm)', '1 針の長さ（mm）'), ylabel: T('thread per meter of seam (m)', '縫い目 1 m あたりの糸（m）') });
      b.line(L.sample(1, 6, 90, (q) => threadUse(q, v.t, dp).top / q), { c: 'c2', w: 6 }); b.line(L.sample(1, 6, 90, (q) => threadUse(q, v.t, dp).bob / q), { c: 'c1', w: 2.4 }); b.seg([v.ls, 0.8], [v.ls, Math.max(use.top, use.bob) / v.ls], { c: 'hl', w: 1.4, dash: '4 4' }); b.dot(v.ls, use.top / v.ls, { c: 'c2', r: 6 }); b.dot(v.ls, use.bob / v.ls, { c: 'c1', r: 4 });
      L.legend(ctx.host, [{ c: 'c2', label: T('upper thread', '上糸') }, { c: 'c1', label: T('lower thread', '下糸') }, { c: 'c3', label: T('two layers of cloth', '二枚の布') }]);
      ctx.readout([
        { k: T('threads lock at', '糸が交わる位置'), v: dp <= 0.02 ? T('on the top surface', '上の表面') : dp >= 0.98 ? T('on the underside', '裏側の表面') : tx`\(${fmt(dp * 100, 0)}\ \%\ \text{${T('of the way down', '（上からの深さ）')}}\)`, tone: dp < 0.2 || dp > 0.8 ? 'warn' : 'good' },
        { k: T('upper thread per stitch', '1 針あたりの上糸'), v: tx`\(${fmt(use.top, 2)}\ \mathrm{mm}\)` },
        { k: T('lower thread per stitch', '1 針あたりの下糸'), v: tx`\(${fmt(use.bob, 2)}\ \mathrm{mm}\)` },
        { k: T('thread in a meter of seam', '縫い目 1 m の糸'), v: tx`\(${fmt((use.top + use.bob) / v.ls, 2)}\ \mathrm{m}\)`, tone: 'key' },
        { k: T('stitches in a meter', '1 m あたりの針数'), v: tx`\(${fmt(1000 / v.ls, 0)}\)` },
      ], T(dp < 0.2 ? 'The upper thread is too tight: it lies straight along the top and drags the lower thread up into view.' : dp > 0.8 ? 'The upper thread is too slack: it is pulled through to the underside, where it shows as loops.' : 'Balanced. Each surface shows only its own thread, and a pull on the seam is shared by both.', dp < 0.2 ? '上糸が強すぎます。上糸は表面にまっすぐ横たわり、下糸を見える位置まで引き上げます。' : dp > 0.8 ? '上糸が弱すぎます。上糸は裏側まで引き出され、輪になって見えます。' : 'つり合っています。それぞれの面には、その面の糸だけが見え、縫い目を引く力は両方の糸が分け合います。'));
    },
  };

  /* ================= 3. speed ================= */
  D['needle-speed'] = {
    render(ctx, v) {
      const pk = needlePeak(v.spm, v.stroke), r = v.stroke / 2, l = 45, seam = (v.spm * v.ls) / 1000, passes = eyePasses(60, v.ls, 1, 0.5);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Speed of the needle through one stitch, at \(${fmt(v.spm, 0)}\) stitches a minute with a stroke of \(${fmt(v.stroke, 0)}\) mm. The needle bar is driven by a crank and a short rod, so it stops at the top and the bottom and is fastest in between, as it passes through the cloth. The dots mark the two greatest speeds.`, tx`毎分 \(${fmt(v.spm, 0)}\) 針、行程 \(${fmt(v.stroke, 0)}\) mm のときの、1 針の間の針の速さです。針棒は、クランクと短い棒で動かされるので、上端と下端で止まり、その間、布を通るときに最も速くなります。点は、速さが最大になる二か所です。`));
      const a = L.fig(c1, { x: [0, 360], y: [-pk.v * 1.2, pk.v * 1.2], aspect: 0.7, maxH: 350, xlabel: T('main shaft angle (degrees)', '主軸の角度（度）'), ylabel: T('needle speed (m/s)', '針の速さ（m/s）'), ticksX: [0, 90, 180, 270, 360].map((q) => [q, String(q)]) });
      a.hline(0, { c: 'muted' }); a.line(L.sample(0, 360, 180, (q) => (sliderCrank(q, r / 1000, l / 1000).v * pk.w)), { c: 'c1', w: 2.8 }); { let best = 0; for (let q = 0; q <= 180; q += 0.5) if (Math.abs(sliderCrank(q, r / 1000, l / 1000).v) > Math.abs(sliderCrank(best, r / 1000, l / 1000).v)) best = q; for (const s of [1, -1]) a.dot(s > 0 ? best : 360 - best, -s * pk.v, { c: 'c1', r: 5 }); a.text(100, pk.v * 0.13, T('down', '下降'), { c: 'muted', small: true }); a.text(250, -pk.v * 0.16, T('up', '上昇'), { c: 'muted', small: true }); }
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Greatest acceleration of the needle bar against the stitching rate, in multiples of gravity, for this stroke (blue) and for strokes 6 mm shorter and longer. It rises with the square of the rate. A domestic machine runs at about 800 stitches a minute and an industrial one at 5000, where every moving part must be light, balanced and oiled. Drag the gold point.`, tx`針棒の最大の加速度を、毎分の針数に対して、重力の倍数で描いています。青はこの行程、灰色は 6 mm 短い行程と長い行程です。加速度は、針数の 2 乗で増えます。家庭用のミシンは毎分約 800 針、工業用は 5000 針で動き、後者では、動く部品はすべて、軽く、つり合いが取れ、油が差されていなければなりません。金色の点をドラッグしてください。`));
      const b = L.fig(c2, { x: [0, 6000], y: [0, 600], aspect: 0.7, maxH: 350, xlabel: T('stitches a minute', '毎分の針数'), ylabel: T('peak acceleration (× gravity)', '最大加速度（重力の倍数）') });
      [v.stroke - 6, v.stroke + 6].forEach((s) => b.line(L.sample(100, 6000, 60, (q) => needlePeak(q, s).a / 9.81), { c: 'muted', w: 1.3 })); b.line(L.sample(100, 6000, 60, (q) => needlePeak(q, v.stroke).a / 9.81), { c: 'c1', w: 2.8 });
      b.handle(v.spm, Math.min(600, pk.a / 9.81), { c: 'hl', axis: 'x', bounds: [100, 6000, 0, 600], label: T('stitches a minute', '毎分の針数'), onDrag: (x) => ctx.set('spm', clamp(Math.round(x / 100) * 100, 100, 6000)) });
      L.legend(ctx.host, [{ c: 'c1', label: T('this stroke', 'この行程') }, { c: 'muted', label: T('shorter and longer strokes', '短い行程と長い行程') }]);
      ctx.readout([
        { k: T('stitches a second', '毎秒の針数'), v: tx`\(${fmt(v.spm / 60, 1)}\)` },
        { k: T('fastest needle speed', '針の最大の速さ'), v: tx`\(${fmt(pk.v, 2)}\ \mathrm{m/s}\)`, tone: 'key' },
        { k: T('peak acceleration', '最大加速度'), v: tx`\(${fmt(pk.a / 9.81, 0)}\,g\)`, tone: pk.a / 9.81 > 300 ? 'warn' : undefined },
        { k: T('hook speed', '釜の回転数'), v: tx`\(${fmt(2 * v.spm, 0)}\ \mathrm{rpm}\)` },
        { k: T('seam sewn', '縫う速さ'), v: tx`\(${fmt(seam, 1)}\ \mathrm{m/min}\)`, tone: 'good' },
        { k: T('each bit of thread passes through the eye', '糸のそれぞれの部分が針穴を通る回数'), v: tx`\(${fmt(passes, 0)}\ \text{${T('times', '回')}}\)` },
      ], T('Thread is not laid down as it leaves the spool. Each stitch draws out a loop long enough to go round the bobbin and takes most of it back, so a given piece of thread saws to and fro through the eye of the needle dozens of times before it is sewn in.', '糸は、糸巻きを出た順にそのまま縫い込まれるわけではありません。1 針ごとに、ボビンの周りを回れる長さの輪が引き出され、そのほとんどが引き戻されます。そのため、糸のある部分は、縫い込まれるまでに、針穴を何十回も行き来します。'));
    },
  };
})();
