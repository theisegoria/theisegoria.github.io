'use strict';
(() => {
  const L = window.Lab, T = L.T, clamp = L.clamp, tx = String.raw;
  const D = (window.LabDefs = window.LabDefs || {});
  const nt = (x, d = 3) => (Math.abs(x) < 0.5 * 10 ** -d ? (0).toFixed(d) : x.toFixed(d));

  /* ================= model (pure, checked by verify.cjs) ================= */
  function rng(seed) { let a = (seed * 2654435761) >>> 0 || 1; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const expo = (r, rate) => -Math.log(1 - r()) / rate;
  function arrivals(rate, Tend, r) { const out = []; if (rate <= 0) return out; let t = expo(r, rate); while (t < Tend) { out.push(t); t += expo(r, rate); } return out; }
  // two independent streams, merged, then each merged arrival kept with probability p
  function streams(la, lb, p, seed, target = 4000) {
    const r = rng(seed), Lam = p * (la + lb), Tend = Math.max(80, target / Math.max(Lam, 1e-6));
    const A = arrivals(la, Tend, r), B = arrivals(lb, Tend, r), M = [];
    let i = 0, j = 0; while (i < A.length || j < B.length) { if (j >= B.length || (i < A.length && A[i] < B[j])) M.push([A[i++], 0]); else M.push([B[j++], 1]); }
    const kept = M.map(() => r() < p), K = M.filter((_, k) => kept[k]).map((m) => m[0]);
    return { la, lb, p, Lam, Tend, A, B, M, kept, K };
  }
  const gaps = (ts) => ts.slice(1).map((t, i) => t - ts[i]);
  function findGap(ts, t) { let lo = 0, hi = ts.length - 1; if (!ts.length || t < ts[0] || t >= ts[hi]) return -1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ts[m] <= t) lo = m; else hi = m; } return lo; }
  function coverGaps(ts, n, seed) { const r = rng(seed), a = ts[0], b = ts[ts.length - 1], out = []; for (let k = 0; k < n; k++) { const i = findGap(ts, a + (b - a) * r()); if (i >= 0) out.push(ts[i + 1] - ts[i]); } return out; }

  // M/M/c: Erlang C and the stationary means
  function mmc(lam, mu, c) {
    const a = lam / mu, rho = a / c;
    if (rho >= 1) return { rho, a, stable: false };
    let s = 0, term = 1; for (let k = 0; k < c; k++) { if (k > 0) term *= a / k; s += term; }
    const top = (term * a) / c / (1 - rho), P0 = 1 / (s + top), Pw = top * P0, Lq = (Pw * rho) / (1 - rho), Wq = Lq / lam, W = Wq + 1 / mu;
    return { rho, a, stable: true, P0, Pw, Lq, Wq, W, L: lam * W };
  }
  // first come, first served with c servers: each arrival takes the server that frees first
  function simQueue(lam, mu, c, Tend, seed) {
    const r = rng(seed), free = new Array(c).fill(0), cust = [];
    let t = expo(r, lam);
    while (t < Tend) { const s = expo(r, mu); let k = 0; for (let j = 1; j < c; j++) if (free[j] < free[k]) k = j; const start = Math.max(t, free[k]), d = start + s; free[k] = d; cust.push({ a: t, s, start, d, k }); t += expo(r, lam); }
    return cust;
  }
  // number in system as a step function, and the time average over [t0, t1]
  function countPath(cust, t1) {
    const ev = []; cust.forEach((q) => { ev.push([q.a, 1]); if (q.d <= t1) ev.push([q.d, -1]); });
    ev.sort((x, y) => x[0] - y[0] || x[1] - y[1]); const pts = [[0, 0]]; let N = 0;
    for (const [t, dn] of ev) { pts.push([t, N]); N += dn; pts.push([t, N]); } pts.push([t1, N]); return pts;
  }
  function timeAvg(pts, t0, t1) { let s = 0; for (let i = 0; i + 1 < pts.length; i++) { const a = Math.max(pts[i][0], t0), b = Math.min(pts[i + 1][0], t1); if (b > a) s += pts[i][1] * (b - a); } return s / (t1 - t0); }
  function littleStats(cust, t0, t1) {
    const inW = cust.filter((q) => q.a >= t0 && q.a < t1 && q.d <= t1 + 1e9), lamHat = inW.length / (t1 - t0), W = inW.reduce((s, q) => s + q.d - q.a, 0) / Math.max(1, inW.length);
    const Wq = inW.reduce((s, q) => s + q.start - q.a, 0) / Math.max(1, inW.length);
    return { lamHat, W, Wq, L: timeAvg(countPath(cust, t1), t0, t1) };
  }

  // birth-death chains on {0..N}: forward Kolmogorov equations p' = pQ, solved by RK4
  const rates = (mode, lam, mu, n, N) => [n < N ? lam : 0, mode === 0 ? n * mu : n > 0 ? mu : 0];
  function generator(mode, lam, mu, N) { const Q = []; for (let i = 0; i <= N; i++) { const row = new Array(N + 1).fill(0), [b, d] = rates(mode, lam, mu, i, N); if (i < N) row[i + 1] = b; if (i > 0) row[i - 1] = d; row[i] = -(b + d); Q.push(row); } return Q; }
  function bdSolve(mode, lam, mu, n0, N, tMax, dt, every) {
    const B = [], Dd = []; for (let n = 0; n <= N; n++) { const [b, d] = rates(mode, lam, mu, n, N); B.push(b); Dd.push(d); }
    const f = (p) => { const o = new Float64Array(N + 1); for (let n = 0; n <= N; n++) o[n] = -(B[n] + Dd[n]) * p[n] + (n > 0 ? B[n - 1] * p[n - 1] : 0) + (n < N ? Dd[n + 1] * p[n + 1] : 0); return o; };
    let p = new Float64Array(N + 1); p[Math.min(n0, N)] = 1; const frames = [Float64Array.from(p)], steps = Math.round(tMax / dt), per = Math.round(every / dt);
    for (let s = 1; s <= steps; s++) {
      const k1 = f(p), p2 = p.map((x, i) => x + 0.5 * dt * k1[i]), k2 = f(p2), p3 = p.map((x, i) => x + 0.5 * dt * k2[i]), k3 = f(p3), p4 = p.map((x, i) => x + dt * k3[i]), k4 = f(p4);
      p = p.map((x, i) => x + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
      if (s % per === 0) frames.push(Float64Array.from(p));
    }
    return frames;
  }
  function stationary(mode, lam, mu, N) { const pi = [1]; for (let n = 1; n <= N; n++) { const [b] = rates(mode, lam, mu, n - 1, N), [, d] = rates(mode, lam, mu, n, N); pi.push((pi[n - 1] * b) / d); } const s = pi.reduce((a, b) => a + b, 0); return pi.map((x) => x / s); }
  const poissonPmf = (k, m) => { let lp = -m + k * Math.log(Math.max(m, 1e-300)); for (let i = 2; i <= k; i++) lp -= Math.log(i); return m === 0 ? (k === 0 ? 1 : 0) : Math.exp(lp); };
  const binomPmf = (k, n, q) => { if (k < 0 || k > n) return 0; let lc = 0; for (let i = 1; i <= k; i++) lc += Math.log(n - k + i) - Math.log(i); return Math.exp(lc + (k ? k * Math.log(q) : 0) + (n - k ? (n - k) * Math.log(1 - q) : 0)); };
  // M/M/infinity from n0: survivors Binomial(n0, e^{-mu t}) plus newcomers Poisson(rho (1 - e^{-mu t}))
  function mminf(n0, rho, mu, t, n) { const e = Math.exp(-mu * t), m = rho * (1 - e); let s = 0; for (let k = 0; k <= Math.min(n, n0); k++) s += binomPmf(k, n0, e) * poissonPmf(n - k, m); return s; }

  const M = { rng, arrivals, streams, gaps, findGap, coverGaps, mmc, simQueue, countPath, timeAvg, littleStats, generator, bdSolve, stationary, poissonPmf, mminf };
  (window.LabModels = window.LabModels || {})['poisson-processes'] = M;

  /* ================= 1. arrivals on a line ================= */
  const WIN = 30, W0 = 20;
  D['pp-arrivals'] = {
    render(ctx, v) {
      const st = ctx.state, la = v.la, lb = v.lb, p = v.p, seed = Math.round(v.seed);
      const key = `${la}|${lb}|${p}|${seed}`;
      if (st.key !== key) { st.key = key; st.S = streams(la, lb, p, seed); const g = gaps(st.S.K); st.gaps = g; st.cover = coverGaps(st.S.K, 4000, seed + 9); }
      const S = st.S, Lam = S.Lam;
      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`Thirty time units of two independent Poisson streams A and B, their superposition, and the superposition thinned by keeping each arrival with probability \(p\). Drag the gold inspection time \(t\) along the bottom row: the gap that contains it is highlighted.`, tx`独立な 2 つのポアソン到着列 A と B の 30 単位時間分、それらの重ね合わせ、そして各到着を確率 \(p\) で残して間引いた重ね合わせです。金色の観測時刻 \(t\) を一番下の行に沿ってドラッグすると、それを含む間隔が強調されます。`));
      const f = L.fig(ctx.host, { x: [0, WIN], y: [-0.2, 4.4], aspect: 0.3, maxH: 260, grid: false, xlabel: tx`\(t\)`, ticksY: [[3.6, 'A'], [2.6, 'B'], [1.6, 'A+B'], [0.6, T('kept', '残す')]] });
      const tick = (y, t, c, o = {}) => f.seg([t - W0, y - 0.32], [t - W0, y + 0.32], { c, w: o.w ?? 2.2, op: o.op ?? 1 });
      for (const y of [3.6, 2.6, 1.6, 0.6]) f.seg([0, y], [WIN, y], { c: 'muted', w: 0.8, op: 0.5, layer: 'under' });
      const inWin = (t) => t >= W0 && t <= W0 + WIN;
      S.A.filter(inWin).forEach((t) => tick(3.6, t, 'c1'));
      S.B.filter(inWin).forEach((t) => tick(2.6, t, 'c3'));
      S.M.forEach((m, k) => { if (!inWin(m[0])) return; tick(1.6, m[0], m[1] ? 'c3' : 'c1'); tick(0.6, m[0], S.kept[k] ? 'c4' : 'muted', { op: S.kept[k] ? 1 : 0.35, w: S.kept[k] ? 2.6 : 1.4 }); });
      const draw = (tt) => {
        f.clear('over');
        const t = W0 + tt, i = findGap(S.K, t);
        f.seg([tt, -0.2], [tt, 4.4], { c: 'hl', w: 1.4, dash: '4 3', layer: 'over' });
        if (i >= 0) {
          const a = S.K[i], b = S.K[i + 1], xa = Math.max(a - W0, 0), xb = Math.min(b - W0, WIN);
          f.rect(xa, 0.18, xb - xa, 0.84, { c: 'hl', fill: 'hl', fo: 0.22, w: 1.4, layer: 'over' });
          f.text((xa + xb) / 2, 1.02, tx`\(${nt(b - a, 2)}\)`, { anchor: 'middle', dy: -4, small: true, c: 'hl', layer: 'over' });
          st.cur = { len: b - a, age: t - a, res: b - t };
        } else st.cur = null;
        readout(tt);
      };
      const readout = (tt) => {
        const g = st.gaps, cg = st.cover, mg = g.reduce((s, x) => s + x, 0) / g.length, mc = cg.reduce((s, x) => s + x, 0) / cg.length, c = st.cur;
        ctx.readout([
          { k: tx`\(\Lambda=p(\lambda_A+\lambda_B)\)`, v: `\\(${nt(Lam, 3)}\\)`, tone: 'key' },
          { k: T(tx`mean gap: ${g.length} gaps / \(1/\Lambda\)`, tx`間隔の平均：${g.length} 個 / \(1/\Lambda\)`), v: `\\(${nt(mg, 3)}\\ /\\ ${nt(1 / Lam, 3)}\\)` },
          { k: T(tx`mean gap seen by an inspector / \(2/\Lambda\)`, tx`観測者が見る間隔の平均 / \(2/\Lambda\)`), v: `\\(${nt(mc, 3)}\\ /\\ ${nt(2 / Lam, 3)}\\)`, tone: 'warn' },
          ...(c ? [{ k: T(tx`at \(t\): age, residual, gap`, tx`\(t\) での経過・残り・間隔`), v: `\\(${nt(c.age, 2)},\\ ${nt(c.res, 2)},\\ ${nt(c.len, 2)}\\)` }] : []),
        ], T(tx`An inspector arriving at a fixed time lands in a long gap more often than a short one, in proportion to its length, so the gap they see averages \(2/\Lambda\), twice the typical gap. The waiting time to the next arrival is still exponential with mean \(1/\Lambda\): memorylessness.`, tx`決まった時刻に来る観測者は、長い間隔に長さに比例して入りやすいので、見る間隔の平均は典型的な間隔の 2 倍の \(2/\Lambda\) になります。次の到着までの待ち時間は、それでも平均 \(1/\Lambda\) の指数分布です。無記憶性です。`));
      };
      f.handle(v.t, -0.05, { c: 'hl', axis: 'x', bounds: [0, WIN, -0.05, -0.05], label: T('inspection time t', '観測時刻 t'), onDrag: (x) => { const tt = Math.round(clamp(x, 0, WIN) * 10) / 10; ctx.set('t', tt, true); draw(tt); } });
      // the two gap laws
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`All gaps \(x\) of the kept stream, in units of the mean gap \(1/\Lambda\): histogram against \(e^{-\Lambda x}\).`, tx`残した到着列のすべての間隔 \(x\) を平均の間隔 \(1/\Lambda\) を単位として描いたヒストグラムと \(e^{-\Lambda x}\)。`));
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Gaps that contain 4000 random inspection times, in the same units, against the length-biased density \(\Lambda x\,e^{-\Lambda x}\).`, tx`無作為な 4000 個の観測時刻を含む間隔を同じ単位で描いたものと、長さで重みをつけた密度 \(\Lambda x\,e^{-\Lambda x}\)。`));
      const X = 5, nb = 30, bw = X / nb;
      const hist = (host, data, dens, c) => {
        const cnt = new Array(nb).fill(0); data.forEach((x) => { const u = x * Lam; if (u < X) cnt[Math.floor(u / bw)]++; });
        const hs = cnt.map((k) => k / (data.length * bw)), top = Math.max(...hs, 1) * 1.1;
        const g = L.fig(host, { x: [0, X], y: [0, top], aspect: 0.7, maxH: 300, xlabel: tx`\(\Lambda x\)`, ylabel: T('density', '密度') });
        hs.forEach((h, i) => g.rect(i * bw, 0, bw, h, { c, fo: 0.42, w: 0.6 }));
        g.line(L.sample(0, X, 200, dens), { c: 'c2', w: 2.4 });
        return g;
      };
      const g1 = hist(c1, st.gaps, (u) => Math.exp(-u), 'c4');
      g1.vline(1, { c: 'ink', w: 1.2, dash: '4 3' }); g1.text(1, 1.02, tx`\(1/\Lambda\)`, { anchor: 'start', dx: 4, small: true, layer: 'main' });
      const g2 = hist(c2, st.cover, (u) => u * Math.exp(-u), 'hl');
      g2.vline(2, { c: 'ink', w: 1.2, dash: '4 3' }); g2.text(2, 0.95, tx`\(2/\Lambda\)`, { anchor: 'start', dx: 4, small: true, layer: 'main' });
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`stream A, rate \(\lambda_A\)`, tx`到着列 A（率 \(\lambda_A\)）`) }, { c: 'c3', label: T(tx`stream B, rate \(\lambda_B\)`, tx`到着列 B（率 \(\lambda_B\)）`) }, { c: 'c4', label: T('kept arrivals', '残した到着') }, { c: 'hl', kind: 'fill', label: T(tx`the gap containing \(t\)`, tx`\(t\) を含む間隔`) }, { c: 'c2', label: T('exact densities', '厳密な密度') }]);
      draw(clamp(v.t, 0, WIN));
    },
  };

  /* ================= 2. M/M/c queues and Little's law ================= */
  const TQ = 600, TW = 30;
  D['pp-queue'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const lam = v.lam, mu = v.mu, c = clamp(Math.round(v.c), 1, 4), seed = Math.round(v.seed);
      const key = `${lam}|${mu}|${c}|${seed}`;
      if (st.key !== key) { st.key = key; st.cust = simQueue(lam, mu, c, TQ, seed); st.path = countPath(st.cust, TQ); st.stats = littleStats(st.cust, TW, TQ); }
      const th = mmc(lam, mu, c), cust = st.cust, path = st.path, S = st.stats;
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1);
      L.setText(cap1, T(tx`The queue at time \(t\), drawn schematically: customers arrive at rate \(\lambda=${nt(lam, 1)}\), wait in one line and are served first come, first served by \(c=${c}\) servers at rate \(\mu=${nt(mu, 1)}\) each. The bar under each server shows the service done so far.`, tx`時刻 \(t\) での待ち行列の模式図です。客は率 \(\lambda=${nt(lam, 1)}\) で到着し、1 列に並び、それぞれ率 \(\mu=${nt(mu, 1)}\) の \(c=${c}\) 個の窓口で先着順にサービスを受けます。各窓口の下の棒は、そこまでに済んだサービスの割合です。`));
      const sh = L.h('div', '', c1);
      const sg = L.stage(sh, { w: 100, h: 52, maxH: 300 });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The number in the system \(N(t)\) over the whole run, with its stationary mean \(L\) from the Erlang C formula.`, tx`全体を通した系内の客数 \(N(t)\) と、アーランの C 式から求めた定常状態での平均 \(L\) です。`));
      let top = 4; for (const q of path) top = Math.max(top, q[1]);
      const g = L.fig(c2, { x: [0, TQ], y: [0, top * 1.12], aspect: 0.62, maxH: 320, xlabel: tx`\(t\)`, ylabel: tx`\(N(t)\)` });
      g.rect(0, 0, TW, top * 1.12, { c: 'muted', fill: 'muted', fo: 0.08, w: 0, nostroke: true, layer: 'under' });
      g.line(path, { c: 'c1', w: 1.2 });
      if (th.stable) { g.hline(th.L, { c: 'c2', w: 2, dash: '6 4', layer: 'main' }); g.text(TQ, th.L, tx`\(L\)`, { anchor: 'end', dy: -6, small: true, c: 'c2', layer: 'main' }); }
      const bar = L.h('div', '', ctx.host);
      const drawAt = (t) => {
        sg.clear('main'); g.clear('over');
        g.seg([t, 0], [t, top * 1.12], { c: 'hl', w: 1.6, layer: 'over' });
        const serving = [], waiting = []; let inSys = 0;
        for (const q of cust) { if (q.a > t) break; if (q.d > t) { inSys++; if (q.start <= t) serving.push(q); else waiting.push(q); } }
        const yc = (k) => 26 + (c - 1) * 6.5 - k * 13;
        for (let k = 0; k < c; k++) {
          sg.rect(78, yc(k) - 5, 16, 10, { c: 'muted', w: 1.2, layer: 'main' });
          const q = serving.find((x) => x.k === k);
          if (q) { sg.circle(86, yc(k) + 0.5, 3, { c: 'c1', fill: 'c1', fo: 0.9, layer: 'main' }); const u = (t - q.start) / (q.d - q.start); sg.rect(79, yc(k) - 4.2, 14 * u, 1.3, { c: 'c3', fill: 'c3', fo: 1, w: 0, nostroke: true, layer: 'main' }); }
        }
        const shown = Math.min(waiting.length, 11);
        for (let i = 0; i < shown; i++) sg.circle(70 - i * 6, 26, 2.4, { c: 'c2', fill: 'c2', fo: 0.85, layer: 'main' });
        if (waiting.length > shown) sg.text(70 - shown * 6 + 1, 26, `+${waiting.length - shown}`, { anchor: 'end', dy: 4, small: true, c: 'c2', layer: 'main' });
        sg.arrow([2, 40], [12, 40], { c: 'muted', w: 1.2, layer: 'main' });
        sg.text(2, 44, T('arrivals', '到着'), { anchor: 'start', small: true, c: 'muted', layer: 'main' });
        sg.text(70, 18, T(`queue: ${waiting.length}`, `待ち：${waiting.length} 人`), { anchor: 'end', small: true, layer: 'main' });
        sg.text(75, 47, T(`in service: ${serving.length}/${c}`, `サービス中：${serving.length}/${c}`), { anchor: 'end', small: true, layer: 'main' });
        sg.text(2, 4, tx`\(t=${nt(t, 1)}\)`, { anchor: 'start', small: true, layer: 'main' });
        return inSys;
      };
      st.anim = L.animator(bar, (dt, t, lab) => { const tt = Math.min(TQ, t * 30); const n = drawAt(tt); lab.textContent = T(`t = ${tt.toFixed(1)}, ${n} in the system`, `t = ${tt.toFixed(1)}、系内 ${n} 人`); return tt < TQ; }, { autoplay: false, once: true, initialT: 999, playLabel: T('Run the queue', '待ち行列を動かす') });
      L.legend(ctx.host, [{ c: 'c1', kind: 'dot', label: T('customer in service', 'サービス中の客') }, { c: 'c2', kind: 'dot', label: T('customer waiting', '待っている客') }, { c: 'c1', label: T(tx`\(N(t)\)`, tx`\(N(t)\)`) }, { c: 'c2', dash: true, label: T(tx`stationary mean \(L\)`, tx`定常平均 \(L\)`) }, { c: 'muted', kind: 'fill', label: T('warm-up, left out of the averages', '平均から除いた立ち上がり') }]);
      ctx.readout([
        { k: tx`\(\rho=\lambda/(c\mu)\)`, v: `\\(${nt(th.rho, 3)}\\)`, tone: th.stable ? 'key' : 'warn' },
        { k: T(tx`\(P(\text{wait})\) by Erlang C`, tx`アーランの C 式による待つ確率 \(P(\text{wait})\)`), v: th.stable ? `\\(${nt(th.Pw, 3)}\\)` : '\\(1\\)' },
        { k: T(tx`\(L\): theory / time average of \(N\)`, tx`\(L\)：理論 / \(N\) の時間平均`), v: `\\(${th.stable ? nt(th.L, 2) : '\\infty'}\\ /\\ ${nt(S.L, 2)}\\)`, tone: 'key' },
        { k: T(tx`\(W\): theory / mean time in system`, tx`\(W\)：理論 / 系内時間の平均`), v: `\\(${th.stable ? nt(th.W, 2) : '\\infty'}\\ /\\ ${nt(S.W, 2)}\\)` },
        { k: T(tx`Little's law \(\hat\lambda\hat W\)`, tx`リトルの法則 \(\hat\lambda\hat W\)`), v: `\\(${nt(S.lamHat, 2)}\\times${nt(S.W, 2)}=${nt(S.lamHat * S.W, 2)}\\)`, tone: 'good' },
      ], th.stable
        ? T(tx`Little's law \(L=\lambda W\) holds for any queue in equilibrium, whatever the distributions: the time average of \(N\) and \(\hat\lambda\hat W\) agree even on a single run. The Erlang formulas need Poisson arrivals and exponential service.`, tx`リトルの法則 \(L=\lambda W\) は、分布によらず平衡状態にあるどんな待ち行列でも成り立ちます。1 回の実行でも \(N\) の時間平均と \(\hat\lambda\hat W\) は一致します。アーランの式には、ポアソン到着と指数分布のサービスが必要です。`)
        : T(tx`With \(\rho\ge1\) the servers cannot keep up: \(N(t)\) grows roughly like \((\lambda-c\mu)t\) and there is no stationary distribution. The averages over a finite run are still finite, and still satisfy Little's law approximately.`, tx`\(\rho\ge1\) では窓口が追いつかず、\(N(t)\) はおよそ \((\lambda-c\mu)t\) のように増え、定常分布はありません。有限の実行での平均は有限で、リトルの法則もおおよそ成り立ちます。`));
    },
  };

  /* ================= 3. birth-death chains ================= */
  const NB = 60, TB = 10, EV = 0.05, NSHOW = 30;
  D['pp-birthdeath'] = {
    render(ctx, v) {
      const st = ctx.state, mode = clamp(Math.round(v.mode), 0, 1), lam = v.lam, mu = v.mu, n0 = clamp(Math.round(v.n0), 0, 25);
      const key = `${mode}|${lam}|${mu}|${n0}`;
      if (st.key !== key) { st.key = key; st.F = bdSolve(mode, lam, mu, n0, NB, TB, 0.005, EV); st.pi = stationary(mode, lam, mu, NB); }
      const F = st.F, pi = st.pi, rho = lam / mu, stable = mode === 0 || rho < 1;
      const NSH = Math.max(...F.map((p) => p.reduce((s, x, k) => s + k * x, 0))) > 22 ? NB : NSHOW;
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), mode === 0
        ? T(tx`The law \(p_n(t)=P(N_t=n)\) of the M/M/\(\infty\) queue started from \(N_0=${n0}\), shaded over the \((t,n)\) plane: births at rate \(\lambda\), deaths at rate \(n\mu\). The dashed curve is the mean \(\rho+(N_0-\rho)e^{-\mu t}\). Drag the gold slice.`, tx`\(N_0=${n0}\) から始めた M/M/\(\infty\) 待ち行列の分布 \(p_n(t)=P(N_t=n)\) を \((t,n)\) 平面に濃淡で描いています。出生は率 \(\lambda\)、死亡は率 \(n\mu\) です。破線は平均 \(\rho+(N_0-\rho)e^{-\mu t}\) です。金色の断面をドラッグしてください。`)
        : T(tx`The law \(p_n(t)=P(N_t=n)\) of the M/M/1 queue started from \(N_0=${n0}\), shaded over the \((t,n)\) plane: births at rate \(\lambda\), deaths at rate \(\mu\) whenever \(n\ge1\). The dashed curve is the mean \(\mathbb E N_t\). Drag the gold slice.`, tx`\(N_0=${n0}\) から始めた M/M/1 待ち行列の分布 \(p_n(t)=P(N_t=n)\) を \((t,n)\) 平面に濃淡で描いています。出生は率 \(\lambda\)、死亡は \(n\ge1\) のとき率 \(\mu\) です。破線は平均 \(\mathbb E N_t\) です。金色の断面をドラッグしてください。`));
      const f = L.fig(c1, { x: [0, TB], y: [-0.5, NSH + 0.5], aspect: 0.8, maxH: 400, grid: false, xlabel: tx`\(t\)`, ylabel: tx`\(n\)` });
      const pRef = Math.max(...F[F.length - 1].slice(0, NSH + 1), 0.05);
      f.raster((t, y) => { const i = clamp(Math.round(t / EV), 0, F.length - 1), n = Math.round(y); if (n < 0 || n > NSH) return 0; return Math.min(1, Math.pow(F[i][n] / pRef, 0.7)); }, { cmap: 'seq', res: 3 });
      const means = F.map((p) => p.reduce((s, x, n) => s + n * x, 0));
      f.line(means.map((m, i) => [i * EV, Math.min(m, NSH + 0.5)]), { c: 'ink', w: 2, dash: '5 4' });
      if (stable) f.hline(mode === 0 ? rho : rho / (1 - rho), { c: 'c2', w: 1.4, dash: '2 3' });
      const cap2 = L.h('p', 'lab-cap', c2), gHost = L.h('div', '', c2);
      const drawSlice = (t) => {
        t = clamp(Math.round(t / EV) * EV, 0, TB); const i = Math.round(t / EV), p = F[i];
        L.setText(cap2, T(tx`\(p_n(t)\) at \(t=${nt(t, 2)}\) (bars), against the stationary law \(\pi\) (dots)${mode === 0 ? tx` and the exact transient law (rings)` : ''}.`, tx`\(t=${nt(t, 2)}\) での \(p_n(t)\)（棒）と定常分布 \(\pi\)（点）${mode === 0 ? tx`、厳密な過渡分布（輪）` : ''}です。`));
        gHost.replaceChildren();
        let top = 0.1; for (let n = 0; n <= NSH; n++) top = Math.max(top, p[n], stable ? pi[n] : 0);
        const g = L.fig(gHost, { x: [-0.5, NSH + 0.5], y: [0, top * 1.12], aspect: 0.8, maxH: 400, xlabel: tx`\(n\)`, ylabel: tx`\(p_n\)` });
        for (let n = 0; n <= NSH; n++) g.rect(n - 0.4, 0, 0.8, p[n], { c: 'c1', fo: 0.5, w: 0.6 });
        if (stable) for (let n = 0; n <= NSH; n++) g.dot(n, pi[n], { c: 'c2', r: 3, layer: 'main' });
        if (mode === 0) for (let n = 0; n <= NSH; n++) if (mminf(n0, rho, mu, t, n) > 2e-4 * top) g.dot(n, mminf(n0, rho, mu, t, n), { c: 'c4', r: 4.6, hollow: true, layer: 'over' });
        f.clear('over'); f.seg([t, -0.5], [t, NSH + 0.5], { c: 'hl', w: 1.8, layer: 'over' });
        let tv = 0; for (let n = 0; n <= NB; n++) tv += Math.abs(p[n] - pi[n]); tv /= 2;
        const nb = Math.max(0, Math.min(NSH - 1, Math.round(mode === 0 ? rho : 1))), db = rates(mode, lam, mu, nb + 1, NB)[1];
        ctx.readout([
          { k: tx`\(\rho=\lambda/\mu\)`, v: `\\(${nt(rho, 2)}\\)` },
          { k: T(tx`mean \(\mathbb E N_t\)`, tx`平均 \(\mathbb E N_t\)`), v: `\\(${nt(means[i], 3)}\\)`, tone: 'key' },
          { k: stable ? T(tx`distance to \(\pi\): \(\|p(t)-\pi\|_{TV}\)`, tx`\(\pi\) との距離 \(\|p(t)-\pi\|_{TV}\)`) : T('stationary law', '定常分布'), v: stable ? `\\(${nt(tv, 4)}\\)` : T('none', 'なし'), tone: stable ? undefined : 'warn' },
          ...(stable ? [{ k: T(tx`detailed balance at \(n=${nb}\): \(\lambda\pi_n\) / \(\mu_{n+1}\pi_{n+1}\)`, tx`\(n=${nb}\) での詳細つり合い \(\lambda\pi_n\) / \(\mu_{n+1}\pi_{n+1}\)`), v: `\\(${nt(lam * pi[nb], 4)}\\ /\\ ${nt(db * pi[nb + 1], 4)}\\)`, tone: 'good' }] : []),
        ], mode === 0
          ? T(tx`Each customer present at time 0 is still there with probability \(e^{-\mu t}\), and newcomers form a Poisson number with mean \(\rho(1-e^{-\mu t})\), so the law relaxes to Poisson\((\rho)\) at rate \(\mu\) whatever \(N_0\) is.`, tx`時刻 0 にいた客はそれぞれ確率 \(e^{-\mu t}\) でまだ残っていて、新しく来た客の数は平均 \(\rho(1-e^{-\mu t})\) のポアソン分布に従うので、\(N_0\) によらず分布は率 \(\mu\) でポアソン\((\rho)\) に近づきます。`)
          : stable ? T(tx`For \(\rho<1\) the stationary law is geometric, \(\pi_n=(1-\rho)\rho^n\), with mean \(\rho/(1-\rho)\); relaxation slows sharply as \(\rho\to1\).`, tx`\(\rho<1\) では定常分布は幾何分布 \(\pi_n=(1-\rho)\rho^n\) で、平均は \(\rho/(1-\rho)\) です。\(\rho\to1\) に近づくと緩和は急に遅くなります。`)
            : T(tx`For \(\rho\ge1\) the chain on all of \(\{0,1,2,\dots\}\) has no stationary distribution: detailed balance would need \(\pi_n\propto\rho^n\), which cannot be normalized. The mass drifts upward.`, tx`\(\rho\ge1\) では \(\{0,1,2,\dots\}\) 全体の上の連鎖に定常分布はありません。詳細つり合いには \(\pi_n\propto\rho^n\) が必要ですが、これは正規化できません。質量は上へ流れていきます。`));
      };
      f.handle(v.t, NSH - 0.5, { c: 'hl', axis: 'x', bounds: [0, TB, NSH - 0.5, NSH - 0.5], label: T('time slice', '時刻の断面'), onDrag: (x) => { const t = Math.round(clamp(x, 0, TB) * 20) / 20; ctx.set('t', t, true); drawSlice(t); } });
      drawSlice(v.t);
      L.legend(ctx.host, [{ c: 'ink', dash: true, label: T(tx`mean \(\mathbb E N_t\)`, tx`平均 \(\mathbb E N_t\)`) }].concat(stable ? [{ c: 'c2', dash: true, label: T('stationary mean', '定常平均') }, { c: 'c2', kind: 'dot', label: T(tx`stationary law \(\pi\)`, tx`定常分布 \(\pi\)`) }] : []).concat([{ c: 'c1', kind: 'fill', label: T(tx`\(p_n(t)\) from \(p'=pQ\)`, tx`\(p'=pQ\) から求めた \(p_n(t)\)`) }]).concat(mode === 0 ? [{ c: 'c4', kind: 'dot', label: T('exact binomial plus Poisson law', '厳密な二項分布とポアソン分布の和の分布') }] : []));
    },
  };
})();
