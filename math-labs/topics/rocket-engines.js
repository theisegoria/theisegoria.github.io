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
  // gas temperature to color (sRGB 0..1): blue-violet near 400 K, red, orange, pale yellow at 3500 K
  const HOT = [[400, 62, 88, 170], [800, 112, 80, 158], [1200, 178, 70, 98], [1600, 216, 84, 58], [2100, 238, 124, 46], [2800, 251, 182, 70], [3500, 255, 241, 192]];
  const hotRGB = (Tk) => { let i = 0; while (i < HOT.length - 2 && HOT[i + 1][0] < Tk) i++; const a = HOT[i], b = HOT[i + 1], t = clamp((Tk - a[0]) / (b[0] - a[0]), 0, 1); return [1, 2, 3].map((k) => lerp(a[k], b[k], t) / 255); };
  // the plume boundary (scene units) a distance s behind the exit plane
  function plumeR(N, s, sc) {
    const re = N.re * sc, rj = N.rj * sc;
    if (N.mode === 'fan') return re + s * Math.tan(clamp(N.fan, 5 * DEG, 40 * DEG)) * (1 - 0.25 * Math.min(1, s / 6));
    const Ls = 2 * N.x1 * sc;
    return Math.max(0.04, rj + (re - rj) * Math.cos((TAU * s) / Ls) * Math.exp(-s / (2.5 * Ls)) + 0.035 * s);
  }
  // Mach disk k (0, 1, ...): distance behind the exit and radius, in scene units; null where there is none
  function machDisk(N, k, sc) {
    if (N.mode === 'fan') return null;
    const s = N.x1 * sc * (1 + 2 * k), str = clamp(0.3 + 1.1 * Math.abs(Math.log(N.ratio)), 0.3, 1) * Math.pow(0.62, k);
    return { s, r: 0.34 * str * plumeR(N, s, sc), str };
  }
  /* Gas temperature (K) and density (relative to the chamber) at a distance s behind the exit and a fraction q of the plume
     radius. Up to the first shock the gas is the exit flow; the oblique shock from the lip and the normal shock (Mach disk)
     raise temperature and density by the perfect-gas relations; what follows relaxes back and repeats, weaker. */
  function plumeGas(N, s, q, sc) {
    const g = GAS.g, Rb = plumeR(N, s, sc), T0 = GAS.Tc * tRatio(N.Me), r0 = pRatio(N.Me) / tRatio(N.Me);
    if (N.mode === 'fan') { const Mx = machFromArea(Math.max(1.01, Math.pow(Rb / (N.rt * sc), 2))); return { T: GAS.Tc * tRatio(Mx), rho: pRatio(Mx) / tRatio(Mx) }; }
    const x1 = N.x1 * sc, Ls = 2 * x1, k = Math.floor(s / Ls), ph = s / Ls - k, D0 = machDisk(N, k, sc), dec = Math.pow(0.55, k);
    let T = T0, rho = r0;
    if (N.mode === 'under') { const Mx = lerp(N.Me, N.Mj, clamp(s / x1, 0, 1)); T = GAS.Tc * tRatio(Mx); rho = pRatio(Mx) / tRatio(Mx); }
    const p21 = N.mode === 'over' ? N.pa / N.pe : 1.9, rr = ((g + 1) * p21 + g - 1) / ((g - 1) * p21 + g + 1), Tr = p21 / rr;   // across the oblique shock
    const M1 = N.mode === 'under' ? N.Mj : N.Me, M2 = Math.sqrt((1 + ((g - 1) / 2) * M1 * M1) / (g * M1 * M1 - (g - 1) / 2)), Td = GAS.Tc * tRatio(M2), rn = ((g + 1) * M1 * M1) / ((g - 1) * M1 * M1 + 2);   // across the Mach disk
    const r = q * Rb, Re0 = plumeR(N, k * Ls, sc), soft = (d, w) => { const t = clamp(0.5 + d / w, 0, 1); return t * t * (3 - 2 * t); };
    let sh = 0;
    if (ph < 0.5) { const u = 2 * ph, line = N.mode === 'under' ? D0.r + (Math.max(Re0, Rb) * 0.94 - D0.r) * Math.sqrt(Math.max(0, 1 - u * u)) : lerp(Re0, D0.r, u); sh = soft(r - line, 0.05 * N.re * sc); }
    else { const u = 2 * ph - 1, line = lerp(D0.r, Rb * 1.02, u); sh = r < line ? 1.6 - 0.6 * u : 1; }
    T *= 1 + (Tr - 1) * sh * dec; rho *= 1 + (rr - 1) * sh * dec;
    // the hot core behind each Mach disk, spreading and cooling
    for (let j = 0; j <= k; j++) {
      const Dj = machDisk(N, j, sc), z = s - Dj.s; if (z < 0) continue;
      const w = Dj.r * (1 + 0.55 * z / x1), a = Math.exp(-z / (0.75 * x1)) * (j === 0 ? 1 : 0.55 / j) * (1 - soft(r - w, 0.6 * w + 0.02));
      T = lerp(T, Td, clamp(a, 0, 1)); rho *= 1 + (rn * 0.55 - 1) * clamp(a, 0, 1);
    }
    return { T, rho };
  }
  const engineCam = (eps, phone) => {                // the view that frames engine and first shock cell for this bell
    const k = clamp((bellLength(eps, RTS) + 4.4) / (bellLength(30, RTS) + 4.4), 1, 1.6), t = phone ? [0.8 * k, 0, 0.05] : [1.95 * k - 0.05, 0, -0.04 * k];
    const d = phone ? [-2.2, -9.4, 3.9] : [-2.9, -8.3, 3.35];
    return { t, p: [t[0] + d[0] * k, t[1] + d[1] * k, t[2] + d[2] * k] };
  };
  // a strip that reads the gas color as a temperature
  const tempBar = (host) => {
    const row = L.h('div', 'lab-legend', host), s = L.h('span', '', row); s.style.whiteSpace = 'nowrap'; s.append(T('gas temperature: 400\u00a0K', 'ガスの温度：400\u00a0K')); const b = L.h('i', '', s);
    b.style.cssText = `display:inline-block;width:min(150px,30vw);height:9px;flex:none;border-radius:5px;vertical-align:middle;margin:0 .5em;background:linear-gradient(90deg,${HOT.map((h) => `rgb(${h.slice(1).join(',')}) ${Math.round(((h[0] - 400) / 3100) * 100)}%`).join(',')})`; s.append('3500 K');
  };
  D['rocket-nozzle'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); tempBar(st.frame);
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
      L.setText(st.cap1, T(tx`A regeneratively cooled engine with a quarter of the chamber and bell nozzle cut away. Hot gas from the injector plate accelerates through the throat and leaves the bell at several times the speed of sound; color is its temperature, and each streak is as long as the gas is fast. Where shocks stop the jet, at the Mach disks, the gas is hot again almost as in the chamber. Drag the gold ball on the nozzle lip to change the length of the bell and its expansion ratio \(\varepsilon=A_e/A_t\). The engine is to scale except for its cooled wall, drawn several times too thick; behind the first Mach disk the plume is a sketch.`, tx`燃焼室とベルノズルの 4 分の 1 を切り取った、再生冷却式のエンジンです。噴射器板から出た高温のガスはスロートで加速し、音速の数倍の速さでベルから出ていきます。色はガスの温度を表し、流線の短い筋はガスが速いところほど長くなります。衝撃波が噴流をせき止めるマッハディスクでは、ガスは燃焼室とほぼ同じ温度まで戻ります。ノズルの縁にある金色の球をドラッグすると、ベルの長さと膨張比 \(\varepsilon=A_e/A_t\) が変わります。エンジンは実際の比率ですが、冷却される壁だけは数倍厚く描いています。最初のマッハディスクより後ろの噴流は略図です。`));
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
      const Ln = bellLength(eps, RTS), Re = Math.sqrt(eps) * RTS, phone = (ctx.host.clientWidth || 900) < 560, cam0 = engineCam(eps, phone);
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.86 : 0.52, maxH: 560, camera: cam0.p, target: cam0.t, fov: phone ? 30 : 29,
        label: T('3D cutaway of a rocket engine firing, with its exhaust plume. Drag to rotate; drag the gold ball on the nozzle lip to change the expansion ratio.', '噴流を出して燃焼している、ロケットエンジンの 3D 断面模型。ドラッグで回転でき、ノズルの縁の金色の球をドラッグすると膨張比が変わります。'),
        init(S) {
          st.flat = false; const TH = S.THREE;
          const dbl = (m) => { m.side = TH.DoubleSide; return m; };
          // the tube wall: fine ribs along the bell, as a bump map (one rib in the model for about three real tubes)
          const cv = document.createElement('canvas'); cv.width = 64; cv.height = 4; { const g = cv.getContext('2d'); for (let i = 0; i < 64; i++) { const k = Math.round(255 * Math.sqrt(Math.max(0, 1 - Math.pow((i - 31.5) / 32, 2)))); g.fillStyle = `rgb(${k},${k},${k})`; g.fillRect(i, 0, 1, 4); } }
          const ribs = new TH.CanvasTexture(cv); ribs.wrapS = ribs.wrapT = TH.RepeatWrapping; ribs.repeat.set(150, 1); ribs.anisotropy = 8; S.disposers.push(() => ribs.dispose());
          st.M = {
            copper: dbl(S.mat('#c07a4e', { metal: 0.95, rough: 0.32, coat: 0.15 })), jacket: dbl(S.mat('#b4b8bd', { metal: 0.95, rough: 0.3, coat: 0.2 })), bell: dbl(S.mat('#a3a7ac', { metal: 0.95, rough: 0.34, coat: 0.1, bumpMap: ribs, bumpScale: 0.6 })),
            wall: dbl(S.mat('#9c8a7e', { metal: 0.9, rough: 0.36, coat: 0, bumpMap: ribs, bumpScale: 0.8 })), cut: dbl(S.mat('#b04a35', { rough: 0.6, coat: 0.1 })), cutCu: dbl(S.mat('#d98a57', { rough: 0.5, metal: 0.2, coat: 0.1 })), cool: dbl(S.mat('#3f9fb8', { rough: 0.35, coat: 0.5 })),
            ox: dbl(S.mat('#4f78c4', { rough: 0.35, coat: 0.5 })), dark: S.mat('#3b3f45', { metal: 0.75, rough: 0.42 }), steel: S.mat('#c8ccd1', { metal: 0.97, rough: 0.24, coat: 0.2 }), satin: S.mat('#aeb2b7', { metal: 0.92, rough: 0.42, coat: 0.1 }),
            gold: S.mat('#c7a35a', { metal: 0.9, rough: 0.34 }), foam: S.mat('#d8d4ca', { rough: 0.7, coat: 0.1 }),
          };
          const lat = (pts, o = {}) => new TH.LatheGeometry(pts.map(([x, r]) => new TH.Vector2(Math.max(r, 1e-4), x)), o.seg ?? 96, o.cut === false ? 0 : PI / 2, o.cut === false ? TAU : 1.5 * PI).rotateZ(-PI / 2);
          st.lathe = (pts, mat, o = {}) => { const m = new TH.Mesh(lat(pts, o), mat); m.castShadow = o.shadow !== false; m.receiveShadow = true; (o.parent ?? st.nz).add(m); return m; };
          // section faces between an inner and an outer profile, on the two planes of the cut (y = 0 above, z = 0 in front)
          st.section = (inner, outer, mat, parent) => {
            const pos = [], nor = [], idx = [], n = inner.length;
            for (const face of [0, 1]) { const b = pos.length / 3; for (let i = 0; i < n; i++) for (const q of [inner[i], outer[i]]) { pos.push(q[0], face ? -q[1] : -0.0006, face ? 0.0006 : q[1]); nor.push(0, face ? 0 : -1, face ? 1 : 0); } for (let i = 0; i < n - 1; i++) { const a = b + 2 * i; idx.push(a, a + 1, a + 3, a, a + 3, a + 2); } }
            const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new TH.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); g.setIndex(idx);
            const m = new TH.Mesh(g, mat); m.receiveShadow = true; parent.add(m); return m;
          };
          st.bolts = (list, r, h, mat, parent) => {   // hexagonal heads at [x, radius, angle] round the axis, or at [x, y, z] offsets
            const im = new TH.InstancedMesh(new TH.CylinderGeometry(r, r, h, 6).rotateZ(PI / 2), mat, list.length), mx = new TH.Matrix4(); list.forEach((q, i) => { mx.makeTranslation(q[0], q[1], q[2]); im.setMatrixAt(i, mx); }); im.castShadow = true; parent.add(im); return im;
          };
          const at = (d, ph) => [-d * Math.sin(ph), d * Math.cos(ph)];     // y, z at a distance d from the axis and an angle ph (the cut runs from 0 to 90 degrees)
          st.at = at;
          const Fx = -3.0 * RTS, Rc = 1.75 * RTS, tw = 0.075, X = (d) => Fx - d;
          st.fixed = new TH.Group(); S.add(st.fixed); const FX = { parent: st.fixed };
          // injector: face plate, hydrogen manifold, oxygen dome, all opened by the same cut
          st.lathe([[Fx, 0], [Fx, Rc]], st.M.copper, { ...FX, seg: 72 });
          st.lathe([[X(0.13), 0], [X(0.13), Rc]], st.M.jacket, { ...FX, seg: 72 });
          st.lathe([[X(0), Rc], [X(0.03), Rc], [X(0.03), Rc + 0.004], [X(0.13), Rc + 0.004]], st.M.cool, { ...FX, shadow: false });
          const dIn = L.seq(15, (i) => { const a = (i / 14) * PI / 2; return [X(0.16) - 0.2 * Math.sin(a), (Rc - 0.01) * Math.cos(a)]; }), dOut = L.seq(15, (i) => { const a = (i / 14) * PI / 2; return [X(0.16) - 0.245 * Math.sin(a), (Rc + 0.04) * Math.cos(a)]; });
          st.lathe(dIn, st.M.ox, { ...FX, shadow: false }); st.lathe(dOut, st.M.jacket, FX);
          st.lathe([[Fx + 0.0, Rc + tw], [X(0.02), Rc + tw], [X(0.02), Rc + 0.105], [X(0.075), Rc + 0.105], [X(0.075), Rc + 0.05], [X(0.1), Rc + 0.05], [X(0.1), Rc + 0.105], [X(0.155), Rc + 0.105], [X(0.155), Rc + 0.04], [X(0.16), Rc + 0.04]], st.M.jacket, FX);
          st.section([[Fx, 0], [X(0.03), 0]], [[Fx, Rc], [X(0.03), Rc]], st.M.cutCu, st.fixed); st.section([[X(0.03), 0], [X(0.13), 0]], [[X(0.03), Rc], [X(0.13), Rc]], st.M.cool, st.fixed);
          st.section([[X(0.13), 0], [X(0.16), 0]], [[X(0.13), Rc], [X(0.16), Rc]], st.M.cut, st.fixed);
          st.section([[Fx, Rc], [X(0.02), Rc], [X(0.0201), Rc], [X(0.0749), Rc], [X(0.075), Rc], [X(0.1), Rc], [X(0.1001), Rc], [X(0.1549), Rc], [X(0.155), Rc], [X(0.16), Rc - 0.01]], [[Fx, Rc + tw], [X(0.02), Rc + tw], [X(0.0201), Rc + 0.105], [X(0.0749), Rc + 0.105], [X(0.075), Rc + 0.05], [X(0.1), Rc + 0.05], [X(0.1001), Rc + 0.105], [X(0.1549), Rc + 0.105], [X(0.155), Rc + 0.04], [X(0.16), Rc + 0.04]], st.M.cut, st.fixed);
          st.section(dIn, dOut, st.M.cut, st.fixed);
          // coaxial injector posts, from the oxygen dome through the hydrogen manifold to the face
          const inj = []; for (const [rr, n] of [[0.045, 6], [0.095, 13], [0.145, 19], [0.195, 26], [0.245, 32], [0.295, 39]]) for (let i = 0; i < n; i++) { const th = (i / n) * TAU + 0.05; const p = th % TAU; if (p > PI / 2 + 0.03 && p < TAU - 0.03) { const [y, z] = at(rr, p); inj.push([Fx + 0.008, y, z]); } }
          { const im = new TH.InstancedMesh(new TH.CylinderGeometry(0.0105, 0.0105, 0.022, 14).rotateZ(PI / 2), st.M.steel, inj.length), mx = new TH.Matrix4(); inj.forEach((q, i) => { mx.makeTranslation(...q); im.setMatrixAt(i, mx); }); st.fixed.add(im); }
          { const rows = [0.045, 0.095, 0.145, 0.195, 0.245, 0.295], im = new TH.InstancedMesh(new TH.CylinderGeometry(0.0095, 0.0095, 0.13, 14).rotateZ(PI / 2), st.M.steel, 12), mx = new TH.Matrix4(); rows.forEach((r, i) => { mx.makeTranslation(X(0.08), -0.004, r); im.setMatrixAt(i, mx); mx.makeTranslation(X(0.08), -r, 0.004); im.setMatrixAt(6 + i, mx); }); st.fixed.add(im); }
          st.bolts(L.seq(36, (i) => PI / 2 + 0.08 + (i / 35) * (1.5 * PI - 0.16)).map((p) => [X(0.165), ...at(Rc + 0.076, p)]), 0.011, 0.022, st.M.dark, st.fixed);
          // turbopumps: turbine and preburner forward, pump stages behind, axes parallel to the engine
          const pump = (pts, d, ph, mat) => { const m = new TH.Mesh(lat(pts.map(([x, r]) => [Fx + x, r]), { cut: false, seg: 72 }), mat ?? st.M.steel), [y, z] = at(d, ph); m.position.set(0, y, z); m.castShadow = true; m.receiveShadow = true; st.fixed.add(m); return [y, z]; };
          const PF = [[-0.58, 0], [-0.575, 0.09], [-0.55, 0.15], [-0.5, 0.188], [-0.44, 0.2], [-0.42, 0.2], [-0.42, 0.25], [-0.375, 0.25], [-0.375, 0.2], [-0.33, 0.205], [-0.27, 0.235], [-0.2, 0.262], [-0.1, 0.272], [0, 0.262], [0.05, 0.235], [0.06, 0.235], [0.06, 0.285], [0.105, 0.285], [0.105, 0.232], [0.13, 0.232], [0.155, 0.256], [0.18, 0.264], [0.205, 0.256], [0.23, 0.232], [0.255, 0.232], [0.28, 0.258], [0.305, 0.266], [0.33, 0.258], [0.355, 0.234], [0.38, 0.24], [0.41, 0.278], [0.45, 0.295], [0.49, 0.278], [0.52, 0.225], [0.55, 0.18], [0.6, 0.15], [0.64, 0.145], [0.64, 0.185], [0.675, 0.185], [0.675, 0.0]];
          const PO = [[-0.5, 0], [-0.495, 0.08], [-0.47, 0.13], [-0.42, 0.165], [-0.36, 0.175], [-0.34, 0.175], [-0.34, 0.225], [-0.3, 0.225], [-0.3, 0.18], [-0.24, 0.2], [-0.16, 0.225], [-0.08, 0.225], [-0.04, 0.205], [-0.03, 0.205], [-0.03, 0.262], [0.015, 0.262], [0.015, 0.21], [0.06, 0.225], [0.11, 0.285], [0.17, 0.325], [0.23, 0.33], [0.29, 0.31], [0.34, 0.25], [0.38, 0.2], [0.42, 0.18], [0.42, 0.225], [0.46, 0.225], [0.46, 0.17], [0.52, 0.15], [0.56, 0.12], [0.57, 0]];
          const aF = -46 * DEG, aO = 163 * DEG, dF = 0.86, dO = 0.84, pF = pump(PF, dF, aF, st.M.steel), pO = pump(PO, dO, aO, st.M.satin);
          st.bolts([...L.seq(24, (i) => { const a = (i / 24) * TAU; return [Fx + 0.052, pF[0] + 0.262 * Math.cos(a), pF[1] + 0.262 * Math.sin(a)]; }), ...L.seq(22, (i) => { const a = (i / 22) * TAU; return [Fx - 0.038, pO[0] + 0.24 * Math.cos(a), pO[1] + 0.24 * Math.sin(a)]; }), ...L.seq(20, (i) => { const a = (i / 20) * TAU; return [Fx - 0.428, pF[0] + 0.228 * Math.cos(a), pF[1] + 0.228 * Math.sin(a)]; }), ...L.seq(18, (i) => { const a = (i / 18) * TAU; return [Fx - 0.348, pO[0] + 0.205 * Math.cos(a), pO[1] + 0.205 * Math.sin(a)]; })], 0.012, 0.018, st.M.dark, st.fixed);
          const pipe = (pts, r, mat, seg = 60) => { const g = new TH.TubeGeometry(new TH.CatmullRomCurve3(pts.map((p) => new TH.Vector3(...p)), false, 'centripetal'), seg, r, 24, false), m = new TH.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; st.fixed.add(m); return m; };
          st.pipe = pipe;
          const yz = (d, ph) => at(d, ph);
          // hot-gas ducts from each turbine into the hydrogen manifold of the injector
          for (const [ph, d, xs] of [[aF, dF, [-0.2, -0.045]], [aO, dO, [-0.13]]]) for (const x of xs) pipe([[Fx + x, ...yz(d - 0.2, ph)], [Fx + x * 0.6 - 0.03, ...yz(Rc + 0.16, ph)], [Fx - 0.088, ...yz(Rc + 0.03, ph)]], 0.07, st.M.satin, 20);
          // hydrogen from the pump to the coolant manifold behind the throat; oxygen from its pump to the dome
          const tF = aF - 58 * DEG, X1 = 0.34;
          pipe([[Fx + 0.45, ...yz(dF, aF - 17 * DEG)], [Fx + 0.6, ...yz(dF - 0.02, aF - 30 * DEG)], [X1 - 0.06, ...yz(dF - 0.2, aF - 45 * DEG)], [X1 + 0.02, ...yz(0.5, tF)]], 0.05, st.M.foam);
          pipe([[Fx + 0.2, ...yz(dO + 0.05, aO + 21 * DEG)], [Fx - 0.02, ...yz(dO + 0.03, aO + 32 * DEG)], [Fx - 0.3, ...yz(0.72, aO + 42 * DEG)], [Fx - 0.46, ...yz(0.4, aO + 44 * DEG)], [Fx - 0.4, ...yz(0.12, aO + 44 * DEG)], [Fx - 0.36, ...yz(0.02, aO + 44 * DEG)]], 0.055, st.M.foam);
          // low-pressure inlet ducts, coming down from the tanks
          pipe([[Fx + 0.66, ...yz(dF, aF)], [Fx + 0.8, ...yz(dF + 0.03, aF)], [Fx + 0.87, ...yz(dF + 0.2, aF)], [Fx + 0.76, ...yz(dF + 0.38, aF)], [Fx + 0.4, ...yz(dF + 0.42, aF)], [Fx - 0.2, ...yz(dF + 0.4, aF)], [Fx - 0.8, ...yz(dF + 0.36, aF)]], 0.085, st.M.foam, 90);
          pipe([[Fx + 0.55, ...yz(dO, aO)], [Fx + 0.68, ...yz(dO + 0.03, aO)], [Fx + 0.74, ...yz(dO + 0.18, aO)], [Fx + 0.64, ...yz(dO + 0.38, aO)], [Fx + 0.3, ...yz(dO + 0.44, aO)], [Fx - 0.2, ...yz(dO + 0.42, aO)], [Fx - 0.8, ...yz(dO + 0.36, aO)]], 0.085, st.M.foam, 90);
          for (const [d, ph] of [[dF + 0.4, aF], [dO + 0.42, aO]]) for (const x of [-0.12, -0.72]) { const m = new TH.Mesh(new TH.CylinderGeometry(0.118, 0.118, 0.04, 40).rotateZ(PI / 2), st.M.satin), [y, z] = yz(d - (x < -0.5 ? 0.035 : 0.0), ph); m.position.set(Fx + x, y, z); m.castShadow = true; st.fixed.add(m); }
          // small lines: igniter, drains and sensors
          for (const [a, b, r] of [[-20, 0.5, 0.011], [-70, 0.52, 0.013], [120, 0.5, 0.011], [140, 0.53, 0.013]]) pipe([[Fx - 0.285, ...yz(0.345, a * DEG)], [Fx - 0.2, ...yz(0.46, a * DEG)], [Fx + 0.05, ...yz(b, (a + 4) * DEG)], [Fx + 0.35, ...yz(b - 0.02, (a + 12) * DEG)], [0.0, ...yz(0.36, (a + 16) * DEG)]], r, st.M.gold, 60);
          // thrust cone and gimbal bearing
          st.lathe([[X(0.4), 0.1], [X(0.42), 0.13], [X(0.5), 0.13], [X(0.5), 0.17], [X(0.535), 0.17], [X(0.535), 0.1]], st.M.dark, { ...FX, cut: false, seg: 60 });
          { const b = new TH.Mesh(new TH.SphereGeometry(0.105, 40, 24), st.M.steel); b.position.set(X(0.56), 0, 0); b.castShadow = true; st.fixed.add(b); }
          st.lathe([[X(0.6), 0], [X(0.6), 0.09], [X(0.64), 0.105], [X(0.64), 0.23], [X(0.69), 0.23], [X(0.69), 0]], st.M.satin, { ...FX, cut: false, seg: 60 });
          st.bolts(L.seq(12, (i) => [X(0.635), ...at(0.19, (i / 12) * TAU)]), 0.014, 0.02, st.M.dark, st.fixed);
          st.nz = new TH.Group(); S.add(st.nz);
          // ----- the gas: a volume of revolution, marched through in the shader -----
          const NX = 420, NR = 40, half = TH.DataUtils.toHalfFloat, dat = new Uint16Array(NX * NR * 4), rad = new Uint16Array(NX * 4), mk = (d, w, h) => { const t = new TH.DataTexture(d, w, h, TH.RGBAFormat, TH.HalfFloatType); t.minFilter = t.magFilter = TH.LinearFilter; t.wrapS = t.wrapT = TH.ClampToEdgeWrapping; t.colorSpace = TH.NoColorSpace; t.needsUpdate = true; return t; };
          const tG = mk(dat, NX, NR), tR = mk(rad, NX, 1); S.disposers.push(() => { tG.dispose(); tR.dispose(); });
          const N3 = TH.TSL, uX0 = N3.uniform(0), uX1 = N3.uniform(1), uXe = N3.uniform(1), uRm = N3.uniform(1), steps = phone ? 26 : 44;
          const gm = new TH.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: TH.FrontSide });
          gm.colorNode = N3.Fn(() => {
            const { vec2, vec3, vec4, float } = N3, p0 = N3.positionWorld, rd = N3.normalize(p0.sub(N3.cameraPosition)).toVar();
            const a = rd.y.mul(rd.y).add(rd.z.mul(rd.z)).max(1e-5), b = p0.y.mul(rd.y).add(p0.z.mul(rd.z)), c = p0.y.mul(p0.y).add(p0.z.mul(p0.z)).sub(uRm.mul(uRm));
            const tc = b.negate().add(N3.sqrt(b.mul(b).sub(a.mul(c)).max(0))).div(a), sx = N3.select(rd.x.greaterThan(0), rd.x.max(1e-4), rd.x.min(-1e-4)), tx1 = N3.select(rd.x.greaterThan(0), uX1.sub(p0.x), uX0.sub(p0.x)).div(sx);
            const dt = N3.min(tc, tx1).max(0).div(steps).toVar(), jit = N3.interleavedGradientNoise(N3.screenCoordinate.xy), C = vec3(0).toVar(), A = float(0).toVar();
            N3.Loop(steps, ({ i }) => {
              const p = p0.add(rd.mul(dt.mul(float(i).add(jit)))).toVar(), u = p.x.sub(uX0).div(uX1.sub(uX0)), R = N3.texture(tR, vec2(u, 0.5)).level(0).r, r = N3.sqrt(p.y.mul(p.y).add(p.z.mul(p.z))).div(R).toVar();
              N3.If(r.greaterThan(1.015).and(p.x.lessThan(uXe)), () => { N3.Break(); });
              const s = N3.texture(tG, vec2(u, r.min(1))).level(0).toVar(), k = s.a.mul(N3.smoothstep(float(1), float(0.94), r)), al = float(1).sub(N3.exp(k.mul(dt).negate())).toVar();
              C.addAssign(s.rgb.mul(al).mul(float(1).sub(A))); A.addAssign(al.mul(float(1).sub(A)));
            });
            return vec4(C.div(A.max(1e-3)), A);
          })();
          if (S.dark && S.studio) S.studio.glow(gm, 0.35);
          st.gas = { NX, NR, half, dat, rad, tG, tR, uX0, uX1, uXe, uRm, mesh: new TH.Mesh(new TH.BufferGeometry(), gm), hull: new TH.Mesh(new TH.BufferGeometry(), gm) };
          for (const m of [st.gas.mesh, st.gas.hull]) { m.renderOrder = 2; m.userData.noOcclude = true; m.frustumCulled = false; S.add(m); }
          // streaks that follow the gas: length and speed both go with the local gas speed
          const hs = (i, k) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); }, NP = phone ? 150 : 260;
          st.parts = L.seq(NP, (i) => ({ q: Math.sqrt((i * 0.6710436) % 1) * 0.86, ph: (i * 0.8191725 % 1) * TAU, s: hs(i, 3) }));
          const sm = new TH.MeshBasicMaterial({ transparent: true, opacity: 0.92, depthWrite: false });
          st.streak = new TH.InstancedMesh(new TH.CapsuleGeometry(0.0065, 1, 3, 8).rotateZ(PI / 2), sm, NP); st.streak.frustumCulled = false; st.streak.renderOrder = 4; st.streak.userData.noOcclude = true; st.streak.setColorAt(0, new TH.Color(1, 1, 1)); S.add(st.streak);
          st.hdl = S.handle([Ln, 0, Re], { c: 'hl', r: 0.07, plane: [[0, 1, 0], [0, 0, 0]], label: tx`\(\varepsilon\)`, onDrag: (q) => {
            const e = clamp(Math.round(Math.pow(1 + (Math.max(0, q.x) * Math.tan(15 * DEG)) / (0.8 * RTS), 2)), 4, 80);
            st.ctx.set('eps', e); return [bellLength(e, RTS), 0, Math.sqrt(e) * RTS];
          } });
          const o = { small: true }, [yp, zp] = pF, [yo, zo] = pO;
          st.lab = {
            pump: S.label(T('fuel turbopump', '燃料ターボポンプ'), [Fx - 0.95, yp, zp + 0.62], { ...o, to: [Fx - 0.15, yp - 0.05, zp + 0.26] }),
            oxp: S.label(T('oxygen turbopump', '酸素ターボポンプ'), [Fx - 1.0, yo, zo - 0.75], { ...o, to: [Fx + 0.12, yo - 0.2, zo - 0.2] }),
            ch: S.label(T('combustion chamber', '燃焼室'), phone ? [0.62, 0, 1.36] : [0.16, 0, 1.12], { ...o, align: phone ? undefined : 'middle', to: [Fx + 0.36, -0.02, 0.1] }),
            th: S.label(T('throat', 'スロート'), [0.12, -0.2, -0.78], { ...o, align: 'middle', to: [0, -RTS, -0.02] }),
            cool: S.label(T('hydrogen in the cooling channels', '冷却流路の水素'), [0.9, 0, 1.15], { ...o, align: 'middle', to: [0.9, 0, 0.6] }),
            md: S.label(T('Mach disk', 'マッハディスク'), [0, 0, 0], { ...o, align: 'middle', to: [0, 0, 0] }),
          };
          if (phone) { st.lab.cool.show(false); st.lab.oxp.show(false); st.lab.th.show(false); }
          st.anim = (d) => { const sp = st.speed; if (!sp) return; for (const p of st.parts) { p.s += d * sp(p.s); if (p.s > 1) p.s -= 1; } st.place?.(); };
          S.canvas.addEventListener('pointerup', () => setTimeout(() => st.refit?.(), 30));
          S.animate((dt) => { if (S.reduced()) return false; st.anim(Math.min(dt, 0.05)); st.ease?.(dt); return true; });
        },
        update(S) {
          const TH = S.THREE, N2 = st.N, e2 = N2.eps, P = contour(e2, RTS), Ln2 = bellLength(e2, RTS), Re2 = Math.sqrt(e2) * RTS, at = st.at;
          if (st.builtEps !== e2) {
            st.builtEps = e2;
            for (const m of [...st.nz.children]) { st.nz.remove(m); m.geometry?.dispose(); }
            // wall: liner or tube wall, coolant, outer shell; the whole wall thins towards the lip
            const t = (x) => (x < 0.1 ? 0.075 : lerp(0.075, 0.052, clamp((x - 0.1) / Math.max(Ln2 - 0.1, 0.01), 0, 1))), off = (k) => P.map(([x, r], i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = t(x) * k; return i === 0 || i === P.length - 1 ? [x, r + d] : [x - (d * (b[1] - a[1])) / dl, r + (d * (b[0] - a[0])) / dl]; });
            const w0 = P, w1 = off(0.3), w2 = off(0.62), w3 = off(1), xJ = 1.9 * RTS, iJ = Math.max(2, P.findIndex((q) => q[0] > xJ)), jr = radiusAt(P, xJ);
            st.lathe(w0.slice(0, iJ + 1), st.M.copper, { shadow: false }); st.lathe(w0.slice(iJ), st.M.wall, { shadow: false }); st.lathe(w3.slice(0, iJ + 1), st.M.jacket); st.lathe(w3.slice(iJ), st.M.bell, { seg: 120 });
            st.section(w0.slice(0, iJ + 1), w1.slice(0, iJ + 1), st.M.cutCu, st.nz); st.section(w0.slice(iJ), w1.slice(iJ), st.M.cut, st.nz); st.section(w1, w2, st.M.cool, st.nz); st.section(w2, w3, st.M.cut, st.nz);
            const band = (x, w, h, mat, r = radiusAt(P, x) + t(x) * 0.9) => { const x0 = x - w / 2, x1 = x + w / 2, a = radiusAt(P, clamp(x0, P[0][0], Ln2)) + t(x) * 0.85, b = radiusAt(P, clamp(x1, P[0][0], Ln2)) + t(x) * 0.85, top = Math.max(a, b) + h; st.lathe([[x0, a], [x0, top], [x1, top], [x1, b]], mat, { seg: 120 }); st.section([[x0, a], [x1, b]], [[x0, top], [x1, top]], st.M.cut, st.nz); return top; };
            if (Ln2 > xJ + 0.35) {                    // the bolted joint between chamber and nozzle, and the stiffening bands of the bell
              const top = band(xJ, 0.05, 0.075, st.M.satin); st.bolts(L.seq(48, (i) => [xJ + 0.03, ...at(top - 0.028, PI / 2 + 0.05 + (i / 47) * (1.5 * PI - 0.1))]), 0.012, 0.02, st.M.dark, st.nz);
              const nB = Math.max(1, Math.round((Ln2 - xJ) / 0.42)); for (let i = 1; i < nB; i++) band(xJ + ((Ln2 - xJ) * i) / nB, 0.03, 0.026, st.M.jacket);
            }
            // coolant manifolds behind the throat and at the lip, joined by three feed pipes along the bell
            const ring = (x, rr, tube, mat) => { const g = new TH.TorusGeometry(rr, tube, 24, 120, 1.5 * PI).rotateY(PI / 2).rotateX(-PI / 2), m = new TH.Mesh(g, mat); m.position.x = x; m.castShadow = true; m.receiveShadow = true; st.nz.add(m); for (const f of [0, 1]) { const d = new TH.Mesh(new TH.CircleGeometry(tube, 28), st.M.cool); if (f) { d.position.set(x, -rr, 0.0008); } else { d.rotation.x = PI / 2; d.position.set(x, -0.0008, rr); } st.nz.add(d); } return m; };
            const xM = Math.min(0.36, Ln2 * 0.55), rM = radiusAt(P, xM) + t(xM) + 0.045; ring(xM, rM, 0.048, st.M.satin);
            const rL = Re2 + t(Ln2) + 0.02; ring(Ln2 - 0.03, rL, 0.046, st.M.satin);
            for (const ph of [128, 208, 292]) { const pts = L.seq(9, (i) => { const x = lerp(xM, Ln2 - 0.03, i / 8), r = i === 0 ? rM : i === 8 ? rL : radiusAt(P, x) + t(x) + 0.085; return [x, ...at(r, ph * DEG)]; }), m = new TH.Mesh(new TH.TubeGeometry(new TH.CatmullRomCurve3(pts.map((p) => new TH.Vector3(...p)), false, 'centripetal'), 60, 0.032, 18, false), st.M.steel); m.castShadow = true; m.receiveShadow = true; st.nz.add(m); }
            st.hdl.at([Ln2, 0, Re2]);
            const xc = clamp(Ln2 * 0.56, 0.3, 1.9), rc = radiusAt(P, xc) + 0.03; st.lab.cool.set(e2 < 14 ? [xc + 0.9, 0, rc + 0.85] : [xc, 0, rc + 0.5]); st.lab.cool.point([xc, 0, rc]);
          }
          // ----- gas: color and strength on a grid of (x, r / R) -----
          const G = st.gas, sc = RTS / RT, Lp = N2.mode === 'fan' ? 3.0 * Math.max(1, Re2) : clamp(N2.x1 * sc * 1.75, 2.2, 5.2), X0 = P[0][0] + 0.02, X1 = Ln2 + Lp, tb = st.tab;
          const tabAt = (x) => { const xr = x / RTS; let i = 1; while (i < tb.length - 1 && tb[i].x < xr) i++; const a = tb[i - 1], b = tb[i], f = clamp((xr - a.x) / Math.max(1e-9, b.x - a.x), 0, 1); return { T: lerp(a.T, b.T, f), p: lerp(a.p, b.p, f), u: lerp(a.u, b.u, f) }; };
          const lin = new TH.Color(), rhoE = pRatio(N2.Me) / tRatio(N2.Me); let Rm = 0;
          for (let i = 0; i < G.NX; i++) {
            const x = lerp(X0, X1, (i + 0.5) / G.NX), inN = x < Ln2, R = inN ? radiusAt(P, x) * 0.985 : plumeR(N2, x - Ln2, sc); Rm = Math.max(Rm, R); G.rad[4 * i] = G.half(R); G.rad[4 * i + 3] = G.half(1);
            const q = inN ? tabAt(x) : null, rho = inN ? (q.p / N2.pc) / (q.T / GAS.Tc) : 0, fade = inN ? 1 : 1 - Math.pow(clamp((x - Ln2) / Lp, 0, 1), 2.2), edge = inN ? 0 : clamp((x - Ln2) / (2.2 * Lp), 0, 1);
            for (let j = 0; j < G.NR; j++) {
              const qr = (j + 0.5) / G.NR, g = inN ? { T: q.T, rho } : plumeGas(N2, x - Ln2, qr, sc), c = hotRGB(g.T); lin.setRGB(c[0], c[1], c[2], TH.SRGBColorSpace);
              const mixE = 1 - edge * Math.pow(qr, 3), k = 5.2 * Math.pow(Math.max(g.rho, 1e-7), 0.52) * fade * mixE * (N2.mode === 'fan' && !inN ? 1.25 : 1), o = 4 * (j * G.NX + i);
              G.dat[o] = G.half(lin.r); G.dat[o + 1] = G.half(lin.g); G.dat[o + 2] = G.half(lin.b); G.dat[o + 3] = G.half(Math.min(k, 9));
            }
          }
          G.tG.needsUpdate = true; G.tR.needsUpdate = true; G.uX0.value = X0; G.uX1.value = X1; G.uXe.value = Ln2; G.uRm.value = Rm * 1.02; void rhoE;
          const shell = (m, pts) => { m.geometry.dispose(); m.geometry = new TH.LatheGeometry(pts.map(([x, r]) => new TH.Vector2(Math.max(r, 1e-4), x)), 72).rotateZ(-PI / 2); };
          shell(G.mesh, [[X0, 0], [X0, P[0][1] * 0.98], ...P.filter((q) => q[0] > X0).map(([x, r]) => [Math.min(x, Ln2 - 0.002), r * 0.98]), [Ln2 - 0.002, 0]]);
          // the plume's hull never dips, so a line of sight enters it once
          { let top = 0; const h = L.seq(40, (i) => [Ln2 + 0.002 + (Lp * i) / 39, plumeR(N2, (Lp * i) / 39, sc) * 1.01]); for (const q of h) top = Math.max(top, q[1]); shell(G.hull, [[Ln2 + 0.002, 0], [Ln2 + 0.002, top], [X1, top], [X1, 0]]); }
          const D0 = machDisk(N2, 0, sc), shown = !!D0 && D0.s < Lp * 0.92;
          st.lab.md.show(shown); if (shown) { st.lab.md.set([Ln2 + D0.s, 0, plumeR(N2, D0.s, sc) + 0.42 * Math.max(1, Re2 * 0.8)]); st.lab.md.point([Ln2 + D0.s, 0, D0.r * 0.8]); }
          // ----- streaks -----
          const uE = N2.Ve, xOf = (s) => X0 + s * (X1 - X0), uAt = (x) => (x >= Ln2 ? uE : tabAt(x).u), rAt = (x) => (x < Ln2 ? radiusAt(P, x) * 0.93 : plumeR(N2, x - Ln2, sc) * 0.9), TAt = (x, q) => (x < Ln2 ? tabAt(x).T : plumeGas(N2, x - Ln2, q, sc).T);
          st.speed = (s) => ((0.1 + (0.95 * uAt(xOf(s))) / uE) / (X1 - X0)) * 2.0;
          const mx = new TH.Matrix4(), qt = new TH.Quaternion(), sv = new TH.Vector3(), pv = new TH.Vector3(), dv = new TH.Vector3(), ex = new TH.Vector3(1, 0, 0), col = new TH.Color(), white = new TH.Color(1, 1, 1);
          st.place = () => {
            st.parts.forEach((p, i) => {
              const x = xOf(p.s), len = 0.02 + (0.17 * uAt(x)) / uE, xa = Math.max(X0 + 0.02, x - len / 2), xb = Math.min(X1, x + len / 2), ra = p.q * rAt(xa), rb = p.q * rAt(xb), cy = -Math.sin(p.ph), cz = Math.cos(p.ph);
              dv.set(xb - xa, (rb - ra) * cy, (rb - ra) * cz); const l = dv.length(); pv.set((xa + xb) / 2, ((ra + rb) / 2) * cy, ((ra + rb) / 2) * cz);
              const end = x > Ln2 ? 1 - Math.pow((x - Ln2) / Lp, 3) : 1; mx.compose(pv, qt.setFromUnitVectors(ex, dv.normalize()), sv.set(l, 0.35 + 0.65 * end, 0.35 + 0.65 * end)); st.streak.setMatrixAt(i, mx);
              const c = hotRGB(TAt(x, p.q)); col.setRGB(c[0], c[1], c[2], TH.SRGBColorSpace).lerp(white, S.dark ? 0.45 : x > Ln2 ? 0.0 : 0.45); st.streak.setColorAt(i, col);
            });
            st.streak.instanceMatrix.needsUpdate = true; st.streak.instanceColor.needsUpdate = true;
          };
          st.place();
          // keep engine and plume framed as the bell grows; never while the lip is being dragged
          st.refit = () => {
            if (S.wrap.classList.contains('is-dragging')) return;
            const e = st.N.eps; if (st.camEps === undefined) st.camEps = 30 === e ? 30 : null; if (st.camEps === e) return;
            const phone2 = S.wrap.clientWidth < 560, A = st.camNow ?? engineCam(st.camFrom ?? e, phone2), B = engineCam(e, phone2), pos = S.camera.position.clone(), tg = S.controls.target.clone();
            const kA = new TH.Vector3(...A.p).distanceTo(new TH.Vector3(...A.t)), kB = new TH.Vector3(...B.p).distanceTo(new TH.Vector3(...B.t)), off2 = pos.sub(tg).multiplyScalar(kB / kA), t2 = new TH.Vector3(...B.t);
            S.look(B.p, B.t, true); S.camera.position.copy(t2).add(off2); S.controls.target.copy(t2); S.controls.update(); st.camNow = B; st.camEps = e;
            G.hull.visible = G.mesh.visible = false; S.fitStage(); G.hull.visible = G.mesh.visible = true;
          };
          if (st.camNow === undefined) { st.camNow = engineCam(e2, S.wrap.clientWidth < 560); S.look(st.camNow.p, st.camNow.t, true); st.camEps = e2; G.hull.visible = G.mesh.visible = false; S.fitStage(); G.hull.visible = G.mesh.visible = true; } else st.refit();
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const P = contour(eps, 1), Lx = P[P.length - 1][0], sc = RTS / RT, Rtop = Math.max(6.5, Math.sqrt(eps) * 1.35);
          const f2 = L.fig(st.v3, { x: [P[0][0] - 0.5, Lx + 24], y: [-Rtop, Rtop], equal: true, axes: false, grid: false, maxH: 340 });
          f2.raster((x, y) => { const pl = L.colours().plate, inN = x < Lx, s = (x - Lx) * RTS, R = inN ? radiusAt(P, x) : plumeR(N, s, sc) / RTS, q = Math.abs(y) / R; if (x < P[0][0] || q > 1) return pl; let g; if (inN) { const Mx = machFromArea(Math.max(1, R * R), x > 0); g = { T: GAS.Tc * tRatio(Mx), rho: pRatio(Mx) / tRatio(Mx) }; } else g = plumeGas(N, s, q, sc); const a = clamp(1.6 * Math.pow(g.rho, 0.3), 0, 0.9) * (inN ? 1 : clamp(1 - (x - Lx) / 24, 0, 1)), c = hotRGB(g.T); return [0, 1, 2].map((k) => lerp(pl[k], 255 * c[k], a)); }, { res: 3 });
          for (const sg of [1, -1]) f2.line(P.map(([x, r]) => [x, sg * r]), { c: 'ink', w: 2.6 });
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
      const f = L.fig(c1, { x: xr, y: [0, ymax], pad: { l: c1.clientWidth < 520 ? 38 : 48, r: 22, t: 14, b: 44 }, aspect: 0.78, maxH: 420, xlabel: T(tx`payload fraction \(\pi=m_{\rm pay}/m_0\)`, tx`ペイロード比 \(\pi=m_{\rm pay}/m_0\)`), ylabel: tx`\(\Delta v\) (km/s)`, ticksX: [0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2].map((p) => [lx(p), `${fmt(p * 100, p < 0.01 ? 1 : 0)}%`]) });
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
      L.h('p', 'lab-cap', c2, T(tx`The same lift-off mass flown as one stage and as two. Heights are masses: propellant (blue) drains at a steady rate, and the two-stage vehicle drops its empty first stage, so it stops accelerating dead structure. Below: speed against the mass ratio so far, with no gravity or drag. Each burn climbs at the same slope, and dropping a stage jumps to the right without losing speed.`, tx`同じ打ち上げ質量を、1 段式と 2 段式で飛ばします。高さは質量を表します。推進剤（青）は一定の割合で減っていき、2 段式は空になった 1 段目を切り離すので、不要になった構造を加速し続けずにすみます。下の図は、ここまでの質量比に対する速さで、重力と抗力は無視しています。どの燃焼も同じ傾きで上がり、段を切り離すと速さを失わずに右へ跳びます。`));
      const fr = L.fig(c2, { x: [0, 12.6], y: [-2.3, 8.6], equal: true, axes: false, grid: false, maxH: 340 });
      const B1 = burn(c, s, pi, 1), B2 = burn(c, s, pi, 2), B3 = burn(c, s, pi, 3), lr = (q) => Math.log10(1 / q[3]);
      const xm = Math.max(...[B1, B2, B3].map((B) => lr(B.pts[B.pts.length - 1]))) * 1.04;
      const fv = L.fig(c2, { x: [0, xm], y: [0, Math.max(d2, d3) * kms * 1.12], aspect: 0.5, maxH: 220, xlabel: T(tx`mass ratio so far \(m_0/m\) (log scale)`, tx`ここまでの質量比 \(m_0/m\)（対数目盛）`), ylabel: tx`\(v\) (km/s)`, ticksX: [1, 2, 5, 10, 20, 50, 100, 200, 500].filter((k) => Math.log10(k) <= xm).map((k) => [Math.log10(k), String(k)]) });
      fv.hline(LEO, { c: 'muted', dash: '6 4', layer: 'under' });
      const lam2 = Math.sqrt(pi), H = 6.6, WD = 1.7;
      // stacks [mass share, kind] from the bottom up: kind 0 structure, 1 propellant, 2 payload
      const stack1 = [[s * (1 - pi), 0, 0], [(1 - s) * (1 - pi), 1, 0], [pi, 2, -1]];
      const stack2 = [[s * (1 - lam2), 0, 0], [(1 - s) * (1 - lam2), 1, 0], [s * (1 - lam2) * lam2, 0, 1], [(1 - s) * (1 - lam2) * lam2, 1, 1], [pi, 2, -1]];
      const bell = (cx, y, w, o) => fr.poly([[cx - w * 0.22, y], [cx - w * 0.3, y - 0.12], [cx - w * 0.5, y - 0.42], [cx + w * 0.5, y - 0.42], [cx + w * 0.3, y - 0.12], [cx + w * 0.22, y]], { c: 'ink', fill: 'ink', fo: 0.75, w: 0.8, layer: 'over', ...o });
      const drawStack = (cx, stack, N, b, v) => {
        // propellant burned by stage, at overall fraction b
        const x0 = cx - WD / 2, props = stack.filter((q) => q[1] === 1).map((q) => q[0]), tot = props.reduce((a, q) => a + q, 0);
        let left = b * tot; const used = props.map((p) => { const u = Math.min(p, left); left -= u; return u; });
        const gone = used.map((u, k) => u >= props[k] - 1e-12 && k < N - 1);
        const tank = (y, m, u, op = 1) => { fr.rect(x0, y, WD, m * H, { c: 'muted', fill: 'plate', fo: 1, w: 1.1, op, layer: 'over' }); fr.rect(x0, y, WD, Math.max(0, (m - u) * H), { c: 'c1', fill: 'c1', fo: 0.6, nostroke: true, op, layer: 'over' }); };
        const eng = (y, m, op = 1) => { fr.rect(x0, y, WD, Math.max(m * H, 0.07), { c: 'ink', fill: 'muted', fo: 0.85, w: 1, op, layer: 'over' }); };
        // the empty first stage, dropped and falling behind
        if (gone[0]) { const fall = clamp((b * tot - props[0]) / Math.max(1e-9, tot - props[0]), 0, 1), yd = -0.35 * fall, X = x0, xs = X + 2.3 + 0.5 * fall, st0 = stack[0][0], pr = stack[1][0]; fr.rect(xs, yd + st0 * H, WD, pr * H, { c: 'muted', fill: 'plate', fo: 0.6, w: 1, op: 0.55, layer: 'over' }); fr.rect(xs, yd, WD, Math.max(st0 * H, 0.07), { c: 'muted', fill: 'muted', fo: 0.7, w: 1, op: 0.55, layer: 'over' }); bell(xs + WD / 2, yd, 0.9, { op: 0.4 }); }
        const y0 = gone[0] ? (stack[0][0] + stack[1][0]) * H : 0; let y = y0;
        if (b < 1) { const fl = 0.95 + 0.14 * Math.sin(b * 90); fr.poly([[cx - 0.36, y0 - 0.42], [cx - 0.22, y0 - 0.42 - 0.6 * fl], [cx, y0 - 0.42 - 1.05 * fl], [cx + 0.22, y0 - 0.42 - 0.6 * fl], [cx + 0.36, y0 - 0.42]], { c: 'c2', fill: 'c2', fo: 0.75, w: 0.6, layer: 'over' }); }
        bell(cx, y0, 0.9);
        for (const [m, kind, k] of stack) {
          if (k >= 0 && gone[k]) continue;
          if (kind === 1) { tank(y, m, used[k]); y += m * H; } else if (kind === 0) { eng(y, m); y += Math.max(m * H, 0.07); }
        }
        // payload (its height is its mass too) inside the nose fairing
        const hp = Math.max(pi * H, 0.1), nose = L.seq(13, (i) => { const u = i / 12; return [x0 + (WD / 2) * u, y + 1.05 * Math.sqrt(1 - (1 - u) * (1 - u))]; });
        fr.poly([...nose, ...nose.slice().reverse().map(([x, yy]) => [2 * cx - x, yy])], { c: 'ink', fill: 'plate', fo: 1, w: 1.1, layer: 'over' });
        fr.rect(cx - 0.45, y + 0.02, 0.9, Math.min(0.78, hp * WD / 0.9), { c: 'hl', fill: 'hl', fo: 0.95, w: 0.8, layer: 'over' });
        fr.text(cx, -2.12, tx`\(${fmt(v * kms, 1)}\) km/s`, { small: true, layer: 'over' });
      };
      fr.text(2.6, 8.1, T('one stage', '1 段式'), { small: true, layer: 'main' }); fr.text(7.6, 8.1, T('two stages', '2 段式'), { small: true, layer: 'main' });
      const speedAt = (B, b) => { let q = B.pts[0]; for (const p of B.pts) if (p[0] <= b + 1e-9) q = p; return q[1]; };
      const frame = (b) => {
        fr.clear('over'); fv.clear('over');
        drawStack(2.6, stack1, 1, b, speedAt(B1, b)); drawStack(7.6, stack2, 2, b, speedAt(B2, b));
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
      ctx.state.anim = L.animator(ctx.host, (dt, t, lab) => { const b = t > 1e5 ? 0.94 : clamp(t / 6, 0, 1); frame(b); lab.textContent = T(`${fmt(b * 100, 0)}% of propellant burned`, `推進剤の ${fmt(b * 100, 0)}% を燃焼`); return t < 6; }, { autoplay: false, once: true, initialT: 1e6, duration: 6 });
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
      for (const [x, y] of [fp, op]) { for (let k = 0; k < 6; k++) { const a = (k * TAU) / 6; f.line(L.seq(7, (i) => { const q = i / 6, r = 0.1 + 0.25 * q, th = a + 0.9 * q; return [x + r * Math.cos(th), y + r * Math.sin(th)]; }), { c: 'ink', w: 1.3 }); } f.dot(x, y, { c: 'ink', r: 2.6, layer: 'main' }); }
      f.poly([[tb[0] - 0.55, tb[1] - 0.3], [tb[0] - 0.55, tb[1] + 0.3], [tb[0] + 0.55, tb[1] + 0.55], [tb[0] + 0.55, tb[1] - 0.55]], { c: 'c2', fill: 'plate', w: 2 });
      f.text(tb[0] - (kind === 0 ? 0 : 0.2), tb[1] - 0.8, T('turbine', 'タービン'), { small: true, anchor: kind === 0 ? 'middle' : 'end', layer: 'main' });
      f.text(fp[0], fp[1] - 0.75, T('fuel pump', '燃料ポンプ'), { small: true, layer: 'main' }); f.text(op[0], op[1] - 0.75, T('oxygen pump', '酸素ポンプ'), { small: true, layer: 'main' });
      const rt0 = 0.27, wall = contour(9, rt0).map(([x, r]) => [r, 2.02 - x]), yE = wall[wall.length - 1][1], rE = wall[wall.length - 1][0], side = (k, d) => wall.map(([r, y]) => [5 + k * (r + d), y]);
      f.poly([...side(-1, 0), ...side(1, 0).reverse()], { c: 'c2', fill: 'c2', fo: 0.16, w: 0.1 }); for (const k of [-1, 1]) f.line(side(k, 0), { c: 'ink', w: 2.4 }); f.line([[side(-1, 0)[0][0], wall[0][1]], [side(1, 0)[0][0], wall[0][1]]], { c: 'ink', w: 3.4 });
      f.text(5.0, 2.42, T('chamber', '燃焼室'), { small: true, layer: 'main' });
      const pipe = (pts, col, w = 2.2) => f.line(pts, { c: col, w, arrow: true });
      const fuelOut = [fp[0] - 0.45, fp[1]], oxOut = [op[0] + 0.45, op[1]];
      // oxygen to the injector (all cycles)
      pipe([oxOut, [9.3, 4.2], [9.3, 3.2], [5.25, 3.2], [5.25, 2.88]], 'c1');
      // the coolant enters at the lip and climbs the wall on both sides to the injector end
      const jac = (k) => side(k, 0.1).slice().reverse(), top = side(-1, 0.1)[0];
      const jacket = (col) => { pipe([[fuelOut[0], fuelOut[1]], [0.7, 4.2], [0.7, yE + 0.12], [5 - rE - 0.16, yE + 0.12]], col); for (const k of [-1, 1]) f.line(jac(k), { c: col, w: 2.4 }); f.line([[5 - rE - 0.1, yE - 0.1], [5 + rE + 0.1, yE - 0.1]], { c: col, w: 1.4, dash: '3 3' }); f.text(4.0, 1.35, T('cooling jacket', '冷却ジャケット'), { small: true, anchor: 'end', c: col, layer: 'main' }); };
      if (kind === 0) {
        const gg = [5.0, 5.6];
        f.rect(gg[0] - 0.35, gg[1] - 0.3, 0.7, 0.6, { c: 'c2', fill: 'c2', fo: 0.25, w: 1.6 }); f.text(gg[0], gg[1] + 0.55, T('gas generator', 'ガス発生器'), { small: true, layer: 'main' });
        pipe([[fp[0] + 0.3, fp[1] + 0.35], [3.2, 5.6], [gg[0] - 0.35, 5.6]], 'c3', 1.4); pipe([[op[0] - 0.3, op[1] + 0.35], [6.8, 5.6], [gg[0] + 0.35, 5.6]], 'c1', 1.4);
        pipe([[gg[0], gg[1] - 0.3], [tb[0], tb[1] + 0.55]], 'c2');
        pipe([[tb[0] + 0.55, tb[1] - 0.2], [6.4, 3.75], [6.4, 1.0], [7.3, 0.55]], 'c2'); f.text(9.9, 0.05, T('dumped overboard', '機外へ捨てる'), { small: true, anchor: 'end', c: 'c2', layer: 'main' });
        jacket('c3'); f.line([top, [top[0], 3.05], [4.75, 3.05], [4.75, 2.88]], { c: 'c3', w: 2.2, arrow: true });
        f.text(gg[0] + 0.45, gg[1] - 0.42, tx`\(${fmt(C.f * 100, 1)}\%\)`, { small: true, anchor: 'start', layer: 'main' });
      } else if (kind === 1) {
        const pb = [5.0, 5.6];
        f.rect(pb[0] - 0.35, pb[1] - 0.3, 0.7, 0.6, { c: 'c2', fill: 'c2', fo: 0.25, w: 1.6 }); f.text(pb[0], pb[1] + 0.55, T('preburner', 'プリバーナー'), { small: true, layer: 'main' });
        jacket('c3'); f.line([top, [top[0], 3.1], [3.4, 3.1], [3.4, 5.6], [pb[0] - 0.35, 5.6]], { c: 'c3', w: 2.2, arrow: true });
        pipe([[op[0] - 0.3, op[1] + 0.35], [6.8, 5.6], [pb[0] + 0.35, 5.6]], 'c1', 1.4);
        pipe([[pb[0], pb[1] - 0.3], [tb[0], tb[1] + 0.55]], 'c2'); pipe([[tb[0], tb[1] - 0.55], [tb[0], 2.9]], 'c2', 2.6);
      } else {
        jacket('c3'); f.line([top, [top[0], 3.1], [3.4, 3.1], [3.4, 5.4], [tb[0], 5.4], [tb[0], tb[1] + 0.55]], { c: 'c3', w: 2.2, arrow: true });
        pipe([[tb[0], tb[1] - 0.55], [tb[0], 2.9]], 'c3', 2.6); f.text(3.55, 4.95, T('warm hydrogen', '温まった水素'), { small: true, anchor: 'start', c: 'c3', layer: 'main' });
      }
      f.text(fp[0], fp[1] + 0.62, C.ok ? tx`\(${fmt(C.pump / 1e6, 1)}\ \mathrm{MPa}\)` : '', { small: true, anchor: 'end', dx: -6, layer: 'main' });
      f.text(tb[0] + 0.68, tb[1] + (kind === 0 ? 0.4 : 0.62), tx`\(${fmt(C.Tt, 0)}\ \mathrm{K}\)`, { small: true, anchor: 'start', layer: 'main' });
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
