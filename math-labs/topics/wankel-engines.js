/* The Wankel engine: housing, rotor and gears from their geometry; the four strokes; gas pressure and torque.
 * Lengths in mm in the models. alpha is the shaft angle; the rotor turns by alpha/3. Reference engine: e = 15, R = 103, a = 2, b = 80. */
(() => {
  'use strict';
  const L = window.Lab, { clamp, T } = L, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, rad = (d) => (d * PI) / 180, deg = (x) => (x * 180) / PI, md = (x, m) => ((x % m) + m) % m;
  const nt = (x, d = 2) => (Number.isFinite(x) ? Number(x.toFixed(d)).toFixed(d) : '\\infty');
  const { sin, cos, atan2, hypot, sqrt } = Math;

  /* ================= models ================= */
  const REF = { e: 15, R: 103, a: 2, b: 80 };
  const H = (e, R, u) => [e * cos(u) + R * cos(u / 3), e * sin(u) + R * sin(u / 3)];           // path of the rotor's corner: the epitrochoid
  function wall(e, R, a, u) {                                                                   // the housing wall: the path moved outward by the seal's tip radius
    const p = H(e, R, u), t = [-e * sin(u) - (R / 3) * sin(u / 3), e * cos(u) + (R / 3) * cos(u / 3)], l = hypot(...t) || 1; return [p[0] + (a * t[1]) / l, p[1] - (a * t[0]) / l];
  }
  const center = (e, al) => [e * cos(al), e * sin(al)], turn = (p, f) => [p[0] * cos(f) - p[1] * sin(f), p[0] * sin(f) + p[1] * cos(f)];
  const place = (q, e, al) => { const c = center(e, al), p = turn(q, al / 3); return [p[0] + c[0], p[1] + c[1]]; };   // rotor frame to engine frame
  // point of the rotor's flank that touches the path at the parameter u: the shape swept clear by the path, seen from the rotor
  function touch(e, R, u) {
    const S = e * sin(u) + (R / 3) * sin(u / 3), K = e * cos(u) + (R / 3) * cos(u / 3), al = 2 * atan2(-K, S) - u, h = H(e, R, u), c = center(e, al);
    const q = turn([h[0] - c[0], h[1] - c[1]], -al / 3); return { q, r: hypot(...q), al };
  }
  const fcache = new Map();
  // one flank from corner 0 (angle 0) to corner 1 (120 degrees) in the rotor's own frame
  function flank(e, R, n = 72) {
    const key = [e, R, n].join(); if (fcache.has(key)) return fcache.get(key);
    let lo = rad(90), hi = rad(270); for (let i = 270; i > 60; i--) if (touch(e, R, rad(i)).r >= R) { lo = rad(i); hi = rad(i + 1); break; }
    for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (touch(e, R, m).r >= R) lo = m; else hi = m; }
    const P = L.seq(n + 1, (i) => { const u = hi + (2 * (1.5 * PI - hi) * i) / n, q = touch(e, R, u).q, t = md(atan2(q[1], q[0]), TAU / 3), r = hypot(...q); return [r, i < n / 4 && t > PI / 3 ? 0 : i > (3 * n) / 4 && t < PI / 3 ? TAU / 3 : t]; });
    const out = P.map(([r, t]) => [r * cos(t), r * sin(t)]); out[0] = [R, 0]; out[n] = [-R / 2, (R * sqrt(3)) / 2]; if (fcache.size > 60) fcache.clear(); fcache.set(key, out); return out;
  }
  const rotor = (e, R, n = 72) => L.seq(3, (k) => flank(e, R, n).slice(0, n).map((p) => turn(p, (TAU * k) / 3))).flat();
  // chamber between corners k and k + 1: outline in the engine frame (wall first, then the flank backward) and its area
  function chamber(g, k, al, n = 72) {
    const W = L.seq(n + 1, (i) => wall(g.e, g.R, g.a, al + TAU * k + (TAU * i) / n)), F = flank(g.e, g.R, n).map((p) => place(turn(p, (TAU * k) / 3), g.e, al)); return { W, F };
  }
  const areaOf = (P) => { let s = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; s += p[0] * q[1] - q[0] * p[1]; } return Math.abs(s) / 2; };
  const volume = (g, k, al, n = 240) => { const c = chamber(g, k, al, n); return (areaOf([...c.W, ...c.F.slice().reverse()]) * g.b) / 1000; };   // cm^3
  const faceAngle = (k, al) => al / 3 + (TAU * k) / 3 + PI / 3;                                  // direction in which the middle of face k points
  const displacement = (g) => (3 * sqrt(3) * g.e * (g.R + g.a) * g.b) / 1000;                     // cm^3 per chamber
  const vLaw = (g, th, Vmin = 0) => Vmin + (displacement(g) / 2) * (1 + cos(2 * th));
  const lean = (e, R, u) => { const t = [-e * sin(u) - (R / 3) * sin(u / 3), e * cos(u) + (R / 3) * cos(u / 3)], l = hypot(...t), N = [t[1] / l, -t[0] / l], d = [cos(u / 3), sin(u / 3)]; return Math.asin(d[0] * N[1] - d[1] * N[0]); };
  const leanMax = (e, R) => Math.asin((3 * e) / R);
  const compMax = (e, R) => { const g = { e, R, a: 0, b: 1000 }, lo = volume(g, 0, rad(90)); return (lo + displacement(g)) / lo; };   // no pocket in the rotor, no clearance
  // four strokes from the direction of the face: 0 intake, 1 compression, 2 power, 3 exhaust
  const strokeOf = (th) => { const x = md(th + PI / 2, TAU); return Math.min(3, Math.floor(x / (PI / 2))); };
  // ideal four-stroke cycle at constant heat per charge; pressures in bar, volumes relative to the least one
  const GAM = 1.4, DTQ = 1800, T1 = 300;
  function cyclePV(th, r, load) {
    const x = md(th + PI / 2, TAU), v = 1 + ((r - 1) / 2) * (1 + cos(2 * th)), p1 = load, T2 = T1 * r ** (GAM - 1), p2 = p1 * r ** GAM, p3 = (p2 * (T2 + DTQ)) / T2, q = Math.floor(x / (PI / 2));
    return { v, p: q === 1 ? p1 * (r / v) ** GAM : q === 2 ? p3 * (1 / v) ** GAM : q === 3 ? 1 : p1, q };
  }
  const eff = (r) => 1 - r ** (1 - GAM);
  // torque on the shaft in N m from one rotor, by virtual work: sum of (p - 1 bar) dV/dalpha over its three chambers
  function torque(g, al, r, load) { const Vs = displacement(g) * 1e-6; let M = 0; for (let k = 0; k < 3; k++) { const th = faceAngle(k, al), c = cyclePV(th, r, load); M += (c.p - 1) * 1e5 * (-(Vs / 3) * sin(2 * th)); } return M; }
  const workCycle = (g, r, load) => { const Vs = displacement(g) * 1e-6, V1 = (Vs * r) / (r - 1), p1 = load * 1e5; return ((p1 * V1) / T1 / (GAM - 1)) * DTQ * eff(r) + (p1 - 1e5) * Vs; };   // J: loop area, pumping included
  const pathLen = (P) => { let s = 0; for (let i = 1; i < P.length; i++) s += hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return s; };
  // wall area round the gas per volume at the least volume, 1/cm, against a piston engine of equal displacement with bore = stroke
  function surfaceRatio(g, r) { const c = chamber(g, 0, rad(90), 240), Vs = displacement(g), Vc = Vs / (r - 1), w = ((pathLen(c.W) + pathLen(c.F)) * g.b) / 100 + (2 * areaOf([...c.W, ...c.F.slice().reverse()])) / 100, B = Math.cbrt((4 * Vs) / PI), hc = Vc / ((PI * B * B) / 4); return [w / Vc, ((PI * B * B) / 2 + PI * B * hc) / Vc]; }
  (window.LabModels = window.LabModels || {})['wankel-engines'] = { REF, H, wall, center, place, touch, flank, rotor, chamber, areaOf, volume, faceAngle, displacement, vLaw, lean, leanMax, compMax, strokeOf, cyclePV, eff, torque, workCycle, surfaceRatio };

  /* ================= shared drawing ================= */
  const isFlat = () => /[?&]flat\b/.test(location.search);
  function frame(ctx) {
    const st = ctx.state; if (st.frame && st.frame.isConnected) return;
    ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); st.ah = L.h('div', '', st.frame);
    const row = L.h('div', 'lab-row', st.frame), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row); st.cap2 = L.h('p', 'lab-cap', c1); st.g2 = L.h('div', '', c1); st.cap3 = L.h('p', 'lab-cap', c2); st.g3 = L.h('div', '', c2); st.leg = L.h('div', '', st.frame);
  }
  const STR = [['intake', '吸入', 'c1'], ['compression', '圧縮', 'c3'], ['power', '燃焼・膨張', 'c2'], ['exhaust', '排気', 'c4']];
  // the engine stands with its long axis upright: engine (x, y) goes to the page as (-y, x)
  const S0 = 0.0205, up = ([x, y]) => [-y * S0, x * S0], flat2 = ([x, y]) => [-y, x];
  const steel = (S, o = {}) => S.mat('#c2c7cd', { metal: 0.95, rough: 0.26, ...o }), dark = (S, o = {}) => S.mat('#6d747d', { metal: 0.9, rough: 0.34, ...o }), alu = (S, o = {}) => S.mat('#d7dadd', { metal: 0.75, rough: 0.42, ...o });
  // a plate: outline [x, z] extruded along y from y0 (front) to y1 (back), with holes
  function plateGeo(S, pts, holes, y0, y1, bevel = 0) {
    const TH = S.THREE, sh = new TH.Shape(pts.map(([x, z]) => new TH.Vector2(x, z))); for (const h of holes) sh.holes.push(new TH.Path(h.map(([x, z]) => new TH.Vector2(x, z))));
    const g = new TH.ExtrudeGeometry(sh, { depth: y1 - y0 - 2 * bevel, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 6, steps: 1 }); g.rotateX(PI / 2); g.translate(0, y1 - bevel, 0); return g;   // z of the shape becomes -y, then stands up
  }
  const circ = (r, n = 96, c = [0, 0]) => L.seq(n, (i) => [c[0] + r * cos((TAU * i) / n), c[1] + r * sin((TAU * i) / n)]);
  const gearPts = (r, z, h, inner) => L.seq(z * 8, (i) => { const f = i / 8, u = f - Math.floor(f), k = u < 0.2 ? 1 : u < 0.32 ? 1 - (u - 0.2) / 0.12 : u < 0.72 ? 0 : u < 0.84 ? (u - 0.72) / 0.12 : 1, q = r + (inner ? -1 : 1) * h * (k - 0.5) * 2, t = (TAU * (f + 0.4)) / z; return [q * cos(t), q * sin(t)]; });
  function mesh(S, g, m, par) { const o = new S.THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; (par || S.scene).add(o); return o; }
  // gas in a chamber: a cap a little behind the front, rebuilt in place
  function gas(S, n, y, o = {}) {
    const TH = S.THREE, g = new TH.BufferGeometry(), pos = new Float32Array((n + 1) * 2 * 3), idx = []; for (let i = 0; i < n; i++) { const a = 2 * i; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(idx); g.setAttribute('position', new TH.BufferAttribute(pos, 3));
    const nr = new Float32Array(pos.length); for (let i = 0; i < nr.length; i += 3) nr[i + 1] = -1; g.setAttribute('normal', new TH.BufferAttribute(nr, 3));
    const m = new TH.Mesh(g, S.mat('c1', { rough: 0.9, coat: 0, opacity: o.opacity ?? 0.62, ...o })); m.frustumCulled = false; m.renderOrder = 3;
    m.lay = (W, F) => { for (let i = 0; i <= n; i++) { const p = up(W[i]), q = up(F[i]); pos.set([p[0], y, p[1], q[0], y, q[1]], i * 6); } g.attributes.position.needsUpdate = true; S.invalidate(); }; return m;
  }
  const PAD = (host) => ({ l: (host.clientWidth || 600) < 520 ? 40 : 50, r: 20, t: 14, b: 44 });
  const HALF = (REF.b * S0) / 2;
  // housing ring, rotor with corner seals and ring gear, built for given sizes; returns parts to move
  function rotorParts(S, g, o = {}) {
    const TH = S.THREE, y0 = -HALF + 0.012, y1 = HALF - 0.012, gr = new TH.Group(), pts = rotor(g.e, g.R, 60).map(up), rg = 3 * g.e * S0;
    mesh(S, plateGeo(S, pts, [circ(rg + 0.085)], y0, y1, 0.02), o.mat || S.mat('#aeb4bb', { metal: 0.85, rough: 0.38 }), gr);
    mesh(S, plateGeo(S, circ(rg + 0.09), [gearPts(rg, 51, 0.032, true)], y0 + 0.03, y0 + 0.36), dark(S), gr);                    // ring gear, three teeth for every two of the fixed gear
    mesh(S, plateGeo(S, circ(rg + 0.09), [circ(rg - 0.035)], y0 + 0.42, y1), S.mat('#c9a36a', { metal: 0.8, rough: 0.35 }), gr);     // bearing
    for (let k = 0; k < 3; k++) { const p = up(turn([g.R + 0.3, 0], (TAU * k) / 3)), s = mesh(S, new TH.BoxGeometry(0.13, y1 - y0, 0.05), S.mat('hl', { metal: 0.5, rough: 0.3 }), gr); const f = atan2(p[1], p[0]), l = hypot(...p) - 0.055; s.position.set(l * cos(f), 0, l * sin(f)); s.rotation.y = -f; }
    // pockets that hold the charge at ignition
    if (o.pocket !== false) for (let k = 0; k < 3; k++) { const m = g.R - 2 * g.e, f = PI / 3 + (TAU * k) / 3, q = up(turn([m, 0], f)), h = mesh(S, new TH.BoxGeometry(0.045, (y1 - y0) * 0.45, 0.95), S.mat('#5b6168', { metal: 0.7, rough: 0.6 }), gr), w = atan2(q[1], q[0]), l = hypot(...q) - 0.012; h.position.set(l * cos(w), 0, l * sin(w)); h.rotation.y = -w; }
    S.add(gr); gr.set = (al, y = 0) => { const c = up(center(g.e, al)); gr.position.set(c[0], y, c[1]); gr.rotation.y = -al / 3; }; return gr;
  }
  const housePts = (g, n = 240) => L.seq(n, (i) => up(wall(g.e, g.R, g.a, (6 * PI * i) / n)));
  const outerPts = (g, w, n = 240) => L.seq(n, (i) => up(wall(g.e * 0.55, g.R + 2, w, (6 * PI * i) / n)));

  /* ================= 1. four strokes at three faces (3D) ================= */
  D['wk-engine'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, g = REF, show = Math.round(v.show); st.al = rad(clamp(v.al, 0, 1080)); frame(ctx);
      const flat = st.flat || isFlat(), phone = (ctx.host.clientWidth || 900) < 560, Vs = displacement(g), Vmin = Vs / 9;
      (st.capA = () => { const flat = st.flat || isFlat(); L.setText(st.cap1, show === 2 ? T(tx`The gears that keep the rotor in step. The small gear is bolted to the side of the engine and never turns. The ring gear in the rotor rolls round it, and the gold disc, part of the shaft, pushes the rotor round.`, tx`ローターの向きを保つ歯車です。小さい歯車はエンジンの側面に固定され、回りません。ローターの内歯車がそのまわりを転がり、軸の一部である金色の円板がローターを押して回します。`)
        : T(tx`A Wankel engine with its front cover removed. The rotor's three corners never leave the wall, and each of the three spaces round it goes through all four strokes. ${flat ? '' : 'Drag the gold knob on the shaft, or press Run it.'}`, tx`前のふたを外したヴァンケルエンジンです。ローターの 3 つの角は壁から離れず、まわりの 3 つの空間がそれぞれ 4 つの行程をすべて行います。${flat ? '' : '軸の金色のつまみをドラッグするか、「回す」を押してください。'}`)); })();
      L.setText(st.cap2, T(tx`Volume of each of the three spaces while the shaft turns three times. Each curve is \(360^\circ\) behind the one before, so one power stroke begins in every turn of the shaft.`, tx`軸が 3 回転する間の、3 つの空間それぞれの体積です。曲線は \(360^\circ\) ずつずれているので、軸が 1 回転するたびに膨張行程が 1 回始まります。`));
      L.setText(st.cap3, T(tx`The same gears seen flat. Ring gear and fixed gear have 3 : 2 teeth. The marks show how far each has turned: the shaft arm goes round three times while the rotor turns once.`, tx`同じ歯車を平面で見た図です。内歯車と固定歯車の歯数の比は 3 : 2 です。印は回った角度を表します。軸の腕が 3 周する間に、ローターは 1 回転します。`));
      const drawV = () => {
        st.g2.replaceChildren(); const f = L.fig(st.g2, { x: [0, 1080], y: [0, Vs * 1.24], pad: PAD(st.g2), aspect: 0.74, maxH: 340, xlabel: T('shaft angle (°)', '軸の角度（°）'), ylabel: T('volume (cm³)', '体積（cm³）'), ticksX: [0, 360, 720, 1080].map((q) => [q, String(q)]) }), a = deg(st.al);
        for (let k = 0; k < 3; k++) { const on = show !== 1 || k === 0; f.line(L.sample(0, 1080, 200, (x) => [x, vLaw(g, faceAngle(k, rad(x)), Vmin)]), { c: 'muted', w: on ? 1.4 : 1, op: on ? 0.9 : 0.35 }); if (on) for (let x = 0; x < 1080; x += 270) { void x; } }
        // the first chamber's curve in the colors of its strokes
        for (let q = 0; q < 1080; q += 10) { const s = strokeOf(faceAngle(0, rad(q + 5))); f.line(L.sample(q, q + 10, 4, (x) => [x, vLaw(g, faceAngle(0, rad(x)), Vmin)]), { c: STR[s][2], w: 3.4 }); }
        f.vline(a, { c: 'hl', w: 1.4, dash: '3 3' }); for (let k = 0; k < 3; k++) if (show !== 1 || !k) { const th = faceAngle(k, st.al); f.dot(a, vLaw(g, th, Vmin), { c: STR[strokeOf(th)][2], r: 5, layer: 'over' }); }
        f.handle(a, 0, { c: 'hl', r: 8, bounds: [0, 1080, 0, 0], label: T('shaft angle', '軸の角度'), onDrag: (x) => { st.anim?.stop(); ctx.set('al', Math.round(x / 5) * 5); } });
      };
      const drawG = () => {
        st.g3.replaceChildren(); const e = g.e, f = L.fig(st.g3, { x: [-70, 70], y: [-82, 70], equal: true, axes: false, grid: false, maxH: 360 }), c = center(e, st.al), z = 34, off = (p, q) => [p[0] + q[0], p[1] + q[1]];
        f.poly(gearPts(2 * e, z, 1.5).map(flat2), { c: 'muted', fillOp: 0.28, w: 1.4 }); f.line(gearPts(3 * e, 51, 1.5, true).map((p) => flat2(off(turn(p, st.al / 3), c))), { c: 'c1', w: 1.6, closed: true }); f.line(circ(3 * e + 6, 90).map((p) => flat2(off(p, c))), { c: 'c1', w: 1.4, closed: true, op: 0.7 });
        f.seg(flat2([0, 0]), flat2(c), { c: 'hl', w: 4 }); f.dot(...flat2([0, 0]), { c: 'ink', r: 4 }); f.dot(...flat2(c), { c: 'hl', r: 5 }); const m = off(turn([3 * e + 3, 0], st.al / 3), c); f.dot(...flat2(m), { c: 'c1', r: 5 }); f.dot(...flat2([2 * e - 4, 0]), { c: 'muted', r: 4 }); f.dot(...flat2([-2 * e * cos(st.al), -2 * e * sin(st.al)]), { c: 'c2', r: 5 });
        f.text(0, -77, T('contact of the gears in orange', 'オレンジ：歯車の接点'), { small: true, c: 'muted' });
      };
      const read = () => { const th = faceAngle(0, st.al), s = strokeOf(th);
        ctx.readout([{ k: T('shaft has turned', '軸の回転'), v: `\\(${nt(deg(st.al), 0)}^\\circ\\)`, tone: 'key' }, { k: T('rotor has turned', 'ローターの回転'), v: `\\(${nt(deg(st.al) / 3, 1)}^\\circ\\)`, tone: 'good' }, { k: T('colored curve: stroke', '色つきの曲線：行程'), v: T(STR[s][0], STR[s][1]) }, { k: T('its volume', 'その体積'), v: `\\(${nt(vLaw(g, th, Vmin), 0)}\\) cm³` }, { k: T('swept by each space', '1 つの空間の排気量'), v: `\\(${nt(Vs, 1)}\\) cm³` }],
          T('Intake and exhaust openings are holes in the wall. The corners of the rotor open and close them, so the engine has no valves.', '吸気口と排気口は壁にあけた穴です。ローターの角がそれらを開閉するので、バルブはありません。')); };
      const apply = () => { const S = st.S3; if (!S || st.flat) return; const c = st.parts; c.rot.set(st.al); c.shaft.rotation.y = -st.al; c.rot.visible = true; for (let k = 0; k < 3; k++) { const G = c.gas[k], w = chamber(g, k, st.al, 72), th = faceAngle(k, st.al); G.lay(w.W, w.F); G.visible = show === 0 || (show === 1 && k === 0); G.material.color.copy(S.colour(STR[strokeOf(th)][2])); const m = up(turn([g.R - g.e * 0.2, 0], th)); c.lab[k].show(G.visible).set([m[0], -HALF - 0.02, m[1]], T(STR[strokeOf(th)][0], STR[strokeOf(th)][1])); }
        const sp = [0, 1, 2].some((k) => { const d = md(faceAngle(k, st.al) - PI / 2, TAU); return d < rad(9) || d > TAU - rad(4); }) && show !== 2; c.spark.forEach((m) => { m.visible = sp; }); const kn = [1.0 * Math.sin(-st.al), 1.0 * Math.cos(st.al)]; void kn; const hp = up([48 * cos(st.al), 48 * sin(st.al)]); st.kn.at([hp[0], -HALF - 0.62, hp[1]]); S.invalidate(); };
      const show2 = () => { drawV(); drawG(); read(); if (st.flat) drawFlat(); else apply(); };
      const drawFlat = () => { st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-125, 125], y: [-130, 130], equal: true, axes: false, grid: false, maxH: 460 }); f.line(L.seq(240, (i) => flat2(wall(g.e, g.R, g.a, (6 * PI * i) / 240))), { closed: true, c: 'ink', w: 5 }); for (let k = 0; k < 3; k++) { const w = chamber(g, k, st.al, 60), s = strokeOf(faceAngle(k, st.al)); f.poly([...w.W, ...w.F.slice().reverse()].map(flat2), { c: STR[s][2], fillOp: 0.35, w: 1 }); } f.poly(rotor(g.e, g.R, 40).map((p) => flat2(place(p, g.e, st.al))), { c: 'muted', fillOp: 0.4, w: 2 }); };
      st.anim?.stop(); st.ah.replaceChildren(); const a0 = st.al;
      st.anim = L.animator(st.ah, (dt, t, lab) => { if (dt > 0 || t > 0) { st.al = md(a0 + t * rad(110), 6 * PI); ctx.set('al', Math.round(deg(st.al)), true); show2(); } lab.textContent = `${Math.round(deg(st.al))}°`; return true; }, { autoplay: false, playLabel: T('Run it', '回す') });
      st.leg.replaceChildren(); L.legend(st.leg, STR.map(([en, ja, c]) => ({ c, label: T(en, ja) }))); drawV(); drawG(); read();
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 1.05 : 0.66, maxH: 580, camera: phone ? [-1.6, -13.2, 2.6] : [-1.9, -10.6, 2.3], target: [0.1, 0, -0.04], fov: 33,
        label: T('3D Wankel engine with the front cover removed: triangular rotor in a pinched oval housing. Drag to rotate; drag the gold knob to turn the shaft.', '前のふたを外したヴァンケルエンジンの 3D 図。くびれた楕円形のハウジングと三角形のローター。ドラッグで回転、金色のつまみで軸を回せます。'),
        init(S) {
          st.flat = false; st.S3 = S; const TH = S.THREE, y0 = -HALF, y1 = HALF, W = housePts(g), P = {};
          const holes = [W]; for (let i = 0; i < 18; i++) { const u = (6 * PI * (i + 0.5)) / 18, f = md(u / 3, TAU), d = deg(f); if (Math.abs(d - 90) < 24 || Math.abs(d - 270) < 38) continue; holes.push(circ(0.075, 20, up(wall(g.e * 0.78, g.R + 1, 14, u)))); }
          mesh(S, plateGeo(S, outerPts(g, 27), holes, y0, y1, 0.02), alu(S)); mesh(S, plateGeo(S, W.map((p) => p), [L.seq(240, (i) => up(wall(g.e, g.R, g.a + 2.2, (6 * PI * i) / 240))).map((p) => p)].slice(1), y1 - 0.001, y1 + 0.0), alu(S)).visible = false;
          mesh(S, plateGeo(S, outerPts(g, 27), [circ(0.45)], y1, y1 + 0.17, 0.015), alu(S, { rough: 0.5 }));
          // wall lining: a thin bright band
          mesh(S, plateGeo(S, L.seq(240, (i) => up(wall(g.e, g.R, g.a + 2.4, (6 * PI * i) / 240))), [W], y0 - 0.012, y1), S.mat('#dfe3e7', { metal: 0.9, rough: 0.38 }));
          // openings and plugs: engine side y < 0 is the right side of the page
          for (const [f, c] of [[-62, 'c1'], [-118, 'c4']]) { const u = 3 * rad(f), a = up(wall(g.e, g.R, g.a, u)), b = up(wall(g.e, g.R, g.a + 82, u)), d = [b[0] - a[0], b[1] - a[1]], l = hypot(...d), t = atan2(d[1], d[0]), pm = S.mat(c, { rough: 0.35, metal: 0.3 }), q = new TH.CylinderGeometry(0.2, 0.2, l - 0.36, 32, 1, true).rotateZ(PI / 2), m = mesh(S, q, pm); m.material.side = TH.DoubleSide; const k = (l + 0.36) / 2; m.position.set(a[0] + (d[0] / l) * k * 1.0, 0, a[1] + (d[1] / l) * k); m.rotation.y = -t; const op = mesh(S, new TH.CylinderGeometry(0.17, 0.17, 0.02, 32).rotateZ(PI / 2), S.mat(c, { rough: 0.8, glow: 0.25 })); op.position.set(a[0] + (d[0] / l) * 0.02, 0, a[1] + (d[1] / l) * 0.02); op.rotation.y = -t; }
          P.spark = []; for (const f of [81, 100]) { const u = 3 * rad(f), a = up(wall(g.e, g.R, g.a, u)), b = up(wall(g.e, g.R, g.a + 40, u)), d = [b[0] - a[0], b[1] - a[1]], l = hypot(...d), n = [d[0] / l, d[1] / l], t = atan2(d[1], d[0]); const rod = (r, s0, s1, m) => { const o = mesh(S, new TH.CylinderGeometry(r, r, s1 - s0, 24).rotateZ(PI / 2), m); o.position.set(a[0] + (n[0] * (s0 + s1)) / 2, 0, a[1] + (n[1] * (s0 + s1)) / 2); o.rotation.y = -t; }; rod(0.06, 0.03, 0.45, steel(S)); rod(0.1, 0.5, 0.66, steel(S)); rod(0.055, 0.66, 1.05, S.mat('#f4f1ea', { rough: 0.25, coat: 1 })); const sp = new TH.Mesh(new TH.SphereGeometry(0.09, 20, 14), S.mat('#ffd76a', { glow: 1.6 })); sp.position.set(a[0] - n[0] * 0.05, y0 * 0.4, a[1] - n[1] * 0.05); S.add(sp); P.spark.push(sp); }
          P.rot = rotorParts(S, g); P.shaft = new TH.Group(); const rg = 3 * g.e * S0, ec = up([g.e, 0]);
          { const lobe = new TH.Mesh(new TH.CylinderGeometry(rg - 0.05, rg - 0.05, 0.92, 96), S.mat('#d9a441', { metal: 0.85, rough: 0.3 })); lobe.position.set(ec[0], y0 + 0.98, ec[1]); lobe.castShadow = lobe.receiveShadow = true; const main = new TH.Mesh(new TH.CylinderGeometry(0.36, 0.36, 3.3, 64), steel(S)); main.position.y = 0.35; main.castShadow = true; const arm = new TH.Mesh(new TH.BoxGeometry(0.16, 0.12, 1.02), S.mat('#d9a441', { metal: 0.85, rough: 0.3 })), h = up([24, 0]); arm.position.set(h[0], y0 - 0.62, h[1]); const cap = new TH.Mesh(new TH.CylinderGeometry(0.36, 0.36, 0.14, 48), S.mat('#d9a441', { metal: 0.85, rough: 0.3 })); cap.position.y = y0 - 0.62; P.shaft.add(lobe, main, arm, cap); S.add(P.shaft); }
          mesh(S, plateGeo(S, gearPts(2 * g.e * S0, 34, 0.03), [circ(0.4)], y0 + 0.02, y0 + 0.37), steel(S, { rough: 0.3 })); mesh(S, plateGeo(S, circ(0.5), [circ(0.4)], y0 - 0.26, y0 + 0.03), steel(S));
          P.gas = L.seq(3, () => { const m = gas(S, 72, y0 + 0.012); S.add(m); return m; }); P.lab = L.seq(3, () => S.label('', [0, 0, 0], { small: true }));
          const pi = up(wall(g.e, g.R, 92, 3 * rad(-62))), pe = up(wall(g.e, g.R, 92, 3 * rad(-118))), pp = up(wall(g.e, g.R, 48, 3 * rad(90))); S.label(T('fresh mixture in', '混合気'), [pi[0], 0, pi[1] + 0.3], { small: true }); S.label(T('exhaust out', '排気'), [pe[0], 0, pe[1] - 0.3], { small: true }); S.label(T('spark plugs', '点火プラグ'), [pp[0], 0, pp[1] + 0.42], { small: true });
          st.parts = P; st.kn = S.handle([0, -2, 1], { c: 'hl', r: 0.085, plane: [[0, 1, 0], [0, y0 - 0.62, 0]], onDrag: (q) => { const a = atan2(-q.x, q.z), cur = md(st.al, TAU), d = md(a - cur + PI, TAU) - PI; st.anim?.stop(); st.al = clamp(st.al + d, 0, 6 * PI); if (st.al >= 6 * PI - 0.01 && d > 0) st.al = 0.001; else if (st.al <= 0.001 && d < 0) st.al = 6 * PI - 0.02; ctx.set('al', Math.round(deg(st.al))); const hp = up([48 * cos(st.al), 48 * sin(st.al)]); return [hp[0], y0 - 0.62, hp[1]]; } });
          S._floorZ = -(g.R + g.e + 30) * S0;
        },
        update(S) { apply(); S.fitStage?.(); },
        fallback() { st.flat = true; st.capA(); drawFlat(); },
      });
    },
  };

  /* ================= 2. the curve and the triangle (3D) ================= */
  D['wk-trochoid'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, g = { e: clamp(v.e, 5, 17), R: clamp(v.R, 80, 130), a: clamp(v.a, 0, 5), b: clamp(v.b, 40, 100) }; frame(ctx); if (st.u === undefined) st.u = rad(470); st.g = g;
      const flat = st.flat || isFlat(), phone = (ctx.host.clientWidth || 900) < 560, K = g.R / g.e, mx = leanMax(g.e, g.R);
      (st.capA = () => { const flat = st.flat || isFlat(); L.setText(st.cap1, T(tx`A ring rolls on the outside of a fixed gear, carrying a pen on a long arm. The pen draws the housing of the engine; the rotor's three corners are three such pens. ${flat ? '' : 'Press Draw it, or drag the gold pen to change the length of the arm.'}`, tx`固定した歯車のまわりを輪が転がり、長い腕の先のペンを運びます。ペンの描く線がエンジンのハウジングの形です。ローターの 3 つの角は、このようなペン 3 本にあたります。${flat ? '' : '「描く」を押すか、金色のペンをドラッグして腕の長さを変えてください。'}`)); })();
      L.setText(st.cap2, T(tx`How far the corner seal leans from standing square on the wall, all the way round. The dashed lines are at \(\arcsin(3e/R)\).`, tx`角のシールが、壁に垂直な向きからどれだけ傾くかを一周にわたって示したものです。破線は \(\arcsin(3e/R)\) の角度です。`));
      L.setText(st.cap3, T(tx`The highest compression ratio that the shape allows, with a rotor that fills the narrow space completely, against \(K=R/e\). A rounder housing, less pinched at the waist, compresses more but sweeps less.`, tx`ローターが狭い空間をできるだけ埋めたときに、この形で得られる最大の圧縮比を \(K=R/e\) に対して示したものです。\(K\) が大きく、くびれの浅い形ほど強く圧縮できますが、排気量は小さくなります。`));
      { st.g2.replaceChildren(); const lim = Math.max(20, Math.ceil(deg(mx) / 10) * 10 + 4), f = L.fig(st.g2, { x: [0, 360], y: [-lim, lim], pad: PAD(st.g2), aspect: 0.74, maxH: 330, xlabel: T('place round the housing (°)', 'ハウジングに沿った位置（°）'), ylabel: T('lean (°)', '傾き（°）'), ticksX: [0, 90, 180, 270, 360].map((q) => [q, String(q)]) }); f.line(L.sample(0, 360, 240, (x) => [x, deg(lean(g.e, g.R, 3 * rad(x)))]), { c: 'c2', w: 2.8 }); for (const s of [-1, 1]) f.hline(s * deg(mx), { c: 'muted', w: 1.2, dash: '5 4' }); st.f2 = f; const x = md(deg(st.u / 3), 360); st.d2 = f.dot(x, deg(lean(g.e, g.R, st.u)), { c: 'hl', r: 6 }); }
      { st.g3.replaceChildren(); const tab = st.tab || (st.tab = L.seq(26, (i) => { const k = 4.6 + (i * 8.4) / 25; return [k, compMax(1, k)]; })), f = L.fig(st.g3, { x: [4.5, 13], y: [0, Math.ceil(tab[25][1] / 5) * 5 + 5], aspect: 0.74, maxH: 330, xlabel: tx`\(K=R/e\)`, ylabel: T('highest compression ratio', '最大の圧縮比') }); f.line(tab, { c: 'c1', w: 2.8 }); if (K <= 13) { f.vline(K, { c: 'hl', w: 1.3, dash: '3 3' }); f.dot(K, compMax(g.e, g.R), { c: 'hl', r: 7 }); } }
      const cm = compMax(g.e, g.R);
      ctx.readout([{ k: T(tx`shape \(K=R/e\)`, tx`形を決める比 \(K=R/e\)`), v: `\\(${nt(K, 2)}\\)`, tone: 'key' }, { k: T('swept volume of a chamber', '1 室の排気量'), v: `\\(${nt(displacement(g), 1)}\\) cm³`, tone: 'good' }, { k: T('greatest lean of a seal', 'シールの最大の傾き'), v: `\\(${nt(deg(mx), 1)}^\\circ\\)` }, { k: T('highest compression ratio', '最大の圧縮比'), v: `\\(${nt(cm, 1)}\\)` }, { k: T('height and width inside', '内側の高さと幅'), v: `\\(${nt(2 * (g.R + g.e + g.a), 0)}\\times${nt(2 * (g.R - g.e + g.a), 0)}\\) mm` }],
        deg(mx) > 30 ? T('A lean beyond about 30° is hard on the seals. Engines use a longer arm for the same throw.', '傾きが約 30° を超えるとシールに無理がかかります。実際のエンジンでは、偏心に対して腕をもっと長くします。') : K > 9 ? T('Easy on the seals, but a large engine for a small swept volume.', 'シールは楽ですが、排気量のわりに大きなエンジンになります。') : T('Close to the proportions that were built: enough volume, and a lean that the seals can bear.', '実際に作られたエンジンに近い割合です。排気量が十分にあり、シールの傾きも無理のない範囲です。'));
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'hl', label: T('pen, and the corner it stands for', 'ペンと、それが表すローターの角') }, { c: 'c1', label: T('rolling ring', '転がる輪') }, { c: 'c2', label: T('direction square to the wall', '壁に垂直な向き') }]);
      const apply = () => { const S = st.S3, G = st.g; if (!S || st.flat) return; const u = st.u, c = up(center(G.e, u)), p = H(G.e, G.R, u), pp = up(p), full = Math.min(1, Math.max(0, st.prog ?? 1)); st.ring.position.set(c[0], 0, c[1]); st.ring.rotation.y = -u / 3; st.arm.set2(c, pp); st.pen.at([pp[0], -0.34, pp[1]]);
        const N = Math.max(2, Math.round(260 * full)), u0 = u - 6 * PI * full; st.line.update(L.seq(N + 1, (i) => { const q = up(H(G.e, G.R, u0 + (6 * PI * full * i) / N)); return [q[0], -0.36, q[1]]; })); const a = lean(G.e, G.R, u), w = up(wall(G.e, G.R, 34, u)); st.nrm.update([[pp[0], -0.36, pp[1]], [w[0], -0.36, w[1]]]); st.lb.set([w[0] + 0.05, -0.36, w[1]], `\\(${nt(Math.abs(deg(a)), 1)}^\\circ\\)`); const dx = up([p[0] + 24 * cos(u / 3), p[1] + 24 * sin(u / 3)]); st.ext.update([[pp[0], -0.36, pp[1]], [dx[0], -0.36, dx[1]]]); S.invalidate(); };
      const upd = () => { const x = md(deg(st.u / 3), 360); st.d2.setAttribute('cx', st.f2.X(x)); st.d2.setAttribute('cy', st.f2.Y(deg(lean(st.g.e, st.g.R, st.u)))); if (st.flat) drawFlat(); else apply(); };
      const drawFlat = () => { st.v3.replaceChildren(); const m = g.R + g.e + 14, f = L.fig(st.v3, { x: [-m, m], y: [-m, m], equal: true, axes: false, grid: false, maxH: 440 }), c = center(g.e, st.u), p = H(g.e, g.R, st.u); f.line(L.seq(240, (i) => flat2(wall(g.e, g.R, g.a, (6 * PI * i) / 240))), { closed: true, c: 'ink', w: 3 }); f.poly(rotor(g.e, g.R, 40).map((q) => flat2(place(q, g.e, st.u))), { c: 'muted', fillOp: 0.25, w: 1.6 }); f.circle(0, 0, 2 * g.e, { c: 'muted', w: 2 }); f.circle(...flat2(c), 3 * g.e, { c: 'c1', w: 2.4 }); f.seg(flat2(c), flat2(p), { c: 'hl', w: 3 }); f.dot(...flat2(p), { c: 'hl', r: 6 }); };
      st.anim?.stop(); st.ah.replaceChildren();
      st.anim = L.animator(st.ah, (dt, t, lab) => { if (t > 0 || dt > 0) { st.prog = Math.min(1, t / 10); st.u = 6 * PI * Math.min(1, t / 10); if (t >= 10) { st.prog = 1; } upd(); } lab.textContent = t > 0 ? T(`arm turned ${Math.round(deg(st.u / 3))}°`, `腕の回転 ${Math.round(deg(st.u / 3))}°`) : ''; return t < 10; }, { autoplay: false, once: true, duration: 10, playLabel: T('Draw it', '描く') });
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 1.05 : 0.64, maxH: 560, camera: phone ? [2.6, -12.6, 3.0] : [2.4, -9.2, 2.7], target: [0, 0, 0], fov: 33,
        label: T('3D gear pair with a pen on an arm drawing the pinched oval of the Wankel housing. Drag to rotate; drag the gold pen to change the arm.', '歯車と腕の先のペンが、ヴァンケルエンジンのハウジングの形を描く 3D 図。ドラッグで回転、金色のペンで腕の長さを変えられます。'),
        init(S) {
          st.flat = false; st.S3 = S; const TH = S.THREE; st.st0 = new TH.Group(); S.add(st.st0); st.ring = new TH.Group(); S.add(st.ring);
          st.arm = new TH.Group(); const bar = mesh(S, new TH.BoxGeometry(1, 0.07, 0.13), S.mat('hl', { metal: 0.6, rough: 0.3 }), st.arm), hub = mesh(S, new TH.CylinderGeometry(0.13, 0.13, 0.12, 32), S.mat('hl', { metal: 0.6, rough: 0.3 }), st.arm); S.add(st.arm); st.arm.set2 = (c, p) => { const d = [p[0] - c[0], p[1] - c[1]], l = hypot(...d); bar.scale.x = l; bar.position.set((c[0] + p[0]) / 2, -0.24, (c[1] + p[1]) / 2); bar.rotation.y = -atan2(d[1], d[0]); hub.position.set(c[0], -0.24, c[1]); };
          st.line = S.tube([[0, 0, 0], [0, 0, 1]], { c: 'hl', r: 0.024, segments: 520, glow: 0.3 }); st.nrm = S.tube([[0, 0, 0], [0, 0, 1]], { c: 'c2', r: 0.018, segments: 4 }); st.ext = S.tube([[0, 0, 0], [0, 0, 1]], { c: 'hl', r: 0.014, segments: 4 }); st.lb = S.label('', [0, 0, 0], { c: 'c2', dx: 8 });
          st.pen = S.handle([0, 0, 1], { c: 'hl', r: 0.09, plane: [[0, 1, 0], [0, -0.34, 0]], onDrag: (q) => { const c = up(center(st.g.e, st.u)), R = clamp(hypot(q.x - c[0], q.z - c[1]) / S0, 80, 130); ctx.set('R', Math.round(R)); const p = up(H(st.g.e, Math.round(R), st.u)); return [p[0], -0.34, p[1]]; } });
        },
        update(S) {
          const G = st.g, key = [G.e, G.R, G.a, G.b].join(); if (key !== st.gk) { st.gk = key; const h = (G.b * S0) / 2, clr = (q) => { q.traverse((o) => o.geometry?.dispose?.()); q.clear(); }; clr(st.st0); clr(st.ring); const W = housePts(G), y1 = 2 * h - 0.2;
            mesh(S, plateGeo(S, L.seq(240, (i) => up(wall(G.e, G.R, G.a + 7, (6 * PI * i) / 240))), [W], -0.2, y1, 0.015), S.mat('#c9d3dd', { metal: 0.3, rough: 0.35, opacity: 1 }), st.st0);
            mesh(S, plateGeo(S, gearPts(2 * G.e * S0, 34, 0.0021 * G.e, false), [circ(0.12, 40)], -0.16, 0.16), dark(S), st.st0); mesh(S, new S.THREE.CylinderGeometry(0.1, 0.1, y1 + 0.35, 32), steel(S), st.st0).position.y = (y1 + 0.35) / 2 - 0.25;
            mesh(S, plateGeo(S, circ(3 * G.e * S0 + 0.12), [gearPts(3 * G.e * S0, 51, 0.0021 * G.e, true)], -0.16, 0.16), S.mat('c1', { metal: 0.35, rough: 0.35 }), st.ring);
            const tri = mesh(S, plateGeo(S, rotor(G.e, G.R, 60).map(up), [circ(3 * G.e * S0 + 0.12)], -0.1, 0.1), S.mat('#aeb4bb', { opacity: 0.33, rough: 0.5, coat: 0 }), st.ring); tri.castShadow = false; S._floorZ = -(G.R + G.e + 16) * S0; }
          apply(); S.fitStage?.();
        },
        fallback() { st.flat = true; st.capA(); drawFlat(); },
      });
    },
  };

  /* ================= 3. pressure, volume and torque (3D) ================= */
  D['wk-cycle'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, g = REF, r = clamp(v.r, 7, 11), load = clamp(v.load, 0.3, 1), N = Math.round(v.N); if (st.al === undefined || v.al !== st.vAl) st.al = rad(v.al); st.vAl = v.al; frame(ctx);
      const flat = st.flat || isFlat(), phone = (ctx.host.clientWidth || 900) < 560, Vs = displacement(g), W = workCycle(g, r, load), ph = (j) => (TAU * j) / N, M = (al) => L.seq(N, (j) => torque(g, al + ph(j), r, load)).reduce((s, x) => s + x, 0), mean = (W * N) / TAU, ratio = surfaceRatio(g, r);
      (st.capA = () => { const flat = st.flat || isFlat(); L.setText(st.cap1, T(tx`${N === 1 ? 'One rotor' : `${N} rotors on one shaft, turned ${360 / N}° against each other`}. The gas in each space is tinted by its pressure, from pale at 1 bar to deep red at the peak. Press Run it, or move the shaft with the slider.`, tx`${N === 1 ? 'ローター 1 個のエンジンです。' : `1 本の軸に ${N} 個のローターを ${360 / N}° ずつずらして取りつけたエンジンです。`}各空間のガスを圧力に応じて色づけしています（1 バールは淡い色、最高圧は濃い赤）。「回す」を押すか、スライダーで軸を動かしてください。`)); })();
      L.setText(st.cap2, T(tx`Pressure against volume in one space, for an ideal cycle: compression and expansion without heat loss, and all heat released at the least volume. The dots are the three spaces of the first rotor.`, tx`1 つの空間の圧力と体積の関係です。圧縮と膨張で熱が逃げず、熱がすべて最小の体積で放出される理想的なサイクルです。点は 1 つ目のローターの 3 つの空間です。`));
      L.setText(st.cap3, T(tx`Turning effect on the shaft over one turn of \(360^\circ\). Thin lines: single rotors. Dashed: the mean. More rotors give more torque and a smoother pull.`, tx`軸が \(360^\circ\) 回る間のトルクです。細い線は各ローター、破線は平均です。ローターを増やすと、トルクが大きく、なめらかになります。`));
      const pk = cyclePV(PI / 2 + 1e-6, r, load).p, PMAX = 110;
      const drawPV = () => { st.g2.replaceChildren(); const Vc = Vs / (r - 1), f = L.fig(st.g2, { x: [0, 800], y: [0, PMAX], pad: PAD(st.g2), aspect: 0.8, maxH: 350, xlabel: T('volume (cm³)', '体積（cm³）'), ylabel: T('pressure (bar)', '圧力（バール）') }), at = (th) => { const c = cyclePV(th, r, load); return [c.v * Vc, c.p]; }, up1 = L.sample(1e-6, PI / 2 - 1e-6, 90, (t) => at(t)), dn = L.sample(PI / 2 + 1e-6, PI - 1e-6, 90, (t) => at(t)); f.poly([...up1, ...dn], { c: 'c2', fillOp: 0.12, nostroke: true, w: 0, layer: 'under' }); f.line(up1, { c: 'c3', w: 2.6 }); f.line([up1[90], dn[0]], { c: 'c2', w: 2.6 }); f.line(dn, { c: 'c2', w: 2.6 }); f.line([dn[90], [Vc * r, 1], [Vc, 1]], { c: 'c4', w: 2.2 }); f.line([[Vc, load], [Vc * r, load]], { c: 'c1', w: 2.2 });
        for (let k = 0; k < 3; k++) { const th = faceAngle(k, st.al), c = cyclePV(th, r, load); f.dot(c.v * Vc, c.p, { c: STR[c.q][2], r: 6 }); } };
      const drawM = () => { st.g3.replaceChildren(); const lo = -120, hi = 540 * (N === 3 ? 1.15 : 1), f = L.fig(st.g3, { x: [0, 360], y: [lo, hi], pad: PAD(st.g3), aspect: 0.8, maxH: 350, xlabel: T('shaft angle (°)', '軸の角度（°）'), ylabel: T('torque (N·m)', 'トルク（N·m）'), ticksX: [0, 90, 180, 270, 360].map((q) => [q, String(q)]) }); if (N > 1) for (let j = 0; j < N; j++) f.line(L.sample(0, 360, 180, (x) => [x, torque(g, rad(x) + ph(j), r, load)]), { c: 'muted', w: 1.1, op: 0.8 }); f.line(L.sample(0, 360, 360, (x) => [x, M(rad(x))]), { c: 'c1', w: 2.8 }); f.hline(mean, { c: 'c2', w: 1.6, dash: '6 4' }); f.hline(0, { c: 'zero', w: 1, dash: '1 0' }); const x = md(deg(st.al), 360); f.vline(x, { c: 'hl', w: 1.3, dash: '3 3' }); f.dot(x, M(st.al), { c: 'hl', r: 6 }); };
      const read = () => ctx.readout([{ k: T('ideal efficiency', '理想的な効率'), v: `\\(${nt(100 * eff(r), 1)}\\%\\)`, tone: 'key' }, { k: T('mean torque', '平均トルク'), v: `\\(${nt(mean, 0)}\\) N·m`, tone: 'good' }, { k: T('torque now', '今のトルク'), v: `\\(${nt(M(st.al), 0)}\\) N·m` }, { k: T('peak pressure', '最高圧力'), v: `\\(${nt(pk, 0)}\\) bar` }, { k: T('wall per volume at ignition: Wankel, piston', '点火時の体積あたりの壁面積：ヴァンケル、ピストン'), v: `\\(${nt(ratio[0], 1)},\\ ${nt(ratio[1], 1)}\\) /cm` }],
        T('The long, flat space at ignition has about twice as much cold wall for its volume as a piston chamber. Heat lost there is one reason a real Wankel falls far below the ideal.', '点火時の空間は長く平たいので、体積あたりの冷たい壁がピストン式の約 2 倍あります。そこで失われる熱が、実際のヴァンケルエンジンが理想に遠く及ばない理由の 1 つです。'));
      const tint = (S, p) => { const t = clamp(Math.log(Math.max(1, p)) / Math.log(PMAX), 0, 1); return new S.THREE.Color().copy(S.dark ? new S.THREE.Color('#5a6f8c') : new S.THREE.Color('#cfdbe8')).lerp(new S.THREE.Color(t > 0.5 ? '#d02a12' : '#e8893a'), t > 0.5 ? 0.35 + 0.65 * (t - 0.5) * 2 : t * 1.5); };
      const apply = () => { const S = st.S3; if (!S || st.flat) return; st.units.forEach((U, j) => { U.root.visible = j < N; if (j >= N) return; const al = st.al + ph(j); U.rot.set(al); U.lobe.rotation.y = -al; for (let k = 0; k < 3; k++) { const w = chamber(g, k, al, 48), c = cyclePV(faceAngle(k, al), r, load); U.gas[k].lay(w.W, w.F); U.gas[k].material.color.copy(tint(S, c.p)); } }); S.invalidate(); };
      const drawFlat = () => { st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-125, 125], y: [-130, 130], equal: true, axes: false, grid: false, maxH: 420 }); f.line(L.seq(240, (i) => flat2(wall(g.e, g.R, g.a, (6 * PI * i) / 240))), { closed: true, c: 'ink', w: 5 }); for (let k = 0; k < 3; k++) { const w = chamber(g, k, st.al, 60), c = cyclePV(faceAngle(k, st.al), r, load); f.poly([...w.W, ...w.F.slice().reverse()].map(flat2), { c: 'c2', fillOp: clamp(0.1 + (0.8 * Math.log(Math.max(1, c.p))) / Math.log(PMAX), 0, 0.9), w: 1 }); } f.poly(rotor(g.e, g.R, 40).map((p) => flat2(place(p, g.e, st.al))), { c: 'muted', fillOp: 0.4, w: 2 }); };
      const show2 = () => { drawPV(); drawM(); read(); if (st.flat) drawFlat(); else apply(); };
      st.anim?.stop(); st.ah.replaceChildren(); const a0 = st.al;
      st.anim = L.animator(st.ah, (dt, t, lab) => { if (dt > 0 || t > 0) { st.al = md(a0 + t * rad(80), 6 * PI); show2(); } lab.textContent = `${Math.round(deg(st.al))}°`; return true; }, { autoplay: false, playLabel: T('Run it', '回す') });
      st.leg.replaceChildren(); L.legend(st.leg, STR.map(([en, ja, c]) => ({ c, label: T(en, ja) }))); drawPV(); drawM(); read();
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.95 : 0.58, maxH: 540, camera: phone ? [-12.5, -13.5, 7.2] : [-9.6, -10.2, 5.4], target: phone ? [0.1, 3.0, -0.2] : [0.1, 3.0, -0.25], fov: 33,
        label: T('3D row of one to three Wankel rotors on a common shaft, with the gas tinted by pressure. Drag to rotate.', '共通の軸に並ぶ 1 から 3 個のヴァンケルローターの 3D 図。ガスは圧力で色づけされています。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; st.S3 = S; const TH = S.THREE, y0 = -HALF, y1 = HALF, W = housePts(g), GAP = 4.1; st.units = L.seq(3, (j) => {
            const root = new TH.Group(), U = { root }; root.position.y = j * GAP; mesh(S, plateGeo(S, outerPts(g, 22), [W], y0, y1, 0.02), alu(S), root); mesh(S, plateGeo(S, outerPts(g, 22), [circ(0.45)], y1, y1 + 0.13, 0.015), alu(S, { rough: 0.5 }), root); mesh(S, plateGeo(S, L.seq(240, (i) => up(wall(g.e, g.R, g.a + 2.4, (6 * PI * i) / 240))), [W], y0 - 0.012, y1), S.mat('#eceff2', { metal: 1, rough: 0.12 }), root);
            U.rot = rotorParts(S, g); S.scene.remove(U.rot); root.add(U.rot); U.gas = L.seq(3, () => { const m = gas(S, 48, y0 + 0.012, { opacity: 0.85 }); root.add(m); return m; }); U.lobe = new TH.Group(); const lb = new TH.Mesh(new TH.CylinderGeometry(3 * g.e * S0 - 0.05, 3 * g.e * S0 - 0.05, 0.92, 80), S.mat('#d9a441', { metal: 0.85, rough: 0.3 })), ec = up([g.e, 0]); lb.position.set(ec[0], y0 + 0.98, ec[1]); lb.castShadow = true; U.lobe.add(lb); root.add(U.lobe); mesh(S, plateGeo(S, gearPts(2 * g.e * S0, 34, 0.03), [circ(0.38)], y0 + 0.02, y0 + 0.37), steel(S, { rough: 0.3 }), root); S.add(root); return U; });
          const sh = mesh(S, new TH.CylinderGeometry(0.36, 0.36, 12.6, 64), steel(S)); sh.position.y = 3.9; st.sh = sh; S._floorZ = -(g.R + g.e + 26) * S0;
        },
        update(S) { const y1 = (N - 1) * 4.1; st.sh.scale.y = (y1 + 4.4) / 12.6; st.sh.position.y = y1 / 2 + 0.2; const t = S.controls.target, d = y1 / 2 - t.y; if (Math.abs(d) > 0.01) { t.y += d; S.camera.position.y += d; S.controls.update(); } apply(); S.fitStage?.(); },
        fallback() { st.flat = true; st.capA(); drawFlat(); },
      });
    },
  };
})();
