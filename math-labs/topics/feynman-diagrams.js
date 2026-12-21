'use strict';
(() => {
  const L = window.Lab, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * 1. e+e- -> mu+mu- at tree level with photon and Z exchange (muon mass neglected), alpha = alpha(M_Z) = 1/128.9:
   *    dsigma/dOmega = alpha^2/(4s) [A0 (1 + c^2) + A1 c], chi = s/(s - MZ^2 + i MZ GZ), v = (-1/2 + 2 sw2)/(2 sw cw), a = (-1/2)/(2 sw cw).
   *    sigma = (4 pi alpha^2/3s) A0, A_FB = 3 A1/(8 A0). 1 GeV^-2 = 0.389379 mb.
   * 2. Rutherford and Mott (first Born approximation, point nucleus, no recoil):
   *    (Z alpha hbar c / 2 p c beta)^2 / sin^4(theta/2) times (1 - beta^2 sin^2(theta/2)) for the electron.
   * 3. Compton scattering: E'/E = 1/(1 + kappa(1 - cos)), Klein-Nishina dsigma/dOmega and its integral; r_e = 2.8179403 fm.
   */
  const ALPHA = 1 / 128.9, MZ = 91.1876, GZ = 2.4952, SW2 = 0.2312, GEV2NB = 389379.4;
  const NRM = 2 * Math.sqrt(SW2 * (1 - SW2)), VL = (-0.5 + 2 * SW2) / NRM, AL = -0.5 / NRM;
  function eeCoef(rs, ew = 1) {
    const s = rs * rs, den = (s - MZ * MZ) ** 2 + (MZ * GZ) ** 2, re = ew ? (s * (s - MZ * MZ)) / den : 0, ab2 = ew ? (s * s) / den : 0;
    const A0 = 1 + 2 * VL * VL * re + (VL * VL + AL * AL) ** 2 * ab2, A1 = 4 * AL * AL * re + 8 * VL * VL * AL * AL * ab2;
    return { s, A0, A1, re, ab2, qed: ((4 * PI * ALPHA * ALPHA) / (3 * s)) * GEV2NB, sig: ((4 * PI * ALPHA * ALPHA) / (3 * s)) * GEV2NB * A0, afb: (3 * A1) / (8 * A0) };
  }
  const eeDiff = (rs, c, ew = 1) => { const k = eeCoef(rs, ew); return ((ALPHA * ALPHA) / (4 * k.s)) * GEV2NB * (k.A0 * (1 + c * c) + k.A1 * c); };   // nb/sr
  const eeShape = (rs, c, ew = 1) => { const k = eeCoef(rs, ew); return 0.375 * ((1 + c * c) + (k.A1 / k.A0) * c); };   // (1/sigma) dsigma/dcos
  const ME = 0.51099895, HC = 197.3269804, AEM = 1 / 137.035999;
  const kin = (T) => { const E = T + ME, p = Math.sqrt(E * E - ME * ME); return { E, p, beta: p / E }; };
  const ruth = (T, Z, th) => { const k = kin(T); return ((Z * AEM * HC) / (2 * k.p * k.beta)) ** 2 / Math.sin(th / 2) ** 4; };   // fm^2/sr
  const mottF = (T, th) => 1 - kin(T).beta ** 2 * Math.sin(th / 2) ** 2;
  const mott = (T, Z, th) => ruth(T, Z, th) * mottF(T, th);
  const qT = (T, th) => 2 * kin(T).p * Math.sin(th / 2);
  const RE = 2.8179403262, SIGT = ((8 * PI) / 3) * RE * RE / 100;   // barn
  const eRatio = (kap, th) => 1 / (1 + kap * (1 - Math.cos(th)));
  const kn = (kap, th) => { const r = eRatio(kap, th); return 0.5 * RE * RE * r * r * (r + 1 / r - Math.sin(th) ** 2); };   // fm^2/sr
  const thomson = (th) => 0.5 * RE * RE * (1 + Math.cos(th) ** 2);
  function sigKN(kap) {   // barn
    if (kap < 1e-3) return SIGT * (1 - 2 * kap + 5.2 * kap * kap);
    const k = kap, l = Math.log(1 + 2 * k);
    return (2 * PI * RE * RE / 100) * (((1 + k) / (k * k)) * ((2 * (1 + k)) / (1 + 2 * k) - l / k) + l / (2 * k) - (1 + 3 * k) / (1 + 2 * k) ** 2);
  }
  const edge = (EkeV) => { const k = EkeV / (ME * 1000); return (EkeV * 2 * k) / (1 + 2 * k); };

  const M = { ALPHA, MZ, GZ, VL, AL, eeCoef, eeDiff, eeShape, kin, ruth, mottF, mott, qT, RE, SIGT, eRatio, kn, thomson, sigKN, edge, ME, HC };
  (window.LabModels = window.LabModels || {})['feynman-diagrams'] = M;
  if (!L.fig) return; // model-only load (checks)
  const T = L.T, fmt = L.fmt;

  // ---- drawing Feynman diagrams in a figure with axes off
  const wavy = (f, a, b, o = {}) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len, n = Math.max(4, Math.round(len / (o.lam ?? 0.28))), amp = o.amp ?? 0.09;
    f.line(L.sample(0, 1, 16 * n, (t) => [a[0] + dx * t + nx * amp * Math.sin(TAU * n * t), a[1] + dy * t + ny * amp * Math.sin(TAU * n * t)]), { c: o.c ?? 'c4', w: 1.8 });
  };
  const fermion = (f, a, b, c = 'ink', w = 1.8) => { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; f.arrow(a, [a[0] + (b[0] - a[0]) * 0.58, a[1] + (b[1] - a[1]) * 0.58], { c, w }); f.seg(m, b, { c, w }); };
  const vtx = (f, p) => f.dot(p[0], p[1], { c: 'ink', r: 3.5, layer: 'main' });
  const lab = (f, p, s, o = {}) => f.text(p[0], p[1], s, { small: true, layer: 'main', ...o });

  /* ================= 1. e+e- -> mu+mu- (3D) ================= */
  const RS0 = 10, RS1 = 140, RMU = 1.55;
  function diagS(host, ew) {
    const f = L.fig(host, { x: [0, 6], y: [0, 2.6], equal: true, axes: false, grid: false, maxH: 130 });
    const A = [2, 1.3], B = [4, 1.3];
    fermion(f, [0.4, 0.2], A, 'c1'); fermion(f, A, [0.4, 2.4], 'c2');
    wavy(f, A, B, { c: 'c4' });
    fermion(f, B, [5.6, 2.4], 'hl'); fermion(f, [5.6, 0.2], B, 'c3');
    vtx(f, A); vtx(f, B);
    lab(f, [0.4, 0.2], tx`\(e^-\)`, { anchor: 'end', dx: -4, dy: 4 }); lab(f, [0.4, 2.4], tx`\(e^+\)`, { anchor: 'end', dx: -4, dy: 4 });
    lab(f, [5.6, 2.4], tx`\(\mu^-\)`, { anchor: 'start', dx: 4, dy: 4 }); lab(f, [5.6, 0.2], tx`\(\mu^+\)`, { anchor: 'start', dx: 4, dy: 4 });
    lab(f, [3, 1.3], ew ? tx`\(\gamma,\ Z\)` : tx`\(\gamma\)`, { anchor: 'middle', dy: -12, c: 'c4' });
    return f;
  }
  D['fd-ee-mumu'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1); st.dg = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g1 = L.h('div', '', st.c2);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const ew = Math.round(v.ew), rs = v.rs, th = v.th * DEG, k = eeCoef(rs, ew), c = Math.cos(th);
      st.rs = rs; st.ew = ew; st.th = th;
      L.setText(st.cap1, T(tx`An annihilation at the center of a schematic detector: the electron arrives from the left, the positron from the right. The teal surface has radius proportional to \(d\sigma/d\Omega\) in each direction; the gold track is the muon, the violet one the antimuon. Drag the muon to change \(\theta\).`, tx`模式的な検出器の中心での対消滅です。電子は左から、陽電子は右から来ます。青緑の曲面の各方向の半径は \(d\sigma/d\Omega\) に比例します。金色の飛跡がミューオン、紫が反ミューオンです。ミューオンをドラッグすると \(\theta\) が変わります。`));
      L.setText(st.cap2, T(tx`Total cross section against collision energy, on a logarithmic scale: QED alone (dashed) falls as \(1/s\); the Z adds the resonance. Drag the gold point.`, tx`衝突エネルギーに対する全断面積を対数目盛りで示します。QED だけ（破線）は \(1/s\) のように減り、Z が共鳴を加えます。金色の点をドラッグしてください。`));
      L.setText(st.cap3, T(tx`The angular distribution \(\frac1\sigma\frac{d\sigma}{d\cos\theta}\): QED gives \(\tfrac38(1+\cos^2\theta)\) (dashed); interference with the Z tilts it.`, tx`角度分布 \(\frac1\sigma\frac{d\sigma}{d\cos\theta}\) です。QED は \(\tfrac38(1+\cos^2\theta)\)（破線）を与え、Z との干渉がそれを傾けます。`));
      st.g1.replaceChildren(); st.g2.replaceChildren(); st.leg.replaceChildren(); st.dg.replaceChildren();
      const lg = (x) => Math.log10(x);
      const f = L.fig(st.g1, { x: [RS0, RS1], y: [-3, 0.6], aspect: 0.6, maxH: 260, xlabel: T(tx`\(\sqrt s\) (GeV)`, tx`\(\sqrt s\)（GeV）`), ylabel: tx`\(\log_{10}(\sigma/\mathrm{nb})\)` });
      f.line(L.sample(RS0, RS1, 200, (r) => [r, lg(eeCoef(r, 0).qed)]), { c: 'muted', w: 1.4, dash: '5 4' });
      if (ew) f.line(L.sample(RS0, RS1, 700, (r) => [r, lg(eeCoef(r, 1).sig)]), { c: 'c1', w: 2.4 });
      f.handle(rs, lg(k.sig), { c: 'hl', axis: 'x', bounds: [RS0, RS1, -3, 0.6], label: tx`\(\sqrt s\)`, onDrag: (x) => ctx.set('rs', clamp(Math.round(x * 10) / 10, RS0, RS1)) });
      const g = L.fig(st.g2, { x: [-1, 1], y: [0, 1.25], aspect: 0.55, maxH: 220, xlabel: tx`\(\cos\theta\)`, ylabel: tx`\(\frac1\sigma\frac{d\sigma}{d\cos\theta}\)` });
      g.line(L.sample(-1, 1, 100, (x) => [x, 0.375 * (1 + x * x)]), { c: 'muted', w: 1.4, dash: '5 4' });
      g.line(L.sample(-1, 1, 100, (x) => [x, eeShape(rs, x, ew)]), { c: 'c3', w: 2.4 });
      g.dot(c, eeShape(rs, c, ew), { c: 'hl', r: 5.5 });
      diagS(st.dg, ew);
      L.legend(st.leg, [{ c: 'c1', label: T(tx`\(\sigma(e^+e^-\to\mu^+\mu^-)\) with the Z`, tx`Z を含む \(\sigma(e^+e^-\to\mu^+\mu^-)\)`) }, { c: 'muted', dash: true, label: T('QED alone', 'QED のみ') }, { c: 'c3', label: T(tx`\(d\sigma/d\Omega\); angular distribution`, tx`\(d\sigma/d\Omega\)、角度分布`) }, { c: 'hl', label: T(tx`muon \(\mu^-\)`, tx`ミューオン \(\mu^-\)`) }, { c: 'c4', label: T(tx`antimuon \(\mu^+\); exchanged boson`, tx`反ミューオン \(\mu^+\)、交換されるボソン`) }]);
      ctx.readout([
        { k: T(tx`QED \(4\pi\alpha^2/3s\)`, tx`QED \(4\pi\alpha^2/3s\)`), v: tx`\(${fmt(k.qed, 4)}\ \mathrm{nb}\)` },
        { k: T(tx`\(\sigma\) (tree level)`, tx`\(\sigma\)（ツリーレベル）`), v: tx`\(${fmt(k.sig, 4)}\ \mathrm{nb}\)`, tone: 'key' },
        { k: T('ratio to QED', 'QED との比'), v: fmt(k.A0, 4) },
        { k: tx`\(A_{FB}\)`, v: fmt(k.afb, 3), tone: Math.abs(k.afb) > 0.05 ? 'warn' : undefined },
        { k: T(tx`\(d\sigma/d\Omega\) at \(\theta\)`, tx`\(\theta\) での \(d\sigma/d\Omega\)`), v: tx`\(${fmt(eeDiff(rs, c, ew) * 1000, 4)}\ \mathrm{pb/sr}\)` },
      ], !ew
        ? T(tx`Pure QED: the distribution is symmetric, \(1+\cos^2\theta\), and the cross section is \(86.8/s\) nb at \(\alpha=1/137\), here a little larger with \(\alpha(M_Z)\).`, tx`純粋な QED では分布は対称な \(1+\cos^2\theta\) で、断面積は \(\alpha=1/137\) のとき \(86.8/s\) nb、ここでは \(\alpha(M_Z)\) を使うので少し大きくなります。`)
        : Math.abs(rs - MZ) < 2
          ? T('On the Z resonance the Z alone dominates: the cross section is over a hundred times the QED value, and the asymmetry is small because the charged leptons couple to the Z almost purely axially.', 'Z の共鳴では Z だけが支配的です。断面積は QED の値の 100 倍以上で、荷電レプトンはほぼ純粋に軸性的に Z と結合するので、非対称は小さくなります。')
          : rs < MZ
            ? T('Below the Z the interference term is negative: more muons go backward, opposite to the incoming electron.', 'Z より下では干渉項が負で、入ってくる電子と逆の後ろ向きにミューオンが多く飛びます。')
            : T('Above the Z the interference term changes sign and the muons go forward.', 'Z より上では干渉項の符号が変わり、ミューオンは前向きに飛びます。'));
      const surf = (S) => (u, w) => { const t = u * PI, ph = w * TAU, mx = Math.max(eeDiff(st.rs, 1, st.ew), eeDiff(st.rs, -1, st.ew)), r = (1.15 * eeDiff(st.rs, Math.cos(t), st.ew)) / mx; return [r * Math.cos(t), r * Math.sin(t) * Math.cos(ph), r * Math.sin(t) * Math.sin(ph)]; };
      L.view3d(ctx, v, {
        host: st.v3, aspect: ctx.host.clientWidth < 560 ? 0.9 : 0.72, maxH: 440, camera: [1.8, -5.2, 2.4], target: [0, 0, 0], fov: 33,
        label: T('3D event display of electron-positron annihilation into a muon pair, with the angular distribution as a surface. Drag to rotate; drag the gold muon to change the angle.', '電子と陽電子の対消滅によるミューオン対の生成を示す 3D のイベント表示で、角度分布を曲面で示しています。ドラッグで回転、金色のミューオンで角度を変えられます。'),
        init(S) {
          st.flat = false;
          S.tube([[-2.6, 0, 0], [2.6, 0, 0]], { r: 0.05, c: '#c9ccd1', metal: 0.9, rough: 0.3 });
          const rings = [];
          for (const x of L.seq(9, (i) => -1.8 + 0.45 * i)) for (let i = 0; i < 64; i++) { const a = (TAU * i) / 64, b = (TAU * (i + 1)) / 64; rings.push([[x, 1.75 * Math.cos(a), 1.75 * Math.sin(a)], [x, 1.75 * Math.cos(b), 1.75 * Math.sin(b)]]); }
          for (let i = 0; i < 16; i++) { const a = (TAU * i) / 16; rings.push([[-1.8, 1.75 * Math.cos(a), 1.75 * Math.sin(a)], [1.8, 1.75 * Math.cos(a), 1.75 * Math.sin(a)]]); }
          S.lines(rings, { c: 'muted', opacity: 0.3, w: 1 });
          
          S.arrow([-2.5, 0, 0], [1.7, 0, 0], { c: 'c1', r: 0.035 }); S.arrow([2.5, 0, 0], [-1.7, 0, 0], { c: 'c2', r: 0.035 });
          S.label(tx`\(e^-\)`, [-2.45, 0, 0.25], { c: 'c1' }); S.label(tx`\(e^+\)`, [2.45, 0, 0.25], { c: 'c2' });
          st.surf = S.surface(surf(S), { u: [0, 1], v: [0, 1], nu: 72, nv: 72, c: 'c3', opacity: 0.38, rough: 0.4 });
          st.mu = S.tube([[0, 0, 0], [1, 0, 0]], { r: 0.03, c: 'hl', glow: 0.2 }); st.amu = S.tube([[0, 0, 0], [-1, 0, 0]], { r: 0.03, c: 'c4' });
          st.knob = S.handle([RMU, 0, 0], { c: 'hl', r: 0.08, sphere: [[0, 0, 0], RMU], onDrag: (q) => { const a = Math.round(Math.acos(clamp(q.x / q.length(), -1, 1)) / DEG); ctx.set('th', clamp(a, 0, 180)); const t = a * DEG; return [RMU * Math.cos(t), 0, RMU * Math.sin(t)]; } });
          st.lmu = S.label(tx`\(\mu^-\)`, [1, 0, 0], { c: 'hl' }); st.lth = S.label(tx`\(\theta\)`, [0.4, 0, 0.1], { c: 'muted', small: true });
        },
        update(S) {
          const t = st.th, d = [Math.cos(t), 0, Math.sin(t)];
          st.surf.update(surf(S));
          st.mu.update([[0, 0, 0], d.map((x) => x * RMU)]); st.amu.update([[0, 0, 0], d.map((x) => -x * RMU)]);
          st.knob.at(d.map((x) => x * RMU)); st.lmu.set(d.map((x) => x * (RMU + 0.22)));
          st.lth.set([0.45 * Math.cos(t / 2), 0, 0.45 * Math.sin(t / 2)]);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f2 = L.fig(st.v3, { x: [-1.6, 1.6], y: [-1.3, 1.3], equal: true, axes: false, maxH: 360 });
          f2.seg([-1.6, 0], [1.6, 0], { c: 'muted', w: 1.4 });
          const mx = Math.max(eeDiff(rs, 1, ew), eeDiff(rs, -1, ew));
          f2.poly(L.sample(0, TAU, 240, (a) => { const r = (1.15 * eeDiff(rs, Math.cos(a), ew)) / mx; return [r * Math.cos(a), r * Math.sin(a)]; }), { c: 'c3', fo: 0.2, w: 2 });
          f2.arrow([0, 0], [RMU * 0.8 * Math.cos(th), RMU * 0.8 * Math.sin(th)], { c: 'hl', w: 2.6 }); f2.arrow([0, 0], [-RMU * 0.8 * Math.cos(th), -RMU * 0.8 * Math.sin(th)], { c: 'c4', w: 2.2 });
        },
      });
    },
  };

  /* ================= 2. Rutherford and Mott ================= */
  function diagT(host) {
    const f = L.fig(host, { x: [0, 6], y: [0, 2.8], equal: true, axes: false, grid: false, maxH: 130 });
    const A = [3, 2.1], B = [3, 0.6];
    fermion(f, [0.6, 2.5], A, 'c1'); fermion(f, A, [5.4, 2.5], 'c1');
    wavy(f, A, B, { c: 'c4', lam: 0.25 });
    f.seg([0.6, 0.55], [5.4, 0.55], { c: 'c2', w: 4 }); f.seg([0.6, 0.65], [5.4, 0.65], { c: 'c2', w: 1 });
    vtx(f, A); vtx(f, B);
    lab(f, [0.6, 2.5], tx`\(e^-\)`, { anchor: 'end', dx: -4, dy: 4 }); lab(f, [0.6, 0.6], tx`\(Ze\)`, { anchor: 'end', dx: -4, dy: 4, c: 'c2' });
    lab(f, [3, 1.35], tx`\(\gamma,\ q\)`, { anchor: 'start', dx: 10, c: 'c4' }); lab(f, A, tx`\(-ie\gamma^\mu\)`, { anchor: 'middle', dy: -10 });
    return f;
  }
  D['fd-mott'] = {
    render(ctx, v) {
      const Tk = 10 ** v.lT, Z = v.Z, th = v.th * DEG, K = kin(Tk), R = ruth(Tk, Z, th), Mo = mott(Tk, Z, th), q = qT(Tk, th);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Differential cross section against angle, on a logarithmic scale (mb/sr): Rutherford for a spinless projectile (dashed) and Mott for the electron (blue). Drag the gold point.`, tx`角度に対する微分断面積を対数目盛り（mb/sr）で示します。スピンのない入射粒子に対するラザフォードの式（破線）と、電子に対するモットの式（青）です。金色の点をドラッグしてください。`));
      const lg = (x) => Math.log10(Math.max(1e-12, x * 10));   // fm^2 -> mb
      const ys = L.sample(10, 180, 200, (d) => [d, lg(ruth(Tk, Z, d * DEG))]), ytop = Math.ceil(Math.max(...ys.map((p) => p[1])) + 0.2), ybot = Math.floor(lg(mott(Tk, Z, 179 * DEG))) - 0.5;
      const yb = Math.max(ybot, ytop - 9);
      const f = L.fig(c1, { x: [10, 180], y: [yb, ytop], aspect: 0.72, maxH: 400, xlabel: T(tx`scattering angle \(\theta\) (°)`, tx`散乱角 \(\theta\)（°）`), ylabel: tx`\(\log_{10}(d\sigma/d\Omega)\)` });
      f.line(ys, { c: 'muted', w: 1.6, dash: '5 4' });
      f.line(L.sample(10, 180, 300, (d) => [d, lg(mott(Tk, Z, d * DEG))]).filter((p) => p[1] > yb - 1), { c: 'c1', w: 2.6 });
      f.handle(v.th, Math.max(yb, lg(Mo)), { c: 'hl', axis: 'x', bounds: [10, 180, yb, ytop], label: tx`\(\theta\)`, onDrag: (x) => ctx.set('th', clamp(Math.round(x), 10, 180)) });
      L.h('p', 'lab-cap', c2, T(tx`The one diagram: a virtual photon carrying momentum transfer \(q\) between the electron and the nucleus.`, tx`図は一つです。仮想光子が運動量移行 \(q\) を電子と原子核の間で運びます。`));
      diagT(c2);
      L.h('p', 'lab-cap', c2, T(tx`The Mott factor \(1-\beta^2\sin^2(\theta/2)\) at this energy (blue) and in the limit \(\beta\to1\) (dashed): the electron’s spin forbids it to turn straight round.`, tx`このエネルギーでのモットの因子 \(1-\beta^2\sin^2(\theta/2)\)（青）と、\(\beta\to1\) の極限（破線）です。電子のスピンが、真後ろへ向きを変えることを禁じます。`));
      const g = L.fig(c2, { x: [0, 180], y: [0, 1.05], aspect: 0.55, maxH: 220, xlabel: tx`\(\theta\) (°)`, ylabel: T('ratio', '比') });
      g.line(L.sample(0, 180, 120, (d) => [d, 1 - Math.sin((d * DEG) / 2) ** 2]), { c: 'muted', w: 1.4, dash: '5 4' });
      g.line(L.sample(0, 180, 120, (d) => [d, mottF(Tk, d * DEG)]), { c: 'c1', w: 2.4 });
      g.dot(v.th, mottF(Tk, th), { c: 'hl', r: 5.5 });
      L.legend(ctx.host, [{ c: 'c1', label: T('Mott (electron, spin one half)', 'モット（電子、スピン 1/2）') }, { c: 'muted', dash: true, label: T(tx`Rutherford; Mott factor at \(\beta=1\)`, tx`ラザフォード、\(\beta=1\) でのモットの因子`) }, { c: 'c4', label: T('exchanged photon', '交換される光子') }, { c: 'c2', label: T('nucleus', '原子核') }]);
      ctx.readout([
        { k: T(tx`momentum \(pc\); speed \(\beta\)`, tx`運動量 \(pc\)、速さ \(\beta\)`), v: tx`\(${fmt(K.p, 4)}\ \mathrm{MeV},\ ${fmt(K.beta, 5)}\)` },
        { k: T(tx`momentum transfer \(|\mathbf q|\); \(\hbar/q\)`, tx`運動量移行 \(|\mathbf q|\)、\(\hbar/q\)`), v: tx`\(${fmt(q, 4)}\ \mathrm{MeV},\ ${fmt(HC / q, 3)}\ \mathrm{fm}\)` },
        { k: T('Rutherford', 'ラザフォード'), v: tx`\(${fmt(R * 10, 4)}\ \mathrm{mb/sr}\)` },
        { k: T('Mott', 'モット'), v: tx`\(${fmt(Mo * 10, 4)}\ \mathrm{mb/sr}\)`, tone: 'key' },
        { k: T('Mott / Rutherford', 'モット / ラザフォード'), v: fmt(Mo / R, 4) },
      ], K.beta > 0.99 && v.th > 170
        ? T('Near backscattering a relativistic electron almost never scatters: its helicity is conserved at the vertex, and turning round would need a flip of the spin along the path.', 'ほぼ後方散乱では、相対論的な電子はほとんど散乱されません。頂点でヘリシティが保存し、向きを変えるには進行方向に対するスピンの反転が必要だからです。')
        : T(tx`The \(1/\sin^4(\theta/2)\) of the photon propagator dominates; the spin factor only bends the curve down at large angles, more strongly the faster the electron.`, tx`光子の伝播関数からの \(1/\sin^4(\theta/2)\) が支配的で、スピンの因子は大きな角度で曲線を下へ曲げるだけです。電子が速いほど、その効果は強くなります。`));
    },
  };

  /* ================= 3. Compton scattering ================= */
  function diagC(host) {
    const f = L.fig(host, { x: [0, 12.4], y: [-0.6, 2.8], equal: true, axes: false, grid: false, maxH: 120 });
    for (const [ox, u] of [[0, 0], [6.4, 1]]) {
      const A = [ox + 2, 1.1], B = [ox + 4, 1.1];
      fermion(f, [ox + 0.3, 1.1], A, 'c1'); fermion(f, A, B, 'c1'); fermion(f, B, [ox + 5.7, 1.1], 'c1');
      wavy(f, [ox + 0.4, 2.6], u ? B : A, { c: 'c2', lam: 0.3 }); wavy(f, u ? A : B, [ox + 5.6, 2.6], { c: 'hl', lam: 0.3 });
      vtx(f, A); vtx(f, B);
      lab(f, [ox + 3, 1.1], u ? tx`\(p-k'\)` : tx`\(p+k\)`, { anchor: 'middle', dy: 16, c: 'c1' });
    }
    lab(f, [3, -0.35], T('s channel', 's チャンネル'), { anchor: 'middle', dy: 4, c: 'muted' }); lab(f, [9.4, -0.35], T('u channel', 'u チャンネル'), { anchor: 'middle', dy: 4, c: 'muted' });
    return f;
  }
  D['fd-compton'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const E = 10 ** v.lE, kap = E / (ME * 1000), th = v.th * DEG, r = eRatio(kap, th), dS = kn(kap, th), sK = sigKN(kap), Ted = edge(E);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`\(d\sigma/d\Omega\) as a polar plot for a photon arriving from the left: the distance from the center in each direction is the cross section for scattering that way (blue), with Thomson’s low-energy limit dashed. Drag the gold point round the curve to choose \(\theta\).`, tx`左から来る光子についての \(d\sigma/d\Omega\) の極座標の図です。中心から各方向への距離が、その向きに散乱される断面積です（青）。破線はトムソンの低エネルギーの極限です。金色の点を曲線に沿ってドラッグして \(\theta\) を選んでください。`));
      const R0 = RE * RE;   // Thomson forward value
      const f = L.fig(c1, { x: [-1.25, 1.25], y: [-1.15, 1.15], equal: true, axes: false, maxH: 400 });
      f.circle(0, 0, 0.5, { c: 'muted', w: 0.8, dash: '2 4', layer: 'under' }); f.circle(0, 0, 1, { c: 'muted', w: 0.8, dash: '2 4', layer: 'under' });
      f.seg([-1.2, 0], [1.2, 0], { c: 'muted', w: 1, layer: 'under' });
      f.arrow([-1.22, 0], [-0.75, 0], { c: 'c2', w: 2.4 }); f.text(-1.0, 0, tx`\(E\)`, { dy: -8, anchor: 'middle', c: 'c2', small: true, layer: 'main' });
      const polar = (kp) => L.sample(0, TAU, 360, (a) => { const rr = kn(kp, a) / R0; return [rr * Math.cos(a), rr * Math.sin(a)]; });
      f.poly(L.sample(0, TAU, 240, (a) => { const rr = thomson(a) / R0; return [rr * Math.cos(a), rr * Math.sin(a)]; }), { c: 'muted', w: 1.2, dash: '5 4', fo: 0, layer: 'under' });
      const draw = (kp) => { f.clear('over'); f.poly(polar(kp), { c: 'c1', fo: 0.18, w: 2.4, layer: 'over' }); };
      draw(kap);
      const pr = dS / R0;
      f.seg([0, 0], [1.15 * Math.cos(th), 1.15 * Math.sin(th)], { c: 'hl', w: 1.4, dash: '4 3', layer: 'main' });
      f.text(1.15 * Math.cos(th), 1.15 * Math.sin(th), tx`\(E'\)`, { small: true, dx: 6, anchor: 'start', c: 'hl', layer: 'main' });
      f.handle(pr * Math.cos(th), pr * Math.sin(th), { c: 'hl', label: tx`\(\theta\)`, onDrag: (x, y) => { const a = Math.round(Math.abs(Math.atan2(y, x)) / DEG); ctx.set('th', clamp(a, 0, 180)); } });
      L.h('p', 'lab-cap', c2, T(tx`Total cross section per electron in units of the Thomson value \(\sigma_T=0.665\) b, against photon energy. Drag the gold point.`, tx`電子 1 個あたりの全断面積を、トムソンの値 \(\sigma_T=0.665\) b を単位として、光子のエネルギーに対して描いています。金色の点をドラッグしてください。`));
      const g = L.fig(c2, { x: [0, 4.5], y: [0, 1.05], aspect: 0.6, maxH: 250, xlabel: T(tx`photon energy \(E\) (keV)`, tx`光子のエネルギー \(E\)（keV）`), ylabel: tx`\(\sigma/\sigma_T\)`, ticksX: [[0, '1'], [1, '10'], [2, '100'], [3, '1000'], [4, '10 000']] });
      g.vline(Math.log10(ME * 1000), { c: 'muted', w: 1, dash: '2 4', layer: 'under' });
      g.text(Math.log10(ME * 1000), 1.05, tx`\(m_ec^2\)`, { small: true, dx: 4, dy: 13, anchor: 'start', c: 'muted', layer: 'main' });
      g.line(L.sample(0, 4.5, 240, (x) => [x, sigKN(10 ** x / (ME * 1000)) / SIGT]), { c: 'c1', w: 2.4 });
      g.handle(v.lE, sK / SIGT, { c: 'hl', axis: 'x', bounds: [0, 4.5, 0, 1.05], label: tx`\(E\)`, onDrag: (x) => ctx.set('lE', clamp(Math.round(x * 100) / 100, 0, 4.5)) });
      L.h('p', 'lab-cap', c2, T('The two diagrams of the lowest order, time running to the right.', '最低次の二つの図で、時間は右へ流れます。'));
      diagC(c2);
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`Klein-Nishina \(d\sigma/d\Omega\); electron line`, tx`クライン・仁科の \(d\sigma/d\Omega\)、電子の線`) }, { c: 'muted', dash: true, label: T('Thomson limit', 'トムソンの極限') }, { c: 'c2', label: T('incoming photon', '入ってくる光子') }, { c: 'hl', label: T('scattered photon', '散乱された光子') }]);
      ctx.readout([
        { k: T(tx`\(\kappa=E/m_ec^2\)`, tx`\(\kappa=E/m_ec^2\)`), v: fmt(kap, 4) },
        { k: T(tx`scattered energy \(E'\)`, tx`散乱された光子のエネルギー \(E'\)`), v: tx`\(${fmt(E * r, 4)}\ \mathrm{keV}\)` },
        { k: T(tx`electron energy \(E-E'\); Compton edge`, tx`電子のエネルギー \(E-E'\)、コンプトン端`), v: tx`\(${fmt(E * (1 - r), 4)},\ ${fmt(Ted, 4)}\ \mathrm{keV}\)` },
        { k: tx`\(d\sigma/d\Omega\)`, v: tx`\(${fmt(dS * 10, 4)}\ \mathrm{mb/sr}\)` },
        { k: T(tx`\(\sigma\); \(\sigma/\sigma_T\)`, tx`\(\sigma\)、\(\sigma/\sigma_T\)`), v: tx`\(${fmt(sK, 4)}\ \mathrm b,\ ${fmt(sK / SIGT, 4)}\)`, tone: 'key' },
      ], kap < 0.02
        ? T('Thomson regime: the electron hardly recoils and the pattern is the symmetric classical dipole one.', 'トムソンの領域です。電子はほとんど反跳せず、模様は対称な古典的双極子の形です。')
        : T('The scattered photons lose energy to the recoiling electron, and the pattern leans forward: backscattering is suppressed by the factor of the energy ratio squared.', '散乱された光子は反跳する電子にエネルギーを渡し、模様は前へ傾きます。後方散乱は、エネルギーの比の 2 乗の因子で抑えられます。'));
      st.anim = L.animator(ctx.host, (dt, t, lab2) => { const lx = Math.min(v.lE, t * 1.2); draw(10 ** lx / (ME * 1000)); lab2.textContent = T(`photon energy ${fmt(10 ** lx, 3)} keV`, `光子のエネルギー ${fmt(10 ** lx, 3)} keV`); return lx < v.lE; }, { autoplay: false, once: true, initialT: 100, playLabel: T('Raise the energy', 'エネルギーを上げる') });
    },
  };
})();
