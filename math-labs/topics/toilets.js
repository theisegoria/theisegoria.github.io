'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, G = 9.80665, clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * Bowl: water surface of area AB, level h measured from the crest of the trap (the weir). At rest h = 0.
   * The lip of the trap inlet is SEAL below the crest. Water over the crest runs as a weir, Qw = CW h^1.5.
   * Once that flow exceeds QPRIME the pipe runs full and becomes a siphon, Qs = a sqrt(2 g (h + HD) / (1 + K)),
   * until the level falls to the lip and air breaks it.
   * Cistern: area AC, emptied through a valve of area AV by Torricelli's law with coefficient CD.
   * Float valve: closing pressure = n rho g V_sub / a_o with a spherical float.
   */
  const AB = 0.035, SEAL = 0.043, CW = 0.0935, QPRIME = 1.0e-3, ATR = PI * 0.0275 ** 2, HD = 0.25, KL = 3, AC = 0.06, AV = PI * 0.025 ** 2, CD = 0.6, H0 = 0.2, BAND = 0.015;
  const weirQ = (h) => (h > 0 ? CW * h ** 1.5 : 0);
  const siphonV = (h, hd = HD, k = KL) => Math.sqrt((2 * G * Math.max(0, h + hd)) / (1 + k));
  const siphonQ = (h) => ATR * siphonV(h);
  const primeH = () => (QPRIME / CW) ** (2 / 3);
  function bowlStep(s, qin, dt) { let out; if (s.primed) { out = siphonQ(s.h); if (s.h <= -SEAL) { s.primed = false; out = 0; } } else { out = weirQ(s.h); if (out >= QPRIME) s.primed = true; } s.h += ((qin - out) * dt) / AB; if (s.h < -SEAL - 0.002) s.h = -SEAL - 0.002; s.out = out; return out; }
  function pour(litres, secs, tEnd = 40, dt = 0.004) { const s = { h: 0, primed: false, out: 0 }, tr = []; let gone = 0, peak = 0, everPrimed = false, k = 0; for (let t = 0; t <= tEnd + 1e-9; t += dt) { const qin = t < secs ? litres / 1000 / secs : 0, out = bowlStep(s, qin, dt); gone += out * dt; peak = Math.max(peak, out); everPrimed = everPrimed || s.primed; if (k++ % 10 === 0) tr.push({ t, h: s.h, out, qin, primed: s.primed }); } return { tr, gone, peak, primed: everPrimed, hEnd: s.h }; }
  const torricelliQ = (h) => CD * AV * Math.sqrt(2 * G * Math.max(0, h));
  const emptyTime = (h0, h1, area = AC) => (area / (CD * AV)) * Math.sqrt(2 / G) * (Math.sqrt(h0) - Math.sqrt(h1));
  const fillQmax = (bar, dmm = 4) => 0.7 * PI * (dmm / 2000) ** 2 * Math.sqrt((2 * bar * 1e5) / 1000);                       // m^3/s
  function cycle(litres, bar, dt = 0.01) { const drop = litres / 1000 / AC, s = { h: 0, primed: false, out: 0 }, tr = []; let hc = H0, open = true, t = 0, tShut = 0, tBreak = 0, k = 0, was = false; const qf = fillQmax(bar);
    while (t < 400) { const qc = open ? torricelliQ(hc) : 0; if (open && hc <= H0 - drop) { open = false; tShut = t; } const fill = qf * clamp((H0 - hc) / BAND, 0, 1), toBowl = !open ? 0.35 * fill : 0; hc += ((fill - toBowl - qc) * dt) / AC; bowlStep(s, qc + toBowl, dt); if (was && !s.primed) tBreak = t; was = s.primed; if (k++ % 5 === 0) tr.push({ t, hc, h: s.h, primed: s.primed, open, qc, out: s.out }); t += dt; if (!open && hc >= H0 - 0.0008 && !s.primed) break; }
    return { tr, tShut, tBreak, tEnd: t, drop }; }
  const capVol = (R, d) => { d = clamp(d, 0, 2 * R); return (PI * d * d * (3 * R - d)) / 3; };
  const holdBar = (n, Rmm, dmm, omm) => (n * 1000 * G * capVol(Rmm / 1000, dmm / 1000)) / (PI * (omm / 2000) ** 2) / 1e5;
  function restDepth(n, Rmm, omm, bar) { if (holdBar(n, Rmm, 2 * Rmm, omm) < bar) return Infinity; let a = 0, b = 2 * Rmm; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (holdBar(n, Rmm, m, omm) < bar) a = m; else b = m; } return (a + b) / 2; }
  const M = { AB, SEAL, CW, QPRIME, ATR, HD, KL, AC, AV, CD, H0, weirQ, siphonV, siphonQ, primeH, pour, torricelliQ, emptyTime, fillQmax, cycle, capVol, holdBar, restDepth, G };
  (window.LabModels = window.LabModels || {}).toilets = M;

  /* ---------------- solid modelling: parts are gathered by material and drawn in one call each ---------------- */
  function workshop(S) {
    const TH = S.THREE, bins = new Map(), V = (p) => new TH.Vector3(p[0], p[1], p[2] || 0);
    const place = (geo, p, r, s) => geo.applyMatrix4(new TH.Matrix4().compose(V(p || [0, 0, 0]), new TH.Quaternion().setFromEuler(new TH.Euler(...(r || [0, 0, 0]))), V(s || [1, 1, 1])));
    // smooth normals only across edges flatter than the crease angle, so chamfers and corners stay crisp
    const crease = (geo, deg = 32) => {
      const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, n = p.count, c = Math.cos((deg * Math.PI) / 180), fn = new Float32Array(n), F = new Float32Array(n), out = new Float32Array(n * 3), map = new Map(), A = new TH.Vector3(), B = new TH.Vector3(), C = new TH.Vector3();
      const key = (i) => Math.round(p.getX(i) * 2e4) + ',' + Math.round(p.getY(i) * 2e4) + ',' + Math.round(p.getZ(i) * 2e4);
      for (let i = 0; i < n; i += 3) { A.fromBufferAttribute(p, i); B.fromBufferAttribute(p, i + 1); C.fromBufferAttribute(p, i + 2); B.sub(A); C.sub(A); B.cross(C); fn[i] = B.x; fn[i + 1] = B.y; fn[i + 2] = B.z; F[i] = B.length() || 1e-12; for (let k = 0; k < 3; k++) { const q = key(i + k); let l = map.get(q); if (!l) map.set(q, (l = [])); l.push(i); } }
      for (let i = 0; i < n; i += 3) for (let k = 0; k < 3; k++) { const l = map.get(key(i + k)); let x = 0, y = 0, z = 0; for (const j of l) if ((fn[i] * fn[j] + fn[i + 1] * fn[j + 1] + fn[i + 2] * fn[j + 2]) / (F[i] * F[j]) >= c) { x += fn[j]; y += fn[j + 1]; z += fn[j + 2]; } const m = Math.hypot(x, y, z) || 1, o = (i + k) * 3; out[o] = x / m; out[o + 1] = y / m; out[o + 2] = z / m; }
      g.setAttribute('normal', new TH.BufferAttribute(out, 3)); return g;
    };
    const merge = (list) => {
      let nv = 0, ni = 0, v = 0, k = 0; const col = list.some((g) => g.attributes.color); list.forEach((g) => { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; });
      const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), C = col ? new Float32Array(nv * 3).fill(1) : null, I = new Uint32Array(ni);
      list.forEach((g) => { const a = g.attributes, c = a.position.count; if (!a.normal) g.computeVertexNormals(); P.set(a.position.array.subarray(0, c * 3), v * 3); N.set(g.attributes.normal.array.subarray(0, c * 3), v * 3); if (a.uv) U.set(a.uv.array.subarray(0, c * 2), v * 2); if (a.color) C.set(a.color.array.subarray(0, c * 3), v * 3); if (g.index) for (let i = 0; i < g.index.count; i++) I[k++] = g.index.getX(i) + v; else for (let i = 0; i < c; i++) I[k++] = i + v; v += c; });
      const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.BufferAttribute(P, 3)); g.setAttribute('normal', new TH.BufferAttribute(N, 3)); g.setAttribute('uv', new TH.BufferAttribute(U, 2)); if (C) g.setAttribute('color', new TH.BufferAttribute(C, 3)); g.setIndex(new TH.BufferAttribute(I, 1)); return g;
    };
    const put = (mat, geo, p, r, s) => { if (p || r || s) place(geo, p, r, s); if (!bins.has(mat)) bins.set(mat, []); bins.get(mat).push(geo); return geo; };
    const flush = (parent, o = {}) => { const made = []; bins.forEach((list, mat) => { const m = new TH.Mesh(merge(list), mat); m.castShadow = o.cast !== false && (mat.opacity ?? 1) >= 0.6; m.receiveShadow = true; if (o.order !== undefined) m.renderOrder = o.order; parent.add(m); made.push(m); }); bins.clear(); return made; };
    // a surface through a grid of points fn(i, j), i = 0..nu, j = 0..nv, with uv from uvf(i, j)
    const grid = (nu, nv, fn, uvf) => { const P = [], U = [], I = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const p = fn(i, j); P.push(p[0], p[1], p[2]); const u = uvf ? uvf(i, j, p) : [i / nu, j / nv]; U.push(u[0], u[1]); } for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; I.push(a, b, a + 1, b, b + 1, a + 1); } const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; };
    // a solid lofted through closed sections of equal length, ends capped, corners creased
    const loft = (secs, o = {}) => { const m = secs[0].length, P = [], I = []; secs.forEach((s) => s.forEach((q) => P.push(q[0], q[1], q[2]))); for (let i = 0; i + 1 < secs.length; i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + ((j + 1) % m), c = a + m, d = b + m; I.push(a, c, b, b, c, d); } if (o.caps !== false) for (const e of [0, secs.length - 1]) { const s = secs[e], ctr = s.reduce((q, r) => [q[0] + r[0] / m, q[1] + r[1] / m, q[2] + r[2] / m], [0, 0, 0]), k = P.length / 3; P.push(...ctr); for (let j = 0; j < m; j++) { const a = e * m + j, b = e * m + ((j + 1) % m); if (e) I.push(k, a, b); else I.push(k, b, a); } } const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(P, 3)); g.setIndex(I); return crease(g, o.crease ?? 32); };
    const shape = (pts, holes) => { const s = new TH.Shape(pts.map((q) => new TH.Vector2(q[0], q[1]))); (holes || []).forEach((h) => s.holes.push(new TH.Path(h.map((q) => new TH.Vector2(q[0], q[1]))))); return s; };
    const extrude = (pts, depth, o = {}) => crease(new TH.ExtrudeGeometry(shape(pts, o.holes), { depth, bevelEnabled: !!o.bevel, bevelSize: o.bevel || 0, bevelThickness: o.bevel || 0, bevelOffset: -(o.bevel || 0), bevelSegments: o.bs ?? 3, curveSegments: 12 }), o.crease ?? 32);
    const rrect = (w, d, r, k = 6) => { const P = []; for (const [sx, sy, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= k; i++) { const a = ((a0 + i / k) * Math.PI) / 2; P.push([sx * (w / 2 - r) + r * Math.cos(a), sy * (d / 2 - r) + r * Math.sin(a)]); } return P; };
    // a block centered at p with sizes w (x), d (y), h (z), vertical edges rounded by r and top and bottom edges by b
    const block = (mat, w, d, h, p, o = {}) => { const b = o.b ?? 0, g = o.r || b ? place(extrude(rrect(w, d, Math.max(o.r ?? b, b, 1e-4), o.k ?? 5), h - 2 * b, { bevel: b, bs: o.bs ?? 2 }), [0, 0, -h / 2 + b]) : new TH.BoxGeometry(w, d, h); return put(mat, g, p, o.rot); };
    const AX = { x: [0, 0, -Math.PI / 2], y: [0, 0, 0], z: [Math.PI / 2, 0, 0] };
    const rod = (mat, r, len, p, ax = 'z', o = {}) => put(mat, place(new TH.CylinderGeometry(o.r2 ?? r, r, len, o.seg ?? 28, 1, !!o.open), null, AX[ax]), p, o.rot);
    // from a to b, a round bar
    const bar = (mat, a, b, r, o = {}) => { const A = V(a), D = V(b).sub(A), len = D.length(), g = new TH.CylinderGeometry(o.r2 ?? r, r, len, o.seg ?? 12); g.applyQuaternion(new TH.Quaternion().setFromUnitVectors(new TH.Vector3(0, 1, 0), D.normalize())); return put(mat, g, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, ((a[2] || 0) + (b[2] || 0)) / 2]); };
    // a turned part: profile [radius, height] about an axis
    const turn = (mat, prof, p, ax = 'z', o = {}) => put(mat, crease(place(new TH.LatheGeometry(prof.map((q) => new TH.Vector2(Math.max(1e-5, q[0]), q[1])), o.seg ?? 40), null, AX[ax]), o.crease ?? 35), p, o.rot, o.scale);
    const pipe = (mat, pts, r, o = {}) => put(mat, new TH.TubeGeometry(new TH.CatmullRomCurve3(pts.map(V), !!o.closed, 'centripetal'), o.seg ?? pts.length * 6, r, o.radial ?? 10, !!o.closed), o.p, o.rot);
    const ball = (mat, r, p, s, o = {}) => put(mat, new TH.SphereGeometry(r, o.seg ?? 28, o.rows ?? 18), p, o.rot, s);
    return { TH, put, place, crease, merge, flush, grid, loft, extrude, shape, rrect, block, rod, bar, turn, pipe, ball };
  }
  // Catmull-Rom through points, k steps a span; the ends may be given phantom neighbors
  const spline = (P, k = 10, a = null, b = null) => { const e = P.length - 1, Q = [a || P[0].map((q, d) => 2 * q - P[1][d]), ...P, b || P[e].map((q, d) => 2 * q - P[e - 1][d])], out = []; for (let i = 1; i + 2 < Q.length; i++) for (let j = 0; j < k; j++) { const t = j / k, p = Q[i - 1], q = Q[i], r = Q[i + 1], s = Q[i + 2]; out.push(q.map((_, d) => 0.5 * (2 * q[d] + (r[d] - p[d]) * t + (2 * p[d] - 5 * q[d] + 4 * r[d] - s[d]) * t * t + (3 * q[d] - p[d] - 3 * r[d] + s[d]) * t * t * t))); } out.push(P[e].slice()); return out; };
  const table = (X, x) => { if (x <= X[0][0]) return X[0][1]; for (let i = 1; i < X.length; i++) if (x <= X[i][0]) { const u = (x - X[i - 1][0]) / (X[i][0] - X[i - 1][0]); return X[i - 1][1] + (X[i][1] - X[i - 1][1]) * u; } return X[X.length - 1][1]; };

  /* ================= 1. the bowl is a siphon ================= */
  D['bowl-siphon'] = {
    render(ctx, v) {
      const r = pour(v.vol, v.secs), slow = pour(v.vol, 30), tmax = Math.max(12, v.secs + 6);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Level of the water in the bowl, measured from the crest of the bend behind it, as \(${fmt(v.vol, 1)}\) liters are poured in over \(${fmt(v.secs, 1)}\) s. While the level is only a little above the crest, water trickles over it. If the level gets \(${fmt(primeH() * 100, 1)}\) cm above, the bend runs full, becomes a siphon and drags the bowl down to the lip of the inlet (lower dashed line), where air gets in and stops it.`, tx`便器の水位を、奥の曲がりの頂上を基準にして、\(${fmt(v.vol, 1)}\) リットルを \(${fmt(v.secs, 1)}\) 秒かけて注いだ場合について描いています。水位が頂上を少し超えただけでは、水はちょろちょろと越えるだけです。水位が \(${fmt(primeH() * 100, 1)}\) cm 上に達すると、曲がりが水で満たされてサイフォンになり、便器の水を入口の縁（下の破線）まで引き下げます。そこで空気が入って止まります。`));
      const a = L.fig(c1, { x: [0, tmax], y: [-6, 12], aspect: 0.7, maxH: 350, xlabel: T('time (s)', '時間（秒）'), ylabel: T('level above the crest (cm)', '頂上からの水位（cm）') });
      a.hline(0, { c: 'muted', dash: '5 4' }); a.hline(-SEAL * 100, { c: 'muted', dash: '2 4' }); a.hline(primeH() * 100, { c: 'c3', dash: '5 4' });
      a.line(slow.tr.filter((q) => q.t <= tmax).map((q) => [q.t, q.h * 100]), { c: 'muted', w: 1.4 }); a.line(r.tr.filter((q) => q.t <= tmax).map((q) => [q.t, q.h * 100]), { c: 'c1', w: 2.8 });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Water arriving (red) and water leaving through the bend (blue). A trickle over the crest can never exceed what is poured in. A siphon can: its flow is set by the height of the fall behind the bowl, not by the supply, so it takes the pour and the contents of the bowl together. Drag the gold point to pour faster or slower.`, tx`入ってくる水（赤）と、曲がりを通って出ていく水（青）です。頂上を越えるだけの流れは、注がれる量を超えられません。サイフォンは超えられます。その流量は、供給ではなく、便器の奥の落差で決まるので、注がれた水と便器の中の水を一緒に運び去ります。金色の点をドラッグして、注ぐ速さを変えてください。`));
      const b = L.fig(c2, { x: [0, tmax], y: [0, 4], aspect: 0.7, maxH: 350, xlabel: T('time (s)', '時間（秒）'), ylabel: T('flow (L/s)', '流量（L/s）') });
      b.line([[0, v.vol / v.secs], [v.secs, v.vol / v.secs], [v.secs, 0], [tmax, 0]].map((q) => [q[0], Math.min(4, q[1])]), { c: 'c2', w: 2 }); b.line(r.tr.filter((q) => q.t <= tmax).map((q) => [q.t, q.out * 1000]), { c: 'c1', w: 2.8 });
      b.handle(v.secs, Math.min(4, v.vol / v.secs), { c: 'hl', axis: 'x', bounds: [1, 12, 0, 4], label: T('time taken to pour', '注ぐのにかける時間'), onDrag: (x) => ctx.set('secs', clamp(Math.round(x * 2) / 2, 1, 30)) });
      L.legend(ctx.host, [{ c: 'c1', label: T('this pour: level, flow out', 'この注ぎ方：水位、出ていく流量') }, { c: 'c2', label: T('flow in', '入ってくる流量') }, { c: 'muted', label: T('same water over 30 s', '同じ水を 30 秒で') }, { c: 'c3', dash: true, label: T('level that starts the siphon', 'サイフォンが始まる水位') }]);
      ctx.readout([
        { k: T('poured in at', '注ぐ流量'), v: tx`\(${fmt(v.vol / v.secs, 2)}\ \mathrm{L/s}\)` },
        { k: T('siphon', 'サイフォン'), v: T(r.primed ? 'starts' : 'never starts', r.primed ? '始まる' : '始まらない'), tone: r.primed ? 'good' : 'warn' },
        { k: T('peak flow out of the bowl', '便器から出る最大流量'), v: tx`\(${fmt(r.peak * 1000, 2)}\ \mathrm{L/s}\)`, tone: 'key' },
        { k: T('speed in the bend at that moment', 'そのときの曲がりの中の速さ'), v: tx`\(${fmt(r.peak / ATR, 2)}\ \mathrm{m/s}\)` },
        { k: T('carried away', '運び去られた水'), v: tx`\(${fmt(r.gone * 1000, 1)}\ \mathrm{L}\)` },
      ], T(r.primed ? 'More water leaves than was poured in: the siphon has taken the contents of the bowl with it. This is why a bucket emptied quickly flushes a toilet with no cistern at all.' : 'The water only spills over the crest as fast as it arrives. The bowl ends as full as it began and nothing in it is carried away.', r.primed ? '注いだ量より多くの水が出ていきます。サイフォンが便器の中身を一緒に運び去ったからです。バケツの水を一気に空ければ、タンクがなくても便器を流せるのはこのためです。' : '水は、入ってくる速さで頂上を越えるだけです。便器の水位は元のままで、中のものは運び去られません。'));
    },
  };

  /* ================= 2. the whole toilet (3D) ================= */
  /* A close-coupled toilet cut down its middle, in millimeters: rim 412 high, bowl water 250 x 178 at rest (0.035 m^2), lip
   * of the trap 43 below the crest, passage 55 across, china 11 thick, cistern 376 x 160 inside (0.06 m^2). x runs from the
   * front of the bowl to the back, y away from the cut, z up from the floor. The passage is a run of half-ellipses: each row
   * holds the two points where the cut meets its walls, outer (A) and inner (B), and its half-breadth behind the cut. */
  const CREST = 247.5, ZT = 434;
  const RUN = (() => { const r = spline([[-341, 386, 141, 386, 190], [-322, 377, 122, 377, 172], [-307, 361, 105, 361, 157], [-297, 335, 94, 335, 147], [-276, 301, 83, 301, 133], [-240, 272, 70, 272, 110], [-195, CREST, 55, CREST, 89], [-140, 219, 45, 224, 66], [-80, 190, 40, 209.6, 48], [-25, 166, 43, 204.6, 36], [28, 151.5, 52, 208, 30.5], [74, 157, 64, 217, 28.5], [110, 180, 80, 231, 27.5], [139, 207, 105, 254, 27.5], [163, 232, 138, 281, 27.5], [187, CREST, 184, 303, 27.5], [206, 239, 229, 291, 27.5], [217, 218, 262, 257, 27.5], [220, 188, 275, 208, 27.5], [220, 120, 275, 120, 27.5], [220, 40, 275, 40, 27.5], [220, -12, 275, -12, 27.5]], 9), top = Math.max(...r.slice(100, 170).map((q) => q[1])); return r.map((q, i) => (i > 100 && i < 170 ? [q[0], q[1] - (top - CREST) * Math.max(0, 1 - Math.abs(q[1] - top) / 20), q[2], q[3], q[4]] : q)); })();
  const RA = RUN.map((q) => [q[0], q[1]]), RB = RUN.map((q) => [q[2], q[3]]), IC = RUN.reduce((m, q, i) => (i > 100 && i < 170 && q[1] > RUN[m][1] - 1e-9 ? i : m), 120), IL = RUN.reduce((m, q, i) => (q[3] < RUN[m][3] && i < 120 ? i : m), 0);
  const runAt = (i, a) => { const q = RUN[i], c = Math.cos(a), s = Math.sin(a); return [(q[0] + q[2]) / 2 + ((q[0] - q[2]) / 2) * c, q[4] * s, (q[1] + q[3]) / 2 + ((q[1] - q[3]) / 2) * c]; };
  const offsetOf = (P, Q, t) => P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let n = [-(b[1] - a[1]) / m, (b[0] - a[0]) / m]; if (n[0] * (p[0] - Q[i][0]) + n[1] * (p[1] - Q[i][1]) < 0) n = [-n[0], -n[1]]; return [p[0] + n[0] * t, p[1] + n[1] * t]; });
  function clipBelow(poly, zmax) { const out = []; for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length], pin = p[1] <= zmax, qin = q[1] <= zmax; if (pin) out.push(p); if (pin !== qin) { const u = (zmax - p[1]) / (q[1] - p[1]); out.push([p[0] + (q[0] - p[0]) * u, zmax]); } } return out; }
  // the glazed outside at height z: front, back, half-breadths at the bowl and at the back
  const SKIN = [[0, -182, 300, 122, 96], [16, -176, 300, 118, 94], [60, -168, 302, 113, 92], [110, -172, 304, 114, 92], [160, -190, 306, 122, 94], [205, -222, 309, 136, 97], [250, -268, 312, 156, 101], [295, -311, 315, 176, 107], [335, -338, 318, 192, 113], [370, -350, 320, 200, 118], [396, -352, 321, 202, 120]];
  const skinAt = (z, ins = 0) => { let i = 1; while (i < SKIN.length - 1 && SKIN[i][0] < z) i++; const a = SKIN[i - 1], b = SKIN[i], u = clamp((z - a[0]) / (b[0] - a[0]), 0, 1), l = (k) => a[k] + (b[k] - a[k]) * u, xf = l(1) + ins, xb = l(2) - ins, w = l(3) - ins, wb = l(4) - ins, xm = Math.min(-100, l(1) + 1.25 * l(3) + 0), P = []; for (let k = 0; k <= 24; k++) { const t = ((PI / 2) * k) / 24; P.push([xm - (xm - xf) * Math.cos(t), w * Math.sin(t)]); } for (let k = 1; k <= 16; k++) { const s = k / 16; P.push([xm + (xb - 22 - xm) * s, w + (wb - w) * s * s * (3 - 2 * s)]); } for (let k = 1; k <= 6; k++) { const t = ((PI / 2) * k) / 6; P.push([xb - 22 + 22 * Math.sin(t), wb - 22 + 22 * Math.cos(t)]); } P.push([xb, 0]); return P; };
  const OPEN = (q, k = 40) => L.seq(k + 1, (i) => { const t = (PI * i) / k; return [-100 - (190 + q) * Math.cos(t), (140 + q) * Math.sin(t)]; });

  function buildToilet(S) {
    const W = workshop(S), TH = W.TH, g = new TH.Group(); g.scale.setScalar(0.01);                       // modelled in mm, 1 unit = 100 mm
    const china = S.mat('#f4f3ef', { rough: 0.16, coat: 1, coatRough: 0.05 }), body = S.mat('#d3c9b7', { rough: 0.95, coat: 0 }), rubber = S.mat('#b23a28', { rough: 0.62, coat: 0.15 }), plastic = S.mat('#e8e8e6', { rough: 0.42, coat: 0.3 }), black = S.mat('#1d1f22', { rough: 0.5, coat: 0.2 }), chrome = S.mat('#dfe3e7', { metal: 1, rough: 0.14 }), brass = S.mat('#c8a45c', { metal: 1, rough: 0.32 }), oak = S.mat('#b98552', { rough: 0.45, coat: 0.5, coatRough: 0.2 }), tile = S.mat('#a9a69e', { rough: 0.5, coat: 0.25 }), slab = S.mat('#8b867c', { rough: 1, coat: 0 }), pvc = S.mat('#7f858c', { rough: 0.55 }), wax = S.mat('#d8b04a', { rough: 0.6 });
    const face = (mat, pts, y = -0.4) => W.put(mat, new TH.ShapeGeometry(W.shape(pts)).rotateX(PI / 2), [0, y, 0]), strip = (mat, P, Q, y = -0.4) => W.put(mat, W.grid(P.length - 1, 1, (i, j) => { const p = j ? Q[i] : P[i]; return [p[0], y, p[1]]; }));
    /* bowl and trapway: glazed inside, the clay of the wall showing where it is cut */
    const NR = RUN.length - 1, KA = 40, inner = W.grid(NR, KA, (i, j) => runAt(i, (PI * j) / KA)); { const ix = [], a = inner.index.array; for (let t = 0; t < a.length; t += 6) { const c = t / 6, i = Math.floor(c / KA), j = c % KA; if (i < 17 && j > 30) continue; for (let k = 0; k < 6; k++) ix.push(a[t + k]); } inner.setIndex(ix); } W.put(china, inner);
    const oA = offsetOf(RA, RB, 11), oB = offsetOf(RB, RA, 11); strip(body, RA, oA); strip(body, RB.slice(17), oB.slice(17));
    { const outer = W.grid(NR - 26, KA, (i, j) => { const q = RUN[i + 26], a = (PI * j) / KA, k = 11 / Math.max(20, Math.hypot(q[0] - q[2], q[1] - q[3]) / 2), p = runAt(i + 26, a), c = [(q[0] + q[2]) / 2, 0, (q[1] + q[3]) / 2]; return [p[0] + (p[0] - c[0]) * k, p[1] + (p[1] - c[1]) * k + 0.4, p[2] + (p[2] - c[2]) * k]; }); W.put(body, outer); }
    /* outside of the pedestal, its rounded rim, and the hanging lip that turns the flush down the bowl wall */
    const rows = [...L.seq(24, (i) => [(396 * i) / 23, 0]), [402, 0.6], [407, 2.6], [410.4, 6], [412, 11]]; const sk = rows.map(([z, d]) => skinAt(Math.min(396, z), d));
    W.put(china, W.grid(rows.length - 1, sk[0].length - 1, (i, j) => [...sk[i][j], rows[i][0]])); const sIn = rows.slice(0, 25).map(([z]) => skinAt(Math.min(396, z), 11)); W.put(body, W.grid(24, sIn[0].length - 1, (i, j) => [...sIn[i][j], rows[i][0]]));
    strip(body, rows.map(([z], i) => [sk[i][0][0], z]), rows.map(([z], i) => [Math.max(sk[i][0][0], (sIn[Math.min(i, 24)] || sIn[24])[0][0]), z])); strip(body, rows.map(([z], i) => [sk[i][sk[i].length - 1][0], z]), rows.map(([z], i) => { const q = sIn[Math.min(i, 24)]; return [q[q.length - 1][0], z]; }));
    { const top = sk[rows.length - 1], P = [...top, ...OPEN(8).reverse()]; W.put(china, new TH.ShapeGeometry(W.shape(P)), [0, 0, 412]); W.put(body, new TH.ShapeGeometry(W.shape(P)), [0, 0, 400]); }
    const LIP = [[8, 412], [3.4, 410.6], [0.8, 407.6], [0, 403], [0, 378], [1.6, 374], [5, 372.6], [8.6, 374], [10, 378], [10, 400]], lip = LIP.map(([q]) => OPEN(q)); W.put(china, W.grid(LIP.length - 1, 40, (i, j) => [...lip[i][j], LIP[i][1]]));
    for (const [x, s] of [[-290, -1], [90, 1]]) face(body, LIP.map(([q, z]) => [x + s * q, z])); face(body, [[-343, 400], [-282, 400], [-282, 412], [-341, 412]]); face(body, [[98, 400], [311, 400], [311, 412], [98, 412]]);
    face(body, [[104, 340], [311, 340], [311, 350], [104, 350]]); W.block(body, 207, 92, 10, [207.5, 46.2, 345]);
    /* cistern, lid, coupling */
    const half = (x0, x1, y1, r) => { const P = [[x0, 0], [x0, y1 - r]]; for (let i = 1; i <= 6; i++) { const t = ((PI / 2) * i) / 6; P.push([x0 + r - r * Math.cos(t), y1 - r + r * Math.sin(t)]); } P.push([x1 - r, y1]); for (let i = 1; i <= 6; i++) { const t = ((PI / 2) * i) / 6; P.push([x1 - r + r * Math.sin(t), y1 - r + r * Math.cos(t)]); } P.push([x1, 0]); return P; };
    const wall = (mat, f, zs) => { const P = zs.map(f); W.put(mat, W.grid(zs.length - 1, P[0].length - 1, (i, j) => [...P[i][j], zs[i]])); };
    const tO = (z) => { const e = z < 434 ? 12 - Math.sqrt(Math.max(0, 144 - (434 - z) ** 2)) : 0, k = (z - 422) / 330; return half(135 - 4 * k + e, 318 + e * 0 - e, 198 + 5 * k - e, 26); };
    wall(china, tO, [422, 423.5, 426, 430, 434, 520, 640, 752]); wall(china, () => half(145, 305, 188, 18), [ZT, 752]); W.put(china, new TH.ShapeGeometry(W.shape(half(145, 305, 188, 18))), [0, 0, ZT]); W.put(china, new TH.ShapeGeometry(W.shape(tO(422))), [0, 0, 422]);
    face(body, [[tO(422)[0][0], 422], [306, 422], [318, 434], [318, 752], [305, 752], [305, ZT], [145, ZT], [145, 752], [131, 752], [135, 434]]);
    W.put(china, W.loft([[752, 3], [755, 0], [772, 0], [779, 2.5], [783, 7], [784.5, 14]].map(([z, d]) => [...half(123 + d, 326 - d, 210 - d, 30), [225, 0]].map((p) => [p[0], p[1], z])), { crease: 40 })); face(body, [[126, 752], [323, 752], [326, 755], [326, 772], [319, 783], [312, 784.5], [137, 784.5], [130, 783], [123, 772], [123, 755]], -0.6);
    W.rod(black, 44, 10, [205, 55, 417], 'z', { seg: 36 });
    /* flush valve: seat, overflow pipe; fill valve on its riser, supply hose and stop */
    W.turn(plastic, [[26, 0], [26, 12], [29, 14], [33, 13], [38, 6], [42, 5], [42, 0]], [205, 55, ZT], 'z', { seg: 48 }); W.turn(plastic, [[10.6, 0], [10.6, 218], [12, 220], [13.5, 218], [13.5, 0]], [256, 55, ZT], 'z', { seg: 32 }); W.block(plastic, 40, 12, 10, [238, 55, ZT + 9], { b: 2 }); for (const s of [1, -1]) W.block(plastic, 22, 3, 12, [238, 55 + s * 18, ZT + 14], { b: 1 });
    W.turn(plastic, [[0, 0], [17, 0], [17, 8], [11, 10], [11, 232], [16, 234], [16, 240], [0, 240]], [270, 138, ZT], 'z', { seg: 32 }); W.turn(black, [[0, 262], [16, 262], [21, 258], [22, 240], [17, 236], [0, 236]], [270, 138, ZT], 'z', { seg: 32 }); W.bar(black, [252, 138, ZT + 250], [240, 128, ZT + 236], 3); W.pipe(black, [[262, 126, ZT + 246], [252, 104, ZT + 262], [252, 76, ZT + 258], [256, 60, ZT + 238], [256, 55, ZT + 210]], 3.2, { seg: 60, radial: 12 });
    W.turn(plastic, [[0, 0], [9, 0], [9, 22], [19, 22], [21, 24], [21, 36], [0, 36]], [270, 138, 386], 'z', { seg: 6 }); W.pipe(chrome, [[270, 138, 390], [270, 138, 350], [272, 150, 270], [276, 178, 180], [276, 186, 110], [276, 186, 78]], 6, { seg: 90, radial: 14 }); W.turn(chrome, [[0, 0], [24, 0], [22, 5], [8, 8], [8, 40], [11, 42], [11, 66], [8, 68], [8, 80], [0, 80]], [276, 186, 0], 'z', { seg: 32 }); W.rod(chrome, 6, 26, [256, 186, 54], 'x', { seg: 20 }); W.ball(chrome, 11, [240, 186, 54], [0.45, 1, 1.5]);
    /* seat */
    { const sec = [[-34, 418], [-37, 424], [-34, 431], [-22, 435.5], [6, 436.5], [32, 434], [42, 429], [44, 422], [41, 418]], ring = sec.map(([q]) => OPEN(q)); W.put(oak, W.crease(W.grid(sec.length, 40, (i, j) => { const k = i % sec.length; return [...ring[k][j], sec[k][1]]; }), 40)); for (const s of [-1, 1]) face(oak, sec.map(([q, z]) => [-100 + s * (190 + q), z])); for (const x of [-250, 40]) W.rod(black, 7, 6, [x, 62, 415], 'z', { seg: 20 }); W.rod(chrome, 6, 60, [118, 70, 424], 'y', { seg: 20 }); }
    /* floor, flange and drain */
    { const F = [[-420, 0], [198, 0], [198, -14], [-420, -14]]; for (const [x0, x1] of [[-420, 193], [302, 400]]) { W.block(tile, x1 - x0, 300, 14, [(x0 + x1) / 2, 150, -7]); W.block(slab, x1 - x0, 300, 62, [(x0 + x1) / 2, 150, -45]); } W.block(tile, 109, 246, 14, [247.5, 177, -7]); W.block(slab, 109, 246, 62, [247.5, 177, -45]); void F; }
    for (const [mat, r0, r1, z0, z1] of [[pvc, 48, 53, -96, -4], [pvc, 48, 74, 0.2, 4], [wax, 40.5, 47.5, -12, 9]]) { const ring = (r) => L.seq(29, (i) => [247.5 - r * Math.cos((PI * i) / 28), r * Math.sin((PI * i) / 28)]), a = ring(r0), b = ring(r1), C = [[a, z0], [b, z0], [b, z1], [a, z1], [a, z0]]; W.put(mat, W.crease(W.grid(4, 28, (i, j) => [...C[i][0][j], C[i][1]]))); for (const s of [-1, 1]) face(mat, [[247.5 + s * r0, z0], [247.5 + s * r1, z0], [247.5 + s * r1, z1], [247.5 + s * r0, z1]]); }
    W.flush(g);
    /* moving parts */
    const part = (p) => { const m = new TH.Group(); m.position.set(...p); g.add(m); return m; }, flap = part([244, 55, ZT + 16]), arm = part([150, 120, 706]), flo = part([270, 138, 0]);
    W.turn(rubber, [[0, -18], [10, -17], [20, -12], [25, -4], [27, 0], [36, 1], [37, 3.5], [34, 5], [22, 6.4], [0, 7]], [-39, 0, 0], 'z', { seg: 44 }); for (const s of [1, -1]) W.block(rubber, 40, 6, 5, [-14, s * 14, 3], { b: 1.4 }); W.rod(rubber, 4.5, 34, [0, 0, 0], 'y', { seg: 18 }); W.block(rubber, 6, 4, 9, [-66, 0, 7], { b: 1 }); W.flush(flap);
    W.rod(chrome, 5, 46, [-16, 0, 0], 'x', { seg: 20 }); W.turn(chrome, [[0, 0], [15, 0], [15, 3], [10, 6], [0, 6]], [-20, 0, 0], 'x', { rot: [0, PI, 0], seg: 32 }); W.block(chrome, 9, 74, 14, [-34, 32, 0], { r: 4, b: 3, k: 4 }); W.block(brass, 4, 66, 7, [10, -32, 0], { b: 1 }); W.block(brass, 34, 5, 6, [24, -63, 0], { b: 1 }); W.flush(arm);
    W.turn(black, [[13, 0], [30, 0], [32, 3], [32, 62], [29, 66], [13, 66], [13, 0]], [0, 0, 0], 'z', { seg: 44 }); W.flush(flo);
    const chain = new TH.InstancedMesh(new TH.TorusGeometry(3, 0.75, 6, 14), chrome, 60); chain.frustumCulled = false; g.add(chain);
    /* water: cut faces, free surfaces, a film on the bowl wall while it flushes */
    const wF = S.mat('#4d9fd2', { rough: 0.1, coat: 1, opacity: 0.58 }), wT = S.mat('#a8d6ee', { rough: 0.04, coat: 1, coatRough: 0.02, opacity: 0.66 }), film = S.mat('#7cc0e6', { rough: 0.05, coat: 1, opacity: 0.4 });
    const tank = new TH.Group(); g.add(tank); { const P = half(146, 304, 187, 17), f = new TH.Mesh(new TH.PlaneGeometry(158, 1).rotateX(PI / 2), wF); f.position.set(225, -0.8, 0.5); const t = new TH.Mesh(new TH.ShapeGeometry(W.shape(P)), wT); t.position.z = 1; tank.add(f, t); tank.position.z = ZT; }
    const dyn = (mat, order = 0) => { const m = new TH.Mesh(new TH.BufferGeometry(), mat); m.frustumCulled = false; m.renderOrder = order; g.add(m); return m; }, faces = dyn(wF, 2), leg = dyn(wF, 2), surf = new TH.Mesh(W.grid(64, 1, () => [0, 0, 0]), wT), surf2 = new TH.Mesh(W.grid(64, 1, () => [0, 0, 0]), wT); for (const m of [surf, surf2]) { m.frustumCulled = false; m.renderOrder = 1; g.add(m); }
    const sheet = new TH.Mesh(W.grid(60, KA, (i, j) => { const p = runAt(i + 9, (PI * j) / KA), q = RUN[i + 9], c = [(q[0] + q[2]) / 2, 0, (q[1] + q[3]) / 2 + 60], m = Math.hypot(c[0] - p[0], c[1] - p[1], c[2] - p[2]); return p.map((x, k) => x + (2.2 * (c[k] - x)) / m); }), film); sheet.renderOrder = 1; g.add(sheet);
    const rim = new TH.Mesh(W.merge([[[116, 351], [310, 351], [310, 399], [101, 399], [101, 374], [106, 368], [116, 360]], [[-340, 389], [-326, 383], [-300, 376], [-292, 376], [-292, 398], [-340, 398]]].map((P) => new TH.ShapeGeometry(W.shape(P)).rotateX(PI / 2).translate(0, -0.7, 0))), wF); rim.renderOrder = 2; g.add(rim);
    const streaks = S.lines([], { c: '#ffffff', opacity: 0.85, w: 1.8, add: false }); streaks.renderOrder = 4; g.add(streaks);
    S.add(g);
    const setShape = (m, polys) => { m.geometry.dispose(); m.geometry = polys.length ? W.merge(polys.map((P) => new TH.ShapeGeometry(W.shape(P)).rotateX(PI / 2).translate(0, -0.8, 0))) : new TH.BufferGeometry(); m.visible = polys.length > 0; };
    const free = (m, z, i0, i1, up) => { const p = m.geometry.attributes.position; let n = 0; for (let j = 0; j <= 64; j++) { const a = (PI * j) / 64; let i = i0; while (i < i1 && (up ? runAt(i, a)[2] < z : runAt(i, a)[2] > z)) i++; const q = runAt(i, a), r = runAt(Math.max(i0, i - 1), a), u = Math.abs(q[2] - r[2]) > 1e-6 ? clamp((z - r[2]) / (q[2] - r[2]), 0, 1) : 1; p.setXYZ(2 * j, r[0] + (q[0] - r[0]) * u, r[1] + (q[1] - r[1]) * u, z); p.setXYZ(2 * j + 1, r[0] + (q[0] - r[0]) * u, 0, z); if (i < i1) n++; } p.needsUpdate = true; m.geometry.computeVertexNormals(); m.visible = n > 40; };
    const setBowl = (z, primed) => {
      const all = RA.length - 1, bowl = clipBelow([...RA.slice(9, IL + 1), ...RB.slice(9, IL + 1).reverse()], z), neck = [...RA.slice(IL, IC + 1), ...RB.slice(IL, IC + 1).reverse()];
      setShape(faces, [bowl, primed ? neck : clipBelow(neck, z)].filter((q) => q.length > 3)); free(surf, z, 0, IL + 12, false); if (primed || z < RUN[IL][3] - 1) surf2.visible = false; else free(surf2, Math.min(z, CREST + 14), IL + 6, IC + 1, true);
      const run = RA.slice(IC, all + 1); if (primed) setShape(leg, [[...run, ...RB.slice(IC, all + 1).reverse()]]); else if (z > CREST + 0.6) { const t = clamp((z - CREST) * 0.45, 1.5, 9), o = offsetOf(RA, RB, -1); setShape(leg, [[...run, ...run.map((p, i) => { const k = IC + i; return [p[0] + (o[k][0] - p[0]) * t * (1 - (0.35 * i) / run.length), p[1] + (o[k][1] - p[1]) * t]; }).reverse()]]); } else setShape(leg, []); };
    const Mx = new TH.Matrix4(), Qn = new TH.Quaternion(), Pn = new TH.Vector3(), On = new TH.Vector3(1, 1.5, 1), Tn = new TH.Vector3(), X1 = new TH.Vector3(0, 1, 0), Spin = new TH.Quaternion(), LC = 248;
    // a chain of fixed length: straight when taut, hanging in a loop when slack
    const setChain = (a, b) => { let s = 0; const at = (u) => [a[0] + (b[0] - a[0]) * u - 0.3 * s * Math.sin(PI * u), a[1] + (b[1] - a[1]) * u + 0.95 * s * Math.sin(PI * u), a[2] + (b[2] - a[2]) * u], len = () => { let l = 0, p = at(0); for (let i = 1; i <= 24; i++) { const q = at(i / 24); l += Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); p = q; } return l; }; if (len() < LC) { let lo = 0, hi = 140; for (let i = 0; i < 14; i++) { s = (lo + hi) / 2; if (len() < LC) lo = s; else hi = s; } } for (let i = 0; i < 60; i++) { const u = (i + 0.5) / 60, p = at(u), q = at(Math.min(1, u + 0.01)); Tn.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]).normalize(); Qn.setFromUnitVectors(X1, Tn); Spin.setFromAxisAngle(X1, i % 2 ? PI / 2 : 0); Qn.multiply(Spin); Pn.set(...p); Mx.compose(Pn, Qn, On); chain.setMatrixAt(i, Mx); } chain.instanceMatrix.needsUpdate = true; };
    return { flap, arm, flo, tank, setBowl, setChain, sheet, rim, streaks };
  }
  Object.assign(M, { RUN, IC, IL, runAt });
  D['toilet-cutaway'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
      if (!st.frame || !st.frame.isConnected) { ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); const row = L.h('div', 'lab-row is-wide', st.frame); st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row); st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1); st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2); st.leg = L.h('div', '', st.frame); }
      const cy = cycle(v.vol, v.bar); st.cy = cy; if (!st.keyed || st.keyed !== v.vol + '/' + v.bar) st.t = 0; st.keyed = v.vol + '/' + v.bar;
      L.setText(st.cap1, T(tx`A toilet sawn in half down the middle, running through its cycle. The cut clay is buff, the glaze white. Pressing the handle lifts the red flapper and \(${fmt(v.vol, 1)}\) liters fall from the cistern into the rim and down the wall of the bowl. The bowl rises, the bend behind it fills and siphons the bowl empty, and then the float valve refills the cistern while a side stream tops the bowl back up to the crest. The refill is shown six times faster than life.`, tx`真ん中で二つに切った便器が、一連の動作を繰り返しています。切り口の陶土は淡い褐色、釉薬は白です。レバーを押すと赤いフラッパーが持ち上がり、\(${fmt(v.vol, 1)}\) リットルの水がタンクから縁の中を通り、便器の壁を流れ落ちます。便器の水位が上がり、奥の曲がりが満たされて、サイフォンが便器を空にします。その後、フロート弁がタンクに水を入れ直し、分かれた流れが便器の水位を頂上まで戻します。給水は実際の 6 倍の速さで表示しています。`));
      L.setText(st.cap2, T(tx`The first twelve seconds: depth of water in the cistern above its outlet (blue), and level in the bowl above the crest of the bend (red). The cistern empties fastest at the start, when the head of water above the valve is greatest. The gold points show the moment in the model.`, tx`最初の 12 秒間です。タンクの出口から上の水深（青）と、曲がりの頂上を基準にした便器の水位（赤）を描いています。タンクは、弁の上の水深が最も大きい最初に、最も速く空になります。金色の点は、模型の現在の時刻です。`));
      st.g2.replaceChildren();
      const g = L.fig(st.g2, { x: [0, 12], y: [-6, 25], aspect: 0.95, maxH: 440, pad: { l: 40, r: 20, t: 14, b: 44 }, xlabel: T('time since the handle was pressed (s)', 'レバーを押してからの時間（秒）'), ylabel: T('water level (cm)', '水位（cm）') }); st.fig = g;
      g.hline(0, { c: 'muted', dash: '4 4' }); g.seg([cy.tShut, -6], [cy.tShut, 21], { c: 'c1', w: 1.2, dash: '3 3' }); if (cy.tBreak) g.seg([cy.tBreak, -6], [cy.tBreak, 21], { c: 'c2', w: 1.2, dash: '3 3' }); g.line(cy.tr.filter((q) => q.t <= 12).map((q) => [q.t, q.hc * 100]), { c: 'c1', w: 2.8 }); g.line(cy.tr.filter((q) => q.t <= 12).map((q) => [q.t, q.h * 100]), { c: 'c2', w: 2.4 });
      g.text(8.6, cy.tr[Math.min(cy.tr.length - 1, Math.round(8.6 / 0.05))].hc * 100 + 1.2, T('cistern', 'タンク'), { small: true, layer: 'main' }); g.text(8.6, cy.tr[Math.min(cy.tr.length - 1, Math.round(8.6 / 0.05))].h * 100 + 1.2, T('bowl', '便器'), { small: true, layer: 'main' });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('cistern; flapper closes', 'タンク、フラッパーが閉じる') }, { c: 'c2', label: T('bowl; siphon breaks', '便器、サイフォンが切れる') }]);
      ctx.readout([
        { k: T('cistern level falls by', 'タンクの水位が下がる量'), v: tx`\(${fmt(cy.drop * 100, 1)}\ \mathrm{cm}\)` },
        { k: T('flow from the cistern at the start', '最初のタンクからの流量'), v: tx`\(${fmt(torricelliQ(H0) * 1000, 2)}\ \mathrm{L/s}\)`, tone: 'key' },
        { k: T('flapper closes after', 'フラッパーが閉じるまで'), v: tx`\(${fmt(cy.tShut, 1)}\ \mathrm{s}\)` },
        { k: T('siphon breaks after', 'サイフォンが切れるまで'), v: cy.tBreak ? tx`\(${fmt(cy.tBreak, 1)}\ \mathrm{s}\)` : T('never starts', '始まらない'), tone: cy.tBreak ? 'good' : 'warn' },
        { k: T('ready to flush again after', '次に流せるまで'), v: tx`\(${fmt(cy.tEnd, 0)}\ \mathrm{s}\)` },
      ], T('The water left standing in the bowl is the point of the bend: it blocks the pipe against air from the sewer. The flush must end by putting that seal back.', '便器に残る水こそが、曲がりの役目です。下水からの空気に対して、管をふさぎます。洗浄は、この水の封を元に戻して終わらなければなりません。'));
      const S0 = { dark: document.documentElement.dataset.theme === 'dark' || (document.documentElement.dataset.theme !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches) };
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 1.12 : 1.1, maxH: 660, camera: [-6.8, -16.2, 8.7], target: [-0.05, 0.75, 3.62], fov: 30, keyDir: [-0.62, -0.72, 1.05], envIntensity: S0.dark ? 0.72 : 0.86,
        label: T('3D toilet cut in half, running through a flush. Drag to rotate.', '半分に切った便器が洗浄を繰り返す 3D 表示。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; S.backdrop(); st.tl = buildToilet(S); st.lastZ = null; st.lift = 0;
          const lab = (s2, p, to, o) => S.label(s2, p, { small: true, to, ...o });
          lab(T('float valve', 'フロート弁'), [3.75, 0, 6.95], [2.86, 1.2, 6.88]); st.lf = lab(T('flapper', 'フラッパー'), [0.35, 0, 5.4], [1.8, 0.2, 4.42], { align: 'end' }); lab(T('crest', '頂上'), [2.6, 0, 3.45], [1.87, -0.02, 2.47]); lab(T('water seal', '水の封'), [-0.9, 0, 0.75], [0.1, -0.02, 1.8], { align: 'middle' }); lab(T('to the drain', '排水管へ'), [3.7, 0, 0.7], [2.5, -0.02, 0.5]);
          const draw = (dt) => { const m = st.tl, cyc = st.cy, tr = cyc.tr, total = 12 + (cyc.tEnd - 12 > 0 ? (cyc.tEnd - 12) / 6 : 0) + 2.5; st.t += dt; if (st.t >= total) { st.t -= total; } const sim = st.t < 12 ? st.t : Math.min(cyc.tEnd, 12 + (st.t - 12) * 6);
            const i = clamp(Math.round(sim / 0.05), 0, tr.length - 1), q = tr[i], zc = ZT + q.hc * 1000; m.tank.children[0].scale.z = q.hc * 1000; m.tank.children[0].position.z = (q.hc * 1000) / 2; m.tank.children[1].position.z = q.hc * 1000; m.flo.position.z = clamp(zc - 40, ZT + 22, ZT + 168);
            // the handle is held for half a second; the hollow flapper then floats until the water has fallen past it
            const still = S.reduced(), ease = (x, to, rate) => x + (to - x) * (still ? 1 : 1 - Math.exp(-dt * rate)), hold = q.open && sim < 0.7 ? 1 : 0; st.press = ease(st.press || 0, hold, 16); const pull = q.open ? Math.asin(clamp((63 * Math.sin(0.42 * st.press) - 7) / 66, 0, 1)) : 0; st.lift = q.open ? Math.max(pull, sim > 0.3 ? ease(st.lift, 1.05, 6) : st.lift) : ease(st.lift, 0, 14); m.flap.rotation.y = st.lift; m.arm.rotation.x = -0.42 * st.press;
            const c = Math.cos(0.42 * st.press), s = Math.sin(0.42 * st.press), tip = [188, 120 - 63 * c, 706 + 63 * s - 3], cl = [244 - 66 * Math.cos(st.lift) + 12 * Math.sin(st.lift), 55, ZT + 16 + 66 * Math.sin(st.lift) + 12 * Math.cos(st.lift)]; m.setChain(tip, cl); { const a = st.lift, x = 244 - 39 * Math.cos(a) + 5 * Math.sin(a), z = ZT + 16 + 39 * Math.sin(a) + 5 * Math.cos(a); st.lf.point([x / 100, 0.2, z / 100]); }
            const zb = Math.round((CREST + q.h * 1000) * 10) / 10; if (zb !== st.lastZ || q.primed !== st.lastP) { m.setBowl(zb, q.primed); st.lastZ = zb; st.lastP = q.primed; }
            const on = q.qc > 1e-5; m.sheet.visible = m.rim.visible = on; if (on) { let i = 0; while (i < 59 && Math.max(RUN[i + 9][1], RUN[i + 9][3]) > zb + 1) i++; m.sheet.geometry.setDrawRange(0, i * 40 * 6); } const rn = (n, k) => { const x = Math.sin(n * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); }, sg = [], pt = (u, lane, y) => { const e = clamp(u, 0, RUN.length - 1.001), n = Math.floor(e), f = e - n, a = RUN[n], b = RUN[n + 1], w = (x) => a[x] + (b[x] - a[x]) * f; return [w(2) + (w(0) - w(2)) * lane, y, w(3) + (w(1) - w(3)) * lane]; };
            if (on) for (let n = 0; n < 34; n++) { const a = PI * rn(n, 1), ph = (st.t * 1.5 + n * 0.6710436) % 1, i0 = 20 + Math.floor(ph * 34), p = runAt(i0, a), r = runAt(i0 + 3, a); if (r[2] > zb) sg.push([[p[0] * 0.985 - 1.5, p[1] * 0.98 - 1, p[2] + 1], [r[0] * 0.985 - 1.5, r[1] * 0.98 - 1, r[2] + 1]]); }
            if (q.primed || q.h > 0.001) { const n0 = q.primed ? 60 : IC, n1 = RUN.length - 2, cnt = q.primed ? 26 : 8; for (let n = 0; n < cnt; n++) { const u = n0 + ((st.t * (q.primed ? 0.9 : 0.5) + (n + 0.5 * rn(n, 3)) / cnt) % 1) * (n1 - n0), lane = q.primed ? 0.1 + 0.8 * rn(n, 2) : 0.97; sg.push([pt(u, lane, -1.6), pt(u + 3.4, lane, -1.6)]); } }
            m.streaks.update(sg);
            if (st.fig) { st.fig.clear('over'); if (sim <= 12) { st.fig.dot(sim, q.hc * 100, { c: 'hl', r: 5 }); st.fig.dot(sim, q.h * 100, { c: 'hl', r: 5 }); } } };
          st.draw = draw; if (S.reduced()) st.t = 1.6; draw(0);
          S.animate((dt) => { if (S.reduced()) return false; draw(Math.min(0.05, dt || 0.016)); return true; });
        },
        update(S) { if (S.reduced() && !st.t) st.t = 1.6; st.lastZ = null; st.draw(0); S.invalidate(); },
        fallback() { st.flat = true; st.v3.replaceChildren(); const f2 = L.fig(st.v3, { x: [-430, 430], y: [-60, 820], equal: true, maxH: 460, axes: false, grid: false }), o = { c: 'ink', fill: 'muted', fo: 0.35, w: 1.2 }; f2.poly([...RA, ...offsetOf(RA, RB, 11).reverse()], o); f2.poly([...RB.slice(17), ...offsetOf(RB, RA, 11).slice(17).reverse()], o); const Q = [...RA.slice(9, IC + 1), ...RB.slice(9, IC + 1).reverse()]; f2.poly(clipBelow(Q, CREST), { c: 'c1', fill: 'c1', fo: 0.4, w: 0 }); f2.line(SKIN.map((q) => [q[1], q[0]]), { c: 'ink', w: 2 }); f2.line(SKIN.map((q) => [q[2], q[0]]), { c: 'ink', w: 2 }); f2.line([[-352, 396], [-345, 412], [-290, 412], [-290, 374]], { c: 'ink', w: 2 }); f2.line([[90, 374], [90, 412], [321, 412], [321, 396]], { c: 'ink', w: 2 }); f2.rect(131, 422, 187, 330, { c: 'ink', fill: 'plate', fo: 1, w: 2 }); f2.rect(145, ZT, 160, 200, { c: 'c1', fill: 'c1', fo: 0.35, w: 0 }); f2.rect(123, 752, 203, 32, o); f2.rect(198, ZT, 45, 14, { c: 'c2', fill: 'c2', fo: 0.8 }); f2.rect(-420, -30, 840, 30, o); },
      });
    },
  };

  /* ================= 3. the float valve ================= */
  D['float-valve'] = {
    render(ctx, v) {
      const R = v.fd / 2, rest = restDepth(v.n, R, v.o, v.bar), force = v.bar * 1e5 * PI * (v.o / 2000) ** 2, need = force / v.n / (1000 * G), qf = fillQmax(v.bar, v.o);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The supply pressure this float can hold shut against how deep it sits in the water. Its buoyancy is multiplied \(${fmt(v.n, 0)}\) times by the lever and concentrated on an opening \(${fmt(v.o, 1)}\) mm across. Where the curve meets the mains pressure (dashed) the valve closes, and the water stops rising. Drag the gold point.`, tx`このフロートが閉じたまま耐えられる給水圧力を、フロートが水に沈む深さに対して描いています。浮力はてこで \(${fmt(v.n, 0)}\) 倍になり、直径 \(${fmt(v.o, 1)}\) mm の開口に集中します。曲線が水道の圧力（破線）と交わるところで弁が閉じ、水位の上昇が止まります。金色の点をドラッグしてください。`));
      const ymax = 12, a = L.fig(c1, { x: [0, v.fd], y: [0, ymax * 1.12], aspect: 0.7, maxH: 350, pad: { l: 44, r: 24, t: 14, b: 44 }, xlabel: T('depth of the float under water (mm)', 'フロートが水に沈む深さ（mm）'), ylabel: T('pressure held (bar)', '耐えられる圧力（bar）') });
      a.line(L.sample(0, v.fd, 80, (d) => Math.min(ymax, holdBar(v.n, R, d, v.o))), { c: 'c1', w: 2.8 }); a.hline(v.bar, { c: 'muted', dash: '5 4' });
      if (isFinite(rest)) a.seg([rest, 0], [rest, v.bar], { c: 'c3', w: 1.4, dash: '4 3' });
      a.handle(isFinite(rest) ? rest : v.fd, v.bar, { c: 'hl', axis: 'y', bounds: [0, v.fd, 1, 10], label: T('mains pressure', '水道の圧力'), onDrag: (x, y) => ctx.set('bar', clamp(Math.round(y * 2) / 2, 1, 10)) });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Time to refill a 6 liter flush against mains pressure, for this opening (blue) and for ones 1 mm smaller and larger. The flow through a small hole goes as the square root of the pressure, so doubling the pressure shortens the wait by less than a third.`, tx`6 リットルの洗浄の後、タンクが満たされるまでの時間を、水道の圧力に対して描いています。青はこの開口、灰色は 1 mm 小さい場合と大きい場合です。小さな穴を通る流量は圧力の平方根に比例するので、圧力を 2 倍にしても、待ち時間は 3 分の 1 も短くなりません。`));
      const b = L.fig(c2, { x: [1, 10], y: [0, 200], aspect: 0.7, maxH: 350, xlabel: T('mains pressure (bar)', '水道の圧力（bar）'), ylabel: T('time to refill 6 L (s)', '6 L の給水時間（秒）') });
      [v.o - 1, v.o + 1].filter((o) => o >= 1.5).forEach((o) => b.line(L.sample(1, 10, 60, (p) => Math.min(200, 0.006 / fillQmax(p, o))), { c: 'muted', w: 1.3 }));
      b.line(L.sample(1, 10, 60, (p) => Math.min(200, 0.006 / fillQmax(p, v.o))), { c: 'c1', w: 2.8 }); b.dot(v.bar, Math.min(200, 0.006 / qf), { c: 'hl', r: 6 });
      L.legend(ctx.host, [{ c: 'c1', label: T('this float and opening', 'このフロートと開口') }, { c: 'muted', dash: true, label: T('mains pressure', '水道の圧力') }, { c: 'c3', dash: true, label: T('where the float comes to rest', 'フロートが落ち着く深さ') }]);
      ctx.readout([
        { k: T('force of the mains on the valve', '水道が弁を押す力'), v: tx`\(${fmt(force, 2)}\ \mathrm{N}\)` },
        { k: T('buoyancy needed at the float', 'フロートに必要な浮力'), v: tx`\(${fmt(force / v.n, 2)}\ \mathrm{N}\ (${fmt(need * 1e6, 0)}\ \mathrm{mL}\ \text{${T('under water', '水中')}})\)`, tone: 'key' },
        { k: T('float comes to rest sunk by', 'フロートが沈んで落ち着く深さ'), v: isFinite(rest) ? tx`\(${fmt(rest, 0)}\ \mathrm{mm}\)` : T('it cannot close the valve', '弁を閉じられない'), tone: isFinite(rest) ? 'good' : 'warn' },
        { k: T('most this float could hold', 'このフロートが耐えられる最大圧力'), v: tx`\(${fmt(holdBar(v.n, R, v.fd, v.o), 1)}\ \mathrm{bar}\)` },
        { k: T('flow with the valve wide open', '弁が全開のときの流量'), v: tx`\(${fmt(qf * 60000, 1)}\ \mathrm{L/min}\)` },
      ], T(isFinite(rest) ? 'The float is a pressure regulator with no power supply: it measures the level and shuts off the mains with the weight of the water it displaces.' : 'The float is fully under water and still cannot hold the valve shut. The cistern would fill until it ran down the overflow tube.', isFinite(rest) ? 'フロートは、電源のいらない調節器です。水位を測り、自分が押しのけた水の重さで水道を止めます。' : 'フロートが完全に沈んでも、弁を閉じたままにできません。タンクの水は、オーバーフロー管から流れ落ちるまで増え続けます。'));
    },
  };
})();
