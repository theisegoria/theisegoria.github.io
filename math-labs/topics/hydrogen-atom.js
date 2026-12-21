'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * Atomic units: lengths in Bohr radii a0, energies in hartrees (1 hartree = 27.211386 eV), electron mass and hbar = 1,
   * infinite nuclear mass. Radial equation for u = rR: u'' = [l(l+1)/r^2 - 2/r - 2E] u.
   * A perturbing term beta/r^2 is added for the degeneracy lab: it keeps the problem exactly solvable with
   * l -> l' where l'(l'+1) = l(l+1) + 2 beta, which is the shape of a quantum defect.
   */
  const HA = 27.211386, ANG = 0.0529177;   // eV per hartree; nm per Bohr radius
  const fact = (k) => { let p = 1; for (let i = 2; i <= k; i++) p *= i; return p; };
  function laguerre(k, a, x) {   // generalized Laguerre polynomial L_k^a(x)
    if (k === 0) return 1;
    let p0 = 1, p1 = 1 + a - x;
    for (let j = 1; j < k; j++) { const p2 = ((2 * j + 1 + a - x) * p1 - (j + a) * p0) / (j + 1); p0 = p1; p1 = p2; }
    return p1;
  }
  const norm = (n, l) => Math.sqrt(Math.pow(2 / n, 3) * fact(n - l - 1) / (2 * n * fact(n + l)));
  function R(n, l, r) { const rho = (2 * r) / n; return norm(n, l) * Math.pow(rho, l) * Math.exp(-rho / 2) * laguerre(n - l - 1, 2 * l + 1, rho); }
  function plm(l, m, x) {   // associated Legendre P_l^m(x), m >= 0, without the Condon-Shortley sign
    let pmm = 1; const s = Math.sqrt(Math.max(0, 1 - x * x));
    for (let i = 1; i <= m; i++) pmm *= (2 * i - 1) * s;
    if (l === m) return pmm;
    let pm1 = x * (2 * m + 1) * pmm; if (l === m + 1) return pm1;
    let p = 0; for (let ll = m + 2; ll <= l; ll++) { p = ((2 * ll - 1) * x * pm1 - (ll + m - 1) * pmm) / (ll - m); pmm = pm1; pm1 = p; }
    return p;
  }
  function Y(l, m, th, ph) {   // real spherical harmonic
    const am = Math.abs(m), N = Math.sqrt(((2 * l + 1) / (4 * PI)) * (fact(l - am) / fact(l + am))), P = plm(l, am, Math.cos(th));
    return m === 0 ? N * P : m > 0 ? Math.SQRT2 * N * P * Math.cos(am * ph) : Math.SQRT2 * N * P * Math.sin(am * ph);
  }
  const energy = (n) => -0.5 / (n * n);
  const eV = (n) => HA * energy(n);
  const rMean = (n, l) => (3 * n * n - l * (l + 1)) / 2;
  const r2Mean = (n, l) => (n * n * (5 * n * n + 1 - 3 * l * (l + 1))) / 2;
  // classical turning points of the effective potential at energy E (hartree), E < 0
  function turning(E, l) {
    const q = l * (l + 1), d = 1 + 2 * E * q;
    if (q === 0) return [0, -1 / E];
    if (d < 0) return null;
    return [(1 - Math.sqrt(d)) / (-2 * E), (1 + Math.sqrt(d)) / (-2 * E)];
  }
  const Veff = (l, r, beta = 0) => -1 / r + (l * (l + 1) + 2 * beta) / (2 * r * r);
  // perturbed problem V = -1/r + beta/r^2
  const lp = (l, beta) => -0.5 + Math.sqrt((l + 0.5) * (l + 0.5) + 2 * beta);
  const nStar = (n, l, beta) => n - l - 1 + lp(l, beta) + 1;
  const defect = (l, beta) => l - lp(l, beta);
  const energyB = (n, l, beta) => -0.5 / Math.pow(nStar(n, l, beta), 2);
  // Numerov integration of u'' = f u outward from the origin, f = (l(l+1) + 2 beta)/r^2 - 2/r - 2E
  function shoot(E, l, rmax, N = 1600, beta = 0) {
    const h = rmax / N, q = l * (l + 1) + 2 * beta, s = lp(l, beta) + 1, f = (r) => q / (r * r) - 2 / r - 2 * E, k = (h * h) / 12;
    const u = new Float64Array(N + 1);
    u[1] = Math.pow(h, s) * (1 - h / s); u[2] = Math.pow(2 * h, s) * (1 - (2 * h) / s);
    let end = N;
    for (let i = 2; i < N; i++) {
      const r0 = (i - 1) * h, r1 = i * h, r2 = (i + 1) * h;
      u[i + 1] = (2 * u[i] * (1 + 5 * k * f(r1)) - u[i - 1] * (1 - k * f(r0))) / (1 - k * f(r2));
      if (!Number.isFinite(u[i + 1]) || Math.abs(u[i + 1]) > 1e150) { end = i; break; }
    }
    return { u, h, end };
  }
  function nodes(sh, from = 2) { let c = 0; for (let i = from; i < sh.end; i++) if (u0(sh, i) * u0(sh, i + 1) < 0) c++; return c; }
  const u0 = (sh, i) => sh.u[i];
  // eigenvalue with k radial nodes by bisection on the node count of the shooting solution
  function eigen(l, k, beta = 0) {
    const nn = k + l + 1, rmax = 4 * nn * nn + 30, N = 6000;
    let lo = -2, hi = -1e-4;
    for (let it = 0; it < 60; it++) { const mid = (lo + hi) / 2; if (nodes(shoot(mid, l, rmax, N, beta)) > k) hi = mid; else lo = mid; }
    return (lo + hi) / 2;
  }
  // semiclassical Kepler orbit with L = l + 1/2 (Langer) in the potential -1/r + beta/r^2
  function orbit(n, l, beta) {
    const Lm = l + 0.5, Le = lp(l, beta) + 0.5, p = Le * Le, ns = nStar(n, l, beta), e = Math.sqrt(Math.max(0, 1 - (Le * Le) / (ns * ns)));
    const g = Le / Lm;
    return { L: Lm, Le, p, e, g, a: ns * ns, ns, prec: TAU / g - TAU, r: (ph) => p / (1 + e * Math.cos(g * ph)), Tr: TAU * ns * ns * ns };
  }
  // radial probability tables, cumulative probability and inverse
  function radialTable(n, l, rTab = 4 * n * n + 24, N = 3000) {
    const h = rTab / N, P = new Float64Array(N + 1), C = new Float64Array(N + 1);
    for (let i = 0; i <= N; i++) { const r = i * h, Rv = R(n, l, r); P[i] = r * r * Rv * Rv; if (i) C[i] = C[i - 1] + ((P[i] + P[i - 1]) * h) / 2; }
    return { h, P, C, rTab, N, cdf: (r) => { const x = clamp(r / h, 0, N), i = Math.floor(x); return i >= N ? C[N] : C[i] + (C[i + 1] - C[i]) * (x - i); }, inv: (q) => { let a = 0, b = N; q *= C[N]; while (b - a > 1) { const c = (a + b) >> 1; if (C[c] < q) a = c; else b = c; } const t = (q - C[a]) / Math.max(1e-300, C[b] - C[a]); return (a + t) * h; } };
  }
  const radialNodes = (n, l) => { const out = []; let prev = R(n, l, 1e-6); for (let r = 0.01; r < 4 * n * n + 20; r += 0.01) { const v = R(n, l, r); if (v * prev < 0) out.push(r - 0.005); prev = v; } return out; };
  function mulberry(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // draw positions from |psi_nlm|^2 (real orbital): radius from the radial cdf, angles by rejection
  function sample(n, l, m, count, seed = 7) {
    const rnd = mulberry(seed + 1000 * n + 100 * l + 10 * (m + 5)), tab = radialTable(n, l);
    let ymax = 0; for (let i = 0; i <= 60; i++) for (let j = 0; j < 120; j++) ymax = Math.max(ymax, Y(l, m, (PI * i) / 60, (TAU * j) / 120) ** 2);
    ymax *= 1.06; const out = [];
    while (out.length < count) {
      const r = tab.inv(rnd()); let th, ph, y;
      do { th = Math.acos(2 * rnd() - 1); ph = TAU * rnd(); y = Y(l, m, th, ph); } while (y * y < rnd() * ymax);
      out.push({ r, th, ph, x: r * Math.sin(th) * Math.cos(ph), y: r * Math.sin(th) * Math.sin(ph), z: r * Math.cos(th), s: Math.sign(R(n, l, r) * y) || 1 });
    }
    return out;
  }
  const M = { HA, ANG, laguerre, R, Y, plm, energy, eV, rMean, r2Mean, turning, Veff, lp, nStar, defect, energyB, shoot, nodes, eigen, orbit, radialTable, radialNodes, sample, mulberry };
  (window.LabModels = window.LabModels || {})['hydrogen-atom'] = M;

  const LET = ['s', 'p', 'd', 'f', 'g', 'h'];

  /* ================= 1. the radial equation: effective potential and shooting ================= */
  D['hatom-radial'] = {
    render(ctx, v) {
      const n = Math.round(v.n), l = Math.min(Math.round(v.l), n - 1), lBad = Math.round(v.l) > n - 1;
      const En = eV(n), xMax = 2.2 * n * n + 6, yLo = Math.min(1.9 * En, Math.max(1.25 * v.E, 4 * En), l > 0 ? (-1.18 * HA) / (2 * l * (l + 1)) : 0), yHi = Math.max(-0.75 * En, 0.6);
      // the nearest allowed level for this l, and snapping to it when the slider sits on its rounded value
      let kNear = l + 1; for (let k = l + 1; k <= 12; k++) if (Math.abs(eV(k) - v.E) < Math.abs(eV(kNear) - v.E)) kNear = k;
      const snapped = Math.abs(eV(kNear) - v.E) < 0.0051, E = snapped ? energy(kNear) : v.E / HA;
      const sh = shoot(E, l, xMax, 1600), nd = nodes(sh);
      const tp = turning(E, l), rOut = tp ? tp[1] : xMax;
      let um = 1e-300; const iCap = Math.min(sh.end, Math.round(Math.min(xMax, rOut * 1.12) / sh.h));
      for (let i = 1; i <= iCap; i++) um = Math.max(um, Math.abs(sh.u[i]));
      const A = 0.3 * Math.abs(En), pts = [];
      for (let i = 0; i <= sh.end; i++) { const y = v.E + (A * sh.u[i]) / um; pts.push([i * sh.h, y]); if (y > yHi || y < yLo) break; }
      const last = sh.u[Math.min(sh.end, 1600)], tail = snapped ? 0 : Math.sign(last);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`The effective potential \(V_{\rm eff}(r)=-\dfrac{e^2}{4\pi\varepsilon_0 r}+\dfrac{\hbar^2 l(l+1)}{2m_er^2}\) for this \(l\), with the allowed energies as dashed lines. The orange curve is the radial function \(u=rR\) obtained by integrating the radial equation outward from the nucleus at the gold trial energy, drawn on its own energy line. Drag the gold point: only at an allowed energy does \(u\) die away at large \(r\).`, tx`この \(l\) に対する有効ポテンシャル \(V_{\rm eff}(r)=-\dfrac{e^2}{4\pi\varepsilon_0 r}+\dfrac{\hbar^2 l(l+1)}{2m_er^2}\) と、許されるエネルギー（破線）です。オレンジの曲線は、金色の試しのエネルギーで動径方程式を原子核から外へ積分して得た動径関数 \(u=rR\) で、そのエネルギーの線の上に描いています。金色の点をドラッグしてください。\(u\) が大きな \(r\) で消えていくのは、許されるエネルギーのときだけです。`));
      const f = L.fig(c1, { x: [0, xMax], y: [yLo, yHi], aspect: 0.78, maxH: 440, xlabel: T(tx`\(r\ (a_0)\)`, tx`\(r\ (a_0)\)`), ylabel: T('energy (eV)', 'エネルギー（eV）') });
      f.hline(0, { c: 'muted', w: 1, layer: 'under' });
      f.line(L.sample(0.02, xMax, 300, (r) => [r, clamp(-HA / r, yLo - 5, yHi + 5)]), { c: 'muted', w: 1.2, dash: '3 4', layer: 'under' });
      f.line(L.sample(0.02, xMax, 400, (r) => [r, clamp(HA * Veff(l, r), yLo - 5, yHi + 5)]), { c: 'c1', w: 2.6 });
      for (let k = l + 1; k <= 12; k++) { const y = eV(k); if (y < yLo || y > yHi || k > n + 3) continue; f.hline(y, { c: k === kNear ? 'c3' : 'muted', w: 1.2, dash: '5 4', layer: 'under' }); if (k <= n + 1) f.text(xMax * 0.985, y, tx`\(n=${k}\)`, { small: true, anchor: 'end', dy: -5, c: 'muted', layer: 'main' }); }
      if (tp) for (const r of tp) if (r > 0 && r < xMax) f.dot(r, v.E, { c: 'c1', r: 3.5, hollow: true });
      f.line(pts, { c: 'c2', w: 2.4 });
      f.handle(xMax * 0.8, clamp(v.E, yLo, yHi), { c: 'hl', axis: 'y', bounds: [xMax * 0.8, xMax * 0.8, yLo, Math.min(yHi, -0.3)], label: tx`\(E\)`, onDrag: (x, y) => {
        let e = clamp(Math.round(y * 100) / 100, -15, -0.3);
        for (let k = l + 1; k <= 12; k++) if (Math.abs(eV(k) - e) < 0.025 * Math.abs(eV(k)) + 0.01) e = Math.round(eV(k) * 100) / 100;
        ctx.set('E', e);
      } });
      L.h('p', 'lab-cap', c2, T(tx`The radial probability density \(P(r)=r^2|R_{nl}|^2\) of the bound state \((n,l)\): the chance of finding the electron between \(r\) and \(r+dr\). It has \(n-l-1\) zeros between the classical turning points (dashed), leaks a little beyond them, and has mean \(\langle r\rangle=\tfrac12\bigl[3n^2-l(l+1)\bigr]a_0\).`, tx`束縛状態 \((n,l)\) の動径確率密度 \(P(r)=r^2|R_{nl}|^2\) で、電子が \(r\) と \(r+dr\) の間に見つかる確率を表します。古典的な折り返し点（破線）の間に \(n-l-1\) 個の零点があり、その外へも少ししみ出していて、平均は \(\langle r\rangle=\tfrac12\bigl[3n^2-l(l+1)\bigr]a_0\) です。`));
      const xR = 2.6 * n * n + 6, Pm = Math.max(...L.sample(0.01, xR, 400, (r) => r * r * R(n, l, r) ** 2).map((q) => q[1]));
      const g = L.fig(c2, { x: [0, xR], y: [0, Pm * 1.22], aspect: 0.62, maxH: 300, xlabel: T(tx`\(r\ (a_0)\)`, tx`\(r\ (a_0)\)`), ylabel: tx`\(P(r)\)` });
      const curve = L.sample(0, xR, 500, (r) => [r, r * r * R(n, l, r) ** 2]);
      g.area(curve, { c: 'c1', fo: 0.18, base: 0 }); g.line(curve, { c: 'c1', w: 2.4 });
      const tq = turning(energy(n), l); if (tq) for (const r of tq) if (r > 0) g.vline(r, { c: 'muted', dash: '4 4', w: 1.2 });
      g.vline(rMean(n, l), { c: 'c2', w: 1.8 }); g.text(rMean(n, l), Pm * 1.15, tx`\(\langle r\rangle\)`, { small: true, dx: 4, anchor: 'start', layer: 'main' });
      for (const r of radialNodes(n, l)) g.dot(r, 0, { c: 'hl', r: 4.5 });
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`\(V_{\rm eff}\) and \(P(r)\)`, tx`\(V_{\rm eff}\) と \(P(r)\)`) }, { c: 'muted', dash: true, label: T('Coulomb potential alone; allowed energies', 'クーロンポテンシャルのみ、許されるエネルギー') }, { c: 'c2', label: T(tx`trial solution \(u\); \(\langle r\rangle\)`, tx`試しの解 \(u\)、\(\langle r\rangle\)`) }, { c: 'hl', kind: 'dot', label: T('radial nodes', '動径方向の節') }]);
      const items = [
        { k: T('trial energy', '試しのエネルギー'), v: tx`\(${fmt(snapped ? eV(kNear) : v.E, 3)}\ \mathrm{eV}\)`, tone: snapped ? 'good' : 'key' },
        { k: T(tx`allowed \(E_n=-13.606\ \mathrm{eV}/n^2\)`, tx`許される \(E_n=-13.606\ \mathrm{eV}/n^2\)`), v: tx`\(E_{${n}}=${fmt(En, 3)}\ \mathrm{eV}\)` },
        { k: T('nodes of the trial solution', '試しの解の節の数'), v: String(nd) },
        { k: T(tx`turning points of state \(n=${n}\)`, tx`状態 \(n=${n}\) の折り返し点`), v: tq ? tx`\(${fmt(tq[0], 2)},\ ${fmt(tq[1], 2)}\ a_0\)` : '' },
        { k: tx`\(\langle r\rangle\)`, v: tx`\(${fmt(rMean(n, l), 2)}\ a_0=${fmt(rMean(n, l) * ANG, 3)}\ \mathrm{nm}\)` },
      ];
      ctx.readout(items, lBad ? T(tx`\(l\) must be less than \(n\); it is shown at \(l=${l}\).`, tx`\(l\) は \(n\) より小さくなければならないので、\(l=${l}\) で表示しています。`)
        : snapped ? T(tx`An allowed energy: the solution that is regular at the nucleus also decays at infinity, with ${nd} node${nd === 1 ? '' : 's'}, so this is the state \(n=${kNear}\), \(l=${l}\).`, tx`許されるエネルギーです。原子核で正則な解が無限遠でも減衰し、節は ${nd} 個なので、これは状態 \(n=${kNear}\)、\(l=${l}\) です。`)
          : T(tx`Not an allowed energy: past the outer turning point the solution grows exponentially ${tail > 0 ? 'upward' : 'downward'}. As the trial energy rises through an allowed value, the tail flips sign and one more node enters.`, tx`許されるエネルギーではありません。外側の折り返し点を過ぎると、解は指数関数的に${tail > 0 ? '上' : '下'}へ増大します。試しのエネルギーが許される値を通り過ぎると、尾の符号が反転し、節が 1 つ増えます。`));
    },
  };

  /* ================= 2. accidental degeneracy, closed orbits and how a perturbation lifts both ================= */
  D['hatom-degeneracy'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const n = Math.round(v.n), l = Math.min(Math.round(v.l), n - 1), beta = v.beta, NMAX = 6;
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Every level of the atom, arranged in columns by \(l\) and plotted by its effective quantum number \(n^*=1/\sqrt{-2E/E_h}\), so that hydrogen's levels sit on the whole numbers (dashed). With \(\beta=0\) all \(l\) of one \(n\) line up: the accidental degeneracy. A short-range term \(\beta\hbar^2/(m_ea_0^2r^2)\) breaks it, most for small \(l\). The numbers along the bottom are the quantum defects \(\delta_l\). Drag the gold level.`, tx`原子のすべての準位を \(l\) ごとの列に並べ、有効量子数 \(n^*=1/\sqrt{-2E/E_h}\) で表しています。水素の準位は整数（破線）の上に乗ります。\(\beta=0\) では同じ \(n\) のすべての \(l\) がそろいます。これが偶然縮退です。近距離の項 \(\beta\hbar^2/(m_ea_0^2r^2)\) はそれを破り、\(l\) が小さいほど大きくずらします。下端の数は量子欠損 \(\delta_l\) です。金色の準位をドラッグしてください。`));
      const f = L.fig(c1, { x: [-0.6, 5.6], y: [0.15, NMAX + 0.45], aspect: 0.86, maxH: 450, xlabel: T(tx`orbital angular momentum \(l\)`, tx`軌道角運動量 \(l\)`), ylabel: tx`\(n^*\)`, ticksX: LET.map((s, i) => [i, `${i} (${s})`]), ticksY: L.seq(NMAX, (i) => [i + 1, String(i + 1)]), grid: false });
      for (let k = 1; k <= NMAX; k++) f.hline(k, { c: 'muted', dash: '3 5', w: 1, layer: 'under' });
      for (let ll = 0; ll < NMAX; ll++) for (let k = ll + 1; k <= NMAX; k++) {
        const y = nStar(k, ll, beta), sel = ll === l && k === n;
        if (y < 0.45 || y > NMAX + 0.45) continue;
        f.seg([ll - 0.34, y], [ll + 0.34, y], { c: sel ? 'hl' : 'c1', w: sel ? 3.6 : 2.6 });
      }
      for (let ll = 0; ll < NMAX; ll++) f.text(ll, 0.3, tx`\(${fmt(defect(ll, beta), 3)}\)`, { small: true, c: 'muted', layer: 'main' });
      f.handle(l, nStar(n, l, beta), { c: 'hl', bounds: [0, 5, 0.5, NMAX + 0.3], label: T('level', '準位'), onDrag: (x, y) => {
        const ll = clamp(Math.round(x), 0, 5), k = clamp(Math.round(y + defect(ll, beta)), ll + 1, NMAX);
        ctx.set('l', ll, true); ctx.set('n', k);
      } });
      const O = orbit(n, l, beta), Kp = Math.abs(beta) < 1e-9 ? 1 : 6, phEnd = (Kp * TAU) / O.g, rmx = O.p / (1 - O.e) * 1.08;
      L.h('p', 'lab-cap', c2, T(tx`The matching classical orbit, with angular momentum \((l+\tfrac12)\hbar\) and the level's energy. For the pure \(1/r\) force it is a closed ellipse whose size depends on the energy alone, which is the classical face of the degeneracy. Any extra term makes the perihelion advance on each turn, and the Runge–Lenz vector (orange) rotates.`, tx`対応する古典軌道で、角運動量は \((l+\tfrac12)\hbar\)、エネルギーはその準位の値です。純粋な \(1/r\) の力では閉じた楕円で、その大きさはエネルギーだけで決まります。これが縮退の古典的な姿です。余分な項があると、1 周ごとに近日点が進み、ルンゲ・レンツベクトル（オレンジ）が回ります。`));
      const g = L.fig(c2, { x: [-rmx, rmx], y: [-rmx, rmx], equal: true, maxH: 400, xlabel: T(tx`\(x\ (a_0)\)`, tx`\(x\ (a_0)\)`), ylabel: tx`\(y\ (a_0)\)` });
      const path = L.sample(0, phEnd, Math.min(2400, 300 * Kp), (ph) => { const r = O.r(ph); return [r * Math.cos(ph), r * Math.sin(ph)]; });
      g.line(path, { c: 'c1', w: 1.3, op: 0.45, layer: 'under' });
      g.dot(0, 0, { c: 'ink', r: 5 });
      const rA = Math.max(O.a * O.e, 0.18 * rmx);   // Runge-Lenz vector: along the perihelion, length proportional to e
      g.arrow([0, 0], [rA, 0], { c: 'c2', w: 2.4, layer: 'main' }); g.text(rA, 0, tx`\(\mathbf A\)`, { small: true, dx: 6, dy: -6, anchor: 'start', layer: 'main' });
      if (Kp > 1) { const pe = (Kp * TAU) / O.g; g.arrow([0, 0], [rA * Math.cos(pe), rA * Math.sin(pe)], { c: 'c2', w: 2.2, dash: '4 3', layer: 'main' }); }
      // time along the orbit from d(phi)/dt = L u^2, tabulated once
      const NT = 3000, tPh = new Float64Array(NT + 1); for (let i = 1; i <= NT; i++) { const a = ((i - 0.5) * phEnd) / NT, r = O.r(a); tPh[i] = tPh[i - 1] + ((phEnd / NT) * r * r) / O.L; }
      const tEnd = tPh[NT], DUR = 3 * Kp;
      const phAt = (t) => { let a = 0, b = NT; while (b - a > 1) { const c = (a + b) >> 1; if (tPh[c] < t) a = c; else b = c; } return ((a + (t - tPh[a]) / Math.max(1e-12, tPh[b] - tPh[a])) * phEnd) / NT; };
      L.legend(ctx.host, [{ c: 'c1', label: T('levels; orbit', '準位、軌道') }, { c: 'hl', label: T('selected level; the electron', '選んだ準位、電子') }, { c: 'c2', label: T('Runge–Lenz vector at the first and last perihelion', '最初と最後の近日点でのルンゲ・レンツベクトル') }]);
      ctx.state.anim = L.animator(ctx.host, (dt, t, lb) => {
        const tt = Math.min(tEnd, (t / DUR) * tEnd), ph = phAt(tt);
        g.clear('over');
        g.line(L.sample(0, ph, Math.max(2, Math.round((ph / phEnd) * Math.min(2400, 300 * Kp))), (a) => { const r = O.r(a); return [r * Math.cos(a), r * Math.sin(a)]; }), { c: 'c1', w: 2.4, layer: 'over' });
        const r = O.r(ph); g.dot(r * Math.cos(ph), r * Math.sin(ph), { c: 'hl', r: 6, layer: 'over' });
        lb.textContent = T(`${fmt(ph / TAU, 2)} turns`, `${fmt(ph / TAU, 2)} 回転`);
        return tt < tEnd;
      }, { autoplay: false, once: true, initialT: 1e6, playLabel: T('Play: follow the electron', '再生：電子を追う') });
      const dE = (energyB(n, l, beta) - energy(n)) * HA;
      ctx.readout([
        { k: T(tx`energy of \(${n}${LET[l]}\)`, tx`\(${n}${LET[l]}\) のエネルギー`), v: tx`\(${fmt(energyB(n, l, beta) * HA, 4)}\ \mathrm{eV}\)`, tone: 'key' },
        { k: T('shift from hydrogen', '水素からのずれ'), v: tx`\(${fmt(dE * 1000, 1)}\ \mathrm{meV}\)` },
        { k: T(tx`quantum defect \(\delta_l=n-n^*\)`, tx`量子欠損 \(\delta_l=n-n^*\)`), v: fmt(defect(l, beta), 4) },
        { k: T('eccentricity, semi-major axis', '離心率、長半径'), v: tx`\(${fmt(O.e, 3)},\ ${fmt(O.a, 2)}\ a_0\)` },
        { k: T('perihelion advance per radial period', '動径周期あたりの近日点の進み'), v: tx`\(${fmt((O.prec * 180) / PI, 1)}^\circ\)`, tone: Math.abs(O.prec) < 1e-9 ? 'good' : 'warn' },
        { k: T(tx`states with \(n=${n}\) (without spin)`, tx`\(n=${n}\) の状態の数（スピンなし）`), v: Math.abs(beta) < 1e-9 ? tx`\(n^2=${n * n}\)` + T(' at one energy', ' が同じエネルギー') : `${n} ` + T('energies', '個のエネルギー') },
      ], Math.abs(beta) < 1e-9
        ? T(tx`Pure Coulomb: the \(n^2\) states \(l=0,\dots,n-1\) share one energy, and every classical orbit closes. Both facts come from a hidden conserved quantity, the Runge–Lenz vector, which enlarges the symmetry from rotations in three dimensions to rotations in four.`, tx`純粋なクーロン場です。\(l=0,\dots,n-1\) の \(n^2\) 個の状態が一つのエネルギーを共有し、古典的な軌道はすべて閉じます。どちらも、隠れた保存量であるルンゲ・レンツベクトルから来ていて、対称性を三次元の回転から四次元の回転へ広げています。`)
        : beta < 0
          ? T(tx`An extra attraction near the nucleus, like the inner electrons of an alkali atom that a penetrating \(s\) electron gets behind: low-\(l\) orbits dive close and are pulled down most. Sodium's measured defects are about \(1.35\), \(0.86\) and \(0.01\) for \(s\), \(p\) and \(d\).`, tx`アルカリ原子で、内殻電子の内側まで入り込む \(s\) 電子が感じるような、原子核近くの余分な引力です。\(l\) の小さい軌道は核に深く近づき、最も大きく引き下げられます。ナトリウムで測られた量子欠損は、\(s\)、\(p\)、\(d\) でおよそ \(1.35\)、\(0.86\)、\(0.01\) です。`)
          : T(tx`An extra repulsion near the nucleus pushes the low-\(l\) levels up. The levels of one \(n\) spread apart, and the orbit no longer closes.`, tx`原子核近くの余分な斥力が、\(l\) の小さい準位を押し上げます。同じ \(n\) の準位は広がり、軌道はもう閉じません。`));
    },
  };

  /* ================= 3. the electron cloud, one measurement at a time (3D) ================= */
  const MAXPTS = 3000, HDIR = [0.7, 0.57, 0.43];
  const hn = Math.hypot(...HDIR), HD = HDIR.map((c) => c / hn);
  function cloudState(st, n, l, m) {
    const key = `${n},${l},${m}`;
    if (st.key === key) return st.cs;
    const tab = radialTable(n, l), rq = tab.inv(0.985), pts = sample(n, l, m, MAXPTS);
    st.key = key; st.cs = { n, l, m, tab, rq, pts, sc: 2.3 / rq, nodesR: radialNodes(n, l) };
    return st.cs;
  }
  D['hatom-cloud'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
      const n = Math.round(v.n), l = Math.min(Math.round(v.l), n - 1), m = clamp(Math.round(v.m), -l, l), N = Math.round(v.N), Rr = v.R;
      const cs = cloudState(st, n, l, m); st.cur = { n, l, m, N, Rr, cs };
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      L.setText(st.cap1, T(tx`Each dot is one measurement of the electron's position in the state \(\psi_{${n}${l}${m}}\), drawn at random from \(|\psi|^2\); warm dots are where \(\psi>0\), cool ones where \(\psi<0\). The empty shells and cones between them are the nodes. Drag the gold ball to resize the sphere of radius \(R\).`, tx`各点は、状態 \(\psi_{${n}${l}${m}}\) にある電子の位置を 1 回測定した結果で、\(|\psi|^2\) に従って無作為に選ばれています。暖色の点は \(\psi>0\)、寒色の点は \(\psi<0\) の場所です。その間の空っぽの球殻や円錐が節です。金色の球をドラッグすると、半径 \(R\) の球の大きさが変わります。`));
      L.setText(st.cap2, T(tx`Histogram of the measured distances against the exact radial density \(P(r)=r^2R_{nl}^2\). The shaded area is the probability of finding the electron inside the sphere; the dashed lines mark the radial nodes.`, tx`測定された距離のヒストグラムと、厳密な動径密度 \(P(r)=r^2R_{nl}^2\) です。塗った面積が電子を球の内側に見いだす確率で、破線は動径方向の節を表します。`));
      const draw2D = () => {
        st.g2.replaceChildren();
        const xR = cs.rq * 1.15, NB = 36, bw = xR / NB, cnt = new Float64Array(NB);
        for (let i = 0; i < N; i++) { const b = Math.floor(cs.pts[i].r / bw); if (b < NB) cnt[b]++; }
        let Pm = 0; for (let i = 0; i < cs.tab.N; i++) if (i * cs.tab.h < xR) Pm = Math.max(Pm, cs.tab.P[i]);
        const hm = Math.max(Pm, ...Array.from(cnt, (c) => c / (N * bw)));
        const g = L.fig(st.g2, { x: [0, xR], y: [0, hm * 1.15], aspect: 0.72, maxH: 330, xlabel: T(tx`\(r\ (a_0)\)`, tx`\(r\ (a_0)\)`), ylabel: tx`\(P(r)\)` });
        for (let b = 0; b < NB; b++) if (cnt[b]) g.rect(b * bw, 0, bw * 0.92, cnt[b] / (N * bw), { c: 'c4', fill: 'c4', fo: 0.35, w: 0.8 });
        const curve = L.sample(0, xR, 400, (r) => [r, r * r * R(n, l, r) ** 2]);
        g.area(L.sample(0, Math.min(Rr, xR), 200, (r) => [r, r * r * R(n, l, r) ** 2]), { c: 'hl', fo: 0.3, base: 0 });
        g.line(curve, { c: 'c1', w: 2.4 });
        for (const r of cs.nodesR) g.vline(r, { c: 'muted', dash: '4 4', w: 1.2 });
        if (Rr <= xR) g.vline(Rr, { c: 'hl', w: 2 });
        g.handle(Math.min(Rr, xR), hm * 1.05, { c: 'hl', axis: 'x', bounds: [0.5, xR, hm * 1.05, hm * 1.05], label: tx`\(R\)`, onDrag: (x) => ctx.set('R', clamp(Math.round(x * 2) / 2, 0.5, 40)) });
      };
      const inside = cs.pts.slice(0, N).filter((p) => p.r < Rr).length, Pin = cs.tab.cdf(Rr) / cs.tab.C[cs.tab.N];
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'pos', kind: 'dot', label: tx`\(\psi>0\)` }, { c: 'neg', kind: 'dot', label: tx`\(\psi<0\)` }, { c: 'c1', label: T('exact radial density', '厳密な動径密度') }, { c: 'c4', kind: 'fill', label: T('measured distances', '測定された距離') }, { c: 'hl', kind: 'fill', label: T(tx`probability inside \(R\)`, tx`\(R\) の内側の確率`) }]);
      ctx.readout([
        { k: T(tx`exact \(P(r<R)\)`, tx`厳密な \(P(r<R)\)`), v: fmt(Pin, 4), tone: 'key' },
        { k: T('measured fraction inside', '内側で測定された割合'), v: tx`\(${inside}/${N}=${fmt(inside / N, 4)}\)` },
        { k: T('radial nodes, angular nodes', '動径方向の節、角度方向の節'), v: tx`\(n-l-1=${n - l - 1},\ l=${l}\)` },
        { k: T(tx`mean distance \(\langle r\rangle\)`, tx`平均距離 \(\langle r\rangle\)`), v: tx`\(${fmt(rMean(n, l), 2)}\ a_0\)` },
      ], T(tx`The statistical error of a fraction measured from \(N\) dots is about \(\sqrt{P(1-P)/N}=${fmt(Math.sqrt(Math.max(1e-9, Pin * (1 - Pin)) / N), 4)}\). The total number of nodal surfaces is always \(n-1\): ${n - l - 1} spheres and ${l} angular surfaces here.`, tx`\(N\) 個の点から測った割合の統計誤差は、およそ \(\sqrt{P(1-P)/N}=${fmt(Math.sqrt(Math.max(1e-9, Pin * (1 - Pin)) / N), 4)}\) です。節面の総数は常に \(n-1\) で、ここでは球面が ${n - l - 1} 個、角度方向の面が ${l} 個です。`));
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 1 : 0.95, maxH: 500, camera: [5.2, -6.4, 3.6], target: [0, 0, 0], fov: 32,
        label: T('3D cloud of measured electron positions. Drag to rotate; drag the gold ball to resize the sphere.', '測定された電子の位置の 3D の雲。ドラッグで回転でき、金色の球をドラッグすると球の大きさが変わります。'),
        init(S) {
          st.flat = false; st.drawn = null; const TH = S.THREE;
          S.axes({ len: 2.9, names: ['x', 'y', 'z'] });
          st.im = new TH.InstancedMesh(new TH.IcosahedronGeometry(1, 0), S.mat(new TH.Color(1, 1, 1), { rough: 0.4, coat: 0.4 }), MAXPTS);
          st.im.frustumCulled = false; st.im.castShadow = false; S.add(st.im);
          st.nuc = S.sphere([0, 0, 0], 0.05, { c: 'ink' });
          st.shell = new TH.Mesh(new TH.SphereGeometry(1, 64, 40), S.mat('hl', { opacity: 0.13, rough: 0.3 })); st.shell.material.transparent = true; st.shell.material.depthWrite = false; st.shell.userData.noOcclude = true; S.add(st.shell);
          st.nodeShells = [];
          st.h = S.handle([1, 0, 0], { c: 'hl', r: 0.09, facing: true, label: tx`\(R\)`, onDrag: (p) => {
            const c = st.cur, d = (p.x * HD[0] + p.y * HD[1] + p.z * HD[2]) / c.cs.sc, r = clamp(Math.round(d * 2) / 2, 0.5, 40);
            st.ctx.set('R', r); const s = r * c.cs.sc; return [s * HD[0], s * HD[1], s * HD[2]];
          } });
          st.pos = S.colour('pos'); st.neg = S.colour('neg');
        },
        update(S) {
          const TH = S.THREE, c = st.cur, cs2 = c.cs, sc = cs2.sc, mx = new TH.Matrix4(), q = new TH.Quaternion(), s3 = new TH.Vector3(), p3 = new TH.Vector3(), rp = 0.028;
          if (st.drawn !== `${cs2.n},${cs2.l},${cs2.m},${c.N}`) {
            for (let i = 0; i < c.N; i++) { const p = cs2.pts[i]; mx.compose(p3.set(p.x * sc, p.y * sc, p.z * sc), q, s3.set(rp, rp, rp)); st.im.setMatrixAt(i, mx); st.im.setColorAt(i, p.s > 0 ? st.pos : st.neg); }
            st.im.count = c.N; st.im.instanceMatrix.needsUpdate = true; if (st.im.instanceColor) st.im.instanceColor.needsUpdate = true;
            st.nodeShells.forEach((m) => S.scene.remove(m)); st.nodeShells = cs2.nodesR.map((r) => { const m2 = new TH.Mesh(new TH.SphereGeometry(r * sc, 48, 32), S.mat('muted', { opacity: 0.1, rough: 0.5 })); m2.material.transparent = true; m2.material.depthWrite = false; m2.userData.noOcclude = true; S.add(m2); return m2; });
            st.drawn = `${cs2.n},${cs2.l},${cs2.m},${c.N}`;
          }
          const s = c.Rr * sc; st.shell.scale.setScalar(s); st.h.at([s * HD[0], s * HD[1], s * HD[2]]);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const c = st.cur, lim = c.cs.rq * 1.05, f2 = L.fig(st.v3, { x: [-lim, lim], y: [-lim, lim], equal: true, maxH: 420, xlabel: tx`\(x\ (a_0)\)`, ylabel: tx`\(z\ (a_0)\)` });
          for (let i = 0; i < c.N; i++) { const p = c.cs.pts[i]; if (Math.abs(p.y) < lim * 0.25) f2.dot(p.x, p.z, { c: p.s > 0 ? 'pos' : 'neg', r: 1.6 }); }
          f2.circle(0, 0, c.Rr, { c: 'hl', w: 2 });
        },
      });
      draw2D();
    },
  };
})();
