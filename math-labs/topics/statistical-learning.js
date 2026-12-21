'use strict';
/* Statistical learning: bias, variance and double descent for Legendre fits; ridge and lasso as constrained least squares
   with exact 2D solutions and full coefficient paths; a soft-margin support vector machine on a lifted feature map (3D). */
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, tx = String.raw, D = window.LabDefs = window.LabDefs || {};
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ================= model (pure, no DOM) ================= */
  const mulberry = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const gauss = (r) => { let u = 0; while (u === 0) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); };
  // Gauss-Jordan inverse with partial pivoting (small dense matrices)
  const inv = (A) => {
    const n = A.length, M = A.map((row, i) => [...row, ...L0(n).map((_, j) => (i === j ? 1 : 0))]);
    for (let c = 0; c < n; c++) {
      let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      [M[c], M[p]] = [M[p], M[c]]; const d = M[c][c];
      for (let j = 0; j < 2 * n; j++) M[c][j] /= d;
      for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c]; if (f !== 0) for (let j = 0; j < 2 * n; j++) M[r][j] -= f * M[c][j]; }
    }
    return M.map((row) => row.slice(n));
  };
  function L0(n) { return Array.from({ length: n }, () => 0); }
  const matmul = (A, B) => A.map((row) => B[0].map((_, j) => row.reduce((s, a, k) => s + a * B[k][j], 0)));
  const tr = (A) => A[0].map((_, j) => A.map((row) => row[j]));
  const matvec = (A, v) => A.map((row) => row.reduce((s, a, k) => s + a * v[k], 0));
  const solve = (A, b) => matvec(inv(A), b);

  // --- 1. polynomial fits in a scaled Legendre basis; above n features, the minimum-norm interpolant
  const NPT = 15, SIG0 = 0.25, DMAX = 60, MT = 201;
  const ftrue = (x) => Math.sin(Math.PI * x) + 0.4 * Math.cos(3 * Math.PI * x);
  const legendre = (x, d) => { const P = [1, x]; for (let k = 1; k < d; k++) P.push(((2 * k + 1) * x * P[k] - k * P[k - 1]) / (k + 1)); return P.slice(0, d + 1); };
  const feat = (x, d) => legendre(x, d).map((p, k) => (p * Math.sqrt((2 * k + 1) / 2)) / (1 + k));
  const XS = (() => { const r = mulberry(31), a = []; for (let i = 0; i < NPT; i++) a.push(clamp(-0.95 + (1.9 * i) / (NPT - 1) + (r() - 0.5) * 0.08, -1, 1)); return a; })();
  const ZS = (() => { const r = mulberry(77); return XS.map(() => gauss(r)); })();
  const XT = L.seq ? L.seq(MT, (i) => -1 + (2 * i) / (MT - 1)) : Array.from({ length: MT }, (_, i) => -1 + (2 * i) / (MT - 1));
  // pseudo-inverse G (d+1 by n): (X^T X)^{-1} X^T when d+1 <= n, X^T (X X^T)^{-1} otherwise
  const pinv = (d, xs = XS) => { const X = xs.map((x) => feat(x, d)), Xt = tr(X); return d + 1 <= xs.length ? matmul(inv(matmul(Xt, X)), Xt) : matmul(Xt, inv(matmul(X, Xt))); };
  const fitCoef = (d, y, xs = XS) => matvec(pinv(d, xs), y);
  const evalFit = (b, x) => feat(x, b.length - 1).reduce((s, f, k) => s + f * b[k], 0);
  let ERR = null;
  // exact expected errors over the noise, for a fixed design: bias^2, variance per unit sigma^2, training parts
  const errTable = () => {
    if (ERR) return ERR;
    const fx = XS.map(ftrue), ft = XT.map(ftrue), out = [];
    for (let d = 0; d <= DMAX; d++) {
      const G = pinv(d), Ft = XT.map((x) => feat(x, d)), S = matmul(Ft, G), X = XS.map((x) => feat(x, d)), H = matmul(X, G);
      let b2 = 0, v = 0; for (let t = 0; t < MT; t++) { let p = 0; for (let i = 0; i < NPT; i++) { p += S[t][i] * fx[i]; v += S[t][i] ** 2; } b2 += (p - ft[t]) ** 2; }
      let rb = 0, rv = 0; for (let i = 0; i < NPT; i++) { let p = 0; for (let j = 0; j < NPT; j++) { p += H[i][j] * fx[j]; rv += ((i === j ? 1 : 0) - H[i][j]) ** 2; } rb += (fx[i] - p) ** 2; }
      out.push({ d, bias2: b2 / MT, var1: v / MT, trBias: rb / NPT, trVar1: rv / NPT });
    }
    return (ERR = out);
  };
  const expectedTest = (d, s) => { const e = errTable()[d]; return e.bias2 + s * s * e.var1; };
  const expectedTrain = (d, s) => { const e = errTable()[d]; return e.trBias + s * s * e.trVar1; };

  // --- 2. ridge and lasso. In two dimensions: minimize (b - bh)^T A (b - bh) over a ball, A = [[1, rho], [rho, 1]]
  const qform = (A, v) => A[0][0] * v[0] * v[0] + 2 * A[0][1] * v[0] * v[1] + A[1][1] * v[1] * v[1];
  const ridge2 = (bh, rho, t) => {
    const A = [[1, rho], [rho, 1]], at = (lam) => solve([[1 + lam, rho], [rho, 1 + lam]], matvec(A, bh));
    if (Math.hypot(...bh) <= t) return { b: bh.slice(), lam: 0 };
    if (t <= 1e-12) return { b: [0, 0], lam: Infinity };
    let lo = 0, hi = 1; while (Math.hypot(...at(hi)) > t) hi *= 2;
    for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (Math.hypot(...at(m)) > t) lo = m; else hi = m; }
    return { b: at(hi), lam: hi };
  };
  const lasso2 = (bh, rho, t) => {
    const A = [[1, rho], [rho, 1]];
    if (Math.abs(bh[0]) + Math.abs(bh[1]) <= t) return { b: bh.slice() };
    if (t <= 1e-12) return { b: [0, 0] };
    const V = [[t, 0], [0, t], [-t, 0], [0, -t]]; let best = null, bq = Infinity;
    for (let k = 0; k < 4; k++) {
      const P = V[k], Qv = V[(k + 1) % 4], e = [Qv[0] - P[0], Qv[1] - P[1]], r = [P[0] - bh[0], P[1] - bh[1]];
      const s = clamp(-(r[0] * (A[0][0] * e[0] + A[0][1] * e[1]) + r[1] * (A[1][0] * e[0] + A[1][1] * e[1])) / qform(A, e), 0, 1), b = [P[0] + s * e[0], P[1] + s * e[1]], q = qform(A, [b[0] - bh[0], b[1] - bh[1]]);
      if (q < bq - 1e-15) { bq = q; best = b; }
    }
    return { b: best.map((x) => (Math.abs(x) < 1e-12 ? 0 : x)) };
  };
  // the p = 8 example of Tibshirani (1996): AR(1) correlated predictors, true coefficients (3, 1.5, 0, 0, 2, 0, 0, 0), noise 3
  const PP = 8, NN = 50, BTRUE = [3, 1.5, 0, 0, 2, 0, 0, 0];
  const PATHDATA = (() => {
    const r = mulberry(2026), X = [];
    for (let i = 0; i < NN; i++) { const row = [gauss(r)]; for (let j = 1; j < PP; j++) row.push(0.5 * row[j - 1] + Math.sqrt(0.75) * gauss(r)); X.push(row); }
    for (let j = 0; j < PP; j++) { const m = X.reduce((s, row) => s + row[j], 0) / NN, sd = Math.sqrt(X.reduce((s, row) => s + (row[j] - m) ** 2, 0) / NN); X.forEach((row) => { row[j] = (row[j] - m) / sd; }); }
    let y = X.map((row) => row.reduce((s, x, j) => s + x * BTRUE[j], 0) + 3 * gauss(r)); const my = y.reduce((a, b) => a + b, 0) / NN; y = y.map((v) => v - my);
    return { X, y };
  })();
  const ols = (X = PATHDATA.X, y = PATHDATA.y) => solve(matmul(tr(X), X), matvec(tr(X), y));
  const ridgeAt = (lam, X = PATHDATA.X, y = PATHDATA.y) => { const G = matmul(tr(X), X); G.forEach((row, i) => { row[i] += lam; }); return solve(G, matvec(tr(X), y)); };
  // lasso by cyclic coordinate descent on (1/2)|y - Xb|^2 + lam |b|_1, warm-started
  const lassoAt = (lam, X = PATHDATA.X, y = PATHDATA.y, b0) => {
    const p = X[0].length, n = X.length, b = b0 ? b0.slice() : L0(p), nrm = L0(p).map((_, j) => X.reduce((s, row) => s + row[j] ** 2, 0)), r = y.map((v, i) => v - X[i].reduce((s, x, j) => s + x * b[j], 0));
    for (let it = 0; it < 5000; it++) {
      let delta = 0;
      for (let j = 0; j < p; j++) {
        let rho = 0; for (let i = 0; i < n; i++) rho += X[i][j] * (r[i] + X[i][j] * b[j]);
        const nb = Math.sign(rho) * Math.max(0, Math.abs(rho) - lam) / nrm[j], db = nb - b[j];
        if (db !== 0) { for (let i = 0; i < n; i++) r[i] -= X[i][j] * db; b[j] = nb; delta = Math.max(delta, Math.abs(db)); }
      }
      if (delta < 1e-12) break;
    }
    return b;
  };
  let PATHS = null;
  const paths = () => {
    if (PATHS) return PATHS;
    const X = PATHDATA.X, y = PATHDATA.y, bo = ols(), n1 = bo.reduce((s, v) => s + Math.abs(v), 0), n2 = Math.hypot(...bo);
    const lmax = Math.max(...L0(PP).map((_, j) => Math.abs(X.reduce((s, row, i) => s + row[j] * y[i], 0))));
    const lasso = []; let b = L0(PP);
    for (let k = 0; k <= 120; k++) { const lam = lmax * Math.pow(1e-5, k / 120); b = lassoAt(lam, X, y, b); lasso.push({ lam, s: b.reduce((s, v) => s + Math.abs(v), 0) / n1, b: b.slice() }); }
    lasso.push({ lam: 0, s: 1, b: bo.slice() });
    const ridge = [];
    for (let k = 0; k <= 120; k++) { const lam = 1e5 * Math.pow(1e-8, k / 120), br = ridgeAt(lam); ridge.push({ lam, s: Math.hypot(...br) / n2, b: br }); }
    ridge.push({ lam: 0, s: 1, b: bo.slice() });
    return (PATHS = { lasso, ridge, ols: bo, lmax });
  };
  const pathAt = (list, s) => { for (let i = 1; i < list.length; i++) if (list[i].s >= s) { const a = list[i - 1], b = list[i], f = b.s > a.s ? (s - a.s) / (b.s - a.s) : 0; return a.b.map((v, j) => v + f * (b.b[j] - v)); } return list[list.length - 1].b.slice(); };

  // --- 3. soft-margin SVM on an explicit feature map. map 0: (x, y); map 1: (x, y, x^2 + y^2)
  const SVN = 40;
  const SVDATA = (() => {
    const r = mulberry(4040), P = [];
    for (let i = 0; i < SVN; i++) { const cls = i % 2 ? -1 : 1, th = 2 * Math.PI * r(), rad = cls < 0 ? 0.85 * Math.sqrt(r()) : 1.05 + 0.6 * r(); P.push({ x: rad * Math.cos(th) + 0.18 * (r() - 0.5), y: rad * Math.sin(th) + 0.18 * (r() - 0.5), c: cls }); }
    return P;
  })();
  const phi = (x, y, map) => (map ? [x, y, x * x + y * y] : [x, y]);
  // sequential minimal optimization (Platt) on the dual, linear kernel in feature space
  const svm = (pts, C, map) => {
    const n = pts.length, F = pts.map((p) => phi(p.x, p.y, map)), Y = pts.map((p) => p.c), K = F.map((a) => F.map((b) => a.reduce((s, v, k) => s + v * b[k], 0)));
    const al = L0(n); let b = 0; const fx = (i) => { let s = b; for (let j = 0; j < n; j++) if (al[j]) s += al[j] * Y[j] * K[j][i]; return s; };
    const tol = 1e-6; let iter = 0;
    for (let pass = 0; pass < 200; pass++) {
      let changed = 0;
      for (let i = 0; i < n; i++) {
        const Ei = fx(i) - Y[i];
        if (!((Y[i] * Ei < -tol && al[i] < C) || (Y[i] * Ei > tol && al[i] > 0))) continue;
        // second choice: largest |Ei - Ej|, then any other that makes progress
        const E = L0(n).map((_, j) => fx(j) - Y[j]);
        const order = L0(n).map((_, j) => j).filter((j) => j !== i).sort((a, c) => Math.abs(Ei - E[c]) - Math.abs(Ei - E[a]));
        for (const j of order) {
          const Ej = E[j], ai = al[i], aj = al[j];
          const Lo = Y[i] !== Y[j] ? Math.max(0, aj - ai) : Math.max(0, ai + aj - C), Hi = Y[i] !== Y[j] ? Math.min(C, C + aj - ai) : Math.min(C, ai + aj);
          if (Hi - Lo < 1e-12) continue;
          const eta = 2 * K[i][j] - K[i][i] - K[j][j]; if (eta >= -1e-12) continue;
          let nj = clamp(aj - (Y[j] * (Ei - Ej)) / eta, Lo, Hi); if (Math.abs(nj - aj) < 1e-10) continue;
          const ni = ai + Y[i] * Y[j] * (aj - nj);
          const b1 = b - Ei - Y[i] * (ni - ai) * K[i][i] - Y[j] * (nj - aj) * K[i][j], b2 = b - Ej - Y[i] * (ni - ai) * K[i][j] - Y[j] * (nj - aj) * K[j][j];
          al[i] = ni; al[j] = nj; b = ni > 0 && ni < C ? b1 : nj > 0 && nj < C ? b2 : (b1 + b2) / 2;
          changed++; break;
        }
        iter++;
      }
      if (!changed) break;
    }
    const w = F[0].map((_, k) => F.reduce((s, f, i) => s + al[i] * Y[i] * f[k], 0));
    // recompute b from free support vectors (average), for accuracy
    const free = al.map((a, i) => (a > 1e-8 && a < C - 1e-8 ? i : -1)).filter((i) => i >= 0);
    if (free.length) b = free.reduce((s, i) => s + Y[i] - w.reduce((t, v, k) => t + v * F[i][k], 0), 0) / free.length;
    const dec = (x, y) => phi(x, y, map).reduce((s, v, k) => s + v * w[k], b);
    const sv = al.map((a, i) => (a > 1e-8 ? i : -1)).filter((i) => i >= 0);
    const acc = pts.filter((p) => Math.sign(dec(p.x, p.y)) === p.c).length / n;
    return { al, w, b, dec, sv, acc, margin: 2 / Math.hypot(...w), iter, F, Y };
  };
  // the decision boundary and margins in the plane: lines (map 0) or circles (map 1) where w.phi + b = c
  const level = (w, b, c, map) => {
    if (!map || Math.abs(w[2]) < 1e-9) return { kind: 'line', n: [w[0], w[1]], c: c - b };
    const cx = -w[0] / (2 * w[2]), cy = -w[1] / (2 * w[2]), r2 = cx * cx + cy * cy - (b - c) / w[2];
    return { kind: 'circle', cx, cy, r: r2 > 0 ? Math.sqrt(r2) : NaN };
  };

  const M = { mulberry, gauss, inv, matmul, solve, NPT, SIG0, DMAX, ftrue, legendre, feat, XS, ZS, XT, pinv, fitCoef, evalFit, errTable, expectedTest, expectedTrain, qform, ridge2, lasso2, PP, NN, BTRUE, PATHDATA, ols, ridgeAt, lassoAt, paths, pathAt, SVN, SVDATA, phi, svm, level };
  (window.LabModels = window.LabModels || {})['statistical-learning'] = M;

  /* ================= 1. bias, variance and double descent ================= */
  const YLIM = 2.4;
  const clipLine = (f, pts, o) => { let seg = []; for (const p of pts) { if (Number.isFinite(p[1]) && Math.abs(p[1]) <= YLIM) seg.push(p); else { if (seg.length > 1) f.line(seg, o); seg = []; } } if (seg.length > 1) f.line(seg, o); };
  const lg = (v) => Math.log10(Math.max(v, 1e-4));
  D['sl-bias-variance'] = {
    render(ctx, v) {
      const st = ctx.state, d = Math.round(v.d), s = v.sig;
      st.yo = st.yo || {};
      const ys = XS.map((x, i) => (st.yo[i] !== undefined ? st.yo[i] : ftrue(x) + s * ZS[i]));
      const b = fitCoef(d, ys), yhat = XS.map((x) => evalFit(b, x));
      const trErr = ys.reduce((a, y, i) => a + (y - yhat[i]) ** 2, 0) / NPT, teErr = XT.reduce((a, x) => a + (evalFit(b, x) - ftrue(x)) ** 2, 0) / XT.length;
      const E = errTable(), eT = expectedTest(d, s), eTr = expectedTrain(d, s);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Fifteen noisy samples of a smooth function (dashed) and the fitted polynomial of degree \(d\) (blue). Past \(d=14\) there are more coefficients than points, and the fit is the interpolant with the smallest weighted coefficient norm. Drag any data point up or down.`, tx`なめらかな関数（破線）の雑音を含む 15 個の標本と、当てはめた次数 \(d\) の多項式（青）です。\(d=14\) を超えると係数の数が点の数より多くなり、当てはめは重み付きの係数ノルムが最小の補間になります。どのデータ点も上下にドラッグできます。`));
      const f = L.fig(c1, { x: [-1, 1], y: [-YLIM, YLIM], aspect: 0.75, maxH: 400, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
      f.line(L.sample(-1, 1, 200, (x) => [x, ftrue(x)]), { c: 'muted', w: 1.6, dash: '5 4' });
      clipLine(f, L.sample(-1, 1, 400, (x) => [x, evalFit(b, x)]), { c: 'c1', w: 2.6 });
      XS.forEach((x, i) => f.handle(x, clamp(ys[i], -YLIM, YLIM), { c: 'c2', axis: 'y', bounds: [-1, 1, -YLIM, YLIM], onDrag: (_, y) => { st.yo[i] = clamp(y, -YLIM, YLIM); ctx.redraw(); } }));
      L.h('p', 'lab-cap', c2, T(tx`Expected error over the noise, exactly, for this design: training error falls to zero, while test error \(=\) bias\(^2+\) variance rises to a spike at the interpolation threshold \(d+1=n\) (dashed line) and then descends again. Dots: this one data set. Drag the gold point to change \(d\).`, tx`この設計についての、雑音に関する期待誤差の厳密な値です。訓練誤差は 0 まで下がりますが、テスト誤差 \(=\) バイアス\(^2+\) 分散は補間のしきい値 \(d+1=n\)（破線）で鋭く上がり、その後再び下がります。点はこの 1 組のデータの値です。金色の点をドラッグすると \(d\) が変わります。`));
      const g = L.fig(c2, { x: [0, DMAX], y: [-4, 3.5], aspect: 0.75, maxH: 400, xlabel: T(tx`degree \(d\)`, tx`次数 \(d\)`), ylabel: T('error', '誤差'), ticksY: [[-4, '10⁻⁴'], [-3, '10⁻³'], [-2, '0.01'], [-1, '0.1'], [0, '1'], [1, '10'], [2, '100'], [3, '1000']] });
      g.vline(NPT - 1, { c: 'muted', dash: '4 4', w: 1.1 });
      g.line(E.map((e) => [e.d, lg(e.bias2)]), { c: 'c3', w: 1.5, dash: '5 4' });
      g.line(E.map((e) => [e.d, lg(s * s * e.var1)]), { c: 'c4', w: 1.5, dash: '5 4' });
      g.line(E.map((e) => [e.d, lg(expectedTrain(e.d, s))]), { c: 'c2', w: 2.2 });
      g.line(E.map((e) => [e.d, Math.min(3.5, lg(expectedTest(e.d, s)))]), { c: 'c1', w: 2.8 });
      g.dot(d, lg(teErr), { c: 'c1', r: 4, hollow: true }); g.dot(d, lg(trErr), { c: 'c2', r: 4, hollow: true });
      const best = E.slice(0, NPT - 1).reduce((a, e) => (expectedTest(e.d, s) < expectedTest(a.d, s) ? e : a));
      g.hline(lg(expectedTest(best.d, s)), { c: 'c1', w: 1, dash: '2 3', op: 0.6 });
      g.handle(d, Math.min(3.5, lg(eT)), { c: 'hl', axis: 'x', bounds: [0, DMAX, -4, 3.5], label: T('degree', '次数'), onDrag: (x) => ctx.set('d', clamp(Math.round(x), 0, DMAX)) });
      L.legend(ctx.host, [{ c: 'c1', label: T('expected test error', 'テスト誤差の期待値') }, { c: 'c2', label: T('expected training error', '訓練誤差の期待値') }, { c: 'c3', dash: true, label: T(tx`bias\(^2\)`, tx`バイアス\(^2\)`) }, { c: 'c4', dash: true, label: T('variance', '分散') }, { c: "muted", dash: true, label: T("true function", "真の関数") }]);
      ctx.readout([
        { k: T(tx`coefficients \(d+1\) against points \(n\)`, tx`係数の数 \(d+1\) と点の数 \(n\)`), v: tx`\(${d + 1}\ \text{vs}\ ${NPT}\)` },
        { k: T('expected test error', 'テスト誤差の期待値'), v: fmt(eT, 4), tone: 'key' },
        { k: T(tx`bias\(^2\) and variance`, tx`バイアス\(^2\) と分散`), v: tx`\(${fmt(E[d].bias2, 3)}+${fmt(s * s * E[d].var1, 3)}\)` },
        { k: T('expected training error', '訓練誤差の期待値'), v: fmt(eTr, 3) },
        { k: T('this data set: train, test', 'このデータ：訓練、テスト'), v: tx`\(${fmt(trErr, 3)},\ ${fmt(teErr, 3)}\)` },
      ], d + 1 < NPT
        ? T(`The best classical degree here is ${best.d}, with expected test error ${fmt(expectedTest(best.d, s), 3)} (dotted line).`, `ここでの古典的な最良の次数は ${best.d} で、テスト誤差の期待値は ${fmt(expectedTest(best.d, s), 3)}（点線）です。`)
        : d + 1 === NPT
          ? T('Exactly as many coefficients as points: the only interpolant is forced through every noisy point and swings wildly between them.', '係数の数が点の数とちょうど同じです。補間は一つしかなく、雑音を含むすべての点を通るように強いられ、その間で激しく振れます。')
          : T(`Overparametrized: many interpolants exist and the smallest-norm one is smooth. Expected test error ${fmt(eT, 3)}, against ${fmt(expectedTest(best.d, s), 3)} at the best classical degree.`, `過剰パラメータ化の領域です。補間は無数にあり、ノルムが最小のものはなめらかです。テスト誤差の期待値は ${fmt(eT, 3)} で、古典的な最良の次数での ${fmt(expectedTest(best.d, s), 3)} と比べられます。`));
    },
  };

  /* ================= 2. ridge and lasso ================= */
  const BOX = 2.4, PCOL = ['c1', 'c2', 'muted', 'muted', 'c3', 'muted', 'muted', 'muted'];
  const ellipse = (bh, rho, q) => { // points of (b - bh)^T A (b - bh) = q
    const l1 = 1 + rho, l2 = 1 - rho, r1 = Math.sqrt(q / l1), r2 = Math.sqrt(q / l2), c = Math.SQRT1_2;
    return L.seq(121, (k) => { const th = (2 * Math.PI * k) / 120, a = r1 * Math.cos(th), b = r2 * Math.sin(th); return [bh[0] + c * (a - b), bh[1] + c * (a + b)]; });
  };
  D['sl-ridge-lasso'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      st.bh = st.bh || [1.6, 0.7];
      const bh = st.bh, rho = v.rho, lasso = Math.round(v.pen) === 1, sv = v.s;
      const nq = lasso ? Math.abs(bh[0]) + Math.abs(bh[1]) : Math.hypot(...bh);
      const solveAt = (s) => (lasso ? lasso2(bh, rho, s * nq) : ridge2(bh, rho, s * nq)).b;
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1);
      L.setText(cap1, T(tx`Two coefficients. The ellipses are contours of the squared error around the least-squares estimate \(\hat\beta\) (orange, drag it); the shaded region is the budget \(${lasso ? tx`|\beta_1|+|\beta_2|` : tx`\beta_1^2+\beta_2^2`}\le t\). The answer is where the smallest ellipse first touches the region. Play grows the budget from zero.`, tx`2 つの係数です。楕円は、最小二乗推定値 \(\hat\beta\)（橙、ドラッグできます）のまわりの二乗誤差の等高線で、影の領域は予算 \(${lasso ? tx`|\beta_1|+|\beta_2|` : tx`\beta_1^2+\beta_2^2`}\le t\) です。答えは、いちばん小さな楕円が領域に最初に触れる点です。再生すると予算が 0 から増えていきます。`));
      const host1 = L.h('div', '', c1);
      const draw = (s) => {
        host1.replaceChildren();
        const t = s * nq, f = L.fig(host1, { x: [-BOX, BOX], y: [-BOX, BOX], equal: true, maxH: 420, xlabel: tx`\(\beta_1\)`, ylabel: tx`\(\beta_2\)` });
        const region = lasso ? [[t, 0], [0, t], [-t, 0], [0, -t]] : L.seq(97, (k) => [t * Math.cos((2 * Math.PI * k) / 96), t * Math.sin((2 * Math.PI * k) / 96)]);
        if (t > 1e-6) f.poly(region, { c: 'c3', fill: 'c3', fo: 0.22, w: 1.8 });
        const b = solveAt(s), q0 = qform([[1, rho], [rho, 1]], [b[0] - bh[0], b[1] - bh[1]]);
        [0.25, 1, 2.25, 4].forEach((m) => f.line(ellipse(bh, rho, m * Math.max(q0, 0.02) + 0.02 * m), { c: 'c1', w: 1, op: 0.45 }));
        if (q0 > 1e-9) f.line(ellipse(bh, rho, q0), { c: 'c1', w: 2.2 });
        f.line(L.seq(81, (k) => solveAt((k / 80) * s)), { c: 'c4', w: 1.6, dash: '4 3' });
        f.dot(b[0], b[1], { c: 'hl', r: 6, layer: 'main' });
        f.handle(bh[0], bh[1], { c: 'c2', bounds: [-BOX, BOX, -BOX, BOX], label: tx`\(\hat\beta\)`, onDrag: (x, y) => { st.bh = [clamp(x, -BOX + 0.1, BOX - 0.1), clamp(y, -BOX + 0.1, BOX - 0.1)]; ctx.redraw(); } });
        return b;
      };
      const b = draw(sv);
      st.anim = L.animator(c1, (dt, tt) => { const s = Math.min(sv, (tt / 4) * 1); draw(s); return s < sv; }, { autoplay: false, once: true, initialT: 1e6, playLabel: T('Grow the budget', '予算を増やす') });
      // coefficient paths for p = 8
      const P = paths(), list = lasso ? P.lasso : P.ridge, bs = pathAt(list, sv);
      L.h('p', 'lab-cap', c2, T(tx`The same shrinkage for eight correlated predictors (Tibshirani's example: true coefficients \(3,1.5,0,0,2,0,0,0\), noise 3, \(n=50\)), plotted against the budget as a fraction of the least-squares norm. ${lasso ? 'The lasso sets coefficients exactly to zero and lets them in one at a time.' : 'Ridge shrinks every coefficient smoothly and never sets one to zero.'} Drag the gold line.`, tx`相関のある 8 個の説明変数（ティブシラニの例：真の係数 \(3,1.5,0,0,2,0,0,0\)、雑音 3、\(n=50\)）での同じ縮小を、最小二乗のノルムに対する割合としての予算に対して描いています。${lasso ? 'ラッソは係数をちょうど 0 にし、一つずつ加えていきます。' : 'リッジはすべての係数をなめらかに縮め、0 にすることはありません。'}金色の線をドラッグしてください。`));
      const g = L.fig(c2, { x: [0, 1], y: [-1.2, 2.6], aspect: 0.8, maxH: 420, xlabel: T(tx`budget \(s=${lasso ? tx`\|\beta\|_1/\|\hat\beta\|_1` : tx`\|\beta\|_2/\|\hat\beta\|_2`}\)`, tx`予算 \(s=${lasso ? tx`\|\beta\|_1/\|\hat\beta\|_1` : tx`\|\beta\|_2/\|\hat\beta\|_2`}\)`), ylabel: T('coefficient', '係数') });
      g.hline(0, { c: 'muted', w: 1 });
      for (let j = PP - 1; j >= 0; j--) g.line(list.map((e) => [e.s, e.b[j]]), { c: PCOL[j], w: PCOL[j] === 'muted' ? 1.3 : 2.4 });
      g.vline(sv, { c: 'hl', w: 1.6 });
      bs.forEach((x, j) => g.dot(sv, x, { c: PCOL[j] === 'muted' ? 'muted' : PCOL[j], r: 3.2 }));
      g.handle(sv, 2.35, { c: 'hl', axis: 'x', bounds: [0, 1, -1.2, 2.6], label: T('budget', '予算'), onDrag: (x) => ctx.set('s', clamp(Math.round(x / 0.01) * 0.01, 0, 1)) });
      L.legend(ctx.host, [{ c: 'c2', kind: 'dot', label: T(tx`least squares \(\hat\beta\)`, tx`最小二乗 \(\hat\beta\)`) }, { c: 'hl', kind: 'dot', label: T(tx`${lasso ? 'lasso' : 'ridge'} estimate`, tx`${lasso ? 'ラッソ' : 'リッジ'}推定値`) }, { c: 'c4', dash: true, label: T('its path as the budget grows', '予算を増やしたときの経路') }, { c: "c1", label: tx`\(\beta_1\)` }, { c: "c2", label: tx`\(\beta_2\)` }, { c: "c3", label: tx`\(\beta_5\)` }, { c: "muted", label: T("coefficients that are truly zero", "本当は 0 の係数") }]);
      const nz = bs.filter((x) => Math.abs(x) > 1e-9).length;
      ctx.readout([
        { k: T(tx`estimate \((\beta_1,\beta_2)\)`, tx`推定値 \((\beta_1,\beta_2)\)`), v: tx`\((${fmt(b[0], 3)},\ ${fmt(b[1], 3)})\)`, tone: 'key' },
        { k: T(tx`budget \(t\)`, tx`予算 \(t\)`), v: fmt(sv * nq, 3) },
        { k: T('zero coefficients (two, eight)', '0 の係数（2 個中、8 個中）'), v: `${b.filter((x) => x === 0).length}, ${PP - nz}`, tone: lasso ? 'good' : undefined },
        { k: T(tx`correlation \(\rho\)`, tx`相関 \(\rho\)`), v: fmt(rho, 2) },
      ], lasso
        ? T(tx`The diamond has corners on the axes, and an ellipse usually meets it first at a corner: that is where coefficients become exactly zero.`, tx`ひし形は軸の上に角をもち、楕円はたいてい最初に角で触れます。そこで係数がちょうど 0 になります。`)
        : T(tx`The disc has no corners, so the touching point is almost never on an axis: ridge keeps every coefficient, only smaller.`, tx`円板には角がないので、接点が軸の上に来ることはほとんどありません。リッジはすべての係数を残し、小さくするだけです。`));
    },
  };

  /* ================= 3. kernels and the support vector machine (3D) ================= */
  const RB2 = 2.1;
  D['sl-kernel-svm'] = {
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
      const map = Math.round(v.map), C = 10 ** v.lc;
      st.p0 = st.p0 || [SVDATA[0].x, SVDATA[0].y];
      const pts = SVDATA.map((p, i) => (i === 0 ? { x: st.p0[0], y: st.p0[1], c: p.c } : p));
      const m = svm(pts, C, map); st.m = m; st.pts = pts; st.map = map;
      const lift = (x, y) => [x, y, map ? x * x + y * y : 0];
      L.setText(st.cap1, map
        ? T(tx`Each point \((x,y)\) lifted to \((x,y,x^2+y^2)\) on a paraboloid. In this space a flat plane separates the classes; the gold curve is where the plane cuts the paraboloid. Larger spheres are support vectors. Drag the gold-ringed point.`, tx`各点 \((x,y)\) を放物面上の \((x,y,x^2+y^2)\) に持ち上げています。この空間では平らな平面がクラスを分け、金色の曲線は平面が放物面を切る線です。大きな球はサポートベクトルです。金色の輪のついた点をドラッグしてください。`)
        : T(tx`Without the lift the points stay in the plane, and the best the machine can do is a vertical wall, a straight line in \((x,y)\). Larger spheres are support vectors, here nearly all of them. Drag the gold-ringed point.`, tx`持ち上げないと点は平面にとどまり、機械にできるのは垂直な壁、つまり \((x,y)\) の中の直線だけです。大きな球はサポートベクトルで、ここではほぼすべてがそうです。金色の輪のついた点をドラッグしてください。`));
      L.setText(st.cap2, T(tx`The same classifier seen in the plane: color is the decision function \(f(x,y)=\mathbf w\cdot\phi(x,y)+b\), the solid ${map ? 'circle' : 'line'} is \(f=0\) and the dashed ones are the margins \(f=\pm1\).`, tx`同じ分類器を平面で見たものです。色は決定関数 \(f(x,y)=\mathbf w\cdot\phi(x,y)+b\)、実線の${map ? '円' : '直線'}は \(f=0\)、破線はマージン \(f=\pm1\) です。`));
      // 2D view
      st.g2.replaceChildren();
      const g = L.fig(st.g2, { x: [-RB2, RB2], y: [-RB2, RB2], equal: true, maxH: 430, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
      g.raster((x, y) => clamp(m.dec(x, y) / 8, -0.45, 0.45), { cmap: "div", res: 4 });
      const drawLevel = (c, o) => {
        const lv = level(m.w, m.b, c, map);
        if (lv.kind === 'circle') { if (Number.isFinite(lv.r)) g.line(L.seq(129, (k) => [lv.cx + lv.r * Math.cos((2 * Math.PI * k) / 128), lv.cy + lv.r * Math.sin((2 * Math.PI * k) / 128)]), o); return; }
        const [a, bb] = lv.n, nn = a * a + bb * bb; if (nn < 1e-12) return;
        const p0 = [(a * lv.c) / nn, (bb * lv.c) / nn], dvec = [-bb / Math.sqrt(nn), a / Math.sqrt(nn)];
        g.line([[p0[0] - 6 * dvec[0], p0[1] - 6 * dvec[1]], [p0[0] + 6 * dvec[0], p0[1] + 6 * dvec[1]]].map((p) => [clamp(p[0], -9, 9), clamp(p[1], -9, 9)]), o);
      };
      drawLevel(0, { c: 'ink', w: 2.4 }); drawLevel(1, { c: 'ink', w: 1.2, dash: '5 4' }); drawLevel(-1, { c: 'ink', w: 1.2, dash: '5 4' });
      pts.forEach((p, i) => { if (i === 0) return; const isSV = m.al[i] > 1e-8; g.dot(p.x, p.y, { c: p.c > 0 ? 'c2' : 'c1', r: isSV ? 5.5 : 4, hollow: false }); if (isSV) g.circle(p.x, p.y, 0.09, { c: 'ink', w: 1.2 }); });
      g.handle(pts[0].x, pts[0].y, { c: 'hl', bounds: [-RB2 + 0.05, RB2 - 0.05, -RB2 + 0.05, RB2 - 0.05], label: T('drag', 'ドラッグ'), onDrag: (x, y) => { st.p0 = [x, y]; ctx.redraw(); } });
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c2', kind: 'dot', label: T(tx`class \(+1\)`, tx`クラス \(+1\)`) }, { c: 'c1', kind: 'dot', label: T(tx`class \(-1\)`, tx`クラス \(-1\)`) }, { c: 'ink', label: T(tx`boundary \(f=0\)`, tx`境界 \(f=0\)`) }, { c: 'ink', dash: true, label: T(tx`margins \(f=\pm1\)`, tx`マージン \(f=\pm1\)`) }]);
      const lv0 = level(m.w, m.b, 0, map);
      ctx.readout([
        { k: T('training accuracy', '訓練データの正解率'), v: `${fmt(100 * m.acc, 3)}%`, tone: m.acc === 1 ? 'good' : 'warn' },
        { k: T('support vectors', 'サポートベクトル'), v: `${m.sv.length} / ${SVN}`, tone: 'key' },
        { k: T(tx`margin width \(2/\|\mathbf w\|\)`, tx`マージンの幅 \(2/\|\mathbf w\|\)`), v: fmt(m.margin, 3) },
        { k: T(tx`penalty \(C\)`, tx`罰則 \(C\)`), v: fmt(C, 3) },
        map && lv0.kind === 'circle' && Number.isFinite(lv0.r) ? { k: T('boundary circle: center, radius', '境界の円：中心、半径'), v: tx`\((${fmt(lv0.cx, 2)},\ ${fmt(lv0.cy, 2)}),\ ${fmt(lv0.r, 3)}\)` } : { k: T(tx`\(\mathbf w\), \(b\)`, tx`\(\mathbf w\)、\(b\)`), v: tx`\((${m.w.map((x) => fmt(x, 2)).join(',\\ ')}),\ ${fmt(m.b, 2)}\)` },
      ], map
        ? T(tx`Only the support vectors carry weight \(\alpha_i>0\); move any other point without crossing a margin and nothing changes. The kernel \(k(\mathbf u,\mathbf v)=\mathbf u\cdot\mathbf v+|\mathbf u|^2|\mathbf v|^2\) computes the lifted dot product without lifting.`, tx`重み \(\alpha_i>0\) をもつのはサポートベクトルだけです。ほかの点は、マージンを越えない限り動かしても何も変わりません。カーネル \(k(\mathbf u,\mathbf v)=\mathbf u\cdot\mathbf v+|\mathbf u|^2|\mathbf v|^2\) は、持ち上げずに持ち上げた先の内積を計算します。`)
        : T('No straight line can put a ring around a disc: the soft margin gives up and pays the penalty on most points.', 'どんな直線も円板のまわりに輪をつくれません。ソフトマージンはあきらめて、ほとんどの点で罰則を払います。'));
      const narrow = (ctx.host.clientWidth || 900) < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: narrow ? 0.85 : 0.9, maxH: 500, camera: [4.6, -5.6, 4.4], target: [0, 0, 0.9], fov: 34,
        label: T('3D view of two classes of points lifted onto a paraboloid and the separating plane. Drag to rotate; drag the gold-ringed point.', '放物面に持ち上げた 2 つのクラスの点と、それを分ける平面の 3D 表示。ドラッグで回転し、金色の輪のついた点をドラッグします。'),
        init(S) {
          st.flat = false; st.S3 = S;
          st.parab = S.surface((u, w) => [u * Math.cos(w), u * Math.sin(w), u * u], { u: [0, 1.85], v: [0, 2 * Math.PI], nu: 40, nv: 72, c: 'muted', opacity: 0.28, rough: 0.5 });
          S.floor({ size: 4.4, n: 8, z: 0 });
          st.plane = S.surface((u, w) => [u, w, 0], { u: [-1.9, 1.9], v: [-1.9, 1.9], nu: 2, nv: 2, c: 'c4', opacity: 0.38 });
          st.curve = S.tube([[0, 0, 0], [0.1, 0, 0]], { r: 0.025, c: 'hl' });
          st.balls = S.points([[0, 0, 0]], { max: SVN, colours: [S.colour('c1')], radii: [0.05] });
          st.h = S.handle([0, 0, 0], { facing: true, c: 'hl', onDrag: (p) => { const x = clamp(p.x, -RB2 + 0.05, RB2 - 0.05), y = clamp(p.y, -RB2 + 0.05, RB2 - 0.05); st.p0 = [x, y]; ctx.redraw(); return lift(x, y); } });
          S.settle(1500);
        },
        update(S) {
          const mm = st.m, P = st.pts, mp = st.map;
          st.parab.visible = !!mp;
          const w = mm.w, b0 = mm.b;
          if (mp && Math.abs(w[2]) > 1e-9) st.plane.update((u, ww) => [u, ww, clamp(-(b0 + w[0] * u + w[1] * ww) / w[2], -0.3, 3.6)]);
          else { const nn = Math.hypot(w[0], w[1]) || 1, a = w[0] / nn, bb = w[1] / nn, c0 = -b0 / nn; st.plane.update((u, ww) => [a * c0 - bb * u * 1.05, bb * c0 + a * u * 1.05, ((ww + 1.9) / 3.8) * 2.4]); }
          const lv = level(w, b0, 0, mp);
          let cp;
          if (lv.kind === 'circle' && Number.isFinite(lv.r)) cp = L.seq(97, (k) => { const x = lv.cx + lv.r * Math.cos((2 * Math.PI * k) / 96), y = lv.cy + lv.r * Math.sin((2 * Math.PI * k) / 96); return [x, y, x * x + y * y]; });
          else if (lv.kind === 'line') { const nn = Math.hypot(...lv.n) || 1, p0 = [(lv.n[0] * lv.c) / nn ** 2, (lv.n[1] * lv.c) / nn ** 2], dv = [-lv.n[1] / nn, lv.n[0] / nn]; cp = L.seq(41, (k) => { const t = -2 + (4 * k) / 40; return [p0[0] + t * dv[0], p0[1] + t * dv[1], 0.01]; }); }
          else cp = [[0, 0, 0], [0.01, 0, 0]];
          st.curve.update(cp);
          st.balls.update(P.map((p) => lift(p.x, p.y)), P.map((p) => S.colour(p.c > 0 ? 'c2' : 'c1')), P.map((p, i) => (mm.al[i] > 1e-8 ? 0.085 : 0.05)));
          st.h.at(lift(P[0].x, P[0].y));
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const q = L.fig(st.v3, { x: [0, 1.9], y: [-0.3, 3.6], aspect: 0.8, maxH: 360, xlabel: tx`\(r=\sqrt{x^2+y^2}\)`, ylabel: tx`\(z=r^2\)` });
          q.line(L.sample(0, 1.9, 80, (r) => [r, r * r]), { c: 'muted', w: 1.5 });
          st.pts.forEach((p) => { const r = Math.hypot(p.x, p.y); q.dot(r, map ? r * r : 0, { c: p.c > 0 ? 'c2' : 'c1', r: 4 }); });
        },
      });
    },
  };
})();
