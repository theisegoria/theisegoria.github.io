'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * Jones calculus with the convention E(z, t) = Re[(Ex, Ey) exp(i(kz - wt))]. A retarder of retardance G (radians) with its
   * fast axis at angle phi from x is R(phi) diag(1, e^{iG}) R(-phi): the slow component lags by G. Stokes parameters
   * S1 = |Ex|^2 - |Ey|^2, S2 = 2 Re(Ex* Ey), S3 = 2 Im(Ex* Ey); S3 > 0 means the field turns from x towards y, anticlockwise
   * for an observer looking into the oncoming beam.
   * Uniaxial crystal: e-wave index 1/n^2 = cos^2(th)/no^2 + sin^2(th)/ne^2 for a wave normal at th to the optic axis; the ray
   * (energy) direction is normal to the index surface, tan(th_r) = (no/ne)^2 tan(th), walk-off rho = th_r - th.
   * Michelson: a spectrum of Gaussian lines in wavenumber s, I(D) = 1 + Re sum a_j exp(-2 pi^2 w_j^2 D^2) e^{2 pi i s_j D} / sum a_j
   * for path difference D, so the fringe visibility is the modulus of the normalized Fourier transform of the spectrum.
   */
  const C = { mul: (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], add: (a, b) => [a[0] + b[0], a[1] + b[1]], conj: (a) => [a[0], -a[1]], abs2: (a) => a[0] * a[0] + a[1] * a[1], exp: (t) => [Math.cos(t), Math.sin(t)], sc: (s, a) => [s * a[0], s * a[1]] };
  const mv = (M, E) => [C.add(C.mul(M[0][0], E[0]), C.mul(M[0][1], E[1])), C.add(C.mul(M[1][0], E[0]), C.mul(M[1][1], E[1]))];
  const mm = (A, B) => [[C.add(C.mul(A[0][0], B[0][0]), C.mul(A[0][1], B[1][0])), C.add(C.mul(A[0][0], B[0][1]), C.mul(A[0][1], B[1][1]))], [C.add(C.mul(A[1][0], B[0][0]), C.mul(A[1][1], B[1][0])), C.add(C.mul(A[1][0], B[0][1]), C.mul(A[1][1], B[1][1]))]];
  const linear = (th) => [[Math.cos(th), 0], [Math.sin(th), 0]];
  const rot = (a) => [[[Math.cos(a), 0], [-Math.sin(a), 0]], [[Math.sin(a), 0], [Math.cos(a), 0]]];
  function retarder(G, phi) { return mm(mm(rot(phi), [[[1, 0], [0, 0]], [[0, 0], C.exp(G)]]), rot(-phi)); }
  function polarizer(a) { const c = Math.cos(a), s = Math.sin(a); return [[[c * c, 0], [c * s, 0]], [[c * s, 0], [s * s, 0]]]; }
  function stokes(E) {
    const S0 = C.abs2(E[0]) + C.abs2(E[1]), S1 = C.abs2(E[0]) - C.abs2(E[1]), x = C.mul(C.conj(E[0]), E[1]), S2 = 2 * x[0], S3 = 2 * x[1];
    const psi = 0.5 * Math.atan2(S2, S1), chi = 0.5 * Math.asin(clamp(S3 / (S0 || 1), -1, 1));
    return { S0, S1, S2, S3, psi: psi < 0 ? psi + PI : psi, chi };
  }
  // the whole first experiment: polarizer at th, retarder (G in waves) at phi
  function bench(thDeg, Gw, phiDeg) {
    const Ein = linear(thDeg * DEG), M = retarder(TAU * Gw, phiDeg * DEG), E = mv(M, Ein), s = stokes(E);
    return { Ein, M, E, ...s, ratio: Math.tan(Math.abs(s.chi)) };
  }
  // field vector of a Jones vector at phase kz - wt = ph
  const field = (E, ph) => [E[0][0] * Math.cos(ph) - E[0][1] * Math.sin(ph), E[1][0] * Math.cos(ph) - E[1][1] * Math.sin(ph)];

  const CAL = { no: 1.6584, ne: 1.4864, lam: 0.5893 };
  function uniaxial(thDeg, no = CAL.no, ne = CAL.ne) {
    const th = thDeg * DEG, n = 1 / Math.sqrt((Math.cos(th) ** 2) / (no * no) + (Math.sin(th) ** 2) / (ne * ne));
    const thr = Math.atan2((no * no) * Math.sin(th) / (ne * ne), Math.cos(th)), rho = thr - th;
    return { n, thr, rho, rhoDeg: rho / DEG };
  }
  const walkMax = (no = CAL.no, ne = CAL.ne) => ({ th: Math.atan(ne / no), rho: Math.atan((no * no - ne * ne) / (2 * no * ne)) });
  function crystal(thDeg, dmm, rotDeg, alDeg) {
    const u = uniaxial(thDeg), s = dmm * Math.tan(u.rho), a = (alDeg - rotDeg) * DEG;
    return { ...u, s, Ie: Math.cos(a) ** 2, Io: Math.sin(a) ** 2 };
  }

  // sources for the Michelson: lines [wavelength um, relative strength, FWHM in nm], window for the path difference (um)
  const SRC = [
    { name: ['Helium-neon laser, 632.8 nm', 'ヘリウムネオンレーザー、632.8 nm'], lines: [[0.6328, 1, 2e-3]], W: 400, col: [1, 0.25, 0.2] },
    { name: ['Sodium lamp, D lines at 589.0 and 589.6 nm', 'ナトリウムランプ、589.0 nm と 589.6 nm の D 線'], lines: [[0.58900, 2, 5e-3], [0.58959, 1, 5e-3]], W: 1500, col: [1, 0.78, 0.25] },
    { name: ['Lamp behind a 10 nm green filter', '10 nm 幅の緑のフィルターを通したランプ'], lines: [[0.546, 1, 10]], W: 60, col: [0.35, 0.9, 0.4] },
    { name: ['White light, about 100 nm wide', '幅約 100 nm の白色光'], lines: [[0.56, 1, 100]], W: 8, col: [1, 1, 1] },
  ];
  const lineParams = (src) => src.lines.map(([lam, a, fw]) => { const sig = 1 / lam, dsig = (fw * 1e-3) / (lam * lam); return { sig, a, w: dsig / (2 * Math.sqrt(2 * Math.LN2)), Lc: 1 / dsig }; });
  function gamma(src, Dum) {          // complex degree of coherence at path difference D (um), normalized
    const P = lineParams(src), tot = P.reduce((s, p) => s + p.a, 0); let re = 0, im = 0;
    for (const p of P) { const g = p.a * Math.exp(-2 * PI * PI * p.w * p.w * Dum * Dum); re += g * Math.cos(TAU * p.sig * Dum); im += g * Math.sin(TAU * p.sig * Dum); }
    return [re / tot, im / tot];
  }
  const intensity = (src, Dum) => 1 + gamma(src, Dum)[0];
  const visibility = (src, Dum) => Math.hypot(...gamma(src, Dum));
  // the same intensity by brute force: a sum over many monochromatic components drawn from the spectrum
  function intensitySum(src, Dum, n = 4000) {
    const P = lineParams(src), tot = P.reduce((s, p) => s + p.a, 0); let I = 0, W = 0;
    for (const p of P) for (let i = 0; i < n; i++) { const x = -6 + (12 * (i + 0.5)) / n, wgt = (p.a / tot) * Math.exp(-x * x / 2); I += wgt * (1 + Math.cos(TAU * (p.sig + x * p.w) * Dum)); W += wgt; }
    return I / W;
  }
  const M = { C, mv, mm, linear, rot, retarder, polarizer, stokes, bench, field, CAL, uniaxial, walkMax, crystal, SRC, lineParams, gamma, intensity, visibility, intensitySum };
  (window.LabModels = window.LabModels || {})['polarization-coherence'] = M;

  /* ================= 1. Jones calculus on an optical bench (3D) ================= */
  // the transverse plane as seen looking into the beam: x to the right, y up
  function drawEllipse(f, B, o = {}) {
    const a = 1;
    f.seg([-1.25, 0], [1.25, 0], { c: 'muted', w: 1, op: 0.5, layer: 'under' }); f.seg([0, -1.25], [0, 1.25], { c: 'muted', w: 1, op: 0.5, layer: 'under' });
    f.text(1.22, 0, tx`\(x\)`, { small: true, dy: 14, c: 'muted', layer: 'main' }); f.text(0, 1.22, tx`\(y\)`, { small: true, dx: 10, c: 'muted', layer: 'main' });
    const th = o.th * DEG, ph = o.phi * DEG;
    f.seg([-a * Math.cos(th), -a * Math.sin(th)], [a * Math.cos(th), a * Math.sin(th)], { c: 'c1', w: 2, dash: '5 4' });
    f.seg([-1.15 * Math.cos(ph), -1.15 * Math.sin(ph)], [1.15 * Math.cos(ph), 1.15 * Math.sin(ph)], { c: 'hl', w: 3, op: 0.85 });
    f.text(1.15 * Math.cos(ph), 1.15 * Math.sin(ph), T('fast', '進相'), { small: true, dx: 6, dy: -6, layer: 'main' });
    const pts = L.sample(0, TAU, 160, (p) => field(B.E, -p));
    f.poly(pts, { c: 'c2', w: 2.6, fo: 0.1 });
    // direction of rotation: an arrow along the ellipse in the sense of increasing time
    if (Math.abs(B.chi) > 0.02) { const p0 = field(B.E, -0.6), p1 = field(B.E, -0.75); f.arrow(p0, p1, { c: 'c2', w: 2.6 }); }
    const ps = B.psi, ax = Math.cos(B.chi), bx = Math.sin(Math.abs(B.chi));
    f.seg([0, 0], [ax * Math.cos(ps), ax * Math.sin(ps)], { c: 'ink', w: 1.3 });
    if (bx > 0.03) f.seg([0, 0], [-bx * Math.sin(ps), bx * Math.cos(ps)], { c: 'ink', w: 1.3 });
  }
  D['jones-waveplate'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, B = bench(v.th, v.G, v.phi); st.B = B; st.v = v;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      L.setText(st.cap1, T(tx`A laser, a linear polarizer and a wave plate on an optical rail. The blue curve is the electric field after the polarizer at one instant, the orange curve the field after the plate; the gold ellipse on the card is the path the field vector traces there. Drag the gold knob on either mount to turn the polarizer or the plate.`, tx`光学レールの上のレーザー、直線偏光子、波長板です。青い曲線はある瞬間の偏光子のあとの電場、オレンジの曲線は波長板のあとの電場で、カード上の金色の楕円は、そこで電場ベクトルが描く軌跡です。どちらかのマウントの金色のつまみをドラッグすると、偏光子や波長板が回ります。`));
      L.setText(st.cap2, T(tx`The output seen looking into the beam: the dashed line is the input polarization, the gold bar the plate's fast axis, the orange ellipse the output with its sense of rotation, at azimuth \(\psi\) and ellipticity angle \(\chi\).`, tx`ビームを正面から見た出力です。破線が入力の偏光、金色の棒が波長板の進相軸、オレンジの楕円が回転の向きを含めた出力で、方位角は \(\psi\)、楕円率角は \(\chi\) です。`));
      L.setText(st.cap3, T(tx`The normalized Stokes parameters of the output as the plate turns through half a revolution, for this input and retardance. The gold line is the plate's present angle.`, tx`この入力と位相差のまま、波長板を半回転させたときの出力の規格化ストークスパラメータです。金色の線が、いまの波長板の角度です。`));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      drawEllipse(L.fig(st.g2, { x: [-1.3, 1.3], y: [-1.3, 1.3], equal: true, axes: false, grid: false, maxH: 250 }), B, v);
      const g = L.fig(st.g3, { x: [0, 180], y: [-1.1, 1.1], aspect: 0.55, maxH: 220, xlabel: T(tx`fast-axis angle \(\varphi\) (°)`, tx`進相軸の角度 \(\varphi\)（°）`), ylabel: tx`\(S_i/S_0\)`, ticksX: [[0, '0'], [45, '45'], [90, '90'], [135, '135'], [180, '180']] });
      const curve = (k) => L.sample(0, 180, 181, (p) => { const b = bench(v.th, v.G, p); return [p, [b.S1, b.S2, b.S3][k] / b.S0]; });
      g.hline(0, { c: 'muted', w: 1 });
      ['c1', 'c3', 'c2'].forEach((c, k) => g.line(curve(k), { c, w: 2.2 }));
      g.vline(v.phi, { c: 'hl', w: 2 });
      [B.S1, B.S2, B.S3].forEach((s, k) => g.dot(v.phi, s / B.S0, { c: ['c1', 'c3', 'c2'][k], r: 4.5 }));
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: tx`\(S_1\)` }, { c: 'c3', label: tx`\(S_2\)` }, { c: 'c2', label: tx`\(S_3\)` }, { c: 'hl', label: T('plate angle', '波長板の角度') }]);
      const cx = (z) => { const re = Math.abs(z[0]) < 5e-4 ? 0 : z[0], im = Math.abs(z[1]) < 5e-4 ? 0 : z[1]; return im === 0 ? fmt(re, 3) : re === 0 ? `${fmt(im, 3)}i` : `${fmt(re, 3)}${im < 0 ? '-' : '+'}${fmt(Math.abs(im), 3)}i`; };
      const sense = Math.abs(B.S3) < 1e-3 ? T('linear', '直線偏光') : B.S3 > 0 ? T('anticlockwise, looking into the beam', 'ビームを正面から見て反時計回り') : T('clockwise, looking into the beam', 'ビームを正面から見て時計回り');
      ctx.readout([
        { k: T(tx`output Jones vector \(\mathbf E\)`, tx`出力のジョーンズベクトル \(\mathbf E\)`), v: tx`\(\begin{pmatrix}${cx(B.E[0])}\\ ${cx(B.E[1])}\end{pmatrix}\)` },
        { k: T(tx`azimuth \(\psi\), ellipticity angle \(\chi\)`, tx`方位角 \(\psi\)、楕円率角 \(\chi\)`), v: tx`\(${fmt(B.psi / DEG, 1)}^\circ,\ ${fmt(B.chi / DEG, 1)}^\circ\)`, tone: 'key' },
        { k: T(tx`axis ratio \(b/a=\tan|\chi|\)`, tx`軸比 \(b/a=\tan|\chi|\)`), v: fmt(B.ratio, 3) },
        { k: T(tx`Stokes \(S_1,S_2,S_3\)`, tx`ストークス \(S_1,S_2,S_3\)`), v: tx`\(${fmt(B.S1, 3)},\ ${fmt(B.S2, 3)},\ ${fmt(B.S3, 3)}\)` },
        { k: T('sense of rotation', '回転の向き'), v: sense },
      ], Math.abs(Math.abs(B.S3) - 1) < 2e-3
        ? T('Circular: a quarter-wave plate with its axes at 45° to the input splits it into two equal components a quarter period apart.', '円偏光です。入力に対して軸が 45° の 4 分の 1 波長板は、入力を 4 分の 1 周期ずれた等しい 2 成分に分けます。')
        : Math.abs(v.G - 0.5) < 1e-6 ? T(tx`A half-wave plate keeps light linear and reflects its direction in the fast axis: the output azimuth is \(2\varphi-\theta\).`, tx`2 分の 1 波長板は光を直線偏光のまま保ち、その向きを進相軸について折り返します。出力の方位角は \(2\varphi-\theta\) です。`)
          : T(tx`The plate never changes the intensity, only how it is shared between the two axes and their relative phase: \(S_1^2+S_2^2+S_3^2=S_0^2\) throughout.`, tx`波長板は強度を変えず、2 つの軸への配分とその相対位相だけを変えます。\(S_1^2+S_2^2+S_3^2=S_0^2\) は常に成り立ちます。`));
      const XP = -2.3, XW = 0, XS = 4.2, R = 0.72, A = 0.55, K = TAU / 1.15;
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.9 : 0.72, maxH: 520, camera: (ctx.host.clientWidth || 900) < 560 ? [-3.6, -13.4, 4.9] : [-3.0, -10.6, 3.9], target: [-0.3, 0, -0.45], fov: 32,
        label: T('3D optical bench with a laser, a polarizer and a wave plate; the electric field drawn along the beam. Drag the gold knobs to turn the polarizer and the plate.', 'レーザー、偏光子、波長板を載せた 3D の光学台で、ビームに沿って電場を描いています。金色のつまみをドラッグすると偏光子と波長板が回ります。'),
        init(S) {
          st.flat = false; const TH = S.THREE;
          const alu = S.mat('#2d3238', { metal: 0.85, rough: 0.38 }), black = S.mat('#1c1e21', { metal: 0.3, rough: 0.55, coat: 0.3 }), steel = S.mat('#b9bec4', { metal: 0.95, rough: 0.22 });
          const rail = new TH.Mesh(new TH.BoxGeometry(9.6, 0.5, 0.22), alu); rail.position.set(0.2, 0, -1.62); S.add(rail);
          const post = (x, h) => { const m = new TH.Mesh(new TH.CylinderGeometry(0.07, 0.07, h, 20).rotateX(PI / 2), steel); m.position.set(x, 0, -1.5 + h / 2); S.add(m); const b = new TH.Mesh(new TH.BoxGeometry(0.5, 0.56, 0.12), alu); b.position.set(x, 0, -1.46); S.add(b); };
          // laser head
          const head = new TH.Mesh(new TH.CylinderGeometry(0.32, 0.32, 1.5, 40).rotateZ(PI / 2), S.mat('#3a3f46', { metal: 0.7, rough: 0.3 })); head.position.set(-3.9, 0, 0); S.add(head);
          const cap = new TH.Mesh(new TH.CylinderGeometry(0.16, 0.2, 0.18, 32).rotateZ(PI / 2), steel); cap.position.set(-3.08, 0, 0); S.add(cap);
          post(-3.9, 1.2);
          // rotation mounts: a black ring with a graduated face, the optic inside it
          const mount = (x) => { const g = new TH.Group(); g.position.x = x; const ring = new TH.Mesh(new TH.TorusGeometry(R + 0.08, 0.08, 16, 72).rotateY(PI / 2), black); g.add(ring); S.add(g); post(x, 0.75); return g; };
          mount(XP); mount(XW);
          const polM = S.mat('#3b4048', { rough: 0.25, coat: 0.9, opacity: 0.62 }), plateM = S.mat('#dfe9ef', { rough: 0.05, coat: 1, opacity: 0.32 });
          const disc = (x, mat, th) => { const m = new TH.Mesh(new TH.CylinderGeometry(R, R, th, 64).rotateZ(PI / 2), mat); m.position.x = x; S.add(m); return m; };
          disc(XP, polM, 0.03); disc(XW, plateM, 0.08);
          // engraved axis lines that turn with the optic
          st.polAxis = new TH.Group(); st.polAxis.position.x = XP; S.add(st.polAxis);
          st.plateAxis = new TH.Group(); st.plateAxis.position.x = XW; S.add(st.plateAxis);
          const bar = (grp, c) => { const m = new TH.Mesh(new TH.BoxGeometry(0.05, 2 * R, 0.025), S.mat(c, { rough: 0.4 })); m.position.x = -0.03; grp.add(m); const m2 = m.clone(); m2.position.x = 0.03; grp.add(m2); };
          bar(st.polAxis, 'c1'); bar(st.plateAxis, 'hl');
          // the card at the end
          const card = new TH.Mesh(new TH.BoxGeometry(0.04, 1.7, 1.7), S.mat('#f3f1ea', { rough: 0.85, coat: 0 })); card.position.set(XS + 0.03, 0, 0); S.add(card); post(XS, 0.65);
          st.trace = S.tube([[XS - 0.02, 0, 0], [XS - 0.02, 0, 0.01]], { c: 'hl', r: 0.022, closed: true, glow: 0.4 });
          // the beam core and the fields
          S.lines([[[-3.0, 0, 0], [XS, 0, 0]]], { c: '#ff3b2f', w: 2.2, opacity: 0.9 });
          st.fin = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'c1', r: 0.022 }); st.fout = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'c2', r: 0.024 });
          st.spk = S.lines([], { c: 'c2', w: 1.4, opacity: 0.7 }); st.spkIn = S.lines([], { c: 'c1', w: 1.4, opacity: 0.7 });
          st.ph = 0;
          const angleOf = (p) => { let a = Math.atan2(p.z, p.y) / DEG; a = ((a % 180) + 180) % 180; return Math.round(a); };
          st.hP = S.handle([XP, R + 0.12, 0], { c: 'c1', r: 0.09, plane: [[1, 0, 0], [XP, 0, 0]], label: T('polarizer', '偏光子'), onDrag: (p) => { const a = angleOf(p); ctx.set('th', a); return [XP, (R + 0.12) * Math.cos(a * DEG), (R + 0.12) * Math.sin(a * DEG)]; } });
          st.hW = S.handle([XW, R + 0.12, 0], { c: 'hl', r: 0.09, plane: [[1, 0, 0], [XW, 0, 0]], label: T('wave plate', '波長板'), onDrag: (p) => { const a = angleOf(p); ctx.set('phi', a); return [XW, (R + 0.12) * Math.cos(a * DEG), (R + 0.12) * Math.sin(a * DEG)]; } });
          const draw = () => {
            const B2 = st.B, ph = st.ph, pin = [], pout = [], sIn = [], sOut = [];
            for (let i = 0; i <= 120; i++) { const x = XP + 0.03 + ((XW - 0.06 - XP) * i) / 120, e = field(B2.Ein, K * x - ph); pin.push([x, A * e[0], A * e[1]]); if (i % 6 === 0) sIn.push([[x, 0, 0], [x, A * e[0], A * e[1]]]); }
            for (let i = 0; i <= 180; i++) { const x = XW + 0.06 + ((XS - 0.12 - XW) * i) / 180, e = field(B2.E, K * x - ph); pout.push([x, A * e[0], A * e[1]]); if (i % 6 === 0) sOut.push([[x, 0, 0], [x, A * e[0], A * e[1]]]); }
            st.fin.update(pin); st.fout.update(pout); st.spk.update(sOut); st.spkIn.update(sIn);
          };
          st.draw = draw;
          S.animate((dt) => { if (S.reduced()) return false; st.ph += Math.min(dt, 0.05) * 1.6; draw(); return true; });
        },
        update(S) {
          const B2 = st.B, vv = st.v;
          st.polAxis.rotation.x = vv.th * DEG; st.plateAxis.rotation.x = vv.phi * DEG;
          st.hP.at([XP, (R + 0.12) * Math.cos(vv.th * DEG), (R + 0.12) * Math.sin(vv.th * DEG)]); st.hW.at([XW, (R + 0.12) * Math.cos(vv.phi * DEG), (R + 0.12) * Math.sin(vv.phi * DEG)]);
          const tr = L.sample(0, TAU, 96, (p) => { const e = field(B2.E, p); return [XS - 0.02, 0.62 * e[0], 0.62 * e[1]]; }); tr.pop();
          st.trace.update(tr); st.draw(); S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f2 = L.fig(st.v3, { x: [-1.3, 1.3], y: [-1.3, 1.3], equal: true, axes: false, grid: false, maxH: 340 });
          drawEllipse(f2, B, v);
          f2.handle(1.15 * Math.cos(v.phi * DEG), 1.15 * Math.sin(v.phi * DEG), { c: 'hl', label: T('fast axis', '進相軸'), onDrag: (x, y) => { let a = Math.atan2(y, x) / DEG; a = ((a % 180) + 180) % 180; ctx.set('phi', Math.round(a)); } });
        },
      });
    },
  };

  /* ================= 2. birefringence: a calcite block splitting a beam (3D) ================= */
  // the index surfaces in the principal plane: wave normal straight down, optic axis at th from it
  function drawIndex(f, thDeg, o = {}) {
    const { no, ne } = CAL, th = thDeg * DEG, u = uniaxial(thDeg);
    // frame: the wave normal k points down (-y); the optic axis c makes angle th with it, leaning right
    const cA = [Math.sin(th), -Math.cos(th)], cP = [Math.cos(th), Math.sin(th)];
    f.poly(L.sample(0, TAU, 160, (a) => [no * Math.cos(a), no * Math.sin(a)]), { c: 'c1', w: 2, fo: 0.04 });
    f.poly(L.sample(0, TAU, 200, (a) => { const p = no * Math.cos(a), q = ne * Math.sin(a); return [p * cA[0] + q * cP[0], p * cA[1] + q * cP[1]]; }), { c: 'c2', w: 2.2, fo: 0.06 });
    f.seg([-1.9 * cA[0], -1.9 * cA[1]], [1.9 * cA[0], 1.9 * cA[1]], { c: 'muted', w: 1.4, dash: '6 4' });
    
    f.arrow([0, -0.55], [0, -u.n], { c: 'ink', w: 2.2 }); f.text(0, -u.n + 0.25, tx`\(\mathbf k\)`, { small: true, dx: -10, layer: 'main' });
    const P = [0, -u.n], thr = u.thr;
    // ray direction: angle th_r from the optic axis, on the far side of k from it
    const r = [-(Math.sin(thr - th)), -Math.cos(thr - th)];
    f.arrow(P, [P[0] + 0.36 * r[0], P[1] + 0.36 * r[1]], { c: 'hl', w: 2.6 }); f.text(P[0] + 0.36 * r[0], P[1] + 0.36 * r[1], T('e ray', '異常光線'), { small: true, anchor: 'end', dx: -6, layer: 'main' });
    f.seg(P, [P[0], P[1] - 0.36], { c: 'ink', w: 1.2, dash: '4 3' }); f.text(P[0] + 0.04, P[1] - 0.24, tx`\(\rho\)`, { small: true, anchor: 'start', layer: 'main' });
    f.dot(P[0], P[1], { c: 'c2', r: 4 }); f.dot(0, -no, { c: 'c1', r: 4 });
    if (o.handle) f.handle(1.3 * cA[0], 1.3 * cA[1], { c: 'muted', label: T('optic axis', '光学軸'), bounds: [0, 2, -2, 0.3], onDrag: o.handle });
  }
  D['calcite-walkoff'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, X = crystal(v.th, v.d, v.rot, v.al); st.X = X; st.v = v;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      L.setText(st.cap1, T(tx`A polarized laser beam falls straight down through a polished calcite block onto a sheet of paper. The dashed lines inside the block run along its optic axis. The ordinary ray (blue) goes straight through; the extraordinary ray (orange) leans away from the axis and lands beside it. Drag the gold knob on the block to turn the block about the beam, and the knob on the polarizer to turn the polarization.`, tx`偏光したレーザー光が、磨いた方解石のブロックを真下に通って紙の上に落ちます。ブロックの中の破線は光学軸の向きです。常光線（青）はまっすぐ通り抜け、異常光線（オレンジ）は軸から離れる向きに傾いて、その横に届きます。ブロックの金色のつまみをドラッグするとブロックがビームのまわりに回り、偏光子のつまみで偏光の向きが変わります。`));
      L.setText(st.cap2, T(tx`Index surfaces in the plane of the beam and the axis. The ordinary wave sees \(n_o\) in every direction (blue circle); the extraordinary wave sees an index between \(n_e\) and \(n_o\) (orange ellipse). Energy flows along the normal to the surface, so for the same wave normal \(\mathbf k\) the e ray (gold) is tilted by the walk-off angle \(\rho\). Drag the axis.`, tx`ビームと軸を含む面での屈折率面です。常光は、どの向きでも \(n_o\) を感じます（青い円）。異常光は \(n_e\) と \(n_o\) の間の屈折率を感じます（オレンジの楕円）。エネルギーは面の法線の向きに流れるので、同じ波面法線 \(\mathbf k\) でも、異常光線（金色）はウォークオフ角 \(\rho\) だけ傾きます。軸をドラッグしてください。`));
      L.setText(st.cap3, T(tx`Walk-off angle against the angle between the optic axis and the beam. It vanishes along and across the axis and peaks near \(42^\circ\). A natural cleavage rhomb sends light in at \(44.6^\circ\).`, tx`光学軸とビームのなす角に対するウォークオフ角です。軸に平行なときと垂直なときに 0 になり、\(42^\circ\) 付近で最大になります。天然のへき開面の菱面体では、光は \(44.6^\circ\) で入ります。`));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const f = L.fig(st.g2, { x: [-0.95, 1.5], y: [-2.0, -0.55], equal: true, axes: false, grid: false, maxH: 250 });
      drawIndex(f, v.th, { handle: (x, y) => { const a = Math.atan2(x, -y) / DEG; ctx.set('th', clamp(Math.round(a * 10) / 10, 0, 90)); } });
      const g = L.fig(st.g3, { x: [0, 90], y: [0, 7], aspect: 0.55, maxH: 210, xlabel: T(tx`axis angle \(\theta\) (°)`, tx`軸の角度 \(\theta\)（°）`), ylabel: tx`\(\rho\) (°)`, ticksX: [[0, '0'], [30, '30'], [45, '45'], [60, '60'], [90, '90']] });
      g.line(L.sample(0, 90, 181, (t) => [t, uniaxial(t).rhoDeg]), { c: 'c2', w: 2.4 }); g.vline(44.6, { c: 'muted', dash: '4 4' }); g.dot(v.th, X.rhoDeg, { c: 'hl', r: 5.5 });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T(tx`ordinary, \(n_o=1.658\)`, tx`常光、\(n_o=1.658\)`) }, { c: 'c2', label: T(tx`extraordinary, \(n_e=1.486\) across the axis`, tx`異常光、軸に垂直で \(n_e=1.486\)`) }, { c: 'hl', label: T('e ray direction; present angle', '異常光線の向き、いまの角度') }]);
      ctx.readout([
        { k: T(tx`e-wave index \(n(\theta)\)`, tx`異常光の屈折率 \(n(\theta)\)`), v: fmt(X.n, 4) },
        { k: T(tx`walk-off \(\rho\)`, tx`ウォークオフ \(\rho\)`), v: tx`\(${fmt(X.rhoDeg, 2)}^\circ\)`, tone: 'key' },
        { k: T(tx`spot separation \(d\tan\rho\)`, tx`スポットの間隔 \(d\tan\rho\)`), v: tx`\(${fmt(X.s, 2)}\ \mathrm{mm}\)` },
        { k: T(tx`intensities \(I_o\), \(I_e\)`, tx`強度 \(I_o\)、\(I_e\)`), v: tx`\(${fmt(X.Io, 3)},\ ${fmt(X.Ie, 3)}\)` },
      ], v.th < 0.05 || v.th > 89.95
        ? T('Along or across the axis there is no walk-off: both waves travel straight on. Across the axis they still travel at different speeds, which is how a wave plate is made.', '軸に平行または垂直なときはウォークオフはなく、どちらの波もまっすぐ進みます。軸に垂直なときも 2 つの波の速さは違い、波長板はそれを利用して作られます。')
        : T(tx`The two spots are polarized at right angles: the e spot along the plane of the axis, the o spot across it, so their brightnesses follow Malus's law, \(I_e=\cos^2(\alpha-\beta)\).`, tx`2 つのスポットは互いに直交する偏光をもちます。異常光のスポットは軸を含む面の向き、常光のスポットはそれに垂直な向きで、明るさはマリュスの法則 \(I_e=\cos^2(\alpha-\beta)\) に従います。`));
      const SC = 1 / 12, W = 20 * SC;
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 1.0 : 0.8, maxH: 540, camera: [3.4, -5.9, 5.4], target: [0, 0, 1.25], fov: 30,
        label: T('3D calcite block on paper with a laser beam splitting into two. Drag the gold knob to turn the block, the blue one to turn the polarizer.', '紙の上の方解石ブロックとレーザー光が 2 つに分かれる様子の 3D 図。金色のつまみでブロックを、青いつまみで偏光子を回せます。'),
        init(S) {
          st.flat = false; const TH = S.THREE;
          const paper = new TH.Mesh(new TH.BoxGeometry(5.4, 4.4, 0.02), S.mat('#f4f1e8', { rough: 0.9, coat: 0 })); paper.position.set(0, 0, -0.011); S.add(paper);
          // printed millimetre grid on the paper for scale
          const segs = []; for (let i = -12; i <= 12; i++) { const t = i * 10 * SC / 2; segs.push([[t, -2.1, 0.001], [t, 2.1, 0.001]]); if (Math.abs(t) < 2.1) segs.push([[-2.6, t, 0.001], [2.6, t, 0.001]]); }
          S.lines(segs, { c: '#8fb3c9', w: 1, opacity: 0.55 });
          st.blk = new TH.Group(); S.add(st.blk);
          st.blkMesh = new TH.Mesh(new TH.BoxGeometry(W, W, 1), S.mat('#f2f4f0', { rough: 0.12, coat: 0.2, opacity: 0.2 })); st.blk.add(st.blkMesh);
          st.blkEdge = new TH.LineSegments(new TH.EdgesGeometry(new TH.BoxGeometry(W, W, 1)), new TH.LineBasicMaterial({ color: S.colour('ink'), transparent: true, opacity: 0.45 })); st.blk.add(st.blkEdge);
          st.axes = S.fatLines('muted', 0.75, 1.3); st.blk.add(st.axes);
          st.hB = S.handle([W / 2 + 0.15, 0, 0.5], { c: 'hl', r: 0.08, plane: [[0, 0, 1], [0, 0, 0.5]], label: T('turn the block', 'ブロックを回す'), onDrag: (p) => { let a = Math.atan2(p.y, p.x) / DEG; a = ((a % 360) + 360) % 360; ctx.set('rot', Math.round(a)); const r = W / 2 + 0.15, hz = st.v.d * SC / 2; return [r * Math.cos(a * DEG), r * Math.sin(a * DEG), hz]; } });
          // polarizer above the block
          const ZP = 3.0; st.ZP = ZP;
          const ring = new TH.Mesh(new TH.TorusGeometry(0.62, 0.06, 14, 64), S.mat('#1c1e21', { metal: 0.3, rough: 0.55 })); ring.position.z = ZP; S.add(ring);
          const film = new TH.Mesh(new TH.CircleGeometry(0.6, 64), S.mat('#3b4048', { rough: 0.25, coat: 0.9, opacity: 0.6 })); film.position.z = ZP; S.add(film);
          st.polBar = new TH.Mesh(new TH.BoxGeometry(1.16, 0.04, 0.02), S.mat('c1', { rough: 0.4 })); st.polBar.position.z = ZP + 0.012; S.add(st.polBar);
          st.hP = S.handle([0.72, 0, ZP], { c: 'c1', r: 0.07, plane: [[0, 0, 1], [0, 0, ZP]], label: T('polarizer', '偏光子'), onDrag: (p) => { let a = Math.atan2(p.y, p.x) / DEG; a = ((a % 180) + 180) % 180; ctx.set('al', Math.round(a)); return [0.72 * Math.cos(a * DEG), 0.72 * Math.sin(a * DEG), ZP]; } });
          const head = new TH.Mesh(new TH.CylinderGeometry(0.22, 0.22, 1.0, 36).rotateX(PI / 2), S.mat('#3a3f46', { metal: 0.7, rough: 0.3 })); head.position.z = ZP + 1.25; S.add(head);
          st.beamIn = S.tube([[0, 0, ZP + 0.75], [0, 0, 1]], { c: '#ff3b2f', r: 0.018, glow: 0.8 });
          st.rayO = S.tube([[0, 0, 1], [0, 0, 0]], { c: 'c1', r: 0.022, glow: 0.9 }); st.rayE = S.tube([[0, 0, 1], [0, 0, 0]], { c: 'c2', r: 0.022, glow: 0.9 });
          st.spotO = S.disc([0, 0, 0.003], [0, 0, 1], 0.06, { c: 'c1', opacity: 1, glow: 0.8 }); st.spotE = S.disc([0, 0, 0.003], [0, 0, 1], 0.06, { c: 'c2', opacity: 1, glow: 0.8 });
          st.lO = S.label(T('o', '常'), [0, 0, 0], { small: true, c: 'c1' }); st.lE = S.label(T('e', '異'), [0, 0, 0], { small: true, c: 'c2' });
        },
        update(S) {
          const X2 = st.X, vv = st.v, h = vv.d * SC, b = vv.rot * DEG, th = vv.th * DEG, s = X2.s * SC;
          st.blkMesh.scale.z = h; st.blkMesh.position.z = h / 2; st.blkEdge.scale.z = h; st.blkEdge.position.z = h / 2;
          st.blk.rotation.z = b;
          // optic axis lines in the block frame: direction (sin th, 0, -cos th), clipped to the block
          const segs = [], dx = Math.sin(th), dz = -Math.cos(th);
          for (let i = -3; i <= 3; i++) for (const yy of [-W / 4, W / 4]) {
            const x0 = (i * W) / 7, z0 = h / 2; let t0 = -9, t1 = 9;
            const clip = (p, d, lo, hi) => { if (Math.abs(d) < 1e-9) return p >= lo && p <= hi; let a = (lo - p) / d, c = (hi - p) / d; if (a > c) [a, c] = [c, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, c); return true; };
            if (clip(x0, dx, -W / 2, W / 2) && clip(z0, dz, 0, h) && t1 > t0) for (let k = 0; k < 6; k++) { const a = t0 + ((t1 - t0) * (2 * k)) / 12, c = t0 + ((t1 - t0) * (2 * k + 1)) / 12; segs.push(x0 + a * dx, yy, z0 + a * dz, x0 + c * dx, yy, z0 + c * dz); }
          }
          st.axes.seg(segs);
          st.hB.at([(W / 2 + 0.15) * Math.cos(b), (W / 2 + 0.15) * Math.sin(b), h / 2]); st.hB.setPlane([0, 0, 1], [0, 0, h / 2]);
          const a = vv.al * DEG; st.polBar.rotation.z = a; st.hP.at([0.72 * Math.cos(a), 0.72 * Math.sin(a), st.ZP]);
          const ex = -s * Math.cos(b), ey = -s * Math.sin(b);
          st.beamIn.update([[0, 0, st.ZP + 0.75], [0, 0, h]]);
          st.rayO.update([[0, 0, h], [0, 0, 0.004]]); st.rayE.update([[0, 0, h], [ex, ey, 0.004]]);
          st.spotO.position.set(0, 0, 0.004); st.spotE.position.set(ex, ey, 0.004);
          const rO = 0.015 + 0.055 * Math.sqrt(X2.Io), rE = 0.015 + 0.055 * Math.sqrt(X2.Ie);
          st.spotO.scale.setScalar(rO / 0.06); st.spotE.scale.setScalar(rE / 0.06);
          st.rayO.visible = X2.Io > 0.004; st.rayE.visible = X2.Ie > 0.004;
          st.lO.set([0.12 * Math.cos(b + PI / 2), 0.12 * Math.sin(b + PI / 2), 0]); st.lE.set([ex - 0.12 * Math.cos(b + PI / 2), ey - 0.12 * Math.sin(b + PI / 2), 0]);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f2 = L.fig(st.v3, { x: [-0.3, 0.3], y: [-0.3, 0.3], equal: true, axes: false, grid: false, maxH: 320 });
          const b = v.rot * DEG, s = X.s / 10;
          f2.circle(0, 0, 0.03 * Math.sqrt(X.Io) + 0.004, { c: 'c1', fill: 'c1', fo: 0.8 }); f2.circle(-s * Math.cos(b), -s * Math.sin(b), 0.03 * Math.sqrt(X.Ie) + 0.004, { c: 'c2', fill: 'c2', fo: 0.8 });
          f2.handle(0.22 * Math.cos(b), 0.22 * Math.sin(b), { c: 'hl', label: T('turn the block', 'ブロックを回す'), onDrag: (x, y) => { let a = Math.atan2(y, x) / DEG; a = ((a % 360) + 360) % 360; ctx.set('rot', Math.round(a)); } });
        },
      });
    },
  };

  /* ================= 3. Michelson interferometer: visibility and coherence length ================= */
  D['michelson-coherence'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const k = clamp(Math.round(v.src), 0, SRC.length - 1), src = SRC[k], Wd = src.W, D0 = v.pos * Wd, P = lineParams(src);
      const V0 = visibility(src, D0), I0 = intensity(src, D0), Lc = P[0].Lc;
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`The interferometer from above (not to scale). The beam splitter sends half the light to the fixed mirror and half to the movable one; the two return and overlap at the eye. Drag the movable mirror: moving it by \(d\) changes the path difference by \(\Delta=2d\). Below, the circular fringes seen in the eyepiece, where rays at angle \(\vartheta\) have path difference \(\Delta\cos\vartheta\).`, tx`上から見た干渉計です（縮尺は正確ではありません）。ビームスプリッターは光の半分を固定鏡へ、半分を可動鏡へ送り、2 つは戻ってきて目のところで重なります。可動鏡をドラッグしてください。鏡を \(d\) 動かすと、光路差は \(\Delta=2d\) だけ変わります。下は接眼鏡で見える同心円状の干渉縞で、角度 \(\vartheta\) の光線の光路差は \(\Delta\cos\vartheta\) です。`));
      const f = L.fig(c1, { x: [-2.4, 3.2], y: [-2.1, 2.3], equal: true, axes: false, grid: false, maxH: 300 });
      const m2 = 2.0 + 0.6 * v.pos, beam = (a, b) => f.seg(a, b, { c: 'c2', w: 3, op: 0.75 });
      f.rect(-2.35, -0.22, 0.5, 0.44, { c: 'ink', fill: 'muted', fo: 0.5 }); f.text(-2.1, 0.45, T('source', '光源'), { small: true, layer: 'main' });
      beam([-1.85, 0], [m2, 0]); beam([0, 0], [0, 1.85]); beam([0, 0], [0, -1.6]);
      f.seg([-0.32, -0.32], [0.32, 0.32], { c: 'c1', w: 5 }); f.text(0.36, -0.36, T('beam splitter', 'ビームスプリッター'), { small: true, anchor: 'start', layer: 'main' });
      f.seg([-0.4, 1.9], [0.4, 1.9], { c: 'ink', w: 6 }); f.text(0.5, 1.95, T('fixed mirror', '固定鏡'), { small: true, anchor: 'start', layer: 'main' });
      f.seg([m2 + 0.05, -0.4], [m2 + 0.05, 0.4], { c: 'ink', w: 6 }); f.text(m2, 0.62, T('movable mirror', '可動鏡'), { small: true, layer: 'main' });
      f.seg([1.4, -0.75], [2.6, -0.75], { c: 'muted', w: 1 }); f.vline(2.0, { c: 'muted', dash: '3 4', op: 0.5 });
      f.text(2.0, -1.12, tx`\(d=${fmt(D0 / 2, Math.abs(D0) < 20 ? 2 : 1)}\ \mu\mathrm{m}\)`, { small: true, layer: 'main' });
      f.circle(0, -1.85, 0.2, { c: 'ink', fill: 'plate', w: 1.5 }); f.text(0.3, -1.85, T('eye', '目'), { small: true, anchor: 'start', layer: 'main' });
      f.handle(m2 + 0.05, 0, { c: 'hl', axis: 'x', bounds: [1.4, 2.6, 0, 0], label: T('movable mirror', '可動鏡'), onDrag: (x) => ctx.set('pos', clamp(Math.round(((x - 0.05 - 2.0) / 0.6) * 1000) / 1000, -1, 1)) });
      // the eyepiece view: circular fringes, colour of the source
      const e = L.fig(c1, { x: [-1, 1], y: [-1, 1], equal: true, axes: false, grid: false, maxH: 210 }), TM = 0.1;
      const [cr, cg, cb] = src.col;
      e.raster((x, y) => { const r = Math.hypot(x, y); if (r > 1) return [0, 0, 0]; const I = 0.5 * intensity(src, D0 * Math.cos(r * TM)); return [Math.round(255 * cr * I), Math.round(255 * cg * I), Math.round(255 * cb * I)]; }, { res: 3 });
      e.circle(0, 0, 1, { c: 'ink', w: 1.5 });
      L.h('p', 'lab-cap', c2, T(tx`The detector signal at the center of the field against path difference over the whole scan. Fringes are far too close to draw one by one here; the band between \(1\pm V\) shows how deep they are. Play scans the mirror; the gold line is where it is now.`, tx`走査全体にわたる、視野の中心での検出器の信号を光路差に対して描いています。ここでは縞が細かすぎて 1 本ずつは描けないので、\(1\pm V\) の間の帯で縞の深さを示します。再生すると鏡が走査され、金色の線がいまの位置です。`));
      const g = L.fig(c2, { x: [-Wd, Wd], y: [0, 2.05], aspect: 0.5, maxH: 220, xlabel: T(tx`path difference \(\Delta\) (\(\mu\)m)`, tx`光路差 \(\Delta\)（\(\mu\)m）`), ylabel: tx`\(I/\bar I\)` });
      const N = 400, env = L.seq(N + 1, (i) => { const x = -Wd + (2 * Wd * i) / N; return [x, visibility(src, x)]; });
      const fine = (x0, x1, n) => L.sample(x0, x1, n, (x) => [x, intensity(src, x)]);
      const resolvable = Wd * 2 / P[0].sig < 600;
      if (resolvable) g.line(fine(-Wd, Wd, 1600), { c: 'c1', w: 1.4 });
      else g.poly([...env.map(([x, V]) => [x, 1 + V]), ...env.slice().reverse().map(([x, V]) => [x, 1 - V])], { c: 'c1', w: 0.8, fo: 0.35 });
      g.line(env.map(([x, V]) => [x, 1 + V]), { c: 'c2', w: 2 }); g.line(env.map(([x, V]) => [x, 1 - V]), { c: 'c2', w: 2 });
      L.h('p', 'lab-cap', c2, T(tx`A close-up of a few micrometers of path difference around the mirror's position, where the individual fringes show.`, tx`鏡の位置のまわり数マイクロメートルの光路差を拡大したもので、1 本 1 本の縞が見えます。`));
      const half = Math.min(Wd, 4), zx0 = clamp(D0 - half, -Wd, Wd - 2 * half), h = L.fig(c2, { x: [zx0, zx0 + 2 * half], y: [0, 2.05], aspect: 0.42, maxH: 180, xlabel: tx`\(\Delta\) (\(\mu\)m)`, ylabel: tx`\(I/\bar I\)` });
      h.line(fine(zx0, zx0 + 2 * half, 500), { c: 'c1', w: 2 });
      h.line(L.sample(zx0, zx0 + 2 * half, 60, (x) => [x, 1 + visibility(src, x)]), { c: 'c2', w: 1.6, dash: '5 4' }); h.line(L.sample(zx0, zx0 + 2 * half, 60, (x) => [x, 1 - visibility(src, x)]), { c: 'c2', w: 1.6, dash: '5 4' });
      h.vline(D0, { c: 'hl', w: 2 }); h.dot(D0, I0, { c: 'hl', r: 5 });
      L.legend(ctx.host, [{ c: 'c1', label: T('detector signal', '検出器の信号') }, { c: 'c2', label: T(tx`envelope \(1\pm V(\Delta)\)`, tx`包絡線 \(1\pm V(\Delta)\)`) }, { c: 'hl', label: T('mirror position', '鏡の位置') }]);
      const beat = P.length > 1 ? 1 / Math.abs(P[0].sig - P[1].sig) : null;
      ctx.readout([
        { k: T('source', '光源'), v: T(...src.name) },
        { k: T(tx`path difference \(\Delta\)`, tx`光路差 \(\Delta\)`), v: tx`\(${fmt(D0, Math.abs(D0) < 20 ? 2 : 1)}\ \mu\mathrm{m}\)` },
        { k: T(tx`visibility \(V=|\gamma(\Delta)|\)`, tx`可視度 \(V=|\gamma(\Delta)|\)`), v: fmt(V0, 3), tone: 'key' },
        { k: P.length > 1 ? T(tx`beat period \(1/(\sigma_1-\sigma_2)\)`, tx`うなりの周期 \(1/(\sigma_1-\sigma_2)\)`) : T(tx`coherence length \(\lambda^2/\Delta\lambda\)`, tx`コヒーレンス長 \(\lambda^2/\Delta\lambda\)`), v: P.length > 1 ? tx`\(${fmt(beat, 0)}\ \mu\mathrm{m}\)` : Lc > 1e4 ? tx`\(${fmt(Lc / 1e3, 0)}\ \mathrm{mm}\)` : tx`\(${fmt(Lc, 1)}\ \mu\mathrm{m}\)` },
      ], k === 1
        ? T(tx`The two D lines make two fringe patterns whose spacings differ by one part in a thousand. Every \(${fmt(beat, 0)}\ \mu\mathrm{m}\) of path the bright fringes of one fall on the dark fringes of the other; because \(D_2\) is twice as bright, the fringes fade to a third, not to nothing.`, tx`2 本の D 線は、間隔が 1000 分の 1 だけ違う 2 組の縞を作ります。光路差 \(${fmt(beat, 0)}\ \mu\mathrm{m}\) ごとに、一方の明線が他方の暗線に重なります。\(D_2\) 線が 2 倍明るいので、縞は 0 まで消えず、3 分の 1 まで薄くなります。`)
        : T(tx`The visibility is the Fourier transform of the spectrum (the Wiener–Khinchin theorem): a spectrum \(\Delta\lambda\) wide keeps fringes only over a path difference of about \(\lambda^2/\Delta\lambda\).`, tx`可視度はスペクトルのフーリエ変換です（ウィーナー・ヒンチンの定理）。幅 \(\Delta\lambda\) のスペクトルでは、縞は光路差およそ \(\lambda^2/\Delta\lambda\) の範囲にしか残りません。`));
      // Play: scan the mirror from one end to the other; the static frame is the finished scan
      const DUR = 8;
      ctx.state.anim = L.animator(ctx.host, (dt, t, lab) => {
        g.clear('over'); const u = clamp(t / DUR, 0, 1), x = -Wd + 2 * Wd * u;
        if (u < 1) { g.rect(x, 0, Wd - x, 2.05, { c: 'plate', fill: 'plate', fo: 0.85, nostroke: true, layer: 'over' }); g.vline(x, { c: 'hl', w: 2, layer: 'over' }); }
        else { g.vline(D0, { c: 'hl', w: 2, layer: 'over' }); g.dot(D0, I0, { c: 'hl', r: 5, layer: 'over' }); }
        lab.textContent = u < 1 ? T(`scanning: ${fmt(x, 1)} µm`, `走査中：${fmt(x, 1)} µm`) : '';
        return u < 1;
      }, { autoplay: false, once: true, initialT: DUR, duration: DUR, playLabel: T('Scan the mirror', '鏡を走査') });
    },
  };
})();
