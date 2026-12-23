'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---------------- models (no DOM) ----------------
   * Hydrostatics of a hull given by its transverse sections, computed exactly for the polygons: at heel phi
   * (the +y side goes down) a point (y, z) of the ship frame sits at height Z = z cos(phi) - y sin(phi) - d above the
   * water, and at Y = y cos(phi) + z sin(phi) across. The immersed part of every section is clipped off, its area and
   * centroid integrated along the length by Simpson's rule, and the waterline height d found by bisection so that
   * the displaced volume stays fixed. Trim is held at zero. KN(phi) = Y of the centre of buoyancy, GZ = KN - Y_G.
   * Free surface: liquid in a rectangular tank keeps a level surface; its centroid is found the same way.
   */
  const RHO = 1.025, G0 = 9.81;
  // the ship: a 80 m general-cargo coaster with a flat bottom, bilge radius, parallel middle body and fine ends
  const SHIP = { L: 80, B: 13.6, D: 7.2, rb: 1.6, T: 5.0, KG: 4.6, k: 0.38 * 13.6 };
  function shipFactor(xi, zr) {   // xi = x/L in [-1/2, 1/2], zr = z/D
    if (xi > 0.18) { const s = Math.max(0, 1 - ((xi - 0.18) / 0.32) ** 2); return Math.pow(s, 0.45 + 0.9 * (1 - zr)); }
    if (xi < -0.28) { const s = 1 - 0.6 * ((-xi - 0.28) / 0.22) ** 2; return Math.pow(s, 1 + 2.2 * (1 - zr)); }
    return 1;
  }
  function makeShip(o = {}) {
    const H = { ...SHIP, ...o };
    const ymid = (z) => (z >= H.rb ? H.B / 2 : H.B / 2 - H.rb + Math.sqrt(Math.max(0, H.rb * H.rb - (H.rb - z) ** 2)));
    const zs = []; for (let j = 0; j <= 8; j++) zs.push(H.rb * (1 - Math.cos((j / 8) * (PI / 2)))); for (let j = 1; j <= 10; j++) zs.push(H.rb + ((H.D - H.rb) * j) / 10);
    H.half = (x, z) => ymid(z) * shipFactor(x / H.L, z / H.D);
    H.zs = zs;
    H.section = (x) => { const st = zs.map((z) => [H.half(x, z), z]); return [...st, ...st.slice().reverse().map(([y, z]) => [-y, z])]; };
    return H;
  }
  function makeBox(L0, B0, D0) { return { L: L0, B: B0, D: D0, half: () => B0 / 2, section: () => [[B0 / 2, 0], [B0 / 2, D0], [-B0 / 2, D0], [-B0 / 2, 0]] }; }
  // area and centroid of a polygon
  function polyAC(P) {
    let a = 0, cy = 0, cz = 0;
    for (let i = 0, n = P.length; i < n; i++) { const [y1, z1] = P[i], [y2, z2] = P[(i + 1) % n], c = y1 * z2 - y2 * z1; a += c; cy += (y1 + y2) * c; cz += (z1 + z2) * c; }
    a /= 2; return a === 0 ? { a: 0, y: 0, z: 0 } : { a: Math.abs(a), y: cy / (6 * a), z: cz / (6 * a) };
  }
  // keep the part of polygon P with z cos(phi) - y sin(phi) <= d (Sutherland-Hodgman)
  function clipBelow(P, phi, d) {
    const c = Math.cos(phi), s = Math.sin(phi), h = (p) => p[1] * c - p[0] * s - d, out = [];
    for (let i = 0, n = P.length; i < n; i++) {
      const A = P[i], B = P[(i + 1) % n], ha = h(A), hb = h(B);
      if (ha <= 0) out.push(A);
      if ((ha <= 0) !== (hb <= 0)) { const t = ha / (ha - hb); out.push([A[0] + t * (B[0] - A[0]), A[1] + t * (B[1] - A[1])]); }
    }
    return out;
  }
  const NST = 32;   // even number of Simpson intervals
  function stations(H) {
    if (H._st) return H._st;
    const st = []; for (let i = 0; i <= NST; i++) { const x = -H.L / 2 + (H.L * i) / NST; st.push({ x, P: H.section(x), w: (i === 0 || i === NST ? 1 : i % 2 ? 4 : 2) * (H.L / NST) / 3 }); }
    return (H._st = st);
  }
  function immersed(H, phi, d) {
    let V = 0, My = 0, Mz = 0;
    for (const s of stations(H)) { const c = polyAC(clipBelow(s.P, phi, d)); V += s.w * c.a; My += s.w * c.a * c.y; Mz += s.w * c.a * c.z; }
    return { V, y: V ? My / V : 0, z: V ? Mz / V : 0 };
  }
  function waterline(H, phi, V) {
    let lo = -H.B, hi = H.D + H.B;
    for (let it = 0; it < 44; it++) { const m = (lo + hi) / 2; if (immersed(H, phi, m).V < V) lo = m; else hi = m; }
    const d = (lo + hi) / 2, I = immersed(H, phi, d), c = Math.cos(phi), s = Math.sin(phi);
    return { d, By: I.y, Bz: I.z, KN: I.y * c + I.z * s, V: I.V };
  }
  const volumeAt = (H, T0) => immersed(H, 0, T0).V;
  // cross curve KN(phi) for a displaced volume, tabulated every degree from 0 to 90 (odd in phi)
  function knTable(H, V) {
    const key = V.toFixed(3); H._kn = H._kn || {}; if (H._kn[key]) return H._kn[key];
    const kn = [], wl = []; for (let k = 0; k <= 90; k++) { const w = waterline(H, k * DEG, V); kn.push(w.KN); wl.push(w); }
    const f = (phi) => { const a = Math.abs(phi) / DEG, i = Math.min(89, Math.floor(a)), t = Math.min(1, a - i); return Math.sign(phi) * lerp(kn[i], kn[i + 1], t); };
    const out = { kn, wl, f, V }; const ks = Object.keys(H._kn); if (ks.length > 40) delete H._kn[ks[0]]; H._kn[key] = out; return out;
  }
  // waterplane: transverse second moment and area at upright draft T0, and the metacentric radius BM = I/V
  function waterplane(H, T0) {
    let I = 0, A = 0;
    for (const s of stations(H)) { const yh = H.half(s.x, T0); I += (s.w * 2 * yh ** 3) / 3; A += s.w * 2 * yh; }
    const V = volumeAt(H, T0), Bz = immersed(H, 0, T0).z;
    return { I, A, V, KB: Bz, BM: I / V, KM: Bz + I / V, TPC: (A * RHO) / 100 };
  }
  // a rectangular tank (length lt, breadth bt, height ht, bottom at z0, centred) filled to fraction q; liquid centroid at heel
  function tankLiquid(tk, phi) {
    const P = [[tk.bt / 2, tk.z0], [tk.bt / 2, tk.z0 + tk.ht], [-tk.bt / 2, tk.z0 + tk.ht], [-tk.bt / 2, tk.z0]], A = tk.q * tk.bt * tk.ht;
    let lo = -40, hi = 40; for (let it = 0; it < 50; it++) { const m = (lo + hi) / 2; if (polyAC(clipBelow(P, phi, m)).a < A) lo = m; else hi = m; }
    const c = polyAC(clipBelow(P, phi, (lo + hi) / 2)); return { y: c.y, z: c.z, Y: c.y * Math.cos(phi) + c.z * Math.sin(phi), level: (lo + hi) / 2, poly: clipBelow(P, phi, (lo + hi) / 2) };
  }
  // the righting arm with a centre of gravity off the centerline and an optional free liquid mass
  // G = solid part (mass ms at (yg, zg)) + liquid (mass ml in tank tk, free or frozen at its upright centroid)
  function gzOf(H, kn, ms, yg, zg, ml = 0, tk = null, free = true) {
    const m = ms + ml, up = tk ? tankLiquid(tk, 0) : null;
    return (phi) => {
      const c = Math.cos(phi), s = Math.sin(phi);
      let YG = ms * (yg * c + zg * s);
      if (ml) YG += ml * (free ? tankLiquid(tk, phi).Y : up.y * c + up.z * s);
      return kn.f(phi) - YG / m;
    };
  }
  function rootOf(f, a, b) { let fa = f(a); for (let it = 0; it < 60; it++) { const m = (a + b) / 2, fm = f(m); if ((fm > 0) === (fa > 0)) { a = m; fa = fm; } else b = m; } return (a + b) / 2; }
  // the GZ curve of a loading: draft T0 (sets the displacement), KG; derived quantities and the IMO intact-stability criteria
  function gzCurve(H, T0, KG) {
    const V = volumeAt(H, T0), kn = knTable(H, V), gz = (phi) => kn.f(phi) - KG * Math.sin(phi), wp = waterplane(H, T0);
    const pts = []; for (let k = 0; k <= 90; k++) pts.push([k, gz(k * DEG)]);
    let iMax = 0; for (let k = 1; k <= 90; k++) if (pts[k][1] > pts[iMax][1]) iMax = k;
    let vanish = 90; for (let k = Math.max(1, iMax); k <= 90; k++) if (pts[k][1] <= 0) { vanish = k - 1 + pts[k - 1][1] / (pts[k - 1][1] - pts[k][1]); break; }
    if (pts[1][1] <= 0) vanish = 0;
    const area = (a, b) => { let s = 0; const n = Math.round((b - a) * 4); for (let i = 0; i < n; i++) { const x0 = a + (i * (b - a)) / n, x1 = a + ((i + 1) * (b - a)) / n; s += ((gz(x0 * DEG) + gz(x1 * DEG)) / 2) * (x1 - x0) * DEG; } return s; };
    const GM = wp.KM - KG, phiF = 40, A30 = area(0, 30), A40 = area(0, phiF), A3040 = A40 - A30;
    const deckEdge = (Math.atan2(H.D - T0, H.B / 2) / DEG);
    const crit = [
      { k: 'A30', v: A30, min: 0.055 }, { k: 'A40', v: A40, min: 0.09 }, { k: 'A3040', v: A3040, min: 0.03 },
      { k: 'GZ30', v: gz(30 * DEG), min: 0.2 }, { k: 'phiMax', v: iMax, min: 25 }, { k: 'GM', v: GM, min: 0.15 },
    ].map((c) => ({ ...c, ok: c.v >= c.min }));
    return { V, disp: RHO * V, kn, gz, pts, GM, KM: wp.KM, KB: wp.KB, BM: wp.BM, KG, T: T0, iMax, gzMax: pts[iMax][1], vanish, area, A30, A40, A3040, deckEdge, crit, pass: crit.every((c) => c.ok), wall: (phi) => Math.sin(phi) * (GM + 0.5 * wp.BM * Math.tan(phi) ** 2) };
  }
  const SHIPH = makeShip();
  // the deck load case of the first experiment: ship at its design draft with KG = 5.6 m, plus a load w (t) at (yL, zL)
  const TANK = { bt: 12, ht: 1.2, lt: 12, z0: 0.3, q: 0.5 };
  function loadCase(w, yL, nBox, tank) {
    const H = SHIPH, V0 = volumeAt(H, SHIP.T), D0 = RHO * V0, ml = tank ? 1.025 * TANK.q * TANK.bt * TANK.ht * TANK.lt : 0;
    const up = tankLiquid(TANK, 0), zL = H.D + 1.2 + (Math.max(1, nBox) * 2.59) / 2;
    const msolid = D0 - ml, zgs = (D0 * SHIP.KG - ml * up.z) / msolid;          // liquid included in the ship's upright KG
    const ms = msolid + w, yg = (w * yL) / ms, zg = (msolid * zgs + w * zL) / ms;
    const V = (D0 + w) / RHO, kn = knTable(H, V), gz = gzOf(H, kn, ms, yg, zg, ml, tank ? { ...TANK } : null, true);
    const gzFrozen = gzOf(H, kn, ms, yg, zg, ml, tank ? { ...TANK } : null, false);
    const gzSym = gzOf(H, kn, ms, 0, zg, ml, tank ? { ...TANK } : null, true);   // the same ship with the load on the centerline
    let phi = 0; if (Math.abs(gz(0)) > 1e-12) { const sg = gz(0) < 0 ? 1 : -1; let b = 0; for (let k = 1; k <= 89; k++) if (gz(sg * k * DEG) * gz(0) <= 0) { b = sg * k * DEG; break; } phi = b ? rootOf(gz, 0, b) : sg * 89 * DEG; }
    const KGt = (ms * zg + ml * up.z) / (ms + ml), wl = waterline(H, phi, V);
    const GMsolid = waterplane(H, wl0(H, V)).KM - KGt, FS = ml && tank ? (1.025 * (TANK.lt * TANK.bt ** 3) / 12) / (RHO * V) : 0;
    return { V, disp: RHO * V, ms, ml, yg, zg, zL, KG: KGt, phi, wl, gz, gzFrozen, gzSym, kn, GM: GMsolid, FS, GMf: GMsolid - FS, heelArm: (p) => ((w * yL) / (ms + ml)) * Math.cos(p) };
  }
  function wl0(H, V) { let lo = 0, hi = H.D; for (let it = 0; it < 50; it++) { const m = (lo + hi) / 2; if (volumeAt(H, m) < V) lo = m; else hi = m; } return (lo + hi) / 2; }
  // rolling in beam waves: phi'' + 2 zeta w0 phi' + (g/k^2) GZ(phi - alpha(t)) = 0, alpha = wave slope amplitude a0 sin(w t)
  function roll(gz, GM, k, zeta, Tw, a0, tEnd = 240, dt = 0.02) {
    const w0 = Math.sqrt((G0 * GM) / (k * k)), w = TAU / Tw, K = G0 / (k * k), out = [];
    let p = 0, q = 0, t = 0, capsized = false;
    const acc = (tt, pp, qq) => -2 * zeta * w0 * qq - K * gz(pp - a0 * Math.sin(w * tt));
    for (let i = 0; t <= tEnd + 1e-9; i++) {
      if (i % 5 === 0) out.push([t, p, a0 * Math.sin(w * t)]);
      const k1p = q, k1q = acc(t, p, q), k2p = q + 0.5 * dt * k1q, k2q = acc(t + 0.5 * dt, p + 0.5 * dt * k1p, q + 0.5 * dt * k1q);
      const k3p = q + 0.5 * dt * k2q, k3q = acc(t + 0.5 * dt, p + 0.5 * dt * k2p, q + 0.5 * dt * k2q), k4p = q + dt * k3q, k4q = acc(t + dt, p + dt * k3p, q + dt * k3q);
      p += (dt / 6) * (k1p + 2 * k2p + 2 * k3p + k4p); q += (dt / 6) * (k1q + 2 * k2q + 2 * k3q + k4q); t += dt;
      if (Math.abs(p) > 80 * DEG) { capsized = true; out.push([t, Math.sign(p) * 80 * DEG, a0 * Math.sin(w * t)]); break; }
    }
    const tail = out.filter((r) => r[0] > tEnd * 0.6), amp = tail.length ? Math.max(...tail.map((r) => Math.abs(r[1]))) : NaN;
    return { out, w0, Tn: TAU / w0, amp, capsized };
  }
  const rao = (r, zeta) => 1 / Math.sqrt((1 - r * r) ** 2 + (2 * zeta * r) ** 2);
  const M = { RHO, G0, SHIP, TANK, makeShip, makeBox, polyAC, clipBelow, immersed, waterline, volumeAt, knTable, waterplane, tankLiquid, gzOf, gzCurve, loadCase, roll, rao, rootOf, wl0, SHIPH };
  (window.LabModels = window.LabModels || {})['ship-stability'] = M;

  /* ---------------- shared drawing helpers ---------------- */
  const toEarth = (y, z, phi, d) => [y * Math.cos(phi) + z * Math.sin(phi), -y * Math.sin(phi) + z * Math.cos(phi) - d];
  // metacenter for a heeled ship: where the vertical through B crosses the centerline (upright: KB + BM)
  const metaZ = (By, Bz, phi, KM) => (Math.abs(phi) < 0.5 * DEG ? KM : Bz + (By * Math.cos(phi)) / Math.sin(phi));
  // midship section seen from ahead, in earth coordinates, with waterline, tank, B, G, M, Z
  function sectionView(f, o) {
    const { phi, d, G, B, KM, tankPoly, showTank } = o, H = SHIPH, sec = H.section(0), E = (p) => toEarth(p[0], p[1], phi, d);
    f.poly(sec.map(E), { c: 'muted', w: 1.6, fo: 0.08 });
    f.poly(clipBelow(sec, phi, d).map(E), { c: 'c1', w: 0, fo: 0.28, layer: 'under' });
    f.hline(0, { c: 'c1', w: 1.6 });
    if (showTank) { const tk = [[TANK.bt / 2, TANK.z0], [TANK.bt / 2, TANK.z0 + TANK.ht], [-TANK.bt / 2, TANK.z0 + TANK.ht], [-TANK.bt / 2, TANK.z0]]; f.poly(tk.map(E), { c: 'muted', w: 1, fo: 0 }); if (tankPoly && tankPoly.length > 2) f.poly(tankPoly.map(E), { c: 'c3', w: 0, fo: 0.55 }); }
    f.seg(E([0, -0.5]), E([0, H.D + 6]), { c: 'muted', dash: '4 4', w: 1 });
    const g = E(G), b = E(B), mz = metaZ(B[0], B[1], phi, KM), m = E([0, mz]);
    f.arrow(g, [g[0], g[1] - 3.2], { c: 'c2', w: 2.4 }); f.arrow(b, [b[0], b[1] + 3.2], { c: 'c1', w: 2.4 });
    f.seg([b[0], b[1]], [b[0], Math.max(b[1], m[1]) + 0.6], { c: 'c1', dash: '3 3', w: 1 });
    f.seg(g, [b[0], g[1]], { c: 'hl', w: 3.2 });
    f.dot(g[0], g[1], { c: 'c2', r: 5 }); f.dot(b[0], b[1], { c: 'c1', r: 5 }); if (Math.abs(mz) < 40) f.dot(m[0], m[1], { c: 'c3', r: 4.5 });
    f.text(g[0], g[1], 'G', { small: true, dx: -9, dy: -6, layer: 'main' }); f.text(b[0], b[1], 'B', { small: true, dx: -9, dy: 12, layer: 'main' });
    if (Math.abs(mz) < 40) f.text(m[0], m[1], 'M', { small: true, dx: 8, dy: -4, layer: 'main' }); f.text(b[0], g[1], 'Z', { small: true, dx: 6, dy: -6, layer: 'main' });
  }

  /* ================= 1. heel the ship: a load across the deck, the centre of buoyancy and a slack tank (3D) ================= */
  const CONT = { l: 12.19, b: 2.44, h: 2.59, x: -13 };
  D['ship-heel'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
      const w = v.w, yL = v.yL, free = Math.round(v.tank) === 1, nBox = Math.max(0, Math.ceil(w / 30 - 1e-9));
      const C = loadCase(w, yL, Math.max(1, nBox), free); st.C = C; st.v = v; st.nBox = nBox;
      const liq = tankLiquid(TANK, C.phi), ms = C.ms, ml = C.ml, up = tankLiquid(TANK, 0);
      const lq = free ? liq : { y: up.y, z: up.z, poly: up.poly };
      const Gs = [(ms * C.yg + ml * lq.y) / (ms + ml), (ms * C.zg + ml * lq.z) / (ms + ml)];
      st.geo = { phi: C.phi, d: C.wl.d, G: Gs, B: [C.wl.By, C.wl.Bz], KM: C.GM + C.KG, tankPoly: free ? liq.poly : up.poly };
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap2 = L.h('p', 'lab-cap', st.c1); st.g2 = L.h('div', '', st.c1);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      L.setText(st.cap1, T(tx`An 80 m general-cargo coaster floating at a draft of 5 m, cut open at midships: the forward half is drawn as a ghost so that the midship section, its immersed part (blue), the double-bottom ballast tank and the points G, B and M can be seen. Drag the gold ball on the stack of containers across the hatch; the ship rolls until the shifted center of buoyancy is again directly below the center of gravity.`, tx`喫水 5 m で浮かぶ全長 80 m の一般貨物船（コースター）を、船体中央で切り開いています。船首側の半分は半透明で描き、船体中央の断面、その水中部分（青）、二重底のバラストタンク、点 G、B、M が見えるようにしています。積み重ねたコンテナの金色の球をハッチの上で横へドラッグしてください。移動した浮心が再び重心の真下にくるまで、船は傾きます。`));
      L.setText(st.cap2, T(tx`Righting arm \(GZ\) of the ship with the load on the centerline (blue) against the heeling arm of the offset load, \(w\,y_L\cos\varphi/\Delta\) (orange). The ship comes to rest where they cross. With the ballast free to move, the dashed curve is what the righting arm would be if the ballast were held still.`, tx`荷を中心線上に置いたときの船の復原てこ \(GZ\)（青）と、横にずらした荷による傾斜てこ \(w\,y_L\cos\varphi/\Delta\)（オレンジ）です。船は両者が交わるところで静止します。バラストが動けるとき、破線はバラストを動かないようにした場合の復原てこです。`));
      L.setText(st.cap3, T(tx`The midship section seen from ahead, as the ship lies. Weight acts down through G, buoyancy up through B; the horizontal distance between the two lines is the arm \(GZ\). Drag the gold point to move the load.`, tx`船首側から見た船体中央の断面を、船の実際の姿勢で描いています。重さは G を通って下向きに、浮力は B を通って上向きにはたらき、2 本の線の水平距離が腕 \(GZ\) です。金色の点をドラッグすると荷が動きます。`));
      // GZ curves
      st.g2.replaceChildren();
      // plotted against the heel towards the load (the curves are odd in the heel)
      const sg = yL < 0 ? -1 : 1, xs = L.seq(171, (i) => -10 + i * 0.5), gzS = (a) => sg * C.gzSym(sg * a * DEG), hA = (a) => sg * C.heelArm(sg * a * DEG), gzF = (a) => sg * (C.gzFrozen(sg * a * DEG) + C.heelArm(sg * a * DEG));
      const gmax = Math.max(0.5, ...xs.map(gzS)) * 1.25;
      const f = L.fig(st.g2, { x: [-10, 75], y: [-0.4, gmax], aspect: 0.66, maxH: 300, xlabel: T(tx`heel towards the load \(\varphi\) (°)`, tx`荷の側への横傾斜 \(\varphi\)（°）`), ylabel: tx`\(GZ\) (m)` });
      f.hline(0, { c: 'muted', w: 1 });
      if (free) f.line(xs.map((a) => [a, gzF(a)]), { c: 'c3', w: 1.6, dash: '5 4' });
      f.line(xs.map((a) => [a, gzS(a)]), { c: 'c1', w: 2.6 });
      f.line(xs.map((a) => [a, hA(a)]), { c: 'c2', w: 2.2 });
      const pe = (sg * C.phi) / DEG; f.vline(pe, { c: 'hl', dash: '4 4', w: 1.2 }); f.dot(pe, hA(pe), { c: 'hl', r: 6 });
      // section view with a handle on the load
      st.g3.replaceChildren();
      const g = L.fig(st.g3, { x: [-11, 11], y: [-6.5, 12.5], equal: true, axes: false, grid: false, maxH: 330 });
      sectionView(g, { ...st.geo, showTank: true });
      const zL = C.zL, Ld = toEarth(yL, zL, C.phi, C.wl.d);
      g.poly([[-5.2, SHIPH.D], [5.2, SHIPH.D], [5.2, SHIPH.D + 1.2], [-5.2, SHIPH.D + 1.2]].map((p) => toEarth(p[0], p[1], C.phi, C.wl.d)), { c: 'muted', w: 1, fo: 0.25 });
      if (nBox) { const corners = [[yL - CONT.b / 2, SHIPH.D + 1.2], [yL + CONT.b / 2, SHIPH.D + 1.2], [yL + CONT.b / 2, SHIPH.D + 1.2 + nBox * CONT.h], [yL - CONT.b / 2, SHIPH.D + 1.2 + nBox * CONT.h]]; g.poly(corners.map((p) => toEarth(p[0], p[1], C.phi, C.wl.d)), { c: 'c4', w: 1.4, fo: 0.35 }); }
      g.handle(Ld[0], Ld[1], { c: 'hl', label: T('load', '荷'), onDrag: (X, Y) => { const yy = X * Math.cos(C.phi) - (Y + C.wl.d) * Math.sin(C.phi); ctx.set('yL', clamp(Math.round(yy * 10) / 10, -5.5, 5.5)); } });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('righting arm; buoyancy through B', '復原てこ、B を通る浮力') }, { c: 'c2', label: T('heeling arm; weight through G', '傾斜てこ、G を通る重さ') }, ...(free ? [{ c: 'c3', dash: true, label: T('ballast held still', 'バラストを固定した場合') }] : []), { c: 'hl', label: tx`\(GZ\)` }]);
      const capsize = Math.abs(C.phi) > 60 * DEG;
      ctx.readout([
        { k: T(tx`heel \(\varphi\)`, tx`横傾斜 \(\varphi\)`), v: tx`\(${fmt(C.phi / DEG, 1)}^\circ\)`, tone: capsize ? 'warn' : 'key' },
        { k: T(tx`displacement \(\Delta\)`, tx`排水量 \(\Delta\)`), v: tx`\(${fmt(C.disp, 0)}\ \mathrm{t}\)` },
        { k: tx`\(KG,\ KM\)`, v: tx`\(${fmt(C.KG, 2)},\ ${fmt(C.GM + C.KG, 2)}\ \mathrm{m}\)` },
        { k: T(tx`\(GM\), free-surface loss, effective \(GM\)`, tx`\(GM\)、自由表面による減少、実効 \(GM\)`), v: free ? tx`\(${fmt(C.GM, 3)}-${fmt(C.FS, 3)}=${fmt(C.GMf, 3)}\ \mathrm{m}\)` : tx`\(${fmt(C.GM, 3)}\ \mathrm{m}\)`, tone: (free ? C.GMf : C.GM) > 0.15 ? 'good' : 'warn' },
        { k: T('small-angle estimate', '小角度の見積もり'), v: tx`\(\tan\varphi\approx\dfrac{w\,y_L}{\Delta\,GM}=${fmt(Math.atan((w * yL) / (C.disp * (free ? C.GMf : C.GM))) / DEG, 1)}^\circ\)` },
      ], capsize
        ? T('The heeling arm is larger than any righting arm the hull can give: the ship would capsize. Real cargo is never stowed like this.', '傾斜てこが、船体が生み出せるどの復原てこよりも大きくなっています。船は転覆します。実際の貨物がこのように積まれることはありません。')
        : free
          ? T(tx`The ballast surface stays level, so the liquid runs to the low side and adds its own heeling moment. That costs \(\rho\,i/\nabla=${fmt(C.FS, 2)}\) m of metacentric height, more than a third of it, and the heel roughly doubles.`, tx`バラストの液面は水平に保たれるので、液体は低い側へ流れ込み、自らの傾斜モーメントを加えます。これでメタセンター高さが \(\rho\,i/\nabla=${fmt(C.FS, 2)}\) m、つまり 3 分の 1 以上失われ、傾斜はおよそ 2 倍になります。`)
          : T('With the ballast held still, only the shift of the center of buoyancy matters: the immersed wedge on the low side moves B across until it is under G again.', 'バラストを固定すると、効くのは浮心の移動だけです。低い側で水に入るくさび形の部分が B を横へ動かし、再び G の真下にきます。'));
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.9 : 0.52, maxH: 560, camera: (ctx.host.clientWidth || 900) < 560 ? [84, -70, 34] : [58, -50, 22], target: [-7, 0, 3.5], fov: 32,
        label: T('3D cutaway of a cargo ship heeling. Drag to rotate; drag the gold ball to move the containers across the deck.', '傾く貨物船の 3D 断面模型。ドラッグで回転でき、金色の球をドラッグするとコンテナが甲板の上を横に動きます。'),
        init(S) { st.flat = false; buildShip(S, st); },
        update(S) { st.target = st.geo.phi; if (S.reduced() || st.shown === undefined) { st.shown = st.target; place(S, st); } else S.animate((dt) => { const k = 1 - Math.exp(-Math.min(dt, 0.05) / 0.35); st.shown += (st.target - st.shown) * k; const done = Math.abs(st.target - st.shown) < 1e-4; if (done) st.shown = st.target; place(S, st); return !done; }); },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f2 = L.fig(st.v3, { x: [-11, 11], y: [-6.5, 12.5], equal: true, axes: false, grid: false, maxH: 360 });
          sectionView(f2, { ...st.geo, showTank: true });
        },
      });
    },
  };

  /* the 3D ship: hull lofted from the same sections the hydrostatics use, cut at midships */
  function hullPoint(H, u, v) {
    const x = -H.L / 2 + u * H.L, s = Math.abs(v), sg = v < 0 ? -1 : 1;
    let y, z;
    if (s < 0.18) { z = 0; y = (s / 0.18) * H.half(x, 0); }
    else if (s < 0.42) { const th = ((s - 0.18) / 0.24) * (PI / 2); z = H.rb * (1 - Math.cos(th)); y = H.half(x, z); }
    else { z = H.rb + ((H.D - H.rb) * (s - 0.42)) / 0.58; y = H.half(x, z); }
    return [x, sg * y, z];
  }
  function buildShip(S, st) {
    const TH = S.THREE, H = SHIPH, ship = new TH.Group(); st.ship = ship; S.add(ship);
    const red = new TH.Color('#9a3527'), navy = new TH.Color('#24323f'), white = new TH.Color('#e9ebec');
    const paint = (u, v, p) => (p[2] < H.T + 0.35 ? red : p[2] > H.D - 0.35 ? white : navy);
    const mk = (m) => { ship.add(m); return m; };
    // aft half solid, forward half as a ghost
    mk(S.surface((u, v) => hullPoint(H, u, v), { u: [0, 0.5], v: [-1, 1], nu: 48, nv: 64, colour: paint, rough: 0.5, coat: 0.35 }));
    const ghost = S.surface((u, v) => hullPoint(H, u, v), { u: [0.5, 1], v: [-1, 1], nu: 48, nv: 64, c: '#c9d4dc', opacity: 0.2, rough: 0.3 }); ghost.castShadow = false; ghost.userData.noOcclude = true; mk(ghost);
    const deckFn = (u, v) => { const x = -H.L / 2 + u * H.L; return [x, v * H.half(x, H.D), H.D]; };
    mk(S.surface(deckFn, { u: [0, 0.5], v: [-1, 1], nu: 30, nv: 6, c: '#71806f', rough: 0.8, coat: 0.1 }));
    const gd = S.surface(deckFn, { u: [0.5, 1], v: [-1, 1], nu: 30, nv: 6, c: '#c9d4dc', opacity: 0.16 }); gd.castShadow = false; gd.userData.noOcclude = true; mk(gd);
    // section faces: transom and the midship cut
    const face = (x, mat) => { const sh = new TH.Shape(H.section(x).map(([y, z]) => new TH.Vector2(y, z))); const g = new TH.ShapeGeometry(sh).rotateX(PI / 2).rotateZ(PI / 2); const m = new TH.Mesh(g, mat); m.position.x = x; return mk(m); };
    face(-H.L / 2, S.mat('#24323f', { rough: 0.5 })); face(0, S.mat('#c3c8cc', { rough: 0.7, coat: 0.1 }));
    // the double-bottom tank outline on the cut, and its liquid (rebuilt as it moves)
    const tk = [[TANK.bt / 2, TANK.z0], [TANK.bt / 2, TANK.z0 + TANK.ht], [-TANK.bt / 2, TANK.z0 + TANK.ht], [-TANK.bt / 2, TANK.z0], [TANK.bt / 2, TANK.z0]];
    const tl = S.polyline(tk.map(([y, z]) => [0.06, y, z]), { c: 'ink', w: 1.5 }); mk(tl);
    st.liqMat = S.mat('#2f7fa8', { rough: 0.2, coat: 0.6 }); st.liq = mk(new TH.Mesh(new TH.BufferGeometry(), st.liqMat));
    st.immMat = S.mat('c1', { opacity: 0.45, rough: 0.6 }); st.immMat.depthWrite = false; st.imm = mk(new TH.Mesh(new TH.BufferGeometry(), st.immMat)); st.imm.userData.noOcclude = true;
    // superstructure, hatches, funnel, rudder
    const box = (sx, sy, sz, x, y, z, mat, ghostly) => { const m = new TH.Mesh(new TH.BoxGeometry(sx, sy, sz), mat); m.position.set(x, y, z); m.castShadow = !ghostly; m.receiveShadow = true; if (ghostly) m.userData.noOcclude = true; return mk(m); };
    const wM = S.mat('#eeeeea', { rough: 0.45, coat: 0.4 }), glassM = S.mat('#1d2a35', { metal: 0.3, rough: 0.08, coat: 1 }), hatchM = S.mat('#33607d', { rough: 0.55, coat: 0.3 }), funM = S.mat('#2a2d31', { rough: 0.5 }), ghM = S.mat('#c9d4dc', { opacity: 0.16 });
    const DK = H.D;
    for (let t = 0; t < 3; t++) { box(10, 11.2, 2.5, -33.5, 0, DK + 1.3 + t * 2.6, wM); box(0.08, 9.6, 0.9, -28.45, 0, DK + 1.55 + t * 2.6, glassM); }
    box(5.5, 13.6, 2.5, -31.5, 0, DK + 1.3 + 3 * 2.6, wM); box(0.08, 12.8, 1.0, -28.7, 0, DK + 1.55 + 3 * 2.6, glassM);
    const fun = new TH.Mesh(new TH.CylinderGeometry(1.5, 1.7, 5, 28), funM); fun.rotation.x = PI / 2; fun.position.set(-36.5, 0, DK + 11.6); fun.castShadow = true; mk(fun);
    box(22, 10.4, 1.2, -13, 0, DK + 0.6, hatchM); box(24, 10.4, 1.2, 14, 0, DK + 0.6, ghM, true);
    box(4.2, 0.4, 5.2, -40.6, 0, 2.6, S.mat('#8f3a2c', { rough: 0.6 }));
    // the deck load: up to four 40 ft containers
    const cM = [S.mat('#b5402f', { rough: 0.6, coat: 0.2 }), S.mat('#2f6f96', { rough: 0.6, coat: 0.2 }), S.mat('#c58d2c', { rough: 0.6, coat: 0.2 }), S.mat('#4b7f3c', { rough: 0.6, coat: 0.2 })];
    st.boxes = cM.map((m, i) => box(CONT.l, CONT.b, CONT.h - 0.04, CONT.x, 0, DK + 1.2 + CONT.h * (i + 0.5), m));
    // the sea: a calm translucent surface at Z = 0
    const sea = new TH.Mesh(new TH.CircleGeometry(95, 96), S.mat('#165069', { opacity: 0.74, rough: 0.12, coat: 0.8 })); sea.material.depthWrite = false; sea.userData.noOcclude = true; sea.receiveShadow = true; S.add(sea);
    // markers in the midship plane (world coordinates)
    st.mG = S.sphere([0, 0, 0], 0.55, { c: 'c2' }); st.mB = S.sphere([0, 0, 0], 0.55, { c: 'c1' }); st.mM = S.sphere([0, 0, 0], 0.45, { c: 'c3' });
    st.aW = S.arrow([0, 0, 0], [0, 0, -4], { c: 'c2', r: 0.16 }); st.aB = S.arrow([0, 0, 0], [0, 0, 4], { c: 'c1', r: 0.16 });
    st.gzBar = S.tube([[0, 0, 0], [0, 1, 0]], { r: 0.2, c: 'hl' });
    // the markers are drawn over the hull and the sea so that they can be read through them
    for (const o of [st.mG, st.mB, st.mM, st.aW, st.aB, st.gzBar]) o.traverse((m) => { if (m.material) { m.material.depthTest = false; m.material.transparent = true; m.renderOrder = 20; m.castShadow = false; } });
    st.lG = S.label('G', [0, 0, 0], { c: 'c2', align: 'end', dy: 4 }); st.lB = S.label('B', [0, 0, 0], { c: 'c1', dy: 14 }); st.lM = S.label('M', [0, 0, 0], { c: 'c3' });
    st.h = S.handle([CONT.x, 0, DK + 4], { c: 'hl', r: 0.9, facing: true, label: T('load', '荷'), onDrag: (p) => {
      const ph = st.shown ?? 0, d = st.dShown ?? H.T, yy = p.y * Math.cos(ph) - (p.z + d) * Math.sin(ph);
      st.ctx.set('yL', clamp(Math.round(yy * 10) / 10, -5.5, 5.5));
    } });
    S.settle(3000);
  }
  function place(S, st) {
    const TH = S.THREE, H = SHIPH, C = st.C, ph = st.shown, free = Math.round(st.v.tank) === 1;
    const wl = waterline(H, ph, C.V), d = wl.d; st.dShown = d;
    st.ship.rotation.x = -ph; st.ship.position.z = -d;
    // liquid and immersed section
    const lq = free ? tankLiquid(TANK, ph) : tankLiquid(TANK, 0);
    if (lq.poly.length > 2) { const sh = new TH.Shape(lq.poly.map(([y, z]) => new TH.Vector2(y, z))); const g = new TH.ExtrudeGeometry(sh, { depth: TANK.lt / 2, bevelEnabled: false }).rotateX(PI / 2).rotateZ(PI / 2); g.translate(0.02, 0, 0); st.liq.geometry.dispose(); st.liq.geometry = g; }
    const im = clipBelow(H.section(0), ph, d); if (im.length > 2) { const g = new TH.ShapeGeometry(new TH.Shape(im.map(([y, z]) => new TH.Vector2(y, z)))).rotateX(PI / 2).rotateZ(PI / 2); g.translate(0.08, 0, 0); st.imm.geometry.dispose(); st.imm.geometry = g; }
    // centre of gravity with the liquid where it now is
    const Gy = (C.ms * C.yg + C.ml * lq.y) / (C.ms + C.ml), Gz = (C.ms * C.zg + C.ml * lq.z) / (C.ms + C.ml);
    const W = (y, z) => { const e = toEarth(y, z, ph, d); return [0.5, e[0], e[1]]; };
    const g = W(Gy, Gz), b = W(wl.By, wl.Bz), mz = metaZ(wl.By, wl.Bz, ph, C.GM + C.KG), m = W(0, clamp(mz, -5, 30));
    st.mG.at(g); st.mB.at(b); st.mM.at(m); st.lG.set(g); st.lB.set(b); st.lM.set(m);
    st.aW.set(g, [0, 0, -4]); st.aB.set(b, [0, 0, 4]);
    st.gzBar.update([g, [0.5, b[1], g[2]]]);
    st.boxes.forEach((bx, i) => { bx.visible = i < st.nBox; bx.position.y = st.v.yL; });
    const top = W(st.v.yL, H.D + 1.2 + Math.max(1, st.nBox) * CONT.h + 1.2); st.h.at([CONT.x, top[1], top[2]]);
    S.invalidate();
  }

  /* ================= 2. the GZ curve: righting arm against heel for a loading ================= */
  const CRIT = { A30: [tx`area to \(30^\circ\) \(\ge0.055\)`, tx`\(30^\circ\) までの面積 \(\ge0.055\)`, 'm rad'], A40: [tx`area to \(40^\circ\) \(\ge0.090\)`, tx`\(40^\circ\) までの面積 \(\ge0.090\)`, 'm rad'], A3040: [tx`area \(30^\circ\) to \(40^\circ\) \(\ge0.030\)`, tx`\(30^\circ\) から \(40^\circ\) の面積 \(\ge0.030\)`, 'm rad'], GZ30: [tx`\(GZ\) at \(30^\circ\) \(\ge0.20\)`, tx`\(30^\circ\) での \(GZ\) \(\ge0.20\)`, 'm'], phiMax: [tx`\(GZ_{\max}\) at \(\ge25^\circ\)`, tx`\(GZ_{\max}\) の角度 \(\ge25^\circ\)`, '°'], GM: [tx`\(GM_0\ge0.15\)`, tx`\(GM_0\ge0.15\)`, 'm'] };
  D['ship-gz-curve'] = {
    render(ctx, v) {
      const H = SHIPH, Cv = gzCurve(H, v.T, v.KG), ph = v.phi * DEG, w = waterline(H, ph, Cv.V);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`The midship section at heel \(\varphi\), with the waterline that keeps the displacement fixed. Drag G up or down to load the ship higher or lower; drag the gold point on the curve to heel it.`, tx`横傾斜 \(\varphi\) での船体中央の断面と、排水量を一定に保つ水線です。G を上下にドラッグすると、積み方を高くしたり低くしたりできます。曲線上の金色の点をドラッグすると船が傾きます。`));
      const f = L.fig(c1, { x: [-13, 13], y: [-11.5, 13], equal: true, axes: false, grid: false, maxH: 420 });
      sectionView(f, { phi: ph, d: w.d, G: [0, v.KG], B: [w.By, w.Bz], KM: Cv.KM, showTank: false });
      const gE = toEarth(0, v.KG, ph, w.d);
      f.handle(gE[0], gE[1], { c: 'c2', bounds: [-13, 13, -11.5, 13], label: 'G', onDrag: (X, Y) => ctx.set('KG', clamp(Math.round((X * Math.sin(ph) + (Y + w.d) * Math.cos(ph)) * 20) / 20, 3.5, 7)) });
      L.h('p', 'lab-cap', c2, T(tx`The righting arm \(GZ(\varphi)\). Its slope at the origin is \(GM\) (dotted line through \(57.3^\circ\)); the wall-sided formula (dashed) holds until the deck edge goes under. The shaded areas are the energy the ship can absorb, the quantities the IMO intact-stability code sets minimums for.`, tx`復原てこ \(GZ(\varphi)\) です。原点での傾きが \(GM\) です（\(57.3^\circ\) を通る点線）。舷側が垂直な場合の公式（破線）は、甲板の縁が水に入るまで成り立ちます。塗った面積は船が吸収できるエネルギーで、IMO の非損傷時復原性コードが最小値を定めている量です。`));
      const ymax = Math.max(0.6, Cv.gzMax * 1.35, Cv.GM * 1.15), ymin = Math.min(-0.25, Math.min(...Cv.pts.map((p) => p[1])) * 1.1);
      const g = L.fig(c2, { x: [0, 90], y: [ymin, ymax], aspect: 0.72, maxH: 360, xlabel: T(tx`heel \(\varphi\) (°)`, tx`横傾斜 \(\varphi\)（°）`), ylabel: tx`\(GZ\) (m)` });
      g.area(Cv.pts.filter((p) => p[0] <= 30).map((p) => [p[0], Math.max(0, p[1])]), { c: 'c1', fo: 0.22, base: 0 });
      g.area(Cv.pts.filter((p) => p[0] >= 30 && p[0] <= 40).map((p) => [p[0], Math.max(0, p[1])]), { c: 'c3', fo: 0.3, base: 0 });
      g.hline(0, { c: 'muted', w: 1 });
      g.line([[0, 0], [57.3, Cv.GM]], { c: 'muted', w: 1.3, dash: '2 3' }); g.dot(57.3, Cv.GM, { c: 'muted', r: 3 });
      g.line(L.sample(0, 70, 140, (a) => [a, Cv.wall(a * DEG)]).filter((p) => p[1] <= ymax), { c: 'c4', w: 1.6, dash: '6 4' });
      g.vline(Cv.deckEdge, { c: 'muted', w: 1, dash: '4 4' }); g.text(Cv.deckEdge, ymin, T('deck edge', '甲板の縁'), { small: true, anchor: 'start', dx: 4, dy: -6, c: 'muted', layer: 'main' });
      g.line(Cv.pts, { c: 'c1', w: 2.6 });
      if (Cv.vanish > 0 && Cv.vanish < 90) { g.dot(Cv.vanish, 0, { c: 'c2', r: 5 }); g.text(Cv.vanish, 0, tx`\(\varphi_v\)`, { small: true, dy: 16, layer: 'main' }); }
      g.handle(v.phi, Cv.gz(ph), { c: 'hl', axis: 'x', bounds: [0, 80, ymin, ymax], label: tx`\(\varphi\)`, onDrag: (x) => ctx.set('phi', clamp(Math.round(x), 0, 80)) });
      L.legend(ctx.host, [{ c: 'c1', label: tx`\(GZ(\varphi)\)` }, { c: 'c4', dash: true, label: T(tx`wall-sided \(\sin\varphi\,(GM+\tfrac12BM\tan^2\varphi)\)`, tx`舷側が垂直な場合 \(\sin\varphi\,(GM+\tfrac12BM\tan^2\varphi)\)`) }, { c: 'c2', label: T('weight through G; angle of vanishing stability', 'G を通る重さ、復原力消失角') }, { c: 'c3', kind: 'fill', label: T(tx`area \(30^\circ\) to \(40^\circ\)`, tx`\(30^\circ\) から \(40^\circ\) の面積`) }]);
      const items = [
        { k: T(tx`displacement, \(KM\), \(GM_0\)`, tx`排水量、\(KM\)、\(GM_0\)`), v: tx`\(${fmt(Cv.disp, 0)}\ \mathrm{t},\ ${fmt(Cv.KM, 2)},\ ${fmt(Cv.GM, 3)}\ \mathrm{m}\)`, tone: 'key' },
        { k: T(tx`\(GZ\) at \(\varphi=${fmt(v.phi, 0)}^\circ\)`, tx`\(\varphi=${fmt(v.phi, 0)}^\circ\) での \(GZ\)`), v: tx`\(${fmt(Cv.gz(ph), 3)}\ \mathrm{m}\)` },
        { k: T(tx`\(GZ_{\max}\), its angle, vanishing angle`, tx`\(GZ_{\max}\)、その角度、消失角`), v: tx`\(${fmt(Cv.gzMax, 3)}\ \mathrm{m},\ ${Cv.iMax}^\circ,\ ${fmt(Cv.vanish, 1)}^\circ\)` },
        ...Cv.crit.map((c) => ({ k: T(CRIT[c.k][0], CRIT[c.k][1]), v: `${fmt(c.v, 3)} ${CRIT[c.k][2]} ${c.ok ? '✓' : '✗'}`, tone: c.ok ? 'good' : 'warn' })),
      ];
      ctx.readout(items, Cv.GM <= 0
        ? T('G is above the metacenter: the upright ship is unstable and would loll over to one side, or capsize.', 'G がメタセンターより上にあります。直立した船は不安定で、どちらかへ傾いたまま（ロール）になるか、転覆します。')
        : Cv.pass
          ? T('This loading meets every IMO general intact-stability criterion. Raising G by a meter shrinks every area and can fail them all, which is why heavy deck cargo needs ballast low down.', 'この積み方は、IMO の一般的な非損傷時復原性基準をすべて満たしています。G を 1 m 上げるとすべての面積が小さくなり、すべての基準を満たさなくなることもあります。重い甲板貨物には、低い位置のバラストが必要になるのはそのためです。')
          : T(tx`At least one IMO criterion fails. A ship can be stable upright (\(GM>0\)) and still have too little reserve of righting energy to survive a gust or a large roll.`, tx`IMO の基準の少なくとも一つを満たしていません。直立状態では安定（\(GM>0\)）でも、突風や大きな横揺れに耐える復原エネルギーの余裕が足りないことがあります。`));
    },
  };

  /* ================= 3. rolling in beam seas: natural period, resonance and bilge keels ================= */
  const ZETA = [0.035, 0.09];
  D['ship-roll'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const H = SHIPH, Cv = gzCurve(H, SHIP.T, v.KG), keels = Math.round(v.keels) === 1, zeta = ZETA[keels ? 1 : 0], a0 = v.a0 * DEG, Tw = v.Tw;
      const GMp = Math.max(0.02, Cv.GM), R = roll(Cv.gz, GMp, SHIP.k, zeta, Tw, a0, 240), Tn = R.Tn, tEnd = R.out[R.out.length - 1][0];
      const lam = (G0 * Tw * Tw) / TAU, kw = TAU / lam, Aw = a0 / kw, ww = TAU / Tw;
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`The ship seen from astern in a regular beam sea of period \(T_w\). The waves are drawn to scale (wavelength \(\lambda=gT_w^2/2\pi\)); the ship's roll comes from integrating the full nonlinear equation with its own \(GZ\) curve.`, tx`周期 \(T_w\) の規則的な横波の中の船を、船尾側から見ています。波は実際の縮尺で描いています（波長 \(\lambda=gT_w^2/2\pi\)）。船の横揺れは、自身の \(GZ\) 曲線を使った非線形の方程式を積分して求めています。`));
      const f = L.fig(c1, { x: [-28, 28], y: [-12, 18], equal: true, axes: false, grid: false, maxH: 360 });
      L.h('p', 'lab-cap', c2, T(tx`Roll angle (blue) and wave slope (orange) over four minutes from rest. The ship starts upright, rings at its own period, then settles into the forced motion.`, tx`静止から 4 分間の横揺れ角（青）と波の傾斜（オレンジ）です。船は直立から始まり、固有周期で揺れたあと、強制された運動に落ち着きます。`));
      const amax = Math.max(8, ...R.out.map((r) => Math.abs(r[1]) / DEG)) * 1.12;
      const g = L.fig(c2, { x: [0, 240], y: [-amax, amax], aspect: 0.42, maxH: 200, xlabel: T(tx`\(t\) (s)`, tx`\(t\)（s）`), ylabel: T('degrees', '度') });
      g.hline(0, { c: 'muted', w: 1 });
      g.line(R.out.map((r) => [r[0], r[2] / DEG]), { c: 'c2', w: 1.4 });
      g.line(R.out.map((r) => [r[0], r[1] / DEG]), { c: 'c1', w: 2 });
      L.h('p', 'lab-cap', c2, T(tx`Response amplitude: steady roll per unit wave slope against wave period, from the linear theory \(1/\sqrt{(1-r^2)^2+(2\zeta r)^2}\) with \(r=T_n/T_w\), with and without bilge keels. The dot is the simulated ship. Drag it to change the wave period.`, tx`応答振幅：波の傾斜 1 あたりの定常な横揺れを波の周期に対して描いています。\(r=T_n/T_w\) としたときの線形理論 \(1/\sqrt{(1-r^2)^2+(2\zeta r)^2}\) を、ビルジキールがある場合とない場合で示しています。点はシミュレーションした船です。ドラッグすると波の周期が変わります。`));
      const raoMax = Math.min(20, 1 / (2 * ZETA[0])) * 1.1;
      const h = L.fig(c2, { x: [4, 24], y: [0, raoMax], aspect: 0.42, maxH: 200, xlabel: T(tx`wave period \(T_w\) (s)`, tx`波の周期 \(T_w\)（s）`), ylabel: tx`\(\varphi_a/\alpha_0\)` });
      for (const [z, c, dash] of [[ZETA[0], 'c1', keels], [ZETA[1], 'c3', !keels]]) h.line(L.sample(4, 24, 300, (T2) => [T2, Math.min(raoMax, rao(Tn / T2, z))]), { c, w: dash ? 1.4 : 2.4, dash: dash ? '5 4' : false });
      h.vline(Tn, { c: 'muted', w: 1, dash: '3 3' }); h.text(Tn, raoMax, tx`\(T_n\)`, { small: true, dx: 4, dy: 12, anchor: 'start', layer: 'main' });
      const yAmp = R.capsized ? raoMax : Math.min(raoMax, R.amp / a0);
      h.handle(Tw, yAmp, { c: 'hl', axis: 'x', bounds: [4, 24, 0, raoMax], label: tx`\(T_w\)`, onDrag: (x) => ctx.set('Tw', clamp(Math.round(x * 2) / 2, 4, 24)) });
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`roll \(\varphi\); bare hull \(\zeta=${ZETA[0]}\)`, tx`横揺れ \(\varphi\)、ビルジキールなし \(\zeta=${ZETA[0]}\)`) }, { c: 'c2', label: T(tx`wave slope \(\alpha\)`, tx`波の傾斜 \(\alpha\)`) }, { c: 'c3', label: T(tx`with bilge keels \(\zeta=${ZETA[1]}\)`, tx`ビルジキールあり \(\zeta=${ZETA[1]}\)`) }, { c: 'hl', kind: 'dot', label: T('simulated steady amplitude', 'シミュレーションの定常振幅') }]);
      // the rocking ship on the wave, drawn at time t
      const sec = H.section(0), at = (t) => { const i = clamp(Math.round(t / (R.out[1][0] - R.out[0][0])), 0, R.out.length - 1); return R.out[i]; };
      const draw = (t) => {
        f.clear('main');
        const eta = (Y) => Aw * Math.sin(kw * Y - ww * t), sea = L.sample(-28, 28, 160, (Y) => [Y, eta(Y)]);
        f.poly([[-28, -12], ...sea, [28, -12]], { c: 'c1', w: 1.6, fo: 0.2, layer: 'main' });
        const p = at(t)[1], z0 = eta(0) - SHIP.T * Math.cos(p);
        const E = (q) => [q[0] * Math.cos(p) + q[1] * Math.sin(p), -q[0] * Math.sin(p) + q[1] * Math.cos(p) + z0];
        f.poly(sec.map(E), { c: 'ink', w: 1.6, fill: 'plate', fo: 0.95, layer: 'main' });
        const deckL = E([-SHIP.B / 2, SHIP.D]), deckR = E([SHIP.B / 2, SHIP.D]), top = E([0, SHIP.D + 9]);
        f.poly([E([-4.5, SHIP.D]), E([4.5, SHIP.D]), E([4.5, SHIP.D + 7.5]), E([-4.5, SHIP.D + 7.5])], { c: 'ink', w: 1.2, fill: 'muted', fo: 0.35, layer: 'main' });
        f.seg(deckL, deckR, { c: 'ink', w: 2, layer: 'main' }); f.seg(E([0, 0]), top, { c: 'c2', w: 1.2, dash: '4 3', layer: 'main' });
        if (keels) { f.seg(E([-SHIP.B / 2 + 0.6, 0.3]), E([-SHIP.B / 2 - 0.3, -0.5]), { c: 'ink', w: 3, layer: 'main' }); f.seg(E([SHIP.B / 2 - 0.6, 0.3]), E([SHIP.B / 2 + 0.3, -0.5]), { c: 'ink', w: 3, layer: 'main' }); }
        g.clear('over'); g.vline(Math.min(t, 240), { c: 'hl', w: 1.6, layer: 'over' }); g.dot(Math.min(t, 240), p / DEG, { c: 'hl', r: 4.5, layer: 'over' });
        return p;
      };
      ctx.state.anim = L.animator(ctx.host, (dt, t, lb) => { const tt = Math.min(tEnd, t * 8); const p = draw(tt); lb.textContent = T(`t = ${fmt(tt, 0)} s, roll ${fmt(p / DEG, 1)}°`, `t = ${fmt(tt, 0)} s、横揺れ ${fmt(p / DEG, 1)}°`); return tt < tEnd; }, { autoplay: false, once: true, initialT: 1e6, playLabel: T('Play: four minutes in the swell', '再生：うねりの中の 4 分間') });
      const lin = a0 * rao(Tn / Tw, zeta);
      ctx.readout([
        { k: T(tx`natural period \(T_n=2\pi k/\sqrt{g\,GM}\)`, tx`固有周期 \(T_n=2\pi k/\sqrt{g\,GM}\)`), v: tx`\(${fmt(Tn, 2)}\ \mathrm{s}\)`, tone: 'key' },
        { k: T(tx`\(GM\), gyradius \(k\)`, tx`\(GM\)、回転半径 \(k\)`), v: tx`\(${fmt(Cv.GM, 3)},\ ${fmt(SHIP.k, 2)}\ \mathrm{m}\)`, tone: Cv.GM > 0.15 ? undefined : 'warn' },
        { k: T(tx`tuning \(T_n/T_w\), wavelength`, tx`同調比 \(T_n/T_w\)、波長`), v: tx`\(${fmt(Tn / Tw, 3)},\ ${fmt(lam, 0)}\ \mathrm{m}\)` },
        { k: T('steady roll amplitude: simulated, linear', '定常な横揺れの振幅：シミュレーション、線形理論'), v: R.capsized ? T('capsized', '転覆') : tx`\(${fmt(R.amp / DEG, 1)}^\circ,\ ${fmt(lin / DEG, 1)}^\circ\)`, tone: R.capsized || R.amp > 25 * DEG ? 'warn' : 'good' },
      ], R.capsized
        ? T('The roll grew past the angle of vanishing stability and the ship capsized. Resonance with low damping is how ships are lost in a beam sea: change the course, the speed or the period the ship sees.', '横揺れが復原力消失角を超えて大きくなり、船は転覆しました。減衰の小さい共振は、横波の中で船が失われる典型的な経路です。針路や速力を変えて、船が受ける波の周期を変えてください。')
        : Math.abs(Tn / Tw - 1) < 0.12
          ? T('Near resonance the wave pushes in step with the roll and only damping limits it: bilge keels, which shed vortices from the turn of the bilge, cut the amplitude by more than half. Away from resonance they hardly matter.', '共振の近くでは、波が横揺れと歩調を合わせて押し、振幅を抑えるのは減衰だけです。ビルジの湾曲部から渦を放つビルジキールは、振幅を半分以下にします。共振から離れると、ほとんど効きません。')
          : T(tx`A stiff ship (large \(GM\)) has a short natural period and rolls quickly and violently; a tender one rolls slowly and comfortably but has less margin. Masters judge \(GM\) from the roll period with exactly this formula.`, tx`\(GM\) の大きい硬い船は固有周期が短く、速く激しく揺れます。\(GM\) の小さい柔らかい船はゆっくり快適に揺れますが、余裕は小さくなります。船長は、まさにこの公式を使って横揺れ周期から \(GM\) を判断します。`));
    },
  };
})();
