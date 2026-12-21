'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---------------- models (no DOM), SI units ----------------
   * Jeans: isothermal self-gravitating gas, omega^2 = cs^2 k^2 - 4 pi G rho0; lambda_J = cs sqrt(pi/(G rho)),
   *   M_J = (4 pi/3) rho (lambda_J/2)^3, free-fall time sqrt(3 pi/(32 G rho)).
   * Accretion disk: Shakura-Sunyaev thin disk with zero torque at r_in, T^4 = 3 G M Mdot (1 - sqrt(r_in/r)) / (8 pi sigma r^3),
   *   both faces radiate as black bodies; L = G M Mdot / (2 r_in).
   * Sedov-Taylor: point explosion in uniform gas, R = xi0 (E t^2/rho0)^(1/5); the self-similar profiles are integrated
   *   inward from the strong-shock jump conditions, and xi0 follows from energy conservation.
   */
  const G = 6.674e-11, KB = 1.380649e-23, MH = 1.6735e-27, MSUN = 1.989e30, PC = 3.0857e16, YR = 3.156e7;
  const SIG = 5.670374e-8, C = 2.99792458e8, HP = 6.62607e-34, MP = 1.67262e-27, SIGT = 6.6524587e-29, AU = 1.496e11;

  function jeans(ncc, Tk, mu = 2.33) {
    const rho = ncc * 1e6 * mu * MH, cs = Math.sqrt((KB * Tk) / (mu * MH));
    const kJ = Math.sqrt(4 * PI * G * rho) / cs, lam = (2 * PI) / kJ;
    const MJ = ((4 * PI) / 3) * rho * Math.pow(lam / 2, 3);
    return { rho, cs, kJ, lam, MJ, tff: Math.sqrt((3 * PI) / (32 * G * rho)), gmax: Math.sqrt(4 * PI * G * rho) };
  }
  // omega^2 in units of 4 pi G rho for wavenumber q = k / kJ
  const jeansW2 = (q) => q * q - 1;
  // the perturbation amplitude delta(t)/delta(0) of a mode q, starting at rest, time in units of 1/sqrt(4 pi G rho)
  const jeansMode = (q, s) => { const w2 = jeansW2(q); return w2 < 0 ? Math.cosh(Math.sqrt(-w2) * s) : Math.cos(Math.sqrt(w2) * s); };
  // a uniform sphere of mass M at density rho, diameter lambda: M / M_J = (lambda / lambda_J)^3
  const cloudLambda = (M, rho) => 2 * Math.cbrt((3 * M) / (4 * PI * rho));

  const OBJ = [
    { M: 0.8 * MSUN, rin: 7.0e6, name: ['white dwarf', '白色矮星'] },
    { M: 10 * MSUN, rin: null, name: ['stellar black hole', '恒星質量ブラックホール'] },
    { M: 1e8 * MSUN, rin: null, name: ['supermassive black hole', '超大質量ブラックホール'] },
  ];
  const lEdd = (M) => (4 * PI * G * M * MP * C) / SIGT;
  function disk(obj, logl) {
    const o = OBJ[obj], M = o.M, rin = o.rin ?? (6 * G * M) / (C * C), LE = lEdd(M), L0 = Math.pow(10, logl) * LE;
    const mdot = (2 * rin * L0) / (G * M), Ts = Math.pow((3 * G * M * mdot) / (8 * PI * SIG * rin * rin * rin), 0.25);
    const Tr = (r) => (r <= rin ? 0 : Ts * Math.pow(Math.pow(rin / r, 3) * (1 - Math.sqrt(rin / r)), 0.25));
    return { M, rin, mdot, L: (G * M * mdot) / (2 * rin), LE, Ts, Tmax: Tr((49 / 36) * rin), rmax: (49 / 36) * rin, Tr, rs: (2 * G * M) / (C * C), omega: (r) => Math.sqrt((G * M) / (r * r * r)), vphi: (r) => Math.sqrt((G * M) / r) };
  }
  const planck = (nu, Tk) => { const x = (HP * nu) / (KB * Tk); return x > 700 ? 0 : ((2 * HP * nu * nu * nu) / (C * C)) / Math.expm1(x); };
  // spectral luminosity L_nu (W/Hz) of the disk between r1 and r2 (both faces), by quadrature in ln r
  function diskLnu(d, nu, r1 = d.rin, r2 = 1e4 * d.rin, n = 240) {
    const a = Math.log(r1), b = Math.log(r2), h = (b - a) / n; let s = 0;
    for (let i = 0; i < n; i++) { const r = Math.exp(a + (i + 0.5) * h), Tk = d.Tr(r); if (Tk > 0) s += planck(nu, Tk) * r * r; }
    return 2 * 2 * PI * PI * s * h;
  }
  // total power radiated between r1 and r2 (both faces), by quadrature
  function diskPower(d, r1, r2, n = 4000) {
    const a = Math.log(r1), b = Math.log(r2), h = (b - a) / n; let s = 0;
    for (let i = 0; i < n; i++) { const r = Math.exp(a + (i + 0.5) * h), Tk = d.Tr(r); s += Tk ** 4 * r * r; }
    return 2 * SIG * TAU * s * h;
  }

  /* Sedov-Taylor: u = Rdot f(xi), rho = rho0 g(xi), p = rho0 Rdot^2 h(xi), Rdot = (2/5) R / t.
   * (f - xi) g' + g f' = -2 f g / xi;  (f - xi) f' + h'/g = 1.5 f;  (f - xi)(h'/h - gamma g'/g) = 3. */
  function sedov(gam, n = 1200) {
    const der = (x, [f, g, h]) => {
      const a = f - x, fp = (1.5 * f - (h / (g * a)) * (3 - (2 * gam * f) / x)) / (a - (gam * h) / (g * a));
      const gp = (-(2 * f * g) / x - g * fp) / a, hp = h * (3 / a + (gam * gp) / g);
      return [fp, gp, hp];
    };
    let x = 1, y = [2 / (gam + 1), (gam + 1) / (gam - 1), 2 / (gam + 1)];
    const xs = [x], F = [y[0]], Gs = [y[1]], H = [y[2]], x1 = 0.004, dx = -(1 - x1) / n;
    for (let i = 0; i < n; i++) {
      const k1 = der(x, y), y2 = y.map((v, j) => v + (dx / 2) * k1[j]), k2 = der(x + dx / 2, y2), y3 = y.map((v, j) => v + (dx / 2) * k2[j]), k3 = der(x + dx / 2, y3), y4 = y.map((v, j) => v + dx * k3[j]), k4 = der(x + dx, y4);
      y = y.map((v, j) => v + (dx / 6) * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j])); x += dx;
      if (!(y[1] > 0)) y[1] = 1e-30;
      xs.push(x); F.push(y[0]); Gs.push(y[1]); H.push(y[2]);
    }
    // energy integral I = int xi^2 (g f^2 / 2 + h/(gamma - 1)) dxi; xi0^5 = 25 / (16 pi I)
    let I = 0;
    for (let i = 0; i < xs.length - 1; i++) { const e = (k) => xs[k] * xs[k] * (0.5 * Gs[k] * F[k] * F[k] + H[k] / (gam - 1)); I += 0.5 * (e(i) + e(i + 1)) * (xs[i] - xs[i + 1]); }
    const xi0 = Math.pow(25 / (16 * PI * I), 0.2);
    const at = (arr, s) => { if (s >= 1) return arr[0]; if (s <= x1) return arr[arr.length - 1]; const q = (1 - s) / (1 - x1) * n, i = Math.floor(q), t = q - i; return lerp(arr[i], arr[Math.min(n, i + 1)], t); };
    return { gam, xi0, I, xs, f: F, g: Gs, h: H, F: (s) => at(F, s), Gf: (s) => at(Gs, s), Hf: (s) => at(H, s) };
  }
  const SED = {};
  const sedovOf = (gam) => (SED[gam] ||= sedov(gam));
  // physical blast: E in J, n in cm^-3 (rho0 = 1.4 mH n), t in s; mu = 0.6 for the shocked ionized gas
  function blast(E, ncc, gam, t) {
    const S = sedovOf(gam), rho0 = 1.4 * MH * ncc * 1e6, R = S.xi0 * Math.pow((E * t * t) / rho0, 0.2), vs = (0.4 * R) / t;
    const Ts = ((2 * (gam - 1)) / ((gam + 1) ** 2)) * ((0.6 * MH * vs * vs) / KB);
    return { R, vs, rho0, Ts, msw: ((4 * PI) / 3) * R * R * R * rho0, us: (2 / (gam + 1)) * vs, ps: (2 / (gam + 1)) * rho0 * vs * vs, xi0: S.xi0 };
  }
  const M = { G, KB, MH, MSUN, PC, YR, SIG, C, HP, MP, SIGT, jeans, jeansW2, jeansMode, cloudLambda, OBJ, lEdd, disk, planck, diskLnu, diskPower, sedov, sedovOf, blast };
  (window.LabModels = window.LabModels || {})['astrophysical-fluids'] = M;

  /* ================= 1. Jeans instability ================= */
  const LT5 = Math.log10(5);
  D['af-jeans'] = {
    render(ctx, v) {
      const n = Math.pow(10, v.logn), Tk = v.T, Mc = Math.pow(10, v.logM) * MSUN, J = jeans(n, Tk), ratio = Mc / J.MJ;
      const lam = cloudLambda(Mc, J.rho), q = J.lam / lam, unstable = ratio > 1;
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`A cloud of molecular gas of mass \(M\) placed by its density and temperature. Warm shading: the Jeans mass there is smaller than \(M\), so gravity wins and the cloud collapses. Cool shading: pressure wins. The curve is \(M_J=M\). Drag the cloud.`, tx`質量 \(M\) の分子雲を、密度と温度で位置づけた図です。暖色の領域ではジーンズ質量が \(M\) より小さく、重力が勝って雲は収縮します。寒色の領域では圧力が勝ちます。曲線は \(M_J=M\) です。雲をドラッグしてください。`));
      const xt = [[1, '10'], [2, '100'], [3, '10³'], [4, '10⁴'], [5, '10⁵'], [6, '10⁶']], yt = [[LT5, '5'], [1, '10'], [Math.log10(20), '20'], [Math.log10(50), '50'], [2, '100']];
      const f = L.fig(c1, { x: [1, 6], y: [LT5, 2], aspect: 0.72, maxH: 400, ticksX: xt, ticksY: yt, xlabel: T(tx`number density \(n\) (cm\(^{-3}\))`, tx`数密度 \(n\)（cm\(^{-3}\)）`), ylabel: T(tx`temperature \(T\) (K)`, tx`温度 \(T\)（K）`) });
      // log10(M / M_J) = log M - [log MJ(n0,T0) + 1.5 log(T/T0) - 0.5 log(n/n0)]
      const J0 = jeans(1, 10), lMJ0 = Math.log10(J0.MJ), lM = Math.log10(Mc);
      const sgn = (x, y) => lM - (lMJ0 + 1.5 * (y - 1) - 0.5 * x);
      f.raster((x, y) => clamp(sgn(x, y) / 2.5, -1, 1), { cmap: 'div', res: 4 });
      // boundary: y = 1 + (lM - lMJ0 + 0.5 x) / 1.5
      f.line(L.sample(1, 6, 60, (x) => [x, 1 + (lM - lMJ0 + 0.5 * x) / 1.5]), { c: 'ink', w: 2.2 });
      f.text(5.6, LT5 + 0.06, T('collapses', '収縮する'), { small: true, anchor: 'end', layer: 'main' });
      f.text(1.6, 1.72, T('held up by pressure', '圧力で支えられる'), { small: true, anchor: 'start', layer: 'main' });
      f.handle(v.logn, Math.log10(Tk), { c: 'hl', bounds: [1, 6, LT5, 2], label: T('cloud', '雲'), onDrag: (x, y) => { ctx.set('logn', clamp(Math.round(x * 20) / 20, 1, 6), true); ctx.set('T', clamp(Math.round(Math.pow(10, y)), 5, 100)); } });
      L.h('p', 'lab-cap', c2, T(tx`The dispersion relation \(\omega^2=c_s^2k^2-4\pi G\rho_0\), in units of \(4\pi G\rho_0\), against \(k/k_J\). Below \(k_J\) the frequency is imaginary and the wave grows. The dot is the cloud's own wavelength, its diameter.`, tx`分散関係 \(\omega^2=c_s^2k^2-4\pi G\rho_0\) を、\(4\pi G\rho_0\) を単位として \(k/k_J\) に対して描いています。\(k_J\) より下では振動数が虚数になり、波は成長します。点は、雲自身の波長、つまり直径です。`));
      const g = L.fig(c2, { x: [0, 3], y: [-1.2, 4], aspect: 0.5, maxH: 220, xlabel: tx`\(k/k_J\)`, ylabel: tx`\(\omega^2/4\pi G\rho_0\)` });
      g.area(L.sample(0, 1, 40, (x) => [x, jeansW2(x)]), { c: 'c2', fo: 0.22, base: 0 });
      g.hline(0, { c: 'muted', w: 1 }); g.vline(1, { c: 'muted', dash: '4 4' });
      g.line(L.sample(0, 3, 120, (x) => [x, jeansW2(x)]), { c: 'c1', w: 2.4 });
      const qq = clamp(q, 0, 3); g.dot(qq, clamp(jeansW2(qq), -1.2, 4), { c: 'hl', r: 6 });
      g.text(0.3, -0.45, T('growth', '成長'), { small: true, c: 'c2', layer: 'main' }); g.text(2.2, 2.2, T('sound waves', '音波'), { small: true, c: 'c1', layer: 'main', anchor: 'end' });
      L.h('p', 'lab-cap', c2, T(tx`The density contrast \(\delta/\delta_0\) of that mode over three free-fall times, starting from rest: \(\cosh\) growth if unstable, a sound-wave oscillation if not.`, tx`そのモードの密度コントラスト \(\delta/\delta_0\) を、静止状態から自由落下時間の 3 倍まで描いています。不安定なら \(\cosh\) で成長し、安定なら音波として振動します。`));
      const sMax = (3 * J.tff) * J.gmax, w2 = jeansW2(q), yMax = unstable ? Math.min(60, Math.max(3, jeansMode(q, sMax) * 1.1)) : 1.3;
      const h = L.fig(c2, { x: [0, 3], y: [unstable ? 0 : -1.3, yMax], aspect: 0.42, maxH: 190, xlabel: tx`\(t/t_{\rm ff}\)`, ylabel: tx`\(\delta/\delta_0\)` });
      h.line(L.sample(0, 3, 200, (t) => [t, clamp(jeansMode(q, t * J.tff * J.gmax), -2, yMax * 1.2)]), { c: unstable ? 'c2' : 'c1', w: 2.4 });
      h.hline(1, { c: 'muted', dash: '4 4' });
      L.legend(ctx.host, [{ c: 'c1', label: T('dispersion relation; stable oscillation', '分散関係、安定な振動') }, { c: 'c2', kind: 'fill', label: T('unstable band and growth', '不安定な帯域と成長') }, { c: 'hl', kind: 'dot', label: T('the cloud', '雲') }]);
      const pcs = (x) => fmt(x / PC, x / PC < 1 ? 3 : 2);
      ctx.readout([
        { k: T(tx`density \(\rho_0\), sound speed \(c_s\)`, tx`密度 \(\rho_0\)、音速 \(c_s\)`), v: (() => { const e = Math.floor(Math.log10(J.rho)); return tx`\(${fmt(J.rho / Math.pow(10, e), 3)}\times10^{${e}}\ \mathrm{kg/m^3},\ ${fmt(J.cs, 0)}\ \mathrm{m/s}\)`; })() },
        { k: T(tx`Jeans length \(\lambda_J\)`, tx`ジーンズ長 \(\lambda_J\)`), v: tx`\(${pcs(J.lam)}\ \mathrm{pc}\)` },
        { k: T(tx`Jeans mass \(M_J\)`, tx`ジーンズ質量 \(M_J\)`), v: tx`\(${fmt(J.MJ / MSUN, 2)}\ M_\odot\)`, tone: 'key' },
        { k: T(tx`cloud diameter, \(M/M_J\)`, tx`雲の直径、\(M/M_J\)`), v: tx`\(${pcs(lam)}\ \mathrm{pc},\ ${fmt(ratio, 3)}\)`, tone: unstable ? 'warn' : 'good' },
        { k: T(tx`free-fall time \(t_{\rm ff}\)`, tx`自由落下時間 \(t_{\rm ff}\)`), v: tx`\(${fmt(J.tff / YR / 1e6, 3)}\ \mathrm{Myr}\)` },
        unstable ? { k: T('e-folding time of the growth', '成長の e 倍時間'), v: tx`\(${fmt(1 / (Math.sqrt(-w2) * J.gmax) / YR / 1e6, 3)}\ \mathrm{Myr}\)` } : { k: T('sound-wave period', '音波の周期'), v: tx`\(${fmt(TAU / (Math.sqrt(w2) * J.gmax) / YR / 1e6, 3)}\ \mathrm{Myr}\)` },
      ], unstable
        ? T('The cloud is heavier than the Jeans mass: a pressure wave cannot cross it before gravity pulls it in, so it collapses, on a timescale close to the free-fall time.', '雲はジーンズ質量より重く、圧力の波が雲を横切る前に重力が引き込んでしまうので、雲は自由落下時間に近い時間で収縮します。')
        : T('The cloud is lighter than the Jeans mass: a compression is undone by pressure faster than gravity can deepen it, and the disturbance rings as a sound wave.', '雲はジーンズ質量より軽く、圧縮は重力が深める前に圧力によって押し戻されるので、乱れは音波として振動します。'));
    },
  };

  /* ================= 2. the thin accretion disk (3D) ================= */
  const ROUT = 20, SC = 3 / ROUT;   // disk drawn out to 20 r_in, at 3 scene units
  const tShape = (x) => (x <= 1 ? 0 : Math.pow(Math.pow(1 / x, 3) * (1 - Math.sqrt(1 / x)), 0.25) / Math.pow(Math.pow(36 / 49, 3) * (1 - 6 / 7), 0.25));   // T / T_max against x = r / r_in
  const LX = Math.log10(ROUT), xTk = [[0, '1'], [Math.log10(2), '2'], [Math.log10(5), '5'], [1, '10'], [LX, '20']];
  const nuFmt = (nu) => { const e = (HP * nu) / 1.602177e-19; return e >= 1000 ? tx`${fmt(e / 1000, 3)}\ \mathrm{keV}` : tx`${fmt(e, 3)}\ \mathrm{eV}`; };
  function diskPanels(st, v, d) {
    const x = v.rp, Tp = d.Tr(x * d.rin);
    st.g1.replaceChildren(); st.g2.replaceChildren();
    const f = L.fig(st.g1, { x: [0, LX], y: [0, 1.1], aspect: 0.5, maxH: 220, ticksX: xTk, xlabel: tx`\(r/r_{\rm in}\)`, ylabel: tx`\(T/T_{\max}\)` });
    f.line(L.sample(0.001, LX, 160, (s) => [s, tShape(Math.pow(10, s))]), { c: 'c2', w: 2.4 });
    f.line(L.sample(Math.log10(2.5), LX, 60, (s) => { const r = Math.pow(10, s); return [s, Math.pow(r, -0.75) / Math.pow(Math.pow(36 / 49, 3) * (1 - 6 / 7), 0.25)]; }), { c: 'muted', w: 1.4, dash: '5 4' });
    f.text(LX - 0.05, 0.42, tx`\(\propto r^{-3/4}\)`, { small: true, anchor: 'end', c: 'muted', layer: 'main' });
    f.vline(Math.log10(x), { c: 'hl', w: 1.6, dash: '3 3' }); f.dot(Math.log10(x), tShape(x), { c: 'hl', r: 6 });
    f.handle(Math.log10(x), tShape(x), { c: 'hl', axis: 'x', bounds: [Math.log10(1.1), LX, 0, 1.1], label: T('probe ring', 'プローブの輪'), onDrag: (s) => st.setR(Math.pow(10, s)) });
    // spectrum: nu L_nu over L, log-log
    const lp = Math.log10((2.82 * KB * d.Tmax) / HP), x0 = lp - 3.6, x1 = lp + 1.2, nN = 90;
    const tot = L.seq(nN, (i) => { const s = x0 + ((x1 - x0) * i) / (nN - 1), nu = Math.pow(10, s); return [s, Math.log10(Math.max(1e-12, (nu * diskLnu(d, nu, d.rin, 1e4 * d.rin, 200)) / d.L))]; });
    const r1 = (x / 1.15) * d.rin, r2 = x * 1.15 * d.rin, ring = L.seq(nN, (i) => { const s = x0 + ((x1 - x0) * i) / (nN - 1), nu = Math.pow(10, s); return [s, Math.log10(Math.max(1e-12, (nu * diskLnu(d, nu, r1, r2, 12)) / d.L))]; });
    const ymax = Math.ceil(Math.max(...tot.map((p) => p[1])) * 2) / 2 + 0.25;
    const ticks = []; for (let k = Math.ceil(x0); k <= x1; k++) ticks.push([k, String(k)]);
    const g = L.fig(st.g2, { x: [x0, x1], y: [ymax - 4, ymax], aspect: 0.5, maxH: 220, ticksX: ticks, xlabel: T(tx`\(\log_{10}\nu\) (Hz)`, tx`\(\log_{10}\nu\)（Hz）`), ylabel: tx`\(\log_{10}(\nu L_\nu/L)\)` });
    g.line(tot.filter((p) => p[1] > ymax - 4.2), { c: 'c1', w: 2.4 }); g.line(ring.filter((p) => p[1] > ymax - 4.2), { c: 'hl', w: 2, dash: '6 4' });
    g.vline(lp, { c: 'muted', dash: '4 4' });
    st.leg.replaceChildren();
    L.legend(st.leg, [{ c: 'c2', label: T('temperature profile', '温度分布') }, { c: 'c1', label: T('whole-disk spectrum', '円盤全体のスペクトル') }, { c: 'hl', dash: true, label: T('the probe ring alone', 'プローブの輪だけ') }, { c: 'muted', dash: true, label: T(tx`\(r^{-3/4}\); peak of the hottest ring`, tx`\(r^{-3/4}\)、最も熱い輪のピーク`) }]);
    const P = TAU / d.omega(x * d.rin);
    const per = P < 1 ? tx`${fmt(P * 1000, 3)}\ \mathrm{ms}` : P < 3600 ? tx`${fmt(P, 3)}\ \mathrm{s}` : P < 86400 * 3 ? tx`${fmt(P / 3600, 3)}\ \mathrm{h}` : tx`${fmt(P / 86400, 3)}\ \mathrm{d}`;
    return { Tp, per };
  }
  D['af-accretion-disk'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, obj = Math.round(v.obj), d = disk(obj, v.logl);
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g1 = L.h('div', '', st.c2);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      st.setR = (x) => ctx.set('rp', clamp(Math.round(x * 10) / 10, 1.1, 20));
      L.setText(st.cap1, T(tx`A thin disk of gas orbiting a ${['white dwarf', 'black hole', 'black hole'][obj]}, out to \(20\,r_{\rm in}\), drawn to scale in radius. Each tracer orbits at its Keplerian rate \(\Omega\propto r^{-3/2}\), so the inner gas laps the outer gas and the shear between rings drives the viscosity that lets matter fall in. Color: temperature relative to the hottest ring. Drag the gold probe ring.`, tx`${['白色矮星', 'ブラックホール', 'ブラックホール'][obj]}の周りを回る薄いガスの円盤を、\(20\,r_{\rm in}\) まで半径の縮尺どおりに描いています。各トレーサーはケプラー回転の角速度 \(\Omega\propto r^{-3/2}\) で回るので、内側のガスが外側を追い越し、輪どうしのずれが、物質を落下させる粘性を生みます。色は、最も熱い輪に対する温度です。金色のプローブの輪をドラッグしてください。`));
      L.setText(st.cap2, T(tx`Temperature against radius. It peaks at \(r=\tfrac{49}{36}r_{\rm in}\) and falls as \(r^{-3/4}\) further out; the shape is the same for every central object.`, tx`半径に対する温度です。\(r=\tfrac{49}{36}r_{\rm in}\) で最大になり、その外では \(r^{-3/4}\) で下がります。この形は、中心の天体によりません。`));
      L.setText(st.cap3, T(tx`The disk's spectrum is a sum of black bodies, one per ring. Between the hottest and coolest rings it rises as \(\nu L_\nu\propto\nu^{4/3}\), flatter than any single black body (dashed).`, tx`円盤のスペクトルは、輪ごとの黒体放射の和です。最も熱い輪と冷たい輪の間では \(\nu L_\nu\propto\nu^{4/3}\) で増え、どの単一の黒体（破線）よりもなだらかです。`));
      const pan = diskPanels(st, v, d);
      const rp = v.rp, Tp = pan.Tp, vc = d.vphi(rp * d.rin) / C;
      ctx.readout([
        { k: T('central object, mass', '中心天体、質量'), v: tx`${T(OBJ[obj].name[0], OBJ[obj].name[1])}, \(${fmt(d.M / MSUN, 3)}\ M_\odot\)` },
        { k: T(tx`inner edge \(r_{\rm in}\)`, tx`内縁 \(r_{\rm in}\)`), v: tx`\(${fmt(d.rin / 1000, d.rin < 1e6 ? 1 : 0)}\ \mathrm{km}\)` },
        { k: T(tx`accretion rate \(\dot M\)`, tx`降着率 \(\dot M\)`), v: tx`\(${fmt(d.mdot / MSUN * YR, 3)}\ M_\odot/\mathrm{yr}\)` },
        { k: T(tx`luminosity \(L\), \(L/L_{\rm Edd}\)`, tx`光度 \(L\)、\(L/L_{\rm Edd}\)`), v: tx`\(${fmt(d.L, 3)}\ \mathrm{W},\ ${fmt(d.L / d.LE, 3)}\)` },
        { k: T(tx`hottest ring \(T_{\max}\), photon energy \(2.82\,kT_{\max}\)`, tx`最も熱い輪 \(T_{\max}\)、光子エネルギー \(2.82\,kT_{\max}\)`), v: tx`\(${fmt(d.Tmax, 3)}\ \mathrm{K},\ ${nuFmt((2.82 * KB * d.Tmax) / HP)}\)`, tone: 'key' },
        { k: T(tx`probe ring: \(T\), orbital period, \(v_\phi/c\)`, tx`プローブの輪：\(T\)、公転周期、\(v_\phi/c\)`), v: tx`\(${fmt(Tp, 3)}\ \mathrm{K},\ ${pan.per},\ ${fmt(vc, 3)}\)` },
      ], obj === 0
        ? T('A white dwarf disk peaks in the ultraviolet. Its inner edge is the star’s surface, where the gas still carries half its orbital energy and dumps it in a bright boundary layer not drawn here.', '白色矮星の円盤は紫外線でピークをもちます。内縁は星の表面で、ガスは公転エネルギーの半分をまだもっていて、ここには描いていない明るい境界層でそれを放出します。')
        : obj === 1
          ? T('Around a stellar black hole the inner disk reaches ten million kelvin and shines in X-rays: the same equations, but a radius ten thousand times smaller than a white dwarf’s.', '恒星質量ブラックホールの周りでは、内側の円盤が 1000 万 K に達し、X 線で輝きます。式は同じですが、半径が白色矮星の 1 万分の 1 です。')
          : T(tx`A supermassive black hole’s disk is far cooler, because the same Eddington fraction is spread over a vastly larger area: \(T_{\max}\propto M^{-1/4}\). It peaks in the ultraviolet, the big blue bump of quasars.`, tx`超大質量ブラックホールの円盤はずっと冷たくなります。同じエディントン比の光度が、はるかに大きな面積に広がるからで、\(T_{\max}\propto M^{-1/4}\) です。紫外線にピークをもち、クェーサーのビッグ・ブルー・バンプになります。`));
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.85 : 0.72, maxH: 520, camera: (ctx.host.clientWidth || 900) < 560 ? [0, -8.6, 6.8] : [0, -6.3, 5.0], target: [0, 0, -0.25], fov: 34,
        label: T('3D view of an accretion disk around a compact object, with orbiting tracers. Drag to rotate; drag the gold sphere to move the probe ring.', 'コンパクト天体の周りの降着円盤と公転するトレーサーの 3D 表示。ドラッグで回転し、金色の球をドラッグするとプローブの輪が動きます。'),
        init(S) {
          st.flat = false; const TH = S.THREE;
          st.surf = S.surface((u, w) => [u * SC * Math.cos(w), u * SC * Math.sin(w), 0], { u: [1, ROUT], v: [0, TAU], nu: 90, nv: 120, colour: (u) => S.cmap.warm(clamp((tShape(u) - 0.15) / 0.85, 0, 1)), rough: 0.55, side: TH.DoubleSide });
          st.wd = S.sphere([0, 0, 0], SC * 0.999, { c: '#eef3ff', glow: 1.1 });
          st.bh = S.sphere([0, 0, 0], SC / 3, { c: '#050506', rough: 0.15, metal: 0.2 });
          const NP = 420; st.NP = NP;
          const hsh = (k) => { const s = Math.sin(k * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); };
          st.tr = L.seq(NP, (i) => ({ x: Math.sqrt(1.1 + hsh(i) * (ROUT * ROUT * 0.96 - 1.1)), ph: hsh(i + 1000) * TAU }));
          st.pts = S.points(st.tr.map(() => [0, 0, 0]), { c: 'c3', r: 0.014, max: NP, rough: 0.4 }); st.pts.castShadow = false;
          const place = () => st.pts.update(st.tr.map((p) => [p.x * SC * Math.cos(p.ph), p.x * SC * Math.sin(p.ph), 0.012]));
          place();
          st.rr = v.rp;
          st.ring = S.tube((t) => [st.rr * SC * Math.cos(t), st.rr * SC * Math.sin(t), 0.02], { r: 0.016, c: 'hl', closed: true, t: [0, TAU], n: 160, glow: 0.6 });
          st.hdl = S.handle([0, 0, 0], { r: 0.075, c: 'hl', plane: [[0, 0, 1], [0, 0, 0.02]], onDrag: (q) => { const x = clamp(Math.hypot(q.x, q.y) / SC, 1.1, ROUT); st.setR(x); const a = -PI / 2.6; return [x * SC * Math.cos(a), x * SC * Math.sin(a), 0.02]; } });
          st.lin = S.label(T('inner edge', '内縁'), [-SC * 1.05, 0, 0.05], { small: true, align: 'end' });
          st.lob = S.label('', [0, 0, 0.42], { small: true, align: 'middle' });
          S.animate((dt) => {
            if (S.reduced()) return false;
            const h = Math.min(dt, 0.05);
            for (const p of st.tr) p.ph += h * (TAU / 2.4) * Math.pow(p.x, -1.5);
            place(); return true;
          });
        },
        update(S, v2) {
          const o = Math.round(v2.obj), a = -PI / 2.6; st.rr = v2.rp;
          st.wd.visible = o === 0; st.bh.visible = o !== 0;
          st.ring.update(L.seq(161, (i) => { const t = (i / 160) * TAU; return [st.rr * SC * Math.cos(t), st.rr * SC * Math.sin(t), 0.02]; }));
          st.hdl.at([st.rr * SC * Math.cos(a), st.rr * SC * Math.sin(a), 0.02]);
          st.lob.set([0, 0, o === 0 ? 0.5 : 0.4], T(OBJ[o].name[0], OBJ[o].name[1]));
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f2 = L.fig(st.v3, { x: [-ROUT, ROUT], y: [-ROUT, ROUT], equal: true, axes: false, grid: false, maxH: 380 });
          f2.raster((x, y) => { const r = Math.hypot(x, y); return r < 1 || r > ROUT ? 0 : clamp((tShape(r) - 0.15) / 0.85, 0, 1); }, { cmap: 'warm', res: 3 });
          f2.circle(0, 0, v.rp, { c: 'hl', w: 2.4 }); f2.circle(0, 0, 1, { c: 'ink', w: 1.4 });
          f2.handle(v.rp, 0, { c: 'hl', axis: 'x', bounds: [1.1, ROUT, 0, 0], label: T('probe ring', 'プローブの輪'), onDrag: (x) => st.setR(x) });
        },
      });
    },
  };

  /* ================= 3. the Sedov-Taylor blast wave ================= */
  D['af-sedov-blast'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const gam = Math.round(v.gam) === 0 ? 5 / 3 : 1.4, Sd = sedovOf(gam), E = Math.pow(10, v.logE), n = Math.pow(10, v.logn), age = Math.pow(10, v.age) * YR;
      const B = blast(E, n, gam, age), Rmax = B.R / PC, gmax = (gam + 1) / (gam - 1);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1);
      L.setText(cap1, T(tx`A slice through the remnant: gas density, from the nearly empty, hot interior (white) through the undisturbed interstellar gas outside (pale blue) to the thin shell just behind the shock (dark), \(${fmt(gmax, 2)}\) times denser than the gas it is running into. Play runs the explosion from the start; the scale is fixed at the final radius.`, tx`残骸を通る断面のガス密度です。ほとんど空で高温の内部（白）から、外側の乱されていない星間ガス（淡い青）、そして衝撃波のすぐ後ろの、前方のガスの \(${fmt(gmax, 2)}\) 倍の密度をもつ薄い殻（濃い色）までを示します。再生すると爆発を最初から追います。縮尺は最終的な半径に固定しています。`));
      const ext = Rmax * 1.22, f = L.fig(c1, { x: [-ext, ext], y: [-ext, ext], equal: true, maxH: 400, xlabel: 'pc', ylabel: 'pc' });
      L.h('p', 'lab-cap', c2, T(tx`The self-similar profiles behind the shock, each over its value just behind it, against \(r/R\): density, velocity and pressure. The pressure inside stays at about a third of the shock value, which is what keeps pushing the shell out.`, tx`衝撃波の後ろの自己相似な分布を、それぞれ衝撃波直後の値で割り、\(r/R\) に対して描いています。密度、速度、圧力です。内部の圧力は衝撃波での値の約 3 分の 1 にとどまり、それが殻を外へ押し続けます。`));
      const g = L.fig(c2, { x: [0, 1.15], y: [0, 1.08], aspect: 0.56, maxH: 230, xlabel: tx`\(r/R\)`, ylabel: T('fraction of shock value', '衝撃波での値に対する比') });
      const g0 = gmax, f0 = 2 / (gam + 1), h0 = 2 / (gam + 1);
      g.line(L.sample(0.004, 0.9999, 200, (s) => [s, Sd.Gf(s) / g0]).concat([[1, 1], [1, 1 / g0], [1.15, 1 / g0]]), { c: 'c1', w: 2.4 });
      g.line(L.sample(0.004, 0.9999, 200, (s) => [s, Sd.F(s) / f0]).concat([[1, 1], [1, 0], [1.15, 0]]), { c: 'c3', w: 2.2 });
      g.line(L.sample(0.004, 0.9999, 200, (s) => [s, Sd.Hf(s) / h0]).concat([[1, 1], [1, 0], [1.15, 0]]), { c: 'c2', w: 2.2 });
      L.h('p', 'lab-cap', c2, T(tx`Shock radius against age on logarithmic axes. Energy conservation alone fixes \(R\propto t^{2/5}\): the slope is \(2/5\) whatever the energy or density.`, tx`年齢に対する衝撃波の半径を、対数軸で描いています。エネルギー保存だけで \(R\propto t^{2/5}\) が決まり、傾きはエネルギーや密度によらず \(2/5\) です。`));
      const t0 = 1.5, t1 = 4.5, rr = (t) => Math.log10(blast(E, n, gam, Math.pow(10, t) * YR).R / PC);
      const y0 = Math.floor(rr(t0) * 2) / 2, y1 = Math.ceil(rr(t1) * 2) / 2;
      const yt = []; for (let k = Math.ceil(y0); k <= y1; k++) yt.push([k, k === 0 ? '1' : k === 1 ? '10' : k === 2 ? '100' : k === -1 ? '0.1' : String(Math.pow(10, k))]);
      const h = L.fig(c2, { x: [t0, t1], y: [y0, y1], aspect: 0.46, maxH: 200, ticksX: [[2, '100'], [3, '1000'], [4, '10⁴']], ticksY: yt, xlabel: T('age (yr)', '年齢（年）'), ylabel: T(tx`\(R\) (pc)`, tx`\(R\)（pc）`) });
      h.line(L.sample(t0, t1, 60, (t) => [t, rr(t)]), { c: 'c4', w: 2.4 });
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`density \(\rho/\rho_s\)`, tx`密度 \(\rho/\rho_s\)`) }, { c: 'c3', label: T(tx`velocity \(u/u_s\)`, tx`速度 \(u/u_s\)`) }, { c: 'c2', label: T(tx`pressure \(p/p_s\)`, tx`圧力 \(p/p_s\)`) }, { c: 'c4', label: T(tx`shock radius \(R(t)\)`, tx`衝撃波の半径 \(R(t)\)`) }]);
      const show = (t) => {
        const Bt = blast(E, n, gam, Math.max(t, 1e-3 * YR)), R = Bt.R / PC;
        f.raster((x, y) => { const s = Math.hypot(x, y) / R; return s >= 1 ? 1 / gmax : clamp(Sd.Gf(s) / gmax, 0, 1); }, { cmap: 'seq', res: 4 });
        f.clear('over'); f.circle(0, 0, R, { c: 'c2', w: 1.6, dash: '5 4', layer: 'over' });
        f.text(0, -R, tx`\(R=${fmt(R, 2)}\) pc`, { small: true, dy: 16, layer: 'over' });
        h.clear('over'); h.dot(Math.log10(t / YR), Math.log10(R), { c: 'hl', r: 6, layer: 'over' });
        return Bt;
      };
      const D2 = Math.log10(age / YR);
      ctx.state.anim = L.animator(ctx.host, (dt, t, lab) => {
        const s = Math.min(1, t / 6), tt = Math.pow(10, lerp(1.5, D2, s)) * YR;
        show(tt);
        lab.textContent = T(`age ${fmt(tt / YR, 0)} yr`, `年齢 ${fmt(tt / YR, 0)} 年`);
        return s < 1;
      }, { autoplay: false, initialT: 6, duration: 6, once: true });
      ctx.readout([
        { k: T(tx`shock radius \(R\)`, tx`衝撃波の半径 \(R\)`), v: tx`\(${fmt(B.R / PC, 2)}\ \mathrm{pc}\)`, tone: 'key' },
        { k: T(tx`shock speed \(\dot R=2R/5t\)`, tx`衝撃波の速さ \(\dot R=2R/5t\)`), v: tx`\(${fmt(B.vs / 1000, 0)}\ \mathrm{km/s}\)` },
        { k: T('temperature behind the shock', '衝撃波の後ろの温度'), v: tx`\(${fmt(B.Ts / 1e6, 3)}\times10^{6}\ \mathrm{K}\)` },
        { k: T('mass swept up', '掃き集めた質量'), v: tx`\(${fmt(B.msw / MSUN, 3)}\ M_\odot\)` },
        { k: T(tx`similarity constant \(\xi_0\)`, tx`相似定数 \(\xi_0\)`), v: fmt(Sd.xi0, 4) },
      ], B.msw / MSUN < 5
        ? T('At this age the swept-up mass is still comparable to the few solar masses of ejecta, so the remnant is closer to free expansion than to the Sedov solution, which assumes the explosion debris weighs nothing.', 'この年齢では、掃き集めた質量がまだ数太陽質量の放出物と同程度なので、残骸はセドフ解よりも自由膨張に近い状態です。セドフ解は、爆発の破片の質量を無視しています。')
        : B.Ts < 5e5
          ? T('The gas behind the shock has cooled below about half a million kelvin, where it radiates its energy quickly: the remnant is leaving the Sedov phase and becoming a cold, dense, snowplowing shell.', '衝撃波の後ろのガスは約 50 万 K より冷えていて、そこではエネルギーを速やかに放射します。残骸はセドフ段階を抜け、冷たく密な、雪かきのように進む殻になりつつあります。')
          : T('The swept-up gas now far outweighs the ejecta and is still too hot to radiate its energy away: the blast is in its Sedov–Taylor phase, and its size depends only on the energy, the density and the age.', '掃き集めたガスは放出物よりはるかに重く、しかもエネルギーを放射で失うにはまだ熱すぎます。爆風はセドフ・テイラー段階にあり、その大きさはエネルギー、密度、年齢だけで決まります。'));
    },
  };
})();
