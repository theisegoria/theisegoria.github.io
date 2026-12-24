'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * The puck is a porous bed and water moves through it by Darcy's law, Q = k A dp / (mu L).
   * Permeability scales with the square of grain size, k = K0 (d / 300 um)^2, with K0 fitted so that a normal
   * shot (18 g, 9 bar, 93 C) runs at 1.5 mL/s. Depth L = dose / (rho_bulk A) in a 58 mm basket.
   * Viscosity of water from the Vogel equation. Extraction is first order with a time constant that goes as d^2.
   * Vibratory pump: p = PMAX (1 - Q / QMAX). The over-pressure valve returns surplus flow above its setting.
   */
  const AREA = PI * 0.029 ** 2, RHO_B = 620, K0 = 2.1e-15, PMAX = 15, QMAX = 10.8, POR = 0.2, EYMAX = 0.30;
  const visc = (Tc) => 2.414e-5 * 10 ** (247.8 / (Tc + 133.15));                                  // Pa s
  const perm = (d) => K0 * (d / 300) ** 2;                                                         // m^2, d in micrometres
  const depth = (dose) => dose / 1000 / (RHO_B * AREA);                                            // m, dose in g
  const flow = (d, dose, bar, Tc = 93) => (perm(d) * AREA * bar * 1e5) / (visc(Tc) * depth(dose)) * 1e6;   // mL/s
  const resistance = (d, dose, Tc = 93) => 1 / flow(d, dose, 1, Tc);                               // bar per (mL/s)
  const shotTime = (d, dose, bar, ratio = 2, Tc = 93) => (ratio * dose) / flow(d, dose, bar, Tc);  // s
  const tau = (d) => 22 * (d / 300) ** 2;
  const ey = (d, t) => EYMAX * (1 - Math.exp(-t / tau(d)));
  const tds = (d, dose, bar, ratio = 2, Tc = 93) => ey(d, shotTime(d, dose, bar, ratio, Tc)) / ratio;
  const poreSpeed = (q) => (q * 1e-6) / (AREA * POR);                                              // m/s
  const pumpQ = (p) => QMAX * Math.max(0, 1 - p / PMAX);
  function operate(R, opv) { const pFree = (PMAX * R * QMAX) / (PMAX + R * QMAX), p = Math.min(pFree, opv), q = p / R; return { pFree, p, q, pump: pumpQ(p), bypass: Math.max(0, pumpQ(p) - q), open: pFree > opv }; }
  const heatPower = (q, Tc, T0 = 20) => (q / 1000) * 4186 * (Tc - T0);                             // W
  const M = { AREA, K0, PMAX, QMAX, POR, visc, perm, depth, flow, resistance, shotTime, tau, ey, tds, poreSpeed, pumpQ, operate, heatPower };
  (window.LabModels = window.LabModels || {})['espresso-machines'] = M;

  /* ================= 1. flow through the puck ================= */
  D['puck-flow'] = {
    render(ctx, v) {
      const q = flow(v.d, v.dose, v.bar), t = shotTime(v.d, v.dose, v.bar), e = ey(v.d, t), s = tds(v.d, v.dose, v.bar);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Seconds to deliver a shot weighing twice the dose, against how coarsely the coffee is ground, at \(${fmt(v.bar, 1)}\) bar. Halving the grain size cuts the flow to a quarter, so the time is very sensitive to the grinder. The band marks the 25 to 30 seconds most recipes aim for. Drag the gold point.`, tx`粉の量の 2 倍の重さの抽出液を得るまでの秒数を、挽き目の粗さに対して、\(${fmt(v.bar, 1)}\) bar の場合について描いています。粒の大きさを半分にすると流量は 4 分の 1 になるので、時間はグラインダーの設定にとても敏感です。帯は、多くのレシピが目安とする 25 秒から 30 秒を示します。金色の点をドラッグしてください。`));
      const a = L.fig(c1, { x: [200, 450], y: [0, 95], aspect: 0.7, maxH: 350, xlabel: T('grain size (micrometers)', '粒の大きさ（マイクロメートル）'), ylabel: T('shot time (s)', '抽出時間（秒）') });
      a.rect(200, 25, 250, 5, { c: 'c3', fill: 'c3', fo: 0.14, nostroke: true, layer: 'under' });
      [6, 12].filter((b) => Math.abs(b - v.bar) > 0.4).forEach((b) => { a.line(L.sample(200, 450, 80, (d) => shotTime(d, v.dose, b)), { c: 'muted', w: 1.4 }); const x0 = clamp(300 * Math.sqrt(shotTime(300, v.dose, b) / 72), b < v.bar ? 262 : 224, 440); a.text(x0, shotTime(x0, v.dose, b), b + ' bar', { small: true, anchor: b < v.bar ? 'start' : 'end', dx: b < v.bar ? 8 : -5, dy: b < v.bar ? -4 : 14, c: 'muted' }); });
      a.line(L.sample(200, 450, 80, (d) => shotTime(d, v.dose, v.bar)), { c: 'c1', w: 2.8 });
      a.handle(v.d, Math.min(93, t), { c: 'hl', axis: 'x', bounds: [200, 450, 0, 95], label: T('grain size', '粒の大きさ'), onDrag: (x) => ctx.set('d', clamp(Math.round(x / 10) * 10, 200, 450)) });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`How much of the dry coffee has dissolved into the cup against time, for this grind (blue) and for one a third coarser and a third finer. Fine grains give up their solubles sooner because the water has less far to reach inside each one. The band marks 18 to 22 per cent, between sour and bitter.`, tx`乾いた粉のうち、カップに溶け出した割合を、時間に対して描いています。青はこの挽き目、灰色は 3 分の 1 粗い場合と細かい場合です。細かい粒は、水が粒の内部に届くまでの距離が短いので、早く成分を出します。帯は、酸っぱさと苦さの間にあたる 18 % から 22 % を示します。`));
      const b = L.fig(c2, { x: [0, 60], y: [0, 35], aspect: 0.7, maxH: 350, xlabel: T('time (s)', '時間（秒）'), ylabel: T('extracted (% of the dose)', '抽出された割合（粉の %）') });
      b.rect(0, 18, 60, 4, { c: 'c3', fill: 'c3', fo: 0.14, nostroke: true, layer: 'under' });
      [v.d * 4 / 3, v.d * 2 / 3].forEach((d, i) => { b.line(L.sample(0, 60, 80, (x) => 100 * ey(d, x)), { c: 'muted', w: 1.4 }); b.text(59, 100 * ey(d, 59), i ? T('finer', '細かい') : T('coarser', '粗い'), { small: true, anchor: 'end', dy: i ? -8 : 18, c: 'muted' }); });
      b.line(L.sample(0, 60, 80, (x) => 100 * ey(v.d, x)), { c: 'c1', w: 2.8 }); if (t <= 60) { b.vline(t, { c: 'c2', dash: '4 3' }); b.dot(t, 100 * e, { c: 'hl', r: 6 }); }
      L.legend(ctx.host, [{ c: 'c1', label: T('this grind and pressure', 'この挽き目と圧力') }, { c: 'muted', label: T('6 and 12 bar; coarser and finer grinds', '6 bar と 12 bar、粗い挽き目と細かい挽き目') }, { c: 'c2', dash: true, label: T('when the shot stops', '抽出を止める時刻') }]);
      ctx.readout([
        { k: T('depth of the puck', '粉の層の厚さ'), v: tx`\(${fmt(depth(v.dose) * 1000, 1)}\ \mathrm{mm}\)` },
        { k: T('flow', '流量'), v: tx`\(${fmt(q, 2)}\ \mathrm{mL/s}\)`, tone: 'key' },
        { k: T('time for ' + fmt(2 * v.dose, 0) + ' g in the cup', 'カップに ' + fmt(2 * v.dose, 0) + ' g 入るまでの時間'), v: tx`\(${fmt(t, 0)}\ \mathrm{s}\)`, tone: t < 20 || t > 35 ? 'warn' : 'good' },
        { k: T('extracted from the coffee', '粉から抽出された割合'), v: tx`\(${fmt(100 * e, 1)}\ \%\)`, tone: e < 0.18 || e > 0.22 ? 'warn' : 'good' },
        { k: T('strength of the drink', '飲み物の濃さ'), v: tx`\(${fmt(100 * s, 1)}\ \%\ \text{${T('dissolved solids', '溶けた固形分')}}\)` },
      ], T(e < 0.18 ? 'Under-extracted: the acids come out first, so a fast shot tastes sour and thin. Grind finer.' : e > 0.22 ? 'Over-extracted: the last compounds to dissolve are bitter and drying. Grind coarser.' : 'In the usual range. Filter coffee is about 1.3 per cent dissolved solids; espresso is seven times as strong.', e < 0.18 ? '抽出不足です。酸が先に出るので、速すぎる抽出は酸っぱく薄い味になります。もっと細かく挽きます。' : e > 0.22 ? '抽出過多です。最後に溶け出す成分は苦く、渋みがあります。もっと粗く挽きます。' : '普通の範囲です。ドリップコーヒーの溶けた固形分は約 1.3 % で、エスプレッソはその 7 倍の濃さです。'));
    },
  };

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

  /* ================= 2. the machine (3D) ================= */
  // inside radius of the cup (units of 100 mm) at height z, and the level that a given volume (mL) reaches
  const CUP0 = 0.42, cupR = (z) => (z < 0.49 ? 0.155 + ((z - CUP0) / 0.07) * 0.08 : 0.235 + ((z - 0.49) / 0.44) * 0.055);
  function cupLevel(ml) { let z = CUP0, v = 0; const dz = 0.002; while (v < ml && z < 0.9) { v += PI * cupR(z + dz / 2) ** 2 * dz * 1000; z += dz; } return z; }
  const tubeSpeed = (q) => (q * 1e-6) / (PI * 0.002 ** 2) * 10;                                     // units of 100 mm per second in a 4 mm bore
  Object.assign(M, { cupLevel, tubeSpeed });
  function buildMachine(S) {
    const TH = S.THREE, g = (S.root = new TH.Group()), P = parts(S), A0 = (12 * PI) / 180, CUT = 1.5 * PI;   // 1 unit = 100 mm, z up, front toward -y
    const steel = S.mat('#c9cdd2', { metal: 1, rough: 0.36, coat: 0 }), chrome = S.mat('#dadde1', { metal: 1, rough: 0.16, coat: 0 }), dark = S.mat('#232529', { rough: 0.55, coat: 0.15 }), black = S.mat('#17181a', { rough: 0.45, coat: 0.3 }), brass = S.mat('#c69c4b', { metal: 1, rough: 0.27, coat: 0 }), brassCut = S.mat('#ead092', { metal: 0.6, rough: 0.5, coat: 0 }), copper = S.mat('#b9683a', { metal: 0.95, rough: 0.34, coat: 0.3 }), copperCut = S.mat('#dd9466', { metal: 0.7, rough: 0.55, coat: 0 }), rubber = S.mat('#2e3034', { rough: 0.8, coat: 0 }), white = S.mat('#f1ede4', { rough: 0.32, coat: 0.5 }), coffee = S.mat('#3a2112', { rough: 0.92, coat: 0 }), wet = S.mat('#2a1408', { rough: 0.18, coat: 0.8 }), crema = S.mat('#b57c3f', { rough: 0.55, coat: 0.2 });
    const zinc = S.mat('#9aa0a7', { metal: 0.45, rough: 0.62, coat: 0 }), FS = TH.FrontSide, clear = S.mat('#cfe0ea', { rough: 0.12, coat: 0.6, opacity: 0.2, side: FS }), water = S.mat('#74b4dc', { rough: 0.08, coat: 1, opacity: 0.42, side: FS }), hot = S.mat('#f2a48d', { rough: 0.08, coat: 1, opacity: 0.42, side: FS }), ptfe = S.mat('#dfe7ec', { rough: 0.3, coat: 0.4, opacity: 0.34, side: FS });
    const cut = { a0: A0, len: CUT, seg: 84 };
    // base with rubber feet; the case is bent sheet steel, cut away at the front and top over the right two thirds
    P.plate([[-1.15, -0.2, 0.05], [1.15, -0.2, 0.05], [1.15, 1.7, 0.1], [-1.15, 1.7, 0.1]], 0.12, dark, { bevel: 0.012 }); for (const [x, y] of [[-0.95, -1.35], [0.95, -1.35], [-0.95, 1.5], [0.95, 1.5]]) P.bar([x, y, -0.09], [x, y, 0.02], 0.1, rubber);
    P.plate([[-0.42, 3.42], [-1.15, 3.42, 0.12], [-1.15, 0.12], [-1.12, 0.12], [-1.12, 3.39, 0.09], [-0.42, 3.39]], 1.87, steel, { at: [0, 1.7, 0], rot: [PI / 2, 0, 0] });
    P.plate([[-1.12, 0.12], [1.15, 0.12], [1.15, 3.39, 0.1], [-1.12, 3.39, 0.05]], 0.03, steel, { at: [0, 1.7, 0], rot: [PI / 2, 0, 0] }); P.plate([[-1.12, 0.12], [-0.42, 0.12], [-0.42, 3.39], [-1.12, 3.39, 0.05]], 0.03, steel, { at: [0, -0.14, 0], rot: [PI / 2, 0, 0] });
    // drip tray with a slotted grid
    P.plate([[-1.15, -1.55, 0.12], [1.15, -1.55, 0.12], [1.15, -0.2], [-1.15, -0.2]], 0.3, dark, { bevel: 0.012 }); { const holes = []; for (let k = 0; k < 13; k++) for (const [a, b] of [[-1.44, -0.92], [-0.8, -0.28]]) { const x = -0.96 + k * 0.16; holes.push([...P.arc(x, a, 0.03, PI, TAU, 6), ...P.arc(x, b, 0.03, 0, PI, 6)]); } P.plate([[-1.11, -1.51, 0.09], [1.11, -1.51, 0.09], [1.11, -0.21], [-1.11, -0.21]], 0.03, steel, { holes, at: [0, 0, 0.325] }); P.block(2.2, 1.28, 0.006, 0.002, S.mat('#08090a', { rough: 0.95, coat: 0 }), { at: [0, -0.86, 0.304], k: 1 }); }
    // water tank: clear plastic, 3 mm walls
    { const o = (d, r) => [[-0.1 + d, 1.12 + d, r], [1.06 - d, 1.12 + d, r], [1.06 - d, 1.62 - d, r], [-0.1 + d, 1.62 - d, r]]; P.plate(o(0.032, 0.05), 1.75, water, { at: [0, 0, 0.23] }); P.plate(o(0, 0.08), 2.75, clear, { at: [0, 0, 0.2], holes: [P.round(o(0.03, 0.05))] }); P.plate(o(0, 0.08), 0.03, clear, { at: [0, 0, 0.2] }); P.plate(o(-0.02, 0.1), 0.06, dark, { at: [0, 0, 2.95], bevel: 0.015 }); }
    // vibratory pump, cut open along its axis: inlet, winding between steel cheeks, brass tube, piston and spring, outlet
    const PX = 0.62, PY = 0.92, PZ = 0.56, pc = { at: [PX, PY, PZ], dir: [0, -1, 0], a0: PI / 2, len: CUT, seg: 56 };
    P.turn([[0.03, 0], [0.055, 0, 0.008], [0.055, 0.12], [0.1, 0.14, 0.02], [0.1, 0.25], [0.03, 0.25]], dark, pc); P.turn([[0.112, 0.25], [0.27, 0.25, 0.02], [0.27, 0.65, 0.02], [0.112, 0.65]], copper, { ...pc, cut: copperCut }); P.turn([[0.068, 0.2], [0.11, 0.2], [0.11, 0.78], [0.068, 0.78]], brass, { ...pc, cut: brassCut });
    P.turn([[0.03, 0.78], [0.13, 0.78, 0.015], [0.13, 0.86, 0.015], [0.06, 0.88], [0.06, 1.0, 0.008], [0.03, 1.0]], brass, { ...pc, cut: brassCut });
    for (const y of [0.235, 0.665]) P.plate([[-0.3, -0.36, 0.03], [0.3, -0.36, 0.03], [0.3, 0.02], [0.02, 0.3], [-0.3, 0.3, 0.04]], 0.022, zinc, { at: [PX, PY - y + 0.011, PZ], rot: [PI / 2, 0, 0], holes: [P.arc(0, 0, 0.115, 0, TAU, 30).slice(0, -1)] }); P.block(0.6, 0.47, 0.022, 0.006, zinc, { at: [PX, PY - 0.45, PZ - 0.35] }); for (const y of [0.3, 0.6]) P.bar([PX, PY - y, 0.12], [PX, PY - y, PZ - 0.35], 0.07, rubber);
    // over-pressure valve on the pump outlet, with its return line to the tank
    const VZ = 1.02, VY = -0.1; P.block(0.17, 0.17, 0.2, 0.02, brass, { at: [PX, VY, VZ] }); P.bar([PX + 0.08, VY, VZ], [PX + 0.27, VY, VZ], 0.062, brass); P.bar([PX + 0.27, VY, VZ], [PX + 0.31, VY, VZ], 0.075, brass);
    // boiler: brass shell in two halves with a bolted flange, open to show the heating element
    const BX = 0.06, BY = 0.6; const bo = { ...cut, at: [BX, BY, 0], cut: brassCut };
    P.turn([[0, 1.48], [0.36, 1.48, 0.07], [0.36, 2.14], [0.45, 2.14, 0.012], [0.45, 2.24, 0.012], [0.36, 2.24], [0.36, 2.5, 0.07], [0, 2.5], [0, 2.47], [0.332, 2.47, 0.045], [0.332, 1.51, 0.045], [0, 1.51]], brass, bo);
    for (let k = 0; k < 8; k++) { const a = A0 + 0.16 + (k * (CUT - 0.32)) / 7; P.turn([[0, 0], [0.034, 0], [0.034, 0.03], [0, 0.03]], steel, { at: [BX + 0.405 * Math.cos(a), BY + 0.405 * Math.sin(a), 2.24], seg: 6 }); P.turn([[0, 0], [0.034, 0], [0.034, 0.03], [0, 0.03]], steel, { at: [BX + 0.405 * Math.cos(a), BY + 0.405 * Math.sin(a), 2.11], seg: 6 }); }
    { const el = S.mat('#8f8178', { metal: 0.9, rough: 0.42, coat: 0 }), pts = [[BX - 0.13, BY + 0.05, 2.62], [BX - 0.13, BY + 0.05, 2.0]]; for (let i = 0; i <= 90; i++) { const u = i / 90, a = PI * 0.85 + u * TAU * 3; pts.push([BX + 0.2 * Math.cos(a), BY + 0.2 * Math.sin(a), 1.92 - 0.3 * u]); } pts.push([BX + 0.02, BY + 0.1, 1.64], [BX + 0.1, BY + 0.14, 1.72], [BX + 0.1, BY + 0.14, 2.62]); P.pipe(new TH.CatmullRomCurve3(pts.map(P.V3), false, 'centripetal'), 0.03, el, { seg: 320, radial: 12 }); for (const [x, y] of [[-0.13, 0.05], [0.1, 0.14]]) { P.bar([BX + x, BY + y, 2.5], [BX + x, BY + y, 2.6], 0.055, white); P.block(0.012, 0.05, 0.1, 0.004, steel, { at: [BX + x, BY + y, 2.66], k: 1 }); } }
    P.turn([[0, 1.512], [0.33, 1.512, 0.045], [0.33, 2.36], [0, 2.36]], hot, { ...cut, at: [BX, BY, 0] });
    // group head, chromed brass: inlet, chamber, dispersion block, screen and gasket
    const gr = { ...cut, at: [0, -0.85, 0], cut: brassCut }; P.turn([[0.045, 2.44], [0.3, 2.44, 0.05], [0.42, 2.3, 0.05], [0.42, 1.8, 0.015], [0.378, 1.8], [0.378, 2.01], [0.3, 2.01], [0.3, 2.07], [0.045, 2.07]], chrome, gr); P.block(0.44, 0.7, 0.2, 0.03, chrome, { at: [0, -0.2, 2.28] });
    P.turn([[0, 1.968], [0.284, 1.968], [0.284, 2.03, 0.01], [0, 2.03]], brass, gr); P.turn([[0, 1.938], [0.292, 1.938], [0.292, 1.95], [0, 1.95]], steel, { ...cut, at: gr.at }); P.turn([[0.3, 1.938], [0.374, 1.938], [0.374, 2.008], [0.3, 2.008]], rubber, { ...cut, at: gr.at }); P.turn([[0, 2.031], [0.298, 2.031], [0.298, 2.068], [0.043, 2.068], [0.043, 2.44], [0, 2.44]], hot, { ...cut, at: gr.at });
    // portafilter: chromed body, steel basket, the puck (18 g, 11 mm deep), twin spout and handle
    P.turn([[0.335, 1.925], [0.335, 1.7, 0.06], [0.2, 1.57, 0.05], [0.075, 1.545, 0.01], [0.075, 1.45, 0.01], [0.045, 1.45], [0.045, 1.575], [0.18, 1.605, 0.05], [0.309, 1.73, 0.05], [0.309, 1.925]], chrome, gr); P.turn([[0.292, 1.927], [0.366, 1.927], [0.366, 1.937], [0.303, 1.937], [0.292, 1.937]], steel, { ...cut, at: gr.at }); P.turn([[0.294, 1.927], [0.303, 1.927], [0.303, 1.77, 0.03], [0, 1.77], [0, 1.779], [0.294, 1.779, 0.022]], steel, { ...cut, at: gr.at });
    for (const a of [0.9, 0.9 + PI]) P.turn([[0.33, 1.835], [0.374, 1.835, 0.006], [0.374, 1.88, 0.006], [0.33, 1.88]], chrome, { at: gr.at, a0: a, len: 0.45, seg: 10 });
    P.turn([[0, 1.78], [0.291, 1.78, 0.02], [0.291, 1.78 + depth(18) * 10], [0, 1.78 + depth(18) * 10]], coffee, { ...cut, at: gr.at });
    for (const s of [-1, 1]) P.pipe([[0, -0.85, 1.47], [s * 0.1, -0.85, 1.43, 0.06], [s * 0.15, -0.85, 1.32]], 0.036, chrome, { seg: 24 });
    { const a = (-96 * PI) / 180, d = [Math.cos(a), Math.sin(a), -0.07]; P.turn([[0, 0], [0.055, 0], [0.045, 0.24], [0, 0.24]], chrome, { at: [0.32 * d[0], -0.85 + 0.32 * d[1], 1.79], dir: d, seg: 32 }); P.turn([[0, 0], [0.062, 0, 0.01], [0.1, 0.22, 0.2], [0.082, 0.62, 0.4], [0.105, 1.0, 0.12], [0.06, 1.1, 0.05], [0, 1.1]], black, { at: [0.55 * d[0], -0.85 + 0.55 * d[1], 1.774], dir: d, seg: 48, k: 10, crease: 0.9 }); }
    // pressure gauge and switches on the front panel
    P.turn([[0, 0], [0.23, 0], [0.23, 0.05, 0.02], [0.2, 0.05], [0.2, 0.025], [0, 0.025]], chrome, { at: [-0.78, -0.17, 2.92], dir: [0, -1, 0], seg: 64 }); P.turn([[0, 0.026], [0.2, 0.026], [0.2, 0.027], [0, 0.027]], white, { at: [-0.78, -0.17, 2.92], dir: [0, -1, 0], seg: 48 });
    const dialA = (bar) => ((225 - (270 * bar) / 16) * PI) / 180; for (let b = 0; b <= 16; b += 1) { const a = dialA(b), l = b % 4 === 0 ? 0.045 : 0.026, r = 0.185 - l / 2; P.block(l, 0.003, b % 4 === 0 ? 0.012 : 0.007, 0.001, black, { at: [-0.78 + r * Math.cos(a), -0.199, 2.92 + r * Math.sin(a)], rot: [0, -a, 0], k: 1 }); }
    for (const z of [2.42, 2.12]) { P.block(0.2, 0.04, 0.2, 0.02, black, { at: [-0.78, -0.18, z] }); P.block(0.13, 0.03, 0.13, 0.012, dark, { at: [-0.78, -0.2, z], rot: [0.12, 0, 0] }); }
    // cup on the grid, cut open
    P.turn([[0, 0.357], [0.16, 0.357, 0.008], [0.17, 0.38, 0.01], [0.262, 0.47, 0.09], [0.315, 0.93, 0.01], [0.291, 0.93, 0.01], [0.235, 0.49, 0.05], [0.155, 0.42, 0.03], [0, 0.42]], white, { ...cut, at: [0, -0.85, 0] }); { const a = 0.75, c = Math.cos(a), s = Math.sin(a), q = (r, z, rad) => [r * c, -0.85 + r * s, z, rad]; P.pipe([q(0.28, 0.82), q(0.47, 0.84, 0.08), q(0.46, 0.6, 0.12), q(0.27, 0.56)], 0.026, white, { seg: 40 }); }
    // hoses: clear, so the water can be seen moving
    const runs = { suck: [[0.7, 1.12, 0.3], [0.7, 1.02, 0.3, 0.05], [PX, 0.99, PZ, 0.05], [PX, 0.9, PZ]], push: [[PX, -0.06, PZ], [PX, VY - 0.02, PZ, 0.06], [PX, VY, VZ - 0.08]], feed: [[PX, VY, VZ + 0.08], [PX, VY, 1.24, 0.09], [BX, BY, 1.24, 0.12], [BX, BY, 1.5]], heat: [[BX, BY - 0.12, 2.48], [BX, BY - 0.12, 2.78, 0.16], [0, -0.85, 2.78, 0.2], [0, -0.85, 2.42]], back: [[PX + 0.3, VY, VZ], [1.06, VY, VZ, 0.08], [1.06, 1.0, VZ + 0.12, 0.14], [1.06, 1.0, 3.17, 0.1], [0.75, 1.35, 3.17, 0.12], [0.75, 1.35, 2.0]] };
    const curve = {}; for (const k in runs) { curve[k] = P.path(runs[k]); P.pipe(curve[k], 0.042, ptfe, { seg: 90 }); curve[k].len = curve[k].getLength(); }
    for (const [x, y, z, d] of [[PX, -0.02, PZ, [0, -1, 0]], [PX, 0.94, PZ, [0, 1, 0]], [BX, BY, 1.42, [0, 0, 1]], [BX, BY - 0.12, 2.49, [0, 0, 1]], [0, -0.85, 2.43, [0, 0, 1]], [0.7, 1.09, 0.3, [0, 1, 0]]]) P.turn([[0.03, 0], [0.075, 0, 0.008], [0.075, 0.07, 0.008], [0.03, 0.07]], brass, { at: [x, y, z], dir: d, seg: 6 });
    P.flush();
    // moving parts: piston and spring, gauge needle, water in the hoses, coffee in the cup
    const piston = new TH.Group(), spring = new TH.Group(), needle = new TH.Group(); g.add(piston, spring, needle); S.root = piston; P.turn([[0, 0], [0.064, 0, 0.012], [0.064, 0.24, 0.012], [0, 0.24]], steel, { dir: [0, -1, 0], seg: 32 }); S.root = spring; { const c = new TH.Curve(); c.getPoint = (t, v = new TH.Vector3()) => { const a = t * TAU * 6; return v.set(0.05 * Math.cos(a), -t, 0.05 * Math.sin(a)); }; P.pipe(c, 0.0075, chrome, { seg: 150, radial: 8 }); }
    S.root = needle; P.block(0.17, 0.006, 0.012, 0.002, S.mat('#c62f22', { rough: 0.5 }), { at: [0.06, 0, 0], k: 1 }); P.bar([0, 0.004, 0], [0, -0.01, 0], 0.016, black); needle.position.set(-0.78, -0.204, 2.92); P.flush(); S.root = g;
    const NB = 170, beads = new TH.InstancedMesh(new TH.CapsuleGeometry(0.019, 0.05, 6, 12), S.mat(new TH.Color(1, 1, 1), { rough: 0.35, coat: 0.3 }), NB); beads.frustumCulled = false; g.add(beads); const cold = S.colour('c1'), warm = S.colour('c2');
    // coffee and crema: a solid that fills the cup from level a to level b, redrawn as the level rises
    const fill = (mat) => { const K = 8, N = 48, n = (K + 1) * (N + 1), geo = new TH.BufferGeometry(), pos = new Float32Array((n + (N + 2) + 4 * (K + 1)) * 3), nor = new Float32Array(pos.length), idx = [];
      for (let i = 0; i < K; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j; idx.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); } for (let j = 0; j < N; j++) idx.push(n, n + 1 + j, n + 2 + j);
      for (const sd of [0, 1]) { const b = n + N + 2 + sd * 2 * (K + 1); for (let i = 0; i < K; i++) { const p = b + 2 * i; if (sd) idx.push(p, p + 2, p + 1, p + 1, p + 2, p + 3); else idx.push(p, p + 1, p + 2, p + 1, p + 3, p + 2); } }
      geo.setAttribute('position', new TH.BufferAttribute(pos, 3)); geo.setAttribute('normal', new TH.BufferAttribute(nor, 3)); geo.setIndex(idx); const m = new TH.Mesh(geo, mat); m.position.set(0, -0.85, 0); m.frustumCulled = false; g.add(m);
      m.set = (a, b) => { const put = (q, x, y, z, u, v, w) => { pos[3 * q] = x; pos[3 * q + 1] = y; pos[3 * q + 2] = z; nor[3 * q] = u; nor[3 * q + 1] = v; nor[3 * q + 2] = w; };
        for (let i = 0; i <= K; i++) { const z = a + ((b - a) * i) / K, r = cupR(z) - 0.003; for (let j = 0; j <= N; j++) { const t = A0 + (CUT * j) / N, c = Math.cos(t), s = Math.sin(t); put(i * (N + 1) + j, r * c, r * s, z, c, s, 0); if (i === K) put(n + 1 + j, r * c, r * s, b, 0, 0, 1); }
          for (const sd of [0, 1]) { const t = sd ? A0 + CUT : A0, c = Math.cos(t), s = Math.sin(t), q = n + N + 2 + sd * 2 * (K + 1) + 2 * i, sg = sd ? -1 : 1; put(q, 0, 0, z, sg * s, -sg * c, 0); put(q + 1, r * c, r * s, z, sg * s, -sg * c, 0); } }
        put(n, 0, 0, b, 0, 0, 1); geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true; }; return m; };
    const shot = fill(wet), foam = fill(crema), streams = [-1, 1].map((s) => { const m = new TH.Mesh(new TH.CylinderGeometry(0.009, 0.014, 1, 16).rotateX(-PI / 2), wet); m.position.set(s * 0.15, -0.85, 1); g.add(m); return m; });
    S.add(g);
    const Mx = new TH.Matrix4(), Q = new TH.Quaternion(), Y = new TH.Vector3(0, 1, 0), pV = new TH.Vector3(), tV = new TH.Vector3(), sV = new TH.Vector3();
    const draw = (t, q) => {
      const stroke = 0.045 * (0.5 + 0.5 * Math.sin(t * TAU * 5)); piston.position.set(PX, PY - 0.31 - stroke, PZ); spring.position.set(PX, PY - 0.55 - stroke, PZ); spring.scale.y = 0.23 - stroke; needle.rotation.y = -dialA(q.p);
      let n = 0; const lay = (k, Qv, col) => { if (Qv < 0.02) return; const c = curve[k], N = Math.floor(c.len / 0.17), sh = (((t * tubeSpeed(Qv)) / c.len) * N) % 1; for (let i = 0; i < N && n < NB; i++) { const u = (i + sh) / N; c.getPointAt(u, pV); c.getTangentAt(u, tV); Q.setFromUnitVectors(Y, tV); beads.setMatrixAt(n, Mx.compose(pV, Q, sV.set(1, 1, 1))); beads.setColorAt(n++, col); } };
      lay('suck', q.pump, cold); lay('push', q.pump, cold); lay('feed', q.q, cold); lay('heat', q.q, warm); lay('back', q.bypass, cold); beads.count = n; beads.instanceMatrix.needsUpdate = true; if (beads.instanceColor) beads.instanceColor.needsUpdate = true;
      const T1 = 36 / q.q, tc = t % (T1 + 3), ml = Math.min(36, tc * q.q), lev = cupLevel(Math.max(0.8, ml)), cr = Math.min(0.045, (lev - CUP0) * 0.35); shot.set(CUP0 + 0.001, lev - cr); foam.set(lev - cr, lev); const z1 = 1.325; for (const m of streams) { m.visible = tc < T1; m.scale.z = z1 - lev; m.position.z = (z1 + lev) / 2; }
    };
    return { draw };
  }
  D['espresso-machine'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
      if (!st.frame || !st.frame.isConnected) { ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); const row = L.h('div', 'lab-row is-wide', st.frame); st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row); st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1); st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2); st.leg = L.h('div', '', st.frame); }
      const dose = 18, Lmm = depth(dose) * 1000, q = flow(300, dose, v.bar, v.temp), ps = poreSpeed(q), pump = Math.max(q, pumpQ(v.bar)); st.q = { p: v.bar, q, pump, bypass: pump - q };
      L.setText(st.cap1, T(tx`A single-boiler espresso machine with its case cut open. The pump draws water from the tank and raises it to \(${fmt(v.bar, 1)}\) bar, and a valve sends what the coffee will not pass back to the tank. The boiler heats the rest to \(${fmt(v.temp, 0)}\) °C, and it arrives at the group head above a compacted puck of ground coffee. The water in the hoses is blue while cold and red once heated, and moves at its true speed; the cup fills in real time. The piston of the pump is slowed ten times.`, tx`ケースを切り開いた、シングルボイラーのエスプレッソマシンです。ポンプがタンクから水を吸い、\(${fmt(v.bar, 1)}\) bar まで加圧します。コーヒーが通さない分は、弁がタンクへ戻します。残りはボイラーで \(${fmt(v.temp, 0)}\) °C に熱せられ、押し固めたコーヒーの粉の層の上、グループヘッドに届きます。管の中の水は、冷たい間は青、熱せられた後は赤で、実際の速さで動き、カップも実際の時間で満ちます。ポンプのピストンは、10 分の 1 の速さで示しています。`));
      L.setText(st.cap2, T(tx`Pressure of the water against depth in the puck. Everything upstream is at pump pressure and the cup is open to the air, so the whole drop happens across \(${fmt(Lmm, 1)}\) mm of coffee. That gradient is what drives the flow. Drag the gold point.`, tx`粉の層の中での水の圧力を、深さに対して描いています。上流はすべてポンプの圧力にあり、カップは大気に開いているので、圧力の降下はすべて、厚さ \(${fmt(Lmm, 1)}\) mm のコーヒーの中で起こります。この勾配が流れを生みます。金色の点をドラッグしてください。`));
      st.g2.replaceChildren();
      const g = L.fig(st.g2, { x: [-4, 16], y: [0, 14], aspect: 0.8, maxH: 400, xlabel: T('depth below the top of the puck (mm)', '粉の層の上面からの深さ（mm）'), ylabel: T('pressure above the air (bar)', '大気より高い圧力（bar）') });
      g.rect(0, 0, Lmm, 14, { c: 'c2', fill: 'c2', fo: 0.12, nostroke: true, layer: 'under' }); g.text(Lmm * 0.3, 0.7, T('coffee', 'コーヒー'), { small: true, anchor: 'middle' }); g.text(-2, 0.7, T('water', '水'), { small: true, anchor: 'middle' }); g.text(Lmm + 2.5, 0.7, T('cup', 'カップ'), { small: true, anchor: 'middle' });
      g.line([[-4, v.bar], [0, v.bar], [Lmm, 0], [16, 0]], { c: 'c1', w: 2.8 });
      g.handle(-2, v.bar, { c: 'hl', axis: 'y', bounds: [-4, 16, 3, 12], label: T('pump pressure', 'ポンプの圧力'), onDrag: (x, y) => ctx.set('bar', clamp(Math.round(y * 2) / 2, 3, 12)) });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('cold water; pressure of the water', '冷たい水、水の圧力') }, { c: 'c2', label: T('hot water; the puck', '熱い湯、粉の層') }]);
      ctx.readout([
        { k: T('pressure gradient in the puck', '粉の層の中の圧力勾配'), v: tx`\(${fmt(v.bar / Lmm, 2)}\ \mathrm{bar/mm}\)` },
        { k: T('flow into the cup', 'カップへの流量'), v: tx`\(${fmt(q, 2)}\ \mathrm{mL/s}\)`, tone: 'key' },
        { k: T('speed of the water between the grains', '粒の間を流れる水の速さ'), v: tx`\(${fmt(ps * 1000, 1)}\ \mathrm{mm/s}\)` },
        { k: T('time each drop spends in the coffee', '水滴がコーヒーの中にいる時間'), v: tx`\(${fmt(depth(dose) / ps, 1)}\ \mathrm{s}\)` },
        { k: T('heater power to keep up with the flow', '流量に見合うヒーターの電力'), v: tx`\(${fmt(heatPower(q, v.temp), 0)}\ \mathrm{W}\)`, tone: 'good' },
        { k: T('force on the puck', '粉の層にかかる力'), v: tx`\(${fmt((v.bar * 1e5 * AREA) / 9.81, 0)}\ \mathrm{kg}\)` },
      ], T('Hotter water is thinner: at 93 °C its viscosity is a third of what it is from the tap, so the same puck passes three times the flow it would cold.', '熱い水ほどさらさらしています。93 °C での粘度は水道水の 3 分の 1 なので、同じ粉の層でも、冷たい水の 3 倍の流量が通ります。'));
      const phone = (ctx.host.clientWidth || 900) < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 1 : 0.94, maxH: 580, camera: [8.4, -6.4, 4.0], target: [0.0, -0.28, 1.5], fov: phone ? 26 : 25, shadows: true, maxPolar: 1.6,
        label: T('3D espresso machine with its case cut open. Drag to rotate.', 'ケースを切り開いたエスプレッソマシンの 3D 表示。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; st.mc = buildMachine(S); st.t = 14; const lab = (en, ja, p, to, al) => S.label(T(en, ja), p, { small: true, to, align: al ?? 'middle' });
          lab('tank', 'タンク', [1.2, 2.1, 2.2], [1.06, 1.4, 1.7]); lab('pump', 'ポンプ', [1.35, 0.75, 0.05], [0.72, 0.5, 0.75]); lab('boiler', 'ボイラー', [0.0, 0.35, 3.12], [0.0, 0.62, 2.5]); lab('group head', 'グループヘッド', [0, -1.75, 2.75], [0.05, -1.2, 2.33]); lab('puck', '粉の層', [0, -1.75, 1.3], [0.2, -0.87, 1.83]); lab('valve', '弁', [0.22, -0.42, 1.3], [0.56, -0.19, 1.06]);
          st.draw = (dt) => { st.t += dt; st.mc.draw(st.t, st.q); };
          S.animate((dt) => { if (S.reduced()) return false; st.draw(Math.min(0.05, dt || 0.016)); return true; });
        },
        update(S) { st.draw(0); S.invalidate(); },
        fallback() { st.flat = true; st.v3.replaceChildren(); const f2 = L.fig(st.v3, { x: [-4, 34], y: [-2, 36], equal: true, maxH: 320, axes: false, grid: false }); f2.rect(0, 1, 30, 33, { c: 'ink', fill: 'grid', fo: 0.3, w: 1.6 }); f2.rect(20, 6, 7, 24, { c: 'c1', fill: 'c1', fo: 0.25 }); f2.rect(8, 10, 9, 13, { c: 'c2', fill: 'c2', fo: 0.3 }); f2.rect(-3, 17, 7, 3, { c: 'ink', fill: 'ink', fo: 0.6 }); f2.line([[23, 6], [23, 3], [12, 3], [12, 10]], { c: 'c1', w: 2 }); f2.line([[12, 23], [12, 28], [0, 28], [0, 20]], { c: 'c1', w: 2 }); },
      });
    },
  };

  /* ================= 3. pump, puck and valve ================= */
  D['pump-and-valve'] = {
    render(ctx, v) {
      const R = resistance(v.d, 18), op = operate(R, v.opv), t = 36 / op.q, e = ey(v.d, t);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Pressure against flow. The pump (blue) delivers less the harder it has to push; the puck (red) passes more the harder it is pushed. Left alone they would settle where the lines cross, at \(${fmt(op.pFree, 1)}\) bar. The over-pressure valve opens at its setting (dashed) and sends the surplus back to the tank, so the puck sees no more than that. Drag the gold point.`, tx`圧力を流量に対して描いています。ポンプ（青）は、強く押さなければならないほど流量が減ります。粉の層（赤）は、強く押されるほど多く流します。何もしなければ、二つの線が交わる \(${fmt(op.pFree, 1)}\) bar に落ち着きます。過圧弁は設定値（破線）で開いて余分な水をタンクへ戻すので、粉の層にはそれ以上の圧力がかかりません。金色の点をドラッグしてください。`));
      const a = L.fig(c1, { x: [0, 11], y: [0, 18.5], aspect: 0.7, maxH: 350, xlabel: T('flow (mL/s)', '流量（mL/s）'), ylabel: T('pressure (bar)', '圧力（bar）') });
      a.line([[0, PMAX], [QMAX, 0]], { c: 'c1', w: 2.6 }); a.line([[0, 0], [20 / R, 20]], { c: 'c2', w: 2.6 }); a.hline(v.opv, { c: 'muted', dash: '5 4' });
      if (op.open) { a.seg([op.q, op.p], [op.pump, op.p], { c: 'c3', w: 4 }); a.dot(op.pump, op.p, { c: 'c1', r: 4.5 }); }
      a.handle(op.q, op.p, { c: 'hl', axis: 'y', bounds: [0, 11, 6, 15], label: T('valve setting', '弁の設定値'), onDrag: (x, y) => ctx.set('opv', clamp(Math.round(y * 2) / 2, 6, 15)) });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Pressure at the puck against grain size, with the valve (blue) and without it (gray). A fine grind chokes the flow and an unregulated pump climbs toward its limit of \(${PMAX}\) bar; a coarse grind lets the water through so easily that the pump cannot reach the setting at all.`, tx`粉の層にかかる圧力を、粒の大きさに対して、弁がある場合（青）とない場合（灰色）について描いています。細かく挽くと流れが詰まり、調圧のないポンプは上限の \(${PMAX}\) bar に向かって上がります。粗く挽くと水が簡単に通り抜け、ポンプは設定値に届きません。`));
      const b = L.fig(c2, { x: [200, 600], y: [0, 18.5], aspect: 0.7, maxH: 350, xlabel: T('grain size (micrometers)', '粒の大きさ（マイクロメートル）'), ylabel: T('pressure at the puck (bar)', '粉の層にかかる圧力（bar）') });
      b.line(L.sample(200, 600, 80, (d) => operate(resistance(d, 18), 99).p), { c: 'muted', w: 1.6 }); b.line(L.sample(200, 600, 80, (d) => operate(resistance(d, 18), v.opv).p), { c: 'c1', w: 2.8 }); b.dot(v.d, op.p, { c: 'hl', r: 6 });
      L.legend(ctx.host, [{ c: 'c1', label: T('pump; pressure with the valve', 'ポンプ、弁がある場合の圧力') }, { c: 'c2', label: T('puck', '粉の層') }, { c: 'c3', label: T('returned to the tank', 'タンクへ戻る分') }, { c: 'muted', label: T('valve setting; no valve', '弁の設定値、弁がない場合') }]);
      ctx.readout([
        { k: T('resistance of the puck', '粉の層の抵抗'), v: tx`\(${fmt(R, 1)}\ \mathrm{bar\ per\ mL/s}\)` },
        { k: T('pressure at the puck', '粉の層にかかる圧力'), v: tx`\(${fmt(op.p, 1)}\ \mathrm{bar}\)`, tone: 'key' },
        { k: T('through the puck, back to the tank', '粉の層を通る分、タンクへ戻る分'), v: tx`\(${fmt(op.q, 2)},\ ${fmt(op.bypass, 2)}\ \mathrm{mL/s}\)` },
        { k: T('time for 36 g, extracted', '36 g までの時間、抽出された割合'), v: tx`\(${fmt(t, 0)}\ \mathrm{s},\ ${fmt(100 * e, 1)}\ \%\)`, tone: e < 0.18 || e > 0.22 ? 'warn' : 'good' },
      ], T(op.open ? 'The valve is open and holding the pressure. Most of what the pump moves never reaches the coffee.' : 'The valve is shut: the puck is too open for the pump to reach the setting, and the shot runs at whatever pressure the two agree on.', op.open ? '弁は開いて圧力を保っています。ポンプが送る水の大半は、コーヒーに届きません。' : '弁は閉じています。粉の層が粗すぎてポンプが設定値に届かず、抽出は両者がつり合う圧力で進みます。'));
    },
  };
})();
