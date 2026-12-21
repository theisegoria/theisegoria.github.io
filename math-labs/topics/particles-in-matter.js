'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const nt = (x, d = 3) => { if (!Number.isFinite(x)) return '\\infty'; const s = (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d); return s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s; };
  const DEG = 180 / Math.PI;
  const bigT = (x) => (x < 1e5 ? String(Math.round(x)) : (() => { const e = Math.floor(Math.log10(x)); return `${(x / 10 ** e).toFixed(2)}\times10^{${e}}`; })());

  /* ---------------- models (no DOM) ----------------
   * Bethe mass stopping power (PDG review "Passage of particles through matter", eq. 34.5) with the full Tmax and the
   * density effect in the Sternheimer-Peierls general parametrization built from I and the plasma energy (PDG tables).
   * Units: MeV, cm, g. Material data from the PDG Atomic and Nuclear Properties tables (2024).
   */
  const ME = 0.51099895, KB = 0.307075;
  const MATS = [
    { name: ['water', '水'], ZA: 0.55509, I: 79.7e-6, rho: 1.0, hwp: 21.47e-6, X0: 36.08, Ec: 78.33, Z: 7.42 },
    { name: ['silicon', 'シリコン'], ZA: 0.49848, I: 173.0e-6, rho: 2.329, hwp: 31.05e-6, X0: 9.37, Ec: 40.19, Z: 14 },
    { name: ['lead', '鉛'], ZA: 0.39575, I: 823.0e-6, rho: 11.35, hwp: 61.07e-6, X0: 0.5612, Ec: 7.43, Z: 82 },
  ];
  const HEAVY = [
    { name: tx`\mu`, M: 105.6584, z: 1, c: 'c1' }, { name: tx`\pi`, M: 139.5704, z: 1, c: 'c3' },
    { name: 'K', M: 493.677, z: 1, c: 'c4' }, { name: 'p', M: 938.2721, z: 1, c: 'c2' }, { name: tx`\alpha`, M: 3727.379, z: 2, c: 'muted' },
  ];
  function sternheimer(mat) {
    const Cb = 2 * Math.log(mat.I / mat.hwp) + 1;
    let x0, x1;
    if (mat.I < 100e-6) { x1 = 2; x0 = Cb < 3.681 ? 0.2 : 0.326 * Cb - 1.0; } else { x1 = 3; x0 = Cb < 5.215 ? 0.2 : 0.326 * Cb - 1.5; }
    return { Cb, x0, x1, a: (Cb - 4.6052 * x0) / (x1 - x0) ** 3 };
  }
  function delta(bg, mat) {
    const s = mat.st || (mat.st = sternheimer(mat)), x = Math.log10(bg);
    if (x < s.x0) return 0;
    return 4.6052 * x - s.Cb + (x < s.x1 ? s.a * (s.x1 - x) ** 3 : 0);
  }
  function tmax(bg, M) { const g = Math.sqrt(1 + bg * bg), r = ME / M; return (2 * ME * bg * bg) / (1 + 2 * g * r + r * r); }
  function bethe(bg, M, z, mat) {
    const b2 = (bg * bg) / (1 + bg * bg);
    const Lg = 0.5 * Math.log((2 * ME * bg * bg * tmax(bg, M)) / (mat.I * mat.I)) - b2 - delta(bg, mat) / 2;
    return (KB * z * z * mat.ZA * Lg) / b2;   // MeV cm^2 / g
  }
  const bgOfT = (Tk, M) => { const g = 1 + Tk / M; return Math.sqrt(g * g - 1); };
  const bgOfP = (p, M) => p / M;
  function minIonizing(M, mat) {
    let best = { bg: 0, S: Infinity };
    for (let i = 0; i <= 4000; i++) { const bg = 10 ** (-0.5 + (i / 4000) * 3), S = bethe(bg, M, 1, mat); if (S < best.S) best = { bg, S }; }
    return best;
  }
  // CSDA range of a proton in water (g/cm^2 = cm), Bethe from 1 MeV up plus the tabulated range below it
  const R1MEV = 2.46e-3;
  function protonRange(E, mat = MATS[0], M = HEAVY[3].M) {
    const n = 600, a = Math.log(1), b = Math.log(Math.max(E, 1.0001));
    let R = R1MEV;
    for (let i = 0; i < n; i++) { const u = a + ((i + 0.5) / n) * (b - a), Ek = Math.exp(u); R += (Ek * (b - a) / n) / bethe(bgOfT(Ek, M), M, 1, mat); }
    return R / mat.rho;
  }
  function energyForRange(Rt) { let lo = 2, hi = 400; for (let i = 0; i < 60; i++) { const m = 0.5 * (lo + hi); if (protonRange(m) < Rt) lo = m; else hi = m; } return 0.5 * (lo + hi); }
  // Bragg curve in water: residual energy E(z) from the range table, stopping power along the track, a linear fluence loss
  // from nuclear interactions (Bortfeld 1997, 1.2 percent per cm) and range straggling of width 0.012 R^0.935 cm.
  function braggCurve(E0, N = 360) {
    const mat = MATS[0], R = protonRange(E0), zmax = R * 1.15, dz = zmax / N;
    const tab = []; for (let i = 0; i <= 200; i++) { const E = 1 + ((E0 - 1) * i) / 200; tab.push([E, protonRange(E)]); }
    const Eat = (res) => { if (res <= R1MEV) return 0; let k = 1; while (k < tab.length - 1 && tab[k][1] < res) k++; const [e0, r0] = tab[k - 1], [e1, r1] = tab[k]; return e0 + ((e1 - e0) * (res - r0)) / (r1 - r0 || 1); };
    const z = [], mono = [];
    for (let i = 0; i <= N; i++) {
      const zz = i * dz; z.push(zz);
      const E = Eat(R - zz), fl = (1 + 0.012 * (R - zz)) / (1 + 0.012 * R);
      mono.push(E > 1 ? bethe(bgOfT(E, HEAVY[3].M), HEAVY[3].M, 1, mat) * fl : 0);
    }
    const sig = 0.012 * R ** 0.935, dose = z.map((zz) => {
      let s = 0, w = 0;
      for (let j = 0; j <= N; j++) { const g = Math.exp(-0.5 * ((z[j] - zz) / sig) ** 2); s += g * mono[j]; w += g; }
      return w ? s / w : 0;
    });
    let peak = 0; dose.forEach((d, i) => { if (d > dose[peak]) peak = i; });
    const entr = dose[0];
    return { z, dose, mono, R, sigma: sig, peakDepth: z[peak], peakDose: dose[peak], ratio: dose[peak] / entr, entrance: entr };
  }

  // Electromagnetic showers: radiation length, critical energy, Longo-Sestili gamma profile, Heitler's toy model
  const SHOWER = [
    { name: ['lead', '鉛'], X0: 0.5612, Ec: 7.43, Z: 82 }, { name: ['lead tungstate', 'タングステン酸鉛'], X0: 0.8903, Ec: 9.64, Z: 75.8 },
    { name: ['cesium iodide', 'ヨウ化セシウム'], X0: 1.86, Ec: 11.17, Z: 54 }, { name: ['water', '水'], X0: 36.08, Ec: 78.33, Z: 7.42 },
  ];
  function lgamma(x) { const g = 7, c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7]; if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - lgamma(1 - x); x -= 1; let a = c[0]; const t = x + g + 0.5; for (let i = 1; i < 9; i++) a += c[i] / (x + i); return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a); }
  function gammaP(a, x) {   // regularized lower incomplete gamma
    if (x <= 0) return 0;
    if (x < a + 1) { let s = 1 / a, t = s; for (let n = 1; n < 500; n++) { t *= x / (a + n); s += t; if (Math.abs(t) < 1e-15 * Math.abs(s)) break; } return s * Math.exp(-x + a * Math.log(x) - lgamma(a)); }
    let b = x + 1 - a, c = 1e300, d = 1 / b, h = d;
    for (let i = 1; i < 500; i++) { const an = -i * (i - a); b += 2; d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300; c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-15) break; }
    return 1 - Math.exp(-x + a * Math.log(x) - lgamma(a)) * h;
  }
  function shower(E0GeV, m, photon) {
    const S = SHOWER[m], y = (E0GeV * 1000) / S.Ec, b = 0.5, tm = Math.log(y) + (photon ? 0.5 : -0.5), a = b * tm + 1;
    const prof = (t) => (t <= 0 ? 0 : (b * (b * t) ** (a - 1) * Math.exp(-b * t)) / Math.exp(lgamma(a)));
    const contained = (Lx) => gammaP(a, b * Lx);
    let t95 = tm; while (contained(t95) < 0.95) t95 += 0.01;
    return { ...S, y, a, b, tmax: tm, prof, contained, t95, heitlerX: Math.log(y), nGen: Math.log2(y), RM: (21.2052 * S.X0) / S.Ec };
  }

  // Cherenkov light: cos(theta) = 1/(n beta); yield per cm in 300-600 nm from the Frank-Tamm formula
  const LIGHT = [{ name: ['e', 'e'], word: ['electron', '電子'], M: ME, c: 'muted' }, { name: [tx`\mu`, tx`\mu`], word: ['muon', 'ミュー粒子'], M: 105.6584, c: 'c1' }, { name: [tx`\pi`, tx`\pi`], word: ['pion', 'パイ中間子'], M: 139.5704, c: 'c3' }, { name: ['K', 'K'], word: ['kaon', 'K 中間子'], M: 493.677, c: 'c4' }, { name: ['p', 'p'], word: ['proton', '陽子'], M: 938.2721, c: 'c2' }];
  const MEDIA = [{ name: ['water', '水'], n: 1.333 }, { name: ['mineral oil', '鉱油'], n: 1.47 }, { name: [tx`gas \(\mathrm{C_4F_{10}}\)`, tx`気体 \(\mathrm{C_4F_{10}}\)`], n: 1.00137 }];
  const HC = 1239.84198;   // eV nm
  function cherenkov(pGeV, M, n) {
    const p = pGeV * 1000, beta = p / Math.hypot(p, M), c = 1 / (n * beta);
    const on = c < 1, th = on ? Math.acos(c) : 0, s2 = on ? 1 - c * c : 0;
    return { beta, on, theta: th, thresholdP: M / Math.sqrt(n * n - 1) / 1000, yieldPerCm: 369.81 * (HC / 300 - HC / 600) * s2, thetaMax: Math.acos(1 / n) };
  }
  // where cone rays from a track segment hit the floor (z = 0) or the side wall (r = Rt) of a cylindrical tank
  function coneHits(V, dir, theta, ell, Rt, ns = 24, nphi = 120) {
    const d = dir, u = Math.abs(d[2]) < 0.9 ? [d[1], -d[0], 0] : [1, 0, 0], ul = Math.hypot(...u), U = u.map((q) => q / ul);
    const W = [d[1] * U[2] - d[2] * U[1], d[2] * U[0] - d[0] * U[2], d[0] * U[1] - d[1] * U[0]], hits = [];
    for (let i = 0; i < ns; i++) {
      const s = ((i + 0.5) / ns) * ell, P = [V[0] + s * d[0], V[1] + s * d[1], V[2] + s * d[2]];
      for (let k = 0; k < nphi; k++) {
        const ph = (2 * Math.PI * k) / nphi, ct = Math.cos(theta), stt = Math.sin(theta);
        const r = [0, 1, 2].map((q) => ct * d[q] + stt * (Math.cos(ph) * U[q] + Math.sin(ph) * W[q]));
        let tf = r[2] < -1e-9 ? -P[2] / r[2] : Infinity;
        const A = r[0] ** 2 + r[1] ** 2, B = 2 * (P[0] * r[0] + P[1] * r[1]), C = P[0] ** 2 + P[1] ** 2 - Rt * Rt;
        const tw = A > 1e-12 ? (-B + Math.sqrt(Math.max(0, B * B - 4 * A * C))) / (2 * A) : Infinity;
        const t = Math.min(tf, tw);
        if (!Number.isFinite(t)) continue;
        hits.push({ p: [P[0] + t * r[0], P[1] + t * r[1], P[2] + t * r[2]], floor: tf <= tw, from: P, s });
      }
    }
    return hits;
  }
  const M = { ME, KB, MATS, HEAVY, sternheimer, delta, tmax, bethe, bgOfT, bgOfP, minIonizing, protonRange, energyForRange, braggCurve, SHOWER, lgamma, gammaP, shower, LIGHT, MEDIA, cherenkov, coneHits };
  (window.LabModels = window.LabModels || {})['particles-in-matter'] = M;

  /* ================= 1. Bethe-Bloch and the Bragg peak ================= */
  const braggCache = new Map();
  const braggOf = (E) => { if (!braggCache.has(E)) { if (braggCache.size > 80) braggCache.clear(); braggCache.set(E, braggCurve(E)); } return braggCache.get(E); };
  const LY = (y) => Math.log10(y);
  D['pim-bethe'] = {
    render(ctx, v) {
      const mat = MATS[v.mat], E = v.E, B = braggOf(E), mip = minIonizing(HEAVY[0].M, mat);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cp1 = L.h('p', 'lab-cap', c1), h1 = L.h('div', '', c1), cp2 = L.h('p', 'lab-cap', c2), h2 = L.h('div', '', c2);
      L.setText(cp1, T(tx`Mean energy loss \(-\langle dE/dx\rangle\) in ${mat.name[0]} against momentum, from the Bethe formula with the density effect, both axes logarithmic. Every singly charged particle reaches the same minimum near \(\beta\gamma\approx3.5\); slower particles lose energy as \(1/\beta^2\), so at a given momentum the heavier ones lose more. The gold dot is the proton of the right panel.`, tx`${mat.name[1]}中での平均エネルギー損失 \(-\langle dE/dx\rangle\) を運動量に対して描いています。密度効果を含むベーテの式によるもので、両軸とも対数です。電荷 1 の粒子はどれも \(\beta\gamma\approx3.5\) 付近で同じ最小値に達します。遅い粒子は \(1/\beta^2\) のようにエネルギーを失うので、同じ運動量なら重い粒子ほど多く失います。金色の点は右の図の陽子です。`));
      L.setText(cp2, T(tx`Dose against depth for a ${E} MeV proton beam in water. The stopping power grows as the protons slow, so most energy is deposited in a peak just before the range \(R\). Drag the gold peak onto the depth you want to treat: the beam energy follows.`, tx`水中の ${E} MeV の陽子線の線量を深さに対して描いています。陽子が遅くなるにつれて阻止能が増えるので、エネルギーの大部分は飛程 \(R\) の直前のピークで落とされます。金色のピークを治療したい深さまでドラッグすると、ビームのエネルギーがそれに従います。`));
      // Bethe curves
      const f = L.fig(h1, { x: [-1.5, 3], y: [LY(0.8), LY(150)], aspect: 0.8, maxH: 380, xlabel: T(tx`momentum \(p\) (GeV/\(c\))`, tx`運動量 \(p\)（GeV/\(c\)）`), ylabel: tx`\(-\langle dE/dx\rangle\) (MeV cm²/g)`, ticksX: [[-1, '0.1'], [0, '1'], [1, '10'], [2, '100'], [3, '1000']], ticksY: [[0, '1'], [LY(2), '2'], [LY(5), '5'], [1, '10'], [LY(20), '20'], [LY(50), '50'], [2, '100']] });
      f.hline(LY(mip.S), { c: 'muted', dash: '3 3', w: 1 });
      HEAVY.forEach((P) => {
        const pts = L.seq(261, (i) => { const lp = -1.5 + (4.5 * i) / 260, bg = bgOfP(10 ** lp * 1000, P.M); if (bg < 0.06) return null; const S = bethe(bg, P.M, P.z, mat); return S > 0 ? [lp, LY(S)] : null; }).filter((p) => p && p[1] <= LY(150));
        if (pts.length > 1) { f.line(pts, { c: P.c, w: 2 }); const lab = pts.find((q) => q[1] < LY(P.z > 1 ? 40 : 12)) || pts[0]; f.text(lab[0], lab[1], tx`\(${P.name}\)`, { anchor: 'start', dx: 7, dy: -4, small: true, c: P.c, layer: 'main' }); }
      });
      const pp = Math.sqrt(E * E + 2 * E * HEAVY[3].M) / 1000, Sp = bethe(bgOfT(E, HEAVY[3].M), HEAVY[3].M, 1, mat);
      f.dot(LY(pp), LY(Sp), { c: 'hl', r: 6 });
      // Bragg curve
      const xm = Math.max(4, B.R * 1.2), ym = B.ratio * 1.15;
      const g = L.fig(h2, { x: [0, xm], y: [0, ym], aspect: 0.8, maxH: 380, xlabel: T('depth in water (cm)', '水中の深さ（cm）'), ylabel: T('dose relative to the entrance', '入口に対する相対線量') });
      g.area(B.z.filter((z) => z <= xm).map((z, i) => [z, B.dose[i] / B.entrance]), { c: 'c2', fo: 0.18, base: 0 });
      g.line(B.z.filter((z) => z <= xm).map((z, i) => [z, B.dose[i] / B.entrance]), { c: 'c2', w: 2.4 });
      g.vline(B.R, { c: 'c3', dash: '5 4', w: 1.3 });
      g.text(B.R, ym * 0.94, tx`\(R=${nt(B.R, 1)}\) cm`, { anchor: 'start', dx: 5, small: true, c: 'c3', layer: 'main' });
      g.handle(B.peakDepth, B.ratio, { c: 'hl', axis: 'x', label: T('Bragg peak', 'ブラッグピーク'), bounds: [protonRange(50) * 0.98, xm, 0, ym], onDrag: (x) => { const Ei = Math.round(L.clamp(energyForRange(x / (B.peakDepth / B.R)), 50, 250)); ctx.set('E', Ei); } });
      L.legend(ctx.host, [...HEAVY.map((P) => ({ c: P.c, label: tx`\(${P.name}\)` })), { c: 'c2', label: T('proton dose in water', '水中の陽子の線量') }, { c: 'hl', kind: 'dot', label: T('this proton', 'この陽子') }]);
      ctx.readout([
        { k: T('minimum ionizing muon', '最小電離のミュー粒子'), v: T(tx`\(${nt(mip.S, 3)}\) MeV cm²/g at \(\beta\gamma=${nt(mip.bg, 1)}\)`, tx`\(\beta\gamma=${nt(mip.bg, 1)}\) で \(${nt(mip.S, 3)}\) MeV cm²/g`), tone: 'key' },
        { k: T(tx`same, times density \(\rho=${mat.rho}\) g/cm³`, tx`同じく密度 \(\rho=${mat.rho}\) g/cm³ を掛けると`), v: `${nt(mip.S * mat.rho, 2)} MeV/cm` },
        { k: T(tx`proton: \(\beta\gamma\), loss in ${mat.name[0]}`, tx`陽子：\(\beta\gamma\)、${mat.name[1]}中の損失`), v: tx`\(${nt(bgOfT(E, HEAVY[3].M), 3)}\), \(${nt(Sp, 2)}\) MeV cm²/g` },
        { k: T(tx`range \(R\) in water (CSDA)`, tx`水中の飛程 \(R\)（CSDA）`), v: `${nt(B.R, 2)} cm`, tone: 'key' },
        { k: T('peak depth; peak to entrance', 'ピークの深さ、ピークと入口の比'), v: `${nt(B.peakDepth, 2)} cm; ${nt(B.ratio, 2)}` },
        { k: T(tx`range straggling \(\sigma\)`, tx`飛程のふらつき \(\sigma\)`), v: `${nt(B.sigma * 10, 1)} mm` },
      ], T(tx`The range grows roughly as \(E^{1.77}\) (the Bragg–Kleeman rule), so the depth of the peak is set by the energy alone and the dose beyond it falls to almost nothing: the advantage of protons over X-rays, whose dose decays exponentially past the tumor.`, tx`飛程はおよそ \(E^{1.77}\) のように増える（ブラッグ・クリーマンの規則）ので、ピークの深さはエネルギーだけで決まり、その先の線量はほとんど 0 に落ちます。腫瘍の先でも線量が指数関数的にしか減らない X 線に対する陽子の利点です。`));
    },
  };

  /* ================= 2. electromagnetic showers ================= */
  D['pim-shower'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const E0 = 10 ** v.lE, S = shower(E0, v.mat, v.part === 1), Lc = v.L, cont = S.contained(Lc);
      const nG = Math.max(0, Math.floor(S.nGen)), G = Math.min(nG, 7), xEnd = Math.max(S.heitlerX, 1), XM = Math.max(xEnd * 1.08, 2);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cp1 = L.h('p', 'lab-cap', c1), h1 = L.h('div', '', c1), ah = L.h('div', '', c1), cp2 = L.h('p', 'lab-cap', c2), h2 = L.h('div', '', c2);
      const eName = E0 >= 1000 ? `${nt(E0 / 1000, 2)} TeV` : `${nt(E0, E0 < 10 ? 2 : 0)} GeV`;
      L.setText(cp1, T(tx`Heitler's model of a ${eName} ${v.part ? 'photon' : 'electron'} shower in ${S.name[0]}. Every \(X_0\ln2\) each electron radiates a photon and each photon converts into a pair, sharing the energy equally, so the number of particles doubles until the energy per particle falls to the critical energy \(E_c=${S.Ec}\) MeV, at depth \(X_0\ln(E_0/E_c)\). Schematic: real splittings are random and unequal.`, tx`${S.name[1]}中の ${eName} の${v.part ? '光子' : '電子'}が起こすシャワーのハイトラー模型です。\(X_0\ln2\) ごとに、電子は光子を一つ放射し、光子は電子対に変わり、エネルギーを等分します。粒子数は、粒子あたりのエネルギーが臨界エネルギー \(E_c=${S.Ec}\) MeV に下がるまで倍々に増え、その深さは \(X_0\ln(E_0/E_c)\) です。模式図で、実際の分岐は無作為で不均等です。`));
      L.setText(cp2, T(tx`The measured shape is a gamma distribution in depth \(t=x/X_0\) with its maximum at \(t_{\max}=\ln(E_0/E_c)${v.part ? '+' : '-'}0.5\). Drag the gold marker to set the length of the calorimeter: the blue area is contained, the orange tail leaks out of the back.`, tx`実際の形は深さ \(t=x/X_0\) についてのガンマ分布で、最大は \(t_{\max}=\ln(E_0/E_c)${v.part ? '+' : '-'}0.5\) にあります。金色の印をドラッグしてカロリメータの長さを決めてください。青い部分が内部に収まり、橙の裾が後ろから漏れ出します。`));
      const drawTree = (u) => {
        h1.replaceChildren();
        const f = L.fig(h1, { x: [-0.2, XM], y: [-1.15, 1.15], aspect: 0.72, maxH: 360, grid: false, xlabel: T(tx`depth \(t=x/X_0\)`, tx`深さ \(t=x/X_0\)`), ticksY: [] });
        const yOf = (g, i) => ((i + 0.5) / 2 ** g) * 2 - 1, kind = [[v.part]];
        for (let g = 1; g <= G; g++) { const prev = kind[g - 1], cur = []; prev.forEach((k) => cur.push(...(k === 0 ? [0, 1] : [0, 0]))); kind.push(cur); }
        for (let g = 1; g <= G && g <= u; g++) {
          const fr = Math.min(1, u - g + 1);
          for (let i = 0; i < 2 ** g; i++) {
            const pg = g - 1, pi = i >> 1, x0 = pg * Math.LN2, y0 = yOf(pg, pi), x1 = x0 + fr * Math.LN2, y1 = y0 + fr * (yOf(g, i) - y0), ph = kind[g][i] === 1;
            f.seg([x0, y0], [x1, y1], { c: ph ? 'c2' : 'c1', w: g < 5 ? 1.8 : 1.1, dash: ph ? '3 2' : null });
          }
        }
        if (u >= G + 1 && nG > G) {
          const xa = G * Math.LN2;
          f.poly([[xa, -1], [xEnd, -1], [xEnd, 1], [xa, 1]], { c: 'c4', fill: 'c4', fo: 0.16, w: 0 });
          f.text((xa + xEnd) / 2, 0, tx`\(2^{${nG}}\approx${bigT(2 ** nG)}\)`, { anchor: 'middle', dy: 4, small: true, c: 'c4', layer: 'main' });
        }
        if (u >= G + 1) { f.vline(S.heitlerX, { c: 'c3', dash: '5 4', w: 1.4 }); f.text(S.heitlerX, -1.1, tx`\(X_{\max}\)`, { anchor: 'end', dx: -4, dy: -2, small: true, c: 'c3', layer: 'main' }); }
        f.dot(0, 0, { c: 'hl', r: 5 });
      };
      ctx.state.anim = L.animator(ah, (dt, t, lab) => {
        const u = Math.min(G + 1, t * 1.5); drawTree(u);
        lab.textContent = T(`generation ${Math.min(G, Math.floor(u))} of ${nG}`, `第 ${Math.min(G, Math.floor(u))} 世代 / ${nG}`);
        return u < G + 1;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Grow the shower', 'シャワーを育てる') });
      // longitudinal profile
      const TM = 40, ymx = 1.15 * S.prof(Math.max(0.3, S.tmax)) * 100;
      const g = L.fig(h2, { x: [0, TM], y: [0, ymx], aspect: 0.72, maxH: 360, xlabel: T(tx`depth \(t=x/X_0\)`, tx`深さ \(t=x/X_0\)`), ylabel: T(tx`\(\frac{1}{E_0}\frac{dE}{dt}\) (% per \(X_0\))`, tx`\(\frac{1}{E_0}\frac{dE}{dt}\)（\(X_0\) あたり %）`) });
      const pin = L.sample(0.001, Lc, 160, (t) => [t, 100 * S.prof(t)]), pout = L.sample(Lc, TM, 160, (t) => [t, 100 * S.prof(t)]);
      g.area(pin, { c: 'c1', fo: 0.28, base: 0 }); g.area(pout, { c: 'c2', fo: 0.45, base: 0 });
      g.line(L.sample(0.001, TM, 320, (t) => [t, 100 * S.prof(t)]), { c: 'ink', w: 1.8 });
      g.vline(S.tmax, { c: 'c3', dash: '5 4', w: 1.3 });
      /* t_max is named in the legend */
      g.handle(Lc, 100 * S.prof(Lc), { c: 'hl', axis: 'x', label: T('back of the calorimeter', 'カロリメータの後端'), bounds: [5, TM, 0, ymx], onDrag: (x) => ctx.set('L', Math.round(x * 2) / 2) });
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`electrons and positrons`, '電子と陽電子') }, { c: 'c2', dash: true, label: T('photons', '光子') }, { c: 'c1', kind: 'fill', label: T('energy contained', '収まるエネルギー') }, { c: 'c2', kind: 'fill', label: T('leakage', '漏れ') }, { c: 'c3', dash: true, label: T(tx`shower maximum \(t_{\max}\), Heitler's \(X_{\max}\)`, tx`シャワーの最大 \(t_{\max}\)、ハイトラーの \(X_{\max}\)`) }]);
      ctx.readout([
        { k: T(tx`radiation length \(X_0\); critical energy \(E_c\)`, tx`放射長 \(X_0\)、臨界エネルギー \(E_c\)`), v: `${nt(S.X0, 3)} cm; ${S.Ec} MeV` },
        { k: T(tx`\(E_0/E_c\), particles at the maximum`, tx`\(E_0/E_c\)、最大時の粒子数`), v: tx`\(${bigT(S.y)}\)` },
        { k: T(tx`maximum \(t_{\max}\)`, tx`最大の位置 \(t_{\max}\)`), v: tx`\(${nt(S.tmax, 2)}\,X_0=${nt(S.tmax * S.X0, 1)}\) cm`, tone: 'key' },
        { k: T('calorimeter depth', 'カロリメータの深さ'), v: tx`\(${nt(Lc, 1)}\,X_0=${nt(Lc * S.X0, 1)}\) cm` },
        { k: T('energy contained', '収まるエネルギー'), v: `${nt(100 * cont, 2)}%`, tone: cont > 0.98 ? 'good' : 'warn' },
        { k: T('95% containment depth', '95% が収まる深さ'), v: tx`\(${nt(S.t95, 1)}\,X_0\)` },
        { k: T(tx`Molière radius \(R_M=21.2\,\mathrm{MeV}\,X_0/E_c\)`, tx`モリエール半径 \(R_M=21.2\,\mathrm{MeV}\,X_0/E_c\)`), v: `${nt(S.RM, 2)} cm` },
      ], T(tx`The depth of the maximum grows only as \(\ln E_0\), so a calorimeter of fixed length works across many decades of energy. Lateral size is set by the Molière radius: a cylinder of radius \(2R_M\) holds about 95% of the energy.`, tx`最大の深さは \(\ln E_0\) のようにしか増えないので、長さの決まったカロリメータが何桁ものエネルギーで使えます。横の広がりはモリエール半径で決まり、半径 \(2R_M\) の円柱にエネルギーの約 95% が収まります。`));
    },
  };

  /* ================= 3. Cherenkov rings in a water tank (3D) ================= */
  const TANK = { R: 1.6, H: 3.2, V: [0, 0, 1.7], ell: 0.6, s: 0.14 };
  function tankPMTs() {
    const s = TANK.s, floor = [], wall = [], fkey = new Map(), wkey = new Map();
    for (let i = -12; i <= 12; i++) for (let j = -12; j <= 12; j++) { const x = i * s, y = j * s; if (Math.hypot(x, y) < TANK.R - 0.08) { fkey.set(`${i},${j}`, floor.length); floor.push([x, y, 0.03]); } }
    const dphi = s / TANK.R, nphi = Math.floor(Math.PI / dphi);
    for (let r = 0; r * s + 0.16 < TANK.H - 0.12; r++) for (let k = 0; k <= nphi; k++) { const ph = (k + 0.5) * dphi; if (ph > Math.PI) continue; wkey.set(`${r},${k}`, wall.length); wall.push([(TANK.R - 0.03) * Math.cos(ph), (TANK.R - 0.03) * Math.sin(ph), 0.16 + r * s]); }
    return { floor, wall, fkey, wkey, dphi };
  }
  function litCounts(hits, P) {
    const cf = new Float64Array(P.floor.length), cw = new Float64Array(P.wall.length), s = TANK.s;
    for (const h of hits) {
      const [x, y, z] = h.p;
      if (h.floor) { const k = P.fkey.get(`${Math.round(x / s)},${Math.round(y / s)}`); if (k !== undefined) cf[k]++; }
      else { const ph = Math.atan2(y, x); if (ph < 0) continue; const k = P.wkey.get(`${Math.round((z - 0.16) / s)},${Math.round(ph / P.dphi - 0.5)}`); if (k !== undefined) cw[k]++; }
    }
    return { cf, cw };
  }
  D['pim-cherenkov'] = {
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
        st.leg = L.h('div', '', st.frame);
      }
      const part = LIGHT[v.part], med = MEDIA[v.med], p = 10 ** v.lp, C = cherenkov(p, part.M, med.n), tilt = v.tilt / DEG;
      const dir = [Math.sin(tilt), 0, -Math.cos(tilt)];
      st.cur = { part, med, p, C, dir };
      L.setText(st.cap1, T(tx`A cutaway of a cylindrical Cherenkov detector, 3.2 m across and lined with photomultipliers, filled with ${med.name[0]} (\(n=${med.n}\)). A ${part.word[0]} \(${part.name[0]}\) of momentum \(${nt(p, 2)}\) GeV/\(c\) starts at the gold vertex; along its first 0.6 m it emits light on a cone of half-angle \(\theta_c\), which paints a ring of lit tubes. Drag the gold tip to tilt the track: the ring becomes an ellipse, a conic section of the cone.`, tx`光電子増倍管を内張りした直径 3.2 m の円筒形チェレンコフ検出器の断面図で、中は${med.name[1]}（\(n=${med.n}\)）で満たされています。運動量 \(${nt(p, 2)}\) GeV/\(c\) の${part.word[1]} \(${part.name[1]}\) が金色の点から出発し、最初の 0.6 m の間に半頂角 \(\theta_c\) の円錐の上に光を出し、光った管の環を描きます。金色の先端をドラッグして飛跡を傾けると、環は楕円、つまり円錐の切り口になります。`));
      L.setText(st.cap2, T(tx`The Cherenkov angle \(\cos\theta_c=1/(n\beta)\) against momentum for five particles in ${med.name[0]}. Each curve starts at its threshold \(\beta=1/n\) and saturates at \(\theta_{\max}=\arccos(1/n)\); at a given momentum the angle tells the mass.`, tx`${med.name[1]}中の五つの粒子について、チェレンコフ角 \(\cos\theta_c=1/(n\beta)\) を運動量に対して描いています。各曲線はしきい値 \(\beta=1/n\) から始まり \(\theta_{\max}=\arccos(1/n)\) に飽和します。同じ運動量なら角度から質量がわかります。`));
      // 2D: angle against momentum
      st.g2.replaceChildren();
      const thMax = C.thetaMax * DEG, f = L.fig(st.g2, { x: [-1, 1], y: [0, thMax * 1.12], aspect: 0.85, maxH: 380, xlabel: T(tx`momentum \(p\) (GeV/\(c\))`, tx`運動量 \(p\)（GeV/\(c\)）`), ylabel: T(tx`\(\theta_c\) (degrees)`, tx`\(\theta_c\)（度）`), ticksX: [[-1, '0.1'], [-0.5, '0.3'], [0, '1'], [0.5, '3'], [1, '10']] });
      f.hline(thMax, { c: 'muted', dash: '3 3', w: 1 });
      LIGHT.forEach((P) => {
        const pts = L.seq(301, (i) => { const lq = -1 + (2 * i) / 300, c = cherenkov(10 ** lq, P.M, med.n); return c.on ? [lq, c.theta * DEG] : null; }).filter(Boolean);
        if (pts.length > 1) { f.line(pts, { c: P.c, w: P === part ? 2.8 : 1.8, op: P === part ? 1 : 0.8 }); const q = pts[Math.min(pts.length - 1, 6)]; f.text(q[0], q[1], tx`\(${P.name[0]}\)`, { anchor: 'start', dx: 6, dy: P.M < 1 ? -6 : 12, small: true, c: P.c, layer: 'main' }); }
        else if (pts.length === 0) { /* below threshold over the whole range */ }
      });
      f.vline(v.lp, { c: 'hl', w: 1, op: 0.6 });
      f.dot(v.lp, C.theta * DEG, { c: 'hl', r: 6, hollow: !C.on });
      st.leg.replaceChildren();
      L.legend(st.leg, [...LIGHT.map((P) => ({ c: P.c, label: tx`\(${P.name[0]}\)` })), { c: 'hl', kind: 'dot', label: T('this particle; lit photomultipliers', 'この粒子、光った光電子増倍管') }]);
      const others = LIGHT.filter((P) => P !== part).map((P) => ({ P, c: cherenkov(p, P.M, med.n) }));
      const near = others.reduce((b, o) => (o.c.on && (!b || Math.abs(o.c.theta - C.theta) < Math.abs(b.c.theta - C.theta)) ? o : b), null);
      ctx.readout([
        { k: T(tx`speed \(\beta\)`, tx`速さ \(\beta\)`), v: tx`\(${nt(C.beta, 5)}\)` },
        { k: T(tx`Cherenkov angle \(\theta_c\)`, tx`チェレンコフ角 \(\theta_c\)`), v: C.on ? tx`\(${nt(C.theta * DEG, 2)}^\circ\)` : T('no light: below threshold', '光なし：しきい値未満'), tone: C.on ? 'key' : 'warn' },
        { k: T(tx`threshold momentum \(m/\sqrt{n^2-1}\)`, tx`しきい運動量 \(m/\sqrt{n^2-1}\)`), v: tx`\(${nt(C.thresholdP * 1000, 1)}\) MeV/\(c\)` },
        { k: T('photons per cm, 300 to 600 nm', '1 cm あたりの光子数（300〜600 nm）'), v: tx`\(${nt(C.yieldPerCm, 1)}\)`, tone: 'key' },
        { k: T('ring on the floor, vertical track', '床の環（鉛直な飛跡）'), v: C.on ? T(tx`radius \(${nt((TANK.V[2] - TANK.ell) * Math.tan(C.theta), 2)}\) to \(${nt(TANK.V[2] * Math.tan(C.theta), 2)}\) m`, tx`半径 \(${nt((TANK.V[2] - TANK.ell) * Math.tan(C.theta), 2)}\)〜\(${nt(TANK.V[2] * Math.tan(C.theta), 2)}\) m`) : '' },
        { k: T('nearest other hypothesis', '最も近い別の仮説'), v: near ? tx`\(${near.P.name[0]}\): \(${nt(near.c.theta * DEG, 2)}^\circ\)` : T('none above threshold', 'しきい値を超えるものなし') },
      ], T(tx`The light is emitted at a fixed angle because the particle outruns its own wavefronts: in time \(t\) it moves \(\beta ct\) while the light moves \(ct/n\). The ring's radius measures the angle, and with the momentum from a magnetic spectrometer, the mass.`, tx`光が決まった角度で出るのは、粒子が自分の出した波面を追い越すからです。時間 \(t\) の間に粒子は \(\beta ct\) 進み、光は \(ct/n\) 進みます。環の半径から角度がわかり、磁気スペクトロメータで測った運動量と合わせると質量がわかります。`));
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 1.0 : 0.82, maxH: 520, camera: [3.3, -6.2, 4.6], target: [0, 0.25, 1.25], fov: 34,
        label: T('3D cutaway of a water Cherenkov tank with a particle track, its light cone and a ring of lit photomultipliers. Drag to rotate; drag the gold tip to tilt the track.', '粒子の飛跡、光の円錐、光った光電子増倍管の環をもつ水チェレンコフ槽の 3D 断面図。ドラッグで回転、金色の先端をドラッグすると飛跡が傾きます。'),
        init(S) {
          st.flat = false; const TH = S.THREE, R = TANK.R, H = TANK.H;
          st.P = tankPMTs();
          S.surface((u, w) => [u * Math.cos(w), u * Math.sin(w), 0], { u: [0, R], v: [0, 2 * Math.PI], nu: 8, nv: 96, c: '#16181c', rough: 0.7, coat: 0.1 });
          const wall = S.surface((u, w) => [R * Math.cos(w), R * Math.sin(w), u], { u: [0, H], v: [0, Math.PI], nu: 4, nv: 64, c: '#1d2025', rough: 0.65, coat: 0.1 }); wall.material.side = TH.DoubleSide;
          const steel = { metal: 0.9, rough: 0.28 };
          S.surface((u, w) => [(R + 0.06) * Math.cos(w), (R + 0.06) * Math.sin(w), u], { u: [0, H], v: [0, Math.PI], nu: 4, nv: 64, c: '#b9bec6', ...steel });
          S.tube(L.seq(97, (i) => [(R + 0.03) * Math.cos((2 * Math.PI * i) / 96), (R + 0.03) * Math.sin((2 * Math.PI * i) / 96), 0]), { r: 0.045, c: '#b9bec6', closed: true, ...steel });
          S.tube(L.seq(49, (i) => [(R + 0.03) * Math.cos((Math.PI * i) / 48), (R + 0.03) * Math.sin((Math.PI * i) / 48), H]), { r: 0.045, c: '#b9bec6', ...steel });
          st.dark = new TH.Color('#4a3d24');
          st.pmF = S.points(st.P.floor, { colours: st.P.floor.map(() => st.dark), r: 0.052, max: st.P.floor.length, rough: 0.25, coat: 0.8 });
          st.pmW = S.points(st.P.wall, { colours: st.P.wall.map(() => st.dark), r: 0.052, max: st.P.wall.length, rough: 0.25, coat: 0.8 });
          st.track = S.tube([[0, 0, 2.6], [0, 0, 1.7]], { r: 0.022, c: 'hl', glow: 0.7 });
          st.vtx = S.sphere(TANK.V, 0.05, { c: 'hl' });
          st.rays = S.lines([], { c: 'c2', opacity: 0.55, w: 1.2 });
          st.hdl = S.handle([0, 0, 1.5], { c: 'hl', label: T('track', '飛跡'), plane: [[0, 1, 0], [0, 0, 0]], onDrag: (q) => {
            const ang = L.clamp(Math.atan2(q.x - TANK.V[0], TANK.V[2] - q.z) * DEG, 0, 30), a = Math.round(ang) / DEG;
            ctx.set('tilt', Math.round(ang));
            return [TANK.V[0] + 1.1 * Math.sin(a), 0, TANK.V[2] - 1.1 * Math.cos(a)];
          } });
          st.offLab = S.label('', [0, 0, 1.2], { small: true });
          S.fitStage?.();
        },
        update(S) {
          const cu = st.cur, V = TANK.V, d = cu.dir, end = [V[0] + TANK.ell * d[0], V[1], V[2] + TANK.ell * d[2]];
          st.track.update([V, end]);
          st.hdl.at([V[0] + 1.1 * d[0], 0, V[2] + 1.1 * d[2]]);
          const lit = S.colour('c2'), hot = S.colour('hl'), TH = S.THREE;
          if (cu.C.on) {
            const hits = coneHits(V, d, cu.C.theta, TANK.ell, TANK.R), cnt = litCounts(hits, st.P), mx = Math.max(1, ...cnt.cf, ...cnt.cw);
            const col = (c) => (c > 0 ? new TH.Color().copy(lit).lerp(hot, Math.min(1, c / mx)).multiplyScalar(0.55 + 0.6 * Math.min(1, (2 * c) / mx)) : st.dark);
            st.pmF.update(st.P.floor, Array.from(cnt.cf, col)); st.pmW.update(st.P.wall, Array.from(cnt.cw, col));
            const ray = coneHits(V, d, cu.C.theta, TANK.ell, TANK.R, 4, 28).filter((h) => h.floor || Math.atan2(h.p[1], h.p[0]) >= -0.2);
            st.rays.update(ray.map((h) => [h.from, h.p]));
            st.offLab.show(false);
          } else {
            st.pmF.update(st.P.floor, st.P.floor.map(() => st.dark)); st.pmW.update(st.P.wall, st.P.wall.map(() => st.dark));
            st.rays.update([]);
            st.offLab.set([0.15, 0, 1.2], T('below threshold: no light', 'しきい値未満：光なし')); st.offLab.show(true);
          }
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const cu = st.cur, f2 = L.fig(st.v3, { x: [-1.8, 1.8], y: [-1.8, 1.8], equal: true, axes: false, grid: false, maxH: 380 });
          f2.circle(0, 0, TANK.R, { c: 'muted', w: 1.4 });
          if (cu.C.on) coneHits(TANK.V, cu.dir, cu.C.theta, TANK.ell, TANK.R, 12, 90).filter((h) => h.floor).forEach((h) => f2.dot(h.p[0], h.p[1], { c: 'c2', r: 1.6 }));
          L.setText(st.cap1, T('Where the Cherenkov light reaches the floor of the tank, seen from above.', 'チェレンコフ光が槽の床に届く位置を上から見たものです。'));
        },
      });
    },
  };
})();
