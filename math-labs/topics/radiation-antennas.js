'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * Units with c = 1 and q/(4 pi eps0) = 1. A point charge moves along the x axis on x_q(t).
   * Lienard-Wiechert field at (x, y), time t, with retarded time t_r solving t - t_r = |r - x_q(t_r)|:
   *   E = (n - beta)(1 - beta^2)/(kappa^3 R^2) + n x ((n - beta) x a)/(kappa^3 R),  kappa = 1 - n.beta.
   * Linear motion: radiated power P = (2/3) a^2 gamma^6, angular distribution sin^2(th)/(1 - beta cos th)^5.
   * Thin centre-fed dipole of length L with sinusoidal current: F(th) = [cos(kL/2 cos th) - cos(kL/2)]/sin th,
   * radiation resistance referred to the current maximum R = 60 int_0^pi F^2 sin th dth (ohms), directivity 2 max F^2 / int.
   * Uniform linear array of N elements, spacing d (wavelengths), steered to th0 from broadside:
   *   AF = sin(N psi/2)/(N sin(psi/2)), psi = 2 pi d (sin th - sin th0).
   */
  function traj(mode, beta, tau) {
    if (mode === 0) return {   // moving at beta, then braked to rest during 0 < t < tau
      x: (t) => (t < 0 ? beta * t : t < tau ? beta * (t - (t * t) / (2 * tau)) : (beta * tau) / 2),
      v: (t) => (t < 0 ? beta : t < tau ? beta * (1 - t / tau) : 0),
      a: (t) => (t >= 0 && t < tau ? -beta / tau : 0),
      free: (t) => beta * t,
    };
    if (mode === 1) return {   // at rest, then pushed up to beta during 0 < t < tau
      x: (t) => (t < 0 ? 0 : t < tau ? (beta * t * t) / (2 * tau) : (beta * tau) / 2 + beta * (t - tau)),
      v: (t) => (t < 0 ? 0 : t < tau ? (beta * t) / tau : beta),
      a: (t) => (t >= 0 && t < tau ? beta / tau : 0),
      free: () => 0,
    };
    const w = TAU / 4, A = beta / w;   // oscillation with period 4 and peak speed beta
    return { x: (t) => A * Math.sin(w * t), v: (t) => beta * Math.cos(w * t), a: (t) => -beta * w * Math.sin(w * t), free: null, w, A };
  }
  function retardedTime(tr, x, y, t) {
    let s = t - Math.hypot(x - tr.x(t), y);
    for (let i = 0; i < 40; i++) {
      const dx = x - tr.x(s), R = Math.hypot(dx, y), f = t - s - R; if (Math.abs(f) < 1e-12) break;
      const fp = -1 + (R > 1e-12 ? (dx * tr.v(s)) / R : 0); s -= f / fp;
    }
    return s;
  }
  function fieldAt(tr, x, y, t) {
    const s = retardedTime(tr, x, y, t), dx = x - tr.x(s), R = Math.hypot(dx, y) || 1e-12, nx = dx / R, ny = y / R, b = tr.v(s), a = tr.a(s), k = 1 - nx * b, k3 = k * k * k;
    const cv = (1 - b * b) / (k3 * R * R), ca = a / (k3 * R);
    return { ex: (nx - b) * cv - ny * ny * ca, ey: ny * cv + nx * ny * ca, vel: [(nx - b) * cv, ny * cv], rad: [-ny * ny * ca, nx * ny * ca], s, R };
  }
  // one field line from the charge's present position, leaving at rest-frame angle th0 (tan th = gamma tan th0)
  function fieldLine(tr, t, th0, box, h = 0.045, maxSteps = 700) {
    const b = tr.v(t), g = 1 / Math.sqrt(1 - b * b), th = Math.atan2(g * Math.sin(th0), Math.cos(th0));
    let x = tr.x(t) + 0.07 * Math.cos(th), y = 0.07 * Math.sin(th); const pts = [[tr.x(t), 0], [x, y]];
    const dir = (px, py) => { const F = fieldAt(tr, px, py, t), m = Math.hypot(F.ex, F.ey) || 1; return [F.ex / m, F.ey / m]; };
    for (let i = 0; i < maxSteps; i++) {
      const d1 = dir(x, y), d2 = dir(x + 0.5 * h * d1[0], y + 0.5 * h * d1[1]);
      x += h * d2[0]; y += h * d2[1]; pts.push([x, y]);
      if (x < box[0] || x > box[1] || y < box[2] || y > box[3]) break;
    }
    return pts;
  }
  const larmor = (a, b) => ((2 / 3) * a * a) / (1 - b * b) ** 3;
  const beamPattern = (th, b) => Math.sin(th) ** 2 / (1 - b * Math.cos(th)) ** 5;
  const beamPeakAngle = (b) => (b < 1e-9 ? PI / 2 : Math.acos((Math.sqrt(1 + 15 * b * b) - 1) / (3 * b)));

  const dipoleF = (th, len) => { const h = PI * len, s = Math.sin(th); return Math.abs(s) < 1e-9 ? 0 : (Math.cos(h * Math.cos(th)) - Math.cos(h)) / s; };
  function dipole(len) {
    const N = 2000; let int = 0, mx = 0, thMax = PI / 2;
    for (let i = 0; i < N; i++) { const th = ((i + 0.5) / N) * PI, f2 = dipoleF(th, len) ** 2; int += f2 * Math.sin(th) * (PI / N); if (th <= PI / 2 + 1e-9 && f2 > mx * (1 + 1e-12)) { mx = f2; thMax = th; } }
    // half-power width of the strongest lobe
    const half = (dirn) => { let th = thMax; const step = 2e-4; while (th > 0 && th < PI && dipoleF(th, len) ** 2 > mx / 2) th += dirn * step; return th; };
    const hp = half(1) - half(-1);
    let lobes = 0; for (let i = 1; i < 1999; i++) { const f = (j) => dipoleF((j / 2000) * PI, len) ** 2; if (f(i) > f(i - 1) && f(i) >= f(i + 1) && f(i) > mx * 1e-6) lobes++; }
    const sin2 = Math.sin(PI * len) ** 2;
    return { int, max: mx, thMax, D: (2 * mx) / int, Rm: 60 * int, Rin: sin2 > 1e-9 ? (60 * int) / sin2 : Infinity, hpbw: hp, lobes };
  }
  const dipoleCurrent = (z, len) => Math.sin(TAU * (len / 2 - Math.abs(z)));   // z in wavelengths, |z| <= len/2

  function af(th, N, d, th0) { const psi = TAU * d * (Math.sin(th) - Math.sin(th0)), s = Math.sin(psi / 2); return Math.abs(s) < 1e-9 ? 1 : Math.sin((N * psi) / 2) / (N * s); }
  function gratingLobes(d, th0) { const out = []; for (let m = -4; m <= 4; m++) { if (!m) continue; const s = Math.sin(th0) + m / d; if (Math.abs(s) <= 1) out.push(Math.asin(s)); } return out; }
  function arrayHpbw(N, d, th0) {
    const go = (dirn) => { let th = th0; while (Math.abs(th) < PI / 2 && af(th, N, d, th0) ** 2 > 0.5) th += dirn * 1e-4; return th; };
    return go(1) - go(-1);
  }
  // instantaneous field of the array in the plane, unit-amplitude line sources along x, wavelength 1
  function arrayField(x, y, phase, N, d, th0) {
    let re = 0; const k = TAU, st = Math.sin(th0);
    for (let n = 0; n < N; n++) { const xn = (n - (N - 1) / 2) * d, r = Math.hypot(x - xn, y); re += Math.cos(k * r - phase + k * xn * st) / Math.sqrt(Math.max(r, 0.12)); }
    return re;
  }
  const M = { traj, retardedTime, fieldAt, fieldLine, larmor, beamPattern, beamPeakAngle, dipoleF, dipole, dipoleCurrent, af, gratingLobes, arrayHpbw, arrayField };
  (window.LabModels = window.LabModels || {})['radiation-antennas'] = M;

  // a polar grid for a figure with equal axes: rings at the given radii and spokes
  function polarGrid(f, rings, spokes, R = 1) {
    for (const r of rings) f.line(L.sample(0, TAU, 96, (a) => [r * Math.cos(a), r * Math.sin(a)]), { c: 'muted', w: 1, op: 0.45, layer: 'under' });
    for (let i = 0; i < spokes; i++) { const a = (i / spokes) * TAU; f.seg([0, 0], [R * Math.cos(a), R * Math.sin(a)], { c: 'muted', w: 1, op: 0.3, layer: 'under' }); }
  }

  /* ================= 1. an accelerated charge: field lines with kinks ================= */
  const BOX = [-7, 7, -4.4, 4.4];
  D['accelerated-charge'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const mode = clamp(Math.round(v.mode), 0, 2), beta = v.beta, tau = v.tau, tr = traj(mode, beta, tau);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, [
        T(tx`A charge moving at \(\beta c\) is braked to rest. Lines of \(\mathbf E\) are traced from the exact retarded field. Inside the dashed circle, which grows at \(c\), the field already points at the resting charge; outside it the news has not arrived, and the lines still aim at where the charge would have been (hollow marker). The kinks that join them are the radiation.`, tx`速さ \(\beta c\) で動いていた電荷を止めます。\(\mathbf E\) の力線は、厳密な遅延場からたどっています。速さ \(c\) で広がる破線の円の内側では、場はすでに止まった電荷の方を向いています。外側には知らせがまだ届いておらず、力線は電荷がいたはずの位置（白抜きの印）を向いたままです。その間をつなぐ折れ目が放射です。`),
        T(tx`A charge at rest is pushed up to \(\beta c\). Lines of \(\mathbf E\) are traced from the exact retarded field. Outside the dashed circle, which grows at \(c\), the field is still that of the charge at rest (hollow marker); inside, it moves with the charge and is squeezed towards the transverse plane. The kinks that join them are the radiation.`, tx`静止していた電荷を \(\beta c\) まで押します。\(\mathbf E\) の力線は、厳密な遅延場からたどっています。速さ \(c\) で広がる破線の円の外側では、場はまだ静止した電荷のもの（白抜きの印）です。内側では場は電荷とともに動き、進行方向に垂直な面へ押し縮められています。その間をつなぐ折れ目が放射です。`),
        T(tx`A charge oscillating along the horizontal axis with peak speed \(\beta c\). Lines of \(\mathbf E\) are traced from the exact retarded field: each reversal of the charge sends a kink outward at \(c\), and far away the kinks are the transverse wave. Nothing is radiated along the line of motion.`, tx`水平な軸に沿って、最大の速さ \(\beta c\) で振動する電荷です。\(\mathbf E\) の力線は、厳密な遅延場からたどっています。電荷が向きを変えるたびに折れ目が速さ \(c\) で外へ送られ、遠くではその折れ目が横波になります。運動の方向には何も放射されません。`),
      ][mode]);
      const f = L.fig(c1, { x: [BOX[0], BOX[1]], y: [BOX[2], BOX[3]], equal: true, axes: false, grid: false, maxH: 440 });
      f.seg([BOX[0], 0], [BOX[1], 0], { c: 'muted', w: 1, op: 0.4, layer: 'under' });
      const NL = 16, t0 = mode === 2 ? 0 : -3, t1 = 7.5;
      const paint = (t) => {
        f.clear('over');
        for (let j = 0; j < NL; j++) f.line(fieldLine(tr, t, ((j + 0.5) / NL) * TAU, BOX), { c: 'c1', w: 1.7, layer: 'over' });
        if (mode < 2 && t > 0) {
          const xc = mode === 0 ? 0 : 0, r0 = t, r1 = Math.max(0, t - tau), xe = tr.x(tau);
          f.line(L.sample(0, TAU, 120, (a) => [xc + r0 * Math.cos(a), r0 * Math.sin(a)]), { c: 'c2', w: 1.3, dash: '5 4', layer: 'over' });
          if (r1 > 0) f.line(L.sample(0, TAU, 120, (a) => [xe + r1 * Math.cos(a), r1 * Math.sin(a)]), { c: 'c2', w: 1, dash: '2 4', op: 0.7, layer: 'over' });
          const gx = tr.free(t); if (Math.abs(gx) < BOX[1]) f.dot(gx, 0, { c: 'c2', r: 5, hollow: true, layer: 'over' });
        }
        f.dot(tr.x(t), 0, { c: 'hl', r: 6.5, layer: 'over' });
      };
      L.h('p', 'lab-cap', c2, T(tx`Radiated power \(P=\tfrac23a^2\gamma^6\) (units \(q^2/4\pi\varepsilon_0c^3\)) against time, with the present moment in gold.`, tx`放射パワー \(P=\tfrac23a^2\gamma^6\)（単位 \(q^2/4\pi\varepsilon_0c^3\)）の時間変化で、金色が現在の時刻です。`));
      const pw = (t) => larmor(tr.a(t), tr.v(t)), ts = L.sample(t0, mode === 2 ? 8 : t1, 600, (t) => [t, pw(t)]), pmax = mode < 2 ? larmor(beta / tau, beta) : Math.max(1e-9, ...ts.map((q) => q[1]));
      const g = L.fig(c2, { x: mode === 2 ? [0, 8] : [-1, 2.5], y: [0, pmax * 1.15], aspect: 0.42, maxH: 170, xlabel: T(tx`time \(ct\)`, tx`時刻 \(ct\)`), ylabel: tx`\(P\)` });
      g.line(mode === 2 ? ts : L.sample(-1, 2.5, 700, (t) => [t, pw(t)]), { c: 'c1', w: 2.2 });
      const be = mode === 2 ? 0 : beta / 2, thm = beamPeakAngle(be), pk = beamPattern(thm, be);
      L.h('p', 'lab-cap', c2, mode === 2
        ? T(tx`Where the power goes at the instant of greatest acceleration, when the charge is momentarily at rest: \(\sin^2\theta\), with \(\theta\) measured from the line of motion.`, tx`加速度が最大の瞬間、つまり電荷が一瞬止まっているときのパワーの向きです。運動の方向から測った \(\theta\) に対して \(\sin^2\theta\) となります。`)
        : T(tx`Where the power goes, for emission at the middle of the pulse (speed \(\beta/2\)): \(\sin^2\theta/(1-\tfrac{\beta}{2}\cos\theta)^5\), with \(\theta\) measured from the direction of motion. Motion tips the lobes forward.`, tx`パルスの中央（速さ \(\beta/2\)）で出る放射のパワーの向きです。進行方向から測った \(\theta\) に対して \(\sin^2\theta/(1-\tfrac{\beta}{2}\cos\theta)^5\) で、運動がローブを前へ傾けます。`));
      const pf = L.fig(c2, { x: [-1.15, 1.15], y: [-1.08, 1.08], equal: true, axes: false, grid: false, maxH: 250 });
      polarGrid(pf, [0.25, 0.5, 0.75, 1], 12);
      pf.poly(L.sample(0, TAU, 360, (a) => { const r = beamPattern(a, be) / pk; return [r * Math.cos(a), r * Math.sin(a)]; }), { c: 'c1', w: 2.2, fo: 0.18 });
      pf.arrow([-1.1, 0], [1.12, 0], { c: 'muted', w: 1.2 }); pf.text(1.12, 0.07, T('motion', '運動'), { small: true, anchor: 'end' });
      pf.seg([0, 0], [Math.cos(thm), Math.sin(thm)], { c: 'hl', w: 1.6, dash: '4 3' });
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`lines of \(\mathbf E\); power`, tx`\(\mathbf E\) の力線、パワー`) }, { c: 'hl', kind: 'dot', label: T('the charge now', '現在の電荷') }, ...(mode < 2 ? [{ c: 'c2', dash: true, label: T(tx`light sphere of the change, radius \(ct\)`, tx`変化の光球、半径 \(ct\)`) }] : [])]);
      const gam = 1 / Math.sqrt(1 - beta * beta), amax = mode === 2 ? beta * tr.w : beta / tau;
      const ro = (t) => ctx.readout([
        { k: T(tx`speed \(\beta\), Lorentz factor \(\gamma\)`, tx`速さ \(\beta\)、ローレンツ因子 \(\gamma\)`), v: tx`\(${fmt(beta, 2)},\ ${fmt(gam, 3)}\)` },
        { k: T(tx`peak acceleration (units \(c^2\) per length)`, tx`最大の加速度（単位は \(c^2\) / 長さ）`), v: fmt(amax, 3) },
        { k: T(tx`peak power \(\tfrac23a^2\gamma^6\)`, tx`最大のパワー \(\tfrac23a^2\gamma^6\)`), v: fmt(pmax, 3), tone: 'key' },
        { k: T(tx`angle of strongest emission \(\theta_{\max}\)`, tx`最も強く放射する角 \(\theta_{\max}\)`), v: tx`\(${fmt(thm / DEG, 1)}^\circ\)` },
        { k: T(tx`time \(ct\)`, tx`時刻 \(ct\)`), v: fmt(t, 2) },
      ], mode === 2
        ? T('Field lines are attached to the charge, but they can only move at the speed of light, so shaking the charge sends a ripple down each line. The ripple is strongest broadside to the motion and absent along it.', '力線は電荷につながっていますが、光の速さでしか動けないので、電荷を揺らすと各力線にさざ波が伝わります。さざ波は運動に垂直な方向で最も強く、運動の方向にはありません。')
        : T(tx`In the shell the field is transverse and falls only as \(1/r\), not \(1/r^2\): the shell’s thickness stays the same while its area grows as \(r^2\), so the energy it carries does not fade. That is what makes it radiation.`, tx`殻の中では場は横向きで、\(1/r^2\) ではなく \(1/r\) でしか弱まりません。殻の厚さは変わらず面積が \(r^2\) で増えるので、殻が運ぶエネルギーは薄まりません。これが放射である理由です。`));
      let mark = null;
      ctx.state.anim = L.animator(ctx.host, (dt, tt, lab) => {
        const t = mode === 2 ? tt * 0.9 : t0 + tt * 1.25;
        if (mode < 2 && t > t1) { paint(t1); return false; }
        paint(t); g.clear('over'); const tm = mode === 2 ? t % 8 : t; g.dot(tm, pw(t), { c: 'hl', r: 5.5, layer: 'over' }); mark = t; ro(t);
        lab.textContent = T(`ct = ${fmt(t, 1)}`, `ct = ${fmt(t, 1)}`);
      }, { autoplay: !L.reduced(), initialT: mode === 2 ? 5.2 / 0.9 : (3.9 - t0) / 1.25, once: mode < 2, duration: mode < 2 ? (t1 - t0) / 1.25 : undefined });
      if (mark === null) ro(0);
    },
  };

  /* ================= 2. the dipole antenna and its pattern (3D) ================= */
  const LD = 1.5;   // scene units per wavelength
  D['dipole-pattern'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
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
      const len = v.len, dB = Math.round(v.scale) === 1, Dp = dipole(len), lam = 299.792458 / v.f;
      const rad = (th) => { const g = dipoleF(th, len) ** 2 / Dp.max; return dB ? Math.max(0, 1 + (10 * Math.log10(Math.max(g, 1e-9))) / 30) : g; };
      st.cur = { len, rad, Dp };
      L.setText(st.cap1, T(tx`A centre-fed dipole: two aluminium rods, driven at the gap between them. The surface around it is the radiation pattern, its distance from the centre in each direction showing the power sent that way (${dB ? 'decibel scale, 30 dB from centre to rim' : 'linear scale'}); a quarter is cut away. Drag the gold tip to change the antenna’s length \(L\).`, tx`中央で給電するダイポールです。2 本のアルミニウムの棒を、その間のすき間で駆動します。周りの曲面は放射パターンで、各方向の中心からの距離が、その方向へ送られるパワーを表します（${dB ? 'デシベル目盛り、中心から縁まで 30 dB' : '線形目盛り'}）。4 分の 1 を切り取ってあります。金色の先端をドラッグすると、アンテナの長さ \(L\) を変えられます。`));
      L.setText(st.cap2, T(tx`The pattern in a plane containing the antenna (vertical). Short antennas give the doughnut \(\sin^2\theta\); past one wavelength the currents in different parts of the rod oppose each other and the pattern splits into lobes.`, tx`アンテナ（縦）を含む平面でのパターンです。短いアンテナはドーナツ形の \(\sin^2\theta\) を与えます。1 波長を超えると、棒の各部分の電流が互いに逆向きになり、パターンは複数のローブに分かれます。`));
      L.setText(st.cap3, T(tx`The standing wave of current on the rods, \(I(z)=I_0\sin k(L/2-|z|)\): zero at the open ends. Warm and cool mark opposite directions of flow.`, tx`棒の上の電流の定在波 \(I(z)=I_0\sin k(L/2-|z|)\) です。開いた端で 0 になります。暖色と寒色は、流れの向きが逆であることを表します。`));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const pf = L.fig(st.g2, { x: [-1.15, 1.15], y: [-1.15, 1.15], equal: true, axes: false, grid: false, maxH: 300 });
      polarGrid(pf, [0.25, 0.5, 0.75, 1], 12);
      pf.poly(L.sample(0, TAU, 720, (a) => { const r = rad(a); return [r * Math.sin(a), r * Math.cos(a)]; }), { c: 'c1', w: 2.2, fo: 0.18 });
      pf.seg([0, -Math.min(1.1, len * 0.42)], [0, Math.min(1.1, len * 0.42)], { c: 'ink', w: 3 });
      pf.seg([0, 0], [Math.sin(Dp.thMax), Math.cos(Dp.thMax)], { c: 'hl', w: 1.6, dash: '4 3' });
      if (dB) [[0.25, '-22.5'], [0.5, '-15'], [0.75, '-7.5'], [1, '0 dB']].forEach(([r, s]) => pf.text(r * 0.72, -r * 0.72, s, { small: true, c: 'muted', anchor: 'start', dx: 2 }));
      const cf = L.fig(st.g3, { x: [-1.25, 1.25], y: [-1.3, 1.3], aspect: 0.5, maxH: 190, xlabel: T(tx`position \(z/\lambda\)`, tx`位置 \(z/\lambda\)`), ylabel: tx`\(I/I_0\)` });
      cf.hline(0, { c: 'muted' });
      const cur = L.sample(-len / 2, len / 2, 300, (z) => [z, dipoleCurrent(z, len)]);
      cf.area(cur.map(([z, i]) => [z, Math.max(0, i)]), { c: 'pos', fo: 0.35, base: 0 }); cf.area(cur.map(([z, i]) => [z, Math.min(0, i)]), { c: 'neg', fo: 0.35, base: 0 });
      cf.line(cur, { c: 'ink', w: 2 }); cf.seg([-len / 2, 0], [len / 2, 0], { c: 'ink', w: 3 }); cf.dot(0, dipoleCurrent(0, len), { c: 'hl', r: 4.5 });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T(tx`pattern \(F^2(\theta)/F^2_{\max}\)`, tx`パターン \(F^2(\theta)/F^2_{\max}\)`) }, { c: 'hl', dash: true, label: T('direction of the strongest lobe', '最も強いローブの方向') }, { c: 'pos', kind: 'fill', label: T('current one way', '一方向の電流') }, { c: 'neg', kind: 'fill', label: T('current the other way', '逆方向の電流') }]);
      ctx.readout([
        { k: T(tx`length \(L\)`, tx`長さ \(L\)`), v: tx`\(${fmt(len, 2)}\,\lambda=${fmt(len * lam, 3)}\ \mathrm{m}\)` },
        { k: T(tx`directivity \(D\)`, tx`指向性 \(D\)`), v: tx`\(${fmt(Dp.D, 3)}\ (${fmt(10 * Math.log10(Dp.D), 2)}\ \mathrm{dBi})\)`, tone: 'key' },
        { k: T('half-power beamwidth', '半値幅'), v: tx`\(${fmt(Dp.hpbw / DEG, 1)}^\circ\)` },
        { k: T('lobes in the half-plane', '半平面内のローブの数'), v: String(Dp.lobes) },
        { k: T(tx`radiation resistance at the feed`, tx`給電点での放射抵抗`), v: Number.isFinite(Dp.Rin) && Dp.Rin < 1e5 ? tx`\(${fmt(Dp.Rin, Dp.Rin < 10 ? 2 : 1)}\ \Omega\)` : T('very large (current node at the feed)', '非常に大きい（給電点が電流の節）'), tone: Math.abs(len - 0.5) < 0.006 ? 'good' : undefined },
      ], Math.abs(len - 0.5) < 0.03
        ? T('The half-wave dipole: a quarter wave of current on each rod, about 73 ohms at the feed, which is why 75 ohm cable became a standard.', '半波長ダイポールです。各棒に 4 分の 1 波長の電流が乗り、給電点で約 73 Ω になります。75 Ω のケーブルが標準になったのはそのためです。')
        : len < 0.2
          ? T(tx`A short antenna radiates the same doughnut as a single oscillating charge, but its radiation resistance, \(20\pi^2(L/\lambda)^2\) ohms, is tiny, so it is hard to feed efficiently.`, tx`短いアンテナは、振動する一つの電荷と同じドーナツ形に放射します。しかし放射抵抗 \(20\pi^2(L/\lambda)^2\) Ω はごく小さく、効率よく給電するのは難しくなります。`)
          : T(tx`The most that a single straight wire can concentrate broadside is reached near \(L=1.27\lambda\); beyond that the broadside lobe shrinks and oblique lobes take over.`, tx`1 本のまっすぐな線が真横へ集中できる限界は \(L=1.27\lambda\) 付近で達します。それを超えると真横のローブは縮み、斜めのローブが主になります。`));
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 1 : 0.9, maxH: 540, camera: [5.4, -6.6, 3.0], target: [0, 0, 0], fov: 34,
        label: T('3D dipole antenna inside its radiation pattern. Drag to rotate, drag the gold tip to change the length.', '放射パターンの中にある 3D のダイポールアンテナ。ドラッグで回転、金色の先端をドラッグして長さを変えられます。'),
        init(S) {
          st.flat = false; const TH = S.THREE;
          const alu = S.mat('#c9ced4', { metal: 0.95, rough: 0.24 }), black = S.mat('#25282c', { rough: 0.55, coat: 0.3 }), glass = S.mat('#d8d2bf', { rough: 0.5, coat: 0.4 });
          st.rods = [1, -1].map((sg) => { const m = new TH.Mesh(new TH.CylinderGeometry(0.024, 0.024, 1, 28).rotateX(PI / 2), alu); m.castShadow = true; m.userData.sg = sg; S.add(m); return m; });
          st.caps = [1, -1].map((sg) => { const m = new TH.Mesh(new TH.CylinderGeometry(0.03, 0.03, 0.035, 20).rotateX(PI / 2), black); m.userData.sg = sg; S.add(m); return m; });
          const ins = new TH.Mesh(new TH.BoxGeometry(0.11, 0.075, 0.15), black); ins.castShadow = true; S.add(ins);
          const boom = new TH.Mesh(new TH.CylinderGeometry(0.02, 0.02, 1.9, 20).rotateZ(PI / 2), glass); boom.position.set(-1.0, 0, 0); S.add(boom);
          const mast = new TH.Mesh(new TH.CylinderGeometry(0.04, 0.04, 3.2, 28).rotateX(PI / 2), alu); mast.position.set(-1.95, 0, -1.1); mast.castShadow = true; S.add(mast);
          const clampM = new TH.Mesh(new TH.BoxGeometry(0.12, 0.12, 0.1), S.mat('#8d9299', { metal: 0.8, rough: 0.4 })); clampM.position.set(-1.95, 0, 0); S.add(clampM);
          S.tube([[-0.06, 0.03, -0.05], [-0.5, 0.035, -0.045], [-1.2, 0.035, -0.045], [-1.82, 0.05, -0.06], [-1.9, 0.06, -0.3], [-1.9, 0.06, -1.4], [-1.9, 0.06, -2.7]], { r: 0.014, c: '#1d1f22', rough: 0.6, n: 80 });
          st.surf = S.surface(() => [0, 0, 0], { u: [0, PI], v: [0, 1.5 * PI], nu: 180, nv: 72, rough: 0.55, coat: 0.15, colour: () => S.cmap.warm(0) });
          st.surf.castShadow = false;
          st.rim = S.lines([], { c: 'ink', opacity: 0.75, w: 1.6 });
          S.label(T('feed', '給電点'), [0.12, -0.05, 0.02], { small: true });
          st.tip = S.handle([0, 0, 0.4], { c: 'hl', r: 0.07, plane: [[0, -1, 0], [0, 0, 0]], label: tx`\(L/2\)`, onDrag: (p) => { const half = clamp(p.z, 0.025 * LD, 1.25 * LD); ctx.set('len', Math.round((2 * half / LD) * 100) / 100); return [0, 0, half]; } });
        },
        update(S) {
          const { len: ln, rad: rf } = st.cur, half = (ln * LD) / 2, gap = 0.075, R0 = 2.3;
          st.rods.forEach((m) => { const l = Math.max(0.01, half - gap); m.scale.z = l; m.position.z = m.userData.sg * (gap + l / 2); });
          st.caps.forEach((m) => { m.position.z = m.userData.sg * (half + 0.012); });
          st.tip.at([0, 0, half]);
          const pt = (th, ph) => { const r = rf(th) * R0; return [r * Math.sin(th) * Math.cos(ph), r * Math.sin(th) * Math.sin(ph), r * Math.cos(th)]; };
          st.surf.update(pt, (th) => S.cmap.warm(clamp(0.1 + 0.9 * rf(th), 0, 1)));
          const segs = []; for (const ph of [0, 1.5 * PI]) for (let i = 0; i < 240; i++) segs.push([pt((i / 240) * PI, ph), pt(((i + 1) / 240) * PI, ph)]);
          for (let i = 0; i < 90; i++) segs.push([pt(PI / 2, (i / 90) * 1.5 * PI), pt(PI / 2, ((i + 1) / 90) * 1.5 * PI)]);
          st.rim.update(segs); S.invalidate();
        },
        fallback() { st.flat = true; st.v3.replaceChildren(); const f2 = L.fig(st.v3, { x: [-1.15, 1.15], y: [-1.15, 1.15], equal: true, axes: false, grid: false, maxH: 420 }); polarGrid(f2, [0.5, 1], 12); f2.poly(L.sample(0, TAU, 720, (a) => { const r = rad(a); return [r * Math.sin(a), r * Math.cos(a)]; }), { c: 'c1', w: 2.2, fo: 0.18 }); },
      });
    },
  };

  /* ================= 3. the phased array ================= */
  D['phased-array'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const N = Math.round(v.n), d = v.d, th0 = v.steer * DEG, gl = gratingLobes(d, th0), hp = arrayHpbw(N, d, th0);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`${N} identical sources in a row (gold), seen from above, each fed with the same signal delayed by a fixed phase step from its neighbour. Warm and cool are crests and troughs of the summed wave. Where the delays make the wavelets line up, they add into a beam; the dashed line is the direction asked for.`, tx`上から見た、一列に並ぶ ${N} 個の同じ波源（金色）です。それぞれに、隣から一定の位相だけ遅らせた同じ信号を与えます。暖色と寒色は、足し合わせた波の山と谷です。遅れによって素元波がそろう方向で、波は足し合わさってビームになります。破線は指定した方向です。`));
      const XW = 9, YH = 11;
      const f = L.fig(c1, { x: [-XW, XW], y: [0, YH], equal: true, axes: false, grid: false, maxH: 460 });
      const amp = 0.62 / Math.sqrt(N);
      const paint = (phase) => f.raster((x, y) => clamp(arrayField(x, y, phase, N, d, th0) * amp * Math.sqrt(Math.max(1, Math.hypot(x, y)) / 3), -1, 1), { cmap: 'div', res: 3 });
      f.seg([0, 0], [YH * 1.3 * Math.sin(th0), YH * 1.3 * Math.cos(th0)], { c: 'ink', w: 1.5, dash: '6 5' });
      for (const g of gl) f.seg([0, 0], [YH * 1.3 * Math.sin(g), YH * 1.3 * Math.cos(g)], { c: 'c2', w: 1.5, dash: '3 4' });
      for (let n = 0; n < N; n++) f.dot((n - (N - 1) / 2) * d, 0.06, { c: 'hl', r: 4 });
      L.h('p', 'lab-cap', c2, T(tx`The array factor \(|AF(\theta)|^2\) in decibels, \(\theta\) measured from straight ahead. Drag the gold point around the arc to steer the beam.`, tx`アレイファクター \(|AF(\theta)|^2\) をデシベルで表したもので、\(\theta\) は正面から測ります。金色の点を弧に沿ってドラッグすると、ビームの向きを変えられます。`));
      const pf = L.fig(c2, { x: [-1.15, 1.15], y: [-0.08, 1.15], equal: true, axes: false, grid: false, maxH: 250 });
      for (const r of [0.25, 0.5, 0.75, 1]) pf.line(L.sample(-PI / 2, PI / 2, 90, (a) => [r * Math.sin(a), r * Math.cos(a)]), { c: 'muted', w: 1, op: 0.45, layer: 'under' });
      for (let a = -90; a <= 90; a += 30) { pf.seg([0, 0], [Math.sin(a * DEG), Math.cos(a * DEG)], { c: 'muted', w: 1, op: 0.3, layer: 'under' }); pf.text(1.09 * Math.sin(a * DEG), 1.09 * Math.cos(a * DEG) - 0.02, `${a}°`, { small: true, c: 'muted' }); }
      const rdb = (th) => Math.max(0, 1 + (10 * Math.log10(Math.max(af(th, N, d, th0) ** 2, 1e-9))) / 40);
      pf.poly([[0, 0], ...L.sample(-PI / 2, PI / 2, 720, (a) => { const r = rdb(a); return [r * Math.sin(a), r * Math.cos(a)]; })], { c: 'c1', w: 2, fo: 0.18 });
      for (const g of gl) pf.seg([0, 0], [Math.sin(g), Math.cos(g)], { c: 'c2', w: 1.6, dash: '3 4' });
      pf.handle(Math.sin(th0), Math.cos(th0), { c: 'hl', label: T('steering direction', 'ビームの方向'), bounds: [-1.1, 1.1, 0, 1.1], onDrag: (x, y) => ctx.set('steer', clamp(Math.round(Math.atan2(x, Math.max(y, 1e-6)) / DEG), -70, 70)) });
      L.h('p', 'lab-cap', c2, T(tx`The same pattern against \(\sin\theta\), where it simply slides sideways as the beam is steered. Lobes inside the white band, \(|\sin\theta|\le1\), are real directions.`, tx`同じパターンを \(\sin\theta\) に対して描いたもので、ビームを振ると単に横へずれます。白い帯 \(|\sin\theta|\le1\) の中のローブが、実在する方向です。`));
      const uf = L.fig(c2, { x: [-2, 2], y: [-40, 8], aspect: 0.42, maxH: 180, xlabel: tx`\(\sin\theta\)`, ylabel: 'dB' });
      uf.rect(-2, -40, 1, 48, { c: 'muted', fill: true, fo: 0.14, nostroke: true }); uf.rect(1, -40, 1, 48, { c: 'muted', fill: true, fo: 0.14, nostroke: true });
      uf.line(L.sample(-2, 2, 900, (u) => { const psi = TAU * d * (u - Math.sin(th0)), s = Math.sin(psi / 2), a = Math.abs(s) < 1e-9 ? 1 : Math.sin((N * psi) / 2) / (N * s); return [u, Math.max(-40, 10 * Math.log10(Math.max(a * a, 1e-9)))]; }), { c: 'c1', w: 2 });
      uf.vline(Math.sin(th0), { c: 'hl', dash: '4 3' });
      L.legend(ctx.host, [{ c: 'pos', kind: 'fill', label: T('crest', '山') }, { c: 'neg', kind: 'fill', label: T('trough', '谷') }, { c: 'c1', label: tx`\(|AF|^2\)` }, { c: 'c2', dash: true, label: T('grating lobe', 'グレーティングローブ') }]);
      const dphi = (((-360 * d * Math.sin(th0)) % 360) + 540) % 360 - 180, dmax = 1 / (1 + Math.abs(Math.sin(th0)));
      ctx.readout([
        { k: T('phase step between neighbours', '隣どうしの位相差'), v: tx`\(${fmt(dphi, 1)}^\circ\)`, tone: 'key' },
        { k: T(tx`aperture \(Nd\)`, tx`開口 \(Nd\)`), v: tx`\(${fmt(N * d, 2)}\,\lambda\)` },
        { k: T('half-power beamwidth', '半値幅'), v: tx`\(${fmt(hp / DEG, 1)}^\circ\)` },
        { k: T(tx`largest spacing with no grating lobe, \(1/(1+|\sin\theta_0|)\)`, tx`グレーティングローブの出ない最大の間隔 \(1/(1+|\sin\theta_0|)\)`), v: tx`\(${fmt(dmax, 3)}\,\lambda\)` },
        { k: T('grating lobes', 'グレーティングローブ'), v: gl.length ? gl.map((g) => `${fmt(g / DEG, 1)}°`).join(', ') : T('none', 'なし'), tone: gl.length ? 'warn' : 'good' },
      ], gl.length
        ? T('The sources are far enough apart that a second direction also has every wavelet in step, a whole wavelength late from one source to the next. The array cannot tell that direction from the one you asked for.', '波源の間隔が広いので、別の方向でも、隣の波源からちょうど 1 波長遅れてすべての素元波がそろいます。アレイには、その方向と指定した方向の区別がつきません。')
        : T('The beam is steered with no moving parts: only the timing of the feeds changes. A wider aperture gives a narrower beam, and the beam fattens as it is steered away from straight ahead because the array looks shorter from the side.', 'ビームは、動く部品なしに向きを変えます。変わるのは給電のタイミングだけです。開口が広いほどビームは細くなり、正面から離れるほど、横から見たアレイが短く見えるのでビームは太くなります。'));
      ctx.state.anim = L.animator(ctx.host, (dt, t, lab) => { paint(TAU * 0.5 * t); lab.textContent = T('slowed for viewing', '見やすいように遅くして表示'); }, { autoplay: !L.reduced(), initialT: 0.3 });
    },
  };
})();
