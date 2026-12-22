'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const nf = (x, d) => (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d);

  /* ---------------- models (no DOM) ----------------
   * Constants: CODATA 2018 (h, e, c exact; m_e c^2 = 510998.95 eV). hc = 12398.4198 eV A, h/(m_e c) = 0.0242631 A.
   * Photoelectric effect, R. A. Millikan, Phys. Rev. 7, 355 (1916), sodium: slope of V_0 against nu 4.128e-15 V s
   *   (mean of 4.124 and 4.131), intercept nu_0 = 43.9e13 Hz (lambda_0 = 6800 A) after the 2.51 V contact correction,
   *   e = 4.774e-10 esu, h = 6.569e-27 erg s (quoted as 6.57e-27). Mercury lines used: 5461, 4339, 4047, 3650, 3125, 2535 A.
   *   Retarding curve: electrons with energies uniform on [0, K_max], emitted with a cosine law, so the fraction whose
   *   normal energy exceeds eV is 1 - x + x ln x, x = eV/K_max (a model of the emitter, not Millikan's curves).
   * Franck-Hertz, J. Franck and G. Hertz, Verh. Dtsch. Phys. Ges. 16, 457 and 512 (1914): current maxima 4.9 V apart in
   *   mercury vapor, and emission of the 2536 A line once the electrons pass 4.9 eV. Modern 6^1S_0 -> 6^3P_1: 4.886 eV,
   *   253.65 nm. Model: an electron loses 4.886 eV as soon as it reaches it; the energy at the grid has a Gaussian
   *   spread; it reaches the anode if what is left exceeds eU_r; envelope ~ E^(3/2) (space charge), arbitrary units.
   * Compton, A. H. Compton, Phys. Rev. 21, 483 (1923): Mo K-alpha 0.708 A on graphite, at 90 degrees the modified
   *   line at 0.730 A (shift 0.022 A measured, 0.024 A predicted); shift 0.0484 sin^2(theta/2) A. Gamma rays
   *   (0.022 A primary): 0.030, 0.043, 0.068 A at 45, 90, 135 degrees (Table I). Calcite spacing d = 3.029 A.
   */
  const H = 6.62607015e-34, QE = 1.602176634e-19, CL = 2.99792458e8, HC = 12398.4198, MEC2 = 510998.95, LC = HC / MEC2;
  const MIL = { slope: 4.128e-15, nu0: 43.9e13, eEsu: 4.774e-10, contact: 2.51, hCgs: 6.569e-27, lines: [5461, 4339, 4047, 3650, 3125, 2535] };
  const nuOf = (lamA) => CL / (lamA * 1e-10);
  const millikanV0 = (nu) => MIL.slope * (nu - MIL.nu0);
  const millikanH = () => (MIL.eEsu * MIL.slope) / 299.792458;          // erg s: e (esu) times slope (statvolt s)
  const collect = (V, Km) => { if (Km <= 0) return 0; const x = V / Km; if (x <= 0) return 1; if (x >= 1) return 0; return 1 - x + x * Math.log(x); };
  function lineFit(xs, ys) {
    const n = xs.length, mx = xs.reduce((s, x) => s + x, 0) / n, my = ys.reduce((s, y) => s + y, 0) / n;
    let sxy = 0, sxx = 0; xs.forEach((x, i) => { sxy += (x - mx) * (ys[i] - my); sxx += (x - mx) ** 2; });
    const b = sxy / sxx; return { b, a: my - b * mx };
  }
  const FH = { Ea: 4.886, lamNm: 253.65, sig: 0.2, published: 4.9 };
  function erf(x) {   // Abramowitz and Stegun 7.1.26, |error| < 1.5e-7
    const s = Math.sign(x), a = Math.abs(x), t = 1 / (1 + 0.3275911 * a);
    const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a);
    return s * y;
  }
  const Phi = (z) => 0.5 * (1 + erf(z / Math.SQRT2));
  // fraction of electrons arriving at the grid with mean energy E (eV) whose energy left after inelastic losses exceeds Ur
  function fhCollect(E, Ur, Ea = FH.Ea, sig = FH.sig) {
    if (Ur >= Ea) return 0;
    let P = 0; const nMax = Math.ceil((E + 6 * sig) / Ea) + 1;
    for (let n = 0; n <= nMax; n++) { const a = n * Ea + Ur, b = (n + 1) * Ea; P += Phi((b - E) / sig) - Phi((a - E) / sig); }
    return P;
  }
  const fhCurrent = (U, Ur, Uc, Ea = FH.Ea, sig = FH.sig) => { const E = U - Uc; return E > 0 ? (E / 30) ** 1.5 * fhCollect(E, Ur, Ea, sig) : 0; };
  function fhPeaks(Ur, Uc, Ea = FH.Ea, sig = FH.sig, Umax = 30) {
    const h = 0.005, out = []; let p = fhCurrent(0, Ur, Uc, Ea, sig), c = fhCurrent(h, Ur, Uc, Ea, sig);
    for (let U = 2 * h; U <= Umax + 1e-9; U += h) { const q = fhCurrent(U, Ur, Uc, Ea, sig); if (c > p && c >= q && c > 1e-4) out.push(U - h); p = c; c = q; }
    return out;
  }
  // the falls: points of steepest descent of the current (the maxima of a rising curve sit slightly before them)
  function fhFalls(Ur, Uc, Ea = FH.Ea, sig = FH.sig, Umax = 30) {
    const h = 0.005, out = [], d = (U) => (fhCurrent(U + h, Ur, Uc, Ea, sig) - fhCurrent(U - h, Ur, Uc, Ea, sig)) / (2 * h);
    let p = d(0), c = d(h);
    for (let U = 2 * h; U <= Umax + 1e-9; U += h) { const q = d(U); if (c < p && c <= q && c < -0.01) out.push(U - h); p = c; c = q; }
    return out;
  }
  // electron energy along the tube: collisions at x_n = n Ea / E (x = 1 at the grid), what is left at the grid
  const fhPath = (E, Ea = FH.Ea) => { const n = E > 0 ? Math.floor(E / Ea) : 0; return { n, xs: L.seq(n, (i) => ((i + 1) * Ea) / E), r: E - n * Ea }; };
  // Compton
  const shift = (th) => LC * (1 - Math.cos(th));
  function compton(lam0, th) {
    const lam1 = lam0 + shift(th), E0 = HC / lam0, E1 = HC / lam1, K = E0 - E1;
    const phi = Math.atan2(1, (1 + E0 / MEC2) * Math.tan(th / 2));     // electron recoil angle: cot(phi) = (1 + E0/mc^2) tan(theta/2)
    return { lam1, E0, E1, K, phi, dl: lam1 - lam0 };
  }
  const CAL_D = 3.029;   // calcite grating constant (A)
  const bragg = (lam) => Math.asin(clamp(lam / (2 * CAL_D), -1, 1));
  const formC = (s) => 4 * Math.exp(-10 * s * s) + 2 * Math.exp(-0.4 * s * s);    // carbon: valence + 1s, f(0) = 6 (a simple model)
  function spectrum(lam0, th) {
    const s = Math.sin(th / 2) / lam0, f = formC(s), wc = f * f, wi = 6 * (1 - (f / 6) ** 2);
    const si = 0.002, sd = (2 * lam0 * Math.sin(th / 2) * 0.8) / 137.036, sm = Math.hypot(si, sd), l1 = lam0 + shift(th);
    const g = (x, m, sg) => Math.exp(-0.5 * ((x - m) / sg) ** 2) / sg;
    const raw = (x) => wc * g(x, lam0, si) + wi * g(x, l1, sm);
    const peak = Math.max(raw(lam0), raw(l1));
    return { f: (x) => raw(x) / peak, wc, wi, sm, l1 };
  }
  const COMPTON = { lam0: 0.708, at90: 0.730, gamma0: 0.022, gamma: [[45, 0.030], [90, 0.043], [135, 0.068]] };
  const SOURCES = [{ lam: 1.542, el: ['copper', '銅'] }, { lam: 0.708, el: ['molybdenum', 'モリブデン'] }, { lam: 0.209, el: ['tungsten', 'タングステン'] }];
  const M = { H, QE, CL, HC, MEC2, LC, MIL, nuOf, millikanV0, millikanH, collect, lineFit, FH, erf, fhCollect, fhCurrent, fhPeaks, fhFalls, fhPath, shift, compton, bragg, CAL_D, formC, spectrum, COMPTON };
  (window.LabModels = window.LabModels || {})['landmark-experiments'] = M;

  /* ================= 1. the photoelectric effect: Millikan's line ================= */
  const NUA = 4, NUB = 12;   // where the reader's line is held, in 10^14 Hz
  D['le-photoelectric'] = {
    render(ctx, v) {
      const st = ctx.state, k = Math.round(clamp(v.line, 0, 5)), I0 = clamp(v.inten, 0.1, 1);
      if (st.ya === undefined) { st.ya = -0.5; st.yb = 2.0; }
      const lines = MIL.lines.map((l) => ({ l, nu: nuOf(l) / 1e14, V0: millikanV0(nuOf(l)) })), sel = lines[k];
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Photocurrent from a clean sodium surface against the retarding voltage \(V\), for the mercury line at ${sel.l} Å (blue) and the other five lines Millikan used (gray). Brighter light raises the current but leaves the cutoff \(V_0\) where it is.`, tx`清浄なナトリウム表面からの光電流を、阻止電圧 \(V\) に対して描いています。青は ${sel.l} Å の水銀線、灰色はミリカンが使ったほかの五本の線です。光を強くすると電流は増えますが、遮断電圧 \(V_0\) は動きません。`));
      const f = L.fig(c1, { x: [-1, 3.4], y: [0, 1.15], aspect: 0.72, maxH: 360, xlabel: T(tx`retarding voltage \(V\) (V)`, tx`阻止電圧 \(V\)（V）`), ylabel: T('photocurrent (relative)', '光電流（相対値）') });
      lines.forEach((Ln, i) => { if (i !== k) f.line(L.sample(-1, 3.4, 200, (V) => [V, 0.55 * collect(V, Ln.V0)]), { c: 'muted', w: 1.2, op: 0.75 }); });
      f.line(L.sample(-1, 3.4, 320, (V) => [V, I0 * collect(V, sel.V0)]), { c: 'c1', w: 2.8 });
      f.vline(sel.V0, { c: 'hl', dash: '4 3', w: 1.6 });
      const right = sel.V0 > 1.6;
      f.text(sel.V0, 0.92, tx`\(V_0=${nf(sel.V0, 3)}\) V`, { small: true, anchor: right ? 'end' : 'start', dx: right ? -6 : 6, layer: 'main' });
      L.h('p', 'lab-cap', c2, T(tx`Stopping voltage against frequency. The six points lie on the line Millikan published in 1916 (slope \(4.128\times10^{-15}\) V s, intercept \(43.9\times10^{13}\) Hz). Drag the two orange handles to fit your own line: its slope times \(e\) is Planck's constant.`, tx`周波数に対する遮断電圧です。六つの点は、ミリカンが 1916 年に発表した直線（傾き \(4.128\times10^{-15}\) V s、切片 \(43.9\times10^{13}\) Hz）の上にあります。二つのオレンジ色のハンドルをドラッグして自分の直線を当てはめてください。その傾きに \(e\) を掛けたものがプランク定数です。`));
      const g = L.fig(c2, { x: [0, 13], y: [-2.2, 3.6], aspect: 0.72, maxH: 360, xlabel: T(tx`frequency \(\nu\) (\(10^{14}\) Hz)`, tx`周波数 \(\nu\)（\(10^{14}\) Hz）`), ylabel: T(tx`stopping voltage \(V_0\) (V)`, tx`遮断電圧 \(V_0\)（V）`) });
      g.hline(0, { c: 'muted', w: 1 });
      if (v.fit) g.line([[0, millikanV0(0)], [13, millikanV0(13e14)]], { c: 'c3', w: 1.8, dash: '6 4' });
      const s = (st.yb - st.ya) / (NUB - NUA), y0 = st.ya - s * NUA, nu0r = s > 0 ? -y0 / s : NaN;
      g.line([[0, y0], [13, y0 + 13 * s]].map(([x, y]) => [x, clamp(y, -40, 40)]), { c: 'c2', w: 2.4 });
      if (nu0r > 0 && nu0r < 13) g.dot(nu0r, 0, { c: 'c2', r: 4, layer: 'main' });
      lines.forEach((Ln, i) => g.dot(Ln.nu, Ln.V0, { c: i === k ? 'hl' : 'c1', r: i === k ? 6.5 : 4.5, layer: 'main' }));
      const lim = [0, 13, -2.2, 3.6];
      g.handle(NUA, st.ya, { c: 'c2', axis: 'y', bounds: lim, label: T('your line, low end', '自分の直線の低い端'), onDrag: (x, y) => { st.ya = Math.round(y * 200) / 200; ctx.redraw(); } });
      g.handle(NUB, st.yb, { c: 'c2', axis: 'y', bounds: lim, label: T('your line, high end', '自分の直線の高い端'), onDrag: (x, y) => { st.yb = Math.round(y * 200) / 200; ctx.redraw(); } });
      L.legend(ctx.host, [{ c: 'c1', label: T('selected mercury line', '選んだ水銀線') }, { c: 'hl', kind: 'dot', label: tx`\(V_0\)` }, { c: 'c2', label: T('your fitted line', '自分で当てはめた直線') }, ...(v.fit ? [{ c: 'c3', dash: true, label: T("Millikan's line", 'ミリカンの直線') }] : [])]);
      const hYours = QE * s * 1e-14, rms = Math.sqrt(lines.reduce((a, Ln) => a + (Ln.V0 - (y0 + s * Ln.nu)) ** 2, 0) / lines.length);
      const good = Math.abs(hYours / H - 1) < 0.01;
      ctx.readout([
        { k: T(tx`line \(\lambda\), \(\nu\)`, tx`線 \(\lambda\)、\(\nu\)`), v: T(tx`\(${sel.l}\) Å, \(${nf(sel.nu, 3)}\times10^{14}\) Hz`, tx`\(${sel.l}\) Å、\(${nf(sel.nu, 3)}\times10^{14}\) Hz`) },
        { k: T(tx`stopping voltage \(V_0\)`, tx`遮断電圧 \(V_0\)`), v: tx`\(${nf(sel.V0, 3)}\) V`, tone: 'key' },
        { k: T(tx`your \(h=e\,\Delta V_0/\Delta\nu\)`, tx`あなたの \(h=e\,\Delta V_0/\Delta\nu\)`), v: tx`\(${nf(hYours * 1e34, 3)}\times10^{-34}\) J s (\(${nf((100 * hYours) / H, 1)}\%\))`, tone: good ? 'good' : 'warn' },
        { k: T(tx`your threshold \(\nu_0\), work function \(e\phi\)`, tx`あなたのしきい値 \(\nu_0\)、仕事関数 \(e\phi\)`), v: Number.isFinite(nu0r) ? tx`\(${nf(nu0r, 2)}\times10^{14}\) Hz${T(", ", "、")}\(${nf(-y0, 2)}\) eV` : '' },
        { k: T('rms distance of the points from your line', '点と自分の直線の距離の二乗平均平方根'), v: tx`\(${nf(rms * 1000, 0)}\) mV` },
      ], good
        ? T(tx`Within 1% of the modern \(h=6.626\times10^{-34}\) J s. Millikan's own slope gives \(6.613\times10^{-34}\) J s with today's \(e\), and \(6.57\times10^{-27}\) erg s with his.`, tx`現代の \(h=6.626\times10^{-34}\) J s との差は 1% 以内です。ミリカン自身の傾きは、現在の \(e\) で \(6.613\times10^{-34}\) J s、彼自身の \(e\) で \(6.57\times10^{-27}\) erg s になります。`)
        : T(tx`Einstein's equation predicts a straight line whose slope \(h/e\) is the same for every metal; only the intercept, the work function, belongs to sodium. Bring your line onto the points.`, tx`アインシュタインの式は、どの金属でも傾き \(h/e\) が同じ直線を予言します。金属ごとに違うのは切片、つまり仕事関数だけです。自分の直線を点に重ねてください。`));
    },
  };

  /* ================= 2. Franck and Hertz: the 4.9 eV step of mercury ================= */
  const fhCache = {};
  function fhCurve(Ur, Uc) {
    const key = `${Ur.toFixed(2)}|${Uc.toFixed(2)}`;
    return (fhCache[key] ||= { pts: L.sample(0, 30, 601, (U) => [U, fhCurrent(U, Ur, Uc)]), peaks: fhPeaks(Ur, Uc), falls: fhFalls(Ur, Uc) });
  }
  D['le-franck-hertz'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const U = clamp(v.U, 0, 30), Ur = clamp(v.Ur, 0, 3), Uc = clamp(v.Uc, 0, 3), Ea = FH.Ea, E = Math.max(0, U - Uc);
      const C = fhCurve(Ur, Uc), P = fhPath(E), ymax = Math.max(0.05, ...C.pts.map((p) => p[1])) * 1.15, Inow = fhCurrent(U, Ur, Uc);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Inside the tube: the kinetic energy of an electron on its way from the cathode K to the grid G, accelerated by \(U\) less the contact potential. Each time it reaches 4.89 eV it excites a mercury atom (gold) and starts again from rest. Between G and the anode A it must climb the retarding voltage \(U_r\).`, tx`管の中の様子です。陰極 K から格子 G へ向かう電子の運動エネルギーを示します。電子は \(U\) から接触電位を引いた電圧で加速されます。4.89 eV に達するたびに水銀原子を励起し（金色）、静止からやり直します。G と陽極 A の間では、阻止電圧 \(U_r\) を登らなければなりません。`));
      const f = L.fig(c1, { x: [-0.04, 1.3], y: [-0.4, 7], aspect: 0.72, maxH: 360, xlabel: T(tx`position \(x/d\) (cathode 0, grid 1)`, tx`位置 \(x/d\)（陰極 0、格子 1）`), ylabel: T('electron energy (eV)', '電子のエネルギー（eV）') });
      f.rect(1, -0.4, 0.25, 6.4, { c: 'c2', fill: 'c2', fo: 0.07, nostroke: true, layer: 'under' });
      f.seg([0, -0.4], [0, 6], { c: 'ink', w: 3 }); f.seg([1, -0.4], [1, 6], { c: 'ink', w: 1.4, dash: '3 3' }); f.seg([1.25, -0.4], [1.25, 6], { c: 'ink', w: 3 });
      [['K', 0, 'start', 5], ['G', 1, 'start', 5], ['A', 1.25, 'end', -5]].forEach(([s, x, a, dx]) => f.text(x, 3, s, { anchor: a, dx, small: true, layer: 'main' }));
      f.hline(Ea, { c: 'c3', dash: '5 4', w: 1.2 });
      f.text(0.03, Ea, tx`\(E_1=4.89\) eV`, { small: true, anchor: 'start', dy: -7, c: 'c3', layer: 'main' });
      let x0 = 0;
      P.xs.forEach((xi) => { f.line([[x0, 0], [xi, Ea]], { c: 'c1', w: 2.4 }); f.seg([xi, Ea], [xi, 0], { c: 'c1', w: 1, dash: '2 3' }); x0 = xi; });
      if (E > 0) f.line([[x0, 0], [1, P.r]], { c: 'c1', w: 2.4 });
      P.xs.forEach((xi) => f.dot(xi, Ea, { c: 'hl', r: 5, layer: 'main' }));
      const reach = E > 0 && P.r > Ur;
      if (E > 0) {
        if (reach) f.line([[1, P.r], [1.25, P.r - Ur]], { c: 'c3', w: 2.4 });
        else { const xs = 1 + (Ur > 0 ? (0.25 * P.r) / Ur : 0); f.line([[1, P.r], [xs, 0]], { c: 'c2', w: 2.4 }); if ((ctx.host.clientWidth || 900) > 700) f.text(1.125, Math.max(P.r, 0.3), T('turned back', '押し戻される'), { small: true, anchor: 'middle', dy: -8, c: 'c2', layer: 'main' }); }
      }
      L.h('p', 'lab-cap', c2, T(tx`Anode current against the accelerating voltage \(U\). Each fall marks the voltage at which electrons first lose 4.89 eV just before the grid and can no longer climb \(U_r\); the falls repeat every 4.89 V, as Franck and Hertz reported (4.9 V) in 1914. Press Play to sweep the voltage, or drag the gold point.`, tx`加速電圧 \(U\) に対する陽極電流です。電流が落ちるのは、電子が格子の直前で 4.89 eV を失いはじめて \(U_r\) を登れなくなる電圧です。落ち込みは 4.89 V ごとにくり返し、1914 年にフランクとヘルツが報告した値（4.9 V）と一致します。再生を押して電圧を掃引するか、金色の点をドラッグしてください。`));
      const g = L.fig(c2, { x: [0, 30], y: [0, ymax], aspect: 0.72, maxH: 360, xlabel: T(tx`accelerating voltage \(U\) (V)`, tx`加速電圧 \(U\)（V）`), ylabel: T('anode current (arbitrary units)', '陽極電流（任意単位）') });
      C.falls.forEach((u) => g.vline(u, { c: 'muted', w: 1, dash: '2 4' }));
      g.handle(U, Inow, { c: 'hl', axis: 'x', bounds: [0, 30, 0, ymax], label: T('accelerating voltage', '加速電圧'), onDrag: (x) => ctx.set('U', Math.round(x * 10) / 10) });
      ctx.state.anim = L.animator(ctx.host, (dt, t, lab) => {
        const Ut = Math.min(30, t * 6); g.clear('over');
        g.line(C.pts.filter((p) => p[0] <= Ut + 1e-9), { c: 'c1', w: 2.4, layer: 'over' });
        if (Ut < 30) g.dot(Ut, fhCurrent(Ut, Ur, Uc), { c: 'c1', r: 4, layer: 'over' });
        L.setText(lab, tx`\(U=${Ut.toFixed(1)}\) V`); return Ut < 30;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Sweep the voltage', '電圧を掃引する') });
      L.legend(ctx.host, [{ c: 'c1', label: T('electron energy; current', '電子のエネルギー、電流') }, { c: 'hl', kind: 'dot', label: T('inelastic collision, 4.89 eV lost', '非弾性衝突（4.89 eV を失う）') }, { c: 'c3', label: T('reaches the anode', '陽極に届く') }, { c: 'c2', label: T(tx`turned back by \(U_r\)`, tx`\(U_r\) で押し戻される`) }]);
      const F = C.falls, sp = F.length > 1 ? (F[F.length - 1] - F[0]) / (F.length - 1) : NaN;
      ctx.readout([
        { k: T(tx`energy at the grid \(e(U-U_c)\)`, tx`格子でのエネルギー \(e(U-U_c)\)`), v: tx`\(${nf(E, 2)}\) eV` },
        { k: T('inelastic collisions on the way', '途中の非弾性衝突'), v: String(P.n) },
        { k: T('energy left at the grid', '格子で残るエネルギー'), v: tx`\(${nf(E > 0 ? P.r : 0, 2)}\) eV`, tone: reach ? 'good' : 'warn' },
        { k: T('mean spacing of the falls', '落ち込みの平均間隔'), v: Number.isFinite(sp) ? tx`\(${nf(sp, 2)}\) V` : '', tone: 'key' },
        { k: T(tx`emitted line \(\lambda=hc/E_1\)`, tx`放出される線 \(\lambda=hc/E_1\)`), v: tx`\(${nf(HC / Ea / 10, 1)}\) nm` },
      ], T(tx`The atom takes energy only in a lump of 4.89 eV, so the current falls at regular steps, and the vapor glows in ultraviolet light of exactly \(hc/4.89\ \mathrm{eV}=253.7\) nm. This was the first direct evidence that atoms have discrete energy levels.`, tx`原子は 4.89 eV のかたまりでしかエネルギーを受け取らないので、電流は一定の間隔で落ち、蒸気はちょうど \(hc/4.89\ \mathrm{eV}=253.7\) nm の紫外線で光ります。これは原子がとびとびのエネルギー準位をもつことの、最初の直接の証拠でした。`));
    },
  };

  /* ================= 3. Compton scattering: the spectrometer on its arm (3D) ================= */
  const ZB = 0.55, RARM = 3.0, RCRY = 1.6;   // beam height, handle radius and crystal radius on the arm
  function buildCompton(S, st) {
    const TH = S.THREE;
    const lead = S.mat('#5f646b', { metal: 0.35, rough: 0.55, coat: 0.2 }), alu = S.mat('#c7ccd2', { metal: 0.95, rough: 0.26 }), brass = S.mat('#c9a45a', { metal: 0.9, rough: 0.3 });
    const mesh = (geo, mat, p, parent) => { const m = new TH.Mesh(geo, mat); m.position.set(...p); m.castShadow = true; m.receiveShadow = true; (parent || S.scene).add(m); return m; };
    // optical table
    mesh(new TH.BoxGeometry(6.9, 4.1, 0.1), S.mat('#9aa1a9', { rough: 0.6, coat: 0.25, metal: 0 }), [-0.4, 1.2, -0.05]);
    // the X-ray tube: a glass bulb with a cathode arm and a copper anode arm carrying the target, on two insulating posts
    const TX = -3.0;
    S.sphere([TX, 0, ZB], 0.3, { c: '#dfe9ee', glass: true, thickness: 0.03, ior: 1.5, rough: 0.05 });
    mesh(new TH.CylinderGeometry(0.075, 0.075, 0.55, 28), S.mat('#dfe9ee', { opacity: 0.45, rough: 0.08 }), [TX, -0.52, ZB]);
    mesh(new TH.CylinderGeometry(0.09, 0.09, 0.6, 28), S.mat('#dfe9ee', { opacity: 0.45, rough: 0.08 }), [TX, 0.55, ZB]);
    mesh(new TH.CylinderGeometry(0.045, 0.045, 0.85, 20), S.mat('#b87333', { metal: 0.95, rough: 0.28 }), [TX, 0.42, ZB]);
    mesh(new TH.CylinderGeometry(0.03, 0.03, 0.5, 16), S.mat('#8c9096', { metal: 0.9, rough: 0.3 }), [TX, -0.5, ZB]);
    for (const y of [-0.6, 0.62]) mesh(new TH.CylinderGeometry(0.05, 0.06, ZB - 0.05, 20).rotateX(PI / 2), S.mat('#e8e2d4', { rough: 0.5 }), [TX, y, (ZB - 0.05) / 2]);
    // two lead slits define the primary beam
    for (const x of [-2.2, -1.2]) {
      mesh(new TH.BoxGeometry(0.06, 0.55, ZB - 0.03), lead, [x, 0, (ZB - 0.03) / 2]);
      mesh(new TH.BoxGeometry(0.06, 0.55, 0.3), lead, [x, 0, ZB + 0.03 + 0.15]);
    }
    // the graphite scatterer on a stand over the pivot
    mesh(new TH.CylinderGeometry(0.2, 0.22, 0.06, 40).rotateX(PI / 2), alu, [0, 0, 0.03]);
    mesh(new TH.CylinderGeometry(0.04, 0.04, ZB - 0.18, 16).rotateX(PI / 2), alu, [0, 0, (ZB - 0.18) / 2 + 0.06]);
    mesh(new TH.BoxGeometry(0.2, 0.2, 0.34), S.mat('#2a2c30', { rough: 0.6, metal: 0.2, coat: 0.1 }), [0, 0, ZB]);
    // beam stop for the unscattered beam
    mesh(new TH.BoxGeometry(0.12, 0.3, 0.4), lead, [1.25, -0.02, 0.2 + 0.25]);
    S.tube([[TX + 0.05, 0, ZB], [-0.1, 0, ZB]], { r: 0.014, c: 'c1', glow: 0.9 });
    S.tube([[0.1, 0, ZB], [1.18, 0, ZB]], { r: 0.01, c: 'c1', glow: 0.5, opacity: 0.4 });
    // the arm: slits, the calcite crystal on its turntable, and the ionization chamber on a second arm at twice the Bragg angle
    const arm = new TH.Group(); S.scene.add(arm); st.arm = arm;
    mesh(new TH.BoxGeometry(RARM - 0.2, 0.09, 0.04), alu, [0.2 + (RARM - 0.2) / 2, 0, 0.1], arm);
    for (const x of [0.7, 1.1]) for (const s of [-1, 1]) mesh(new TH.BoxGeometry(0.04, 0.12, 0.46), lead, [x, s * 0.075, 0.12 + 0.23], arm);
    const scat = S.tube([[0.1, 0, ZB], [RCRY, 0, ZB]], { r: 0.012, c: 'c2', glow: 0.8, add: false }); arm.add(scat);
    const table = new TH.Group(); table.position.set(RCRY, 0, 0); arm.add(table);
    mesh(new TH.CylinderGeometry(0.15, 0.17, 0.3, 36).rotateX(PI / 2), brass, [0, 0, 0.27], table);
    const cry = new TH.Group(); table.add(cry); st.cry = cry;
    mesh(new TH.BoxGeometry(0.035, 0.3, 0.24), S.mat('#efe8d8', { rough: 0.1, coat: 0.9 }), [0, 0, ZB], cry);
    const chamArm = new TH.Group(); table.add(chamArm); st.chamArm = chamArm;
    mesh(new TH.BoxGeometry(0.9, 0.07, 0.035), alu, [0.45, 0, 0.13], chamArm);
    const cham = mesh(new TH.CylinderGeometry(0.11, 0.11, 0.5, 32).rotateZ(PI / 2), brass, [0.62, 0, ZB], chamArm);
    mesh(new TH.CylinderGeometry(0.035, 0.035, ZB - 0.15, 12).rotateX(PI / 2), alu, [0.62, 0, (ZB - 0.15) / 2 + 0.15], chamArm);
    mesh(new TH.CylinderGeometry(0.08, 0.08, 0.012, 28).rotateZ(PI / 2), S.mat('#1b1d21', { rough: 0.4 }), [0.365, 0, ZB], chamArm);
    const diff = S.tube([[0, 0, ZB], [0.36, 0, ZB]], { r: 0.012, c: 'c2', glow: 0.8, add: false }); chamArm.add(diff);
    cham.userData.noOcclude = true;
    // the angle on the table
    st.arc = S.polyline([[0.5, 0, 0.012], [0.5, 0.01, 0.012]], { c: 'hl' });
    st.labArc = S.label('', [0.6, 0.3, 0.05], { small: true });
    S.label(T('X-ray tube', 'X 線管'), [TX, 0, ZB + 0.42], { small: true, align: 'middle' });
    S.label(T('graphite', 'グラファイト'), [0, -0.3, 0.1], { small: true, align: 'middle', dy: 18 });
    st.labCry = S.label(T('calcite crystal', '方解石の結晶'), [RCRY, 0, ZB], { small: true, dx: 22, dy: 6 });
  }
  D['le-compton'] = {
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
      const th = clamp(v.th, 20, 150) * DEG, src = SOURCES[Math.round(clamp(v.src, 0, 2))], lam0 = src.lam, Cm = compton(lam0, th), sp = spectrum(lam0, th);
      const tb0 = bragg(lam0), tb1 = bragg(Cm.lam1);
      st.cur = { th, lam0, Cm, tb1 };
      L.setText(st.cap1, T(tx`Compton's apparatus, 1923: X-rays from the ${src.el[0]} anode pass two lead slits and strike a block of graphite. The arm carries slits, a calcite crystal and an ionization chamber, a Bragg spectrometer that measures the wavelength of the X-rays scattered through \(\theta\). Drag the gold knob at the end of the arm to change the angle.`, tx`1923 年のコンプトンの装置です。${src.el[1]}の陽極から出た X 線は二枚の鉛のスリットを通り、グラファイトのブロックに当たります。腕にはスリット、方解石の結晶、電離箱が載っていて、角度 \(\theta\) に散乱された X 線の波長を測るブラッグ分光器になっています。腕の先の金色のつまみをドラッグして角度を変えてください。`));
      L.setText(st.cap2, T(tx`The spectrum the chamber records: the unmodified line at \(\lambda_0\), scattered by electrons bound tightly enough that the whole atom recoils, and the modified line at \(\lambda'=\lambda_0+\Delta\lambda\), broadened by the motion of the electrons. Peak heights follow a simple model of carbon; the positions are exact.`, tx`電離箱が記録するスペクトルです。\(\lambda_0\) の変化しない線は、原子全体が反跳するほど強く束縛された電子による散乱で、\(\lambda'=\lambda_0+\Delta\lambda\) の変化した線は電子の運動によって広がっています。ピークの高さは炭素の簡単なモデルによるもので、位置は厳密です。`));
      L.setText(st.cap3, T(tx`The shift against angle, \(\Delta\lambda=(h/m_ec)(1-\cos\theta)\), with Compton's measurements: molybdenum X-rays at \(90^\circ\) (0.022 Å) and his gamma rays of 0.022 Å at 45°, 90° and 135° (Phys. Rev. 21, 483).`, tx`角度に対するずれ \(\Delta\lambda=(h/m_ec)(1-\cos\theta)\) と、コンプトンの測定値です。\(90^\circ\) でのモリブデンの X 線（0.022 Å）と、0.022 Å のガンマ線の 45°、90°、135° での値です（Phys. Rev. 21, 483）。`));
      // 2D: spectrum
      st.g2.replaceChildren();
      const xa = lam0 - 0.02, xb = lam0 + 0.07;
      const f = L.fig(st.g2, { x: [xa, xb], y: [0, 1.2], aspect: 0.55, maxH: 250, xlabel: T(tx`wavelength \(\lambda\) (Å)`, tx`波長 \(\lambda\)（Å）`), ylabel: T('intensity', '強度') });
      f.area(L.sample(xa, xb, 360, (x) => [x, Math.min(1.18, sp.f(x))]), { c: 'c2', fo: 0.18 });
      f.line(L.sample(xa, xb, 360, (x) => [x, Math.min(1.18, sp.f(x))]), { c: 'c2', w: 2.2 });
      f.vline(lam0, { c: 'c1', dash: '4 3', w: 1.4 }); f.vline(Cm.lam1, { c: 'hl', dash: '4 3', w: 1.4 });
      f.text(lam0, 1.12, tx`\(\lambda_0\)`, { small: true, anchor: 'end', dx: -4, c: 'c1', layer: 'main' });
      f.text(Cm.lam1, 1.12, tx`\(\lambda'\)`, { small: true, anchor: 'start', dx: 4, c: 'hl', layer: 'main' });
      // 2D: shift against angle
      st.g3.replaceChildren();
      const g = L.fig(st.g3, { x: [0, 180], y: [0, 0.055], aspect: 0.55, maxH: 250, xlabel: T(tx`scattering angle \(\theta\) (degrees)`, tx`散乱角 \(\theta\)（度）`), ylabel: T(tx`\(\Delta\lambda\) (Å)`, tx`\(\Delta\lambda\)（Å）`), ticksX: [[0, '0'], [45, '45'], [90, '90'], [135, '135'], [180, '180']] });
      g.line(L.sample(0, 180, 181, (d) => [d, shift(d * DEG)]), { c: 'c1', w: 2.2 });
      COMPTON.gamma.forEach(([d, l]) => g.dot(d, l - COMPTON.gamma0, { c: 'c4', r: 4.5, hollow: true, layer: 'main' }));
      g.dot(90, COMPTON.at90 - COMPTON.lam0, { c: 'c3', r: 5, layer: 'main' });
      g.handle(th / DEG, Cm.dl, { c: 'hl', axis: 'x', bounds: [20, 150, 0, 0.055], label: T('scattering angle', '散乱角'), onDrag: (x) => ctx.set('th', Math.round(x)) });
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', label: T('incident beam; theory', '入射ビーム、理論') }, { c: 'c2', label: T('scattered X-rays', '散乱 X 線') }, { c: 'c3', kind: 'dot', label: T('Compton 1923, Mo X-rays', 'コンプトン 1923、Mo の X 線') }, { c: 'c4', kind: 'dot', label: T('Compton 1923, gamma rays', 'コンプトン 1923、ガンマ線') }]);
      ctx.readout([
        { k: T(tx`\(\lambda_0\), \(\lambda'\)`, tx`\(\lambda_0\)、\(\lambda'\)`), v: tx`\(${nf(lam0, 3)}\) Å${T(", ", "、")}\(${nf(Cm.lam1, 4)}\) Å` },
        { k: T(tx`shift \(\Delta\lambda\)`, tx`ずれ \(\Delta\lambda\)`), v: tx`\(${nf(Cm.dl, 4)}\) Å`, tone: 'key' },
        { k: T(tx`photon energies \(E_0\), \(E'\)`, tx`光子のエネルギー \(E_0\)、\(E'\)`), v: tx`\(${nf(Cm.E0 / 1000, 2)}\)${T(", ", "、")}\(${nf(Cm.E1 / 1000, 2)}\) keV` },
        { k: T(tx`electron recoil energy, angle \(\phi\)`, tx`電子の反跳エネルギー、角度 \(\phi\)`), v: tx`\(${nf(Cm.K, 0)}\) eV${T(", ", "、")}\(${nf(Cm.phi / DEG, 1)}^\circ\)` },
        { k: T(tx`Bragg angles on calcite, \(\lambda_0\) and \(\lambda'\)`, tx`方解石でのブラッグ角（\(\lambda_0\) と \(\lambda'\)）`), v: tx`\(${nf(tb0 / DEG, 2)}^\circ\)${T(", ", "、")}\(${nf(tb1 / DEG, 2)}^\circ\)` },
      ], T(tx`The shift depends only on the angle, not on the wavelength: switch the anode and the gold point stays on the same curve. A wave scattered by a free charge would keep its wavelength; a photon that hands momentum to an electron cannot.`, tx`ずれは角度だけで決まり、波長にはよりません。陽極を替えても金色の点は同じ曲線の上にとどまります。自由な電荷に散乱される波なら波長は変わりませんが、電子に運動量を渡す光子はそうはいきません。`));
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.8, maxH: 520, camera: (ctx.host.clientWidth || 900) < 560 ? [-0.4, -4.6, 9.3] : [-0.4, -3.9, 7.9], target: [-0.4, 0.9, 0.2], fov: 36,
        label: T('3D model of Compton’s X-ray spectrometer. Drag to rotate; drag the gold knob to swing the spectrometer arm.', 'コンプトンの X 線分光器の 3D モデル。ドラッグで回転、金色のつまみをドラッグすると分光器の腕が回ります。'),
        init(S) {
          st.flat = false; st.S = S;
          buildCompton(S, st);
          st.hdl = S.handle([RARM, 0, 0.14], { c: 'hl', r: 0.13, plane: [[0, 0, 1], [0, 0, 0.14]], onDrag: (q) => {
            const d = clamp(Math.round(Math.atan2(q.y, q.x) / DEG), 20, 150);
            ctx.set('th', d);
            return [RARM * Math.cos(d * DEG), RARM * Math.sin(d * DEG), 0.14];
          } });
          S.fitStage?.();
        },
        update(S) {
          const cu = st.cur, a = cu.th;
          st.arm.rotation.z = a;
          st.cry.rotation.z = cu.tb1 - PI / 2;
          st.chamArm.rotation.z = 2 * cu.tb1;
          st.hdl.at([RARM * Math.cos(a), RARM * Math.sin(a), 0.14]);
          st.arc.update(L.seq(61, (i) => { const t = (a * i) / 60; return [0.48 * Math.cos(t), 0.48 * Math.sin(t), 0.012]; }));
          st.labArc.set([0.62 * Math.cos(a / 2), 0.62 * Math.sin(a / 2), 0.03], `${Math.round(a / DEG)}°`);
          st.labCry.set([RCRY * Math.cos(a), RCRY * Math.sin(a), ZB]);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const cu = st.cur, a = cu.th, f2 = L.fig(st.v3, { x: [-3.4, 3], y: [-1, 3], equal: true, axes: false, grid: false, maxH: 360 });
          f2.seg([-3, 0], [0, 0], { c: 'c1', w: 2.4 }); f2.seg([0, 0], [1.2, 0], { c: 'c1', w: 1, dash: '3 3' });
          f2.seg([0, 0], [RARM * Math.cos(a), RARM * Math.sin(a)], { c: 'c2', w: 2.4 });
          f2.line(L.seq(41, (i) => [0.6 * Math.cos((a * i) / 40), 0.6 * Math.sin((a * i) / 40)]), { c: 'hl', w: 1.6 });
          f2.rect(-0.12, -0.12, 0.24, 0.24, { c: 'ink', fill: 'ink', fo: 0.8 });
          f2.circle(-3, 0, 0.3, { c: 'muted', w: 1.4 });
          f2.text(0.75 * Math.cos(a / 2), 0.75 * Math.sin(a / 2), tx`\(\theta=${Math.round(a / DEG)}^\circ\)`, { small: true, anchor: 'start' });
          f2.text(-3, 0.45, T('X-ray tube', 'X 線管'), { small: true, anchor: 'middle' });
          f2.text(0, -0.45, T('graphite', 'グラファイト'), { small: true, anchor: 'middle' });
          L.setText(st.cap1, T(tx`Compton's apparatus seen from above: the primary beam from the X-ray tube, the graphite scatterer and the spectrometer arm at angle \(\theta\).`, tx`上から見たコンプトンの装置です。X 線管からの一次ビーム、グラファイトの散乱体、角度 \(\theta\) の分光器の腕を示します。`));
        },
      });
    },
  };
})();
