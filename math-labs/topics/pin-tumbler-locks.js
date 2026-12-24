'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  /* ---------------- models (no DOM) ----------------
   * A key cut of depth c (0 = shallowest) leaves the blade at height Z0 - STEP c under its pin. The key pin for code k
   * has length P0 + STEP k, with Z0 + P0 = plug radius, so its top sits STEP (k - c) from the shear line.
   * The plug turns only if every stack has a gap at the shear line: c equals the code, or the code plus a master wafer.
   * differs(n, d, macs): keys of n cuts, d depths, adjacent cuts differing by at most macs.
   * Picking: each pin hole is off the centre line by a small error. Under a light turning force the hole furthest
   * forward binds first; once that pin is set the plug turns to the next. Rotation = (clearance + lead) / radius.
   */
  const STEP = 0.381, RPLUG = 6.35, CODE = [3, 6, 2, 7, 4];
  const pinError = (code, cut) => STEP * (code - cut);                                                // mm above the shear line
  const opens = (cuts, code = CODE, wafers = []) => cuts.every((c, i) => c === code[i] || (wafers[i] > 0 && c === code[i] + wafers[i]));
  function differs(n, d, macs = d) { let row = new Array(d).fill(1); for (let i = 1; i < n; i++) { const nx = new Array(d).fill(0); for (let a = 0; a < d; a++) for (let b = Math.max(0, a - macs); b <= Math.min(d - 1, a + macs); b++) nx[a] += row[b]; row = nx; } return row.reduce((s, x) => s + x, 0); }
  const masterOpens = (k) => 2 ** k;
  function rng(seed) { let s = (seed * 2654435761) >>> 0; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function holes(n, tol, seed) { const r = rng(seed + 1), e = []; for (let i = 0; i < n; i++) e.push(tol * (2 * r() - 1)); const order = e.map((x, i) => i).sort((a, b) => e[b] - e[a]); return { e, order }; }
  function binding(n, tol, seed, clear = 20) { const h = holes(n, tol, seed), emax = h.e[h.order[0]], rot = []; for (let k = 0; k < n; k++) rot.push((clear + emax - h.e[h.order[k]]) / (RPLUG * 1000)); return { ...h, rot }; }   // rot in radians after k pins are set
  const M = { STEP, RPLUG, CODE, pinError, opens, differs, masterOpens, holes, binding };
  (window.LabModels = window.LabModels || {})['pin-tumbler-locks'] = M;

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
  /* ================= 1. the lock cut open (3D) =================
   * 1 unit = 10 mm; the key goes in along +y, the pins stand along +z, and the saw cut is the plane x = 0.
   * Sizes of a common house lock: plug 12.7 mm across, pins 2.9 mm at 3.96 mm centers, first cut 5.9 mm from the shoulder,
   * depths 0.381 mm apart, cutter with a 0.8 mm flat and sides 50 degrees from the vertical.
   */
  const RS = 0.635, YP = (i) => 0.587 + 0.3962 * i, zc = (c) => 0.36 - 0.0381 * c, lk = (k) => 0.275 + 0.0381 * k, DRV = 0.457, LK = 2.95, ZCAP = 1.84;
  function buildLock(S) {
    const K = tools(S), { TH, V, arc, circ, rrect, crease, extX, extY, extZ, lathe, latheY, cylX, cylY, cylZ, box, grid, hex, put, bake } = K, g = new TH.Group(), rot = new TH.Group(); g.add(rot);
    const saw = S.canvasTexture(256, 256, (u, w, x, y, z, i, j) => { const n = 214 + 30 * (S.noise.noise3(i * 0.045 + 0.25 * j, 0.35 * j - 0.02 * i, 2) - 0.5) + 16 * (S.noise.noise3(i * 0.9, j * 0.9, 5) - 0.5); return [n, n, n]; }, { linear: true }); saw.wrapT = TH.RepeatWrapping;
    const M = (c, r, o = {}) => S.mat(c, { metal: 1, rough: r, coat: 0, ...o }), nickel = M('#c3c6c8', 0.3), rawBrass = S.mat('#e0b45c', { metal: 0.45, rough: 0.5, coat: 0, roughMap: saw }), paleCut = S.mat('#d9dcdc', { metal: 0.45, rough: 0.5, coat: 0, roughMap: saw }), bore = M('#7d642f', 0.5), boreP = M('#85868a', 0.5), brassPin = S.mat('#f0c766', { metal: 0.8, rough: 0.2, coat: 0.2 }), steel = M('#dfe3e7', 0.18), silver = S.mat('#ece8dc', { metal: 0.8, rough: 0.27, coat: 0 }), red = S.mat('#c23f28', { metal: 0.75, rough: 0.26, coat: 0.3 }), dark = S.mat('#1d1e22', { rough: 0.8, coat: 0 });
    const uvFace = (geo) => { const p = geo.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[2 * i] = p.getY(i) * 0.5; uv[2 * i + 1] = p.getZ(i) * 0.5; } geo.setAttribute('uv', new TH.BufferAttribute(uv, 2)); return geo; };
    const cyc = new TH.Matrix4().makeBasis(V(0, 1, 0), V(0, 0, 1), V(1, 0, 0)), faceX = (pts, holes = []) => uvFace(new TH.ShapeGeometry(K.shape(pts, holes)).applyMatrix4(cyc)), rc = (y0, z0, y1, z1) => [[y0, z0], [y1, z0], [y1, z1], [y0, z1]];
    const halfBore = (r, y, z0, z1) => grid(24, 1, (i, j) => { const a = PI / 2 + (PI * i) / 24; return [r * Math.cos(a), y + r * Math.sin(a), j ? z1 : z0]; });
    /* ---- shell: the far half, its cut face and the drilled chambers ---- */
    const shell = new TH.Group(); g.add(shell); const RO = 0.93, TW = 0.46, ZT = 1.96, RC = 0.151, th0 = Math.acos(-TW / RO);
    const tower = [[0, ZT], [-TW + 0.16, ZT], ...arc(-TW + 0.16, ZT - 0.16, 0.16, PI / 2, PI, 8), [-TW, RO * Math.sin(th0)]], low = arc(0, 0, RO, th0, 1.5 * PI, 48).slice(1), back = arc(0, 0, RS + 0.004, 1.5 * PI, PI / 2, 56);
    put(shell, extY([...tower, ...low, ...back], 0.16, LK), nickel); put(shell, extY([...arc(0, 0, 1.08, PI / 2, 1.5 * PI, 64), ...arc(0, 0, RS + 0.004, 1.5 * PI, PI / 2, 56)], 0, 0.165, [], 0.012), nickel);
    { const e = [0.0, ...[0, 1, 2, 3, 4].flatMap((i) => [YP(i) - RC, YP(i) + RC]), LK]; for (let j = 0; j < e.length; j += 2) { const top = j === 0 ? [[0, RS + 0.004], [e[1], RS + 0.004], [e[1], ZT], [0.16, ZT], [0.16, 1.08], [0, 1.08]] : rc(e[j], RS + 0.004, e[j + 1], ZT); put(shell, faceX(top).translate(0.002, 0, 0), rawBrass); } put(shell, faceX([[0, -1.08], [0.165, -1.08], [0.165, -RO], [LK, -RO], [LK, -RS - 0.004], [0, -RS - 0.004]]).translate(0.002, 0, 0), rawBrass); }
    for (let i = 0; i < 5; i++) { put(shell, halfBore(RC, YP(i), RS, ZT), bore); put(shell, cylZ(0.147, ZCAP, ZT + 0.004, 0, YP(i), 32), rawBrass); }                                                // chambers, closed by pressed-in caps
    bake(shell);
    /* ---- plug: the far half, with the keyway along it ---- */
    const plug = new TH.Group(); rot.add(plug); const KW = 0.115, K0 = -0.505, K1 = 0.4;
    put(plug, extY([[0, RS], ...arc(0, 0, RS, PI / 2, 1.5 * PI, 72), [0, K0], [-KW, K0], [-KW, -0.37], [-KW + 0.055, -0.36], [-KW + 0.055, -0.27], [-KW, -0.26], [-KW, K1], [0, K1]], 0, LK + 0.02), paleCut);
    { const e = [0, ...[0, 1, 2, 3, 4].flatMap((i) => [YP(i) - RC, YP(i) + RC]), LK + 0.02]; for (let j = 0; j < e.length; j += 2) put(plug, faceX(rc(e[j], K1, e[j + 1], RS)).translate(0.003, 0, 0), paleCut); put(plug, faceX(rc(0, -RS, LK + 0.02, K0)).translate(0.003, 0, 0), paleCut); for (let i = 0; i < 5; i++) { put(plug, halfBore(RC, YP(i), K1, RS + 0.001), boreP); put(plug, box(-0.004, YP(i) - RC, K1 + 0.002, 0.0015, YP(i) + RC, RS - 0.002), dark); } }
    put(plug, latheY([[0, LK + 0.02], [0.6, LK + 0.02], [0.6, LK + 0.2], [0.56, LK + 0.24], [0, LK + 0.24]], 56), nickel); for (let k = 0; k < 40; k++) { const a = (k / 40) * TAU; put(plug, box(0.59, LK + 0.05, -0.014, 0.617, LK + 0.19, 0.014).rotateY(a), nickel); }                      // screwed cap
    put(plug, extY(rrect(-0.07, -0.26, 0.07, 0.26, 0.05, 5), LK + 0.2, LK + 1.0, [], 0.015), steel); for (const s of [-1, 1]) put(plug, cylY(0.09, LK + 0.23, LK + 0.28, s * 0.36, 0, 24), steel);                                                                                             // tailpiece that works the bolt
    bake(plug);
    /* ---- pins and springs ---- */
    const keyPins = [], drivers = [], springs = [], RP = 0.146;
    for (let i = 0; i < 5; i++) {
      const l = lk(CODE[i]), kp = new TH.Group(); K.solid(put(kp, lathe([[0, 0], [0.03, 0.002], [0.05, 0.012], [RP - 0.008, 0.098], [RP, 0.112], [RP, l - 0.016], [RP - 0.012, l - 0.003], [RP - 0.03, l], [0, l]], 48), brassPin)); kp.position.y = YP(i); rot.add(kp); keyPins.push(kp);
      const dp = new TH.Group(); K.solid(put(dp, lathe([[0, 0], [RP - 0.03, 0], [RP - 0.012, 0.003], [RP, 0.016], [RP, DRV - 0.09], [RP - 0.02, DRV - 0.07], [0.09, DRV - 0.06], [0.085, DRV], [0, DRV]], 48), red)); dp.position.y = YP(i); g.add(dp); drivers.push(dp);
      const n = 260, R = 0.108, pos = (u, h) => V(R * Math.cos(u * TAU * 8), R * Math.sin(u * TAU * 8), 0.018 + (h - 0.036) * (u < 0.06 ? u * 0.3 : u > 0.94 ? 1 - (1 - u) * 0.3 : 0.018 + ((u - 0.06) / 0.88) * 0.964)), wire = (h) => { const pts = []; for (let q = 0; q <= n; q++) pts.push(pos(q / n, h)); return new TH.TubeGeometry(new TH.CatmullRomCurve3(pts), 420, 0.016, 7); };
      const sp = K.solid(new TH.Mesh(wire(0.7), steel)); sp.position.y = YP(i); g.add(sp); springs.push({ m: sp, h: -1, fit(h) { if (Math.abs(h - this.h) < 1e-6) return; this.h = h; sp.geometry.dispose(); sp.geometry = wire(h); } });
    }
    /* ---- key ---- */
    const key = new TH.Group(); rot.add(key); { const neck = 0.46, o = extX([[0, -0.5], [0, neck], [-0.14, neck], [-0.34, 0.56], [-0.6, 0.8], ...arc(-1.42, 0, 1.12, 0.79, TAU - 0.79, 64), [-0.6, -0.82], [-0.34, -0.58], [-0.14, -0.5]], -0.1, 0.1, [rrect(-2.2, -0.34, -1.86, 0.34, 0.16, 8)], 0.028); put(key, o, silver); put(key, extX(arc(-1.33, 0, 0.72, 0.62, TAU - 0.62, 48).concat([[-0.62, -0.3], [-0.62, 0.3]]), -0.114, 0.114, [rrect(-1.99, -0.46, -1.72, 0.46, 0.1, 6)], 0.012), silver); bake(key); }
    let blade = null; const top = K1 - 0.012, bot = -0.49, tip = YP(4) + 0.42;
    const bitting = (cuts) => { const f = 0.0395, tn = 1.19175, pts = [[0, top]], up = (y0, z0, dir) => [y0 + dir * (top - z0) * tn, top]; const a = zc(cuts[0]); pts.push(up(YP(0) - f, a, -1)); for (let i = 0; i < 5; i++) { const z = zc(cuts[i]); pts.push([YP(i) - f, z], [YP(i) + f, z]); if (i < 4) { const z2 = zc(cuts[i + 1]), y1 = YP(i) + f, y2 = YP(i + 1) - f, zm = (z + z2 + (y2 - y1) / tn) / 2, ym = y1 + (zm - z) * tn; if (zm > Math.max(z, z2) + 1e-6) { if (zm <= top) pts.push([ym, zm]); else pts.push([y1 + (top - z) * tn, top], [y2 - (top - z2) * tn, top]); } } } const l = zc(cuts[4]); pts.push([YP(4) + f + Math.min(0.14, 0.14), Math.min(top, l + 0.14 / tn)], [tip - 0.03, -0.14], [tip, -0.2]); return pts; };           // the profile a cutter leaves: flats joined by 50 degree sides
    const setKey = (cuts) => { if (blade) { key.remove(blade); blade.traverse((o) => o.geometry?.dispose()); } const p = bitting(cuts), ys = [...new Set([...p.map((q) => q[0]), tip - 0.22])].sort((a, b) => a - b), topAt = (y) => { for (let i = 0; i + 1 < p.length; i++) if (y >= p[i][0] - 1e-9 && y <= p[i + 1][0] + 1e-9) { const w = p[i + 1][0] - p[i][0]; return w < 1e-9 ? p[i + 1][1] : p[i][1] + ((p[i + 1][1] - p[i][1]) * (y - p[i][0])) / w; } return p[p.length - 1][1]; }, botAt = (y) => bot + 0.2 * smooth(tip - 0.22, tip + 0.06, y) * 1.1;
      const t = 0.1, d = 0.05, sec = (y) => { const zt = topAt(y), zb = botAt(y), c = (z) => clamp(z, zb, zt - 0.002); return [[-t, zb], [t, zb], [t, c(-0.4)], [t - d, c(-0.38)], [t - d, c(-0.27)], [t, c(-0.25)], [t, c(-0.13)], [t - d * 0.6, c(-0.115)], [t - d * 0.6, c(-0.055)], [t, c(-0.04)], [t, zt], [-t, zt], [-t, c(-0.25)], [-t + d, c(-0.27)], [-t + d, c(-0.38)], [-t, c(-0.4)], [-t, zb]]; };
      const S0 = ys.map(sec), n = ys.length - 1, m = S0[0].length - 1; const body = grid(n, m, (i, j) => [S0[i][j][0], ys[i], S0[i][j][1]], 24); blade = new TH.Group(); put(blade, body, silver); put(blade, extY(S0[n].slice(0, -1).filter((q, i, a) => i === 0 || Math.hypot(q[0] - a[i - 1][0], q[1] - a[i - 1][1]) > 1e-4), tip - 0.002, tip), silver); bake(blade); key.add(blade); };
    /* ---- shear line and the marks at the joins ---- */
    S.lines([[[0.012, 0, RS + 0.002], [0.012, LK, RS + 0.002]]], { c: 'c2', opacity: 1, w: 2.6 }); const good = S.lines([], { c: 'c3', opacity: 1, w: 4.5 }), bad = S.lines([], { c: 'hl', opacity: 1, w: 5 });
    S.add(g);
    const set = (cuts, ang) => { const on = [], off = []; for (let i = 0; i < 5; i++) { const base = zc(cuts[i]), t = base + lk(CODE[i]); keyPins[i].position.z = base; drivers[i].position.z = t; springs[i].m.position.z = t + DRV - 0.06; springs[i].fit(ZCAP - t - DRV + 0.06); if (ang < 0.03) (cuts[i] === CODE[i] ? on : off).push([[0.158, YP(i) - 0.13, t], [0.158, YP(i) + 0.13, t]]); } good.update(on); bad.update(off); rot.rotation.y = ang; };
    return { set, setKey, rot };
  }
  D['lock-cutaway'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
      if (!st.frame || !st.frame.isConnected) { ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); const row = L.h('div', 'lab-row is-wide', st.frame); st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row); st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1); st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2); st.leg = L.h('div', '', st.frame); }
      const cuts = [v.c1, v.c2, v.c3, v.c4, v.c5], ok = opens(cuts), wrong = cuts.filter((c, i) => c !== CODE[i]).length; st.cuts = cuts; st.ok = ok;
      L.setText(st.cap1, T(tx`A pin-tumbler cylinder sawn in half along the key. The pale plug turns inside the fixed brass shell, except that five spring-loaded stacks of pins cross the line between them (red). Each stack is two pins, a brass key pin resting on the key and a red driver pin above it. The key lifts every stack by the depth of its cut; the plug is free only when all five joins lie exactly on the line. Gold ticks mark joins off the line, green ones joins on it.`, tx`鍵に沿って半分に切った、ピンタンブラー錠のシリンダーです。明るい色のプラグは、固定された真鍮の外筒の中で回りますが、ばねで押された 5 組のピンが、その境目（赤い線）をまたいでいます。それぞれの組は 2 本のピンで、鍵の上に載る真鍮のキーピンと、その上の赤いドライバーピンです。鍵は、刻みの深さに応じてそれぞれの組を持ち上げます。5 組の継ぎ目がすべて、ちょうど線の上に来たときだけ、プラグは自由に回ります。金色の印は線から外れた継ぎ目、緑の印は線の上にある継ぎ目です。`));
      L.setText(st.cap2, T(tx`Where the top of each key pin sits, measured from the line between plug and shell. A cut that is too shallow lifts the pin too far and the key pin itself blocks the line; too deep and the driver pin drops across it. Each step of depth is \(${STEP}\) mm. Drag the five points onto the line.`, tx`それぞれのキーピンの上端の位置を、プラグと外筒の境目を基準にして示しています。刻みが浅すぎるとピンが上がりすぎて、キーピン自身が境目をふさぎます。深すぎると、ドライバーピンが境目をまたいで下がります。深さの 1 段は \(${STEP}\) mm です。5 つの点を線の上までドラッグしてください。`));
      st.g2.replaceChildren();
      const g = L.fig(st.g2, { x: [0.4, 5.6], y: [-3, 3], aspect: 0.8, maxH: 400, xlabel: T('pin, counted from the front of the lock', '錠の手前から数えたピンの番号'), ylabel: T('join above the line (mm)', '継ぎ目の高さ（mm）'), ticksX: [1, 2, 3, 4, 5].map((q) => [q, String(q)]) });
      g.hline(0, { c: 'c2', w: 2 });
      cuts.forEach((c, i) => { const e = pinError(CODE[i], c); g.seg([i + 1, 0], [i + 1, clamp(e, -3, 3)], { c: e === 0 ? 'c3' : 'c1', w: 5 });
        g.handle(i + 1, clamp(e, -3, 3), { c: e === 0 ? 'c3' : 'hl', axis: 'y', bounds: [0.4, 5.6, -3, 3], label: T('cut ' + (i + 1), '刻み ' + (i + 1)), onDrag: (x, y) => ctx.set('c' + (i + 1), clamp(CODE[i] - Math.round(y / STEP), 0, 9)) }); });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c2', label: T('shear line', '境目（シアライン）') }, { c: 'c1', label: T('pin blocking the line', '境目をふさぐピン') }, { c: 'c3', label: T('pin clear', '通れるピン') }]);
      ctx.readout([
        { k: T('this key is cut', 'この鍵の刻み'), v: tx`\(${cuts.join('\\,')}\)` },
        { k: T('the lock is pinned for', 'この錠の設定'), v: tx`\(${CODE.join('\\,')}\)` },
        { k: T('stacks blocking the plug', 'プラグをふさいでいる組'), v: tx`\(${wrong}\)`, tone: wrong ? 'warn' : 'good' },
        { k: T('the plug', 'プラグ'), v: T(ok ? 'turns' : 'is held', ok ? '回る' : '回らない'), tone: 'key' },
        { k: T('keys this lock design could have', 'この設計で作れる鍵の数'), v: tx`\(10^{5}=100\,000\)` },
      ], T(ok ? 'Every join is on the line. The key pins turn with the plug and the driver pins stay behind in the shell.' : 'One wrong cut is enough. A stack off by a single step, 0.38 mm, holds the plug as firmly as one off by nine.', ok ? 'すべての継ぎ目が線の上にあります。キーピンはプラグと一緒に回り、ドライバーピンは外筒に残ります。' : '刻みが一つ違うだけで十分です。1 段、つまり 0.38 mm ずれた組は、9 段ずれた組と同じ強さでプラグを止めます。'));
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.78 : 0.74, maxH: 520, camera: [11.9, -6.0, 5.3], target: [0, 0.72, 0.3], fov: 21, keyDir: [1.0, -0.7, 1.1],
        label: T('3D pin-tumbler lock cut in half with its key. Drag to rotate.', '鍵を差した、半分に切ったピンタンブラー錠の 3D 表示。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; S.backdrop(); st.lk = buildLock(S); st.t = 0; st.last = '';
          for (const [t, p, to, o] of [[T('spring', 'ばね'), [0, 3.05, 1.78], [0.1, YP(4) + 0.02, 1.5]], [T('driver pin', 'ドライバーピン'), [0, 3.25, 1.3], [0.14, YP(4) + 0.03, 0.95]], [T('key pin', 'キーピン'), [0, 3.5, 0.84], [0.14, YP(4) + 0.03, 0.42]], [T('plug', 'プラグ'), [0, 3.3, -0.95], [0.01, 2.7, -0.565]], [T('shell', '外筒'), [0, 2.4, -1.45], [0.01, 1.75, -0.8]], [T('shear line', 'シアライン'), [0, -0.6, 1.5], [0.02, 0.3, RS + 0.002], { align: 'end' }]]) S.label(t, p, { small: true, to, ...o });
          const draw = (dt) => { const m = st.lk, c = st.cuts; st.t += dt; const key = c.join(''); if (key !== st.last) { m.setKey(c); st.last = key; st.t = 0; }
            const ph = (st.t % 6) / 6, push = smooth(0.12, 0.17, ph) * smooth(0.42, 0.36, ph) + smooth(0.5, 0.55, ph) * smooth(0.8, 0.74, ph), ang = S.reduced() ? 0 : st.ok ? 1.25 * smooth(0.14, 0.42, ph) * smooth(0.94, 0.62, ph) : 0.012 * push; m.set(c, ang); };
          st.draw = draw; draw(0);
          S.animate((dt) => { if (S.reduced()) return false; draw(Math.min(0.05, dt || 0.016)); return true; });
        },
        update(S) { st.draw(0); S.invalidate(); },
        fallback() { st.flat = true; st.v3.replaceChildren(); const f2 = L.fig(st.v3, { x: [-0.5, 3.5], y: [-1.1, 2.1], equal: true, maxH: 320, axes: false, grid: false }); f2.rect(0, -0.9, 3, 2.8, { c: 'ink', fill: 'grid', fo: 0.3, w: 1.4 }); f2.seg([0, 0.635], [3, 0.635], { c: 'c2', w: 2 }); cuts.forEach((c, i) => { const b = zc(c), t = b + lk(CODE[i]); f2.rect(YP(i) - 0.13, b, 0.26, t - b, { c: 'c1', fill: 'c1', fo: 0.5 }); f2.rect(YP(i) - 0.13, t, 0.26, 0.5, { c: 'c2', fill: 'c2', fo: 0.5 }); }); },
      });
    },
  };

  /* ================= 2. how many keys ================= */
  D['key-space'] = {
    render(ctx, v) {
      const all = v.d ** v.n, ok = differs(v.n, v.d, v.macs), mk = masterOpens(Math.min(v.mk, v.n));
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Number of different keys against number of pins, on a logarithmic scale, for \(${v.d}\) depths of cut. The gray line counts every combination. The blue one leaves out keys that cannot be cut, because a deep cut next to a shallow one would need a slope so steep that it cuts into its neighbor: here adjacent cuts may differ by at most \(${v.macs}\) steps. Drag the gold point.`, tx`ピンの数に対する、異なる鍵の数を、対数目盛りで描いています。刻みの深さは \(${v.d}\) 段です。灰色の線は、すべての組み合わせを数えています。青い線は、作れない鍵を除いたものです。深い刻みの隣に浅い刻みがあると、斜面が急になりすぎて、隣の刻みを削ってしまいます。ここでは、隣り合う刻みの差は最大 \(${v.macs}\) 段までです。金色の点をドラッグしてください。`));
      const a = L.fig(c1, { x: [2.5, 7.5], y: [1, 8], aspect: 0.7, maxH: 350, xlabel: T('number of pins', 'ピンの数'), ylabel: T('keys (power of ten)', '鍵の数（10 の何乗か）'), ticksX: [3, 4, 5, 6, 7].map((q) => [q, String(q)]) });
      a.line([3, 4, 5, 6, 7].map((n) => [n, Math.min(8, Math.log10(v.d ** n))]), { c: 'muted', w: 1.6 }); a.line([3, 4, 5, 6, 7].map((n) => [n, Math.min(8, Math.log10(differs(n, v.d, v.macs)))]), { c: 'c1', w: 2.8 });
      [3, 4, 5, 6, 7].forEach((n) => a.dot(n, Math.min(8, Math.log10(differs(n, v.d, v.macs))), { c: 'c1', r: 3.5 }));
      a.handle(v.n, Math.min(8, Math.log10(ok)), { c: 'hl', axis: 'x', bounds: [3, 7, 1, 8], label: T('number of pins', 'ピンの数'), onDrag: (x) => ctx.set('n', clamp(Math.round(x), 3, 7)) });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Master keying. To let a second key open the lock, a thin extra wafer is added to a stack, giving it two joins. Every stack treated this way doubles the number of different keys that open the door, whether or not anyone meant them to. The bars show how many keys open one lock with 0 to \(${v.n}\) stacks mastered.`, tx`マスターキーの仕組みです。別の鍵でも開くようにするには、ピンの組に薄い板を 1 枚足して、継ぎ目を二つにします。こうした組が一つ増えるたびに、意図したかどうかにかかわらず、その扉を開ける鍵の種類は 2 倍になります。棒は、0 組から \(${v.n}\) 組までをマスター化したときに、一つの錠を開ける鍵の数を示します。`));
      const b = L.fig(c2, { x: [0.3, v.n + 1.7], y: [0, 2 ** v.n * 1.16], aspect: 0.7, maxH: 350, xlabel: T('stacks with a master wafer', 'マスター用の板を入れた組の数'), ylabel: T('keys that open the lock', '錠を開ける鍵の数'), ticksX: Array.from({ length: v.n + 1 }, (_, i) => [i + 1, String(i)]) });
      for (let k = 0; k <= v.n; k++) b.rect(k + 0.65, 0, 0.7, 2 ** k, { c: k === Math.min(v.mk, v.n) ? 'hl' : 'c2', fill: k === Math.min(v.mk, v.n) ? 'hl' : 'c2', fo: 0.55 });
      for (let k = 0; k <= v.n; k++) b.text(k + 1, 2 ** k, String(2 ** k), { small: true, dy: -6, c: k === Math.min(v.mk, v.n) ? 'hl' : 'muted' });
      L.legend(ctx.host, [{ c: 'muted', label: T('every combination', 'すべての組み合わせ') }, { c: 'c1', label: T('keys that can be cut', '実際に作れる鍵') }, { c: 'c2', label: T('keys that open one lock', '一つの錠を開ける鍵') }]);
      ctx.readout([
        { k: T('every combination', 'すべての組み合わせ'), v: tx`\(${v.d}^{${v.n}}=${fmt(all, 0)}\)` },
        { k: T('keys that can be cut', '実際に作れる鍵'), v: tx`\(${fmt(ok, 0)}\ (${fmt((100 * ok) / all, 0)}\ \%)\)`, tone: 'key' },
        { k: T('keys that open this lock', 'この錠を開ける鍵'), v: tx`\(2^{${Math.min(v.mk, v.n)}}=${mk}\)`, tone: mk > 1 ? 'warn' : 'good' },
        { k: T('chance that a random key opens it', 'でたらめな鍵で開く確率'), v: tx`\(1\ \text{${T('in', '/')}}\ ${fmt(ok / mk, 0)}\)` },
        { k: T('trying one key every 5 s, half of them take', '5 秒に 1 本試すと、半数を試すのにかかる時間'), v: tx`\(${fmt((ok / mk / 2 * 5) / 3600, 1)}\ \mathrm{h}\)` },
      ], T('The count is large enough that nobody opens a lock by trying keys. Locks are defeated by going round the count, one pin at a time.', 'この数は十分大きく、鍵を次々に試して錠を開ける人はいません。錠は、この数を避けて、ピンを 1 本ずつ攻めることで破られます。'));
    },
  };

  /* ================= 3. why locks can be picked ================= */
  D['lock-picking'] = {
    render(ctx, v) {
      const n = 5, b = binding(n, v.tol, v.seed), k = Math.min(v.set, n), cur = k < n ? b.order[k] : -1;
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`How far each pin hole in this particular lock sits ahead of or behind the center line, in thousandths of a millimeter. No drill puts five holes exactly in a row. Turn the plug gently and only the hole furthest ahead pinches its pin (gold); the others stay loose. Push that pin up until its join reaches the line and the plug gives a little, moving on to pinch the next.`, tx`この錠のそれぞれのピン穴が、中心線よりどれだけ前または後ろにあるかを、1000 分の 1 ミリメートルで示しています。どんなドリルでも、5 つの穴を正確に一列には開けられません。プラグをそっと回すと、最も前にある穴だけがピンを挟み（金色）、ほかのピンは緩いままです。そのピンを継ぎ目が線に届くまで押し上げると、プラグが少し回り、次のピンを挟みます。`));
      const a = L.fig(c1, { x: [0, 6], y: [-v.tol * 1.2 - 5, v.tol * 1.2 + 5], aspect: 0.7, maxH: 350, xlabel: T('pin, counted from the front of the lock', '錠の手前から数えたピンの番号'), ylabel: T('hole ahead of center (μm)', '中心より前にある量（μm）'), ticksX: [1, 2, 3, 4, 5].map((q) => [q, String(q)]) });
      a.hline(0, { c: 'muted', dash: '4 4' }); b.e.forEach((e, i) => { const done = b.order.indexOf(i) < k; a.rect(i + 0.65, Math.min(0, e), 0.7, Math.abs(e), { c: i === cur ? 'hl' : done ? 'c3' : 'c1', fill: i === cur ? 'hl' : done ? 'c3' : 'c1', fo: 0.6 }); a.text(i + 1, e + (e >= 0 ? 1 : -1) * (v.tol * 0.12 + 2), String(b.order.indexOf(i) + 1), { small: true, anchor: 'middle' }); });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`How far the plug has turned after each pin is set, in degrees. The staircase is what the picker feels. Each step is a click. After the fifth the plug turns freely. The numbers above the bars on the left give the order in which this lock's pins must be set.`, tx`それぞれのピンを合わせた後に、プラグがどれだけ回ったかを示します。この階段が、ピッキングをする人の指に伝わる感触です。1 段ごとに、かちりと手応えがあります。5 本目の後、プラグは自由に回ります。左の棒の上の数字は、この錠のピンを合わせる順番です。`));
      const deg = b.rot.map((r) => (r * 180) / PI), ymax = Math.max(0.6, deg[n - 1] * 1.25), f = L.fig(c2, { x: [0, 5.6], y: [0, ymax], aspect: 0.7, maxH: 350, xlabel: T('pins set', '合わせたピンの数'), ylabel: T('plug has turned (degrees)', 'プラグの回転（度）'), ticksX: [0, 1, 2, 3, 4, 5].map((q) => [q, String(q)]) });
      const pts = []; for (let i = 0; i < n; i++) { pts.push([i, deg[i]], [i + 1, deg[i]]); } f.line(pts, { c: 'c1', w: 2.8 }); f.seg([5, deg[n - 1]], [5, ymax], { c: 'c3', w: 2.8 });
      f.handle(k, k < n ? deg[k] : ymax * 0.96, { c: 'hl', axis: 'x', bounds: [0, 5, 0, ymax], label: T('pins set', '合わせたピンの数'), onDrag: (x) => ctx.set('set', clamp(Math.round(x), 0, 5)) });
      L.legend(ctx.host, [{ c: 'hl', kind: 'dot', label: T('pin binding now', 'いま挟まれているピン') }, { c: 'c3', label: T('set; plug free', '合わせ済み、プラグが自由') }, { c: 'c1', label: T('still loose; rotation', 'まだ緩い、回転') }]);
      ctx.readout([
        { k: T('order in which the pins bind', 'ピンが挟まれる順番'), v: tx`\(${b.order.map((i) => i + 1).join('\\to')}\)`, tone: 'key' },
        { k: T('binding now', 'いま挟まれているピン'), v: cur >= 0 ? tx`\(${cur + 1}\)` : T('none: the lock is open', 'なし：錠は開いた'), tone: cur >= 0 ? undefined : 'good' },
        { k: T('plug has turned', 'プラグの回転'), v: k < n ? tx`\(${fmt(deg[k], 2)}^\circ\)` : T('freely', '自由に回る') },
        { k: T('keys to try if guessing', '当てずっぽうで試す鍵の数'), v: tx`\(10^{5}\)` },
        { k: T('pin positions to try when picking', 'ピッキングで試すピンの位置の数'), v: tx`\(\le 5\times10=50\)`, tone: 'warn' },
      ], T('Tolerances turn one hard problem into five easy ones. Tighter machining makes the steps smaller and harder to feel, and oddly shaped security pins give false steps, but neither removes them.', '加工の誤差が、一つの難しい問題を、五つの易しい問題に変えます。加工の精度を上げると段は小さく、感じ取りにくくなり、変わった形のセキュリティピンは偽の段を作りますが、どちらも段そのものはなくせません。'));
    },
  };
})();
