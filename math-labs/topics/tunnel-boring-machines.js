'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180, GW = 9.81;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, seqOf = (n, f) => Array.from({ length: n }, (_, i) => f(i)), smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const tm = (x, d) => String(fmt(x, d)).replace(/−/g, '-');
  const isFlat = (st) => !!st.flat || !!st.__v3fallback || /[?&]flat\b/.test(location.search);

  /* ---------------- models (no DOM; m, kPa, minutes) ----------------
   * Machine: bore 7.1 m, concrete ring 6.8 m outside and 6.2 m inside, 1.6 m wide, seven segments and a key.
   * Muck: soil cut, loosened by a factor 1.2, leaves by a screw that moves a fixed volume a turn plus a leak in proportion to
   * the chamber pressure, so the pressure settles where in and out agree.
   * Face: earth at rest on its own weight, active earth pressure, hydrostatic water, support that grows with the muck's weight.
   * Settlement: Gaussian trough (Peck), cumulative along the drive. Lining: rings between two planes, tilted by the taper.
   */
  const MC = { Db: 7.1, De: 6.8, Di: 6.2, W: 1.6, A: (PI * 7.1 ** 2) / 4, swell: 1.2, Ds: 0.8, ds: 0.22, pitch: 0.63, fill: 0.8, leak: 0.0022, comp: 0.0045, gm: 14, gs: 20, build: 30, shield: 9.6 };
  const perTurn = (MC.fill * PI * (MC.Ds ** 2 - MC.ds ** 2) * MC.pitch) / 4;      // m3 of muck for each turn of the screw
  const qIn = (v) => (MC.A * v * MC.swell) / 1000;                                   // m3/min for an advance of v mm/min
  const qOut = (N, P) => perTurn * N + MC.leak * P;
  const settle = (v, N) => Math.max(0, (qIn(v) - perTurn * N) / MC.leak);            // steady pressure at the axis
  const pressureAt = (P0, v, N, t) => { const s = (qIn(v) - perTurn * N) / MC.leak, tau = MC.comp / MC.leak; return Math.max(0, s + (P0 - s) * Math.exp(-t / tau)); };
  // stresses at depth z with the water table at depth hw and friction angle phi
  function ground(z, hw, phi) { const u = GW * Math.max(0, z - hw), sv = MC.gs * z, se = sv - u, Ka = Math.tan(PI / 4 - (phi * DEG) / 2) ** 2; return { u, sv, se, Ka, sh: Ka * se }; }
  // allowed support at the tunnel axis: 1.5 sigma'_h + 1.05 u at the bottom of the face, sigma_v / 1.1 at the top
  function band(C, hw, phi) { const r = MC.Db / 2, a = ground(C + 2 * r, hw, phi), b = ground(C, hw, phi); return { lo: 1.5 * a.sh + 1.05 * a.u - MC.gm * r, hi: b.sv / 1.1 + MC.gm * r, axis: ground(C + r, hw, phi) }; }
  const Phi = (x) => { const t = 1 / (1 + 0.2316419 * Math.abs(x)), d = 0.3989422804 * Math.exp((-x * x) / 2), p = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return x > 0 ? 1 - p : p; };
  const KT = 0.5, trough = (C, vl) => { const i = KT * (C + MC.Db / 2), V = (vl / 100) * MC.A; return { i, V, smax: V / (Math.sqrt(TAU) * i) }; };
  // settlement (m) at y across and x ahead of the face
  const sink = (C, vl, x, y) => { const q = trough(C, vl); return q.smax * Math.exp((-y * y) / (2 * q.i * q.i)) * Phi(-x / q.i); };
  // total thrust (kN): the pressure on the bulkhead and friction along the shield
  const thrust = (P, C, hw, phi) => { const g = ground(C + MC.Db / 2, hw, phi); return P * MC.A + 0.3 * PI * MC.Db * MC.shield * 0.75 * g.se; };
  /* ---------- tapered rings ---------- */
  const NB = 16;                                                                     // bolt positions round the ring
  const taperAngle = (t) => t / 1000 / MC.De;
  const minRadius = (t) => (t > 0 ? MC.W / (2 * Math.tan(taperAngle(t) / 2)) : Infinity);
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], add3 = (a, b, k = 1) => a.map((x, i) => x + k * b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const turn = (v, k, a) => { const c = Math.cos(a), s = Math.sin(a), x = cross(k, v), d = dot(k, v) * (1 - c); return v.map((q, i) => q * c + x[i] * s + k[i] * d); };
  // rings with the key at angle th (clockwise from the top in the picture); the ring is narrowest at the key, so the drive bends toward it.
  // Each entry: middle point m, forward a, up u, right r of the ring's own middle plane, key angle
  function chain(n, t, A, B, o0 = [0, 0, 0], f0 = [0, -1, 0]) {
    let o = o0, f = f0, u = [0, 0, 1], r = [1, 0, 0]; const d = taperAngle(t), out = [];
    for (let i = 0; i < n; i++) { const th = ((i % 2 ? B : A) / NB) * TAU, k = add3(u.map((x) => x * Math.cos(th)), r, Math.sin(th)), ax = cross(f, k), step = (a) => { f = turn(f, ax, a); u = turn(u, ax, a); r = turn(r, ax, a); }; step(d / 2); const m = add3(o, f, MC.W / 2); out.push({ m, a: f, u, r, th }); o = add3(o, f, MC.W); step(d / 2); out[i].end = { o, f }; }
    return out;
  }
  const curveOf = (t, A, B) => { const a = (A / NB) * TAU, b = (B / NB) * TAU, x = (Math.sin(a) + Math.sin(b)) / 2, z = (Math.cos(a) + Math.cos(b)) / 2, m = Math.hypot(x, z), k = (taperAngle(t) / MC.W) * m; return { k, R: k > 1e-9 ? 1 / k : Infinity, dir: m > 1e-6 ? Math.atan2(x, z) : null, eff: m }; };
  // width of the ring at angle phi from its key, at radius rho
  const widthAt = (t, phi, rho = MC.De / 2) => MC.W - (t / 1000) * (rho / MC.De) * Math.cos(phi);
  const SEG = (() => { const key = 18, w = (360 - key) / 7, e = [-key / 2]; for (let i = 0; i < 8; i++) e.push(e[i] + (i === 0 ? key : w)); return e.map((x) => x * DEG); })();   // joints: key first, then seven
  // one full cycle: push for one ring width, then build; returns stroke, the segment being placed and how far it has come
  function cycle(v, t) { const push = (MC.W * 1000) / v, all = push + MC.build, q = ((t % all) + all) % all; if (q < push) return { phase: 'push', s: (q / push) * MC.W, n: 0, f: 0, push, all, q }; const k = ((q - push) / MC.build) * 8; return { phase: 'build', s: MC.W, n: Math.min(7, Math.floor(k)), f: k - Math.floor(k), push, all, q }; }
  const M = { MC, perTurn, qIn, qOut, settle, pressureAt, ground, band, Phi, trough, sink, thrust, NB, taperAngle, minRadius, chain, curveOf, widthAt, SEG, cycle };
  (window.LabModels = window.LabModels || {})['tunnel-boring-machines'] = M;

  function frameOf(ctx, make) { const st = ctx.state; if (!st.frame || !st.frame.isConnected) { st.anim?.stop(); st.anim = null; ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); make(st); } return st; }
  const wideOver = (s) => { s.cap1 = L.h('p', 'lab-cap', s.frame); s.v3 = L.h('div', '', s.frame); s.bar = L.h('div', '', s.frame); const row = L.h('div', 'lab-row', s.frame); s.c1 = L.h('div', 'lab-col', row); s.c2 = L.h('div', 'lab-col', row); s.cap2 = L.h('p', 'lab-cap', s.c1); s.g2 = L.h('div', '', s.c1); s.cap3 = L.h('p', 'lab-cap', s.c2); s.g3 = L.h('div', '', s.c2); s.leg = L.h('div', '', s.frame); };

  /* ---------------- 3D parts (scene unit 1 m, the drive runs along +x, the near half is cut away at y = 0) ---------------- */
  const kit = (S) => {
    const TH = S.THREE, V2 = (p) => new TH.Vector2(p[0], p[1]);
    const mesh = (g, m, p, x = 0, y = 0, z = 0) => { const q = new TH.Mesh(g, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; p.add(q); return q; };
    // surface of revolution about x from [x, r] points; the back half only unless full; a0, a1 angles from the top toward +y
    const lathe = (pts, a0 = 0, a1 = PI, seg = 48) => new TH.LatheGeometry(pts.map(([x, r]) => new TH.Vector2(Math.max(r, 1e-4), x)), seg, TAU - a1, a1 - a0).rotateZ(-PI / 2);
    // the two flat cuts of a half ring with section [x, r]
    const cuts = (pts, m, p) => { for (const s of [1, -1]) { const g = new TH.ShapeGeometry(new TH.Shape(pts.map(([x, r]) => new TH.Vector2(x, s * r)))).rotateX(PI / 2); const q = mesh(g, m, p, 0, -0.002, 0); q.castShadow = false; } };
    const inst = (g, m, n, p, shadow = true) => { const im = new TH.InstancedMesh(g, m, n), mx = new TH.Matrix4(), q = new TH.Quaternion(), e = new TH.Euler(), c = new TH.Vector3(), s = new TH.Vector3(); im.castShadow = shadow; im.receiveShadow = true; im.frustumCulled = false; im.put = (i, x, y, z, rx = 0, ry = 0, rz = 0, k = [1, 1, 1]) => { im.setMatrixAt(i, mx.compose(c.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), s.set(...k))); }; im.done = () => { im.instanceMatrix.needsUpdate = true; }; p.add(im); return im; };
    const box = (w, d, h, m, p, x, y, z) => mesh(new TH.BoxGeometry(w, d, h), m, p, x, y, z), cyl = (r, l, m, p, x, y, z, n = 28) => mesh(new TH.CylinderGeometry(r, r, l, n).rotateZ(PI / 2), m, p, x, y, z);
    return { TH, V2, mesh, lathe, cuts, inst, box, cyl };
  };
  const paints = (S) => ({ shell: S.mat('#c9ced3', { metal: 0.55, rough: 0.42, coat: 0.3 }), cut: S.mat('#b4482f', { rough: 0.55, coat: 0.2 }), head: S.mat('#2f7f86', { rough: 0.42, coat: 0.6 }), steel: S.mat('#a9b1b9', { metal: 0.95, rough: 0.24, coat: 0.1 }), dark: S.mat('#3a4149', { metal: 0.5, rough: 0.45 }), wear: S.mat('#8a6b42', { metal: 0.7, rough: 0.45 }), yellow: S.mat('#d9a02e', { rough: 0.42, coat: 0.6 }), muck: S.mat('#6d5138', { rough: 0.95, coat: 0 }), conc: S.mat('#c3c1ba', { rough: 0.85, coat: 0 }), concB: S.mat('#b3b1a9', { rough: 0.85, coat: 0 }), key: S.mat('#d8b04a', { rough: 0.7, coat: 0.1 }), grout: S.mat('#e4e1d8', { rough: 0.9, coat: 0 }), rubber: S.mat('#24272a', { rough: 0.8, coat: 0 }), blue: S.mat('#3f6fa8', { rough: 0.4, coat: 0.5 }) });
  // the cutting wheel: eight arms, a rim and an inner ring, disc cutters and scrapers; about 55 percent of it open
  function cutterhead(S, k, m) {
    const { TH, mesh, inst } = k, g = new TH.Group(), R = MC.Db / 2 - 0.02;
    const ring = (r0, r1, x0, x1) => mesh(k.lathe([[x0, r0], [x0, r1], [x1, r1], [x1, r0], [x0, r0]], 0, TAU, 96), m.head, g); ring(R - 0.28, R, -0.62, -0.02); ring(1.72, 2.0, -0.55, -0.06);
    mesh(k.lathe([[-0.62, 0.001], [-0.62, 0.75], [-0.05, 0.75], [0.06, 0.55], [0.2, 0.22], [0.24, 0.001]], 0, TAU, 48), m.head, g);
    const arm = new TH.ExtrudeGeometry(new TH.Shape([[0.6, -0.27], [R - 0.15, -0.36], [R - 0.15, 0.36], [0.6, 0.27]].map(k.V2)), { depth: 0.42, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }).rotateY(PI / 2).rotateX(0).translate(-0.5, 0, 0);    // extruded along +x, arm along -z
    const arms = inst(arm, m.head, 8, g); for (let i = 0; i < 8; i++) arms.put(i, 0, 0, 0, (i * PI) / 4); arms.done();
    const disc = new TH.LatheGeometry([[0.05, -0.05], [0.17, -0.05], [0.216, -0.012], [0.216, 0.012], [0.17, 0.05], [0.05, 0.05]].map(k.V2), 32), rr = [[1.05, 2.45], [1.45, 2.85], [1.25, 3.2], [2.25, 3.05]], cs = [], saddles = []; for (let i = 0; i < 8; i++) for (const r of rr[i % 4]) cs.push([i, r]);
    const cut = inst(disc, m.steel, cs.length, g), sad = inst(new TH.BoxGeometry(0.1, 0.34, 0.5), m.dark, cs.length, g); void saddles;
    cs.forEach(([i, r], j) => { const a = (i * PI) / 4, q = new TH.Matrix4().makeRotationX(a).multiply(new TH.Matrix4().makeTranslation(0.02, 0, -r)).multiply(new TH.Matrix4().makeRotationX(PI / 2)); cut.setMatrixAt(j, q); sad.put(j, -0.045, r * Math.sin(a), -r * Math.cos(a), a); }); cut.done(); sad.done();
    const scr = inst(new TH.ExtrudeGeometry(new TH.Shape([[0, 0], [0.16, 0.02], [0.02, 0.15]].map(k.V2)), { depth: 0.2, bevelEnabled: false }).translate(0, 0, -0.1), m.wear, 8 * 2 * 7, g); let j = 0;
    for (let i = 0; i < 8; i++) for (const s of [-1, 1]) for (let q = 0; q < 7; q++) { const a = (i * PI) / 4, r = 1.0 + q * 0.36, y = s * (0.29 + 0.025 * q), M4 = new TH.Matrix4().makeRotationX(a).multiply(new TH.Matrix4().makeTranslation(-0.06, y, -r)); if (s < 0) M4.multiply(new TH.Matrix4().makeScale(1, 1, 1)).multiply(new TH.Matrix4().makeRotationX(PI)); scr.setMatrixAt(j++, M4); } scr.done();
    return g;
  }
  // soil painted on a cut plane: layers with wavy borders, pebbles; ox slides the picture along the drive
  function soil(S, w, h, top, water, seed = 0) {
    const { fbm3 } = S.noise, hex = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)], mix = (a, b, t) => a.map((x, i) => lerp(x, b[i], clamp(t, 0, 1)));
    const LY = [[-2, '#7d6248', '#93765a'], [-9, '#c09a62', '#d2b07a'], [-19, '#8c8a78', '#a19e8a'], [-99, '#9a7a62', '#ae8f78']];
    return S.canvasTexture(1200, Math.round((1200 * h) / w), (u, v) => {
      const x = u * w, z = top - v * h, n = fbm3(x * 0.5 + seed, z * 1.6, 2 + seed, 4), s = fbm3(x * 4 + seed, z * 4.4, 7, 2), wob = 0.9 * (fbm3(x * 0.12 + seed, 3, 1, 3) - 0.5) + 0.25 * (fbm3(x * 0.9, 5, 2, 2) - 0.5);
      if (z > -0.45) return hex('#4d3a28'); const q = LY.findIndex((l) => z + wob > l[0]); let c = mix(hex(LY[q][1]), hex(LY[q][2]), n * 1.5 - 0.25); if (s > 0.68) c = mix(c, q === 1 ? [238, 220, 180] : [78, 70, 60], Math.min(0.75, (s - 0.68) * 4)); if (z < -water) c = mix(c, [70, 98, 122], 0.2); if (Math.abs(z + water) < 0.05) c = [70, 120, 170]; return c;
    });
  }

  /* ================= 1. the machine, cut open ================= */
  const TS = 40, SX = -1.15, SZ = -2.5, SA = 22 * DEG, SL = 10.2, RF = -6.6, ZC = 15 + MC.Db / 2;      // time scale; foot, slope and length of the screw; front of the last ring at the start of a push; depth of the axis
  const BC = 15, BW = 2, BF = 30;                                                       // cover, water table and friction angle in this lab
  D['tbm-cutterhead'] = {
    three: true,
    render(ctx, v) {
      const st = frameOf(ctx, wideOver), N = v.screw, adv = v.adv, P = settle(adv, N), B = band(BC, BW, BF), ok = P >= B.lo && P <= B.hi, rpm = v.rpm, Nb = (qIn(adv) - MC.leak * ((B.lo + B.hi) / 2)) / perTurn;
      L.setText(st.cap1, isFlat(st) ? T('The parts of an earth pressure machine, in section: cutting wheel, chamber, wall, screw, jacks and rings.', '土圧式シールドマシンの断面図です。カッターヘッド、チャンバー、隔壁、スクリュー、ジャッキ、リングを示しています。') : T(tx`A tunnel boring machine 7.1 m across, cut open lengthwise and driving to the right. The wheel cuts the soil, the chamber behind it stays full, and the screw lets the soil out. Jacks push off the last concrete ring. The view rides with the machine.`, tx`直径 7.1 m のシールドマシンを縦に切り開いた図で、右へ進んでいます。カッターヘッドが土を削り、その後ろのチャンバーは土で満たされ、スクリューが土を外へ出します。ジャッキは最後のコンクリートリングを押して進みます。視点は機械とともに動きます。`));
      L.setText(st.cap2, T(tx`Pressure in the chamber once soil in and soil out agree. The green band is what this ground needs. Drag the point: a faster screw lets the pressure fall.`, tx`入る土と出る土がつり合ったときのチャンバーの圧力です。緑の帯は、この地盤に必要な範囲です。点をドラッグしてください。スクリューを速く回すと圧力が下がります。`));
      L.setText(st.cap3, T('Position of the machine over three cycles: push for the width of a ring, stop, build the next ring, push again.', '3 サイクル分の機械の位置です。リング 1 つ分の幅を進み、止まって次のリングを組み立て、また進みます。'));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const f = L.fig(st.g2, { x: [2, 16], y: [0, 700], aspect: 0.62, maxH: 280, xlabel: T('screw speed (turns per minute)', 'スクリューの回転数（毎分）'), ylabel: 'kPa' });
      f.rect(2, B.lo, 14, B.hi - B.lo, { c: 'c3', fo: 0.22, nostroke: true, layer: 'under' }); f.text(15.8, 640, T('ground heaves', '地面が盛り上がる'), { small: true, anchor: 'end', c: 'muted', layer: 'main' }); f.text(2.3, 60, T('face caves in', '切羽が崩れる'), { small: true, anchor: 'start', c: 'muted', layer: 'main' });
      f.line(L.sample(2, 16, 200, (x) => [x, Math.min(720, settle(adv, x))]), { c: 'c1', w: 2.6 });
      f.handle(N, Math.min(690, P), { c: 'hl', axis: 'x', bounds: [2, 16, 0, 700], label: T('screw speed', 'スクリューの回転数'), onDrag: (x) => ctx.set('screw', clamp(Math.round(x * 10) / 10, 2, 16)) });
      const cy = cycle(adv, 0), t3 = 3 * cy.all, pos = (t) => (Math.floor(t / cy.all) + cycle(adv, t).s / MC.W) * MC.W, g = L.fig(st.g3, { x: [0, t3], y: [0, 5.2], aspect: 0.62, maxH: 280, xlabel: T('time (min)', '時間（分）'), ylabel: 'm' });
      g.line(seqOf(3, (i) => [[i * cy.all, i * MC.W], [i * cy.all + cy.push, (i + 1) * MC.W]]).flat().concat([[t3, 3 * MC.W]]), { c: 'c1', w: 2.6 }); for (let i = 0; i < 3; i++) g.rect(i * cy.all + cy.push, 0, MC.build, 5.2, { c: 'c2', fo: 0.12, nostroke: true, layer: 'under' });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('pressure; position', '圧力、位置') }, { c: 'c3', kind: 'fill', label: T('pressure the ground needs', '地盤に必要な圧力') }, { c: 'c2', kind: 'fill', label: T('building a ring', 'リングの組立て') }]);
      ctx.readout([
        { k: T('chamber pressure', 'チャンバーの圧力'), v: tx`\(${tm(Math.round(P), 0)}\ \mathrm{kPa}\)`, tone: ok ? 'good' : 'warn' },
        { k: T('needed', '必要な範囲'), v: tx`\(${tm(Math.round(B.lo), 0)}\text{ to }${tm(Math.round(B.hi), 0)}\ \mathrm{kPa}\)`.replace('\\text{ to }', T('\\text{ to }', '\\sim')) },
        { k: T('cut on each turn of the wheel', 'カッターヘッド 1 回転で削る厚さ'), v: tx`\(${tm(adv / rpm, 1)}\ \mathrm{mm}\)` },
        { k: T('soil coming in, loosened', '入ってくる土（ほぐれた体積）'), v: tx`\(${tm(qIn(adv), 2)}\ \mathrm{m^3/min}\)` },
        { k: T('thrust', '推力'), v: tx`\(${tm(thrust(P, BC, BW, BF) / 1000, 1)}\ \mathrm{MN}\)`, tone: 'key' },
        { k: T('one ring', 'リング 1 つ'), v: tx`\(${tm(cy.all, 0)}\ \mathrm{min}\)` },
      ], ok ? T('Soil leaves as fast as it is cut, and the full chamber props up the ground. The driver mostly watches this one number.', '土は削られるのと同じ速さで出ていき、満たされたチャンバーが地盤を支えます。運転者が主に見ているのは、この圧力です。') : P < B.lo ? T(tx`The screw empties the chamber faster than the wheel fills it. Slow it to about \(${tm(Nb, 1)}\) turns a minute, or push faster, before the ground follows the soil in.`, tx`カッターヘッドが満たすより速く、スクリューがチャンバーを空にしています。地盤が土と一緒に流れ込む前に、スクリューを毎分約 \(${tm(Nb, 1)}\) 回転に落とすか、速く進んでください。`) : T(tx`Soil is piling up in the chamber and pressing the ground ahead. Turn the screw faster, about \(${tm(Nb, 1)}\) turns a minute.`, tx`チャンバーに土がたまり、前方の地盤を押しています。スクリューを毎分約 \(${tm(Nb, 1)}\) 回転まで速くしてください。`));
      st.show = (t, rot, scr) => { const c = cycle(adv, t); g.clear('over'); g.dot(t % t3, pos(t % t3), { c: 'hl', r: 6, layer: 'over' }); st.tbm?.(c, t, rot, scr, adv); };
      if (st.tm === undefined) { st.tm = 0.55 * cy.push; st.rot = 0.2; st.scr = 0; } st.anim?.stop(); st.bar.replaceChildren();
      st.anim = L.animator(st.bar, (dt, _, lab) => { const c = cycle(adv, st.tm), m = (dt * TS) / 60, b = c.phase === 'build'; st.tm += b ? m * 4 : m; if (!b) { st.rot += rpm * m * TAU; st.scr += N * m * TAU * 0.25; } st.show(st.tm, st.rot, st.scr); lab.textContent = b ? T(`building the ring: segment ${c.n + 1} of 8 (160 times real speed)`, `リングの組立て：${c.n + 1}／8 個目（実際の 160 倍の速さ）`) : T(`pushing: ${fmt(c.s, 2)} m of 1.6 m (40 times real speed)`, `掘進中：1.6 m のうち ${fmt(c.s, 2)} m（実際の 40 倍の速さ）`); return true; }, { autoplay: true });
      const phone = (ctx.host.clientWidth || 900) < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.9 : 0.54, maxH: 600, camera: phone ? [9, -29, 10] : [7.4, -21, 6.2], target: phone ? [-4.6, 0, -0.4] : [-6.0, 0, -0.3], fov: 32, minPolar: 0.6, maxPolar: 1.62,
        label: T('3D cutaway of a tunnel boring machine driving through layered ground. Drag to rotate.', '地層を掘り進むシールドマシンの 3D 断面模型。ドラッグで回転できます。'),
        init(S) { st.flat = false; S.backdrop(); buildMachine(S, st); const c = S.controls, a0 = c.getAzimuthalAngle(); c.minAzimuthAngle = a0 - 0.85; c.maxAzimuthAngle = a0 + 0.75; },
        update() { st.show(st.tm, st.rot, st.scr); },
        fallback() { st.flat = true; st.v3.replaceChildren(); const s = L.fig(st.v3, { x: [-18, 5], y: [-5, 5], equal: true, axes: false, grid: false, maxH: 380 }); sectionFlat(s); st.show(st.tm, st.rot, st.scr); },
      });
    },
  };
  function sectionFlat(s) {
    const r = MC.Db / 2; s.rect(-18, -5, 23, 10, { c: 'c2', fo: 0.12, nostroke: true, layer: 'under' }); s.rect(-18, -r, 18, 2 * r, { c: 'plate', fill: 'plate', fo: 1, layer: 'under' });
    s.rect(-0.6, -r, 0.6, 2 * r, { c: 'c3', fo: 0.8 }); s.rect(-1.7, -r, 1.1, 2 * r, { c: 'c2', fo: 0.4 }); s.seg([-1.8, -r], [-1.8, r], { c: 'ink', w: 5 }); for (const q of [-1, 1]) { s.seg([-9.6, q * r], [0, q * r], { c: 'ink', w: 4 }); s.seg([-6.2, q * 3.1], [-3.4, q * 3.1], { c: 'c4', w: 7 }); s.seg([-7.5, q * 3.1], [-6.2, q * 3.1], { c: 'c4', w: 3 }); for (let i = 0; i < 6; i++) s.rect(-9.1 - 1.6 * i, q > 0 ? 3.1 : -3.4, 1.55, 0.3, { c: 'muted', fo: 0.7 }); }
    s.seg([SX, SZ], [SX - SL * Math.cos(SA), SZ + SL * Math.sin(SA)], { c: 'c1', w: 12 }); const t = (x, y, a) => s.text(x, y, a, { small: true, layer: 'over' }); t(0.2, 4.2, T('wheel', 'カッターヘッド')); t(-2.4, 4.2, T('chamber', 'チャンバー')); t(-5, 2.4, T('jacks', 'ジャッキ')); t(-13, 2.4, T('rings', 'リング')); t(-7, -1.2, T('screw', 'スクリュー'));
  }
  function buildMachine(S, st) {
    const k = kit(S), { TH, mesh, lathe, cuts, inst, box, cyl } = k, m = paints(S), root = new TH.Group(); S.add(root); const R = MC.Db / 2;
    // the ground: a slab behind the cut plane with the bore left out, its picture sliding back as the machine drives on
    const X0 = -19, X1 = 5.2, Z0 = -6.6, Z1 = 6.2, W = X1 - X0, H = Z1 - Z0, tex = soil(S, W, H, -ZC + Z1, BW), gm = S.mat('#ffffff', { map: tex, rough: 0.95, coat: 0 }); tex.wrapS = TH.MirroredRepeatWrapping;
    const face = new TH.Shape([[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1], [X0, R], [0.02, R], [0.02, -R], [X0, -R]].map(k.V2)), fg = new TH.ShapeGeometry(face), uvOf = (g, fx, fz) => { const p = g.attributes.position, u = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { u[2 * i] = (fx(p, i) - X0) / W; u[2 * i + 1] = (fz(p, i) - Z0) / H; } g.setAttribute('uv', new TH.BufferAttribute(u, 2)); return g; };
    uvOf(fg, (p, i) => p.getX(i), (p, i) => p.getY(i)); mesh(fg.rotateX(PI / 2), gm, root, 0, 0, 0).castShadow = false;
    const DY = 5.2, side = new TH.PlaneGeometry(DY, H).rotateX(PI / 2).rotateZ(PI / 2).translate(X1, DY / 2, (Z0 + Z1) / 2), topG = new TH.PlaneGeometry(W, DY).translate((X0 + X1) / 2, DY / 2, Z1); uvOf(side, (p, i) => X1 - p.getY(i), (p, i) => p.getZ(i)); uvOf(topG, (p, i) => p.getX(i), () => Z1 - 0.1); mesh(side, gm, root); mesh(topG, gm, root);
    mesh(new TH.CircleGeometry(R, 48, -PI / 2, PI).rotateX(PI / 2).rotateZ(PI / 2).translate(0.02, 0, 0), m.muck, root);
    // shield skin and its cut edges, bulkhead, soil in the chamber
    const skin = [[-9.6, 3.45], [-9.6, 3.53], [-0.7, 3.53], [-0.7, 3.42], [-6.2, 3.42], [-6.3, 3.45]]; mesh(lathe([...skin, skin[0]], 0, PI, 72), m.shell, root); cuts(skin, m.cut, root);
    const bulk = [[-1.86, 0.001], [-1.86, 3.42], [-1.7, 3.42], [-1.7, 0.001]]; mesh(lathe(bulk, 0, PI, 64), m.shell, root); cuts(bulk, m.cut, root); const chamb = [[-1.68, 0.001], [-1.68, 3.4], [-0.66, 3.4], [-0.66, 0.001]]; mesh(lathe(chamb, 0, PI, 64), m.muck, root); cuts(chamb, m.muck, root);
    const head = cutterhead(S, k, m); root.add(head);
    // main drive in the middle of the bulkhead: bearing housing and motors, none where the screw passes below
    mesh(lathe([[-1.86, 1.15], [-2.7, 1.15], [-2.7, 0.55], [-1.86, 0.55]], 0, TAU, 64), m.dark, root); for (let i = 0; i < 7; i++) { const a = -110 * DEG + (i * 220 * DEG) / 6; cyl(0.17, 0.95, m.blue, root, -3.15, 0.85 * Math.sin(a), 0.85 * Math.cos(a)); cyl(0.12, 0.2, m.steel, root, -3.7, 0.85 * Math.sin(a), 0.85 * Math.cos(a)); }
    // stiffening rings of the shield, behind the jacks
    for (const x of [-3.0, -5.6]) { const q = [[x - 0.12, 3.42], [x - 0.12, 3.3], [x + 0.12, 3.3], [x + 0.12, 3.42]]; mesh(lathe(q, 0, PI, 64), m.shell, root); cuts(q, m.cut, root); }
    // thrust jacks: fixed bodies, sliding rods, shoes on the ring; the ones in the cut-away half stop short of the cut
    const ja = seqOf(9, (i) => (8 + i * 20.5) * DEG), JR = 3.12; ja.forEach((a) => { cyl(0.15, 2.7, m.yellow, root, -4.5, JR * Math.sin(a), JR * Math.cos(a)); cyl(0.17, 0.12, m.dark, root, -5.85, JR * Math.sin(a), JR * Math.cos(a)); });
    const rods = inst(new TH.CylinderGeometry(0.085, 0.085, 1, 20).rotateZ(PI / 2).translate(-0.5, 0, 0), m.steel, 9, root), shoes = inst(new TH.BoxGeometry(0.12, 0.62, 0.24), m.dark, 9, root);
    // the screw: a tilted trough cut open toward us, a flight turning in it, lumps of soil carried up and dropped on the belt
    const sc = new TH.Group(); sc.position.set(SX, 0, SZ); sc.rotation.y = SA; root.add(sc);       // local -x runs up the screw
    const tube = [[-SL, 0.42], [-SL, 0.47], [0.35, 0.47], [0.35, 0.42]]; mesh(lathe([...tube, tube[0]], 0, PI, 40), m.shell, sc); cuts(tube, m.cut, sc);
    const turns = 15, fl = new TH.Group(), hp = [], hi = [], ns = turns * 20; for (let i = 0; i <= ns; i++) { const a = (i / 20) * TAU, x = 0.2 - (i / 20) * MC.pitch; for (const r of [0.1, 0.4]) hp.push(x, r * Math.sin(a), r * Math.cos(a)); if (i < ns) { const q = 2 * i; hi.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } } const hg = new TH.BufferGeometry(); hg.setIndex(hi); hg.setAttribute('position', new TH.Float32BufferAttribute(hp, 3)); hg.computeVertexNormals(); mesh(hg, m.steel, fl); cyl(0.11, SL + 0.2, m.steel, fl, -SL / 2 + 0.1, 0, 0); sc.add(fl); cyl(0.36, 0.7, m.blue, sc, -SL - 0.45, 0, 0); cyl(0.47, 0.12, m.dark, sc, -SL - 0.06, 0, 0);
    const lumpG = new TH.IcosahedronGeometry(1, 1), nl = 90, lumps = inst(lumpG, m.muck, nl, root), BZ = 0.62, BX0 = -9.6; for (let i = 0; i < nl; i++) lumps.put(i, 0, 0, -99);
    // belt conveyor on a frame, a working deck with two people
    const belt = box(9.0, 0.8, 0.05, m.rubber, root, BX0 - 4.45, 0, BZ - 0.12); void belt; for (let i = 0; i < 9; i++) mesh(new TH.CylinderGeometry(0.06, 0.06, 0.8, 14), m.steel, root, BX0 - 0.4 - i, 0, BZ - 0.21); for (const y of [-0.46, 0.46]) box(9.0, 0.06, 0.16, m.yellow, root, BX0 - 4.45, y, BZ - 0.22); for (const x of [-11.2, -14.6, -18]) for (const y of [-0.46, 0.46]) box(0.1, 0.1, BZ + 1.7, m.yellow, root, x, y, (BZ - 0.3 - 2.02) / 2);
    box(8.2, 2.5, 0.1, m.dark, root, -14.7, 0.95, -2.05); const body = new TH.LatheGeometry([[0, 0], [0.15, 0], [0.16, 0.06], [0.13, 0.75], [0.2, 0.86], [0.22, 1.25], [0.16, 1.43], [0.06, 1.47], [0, 1.47]].map(k.V2), 20).rotateX(PI / 2).scale(1.1, 0.75, 1), vest = S.mat('#e07b2c', { rough: 0.8, coat: 0 }), hat = S.mat('#f2f2ee', { rough: 0.4 }), skinM = S.mat('#c99d7c', { rough: 0.7, coat: 0 });
    for (const [x, y] of [[-12.3, 1.2], [-15.9, 1.35]]) { mesh(body, vest, root, x, y, -2.0); mesh(new TH.SphereGeometry(0.115, 18, 12), skinM, root, x, y, -0.4); mesh(new TH.SphereGeometry(0.14, 20, 10, 0, TAU, 0, PI / 2).rotateX(PI / 2), hat, root, x, y, -0.36); }
    // concrete rings: segments of the back half, joints 2 cm; grout outside them behind the tail
    const seg = (a0, a1, w) => lathe([[-w, 3.1], [-w, 3.4], [0, 3.4], [0, 3.1], [-w, 3.1]], a0, a1, 14), pieces = (off) => { const out = []; for (let i = 0; i < 8; i++) for (const sh of [-TAU, 0, TAU]) { const a = Math.max(0, SEG[i] + off + sh + 0.004), b = Math.min(PI, SEG[i + 1] + off + sh - 0.004); if (b - a > 0.02) out.push([i, a, b]); } return out; };
    const NR = 7, rings = new TH.Group(); root.add(rings); const kinds = [pieces(0.35), pieces(0.35 + TAU / 16)], WD = MC.W - 0.02;
    const caps = (a, p, mat) => { if (a < 0.02 || a > PI - 0.02) { const s = a < 1 ? 1 : -1; const q = mesh(new TH.PlaneGeometry(WD, 0.3).rotateX(PI / 2), mat, p, -WD / 2, -0.001, s * 3.25); q.castShadow = false; } };
    const mk = (kind) => { const g = new TH.Group(); kinds[kind].forEach(([i, a, b]) => { const mat = i === 0 ? m.key : i % 2 ? m.conc : m.concB, p = new TH.Group(); mesh(seg(a, b, WD), mat, p); caps(a, p, mat); caps(b, p, mat); for (const f of [0.28, 0.72]) for (const x of [-0.24, -WD + 0.24]) { const c = lerp(a, b, f), q = box(0.24, 0.2, 0.05, m.dark, p, x, 3.105 * Math.sin(c), 3.105 * Math.cos(c)); q.rotation.x = -c; } p.userData = { i, mid: (a + b) / 2 }; g.add(p); }); return g; };
    const set = seqOf(NR, (i) => { const pair = [mk(0), mk(1)]; pair.forEach((q) => rings.add(q)); return pair; }), fresh = [mk(0), mk(1)]; fresh.forEach((q) => root.add(q));
    const gr = [[X0, 3.4], [X0, 3.54], [-9.62, 3.54], [-9.62, 3.4]]; mesh(lathe([...gr, gr[0]], 0, PI, 72), m.grout, root); cuts(gr, m.grout, root);
    // brushes that seal the tail against the ring
    for (const x of [-8.7, -9.1, -9.5]) { const q = [[x - 0.05, 3.41], [x - 0.05, 3.45], [x + 0.12, 3.45]]; mesh(lathe(q, 0, PI, 64), m.wear, root); }
    // the erector: a turning ring with an arm that carries each segment out to its place
    const er = new TH.Group(); er.position.x = -7.4; root.add(er); mesh(lathe([[-0.14, 2.0], [-0.14, 2.24], [0.14, 2.24], [0.14, 2.0], [-0.14, 2.0]], 0, TAU, 72), m.yellow, er); const arm = new TH.Group(); er.add(arm); const plate = box(0.9, 0.5, 0.1, m.dark, arm, 0, 0, 2.52), ramA = cyl(0.06, 0.5, m.steel, arm, 0, -0.16, 2.35), ramB = cyl(0.06, 0.5, m.steel, arm, 0, 0.16, 2.35); for (const q of [ramA, ramB]) q.rotation.y = PI / 2; for (const a of [0.5, 2.6]) { const q = box(1.0, 0.24, 0.24, m.dark, root, -6.9, 2.36 * Math.sin(a), 2.36 * Math.cos(a)); q.rotation.x = -a; }
    // names
    const lb = (s, p, to) => S.label(s, p, { small: true, align: 'middle', to }); lb(T('cutting wheel', 'カッターヘッド'), [1.6, -1, 5.3], [0, -1.5, 2.9]); lb(T('soil chamber', 'チャンバー'), [-2.2, -1, 5.0], [-1.2, 0, 2.7]); lb(T('jacks', 'ジャッキ'), [-5.0, -1, 5.4], [-4.6, 0.3, 3.05]); const lr = lb(T('ring erector', 'エレクター'), [-8.0, -1, 5.0], [-7.4, 0, 2.2]); void lr; lb(T('concrete rings', 'コンクリートのリング'), [-13.2, -1, 5.0], [-12.4, 0, 3.25]); lb(T('screw conveyor', 'スクリューコンベヤー'), [-5.4, -3.2, -4.4], [-5.2, -0.2, -0.95]);
    S._floorZ = Z0 - 0.02;
    st.tbm = (c, t, rot, scr, adv) => {
      head.rotation.x = rot; fl.rotation.x = scr; const done = Math.floor(t / c.all), s = c.s, x = RF - s, dist = (done + s / MC.W) * MC.W; tex.offset.x = ((dist / W) % 2);
      const build = c.phase === 'build'; for (let i = 0; i < NR; i++) { const id = (((done - 1 - i) % 2) + 2) % 2; set[i].forEach((q, j) => { q.visible = j === id; q.position.x = x - i * MC.W; }); }
      // jacks reach the ring except where a segment is being set: there they draw back
      const kd = ((done % 2) + 2) % 2, order = kinds[kd].map((q) => q[0]), want = [1, 2, 3, 4, 5, 6, 7, 0]; void order; let aim = -1;
      fresh.forEach((q, j) => { q.visible = build && j === kd; q.position.x = RF; if (q.visible) q.children.forEach((p) => { const r = want.indexOf(p.userData.i), on = r < c.n, now = r === c.n; p.visible = on || now; const d = now ? 1 - smooth(c.f * 1.6) : 0; p.position.set(0, -0.62 * d * Math.sin(p.userData.mid), -0.62 * d * Math.cos(p.userData.mid)); if (now) aim = p.userData.mid; }); });
      ja.forEach((a, i) => { let end = x; if (build) { const p = kinds[kd].find(([, a0, a1]) => a >= a0 - 0.01 && a <= a1 + 0.01), r = p ? want.indexOf(p[0]) : 0; end = r < c.n ? RF : r === c.n ? lerp(x, RF, smooth(c.f * 3)) : x; if (r === c.n) end = Math.max(end, RF); } const e = end + 0.06, y = JR * Math.sin(a), z = JR * Math.cos(a); rods.put(i, -5.6, y, z, 0, 0, 0, [Math.max(0.05, -5.6 - e - 0.06), 1, 1]); shoes.put(i, e, y, z, -a); }); rods.done(); shoes.done();
      const target = aim >= 0 ? aim : 0.9; st.ea = st.ea === undefined ? target : lerp(st.ea, target, 0.18); arm.rotation.x = -(L.reduced() ? target : st.ea); const lift = aim >= 0 ? 0.62 * smooth(c.f * 1.6) : 0; plate.position.z = 2.43 + lift - 0.02; ramA.position.z = ramB.position.z = 2.3 + lift * 0.55;
      const u = (scr / TAU) * MC.pitch; for (let i = 0; i < nl; i++) { const q = ((i / nl) * (SL + 8.3) + u) % (SL + 8.3), r = 0.07 + 0.05 * ((i * 0.671) % 1), jy = 0.22 * (((i * 0.819) % 1) - 0.5), rr = i * 1.7; if (q < SL - 0.5) { const l = -q; lumps.put(i, SX + l * Math.cos(SA), jy + 0.05, SZ - l * Math.sin(SA) - 0.27, rr, rr, 0, [r, r, r]); } else { const b = q - SL + 0.5, xs = SX - (SL - 0.5) * Math.cos(SA), drop = clamp(b / 0.8, 0, 1), z0 = SZ + (SL - 0.5) * Math.sin(SA) - 0.3; lumps.put(i, xs - b, jy * 2.2, b < 0.8 ? lerp(z0, BZ - 0.02, drop * drop) : BZ - 0.02, rr, rr, 0, [r * 1.25, r * 1.25, r]); } } lumps.done(); S.invalidate(); void adv;
    };
  }

  /* ================= 2. holding up the face ================= */
  const EXG = 40;                       // settlement drawn this many times too deep
  D['tbm-face'] = {
    three: true,
    render(ctx, v) {
      const st = frameOf(ctx, (s) => { const row = L.h('div', 'lab-row is-wide', s.frame); s.c1 = L.h('div', 'lab-col', row); s.c2 = L.h('div', 'lab-col', row); s.cap1 = L.h('p', 'lab-cap', s.c1); s.v3 = L.h('div', '', s.c1); s.cap2 = L.h('p', 'lab-cap', s.c2); s.g2 = L.h('div', '', s.c2); s.cap3 = L.h('p', 'lab-cap', s.c2); s.g3 = L.h('div', '', s.c2); s.leg = L.h('div', '', s.frame); });
      const C = v.cover, hw = v.water, phi = v.phi, P = v.press, vl = v.vl, R = MC.Db / 2, B = band(C, hw, phi), q = trough(C, vl), state = P < B.lo ? -1 : P > B.hi ? 1 : 0, none = B.lo > B.hi, sup = (z) => P + MC.gm * (z - C - R);
      L.setText(st.cap1, isFlat(st) ? T(tx`The ground in section, with the tunnel driving to the right. The dip of the street is drawn ${EXG} times too deep.`, tx`右へ掘り進むトンネルと地盤の断面図です。道路の沈下は ${EXG} 倍に誇張しています。`) : T(tx`A machine under a street, the ground cut open along the drive. Orange arrows are earth and water pressing on the face, blue arrows the machine pressing back. Drag the gold point to push harder or softer. The dip of the street is drawn ${EXG} times too deep.`, tx`道路の下を進む機械と、進む向きに切り開いた地盤です。オレンジの矢印は土と水が切羽を押す力、青の矢印は機械が押し返す力です。金色の点をドラッグすると、押す強さが変わります。道路の沈下は ${EXG} 倍に誇張しています。`));
      L.setText(st.cap2, T(tx`Pressure against depth, across the height of the face. The machine’s line must stay right of the lower limit at the bottom of the face, and left of the upper limit at its top.`, tx`切羽の高さに沿った、深さと圧力の関係です。機械の線は、切羽の下端では下限より右に、上端では上限より左になければなりません。`));
      L.setText(st.cap3, T('Settlement of the street across the line of the tunnel, once the machine has passed.', '機械が通り過ぎた後の、トンネルを横切る向きの道路の沈下です。'));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const xm = 700, f = L.fig(st.g2, { x: [0, xm], y: [-(C + 2 * R + 1.5), -(C - 1.5)], aspect: 0.72, maxH: 300, xlabel: 'kPa', ylabel: 'm', ticksY: [[-C, fmt(C, 0)], [-(C + R), fmt(C + R, 1)], [-(C + 2 * R), fmt(C + 2 * R, 1)]] });
      const zs = seqOf(21, (i) => C + (2 * R * i) / 20), cl = (x) => Math.min(x, xm), lo = (z) => { const g = ground(z, hw, phi); return 1.5 * g.sh + 1.05 * g.u; }, hi = (z) => ground(z, hw, phi).sv / 1.1;
      f.rect(0, -(C + 2 * R), xm, 2 * R, { c: 'muted', fo: 0.08, nostroke: true, layer: 'under' });
      f.poly([[0, -C], ...zs.map((z) => [cl(ground(z, hw, phi).u), -z]), [0, -(C + 2 * R)]], { c: 'c4', fo: 0.18, w: 1 }); f.line(zs.map((z) => { const g = ground(z, hw, phi); return [cl(g.u + g.sh), -z]; }), { c: 'c2', w: 2.4 });
      f.line(zs.map((z) => [cl(lo(z)), -z]), { c: 'c3', w: 1.6, dash: '5 4' }); f.line(zs.map((z) => [cl(hi(z)), -z]), { c: 'c3', w: 1.6, dash: '2 3' }); f.dot(cl(lo(C + 2 * R)), -(C + 2 * R), { c: 'c3', r: 4.5, layer: 'main' }); f.dot(cl(hi(C)), -C, { c: 'c3', r: 4.5, layer: 'main' });
      f.line(zs.map((z) => [clamp(sup(z), 0, xm), -z]), { c: 'c1', w: 3 }); f.handle(clamp(P, 0, xm), -(C + R), { c: 'hl', axis: 'x', bounds: [0, 700, -99, 0], label: T('support pressure', '支える圧力'), onDrag: (x) => ctx.set('press', clamp(Math.round(x / 5) * 5, 0, 700)) });
      const ym = Math.max(20, q.smax * 1000 * 1.15), g = L.fig(st.g3, { x: [-40, 40], y: [-ym, ym * 0.14], aspect: 0.45, maxH: 210, xlabel: T('distance from the center line (m)', '中心線からの距離（m）'), ylabel: 'mm' });
      g.area(L.sample(-40, 40, 160, (y) => [y, -1000 * q.smax * Math.exp((-y * y) / (2 * q.i * q.i))]), { c: 'c1', fo: 0.16, base: 0 }); g.line(L.sample(-40, 40, 160, (y) => [y, -1000 * q.smax * Math.exp((-y * y) / (2 * q.i * q.i))]), { c: 'c1', w: 2.6 }); for (const s of [-1, 1]) g.vline(s * q.i, { c: 'muted', dash: '3 4', w: 1 }); g.text(q.i, ym * 0.05, tx`\(i\)`, { small: true, dx: 5, anchor: 'start', c: 'muted' });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('support from the machine; settlement', '機械が支える圧力、沈下') }, { c: 'c2', label: T('earth and water', '土と水') }, { c: 'c4', kind: 'fill', label: T('water alone', '水だけ') }, { c: 'c3', dash: true, label: T('lower and upper limits', '下限と上限') }]);
      ctx.readout([
        { k: T('support at the axis', '軸の深さで支える圧力'), v: tx`\(${tm(P, 0)}\ \mathrm{kPa}\)`, tone: state ? 'warn' : 'good' }, { k: T('allowed at the axis', '軸の深さでの許容範囲'), v: none ? T('no safe pressure', '安全な圧力がない') : tx`\(${tm(Math.round(B.lo), 0)}\)${T(' to ', '～')}\(${tm(Math.round(B.hi), 0)}\ \mathrm{kPa}\)`, tone: 'key' },
        { k: T('water, earth at the axis', '軸の深さでの水圧、土圧'), v: tx`\(${tm(B.axis.u, 0)},\ ${tm(B.axis.sh, 0)}\ \mathrm{kPa}\)` }, { k: T('settlement over the axis', '中心線上の沈下'), v: tx`\(${tm(q.smax * 1000, 1)}\ \mathrm{mm}\)` }, { k: T('width of the trough, \\(i\\)', '沈下の幅 \\(i\\)'), v: tx`\(${tm(q.i, 1)}\ \mathrm{m}\)` },
      ], none ? T('No pressure is safe here: what holds the bottom of the face would lift the thin cover at its top. Such ground must be strengthened first, or the tunnel put deeper.', 'ここには安全な圧力がありません。切羽の下端を支える圧力では、上端の薄い土かぶりが持ち上がってしまいます。先に地盤を強化するか、トンネルを深くしなければなりません。')
        : state < 0 ? T('The support is below the safe limit. A wedge of soil in front of the face can slide into the machine and draw down a chimney of ground that reaches the street.', '支える圧力が安全な下限を下回っています。切羽の前のくさび形の土が機械の中へ滑り込み、その上の土が煙突のように抜け落ちて、道路にまで達するおそれがあります。') : state > 0 ? T('The support is above the safe limit: it can lift the ground over the machine, crack the street and let the soil escape upward.', '支える圧力が安全な上限を超えています。機械の上の地盤を持ち上げ、道路にひびを入れ、土が上へ噴き出すおそれがあります。')
          : T('Most of the load is water, which gives no help at all: it pushes with its full pressure whatever the soil does. Compare with the water table far below.', '荷重の大部分は水です。土とは違い、水は自分で自分を支えないので、いつも全圧で押してきます。地下水面をずっと下げた場合と比べてください。'));
      const phone = (ctx.host.clientWidth || 900) < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 1.0 : 0.92, maxH: 560, camera: [17, -72, 25], target: [0, 4, -7.5], fov: 33, minPolar: 0.4, maxPolar: 1.6,
        label: T('3D block of ground with a tunneling machine under a street. Drag to rotate.', '道路の下を進むシールドマシンと地盤の 3D 模型。ドラッグで回転できます。'),
        init(S) { st.flat = false; S.backdrop(); buildStreet(S, st, (p) => ctx.set('press', p)); const c = S.controls, a0 = c.getAzimuthalAngle(); c.minAzimuthAngle = a0 - 0.8; c.maxAzimuthAngle = a0 + 0.8; },
        update(S) {
          if (st.lc !== C) {      // keep the whole block in view as the tunnel goes deeper, without losing the reader's angle
            const k = Math.max(0.86, (C + 24.6) / 39.6), o = S.controls.target, d = S.camera.position.clone().sub(o).setLength(80.5 * k), z = -0.2 - 0.49 * C; st.lc = C; S.look([d.x, 4 + d.y, z + d.z], [0, 4, z], true);
          }
          st.street(C, hw, phi, P, vl, state, none); },
        fallback() {
          st.flat = true; st.v3.replaceChildren(); const D0 = C + 2 * R + 5, s = L.fig(st.v3, { x: [-28, 26], y: [-D0, 9], equal: true, axes: false, grid: false, maxH: 420 });
          s.poly([[-28, -D0], [26, -D0], ...L.sample(26, -28, 80, (x) => [x, -EXG * sink(C, vl, x, 0)])], { c: 'c2', fo: 0.12, w: 1.6 }); s.hline(-hw, { c: 'c4', dash: '6 4' }); s.rect(-28, -(C + 2 * R), 28, 2 * R, { c: 'ink', fo: 0.12 }); s.rect(-0.8, -(C + 2 * R), 0.8, 2 * R, { c: 'c3', fo: 0.8 });
          for (let i = 0; i < 5; i++) { const z = C + 0.6 + (i * (2 * R - 1.2)) / 4, a = ground(z, hw, phi); s.arrow([0.3 + (a.u + a.sh) / 45, -z], [0.3, -z], { c: 'c2', w: 2.4 }); s.arrow([-1 - Math.max(1, sup(z)) / 45, -z - 0.35], [-1, -z - 0.35], { c: 'c1', w: 2.4 }); }
        },
      });
    },
  };
  function buildStreet(S, st, setP) {
    const k = kit(S), { TH, mesh, lathe, inst, box } = k, m = paints(S), R = MC.Db / 2, X0 = -26, X1 = 26, DY = 26, ZB = -46, W = X1 - X0; let tex = null, texK = '';
    const gm = S.mat('#ffffff', { rough: 0.95, coat: 0 }), front = mesh(new TH.BufferGeometry(), gm, S.scene), right = mesh(new TH.BufferGeometry(), gm, S.scene); front.castShadow = right.castShadow = false;
    // the street: a strip of road between grass and pavement, on a sheet that sinks
    const nx = 78, ny = 39, road = S.canvasTexture(1040, 520, (u, w) => { const x = X0 + u * W, y = DY * (1 - w), n = S.noise.fbm3(x * 1.4, y * 1.4, 2, 3), g = S.noise.fbm3(x * 7, y * 7, 5, 2); if (y > 3 && y < 10) { if (Math.abs(y - 6.5) < 0.09 && (((x % 4) + 4) % 4) < 2) return [240, 238, 228]; if (Math.abs(y - 3.3) < 0.07 || Math.abs(y - 9.7) < 0.07) return [232, 230, 220]; const q = 74 + 22 * n + 10 * g; return [q, q + 1, q + 4]; } if ((y > 1.2 && y <= 3) || (y >= 10 && y < 11.8)) { const j = Math.min(Math.abs((x % 1.2) / 1.2), 1) < 0.05 ? -22 : 0, q = 178 + 26 * n + j; return [q, q - 3, q - 10]; } return [96 + 46 * n - 24 * g, 128 + 34 * n - 26 * g, 62 + 24 * n]; });
    const sp = new Float32Array((nx + 1) * (ny + 1) * 3), su = new Float32Array((nx + 1) * (ny + 1) * 2), si = []; for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) { const a = i * (ny + 1) + j; su[2 * a] = i / nx; su[2 * a + 1] = j / ny; if (i < nx && j < ny) si.push(a, a + ny + 1, a + 1, a + 1, a + ny + 1, a + ny + 2); } const sg = new TH.BufferGeometry(); sg.setIndex(si); sg.setAttribute('position', new TH.BufferAttribute(sp, 3)); sg.setAttribute('uv', new TH.BufferAttribute(su, 2)); const sheet = mesh(sg, S.mat('#ffffff', { map: road, rough: 0.9, coat: 0 }), S.scene); sheet.castShadow = false;
    // houses, trees and lamps
    const riders = [], ride = (g, x, y) => { S.scene.add(g); riders.push([g, x, y]); }, walls = ['#d9cbb2', '#c98f6d', '#cfd4d2', '#b9a58c'].map((c) => S.mat(c, { rough: 0.75, coat: 0 })), roof = ['#8d4a38', '#59626b'].map((c) => S.mat(c, { rough: 0.7, coat: 0 })), win = S.mat('#5b7384', { rough: 0.12, metal: 0.2 }), white = S.mat('#efece4', { rough: 0.6 }), leaf = S.mat('#4a7440', { rough: 0.9, coat: 0 }), bark = S.mat('#6b4c34', { rough: 0.9, coat: 0 });
    [[-20.5, 2], [-12.5, 3], [-4.5, 2], [4, 3], [12, 2], [20.5, 3]].forEach(([x, fl], i) => { const g = new TH.Group(), w = 6.4, d = 8, h = 3 * fl; box(w, d, h, walls[i % 4], g, 0, 0, h / 2); const rf = new TH.ExtrudeGeometry(new TH.Shape([[-d / 2 - 0.35, 0], [d / 2 + 0.35, 0], [0, 2.6]].map(k.V2)), { depth: w + 0.4, bevelEnabled: false }).rotateX(PI / 2).rotateZ(PI / 2).translate(-(w + 0.4) / 2, 0, h); mesh(rf, roof[i % 2], g); for (let a = 0; a < fl; a++) for (const b of [-2, 0, 2]) { if (a === 0 && b === 0) { box(1.1, 0.08, 2.1, roof[(i + 1) % 2], g, 0, -d / 2 - 0.03, 1.05); continue; } box(1.2, 0.06, 1.5, white, g, b, -d / 2 - 0.02, a * 3 + 1.7); box(0.98, 0.08, 1.28, win, g, b, -d / 2 - 0.03, a * 3 + 1.7); } box(0.7, 0.7, 1.7, roof[(i + 1) % 2], g, 1.8, 1.2, h + 2.2); ride(g, x, 17); });
    [-24, -16.5, -8.5, 0, 8, 16.4, 24.5].forEach((x, i) => { const g = new TH.Group(), s = 0.85 + 0.3 * ((i * 0.671) % 1); mesh(new TH.CylinderGeometry(0.12, 0.17, 2.4, 10).rotateX(PI / 2), bark, g, 0, 0, 1.2); for (const [a, b, c, r] of [[0, 0, 3.3, 1.25], [0.7, 0.2, 2.9, 0.85], [-0.6, -0.2, 3.0, 0.9], [0.1, 0.1, 4.2, 0.85]]) mesh(new TH.IcosahedronGeometry(r, 2), leaf, g, a, b, c); g.scale.setScalar(s); ride(g, x, 11.2); });
    const car = (x, y, c) => { const g = new TH.Group(), cm = S.mat(c, { rough: 0.25, coat: 0.9, metal: 0.2 }), body = new TH.ExtrudeGeometry(new TH.Shape([[-2.1, 0.32], [2.1, 0.32], [2.15, 0.75], [1.3, 0.92], [0.75, 1.42], [-1.05, 1.42], [-1.75, 0.95], [-2.15, 0.85]].map(k.V2)), { depth: 1.62, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.06, bevelSegments: 2 }).rotateX(PI / 2).translate(0, 0.81, 0); mesh(body, cm, g); const gl = new TH.ExtrudeGeometry(new TH.Shape([[-1.5, 0.95], [1.05, 0.95], [0.68, 1.35], [-1.0, 1.35]].map(k.V2)), { depth: 1.78, bevelEnabled: false }).rotateX(PI / 2).translate(0, 0.89, 0); mesh(gl, win, g); for (const a of [-1.3, 1.35]) for (const b of [-0.82, 0.82]) mesh(new TH.CylinderGeometry(0.33, 0.33, 0.24, 22), m.rubber, g, a, b, 0.33); ride(g, x, y); }; car(-15, 4.8, '#b23b32'); car(5, 8.2, '#e8e6df'); car(17, 4.8, '#3a628f');
    // the machine and the finished tunnel, seen in section
    const tb = new TH.Group(); S.scene.add(tb); const head = cutterhead(S, k, m); tb.add(head); head.position.x = 0; mesh(lathe([[-9.6, 3.44], [-9.6, 3.53], [-0.7, 3.53], [-0.7, 3.42], [-9.6, 3.44]], 0, PI, 64), m.shell, tb); k.cuts([[-9.6, 3.44], [-9.6, 3.53], [-0.7, 3.53], [-0.7, 3.42]], m.cut, tb); mesh(lathe([[-1.68, 0.001], [-1.68, 3.4], [-0.66, 3.4], [-0.66, 0.001]], 0, PI, 48), m.muck, tb); k.cuts([[-1.68, 0.001], [-1.68, 3.4], [-0.66, 3.4], [-0.66, 0.001]], m.muck, tb); mesh(lathe([[-1.86, 0.001], [-1.86, 3.42], [-1.7, 3.42], [-1.7, 0.001]], 0, PI, 48), m.shell, tb); k.cuts([[-1.86, 0.001], [-1.86, 3.42], [-1.7, 3.42], [-1.7, 0.001]], m.cut, tb);
    for (let i = 0; i < 12; i++) { const a = -8.2 - i * MC.W, q = [[a - 1.58, 3.1], [a - 1.58, 3.4], [a, 3.4], [a, 3.1]]; if (a - 1.58 < X0) break; mesh(lathe([...q, q[0]], 0, PI, 48), i % 2 ? m.conc : m.concB, tb); k.cuts(q, i % 2 ? m.conc : m.concB, tb); } const gq = [[X0, 3.4], [X0, 3.54], [-9.62, 3.54], [-9.62, 3.4]]; mesh(lathe([...gq, gq[0]], 0, PI, 48), m.grout, tb); k.cuts(gq, m.grout, tb);
    // arrows, water line, failing ground
    const NA = 6, ea = seqOf(NA, () => S.arrow([0, 0, 0], [-1, 0, 0], { c: 'c2', r: 0.13, head: 0.9, noShadow: true })), sa = seqOf(NA, () => S.arrow([0, 0, 0], [1, 0, 0], { c: 'c1', r: 0.13, head: 0.9, noShadow: true })), wl = S.lines([], { c: 'c4', w: 2.6, opacity: 0.95 }), wlab = S.label(T('water table', '地下水面'), [0, 0, 0], { small: true, c: 'c4' });
    const bad = mesh(new TH.BufferGeometry(), S.mat('c2', { opacity: 0.42, rough: 0.9, coat: 0 }), S.scene); bad.castShadow = false; const rim = S.lines([], { c: 'c2', w: 2.4, opacity: 1 });
    const hd = S.handle([0, 0, 0], { c: 'hl', r: 0.55, plane: [[0, 1, 0], [0, -4.2, 0]], onDrag: (q) => { const p = clamp(Math.round(((-2.2 - q.x) * 45) / 5) * 5, 0, 700); setP(p); return [-2.2 - p / 45, -4.2, st.zc]; } }); S._floorZ = ZB - 0.05;
    st.street = (C, hw, phi, P, vl, state, none) => {
      const zc = -(C + R); st.zc = zc; tb.position.z = zc; const crater = state && !none ? state : 0;
      if (!tex || texK !== hw) { tex?.dispose(); tex = soil(S, W, -ZB, 0, hw, 4); gm.map = tex; gm.needsUpdate = true; texK = hw; }
      const a = (45 + phi / 2) * DEG, L0 = 2 * R / Math.tan(a), cx = L0 / 2 + 0.2, dip = (x, y) => { let d = -EXG * sink(C, vl, x, y); if (crater < 0) d -= 2.6 * Math.exp(-(((x - cx) / 2.6) ** 2) - (y / 3) ** 2); if (crater > 0) d += 1.5 * Math.exp(-(((x - 0.5) / 5) ** 2) - (y / 5) ** 2); return d; };
      for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) { const o = 3 * (i * (ny + 1) + j), x = X0 + (W * i) / nx, y = (DY * j) / ny; sp[o] = x; sp[o + 1] = y; sp[o + 2] = dip(x, y); } sg.attributes.position.needsUpdate = true; sg.computeVertexNormals(); riders.forEach(([g, x, y]) => { const e = 0.5; g.position.set(x, y, dip(x, y)); g.rotation.set(Math.atan((dip(x, y + e) - dip(x, y - e)) / (2 * e)), -Math.atan((dip(x + e, y) - dip(x - e, y)) / (2 * e)), 0); });
      const uv = (g, fx, fz) => { const p = g.attributes.position, u = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { u[2 * i] = fx(p, i); u[2 * i + 1] = 1 - fz(p, i) / ZB; } g.setAttribute('uv', new TH.BufferAttribute(u, 2)); return g; };
      const top = seqOf(105, (i) => { const x = X1 - (W * i) / 104; return [x, dip(x, 0)]; }), zb = -(C + 2 * R + 5.5), sh = new TH.Shape([[X0, zb], [X1, zb], ...top].map(k.V2)); sh.holes.push(new TH.Path([[X0 + 0.001, zc - R], [X0 + 0.001, zc + R], [0.02, zc + R], [0.02, zc - R]].map(k.V2))); front.geometry.dispose(); front.geometry = uv(new TH.ShapeGeometry(sh), (p, i) => (p.getX(i) - X0) / W, (p, i) => Math.min(0, p.getY(i))).rotateX(PI / 2);
      const rs = new TH.Shape([[0, zb], [DY, zb], ...seqOf(27, (i) => [DY - i * (DY / 26), dip(X1, DY - i * (DY / 26))])].map(k.V2)); right.geometry.dispose(); right.geometry = uv(new TH.ShapeGeometry(rs), (p, i) => 1 - p.getX(i) / W, (p, i) => Math.min(0, p.getY(i))).rotateX(PI / 2).rotateZ(PI / 2).translate(X1, 0, 0);
      for (let i = 0; i < NA; i++) { const z = C + 0.55 + (i * (2 * R - 1.1)) / (NA - 1), g = ground(z, hw, phi), e = (g.u + g.sh) / 45, s = Math.max(0, P + MC.gm * (z - C - R)) / 45; ea[i].set([0.75 + e, -0.6, -z], [-e, 0, 0]); sa[i].set([-2.2 - s, -4.2, -z], [s, 0, 0]); } hd.at([-2.2 - P / 45, -4.2, zc]);
      wl.update(hw < -zb ? [[[X0, -0.06, -hw], [X1, -0.06, -hw]], [[X1 + 0.05, 0, -hw], [X1 + 0.05, DY, -hw]]] : []); wlab.set([X1 - 12, -0.3, -hw + 0.3]).show(hw < -zb);
      let poly = null; if (crater < 0) poly = [[0.03, zc - R], [L0, zc + R], [L0, dip(L0, 0)], [0.6, dip(0.6, 0)], [0.6, zc + R], [0.03, zc + R]]; if (crater > 0) { const w = 3 + 0.35 * C; poly = [[-1, zc + R], [2.4, zc + R], [2.4 + w, dip(2.4 + w, 0)], ...seqOf(12, (i) => { const x = lerp(2.4 + w, -1 - w, (i + 1) / 13); return [x, dip(x, 0)]; }), [-1 - w, dip(-1 - w, 0)]]; }
      bad.visible = !!poly; bad.geometry.dispose(); if (poly) bad.geometry = new TH.ShapeGeometry(new TH.Shape(poly.map(k.V2))).rotateX(PI / 2).translate(0, -0.08, 0); rim.update(poly ? poly.map((q, i) => [[q[0], -0.1, q[1]], [poly[(i + 1) % poly.length][0], -0.1, poly[(i + 1) % poly.length][1]]]) : []); S.invalidate();
    };
  }

  /* ================= 3. rings that steer ================= */
  const NC = 24;
  D['tbm-lining'] = {
    three: true,
    render(ctx, v) {
      const st = frameOf(ctx, (s) => { const row = L.h('div', 'lab-row is-wide', s.frame); s.c1 = L.h('div', 'lab-col', row); s.c2 = L.h('div', 'lab-col', row); s.cap1 = L.h('p', 'lab-cap', s.c1); s.v3 = L.h('div', '', s.c1); s.bar = L.h('div', '', s.c1); s.cap2 = L.h('p', 'lab-cap', s.c2); s.g2 = L.h('div', '', s.c2); s.cap3 = L.h('p', 'lab-cap', s.c2); s.g3 = L.h('div', '', s.c2); s.leg = L.h('div', '', s.frame); });
      const t = v.taper, A = Math.round(v.a), Bk = Math.round(v.b), ch = chain(NC, t, A, Bk), cv = curveOf(t, A, Bk), same = A === Bk, end = ch[NC - 1].end.o;
      L.setText(st.cap1, isFlat(st) ? T('The last ring seen from the front, with the key in gold.', '最後のリングを正面から見た図です。K セグメントは金色です。') : T(tx`${NC} rings of a finished tunnel, coming toward you, to true scale. Every ring is the same: seven segments and a gold key, slightly narrower at the key. Drag the gold point to turn every other ring, and the tunnel bends toward its keys.`, tx`こちらへ向かって延びる、完成した ${NC} 個のリングを実寸どおりに描いています。どのリングも同じもので、7 個のセグメントと金色の K セグメントからなり、K セグメントの所で幅がわずかに狭くなっています。金色の点をドラッグすると 1 つおきのリングが回り、トンネルは K セグメントの側へ曲がります。`));
      L.setText(st.cap2, T(tx`Where the center of the tunnel goes, seen in the picture: sideways and up. The straight line ahead is zero.`, tx`図の中でトンネルの中心が進む位置を、横と上下に分けて示しています。まっすぐ進めば 0 のままです。`));
      L.setText(st.cap3, T(tx`Width of the ring round its edge, more or less than \(1600\) mm. From the narrowest side to the widest the difference is only \(${tm(t, 0)}\) mm.`, tx`リングの縁に沿った幅が、\(1600\) mm よりどれだけ大きいか小さいかを示しています。最も狭い側と最も広い側の差は、わずか \(${tm(t, 0)}\) mm です。`));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const pts = [{ end: { o: [0, 0, 0] } }, ...ch].map((q) => [-q.end.o[1], q.end.o[0], q.end.o[2]]), ym = Math.max(1, ...pts.map((q) => Math.max(Math.abs(q[1]), Math.abs(q[2])))) * 1.15, f = L.fig(st.g2, { x: [0, NC * MC.W], y: [-ym, ym], aspect: 0.62, maxH: 260, xlabel: T('distance driven (m)', '掘り進んだ距離（m）'), ylabel: 'm' });
      f.hline(0, { c: 'muted', w: 1 }); f.line(pts.map((q) => [q[0], q[1]]), { c: 'c1', w: 2.8 }); f.line(pts.map((q) => [q[0], q[2]]), { c: 'c2', w: 2.8, dash: '6 4' });
      const g = L.fig(st.g3, { x: [0, 360], y: [-40, 40], aspect: 0.5, maxH: 210, xlabel: T('angle from the key (degrees)', 'K セグメントからの角度（度）'), ylabel: 'mm', ticksX: [0, 90, 180, 270, 360].map((q) => [q, String(q)]) }); g.hline(0, { c: 'muted', dash: '4 4', w: 1 }); g.line(L.sample(0, 360, 120, (q) => [q, 1000 * widthAt(t, q * DEG) - 1600]), { c: 'c3', w: 2.6 });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('sideways (right in the picture)', '横（図の右向き）') }, { c: 'c2', dash: true, label: T('up', '上') }, { c: 'c3', label: T('width of the ring', 'リングの幅') }, { c: 'hl', label: T('key segment', 'K セグメント') }]);
      const dirN = (d) => { const q = Math.round((((d / DEG) % 360) + 360) % 360 / 45) % 8; return [T('up', '上'), T('up and right', '右上'), T('right', '右'), T('down and right', '右下'), T('down', '下'), T('down and left', '左下'), T('left', '左'), T('up and left', '左上')][q]; };
      ctx.readout([{ k: T('radius of the curve', '曲線の半径'), v: Number.isFinite(cv.R) && cv.R < 5e4 ? tx`\(${tm(Math.round(cv.R), 0)}\ \mathrm{m}\)` : T('straight', '直線'), tone: 'key' }, { k: T('it bends', '曲がる向き'), v: cv.dir === null || t === 0 ? T('nowhere', 'なし') : dirN(cv.dir) }, { k: T('tilt between the two faces of a ring', 'リングの両面の傾きの差'), v: tx`\(${tm(taperAngle(t) / DEG, 3)}^\circ\)` }, { k: T('tightest curve for this wedge', 'このくさびで最も急な曲線'), v: t > 0 ? tx`\(${tm(Math.round(minRadius(t)), 0)}\ \mathrm{m}\)` : T('none', 'なし') }, { k: T('off the straight line after 24 rings', '24 個進んだ後の直線からのずれ'), v: tx`\(${tm(Math.hypot(end[0], end[2]), 2)}\ \mathrm{m}\)` }],
        same ? T('With every key in the same place the curve is as tight as it can be, but the joints line up from ring to ring, and four corners meeting at one point tend to leak. Builders shift every other ring.', 'K セグメントがすべて同じ位置にあると、曲線は最も急になります。ただし、継ぎ目がリングからリングへ一直線にそろい、4 つの角が 1 点に集まる所は水が漏れやすくなります。そこで、1 つおきにずらして組みます。')
          : cv.eff < 1e-6 ? T('Opposite keys cancel: each ring undoes the tilt of the one before, and identical wedge-shaped rings make a straight tunnel.', '反対側の K セグメントどうしは打ち消し合います。リングが前のリングの傾きを元に戻すので、同じくさび形のリングからまっすぐなトンネルができます。') : T('Only the average direction of the two keys counts. Shifting them apart keeps the joints staggered and costs a little of the curve.', '効くのは、2 つの K セグメントの向きの平均だけです。離して置くと継ぎ目が互い違いになり、曲がり方が少しだけゆるくなります。'));
      st.put = (q) => { st.lining?.(ch, t, q); }; const T0 = 10; st.anim?.stop(); st.bar.replaceChildren(); if (st.bt === undefined) st.bt = T0;
      if (!isFlat(st)) st.anim = L.animator(st.bar, (dt, _, lab) => { st.bt += dt; if (st.bt > T0) st.bt = T0; const q = st.bt >= T0 ? 8 : (st.bt / T0) * 8; st.put(q); lab.textContent = q >= 8 ? T('the last ring is complete', '最後のリングが完成しました') : q >= 7 ? T('the key slides in from the side and locks the ring', 'K セグメントが横から差し込まれ、リングを固めます') : T(`segment ${Math.floor(q) + 1} of 8`, `${Math.floor(q) + 1}／8 個目のセグメント`); return st.bt < T0; }, { autoplay: false, playLabel: T('Build the last ring', '最後のリングを組み立てる'), once: true, duration: 0, onRestart: () => { st.bt = 0; } });
      const phone = (ctx.host.clientWidth || 900) < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.86, maxH: 540, camera: phone ? [16, -61, 10] : [16.4, -63, 10.6], target: [0.3, -27.5, -0.2], fov: 27,
        label: T('3D model of a tunnel lining made of tapered concrete rings. Drag to rotate.', 'くさび形のコンクリートリングでできたトンネルの 3D 模型。ドラッグで回転できます。'),
        init(S) { st.flat = false; S.backdrop(); buildLining(S, st, (k) => ctx.set('b', k)); },
        update() { st.put(st.bt >= T0 ? 8 : (st.bt / T0) * 8); },
        fallback() { st.flat = true; st.v3.replaceChildren(); const s = L.fig(st.v3, { x: [-4.4, 4.4], y: [-4.4, 4.4], equal: true, axes: false, grid: false, maxH: 380 }), th = ch[NC - 1].th; SEG.slice(0, 8).forEach((a0, i) => { const a1 = SEG[i + 1], arc = (r, a, b) => L.sample(a, b, 24, (q) => [r * Math.sin(q + th), r * Math.cos(q + th)]); s.poly([...arc(3.4, a0 + 0.01, a1 - 0.01), ...arc(3.1, a1 - 0.01, a0 + 0.01)], { c: i ? 'ink' : 'hl', fo: i ? 0.18 : 0.8, w: 1.4 }); }); },
      });
    },
  };
  function buildLining(S, st, setA) {
    const { TH, mesh } = kit(S), m = paints(S), im = []; let tk = -1; const mats = seqOf(8, (i) => (i === 0 ? m.key : i % 2 ? m.conc : m.concB));
    // one segment in the ring's own frame: x right, z up at the key, y backward; the joints beside the key lean so that it is a wedge
    const lean = 3.2 * DEG, geo = (i, t) => {
      const nA = i ? 14 : 5, P = [], id = [], g = 0.0035, edge = (e, y) => { const s = y / MC.W; return SEG[e] + (e === 0 || e === 8 ? 1 : e === 1 ? -1 : 0) * lean * -s * 2 * 0.5; }, half = (phi, r) => widthAt(t, phi, r) / 2 - 0.006;
      const at = (a, r, s) => { const h = half(a, r); return [r * Math.sin(a), s * h, r * Math.cos(a)]; }, ang = (q, s) => lerp(edge(i, s * MC.W / 2) + g, edge(i + 1, s * MC.W / 2) - g, q);
      const quad = (a, b, c, d) => { const o = P.length / 3; P.push(...a, ...b, ...c, ...d); id.push(o, o + 1, o + 2, o, o + 2, o + 3); };
      for (let q = 0; q < nA; q++) { const u = q / nA, w = (q + 1) / nA; for (const [r, f] of [[3.4, 1], [3.1, -1]]) { const a = at(ang(u, -1), r, -1), b = at(ang(w, -1), r, -1), c = at(ang(w, 1), r, 1), d = at(ang(u, 1), r, 1); f > 0 ? quad(a, d, c, b) : quad(a, b, c, d); } for (const s of [-1, 1]) { const a = at(ang(u, s), 3.1, s), b = at(ang(w, s), 3.1, s), c = at(ang(w, s), 3.4, s), d = at(ang(u, s), 3.4, s); s > 0 ? quad(a, d, c, b) : quad(a, b, c, d); } }
      for (const [q, f] of [[0, 1], [1, -1]]) { const a = at(ang(q, -1), 3.1, -1), b = at(ang(q, -1), 3.4, -1), c = at(ang(q, 1), 3.4, 1), d = at(ang(q, 1), 3.1, 1); f > 0 ? quad(a, d, c, b) : quad(a, b, c, d); }
      const G = new TH.BufferGeometry(); G.setIndex(id); G.setAttribute('position', new TH.Float32BufferAttribute(P, 3)); G.computeVertexNormals(); return G;
    };
    for (let i = 0; i < 8; i++) { const q = new TH.InstancedMesh(new TH.BufferGeometry(), mats[i], NC); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; S.add(q); im.push(q); }
    // grouting sockets outside and bolt pockets inside
    const sock = new TH.InstancedMesh(new TH.CylinderGeometry(0.06, 0.06, 0.02, 14).rotateX(PI / 2), m.dark, NC * 7), pock = new TH.InstancedMesh(new TH.BoxGeometry(0.24, 0.18, 0.05), m.dark, NC * 14); for (const q of [sock, pock]) { q.frustumCulled = false; S.add(q); }
    const F = new TH.Matrix4(), X = new TH.Matrix4(), hd = S.handle([0, 0, 0], { c: 'hl', r: 0.34, plane: [[0, 1, 0], [0, -NC * MC.W, 0]], onDrag: (q) => { const e = st.fr, d = [q.x - e.m[0], q.y - e.m[1], q.z - e.m[2]], a = Math.atan2(dot(d, e.r), dot(d, e.u)), k = ((Math.round((a / TAU) * NB) % NB) + NB) % NB; setA(k); return add3(add3(add3(e.m, e.u, 4.1 * Math.cos(a)), e.r, 4.1 * Math.sin(a)), e.a, 0.8); } }), lab = S.label(T('key', 'K セグメント'), [0, 0, 0], { small: true });
    const axisL = S.lines([], { c: 'muted', w: 1.6, opacity: 0.8 });
    st.lining = (ch, t, q) => {
      if (tk !== t) { tk = t; im.forEach((o, i) => { o.geometry.dispose(); o.geometry = geo(i, t); }); }
      ch.forEach((c, n) => { const b = c.a.map((x) => -x); F.makeBasis(new TH.Vector3(...c.r), new TH.Vector3(...b), new TH.Vector3(...c.u)).setPosition(...c.m).multiply(X.makeRotationY(c.th));
        for (let i = 0; i < 8; i++) { const last = n === NC - 1 && q < 8, ord = [7, 6, 4, 2, 0, 1, 3, 5][i], r = last ? ord : -1, k = Math.floor(q), M4 = F.clone(); if (last && r > k) M4.multiply(X.makeScale(1e-4, 1e-4, 1e-4)); else if (last && r === k) { const f = 1 - smooth((q - k) * 1.25), mid = (SEG[i] + SEG[i + 1]) / 2; if (i === 0) M4.multiply(X.makeTranslation(0, -1.75 * f, 0)); else M4.multiply(X.makeTranslation(-1.1 * f * Math.sin(mid), 0, -1.1 * f * Math.cos(mid))); } im[i].setMatrixAt(n, M4);
          if (i) { const a = (SEG[i] + SEG[i + 1]) / 2, w = SEG[i + 1] - SEG[i], loc = (r2, an, y) => M4.clone().multiply(X.makeRotationY(an)).multiply(new TH.Matrix4().makeTranslation(0, y, r2)); sock.setMatrixAt(n * 7 + i - 1, loc(3.398, a, 0)); pock.setMatrixAt(n * 14 + 2 * (i - 1), loc(3.105, a - w * 0.25, -0.5)); pock.setMatrixAt(n * 14 + 2 * (i - 1) + 1, loc(3.105, a + w * 0.25, -0.5)); } } });
      [...im, sock, pock].forEach((o) => { o.instanceMatrix.needsUpdate = true; });
      const e = ch[NC - 1]; st.fr = e; const s = [Math.cos(e.th), Math.sin(e.th)], at = add3(add3(add3(st.fr.m, e.u, 4.1 * s[0]), e.r, 4.1 * s[1]), e.a, 0.8); hd.userData.handle.plane = [[0, 1, 0], at]; hd.at(at); lab.set([at[0], at[1], at[2] + 0.35]);
      axisL.update(seqOf(16, (i) => [[0, -NC * MC.W - 0.2 - i * 0.4, 0], [0, -NC * MC.W - 0.4 - i * 0.4, 0]])); S.invalidate();
    };
  }
})();
