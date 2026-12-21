'use strict';
(() => {
  const L = window.Lab, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * 1. Rotation curves, G in kpc (km/s)^2 / Msun. Thin exponential disk (Freeman 1970):
   *    v^2 = (2 G Md / Rd) y^2 [I0(y) K0(y) - I1(y) K1(y)], y = R / 2Rd. Pseudo-isothermal halo:
   *    v^2 = vinf^2 [1 - (rc/r) atan(r/rc)], rho = rho0 / (1 + (r/rc)^2), rho0 = vinf^2 / (4 pi G rc^2). v^2 add.
   * 2. A cluster of N equal galaxies, G = M = 1, Plummer softening eps, kick-drift-kick leapfrog. The projected
   *    virial estimator M_VT = 3 pi sigma_los^2 R_H,proj / G with 1/R_H,proj the mean inverse projected separation.
   * 3. Thin lenses in units of the Einstein radius: point mass alpha = theta / |theta|^2, singular isothermal sphere
   *    alpha = theta / |theta|. beta = theta - alpha; magnifications from the lens equation.
   */
  const GK = 4.30091e-6, KMS_KPC_MYR = 1.0227e-3, KPC_KMS_MYR = 977.8;
  // Bessel functions (Abramowitz and Stegun polynomial fits, relative error below 1e-7)
  function besI0(x) { const ax = Math.abs(x); if (ax < 3.75) { const y = (x / 3.75) ** 2; return 1 + y * (3.5156229 + y * (3.0899424 + y * (1.2067492 + y * (0.2659732 + y * (0.0360768 + y * 0.0045813))))); } const y = 3.75 / ax; return (Math.exp(ax) / Math.sqrt(ax)) * (0.39894228 + y * (0.01328592 + y * (0.00225319 + y * (-0.00157565 + y * (0.00916281 + y * (-0.02057706 + y * (0.02635537 + y * (-0.01647633 + y * 0.00392377)))))))); }
  function besI1(x) { const ax = Math.abs(x); if (ax < 3.75) { const y = (x / 3.75) ** 2; return ax * (0.5 + y * (0.87890594 + y * (0.51498869 + y * (0.15084934 + y * (0.02658733 + y * (0.00301532 + y * 0.00032411)))))); } const y = 3.75 / ax; let a = 0.02282967 + y * (-0.02895312 + y * (0.01787654 - y * 0.00420059)); a = 0.39894228 + y * (-0.03988024 + y * (-0.00362018 + y * (0.00163801 + y * (-0.01031555 + y * a)))); return a * (Math.exp(ax) / Math.sqrt(ax)); }
  function besK0(x) { if (x <= 2) { const y = (x * x) / 4; return -Math.log(x / 2) * besI0(x) + (-0.57721566 + y * (0.4227842 + y * (0.23069756 + y * (0.0348859 + y * (0.00262698 + y * (0.0001075 + y * 0.0000074)))))); } const y = 2 / x; return (Math.exp(-x) / Math.sqrt(x)) * (1.25331414 + y * (-0.07832358 + y * (0.02189568 + y * (-0.01062446 + y * (0.00587872 + y * (-0.0025154 + y * 0.00053208)))))); }
  function besK1(x) { if (x <= 2) { const y = (x * x) / 4; return Math.log(x / 2) * besI1(x) + (1 / x) * (1 + y * (0.15443144 + y * (-0.67278579 + y * (-0.18156897 + y * (-0.01919402 + y * (-0.00110404 + y * -0.00004686)))))); } const y = 2 / x; return (Math.exp(-x) / Math.sqrt(x)) * (1.25331414 + y * (0.23498619 + y * (-0.0365562 + y * (0.01504268 + y * (-0.00780353 + y * (0.00325614 + y * -0.00068245)))))); }
  const diskV2 = (R, Md, Rd) => { if (R <= 0) return 0; const y = R / (2 * Rd); return ((2 * GK * Md) / Rd) * y * y * (besI0(y) * besK0(y) - besI1(y) * besK1(y)); };
  const diskMass = (R, Md, Rd) => Md * (1 - (1 + R / Rd) * Math.exp(-R / Rd));
  const haloV2 = (r, vinf, rc) => (r <= 0 ? 0 : vinf * vinf * (1 - (rc / r) * Math.atan(r / rc)));
  const haloRho0 = (vinf, rc) => (vinf * vinf) / (4 * PI * GK * rc * rc);   // Msun / kpc^3
  const vTot = (r, p) => Math.sqrt(diskV2(r, p.Md, p.Rd) + haloV2(r, p.vh, p.rc));
  const dynMass = (r, v) => (v * v * r) / GK;
  const periodMyr = (r, v) => (TAU * r * KPC_KMS_MYR) / v;

  // 2. N-body cluster
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const NB = 64, EPS = 0.05, DT = 0.004, TEND = 16, EVERY = 25;
  function energies(x, v, n) {
    let K = 0, W = 0; const m = 1 / n;
    for (let i = 0; i < n; i++) K += 0.5 * m * (v[3 * i] ** 2 + v[3 * i + 1] ** 2 + v[3 * i + 2] ** 2);
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const dx = x[3 * i] - x[3 * j], dy = x[3 * i + 1] - x[3 * j + 1], dz = x[3 * i + 2] - x[3 * j + 2]; W -= (m * m) / Math.sqrt(dx * dx + dy * dy + dz * dz + EPS * EPS); }
    return [K, W];
  }
  function estimator(x, v, n) {   // projected virial mass with the line of sight along z
    let mz = 0; for (let i = 0; i < n; i++) mz += v[3 * i + 2] / n;
    let s2 = 0; for (let i = 0; i < n; i++) s2 += (v[3 * i + 2] - mz) ** 2 / n;
    let inv = 0, np = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { inv += 1 / Math.hypot(x[3 * i] - x[3 * j], x[3 * i + 1] - x[3 * j + 1]); np++; }
    const Rp = np / inv;
    return { sigma: Math.sqrt(s2), Rp, M: 3 * PI * s2 * Rp };
  }
  const nbCache = new Map();
  function cluster(Q0, seed) {
    const key = Q0.toFixed(3) + ':' + seed;
    if (nbCache.has(key)) return nbCache.get(key);
    const n = NB, r = rng(1000 + 77 * seed), x = new Float64Array(3 * n), v = new Float64Array(3 * n), a = new Float64Array(3 * n), m = 1 / n;
    const gauss = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(TAU * r());
    for (let i = 0; i < n; i++) {
      let p; do { p = [2 * r() - 1, 2 * r() - 1, 2 * r() - 1]; } while (p[0] ** 2 + p[1] ** 2 + p[2] ** 2 > 1);
      for (let k = 0; k < 3; k++) { x[3 * i + k] = p[k]; v[3 * i + k] = gauss(); }
    }
    for (let k = 0; k < 3; k++) { let cx = 0, cv = 0; for (let i = 0; i < n; i++) { cx += x[3 * i + k] / n; cv += v[3 * i + k] / n; } for (let i = 0; i < n; i++) { x[3 * i + k] -= cx; v[3 * i + k] -= cv; } }
    { const [K, W] = energies(x, v, n), s = Q0 > 0 ? Math.sqrt((Q0 * Math.abs(W)) / (2 * K)) : 0; for (let i = 0; i < 3 * n; i++) v[i] *= s; }
    const acc = () => {
      a.fill(0);
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const dx = x[3 * j] - x[3 * i], dy = x[3 * j + 1] - x[3 * i + 1], dz = x[3 * j + 2] - x[3 * i + 2], d2 = dx * dx + dy * dy + dz * dz + EPS * EPS, f = m / (d2 * Math.sqrt(d2));
        a[3 * i] += f * dx; a[3 * i + 1] += f * dy; a[3 * i + 2] += f * dz; a[3 * j] -= f * dx; a[3 * j + 1] -= f * dy; a[3 * j + 2] -= f * dz;
      }
    };
    const frames = [], snap = (t) => { const [K, W] = energies(x, v, n), e = estimator(x, v, n); frames.push({ t, K, W, E: K + W, Q: (2 * K) / Math.abs(W), Mest: e.M, sigma: e.sigma, Rp: e.Rp, x: Float32Array.from(x), vz: Float32Array.from({ length: n }, (_, i) => v[3 * i + 2]) }); };
    acc(); snap(0);
    const steps = Math.round(TEND / DT);
    for (let s = 1; s <= steps; s++) {
      for (let i = 0; i < 3 * n; i++) v[i] += 0.5 * DT * a[i];
      for (let i = 0; i < 3 * n; i++) x[i] += DT * v[i];
      acc();
      for (let i = 0; i < 3 * n; i++) v[i] += 0.5 * DT * a[i];
      if (s % EVERY === 0) snap(s * DT);
    }
    const out = { frames, n, Q0, seed };
    nbCache.set(key, out);
    if (nbCache.size > 12) nbCache.delete(nbCache.keys().next().value);
    return out;
  }
  const frameAt = (c, t) => c.frames[clamp(Math.round(t / (DT * EVERY)), 0, c.frames.length - 1)];

  // 3. lensing (angles in units of theta_E)
  const deflect = (model, x, y) => { const r2 = x * x + y * y; if (r2 < 1e-12) return [0, 0]; if (model === 0) return [x / r2, y / r2]; const r = Math.sqrt(r2); return [x / r, y / r]; };
  function images(model, b) {   // image radii along the source direction (signed) and magnifications for a point source at |beta| = b
    if (model === 0) { const s = Math.sqrt(b * b + 4), tp = (b + s) / 2, tm = (b - s) / 2, base = (b * b + 2) / (2 * b * s); return [{ th: tp, mu: base + 0.5 }, { th: tm, mu: base - 0.5 }]; }
    const out = [{ th: b + 1, mu: (b + 1) / b }];
    if (b < 1) out.push({ th: b - 1, mu: (1 - b) / b });
    return out;
  }
  const totalMag = (model, b) => (model === 0 ? (b * b + 2) / (b * Math.sqrt(b * b + 4)) : b < 1 ? 2 / b : 1 + 1 / b);
  const SCALES = [{ M: 0.5, Dl: 4e3, Ds: 8e3, Dls: 4e3 }, { M: 3e11, Dl: 1e9, Ds: 2e9, Dls: 1e9 }, { M: 3e14, Dl: 1e9, Ds: 2e9, Dls: 1e9 }];   // pc
  const RS_PC = 2 * 1.476625 / 3.085678e13;   // 2GM_sun/c^2 in pc
  const thetaE = (M, Dl, Ds, Dls) => Math.sqrt((2 * RS_PC * M * Dls) / (Dl * Ds));   // rad
  const ringMass = (th, Dl, Ds, Dls) => (th * th * Dl * Ds) / (2 * RS_PC * Dls);

  const M = { GK, besI0, besI1, besK0, besK1, diskV2, diskMass, haloV2, haloRho0, vTot, dynMass, periodMyr, cluster, frameAt, energies, estimator, deflect, images, totalMag, thetaE, ringMass, SCALES, NB, TEND };
  (window.LabModels = window.LabModels || {})['galaxies-dark-matter'] = M;
  if (!L.fig) return; // model-only load (checks)
  const T = L.T, fmt = L.fmt;
  const sci = (v, d = 2) => { const e = Math.floor(Math.log10(Math.abs(v))), m = v / 10 ** e; return e >= -1 && e <= 3 ? fmt(Number(v.toPrecision(d + 1)), Math.max(0, d - e)) : tx`${fmt(m, d)}\times10^{${e}}`; };

  /* ================= 1. Rotation curves and the dark halo (3D) ================= */
  const SC = 6;            // kpc per scene unit
  const RMAX = 26, NSTAR = 1050;
  const STARCOL = ['#fff4e8', '#ffe2b8', '#cfdcff', '#ffd08a', '#eef2ff', '#b8ccff'];
  function makeStars(Rd) {
    const r = rng(4242), out = [];
    while (out.length < NSTAR) {
      const R = -Rd * Math.log(Math.max(1e-9, r() * r()));
      if (R > RMAX || R < 0.3) continue;
      const g = Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(TAU * r());
      const inner = Math.exp(-R / (2 * Rd));
      const ci = r() < inner * 0.7 ? (r() < 0.5 ? 1 : 3) : (r() < 0.6 ? [0, 2, 4, 5][Math.floor(r() * 4)] : 0);
      out.push({ R, th: TAU * r(), z: 0.25 * g, col: STARCOL[ci], rad: 0.024 + 0.026 * r() });
    }
    return out;
  }
  const SPOKE = L.seq(40, (i) => 1.5 + (i * 19) / 39);
  function rotCurve(host, p, ctx) {
    const vmax = Math.max(...L.sample(0.05, 40, 120, (r) => r).map(([r]) => vTot(r, p))), ym = Math.max(320, Math.ceil((vmax * 1.1) / 50) * 50);
    const f = L.fig(host, { x: [0, 40], y: [0, ym], aspect: 0.78, maxH: 430, xlabel: T(tx`radius \(r\) (kpc)`, tx`半径 \(r\)（kpc）`), ylabel: T(tx`orbital speed \(v\) (km/s)`, tx`回転速度 \(v\)（km/s）`) });
    const xs = L.sample(0.05, 40, 240, (r) => r).map(([r]) => r);
    f.line(xs.map((r) => [r, Math.sqrt(diskV2(r, p.Md, p.Rd))]), { c: 'c3', w: 2, dash: '6 4' });
    f.line(xs.map((r) => [r, Math.sqrt(haloV2(r, p.vh, p.rc))]), { c: 'c4', w: 2, dash: '6 4' });
    f.line(xs.map((r) => [r, vTot(r, p)]), { c: 'c1', w: 3 });
    const vr = vTot(p.r, p);
    f.vline(p.r, { c: 'hl', w: 1.2, dash: '4 3', layer: 'under' });
    f.dot(p.r, Math.sqrt(diskV2(p.r, p.Md, p.Rd)), { c: 'c3', r: 4 }); f.dot(p.r, Math.sqrt(haloV2(p.r, p.vh, p.rc)), { c: 'c4', r: 4 });
    if (ctx) f.handle(p.r, vr, { c: 'hl', axis: 'x', bounds: [1, 40, 0, ym], label: T('radius', '半径'), onDrag: (x) => ctx.set('r', clamp(Math.round(x * 2) / 2, 1, 40)) });
    else f.dot(p.r, vr, { c: 'hl', r: 6 });
    return f;
  }
  D['gd-rotation'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
        st.t = 60;
      }
      const p = { Md: v.md * 1e10, Rd: v.rd, vh: v.vh, rc: v.rc, r: v.r };
      st.p = p;
      if (!st.stars || st.starRd !== p.Rd) { st.stars = makeStars(p.Rd); st.starRd = p.Rd; }
      const vr = vTot(p.r, p), vd = Math.sqrt(diskV2(p.r, p.Md, p.Rd)), vhh = Math.sqrt(haloV2(p.r, p.vh, p.rc));
      const Mvis = diskMass(p.r, p.Md, p.Rd), Mdyn = dynMass(p.r, vr);
      L.setText(st.cap1, T(tx`A disk galaxy seen from outside, its stars orbiting at the speeds of the rotation curve. The gold stars started on one straight line: differential rotation winds them into a trailing arc. The violet sphere marks the dark halo; the gold ring is the radius \(r\). Drag the knob on the ring. Disk thickness is exaggerated.`, tx`外から見た円盤銀河で、星は回転曲線の速さで公転しています。金色の星ははじめ一直線に並んでいましたが、差動回転によって後ろに引きずられた弧に巻き込まれます。紫の球は暗黒物質のハロー、金色の輪は半径 \(r\) です。輪のつまみをドラッグしてください。円盤の厚みは誇張しています。`));
      L.setText(st.cap2, T(tx`Rotation curve: what the visible disk alone would give (teal), the dark halo’s contribution (violet), and the total (blue), added as \(v^2=v_{\rm disk}^2+v_{\rm halo}^2\). Drag the gold point.`, tx`回転曲線：見える円盤だけによる速さ（青緑）、暗黒物質のハローの寄与（紫）、合計（青）。合計は \(v^2=v_{\rm disk}^2+v_{\rm halo}^2\) で足し合わせます。金色の点をドラッグしてください。`));
      st.g.replaceChildren(); st.leg.replaceChildren();
      rotCurve(st.g, p, ctx);
      L.legend(st.leg, [{ c: 'c1', label: T('total rotation curve', '全体の回転曲線') }, { c: 'c3', dash: true, label: T('stars and gas of the disk alone', '円盤の星とガスだけ') }, { c: 'c4', dash: true, label: T('dark matter halo', '暗黒物質のハロー') }, { c: 'hl', kind: 'dot', label: T(tx`radius \(r\)`, tx`半径 \(r\)`) }]);
      ctx.readout([
        { k: T(tx`orbital speed \(v(r)\)`, tx`回転速度 \(v(r)\)`), v: tx`\(${fmt(vr, 0)}\) km/s`, tone: 'key' },
        { k: T(tx`disk alone \(v_{\rm disk}\); halo \(v_{\rm halo}\)`, tx`円盤のみ \(v_{\rm disk}\)、ハロー \(v_{\rm halo}\)`), v: tx`\(${fmt(vd, 0)}\); \(${fmt(vhh, 0)}\) km/s` },
        { k: T(tx`dynamical mass \(v^2r/G\)`, tx`力学的質量 \(v^2r/G\)`), v: tx`\(${sci(Mdyn)}\,M_\odot\)` },
        { k: T(tx`visible mass inside \(r\)`, tx`\(r\) の内側の見える質量`), v: tx`\(${sci(Mvis)}\,M_\odot\)` },
        { k: T('dark fraction; orbital period', '暗黒物質の割合、公転周期'), v: T(tx`\(${fmt(100 * clamp(1 - Mvis / Mdyn, 0, 1), 0)}\%\); \(${fmt(periodMyr(p.r, vr), 0)}\) Myr`, tx`\(${fmt(100 * clamp(1 - Mvis / Mdyn, 0, 1), 0)}\%\)、\(${fmt(periodMyr(p.r, vr), 0)}\) 百万年`) },
      ], vhh > vd
        ? T(tx`Out here the halo dominates. Without it the speed would fall like \(r^{-1/2}\), as the planets’ speeds fall with distance from the Sun.`, tx`ここではハローが支配的です。ハローがなければ、惑星の速さが太陽から離れるほど遅くなるように、速さは \(r^{-1/2}\) で落ちていくはずです。`)
        : T('In the inner galaxy the stars and gas of the disk supply most of the pull, which is why a rotation curve alone cannot fix the halo’s inner density.', '銀河の内側では円盤の星とガスが引力の大部分を担います。回転曲線だけではハローの内側の密度が決まらないのはこのためです。'));
      const place = () => {
        const S = st.S; if (!S || st.flat) return;
        const t = st.t, pts = [];
        for (const s of st.stars) { const w = (vTot(s.R, st.p) / s.R) * KMS_KPC_MYR, a = s.th + w * t; pts.push([(s.R * Math.cos(a)) / SC, (s.R * Math.sin(a)) / SC, s.z / SC]); }
        st.pts.update(pts, st.cols, st.rads);
        const sp = SPOKE.map((R) => { const a = (vTot(R, st.p) / R) * KMS_KPC_MYR * t - 1.2; return [(R * Math.cos(a)) / SC, (R * Math.sin(a)) / SC, 0.01]; });
        st.spk.update(sp.filter((q, i) => i % 3 === 0)); st.spkLine.update(sp);
        const rr = st.p.r / SC, ka = -0.95;
        st.ring.scale.setScalar(rr); st.knob.at([rr * Math.cos(ka), rr * Math.sin(ka), 0]);
        st.lR.set([rr * Math.cos(ka), rr * Math.sin(ka), 0.55], T(`r = ${fmt(st.p.r, 1)} kpc`, `r = ${fmt(st.p.r, 1)} kpc`));
        S.invalidate();
      };
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.82, maxH: 470, camera: ctx.host.clientWidth < 600 ? [6.3, -7.8, 4.6] : [5.2, -6.5, 3.9], target: [0, 0, -0.1], fov: 34,
        label: T('3D: a disk galaxy with differential rotation and its dark halo. Drag to rotate; drag the gold knob to choose a radius.', '3D：差動回転する円盤銀河と暗黒物質のハロー。ドラッグで回転、金色のつまみで半径を選べます。'),
        init(S) {
          st.flat = false; st.S = S;
          const TH = S.THREE;
          S.space();
          st.cols = st.stars.map((s) => new TH.Color(s.col)); st.rads = st.stars.map((s) => s.rad);
          st.pts = S.points(st.stars.map(() => [0, 0, 0]), { max: NSTAR, colours: st.cols, radii: st.rads, rough: 0.5, glow: 0.4 });
          st.spk = S.points(SPOKE.filter((q, i) => i % 3 === 0).map(() => [0, 0, 0]), { c: 'hl', r: 0.06, glow: 0.5 });
          st.spkLine = S.polyline(SPOKE.map(() => [0, 0, 0]), { c: 'hl', opacity: 0.85, w: 2 });
          S.corona([0, 0, 0], 0.3, '#ffe9c4', { size: 1.7, strength: 0.32, falloff: 2.4 });
          st.halo = S.surface((th, ph) => [4 * Math.sin(th) * Math.cos(ph), 4 * Math.sin(th) * Math.sin(ph), 4 * Math.cos(th)], { u: [0, PI], v: [0, TAU], nu: 32, nv: 64, c: 'c4', opacity: 0.03, rough: 0.6 });
          for (const z of [-2.4, 0, 2.4]) { const rz = Math.sqrt(16 - z * z); S.polyline(L.sample(0, TAU, 97, (a) => [rz * Math.cos(a), rz * Math.sin(a), z]).map((q) => q), { c: 'c4', opacity: 0.35 }); }
          S.label(T('dark halo', '暗黒物質のハロー'), [0, 0, 4.25], { small: true, c: 'c4' });
          st.ring = S.tube(L.sample(0, TAU, 129, (a) => [Math.cos(a), Math.sin(a), 0]).map((q) => q), { r: 0.012, c: 'hl', closed: true, glow: 0.3 });
          st.lR = S.label('', [1, 0, 0.3], { small: true, c: 'hl' });
          st.knob = S.handle([1, 0, 0], { c: 'hl', r: 0.09, plane: [[0, 0, 1], [0, 0, 0]], onDrag: (q) => {
            const r = clamp(Math.round(Math.hypot(q.x, q.y) * SC * 2) / 2, 1, 40); ctx.set('r', r);
            const rr = r / SC; return [rr * Math.cos(-0.95), rr * Math.sin(-0.95), 0];
          } });
          place();
          S.animate((dt) => { if (S.reduced()) return false; st.t = (st.t + Math.min(dt, 0.05) * 30) % 300; place(); return true; });
        },
        update(S) { if (st.cols.length !== st.stars.length || st.starsFor !== st.stars) { st.cols = st.stars.map((s) => new S.THREE.Color(s.col)); st.rads = st.stars.map((s) => s.rad); st.starsFor = st.stars; } place(); },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f = L.fig(st.v3, { x: [-RMAX, RMAX], y: [-RMAX, RMAX], equal: true, axes: false, maxH: 380 });
          f.circle(0, 0, 24, { c: 'c4', w: 1, dash: true });
          for (const s of st.stars.slice(0, 500)) f.dot(s.R * Math.cos(s.th), s.R * Math.sin(s.th), { c: 'muted', r: 1.4 });
          f.line(SPOKE.map((R) => { const a = (vTot(R, st.p) / R) * KMS_KPC_MYR * 60 - 1.2; return [R * Math.cos(a), R * Math.sin(a)]; }), { c: 'hl', w: 2 });
          f.circle(0, 0, st.p.r, { c: 'hl', w: 1.4, dash: '4 3' });
        },
      });
    },
  };

  /* ================= 2. The virial theorem for a cluster of galaxies ================= */
  D['gd-virial'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const c = cluster(v.q0, Math.round(v.seed)), ts = v.ts, fr = frameAt(c, ts), f0 = c.frames[0];
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`The cluster as a telescope sees it: ${c.n} galaxies projected on the sky, colored by line-of-sight velocity (warm receding, cool approaching). The dashed circle is the projected harmonic radius \(R_H\). Press Play to watch it collapse and settle.`, tx`望遠鏡で見た銀河団です。${c.n} 個の銀河を天球に投影し、視線方向の速度で色分けしています（暖色は遠ざかる、寒色は近づく）。破線の円は投影した調和半径 \(R_H\) です。Play を押すと、銀河団が崩壊して落ち着くようすが見られます。`));
      const f = L.fig(c1, { x: [-1.7, 1.7], y: [-1.7, 1.7], equal: true, axes: false, maxH: 400 });
      f.circle(0, 0, 1, { c: 'muted', w: 1, dash: '2 4', layer: 'under' });
      f.text(0, -1, T('initial edge', 'はじめの端'), { c: 'muted', small: true, anchor: 'middle', dy: 16, layer: 'main' });
      L.h('p', 'lab-cap', c2, T(tx`The virial ratio \(2K/|W|\) (blue) and the mass an observer would infer, \(M_{\rm VT}/M\) (orange), against time in crossing times. Both settle near 1 once the cluster is relaxed. Drag the gold point to choose the snapshot.`, tx`ビリアル比 \(2K/|W|\)（青）と、観測者が推定する質量 \(M_{\rm VT}/M\)（橙）を、横断時間を単位とする時間に対して描いています。銀河団が緩和すると、どちらも 1 の近くに落ち着きます。金色の点をドラッグしてスナップショットを選んでください。`));
      const g = L.fig(c2, { x: [0, c.frames[c.frames.length - 1].t], y: [0, 2.6], aspect: 0.72, maxH: 380, xlabel: T(tx`time \(t\) (crossing times \(\sqrt{R^3/GM}\))`, tx`時間 \(t\)（横断時間 \(\sqrt{R^3/GM}\) 単位）`), ylabel: T('ratio', '比') });
      g.hline(1, { c: 'muted', w: 1.2, dash: '5 4', layer: 'under' });
      g.line(c.frames.map((q) => [q.t, Math.min(2.6, q.Mest)]), { c: 'c2', w: 1.6 });
      g.line(c.frames.map((q) => [q.t, Math.min(2.6, q.Q)]), { c: 'c1', w: 2.6 });
      g.handle(ts, Math.min(2.6, fr.Q), { c: 'hl', axis: 'x', bounds: [0, TEND, 0, 2.6], label: T('snapshot', 'スナップショット'), onDrag: (x) => ctx.set('ts', clamp(Math.round(x * 10) / 10, 0, TEND)) });
      const drawAt = (t) => {
        const q = frameAt(c, t);
        f.clear('over'); g.clear('over');
        let cx = 0, cy = 0; for (let i = 0; i < c.n; i++) { cx += q.x[3 * i] / c.n; cy += q.x[3 * i + 1] / c.n; }
        f.circle(cx, cy, Math.min(3, q.Rp), { c: 'ink', w: 1.2, dash: '5 4', layer: 'over' });
        const sv = Math.max(1e-6, q.sigma);
        for (let i = 0; i < c.n; i++) {
          const x = q.x[3 * i], y = q.x[3 * i + 1]; if (Math.abs(x) > 1.7 || Math.abs(y) > 1.7) continue;
          f.dot(x, y, { c: q.vz[i] > 0 ? 'pos' : 'neg', r: 2.4 + 2.2 * Math.min(1, Math.abs(q.vz[i]) / (2 * sv)), layer: 'over' });
        }
        g.seg([q.t, 0], [q.t, 2.6], { c: 'hl', w: 1.2, dash: '3 3', layer: 'over' });
      };
      const bar = L.h('div', '', c1);
      ctx.state.anim = L.animator(bar, (dt, t) => { const tt = Math.min(ts, t * 2.4); drawAt(tt); return tt < ts; }, { autoplay: false, once: true, initialT: 1e6, playLabel: T('Play: release the cluster', '再生：銀河団を放す') });
      const leg = L.h('div', '', ctx.host);
      L.legend(leg, [{ c: 'pos', kind: 'dot', label: T('receding galaxy', '遠ざかる銀河') }, { c: 'neg', kind: 'dot', label: T('approaching galaxy', '近づく銀河') }, { c: 'c1', label: T(tx`virial ratio \(2K/|W|\)`, tx`ビリアル比 \(2K/|W|\)`) }, { c: 'c2', label: T(tx`estimated mass \(M_{\rm VT}/M\)`, tx`推定質量 \(M_{\rm VT}/M\)`) }]);
      ctx.readout([
        { k: T(tx`virial ratio \(2K/|W|\) at \(t=${fmt(fr.t, 1)}\)`, tx`\(t=${fmt(fr.t, 1)}\) のビリアル比 \(2K/|W|\)`), v: tx`\(${fmt(fr.Q, 3)}\)`, tone: 'key' },
        { k: T(tx`line-of-sight dispersion \(\sigma\); projected radius \(R_H\)`, tx`視線方向の速度分散 \(\sigma\)、投影半径 \(R_H\)`), v: tx`\(${fmt(fr.sigma, 3)}\); \(${fmt(fr.Rp, 3)}\)` },
        { k: T(tx`virial mass \(M_{\rm VT}=3\pi\sigma^2R_H/G\)`, tx`ビリアル質量 \(M_{\rm VT}=3\pi\sigma^2R_H/G\)`), v: T(tx`\(${fmt(fr.Mest, 3)}\,M\)`, tx`\(${fmt(fr.Mest, 3)}\,M\)`), tone: Math.abs(fr.Mest - 1) < 0.25 ? 'good' : 'warn' },
        { k: T(tx`total energy \(E=K+W\), start and now`, tx`全エネルギー \(E=K+W\)（最初と現在）`), v: tx`\(${fmt(f0.E, 4)}\), \(${fmt(fr.E, 4)}\)` },
      ], fr.t < 2.5 && c.Q0 < 0.8
        ? T('The cluster is still collapsing or ringing: kinetic and potential energy are out of balance, and a mass inferred from the velocities now would be wrong.', '銀河団はまだ崩壊中か振動中で、運動エネルギーと位置エネルギーがつり合っていません。今の速度から推定した質量は正しくありません。')
        : T(tx`Energy is conserved, so once the galaxies have mixed their orbits the time average obeys \(2K+W=0\) and the velocity spread measures the total mass, seen or unseen.`, tx`エネルギーは保存されるので、銀河の軌道が混ざり合うと時間平均は \(2K+W=0\) を満たし、速度の広がりが、見えるか見えないかによらず全質量を測ります。`));
    },
  };

  /* ================= 3. Gravitational lensing ================= */
  const LX = 2.4, AMAX = 12;
  D['gd-lensing'] = {
    render(ctx, v) {
      const model = Math.round(v.model ?? 0), sc = SCALES[Math.round(v.scale ?? 1)], s = v.size, bx = v.bx, by = v.by, b = Math.hypot(bx, by);
      const thE = thetaE(sc.M, sc.Dl, sc.Ds, sc.Dls), as = (thE * 180 * 3600) / PI;
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`The sky behind a ${model === 0 ? 'point mass' : 'singular isothermal sphere'}, every pixel traced back through the lens equation \(\boldsymbol\beta=\boldsymbol\theta-\boldsymbol\alpha(\boldsymbol\theta)\) to the source. Angles are in units of the Einstein radius (teal circle). The gold circle is where the source really is; drag it.`, tx`${model === 0 ? '点質量' : '特異等温球'}の向こうの空です。各画素をレンズ方程式 \(\boldsymbol\beta=\boldsymbol\theta-\boldsymbol\alpha(\boldsymbol\theta)\) で光源までたどっています。角度はアインシュタイン半径（青緑の円）を単位としています。金色の円が光源の本当の位置です。ドラッグしてください。`));
      const f = L.fig(c1, { x: [-LX, LX], y: [-LX, LX], equal: true, maxH: 430, xlabel: T(tx`\(\theta_x/\theta_E\)`, tx`\(\theta_x/\theta_E\)`), ylabel: T(tx`\(\theta_y/\theta_E\)`, tx`\(\theta_y/\theta_E\)`) });
      const k = 1 / (2 * s * s);
      f.raster((x, y) => { const [ax, ay] = deflect(model, x, y), dx = x - ax - bx, dy = y - ay - by; return Math.exp(-k * (dx * dx + dy * dy)); }, { cmap: 'seq', res: 3 });
      f.circle(0, 0, 1, { c: 'c3', w: 1.6, dash: '6 4' });
      f.dot(0, 0, { c: 'ink', r: 3.5, layer: 'main' });
      f.circle(bx, by, Math.min(2 * s, 1.5), { c: 'hl', w: 1.6, dash: '3 3' });
      const ims = b > 1e-6 ? images(model, b) : [];
      for (const im of ims) f.dot((im.th * bx) / b, (im.th * by) / b, { c: 'c2', r: 4, hollow: true, layer: 'main' });
      f.handle(bx, by, { c: 'hl', label: T('source', '光源'), bounds: [-LX, LX, -LX, LX], onDrag: (x, y) => { ctx.set('bx', Math.round(x * 100) / 100, true); ctx.set('by', Math.round(y * 100) / 100); } });
      L.h('p', 'lab-cap', c2, T(tx`Total magnification of a point source moving along the line \(\beta_y=${fmt(by, 2)}\) through the lens: the light curve of a microlensing event, with time measured in Einstein-radius crossings.`, tx`\(\beta_y=${fmt(by, 2)}\) の直線に沿ってレンズの前を通る点光源の全増光率です。マイクロレンズ現象の光度曲線で、時間はアインシュタイン半径を横切る時間を単位としています。`));
      const g = L.fig(c2, { x: [-LX, LX], y: [0, AMAX], aspect: 0.72, maxH: 360, xlabel: T(tx`source position \(\beta_x/\theta_E\)`, tx`光源の位置 \(\beta_x/\theta_E\)`), ylabel: T(tx`magnification \(A\)`, tx`増光率 \(A\)`) });
      g.hline(1, { c: 'muted', w: 1, dash: '4 4', layer: 'under' });
      const curve = L.sample(-LX, LX, 400, (x) => [x, Math.min(AMAX + 1, totalMag(model, Math.max(1e-4, Math.hypot(x, by))))]);
      g.line(curve.filter((p) => p[1] <= AMAX), { c: 'c1', w: 2.6 });
      const A = b > 1e-6 ? totalMag(model, b) : Infinity;
      if (A <= AMAX) g.dot(bx, A, { c: 'hl', r: 6, layer: 'main' });
      g.handle(bx, Math.min(A, AMAX), { c: 'hl', axis: 'x', bounds: [-LX, LX, 0, AMAX], label: T('time', '時刻'), onDrag: (x) => ctx.set('bx', Math.round(x * 100) / 100) });
      const leg = L.h('div', '', ctx.host);
      L.legend(leg, [{ c: 'c3', dash: true, label: T(tx`Einstein ring \(\theta_E\)`, tx`アインシュタインリング \(\theta_E\)`) }, { c: 'hl', kind: 'dot', label: T('true source position', '光源の本当の位置') }, { c: 'c2', kind: 'dot', label: T('images of the source center', '光源の中心の像') }, { c: 'c1', label: T('point-source light curve', '点光源の光度曲線') }]);
      const unit = as < 1e-2 ? tx`\(${fmt(as * 1000, 2)}\) mas` : tx`\(${fmt(as, 2)}''\)`;
      const sep = ims.length > 1 ? Math.abs(ims[0].th - ims[1].th) : 0;
      ctx.readout([
        { k: T(tx`Einstein radius \(\theta_E\)`, tx`アインシュタイン半径 \(\theta_E\)`), v: unit, tone: 'key' },
        { k: T(tx`mass inside the ring \(M(<\theta_E)\)`, tx`リングの内側の質量 \(M(<\theta_E)\)`), v: tx`\(${sci(ringMass(thE, sc.Dl, sc.Ds, sc.Dls))}\,M_\odot\)` },
        { k: T(tx`source offset \(\beta/\theta_E\)`, tx`光源のずれ \(\beta/\theta_E\)`), v: tx`\(${fmt(b, 3)}\)` },
        { k: T('images: positions and magnifications', '像の位置と増光率'), v: ims.map((im) => tx`\(${fmt(im.th, 2)}\,(\times${fmt(Math.abs(im.mu), 2)})\)`).join(', ') || '' },
        { k: T(tx`total magnification \(A\); image separation`, tx`全増光率 \(A\)、像の間隔`), v: tx`\(${Number.isFinite(A) ? fmt(A, 3) : tx`\infty`}\); \(${fmt(sep, 2)}\,\theta_E\)` },
      ], model === 0
        ? T(tx`A point mass always makes two images, one outside the ring and one inside, separated by \(\sqrt{\beta^2+4}\,\theta_E\). Line the source up behind the lens and the two images merge into a full Einstein ring.`, tx`点質量は必ず二つの像を作り、一つはリングの外、一つは内側にあり、間隔は \(\sqrt{\beta^2+4}\,\theta_E\) です。光源をレンズの真後ろに並べると、二つの像はつながって完全なアインシュタインリングになります。`)
        : T(tx`An isothermal sphere makes two images only while \(\beta<\theta_E\), always \(2\theta_E\) apart. Measuring that separation weighs the lens, dark matter included.`, tx`等温球は \(\beta<\theta_E\) のときだけ二つの像を作り、その間隔はいつも \(2\theta_E\) です。この間隔を測れば、暗黒物質も含めてレンズの質量が量れます。`));
    },
  };
})();
