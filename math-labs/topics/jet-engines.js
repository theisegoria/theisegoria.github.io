'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---------------- models (no DOM) ----------------
   * Gas: cold stream gamma 1.4, cp 1004.5 J/kg K; hot stream gamma 1.33, cp 1156 J/kg K; R = 287; fuel heating value 42.8 MJ/kg.
   * Separate-flow two-spool turbofan, design-point cycle with polytropic efficiencies and both nozzles expanding to ambient:
   *   ram -> inlet -> fan (bypass stream to its own nozzle) -> booster -> HP compressor -> burner -> HP turbine -> LP turbine -> nozzle.
   * Off-design by the constant turbine-temperature-ratio rule (choked turbine and exhaust nozzles): every compressor
   * temperature rise is proportional to T_t4, and spool speed to its square root.
   * Brayton cycle with isentropic component efficiency; mean-line compressor stage with the Euler work equation.
   */
  const GC = 1.4, CPC = 1004.5, GT = 1.33, CPT = 1156, RG = 287, HPR = 42.8e6;
  function isa(h) {
    if (h <= 11000) { const T0 = 288.15 - 0.0065 * h; return { T: T0, p: 101325 * Math.pow(T0 / 288.15, 5.25588) }; }
    return { T: 216.65, p: 22632.1 * Math.exp(-(h - 11000) / 6341.62) };
  }
  function cycle(o) {
    const { alt = 0, M0 = 0, bpr = 5.5, fpr = 1.65, opr = 32, T4 = 1600, ef = 0.9, ec = 0.9, et = 0.9, pid = 0.98, pib = 0.95, etab = 0.995, etam = 0.99, pin = 0.99 } = o;
    const A = isa(alt), T0 = A.T, p0 = A.p, a0 = Math.sqrt(GC * RG * T0), V0 = M0 * a0;
    const taur = 1 + ((GC - 1) / 2) * M0 * M0, pir = Math.pow(taur, GC / (GC - 1));
    const Tt2 = T0 * taur, pt2 = p0 * pir * pid, kc = (GC - 1) / GC, kt = (GT - 1) / GT;
    const Tt13 = Tt2 * Math.pow(fpr, kc / ef), pt13 = pt2 * fpr;
    const plpc = Math.min(opr, 1.5 * fpr), Tt25 = Tt2 * Math.pow(plpc, kc / ec), pt25 = pt2 * plpc;
    const Tt3 = Tt2 * Math.pow(opr, kc / ec), pt3 = pt2 * opr;
    const f = (CPT * T4 - CPC * Tt3) / (etab * HPR - CPT * T4), pt4 = pt3 * pib;
    const Tt45 = T4 - (CPC * (Tt3 - Tt25)) / (etam * (1 + f) * CPT), pt45 = pt4 * Math.pow(Tt45 / T4, 1 / (kt * et));
    const Tt5 = Tt45 - (CPC * (Tt25 - Tt2) + bpr * CPC * (Tt13 - Tt2)) / (etam * (1 + f) * CPT), pt5 = Tt5 > 0 ? pt45 * Math.pow(Tt5 / Tt45, 1 / (kt * et)) : 0;
    const pt9 = pt5 * pin, pt19 = pt13 * pin, okCore = pt9 > p0 && f > 0, okFan = pt19 > p0;
    const T9 = okCore ? Tt5 / Math.pow(pt9 / p0, kt) : Tt5, V9 = okCore ? Math.sqrt(2 * CPT * (Tt5 - T9)) : 0;
    const T19 = okFan ? Tt13 / Math.pow(pt19 / p0, kc) : Tt13, V19 = okFan ? Math.sqrt(2 * CPC * (Tt13 - T19)) : 0;
    const Fs = ((1 + f) * V9 - V0 + bpr * (V19 - V0)) / (1 + bpr);            // N per (kg/s) of total air
    const tsfc = f / ((1 + bpr) * Fs);                                           // kg/(N s)
    const ke = ((1 + f) * V9 * V9 - V0 * V0 + bpr * (V19 * V19 - V0 * V0)) / 2;  // J per kg of core air
    const etaTh = ke / (f * HPR), etaP = ke > 0 ? (V0 * Fs * (1 + bpr)) / ke : 0;
    return { ok: okCore && okFan && Fs > 0, T0, p0, V0, a0, Tt2, pt2, Tt13, pt13, Tt25, pt25, Tt3, pt3, Tt4: T4, pt4, Tt45, pt45, Tt5, pt5, f, V9, V19, T9, T19, Fs, tsfc, etaTh, etaP, etaO: etaTh * etaP, bpr, fpr, opr };
  }
  const DES = { T4: 1600, Tt2: 288.15, fpr: 1.65, opr: 32, bpr: 5.5, N1: 5000, N2: 14500, mdot: 355 };
  function engine(T4, cruise) {
    const fl = cruise ? { alt: 10668, M0: 0.8 } : { alt: 0, M0: 0 }, A = isa(fl.alt), Tt2 = A.T * (1 + 0.2 * fl.M0 * fl.M0), pt2 = A.p * Math.pow(Tt2 / A.T, 3.5) * 0.98;
    const thRaw = (T4 / Tt2) / (DES.T4 / DES.Tt2), th = Math.min(1.12, thRaw), kc = (GC - 1) / GC;
    const tf = 1 + (Math.pow(DES.fpr, kc / 0.9) - 1) * th, tc = 1 + (Math.pow(DES.opr, kc / 0.9) - 1) * th;
    const fpr = Math.pow(tf, 0.9 / kc), opr = Math.pow(tc, 0.9 / kc);
    const C = cycle({ ...fl, bpr: DES.bpr, fpr, opr, T4 });
    const spd = Math.sqrt((th * Tt2) / DES.Tt2), mdot = DES.mdot * (pt2 / (101325 * 0.98)) / Math.sqrt(Tt2 / DES.Tt2) * Math.sqrt(th);
    return { ...C, th, limited: thRaw > 1.12, N1: DES.N1 * spd, N2: DES.N2 * spd, spd, mdot, thrust: mdot * C.Fs, fuel: (mdot / (1 + DES.bpr)) * C.f };
  }
  function brayton(r, T3, eta = 1, T1 = 288.15) {
    const k = (GC - 1) / GC, T2s = T1 * Math.pow(r, k), T2 = T1 + (T2s - T1) / eta, T4s = T3 / Math.pow(r, k), T4 = T3 - eta * (T3 - T4s);
    const wc = CPC * (T2 - T1), wt = CPC * (T3 - T4), q = CPC * (T3 - T2), w = wt - wc;
    const s2 = CPC * Math.log(T2 / T1) - RG * Math.log(r), s3 = s2 + CPC * Math.log(T3 / T2), s4 = s3 + CPC * Math.log(T4 / T3) + RG * Math.log(r);
    return { T1, T2, T3, T4, T2s, T4s, wc, wt, q, w, eta: q > 0 ? w / q : 0, bwr: wc / wt, s: [0, s2, s3, s4], etaIdeal: 1 - Math.pow(r, -k), rOpt: Math.pow((eta * eta * T3) / T1, 1 / (2 * k)) };
  }
  function stage(U, cx, a1deg, b2deg, T01 = 288.15, etaSt = 0.9) {
    const ct1 = cx * Math.tan(a1deg * DEG), ct2 = U - cx * Math.tan(b2deg * DEG), b1 = Math.atan2(U - ct1, cx), a2 = Math.atan2(ct2, cx), b2 = b2deg * DEG, a1 = a1deg * DEG;
    const dh = U * (ct2 - ct1), dT = dh / CPC, pr = Math.pow(Math.max(1e-6, 1 + (etaSt * dT) / T01), GC / (GC - 1));
    const w1 = cx / Math.cos(b1), w2 = cx / Math.cos(b2), c1 = cx / Math.cos(a1), c2 = cx / Math.cos(a2);
    return { ct1, ct2, b1, b2, a1, a2, dh, dT, pr, w1, w2, c1, c2, phi: cx / U, psi: dh / (U * U), R: 1 - (ct1 + ct2) / (2 * U), dH: w2 / w1, dHs: c1 / c2 };
  }
  const M = { isa, cycle, engine, brayton, stage, DES, GC, CPC, GT, CPT, RG, HPR };
  (window.LabModels = window.LabModels || {})['jet-engines'] = M;

  /* ---------------- geometry of a generic two-spool high-bypass turbofan (fan tip radius = 1) ---------------- */
  // flow-path walls as [x, r] tables (linear between points)
  const tab = (pts) => (x) => { if (x <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], (x - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0])); return pts[pts.length - 1][1]; };
  const CORE_OUT = tab([[-1.6, 0.47], [0.33, 0.455], [0.42, 0.458], [0.85, 0.445], [0.95, 0.4], [1.1, 0.345], [1.8, 0.275], [1.86, 0.335], [2.24, 0.335], [2.3, 0.322], [2.5, 0.36], [3.0, 0.47], [3.3, 0.445], [5.2, 0.4]]);
  const CORE_IN = tab([[-1.6, 0.3], [0.0, 0.3], [0.42, 0.36], [0.85, 0.385], [0.95, 0.3], [1.1, 0.17], [1.8, 0.235], [1.86, 0.215], [2.24, 0.215], [2.3, 0.24], [2.5, 0.26], [3.12, 0.265], [3.5, 0.2], [3.95, 0.02], [5.2, 0.02]]);
  const BYP_OUT = tab([[-1.6, 0.98], [-0.75, 0.95], [-0.15, 1.01], [0.1, 1.01], [0.6, 1.0], [1.2, 0.96], [1.75, 0.905], [5.2, 0.86]]);
  const BYP_IN = tab([[-1.6, 0.5], [0.33, 0.47], [0.5, 0.5], [1.0, 0.58], [1.7, 0.63], [2.4, 0.62], [3.0, 0.55], [3.3, 0.5], [5.2, 0.5]]);
  // station positions for the graphs
  const STN = { 2: -0.12, 13: 0.32, 25: 0.95, 3: 1.82, 4: 2.26, 45: 2.44, 5: 3.12, 9: 3.3, 19: 1.75 };

  // closed blade section from inlet and outlet camber angles (measured from the axial direction towards +tangential),
  // circular-arc camber, NACA thickness; returns points [axial, tangential] centred on mid-chord
  function section(aIn, aOut, chord, thick, k = 6) {
    const cam = [[0, 0]]; const N = 12;
    for (let i = 0; i < N; i++) { const a = aIn + ((aOut - aIn) * (i + 0.5)) / N, p = cam[cam.length - 1]; cam.push([p[0] + (chord / N) * Math.cos(a), p[1] + (chord / N) * Math.sin(a)]); }
    const mid = cam[N / 2], at = (s) => { const q = s * N, i = Math.min(N - 1, Math.floor(q)), f = q - i, a = aIn + (aOut - aIn) * s; return { p: [lerp(cam[i][0], cam[i + 1][0], f) - mid[0], lerp(cam[i][1], cam[i + 1][1], f) - mid[1]], n: [-Math.sin(a), Math.cos(a)] }; };
    const yt = (s) => 5 * thick * chord * (0.2969 * Math.sqrt(s) - 0.126 * s - 0.3516 * s * s + 0.2843 * s ** 3 - 0.1036 * s ** 4);
    const up = [], lo = [];
    for (let i = 0; i <= k; i++) { const s = (1 - Math.cos((PI * i) / k)) / 2, q = at(s), t = yt(s); up.push([q.p[0] + t * q.n[0], q.p[1] + t * q.n[1]]); lo.push([q.p[0] - t * q.n[0], q.p[1] - t * q.n[1]]); }
    return [...up.reverse(), ...lo.slice(1, k)];
  }
  M.section = section;

  function buildEngine(S) {
    const TH = S.THREE, root = new TH.Group(), n1 = new TH.Group(), n2 = new TH.Group(); root.add(n1); root.add(n2);
    const dbl = (m) => { m.side = TH.DoubleSide; return m; };
    const paint = dbl(S.mat('#eceef0', { rough: 0.3, coat: 0.8 })), lipM = dbl(S.mat('#cfd4da', { metal: 0.95, rough: 0.16 })), cowlM = dbl(S.mat('#bfc5cb', { metal: 0.6, rough: 0.38 }));
    const cutM = dbl(S.mat('#b6563f', { rough: 0.55, coat: 0.2 })), tiM = dbl(S.mat('#b3b9c1', { metal: 0.9, rough: 0.3 })), steelM = dbl(S.mat('#8f969e', { metal: 0.88, rough: 0.34 }));
    const hotM = dbl(S.mat('#7b6f63', { metal: 0.8, rough: 0.42 })), shaftM = dbl(S.mat('#555b63', { metal: 0.9, rough: 0.35 })), linerM = dbl(S.mat('#6a5d52', { metal: 0.7, rough: 0.5 }));
    const smooth = (pts, n = 90) => { try { return new TH.SplineCurve(pts.map(([x, r]) => new TH.Vector2(x, r))).getPoints(n).map((p) => [p.x, p.y]); } catch (e) { return pts; } };
    // a surface of revolution about the engine (x) axis; cut = leave the quarter facing the camera open
    const lathe = (pts, mat, o = {}) => {
      const g = new TH.LatheGeometry(pts.map(([x, r]) => new TH.Vector2(Math.max(r, 1e-4), x)), o.seg ?? 72, o.cut === false ? 0 : PI / 2, o.cut === false ? TAU : 1.5 * PI).rotateZ(-PI / 2);
      const m = new TH.Mesh(g, mat); m.castShadow = !!o.shadow; m.receiveShadow = true; (o.parent ?? root).add(m); return m;
    };
    // flat faces closing a cut ring at the two cut planes
    const caps = (closed, mat = cutM) => {
      const sh = new TH.Shape(closed.map(([x, r]) => new TH.Vector2(x, r)));
      const a = new TH.Mesh(new TH.ShapeGeometry(sh).rotateX(PI / 2), mat); root.add(a);       // plane y = 0, r along +z
      const b = new TH.Mesh(new TH.ShapeGeometry(new TH.Shape(closed.map(([x, r]) => new TH.Vector2(x, -r)))), mat); root.add(b);   // plane z = 0, r along -y
    };
    // nacelle: inner duct wall, polished lip, painted outer cowl
    const nac = smooth([[1.75, 0.905], [1.2, 0.96], [0.6, 1.0], [0.1, 1.012], [-0.15, 1.012], [-0.5, 0.975], [-0.75, 0.95], [-0.95, 0.965], [-1.05, 1.03], [-1.0, 1.1], [-0.8, 1.185], [-0.4, 1.26], [0.2, 1.3], [0.9, 1.27], [1.4, 1.15], [1.75, 0.94]], 140);
    const iA = nac.findIndex((p) => p[0] < -0.82), iB = nac.length - 1 - [...nac].reverse().findIndex((p) => p[0] < -0.82);
    lathe(nac.slice(0, iA + 1), cowlM); lathe(nac.slice(iA, iB + 1), lipM); lathe(nac.slice(iB), paint, { shadow: true }); caps(nac);
    // core cowl: outer skin (inner wall of the bypass duct) and the core casing inside it
    const cowlO = smooth([[0.33, 0.462], [0.5, 0.5], [1.0, 0.58], [1.7, 0.63], [2.4, 0.62], [3.0, 0.55], [3.3, 0.462]], 60);
    const cowlI = [[3.3, 0.448], [3.0, 0.474], [2.5, 0.364], [2.3, 0.326], [2.24, 0.345], [1.86, 0.345], [1.8, 0.279], [1.1, 0.349], [0.95, 0.404], [0.85, 0.449], [0.42, 0.458], [0.33, 0.456]];
    lathe(cowlO, cowlM, { shadow: true }); lathe(cowlI, cowlM); caps([...cowlO, ...cowlI]);
    // exhaust plug
    lathe(smooth([[3.14, 0.262], [3.5, 0.2], [3.8, 0.09], [3.97, 0.0]], 30), cowlM, { cut: false, seg: 48 });
    // rows of blades: radial sweeps instanced around the axis
    const row = (o) => {
      const sec = (u) => section(lerp(o.in[0], o.in[1], u), lerp(o.out[0], o.out[1], u), lerp(o.c[0], o.c[1], u), lerp(o.t[0], o.t[1], u), o.k ?? 6);
      const m = S.sweep((u) => [0, 0, lerp(o.r0, o.r1, u)], sec, { n: o.span ?? 3, up: [1, 0, 0], c: '#888', caps: true, add: false });
      const kept = []; for (let i = 0; i < o.n; i++) { const th = (i / o.n) * TAU; if (o.rot || (th >= PI / 2 - 1e-6)) kept.push(th); }
      const im = new TH.InstancedMesh(m.geometry, o.mat, kept.length), mx = new TH.Matrix4();
      kept.forEach((th, i) => { mx.makeRotationX(th); mx.setPosition(o.x, 0, 0); im.setMatrixAt(i, mx); });
      im.instanceMatrix.needsUpdate = true; im.castShadow = false; im.frustumCulled = false; (o.rot ?? root).add(im); return im;
    };
    // fan: 20 wide-chord titanium blades, twisted from 29 degrees at the hub to 62 at the tip
    row({ rot: n1, n: 20, x: 0.02, r0: 0.29, r1: 0.995, in: [38 * DEG, 66 * DEG], out: [8 * DEG, 58 * DEG], c: [0.25, 0.3], t: [0.09, 0.035], mat: tiM, span: 14, k: 10 });
    lathe(smooth([[-0.5, 0.0], [-0.42, 0.09], [-0.25, 0.21], [-0.1, 0.285], [0.16, 0.3]], 40), paint, { cut: false, parent: n1, seg: 56 });
    // fan outlet guide vanes in the bypass duct
    row({ n: 44, x: 0.78, r0: 0.535, r1: 0.99, in: [-32 * DEG, -32 * DEG], out: [0, 0], c: [0.17, 0.17], t: [0.06, 0.06], mat: steelM, span: 2, k: 5 });
    // booster (low-pressure compressor), on the fan shaft
    lathe([[0.16, 0.3], [0.42, 0.358], [0.85, 0.383], [0.9, 0.3], [0.9, 0.06]], tiM, { cut: false, parent: n1, seg: 48 });
    for (let i = 0; i < 3; i++) { const x = 0.47 + i * 0.135; row({ rot: n1, n: 40, x, r0: CORE_IN(x) - 0.003, r1: CORE_OUT(x) - 0.006, in: [52 * DEG, 56 * DEG], out: [34 * DEG, 40 * DEG], c: [0.05, 0.05], t: [0.08, 0.06], mat: tiM }); row({ n: 44, x: x + 0.066, r0: CORE_IN(x + 0.066) + 0.004, r1: CORE_OUT(x + 0.066), in: [-38 * DEG, -38 * DEG], out: [-8 * DEG, -8 * DEG], c: [0.045, 0.045], t: [0.07, 0.07], mat: steelM, span: 2, k: 5 }); }
    // high-pressure compressor: nine stages on a conical drum
    lathe([[1.06, 0.06], [1.06, 0.165], [1.8, 0.233], [1.84, 0.2], [1.84, 0.09]], steelM, { cut: false, parent: n2, seg: 48 });
    for (let i = 0; i < 9; i++) { const x = 1.11 + i * 0.079, m = i < 5 ? steelM : hotM; row({ rot: n2, n: 36 + 4 * i, x, r0: CORE_IN(x) - 0.003, r1: CORE_OUT(x) - 0.004, in: [56 * DEG, 60 * DEG], out: [36 * DEG, 44 * DEG], c: [0.034, 0.034], t: [0.08, 0.06], mat: m }); row({ n: 40 + 4 * i, x: x + 0.039, r0: CORE_IN(x + 0.039) + 0.003, r1: CORE_OUT(x + 0.039), in: [-40 * DEG, -40 * DEG], out: [-10 * DEG, -10 * DEG], c: [0.03, 0.03], t: [0.07, 0.07], mat: m, span: 2, k: 5 }); }
    // annular combustor: liner, dome and the flame inside
    const liner = [[1.9, 0.275], [1.93, 0.318], [2.0, 0.33], [2.2, 0.326], [2.25, 0.318], [2.25, 0.238], [2.2, 0.226], [2.0, 0.222], [1.93, 0.234], [1.9, 0.275]];
    lathe(liner, linerM);
    const flameM = dbl(S.mat('#ff9a3c', { glow: 1.4, rough: 0.9, coat: 0 }));
    const flame = lathe(smooth([[1.95, 0.276], [1.99, 0.305], [2.1, 0.313], [2.23, 0.3], [2.23, 0.252], [2.1, 0.24], [1.99, 0.247], [1.95, 0.276]], 30), flameM);
    row({ n: 20, x: 1.885, r0: 0.262, r1: 0.288, in: [0, 0], out: [0, 0], c: [0.05, 0.05], t: [0.5, 0.5], mat: steelM, span: 2, k: 5 });   // fuel nozzles
    // high-pressure turbine: nozzle guide vanes and one rotor stage
    row({ n: 36, x: 2.285, r0: 0.238, r1: 0.326, in: [0, 0], out: [-70 * DEG, -70 * DEG], c: [0.05, 0.05], t: [0.16, 0.16], mat: hotM, span: 2, k: 5 });
    lathe([[2.31, 0.075], [2.31, 0.243], [2.39, 0.247], [2.39, 0.075]], hotM, { cut: false, parent: n2, seg: 48 });
    row({ rot: n2, n: 56, x: 2.35, r0: 0.243, r1: 0.326, in: [-25 * DEG, -15 * DEG], out: [62 * DEG, 66 * DEG], c: [0.04, 0.04], t: [0.2, 0.16], mat: hotM });
    // low-pressure turbine: four stages on the fan shaft
    lathe([[2.5, 0.05], [2.5, 0.258], [3.1, 0.263], [3.12, 0.05]], hotM, { cut: false, parent: n1, seg: 48 });
    for (let i = 0; i < 4; i++) { const x = 2.5 + i * 0.155; row({ n: 50, x, r0: CORE_IN(x) + 0.003, r1: CORE_OUT(x), in: [30 * DEG, 30 * DEG], out: [-62 * DEG, -62 * DEG], c: [0.055, 0.06], t: [0.14, 0.12], mat: hotM, span: 2, k: 5 }); row({ rot: n1, n: 56, x: x + 0.078, r0: CORE_IN(x + 0.078) - 0.003, r1: CORE_OUT(x + 0.078) - 0.005, in: [-30 * DEG, -20 * DEG], out: [60 * DEG, 64 * DEG], c: [0.05, 0.055], t: [0.16, 0.1], mat: hotM }); }
    // shafts: the fan shaft runs through the hollow core shaft
    const cyl = (r, x0, x1, mat, parent) => { const m = new TH.Mesh(new TH.CylinderGeometry(r, r, x1 - x0, 32, 1, false).rotateZ(-PI / 2), mat); m.position.x = (x0 + x1) / 2; parent.add(m); return m; };
    cyl(0.045, 0.1, 3.1, shaftM, n1); cyl(0.078, 1.06, 2.39, steelM, n2);
    lathe([[0.1, 0.045], [0.16, 0.3]], tiM, { cut: false, parent: n1, seg: 48 });
    S.add(root);
    return { root, n1, n2, flame, flameM };
  }

  /* ================= 1. the turbofan, cut open (3D) ================= */
  const hotCol = (S, Tt) => { const t = clamp((Tt - 250) / 1400, 0, 1); const c = new S.THREE.Color(); if (t < 0.25) c.setRGB(lerp(0.45, 0.93, t / 0.25), lerp(0.68, 0.95, t / 0.25), 1); else if (t < 0.6) c.setRGB(1, lerp(0.95, 0.62, (t - 0.25) / 0.35), lerp(1, 0.2, (t - 0.25) / 0.35)); else c.setRGB(1, lerp(0.62, 0.22, (t - 0.6) / 0.4), lerp(0.2, 0.08, (t - 0.6) / 0.4)); return c; };
  D['turbofan-cutaway'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame);
        const row = L.h('div', 'lab-row', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap2 = L.h('p', 'lab-cap', st.c1); st.g2 = L.h('div', '', st.c1);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const cruise = Math.round(v.flight) === 1, E = engine(v.T4, cruise); st.E = E;
      L.setText(st.cap1, T(tx`A two-spool high-bypass turbofan with a quarter cut away. The fan, the booster behind it and the four-stage low-pressure turbine at the back turn together on the inner shaft; the nine-stage compressor and its turbine turn faster on the hollow shaft around it. Most of the air (pale) goes round the core and out of the bypass duct. The rest is squeezed, burned and expanded through the turbines that drive everything. Color shows the gas temperature.`, tx`4 分の 1 を切り取った、2 軸の高バイパス比ターボファンです。ファン、その後ろのブースター、後部の 4 段の低圧タービンは内側の軸で一緒に回り、9 段の圧縮機とそのタービンは、それを囲む中空の軸でより速く回ります。空気の大部分（淡い色）はコアの外側を回ってバイパスダクトから出ます。残りは圧縮され、燃やされ、すべてを駆動するタービンを通って膨張します。色はガスの温度を表します。`));
      L.setText(st.cap2, T(tx`Total pressure along the engine, as a multiple of the pressure at the fan face. The compressors build it up, the turbines spend most of it, and what is left drives the jet.`, tx`エンジンに沿った全圧を、ファン面での圧力の倍数で表しています。圧縮機が圧力を高め、タービンがその大部分を使い、残りがジェットを作ります。`));
      L.setText(st.cap3, T(tx`Total temperature along the engine. The burner raises it to the turbine inlet temperature \(T_{t4}\), far above the melting point of the turbine’s alloy, which survives because it is cooled from inside.`, tx`エンジンに沿った全温です。燃焼器が、タービン入口温度 \(T_{t4}\) まで温度を上げます。これはタービンの合金の融点をはるかに超えていますが、内部から冷却されているので耐えられます。`));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const xs = [-0.6, STN[2], STN[13], STN[25], STN[3], STN[4], STN[45], STN[5], 3.6], tk = [[STN[2], '2'], [STN[25], '2.5'], [STN[3], '3'], [STN[4], '4'], [STN[5], '5']];
      const pc = [1, 1, E.pt13 / E.pt2, E.pt25 / E.pt2, E.pt3 / E.pt2, E.pt4 / E.pt2, E.pt45 / E.pt2, E.pt5 / E.pt2, E.pt5 / E.pt2];
      const f = L.fig(st.g2, { x: [-0.6, 3.6], y: [0, 48], aspect: 0.5, maxH: 240, xlabel: T('station along the engine', 'エンジンに沿ったステーション'), ylabel: tx`\(p_t/p_{t2}\)`, ticksX: tk });
      f.area(xs.map((x, i) => [x, pc[i]]), { c: 'c1', fo: 0.15, base: 0 }); f.line(xs.map((x, i) => [x, pc[i]]), { c: 'c1', w: 2.4 });
      f.line([[STN[2], 1], [STN[13], E.fpr], [STN[19], E.fpr]], { c: 'c3', w: 2.2 });
      f.text(STN[3] - 0.05, pc[4], tx`\(${fmt(E.opr, 1)}\)`, { small: true, anchor: 'end', dy: -4 });
      const Tc = [E.Tt2, E.Tt2, E.Tt13, E.Tt25, E.Tt3, E.Tt4, E.Tt45, E.Tt5, E.Tt5];
      const g = L.fig(st.g3, { x: [-0.6, 3.6], y: [0, 1800], aspect: 0.5, maxH: 240, xlabel: T('station along the engine', 'エンジンに沿ったステーション'), ylabel: tx`\(T_t\) (K)`, ticksX: tk });
      g.area(xs.map((x, i) => [x, Tc[i]]), { c: 'c2', fo: 0.15, base: 0 }); g.line(xs.map((x, i) => [x, Tc[i]]), { c: 'c2', w: 2.4 });
      g.line([[STN[2], E.Tt2], [STN[13], E.Tt13], [STN[19], E.Tt13]], { c: 'c3', w: 2.2 });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('core: total pressure', 'コア：全圧') }, { c: 'c2', label: T('core: total temperature', 'コア：全温') }, { c: 'c3', label: T('bypass stream', 'バイパス流') }]);
      ctx.readout([
        { k: T('thrust', '推力'), v: tx`\(${fmt(E.thrust / 1000, 1)}\ \mathrm{kN}\)`, tone: 'key' },
        { k: T('fan and overall pressure ratio', 'ファン圧力比と全体圧力比'), v: tx`\(${fmt(E.fpr, 2)},\ ${fmt(E.opr, 1)}\)` },
        { k: T(tx`spool speeds \(N_1\), \(N_2\)`, tx`軸の回転数 \(N_1\)、\(N_2\)`), v: tx`\(${fmt(E.N1, 0)},\ ${fmt(E.N2, 0)}\ \mathrm{rpm}\)` },
        { k: T('jet speed: bypass, core', 'ジェットの速さ：バイパス、コア'), v: tx`\(${fmt(E.V19, 0)},\ ${fmt(E.V9, 0)}\ \mathrm{m/s}\)` },
        { k: T('air flow, fuel flow', '空気流量、燃料流量'), v: tx`\(${fmt(E.mdot, 0)},\ ${fmt(E.fuel, 2)}\ \mathrm{kg/s}\)` },
        { k: T('fuel per unit thrust', '推力あたりの燃料消費'), v: tx`\(${fmt(E.tsfc * 1e6, 1)}\ \mathrm{mg/(N\,s)}\)` },
      ], E.limited
        ? T('At this altitude the cold inlet air lets the spools reach their highest corrected speed before the turbine temperature limit: the pressure ratios are held at that ceiling.', 'この高度では入口の空気が冷たいので、タービン温度の限界より先に、軸が修正回転数の上限に達します。圧力比はその上限で頭打ちになっています。')
        : cruise
          ? T('At cruise the thin air cuts the thrust to about a fifth of its take-off value, but the engine burns far less fuel too, and the fast-moving aircraft makes better use of each newton.', '巡航では空気が薄いので、推力は離陸時の約 5 分の 1 に下がります。しかし燃料の消費もずっと少なく、速く飛ぶ機体は 1 ニュートンあたりの推力をより有効に使います。')
          : T('On the ground about three quarters of the thrust comes from the fan’s cold stream. A large mass of air pushed gently wastes less kinetic energy than a small mass pushed hard.', '地上では、推力の約 4 分の 3 がファンの冷たい流れから生まれます。大量の空気を穏やかに押す方が、少量の空気を強く押すより、無駄になる運動エネルギーが少なくてすみます。'));
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.8 : 0.5, maxH: 560, camera: [-3.9, -5.3, 2.7], target: [1.15, 0, -0.05], fov: 30,
        label: T('3D cutaway of a turbofan engine with its two spools turning. Drag to rotate.', '2 つの軸が回るターボファンエンジンの 3D 断面模型。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; st.eng = buildEngine(S);
          const NB = 190, NC = 150; st.NB = NB;
          st.parts = L.seq(NB + NC, (i) => ({ core: i >= NB, q: ((i * 0.8191725134) % 1) * 0.84 + 0.08, ph: 0.12 + (((i * 0.6710436067) % 1) * (PI / 2 - 0.24)), x: -1.6 + ((i * 0.5497004779) % 1) * 6.6 }));
          st.pts = S.points(st.parts.map(() => [0, 0, 0]), { colours: st.parts.map(() => new S.THREE.Color(1, 1, 1)), r: 0.022, max: NB + NC, rough: 0.6, coat: 0 });
          st.pts.castShadow = false;
          const lab = (s, p, to) => S.label(s, p, { small: true, align: 'middle', to });
          lab(T('fan', 'ファン'), [-0.3, -0.05, 1.5], [-0.02, -0.42, 0.62]); lab(T('bypass duct', 'バイパスダクト'), [0.62, -0.05, 1.66], [0.98, -0.1, 0.8]); lab(T('compressor', '圧縮機'), [1.5, -0.05, 1.26], [1.42, -0.1, 0.36]);
          lab(T('combustor', '燃焼器'), [2.2, -0.05, 1.42], [2.08, -0.1, 0.4]); lab(T('turbines', 'タービン'), [3.1, -0.05, 1.1], [2.75, -0.1, 0.38]);
          S.animate((dt) => {
            if (S.reduced()) return false;
            const d = Math.min(dt, 0.05), E2 = st.E;
            st.eng.n1.rotation.x += d * 1.5 * E2.spd; st.eng.n2.rotation.x += d * 1.5 * 2.9 * E2.spd;
            st.move?.(d); return true;
          });
        },
        update(S) {
          const E2 = st.E, TH = S.THREE;
          if ('emissiveIntensity' in st.eng.flameM) st.eng.flameM.emissiveIntensity = 0.35 + 1.5 * clamp((E2.Tt4 - 1000) / 600, 0, 1);
          const tOf = (x) => (x < STN[2] ? E2.T0 : x < STN[25] ? lerp(E2.Tt2, E2.Tt25, (x - STN[2]) / (STN[25] - STN[2])) : x < STN[3] ? lerp(E2.Tt25, E2.Tt3, (x - STN[25]) / (STN[3] - STN[25])) : x < 1.95 ? E2.Tt3 : x < STN[4] ? lerp(E2.Tt3, E2.Tt4, (x - 1.95) / (STN[4] - 1.95)) : x < STN[5] ? lerp(E2.Tt4, E2.Tt5, (x - STN[4]) / (STN[5] - STN[4])) : E2.Tt5);
          const cool = hotCol(S, 280), vb = 0.55 + E2.V19 / 600, vc = 0.55 + E2.V9 / 600;
          const place = () => {
            const P = [], C = [];
            for (const p of st.parts) {
              const ri = p.core ? CORE_IN(p.x) : BYP_IN(p.x), ro = p.core ? CORE_OUT(p.x) : BYP_OUT(p.x), r = lerp(ri, ro, p.q);
              P.push([p.x, -r * Math.sin(p.ph), r * Math.cos(p.ph)]); C.push(p.core ? hotCol(S, tOf(p.x)) : (p.x > STN[13] ? hotCol(S, E2.Tt13) : cool));
            }
            st.pts.update(P, C);
          };
          st.move = (d) => { for (const p of st.parts) { const out = p.core ? p.x > STN[9] : p.x > STN[19]; p.x += d * (out ? (p.core ? vc : vb) : 0.75) * 1.1; if (p.x > 5.0) p.x = -1.6; } place(); };
          place(); S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f2 = L.fig(st.v3, { x: [-1.4, 4.2], y: [-1.45, 1.45], equal: true, axes: false, grid: false, maxH: 360 });
          for (const sg of [1, -1]) { f2.line(L.sample(-1.05, 1.75, 60, (x) => [x, sg * BYP_OUT(x)]), { c: 'ink', w: 2 }); f2.line(L.sample(0.33, 3.3, 60, (x) => [x, sg * BYP_IN(x)]), { c: 'ink', w: 2 }); f2.line(L.sample(0.33, 3.3, 80, (x) => [x, sg * CORE_OUT(x)]), { c: 'c1', w: 1.6 }); f2.line(L.sample(-0.45, 3.95, 80, (x) => [x, sg * CORE_IN(x)]), { c: 'c1', w: 1.6 }); }
          f2.seg([0, -1], [0, 1], { c: 'c3', w: 4 });
        },
      });
    },
  };

  /* ================= 2. the Brayton cycle ================= */
  D['brayton-cycle'] = {
    render(ctx, v) {
      const r = v.r, T3 = v.T3, eta = v.eta, B = brayton(r, T3, eta), I = brayton(r, T3, 1), kJ = 1e-3;
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`The gas-turbine cycle on a temperature-entropy diagram: compress (1 to 2), add heat at constant pressure (2 to 3), expand through the turbine (3 to 4), reject heat (4 to 1). The dashed loop is the ideal cycle; losses lean the compression and expansion lines to the right. Drag point 2 to change the pressure ratio and point 3 to change the turbine inlet temperature.`, tx`温度とエントロピーの線図に描いたガスタービンのサイクルです。圧縮（1 から 2）、等圧での加熱（2 から 3）、タービンでの膨張（3 から 4）、放熱（4 から 1）です。破線は理想サイクルで、損失があると圧縮と膨張の線が右へ傾きます。点 2 をドラッグすると圧力比が、点 3 をドラッグするとタービン入口温度が変わります。`));
      const smax = Math.max(1.5, B.s[3] * kJ + 0.15);
      const f = L.fig(c1, { x: [-0.12, smax], y: [150, 2000], aspect: 0.78, maxH: 430, xlabel: T(tx`entropy \(s-s_1\) (kJ/kg K)`, tx`エントロピー \(s-s_1\)（kJ/kg K）`), ylabel: tx`\(T\) (K)` });
      const lo = (s) => B.T1 * Math.exp(s / kJ / CPC), hi = (s) => B.T2 * Math.exp((s - B.s[1] * kJ) / kJ / CPC);
      f.line(L.sample(-0.12, smax, 80, (s) => [s, Math.min(2100, lo(s))]), { c: 'muted', w: 1.2, dash: '4 4', layer: 'under' });
      f.line(L.sample(-0.12, smax, 80, (s) => [s, Math.min(2100, hi(s))]), { c: 'muted', w: 1.2, dash: '4 4', layer: 'under' });
      const P = [[0, B.T1], [B.s[1] * kJ, B.T2], [B.s[2] * kJ, B.T3], [B.s[3] * kJ, B.T4]];
      const loop = [P[0], P[1], ...L.sample(P[1][0], P[2][0], 40, (s) => [s, hi(s)]), P[2], P[3], ...L.sample(P[3][0], 0, 40, (s) => [s, lo(s)])];
      f.poly(loop, { c: 'c1', w: 2.6, fo: 0.16 });
      if (eta < 0.999) { const s3i = I.s[2] * kJ, hiI = (s) => I.T2 * Math.exp(s / kJ / CPC); f.line([[0, I.T1], [0, I.T2], ...L.sample(0, s3i, 30, (s) => [s, hiI(s)]), [s3i, I.T3], [s3i, I.T4]], { c: 'c3', w: 1.6, dash: '5 4' }); }
      ['1', '2', '3', '4'].forEach((s, i) => f.text(P[i][0], P[i][1], s, { small: true, dx: i === 0 || i === 1 ? -10 : 10, dy: i === 1 || i === 2 ? -8 : 12 }));
      f.dot(P[0][0], P[0][1], { c: 'ink', r: 4 }); f.dot(P[3][0], P[3][1], { c: 'ink', r: 4 });
      const k = (GC - 1) / GC;
      f.handle(P[1][0], P[1][1], { c: 'hl', axis: 'y', bounds: [-1, 3, B.T1 + 20, 1100], label: T('compressor exit: pressure ratio', '圧縮機出口：圧力比'), onDrag: (x, y) => ctx.set('r', clamp(Math.round(Math.pow(1 + (eta * (y - B.T1)) / B.T1, 1 / k) * 2) / 2, 2, 60)) });
      f.handle(P[2][0], P[2][1], { c: 'c2', axis: 'y', bounds: [-1, 3, 900, 1900], label: T('turbine inlet temperature', 'タービン入口温度'), onDrag: (x, y) => ctx.set('T3', clamp(Math.round(y / 10) * 10, 900, 1900)) });
      f.text(smax - 0.02, Math.min(1950, lo(smax)) - 30, tx`\(p_1\)`, { small: true, anchor: 'end', c: 'muted' }); f.text(Math.min(smax - 0.02, P[2][0] + 0.25), Math.min(1960, hi(Math.min(smax - 0.02, P[2][0] + 0.25))), tx`\(p_2=${fmt(r, 1)}\,p_1\)`, { small: true, anchor: 'end', c: 'muted', dy: -6 });
      L.h('p', 'lab-cap', c2, T(tx`Thermal efficiency against pressure ratio. The ideal cycle depends on nothing else, \(1-r^{-(\gamma-1)/\gamma}\); with real components there is a best pressure ratio, beyond which the compressor eats the gain.`, tx`圧力比に対する熱効率です。理想サイクルはほかの何にもよらず \(1-r^{-(\gamma-1)/\gamma}\) です。実際の要素では最良の圧力比があり、それを超えると圧縮機が利得を食いつぶします。`));
      const e = L.fig(c2, { x: [2, 60], y: [0, 0.75], aspect: 0.46, maxH: 210, xlabel: T(tx`pressure ratio \(r\)`, tx`圧力比 \(r\)`), ylabel: tx`\(\eta\)` });
      e.line(L.sample(2, 60, 120, (x) => [x, 1 - Math.pow(x, -k)]), { c: 'c3', w: 1.8, dash: '5 4' });
      e.line(L.sample(2, 60, 120, (x) => [x, Math.max(0, brayton(x, T3, eta).eta)]), { c: 'c1', w: 2.4 }); e.dot(r, Math.max(0, B.eta), { c: 'hl', r: 5.5 });
      L.h('p', 'lab-cap', c2, T(tx`Net work per kilogram of air. It peaks at a much lower pressure ratio than the efficiency does, where \(T_2\) and \(T_4\) are equal in the ideal cycle; an engine’s size is set by this curve and its fuel burn by the one above.`, tx`空気 1 kg あたりの正味の仕事です。効率よりもずっと低い圧力比で最大になり、理想サイクルではそのとき \(T_2\) と \(T_4\) が等しくなります。エンジンの大きさはこの曲線で、燃料消費は上の曲線で決まります。`));
      const wmax = Math.max(100, ...L.sample(2, 60, 60, (x) => brayton(x, T3, eta).w * kJ).map((q) => q[1])) * 1.15;
      const w = L.fig(c2, { x: [2, 60], y: [0, wmax], aspect: 0.46, maxH: 210, xlabel: T(tx`pressure ratio \(r\)`, tx`圧力比 \(r\)`), ylabel: 'kJ/kg' });
      w.line(L.sample(2, 60, 120, (x) => [x, Math.max(0, brayton(x, T3, eta).w * kJ)]), { c: 'c2', w: 2.4 }); w.vline(clamp(B.rOpt, 2, 60), { c: 'muted', dash: '4 4' }); w.dot(r, Math.max(0, B.w * kJ), { c: 'hl', r: 5.5 });
      L.legend(ctx.host, [{ c: 'c1', label: T('cycle; its efficiency', 'サイクルとその効率') }, { c: 'c3', dash: true, label: T('ideal cycle', '理想サイクル') }, { c: 'c2', label: T('net work', '正味の仕事') }, { c: 'muted', dash: true, label: T(tx`isobars; \(r\) of greatest work`, tx`等圧線、仕事が最大の \(r\)`) }]);
      ctx.readout([
        { k: T(tx`temperatures \(T_2\), \(T_4\)`, tx`温度 \(T_2\)、\(T_4\)`), v: tx`\(${fmt(B.T2, 0)},\ ${fmt(B.T4, 0)}\ \mathrm{K}\)` },
        { k: T('compressor work, turbine work', '圧縮機の仕事、タービンの仕事'), v: tx`\(${fmt(B.wc * kJ, 0)},\ ${fmt(B.wt * kJ, 0)}\ \mathrm{kJ/kg}\)` },
        { k: T('net work', '正味の仕事'), v: tx`\(${fmt(B.w * kJ, 0)}\ \mathrm{kJ/kg}\)`, tone: B.w > 0 ? undefined : 'warn' },
        { k: T('thermal efficiency (ideal)', '熱効率（理想）'), v: tx`\(${fmt(Math.max(0, B.eta), 3)}\ (${fmt(B.etaIdeal, 3)})\)`, tone: 'key' },
        { k: T('back-work ratio', '逆仕事比'), v: fmt(B.bwr, 3) },
        { k: T(tx`pressure ratio of greatest work`, tx`仕事が最大になる圧力比`), v: fmt(B.rOpt, 1) },
      ], B.w <= 0
        ? T('The turbine no longer produces enough work to drive the compressor: the cycle cannot run. Lower the pressure ratio, raise the turbine inlet temperature, or improve the components.', 'タービンが、圧縮機を駆動するだけの仕事を出せなくなっています。このサイクルは回りません。圧力比を下げるか、タービン入口温度を上げるか、要素の効率を上げてください。')
        : T('More than half of what the turbine produces goes straight back into the compressor. That is why a few points of component efficiency matter so much, and why the gas turbine had to wait for good compressors.', 'タービンが生み出す仕事の半分以上は、そのまま圧縮機に戻ります。要素の効率の数ポイントがこれほど重要である理由、そしてガスタービンが優れた圧縮機の登場を待たなければならなかった理由は、ここにあります。'));
    },
  };

  /* ================= 3. velocity triangles of one compressor stage ================= */
  function bladePoly(aIn, aOut, t = 0.11) {   // axial chord 1, leading edge at (0, 0); returns [axial, tangential]
    const N = 30, cam = [[0, 0]]; for (let i = 0; i < N; i++) { const a = aIn + ((aOut - aIn) * (i + 0.5)) / N, p = cam[i]; cam.push([p[0] + 1 / N, p[1] + Math.tan(a) / N]); }
    const up = [], lo = [];
    cam.forEach(([x, y], i) => { const s = i / N, a = aIn + (aOut - aIn) * s, yt = (5 * t * (0.2969 * Math.sqrt(s) - 0.126 * s - 0.3516 * s * s + 0.2843 * s ** 3 - 0.1036 * s ** 4)) / Math.cos(a); up.push([x, y + yt]); lo.push([x, y - yt]); });
    return [...up, ...lo.reverse()];
  }
  D['velocity-triangles'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const U = v.U, cx = v.cx, S2 = stage(U, cx, v.a1, v.b2);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c2 = L.h('div', 'lab-col', row), c1 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`One stage of an axial compressor, unrolled flat: air comes down from the top, the rotor row moves to the right at blade speed \(U\), the stator row stands still. Blue arrows are the air as the casing sees it (\(\mathbf c\)); orange arrows are the same air as the moving blades see it (\(\mathbf w=\mathbf c-\mathbf U\)). The blades are drawn to the flow angles.`, tx`軸流圧縮機の 1 段を平らに展開した図です。空気は上から入り、動翼の列は翼の速さ \(U\) で右へ動き、静翼の列は止まっています。青い矢印はケーシングから見た空気（\(\mathbf c\)）、オレンジの矢印は、同じ空気を動く翼から見たもの（\(\mathbf w=\mathbf c-\mathbf U\)）です。翼は流れの角度に合わせて描いています。`));
      const f = L.fig(c1, { x: [-1.75, 1.75], y: [-3.25, 0.95], equal: true, axes: false, grid: false, maxH: 470 });
      const pitch = 0.78, rot = bladePoly(-S2.b1, -S2.b2), sta = bladePoly(S2.a2, S2.a1), y0r = 0, y0s = -1.55;
      const tr = (pts, dy, ax0) => pts.map(([a, t]) => [t + dy, -(a + ax0)]);
      for (let i = -5; i <= 5; i++) f.poly(tr(sta, i * pitch - 0.3, -y0s), { c: 'muted', w: 1.2, fo: 0.35, layer: 'under' });
      const kv = 1 / 330, arr = (p, vec, c) => f.arrow(p, [p[0] + vec[0] * kv, p[1] - vec[1] * kv], { c, w: 2.2, layer: 'over' });
      const drawRotor = (off) => { f.clear('main'); for (let i = -6; i <= 6; i++) f.poly(tr(rot, i * pitch + (off % pitch), y0r), { c: 'c4', w: 1.2, fo: 0.3, layer: 'main' }); };
      // absolute and relative velocities: before the rotor, between the rows, after the stator ([tangential, axial] in m/s)
      arr([-1.2, 0.85], [S2.ct1, cx], 'c1'); arr([-0.1, 0.85], [S2.ct1 - U, cx], 'c2');
      arr([-1.2, -1.08], [S2.ct2, cx], 'c1'); arr([0.25, -1.08], [S2.ct2 - U, cx], 'c2');
      arr([-1.2, -2.72], [S2.ct1, cx], 'c1');
      f.arrow([0.25, 0.62], [0.25 + U * kv, 0.62], { c: 'ink', w: 2.2, layer: 'over' }); f.text(0.25 + (U * kv) / 2, 0.62, tx`\(U\)`, { small: true, dy: -8, layer: 'over' });
      f.text(-1.7, 0.1, T('rotor', '動翼'), { small: true, anchor: 'start', c: 'c4', layer: 'over' }); f.text(-1.7, -1.42, T('stator', '静翼'), { small: true, anchor: 'start', layer: 'over' });
      f.text(-1.32, 0.78, tx`\(\mathbf c_1\)`, { small: true, anchor: 'end', layer: 'over' }); f.text(0.02, 0.86, tx`\(\mathbf w_1\)`, { small: true, anchor: 'start', layer: 'over' });
      f.text(-1.32, -1.15, tx`\(\mathbf c_2\)`, { small: true, anchor: 'end', layer: 'over' }); f.text(0.4, -1.15, tx`\(\mathbf w_2\)`, { small: true, anchor: 'start', layer: 'over' });
      L.h('p', 'lab-cap', c2, T(tx`The two velocity triangles on a common apex, tangential speed across and axial speed down. \(\mathbf c=\mathbf w+\mathbf U\) at inlet (solid) and outlet (dashed). The rotor’s work is \(U\) times the gold length \(\Delta c_\theta\). Drag the blue point to set the inlet flow, the orange one to set how far the rotor turns the relative flow.`, tx`2 つの速度三角形を共通の頂点に重ね、横に周方向の速さ、下に軸方向の速さをとっています。入口（実線）と出口（破線）で \(\mathbf c=\mathbf w+\mathbf U\) です。動翼の仕事は、\(U\) に金色の長さ \(\Delta c_\theta\) を掛けたものです。青い点をドラッグすると入口の流れが、オレンジの点をドラッグすると動翼が相対流を曲げる量が変わります。`));
      const g = L.fig(c2, { x: [-470, 250], y: [-300, 45], equal: true, axes: false, grid: false, maxH: 340 });
      const O = [0, 0], C1 = [S2.ct1, -cx], W1 = [S2.ct1 - U, -cx], C2 = [S2.ct2, -cx], W2 = [S2.ct2 - U, -cx];
      g.seg([-470, 0], [250, 0], { c: 'muted', w: 1, op: 0.4 }); g.seg([0, 20], [0, -290], { c: 'muted', w: 1, op: 0.4 });
      g.arrow(O, C1, { c: 'c1', w: 2.4 }); g.arrow(O, W1, { c: 'c2', w: 2.4 }); g.arrow(W1, C1, { c: 'ink', w: 2 });
      g.arrow(O, C2, { c: 'c1', w: 2, dash: '6 4' }); g.arrow(O, W2, { c: 'c2', w: 2, dash: '6 4' });
      g.seg([C1[0], -cx - 14], [C2[0], -cx - 14], { c: 'hl', w: 4 }); g.text((C1[0] + C2[0]) / 2, -cx - 14, tx`\(\Delta c_\theta\)`, { small: true, dy: 18 });
      g.text((W1[0] + C1[0]) / 2, -cx, tx`\(U\)`, { small: true, dy: 16 });
      g.text(C1[0], -cx, tx`\(\mathbf c_1\)`, { small: true, dx: 4, dy: 30 }); g.text(W1[0], -cx, tx`\(\mathbf w_1\)`, { small: true, dx: -4, dy: 30 }); g.text(C2[0], -cx, tx`\(\mathbf c_2\)`, { small: true, dx: 14, dy: 4 }); g.text(W2[0], -cx, tx`\(\mathbf w_2\)`, { small: true, dy: 30 });
      g.handle(C1[0], C1[1], { c: 'c1', bounds: [0, 220, -250, -100], label: T('inlet absolute velocity', '入口の絶対速度'), onDrag: (x, y) => { const cxn = clamp(Math.round(-y / 5) * 5, 100, 250); ctx.set('cx', cxn, true); ctx.set('a1', clamp(Math.round(Math.atan2(x, cxn) / DEG), 0, 40)); } });
      g.handle(W2[0], W2[1], { c: 'c2', axis: 'x', bounds: [-470, 0, -300, 0], label: T('outlet relative velocity', '出口の相対速度'), onDrag: (x) => ctx.set('b2', clamp(Math.round(Math.atan2(-x, cx) / DEG), 0, 60)) });
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`absolute velocity \(\mathbf c\)`, tx`絶対速度 \(\mathbf c\)`) }, { c: 'c2', label: T(tx`relative velocity \(\mathbf w\)`, tx`相対速度 \(\mathbf w\)`) }, { c: 'ink', label: T(tx`blade speed \(\mathbf U\)`, tx`翼の速さ \(\mathbf U\)`) }, { c: 'hl', label: tx`\(\Delta c_\theta=c_{\theta2}-c_{\theta1}\)` }]);
      const stall = S2.dH < 0.72, neg = S2.dh <= 0;
      ctx.readout([
        { k: T(tx`flow angles \(\beta_1\), \(\beta_2\), \(\alpha_2\)`, tx`流れの角 \(\beta_1\)、\(\beta_2\)、\(\alpha_2\)`), v: tx`\(${fmt(S2.b1 / DEG, 1)}^\circ,\ ${fmt(S2.b2 / DEG, 1)}^\circ,\ ${fmt(S2.a2 / DEG, 1)}^\circ\)` },
        { k: T(tx`work \(U\,\Delta c_\theta\)`, tx`仕事 \(U\,\Delta c_\theta\)`), v: tx`\(${fmt(S2.dh / 1000, 1)}\ \mathrm{kJ/kg}\)`, tone: 'key' },
        { k: T('temperature rise, pressure ratio', '温度上昇、圧力比'), v: tx`\(${fmt(S2.dT, 1)}\ \mathrm{K},\ ${fmt(S2.pr, 3)}\)` },
        { k: T(tx`flow coefficient \(\phi\), loading \(\psi\), reaction \(R\)`, tx`流量係数 \(\phi\)、負荷係数 \(\psi\)、反動度 \(R\)`), v: tx`\(${fmt(S2.phi, 3)},\ ${fmt(S2.psi, 3)},\ ${fmt(S2.R, 3)}\)` },
        { k: T(tx`de Haller number \(w_2/w_1\) (rotor)`, tx`デ・ハラー数 \(w_2/w_1\)（動翼）`), v: fmt(S2.dH, 3), tone: stall ? 'warn' : 'good' },
      ], neg
        ? T('The rotor now takes work out of the air instead of putting it in: this is a turbine triangle, not a compressor one.', '動翼は空気に仕事を与えるのではなく、空気から仕事を取り出しています。これは圧縮機ではなく、タービンの三角形です。')
        : stall
          ? T('The relative flow is being slowed too much inside the rotor passages. Air flowing against a rising pressure separates from the blades when asked to give up more than about a quarter of its speed, and the stage stalls.', '動翼の流路の中で、相対流を減速させすぎています。上がっていく圧力に逆らって流れる空気は、速さの約 4 分の 1 を超えて減速させようとすると翼からはがれ、段は失速します。')
          : T('A compressor stage may turn the flow only a little, so it adds only a little pressure, and many stages are needed. A turbine, where the pressure falls and the flow cannot separate, does the same work in a fraction of the stages.', '圧縮機の 1 段は流れを少ししか曲げられないので、圧力も少ししか上げられず、多くの段が必要です。圧力が下がるタービンでは流れがはがれないので、同じ仕事を数分の 1 の段数でこなせます。'));
      ctx.state.anim = L.animator(ctx.host, (dt, t, lab) => { drawRotor(t * 0.55 * (U / 300)); lab.textContent = T('rotor slowed for viewing', '動翼は見やすいように遅くして表示'); }, { autoplay: !L.reduced(), initialT: 0 });
    },
  };
})();
