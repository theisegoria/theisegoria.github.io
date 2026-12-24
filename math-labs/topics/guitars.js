'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * String: f = (1 / 2L) sqrt(T / mu). Frets in equal temperament: distance from the nut x_n = L (1 - 2^(-n/12)).
   * A string pulled aside at a fraction p of its length and released has harmonics a_n = 2 sin(n pi p) /
   * (n^2 pi^2 p (1 - p)), as fractions of the pull.
   * Neck as a beam: strings of total tension F acting h above its neutral axis bow it forward; a rod under tension
   * P set e below the axis bows it back. Relief at mid-span = (F h - P e) l^2 / (8 E I).
   * Pickup: the coil senses string velocity at its own position, so harmonic n is weighted by n |sin(n pi q)|,
   * q being the pickup's distance from the bridge as a fraction of the sounding length. Electrically the coil
   * (L, R) with the cable capacitance is a resonant low-pass filter.
   */
  const SCALE = 0.648, OPEN = [329.63, 246.94, 196.0, 146.83, 110.0, 82.41], MU = [4.01e-4, 7.08e-4, 1.14e-3, 2.06e-3, 4.05e-3, 6.8e-3], NAMES = ['A', 'A♯', 'B', 'C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯'];
  const freq = (Lm, Tn, mu) => Math.sqrt(Tn / mu) / (2 * Lm);
  const tensionFor = (f, mu, Lm = SCALE) => mu * (2 * Lm * f) ** 2;
  const fretPos = (n, Lm = SCALE) => Lm * (1 - 2 ** (-n / 12));
  const fretted = (s, n) => OPEN[s] * 2 ** (n / 12);
  const noteName = (f) => { const k = Math.round(12 * Math.log2(f / 440)); return NAMES[((k % 12) + 12) % 12] + (4 + Math.floor((k + 9) / 12)); };
  const totalTension = (heavy = 1) => OPEN.reduce((s, f, i) => s + tensionFor(f, MU[i] * heavy), 0);
  const harmonic = (n, p) => (2 * Math.sin(n * PI * p)) / (n * n * PI * PI * p * (1 - p));
  const shape = (x, p, N) => { let y = 0; for (let n = 1; n <= N; n++) y += harmonic(n, p) * Math.sin(n * PI * x); return y; };
  const EI = 11e9 * 0.11 * 0.043 * 0.021 ** 3;
  const relief = (F, P, h = 0.012, e = 0.006, l = 0.45) => ((F * h - P * e) * l * l) / (8 * EI);                 // m, positive = bowed forward
  const rodFor = (F, want, h = 0.012, e = 0.006, l = 0.45) => (F * h - (want * 8 * EI) / (l * l)) / e;
  const sensed = (n, p, q) => Math.abs(n * harmonic(n, p) * Math.sin(n * PI * q));
  function coil(f, Ccable, tone = 10, Lh = 2.5, Rdc = 6000, Rload = 200e3) { const w = TAU * f, C = 120e-12 + Ccable, Rt = 250e3 * (tone / 10) ** 2 + 500, Ct = 22e-9;
    const inv = (z) => { const d = z[0] * z[0] + z[1] * z[1]; return [z[0] / d, -z[1] / d]; }, add = (a, b) => [a[0] + b[0], a[1] + b[1]], mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
    const Yp = add(add([1 / Rload, 0], [0, w * C]), inv([Rt, -1 / (w * Ct)])), Zp = inv(Yp), Zs = [Rdc, w * Lh], H = mul(Zp, inv(add(Zs, Zp))); return Math.hypot(H[0], H[1]); }
  const coilPeak = (Ccable, Lh = 2.5) => 1 / (TAU * Math.sqrt(Lh * (120e-12 + Ccable)));
  const M = { SCALE, OPEN, MU, freq, tensionFor, fretPos, fretted, noteName, totalTension, harmonic, shape, EI, relief, rodFor, sensed, coil, coilPeak };
  (window.LabModels = window.LabModels || {}).guitars = M;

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

  /* ================= 1. one string ================= */
  D['string-harmonics'] = {
    render(ctx, v) {
      const s = v.s, f = fretted(s, v.fret), Lv = SCALE - fretPos(v.fret), Tn = tensionFor(OPEN[s], MU[s]), p = v.p, N = 12;
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The sounding length of the string, from the fret on the left to the bridge on the right, at the moment it is released. The finger pulls it into a corner at the gold point. That shape is exactly a sum of smooth standing waves, the harmonics; the first three are drawn in gray and the sum of the first twelve in red. Drag the gold point along the string.`, tx`弦が離される瞬間の、鳴る部分の形です。左がフレット、右がブリッジです。指が、金色の点で弦を角の形に引いています。この形は、滑らかな定常波、つまり倍音の和として、正確に表せます。最初の三つを灰色で、最初の 12 個の和を赤で描いています。金色の点を、弦に沿ってドラッグしてください。`));
      const a = L.fig(c1, { x: [0, 1], y: [-0.4, 1.4], aspect: 0.66, maxH: 340, pad: { l: 44, r: 24, t: 14, b: 44 }, xlabel: T('along the string (fret to bridge)', '弦に沿った位置（フレットからブリッジまで）'), ylabel: T('pulled aside (1 = at the finger)', '引かれた量（1 = 指の位置）'), ticksX: [[0, T('fret', 'フレット')], [0.5, '½'], [1, T('bridge', 'ブリッジ')]] });
      a.hline(0, { c: 'muted' }); [1, 2, 3].forEach((n) => a.line(L.sample(0, 1, 100, (x) => harmonic(n, 1 - p) * Math.sin(n * PI * x)), { c: 'muted', w: 1.2 })); a.line([[0, 0], [1 - p, 1], [1, 0]], { c: 'ink', w: 1.4, dash: '4 3' }); a.line(L.sample(0, 1, 240, (x) => shape(x, 1 - p, N)), { c: 'c2', w: 2.6 });
      a.handle(1 - p, 1, { c: 'hl', axis: 'x', bounds: [0.5, 0.98, -0.4, 1.25], label: T('where it is plucked', '弾く位置'), onDrag: (x) => ctx.set('p', clamp(Math.round((1 - x) * 50) / 50, 0.02, 0.5)) });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Strength of each harmonic in that shape. Plucked near the middle, the string is almost all fundamental and sounds round. Plucked \(${fmt(p * 100, 0)}\) per cent of the way from the bridge, the high harmonics are stronger and the tone is brighter. Any harmonic with a still point where the finger is cannot be set going at all.`, tx`その形に含まれる、それぞれの倍音の強さです。中央の近くで弾くと、弦はほとんど基音だけになり、丸い音がします。ブリッジから \(${fmt(p * 100, 0)}\) % の位置で弾くと、高い倍音が強くなり、音は明るくなります。指の位置に節がある倍音は、まったく鳴りません。`));
      const b = L.fig(c2, { x: [0, 13], y: [0, 1.25], aspect: 0.66, maxH: 340, pad: { l: 44, r: 24, t: 14, b: 44 }, xlabel: T('harmonic', '倍音の番号'), ylabel: T('strength (fundamental = 1)', '強さ（基音 = 1）'), ticksX: [1, 2, 3, 4, 5, 6, 8, 10, 12].map((q) => [q, String(q)]) });
      const a1 = Math.abs(harmonic(1, p)); for (let n = 1; n <= 12; n++) b.rect(n - 0.32, 0, 0.64, Math.abs(harmonic(n, p)) / a1, { c: 'c1', fill: 'c1', fo: 0.55 });
      L.legend(ctx.host, [{ c: 'c2', label: T('sum of twelve harmonics', '12 個の倍音の和') }, { c: 'muted', label: T('first three harmonics', '最初の三つの倍音') }, { c: 'c1', label: T('strength of each', 'それぞれの強さ') }]);
      ctx.readout([
        { k: T('note', '音'), v: tx`\(\text{${noteName(f)}},\ ${fmt(f, 1)}\ \mathrm{Hz}\)`, tone: 'key' },
        { k: T('sounding length', '鳴る部分の長さ'), v: tx`\(${fmt(Lv * 1000, 0)}\ \mathrm{mm}\)` },
        { k: T('tension', '張力'), v: tx`\(${fmt(Tn, 1)}\ \mathrm{N}\ (${fmt(Tn / 9.81, 1)}\ \mathrm{kg})\)` },
        { k: T('speed of waves along it', '弦を伝わる波の速さ'), v: tx`\(${fmt(Math.sqrt(Tn / MU[s]), 0)}\ \mathrm{m/s}\)` },
        { k: T('second and third harmonics', '第 2、第 3 倍音'), v: tx`\(${fmt((100 * Math.abs(harmonic(2, p))) / a1, 0)}\ \%,\ ${fmt((100 * Math.abs(harmonic(3, p))) / a1, 0)}\ \%\)` },
      ], T('Pressing a string against a fret does not change its tension or its weight, only its length: each fret shortens it by the same fraction, so each raises the pitch by the same interval.', '弦をフレットに押さえても、張力も重さも変わらず、長さだけが変わります。フレットごとに同じ割合で短くなるので、音の高さは、フレットごとに同じ音程だけ上がります。'));
    },
  };

  /* ================= 2. the neck (3D) ================= */
  /* A solid-body electric guitar in millimeters: scale 648, 21 frets, neck 43 wide at the nut and 56 at the body, board on
   * a 305 radius, body 45 thick, two single-coil pickups at 22 and 6 per cent of the scale from the bridge. x runs from the
   * nut (0) to the bridge (648), z up from the crown of the fingerboard. The player's low E is at -y. */
  const BODY = spline([[802, 4], [796, -72], [765, -128], [708, -158], [645, -150], [594, -122], [548, -110], [498, -120], [448, -139], [396, -146], [354, -134], [341, -112], [358, -95], [402, -82], [436, -62], [449, -34], [451, 0], [457, 32], [462, 56], [452, 80], [426, 99], [409, 118], [418, 135], [452, 143], [500, 138], [545, 121], [590, 117], [640, 134], [690, 156], [740, 152], [779, 116], [798, 66]], 8, [798, 66], [802, 4]).slice(0, -1);
  // the closing span, from the last point back to the first
  { const a = [779, 116], b = [798, 66], c = [802, 4], d = [796, -72]; for (let j = 0; j < 8; j++) { const t = j / 8, f = (i) => 0.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t * t * t); BODY.push([f(0), f(1)]); } }
  const inset = (P, d) => P.map((p, i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] + ((b[1] - a[1]) / m) * d * SGN, p[1] - ((b[0] - a[0]) / m) * d * SGN]; });
  const SGN = Math.sign(BODY.reduce((s, p, i) => { const q = BODY[(i + 1) % BODY.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) * -1;
  const BRX = 648, crownG = (y) => 305 - Math.sqrt(305 * 305 - y * y), wNeck = (x) => 43 + (13 * clamp(x, -8, 470)) / 455, yNut = (k) => 17.5 - 7 * k, yBr = (k) => 26.25 - 10.5 * k;
  const strGY = (k, x) => yNut(k) + ((yBr(k) - yNut(k)) * x) / BRX, action = (x) => 0.5 + (1.5 * x) / 324, FRET = 1.1, strGZ = (k, x) => FRET + action(x) - crownG(strGY(k, x)) * (1 - 0.55 * (x / BRX)), rodZ = (x) => -11 - 5.5 * Math.sin(PI * clamp(x / 440, 0, 1));

  function guitarPaint(S) {
    const X0 = 335, Y0 = 166, W2 = 2048, s = W2 / 475, H2 = Math.round(332 * s), cv = document.createElement('canvas'); cv.width = W2; cv.height = H2; const g = cv.getContext('2d'), X = (x) => (x - X0) * s, Y = (y) => (Y0 - y) * s; let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    g.fillStyle = '#d8952f'; g.fillRect(0, 0, W2, H2);
    // two bookmatched halves of flamed maple, then a burst that darkens toward the edge
    for (const sd of [1, -1]) { g.save(); g.beginPath(); g.rect(0, sd > 0 ? 0 : Y(0), W2, Y(0)); g.clip(); let x = 250; while (x < 900) { const w = 4 + 9 * rnd(), a = 0.08 + 0.2 * rnd(), dk = rnd() < 0.5; g.strokeStyle = dk ? `rgba(110,48,8,${a})` : `rgba(255,214,130,${a})`; g.lineWidth = w * s; g.beginPath(); g.moveTo(X(x), Y(0)); g.bezierCurveTo(X(x + 9 + 10 * (rnd() - 0.5)), Y(sd * 55), X(x + 30 + 10 * (rnd() - 0.5)), Y(sd * 110), X(x + 44), Y(sd * 170)); g.stroke(); x += w * (0.75 + 0.6 * rnd()); } let y = 1; while (y < 170) { g.strokeStyle = `rgba(110,52,12,${0.05 + 0.08 * rnd()})`; g.lineWidth = 0.5 * s; g.beginPath(); g.moveTo(0, Y(sd * y)); g.bezierCurveTo(W2 * 0.3, Y(sd * (y + 3 * rnd())), W2 * 0.7, Y(sd * (y - 3 * rnd())), W2, Y(sd * y)); g.stroke(); y += 2 + 2.5 * rnd(); } g.restore(); }
    g.lineJoin = 'round'; const path = () => { g.beginPath(); BODY.forEach((p, i) => (i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1])))); g.closePath(); };
    for (let w = 190; w > 10; w -= 5) { path(); g.strokeStyle = 'rgba(128,34,6,.05)'; g.lineWidth = w * s; g.stroke(); } for (let w = 104; w > 6; w -= 3) { path(); g.strokeStyle = 'rgba(16,6,3,.085)'; g.lineWidth = w * s; g.stroke(); }
    const t = new S.THREE.CanvasTexture(cv); t.colorSpace = S.THREE.SRGBColorSpace; t.anisotropy = 8; t.userData.uv = (p) => [(p[0] - X0) / 475, (p[1] + 332 - Y0) / 332]; return t;
  }
  function grainPaint(S, base, dark, light, n = 260) { const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256; const g = cv.getContext('2d'); let seed = 5; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647); g.fillStyle = base; g.fillRect(0, 0, 1024, 256); for (let i = 0; i < n; i++) { const y = rnd() * 256, x = rnd() * 1024, l = 120 + 500 * rnd(); g.strokeStyle = rnd() < 0.6 ? dark : light; g.globalAlpha = 0.1 + 0.3 * rnd(); g.lineWidth = 0.6 + 2 * rnd(); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y + 5 * (rnd() - 0.5), x + l, y); g.stroke(); } const t = new S.THREE.CanvasTexture(cv); t.colorSpace = S.THREE.SRGBColorSpace; t.wrapS = t.wrapT = S.THREE.RepeatWrapping; t.anisotropy = 8; return t; }
  function buildGuitar(S) {
    const W = workshop(S), TH = W.TH, g = new TH.Group(); g.scale.setScalar(0.01);                       // modelled in mm, 1 unit = 100 mm
    const paint = guitarPaint(S), topM = S.mat('#ffffff', { map: paint, rough: 0.22, coat: 1, coatRough: 0.06 }), edgeM = S.mat('#180b07', { rough: 0.25, coat: 1, coatRough: 0.06 }), maple = S.mat('#ffffff', { map: grainPaint(S, '#d9b277', '#a87436', '#f0d7a4', 200), rough: 0.42, coat: 0.5, coatRough: 0.2 }), rose = S.mat('#ffffff', { map: grainPaint(S, '#472a1c', '#1c0e08', '#77492e'), rough: 0.62, coat: 0.12 }), nickel = S.mat('#dcdfe3', { metal: 1, rough: 0.18 }), steel = S.mat('#c9cdd2', { metal: 1, rough: 0.3 }), brass = S.mat('#c9a25a', { metal: 1, rough: 0.3 }), black = S.mat('#141416', { rough: 0.45, coat: 0.4 }), bone = S.mat('#efe8d6', { rough: 0.45 }), pearl = S.mat('#eceeed', { rough: 0.22, coat: 1, iridescence: 0.6 });
    /* body: a slab with the front edge rounded at 9 mm, the back at 12 */
    const TOP = -10, BOT = -55, N = BODY.length, off = [0, 1.2, 2.6, 4.4, 6.4, 9].map((d) => inset(BODY, d)), offB = [0, 2, 4.6, 8, 12].map((d) => inset(BODY, d)), rnd1 = (d, r) => r - Math.sqrt(Math.max(0, r * r - (r - d) * (r - d))), D1 = [0, 1.2, 2.6, 4.4, 6.4, 9], D2 = [0, 2, 4.6, 8, 12];
    W.put(topM, W.grid(N, 5, (i, j) => [...off[j][i % N], TOP - rnd1(D1[j], 9)], (i, j, p) => paint.userData.uv(p)));
    { const f = new TH.ShapeGeometry(W.shape(off[5])), p = f.attributes.position, u = f.attributes.uv; for (let i = 0; i < p.count; i++) { const q = paint.userData.uv([p.getX(i), p.getY(i)]); u.setXY(i, q[0], q[1]); } W.put(topM, f, [0, 0, TOP]); }
    W.put(edgeM, W.grid(N, 1, (i, j) => [...BODY[i % N], j ? BOT + 12 : TOP - 9])); W.put(edgeM, W.grid(N, 4, (i, j) => [...offB[j][i % N], BOT + rnd1(D2[j], 12)])); W.put(edgeM, new TH.ShapeGeometry(W.shape(offB[4])), [0, 0, BOT]);
    /* neck and fingerboard */
    const uvW = (geo, k = 0.0045) => { const p = geo.attributes.position, u = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { u[2 * i] = p.getX(i) * k; u[2 * i + 1] = (p.getY(i) + 0.6 * p.getZ(i)) * k * 3; } geo.setAttribute('uv', new TH.BufferAttribute(u, 2)); return geo; };
    const bd = (x) => { const w = wNeck(x), s = []; for (let i = 0; i <= 12; i++) { const y = -w / 2 + (w * i) / 12; s.push([x, y, -crownG(y)]); } s.push([x, w / 2, -6], [x, -w / 2, -6]); return s; };
    W.put(rose, uvW(W.loft(L.seq(10, (i) => bd(-0.5 + (466.5 * i) / 9)))));
    { const xs = [-14, -8, -2, 6, 20, 60, 120, 200, 290, 360, 400, 425, 440, 452, 466], dp = [[-14, 12.5], [-4, 14.5], [10, 15], [290, 16.8], [410, 17.6], [440, 21], [466, 21]], ex = [[-14, 0.35], [0, 0.6], [300, 0.62], [400, 0.55], [440, 0.22], [466, 0.18]]; W.put(maple, uvW(W.loft(xs.map((x) => { const h = wNeck(x) / 2 - 0.05, d = table(dp, x), e = table(ex, x), s = []; for (let i = 0; i <= 24; i++) { const a = (PI * i) / 24, c = Math.cos(a); s.push([x, h * Math.sign(c) * Math.abs(c) ** e, -5.9 - d * Math.sin(a) ** 0.9]); } return s; }), { crease: 45 }))); }
    /* headstock, tilted back 10 degrees: hp takes its own (u, y, height above its face) to the instrument */
    const TLT = (-10 * PI) / 180, hp = (u, y, h) => [-7 + u * Math.cos(TLT) + (h - 2) * Math.sin(TLT), y, -4 - u * Math.sin(TLT) + (h - 2) * Math.cos(TLT)];
    const head = [[2, 21.6], [-10, 22.4], [-22, 26.5], [-36, 33], [-52, 37.4], [-70, 38.2], [-100, 37], [-140, 34], [-164, 31.5], [-176, 27], [-183, 17], [-184, 6]], hs = spline(head, 5), HEAD = hs.concat(hs.slice().reverse().map((p) => [p[0], -p[1]]));
    const tilt = [0, TLT, 0]; W.put(maple, uvW(W.extrude(HEAD, 11.5, { bevel: 1.2, bs: 3 })), hp(0, 0, -13.6), tilt); W.put(rose, uvW(W.extrude(HEAD, 1.4, { bevel: 0.5, bs: 2 })), hp(0, 0, -1.6), tilt);
    W.block(bone, 5, 43.4, 9.4, [-3, 0, -3.1], { b: 0.7 });
    const hard = [];                                                                                      // drawn after the rod so that they stay in front of it
    const POST = [-44, -82, -120]; const post = (k) => (k < 3 ? [POST[k], 25] : [POST[5 - k], -25]);
    for (let k = 0; k < 6; k++) { const [u, y] = post(k), sd = Math.sign(y), P = hp(u, y, 0); W.turn(nickel, [[0, 13], [2.6, 13], [3, 12.4], [3, 9.4], [2.4, 8], [2.6, 5.5], [3.1, 4], [3.1, 1.6], [5.6, 1.6], [6, 1], [6, 0]], P, 'z', { rot: tilt, seg: 28 }); W.block(nickel, 13, 15, 8, hp(u, y, -17.4), { b: 1.4, rot: tilt }); W.bar(nickel, hp(u, y, -17.4), hp(u, y + sd * 23, -17.4), 2.2, { seg: 14 }); W.block(nickel, 17, 10.5, 7.4, hp(u, y + sd * 26, -17.4), { r: 3.6, b: 1.6, k: 4, rot: tilt }); const m = k < 3 ? 1 : -1; W.turn(steel, L.seq(12, (i) => [i === 0 || i === 11 ? 2.4 : 3.5 + (i % 2) * 0.5, 4 + 0.35 * i]), P, 'z', { rot: tilt, seg: 20 }); }
    /* frets, position marks, pickups, bridge, controls */
    for (let n = 1; n <= 21; n++) { const x = fretPos(n) * 1000, h = wNeck(x) / 2 - 0.4, s = []; for (let i = 0; i <= 10; i++) { const y = -h + (2 * h * i) / 10, z = -crownG(y); s.push([[x - 1.25, y, z], [x - 1.05, y, z + 0.6], [x - 0.5, y, z + 1.02], [x, y, z + FRET], [x + 0.5, y, z + 1.02], [x + 1.05, y, z + 0.6], [x + 1.25, y, z]]); } W.put(nickel, W.loft(s, { crease: 60 })); }
    for (const n of [3, 5, 7, 9, 12, 15, 17, 19, 21]) { const x = ((fretPos(n) + fretPos(n - 1)) / 2) * 1000; for (const y of n === 12 ? [-11, 11] : [0]) W.rod(pearl, n > 15 ? 2.6 : 3.1, 0.5, [x, y, 0.02 - crownG(y)], 'z', { seg: 24 }); }
    for (const x of [BRX - 0.22 * BRX, BRX - 0.06 * BRX]) { W.put(black, W.extrude(W.rrect(24, 92, 11.9), 2.2, { bevel: 0.7 }), [x, 0, TOP]); W.put(bone, W.extrude(W.rrect(18, 82, 8.9), 12, { bevel: 1.2, bs: 4 }), [x, 0, TOP - 1]); for (let k = 0; k < 6; k++) W.rod(steel, 2.5, 3, [x, strGY(k, x), 0.35], 'z', { seg: 18 }); for (const s of [1, -1]) W.turn(nickel, [[0, 2], [1.4, 1.8], [2.4, 0.8], [2.6, 0]], [x, s * 43.6, TOP + 1.9], 'z', { seg: 16 }); }
    W.block(nickel, 46, 84, 2.6, [659, 0, TOP + 1.3], { r: 3, b: 0.8 }); W.block(nickel, 3.2, 84, 9, [680.4, 0, TOP + 4.5], { b: 0.9 }); W.rod(nickel, 0.1, 0.1, [680, 0, TOP], 'z');
    for (let k = 0; k < 6; k++) { const y = yBr(k), z = strGZ(k, BRX), x = BRX + [0, 1, 2.2, 0.6, 1.8, 3][k]; W.block(nickel, 17, 9.9, z - TOP - 4.2, [x + 6.5, y, (z + TOP + 2.6) / 2 - 0.3], { b: 0.9 }); W.rod(nickel, 1.7, 9.9, [BRX + 0.2, y, z - 2.1], 'y', { seg: 16 }); W.bar(steel, [x + 14, y, TOP + 6.4], [684, y, TOP + 6.4], 1.2, { seg: 10 }); W.rod(nickel, 2.4, 2.6, [683, y, TOP + 6.4], 'x', { seg: 16 }); W.bar(steel, [BRX, y, z - 0.3], [BRX + 13, y, TOP + 5.6], 0.42, { seg: 6 }); for (const e of [-3.1, 3.1]) W.rod(black, 0.9, 0.5, [x + 5, y + e, z - 0.72], 'z', { seg: 10 }); }
    for (const [x, y] of [[688, 92], [734, 112]]) { W.turn(nickel, [[0, 17], [7.6, 17], [8.6, 16.2], [9, 15], ...L.seq(1, () => [9.4, 3]), [9.7, 1.2], [9.7, 0.4]], [x, y, TOP], 'z', { seg: 48 }); W.block(black, 7, 1, 0.4, [x + 4.5, y, TOP + 17.1]); }
    W.turn(nickel, [[0, 5], [3.4, 5], [3.8, 4.4], [6.4, 3], [6.6, 0]], [636, 76, TOP], 'z', { seg: 28 }); W.bar(nickel, [636, 76, TOP + 4], [632, 80, TOP + 17], 1.5, { r2: 2.6, seg: 16 }); W.ball(nickel, 3, [631.6, 80.4, TOP + 18]);
    for (const [p, r] of [[[349, -120, -32], [0, 0, 2.6]], [[801, 0, -32], [0, 0, PI / 2 + PI]]]) W.turn(nickel, [[4, 0], [3.6, 4], [3.6, 8], [6.8, 10.5], [7, 12], [5, 13], [0, 13]], p, 'y', { rot: r, seg: 28 });
    const all = W.flush(g); all.forEach((m) => { m.renderOrder = m.material === topM || m.material === edgeM || m.material === maple || m.material === rose ? 0 : 2; });
    /* the truss rod in its curved channel, painted through the wood */
    const ghost = (c, op) => { const m = S.mat(c, { rough: 0.4, metal: 0.25, coat: 0.3 }); m.blending = TH.CustomBlending; m.blendSrc = TH.SrcAlphaFactor; m.blendDst = TH.OneMinusSrcAlphaFactor; m.blendSrcAlpha = TH.OneFactor; m.blendDstAlpha = TH.OneMinusSrcAlphaFactor; m.opacity = op; m.depthFunc = TH.GreaterDepth; m.depthWrite = false; m.side = TH.FrontSide; return m; };
    W.pipe(ghost('c2', 0.88), L.seq(30, (i) => { const x = -6 + (438 * i) / 29; return [x, 0, rodZ(x)]; }), 3, { seg: 90, radial: 16 }); { const nut = ghost('#e9c46a', 0.9); W.rod(nut, 4.6, 11, [-10, 0, rodZ(0)], 'x', { seg: 6 }); W.rod(nut, 4.6, 9, [434, 0, rodZ(434)], 'x', { seg: 20 }); } W.flush(g, { cast: false, order: 1 }).forEach((m) => { m.receiveShadow = false; m.userData.noOcclude = true; });
    /* strings */
    const R = [0.34, 0.4, 0.5, 0.5, 0.58, 0.68], strings = L.seq(6, (k) => { const [u, y] = post(k), a = [0, yNut(k), strGZ(k, 0)], b = [BRX, yBr(k), strGZ(k, BRX)], e = hp(u, y - Math.sign(y) * 3.6, 6.4); W.bar(steel, a, e, R[k], { seg: 6 }); const stub = W.flush(g, { order: 2 }); W.bar(steel, a, b, R[k], { seg: 8 }); return { m: W.flush(g, { order: 2 })[0], stub }; });
    const live = new TH.Mesh(W.grid(72, 10, () => [0, 0, 0]), S.mat('hl', { rough: 0.35, coat: 0.4 })), lens = new TH.Mesh(W.grid(72, 1, () => [0, 0, 0]), S.mat('hl', { opacity: 0.3, coat: 0, rough: 0.8 })), rest = new TH.Mesh(new TH.CylinderGeometry(1, 1, 1, 8), steel); for (const m of [live, lens, rest]) { m.frustumCulled = false; m.renderOrder = m === lens ? 3 : 2; g.add(m); } live.castShadow = true;
    const finger = new TH.Mesh(new TH.SphereGeometry(1, 28, 20), S.mat('hl', { rough: 0.4, coat: 0.5 })); finger.scale.set(6.4, 5, 3.4); finger.castShadow = true; finger.renderOrder = 2; g.add(finger);
    S.add(g);
    const up = new TH.Vector3(0, 1, 0), dv = new TH.Vector3();
    const setString = (k, x0, side, env) => { const p = live.geometry.attributes.position, q = lens.geometry.attributes.position; for (let i = 0; i <= 72; i++) { const u = i / 72, x = x0 + (BRX - x0) * u, y = strGY(k, x), z = (x0 > 0 ? FRET - crownG(strGY(k, x0)) + 0.4 : strGZ(k, 0)) * (1 - u) + strGZ(k, BRX) * u; for (let j = 0; j <= 10; j++) { const a = (TAU * j) / 10; p.setXYZ(i * 11 + j, x, y + side(u) + 0.85 * Math.cos(a), z + 0.85 * Math.sin(a)); } for (const j of [0, 1]) q.setXYZ(i * 2 + j, x, y + (2 * j - 1) * env(u), z); } p.needsUpdate = q.needsUpdate = true; live.geometry.computeVertexNormals(); lens.geometry.computeVertexNormals();
      rest.visible = x0 > 0; if (x0 > 0) { const a = [0, yNut(k), strGZ(k, 0)], b = [x0, strGY(k, x0), FRET - crownG(strGY(k, x0)) + 0.4]; dv.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = dv.length(); rest.scale.set(R[k], l, R[k]); rest.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); rest.quaternion.setFromUnitVectors(up, dv.multiplyScalar(1 / l)); } };
    return { g, strings, finger, setString };
  }
  // the neck from the side, heights in mm over the tops of the frets of a straight neck
  const bowAt = (x, rl) => (x < 450 ? (-4 * rl * x * (450 - x)) / (450 * 450) : 0);
  Object.assign(M, { bowAt, action, strGY, strGZ });
  function drawSide(host, rl, fret) {
    const f = L.fig(host, { x: [-14, 662], y: [-1.4, 5.2], aspect: 0.72, maxH: 380, pad: { l: 40, r: 18, t: 14, b: 44 }, xlabel: T('distance from the nut (mm)', 'ナットからの距離（mm）'), ylabel: T('height (mm)', '高さ（mm）'), ticksX: [0, 150, 300, 450, 648].map((q) => [q, String(q)]), ticksY: [-1, 0, 1, 2, 3, 4].map((q) => [q, fmt(q)]) });
    const top = L.sample(0, 470, 90, (x) => bowAt(x, rl)); f.poly([...top, [470, -1.4], [0, -1.4]], { c: 'muted', fill: 'muted', fo: 0.16, w: 0 }); f.line([[0, 0], [450, 0]], { c: 'muted', w: 1.2, dash: '4 3' }); f.line(top, { c: 'c1', w: 2.6 });
    for (let n = 1; n <= 21; n++) { const x = fretPos(n) * 1000; f.seg([x, bowAt(x, rl)], [x, bowAt(x, rl) - 0.42], { c: 'ink', w: n === fret ? 3 : 1.4 }); }
    const x0 = fretPos(fret) * 1000, y0 = fret ? bowAt(x0, rl) : action(0); if (fret) f.line([[0, action(0)], [x0, y0]], { c: 'muted', w: 1.6 }); f.line([[x0, y0], [648, action(648)]], { c: 'hl', w: 2.4 }); f.seg([648, action(648)], [648, -1.4], { c: 'ink', w: 3 }); f.seg([0, action(0)], [0, -1.4], { c: 'ink', w: 3 }); if (fret) f.dot(x0, y0, { c: 'hl', r: 5 });
    f.text(585, 3.62, T('string', '弦'), { small: true, anchor: 'end' }); f.text(642, 0.1, T('bridge', 'ブリッジ'), { small: true, anchor: 'end' }); f.text(235, -1.28, T('neck and frets', 'ネックとフレット'), { small: true, anchor: 'middle' });
  }
  D['guitar-neck'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
      if (!st.frame || !st.frame.isConnected) { ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); const row = L.h('div', 'lab-row', st.frame); st.c2 = L.h('div', 'lab-col', row); st.c3 = L.h('div', 'lab-col', row); st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2); st.cap3 = L.h('p', 'lab-cap', st.c3); st.g3 = L.h('div', '', st.c3); st.leg = L.h('div', '', st.frame); }
      const F = totalTension(v.heavy), rl = relief(F, v.rod), want = rodFor(F, 0.00025), s = v.s, f = fretted(s, v.fret); if (st.p && (st.p.s !== v.s || st.p.fret !== v.fret)) st.t = 0; st.p = v;
      L.setText(st.cap1, T(tx`An electric guitar, with the steel truss rod inside its neck drawn through the wood. Six steel strings run from the nut at the head to the bridge on the body, \(648\) mm apart, and together pull with \(${fmt(F, 0)}\) N. They lie above the neck, so they bend it forward like a bow. The red rod is under tension below the center line and pulls the other way. The gold string is sounding \(\text{${noteName(f)}}\)${v.fret ? T(tx`, stopped at fret \(${v.fret}\)`, '') : ''}; its swing is enlarged and slowed down.`, tx`エレクトリックギターです。ネックの中にある鋼のトラスロッドを、木を透かして描いています。6 本の鋼の弦が、ヘッド側のナットからボディのブリッジまで、\(648\) mm の間に張られ、合わせて \(${fmt(F, 0)}\) N で引いています。弦はネックの上側にあるので、ネックを弓のように前へ反らせます。赤い棒は、中心線より下で張力がかかり、逆向きに引きます。金色の弦は、${v.fret ? tx`\(${v.fret}\) フレットを押さえて` : '開放で'} \(\text{${noteName(f)}}\) を鳴らしています。振れ幅は拡大し、動きは遅くしてあります。`));
      L.setText(st.cap2, T(tx`How far the middle of the neck bows forward against the tension in the rod. With the rod slack the strings pull the neck \(${fmt(relief(F, 0) * 1000, 2)}\) mm out of straight. Tightening the nut at the end of the rod straightens it, and further tightening bends it backward until the strings rattle on the frets. Players aim for the shaded band, a hair of forward bow. Drag the gold point.`, tx`ネックの中央が前へ反る量を、棒の張力に対して描いています。棒が緩んでいると、弦がネックを \(${fmt(relief(F, 0) * 1000, 2)}\) mm 反らせます。棒の端のナットを締めるとまっすぐになり、さらに締めると逆に反って、弦がフレットに当たってびびります。演奏者は、網かけの範囲、つまりごくわずかな順反りを目指します。金色の点をドラッグしてください。`));
      L.setText(st.cap3, T(tx`The same neck from the side, with heights drawn about sixty times too large. The dashed line is a perfectly straight neck. A forward bow drops the middle frets away from the string and gives it room to swing; a backward bow lifts them toward it.`, tx`同じネックを横から見た図で、高さは約 60 倍に拡大しています。破線は、完全にまっすぐなネックです。順反りでは、中央のフレットが弦から離れ、弦が振れる余地ができます。逆反りでは、フレットが弦に近づきます。`));
      st.g2.replaceChildren(); st.g3.replaceChildren(); drawSide(st.g3, rl * 1000, v.fret);
      const g = L.fig(st.g2, { x: [0, 1500], y: [-0.25, 0.52], aspect: 0.72, maxH: 380, pad: { l: 44, r: 24, t: 14, b: 44 }, xlabel: T('tension in the truss rod (N)', 'トラスロッドの張力（N）'), ylabel: T('forward bow at mid-neck (mm)', 'ネック中央の順反り（mm）'), ticksX: [0, 500, 1000, 1500].map((q) => [q, String(q)]) });
      g.rect(0, 0.15, 1500, 0.2, { c: 'c3', fill: 'c3', fo: 0.14, nostroke: true, layer: 'under' }); g.hline(0, { c: 'muted' }); [0.85, 1.2].filter((h) => Math.abs(h - v.heavy) > 0.01).forEach((h) => g.line([[0, relief(totalTension(h), 0) * 1000], [1500, relief(totalTension(h), 1500) * 1000]], { c: 'muted', w: 1.3 })); g.line([[0, relief(F, 0) * 1000], [1500, relief(F, 1500) * 1000]], { c: 'c1', w: 2.8 });
      g.handle(v.rod, clamp(rl * 1000, -0.25, 0.45), { c: 'hl', axis: 'x', bounds: [0, 1500, -0.25, 0.45], label: T('rod tension', 'ロッドの張力'), onDrag: (x) => ctx.set('rod', clamp(Math.round(x / 10) * 10, 0, 1500)) });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('these strings; the neck they bow', 'この弦、弦が反らせるネック') }, { c: 'muted', label: T('lighter and heavier sets', '細い弦と太い弦') }, { c: 'c3', label: T('usual setting', '普通の設定') }, { c: 'hl', label: T('sounding string', '鳴っている弦') }]);
      ctx.readout([
        { k: T('pull of all six strings', '6 本の弦の引く力の合計'), v: tx`\(${fmt(F, 0)}\ \mathrm{N}\ (${fmt(F / 9.81, 0)}\ \mathrm{kg})\)` },
        { k: T('bending on the neck: strings, rod', 'ネックの曲げ：弦、ロッド'), v: tx`\(${fmt(F * 0.012, 2)},\ ${fmt(v.rod * 0.006, 2)}\ \mathrm{N\,m}\)` },
        { k: T('bow at mid-neck', 'ネック中央の反り'), v: tx`\(${fmt(Math.abs(rl) * 1000, 2)}\ \mathrm{mm}\ \text{${T(rl >= 0 ? 'forward' : 'backward', rl >= 0 ? '順反り' : '逆反り')}}\)`, tone: rl < 0.1e-3 ? 'warn' : rl > 0.4e-3 ? 'warn' : 'good' },
        { k: T('rod tension for 0.25 mm', '0.25 mm にするロッドの張力'), v: tx`\(${fmt(Math.max(0, want), 0)}\ \mathrm{N}\)`, tone: 'key' },
        { k: T('fret ' + v.fret + ' is from the nut', v.fret + ' フレットのナットからの距離'), v: tx`\(${fmt(fretPos(v.fret) * 1000, 1)}\ \mathrm{mm}\)` },
        { k: T('width of that fret space', 'そのフレット間の幅'), v: v.fret > 0 ? tx`\(${fmt((fretPos(v.fret) - fretPos(v.fret - 1)) * 1000, 1)}\ \mathrm{mm}\)` : T('open string', '開放弦') },
      ], T('The twelfth fret is exactly half-way along the string and each fret space is 5.6 per cent narrower than the one before, which is why the frets crowd together toward the body.', '12 フレットは、弦のちょうど中央にあります。フレットの間隔は、一つ前より 5.6 % ずつ狭くなるので、フレットはボディに向かって密になります。'));
      const phone = (ctx.host.clientWidth || 900) < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.8 : 0.5, maxH: 560, camera: phone ? [-5.4, -9.2, 8.6] : [-0.9, -7.7, 6.3], target: phone ? [2.9, -0.1, -0.2] : [2.92, -0.1, -0.2], fov: 30,
        label: T('3D electric guitar with the truss rod showing through its neck. Drag to rotate.', 'トラスロッドがネックを透かして見えるエレクトリックギターの 3D 表示。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; S.backdrop(); st.gt = buildGuitar(S); st.t = 0; S._floorZ = -1.0;
          const lab = (s2, p, to) => S.label(s2, p, { small: true, to });
          lab(T('truss rod', 'トラスロッド'), [1.3, -1.6, 0.1], [1.75, 0, -0.14]); lab(T('nut', 'ナット'), [0.2, 0.95, 0.2], [-0.02, 0.18, 0.02]); lab(T('pickups', 'ピックアップ'), [4.9, 2.2, 0.3], [5.05, 0.36, 0]); lab(T('bridge', 'ブリッジ'), [6.7, 2.2, 0.3], [6.58, 0.34, 0]);
          // plucked a fifth of the way along: harmonics in the proportions of the first experiment, dying away faster the higher they are
          const N = 8, a = L.seq(N, (i) => harmonic(i + 1, 0.2)), mode = (u, tt) => { let y = 0; for (let n = 1; n <= N; n++) y += a[n - 1] * Math.sin(n * PI * u) * Math.cos(TAU * 0.8 * n * tt) * Math.exp(-0.05 * n * n * tt); return y; };
          const draw = (dt) => { const m = st.gt, q = st.p, k = q.s; st.t = st.t + dt > 6 ? 0 : st.t + dt; const x0 = fretPos(q.fret) * 1000, A = 3.6 * Math.exp(-0.16 * st.t); m.setString(k, x0, (u) => A * mode(1 - u, st.t), (u) => { let e = 0; for (let i = 0; i < 9; i++) e = Math.max(e, Math.abs(mode(1 - u, i / 14.4)), Math.abs(mode(u, i / 14.4))); return A * e; }); m.strings.forEach((r, i) => { r.m.visible = i !== k; }); m.finger.visible = q.fret > 0; if (q.fret) { const w = (fretPos(q.fret) - fretPos(q.fret - 1)) * 1000; m.finger.position.set(x0 - Math.min(9, 0.36 * w), strGY(k, x0 - 6), 4.2); } };
          st.draw = draw; draw(0);
          S.animate((dt) => { if (S.reduced()) return false; draw(Math.min(0.05, dt || 0.016)); return true; });
        },
        update(S) { st.draw(0); S.invalidate(); },
        fallback() { st.flat = true; st.v3.replaceChildren(); const f2 = L.fig(st.v3, { x: [-205, 815], y: [-170, 170], equal: true, maxH: 340, axes: false, grid: false }); f2.poly(BODY, { c: 'ink', fill: 'c1', fo: 0.3, w: 1.6 }); f2.poly([[0, -21.5], [466, -28], [466, 28], [0, 21.5]], { c: 'ink', fill: 'c2', fo: 0.35, w: 1.2 }); f2.poly([[0, 21.5], [-60, 38], [-180, 27], [-180, -27], [-60, -38], [0, -21.5]], { c: 'ink', fill: 'c2', fo: 0.25, w: 1.2 }); for (let n = 1; n <= 21; n++) { const x = fretPos(n) * 1000; f2.seg([x, -wNeck(x) / 2], [x, wNeck(x) / 2], { c: 'ink', w: 1 }); } for (const x of [505, 609]) f2.rect(x - 9, -41, 18, 82, { c: 'ink', fill: 'ink', fo: 0.5 }); f2.rect(640, -42, 40, 84, { c: 'ink', fill: 'muted', fo: 0.5 }); f2.seg([-6, 0], [434, 0], { c: 'c2', w: 2.4 }); for (let k = 0; k < 6; k++) f2.seg([0, yNut(k)], [648, yBr(k)], { c: k === st.p.s ? 'hl' : 'muted', w: k === st.p.s ? 2.4 : 1 }); },
      });
    },
  };

  /* ================= 3. the pickup ================= */
  D['pickup-tone'] = {
    render(ctx, v) {
      const p = 0.18, q = v.q / 100, fp = coilPeak(v.cable * 1e-12), lf = (x) => Math.log10(x), f0 = 110;
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`What a pickup hears of each harmonic of a string plucked near the bridge. A pickup is a magnet wrapped in thousands of turns of fine wire; the steel string moving above it disturbs the magnet's field and induces a voltage in the coil. It senses only the part of the string directly above it, so it misses any harmonic that has a still point there. This one is \(${fmt(v.q, 0)}\) per cent of the way from the bridge (blue); the gray bars are a pickup right at the bridge. Drag the gold point.`, tx`ブリッジの近くで弾いた弦の、それぞれの倍音を、ピックアップがどれだけ拾うかを示します。ピックアップは、細い電線を何千回も巻いた磁石です。その上で鋼の弦が動くと、磁石の磁場が乱され、コイルに電圧が生じます。ピックアップは、真上にある弦の部分だけを感じ取るので、そこに節がある倍音は拾えません。このピックアップは、ブリッジから \(${fmt(v.q, 0)}\) % の位置にあります（青）。灰色の棒は、ブリッジのすぐそばにあるピックアップです。金色の点をドラッグしてください。`));
      const a = L.fig(c1, { x: [0, 17], y: [0, 1.45], aspect: 0.7, maxH: 350, pad: { l: 44, r: 24, t: 14, b: 44 }, xlabel: T('harmonic', '倍音の番号'), ylabel: T('picked up (largest = 1)', '拾う強さ（最大 = 1）'), ticksX: [1, 2, 4, 6, 8, 10, 12, 14, 16].map((k) => [k, String(k)]) });
      const mx = Math.max(...Array.from({ length: 16 }, (_, i) => sensed(i + 1, p, q))), mb = Math.max(...Array.from({ length: 16 }, (_, i) => sensed(i + 1, p, 0.06))); for (let n = 1; n <= 16; n++) { a.rect(n - 0.36, 0, 0.3, sensed(n, p, 0.06) / mb, { c: 'muted', fill: 'muted', fo: 0.5 }); a.rect(n + 0.02, 0, 0.34, sensed(n, p, q) / mx, { c: 'c1', fill: 'c1', fo: 0.6 }); }
      a.handle(1 / q, 1.14, { c: 'hl', axis: 'x', bounds: [2, 16.6, 0, 1.45], label: T('first harmonic the pickup cannot hear', 'ピックアップが拾えない最初の倍音'), onDrag: (x) => ctx.set('q', clamp(Math.round(100 / x), 6, 50)) });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`What the coil and its cable then do to that signal, against frequency. The coil has a large inductance and the cable a small capacitance, and together they resonate: frequencies near \(${fmt(fp / 1000, 1)}\) kHz are boosted and everything above is cut steeply. A longer cable lowers the peak (gray: 100 pF and 1500 pF). Turning down the tone control (red) connects a capacitor that swallows the peak.`, tx`コイルとケーブルが、その信号に何をするかを、周波数に対して描いています。コイルには大きなインダクタンスがあり、ケーブルには小さな静電容量があり、合わせて共振します。\(${fmt(fp / 1000, 1)}\) kHz 付近の周波数は持ち上げられ、それより上は急に落ちます。ケーブルを長くすると、山は低い周波数へ移ります（灰色：100 pF と 1500 pF）。トーンつまみを絞ると（赤）、コンデンサーがつながり、山がなくなります。`));
      const b = L.fig(c2, { x: [lf(50), lf(20000)], y: [0, 3.2], aspect: 0.7, maxH: 350, xlabel: T('frequency (Hz)', '周波数（Hz）'), ylabel: T('output ÷ signal in the coil', '出力 ÷ コイルに生じた信号'), ticksX: [100, 1000, 10000].map((k) => [lf(k), String(k)]) });
      b.hline(1, { c: 'muted', dash: '4 4' }); [100, 1500].forEach((cc) => b.line(L.sample(lf(50), lf(20000), 160, (x) => Math.min(3.2, coil(10 ** x, cc * 1e-12, 10))), { c: 'muted', w: 1.3 })); b.line(L.sample(lf(50), lf(20000), 200, (x) => Math.min(3.2, coil(10 ** x, v.cable * 1e-12, 10))), { c: 'c1', w: 2.8 }); b.line(L.sample(lf(50), lf(20000), 200, (x) => Math.min(3.2, coil(10 ** x, v.cable * 1e-12, v.tone))), { c: 'c2', w: 2.2 });
      L.legend(ctx.host, [{ c: 'c1', label: T('this pickup; tone control full up', 'このピックアップ、トーン全開') }, { c: 'muted', label: T('bridge pickup; other cables', 'ブリッジ側のピックアップ、ほかのケーブル') }, { c: 'c2', label: T('tone control as set', 'トーンつまみの設定') }]);
      ctx.readout([
        { k: T('pickup is from the bridge', 'ブリッジからピックアップまで'), v: tx`\(${fmt(q * SCALE * 1000, 0)}\ \mathrm{mm}\)` },
        { k: T('harmonics it cannot hear', '拾えない倍音'), v: tx`\(${fmt(1 / q, 1)},\ ${fmt(2 / q, 1)},\ \dots\)`, tone: 'key' },
        { k: T('on the open A string that is', '開放の A 弦でのその周波数'), v: tx`\(${fmt((f0 / q) / 1000, 2)}\ \mathrm{kHz}\)` },
        { k: T('coil and cable resonate at', 'コイルとケーブルの共振周波数'), v: tx`\(${fmt(fp / 1000, 2)}\ \mathrm{kHz}\)` },
        { k: T('boost at the peak: tone up, as set', '山での増幅：トーン全開、設定値'), v: tx`\(\times${fmt(coil(fp, v.cable * 1e-12, 10), 2)},\ \times${fmt(coil(fp, v.cable * 1e-12, v.tone), 2)}\)` },
      ], T('A pickup near the neck sits where the low harmonics swing widely and has its first deaf spot low down, so it sounds full and soft. One by the bridge sees little movement but hears every harmonic, and sounds thin and bright.', 'ネック側のピックアップは、低い倍音が大きく振れる場所にあり、最初に拾えなくなる倍音が低いので、太く柔らかい音がします。ブリッジ側のピックアップは、動きは小さいものの、すべての倍音を拾うので、細く明るい音がします。'));
    },
  };
})();
