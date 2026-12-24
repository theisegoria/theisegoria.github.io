'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, G = 9.80665, clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * Water boils when its vapour pressure equals the pressure on it. Vapour pressure from the Antoine equation
   * (mmHg, deg C): log10 p = 8.07131 - 1730.63/(233.426 + T) below 100 C and 8.14019 - 1810.94/(244.485 + T) above.
   * Air pressure with height: p = 101.325 (1 - 2.25577e-5 h)^5.25588 kPa.
   * A weight of mass m on a vent of bore d lifts when gauge pressure x area = m g.
   * Cooking reactions are taken to double in rate for every 10 K (Q10 = 2).
   * Warm-up: all the heat goes into water and pot until the regulated temperature; after that it boils water away
   * at P / h_fg.
   */
  const KPA = 0.1333224;
  const pvap = (Tc) => KPA * 10 ** (Tc < 100 ? 8.07131 - 1730.63 / (233.426 + Tc) : 8.14019 - 1810.94 / (244.485 + Tc));      // kPa
  function tboil(p) { let a = 0, b = 250; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (pvap(m) < p) a = m; else b = m; } return (a + b) / 2; }
  const pAir = (h) => 101.325 * (1 - 2.25577e-5 * h) ** 5.25588;
  const speed = (Tc) => 2 ** ((Tc - 100) / 10);
  const valveP = (grams, boreMm) => ((grams / 1000) * G) / (PI * (boreMm / 2000) ** 2) / 1000;                                   // kPa gauge
  const lidForce = (pg, diaM = 0.22) => pg * 1000 * PI * (diaM / 2) ** 2;                                                         // N
  const HFG = 2.2e6, CW = 4186, CPOT = 900;
  function warmup(kg, watts, pg, hAlt = 0, potKg = 1.5, T0 = 20) { const Treg = tboil(pAir(hAlt) + pg), C = kg * CW + potKg * CPOT, t1 = (C * (Treg - T0)) / watts, t100 = (C * (Math.min(Treg, tboil(pAir(hAlt))) - T0)) / watts; return { Treg, t1, t100, C, steam: watts / HFG, at: (t) => (t < t1 ? T0 + (watts * t) / C : Treg) }; }
  function cooked(kg, watts, pg, tEnd, hAlt = 0) { const w = warmup(kg, watts, pg, hAlt); let s = 0; const n = 600; for (let i = 0; i < n; i++) s += speed(w.at(((i + 0.5) / n) * tEnd)) * (tEnd / n); return s; }      // seconds of boiling-at-100 equivalent
  const M = { pvap, tboil, pAir, speed, valveP, lidForce, warmup, cooked, HFG, CW, G };
  (window.LabModels = window.LabModels || {})['pressure-cookers'] = M;

  /* ================= 1. boiling point against pressure ================= */
  D['boiling-pressure'] = {
    render(ctx, v) {
      const pa = pAir(v.h), pg = v.pg, p = pa + pg, Tb = tboil(p), Topen = tboil(pa);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The pressure at which water and its vapor can exist together at each temperature. Below the curve water boils away; above it steam condenses. An open pot sits at the pressure of the air (dashed, here at \(${fmt(v.h, 0)}\) m), so its water cannot get hotter than where that line meets the curve. A sealed pot moves up the curve. Drag the gold point.`, tx`各温度で、水とその蒸気が共存できる圧力です。曲線より下では水は沸騰して蒸発し、上では蒸気が凝縮します。ふたのない鍋は大気圧（破線、ここでは高度 \(${fmt(v.h, 0)}\) m）にあるので、水の温度は、その線が曲線と交わる点より高くなれません。密閉した鍋は、曲線に沿って上へ移ります。金色の点をドラッグしてください。`));
      const a = L.fig(c1, { x: [60, 135], y: [0, 320], aspect: 0.7, maxH: 350, xlabel: T('temperature (°C)', '温度（°C）'), ylabel: T('absolute pressure (kPa)', '絶対圧（kPa）') });
      const cv = L.sample(60, 135, 150, (t) => pvap(t)); a.area(cv, { c: 'c1', fo: 0.1, base: 0 }); a.line(cv, { c: 'c1', w: 2.8 }); a.hline(pa, { c: 'muted', dash: '5 4' });
      a.text(64, 250, T('liquid', '液体'), { small: true, anchor: 'start' }); a.text(128, 40, T('vapor', '蒸気'), { small: true, anchor: 'end' }); a.dot(Topen, pa, { c: 'c2', r: 5 });
      a.handle(Tb, p, { c: 'hl', axis: 'y', bounds: [60, 135, pa, pa + 150], label: T('pressure in the pot', '鍋の中の圧力'), onDrag: (x, y) => ctx.set('pg', clamp(Math.round((y - pa) / 5) * 5, 0, 150)) });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`How much faster food cooks than in water at 100 °C, taking the usual rule that the reactions double in speed for every 10 degrees. The same curve read downwards is why cooking is slow on a mountain: the dots mark an open pot at sea level, at 3000 m and on the summit of Everest.`, tx`100 °C の水の中と比べて、食品がどれだけ速く調理されるかを示します。反応の速さは 10 度ごとに 2 倍になるという一般的な目安を使っています。同じ曲線を下向きに読むと、山の上で調理に時間がかかる理由が分かります。点は、海面、標高 3000 m、エベレストの山頂での、ふたのない鍋を表します。`));
      const b = L.fig(c2, { x: [20, 260], y: [0, 7.2], aspect: 0.7, maxH: 350, xlabel: T('absolute pressure (kPa)', '絶対圧（kPa）'), ylabel: T('cooking speed (1 = at 100 °C)', '調理の速さ（1 = 100 °C）') });
      b.line(L.sample(20, 260, 150, (q) => speed(tboil(q))), { c: 'c2', w: 2.8 }); b.hline(1, { c: 'muted', dash: '4 4' });
      [[0, 'sea level', '海面', 8, 15], [3000, '3000 m', '3000 m', 8, 13], [8849, 'Everest', 'エベレスト', -4, -20]].forEach(([h, en, ja, dx, dy]) => { const y = speed(tboil(pAir(h))); b.dot(pAir(h), y, { c: 'c3', r: 4.5 }); b.text(pAir(h), y, T(en, ja), { small: true, anchor: 'start', dx, dy }); }); b.dot(p, speed(Tb), { c: 'hl', r: 6 });
      L.legend(ctx.host, [{ c: 'c1', label: T('boiling curve', '沸騰曲線') }, { c: 'muted', dash: true, label: T('air pressure', '大気圧') }, { c: 'c2', label: T('open pot here; cooking speed', 'ここでのふたのない鍋、調理の速さ') }, { c: 'c3', kind: 'dot', label: T('open pots at three heights', '三つの高度でのふたのない鍋') }]);
      ctx.readout([
        { k: T('air pressure, open pot boils at', '大気圧、ふたのない鍋の沸点'), v: tx`\(${fmt(pa, 1)}\ \mathrm{kPa},\ ${fmt(Topen, 1)}\ ^\circ\mathrm{C}\)` },
        { k: T('pressure in the sealed pot', '密閉した鍋の中の圧力'), v: tx`\(${fmt(p, 0)}\ \mathrm{kPa}\ (${fmt(p / 101.325, 2)}\ \mathrm{atm})\)` },
        { k: T('water in it boils at', 'その中の水の沸点'), v: tx`\(${fmt(Tb, 1)}\ ^\circ\mathrm{C}\)`, tone: 'key' },
        { k: T('cooking speed against the open pot here', 'ここでのふたのない鍋と比べた調理の速さ'), v: tx`\(\times${fmt(speed(Tb) / speed(Topen), 1)}\)`, tone: 'good' },
        { k: T('a 60 minute simmer becomes', '60 分の煮込みにかかる時間'), v: tx`\(${fmt((60 * speed(Topen)) / speed(Tb), 0)}\ \mathrm{min}\)` },
      ], T('The extra temperature is the whole point. Boiling water harder in an open pot adds nothing: the surplus heat only makes steam, and the water stays at its boiling point.', '大切なのは、上がった温度だけです。ふたのない鍋で火を強めても、何も変わりません。余分な熱は蒸気を作るだけで、水は沸点にとどまります。'));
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

  /* ================= 2. the cooker and its weighted valve (3D) ================= */
  const MAG = 4;                                                                                   // the detail of the valve is drawn this many times larger
  // the weight: a steel body on a cone; its outline [r, z] in units of 100 mm grows with s until its mass is right
  const weightLine = (s) => [[0, -0.02], [0.032, 0.02], [0.056, 0.02, 0.006], [0.056, -0.055], [0.112 * s, -0.055, 0.008], [0.112 * s, 0.02 + 0.1 * s, 0.03 * s], [0.07 * s, 0.02 + 0.17 * s, 0.02 * s], [0, 0.02 + 0.17 * s]];
  const weightMass = (s) => { const p = weightLine(s); let v = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; v += (PI / 3) * (b[1] - a[1]) * (a[0] ** 2 + a[0] * b[0] + b[0] ** 2); }); return Math.abs(v) * 1000 * 7.85; };       // grams
  const weightSize = (grams) => { let a = 0.55, b = 2; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (weightMass(m) < grams) a = m; else b = m; } return (a + b) / 2; };
  // how far the weight rides above its seat (mm): the ring of open area passes the steam made by the ring at w watts.
  // Saturated steam through an orifice (Napier's rule, choked), scaled down when the pressure ratio is too small to choke.
  const CONE = Math.atan(0.8), CDV = 0.8;
  function valveLift(w, pg, boreMm) { const p1 = 101325 + pg * 1000, k = 1.13, pr = Math.max(101325 / p1, (2 / (k + 1)) ** (k / (k - 1))), f = (x) => Math.sqrt(x ** (2 / k) - x ** ((k + 1) / k)), flux = CDV * 0.00146 * p1 * (f(pr) / f((2 / (k + 1)) ** (k / (k - 1)))); return ((w / HFG / flux) * 1e6) / (PI * boreMm * Math.sin(CONE)); }
  Object.assign(M, { weightMass, weightSize, valveLift });
  function buildCooker(S) {
    const TH = S.THREE, g = (S.root = new TH.Group()), P = parts(S), CUT = 1.5 * PI, H0 = (200 * PI) / 180;   // 1 unit = 100 mm; H0 is the direction of the long handle
    const steel = S.mat('#cfd3d8', { metal: 1, rough: 0.27, coat: 0 }), steelCut = S.mat('#eceef0', { metal: 0.55, rough: 0.55, coat: 0 }), alu = S.mat('#a9adb3', { metal: 0.8, rough: 0.5, coat: 0 }), black = S.mat('#1c1d20', { rough: 0.48, coat: 0.25 }), rubber = S.mat('#b8452c', { rough: 0.7, coat: 0 });
    const cut = { len: CUT, cut: steelCut, seg: 128 };
    // body: 22 cm pot, 3 mm walls, a thick bonded base and a flanged rim
    P.turn([[0, 0], [1.12, 0, 0.1], [1.12, 1.24, 0.01], [1.19, 1.24, 0.012], [1.19, 1.285, 0.015], [1.088, 1.285, 0.01], [1.088, 0.04, 0.09], [0, 0.04]], steel, cut);
    P.turn([[0, -0.055], [0.99, -0.055, 0.018], [0.99, 0], [0, 0]], alu, { seg: 96 });
    // lid: a shallow dome with a skirt; eight lugs in the skirt hook under the rim, and the gasket fills the joint
    const dome = (r, z0) => z0 + 0.27 * (1 - (r / 1.17) ** 2), RV = 0.041, outer = [], inner = []; for (let i = 0; i <= 26; i++) { const r = RV + ((1.17 - RV) * i) / 26; outer.push([r, dome(r, 1.362)]); if (r < 1.165) inner.push([r, dome(r, 1.332)]); }
    P.turn([...outer, [1.252, 1.345, 0.035], [1.252, 1.19, 0.01], [1.224, 1.19], [1.224, 1.322, 0.02], ...inner.reverse()], steel, cut);
    for (let k = 0; k < 8; k++) { const a = (k * PI) / 4, a0 = k === 0 ? 0 : a - 0.19, a1 = k === 6 ? CUT : a + 0.19; if (k === 7) continue; P.turn([[1.137, 1.196, 0.006], [1.226, 1.196], [1.226, 1.23], [1.137, 1.23, 0.006]], steel, { a0, len: a1 - a0, cut: steelCut, seg: 14 }); }
    P.turn([[1.1, 1.287, 0.006], [1.2, 1.287, 0.006], [1.2, 1.318, 0.006], [1.1, 1.346, 0.006]], rubber, { len: CUT, seg: 128 });
    // safety plug in the lid, and the two long handles that line up when the lid is locked
    { const r = 0.55, a = (222 * PI) / 180, z = dome(r, 1.362); P.turn([[0, -0.05], [0.055, -0.05, 0.01], [0.055, 0.02], [0.078, 0.02, 0.008], [0.078, 0.042, 0.012], [0, 0.05]], rubber, { at: [r * Math.cos(a), r * Math.sin(a), z], dir: [0.2 * Math.cos(a), 0.2 * Math.sin(a), 1], seg: 36 }); }
    const ux = Math.cos(H0), uy = Math.sin(H0), grip = (z0, z1, w0) => { const sw = S.sweep((u) => [(1.24 + 1.42 * u) * ux, (1.24 + 1.42 * u) * uy, z0 + (z1 - z0) * u], (u) => { const e = Math.min(1, Math.min(u, 1 - u) / 0.035), q0 = Math.sqrt(Math.max(0.02, 1 - (1 - e) ** 2)), a = (w0 + 0.035 * Math.sin(PI * Math.min(1, u * 1.15)) ** 2) * q0, b = 0.062 * (0.6 + 0.4 * q0); return Array.from({ length: 36 }, (_, j) => { const q = (j / 36) * TAU, c = Math.cos(q), s = Math.sin(q); return [b * Math.sign(s) * Math.abs(s) ** 0.62, a * Math.sign(c) * Math.abs(c) ** 0.62]; }); }, { add: false, caps: true, n: 72, up: [0, 0, 1] }); P.add(sw.geometry, black); };
    grip(1.1, 1.06, 0.12); grip(1.315, 1.27, 0.12);
    for (const [z, h] of [[1.1, 0.07], [1.32, 0.05]]) P.block(0.2, 0.16, h, 0.012, steel, { at: [1.2 * ux, 1.2 * uy, z], rot: [0, 0, H0] });
    { const a = H0 - PI, c = Math.cos(a), s = Math.sin(a), q = (r, y, rad) => [r * c - y * s, r * s + y * c, 1.08, rad]; P.pipe([q(1.1, -0.3), q(1.43, -0.27, 0.16), q(1.43, 0.27, 0.16), q(1.1, 0.3)], 0.062, black, { radial: 18 }); }
    // the ring of the cooker underneath
    const ringM = S.mat('#3a3230', { rough: 0.6, coat: 0 }); ringM.emissive.set('#ff4a14'); { const c = new TH.Curve(); c.getPoint = (t, v = new TH.Vector3()) => { const a = t * TAU * 4, r = 0.3 + 0.72 * t; return v.set(r * Math.cos(a), r * Math.sin(a), -0.1); }; P.pipe(c, 0.042, ringM, { seg: 320, radial: 10 }); }
    // a stew: carrot, potato and beef in water, all clear of each other and of the cut
    const carrot = S.mat('#dd7422', { rough: 0.55, coat: 0.25 }), core = S.mat('#f2a64a', { rough: 0.6, coat: 0.2 }), potato = S.mat('#ecd592', { rough: 0.7, coat: 0.1 }), beef = S.mat('#7c4630', { rough: 0.75, coat: 0.15 }), bean = S.mat('#4e8a34', { rough: 0.5, coat: 0.3 });
    const chunk = (r, a, z, yaw, l = 0.34, r1 = 0.1, r2 = 0.08) => { a *= PI / 180; yaw *= PI / 180; const d = [Math.cos(yaw), Math.sin(yaw), 0], c = [r * Math.cos(a) - (d[0] * l) / 2, r * Math.sin(a) - (d[1] * l) / 2, z]; P.turn([[0, 0], [r1, 0, 0.012], [r2, l, 0.012], [0, l]], carrot, { at: c, dir: d, seg: 28 }); for (const [q, rr, sg] of [[-0.0015, r1, -1], [l + 0.0015, r2, 1]]) P.add(new TH.CircleGeometry(rr * 0.52, 24), core, { at: [c[0] + d[0] * q, c[1] + d[1] * q, z], dir: [sg * d[0], sg * d[1], 0] }); };
    const cube = (r, a, z, yaw, s, m, tilt = 0) => { a *= PI / 180; P.block(s, s * 0.92, s * 0.8, s * 0.17, m, { at: [r * Math.cos(a), r * Math.sin(a), z], rot: [tilt, 0, (yaw * PI) / 180], k: 3 }); };
    for (const q of [[0.86, 14, 0.142, 100], [0.86, 92, 0.142, 5, 0.38], [0.86, 168, 0.142, 75], [0.84, 246, 0.142, 158, 0.36], [0.42, 200, 0.142, 120, 0.3], [0.5, 60, 0.42, 20, 0.36], [0.72, 215, 0.44, 35, 0.34]]) chunk(...q);
    for (const q of [[0.84, 53, 0.165, 40, 0.3], [0.86, 130, 0.165, 10, 0.31], [0.84, 207, 0.17, 65, 0.31], [0.43, 33, 0.16, 15, 0.3], [0.62, 158, 0.43, 50, 0.29, 0.12], [0.78, 24, 0.4, 70, 0.28, -0.1]]) cube(...q.slice(0, 5), potato, q[5]);
    for (const q of [[0.42, 112, 0.17, 25, 0.32], [0.36, 268 - 32, 0.42, 50, 0.27, 0.15], [0.78, 108, 0.42, 80, 0.29, 0.1]]) cube(...q.slice(0, 5), beef, q[5]);
    for (const [x, y, yaw, z] of [[-0.05, 0.42, 65, 0.55], [-0.42, -0.42, 20, 0.6], [0.42, 0.62, 150, 0.56], [-0.72, 0.1, 100, 0.56]]) { const a = (yaw * PI) / 180, c = Math.cos(a), s = Math.sin(a); P.pipe([[x - 0.24 * c, y - 0.24 * s, z - 0.03], [x - 0.02 * s, y + 0.02 * c, z, 0.3], [x + 0.24 * c, y + 0.24 * s, z - 0.02]], 0.03, bean, { seg: 24, radial: 10 }); for (const k of [-1, 1]) P.add(new TH.SphereGeometry(0.03, 12, 8), bean, { at: [x + k * 0.24 * c, y + k * 0.24 * s, z - (k < 0 ? 0.03 : 0.02)] }); }
    const LEVEL = 0.6, water = S.mat('#7db9de', { rough: 0.08, coat: 1, opacity: 0.34, side: TH.FrontSide }); P.turn([[0, 0.042], [1.086, 0.042, 0.088], [1.086, LEVEL], [0, LEVEL]], water, { len: CUT, seg: 128 });
    // the valve, built once at life size and once magnified: vent pipe (bore to scale) and the weight with its cone
    const brass = S.mat('#c9a052', { metal: 1, rough: 0.28, coat: 0 }), brassCut = S.mat('#ecd193', { metal: 0.6, rough: 0.5, coat: 0 }), iron = S.mat('#5a5f67', { metal: 0.9, rough: 0.34, coat: 0.2 }), ironCut = S.mat('#b9bec5', { metal: 0.6, rough: 0.5, coat: 0 });
    const ZL = dome(0, 1.362), PIPE = 0.15, valves = [], D = [0.98, 0.78, 2.5];
    const mkValve = (base, k) => { const top = new TH.Group(), stem = new TH.Group(), wt = new TH.Group(); top.position.set(...base); top.scale.setScalar(k); top.add(stem, wt); wt.rotation.order = 'ZXY'; g.add(top); S.root = wt;
      if (k > 1) { S.root = top; P.turn([[0.041, -0.03], [0.175, -0.034], [0.175, -0.004], [0.041, 0]], steel, { len: CUT, cut: steelCut, seg: 60 }); } P.flush(); S.root = g; const V = { top, stem, wt, k }; valves.push(V); return V; };
    mkValve([0, 0, ZL], 1); mkValve(D, MAG); P.flush();
    const pipes = {}, setValve = (dmm, grams) => {
      const b = dmm / 200; for (const V of valves) { V.kids ??= {}; if (!V.kids[dmm]) { const q = new TH.Group(); S.root = q; P.turn([[b, -0.075], [0.075, -0.075, 0.008], [0.075, -0.034], [0.04, -0.034], [0.04, 0], [0.075, 0], [0.075, 0.035, 0.008], [0.04, 0.035], [0.04, PIPE, 0.006], [b, PIPE]], brass, { len: CUT, cut: brassCut, seg: V.k > 1 ? 60 : 36 }); P.flush(); S.root = g; V.stem.add(q); V.kids[dmm] = q; } for (const k in V.kids) V.kids[k].visible = +k === dmm; }
      st.rest = PIPE + 0.02 - b / 0.8; if (st.grams === grams) return; st.grams = grams; const s = (st.s = weightSize(grams)); for (const V of valves) { for (const m of [...V.wt.children]) { m.geometry.dispose(); V.wt.remove(m); } S.root = V.wt; P.turn(weightLine(s), iron, { len: CUT, cut: ironCut, seg: V.k > 1 ? 72 : 48 }); P.flush(); V.wt.children.forEach((m) => { m.castShadow = false; }); } S.root = g; };
    const st = { rest: PIPE, s: 1 };
    // projection lines from the valve to its detail
    S.lines([[[0.09, 0.075, ZL + 0.3], [D[0] - 0.36, D[1] - 0.3, D[2] + 1.24]], [[0.09, 0.075, ZL - 0.01], [D[0] - 0.5, D[1] - 0.42, D[2] - 0.12]]], { c: 'muted', opacity: 0.55, w: 1.1 });
    // steam: soft puffs in five age bands, each band fainter than the one before
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; { const q = cv.getContext('2d'), gr = q.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); }
    const puffT = new TH.CanvasTexture(cv), BAND = 5, NB = 20, puffG = new TH.PlaneGeometry(1, 1), puffs = Array.from({ length: BAND }, (_, i) => { const m = new TH.InstancedMesh(puffG, new TH.MeshBasicMaterial({ map: puffT, color: S.dark ? '#dbe5ee' : '#a9b8c5', transparent: true, opacity: [0.34, 0.27, 0.19, 0.11, 0.045][i], depthWrite: false }), 2 * NB); m.frustumCulled = false; m.userData.noOcclude = true; g.add(m); return m; });
    // bubbles in the water
    const NBUB = 54, bub = new TH.InstancedMesh(new TH.SphereGeometry(1, 12, 8), S.mat('#eaf5fb', { rough: 0.1, coat: 1, opacity: 0.75 }), NBUB); bub.frustumCulled = false; g.add(bub);
    const Mx = new TH.Matrix4(), Q = new TH.Quaternion(), pV = new TH.Vector3(), sV = new TH.Vector3(), fr = (x) => x - Math.floor(x);
    S.add(g);
    const setHeat = (w) => { ringM.emissiveIntensity = 0.25 + 0.9 * ((w - 500) / 2000); };
    const draw = (t, w, liftMm) => {
      const lift = (liftMm / 100) * (1 + 0.28 * Math.sin(t * 17) + 0.14 * Math.sin(t * 31 + 1)), th = t * 2.1, tilt = 0.035 + 0.012 * Math.sin(t * 5.3); for (const V of valves) { V.wt.position.z = st.rest + lift; V.wt.rotation.set(tilt * Math.cos(th * 3), tilt * Math.sin(th * 3), 0); }
      const strength = Math.sqrt(w / 1500), n = Array(BAND).fill(0); Q.copy(S.camera.quaternion);
      valves.forEach((V, vi) => { const k = vi ? 2.6 : 1.15, z0 = V.top.position.z + (st.rest - 0.04) * V.k, r0 = 0.1 * st.s * V.k; for (let i = 0; i < NB * 2.5; i++) { const u = fr(t * (0.75 + 0.2 * fr(i * 0.755)) + i * 0.8191725), a = TAU * fr(i * 0.6180339) + 0.3 * Math.sin(t + i), b = Math.min(BAND - 1, Math.floor(u * BAND)); if (n[b] >= 2 * NB) continue; const r = r0 + k * strength * (vi ? 0.13 : 0.2) * (1 - Math.exp(-3 * u)), z = z0 + k * strength * (vi ? 0.3 : 0.62) * u ** 1.5; pV.set(V.top.position.x + r * Math.cos(a), V.top.position.y + r * Math.sin(a), z); sV.setScalar(k * strength * (0.05 + 0.24 * u)); puffs[b].setMatrixAt(n[b]++, Mx.compose(pV, Q, sV)); } });
      puffs.forEach((m, i) => { m.count = n[i]; m.instanceMatrix.needsUpdate = true; });
      for (let i = 0; i < NBUB; i++) { const u = fr(t * (0.8 + 0.5 * fr(i * 0.317)) * strength + i * 0.6710436), rr = 1.02 * Math.sqrt(fr(i * 0.5497005)), a = 0.03 + (CUT - 0.06) * fr(i * 0.8191725), r = 0.008 + 0.012 * fr(i * 0.273) + 0.008 * u; pV.set(rr * Math.cos(a) + 0.02 * Math.sin(9 * u + i), rr * Math.sin(a) + 0.02 * Math.cos(8 * u + i), 0.06 + (LEVEL - 0.07) * u); bub.setMatrixAt(i, Mx.compose(pV, Q.identity(), sV.setScalar(r))); } bub.instanceMatrix.needsUpdate = true;
    };
    return { g, setValve, setHeat, draw, D };
  }
  D['weighted-valve'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
      if (!st.frame || !st.frame.isConnected) { ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); const row = L.h('div', 'lab-row is-wide', st.frame); st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row); st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1); st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2); st.leg = L.h('div', '', st.frame); }
      const pg = valveP(v.m, v.d), Tb = tboil(101.325 + pg), F = lidForce(pg), steam = v.w / HFG, lift = valveLift(v.w, pg, v.d); st.v = v; st.lift = lift;
      L.setText(st.cap1, T(tx`A pressure cooker with one quarter cut away, and its valve again, four times larger. Lugs in the lid hook under the rim of the pot, and a rubber ring seals the joint. The only way out for steam is a narrow pipe in the lid, and a \(${v.m}\) g weight sits on top of it. When the steam pushes up harder than gravity pulls down, the weight lifts and rocks, riding about \(${fmt(lift, 1)}\) mm above the pipe, steam escapes, and the pressure can rise no further.`, tx`4 分の 1 を切り取った圧力鍋と、その弁を 4 倍に拡大した図です。ふたの爪が鍋の縁の下に掛かり、ゴムの輪が継ぎ目を密閉します。蒸気の出口は、ふたにある細い管だけで、その上に \(${v.m}\) g のおもりが載っています。蒸気が押し上げる力が重力を超えると、おもりが管から約 \(${fmt(lift, 1)}\) mm 浮いて揺れ、蒸気が逃げて、圧力はそれ以上上がりません。`));
      L.setText(st.cap2, T(tx`The pressure a weight holds against its mass, for four bores of pipe. The force of the steam is pressure times the area of the bore, so a narrow pipe needs only a small weight. Drag the gold point.`, tx`おもりが保つ圧力を、その質量に対して、管の内径四通りについて描いています。蒸気の力は圧力に管の断面積を掛けたものなので、細い管なら小さなおもりで足ります。金色の点をドラッグしてください。`));
      st.g2.replaceChildren();
      const g = L.fig(st.g2, { x: [20, 120], y: [0, 260], aspect: 0.8, maxH: 400, xlabel: T('mass of the weight (g)', 'おもりの質量（g）'), ylabel: T('pressure above the air outside (kPa)', '外気より高い圧力（kPa）') });
      g.rect(20, 55, 100, 55, { c: 'c3', fill: 'c3', fo: 0.12, nostroke: true, layer: 'under' }); g.text(118, 60, T('usual range', '普通の範囲'), { small: true, anchor: 'end' });
      [2.5, 3, 3.5, 4].forEach((d) => { const on = Math.abs(d - v.d) < 0.1, m1 = d < 2.6 ? 104 : 118; g.line(L.sample(20, 120, 20, (m) => valveP(m, d)), { c: on ? 'c1' : 'muted', w: on ? 2.8 : 1.4 }); g.text(m1, valveP(m1, d), `${d} mm`, { small: true, anchor: 'end', dy: -7, dx: -4, c: on ? 'c1' : 'muted' }); });
      g.handle(v.m, Math.min(258, pg), { c: 'hl', axis: 'x', bounds: [20, 120, 0, 260], label: T('mass of the weight', 'おもりの質量'), onDrag: (x) => ctx.set('m', clamp(Math.round(x), 20, 120)) });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('this bore', 'この内径') }, { c: 'muted', label: T('the other bores', 'ほかの内径') }]);
      ctx.readout([
        { k: T('pressure the weight holds', 'おもりが保つ圧力'), v: tx`\(${fmt(pg, 0)}\ \mathrm{kPa}\ (${fmt(pg / 6.895, 1)}\ \mathrm{psi})\)`, tone: 'key' },
        { k: T('water boils at', '水の沸点'), v: tx`\(${fmt(Tb, 1)}\ ^\circ\mathrm{C}\)` },
        { k: T('force trying to lift the lid', 'ふたを持ち上げようとする力'), v: tx`\(${fmt(F / 1000, 1)}\ \mathrm{kN}\ (${fmt(F / G, 0)}\ \mathrm{kg})\)`, tone: 'warn' },
        { k: T('steam vented once it is up to pressure', '圧力が上がった後に逃げる蒸気'), v: tx`\(${fmt(steam * 60000, 0)}\ \mathrm{g/min}\)` },
        { k: T('half a liter of water lasts', '0.5 リットルの水がもつ時間'), v: tx`\(${fmt(0.5 / steam / 60, 0)}\ \mathrm{min}\)`, tone: 0.5 / steam / 60 < 15 ? 'warn' : undefined },
      ], T('Once the weight is rocking, turning the heat up makes nothing hotter: it only boils the water away faster. The rubber plug beside the vent is a second way out, pushed out if the pipe ever blocks.', 'おもりが揺れ始めたら、火を強めても温度は上がりません。水が速く蒸発するだけです。蒸気口のそばのゴムの栓は第二の出口で、管が詰まったときに押し出されます。'));
      const phone = (ctx.host.clientWidth || 900) < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.98, maxH: 580, camera: [6.2, -8.2, 5.0], target: [-0.12, 0.02, 1.8], fov: phone ? 28 : 27, shadows: true, maxPolar: 1.62,
        label: T('3D cutaway of a pressure cooker and its valve. Drag to rotate.', '圧力鍋とその弁の 3D 断面。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; st.ck = buildCooker(S); st.t = 0.35; const lab = (en, ja, p, to, al) => S.label(T(en, ja), p, { small: true, to, align: al ?? 'middle' }), D3 = st.ck.D;
          lab('gasket', 'パッキン', [1.5, 1.05, 0.55], [1.15, -0.002, 1.315]); lab('safety plug', '安全栓', [-1.3, -0.75, 2.3], [-0.41, -0.37, 1.64]); lab('water', '水', [1.45, 1.0, 0.1], [0.98, -0.002, 0.4]); lab('weight', 'おもり', [D3[0] - 0.95, D3[1] - 0.72, D3[2] + 1.35], [D3[0] - 0.05, D3[1] - 0.36, D3[2] + 1.05]); lab('vent pipe', '蒸気口の管', [D3[0] - 0.95, D3[1] - 0.72, D3[2] + 0.62], [D3[0] - 0.01, D3[1] - 0.13, D3[2] + 0.33]);
          st.draw = (dt) => { st.t += dt; st.ck.draw(st.t, st.v.w, st.lift); };
          S.animate((dt) => { if (S.reduced()) return false; st.draw(Math.min(0.05, dt || 0.016)); return true; });
        },
        update(S) { st.ck.setValve(st.v.d, st.v.m); st.ck.setHeat(st.v.w); st.draw(0); S.invalidate(); },
        fallback() { st.flat = true; st.v3.replaceChildren(); const f2 = L.fig(st.v3, { x: [-16, 16], y: [-2, 24], equal: true, maxH: 320, axes: false, grid: false }); f2.poly([[-11.2, 0], [11.2, 0], [11.2, 13.7], [-11.2, 13.7]], { c: 'ink', fill: 'grid', fo: 0.4, w: 1.6 }); f2.line(L.sample(-12, 12, 40, (x) => 14 + 2.8 * Math.cos((x / 12) * PI / 2)), { c: 'ink', w: 2 }); f2.rect(-1.2, 18, 2.4, 2.4, { c: 'ink', fill: 'ink', fo: 0.6 }); f2.rect(-0.4, 16.7, 0.8, 1.3, { c: 'c3', fill: 'c3', fo: 0.8, w: 0 }); f2.rect(-11, 0.9, 22, 4.6, { c: 'c1', fill: 'c1', fo: 0.3, w: 0 }); },
      });
    },
  };

  /* ================= 3. coming up to pressure ================= */
  D['cooker-warmup'] = {
    render(ctx, v) {
      const kg = v.kg, W = v.w, pg = v.pg, pc = warmup(kg, W, pg), op = warmup(kg, W, 0), need = v.need * 60, tmax = 3600;
      const done = (pgv) => { let a = 0, b = 4 * 3600; if (cooked(kg, W, pgv, b) < need) return Infinity; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (cooked(kg, W, pgv, m) < need) a = m; else b = m; } return (a + b) / 2; };
      const tp = done(pg), to = done(0);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Temperature of the water against time on a \(${fmt(W, 0)}\) W ring, sealed (blue) and open (red). Both climb together; the open pot stops at 100 °C and the sealed one carries on until its valve lifts. The marks show when a dish that needs \(${v.need}\) minutes at a simmer is done in each.`, tx`\(${fmt(W, 0)}\) W のコンロでの水の温度を、密閉した場合（青）とふたのない場合（赤）について、時間に対して描いています。どちらも同じように上がりますが、ふたのない鍋は 100 °C で止まり、密閉した鍋は弁が開くまで上がり続けます。印は、弱火で \(${v.need}\) 分かかる料理が、それぞれいつ仕上がるかを示します。`));
      const a = L.fig(c1, { x: [0, 80], y: [0, 155], aspect: 0.7, maxH: 350, xlabel: T('time on the heat (minutes)', '加熱時間（分）'), ylabel: T('water temperature (°C)', '水の温度（°C）') });
      a.line(L.sample(0, 80, 240, (t) => op.at(t * 60)), { c: 'c2', w: 2.2 }); a.line(L.sample(0, 80, 240, (t) => pc.at(t * 60)), { c: 'c1', w: 2.8 });
      if (to / 60 <= 80) { a.seg([to / 60, 0], [to / 60, op.Treg], { c: 'c2', w: 1.4, dash: '4 3' }); a.dot(to / 60, op.Treg, { c: 'c2', r: 4.5 }); a.text(to / 60, 6, T('done, open', '仕上がり（ふたなし）'), { small: true, anchor: to / 60 > 45 ? 'end' : 'start', dx: to / 60 > 45 ? -6 : 6 }); } if (tp / 60 <= 80) { a.seg([tp / 60, 0], [tp / 60, pc.Treg], { c: 'c1', w: 1.4, dash: '4 3' }); a.dot(tp / 60, pc.Treg, { c: 'c1', r: 4.5 }); a.text(tp / 60, 20, T('done, sealed', '仕上がり（密閉）'), { small: true, anchor: 'start', dx: 6 }); }
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Total time from cold to done against the pressure the valve is set to, for this dish and this much water. The gain is large at first and then flattens: past about 100 kPa most of the time left is spent heating up, which pressure does nothing to shorten. Drag the gold point.`, tx`この料理とこの水の量で、冷たい状態から仕上がるまでの合計時間を、弁の設定圧力に対して描いています。最初は大きく短縮されますが、やがて頭打ちになります。約 100 kPa を超えると、残りの時間の大半は加熱に費やされ、圧力ではそれを短くできません。金色の点をドラッグしてください。`));
      const b = L.fig(c2, { x: [0, 150], y: [0, Math.min(180, Math.ceil(to / 600) * 10 + 10)], aspect: 0.7, maxH: 350, xlabel: T('valve pressure above the air outside (kPa)', '外気より高い弁の圧力（kPa）'), ylabel: T('time to done (minutes)', '仕上がるまでの時間（分）') });
      b.line(L.sample(0, 150, 50, (q) => done(q) / 60), { c: 'c1', w: 2.8 }); b.line(L.sample(0, 150, 50, (q) => warmup(kg, W, q).t1 / 60), { c: 'muted', w: 1.6, dash: '5 4' });
      b.handle(pg, tp / 60, { c: 'hl', axis: 'x', bounds: [0, 150, 0, 180], label: T('valve pressure', '弁の圧力'), onDrag: (x) => ctx.set('pg', clamp(Math.round(x / 5) * 5, 0, 150)) });
      L.legend(ctx.host, [{ c: 'c1', label: T('sealed; total time', '密閉、合計時間') }, { c: 'c2', label: T('open pot', 'ふたのない鍋') }, { c: 'muted', dash: true, label: T('time to reach pressure', '圧力に達するまでの時間') }]);
      ctx.readout([
        { k: T('cooking temperature: sealed, open', '調理の温度：密閉、ふたなし'), v: tx`\(${fmt(pc.Treg, 1)},\ ${fmt(op.Treg, 1)}\ ^\circ\mathrm{C}\)` },
        { k: T('time to reach it: sealed, open', 'そこに達する時間：密閉、ふたなし'), v: tx`\(${fmt(pc.t1 / 60, 1)},\ ${fmt(op.t1 / 60, 1)}\ \mathrm{min}\)` },
        { k: T('done after: sealed, open', '仕上がる時間：密閉、ふたなし'), v: tx`\(${fmt(tp / 60, 0)},\ ${fmt(to / 60, 0)}\ \mathrm{min}\)`, tone: 'key' },
        { k: T('energy used: sealed, open', '使うエネルギー：密閉、ふたなし'), v: tx`\(${fmt((W * tp) / 3.6e6, 2)},\ ${fmt((W * to) / 3.6e6, 2)}\ \mathrm{kWh}\)`, tone: 'good' },
      ], T('In practice the heat is turned down once the valve lifts, so the saving in energy is larger than shown: only enough is needed to make up what the pot loses to the room.', '実際には、弁が開いたら火を弱めるので、エネルギーの節約はここに示したより大きくなります。必要なのは、鍋が部屋に逃がす熱を補う分だけです。'));
    },
  };
})();
