'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ---------------- */
  // heat equation u_t = u_xx on [0, 1], u = 0 at both ends, NX intervals, box initial data on [0.3, 0.7]
  const NX = 20, DX = 1 / NX;
  const heatInit = () => Array.from({ length: NX + 1 }, (_, j) => { const x = j * DX; return Math.abs(x - 0.3) < 1e-9 || Math.abs(x - 0.7) < 1e-9 ? 0.5 : x > 0.3 && x < 0.7 ? 1 : 0; });
  function thomas(a, b, c, d) {   // solve tridiagonal: a_i x_{i-1} + b_i x_i + c_i x_{i+1} = d_i
    const n = d.length, cp = new Array(n), dp = new Array(n), x = new Array(n);
    cp[0] = c[0] / b[0]; dp[0] = d[0] / b[0];
    for (let i = 1; i < n; i++) { const m = b[i] - a[i] * cp[i - 1]; cp[i] = c[i] / m; dp[i] = (d[i] - a[i] * dp[i - 1]) / m; }
    x[n - 1] = dp[n - 1]; for (let i = n - 2; i >= 0; i--) x[i] = dp[i] - cp[i] * x[i + 1];
    return x;
  }
  // one step of scheme s (0 explicit, 1 backward Euler, 2 Crank-Nicolson) with ratio r
  function heatStep(u, r, s) {
    const n = u.length - 2, out = u.slice();
    if (s === 0) { for (let j = 1; j <= n; j++) out[j] = u[j] + r * (u[j + 1] - 2 * u[j] + u[j - 1]); return out; }
    const th = s === 1 ? 1 : 0.5, a = [], b = [], c = [], d = [];
    for (let j = 1; j <= n; j++) {
      a.push(-th * r); b.push(1 + 2 * th * r); c.push(-th * r);
      d.push(u[j] + (1 - th) * r * (u[j + 1] - 2 * u[j] + u[j - 1]));
    }
    a[0] = 0; c[n - 1] = 0;
    const x = thomas(a, b, c, d); for (let j = 1; j <= n; j++) out[j] = x[j - 1];
    return out;
  }
  function heatRun(r, s, T) {
    const dt = r * DX * DX, steps = Math.max(1, Math.round(T / dt)), U = [heatInit()];
    for (let k = 0; k < steps; k++) U.push(heatStep(U[k], r, s));
    return { U, dt, steps, t: steps * dt };
  }
  const heatG = (s, r, th) => { const q = Math.sin(th / 2) ** 2; return s === 0 ? 1 - 4 * r * q : s === 1 ? 1 / (1 + 4 * r * q) : (1 - 2 * r * q) / (1 + 2 * r * q); };
  const heatGexact = (r, th) => Math.exp(-r * th * th);
  const heatRfromG = (s, G) => (s === 0 ? (1 - G) / 4 : s === 1 ? (1 / Math.max(G, 1e-3) - 1) / 4 : (1 - G) / (2 * (1 + Math.max(G, -0.999))));
  function heatExact(x, t, K = 400) {   // Fourier series of the box on [0.3, 0.7]
    let s = 0;
    for (let k = 1; k <= K; k++) { const bk = (2 / (k * PI)) * (Math.cos(0.3 * k * PI) - Math.cos(0.7 * k * PI)); if (bk) s += bk * Math.exp(-k * k * PI * PI * t) * Math.sin(k * PI * x); }
    return s;
  }

  // advection u_t + u_x = 0 on the periodic unit interval, NA cells
  const NA = 80, DA = 1 / NA;
  const advShape = (shape, x) => { const y = ((x % 1) + 1) % 1; return shape === 0 ? Math.exp(-((y - 0.3) ** 2) / (2 * 0.05 * 0.05)) : (y >= 0.2 && y < 0.4 ? 1 : 0); };
  const advInit = (shape) => Array.from({ length: NA }, (_, j) => advShape(shape, (j + 0.5) * DA));
  function advStep(u, nu, s) {
    const n = u.length, out = new Array(n), P = (j) => u[(j + n) % n];
    for (let j = 0; j < n; j++) {
      const um = P(j - 1), u0 = u[j], up = P(j + 1);
      out[j] = s === 0 ? u0 - nu * (u0 - um) : s === 1 ? 0.5 * (up + um) - 0.5 * nu * (up - um) : u0 - 0.5 * nu * (up - um) + 0.5 * nu * nu * (up - 2 * u0 + um);
    }
    return out;
  }
  function advRun(nu, s, shape) {
    const steps = Math.max(1, Math.round(1 / (nu * DA))), U = [advInit(shape)];
    for (let k = 0; k < steps; k++) { const nx = advStep(U[k], nu, s); if (nx.some((z) => !Number.isFinite(z) || Math.abs(z) > 1e12)) { U.push(nx.map((z) => (Number.isFinite(z) ? clamp(z, -1e12, 1e12) : 0))); break; } U.push(nx); }
    return { U, steps, dt: nu * DA };
  }
  function advG(s, nu, th) {   // complex amplification factor [re, im]
    if (s === 0) return [1 - nu + nu * Math.cos(th), -nu * Math.sin(th)];
    if (s === 1) return [Math.cos(th), -nu * Math.sin(th)];
    return [1 - nu * nu * (1 - Math.cos(th)), -nu * Math.sin(th)];
  }
  const advAbsG = (s, nu, th) => Math.hypot(...advG(s, nu, th));
  const advPhase = (s, nu, th) => { const g = advG(s, nu, th); return -Math.atan2(g[1], g[0]) / (nu * th); };

  // P1 finite elements for -Lap u = f on the unit square, u = 0 on the boundary, n x n squares split by the (i,j)-(i+1,j+1) diagonal
  function femMesh(n) {
    const id = (i, j) => (i > 0 && i < n && j > 0 && j < n ? (j - 1) * (n - 1) + (i - 1) : -1), tris = [];
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { tris.push([[i, j], [i + 1, j], [i + 1, j + 1]]); tris.push([[i, j], [i + 1, j + 1], [i, j + 1]]); }
    return { n, h: 1 / n, id, tris, N: (n - 1) * (n - 1) };
  }
  function femAssemble(mesh, f, sub = 6) {
    const { n, h, id, tris, N } = mesh, K = Array.from({ length: N }, () => new Map()), F = new Float64Array(N);
    for (const t of tris) {
      const P = t.map(([i, j]) => [i * h, j * h]), ids = t.map(([i, j]) => id(i, j));
      const b = [P[1][1] - P[2][1], P[2][1] - P[0][1], P[0][1] - P[1][1]], c = [P[2][0] - P[1][0], P[0][0] - P[2][0], P[1][0] - P[0][0]];
      const A = 0.5 * Math.abs(b[0] * c[1] - b[1] * c[0]);
      for (let a = 0; a < 3; a++) { if (ids[a] < 0) continue; for (let e = 0; e < 3; e++) { if (ids[e] < 0) continue; const k = (b[a] * b[e] + c[a] * c[e]) / (4 * A); K[ids[a]].set(ids[e], (K[ids[a]].get(ids[e]) || 0) + k); } }
      // load: barycentric sub-triangle centroid rule (sub^2 points)
      for (let p = 0; p < sub; p++) for (let q = 0; q < sub - p; q++) {
        for (const up of [0, 1]) {
          if (up && p + q > sub - 2) continue;
          const l1 = up ? (p + 2 / 3) / sub : (p + 1 / 3) / sub, l2 = up ? (q + 2 / 3) / sub : (q + 1 / 3) / sub, l0 = 1 - l1 - l2, L3 = [l0, l1, l2];
          const x = l0 * P[0][0] + l1 * P[1][0] + l2 * P[2][0], y = l0 * P[0][1] + l1 * P[1][1] + l2 * P[2][1], fv = f(x, y), w = A / (sub * sub);
          for (let a = 0; a < 3; a++) if (ids[a] >= 0) F[ids[a]] += w * fv * L3[a];
        }
      }
    }
    return { K, F };
  }
  function cgSparse(K, F, tol = 1e-12, kmax = 4000) {
    const N = F.length, x = new Float64Array(N), r = Float64Array.from(F), p = Float64Array.from(F), Ap = new Float64Array(N);
    let rr = r.reduce((s, v) => s + v * v, 0); const r0 = Math.sqrt(rr) || 1; let k = 0;
    for (; k < kmax && Math.sqrt(rr) > tol * r0; k++) {
      for (let i = 0; i < N; i++) { let s = 0; for (const [j, v] of K[i]) s += v * p[j]; Ap[i] = s; }
      let pAp = 0; for (let i = 0; i < N; i++) pAp += p[i] * Ap[i];
      const a = rr / pAp; let rr2 = 0;
      for (let i = 0; i < N; i++) { x[i] += a * p[i]; r[i] -= a * Ap[i]; rr2 += r[i] * r[i]; }
      const be = rr2 / rr; for (let i = 0; i < N; i++) p[i] = r[i] + be * p[i]; rr = rr2;
    }
    return { x, iters: k };
  }
  const PATCH_S = 0.06;
  const femLoad = (load, lx, ly) => (load === 1 ? () => 1 : (x, y) => Math.exp(-((x - lx) ** 2 + (y - ly) ** 2) / (2 * PATCH_S * PATCH_S)) / (2 * PI * PATCH_S * PATCH_S));
  function femSolve(n, load, lx, ly) {
    const mesh = femMesh(n), { K, F } = femAssemble(mesh, femLoad(load, lx, ly)), sol = cgSparse(K, F);
    const U = (i, j) => { const k = mesh.id(i, j); return k < 0 ? 0 : sol.x[k]; };
    return { mesh, K, F, U, iters: sol.iters, nnz: K.reduce((s, row) => s + [...row.values()].filter((v) => Math.abs(v) > 1e-12).length, 0) };
  }
  const UNIFORM_CENTER = 0.0736713512667;   // -Lap u = 1 on the unit square: u(1/2, 1/2) from the double sine series
  function seriesCenter(M = 401) { let s = 0; for (let m = 1; m <= M; m += 2) for (let k = 1; k <= M; k += 2) s += (16 / (PI ** 4 * m * k * (m * m + k * k))) * Math.sin((m * PI) / 2) * Math.sin((k * PI) / 2); return s; }
  let convCache = null;
  function convergence() {
    if (convCache) return convCache;
    convCache = [2, 4, 8, 16, 32].map((n) => { const s = femSolve(n, 1, 0.5, 0.5); return { n, h: 1 / n, u: s.U(n / 2, n / 2), err: Math.abs(s.U(n / 2, n / 2) - UNIFORM_CENTER) }; });
    return convCache;
  }
  const M = { NX, DX, heatInit, thomas, heatStep, heatRun, heatG, heatGexact, heatRfromG, heatExact, NA, DA, advShape, advInit, advStep, advRun, advG, advAbsG, advPhase, femMesh, femAssemble, cgSparse, femSolve, femLoad, UNIFORM_CENTER, seriesCenter, convergence };
  (window.LabModels = window.LabModels || {})['numerical-pdes'] = M;

  /* ================= 1. heat equation schemes ================= */
  const SCH = [['explicit', '陽解法'], ['backward Euler', '後退オイラー法'], ['Crank–Nicolson', 'クランク・ニコルソン法']], SC = ['c2', 'c1', 'c3'];
  D['npde-heat'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const s = Math.round(v.scheme), r = v.r, run = heatRun(r, s, v.T), Gpi = heatG(s, r, PI);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1);
      const f = L.fig(c1, { x: [0, 1], y: [-0.45, 1.25], aspect: 0.72, maxH: 380, xlabel: tx`\(x\)`, ylabel: tx`\(u\)` });
      const xs = run.U[0].map((_, j) => j * DX);
      f.line(xs.map((x, j) => [x, run.U[0][j]]), { c: 'muted', w: 1.2, dash: '3 3', layer: 'under' });
      const drawAt = (k) => {
        f.clear('over');
        const t = k * run.dt, u = run.U[k];
        f.line(L.sample(0, 1, 240, (x) => [x, heatExact(x, Math.max(t, 1e-6))]), { c: 'c4', w: 2, layer: 'over' });
        const pts = xs.map((x, j) => [x, clamp(u[j], -0.43, 1.23)]);
        f.line(pts, { c: SC[s], w: 2.4, layer: 'over' });
        pts.forEach((p, j) => f.dot(p[0], p[1], { c: SC[s], r: Math.abs(u[j]) > 1.23 || u[j] < -0.43 ? 4.5 : 3, hollow: Math.abs(u[j]) > 1.23 || u[j] < -0.43, layer: 'over' }));
        L.setText(cap1, T(tx`The temperature at \(t=${fmt(t, 4)}\) after ${k} of ${run.steps} steps of the ${SCH[s][0]} scheme (dots), against the exact solution of the heat equation (violet); dashed, the initial box. Hollow dots are off the scale.`, tx`${SCH[s][1]}で ${run.steps} ステップ中 ${k} ステップ進めた \(t=${fmt(t, 4)}\) での温度（点）と、熱方程式の厳密解（紫）です。破線は初期の箱形で、白抜きの点は目盛りの外にあります。`));
      };
      L.h('p', 'lab-cap', c2, T(tx`Amplification factor per step \(G(\theta)\) for each Fourier mode \(\theta=k\Delta x\): the chosen scheme bold, the others faint, the exact factor \(e^{-r\theta^2}\) dashed. Stability needs the curve inside the shaded band \(|G|\le1\). Drag the gold point at \(\theta=\pi\) to set \(r\).`, tx`各フーリエモード \(\theta=k\Delta x\) の 1 ステップあたりの増幅因子 \(G(\theta)\) です。選んだスキームを太く、他を淡く描き、厳密な因子 \(e^{-r\theta^2}\) を破線で示しています。安定であるには曲線が塗った帯 \(|G|\le1\) の中になければなりません。\(\theta=\pi\) の金色の点をドラッグして \(r\) を決めてください。`));
      const g = L.fig(c2, { x: [0, PI], y: [-1.6, 1.15], aspect: 0.72, maxH: 380, xlabel: tx`\(\theta=k\Delta x\)`, ylabel: tx`\(G(\theta)\)`, piX: true });
      g.rect(0, -1, PI, 2, { c: 'c3', fill: 'c3', fo: 0.08, nostroke: true, layer: 'under' });
      g.hline(-1, { c: 'muted', w: 1, dash: '2 4' }); g.hline(1, { c: 'muted', w: 1, dash: '2 4' });
      g.line(L.sample(0, PI, 120, (th) => [th, heatGexact(r, th)]), { c: 'c4', w: 1.8, dash: '6 4' });
      [0, 1, 2].forEach((q) => { if (q !== s) g.line(L.sample(0, PI, 120, (th) => [th, clamp(heatG(q, r, th), -1.7, 1.2)]), { c: SC[q], w: 1.2, op: 0.35 }); });
      g.line(L.sample(0, PI, 160, (th) => [th, clamp(heatG(s, r, th), -1.7, 1.2)]), { c: SC[s], w: 2.8 });
      g.handle(PI, clamp(Gpi, -1.55, 1.1), { c: 'hl', axis: 'y', bounds: [PI, PI, -1.55, s === 1 ? 0.95 : 0.9], label: tx`\(G(\pi)\)`, onDrag: (x, y) => ctx.set('r', clamp(Math.round(heatRfromG(s, y) * 100) / 100, 0.1, 3)) });
      drawAt(run.steps);
      ctx.state.anim = L.animator(ctx.host, (dt, t, lb) => {
        const k = Math.min(run.steps, Math.floor(t * Math.max(8, run.steps / 4)));
        drawAt(k); lb.textContent = T(`step ${k}`, `ステップ ${k}`);
        return k < run.steps;
      }, { autoplay: false, once: true, initialT: 1e6, playLabel: T('Play: run the steps', '再生：ステップを進める') });
      L.legend(ctx.host, [{ c: SC[s], label: T(`${SCH[s][0]} scheme`, SCH[s][1]) }, { c: 'c4', label: T('exact solution; exact factor (dashed)', '厳密解、厳密な因子（破線）') }, { c: 'c3', kind: 'fill', label: tx`\(|G|\le1\)` }]);
      const uEnd = run.U[run.steps], err = Math.max(...uEnd.map((u, j) => Math.abs(u - heatExact(j * DX, run.t))));
      const unstable = Math.abs(Gpi) > 1 + 1e-12;
      ctx.readout([
        { k: tx`\(r=\Delta t/\Delta x^2\)`, v: tx`\(${fmt(r, 3)}\)`, tone: 'key' },
        { k: T(tx`time step \(\Delta t\), steps to \(t=${fmt(v.T, 3)}\)`, tx`時間刻み \(\Delta t\)、\(t=${fmt(v.T, 3)}\) までのステップ数`), v: tx`\(${fmt(run.dt, 6)},\ ${run.steps}\)` },
        { k: T(tx`sawtooth factor \(G(\pi)\)`, tx`のこぎり波の因子 \(G(\pi)\)`), v: tx`\(${fmt(Gpi, 4)}\)`, tone: unstable ? 'warn' : 'good' },
        { k: T('max error at the end', '最後の時刻での最大誤差'), v: tx`\(${fmt(err, 3)}\)`, tone: err > 0.1 ? 'warn' : undefined },
      ], unstable
        ? T(tx`Unstable: \(|G(\pi)|=${fmt(Math.abs(Gpi), 3)}>1\), so the sawtooth component grows by that factor every step, about \(${fmt(Math.abs(Gpi) ** run.steps, 2)}\) times over the run.`, tx`不安定です。\(|G(\pi)|=${fmt(Math.abs(Gpi), 3)}>1\) なので、のこぎり波の成分は毎ステップこの倍率で増え、全体でおよそ \(${fmt(Math.abs(Gpi) ** run.steps, 2)}\) 倍になります。`)
        : s === 2 && Gpi < -0.5
          ? T(tx`Stable, but \(G(\pi)=${fmt(Gpi, 3)}\) is close to \(-1\): the sawtooth flips sign each step and fades only slowly, the known weakness of Crank–Nicolson at large \(r\).`, tx`安定ですが \(G(\pi)=${fmt(Gpi, 3)}\) が \(-1\) に近いので、のこぎり波は毎ステップ符号を変えながらゆっくりとしか消えません。大きな \(r\) でのクランク・ニコルソン法の弱点として知られています。`)
          : T(tx`Stable: every mode has \(|G|\le1\). The remaining error comes from the truncation of the scheme, not from growth.`, tx`安定です。すべてのモードで \(|G|\le1\) です。残る誤差はスキームの打ち切りによるもので、増大によるものではありません。`));
    },
  };

  /* ================= 2. advection and the CFL condition ================= */
  const ASC = [['upwind', '風上差分'], ['Lax–Friedrichs', 'ラックス・フリードリッヒス法'], ['Lax–Wendroff', 'ラックス・ヴェンドロフ法']];
  D['npde-cfl'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const s = Math.round(v.scheme), shape = Math.round(v.shape), nu = v.nu, run = advRun(nu, s, shape), nSt = run.U.length - 1;
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1);
      const f = L.fig(c1, { x: [0, 1], y: [-0.45, 1.45], aspect: 0.72, maxH: 380, xlabel: tx`\(x\)`, ylabel: tx`\(u\)` });
      const xs = run.U[0].map((_, j) => (j + 0.5) * DA);
      const drawAt = (k) => {
        f.clear('over');
        const t = k * run.dt, u = run.U[k];
        f.line(L.sample(0, 1, 400, (x) => [x, advShape(shape, x - t)]), { c: 'c4', w: 1.8, dash: '6 4', layer: 'over' });
        f.line(xs.map((x, j) => [x, clamp(u[j], -0.43, 1.43)]), { c: 'c2', w: 2.4, layer: 'over' });
        L.setText(cap1, T(tx`The ${ASC[s][0]} scheme (orange) after ${k} of ${run.steps} steps, \(t=${fmt(t, 3)}\), on 80 periodic cells, against the exact profile moved a distance \(t\) (violet, dashed).`, tx`${ASC[s][1]}（オレンジ）で ${run.steps} ステップ中 ${k} ステップ、\(t=${fmt(t, 3)}\) まで 80 個の周期的なセル上で運んだものと、距離 \(t\) だけ動かした厳密な形（紫の破線）です。`));
      };
      L.h('p', 'lab-cap', c2, T(tx`For each Fourier mode \(\theta=k\Delta x\): the amplitude kept per step \(|G|\) (blue) and the numerical phase speed divided by the true one (teal). Exact transport has both equal to 1 for every \(\theta\).`, tx`各フーリエモード \(\theta=k\Delta x\) について、1 ステップで残る振幅 \(|G|\)（青）と、数値的な位相速度を真の位相速度で割ったもの（青緑）です。厳密な輸送ではどの \(\theta\) でもどちらも 1 です。`));
      const g = L.fig(c2, { x: [0, PI], y: [0, 1.6], aspect: 0.72, maxH: 380, xlabel: tx`\(\theta=k\Delta x\)`, ylabel: T('ratio', '比'), piX: true });
      g.hline(1, { c: 'muted', w: 1.2, dash: '3 4' });
      g.line(L.sample(0.01, PI, 160, (th) => [th, clamp(advAbsG(s, nu, th), 0, 1.6)]), { c: 'c1', w: 2.6 });
      g.line(L.sample(0.02, PI - 0.02, 160, (th) => [th, clamp(advPhase(s, nu, th), 0, 1.6)]), { c: 'c3', w: 2.2 });
      g.vline((2 * PI) / 20, { c: 'muted', w: 1, dash: '2 4' });
      g.text((2 * PI) / 20, 0.12, T('20 points per wavelength', '1 波長 20 点'), { small: true, anchor: 'start', dx: 4, c: 'muted', layer: 'main' });
      drawAt(nSt);
      ctx.state.anim = L.animator(ctx.host, (dt, t, lb) => {
        const k = Math.min(nSt, Math.floor((t / 4) * nSt));
        drawAt(k); lb.textContent = T(`step ${k}`, `ステップ ${k}`);
        return k < nSt;
      }, { autoplay: false, once: true, initialT: 1e6, playLabel: T('Play: one period', '再生：1 周期') });
      L.legend(ctx.host, [{ c: 'c2', label: T('numerical solution', '数値解') }, { c: 'c4', dash: true, label: T('exact solution', '厳密解') }, { c: 'c1', label: tx`\(|G(\theta)|\)` }, { c: 'c3', label: T('phase speed ratio', '位相速度の比') }]);
      const th20 = (2 * PI) / 20, g20 = advAbsG(s, nu, th20), uEnd = run.U[nSt], peak = Math.max(...uEnd), maxG = Math.max(...L.sample(0.01, PI, 200, (th) => advAbsG(s, nu, th)).map((q) => q[1]));
      const blown = maxG > 1 + 1e-9;
      ctx.readout([
        { k: tx`\(\nu=a\Delta t/\Delta x\)`, v: tx`\(${fmt(nu, 3)}\)`, tone: nu > 1 ? 'warn' : 'key' },
        { k: T(tx`\(|G|\) at 20 points per wavelength`, tx`1 波長 20 点での \(|G|\)`), v: tx`\(${fmt(g20, 5)}\)` },
        { k: T('that wave, kept after one trip round the domain', 'その波が領域を 1 周した後に残る割合'), v: tx`\(${fmt(Math.min(1e9, g20 ** run.steps), 3)}\)` },
        { k: T('peak height at the end (exact 1)', '最後のピークの高さ（厳密には 1）'), v: tx`\(${fmt(peak, 3)}\)`, tone: blown ? 'warn' : undefined },
        { k: T(tx`largest \(|G|\)`, tx`最大の \(|G|\)`), v: tx`\(${fmt(maxG, 4)}\)`, tone: blown ? 'warn' : 'good' },
      ], blown
        ? T(tx`\(\nu>1\) violates the CFL condition: the scheme cannot see the point the information comes from, some modes have \(|G|>1\), and the solution blows up.`, tx`\(\nu>1\) は CFL 条件を破っています。スキームは情報がやって来る点を見ることができず、一部のモードで \(|G|>1\) となって解は爆発します。`)
        : s === 2
          ? T(tx`Lax–Wendroff keeps the amplitude well, but short waves lag (phase ratio below 1), and behind a steep edge they appear as wiggles.`, tx`ラックス・ヴェンドロフ法は振幅をよく保ちますが、短い波が遅れ（位相速度の比が 1 未満）、急な縁の後ろに振動として現れます。`)
          : T(tx`A first-order scheme: \(|G|<1\) for every short wave, so the profile is smeared out, as if the equation had a diffusion term.`, tx`1 次のスキームです。短い波ではすべて \(|G|<1\) なので、方程式に拡散項があるかのように形がぼやけます。`));
    },
  };

  /* ================= 3. finite elements (3D) ================= */
  const SCALE = 3, H3 = 1.0, X3 = (x) => SCALE * (x - 0.5);
  const MEMBRANE = '#e4d6b8', FRAME = '#c7ccd2';
  D['npde-fem'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
      const n = Math.round(v.n / 2) * 2, load = Math.round(v.load), lx = v.lx, ly = v.ly;
      const sol = femSolve(n, load, lx, ly), mesh = sol.mesh;
      let umax = 0; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) umax = Math.max(umax, sol.U(i, j));
      const ni = clamp(Math.round(lx * n), 1, n - 1), nj = clamp(Math.round(ly * n), 1, n - 1);
      st.cur = { n, load, lx, ly, sol, umax, ni, nj };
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
      L.setText(st.cap1, T(tx`A membrane on a square frame, \(${n}\times${n}\) squares each cut into two triangles, deflected by ${load === 1 ? 'a uniform pressure' : 'a load spread over a small patch under the gold point'}. The surface is the finite element solution \(u_h\), linear on every triangle (deflection exaggerated). In gold, above the frame: the hat function \(\varphi_i\) of the node nearest the load. ${load === 1 ? '' : 'Drag the gold point.'}`, tx`正方形の枠に張った膜で、\(${n}\times${n}\) の正方形をそれぞれ 2 つの三角形に分けています。${load === 1 ? '一様な圧力' : '金色の点の下の小さな範囲に広げた荷重'}によってたわみます。曲面は各三角形上で 1 次式になる有限要素解 \(u_h\) です（たわみは誇張しています）。枠の上の金色は、荷重に最も近い節点のハット関数 \(\varphi_i\) です。${load === 1 ? '' : '金色の点をドラッグしてください。'}`));
      L.setText(st.cap2, T(tx`Convergence for a uniform load: error of the center deflection against the mesh size \(h\), on logarithmic axes, with a slope-2 guide (dashed). The gold dot is the current mesh.`, tx`一様な荷重での収束です。中心のたわみの誤差をメッシュの大きさ \(h\) に対して両対数で描き、傾き 2 の目安（破線）を添えています。金色の点が現在のメッシュです。`));
      L.setText(st.cap3, T(tx`The row of \(K\) for that node, assembled from its six triangles: the coefficient \(K_{ij}\) is written at each neighbor \(j\).`, tx`その節点に対する \(K\) の行で、まわりの 6 つの三角形から組み立てたものです。各隣接節点 \(j\) に係数 \(K_{ij}\) を書いています。`));
      const draw2D = () => {
        st.g2.replaceChildren(); st.g3.replaceChildren();
        const conv = convergence();
        const g = L.fig(st.g2, { x: [-1.65, -0.15], y: [-5.4, -1.4], aspect: 0.62, maxH: 260, xlabel: tx`\(\log_{10}h\)`, ylabel: T(tx`\(\log_{10}\) error`, tx`誤差の \(\log_{10}\)`) });
        const p0 = conv[0];
        g.line(L.sample(-1.6, -0.25, 2, (x) => [x, Math.log10(p0.err) + 2 * (x - Math.log10(p0.h)) - 0.2]), { c: 'muted', w: 1.2, dash: '5 4' });
        g.line(conv.map((c) => [Math.log10(c.h), Math.log10(c.err)]), { c: 'c1', w: 2.2 });
        conv.forEach((c) => g.dot(Math.log10(c.h), Math.log10(c.err), { c: 'c1', r: 3.5 }));
        if (load === 1) { const e = Math.abs(sol.U(n / 2, n / 2) - UNIFORM_CENTER); if (e > 0) g.dot(Math.log10(1 / n), Math.log10(e), { c: 'hl', r: 6 }); }
        // stencil of the row
        const s3 = L.fig(st.g3, { x: [-1.7, 1.7], y: [-1.45, 1.45], equal: true, axes: false, grid: false, maxH: 210 });
        const nb = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]];
        for (const [a, b] of [[[-1, -1], [1, -1]], [[-1, 0], [1, 0]], [[-1, 1], [1, 1]], [[-1, -1], [-1, 1]], [[0, -1], [0, 1]], [[1, -1], [1, 1]], [[-1, -1], [1, 1]], [[-1, 0], [0, 1]], [[0, -1], [1, 0]]]) s3.seg(a, b, { c: 'muted', w: 1 });
        const row = sol.K[mesh.id(ni, nj)];
        for (const [di, dj] of nb) {
          const k = mesh.id(ni + di, nj + dj), val = k >= 0 ? row.get(k) || 0 : null;
          const isC = !di && !dj;
          s3.dot(di, dj, { c: isC ? 'hl' : val ? 'c1' : 'muted', r: isC ? 7 : 5 });
          s3.text(di, dj, val === null ? T('boundary', '境界') : fmt(val, 3), { small: true, anchor: 'start', dx: 8, dy: -6, c: val === null ? 'muted' : 'ink', layer: 'main' });
        }
      };
      draw2D();
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', label: T('finite element error', '有限要素の誤差') }, { c: 'muted', dash: true, label: T('slope 2', '傾き 2') }, { c: 'hl', kind: 'dot', label: T('load, the chosen node and its hat function', '荷重、選んだ節点とそのハット関数') }]);
      const cu = sol.U(n / 2, n / 2);
      ctx.readout([
        { k: T(tx`unknowns, nonzeros of \(K\)`, tx`未知数、\(K\) の 0 でない成分`), v: tx`\(${mesh.N},\ ${sol.nnz}\)`, tone: 'key' },
        { k: T('conjugate gradient iterations', '共役勾配法の反復回数'), v: String(sol.iters) },
        { k: T(tx`center deflection \(u_h(\tfrac12,\tfrac12)\)`, tx`中心のたわみ \(u_h(\tfrac12,\tfrac12)\)`), v: tx`\(${fmt(cu, 5)}\)` },
        load === 1 ? { k: T('exact center deflection, error', '厳密な中心のたわみ、誤差'), v: tx`\(${fmt(UNIFORM_CENTER, 5)},\ ${fmt(Math.abs(cu - UNIFORM_CENTER), 2)}\)`, tone: 'good' } : { k: T('largest deflection', '最大のたわみ'), v: tx`\(${fmt(umax, 4)}\)` },
      ], T(tx`Each row of \(K\) has at most 5 nonzeros here, so storage grows like the number of unknowns, \((n-1)^2=${mesh.N}\), not its square.`, tx`ここでは \(K\) の各行の 0 でない成分は高々 5 個なので、記憶量は未知数の個数 \((n-1)^2=${mesh.N}\) に比例し、その 2 乗には比例しません。`));

      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.95 : 0.85, maxH: 500, camera: [3.4, -4.6, 3.4], target: [0, 0, 0.2], fov: 34,
        label: T('A membrane on a square frame solved by finite elements, with one hat function. Drag to rotate; drag the gold point to move the load.', '有限要素法で解いた正方形の枠の膜と、1 つのハット関数。ドラッグで回転でき、金色の点をドラッグすると荷重が動きます。'),
        init(S) {
          st.flat = false; st.S3 = S; const TH = S.THREE;
          st.mat = S.mat(MEMBRANE, { rough: 0.62, coat: 0.1 }); st.mat.flatShading = true; st.mat.side = TH.DoubleSide;
          st.mem = new TH.Mesh(new TH.BufferGeometry(), st.mat); st.mem.castShadow = true; st.mem.receiveShadow = true; S.add(st.mem);
          st.edges = S.lines([], { c: 'ink', opacity: 0.35 });
          st.hatMat = S.mat('hl', { opacity: 0.55, rough: 0.3 }); st.hatMat.transparent = true; st.hatMat.flatShading = true; st.hatMat.side = TH.DoubleSide;
          st.hat = new TH.Mesh(new TH.BufferGeometry(), st.hatMat); st.hat.castShadow = false; S.add(st.hat);
          st.hatEdges = S.lines([], { c: 'hl', opacity: 0.9 });
          const a = SCALE / 2 + 0.05;
          const cn = [[-a, -a, 0], [a, -a, 0], [a, a, 0], [-a, a, 0]];
          st.frameT = cn.map((p0, k) => S.tube([p0, cn[(k + 1) % 4]], { c: FRAME, r: 0.05, metal: 0.9, rough: 0.25 }));
          cn.forEach((p0) => S.sphere(p0, 0.05, { c: FRAME, metal: 0.9, rough: 0.25 }));
          st.arrow = S.arrow([0, 0, 1.5], [0, 0, -0.6], { c: 'c2', r: 0.03 });
          st.press = Array.from({ length: 9 }, (_, k) => S.arrow([X3(0.2 + 0.3 * (k % 3)), X3(0.2 + 0.3 * Math.floor(k / 3)), 1.3], [0, 0, -0.45], { c: 'c2', r: 0.02 }));
          st.h = S.handle([0, 0, 1.5], { c: 'hl', r: 0.08, plane: [[0, 0, 1], [0, 0, 1.5]], label: T('load', '荷重'), onDrag: (p) => {
            const x = clamp(Math.round((p.x / SCALE + 0.5) * 100) / 100, 0.1, 0.9), y = clamp(Math.round((p.y / SCALE + 0.5) * 100) / 100, 0.1, 0.9);
            st.ctx.set('lx', x, true); st.ctx.set('ly', y);
            return [X3(x), X3(y), 1.5];
          } });
        },
        update(S) {
          const c = st.cur, m = c.sol.mesh, h = m.h, sc = c.umax > 0 ? H3 / c.umax : 1, TH = S.THREE;
          const P = (i, j) => [X3(i * h), X3(j * h), -sc * c.sol.U(i, j)];
          const pos = [], seg = [];
          for (const t of m.tris) { for (const [i, j] of t) pos.push(...P(i, j)); }
          for (let j = 0; j <= m.n; j++) for (let i = 0; i <= m.n; i++) {
            if (i < m.n) seg.push([P(i, j), P(i + 1, j)]);
            if (j < m.n) seg.push([P(i, j), P(i, j + 1)]);
            if (i < m.n && j < m.n) seg.push([P(i, j), P(i + 1, j + 1)]);
          }
          const geo = new TH.BufferGeometry(); geo.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals();
          st.mem.geometry.dispose(); st.mem.geometry = geo;
          st.edges.update(seg);
          // hat function of node (ni, nj), drawn above the frame
          const z0 = 0.06, zt = 0.75, nb = [[1, 0], [1, 1], [0, 1], [-1, 0], [-1, -1], [0, -1]], Q = (i, j, z) => [X3(i * h), X3(j * h), z];
          const hp = [], he = [];
          for (let k = 0; k < 6; k++) {
            const a = nb[k], b = nb[(k + 1) % 6];
            hp.push(...Q(c.ni, c.nj, zt), ...Q(c.ni + a[0], c.nj + a[1], z0), ...Q(c.ni + b[0], c.nj + b[1], z0));
            he.push([Q(c.ni, c.nj, zt), Q(c.ni + a[0], c.nj + a[1], z0)], [Q(c.ni + a[0], c.nj + a[1], z0), Q(c.ni + b[0], c.nj + b[1], z0)]);
          }
          const hg = new TH.BufferGeometry(); hg.setAttribute('position', new TH.Float32BufferAttribute(hp, 3)); hg.computeVertexNormals();
          st.hat.geometry.dispose(); st.hat.geometry = hg; st.hatEdges.update(he);
          const patch = c.load === 0;
          st.arrow.visible = patch; st.press.forEach((a) => { a.visible = !patch; });
          if (patch) st.arrow.set([X3(c.lx), X3(c.ly), 1.45], [0, 0, -0.55]);
          st.h.enable(patch); if (patch) st.h.at([X3(c.lx), X3(c.ly), 1.5]);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const c = st.cur, m = c.sol.mesh, f = L.fig(st.v3, { x: [0, 1], y: [0, 1], equal: true, maxH: 420, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
          f.raster((x, y) => { const i = Math.min(m.n - 1, Math.floor(x * m.n)), j = Math.min(m.n - 1, Math.floor(y * m.n)), s = x * m.n - i, t = y * m.n - j;
            const u = s >= t ? (1 - s) * c.sol.U(i, j) + (s - t) * c.sol.U(i + 1, j) + t * c.sol.U(i + 1, j + 1) : (1 - t) * c.sol.U(i, j) + (t - s) * c.sol.U(i, j + 1) + s * c.sol.U(i + 1, j + 1);
            return c.umax > 0 ? u / c.umax : 0; }, { cmap: 'seq', res: 4 });
          for (let k = 0; k <= m.n; k++) { f.seg([k * m.h, 0], [k * m.h, 1], { c: 'ink', w: 0.6, op: 0.4 }); f.seg([0, k * m.h], [1, k * m.h], { c: 'ink', w: 0.6, op: 0.4 }); }
          if (c.load === 0) f.dot(c.lx, c.ly, { c: 'hl', r: 6 });
          L.setText(st.cap1, T('The finite element deflection seen from above, shaded by depth, on the triangulated square.', '三角形分割した正方形の上の有限要素のたわみを上から見て、深さで色分けしたものです。'));
        },
      });
    },
  };
})();
