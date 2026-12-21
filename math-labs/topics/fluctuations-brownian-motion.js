'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  // L.fmt, with a power of ten written as TeX so that it can sit inside \( ... \)
  const SUPS = '⁻⁰¹²³⁴⁵⁶⁷⁸⁹';
  const fmt = (x, d = 3) => L.fmt(x, d).replace(/×10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/, (_, e) => '\\times10^{' + [...e].map((c) => (c === '⁻' ? '-' : String(SUPS.indexOf(c) - 1))).join('') + '}');

  /* ---------------- models (no DOM) ----------------
   * SI units throughout unless a name says otherwise. Water viscosity from the Vogel equation
   * eta = A 10^(B/(T - C)), A = 2.414e-5 Pa s, B = 247.8 K, C = 140 K. Langevin bead: gamma = 6 pi eta a, D = kT/gamma,
   * tau_p = m/gamma, 3D MSD = 6D[t - tau_p(1 - exp(-t/tau_p))]. Trap: kappa = ALPHA P with ALPHA = 1e-6 N/m per mW
   * (1e-3 pN/nm per mW), an Ornstein-Uhlenbeck process sampled exactly every DT. Johnson: <V^2> = 4kTR df, the quantum
   * spectrum S_V = 4R hf/(exp(hf/kT) - 1); band-limited noise drawn as a Rice sum of random-phase sinusoids.
   */
  const KB = 1.380649e-23, H = 6.62607015e-34, NA = 6.02214076e23;
  const eta = (Tk) => 2.414e-5 * Math.pow(10, 247.8 / (Tk - 140));
  const RHO = [1050, 2000, 19300];
  function bead(aum, tc, mat = 0) {
    const a = aum * 1e-6, Tk = tc + 273.15, et = eta(Tk), gamma = 6 * PI * et * a, Dm = KB * Tk / gamma, m = (4 / 3) * PI * a ** 3 * RHO[mat];
    return { a, Tk, eta: et, gamma, D: Dm, Dum: Dm * 1e12, m, taup: m / gamma, vth: Math.sqrt(KB * Tk / m) };
  }
  const msd = (t, Dm, taup) => 6 * Dm * (t + taup * Math.expm1(-t / taup));         // m^2, 3D
  // seeded random numbers: mulberry32 and Box-Muller
  function rng(seed) {
    let s = (seed * 2654435761) >>> 0, spare = null;
    const u = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const g = () => { if (spare !== null) { const v = spare; spare = null; return v; } let a = 0; while (a < 1e-12) a = u(); const b = u(), r = Math.sqrt(-2 * Math.log(a)); spare = r * Math.sin(TAU * b); return r * Math.cos(TAU * b); };
    return { u, g };
  }
  // an overdamped 3D path in micrometers, n steps of dt seconds (dt >> tau_p, so increments are exact Gaussians)
  function path(seed, Dum, n = 1000, dt = 0.01) {
    const R = rng(seed), s = Math.sqrt(2 * Dum * dt), P = [[0, 0, 0]];
    for (let i = 0; i < n; i++) { const q = P[i]; P.push([q[0] + s * R.g(), q[1] + s * R.g(), q[2] + s * R.g()]); }
    return P;
  }
  // time-averaged MSD of a path at integer lags (in steps), um^2
  function taMSD(P, lag) {
    let s = 0; const n = P.length - lag;
    for (let i = 0; i < n; i++) { const a = P[i + lag], b = P[i]; s += (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2; }
    return s / n;
  }
  const LAGS = [1, 2, 3, 5, 8, 13, 20, 32, 50, 80, 130, 200, 320];

  const ALPHA = 1e-6, DT = 1e-4;
  function trap(pw, tc, aum = 0.5) {
    const b = bead(aum, tc, 0), kappa = ALPHA * pw, sd = Math.sqrt(KB * b.Tk / kappa), tau = b.gamma / kappa;
    return { ...b, kappa, kpn: kappa * 1e3, sd, sdnm: sd * 1e9, tau, fc: kappa / (TAU * b.gamma) };
  }
  // exact OU samples of x (nm) every DT, started in equilibrium
  function ou(seed, tr, N, dt = DT) {
    const R = rng(seed + 977), e = Math.exp(-dt / tr.tau), q = tr.sdnm * Math.sqrt(1 - e * e), X = new Float64Array(N);
    let x = tr.sdnm * R.g();
    for (let i = 0; i < N; i++) { X[i] = x; x = x * e + q * R.g(); }
    return X;
  }
  function moments(X) { let m = 0; for (const x of X) m += x; m /= X.length; let v = 0; for (const x of X) v += (x - m) ** 2; return { mean: m, var: v / (X.length - 1) }; }
  // stiffness from equipartition, kappa = kT/<x^2> (x in nm, kappa in pN/nm)
  const kappaEst = (X, Tk) => (KB * Tk * 1e21) / moments(X).var;

  const vrms2 = (Tk, R, df) => 4 * KB * Tk * R * df;
  const SV = (f, Tk, R) => { const x = (H * f) / (KB * Tk); return x < 1e-9 ? 4 * KB * Tk * R : (4 * R * H * f) / Math.expm1(x); };
  // band-limited noise of variance s2 in (0, df): returns v(t)
  function riceNoise(seed, s2, df, M = 80) {
    const R = rng(seed + 31), fr = [], ph = [], A = Math.sqrt((2 * s2) / M);
    for (let i = 0; i < M; i++) { fr.push(df * (i + R.u()) / M); ph.push(TAU * R.u()); }
    return (t) => { let v = 0; for (let i = 0; i < M; i++) v += Math.cos(TAU * fr[i] * t + ph[i]); return A * v; };
  }
  const TEMPS = [77, 195, 273, 300, 373], TAVG = 0.1;
  function johnsonFit(seed, R, df) {
    const G = rng(seed + 5), rel = 1 / Math.sqrt(df * TAVG);
    const pts = TEMPS.map((Tk) => { const v = vrms2(Tk, R, df); return [Tk, v * (1 + rel * G.g()), v * rel]; });
    let sxy = 0, sxx = 0; for (const [x, y] of pts) { sxy += x * y; sxx += x * x; }
    const slope = sxy / sxx; return { pts, slope, kB: slope / (4 * R * df), rel };
  }
  const M = { KB, H, NA, eta, RHO, bead, msd, rng, path, taMSD, LAGS, ALPHA, DT, trap, ou, moments, kappaEst, vrms2, SV, riceNoise, TEMPS, TAVG, johnsonFit };
  (window.LabModels = window.LabModels || {})['fluctuations-brownian-motion'] = M;

  /* ================= 1. a bead in water: MSD from ballistic to diffusive (3D) ================= */
  const MATS = [['#f1efe8', { rough: 0.2, coat: 0.8, opacity: 0.5 }], ['#e3e9ee', { rough: 0.1, coat: 0.9, opacity: 0.45 }], ['#d4a032', { metal: 1, rough: 0.2 }]];   // polystyrene and silica are clear in water
  const nice = (x) => { const p = Math.pow(10, Math.floor(Math.log10(x))), m = x / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; };
  const umStr = (x) => (x >= 1 ? fmt(x, 0) : fmt(x, 1));
  function msdUnits(m2) { // a length squared in m^2, printed in a sensible unit
    const um2 = m2 * 1e12;
    if (um2 >= 0.01) return tx`\(${fmt(um2, 3)}\ \mu\mathrm m^2\)`;
    if (um2 * 1e6 >= 0.01) return tx`\(${fmt(um2 * 1e6, 3)}\ \mathrm{nm}^2\)`;
    return tx`\(${fmt(um2 * 1e6, 2)}\ \mathrm{nm}^2\)`;
  }
  function lenUnits(m) { return m >= 1e-6 ? tx`\(${fmt(m * 1e6, 3)}\ \mu\mathrm m\)` : m >= 1e-9 ? tx`\(${fmt(m * 1e9, 3)}\ \mathrm{nm}\)` : tx`\(${fmt(m * 1e12, 3)}\ \mathrm{pm}\)`; }
  function timeUnits(t) { return t >= 1 ? tx`\(${fmt(t, 3)}\ \mathrm s\)` : t >= 1e-3 ? tx`\(${fmt(t * 1e3, 3)}\ \mathrm{ms}\)` : t >= 1e-6 ? tx`\(${fmt(t * 1e6, 3)}\ \mu\mathrm s\)` : tx`\(${fmt(t * 1e9, 3)}\ \mathrm{ns}\)`; }

  D['fb-langevin-msd'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, mat = clamp(Math.round(v.mat), 0, 2), B = bead(v.a, v.tc, mat);
      const key = `${v.a}|${v.tc}|${v.seed}`;
      if (st.key !== key) { st.key = key; st.P = path(v.seed, B.Dum); st.dots = LAGS.map((k) => [Math.log10(k * 0.01), Math.log10(taMSD(st.P, k))]); }
      st.B = B; st.v = v;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      L.setText(st.cap1, T(tx`Ten seconds of the bead's path in water above a cover glass, sampled every 10 ms (blue, from the teal start to the bead). The bead is drawn to scale with its path, except that the smallest beads are enlarged to stay visible; the graticule and the scale bar give real micrometers. Drag to turn the view.`, tx`カバーガラスの上の水中を動くビーズの 10 秒間の道筋で、10 ms ごとに記録しています（青、青緑の出発点からビーズまで）。ビーズは道筋と同じ縮尺で描いていますが、いちばん小さいビーズは見えるように拡大しています。目盛りとスケールバーは実際のマイクロメートルを示します。ドラッグすると視点が回ります。`));
      L.setText(st.cap2, T(tx`Mean squared displacement (in \(\mu\mathrm m^2\)) against lag time (in seconds), both on log scales. The Langevin curve (blue) bends from the ballistic line \(3k_BTt^2/m\) to the diffusive line \(6Dt\) at \(\tau_p\); the dots are the time average over the simulated path. Drag the gold marker along the curve.`, tx`平均二乗変位（\(\mu\mathrm m^2\) 単位）を時間差（秒単位）に対して、両対数で描いています。ランジュバンの曲線（青）は、\(\tau_p\) で弾道的な直線 \(3k_BTt^2/m\) から拡散の直線 \(6Dt\) へ曲がります。点はシミュレーションの道筋での時間平均です。金色の目印を曲線に沿ってドラッグしてください。`));
      // the MSD plot
      st.g2.replaceChildren();
      const ly = (t) => Math.log10(msd(t, B.D, B.taup) * 1e12);
      const ylo = Math.floor(ly(1e-9)) - 0.4, yhi = Math.ceil(ly(10)) + 0.4, step = yhi - ylo > 12 ? 4 : 2;
      const ticksY = []; for (let k = Math.ceil(ylo / step) * step; k <= yhi; k += step) ticksY.push([k, String(k).replace('-', '−')]);
      const g = L.fig(st.g2, { x: [-9, 1], y: [ylo, yhi], aspect: 0.82, maxH: 400, xlabel: tx`\(\log_{10}(t/\mathrm s)\)`, ylabel: tx`\(\log_{10}\langle|\Delta\mathbf r|^2\rangle\)`, ticksX: [-9, -7, -5, -3, -1, 1].map((k) => [k, String(k).replace('-', '−')]), ticksY });
      const lb = (x) => Math.log10(3 * B.vth ** 2 * 1e12) + 2 * x, ld = (x) => Math.log10(6 * B.Dum) + x;
      const clipLine = (y0, k) => { const a = Math.max(-9, (ylo - y0) / k), b = Math.min(1, (yhi - y0) / k); return a < b ? [[a, y0 + k * a], [b, y0 + k * b]] : null; };
      const lB = clipLine(lb(0), 2), lD = clipLine(ld(0), 1);
      if (lB) g.line(lB, { c: 'c2', w: 1.6, dash: '6 4' });
      if (lD) g.line(lD, { c: 'c3', w: 1.6, dash: '6 4' });
      g.vline(Math.log10(B.taup), { c: 'muted', w: 1, dash: '3 4' });
      g.text(Math.log10(B.taup), ylo + 0.6, tx`\(\tau_p\)`, { small: true, dx: 6, anchor: 'start', layer: 'main' });
      g.line(L.sample(-9, 1, 300, (x) => [x, ly(10 ** x)]), { c: 'c1', w: 2.6 });
      for (const [x, y] of st.dots) g.dot(x, y, { c: 'c4', r: 4, hollow: true });
      const lg = clamp(v.lg, -9, 1), yy = ly(10 ** lg);
      g.seg([lg, ylo], [lg, yy], { c: 'hl', w: 1.4, dash: '3 3' });
      g.handle(lg, yy, { c: 'hl', axis: 'x', bounds: [-9, 1, ylo, yhi], label: T('lag', '時間差'), onDrag: (x) => ctx.set('lg', Math.round(clamp(x, -9, 1) * 10) / 10) });
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', label: T('Langevin, exact', 'ランジュバン、厳密解') }, { c: 'c2', label: T(tx`ballistic \(3k_BTt^2/m\)`, tx`弾道的 \(3k_BTt^2/m\)`), dash: true }, { c: 'c3', label: T(tx`diffusive \(6Dt\)`, tx`拡散 \(6Dt\)`), dash: true }, { c: 'c4', label: T('simulated path', 'シミュレーションの道筋'), kind: 'dot' }]);
      const t = 10 ** lg, m2 = msd(t, B.D, B.taup);
      ctx.readout([
        { k: T(tx`drag \(\gamma=6\pi\eta a\)`, tx`抵抗係数 \(\gamma=6\pi\eta a\)`), v: tx`\(${fmt(B.gamma, 3)}\ \mathrm{N\,s/m}\)` },
        { k: T(tx`diffusion \(D=k_BT/\gamma\)`, tx`拡散係数 \(D=k_BT/\gamma\)`), v: tx`\(${fmt(B.Dum, 3)}\ \mu\mathrm m^2/\mathrm s\)`, tone: 'key' },
        { k: T(tx`momentum relaxation \(\tau_p=m/\gamma\)`, tx`運動量緩和時間 \(\tau_p=m/\gamma\)`), v: timeUnits(B.taup) },
        { k: T(tx`at \(t\): \(\langle|\Delta\mathbf r|^2\rangle\)`, tx`\(t\) での \(\langle|\Delta\mathbf r|^2\rangle\)`), v: msdUnits(m2) },
        { k: T('rms displacement', '二乗平均平方根の変位'), v: lenUnits(Math.sqrt(m2)) },
      ], t < 0.1 * B.taup
        ? T(tx`Ballistic: at \(t=${timeUnits(t).slice(2, -2)}\) the bead still coasts at its thermal speed \(\sqrt{k_BT/m}=${fmt(B.vth * 1e3, 2)}\ \mathrm{mm/s}\) per axis; the displacement grows like \(t^2\).`, tx`弾道的な領域です。\(t=${timeUnits(t).slice(2, -2)}\) では、ビーズはまだ各軸あたり熱的な速さ \(\sqrt{k_BT/m}=${fmt(B.vth * 1e3, 2)}\ \mathrm{mm/s}\) で惰性で進んでいて、変位は \(t^2\) のように増えます。`)
        : t > 10 * B.taup
          ? T(tx`Diffusive: \(\langle|\Delta\mathbf r|^2\rangle/6Dt=${fmt(m2 / (6 * B.D * t), 4)}\). Water at \(${fmt(v.tc, 0)}^\circ\mathrm C\) has \(\eta=${fmt(B.eta * 1e3, 3)}\ \mathrm{mPa\,s}\); warmer water is thinner, so the bead diffuses faster for two reasons.`, tx`拡散の領域です。\(\langle|\Delta\mathbf r|^2\rangle/6Dt=${fmt(m2 / (6 * B.D * t), 4)}\) です。\(${fmt(v.tc, 0)}^\circ\mathrm C\) の水の粘度は \(\eta=${fmt(B.eta * 1e3, 3)}\ \mathrm{mPa\,s}\) です。水が温かいほど粘度が下がるので、ビーズは 2 つの理由で速く拡散します。`)
          : T(tx`The crossover: memory of the velocity fades over \(\tau_p\), and the curve turns from slope 2 to slope 1.`, tx`移り変わりの領域です。速度の記憶は \(\tau_p\) で薄れ、曲線の傾きは 2 から 1 へ変わります。`));
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.95 : 0.8, maxH: 500, camera: [4.6, -5.4, 3.4], target: [0, 0, -0.2], fov: 34,
        label: T('3D view of a bead diffusing in water above a cover glass, with its path over ten seconds.', 'カバーガラスの上の水中で拡散するビーズと、10 秒間の道筋の 3D 図です。'),
        init(S) {
          st.flat = false; const TH = S.THREE;
          st.plate = S.box([5.0, 5.0, 0.08], [0, 0, -2], { c: '#dfe8ec', rough: 0.06, coat: 1, opacity: 0.55 });
          st.grid = S.lines([], { c: 'ink', w: 1.4, opacity: 0.5 });
          st.tube = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'c1', r: 0.013 });
          st.start = S.sphere([0, 0, 0], 0.04, { c: 'c3' });
          st.beads = MATS.map(([col, o]) => { const m = new TH.Mesh(new TH.SphereGeometry(1, 48, 32), S.mat(col, o)); m.castShadow = true; S.add(m); return m; });
          st.bar = S.tube([[0, 0, 0], [1, 0, 0]], { c: 'ink', r: 0.02 });
          st.barLab = S.label('', [0, 0, 0], { small: true });
          st.startLab = S.label(T('start', '出発点'), [0, 0, 0], { small: true, c: 'c3' });
        },
        update(S) {
          const P = st.P, B2 = st.B, vv = st.v;
          let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
          for (const q of P) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], q[k]); hi[k] = Math.max(hi[k], q[k]); }
          const c = lo.map((x, k) => (x + hi[k]) / 2), ext = Math.max(...hi.map((x, k) => x - lo[k]), 3.5 * B2.a * 1e6, 1e-9), s = 3.2 / ext;
          const pts = P.map((q) => [(q[0] - c[0]) * s, (q[1] - c[1]) * s, (q[2] - c[2]) * s]);
          st.tube.update(pts); st.start.at(pts[0]);
          const rDisp = Math.max(B2.a * 1e6 * s, 0.045), end = pts[pts.length - 1];
          st.beads.forEach((m, i) => { m.visible = i === clamp(Math.round(vv.mat), 0, 2); m.scale.setScalar(rDisp); m.position.set(...end); });
          const zp = (lo[2] - c[2]) * s - Math.max(rDisp, 0.2) - 0.25;
          st.plate.position.set(0, 0, zp - 0.04);
          const gu = nice(0.6 / s), gs = gu * s, segs = [];
          for (let i = -Math.floor(2.5 / gs); i <= Math.floor(2.5 / gs); i++) { segs.push([[i * gs, -2.5, zp + 0.012], [i * gs, 2.5, zp + 0.012]]); segs.push([[-2.5, i * gs, zp + 0.012], [2.5, i * gs, zp + 0.012]]); }
          st.grid.update(segs);
          const bu = nice(1.4 / s), bl = bu * s;
          st.bar.update([[-2.3, -2.3, zp + 0.03], [-2.3 + bl, -2.3, zp + 0.03]]);
          st.barLab.set([-2.3 + bl / 2, -2.3, zp + 0.08], tx`\(${umStr(bu)}\ \mu\mathrm m\)`);
          st.startLab.set(pts[0]);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const P = st.P; let r = 0; for (const q of P) r = Math.max(r, Math.abs(q[0]), Math.abs(q[1]));
          const f2 = L.fig(st.v3, { x: [-r * 1.1, r * 1.1], y: [-r * 1.1, r * 1.1], equal: true, maxH: 360, xlabel: tx`\(x\ (\mu\mathrm m)\)`, ylabel: tx`\(y\ (\mu\mathrm m)\)` });
          f2.line(P.map((q) => [q[0], q[1]]), { c: 'c1', w: 1.2 });
          f2.dot(0, 0, { c: 'c3', r: 4 }); const e = P[P.length - 1]; f2.circle(e[0], e[1], Math.max(st.B.a * 1e6, r * 0.02), { c: 'ink', fill: 'hl', fo: 0.8 });
        },
      });
    },
  };

  /* ================= 2. optical tweezers: stiffness from equipartition (3D) ================= */
  const MAG = 0.03;            // scene units (1 unit = 1 um) per nm of displacement: displacements magnified 30 times
  function trapPlots(st, tr, X, Y, v) {
    const sd = tr.sdnm, x0 = v.x0, W = Math.max(4.2 * sd, Math.abs(x0) + 0.6 * sd), nb = 41, h = (2 * W) / nb, cnt = new Array(nb).fill(0);
    for (const x of X) { const k = Math.floor((x + W) / h); if (k >= 0 && k < nb) cnt[k]++; }
    const N = X.length, dens = cnt.map((c) => c / (N * h)), mom = moments(X), sdF = Math.sqrt(mom.var);
    const gauss = (x, s, m = 0) => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(TAU));
    const pmax = gauss(0, sd) * 1.25;
    st.g2.replaceChildren(); st.g3.replaceChildren();
    const f = L.fig(st.g2, { x: [-W, W], y: [0, Math.max(pmax, ...dens) * 1.05], aspect: 0.55, maxH: 230, xlabel: tx`\(x\) (nm)`, ylabel: tx`\(p(x)\) (1/nm)` });
    dens.forEach((d, k) => { if (d > 0) f.rect(-W + k * h, 0, h, d, { c: 'c1', fill: 'c1', fo: 0.35, w: 0.8 }); });
    f.line(L.sample(-W, W, 200, (x) => [x, gauss(x, sd)]), { c: 'c2', w: 2.4 });
    f.line(L.sample(-W, W, 200, (x) => [x, gauss(x, sdF, mom.mean)]), { c: 'c3', w: 1.8, dash: '6 4' });
    f.vline(x0, { c: 'hl', w: 2 });
    const Umax = Math.max(4.5, (x0 / sd) ** 2 / 2 + 1), p0 = gauss(0, sd);
    const Umin = Math.min(0, ...dens.filter((d) => d > 0).map((d) => -Math.log(d / p0))) - 0.3;
    const g = L.fig(st.g3, { x: [-W, W], y: [Umin, Umax], aspect: 0.5, maxH: 210, xlabel: tx`\(x\) (nm)`, ylabel: tx`\(U/k_BT\)` });
    dens.forEach((d, k) => { if (d > 0) { const u = -Math.log(d / p0); if (u <= Umax) g.dot(-W + (k + 0.5) * h, u, { c: 'c1', r: 3.2 }); } });
    const xm = Math.min(W, sd * Math.sqrt(2 * Umax)); g.line(L.sample(-xm, xm, 200, (x) => [x, (x / sd) ** 2 / 2]), { c: 'c2', w: 2.4 });
    const u0 = (x0 / sd) ** 2 / 2; g.dot(x0, Math.min(Umax, u0), { c: 'hl', r: 5.5 });
    return { sdF, kEst: tr.kpn * (sd * sd) / mom.var, u0 };
  }
  D['fb-optical-trap'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, tr = trap(v.pw, v.tc), N = Math.round(10 ** v.nlog);
      const key = `${v.pw}|${v.tc}|${N}|${v.seed}`;
      if (st.key !== key) { st.key = key; st.X = ou(v.seed, tr, N); st.Y = ou(v.seed + 101, tr, Math.min(N, 400)); }
      st.tr = tr; st.v = v;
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
      L.setText(st.cap1, T(tx`A water-immersion objective focuses an infrared laser (drawn in red) through the cover glass; a polystyrene bead of radius \(0.5\ \mu\mathrm m\) sits at the focus. The blue dots are its last 400 recorded centers. Drag the gold center to pull the bead aside: the arrow is the trap's force \(-\kappa x\), its length growing as the square root of the force. Displacements are magnified 30 times; the objective and beam are not to scale.`, tx`水浸の対物レンズが赤外レーザー（赤で描いています）をカバーガラス越しに絞り、半径 \(0.5\ \mu\mathrm m\) のポリスチレンビーズが焦点にあります。青い点は、記録した最後の 400 個の中心位置です。金色の中心をドラッグするとビーズを横へ引けます。矢印はトラップの力 \(-\kappa x\) で、長さは力の平方根に比例させています。変位は 30 倍に拡大していて、対物レンズとビームは縮尺どおりではありません。`));
      L.setText(st.cap2, T(tx`Histogram of \(N\) positions along \(x\), with the Boltzmann density for the true stiffness (orange) and the Gaussian of the measured variance (teal, dashed). The gold line is the pulled position.`, tx`\(x\) 方向の \(N\) 個の位置のヒストグラムです。本当のばね定数でのボルツマン密度（オレンジ）と、測った分散の正規分布（青緑の破線）を重ねています。金色の線は引いた位置です。`));
      L.setText(st.cap3, T(tx`The potential recovered from the histogram, \(U=-k_BT\ln p\) (dots), against \(\kappa x^2/2\) (orange). Rare positions are rare by the Boltzmann factor.`, tx`ヒストグラムから再構成したポテンシャル \(U=-k_BT\ln p\)（点）と \(\kappa x^2/2\)（オレンジ）です。まれな位置は、ボルツマン因子の分だけまれです。`));
      const R = trapPlots(st, tr, st.X, st.Y, v);
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', label: T('measured positions', '測った位置'), kind: 'fill' }, { c: 'c2', label: T(tx`Boltzmann, \(\kappa=\alpha P\)`, tx`ボルツマン分布、\(\kappa=\alpha P\)`) }, { c: 'c3', label: T(tx`fit, \(\kappa=k_BT/\langle x^2\rangle\)`, tx`当てはめ、\(\kappa=k_BT/\langle x^2\rangle\)`), dash: true }, { c: 'hl', label: T('pulled position', '引いた位置') }]);
      const F = -tr.kpn * v.x0, ratio = Math.exp(-R.u0), rho2 = Math.exp(-2 * DT / tr.tau), err = Math.sqrt((2 / N) * (1 + rho2) / (1 - rho2));
      ctx.readout([
        { k: T(tx`stiffness \(\kappa=\alpha P\)`, tx`ばね定数 \(\kappa=\alpha P\)`), v: tx`\(${fmt(tr.kpn, 3)}\ \mathrm{pN/nm}\)` },
        { k: T(tx`equipartition \(k_BT/\langle x^2\rangle\)`, tx`等分配則 \(k_BT/\langle x^2\rangle\)`), v: tx`\(${fmt(R.kEst, 3)}\ \mathrm{pN/nm}\)`, tone: 'key' },
        { k: T(tx`spread \(\sqrt{k_BT/\kappa}\)`, tx`広がり \(\sqrt{k_BT/\kappa}\)`), v: tx`\(${fmt(tr.sdnm, 3)}\ \mathrm{nm}\)` },
        { k: T(tx`corner \(f_c=\kappa/2\pi\gamma\)`, tx`コーナー周波数 \(f_c=\kappa/2\pi\gamma\)`), v: tx`\(${fmt(tr.fc, 4)}\ \mathrm{Hz}\)` },
        { k: T(tx`force at \(x\)`, tx`\(x\) での力`), v: tx`\(${fmt(F, 3)}\ \mathrm{pN}\)` },
        { k: T(tx`\(p(x)/p(0)=e^{-\kappa x^2/2k_BT}\)`, tx`\(p(x)/p(0)=e^{-\kappa x^2/2k_BT}\)`), v: tx`\(${fmt(ratio, 3)}\)` },
      ], T(tx`With \(N=${N}\) samples \(100\ \mu\mathrm s\) apart against a relaxation time of \(${fmt(tr.tau * 1e6, 3)}\ \mu\mathrm s\), the relative error of the estimate is about \(${fmt(100 * err, 2)}\%\).`, tx`\(N=${N}\) 個の標本は \(100\ \mu\mathrm s\) 間隔で、緩和時間は \(${fmt(tr.tau * 1e6, 3)}\ \mu\mathrm s\) なので、推定の相対誤差はおよそ \(${fmt(100 * err, 2)}\%\) です。`));
      const ZF = 1.0, RB = 0.5;
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 1.0 : 0.85, maxH: 520, camera: [5.0, -7.6, 3.4], target: [0, 0, 0.0], fov: 30,
        label: T('3D optical trap: an objective lens focusing a laser onto a bead above a cover glass. Drag the gold point to pull the bead.', '3D の光トラップ：対物レンズがカバーガラスの上のビーズにレーザーを絞っています。金色の点をドラッグするとビーズを引けます。'),
        init(S) {
          st.flat = false; const TH = S.THREE;
          const black = S.mat('#202327', { metal: 0.6, rough: 0.35 }), chrome = S.mat('#c9ced4', { metal: 0.95, rough: 0.18 });
          const cyl = (r0, r1, z0, z1, m, seg = 64) => { const g = new TH.CylinderGeometry(r1, r0, z1 - z0, seg).rotateX(PI / 2); const o = new TH.Mesh(g, m); o.position.z = (z0 + z1) / 2; o.castShadow = true; S.add(o); return o; };
          cyl(1.25, 1.25, -3.4, -1.5, black); cyl(1.32, 1.32, -2.6, -2.3, chrome); cyl(1.28, 1.28, -3.1, -2.95, chrome);
          cyl(1.1, 0.62, -1.5, -0.62, black); cyl(0.6, 0.55, -0.62, -0.52, chrome);
          cyl(0.42, 0.42, -0.54, -0.5, S.mat('#bcd6e6', { rough: 0.02, coat: 1, metal: 0.1 }));
          cyl(0.5, 0.42, -0.5, -0.1, S.mat('#b8d4e2', { rough: 0.05, coat: 0.6, opacity: 0.8 }));
          S.box([6, 4.6, 0.1], [0, 0, -0.05], { c: '#e4edf1', rough: 0.05, coat: 1, opacity: 0.45 });
          const cone = (zA, rA, zB, rB) => S.surface((u, w) => { const z = zA + (zB - zA) * w, r = rA + (rB - rA) * w; return [r * Math.cos(u), r * Math.sin(u), z]; }, { u: [0, TAU], v: [0, 1], nu: 48, nv: 6, c: '#ff4b33', opacity: 0.26, rough: 0.6 });
          cone(-0.5, 0.42, ZF - 0.02, 0.02); cone(ZF + 0.02, 0.02, 2.8, 0.55);
          S.lines([[[-0.25, 0, ZF], [0.25, 0, ZF]], [[0, -0.25, ZF], [0, 0.25, ZF]]], { c: 'ink', opacity: 0.7 });
          S.label(T('focus', '焦点'), [0.62, 0, ZF - 0.45], { small: true });
          S.label(T('objective', '対物レンズ'), [1.3, 0, -2.0], { small: true });
          st.bead = new TH.Mesh(new TH.SphereGeometry(RB, 48, 32), S.mat('#f2f0ea', { rough: 0.15, coat: 0.8, opacity: 0.42 })); S.add(st.bead);
          st.cloud = S.points([], { c: 'c1', r: 0.016, max: 400 });
          st.arrow = S.arrow([0, 0, ZF], [0.3, 0, 0], { c: 'c2', r: 0.025 });
          st.fLab = S.label('', [0, 0, 0], { small: true, c: 'c2' });
          st.h = S.handle([0, 0, ZF], { c: 'hl', r: 0.07, plane: [[0, 1, 0], [0, 0, ZF]], onDrag: (p) => { const x = clamp(Math.round((p.x / MAG) * 2) / 2, -40, 40); ctx.set('x0', x); return [x * MAG, 0, ZF]; } });
        },
        update(S) {
          const vv = st.v, t2 = st.tr, X = st.X, Y = st.Y, n = Math.min(400, X.length, Y.length), pts = [];
          for (let i = 0; i < n; i++) pts.push([X[X.length - n + i] * MAG, Y[i] * MAG, ZF]);
          st.cloud.update(pts);
          const bx = vv.x0 * MAG; st.bead.position.set(bx, 0, ZF); st.h.at([bx, 0, ZF]);
          const Fp = -t2.kpn * vv.x0, len = Math.sign(Fp) * Math.min(1.7, 0.5 * Math.sqrt(Math.abs(Fp)));
          st.arrow.set([bx, 0, ZF + 0.62], [len, 0, 0]); st.arrow.visible = Math.abs(len) > 0.02;
          st.fLab.set([bx + len / 2, 0, ZF + 0.75], tx`\(F=${fmt(Fp, 2)}\ \mathrm{pN}\)`); st.fLab.show(Math.abs(len) > 0.02);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f2 = L.fig(st.v3, { x: [-45, 45], y: [-30, 30], equal: true, maxH: 320, xlabel: tx`\(x\) (nm)`, ylabel: tx`\(y\) (nm)` });
          const n = Math.min(400, st.X.length, st.Y.length); for (let i = 0; i < n; i++) f2.dot(st.X[st.X.length - n + i], st.Y[i], { c: 'c1', r: 1.6 });
          f2.handle(v.x0, 0, { c: 'hl', axis: 'x', bounds: [-40, 40, 0, 0], onDrag: (x) => ctx.set('x0', clamp(Math.round(x * 2) / 2, -40, 40)) });
        },
      });
    },
  };

  /* ================= 3. Johnson noise ================= */
  function voltUnit(vmax) { return vmax >= 1e-3 ? [1e3, 'mV'] : vmax >= 1e-6 ? [1e6, tx`\mu V`] : [1e9, 'nV']; }
  D['fb-johnson-noise'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const R = 10 ** v.lgR, df = v.bw * 1e3, Tk = v.T, s2 = vrms2(Tk, R, df), vr = Math.sqrt(s2);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      // oscilloscope
      const cap1 = L.h('p', 'lab-cap', c1); L.setText(cap1, T(tx`The voltage across the open resistor, as an oscilloscope behind an ideal amplifier of bandwidth \(\Delta f\) would show it. The dashed lines are \(\pm V_{\rm rms}\). Play lets the trace run.`, tx`開放した抵抗の両端の電圧を、帯域幅 \(\Delta f\) の理想的な増幅器のあとのオシロスコープで見たものです。破線は \(\pm V_{\rm rms}\) です。再生すると波形が流れます。`));
      const [us, un] = voltUnit(4 * vr), Wt = 25 / df, tsc = Wt >= 1e-3 ? [1e3, 'ms'] : [1e6, tx`\mu s`];
      const ymax = Math.max(4 * vr * us, 1e-30);
      const o = L.fig(c1, { x: [0, Wt * tsc[0]], y: [-ymax, ymax], aspect: 0.62, maxH: 300, xlabel: T(tx`time (\(\mathrm{${tsc[1]}}\))`, tx`時間（\(\mathrm{${tsc[1]}}\)）`), ylabel: tx`\(V\) (\(\mathrm{${un}}\))` });
      o.hline(vr * us, { c: 'c2', w: 1.4, dash: '6 4' }); o.hline(-vr * us, { c: 'c2', w: 1.4, dash: '6 4' }); o.hline(0, { c: 'muted', w: 1 });
      const noise = riceNoise(v.seed, s2, df), NS = 500;
      const drawTrace = (t0) => { o.clear('over'); o.line(L.sample(0, Wt, NS, (t) => [t * tsc[0], noise(t + t0) * us]), { c: 'c1', w: 1.5, layer: 'over' }); };
      // spectrum, with the quantum roll-off
      const cap3 = L.h('p', 'lab-cap', c1); L.setText(cap3, T(tx`The noise spectrum \(S_V(f)/4k_BTR\) on a log frequency axis: flat (white) up to \(k_BT/h\), then cut off by quantum mechanics. The shaded band is the measured \(\Delta f\).`, tx`雑音スペクトル \(S_V(f)/4k_BTR\) を対数の周波数軸で描いています。\(k_BT/h\) までは平ら（白色）で、そこから量子力学によって切り落とされます。網かけの帯が測っている \(\Delta f\) です。`));
      const sp = L.fig(c1, { x: [0, 15], y: [0, 1.12], aspect: 0.4, maxH: 170, xlabel: tx`\(\log_{10}(f/\mathrm{Hz})\)`, ylabel: tx`\(S_V/4k_BTR\)`, ticksX: [0, 3, 6, 9, 12, 15].map((k) => [k, String(k)]) });
      sp.rect(0, 0, Math.log10(df), 1.12, { c: 'hl', fill: 'hl', fo: 0.18, nostroke: true, layer: 'under' });
      sp.line(L.sample(0, 15, 300, (x) => [x, SV(10 ** x, Tk, R) / (4 * KB * Tk * R)]), { c: 'c4', w: 2.4 });
      const fq = KB * Tk / H; sp.vline(Math.log10(fq), { c: 'muted', dash: '4 4' }); sp.text(Math.log10(fq), 0.45, tx`\(k_BT/h\)`, { small: true, anchor: 'end', dx: -5, layer: 'main' });
      // Johnson's plot: <V^2> against T
      const cap2 = L.h('p', 'lab-cap', c2); L.setText(cap2, T(tx`Mean square voltage against temperature, as Johnson plotted it. The line is \(4k_BTR\,\Delta f\); the dots are measurements averaged over \(0.1\ \mathrm s\), with their expected error, and the dashed line is their least-squares fit through the origin. Drag the gold point.`, tx`ジョンソンが描いたように、二乗平均電圧を温度に対して描いています。直線は \(4k_BTR\,\Delta f\) で、点は \(0.1\ \mathrm s\) 平均した測定値とその誤差、破線は原点を通る最小二乗の当てはめです。金色の点をドラッグしてください。`));
      const J = johnsonFit(v.seed, R, df), vmax2 = vrms2(420, R, df) * 1.15, ke = Math.floor(Math.log10(vmax2)), sq = 10 ** -ke;
      const g = L.fig(c2, { x: [0, 420], y: [0, vmax2 * sq], aspect: 0.78, maxH: 380, xlabel: tx`\(T\) (K)`, ylabel: tx`\(\langle V^2\rangle\ (10^{${ke}}\,\mathrm V^2)\)` });
      g.line([[0, 0], [420, vrms2(420, R, df) * sq]], { c: 'c1', w: 2.4 });
      g.line([[0, 0], [420, J.slope * 420 * sq]], { c: 'c3', w: 1.8, dash: '6 4' });
      for (const [x, y, e] of J.pts) { g.seg([x, (y - e) * sq], [x, (y + e) * sq], { c: 'c2', w: 1.4 }); g.dot(x, y * sq, { c: 'c2', r: 4.5 }); }
      g.handle(Tk, s2 * sq, { c: 'hl', axis: 'x', bounds: [4, 400, 0, vmax2 * sq], label: tx`\(T\)`, onDrag: (x) => ctx.set('T', Math.round(clamp(x, 4, 400))) });
      L.legend(ctx.host, [{ c: 'c1', label: T('noise voltage', '雑音電圧') }, { c: 'c2', label: T('measured points', '測定点'), kind: 'dot' }, { c: 'c3', label: T('fit through the origin', '原点を通る当てはめ'), dash: true }, { c: 'c4', label: T('spectrum', 'スペクトル') }]);
      const dBm = 10 * Math.log10((KB * Tk * df) / 1e-3);
      ctx.readout([
        { k: tx`\(V_{\rm rms}=\sqrt{4k_BTR\,\Delta f}\)`, v: tx`\(${fmt(vr * us, 3)}\ \mathrm{${un}}\)`, tone: 'key' },
        { k: T(tx`noise density \(\sqrt{4k_BTR}\)`, tx`雑音密度 \(\sqrt{4k_BTR}\)`), v: tx`\(${fmt(Math.sqrt(4 * KB * Tk * R) * 1e9, 3)}\ \mathrm{nV}/\sqrt{\mathrm{Hz}}\)` },
        { k: T(tx`available power \(k_BT\Delta f\)`, tx`取り出せる電力 \(k_BT\Delta f\)`), v: tx`\(${fmt(dBm, 1)}\ \mathrm{dBm}\)` },
        { k: T(tx`fitted \(k_B\) from the slope`, tx`傾きから求めた \(k_B\)`), v: tx`\(${fmt(J.kB, 3)}\ \mathrm{J/K}\)` },
        { k: T(tx`quantum corner \(k_BT/h\)`, tx`量子的な折れ点 \(k_BT/h\)`), v: tx`\(${fmt(fq / 1e12, 3)}\ \mathrm{THz}\)` },
      ], T(tx`The fit is off from \(k_B=1.380649\times10^{-23}\ \mathrm{J/K}\) by \(${fmt(100 * (J.kB / KB - 1), 2)}\%\); each point has relative error \(1/\sqrt{\Delta f\,\tau}=${fmt(100 * J.rel, 2)}\%\), so a wider band measures \(k_B\) better.`, tx`当てはめは \(k_B=1.380649\times10^{-23}\ \mathrm{J/K}\) から \(${fmt(100 * (J.kB / KB - 1), 2)}\%\) ずれています。各点の相対誤差は \(1/\sqrt{\Delta f\,\tau}=${fmt(100 * J.rel, 2)}\%\) なので、帯域が広いほど \(k_B\) をよく測れます。`));
      const DUR = 8, SPEED = Wt / 2.5;
      drawTrace(DUR * SPEED);
      ctx.state.anim = L.animator(ctx.host, (dt, t) => { drawTrace(t * SPEED); return t < DUR; }, { autoplay: false, once: true, initialT: DUR, duration: DUR, playLabel: T('Run the trace', '波形を流す') });
    },
  };
})();
