'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * Units hbar = m = 1, H = p^2/2 + V(x). Exact levels from the finite-difference Hamiltonian on a grid
   * (tridiagonal: diagonal 1/h^2 + V, off-diagonal -1/2h^2), eigenvalues by Sturm-sequence bisection,
   * eigenvectors by inverse iteration. Variational energies of psi = exp(-a x^2/2 - b x^4/4) by Simpson quadrature.
   * WKB: Bohr-Sommerfeld for |x|^nu wells in closed form via the Beta function; double-well splitting from the
   * instanton (Herring) formula Delta = (omega / sqrt(e pi)) exp(-S), S the barrier action at E = omega/2.
   */
  function gammaLn(z) {   // Lanczos, g = 7
    const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    if (z < 0.5) return Math.log(PI / Math.sin(PI * z)) - gammaLn(1 - z);
    z -= 1; let x = c[0]; for (let i = 1; i < 9; i++) x += c[i] / (z + i);
    const t = z + 7.5; return 0.5 * Math.log(TAU) + (z + 0.5) * Math.log(t) - t + Math.log(x);
  }
  const beta = (p, q) => Math.exp(gammaLn(p) + gammaLn(q) - gammaLn(p + q));
  function grid(Vf, X, N) { const h = (2 * X) / (N + 1), x = new Float64Array(N), v = new Float64Array(N); for (let i = 0; i < N; i++) { x[i] = -X + (i + 1) * h; v[i] = Vf(x[i]); } return { x, v, h, N, X }; }
  // number of eigenvalues below E (Sturm sequence of the tridiagonal matrix)
  function below(G, E) { const d = 1 / (G.h * G.h), e2 = 1 / (4 * G.h ** 4); let q = d + G.v[0] - E, c = q < 0 ? 1 : 0; for (let i = 1; i < G.N; i++) { q = d + G.v[i] - E - e2 / (q === 0 ? 1e-300 : q); if (q < 0) c++; } return c; }
  function eigval(G, k, lo = -50, hi = 500) { for (let it = 0; it < 80; it++) { const m = (lo + hi) / 2; if (below(G, m) > k) hi = m; else lo = m; } return (lo + hi) / 2; }
  function eigvec(G, E) {   // inverse iteration, normalized so that sum psi^2 h = 1 and psi > 0 on the far left lobe
    const N = G.N, d = 1 / (G.h * G.h), off = -1 / (2 * G.h * G.h), s = E - 1e-9 * Math.max(1, Math.abs(E));
    let y = new Float64Array(N).fill(1);
    for (let it = 0; it < 4; it++) {
      const cp = new Float64Array(N), dp = new Float64Array(N); let b0 = d + G.v[0] - s; cp[0] = off / b0; dp[0] = y[0] / b0;
      for (let i = 1; i < N; i++) { const m = d + G.v[i] - s - off * cp[i - 1]; cp[i] = off / m; dp[i] = (y[i] - off * dp[i - 1]) / m; }
      const z = new Float64Array(N); z[N - 1] = dp[N - 1]; for (let i = N - 2; i >= 0; i--) z[i] = dp[i] - cp[i] * z[i + 1];
      let nn = 0; for (let i = 0; i < N; i++) nn += z[i] * z[i]; nn = Math.sqrt(nn * G.h); for (let i = 0; i < N; i++) z[i] /= nn; y = z;
    }
    let i0 = 0; while (i0 < N - 1 && Math.abs(y[i0]) < 1e-3 * Math.max(...y.map(Math.abs))) i0++; if (y[i0] < 0) for (let i = 0; i < N; i++) y[i] = -y[i];
    return y;
  }
  const POT = [
    (lam) => (x) => 0.5 * x * x + lam * x ** 4,
    () => (x) => x ** 4,
    () => (x) => Math.abs(x),
  ];
  const cache = {};
  function exact(mode, lam, k = 0) {
    const key = `${mode},${lam.toFixed(4)},${k}`; if (cache[key]) return cache[key];
    const X = mode === 2 ? 9 : 6, G = grid(POT[mode](lam), X, 1600), E = eigval(G, k), psi = eigvec(G, E);
    const ks = Object.keys(cache); if (ks.length > 60) delete cache[ks[0]];
    return (cache[key] = { E, psi, G });
  }
  // variational energy of psi = exp(-a x^2/2 - b x^4/4): <T> = (1/2) int (a x + b x^3)^2 psi^2 / int psi^2
  function trial(mode, lam, a, b) {
    const V = POT[mode](lam), X = Math.min(14, Math.sqrt(40 / a), b > 0 ? Math.pow(80 / b, 0.25) : 14), n = 400, h = (2 * X) / n;
    let N0 = 0, Num = 0;
    for (let i = 0; i <= n; i++) { const x = -X + i * h, w = (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * (h / 3), p2 = Math.exp(-a * x * x - (b * x ** 4) / 2), g = a * x + b * x ** 3; N0 += w * p2; Num += w * p2 * (0.5 * g * g + V(x)); }
    return Num / N0;
  }
  const gaussE = (mode, lam, a) => (mode === 0 ? a / 4 + 1 / (4 * a) + (3 * lam) / (4 * a * a) : mode === 1 ? a / 4 + 3 / (4 * a * a) : a / 4 + 1 / Math.sqrt(PI * a));
  function gaussMin(mode, lam) { let lo = 0.05, hi = 20; for (let it = 0; it < 100; it++) { const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3; if (gaussE(mode, lam, m1) < gaussE(mode, lam, m2)) hi = m2; else lo = m1; } const a = (lo + hi) / 2; return { a, E: gaussE(mode, lam, a) }; }
  // two-parameter minimum by coordinate descent with golden sections, started from the Gaussian minimum
  function trialMin(mode, lam) {
    let { a } = gaussMin(mode, lam), b = 0;
    const gs = (f, lo, hi) => { for (let it = 0; it < 60; it++) { const m1 = lo + 0.382 * (hi - lo), m2 = lo + 0.618 * (hi - lo); if (f(m1) < f(m2)) hi = m2; else lo = m1; } return (lo + hi) / 2; };
    for (let r = 0; r < 12; r++) { b = gs((bb) => trial(mode, lam, a, bb), 0, 3); a = gs((aa) => trial(mode, lam, aa, b), 0.02, 6); }
    return { a, b, E: trial(mode, lam, a, b) };
  }
  // WKB for V = |x|^nu: closed orbit of action 2 pi (n + 1/2)
  const wkbI = (nu) => beta(1 / nu, 1.5) / nu;   // int_0^1 sqrt(1 - u^nu) du
  const wkbE = (nu, n) => Math.pow((PI * (n + 0.5)) / (2 * Math.SQRT2 * wkbI(nu)), (2 * nu) / (nu + 2));
  const actionOf = (nu, E) => 4 * Math.SQRT2 * Math.pow(E, (nu + 2) / (2 * nu)) * wkbI(nu);
  const powCache = {};
  function powLevels(nu, nmax = 9) {
    const key = nu.toFixed(3); if (powCache[key]) return powCache[key];
    const X = Math.pow(wkbE(nu, nmax + 3), 1 / nu) * 1.6 + 1.5, G = grid((x) => Math.pow(Math.abs(x), nu), X, 2400), out = [];
    for (let k = 0; k <= nmax; k++) out.push(eigval(G, k, 0, wkbE(nu, nmax + 4) * 2));
    return (powCache[key] = { E: out, G });
  }
  // WKB wavefunction in the allowed region of |x|^nu at energy E (normalized with the full classical period T_cl = 2 int dx/p)
  function wkbPsi(nu, E, n, x) {
    const xt = Math.pow(E, 1 / nu), p = (u) => Math.sqrt(Math.max(0, 2 * (E - Math.pow(Math.abs(u), nu))));
    if (Math.abs(x) >= xt) return NaN;
    const M = 200, ph = (() => { const a = -xt, h = (x - a) / M; let s = 0; for (let i = 0; i < M; i++) s += p(a + (i + 0.5) * h) * h; return s; })();
    let Tp = 0; { const M2 = 600, h = (2 * xt) / M2; for (let i = 0; i < M2; i++) { const u = -xt + (i + 0.5) * h, q = p(u); Tp += h / Math.max(q, 1e-9); } }
    return Math.sqrt(2 / Tp) * Math.cos(ph - PI / 4) / Math.sqrt(p(x));   // C = 2/sqrt(T_cl), T_cl = 2 Tp
  }
  // double well V = (x^2 - a^2)^2 / (8 a^2): minima at +-a with omega = 1, barrier height a^2/8
  const dwV = (a) => (x) => ((x * x - a * a) ** 2) / (8 * a * a);
  function doubleWell(a) {
    const key = 'dw' + a.toFixed(4); if (cache[key]) return cache[key];
    const G = grid(dwV(a), a + 6, 1600), E0 = eigval(G, 0, 0, 5), E1 = eigval(G, 1, 0, 5), p0 = eigvec(G, E0), p1 = eigvec(G, E1);
    // make psi0 + psi1 sit in the left well
    let sL = 0; for (let i = 0; i < G.N; i++) if (G.x[i] < 0) sL += p0[i] * p1[i]; if (sL < 0) for (let i = 0; i < G.N; i++) p1[i] = -p1[i];
    const S = barrierAction(a, 0.5), Sx = barrierAction(a, (E0 + E1) / 2);
    const inst = Math.exp(-S) / Math.sqrt(Math.E * PI), landau = Math.exp(-Sx) / PI;
    return (cache[key] = { G, E0, E1, dE: E1 - E0, p0, p1, S, inst, landau, V0: (a * a) / 8 });
  }
  function barrierAction(a, E) {   // int |p| dx between the inner turning points at energy E
    const V = dwV(a), V0 = (a * a) / 8; if (E >= V0) return 0;
    const x1 = Math.sqrt(a * a - Math.sqrt(8 * a * a * E)), M = 2000; let s = 0;
    for (let i = 0; i < M; i++) { const t = -PI / 2 + ((i + 0.5) * PI) / M, x = x1 * Math.sin(t); s += Math.sqrt(Math.max(0, 2 * (V(x) - E))) * x1 * Math.cos(t) * (PI / M); }
    return s;
  }
  const M = { gammaLn, beta, grid, below, eigval, eigvec, POT, exact, trial, gaussE, gaussMin, trialMin, wkbI, wkbE, actionOf, powLevels, wkbPsi, dwV, doubleWell, barrierAction };
  (window.LabModels = window.LabModels || {})['variational-wkb'] = M;

  const lerpArr = (G, arr, x) => { const u = (x + G.X) / G.h - 1, i = Math.floor(u); if (i < 0 || i >= G.N - 1) return 0; return arr[i] + (arr[i + 1] - arr[i]) * (u - i); };
  const MODE_TX = [[tx`\(V=\tfrac12x^2+\lambda x^4\)`, tx`\(V=\tfrac12x^2+\lambda x^4\)`], [tx`\(V=x^4\)`, tx`\(V=x^4\)`], [tx`\(V=|x|\)`, tx`\(V=|x|\)`]];

  /* ================= 1. the variational landscape (3D) ================= */
  const A0 = 0.3, A1 = 4, B1 = 2, ZH = 2.6;
  const toX = (a) => ((a - A0) / (A1 - A0)) * 4 - 2, toY = (b) => (b / B1) * 4 - 2, fromX = (X) => A0 + ((X + 2) / 4) * (A1 - A0), fromY = (Y) => ((Y + 2) / 4) * B1;
  D['vwkb-variational'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
      const mode = Math.round(v.mode), lam = mode === 0 ? v.lam : 0, a = v.a, b = v.b;
      const ex = exact(mode, lam), Et = trial(mode, lam, a, b), gm = gaussMin(mode, lam), tm = trialMin(mode, lam);
      const zOf = (E) => ZH * Math.min(1, (E - ex.E) / (0.6 * ex.E));
      st.cur = { mode, lam, a, b, ex, Et, gm, tm, zOf, key: `${mode},${lam.toFixed(3)}` };
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      L.setText(st.cap1, T(tx`The energy \(E(a,b)=\langle\psi|H|\psi\rangle/\langle\psi|\psi\rangle\) of the trial function \(\psi=e^{-ax^2/2-bx^4/4}\) as a landscape over the two parameters; height is measured up from the exact ground-state energy \(E_0\), the glass floor, and the surface is cut flat \(60\%\) above it. However you drag the gold point, the surface never goes through the floor. The orange edge \(b=0\) is the Gaussian family; the teal dot is the best two-parameter guess.`, tx`試行関数 \(\psi=e^{-ax^2/2-bx^4/4}\) のエネルギー \(E(a,b)=\langle\psi|H|\psi\rangle/\langle\psi|\psi\rangle\) を、2 つのパラメーターの上の地形として描いています。高さは厳密な基底エネルギー \(E_0\)（ガラスの床）から測り、それより \(60\%\) 上で平らに切っています。金色の点をどうドラッグしても、曲面が床を突き抜けることはありません。オレンジの縁 \(b=0\) がガウス関数の族、青緑の点が 2 パラメーターでの最良の推測です。`));
      L.setText(st.cap2, T(tx`The trial density \(|\psi|^2\) (orange) against the exact ground state (blue) in the potential (grey). The energy is far less sensitive than the wavefunction: a guess that is visibly wrong can still give \(E\) to a fraction of a percent, because the error in \(E\) is second order in the error in \(\psi\).`, tx`ポテンシャル（灰色）の中で、試行密度 \(|\psi|^2\)（オレンジ）と厳密な基底状態（青）を比べています。エネルギーは波動関数よりはるかに鈍感です。\(E\) の誤差は \(\psi\) の誤差の 2 次なので、目に見えて間違った推測でも、\(E\) は 1% 未満の精度で得られることがあります。`));
      // densities
      st.g2.replaceChildren();
      const Xr = mode === 2 ? 4.5 : 3, G = ex.G, Vf = POT[mode](lam);
      let nt = 0; for (let i = 0; i < G.N; i++) { const x = G.x[i]; nt += Math.exp(-a * x * x - (b * x ** 4) / 2) * G.h; }
      let ov = 0; for (let i = 0; i < G.N; i++) { const x = G.x[i]; ov += (Math.exp(-(a * x * x) / 2 - (b * x ** 4) / 4) / Math.sqrt(nt)) * ex.psi[i] * G.h; }
      const pmax = Math.max(Math.max(...ex.psi.map((q) => q * q)), Math.max(...L.sample(-Xr, Xr, 200, (x) => Math.exp(-a * x * x - (b * x ** 4) / 2) / nt).map((q) => q[1]))) * 1.18;
      const f = L.fig(st.g2, { x: [-Xr, Xr], y: [0, pmax], aspect: 0.8, maxH: 380, xlabel: tx`\(x\)`, ylabel: tx`\(|\psi|^2\)` });
      const Vmax = Vf(Xr), Vs = (x) => (Vf(x) / Math.max(1e-9, Vmax)) * pmax * 0.95;
      f.line(L.sample(-Xr, Xr, 200, (x) => [x, Vs(x)]), { c: 'muted', w: 1.4, layer: 'under' });
      const exPts = []; for (let i = 0; i < G.N; i++) if (Math.abs(G.x[i]) <= Xr) exPts.push([G.x[i], ex.psi[i] ** 2]);
      f.area(exPts, { c: 'c1', fo: 0.2, base: 0 }); f.line(exPts, { c: 'c1', w: 2.4 });
      f.line(L.sample(-Xr, Xr, 300, (x) => [x, Math.exp(-a * x * x - (b * x ** 4) / 2) / nt]), { c: 'c2', w: 2.2, dash: '6 4' });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('exact ground state', '厳密な基底状態') }, { c: 'c2', dash: true, label: T(tx`trial \(|\psi|^2\); Gaussian family \(b=0\)`, tx`試行の \(|\psi|^2\)、ガウス関数の族 \(b=0\)`) }, { c: 'c3', kind: 'dot', label: T('best two-parameter trial', '2 パラメーターでの最良の試行') }, { c: 'muted', label: T('potential (scaled)', 'ポテンシャル（縮尺変更）') }]);
      ctx.readout([
        { k: T(tx`trial energy \(E(a,b)\)`, tx`試行エネルギー \(E(a,b)\)`), v: tx`\(${fmt(Et, 5)}\ \ (+${fmt((100 * (Et - ex.E)) / ex.E, 3)}\%)\)`, tone: 'key' },
        { k: T(tx`best Gaussian, \(a^*\)`, tx`最良のガウス関数、\(a^*\)`), v: tx`\(${fmt(gm.E, 5)},\ a^*=${fmt(gm.a, 3)}\)` },
        { k: T(tx`best \((a,b)\)`, tx`最良の \((a,b)\)`), v: tx`\(${fmt(tm.E, 5)}\ \ (${fmt(tm.a, 3)},\ ${fmt(tm.b, 3)})\)` },
        { k: T(tx`exact \(E_0\)`, tx`厳密な \(E_0\)`), v: tx`\(${fmt(ex.E, 5)}\)`, tone: 'good' },
        { k: T(tx`overlap \(|\langle\psi|\psi_0\rangle|^2\)`, tx`重なり \(|\langle\psi|\psi_0\rangle|^2\)`), v: fmt(ov * ov, 4) },
      ], T(tx`Every trial energy is an upper bound, \(E(a,b)\ge E_0\), because any state is a mixture of eigenstates and none lies below the lowest. Adding a parameter can only lower the bound: here from \(${fmt((100 * (gm.E - ex.E)) / ex.E, 2)}\%\) above \(E_0\) for the best Gaussian to \(${fmt((100 * (tm.E - ex.E)) / ex.E, 3)}\%\) with the quartic term.`, tx`どの試行エネルギーも上界 \(E(a,b)\ge E_0\) です。どんな状態も固有状態の混合で、そのどれも最低の固有状態より下にはないからです。パラメーターを加えると上界は下がる一方です。ここでは最良のガウス関数での \(E_0\) より \(${fmt((100 * (gm.E - ex.E)) / ex.E, 2)}\%\) 上から、4 次の項を加えると \(${fmt((100 * (tm.E - ex.E)) / ex.E, 3)}\%\) 上まで下がります。`));
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.95 : 0.85, maxH: 480, camera: [5.6, -5.4, 4.2], target: [0, 0, 0.9], fov: 32,
        label: T('3D energy landscape of the variational parameters. Drag to rotate; drag the gold point across the surface.', '変分パラメーターのエネルギー地形の 3D 図。ドラッグで回転でき、金色の点を曲面の上でドラッグできます。'),
        init(S) {
          st.flat = false; st.built = null; const TH = S.THREE;
          st.floor = new TH.Mesh(new TH.PlaneGeometry(4.4, 4.4), S.mat('c1', { glass: true, thickness: 0.05, opacity: 0.999 })); st.floor.position.z = -0.005; S.add(st.floor);
          S.label(tx`\(a\)`, [0, -2.5, 0], { math: true, c: 'muted' }); S.label(tx`\(b\)`, [2.5, 0, 0], { math: true, c: 'muted' });
          S.label(tx`\(E_0\)`, [-2.3, -2.3, 0.05], { math: true, c: 'c1' });
          const ax = []; for (let i = 0; i <= 4; i++) { const t = -2 + i; ax.push([[t, -2.2, 0], [t, -2.05, 0]], [[-2.2, t, 0], [-2.05, t, 0]]); } S.lines(ax, { c: 'muted' });
          st.pMin = S.sphere([0, 0, 0], 0.07, { c: 'c3' }); st.pG = S.sphere([0, 0, 0], 0.07, { c: 'c2' });
          st.h = S.handle([0, 0, 0], { c: 'hl', r: 0.09, plane: [[0, 0, 1], [0, 0, 0]], label: tx`\(E(a,b)\)`, onDrag: (p) => {
            const c = st.cur, aa = clamp(Math.round(fromX(p.x) * 100) / 100, A0, A1), bb = clamp(Math.round(fromY(p.y) * 100) / 100, 0, B1);
            st.ctx.set('a', aa, true); st.ctx.set('b', bb);
            return [toX(aa), toY(bb), c.zOf(trial(c.mode, c.lam, aa, bb))];
          } });
        },
        update(S) {
          const c = st.cur;
          if (st.built !== c.key) {
            st.surf?.parent?.remove(st.surf); st.edge?.parent?.remove(st.edge);
            st.surf = S.surface((u, w) => { const aa = A0 + u * (A1 - A0), bb = w * B1; return [toX(aa), toY(bb), c.zOf(trial(c.mode, c.lam, aa, bb))]; }, { nu: 60, nv: 60, colour: (u, w, p) => S.cmap.seq(p[2] / ZH), rough: 0.4, coat: 0.5 });
            st.edge = S.tube(L.seq(120, (i) => { const aa = A0 + (i / 119) * (A1 - A0); return [toX(aa), toY(0) + 0.01, c.zOf(gaussE(c.mode, c.lam, aa)) + 0.02]; }), { r: 0.025, c: 'c2' });
            st.pMin.at([toX(c.tm.a), toY(Math.min(B1, c.tm.b)), c.zOf(c.tm.E) + 0.05]); st.pG.at([toX(c.gm.a), toY(0), c.zOf(c.gm.E) + 0.05]);
            st.built = c.key; S.settle(1500);
          }
          const z = c.zOf(c.Et); st.h.at([toX(c.a), toY(c.b), z + 0.04]); st.h.setPlane([0, 0, 1], [0, 0, z + 0.04]);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren(); const c = st.cur;
          const f2 = L.fig(st.v3, { x: [A0, A1], y: [0, B1], aspect: 0.6, maxH: 360, xlabel: tx`\(a\)`, ylabel: tx`\(b\)` });
          f2.raster((x, y) => Math.min(1, (trial(c.mode, c.lam, x, y) - c.ex.E) / (0.6 * c.ex.E)), { cmap: 'seq', res: 8, refine: false });
          f2.dot(c.tm.a, c.tm.b, { c: 'c3', r: 5 }); f2.dot(c.gm.a, 0, { c: 'c2', r: 5 });
          f2.handle(c.a, c.b, { c: 'hl', bounds: [A0, A1, 0, B1], onDrag: (x, y) => { ctx.set('a', clamp(Math.round(x * 100) / 100, A0, A1), true); ctx.set('b', clamp(Math.round(y * 100) / 100, 0, B1)); } });
        },
      });
    },
  };

  /* ================= 2. WKB quantization: orbits of area 2 pi hbar (n + 1/2) ================= */
  D['vwkb-quantization'] = {
    render(ctx, v) {
      const nu = v.nu, n = Math.round(v.n), PL = powLevels(nu), Ew = L.seq(10, (k) => wkbE(nu, k)), Ex = PL.E;
      const E = Ew[n], Emax = Ew[9] * 1.08, xm = Math.pow(Emax, 1 / nu) * 1.12, pm = Math.sqrt(2 * Emax) * 1.12;
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Phase space of \(H=\tfrac12p^2+|x|^\nu\). A classical orbit at energy \(E\) is a closed curve; the Bohr–Sommerfeld rule keeps only those enclosing area \(\oint p\,dx=2\pi\hbar(n+\tfrac12)\), drawn for \(n=0\) to \(9\). Drag the gold turning point to choose \(n\).`, tx`\(H=\tfrac12p^2+|x|^\nu\) の位相空間です。エネルギー \(E\) の古典軌道は閉曲線で、ボーア・ゾンマーフェルトの規則は、囲む面積が \(\oint p\,dx=2\pi\hbar(n+\tfrac12)\) のものだけを残します。\(n=0\) から \(9\) までを描いています。金色の折り返し点をドラッグして \(n\) を選んでください。`));
      const f = L.fig(c1, { x: [-xm, xm], y: [-pm, pm], aspect: 0.92, maxH: 440, xlabel: tx`\(x\)`, ylabel: tx`\(p\)` });
      const orbit = (e) => { const xt = Math.pow(e, 1 / nu), up = L.sample(-xt, xt, 160, (x) => [x, Math.sqrt(Math.max(0, 2 * (e - Math.pow(Math.abs(x), nu))))]); return [...up, ...up.slice().reverse().map(([x, p]) => [x, -p])]; };
      f.poly(orbit(E), { c: 'hl', w: 0, fo: 0.22, layer: 'under' });
      for (let k = 0; k <= 9; k++) f.poly(orbit(Ew[k]), { c: k === n ? 'hl' : 'c1', w: k === n ? 2.8 : 1.3, fo: 0, op: k === n ? 1 : 0.75 });
      const xt = Math.pow(E, 1 / nu);
      f.handle(xt, 0, { c: 'hl', axis: 'x', bounds: [0, xm, 0, 0], label: tx`\(x_t\)`, onDrag: (x) => { const e = Math.pow(Math.max(1e-6, x), nu), k = clamp(Math.round(actionOf(nu, e) / TAU - 0.5), 0, 9); ctx.set('n', k); } });
      L.h('p', 'lab-cap', c2, T(tx`The exact eigenfunction \(\psi_n\) (blue) and the WKB wave \(\dfrac{C}{\sqrt{p}}\cos\!\Bigl(\int_{-x_t}^{x}p\,dx'-\dfrac\pi4\Bigr)\) (orange) between the turning points, where it blows up because the particle stops there.`, tx`厳密な固有関数 \(\psi_n\)（青）と、折り返し点の間の WKB 波 \(\dfrac{C}{\sqrt{p}}\cos\!\Bigl(\int_{-x_t}^{x}p\,dx'-\dfrac\pi4\Bigr)\)（オレンジ）です。粒子は折り返し点で止まるので、WKB 波はそこで発散します。`));
      const G = PL.G, psi = eigvec(G, Ex[n]), xw = xt * 1.6, pmx = Math.max(...Array.from(psi).map(Math.abs)) * 1.6;
      const g = L.fig(c2, { x: [-xw, xw], y: [-pmx, pmx], aspect: 0.5, maxH: 230, xlabel: tx`\(x\)`, ylabel: tx`\(\psi_n\)` });
      g.hline(0, { c: 'muted', w: 1 }); g.vline(-xt, { c: 'muted', dash: '4 4', w: 1 }); g.vline(xt, { c: 'muted', dash: '4 4', w: 1 });
      const exPts = []; for (let i = 0; i < G.N; i++) if (Math.abs(G.x[i]) <= xw) exPts.push([G.x[i], psi[i]]);
      g.line(exPts, { c: 'c1', w: 2.4 });
      const wk = L.sample(-xt * 0.995, xt * 0.995, 400, (x) => [x, clamp(wkbPsi(nu, E, n, x), -pmx, pmx)]);
      g.line(wk, { c: 'c2', w: 1.8, dash: '6 3' });
      L.h('p', 'lab-cap', c2, T(tx`Relative error of the WKB energies, \((E_n^{\rm WKB}-E_n)/E_n\). It falls like \(1/n^2\): the approximation is semiclassical, best when many wavelengths fit in the well.`, tx`WKB のエネルギーの相対誤差 \((E_n^{\rm WKB}-E_n)/E_n\) です。\(1/n^2\) のように小さくなります。この近似は半古典的で、井戸に多くの波長が入るほど良くなります。`));
      const errs = L.seq(10, (k) => (100 * (Ew[k] - Ex[k])) / Ex[k]), emx = Math.max(2, ...errs.map(Math.abs)) * 1.15;
      const h = L.fig(c2, { x: [-0.5, 9.5], y: [-emx, emx], aspect: 0.42, maxH: 190, xlabel: tx`\(n\)`, ylabel: '%', ticksX: L.seq(10, (k) => [k, String(k)]) });
      h.hline(0, { c: 'muted', w: 1 });
      errs.forEach((e, k) => h.seg([k, 0], [k, e], { c: k === n ? 'hl' : 'c2', w: 5 }));
      L.legend(ctx.host, [{ c: 'c1', label: T('allowed orbits; exact eigenfunction', '許される軌道、厳密な固有関数') }, { c: 'hl', label: T(tx`orbit \(n\) and its area`, tx`軌道 \(n\) とその面積`) }, { c: 'c2', dash: true, label: T('WKB wave; WKB error', 'WKB 波、WKB の誤差') }]);
      ctx.readout([
        { k: T(tx`WKB energy \(E_${n}\)`, tx`WKB のエネルギー \(E_${n}\)`), v: fmt(E, 5), tone: 'key' },
        { k: T(tx`exact \(E_${n}\)`, tx`厳密な \(E_${n}\)`), v: fmt(Ex[n], 5) },
        { k: T('relative error', '相対誤差'), v: tx`\(${fmt(errs[n], 3)}\%\)`, tone: Math.abs(errs[n]) < 1 ? 'good' : 'warn' },
        { k: T(tx`area \(\oint p\,dx/2\pi\hbar\)`, tx`面積 \(\oint p\,dx/2\pi\hbar\)`), v: tx`\(${fmt(actionOf(nu, E) / TAU, 3)}=n+\tfrac12\)` },
        { k: T(tx`turning point \(x_t=E^{1/\nu}\)`, tx`折り返し点 \(x_t=E^{1/\nu}\)`), v: fmt(xt, 4) },
      ], Math.abs(nu - 2) < 1e-9
        ? T(tx`For the harmonic oscillator, \(\nu=2\), the rule is exact for every \(n\): the \(\tfrac12\) from the two soft turning points reproduces the zero-point energy.`, tx`調和振動子 \(\nu=2\) では、この規則はすべての \(n\) で厳密です。2 つのなめらかな折り返し点から来る \(\tfrac12\) が、零点エネルギーを再現します。`)
        : T(tx`The \(\tfrac12\) is the Maslov correction: at each smooth turning point the wave loses a quarter cycle of phase, \(\pi/4\) on the way in and \(\pi/4\) on the way out. As \(\nu\to\infty\) the walls become hard and each would contribute \(\pi/2\) instead.`, tx`\(\tfrac12\) はマスロフ補正です。なめらかな折り返し点のそれぞれで、波は位相を 4 分の 1 周期失います。入るときに \(\pi/4\)、出るときに \(\pi/4\) です。\(\nu\to\infty\) では壁が硬くなり、それぞれが \(\pi/2\) を与えるようになります。`));
    },
  };

  /* ================= 3. tunnelling in a double well: the splitting and the sloshing ================= */
  D['vwkb-double-well'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const a = v.a, W = doubleWell(a), G = W.G, Tt = TAU / W.dE, xr = a + 2.6, Vf = dwV(a), Ytop = Math.max(W.V0 * 1.45, 1.1);
      const rho = (i, t) => 0.5 * (W.p0[i] ** 2 + W.p1[i] ** 2 + 2 * W.p0[i] * W.p1[i] * Math.cos(W.dE * t));
      let rmax = 0; for (let i = 0; i < G.N; i++) rmax = Math.max(rmax, rho(i, 0));
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`A symmetric double well \(V=(x^2-a^2)^2/8a^2\) (\(\hbar=m=\omega=1\)). Its two lowest states, even and odd, are split by a tiny \(\Delta E\); a particle started in the left well is their sum, and tunnels to the right well and back with period \(2\pi\hbar/\Delta E\). Drag the top of the barrier to raise or lower it.`, tx`対称な二重井戸 \(V=(x^2-a^2)^2/8a^2\)（\(\hbar=m=\omega=1\)）です。最も低い偶と奇の 2 つの状態は、ごく小さな \(\Delta E\) だけ分裂しています。左の井戸から出発した粒子はその和で、周期 \(2\pi\hbar/\Delta E\) で右の井戸へトンネルし、また戻ってきます。障壁の頂上をドラッグすると、高くも低くもできます。`));
      const f = L.fig(c1, { x: [-xr, xr], y: [0, Ytop], aspect: 0.72, maxH: 380, xlabel: tx`\(x\)`, ylabel: T('energy; density', 'エネルギー、密度') });
      f.line(L.sample(-xr, xr, 300, (x) => [x, Math.min(Ytop * 1.2, Vf(x))]), { c: 'ink', w: 2.2, layer: 'main' });
      f.hline(W.E0, { c: 'c1', w: 1.4, dash: '6 3', layer: 'main' }); f.hline(W.E1, { c: 'c4', w: 1.4, dash: '2 3', layer: 'main' });
      const x1 = Math.sqrt(Math.max(0, a * a - Math.sqrt(8 * a * a * 0.5)));
      if (x1 > 0) f.seg([-x1, 0.5], [x1, 0.5], { c: 'c2', w: 3, layer: 'main' });
      f.handle(0, W.V0, { c: 'hl', axis: 'y', bounds: [0, 0, 0.6, 2.4], label: tx`\(V_0\)`, onDrag: (x, y) => ctx.set('a', clamp(Math.round(Math.sqrt(8 * y) * 20) / 20, 2.6, 4.2)) });
      const scaleD = (Ytop * 0.55) / rmax;
      L.h('p', 'lab-cap', c2, T(tx`The probability density over one full tunnelling period, time running up: the particle drains from one well to the other and back. The gold line is the moment drawn on the left.`, tx`1 周期の間の確率密度で、時間は上向きに進みます。粒子は一方の井戸から他方へ流れ出し、また戻ります。金色の線は、左の図に描いている時刻です。`));
      const g = L.fig(c2, { x: [-xr, xr], y: [0, 1], aspect: 0.9, maxH: 380, xlabel: tx`\(x\)`, ylabel: tx`\(t/T\)` });
      g.raster((x, y) => { const u = (x + G.X) / G.h - 1, i = clamp(Math.round(u), 0, G.N - 1); return Math.min(1, rho(i, y * Tt) / rmax); }, { cmap: 'seq', res: 4 });
      const draw = (t) => {
        f.clear('over'); g.clear('over');
        const pts = []; for (let i = 0; i < G.N; i += 2) if (Math.abs(G.x[i]) <= xr) pts.push([G.x[i], W.E0 + scaleD * rho(i, t)]);
        f.area(pts, { c: 'c1', fo: 0.25, base: W.E0, layer: 'over' }); f.line(pts, { c: 'c1', w: 2.2, layer: 'over' });
        g.hline((t / Tt) % 1, { c: 'hl', w: 2.4, layer: 'over' });
      };
      L.legend(ctx.host, [{ c: 'ink', label: T('potential', 'ポテンシャル') }, { c: 'c1', dash: true, label: tx`\(E_0\); \(|\psi(x,t)|^2\)` }, { c: 'c4', dash: true, label: tx`\(E_1=E_0+\Delta E\)` }, { c: 'c2', label: T(tx`forbidden region at \(E=\tfrac12\hbar\omega\)`, tx`\(E=\tfrac12\hbar\omega\) での禁止領域`) }]);
      let PR = 0; const tEnd = Tt / 2; for (let i = 0; i < G.N; i++) if (G.x[i] > 0) PR += rho(i, tEnd) * G.h;
      ctx.state.anim = L.animator(ctx.host, (dt, t, lb) => { const tt = Math.min(tEnd, (t / 5) * tEnd); draw(tt); let pr = 0; for (let i = 0; i < G.N; i++) if (G.x[i] > 0) pr += rho(i, tt) * G.h; lb.textContent = T(`t = ${fmt(tt, 0)}, right well ${fmt(100 * pr, 0)}%`, `t = ${fmt(tt, 0)}、右の井戸 ${fmt(100 * pr, 0)}%`); return tt < tEnd; }, { autoplay: false, once: true, initialT: 1e6, playLabel: T('Play: tunnel across', '再生：トンネルして渡る') });
      ctx.readout([
        { k: T(tx`barrier \(V_0=a^2/8\)`, tx`障壁 \(V_0=a^2/8\)`), v: fmt(W.V0, 4) },
        { k: T(tx`splitting \(\Delta E\), exact`, tx`分裂 \(\Delta E\)、厳密`), v: fmt(W.dE, 4), tone: 'key' },
        { k: T(tx`WKB \(\dfrac{\hbar\omega}{\pi}e^{-S}\), ratio`, tx`WKB \(\dfrac{\hbar\omega}{\pi}e^{-S}\)、比`), v: tx`\(${fmt(W.landau, 4)},\ ${fmt(W.landau / W.dE, 3)}\)` },
        { k: T(tx`barrier action \(S=\int|p|\,dx/\hbar\)`, tx`障壁の作用 \(S=\int|p|\,dx/\hbar\)`), v: fmt(barrierAction(a, (W.E0 + W.E1) / 2), 3) },
        { k: T(tx`tunnelling period \(2\pi/\Delta E\)`, tx`トンネルの周期 \(2\pi/\Delta E\)`), v: tx`\(${fmt(Tt, 0)}\ \omega^{-1}=${fmt(Tt / TAU, 0)}\)` + T(' oscillations', ' 振動周期') },
      ], T(tx`The splitting is exponentially small in the barrier action: raising the barrier from \(V_0=0.85\) to \(2.2\) slows the tunnelling by a factor of about 700. In the ammonia molecule the nitrogen tunnels through the plane of the hydrogens this way, with \(\Delta E/h=23.8\) GHz, the line of the first maser.`, tx`分裂は障壁の作用について指数関数的に小さくなります。障壁を \(V_0=0.85\) から \(2.2\) に上げると、トンネルはおよそ 700 倍遅くなります。アンモニア分子では、窒素がこのように水素原子の平面をトンネルして通り抜け、\(\Delta E/h=23.8\) GHz となります。最初のメーザーの線です。`));
    },
  };
})();
