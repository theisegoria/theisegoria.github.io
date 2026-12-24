'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), mod = (x, m) => ((x % m) + m) % m;

  /* ---------------- models (no DOM) ----------------
   * Helmholtz motion of a bowed string of length L and frequency f, bowed a fraction beta of its length from the
   * bridge at speed vb: the string is two straight pieces meeting at a corner that runs round a parabolic envelope
   * y = 4 ym x (L - x) / L^2 once per period, with ym = vb / (8 f beta). Under the bow the string moves with the
   * hair for a fraction 1 - beta of the period and flies back for beta. The sideways force on the bridge is a
   * sawtooth of amplitude Z vb / beta, Z = sqrt(T mu).
   * Schelleng: Fmax = 2 Z vb / (beta dmu), Fmin = Z^2 vb / (2 R beta^2 dmu).
   * Body: a sum of resonances (air, two body modes, plate modes, the bridge hill).
   */
  const STR = [{ name: 'G', f: 196, T: 44 }, { name: 'D', f: 293.66, T: 43 }, { name: 'A', f: 440, T: 54 }, { name: 'E', f: 659.26, T: 76 }], LEN = 0.325, DMU = 0.5, RB = 15;
  const mu = (s) => STR[s].T / (2 * LEN * STR[s].f) ** 2;
  const Zc = (s) => Math.sqrt(STR[s].T * mu(s));
  const yMax = (vb, f, beta) => vb / (8 * f * beta);
  const envelope = (x, ym) => 4 * ym * x * (1 - x);                                                    // x as a fraction of the length from the bridge
  function kink(phase) { const p = mod(phase, 1); return p < 0.5 ? { x: 2 * p, sign: 1 } : { x: 2 - 2 * p, sign: -1 }; }
  function stringShape(x, phase, ym) { const k = kink(phase), yk = k.sign * envelope(k.x, ym); if (k.x <= 1e-9) return 0; if (k.x >= 1 - 1e-9) return 0; return x <= k.x ? (yk * x) / k.x : (yk * (1 - x)) / (1 - k.x); }
  const bowVelocity = (phase, vb, beta) => { const p = mod(phase, 1); return p < beta / 2 || p > 1 - beta / 2 ? (-vb * (1 - beta)) / beta : vb; };   // slip centred on phase 0
  const bridgeForce = (phase, vb, beta, Z) => { const p = mod(phase, 1); return ((Z * vb) / beta) * (1 - 2 * p); };
  const fMax = (vb, beta, Z) => (2 * Z * vb) / (beta * DMU);
  const fMin = (vb, beta, Z) => (Z * Z * vb) / (2 * RB * beta * beta * DMU);
  const regime = (F, vb, beta, Z) => (F > fMax(vb, beta, Z) ? 2 : F < fMin(vb, beta, Z) ? 0 : 1);
  const MODES = [[275, 14, 0.55], [460, 24, 1.0], [550, 24, 0.95], [800, 18, 0.5], [1050, 16, 0.5], [1350, 14, 0.45], [2500, 2.2, 1.1]];
  const body = (f) => { let s = 0.0009; for (const [f0, Q, A] of MODES) s += (A * A) / (1 + Q * Q * (f / f0 - f0 / f) ** 2); return Math.sqrt(s) / (1 + (f / 5200) ** 4); };
  const partial = (n, f0) => body(n * f0) / n;
  const airResonance = (areaCm2, volL, leffMm) => (343 / TAU) * Math.sqrt((areaCm2 * 1e-4) / (volL * 1e-3 * leffMm * 1e-3));
  const M = { STR, LEN, DMU, RB, mu, Zc, yMax, envelope, kink, stringShape, bowVelocity, bridgeForce, fMax, fMin, regime, MODES, body, partial, airResonance };
  (window.LabModels = window.LabModels || {}).violins = M;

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

  /* ================= 1. Helmholtz motion ================= */
  D['helmholtz-motion'] = {
    render(ctx, v) {
      const s = 2, f = STR[s].f, Z = Zc(s), beta = v.beta / 100, vb = v.vb / 100, ym = yMax(vb, f, beta), ph = v.ph / 100, k = kink(ph);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`A bowed string at one instant, with its sideways movement enlarged. It does not swing as a smooth curve. It is two straight pieces joined at a sharp corner, and the corner races round the dashed outline, bridge to nut and back, once for every vibration. The bow (gold bar) is \(${fmt(v.beta, 0)}\) per cent of the way from the bridge. Drag the gold point to move the corner.`, tx`弓で弾いた弦のある瞬間の形で、横への動きを拡大しています。弦は、滑らかな曲線として振れるのではありません。鋭い角でつながった 2 本のまっすぐな部分からなり、その角が、破線の輪郭に沿って、ブリッジからナットへ、そして戻るまでを、1 回の振動ごとに一周します。弓（金色の棒）は、ブリッジから \(${fmt(v.beta, 0)}\) % の位置にあります。金色の点をドラッグして、角を動かしてください。`));
      const a = L.fig(c1, { x: [0, 1], y: [-1.3, 1.62], aspect: 0.66, maxH: 340, pad: { l: 44, r: 24, t: 14, b: 44 }, xlabel: T('along the string (bridge to nut)', '弦に沿った位置（ブリッジからナットまで）'), ylabel: T('sideways (1 = most at the middle)', '横への変位（1 = 中央での最大）'), ticksX: [[0, T('bridge', 'ブリッジ')], [0.5, '½'], [1, T('nut', 'ナット')]] });
      a.line(L.sample(0, 1, 80, (x) => envelope(x, 1)), { c: 'muted', w: 1.2, dash: '4 3' }); a.line(L.sample(0, 1, 80, (x) => -envelope(x, 1)), { c: 'muted', w: 1.2, dash: '4 3' }); a.rect(beta - 0.012, -1.3, 0.024, 2.55, { c: 'hl', fill: 'hl', fo: 0.35, nostroke: true }); a.text(beta + 0.025, -1.2, T('bow', '弓'), { small: true, anchor: 'start', layer: 'main' });
      a.line([[0, 0], [k.x, k.sign * envelope(k.x, 1)], [1, 0]], { c: 'c1', w: 2.8 });
      a.handle(k.x, k.sign * envelope(k.x, 1), { c: 'hl', bounds: [0.01, 0.99, -1.3, 1.3], label: T('the corner', '角'), onDrag: (x, y) => ctx.set('ph', clamp(Math.round((y >= 0 ? x / 2 : 1 - x / 2) * 50) * 2, 0, 98)) });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Speed of the string where the bow touches it (blue) and the sideways push of the string on the bridge (red), through two vibrations. While the corner is on the far side of the bow the string sticks to the hair and travels with it. When the corner passes under the bow it tears the string free, and the string slips back fast until the corner returns. The bridge feels a steady ramp and a sudden reversal: a sawtooth.`, tx`弓が触れている位置での弦の速さ（青）と、弦がブリッジを横に押す力（赤）を、2 回の振動にわたって描いています。角が弓の向こう側にある間、弦は弓の毛に張り付いて、一緒に動きます。角が弓の下を通ると、弦は引きはがされ、角が戻るまで速く滑り戻ります。ブリッジは、一定の傾きで増える力と、突然の反転を感じます。のこぎり波です。`));
      const b = L.fig(c2, { x: [0, 2], y: [-1.3, 1.62], aspect: 0.66, maxH: 340, pad: { l: 44, r: 24, t: 14, b: 44 }, xlabel: T('time (vibrations)', '時間（振動の回数）'), ylabel: T('scaled', '相対値') });
      const vs = (vb * (1 - beta)) / beta; b.hline(0, { c: 'muted' }); const pv = []; for (let i = 0; i < 2; i++) { pv.push([i, -1], [i + beta / 2, -1], [i + beta / 2, vb / vs], [i + 1 - beta / 2, vb / vs], [i + 1 - beta / 2, -1], [i + 1, -1]); } b.line(pv, { c: 'c1', w: 2.4 }); b.line([[0, 1], [1, -1], [1, 1], [2, -1]], { c: 'c2', w: 2.4 }); b.vline(ph, { c: 'muted', dash: '4 3' });
      L.legend(ctx.host, [{ c: 'c1', label: T('string; its speed under the bow', '弦、弓の下での速さ') }, { c: 'c2', label: T('force on the bridge', 'ブリッジにかかる力') }, { c: 'muted', dash: true, label: T('outline the corner follows', '角がたどる輪郭') }]);
      ctx.readout([
        { k: T('string sticks to the bow for', '弦が弓に張り付いている時間'), v: tx`\(${fmt(100 - v.beta, 0)}\ \%\ \text{${T('of each vibration', '（1 回の振動のうち）')}}\)` },
        { k: T('speed while sticking, while slipping', '張り付いているとき、滑っているときの速さ'), v: tx`\(${fmt(vb * 100, 0)},\ ${fmt(vs * 100, 0)}\ \mathrm{cm/s}\)`, tone: 'key' },
        { k: T('widest swing, at the middle', '中央での最大の振れ幅'), v: tx`\(\pm${fmt(ym * 1000, 2)}\ \mathrm{mm}\)` },
        { k: T('force on the bridge swings by', 'ブリッジにかかる力の振れ幅'), v: tx`\(\pm${fmt((Z * vb) / beta, 2)}\ \mathrm{N}\)` },
        { k: T('the corner travels at', '角が進む速さ'), v: tx`\(${fmt(2 * LEN * f, 0)}\ \mathrm{m/s}\)` },
      ], T('Bow faster, or nearer the bridge, and the swing and the force both grow: that is how a violinist plays louder. The pitch does not change, because the corner still takes the same time to go round.', '弓を速く動かすか、ブリッジに近づけると、振れ幅も力も大きくなります。バイオリニストは、こうして音を大きくします。角が一周する時間は変わらないので、音の高さは変わりません。'));
    },
  };

  /* ================= 2. bowing a violin (3D) ================= */
  /* A full-size violin in millimeters: body 355 long, 167, 110 and 207 wide across the bouts, stop 195, neck 130, sounding
   * string 325; outline and f-holes traced from museum photographs of a Cremonese instrument, the rest from workshop
   * tables (bridge 41 x 33, bass bar 265 x 12, post 6, fingerboard 270 x 42.5 to 24.5 on a 39.5 radius). x runs from the
   * end button to the scroll, z up from the joint of the top; seen from the front the G string is at +y and E at -y. */
  const HALF = [
    ...spline([[0, 0], [1.6, 34], [7.6, 60], [20, 82], [39, 96], [60, 102.6], [79, 103.5], [98.6, 100], [118, 94], [133.5, 90.6], [143.5, 91.2]], 7, [1.6, -34]),
    ...spline([[149.6, 90.2], [150.2, 84], [152.2, 77], [157.5, 69.6], [167, 62.6], [182, 57], [200, 55], [213, 56.4], [222.5, 61], [227.2, 67.5], [228.4, 74.6]], 6),
    ...spline([[234, 77.4], [239.5, 74.9], [246, 74.4], [257, 77.8], [273, 82.4], [292, 83.7], [309, 81], [326, 72.8], [341, 59], [350.4, 40], [354.4, 20], [355, 0]], 7, null, [354.4, -20]),
  ];
  const OUTL = [...HALF.map((p) => [p[0], -p[1]]), ...HALF.slice(1, -1).reverse()];
  const halfW = (x) => { let m = 0; for (let i = 1; i < HALF.length; i++) { const [a, b] = [HALF[i - 1], HALF[i]]; if ((x - a[0]) * (x - b[0]) <= 0 && a[0] !== b[0]) { const w = a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]); if (!m || w < m) m = w; } } return m; };
  const XB = 160, XN = 485, HT = 16, HK = 15, RIB = 30, EDGE = [[2.6, 0], [0.9, 0.1], [0.15, 0.9], [0, 2], [0.35, 3.1], [1.3, 3.9], [2.4, 4], [3.8, 3.7], [5.6, 3.25], [8, 3.1], [11, 3.4]];
  const cAxis = (x) => 70 + (225 * x) / 355, ridge = (c, H) => H - 1.4 * ((c - 182) / 112) ** 2, swell = (u) => Math.sin((PI / 2) * u) ** 1.6;
  const archAt = (x, y, H = HT) => { const w = halfW(x), d = w - Math.abs(y); return 3.4 + (ridge(cAxis(x), H) - 3.4) * swell(clamp((d - 11) / (w - 11), 0, 1)); };
  // the f-hole on one side as [x, half-breadth from the center line]: two eyes and a stem of changing width
  const FEYES = [[188, 24.6, 3.1], [134, 58.6, 4.4]];
  const FSTEM = (() => { const c = spline([[189, 25.4], [193.4, 28.2], [193.8, 32.2], [187.6, 36.6], [177, 38.6], [159, 40], [145, 41.6], [133.6, 44.4], [127, 49], [126.6, 54.4], [131.5, 58.6]], 8), wd = [1.4, 1.7, 2.6, 4.6, 5.8, 6.3, 6.1, 5, 3.2, 1.8, 1.4], n = c.length - 1, L1 = [], R1 = []; c.forEach((p, i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(n, i + 1)], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, q = (i / n) * (wd.length - 1), j = Math.min(wd.length - 2, Math.floor(q)), w = (wd[j] + (wd[j + 1] - wd[j]) * (q - j)) / 2, nx = -(b[1] - a[1]) / m, ny = (b[0] - a[0]) / m; const nick = Math.abs(p[0] - 158.5) < 1.6 ? 1.3 : 0; L1.push([p[0] + nx * (w + nick), p[1] + ny * (w + nick)]); R1.push([p[0] - nx * (w + nick), p[1] - ny * (w + nick)]); }); return L1.concat(R1.reverse()); })();
  const BRIDGE = (() => { const h = [[0, 8.8], [3.8, 8.3], [7, 6.2], [8.7, 3.2], [9, 1.3], [9.6, 0], [20.6, 0], [20.9, 1.4], [17.2, 3.1], [14, 4.8], [12.8, 7.4], [13.5, 9.8], [15.6, 11.2], [15.9, 12.6], [13.6, 13.1], [10.7, 12.9], [8.5, 14.2], [7.7, 16.2], [8.5, 18], [10.7, 18.7], [12.9, 17.5], [14.7, 16.2], [17.2, 16.1], [18.4, 18], [18.7, 22], [19.1, 28.4]], top = []; for (let i = 0; i <= 14; i++) { const y = 19.1 - (19.1 * i) / 14; top.push([y, 33 - (42 - Math.sqrt(42 * 42 - y * y))]); } const r = h.concat(top.slice(1)); return r.concat(r.slice(1, -1).reverse().map((q) => [-q[0], q[1]])); })();
  const HEART = [[0, 16.6], [2.2, 19], [3.6, 21.2], [3.2, 23], [1.6, 23.4], [0, 22.2], [-1.6, 23.4], [-3.2, 23], [-3.6, 21.2], [-2.2, 19]];
  // strings, k = 0 G, 1 D, 2 A, 3 E: height and place across the instrument at x
  const YB = [16.8, 5.6, -5.6, -16.8], YN = [8.2, 2.75, -2.75, -8.2], along = (x) => (x - XB) / (XN - XB);
  const zBoard = (x) => 43 - 0.1205 * (x - XB), sagR = (R, y) => R - Math.sqrt(R * R - y * y);
  const strY = (k, x) => YB[k] + (YN[k] - YB[k]) * along(x), strZ = (k, x) => { const b = HT + 33.4 - sagR(42, YB[k]), n = zBoard(XN) + 0.9 - sagR(39.5, YN[k]); return b + (n - b) * along(x); };
  // the bow lies along the tangent that touches one string and clears its neighbors
  const bowTilt = (k, x) => { const s = (a, b) => (strZ(b, x) - strZ(a, x)) / (strY(b, x) - strY(a, x)), s01 = s(0, 1), s12 = s(1, 2), s23 = s(2, 3); return Math.atan([2 * s01 - (s01 + s12) / 2, (s01 + s12) / 2, (s12 + s23) / 2, 2 * s23 - (s12 + s23) / 2][k]); };
  const HAIR = 650, stickH = (() => { const c = spline([[-66, 24.9], [-10, 23.6], [60, 20.4], [180, 15.4], [330, 12.6], [480, 13.6], [580, 16.6], [640, 19.8], [660, 21]], 8); return (l) => table(c, l); })(), stickR = (l) => table([[-66, 4.3], [120, 4.2], [400, 3.5], [650, 2.7]], l);

  function violinPaint(S, back) {
    const W2 = 2048, s = W2 / 355, H2 = Math.round(208 * s), cv = document.createElement('canvas'); cv.width = W2; cv.height = H2;
    const g = cv.getContext('2d'), X = (x) => x * s, Y = (y) => (104 - y) * s, path = (pts) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1])))); g.closePath(); }; let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    g.fillStyle = back ? '#9c4d1a' : '#b46d25'; g.fillRect(0, 0, W2, H2);
    const glow = (x, y, r, c0, c1) => { const q = g.createRadialGradient(X(x), Y(y), 0, X(x), Y(y), r * s); q.addColorStop(0, c0); q.addColorStop(1, c1); g.fillStyle = q; g.fillRect(0, 0, W2, H2); };
    if (back) {
      for (const side of [1, -1]) { g.save(); g.beginPath(); g.rect(0, side > 0 ? 0 : H2 / 2, W2, H2 / 2); g.clip(); let x = -140; while (x < 500) { const w = 3 + 6 * rnd(), a = 0.1 + 0.26 * rnd(); g.strokeStyle = rnd() < 0.5 ? `rgba(70,24,4,${a})` : `rgba(240,170,90,${a * 0.8})`; g.lineWidth = w * s; g.beginPath(); const y0 = 0, y1 = side * 110, tilt = side * 0.24, j = 4 * (rnd() - 0.5); g.moveTo(X(x), Y(y0)); g.quadraticCurveTo(X(x + tilt * y1 * 0.5 + j), Y(y1 / 2), X(x + tilt * y1), Y(y1)); g.stroke(); x += w * (0.7 + 0.5 * rnd()); } g.restore(); }
      g.strokeStyle = 'rgba(50,18,4,.5)'; g.lineWidth = 0.5 * s; g.beginPath(); g.moveTo(0, Y(0)); g.lineTo(W2, Y(0)); g.stroke();
    } else {
      glow(80, 0, 120, 'rgba(222,160,74,.55)', 'rgba(222,160,74,0)'); glow(292, 0, 95, 'rgba(222,160,74,.5)', 'rgba(222,160,74,0)'); glow(188, 0, 62, 'rgba(120,48,12,.4)', 'rgba(120,48,12,0)');
      for (const sd of [1, -1]) { let y = 0.3; while (y < 104) { const a = 0.12 + 0.2 * rnd(), k = 0.5 * (rnd() - 0.5); g.strokeStyle = `rgba(84,38,10,${a})`; g.lineWidth = (0.28 + 0.25 * rnd()) * s; g.beginPath(); g.moveTo(0, Y(sd * y)); g.bezierCurveTo(W2 * 0.3, Y(sd * (y + k)), W2 * 0.7, Y(sd * (y - k)), W2, Y(sd * y)); g.stroke(); y += 0.75 + 0.012 * y + 0.35 * rnd(); } }
    }
    g.lineJoin = 'round'; for (let w = 48; w > 5; w -= 2.4) { path(OUTL); g.strokeStyle = 'rgba(74,24,5,.034)'; g.lineWidth = w * s; g.stroke(); }
    const ins = OUTL.map((p, i) => { const a = OUTL[(i + OUTL.length - 1) % OUTL.length], b = OUTL[(i + 1) % OUTL.length], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - ((b[1] - a[1]) / m) * 4.3, p[1] + ((b[0] - a[0]) / m) * 4.3]; }).filter((p) => Math.min(...OUTL.map((q) => Math.hypot(p[0] - q[0], p[1] - q[1]))) > 4);
    path(ins); g.strokeStyle = '#241008'; g.lineWidth = 1.35 * s; g.stroke(); g.strokeStyle = '#c99a5e'; g.lineWidth = 0.45 * s; g.stroke();
    if (!back) { g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; for (const sd of [1, -1]) { path(FSTEM.map((p) => [p[0], sd * p[1]])); g.fill(); for (const [x, y, r] of FEYES) { g.beginPath(); g.arc(X(x), Y(sd * y), r * s, 0, TAU); g.fill(); } } }
    const t = new S.THREE.CanvasTexture(cv); t.colorSpace = S.THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  function buildViolin(S) {
    const W = workshop(S), TH = W.TH, g = new TH.Group(); g.scale.setScalar(0.01);                       // modelled in mm, 1 unit = 100 mm
    const topM = S.mat('#ffffff', { map: violinPaint(S, false), rough: 0.34, coat: 0.85, coatRough: 0.16 }), backM = S.mat('#ffffff', { map: violinPaint(S, true), rough: 0.32, coat: 0.9, coatRough: 0.14 }); topM.alphaTest = 0.5; backM.map.wrapS = backM.map.wrapT = TH.RepeatWrapping;
    const varnish = S.mat('#98501f', { rough: 0.32, coat: 0.9, coatRough: 0.14 }), ebony = S.mat('#15110e', { rough: 0.42, coat: 0.35, coatRough: 0.3 }), maple = S.mat('#dcb988', { rough: 0.55, coat: 0.15 }), neckM = S.mat('#c08a50', { rough: 0.5, coat: 0.25 }), dark = S.mat('#140a05', { rough: 1, coat: 0 }), spruce = S.mat('#ecd3a0', { rough: 0.7, coat: 0 }), steel = S.mat('#dfe3e8', { metal: 1, rough: 0.22 }), silver = S.mat('#e4e6ea', { metal: 1, rough: 0.2 }), pern = S.mat('#51260f', { rough: 0.3, coat: 0.8 }), pearl = S.mat('#e9ecea', { rough: 0.2, coat: 1, iridescence: 0.7 }), leather = S.mat('#1c1512', { rough: 0.85, coat: 0 }), ivory = S.mat('#efe7d3', { rough: 0.4 });
    /* the box: arched plates with a rounded, overhanging edge, purfling and a channel inside it, on ribs 30 high */
    const N = OUTL.length, MU = 17, uv = (i, j, p) => [p[0] / 355, (p[1] + 104) / 208];
    const plate = (H, drop, flip) => W.grid(N, EDGE.length - 1 + MU, (i, j) => { const O = OUTL[i % N], c = cAxis(O[0]), dx = c - O[0], dy = -O[1], l = Math.hypot(dx, dy); let d, z; if (j < EDGE.length) [d, z] = EDGE[j]; else { const u = (j - EDGE.length + 1) / MU; d = 11 + (l - 11) * u; z = 3.4 + (ridge(c, H) - 3.4) * swell(u); } if (drop) z = Math.max(-1, z - drop); return [O[0] + (dx / l) * d, O[1] + (dy / l) * d, flip ? -RIB - z : z]; }, uv);
    W.put(topM, plate(HT, 0)); W.put(backM, plate(HK, 0, true)); W.put(dark, plate(HT, 3.6));
    { let a = 0; const at = [0]; for (let i = 1; i <= N; i++) { const p = OUTL[i % N], q = OUTL[i - 1]; a += Math.hypot(p[0] - q[0], p[1] - q[1]); at.push(a); } W.put(backM, W.grid(N, 1, (i, j) => { const O = OUTL[i % N], c = cAxis(O[0]), l = Math.hypot(c - O[0], O[1]); return [O[0] + ((c - O[0]) / l) * 2.8, O[1] - (O[1] / l) * 2.8, j ? 0.3 : -RIB - 0.3]; }, (i, j) => [at[i] / 355, 0.62 + 0.14 * j])); }
    for (const sd of [1, -1]) { const inStem = (p) => { let c = false; for (let i = 0, j = FSTEM.length - 1; i < FSTEM.length; j = i++) { const a = FSTEM[i], b = FSTEM[j]; if (a[1] > p[1] !== b[1] > p[1] && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) c = !c; } return c; }, inEye = (p) => FEYES.some((e) => Math.hypot(p[0] - e[0], p[1] - e[1]) < e[2] - 0.02); const wall = (pts, skip) => pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; if (skip([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2])) return; W.put(spruce, W.grid(1, 1, (a, b) => { const r = a ? q : p; return [r[0], sd * r[1], archAt(r[0], r[1]) - (b ? 3.4 : 0.05)]; })); }); wall(FSTEM, inEye); FEYES.forEach((e) => wall(L.seq(26, (i) => [e[0] + e[2] * Math.cos((TAU * i) / 26), e[1] + e[2] * Math.sin((TAU * i) / 26)]), inStem)); }
    W.rod(backM, 10.6, 4, [355, 0, -RIB - 2.05]);
    /* neck, fingerboard, nut */
    const wF = (x) => 42.5 - (18 * (x - 215)) / 270, zLow = (x) => zBoard(x) - sagR(39.5, wF(x) / 2) - 5.5;
    const boardSec = (x, up = 0) => { const w = wF(x), s = []; for (let i = 0; i <= 14; i++) { const y = -w / 2 + (w * i) / 14; s.push([x, y, zBoard(x) + up - sagR(39.5, y)]); } s.push([x, w / 2, zLow(x)], [x, -w / 2, zLow(x)]); return s; };
    W.put(ebony, W.loft(L.seq(8, (i) => boardSec(215 + (270 * i) / 7)))); W.put(ebony, W.loft([boardSec(485, 0.5), boardSec(490.5, 0.2)]));
    { const dep = [[357, 44], [361, 35], [366, 25], [372, 18.5], [382, 14.2], [400, 12.8], [440, 12.2], [488, 11.6]], ex = [[357, 0.3], [372, 0.5], [390, 0.62]], xs = [356, 358, 360, 363, 366, 369, 373, 378, 384, 394, 420, 450, 480, 490.5]; W.put(neckM, W.loft(xs.map((x) => { const d = table(dep, x), e = table(ex, x), hw = (wF(x) / 2) * 0.985, s = []; for (let i = 0; i <= 22; i++) { const a = (PI * i) / 22, c = Math.cos(a), taper = 1 - 0.3 * clamp((d - 18) / 26, 0, 1) * Math.sin(a); s.push([x, hw * taper * Math.sign(c) * Math.abs(c) ** e, zLow(x) - d * Math.sin(a) ** 0.92]); } return s; }), { crease: 50 })); }
    /* pegbox, volute, pegs */
    const front = [[490, 2.4], [546, -15.4], [552, -19], [560, -25.5], [567, -29]], rear = [[490, -14.6], [500, -20.5], [515, -28.6], [535, -36], [553, -40], [567, -41]], hwP = [[490, 12.25], [553, 9.8], [567, 9.4]];
    W.put(varnish, W.loft([490, 493.9, 494, 500, 508, 516, 526, 536, 545.9, 546, 552, 557, 562, 567].map((x) => { const f = table(front, x), b = table(rear, x), h = table(hwP, x), c = x > 493.95 && x < 545.95 ? b + 7 : f - 0.03, i = h - 5; const e = 0.12 + 0.88 * clamp((563 - x) / 24, 0, 1); return [[h, f], [h, b + 7 * e], [h - 0.9 * e, b + 3.6 * e], [h - 3 * e, b + 1.3 * e], [h * 0.45, b + 0.2 * e], [0, b], [-h * 0.45, b + 0.2 * e], [-h + 3 * e, b + 1.3 * e], [-h + 0.9 * e, b + 3.6 * e], [-h, b + 7 * e], [-h, f], [-i, f], [-i, c], [i, c], [i, f]].map((q) => [x, q[0], q[1]]); }), { crease: 40 }));
    { const cx = 565.5, cz = -17, Rv = (p) => 24 * 2 ** (-p / TAU), Yv = (p) => table([[0, 9.4], [1.2, 8.2], [2.4, 7.1], [PI, 6.9], [4.2, 7.6], [TAU, 10], [2.6 * PI, 12], [3.4 * PI, 14.6], [4.2 * PI, 17], [5.2 * PI, 19.6]], p), END = 5.2 * PI, n = 190, at = (p, r, y) => [cx + r * Math.cos(p - PI / 2), y, cz + r * Math.sin(p - PI / 2)];
      W.put(varnish, W.crease(W.grid(n, 16, (i, j) => { const p = (END * i) / n, t = j / 8 - 1, a = Math.abs(t), fl = a < 0.12 ? 0.5 * (1 - a / 0.12) : 0; return at(p, Rv(p) * (1 - 0.045 * clamp(p / 1.1, 0, 1) * Math.sin(PI * clamp((a - 0.12) / 0.8, 0, 1))) + fl * 0.4 * clamp(p / 1.1, 0, 1) - (a > 0.92 ? 0.35 : 0), t * Yv(p)); }), 50));
      for (const sd of [1, -1]) { W.put(varnish, W.crease(W.grid(n, 8, (i, j) => { const p = (END * i) / n, s = j / 8, r1 = p + TAU <= END ? Rv(p + TAU) * 0.985 : Math.min(Rv(p) * 0.98, 2.4); return at(p, Rv(p) - 0.35 + (r1 - Rv(p) + 0.35) * s, sd * (Yv(p) - 1.7 * clamp(p / 1.1, 0, 1) * Math.sin(PI * s) ** 0.8)); }), 50)); W.turn(varnish, [[4.5, -3], [4.5, 2.4], [4.1, 3.2], [2.6, 3.9], [0, 4.1]], [cx, sd * 17, cz], 'y', { rot: sd > 0 ? [0, 0, 0] : [PI, 0, 0], seg: 36 }); } }
    const PEG = [[495, 1], [521, 1], [532.5, -1], [507.5, -1]];
    PEG.forEach(([x, sd], k) => { const z = table(front, x) - 10.5; W.bar(ebony, [x, -sd * 15, z], [x, sd * 24, z], 2.9, { r2: 3.7, seg: 20 }); W.turn(ebony, [[0, 0], [4.6, 0], [5.4, 1.2], [4.8, 2.6], [3.6, 3.2], [3.2, 6]], [x, sd * 19, z], 'y', { rot: sd > 0 ? [0, 0, 0] : [PI, 0, 0], seg: 24 }); const an = [0.5, -0.25, 0.7, 0.1][k]; W.ball(ebony, 1, [x, sd * 34, z], [9.6, 10.2, 3.6], { rot: [0, an, 0] }); W.ball(ebony, 1.4, [x, sd * 44.6, z]);
      const y0 = YN[k], z0 = strZ(k, XN); W.bar(steel, [490, y0 * 0.97, z0 - 0.6], [x, y0 * 0.45, z + 3], 0.4, { seg: 6 }); W.rod(steel, 3.75, 4.2, [x, y0 * 0.45, z], 'y', { seg: 20 }); });
    /* bridge, tailpiece, saddle, end button */
    const YZX = new TH.Matrix4().makeBasis(new TH.Vector3(0, 1, 0), new TH.Vector3(0, 0, 1), new TH.Vector3(1, 0, 0));
    { const b = new TH.ExtrudeGeometry(W.shape(BRIDGE, [HEART]), { depth: 1, bevelEnabled: false }), p = b.attributes.position, a0 = archAt(XB, 0); for (let i = 0; i < p.count; i++) { const y = p.getX(i), z = p.getY(i); p.setZ(i, (p.getZ(i) - 0.5) * (4.4 - (3 * z) / 33)); p.setY(i, z + a0 + (archAt(XB, y) - a0) * clamp(1 - z / 10, 0, 1)); } b.applyMatrix4(YZX); W.put(maple, W.crease(b, 30), [XB, 0, 0]); }
    { const hw = [[-2, 5.5], [0, 7.5], [4, 9], [12, 10], [32, 11], [60, 13.8], [82, 17.6], [98, 20.8], [105, 21.8], [108, 21]], zc = (x) => 12.5 + (20 * x) / 108; W.put(ebony, W.loft([-2, 0, 4, 12, 24, 40, 56, 70, 82, 92, 100, 105, 108].map((x) => { const h = table(hw, x), s = [], cr = 2 + (h / 21) * 4; for (let i = 0; i <= 16; i++) { const y = -h + (2 * h * i) / 16; s.push([x, y, zc(x) + cr * (1 - (y / h) ** 2)]); } s.push([x, h * 0.96, zc(x) - 2.2], [x, -h * 0.96, zc(x) - 2.2]); return s; }), { crease: 40 }));
      W.block(ebony, 6, 34, 6.5, [2.6, 0, 6.4], { b: 1 }); W.turn(ebony, [[0, 15], [5, 15], [7, 13], [7.2, 9], [5, 5.5], [5.4, 3], [4, 0]], [0.6, 0, -15], 'x', { rot: [0, PI, 0], seg: 28 }); for (const s of [1, -1]) W.pipe(ebony, [[12, s * 3.4, 11.6], [1, s * 3.6, 10.4], [-1.4, s * 3.8, 7], [-2.6, s * 4.4, -8], [-3.2, s * 3, -18]], 0.9, { radial: 8 });
      for (let k = 0; k < 4; k++) { const y = YB[k] * 0.74, x = 104, z = zc(x) + 6 * (1 - (y / 21.8) ** 2) + 0.4; W.bar(steel, [XB, YB[k], strZ(k, XB)], [x, y, z], 0.4, { seg: 6 }); W.ball(steel, 1.5, [x - 6, y, z - 0.2]); } W.turn(silver, [[0, 5.6], [2.6, 5.2], [2.8, 0.6], [1.4, 0], [1.3, -5]], [92, YB[3] * 0.72, zc(92) + 5.6], 'z', { seg: 20 }); W.block(silver, 14, 3, 1.4, [97, YB[3] * 0.72, zc(97) + 4.6], { b: 0.4 }); }
    const shell = W.flush(g); shell.forEach((m) => { m.renderOrder = m.material === topM || m.material === backM || m.material === dark || m.material === varnish || m.material === neckM || m.material === spruce ? 0 : 2; });
    /* the two hidden parts, painted through whatever wood hides them */
    const ghost = (c) => { const m = S.mat(c, { rough: 0.55, coat: 0.2 }); m.blending = TH.CustomBlending; m.blendSrc = TH.SrcAlphaFactor; m.blendDst = TH.OneMinusSrcAlphaFactor; m.blendSrcAlpha = TH.OneFactor; m.blendDstAlpha = TH.OneMinusSrcAlphaFactor; m.opacity = 0.78; m.depthFunc = TH.GreaterDepth; m.depthWrite = false; m.side = TH.FrontSide; return m; };
    W.put(ghost('c3'), W.loft(L.seq(27, (i) => { const u = i / 26, x = 47 + 265 * u, y = 19 - 5 * u, h = 3 + 9 * Math.sin(PI * u) ** 0.7, z = archAt(x, y) - 3; return [[x, y - 2.75, z], [x, y + 2.75, z], [x, y + 2.75, z - h + 1.2], [x, y + 1.2, z - h], [x, y - 1.2, z - h], [x, y - 2.75, z - h + 1.2]]; })));
    W.rod(ghost('c2'), 3, archAt(154, -17) - 3 + RIB + 12, [154, -17, (archAt(154, -17) - 3 - RIB - 12) / 2], 'z', { seg: 24 });
    W.flush(g, { cast: false, order: 1 }).forEach((m) => { m.receiveShadow = false; m.userData.noOcclude = true; });
    /* strings: each open string on its own mesh, so that the one being bowed can move */
    const strings = L.seq(4, (k) => { const a = [XB, strY(k, XB), strZ(k, XB)], b = [XN + 2, strY(k, XN + 2), strZ(k, XN + 2)]; W.bar(steel, a, b, [0.5, 0.45, 0.4, 0.32][k], { seg: 8 }); const m = W.flush(g, { order: 2 })[0]; return m; });
    const hot = S.mat('hl', { rough: 0.35, coat: 0.4 }), rods = L.seq(3, () => { const m = new TH.Mesh(new TH.CylinderGeometry(0.95, 0.95, 1, 10), hot); m.renderOrder = 2; m.castShadow = true; g.add(m); return m; });
    const lens = new TH.Mesh(W.grid(48, 1, () => [0, 0, 0]), S.mat('hl', { opacity: 0.24, coat: 0, rough: 0.8 })); lens.renderOrder = 3; lens.frustumCulled = false; g.add(lens);
    /* the bow, in its own frame: y along the hair from the ferrule, z from the hair to the stick */
    const bow = new TH.Group(); g.add(bow);
    const alongStick = (mat, l0, l1, r, n = 40, k = 22) => W.put(mat, W.grid(n, k, (i, j) => { const l = l0 + ((l1 - l0) * i) / n, a = (TAU * j) / k, q = r(l, i); return [q * Math.cos(a), l, stickH(l) + q * Math.sin(a)]; }));
    alongStick(pern, -52, 646, stickR, 90); alongStick(leather, -1, 20, (l) => stickR(l) + 0.9, 8); alongStick(silver, 20, 92, (l, i) => stickR(l) + 0.45 + 0.3 * (i % 2), 72, 16);
    const side = (mat, pts, w, b, p) => W.put(mat, W.place(W.extrude(pts, w - 2 * b, { bevel: b, bs: 3, crease: 40 }), [0, 0, -(w - 2 * b) / 2]).applyMatrix4(YZX), p);
    side(ebony, [[-48, 1], [-48.4, 8], [-47.2, 13.6], [-46.8, 20.4], [-4, 19.8], [-4.4, 17.8], [-9.4, 14.6], [-11, 11], [-9, 7.8], [-3, 6.4], [-3, 0.8]], 12.6, 1); W.block(silver, 13.4, 11, 7, [0, -4.8, 3.3], { b: 0.9 }); W.block(pearl, 9, 33, 0.8, [0, -29, 0.5]); W.block(silver, 12.8, 1.6, 11, [0, -48, 6.6], { b: 0.4 });
    for (const s of [1, -1]) { W.rod(silver, 4.7, 0.5, [s * 6.35, -28, 11], 'x'); W.rod(pearl, 3.5, 0.7, [s * 6.4, -28, 11], 'x'); }
    W.rod(silver, 4.5, 4, [0, -54, 24.6], 'y', { seg: 8 }); W.rod(ebony, 4.3, 6, [0, -59, 24.8], 'y', { seg: 8 }); W.rod(silver, 4.5, 3.4, [0, -63.6, 25], 'y', { seg: 8 });
    side(pern, [[630, 16.9], [641, 16], [648, 12.4], [651.6, 7], [653, 2], [654.6, 1.1], [676, 1.1], [677.6, 3], [678.4, 9], [677, 16], [673, 21.6], [666, 24.2], [655, 24.4], [640, 22.9], [630, 22.2]], 8.4, 1.4); W.block(ivory, 8.2, 23.4, 1.1, [0, 665.6, 0.8]);
    W.flush(bow, { order: 2 });
    const hairT = S.canvasTexture(64, 4, (u, v, x, y, z, i) => { const q = 222 + 26 * Math.sin(i * 12.9898) * Math.sin(i * 4.1); return [q, q * 0.975, q * 0.91]; });
    const hair = new TH.Mesh(W.grid(3, 1, (i, j) => [j - 0.5, [0, 100, 300, 654][i], 0], (i, j) => [j, i]), S.mat('#ffffff', { map: hairT, rough: 0.75, coat: 0 })); hair.castShadow = true; hair.receiveShadow = true; hair.renderOrder = 2; hair.frustumCulled = false; bow.add(hair);
    S.add(g);
    // hair bent by the force at the contact: the ribbon is under about 60 N, so it gives F a b / (T L)
    const setHair = (lc, F) => { const d = Math.min(6.5, (F * lc * (HAIR - lc)) / (60 * HAIR)), p = hair.geometry.attributes.position; [[-2, 0], [lc - 5, d], [lc + 5, d], [655, 0]].forEach(([l, z], i) => { const w = 10.4 - (2.2 * l) / HAIR; for (const j of [0, 1]) p.setXYZ(i * 2 + j, (j - 0.5) * w, l, z + 0.25); }); p.needsUpdate = true; hair.geometry.computeVertexNormals(); return d; };
    const up = new TH.Vector3(0, 1, 0), D1 = new TH.Vector3();
    const setString = (pts) => rods.forEach((m, i) => { m.visible = i + 1 < pts.length; if (!m.visible) return; const a = pts[i], b = pts[i + 1]; D1.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = D1.length(); m.visible = l > 0.01; m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.scale.set(1, l, 1); m.quaternion.setFromUnitVectors(up, D1.multiplyScalar(1 / (l || 1))); });
    const setLens = (k, t, amp) => { const p = lens.geometry.attributes.position; for (let i = 0; i <= 48; i++) { const u = i / 48, x = XB + u * (XN - XB), e = envelope(u, amp); for (const j of [0, 1]) p.setXYZ(i * 2 + j, x, strY(k, x) + (2 * j - 1) * e * Math.cos(t), strZ(k, x) + (2 * j - 1) * e * Math.sin(t)); } p.needsUpdate = true; lens.geometry.computeVertexNormals(); };
    return { g, strings, bow, setHair, setString, setLens };
  }
  // where the string is at x (mm), for a bow moving toward dir * y; a string pressed too lightly slips twice a period
  function bowedShape(rg, ph, amp) { const P = [[0, 0]], y = (x) => (rg === 0 ? 0.5 * (stringShape(x, ph, amp) + stringShape(x, ph + 0.5, amp)) : stringShape(x, ph, amp)), ks = rg === 0 ? [kink(ph).x, kink(ph + 0.5).x].sort((a, b) => a - b) : [kink(ph).x]; ks.forEach((x) => P.push([x, y(x)])); P.push([1, 0]); return P; }
  Object.assign(M, { HALF, halfW, strY, strZ, bowTilt, bowedShape, XB, XN, stickH });

  // a section through the body at the bridge, looking toward the scroll, in mm
  function drawSection(host, k) {
    const f = L.fig(host, { x: [-92, 92], y: [-56, 74], equal: true, maxH: 400, axes: false, grid: false }), w = halfW(XB), ar = (H, s, t) => { const P = []; for (let i = 0; i <= 60; i++) { const y = -w + (2 * w * i) / 60, d = w - Math.abs(y); P.push([y, s * ((d < 11 ? 4 - 0.9 * Math.sin((PI / 2) * clamp(d / 8, 0, 1)) : archAt(XB, y, H)) - t) - (s < 0 ? RIB : 0)]); } return P; };
    const slab = (H, s, c) => { const a = ar(H, s, 0), b = a.map((q) => { const d = w - Math.abs(q[0]); return [q[0], d < 5 ? (s > 0 ? 0 : -RIB) : q[1] - s * 3]; }); f.poly(a.concat(b.reverse()), { c: 'ink', fill: c, fo: 0.42, w: 1.3 }); };
    for (const s of [1, -1]) f.rect(s > 0 ? w - 4 : -w + 2.8, -RIB, 1.2, RIB, { c: 'ink', fill: 'c2', fo: 0.5, w: 1 });
    slab(HT, 1, 'hl'); slab(HK, -1, 'c2');
    f.rect(14, -RIB - 11.2, 6, archAt(XB, 17) - 3 + RIB + 11.2, { c: 'c2', fill: 'c2', fo: 0.75, w: 1.2 });
    const zb = archAt(XB, 16.5) - 3; f.poly([[-19.3, zb + 0.5], [-13.8, zb - 0.6], [-13.8, zb - 11], [-15, zb - 12], [-18, zb - 12], [-19.3, zb - 11]], { c: 'c3', fill: 'c3', fo: 0.75, w: 1.2 });
    const a0 = archAt(XB, 0), up = (q) => [q[0], q[1] + a0 + (archAt(XB, q[0]) - a0) * clamp(1 - q[1] / 10, 0, 1)]; f.poly(BRIDGE.map(up), { c: 'ink', fill: 'hl', fo: 0.3, w: 1.4 }); f.poly(HEART.map(up), { c: 'ink', fill: 'plate', fo: 1, w: 1.1 });
    const t = bowTilt(k, XB), px = -YB[k], pz = strZ(k, XB) + 0.6, at = (l) => [px - l * Math.cos(t), pz + l * Math.sin(t)]; f.line([at(-78 + px), at(78 + px)], { c: 'muted', w: 3 });
    for (let i = 0; i < 4; i++) f.dot(-YB[i], strZ(i, XB), { c: i === k ? 'hl' : 'ink', r: i === k ? 5 : 3.4 });
    // the string pushes the bridge sideways; the treble foot stands on the post and the bass foot pumps the top
    f.arrow([px, pz + 11], [px + 21, pz + 11], { c: 'hl', w: 2.4 }); f.arrow([px, pz + 11], [px - 21, pz + 11], { c: 'hl', w: 2.4 });
    f.arrow([-32, a0 - 4], [-32, a0 + 13], { c: 'c3', w: 2.4 }); f.arrow([-32, a0 - 4], [-32, a0 - 21], { c: 'c3', w: 2.4 });
    f.text(f.small ? 24 : 27, f.small ? -52 : -19, T('sound post', '魂柱'), { small: true, anchor: 'start' }); f.text(-26, -19, T('bass bar', '力木'), { small: true, anchor: 'end' }); f.text(px, pz + 17, T('string', '弦'), { small: true, anchor: 'middle' }); f.text(at(62)[0], at(62)[1] + 5, T('bow hair', '弓の毛'), { small: true, anchor: 'middle' });
    f.text(-w + 2, -52, T('back (maple)', '裏板（メープル）'), { small: true, anchor: 'start' }); f.text(w + 3, 12, T('top (spruce)', '表板（スプルース）'), { small: true, anchor: 'middle' });
  }
  D['violin-bowing'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
      if (!st.frame || !st.frame.isConnected) { ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); const row = L.h('div', 'lab-row', st.frame); st.c2 = L.h('div', 'lab-col', row); st.c3 = L.h('div', 'lab-col', row); st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2); st.cap3 = L.h('p', 'lab-cap', st.c3); st.g3 = L.h('div', '', st.c3); st.leg = L.h('div', '', st.frame); }
      const s = v.s, Z = Zc(s), beta = v.beta / 100, vb = v.vb / 100, F = v.F, hi = fMax(vb, beta, Z), lo = fMin(vb, beta, Z), rg = regime(F, vb, beta, Z); st.p = { s, beta, rg, vb, F };
      L.setText(st.cap1, T(tx`A violin being bowed on its \(\text{${STR[s].name}}\) string. The bow hair, sticky with rosin, drags the string sideways until it snaps back, \(${fmt(STR[s].f, 0)}\) times a second. The string cannot move air by itself; it rocks the bridge, whose two feet press on the thin spruce top. Two parts inside are drawn through the wood: the sound post (red), which links top and back beside one foot, and the bass bar (green), which runs along the top under the other. The bow moves at its set speed. The corner on the gold string is slowed down and enlarged, and runs round the pale lens that the eye sees.`, tx`\(\text{${STR[s].name}}\) 線を弓で弾いているバイオリンです。松やにでべたつく弓の毛が、弦を横に引きずり、弦が元へ跳ね戻ることを、毎秒 \(${fmt(STR[s].f, 0)}\) 回繰り返します。弦は、それだけでは空気を動かせません。弦は駒を揺らし、駒の二本の足が、薄いスプルースの表板を押します。内部の二つの部品は、木を透かして描いています。一方の足のそばで表板と裏板をつなぐ魂柱（赤）と、もう一方の足の下で表板に沿って走る力木（緑）です。弓は設定した速さで動きます。金色の弦の角は、遅くし、拡大して描いています。角は、目に見える淡いレンズ形の縁を回ります。`));
      L.setText(st.cap2, T(tx`How hard the bow must press for a clean note, against where it meets the string, on logarithmic scales, at a bow speed of \(${fmt(v.vb, 0)}\) cm/s. Press harder than the upper line and the string cannot break free on time: the note cracks into a growl. Press more lightly than the lower line and the string breaks free too often, giving a thin whistle. The usable wedge between them narrows toward the bridge. Drag the gold point.`, tx`きれいな音を出すために、弓をどれだけ強く押さなければならないかを、弓が弦に当たる位置に対して、両対数で描いています。弓の速さは毎秒 \(${fmt(v.vb, 0)}\) cm です。上の線より強く押すと、弦が決まった時刻に離れられず、音はつぶれてうなり声になります。下の線より弱く押すと、弦が何度も離れてしまい、細い笛のような音になります。その間の使えるくさび形の範囲は、駒に近づくほど狭くなります。金色の点をドラッグしてください。`));
      L.setText(st.cap3, T(tx`The body cut through at the bridge, looking toward the scroll, to scale. The string pushes the top of the bridge from side to side. The foot beside the sound post can hardly move, so the bridge rocks about it, and the other foot pumps the top and its bass bar up and down.`, tx`駒の位置で切ったボディの断面です。渦巻きの方を見ており、寸法は正確です。弦は、駒の上部を左右に押します。魂柱のそばの足はほとんど動けないので、駒はそこを支点に揺れ、もう一方の足が、表板と力木を上下に動かします。`));
      st.g2.replaceChildren(); st.g3.replaceChildren(); drawSection(st.g3, s);
      const lx = Math.log10, g = L.fig(st.g2, { x: [lx(2), lx(30)], y: [lx(0.01), lx(45)], aspect: 0.72, maxH: 400, pad: { l: 44, r: 22, t: 14, b: 44 }, xlabel: T('bow from the bridge (% of the string)', '駒から弓までの距離（弦の長さに対する %）'), ylabel: T('bow force (N)', '弓の圧力（N）'), ticksX: [2, 5, 10, 20, 30].map((q) => [lx(q), String(q)]), ticksY: [0.01, 0.1, 1, 10].map((q) => [lx(q), String(q)]) });
      const up = L.sample(lx(2), lx(30), 40, (q) => lx(fMax(vb, 10 ** q / 100, Z))), dn = L.sample(lx(2), lx(30), 40, (q) => lx(fMin(vb, 10 ** q / 100, Z)));
      g.poly(up.concat(dn.slice().reverse()), { c: 'c3', fill: 'c3', fo: 0.16, w: 0 }); g.line(up, { c: 'c2', w: 2.4 }); g.line(dn, { c: 'c1', w: 2.4 });
      const inY = (y) => clamp(y, lx(0.016), lx(17)); g.text(lx(17), inY(lx(fMax(vb, 0.17, Z)) + 0.42), T('growl', 'うなり'), { small: true, anchor: 'middle' }); g.text(lx(4), inY(lx(fMin(vb, 0.04, Z)) - 0.5), T('whistle', '笛のような音'), { small: true, anchor: 'middle' });
      g.handle(lx(v.beta), lx(F), { c: 'hl', bounds: [lx(2), lx(30), lx(0.01), lx(20)], label: T('bow position and force', '弓の位置と圧力'), onDrag: (x, y) => { ctx.set('beta', clamp(Math.round(10 ** x), 2, 30), true); ctx.set('F', clamp(Math.round(10 ** y * 100) / 100, 0.02, 10)); } });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c2', label: T('most force; sound post', '最大の圧力、魂柱') }, { c: 'c1', label: T('least force', '最小の圧力') }, { c: 'c3', label: T('clean note; bass bar', 'きれいな音、力木') }, { c: 'hl', label: T('the bowed string', '弾いている弦') }]);
      ctx.readout([
        { k: T('bow is from the bridge', '駒から弓までの距離'), v: tx`\(${fmt(beta * LEN * 1000, 0)}\ \mathrm{mm}\)` },
        { k: T('least and most force for a clean note', 'きれいな音になる最小、最大の圧力'), v: tx`\(${fmt(lo, 2)},\ ${fmt(hi, 2)}\ \mathrm{N}\)`, tone: 'key' },
        { k: T('this bow stroke', 'この弓使い'), v: T(['whistles: too light', 'gives a clean note', 'growls: too heavy'][rg], ['笛のような音：弱すぎる', 'きれいな音になる', 'うなる：強すぎる'][rg]), tone: rg === 1 ? 'good' : 'warn' },
        { k: T('string swings at its middle by', '弦の中央での振れ幅'), v: tx`\(\pm${fmt(yMax(vb, STR[s].f, beta) * 1000, 2)}\ \mathrm{mm}\)` },
        { k: T('push on the bridge', '駒を押す力'), v: tx`\(\pm${fmt((Z * vb) / beta, 2)}\ \mathrm{N}\)` },
      ], T('Near the bridge the note is loud and brilliant but the bow must be heavy and exact. Over the fingerboard almost any pressure works and the sound is soft. Much of a violinist’s right-hand skill is steering through this wedge.', '駒の近くでは、音は大きく輝かしくなりますが、弓は重く、正確でなければなりません。指板の上では、ほとんどどんな圧力でも音が出て、音は柔らかくなります。バイオリニストの右手の技術の多くは、このくさび形の範囲の中で弓を操ることです。'));
      const phone = (ctx.host.clientWidth || 900) < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.95 : 0.56, maxH: 600, camera: phone ? [-1.9, -8.0, 7.4] : [-3.0, -5.45, 5.0], target: phone ? [2.6, -0.45, -0.3] : [2.66, -0.12, -0.12], fov: 30,
        label: T('3D violin being bowed, with its sound post and bass bar showing through the wood. Drag to rotate.', '魂柱と力木が木を透かして見える、弓で弾いているバイオリンの 3D 表示。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; S.backdrop(); st.vn = buildViolin(S); st.t = 0; st.ph = 0.17; st.dir = 1; st.lc = 300; S._floorZ = -1.0;
          const lab = (s2, p, to, o) => S.label(s2, p, { small: true, to, ...o });
          lab(T('bridge', '駒'), [1.0, 1.75, 0.75], [1.6, 0.1, 0.45]); lab(T('sound post', '魂柱'), [0.4, -1.5, 0.1], [1.54, -0.17, 0.08]); lab(T('bass bar', '力木'), [0.55, 1.75, 0.35], [1.32, 0.185, 0.14]); st.lb = lab(T('bow', '弓'), [2.3, -2.6, 0.9], [2, -2, 0.4]);
          const draw = (dt) => { const m = st.vn, q = st.p, k = q.s, xb = XB + q.beta * (XN - XB), t = bowTilt(k, xb), c = Math.cos(t), sn = Math.sin(t); st.t += dt;
            // the stroke: constant speed, turned round smoothly near each end
            const mid = 330, half = Math.min(200, 80 + 120 * q.vb), sp = q.vb * 1000; st.lc = clamp(st.lc + st.dir * sp * dt * clamp((half + 14 - Math.abs(st.lc - mid)) / 30 + (Math.sign(st.lc - mid) === st.dir ? 0 : 1), 0.12, 1), mid - half, mid + half); if (st.lc >= mid + half) st.dir = -1; if (st.lc <= mid - half) st.dir = 1;
            // drawing the hair from the frog toward the tip carries it to -y
            const move = -st.dir; st.ph = mod(st.ph + dt * 0.6, 1); const amp = q.rg === 1 ? 6.4 : q.rg === 0 ? 4 : 5.4, ph = q.rg === 2 ? st.ph + 0.09 * Math.sin(st.t * 9.1) * Math.sin(st.t * 5.3) : st.ph, pts = bowedShape(q.rg, ph, amp).map(([u, d]) => { const x = XB + u * (XN - XB), y = -move * d; return [x, strY(k, x) + y * c, strZ(k, x) + y * sn]; }); m.setString(pts); m.setLens(k, t, q.rg === 0 ? amp / 2 : amp); m.strings.forEach((r, i) => { r.visible = i !== k; });
            const dz = m.setHair(st.lc, q.F), yc = strY(k, xb), zc = strZ(k, xb) + 0.95; m.bow.rotation.x = t; m.bow.position.set(xb, yc - st.lc * c + dz * sn, zc - st.lc * sn - dz * c);
            const l = st.lc - 215, h = stickH(l); st.lb.set([xb / 100 + 0.75, (yc - 215 * c) / 100, (zc - 215 * sn) / 100 + 0.75]); st.lb.point([xb / 100, (yc - 215 * c - (h - dz) * sn) / 100, (zc - 215 * sn + (h - dz) * c) / 100]); };
          st.draw = draw; draw(0);
          S.animate((dt) => { if (S.reduced()) return false; draw(Math.min(0.05, dt || 0.016)); return true; });
        },
        update(S) { st.draw(0); S.invalidate(); },
        fallback() { st.flat = true; st.v3.replaceChildren(); const f2 = L.fig(st.v3, { x: [-20, 600], y: [-135, 135], equal: true, maxH: 300, axes: false, grid: false }); f2.poly(OUTL, { c: 'ink', fill: 'c2', fo: 0.3, w: 1.6 }); for (const sd of [1, -1]) f2.poly(FSTEM.map((p) => [p[0], sd * p[1]]), { c: 'ink', fill: 'ink', fo: 0.85, w: 0.8 }); f2.poly([[215, -21], [485, -12], [485, 12], [215, 21]], { c: 'ink', fill: 'ink', fo: 0.75 }); f2.poly([[490, -12], [553, -10], [586, -7], [586, 7], [553, 10], [490, 12]], { c: 'ink', fill: 'c2', fo: 0.4 }); for (let i = 0; i < 4; i++) f2.seg([104, YB[i] * 0.74], [485, YN[i]], { c: i === st.p.s ? 'hl' : 'muted', w: i === st.p.s ? 2.4 : 1.1 }); f2.seg([160, -20], [160, 20], { c: 'ink', w: 3 }); const xb = XB + st.p.beta * 325; f2.seg([xb, -130], [xb, 130], { c: 'ink', w: 3 }); },
      });
    },
  };

  /* ================= 3. what the body adds ================= */
  D['body-modes'] = {
    render(ctx, v) {
      const semis = v.note, f0 = 196 * 2 ** (semis / 12), lx = Math.log10, names = ['G', 'G^\\sharp', 'A', 'A^\\sharp', 'B', 'C', 'C^\\sharp', 'D', 'D^\\sharp', 'E', 'F', 'F^\\sharp'], nm = names[semis % 12] + (3 + Math.floor((semis + 7) / 12)), N = 14;
      const parts = Array.from({ length: N }, (_, i) => partial(i + 1, f0)), mx = Math.max(...parts), best = parts.indexOf(mx) + 1, air = airResonance(v.area, v.vol, 22);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`How strongly the body of a violin turns a push on its bridge into sound, against frequency. The peak near 275 Hz is the air inside sloshing in and out of the f-holes. The pair near 500 Hz are the whole body flexing. The broad hump round 2.5 kHz comes from the bridge itself rocking on its waist. The vertical lines are the harmonics of the note \(\text{${nm}}\); each is heard in proportion to the curve where it falls. Drag the gold point to change the note.`, tx`バイオリンのボディが、駒への押す力をどれだけ強く音に変えるかを、周波数に対して描いています。275 Hz 付近の山は、中の空気が f 字孔を出入りして揺れる共鳴です。500 Hz 付近の二つの山は、ボディ全体がたわむ共鳴です。2.5 kHz 付近の幅広い盛り上がりは、駒そのものが腰の部分で揺れることから生じます。縦線は、音 \(\text{${nm}}\) の倍音です。それぞれの倍音は、その位置での曲線の高さに比例して聞こえます。金色の点をドラッグして、音を変えてください。`));
      const a = L.fig(c1, { x: [lx(150), lx(8000)], y: [0, 1.35], aspect: 0.7, maxH: 350, pad: { l: 44, r: 24, t: 14, b: 44 }, xlabel: T('frequency (Hz)', '周波数（Hz）'), ylabel: T('sound per unit push', '押す力あたりの音'), ticksX: [200, 500, 1000, 2000, 5000].map((q) => [lx(q), String(q)]) });
      a.line(L.sample(lx(150), lx(8000), 400, (q) => Math.min(1.3, body(10 ** q))), { c: 'c1', w: 2.4 }); for (let n = 1; n <= N; n++) { const f = n * f0; if (f < 8000) a.line([[lx(f), 0], [lx(f), Math.min(1.3, body(f))]], { c: 'c2', w: n === 1 ? 2.6 : 1.4 }); }
      a.handle(lx(f0), Math.min(1.3, body(f0)), { c: 'hl', axis: 'x', bounds: [lx(196), lx(196 * 2 ** (36 / 12)), 0, 1.3], label: T('note', '音'), onDrag: (x) => ctx.set('note', clamp(Math.round(12 * Math.log2(10 ** x / 196)), 0, 36)) });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The strength of each harmonic as it leaves the violin. The string offers them in the proportions 1, ½, ⅓ and so on (gray). The body reshapes that: here the loudest is harmonic \(${best}\), at \(${fmt(best * f0, 0)}\) Hz. Because the peaks stay put while the harmonics move with the note, every note on a violin has a slightly different color.`, tx`バイオリンから出るときの、それぞれの倍音の強さです。弦は、1、½、⅓ という割合で倍音を与えます（灰色）。ボディは、それを作り変えます。ここで最も強いのは第 \(${best}\) 倍音で、\(${fmt(best * f0, 0)}\) Hz です。山の位置は変わらず、倍音は音とともに動くので、バイオリンのどの音も、少しずつ異なる音色を持ちます。`));
      const b = L.fig(c2, { x: [0, N + 1], y: [0, 1.3], aspect: 0.7, maxH: 350, pad: { l: 44, r: 24, t: 14, b: 44 }, xlabel: T('harmonic', '倍音の番号'), ylabel: T('strength (largest = 1)', '強さ（最大 = 1）'), ticksX: [1, 2, 4, 6, 8, 10, 12, 14].map((q) => [q, String(q)]) });
      for (let n = 1; n <= N; n++) { b.rect(n - 0.36, 0, 0.3, 1 / n, { c: 'muted', fill: 'muted', fo: 0.45 }); b.rect(n + 0.02, 0, 0.34, parts[n - 1] / mx, { c: 'c2', fill: 'c2', fo: 0.6 }); }
      L.legend(ctx.host, [{ c: 'c1', label: T('response of the body', 'ボディの応答') }, { c: 'c2', label: T('harmonics of the note, as heard', '音の倍音（聞こえる強さ）') }, { c: 'muted', label: T('as the string supplies them', '弦が与える強さ') }]);
      ctx.readout([
        { k: T('note', '音'), v: tx`\(\mathrm{${nm}},\ ${fmt(f0, 1)}\ \mathrm{Hz}\)`, tone: 'key' },
        { k: T('loudest harmonic', '最も強い倍音'), v: tx`\(${best}\ (${fmt(best * f0, 0)}\ \mathrm{Hz})\)` },
        { k: T('fundamental, of the loudest', '基音の強さ（最も強い倍音に対する割合）'), v: tx`\(${fmt((100 * parts[0]) / mx, 0)}\ \%\)`, tone: parts[0] / mx < 0.3 ? 'warn' : 'good' },
        { k: T('air resonance from these f-holes and volume', 'この f 字孔と容積による空気の共鳴'), v: tx`\(${fmt(air, 0)}\ \mathrm{Hz}\)` },
        { k: T('nearest note to that', 'それに最も近い音'), v: tx`\(\text{${names[((Math.round(12 * Math.log2(air / 196)) % 12) + 12) % 12]}}\)` },
      ], T(parts[0] / mx < 0.3 ? 'The fundamental of this note falls where the body responds weakly. The ear still hears the right pitch, rebuilt from the spacing of the harmonics above it.' : 'The fundamental sits on or near a resonance and the note sounds full. When a body resonance and a played note coincide too exactly the string and body fight, and the note stutters: the wolf.', parts[0] / mx < 0.3 ? 'この音の基音は、ボディの応答が弱いところにあります。それでも耳は、その上の倍音の間隔から基音を補って、正しい高さを聞き取ります。' : '基音が共鳴の上か近くにあり、音は豊かに響きます。ボディの共鳴と弾いた音があまりに正確に重なると、弦とボディが争い、音が震えます。これがウルフ音です。'));
    },
  };
})();
