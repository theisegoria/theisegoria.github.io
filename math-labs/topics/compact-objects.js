'use strict';
(() => {
  const L = window.Lab, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180, LN10 = Math.LN10;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM), cgs units ----------------
   * 1. Landau's estimate: N electrons in a uniform sphere of radius R. Fermi momentum x = pF/(me c) with
   *    R = (hbar/(me c x)) (9 pi N/4)^(1/3). Mean kinetic energy per electron (units me c^2) is the Fermi-sphere
   *    average 3/x^3 int_0^x (sqrt(1+t^2)-1) t^2 dt; gravity per electron is -(3/5) G M mu_e m_u / R = -g x with
   *    g = (3/4)(M/M_L)^(2/3). A minimum of e(x) = <eps>(x) - g x exists only for g < 3/4, i.e. M < M_L.
   * 2. Hydrostatic structure: Tolman-Oppenheimer-Volkoff (GR, energy density e) against Newtonian (rest mass rho),
   *    for the ideal neutron Fermi gas (Oppenheimer-Volkoff 1939) and the SLy piecewise polytrope of Read et al. (2009)
   *    with a single crust piece. Integrated outward in the EOS variable s (x for the Fermi gas, rho for SLy).
   * 3. Pulsars: rotating magnetic dipole. psi = angle between the line of sight and a magnetic pole, beam half-angle
   *    rho = 1.5 sqrt(r_em / R_LC); spin-down B = 3.2e19 sqrt(P Pdot) G, tau = P/(2 Pdot), Edot = 4 pi^2 I Pdot / P^3.
   */
  const G = 6.6743e-8, C = 2.99792458e10, HB = 1.054571817e-27, ME = 9.1093837e-28, MU = 1.66053907e-24, MN = 1.67492750e-24, MSUN = 1.98841e33, KM = 1e5, YR = 3.15576e7;

  // ---- 1. Landau's argument
  const avgKin = (x) => (x < 0.02 ? 0.3 * x * x - (3 * x ** 4) / 56 : (3 / x ** 3) * ((x * (2 * x * x + 1) * Math.sqrt(1 + x * x) - Math.asinh(x)) / 8 - x ** 3 / 3));
  const dKin = (x) => (3 / x) * (Math.sqrt(1 + x * x) - 1 - avgKin(x));
  const nElectrons = (M, mue) => (M * MSUN) / (mue * MU);
  const gGrav = (M, mue) => (0.6 * G * M * MSUN * mue * MU) / (HB * C * Math.cbrt((9 * PI * nElectrons(M, mue)) / 4));
  const landauMass = (mue) => Math.pow(0.75 / gGrav(1, mue), 1.5);
  const chandraMass = (mue) => ((Math.sqrt(3 * PI) / 2) * 2.01824 * Math.pow((HB * C) / G, 1.5)) / (mue * MU) ** 2 / MSUN;
  const radiusOf = (x, M, mue) => (HB * Math.cbrt((9 * PI * nElectrons(M, mue)) / 4)) / (ME * C * x);   // cm
  const energyPer = (x, M, mue) => avgKin(x) - gGrav(M, mue) * x;                                     // me c^2
  function xEq(M, mue) {
    const g = gGrav(M, mue);
    if (g >= 0.75) return Infinity;
    let a = -8, b = 10;
    for (let i = 0; i < 120; i++) { const m = (a + b) / 2; if (dKin(Math.exp(m)) < g) a = m; else b = m; }
    return Math.exp((a + b) / 2);
  }

  // ---- 2. neutron star structure
  function neutronGas() {
    const lam = HB / (MN * C), u = (MN * C * C) / lam ** 3 / (8 * PI * PI);
    return {
      name: 'n',
      P: (x) => (x < 1e-3 ? ((u * 8) / 15) * x ** 5 : u * (x * Math.sqrt(1 + x * x) * ((2 * x * x) / 3 - 1) + Math.asinh(x))),
      e: (x) => u * (x * Math.sqrt(1 + x * x) * (1 + 2 * x * x) - Math.asinh(x)),
      rho: (x) => (MN * x ** 3) / (3 * PI * PI * lam ** 3),
      dP: (x) => (MN * C * C * x ** 4) / (3 * PI * PI * lam ** 3 * Math.sqrt(1 + x * x)),
      s: (rho) => Math.cbrt((rho * 3 * PI * PI * lam ** 3) / MN),
    };
  }
  function piecewise(lp1, g1, g2, g3) {
    const K0 = 3.59389e13, G0 = 1.35692, r1 = 10 ** 14.7, r2 = 1e15, p1 = 10 ** lp1;
    const K1 = p1 / r1 ** g1, K2 = p1 / r1 ** g2, K3 = K2 * r2 ** (g2 - g3), r0 = Math.pow(K0 / K1, 1 / (g1 - G0));
    const Ks = [K0, K1, K2, K3], Gs = [G0, g1, g2, g3], bd = [r0, r1, r2], a = [0];
    for (let i = 1; i < 4; i++) a[i] = a[i - 1] + (Ks[i - 1] * bd[i - 1] ** (Gs[i - 1] - 1)) / ((Gs[i - 1] - 1) * C * C) - (Ks[i] * bd[i - 1] ** (Gs[i] - 1)) / ((Gs[i] - 1) * C * C);
    const pc = (r) => (r < r0 ? 0 : r < r1 ? 1 : r < r2 ? 2 : 3);
    return {
      name: 'sly', r0,
      P: (r) => { const i = pc(r); return Ks[i] * r ** Gs[i]; },
      e: (r) => { const i = pc(r); return (1 + a[i]) * r * C * C + (Ks[i] * r ** Gs[i]) / (Gs[i] - 1); },
      rho: (r) => r, dP: (r) => { const i = pc(r); return Gs[i] * Ks[i] * r ** (Gs[i] - 1); }, s: (r) => r,
    };
  }
  const EOS = [piecewise(34.384, 3.005, 2.988, 2.851), neutronGas()];
  function star(E, rhoc, gr, keep) {
    const f = (r, s, m) => {
      const P = E.P(s), e = E.e(s), rho = E.rho(s);
      const dPdr = gr ? (-G * (e / (C * C) + P / (C * C)) * (m + (4 * PI * r ** 3 * P) / (C * C))) / (r * r * (1 - (2 * G * m) / (r * C * C))) : (-G * m * rho) / (r * r);
      return [dPdr / E.dP(s), 4 * PI * r * r * (gr ? e / (C * C) : rho)];
    };
    const sc = E.s(rhoc), Pc = E.P(sc), dc = gr ? E.e(sc) / (C * C) : E.rho(sc);
    let r = 1, s = sc, m = (4 / 3) * PI * dc;
    const prof = keep ? [[0, 1, 1, 0]] : null;
    for (let it = 0; it < 40000; it++) {
      const k1 = f(r, s, m), h = Math.min(2e4, (0.02 * s) / Math.max(Math.abs(k1[0]), 1e-300), 0.05 * r + 50);
      const k2 = f(r + h / 2, s + (h / 2) * k1[0], m + (h / 2) * k1[1]);
      const k3 = f(r + h / 2, s + (h / 2) * k2[0], m + (h / 2) * k2[1]);
      const k4 = f(r + h, s + h * k3[0], m + h * k3[1]);
      const sn = s + (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), mn = m + (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
      if (!(sn > 0) || E.P(sn) < 1e-11 * Pc) break;
      r += h; s = sn; m = mn;
      if (keep) prof.push([r / KM, E.P(s) / Pc, (gr ? E.e(s) / (C * C) : E.rho(s)) / dc, m / MSUN]);
    }
    const M = m / MSUN, R = r / KM;
    if (keep) for (const p of prof) p[3] /= M;
    return { M, R, rhoc, gr, prof, comp: (G * m) / (r * C * C) };
  }
  const LG0 = 14.3, LG1 = 16.2;
  const curveCache = {};
  function curves(ei) {
    if (curveCache[ei]) return curveCache[ei];
    const E = EOS[ei], gr = [], nw = [];
    for (let lg = LG0; lg <= LG1 + 1e-9; lg += 0.02) { gr.push({ lg, ...star(E, 10 ** lg, true) }); nw.push({ lg, ...star(E, 10 ** lg, false) }); }
    let im = 0; gr.forEach((p, i) => { if (p.M > gr[im].M) im = i; });
    return (curveCache[ei] = { gr, nw, im, max: gr[im] });
  }
  const redshift = (comp) => 1 / Math.sqrt(1 - 2 * comp) - 1;

  // ---- 3. pulsars
  const IMOM = 1e45, REM = 3e7;
  const bField = (P, Pd) => 3.2e19 * Math.sqrt(P * Pd);
  const ageYr = (P, Pd) => P / (2 * Pd) / YR;
  const edot = (P, Pd) => (4 * PI * PI * IMOM * Pd) / P ** 3;
  const rLC = (P) => (C * P) / TAU;                         // cm
  const beamRho = (P) => { const R = rLC(P); return 1.5 * Math.sqrt(Math.min(REM, 0.2 * R) / R); };   // rad
  const cosPsi = (ph, al, ze) => Math.cos(al) * Math.cos(ze) + Math.sin(al) * Math.sin(ze) * Math.cos(ph);
  const intensity = (ph, al, ze, rho) => { const c = clamp(cosPsi(ph, al, ze), -1, 1), a = Math.acos(c), b = PI - a; return Math.exp(-LN10 * (a / rho) ** 2) + Math.exp(-LN10 * (b / rho) ** 2); };
  function pulseWidth(al, ze, rho) {   // degrees of rotation the main beam is seen (edge at 10% intensity); NaN if missed
    const s = Math.sin(al) * Math.sin(ze);
    if (s < 1e-12) return Math.acos(clamp(Math.cos(al - ze), -1, 1)) < rho ? 360 : NaN;
    const q = (Math.cos(rho) - Math.cos(al) * Math.cos(ze)) / s;
    if (q > 1) return NaN;
    if (q < -1) return 360;
    return (2 * Math.acos(q)) / DEG;
  }
  const PULSARS = [
    { n: 'Crab', P: 0.0334, Pd: 4.21e-13 }, { n: 'Vela', P: 0.0893, Pd: 1.25e-13 },
    { n: 'B1919+21', P: 1.3373, Pd: 1.348e-15 }, { n: 'J0437−4715', P: 0.005757, Pd: 5.73e-20 },
  ];

  const M = { G, C, MSUN, KM, avgKin, dKin, nElectrons, gGrav, landauMass, chandraMass, radiusOf, energyPer, xEq, EOS, star, curves, redshift, bField, ageYr, edot, rLC, beamRho, cosPsi, intensity, pulseWidth, PULSARS };
  (window.LabModels = window.LabModels || {})['compact-objects'] = M;
  if (!L.fig) return; // model-only load (checks)
  const T = L.T, fmt = L.fmt;
  const sci = (v, d = 2) => { const e = Math.floor(Math.log10(Math.abs(v))), m = v / 10 ** e; return e >= -1 && e <= 3 ? fmt(Number(v.toPrecision(d + 1)), Math.max(0, d - e)) : tx`${fmt(m, d)}\times10^{${e}}`; };

  /* ================= 1. Landau's argument: the Fermi sphere against gravity (3D) ================= */
  const MUES = [2, 2.15];
  const RF = 1.25;   // Fermi sphere radius in the scene
  const LATTICE = (() => {   // momentum states on a cubic lattice inside the sphere, the half toward the viewer cut away
    const a = 0.16, out = [];
    for (let i = -8; i <= 8; i++) for (let j = 0; j <= 8; j++) for (let k = -8; k <= 8; k++) {
      const p = [i * a, j * a, k * a], r = Math.hypot(...p);
      if (r <= RF) out.push(p);
    }
    return out;
  })();
  function landauState(v) {
    const mue = MUES[Math.round(v.mue ?? 0)] ?? 2, Mm = v.M, x = 10 ** v.lx, xe = xEq(Mm, mue), ML = landauMass(mue);
    return { mue, Mm, x, xe, ML, MCh: chandraMass(mue), R: radiusOf(x, Mm, mue) / KM, Re: Number.isFinite(xe) ? radiusOf(xe, Mm, mue) / KM : 0, e: energyPer(x, Mm, mue), g: gGrav(Mm, mue), N: nElectrons(Mm, mue) };
  }
  function drawEnergy(host, s, ctx) {
    const xs = L.sample(Math.log(0.03), Math.log(60), 260, (t) => Math.exp(t)).map(([, x]) => x);
    const pts = xs.map((x) => [Math.log10(radiusOf(x, s.Mm, s.mue) / KM), energyPer(x, s.Mm, s.mue), avgKin(x), -s.g * x]);
    const lo0 = Math.min(...pts.map((p) => p[1])), lo = lo0 < 0 ? lo0 * 1.25 : -0.1, hi = Math.max(0.12, Math.abs(lo) * 0.9);
    const x0 = Math.min(...pts.map((p) => p[0])), x1 = Math.max(...pts.map((p) => p[0]));
    const tk = []; for (let k = Math.ceil(x0); k <= Math.floor(x1); k++) tk.push([k, k === 0 ? '1' : k === 1 ? '10' : `10${'⁰¹²³⁴⁵⁶'[k]}`]);
    const f = L.fig(host, { x: [x0, x1], y: [lo, hi], aspect: 0.78, maxH: 430, xlabel: T(tx`radius \(R\) (km, log scale)`, tx`半径 \(R\)（km、対数目盛）`), ylabel: T(tx`energy per electron \(/\,m_ec^2\)`, tx`電子 1 個あたりのエネルギー \(/\,m_ec^2\)`), ticksX: tk });
    const inY = (p, i) => p[i] >= lo && p[i] <= hi;
    f.hline(0, { c: 'muted', w: 1, layer: 'under' });
    f.line(pts.filter((p) => inY(p, 2)).map((p) => [p[0], p[2]]), { c: 'c2', w: 1.6, dash: '5 4' });
    f.line(pts.filter((p) => inY(p, 3)).map((p) => [p[0], p[3]]), { c: 'c3', w: 1.6, dash: '5 4' });
    f.line(pts.filter((p) => inY(p, 1)).map((p) => [p[0], p[1]]), { c: 'c1', w: 3 });
    if (s.Re > 0) {
      const lr = Math.log10(s.Re), ee = energyPer(s.xe, s.Mm, s.mue);
      f.vline(lr, { c: 'c4', w: 1.2, dash: '3 4', layer: 'under' });
      f.dot(lr, ee, { c: 'c4', r: 5, layer: 'main' });
      f.text(lr, hi, T('equilibrium', '平衡'), { c: 'c4', small: true, anchor: 'start', dx: 5, dy: 14, layer: 'main' });
    }
    const lr = Math.log10(s.R), ey = clamp(s.e, lo, hi);
    if (ctx) f.handle(lr, ey, { c: 'hl', axis: 'x', bounds: [x0, x1, lo, hi], label: T('radius', '半径'),
      onDrag: (X) => { const x = (HB * Math.cbrt((9 * PI * s.N) / 4)) / (ME * C * 10 ** X * KM); ctx.set('lx', clamp(Math.round(Math.log10(x) * 100) / 100, -1.3, 1.7)); } });
    else f.dot(lr, ey, { c: 'hl', r: 6 });
    return f;
  }
  D['co-fermi-landau'] = {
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
      }
      const s = landauState(v);
      st.s = s;
      L.setText(st.cap1, T(tx`The occupied electron states in momentum space \((p_x,p_y,p_z)\), the half facing you cut away. In units of the Fermi momentum the lattice of states never changes as the star is squeezed; what moves is the orange sphere \(p=m_ec\), where electrons turn relativistic. Color is the speed \(v/c\). Drag the gold knob to compress the star.`, tx`運動量空間 \((p_x,p_y,p_z)\) で占有された電子の状態です（手前の半分を切り取っています）。フェルミ運動量を単位にすると、星を圧縮しても状態の格子は変わりません。動くのは、電子が相対論的になる橙色の球 \(p=m_ec\) です。色は速さ \(v/c\) を表します。金色のつまみをドラッグして星を圧縮してください。`));
      L.setText(st.cap2, T(tx`Energy per electron against the star's radius, for \(M=${fmt(s.Mm, 2)}\,M_\odot\). Kinetic (orange, dashed) and gravitational (teal, dashed) add to the total (blue). Drag the gold point.`, tx`\(M=${fmt(s.Mm, 2)}\,M_\odot\) の星の、電子 1 個あたりのエネルギーと半径の関係です。運動エネルギー（橙の破線）と重力エネルギー（青緑の破線）の和が全エネルギー（青）です。金色の点をドラッグしてください。`));
      st.g.replaceChildren(); st.leg.replaceChildren();
      drawEnergy(st.g, s, ctx);
      L.legend(st.leg, [{ c: 'c1', label: T('total energy per electron', '電子 1 個あたりの全エネルギー') }, { c: 'c2', dash: true, label: T(tx`kinetic, Fermi-sphere average \(\langle\varepsilon\rangle\)`, tx`運動エネルギー（フェルミ球の平均 \(\langle\varepsilon\rangle\)）`) }, { c: 'c3', dash: true, label: T(tx`gravitational, \(-\tfrac35GM\mu_em_u/R\)`, tx`重力エネルギー \(-\tfrac35GM\mu_em_u/R\)`) }, { c: 'c4', kind: 'dot', label: T('minimum: the equilibrium star', '最小点：平衡の星') }, { c: 'hl', kind: 'dot', label: T('this radius', 'この半径') }]);
      const vF = s.x / Math.sqrt(1 + s.x * s.x);
      ctx.readout([
        { k: T(tx`Fermi momentum \(x=p_F/m_ec\)`, tx`フェルミ運動量 \(x=p_F/m_ec\)`), v: tx`\(${fmt(s.x, 3)}\)`, tone: 'key' },
        { k: T(tx`radius \(R\)`, tx`半径 \(R\)`), v: tx`\(${fmt(s.R, 0)}\) km` },
        { k: T(tx`fastest electrons \(v_F/c\)`, tx`最も速い電子 \(v_F/c\)`), v: tx`\(${fmt(vF, 3)}\)` },
        { k: T('equilibrium radius', '平衡半径'), v: s.Re > 0 ? tx`\(${fmt(s.Re, 0)}\) km, \(x=${fmt(s.xe, 2)}\)` : T('none: collapse', 'なし：崩壊'), tone: s.Re > 0 ? 'good' : 'warn' },
        { k: T(tx`Landau mass \(M_L\) / Chandrasekhar \(M_{\rm Ch}\)`, tx`ランダウ質量 \(M_L\) / チャンドラセカール質量 \(M_{\rm Ch}\)`), v: tx`\(${fmt(s.ML, 3)}\) / \(${fmt(s.MCh, 3)}\,M_\odot\)` },
      ], s.Re > 0
        ? T(tx`Squeezing raises the kinetic energy faster than gravity gains while the electrons are slow, so the curve has a floor. Its bottom is the white dwarf of this mass.`, tx`電子が遅いうちは、圧縮による運動エネルギーの増加が重力による利得より速いので、曲線には底があります。その底がこの質量の白色矮星です。`)
        : T(tx`Above \(M_L\) both terms scale as \(1/R\) once the electrons are relativistic, gravity wins, and the energy falls without limit as the star shrinks: no equilibrium exists.`, tx`\(M_L\) を超えると、電子が相対論的になった後は両方の項が \(1/R\) に比例し、重力が勝ちます。星が縮むほどエネルギーは際限なく下がり、平衡は存在しません。`));
      const paint = (S) => {
        const xx = st.s.x, cols = LATTICE.map((p) => { const q = (Math.hypot(...p) / RF) * xx; return S.cmap.warm(clamp(q / Math.sqrt(1 + q * q), 0, 1)); });
        st.pts.update(LATTICE, cols);
        const rr = RF / xx, show = rr < 2.7;
        st.rest.visible = show; st.rest.scale.setScalar(Math.max(0.01, rr));
        const kp = clamp(rr, 0.35, 2.7);
        st.knob.at([kp, -0.12, 0]);
        st.lRest.set([kp + 0.12, -0.2, 0.32], show ? 'p = mc' : '');
        S.invalidate();
      };
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.86, maxH: 470, camera: [3.6, -4.6, 2.9], target: [0, 0, 0], fov: 34,
        label: T('3D: the Fermi sphere of the electrons in momentum space. Drag to rotate; drag the gold knob to change the compression.', '3D：運動量空間の電子のフェルミ球。ドラッグで回転、金色のつまみで圧縮を変えられます。'),
        init(S) {
          st.flat = false;
          st.pts = S.points(LATTICE, { max: LATTICE.length, r: 0.04, colours: LATTICE.map(() => S.colour('c1')), rough: 0.3 });
          st.shell = S.surface((t, w) => [RF * Math.sin(t) * Math.cos(w), RF * Math.sin(t) * Math.sin(w), RF * Math.cos(t)], { u: [0, PI], v: [0, PI], nu: 40, nv: 60, c: 'c1', opacity: 0.14, rough: 0.2 });
          const TH = S.THREE;
          st.rest = new TH.Group(); S.add(st.rest);
          for (const k of [0, 1, 2]) {
            const ring = S.tube(L.sample(0, TAU, 97, (t) => (k === 0 ? [Math.cos(t), Math.sin(t), 0] : k === 1 ? [Math.cos(t), 0, Math.sin(t)] : [0, Math.cos(t), Math.sin(t)])).map((p) => p), { r: 0.012, c: 'c2', closed: true });
            st.rest.add(ring);
          }
          S.lines([[[-1.9, 0, 0], [1.9, 0, 0]], [[0, -1.9, 0], [0, 1.9, 0]], [[0, 0, -1.7], [0, 0, 1.7]]], { c: 'ink', opacity: 0.4 });
          S.label(T('Fermi surface', 'フェルミ面'), [-0.8, 0.5, 1.15], { small: true, c: 'c1' });
          st.lRest = S.label('', [1, -1, 0], { small: true, c: 'c2' });
          st.knob = S.handle([1, -0.12, 0], { c: 'hl', r: 0.08, plane: [[0, 0, 1], [0, 0, 0]], onDrag: (q) => {
            const along = clamp(q.x, 0.35, 2.7), xx = RF / along;
            ctx.set('lx', clamp(Math.round(Math.log10(xx) * 100) / 100, -1.3, 1.7));
            return [along, -0.12, 0];
          } });
          paint(S);
        },
        update(S) { paint(S); },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f = L.fig(st.v3, { x: [-1.6, 1.6], y: [-1.6, 1.6], equal: true, axes: false, maxH: 380 });
          const xx = st.s.x;
          for (const p of LATTICE) if (Math.abs(p[1]) < 0.01) { const q = (Math.hypot(...p) / RF) * xx; f.dot(p[0], p[2], { c: q / Math.sqrt(1 + q * q) > 0.5 ? 'c2' : 'c1', r: 3 }); }
          f.circle(0, 0, RF, { c: 'c1', w: 2 });
          if (RF / xx < 1.55) f.circle(0, 0, RF / xx, { c: 'c2', w: 1.6, dash: true });
          f.text(0, -1.5, T(tx`slice \(p_y=0\); dashed: \(p=m_ec\)`, tx`断面 \(p_y=0\)、破線は \(p=m_ec\)`), { small: true, c: 'muted' });
        },
      });
    },
  };

  /* ================= 2. Neutron star structure: TOV against Newton ================= */
  const RX = [5, 21], MY = [0, 2.6];
  D['co-tov'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const ei = Math.round(v.eos ?? 0), cv = curves(ei), E = EOS[ei], rhoc = 10 ** v.lrc;
      const sg = star(E, rhoc, true, true), sn = star(E, rhoc, false, true);
      const stable = v.lrc <= cv.max.lg + 1e-9;
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Mass against radius, one star per central density. General relativity (blue) bends the curve over at a maximum mass; Newtonian gravity with the same matter (orange, dashed) does not. Drag the gold star along the curve.`, tx`中心密度ごとに一つの星をとった、質量と半径の関係です。一般相対論（青）では曲線が最大質量で折り返しますが、同じ物質でもニュートン重力（橙の破線）では折り返しません。金色の星を曲線に沿ってドラッグしてください。`));
      const f = L.fig(c1, { x: RX, y: MY, aspect: 0.8, maxH: 440, xlabel: T(tx`radius \(R\) (km)`, tx`半径 \(R\)（km）`), ylabel: T(tx`mass \(M/M_\odot\)`, tx`質量 \(M/M_\odot\)`) });
      f.rect(RX[0], 2.01, RX[1] - RX[0], 0.14, { c: 'c4', fill: true, fo: 0.13, nostroke: true, layer: 'under' });
      f.text(RX[1], 2.15, 'PSR J0740+6620', { c: 'c4', small: true, anchor: 'end', dx: -4, dy: -5, layer: 'main' });
      const inb = (p) => p.R >= RX[0] && p.R <= RX[1] && p.M <= MY[1];
      const seg = (arr) => { const out = []; let cur = []; for (const p of arr) { if (inb(p)) cur.push([p.R, p.M]); else if (cur.length) { out.push(cur); cur = []; } } if (cur.length) out.push(cur); return out; };
      for (const s of seg(cv.nw)) f.line(s, { c: 'c2', w: 1.8, dash: '6 4' });
      for (const s of seg(cv.gr.slice(0, cv.im + 1))) f.line(s, { c: 'c1', w: 3 });
      for (const s of seg(cv.gr.slice(cv.im))) f.line(s, { c: 'c1', w: 2, dash: '2 4' });
      if (inb(cv.max)) { f.dot(cv.max.R, cv.max.M, { c: 'c1', r: 5, layer: 'main' }); f.text(cv.max.R, cv.max.M, T(tx`\(M_{\max}=${fmt(cv.max.M, 2)}\)`, tx`\(M_{\max}=${fmt(cv.max.M, 2)}\)`), { c: 'c1', small: true, anchor: 'start', dx: 8, dy: -6, layer: 'main' }); }
      const hx = clamp(sg.R, RX[0], RX[1]), hy = clamp(sg.M, MY[0], MY[1]);
      f.handle(hx, hy, { c: 'hl', label: T('star', '星'), bounds: [RX[0], RX[1], MY[0], MY[1]], onDrag: (x, y) => {
        let b = cv.gr[0], bd = 1e9; for (const p of cv.gr) { const d = ((p.R - x) / 16) ** 2 + ((p.M - y) / 2.6) ** 2; if (d < bd) { bd = d; b = p; } }
        ctx.set('lrc', Math.round(b.lg * 100) / 100);
      } });
      const Rmax = Math.min(30, Math.max(sg.R, sn.R) * 1.05);
      L.h('p', 'lab-cap', c2, T(tx`Inside this star, from center to surface: density (blue) and enclosed mass \(m(r)/M\) (teal); solid for general relativity, dashed for the Newtonian star of the same central density. Press Play to build the star shell by shell.`, tx`この星の内部、中心から表面まで：密度（青）と内側の質量 \(m(r)/M\)（青緑）。実線は一般相対論、破線は同じ中心密度のニュートン重力の星です。Play を押すと、星を殻ごとに積み上げます。`));
      const g = L.fig(c2, { x: [0, Rmax], y: [0, 1.14], aspect: 0.7, maxH: 380, xlabel: T(tx`\(r\) (km)`, tx`\(r\)（km）`), ylabel: tx`\(\rho/\rho_c,\ m/M\)`, ticksY: [[0, '0'], [0.5, '0.5'], [1, '1']] });
      const draw = (u) => {
        g.clear('over');
        const rr = u * Rmax, cut = (pr, i) => pr.filter((p) => p[0] <= rr).map((p) => [p[0], p[i]]);
        g.line(cut(sn.prof, 2), { c: 'c1', w: 1.6, dash: '6 4', layer: 'over' }); g.line(cut(sn.prof, 3), { c: 'c3', w: 1.6, dash: '6 4', layer: 'over' });
        g.line(cut(sg.prof, 2), { c: 'c1', w: 2.8, layer: 'over' }); g.line(cut(sg.prof, 3), { c: 'c3', w: 2.8, layer: 'over' });
        if (u < 1) g.seg([rr, 0], [rr, 1.14], { c: 'hl', w: 1.4, dash: '4 3', layer: 'over' });
        else { g.seg([sg.R, 0], [sg.R, 1.14], { c: 'muted', w: 1, dash: '2 4', layer: 'over' }); g.text(sg.R, 1.12, 'R', { c: 'muted', small: true, anchor: 'start', dx: 4, dy: 12, layer: 'over', math: true }); }
      };
      const bar = L.h('div', '', c2);
      ctx.state.anim = L.animator(bar, (dt, t) => { const u = Math.min(1, t / 3); draw(u); return u < 1; }, { autoplay: false, once: true, initialT: 99, playLabel: T('Play: build the star', '再生：星を積み上げる') });
      const leg = L.h('div', '', ctx.host);
      L.legend(leg, [{ c: 'c1', label: T('general relativity (TOV)', '一般相対論（TOV）') }, { c: 'c2', dash: true, label: T('Newtonian gravity, same matter', 'ニュートン重力（同じ物質）') }, { c: 'c3', label: T(tx`enclosed mass \(m(r)/M\)`, tx`内側の質量 \(m(r)/M\)`) }, { c: 'c4', kind: 'fill', label: T(tx`heaviest measured pulsar, \(2.08\pm0.07\,M_\odot\)`, tx`測定された最も重いパルサー \(2.08\pm0.07\,M_\odot\)`) }]);
      ctx.readout([
        { k: T(tx`mass \(M\), radius \(R\)`, tx`質量 \(M\)、半径 \(R\)`), v: tx`\(${fmt(sg.M, 3)}\,M_\odot\), \(${fmt(sg.R, 2)}\) km`, tone: 'key' },
        { k: T(tx`compactness \(GM/Rc^2\)`, tx`コンパクトさ \(GM/Rc^2\)`), v: tx`\(${fmt(sg.comp, 3)}\)` },
        { k: T(tx`surface redshift \(z\)`, tx`表面での赤方偏移 \(z\)`), v: tx`\(${fmt(redshift(sg.comp), 3)}\)` },
        { k: T('Newtonian star, same center', '同じ中心のニュートン重力の星'), v: tx`\(${fmt(sn.M, 3)}\,M_\odot\), \(${fmt(sn.R, 2)}\) km` },
        { k: T(tx`maximum mass \(M_{\max}\)`, tx`最大質量 \(M_{\max}\)`), v: T(tx`\(${fmt(cv.max.M, 3)}\,M_\odot\) at \(${fmt(cv.max.R, 2)}\) km`, tx`\(${fmt(cv.max.M, 3)}\,M_\odot\)（\(R=${fmt(cv.max.R, 2)}\) km）`), tone: stable ? 'good' : 'warn' },
      ], stable
        ? T(tx`On the rising branch \(dM/d\rho_c>0\): a small squeeze adds mass the star can carry, so it is stable. The central density is \(${sci(rhoc)}\ \mathrm{g\,cm^{-3}}\).`, tx`上昇する枝 \(dM/d\rho_c>0\) にあります。少し圧縮すると星が支えられる質量が増えるので、安定です。中心密度は \(${sci(rhoc)}\ \mathrm{g\,cm^{-3}}\) です。`)
        : T(tx`Past the maximum \(dM/d\rho_c<0\): squeezing lowers the mass the star can hold, so the fundamental radial mode is unstable and the star would collapse to a black hole.`, tx`最大値を過ぎて \(dM/d\rho_c<0\) です。圧縮すると支えられる質量が減るので、基本動径モードが不安定になり、星はブラックホールに崩壊します。`));
    },
  };

  /* ================= 3. Pulsars: the lighthouse and its spin-down (3D) ================= */
  const PHO = 25 * DEG;   // azimuth of the line of sight, across the camera's view
  const PX = [-3, 1.3], PY = [-21, -10];
  const PLAB = { Crab: { a: 'end', dx: -7, dy: -4 }, Vela: { a: 'start', dx: 7, dy: 12 }, 'B1919+21': { a: 'start', dx: 7, dy: 4 }, 'J0437−4715': { a: 'start', dx: 7, dy: 4 } };
  function pulsarState(v) {
    const P = 10 ** v.lp, Pd = 10 ** v.lpd, al = v.alpha * DEG, ze = v.zeta * DEG, rho = beamRho(P);
    return { P, Pd, al, ze, rho, B: bField(P, Pd), tau: ageYr(P, Pd), Ed: edot(P, Pd), RL: rLC(P) / KM, W: pulseWidth(al, ze, rho), Wi: pulseWidth(PI - al, ze, rho) };
  }
  function drawProfile(host, s) {
    const f = L.fig(host, { x: [-180, 540], y: [0, 1.25], aspect: 0.36, maxH: 210, xlabel: T(tx`rotation phase \(\phi\) (degrees)`, tx`自転の位相 \(\phi\)（度）`), ylabel: T('intensity', '強度'), ticksX: [[-180, '−180'], [0, '0'], [180, '180'], [360, '360'], [540, '540']], ticksY: [[0, '0'], [1, '1']] });
    const pts = L.sample(-180, 540, 721, (d) => [d, Math.min(1.2, intensity(d * DEG, s.al, s.ze, s.rho))]);
    f.area(pts, { c: 'c1', base: 0, fo: 0.18 }); f.line(pts, { c: 'c1', w: 2.2 });
    if (!(pts.some((p) => p[1] > 0.1))) f.text(360, 0.6, T('the beam never sweeps across the Earth', 'ビームは地球を横切りません'), { c: 'c2', small: true, anchor: 'middle', layer: 'main' });
    return f;
  }
  function drawPPdot(host, s, ctx) {
    const f = L.fig(host, { x: PX, y: PY, aspect: 0.66, maxH: 330, xlabel: T(tx`period \(\log_{10}P\) (s)`, tx`周期 \(\log_{10}P\)（s）`), ylabel: T(tx`\(\log_{10}\dot P\)`, tx`\(\log_{10}\dot P\)`) });
    const clipLine = (fy) => L.sample(PX[0], PX[1], 60, (x) => [x, fy(x)]).filter((p) => p[1] >= PY[0] && p[1] <= PY[1]);
    for (const k of [8, 10, 12, 14]) {
      const fy = (x) => 2 * (k - Math.log10(3.2e19)) - x;
      f.line(clipLine(fy), { c: 'c3', w: 1, dash: '4 4', layer: 'under' });
      if (k > 8) f.text(1.25, fy(1.25), tx`\(10^{${k}}\,\mathrm G\)`, { c: 'c3', small: true, anchor: 'end', dx: -2, dy: -6, layer: 'main' });
    }
    for (const k of [3, 5, 7, 9]) {
      const fy = (x) => x - Math.log10(2 * 10 ** k * YR);
      f.line(clipLine(fy), { c: 'c4', w: 1, dash: '2 4', layer: 'under' });
      f.text(-1.9, fy(-1.9), tx`\(10^{${k}}\) yr`, { c: 'c4', small: true, anchor: 'end', dx: -4, dy: -4, layer: 'main' });
    }
    for (const p of PULSARS) {
      const x = Math.log10(p.P), y = Math.log10(p.Pd), o = PLAB[p.n];
      f.dot(x, y, { c: 'ink', r: 3.5, hollow: true, layer: 'main' });
      f.text(x, y, p.n, { c: 'ink', small: true, anchor: o.a, dx: o.dx, dy: o.dy, layer: 'main' });
    }
    const hx = clamp(Math.log10(s.P), PX[0], PX[1]), hy = clamp(Math.log10(s.Pd), PY[0], PY[1]);
    if (ctx) f.handle(hx, hy, { c: 'hl', label: T('pulsar', 'パルサー'), bounds: [-2.8, 1.2, -21, -11], onDrag: (x, y) => { ctx.set('lp', Math.round(x * 100) / 100, true); ctx.set('lpd', Math.round(y * 100) / 100); } });
    else f.dot(hx, hy, { c: 'hl', r: 6 });
    return f;
  }
  const magDir = (al, ph) => [Math.sin(al) * Math.cos(PHO + ph), Math.sin(al) * Math.sin(PHO + ph), Math.cos(al)];
  D['co-pulsar'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      st.anim?.stop();
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1); st.bar = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g1 = L.h('div', '', st.c2);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
        st.phase = 0;
      }
      const s = pulsarState(v);
      st.s = s;
      L.setText(st.cap1, T(tx`A neutron star of radius 12 km spinning about the vertical axis, its dipole field tilted by \(\alpha=${fmt(v.alpha, 0)}^\circ\). Radio beams (gold) leave both magnetic poles; the blue arrow points to the Earth at \(\zeta=${fmt(v.zeta, 0)}^\circ\) from the spin axis. Drag the gold knob on the pole to tilt the field. Field lines and beams are not to scale.`, tx`半径 12 km の中性子星が鉛直軸のまわりに自転し、双極子磁場が \(\alpha=${fmt(v.alpha, 0)}^\circ\) 傾いています。電波ビーム（金色）は両方の磁極から出ます。青い矢印は自転軸から \(\zeta=${fmt(v.zeta, 0)}^\circ\) の方向にある地球を指します。磁極の金色のつまみをドラッグして磁場を傾けてください。磁力線とビームは縮尺どおりではありません。`));
      L.setText(st.cap2, T(tx`What a radio telescope records over two turns: a pulse each time a beam's cone sweeps across the line of sight. The gold line is the current phase.`, tx`電波望遠鏡が 2 回転の間に記録するもの：ビームの円錐が視線を横切るたびにパルスが現れます。金色の線は現在の位相です。`));
      L.setText(st.cap3, T(tx`The \(P\)–\(\dot P\) diagram. Dashed lines of constant surface field \(B\) (teal) and characteristic age \(\tau\) (violet). Drag the gold pulsar.`, tx`\(P\)–\(\dot P\) 図です。表面磁場 \(B\) が一定の破線（青緑）と、特性年齢 \(\tau\) が一定の破線（紫）を描いています。金色のパルサーをドラッグしてください。`));
      st.g1.replaceChildren(); st.g2.replaceChildren(); st.leg.replaceChildren();
      const pf = drawProfile(st.g1, s);
      drawPPdot(st.g2, s, ctx);
      L.legend(st.leg, [{ c: 'hl', kind: 'fill', label: T('radio beams from the magnetic poles', '磁極から出る電波ビーム') }, { c: 'c3', label: T('closed dipole field lines', '閉じた双極子磁力線') }, { c: 'c1', label: T('line of sight to the Earth', '地球への視線') }]);
      const has = Number.isFinite(s.W), hasI = Number.isFinite(s.Wi);
      ctx.readout([
        { k: T(tx`surface field \(B\)`, tx`表面磁場 \(B\)`), v: tx`\(${sci(s.B)}\) G`, tone: 'key' },
        { k: T(tx`characteristic age \(\tau=P/2\dot P\)`, tx`特性年齢 \(\tau=P/2\dot P\)`), v: tx`\(${sci(s.tau)}\) yr` },
        { k: T(tx`spin-down power \(\dot E\)`, tx`回転減速のパワー \(\dot E\)`), v: tx`\(${sci(s.Ed)}\ \mathrm{erg\,s^{-1}}\)` },
        { k: T(tx`light cylinder \(R_{LC}=cP/2\pi\)`, tx`光円柱 \(R_{LC}=cP/2\pi\)`), v: tx`\(${sci(s.RL, 3)}\) km` },
        { k: T(tx`beam half-angle \(\rho\); pulse width \(W\)`, tx`ビームの半開き角 \(\rho\)、パルス幅 \(W\)`), v: has ? tx`\(${fmt(s.rho / DEG, 1)}^\circ\); \(${fmt(s.W, 1)}^\circ\)` : T(tx`\(${fmt(s.rho / DEG, 1)}^\circ\); no main pulse`, tx`\(${fmt(s.rho / DEG, 1)}^\circ\)、主パルスなし`), tone: has ? 'good' : 'warn' },
      ], has && hasI ? T('Both beams cross the line of sight: the profile shows a main pulse and an interpulse half a turn later.', '両方のビームが視線を横切るので、主パルスと、半回転後の副パルス（インターパルス）が見えます。')
        : has ? T(tx`Only the nearer pole's beam reaches the Earth. The pulse is seen for \(${fmt(s.W / 3.6, 1)}\%\) of each turn.`, tx`地球に届くのは近い方の磁極のビームだけです。パルスは各回転の \(${fmt(s.W / 3.6, 1)}\%\) の間見えます。`)
          : hasI ? T('Only the far pole sweeps across the Earth.', '地球を横切るのは遠い方の磁極だけです。')
            : T(tx`The beams miss: the line of sight is more than \(\rho\) from both magnetic poles all the way round, so this pulsar would be invisible to us.`, tx`ビームは外れます。視線は一周を通じて両方の磁極から \(\rho\) より離れているので、このパルサーは私たちには見えません。`));
      const pose = () => {
        const S = st.S; if (!S || st.flat) return;
        st.spin.rotation.z = PHO + st.phase; st.tilt.rotation.y = st.s.al;
        const len = 2.6, rr = len * Math.tan(Math.min(st.s.rho, 1.2));
        for (const cn of st.cones) cn.scale.set(rr, len, rr);
        const md = magDir(st.s.al, st.phase); st.knob.at(md.map((x) => 1.1 * x));
        const n = [Math.sin(st.s.ze) * Math.cos(PHO), Math.sin(st.s.ze) * Math.sin(PHO), Math.cos(st.s.ze)];
        st.los.set(n.map((x) => 1.4 * x), n.map((x) => 1.9 * x)); st.lLos.set(n.map((x) => 3.6 * x), T('to Earth', '地球へ'));
        S.invalidate();
      };
      const marker = () => { pf.clear('over'); const d = ((st.phase / DEG) % 360 + 360) % 360; for (const x of [d - 360, d, d + 360]) if (x >= -180 && x <= 540) pf.seg([x, 0], [x, 1.25], { c: 'hl', w: 1.6, layer: 'over' }); };
      marker();
      st.anim = L.animator(st.bar, (dt, t) => { st.phase = (TAU * t) / 2.4; pose(); marker(); return true; }, { autoplay: true, initialT: 0, playLabel: T('Play: spin the star', '再生：星を回す') });
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.9, maxH: 480, camera: (ctx.host.clientWidth < 600 ? [11.5, -10.8, 5] : [9.6, -9.0, 4.2]), target: [0, 0, 0], fov: 34,
        label: T('3D: a rotating neutron star with its magnetic field and radio beams. Drag to rotate the view; drag the gold knob to tilt the magnetic axis.', '3D：磁場と電波ビームをもつ自転する中性子星。ドラッグで視点を回転、金色のつまみで磁軸を傾けられます。'),
        init(S) {
          st.flat = false; st.S = S;
          const TH = S.THREE;
          S.space();
          S.sphere([0, 0, 0], 1, { c: '#dfe7ff', limb: 0.35, gain: 1.05 });
          S.corona([0, 0, 0], 1, '#bcd0ff', { size: 1.25, strength: 0.35 });
          S.arrow([0, 0, -2.5], [0, 0, 5.1], { c: 'muted', r: 0.022 });
          S.label(T('spin axis', '自転軸'), [0, 0, 2.85], { small: true });
          st.spin = new TH.Group(); st.tilt = new TH.Group(); st.spin.add(st.tilt); S.add(st.spin);
          const add = (o) => { st.tilt.add(o); return o; };
          for (const Lsh of [1.8, 2.6, 3.6]) for (const b of [0, 90, 180, 270]) {
            const th0 = Math.asin(Math.sqrt(1 / Lsh)), bb = b * DEG;
            add(S.tube((u) => { const th = th0 + (PI - 2 * th0) * u, r = Lsh * Math.sin(th) ** 2; return [r * Math.sin(th) * Math.cos(bb), r * Math.sin(th) * Math.sin(bb), r * Math.cos(th)]; }, { n: 90, r: 0.016, c: 'c3', opacity: 0.85 }));
          }
          for (const sgn of [1, -1]) for (const b of [45, 135, 225, 315]) {
            const bb = b * DEG, Lsh = 26, th0 = Math.asin(Math.sqrt(1 / Lsh)), th1 = Math.asin(Math.sqrt(2.8 / Lsh));
            add(S.tube((u) => { const th = th0 + (th1 - th0) * u, r = Lsh * Math.sin(th) ** 2; return [r * Math.sin(th) * Math.cos(bb), r * Math.sin(th) * Math.sin(bb), sgn * r * Math.cos(th)]; }, { n: 40, r: 0.012, c: 'c3', opacity: 0.6 }));
          }
          add(S.tube([[0, 0, -1.6], [0, 0, 1.6]], { r: 0.022, c: 'c2' }));
          for (const sgn of [1, -1]) { const cap = S.sphere([0, 0, sgn * 0.97], 0.13, { c: '#ffffff', limb: 0.2, gain: 1.3 }); add(cap); }
          const cm = new TH.MeshBasicMaterial({ color: S.colour('hl'), transparent: true, opacity: 0.2, side: TH.DoubleSide, depthWrite: false, blending: TH.AdditiveBlending });
          st.cones = [1, -1].map((sgn) => {
            const g = new TH.ConeGeometry(1, 1, 48, 1, true); g.translate(0, -0.5, 0);   // apex at the origin, opening toward -y
            const m = new TH.Mesh(g, cm); m.rotation.x = sgn > 0 ? -PI / 2 : PI / 2; add(m); return m;
          });
          st.los = S.arrow([1, 0, 0], [1, 0, 0], { c: 'c1', r: 0.03 });
          st.lLos = S.label('', [3, 0, 0], { small: true, c: 'c1' });
          st.knob = S.handle([0, 0, 1.1], { c: 'hl', r: 0.09, sphere: [[0, 0, 0], 1.1], onDrag: (q) => {
            const a = clamp(Math.round(Math.acos(clamp(q.z / Math.hypot(q.x, q.y, q.z), -1, 1)) / DEG), 0, 90);
            ctx.set('alpha', a);
            return magDir(a * DEG, st.phase).map((x) => 1.1 * x);
          } });
          pose();
        },
        update() { pose(); },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f = L.fig(st.v3, { x: [-3, 3], y: [-3, 3], equal: true, axes: false, maxH: 360 });
          const a = st.s.al, rr = st.s.rho;
          for (const sg of [1, -1]) {
            const ax = sg * Math.sin(a), ay = sg * Math.cos(a);
            f.poly([[0, 0], [3 * (ax * Math.cos(rr) - ay * Math.sin(rr)), 3 * (ay * Math.cos(rr) + ax * Math.sin(rr))], [3 * (ax * Math.cos(rr) + ay * Math.sin(rr)), 3 * (ay * Math.cos(rr) - ax * Math.sin(rr))]], { c: 'hl', fo: 0.25, w: 1 });
          }
          f.seg([0, -2.8], [0, 2.8], { c: 'muted', w: 1.2, dash: true });
          f.circle(0, 0, 0.6, { c: 'c1', fill: true, fo: 0.5 });
          f.arrow([0, 0], [2.7 * Math.sin(st.s.ze), 2.7 * Math.cos(st.s.ze)], { c: 'c1', w: 2 });
        },
      });
    },
  };
})();
