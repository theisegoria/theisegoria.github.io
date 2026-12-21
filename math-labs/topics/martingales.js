'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, clamp = L.clamp, tx = String.raw;
  const D = (window.LabDefs = window.LabDefs || {});
  const PI = Math.PI, TAU = 2 * PI;
  // numbers inside TeX: an ASCII minus and a fixed number of decimals
  const nt = (x, d = 3) => (Math.abs(x) < 0.5 * 10 ** -d ? (0).toFixed(d) : x.toFixed(d));
  const sci = (x) => { if (x >= 1e-3) return nt(x, 4); const e = Math.floor(Math.log10(x)), m = x / 10 ** e; return `${m.toFixed(2)}\\times10^{${e}}`; };

  /* ================= model (pure, checked by verify.cjs) ================= */
  function rng(seed) { let a = (seed * 2654435761) >>> 0 || 1; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function gaussPair(r) { let u = 0; while (u === 0) u = r(); const m = Math.sqrt(-2 * Math.log(u)), a = TAU * r(); return [m * Math.cos(a), m * Math.sin(a)]; }
  function lgamma(x) {
    const g = 7, c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    if (x < 0.5) return Math.log(PI / Math.abs(Math.sin(PI * x))) - lgamma(1 - x);
    x -= 1; let s = c[0]; for (let i = 1; i < g + 2; i++) s += c[i] / (x + i);
    const t = x + g + 0.5; return 0.5 * Math.log(TAU) + (x + 0.5) * Math.log(t) - t + Math.log(s);
  }
  const lbeta = (a, b) => lgamma(a) + lgamma(b) - lgamma(a + b);
  const betaPdf = (x, a, b) => (x <= 0 || x >= 1 ? ((x <= 0 && a === 1) ? b : (x >= 1 && b === 1) ? a : 0) : Math.exp((a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x) - lbeta(a, b)));

  // 1. planar Brownian motion stopped on leaving an annulus a < |x| < R (mode 0) or the disc |x| < R (mode 1)
  const uAnn = (r, a, R) => Math.log(r / a) / Math.log(R / a);          // P(reach |x| = R before |x| = a)
  const eTau = (r, R) => (R * R - r * r) / 2;                            // E[exit time of the disc], standard 2D Brownian motion
  function exitSim(mode, a, R, x0, y0, N, dt, seed, keep = 0, maxT = 60) {
    const r = rng(seed), sd = Math.sqrt(dt), res = [], paths = [];
    for (let k = 0; k < N; k++) {
      let x = x0, y = y0, t = 0, side = -1;
      const P = k < keep ? [[x, y, 0]] : null;
      while (side < 0 && t < maxT) {
        const [g1, g2] = gaussPair(r); x += sd * g1; y += sd * g2; t += dt;
        const rr = Math.hypot(x, y);
        if (rr >= R) { side = 1; x *= R / rr; y *= R / rr; } else if (mode === 0 && rr <= a) { side = 0; x *= a / rr; y *= a / rr; }
        if (P) P.push([x, y, t]);
      }
      res.push({ side, t, x, y });
      if (P) paths.push(P);
    }
    return { res, paths };
  }
  const sideFrac = (sim) => sim.res.filter((q) => q.side === 1).length / sim.res.length;
  const meanTau = (sim) => sim.res.reduce((s, q) => s + q.t, 0) / sim.res.length;

  // 2. the doubling strategy: stake 1, double after each loss, stop at the first win or after n rounds
  const ruinProb = (p, n) => (1 - p) ** n;
  const meanStopped = (p, n) => 1 - (2 * (1 - p)) ** n;                    // E[X_{tau ^ n}]
  const meanDuration = (p, n) => (1 - (1 - p) ** n) / p;                   // E[tau ^ n]
  // the n + 1 possible histories: win first at round j (j = 1..n), or lose n times
  function histories(p, n) {
    const q = 1 - p, out = [];
    for (let j = 1; j <= n; j++) { const w = [0]; for (let i = 1; i < j; i++) w.push(-(2 ** i - 1)); for (let i = j; i <= n; i++) w.push(1); out.push({ j, prob: p * q ** (j - 1), w }); }
    const w = [0]; for (let i = 1; i <= n; i++) w.push(-(2 ** i - 1)); out.push({ j: 0, prob: q ** n, w });
    return out;
  }
  function simDoubling(p, n, count, seed) {
    const r = rng(seed); let s = 0;
    for (let k = 0; k < count; k++) { let lost = 0, won = false; for (let i = 1; i <= n && !won; i++) { if (r() < p) won = true; else lost++; } s += won ? 1 : -(2 ** n - 1); }
    return s / count;
  }

  // 3. Polya's urn: draw a ball, return it with one more of its colour
  function polya(r0, b0, N, count, seed) {
    const r = rng(seed), red = new Uint16Array(count * (N + 1));
    for (let k = 0; k < count; k++) { let R = r0, Tt = r0 + b0; const o = k * (N + 1); red[o] = R; for (let i = 1; i <= N; i++) { if (r() * Tt < R) R++; Tt++; red[o + i] = R; } }
    return { r0, b0, N, count, red, x: (k, n) => red[k * (N + 1) + n] / (r0 + b0 + n) };
  }
  // number of red draws in n draws is beta-binomial(n, r0, b0)
  const lchoose = (n, k) => lgamma(n + 1) - lgamma(k + 1) - lgamma(n - k + 1);
  const betaBinom = (k, n, a, b) => Math.exp(lchoose(n, k) + lbeta(a + k, b + n - k) - lbeta(a, b));
  const varLimit = (a, b) => (a * b) / ((a + b) ** 2 * (a + b + 1));
  const varAt = (a, b, n) => (varLimit(a, b) * n) / (n + a + b);

  const M = { rng, gaussPair, lgamma, betaPdf, uAnn, eTau, exitSim, sideFrac, meanTau, ruinProb, meanStopped, meanDuration, histories, simDoubling, polya, betaBinom, varLimit, varAt };
  (window.LabModels = window.LabModels || {}).martingales = M;

  /* ================= 1. optional stopping in the plane (3D) ================= */
  const RR = 2, H = 1.25, NP = 180, DT = 0.002, KEEP = 12;
  const inside = (mode, a, x, y) => {
    const r = Math.hypot(x, y), lo = mode === 0 ? a + 0.05 : 0, hi = RR - 0.05;
    if (r < 1e-9) return mode === 0 ? [lo, 0] : [0, 0];
    const rc = clamp(r, lo, hi); return [x * rc / r, y * rc / r];
  };
  const snap = (x) => Math.round(x * 20) / 20;
  D['mg-exit'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, mode = clamp(Math.round(v.mode), 0, 1), a = clamp(v.ri, 0.2, 1.2), seed = Math.round(v.seed);
      const [x0, y0] = inside(mode, a, v.x0, v.y0), r0 = Math.hypot(x0, y0);
      const fH = (x, y) => { const r = Math.hypot(x, y); return mode === 0 ? H * clamp(uAnn(Math.max(r, a), a, RR), 0, 1) : H * clamp(1 - (r * r) / (RR * RR), 0, 1); };
      const Mart = (x, y, t) => (mode === 0 ? uAnn(Math.max(Math.hypot(x, y), a), a, RR) : x * x + y * y - 2 * t);
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const key = `${mode}|${a}|${nt(x0, 3)}|${nt(y0, 3)}|${seed}`;
      if (st.key !== key) { st.key = key; st.sim = exitSim(mode, a, RR, x0, y0, NP, DT, seed, KEEP); }
      const sim = st.sim;
      st.cur = { mode, a, x0, y0, fH, sim };

      L.setText(st.cap1, mode === 0
        ? T(tx`Brownian paths from the gold point \(x_0\) in the annulus \(${nt(a, 2)}<|x|<2\), drawn on the graph of \(u(x)=\log(|x|/a)/\log(R/a)\), the probability of reaching the outer circle first. Because \(u\) is harmonic, the height \(u(B_t)\) of each path is a martingale. Dots mark where the ${NP} paths left: teal on the outer circle, orange on the inner one. Drag \(x_0\); drag elsewhere to turn the view.`,
          tx`環状領域 \(${nt(a, 2)}<|x|<2\) で金色の点 \(x_0\) から出るブラウン運動の経路を、外側の円に先に着く確率 \(u(x)=\log(|x|/a)/\log(R/a)\) のグラフの上に描いています。\(u\) は調和関数なので、各経路の高さ \(u(B_t)\) はマルチンゲールです。点は ${NP} 本の経路が領域を出た場所で、青緑が外側の円、オレンジが内側の円です。\(x_0\) をドラッグでき、それ以外の場所をドラッグすると視点が回ります。`)
        : T(tx`Brownian paths from the gold point \(x_0\) in the disc \(|x|<2\), drawn on the graph of \(v(x)=(R^2-|x|^2)/2\), the expected time to reach the rim (heights scaled to fit). Because \(\tfrac12\Delta v=-1\), the process \(v(B_t)+t\) is a martingale, and so is \(|B_t|^2-2t\). Dots mark where the ${NP} paths left. Drag \(x_0\); drag elsewhere to turn the view.`,
          tx`円板 \(|x|<2\) で金色の点 \(x_0\) から出るブラウン運動の経路を、縁に着くまでの時間の期待値 \(v(x)=(R^2-|x|^2)/2\) のグラフの上に描いています（高さは収まるように縮尺しています）。\(\tfrac12\Delta v=-1\) なので \(v(B_t)+t\) はマルチンゲールで、\(|B_t|^2-2t\) もそうです。点は ${NP} 本の経路が領域を出た場所です。\(x_0\) をドラッグでき、それ以外の場所をドラッグすると視点が回ります。`));
      L.setText(st.cap2, mode === 0
        ? T(tx`The martingale \(M_t=u(B_t)\) along twelve of the paths. Each starts at \(u(x_0)\) and is stopped at 1 or 0; optional stopping makes the average of the end values equal the start.`, tx`12 本の経路に沿ったマルチンゲール \(M_t=u(B_t)\) です。どれも \(u(x_0)\) から始まり、1 か 0 で止まります。任意停止定理により、終わりの値の平均は出発値に等しくなります。`)
        : T(tx`The martingale \(M_t=|B_t|^2-2t\) along twelve of the paths. Each starts at \(|x_0|^2\) and is stopped at \(R^2-2\tau\); optional stopping gives \(\mathbb E\tau=(R^2-|x_0|^2)/2\).`, tx`12 本の経路に沿ったマルチンゲール \(M_t=|B_t|^2-2t\) です。どれも \(|x_0|^2\) から始まり、\(R^2-2\tau\) で止まります。任意停止定理から \(\mathbb E\tau=(R^2-|x_0|^2)/2\) が得られます。`));

      // the martingale traces
      st.g2.replaceChildren();
      const shown = sim.paths, tEnd = Math.min(Math.max(...shown.map((p) => p[p.length - 1][2])), mode === 0 ? 4 : 8);
      let lo = mode === 0 ? -0.05 : Infinity, hi = mode === 0 ? 1.08 : -Infinity;
      if (mode === 1) { for (const p of shown) for (const q of p) if (q[2] <= tEnd) { const m = Mart(...q); lo = Math.min(lo, m); hi = Math.max(hi, m); } const pad = 0.08 * (hi - lo); lo -= pad; hi += pad; }
      const g = L.fig(st.g2, { x: [0, tEnd], y: [lo, hi], aspect: 0.78, maxH: 380, xlabel: tx`\(t\)`, ylabel: tx`\(M_t\)` });
      const M0 = Mart(x0, y0, 0);
      g.hline(M0, { c: 'ink', w: 1.4, dash: '5 4' });
      g.text(tEnd, M0, mode === 0 ? tx`\(u(x_0)\)` : tx`\(|x_0|^2\)`, { anchor: 'end', dy: -6, small: true, layer: 'main' });
      shown.forEach((p, i) => {
        const pts = []; for (let j = 0; j < p.length; j += 2) { if (p[j][2] > tEnd) break; pts.push([p[j][2], Mart(...p[j])]); }
        const last = p[p.length - 1]; if (last[2] <= tEnd) pts.push([last[2], Mart(...last)]);
        g.line(pts, { c: i === 0 ? 'hl' : 'c1', w: i === 0 ? 2.4 : 1.1, op: i === 0 ? 1 : 0.6 });
        const s = sim.res[i]; if (s.t <= tEnd) g.dot(s.t, Mart(s.x, s.y, s.t), { c: s.side === 1 ? 'c3' : 'c2', r: 3.6, layer: 'main' });
      });
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'hl', label: T('one highlighted path', '強調した 1 本の経路') }, { c: 'c1', label: T('other paths', 'ほかの経路') }, { c: 'c3', kind: 'dot', label: mode === 0 ? T('exit on the outer circle', '外側の円から出た') : T('exit on the rim', '縁から出た') }].concat(mode === 0 ? [{ c: 'c2', kind: 'dot', label: T('exit on the inner circle', '内側の円から出た') }] : []).concat([{ c: 'ink', dash: true, label: T(tx`starting value \(M_0\)`, tx`出発値 \(M_0\)`) }]));

      const frac = sideFrac(sim), se = Math.sqrt(Math.max(frac * (1 - frac), 1e-9) / NP), mt = meanTau(sim);
      const endMean = sim.res.reduce((s, q) => s + Mart(q.x, q.y, q.t), 0) / NP;
      ctx.readout(mode === 0 ? [
        { k: tx`\(|x_0|\)`, v: `\\(${nt(r0, 2)}\\)` },
        { k: T(tx`\(u(x_0)=\log(|x_0|/a)/\log(R/a)\)`, tx`\(u(x_0)=\log(|x_0|/a)/\log(R/a)\)`), v: `\\(${nt(uAnn(r0, a, RR), 3)}\\)`, tone: 'key' },
        { k: T(`share of ${NP} paths reaching the outer circle`, `外側の円に着いた割合（${NP} 本）`), v: `\\(${nt(frac, 3)}\\pm${nt(se, 3)}\\)`, tone: Math.abs(frac - uAnn(r0, a, RR)) < 2.6 * se + 0.01 ? 'good' : 'warn' },
        { k: T(tx`mean of \(M_\tau\)`, tx`\(M_\tau\) の平均`), v: `\\(${nt(endMean, 3)}\\)` },
        { k: T(tx`mean exit time \(\tau\)`, tx`出るまでの時間 \(\tau\) の平均`), v: `\\(${nt(mt, 3)}\\)` },
      ] : [
        { k: tx`\(|x_0|\)`, v: `\\(${nt(r0, 2)}\\)` },
        { k: tx`\((R^2-|x_0|^2)/2\)`, v: `\\(${nt(eTau(r0, RR), 3)}\\)`, tone: 'key' },
        { k: T(tx`mean exit time of ${NP} paths`, tx`${NP} 本の出るまでの時間の平均`), v: `\\(${nt(mt, 3)}\\)`, tone: Math.abs(mt - eTau(r0, RR)) < 0.12 * eTau(r0, RR) + 0.05 ? 'good' : 'warn' },
        { k: T(tx`mean of \(M_\tau=R^2-2\tau\)`, tx`\(M_\tau=R^2-2\tau\) の平均`), v: `\\(${nt(endMean, 3)}\\)` },
        { k: tx`\(M_0=|x_0|^2\)`, v: `\\(${nt(r0 * r0, 3)}\\)` },
      ], mode === 0
        ? T(tx`The paths meet the outer circle in a share close to \(u(x_0)\). As \(a\to0\) this tends to 1 for every \(x_0\ne0\): planar Brownian motion never hits a given point.`, tx`外側の円に着く経路の割合は \(u(x_0)\) に近くなります。\(a\to0\) とするとどの \(x_0\ne0\) でも 1 に近づきます。平面のブラウン運動は決まった 1 点には当たりません。`)
        : T(tx`The mean exit time matches \((R^2-|x_0|^2)/2\) within sampling error. The paths are simulated with time step \(${DT}\), so each exit is detected slightly late.`, tx`出るまでの時間の平均は、標本誤差の範囲で \((R^2-|x_0|^2)/2\) と一致します。経路は時間刻み \(${DT}\) でシミュレーションしているので、出たことの検出はわずかに遅れます。`));

      const lift = (x, y, e = 0.02) => [x, y, st.cur.fH(x, y) + e];
      const circ = (r, z, n = 160) => L.seq(n, (i) => [r * Math.cos((TAU * i) / n), r * Math.sin((TAU * i) / n), z]);
      const apply = () => {
        const Sc = st.S3; if (!Sc || st.flat) return;
        const c = st.cur;
        if (st.annA !== c.a) { st.annA = c.a; st.ann.update((u, w) => { const r = c.a * (RR / c.a) ** u; return [r * Math.cos(w), r * Math.sin(w), H * u]; }); }
        st.ann.visible = c.mode === 0; st.disc.visible = c.mode === 1;
        st.inner.visible = c.mode === 0;
        st.inner.update(circ(c.a, 0.004)); st.outer.update(circ(RR, c.mode === 0 ? H + 0.004 : 0.004));
        const segs = [];
        c.sim.paths.forEach((p, i) => { if (i === 0) return; let prev = lift(p[0][0], p[0][1]); for (let j = 3; j < p.length; j += 3) { const q = lift(p[j][0], p[j][1]); segs.push([prev, q]); prev = q; } segs.push([prev, lift(p[p.length - 1][0], p[p.length - 1][1])]); });
        st.paths.update(segs);
        const g0 = c.sim.paths[0], G = []; for (let j = 0; j < g0.length; j += 2) G.push(lift(g0[j][0], g0[j][1], 0.026)); G.push(lift(g0[g0.length - 1][0], g0[g0.length - 1][1], 0.026));
        st.gold.update(G.length > 1 ? G : [G[0], [G[0][0] + 0.001, G[0][1], G[0][2]]]);
        st.exits.update(c.sim.res.map((q) => lift(q.x, q.y, 0.03)), c.sim.res.map((q) => Sc.colour(q.side === 1 ? 'c3' : 'c2')));
        st.h.at(lift(c.x0, c.y0, 0.05));
        Sc.invalidate();
      };
      const drawFallback = () => {
        st.v3.replaceChildren();
        const c = st.cur, f = L.fig(st.v3, { x: [-2.2, 2.2], y: [-2.2, 2.2], equal: true, axes: false, grid: false, maxH: 420 });
        f.raster((x, y) => { const r = Math.hypot(x, y); if (r > RR || (c.mode === 0 && r < c.a)) return 0; return 0.12 + 0.76 * c.fH(x, y) / H; }, { cmap: 'seq', res: 3 });
        f.circle(0, 0, RR, { c: 'c3', w: 2.4 }); if (c.mode === 0) f.circle(0, 0, c.a, { c: 'c2', w: 2.4 });
        c.sim.paths.forEach((p, i) => f.line(p.filter((_, j) => j % 2 === 0).map((q) => [q[0], q[1]]), { c: i === 0 ? 'hl' : 'c1', w: i === 0 ? 2 : 0.8, op: i === 0 ? 1 : 0.45 }));
        c.sim.res.forEach((q) => f.dot(q.x, q.y, { c: q.side === 1 ? 'c3' : 'c2', r: 2.4, layer: 'main' }));
        f.handle(c.x0, c.y0, { c: 'hl', label: T('starting point', '出発点'), bounds: [-2, 2, -2, 2], onDrag: (X, Y) => { const [x, y] = inside(st.cur.mode, st.cur.a, X, Y); ctx.set('x0', snap(x), true); ctx.set('y0', snap(y)); } });
        L.setText(st.cap1, T(tx`The same paths seen from above, on a shading of ${c.mode === 0 ? tx`\(u\)` : tx`\(v\)`}. Drag the gold point.`, tx`同じ経路を上から見たもので、${c.mode === 0 ? tx`\(u\)` : tx`\(v\)`} で色づけしています。金色の点をドラッグしてください。`));
      };

      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.82, maxH: 500, camera: [3.6, -4.9, 3.9], target: [0, 0, 0.45], fov: 34,
        label: T('Brownian paths on the graph of a harmonic function over an annulus or a disc. Drag the gold point to move the start; drag elsewhere to rotate.', '環状領域または円板の上の調和関数のグラフに描いたブラウン運動の経路の 3D 図。金色の点で出発点を動かし、それ以外の場所をドラッグすると回転します。'),
        init(Sc) {
          st.flat = false; st.S3 = Sc; st.annA = null;
          const col = (u, w, p) => Sc.cmap.seq(0.12 + 0.7 * clamp(p[2] / H, 0, 1));
          st.ann = Sc.surface((u, w) => [u, w, 0], { u: [0, 1], v: [0, TAU], nu: 56, nv: 140, colour: col, rough: 0.5, coat: 0.3 });
          st.disc = Sc.surface((u, w) => { const r = RR * u; return [r * Math.cos(w), r * Math.sin(w), H * (1 - u * u)]; }, { u: [0, 1], v: [0, TAU], nu: 56, nv: 140, colour: col, rough: 0.5, coat: 0.3 });
          st.inner = Sc.tube(circ(0.5, 0), { c: 'c2', r: 0.024, closed: true, glow: 0.2 });
          st.outer = Sc.tube(circ(RR, H), { c: 'c3', r: 0.024, closed: true, glow: 0.2 });
          st.paths = Sc.lines([], { c: 'c1', opacity: 0.85 });
          st.gold = Sc.tube([[0, 0, 0], [0.01, 0, 0]], { c: 'hl', r: 0.014, glow: 0.2 });
          st.exits = Sc.points([[0, 0, 0]], { r: 0.026, max: NP, colours: [Sc.colour('c3')] });
          st.h = Sc.handle([1, 0, 0.5], { c: 'hl', r: 0.07, label: tx`\(x_0\)`, plane: [[0, 0, 1], [0, 0, 0]], onDrag: (q) => {
            // follow the pointer ray from the camera down to the graph itself
            const C = Sc.camera.position, d = [q.x - C.x, q.y - C.y, q.z - C.z];
            const P = (s) => [C.x + s * d[0], C.y + s * d[1], C.z + s * d[2]];
            const gap = (s) => { const p = P(s); return p[2] - st.cur.fH(p[0], p[1]); };
            let s0 = 0.2, s1 = null; for (let s = 0.2; s <= 1.6; s += 0.02) { if (gap(s) <= 0) { s1 = s; break; } s0 = s; }
            let X = q.x, Y = q.y;
            if (s1 !== null) { for (let i = 0; i < 30; i++) { const m = 0.5 * (s0 + s1); if (gap(m) > 0) s0 = m; else s1 = m; } const p = P(s1); X = p[0]; Y = p[1]; }
            const [x, y] = inside(st.cur.mode, st.cur.a, X, Y), xs = snap(x), ys = snap(y);
            ctx.set('x0', xs, true); ctx.set('y0', ys);
            return lift(xs, ys, 0.05);
          } });
          apply(); Sc.fitStage?.();
        },
        update() { apply(); },
        fallback() { st.flat = true; setTimeout(() => drawFallback(), 0); },
      });
      if (st.flat) drawFallback();
    },
  };

  /* ================= 2. the doubling strategy: where optional stopping fails ================= */
  const GAMES = [[0.5, ['a fair coin', '公平なコイン']], [18 / 37, ['red at European roulette', 'ヨーロッパ式ルーレットの赤']], [18 / 38, ['red at American roulette', 'アメリカ式ルーレットの赤']]];
  const Ylog = (w) => (w >= 0 ? Math.log2(1 + w) : -Math.log2(1 - w));
  D['mg-doubling'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const gi = clamp(Math.round(v.game), 0, 2), p = GAMES[gi][0], q = 1 - p, n = clamp(Math.round(v.n), 1, 20);
      const Hs = histories(p, n);
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1);
      L.setText(cap1, T(tx`All \(${n + 1}\) possible histories of the gambler's fortune \(X_k\) over \(${n}\) rounds of ${GAMES[gi][1][0]}, each drawn with width growing with its probability. The vertical scale is logarithmic: height \(-k\) means a loss of \(2^k-1\).`, tx`${GAMES[gi][1][1]}で \(${n}\) 回賭けたときの資産 \(X_k\) のありうる \(${n + 1}\) 通りの履歴を、確率が大きいほど太く描いています。縦軸は対数目盛で、高さ \(-k\) は損失 \(2^k-1\) を表します。`));
      const ticks = [[1, '+1'], [0, '0']]; const stepT = n <= 8 ? 1 : n <= 14 ? 2 : 4; for (let k = stepT; k <= n; k += stepT) { const L2 = 2 ** k - 1; ticks.push([-k, '−' + (L2 < 1e4 ? L2.toLocaleString('en-US') : L2 < 1e6 ? (L2 / 1e3).toFixed(1) + 'k' : (L2 / 1e6).toFixed(2) + 'M')]); }
      const f = L.fig(c1, { x: [0, n], y: [-n - 0.4, 1.7], aspect: 0.82, maxH: 400, xlabel: T(tx`round \(k\)`, tx`回 \(k\)`), ylabel: tx`\(X_k\)`, ticksY: ticks, ticksX: L.seq(n + 1, (k) => k).filter((k) => k % stepT === 0).map((k) => [k, String(k)]) });
      f.hline(0, { c: 'muted', w: 1, layer: 'under' });
      const cap2 = L.h('p', 'lab-cap', c2);
      L.setText(cap2, T(tx`The mean of the stopped fortune \(\mathbb E X_{\tau\wedge k}=1-(2q)^k\) against \(k\), with the chance \(1-q^k\) of having won by round \(k\). Without a limit the gambler wins 1 almost surely, yet every \(\mathbb E X_{\tau\wedge k}\) is ${p === 0.5 ? '0' : 'negative'}.`, tx`止めた資産の平均 \(\mathbb E X_{\tau\wedge k}=1-(2q)^k\) を \(k\) に対して描き、\(k\) 回目までに勝っている確率 \(1-q^k\) も重ねています。上限がなければほとんど確実に 1 勝ちますが、どの \(\mathbb E X_{\tau\wedge k}\) も${p === 0.5 ? ' 0 ' : '負'}です。`));
      const Emin = Math.min(-0.2, meanStopped(p, n)), Lo = Emin - 0.15 * (1.2 - Emin);
      const g = L.fig(c2, { x: [0, n], y: [Lo, 1.25], aspect: 0.82, maxH: 400, xlabel: T(tx`round \(k\)`, tx`回 \(k\)`), ticksX: L.seq(n + 1, (k) => k).filter((k) => k % stepT === 0).map((k) => [k, String(k)]) });
      g.hline(1, { c: 'hl', w: 1.8, dash: '6 4', layer: 'main' });
      g.text(0.15, 1, tx`\(X_\tau=1\)`, { anchor: 'start', dy: -6, small: true, c: 'hl', layer: 'main' });
      g.hline(0, { c: 'muted', w: 1, layer: 'under' });
      const bar = L.h('div', '', ctx.host);
      const draw = (kk) => {
        f.clear('main'); g.clear('over');
        Hs.forEach((h) => {
          const pts = h.w.slice(0, kk + 1).map((w, i) => [i, Ylog(w)]);
          const ruin = h.j === 0;
          f.line(pts, { c: ruin ? 'c2' : 'c1', w: ruin ? 2.4 : 0.9 + 7 * Math.sqrt(h.prob), op: ruin ? 1 : 0.85, layer: 'main' });
        });
        if (kk === n) f.text(n - 1.5 * n / 10, -n + 0.2 * n / 10, tx`\(-(2^{${n}}-1)\)`, { anchor: 'end', dy: 4, small: true, c: 'c2', layer: 'main' });
        f.dot(kk, Ylog(-(2 ** kk - 1)), { c: 'c2', r: 4.5, layer: 'main' });
        const E = L.seq(kk + 1, (k) => [k, meanStopped(p, k)]), Pw = L.seq(kk + 1, (k) => [k, 1 - q ** k]);
        g.line(Pw, { c: 'c3', w: 2, layer: 'over' }); g.line(E, { c: 'c4', w: 2.6, layer: 'over' });
        g.dot(kk, meanStopped(p, kk), { c: 'c4', r: 5, layer: 'over' }); g.dot(kk, 1 - q ** kk, { c: 'c3', r: 4, layer: 'over' });
      };
      ctx.state.anim = L.animator(bar, (dt, t, lab) => { const kk = Math.min(n, Math.floor(t * 2.2)); draw(kk); lab.textContent = T(`round ${kk} of ${n}`, `${n} 回中 ${kk} 回目`); return kk < n; }, { autoplay: false, once: true, initialT: 999, playLabel: T('Play the rounds', '回を進める') });
      L.legend(ctx.host, [{ c: 'c1', label: T('histories that stop with a win, width by probability', '勝って止まる履歴（太さは確率）') }, { c: 'c2', label: T('the losing streak', '負け続ける履歴') }, { c: 'c4', label: T(tx`\(\mathbb E X_{\tau\wedge k}\)`, tx`\(\mathbb E X_{\tau\wedge k}\)`) }, { c: 'c3', label: T(tx`\(P(\tau\le k)=1-q^k\)`, tx`\(P(\tau\le k)=1-q^k\)`) }]);
      const sim = simDoubling(p, n, 20000, 7 + n);
      ctx.readout([
        { k: T(tx`win probability \(p\)`, tx`勝つ確率 \(p\)`), v: `\\(${nt(p, 4)}\\)` },
        { k: T(tx`ruin probability \(q^n\)`, tx`破産する確率 \(q^n\)`), v: `\\(${sci(q ** n)}\\)` },
        { k: T(tx`loss when ruined \(2^n-1\)`, tx`破産したときの損失 \(2^n-1\)`), v: `\\(${(2 ** n - 1).toLocaleString('en-US').replace(/,/g, '{,}')}\\)`, tone: 'warn' },
        { k: tx`\(\mathbb E X_{\tau\wedge n}=1-(2q)^n\)`, v: `\\(${nt(meanStopped(p, n), 4)}\\)`, tone: 'key' },
        { k: T(tx`mean of 20000 simulated gamblers`, tx`20000 人のシミュレーションの平均`), v: `\\(${nt(sim, 3)}\\)` },
        { k: T(tx`mean rounds played \(\mathbb E[\tau\wedge n]\)`, tx`平均の回数 \(\mathbb E[\tau\wedge n]\)`), v: `\\(${nt(meanDuration(p, n), 3)}\\)` },
      ], p === 0.5
        ? T(tx`A sure gain of 1 and a rare loss of \(2^n-1\) balance exactly. Letting \(n\to\infty\) gives \(X_\tau=1\) while \(\mathbb E X_{\tau\wedge n}=0\) for every \(n\): the stopped fortunes are not uniformly integrable, so optional stopping does not apply to \(\tau\). When \(q^n\) is far below \(1/20000\) the simulation rarely sees a ruin and its mean sits near 1, which is exactly how the strategy fools people.`, tx`確実な 1 の勝ちと、まれな \(2^n-1\) の損失がちょうど釣り合います。\(n\to\infty\) とすると \(X_\tau=1\) ですが、どの \(n\) でも \(\mathbb E X_{\tau\wedge n}=0\) です。止めた資産は一様可積分でないので、\(\tau\) には任意停止定理が使えません。\(q^n\) が \(1/20000\) よりずっと小さいと、シミュレーションではめったに破産が起きず平均は 1 近くになります。この戦略が人をだますのはまさにこのためです。`)
        : T(tx`Against the house \(2q>1\), so \((2q)^n\) grows and the mean loss grows with every round the gambler can afford: the doubling strategy turns a small edge for the house into an unbounded one.`, tx`胴元に不利な賭けでは \(2q>1\) なので \((2q)^n\) は増え、賭けを続けられる回数が増えるほど平均の損失も増えます。倍賭け戦略は胴元の小さな優位を際限のないものに変えます。`));
    },
  };

  /* ================= 3. Polya's urn ================= */
  const PN = 400, PC = 3000, PSHOW = 30;
  D['mg-polya'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const r0 = clamp(Math.round(v.r0), 1, 6), b0 = clamp(Math.round(v.b0), 1, 6), seed = Math.round(v.seed), s0 = r0 + b0;
      const key = `${r0}|${b0}|${seed}`;
      if (st.key !== key) { st.key = key; st.U = polya(r0, b0, PN, PC, seed); }
      const U = st.U;
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The red fraction \(X_n\) of ${PSHOW} urns that start with \(${r0}\) red and \(${b0}\) blue balls. Each path is a martingale and settles down; different urns settle at different limits. Drag the gold slice to choose \(n\).`, tx`赤 \(${r0}\) 個、青 \(${b0}\) 個から始める ${PSHOW} 個の壺の赤の割合 \(X_n\) です。どの経路もマルチンゲールで、やがて落ち着きますが、落ち着く値は壺ごとに違います。金色の断面をドラッグして \(n\) を選んでください。`));
      const f = L.fig(c1, { x: [0, PN], y: [0, 1], aspect: 0.82, maxH: 400, xlabel: T(tx`draws \(n\)`, tx`取り出した回数 \(n\)`), ylabel: tx`\(X_n\)` });
      const cap2 = L.h('p', 'lab-cap', c2);
      const bar = L.h('div', '', ctx.host);
      const gHost = L.h('div', '', c2);
      const peak = Math.max(...L.seq(199, (i) => betaPdf((i + 1) / 200, r0, b0)));

      const drawSlice = (n) => {
        n = clamp(Math.round(n), 1, PN);
        L.setText(cap2, T(tx`Histogram of \(X_{${n}}\) over all ${PC} urns, against the \(\mathrm{Beta}(${r0},${b0})\) density of the limit \(X_\infty\).`, tx`${PC} 個すべての壺での \(X_{${n}}\) のヒストグラムと、極限 \(X_\infty\) の \(\mathrm{Beta}(${r0},${b0})\) 分布の密度です。`));
        const xs = L.seq(PC, (k) => U.x(k, n)), s = s0 + n;
        let bars;
        if (n < 40) { const cnt = new Map(); for (let k = 0; k < PC; k++) { const R = U.red[k * (PN + 1) + n]; cnt.set(R, (cnt.get(R) || 0) + 1); } bars = [...cnt].map(([R, c]) => [R / s - 0.5 / s, 1 / s, (c / PC) * s]); }
        else { const nb = 40, cnt = new Array(nb).fill(0); xs.forEach((x) => { cnt[Math.min(nb - 1, Math.floor(x * nb))]++; }); bars = cnt.map((c, i) => [i / nb, 1 / nb, (c / PC) * nb]); }
        const want = Math.max(peak, ...bars.map((b) => b[2])) * 1.12, top = Math.min(8, want);
        gHost.replaceChildren();
        const g = L.fig(gHost, { x: [0, 1], y: [0, top], aspect: 0.82, maxH: 400, xlabel: tx`\(X_n\)`, ylabel: T('density', '密度') });
        bars.forEach(([x, w, h]) => g.rect(x, 0, w, Math.min(h, top), { c: 'c1', fo: 0.45, w: 0.6, layer: 'under' }));
        if (n < 40) for (let k = 0; k <= n; k++) g.dot((r0 + k) / s, Math.min(top, betaBinom(k, n, r0, b0) * s), { c: 'c4', r: 2.6, hollow: true, layer: 'over' });
        g.line(L.sample(0.002, 0.998, 240, (x) => Math.min(top, betaPdf(x, r0, b0))), { c: 'c2', w: 2.4, layer: 'main' });
        g.vline(r0 / s0, { c: 'ink', w: 1.2, dash: '5 4', layer: 'main' });
        f.clear('under');
        f.hline(r0 / s0, { c: 'ink', w: 1.3, dash: '5 4', layer: 'under' });
        f.vline(n, { c: 'hl', w: 1.8, layer: 'under' });
        const m = xs.reduce((a, b) => a + b, 0) / PC, vv = xs.reduce((a, b) => a + (b - m) ** 2, 0) / (PC - 1);
        ctx.readout([
          { k: tx`\(n\)`, v: `\\(${n}\\)` },
          { k: T(tx`mean of \(X_n\): urns / \(X_0\)`, tx`\(X_n\) の平均：壺 / \(X_0\)`), v: `\\(${nt(m, 3)}\\ /\\ ${nt(r0 / s0, 3)}\\)`, tone: 'key' },
          { k: T(tx`variance of \(X_n\): urns / exact`, tx`\(X_n\) の分散：壺 / 厳密`), v: `\\(${nt(vv, 4)}\\ /\\ ${nt(varAt(r0, b0, n), 4)}\\)` },
          { k: T(tx`variance of \(X_\infty\sim\mathrm{Beta}(${r0},${b0})\)`, tx`\(X_\infty\sim\mathrm{Beta}(${r0},${b0})\) の分散`), v: `\\(${nt(varLimit(r0, b0), 4)}\\)` },
          ...(want > 8 ? [{ k: T('density axis', '密度の軸'), v: T('clipped at 8', '8 で切っています') }] : []),
        ], r0 === 1 && b0 === 1
          ? T(tx`Starting from one ball of each color, \(X_n\) is uniform on \(\{1/(n+2),\dots,(n+1)/(n+2)\}\) at every \(n\), and the limit is uniform on \([0,1]\).`, tx`各色 1 個から始めると、どの \(n\) でも \(X_n\) は \(\{1/(n+2),\dots,(n+1)/(n+2)\}\) 上の一様分布で、極限は \([0,1]\) 上の一様分布です。`)
          : T(tx`The mean stays at \(X_0=${nt(r0 / s0, 3)}\) for every \(n\), as a martingale's must, while the variance grows to its limit as \(n/(n+${s0})\): the early draws decide where each urn settles.`, tx`平均はマルチンゲールらしく、どの \(n\) でも \(X_0=${nt(r0 / s0, 3)}\) のままです。分散は \(n/(n+${s0})\) の割合で極限へ増えていきます。どこに落ち着くかは最初のほうの取り出しで決まります。`));
      };
      const drawPaths = (upto) => {
        f.clear('main');
        for (let k = 1; k < PSHOW; k++) f.line(L.seq(Math.floor(upto) + 1, (i) => [i, U.x(k, i)]), { c: 'c1', w: 1, op: 0.45, layer: 'main' });
        f.line(L.seq(Math.floor(upto) + 1, (i) => [i, U.x(0, i)]), { c: 'hl', w: 2.2, layer: 'main' });
        f.text(PN, r0 / s0, tx`\(X_0\)`, { anchor: 'end', dx: -10, dy: -6, small: true, layer: 'main' });
      };
      drawPaths(PN);
      f.handle(v.n, 0.04, { c: 'hl', axis: 'x', bounds: [1, PN, 0.04, 0.04], label: T('the slice n', '断面 n'), onDrag: (x) => { const n = clamp(Math.round(x), 1, PN); ctx.set('n', n, true); drawSlice(n); } });
      drawSlice(v.n);
      st.anim = L.animator(bar, (dt, t, lab) => { const u = Math.min(PN, 8 + t * 110); drawPaths(u); lab.textContent = T(`${Math.floor(u)} draws`, `${Math.floor(u)} 回`); return u < PN; }, { autoplay: false, once: true, initialT: 999, playLabel: T('Run the urns', '壺を動かす') });
      L.legend(ctx.host, [{ c: 'hl', label: T('one urn', '1 つの壺') }, { c: 'c1', label: T('other urns', 'ほかの壺') }, { c: 'c2', label: T('Beta density of the limit', '極限のベータ密度') }].concat(v.n < 40 ? [{ c: 'c4', kind: 'dot', label: T('exact beta-binomial law', '厳密なベータ二項分布') }] : []));
    },
  };
})();
