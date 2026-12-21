'use strict';
(() => {
  const L = window.Lab, T = L && L.T, fmt = L && L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---------------- models (no DOM) ----------------
   * Combustion gas: hydrogen-oxygen products treated as a perfect gas, gamma 1.2, molar mass 13 g/mol, chamber
   * temperature 3500 K. Quasi-one-dimensional isentropic nozzle flow (area-Mach relation), the thrust coefficient with
   * its pressure term, the 1976 US Standard Atmosphere to 86 km, the Prandtl-Meyer function and oblique-shock relation
   * for the plume, a Rao 80 percent bell contour; Tsiolkovsky with identical stages; turbopump power balances.
   */
  const G0 = 9.80665, RU = 8314.46;
  const GAS = { g: 1.2, Mw: 13.0, Tc: 3500 };
  GAS.R = RU / GAS.Mw;
  const Gam = (g) => Math.sqrt(g) * Math.pow(2 / (g + 1), (g + 1) / (2 * (g - 1)));
  const cstar = (g = GAS.g, R = GAS.R, Tc = GAS.Tc) => Math.sqrt(R * Tc) / Gam(g);
  const areaRatio = (M, g = GAS.g) => (1 / M) * Math.pow((2 / (g + 1)) * (1 + ((g - 1) / 2) * M * M), (g + 1) / (2 * (g - 1)));
  function machFromArea(ar, sup = true, g = GAS.g) {
    if (ar <= 1) return 1;
    let a = sup ? 1 : 1e-7, b = sup ? 80 : 1;
    for (let i = 0; i < 100; i++) { const m = 0.5 * (a + b), f = areaRatio(m, g) - ar; if ((f > 0) === sup) b = m; else a = m; }
    return 0.5 * (a + b);
  }
  const pRatio = (M, g = GAS.g) => Math.pow(1 + ((g - 1) / 2) * M * M, -g / (g - 1));           // p / p_c
  const tRatio = (M, g = GAS.g) => 1 / (1 + ((g - 1) / 2) * M * M);                              // T / T_c
  const machFromP = (pr, g = GAS.g) => Math.sqrt((2 / (g - 1)) * (Math.pow(pr, -(g - 1) / g) - 1));  // pr = p / p_c
  // momentum part of the thrust coefficient, and the full one with the pressure term
  const cfMom = (per, g = GAS.g) => Math.sqrt(((2 * g * g) / (g - 1)) * Math.pow(2 / (g + 1), (g + 1) / (g - 1)) * (1 - Math.pow(per, (g - 1) / g)));
  const cf = (eps, pc, pa, g = GAS.g) => { const pe = pc * pRatio(machFromArea(eps, true, g), g); return cfMom(pe / pc, g) + ((pe - pa) / pc) * eps; };
  // 1976 US Standard Atmosphere (geopotential altitude, m), pressure in Pa and temperature in K
  const ISA = [[0, 288.15, -0.0065, 101325], [11000, 216.65, 0, 22632.06], [20000, 216.65, 0.001, 5474.889], [32000, 228.65, 0.0028, 868.0187], [47000, 270.65, 0, 110.9063], [51000, 270.65, -0.0028, 66.93887], [71000, 214.65, -0.002, 3.956420]];
  function atm(h) {
    h = clamp(h, 0, 86000); let k = ISA.length - 1; while (k > 0 && h < ISA[k][0]) k--;
    const [h0, T0, lr, p0] = ISA[k], gM = (G0 * 0.0289644) / 8.31432, T = T0 + lr * (h - h0);
    return { T, p: lr === 0 ? p0 * Math.exp((-gM * (h - h0)) / T0) : p0 * Math.pow(T0 / T, gM / lr) };
  }
  // Prandtl-Meyer angle (rad)
  const nu = (M, g = GAS.g) => { if (M <= 1) return 0; const k = Math.sqrt((g + 1) / (g - 1)); return k * Math.atan(Math.sqrt((M * M - 1) / (k * k))) - Math.atan(Math.sqrt(M * M - 1)); };
  // oblique-shock wave angle for a given static pressure ratio p2/p1 > 1 at upstream Mach M
  const shockAngle = (M, p21, g = GAS.g) => Math.asin(clamp(Math.sqrt(1 + ((p21 - 1) * (g + 1)) / (2 * g)) / M, 0, 1));
  // nozzle exit angles of a Rao 80 percent bell, fitted to his charts
  const raoAngles = (eps) => ({ tn: (21 + 7 * Math.log10(eps)) * DEG, te: (14 - 3.5 * Math.log10(eps)) * DEG });
  const bellLength = (eps, rt = 1) => (0.8 * (Math.sqrt(eps) - 1) * rt) / Math.tan(15 * DEG);
  // wall contour [x, r] from the injector face to the exit, throat at x = 0
  function contour(eps, rt = 1, o = {}) {
    const Rc = (o.Rc ?? 1.75) * rt, Lc = (o.Lc ?? 3.0) * rt, Ru = 1.5 * rt, Rd = 0.382 * rt, tc = 30 * DEG, { tn, te } = raoAngles(eps);
    const up = [];
    for (let i = 0; i <= 12; i++) { const t = (tc * i) / 12; up.push([-Ru * Math.sin(t), rt + Ru * (1 - Math.cos(t))]); }
    const c0 = up[up.length - 1], xc = c0[0] - (Rc - c0[1]) / Math.tan(tc);
    const pts = [[-Lc, Rc], [Math.min(xc, -Lc * 0.4), Rc], ...up.reverse()];
    for (let i = 1; i <= 10; i++) { const t = (tn * i) / 10; pts.push([Rd * Math.sin(t), rt + Rd * (1 - Math.cos(t))]); }
    const N = pts[pts.length - 1], E = [bellLength(eps, rt), Math.sqrt(eps) * rt];
    const qx = (E[1] - N[1] + N[0] * Math.tan(tn) - E[0] * Math.tan(te)) / (Math.tan(tn) - Math.tan(te)), Q = [qx, N[1] + (qx - N[0]) * Math.tan(tn)];
    for (let i = 1; i <= 40; i++) { const s = i / 40, a = (1 - s) * (1 - s), b = 2 * s * (1 - s), c = s * s; pts.push([a * N[0] + b * Q[0] + c * E[0], a * N[1] + b * Q[1] + c * E[1]]); }
    return pts;
  }
  const radiusAt = (pts, x) => { if (x <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const t = (x - pts[i - 1][0]) / Math.max(1e-12, pts[i][0] - pts[i - 1][0]); return lerp(pts[i - 1][1], pts[i][1], t); } return pts[pts.length - 1][1]; };
  // the whole nozzle operating point: pc in Pa, alt in m, throat radius in m
  function nozzle(eps, pc, alt, rt = 0.131) {
    const g = GAS.g, pa = atm(alt).p, Me = machFromArea(eps, true, g), pe = pc * pRatio(Me, g), At = PI * rt * rt;
    const cs = cstar(), Cf = cfMom(pe / pc, g) + ((pe - pa) / pc) * eps, F = Cf * pc * At, mdot = (pc * At) / cs, Isp = (cs * Cf) / G0;
    const Ve = Math.sqrt(((2 * g) / (g - 1)) * GAS.R * GAS.Tc * (1 - Math.pow(pe / pc, (g - 1) / g)));
    const ratio = pe / Math.max(pa, 1e-9), sep = pe < 0.4 * pa;
    // the fully expanded jet and its first shock cell
    const Mj = machFromP(Math.min(0.999, Math.max(pa, 1e-3) / pc), g), rj = Math.sqrt(areaRatio(Mj, g)) * rt, re = Math.sqrt(eps) * rt;
    let x1, mode;
    if (pa < 1e-3 * pe || rj > 3 * re) { mode = 'fan'; x1 = Infinity; }
    else if (pe < pa) { mode = 'over'; x1 = re / Math.tan(shockAngle(Me, pa / pe, g)); }
    else { mode = 'under'; x1 = 1.306 * rj * Math.sqrt(Mj * Mj - 1); }
    const fan = nu(Mj, g) - nu(Me, g) + raoAngles(eps).te;
    return { eps, pc, pa, alt, Me, pe, Cf, F, mdot, Isp, Ve, cs, ratio, sep, Mj, rj, re, rt, x1, mode, fan, regime: Math.abs(Math.log(ratio)) < 0.1 ? 'ideal' : ratio < 1 ? 'over' : 'under' };
  }
  // the optimum expansion ratio for given chamber and ambient pressures (pe = pa)
  const epsOpt = (pc, pa, g = GAS.g) => areaRatio(machFromP(pa / pc, g), g);

  /* staging: identical stages, structural fraction s = m_struct / (m_struct + m_prop), overall payload ratio pi = m_pay / m0 */
  const dvSingle = (c, s, pi) => c * Math.log(1 / (s + (1 - s) * pi));
  const dvStages = (c, s, pi, N) => { const lam = Math.pow(pi, 1 / N); return N * c * Math.log(1 / (s + (1 - s) * lam)); };
  const dvInfinite = (c, s, pi) => c * (1 - s) * Math.log(1 / pi);
  // two stages with an arbitrary split: lam1 lam2 = pi
  const dvTwoSplit = (c, s, pi, lam1) => { const lam2 = pi / lam1; return c * (Math.log(1 / (s + (1 - s) * lam1)) + Math.log(1 / (s + (1 - s) * lam2))); };
  // velocity history of an N-stage vehicle against the fraction of all propellant burned (gravity and drag free)
  function burn(c, s, pi, N, n = 60) {
    const lam = Math.pow(pi, 1 / N), out = []; let m0 = 1, v = 0, burned = 0, mTot = 1;
    const totalProp = (() => { let mm = 1, tp = 0; for (let k = 0; k < N; k++) { tp += (1 - s) * (1 - lam) * mm; mm *= lam; } return tp; })();
    for (let k = 0; k < N; k++) {
      const mp = (1 - s) * (1 - lam) * m0;
      for (let i = 0; i <= n; i++) { const b = (mp * i) / n; out.push([(burned + b) / totalProp, v + c * Math.log(m0 / (m0 - b)), k, mTot - b]); }
      v += c * Math.log(m0 / (m0 - mp)); burned += mp; mTot -= mp; m0 *= lam;
      if (k < N - 1) { mTot = m0; out.push([burned / totalProp, v, k, mTot]); }
    }
    return { pts: out, v, totalProp };
  }

  /* turbopump cycles: hydrogen and oxygen at mixture ratio 6, the main chamber expanding to 30 kPa */
  const CYC = { OF: 6, rhoO: 1141, rhoF: 70.8, etaP: 0.7, kFeed: 1.19, pe: 30e3, cpG: 8050, kG: 0.27, cpH: 14300, kH: 0.29 };
  CYC.vSpec = (CYC.OF / (1 + CYC.OF)) / CYC.rhoO + (1 / (1 + CYC.OF)) / CYC.rhoF;   // m3 per kg of propellant
  const IspChamber = (pc) => (cstar() * cfMom(CYC.pe / pc)) / G0;
  // pump work per kg of propellant (J/kg) for a pump discharge pressure dp
  const pumpWork = (dp) => (dp * CYC.vSpec) / CYC.etaP;
  // closed cycle: the turbine (flow fraction f, inlet Tt, efficiency et) sits between pump and chamber, so the pump must
  // also supply the turbine's pressure drop: a (1 - PR^-k) = b PR. Returns the smallest root, or null if none.
  function closedPR(a, k, b) {
    const h = (r) => a * (1 - Math.pow(r, -k)) - b * r;
    const rStar = Math.pow((a * k) / b, 1 / (k + 1));
    if (rStar <= 1 || h(rStar) < 0) return null;
    let lo = 1, hi = rStar; for (let i = 0; i < 100; i++) { const m = 0.5 * (lo + hi); if (h(m) < 0) lo = m; else hi = m; }
    return 0.5 * (lo + hi);
  }
  function cycle(kind, pc, Tt = 1000) {
    const Ic = IspChamber(pc), base = { kind, pc, Ic, Tt };
    if (kind === 0) {                       // gas generator: fuel-rich, turbine pressure ratio 20, exhaust dumped
      const PR = 20, et = 0.6, wp = pumpWork(1.7 * pc), wt = CYC.cpG * Tt * et * (1 - Math.pow(PR, -CYC.kG)), f = wp / wt;
      const Tte = Tt - wt / CYC.cpG, pte = (1.7 * pc) / PR, vd = Math.sqrt(2 * CYC.cpG * Tte * Math.max(0, 1 - Math.pow(Math.min(1, CYC.pe / pte), CYC.kG))), Id = vd / G0;
      return { ...base, ok: f < 1, PR, f, wp, wt, Id, Isp: (1 - f) * Ic + f * Id, pump: 1.7 * pc };
    }
    if (kind === 1) {                       // staged combustion: preburners take all the fuel and some oxygen, 21 percent of the flow
      const f = 0.214, et = 0.8, a = f * CYC.cpG * Tt * et, b = pumpWork(CYC.kFeed * pc), PR = closedPR(a, CYC.kG, b);
      return { ...base, ok: PR !== null, PR, f, wp: PR ? b * PR : NaN, Isp: PR ? Ic : NaN, pump: PR ? CYC.kFeed * pc * PR : NaN };
    }
    // closed expander: the hydrogen, warmed in the cooling jacket, drives the turbine. Jacket heat per kg of propellant
    // follows Bartz (flux ~ pc^0.8) over a wall area that shrinks with the throat (~ 1/pc) at fixed thrust.
    const f = 1 / (1 + CYC.OF), et = 0.7, Te = 25 + 205 * Math.pow(pc / 4.2e6, -0.2), a = f * CYC.cpH * Te * et, b = pumpWork(CYC.kFeed * pc), PR = closedPR(a, CYC.kH, b);
    return { ...base, Tt: Te, ok: PR !== null, PR, f, wp: PR ? b * PR : NaN, Isp: PR ? Ic : NaN, pump: PR ? CYC.kFeed * pc * PR : NaN };
  }
  const pcMax = (kind, Tt = 1000) => { let lo = 1e6, hi = 60e6; if (!cycle(kind, lo, Tt).ok) return NaN; if (cycle(kind, hi, Tt).ok) return hi; for (let i = 0; i < 80; i++) { const m = 0.5 * (lo + hi); if (cycle(kind, m, Tt).ok) lo = m; else hi = m; } return lo; };

  const M = { G0, GAS, Gam, cstar, areaRatio, machFromArea, pRatio, tRatio, machFromP, cfMom, cf, atm, nu, shockAngle, raoAngles, bellLength, contour, radiusAt, nozzle, epsOpt, dvSingle, dvStages, dvInfinite, dvTwoSplit, burn, CYC, IspChamber, pumpWork, closedPR, cycle, pcMax };
  (window.LabModels = window.LabModels || {})['rocket-engines'] = M;
  if (!L) return;

  /* ================= 1. the bell nozzle, cut open (3D) ================= */
  const RTS = 0.2, RT = 0.131;                     // throat radius in scene units and in metres
  const hotCol = (TH, Tk) => { const t = clamp((Tk - 300) / 3200, 0, 1), c = new TH.Color(); if (t < 0.35) c.setRGB(lerp(0.35, 0.85, t / 0.35), lerp(0.08, 0.2, t / 0.35), 0.06); else if (t < 0.7) c.setRGB(lerp(0.85, 1, (t - 0.35) / 0.35), lerp(0.2, 0.62, (t - 0.35) / 0.35), lerp(0.06, 0.18, (t - 0.35) / 0.35)); else c.setRGB(1, lerp(0.62, 0.95, (t - 0.7) / 0.3), lerp(0.18, 0.8, (t - 0.7) / 0.3)); return c; };
  // the plume boundary (scene units) a distance s behind the exit plane
  function plumeR(N, s, sc) {
    const re = N.re * sc, rj = N.rj * sc;
    if (N.mode === 'fan') return re + s * Math.tan(clamp(N.fan, 5 * DEG, 40 * DEG)) * (1 - 0.25 * Math.min(1, s / 6));
    const Ls = 2 * N.x1 * sc;
    return Math.max(0.04, rj + (re - rj) * Math.cos((TAU * s) / Ls) * Math.exp(-s / (2.5 * Ls)) + 0.035 * s);
  }
  D['rocket-nozzle'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame);
        const row = L.h('div', 'lab-row', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap2 = L.h('p', 'lab-cap', st.c1); st.g2 = L.h('div', '', st.c1);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const eps = v.eps, pc = v.pc * 1e6, alt = v.alt * 1000, N = nozzle(eps, pc, alt, RT); st.N = N;
      const sc = RTS / RT, prof = contour(eps, 1), xs = L.seq(161, (i) => prof[0][0] + ((prof[prof.length - 1][0] - prof[0][0]) * i) / 160);
      const tab = xs.map((x) => { const r = radiusAt(prof, x), Mx = machFromArea(r * r, x > 0); return { x, Mx, p: pc * pRatio(Mx), T: GAS.Tc * tRatio(Mx), u: Mx * Math.sqrt(GAS.g * GAS.R * GAS.Tc * tRatio(Mx)) }; });
      st.tab = tab;
      L.setText(st.cap1, T(tx`A regeneratively cooled engine with a quarter of the chamber and bell nozzle cut away. Hot gas from the injector plate accelerates through the throat and leaves the bell at several times the speed of sound; the particles are coloured by gas temperature and move faster where the gas does. Drag the gold ring on the nozzle lip to lengthen or shorten the bell and change the expansion ratio \(\varepsilon=A_e/A_t\). The plume behind it is a sketch of the first shock cells.`, tx`燃焼室とベルノズルの 4 分の 1 を切り取った、再生冷却式のエンジンです。噴射器板から出た高温のガスはスロートで加速し、音速の数倍の速さでベルから出ていきます。粒子はガスの温度で色分けされ、ガスが速いところほど速く動きます。ノズルの縁にある金色の輪をドラッグすると、ベルが伸び縮みし、膨張比 \(\varepsilon=A_e/A_t\) が変わります。後ろの噴流は、最初のいくつかの衝撃波セルを描いた略図です。`));
      L.setText(st.cap2, T(tx`Mach number along the axis from the area–Mach relation: below 1 in the converging chamber, exactly 1 at the throat, above 1 in the bell.`, tx`面積とマッハ数の関係から求めた、軸に沿ったマッハ数です。収縮する燃焼室では 1 より小さく、スロートでちょうど 1、ベルの中では 1 より大きくなります。`));
      L.setText(st.cap3, T(tx`Static pressure along the axis (log scale) against the outside pressure \(p_a\). If the exit pressure \(p_e\) ends below the dashed line the nozzle is overexpanded and shocks squeeze the plume; above it, underexpanded, and the plume balloons.`, tx`軸に沿った静圧（対数目盛）と外気圧 \(p_a\) の比較です。出口圧力 \(p_e\) が破線より下で終われば過膨張で、衝撃波が噴流を絞ります。上で終われば不足膨張で、噴流はふくらみます。`));
      // 2D: Mach and pressure along the axis
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const x0 = prof[0][0], x1 = prof[prof.length - 1][0], xl = T(tx`distance from the throat \(x/r_t\)`, tx`スロートからの距離 \(x/r_t\)`);
      const f = L.fig(st.g2, { x: [x0, Math.max(6, x1)], y: [0, 6], aspect: 0.56, maxH: 250, xlabel: xl, ylabel: tx`\(M\)` });
      f.hline(1, { c: 'muted', dash: '4 4' });
      f.line(tab.map((q) => [q.x, q.Mx]), { c: 'c1', w: 2.6 });
      f.dot(0, 1, { c: 'ink', r: 4 }); f.dot(x1, N.Me, { c: 'hl', r: 5.5 });
      f.text(x1, N.Me, tx`\(M_e=${fmt(N.Me, 2)}\)`, { small: true, anchor: 'end', dx: -8, dy: -8 });
      const lk = (p) => Math.log10(Math.max(p, 1e-6) / 1000), yLo = Math.max(-0.4, Math.floor(Math.min(lk(N.pe), lk(Math.max(N.pa, 1))) - 0.4)), yHi = Math.ceil(lk(pc) + 0.15);
      const tk = []; for (let k = Math.max(1, Math.ceil(yLo)); k <= yHi; k++) tk.push([k, k >= 3 ? String(Math.pow(10, k - 3)) : (Math.pow(10, k - 3)).toFixed(3 - k)]);
      const g = L.fig(st.g3, { x: [x0, Math.max(6, x1)], y: [yLo, yHi], aspect: 0.56, maxH: 250, xlabel: xl, ylabel: tx`\(p\) (MPa)`, ticksY: tk });
      g.line(tab.map((q) => [q.x, lk(q.p)]), { c: 'c4', w: 2.6 });
      if (N.pa >= Math.pow(10, yLo + 3)) { g.hline(lk(N.pa), { c: 'c2', dash: '6 4', w: 1.8 }); g.text(x0 + 0.3, lk(N.pa), tx`\(p_a\)`, { small: true, anchor: 'start', dy: -6, c: 'c2' }); }
      g.dot(x1, lk(N.pe), { c: 'hl', r: 5.5 }); g.text(x1, lk(N.pe), tx`\(p_e\)`, { small: true, anchor: 'end', dx: -8, dy: N.pe < N.pa ? 14 : -8 });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('Mach number', 'マッハ数') }, { c: 'c4', label: T('static pressure', '静圧') }, { c: 'c2', dash: true, label: T('outside pressure', '外気圧') }, { kind: 'dot', c: 'hl', label: T('nozzle exit', 'ノズル出口') }]);
      const regime = N.mode === 'fan' ? T('strongly underexpanded: near vacuum, the plume fans out', '強い不足膨張：ほぼ真空で、噴流は大きく広がります')
        : N.regime === 'ideal' ? T('close to ideal expansion', 'ほぼ適正膨張') : N.regime === 'over' ? T('overexpanded', '過膨張') : T('underexpanded', '不足膨張');
      ctx.readout([
        { k: T(tx`exit Mach number \(M_e\)`, tx`出口マッハ数 \(M_e\)`), v: tx`\(${fmt(N.Me, 2)}\)` },
        { k: T(tx`exit and outside pressure \(p_e\), \(p_a\)`, tx`出口圧力と外気圧 \(p_e\)、\(p_a\)`), v: tx`\(${fmt(N.pe / 1000, 1)},\ ${fmt(N.pa / 1000, N.pa < 1000 ? 3 : 1)}\ \mathrm{kPa}\)`, tone: N.sep ? 'warn' : undefined },
        { k: T(tx`thrust coefficient \(C_F\)`, tx`推力係数 \(C_F\)`), v: tx`\(${fmt(N.Cf, 3)}\)` },
        { k: T(tx`specific impulse \(I_{sp}\)`, tx`比推力 \(I_{sp}\)`), v: tx`\(${fmt(N.Isp, 1)}\ \mathrm{s}\)`, tone: 'key' },
        { k: T('thrust, propellant flow', '推力、推進剤流量'), v: tx`\(${fmt(N.F / 1e6, 2)}\ \mathrm{MN},\ ${fmt(N.mdot, 0)}\ \mathrm{kg/s}\)` },
        { k: T('regime', '状態'), v: regime, tone: N.sep ? 'warn' : N.regime === 'ideal' ? 'good' : undefined },
      ], N.sep
        ? T('The exit pressure is below about 40 percent of the outside pressure. A real nozzle would not hold this: the flow separates from the wall inside the bell, with violent side loads. Shorten the bell or climb.', '出口圧力が外気圧の約 40% を下回っています。実際のノズルではこの状態は保てず、流れがベルの内側で壁からはがれ、激しい横荷重が生じます。ベルを短くするか、高度を上げてください。')
        : T(tx`The best thrust at a given altitude comes when \(p_e=p_a\): any longer bell gains momentum thrust but loses more through \((p_e-p_a)A_e\). That is why upper-stage engines have huge nozzles and first-stage engines do not.`, tx`ある高度で推力が最大になるのは \(p_e=p_a\) のときです。それより長いベルは運動量による推力を得ますが、\((p_e-p_a)A_e\) でそれ以上を失います。上段のエンジンのノズルが巨大で、1 段目のエンジンのノズルがそうでないのはこのためです。`));
      const Ln = bellLength(eps, RTS), Re = Math.sqrt(eps) * RTS;
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.8 : 0.48, maxH: 520, camera: (ctx.host.clientWidth || 900) < 560 ? [2.6, -14.5, 6.0] : [2.3, -8.6, 3.6], target: [2.9, 0, -0.25], fov: 32,
        label: T('3D cutaway of a rocket engine firing, with its exhaust plume. Drag to rotate; drag the gold ring on the nozzle lip to change the expansion ratio.', '噴流を出して燃焼している、ロケットエンジンの 3D 断面模型。ドラッグで回転でき、ノズルの縁の金色の輪をドラッグすると膨張比が変わります。'),
        init(S) {
          st.flat = false; const TH = S.THREE;
          const dbl = (m) => { m.side = TH.DoubleSide; return m; };
          st.M = {
            copper: dbl(S.mat('#b8734a', { metal: 0.92, rough: 0.3 })), jacket: dbl(S.mat('#a9adb2', { metal: 0.88, rough: 0.32 })), bell: dbl(S.mat('#8f9398', { metal: 0.85, rough: 0.38 })),
            soot: dbl(S.mat('#5b4d44', { metal: 0.6, rough: 0.55, coat: 0.1 })), cut: dbl(S.mat('#b6563f', { rough: 0.55, coat: 0.2 })), dark: S.mat('#3a3e44', { metal: 0.7, rough: 0.4 }),
            pump: S.mat('#c3c7cc', { metal: 0.92, rough: 0.22 }), gold: S.mat('#c9a24a', { metal: 0.95, rough: 0.25 }),
            core: dbl(S.mat('#ffd08a', { glow: 1.3, opacity: 0.32, rough: 0.9, coat: 0 })), plume: dbl(S.mat('#a9bdff', { glow: 0.7, opacity: 0.13, rough: 0.9, coat: 0 })),
            plumeIn: dbl(S.mat('#c7d4ff', { glow: 0.9, opacity: 0.16, rough: 0.9, coat: 0 })), disk: dbl(S.mat('#ffdca8', { glow: 1.6, opacity: 0.85, rough: 0.9, coat: 0 })),
          };
          st.lathe = (pts, mat, o = {}) => {
            const geo = new TH.LatheGeometry(pts.map(([x, r]) => new TH.Vector2(Math.max(r, 1e-4), x)), o.seg ?? 80, o.cut === false ? 0 : PI / 2, o.cut === false ? TAU : 1.5 * PI).rotateZ(-PI / 2);
            const m = new TH.Mesh(geo, mat); m.castShadow = !!o.shadow; m.receiveShadow = true; (o.parent ?? st.nz).add(m); return m;
          };
          st.caps = (closed, parent) => {
            parent.add(new TH.Mesh(new TH.ShapeGeometry(new TH.Shape(closed.map(([x, r]) => new TH.Vector2(x, r)))).rotateX(PI / 2), st.M.cut));
            parent.add(new TH.Mesh(new TH.ShapeGeometry(new TH.Shape(closed.map(([x, r]) => new TH.Vector2(x, -r)))), st.M.cut));
          };
          // fixed parts: injector dome, injector plate with its elements, turbopumps and ducts, gimbal
          st.fixed = new TH.Group(); S.add(st.fixed);
          const Lc = 3.0 * RTS, Rc = 1.75 * RTS, tw = 0.045;
          st.lathe([[-Lc, Rc + tw], [-Lc - 0.08, Rc + 0.01], [-Lc - 0.2, Rc - 0.12], [-Lc - 0.27, 0.12], [-Lc - 0.29, 0.0]], st.M.jacket, { cut: false, parent: st.fixed, shadow: true });
          st.lathe([[-Lc + 0.005, 0], [-Lc + 0.005, Rc]], st.M.copper, { parent: st.fixed, seg: 60 });
          const inj = []; for (const [rr, n] of [[0.06, 8], [0.14, 16], [0.22, 24], [0.3, 30]]) for (let i = 0; i < n; i++) { const th = (i / n) * TAU + 0.1; if (th >= PI / 2 && th <= 2 * PI) inj.push([rr, th]); }
          const post = new TH.InstancedMesh(new TH.CylinderGeometry(0.011, 0.011, 0.035, 10).rotateZ(PI / 2), st.M.pump, inj.length), mx = new TH.Matrix4();
          inj.forEach(([rr, th], i) => { mx.makeTranslation(-Lc + 0.02, -rr * Math.sin(th), rr * Math.cos(th)); post.setMatrixAt(i, mx); }); st.fixed.add(post);
          const tp = (y, len, rad) => { const m = new TH.Mesh(new TH.CylinderGeometry(rad, rad, len, 40).rotateZ(PI / 2), st.M.pump); m.position.set(-Lc - 0.05, y, 0.62); m.castShadow = true; st.fixed.add(m); const t = new TH.Mesh(new TH.TorusGeometry(rad * 1.05, 0.03, 12, 40).rotateY(PI / 2), st.M.dark); t.position.set(-Lc - 0.05 - len * 0.2, y, 0.62); st.fixed.add(t); return m; };
          tp(0.42, 0.62, 0.13); tp(-0.05, 0.5, 0.11);
          S.tube([[-Lc - 0.3, 0.42, 0.62], [-Lc - 0.42, 0.42, 0.45], [-Lc - 0.36, 0.2, 0.2], [-Lc - 0.26, 0.04, 0.06]], { r: 0.045, c: '#b9bec4', metal: 0.9, rough: 0.25 });
          S.tube([[-Lc + 0.25, -0.05, 0.62], [-Lc + 0.5, -0.05, 0.5], [-Lc + 0.62, 0.05, 0.33]], { r: 0.04, c: '#b9bec4', metal: 0.9, rough: 0.25 });
          const gim = new TH.Mesh(new TH.ConeGeometry(0.3, 0.45, 40).rotateZ(PI / 2), st.M.dark); gim.position.set(-Lc - 0.55, 0, 0); gim.castShadow = true; st.fixed.add(gim);
          const ball = new TH.Mesh(new TH.SphereGeometry(0.09, 24, 16), st.M.gold); ball.position.set(-Lc - 0.8, 0, 0); st.fixed.add(ball);
          st.nz = new TH.Group(); S.add(st.nz);
          st.pl = new TH.Group(); S.add(st.pl);
          const hs = (i, k) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
          st.parts = L.seq(300, (i) => ({ q: Math.sqrt(hs(i, 1)) * 0.9, ph: 0.12 + hs(i, 2) * (PI / 2 - 0.24), s: hs(i, 3) }));
          st.pts = S.points(st.parts.map(() => [0, 0, 0]), { colours: st.parts.map(() => new TH.Color(1, 1, 1)), r: 0.02, max: 300, rough: 0.6, coat: 0 });
          st.pts.castShadow = false;
          st.hdl = S.handle([Ln, 0, Re], { c: 'hl', r: 0.075, plane: [[0, 1, 0], [0, 0, 0]], label: tx`\(\varepsilon\)`, onDrag: (q) => {
            const e = clamp(Math.round(Math.pow(1 + (Math.max(0, q.x) * Math.tan(15 * DEG)) / (0.8 * RTS), 2)), 4, 80);
            st.ctx.set('eps', e); return [bellLength(e, RTS), 0, Math.sqrt(e) * RTS];
          } });
          st.lab = {
            ch: S.label(T('combustion chamber', '燃焼室'), [-1.25, -0.1, -0.85], { small: true }),
            th: S.label(T('throat', 'スロート'), [0.1, -0.1, -0.78], { small: true }),
            pump: S.label(T('turbopumps', 'ターボポンプ'), [-1.0, 0.4, 0.95], { small: true }),
            md: S.label(T('Mach disk', 'マッハディスク'), [0, 0, 0], { small: true }),
          };
          if ((ctx.host.clientWidth || 900) < 560) st.lab.th.show(false);
          st.anim = (d) => {
            const sp = st.speed; if (!sp) return;
            for (const p of st.parts) { p.s += d * sp(p.s); if (p.s > 1) p.s -= 1; }
            st.place?.();
          };
          S.animate((dt) => { if (S.reduced()) return false; st.anim(Math.min(dt, 0.05)); return true; });
        },
        update(S) {
          const TH = S.THREE, N2 = st.N, e2 = N2.eps, P = contour(e2, RTS), Ln2 = bellLength(e2, RTS), Re2 = Math.sqrt(e2) * RTS;
          if (st.builtEps !== e2) {
            st.builtEps = e2;
            for (const m of [...st.nz.children]) { st.nz.remove(m); m.geometry?.dispose(); }
            const t = (x) => (x < 0 ? 0.045 : lerp(0.045, 0.016, clamp(x / Math.max(Ln2, 0.01), 0, 1)));
            const inner = P.map(([x, r]) => [x, r]), outer = P.map(([x, r]) => [x, r + t(x)]);
            const iCu = P.findIndex((q) => q[0] > 2.2 * RTS);
            st.lathe(inner.slice(0, iCu + 1), st.M.copper); st.lathe(inner.slice(iCu), st.M.soot);
            st.lathe(outer.slice(0, iCu + 1), st.M.jacket, { shadow: true }); st.lathe(outer.slice(iCu), st.M.bell, { shadow: true });
            st.caps([...inner, ...outer.slice().reverse()], st.nz);
            const ring = (x, rr, tube, mat, cut = true) => { const g = new TH.TorusGeometry(rr, tube, 14, 72, cut ? 1.5 * PI : TAU).rotateY(PI / 2); if (cut) g.rotateX(-PI / 2); const m = new TH.Mesh(g, mat); m.position.x = x; m.castShadow = true; st.nz.add(m); return m; };
            ring(Ln2, Re2 + 0.035, 0.04, st.M.pump);
            for (const s of [0.35, 0.65]) { const x = Ln2 * s; ring(x, radiusAt(P, x) + 0.03, 0.022, st.M.jacket); }
            ring(0.25 * RTS, radiusAt(P, 0.25 * RTS) + 0.06, 0.03, st.M.pump);
            const core = P.filter((q) => q[0] < 0.6 * RTS).map(([x, r]) => [x, r * 0.8]); core.push([0.6 * RTS + 0.05, 0]); core.unshift([P[0][0] + 0.03, 0]);
            st.lathe(core, st.M.core, { seg: 48 });
            st.hdl.at([Ln2, 0, Re2]);
          }
          // plume and Mach disks
          for (const m of [...st.pl.children]) { st.pl.remove(m); m.geometry?.dispose(); if (m.material?.userData.tmp) m.material.dispose(); }
          const sc = RTS / RT, Lp = N2.mode === 'fan' ? 3.4 : 4.8, prof2 = L.seq(90, (i) => { const s = (Lp * i) / 89, r = plumeR(N2, s, sc) * (s > 0.82 * Lp ? 1 - 1.6 * (s / Lp - 0.82) : 1); return [Ln2 + s, r]; });
          st.lathe([[Ln2, 0], ...prof2, [Ln2 + Lp, 0]], st.M.plume, { cut: false, parent: st.pl, seg: 64 });
          st.lathe([[Ln2, 0], ...prof2.map(([x, r]) => [x, r * 0.62]), [Ln2 + Lp, 0]], st.M.plumeIn, { cut: false, parent: st.pl, seg: 48 });
          let shown = false;
          if (N2.mode !== 'fan') {
            const Ls = 2 * N2.x1 * sc, strength = clamp(0.25 + 1.6 * Math.abs(Math.log(N2.ratio)), 0.25, 1);
            for (let k = 0; k < 4; k++) {
              const s = N2.x1 * sc + k * Ls; if (s > Lp * 0.85) break;
              const r = Math.max(0.03, 0.4 * plumeR(N2, s, sc)), mt = st.M.disk.clone(); mt.userData.tmp = true; mt.opacity = 0.85 * strength * Math.pow(0.6, k);
              const disk = new TH.Mesh(new TH.CircleGeometry(r, 48).rotateY(PI / 2), mt); disk.position.x = Ln2 + s; st.pl.add(disk);
              const glow = new TH.Mesh(new TH.SphereGeometry(1, 24, 16), mt); glow.scale.set(0.05 + 0.1 * strength, r * 0.9, r * 0.9); glow.position.x = Ln2 + s; st.pl.add(glow);
              if (k === 0) { st.lab.md.set([Ln2 + s, 0, r + 0.5]); shown = true; }
            }
          }
          st.lab.md.show(shown);
          // particles: through the nozzle at the local gas speed (compressed for viewing), then into the plume
          const tb = st.tab, X0 = P[0][0], uE = N2.Ve, Xe = Ln2, Xend = Ln2 + Lp;
          const uAt = (x) => { const xr = x / RTS; if (x >= Xe) return uE; let i = 1; while (i < tb.length - 1 && tb[i].x < xr) i++; return lerp(tb[i - 1].u, tb[i].u, clamp((xr - tb[i - 1].x) / Math.max(1e-9, tb[i].x - tb[i - 1].x), 0, 1)); };
          const TAt = (x) => { const xr = x / RTS; if (x >= Xe) return tb[tb.length - 1].T * Math.max(0.35, 1 - (x - Xe) / (Lp * 1.3)); let i = 1; while (i < tb.length - 1 && tb[i].x < xr) i++; return tb[i].T; };
          const xOf = (s) => X0 + s * (Xend - X0);
          st.speed = (s) => (0.12 + (0.9 * uAt(xOf(s))) / uE) / (Xend - X0) * 1.6;
          st.place = () => {
            const Pp = [], C = [];
            for (const p of st.parts) {
              const x = xOf(p.s), r = p.q * (x < Xe ? radiusAt(P, x) * 0.92 : plumeR(N2, x - Xe, sc) * 0.8);
              Pp.push([x, -r * Math.sin(p.ph), r * Math.cos(p.ph)]); C.push(hotCol(TH, TAt(x)));
            }
            st.pts.update(Pp, C);
          };
          st.place(); S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const P = contour(eps, 1), Lx = P[P.length - 1][0];
          const f2 = L.fig(st.v3, { x: [P[0][0] - 0.5, Lx + 30], y: [-12, 12], equal: true, axes: false, grid: false, maxH: 340 });
          for (const sg of [1, -1]) { f2.line(P.map(([x, r]) => [x, sg * r]), { c: 'ink', w: 2.2 }); f2.line(L.seq(81, (i) => { const s = (30 * i) / 80; return [Lx + s, (sg * plumeR(N, s * RTS, RTS / RT)) / RTS]; }), { c: 'c1', w: 1.4, dash: '4 3' }); }
          f2.handle(Lx, Math.sqrt(eps), { c: 'hl', axis: 'x', bounds: [0, 30, -12, 12], label: tx`\(\varepsilon\)`, onDrag: (x) => ctx.set('eps', clamp(Math.round(Math.pow(1 + (x * Math.tan(15 * DEG)) / 0.8, 2)), 4, 80)) });
        },
      });
    },
  };

  /* ================= 2. Tsiolkovsky and staging ================= */
  const LEO = 9.4;   // km/s, a typical delta-v budget to low Earth orbit including gravity and drag losses
  D['rocket-staging'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const c = v.isp * G0, s = v.s, pi = v.pay / 100, kms = 1e-3;
      const d1 = dvSingle(c, s, pi), d2 = dvStages(c, s, pi, 2), d3 = dvStages(c, s, pi, 3), dI = dvInfinite(c, s, pi);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Velocity change against the payload's share of lift-off mass, for one, two and three identical stages and the limit of infinitely many. Each stage keeps a structural fraction \(s\) of its own mass as tanks and engines. Drag the gold point along the two-stage curve to choose the payload fraction.`, tx`打ち上げ質量に占めるペイロードの割合に対する速度変化を、同じ段を 1 段、2 段、3 段重ねた場合と、無限に重ねた極限について描いています。各段は、自分の質量のうち構造比 \(s\) をタンクとエンジンとしてもっています。金色の点を 2 段の曲線に沿ってドラッグすると、ペイロード比を選べます。`));
      const lx = (p) => Math.log10(p), xr = [lx(0.002), lx(0.2)], ymax = Math.max(14, dvInfinite(c, s, 0.002) * kms * 1.05);
      const f = L.fig(c1, { x: xr, y: [0, ymax], aspect: 0.78, maxH: 420, xlabel: T(tx`payload fraction \(\pi=m_{\rm pay}/m_0\)`, tx`ペイロード比 \(\pi=m_{\rm pay}/m_0\)`), ylabel: tx`\(\Delta v\) (km/s)`, ticksX: [0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2].map((p) => [lx(p), `${fmt(p * 100, p < 0.01 ? 1 : 0)}%`]) });
      f.hline(LEO, { c: 'muted', dash: '6 4' }); f.text(xr[1], LEO, T('to low Earth orbit', '低軌道まで'), { small: true, anchor: 'end', dy: -6, c: 'muted' });
      const curve = (fn) => L.seq(121, (i) => { const lp = xr[0] + ((xr[1] - xr[0]) * i) / 120; return [lp, fn(Math.pow(10, lp)) * kms]; });
      f.line(curve((p) => dvInfinite(c, s, p)), { c: 'muted', w: 1.6, dash: '4 4' });
      f.line(curve((p) => dvStages(c, s, p, 3)), { c: 'c3', w: 2.2 });
      f.line(curve((p) => dvSingle(c, s, p)), { c: 'c2', w: 2.4 });
      f.line(curve((p) => dvStages(c, s, p, 2)), { c: 'c1', w: 2.6 });
      f.hline(c * Math.log(1 / s) * kms, { c: 'c2', dash: '2 4', w: 1 });
      f.text(xr[1], c * Math.log(1 / s) * kms, tx`\(c\ln(1/s)\)`, { small: true, anchor: 'end', dy: 14, c: 'c2' });
      f.dot(lx(pi), d1 * kms, { c: 'c2', r: 4.5 }); f.dot(lx(pi), d3 * kms, { c: 'c3', r: 4.5 });
      f.handle(lx(pi), d2 * kms, { c: 'hl', axis: 'x', bounds: [lx(0.005), lx(0.1), 0, ymax], label: T('payload fraction', 'ペイロード比'), onDrag: (x) => ctx.set('pay', clamp(Math.round(Math.pow(10, x) * 1000) / 10, 0.5, 10)) });
      L.h('p', 'lab-cap', c2, T(tx`The same lift-off mass flown as one stage and as two. Propellant (blue) drains at a steady rate; the two-stage vehicle drops its empty first stage, so it stops accelerating dead structure. Below: speed against the mass ratio so far, with no gravity or drag. Each burn climbs at the same slope, and dropping a stage jumps to the right without losing speed.`, tx`同じ打ち上げ質量を、1 段式と 2 段式で飛ばします。推進剤（青）は一定の割合で減っていきます。2 段式は空になった 1 段目を切り離すので、不要になった構造を加速し続けずにすみます。下の図は、ここまでの質量比に対する速さで、重力と抗力は無視しています。どの燃焼も同じ傾きで上がり、段を切り離すと速さを失わずに右へ跳びます。`));
      const fr = L.fig(c2, { x: [0, 10], y: [0, 10.8], equal: true, axes: false, grid: false, maxH: 250 });
      const B1 = burn(c, s, pi, 1), B2 = burn(c, s, pi, 2), B3 = burn(c, s, pi, 3), lr = (q) => Math.log10(1 / q[3]);
      const xm = Math.max(...[B1, B2, B3].map((B) => lr(B.pts[B.pts.length - 1]))) * 1.04;
      const fv = L.fig(c2, { x: [0, xm], y: [0, Math.max(d2, d3) * kms * 1.12], aspect: 0.5, maxH: 220, xlabel: T(tx`mass ratio so far \(m_0/m\) (log scale)`, tx`ここまでの質量比 \(m_0/m\)（対数目盛）`), ylabel: tx`\(v\) (km/s)`, ticksX: [1, 2, 5, 10, 20, 50, 100, 200, 500].filter((k) => Math.log10(k) <= xm).map((k) => [Math.log10(k), String(k)]) });
      fv.hline(LEO, { c: 'muted', dash: '6 4', layer: 'under' });
      const lam2 = Math.sqrt(pi), H = 9;
      // stacks [mass share, kind] from the bottom up: kind 0 structure, 1 propellant, 2 payload
      const stack1 = [[s * (1 - pi), 0, 0], [(1 - s) * (1 - pi), 1, 0], [pi, 2, -1]];
      const stack2 = [[s * (1 - lam2), 0, 0], [(1 - s) * (1 - lam2), 1, 0], [s * (1 - lam2) * lam2, 0, 1], [(1 - s) * (1 - lam2) * lam2, 1, 1], [pi, 2, -1]];
      const drawStack = (x0, stack, N, b) => {
        // propellant burned by stage, at overall fraction b
        const props = stack.filter((q) => q[1] === 1).map((q) => q[0]), tot = props.reduce((a, q) => a + q, 0);
        let left = b * tot; const used = props.map((p) => { const u = Math.min(p, left); left -= u; return u; });
        const gone = used.map((u, k) => u >= props[k] - 1e-12 && k < N - 1);
        let y = 0.3;
        for (const [m, kind, k] of stack) {
          if (k >= 0 && gone[k]) continue;
          const h = m * H, hh = kind === 1 ? (m - used[k]) * H : h;
          if (kind === 1) { fr.rect(x0, y, 1.6, h, { c: 'muted', fill: 'plate', w: 1, layer: 'over' }); fr.rect(x0, y, 1.6, Math.max(0, hh), { c: 'c1', fill: 'c1', fo: 0.55, nostroke: true, layer: 'over' }); }
          else fr.rect(x0, y, 1.6, Math.max(h, kind === 2 ? 0.16 : 0.05), { c: kind === 2 ? 'hl' : 'ink', fill: kind === 2 ? 'hl' : 'muted', fo: kind === 2 ? 0.9 : 0.6, w: 1, layer: 'over' });
          y += Math.max(h, kind === 2 ? 0.16 : 0);
        }
        fr.poly([[x0, y], [x0 + 0.8, y + 0.6], [x0 + 1.6, y]], { c: 'ink', fill: 'muted', fo: 0.5, w: 1, layer: 'over' });
        if (b < 1) fr.poly([[x0 + 0.3, 0.3], [x0 + 0.8, 0.3 - 0.25 - 0.1 * Math.sin(b * 60)], [x0 + 1.3, 0.3]], { c: 'c2', fill: 'c2', fo: 0.8, w: 1, layer: 'over' });
      };
      fr.text(2.8, 10.3, T('one stage', '1 段式'), { small: true, layer: 'main' }); fr.text(7.2, 10.3, T('two stages', '2 段式'), { small: true, layer: 'main' });
      const frame = (b) => {
        fr.clear('over'); fv.clear('over');
        drawStack(2.0, stack1, 1, b); drawStack(6.4, stack2, 2, b);
        for (const [B, col] of [[B1, 'c2'], [B2, 'c1'], [B3, 'c3']]) {
          const pts = B.pts.filter((q) => q[0] <= b + 1e-9).map((q) => [lr(q), q[1] * kms]);
          if (pts.length > 1) fv.line(pts, { c: col, w: col === 'c1' ? 2.6 : 2, layer: 'over' });
          if (pts.length) fv.dot(pts[pts.length - 1][0], pts[pts.length - 1][1], { c: col === 'c1' ? 'hl' : col, r: col === 'c1' ? 5 : 3.5, layer: 'over' });
        }
      };
      L.legend(ctx.host, [{ c: 'c2', label: T('one stage', '1 段') }, { c: 'c1', label: T('two stages', '2 段') }, { c: 'c3', label: T('three stages', '3 段') }, { c: 'muted', dash: true, label: T('infinitely many stages', '無限段') }]);
      ctx.readout([
        { k: T(tx`exhaust speed \(c=I_{sp}g_0\)`, tx`排気速度 \(c=I_{sp}g_0\)`), v: tx`\(${fmt(c / 1000, 3)}\ \mathrm{km/s}\)` },
        { k: T(tx`one stage: \(\Delta v\), mass ratio`, tx`1 段：\(\Delta v\)、質量比`), v: tx`\(${fmt(d1 * kms, 2)}\ \mathrm{km/s},\ ${fmt(1 / (s + (1 - s) * pi), 2)}\)` },
        { k: T(tx`two stages: \(\Delta v\), mass ratio per stage`, tx`2 段：\(\Delta v\)、各段の質量比`), v: tx`\(${fmt(d2 * kms, 2)}\ \mathrm{km/s},\ ${fmt(1 / (s + (1 - s) * lam2), 2)}\)`, tone: 'key' },
        { k: T(tx`three stages, infinitely many`, tx`3 段、無限段`), v: tx`\(${fmt(d3 * kms, 2)},\ ${fmt(dI * kms, 2)}\ \mathrm{km/s}\)` },
      ], d1 < LEO * 1000 && d2 >= LEO * 1000
        ? T('Here one stage cannot reach orbit at all, and two stages can: the whole case for staging in one line.', 'ここでは 1 段式ではまったく軌道に届かず、2 段式なら届きます。多段化の理由が、この 1 行に集約されています。')
        : d2 < LEO * 1000
          ? T('Even two stages fall short of orbit with these numbers. Lighter structure, a better exhaust speed or a smaller payload share is needed, which is why most launchers use hydrogen upper stages or three stages.', 'この数値では、2 段式でも軌道に届きません。より軽い構造、より大きな排気速度、より小さなペイロード比が必要で、多くのロケットが水素を使う上段や 3 段構成を採る理由はここにあります。')
          : T(tx`However large the propellant load, one stage can never exceed \(c\ln(1/s)\): it always carries its empty tanks to the end. Each extra stage helps less than the one before.`, tx`推進剤をどれだけ積んでも、1 段式は \(c\ln(1/s)\) を超えられません。空のタンクを最後まで運び続けるからです。段を一つ増やすごとの利得は、前の段より小さくなります。`));
      ctx.state.anim = L.animator(ctx.host, (dt, t, lab) => { const b = clamp(t / 5, 0, 1); frame(b); lab.textContent = T(`${fmt(b * 100, 0)}% of propellant burned`, `推進剤の ${fmt(b * 100, 0)}% を燃焼`); return t < 5; }, { autoplay: false, once: true, initialT: 1e6, duration: 5 });
    },
  };

  /* ================= 3. turbopump cycles ================= */
  D['turbopump-cycles'] = {
    render(ctx, v) {
      const kind = Math.round(v.cyc), pc = v.pc * 1e6, Tt = v.Tt, C = cycle(kind, pc, Tt), lim = [pcMax(0, Tt), pcMax(1, Tt), pcMax(2, Tt)];
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const names = [T('gas generator', 'ガス発生器'), T('staged combustion', '二段燃焼'), T('expander', 'エキスパンダー')];
      L.h('p', 'lab-cap', c1, T(tx`The plumbing of the chosen cycle. The pumps must deliver propellant above chamber pressure, and a turbine on their shaft pays for it. Hydrogen (teal), oxygen (blue) and hot turbine gas (orange). The numbers are the ones the model computes at this chamber pressure.`, tx`選んだサイクルの配管です。ポンプは推進剤を燃焼室圧力より高い圧力で送り出さなければならず、同じ軸のタービンがその仕事をまかないます。水素（青緑）、酸素（青）、高温のタービンガス（オレンジ）です。数値は、この燃焼室圧力でモデルが計算した値です。`));
      const f = L.fig(c1, { x: [0, 10], y: [-0.4, 7.4], equal: true, axes: false, grid: false, maxH: 420 });
      // tanks, pumps, shaft, turbine, chamber and nozzle
      f.rect(1.0, 6.0, 2.0, 1.1, { c: 'c3', fill: 'c3', fo: 0.15, w: 1.4 }); f.text(2.0, 6.55, T('hydrogen', '水素'), { small: true, c: 'c3', layer: 'main' });
      f.rect(7.0, 6.0, 2.0, 1.1, { c: 'c1', fill: 'c1', fo: 0.15, w: 1.4 }); f.text(8.0, 6.55, T('oxygen', '酸素'), { small: true, c: 'c1', layer: 'main' });
      const fp = [2.0, 4.2], op = [8.0, 4.2], tb = [5.0, 4.2], cham = [5.0, 2.0];
      f.seg([fp[0] + 0.45, fp[1]], [op[0] - 0.45, op[1]], { c: 'ink', w: 3 });
      f.line([[2.0, 6.0], [fp[0], fp[1] + 0.45]], { c: 'c3', w: 2.4, arrow: true }); f.line([[8.0, 6.0], [op[0], op[1] + 0.45]], { c: 'c1', w: 2.4, arrow: true });
      f.circle(fp[0], fp[1], 0.45, { c: 'c3', fill: 'plate', w: 2 }); f.circle(op[0], op[1], 0.45, { c: 'c1', fill: 'plate', w: 2 });
      for (const [x, y] of [fp, op]) for (let k = 0; k < 3; k++) { const a = (k * TAU) / 3; f.seg([x, y], [x + 0.32 * Math.cos(a), y + 0.32 * Math.sin(a)], { c: 'ink', w: 1.4 }); }
      f.poly([[tb[0] - 0.55, tb[1] - 0.3], [tb[0] - 0.55, tb[1] + 0.3], [tb[0] + 0.55, tb[1] + 0.55], [tb[0] + 0.55, tb[1] - 0.55]], { c: 'c2', fill: 'plate', w: 2 });
      f.text(tb[0], tb[1] - 0.8, T('turbine', 'タービン'), { small: true, layer: 'main' });
      f.text(fp[0], fp[1] - 0.75, T('fuel pump', '燃料ポンプ'), { small: true, layer: 'main' }); f.text(op[0], op[1] - 0.75, T('oxygen pump', '酸素ポンプ'), { small: true, layer: 'main' });
      const ch = [[4.45, 2.85], [5.55, 2.85], [5.55, 1.95], [5.18, 1.55], [5.75, 0.25], [4.25, 0.25], [4.82, 1.55], [4.45, 1.95]];
      f.poly(ch, { c: 'ink', fill: 'muted', fo: 0.18, w: 2 }); f.text(5.0, 2.35, T('chamber', '燃焼室'), { small: true, layer: 'main' });
      const pipe = (pts, col, w = 2.2) => f.line(pts, { c: col, w, arrow: true });
      const fuelOut = [fp[0] - 0.45, fp[1]], oxOut = [op[0] + 0.45, op[1]];
      // oxygen to the injector (all cycles)
      pipe([oxOut, [9.3, 4.2], [9.3, 3.2], [5.4, 3.2], [5.4, 2.9]], 'c1');
      const jacket = (col) => { pipe([[fuelOut[0], fuelOut[1]], [0.7, 4.2], [0.7, 0.6], [4.1, 0.6]], col); f.line([[4.1, 0.6], [4.6, 1.6], [4.3, 2.0], [4.3, 2.6]], { c: col, w: 2.2, dash: '5 3' }); f.text(4.05, 1.2, T('cooling jacket', '冷却ジャケット'), { small: true, anchor: 'end', c: col, layer: 'main' }); };
      if (kind === 0) {
        const gg = [5.0, 5.6];
        f.rect(gg[0] - 0.35, gg[1] - 0.3, 0.7, 0.6, { c: 'c2', fill: 'c2', fo: 0.25, w: 1.6 }); f.text(gg[0], gg[1] + 0.55, T('gas generator', 'ガス発生器'), { small: true, layer: 'main' });
        pipe([[fp[0] + 0.3, fp[1] + 0.35], [3.2, 5.6], [gg[0] - 0.35, 5.6]], 'c3', 1.4); pipe([[op[0] - 0.3, op[1] + 0.35], [6.8, 5.6], [gg[0] + 0.35, 5.6]], 'c1', 1.4);
        pipe([[gg[0], gg[1] - 0.3], [tb[0], tb[1] + 0.55]], 'c2');
        pipe([[tb[0] + 0.55, tb[1] - 0.2], [6.4, 3.75], [6.4, 1.0], [7.3, 0.55]], 'c2'); f.text(8.4, 0.05, T('dumped overboard', '機外へ捨てる'), { small: true, c: 'c2', layer: 'main' });
        jacket('c3'); f.line([[4.3, 2.6], [4.6, 2.9]], { c: 'c3', w: 2.2, arrow: true });
        f.text(gg[0] + 0.5, gg[1] - 0.05, tx`\(${fmt(C.f * 100, 1)}\%\)`, { small: true, anchor: 'start', layer: 'main' });
      } else if (kind === 1) {
        const pb = [5.0, 5.6];
        f.rect(pb[0] - 0.35, pb[1] - 0.3, 0.7, 0.6, { c: 'c2', fill: 'c2', fo: 0.25, w: 1.6 }); f.text(pb[0], pb[1] + 0.55, T('preburner', 'プリバーナー'), { small: true, layer: 'main' });
        jacket('c3'); f.line([[4.3, 2.6], [3.4, 3.2], [3.4, 5.6], [pb[0] - 0.35, 5.6]], { c: 'c3', w: 2.2, arrow: true });
        pipe([[op[0] - 0.3, op[1] + 0.35], [6.8, 5.6], [pb[0] + 0.35, 5.6]], 'c1', 1.4);
        pipe([[pb[0], pb[1] - 0.3], [tb[0], tb[1] + 0.55]], 'c2'); pipe([[tb[0], tb[1] - 0.55], [tb[0], 2.9]], 'c2', 2.6);
      } else {
        jacket('c3'); f.line([[4.3, 2.6], [3.4, 3.2], [3.4, 5.4], [tb[0], 5.4], [tb[0], tb[1] + 0.55]], { c: 'c3', w: 2.2, arrow: true });
        pipe([[tb[0], tb[1] - 0.55], [tb[0], 2.9]], 'c3', 2.6); f.text(3.55, 4.95, T('warm hydrogen', '温まった水素'), { small: true, anchor: 'start', c: 'c3', layer: 'main' });
      }
      f.text(fp[0], fp[1] + 0.62, C.ok ? tx`\(${fmt(C.pump / 1e6, 1)}\ \mathrm{MPa}\)` : '', { small: true, anchor: 'end', dx: -6, layer: 'main' });
      f.text(tb[0] + 0.6, tb[1] + 0.62, tx`\(${fmt(C.Tt, 0)}\ \mathrm{K}\)`, { small: true, anchor: 'start', layer: 'main' });
      f.text(5.0, -0.2, tx`\(p_c=${fmt(v.pc, 1)}\ \mathrm{MPa}\)`, { small: true, layer: 'main', dy: 4 });
      L.h('p', 'lab-cap', c2, T(tx`Vacuum specific impulse against chamber pressure for each cycle, with every nozzle expanding to 30 kPa. A closed cycle keeps all its propellant and follows the dashed ideal, but only up to the pressure its turbine can still pay for. The gas generator runs at any pressure and loses the dumped flow. Drag the gold point.`, tx`各サイクルの真空比推力を燃焼室圧力に対して描いたもので、どのノズルも 30 kPa まで膨張させています。閉じたサイクルは推進剤をすべて使うので破線の理想に沿いますが、タービンがまだ仕事をまかなえる圧力までしか届きません。ガス発生器はどの圧力でも動きますが、捨てる流れの分だけ損をします。金色の点をドラッグしてください。`));
      const g = L.fig(c2, { x: [2, 30], y: [370, 450], aspect: 0.82, maxH: 420, xlabel: T(tx`chamber pressure \(p_c\) (MPa)`, tx`燃焼室圧力 \(p_c\)（MPa）`), ylabel: tx`\(I_{sp}\) (s)` });
      const ps = (a, b) => L.seq(121, (i) => a + ((b - a) * i) / 120);
      g.line(ps(2, 30).map((p) => [p, IspChamber(p * 1e6)]), { c: 'muted', w: 1.6, dash: '4 4' });
      g.line(ps(2, 30).map((p) => [p, cycle(0, p * 1e6, Tt).Isp]), { c: 'c2', w: kind === 0 ? 3 : 2 });
      for (const [k, col] of [[1, 'c1'], [2, 'c3']]) {
        const hi = Math.min(30, lim[k] / 1e6); if (!(hi > 2)) continue;
        g.line(ps(2, hi).map((p) => [p, IspChamber(p * 1e6)]), { c: col, w: kind === k ? 3 : 2 });
        g.dot(hi, IspChamber(hi * 1e6), { c: col, r: 4 }); if (hi < 30) { g.vline(hi, { c: col, dash: '2 4', w: 1 }); g.text(hi, 372, T('limit', '限界'), { small: true, anchor: 'end', dx: -4, c: col, dy: -4 }); }
      }
      const yc = C.ok ? C.Isp : IspChamber(pc);
      g.handle(v.pc, yc, { c: C.ok ? 'hl' : 'neg', axis: 'x', bounds: [2, 30, 370, 450], label: names[kind], onDrag: (x) => ctx.set('pc', clamp(Math.round(x * 2) / 2, 2, 30)) });
      L.legend(ctx.host, [{ c: 'c2', label: names[0] }, { c: 'c1', label: names[1] }, { c: 'c3', label: names[2] }, { c: 'muted', dash: true, label: T('no turbine losses', 'タービン損失なし') }]);
      ctx.readout([
        { k: T('cycle', 'サイクル'), v: names[kind] },
        { k: T('pump discharge pressure', 'ポンプ吐出圧力'), v: C.ok ? tx`\(${fmt(C.pump / 1e6, 1)}\ \mathrm{MPa}\)` : T('none', 'なし') },
        { k: kind === 0 ? T('flow dumped through the turbine', 'タービンを通して捨てる流量') : T(tx`turbine pressure ratio`, tx`タービン圧力比`), v: kind === 0 ? tx`\(${fmt(C.f * 100, 2)}\%\)` : C.ok ? fmt(C.PR, 3) : T('none', 'なし'), tone: C.ok ? undefined : 'warn' },
        { k: T(tx`pump work per kilogram`, tx`1 kg あたりのポンプ仕事`), v: C.ok ? tx`\(${fmt(C.wp / 1000, 1)}\ \mathrm{kJ/kg}\)` : T('none', 'なし') },
        { k: T(tx`vacuum \(I_{sp}\)`, tx`真空 \(I_{sp}\)`), v: C.ok ? tx`\(${fmt(C.Isp, 1)}\ \mathrm{s}\)` : T('cannot run', '運転不能'), tone: C.ok ? 'key' : 'warn' },
        { k: T('highest chamber pressure', '最高燃焼室圧力'), v: kind === 0 ? T('no turbine limit', 'タービンによる上限なし') : tx`\(${fmt(lim[kind] / 1e6, 1)}\ \mathrm{MPa}\)` },
      ], !C.ok
        ? T('The turbine cannot balance the pumps here: raising its pressure ratio takes more pump work than it gives back. Lower the chamber pressure, or (for staged combustion) let the preburner run hotter.', 'ここではタービンがポンプとつり合えません。タービンの圧力比を上げても、増えるポンプの仕事の方が大きくなります。燃焼室圧力を下げるか、二段燃焼ならプリバーナーの温度を上げてください。')
        : kind === 0 ? T('The dumped share grows in proportion to chamber pressure, so the gas generator falls further below the ideal the harder it is pushed. It is still the simplest and most forgiving cycle.', '捨てる流量の割合は燃焼室圧力に比例して増えるので、ガス発生器は圧力を上げるほど理想から離れていきます。それでも、最も単純で扱いやすいサイクルです。')
          : kind === 2 ? T('The expander has no combustion outside the chamber at all: only the heat soaked up by the cooling jacket drives the turbine. That heat grows more slowly than the pump work, which caps the pressure.', 'エキスパンダーは燃焼室の外では何も燃やしません。冷却ジャケットが吸収した熱だけがタービンを回します。その熱はポンプの仕事よりゆっくりとしか増えないので、圧力に上限ができます。')
            : T('Every kilogram is burned in the main chamber, so nothing is wasted, but the pumps must lift the propellant to well above chamber pressure to drive the turbine on the way in.', 'すべての推進剤が主燃焼室で燃えるので無駄はありませんが、途中でタービンを回すために、ポンプは推進剤を燃焼室圧力よりかなり高い圧力まで上げなければなりません。'));
    },
  };
})();
