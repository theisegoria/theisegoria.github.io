'use strict';
(() => {
  const L = window.Lab, T = L.T, clamp = L.clamp, tx = String.raw;
  const D = (window.LabDefs = window.LabDefs || {});
  const PI = Math.PI, TAU = 2 * PI;
  const nt = (x, d = 3) => (Math.abs(x) < 0.5 * 10 ** -d ? (0).toFixed(d) : x.toFixed(d));

  /* ================= model (pure, checked by verify.cjs) ================= */
  function rng(seed) { let a = (seed * 2654435761) >>> 0 || 1; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function gauss(r) { let u = 0; while (u === 0) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * r()); }
  function erf(x) { const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x); const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return s * y; }
  // the normal CDF to about 1e-7, and its inverse (Acklam) refined by one Newton step
  const Phi = (x) => (x < -8 ? 0 : x > 8 ? 1 : 0.5 * (1 + erf(x / Math.SQRT2)));
  function Phinv(p) {
    const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239], b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572], c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783], d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
    const pl = 0.02425; let x;
    if (p < pl) { const q = Math.sqrt(-2 * Math.log(p)); x = (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    else if (p <= 1 - pl) { const q = p - 0.5, r = q * q; x = (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1); }
    else { const q = Math.sqrt(-2 * Math.log(1 - p)); x = -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    const e = Phi(x) - p; return x - e * Math.sqrt(TAU) * Math.exp(x * x / 2);
  }
  const npdf = (x, m = 0, s = 1) => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(TAU));

  // 1. the normal likelihood: log-likelihood up to a constant, its maximum, profiles and intervals
  const loglik = (xs, mu, s) => -xs.length * Math.log(s) - xs.reduce((a, x) => a + (x - mu) ** 2, 0) / (2 * s * s);
  function mle(xs) { const n = xs.length, m = xs.reduce((a, x) => a + x, 0) / n, s = Math.sqrt(xs.reduce((a, x) => a + (x - m) ** 2, 0) / n); return { n, m, s }; }
  const delta = (E, xs, mu, s) => loglik(xs, mu, s) - loglik(xs, E.m, E.s);          // log-likelihood relative to its maximum
  const profMu = (E, mu) => -(E.n / 2) * Math.log(1 + ((E.m - mu) / E.s) ** 2);
  const profSig = (E, s) => -E.n * (Math.log(s / E.s) + (E.s * E.s) / (2 * s * s) - 0.5);
  function intervals(E, z = 1.959963984540054) {
    const waldMu = [E.m - (z * E.s) / Math.sqrt(E.n), E.m + (z * E.s) / Math.sqrt(E.n)];
    const h = E.s * Math.sqrt(Math.exp((z * z) / E.n) - 1), lrMu = [E.m - h, E.m + h];
    const waldSig = [E.s - (z * E.s) / Math.sqrt(2 * E.n), E.s + (z * E.s) / Math.sqrt(2 * E.n)];
    const solve = (lo, hi) => { for (let i = 0; i < 80; i++) { const m = 0.5 * (lo + hi); if ((profSig(E, m) + (z * z) / 2 > 0) === (profSig(E, lo) + (z * z) / 2 > 0)) lo = m; else hi = m; } return 0.5 * (lo + hi); };
    return { waldMu, lrMu, waldSig, lrSig: [solve(E.s * 1e-3, E.s), solve(E.s, E.s * 100)] };
  }
  // the joint likelihood-ratio region {2(l^ - l) <= c}, as a closed curve in (mu, sigma)
  function region(E, c = 2 * Math.log(20), N = 160) {
    const lo = E.s * 0.05, hi = E.s * 20, f = (s) => -E.n * (Math.log(s / E.s) + (E.s * E.s) / (2 * s * s) - 0.5) + c / 2;
    const bis = (a, b) => { for (let i = 0; i < 80; i++) { const m = 0.5 * (a + b); if ((f(m) > 0) === (f(a) > 0)) a = m; else b = m; } return 0.5 * (a + b); };
    const s1 = bis(lo, E.s), s2 = bis(E.s, hi), left = [], right = [];
    for (let i = 0; i <= N; i++) { const s = s1 + ((s2 - s1) * i) / N, w = Math.max(0, (2 * s * s * f(s)) / E.n); left.push([E.m - Math.sqrt(w), s]); right.push([E.m + Math.sqrt(w), s]); }
    return left.concat(right.reverse());
  }

  // 2. location estimators and the Cramer-Rao bound
  const FAM = [{ draw: (r) => gauss(r), info: 1 }, { draw: (r) => { const u = r() - 0.5; return -Math.sign(u) * Math.log(1 - 2 * Math.abs(u)); }, info: 1 }, { draw: (r) => Math.tan(PI * (r() - 0.5)), info: 0.5 }];
  const famPdf = (k, x) => (k === 0 ? npdf(x) : k === 1 ? 0.5 * Math.exp(-Math.abs(x)) : 1 / (PI * (1 + x * x)));
  function estimates(xs) {
    const n = xs.length, s = Float64Array.from(xs).sort(), mean = xs.reduce((a, x) => a + x, 0) / n;
    const med = n % 2 ? s[(n - 1) / 2] : 0.5 * (s[n / 2 - 1] + s[n / 2]);
    const k = Math.floor(n / 4); let t = 0; for (let i = k; i < n - k; i++) t += s[i];
    return [mean, med, t / (n - 2 * k)];
  }
  function simEstimators(fam, n, reps, seed) { const r = rng(seed), out = [[], [], []]; for (let j = 0; j < reps; j++) { const xs = L.seq(n, () => FAM[fam].draw(r)), e = estimates(xs); for (let i = 0; i < 3; i++) out[i].push(e[i]); } return out; }
  const variance = (a) => { const m = a.reduce((s, x) => s + x, 0) / a.length; return a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1); };
  const famLog = (k, x) => (k === 0 ? -x * x / 2 - 0.5 * Math.log(TAU) : k === 1 ? -Math.abs(x) - Math.LN2 : -Math.log(PI * (1 + x * x)));
  // Fisher information for location, computed by quadrature of (f'/f)^2 f
  function fisherLoc(fam) { let s = 0; const h = 1e-4, N = 200000, X = 200; for (let i = 0; i < N; i++) { const x = -X + ((i + 0.5) * 2 * X) / N, f = famPdf(fam, x), dl = (famLog(fam, x + h) - famLog(fam, x - h)) / (2 * h); s += dl * dl * f * ((2 * X) / N); } return s; }

  // 3. Neyman-Pearson: size, power and ROC of the likelihood-ratio test and of a competing test
  function np(kind, d, n, c) {
    if (kind === 0) { const m = d * Math.sqrt(n), a = 1 - Phi(c), pw = 1 - Phi(c - m), c2 = Phinv(1 - a / 2), pw2 = 1 - Phi(c2 - m) + Phi(-c2 - m); return { a, pw, pw2, k: Math.exp(m * c - (m * m) / 2), auc: Phi(m / Math.SQRT2), m }; }
    const a = 2 * (1 - Phi(c)), pw = 2 * (1 - Phi(c / d)), c2 = Phinv(1 - a), pw2 = 1 - Phi(c2 / d);
    return { a, pw, pw2, k: Math.exp((c * c / 2) * (1 - 1 / (d * d))) / d, auc: (2 / PI) * Math.atan(d) };
  }
  function roc(kind, d, n, N = 200) { const out = []; for (let i = 0; i <= N; i++) { const a = Math.min(1 - 1e-9, Math.max(1e-9, i / N)); if (kind === 0) { const m = d * Math.sqrt(n), c = Phinv(1 - a), c2 = Phinv(1 - a / 2); out.push([a, 1 - Phi(c - m), 1 - Phi(c2 - m) + Phi(-c2 - m)]); } else { const c = Phinv(1 - a / 2), c2 = Phinv(1 - a); out.push([a, 2 * (1 - Phi(c / d)), 1 - Phi(c2 / d)]); } } return out; }

  const M = { rng, gauss, Phi, Phinv, loglik, mle, delta, profMu, profSig, intervals, region, FAM, famPdf, estimates, simEstimators, variance, fisherLoc, np, roc };
  (window.LabModels = window.LabModels || {})['statistical-estimation'] = M;

  /* ================= 1. likelihood surfaces (3D) ================= */
  const MU = [-3, 3], SG = [0.3, 3], HZ = 1.4, FLOOR = -8, Z95 = 1.959963984540054;
  const WX = (mu) => mu * 0.75, WY = (s) => (s - 1.65) * 1.4, WZ = (dl) => HZ * (1 + Math.max(dl, FLOOR) / -FLOOR);
  D['se-likelihood'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, n = clamp(Math.round(v.n), 3, 30), seed = Math.round(v.seed);
      const key = `${n}|${seed}`;
      if (st.dkey !== key) { st.dkey = key; const r = rng(seed); st.xs = L.seq(n, () => Math.round(gauss(r) * 100) / 100); }
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.capD = L.h('p', 'lab-cap', st.c2); st.gD = L.h('div', '', st.c2);
        st.capP = L.h('p', 'lab-cap', st.c2); st.gP1 = L.h('div', '', st.c2); st.gP2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      st.h0 = [clamp(v.mu0, MU[0], MU[1]), clamp(v.s0, SG[0], SG[1])]; st.E = mle(st.xs);
      L.setText(st.cap1, T(tx`The log-likelihood \(\ell(\mu,\sigma)-\ell(\hat\mu,\hat\sigma)\) of \(n=${n}\) observations under the normal model, as a surface over the \((\mu,\sigma)\) floor (cut off 8 below the peak). Its peak is the maximum-likelihood estimate; the violet loop is the 95% likelihood-ratio region \(2(\hat\ell-\ell)\le5.99\). Drag the gold point \((\mu_0,\sigma_0)\) to test it; drag elsewhere to turn the view.`, tx`正規モデルのもとでの \(n=${n}\) 個の観測値の対数尤度 \(\ell(\mu,\sigma)-\ell(\hat\mu,\hat\sigma)\) を、\((\mu,\sigma)\) の床の上の曲面として描いています（山頂から 8 下で切っています）。山頂が最尤推定量で、紫のループは 95% の尤度比領域 \(2(\hat\ell-\ell)\le5.99\) です。金色の点 \((\mu_0,\sigma_0)\) をドラッグして検定してください。それ以外の場所をドラッグすると視点が回ります。`));
      L.setText(st.capD, T(tx`The data, drawn from \(N(0,1)\). Drag any point.`, tx`\(N(0,1)\) から引いたデータです。どの点もドラッグできます。`));
      L.setText(st.capP, T(tx`Profile log-likelihoods for \(\mu\) and for \(\sigma\) (solid), their quadratic approximations from the observed information (dashed), and the 95% intervals where each stays above \(-1.92\): Wald (teal) and likelihood ratio (violet).`, tx`\(\mu\) と \(\sigma\) のプロファイル対数尤度（実線）、観測情報量による 2 次近似（破線）、それぞれが \(-1.92\) より上にある 95% 区間です。ワルド（青緑）と尤度比（紫）。`));

      const profile = (host, E, I, which) => {
        host.replaceChildren();
        const span = which === 0 ? [E.m - 4.2 * E.s / Math.sqrt(E.n), E.m + 4.2 * E.s / Math.sqrt(E.n)] : [Math.max(0.05, E.s * (1 - 3.2 / Math.sqrt(2 * E.n))), E.s * (1 + 4.8 / Math.sqrt(2 * E.n))];
        const f = L.fig(host, { x: span, y: [-4.4, 0.5], aspect: 0.42, maxH: 200, xlabel: which === 0 ? tx`\(\mu\)` : tx`\(\sigma\)`, ylabel: tx`\(\Delta\ell\)` });
        const info = which === 0 ? E.n / (E.s * E.s) : (2 * E.n) / (E.s * E.s), c0 = which === 0 ? E.m : E.s;
        f.hline(-Z95 * Z95 / 2, { c: 'muted', w: 1, dash: '3 3' });
        f.line(L.sample(span[0], span[1], 200, (x) => [x, Math.max(-4.4, -0.5 * info * (x - c0) ** 2)]), { c: 'c3', w: 1.6, dash: '5 4' });
        f.line(L.sample(span[0], span[1], 240, (x) => [x, Math.max(-4.4, which === 0 ? profMu(E, x) : profSig(E, x))]), { c: 'c1', w: 2.4 });
        const W = which === 0 ? I.waldMu : I.waldSig, R = which === 0 ? I.lrMu : I.lrSig;
        f.seg([W[0], -3.6], [W[1], -3.6], { c: 'c3', w: 3 }); f.seg([R[0], -4.05], [R[1], -4.05], { c: 'c4', w: 3 });
        f.dot(c0, 0, { c: 'c2', r: 4.5, layer: 'main' });
        return f;
      };
      const refresh = () => {
        const xs = st.xs, E = mle(xs), I = intervals(E);
        st.E = E; st.I = I;
        profile(st.gP1, E, I, 0); profile(st.gP2, E, I, 1);
        const [m0, s0] = st.h0, lr = -2 * delta(E, xs, m0, s0), pv = Math.exp(-lr / 2);
        ctx.readout([
          { k: tx`\((\hat\mu,\hat\sigma)\)`, v: `\\((${nt(E.m, 3)},\\ ${nt(E.s, 3)})\\)`, tone: 'key' },
          { k: T(tx`observed information \(n/\hat\sigma^2,\ 2n/\hat\sigma^2\)`, tx`観測情報量 \(n/\hat\sigma^2,\ 2n/\hat\sigma^2\)`), v: `\\(${nt(E.n / E.s ** 2, 2)},\\ ${nt((2 * E.n) / E.s ** 2, 2)}\\)` },
          { k: T(tx`\(\mu\): Wald / LR interval`, tx`\(\mu\)：ワルド / 尤度比区間`), v: `\\([${nt(I.waldMu[0], 2)},${nt(I.waldMu[1], 2)}]\\ /\\ [${nt(I.lrMu[0], 2)},${nt(I.lrMu[1], 2)}]\\)` },
          { k: T(tx`\(\sigma\): Wald / LR interval`, tx`\(\sigma\)：ワルド / 尤度比区間`), v: `\\([${nt(I.waldSig[0], 2)},${nt(I.waldSig[1], 2)}]\\ /\\ [${nt(I.lrSig[0], 2)},${nt(I.lrSig[1], 2)}]\\)` },
          { k: T(tx`at \((\mu_0,\sigma_0)\): \(2(\hat\ell-\ell)\), p-value`, tx`\((\mu_0,\sigma_0)\) での \(2(\hat\ell-\ell)\) と p 値`), v: `\\(${nt(lr, 2)},\\ ${nt(pv, 3)}\\)`, tone: pv < 0.05 ? 'warn' : 'good' },
        ], T(tx`For \(\mu\) the profile is nearly a parabola and the two intervals almost agree. For \(\sigma\) it is skewed, so the Wald interval, symmetric by construction, misses on the right; the likelihood-ratio interval follows the curve and is invariant under reparametrization. Wilks: \(2(\hat\ell-\ell(\theta_0))\) is approximately \(\chi^2_2\) at the true \(\theta_0\), which gives the p-value.`, tx`\(\mu\) ではプロファイルはほぼ放物線で、2 つの区間はほとんど一致します。\(\sigma\) ではゆがんでいるので、作り方から対称なワルド区間は右側でずれます。尤度比区間は曲線に従い、パラメータの付け替えで変わりません。ウィルクスの定理により、真の \(\theta_0\) で \(2(\hat\ell-\ell(\theta_0))\) は近似的に \(\chi^2_2\) に従い、そこから p 値が得られます。`));
        apply();
      };
      // the data strip with one handle per observation
      st.gD.replaceChildren();
      const fd = L.fig(st.gD, { x: [-4, 4], y: [-0.5, 0.5], aspect: 0.16, maxH: 90, grid: false, xlabel: tx`\(x\)`, ticksY: [] });
      fd.hline(0, { c: 'muted', w: 1 });
      st.xs.forEach((x, i) => fd.handle(x, 0, { c: 'c1', axis: 'x', bounds: [-4, 4, 0, 0], label: T(`observation ${i + 1}`, `観測値 ${i + 1}`), onDrag: (X) => { st.xs[i] = Math.round(clamp(X, -4, 4) * 100) / 100; refresh(); } }));

      const surfFn = () => { const E = st.E, xs = st.xs; return (mu, s) => [WX(mu), WY(s), WZ(delta(E, xs, mu, s))]; };
      const fH = (X, Y) => { const mu = X / 0.75, s = Y / 1.4 + 1.65; if (mu < MU[0] || mu > MU[1] || s < SG[0] || s > SG[1]) return -1; return WZ(delta(st.E, st.xs, mu, s)); };
      const apply = () => {
        const Sc = st.S3; if (!Sc || st.flat) return;
        const E = st.E;
        st.surf.update(surfFn(), (u, w, p) => Sc.cmap.seq(0.1 + 0.8 * clamp(p[2] / HZ, 0, 1)));
        const reg = region(E).map((q) => { const mu = clamp(q[0], MU[0], MU[1]), s = clamp(q[1], SG[0], SG[1]); return [WX(mu), WY(s), WZ(delta(E, st.xs, mu, s)) + 0.02]; });
        if (reg.length > 2) { st.reg.visible = true; st.reg.update(reg); } else st.reg.visible = false;
        const pk = [WX(E.m), WY(clamp(E.s, SG[0], SG[1])), WZ(delta(E, st.xs, E.m, clamp(E.s, SG[0], SG[1])))];
        st.peak.at([pk[0], pk[1], pk[2] + 0.03]); st.pkL.set([pk[0], pk[1], pk[2] + 0.12]);
        const [m0, s0] = st.h0; st.h.at([WX(m0), WY(s0), WZ(delta(E, st.xs, m0, s0)) + 0.05]);
        Sc.invalidate();
      };
      const drawFallback = () => {
        st.v3.replaceChildren();
        const E = st.E, f = L.fig(st.v3, { x: MU, y: SG, aspect: 0.8, maxH: 420, xlabel: tx`\(\mu\)`, ylabel: tx`\(\sigma\)` });
        f.raster((mu, s) => clamp(1 + Math.max(delta(E, st.xs, mu, s), FLOOR) / -FLOOR, 0, 1), { cmap: 'seq', res: 3 });
        f.line(region(E), { c: 'c4', w: 2.4 });
        f.dot(E.m, E.s, { c: 'c2', r: 5, layer: 'main' });
        f.handle(st.h0[0], st.h0[1], { c: 'hl', bounds: [MU[0], MU[1], SG[0], SG[1]], label: T('hypothesis point', '仮説の点'), onDrag: (X, Y) => { ctx.set('mu0', Math.round(X * 20) / 20, true); ctx.set('s0', Math.round(Y * 20) / 20, true); st.h0 = [Math.round(X * 20) / 20, Math.round(Y * 20) / 20]; refresh(); } });
        L.setText(st.cap1, T(tx`The log-likelihood over the \((\mu,\sigma)\) plane, shaded, with the 95% likelihood-ratio region (violet) and the estimate (orange). Drag the gold point to test it.`, tx`\((\mu,\sigma)\) 平面上の対数尤度を濃淡で示し、95% の尤度比領域（紫）と推定値（オレンジ）を描いています。金色の点をドラッグして検定してください。`));
      };
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.82, maxH: 520, camera: [4.9, -6.6, 5.0], target: [0, 0, 0.35], fov: 34,
        label: T('The log-likelihood surface over the mean and standard deviation, with the likelihood-ratio region. Drag the gold point to test a hypothesis; drag elsewhere to rotate.', '平均と標準偏差の上の対数尤度曲面と尤度比領域の 3D 図。金色の点で仮説を検定し、それ以外の場所をドラッグすると回転します。'),
        init(Sc) {
          st.flat = false; st.S3 = Sc;
          st.surf = Sc.surface((u, w) => [WX(u), WY(w), 0], { u: MU, v: SG, nu: 110, nv: 110, colour: () => Sc.cmap.seq(0.1), rough: 0.5, coat: 0.3 });
          st.reg = Sc.tube([[0, 0, 0], [0.01, 0, 0], [0, 0.01, 0]], { c: 'c4', r: 0.022, closed: true, glow: 0.25 });
          st.peak = Sc.sphere([0, 0, 0], 0.06, { c: 'c2' });
          st.pkL = Sc.label(tx`\((\hat\mu,\hat\sigma)\)`, [0, 0, 0], { math: true, small: true });
          const bx = [WX(MU[0]), WX(MU[1])], by = [WY(SG[0]), WY(SG[1])];
          Sc.lines([[[bx[0], by[0], 0], [bx[1], by[0], 0]], [[bx[1], by[0], 0], [bx[1], by[1], 0]], [[bx[1], by[1], 0], [bx[0], by[1], 0]], [[bx[0], by[1], 0], [bx[0], by[0], 0]]], { c: 'muted', opacity: 0.6 });
          [-2, 0, 2].forEach((m) => Sc.label(String(m).replace('-', '−'), [WX(m), by[0] - 0.18, 0], { small: true, c: 'muted', align: 'middle' }));
          [0.5, 1, 2, 3].forEach((s) => Sc.label(String(s), [bx[1] + 0.18, WY(s), 0], { small: true, c: 'muted' }));
          Sc.label(tx`\(\mu\)`, [0, by[0] - 0.42, 0], { math: true, c: 'muted', align: 'middle' });
          Sc.label(tx`\(\sigma\)`, [bx[1] + 0.45, 0, 0], { math: true, c: 'muted' });
          st.h = Sc.handle([0, 0, 1], { c: 'hl', r: 0.07, label: tx`\((\mu_0,\sigma_0)\)`, plane: [[0, 0, 1], [0, 0, 0]], onDrag: (q) => {
            const C = Sc.camera.position, d = [q.x - C.x, q.y - C.y, q.z - C.z], P = (s) => [C.x + s * d[0], C.y + s * d[1], C.z + s * d[2]];
            const gap = (s) => { const p = P(s), h = fH(p[0], p[1]); return h < 0 ? 1 : p[2] - h; };
            let s0 = 0.2, s1 = null; for (let s = 0.2; s <= 1.6; s += 0.02) { if (gap(s) <= 0) { s1 = s; break; } s0 = s; }
            let X = q.x, Y = q.y; if (s1 !== null) { for (let i = 0; i < 30; i++) { const m = 0.5 * (s0 + s1); if (gap(m) > 0) s0 = m; else s1 = m; } const p = P(s1); X = p[0]; Y = p[1]; }
            const m0 = clamp(Math.round((X / 0.75) * 20) / 20, MU[0], MU[1]), sg = clamp(Math.round((Y / 1.4 + 1.65) * 20) / 20, SG[0], SG[1]);
            ctx.set('mu0', m0, true); ctx.set('s0', sg, true); st.h0 = [m0, sg]; refresh();
            return [WX(m0), WY(sg), WZ(delta(st.E, st.xs, m0, sg)) + 0.05];
          } });
          apply(); Sc.fitStage?.();
        },
        update() { apply(); },
        fallback() { st.flat = true; setTimeout(() => drawFallback(), 0); },
      });
      refresh();
      if (st.flat) drawFallback();
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c2', kind: 'dot', label: T('maximum-likelihood estimate', '最尤推定値') }, { c: 'c4', label: T('95% likelihood-ratio region and intervals', '95% の尤度比領域と区間') }, { c: 'c3', dash: true, label: T('quadratic (Wald) approximation and interval', '2 次（ワルド）近似と区間') }, { c: 'hl', kind: 'dot', label: T(tx`hypothesis \((\mu_0,\sigma_0)\)`, tx`仮説 \((\mu_0,\sigma_0)\)`) }]);
    },
  };

  /* ================= 2. Cramer-Rao ================= */
  const NS = [5, 10, 20, 40, 80, 160], REPS = 1500, FN = [['normal', '正規'], ['Laplace', 'ラプラス'], ['Cauchy', 'コーシー']];
  const EST = [['mean', '平均'], ['median', '中央値'], ['interquartile mean', '四分位平均']], EC = ['c1', 'c3', 'c4'];
  D['se-cramer-rao'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const fam = clamp(Math.round(v.fam), 0, 2), n = clamp(Math.round(v.n), 5, 200), seed = Math.round(v.seed), I = FAM[fam].info, bound = 1 / I;
      const gk = `${fam}|${seed}`;
      if (st.gk !== gk) { st.gk = gk; st.curve = NS.map((m, j) => simEstimators(fam, m, REPS, seed * 31 + j).map((a) => m * variance(a))); }
      const ck = `${gk}|${n}`;
      if (st.ck !== ck) { st.ck = ck; st.cur = simEstimators(fam, n, 2000, seed * 97 + n); }
      const cur = st.cur, nv = cur.map((a) => n * variance(a));
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`\(n\) times the variance of three unbiased estimators of the center of a ${FN[fam][0]} sample, against the Cramér–Rao bound \(1/I=${nt(bound, 1)}\) for \(n\,\mathrm{Var}\) (${REPS} samples at each \(n\), log scale in \(n\)).`, tx`${FN[fam][1]}分布の標本の中心を推定する 3 つの不偏推定量の分散の \(n\) 倍と、\(n\,\mathrm{Var}\) に対するクラメール・ラオの下界 \(1/I=${nt(bound, 1)}\) です（各 \(n\) で ${REPS} 標本、\(n\) は対数目盛）。`));
      const top = fam === 2 ? 6 : 3.4;
      const f = L.fig(c1, { x: [Math.log2(4), Math.log2(220)], y: [0, top], aspect: 0.75, maxH: 380, xlabel: tx`\(n\)`, ylabel: tx`\(n\,\mathrm{Var}\)`, ticksX: [5, 10, 20, 40, 80, 160].map((m) => [Math.log2(m), String(m)]) });
      f.hline(bound, { c: 'c2', w: 2, dash: '6 4' });
      f.text(Math.log2(4.3), bound, T('Cramér–Rao bound', 'クラメール・ラオの下界'), { anchor: 'start', dy: 15, small: true, c: 'c2', layer: 'main' });
      let off = 0;
      for (let i = 0; i < 3; i++) {
        const pts = NS.map((m, j) => [Math.log2(m), st.curve[j][i]]);
        if (pts.every((p) => p[1] > top)) { f.text(Math.log2(12), top * (0.93 - 0.08 * off++), T(tx`${EST[i][0]}: off the chart at every \(n\)`, tx`${EST[i][1]}：どの \(n\) でも枠外`), { anchor: 'start', small: true, c: EC[i], layer: 'main' }); continue; }
        f.line(pts.map((p) => [p[0], Math.min(p[1], top)]), { c: EC[i], w: 2 });
        pts.forEach((p) => f.dot(p[0], Math.min(p[1], top), { c: EC[i], r: 3, hollow: p[1] > top }));
      }
      f.vline(Math.log2(n), { c: 'hl', w: 1.4, dash: '3 3' });
      nv.forEach((y, i) => { if (y <= top) f.dot(Math.log2(n), y, { c: EC[i], r: 5.5, layer: 'main' }); });
      const cap2 = L.h('p', 'lab-cap', c2);
      L.setText(cap2, T(tx`The three estimators over 2000 samples of size \(n=${n}\), against the normal density with the Cramér–Rao variance \(1/(nI)\).`, tx`大きさ \(n=${n}\) の 2000 標本での 3 つの推定量と、クラメール・ラオの分散 \(1/(nI)\) をもつ正規密度です。`));
      const sd = Math.sqrt(bound / n), X = 4.5 * sd, nb = 36, bw = (2 * X) / nb;
      const g = L.fig(c2, { x: [-X, X], y: [0, (1.25 / (sd * Math.sqrt(TAU)))], aspect: 0.75, maxH: 380, xlabel: tx`\(\hat\theta\)`, ylabel: T('density', '密度') });
      g.line(L.sample(-X, X, 200, (x) => npdf(x, 0, sd)), { c: 'c2', w: 2.4, dash: '6 4' });
      const bar = L.h('div', '', ctx.host);
      const drawH = (k) => {
        g.clear('main');
        for (let i = 0; i < 3; i++) {
          const cnt = new Array(nb).fill(0); for (let j = 0; j < k; j++) { const b = Math.floor((cur[i][j] + X) / bw); if (b >= 0 && b < nb) cnt[b]++; }
          const pts = []; cnt.forEach((c, b) => { const h = c / (k * bw); pts.push([-X + b * bw, h], [-X + (b + 1) * bw, h]); });
          g.line(pts, { c: EC[i], w: i === 0 ? 2.2 : 1.8, layer: 'main' });
        }
      };
      st.anim = L.animator(bar, (dt, t, lab) => { const k = Math.min(2000, Math.max(20, Math.round(20 + t * 400))); drawH(k); lab.textContent = T(`${k} samples`, `${k} 標本`); return k < 2000; }, { autoplay: false, once: true, initialT: 999, playLabel: T('Draw the samples', '標本を引く') });
      L.legend(ctx.host, EST.map((e, i) => ({ c: EC[i], label: T(e[0], e[1]) })).concat([{ c: 'c2', dash: true, label: T('Cramér–Rao bound', 'クラメール・ラオの下界') }]));
      const fmtV = (y) => (y > 50 ? `\\(${y.toExponential(1).replace('e+', '\\times10^{') + '}'}\\)` : `\\(${nt(y, 3)}\\)`);
      ctx.readout([
        { k: T(tx`Fisher information \(I\)`, tx`フィッシャー情報量 \(I\)`), v: `\\(${nt(I, 2)}\\)` },
        { k: T(tx`bound \(1/I\) for \(n\,\mathrm{Var}\)`, tx`\(n\,\mathrm{Var}\) の下界 \(1/I\)`), v: `\\(${nt(bound, 3)}\\)`, tone: 'key' },
        ...EST.map((e, i) => ({ k: T(tx`\(n\,\mathrm{Var}\), ${e[0]}`, tx`\(n\,\mathrm{Var}\)、${e[1]}`), v: fmtV(nv[i]), tone: nv[i] < bound * 1.12 ? 'good' : undefined })),
      ], fam === 0
        ? T(tx`For the normal the mean attains the bound exactly, \(\mathrm{Var}=\sigma^2/n\): it is efficient. The median needs \(\pi/2\approx1.57\) times as many observations.`, tx`正規分布では平均がちょうど下界 \(\mathrm{Var}=\sigma^2/n\) を達成し、有効推定量です。中央値には \(\pi/2\approx1.57\) 倍の観測値が必要です。`)
        : fam === 1 ? T(tx`For the Laplace law the mean has \(n\,\mathrm{Var}=2\), twice the bound, while the median approaches the bound: it is the maximum-likelihood estimator here, and asymptotically efficient.`, tx`ラプラス分布では平均は \(n\,\mathrm{Var}=2\) で下界の 2 倍ですが、中央値は下界に近づきます。ここでは中央値が最尤推定量で、漸近的に有効です。`)
          : T(tx`For the Cauchy law the sample mean is itself standard Cauchy for every \(n\): averaging does not help and its variance is infinite. The median has \(n\,\mathrm{Var}\to\pi^2/4\approx2.47\), close to the bound 2, which only the maximum-likelihood estimator attains.`, tx`コーシー分布では標本平均はどの \(n\) でも標準コーシー分布に従います。平均しても良くならず、分散は無限大です。中央値は \(n\,\mathrm{Var}\to\pi^2/4\approx2.47\) で下界 2 に近く、下界に達するのは最尤推定量だけです。`));
    },
  };

  /* ================= 3. Neyman-Pearson ================= */
  D['se-neyman-pearson'] = {
    render(ctx, v) {
      const kind = clamp(Math.round(v.kind), 0, 1), d = kind === 0 ? v.d : v.s1, n = kind === 0 ? Math.round(v.n) : 1, c = v.c;
      const R = np(kind, d, n, kind === 0 ? c : Math.abs(c)), m = kind === 0 ? d * Math.sqrt(n) : 0, s1 = kind === 0 ? 1 : d;
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), kind === 0
        ? T(tx`The statistic \(Z=\sqrt n\,\bar X\) under \(H_0:\ \mu=0\) and \(H_1:\ \mu=${nt(d, 2)}\) with \(n=${n}\): densities \(N(0,1)\) and \(N(${nt(m, 2)},1)\). The likelihood ratio grows with \(Z\), so the best test rejects when \(Z>c\). Drag the threshold. Orange: size \(\alpha\); blue: the missed part \(\beta\).`, tx`\(n=${n}\) のもとで \(H_0:\ \mu=0\) と \(H_1:\ \mu=${nt(d, 2)}\) での統計量 \(Z=\sqrt n\,\bar X\) の密度 \(N(0,1)\) と \(N(${nt(m, 2)},1)\) です。尤度比は \(Z\) とともに増えるので、最良の検定は \(Z>c\) で棄却します。しきい値をドラッグしてください。オレンジが有意水準 \(\alpha\)、青が見逃す部分 \(\beta\) です。`)
        : T(tx`One observation under \(H_0:\ N(0,1)\) and \(H_1:\ N(0,${nt(d * d, 2)})\). The likelihood ratio grows with \(|x|\), so the best test rejects in both tails, \(|x|>c\). Drag the threshold. Orange: size \(\alpha\); blue: the missed part \(\beta\).`, tx`\(H_0:\ N(0,1)\) と \(H_1:\ N(0,${nt(d * d, 2)})\) のもとでの 1 個の観測値です。尤度比は \(|x|\) とともに増えるので、最良の検定は両側 \(|x|>c\) で棄却します。しきい値をドラッグしてください。オレンジが有意水準 \(\alpha\)、青が見逃す部分 \(\beta\) です。`));
      const X0 = kind === 0 ? -3.5 : -3.5 * Math.max(1.4, s1), X1 = kind === 0 ? Math.max(3.5, m + 3.5) : -X0;
      const f = L.fig(c1, { x: [X0, X1], y: [0, 0.46], aspect: 0.72, maxH: 380, xlabel: kind === 0 ? tx`\(z\)` : tx`\(x\)` });
      const p0 = (x) => npdf(x), p1 = (x) => npdf(x, m, s1), cc = kind === 0 ? c : Math.abs(c);
      const rej = (x) => (kind === 0 ? x > cc : Math.abs(x) > cc);
      const shade = (pdf, inRej, col) => { const pts = L.sample(X0, X1, 400, (x) => [x, (inRej ? rej(x) : !rej(x)) ? pdf(x) : 0]); f.area(pts, { c: col, fo: 0.35, base: 0 }); };
      shade(p1, false, 'c1'); shade(p0, true, 'c2');
      f.line(L.sample(X0, X1, 300, (x) => [x, p0(x)]), { c: 'ink', w: 2.2 });
      f.line(L.sample(X0, X1, 300, (x) => [x, p1(x)]), { c: 'c4', w: 2.4 });
      f.text(0, p0(0), tx`\(H_0\)`, { anchor: 'middle', dy: -8, small: true, layer: 'main' });
      f.text(m, p1(m), tx`\(H_1\)`, { anchor: 'start', dx: kind === 0 ? 12 : 4, dy: kind === 0 ? 4 : -20, small: true, c: 'c4', layer: 'main' });
      f.vline(cc, { c: 'hl', w: 1.8 }); if (kind === 1) f.vline(-cc, { c: 'hl', w: 1.8, dash: '4 3' });
      f.handle(cc, 0.42, { c: 'hl', axis: 'x', bounds: [kind === 0 ? -3 : 0.05, kind === 0 ? 6 : 5, 0.42, 0.42], label: T('threshold c', 'しきい値 c'), onDrag: (x) => ctx.set('c', Math.round(x * 100) / 100) });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The ROC curve: power against size as \(c\) moves. Violet: the likelihood-ratio test; dashed: ${kind === 0 ? tx`the two-sided test \(|Z|>c'\)` : tx`the one-sided test \(x>c'\)`} at the same size. By the Neyman–Pearson lemma no test of size \(\alpha\) lies above the violet curve.`, tx`ROC 曲線：\(c\) を動かしたときの検出力と有意水準です。紫が尤度比検定、破線が同じ有意水準の${kind === 0 ? tx`両側検定 \(|Z|>c'\)` : tx`片側検定 \(x>c'\)`}です。ネイマン・ピアソンの補題により、有意水準 \(\alpha\) のどんな検定も紫の曲線より上にはありません。`));
      const g = L.fig(c2, { x: [0, 1], y: [0, 1], equal: true, maxH: 380, xlabel: tx`\(\alpha\)`, ylabel: T(tx`power \(1-\beta\)`, tx`検出力 \(1-\beta\)`) });
      const rc = roc(kind, d, n);
      g.seg([0, 0], [1, 1], { c: 'muted', w: 1, dash: '3 3' });
      g.area(rc.map((q) => [q[0], q[1]]), { c: 'c4', fo: 0.1, base: 0 });
      g.line(rc.map((q) => [q[0], q[2]]), { c: 'ink', w: 1.6, dash: '5 4' });
      g.line(rc.map((q) => [q[0], q[1]]), { c: 'c4', w: 2.6 });
      g.dot(R.a, R.pw2, { c: 'ink', r: 4, hollow: true, layer: 'main' });
      g.dot(R.a, R.pw, { c: 'hl', r: 6, layer: 'main' });
      L.legend(ctx.host, [{ c: 'ink', label: tx`\(H_0\)` }, { c: 'c4', label: T(tx`\(H_1\) and the likelihood-ratio test`, tx`\(H_1\) と尤度比検定`) }, { c: 'c2', kind: 'fill', label: T(tx`size \(\alpha\)`, tx`有意水準 \(\alpha\)`) }, { c: 'c1', kind: 'fill', label: T(tx`type II error \(\beta\)`, tx`第 2 種の誤り \(\beta\)`) }, { c: 'ink', dash: true, label: T('a competing test of the same size', '同じ有意水準の競合する検定') }]);
      ctx.readout([
        { k: T(tx`size \(\alpha\)`, tx`有意水準 \(\alpha\)`), v: `\\(${nt(R.a, 4)}\\)` },
        { k: T(tx`power \(1-\beta\)`, tx`検出力 \(1-\beta\)`), v: `\\(${nt(R.pw, 4)}\\)`, tone: 'key' },
        { k: T('power of the competing test', '競合する検定の検出力'), v: `\\(${nt(R.pw2, 4)}\\)` },
        { k: T(tx`likelihood-ratio threshold \(k\)`, tx`尤度比のしきい値 \(k\)`), v: `\\(${R.k > 1e4 ? R.k.toExponential(2).replace('e+', '\\times10^{') + '}' : nt(R.k, 3)}\\)` },
        { k: T('area under the ROC curve', 'ROC 曲線の下の面積'), v: `\\(${nt(R.auc, 4)}\\)` },
      ], kind === 0
        ? T(tx`The likelihood ratio \(e^{\sqrt n\mu_1 z-n\mu_1^2/2}\) is increasing in \(z\), so "reject when the ratio exceeds \(k\)" is "reject when \(Z>c\)", and the same test is best against every \(\mu_1>0\): it is uniformly most powerful. Power grows like \(\Phi(\sqrt n\mu_1-z_{1-\alpha})\).`, tx`尤度比 \(e^{\sqrt n\mu_1 z-n\mu_1^2/2}\) は \(z\) について増加するので、「比が \(k\) を超えたら棄却」は「\(Z>c\) なら棄却」と同じで、この検定はすべての \(\mu_1>0\) に対して最良です。一様最強力検定です。検出力は \(\Phi(\sqrt n\mu_1-z_{1-\alpha})\) のように増えます。`)
        : T(tx`Here the likelihood ratio depends on \(x^2\), so the best region is both tails. A one-sided test with the same size spends all its \(\alpha\) in one tail and loses power: the ROC shows by how much. The area under the curve is \(\tfrac2\pi\arctan\sigma_1\).`, tx`ここでは尤度比は \(x^2\) によるので、最良の棄却域は両側の裾です。同じ有意水準の片側検定は \(\alpha\) をすべて片側に使い、検出力を失います。ROC がその差を示しています。曲線の下の面積は \(\tfrac2\pi\arctan\sigma_1\) です。`));
    },
  };
})();
