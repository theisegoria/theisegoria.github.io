'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * Lengths in millimetres unless stated. Thin lens: 1/s + 1/v = 1/f. A point at distance d, with the lens focused at s,
   * images as a disc of diameter b = (f^2 / (N (s - f))) |d - s| / d. With an acceptable circle of confusion c the
   * hyperfocal distance is H = f^2/(N c) + f and the limits of sharpness are D_near = s(H - f)/(H + s - 2f),
   * D_far = s(H - f)/(H - s) (infinite once s >= H).
   * Sharpness against aperture: spherical aberration of a best-form single element blurs by about 0.067 f / N^3
   * (third-order result for n = 1.5); diffraction gives an Airy disc of diameter 2.44 lambda N.
   * Phase detection: light from the two halves of the aperture forms two images displaced by delta * 0.424 / N for a
   * sensor delta away from focus (0.424 D is the separation of the centroids of two half discs of diameter D).
   */
  const COC = 0.03;                                                   // full-frame sensor
  const imageDistance = (f, s) => (s * f) / (s - f);
  const blur = (f, N, s, d) => ((f * f) / (N * (s - f))) * (Math.abs(d - s) / d);
  const hyperfocal = (f, N, c = COC) => (f * f) / (N * c) + f;
  function dofLimits(f, N, s, c = COC) { const H = hyperfocal(f, N, c); return { H, near: (s * (H - f)) / (H + s - 2 * f), far: s >= H ? Infinity : (s * (H - f)) / (H - s) }; }
  const extension = (f, s) => (f * f) / (s - f);                    // how far the lens moves out from its infinity position
  const sphericalBlur = (f, N) => (0.067 * f) / N ** 3;              // mm, single best-form element
  const airy = (N, lambda = 550e-6) => 2.44 * lambda * N;            // mm
  const CORRECTION = 1 / 40;                                          // representative gain of a six-element design over one element
  const totalBlur = (f, N, corrected = true) => Math.hypot(sphericalBlur(f, N) * (corrected ? CORRECTION : 1), airy(N));
  function sweetSpot(f, corrected = true) { let best = 1, bv = Infinity; for (let N = 1; N <= 32; N += 0.05) { const b = totalBlur(f, N, corrected); if (b < bv) { bv = b; best = N; } } return { N: best, blur: bv }; }
  const pdShift = (delta, N) => (delta * 0.424) / N;                  // mm on the sensor between the two half-aperture images
  // contrast of a sine pattern of spatial frequency nu (cycles/mm) imaged through a uniform blur disc of diameter b: |2 J1(pi nu b)/(pi nu b)|
  const J1 = (x) => { if (Math.abs(x) < 1e-6) return x / 2; let s = 0; const n = 200; for (let i = 0; i < n; i++) { const t = ((i + 0.5) / n) * PI; s += Math.cos(t - x * Math.sin(t)); } return s / n; };
  const contrast = (nu, b) => { const x = PI * nu * b; return x < 1e-9 ? 1 : Math.abs((2 * J1(x)) / x); };
  /* A classic six-element double-Gauss prescription scaled to 50 mm: surfaces [radius, thickness to the next, index after it],
     light travelling towards +x, the stop at x = 0. */
  const SURF = [[28.10119, 4.375, 1.622], [76.1429, 0.25, 1], [18.84131, 6.25, 1.607], [Infinity, 1.9, 1.603], [12.11565, 8.1845, 1], [Infinity, 6.8735, 1], [-14.188655, 1.9, 1.603], [Infinity, 5.5, 1.62], [-18.96273, 0.25, 1], [88.70588, 3.5, 1.62], [-39.730715, 0, 1]];
  const SURFX = SURF.map((q, i) => SURF.slice(0, i).reduce((a, p) => a + p[1], 0) - 20.9595);
  // paraxial trace of a ray parallel to the axis: focal length, focus behind the last surface, both principal planes
  function paraxial(dir = 1) {
    const L0 = dir > 0 ? SURF.map((q, i) => [q[0], SURFX[i], i ? SURF[i - 1][2] : 1, q[2]]) : SURF.map((q, i) => [-q[0], -SURFX[i], q[2], i ? SURF[i - 1][2] : 1]).reverse();
    let y = 1, u = 0; L0.forEach(([Rr, x, n1, n2], i) => { u = (n1 * u - (Rr === Infinity || Rr === -Infinity ? 0 : (y * (n2 - n1)) / Rr)) / n2; if (i < L0.length - 1) y += u * (L0[i + 1][1] - x); });
    const xl = L0[L0.length - 1][1], xf = xl - y / u, f = -1 / u; return { f, focus: dir * xf, principal: dir * (xf - f) };
  }
  const BACK = paraxial().focus, FRONTP = paraxial(-1).principal;                // sensor position for a distant subject; front principal plane
  // exact meridional ray by Snell's law from [x, y] with direction angle a; returns the points on each surface and the final direction
  function trace(x, y, a) {
    let dx = Math.cos(a), dy = Math.sin(a), n = 1; const pts = [[x, y]];
    for (let i = 0; i < SURF.length; i++) {
      const Rr = SURF[i][0], n2 = SURF[i][2], v = SURFX[i], r = n / n2;
      if (Rr === Infinity) { y += (dy * (v - x)) / dx; x = v; dy *= r; dx = Math.sqrt(1 - dy * dy); }
      else { const ox = x - v - Rr, b = ox * dx + y * dy, D2 = b * b - (ox * ox + y * y - Rr * Rr); if (D2 < 0) return null; const t = -b - Math.sign(Rr) * Math.sqrt(D2); x += t * dx; y += t * dy; const nx = (x - v - Rr) / Rr, ny = y / Rr, co = -(dx * nx + dy * ny), k = 1 - r * r * (1 - co * co); if (k < 0) return null; const q = r * co - Math.sqrt(k); dx = r * dx + q * nx; dy = r * dy + q * ny; }
      pts.push([x, y]); n = n2;
    }
    return { pts, dx, dy, cross: x - (y * dx) / dy };
  }
  // the six elements for drawing: [x of front vertex, R1, R2, thickness, semi-diameter]
  const ELEMENTS = [[0, 1, 14], [2, 3, 12.7], [3, 4, 9.6], [6, 7, 9.4], [7, 8, 11], [9, 10, 11.6]].map(([i, j, sd]) => [SURFX[i], SURF[i][0], SURF[j][0], SURFX[j] - SURFX[i], sd]);
  const sag = (R, r) => (R === Infinity ? 0 : Math.sign(R) * (Math.abs(R) - Math.sqrt(Math.max(0, R * R - r * r))));
  const M = { SURF, SURFX, paraxial, trace, BACK, FRONTP, COC, imageDistance, blur, hyperfocal, dofLimits, extension, sphericalBlur, airy, totalBlur, sweetSpot, pdShift, J1, contrast, ELEMENTS, sag, CORRECTION };
  (window.LabModels = window.LabModels || {})['camera-lenses'] = M;

  const FS = [24, 35, 50, 85, 135], NS = [1.4, 1.8, 2, 2.8, 4, 5.6, 8, 11, 16, 22];
  const dist = (mm) => (mm === Infinity ? '∞' : mm >= 1000 ? fmt(mm / 1000, 2) + ' m' : fmt(mm / 10, 1) + ' cm');

  /* ================= 1. depth of field ================= */
  D['lens-depth-of-field'] = {
    render(ctx, v) {
      const f = FS[v.f], N = NS[v.N], s = 10 ** v.ls * 1000, R = dofLimits(f, N, s), lx = (mm) => Math.log10(mm / 1000);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Size of the blur disc on the sensor for a point at each distance, with a \(${f}\) mm lens at \(f/${N}\) focused on the gold point. Everything whose blur stays under the dashed line, 0.03 mm on a full-frame sensor, looks sharp: that range (shaded) is the depth of field. Drag the gold point to refocus.`, tx`\(${f}\) mm のレンズを \(f/${N}\) にして金色の点にピントを合わせたとき、各距離にある点がセンサー上に作るぼけの円の大きさです。ぼけが破線（フルサイズセンサーで 0.03 mm）より小さいものはすべて鮮明に見えます。その範囲（色を付けた部分）が被写界深度です。金色の点をドラッグしてピントを合わせ直してください。`));
      const lb = (b) => clamp(Math.log10(Math.max(b, 1e-6)), -2.5, 1);
      const g = L.fig(c1, { x: [-0.6, 2], y: [-2.5, 1.35], pad: { l: c1.clientWidth < 520 ? 40 : 50, r: 20, t: 14, b: 44 }, aspect: 0.72, maxH: 360, xlabel: T('distance from the lens (m)', 'レンズからの距離（m）'), ylabel: T('blur disc (mm)', 'ぼけの円（mm）'), ticksX: [[-0.52, '0.3'], [0, '1'], [0.477, '3'], [1, '10'], [1.477, '30'], [2, '100']], ticksY: [[-2, '0.01'], [-1, '0.1'], [0, '1'], [1, '10']] });
      const x0 = clamp(lx(R.near), -0.6, 2), x1 = R.far === Infinity ? 2 : clamp(lx(R.far), -0.6, 2);
      g.rect(x0, -2.5, x1 - x0, 3.85, { c: 'c3', fill: 'c3', fo: 0.16, nostroke: true, layer: 'under' });
      g.hline(Math.log10(COC), { c: 'ink', dash: '5 4' }); g.text(1.95, Math.log10(COC), T('0.03 mm: looks sharp below this', '0.03 mm：これより下は鮮明'), { small: true, anchor: 'end', dy: -5 });
      g.line(L.sample(-0.6, 2, 400, (x) => lb(blur(f, N, s, 10 ** x * 1000))), { c: 'c1', w: 2.6 });
      g.handle(v.ls, -2.5, { c: 'hl', axis: 'x', bounds: [-0.52, 2, -2.5, 1], label: T('focus distance', 'ピント位置'), onDrag: (x) => ctx.set('ls', clamp(Math.round(x * 50) / 50, -0.52, 2)) });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Near and far limits of sharpness against the aperture, for this lens and focus distance. Stopping down widens the zone, until the far limit runs off to infinity at the hyperfocal aperture.`, tx`このレンズとピント位置での、絞りに対する鮮明な範囲の近い側と遠い側の限界です。絞るほど範囲は広がり、過焦点となる絞りで遠い側の限界は無限遠に達します。`));
      const l2 = Math.log2, XA = l2(1.4), XB = l2(22), AP = [1.4, 2, 2.8, 4, 5.6, 8, 11, 16, 22];
      const h = L.fig(c2, { x: [XA, XB], y: [-0.6, 2.25], pad: { l: c2.clientWidth < 520 ? 38 : 48, r: 20, t: 14, b: 44 }, aspect: 0.72, maxH: 360, xlabel: T('aperture (f-number)', '絞り（F 値）'), ylabel: T('distance (m)', '距離（m）'), ticksX: AP.map((n) => [l2(n), String(n)]), ticksY: [[-0.52, '0.3'], [0, '1'], [1, '10'], [2, '100']] });
      const lim = L.sample(XA, XB, 80, (x) => x).map(([x]) => { const q = dofLimits(f, 2 ** x, s); return [x, clamp(lx(q.near), -0.6, 2), q.far === Infinity ? 2 : clamp(lx(q.far), -0.6, 2)]; });
      h.poly([...lim.map((q) => [q[0], q[1]]), ...lim.slice().reverse().map((q) => [q[0], q[2]])], { c: 'c3', fill: 'c3', fo: 0.18, w: 0.5 });
      h.line(lim.map((q) => [q[0], q[1]]), { c: 'c1', w: 2.3 }); h.line(lim.map((q) => [q[0], q[2]]), { c: 'c2', w: 2.3 }); h.hline(v.ls, { c: 'hl', dash: '4 3' });
      h.dot(l2(N), clamp(lx(R.near), -0.6, 2), { c: 'c1', r: 5 }); h.dot(l2(N), R.far === Infinity ? 2 : clamp(lx(R.far), -0.6, 2), { c: 'c2', r: 5 });
      L.legend(ctx.host, [{ c: 'c1', label: T('blur disc; near limit', 'ぼけの円、近い側の限界') }, { c: 'c2', label: T('far limit', '遠い側の限界') }, { c: 'c3', kind: 'fill', label: T('acceptably sharp', '鮮明に見える範囲') }, { c: 'hl', dash: true, label: T('focus distance', 'ピント位置') }]);
      ctx.readout([
        { k: T('sharp from, to', '鮮明な範囲'), v: `${dist(R.near)} … ${dist(R.far)}`, tone: 'key' },
        { k: T('depth of field', '被写界深度'), v: R.far === Infinity ? '∞' : dist(R.far - R.near) },
        { k: T(tx`hyperfocal distance \(f^2/(Nc)+f\)`, tx`過焦点距離 \(f^2/(Nc)+f\)`), v: dist(R.H) },
        { k: T('aperture diameter, lens extension for this focus', '絞りの直径、このピント位置でのレンズの繰り出し量'), v: tx`\(${fmt(f / N, 1)}\ \mathrm{mm},\ ${fmt(extension(f, s), 2)}\ \mathrm{mm}\)` },
      ], T('Depth of field is not a property of the lens alone: it depends on how large a blur you agree to call sharp. Focus at the hyperfocal distance and everything from half that distance to the horizon is acceptably sharp, which is how fixed-focus cameras work.', '被写界深度はレンズだけで決まる性質ではありません。どれだけのぼけを鮮明とみなすかによって変わります。過焦点距離にピントを合わせると、その半分の距離から地平線まですべてが鮮明に写ります。固定焦点のカメラはこの仕組みを使っています。'));
    },
  };

  /* ================= 2. inside the lens: glass, iris and the sharpest aperture (3D) ================= */
  function buildLens(S) {
    const TH = S.THREE, g = new TH.Group(), K = 0.05, CUT = PI * 1.5, T0 = PI * 0.5;   // 1 unit = 20 mm; a quarter of every part is opened towards the camera
    const black = S.mat('#24262a', { metal: 0.35, rough: 0.46, coat: 0.25, side: TH.DoubleSide }), satin = S.mat('#1d1f22', { metal: 0.3, rough: 0.4, coat: 0.4, side: TH.DoubleSide }), chrome = S.mat('#d5d8dc', { metal: 1, rough: 0.2, side: TH.DoubleSide }), brass = S.mat('#c9a257', { metal: 0.95, rough: 0.32, side: TH.DoubleSide }), rubber = S.mat('#202123', { rough: 0.88, coat: 0, side: TH.DoubleSide });
    const cutA = S.mat('#8d929a', { metal: 0.6, rough: 0.5, coat: 0.1, side: TH.DoubleSide }), cutB = S.mat('#b04a35', { rough: 0.6, coat: 0.1, side: TH.DoubleSide }), white = S.mat('#e9e7e0', { rough: 0.6 });
    // coated glass: clear enough to see through, with a hard reflection; its cut faces are drawn more solid
    const glass = [S.mat('#cfe4f2', { opacity: 0.24, rough: 0.03, coat: 1, coatRough: 0.02, iridescence: 0.6, side: TH.FrontSide }), S.mat('#cfe4f2', { opacity: 0.24, rough: 0.03, coat: 1, coatRough: 0.02, iridescence: 0.6, side: TH.FrontSide })];
    const crown = S.mat('#a9cfe6', { opacity: 0.8, rough: 0.25, coat: 0.6, side: TH.DoubleSide, depthWrite: true }), flint = S.mat('#7fb0d2', { opacity: 0.84, rough: 0.25, coat: 0.6, side: TH.DoubleSide, depthWrite: true });
    const add = (m, p = g, cast = true) => { m.castShadow = cast; m.receiveShadow = cast; p.add(m); return m; };
    const section = (pts, mat, p) => { const sh = new TH.Shape(pts.map((q) => new TH.Vector2(q[0] * K, q[1] * K))), a = new TH.ShapeGeometry(sh, 1).rotateX(PI / 2), b = new TH.ShapeGeometry(new TH.Shape(pts.map((q) => new TH.Vector2(q[0] * K, -q[1] * K))), 1); add(new TH.Mesh(a, mat), p, false); add(new TH.Mesh(b, mat), p, false); };
    const lathe = (pts, mat, p = g, cap = cutA, full = false) => { const m = add(new TH.Mesh(new TH.LatheGeometry(pts.map((q) => new TH.Vector2(Math.max(q[1], 1e-3) * K, q[0] * K)), 120, full ? 0 : T0, full ? TAU : CUT).rotateZ(-PI / 2), mat), p); if (cap && !full) section(pts, cap, p); return m; };
    // ----- the optical unit: six elements in four groups, their black cell and the iris; it moves as one to focus -----
    const grp = new TH.Group(); g.add(grp);
    ELEMENTS.forEach(([x, R1, R2, t, sd], i) => {
      const pts = [], n = 26, e1 = Math.min(sd, Math.abs(R1) * 0.98), e2 = Math.min(sd, Math.abs(R2) * 0.98);
      for (let k = 0; k <= n; k++) { const r = (e1 * k) / n; pts.push([x + sag(R1, r), r]); } for (let k = n; k >= 0; k--) { const r = (e2 * k) / n; pts.push([x + t + sag(R2, r), r]); }
      const m = lathe(pts, glass[i % 2], grp, null); m.castShadow = false; m.renderOrder = 2; section(pts, i === 2 || i === 3 ? flint : crown, grp);
    });
    // the cell: a stepped tube with a seat and a retaining ring for each group
    const e = ELEMENTS, edge = (i, back) => e[i][0] + (back ? e[i][3] + sag(e[i][2], e[i][4]) : sag(e[i][1], e[i][4]));
    const cellO = 19.4, f0 = edge(0, false), b0 = edge(0, true), f1 = edge(1, false), b2 = edge(2, true), f3 = edge(3, false), b4 = edge(4, true), f5 = edge(5, false), b5 = edge(5, true);
    lathe([[f0 - 2.6, e[0][4] + 1.6], [f0 - 2.6, cellO], [b5 + 2.2, cellO], [b5 + 2.2, e[5][4] - 0.9], [b5 + 0.05, e[5][4] - 0.9], [b5 + 0.05, e[5][4]], [f5 - 0.05, e[5][4]], [f5 - 0.05, e[4][4]], [f3 - 0.05, e[4][4]], [f3 - 0.05, e[3][4] - 0.7], [f3 - 1.5, e[3][4] + 0.4], [1.3, 14.6], [-1.3, 14.6], [b2 + 1.2, e[2][4] + 0.4], [b2 + 0.05, e[2][4] - 0.8], [b2 + 0.05, e[1][4]], [f1 - 0.05, e[1][4]], [Math.min(b0, f1) - 0.05, e[0][4]], [f0 - 0.05, e[0][4]], [f0 - 0.05, e[0][4] - 0.8], [f0 - 1.4, e[0][4] + 0.4]], black, grp, cutB);
    // iris: seven curved blades on a ring; each is the part of a disc of radius RB inside the housing, pushed out to leave the opening
    const iris = new TH.Group(); grp.add(iris); const RB = 14, RC = 14.4, blades = [], bm = S.mat('#5d6168', { metal: 0.85, rough: 0.42, coat: 0, side: TH.DoubleSide });
    for (let k = 0; k < 7; k++) blades.push(add(new TH.Mesh(new TH.BufferGeometry(), bm), iris));
    const setIris = (rAp) => {
      blades.forEach((m, k) => {
        const th = (k / 7) * TAU, d = rAp + RB, cx = d * Math.cos(th), cy = d * Math.sin(th), pts = [];
        for (let i = 0; i <= 60; i++) { const a = th + PI + (i / 60 - 0.5) * 2.2, x = cx + RB * Math.cos(a), y = cy + RB * Math.sin(a); if (Math.hypot(x, y) <= RC) pts.push([x, y]); }
        const a0 = pts.length ? Math.atan2(pts[pts.length - 1][1], pts[pts.length - 1][0]) : th + 0.6, a1 = pts.length ? Math.atan2(pts[0][1], pts[0][0]) : th - 0.6; let da = a1 - a0; while (da > PI) da -= TAU; while (da < -PI) da += TAU;
        for (let i = 1; i < 16; i++) { const a = a0 + (da * i) / 16; pts.push([RC * Math.cos(a), RC * Math.sin(a)]); }
        // the blades overlap like a fan: each one tilts slightly over the next
        const zOf = (x, y) => { let a = Math.atan2(y, x) - th; while (a > PI) a -= TAU; while (a < -PI) a += TAU; return 0.28 * a; };
        const pos = []; let mx = 0, my = 0; for (const q of pts) { mx += q[0]; my += q[1]; } mx /= pts.length; my /= pts.length;
        for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; pos.push(zOf(mx, my) * K, mx * K, my * K, zOf(...p) * K, p[0] * K, p[1] * K, zOf(...q) * K, q[0] * K, q[1] * K); }
        m.geometry.dispose(); m.geometry = new TH.BufferGeometry(); m.geometry.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); m.geometry.computeVertexNormals();
      });
    };
    // ----- the barrel, which stays with the camera: front ring with its filter thread, helicoid, focus ring, aperture ring, mount -----
    const thread = (x0, x1, r, n) => { const p = []; for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; p.push([x, r + (i % 2 ? 0.28 : 0)]); } return p; };
    lathe([[-19, 19.6], ...thread(-19, 12, 19.6, 62), [12, 21.6], [-19, 21.6]], brass, g, S.mat('#d9b566', { metal: 0.6, rough: 0.45, side: TH.DoubleSide }));
    lathe([[-25.5, 23.0], ...thread(-25.5, -21.5, 23.0, 12), [-21, 21.7], [25, 21.7], [25, 25.2], [16.2, 25.2], [16.2, 26.2], [9.4, 26.2], [9.4, 25.4], [-19.6, 25.4], [-20.2, 26.6], [-25.2, 26.6], [-25.5, 26.3]], satin, g, cutA);
    const ribs = []; for (let i = 0; i < 13; i++) { const x = -18.2 + i * 2.0; ribs.push([x, 27.0], [x + 0.25, 28.0], [x + 1.35, 28.0], [x + 1.6, 27.0]); } lathe([[-18.8, 25.5], [-18.8, 27.0], ...ribs, [8.6, 27.0], [8.6, 25.5]], rubber, g, S.mat('#4a4c50', { rough: 0.9, coat: 0, side: TH.DoubleSide }));
    { const n = 54, im = new TH.InstancedMesh(new TH.BoxGeometry(5.4 * K, 1.3 * K, 0.9 * K), satin, n), mx = new TH.Matrix4(), q = new TH.Quaternion(), ax = new TH.Vector3(1, 0, 0); for (let i = 0; i < n; i++) { const a = T0 + 0.05 + (i / (n - 1)) * (CUT - 0.1); mx.compose(new TH.Vector3(12.8 * K, -26.3 * Math.sin(a) * K, 26.3 * Math.cos(a) * K), q.setFromAxisAngle(ax, a), new TH.Vector3(1, 1, 1)); im.setMatrixAt(i, mx); } add(im); }
    { const n = 10, im = new TH.InstancedMesh(new TH.BoxGeometry(2.2 * K, 0.35 * K, 0.12 * K), white, n), mx = new TH.Matrix4(), q = new TH.Quaternion(), ax = new TH.Vector3(1, 0, 0); for (let i = 0; i < n; i++) { const a = PI * 0.56 + i * 0.13; mx.compose(new TH.Vector3(18.4 * K, -25.22 * Math.sin(a) * K, 25.22 * Math.cos(a) * K), q.setFromAxisAngle(ax, a), new TH.Vector3(1, 1, 1)); im.setMatrixAt(i, mx); } add(im, g, false); }
    lathe([[25, 18.6], [25, 25.0], [27.2, 25.0], [27.2, 23.2], [31.4, 23.2], [31.4, 20.6], [27.2, 20.6], [27.2, 18.6]], chrome, g, cutA);
    // the image sensor, 36 x 24 mm, on its carrier; its cover glass shows interference colors
    const box = (w, d, h, x, mat) => { const m = new TH.Mesh(new TH.BoxGeometry(w * K, d * K, h * K), mat); m.position.x = x * K; return add(m); };
    box(1.6, 45, 33, BACK + 1.6, S.mat('#2a2c31', { rough: 0.5, coat: 0.3 })); box(0.5, 40, 28, BACK + 0.7, S.mat('#8b8f96', { metal: 0.7, rough: 0.4 })); box(0.5, 36, 24, BACK + 0.25, S.mat('#25406b', { metal: 0.75, rough: 0.16, coat: 1, iridescence: 1 }));
    g.position.z = 1.45; S.add(g);
    return { g, grp, setIris, K };
  }
  D['lens-cutaway'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const f = 50, N = NS[v.N], s = 10 ** v.ls * 1000, ext = extension(f, s), sp = sweetSpot(f), b1 = totalBlur(f, N, false), b6 = totalBlur(f, N, true);
      L.setText(st.cap1, T(tx`A 50 mm lens of the classic six-element double-Gauss form, cut open: two groups of glass either side of the iris, in a cell that slides forward to focus on nearer things, with the sensor behind. Seven curved blades set the opening. The gold rays come from a point on the axis at the focus distance and are traced through every surface by Snell’s law; they show how the glass shares out the bending. This layout passes a beam of about \(f/2\) at most, so wider settings are drawn at \(f/2\).`, tx`古典的な 6 枚構成のダブルガウス型 50 mm レンズの断面です。絞りの両側にガラスの群が二つあり、それを収めた鏡筒の内筒が近くのものにピントを合わせるために前へ繰り出します。後ろにあるのがセンサーです。7 枚の曲がった羽根が開口を決めます。金色の光線は、軸上のピント位置にある点から出て、すべての面でスネルの法則に従って追跡したもので、屈折が各ガラスに分担される様子を示します。この構成が通せる光束はおよそ \(f/2\) までなので、それより明るい設定も \(f/2\) で描いています。`));
      L.setText(st.cap2, T(tx`Smallest spot the lens can form at the center of the picture against aperture. Wide open, spherical surfaces focus the edge of the lens short of its middle (aberration, falling as \(1/N^3\)); stopped far down, the opening itself spreads the light (diffraction, rising as \(N\)). Six elements push the first limit down forty-fold; nothing moves the second. Drag the gold point.`, tx`画面の中心でレンズが作れる最小の点の大きさを、絞りに対して描いています。開放では、球面がレンズの縁を通る光を中心より手前に集めてしまいます（収差、\(1/N^3\) で減少）。大きく絞ると、開口そのものが光を広げます（回折、\(N\) に比例して増加）。6 枚のレンズは一つ目の限界を 40 分の 1 に下げますが、二つ目は何をしても動きません。金色の点をドラッグしてください。`));
      st.g2.replaceChildren();
      const li = (b) => clamp(Math.log10(b * 1000), 0, 3.2);
      const l2 = Math.log2, XA = l2(1.4), XB = l2(22), near = (x) => { let k = 0; NS.forEach((n, i) => { if (Math.abs(l2(n) - x) < Math.abs(l2(NS[k]) - x)) k = i; }); return k; };
      const g = L.fig(st.g2, { x: [XA, XB], y: [0, 3.5], aspect: 0.95, maxH: 430, xlabel: T('aperture (f-number)', '絞り（F 値）'), ylabel: T('spot diameter (µm)', '点の直径（µm）'), ticksX: [1.4, 2, 2.8, 4, 5.6, 8, 11, 16, 22].map((n) => [l2(n), String(n)]), ticksY: [[0, '1'], [1, '10'], [2, '100'], [3, '1000']] });
      const xs = (fn) => L.sample(XA, XB, 120, (x) => li(fn(2 ** x)));
      g.hline(Math.log10(4), { c: 'muted', dash: '2 4' }); g.text(XB - 0.05, Math.log10(4), T('one 4 µm pixel', '4 µm の画素 1 個'), { small: true, anchor: 'end', dy: -5 });
      g.line(xs((n) => airy(n)), { c: 'c3', w: 1.8, dash: '5 4' }); g.line(xs((n) => totalBlur(f, n, false)), { c: 'c2', w: 2 }); g.line(xs((n) => totalBlur(f, n, true)), { c: 'c1', w: 2.8 });
      g.handle(l2(N), li(b6), { c: 'hl', axis: 'x', bounds: [XA, XB, 0, 3.2], label: T('aperture', '絞り'), onDrag: (x) => ctx.set('N', near(x)) });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('six-element lens', '6 枚構成のレンズ') }, { c: 'c2', label: T('one spherical element', '球面レンズ 1 枚') }, { c: 'c3', dash: true, label: T(tx`diffraction limit \(2.44\lambda N\)`, tx`回折限界 \(2.44\lambda N\)`) }]);
      ctx.readout([
        { k: T('aperture diameter', '絞りの直径'), v: tx`\(${fmt(f / N, 1)}\ \mathrm{mm}\)` },
        { k: T('spot: one element, six elements', '点の大きさ：1 枚、6 枚'), v: tx`\(${fmt(b1 * 1000, 1)},\ ${fmt(b6 * 1000, 1)}\ \mu\mathrm{m}\)`, tone: 'key' },
        { k: T('sharpest aperture of the six-element lens', '6 枚構成のレンズが最も鮮明な絞り'), v: tx`\(f/${fmt(sp.N, 1)},\ ${fmt(sp.blur * 1000, 1)}\ \mu\mathrm{m}\)`, tone: 'good' },
        { k: T('lens moved forward to focus', 'ピント合わせの繰り出し量'), v: tx`\(${fmt(ext, 2)}\ \mathrm{mm}\)` },
      ], T('Every lens has a sweet spot a few stops down from wide open, where falling aberration meets rising diffraction. Small sensors with tiny pixels reach the diffraction limit sooner, which is why phone cameras do not stop down at all.', 'どのレンズにも、開放から数段絞ったところに最も鮮明な絞りがあります。減っていく収差と増えていく回折が出会う点です。画素の小さい小型センサーは早く回折限界に達するので、スマートフォンのカメラはまったく絞りません。'));
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.86 : 0.76, maxH: 560, camera: [-2.3, -7.05, 5.25], target: [0.44, 0, 1.33], fov: 29,
        label: T('3D cutaway of a camera lens with iris, traced rays and sensor. Drag to rotate.', '絞り、追跡した光線、センサーを示すカメラレンズの 3D 断面。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; st.lens = buildLens(S); const o = { small: true }, K = st.lens.K, zc = 1.45, phone = (ctx.host.clientWidth || 900) < 560;
          st.rays = S.lines([], { c: 'hl', opacity: 1, w: 2 }); st.rays.renderOrder = 6; st.spot = S.sphere([BACK * K, 0, zc], 0.022, { c: 'hl', glow: 0.8 });
          st.li = S.label(T('iris', '絞り'), [0.05, 0, 3.35], { ...o, align: 'middle', to: [0, 0, 2.05] }); S.label(T('focus ring', 'ピントリング'), [-0.02, -1.75, -0.2], { ...o, align: 'middle', to: [-0.4, -1.0, 0.5] });
          S.label(T('sensor', 'センサー'), [3.0, 0.3, 0.32], { ...o, align: 'middle', to: [BACK * K, -0.35, 0.95] }); S.label(T('mount', 'マウント'), [1.95, -1.6, 0.02], { ...o, align: 'middle', to: [1.47, -1.12, 1.2] });
          if (!phone) { S.label(T('helicoid', 'ヘリコイド'), [-1.15, 0, 3.2], { ...o, align: 'middle', to: [-0.6, -0.02, zc + 20.6 * K] }); S.label(T('aperture ring', '絞りリング'), [0.95, -1.65, -0.13], { ...o, align: 'middle', to: [0.64, -1.18, 0.75] }); }
        },
        update(S) {
          const K = st.lens.K, zc = 1.45, eMax = 12.5, hE = Math.min(eMax, f / N / 2), z0 = FRONTP - s, seg = []; let rStop = 0;
          const add = (h) => {                          // aim at the height h in the front principal plane, in the lens's own coordinates
            const a = Math.atan2(h, s), xs = -52, r = trace(xs, (xs - z0) * Math.tan(a), a); if (!r) return; const last = r.pts[r.pts.length - 1], xe = BACK + ext; if (h === hE) rStop = Math.abs(r.pts[6][1]);
            const P = [...r.pts, [xe, last[1] + ((xe - last[0]) * r.dy) / r.dx]];
            for (let i = 0; i + 1 < P.length; i++) { const A = P[i], B = P[i + 1], xa = (A[0] - ext) * K, xb = (B[0] - ext) * K; seg.push([[xa, -0.006, zc + A[1] * K], [xb, -0.006, zc + B[1] * K]], [[xa, -A[1] * K, zc + 0.006], [xb, -B[1] * K, zc + 0.006]]); }
          };
          for (const k of hE < 4 ? [1, 0.5] : [1, 0.75, 0.5, 0.25]) add(hE * k);
          st.lens.setIris(rStop * 1.02); st.lens.grp.position.x = -ext * K; st.rays.update(seg); st.li.set([0.05 - ext * K, 0, 3.35]); st.li.point([-ext * K, 0, zc + 0.62]); S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f2 = L.fig(st.v3, { x: [-34, 52], y: [-30, 30], equal: true, maxH: 360, axes: false, grid: false });
          for (const [x, R1, R2, t, sd] of ELEMENTS) { const a = L.sample(-sd, sd, 30, (r) => [x - ext + sag(R1, Math.abs(r)), r]), b = L.sample(sd, -sd, 30, (r) => [x - ext + t + sag(R2, Math.abs(r)), r]); f2.poly([...a, ...b], { c: 'c1', fill: 'c1', fo: 0.2, w: 1.4 }); }
          const hE = Math.min(12.5, f / N / 2); let ra = 1; for (const k of [1, 0.6, 0.2, -0.2, -0.6, -1]) { const h = hE * k, a = Math.atan2(h, s), xs = -30, r = trace(xs, (xs - FRONTP + s) * Math.tan(a), a); if (!r) continue; if (k === 1) ra = Math.abs(r.pts[6][1]); f2.line([...r.pts.map(([x, y]) => [x - ext, y]), [BACK, r.pts[11][1] + ((BACK + ext - r.pts[11][0]) * r.dy) / r.dx]], { c: 'hl', w: 1.4 }); }
          f2.seg([-ext, ra], [-ext, 15], { c: 'ink', w: 3 }); f2.seg([-ext, -ra], [-ext, -15], { c: 'ink', w: 3 }); f2.seg([BACK, -12], [BACK, 12], { c: 'c3', w: 4 });
        },
      });
    },
  };

  /* ================= 3. autofocus: phase detection and contrast ================= */
  D['phase-detect-af'] = {
    render(ctx, v) {
      const N = NS[v.N], delta = v.d, shift = pdShift(delta, N), b = Math.abs(delta) / N, nu = 10;
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Some pixels on the sensor are masked so they see only the left half of the lens, others only the right. Out of focus, the two halves form the same picture, here a blurred bright bar, displaced sideways. The displacement gives both how far the lens is from focus and in which direction, from a single exposure. Drag the gold point to move the lens.`, tx`センサーの一部の画素は、レンズの左半分だけ、または右半分だけが見えるように遮光されています。ピントが外れると、二つの半分は同じ像を横にずらして作ります。ここでは、ぼけた明るい帯の像です。このずれから、レンズがピントからどれだけ、どちら向きに外れているかが、一回の露光で分かります。金色の点をドラッグしてレンズを動かしてください。`));
      const prof = (x, sgn) => { const u = x - sgn * shift / 2, w = Math.max(0.004, b / 2), e = (t) => 0.5 * (1 + Math.tanh(t / (w * 0.6))); return 0.15 + 0.5 * e(u + 0.06) - 0.5 * e(u - 0.01) + 0.35 * (e(u - 0.07) - e(u - 0.085)) * (1 / (1 + w * 30)); };
      const f = L.fig(c1, { x: [-0.2, 0.2], y: [0, 1.05], pad: { l: c1.clientWidth < 520 ? 38 : 48, r: 20, t: 14, b: 44 }, aspect: 0.6, maxH: 300, xlabel: T('position on the sensor (mm)', 'センサー上の位置（mm）'), ylabel: T('signal', '信号') });
      f.line(L.sample(-0.2, 0.2, 300, (x) => prof(x, 1)), { c: 'c1', w: 2.3 }); f.line(L.sample(-0.2, 0.2, 300, (x) => prof(x, -1)), { c: 'c2', w: 2.3 });
      if (Math.abs(shift) > 0.004) f.arrow([-shift / 2 - 0.06, 0.82], [shift / 2 - 0.06, 0.82], { c: 'ink', w: 1.6 });
      f.text(-0.06, 0.82, tx`\(${fmt(shift * 1000, 0)}\ \mu\mathrm{m}\)`, { small: true, dy: -8 });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Contrast of fine detail (10 line pairs per mm) against the sensor’s distance from true focus. Contrast detection has only this curve: it must step the lens, see whether contrast rose, and step again, passing the peak to be sure of it. Phase detection reads the offset directly and moves there in one go.`, tx`センサーが真のピント位置からずれた距離に対する、細かい模様（1 mm あたり 10 本）のコントラストです。コントラスト検出が使えるのはこの曲線だけです。レンズを少し動かし、コントラストが上がったかどうかを見て、また動かし、頂上を一度通り過ぎて確かめなければなりません。位相差検出はずれを直接読み取り、一回でそこへ動きます。`));
      const g = L.fig(c2, { x: [-1.5, 1.5], y: [0, 1.05], aspect: 0.6, maxH: 300, xlabel: T('sensor distance from focus (mm)', 'ピント位置からのセンサーのずれ（mm）'), ylabel: T('contrast', 'コントラスト') });
      g.line(L.sample(-1.5, 1.5, 300, (x) => contrast(nu, Math.abs(x) / N)), { c: 'c3', w: 2.6 });
      const steps = []; { let x = -1.3, st = 0.2, best = 0, prev = 0; for (let i = 0; i < 24 && Math.abs(st) > 0.02; i++) { const c = contrast(nu, Math.abs(x) / N); steps.push(x); if (c > best) best = c; if (best > 0.3 && c < prev) { st = -st / 2; } prev = c; x += st; } }
      steps.forEach((q, i) => { g.dot(q, contrast(nu, Math.abs(q) / N), { c: 'c4', r: 3.4 }); if (i) g.seg([steps[i - 1], contrast(nu, Math.abs(steps[i - 1]) / N)], [q, contrast(nu, Math.abs(q) / N)], { c: 'c4', w: 1.1, dash: '3 3' }); });
      g.handle(delta, contrast(nu, b), { c: 'hl', axis: 'x', bounds: [-1.5, 1.5, 0, 1.05], label: T('lens position', 'レンズの位置'), onDrag: (xx) => ctx.set('d', clamp(Math.round(xx * 50) / 50, -1.5, 1.5)) });
      L.legend(ctx.host, [{ c: 'c1', label: T('pixels seeing the left half of the lens', 'レンズの左半分を見る画素') }, { c: 'c2', label: T('pixels seeing the right half', '右半分を見る画素') }, { c: 'c3', label: T('contrast of fine detail', '細かい模様のコントラスト') }, { c: 'c4', kind: 'dot', label: T('contrast-detection steps', 'コントラスト検出の探索') }]);
      ctx.readout([
        { k: T('blur disc', 'ぼけの円'), v: tx`\(${fmt(b * 1000, 0)}\ \mu\mathrm{m}\)` },
        { k: T(tx`displacement between the two images \(0.424\,\delta/N\)`, tx`二つの像のずれ \(0.424\,\delta/N\)`), v: tx`\(${fmt(shift * 1000, 1)}\ \mu\mathrm{m}\)`, tone: 'key' },
        { k: T('which way to move', '動かす向き'), v: Math.abs(delta) < 0.01 ? T('in focus', '合焦') : delta > 0 ? T('lens is too far forward: pull back', 'レンズが前に出すぎ：引く') : T('lens is too far back: push out', 'レンズが後ろすぎ：繰り出す') },
        { k: T('contrast detection needed', 'コントラスト検出に必要な回数'), v: T(`${steps.length} measurements`, `${steps.length} 回の測定`) },
      ], T('A wide aperture makes phase detection more sensitive, since the two halves of the lens are further apart, which is why cameras focus with the lens wide open and stop down only for the exposure.', '絞りを開くほど、レンズの二つの半分が離れるので、位相差検出の感度は高くなります。カメラが開放でピントを合わせ、露光のときだけ絞るのはそのためです。'));
    },
  };
})();
