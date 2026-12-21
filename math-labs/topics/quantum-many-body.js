'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, SQPI = Math.sqrt(PI), DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  // a number for TeX: large and small values as m \times 10^{e}
  const ft = (x, d = 3) => { const a = Math.abs(x); if (a >= 1e5 || (a > 0 && a < 1e-3)) { const [m, e] = x.toExponential(2).split('e'); return m + '\\times10^{' + Number(e) + '}'; } return fmt(x, d).replace('−', '-'); };

  /* ---------------- models (no DOM) ---------------- */
  const ZETA = { 1.5: 2.612375348685488, 2: (PI * PI) / 6, 2.5: 1.341487257250917, 3: 1.2020569031595942 };
  // Bose functions g_s(z) = sum_k z^k / k^s for 0 <= z <= 1. Near z = 1 the series converges slowly, so there the
  // expansion in a = -ln z is used: g_s(e^{-a}) = Gamma(1 - s) a^{s - 1} + sum_k zeta(s - k) (-a)^k / k! (s not an integer),
  // and for s = 3 the integer form with the logarithm.
  function polylogSeries(s, z, K = 20000) {
    let sum = 0, zk = 1, k = 1;
    for (; k <= K; k++) { zk *= z; sum += zk / Math.pow(k, s); if (zk < 1e-16) return sum; }
    return sum + (zk * Math.pow(K + 0.5, 1 - s)) / (s - 1);
  }
  function polylog(s, z) {
    if (!(z > 0)) return 0;
    if (z >= 1) z = 1;
    if (z <= 0.55) return polylogSeries(s, z, 200);
    const a = -Math.log(z);
    if (s === 1.5) return -2 * Math.sqrt(PI * a) + ZETA[1.5] + 1.4603545088095868 * a - 0.10394311248867729 * a * a + 0.004247533648305506 * a ** 3 + 0.000354872032410431 * a ** 4;
    if (s === 2.5) return (4 * SQPI / 3) * a ** 1.5 + ZETA[2.5] - ZETA[1.5] * a - 0.7301772544047934 * a * a + 0.03464770416289243 * a ** 3 - 0.0010618834120763765 * a ** 4 - 0.0000709744064820861 * a ** 5;
    if (s === 3) return ZETA[3] - ZETA[2] * a + (a > 0 ? 0.5 * a * a * (1.5 - Math.log(a)) : 0) + a ** 3 / 12 - a ** 4 / 288 + a ** 6 / 86400;
    return polylogSeries(s, z);
  }

  /* 1. an ideal gas of spinless particles with the three-dimensional density of states g(e) = (3/2) sqrt(e), energies in units
   * of the Fermi energy e_F of the same density, so that integral of g over [0, 1] is one particle. t = k_B T / e_F. */
  const C32 = (3 * SQPI) / 4, C52 = (9 * SQPI) / 8;              // (3/2) Gamma(3/2), (3/2) Gamma(5/2)
  const TC = Math.pow(1 / (C32 * ZETA[1.5]), 2 / 3);             // Bose-Einstein condensation temperature, 0.4361 e_F
  const occ = (kind, e, mu, t) => { const x = (e - mu) / t; return kind === 0 ? 1 / (Math.exp(x) + 1) : kind === 1 ? (x > 0 ? 1 / Math.expm1(x) : Infinity) : Math.exp(-x); };
  function fdInt(m, t, p = 0.5, n = 640) {                       // integral of (3/2) e^p / (e^{(e - m)/t} + 1) de, with e = u^2
    const um = Math.sqrt(Math.max(m, 0) + 44 * t), h = um / n; let s = 0;
    for (let i = 0; i <= n; i++) { const u = i * h, x = (u * u - m) / t, f = (3 * Math.pow(u, 2 * p + 1)) / (Math.exp(Math.min(x, 700)) + 1); s += f * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2); }
    return (s * h) / 3;
  }
  function fermi(t) {
    let lo = -80 - 10 * t, hi = 1.05;
    for (let i = 0; i < 64; i++) { const m = (lo + hi) / 2; if (fdInt(m, t) > 1) hi = m; else lo = m; }
    const mu = (lo + hi) / 2; return { mu, z: Math.exp(mu / t), E: fdInt(mu, t, 1.5) };
  }
  function bose(t) {
    if (t <= TC) return { mu: 0, z: 1, n0: 1 - Math.pow(t / TC, 1.5), E: C52 * t ** 2.5 * ZETA[2.5] };
    const target = 1 / (C32 * t ** 1.5); let lo = 0, hi = 80;
    for (let i = 0; i < 70; i++) { const a = (lo + hi) / 2; if (polylog(1.5, Math.exp(-a)) > target) lo = a; else hi = a; }
    const a = (lo + hi) / 2, z = Math.exp(-a); return { mu: -a * t, z, n0: 0, E: C52 * t ** 2.5 * polylog(2.5, z) };
  }
  function boltz(t) { const z = 1 / (C32 * t ** 1.5); return { mu: t * Math.log(z), z, E: 1.5 * t }; }
  let curveCache = null;
  function muCurves() {
    if (curveCache) return curveCache;
    const ts = Array.from({ length: 100 }, (_, i) => 0.02 + (1.98 * i) / 99);
    curveCache = { ts, fd: ts.map((t) => fermi(t).mu), be: ts.map((t) => bose(t).mu), mb: ts.map((t) => boltz(t).mu) };
    return curveCache;
  }

  /* 2. an ideal Bose gas of 87Rb atoms in an isotropic harmonic trap of frequency f (the geometric mean of a real trap's three) */
  const HBAR = 1.054571817e-34, KB = 1.380649e-23, AMU = 1.6605390666e-27, MRB = 86.909180527 * AMU;
  function trap(N, TnK, f, m = MRB) {
    const w = TAU * f, Tk = TnK * 1e-9, Tc = ((HBAR * w) / KB) * Math.cbrt(N / ZETA[3]), q = (KB * Tk) / (HBAR * w);
    const sigma = Math.sqrt((KB * Tk) / (m * w * w)), sigmaC = Math.sqrt((KB * Tc) / (m * w * w)), aho = Math.sqrt(HBAR / (m * w));
    let z = 1, N0 = 0, Nth;
    if (Tk < Tc) { N0 = N * (1 - (Tk / Tc) ** 3); Nth = N - N0; }
    else {
      let lo = 0, hi = 60;
      for (let i = 0; i < 70; i++) { const a = (lo + hi) / 2; if (q ** 3 * polylog(3, Math.exp(-a)) > N) lo = a; else hi = a; }
      z = Math.exp(-(lo + hi) / 2); Nth = N;
    }
    return { N, T: Tk, Tc, TcnK: Tc * 1e9, t: Tk / Tc, z, N0, Nth, frac: N0 / N, sigma, sigmaC, aho, psd: polylog(1.5, z), omega: w, kTw: q };
  }
  // line density along x (atoms per metre): thermal part from the semiclassical Bose distribution, condensate in the ground state
  const lineTh = (S, x) => (S.kTw ** 3 * polylog(2.5, S.z * Math.exp((-x * x) / (2 * S.sigma * S.sigma)))) / (Math.sqrt(TAU) * S.sigma);
  const line0 = (S, x) => (S.N0 * Math.exp((-x * x) / (S.aho * S.aho))) / (SQPI * S.aho);
  // radial distribution of thermal atoms, in units of sigma: p(x) ~ x^2 g_{3/2}(z e^{-x^2/2}); returns the inverse CDF on a table
  function radialTable(z, n = 240, xmax = 5.2) {
    const xs = [], cdf = [0]; let acc = 0;
    for (let i = 0; i <= n; i++) xs.push((xmax * i) / n);
    for (let i = 1; i <= n; i++) { const x = (xs[i] + xs[i - 1]) / 2; acc += x * x * polylog(1.5, z * Math.exp(-x * x / 2)) * (xmax / n); cdf.push(acc); }
    return (u) => { const target = u * acc; let lo = 0, hi = n; while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (cdf[mid] < target) lo = mid; else hi = mid; } const f = (target - cdf[lo]) / Math.max(1e-30, cdf[hi] - cdf[lo]); return xs[lo] + f * (xs[hi] - xs[lo]); };
  }

  /* 3. two particles in a 1D harmonic trap (hbar = m = omega = 1), each in a coherent state released from +x0 and -x0 */
  const packets = (x0, th) => ({ qa: x0 * Math.cos(th), pa: -x0 * Math.sin(th), qb: -x0 * Math.cos(th), pb: x0 * Math.sin(th), ov2: Math.exp(-2 * x0 * x0) });
  const psi = (x, q, p) => { const a = Math.exp(-((x - q) ** 2) / 2) / Math.pow(PI, 0.25); return [a * Math.cos(p * x), a * Math.sin(p * x)]; };
  // joint density |Psi(x1, x2)|^2; stat 0 distinguishable, 1 bosons, 2 fermions
  function joint(stat, x1, x2, P) {
    const a1 = psi(x1, P.qa, P.pa), b2 = psi(x2, P.qb, P.pb);
    const r = a1[0] * b2[0] - a1[1] * b2[1], i = a1[0] * b2[1] + a1[1] * b2[0];
    if (stat === 0) return r * r + i * i;
    const b1 = psi(x1, P.qb, P.pb), a2 = psi(x2, P.qa, P.pa), sg = stat === 1 ? 1 : -1;
    const R = r + sg * (b1[0] * a2[0] - b1[1] * a2[1]), I = i + sg * (b1[0] * a2[1] + b1[1] * a2[0]);
    return (R * R + I * I) / (2 * (1 + sg * P.ov2));
  }
  // density of the separation r = x1 - x2 on a grid, the mean square separation and the chance of |x1 - x2| < 1/2, numerically
  function separation(stat, x0, th, nr = 161, rmax = 8, nR = 140, Rmax = 6.5) {
    const P = packets(x0, th), dr = (2 * rmax) / (nr - 1), dR = (2 * Rmax) / nR, rs = [], ps = [];
    let tot = 0, m2 = 0, near = 0;
    for (let i = 0; i < nr; i++) {
      const r = -rmax + i * dr; let s = 0;
      for (let j = 0; j < nR; j++) { const R = -Rmax + (j + 0.5) * dR; s += joint(stat, R + r / 2, R - r / 2, P); }
      s *= dR; rs.push(r); ps.push(s);
      const w = (i === 0 || i === nr - 1 ? 0.5 : 1) * dr; tot += s * w; m2 += r * r * s * w; if (Math.abs(r) < 0.5 - 1e-9) near += s * w; else if (Math.abs(Math.abs(r) - 0.5) < 1e-9) near += 0.5 * s * w;
    }
    return { rs, ps, norm: tot, msep: m2 / tot, near: near / tot };
  }
  // the same mean square separation in closed form: coherent states |alpha>, x = (a + a^dagger)/sqrt 2
  function msepExact(stat, x0, th) {
    const P = packets(x0, th), al = [P.qa / Math.SQRT2, P.pa / Math.SQRT2], be = [P.qb / Math.SQRT2, P.pb / Math.SQRT2];
    const x2 = (q) => q * q + 0.5, direct = x2(P.qa) + x2(P.qb) - 2 * P.qa * P.qb;
    if (stat === 0) return direct;
    // <a|b> = exp(-|a|^2/2 - |b|^2/2 + conj(a) b);  <a|x|b> = <a|b> (b + conj a)/sqrt2;  <a|x^2|b> = <a|b> ((b + conj a)^2 + 1)/2
    const cab = [al[0] * be[0] + al[1] * be[1], al[0] * be[1] - al[1] * be[0]];
    const mag = Math.exp(-(al[0] ** 2 + al[1] ** 2 + be[0] ** 2 + be[1] ** 2) / 2 + cab[0]), ov = [mag * Math.cos(cab[1]), mag * Math.sin(cab[1])];
    const s = [be[0] + al[0], be[1] - al[1]], mul = (u, v) => [u[0] * v[0] - u[1] * v[1], u[0] * v[1] + u[1] * v[0]];
    const xab = mul(ov, [s[0] / Math.SQRT2, s[1] / Math.SQRT2]), s2 = mul(s, s), x2ab = mul(ov, [(s2[0] + 1) / 2, s2[1] / 2]);
    const ov2 = ov[0] ** 2 + ov[1] ** 2, ex = mul(x2ab, [ov[0], -ov[1]])[0], xx = xab[0] ** 2 + xab[1] ** 2, sg = stat === 1 ? 1 : -1;
    return (2 * (x2(P.qa) + x2(P.qb)) + sg * 4 * ex - 4 * P.qa * P.qb - sg * 4 * xx) / (2 * (1 + sg * ov2));
  }

  const M = { ZETA, polylog, polylogSeries, TC, occ, fdInt, fermi, bose, boltz, muCurves, HBAR, KB, MRB, trap, lineTh, line0, radialTable, packets, psi, joint, separation, msepExact };
  (window.LabModels = window.LabModels || {})['quantum-many-body'] = M;

  const STAT = [['Fermi–Dirac', 'フェルミ・ディラック'], ['Bose–Einstein', 'ボース・アインシュタイン'], ['Boltzmann', 'ボルツマン']];
  const SC = ['c1', 'c2', 'c3'];

  /* ================= 1. three ways to fill a level ================= */
  D['qmb-occupation'] = {
    render(ctx, v) {
      const t = clamp(v.t, 0.02, 2), F = fermi(t), B = bose(t), C = boltz(t), mus = [F.mu, B.mu, C.mu], C0 = muCurves();
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Mean number of particles in one quantum state of energy \(\varepsilon\), for the same gas at \(k_BT=${fmt(t, 2)}\,\varepsilon_F\) obeying each statistics. The chemical potential \(\mu\) (dashed) is fixed by the number of particles. Fermions never exceed one per state; bosons pile into the lowest states.`, tx`エネルギー \(\varepsilon\) の量子状態 1 つあたりの平均粒子数を、\(k_BT=${fmt(t, 2)}\,\varepsilon_F\) の同じ気体について、3 つの統計それぞれで描いています。化学ポテンシャル \(\mu\)（破線）は粒子数で決まります。フェルミ粒子は 1 つの状態に 1 個を超えず、ボース粒子は低い状態に積み重なります。`));
      const xmax = 3, f = L.fig(c1, { x: [0, xmax], y: [0, 1.6], aspect: 0.5, maxH: 250, xlabel: tx`\(\varepsilon/\varepsilon_F\)`, ylabel: tx`\(\bar n(\varepsilon)\)` });
      f.hline(1, { c: 'muted', w: 1, dash: '2 3', layer: 'under' });
      [2, 1, 0].forEach((k) => {
        f.line(L.sample(k === 1 ? 0.004 : 0, xmax, 240, (e) => [e, Math.min(1.7, occ(k, e, mus[k], t))]), { c: SC[k], w: k === 0 ? 2.8 : 2.2 });
        if (mus[k] >= 0 && mus[k] <= xmax) f.vline(mus[k], { c: SC[k], w: 1.2, dash: '4 4' });
      });
      f.text(Math.max(0.05, Math.min(xmax - 0.1, F.mu)), 1.08, tx`\(\mu_{\rm FD}\)`, { anchor: F.mu > 2.6 ? 'end' : 'start', dx: 5, small: true, c: 'c1', layer: 'main' });
      L.h('p', 'lab-cap', c1, T(tx`How the particles are spread over energy, \(g(\varepsilon)\,\bar n(\varepsilon)\) with \(g\propto\sqrt\varepsilon\). Below \(T_c\) the Bose gas puts a finite fraction \(N_0/N\) into the single lowest state, drawn as the bar on the left edge (a spike of zero width; its height is schematic).`, tx`粒子がエネルギーにどう分布するかを \(g(\varepsilon)\,\bar n(\varepsilon)\)（\(g\propto\sqrt\varepsilon\)）で示します。\(T_c\) より下では、ボース気体は有限の割合 \(N_0/N\) をただ 1 つの最低状態に入れます。左端の棒がそれです（幅 0 のスパイクで、高さは模式的です）。`));
      const dist = (k, e) => 1.5 * Math.sqrt(e) * occ(k, e, mus[k], t);
      let ymax = 1.6; for (const k of [0, 1, 2]) for (let e = 0.02; e < xmax; e += 0.05) ymax = Math.max(ymax, Math.min(4, dist(k, e)));
      const g = L.fig(c1, { x: [0, xmax], y: [0, ymax * 1.08], aspect: 0.42, maxH: 210, xlabel: tx`\(\varepsilon/\varepsilon_F\)`, ylabel: tx`\(g\,\bar n\)` });
      [2, 1, 0].forEach((k) => {
        const pts = L.sample(k === 1 ? 0.002 : 0, xmax, 240, (e) => [e, Math.min(ymax * 1.08, dist(k, e))]);
        g.area(pts, { c: SC[k], fo: 0.1, base: 0 }); g.line(pts, { c: SC[k], w: k === 0 ? 2.6 : 2 });
      });
      if (B.n0 > 0) { const hgt = ymax * 1.04 * Math.min(1, B.n0 / 0.9 + 0.05); g.seg([0.012, 0], [0.012, hgt], { c: 'c2', w: 6 }); g.text(0.42, ymax * 0.98, tx`\(N_0/N=${fmt(B.n0, 2)}\)`, { anchor: 'start', dy: 12, small: true, c: 'c2', layer: 'main' }); g.seg([0.04, hgt * 0.92], [0.4, ymax * 0.98 - 0.02 * ymax], { c: 'c2', w: 1, op: 0.6 }); }
      L.h('p', 'lab-cap', c2, T(tx`The chemical potential as the gas is heated. Fermions start at \(\mu=\varepsilon_F\); bosons reach \(\mu=0\) at \(T_c=${fmt(TC, 3)}\,\varepsilon_F/k_B\) and stay there; at high temperature all three meet the classical curve. Drag the gold point.`, tx`気体を温めたときの化学ポテンシャルです。フェルミ粒子は \(\mu=\varepsilon_F\) から始まり、ボース粒子は \(T_c=${fmt(TC, 3)}\,\varepsilon_F/k_B\) で \(\mu=0\) に達してそのままとどまります。高温では 3 つとも古典的な曲線に合流します。金色の点をドラッグしてください。`));
      const h = L.fig(c2, { x: [0, 2], y: [-3, 1.25], aspect: 0.95, maxH: 470, xlabel: tx`\(k_BT/\varepsilon_F\)`, ylabel: tx`\(\mu/\varepsilon_F\)` });
      h.hline(0, { c: 'muted', w: 1, layer: 'under' });
      h.vline(TC, { c: 'c2', w: 1.2, dash: '3 4', layer: 'under' }); h.text(TC, -2.85, tx`\(T_c\)`, { anchor: 'start', dx: 5, small: true, c: 'c2', layer: 'main' });
      h.line(L.sample(0, 0.6, 60, (s) => [s, 1 - (PI * PI * s * s) / 12]), { c: 'muted', w: 1.4, dash: '5 4' });
      [[C0.mb, 2], [C0.be, 1], [C0.fd, 0]].forEach(([ys, k]) => h.line(C0.ts.map((s, i) => [s, Math.max(-3, ys[i])]), { c: SC[k], w: k === 0 ? 2.8 : 2.2 }));
      h.line([[0, 1], [C0.ts[0], C0.fd[0]]], { c: 'c1', w: 2.8 });
      [2, 1].forEach((k) => { if (mus[k] > -3) h.dot(t, mus[k], { c: SC[k], r: 4.5, layer: 'main' }); });
      h.vline(t, { c: 'hl', w: 1.2, op: 0.6, layer: 'under' });
      h.handle(t, F.mu, { c: 'hl', axis: 'x', bounds: [0.02, 2, -3, 1.25], label: T('temperature', '温度'), onDrag: (x) => ctx.set('t', clamp(Math.round(x * 100) / 100, 0.02, 2)) });
      L.legend(ctx.host, [{ c: 'c1', label: T('Fermi–Dirac (fermions)', 'フェルミ・ディラック（フェルミ粒子）') }, { c: 'c2', label: T('Bose–Einstein (bosons)', 'ボース・アインシュタイン（ボース粒子）') }, { c: 'c3', label: T('Boltzmann (classical)', 'ボルツマン（古典）') }, { c: 'muted', dash: true, label: T(tx`Sommerfeld: \(\mu\approx\varepsilon_F(1-\pi^2t^2/12)\)`, tx`ゾンマーフェルト：\(\mu\approx\varepsilon_F(1-\pi^2t^2/12)\)`) }]);
      ctx.readout([
        { k: T(tx`\(\mu/\varepsilon_F\): FD, BE, classical`, tx`\(\mu/\varepsilon_F\)：FD、BE、古典`), v: tx`\(${ft(F.mu, 3)},\ ${ft(B.mu, 3)},\ ${ft(C.mu, 3)}\)`, tone: 'key' },
        { k: T(tx`\(\mu/k_BT=\ln z\)`, tx`\(\mu/k_BT=\ln z\)`), v: tx`\(${ft(F.mu / t, 2)},\ ${ft(B.mu / t, 2)},\ ${ft(C.mu / t, 2)}\)` },
        { k: T(tx`energy per particle \(E/N\varepsilon_F\)`, tx`粒子あたりのエネルギー \(E/N\varepsilon_F\)`), v: tx`\(${ft(F.E, 3)},\ ${ft(B.E, 3)},\ ${ft(C.E, 3)}\)` },
        { k: T(tx`condensate fraction \(N_0/N\)`, tx`凝縮体の割合 \(N_0/N\)`), v: fmt(B.n0, 3), tone: B.n0 > 0 ? 'good' : undefined },
      ], t < TC
        ? T(tx`Below \(T_c\) the excited states of the Bose gas can hold only \(N(T/T_c)^{3/2}\) particles, so the rest condense into the ground state. The Fermi gas at the same density still has energy near \(\tfrac35\varepsilon_F\) per particle: the Pauli principle, not heat, sets its pressure.`, tx`\(T_c\) より下では、ボース気体の励起状態は \(N(T/T_c)^{3/2}\) 個までしか粒子を収められないので、残りは基底状態に凝縮します。同じ密度のフェルミ気体は、粒子あたり \(\tfrac35\varepsilon_F\) 近くのエネルギーをまだもっています。その圧力を決めるのは熱ではなくパウリの原理です。`)
        : T(tx`Above \(T_c\) there is no condensate, and as the gas is heated further the states where most particles sit hold far fewer than one each, \(\bar n\ll1\): the three statistics then approach Boltzmann's. Quantum statistics matters only when the thermal wavelength reaches the spacing between particles.`, tx`\(T_c\) より上には凝縮体はありません。さらに温めると、粒子の大部分がいる状態の占有数は 1 よりずっと小さく \(\bar n\ll1\) になり、3 つの統計はボルツマンの統計に近づきます。量子統計が効くのは、熱的波長が粒子間の距離に届くときだけです。`));
    },
  };

  /* ================= 2. Bose-Einstein condensation in a harmonic trap (3D) ================= */
  const NPT = 2400, CELL = [1.6, 1.6, 1.2], SW = 0.42;
  const fr = (x) => x - Math.floor(x);
  const niceLen = (um) => { const p = Math.pow(10, Math.floor(Math.log10(um))); for (const k of [5, 2, 1]) if (k * p <= um) return k * p; return p; };
  D['qmb-bec-trap'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, N = Math.pow(10, clamp(v.lgN, 3, 7)), f = clamp(v.f, 20, 400), Tset = clamp(v.T, 5, 600), NP = Math.min(NPT, Math.round(N));
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
        st.ah = L.h('div', '', st.frame); st.leg = L.h('div', '', st.frame);
      }
      st.par = { N, f, Tset };
      L.setText(st.cap1, T(tx`About \(10^{${fmt(Math.log10(N), 1)}}\) rubidium-87 atoms held by a harmonic trap in an evacuated glass cell between two coils. Each blue sphere stands for \(${fmt(N / NP, 0)}\) ${N / NP < 1.5 ? "atom" : "atoms"} of the thermal cloud, each gold one for as many in the condensate, all in the single ground state of the trap. The cloud is drawn hugely magnified (the bar gives its true size); cell and coils are not to scale. Drag the gold handle at the edge of the thermal cloud to set the temperature.`, tx`排気したガラスセルの中で、2 つのコイルの間の調和型トラップに捕らえた約 \(10^{${fmt(Math.log10(N), 1)}}\) 個のルビジウム 87 原子です。青い球は熱的な雲の原子 \(${fmt(N / NP, 0)}\) 個を、金色の球は同じ数の凝縮体の原子を表し、凝縮体の原子はすべてトラップのただ 1 つの基底状態にいます。雲は大きく拡大して描いており（棒が実際の大きさを示します）、セルとコイルの縮尺は正確ではありません。熱的な雲の端にある金色のハンドルをドラッグすると温度が変わります。`));
      L.setText(st.cap2, T(tx`Condensate fraction against \(T/T_c\). In a harmonic trap \(N_0/N=1-(T/T_c)^3\); the dashed curve is the uniform gas, \(1-(T/T_c)^{3/2}\). Drag the gold point.`, tx`\(T/T_c\) に対する凝縮体の割合です。調和型トラップでは \(N_0/N=1-(T/T_c)^3\) で、破線は一様な気体の \(1-(T/T_c)^{3/2}\) です。金色の点をドラッグしてください。`));
      L.setText(st.cap3, T(tx`Atoms per micrometre along \(x\), as an absorption image summed over the other two directions would show it: a broad thermal pedestal and, below \(T_c\), the narrow condensate peak on top. This bimodal profile is how condensation was first recognized in 1995.`, tx`\(x\) 方向の 1 µm あたりの原子数で、ほかの 2 方向について足し合わせた吸収像に現れる形です。幅の広い熱的な台と、\(T_c\) より下ではその上に立つ細い凝縮体のピークからなります。この二山の形によって、1995 年に初めて凝縮が確認されました。`));

      const show = (Tn) => {
        const S = trap(N, Tn, f), sref = Math.max(S.sigmaC, S.sigma / 1.3), kw = SW / sref; st.S = S; st.kw = kw;
        // the condensate fraction curve
        st.g2.replaceChildren();
        const g = L.fig(st.g2, { x: [0, 2], y: [0, 1.05], aspect: 0.5, maxH: 230, xlabel: tx`\(T/T_c\)`, ylabel: tx`\(N_0/N\)` });
        g.line(L.sample(0, 1, 80, (s) => [s, 1 - s ** 1.5]), { c: 'muted', w: 1.4, dash: '5 4' });
        g.line([...L.sample(0, 1, 100, (s) => [s, 1 - s ** 3]), [2, 0]], { c: 'hl', w: 2.6 });
        g.vline(1, { c: 'muted', w: 1, dash: '2 3', layer: 'under' });
        const tt = Math.min(2, S.t);
        g.handle(tt, S.frac, { c: 'hl', axis: 'x', bounds: [0.02, 2, 0, 1], label: T('temperature', '温度'), onDrag: (x) => ctx.set('T', clamp(Math.round((x * S.TcnK) / 5) * 5, 5, 600)) });
        // the bimodal line density
        st.g3.replaceChildren();
        const xr = 3.2 * Math.max(S.sigma, S.sigmaC) * 1e6, pk0 = (lineTh(S, 0) + line0(S, 0)) * 1e-6, kilo = pk0 >= 2000, um = kilo ? 1e-9 : 1e-6;   // atoms per micrometre, in thousands when large
        const th = L.sample(-xr, xr, 200, (x) => [x, lineTh(S, x * 1e-6) * um]), c0 = L.sample(-xr, xr, 400, (x) => [x, (lineTh(S, x * 1e-6) + line0(S, x * 1e-6)) * um]);
        let ym = 0; for (const p of c0) ym = Math.max(ym, p[1]);
        const h = L.fig(st.g3, { x: [-xr, xr], y: [0, ym * 1.1 || 1], aspect: 0.5, maxH: 230, xlabel: T(tx`\(x\) (µm)`, tx`\(x\)（µm）`), ylabel: kilo ? T(tx`\(10^3\) atoms per µm`, tx`1 µm あたり \(10^3\) 個`) : T('atoms per µm', '1 µm あたりの原子数') });
        h.area(th, { c: 'c1', fo: 0.22, base: 0 }); h.line(th, { c: 'c1', w: 2 });
        if (S.N0 > 0) h.line(c0, { c: 'hl', w: 2.4 });
        st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('thermal cloud', '熱的な雲') }, { c: 'hl', label: T('with the condensate', '凝縮体を含めた分布') }, { c: 'muted', dash: true, label: T('uniform gas, for comparison', '比較のための一様な気体') }]);
        ctx.readout([
          { k: T(tx`critical temperature \(T_c\)`, tx`臨界温度 \(T_c\)`), v: tx`\(${fmt(S.TcnK, 1)}\ \mathrm{nK}\)`, tone: 'key' },
          { k: T(tx`\(T/T_c\)`, tx`\(T/T_c\)`), v: fmt(S.t, 3) },
          { k: T(tx`atoms in the condensate \(N_0\)`, tx`凝縮体の原子数 \(N_0\)`), v: S.N0 > 0 ? tx`\(${ft(S.N0, 0)}\ (${fmt(100 * S.frac, 1)}\%)\)` : '0', tone: S.N0 > 0 ? 'good' : undefined },
          { k: T(tx`widths: thermal \(\sigma\), ground state \(a_{\rm ho}\)`, tx`幅：熱的 \(\sigma\)、基底状態 \(a_{\rm ho}\)`), v: tx`\(${fmt(S.sigma * 1e6, 2)},\ ${fmt(S.aho * 1e6, 2)}\ \mu\mathrm m\)` },
          { k: T(tx`peak phase-space density \(n\lambda_T^3\) of the thermal cloud`, tx`熱的な雲の中心の位相空間密度 \(n\lambda_T^3\)`), v: fmt(S.psd, 3) },
        ], S.t < 1
          ? T(tx`The thermal cloud is saturated: at its center \(n\lambda_T^3=\zeta(3/2)=2.612\), and every further atom goes into the ground state, whose width \(a_{\rm ho}=\sqrt{\hbar/m\omega}\) does not depend on temperature.`, tx`熱的な雲は飽和しています。中心で \(n\lambda_T^3=\zeta(3/2)=2.612\) となり、それ以上の原子はすべて基底状態に入ります。基底状態の幅 \(a_{\rm ho}=\sqrt{\hbar/m\omega}\) は温度によりません。`)
          : T(tx`Above \(T_c\) the cloud is a single thermal distribution. Condensation starts when the phase-space density at the center reaches \(\zeta(3/2)=2.612\), that is when the thermal de Broglie wavelength becomes comparable with the spacing between atoms.`, tx`\(T_c\) より上では、雲は 1 つの熱的な分布だけです。中心の位相空間密度が \(\zeta(3/2)=2.612\) に達したとき、つまり熱的なド・ブロイ波長が原子間の距離と同程度になったときに凝縮が始まります。`));
        apply();
      };
      const sample = () => {
        const S = st.S, kw = st.kw, NPn = Math.min(NPT, Math.round(S.N)), nb = Math.round(NPn * S.frac), inv = radialTable(S.z), th = [], c0 = [];
        const lim = (p) => Math.abs(p[0]) < CELL[0] - 0.06 && Math.abs(p[1]) < CELL[1] - 0.06 && Math.abs(p[2]) < CELL[2] - 0.06;
        for (let i = nb; i < NPn; i++) {
          const r = inv(fr(0.31 + i * 0.6180339887)) * S.sigma * kw, ct = 2 * fr(0.17 + i * 0.7548776662) - 1, ph = TAU * fr(0.53 + i * 0.5698402910), sn = Math.sqrt(1 - ct * ct);
          const p = [r * sn * Math.cos(ph), r * sn * Math.sin(ph), r * ct]; if (lim(p)) th.push(p);
        }
        const s0 = (S.aho / Math.SQRT2) * kw;   // the ground state |psi|^2 has standard deviation a_ho / sqrt 2 along each axis
        for (let i = 0; i < nb; i++) {
          const u = [fr(0.11 + i * 0.8191725134), fr(0.29 + i * 0.6710436067), fr(0.47 + i * 0.5497004779), fr(0.71 + i * 0.4501836113)];
          const r1 = Math.sqrt(-2 * Math.log(Math.max(1e-9, u[0]))), r2 = Math.sqrt(-2 * Math.log(Math.max(1e-9, u[2])));
          c0.push([s0 * r1 * Math.cos(TAU * u[1]), s0 * r1 * Math.sin(TAU * u[1]), s0 * r2 * Math.cos(TAU * u[3])]);
        }
        return { th, c0 };
      };
      const apply = () => {
        const Sc = st.S3; if (!Sc || st.flat) { if (st.flat) drawFallback(); return; }
        const P = sample(), S = st.S, kw = st.kw;
        st.thPts.update(P.th.length ? P.th : [[0, 0, -9]]); st.thPts.visible = P.th.length > 0;
        st.c0Pts.update(P.c0.length ? P.c0 : [[0, 0, -9]]); st.c0Pts.visible = P.c0.length > 0;
        const hx = Math.min(2 * S.sigma * kw, 2 * 1.3 * SW); st.hdl.at([hx, 0, 0]);
        const um = niceLen((1.1 / kw) * 1e6), Lw = um * 1e-6 * kw, y0 = -CELL[1] + 0.25, z0 = -CELL[2] + 0.12;
        st.bar.update([[-CELL[0] + 0.25, y0, z0], [-CELL[0] + 0.25 + Lw, y0, z0]]); st.barLab.set([-CELL[0] + 0.25 + Lw / 2, y0, z0 + 0.04], tx`\(${fmt(um, 0)}\ \mu\mathrm m\)`);
        Sc.invalidate();
      };
      const drawFallback = () => {
        st.v3.replaceChildren();
        const P = sample(), fg = L.fig(st.v3, { x: [-CELL[0], CELL[0]], y: [-CELL[2], CELL[2]], equal: true, axes: false, grid: false, maxH: 400 });
        fg.rect(-CELL[0], -CELL[2], 2 * CELL[0], 2 * CELL[2], { c: 'muted', w: 1.4, fill: false });
        P.th.forEach((p, i) => { if (i % 2 === 0) fg.dot(p[0], p[2], { c: 'c1', r: 1.6, layer: 'main' }); });
        P.c0.forEach((p, i) => { if (i % 2 === 0) fg.dot(p[0], p[2], { c: 'hl', r: 1.6, layer: 'main' }); });
        L.setText(st.cap1, T('The atom cloud seen from the side, one dot for every two drawn atoms (thermal blue, condensate gold), hugely magnified.', '原子の雲を横から見たもので、描いた原子 2 個ごとに 1 点（熱的な原子は青、凝縮体は金色）を、大きく拡大して描いています。'));
      };
      st.show = show;
      st.anim?.stop(); st.ah.replaceChildren();
      const Tc0 = trap(N, Tset, f).TcnK, Tstart = Math.max(Tset, Math.min(600, 2 * Tc0));
      st.anim = L.animator(st.ah, (dt, tt, lab) => {
        const u = Math.min(1, tt / 5), s = 1 - (1 - u) ** 2, Tn = Tstart * Math.pow(Tset / Tstart, s);
        show(Tn); lab.textContent = T(`evaporative cooling: T = ${fmt(Tn, 0)} nK`, `蒸発冷却：T = ${fmt(Tn, 0)} nK`);
        return u < 1;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Cool the cloud', '雲を冷やす') });

      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.95 : 0.82, maxH: 540, camera: [4.9, -6.4, 2.6], target: [0, 0, 0], fov: 31,
        label: T('A cloud of ultracold atoms in a glass cell, with a condensate forming at its center. Drag to rotate; drag the gold handle to change the temperature.', 'ガラスセルの中の極低温原子の雲と、その中心にできる凝縮体の 3D 図。ドラッグで回転し、金色のハンドルで温度を変えられます。'),
        init(Sc) {
          st.flat = false; st.S3 = Sc;
          const glass = { c: '#dbe7ee', glass: true, thickness: 0.05, ior: 1.47, opacity: 0.16, rough: 0.04 }, tk = 0.035;
          Sc.box([2 * CELL[0], tk, 2 * CELL[2]], [0, CELL[1], 0], glass); Sc.box([2 * CELL[0], tk, 2 * CELL[2]], [0, -CELL[1], 0], glass);
          Sc.box([tk, 2 * CELL[1], 2 * CELL[2]], [CELL[0], 0, 0], glass); Sc.box([tk, 2 * CELL[1], 2 * CELL[2]], [-CELL[0], 0, 0], glass);
          Sc.box([2 * CELL[0], 2 * CELL[1], tk], [0, 0, CELL[2]], glass); Sc.box([2 * CELL[0], 2 * CELL[1], tk], [0, 0, -CELL[2]], glass);
          // two coils of copper wire above and below the cell
          for (const sg of [1, -1]) for (let a = 0; a < 3; a++) for (let b = 0; b < 4; b++) {
            const R = 1.25 + b * 0.105, z = sg * (CELL[2] + 0.2 + a * 0.105);
            Sc.tube((s) => [R * Math.cos(TAU * s), R * Math.sin(TAU * s), z], { t: [0, 1], n: 96, r: 0.05, closed: true, c: '#b87333', metal: 0.85, rough: 0.32 });
          }
          st.thPts = Sc.points([[0, 0, 0]], { c: 'c1', r: 0.016, max: NPT, rough: 0.5, coat: 0.2 });
          st.c0Pts = Sc.points([[0, 0, 0]], { c: 'hl', r: 0.013, max: NPT, glow: 0.35 });
          st.thPts.castShadow = st.c0Pts.castShadow = false;
          st.bar = Sc.tube([[0, 0, 0], [0.1, 0, 0]], { c: 'ink', r: 0.012 });
          st.barLab = Sc.label('', [0, 0, 0], { small: true, align: 'middle' });
          st.hdl = Sc.handle([1, 0, 0], { c: 'hl', r: 0.07, plane: [[0, 0, 1], [0, 0, 0]], label: T('temperature', '温度'), onDrag: (q) => {
            const x = clamp(q.x, 0.04, 2 * 1.3 * SW), Tc = st.S.TcnK, Tn = clamp(Math.round((Tc * (x / 2 / SW) ** 2) / 5) * 5, 5, 600);
            if (Tn !== Math.round(ctx.state.par.Tset)) ctx.set('T', Tn);
            return [x, 0, 0];
          } });
          st.hdl.castShadow = false;
          Sc.fitStage?.(); apply();
        },
        update() { apply(); },
        fallback() { st.flat = true; setTimeout(() => drawFallback(), 0); },
      });
      show(Tset);
    },
  };

  /* ================= 3. exchange symmetry: bunching and the Pauli hole ================= */
  const XR = 4.6, SN = [['distinguishable', '区別できる粒子'], ['bosons', 'ボース粒子'], ['fermions', 'フェルミ粒子']], SCX = ['c3', 'c2', 'c1'];
  D['qmb-exchange'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const st = ctx.state, stat = clamp(Math.round(v.stat), 0, 2), x0 = clamp(v.x0, 0.2, 3), ph0 = clamp(v.ph, 0, 360);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1), box1 = L.h('div', '', c1);
      const cap2 = L.h('p', 'lab-cap', c2), box2 = L.h('div', '', c2), cap3 = L.h('p', 'lab-cap', c2), box3 = L.h('div', '', c2);
      const ah = L.h('div', '', ctx.host);
      L.legend(ctx.host, [{ c: 'c3', label: T('distinguishable', '区別できる粒子') }, { c: 'c2', label: T('bosons (symmetric)', 'ボース粒子（対称）') }, { c: 'c1', label: T('fermions (antisymmetric)', 'フェルミ粒子（反対称）') }, { c: 'ink', dash: true, label: tx`\(x_1=x_2\)` }]);
      L.setText(cap1, T(tx`The joint probability density \(|\Psi(x_1,x_2)|^2\) of two ${SN[stat][0]}, one released from \(+x_0\) and one from \(-x_0\) in the same harmonic trap. The dashed diagonal is where the two are at the same place. Bosons crowd onto it; fermions can never be found on it: the Pauli hole.`, tx`同じ調和型トラップの中で \(+x_0\) と \(-x_0\) から放した 2 つの${SN[stat][1]}の同時確率密度 \(|\Psi(x_1,x_2)|^2\) です。破線の対角線は 2 つが同じ場所にいるところです。ボース粒子はそこに集まり、フェルミ粒子はそこに決して見つかりません。これがパウリの穴です。`));
      L.setText(cap2, T(tx`What one particle alone would do: each wave packet \(|\psi|^2\) swings through the trap \(V=\tfrac12x^2\) with period \(2\pi\). Drag the gold point to set the release point \(x_0\).`, tx`1 つの粒子だけならどう動くかを示します。各波束 \(|\psi|^2\) はトラップ \(V=\tfrac12x^2\) の中を周期 \(2\pi\) で往復します。金色の点をドラッグすると放す位置 \(x_0\) が変わります。`));
      L.setText(cap3, T(tx`Probability density of the separation \(r=x_1-x_2\) for the three kinds of pair at the same instant. The single-particle motion is identical; only the symmetry of \(\Psi\) differs.`, tx`同じ瞬間の 3 種類の粒子対について、間隔 \(r=x_1-x_2\) の確率密度を比べます。1 粒子の運動はまったく同じで、違うのは \(\Psi\) の対称性だけです。`));
      const f = L.fig(box1, { x: [-XR, XR], y: [-XR, XR], equal: true, maxH: 460, xlabel: tx`\(x_1\)`, ylabel: tx`\(x_2\)` });
      const draw = (phd) => {
        const th = phd * DEG, P = packets(x0, th);
        let pk = 1e-9; for (let i = 0; i <= 60; i++) for (let j = 0; j <= 60; j++) pk = Math.max(pk, joint(stat, -XR + (2 * XR * i) / 60, -XR + (2 * XR * j) / 60, P));
        f.raster((a, b) => clamp(Math.pow(joint(stat, a, b, P) / pk, 0.75), 0, 1), { cmap: 'seq', res: 4 });
        f.clear('over');
        f.seg([-XR, -XR], [XR, XR], { c: 'ink', w: 1.2, dash: '5 4', layer: 'over' });
        f.dot(P.qa, P.qb, { c: 'hl', r: 4, layer: 'over' }); f.dot(P.qb, P.qa, { c: 'hl', r: 4, hollow: true, layer: 'over' });
        f.text(2.9, 4.1, tx`\(x_1=x_2\)`, { anchor: 'end', small: true, layer: 'over' });
        // the single-particle picture
        box2.replaceChildren();
        const g = L.fig(box2, { x: [-XR, XR], y: [0, 0.78], aspect: 0.42, maxH: 200, xlabel: tx`\(x\)`, ylabel: tx`\(|\psi|^2\)` });
        g.line(L.sample(-XR, XR, 120, (x) => [x, Math.min(0.78, 0.035 * x * x)]), { c: 'muted', w: 1.2, dash: '3 3' });
        for (const [q, p, c] of [[P.qa, P.pa, 'c4'], [P.qb, P.pb, 'muted']]) { const pts = L.sample(-XR, XR, 160, (x) => [x, Math.exp(-((x - q) ** 2)) / SQPI]); g.area(pts, { c, fo: 0.18, base: 0 }); g.line(pts, { c, w: 2 }); g.arrow([q, 0.66], [q + 0.35 * p, 0.66], { c, w: 1.6 }); }
        g.vline(x0, { c: 'hl', w: 1, dash: '4 4' }); g.vline(-x0, { c: 'hl', w: 1, dash: '4 4' });
        g.handle(x0, 0.06, { c: 'hl', axis: 'x', bounds: [0.2, 3, 0, 1], label: T('release point x0', '放す位置 x0'), onDrag: (x) => ctx.set('x0', clamp(Math.round(x * 20) / 20, 0.2, 3)) });
        g.text(x0, 0.45, tx`\(x_0\)`, { anchor: 'start', dx: 5, small: true, c: 'hl', layer: 'main' });
        // separations
        box3.replaceChildren();
        const R = [0, 1, 2].map((k) => separation(k, x0, th, 121, 8, 110));
        let ym = 0; for (const s of R) for (const p of s.ps) ym = Math.max(ym, p);
        const h = L.fig(box3, { x: [-8, 8], y: [0, ym * 1.12], aspect: 0.45, maxH: 210, xlabel: tx`\(r=x_1-x_2\)`, ylabel: tx`\(P(r)\)` });
        h.vline(0, { c: 'muted', w: 1, dash: '2 3', layer: 'under' });
        [0, 1, 2].forEach((k) => h.line(R[k].rs.map((r, i) => [r, R[k].ps[i]]), { c: SCX[k], w: k === stat ? 3 : 1.6, op: k === stat ? 1 : 0.75 }));
        return { P, R };
      };
      const out = draw(ph0), R = out.R;
      ctx.readout([
        { k: T(tx`overlap \(|\langle\psi_a|\psi_b\rangle|^2=e^{-2x_0^2}\)`, tx`重なり \(|\langle\psi_a|\psi_b\rangle|^2=e^{-2x_0^2}\)`), v: tx`\(${ft(out.P.ov2, 4)}\)` },
        { k: T(tx`\(\langle(x_1-x_2)^2\rangle\): distinguishable, bosons, fermions`, tx`\(\langle(x_1-x_2)^2\rangle\)：区別できる、ボース、フェルミ`), v: tx`\(${fmt(msepExact(0, x0, ph0 * DEG), 3)},\ ${fmt(msepExact(1, x0, ph0 * DEG), 3)},\ ${fmt(msepExact(2, x0, ph0 * DEG), 3)}\)`, tone: 'key' },
        { k: T(tx`chance that \(|x_1-x_2|<\tfrac12\)`, tx`\(|x_1-x_2|<\tfrac12\) となる確率`), v: tx`\(${fmt(R[0].near, 3)},\ ${fmt(R[1].near, 3)},\ ${fmt(R[2].near, 3)}\)` },
        { k: T(tx`phase \(\omega t\)`, tx`位相 \(\omega t\)`), v: tx`\(${fmt(ph0, 0)}^\circ\)` },
      ], out.P.ov2 > 0.05
        ? T(tx`The packets overlap, so the exchange term is large: bosons are found closer together than independent particles, fermions farther apart. As \(x_0\to0\) the fermion pair is forced into the two lowest levels and \(\langle(x_1-x_2)^2\rangle\to3\), against \(1\) for bosons.`, tx`波束が重なっているので交換項が大きく、ボース粒子は独立な粒子より近くに、フェルミ粒子は遠くに見つかります。\(x_0\to0\) ではフェルミ粒子の対は最も低い 2 つの準位に押し込まれ、\(\langle(x_1-x_2)^2\rangle\to3\) となります。ボース粒子では \(1\) です。`)
        : T(tx`At this distance the packets barely overlap and the three pairs have almost the same mean square separation, yet whenever the packets cross at \(\omega t=90^\circ\) the joint density still shows fringes or a hole along the diagonal.`, tx`この距離では波束はほとんど重ならず、3 種類の対の平均二乗間隔はほぼ同じです。それでも \(\omega t=90^\circ\) で波束がすれ違うたびに、同時確率密度の対角線に沿って縞や穴が現れます。`));
      st.anim = L.animator(ah, (dt, t, lab) => {
        const phd = (ph0 + (t / 6) * 360) % 360; draw(phd);
        lab.textContent = T(`phase ${Math.round(phd)}°`, `位相 ${Math.round(phd)}°`);
        return t < 6;
      }, { autoplay: false, once: true, initialT: 0, playLabel: T('Run one period', '1 周期動かす') });
    },
  };
})();
