'use strict';
(() => {
  const L = window.Lab, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * 1. Neutron freeze-out: X_n obeys dX/dt = l_pn (1 - X) - l_np X with the weak rates of Bernstein, Brown and Feinberg,
   *    l_np = (255 / tau_n) (12 + 6q + q^2) / q^5, l_pn = l_np e^-q, q = Q/T, in a radiation era with g* = 5.5 + 7/4 N_nu,
   *    integrated implicitly in q. Afterwards free decay e^(-t/tau_n) with t = 1/2H for g* = 2 + 7/4 N_nu (4/11)^(4/3).
   *    Helium forms at the deuterium bottleneck: Saha equilibrium X_D / (X_n X_p) = 16.3 eta (T/m_N)^(3/2) e^(B/T) reaching 0.01.
   * 2. Hydrogen recombination in flat LCDM: Saha against Peebles' three-level atom with the case-B coefficient of Pequignot
   *    et al. (times 1.14 as in RECFAST), the two-photon rate 8.2246 s^-1 and Lyman-alpha escape, integrated implicitly in z.
   *    Optical depth to Thomson scattering and the visibility function g = e^-tau dtau/dz.
   * 3. Geometry of the last-scattering surface: comoving sound horizon r_s = int c_s dt/a with c_s = c / sqrt(3(1 + R)),
   *    R = 3 rho_b / 4 rho_gamma, and comoving angular diameter distance D_M with curvature; theta* = r_s / D_M, l_A = pi / theta*.
   *    Planck spectrum of the background today.
   */
  // ---- 1. BBN
  const QNP = 1.29333, MPL = 1.22091e22, HBAR_MEV = 6.58212e-22, MNUC = 938.92, BD = 2.22457, Z3 = 1.2020569;
  const gHi = (nu) => 5.5 + 1.75 * nu, gLo = (nu) => 2 + 1.75 * nu * Math.pow(4 / 11, 4 / 3);
  const hubbleMeV = (T, g) => (1.66 * Math.sqrt(g) * T * T) / MPL / HBAR_MEV;   // s^-1
  const timeLate = (T, nu) => 1 / (2 * hubbleMeV(T, gLo(nu)));                   // s
  const lambdaNP = (T, tau) => { const q = QNP / T; return ((255 / tau) * (12 + 6 * q + q * q)) / q ** 5; };
  const SAHA_D = 1.5 * Math.pow(4 * PI, 1.5) * ((2 * Z3) / (PI * PI));   // 16.3
  const KNUC = 0.01;
  function tNuc(eta) {
    const g = (T) => Math.log((SAHA_D * eta) / KNUC) + 1.5 * Math.log(T / MNUC) + BD / T;
    let a = 0.02, b = 0.4;
    for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (g(m) > 0) a = m; else b = m; }
    return (a + b) / 2;
  }
  const bbnCache = new Map();
  function bbn(tau, nu, eta) {
    const key = [tau, nu, eta].map((x) => x.toPrecision(6)).join(':');
    if (bbnCache.has(key)) return bbnCache.get(key);
    const HQ = hubbleMeV(QNP, gHi(nu)), N = 2400, q0 = 0.1, q1 = 70, f = Math.pow(q1 / q0, 1 / N);
    let q = q0, X = 1 / (1 + Math.exp(q));
    const curve = [{ T: QNP / q, X, Xeq: X }];
    for (let i = 0; i < N; i++) {
      const qn = q * f, h = qn - q, a = qn / HQ, lnp = lambdaNP(QNP / qn, tau), lpn = lnp * Math.exp(-qn);
      X = (X + h * a * lpn) / (1 + h * a * (lpn + lnp));
      q = qn;
      curve.push({ T: QNP / q, X, Xeq: 1 / (1 + Math.exp(q)) });
    }
    const Xf = curve[curve.length - 1].X;
    for (const p of curve) { p.t = timeLate(p.T, nu); p.Xd = p.X * Math.exp(-p.t / tau); }
    let Tf = QNP; for (const p of curve) { if (lambdaNP(p.T, tau) * (1 + Math.exp(-QNP / p.T)) < hubbleMeV(p.T, gHi(nu))) { Tf = p.T; break; } }
    const Tn = tNuc(eta), tn = timeLate(Tn, nu), Xn = Xf * Math.exp(-tn / tau);
    const out = { curve, Xf, Tf, Tn, tn, Xn, Y: 2 * Xn };
    bbnCache.set(key, out); if (bbnCache.size > 30) bbnCache.delete(bbnCache.keys().next().value);
    return out;
  }

  // ---- 2. recombination (cgs)
  const KB = 8.617333e-5, T0 = 2.7255, YP = 0.245, H100 = 3.24078e-18, H_LITTLE = 0.674, OMH2 = 0.143, ORH2 = 4.184e-5;
  const SIGT = 6.6524587e-25, CL = 2.99792458e10, LYA = 1.21567e-5, L2S = 8.2245809, E0 = 13.605693;
  const nH0 = (ombh2) => ((1 - YP) * ombh2 * 1.87847e-29) / 1.6735575e-24;   // cm^-3 today
  const hubbleZ = (z, h = H_LITTLE, omk = 0) => { const a = 1 + z, Om = OMH2 / (h * h), Or = ORH2 / (h * h), Ol = 1 - Om - Or - omk; return H100 * h * Math.sqrt(Om * a ** 3 + Or * a ** 4 + omk * a * a + Ol); };
  const alphaB = (TK) => { const t = TK / 1e4; return (1.14 * 1e-13 * 4.309 * Math.pow(t, -0.6166)) / (1 + 0.6703 * Math.pow(t, 0.53)); };
  const thermal = (TK) => 2.4146830e15 * Math.pow(TK, 1.5);   // (2 pi m_e k T / h^2)^(3/2), cm^-3
  function sahaX(z, ombh2) {
    const TK = T0 * (1 + z), n = nH0(ombh2) * (1 + z) ** 3, s = (thermal(TK) * Math.exp(-E0 / (KB * TK))) / n;
    return s > 1e8 ? 1 - 1 / s : (-s + Math.sqrt(s * s + 4 * s)) / 2;
  }
  const recCache = new Map();
  function recombination(ombh2) {
    const key = ombh2.toFixed(5);
    if (recCache.has(key)) return recCache.get(key);
    const zs = [], xs = [], ss = [];
    let z = 1800, x = sahaX(z, ombh2);
    const rate = (zz, xx) => {
      const TK = T0 * (1 + zz), n = nH0(ombh2) * (1 + zz) ** 3, aB = alphaB(TK), bB = aB * thermal(TK) * Math.exp(-E0 / (4 * KB * TK));
      const H = hubbleZ(zz), la = (8 * PI * H) / (LYA ** 3 * n * Math.max(1e-12, 1 - xx)), Cr = (L2S + la) / (L2S + la + bB);
      return (Cr * (bB * (1 - xx) * Math.exp((-3 * E0) / (4 * KB * TK)) - n * aB * xx * xx)) / ((1 + zz) * H);   // dx/dz times -1
    };
    const dz = 0.5;
    while (z > 0) {
      const zn = Math.max(0, z - dz), h = z - zn;
      let y = x;
      for (let it = 0; it < 30; it++) {   // implicit step: y = x + h * rate(zn, y)
        const F = y - x - h * rate(zn, y), e = 1e-7, dF = 1 - (h * (rate(zn, y + e) - rate(zn, y - e))) / (2 * e), yn = clamp(y - F / dF, 1e-6, 1);
        if (Math.abs(yn - y) < 1e-12) { y = yn; break; }
        y = yn;
      }
      x = y; z = zn;
      zs.push(z); xs.push(x); ss.push(sahaX(z, ombh2));
    }
    zs.reverse(); xs.reverse(); ss.reverse();   // ascending z
    const tau = [0];
    for (let i = 1; i < zs.length; i++) {
      const f = (k) => (xs[k] * nH0(ombh2) * (1 + zs[k]) ** 3 * SIGT * CL) / ((1 + zs[k]) * hubbleZ(zs[k]));
      tau.push(tau[i - 1] + 0.5 * (f(i) + f(i - 1)) * (zs[i] - zs[i - 1]));
    }
    const g = zs.map((zz, i) => Math.exp(-tau[i]) * ((xs[i] * nH0(ombh2) * (1 + zz) ** 3 * SIGT * CL) / ((1 + zz) * hubbleZ(zz))));
    let ip = 0; g.forEach((v, i) => { if (v > g[ip]) ip = i; });
    const half = (arr) => { for (let i = arr.length - 1; i > 0; i--) if (arr[i] >= 0.5 && arr[i - 1] < 0.5) return zs[i - 1] + ((0.5 - arr[i - 1]) / (arr[i] - arr[i - 1])) * (zs[i] - zs[i - 1]); return NaN; };
    const out = { zs, xs, ss, tau, g, zStar: zs[ip], gMax: g[ip], zHalf: half(xs), zHalfSaha: half(ss), xRes: xs[Math.round(200 / dz)] };
    recCache.set(key, out); if (recCache.size > 12) recCache.delete(recCache.keys().next().value);
    return out;
  }
  const atZ = (R, z, arr) => { const i = clamp(Math.round(z / 0.5), 0, R.zs.length - 1); return R[arr][i]; };

  // ---- 3. sound horizon and angular scale (Mpc)
  const CKMS = 299792.458, ZSTAR = 1090;
  const baryonR = (z, ombh2) => (3 * ombh2) / (4 * 2.473e-5 * (1 + z));
  function soundHorizon(ombh2, zs = ZSTAR) {   // integrate in ln a from a = 1e-8 to a*
    const h = H_LITTLE, a1 = 1 / (1 + zs), n = 4000; let s = 0;
    for (let i = 0; i < n; i++) {
      const la = Math.log(1e-8) + ((i + 0.5) * (Math.log(a1) - Math.log(1e-8))) / n, a = Math.exp(la), z = 1 / a - 1;
      const cs = CKMS / Math.sqrt(3 * (1 + baryonR(z, ombh2))), Hk = 100 * h * Math.sqrt((OMH2 / (h * h)) * a ** -3 + (ORH2 / (h * h)) * a ** -4 + (1 - OMH2 / (h * h)));
      s += (cs / (a * Hk)) * ((Math.log(a1) - Math.log(1e-8)) / n);
    }
    return s;
  }
  function distanceM(omk, zs = ZSTAR) {
    const h = H_LITTLE, n = 4000, DH = CKMS / (100 * h); let chi = 0;
    for (let i = 0; i < n; i++) { const z = ((i + 0.5) * zs) / n; chi += ((CKMS / (hubbleZ(z, h, omk) / H100 / 1)) * zs) / n; }
    chi /= 100;   // hubbleZ / H100 is in units of 100 km/s/Mpc
    const k = Math.sqrt(Math.abs(omk));
    if (Math.abs(omk) < 1e-9) return chi;
    return omk > 0 ? (DH / k) * Math.sinh((k * chi) / DH) : (DH / k) * Math.sin((k * chi) / DH);
  }
  const PHI1 = 0.267;   // phase shift of the first peak (Doran and Lilley 2002)
  function geometry(omk, ombh2) { const rs = soundHorizon(ombh2), DM = distanceM(omk), th = rs / DM; return { rs, DM, th, lA: PI / th, l1: (PI / th) * (1 - PHI1) }; }
  const HPL = 6.62607015e-34, KBJ = 1.380649e-23, CSI = 299792458;
  const planck = (nuGHz, T = T0) => { const nu = nuGHz * 1e9; return (((2 * HPL * nu ** 3) / CSI ** 2) / Math.expm1((HPL * nu) / (KBJ * T))) * 1e20; };   // MJy/sr
  const wienGHz = (T = T0) => (2.821439 * KBJ * T) / HPL / 1e9;

  const M = { QNP, gHi, gLo, hubbleMeV, timeLate, lambdaNP, tNuc, bbn, SAHA_D, sahaX, recombination, atZ, nH0, hubbleZ, alphaB, baryonR, soundHorizon, distanceM, geometry, planck, wienGHz, T0, ZSTAR, PHI1 };
  (window.LabModels = window.LabModels || {})['early-universe'] = M;
  if (!L.fig) return; // model-only load (checks)
  const T = L.T, fmt = L.fmt;
  const sci = (v, d = 2) => { const e = Math.floor(Math.log10(Math.abs(v))), m = v / 10 ** e; return e >= -1 && e <= 3 ? fmt(Number(v.toPrecision(d + 1)), Math.max(0, d - e)) : tx`${fmt(m, d)}\times10^{${e}}`; };

  /* ================= 1. Big Bang nucleosynthesis: neutron freeze-out ================= */
  const XT = [-1, 1.6];   // -log10(T / MeV): 10 MeV on the left, 0.025 MeV on the right
  const TTICK = [[-1, '10'], [-0.5, '3'], [0, '1'], [0.5, '0.3'], [1, '0.1'], [1.5, '0.03']];
  D['eu-bbn'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const tau = v.tau, nu = v.nu, eta = 10 ** v.leta, B = bbn(tau, nu, eta);
      const lx = (T) => -Math.log10(T), cur = clamp(-v.lt, XT[0], XT[1]);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Neutron fraction \(X_n\) as the universe cools. While the weak rates are fast it tracks equilibrium \(1/(1+e^{Q/T})\) (teal, dashed); below freeze-out it lags, then decays freely (blue) until deuterium survives and every neutron is locked into helium. Drag the gold cursor or press Play.`, tx`宇宙が冷えるにつれての中性子の割合 \(X_n\) です。弱い相互作用の反応率が速いうちは平衡値 \(1/(1+e^{Q/T})\)（青緑の破線）に従い、凍結の後は取り残され、重水素が生き残れるようになるまで自由に崩壊し（青）、すべての中性子がヘリウムに閉じ込められます。金色のカーソルをドラッグするか、Play を押してください。`));
      const f = L.fig(c1, { x: XT, y: [0, 0.55], aspect: 0.74, maxH: 420, xlabel: T(tx`temperature \(T\) (MeV)`, tx`温度 \(T\)（MeV）`), ylabel: T(tx`neutron fraction \(X_n\)`, tx`中性子の割合 \(X_n\)`), ticksX: TTICK });
      const cv = B.curve.filter((p) => lx(p.T) >= XT[0] && lx(p.T) <= XT[1]);
      f.line(cv.map((p) => [lx(p.T), p.Xeq]), { c: 'c3', w: 1.6, dash: '6 4' });
      f.line(cv.map((p) => [lx(p.T), p.X]), { c: 'c2', w: 1.4, dash: '3 3' });
      const live = cv.filter((p) => p.T >= B.Tn);
      f.line(live.map((p) => [lx(p.T), p.Xd]), { c: 'c1', w: 3 });
      f.vline(lx(B.Tf), { c: 'muted', w: 1.1, dash: '2 4', layer: 'under' });
      f.text(lx(B.Tf), 0, T('freeze-out', '凍結'), { c: 'muted', small: true, anchor: 'start', dx: 4, dy: -6, layer: 'main' });
      f.vline(lx(B.Tn), { c: 'c4', w: 1.4, dash: '5 4', layer: 'under' });
      f.text(lx(B.Tn), 0.55, T('deuterium bottleneck', '重水素のボトルネック'), { c: 'c4', small: true, anchor: 'end', dx: -4, dy: 14, layer: 'main' });
      f.dot(lx(B.Tn), B.Xn, { c: 'c4', r: 5, layer: 'main' });
      f.text(lx(B.Tn), B.Xn, tx`\(Y_p=${fmt(B.Y, 3)}\)`, { c: 'c4', small: true, anchor: 'end', dx: -8, dy: 16, layer: 'main' });
      L.h('p', 'lab-cap', c2, T(tx`Why it freezes: the rate \(\Gamma_{np}\) that turns neutrons into protons (orange) falls as \(T^5\), the expansion rate \(H\) (teal) only as \(T^2\). Where they cross, the reactions stop keeping up. Below that only free decay, \(1/\tau_n\) (gray), changes \(X_n\).`, tx`凍結のしくみ：中性子を陽子に変える反応率 \(\Gamma_{np}\)（橙）は \(T^5\) で、膨張率 \(H\)（青緑）は \(T^2\) でしか減りません。両者が交わるところで、反応は追いつけなくなります。それより下では、自由崩壊 \(1/\tau_n\)（灰）だけが \(X_n\) を変えます。`));
      const g = L.fig(c2, { x: XT, y: [-4.5, 5], aspect: 0.74, maxH: 420, xlabel: T(tx`temperature \(T\) (MeV)`, tx`温度 \(T\)（MeV）`), ylabel: tx`\(\log_{10}(\Gamma\cdot\mathrm s)\)`, ticksX: TTICK });
      const ts = L.sample(XT[0], XT[1], 200, (x) => x);
      g.line(ts.map(([x]) => [x, Math.log10(lambdaNP(10 ** -x, tau) * (1 + Math.exp(-QNP / 10 ** -x)))]).filter((p) => p[1] >= -4.5 && p[1] <= 4.2), { c: 'c2', w: 2.6 });
      g.line(ts.map(([x]) => [x, Math.log10(hubbleMeV(10 ** -x, gHi(nu)))]).filter((p) => p[1] >= -4.5 && p[1] <= 4.2), { c: 'c3', w: 2.6 });
      g.hline(Math.log10(1 / tau), { c: 'muted', w: 1.3, dash: '5 4' });
      g.vline(lx(B.Tf), { c: 'muted', w: 1.1, dash: '2 4', layer: 'under' });
      const at = (x) => { const T1 = 10 ** -x; let p = B.curve[0]; for (const q of B.curve) if (Math.abs(Math.log(q.T / T1)) < Math.abs(Math.log(p.T / T1))) p = q; return p; };
      const draw = (x) => {
        f.clear('over'); g.clear('over');
        const p = at(x), y = p.T >= B.Tn ? p.Xd : B.Xn;
        f.seg([x, 0], [x, 0.55], { c: 'hl', w: 1.3, dash: '4 3', layer: 'over' }); f.dot(x, y, { c: 'hl', r: 5, layer: 'over' });
        g.seg([x, -4.5], [x, 5], { c: 'hl', w: 1.3, dash: '4 3', layer: 'over' });
        return p;
      };
      const p = draw(cur);
      f.handle(cur, p.T >= B.Tn ? p.Xd : B.Xn, { c: 'hl', axis: 'x', bounds: [XT[0], XT[1], 0, 0.55], label: T('temperature', '温度'), onDrag: (x) => ctx.set('lt', clamp(-Math.round(x * 100) / 100, -1.6, 1)) });
      const bar = L.h('div', '', c1);
      ctx.state.anim = L.animator(bar, (dt, t) => { const x = Math.min(cur, XT[0] + t * 0.55); draw(x); return x < cur; }, { autoplay: false, once: true, initialT: 1e6, playLabel: T('Play: cool the universe', '再生：宇宙を冷やす') });
      const leg = L.h('div', '', ctx.host);
      L.legend(leg, [{ c: 'c1', label: T('neutron fraction, with decay', '中性子の割合（崩壊を含む）') }, { c: 'c3', dash: true, label: T('equilibrium', '平衡') }, { c: 'c2', dash: true, label: T('frozen value without decay', '崩壊がない場合の凍結値') }, { c: 'c4', kind: 'dot', label: T('helium forms', 'ヘリウムができる') }]);
      ctx.readout([
        { k: T(tx`at \(T=${fmt(p.T, 3)}\) MeV: time \(t\)`, tx`\(T=${fmt(p.T, 3)}\) MeV での時刻 \(t\)`), v: tx`\(${sci(p.t)}\) s`, tone: 'key' },
        { k: T(tx`neutron-to-proton ratio \(n/p\)`, tx`中性子と陽子の比 \(n/p\)`), v: tx`\(${fmt(p.T >= B.Tn ? p.Xd / (1 - p.Xd) : B.Xn / (1 - B.Xn), 3)}\)` },
        { k: T(tx`freeze-out \(T_f\); frozen \(X_n\)`, tx`凍結温度 \(T_f\)、凍結した \(X_n\)`), v: tx`\(${fmt(B.Tf, 2)}\) MeV; \(${fmt(B.Xf, 3)}\)` },
        { k: T(tx`bottleneck \(T_{\rm nuc}\), \(t_{\rm nuc}\)`, tx`ボトルネック \(T_{\rm nuc}\)、\(t_{\rm nuc}\)`), v: tx`\(${fmt(B.Tn, 3)}\) MeV, \(${fmt(B.tn, 0)}\) s` },
        { k: T(tx`helium mass fraction \(Y_p=2X_n\)`, tx`ヘリウムの質量比 \(Y_p=2X_n\)`), v: tx`\(${fmt(B.Y, 3)}\)`, tone: 'good' },
      ], T(tx`Observed in the most pristine galaxies: \(Y_p=0.245\pm0.003\). Full reaction-network codes give 0.247 at the measured \(\eta\); this two-step model runs about 0.01 low, but its trends with \(N_\nu\), \(\tau_n\) and \(\eta\) are the real ones.`, tx`最も始原的な銀河での観測値は \(Y_p=0.245\pm0.003\) です。完全な反応ネットワークの計算は測定された \(\eta\) で 0.247 を与えます。この 2 段階のモデルは約 0.01 低めですが、\(N_\nu\)、\(\tau_n\)、\(\eta\) への依存の傾向は本物です。`));
    },
  };

  /* ================= 2. Saha, Peebles and the last-scattering surface ================= */
  const ZX = [-1800, 0], ZTICK = [[-1800, '1800'], [-1500, '1500'], [-1200, '1200'], [-900, '900'], [-600, '600'], [-300, '300'], [0, '0']];
  D['eu-saha'] = {
    render(ctx, v) {
      const R = recombination(v.ombh2), z = v.z, xs = atZ(R, z, 'xs'), xsa = atZ(R, z, 'ss'), TK = T0 * (1 + z);
      const ne = xs * nH0(v.ombh2) * (1 + z) ** 3, mfp = 1 / (ne * 6.6524587e-25) / 3.0857e24;   // Mpc
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Fraction of free electrons \(x_e\) as the universe expands (redshift falling to the right, log scale). Saha equilibrium (orange, dashed) predicts a fast switch near \(z=${fmt(R.zHalfSaha, 0)}\); Peebles’ three-level atom (blue), which lets the Lyman-alpha photons and the slow two-photon decay set the pace, recombines later and leaves a frozen remnant. Drag the gold point.`, tx`宇宙が膨張するにつれての自由電子の割合 \(x_e\) です（赤方偏移は右に向かって小さくなり、縦軸は対数）。サハの平衡（橙の破線）は \(z=${fmt(R.zHalfSaha, 0)}\) 付近での急な切り替わりを予言します。ライマンα光子と遅い 2 光子崩壊が速さを決めるピーブルスの 3 準位原子（青）では、再結合が遅れ、凍結した残りが残ります。金色の点をドラッグしてください。`));
      const f = L.fig(c1, { x: ZX, y: [-4, 0.2], aspect: 0.74, maxH: 420, xlabel: T(tx`redshift \(z\)`, tx`赤方偏移 \(z\)`), ylabel: T(tx`\(\log_{10}x_e\)`, tx`\(\log_{10}x_e\)`), ticksX: ZTICK });
      const pick = (arr) => R.zs.map((zz, i) => [-zz, Math.log10(Math.max(1e-5, arr[i]))]).filter((p, i) => i % 4 === 0 && p[0] >= ZX[0]);
      f.line(pick(R.ss).filter((p) => p[1] >= -4), { c: 'c2', w: 2, dash: '6 4' });
      f.line(pick(R.xs), { c: 'c1', w: 3 });
      f.hline(Math.log10(0.5), { c: 'muted', w: 1, dash: '2 4', layer: 'under' });
      f.vline(-z, { c: 'hl', w: 1.2, dash: '4 3', layer: 'under' });
      f.dot(-z, Math.log10(Math.max(1e-4, xsa)), { c: 'c2', r: 4 });
      f.handle(-z, Math.log10(xs), { c: 'hl', axis: 'x', bounds: [-1800, -300, -4, 0.2], label: T('redshift', '赤方偏移'), onDrag: (x) => ctx.set('z', clamp(Math.round(-x / 5) * 5, 300, 1800)) });
      L.h('p', 'lab-cap', c2, T(tx`The visibility function \(g(z)=e^{-\tau}\,d\tau/dz\): the probability that a photon we see today last scattered at \(z\). Its peak is the last-scattering surface; its width is the surface’s thickness.`, tx`可視関数 \(g(z)=e^{-\tau}\,d\tau/dz\) は、今日見える光子が最後に散乱されたのが \(z\) である確率です。その山が最終散乱面で、幅がその面の厚さです。`));
      const g = L.fig(c2, { x: [-1500, -700], y: [0, 1.15], aspect: 0.74, maxH: 420, xlabel: T(tx`redshift \(z\)`, tx`赤方偏移 \(z\)`), ylabel: T('relative probability', '相対的な確率'), ticksX: [[-1500, '1500'], [-1300, '1300'], [-1100, '1100'], [-900, '900'], [-700, '700']], ticksY: [[0, '0'], [0.5, '0.5'], [1, '1']] });
      const gp = R.zs.map((zz, i) => [-zz, R.g[i] / R.gMax]).filter((p) => p[0] >= -1500 && p[0] <= -700);
      g.area(gp, { c: 'c1', base: 0, fo: 0.2 }); g.line(gp, { c: 'c1', w: 2.6 });
      g.vline(-R.zStar, { c: 'c4', w: 1.3, dash: '5 4', layer: 'under' });
      g.text(-R.zStar, 0.25, tx`\(z_*=${fmt(R.zStar, 0)}\)`, { c: 'c4', small: true, anchor: 'start', dx: 6, layer: 'main' });
      if (z >= 700 && z <= 1500) g.vline(-z, { c: 'hl', w: 1.2, dash: '4 3' });
      const leg = L.h('div', '', ctx.host);
      L.legend(leg, [{ c: 'c1', label: T('three-level atom (Peebles)', '3 準位原子（ピーブルス）') }, { c: 'c2', dash: true, label: T('Saha equilibrium', 'サハの平衡') }, { c: 'c4', dash: true, label: T('peak of last scattering', '最終散乱の山') }]);
      ctx.readout([
        { k: T(tx`temperature at \(z=${fmt(z, 0)}\)`, tx`\(z=${fmt(z, 0)}\) での温度`), v: tx`\(${fmt(TK, 0)}\) K, \(kT=${fmt(KB * TK, 3)}\) eV`, tone: 'key' },
        { k: T(tx`free electrons \(x_e\): three-level; Saha`, tx`自由電子 \(x_e\)：3 準位、サハ`), v: tx`\(${sci(xs, 2)}\); \(${xsa < 1e-12 ? '<10^{-12}' : sci(xsa, 2)}\)` },
        { k: T('photon mean free path (comoving)', '光子の平均自由行程（共動）'), v: tx`\(${sci(mfp * (1 + z), 2)}\) Mpc` },
        { k: T(tx`half recombined: Saha; three-level`, tx`半分が再結合：サハ、3 準位`), v: tx`\(z=${fmt(R.zHalfSaha, 0)}\); \(${fmt(R.zHalf, 0)}\)` },
        { k: T(tx`last scattering \(z_*\); frozen \(x_e\) at \(z=200\)`, tx`最終散乱 \(z_*\)、\(z=200\) で凍結した \(x_e\)`), v: tx`\(${fmt(R.zStar, 0)}\); \(${sci(R.xRes, 2)}\)`, tone: 'good' },
      ], T(tx`Hydrogen recombines at \(kT\approx0.3\) eV, not 13.6 eV, because there are about \(1/\eta\approx1.6\times10^9\) photons per baryon: the rare photons in the Wien tail above 13.6 eV keep re-ionizing it until the universe has cooled far below the binding energy.`, tx`水素が再結合するのは 13.6 eV ではなく \(kT\approx0.3\) eV です。バリオン 1 個あたり約 \(1/\eta\approx1.6\times10^9\) 個の光子があり、13.6 eV を超えるウィーン側の裾にある少数の光子が、宇宙が束縛エネルギーよりずっと冷えるまで水素を電離し続けるからです。`));
    },
  };

  /* ================= 3. The CMB: a blackbody and the angular size of the sound horizon (3D) ================= */
  const EXAG = 6, SKY = 2.6 / 13861;   // spot exaggeration; scene units per Mpc
  function skyWaves(rs) {   // a random field with power at the acoustic scales of a fluid with sound horizon rs (schematic amplitudes)
    let a = 97531; const r = () => ((a = (a * 1664525 + 1013904223) >>> 0) / 4294967296);
    const out = [], n = 150;
    while (out.length < n) {
      const k = (0.3 + 2.9 * r()) * (PI / (rs * EXAG)), th = k * rs * EXAG + PI * PHI1, w = (0.25 + Math.cos(th) ** 2) * Math.exp(-(((k * rs * EXAG) / 12) ** 2));
      if (r() > w / 1.25) continue;
      const u = 2 * r() - 1, ph = TAU * r(), s = Math.sqrt(1 - u * u);
      out.push([k * s * Math.cos(ph), k * s * Math.sin(ph), k * u, TAU * r()]);
    }
    return out;
  }
  const tempRGB = (t) => { const c = clamp(t, -1, 1), A = [38, 76, 196], W = [246, 244, 238], B = [214, 74, 32], P = c < 0 ? A : B, q = Math.abs(c); return [W[0] + (P[0] - W[0]) * q, W[1] + (P[1] - W[1]) * q, W[2] + (P[2] - W[2]) * q].map((x) => x / 255); };
  function omkForDM(target, ombh2) { let a = -0.1, b = 0.1; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (distanceM(m) < target) a = m; else b = m; } void ombh2; return (a + b) / 2; }
  const omkCurve = (() => { let c = null; return () => c || (c = L.sample(-0.1, 0.1, 41, (k) => k).map(([k]) => [k, distanceM(k)])); })();
  D['eu-cmb'] = {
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
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const G = geometry(v.omk, v.ombh2), Ol = 1 - OMH2 / (H_LITTLE * H_LITTLE) - v.omk;
      st.G = G;
      L.setText(st.cap1, T(tx`The last-scattering surface around us, a sphere of comoving radius \(D_M=${fmt(G.DM / 1000, 2)}\) Gpc, cut open to show the observer at its center. Its hot and cold spots are sound waves frozen at recombination, each about one sound horizon \(r_s=${fmt(G.rs, 1)}\) Mpc across. Drag the gold knob to move the surface. Spots are drawn ${EXAG} times larger than true and their pattern is schematic.`, tx`私たちを囲む最終散乱面で、共動半径 \(D_M=${fmt(G.DM / 1000, 2)}\) Gpc の球を切り開き、中心の観測者を見せています。熱い点と冷たい点は再結合のときに凍りついた音波で、それぞれおよそ音響地平線 \(r_s=${fmt(G.rs, 1)}\) Mpc の大きさです。金色のつまみをドラッグして面を動かしてください。点は実際の ${EXAG} 倍の大きさで描き、模様は模式的なものです。`));
      L.setText(st.cap2, T(tx`Position of the first acoustic peak, \(\ell_1\approx(1-\phi_1)\,\pi D_M/r_s\), against spatial curvature \(\Omega_k\) (open universes at right). Measured: \(\ell_1\approx220\) (band). Drag the gold point.`, tx`第 1 音響ピークの位置 \(\ell_1\approx(1-\phi_1)\,\pi D_M/r_s\) と空間曲率 \(\Omega_k\) の関係です（開いた宇宙は右）。測定値は \(\ell_1\approx220\)（帯）です。金色の点をドラッグしてください。`));
      L.setText(st.cap3, T(tx`The spectrum of the background today: a blackbody at \(T_0=2.7255\) K, peaking at \(${fmt(wienGHz(), 1)}\) GHz. The measured spectrum matches it to better than 50 parts per million.`, tx`今日の背景放射のスペクトル：\(T_0=2.7255\) K の黒体で、\(${fmt(wienGHz(), 1)}\) GHz に山があります。測定されたスペクトルは 50 ppm よりよい精度でこれに一致します。`));
      st.g1.replaceChildren(); st.g2.replaceChildren(); st.leg.replaceChildren();
      const oc = omkCurve(), rsNow = G.rs, l1 = (k) => (PI * k / rsNow) * (1 - PHI1);
      const f = L.fig(st.g1, { x: [-0.1, 0.1], y: [150, 300], aspect: 0.55, maxH: 260, xlabel: T(tx`curvature \(\Omega_k\)`, tx`曲率 \(\Omega_k\)`), ylabel: tx`\(\ell_1\)` });
      f.rect(-0.1, 218, 0.2, 4, { c: 'c4', fill: true, fo: 0.25, nostroke: true, layer: 'under' });
      f.line(oc.map(([k, dm]) => [k, l1(dm)]), { c: 'c1', w: 2.6 });
      f.vline(0, { c: 'muted', w: 1, dash: '2 4', layer: 'under' });
      f.handle(v.omk, G.l1, { c: 'hl', axis: 'x', bounds: [-0.1, 0.1, 150, 300], label: T('curvature', '曲率'), onDrag: (x) => ctx.set('omk', clamp(Math.round(x * 500) / 500, -0.1, 0.1)) });
      const g = L.fig(st.g2, { x: [0, 700], y: [0, 420], aspect: 0.5, maxH: 240, xlabel: T(tx`frequency \(\nu\) (GHz)`, tx`周波数 \(\nu\)（GHz）`), ylabel: T(tx`\(B_\nu\) (MJy/sr)`, tx`\(B_\nu\)（MJy/sr）`) });
      const bb = L.sample(2, 700, 240, (nu) => [nu, planck(nu)]);
      g.area(bb, { c: 'c2', base: 0, fo: 0.15 }); g.line(bb, { c: 'c2', w: 2.6 });
      g.dot(wienGHz(), planck(wienGHz()), { c: 'c2', r: 4.5 });
      L.legend(st.leg, [{ c: 'c1', label: T(tx`first-peak position \(\ell_1\)`, tx`第 1 ピークの位置 \(\ell_1\)`) }, { c: 'c4', kind: 'fill', label: T(tx`measured, \(\ell_1\approx220\)`, tx`測定値 \(\ell_1\approx220\)`) }, { c: 'c2', label: T(tx`Planck spectrum at \(T_0\)`, tx`\(T_0\) のプランクスペクトル`) }]);
      ctx.readout([
        { k: T(tx`sound horizon \(r_s\); distance \(D_M\)`, tx`音響地平線 \(r_s\)、距離 \(D_M\)`), v: tx`\(${fmt(G.rs, 1)}\) Mpc; \(${fmt(G.DM / 1000, 2)}\) Gpc`, tone: 'key' },
        { k: T(tx`angle \(\theta_*=r_s/D_M\)`, tx`角度 \(\theta_*=r_s/D_M\)`), v: tx`\(${fmt(G.th * 180 / PI, 3)}^\circ\), \(100\theta_*=${fmt(100 * G.th, 4)}\)` },
        { k: T(tx`acoustic scale \(\ell_A=\pi/\theta_*\); first peak \(\ell_1\)`, tx`音響スケール \(\ell_A=\pi/\theta_*\)、第 1 ピーク \(\ell_1\)`), v: tx`\(${fmt(G.lA, 0)}\); \(${fmt(G.l1, 0)}\)`, tone: Math.abs(G.l1 - 220) < 3 ? 'good' : 'warn' },
        { k: T(tx`baryon loading \(R_*=3\rho_b/4\rho_\gamma\); \(\Omega_\Lambda\)`, tx`バリオンの負荷 \(R_*=3\rho_b/4\rho_\gamma\)、\(\Omega_\Lambda\)`), v: tx`\(${fmt(baryonR(ZSTAR, v.ombh2), 3)}\); \(${fmt(Ol, 3)}\)` },
      ], Math.abs(v.omk) < 0.004
        ? T(tx`A flat universe puts the first peak where it is observed: this is how the CMB measures the geometry of space to better than a percent.`, tx`平坦な宇宙では第 1 ピークが観測される位置に来ます。CMB はこうして空間の幾何を 1 パーセントよりよい精度で測ります。`)
        : v.omk < 0
          ? T(tx`A closed universe focuses light: the surface looks nearer, the spots look larger, and the peaks move to lower \(\ell\).`, tx`閉じた宇宙は光を集束させるので、面は近く見え、点は大きく見え、ピークは小さな \(\ell\) に移ります。`)
          : T(tx`An open universe spreads light: the surface looks farther, the spots look smaller, and the peaks move to higher \(\ell\).`, tx`開いた宇宙は光を広げるので、面は遠く見え、点は小さく見え、ピークは大きな \(\ell\) に移ります。`));
      const KD = [0.5 * Math.cos(-1.15), 0.5 * Math.sin(-1.15), 0.86], kn = Math.hypot(...KD), kd = KD.map((x) => x / kn);
      const paint = (S) => {
        const Rsc = st.G.DM * SKY, key = st.G.DM.toFixed(1) + ':' + st.G.rs.toFixed(2);
        if (st.key !== key) {
          st.key = key;
          const W = skyWaves(st.G.rs), DM = st.G.DM, nn = Math.sqrt(2 / W.length);
          const field = (n) => { let s = 0; for (const w of W) s += Math.cos(DM * (w[0] * n[0] + w[1] * n[1] + w[2] * n[2]) + w[3]); return s * nn; };
          if (st.sky) { st.sky.parent?.remove(st.sky); st.sky.geometry.dispose(); }
          for (const m of st.rims || []) { m.parent?.remove(m); m.geometry.dispose(); }
          st.rims = [-12, 238].map((d) => S.tube(L.sample(0, PI, 64, (th) => [Rsc * Math.sin(th) * Math.cos((d * PI) / 180), Rsc * Math.sin(th) * Math.sin((d * PI) / 180), Rsc * Math.cos(th)]).map((q) => q), { r: 0.018, c: 'hl', glow: 0.3 }));
          st.sky = S.surface((th, ph) => [Rsc * Math.sin(th) * Math.cos(ph), Rsc * Math.sin(th) * Math.sin(ph), Rsc * Math.cos(th)], {
            u: [0, PI], v: [(-12 * PI) / 180, (238 * PI) / 180], nu: 130, nv: 260,
            colour: (th, ph) => { const n = [Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th)], c = tempRGB(field(n) / 1.6); return new S.THREE.Color(c[0], c[1], c[2]); },
            rough: 0.55, side: S.THREE.DoubleSide,
          });
        }
        st.knob.at(kd.map((x) => x * Rsc)); st.lK.set(kd.map((x, i) => x * Rsc * 1.06 + (i === 2 ? 0.3 : 0)), T('last-scattering surface', '最終散乱面'));
        S.invalidate();
      };
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.9, maxH: 480, camera: ctx.host.clientWidth < 600 ? [5.0, -11.6, 6.4] : [4.3, -10.0, 5.5], target: [0, 0, 0], fov: 34,
        label: T('3D: the last-scattering surface around the observer, with its hot and cold spots. Drag to rotate; drag the gold knob to change the distance.', '3D：観測者を囲む最終散乱面とその熱い点・冷たい点。ドラッグで回転、金色のつまみで距離を変えられます。'),
        init(S) {
          st.flat = false; st.key = null;
          S.space();
          S.sphere([0, 0, 0], 0.07, { c: 'c1', glow: 0.4 });
          S.label(T('you are here', '私たちはここ'), [0, 0, 0.25], { small: true });
          st.knob = S.handle([0, 0, 0], { c: 'hl', r: 0.1, facing: true, onDrag: (q) => {
            const along = clamp(q.x * kd[0] + q.y * kd[1] + q.z * kd[2], 1.9, 3.4), dm = along / SKY;
            const lo = omkCurve()[0][1], hi = omkCurve()[40][1];
            ctx.set('omk', clamp(Math.round(omkForDM(clamp(dm, lo, hi), v.ombh2) * 500) / 500, -0.1, 0.1));
            return kd.map((x) => x * st.G.DM * SKY);
          } });
          st.lK = S.label('', [0, 0, 0], { small: true, c: 'hl' });
          paint(S);
        },
        update(S) { paint(S); },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const W = skyWaves(st.G.rs), DM = st.G.DM, nn = Math.sqrt(2 / W.length);
          const q = L.fig(st.v3, { x: [-PI, PI], y: [-PI / 2, PI / 2], equal: true, axes: false, maxH: 320 });
          q.raster((x, y) => { const n = [Math.cos(y) * Math.cos(x), Math.cos(y) * Math.sin(x), Math.sin(y)]; let s = 0; for (const w of W) s += Math.cos(DM * (w[0] * n[0] + w[1] * n[1] + w[2] * n[2]) + w[3]); return tempRGB((s * nn) / 1.6).map((c) => Math.round(c * 255)); }, { res: 3, refine: false });
          q.text(0, -PI / 2, T('the whole sky, equirectangular map (schematic)', '全天の正距円筒図（模式図）'), { small: true, c: 'muted', dy: -6 });
        },
      });
    },
  };
})();
