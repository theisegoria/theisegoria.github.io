'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const sg = (x, k = 3) => fmt(Number(x.toPrecision(k)), 6);

  /* ---------------- models (no DOM) ----------------
   * Bessel functions J0, J1 by the polynomial approximations of Abramowitz and Stegun 9.4.1, 9.4.3, 9.4.4, 9.4.6
   * (absolute error below 1e-7).
   * Grating at normal incidence: I = sinc^2(pi a s / lam) [sin(N phi/2) / (N sin(phi/2))]^2, phi = 2 pi d s / lam, s = sin theta.
   * Fraunhofer amplitudes in the variable f = sin(theta)/lam: square side a, slit a x a/5, circle of diameter a,
   * annulus a with central obstruction EPS, two holes of diameter a/4 at separation a.
   * Fresnel: U(r)/U0 = (2 pi / i lam z) e^{i pi r^2/lam z} int_0^a J0(2 pi r rho / lam z) e^{i pi rho^2 / lam z} rho d rho;
   * the opaque disk is 1 - U_hole (Babinet).
   */
  function J0(x) {
    const ax = Math.abs(x);
    if (ax <= 3) { const y = (x / 3) ** 2; return 1 + y * (-2.2499997 + y * (1.2656208 + y * (-0.3163866 + y * (0.0444479 + y * (-0.0039444 + y * 0.00021))))); }
    const y = 3 / ax, f0 = 0.79788456 + y * (-0.00000077 + y * (-0.0055274 + y * (-0.00009512 + y * (0.00137237 + y * (-0.00072805 + y * 0.00014476)))));
    const t0 = ax - 0.78539816 + y * (-0.04166397 + y * (-0.00003954 + y * (0.00262573 + y * (-0.00054125 + y * (-0.00029333 + y * 0.00013558)))));
    return (f0 * Math.cos(t0)) / Math.sqrt(ax);
  }
  function J1(x) {
    const ax = Math.abs(x);
    if (ax <= 3) { const y = (x / 3) ** 2; return x * (0.5 + y * (-0.56249985 + y * (0.21093573 + y * (-0.03954289 + y * (0.00443319 + y * (-0.00031761 + y * 0.00001109)))))); }
    const y = 3 / ax, f1 = 0.79788456 + y * (0.00000156 + y * (0.01659667 + y * (0.00017105 + y * (-0.00249511 + y * (0.00113653 - y * 0.00020033)))));
    const t1 = ax - 2.35619449 + y * (0.12499612 + y * (0.0000565 + y * (-0.00637879 + y * (0.00074348 + y * (0.00079824 - y * 0.00029166)))));
    return (Math.sign(x) * f1 * Math.cos(t1)) / Math.sqrt(ax);
  }
  const sinc = (x) => (Math.abs(x) < 1e-8 ? 1 : Math.sin(x) / x);
  const jinc = (x) => (Math.abs(x) < 1e-8 ? 1 : (2 * J1(x)) / x);
  // grating: s = sin(theta), lengths in nm
  function gratingFactor(N, phi) { const s = Math.sin(phi / 2); return Math.abs(s) < 1e-12 ? 1 : (Math.sin((N * phi) / 2) / (N * s)) ** 2; }
  const gratingI = (s, lam, N, d, a) => sinc((PI * a * s) / lam) ** 2 * gratingFactor(N, (TAU * d * s) / lam);
  const NA_D = [[588.995, 1], [589.592, 0.5]];
  const orderAngle = (m, lam, d) => { const s = (m * lam) / d; return Math.abs(s) <= 1 ? Math.asin(s) : null; };
  const lineHalfWidth = (lam, N, d, th) => lam / (N * d * Math.cos(th));
  const dispersion = (m, d, th) => m / (d * Math.cos(th));
  const resolvingNeeded = () => { const l = (NA_D[0][0] + NA_D[1][0]) / 2; return l / (NA_D[1][0] - NA_D[0][0]); };
  // Fraunhofer amplitudes, fx, fy in cycles per unit length of a
  const EPS = 0.4;
  function fraun(shape, a, fx, fy) {
    if (shape === 0) return sinc(PI * a * fx) * sinc(PI * a * fy);
    if (shape === 1) return sinc(PI * (a / 5) * fx) * sinc(PI * a * fy);
    const f = Math.hypot(fx, fy);
    if (shape === 2) return jinc(PI * a * f);
    if (shape === 3) return (jinc(PI * a * f) - EPS * EPS * jinc(PI * EPS * a * f)) / (1 - EPS * EPS);
    return jinc((PI * a * f) / 4) * Math.cos(PI * a * fx);
  }
  // first zero along f_x (in units of 1/a) and the fraction of power inside it, numerically
  function firstZero(shape) {
    let f = 1e-4, prev = fraun(shape, 1, f, 0);
    for (let i = 1; i < 100000; i++) { const g = i * 1e-4, v = fraun(shape, 1, g, 0); if (v * prev <= 0) { return g - 1e-4 * (v / (v - prev)); } prev = v; f = g; }
    return f;
  }
  // power inside the central lobe for the circular pupils (encircled energy), radial integration
  function encircled(shape, fr, fmax = 400, n = 240000) {
    let tot = 0, inside = 0;
    for (let i = 0; i < n; i++) { const f = ((i + 0.5) / n) * fmax, v = fraun(shape, 1, f, 0) ** 2 * f; tot += v; if (f <= fr) inside += v; }
    return inside / tot;
  }
  function slitLobe(n = 200000, X = 2000) { let tot = 0, inside = 0; for (let i = 0; i < n; i++) { const x = ((i + 0.5) / n) * X, v = sinc(x) ** 2; tot += v; if (x <= PI) inside += v; } return inside / tot; }
  // Fresnel diffraction behind a hole or a disk; lengths in m; returns |U/U0|^2 at radius r
  function fresnelU(a, lam, z, r) {
    const NF = (a * a) / (lam * z), n = Math.ceil(80 + 60 * NF), h = a / n, k = PI / (lam * z);
    let re = 0, im = 0;
    for (let i = 0; i < n; i++) { const rho = (i + 0.5) * h, j = J0(2 * k * r * rho), ph = k * rho * rho; re += j * Math.cos(ph) * rho; im += j * Math.sin(ph) * rho; }
    re *= h; im *= h;
    // (2 pi / (i lam z)) (re + i im) = (2k) (im - i re); the overall phase e^{i k r^2} cancels in |1 - U| only if kept, so keep it
    const ar = 2 * k * im, ai = -2 * k * re, c = Math.cos(k * r * r), s = Math.sin(k * r * r);
    return [ar * c - ai * s, ar * s + ai * c];
  }
  const fresnelI = (obj, a, lam, z, r) => { const U = fresnelU(a, lam, z, r); return obj === 0 ? U[0] ** 2 + U[1] ** 2 : (1 - U[0]) ** 2 + U[1] ** 2; };
  const onAxisHole = (NF) => 4 * Math.sin((PI * NF) / 2) ** 2;
  const M = { J0, J1, sinc, jinc, gratingFactor, gratingI, NA_D, orderAngle, lineHalfWidth, dispersion, resolvingNeeded, fraun, firstZero, encircled, slitLobe, fresnelU, fresnelI, onAxisHole, EPS };
  (window.LabModels = window.LabModels || {})['interference-diffraction'] = M;

  function frame(ctx, st) {
    if (st.frame && st.frame.isConnected) return;
    ctx.host.replaceChildren();
    st.frame = L.h('div', '', ctx.host);
    const row = L.h('div', 'lab-row is-wide', st.frame);
    st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
    st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
    st.g2 = L.h('div', '', st.c2);
    st.leg = L.h('div', '', st.frame);
  }
  const AM = 180 * 60 / PI;   // arcminutes per radian

  /* ================= 1. the grating spectrometer ================= */
  const HT = 0.55, RT = 2.65;   // beam height above the table, telescope radius
  D['id-grating'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx; ctx.state.anim?.stop(); frame(ctx, st);
      const N = Math.round(v.N), d = 1e6 / v.lpm, a = 0.4 * d, lam = (NA_D[0][0] + NA_D[1][0]) / 2, arm = v.arm * DEG;
      const mStar = Math.round((d * Math.sin(arm)) / lam), thc = orderAngle(mStar, lam, d);
      L.setText(st.cap1, T(tx`A grating spectrometer. Sodium light from the lamp (left) passes the collimator's slit, falls on a transmission grating of \(${v.lpm}\) lines/mm on the central table, and leaves in the orders \(d\sin\theta=m\lambda\) (yellow beams). Drag the gold eyepiece to swing the telescope round the graduated circle; at higher orders the two lines of the doublet fan apart. Beam widths are not to scale.`, tx`回折格子分光計です。ランプ（左）のナトリウム光はコリメーターのスリットを通り、中央の台の上の \(${v.lpm}\) 本/mm の透過型回折格子に当たって、\(d\sin\theta=m\lambda\) の各次数（黄色の光線）へ出ていきます。金色の接眼部をドラッグして、望遠鏡を目盛りの円に沿って回してください。高い次数では二重線の 2 本が扇のように開きます。光線の幅は縮尺どおりではありません。`));
      st.g2.replaceChildren();
      // (a) the whole pattern against the diffraction angle
      L.setText(L.h('p', 'lab-cap', st.g2), T(tx`The whole pattern for one line, \(\lambda=589\) nm, against angle, relative to the center: principal maxima at \(d\sin\theta=m\lambda\) under the single-slit envelope (dashed). Play rebuilds it with \(n=2,3,\dots,N\) slits; the peaks sharpen as \(1/n\).`, tx`1 本の線（\(\lambda=589\) nm）の模様全体を角度に対して、中心に対する比で描いています。単スリットの包絡線（破線）の下に、\(d\sin\theta=m\lambda\) の主極大が並びます。再生すると \(n=2,3,\dots,N\) 本のスリットで組み立て直し、ピークは \(1/n\) に比例して鋭くなります。`));
      const f = L.fig(st.g2, { x: [-90, 90], y: [0, 1.08], aspect: 0.42, maxH: 210, xlabel: T(tx`angle \(\theta\) (°)`, tx`角度 \(\theta\)（°）`), ylabel: tx`\(I/I_0\)` });
      f.line(L.sample(-0.999, 0.999, 400, (s) => [Math.asin(s) / DEG, sinc((PI * a * s) / lam) ** 2]), { c: 'muted', w: 1.3, dash: '4 3' });
      f.vline(v.arm, { c: 'hl', w: 1.4, dash: '3 3' });
      const curve = (n) => {
        const ss = []; for (let i = 0; i <= 1400; i++) ss.push(-0.9995 + (1.999 * i) / 1400);
        const mm = Math.floor(d / lam), w = lam / (n * d);
        for (let m = -mm; m <= mm; m++) for (let j = -12; j <= 12; j++) { const s = (m * lam) / d + (j * w) / 4; if (Math.abs(s) < 0.9995) ss.push(s); }
        ss.sort((p, q) => p - q);
        return ss.map((s) => [Math.asin(s) / DEG, gratingI(s, lam, n, d, a)]);
      };
      // (b) the telescope's view: the doublet in the nearest order
      L.setText(L.h('p', 'lab-cap', st.g2), T(tx`The telescope's view: both lines of the doublet in order \(m=${mStar}\) (orange, with the weaker line dashed), in arcminutes from the middle of the pair. Rayleigh: resolved once the separation exceeds the distance from a peak to its first zero.`, tx`望遠鏡の視野：次数 \(m=${mStar}\) の二重線の 2 本（橙、弱い方の線は破線）を、2 本の中央からの分角で描いています。レイリーの基準では、間隔がピークから最初の零点までの距離を超えると分解されます。`));
      let rd = null;
      if (thc !== null) {
        const t1 = orderAngle(mStar, NA_D[0][0], d), t2 = orderAngle(mStar, NA_D[1][0], d);
        const sep = t2 !== null && t1 !== null ? Math.abs(t2 - t1) : 0, wid = lineHalfWidth(lam, N, d, thc), half = Math.max(3 * sep, 5 * wid, 1e-4) * AM;
        const I = (th, k) => NA_D[k][1] * gratingI(Math.sin(th), NA_D[k][0], N, d, a);
        const g = L.fig(st.g2, { x: [-half, half], y: [0, 1.1], aspect: 0.42, maxH: 210, xlabel: T(tx`\(\theta-\bar\theta_m\) (arcmin)`, tx`\(\theta-\bar\theta_m\)（分角）`), ylabel: T('relative intensity', '相対強度') });
        const xs = L.seq(901, (i) => -half + (2 * half * i) / 900), sum = xs.map((x) => I(thc + x / AM, 0) + I(thc + x / AM, 1)), base = Math.max(1e-30, ...sum);
        g.line(xs.map((x) => [x, I(thc + x / AM, 1) / base]), { c: 'c2', w: 1.4, dash: '4 3' });
        g.line(xs.map((x, i) => [x, sum[i] / base]), { c: 'c2', w: 2.6 });
        const off = (arm - thc) * AM; if (Math.abs(off) < half) g.vline(off, { c: 'hl', w: 1.4, dash: '3 3' });
        rd = { sep, wid, R: Math.abs(mStar) * N };
      } else L.h('p', 'lab-cap', st.g2, T('The telescope points past the last order.', '望遠鏡は最後の次数より外を向いています。'));
      ctx.state.anim = L.animator(st.g2, (dt, t, lab) => {
        const n = Math.min(N, Math.round(2 * Math.pow(1.9, t)));
        f.clear('over'); f.line(curve(n), { c: 'c1', w: 2, layer: 'over' });
        L.setText(lab, tx`\(n=${n}\)`);
        return n < N;
      }, { initialT: 40, once: true, playLabel: T('Rebuild', '組み立て直す') });
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', label: T('grating pattern, one line', '格子の模様（1 本の線）') }, { c: 'muted', dash: true, label: T('single-slit envelope', '単スリットの包絡線') }, { c: 'c2', label: T('sodium doublet in the telescope', '望遠鏡の中のナトリウム二重線') }, { c: 'hl', dash: true, label: T('telescope angle', '望遠鏡の角度') }]);
      const need = resolvingNeeded();
      ctx.readout([
        { k: T(tx`spacing \(d\); order at the telescope \(m\)`, tx`間隔 \(d\)、望遠鏡の位置の次数 \(m\)`), v: tx`\(${fmt(d / 1000, 4)}\ \mu\mathrm m;\ m=${mStar}\)` },
        { k: T(tx`order angle \(\bar\theta_m\)`, tx`次数の角度 \(\bar\theta_m\)`), v: thc === null ? T('none', 'なし') : tx`\(${fmt(thc / DEG, 4)}^\circ\)` },
        { k: T('line separation; peak to first zero', '線の間隔、ピークから最初の零点まで'), v: rd ? tx`\(${fmt(rd.sep * AM, 3)}',\ ${fmt(rd.wid * AM, 3)}'\)` : '' },
        { k: T(tx`resolving power \(mN\) (needed \(\lambda/\Delta\lambda\))`, tx`分解能 \(mN\)（必要な \(\lambda/\Delta\lambda\)）`), v: rd ? tx`\(${rd.R}\ (${fmt(need, 4)})\)` : '', tone: rd && rd.R >= need ? 'good' : 'warn' },
      ], rd && mStar !== 0 ? (rd.R >= need ? T('The doublet is resolved in this order.', 'この次数では二重線が分解されています。') : T('The doublet is not resolved here: more lines or a higher order.', 'ここでは二重線は分解されていません。線を増やすか、高い次数を使います。')) : T('The zero order does not disperse: every wavelength goes straight through.', '0 次は分散しません。すべての波長がまっすぐ通り抜けます。'));
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.95 : 0.78, maxH: 520, camera: (ctx.host.clientWidth || 900) < 560 ? [1.2, -8.8, 8.4] : [0.9, -6.9, 6.6], target: [0, 0.3, 0.2], fov: 36,
        label: T('3D grating spectrometer with a sodium lamp, collimator, grating and a swinging telescope. Drag to rotate.', 'ナトリウムランプ、コリメーター、回折格子、回る望遠鏡をもつ 3D の回折格子分光計。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; const TH = S.THREE;
          const iron = S.mat('#3d4248', { metal: 0.6, rough: 0.4 }), brass = S.mat('#b89a5a', { metal: 1, rough: 0.3 }), black = S.mat('#1d1f22', { rough: 0.5, coat: 0.4 }), alu = S.mat('#c7ccd2', { metal: 0.95, rough: 0.25 });
          const cyl = (r, h, m, x, y, z, rot) => { const o = new TH.Mesh(new TH.CylinderGeometry(r, r, h, 64), m); if (rot) o.rotation.z = rot; else o.rotation.x = PI / 2; o.position.set(x, y, z); S.add(o); return o; };
          cyl(2.75, 0.22, iron, 0, 0, -0.11); cyl(2.45, 0.05, S.mat('#2c3035', { metal: 0.5, rough: 0.35 }), 0, 0, 0.025);
          const rim = new TH.Mesh(new TH.RingGeometry(2.45, 2.72, 128), brass); rim.position.z = 0.05; S.add(rim);
          const ticks = []; for (let k = 0; k < 360; k += 2) { const t = k * DEG, l = k % 10 === 0 ? 0.2 : 0.1; ticks.push([[2.68 * Math.cos(t), 2.68 * Math.sin(t), 0.052], [(2.68 - l) * Math.cos(t), (2.68 - l) * Math.sin(t), 0.052]]); }
          S.lines(ticks, { c: '#2a2a2a', opacity: 0.9, w: 1.2 });
          cyl(0.12, HT, alu, 0, 0, HT / 2); cyl(0.55, 0.1, alu, 0, 0, HT - 0.32);
          // the grating: a glass plate in a black holder, ruled side facing the telescope
          const plate = new TH.Mesh(new TH.BoxGeometry(0.03, 0.8, 0.6), S.mat('#dfe8ee', { glass: true, thickness: 0.03, iridescence: 0.8 })); plate.position.set(0, 0, HT); S.add(plate);
          for (const s of [-1, 1]) { const cl = new TH.Mesh(new TH.BoxGeometry(0.1, 0.08, 0.66), black); cl.position.set(0, s * 0.42, HT); S.add(cl); }
          // collimator and lamp on the left
          cyl(0.15, 2.1, black, -1.75, 0, HT, PI / 2); cyl(0.17, 0.12, brass, -0.72, 0, HT, PI / 2); cyl(0.17, 0.12, brass, -2.78, 0, HT, PI / 2);
          const lamp = new TH.Mesh(new TH.BoxGeometry(0.55, 0.6, 0.8), black); lamp.position.set(-3.25, 0, HT); S.add(lamp);
          S.disc([-2.96, 0, HT], [1, 0, 0], 0.13, { c: '#ffc83a', glow: 1, opacity: 1 });
          S.tube([[-0.68, 0, HT], [0, 0, HT]], { c: '#ffc83a', r: 0.09, glow: 0.8, opacity: 0.5 });
          // the telescope arm
          st.armG = new TH.Group(); S.add(st.armG);
          const add = (o) => { st.armG.add(o); return o; };
          const bar = new TH.Mesh(new TH.BoxGeometry(2.7, 0.16, 0.06), iron); bar.position.set(1.35, 0, 0.09); add(bar);
          const post = new TH.Mesh(new TH.CylinderGeometry(0.07, 0.07, HT, 24).rotateX(PI / 2), alu); post.position.set(2.3, 0, HT / 2); add(post);
          const tube = new TH.Mesh(new TH.CylinderGeometry(0.15, 0.15, 1.9, 48).rotateZ(PI / 2), black); tube.position.set(1.85, 0, HT); add(tube);
          const obj = new TH.Mesh(new TH.CylinderGeometry(0.18, 0.18, 0.12, 48).rotateZ(PI / 2), brass); obj.position.set(0.95, 0, HT); add(obj);
          const eye = new TH.Mesh(new TH.CylinderGeometry(0.09, 0.09, 0.3, 32).rotateZ(PI / 2), brass); eye.position.set(2.95, 0, HT); add(eye);
          st.hArm = S.handle([RT + 0.42, 0, HT], { c: 'hl', r: 0.12, plane: [[0, 0, 1], [0, 0, HT]], onDrag: (q) => { const ang = clamp(Math.round((Math.atan2(q.y, q.x) / DEG) * 10) / 10, -80, 80); st.ctx.set('arm', ang); return [(RT + 0.42) * Math.cos(ang * DEG), (RT + 0.42) * Math.sin(ang * DEG), HT]; } });
          st.beams = S.lines([], { c: '#ffc83a', opacity: 0.85, w: 2.4 });
          S.label(T('sodium lamp', 'ナトリウムランプ'), [-3.25, 0, HT + 0.55], { small: true, align: 'middle' });
          S.label(T('collimator', 'コリメーター'), [-1.75, 0, HT + 0.3], { small: true, align: 'middle' });
          S.label(T('grating', '回折格子'), [0, -0.5, HT + 0.45], { small: true, align: 'middle' });
          st.lTel = S.label(T('telescope', '望遠鏡'), [2, 0, HT + 0.35], { small: true, align: 'middle' });
        },
        update(S, vv) {
          const d2 = 1e6 / vv.lpm, ang = vv.arm * DEG, segs = [];
          for (const [lm] of NA_D) for (let m = -Math.floor(d2 / lm); m <= Math.floor(d2 / lm); m++) { const th = orderAngle(m, lm, d2); if (th === null) continue; segs.push([[0.05 * Math.cos(th), 0.05 * Math.sin(th), HT], [2.45 * Math.cos(th), 2.45 * Math.sin(th), HT]]); }
          st.beams.update(segs);
          st.armG.rotation.z = ang; st.hArm.at([(RT + 0.42) * Math.cos(ang), (RT + 0.42) * Math.sin(ang), HT]); st.lTel.set([2 * Math.cos(ang), 2 * Math.sin(ang), HT + 0.35]);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const g2 = L.fig(st.v3, { x: [-3, 3], y: [-3, 3], equal: true, axes: false, grid: false, maxH: 360 });
          g2.circle(0, 0, 2.7, { c: 'muted' }); g2.seg([-2.8, 0], [0, 0], { c: 'c2', w: 3 });
          for (let m = -Math.floor(d / lam); m <= Math.floor(d / lam); m++) { const th = orderAngle(m, lam, d); g2.seg([0, 0], [2.4 * Math.cos(th), 2.4 * Math.sin(th)], { c: 'c2', w: 1.6 }); }
          g2.seg([0, 0], [2.7 * Math.cos(arm), 2.7 * Math.sin(arm)], { c: 'ink', w: 5 }); g2.dot(2.7 * Math.cos(arm), 2.7 * Math.sin(arm), { c: 'hl', r: 6 });
        },
      });
    },
  };

  /* ================= 2. Fraunhofer patterns ================= */
  const encCache = {};
  const lobeFraction = (shape) => {
    if (shape === 4) return null;
    if (encCache[shape] === undefined) encCache[shape] = shape <= 1 ? slitLobe() ** 2 : encircled(shape, firstZero(shape));
    return encCache[shape];
  };
  // where the size handle sits on each aperture, as a multiple of a
  const EDGE = [0.5, 0.5, 0.5, 0.5, 0.625];
  D['id-fraunhofer'] = {
    render(ctx, v) {
      const shape = Math.round(v.shape), a = v.a, lam = v.lam, W = 40;   // W: half-width of the angular window, mrad
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The aperture in an opaque screen, to scale in micrometers (light passes through the gold). Drag the handle to resize it.`, tx`不透明なスクリーンにあけた開口を、マイクロメートル単位の縮尺どおりに描いています（金色の部分を光が通ります）。ハンドルをドラッグして大きさを変えてください。`));
      const A = L.fig(c1, { x: [-220, 220], y: [-220, 220], equal: true, maxH: 300, xlabel: tx`\(x\) (μm)`, ylabel: tx`\(y\) (μm)` });
      A.rect(-220, -220, 440, 440, { fill: 'muted', fo: 0.9, nostroke: true, layer: 'under' });
      const hole = (cx, cy, r) => A.circle(cx, cy, r, { fill: 'hl', fo: 1, c: 'hl' });
      if (shape === 0) A.rect(-a / 2, -a / 2, a, a, { fill: 'hl', fo: 1, nostroke: true });
      else if (shape === 1) A.rect(-a / 10, -a / 2, a / 5, a, { fill: 'hl', fo: 1, nostroke: true });
      else if (shape === 2) hole(0, 0, a / 2);
      else if (shape === 3) { hole(0, 0, a / 2); A.circle(0, 0, (EPS * a) / 2, { fill: 'muted', fo: 1, c: 'muted' }); }
      else { hole(-a / 2, 0, a / 8); hole(a / 2, 0, a / 8); }
      const ex = EDGE[shape] * a;
      A.handle(shape === 1 ? 0 : ex, shape === 1 ? a / 2 : 0, { c: 'c2', axis: shape === 1 ? 'y' : 'x', bounds: [-220, 220, -220, 220], label: T('size', '大きさ'), onDrag: (x, y) => ctx.set('a', clamp(Math.round((shape === 1 ? y / 0.5 : x / EDGE[shape])), 20, 300)) });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The far-field pattern \(|U|^2\) against angle in mrad, brightness on a logarithmic scale over four decades. The dashed circle is the first zero along \(\theta_x\).`, tx`遠方の模様 \(|U|^2\) を角度（mrad）に対して描き、明るさは 4 桁にわたる対数目盛です。破線の円は \(\theta_x\) 方向の最初の零点です。`));
      const P = L.fig(c2, { x: [-W, W], y: [-W, W], equal: true, maxH: 300, xlabel: tx`\(\theta_x\) (mrad)`, ylabel: tx`\(\theta_y\) (mrad)` });
      const amp = (tx_, ty) => fraun(shape, a, tx_ / lam, ty / lam);
      P.raster((x, y) => { const I = amp(x, y) ** 2; return clamp((Math.log10(I + 1e-12) + 4) / 4, 0, 1); }, { cmap: 'warm', res: 3 });
      const z0 = (firstZero(shape) * lam) / a;   // first zero along theta_x, mrad (f in 1/um = theta_mrad/lam_nm)
      if (z0 < W) P.circle(0, 0, z0, { c: 'ink', w: 1.2, dash: '4 3' });
      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`Cut along \(\theta_y=0\), on a linear scale. The first zero is at \(\theta_1=${fmt(z0, 3)}\) mrad.`, tx`\(\theta_y=0\) に沿った断面を線形目盛で描いています。最初の零点は \(\theta_1=${fmt(z0, 3)}\) mrad です。`));
      const C = L.fig(ctx.host, { x: [-W, W], y: [0, 1.08], aspect: 0.3, maxH: 180, xlabel: tx`\(\theta_x\) (mrad)`, ylabel: tx`\(I/I_0\)` });
      C.line(L.sample(-W, W, 1200, (x) => [x, amp(x, 0) ** 2]), { c: 'c2', w: 2.4 });
      if (z0 < W) { C.vline(z0, { c: 'ink', dash: '4 3', w: 1.2 }); C.vline(-z0, { c: 'ink', dash: '4 3', w: 1.2 }); }
      C.hover((x) => ({ x, text: tx`\(\theta_x=${fmt(x, 3)}\), \(I/I_0=${fmt(amp(x, 0) ** 2, 3)}\)` }));
      const lf = lobeFraction(shape);
      ctx.readout([
        { k: T(tx`first zero \(\theta_1\) (\(${['\\lambda/a', '5\\lambda/a', '1.22\\lambda/a', '1.06\\lambda/a', '\\lambda/2a'][shape]}\))`, tx`最初の零点 \(\theta_1\)（\(${['\\lambda/a', '5\\lambda/a', '1.22\\lambda/a', '1.06\\lambda/a', '\\lambda/2a'][shape]}\)）`), v: tx`\(${fmt(z0, 4)}\ \mathrm{mrad}\)`, tone: 'key' },
        { k: T('on a screen 1 m away', '1 m 先のスクリーン上で'), v: tx`\(${fmt(z0, 3)}\ \mathrm{mm}\)` },
        { k: T('power in the central lobe', '中央のローブに入るパワー'), v: lf === null ? T('n/a: fringes split it', '該当なし（縞で分かれる）') : tx`\(${fmt(100 * lf, 3)}\%\)` },
        { k: T(tx`Fresnel number at 1 m, \(a^2/\lambda z\)`, tx`1 m でのフレネル数 \(a^2/\lambda z\)`), v: tx`\(${fmt((a * a * 1e-12) / (lam * 1e-9), 3)}\)` },
      ], T(tx`Halving the aperture doubles every angle in the pattern: size and angular spread are inversely related, as for any Fourier pair.`, tx`開口を半分にすると模様のすべての角度が 2 倍になります。どのフーリエ対でもそうであるように、大きさと角度の広がりは反比例します。`));
    },
  };

  /* ================= 3. Fresnel zones and the Poisson spot ================= */
  const LAMF = 633e-9, XS = (z) => 0.6 + 1.45 * z, NR = 160;
  function profile(obj, a, z) {
    const rmax = Math.max(2 * a, a + 3 * Math.sqrt(LAMF * z));
    return { rmax, pts: L.seq(NR + 1, (i) => { const r = (rmax * i) / NR; return [r, fresnelI(obj, a, LAMF, z, r)]; }) };
  }
  D['id-fresnel'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx; frame(ctx, st);
      const obj = Math.round(v.obj), a = v.a * 1e-3, z = v.z, NF = (a * a) / (LAMF * z), Pr = profile(obj, a, z);
      st.prof = Pr;
      L.setText(st.cap1, T(tx`An optical bench: a helium-neon laser (633 nm), a beam expander, ${obj ? 'a steel ball bearing glued to a glass slide' : 'a pinhole plate'}, and a white screen on the rail. The screen shows the computed pattern. Drag the gold knob on the screen's post along the rail. The aperture is drawn enlarged; the rail distances are to scale.`, tx`光学台：ヘリウムネオンレーザー（633 nm）、ビームエキスパンダー、${obj ? 'ガラス板に接着した鋼球' : 'ピンホール板'}、そしてレールの上の白いスクリーンです。スクリーンには計算した模様が映ります。スクリーンの支柱の金色のつまみをレールに沿ってドラッグしてください。開口は拡大して描いていて、レール上の距離は縮尺どおりです。`));
      st.g2.replaceChildren();
      L.setText(L.h('p', 'lab-cap', st.g2), T(tx`Intensity at the center of the screen against distance, relative to the unobstructed beam: \(4\sin^2(\pi N_F/2)\) behind the hole, exactly \(1\) behind the disk. Drag the gold point.`, tx`スクリーンの中心の強度を、さえぎるもののないビームに対する比として距離に対して描いています。穴の後ろでは \(4\sin^2(\pi N_F/2)\)、円板の後ろではちょうど \(1\) です。金色の点をドラッグしてください。`));
      const f = L.fig(st.g2, { x: [0.1, 4], y: [0, 4.3], aspect: 0.5, maxH: 220, xlabel: T(tx`screen distance \(z\) (m)`, tx`スクリーンまでの距離 \(z\)（m）`), ylabel: tx`\(I(0)/I_0\)` });
      const hz = L.sample(0.1, 4, 1600, (zz) => [zz, onAxisHole((a * a) / (LAMF * zz))]);
      f.line(hz, { c: obj ? 'muted' : 'c2', w: obj ? 1.2 : 2.4, dash: obj ? '4 3' : null });
      f.line([[0.1, 1], [4, 1]], { c: obj ? 'c1' : 'muted', w: obj ? 2.4 : 1.2, dash: obj ? null : '4 3' });
      const I0 = obj ? 1 : onAxisHole(NF);
      f.handle(z, I0, { c: 'hl', axis: 'x', bounds: [0.1, 4, 0, 4.3], label: T('screen distance', 'スクリーンまでの距離'), onDrag: (x) => ctx.set('z', clamp(Math.round(x * 100) / 100, 0.1, 4)) });
      L.setText(L.h('p', 'lab-cap', st.g2), T(tx`The pattern across the screen at this distance, \(I(r)/I_0\); the dashed line is the geometric edge \(r=a\).`, tx`この距離でのスクリーン上の模様 \(I(r)/I_0\) です。破線は幾何学的な縁 \(r=a\) です。`));
      const ymax = Math.max(1.2, ...Pr.pts.map((p) => p[1])) * 1.08;
      const g = L.fig(st.g2, { x: [0, Pr.rmax * 1e3], y: [0, ymax], aspect: 0.5, maxH: 220, xlabel: T(tx`radius \(r\) (mm)`, tx`半径 \(r\)（mm）`), ylabel: tx`\(I/I_0\)` });
      g.area(Pr.pts.map((p) => [p[0] * 1e3, p[1]]), { c: obj ? 'c1' : 'c2', fo: 0.15 }); g.line(Pr.pts.map((p) => [p[0] * 1e3, p[1]]), { c: obj ? 'c1' : 'c2', w: 2.2 });
      g.vline(a * 1e3, { c: 'ink', dash: '4 3', w: 1.2 }); g.text(a * 1e3, ymax * 0.92, tx`\(r=a\)`, { small: true, anchor: 'start', dx: 4, layer: 'main' });
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c2', label: T('circular hole', '円い穴') }, { c: 'c1', label: T('opaque disk', '不透明な円板') }, { c: 'ink', dash: true, label: T('geometric edge of the shadow', '影の幾何学的な縁') }]);
      ctx.readout([
        { k: T(tx`Fresnel number \(N_F=a^2/\lambda z\)`, tx`フレネル数 \(N_F=a^2/\lambda z\)`), v: tx`\(${fmt(NF, 4)}\)`, tone: 'key' },
        { k: T(tx`center of the screen \(I(0)/I_0\)`, tx`スクリーンの中心 \(I(0)/I_0\)`), v: tx`\(${fmt(Pr.pts[0][1], 4)}\)` },
        { k: T(tx`first zone radius \(\sqrt{\lambda z}\)`, tx`第 1 帯の半径 \(\sqrt{\lambda z}\)`), v: tx`\(${fmt(Math.sqrt(LAMF * z) * 1e3, 3)}\ \mathrm{mm}\)` },
        { k: T(tx`distance for \(N_F=1\), \(a^2/\lambda\)`, tx`\(N_F=1\) となる距離 \(a^2/\lambda\)`), v: tx`\(${fmt((a * a) / LAMF, 3)}\ \mathrm{m}\)` },
      ], obj ? T('Behind the disk the center is always as bright as the open beam: the Poisson spot.', '円板の後ろでは、中心はいつもさえぎるもののないビームと同じ明るさです。これがポアソンの斑点です。') : T(tx`Each whole number of zones swaps the center between bright and dark; at large \(z\) the hole holds less than one zone and the pattern becomes the Airy pattern.`, tx`帯の数が整数を一つ通るたびに中心の明暗が入れ替わります。\(z\) が大きいと穴に入る帯は 1 個より少なくなり、模様はエアリー模様になります。`));
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.9 : 0.62, maxH: 480, camera: (ctx.host.clientWidth || 900) < 560 ? [-5.2, -9.6, 4.2] : [-3.9, -6.6, 2.9], target: [1.2, 0, 0], fov: 36,
        label: T('3D optical bench with a laser, an aperture or disk and a sliding screen. Drag to rotate.', 'レーザー、開口または円板、動くスクリーンをもつ 3D の光学台。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; const TH = S.THREE;
          const alu = S.mat('#c7ccd2', { metal: 0.95, rough: 0.28 }), black = S.mat('#1c1e21', { rough: 0.45, coat: 0.4 }), steel = S.mat('#d4d8dd', { metal: 1, rough: 0.12 });
          const box = (w, d, h, m, x, y, zz) => { const o = new TH.Mesh(new TH.BoxGeometry(w, d, h), m); o.position.set(x, y, zz); S.add(o); return o; };
          const cylX = (r, len, m, x, zz) => { const o = new TH.Mesh(new TH.CylinderGeometry(r, r, len, 48).rotateZ(PI / 2), m); o.position.set(x, 0, zz); S.add(o); return o; };
          box(9.6, 0.36, 0.22, alu, 1.9, 0, -0.62);
          for (const y of [-0.1, 0.1]) box(9.6, 0.03, 0.02, black, 1.9, y, -0.5);
          const carrier = (x) => { box(0.34, 0.5, 0.1, black, x, 0, -0.46); const p = new TH.Mesh(new TH.CylinderGeometry(0.05, 0.05, 0.46, 24).rotateX(PI / 2), alu); p.position.set(x, 0, -0.2); S.add(p); };
          // laser, expander, beam
          cylX(0.2, 1.5, black, -2.55, 0.02); cylX(0.205, 0.25, S.mat('#b22b25', { rough: 0.4, coat: 0.6 }), -2.1, 0.02); carrier(-2.9); carrier(-2.2);
          cylX(0.1, 0.35, alu, -1.6, 0.02); cylX(0.16, 0.45, alu, -1.15, 0.02); carrier(-1.3);
          S.tube([[-1.8, 0, 0.02], [-1.4, 0, 0.02]], { c: '#ff3b30', r: 0.015, glow: 1 });
          S.tube([[-0.92, 0, 0.02], [-0.02, 0, 0.02]], { c: '#ff3b30', r: 0.2, glow: 0.6, opacity: 0.3 });
          // the obstacle at x = 0
          st.plate = new TH.Group(); S.add(st.plate); carrier(0);
          st.ring = new TH.Mesh(new TH.RingGeometry(0.1, 0.42, 64).rotateY(PI / 2), black); st.ring.position.set(0, 0, 0.02); st.plate.add(st.ring);
          st.slide = new TH.Mesh(new TH.BoxGeometry(0.02, 0.55, 0.55), S.mat('#e8f0f4', { opacity: 0.35, rough: 0.05 })); st.slide.position.set(0, 0, 0.02); st.plate.add(st.slide);
          st.ball = new TH.Mesh(new TH.SphereGeometry(1, 48, 32), steel); st.ball.position.set(0.02, 0, 0.02); st.plate.add(st.ball);
          // the screen
          st.cv = document.createElement('canvas'); st.cv.width = st.cv.height = 192; st.tex = new TH.CanvasTexture(st.cv); st.tex.colorSpace = TH.SRGBColorSpace;
          st.scr = new TH.Group(); S.add(st.scr);
          const card = new TH.Mesh(new TH.PlaneGeometry(1.2, 1.2).rotateY(-PI / 2), new TH.MeshBasicMaterial({ map: st.tex, side: TH.DoubleSide })); card.position.set(0, 0, 0.02); st.scr.add(card);
          const back = new TH.Mesh(new TH.BoxGeometry(0.04, 1.26, 1.26), black); back.position.set(0.03, 0, 0.02); st.scr.add(back);
          const sp = new TH.Mesh(new TH.CylinderGeometry(0.05, 0.05, 0.46, 24).rotateX(PI / 2), alu); sp.position.set(0.03, 0, -0.2); st.scr.add(sp);
          const sc = new TH.Mesh(new TH.BoxGeometry(0.34, 0.5, 0.1), black); sc.position.set(0.03, 0, -0.46); st.scr.add(sc);
          st.beam = S.tube([[0, 0, 0.02], [1, 0, 0.02]], { c: '#ff3b30', r: 0.17, glow: 0.4, opacity: 0.12 });
          st.hz = S.handle([XS(1.58), 0, 0.85], { c: 'hl', r: 0.1, plane: [[0, 1, 0], [0, 0, 0]], onDrag: (q) => { const zz = clamp(Math.round(((q.x - 0.6) / 1.45) * 100) / 100, 0.1, 4); st.ctx.set('z', zz); return [XS(zz), 0, 0.85]; } });
          S.label(T('He-Ne laser', 'He-Ne レーザー'), [-2.55, 0, 0.42], { small: true, align: 'middle' });
          S.label(T('beam expander', 'ビームエキスパンダー'), [-1.3, 0, 0.42], { small: true, align: 'middle' });
          st.lObj = S.label('', [0, 0, 0.6], { small: true, align: 'middle' });
          st.lScr = S.label(T('screen', 'スクリーン'), [XS(1.58), 0, 1.1], { small: true, align: 'middle' });
        },
        update(S, vv) {
          const ob = Math.round(vv.obj), am = vv.a, xs = XS(vv.z), rd = 0.06 + 0.1 * am;
          st.ring.visible = !ob; st.slide.visible = !!ob; st.ball.visible = !!ob; st.ball.scale.setScalar(rd);
          st.ring.geometry.dispose(); st.ring.geometry = new S.THREE.RingGeometry(rd, 0.42, 64).rotateY(PI / 2);
          st.lObj.set(null, ob ? T('ball bearing on glass', 'ガラス上の鋼球') : T('pinhole plate', 'ピンホール板'));
          st.scr.position.x = xs; st.hz.at([xs, 0, 0.85]); st.lScr.set([xs, 0, 1.1]);
          st.beam.update([[0, 0, 0.02], [xs - 0.02, 0, 0.02]]);
          // paint the screen: the card spans +-rmax; red light on a dark card, gamma 0.5
          const Pq = st.prof, n = st.cv.width, g2 = st.cv.getContext('2d'), img = g2.createImageData(n, n), mx = Math.max(1e-9, ...Pq.pts.map((p) => p[1]));
          for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
            const rr = (Math.hypot(i + 0.5 - n / 2, j + 0.5 - n / 2) / (n / 2)) * Pq.rmax, u = (rr / Pq.rmax) * NR, k = Math.min(NR - 1, Math.floor(u)), t = u - k;
            const I = rr >= Pq.rmax ? Pq.pts[NR][1] : Pq.pts[k][1] * (1 - t) + Pq.pts[k + 1][1] * t, b = Math.sqrt(clamp(I / mx, 0, 1)), q = 4 * (j * n + i);
            img.data[q] = 28 + 227 * b; img.data[q + 1] = 26 + 60 * b * b; img.data[q + 2] = 30 + 40 * b * b; img.data[q + 3] = 255;
          }
          g2.putImageData(img, 0, 0); st.tex.needsUpdate = true;
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const h = L.fig(st.v3, { x: [-Pr.rmax * 1e3, Pr.rmax * 1e3], y: [-Pr.rmax * 1e3, Pr.rmax * 1e3], equal: true, maxH: 320, xlabel: tx`\(x\) (mm)`, ylabel: tx`\(y\) (mm)` });
          const mx = Math.max(...Pr.pts.map((p) => p[1]));
          h.raster((x, y) => { const r = Math.hypot(x, y) / 1e3, u = Math.min(NR, Math.round((r / Pr.rmax) * NR)); return Math.sqrt(clamp(Pr.pts[u][1] / mx, 0, 1)); }, { cmap: 'warm', res: 3 });
        },
      });
    },
  };
})();
