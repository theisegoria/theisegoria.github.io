'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * Projected mutual capacitance: transparent drive rows and sense columns cross under the cover glass; each crossing
   * (node) has a small mutual capacitance C0. A grounded finger above a node takes some of the field and lowers that
   * capacitance by dC. The reduction falls off with distance from the centre of the contact as a bell-shaped profile
   * whose width grows with the contact radius a and the glass thickness t, and whose height falls with t.
   * Position is found from the weighted mean (centroid) of the node signals around the peak.
   * Measurement by charge transfer: the node capacitance Cx is charged to Vdd and emptied into a much larger capacitor Cs,
   * again and again; after n transfers V_n = Vdd (1 - (Cs/(Cs+Cx))^n), and the count needed to reach a threshold is the
   * reading.
   */
  const GRID = { nx: 8, ny: 12, p: 5 };                          // nodes and pitch in mm: a 40 x 60 mm panel
  const C0 = 2.0, DC0 = 0.42;                                    // pF: node capacitance and largest change (thin glass, large contact)
  const sigma = (a, t) => Math.sqrt((a / 1.5) ** 2 + (1.2 * t) ** 2 + (GRID.p / 3) ** 2);
  const peak = (a, t) => DC0 * (a * a) / (a * a + 4 * t * t);
  const dC = (d, a, t) => peak(a, t) * Math.exp(-(d * d) / (2 * sigma(a, t) ** 2));
  const hash = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };   // fixed pseudo-noise in [-1, 1]
  const nodePos = (i, j) => [(i + 0.5) * GRID.p, (j + 0.5) * GRID.p];
  function frame(fx, fy, a, t, noise = 0) { const z = []; for (let j = 0; j < GRID.ny; j++) for (let i = 0; i < GRID.nx; i++) { const [x, y] = nodePos(i, j); z.push(dC(Math.hypot(x - fx, y - fy), a, t) + noise * hash(i, j)); } return z; }
  function locate(z) {
    let k = 0; for (let q = 1; q < z.length; q++) if (z[q] > z[k]) k = q;
    const pi = k % GRID.nx, pj = Math.floor(k / GRID.nx); let sw = 0, sx = 0, sy = 0;
    for (let j = Math.max(0, pj - 1); j <= Math.min(GRID.ny - 1, pj + 1); j++) for (let i = Math.max(0, pi - 1); i <= Math.min(GRID.nx - 1, pi + 1); i++) { const w = Math.max(0, z[j * GRID.nx + i]), [x, y] = nodePos(i, j); sw += w; sx += w * x; sy += w * y; }
    return { peak: z[k], node: nodePos(pi, pj), x: sx / sw, y: sy / sw };
  }
  const vAfter = (n, cx, cs, vdd = 3.3) => vdd * (1 - (cs / (cs + cx)) ** n);
  const transfers = (cx, cs, frac = 0.5) => Math.ceil(Math.log(1 - frac) / Math.log(cs / (cs + cx)));
  const transfersExact = (cx, cs, frac = 0.5) => Math.log(1 - frac) / Math.log(cs / (cs + cx));
  const M = { GRID, C0, DC0, sigma, peak, dC, hash, nodePos, frame, locate, vAfter, transfers, transfersExact };
  (window.LabModels = window.LabModels || {})['touchscreens'] = M;

  const W = GRID.nx * GRID.p, H = GRID.ny * GRID.p;

  /* ---------------- geometry workshop: creased normals, rounded boxes, turned and lofted parts, one mesh per material ---------------- */
  // U is the size of a small detail in the units used: 1 for units of 10 mm or so, 10 when the parts are given in millimeters
  function shop(S, root, U = 1) {
    const TH = S.THREE, bins = new Map(), D2 = PI / 180;
    // normals averaged only across edges flatter than `deg`, so rounds are smooth and corners stay crisp
    const crease = (geo, deg = 35) => {
      const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position.array, n = p.length / 3, F = new Float32Array(n), A = new Float32Array(n / 3), out = new Float32Array(n * 3), at = new Map(), keys = new Array(n), c = Math.cos(deg * D2), q = 2e4 / U;
      for (let i = 0; i < n; i += 3) {
        const a = 3 * i, ux = p[a + 3] - p[a], uy = p[a + 4] - p[a + 1], uz = p[a + 5] - p[a + 2], vx = p[a + 6] - p[a], vy = p[a + 7] - p[a + 1], vz = p[a + 8] - p[a + 2];
        const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1; A[i / 3] = l; F[i] = x / l; F[i + 1] = y / l; F[i + 2] = z / l;
      }
      for (let i = 0; i < n; i++) { const k = keys[i] = `${Math.round(p[3 * i] * q)},${Math.round(p[3 * i + 1] * q)},${Math.round(p[3 * i + 2] * q)}`, h = at.get(k); if (h) h.push(i - (i % 3)); else at.set(k, [i - (i % 3)]); }
      for (let i = 0; i < n; i++) { const f = i - (i % 3); let x = 0, y = 0, z = 0; for (const j of at.get(keys[i])) if (F[j] * F[f] + F[j + 1] * F[f + 1] + F[j + 2] * F[f + 2] > c) { const w = A[j / 3]; x += w * F[j]; y += w * F[j + 1]; z += w * F[j + 2]; } const l = Math.hypot(x, y, z) || 1; out[3 * i] = x / l; out[3 * i + 1] = y / l; out[3 * i + 2] = z / l; }
      g.setAttribute('normal', new TH.BufferAttribute(out, 3)); return g;
    };
    // outline of a w x h rectangle with corner radius r, centered at (x, y); hole and bore cut openings
    const path = (P, w, h, r, x = 0, y = 0) => { const a = w / 2, b = h / 2; r = Math.max(1e-4, Math.min(r, a, b)); P.moveTo(x - a + r, y - b); P.lineTo(x + a - r, y - b); P.absarc(x + a - r, y - b + r, r, -PI / 2, 0); P.lineTo(x + a, y + b - r); P.absarc(x + a - r, y + b - r, r, 0, PI / 2); P.lineTo(x - a + r, y + b); P.absarc(x - a + r, y + b - r, r, PI / 2, PI); P.lineTo(x - a, y - b + r); P.absarc(x - a + r, y - b + r, r, PI, 1.5 * PI); return P; };
    const rr = (w, h, r = 0.05 * U, x = 0, y = 0) => path(new TH.Shape(), w, h, r, x, y);
    const poly = (pts) => new TH.Shape(pts.map((p) => new TH.Vector2(p[0], p[1])));
    const hole = (sh, w, h, r = 0.05 * U, x = 0, y = 0) => { sh.holes.push(path(new TH.Path(), w, h, r, x, y)); return sh; };
    const bore = (sh, r, x = 0, y = 0) => { const p = new TH.Path(); p.absarc(x, y, r, 0, TAU, true); sh.holes.push(p); return sh; };
    // a flat shape given thickness along z, from 0 to t, with a small rounded edge
    const slab = (sh, t, bev = 0.008 * U, seg = 10) => { const b = Math.min(bev, t * 0.45); const g = new TH.ExtrudeGeometry(sh, { depth: t - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 2, curveSegments: seg }); g.translate(0, 0, b); return crease(g); };
    // a box w (x) by d (y) by h (z), centered, with rounded upright edges and softened rims
    const rbox = (w, d, h, r = 0.03 * U, bev = 0.01 * U, seg = 6) => { const g = slab(rr(w, d, r), h, bev, seg); g.translate(0, 0, -h / 2); return g; };
    // a turned part about the z axis from a [radius, z] profile
    const turn = (pts, seg = 64, deg = 35) => crease(new TH.LatheGeometry(pts.map(([r, z]) => new TH.Vector2(Math.max(r, 1e-5), z)), seg).rotateX(PI / 2), deg);
    const rod = (r, h, seg = 32, ch = Math.min(0.012 * U, r * 0.2)) => turn([[0, -h / 2], [r - ch, -h / 2], [r, -h / 2 + ch], [r, h / 2 - ch], [r - ch, h / 2], [0, h / 2]], seg);
    const tube = (r1, r0, h, seg = 48, ch = 0.006 * U) => turn([[r0, -h / 2], [r1 - ch, -h / 2], [r1, -h / 2 + ch], [r1, h / 2 - ch], [r1 - ch, h / 2], [r0, h / 2], [r0, -h / 2]], seg);
    const wire = (pts, r = 0.02 * U, o = {}) => new TH.TubeGeometry(new TH.CatmullRomCurve3(pts.map((p) => new TH.Vector3(...p)), !!o.closed, 'centripetal'), o.n ?? pts.length * 10, r, o.k ?? 8, !!o.closed);
    // a skin over a stack of closed rings with equal numbers of points, ends closed
    const loft = (rings, deg = 35, caps = true) => { const m = rings[0].length, pos = [], tri = (...q) => q.forEach((p) => pos.push(...p)); for (let i = 0; i + 1 < rings.length; i++) for (let j = 0; j < m; j++) { const a = rings[i][j], b = rings[i][(j + 1) % m], c = rings[i + 1][j], d = rings[i + 1][(j + 1) % m]; tri(a, b, c, c, b, d); } if (caps) for (const [r, s] of [[rings[0], 1], [rings.at(-1), 0]]) { const c = [0, 1, 2].map((k) => r.reduce((t, p) => t + p[k], 0) / m); for (let j = 0; j < m; j++) { const a = r[j], b = r[(j + 1) % m]; s ? tri(b, a, c) : tri(a, b, c); } } const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.BufferAttribute(new Float32Array(pos), 3)); return crease(g, deg); };
    // collect geometry by parent and material; done() makes one mesh of each
    const put = (mat, geo, at = [0, 0, 0], rot, par = root) => {
      const g = geo.index ? geo.toNonIndexed() : geo.clone(); if (rot) g.applyMatrix4(new TH.Matrix4().makeRotationFromEuler(new TH.Euler(...rot))); g.translate(...at);
      while (par !== root && par.userData.still) { par.updateMatrix(); g.applyMatrix4(par.matrix); par = par.parent; }                       // parts of a group that never moves join the rest
      let m = bins.get(par); if (!m) bins.set(par, (m = new Map())); if (!m.has(mat)) m.set(mat, []); m.get(mat).push(g); return g;
    };
    // a turned part with the wedge from angle a0 to a1 missing and its two cut faces closed; angles run from -y towards +x
    const sector = (pts, mat, capM, a0, a1, o = {}) => {
      const cl = [...pts, pts[0]], par = o.par ?? root, at = o.at ?? [0, 0, 0]; put(mat, crease(new TH.LatheGeometry(cl.map(([r, z]) => new TH.Vector2(Math.max(r, 1e-4), z)), o.seg ?? 72, a1, TAU - (a1 - a0)).rotateX(PI / 2), o.deg ?? 30), at, undefined, par);
      for (const a of [a0, a1]) { const g = new TH.ShapeGeometry(poly(pts)); g.applyMatrix4(new TH.Matrix4().makeBasis(new TH.Vector3(Math.sin(a), -Math.cos(a), 0), new TH.Vector3(0, 0, 1), new TH.Vector3(-Math.cos(a), -Math.sin(a), 0))); put(capM, g, at, undefined, par); }
    };
    // a smooth curve through [x, y] points, as n + 1 points
    const curve = (pts, n = 48) => new TH.CatmullRomCurve3(pts.map(([x, y]) => new TH.Vector3(x, y, 0)), false, 'centripetal').getPoints(n).map((p) => [p.x, p.y]);
    const done = () => {
      const made = []; for (const [par, m] of bins) for (const [mat, list] of m) {
        const n = list.reduce((s, g) => s + g.attributes.position.count, 0), geo = new TH.BufferGeometry();
        for (const [k, w] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = new Float32Array(n * w); let o = 0; for (const g of list) { if (g.attributes[k]) a.set(g.attributes[k].array, o); o += g.attributes.position.count * w; } geo.setAttribute(k, new TH.BufferAttribute(a, w)); }
        const mesh = new TH.Mesh(geo, mat); mesh.castShadow = (mat.opacity ?? 1) >= 0.6 && !(mat.transmission > 0.5); mesh.receiveShadow = true; par.add(mesh); made.push(mesh);
      }
      bins.clear(); return made;
    };
    return { TH, crease, rr, poly, hole, bore, slab, rbox, turn, rod, tube, wire, loft, sector, curve, put, done };
  }
  // names of parts inside a case go away while the case is between them and the eye: items are [label, point], boxes [x0, y0, z0, x1, y1, z1]
  function veil(S, items, boxes) {
    const TH = S.THREE, B = boxes.map((b) => new TH.Box3(new TH.Vector3(b[0], b[1], b[2]), new TH.Vector3(b[3], b[4], b[5]))), ray = new TH.Ray(), hit = new TH.Vector3();
    const go = () => { for (const [it, p] of items) { ray.origin.set(...p); ray.direction.copy(S.camera.position).sub(ray.origin).normalize(); it.show(!B.some((b) => ray.intersectBox(b, hit))); } };
    S.controls.addEventListener('change', go); go();
  }
  // y-axis caption set above the frame, so that no curve can run through it
  const PAD = (o = {}) => ({ l: 46, r: 14, t: 32, b: 44, ...o });
  const yTitle = (f, s) => { const t = f.text(f.x[0], f.y[1], s, { anchor: 'start', dx: 0, dy: -11, layer: 'over', c: 'muted' }); if (t.tagName === 'text') t.setAttribute('class', 'lab-axlabel lab-ylabel'); return t; };
  /* ================= 1. finding the finger ================= */
  D['touch-centroid'] = {
    render(ctx, v) {
      const a = v.a, t = 0.7, noise = (v.nz / 100) * DC0, z = frame(v.fx, v.fy, a, t, noise), loc = locate(z), err = Math.hypot(loc.x - v.fx, loc.y - v.fy), errN = Math.hypot(loc.node[0] - v.fx, loc.node[1] - v.fy), pk = peak(a, t);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`A \(40\times60\) mm panel seen from above. Every square is one crossing of a drive row and a sense column, 5 mm apart, shaded by how much its capacitance has fallen. The ring is the finger’s contact patch: drag it. The black cross is where the controller places the touch, from the weighted average of the readings around the strongest one.`, tx`\(40\times60\) mm のパネルを上から見た図です。それぞれの四角は、駆動行と検出列の交点一つを表し、間隔は 5 mm です。静電容量がどれだけ下がったかで濃淡を付けています。輪は指の接触面です。ドラッグしてください。黒い十字は、最も強い読み取り値の周りの加重平均から、コントローラーがタッチの位置と判断した点です。`));
      const f = L.fig(c1, { x: [0, W], y: [0, H], equal: true, maxH: 560, xlabel: T('mm', 'mm'), grid: false, ticksY: [0, 10, 20, 30, 40, 50, 60].map((q) => [q, String(q)]) });
      z.forEach((q, k) => { const i = k % GRID.nx, j = Math.floor(k / GRID.nx); f.rect(i * GRID.p + 0.25, j * GRID.p + 0.25, GRID.p - 0.5, GRID.p - 0.5, { c: 'c1', fill: 'c1', fo: clamp(q / DC0, 0, 1) * 0.95 + 0.04, w: 0.4 }); });
      f.circle(v.fx, v.fy, a, { c: 'hl', w: 2.4 });
      for (const [c, w0] of [['plate', 5], ['ink', 2.2]]) { f.line([[loc.x - 3, loc.y], [loc.x + 3, loc.y]], { c, w: w0, layer: 'ui' }).style.pointerEvents = 'none'; f.line([[loc.x, loc.y - 3], [loc.x, loc.y + 3]], { c, w: w0, layer: 'ui' }).style.pointerEvents = 'none'; }
      f.handle(v.fx, v.fy, { c: 'hl', bounds: [2.5, W - 2.5, 2.5, H - 2.5], label: T('finger position', '指の位置'), onDrag: (x, y) => { ctx.set('fx', Math.round(x * 10) / 10, true); ctx.set('fy', Math.round(y * 10) / 10); } });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The readings along the row and along the column of nodes nearest the finger (bars), the smooth profile they sample (green), the true center (gold) and the estimate (black). The profile is wider than the spacing of the nodes, so several nodes respond at once and their balance gives the position far more finely than the 5 mm grid.`, tx`指に最も近い行と列のノードの読み取り値（棒）、それらが標本化している滑らかな分布（緑）、真の中心（金色）、推定値（黒）です。分布はノードの間隔より広いので、複数のノードが同時に反応し、その釣り合いから 5 mm の格子よりはるかに細かく位置が分かります。`));
      const jr = clamp(Math.round(v.fy / GRID.p - 0.5), 0, GRID.ny - 1), yr = (jr + 0.5) * GRID.p;
      const ic = clamp(Math.round(v.fx / GRID.p - 0.5), 0, GRID.nx - 1), xc = (ic + 0.5) * GRID.p, tall = Math.max(230, Math.floor((f.H - 14) / 2));
      const strip = (host, len, n, read, prof, real, est, name) => {
        const g = L.fig(host, { x: [0, len], y: [-0.09, 0.48], aspect: 3, maxH: tall, xlabel: name, ticksY: [0, 0.2, 0.4].map((q) => [q, String(q)]), pad: PAD({ l: 36 }) }); yTitle(g, T('fall in capacitance (pF)', '静電容量の低下（pF）'));
        for (let i = 0; i < n; i++) { const q = read(i); g.rect((i + 0.5) * GRID.p - 1.5, Math.min(0, q), 3, Math.abs(q), { c: 'c1', fill: 'c1', fo: 0.6, nostroke: true }); }
        if (noise > 0) { g.hline(noise, { c: 'c2', dash: '3 4' }); g.hline(-noise, { c: 'c2', dash: '3 4' }); } g.line(L.sample(0, len, 200, prof), { c: 'c3', w: 2.2 }); g.line([[real, -0.09], [real, 0.48]], { c: 'hl', dash: '6 4', w: 2.4 }); g.line([[est, -0.09], [est, 0.48]], { c: 'ink', w: 1.6 });
      };
      const right = L.h('div', '', c2); right.style.display = 'grid'; right.style.gap = '12px';
      strip(L.h('div', '', right), W, GRID.nx, (i) => z[jr * GRID.nx + i], (x) => dC(Math.hypot(x - v.fx, yr - v.fy), a, t), v.fx, loc.x, T('position along the row (mm)', '行に沿った位置（mm）')); strip(L.h('div', '', right), H, GRID.ny, (j) => z[j * GRID.nx + ic], (y) => dC(Math.hypot(xc - v.fx, y - v.fy), a, t), v.fy, loc.y, T('position up the column (mm)', '列に沿った位置（mm）'));
      L.legend(ctx.host, [{ c: 'c1', kind: 'fill', label: T('node readings', 'ノードの読み取り値') }, { c: 'c3', label: T('underlying profile', 'もとの分布') }, { c: 'hl', dash: true, label: T('true center', '真の中心') }, { c: 'ink', label: T('estimate', '推定値') }, { c: 'c2', dash: true, label: T('noise level', 'ノイズの大きさ') }]);
      ctx.readout([
        { k: T('estimated position', '推定した位置'), v: tx`\((${fmt(loc.x, 2)},\ ${fmt(loc.y, 2)})\ \mathrm{mm}\)` },
        { k: T('error of the estimate', '推定の誤差'), v: tx`\(${fmt(err, 2)}\ \mathrm{mm}\)`, tone: err < 0.5 ? 'good' : err < 1.5 ? 'key' : 'warn' },
        { k: T('error if only the strongest node were used', '最も強いノードだけを使った場合の誤差'), v: tx`\(${fmt(errN, 2)}\ \mathrm{mm}\)` },
        { k: T('largest fall, as a share of the node’s 2 pF', '最大の低下、ノードの 2 pF に対する割合'), v: tx`\(${fmt(pk, 2)}\ \mathrm{pF},\ ${fmt((100 * pk) / C0, 0)}\,\%\)` },
        { k: T('signal against noise', '信号とノイズの比'), v: noise > 0 ? tx`\(${fmt(pk / noise, 0)} : 1\)` : T('no noise', 'ノイズなし'), tone: noise > 0 && pk / noise < 5 ? 'warn' : undefined },
      ], T('A small contact, such as a stylus tip or a child’s finger, lowers fewer nodes by less, so the same electrical noise moves its estimate further. This is why a cheap charger that injects noise makes a touchscreen jittery.', 'スタイラスの先や子供の指のような小さな接触は、少ない数のノードをわずかにしか下げないので、同じ電気的ノイズでも推定値が大きく動きます。ノイズを注入する安価な充電器を使うとタッチスクリーンの反応が不安定になるのは、そのためです。'));
    },
  };

  /* ================= 2. measuring a picofarad ================= */
  D['charge-transfer'] = {
    render(ctx, v) {
      const cx = v.cx, dc = v.dc, cs = v.cs * 1000, vdd = 3.3, n0 = transfersExact(cx, cs), n1 = transfersExact(cx - dc, cs), N0 = Math.ceil(n0), N1 = Math.ceil(n1), nmax = Math.max(40, Math.ceil(n1 * 1.25));
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The node’s capacitance is far too small to measure directly, so the chip uses it as a bucket. It fills the bucket from the supply and tips it into a capacitor \(${fmt(cs / cx, 0)}\) times larger, over and over, and counts how many tips raise that capacitor to half the supply. A finger makes the bucket smaller, so more tips are needed.`, tx`ノードの静電容量は直接測るには小さすぎるので、チップはそれをバケツとして使います。電源からバケツを満たし、\(${fmt(cs / cx, 0)}\) 倍大きいコンデンサーに何度も空けて、そのコンデンサーの電圧が電源の半分に達するまでの回数を数えます。指があるとバケツが小さくなるので、必要な回数が増えます。`));
      const a = L.fig(c1, { x: [0, nmax], y: [0, vdd * 0.72], aspect: 0.8, maxH: 350, xlabel: T('number of transfers', '転送の回数'), pad: PAD({ l: 34 }) }); yTitle(a, T('voltage on the large capacitor (V)', '大きいコンデンサーの電圧（V）'));
      a.hline(vdd / 2, { c: 'muted', dash: '5 4' }); a.text(nmax * 0.02, vdd / 2, T('threshold: half the supply', 'しきい値：電源の半分'), { small: true, anchor: 'start', dy: -5 });
      const stair = (c) => { const p = []; const step = Math.max(1, Math.floor(nmax / 400)); for (let n = 0; n <= nmax; n += step) { p.push([n, vAfter(n, c, cs, vdd)]); if (nmax <= 160) p.push([n + 1, vAfter(n, c, cs, vdd)]); } return p; };
      a.line(stair(cx), { c: 'c1', w: 2.4 }); a.line(stair(cx - dc), { c: 'c2', w: 2.4 });
      for (const [n, c, s] of [[n0, 'c1', -1], [n1, 'c2', 1]]) { a.line([[n, 0], [n, vdd / 2]], { c, w: 1.4, dash: '3 3' }); const d = a.dot(n, vdd / 2, { c, r: 5 }); d.style.stroke = 'var(--lab-plate)'; d.style.strokeWidth = 1.5; a.text(n, 0, String(Math.ceil(n)), { small: true, c, anchor: s < 0 ? 'end' : 'start', dx: 6 * s, dy: -9 }); }
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The count against the size of the large capacitor, untouched and touched. A bigger capacitor needs more transfers, so each reading takes longer, but the difference a finger makes grows in proportion: resolution is bought with time. Drag the gold point.`, tx`大きいコンデンサーの容量に対する、触れていないときと触れているときの回数です。コンデンサーが大きいほど転送の回数が増えて 1 回の読み取りに時間がかかりますが、指による差も比例して大きくなります。分解能は時間で買うものです。金色の点をドラッグしてください。`));
      const topN = Math.ceil((transfersExact(cx - dc, 20000) * 1.06) / 1000) * 1000, b = L.fig(c2, { x: [0, 20], y: [0, topN], aspect: 0.8, maxH: 350, xlabel: T('large capacitor (nF)', '大きいコンデンサー（nF）'), pad: PAD({ l: 52 }) }); yTitle(b, T('transfers to the threshold', 'しきい値までの転送回数'));
      { const P = L.sample(0.1, 20, 80, (c) => transfersExact(cx, c * 1000)), R = L.sample(0.1, 20, 80, (c) => transfersExact(cx - dc, c * 1000)); b.poly([...P, ...R.slice().reverse()], { c: 'c2', fill: 'c2', fo: 0.14, w: 0, layer: 'under' }); b.line(P, { c: 'c1', w: 2.6 }); b.line(R, { c: 'c2', w: 2.6 }); b.line([[v.cs, n0], [v.cs, n1]], { c: 'hl', w: 3 }); }
      b.handle(v.cs, n1, { c: 'hl', axis: 'x', bounds: [1, 20, 0, topN], label: T('large capacitor', '大きいコンデンサー'), onDrag: (x) => ctx.set('cs', clamp(Math.round(x * 2) / 2, 1, 20)) });
      L.legend(ctx.host, [{ c: 'c1', label: T('untouched', '触れていないとき') }, { c: 'c2', label: T('touched', '触れているとき') }]);
      const tscan = N1 * 2e-6 * 1000;
      ctx.readout([
        { k: T('count: untouched, touched', '回数：触れていないとき、触れているとき'), v: tx`\(${N0},\ ${N1}\)`, tone: 'key' },
        { k: T('difference', '差'), v: tx`\(${N1 - N0}\ \text{counts}\)`, tone: N1 - N0 >= 20 ? 'good' : 'warn' },
        { k: T('smallest change it can see (one count)', '見分けられる最小の変化（1 カウント）'), v: tx`\(${fmt((1000 * cx) / n0, 1)}\ \mathrm{fF}\)` },
        { k: T('time for one reading at 2 µs per transfer', '1 回の転送を 2 µs としたときの読み取り時間'), v: tx`\(${fmt(tscan, 2)}\ \mathrm{ms}\)` },
        { k: T('whole panel of 96 nodes, 8 columns read at once', '96 ノードのパネル全体、8 列を同時に読む場合'), v: tx`\(${fmt(tscan * 12, 1)}\ \mathrm{ms},\ ${fmt(1000 / (tscan * 12), 0)}\ \mathrm{Hz}\)`, tone: 1000 / (tscan * 12) < 60 ? 'warn' : 'good' },
      ], T('The count depends on a ratio of capacitors, not on the supply voltage or any resistor, which is why the method is steady enough to see a change of a few femtofarads. Modern controllers do the same job with an amplifier that integrates the charge, but the trade between time and resolution is unchanged.', '回数はコンデンサーの比だけで決まり、電源電圧や抵抗にはよりません。そのため、この方法は数フェムトファラドの変化が見えるほど安定しています。最近のコントローラーは、電荷を積分するアンプで同じ仕事をしますが、時間と分解能の折り合いは変わりません。'));
    },
  };

  /* ================= 3. the stack under the glass (3D) ================= */
  function screenTexture(TH) {
    const c = document.createElement('canvas'), w = (c.width = 640), h = (c.height = 960), x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#16345f'); g.addColorStop(0.5, '#4c4a8c'); g.addColorStop(1, '#c0675a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    const cols = ['#f2c14e', '#4fb286', '#e8684a', '#5aa9e6', '#f1efe6', '#9b6bd0', '#58c4c6', '#f08fa2'];
    for (let r = 0; r < 4; r++) for (let q = 0; q < 4; q++) { const X = 54 + q * 144, Y = 150 + r * 156; x.fillStyle = cols[(r * 5 + q * 3) % 8]; x.beginPath(); x.roundRect(X, Y, 100, 100, 26); x.fill(); x.fillStyle = 'rgba(255,255,255,0.85)'; x.beginPath(); x.roundRect(X + 24, Y + 114, 52, 8, 4); x.fill(); }
    x.fillStyle = 'rgba(255,255,255,0.24)'; x.beginPath(); x.roundRect(34, 800, w - 68, 128, 40); x.fill(); for (let q = 0; q < 4; q++) { x.fillStyle = cols[(q * 3 + 1) % 8]; x.beginPath(); x.roundRect(62 + q * 139, 816, 96, 96, 26); x.fill(); }
    x.fillStyle = '#fff'; x.font = '600 34px -apple-system, Helvetica, sans-serif'; x.textBaseline = 'middle'; x.fillText('9:41', 54, 62); x.fillRect(w - 110, 50, 48, 24);
    const t = new TH.CanvasTexture(c); t.colorSpace = TH.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  function buildStack(S) {
    const root = new S.THREE.Group(), Q = shop(S, root), { TH, rr, hole, slab, put, crease } = Q, K = 0.1, w = W * K, h = H * K, zD = 0.24, zS = 1.15, zR = 1.95, zG = 3.15;       // 1 unit = 10 mm
    const mt = { metal: S.mat('#8d949b', { metal: 0.85, rough: 0.34, coat: 0.1 }), black: S.mat('#141518', { rough: 0.25, coat: 0.8 }), film: S.mat('#cfd8dd', { rough: 0.35, coat: 0.4 }), gold: S.mat('#c79a3a', { metal: 0.9, rough: 0.32 }), sense: S.mat('#2f9c93', { rough: 0.32, coat: 0.5 }), drive: S.mat('#d08a35', { rough: 0.32, coat: 0.5, opacity: 0.86, depthWrite: true }) };
    put(mt.metal, slab(rr(w + 0.6, h + 0.6, 0.55), 0.2, 0.05, 16), [0, 0, 0]); put(mt.black, slab(rr(w + 0.5, h + 0.5, 0.5), 0.04, 0.012, 16), [0, 0, 0.198]);
    const pic = new TH.Mesh(new TH.PlaneGeometry(w, h), S.mat('#ffffff', { map: screenTexture(TH), rough: 0.22, coat: 0.6 })); pic.position.z = zD + 0.004; pic.receiveShadow = true; root.add(pic);
    // two films, each with a border that carries the leads out to a tail
    for (const [z, rows] of [[zS, 0], [zR, 1]]) {
      put(mt.film, slab(hole(rr(w + 0.5, h + 0.5, 0.3), w + 0.06, h + 0.06, 0.05), 0.03, 0.006, 10), [0, 0, z - 0.03]); put(mt.film, slab(rr(1.1, 0.6, 0.06), 0.03, 0.006), [rows ? -0.95 : 0.95, -h / 2 - 0.5, z - 0.03]);
      for (let k = 0; k < 8; k++) put(mt.gold, new TH.BoxGeometry(0.05, 0.36, 0.008), [(rows ? -0.95 : 0.95) - 0.42 + k * 0.12, -h / 2 - 0.56, z + 0.004]);
      // chains of diamonds joined by narrow bridges: columns below, rows above
      const pos = [], d = (GRID.p / 2 - 0.24) * K, X = (v, m) => clamp(v, -m / 2, m / 2), quad = (...P) => { const V = P.map(([x, y]) => [X(x, w), X(y, h), 0]); pos.push(...V[0], ...V[1], ...V[2], ...V[0], ...V[2], ...V[3]); };
      for (let j = 0; j < (rows ? GRID.ny : GRID.ny + 1); j++) for (let i = 0; i < (rows ? GRID.nx + 1 : GRID.nx); i++) { const cx = (rows ? i : i + 0.5) * GRID.p * K - w / 2, cy = (rows ? j + 0.5 : j) * GRID.p * K - h / 2; quad([cx - d, cy], [cx, cy - d], [cx + d, cy], [cx, cy + d]); }
      const br = 0.35 * K, e = 0.5 * K; for (let j = 0; j < GRID.ny; j++) for (let i = 0; i < GRID.nx; i++) { const cx = (i + 0.5) * GRID.p * K - w / 2, cy = (j + 0.5) * GRID.p * K - h / 2, a = rows ? [e, br] : [br, e]; quad([cx - a[0], cy - a[1]], [cx + a[0], cy - a[1]], [cx + a[0], cy + a[1]], [cx - a[0], cy + a[1]]); }
      const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.BufferAttribute(new Float32Array(pos), 3)); const m = new TH.Mesh(crease(g), rows ? mt.drive : mt.sense); m.position.z = z; m.receiveShadow = true; m.castShadow = true; root.add(m);
    }
    // cover glass: its thickness follows the control; polished edges
    const glass = new TH.Mesh(slab(rr(w + 0.6, h + 0.6, 0.55), 1, 0.02, 20), S.mat('#a9d3e2', { opacity: 0.2, rough: 0.04, coat: 1, coatRough: 0.03 })); glass.castShadow = false; root.add(glass);
    const rim = rr(w + 0.6, h + 0.6, 0.55).getPoints(16).map((p) => [p.x, p.y]), edge = S.lines([], { c: '#7fb4c8', opacity: 0.9, w: 1.4, add: false }); root.add(edge); const glove = new TH.Mesh(slab(rr(2.6, 2.6, 1.0), 1, 0.02, 16), S.mat('#8a7a66', { opacity: 0.45, rough: 0.9, coat: 0 })); root.add(glove);
    root.add(S.lines([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => [[x * (w / 2 + 0.16), y * (h / 2 + 0.16), zD], [x * (w / 2 + 0.16), y * (h / 2 + 0.16), zG]]), { c: 'muted', opacity: 0.45, w: 1.1, add: false }));
    // one bar per crossing, as high as its capacitance has fallen
    const N = GRID.nx * GRID.ny, bars = new TH.InstancedMesh(new TH.BoxGeometry(0.2, 0.2, 1).translate(0, 0, 0.5), S.mat('c1', { rough: 0.35, coat: 0.5 }), N); bars.frustumCulled = false; bars.castShadow = true; root.add(bars);
    // the finger: sections along its axis from the tip, half widths and heights in mm; the pad is pressed flat where it meets the glass
    const NS = 64, NA = 48, LEN = 70, tilt = 0.72, turnZ = -0.5, skin = S.mat('#ffffff', { vertexColors: true, rough: 0.62, coat: 0.1, coatRough: 0.5 }), fg = new TH.Group(); root.add(fg);
    const lerpT = (tab, s) => { let i = 0; while (i < tab.length - 2 && s > tab[i + 1][0]) i++; const [a, b] = [tab[i], tab[i + 1]], t = clamp((s - a[0]) / (b[0] - a[0]), 0, 1), e = t * t * (3 - 2 * t); return a[1] + (b[1] - a[1]) * e; };
    const HW = [[8, 7.9], [24, 8.4], [40, 8.3], [54, 9.4], [70, 9.2]], HD = [[8, 5.2], [16, 5.6], [25, 6.3], [40, 6.2], [54, 7.2], [70, 6.8]], HP = [[8, 6.6], [13, 7.2], [24, 6.0], [38, 7.6], [53, 6.6], [70, 7.8]], cap0 = (s) => (s < 10 ? Math.sqrt(1 - (1 - s / 10) ** 2) : 1);
    const point = (s, t, out = 0) => { const k = cap0(s), c = Math.cos(t), q = Math.sin(t), y = (q > 0 ? lerpT(HD, s) : lerpT(HP, s)) * k + out, crease1 = q > 0 ? 0.28 * [22.5, 24.2, 25.9, 52, 54, 56].reduce((u, z) => u + Math.exp(-(((s - z) / 0.5) ** 2)), 0) * q : 0.4 * [25, 53].reduce((u, z) => u + Math.exp(-(((s - z) / 0.8) ** 2)), 0) * -q; return [(lerpT(HW, s) * k + out) * Math.sign(c) * Math.abs(c) ** 0.92, s, (y - crease1) * Math.sign(q) * Math.abs(q) ** 0.92 - 2.0 * Math.max(0, 1 - s / 16) ** 2]; };
    const ct = Math.cos(tilt), sn = Math.sin(tilt), cz = Math.cos(turnZ), sz = Math.sin(turnZ), world = ([x, y, z]) => { const Y = y * ct - z * sn, Z = y * sn + z * ct; return [x * cz - Y * sz, x * sz + Y * cz, Z]; };
    const base = [], col = [], idx = [], A = new TH.Color('#e3b092'), B = new TH.Color('#d28a74'), C = new TH.Color(); for (let i = 0; i <= NS; i++) { const s = LEN * (i / NS) ** 1.5, end = s > LEN - 0.01; for (let j = 0; j < NA; j++) { const t = (j / NA) * TAU, p = point(s, t); base.push(world(p)); void end; const m = clamp(0.75 * Math.max(0, 1 - s / 12) + 0.3 * Math.exp(-(((s - 24) / 3) ** 2)) + 0.35 * Math.exp(-(((s - 54) / 4) ** 2)) + 0.25 * (S.noise.fbm3(p[0] * 0.3, p[1] * 0.3, p[2] * 0.3 + 9, 3) - 0.5), 0, 1); C.copy(A).lerp(B, m); col.push(C.r, C.g, C.b); } }
    for (let i = 0; i < NS; i++) for (let j = 0; j < NA; j++) { const a = i * NA + j, b = i * NA + ((j + 1) % NA); idx.push(a, b, a + NA, b, b + NA, a + NA); }
    { const c = base.length, m = base.slice(-NA).reduce((u, p) => u.map((q, k) => q + p[k] / NA), [0, 0, 0]); base.push(m); col.push(A.r, A.g, A.b); for (let j = 0; j < NA; j++) idx.push(NS * NA + j, NS * NA + ((j + 1) % NA), c); }
    const low = Math.min(...base.map((p) => p[2])), fp = new Float32Array(base.length * 3), geo = new TH.BufferGeometry(); geo.setIndex(idx); geo.setAttribute('position', new TH.BufferAttribute(fp, 3)); geo.setAttribute('color', new TH.BufferAttribute(new Float32Array(col), 3)); const flesh = new TH.Mesh(geo, skin); flesh.castShadow = flesh.receiveShadow = true; fg.add(flesh);
    const nail = S.surface((u, q) => { const s = 1.6 + 12.4 * u, e = 1 - 0.1 * (2 * u - 1) ** 6, rim0 = Math.min(1, 8 * Math.min(u + 0.02, 1.01 - u, q + 0.02, 1.02 - q)), t = PI / 2 + (q - 0.5) * 2.05 * e * (u > 0.85 ? Math.sqrt(1 - ((u - 0.85) / 0.17) ** 2) : 1); return world(point(s, t, 0.12 + 0.22 * rim0)); }, { nu: 40, nv: 32, c: '#ffffff', rough: 0.2, coat: 0.9, add: false, colour: (u) => C.set(u < 0.12 ? '#f4e8dc' : u > 0.86 ? '#efc3b3' : '#ecb7a6').clone() }); nail.castShadow = false; fg.add(nail);
    // depth of press that gives a flat patch of radius a: found on the unpressed shape
    const press = (a) => { let lo = 0, hi = 5; for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2, P = base.filter((p) => p[2] < low + m); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of P) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } if (P.length < 3 || (x1 - x0 + y1 - y0) / 4 < a) lo = m; else hi = m; } return (lo + hi) / 2; };
    let was = -1; const shape = (a) => { if (a === was) return; was = a; const d = press(a), z0 = low + d, P = base.filter((p) => p[2] <= z0), x0 = (Math.min(...P.map((p) => p[0])) + Math.max(...P.map((p) => p[0]))) / 2, y0 = (Math.min(...P.map((p) => p[1])) + Math.max(...P.map((p) => p[1]))) / 2; base.forEach((p, i) => { fp[3 * i] = (p[0] - x0) * K; fp[3 * i + 1] = (p[1] - y0) * K; fp[3 * i + 2] = Math.max(0, p[2] - z0) * K; }); geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); nail.scale.setScalar(K); nail.position.set(-x0 * K, -y0 * K, -z0 * K); };
    Q.done(); S.add(root); const M4 = new TH.Matrix4();
    const set = (fx, fy, a, t, gap) => {
      const th = t * K * 2.2, gg = gap * K * 2.2; glass.scale.z = th; glass.position.z = zG; edge.update([0, th].flatMap((z) => rim.map((p, i) => [[...p, zG + z], [...rim[(i + 1) % rim.length], zG + z]]))); const x = (fx - W / 2) * K, y = (fy - H / 2) * K; glove.visible = gap > 0; glove.scale.set(0.45 + a / 8, 0.45 + a / 8, Math.max(0.001, gg)); glove.position.set(x, y, zG + th);
      shape(a); fg.position.set(x, y, zG + th + gg + 0.004); const z = frame(fx, fy, a, t + gap, 0); for (let k = 0; k < N; k++) { const q = z[k] / DC0, i = k % GRID.nx, j = Math.floor(k / GRID.nx); M4.makeScale(q > 0.01 ? 1 : 0, q > 0.01 ? 1 : 0, Math.max(0.001, q * 0.95)).setPosition((i + 0.5) * GRID.p * K - w / 2, (j + 0.5) * GRID.p * K - h / 2, zR + 0.004); bars.setMatrixAt(k, M4); } bars.instanceMatrix.needsUpdate = true; S.invalidate(); return [x, y, zG + th];
    };
    return { set, K, w, h, zD, zS, zR, zG };
  }
  D['touch-stack'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, wide = (ctx.host.clientWidth || 900) >= 560; st.ctx = ctx;
      if (!st.frame || !st.frame.isConnected) { ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); st.cap2 = L.h('p', 'lab-cap', st.frame); st.g2 = L.h('div', '', st.frame); st.leg = L.h('div', '', st.frame); }
      const a = v.a, t = v.t + v.gap, pk = peak(a, t), sg = sigma(a, t);
      L.setText(st.cap1, T(tx`The layers of a phone screen, pulled apart. Under the cover glass are two films carrying rows and columns of diamond-shaped electrodes, then the display. The electrodes are colored here so that you can see them; really they are transparent. The blue bars show how much each crossing’s capacitance has fallen under the finger. The thickness of the glass is enlarged a little over twice. Drag the gold marker to move the finger.`, tx`スマートフォンの画面の層を、引き離して描いています。カバーガラスの下には、菱形の電極が行と列に並ぶ 2 枚のフィルムがあり、その下がディスプレイです。電極は見えるように色を付けていますが、実際は透明です。青い棒は、指の下でそれぞれの交点の静電容量がどれだけ下がったかを示します。ガラスの厚さは 2 倍あまりに拡大しています。金色の印をドラッグして指を動かしてください。`));
      L.setText(st.cap2, T(tx`Fall in capacitance against distance from the center of the contact, for this glass and contact size (blue), and for bare 0.4 mm glass (dashed). The vertical lines are 5 mm apart, like the electrodes. Thicker glass, a screen protector or a glove moves the finger away from the electrodes: the signal is both weaker and more spread out.`, tx`このガラスと接触の大きさでの、接触の中心からの距離に対する静電容量の低下（青）と、0.4 mm のガラスだけの場合（破線）です。縦の線は電極と同じ 5 mm 間隔です。厚いガラス、保護フィルム、手袋は指を電極から遠ざけます。信号は弱くなり、同時に広がります。`));
      st.g2.replaceChildren();
      const g = L.fig(st.g2, { x: [-15, 15], y: [0, 0.45], aspect: wide ? 0.34 : 0.75, minH: 250, maxH: 310, xlabel: T('distance from the center of the contact (mm)', '接触の中心からの距離（mm）'), ticksX: [-15, -10, -5, 0, 5, 10, 15].map((q) => [q, String(q).replace('-', '−')]), pad: PAD() }); yTitle(g, T('fall in capacitance (pF)', '静電容量の低下（pF）'));
      g.line(L.sample(-15, 15, 200, (x) => dC(Math.abs(x), a, 0.4)), { c: 'muted', w: 1.6, dash: '5 4' });
      const cur = L.sample(-15, 15, 200, (x) => dC(Math.abs(x), a, t)); g.area(cur, { c: 'c1', fo: 0.16, base: 0 }); g.line(cur, { c: 'c1', w: 2.8 });
      g.hline(0.02, { c: 'c2', dash: '3 4' }); g.text(15, 0.02, T('typical noise', '典型的なノイズ'), { small: true, c: 'c2', anchor: 'end', dx: -6, dy: -7 });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('this stack', 'この構成') }, { c: 'muted', dash: true, label: T('0.4 mm glass, bare finger', '0.4 mm のガラス、素手') }]);
      ctx.readout([
        { k: T('finger to electrodes', '指から電極までの距離'), v: tx`\(${fmt(t, 2)}\ \mathrm{mm}\)` },
        { k: T('largest fall in capacitance', '静電容量の最大の低下'), v: tx`\(${fmt(pk, 3)}\ \mathrm{pF}\ (${fmt((100 * pk) / C0, 1)}\,\%)\)`, tone: 'key' },
        { k: T('signal against typical noise', '典型的なノイズに対する信号'), v: tx`\(${fmt(pk / 0.02, 0)} : 1\)`, tone: pk / 0.02 < 10 ? 'warn' : 'good' },
        { k: T('width of the response (standard deviation)', '応答の幅（標準偏差）'), v: tx`\(${fmt(sg, 1)}\ \mathrm{mm}\)` },
      ], T('A glove mode works by raising the gain and lowering the threshold, accepting more noise. Water is the opposite problem: a drop bridges neighboring electrodes and raises their capacitance, which the controller must tell apart from a finger lowering it.', '手袋モードは、利得を上げてしきい値を下げ、ノイズが増えるのを受け入れることで働きます。水は逆の問題です。水滴は隣り合う電極をつないで静電容量を上げるので、コントローラーはそれを、静電容量を下げる指と区別しなければなりません。'));
      L.view3d(ctx, v, {
        host: st.v3, aspect: wide ? 0.72 : 1.05, maxH: 640, maxPolar: 1.55, camera: wide ? [-9.5, -17.5, 9.6] : [-9.5, -17.5, 9.6], target: wide ? [0.3, 0.2, 2.45] : [0.1, 0, 2.6], fov: wide ? 23.4 : 25.5, scale: 5,
        label: T('3D exploded view of a touchscreen stack with a finger. Drag to rotate.', '指とタッチスクリーンの層の 3D 分解図。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; const k = (st.stk = buildStack(S)); S._floorZ = -0.02;
          st.hdl = S.handle([0, 0, 3], { c: 'hl', r: 0.13, plane: [[0, 0, 1], [0, 0, 3]], onDrag: (p) => { ctx.set('fx', clamp(Math.round((p.x / k.K + W / 2) * 10) / 10, 2.5, W - 2.5), true); ctx.set('fy', clamp(Math.round(((p.y + 1.1) / k.K + H / 2) * 10) / 10, 2.5, H - 2.5)); return st.spot; } });
          const X = k.w / 2 + 0.25, tag = (en, jp, z) => S.label(T(en, jp), wide ? [X + 1.0, -2.6, z + 0.12] : [X + 0.5, -3.0, z + 0.3], { small: true, to: [X - 0.08, -2.3, z] }); tag('cover glass', 'カバーガラス', k.zG + 0.05); tag('drive rows', '駆動行', k.zR); tag('sense columns', '検出列', k.zS); tag('display', 'ディスプレイ', k.zD - 0.05);
        },
        update(S) { const [x, y, z] = st.stk.set(v.fx, v.fy, a, v.t, v.gap); st.spot = [x, y - 1.1, z + 0.08]; st.hdl.setPlane([0, 0, 1], [0, 0, z + 0.08]); st.hdl.at(st.spot); S.invalidate(); },
        fallback() {
          st.flat = true; st.v3.replaceChildren(); const f2 = L.fig(st.v3, { x: [0, W], y: [0, H], equal: true, maxH: 420, grid: false });
          frame(v.fx, v.fy, a, t, 0).forEach((q, k2) => { const i = k2 % GRID.nx, j = Math.floor(k2 / GRID.nx); f2.rect(i * GRID.p + 0.25, j * GRID.p + 0.25, GRID.p - 0.5, GRID.p - 0.5, { c: 'c1', fill: 'c1', fo: clamp(q / DC0, 0, 1) * 0.95 + 0.04, w: 0.4 }); }); f2.circle(v.fx, v.fy, a, { c: 'hl', w: 2.2 });
        },
      });
    },
  };
})();
