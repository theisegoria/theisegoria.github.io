'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---------------- models (no DOM) ----------------
   * Pelton wheel: jet speed V1 = Cv sqrt(2 g H); spear valve flow area A = pi s sin(alpha) (d0 - s sin(alpha) cos(alpha));
   * bucket turns the relative flow through 180 - beta2 degrees and keeps a fraction k of its speed, so the force is
   * rho Q (V1 - u)(1 + k cos beta2) and the runner efficiency 2 phi (1 - phi)(1 + k cos beta2), phi = u / V1.
   * Turbine choice by the power specific speed N_s = n sqrt(P[kW]) / H^(5/4) and the usual ranges of each runner type,
   * with runner diameters from the peripheral-speed correlations of de Siervo and de Leva (Francis) and de Siervo and
   * Lugaresi (Kaplan). Dam: hydrostatic thrust rho g h^2 / 2 per meter at h / 3; penstock: Korteweg wave speed, Joukowsky
   * rise a dV / g, and a method-of-characteristics simulation of a valve closing linearly in time.
   */
  const G = 9.81, RHO = 1000;
  const PEL = { Cv: 0.98, k: 0.9, beta2: 15 * DEG, D: 1.3, z: 20, d0: 0.2, alpha: 25 * DEG, smax: 0.0919 };
  function spearArea(s) { const sa = Math.sin(PEL.alpha), ca = Math.cos(PEL.alpha), x = s * PEL.smax; return PI * x * sa * (PEL.d0 - x * sa * ca); }
  function pelton(H, phi, s) {
    const V1 = PEL.Cv * Math.sqrt(2 * G * H), u = phi * V1, A = spearArea(s), dj = Math.sqrt((4 * A) / PI), Q = A * V1;
    const kc = 1 + PEL.k * Math.cos(PEL.beta2), w1 = V1 - u, F = RHO * Q * w1 * kc, P = F * u, etaR = 2 * phi * (1 - phi) * kc, etaH = PEL.Cv ** 2 * etaR;
    const om = (2 * u) / PEL.D, n = (60 * om) / TAU, Tq = P / Math.max(om, 1e-9);
    const c2u = u - PEL.k * w1 * Math.cos(PEL.beta2), c2a = PEL.k * w1 * Math.sin(PEL.beta2);
    return { V1, u, A, dj, Q, F, P, etaR, etaH, om, n, Tq, c2u, c2a, w1, w2: PEL.k * w1, kc, Pjet: 0.5 * RHO * Q * V1 * V1, Pwater: RHO * G * Q * H, ratio: PEL.D / dj };
  }
  // runner choice
  const TYPES = ['pelton', 'pelton-multi', 'francis', 'kaplan', 'none'];
  const LIM = { pelton: [0, 35], 'pelton-multi': [35, 70], francis: [70, 350], kaplan: [350, 1000] };
  const HEAD = { pelton: [50, 1900], 'pelton-multi': [50, 1900], francis: [10, 700], kaplan: [1.5, 70] };
  const synch = (p, f = 50) => (60 * f) / p;
  function specific(H, Q, n, eta = 0.9) { const P = (eta * RHO * G * Q * H) / 1000; return { P, Ns: (n * Math.sqrt(P)) / Math.pow(H, 1.25), Om: ((n * TAU) / 60) * Math.sqrt((P * 1000) / RHO) / Math.pow(G * H, 1.25) }; }
  function classify(H, Ns) {
    for (const t of ['pelton', 'pelton-multi', 'francis', 'kaplan']) if (Ns >= LIM[t][0] && Ns < LIM[t][1]) return H >= HEAD[t][0] && H <= HEAD[t][1] ? t : 'none';
    return 'none';
  }
  function Ku(type, Ns) { return type === 'francis' ? 0.31 + 2.488e-3 * Ns : type === 'kaplan' ? 0.79 + 1.61e-3 * Ns : 0.46; }
  const runnerD = (type, Ns, H, n) => (60 * Ku(type, Ns) * Math.sqrt(2 * G * H)) / (PI * n);
  // dam and penstock
  const PIPE = { L: 500, D: 3, e: 0.03, E: 200e9, K: 2.2e9, f: 0.012 };
  const waveSpeed = (p = PIPE) => Math.sqrt(p.K / RHO / (1 + (p.K * p.D) / (p.E * p.e)));
  const thrust = (h) => ({ F: 0.5 * RHO * G * h * h, y: h / 3, M: (RHO * G * h ** 3) / 6 });
  function hammer(H0, v0, tc, o = {}) {
    const p = { ...PIPE, ...o }, a = waveSpeed(p), Ar = (PI * p.D * p.D) / 4, N = o.N ?? 20, dx = p.L / N, dt = dx / a, B = a / (G * Ar), R = (p.f * dx) / (2 * G * p.D * Ar * Ar);
    const Q0 = v0 * Ar, Hv0 = H0 - (p.f * p.L * v0 * v0) / (2 * G * p.D), Cd = Q0 / Math.sqrt(Hv0);
    // discrete vapor cavity model: a node whose head would fall below the vapor pressure holds it there, with separate
    // flows on its two faces filling or draining a cavity; when the cavity closes the columns rejoin
    const HV = o.Hv ?? -10.1;
    let Hn = L.seq(N + 1, (i) => H0 - ((p.f * (i * dx) * v0 * v0) / (2 * G * p.D))), Qu = L.seq(N + 1, () => Q0), Qd = Qu.slice(), Vc = L.seq(N + 1, () => 0);
    const tEnd = o.tEnd ?? Math.max(tc + 6 * (p.L / a), 6), steps = Math.ceil(tEnd / dt), hist = [[0, Hn[N]]], frames = [Hn.slice()], Hmax = Hn.slice(), Hmin = Hn.slice();
    let cav = false;
    const fr = (q) => R * q * Math.abs(q);
    for (let k = 1; k <= steps; k++) {
      const t = k * dt, tau = Math.max(0, 1 - t / tc), H2 = Hn.slice(), U2 = Qu.slice(), D2 = Qd.slice();
      const node = (i, CP, CM) => {
        if (Vc[i] <= 0) { const H = (CP + CM) / 2; if (H >= HV) { H2[i] = H; U2[i] = D2[i] = (CP - CM) / (2 * B); return; } }
        H2[i] = HV; U2[i] = (CP - HV) / B; D2[i] = (HV - CM) / B; Vc[i] += (D2[i] - U2[i]) * dt; cav = true;
        if (Vc[i] <= 0) { Vc[i] = 0; H2[i] = (CP + CM) / 2; U2[i] = D2[i] = (CP - CM) / (2 * B); }
      };
      for (let i = 1; i < N; i++) node(i, Hn[i - 1] + B * Qd[i - 1] - fr(Qd[i - 1]), Hn[i + 1] - B * Qu[i + 1] + fr(Qu[i + 1]));
      { const CM = Hn[1] - B * Qu[1] + fr(Qu[1]); H2[0] = H0; U2[0] = D2[0] = (H0 - CM) / B; }
      { const CP = Hn[N - 1] + B * Qd[N - 1] - fr(Qd[N - 1]), cv = tau * Cd;
        let Qv = 0, H = CP;
        if (cv > 0 && CP > 0) { const c = B * cv * cv; Qv = 0.5 * (-c + Math.sqrt(c * c + 4 * cv * cv * CP)); H = CP - B * Qv; }
        if (Vc[N] <= 0 && H >= HV) { H2[N] = H; U2[N] = D2[N] = Qv; }
        else { H2[N] = HV; U2[N] = (CP - HV) / B; D2[N] = 0; Vc[N] += (D2[N] - U2[N]) * dt; cav = true; if (Vc[N] <= 0) { Vc[N] = 0; H2[N] = CP; U2[N] = D2[N] = 0; } }
      }
      Hn = H2; Qu = U2; Qd = D2; hist.push([t, Hn[N]]); frames.push(Hn.slice());
      for (let i = 0; i <= N; i++) { Hmax[i] = Math.max(Hmax[i], Hn[i]); Hmin[i] = Math.min(Hmin[i], Hn[i]); }
    }
    return { a, Ar, Q0, dt, dx, N, hist, frames, Hmax, Hmin, tEnd: steps * dt, Tr: (2 * p.L) / a, dHj: (a * v0) / G, dHm: (2 * p.L * v0) / (G * tc), Hpeak: Math.max(...hist.map((q) => q[1])), H0, Hv0, cav, HV };
  }
  const M = { G, RHO, PEL, spearArea, pelton, specific, classify, Ku, runnerD, synch, LIM, HEAD, PIPE, waveSpeed, thrust, hammer };
  (window.LabModels = window.LabModels || {})['hydro-turbines'] = M;

  /* ================= 1. the Pelton wheel (3D) ================= */
  const RP = PEL.D / 2, XM = -0.62, ZJ = -RP, SLOW = 40;        // pitch radius, nozzle mouth x, jet height, slow-motion factor
  const tipX = (s) => XM + (PEL.d0 / 2) / Math.tan(PEL.alpha) - s * PEL.smax;
  function buildPelton(S) {
    const TH = S.THREE, root = new TH.Group(), wheel = new TH.Group(); root.add(wheel);
    const steel = S.mat('#9aa1a8', { metal: 0.92, rough: 0.22 }), bronze = S.mat('#b58a52', { metal: 0.9, rough: 0.26 }), dark = S.mat('#3b4148', { metal: 0.6, rough: 0.4 }), paint = S.mat('#2f6f8f', { rough: 0.38, coat: 0.6 }), conc = S.mat('#b8b2a6', { rough: 0.92, coat: 0 }), nozM = S.mat('#5d6a74', { metal: 0.7, rough: 0.3 });
    const cyl = (r1, r2, len, mat, parent, seg = 48) => { const m = new TH.Mesh(new TH.CylinderGeometry(r1, r2, len, seg), mat); m.castShadow = true; m.receiveShadow = true; (parent ?? root).add(m); return m; };
    // shaft along y, disc, hub
    const shaft = cyl(0.06, 0.06, 2.6, steel, wheel); shaft.position.y = 0.55;
    cyl(0.48, 0.48, 0.07, steel, wheel, 72);
    cyl(0.16, 0.16, 0.26, steel, wheel);
    // buckets: two half-ellipsoid cups with a splitter ridge and a root, instanced round the rim
    const half = new TH.SphereGeometry(1, 30, 18, PI / 2, PI, 0, PI);
    const cupL = half.clone().scale(0.095, 0.175, 0.118).rotateX(-PI / 2).translate(0.0, 0.118, -RP);
    const cupR = half.clone().scale(0.095, 0.175, 0.118).rotateX(-PI / 2).translate(0.0, -0.118, -RP);
    const ridge = new TH.BoxGeometry(0.09, 0.014, 0.33).translate(0.045, 0, -RP);
    const stem = new TH.BoxGeometry(0.1, 0.09, 0.16).translate(0.04, 0, -RP + 0.18);
    const mx = new TH.Matrix4();
    for (const [geo, mat] of [[cupL, bronze], [cupR, bronze], [ridge, bronze], [stem, bronze]]) {
      const im = new TH.InstancedMesh(geo, mat, PEL.z); im.castShadow = true; im.receiveShadow = true;
      for (let i = 0; i < PEL.z; i++) { mx.makeRotationY(-(i / PEL.z) * TAU); im.setMatrixAt(i, mx); }
      im.instanceMatrix.needsUpdate = true; im.frustumCulled = false; wheel.add(im);
    }
    // bearings, generator and the concrete pit
    for (const y of [0.55, 1.15]) { const b = new TH.Mesh(new TH.BoxGeometry(0.34, 0.22, 1.0), dark); b.position.set(0, y, -0.6); b.castShadow = true; root.add(b); const bb = cyl(0.12, 0.12, 0.24, dark); bb.position.set(0, y, 0); }
    const gen = cyl(0.55, 0.55, 0.85, paint, root, 64); gen.position.set(0, 1.75, 0);
    const genCap = cyl(0.42, 0.55, 0.12, paint, root, 64); genCap.position.set(0, 2.235, 0);
    const ped = new TH.Mesh(new TH.BoxGeometry(0.9, 0.85, 0.6), conc); ped.position.set(0, 1.75, -0.8); ped.castShadow = true; root.add(ped);
    const pit = new TH.Mesh(new TH.BoxGeometry(4.6, 4.2, 0.2), conc); pit.position.set(-0.75, 0.5, -1.2); pit.receiveShadow = true; root.add(pit);
    // nozzle: elbow pipe, converging nozzle body, and the spear (needle) inside it
    const nozzle = new TH.Mesh(new TH.LatheGeometry([[0.1, 0], [0.105, -0.05], [0.16, -0.3], [0.2, -0.55], [0.2, -1.1], [0.215, -1.1], [0.215, -1.16], [0.2, -1.16]].map(([r, x]) => new TH.Vector2(r, x)), 64).rotateZ(-PI / 2), nozM);
    nozzle.position.set(XM, 0, ZJ); nozzle.castShadow = true; root.add(nozzle);
    const pipe = S.tube([[XM - 1.13, 0, ZJ], [XM - 1.5, 0, ZJ], [XM - 1.75, 0, ZJ - 0.25], [XM - 1.8, 0, ZJ - 1.2]], { r: 0.2, c: '#5d6a74', metal: 0.7, rough: 0.3, segments: 60 });
    pipe.castShadow = true;
    const spear = new TH.Group(); root.add(spear);
    const needle = new TH.Mesh(new TH.LatheGeometry([[0.0, 0], [0.11, -0.11 / Math.tan(PEL.alpha)], [0.11, -0.34], [0.035, -0.4], [0.035, -1.3]].map(([r, x]) => new TH.Vector2(r, x)), 48).rotateZ(-PI / 2), steel);
    needle.castShadow = true; spear.add(needle);
    // the jet: a column of water from the mouth to the wheel
    const jet = new TH.Mesh(new TH.CylinderGeometry(1, 1, 1, 32, 1, true).rotateZ(PI / 2), S.mat('#d6ecf7', { rough: 0.08, coat: 1, opacity: 0.78 }));
    root.add(jet);
    S.add(root);
    return { root, wheel, spear, jet };
  }
  D['hydro-pelton'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx; st.v = v;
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
      const W = pelton(v.H, v.phi, v.s); st.W = W;
      L.setText(st.cap1, T(tx`A single-jet Pelton turbine on a horizontal shaft: twenty bronze double buckets on a ${fmt(PEL.D, 2)} m pitch circle, the nozzle with its spear valve, and the generator on the same shaft. Drag the gold spear tip to open or close the nozzle. Each bucket's central ridge splits the jet in two, and the cups turn both halves almost straight back. The water (pale dots) leaves sideways with the speed shown in the triangles below. Motion is slowed ${SLOW} times.`, tx`水平軸の単ノズル・ペルトン水車です。ピッチ円の直径 ${fmt(PEL.D, 2)} m の上に並んだ 20 個の青銅の二重バケット、ニードル弁つきのノズル、同じ軸の上の発電機からなります。金色のニードルの先端をドラッグすると、ノズルが開いたり閉じたりします。各バケットの中央の稜がジェットを 2 つに分け、カップが両方をほぼ真後ろへ向け直します。水（淡い点）は、下の速度三角形が示す速さで横へ出ていきます。動きは ${SLOW} 分の 1 の速さにしています。`));
      L.setText(st.cap2, T(tx`Efficiency and power against the speed ratio \(\phi=u/V_1\). The runner takes the most energy from the jet when the buckets move at half the jet speed, because then the water leaves with almost no speed left. Drag the gold point to change the runner speed.`, tx`速度比 \(\phi=u/V_1\) に対する効率と出力です。バケットがジェットの半分の速さで動くとき、水はほとんど速さを残さずに出ていくので、ランナーはジェットから最も多くのエネルギーを取り出します。金色の点をドラッグすると、ランナーの速さが変わります。`));
      L.setText(st.cap3, T(tx`Velocity triangles on the bucket, seen from the jet: the jet arrives at \(V_1\) (blue), the bucket moves at \(u\) (gold), so the water enters at \(w_1=V_1-u\) relative to it. The cup turns the relative flow through \(165^\circ\), and the water leaves at \(c_2=u+w_2\) (orange), mostly sideways.`, tx`ジェットの側から見た、バケット上の速度三角形です。ジェットは \(V_1\)（青）で届き、バケットは \(u\)（金）で動くので、水はバケットに対して \(w_1=V_1-u\) で入ります。カップは相対流を \(165^\circ\) 曲げ、水は \(c_2=u+w_2\)（オレンジ）で、主に横へ出ていきます。`));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const f = L.fig(st.g2, { x: [0, 1], y: [0, 1.05], aspect: 0.66, maxH: 290, xlabel: T(tx`speed ratio \(\phi=u/V_1\)`, tx`速度比 \(\phi=u/V_1\)`), ylabel: T(tx`\(\eta\), \(P/P_{\max}\)`, tx`\(\eta\)、\(P/P_{\max}\)`) });
      f.line(L.sample(0, 1, 200, (x) => [x, PEL.Cv ** 2 * 2 * x * (1 - x) * W.kc]), { c: 'c1', w: 2.6 });
      f.line(L.sample(0, 1, 200, (x) => [x, 1 - x]), { c: 'c4', w: 1.6, dash: '5 4' });
      f.vline(0.5, { c: 'muted', dash: '4 4', w: 1 });
      f.text(0.5, 1.0, tx`\(\phi=\tfrac12\)`, { small: true, dx: 4, anchor: 'start', layer: 'main' });
      f.text(0.08, 0.93, T('torque', 'トルク'), { small: true, anchor: 'start', c: 'c4', layer: 'main' });
      f.handle(v.phi, W.etaH, { c: 'hl', axis: 'x', bounds: [0.05, 0.95, 0, 1], label: T('runner speed', 'ランナーの速さ'), onDrag: (x) => ctx.set('phi', clamp(Math.round(x * 100) / 100, 0.05, 0.95)) });
      const sc = 1 / W.V1, g = L.fig(st.g3, { x: [-0.65, 1.1], y: [-0.55, 0.55], equal: true, axes: false, grid: false, maxH: 290 });
      g.seg([-0.65, 0], [1.1, 0], { c: 'muted', w: 1, op: 0.4 });
      g.arrow([0, 0.18], [W.V1 * sc, 0.18], { c: 'c1', w: 2.4 }); g.text(W.V1 * sc * 0.5, 0.18, tx`\(V_1\)`, { small: true, dy: -8, layer: 'main' });
      g.arrow([0, 0.05], [W.u * sc, 0.05], { c: 'hl', w: 2.4 }); g.text(W.u * sc * 0.5, 0.05, tx`\(u\)`, { small: true, dy: -8, layer: 'main' });
      g.arrow([W.u * sc, 0.05], [W.V1 * sc, 0.05], { c: 'c3', w: 2 }); g.text((W.u + W.V1) * 0.5 * sc, 0.05, tx`\(w_1\)`, { small: true, dy: 16, layer: 'main' });
      for (const sg of [1, -1]) {
        const w2 = [-W.w2 * Math.cos(PEL.beta2) * sc, sg * W.w2 * Math.sin(PEL.beta2) * sc], P0 = [0, -0.2];
        g.arrow(P0, [P0[0] + W.u * sc, P0[1]], { c: 'hl', w: 1.8 });
        g.arrow([P0[0] + W.u * sc, P0[1]], [P0[0] + W.u * sc + w2[0], P0[1] + w2[1]], { c: 'c3', w: 1.8, dash: '5 3' });
        g.arrow(P0, [P0[0] + W.u * sc + w2[0], P0[1] + w2[1]], { c: 'c2', w: 2.4 });
      }
      g.text(W.c2u * sc, -0.2 - W.c2a * sc, tx`\(c_2\)`, { small: true, dx: 8, dy: 12, layer: 'main' });
      g.text(-0.62, 0.42, T('inlet', '入口'), { small: true, anchor: 'start', layer: 'main' }); g.text(-0.62, -0.42, T('outlet (both halves)', '出口（両側）'), { small: true, anchor: 'start', layer: 'main' });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T(tx`hydraulic efficiency \(\eta_h\); jet speed \(V_1\)`, tx`水力効率 \(\eta_h\)、ジェットの速さ \(V_1\)`) }, { c: 'c4', dash: true, label: T(tx`torque \(T/T_{\max}=1-\phi\)`, tx`トルク \(T/T_{\max}=1-\phi\)`) }, { c: 'hl', label: T(tx`bucket speed \(u\)`, tx`バケットの速さ \(u\)`) }, { c: 'c2', label: T(tx`leaving water \(c_2\)`, tx`出ていく水 \(c_2\)`) }]);
      ctx.readout([
        { k: T(tx`jet speed \(V_1=C_v\sqrt{2gH}\), diameter`, tx`ジェットの速さ \(V_1=C_v\sqrt{2gH}\)、直径`), v: tx`\(${fmt(W.V1, 1)}\ \mathrm{m/s},\ ${fmt(W.dj * 1000, 0)}\ \mathrm{mm}\)` },
        { k: T(tx`flow \(Q\)`, tx`流量 \(Q\)`), v: tx`\(${fmt(W.Q, 3)}\ \mathrm{m^3/s}\)` },
        { k: T(tx`bucket speed \(u\), shaft speed`, tx`バケットの速さ \(u\)、軸の回転数`), v: tx`\(${fmt(W.u, 1)}\ \mathrm{m/s},\ ${fmt(W.n, 0)}\ \mathrm{rpm}\)` },
        { k: T(tx`force on the buckets, torque`, tx`バケットにかかる力、トルク`), v: tx`\(${fmt(W.F / 1000, 1)}\ \mathrm{kN},\ ${fmt(W.Tq / 1000, 1)}\ \mathrm{kN\,m}\)` },
        { k: T(tx`shaft power \(P\)`, tx`軸出力 \(P\)`), v: tx`\(${fmt(W.P / 1e6, 2)}\ \mathrm{MW}\)`, tone: 'key' },
        { k: T(tx`efficiency \(\eta_h=P/\rho gQH\)`, tx`効率 \(\eta_h=P/\rho gQH\)`), v: fmt(W.etaH, 3), tone: Math.abs(v.phi - 0.47) < 0.06 ? 'good' : 'warn' },
      ], v.phi > 0.8
        ? T(tx`The buckets are running away from the jet: little momentum is exchanged and the water leaves still moving forward. At the runaway speed, \(\phi=1\), the power is zero; a governor must never let a Pelton wheel get there.`, tx`バケットがジェットから逃げています。運動量のやりとりは少なく、水はまだ前へ動いたまま出ていきます。無拘束速度 \(\phi=1\) では出力は 0 になります。調速機は、ペルトン水車をそこまで行かせてはなりません。`)
        : v.phi < 0.25
          ? T('The buckets are slow: the torque is high, but the water is thrown back toward the nozzle with much of its energy still in it.', 'バケットが遅すぎます。トルクは大きいのですが、水はエネルギーの多くをもったまま、ノズルの方へ投げ返されます。')
          : T('Real Pelton wheels run at about 0.46 of the jet speed, a little under one half, to allow for friction in the buckets. With the shaft locked to the grid at constant speed, the spear valve alone sets the power: it changes the jet diameter, not the jet speed.', '実際のペルトン水車は、バケット内の摩擦を見込んで、ジェットの速さの半分よりわずかに小さい約 0.46 で回ります。軸が系統に結ばれて一定の速さで回るとき、出力を決めるのはニードル弁だけです。ニードル弁はジェットの直径を変えますが、ジェットの速さは変えません。'));
      const XH = -0.03, NP = 280;
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.95 : 0.56, maxH: 560, camera: [-1.25, -4.7, 0.75], target: [-0.4, 0.3, -0.4], fov: 36,
        label: T('3D Pelton turbine with its nozzle, spear valve and generator. Drag to rotate; drag the gold spear tip to open or close the nozzle.', 'ノズル、ニードル弁、発電機をもつペルトン水車の 3D 模型。ドラッグで回転でき、金色のニードルの先端をドラッグするとノズルが開閉します。'),
        init(S) {
          st.flat = false; st.P = buildPelton(S);
          st.parts = L.seq(NP, (i) => { const out = i % 2 === 0; return { x: XM + ((i * 0.618034) % 1) * (XH - XM), a: ((i * 0.381966) % 1) * TAU, rr: Math.sqrt((i * 0.754878) % 1), side: i % 4 < 2 ? 1 : -1, out, age: out ? ((i * 0.2718281) % 1) * 2.2 : 0 }; });
          st.pts = S.points(st.parts.map(() => [0, 0, 0]), { c: '#e4f2fa', r: 0.017, max: NP, rough: 0.1, coat: 1 }); st.pts.castShadow = false;
          st.hS = S.handle([tipX(v.s), 0, ZJ], { c: 'hl', r: 0.1, plane: [[0, 0, 1], [0, 0, ZJ]], onDrag: (p) => {
            const s = clamp(Math.round(((XM + (PEL.d0 / 2) / Math.tan(PEL.alpha) - p.x) / PEL.smax) * 100) / 100, 0.1, 1); st.ctx.set('s', s); return [tipX(s), 0, ZJ];
          } });
          st.lab = { sp: S.label(T('spear valve (drag)', 'ニードル弁（ドラッグ）'), [tipX(v.s), 0, ZJ - 0.1], { small: true, align: 'middle', dy: 30 }), gen: S.label(T('generator', '発電機'), [0.56, 1.75, 0.3], { small: true, occlude: true }), bk: S.label(T('split bucket', '二重バケット'), [0.45, -0.1, -0.5], { small: true }) };
          st.theta = 0;
          // water leaving a bucket: its position follows from its age and the outlet velocity c2 (slowed SLOW times)
          const place = () => {
            const W2 = st.W, rj = W2.dj / 2;
            st.pts.update(st.parts.map((q) => (q.out
              ? [XH + 0.06 * q.rr + (W2.c2u / SLOW) * q.age, q.side * (0.04 + (W2.c2a / SLOW) * q.age), ZJ + rj * 0.6 * Math.sin(q.a) - 0.5 * (G / (SLOW * SLOW)) * q.age * q.age]
              : [q.x, rj * 0.85 * q.rr * Math.cos(q.a), ZJ + rj * 0.85 * q.rr * Math.sin(q.a)])));
          };
          st.place = place;
          S.animate((dt) => {
            if (S.reduced()) return false;
            const d = Math.min(dt, 0.05), W2 = st.W, vs = W2.V1 / SLOW;
            st.theta += (W2.om / SLOW) * d; st.P.wheel.rotation.y = -st.theta;
            for (const q of st.parts) {
              if (!q.out) { q.x += vs * d; if (q.x > XH) { q.out = true; q.age = 0; } }
              else { q.age += d; if (q.age > 2.2) { q.out = false; q.x = XM + 0.02 * ((q.a * 7) % 1); } }
            }
            place(); return true;
          });
        },
        update(S) {
          const W2 = st.W, s = st.v.s, xt = tipX(s);
          st.P.spear.position.set(xt, 0, ZJ);
          const len = XH - XM; st.P.jet.scale.set(len, W2.dj / 2, W2.dj / 2); st.P.jet.position.set(XM + len / 2, 0, ZJ);
          st.hS.at([xt, 0, ZJ]); st.lab.sp.set([xt, 0, ZJ - 0.1]);
          st.place(); S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f2 = L.fig(st.v3, { x: [-1.4, 1.0], y: [-1.0, 0.8], equal: true, axes: false, grid: false, maxH: 380 });
          f2.circle(0, 0, RP, { c: 'muted', w: 1, dash: '4 3' }); f2.circle(0, 0, 0.48, { c: 'ink', w: 2, fill: 'plate' });
          for (let i = 0; i < PEL.z; i++) { const a = (i / PEL.z) * TAU, cx = RP * Math.sin(a), cz = -RP * Math.cos(a); f2.circle(cx, cz, 0.09, { c: 'c2', w: 1.6, fill: 'c2', fo: 0.25 }); }
          f2.rect(XM - 0.55, ZJ - 0.2, 0.55, 0.4, { c: 'ink', fill: 'muted', fo: 0.3 });
          f2.rect(XM, ZJ - W.dj / 2, XH - XM, W.dj, { c: 'c1', fill: 'c1', fo: 0.35 });
          f2.handle(tipX(v.s), ZJ, { c: 'hl', axis: 'x', bounds: [tipX(1), tipX(0.1), ZJ, ZJ], label: T('spear valve', 'ニードル弁'), onDrag: (x) => ctx.set('s', clamp(Math.round(((XM + (PEL.d0 / 2) / Math.tan(PEL.alpha) - x) / PEL.smax) * 100) / 100, 0.1, 1)) });
        },
      });
    },
  };

  /* ================= 2. choosing the runner ================= */
  const TNAME = { pelton: ['Pelton, single jet', 'ペルトン（単ノズル）'], 'pelton-multi': ['Pelton, several jets', 'ペルトン（多ノズル）'], francis: ['Francis', 'フランシス'], kaplan: ['Kaplan', 'カプラン'], none: ['no single standard runner', '標準的な単一のランナーなし'] };
  const TCOL = { pelton: ['c2', 0.24], 'pelton-multi': ['c2', 0.12], francis: ['c1', 0.18], kaplan: ['c3', 0.22] };
  function clipX(poly, x0, x1) {
    const clip = (P, inside, cut) => { const out = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], ia = inside(a), ib = inside(b); if (ia) out.push(a); if (ia !== ib) out.push(cut(a, b)); } return out; };
    const at = (xc) => (a, b) => [xc, a[1] + ((b[1] - a[1]) * (xc - a[0])) / (b[0] - a[0])];
    return clip(clip(poly, (p) => p[0] >= x0, at(x0)), (p) => p[0] <= x1, at(x1));
  }
  function drawRunner(f, type, th, Ns) {
    f.clear('main');
    const rot = (p) => [p[0] * Math.cos(th) - p[1] * Math.sin(th), p[0] * Math.sin(th) + p[1] * Math.cos(th)];
    if (type === 'pelton' || type === 'pelton-multi') {
      const jets = type === 'pelton' ? 1 : Math.min(6, Math.ceil((Ns / 35) ** 2));
      f.circle(0, 0, 0.62, { c: 'ink', w: 1.6, fill: 'muted', fo: 0.25, layer: 'main' });
      for (let i = 0; i < 20; i++) { const a = th + (i / 20) * TAU, c = [0.8 * Math.cos(a), 0.8 * Math.sin(a)], t = [-Math.sin(a), Math.cos(a)], r = [Math.cos(a), Math.sin(a)];
        f.poly(L.sample(0, PI, 12, (s) => [c[0] + 0.2 * Math.cos(s) * r[0] - 0.13 * Math.sin(s) * t[0], c[1] + 0.2 * Math.cos(s) * r[1] - 0.13 * Math.sin(s) * t[1]]), { c: 'c2', w: 1.2, fo: 0.45, layer: 'main' }); }
      for (let j = 0; j < jets; j++) { const a = -PI / 2 + (j * TAU) / jets, p = [0.8 * Math.cos(a), 0.8 * Math.sin(a)], t = [-Math.sin(a), Math.cos(a)]; f.arrow([p[0] - 0.7 * t[0], p[1] - 0.7 * t[1]], [p[0] - 0.2 * t[0], p[1] - 0.2 * t[1]], { c: 'c1', w: 3.4, layer: 'main' }); }
    } else if (type === 'francis') {
      for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU + 0.1, c = [1.06 * Math.cos(a), 1.06 * Math.sin(a)], d = [Math.cos(a + 1.1), Math.sin(a + 1.1)]; f.seg([c[0] - 0.09 * d[0], c[1] - 0.09 * d[1]], [c[0] + 0.09 * d[0], c[1] + 0.09 * d[1]], { c: 'muted', w: 3, layer: 'main' }); }
      f.circle(0, 0, 0.88, { c: 'ink', w: 2, layer: 'main' }); f.circle(0, 0, 0.26, { c: 'ink', w: 1.6, fill: 'muted', fo: 0.3, layer: 'main' });
      for (let i = 0; i < 13; i++) { const a0 = (i / 13) * TAU; f.line(L.sample(0, 1, 20, (s) => rot([(0.28 + 0.6 * s) * Math.cos(a0 - 0.9 * s), (0.28 + 0.6 * s) * Math.sin(a0 - 0.9 * s)])), { c: 'c1', w: 2.6, layer: 'main' }); }
    } else if (type === 'kaplan') {
      f.circle(0, 0, 1.02, { c: 'muted', w: 1.2, dash: '4 3', layer: 'main' });
      for (let i = 0; i < 5; i++) { const a0 = (i / 5) * TAU; f.poly([...L.sample(-0.45, 0.45, 14, (s) => rot([(0.4 + 0.02) * Math.cos(a0 + s * 0.9), 0.42 * Math.sin(a0 + s * 0.9)])), ...L.sample(0.45, -0.45, 20, (s) => rot([0.98 * Math.cos(a0 + s * 0.55 + 0.12), 0.98 * Math.sin(a0 + s * 0.55 + 0.12)]))], { c: 'c3', w: 1.4, fo: 0.4, layer: 'main' }); }
      f.circle(0, 0, 0.4, { c: 'ink', w: 1.6, fill: 'muted', fo: 0.35, layer: 'main' });
    } else {
      f.text(0, 0, T('outside the usual ranges', '通常の範囲の外'), { small: true, layer: 'main' });
    }
  }
  D['hydro-runner-choice'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const H = v.H, Q = v.Q, n = synch(v.p), sp = specific(H, Q, n), type = classify(H, sp.Ns), Dm = type === 'none' ? 0 : runnerD(type, sp.Ns, H, n);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Head against flow on logarithmic axes. With the generator speed fixed at \(n=${fmt(n, 1)}\) rpm (${Math.round(v.p)} pole pairs at 50 Hz), every line of constant specific speed \(N_s=n\sqrt{P}/H^{5/4}\) is straight, and the bands between them belong to different runners. Dashed diagonals are lines of equal power. Drag the gold site; change the pole pairs and watch the bands slide.`, tx`対数目盛りで描いた、落差と流量の図です。発電機の回転数を \(n=${fmt(n, 1)}\) rpm（50 Hz で ${Math.round(v.p)} 極対）に固定すると、比速度 \(N_s=n\sqrt{P}/H^{5/4}\) が一定の線はどれも直線になり、その間の帯がそれぞれのランナーに対応します。破線の斜線は出力が等しい線です。金色の地点をドラッグしてください。極対数を変えると、帯がずれていきます。`));
      const f = L.fig(c1, { x: [-1, 3], y: [0, 3.6], aspect: 0.86, maxH: 460, xlabel: T(tx`flow \(Q\) (\(\mathrm{m^3/s}\))`, tx`流量 \(Q\)（\(\mathrm{m^3/s}\)）`), ylabel: T(tx`head \(H\) (m)`, tx`落差 \(H\)（m）`), ticksX: [[-1, '0.1'], [0, '1'], [1, '10'], [2, '100'], [3, '1000']], ticksY: [[0, '1'], [1, '10'], [2, '100'], [3, '1000']] });
      const cN = (Ns) => Math.log10((1000 * (Ns / n) ** 2) / (0.9 * RHO * G));   // log Q = cN + 1.5 log H on a line of constant Ns
      for (const t of ['pelton', 'pelton-multi', 'francis', 'kaplan']) {
        const y0 = Math.max(0, Math.log10(HEAD[t][0])), y1 = Math.min(3.28, Math.log10(HEAD[t][1])), a = cN(Math.max(LIM[t][0], 1)), b = cN(LIM[t][1]);
        const poly = clipX([[a + 1.5 * y0, y0], [b + 1.5 * y0, y0], [b + 1.5 * y1, y1], [a + 1.5 * y1, y1]], -1, 3);
        if (poly.length < 3) continue;
        f.poly(poly, { c: TCOL[t][0], fo: TCOL[t][1], w: 1, layer: 'under' });
        const cx = poly.reduce((s, p) => s + p[0], 0) / poly.length, cy = poly.reduce((s, p) => s + p[1], 0) / poly.length;
        if (t !== 'pelton-multi') { let lx = clamp(cx, -0.7, 2.7), ly = clamp(cy, 0.2, 3.1); if (Math.hypot(lx - Math.log10(Q), ly - Math.log10(H)) < 0.35) ly += ly > 1.6 ? -0.4 : 0.4; f.text(lx, ly, T(TNAME[t][0], TNAME[t][1]), { small: true, layer: 'main' }); }
      }
      for (const PMW of [1, 10, 100, 1000]) { const k = Math.log10((PMW * 1e6) / (0.9 * RHO * G)); f.line([[-1, k + 1], [3, k - 3]], { c: 'muted', w: 1, dash: '5 4', op: 0.8 }); const xl = clamp(k - 2.9, -0.95, 2.6); f.text(xl, k - xl, `${PMW} MW`, { small: true, anchor: 'start', dx: 4, dy: -2, c: 'muted', layer: 'main' }); }
      f.handle(Math.log10(Q), Math.log10(H), { c: 'hl', bounds: [-1, 3, Math.log10(2), Math.log10(1800)], label: T('site', '地点'), onDrag: (x, y) => { const Qn = 10 ** x, Hn = 10 ** y; ctx.set('Q', clamp(Qn < 10 ? Math.round(Qn * 10) / 10 : Math.round(Qn), 0.1, 1000), true); ctx.set('H', clamp(Math.round(Hn), 2, 1800)); } });
      L.h('p', 'lab-cap', c2, T(tx`The runner for this site, turning at its shaft speed slowed 20 times${type === 'none' ? '' : `, drawn ${type === 'kaplan' || type === 'francis' ? 'from above' : 'from the side'}`}. Pelton wheels suit high heads and small flows, Francis runners the middle, and propeller-like Kaplan runners low heads with huge flows.`, tx`この地点に合うランナーで、軸の回転を 20 分の 1 の速さにして${type === 'none' ? '' : type === 'kaplan' || type === 'francis' ? '上から' : '横から'}描いています。ペルトン水車は高落差で小流量、フランシス水車はその中間、プロペラに似たカプラン水車は低落差で非常に大きな流量に向いています。`));
      const g = L.fig(c2, { x: [-1.25, 1.25], y: [-1.25, 1.25], equal: true, axes: false, grid: false, maxH: 330 });
      L.legend(ctx.host, [{ c: 'c2', kind: 'fill', label: T('Pelton (single and several jets)', 'ペルトン（単ノズルと多ノズル）') }, { c: 'c1', kind: 'fill', label: T('Francis', 'フランシス') }, { c: 'c3', kind: 'fill', label: T('Kaplan', 'カプラン') }, { c: 'muted', dash: true, label: T('equal power', '等出力線') }]);
      ctx.readout([
        { k: T(tx`power \(P=\eta\rho gQH\) (\(\eta=0.9\))`, tx`出力 \(P=\eta\rho gQH\)（\(\eta=0.9\)）`), v: tx`\(${fmt(sp.P / 1000, 2)}\ \mathrm{MW}\)` },
        { k: T('shaft speed', '軸の回転数'), v: tx`\(${fmt(n, 1)}\ \mathrm{rpm}\)` },
        { k: T(tx`specific speed \(N_s\) (dimensionless \(\Omega_s\))`, tx`比速度 \(N_s\)（無次元の \(\Omega_s\)）`), v: tx`\(${fmt(sp.Ns, 1)}\ (${fmt(sp.Om, 3)})\)`, tone: 'key' },
        { k: T('runner', 'ランナー'), v: T(TNAME[type][0], TNAME[type][1]), tone: type === 'none' ? 'warn' : 'good' },
        { k: T(tx`runner diameter \(D=60K_u\sqrt{2gH}/\pi n\)`, tx`ランナーの直径 \(D=60K_u\sqrt{2gH}/\pi n\)`), v: type === 'none' ? '' : tx`\(${fmt(Dm, 2)}\ \mathrm{m}\)` },
      ], type === 'none'
        ? T('No standard runner fits this head and specific speed together. Choose a different generator speed (more or fewer poles), split the flow between several units, or use a different machine.', 'この落差と比速度の組み合わせに合う標準的なランナーはありません。発電機の回転数（極対数）を変えるか、流量を複数の機械に分けるか、別の機械を使います。')
        : T(tx`Specific speed is the speed of a geometrically similar machine scaled to make 1 kW from 1 m of head. It depends only on the shape of the runner, so it sorts machines into families: slow, narrow-bladed Peltons at small \(N_s\), wide-open propellers at large \(N_s\).`, tx`比速度は、幾何学的に相似な機械を、落差 1 m で 1 kW を出すように縮尺したときの回転数です。ランナーの形だけで決まるので、機械を系統に分けられます。\(N_s\) が小さいと遅く翼の狭いペルトン、大きいと大きく開いたプロペラになります。`));
      st.anim = L.animator(ctx.host, (dt, t, lab) => { drawRunner(g, type, -((t * n) / 60 / 20) * TAU, sp.Ns); lab.textContent = T(`slowed 20 times; real speed ${fmt(n, 0)} rpm`, `20 分の 1 の速さ、実際の回転数 ${fmt(n, 0)} rpm`); }, { autoplay: false, initialT: 0 });
      drawRunner(g, type, 0, sp.Ns);
    },
  };

  /* ================= 3. dam thrust and water hammer ================= */
  const DAM = { H: 160, crest: 8, slope: 0.8 };   // height (m), crest width, downstream slope (horizontal per vertical)
  D['hydro-dam-hammer'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const h = v.h, Th = thrust(h), S = hammer(h, v.v0, v.tc), a = S.a, pk = S.hist.reduce((m, q) => (q[1] > m[1] ? q : m)), iPk = S.hist.indexOf(pk);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`A concrete gravity dam in section, to scale. Water pressure grows linearly with depth (the blue triangle), so the total thrust on each meter of dam is \(\rho gh^2/2\), acting a third of the way up. The penstock (dark) leaves through the dam to a valve at the powerhouse; it is ${PIPE.L} m long, shortened here. Drag the water surface to change the depth.`, tx`コンクリートの重力式ダムの断面で、縮尺どおりです。水圧は深さに比例して増える（青い三角形）ので、ダム 1 m あたりの全推力は \(\rho gh^2/2\) で、高さの 3 分の 1 の所に作用します。水圧管路（暗い線）はダムを抜けて発電所の弁まで続きます。長さは ${PIPE.L} m ですが、ここでは短く描いています。水面をドラッグすると水深が変わります。`));
      const f = L.fig(c1, { x: [-150, 190], y: [-30, 175], equal: true, axes: false, grid: false, maxH: 420 });
      const toe = DAM.crest + DAM.slope * DAM.H;
      f.rect(-150, -30, 340, 30, { c: 'muted', fill: 'muted', fo: 0.25, nostroke: true, layer: 'under' });
      f.poly([[-150, 0], [0, 0], [0, h], [-150, h]], { c: 'c1', fill: 'c1', fo: 0.16, w: 0, layer: 'under' });
      f.poly([[0, 0], [0, DAM.H], [DAM.crest, DAM.H], [toe, 0]], { c: 'ink', fill: 'muted', fo: 0.45, w: 1.6 });
      const pmax = 95;   // drawn width of the pressure triangle at 150 m depth (in meters of the drawing)
      f.poly([[0, 0], [-pmax * (h / 150), 0], [0, h]], { c: 'c1', fill: 'c1', fo: 0.3, w: 1.4 });
      for (let z = h - 10; z > 0; z -= 15) f.arrow([-pmax * ((h - z) / 150), z], [-1, z], { c: 'c1', w: 1.2 });
      f.arrow([-pmax * (h / 150) * 0.9 - 25, h / 3], [-2, h / 3], { c: 'c2', w: 3.2 });
      f.text(-pmax * (h / 150) * 0.9 - 25, h / 3, tx`\(F\)`, { small: true, dy: -8, anchor: 'start', layer: 'main' });
      f.seg([toe + 6, 0], [toe + 6, h / 3], { c: 'c2', w: 1, dash: '3 3' }); f.text(toe + 8, h / 6, tx`\(h/3\)`, { small: true, anchor: 'start', layer: 'main' });
      f.line([[2, 6], [toe - 8, 6], [toe + 25, 3]], { c: 'ink', w: 4 }); f.rect(toe + 25, -2, 22, 16, { c: 'ink', fill: 'muted', fo: 0.6 });
      f.text(toe + 36, 18, T('valve', '弁'), { small: true, layer: 'main' });
      f.handle(-60, h, { c: 'hl', axis: 'y', bounds: [-150, 0, 10, 150], label: T('water surface', '水面'), onDrag: (x, y) => ctx.set('h', clamp(Math.round(y), 10, 150)) });
      L.h('p', 'lab-cap', c2, T(tx`Head at the valve while it closes in \(t_c=${fmt(v.tc, 1)}\) s. A pressure wave runs up the pipe at \(a=${fmt(a, 0)}\) m/s, reflects at the reservoir and returns after \(2L/a=${fmt(S.Tr, 2)}\) s. Closing faster than that gives the full Joukowsky rise \(a\,v_0/g\).`, tx`弁が \(t_c=${fmt(v.tc, 1)}\) s で閉じる間の、弁での水頭です。圧力波は \(a=${fmt(a, 0)}\) m/s で管を上り、貯水池で反射して \(2L/a=${fmt(S.Tr, 2)}\) s 後に戻ってきます。それより速く閉じると、ジュコーフスキーの上昇 \(a\,v_0/g\) がそのまま現れます。`));
      const yTop = Math.max(h + S.dHj, S.Hpeak) * 1.16, yBot = Math.min(0, ...S.hist.map((q) => q[1])) - 30;
      const g = L.fig(c2, { x: [0, S.tEnd], y: [yBot, yTop], aspect: 0.6, maxH: 240, xlabel: T(tx`time \(t\) (s)`, tx`時間 \(t\)（s）`), ylabel: 'm' });
      g.hline(0, { c: 'muted', w: 1 }); g.hline(h, { c: 'muted', dash: '4 4', w: 1 }); g.hline(h + S.dHj, { c: 'c2', dash: '6 4', w: 1.3 });
      g.text(S.tEnd, h + S.dHj, T('Joukowsky', 'ジュコーフスキー'), { small: true, anchor: 'end', dy: -6, layer: 'main' });
      g.rect(0, yBot, Math.min(v.tc, S.tEnd), yTop - yBot, { c: 'c4', fill: 'c4', fo: 0.08, nostroke: true, layer: 'under' });
      g.line(S.hist, { c: 'c1', w: 2.2 });
      L.h('p', 'lab-cap', c2, T('Head along the penstock at the moment shown, from the reservoir (left) to the valve (right), with the highest and lowest heads it reaches.', '表示している瞬間の、水圧管路に沿った水頭です。左が貯水池、右が弁で、到達する最高と最低の水頭も示しています。'));
      const pf = L.fig(c2, { x: [0, PIPE.L], y: [yBot, yTop], aspect: 0.42, maxH: 180, xlabel: T(tx`distance along the pipe \(x\) (m)`, tx`管に沿った距離 \(x\)（m）`) });
      const xs = L.seq(S.N + 1, (i) => i * S.dx);
      pf.area(xs.map((x, i) => [x, S.Hmax[i]]), { c: 'c2', fo: 0.12, base: 0 }); pf.line(xs.map((x, i) => [x, S.Hmax[i]]), { c: 'c2', w: 1.2, dash: '4 3' }); pf.line(xs.map((x, i) => [x, S.Hmin[i]]), { c: 'c3', w: 1.2, dash: '4 3' });
      const show = (k) => { g.clear('over'); pf.clear('over'); const q = S.hist[k]; g.dot(q[0], q[1], { c: 'hl', r: 5 }); pf.line(xs.map((x, i) => [x, S.frames[k][i]]), { c: 'c1', w: 2.6, layer: 'over' }); };
      show(iPk);
      L.legend(ctx.host, [{ c: 'c1', label: T('head', '水頭') }, { c: 'c2', dash: true, label: T('static plus Joukowsky rise; highest head', '静水頭とジュコーフスキーの上昇、最高水頭') }, { c: 'c3', dash: true, label: T('lowest head', '最低水頭') }, { c: 'c4', kind: 'fill', label: T('valve closing', '弁が閉じている間') }]);
      const pMax = (RHO * G * S.Hpeak) / 1e6, hoop = (pMax * PIPE.D) / (2 * PIPE.e);
      ctx.readout([
        { k: T(tx`thrust per meter \(F=\rho gh^2/2\), at \(h/3\)`, tx`1 m あたりの推力 \(F=\rho gh^2/2\)、\(h/3\) の高さ`), v: tx`\(${fmt(Th.F / 1e6, 1)}\ \mathrm{MN/m},\ ${fmt(Th.y, 1)}\ \mathrm{m}\)` },
        { k: T('overturning moment about the heel', 'かかとのまわりの転倒モーメント'), v: tx`\(${fmt(Th.M / 1e6, 0)}\ \mathrm{MN\,m/m}\)` },
        { k: T(tx`wave speed \(a\), return time \(2L/a\)`, tx`波の速さ \(a\)、往復時間 \(2L/a\)`), v: tx`\(${fmt(a, 0)}\ \mathrm{m/s},\ ${fmt(S.Tr, 2)}\ \mathrm{s}\)` },
        { k: T(tx`Joukowsky rise \(av_0/g\)`, tx`ジュコーフスキーの上昇 \(av_0/g\)`), v: tx`\(${fmt(S.dHj, 0)}\ \mathrm{m}\)` },
        { k: T('highest head; pressure; hoop stress', '最高水頭、圧力、円周応力'), v: tx`\(${fmt(S.Hpeak, 0)}\ \mathrm{m};\ ${fmt(pMax, 2)}\ \mathrm{MPa};\ ${fmt(hoop, 0)}\ \mathrm{MPa}\)`, tone: hoop > 250 ? 'warn' : 'key' },
      ], S.cav
        ? T(tx`The returning low-pressure wave pulled the head down to the vapor pressure, about 10 m below atmospheric, and the water column tore away from the valve, leaving a cavity. When the cavity collapses the columns slam together, and the spike can exceed the first surge. Engineers avoid this by closing slowly or by fitting surge tanks and air valves.`, tx`戻ってきた低圧の波が水頭を蒸気圧、つまり大気圧より約 10 m 低い所まで引き下げ、水柱が弁から引きはがされて空洞ができました。空洞がつぶれると水柱どうしが激しくぶつかり、そのスパイクは最初のサージを上回ることがあります。技術者は、ゆっくり閉じるか、サージタンクや空気弁を設けてこれを避けます。`)
        : v.tc < S.Tr
        ? T(tx`The valve shuts before the first reflection can come back, so the water column is stopped all at once: the rise is the full \(av_0/g\) regardless of how quickly the valve moved. Penstock valves are made to close slowly for this reason.`, tx`最初の反射波が戻る前に弁が閉まるので、水柱は一度に止められます。上昇は、弁の動きの速さによらず \(av_0/g\) のすべてになります。水圧管路の弁がゆっくり閉まるように作られているのはこのためです。`)
        : T(tx`The valve closes over several round trips of the wave, so the returning low-pressure reflections cancel much of the rise. The peak falls roughly as \(2Lv_0/gt_c\).`, tx`弁は波の往復の何回分もの時間をかけて閉じるので、戻ってくる低圧の反射波が上昇の大部分を打ち消します。ピークはおおよそ \(2Lv_0/gt_c\) のように下がります。`));
      st.anim = L.animator(ctx.host, (dt, t, lab) => { const k = Math.min(S.hist.length - 1, Math.round((t * 0.25) / S.dt)); show(k); lab.textContent = T(`time ${fmt(S.hist[k][0], 2)} s, shown at a quarter of real speed`, `時間 ${fmt(S.hist[k][0], 2)} s、実際の 4 分の 1 の速さで表示`); return k < S.hist.length - 1; }, { autoplay: false, once: true, initialT: (iPk * S.dt) / 0.25 });
    },
  };
})();
