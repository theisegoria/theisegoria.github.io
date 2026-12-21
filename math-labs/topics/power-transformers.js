'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * A 1 MVA, 11 kV / 415 V, Dyn11 three-limb distribution transformer, 50 Hz: HV delta 780 turns with taps of
   * 2.5 percent, LV star 17 turns, limb cross-section 0.040 m^2. Limb fluxes Phi_m cos(theta - 120k), yoke fluxes from
   * flux continuity, ampere-turn balance. Three-phase line losses 3 I^2 R. Core steel: anhysteretic curve
   * H_an(B) = k1 B + k2 sinh(B/beta), a hysteresis field Hc(Bp) cos(wt) with Hc = Hc0 Bp^0.6 (Steinmetz exponent 1.6)
   * and the classical eddy-current field sigma d^2 (dB/dt)/12 of a thin lamination.
   */
  const TX = { S: 1e6, V1: 11000, V2: 415, f: 50, N1: 780, N2: 17, A: 0.040, tapStep: 0.025, lpath: 2.4 };
  const turns1 = (tap) => TX.N1 * (1 + TX.tapStep * tap);
  function trafo(theta, tap = 0, load = 1, V1 = TX.V1) {
    const N1 = turns1(tap), vt = V1 / N1, Phim = (Math.SQRT2 * vt) / (TAU * TX.f), Bp = Phim / TX.A;
    const th = theta * DEG, phi = [0, 1, 2].map((k) => Phim * Math.cos(th - (k * TAU) / 3));
    const V2ph = vt * TX.N2, V2l = Math.sqrt(3) * V2ph;
    const I1l = (load * TX.S) / (Math.sqrt(3) * V1), I1w = I1l / Math.sqrt(3), I2 = (I1w * N1) / TX.N2;
    return { N1, vt, Phim, Bp, phi, sum: phi[0] + phi[1] + phi[2], yokeL: phi[0], yokeR: -phi[2], V2ph, V2l, I1l, I1w, I2, AT1: N1 * I1w, AT2: TX.N2 * I2, ratio: V1 / V2l };
  }
  const KV = [11, 33, 66, 132, 220, 330, 500];
  const LINE = { r: 0.035, pf: 0.95, Imax: 1800 };              // ohm per km per phase (twin bundle), power factor, thermal rating (A)
  function line(PMW, kV, km) {
    const P = PMW * 1e6, V = kV * 1e3, R = LINE.r * km, I = P / (Math.sqrt(3) * V * LINE.pf), loss = 3 * I * I * R;
    return { I, R, loss, frac: loss / P, delivered: P - loss };
  }
  const STEEL = { k1: 15, beta: 0.0434, Hc0: 11.7, sigma: 1 / 0.48e-6, rho: 7650 };
  STEEL.k2 = (1000 - STEEL.k1 * 1.9) / Math.sinh(1.9 / STEEL.beta);
  const Han = (B) => STEEL.k1 * B + STEEL.k2 * Math.sinh(B / STEEL.beta);
  const Hc = (Bp) => STEEL.Hc0 * Math.pow(Bp, 0.6);
  function core(Bp, f, tmm) {
    const d = tmm * 1e-3, w = TAU * f, He = (STEEL.sigma * d * d * Bp * w) / 12, Hq = Hc(Bp) + He;
    const H = (wt) => Han(Bp * Math.sin(wt)) + Hq * Math.cos(wt), B = (wt) => Bp * Math.sin(wt);
    const Ph = (f * PI * Hc(Bp) * Bp) / STEEL.rho, Pe = (PI * PI * STEEL.sigma * d * d * f * f * Bp * Bp) / (6 * STEEL.rho);
    const n = 720, iOf = (wt) => (H(wt) * TX.lpath) / TX.N1;
    let ip = 0, s2 = 0; const c = [0, 0, 0, 0], s = [0, 0, 0, 0];
    for (let k = 0; k < n; k++) { const wt = (k / n) * TAU, i = iOf(wt); ip = Math.max(ip, Math.abs(i)); s2 += i * i; for (const h of [1, 3]) { c[h] += i * Math.cos(h * wt); s[h] += i * Math.sin(h * wt); } }
    const a1 = (2 / n) * Math.hypot(c[1], s[1]), a3 = (2 / n) * Math.hypot(c[3], s[3]);
    return { H, B, Hq, He, Hcv: Hc(Bp), Ph, Pe, Pt: Ph + Pe, ipk: ip, irms: Math.sqrt(s2 / n), h3: a3 / a1, iOf, Hpk: Han(Bp) };
  }
  const M = { TX, turns1, trafo, KV, LINE, line, STEEL, Han, Hc, core };
  (window.LabModels = window.LabModels || {})['power-transformers'] = M;

  /* ================= 1. the three-limb transformer (3D) ================= */
  const LX = [-1.25, 0, 1.25], ZW = [0.3, 2.1], YH = 0.36, WHEEL = { c: [2.5, -0.2, 1.2], r: 0.55 }, PCOL = ['c1', 'c2', 'c3'];
  const STEPS = [[0.36, 0.14], [0.3, 0.26], [0.2, 0.34]];          // stepped core section: width across, depth
  const fluxLen = (x, Phim) => (0.85 * x) / Phim;
  function buildTransformer(S, st) {
    const TH = S.THREE, g = new TH.Group(); S.add(g);
    const coreM = S.mat('#8a9197', { metal: 0.75, rough: 0.4, coat: 0.15 }), cuM = S.mat('#c27b45', { metal: 0.95, rough: 0.26 }), hvM = S.mat('#a86a3c', { metal: 0.55, rough: 0.45, coat: 0.2 });
    const clampM = S.mat('#39414a', { rough: 0.5, coat: 0.35 }), porc = S.mat('#7b3a22', { rough: 0.25, coat: 0.8 }), steelM = S.mat('#b8bec5', { metal: 0.9, rough: 0.3 });
    const box = (sx, sy, sz, x, y, z, m) => { const b = new TH.Mesh(new TH.BoxGeometry(sx, sy, sz), m); b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true; g.add(b); return b; };
    // core: three stepped limbs and two stepped yokes
    for (const x of LX) for (const [w, d] of STEPS) box(w, d, ZW[1] - ZW[0], x, 0, (ZW[0] + ZW[1]) / 2, coreM);
    for (const zc of [ZW[0] - YH / 2, ZW[1] + YH / 2]) for (const [w, d] of STEPS) box(2.5 + 0.36, d, w, 0, 0, zc, coreM);
    // windings: low-voltage foil inside, high-voltage disc coils outside, a quarter cut away towards the viewer
    const ring = (r0, r1, z0, z1, m) => { const geo = new TH.LatheGeometry([[r0, z0], [r1, z0], [r1, z1], [r0, z1], [r0, z0]].map(([r, z]) => new TH.Vector2(r, z)), 48, 72 * DEG, 270 * DEG).rotateX(PI / 2); m.side = TH.DoubleSide; const mesh = new TH.Mesh(geo, m); mesh.castShadow = true; mesh.receiveShadow = true; return mesh; };
    for (const x of LX) {
      const lv = ring(0.22, 0.3, 0.38, 2.02, cuM); lv.position.x = x; g.add(lv);
      for (let i = 0; i < 16; i++) { const z0 = 0.4 + i * 0.1; const d = ring(0.36, 0.54, z0, z0 + 0.075, hvM); d.position.x = x; g.add(d); }
      // spacer sticks between low- and high-voltage windings
      for (const a of [110, 160, 210, 260, 310]) box(0.04, 0.04, 1.64, x + 0.33 * Math.sin(a * DEG), -0.33 * Math.cos(a * DEG), 1.2, S.mat('#d8c9a3', { rough: 0.8 }));
      // high-voltage bushing with sheds, and a low-voltage busbar
      const bx = new TH.Group(); bx.position.set(x, 0.12, ZW[1] + YH + 0.1); g.add(bx);
      const cyl = (r0, r1, h, z, m) => { const c = new TH.Mesh(new TH.CylinderGeometry(r0, r1, h, 28).rotateX(PI / 2), m); c.position.z = z; c.castShadow = true; bx.add(c); };
      cyl(0.07, 0.07, 0.6, 0.3, porc); for (let k = 0; k < 5; k++) cyl(0.12, 0.12, 0.03, 0.1 + k * 0.1, porc); cyl(0.025, 0.025, 0.15, 0.66, steelM);
      box(0.08, 0.02, 0.95, x + 0.28, 0.36, 2.45, cuM);
    }
    // clamps along the yokes and skids under the core
    for (const zc of [ZW[0] - YH / 2, ZW[1] + YH / 2]) for (const y of [-0.21, 0.21]) box(3.0, 0.06, 0.4, 0, y, zc, clampM);
    for (const x of [-1.0, 1.0]) box(0.16, 1.0, 0.14, x, 0, ZW[0] - YH - 0.07, clampM);
    // flux arrows in the limbs and yokes
    st.limbA = PCOL.map((c) => S.arrow([0, 0, 0], [0, 0, 0.5], { c, r: 0.045, glow: 0.4 }));
    st.yokeA = [0, 1, 2, 3].map(() => S.arrow([0, 0, 0], [0.4, 0, 0], { c: 'c4', r: 0.035, glow: 0.3 }));
    // the phase wheel: a dial whose three phasors project onto the vertical as the three limb fluxes
    const W = WHEEL, dial = new TH.Mesh(new TH.CylinderGeometry(W.r + 0.05, W.r + 0.05, 0.03, 64), S.mat('#e8e6df', { rough: 0.5 })); dial.position.set(W.c[0], W.c[1] + 0.04, W.c[2]); dial.castShadow = true; g.add(dial);
    S.tube(L.seq(97, (i) => [W.c[0] + W.r * Math.sin((i / 96) * TAU), W.c[1] - 0.01, W.c[2] + W.r * Math.cos((i / 96) * TAU)]), { r: 0.012, c: 'muted' });
    box(0.06, 0.06, W.c[2] - (ZW[0] - YH), W.c[0], W.c[1] + 0.08, (W.c[2] + ZW[0] - YH) / 2, steelM);
    st.phasors = PCOL.map((c) => S.arrow(W.c, [0, 0, W.r], { c, r: 0.03 }));
    st.h = S.handle([W.c[0], W.c[1] - 0.06, W.c[2] + W.r], { c: 'hl', r: 0.08, plane: [[0, 1, 0], [0, W.c[1] - 0.06, 0]], label: T('turn', '回す'), onDrag: (q) => {
      let a = Math.atan2(q.x - W.c[0], q.z - W.c[2]) / DEG; a = ((Math.round(a) % 360) + 360) % 360; st.ctx.set('theta', a);
      return [W.c[0] + W.r * Math.sin(a * DEG), W.c[1] - 0.06, W.c[2] + W.r * Math.cos(a * DEG)];
    } });
    const lab = (s, p) => S.label(s, p, { small: true });
    lab(T('high-voltage winding', '高圧巻線'), [-1.95, -0.3, 1.25]); lab(T('core limb', '鉄心の脚'), [0.05, -0.5, 0.15]); lab(T('yoke', '継鉄'), [-0.62, -0.45, 2.62]); lab(T('phase wheel', '位相の輪'), [W.c[0], W.c[1], W.c[2] - W.r - 0.3]);
    S.settle(3000);
  }
  function placeTransformer(S, st, E, theta) {
    const W = WHEEL;
    E.phi.forEach((ph, k) => {
      const len = fluxLen(ph, E.Phim0), a = st.limbA[k];
      a.visible = Math.abs(len) > 0.04; a.set([LX[k], -0.3, 1.2 - len / 2], [0, 0, len]);
      const th = (theta - 120 * k) * DEG; st.phasors[k].set(W.c, [W.r * Math.sin(th), 0, W.r * Math.cos(th)]);
    });
    const yk = [[-0.625, ZW[1] + YH / 2, E.yokeL], [0.625, ZW[1] + YH / 2, E.yokeR], [-0.625, ZW[0] - YH / 2, -E.yokeL], [0.625, ZW[0] - YH / 2, -E.yokeR]];
    yk.forEach(([x, z, fl], i) => { const len = 0.6 * fluxLen(fl, E.Phim0), a = st.yokeA[i]; a.visible = Math.abs(len) > 0.04; a.set([x - len / 2, -0.36, z], [len, 0, 0]); });
    st.h.at([W.c[0] + W.r * Math.sin(theta * DEG), W.c[1] - 0.06, W.c[2] + W.r * Math.cos(theta * DEG)]);
    S.invalidate();
  }
  D['pt-three-limb'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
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
      const th = v.theta, E = trafo(th, Math.round(v.tap), v.load); E.Phim0 = trafo(0, 0, 1).Phim;
      L.setText(st.cap1, T(tx`A 1 MVA, 11 kV to 415 V distribution transformer lifted out of its tank, with a quarter of each winding cut away to show the stepped core limb inside. The colored arrows in the limbs are the three fluxes and the violet ones the flux in the yokes. Drag the gold point round the phase wheel: each phasor's height on the wheel is its limb's flux.`, tx`タンクから持ち上げた 1 MVA、11 kV から 415 V への配電用変圧器で、各巻線の 4 分の 1 を切り取り、中の階段状の鉄心の脚を見せています。脚の中の色の付いた矢印が 3 つの磁束、紫の矢印が継鉄の中の磁束です。位相の輪の上で金色の点をドラッグしてください。輪の上での各フェーザーの高さが、その脚の磁束です。`));
      L.setText(st.cap2, T(tx`The three flux phasors, \(120^\circ\) apart. Their vertical components are the instantaneous limb fluxes and always add to zero. Drag the gold tip to turn them.`, tx`\(120^\circ\) ずつ離れた 3 つの磁束のフェーザーです。縦の成分が各瞬間の脚の磁束で、和は常に 0 です。金色の先端をドラッグすると回ります。`));
      L.setText(st.cap3, T(tx`Limb fluxes over one cycle, in milliwebers. The dashed line is their sum, zero at every instant.`, tx`1 周期にわたる脚の磁束（ミリウェーバー）です。破線はその和で、どの瞬間にも 0 です。`));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const f = L.fig(st.g2, { x: [-1.3, 1.75], y: [-1.25, 1.25], equal: true, axes: false, grid: false, maxH: 280 });
      f.circle(0, 0, 1, { c: 'muted', w: 1, fo: 0 }); f.seg([1.45, -1.1], [1.45, 1.1], { c: 'muted', w: 1 });
      E.phi.forEach((ph, k) => { const a = (th - 120 * k) * DEG, tip = [Math.sin(a), Math.cos(a)]; f.arrow([0, 0], tip, { c: PCOL[k], w: 2.6 }); f.seg(tip, [1.45, tip[1]], { c: PCOL[k], w: 1, dash: '3 3' }); f.dot(1.45, tip[1], { c: PCOL[k], r: 4.5 }); f.text(tip[0] * 1.14, tip[1] * 1.14, ['A', 'B', 'C'][k], { small: true, c: PCOL[k], layer: 'main' }); });
      f.handle(Math.sin(th * DEG), Math.cos(th * DEG), { c: 'hl', label: T('phase angle', '位相角'), onDrag: (x, y) => ctx.set('theta', ((Math.round(Math.atan2(x, y) / DEG) % 360) + 360) % 360) });
      const mWb = 1000 * E.Phim, ym = Math.max(70, mWb * 1.15);
      const g = L.fig(st.g3, { x: [0, 360], y: [-ym, ym], aspect: 0.62, maxH: 280, xlabel: T(tx`\(\omega t\) (°)`, tx`\(\omega t\)（°）`), ylabel: tx`\(\Phi\) (mWb)`, ticksX: [[0, '0'], [90, '90'], [180, '180'], [270, '270'], [360, '360']] });
      for (let k = 0; k < 3; k++) g.line(L.sample(0, 360, 181, (x) => [x, mWb * Math.cos((x - 120 * k) * DEG)]), { c: PCOL[k], w: 2.2 });
      g.hline(0, { c: 'ink', w: 1.4, dash: '5 4' }); g.vline(th, { c: 'hl', w: 1.2, dash: '3 3' });
      E.phi.forEach((ph, k) => g.dot(th, 1000 * ph, { c: PCOL[k], r: 5 }));
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('phase A limb', 'A 相の脚') }, { c: 'c2', label: T('phase B limb', 'B 相の脚') }, { c: 'c3', label: T('phase C limb', 'C 相の脚') }, { c: 'c4', label: T('yoke flux', '継鉄の磁束') }, { c: 'ink', dash: true, label: T('sum of the three', '3 つの和') }]);
      const kA = (x) => fmt(1000 * x, 1);
      ctx.readout([
        { k: T(tx`limb fluxes \(\Phi_A,\Phi_B,\Phi_C\)`, tx`脚の磁束 \(\Phi_A,\Phi_B,\Phi_C\)`), v: tx`\(${kA(E.phi[0])},\ ${kA(E.phi[1])},\ ${kA(E.phi[2])}\ \mathrm{mWb}\)` },
        { k: T('their sum', 'その和'), v: tx`\(${fmt(Math.abs(E.sum) < 1e-12 ? 0 : 1000 * E.sum, 3)}\ \mathrm{mWb}\)`, tone: 'good' },
        { k: T(tx`peak flux, flux density \(B_p\)`, tx`最大磁束、磁束密度 \(B_p\)`), v: tx`\(${fmt(mWb, 1)}\ \mathrm{mWb},\ ${fmt(E.Bp, 2)}\ \mathrm{T}\)` },
        { k: T(tx`turns \(N_1/N_2\), output voltage`, tx`巻数 \(N_1/N_2\)、出力電圧`), v: tx`\(${fmt(E.N1, 1)}/17,\ ${fmt(E.V2l, 1)}\ \mathrm{V}\)`, tone: 'key' },
        { k: T('winding currents HV, LV', '巻線の電流 高圧、低圧'), v: tx`\(${fmt(E.I1w, 1)},\ ${fmt(E.I2, 0)}\ \mathrm{A}\)` },
        { k: T(tx`ampere-turns \(N_1I_1=N_2I_2\)`, tx`アンペア回数 \(N_1I_1=N_2I_2\)`), v: tx`\(${fmt(E.AT1, 0)}\)` },
      ], Math.round(v.tap) !== 0
        ? T(tx`The tap changes the high-voltage turns by ${fmt(2.5 * Math.round(v.tap), 1)} percent. With fewer turns each turn carries more volts, the core flux rises, and so does the output; more turns do the opposite. Utilities set taps to hold the street voltage near 415 V.`, tx`タップは高圧巻線の巻数を ${fmt(2.5 * Math.round(v.tap), 1)} パーセント変えます。巻数が少ないと 1 回あたりの電圧が上がり、鉄心の磁束も出力も上がります。巻数が多いと逆になります。電力会社はタップを設定して、街路の電圧を 415 V 近くに保ちます。`)
        : T('Whatever flux rises in one limb returns through the other two: the three always add to zero, so the yokes need only carry it sideways and no return limb is needed.', 'ある脚を上る磁束は、残り 2 本の脚を通って戻ります。3 つの和は常に 0 なので、継鉄は磁束を横に運ぶだけでよく、帰り道の脚は要りません。'));
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.85 : 0.52, maxH: 560, camera: (ctx.host.clientWidth || 900) < 560 ? [4.4, -9.6, 4.4] : [3.6, -7.4, 3.6], target: [0.55, 0, 1.25], fov: 32,
        label: T('3D model of a three-phase core-type transformer with its windings cut away. Drag to rotate; drag the gold point on the phase wheel to advance the cycle.', '巻線を切り取った三相内鉄形変圧器の 3D 模型。ドラッグで回転でき、位相の輪の金色の点をドラッグすると周期が進みます。'),
        init(S) { st.flat = false; buildTransformer(S, st); },
        update(S) { placeTransformer(S, st, E, th); },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f2 = L.fig(st.v3, { x: [-1.9, 1.9], y: [-0.3, 2.8], equal: true, axes: false, grid: false, maxH: 320 });
          f2.rect(-1.43, ZW[0] - YH, 2.86, YH, { c: 'muted', fill: 'muted', fo: 0.35 }); f2.rect(-1.43, ZW[1], 2.86, YH, { c: 'muted', fill: 'muted', fo: 0.35 });
          LX.forEach((x, k) => { f2.rect(x - 0.18, ZW[0], 0.36, ZW[1] - ZW[0], { c: 'muted', fill: 'muted', fo: 0.35 }); f2.rect(x - 0.54, 0.4, 0.18, 1.6, { c: 'c2', fill: 'c2', fo: 0.2 }); f2.rect(x + 0.36, 0.4, 0.18, 1.6, { c: 'c2', fill: 'c2', fo: 0.2 }); const len = fluxLen(E.phi[k], E.Phim0); if (Math.abs(len) > 0.04) f2.arrow([x, 1.2 - len / 2], [x, 1.2 + len / 2], { c: PCOL[k], w: 3 }); });
        },
      });
    },
  };

  /* ================= 2. transmission at high voltage ================= */
  const STN = [80, 230];
  const COAST = [[560, 420], [585, 360], [570, 300], [610, 250], [640, 170], [620, 110], [655, 40], [650, 0], [720, 0], [720, 420]];
  D['pt-transmission'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const kv = KV[Math.round(v.kv)], P = v.P, d = v.d, R = line(P, kv, d), frac = R.frac;
      if (st.ang === undefined) st.ang = -0.12;
      const town = [STN[0] + d * Math.cos(st.ang), STN[1] + d * Math.sin(st.ang)];
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`A schematic map: a power station on the left sends power to a town along a three-phase line, through a step-up transformer at the station and a step-down transformer at the town. The moving dots are drawn closer together the larger the current; the line glows warmer as more of the power turns into heat. Drag the town to change the distance.`, tx`模式的な地図です。左の発電所が、発電所の昇圧変圧器と町の降圧変圧器を通して、三相の送電線で町に電力を送ります。動く点は、電流が大きいほど間隔を詰めて描いています。電力が熱に変わる割合が大きいほど、送電線は暖色に光ります。町をドラッグすると距離が変わります。`));
      const f = L.fig(c1, { x: [0, 720], y: [0, 420], equal: true, axes: false, grid: false, maxH: 400 });
      f.poly(COAST, { c: 'c1', fo: 0.14, w: 1, op: 0.5, layer: 'under' });
      f.line([[180, 420], [230, 340], [215, 260], [260, 190], [250, 110], [300, 0]], { c: 'c1', w: 1.4, op: 0.45, layer: 'under' });
      for (const [x, y] of [[360, 330], [420, 300], [470, 350], [330, 120], [390, 90], [450, 140]]) f.poly([[x - 24, y - 12], [x, y + 16], [x + 24, y - 12]], { c: 'muted', fo: 0.12, w: 1, op: 0.5, layer: 'under' });
      f.seg([30, 30], [130, 30], { c: 'ink', w: 2 }); f.text(80, 30, '100 km', { small: true, dy: -8, layer: 'main' });
      const ux = (town[0] - STN[0]) / d, uy = (town[1] - STN[1]) / d;
      f.line([STN, town], { c: 'muted', w: 6, op: 0.35 });
      f.line([STN, town], { c: frac > 0.1 ? 'c2' : frac > 0.03 ? 'hl' : 'c1', w: 2.6 });
      for (let s = 25; s < d - 10; s += 25) { const x = STN[0] + ux * s, y = STN[1] + uy * s; f.seg([x - 5 * uy, y + 5 * ux], [x + 5 * uy, y - 5 * ux], { c: 'ink', w: 1.4 }); }
      f.rect(STN[0] - 42, STN[1] - 18, 30, 36, { c: 'ink', fill: 'plate', w: 1.4 }); f.rect(STN[0] - 36, STN[1] + 18, 6, 18, { c: 'ink', fill: 'muted', w: 1 });
      f.circle(STN[0] - 2, STN[1], 8, { c: 'ink', w: 1.4, fo: 0 }); f.circle(STN[0] + 6, STN[1], 8, { c: 'ink', w: 1.4, fo: 0 });
      f.text(STN[0] - 46, STN[1] - 18, T(tx`21 kV to ${kv} kV`, tx`21 kV から ${kv} kV`), { small: true, anchor: 'start', dy: 16, layer: 'main' });
      f.circle(town[0] - 6, town[1], 8, { c: 'ink', w: 1.4, fo: 0 }); f.circle(town[0] + 2, town[1], 8, { c: 'ink', w: 1.4, fo: 0 });
      for (let i = 0; i < 6; i++) f.rect(town[0] + 16 + (i % 3) * 12, town[1] - 14 + Math.floor(i / 3) * 14, 9, 10, { c: 'ink', fill: 'muted', fo: 0.4, w: 1 });
      f.text(town[0], town[1] + 10, T('town', '町'), { small: true, dy: -14, layer: 'main' });
      f.handle(town[0], town[1], { c: 'hl', bounds: [100, 640, 20, 400], label: T('town', '町'), onDrag: (x, y) => { st.ang = Math.atan2(y - STN[1], x - STN[0]); ctx.set('d', clamp(Math.round(Math.hypot(x - STN[0], y - STN[1]) / 10) * 10, 20, 600)); } });
      L.h('p', 'lab-cap', c2, T(tx`Fraction of the power lost as heat against the line voltage, on logarithmic scales: a line of slope \(-2\). The standard voltages are marked; left of the dashed line the current would exceed the conductor's thermal rating.`, tx`送電線の電圧に対する、熱として失われる電力の割合を両対数目盛で描くと、傾き \(-2\) の直線になります。標準の電圧に印を付けています。破線より左では、電流が導体の熱的な定格を超えます。`));
      const g = L.fig(c2, { x: [Math.log10(8), Math.log10(700)], y: [-1.5, 3], aspect: 0.62, maxH: 270, xlabel: T(tx`line voltage \(V_L\) (kV)`, tx`線間電圧 \(V_L\)（kV）`), ylabel: T('loss (%)', '損失（%）'), ticksX: [[1, '10'], [Math.log10(33), '33'], [Math.log10(132), '132'], [Math.log10(330), '330'], [Math.log10(500), '500']], ticksY: [[-1, '0.1'], [0, '1'], [1, '10'], [2, '100'], [3, '1000']] });
      g.rect(Math.log10(8), 2, 2, 1, { c: 'c2', fill: 'c2', fo: 0.1, nostroke: true, layer: 'under' }); g.text(Math.log10(600), 2.5, T('impossible', '不可能'), { small: true, anchor: 'end', c: 'c2', layer: 'main' });
      const lf = (lk) => Math.log10(100 * line(P, 10 ** lk, d).frac);
      g.line(L.sample(Math.log10(8), Math.log10(700), 60, (u) => [u, lf(u)]), { c: 'c1', w: 2.4 });
      const vmin = P * 1e6 / (Math.sqrt(3) * LINE.Imax * LINE.pf) / 1000; if (vmin > 8) g.vline(Math.log10(vmin), { c: 'c2', dash: '5 4', w: 1.4 });
      KV.forEach((k) => { const y = lf(Math.log10(k)); if (y <= 3 || k === kv) g.dot(Math.log10(k), Math.min(2.93, y), { c: k === kv ? 'hl' : 'c1', r: k === kv ? 6.5 : 3.5 }); });
      L.h('p', 'lab-cap', c2, T('Where the power goes: delivered to the town, and lost on the way.', '電力の行き先：町に届く分と、途中で失われる分です。'));
      const b = L.fig(c2, { x: [0, 1], y: [0, 1], aspect: 0.14, maxH: 70, axes: false, grid: false });
      const lossW = Math.min(1, frac); b.rect(0, 0.15, 1 - lossW, 0.7, { c: 'c1', fill: 'c1', fo: 0.6 }); b.rect(1 - lossW, 0.15, lossW, 0.7, { c: 'c2', fill: 'c2', fo: 0.7 });
      L.legend(ctx.host, [{ c: 'c1', label: T('loss against voltage; delivered', '電圧に対する損失、届く電力') }, { c: 'c2', label: T('lost as heat; thermal limit', '熱として失われる電力、熱的な限界') }, { c: 'hl', kind: 'dot', label: T('this voltage', 'この電圧') }]);
      const over = R.I > LINE.Imax;
      ctx.readout([
        { k: T(tx`current per phase \(I\)`, tx`1 相あたりの電流 \(I\)`), v: tx`\(${fmt(R.I, 0)}\ \mathrm{A}\)`, tone: over ? 'warn' : 'key' },
        { k: T(tx`resistance per phase \(R\)`, tx`1 相あたりの抵抗 \(R\)`), v: tx`\(${fmt(R.R, 1)}\ \Omega\)` },
        { k: T(tx`loss \(3I^2R\)`, tx`損失 \(3I^2R\)`), v: frac >= 1 ? T('more than the power sent', '送る電力より大きい') : tx`\(${fmt(R.loss / 1e6, 1)}\ \mathrm{MW}\ (${fmt(100 * frac, frac < 0.1 ? 2 : 1)}\%)\)`, tone: frac > 0.1 ? 'warn' : 'good' },
        { k: T('delivered', '届く電力'), v: frac < 1 ? tx`\(${fmt(R.delivered / 1e6, 1)}\ \mathrm{MW}\)` : T('nothing', 'なし'), tone: frac < 1 ? undefined : 'warn' },
      ], frac >= 1
        ? T('The calculated heat exceeds the power sent: at this voltage no such line could work. The current alone would melt the conductors long before.', '計算上の熱が送る電力を上回ります。この電圧では、このような送電線はまったく成り立ちません。それ以前に、電流だけで導体が溶けてしまいます。')
        : over
          ? T(tx`The current exceeds the ${LINE.Imax} A thermal rating of the conductors: they would sag and anneal. Raise the voltage.`, tx`電流が導体の熱的な定格 ${LINE.Imax} A を超えています。導体はたるみ、焼きなまされてしまいます。電圧を上げてください。`)
          : T(tx`Halve the voltage and the loss would be four times larger, ${fmt(400 * frac, 1)} percent. Every factor of ten in voltage saves a factor of a hundred in heat.`, tx`電圧を半分にすると損失は 4 倍の ${fmt(400 * frac, 1)} パーセントになります。電圧が 10 倍になるごとに、熱は 100 分の 1 になります。`));
      const sp = clamp(55 * (900 / R.I), 6, 220), ln = d;
      st.anim = L.animator(ctx.host, (dt, t, lab) => {
        f.clear('over');
        const off = (t * 70) % sp;
        for (let s = off; s < ln; s += sp) f.dot(STN[0] + ux * s, STN[1] + uy * s, { c: 'c1', r: 3.2 });
        lab.textContent = T('dots spaced inversely to the current', '点の間隔は電流に反比例');
      }, { initialT: 40, autoplay: !L.reduced() });
    },
  };

  /* ================= 3. magnetizing current, the B-H loop and core loss ================= */
  D['pt-magnetizing'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const Bp = v.Bp, fr = v.f, C = core(Bp, fr, v.t), N = 240, ws = L.seq(N + 1, (k) => (k / N) * TAU);
      const Hs = ws.map((w) => C.H(w)), Hmax = Math.max(60, ...Hs.map(Math.abs)) * 1.12;
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`The B–H loop the core traces each cycle (blue), round the magnetization curve of the steel (dashed). Its area is the energy lost per cycle per cubic meter; it widens with frequency and lamination thickness as eddy currents add their own field.`, tx`鉄心が各周期にたどる B–H ループ（青）と、鋼の磁化曲線（破線）です。面積が 1 周期・1 立方メートルあたりに失われるエネルギーです。渦電流が自分の磁界を加えるので、ループは周波数と積層板の厚さとともに広がります。`));
      const f = L.fig(c1, { x: [-Hmax, Hmax], y: [-2.1, 2.1], aspect: 0.9, maxH: 380, xlabel: tx`\(H\) (A/m)`, ylabel: tx`\(B\) (T)` });
      f.hline(0, { c: 'muted', w: 1 }); f.vline(0, { c: 'muted', w: 1 });
      f.line(L.sample(-1.97, 1.97, 160, (B) => [clamp(Han(B), -Hmax * 1.5, Hmax * 1.5), B]), { c: 'muted', w: 1.4, dash: '5 4' });
      f.poly(ws.map((w, i) => [Hs[i], C.B(w)]), { c: 'c1', w: 2.4, fo: 0.16 });
      f.hline(Bp, { c: 'c2', w: 1, dash: '3 3' }); f.hline(-Bp, { c: 'c2', w: 1, dash: '3 3' });
      f.text(-Hmax * 0.95, Bp, tx`\(B_p=${fmt(Bp, 2)}\) T`, { small: true, anchor: 'start', dy: -6, layer: 'main' });
      L.h('p', 'lab-cap', c2, T(tx`Over one cycle: the flux density the supply forces (dashed, scaled) and the magnetizing current \(i=Hl/N\) it takes to make it, for the 780-turn winding and a 2.4 m flux path.`, tx`1 周期の間の、電源が強いる磁束密度（破線、目盛は調整）と、それを作るのに必要な励磁電流 \(i=Hl/N\) です。780 回の巻線と 2.4 m の磁路の場合です。`));
      const im = Math.max(0.06, C.ipk) * 1.15, iOf = (w) => (C.H(w) * TX.lpath) / TX.N1;
      const g = L.fig(c2, { x: [0, TAU], y: [-im, im], aspect: 0.5, maxH: 230, piX: true, xlabel: T(tx`phase \(\omega t\)`, tx`位相 \(\omega t\)`), ylabel: tx`\(i\) (A)` });
      g.hline(0, { c: 'muted', w: 1 });
      g.line(ws.map((w) => [w, (im / 1.15) * Math.sin(w)]), { c: 'muted', w: 1.4, dash: '5 4' });
      g.line(ws.map((w) => [w, iOf(w)]), { c: 'c1', w: 2.4 });
      L.h('p', 'lab-cap', c2, T(tx`Core loss per kilogram against frequency at this flux density and thickness: hysteresis grows as \(f\), eddy currents as \(f^2\).`, tx`この磁束密度と厚さでの、周波数に対する 1 kg あたりの鉄損です。ヒステリシス損は \(f\) に、渦電流損は \(f^2\) に比例して増えます。`));
      const pmax = core(Bp, 400, v.t).Pt * 1.08;
      const h = L.fig(c2, { x: [0, 400], y: [0, pmax], aspect: 0.5, maxH: 230, xlabel: T(tx`frequency \(f\) (Hz)`, tx`周波数 \(f\)（Hz）`), ylabel: 'W/kg' });
      h.line(L.sample(0, 400, 80, (x) => [x, core(Bp, x, v.t).Ph]), { c: 'c3', w: 2 });
      h.line(L.sample(0, 400, 80, (x) => [x, core(Bp, x, v.t).Pe]), { c: 'c4', w: 2 });
      h.line(L.sample(0, 400, 80, (x) => [x, core(Bp, x, v.t).Pt]), { c: 'c2', w: 2.6 });
      h.vline(fr, { c: 'hl', dash: '3 3', w: 1.2 }); h.dot(fr, C.Pt, { c: 'hl', r: 6 });
      h.handle(fr, C.Pt, { c: 'hl', axis: 'x', bounds: [10, 400, 0, pmax], label: T('frequency', '周波数'), onDrag: (x) => ctx.set('f', clamp(Math.round(x / 5) * 5, 10, 400)) });
      L.legend(ctx.host, [{ c: 'c1', label: T('loop; magnetizing current', 'ループ、励磁電流') }, { c: 'muted', dash: true, label: T(tx`magnetization curve; \(B(t)\)`, tx`磁化曲線、\(B(t)\)`) }, { c: 'c3', label: T('hysteresis loss', 'ヒステリシス損') }, { c: 'c4', label: T('eddy-current loss', '渦電流損') }, { c: 'c2', label: T('total core loss', '鉄損の合計') }]);
      const rated = trafo(0).I1w, sat = Bp > 1.75;
      ctx.readout([
        { k: T('magnetizing current: peak, rms', '励磁電流：最大値、実効値'), v: tx`\(${fmt(C.ipk, 3)},\ ${fmt(C.irms, 3)}\ \mathrm{A}\)`, tone: 'key' },
        { k: T('as a share of rated current', '定格電流に対する割合'), v: tx`\(${fmt((100 * C.irms) / rated, 2)}\%\)` },
        { k: T('third harmonic / fundamental', '第 3 高調波 / 基本波'), v: tx`\(${fmt(100 * C.h3, 1)}\%\)`, tone: C.h3 > 0.2 ? 'warn' : undefined },
        { k: T('loss: hysteresis, eddy, total', '損失：ヒステリシス、渦電流、合計'), v: tx`\(${fmt(C.Ph, 3)},\ ${fmt(C.Pe, 3)},\ ${fmt(C.Pt, 3)}\ \mathrm{W/kg}\)` },
        { k: T(tx`loop half-width at \(B=0\)`, tx`\(B=0\) でのループの半幅`), v: tx`\(${fmt(C.Hq, 1)}\ \mathrm{A/m}\)` },
      ], sat
        ? T('Near saturation the steel demands a large field at the peaks of each cycle: the current turns into spikes, its third harmonic grows, and the transformer hums louder and runs hotter. Designers keep the working flux density below about 1.7 T for this reason.', '飽和の近くでは、鋼は各周期の頂点で大きな磁界を要求します。電流はスパイク状になり、第 3 高調波が増え、変圧器のうなりは大きく、温度は高くなります。設計者が動作磁束密度を約 1.7 T より下に保つのはこのためです。')
        : T(tx`The current is tiny and nearly sinusoidal: the part in phase with \(B\) builds the flux, the part a quarter cycle ahead supplies the ${fmt(C.Pt, 2)} W/kg the steel turns into heat.`, tx`電流はごく小さく、ほぼ正弦波です。\(B\) と同相の部分が磁束を作り、4 分の 1 周期進んだ部分が、鋼が熱に変える ${fmt(C.Pt, 2)} W/kg を供給します。`));
      ctx.state.anim = L.animator(ctx.host, (dt, t, lab) => {
        const w = (t * 1.6) % TAU; f.clear('over'); g.clear('over');
        f.dot(C.H(w), C.B(w), { c: 'hl', r: 6 }); g.vline(w, { c: 'hl', w: 1.2, dash: '3 3', layer: 'over' }); g.dot(w, iOf(w), { c: 'hl', r: 5.5 });
        lab.textContent = T('one cycle, slowed for viewing', '1 周期、見やすいように遅くして表示');
      }, { initialT: 0, autoplay: false });
    },
  };
})();
