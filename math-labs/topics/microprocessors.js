'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * Transistor: the EKV model, valid from weak to strong inversion,
   *   I_D = I_S [F((V_P - V_S)/phi_t) - F((V_P - V_D)/phi_t)], F(v) = ln^2(1 + e^{v/2}), V_P = (V_G - V_T)/n,
   * with drain-induced barrier lowering V_T = V_T0 - eta V_DS and V_T falling about 1 mV per kelvin. In weak inversion
   * I_D grows by a decade every n (kT/q) ln 10 of gate voltage (about 60 mV at room temperature for n = 1).
   * CMOS inverter: the output voltage at which the nMOS and pMOS currents balance. Dynamic power alpha C V^2 f.
   * Lithography: Abbe imaging of a line/space grating (duty 1/2) through a projection lens of numerical aperture NA:
   * diffraction order m of pitch p leaves at sin(theta) = m lambda/p + s, and passes if |m lambda/p + s| <= NA, for each
   * source point s; intensities from the source points add. Rayleigh: half-pitch = k1 lambda/NA.
   */
  const KB = 8.617333262e-5;                        // eV/K
  const phiT = (Tk) => KB * Tk;                     // thermal voltage in V
  const Fekv = (v) => { const e = v / 2; const l = e > 30 ? e : Math.log1p(Math.exp(e)); return l * l; };
  const DEV = { vt0: 0.32, n: 1.25, eta: 0.06, Is: 2.1e-6, tc: -1e-3 };   // per fin; Is in A
  function idrain(vg, vd, Tk = 300, o = DEV, vs = 0) {
    const vt = o.vt0 + o.tc * (Tk - 300) - o.eta * (vd - vs), pt = phiT(Tk), vp = (vg - vt) / o.n;
    return o.Is * (Tk / 300) ** -1.5 * (Tk / 300) ** 2 * (Fekv((vp - vs) / pt) - Fekv((vp - vd) / pt));
  }
  const swing = (Tk = 300, n = DEV.n) => n * phiT(Tk) * Math.LN10 * 1000;    // mV per decade
  // inversion charge (relative) at the source end, for coloring the channel
  const inversion = (vg, Tk = 300, o = DEV) => Fekv((vg - o.vt0 - o.tc * (Tk - 300)) / o.n / phiT(Tk)) ** 0.5;
  // CMOS inverter: nMOS to ground, pMOS to V_DD, the pMOS described by the same law in mirror, width ratio beta
  function inverterOut(vin, vdd, beta = 1.6, Tk = 300) {
    const In = (vo) => idrain(vin, vo, Tk), Ip = (vo) => beta * 0.5 * idrain(vdd - vin, vdd - vo, Tk);   // holes about half as mobile
    let lo = 0, hi = vdd; for (let i = 0; i < 80; i++) { const m = 0.5 * (lo + hi); if (In(m) > Ip(m)) hi = m; else lo = m; }
    const vo = 0.5 * (lo + hi); return { vo, i: In(vo) };
  }
  const dynPower = (alpha, C, V, f) => alpha * C * V * V * f;
  const alphaPowerDelay = (V, vt = 0.32, a = 1.3) => V / Math.pow(Math.max(1e-6, V - vt), a);   // relative gate delay
  // lithography
  const coeff = (m) => (m === 0 ? 0.5 : Math.sin((PI * m) / 2) / (PI * m));          // line/space, duty 1/2
  function sourcePoints(mode, sigma = 0.5) {
    if (mode === 0) return [0];                                                         // coherent, on axis
    if (mode === 1) return Array.from({ length: 9 }, (_, i) => sigma * (-1 + (2 * i) / 8));                 // conventional partial coherence (1D cut)
    return [-0.9, 0.9];                                                                 // dipole, off axis at sigma = 0.9
  }
  function aerial(x, pitch, lambda, NA, mode) {
    const S = sourcePoints(mode); let I = 0, orders = 0;
    for (const s0 of S) {
      const s = s0 * NA; let re = 0, im = 0, k = 0;
      for (let m = -40; m <= 40; m++) { if (Math.abs((m * lambda) / pitch + s) > NA + 1e-12) continue; const c = coeff(m), ph = (TAU * m * x) / pitch; re += c * Math.cos(ph); im += c * Math.sin(ph); k++; }
      I += re * re + im * im; orders += k;
    }
    return { I: I / S.length, orders: orders / S.length };
  }
  const SIGMA = [0, 0.5, 0.9], minPitch = (lambda, NA, mode) => lambda / ((1 + SIGMA[mode]) * NA);   // two orders fit through the pupil
  const k1 = (halfPitch, lambda, NA) => (halfPitch * NA) / lambda;
  const SOURCES = [{ name: ['ArF immersion, 193 nm, NA 1.35', 'ArF 液浸、193 nm、NA 1.35'], lambda: 193, NA: 1.35 }, { name: ['EUV, 13.5 nm, NA 0.33', 'EUV、13.5 nm、NA 0.33'], lambda: 13.5, NA: 0.33 }, { name: ['High-NA EUV, 13.5 nm, NA 0.55', '高 NA EUV、13.5 nm、NA 0.55'], lambda: 13.5, NA: 0.55 }];
  const M = { SIGMA, phiT, Fekv, DEV, idrain, swing, inversion, inverterOut, dynPower, alphaPowerDelay, coeff, sourcePoints, aerial, minPitch, k1, SOURCES };
  (window.LabModels = window.LabModels || {})['microprocessors'] = M;

  /* ================= 1. the FinFET (3D) ================= */
  // display units: 1 = 10 nm. Current flows along +x from source to drain; fins run along x, spaced along y.
  const FW = 0.7, FH = 4.6, FP = 3.0, NF = 3, LG = 2.0, SP = 0.6, GH = 2.7, XS = 4.7, EN = 170;
  // a solid with a flat outline stretched along x (outline in y, z) or along y (outline in x, z); `smooth` rounds the shading of shallow corners
  function prism(S, pts, lo, hi, mat, smooth, along) {
    const TH = S.THREE, V2 = TH.Vector2, p = pts.map((q) => new V2(q[0], q[1])); if (TH.ShapeUtils.isClockWise(p)) p.reverse();
    const pos = [], nor = [], idx = [], put = along === 'x' ? (u, w, t, a, b, c) => { pos.push(t, u, w); nor.push(c, a, b); } : (u, w, t, a, b, c) => { pos.push(u, t, w); nor.push(a, c, b); }, n = p.length, flip = along !== 'x';
    const N = p.map((a, i) => { const b = p[(i + 1) % n], l = Math.hypot(b.x - a.x, b.y - a.y) || 1; return [(b.y - a.y) / l, (a.x - b.x) / l]; }), mx = (a, b) => { if (!smooth || a[0] * b[0] + a[1] * b[1] < 0.9) return a; const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y); return [x / l, y / l]; };
    const tri = (a, b, c) => (flip ? idx.push(a, c, b) : idx.push(a, b, c));
    for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n], na = mx(N[i], N[(i + n - 1) % n]), nb = mx(N[i], N[(i + 1) % n]), k = pos.length / 3; put(a.x, a.y, lo, na[0], na[1], 0); put(b.x, b.y, lo, nb[0], nb[1], 0); put(b.x, b.y, hi, nb[0], nb[1], 0); put(a.x, a.y, hi, na[0], na[1], 0); tri(k, k + 1, k + 2); tri(k, k + 2, k + 3); }
    const T3 = TH.ShapeUtils.triangulateShape(p, []); for (const [t, e] of [[lo, -1], [hi, 1]]) { const k = pos.length / 3; for (const q of p) put(q.x, q.y, t, 0, 0, e); for (const [a, b, c] of T3) (e > 0 ? tri(k + a, k + b, k + c) : tri(k + a, k + c, k + b)); }
    const g = new TH.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new TH.Float32BufferAttribute(nor, 3)); const q = new TH.Mesh(g, mat); q.castShadow = q.receiveShadow = true; S.add(q); return q;
  }
  const prismX = (S, pts, lo, hi, mat, smooth) => prism(S, pts, lo, hi, mat, smooth, 'x'), prismY = (S, pts, lo, hi, mat, smooth) => prism(S, pts, lo, hi, mat, smooth, 'y');
  D['finfet'] = {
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
      const Tk = v.temp + 273.15, I = idrain(v.vg, v.vd, Tk), Ioff = idrain(0, v.vd, Tk), Ion = idrain(v.vdd, v.vdd, Tk);
      L.setText(st.cap1, T(tx`A three-fin FinFET, the kind of transistor used in leading processors from 2012 into the 2020s, drawn to scale (fins 7 nm wide and 46 nm tall, gate 20 nm long). Colors only tell the materials apart, and the insulation around the contacts is left out. The gate wraps three sides of each fin; along the front fin it is cut away to show the channel. Raising the gate voltage \(V_G\) pulls electrons (blue) into a thin inversion layer (gold) on the fin’s surface, and they stream from source to drain, thinning out and speeding up on the way.`, tx`3 本のフィンをもつ FinFET です。2012 年から 2020 年代にかけて先端のプロセッサに使われてきたトランジスタで、縮尺どおりに描いています（フィンは幅 7 nm、高さ 46 nm、ゲート長は 20 nm）。色は材料を区別するためのもので、コンタクトの周りの絶縁体は省いています。ゲートは各フィンの三つの面を包んでいて、手前のフィンに沿って切り取り、チャネルを見せています。ゲート電圧 \(V_G\) を上げると、フィンの表面の薄い反転層（金色）に電子（青）が引き寄せられ、ソースからドレインへ、まばらになりながら速さを増して流れます。`));
      L.setText(st.cap2, T(tx`Drain current per fin against gate voltage, on a log scale. Below threshold the current is a diffusion of electrons over a barrier and rises by a decade every \(n\,(kT/q)\ln10\), about \(${Math.round(swing(Tk))}\) mV here; that slope, set by temperature and never less than \((kT/q)\ln10\), is why transistors cannot be switched off arbitrarily well at low voltage. Drag the gold point.`, tx`フィン 1 本あたりのドレイン電流をゲート電圧に対して対数目盛で描いています。しきい値より下では、電流は障壁を越える電子の拡散で、\(n\,(kT/q)\ln10\)（ここでは約 \(${Math.round(swing(Tk))}\) mV）ごとに 10 倍に増えます。この傾きは温度で決まり、\((kT/q)\ln10\) より小さくできないため、低電圧ではトランジスタをいくらでもよく切ることはできません。金色の点をドラッグしてください。`));
      st.g2.replaceChildren();
      const f = L.fig(st.g2, { x: [0, 1], y: [-12, -3], aspect: 0.95, maxH: 400, xlabel: T(tx`gate voltage \(V_G\) (V)`, tx`ゲート電圧 \(V_G\)（V）`), ylabel: tx`\(\log_{10}I_D\) (A)` });
      for (const vd of [0.05, v.vd]) f.line(L.sample(0, 1, 200, (g) => [g, Math.log10(Math.max(1e-13, idrain(g, vd, Tk)))]), { c: vd === v.vd ? 'c1' : 'muted', w: vd === v.vd ? 2.6 : 1.6, dash: vd === v.vd ? null : '5 4' });
      f.vline(DEV.vt0 + DEV.tc * (Tk - 300) - DEV.eta * v.vd, { c: 'c3', dash: '4 4' }); f.text(DEV.vt0 + DEV.tc * (Tk - 300) - DEV.eta * v.vd + 0.015, -11.4, tx`\(V_T\)`, { small: true, anchor: 'start', c: 'c3' });
      f.handle(v.vg, Math.log10(Math.max(1e-13, I)), { c: 'hl', axis: 'x', bounds: [0, 1, -12, -3], label: T('gate voltage', 'ゲート電圧'), onDrag: (g) => ctx.set('vg', clamp(Math.round(g * 100) / 100, 0, 1)) });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T(tx`\(I_D(V_G)\) at this \(V_D\)`, tx`この \(V_D\) での \(I_D(V_G)\)`) }, { c: 'muted', dash: true, label: tx`\(V_D=50\ \mathrm{mV}\)` }, { c: 'c3', dash: true, label: T(tx`threshold \(V_T\) (lowered by \(V_D\))`, tx`しきい値 \(V_T\)（\(V_D\) で下がる）`) }, { kind: 'dot', c: 'c1', label: T('electrons', '電子') }, { kind: 'fill', c: 'hl', label: T('inversion layer', '反転層') }]);
      ctx.readout([
        { k: T('drain current per fin', 'フィン 1 本あたりのドレイン電流'), v: tx`\(${fmt(I * 1e6, 3)}\ \mu\mathrm{A}\)`, tone: 'key' },
        { k: T(tx`subthreshold swing \(n(kT/q)\ln10\)`, tx`サブスレッショルド・スイング \(n(kT/q)\ln10\)`), v: tx`\(${fmt(swing(Tk), 3)}\ \mathrm{mV/decade}\)` },
        { k: T(tx`on/off ratio \(I_D(V_{DD})/I_D(0)\) at \(V_{DD}\)`, tx`オン/オフ比 \(I_D(V_{DD})/I_D(0)\)（\(V_{DD}\) で）`), v: tx`\(${fmt(Ion / Math.max(1e-30, idrain(0, v.vdd, Tk)), 3)}\)` },
        { k: T('leakage with the gate off', 'ゲートを切ったときの漏れ電流'), v: tx`\(${fmt(Ioff * 1e9, 3)}\ \mathrm{nA}\)` },
      ], T('A processor holds billions of these. Each leaks a few nanoamperes when off, which is why chips draw power even when idle, and why the gate is wrapped round the fin: three-sided control keeps the swing near its thermal limit.', 'プロセッサにはこれが数十億個あります。どれも切れているときに数ナノアンペア漏れるので、チップは何もしていなくても電力を使います。ゲートがフィンを包んでいるのはそのためで、三方から制御するとスイングを熱的な限界の近くに保てます。'));
      const phone = (ctx.host.clientWidth || 900) < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 1.02 : 0.88, maxH: 560, camera: phone ? [-12.9, -28.2, 15.4] : [-12.6, -27.6, 14.8], target: phone ? [0.25, -0.2, 2.2] : [0.2, -0.2, 2.02], fov: 30, keyDir: [-0.35, -0.95, 1.2],
        label: T('3D FinFET with three fins, a wrap-around gate cut away over the front fin, and electrons flowing. Drag to rotate.', '3 本のフィン、手前のフィンの上を切り取った回り込みゲート、流れる電子をもつ 3D の FinFET。ドラッグで回転できます。'),
        init(S) {
          st.flat = false;
          const m = {
            si: S.mat('#566b8f', { metal: 0.25, rough: 0.3, coat: 0.6 }), epi: S.mat('#8494c9', { metal: 0.15, rough: 0.32, coat: 0.6 }), ox: S.mat('#d3dee3', { rough: 0.35, coat: 0.4 }), sin: S.mat('#e8dcb4', { rough: 0.45, coat: 0.3 }), hik: S.mat('#2f9488', { rough: 0.35, coat: 0.5 }),
            tin: S.mat('#cfa445', { metal: 0.9, rough: 0.32 }), w: S.mat('#a4abb4', { metal: 0.95, rough: 0.3 }), co: S.mat('#c5cad1', { metal: 1, rough: 0.3 }), cu: S.mat('#c67c45', { metal: 1, rough: 0.28 }),
          };
          const yOf = (k) => (k - (NF - 1) / 2) * FP, yc = yOf(0), W2 = (NF * FP) / 2 + 0.1, top = FH + GH, back = W2 - 0.25, r = FW / 2;
          // silicon wafer with the fins' trunks rising through the trench oxide between them; no two solids share a face or a volume
          const trunk = (k) => [[yOf(k) - 0.62, -2.4], [yOf(k) - 0.42, -1.6], [yOf(k) - r, 0]], teeth = []; for (let k = 0; k < NF; k++) { const a = trunk(k); teeth.push(...a, ...a.slice().reverse().map(([y, z]) => [2 * yOf(k) - y, z])); }
          prismX(S, [[-W2, -3.7], [-W2, -2.4], ...teeth, [W2, -2.4], [W2, -3.7]], -XS, XS, m.si);
          for (let k = 0; k <= NF; k++) { const l = k === 0 ? [[-W2, -2.4], [-W2, 0]] : trunk(k - 1).map(([y, z]) => [2 * yOf(k - 1) - y, z]), q = k === NF ? [[W2, 0], [W2, -2.4]] : trunk(k).slice().reverse(); prismX(S, [...l, ...q], -XS, XS, m.ox); }
          // the fins between source and drain, with rounded tops; beyond the spacers they are etched back and regrown as doped, faceted crystal
          const arch = [[-r, 0], ...Array.from({ length: 17 }, (_, i) => [-r * Math.cos((PI * i) / 16), FH - r + r * Math.sin((PI * i) / 16)]), [r, 0]], e0 = LG / 2 + SP, facet = [[-r, 0], [-r, 0.85], [-1.34, 2.55], [-1.34, 2.95], [-0.22, 4.75], [0.22, 4.75], [1.34, 2.95], [1.34, 2.55], [r, 0.85], [r, 0]];
          for (let k = 0; k < NF; k++) { const at = (p) => p.map(([y, z]) => [y + yOf(k), z]); prismX(S, at(arch), -e0, e0, m.si, true); for (const s of [-1, 1]) prismX(S, at(facet), s < 0 ? -XS : e0, s < 0 ? -e0 : XS, m.epi); }
          // the gate fills its trench from the walls inward: hafnium oxide, titanium nitride, tungsten. It is cut along the middle of the front fin.
          const a = LG / 2, th = 0.17, tt = 0.3, U = (x, z0, x1, z1) => [[-x, top], [-x, z0], [x, z0], [x, top], [x1, top], [x1, z1], [-x1, z1], [-x1, top]];
          for (const [y0, y1, z0] of [[yc, yc + r + th, FH], [yc + r + th, back, 0]]) { prismY(S, U(a, z0, a - th, z0 + th), y0, y1, m.hik); prismY(S, U(a - th, z0 + th, a - th - tt, z0 + th + tt), y0, y1, m.tin); prismY(S, [[-a + th + tt, z0 + th + tt], [a - th - tt, z0 + th + tt], [a - th - tt, top], [-a + th + tt, top]], y0, y1, m.w); }
          for (const s of [-1, 1]) prismY(S, [[s * a, 0], [s * (a + SP), 0], [s * (a + SP), top], [s * a, top]], yc, back, m.sin);
          // contacts: cobalt bars set down over the crystal's peaks, and copper vias
          const cyl = (rad, h, x, y, z, mat) => { const q = new S.THREE.Mesh(new S.THREE.CylinderGeometry(rad, rad, h, 48).rotateX(PI / 2), mat); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; S.add(q); }, xc = (e0 + XS) / 2 + 0.1;
          for (const s of [-1, 1]) { prismY(S, [[s * xc - 0.72, 3.75], [s * xc + 0.72, 3.75], [s * xc + 0.78, 6.3], [s * xc - 0.78, 6.3]], yc - 0.75, back, m.co); cyl(0.46, 1.5, s * xc, 0.3, 7.05, m.cu); } cyl(0.42, 1.1, 0, 0.9, top + 0.55, m.cu);
          // the inversion layer: a skin on the front fin's channel, colored by the charge under each point of the gate
          const skin = (u, w) => { const x = -a + LG * u, t = w * 1.12; return t < 1 ? [x, yc - r - 0.02, 0.02 + (FH - r) * t] : [x, yc - (r + 0.02) * Math.cos(((t - 1) / 0.12) * (PI / 2)), FH - r + (r + 0.02) * Math.sin(((t - 1) / 0.12) * (PI / 2))]; };
          st.base = S.colour('#566b8f').clone(); st.gold = S.colour('#ffcf4a').clone(); st.inv = S.surface(skin, { nu: 24, nv: 40, colour: () => st.base, rough: 0.35, coat: 0.4, glow: 0.01, glowColour: '#ffb92e' }); st.inv.castShadow = false;
          st.el = L.seq(EN, (i) => ({ s: (i * 0.7548777 + 0.5) % 1, a: (i * 0.569841 + 0.5) % 1 }));
          st.dots = S.points(st.el.map(() => [0, 0, -9]), { c: 'c1', r: 0.095, max: EN, glow: 0.75, rough: 0.3 }); st.dots.castShadow = false;
          const cut = [], lab = (en, jp, p, to, o = {}) => cut.push(S.label(T(en, jp), p, { small: true, to, ...o }));
          lab('gate metal', 'ゲートの金属', phone ? [-1.0, yc, 10.9] : [1.3, yc, 10.0], [0.25, yc, 6.3]); lab('spacer', 'スペーサー', phone ? [4.6, yc, 8.2] : [4.9, yc, 8.5], [a + SP / 2, yc, 5.4]);
          lab('gate insulator', 'ゲート絶縁膜', phone ? [-2.4, yc, 10.4] : [-0.9, yc, 10.2], [-a + 0.09, yc, 6.9], { align: 'end' }); lab('source', 'ソース', [-6.1, yc, 5.7], [-XS + 0.2, yc - 1.0, 3.35], { align: 'end' }); lab('drain', 'ドレイン', phone ? [4.7, yc - 1, 5.2] : [5.6, yc, 5.6], [XS - 0.6, yc - 1.05, 3.3]);
          lab('channel', 'チャネル', [1.0, -W2 - 1, -4.7], [0.35, yc - r, 1.1]); lab('trench oxide', 'トレンチ酸化膜', phone ? [3.6, -W2, -4.6] : [5.3, -W2, 0.1], [phone ? 3.4 : XS - 0.35, -W2, -1.3]); if (!phone) lab('silicon', 'シリコン', [3.6, -W2, -4.8], [2.9, -W2, -3.1]);
          { const y = -W2 - 0.02, z = -1.85, x = -XS + 0.55, c = '#22262c'; S.lines([[[x, y, z], [x + 1, y, z]], [[x, y, z - 0.12], [x, y, z + 0.12]], [[x + 1, y, z - 0.12], [x + 1, y, z + 0.12]]], { c, opacity: 1, w: 2.4 }); S.label('10 nm', [x + 0.5, y, z + 0.1], { small: true, align: 'middle', c, dy: -4 }); S.labels[S.labels.length - 1].el.style.textShadow = 'none'; }
          let hid = ''; S.controls.addEventListener('change', () => { const h = S.camera.position.y < -4 ? '' : '1'; if (h !== hid) { hid = h; for (const l of S.labels) l.el.dataset.hidden = h; } });
          S.animate((dt) => { if (S.reduced()) return false; st.step?.(Math.min(dt || 0, 0.05)); return true; });
        },
        update(S) {
          // charge along the channel at this bias: the EKV current i = q^2 + q falls evenly from its source value to its drain value
          const vt = DEV.vt0 + DEV.tc * (Tk - 300) - DEV.eta * v.vd, pt = phiT(Tk), vp = (v.vg - vt) / DEV.n, i1 = Fekv(vp / pt), i2 = Fekv((vp - v.vd) / pt), qOf = (u) => (Math.sqrt(1 + 4 * (i1 + (i2 - i1) * u)) - 1) / 2, NQ = 80, cum = [0]; for (let k = 0; k < NQ; k++) cum.push(cum[k] + qOf((k + 0.5) / NQ) / NQ);
          const Q = cum[NQ], QM = 12, inv = clamp(qOf(0) / QM, 0, 1), col = new S.THREE.Color();
          st.inv.update(undefined, (u) => col.copy(st.base).lerp(st.gold, clamp(Math.pow(qOf(u) / QM, 0.7), 0, 1)).clone()); st.inv.material.emissiveIntensity = 0.3 * inv;
          const show = clamp(Math.round((EN * Q) / QM), 1, EN), speed = 0.28 * clamp(0.25 * (Math.log10(Math.max(1e-13, I)) + 12), 0, 2.6), xAt = (s) => { let lo = 0, hi = NQ; while (hi - lo > 1) { const k = (lo + hi) >> 1; if (cum[k] <= s * Q) lo = k; else hi = k; } return (lo + (s * Q - cum[lo]) / (cum[hi] - cum[lo] || 1)) / NQ; };
          const place = () => { const pts = []; for (let i = 0; i < show; i++) { const e = st.el[i], x = -LG / 2 + LG * xAt(e.s), t = e.a * 1.12, yc = -((NF - 1) / 2) * FP, r = FW / 2 + 0.07, h = 0.12 + (FH - FW / 2 - 0.12) * t, q = ((t - 1) / 0.12) * (PI / 2); pts.push(t < 1 ? [x, yc - r, h] : [x, yc - r * Math.cos(q), FH - FW / 2 + r * Math.sin(q)]); } st.dots.update(pts); };
          st.step = (d) => { for (const e of st.el) e.s = (e.s + d * speed) % 1; place(); };
          place(); S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const g = L.fig(st.v3, { x: [-6, 6], y: [-2, 9], equal: true, maxH: 340, axes: false, grid: false });
          g.rect(-XS, -2, 2 * XS, 2, { fill: 'muted', fo: 0.5, nostroke: true }); g.rect(-FW / 2 - 4, 0, 8, FH, { fill: 'c1', fo: 0.3, nostroke: true });
          g.rect(-LG / 2, 0, LG, FH + GH, { fill: 'ink', fo: 0.6, nostroke: true }); g.text(0, FH + GH + 0.5, T('gate', 'ゲート'), { small: true });
        },
      });
    },
  };

  /* ================= 2. CMOS logic ================= */
  D['cmos-inverter'] = {
    render(ctx, v) {
      const vdd = v.vdd, vin = Math.min(v.vin, vdd), beta = v.beta, cur = inverterOut(vin, vdd, beta);
      const row = L.h('div', 'lab-row', ctx.host), c0 = L.h('div', 'lab-col', row), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', '', ctx.host);
      L.setText(L.h('p', 'lab-cap', c0), T(tx`A CMOS inverter: a p-type transistor up to the supply \(V_{DD}\) and an n-type down to ground, driven by the same input. The thicker a transistor’s channel is drawn, the better it conducts; the orange glow is the current that slips through both. The bars show the input and output voltages.`, tx`CMOS インバータです。電源 \(V_{DD}\) への p 型トランジスタとグラウンドへの n 型トランジスタを、同じ入力で駆動します。チャネルを太く描いたトランジスタほどよく導通しています。橙色に光る線は両方を通り抜ける電流です。棒は入力と出力の電圧を示します。`));
      { // the circuit, drawn from the model's state
        const q = L.fig(c0, { x: [-0.4, 10.2], y: [0, 10.3], equal: true, maxH: 390, axes: false, grid: false }), full = inversion(vdd), on = [inversion(vdd - vin) / full, inversion(vin) / full], word = (z) => (z > 0.25 ? T('conducting', '導通') : z < 0.04 ? T('off', '遮断') : T('partly on', '一部導通')), wire = (pts, o = {}) => q.line(pts, { c: 'ink', w: 1.8, ...o });
        let pk = 1e-12; for (let i = 0; i <= 60; i++) pk = Math.max(pk, inverterOut((vdd * i) / 60, vdd, beta).i);
        wire([[4.6, 9.5], [7.4, 9.5]], { w: 2.4 }); q.text(6, 9.5, tx`\(V_{DD}=${fmt(vdd, 3)}\ \mathrm{V}\)`, { small: true, dy: -9 });
        for (const [k, y] of [[0, 7.35], [1, 2.65]]) {
          const z = clamp(on[k], 0, 1), up = k === 0; wire([[4.75, y - 0.62], [4.75, y + 0.62]], { w: 2.2 }); q.rect(5.02, y - 0.78, 0.09 + 0.33 * Math.sqrt(z), 1.56, { c: z < 0.04 ? 'muted' : 'c3', fill: z < 0.04 ? 'plate' : 'c3', fo: z < 0.04 ? 1 : 0.35 + 0.6 * Math.sqrt(z), w: 1.2 }); const xr = 5.11 + 0.33 * Math.sqrt(z);
          wire(up ? [[xr, y + 0.58], [6, y + 0.58], [6, 9.5]] : [[xr, y + 0.58], [6, y + 0.58], [6, 5]]); wire(up ? [[xr, y - 0.58], [6, y - 0.58], [6, 5]] : [[xr, y - 0.58], [6, y - 0.58], [6, 0.95]]);
          if (up) { q.circle(4.55, y, 0.17, { c: 'ink', w: 1.6 }); wire([[4.38, y], [3, y]]); } else wire([[4.75, y], [3, y]]);
          const lift = up && q.small ? -15 : 0; q.text(6.35, y, up ? T('p-type', 'p 型') : T('n-type', 'n 型'), { small: true, anchor: 'start', dy: lift - 3 }); q.text(6.35, y, word(z), { small: true, anchor: 'start', dy: lift + 14, c: z < 0.04 ? 'muted' : 'c3' });
        }
        wire([[3, 7.35], [3, 2.65]]); wire([[1.55, 5], [3, 5]]); wire([[6, 5], [8.1, 5]]); q.dot(3, 5, { c: 'ink', r: 3 }); q.dot(6, 5, { c: 'ink', r: 3 }); [[0.95, 0.75], [0.7, 0.48], [0.45, 0.2]].forEach(([y, w]) => wire([[6 - w, y], [6 + w, y]], { w: 2 }));
        const share = cur.i / pk; if (share > 0.02) { q.line([[6, 9.4], [6, 7.93], [5.3, 7.93], [5.3, 6.77], [6, 6.77], [6, 3.23], [5.3, 3.23], [5.3, 2.07], [6, 2.07], [6, 1]], { c: 'c2', w: 5 + 7 * share, op: 0.2 + 0.6 * share, layer: 'under' }); for (const [y1, y2] of [[9.1, 8.3], [5.95, 5.35], [1.95, 1.25]]) q.arrow([6.22, y1], [6.22, y2], { c: 'c2', w: 1.8, op: 0.35 + 0.65 * share }); }
        for (const [x, val, c, name] of [[0.55, vin, 'hl', T('input', '入力')], [8.6, cur.vo, 'c1', T('output', '出力')]]) { q.rect(x, 3.5, 0.75, 3, { c: 'muted', fill: 'plate', fo: 1, w: 1.2 }); q.rect(x, 3.5, 0.75, (3 * val) / vdd, { c, fill: c, fo: 0.8, nostroke: true }); wire([[x === 0.55 ? 1.3 : 8.1, 5], [x === 0.55 ? 1.55 : 8.6, 5]]); q.text(x + 0.37, 6.5, name, { small: true, dy: -8 }); q.text(x + 0.37, 3.5, tx`\(${fmt(val, 2)}\ \mathrm{V}\)`, { small: true, dy: 18 }); }
      }
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Output against input. At each end exactly one transistor conducts, so the output snaps between 0 and \(V_{DD}\), and almost no current flows except while switching. Drag the gold input along the curve.`, tx`入力に対する出力です。両端ではちょうど一方のトランジスタだけが導通するので、出力は 0 と \(V_{DD}\) の間で切り替わり、切り替わりの最中以外はほとんど電流が流れません。金色の入力を曲線に沿ってドラッグしてください。`));
      const f = L.fig(c1, { x: [0, vdd], y: [0, vdd * 1.1], aspect: 1.005, maxH: 390, xlabel: T(tx`input \(V_{\rm in}\) (V)`, tx`入力 \(V_{\rm in}\)（V）`), ylabel: tx`\(V_{\rm out}\) (V)` });
      const vtc = L.sample(0, vdd, 160, (x) => [x, inverterOut(x, vdd, beta).vo]);
      f.line([[0, 0], [vdd, vdd]], { c: 'muted', dash: '3 3', w: 1 });
      f.line(vtc, { c: 'c1', w: 2.8 });
      // switching threshold: Vin = Vout
      let lo = 0, hi = vdd; for (let i = 0; i < 60; i++) { const m = 0.5 * (lo + hi); if (inverterOut(m, vdd, beta).vo > m) lo = m; else hi = m; } const vm = 0.5 * (lo + hi);
      f.dot(vm, vm, { c: 'c3', r: 4.5 }); f.text(vm, vm, tx`\(V_M\)`, { small: true, dx: 10, dy: 18, anchor: 'start', c: 'c3' });
      f.handle(vin, cur.vo, { c: 'hl', axis: 'x', bounds: [0, vdd, 0, vdd], label: T('input', '入力'), onDrag: (x) => ctx.set('vin', clamp(Math.round(x * 100) / 100, 0, 1.2)) });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Why chips lower their voltage: each switching event costs energy \(CV_{DD}^2\), so power falls with the square of the voltage, but the transistors deliver less current and every gate gets slower. Energy per operation (orange) against relative gate delay (blue).`, tx`チップが電圧を下げる理由です。切り替えのたびにエネルギー \(CV_{DD}^2\) を使うので、電力は電圧の 2 乗で下がりますが、トランジスタの電流は減り、どのゲートも遅くなります。1 回の演算あたりのエネルギー（橙）と、相対的なゲート遅延（青）を描いています。`));
      const g = L.fig(c2, { x: [0.28, 1.2], y: [0, 4.6], aspect: 0.4, maxH: 330, xlabel: T(tx`supply \(V_{DD}\) (V)`, tx`電源電圧 \(V_{DD}\)（V）`) });
      g.text(1.19, 4.6, T('relative to 0.75 V', '0.75 V に対する比'), { small: true, anchor: 'end', dy: 16, layer: 'main' });
      const e0 = 0.75 * 0.75, d0 = alphaPowerDelay(0.75);
      g.line(L.sample(0.35, 1.2, 120, (V) => [V, (V * V) / e0]), { c: 'c2', w: 2.4 });
      g.line(L.sample(0.37, 1.2, 160, (V) => [V, alphaPowerDelay(V) / d0]), { c: 'c1', w: 2.4 });
      g.vline(vdd, { c: 'hl', w: 1.6, dash: '3 3' });
      g.handle(vdd, (vdd * vdd) / e0, { c: 'hl', axis: 'x', bounds: [0.35, 1.2, 0, 4], label: T('supply voltage', '電源電圧'), onDrag: (x) => ctx.set('vdd', clamp(Math.round(x * 100) / 100, 0.35, 1.2)) });
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`transfer curve \(V_{\rm out}(V_{\rm in})\); gate delay`, tx`伝達特性 \(V_{\rm out}(V_{\rm in})\)、ゲート遅延`) }, { c: 'c2', label: T(tx`energy per switch \(\propto CV_{DD}^2\)`, tx`切り替えあたりのエネルギー \(\propto CV_{DD}^2\)`) }, { kind: 'dot', c: 'c3', label: T(tx`switching threshold \(V_M\)`, tx`スイッチングしきい値 \(V_M\)`) }, { kind: 'fill', c: 'c3', label: T('conducting channel', '導通しているチャネル') }]);
      const P = dynPower(0.1, 1e-9, vdd, 4e9);
      ctx.readout([
        { k: T('output', '出力'), v: tx`\(V_{\rm out}=${fmt(cur.vo, 3)}\ \mathrm{V}\)`, tone: 'key' },
        { k: T('current through both transistors', '両方のトランジスタを流れる電流'), v: tx`\(${fmt(cur.i * 1e6, 3)}\ \mu\mathrm{A}\)` },
        { k: T(tx`switching threshold \(V_M\)`, tx`スイッチングしきい値 \(V_M\)`), v: tx`\(${fmt(vm, 3)}\ \mathrm{V}\)` },
        { k: T(tx`chip power \(\alpha CV^2f\), \(\alpha=0.1\), \(C=1\) nF, \(f=4\) GHz`, tx`チップの電力 \(\alpha CV^2f\)、\(\alpha=0.1\)、\(C=1\) nF、\(f=4\) GHz`), v: tx`\(${fmt(P, 3)}\ \mathrm{W}\)` },
      ], T('The current through the inverter peaks only in the middle of the transition, when both transistors are partly on; at either logic level one of them is off and only leakage flows.', 'インバータを流れる電流が最大になるのは、両方のトランジスタが一部導通している遷移の中ほどだけです。どちらの論理レベルでも一方は切れていて、流れるのは漏れ電流だけです。'));
    },
  };

  /* ================= 3. lithography (3D resist) ================= */
  D['lithography'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2); st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const phone = (ctx.host.clientWidth || 900) < 560, src = SOURCES[v.src], p = v.pitch, mode = v.illum, thr = v.dose;
      const img = (x) => aerial(x, p, src.lambda, src.NA, mode).I, orders = aerial(0, p, src.lambda, src.NA, mode).orders;
      let Imax = 0, Imin = 9; for (let i = 0; i <= 200; i++) { const q = img((i / 200) * p); Imax = Math.max(Imax, q); Imin = Math.min(Imin, q); }
      const contrast = (Imax - Imin) / (Imax + Imin + 1e-12), prints = Imax > thr && Imin < thr;
      L.setText(st.cap1, T(tx`What the scanner prints: lines of photoresist on a silicon wafer, from a mask of equal lines and spaces at pitch \(p\). The violet sheets are the light arriving from the lens (${src.name[0]}), denser where the image is brighter; the real light is invisible. Where it exceeds the dose threshold the resist dissolves. Below the resolution limit the image washes out and nothing prints. The resist is 30 nm thick, drawn to scale with the pitch; the layers under it are not.`, tx`露光装置が焼き付けるもの：ピッチ \(p\) の等しい線と間隔のマスクから、シリコンウエハーの上にできるフォトレジストの線です。紫の面はレンズから届く光（${src.name[1]}）で、像が明るいところほど濃く描いています。実際の光は目に見えません。光が露光量のしきい値を超えたところでレジストが溶けます。解像限界より下では像がぼやけ、何も焼き付きません。レジストの厚さは 30 nm で、ピッチと同じ縮尺です。その下の層の厚さは縮尺どおりではありません。`));
      L.setText(st.cap2, T(tx`The aerial image: light intensity at the wafer over two periods, built only from the diffraction orders that fit through the lens, \(|m\lambda/p+s|\le\mathrm{NA}\). Tilting the illumination off axis lets the first order through at half the pitch. Drag the gold line to set the dose threshold.`, tx`空間像：レンズを通り抜けられる回折次数 \(|m\lambda/p+s|\le\mathrm{NA}\) だけから作られる、ウエハー上の 2 周期分の光の強度です。照明を軸から傾けると、半分のピッチでも 1 次光が通れます。金色の線をドラッグして露光量のしきい値を決めてください。`));
      st.g2.replaceChildren();
      const f = L.fig(st.g2, { x: [0, 2 * p], y: [0, Math.max(1.1, Imax * 1.1)], aspect: 0.66, maxH: 300, xlabel: T(tx`position on the wafer \(x\) (nm)`, tx`ウエハー上の位置 \(x\)（nm）`), ylabel: T('intensity', '強度') });
      for (let k = 0; k < 2; k++) f.rect(k * p + p / 4, 0, p / 2, 0.06, { fill: 'ink', fo: 0.75, nostroke: true });
      f.area(L.sample(0, 2 * p, 300, (x) => [x, img(x)]), { c: 'c2', fo: 0.18 }); f.line(L.sample(0, 2 * p, 300, (x) => [x, img(x)]), { c: 'c2', w: 2.6 });
      f.line([[0, thr], [2 * p, thr]], { c: 'hl', w: 1.6 });
      f.handle(0.06 * p, thr, { c: 'hl', axis: 'y', bounds: [0.06 * p, 0.06 * p, 0.05, 1], label: T('dose threshold', '露光量のしきい値'), onDrag: (x, y) => ctx.set('dose', clamp(Math.round(y * 100) / 100, 0.05, 1)) });
      L.setText(st.cap3, T(tx`The opening of the lens, seen along the beam. Each dot is a diffraction order \(m\) arriving at \(m\lambda/p+s\); only those inside the circle of radius \(\mathrm{NA}\) reach the wafer.${mode === 1 ? ' Each point of the lamp sends its own set; the orders are drawn on separate rows.' : mode === 2 ? ' The two poles of the lamp, drawn above and below the axis, each send their own set.' : ''}`, tx`レンズの開口をビームに沿って見たものです。点は \(m\lambda/p+s\) に届く回折次数 \(m\) で、半径 \(\mathrm{NA}\) の円の内側に入ったものだけがウエハーに届きます。${mode === 1 ? '光源の各点が、それぞれの組を送ります。次数ごとに行を分けて描いています。' : mode === 2 ? '光源の二つの極（軸の上と下に描いています）が、それぞれの組を送ります。' : ''}`));
      st.g3.replaceChildren();
      { const q = L.fig(st.g3, { x: [-2.6, 2.6], y: [-1.12, 1.12], equal: true, maxH: 230, axes: false, grid: false }), Ss = sourcePoints(mode), step = src.lambda / p / src.NA; q.circle(0, 0, 1, { c: 'c4', fill: 'c4', fo: 0.1, w: 1.8, layer: 'under' }); q.line([[-2.6, 0], [2.6, 0]], { c: 'muted', w: 0.8, dash: '2 4', layer: 'under' });
        Ss.forEach((s0, i) => { for (let m = -9; m <= 9; m++) { const x = m * step + s0, y = mode === 0 ? 0 : mode === 2 ? 0.25 - 0.5 * i : clamp(m, -3, 3) * 0.14, amp = Math.abs(coeff(m)); if (Math.abs(x) > 2.55 || amp < 1e-9) continue; const ok = Math.abs(x) <= 1 + 1e-12; q.dot(x, y, { c: ok ? (m === 0 ? 'c2' : 'c1') : 'muted', r: (Ss.length > 2 ? 2.2 : 3) + 4 * Math.sqrt(amp), hollow: !ok }); if (Ss.length < 3 && Math.abs(m) < 4) q.text(x, y, m === 0 ? '0' : (m > 0 ? '+' : '−') + Math.abs(m), { small: true, dy: y >= 0 ? -12 : 22 }); } });
        q.text(1.12, -0.86, tx`\(\mathrm{NA}=${src.NA}\)`, { small: true, anchor: 'start', dy: 8, c: 'c4' }); }
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c2', label: T('aerial image intensity', '空間像の強度') }, { kind: 'fill', c: 'ink', label: T('opaque lines of the mask', 'マスクの不透明な線') }, { c: 'hl', label: T('dose threshold', '露光量のしきい値') }, { kind: 'dot', c: 'c2', label: T('order 0', '0 次') }, { kind: 'dot', c: 'c1', label: T('other orders that pass', '通り抜けるほかの次数') }]);
      ctx.readout([
        { k: T(tx`half-pitch \(k_1=\tfrac{p}{2}\,\mathrm{NA}/\lambda\)`, tx`ハーフピッチの \(k_1=\tfrac{p}{2}\,\mathrm{NA}/\lambda\)`), v: fmt(k1(p / 2, src.lambda, src.NA), 3), tone: k1(p / 2, src.lambda, src.NA) < 0.25 ? 'warn' : undefined },
        { k: T('diffraction orders through the lens (average)', 'レンズを通る回折次数（平均）'), v: fmt(orders, 3) },
        { k: T(tx`smallest pitch with this illumination, \(\lambda/((1+\sigma)\mathrm{NA})\)`, tx`この照明での最小ピッチ \(\lambda/((1+\sigma)\mathrm{NA})\)`), v: tx`\(${fmt(minPitch(src.lambda, src.NA, mode), 3)}\ \mathrm{nm}\)` },
        { k: T('image contrast; prints?', '像のコントラスト、焼き付くか'), v: `${fmt(contrast, 3)}; ${prints ? T('yes', 'はい') : T('no', 'いいえ')}`, tone: prints ? 'good' : 'warn' },
      ], T('With a single order the image is uniform: a lens needs at least two orders to form fringes. That is the whole reason for shorter wavelengths, larger lenses, immersion in water and off-axis light, and why patterns finer than about 40 nm pitch need EUV or several exposures.', '次数が一つだけだと像は一様になります。縞を作るには少なくとも二つの次数がレンズを通らなければなりません。これが、より短い波長、より大きなレンズ、水への液浸、軸外し照明が必要な理由のすべてで、ピッチがおよそ 40 nm より細かいパターンに EUV か複数回の露光が必要な理由です。'));
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.98 : 0.84, maxH: 540, camera: [-7.6, -15.4, 8.2], target: [0.1, 0.1, 0.55], fov: 32, keyDir: [-0.5, -0.8, 1.2],
        label: T('3D wafer section with printed photoresist lines and the light that prints them. Drag to rotate.', '焼き付いたフォトレジストの線と、それを焼き付ける光を示した 3D のウエハー断面。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; const TH = S.THREE, X = 4.2, Y = 3.2;
          const slab = (z0, z1, c, o) => { const q = S.box([2 * X, 2 * Y, z1 - z0], [0, 0, (z0 + z1) / 2], { c, ...o }); q.receiveShadow = true; return q; };
          slab(-1.35, -0.42, '#5a6f93', { metal: 0.3, rough: 0.3, coat: 0.6 }); slab(-0.42, -0.14, '#33373f', { rough: 0.4, coat: 0.5 }); slab(-0.14, 0, '#8d86a6', { rough: 0.24, coat: 0.8 });
          st.resM = S.mat('#dd8a45', { rough: 0.3, coat: 0.55, coatRough: 0.2 }); st.res = new TH.Mesh(new TH.BufferGeometry(), st.resM); st.res.castShadow = st.res.receiveShadow = true; S.add(st.res);
          // the light: sheets standing in the beam, as dense as the image is bright at each place, fading in from above
          const cv = document.createElement('canvas'); cv.width = 512; cv.height = 64; st.cv = cv; st.tex = new TH.CanvasTexture(cv); st.tex.colorSpace = TH.SRGBColorSpace; st.sheets = [];
          for (let i = 0; i < 7; i++) { const mat = new TH.MeshBasicMaterial({ map: st.tex, transparent: true, opacity: i ? 0.17 : 0.62, depthWrite: false, side: TH.DoubleSide, toneMapped: false }), q = new TH.Mesh(new TH.PlaneGeometry(1, 1).rotateX(PI / 2), mat); q.position.y = -Y + (2 * Y * i) / 6.5 + 0.01; q.renderOrder = 7 - i; q.userData.noOcclude = true; S.add(q); st.sheets.push(q); }
          st.dim = S.lines([], { c: 'ink', opacity: 1, w: 2 }); st.lab = S.label('', [0, -Y, 0], { small: true, align: 'middle', dy: -5 });
          st.lp = [S.label(T('light', '光'), [0, 0, 0], { small: true, to: [0, 0, 0] }), S.label(T('resist left standing', '残ったレジスト'), [0, 0, 0], { small: true, to: [0, 0, 0], align: 'end' })];
          S.label(T('silicon wafer', 'シリコンウエハー'), [2.4, -Y, -2.3], { small: true, to: [2.1, -Y, -0.95] }); S.label(T('hard mask', 'ハードマスク'), [0, -Y, -2.45], { small: true, to: [-0.4, -Y, -0.29] });
        },
        update(S) {
          /* The patch holds an even number of periods, so it starts and ends in the middle of a bright fringe. Resist stands where
             the blurred dose stays under the threshold; its walls lean as the image is soft. */
          const TH = S.THREE, Y = 3.2, n = 2 * Math.max(1, Math.round(Math.min(8 * p, 260) / (2 * p))), span = n * p, sc = 8 / span, H = 30 * sc, NS = 400;
          const blurred = (x) => { let s = 0; for (const d of [-2, -1, 0, 1, 2]) s += img(x + d * 0.012 * p) * [1, 4, 6, 4, 1][d + 2]; return s / 16; }, one = Array.from({ length: 101 }, (_, i) => blurred((i / 100) * p)), at = (x) => { const u = (((x / p) % 1) + 1) % 1 * 100, i = Math.min(99, Math.floor(u)); return one[i] + (one[i + 1] - one[i]) * (u - i); };
          const hgt = (x) => { const q = at(x); return q < thr ? H * Math.min(1, (thr - q) / (0.08 * thr + 1e-9)) : 0; };
          const runs = []; let cur = null; for (let i = 0; i <= NS; i++) { const x = -span / 2 + (span * i) / NS, h = hgt(x); if (h > 1e-4) { if (!cur) runs.push((cur = [])); cur.push([x * sc, h]); } else cur = null; }
          const pos = [], nor = [], idx = [], quad = (a, b, y0, y1, na, nb = na) => { const k = pos.length / 3; pos.push(a[0], y0, a[1], b[0], y0, b[1], b[0], y1, b[1], a[0], y1, a[1]); nor.push(na[0], 0, na[1], nb[0], 0, nb[1], nb[0], 0, nb[1], na[0], 0, na[1]); idx.push(k, k + 1, k + 2, k, k + 2, k + 3); };
          for (const run of runs) {
            const q = [[run[0][0], 0], ...run, [run[run.length - 1][0], 0]], nn = q.slice(1).map((b, i) => { const a = q[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }), mx = (a, b) => { if (!b || a[0] * b[0] + a[1] * b[1] < 0.85) return a; const x = a[0] + b[0], z = a[1] + b[1], l = Math.hypot(x, z); return [x / l, z / l]; };
            for (let i = 0; i < nn.length; i++) quad(q[i], q[i + 1], -Y, Y, mx(nn[i], nn[i - 1]), mx(nn[i], nn[i + 1]));
            for (const s of [-1, 1]) for (let i = 1; i < q.length - 2; i++) { const k = pos.length / 3, a = q[i], b = q[i + 1]; pos.push(a[0], s * Y, 0, b[0], s * Y, 0, b[0], s * Y, b[1], a[0], s * Y, a[1]); for (let j = 0; j < 4; j++) nor.push(0, s, 0); idx.push(k, k + 1, k + 2, k, k + 2, k + 3); }
          }
          st.res.geometry.dispose(); const g = new TH.BufferGeometry(); g.setIndex(idx.length ? idx : [0, 0, 0]); g.setAttribute('position', new TH.Float32BufferAttribute(pos.length ? pos : [0, 0, 0], 3)); g.setAttribute('normal', new TH.Float32BufferAttribute(nor.length ? nor : [0, 0, 1], 3)); st.res.geometry = g; st.res.visible = runs.length > 0;
          const c = st.cv.getContext('2d'), im = c.createImageData(512, 64), tint = S.dark ? [170, 150, 255] : [108, 78, 214]; for (let i = 0; i < 512; i++) { const I = at(-span / 2 + (span * (i + 0.5)) / 512); for (let j = 0; j < 64; j++) { const k = 4 * (j * 512 + i), f = Math.min(1, j / 40); im.data[k] = tint[0]; im.data[k + 1] = tint[1]; im.data[k + 2] = tint[2]; im.data[k + 3] = 255 * clamp(I, 0, 1) * f * f * (3 - 2 * f); } } c.putImageData(im, 0, 0); st.tex.needsUpdate = true;
          const zt = Math.max(3, H + 1.3); for (const q of st.sheets) { q.scale.set(8, 1, zt); q.position.z = zt / 2 + 0.005; }
          const z = H + 0.3, a = (-p / 2) * sc, b = (p / 2) * sc; const yd = -Y - 0.06; st.dim.update([[[a, yd, z], [b, yd, z]], [[a, yd, z - 0.13], [a, yd, z + 0.13]], [[b, yd, z - 0.13], [b, yd, z + 0.13]]]); st.lab.set([0, -Y, z + 0.02], tx`\(p=${fmt(p, 3)}\ \mathrm{nm}\)`);
          st.lp[0].set([phone ? 3 : 4.6, -Y, zt + (phone ? 0.4 : -0.1)]); st.lp[0].point([(span / 2 - p) * sc, -Y, zt * 0.62]); const line = (-span / 2 + p / 2) * sc; st.lp[1].show(runs.length > 0); st.lp[1].set([-3.1, 0, Math.max(3.3, H + 1.6)]); st.lp[1].point([line, -0.6, H]);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const g = L.fig(st.v3, { x: [0, 4 * p], y: [0, 1], aspect: 0.3, maxH: 200, axes: false, grid: false });
          g.raster((x) => (img(x) < thr ? 1 : 0), { cmap: 'warm', res: 2 });
        },
      });
    },
  };
})();
