'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * A seeded generator (mulberry32); plain Monte Carlo estimates of pi with their exact per-sample variances;
   * the 2D Ising model sampled by single-spin Metropolis or by Wolff clusters, with the autocorrelation function
   * and the integrated autocorrelation time; importance sampling of a Gaussian tail with a shifted Gaussian proposal,
   * whose per-sample second moment is exactly e^{mu^2} Q(a + mu).
   */
  function rng(seed) {
    let a = (seed * 2654435761) >>> 0 || 1;
    return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  // per-sample standard deviations of the two estimators of pi
  const SIG_HIT = Math.sqrt(16 * (PI / 4) * (1 - PI / 4)), SIG_MEAN = Math.sqrt(32 / 3 - PI * PI);
  const sample = (method, u) => (method === 0 ? (u() ** 2 + u() ** 2 <= 1 ? 4 : 0) : 4 * Math.sqrt(1 - u() ** 2));
  // one run up to Nmax: the first `keep` samples, the running mean on a geometric grid, and the exact partial sums at
  // N = round(10^(k/10)), the values the N slider can take
  const gridN = (k) => Math.round(Math.pow(10, k / 10));
  function piRun(method, Nmax, seed, keep = 0) {
    const u = rng(seed), pts = [], trace = [], sums = {}; let s = 0, next = 1, k = 10, gn = gridN(k);
    for (let i = 1; i <= Nmax; i++) {
      let y;
      if (method === 0) { const x = u(), z = u(); y = x * x + z * z <= 1 ? 4 : 0; if (i <= keep) pts.push([x, z, y > 0]); }
      else { const x = u(); y = 4 * Math.sqrt(1 - x * x); if (i <= keep) pts.push([x, y / 4, true]); }
      s += y;
      if (i >= next) { trace.push([i, s / i]); next = Math.max(next + 1, Math.ceil(next * 1.06)); }
      while (i === gn) { sums[k] = s; k++; gn = gridN(k); }
    }
    return { est: s / Nmax, pts, trace, sums, at: (kk) => sums[kk] / gridN(kk) };
  }
  // 2D Ising, periodic L x L, J = 1, k = 1; spins as Int8 values in a plain array
  const TC = 2 / Math.log(1 + Math.SQRT2);
  const onsagerM = (Tk) => (Tk >= TC ? 0 : Math.pow(1 - Math.pow(Math.sinh(2 / Tk), -4), 1 / 8));
  function ising(Tk, Ln, algo, sweeps, seed, start = 'hot') {
    const N = Ln * Ln, u = rng(seed), s = new Int8Array(N), NB = new Int32Array(4 * N);
    for (let i = 0; i < N; i++) {
      s[i] = start === 'cold' ? 1 : u() < 0.5 ? 1 : -1;
      const x = i % Ln, y = (i - x) / Ln;
      NB[4 * i] = y * Ln + ((x + 1) % Ln); NB[4 * i + 1] = y * Ln + ((x + Ln - 1) % Ln); NB[4 * i + 2] = ((y + 1) % Ln) * Ln + x; NB[4 * i + 3] = ((y + Ln - 1) % Ln) * Ln + x;
    }
    const a1 = Math.exp(-4 / Tk), a2 = Math.exp(-8 / Tk), padd = 1 - Math.exp(-2 / Tk);
    let M = 0; for (let i = 0; i < N; i++) M += s[i];
    const m = new Float64Array(sweeps), e = new Float64Array(sweeps); let clusters = 0;
    const stack = new Int32Array(N);
    for (let t = 0; t < sweeps; t++) {
      if (algo === 0) {
        for (let k = 0; k < N; k++) {
          const i = (u() * N) | 0, b = 4 * i, h = s[NB[b]] + s[NB[b + 1]] + s[NB[b + 2]] + s[NB[b + 3]], dE = 2 * s[i] * h;
          if (dE <= 0 || u() < (dE === 4 ? a1 : a2)) { s[i] = -s[i]; M += 2 * s[i]; }
        }
      } else {
        // Wolff: grow clusters until about N spins have been flipped, so one step costs about one sweep
        let flipped = 0;
        while (flipped < N) {
          const i0 = (u() * N) | 0, sg = s[i0]; let top = 0, size = 1; stack[top++] = i0; s[i0] = -sg;
          while (top) { const b = 4 * stack[--top]; for (let k = 0; k < 4; k++) { const j = NB[b + k]; if (s[j] === sg && u() < padd) { s[j] = -sg; stack[top++] = j; size++; } } }
          M -= 2 * sg * size; flipped += size; clusters++;
        }
      }
      let E = 0; for (let i = 0; i < N; i++) E -= s[i] * (s[NB[4 * i]] + s[NB[4 * i + 2]]);
      m[t] = Math.abs(M) / N; e[t] = E / N;
    }
    return { s, m: Array.from(m), e: Array.from(e), N, clusters };
  }
  // normalized autocorrelation of a series (after discarding burn) up to lag kmax, and the integrated time
  function autocorr(x, kmax) {
    const n = x.length, mean = x.reduce((a, b) => a + b, 0) / n; let v = 0;
    for (const a of x) v += (a - mean) ** 2; v /= n;
    const C = [1];
    for (let k = 1; k <= kmax && k < n - 1; k++) { let c = 0; for (let i = 0; i < n - k; i++) c += (x[i] - mean) * (x[i + k] - mean); C.push(v > 0 ? c / (n - k) / v : 0); }
    // integrated time with Sokal's self-consistent window W >= 5 tau
    let tau = 0.5;
    for (let k = 1; k < C.length; k++) { tau += C[k]; if (k >= 5 * tau) break; }
    return { C, tau: Math.max(0.5, tau), mean, v };
  }

  // standard normal tail Q(x) = P(X > x), accurate in the far tail (continued-fraction erfc)
  function erfc(x) {
    const z = Math.abs(x), t = 1 / (1 + 0.5 * z);
    const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
    return x >= 0 ? r : 2 - r;
  }
  function Qn(x) {
    if (x < 5) return 0.5 * erfc(x / Math.SQRT2);
    // Laplace continued fraction for the far tail
    let f = x; for (let k = 40; k >= 1; k--) f = x + k / f;
    return Math.exp(-x * x / 2) / Math.sqrt(2 * PI) / f;
  }
  const phi = (x) => Math.exp(-x * x / 2) / Math.sqrt(2 * PI);
  // relative standard error per sample of the importance estimator of Q(a) with proposal N(mu, 1)
  const isVar = (a, mu) => Math.exp(mu * mu) * Qn(a + mu) - Qn(a) ** 2;
  const isRel = (a, mu) => Math.sqrt(Math.max(0, isVar(a, mu))) / Qn(a);
  function isRun(a, mu, N, seed) {
    const u = rng(seed), xs = [], trace = []; let s = 0, s2 = 0, hits = 0, next = 1;
    for (let i = 1; i <= N; i++) {
      const g = Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * PI * u()), x = mu + g, w = x > a ? Math.exp(-mu * x + (mu * mu) / 2) : 0;
      s += w; s2 += w * w; if (w > 0) hits++;
      if (i <= 400) xs.push([x, w]);
      if (i >= next) { const m = s / i, se = Math.sqrt(Math.max(0, s2 / i - m * m) / i); trace.push([i, m, se]); next = Math.max(next + 1, Math.ceil(next * 1.08)); }
    }
    const m = s / N, se = Math.sqrt(Math.max(0, s2 / N - m * m) / N);
    trace.push([N, m, se]);
    return { est: m, se, hits, xs, trace };
  }
  // the proposal mean that minimizes the variance: 2 mu = phi(a + mu)/Q(a + mu), by bisection
  function bestMu(a) { let lo = 0, hi = a + 3; for (let k = 0; k < 80; k++) { const m = (lo + hi) / 2, g = 2 * m - phi(a + m) / Qn(a + m); if (g > 0) hi = m; else lo = m; } return (lo + hi) / 2; }

  const M = { rng, SIG_HIT, SIG_MEAN, sample, gridN, piRun, TC, onsagerM, ising, autocorr, erfc, Qn, phi, isVar, isRel, isRun, bestMu };
  (window.LabModels = window.LabModels || {})['monte-carlo-methods'] = M;

  /* ================= 1. estimating pi: the error falls as one over root N ================= */
  const RUNS = {}, CLOUD = {};
  const runOf = (method, seed) => (RUNS[method + ':' + seed] ||= piRun(method, 1e6, seed, 2500));
  // errors of 12 independent runs at every half decade up to 10^5, for the scatter
  const cloudOf = (method) => (CLOUD[method] ||= L.seq(12, (j) => piRun(method, 1e5, 1000 + j)));
  const NTK = [[1, '10'], [2, '100'], [3, '10³'], [4, '10⁴'], [5, '10⁵'], [6, '10⁶']];
  D['mcm-sqrt-n'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const method = Math.round(v.method), k = Math.round(v.logN * 10), N = gridN(k), R = runOf(method, Math.round(v.seed)), est = R.at(k), sig = method === 0 ? SIG_HIT : SIG_MEAN, se = sig / Math.sqrt(N);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, method === 0
        ? T(tx`Hit or miss: throw points uniformly into the unit square and count those inside the quarter circle. Each point is a coin with \(P(\text{hit})=\pi/4\), so four times the hit fraction estimates \(\pi\). Up to 2500 of the points are drawn.`, tx`当たり外れ法：単位正方形に一様に点を投げ、4 分の 1 円の内側の点を数えます。各点は \(P(\text{当たり})=\pi/4\) の硬貨なので、当たりの割合の 4 倍が \(\pi\) の推定値になります。点は最大 2500 個まで描いています。`)
        : T(tx`Sample mean: pick \(x\) uniformly in \([0,1]\) and average \(4\sqrt{1-x^2}\), whose mean is \(\pi\). Each stick is one sample's height. Using the function's value instead of a yes or no throws away less information, so the variance per sample is smaller.`, tx`標本平均法：\([0,1]\) から一様に \(x\) を選び、平均が \(\pi\) である \(4\sqrt{1-x^2}\) を平均します。各棒が 1 つの標本の高さです。当たり外れではなく関数の値を使うので、捨てる情報が少なく、1 標本あたりの分散が小さくなります。`));
      const f = L.fig(c1, { x: [0, 1], y: [0, 1], equal: true, maxH: 400, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
      f.area(L.sample(0, 1, 120, (x) => [x, Math.sqrt(1 - x * x)]), { c: 'c1', fo: 0.08, base: 0, layer: 'under' });
      f.line(L.sample(0, 1, 160, (x) => [x, Math.sqrt(Math.max(0, 1 - x * x))]), { c: 'ink', w: 2, layer: 'main' });
      const shown = Math.min(N, R.pts.length), runL = L.h('p', 'lab-cap', c1);
      let drawn = 0, hits = 0, sum = 0;
      const draw = (m) => {
        if (m < drawn) { f.clear('over'); drawn = 0; hits = 0; sum = 0; }
        for (let i = drawn; i < m; i++) {
          const [x, y, hit] = R.pts[i]; if (hit) hits++; sum += 4 * y;
          if (method === 0) f.dot(x, y, { c: hit ? 'c1' : 'c2', r: shown > 600 ? 2 : 2.6, layer: 'over' });
          else if (i < 400) f.seg([x, 0], [x, y], { c: 'c3', w: 1, op: 0.55, layer: 'over' });
        }
        drawn = m;
        const e = m > 0 ? (method === 0 ? (4 * hits) / m : sum / m) : 0;
        L.setText(runL, T(tx`After \(${m}\) samples: estimate \(${fmt(e, 4)}\).`, tx`\(${m}\) 個の標本で推定値 \(${fmt(e, 4)}\) です。`));
      };
      L.h('p', 'lab-cap', c2, T(tx`The running estimate against the number of samples (logarithmic), with the band \(\pi\pm2\sigma/\sqrt n\) that should hold it about 95% of the time.`, tx`標本数（対数）に対する推定値の推移です。帯 \(\pi\pm2\sigma/\sqrt n\) の中に、およそ 95% の確率で入るはずです。`));
      const g = L.fig(c2, { x: [1, 6], y: [2.6, 3.7], aspect: 0.5, maxH: 220, ticksX: NTK, xlabel: T(tx`samples \(n\)`, tx`標本数 \(n\)`), ylabel: T('estimate', '推定値') });
      g.area([...L.sample(1, 6, 80, (s) => [s, PI + (2 * sig) / Math.pow(10, s / 2)]), ...L.sample(6, 1, 80, (s) => [s, PI - (2 * sig) / Math.pow(10, s / 2)])].map(([x, y]) => [x, clamp(y, 2.6, 3.7)]), { c: 'c3', fo: 0.18, base: 2.6 });
      g.hline(PI, { c: 'muted', dash: '4 4' });
      g.line(R.trace.filter((p) => p[0] >= 10).map(([i, m]) => [Math.log10(i), clamp(m, 2.6, 3.7)]), { c: 'c1', w: 1.8 });
      g.vline(Math.log10(N), { c: 'hl', dash: '3 3' }); g.dot(Math.log10(N), clamp(est, 2.6, 3.7), { c: 'hl', r: 5.5 });
      L.h('p', 'lab-cap', c2, T(tx`Size of the error against \(N\) for twelve independent runs (dots) and for this run (gold), on logarithmic axes. They scatter about the line \(\sigma/\sqrt N\), of slope \(-1/2\): a hundred times the work buys one more digit.`, tx`独立な 12 回の試行（点）とこの試行（金色）の誤差の大きさを、\(N\) に対して両対数で描いています。点は傾き \(-1/2\) の直線 \(\sigma/\sqrt N\) の周りに散らばります。仕事を 100 倍にして、ようやく 1 桁よくなります。`));
      const h = L.fig(c2, { x: [1, 6], y: [-4.5, 0.5], aspect: 0.5, maxH: 220, ticksX: NTK, ticksY: [[0, '1'], [-1, '0.1'], [-2, '10⁻²'], [-3, '10⁻³'], [-4, '10⁻⁴']], xlabel: tx`\(N\)`, ylabel: tx`\(|\hat\pi_N-\pi|\)` });
      h.line([[1, Math.log10(sig / Math.sqrt(10))], [6, Math.log10(sig / 1000)]], { c: 'c3', w: 2, dash: '6 4' });
      for (const r of cloudOf(method)) for (let kk = 10; kk <= 50; kk += 5) { const err = Math.abs(r.at(kk) - PI); if (err > 0) h.dot(kk / 10, Math.max(-4.5, Math.log10(err)), { c: 'c1', r: 2.4, op: 0.6 }); }
      const err = Math.abs(est - PI); h.dot(k / 10, Math.max(-4.5, Math.log10(Math.max(err, 1e-6))), { c: 'hl', r: 6 });
      L.legend(ctx.host, [{ c: 'c1', label: T('running estimate; independent runs', '推定値の推移、独立な試行') }, { c: 'c3', kind: 'fill', label: T(tx`\(\pm2\sigma/\sqrt n\) band and \(\sigma/\sqrt N\) line`, tx`\(\pm2\sigma/\sqrt n\) の帯と \(\sigma/\sqrt N\) の直線`) }, { c: 'hl', kind: 'dot', label: T(tx`this run at \(N\)`, tx`この試行の \(N\) での値`) }]);
      ctx.state.anim = L.animator(ctx.host, (dt, t, lab) => {
        const m = Math.min(shown, Math.round(shown * Math.min(1, t / 5) ** 2)); draw(m);
        lab.textContent = T(`${m} points`, `${m} 点`); return t < 5;
      }, { autoplay: false, initialT: 5, duration: 5, once: true });
      ctx.readout([
        { k: T(tx`estimate \(\hat\pi_N\)`, tx`推定値 \(\hat\pi_N\)`), v: tx`\(${fmt(est, 5)}\)`, tone: 'key' },
        { k: T('error', '誤差'), v: err < 1e-4 ? tx`\(${fmt((est - PI) * 1e5, 2)}\times10^{-5}\)` : tx`\(${fmt(est - PI, 5)}\)` },
        { k: T(tx`standard error \(\sigma/\sqrt N\)`, tx`標準誤差 \(\sigma/\sqrt N\)`), v: se < 1e-3 ? tx`\(${fmt(se * 1e4, 3)}\times10^{-4}\)` : tx`\(${fmt(se, 4)}\)` },
        { k: T(tx`per-sample \(\sigma\)`, tx`1 標本あたりの \(\sigma\)`), v: fmt(sig, 4) },
        { k: T(tx`error in units of \(\sigma/\sqrt N\)`, tx`\(\sigma/\sqrt N\) を単位とした誤差`), v: fmt((est - PI) / se, 2), tone: Math.abs(est - PI) > 2 * se ? 'warn' : 'good' },
      ], method === 0
        ? T(tx`The sample mean on the same budget would have a per-sample \(\sigma\) of 0.893 instead of 1.642: \((1.642/0.893)^2=3.4\) times fewer samples for the same accuracy, but still the same \(1/\sqrt N\) law.`, tx`同じ予算で標本平均法を使えば、1 標本あたりの \(\sigma\) は 1.642 ではなく 0.893 です。同じ精度に必要な標本は \((1.642/0.893)^2=3.4\) 分の 1 になりますが、\(1/\sqrt N\) の法則は変わりません。`)
        : T(tx`The rate \(1/\sqrt N\) does not depend on the dimension of the integral, which is why Monte Carlo beats grids for integrals over many variables, where a grid of \(n\) points per axis needs \(n^d\) evaluations.`, tx`\(1/\sqrt N\) という速さは積分の次元によりません。そのため、多くの変数にわたる積分ではモンテカルロ法が格子に勝ちます。各軸 \(n\) 点の格子では、\(n^d\) 回の評価が必要だからです。`));
    },
  };

  /* ================= 2. Metropolis on the Ising model: equilibration, autocorrelation, critical slowing ================= */
  const SWEEPS = 2000, ISC = {};
  const isingOf = (Tk, Ln, algo, seed) => { const key = [Tk, Ln, algo, seed].join(':'); if (!ISC[key]) { const ks = Object.keys(ISC); if (ks.length > 24) delete ISC[ks[0]]; ISC[key] = ising(Tk, Ln, algo, SWEEPS, seed); } return ISC[key]; };
  // the tau(T) curves for a 16 x 16 lattice are computed in the background, one temperature per tick, once per page
  const CURVE = { pts: [[], []], done: false, busy: false, wait: new Set() };
  const CURVE_T = [1.6, 1.85, 2.05, 2.18, 2.27, 2.35, 2.45, 2.6, 2.8, 3.1, 3.4];
  function curveJob(redraw) {
    CURVE.wait.add(redraw);
    if (CURVE.busy || CURVE.done) return;
    CURVE.busy = true; let j = 0;
    const tick = () => {
      const a = j % 2, Tk = CURVE_T[(j - a) / 2], r = ising(Tk, 16, a, 4000, 500 + j, "cold");
      CURVE.pts[a].push([Tk, autocorr(r.m.slice(300), 1500).tau]); j++;
      if (j < 2 * CURVE_T.length) setTimeout(tick, 0);
      else { CURVE.done = true; CURVE.busy = false; for (const f of CURVE.wait) f(); CURVE.wait.clear(); }
    };
    setTimeout(tick, 30);
  }
  D['mcm-ising-autocorr'] = {
    render(ctx, v) {
      const Tk = v.T, Ln = v.Ln, algo = Math.round(v.algo), seed = Math.round(v.seed), R = isingOf(Tk, Ln, algo, seed);
      const burn = 400, A = autocorr(R.m.slice(burn), 1200), tau = A.tau, nEff = (SWEEPS - burn) / (2 * tau), seNaive = Math.sqrt(A.v / (SWEEPS - burn)), seTrue = Math.sqrt((2 * tau * A.v) / (SWEEPS - burn));
      const mOn = onsagerM(Tk), Em = R.e.slice(burn).reduce((a, b) => a + b, 0) / (SWEEPS - burn);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`The \(${Ln}\times${Ln}\) lattice after ${SWEEPS} sweeps, started from random spins. ${algo === 0 ? 'Metropolis tries one spin at a time and flips it with probability \\(\\min(1,e^{-\\Delta E/T})\\).' : 'Wolff grows a cluster of aligned neighbors, adding each with probability \\(1-e^{-2/T}\\), and flips it whole.'}`, tx`ランダムなスピンから始めて ${SWEEPS} スイープ後の \(${Ln}\times${Ln}\) 格子です。${algo === 0 ? 'メトロポリス法は 1 回に 1 つのスピンを試し、確率 \\(\\min(1,e^{-\\Delta E/T})\\) で反転させます。' : 'ウォルフ法は、そろった隣どうしを確率 \\(1-e^{-2/T}\\) で加えてクラスターを育て、まるごと反転させます。'}`));
      const f = L.fig(c1, { x: [0, Ln], y: [0, Ln], equal: true, axes: false, grid: false, maxH: 380 });
      f.raster((x, y) => { const i = Math.min(Ln - 1, Math.floor(x)), j = Math.min(Ln - 1, Math.floor(y)); return R.s[j * Ln + i] > 0 ? 0.75 : -0.75; }, { cmap: 'div', pixel: true });
      L.h('p', 'lab-cap', c2, T(tx`Magnetization \(|m|\) sweep by sweep. The first sweeps (shaded) are the burn-in, discarded before averaging. ${Tk < TC ? 'The dashed line is Onsager’s exact value for the infinite lattice; near \\(T_c\\) a finite lattice sits above it.' : 'Above \\(T_c\\) the infinite lattice has \\(m=0\\), but a finite lattice keeps \\(|m|>0\\), large near \\(T_c\\).'}`, tx`スイープごとの磁化 \(|m|\) です。最初のスイープ（網掛け）は平均の前に捨てる助走期間です。${Tk < TC ? '破線は無限の格子でのオンサーガーの厳密値です。\\(T_c\\) の近くでは、有限の格子の値はそれより上になります。' : '\\(T_c\\) より上では無限の格子で \\(m=0\\) ですが、有限の格子では \\(|m|>0\\) が残り、\\(T_c\\) の近くでは大きな値です。'}`));
      const g = L.fig(c2, { x: [0, SWEEPS], y: [0, 1], aspect: 0.36, maxH: 170, xlabel: T('sweep', 'スイープ'), ylabel: tx`\(|m|\)` });
      g.rect(0, 0, burn, 1, { c: 'muted', fo: 0.14, nostroke: true, layer: 'under' });
      g.line(R.m.map((y, i) => [i, y]), { c: 'c1', w: 1.2 });
      if (Tk < TC) g.hline(mOn, { c: 'ink', dash: '5 4', w: 1.4 });
      L.h('p', 'lab-cap', c2, T(tx`Autocorrelation of \(|m|\) after the burn-in, \(C(t)\), and \(e^{-t/\tau}\) with the integrated time \(\tau\). Samples closer than about \(2\tau\) sweeps apart are not independent.`, tx`助走期間後の \(|m|\) の自己相関 \(C(t)\) と、積分自己相関時間 \(\tau\) を使った \(e^{-t/\tau}\) です。およそ \(2\tau\) スイープより近い標本どうしは独立ではありません。`));
      const tmax = Math.max(20, Math.min(1200, Math.round(8 * tau)));
      const h = L.fig(c2, { x: [0, tmax], y: [-0.2, 1.05], aspect: 0.36, maxH: 170, xlabel: T(tx`lag \(t\) (sweeps)`, tx`時間差 \(t\)（スイープ）`), ylabel: tx`\(C(t)\)` });
      h.hline(0, { c: 'muted', w: 1 });
      h.line(A.C.slice(0, tmax + 1).map((c, i) => [i, clamp(c, -0.2, 1.05)]), { c: 'c1', w: 2 });
      h.line(L.sample(0, tmax, 100, (t) => [t, Math.exp(-t / tau)]), { c: 'c2', w: 1.6, dash: '5 4' });
      L.h('p', 'lab-cap', c2, T(tx`Critical slowing: \(\tau\) against temperature for a \(16\times16\) lattice. Metropolis slows sharply at \(T_c=2.269\) (dashed), where clusters of every size appear; Wolff, which flips whole clusters, barely notices.`, tx`臨界緩和：\(16\times16\) 格子での温度に対する \(\tau\) です。メトロポリス法は、あらゆる大きさのクラスターが現れる \(T_c=2.269\)（破線）で急に遅くなります。クラスターごと反転させるウォルフ法は、ほとんど影響を受けません。`));
      const yk = [[-0.30103, '0.5'], [0, '1'], [1, '10'], [2, '100']];
      const q = L.fig(c2, { x: [1.5, 3.5], y: [-0.4, 2.3], aspect: 0.4, maxH: 180, ticksY: yk, xlabel: tx`\(T\)`, ylabel: tx`\(\tau\) (sweeps)` });
      q.vline(TC, { c: 'muted', dash: '4 4' }); q.vline(Tk, { c: 'hl', w: 1.6 });
      if (CURVE.done) { q.line(CURVE.pts[0].map(([x, y]) => [x, Math.log10(y)]), { c: 'c1', w: 2 }); q.line(CURVE.pts[1].map(([x, y]) => [x, Math.log10(y)]), { c: 'c2', w: 2 }); for (const [x, y] of CURVE.pts[0]) q.dot(x, Math.log10(y), { c: 'c1', r: 3 }); for (const [x, y] of CURVE.pts[1]) q.dot(x, Math.log10(y), { c: 'c2', r: 3 }); }
      else { q.text(2.5, 1, T('computing…', '計算中…'), { small: true, c: 'muted', layer: 'main' }); curveJob(() => { if (ctx.host.isConnected) ctx.redraw(); }); }
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`\(|m|\), \(C(t)\); Metropolis \(\tau\)`, tx`\(|m|\)、\(C(t)\)、メトロポリス法の \(\tau\)`) }, { c: 'c2', label: T(tx`\(e^{-t/\tau}\); Wolff \(\tau\)`, tx`\(e^{-t/\tau}\)、ウォルフ法の \(\tau\)`) }, { c: 'hl', label: T('this temperature', 'この温度') }]);
      ctx.readout([
        { k: T(tx`mean \(|m|\) (Onsager)`, tx`\(|m|\) の平均（オンサーガー）`), v: tx`\(${fmt(A.mean, 3)}\ (${fmt(mOn, 3)})\)` },
        { k: T('energy per spin', 'スピンあたりのエネルギー'), v: tx`\(${fmt(Em, 3)}\)` },
        { k: T(tx`integrated autocorrelation time \(\tau\)`, tx`積分自己相関時間 \(\tau\)`), v: tx`\(${fmt(tau, 1)}\) ${T('sweeps', 'スイープ')}`, tone: 'key' },
        { k: T(tx`effective independent samples \(N/2\tau\)`, tx`実効的な独立標本数 \(N/2\tau\)`), v: fmt(nEff, 0), tone: nEff < 20 ? 'warn' : undefined },
        { k: T('error of the mean: naive, true', '平均の誤差：素朴な値、真の値'), v: tx`\(${fmt(seNaive, 4)},\ ${fmt(seTrue, 4)}\)` },
      ], nEff < 20
        ? T(tx`The run holds only a handful of independent samples, so the averages and the error bars themselves are unreliable. This is critical slowing down: near the transition, local updates need about \(L^{2.17}\) sweeps to decorrelate.`, tx`この試行には独立な標本がわずかしかないので、平均も誤差棒も当てになりません。これが臨界緩和です。転移の近くでは、局所的な更新が相関を失うのに約 \(L^{2.17}\) スイープかかります。`)
        : T(tx`Treating correlated samples as independent understates the error by \(\sqrt{2\tau}=${fmt(Math.sqrt(2 * tau), 2)}\): quote \(\sigma\sqrt{2\tau/N}\), not \(\sigma/\sqrt N\).`, tx`相関のある標本を独立とみなすと、誤差を \(\sqrt{2\tau}=${fmt(Math.sqrt(2 * tau), 2)}\) 倍過小に見積もります。\(\sigma/\sqrt N\) ではなく \(\sigma\sqrt{2\tau/N}\) を示してください。`));
    },
  };

  /* ================= 3. importance sampling a rare event ================= */
  const sci = (x, d = 3) => { if (x === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(x))); return Math.abs(e) <= 2 ? fmt(x, d) : tx`${fmt(x / Math.pow(10, e), d)}\times10^{${e}}`; };
  D['mcm-importance'] = {
    render(ctx, v) {
      const a = v.a, mu = v.mu, k = Math.round(v.logN * 10), N = gridN(k), seed = Math.round(v.seed), p = Qn(a), Rn = isRun(a, mu, N, seed);
      const rel = isRel(a, mu), mb = bestMu(a), relB = isRel(a, mb), need = Math.ceil((rel / 0.01) ** 2);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`We want \(p=P(X>a)\) for a standard normal \(X\), the shaded tail. Draw from the proposal \(q=N(\mu,1)\) instead and weight each draw beyond \(a\) by \(w=\varphi(x)/q(x)=e^{-\mu x+\mu^2/2}\). The density axis is logarithmic, so the tail is visible. Drag the proposal's peak.`, tx`標準正規分布の \(X\) について、網掛けの裾 \(p=P(X>a)\) を求めます。代わりに提案分布 \(q=N(\mu,1)\) から引き、\(a\) を超えた各標本に重み \(w=\varphi(x)/q(x)=e^{-\mu x+\mu^2/2}\) を掛けます。密度の軸は対数なので、裾も見えます。提案分布の山をドラッグしてください。`));
      const x0 = -4, x1 = Math.max(a + 4, mu + 4), lphi = (x) => Math.log10(phi(x)), ylo = Math.min(-12, Math.floor(lphi(x1)) + 1);
      const f = L.fig(c1, { x: [x0, x1], y: [ylo, 0.5], aspect: 0.72, maxH: 400, xlabel: tx`\(x\)`, ylabel: tx`\(\log_{10}\) ${T('density', '密度')}` });
      f.area(L.sample(a, x1, 80, (x) => [x, lphi(x)]), { c: 'hl', fo: 0.3, base: ylo });
      f.line(L.sample(x0, x1, 200, (x) => [x, Math.max(ylo, lphi(x))]), { c: 'c1', w: 2.4 });
      f.line(L.sample(x0, x1, 200, (x) => [x, Math.max(ylo, lphi(x - mu))]), { c: 'c2', w: 2.4 });
      f.vline(a, { c: 'ink', dash: '4 4' }); f.text(a, ylo, tx`\(a\)`, { small: true, dx: 6, dy: -6, anchor: 'start', layer: 'main' });
      for (const [x, w] of Rn.xs.slice(0, 250)) if (x > x0 && x < x1) f.seg([x, ylo], [x, ylo + 0.5], { c: w > 0 ? 'c3' : 'muted', w: 1, op: w > 0 ? 0.9 : 0.35 });
      f.handle(mu, lphi(0), { c: 'c2', axis: 'x', bounds: [0, 7, lphi(0), lphi(0)], label: T(tx`proposal mean \(\mu\)`, tx`提案分布の平均 \(\mu\)`), onDrag: (x) => ctx.set('mu', clamp(Math.round(x * 20) / 20, 0, 7)) });
      L.h('p', 'lab-cap', c2, T(tx`Relative error per sample, \(\sqrt{\mathrm{Var}\,w}/p\), against \(\mu\), exactly: \(\mathrm{Var}\,w=e^{\mu^2}Q(a+\mu)-p^2\). Plain sampling (\(\mu=0\)) needs about \(1/p\) draws to see one hit; the best shift puts the proposal at the tail.`, tx`1 標本あたりの相対誤差 \(\sqrt{\mathrm{Var}\,w}/p\) を \(\mu\) に対して厳密に描いています。\(\mathrm{Var}\,w=e^{\mu^2}Q(a+\mu)-p^2\) です。そのままの抽出（\(\mu=0\)）では、1 回当たるのにおよそ \(1/p\) 回の抽出が必要です。最良のずらし方では、提案分布を裾に置きます。`));
      const lr = (m) => Math.log10(Math.max(1e-3, isRel(a, m))), ymax = Math.max(1, Math.ceil(lr(0)) + 0.3);
      const yt = []; for (let e = 0; e <= ymax; e++) yt.push([e, e === 0 ? '1' : e === 1 ? '10' : e === 2 ? '100' : '10' + ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'][e % 10]]);
      const g = L.fig(c2, { x: [0, 7], y: [0, ymax], aspect: 0.46, maxH: 210, ticksY: yt, xlabel: tx`\(\mu\)`, ylabel: tx`\(\sqrt{\mathrm{Var}\,w}/p\)` });
      g.line(L.sample(0, 7, 200, (m) => [m, clamp(lr(m), 0, ymax)]), { c: 'c2', w: 2.4 });
      g.vline(mb, { c: 'muted', dash: '4 4' }); g.dot(mu, clamp(lr(mu), 0, ymax), { c: 'hl', r: 6 });
      L.h('p', 'lab-cap', c2, T(tx`This run's estimate over the exact \(p\), against the number of draws, with its \(\pm1\) standard-error band.`, tx`この試行の推定値を厳密な \(p\) で割り、抽出回数に対して、\(\pm1\) 標準誤差の帯とともに描いています。`));
      const h = L.fig(c2, { x: [1, Math.max(2, k / 10)], y: [0, 2.5], aspect: 0.42, maxH: 190, ticksX: NTK.filter((t) => t[0] <= Math.max(2, k / 10)), xlabel: T(tx`draws \(n\)`, tx`抽出回数 \(n\)`), ylabel: tx`\(\hat p/p\)` });
      const tr = Rn.trace.filter((t) => t[0] >= 10);
      if (tr.length > 1) {
        h.area([...tr.map(([i, m, se]) => [Math.log10(i), clamp((m + se) / p, 0, 2.5)]), ...tr.slice().reverse().map(([i, m, se]) => [Math.log10(i), clamp((m - se) / p, 0, 2.5)])], { c: 'c3', fo: 0.2, base: 0 });
        h.line(tr.map(([i, m]) => [Math.log10(i), clamp(m / p, 0, 2.5)]), { c: 'c1', w: 2 });
      }
      h.hline(1, { c: 'muted', dash: '4 4' });
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`target \(\varphi\); running \(\hat p/p\)`, tx`目標 \(\varphi\)、\(\hat p/p\) の推移`) }, { c: 'c2', label: T(tx`proposal \(q\); error per sample`, tx`提案分布 \(q\)、1 標本あたりの誤差`) }, { c: 'c3', label: T(tx`draws beyond \(a\); error band`, tx`\(a\) を超えた抽出、誤差の帯`) }, { c: 'hl', kind: 'fill', label: T(tx`the tail \(p\)`, tx`裾 \(p\)`) }]);
      ctx.readout([
        { k: T(tx`exact \(p=Q(a)\)`, tx`厳密な \(p=Q(a)\)`), v: tx`\(${sci(p)}\)` },
        { k: T(tx`estimate \(\hat p\pm\) standard error`, tx`推定値 \(\hat p\pm\) 標準誤差`), v: tx`\(${sci(Rn.est)}\pm${sci(Rn.se, 2)}\)`, tone: 'key' },
        { k: T(tx`draws beyond \(a\)`, tx`\(a\) を超えた抽出`), v: tx`\(${Rn.hits}\) / \(${N}\)` },
        { k: T(tx`relative error per sample (at the best \(\mu\))`, tx`1 標本あたりの相対誤差（最良の \(\mu\) で）`), v: tx`\(${sci(rel, 3)}\ (${fmt(relB, 3)})\)` },
        { k: T('draws needed for 1% accuracy', '精度 1% に必要な抽出回数'), v: tx`\(${sci(need, 2)}\)`, tone: need > 1e6 ? 'warn' : 'good' },
        { k: T(tx`best shift \(\mu^*\)`, tx`最良のずらし \(\mu^*\)`), v: fmt(mb, 3) },
      ], mu < 0.5
        ? T(tx`With the plain sampler almost no draw lands in the tail, and the estimate is usually exactly zero. The relative error per draw is about \(1/\sqrt p\).`, tx`そのままの抽出では、裾に入る抽出がほとんどなく、推定値はたいていちょうどゼロです。1 回あたりの相対誤差は約 \(1/\sqrt p\) です。`)
        : mu > mb + 1.5
          ? T(tx`The proposal has overshot: draws now land far out where the target is negligible, the weights collapse to tiny values, and the variance grows again as \(e^{\mu^2}\).`, tx`提案分布が行き過ぎています。抽出は目標の密度が無視できるほど遠くに入り、重みは非常に小さくなり、分散は \(e^{\mu^2}\) で再び大きくなります。`)
          : T(tx`Now \(${fmt((100 * Rn.hits) / N, 0)}\%\) of the draws land in the tail and their weights vary little. A 1% estimate costs \(${sci(need, 2)}\) draws instead of \(${sci(Math.ceil((isRel(a, 0) / 0.01) ** 2), 2)}\).`, tx`いまでは抽出の \(${fmt((100 * Rn.hits) / N, 0)}\%\) が裾に入り、その重みはあまり変わりません。精度 1% の推定に必要な抽出は、\(${sci(Math.ceil((isRel(a, 0) / 0.01) ** 2), 2)}\) 回ではなく \(${sci(need, 2)}\) 回です。`));
    },
  };
})();
