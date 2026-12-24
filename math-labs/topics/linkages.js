'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), rad = (d) => (d * PI) / 180, deg = (r) => (r * 180) / PI;

  /* ---------------- models (no DOM) ----------------
   * Four-bar linkage: fixed pivots O = (0,0) and Q = (d,0); crank OA of length a at angle th; coupler AB of length b;
   * rocker QB of length c. B is the intersection of the circle of radius b about A with the circle of radius c about Q
   * (the branch on the left of the line from A to Q). A point carried on the coupler sits p along AB and q to its left.
   * Grashof: the shortest link can turn fully relative to the others when shortest + longest <= sum of the other two.
   * Cam with a rise of h over an angle beta: displacement, and its first two derivatives with respect to cam angle,
   * for simple harmonic, cycloidal and constant-acceleration (parabolic) laws. Follower acceleration = s'' * omega^2.
   */
  function solve(a, b, c, d, th, br = 1) {
    const A = [a * Math.cos(th), a * Math.sin(th)], ex = d - A[0], ey = -A[1], Dq = Math.hypot(ex, ey); if (Dq > b + c + 1e-12 || Dq < Math.abs(b - c) - 1e-12 || Dq < 1e-12) return null;
    const al = Math.atan2(ey, ex), be = Math.acos(clamp((b * b + Dq * Dq - c * c) / (2 * b * Dq), -1, 1)), B = [A[0] + b * Math.cos(al + br * be), A[1] + b * Math.sin(al + br * be)];
    const mu = Math.acos(clamp((b * b + c * c - Dq * Dq) / (2 * b * c), -1, 1));
    return { A, B, phi: Math.atan2(B[1], B[0] - d), mu };
  }
  const couplerPoint = (s, p, q) => { const ux = s.B[0] - s.A[0], uy = s.B[1] - s.A[1], n = Math.hypot(ux, uy); return [s.A[0] + (p * ux - q * uy) / n, s.A[1] + (p * uy + q * ux) / n]; };
  function grashof(a, b, c, d) { const l = [a, b, c, d], s = Math.min(...l), g = Math.max(...l), ok = s + g <= l.reduce((x, y) => x + y, 0) - s - g + 1e-9; return { ok, type: !ok ? 3 : s === a ? 0 : s === d ? 1 : s === b ? 2 : 4 }; }
  function validRun(a, b, c, d, n = 720) { const v = []; for (let i = 0; i < n; i++) v.push(!!solve(a, b, c, d, (2 * PI * i) / n)); if (v.every(Boolean)) return { lo: 0, hi: 2 * PI, full: true }; let best = [0, 0], i0 = v.indexOf(false); for (let k = 0, run = 0, start = 0; k <= n; k++) { const i = (i0 + k) % n; if (v[i] && k < n) { if (!run) start = i0 + k; run++; } else { if (run - 1 > best[1] - best[0]) best = [start, start + run - 1]; run = 0; } }
    let lo = (2 * PI * best[0]) / n, hi = (2 * PI * best[1]) / n; const edge = (inside, outside) => { for (let k = 0; k < 40; k++) { const m = (inside + outside) / 2; if (solve(a, b, c, d, m)) inside = m; else outside = m; } return inside; }; lo = edge(lo, lo - (2 * PI) / n); hi = edge(hi, hi + (2 * PI) / n); return { lo, hi, full: false }; }
  const SL = [
    { en: 'Watt', ja: 'ワット', a: 2, b: 1, c: 2, d: Math.hypot(4, 1), p: 0.5, q: 0 },
    { en: 'Chebyshev', ja: 'チェビシェフ', a: 2.5, b: 1, c: 2.5, d: 2, p: 0.5, q: 0, br: -1 },
    { en: 'Hoeken', ja: 'ヘッケン', a: 1, b: 2.5, c: 2.5, d: 2, p: 5, q: 0 },
  ];
  function couplerCurve(m, n = 720) { const r = validRun(m.a, m.b, m.c, m.d), pts = []; for (let i = 0; i <= n; i++) { const th = r.lo + ((r.hi - r.lo) * i) / n, s = solve(m.a, m.b, m.c, m.d, th, m.br || 1); if (s) pts.push({ th, P: couplerPoint(s, m.p, m.q) }); } return { run: r, pts }; }
  function straightest(m, share = 1 / 3, n = 720) { const cc = couplerCurve(m, n).pts, w = Math.round(n * share); let best = null; const lim = cc.length - w - 1, closed = Math.hypot(cc[0].P[0] - cc[cc.length - 1].P[0], cc[0].P[1] - cc[cc.length - 1].P[1]) < 1e-6;
    for (let i = 0; i <= (closed ? cc.length - 2 : lim); i += 2) { const at = (k) => cc[closed ? (i + k) % (cc.length - 1) : i + k].P, p0 = at(0), p1 = at(w), ch = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]); if (ch < 1e-6) continue; let dev = 0; for (let k = 1; k < w; k++) { const q = at(k); dev = Math.max(dev, Math.abs((q[0] - p0[0]) * (p1[1] - p0[1]) - (q[1] - p0[1]) * (p1[0] - p0[0])) / ch); } if (!best || dev / ch < best.ratio) best = { i, w, ratio: dev / ch, dev, chord: ch, p0, p1, closed }; }
    return best; }
  const LAWS = [
    { en: 'simple harmonic', ja: '単弦運動', s: (u) => (1 - Math.cos(PI * u)) / 2, v: (u) => (PI / 2) * Math.sin(PI * u), a: (u) => ((PI * PI) / 2) * Math.cos(PI * u), peak: (PI * PI) / 2 },
    { en: 'cycloidal', ja: 'サイクロイド運動', s: (u) => u - Math.sin(2 * PI * u) / (2 * PI), v: (u) => 1 - Math.cos(2 * PI * u), a: (u) => 2 * PI * Math.sin(2 * PI * u), peak: 2 * PI },
    { en: 'constant acceleration', ja: '等加速度運動', s: (u) => (u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2), v: (u) => (u < 0.5 ? 4 * u : 4 * (1 - u)), a: (u) => (u < 0.5 ? 4 : -4), peak: 4 },
  ];
  function cam(thDeg, h, betaDeg, law) { const t = ((thDeg % 360) + 360) % 360, f = LAWS[law], b = rad(betaDeg); if (t < betaDeg) { const u = t / betaDeg; return { s: h * f.s(u), v: (h * f.v(u)) / b, a: (h * f.a(u)) / (b * b) }; } if (t <= 180) return { s: h, v: 0, a: 0 }; if (t < 180 + betaDeg) { const u = 1 - (t - 180) / betaDeg; return { s: h * f.s(u), v: (-h * f.v(u)) / b, a: (h * f.a(u)) / (b * b) }; } return { s: 0, v: 0, a: 0 }; }
  const peakAccel = (hMm, betaDeg, law, rpm) => ((LAWS[law].peak * hMm) / 1000 / rad(betaDeg) ** 2) * ((2 * PI * rpm) / 60) ** 2;
  const peakSpeed = (hMm, betaDeg, law, rpm) => (([PI / 2, 2, 2][law] * hMm) / 1000 / rad(betaDeg)) * ((2 * PI * rpm) / 60);
  const M = { solve, couplerPoint, grashof, validRun, SL, couplerCurve, straightest, LAWS, cam, peakAccel, peakSpeed };
  (window.LabModels = window.LabModels || {}).linkages = M;
  const TYPES = [['crank-rocker: the input turns fully, the output swings', 'てこクランク機構：入力は一回転し、出力は揺動する'], ['double crank: both turn fully', '両クランク機構：どちらも一回転する'], ['double rocker: only the coupler turns fully', '両てこ機構：一回転するのは連結棒だけ'], ['no link can turn fully', '一回転できるリンクはない'], ['rocker-crank: the input swings, the output can turn fully', 'てこクランク機構：入力は揺動し、出力は一回転できる']];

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
  /* ================= 1. the four-bar linkage (3D) =================
   * Inside the group the unit is 1 mm; the group is scaled so that the whole sweep of the linkage fills the frame.
   * Layers above the plate: crank 16 to 22, coupler 24 to 30, output bar 32 to 38. The crank stands on its bearing and the
   * output bar hangs from an arm at 44, so whatever the lengths and the angle no bar can strike another bar or a pivot.
   */
  function buildBars(S) {
    const K = tools(S), { TH, arc, circ, rrect, extZ, lathe, cylZ, hex, put, bake } = K, g = new TH.Group();
    const alloy = S.mat('#c3c7cc', { metal: 0.55, rough: 0.5, coat: 0 }), steel = S.mat('#dde1e5', { metal: 1, rough: 0.2, coat: 0 }), satin = S.mat('#b4bac0', { metal: 0.85, rough: 0.34, coat: 0 }), red = S.mat('#b8432a', { metal: 0.55, rough: 0.36, coat: 0.25 }), blue = S.mat('#2f63ad', { metal: 0.55, rough: 0.36, coat: 0.25 }), silver = S.mat('#e3e6e9', { metal: 0.75, rough: 0.3, coat: 0.1 }), brass = S.mat('#d1a24a', { metal: 1, rough: 0.24, coat: 0 }), dark = S.mat('#2c2f34', { metal: 0.5, rough: 0.5, coat: 0 }), rubber = S.mat('#222428', { rough: 0.85, coat: 0 }), lamp = S.mat('c2', { glow: 0.7 });
    const base = new TH.Group(), dyn = new TH.Group(), fixed = new TH.Group(), hang = new TH.Group(); g.add(base, dyn, fixed, hang); S.add(g);
    /* the dial round the driven pivot */
    const dial = (() => {
      const n = 1024, cv = document.createElement('canvas'); cv.width = cv.height = n; const c = cv.getContext('2d'), m = n / 2;
      c.fillStyle = '#f4f2ea'; c.fillRect(0, 0, n, n); c.translate(m, m); c.strokeStyle = c.fillStyle = '#2a2c30';
      for (let q = 0; q < 360; q += 5) { const a = -rad(q), big = q % 30 === 0, r0 = m * 0.965, r1 = m * (big ? 0.87 : 0.91); c.lineWidth = big ? 7 : 3.4; c.beginPath(); c.moveTo(r0 * Math.cos(a), r0 * Math.sin(a)); c.lineTo(r1 * Math.cos(a), r1 * Math.sin(a)); c.stroke(); }
      c.font = '600 74px Inter, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      for (const q of [0, 90, 180, 270]) { const a = -rad(q); c.fillText(String(q), m * 0.73 * Math.cos(a), m * 0.73 * Math.sin(a)); }
      const t = new TH.CanvasTexture(cv); t.colorSpace = TH.SRGBColorSpace; t.anisotropy = 8; return t;
    })();
    const RD = 34, dialM = new TH.Mesh(new TH.CircleGeometry(RD, 96), S.mat('#ffffff', { map: dial, rough: 0.6, coat: 0.2 })); dialM.position.z = 1.35; dialM.receiveShadow = true; g.add(dialM);
    put(fixed, lathe([[0, 0], [RD + 1.6, 0], [RD + 1.6, 1.2], [RD + 1, 1.9], [RD, 1.9], [RD, 1.3], [0, 1.3]], 96), satin);
    put(fixed, lathe([[0, 1.3], [13, 1.3], [13, 4], [12.4, 4.6], [9.4, 4.6], [9, 13.4], [8.4, 14], [0, 14]], 64), dark);
    put(fixed, cylZ(3, 14, 23, 0, 0, 32), steel); put(fixed, cylZ(5, 14, 16, 0, 0, 32), brass); put(fixed, cylZ(5.2, 22, 23.4, 0, 0, 40), steel);
    for (let k = 0; k < 3; k++) { const a = (k * TAU) / 3 + 0.5; put(fixed, cylZ(1.5, 4.5, 5.6, 11 * Math.cos(a), 11 * Math.sin(a), 20), steel); }
    bake(fixed);
    const RB = 9, HB = 4.2, bore = (x, y, r = HB) => circ(r, 28, x, y);
    const collar = (parent, x, y, z0, z1) => put(parent, extZ(circ(HB, 40, x, y), z0 - 0.35, z1 + 0.35, [circ(3.05, 32, x, y)], 0.2), brass);
    // a milled bar with round ends, a waist and a slot down the middle; its first pivot is at the origin
    const bar = (len, mat, z0, z1) => {
      const o = new TH.Group(), t = Math.asin(5.6 / RB), out = [...arc(0, 0, RB, t, TAU - t, 40), ...arc(len, 0, RB, PI + t, 3 * PI - t, 40)], holes = [bore(0, 0), bore(len, 0)];
      if (len > 52) holes.push([...arc(len - 18, 0, 2.4, -PI / 2, PI / 2, 10), ...arc(18, 0, 2.4, PI / 2, 1.5 * PI, 10)]);
      put(o, extZ(out, z0, z1, holes, 0.7), mat); collar(o, 0, 0, z0, z1); collar(o, len, 0, z0, z1); return bake(o);
    };
    const hull = (cs) => {
      const p = cs.flatMap(([x, y, r]) => circ(r, 72, x, y)).sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
      const half = (l) => { const h = []; for (const q of l) { while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], q) <= 1e-9) h.pop(); h.push(q); } h.pop(); return h; };
      return [...half(p), ...half([...p].reverse())];
    };
    // the coupler: one plate through both of its pins and the traced point, lightened where there is room
    const plate3 = (b, p, q) => {
      const o = new TH.Group(), la = Math.hypot(b - p, q), lb = Math.hypot(p, q), per = la + lb + b, inr = Math.abs(b * q) / per, inc = [(lb * b + b * p) / per, (b * q) / per], off = 10.5, holes = [bore(0, 0), bore(b, 0)], near = Math.min(la, lb) < 13;
      if (inr > off + 1.5) { const k = (inr - off) / inr; holes.push(hull([[0, 0], [b, 0], [p, q]].map(([x, y]) => [inc[0] + (x - inc[0]) * k, inc[1] + (y - inc[1]) * k, 2.6]))); }
      if (!near) holes.push(bore(p, q, 3.4));
      put(o, extZ(hull([[0, 0, RB], [b, 0, RB], [p, q, 7.4]]), 24, 30, holes, 0.7), blue); collar(o, 0, 0, 24, 30); collar(o, b, 0, 24, 30); if (!near) put(o, extZ(circ(3.35, 36, p, q), 23.7, 30.4, [circ(2.5, 30, p, q)], 0.2), brass);
      bake(o); const l = new TH.Mesh(new TH.SphereGeometry(2.6, 28, 16), lamp); l.scale.z = 0.62; l.position.set(p, q, 30.1); o.add(l); return o;
    };
    const pin = (z0, z1) => { const o = new TH.Group(); put(o, cylZ(3, z0, z1, 0, 0, 32), steel); put(o, lathe([[0, z0 - 1.5], [4.4, z0 - 1.5], [4.9, z0 - 1], [4.9, z0], [0, z0]], 40), steel); put(o, lathe([[0, z1 + 0.5], [2.2, z1 + 0.5], [2.4, z1 + 1.4], [4.4, z1 + 1.4], [4.9, z1 + 0.9], [4.9, z1], [0, z1]], 40), steel); return bake(o); };
    const pA = pin(15.9, 30.2), pB = pin(23.9, 38.2); g.add(pA, pB);
    const curve = S.lines([], { c: 'c2', opacity: 1, w: 3, add: false }); g.add(curve);
    const taps = new TH.InstancedMesh(new TH.CircleGeometry(2.6, 24), dark, 900); taps.frustumCulled = false; g.add(taps);
    let parts = null, key = '', view = null;
    const clear = (c) => { for (const m of [...c.children]) { m.traverse((o) => o.geometry && o.geometry.dispose()); c.remove(m); } };
    function build(q) {
      clear(dyn); clear(base); clear(hang);
      parts = { crank: bar(q.a, red, 16, 22), coup: plate3(q.b, q.p, q.q), rock: bar(q.c, silver, 32, 38) }; dyn.add(parts.crank, parts.coup, parts.rock);
      const X = [-RD, RD, q.d], Y = [-RD, RD, 0], r = validRun(q.a, q.b, q.c, q.d);
      for (let i = 0; i <= 180; i++) { const s = solve(q.a, q.b, q.c, q.d, r.lo + ((r.hi - r.lo) * i) / 180); if (s) for (const p of [s.A, s.B, couplerPoint(s, q.p, q.q)]) { X.push(p[0] - 12, p[0] + 12); Y.push(p[1] - 12, p[1] + 12); } }
      const x0 = Math.min(...X) - 12, x1 = Math.max(...X) + 12, y0 = Math.min(...Y, -44) - 22, y1 = Math.max(...Y) + 12, sc = Math.min(12.4 / (x1 - x0), 9.6 / (y1 - y0));
      g.scale.setScalar(sc); g.position.set(-((x0 + x1) / 2) * sc, -((y0 + y1) / 2) * sc, 0); view = { sc, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
      put(base, extZ(rrect(x0, y0, x1, y1, 9), -12, 0, [], 1.2), alloy); for (const x of [x0 + 14, x1 - 14]) for (const y of [y0 + 14, y1 - 14]) put(base, cylZ(8, -17, -12, x, y, 32), rubber); bake(base);
      const M4 = new TH.Matrix4(); let n = 0; for (let x = Math.ceil((x0 + 7) / 25) * 25; x < x1 - 6; x += 25) for (let y = Math.ceil((y0 + 7) / 25) * 25; y < y1 - 6; y += 25) if (n < 900 && Math.hypot(x, y) > RD + 5 && !(Math.abs(x - q.d) < 12 && y < y0 + 26)) taps.setMatrixAt(n++, M4.makeTranslation(x, y, 0.12));
      taps.count = n; taps.instanceMatrix.needsUpdate = true;
      /* the arm that carries the output pivot, on a column outside the sweep */
      const yc = y0 + 13; put(hang, extZ(rrect(q.d - 9, yc - 9, q.d + 9, yc + 9, 3), 0, 4, [], 0.5), satin); put(hang, cylZ(5.4, 4, 45, q.d, yc, 40), satin);
      put(hang, extZ([...arc(q.d, 0, 7.5, 0, PI, 28), ...arc(q.d, yc, 7.5, PI, TAU, 28)], 44, 52, [[...arc(q.d, -13, 2.6, 0, PI, 10), ...arc(q.d, yc + 13, 2.6, PI, TAU, 10)]], 0.8), satin);
      put(hang, cylZ(3, 31, 53.4, q.d, 0, 32), steel); put(hang, cylZ(4.9, 30.9, 31.9, q.d, 0, 40), steel); put(hang, cylZ(5, 38.4, 44, q.d, 0, 40), brass); for (const y of [0, yc]) put(hang, extZ(hex(8).map((p) => [p[0] + q.d, p[1] + y]), 52, 54.6, [], 0.3), steel); bake(hang);
      curve.update(q.pts.slice(1).map((P, i) => [[q.pts[i][0], q.pts[i][1], 31.1], [P[0], P[1], 31.1]]));
    }
    const pose = (q, th) => { const s = solve(q.a, q.b, q.c, q.d, th); if (!s) return null; const { A, B } = s; parts.crank.rotation.z = th; parts.rock.position.x = q.d; parts.rock.rotation.z = s.phi; parts.coup.position.set(A[0], A[1], 0); parts.coup.rotation.z = Math.atan2(B[1] - A[1], B[0] - A[0]); pA.position.set(A[0], A[1], 0); pB.position.set(B[0], B[1], 0); return { ...s, P: couplerPoint(s, q.p, q.q) }; };
    return { set(q, th) { const k = [q.a, q.b, q.c, q.d, q.p, q.q].join('/'); if (k !== key) { key = k; build(q); } return pose(q, th); }, world: (x, y, z) => [(x - view.cx) * view.sc, (y - view.cy) * view.sc, z * view.sc], local: (p) => [p.x / view.sc + view.cx, p.y / view.sc + view.cy], scale: () => view.sc, RD };
  }
  D['four-bar'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
      if (!st.frame || !st.frame.isConnected) { ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); const row = L.h('div', 'lab-row is-wide', st.frame); st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row); st.cap1 = L.h('p', 'lab-cap', st.c1); const box = L.h('div', '', st.c1); st.v3 = L.h('div', '', box); st.play = L.h('div', '', box); st.anim?.stop(); st.anim = null; st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2); st.leg = L.h('div', '', st.frame); }
      const a = v.a, b = v.b, c = v.c, d = v.d, m = { a, b, c, d, p: v.p, q: v.q }, G = grashof(a, b, c, d), cc = couplerCurve(m, 360), run = cc.run;
      if (!cc.pts.length) { L.setText(st.cap1, T('These four lengths cannot be joined into a closed chain: one bar is longer than the other three together.', 'この四つの長さでは、閉じた連鎖を作れません。1 本の棒が、ほかの 3 本の合計より長いからです。')); L.setText(st.cap2, ''); st.g2.replaceChildren(); ctx.readout([{ k: T('linkage', 'リンク機構'), v: T('cannot be assembled', '組み立てられない'), tone: 'warn' }], ''); return; }
      const th = run.full ? rad(v.th) : run.lo + (run.hi - run.lo) * (v.th / 360), s = solve(a, b, c, d, th), P = couplerPoint(s, v.p, v.q); st.q = { a, b, c, d, p: v.p, q: v.q, th, pts: cc.pts.map((o) => o.P) };
      L.setText(st.cap1, T(tx`Four bars pinned in a loop, one of them the base plate. The red bar, \(${fmt(a, 0)}\) mm long, is driven; the blue coupler, \(${fmt(b, 0)}\) mm between its pins, joins it to the steel bar, \(${fmt(c, 0)}\) mm, which swings about a pivot \(${fmt(d, 0)}\) mm away. That pivot hangs from an arm, so that no bar can strike another. A small lamp on the coupler draws the red curve. One angle fixes the position of everything. Drag the gold bead on the red bar.`, tx`4 本の棒を、ピンで輪につないだものです。そのうちの 1 本は、基板です。長さ \(${fmt(a, 0)}\) mm の赤い棒が駆動されます。ピンの間隔が \(${fmt(b, 0)}\) mm の青い連結棒が、これを \(${fmt(c, 0)}\) mm の鋼の棒につなぎ、鋼の棒は、\(${fmt(d, 0)}\) mm 離れた支点の周りを揺動します。この支点は、棒どうしがぶつからないように、腕からつり下げてあります。連結棒に付けた小さなランプが、赤い曲線を描きます。一つの角度が、すべての位置を決めます。赤い棒の上の金色の玉をドラッグしてください。`));
      L.setText(st.cap2, T(tx`Angle of the output bar against the angle of the input. The slope is the speed ratio between them at that instant: where the curve is flat the output pauses, however fast the input turns. The dashed curve is the transmission angle between coupler and output bar; near 0° or 180° the coupler pushes along the bar instead of across it and the linkage jams. Drag the gold point.`, tx`出力の棒の角度を、入力の角度に対して描いています。傾きは、その瞬間の両者の速さの比です。曲線が平らなところでは、入力がどれほど速く回っても、出力は止まります。破線は、連結棒と出力の棒の間の伝達角です。0° や 180° に近いと、連結棒は、棒を横切る向きではなく、棒に沿う向きに押すので、機構は動かなくなります。金色の点をドラッグしてください。`));
      st.g2.replaceChildren(); const x0 = deg(run.lo), x1 = deg(run.hi), out = [], tr = []; let prev = null, off = 0; for (const o of cc.pts) { const q = solve(a, b, c, d, o.th); let ph = deg(q.phi); if (prev !== null) { while (ph + off - prev > 180) off -= 360; while (ph + off - prev < -180) off += 360; } prev = ph + off; out.push([deg(o.th), prev]); tr.push([deg(o.th), deg(q.mu)]); }
      const ys = out.map((o) => o[1]), ylo = Math.min(0, ...ys) - 10, yhi = Math.max(180, ...ys) + 26, g = L.fig(st.g2, { x: [x0, x1], y: [ylo, yhi], aspect: 0.8, maxH: 400, xlabel: T('angle of the input bar (degrees)', '入力の棒の角度（度）'), ylabel: T('angle (degrees)', '角度（度）') });
      g.line(tr, { c: 'muted', w: 1.6, dash: '5 4' }); g.line(out, { c: 'c1', w: 2.8 }); let phNow = deg(s.phi); { const near = out.reduce((bst, o) => (Math.abs(o[0] - deg(th)) < Math.abs(bst[0] - deg(th)) ? o : bst), out[0]); phNow = near[1]; }
      g.handle(deg(th), phNow, { c: 'hl', axis: 'x', bounds: [x0, x1, ylo, yhi], label: T('input', '入力'), onDrag: (x) => ctx.set('th', clamp(Math.round(run.full ? x : ((x - x0) / (x1 - x0)) * 360), 0, 360)) });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('angle of the output bar', '出力の棒の角度') }, { c: 'muted', dash: true, label: T('transmission angle', '伝達角') }, { c: 'c2', label: T('path of the coupler point', '連結棒の上の点の経路') }]);
      const mus = tr.map((o) => o[1]), swing = Math.max(...ys) - Math.min(...ys);
      const ph = g.group('over'), pv = L.el('line', { y1: g.pad.t, y2: g.pad.t + g.ph, style: 'stroke:var(--lab-hl);stroke-width:1.4' }, ph), pd = ['c1', 'muted'].map((c0) => L.el('circle', { r: 4.2, class: 'lab-dot', style: `fill:var(--lab-${c0})` }, ph));
      st.head = (t) => { const e = solve(a, b, c, d, t); if (!e) return; const q = deg(t), near = out.reduce((bst, o) => (Math.abs(o[0] - q) < Math.abs(bst[0] - q) ? o : bst), out[0]); pv.setAttribute('x1', g.X(q)); pv.setAttribute('x2', g.X(q)); pv.setAttribute('y1', g.Y(Math.max(near[1], deg(e.mu)))); [near[1], deg(e.mu)].forEach((y, k) => { pd[k].setAttribute('cx', g.X(q)); pd[k].setAttribute('cy', g.Y(y)); }); }; st.head(th); st.run = run;
      st.read = (t) => { const s = solve(a, b, c, d, t); if (s) ctx.readout([
        { k: T('shortest + longest; the other two', '最短と最長の和、ほかの 2 本の和'), v: tx`\(${fmt(Math.min(a, b, c, d) + Math.max(a, b, c, d), 0)},\ ${fmt(a + b + c + d - Math.min(a, b, c, d) - Math.max(a, b, c, d), 0)}\ \mathrm{mm}\)` },
        { k: T('type', '種類'), v: T(TYPES[G.type][0], TYPES[G.type][1]), tone: 'key' },
        { k: T('input can move through', '入力が動ける範囲'), v: tx`\(${fmt(run.full ? 360 : x1 - x0, 0)}^\circ\)` },
        { k: T('output swings through', '出力が揺動する範囲'), v: tx`\(${fmt(Math.min(360, swing), 0)}^\circ\)` },
        { k: T('transmission angle now; its range', '現在の伝達角、その範囲'), v: tx`\(${fmt(deg(s.mu), 0)}^\circ;\ ${fmt(Math.min(...mus), 0)}^\circ\text{–}${fmt(Math.max(...mus), 0)}^\circ\)`, tone: Math.min(...mus) < 30 || Math.max(...mus) > 150 ? 'warn' : 'good' },
      ], T(G.ok ? 'Shortest plus longest is no more than the other two together, so the shortest bar can turn all the way round relative to its neighbors. Which bar is shortest decides the kind of motion.' : 'Shortest plus longest exceeds the other two together. No bar can make a full turn: the linkage only rocks between two limits.', G.ok ? '最短と最長の和が、ほかの 2 本の和以下なので、最短の棒は、隣の棒に対して一回転できます。どの棒が最短かによって、運動の種類が決まります。' : '最短と最長の和が、ほかの 2 本の和を超えています。どの棒も一回転できず、機構は二つの限界の間で揺動するだけです。')); };
      st.read(th);
      if (!st.anim) {
        let since = 0;
        st.anim = L.animator(st.play, (dt) => {
          if (!st.bars || !(dt > 0)) return true; const r = st.run;
          if (r.full) st.now = (st.now + dt * 0.9) % TAU;
          else { const w = r.hi - r.lo, u = clamp((st.now - r.lo) / w, 0, 1); st.dir = st.dir || 1; let x = u + st.dir * dt * 0.55 * Math.max(0.03, 2 * Math.sqrt(u * (1 - u))); if (x >= 1) { x = 2 - x; st.dir = -1; } else if (x <= 0) { x = -x; st.dir = 1; } st.now = r.lo + w * x; }
          st.show(st.now); st.head(st.now); since += dt; if (since > 0.2) { since = 0; st.read(st.now); ctx.set('th', st.knob(st.now), true); }
          return true;
        }, { autoplay: false, playLabel: T('Turn the driven bar', '駆動する棒を回す') });
      }
      st.knob = (t) => { const r = st.run; return clamp(Math.round(r.full ? deg(t) : (360 * (t - r.lo)) / (r.hi - r.lo)), 0, 360); }; st.now = th;
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.95 : 0.88, maxH: 560, camera: (ctx.host.clientWidth || 900) < 560 ? [-5.1, -20.6, 22.6] : [-4.6, -18.6, 20.5], target: [0, -0.15, 0.6], fov: 26, keyDir: [-0.55, -0.45, 1.2],
        label: T('3D four-bar linkage of milled bars on a base plate. Drag to rotate.', '基板の上にある、削り出しの棒でできた 4 節リンク機構の 3D 表示。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; S.backdrop(); st.bars = buildBars(S); st.bars.set(st.q, st.q.th);
          st.labs = [T('driven bar', '駆動される棒'), T('coupler', '連結棒'), T('output bar', '出力の棒'), T('traced point', '経路を描く点')].map((t) => S.label(t, [0, 0, 0], { small: true, to: [0, 0, 0] }));
          st.beadAt = (t) => st.bars.world(st.q.a * Math.cos(t), st.q.a * Math.sin(t), 34);
          st.bead = S.handle([0, 0, 0], { r: 0.16, c: 'hl', plane: [[0, 0, 1], [0, 0, 1.6]], onDrag: (p) => { const l = st.bars.local(p), r = st.run; let t = Math.atan2(l[1], l[0]); if (r.full) t = (t + 2 * TAU) % TAU; else { const m = (r.lo + r.hi) / 2; while (t < m - PI) t += TAU; while (t > m + PI) t -= TAU; t = clamp(t, r.lo, r.hi); } ctx.set('th', st.knob(t)); return st.beadAt(st.now); } });
          st.show = (t) => {
            const q = st.q, s = st.bars.set(q, t); if (!s) return; const k = st.bars.scale(), W = st.bars.world, mid = (p, r, u) => [p[0] + (r[0] - p[0]) * u, p[1] + (r[1] - p[1]) * u];
            const put = (i, p, dx, dy, z) => { st.labs[i].set(W(p[0] + dx / k, p[1] + dy / k, z)); st.labs[i].point(W(p[0], p[1], z)); };
            put(0, mid([0, 0], s.A, 0.4), -2.9, -0.5, 19); put(1, mid(s.A, s.B, 0.62), 0.5, 1.7, 30); put(2, mid([q.d, 0], s.B, 0.5), 1.1, 0.4, 38); put(3, s.P, -2.4, 1.3, 31); st.bead.at(st.beadAt(t)); S.invalidate();
          };
          st.show(st.now);
        },
        update(S) { st.show(st.now); S.invalidate(); },
        fallback() { st.flat = true; st.play.style.display = 'none'; st.v3.replaceChildren(); const f2 = L.fig(st.v3, { x: [-a - 20, d + c + 20], y: [-Math.max(a, c) - 10, Math.max(a, c) + b * 0.6], equal: true, maxH: 320, axes: false, grid: false }); f2.line(cc.pts.map((o) => o.P), { c: 'c2', w: 1.6 }); f2.seg([0, 0], s.A, { c: 'c2', w: 4 }); f2.seg(s.A, s.B, { c: 'c1', w: 4 }); f2.seg([d, 0], s.B, { c: 'ink', w: 4 }); f2.dot(P[0], P[1], { c: 'hl', r: 5 }); },
      });
    },
  };

  /* ================= 2. straight lines from circles ================= */
  const strut = (f, A, B, c, w = 13) => { const d = `M${f.X(A[0])} ${f.Y(A[1])}L${f.X(B[0])} ${f.Y(B[1])}`; for (const [sw, st] of [[w, `var(--lab-${c})`], [w - 3, `color-mix(in srgb,var(--lab-${c}) 34%,var(--lab-plate))`]]) L.el('path', { d, style: `stroke:${st};stroke-width:${sw};stroke-linecap:round;fill:none` }, f.layers.main); };
  const joint = (f, P, r = 3.6) => L.el('circle', { cx: f.X(P[0]), cy: f.Y(P[1]), r, style: 'fill:var(--lab-plate);stroke:var(--lab-ink);stroke-width:1.6' }, f.layers.main);
  const ground = (f, P) => { const x = f.X(P[0]), y = f.Y(P[1]); let h = ''; for (let k = 0; k < 6; k++) h += `M${x - 14 + 5.6 * k + 4} ${y + 21}l-6 7`; L.el('path', { d: `M${x} ${y}L${x + 11} ${y + 21}H${x - 11}Z`, style: 'fill:color-mix(in srgb,var(--lab-muted) 30%,var(--lab-plate));stroke:var(--lab-ink);stroke-width:1.4;stroke-linejoin:round' }, f.layers.main); L.el('path', { d: `M${x - 18} ${y + 21}H${x + 18}` + h, style: 'fill:none;stroke:var(--lab-ink);stroke-width:1.2' }, f.layers.main); };
  D['straight-line'] = {
    render(ctx, v) {
      const m = SL[v.kind], cc = couplerCurve(m, 720), run = cc.run, th = run.lo + (run.hi - run.lo) * (v.pos / 100), s = solve(m.a, m.b, m.c, m.d, th, m.br || 1), P = couplerPoint(s, m.p, m.q), best = straightest(m);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`${m.en}’s linkage. Every pin moves on a circle, yet the gold point on the coupler traces the red path, part of which (bold) is very nearly straight. ${['Watt used it in 1784 to guide the piston rod of his steam engine, and it still locates the rear axle of many cars.', 'Chebyshev found these proportions in the 1850s by asking which curve departs least from a line.', 'In this arrangement the crank turns fully, and the straight part is traversed at nearly constant speed during half of each turn.'][v.kind]} Drag the gold point.`, tx`${m.ja}のリンク機構です。どのピンも円の上を動きますが、連結棒の上の金色の点は赤い経路を描き、その一部（太線）は、ほぼ直線です。${['ワットは、1784 年に、蒸気機関のピストン棒を導くためにこれを使いました。今でも、多くの自動車の後ろの車軸を位置決めしています。', 'チェビシェフは、1850 年代に、どの曲線が直線から最も外れないかを問うことで、この比率を見つけました。', 'この配置では、クランクは一回転し、直線の部分は、1 回転の半分の間に、ほぼ一定の速さで通過されます。'][v.kind]}金色の点をドラッグしてください。`));
      const all = [[0, 0], [m.d, 0]]; for (let k = 0; k < cc.pts.length; k += 12) { const o = solve(m.a, m.b, m.c, m.d, cc.pts[k].th, m.br || 1); all.push(o.A, o.B, cc.pts[k].P); }
      const xs = all.map((o) => o[0]), ys = all.map((o) => o[1]), sp = Math.max(Math.max(...xs) - Math.min(...xs), (Math.max(...ys) - Math.min(...ys)) * 0.9), pad = sp * 0.07, a = L.fig(c1, { x: [Math.min(...xs) - pad, Math.max(...xs) + pad], y: [Math.min(...ys, -sp * 0.075) - pad, Math.max(...ys) + pad], equal: true, maxH: 400, axes: false, grid: false });
      for (const q of [[0, 0], [m.d, 0]]) ground(a, q);
      a.line(cc.pts.map((o) => o.P), { c: 'c2', w: 1.8 }); { const seg = []; const n = cc.pts.length; for (let k = 0; k <= best.w; k++) seg.push(cc.pts[best.closed ? (best.i + k) % (n - 1) : best.i + k].P); a.line(seg, { c: 'c2', w: 5 }); }
      strut(a, [0, 0], s.A, 'muted'); strut(a, [m.d, 0], s.B, 'muted'); strut(a, s.A, m.p > m.b ? P : s.B, 'c1'); for (const q of [[0, 0], [m.d, 0], s.A, s.B]) joint(a, q);
      a.handle(P[0], P[1], { c: 'hl', bounds: [-99, 99, -99, 99], label: T('traced point', '経路を描く点'), onDrag: (x, y) => { let bi = 0, bd = 1e9; cc.pts.forEach((o, i) => { const dd = (o.P[0] - x) ** 2 + (o.P[1] - y) ** 2; if (dd < bd) { bd = dd; bi = i; } }); ctx.set('pos', Math.round((bi / (cc.pts.length - 1)) * 200) / 2); } });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`How far the bold stretch departs from the straight line between its ends, magnified, against distance along it. Each of these linkages touches the true line at several points and bulges between them. None is exact. An exact straight line from pinned bars needs eight of them, and was not found until Peaucellier’s linkage of 1864.`, tx`太線の部分が、その両端を結ぶ直線からどれだけ外れるかを、拡大して、線に沿った距離に対して描いています。これらのリンク機構はどれも、本当の直線に数か所で接し、その間で膨らみます。正確なものは一つもありません。ピンでつないだ棒で正確な直線を描くには、8 本の棒が必要で、1864 年のポースリエのリンク機構まで見つかりませんでした。`));
      const dv = [], n = cc.pts.length, ex = (best.p1[0] - best.p0[0]) / best.chord, ey = (best.p1[1] - best.p0[1]) / best.chord; for (let k = 0; k <= best.w; k++) { const q = cc.pts[best.closed ? (best.i + k) % (n - 1) : best.i + k].P, along = (q[0] - best.p0[0]) * ex + (q[1] - best.p0[1]) * ey, off = -(q[0] - best.p0[0]) * ey + (q[1] - best.p0[1]) * ex; dv.push([(along / best.chord) * 100, (off / best.chord) * 1000]); }
      const dm = Math.max(0.5, ...dv.map((o) => Math.abs(o[1]))) * 1.35, b = L.fig(c2, { x: [0, 100], y: [-dm, dm], aspect: 0.7, maxH: 350, xlabel: T('along the stroke (%)', 'ストロークに沿った位置（%）'), ylabel: T('off the line (thousandths of the stroke)', '直線からのずれ（ストロークの 1000 分の 1）') });
      b.hline(0, { c: 'muted', w: 1 }); b.line(dv, { c: 'c2', w: 2.8 });
      L.legend(ctx.host, [{ c: 'c2', label: T('path of the point; its straightest third', '点の経路、最もまっすぐな 3 分の 1') }, { c: 'c1', label: T('coupler', '連結棒') }, { c: 'muted', label: T('bars on fixed pivots', '固定された支点を持つ棒') }]);
      ctx.readout([
        { k: T('bars: driven, coupler, follower, base', '棒：駆動、連結棒、従動、基礎'), v: tx`\(${fmt(m.a, 2)},\ ${fmt(m.b, 2)},\ ${fmt(m.c, 2)},\ ${fmt(m.d, 2)}\)` },
        { k: T('length of the straight stretch', '直線の部分の長さ'), v: tx`\(${fmt(best.chord, 2)}\)` },
        { k: T('greatest departure from the line', '直線からの最大のずれ'), v: tx`\(${fmt(best.dev, 4)}\)` },
        { k: T('that is one part in', 'ずれは、ストロークの'), v: tx`\(${fmt(1 / best.ratio, 0)}\)`, tone: 'key' },
      ], T('Before machine tools could cut an accurate flat slide, a linkage was the only way to make a machine part move in a line. Watt called his the invention he was proudest of.', '工作機械が正確な平らな案内面を削れるようになる前は、機械の部品を直線の上で動かす方法は、リンク機構しかありませんでした。ワットは、自分のリンク機構を、最も誇りに思う発明と呼びました。'));
    },
  };

  /* ================= 3. cams ================= */
  D['cam-follower'] = {
    render(ctx, v) {
      const law = v.law, f = LAWS[law], h = v.h, be = v.beta, Rb = 20, now = cam(v.th, h, be, law), om = (2 * PI * v.rpm) / 60, pa = peakAccel(h, be, law, v.rpm), pv = peakSpeed(h, be, law, v.rpm);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`A plate cam on a shaft, with the point of a sprung follower resting on its edge. The dashed circle is the base circle, of radius 20 mm; wherever the edge stands outside it, the follower is lifted by that amount. This cam lifts \(${fmt(h, 1)}\) mm over \(${fmt(be, 0)}\)° of turning, holds, lowers over the same angle, and rests. Any motion that can be drawn as a graph can be cut as a cam. Drag the gold point to turn it.`, tx`軸に取り付けた板カムと、ばねで押されて先端が縁に載っている従動節です。破線の円は、半径 20 mm の基礎円です。縁がその外側にあるところでは、従動節は、その分だけ持ち上げられます。このカムは、\(${fmt(be, 0)}\)° 回る間に \(${fmt(h, 1)}\) mm 持ち上げ、保持し、同じ角度で下ろし、休みます。グラフに描ける運動は、どれもカムとして削り出せます。金色の点をドラッグして、カムを回してください。`));
      const R = Rb + 15 + 3, a = L.fig(c1, { x: [-R, R], y: [-R + 2, R + 44], equal: true, maxH: 440, axes: false, grid: false }), rot = rad(90 - v.th), out = [], base = [];
      for (let i = 0; i <= 360; i++) { const r = Rb + cam(i, h, be, law).s, an = rad(i) + rot; out.push([r * Math.cos(an), r * Math.sin(an)]); base.push([Rb * Math.cos(an), Rb * Math.sin(an)]); }
      const top = Rb + now.s, g0 = R + 6, g1 = R + 17, seat = top + 17, cap = R + 43, px = Math.abs(a.X(1) - a.X(0)), P = (pts) => pts.map((p, i) => (i ? 'L' : 'M') + a.X(p[0]).toFixed(1) + ' ' + a.Y(p[1]).toFixed(1)).join(''), draw = (d, c, k, w = 1.5) => L.el('path', { d, style: `fill:color-mix(in srgb,var(--lab-${c}) ${k}%,var(--lab-plate));stroke:var(--lab-ink);stroke-width:${w};stroke-linejoin:round` }, a.layers.main);
      draw(P(out) + 'Z', 'c1', 26, 2); a.line(base, { c: 'muted', w: 1.2, dash: '4 3' });
      { const q = []; for (let i = 0; i <= 48; i++) { const u = (i / 48) * TAU; q.push([4.2 * Math.cos(u), 4.2 * Math.sin(u)]); } draw(P(q) + 'Z', 'muted', 40); const k = (x, y) => [x * Math.cos(rot) - y * Math.sin(rot), x * Math.sin(rot) + y * Math.cos(rot)]; draw(P([k(3.2, -1), k(5.6, -1), k(5.6, 1), k(3.2, 1)]) + 'Z', 'muted', 75, 1.1); a.seg(k(7, 0), k(Rb - 0.6, 0), { c: 'hl', w: 1.6, dash: '3 3' }); }                                        // shaft, key, and the mark for 0 degrees
      for (const s of [-1, 1]) draw(P([[s * 2.7, g0], [s * 8, g0], [s * 8, g1], [s * 2.7, g1]]) + 'Z', 'muted', 28);                                                                                      // guide
      draw(P([[0, top], [2.2, top + 9], [2.2, cap - 2.2], [-2.2, cap - 2.2], [-2.2, top + 9]]) + 'Z', 'c2', 45); draw(P([[-6, seat + 13], [6, seat + 13], [6, seat + 15], [-6, seat + 15]]) + 'Z', 'c2', 70); draw(P([[-9, cap - 1.6], [9, cap - 1.6], [9, cap], [-9, cap]]) + 'Z', 'muted', 40);
      { const z0 = seat + 15, z1 = cap - 1.6, n = 7; let d = ''; for (let i = 0; i <= 2 * n; i++) { const y = z0 + ((z1 - z0) * i) / (2 * n); d += (i ? 'L' : 'M') + a.X(i === 0 || i === 2 * n ? 0 : i % 2 ? 5 : -5).toFixed(1) + ' ' + a.Y(y).toFixed(1); } L.el('path', { d, style: `fill:none;stroke:var(--lab-ink);stroke-width:${Math.max(1.4, px * 0.42)};stroke-linejoin:round;stroke-linecap:round` }, a.layers.main); }
      a.seg([-R + 1, Rb], [-R + 7, Rb], { c: 'muted', w: 1.2 }); a.seg([-R + 1, top], [-3, top], { c: 'c1', w: 1.1, dash: '2 3' }); if (now.s > 0.6) { a.seg([-R + 4, Rb], [-R + 4, top], { c: 'c1', w: 2.4 }); a.text(-R + 5.4, (Rb + top) / 2, T('lift', '変位'), { c: 'c1', small: true, anchor: 'start', dy: 4 }); }
      a.handle(0.62 * Rb * Math.cos(rot), 0.62 * Rb * Math.sin(rot), { c: 'hl', bounds: [-R, R, -R, R], label: T('turn the cam', 'カムを回す'), onDrag: (x, y) => ctx.set('th', Math.round(((90 - deg(Math.atan2(y, x))) % 360 + 360) % 360)) });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Lift, speed and acceleration of the follower through one turn, each scaled to its own greatest value. The lift curves of the three laws look almost alike. Their accelerations do not. Simple harmonic motion starts and stops with a jump in acceleration, a hammer blow at each end; constant acceleration has the lowest peak but three jumps; cycloidal motion alone starts from zero, at the price of the highest peak.`, tx`1 回転の間の従動節の変位、速さ、加速度を、それぞれの最大値を 1 として描いています。三つの法則の変位の曲線は、ほとんど同じに見えます。加速度は違います。単弦運動は、加速度の跳びで始まり、跳びで終わります。両端でハンマーで打つような衝撃です。等加速度運動は、ピークが最も低いものの、跳びが 3 回あります。サイクロイド運動だけがゼロから始まりますが、その代わり、ピークは最も高くなります。`));
      const b = L.fig(c2, { x: [0, 360], y: [-1.15, 1.38], aspect: 0.7, maxH: 350, xlabel: T('angle of the cam (degrees)', 'カムの角度（度）'), ylabel: T('scaled to the greatest value', '最大値を 1 とした値'), ticksX: [[0, '0'], [90, '90'], [180, '180'], [270, '270'], [360, '360']] });
      const vm = ([PI / 2, 2, 2][law] * h) / rad(be), am = (f.peak * h) / rad(be) ** 2; b.hline(0, { c: 'muted', w: 1 }); b.line(L.sample(0, 360, 720, (q) => cam(q, h, be, law).a / am), { c: 'c2', w: 2 }); b.line(L.sample(0, 360, 720, (q) => cam(q, h, be, law).v / vm), { c: 'c3', w: 2 }); b.line(L.sample(0, 360, 720, (q) => cam(q, h, be, law).s / h), { c: 'c1', w: 2.8 }); b.seg([v.th, -1.15], [v.th, 1.06], { c: 'hl', w: 1.4, dash: '4 4' }); b.dot(v.th, now.a / am, { c: 'c2', r: 4 }); b.dot(v.th, now.v / vm, { c: 'c3', r: 4 }); b.dot(v.th, now.s / h, { c: 'c1', r: 5 });
      L.legend(ctx.host, [{ c: 'c1', label: T('lift', '変位') }, { c: 'c3', label: T('speed', '速さ') }, { c: 'c2', label: T('acceleration', '加速度') }]);
      ctx.readout([
        { k: T('lift now', '現在の変位'), v: tx`\(${fmt(now.s, 2)}\ \mathrm{mm}\)` },
        { k: T('greatest speed of the follower', '従動節の最大の速さ'), v: tx`\(${fmt(pv, 2)}\ \mathrm{m/s}\)` },
        { k: T('greatest acceleration', '最大の加速度'), v: tx`\(${fmt(pa, 0)}\ \mathrm{m/s^2}\ (${fmt(pa / 9.81, pa / 9.81 < 10 ? 1 : 0)}\,g)\)`, tone: 'key' },
        { k: T('force on a 100 g follower', '100 g の従動節にかかる力'), v: tx`\(${fmt(pa * 0.1, pa * 0.1 < 10 ? 1 : 0)}\ \mathrm{N}\)` },
        { k: T('acceleration at the start of the rise', '上昇の始まりでの加速度'), v: law === 1 ? T('zero: no shock', 'ゼロ：衝撃なし') : T('jumps at once to the peak', 'いきなりピークに跳ぶ'), tone: law === 1 ? 'good' : 'warn' },
      ], T('Acceleration grows as the square of the shaft speed, and on the downward half it is the spring, not the cam, that must supply it. When the spring cannot, the follower leaves the cam: valve float in an engine.', '加速度は、軸の回転数の 2 乗に比例して大きくなります。下向きの半分では、加速度を与えるのは、カムではなく、ばねです。ばねが足りないと、従動節はカムから離れます。エンジンでは、これがバルブの踊りです。'));
    },
  };
})();
