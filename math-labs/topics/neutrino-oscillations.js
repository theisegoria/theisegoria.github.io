'use strict';
(() => {
  const L = window.Lab, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * 1. Two flavors: P(e -> mu) = sin^2 2theta sin^2(1.267 dm2 L/E) with dm2 in eV^2 and L/E in km/GeV. On the flavor sphere
   *    (nu_e at the north pole) the state precesses about the nu_1 direction (sin 2theta, 0, cos 2theta) through the angle 2 Delta.
   * 2. Three flavors in vacuum with the standard parameterization of the PMNS matrix; P = delta - 4 sum Re X sin^2 D + 2 sum Im X
   *    sin 2D with X = U*_ai U_bi U_aj U*_bj; antineutrinos use U*. A relative spread r in L/E damps the oscillating parts by
   *    exp(-2 (r D)^2) (Gaussian average).
   * 3. Two-flavor MSW in the Sun: A = 2 sqrt2 G_F n_e E = 2 E (7.63e-14 eV) rho Y_e; cos 2theta_m = (cos 2theta - x)/R with
   *    x = A/dm2, R = sqrt((cos 2theta - x)^2 + sin^2 2theta). Adiabatic, incoherent survival P_ee = (1 + cos 2theta cos 2theta_m0)/2.
   *    Exponential solar profile rho Y_e = 100 exp(-10.54 r/R_sun); adiabaticity gamma = (dm2/2E)(sin^2 2theta/cos 2theta) h.
   */
  const K127 = 1.26693;   // dm2[eV^2] L[km] / E[GeV] -> phase
  const P2 = (th, dm2, LE) => Math.sin(2 * th) ** 2 * Math.sin(K127 * dm2 * LE) ** 2;
  const firstMax = (dm2) => PI / (2 * K127 * dm2);
  const rotate = (v, k, a) => { const c = Math.cos(a), s = Math.sin(a), d = k[0] * v[0] + k[1] * v[1] + k[2] * v[2], x = [k[1] * v[2] - k[2] * v[1], k[2] * v[0] - k[0] * v[2], k[0] * v[1] - k[1] * v[0]]; return [0, 1, 2].map((i) => v[i] * c + x[i] * s + k[i] * d * (1 - c)); };
  const axis1 = (th) => [Math.sin(2 * th), 0, Math.cos(2 * th)];
  const bloch = (th, dm2, LE) => rotate([0, 0, 1], axis1(th), 2 * K127 * dm2 * LE);
  // complex helpers [re, im]
  const cm = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], cj = (a) => [a[0], -a[1]], ca = (a, b) => [a[0] + b[0], a[1] + b[1]], cs = (a, k) => [a[0] * k, a[1] * k];
  const NUFIT = { s12: 0.307, s23: 0.55, s13: 0.022, dm21: 7.53e-5, dm31N: 2.511e-3, dm31I: -2.415e-3 };
  function pmns(s12sq, s23sq, s13sq, d) {
    const s12 = Math.sqrt(s12sq), c12 = Math.sqrt(1 - s12sq), s23 = Math.sqrt(s23sq), c23 = Math.sqrt(1 - s23sq), s13 = Math.sqrt(s13sq), c13 = Math.sqrt(1 - s13sq);
    const ep = [Math.cos(d), Math.sin(d)], em = [Math.cos(d), -Math.sin(d)];
    return [
      [[c12 * c13, 0], [s12 * c13, 0], cs(em, s13)],
      [ca([-s12 * c23, 0], cs(ep, -c12 * s23 * s13)), ca([c12 * c23, 0], cs(ep, -s12 * s23 * s13)), [s23 * c13, 0]],
      [ca([s12 * s23, 0], cs(ep, -c12 * c23 * s13)), ca([-c12 * s23, 0], cs(ep, -s12 * c23 * s13)), [c23 * c13, 0]],
    ];
  }
  function prob3(U, a, b, LE, m2, anti = false, r = 0) {   // m2 = [0, dm21, dm31]
    const V = anti ? U.map((row) => row.map(cj)) : U;
    let P = a === b ? 1 : 0;
    for (let i = 1; i < 3; i++) for (let j = 0; j < i; j++) {
      const X = cm(cm(cj(V[a][i]), V[b][i]), cm(V[a][j], cj(V[b][j]))), Dl = K127 * (m2[i] - m2[j]) * LE, damp = Math.exp(-2 * (r * Dl) ** 2);
      P += -4 * X[0] * (1 - Math.cos(2 * Dl) * damp) / 2 + 2 * X[1] * Math.sin(2 * Dl) * damp;
    }
    return P;
  }
  const masses = (ord) => [0, NUFIT.dm21, ord ? NUFIT.dm31I : NUFIT.dm31N];
  const jarlskog = (U) => cm(cm(U[0][0], U[1][1]), cm(cj(U[0][1]), cj(U[1][0])))[1];
  // MSW
  const VCC = 7.63e-14, HSUN = 6.957e8 / 10.54, HC_EVM = 1.97327e-7;
  const xOf = (EMeV, rhoYe, dm2) => (2 * EMeV * 1e6 * VCC * rhoYe) / dm2;
  function matter(th, x) { const c2 = Math.cos(2 * th), s2 = Math.sin(2 * th), R = Math.hypot(c2 - x, s2); return { c2m: (c2 - x) / R, s2m: s2 / R, R, thm: 0.5 * Math.atan2(s2, c2 - x) }; }
  const pee = (th, x0) => 0.5 * (1 + Math.cos(2 * th) * matter(th, x0).c2m);
  const rhoRes = (th, EMeV, dm2) => (dm2 * Math.cos(2 * th)) / (2 * EMeV * 1e6 * VCC);
  const rhoSun = (r) => 100 * Math.exp(-10.54 * r);
  const gammaAd = (th, EMeV, dm2) => ((dm2 / (2 * EMeV * 1e6)) / HC_EVM) * (Math.sin(2 * th) ** 2 / Math.cos(2 * th)) * HSUN;

  const M = { K127, P2, firstMax, rotate, axis1, bloch, pmns, prob3, masses, jarlskog, NUFIT, xOf, matter, pee, rhoRes, rhoSun, gammaAd, VCC };
  (window.LabModels = window.LabModels || {})['neutrino-oscillations'] = M;
  if (!L.fig) return; // model-only load (checks)
  const T = L.T, fmt = L.fmt;

  /* ================= 1. Two flavors on the flavor sphere (3D) ================= */
  const LEMAX = 2000;
  function circlePath(th, n = 160) {   // the full precession circle of a state born as nu_e
    const k = axis1(th);
    return L.seq(n + 1, (i) => rotate([0, 0, 1], k, (TAU * i) / n));
  }
  function flatSphere(host, th, s) {
    const f = L.fig(host, { x: [-1.45, 1.45], y: [-1.35, 1.45], equal: true, axes: false, maxH: 400 });
    f.circle(0, 0, 1, { c: 'muted', w: 1.2 });
    const k = axis1(th);
    f.seg([-k[0], -k[2]], [k[0], k[2]], { c: 'c3', w: 2, dash: '5 4' });
    f.line(circlePath(th).map((p) => [p[0], p[2]]), { c: 'c1', w: 1.6 });
    f.arrow([0, 0], [s[0], s[2]], { c: 'hl', w: 2.6 });
    f.text(0, 1, tx`\(\nu_e\)`, { dy: -8, anchor: 'middle' }); f.text(0, -1, tx`\(\nu_\mu\)`, { dy: 18, anchor: 'middle' });
    f.text(k[0], k[2], tx`\(\nu_1\)`, { dx: 8, anchor: 'start', c: 'c3' });
    return f;
  }
  D['nu-two-flavor'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g1 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const th = v.theta * DEG, dm2 = v.dm2 * 1e-3, LE = v.LE, Dl = K127 * dm2 * LE, P = P2(th, dm2, LE), s = bloch(th, dm2, LE), fm = firstMax(dm2);
      st.th = th; st.s = s;
      L.setText(st.cap1, T(tx`The flavor sphere: \(\nu_e\) at the top, \(\nu_\mu\) at the bottom. The state (gold) starts at \(\nu_e\) and precesses about the \(\nu_1\) axis (teal) round the blue circle; its height is the flavor content. Drag the teal knob to change the mixing angle.`, tx`フレーバー球：上が \(\nu_e\)、下が \(\nu_\mu\) です。状態（金色）は \(\nu_e\) から出発し、\(\nu_1\) の軸（青緑）の周りを青い円に沿って歳差運動します。高さがフレーバーの中身を表します。青緑のつまみをドラッグすると混合角が変わります。`));
      L.setText(st.cap2, T(tx`The probability of finding \(\nu_\mu\) against \(L/E\). The first maximum is at \(L/E=${fmt(fm, 3)}\) km/GeV; the dashed line is the average \(\tfrac12\sin^22\theta\) that a spread of energies would give. Drag the gold point.`, tx`\(\nu_\mu\) を見いだす確率を \(L/E\) に対して描いています。最初の極大は \(L/E=${fmt(fm, 3)}\) km/GeV にあります。破線は、エネルギーに広がりがあるときの平均 \(\tfrac12\sin^22\theta\) です。金色の点をドラッグしてください。`));
      st.g1.replaceChildren(); st.leg.replaceChildren();
      const f = L.fig(st.g1, { x: [0, LEMAX], y: [0, 1.05], aspect: 0.62, maxH: 330, xlabel: T(tx`\(L/E\) (km/GeV)`, tx`\(L/E\)（km/GeV）`), ylabel: tx`\(P(\nu_e\to\nu_\mu)\)` });
      f.area(L.sample(0, LEMAX, 600, (x) => [x, P2(th, dm2, x)]), { c: 'c1', fo: 0.12, base: 0 });
      f.line(L.sample(0, LEMAX, 600, (x) => [x, P2(th, dm2, x)]), { c: 'c1', w: 2.2 });
      f.hline(0.5 * Math.sin(2 * th) ** 2, { c: 'muted', w: 1.2, dash: '5 4' });
      if (fm < LEMAX) f.vline(fm, { c: 'c3', w: 1, dash: '2 4', layer: 'under' });
      f.handle(LE, P, { c: 'hl', axis: 'x', bounds: [0, LEMAX, 0, 1], label: tx`\(L/E\)`, onDrag: (x) => ctx.set('LE', clamp(Math.round(x / 5) * 5, 0, LEMAX)) });
      L.legend(st.leg, [{ c: 'hl', label: T('the neutrino state', 'ニュートリノの状態') }, { c: 'c1', label: T(tx`precession circle; \(P(\nu_e\to\nu_\mu)\)`, tx`歳差運動の円、\(P(\nu_e\to\nu_\mu)\)`) }, { c: 'c3', label: T(tx`mass-state axis \(\nu_1\), \(\nu_2\)`, tx`質量状態の軸 \(\nu_1\)、\(\nu_2\)`) }, { c: 'muted', dash: true, label: T(tx`average \(\tfrac12\sin^22\theta\)`, tx`平均 \(\tfrac12\sin^22\theta\)`) }]);
      ctx.readout([
        { k: T(tx`\(\sin^22\theta\)`, tx`\(\sin^22\theta\)`), v: fmt(Math.sin(2 * th) ** 2, 4) },
        { k: T(tx`phase \(\Delta=1.267\,\Delta m^2L/E\)`, tx`位相 \(\Delta=1.267\,\Delta m^2L/E\)`), v: tx`\(${fmt(Dl, 4)}\ \mathrm{rad}\)` },
        { k: tx`\(P(\nu_e\to\nu_\mu)\)`, v: fmt(P, 4), tone: 'key' },
        { k: tx`\(P(\nu_e\to\nu_e)\)`, v: fmt(1 - P, 4) },
        { k: T('baseline for a 1 GeV beam', '1 GeV のビームの基線'), v: tx`\(${fmt(LE, 4)}\ \mathrm{km}\)` },
      ], Math.abs(v.theta - 45) < 0.3
        ? T('Maximal mixing: the axis lies on the equator and the circle passes through both poles, so the neutrino converts completely at each maximum.', '最大混合です。軸が赤道上にあり、円が両極を通るので、ニュートリノは各極大で完全に変換します。')
        : T(tx`The circle never reaches \(\nu_\mu\): the most the neutrino can convert is \(\sin^22\theta=${fmt(Math.sin(2 * th) ** 2, 3)}\).`, tx`円は \(\nu_\mu\) に届きません。変換できるのは最大でも \(\sin^22\theta=${fmt(Math.sin(2 * th) ** 2, 3)}\) です。`));
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.95, maxH: 470, camera: [3.4, -3.6, 1.8], target: [0, 0, 0], fov: 31,
        label: T('3D flavor sphere with the precessing neutrino state. Drag to rotate; drag the teal knob to change the mixing angle.', '歳差運動するニュートリノの状態を示す 3D のフレーバー球。ドラッグで回転、青緑のつまみで混合角を変えられます。'),
        init(S) {
          st.flat = false; st.ph = 0;
          const TH = S.THREE;
          S.add(new TH.Mesh(new TH.SphereGeometry(1, 72, 48), S.mat('c1', { opacity: 0.1, rough: 0.2, coat: 0.6 })));
          const segs = [];
          for (let k = 1; k < 6; k++) { const a = (k * PI) / 6, z = Math.cos(a), r = Math.sin(a); for (let i = 0; i < 96; i++) segs.push([[r * Math.cos((TAU * i) / 96), r * Math.sin((TAU * i) / 96), z], [r * Math.cos((TAU * (i + 1)) / 96), r * Math.sin((TAU * (i + 1)) / 96), z]]); }
          S.lines(segs, { c: 'muted', opacity: 0.3, w: 1 });
          S.arrow([0, 0, -1.3], [0, 0, 2.6], { c: 'muted', r: 0.008, noShadow: true });
          S.label(tx`\(\nu_e\)`, [0.2, 0, 1.12], {}); S.label(tx`\(\nu_\mu\)`, [0, 0, -1.42], {});
          st.axis = S.tube([[0, 0, 0], [0, 0, 1]], { r: 0.012, c: 'c3' });
          st.circ = S.tube(circlePath(th), { r: 0.014, c: 'c1', closed: true });
          st.disc = S.surface((u, w) => [0, 0, 0], { u: [0, 1], v: [0, 1], nu: 2, nv: 96, c: 'c1', opacity: 0.16, rough: 0.6 });
          st.sA = S.arrow([0, 0, 0], s, { c: 'hl', r: 0.03, glow: 0.2 });
          st.tracer = S.sphere([0, 0, 1], 0.035, { c: 'hl' });
          st.knob = S.handle(axis1(th), { c: 'c3', r: 0.07, sphere: [[0, 0, 0], 1], onDrag: (q) => { const pol = Math.acos(clamp(q.z / q.length(), -1, 1)); const deg = clamp(Math.round((pol / 2 / DEG) * 2) / 2, 0, 90); ctx.set('theta', deg); return axis1(deg * DEG); } });
          st.l1 = S.label(tx`\(\nu_1\)`, [0, 0, 0], { c: 'c3' }); st.l2 = S.label(tx`\(\nu_2\)`, [0, 0, 0], { c: 'c3' });
          S.animate((dt) => { if (S.reduced()) return false; st.ph = (st.ph + Math.min(dt, 0.05) / 4) % 1; st.tracer.at(rotate([0, 0, 1], axis1(st.th), TAU * st.ph)); S.invalidate(); return true; });
        },
        update(S) {
          const t = st.th, k = axis1(t), c = circlePath(t), ctr = k.map((x) => x * k[2]);
          st.axis.update([[-k[0], -k[1], -k[2]].map((x) => x * 1.25), k.map((x) => x * 1.25)]);
          st.circ.update(c);
          st.disc.update((u, w) => { const p = c[Math.min(c.length - 1, Math.round(w * (c.length - 1)))]; return [ctr[0] + u * (p[0] - ctr[0]), ctr[1] + u * (p[1] - ctr[1]), ctr[2] + u * (p[2] - ctr[2])]; });
          st.sA.set([0, 0, 0], st.s); st.knob.at(k);
          st.l1.set(k.map((x) => x * 1.18)); st.l2.set(k.map((x) => -x * 1.18));
          st.tracer.at(rotate([0, 0, 1], k, TAU * st.ph));
          S.invalidate();
        },
        fallback() { st.flat = true; st.v3.replaceChildren(); flatSphere(st.v3, th, s); },
      });
    },
  };

  /* ================= 2. Three flavors ================= */
  const CHANS = [[0, 0], [1, 0], [1, 1]], RES = 0.03;
  const EXPTS = [[[2.61, 'Daya Bay'], [4.65, 'KamLAND']], [[2.69, 'T2K']], [[2.69, 'T2K'], [4.1, T('upward atmospheric', '下からの大気ニュートリノ')]]];
  D['nu-three-flavor'] = {
    render(ctx, v) {
      const chan = Math.round(v.chan), [a, b] = CHANS[chan], d = v.dcp * DEG, ord = Math.round(v.ord), m2 = masses(ord);
      const N = NUFIT, U = pmns(N.s12, N.s23, N.s13, d), J = jarlskog(U), LE = 10 ** v.lx;
      const Pn = prob3(U, a, b, LE, m2, false, RES), Pa = prob3(U, a, b, LE, m2, true, RES);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const names = [[tx`\bar\nu_e\to\bar\nu_e`, 'reactor'], [tx`\nu_\mu\to\nu_e`, 'appearance'], [tx`\nu_\mu\to\nu_\mu`, 'disappearance']];
      L.h('p', 'lab-cap', c1, T(tx`\(P(${names[chan][0]})\) against \(L/E\) on a logarithmic scale, for neutrinos (blue) and antineutrinos (orange, dashed), with a 3% spread in \(L/E\). Gold: drag along \(L/E\). Markers show where real experiments sit.`, tx`\(P(${names[chan][0]})\) を、対数目盛りの \(L/E\) に対して、ニュートリノ（青）と反ニュートリノ（オレンジの破線）について描いています。\(L/E\) には 3% の広がりを入れています。金色の点は \(L/E\) に沿ってドラッグできます。目印は実際の実験の位置です。`));
      const X1 = chan === 1 ? 3.5 : 5, pts = (anti) => L.sample(1, X1, 900, (x) => [x, prob3(U, a, b, 10 ** x, m2, anti, RES)]), pn = pts(false), pa = pts(true);
      const ymax = chan === 1 ? Math.min(1.05, 1.1 * Math.max(...pn.map((p) => p[1]), ...pa.map((p) => p[1]))) : 1.05, ymin = 0;
      const f = L.fig(c1, { x: [1, X1], y: [ymin, ymax], aspect: 0.68, maxH: 400, xlabel: T(tx`\(L/E\) (km/GeV)`, tx`\(L/E\)（km/GeV）`), ylabel: T('probability', '確率'), ticksX: [[1, '10'], [2, '100'], [3, '1000'], [4, '10 000'], [5, '100 000']].filter((t) => t[0] <= X1) });
      for (const [x, lab] of EXPTS[chan]) { f.vline(x, { c: 'c3', w: 1, dash: '2 4', layer: 'under' }); f.text(x, ymax, lab, { small: true, dx: 5, dy: 13, anchor: 'start', c: 'c3', layer: 'main' }); }
      f.line(pn, { c: 'c1', w: 2 });
      f.line(pa, { c: 'c2', w: 1.6, dash: '5 3' });
      f.handle(Math.min(v.lx, X1), Math.min(ymax, chan === 1 && v.lx > X1 ? prob3(U, a, b, 10 ** X1, m2, false, RES) : Pn), { c: 'hl', axis: 'x', bounds: [1, X1, ymin, ymax], label: tx`\(L/E\)`, onDrag: (x) => ctx.set('lx', clamp(Math.round(x * 100) / 100, 1, X1)) });
      L.h('p', 'lab-cap', c2, T(tx`The mixing matrix: each square has area \(|U_{\alpha i}|^2\), the share of mass state \(\nu_i\) in flavor \(\nu_\alpha\). Rows and columns each add to 1.`, tx`混合行列です。各正方形の面積は \(|U_{\alpha i}|^2\) で、フレーバー \(\nu_\alpha\) に含まれる質量状態 \(\nu_i\) の割合です。行も列も、和は 1 です。`));
      const g = L.fig(c2, { x: [-0.9, 3.05], y: [-0.25, 3.55], equal: true, axes: false, grid: false, maxH: 300 });
      const fl = [tx`\(\nu_e\)`, tx`\(\nu_\mu\)`, tx`\(\nu_\tau\)`], ms = [tx`\(\nu_1\)`, tx`\(\nu_2\)`, tx`\(\nu_3\)`];
      for (let i = 0; i < 3; i++) {
        g.text(i + 0.5, 3.12, ms[i], { anchor: 'middle', c: 'muted', layer: 'main' });
        g.text(-0.15, 2.5 - i, fl[i], { anchor: 'end', dy: 5, c: 'muted', layer: 'main' });
        for (let j = 0; j < 3; j++) {
          const w = U[i][j][0] ** 2 + U[i][j][1] ** 2, sd = Math.sqrt(w) * 0.92, hi = (i === a || i === b) && chan !== 3;
          g.rect(j + 0.04, 2.04 - i, 0.92, 0.92, { c: 'muted', w: 0.8, fill: false });
          g.rect(j + 0.5 - sd / 2, 2.5 - i - sd / 2, sd, sd, { c: hi ? 'c1' : 'c4', fill: true, fo: 0.55, w: 1.2 });
          g.text(j + 0.5, 2.5 - i, fmt(w, 2), { small: true, anchor: 'middle', dy: 4, c: 'ink', layer: 'main' });
        }
      }
      L.legend(ctx.host, [{ c: 'c1', label: T('neutrinos; rows in this channel', 'ニュートリノ、このチャンネルの行') }, { c: 'c2', dash: true, label: T('antineutrinos', '反ニュートリノ') }, { c: 'c3', dash: true, label: T('experiments', '実験') }, { c: 'hl', label: tx`\(L/E\)` }]);
      const asym = (Pn - Pa) / Math.max(1e-12, Pn + Pa);
      ctx.readout([
        { k: T(tx`\(L/E\)`, tx`\(L/E\)`), v: tx`\(${fmt(LE, 4)}\ \mathrm{km/GeV}\)` },
        { k: T(tx`\(\Delta_{31}=1.267\,\Delta m^2_{31}L/E\)`, tx`\(\Delta_{31}=1.267\,\Delta m^2_{31}L/E\)`), v: tx`\(${fmt(K127 * m2[2] * LE, 4)}\ \mathrm{rad}\)` },
        { k: T('neutrinos', 'ニュートリノ'), v: fmt(Pn, 4), tone: 'key' },
        { k: T('antineutrinos', '反ニュートリノ'), v: fmt(Pa, 4) },
        { k: T(tx`asymmetry; Jarlskog \(J\)`, tx`非対称、ヤルスコグ \(J\)`), v: tx`\(${fmt(asym, 3)};\ J=${fmt(J, 3)}\)` },
      ], a === b
        ? T('A survival channel: the CP phase cancels, and neutrinos and antineutrinos disappear alike.', '生存のチャンネルです。CP 位相は打ち消し合い、ニュートリノと反ニュートリノは同じように消失します。')
        : Math.abs(J) < 1e-4
          ? T(tx`With \(\delta_{CP}=0\) or \(180^\circ\) the matrix is real and the two curves coincide.`, tx`\(\delta_{CP}=0\) または \(180^\circ\) では行列は実数で、二つの曲線は一致します。`)
          : T(tx`The phase pushes neutrinos and antineutrinos apart, by an amount proportional to \(J\) and largest near the first maximum.`, tx`位相はニュートリノと反ニュートリノを引き離します。その大きさは \(J\) に比例し、最初の極大の近くで最大です。`));
    },
  };

  /* ================= 3. MSW in the Sun ================= */
  const LR0 = -2.2, LR1 = 2.3;   // log10 of rho Y_e (g/cm^3) on the level diagram
  D['nu-msw-sun'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const th = Math.asin(Math.sqrt(v.s12)), dm2 = v.dm * 1e-5, E = 10 ** v.lE, x0 = xOf(E, v.rho, dm2), m0 = matter(th, x0), P = pee(th, x0);
      const rres = rhoRes(th, E, dm2), gam = gammaAd(th, E, dm2), c2 = Math.cos(2 * th), vac = 1 - 0.5 * Math.sin(2 * th) ** 2;
      const w1 = (1 + m0.c2m) / 2, w2 = 1 - w1;   // nu_e = cos thm nu1m + sin thm nu2m
      const row = L.h('div', 'lab-row is-wide', ctx.host), k1 = L.h('div', 'lab-col', row), k2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', k1, T(tx`Survival probability of solar electron neutrinos against energy, for neutrinos made at density \(\rho Y_e=${fmt(v.rho, 3)}\) g/cm\(^3\). Low energies keep the vacuum average; above a few MeV the resonance converts them toward \(\sin^2\theta_{12}\). Drag the gold point to change the energy.`, tx`太陽の電子ニュートリノの生存確率をエネルギーに対して描いています。ニュートリノは密度 \(\rho Y_e=${fmt(v.rho, 3)}\) g/cm\(^3\) の所で作られます。低いエネルギーでは真空での平均が保たれ、数 MeV より上では共鳴によって \(\sin^2\theta_{12}\) の方へ変換されます。金色の点をドラッグするとエネルギーが変わります。`));
      const f = L.fig(k1, { x: [-1, 1.3], y: [0, 1], aspect: 0.72, maxH: 400, xlabel: T(tx`neutrino energy \(E\) (MeV)`, tx`ニュートリノのエネルギー \(E\)（MeV）`), ylabel: tx`\(P_{ee}\)`, ticksX: [[-1, '0.1'], [-0.5, '0.3'], [0, '1'], [0.5, '3'], [1, '10'], [1.3, '20']] });
      for (const [lx, lab] of [[Math.log10(0.42), 'pp'], [Math.log10(0.862), 'Be-7'], [Math.log10(10), 'B-8']]) { f.vline(lx, { c: 'c3', w: 1, dash: '2 4', layer: 'under' }); f.text(lx, 1, lab, { small: true, dx: 4, dy: 13, anchor: 'start', c: 'c3', layer: 'main' }); }
      f.hline(vac, { c: 'muted', w: 1.2, dash: '5 4' }); f.hline(v.s12, { c: 'muted', w: 1.2, dash: '2 3' });
      f.text(-1, vac, T('vacuum average', '真空での平均'), { small: true, dx: 4, dy: -5, anchor: 'start', c: 'muted', layer: 'main' });
      f.text(1.3, v.s12, tx`\(\sin^2\theta_{12}\)`, { small: true, dx: -4, dy: 15, anchor: 'end', c: 'muted', layer: 'main' });
      f.line(L.sample(-1, 1.3, 300, (lx) => [lx, pee(th, xOf(10 ** lx, v.rho, dm2))]), { c: 'c1', w: 2.6 });
      f.handle(v.lE, P, { c: 'hl', axis: 'x', bounds: [-1, 1.3, 0, 1], label: tx`\(E\)`, onDrag: (lx) => ctx.set('lE', clamp(Math.round(lx * 100) / 100, -1, 1.3)) });
      L.h('p', 'lab-cap', k2, T(tx`The two matter states on the way out, against the density (eigenvalues about their mean, in units of \(\Delta m^2/4E\)). At production the electron neutrino is split between them (dot areas); each part rides its own curve through the resonance (dashed) to the vacuum.`, tx`外へ向かう途中の物質中の二つの状態を、密度に対して描いています（固有値の平均からの差、単位は \(\Delta m^2/4E\)）。生成時に電子ニュートリノは二つに分かれ（点の面積）、それぞれが自分の曲線に乗って共鳴（破線）を通り、真空へ出ます。`));
      const yl = Math.max(1.5, Math.hypot(c2 - xOf(E, 10 ** LR1, dm2), Math.sin(2 * th)) * 1.08);
      const g = L.fig(k2, { x: [LR1, LR0], y: [-yl, yl], aspect: 0.62, maxH: 280, xlabel: T(tx`density \(\rho Y_e\) (g/cm\(^3\)), core to surface`, tx`密度 \(\rho Y_e\)（g/cm\(^3\)）、中心から表面へ`), ticksX: [[2, '100'], [1, '10'], [0, '1'], [-1, '0.1'], [-2, '0.01']] });
      const R = (lr) => matter(th, xOf(E, 10 ** lr, dm2)).R;
      g.line(L.sample(LR0, LR1, 300, (lr) => [lr, R(lr)]), { c: 'c2', w: 2.4 });
      g.line(L.sample(LR0, LR1, 300, (lr) => [lr, -R(lr)]), { c: 'c1', w: 2.4 });
      g.text(LR0, R(LR0), tx`\(\nu_{2}\)`, { small: true, dx: -4, dy: -6, anchor: 'end', c: 'c2', layer: 'main' }); g.text(LR0, -R(LR0), tx`\(\nu_{1}\)`, { small: true, dx: -4, dy: 16, anchor: 'end', c: 'c1', layer: 'main' });
      const lres = Math.log10(rres);
      if (lres > LR0 && lres < LR1) { g.vline(lres, { c: 'c4', w: 1.2, dash: '4 3', layer: 'under' }); g.text(lres, yl, T('resonance', '共鳴'), { small: true, dx: 4, dy: 13, anchor: 'start', c: 'c4', layer: 'main' }); }
      const l0 = Math.log10(v.rho);
      g.vline(l0, { c: 'muted', w: 1, dash: '2 3', layer: 'under' });
      L.h('p', 'lab-cap', k2, T(tx`Electron-flavor probability along the way, averaged over the fast oscillations: \(\cos^2\theta_m^{(0)}\cos^2\theta_m+\sin^2\theta_m^{(0)}\sin^2\theta_m\).`, tx`途中での電子フレーバーの確率（速い振動について平均したもの）：\(\cos^2\theta_m^{(0)}\cos^2\theta_m+\sin^2\theta_m^{(0)}\sin^2\theta_m\)。`));
      const h = L.fig(k2, { x: [LR1, LR0], y: [0, 1], aspect: 0.3, maxH: 130, ylabel: tx`\(P_e\)`, ticksX: [[2, '100'], [1, '10'], [0, '1'], [-1, '0.1'], [-2, '0.01']] });
      const Pe = (lr) => { const m = matter(th, xOf(E, 10 ** lr, dm2)); return w1 * (1 + m.c2m) / 2 + w2 * (1 - m.c2m) / 2; };
      h.line(L.sample(LR0, Math.min(LR1, l0), 200, (lr) => [lr, Pe(lr)]), { c: 'c4', w: 2.2 });
      const draw = (lr) => {
        g.clear('over'); h.clear('over');
        const Rc = R(lr);
        g.dot(lr, Rc, { c: 'c2', r: 3 + 8 * Math.sqrt(w2), layer: 'over' }); g.dot(lr, -Rc, { c: 'c1', r: 3 + 8 * Math.sqrt(w1), layer: 'over' });
        h.dot(lr, Pe(lr), { c: 'hl', r: 5, layer: 'over' });
      };
      draw(LR0);
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`\(P_{ee}\); light matter state \(\nu_{1m}\)`, tx`\(P_{ee}\)、軽い物質中の状態 \(\nu_{1m}\)`) }, { c: 'c2', label: T(tx`heavy matter state \(\nu_{2m}\)`, tx`重い物質中の状態 \(\nu_{2m}\)`) }, { c: 'c4', label: T('electron fraction on the way out', '外へ向かう途中の電子の割合') }, { c: 'muted', dash: true, label: T(tx`limits: vacuum average and \(\sin^2\theta_{12}\)`, tx`極限：真空での平均と \(\sin^2\theta_{12}\)`) }]);
      ctx.readout([
        { k: T(tx`\(x=A/\Delta m^2\) at production`, tx`生成時の \(x=A/\Delta m^2\)`), v: fmt(x0, 4) },
        { k: T(tx`mixing angle in matter \(\theta_m\)`, tx`物質中の混合角 \(\theta_m\)`), v: tx`\(${fmt(m0.thm / DEG, 3)}^\circ\)` },
        { k: tx`\(P_{ee}\)`, v: fmt(P, 4), tone: 'key' },
        { k: T(tx`resonance density \(\rho Y_e\)`, tx`共鳴の密度 \(\rho Y_e\)`), v: tx`\(${fmt(rres, 3)}\ \mathrm{g/cm^3}\)` },
        { k: T(tx`adiabaticity \(\gamma\) at resonance`, tx`共鳴での断熱性 \(\gamma\)`), v: fmt(gam, 3), tone: gam > 10 ? 'good' : 'warn' },
      ], x0 > c2
        ? T(tx`Made above the resonance: most of the electron neutrino is the heavy state, which leaves the Sun as \(\nu_2\). The survival probability falls below the vacuum average toward \(\sin^2\theta_{12}\).`, tx`共鳴より上で作られています。電子ニュートリノの大部分は重い状態で、それが \(\nu_2\) として太陽を出ます。生存確率は真空での平均より下がり、\(\sin^2\theta_{12}\) に近づきます。`)
        : T('Made below the resonance: the matter term only slightly changes the mixing, and the neutrino arrives close to the vacuum average.', '共鳴より下で作られています。物質の項は混合を少し変えるだけで、ニュートリノは真空での平均に近い値で届きます。'));
      st.anim = L.animator(ctx.host, (dt, t, lab) => { const lr = Math.max(LR0, l0 - t * 1.1); draw(lr); lab.textContent = T(`density ${fmt(10 ** lr, 3)} g/cm³`, `密度 ${fmt(10 ** lr, 3)} g/cm³`); return lr > LR0; }, { autoplay: false, once: true, initialT: 100, playLabel: T('Send a neutrino out', 'ニュートリノを送り出す') });
    },
  };
})();
