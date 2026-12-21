'use strict';
(() => {
  const L = window.Lab, T = L.T, clamp = L.clamp, tx = String.raw;
  const D = (window.LabDefs = window.LabDefs || {});
  const PI = Math.PI;
  const nt = (x, d = 3) => (Math.abs(x) < 0.5 * 10 ** -d ? (0).toFixed(d) : x.toFixed(d));
  const sci = (x, d = 2) => { if (x === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(x))); if (e >= -3) return nt(x, Math.max(d, -e + d - 1)); return `${(x / 10 ** e).toFixed(d - 1)}\\times10^{${e}}`; };

  /* ================= 1. modes of convergence on ([0,1], Lebesgue) ================= */
  // n = 2^k + j (0 <= j < 2^k): the typewriter interval I_n = [j/2^k, (j+1)/2^k)
  const level = (n) => Math.floor(Math.log2(n) + 1e-12);
  const interval = (n) => { const k = level(n), j = n - 2 ** k; return [j / 2 ** k, (j + 1) / 2 ** k, k]; };
  // sequences: 0 typewriter 1_{I_n}; 1 spike n 1_{[0,1/n)}; 2 tall typewriter 2^k 1_{I_n}; 3 fading typewriter 1_{I_n}/(k+1);
  // 4 alternating 1_{[0,1/2)} (n odd), 1_{[1/2,1)} (n even). The candidate limit is 0, except for 4 where it is 1_{[0,1/2)}.
  function fval(type, n, w) {
    if (type === 1) return w < 1 / n ? n : 0;
    if (type === 4) return (n % 2 ? w < 0.5 : w >= 0.5) ? 1 : 0;
    const [a, b, k] = interval(n), on = w >= a && w < b;
    return on ? (type === 0 ? 1 : type === 2 ? 2 ** k : 1 / (k + 1)) : 0;
  }
  const limitVal = (type, w) => (type === 4 ? (w < 0.5 ? 1 : 0) : 0);
  // P(|f_n - f| > eps) and E|f_n - f|, exactly
  function metrics(type, n, eps) {
    const [, , k] = interval(n), m = 2 ** -k;
    if (type === 0) return { P: eps < 1 ? m : 0, E: m };
    if (type === 1) return { P: eps < n ? 1 / n : 0, E: 1 };
    if (type === 2) return { P: eps < 2 ** k ? m : 0, E: 1 };
    if (type === 3) return { P: eps < 1 / (k + 1) ? m : 0, E: m / (k + 1) };
    return { P: n % 2 ? 0 : eps < 1 ? 1 : 0, E: n % 2 ? 0 : 1 };
  }
  // which modes hold: almost surely, in probability, in L^1, in distribution
  const MODES = [[false, true, true, true], [true, true, false, true], [false, true, false, true], [true, true, true, true], [false, false, false, true]];
  // the last n <= N at which f_n(w) != f(w) (0 if none): for a.s. convergence it stops growing with N
  function lastMiss(type, w, N) { let last = 0; for (let n = 1; n <= N; n++) if (Math.abs(fval(type, n, w) - limitVal(type, w)) > 1e-12) last = n; return last; }

  /* ================= 2. characteristic functions and Berry-Esseen ================= */
  // standardized summands: 0 Bernoulli(p), X = (B - p)/sqrt(pq); 1 exponential(1), X = E - 1
  function phi(dist, p, u) {
    if (dist === 0) { const q = 1 - p, s = Math.sqrt(p * q), a = (-p * u) / s, b = (q * u) / s; return [q * Math.cos(a) + p * Math.cos(b), q * Math.sin(a) + p * Math.sin(b)]; }
    const d = 1 + u * u; return [(Math.cos(u) + u * Math.sin(u)) / d, (u * Math.cos(u) - Math.sin(u)) / d]; // e^{-iu}/(1 - iu)
  }
  // phi(t/sqrt n)^n in polar form, so no branch of the logarithm is ever chosen
  function phiN(dist, p, n, t) { const [a, b] = phi(dist, p, t / Math.sqrt(n)), r = Math.hypot(a, b) ** n, th = n * Math.atan2(b, a); return [r * Math.cos(th), r * Math.sin(th)]; }
  // third absolute moment of the standardized summand
  const rho3 = (dist, p) => (dist === 0 ? (p * p + (1 - p) ** 2) / Math.sqrt(p * (1 - p)) : 12 / Math.E - 2);
  const BE_C = 0.4748;
  const beBound = (dist, p, n) => (BE_C * rho3(dist, p)) / Math.sqrt(n);
  // erf to near machine precision: Taylor series for |x| < 3, continued fraction for erfc beyond
  function erf(x) {
    const ax = Math.abs(x);
    if (ax < 3) { let s = 0, term = x, k = 0; while (Math.abs(term) > 1e-17 * Math.abs(s) || k < 3) { s += term / (2 * k + 1); k++; term *= (-x * x) / k; if (k > 200) break; } return (2 / Math.sqrt(PI)) * s; }
    let f = 0; for (let k = 60; k >= 1; k--) f = (k / 2) / (ax + f);
    const c = Math.exp(-ax * ax) / Math.sqrt(PI) / (ax + f); return Math.sign(x) * (1 - c);
  }
  const Phi = (z) => 0.5 * (1 + erf(z / Math.SQRT2));
  const LG = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  function lgamma(z) { if (z < 0.5) return Math.log(PI / Math.abs(Math.sin(PI * z))) - lgamma(1 - z); z -= 1; let x = LG[0]; for (let i = 1; i < 9; i++) x += LG[i] / (z + i); const t = z + 7.5; return 0.5 * Math.log(2 * PI) + (z + 0.5) * Math.log(t) - t + Math.log(x); }
  // binomial pmf and cdf
  function binomPmf(n, p) { const out = new Float64Array(n + 1); for (let k = 0; k <= n; k++) out[k] = Math.exp(lgamma(n + 1) - lgamma(k + 1) - lgamma(n - k + 1) + k * Math.log(p) + (n - k) * Math.log(1 - p)); return out; }
  // P(Gamma(n, 1) <= x) = 1 - e^{-x} sum_{k<n} x^k/k!
  function gammaCdf(n, x) { if (x <= 0) return 0; let s = 0, t = Math.exp(-x); for (let k = 0; k < n; k++) { s += t; t *= x / (k + 1); } return Math.max(0, Math.min(1, 1 - s)); }
  const gammaPdf = (n, x) => (x <= 0 ? 0 : Math.exp((n - 1) * Math.log(x) - x - lgamma(n)));
  // CDF of the standardized sum (S_n - n mu)/(sigma sqrt n) at z
  function cdfStd(dist, p, n, z) {
    if (dist === 1) return gammaCdf(n, n + z * Math.sqrt(n));
    const pm = binomPmf(n, p), thr = n * p + z * Math.sqrt(n * p * (1 - p)); let s = 0; for (let k = 0; k <= n && k <= thr + 1e-12; k++) s += pm[k]; return s;
  }
  // Kolmogorov distance sup_z |F_n(z) - Phi(z)|: exact at the jumps for the binomial; for the gamma sum the supremum is
  // taken over a fine grid refined by golden-section search around the best point
  function kolmogorov(dist, p, n) {
    if (dist === 0) {
      const pm = binomPmf(n, p), s = Math.sqrt(n * p * (1 - p)); let F = 0, best = 0, at = 0, Fa = 0;
      for (let k = 0; k <= n; k++) { const z = (k - n * p) / s, P0 = Phi(z); const a = Math.abs(F - P0); F += pm[k]; const b = Math.abs(F - P0); if (a > best) { best = a; at = z; Fa = F - pm[k]; } if (b > best) { best = b; at = z; Fa = F; } }
      return { d: best, at, F: Fa };
    }
    const g = (z) => Math.abs(gammaCdf(n, n + z * Math.sqrt(n)) - Phi(z));
    let best = 0, at = 0; for (let i = 0; i <= 1200; i++) { const z = -6 + (12 * i) / 1200, v = g(z); if (v > best) { best = v; at = z; } }
    let a = at - 0.01, b = at + 0.01; for (let it = 0; it < 60; it++) { const m1 = b - 0.618 * (b - a), m2 = a + 0.618 * (b - a); if (g(m1) > g(m2)) b = m2; else a = m1; }
    const z = (a + b) / 2, zz = g(z) > best ? z : at; return { d: g(zz), at: zz, F: gammaCdf(n, n + zz * Math.sqrt(n)) };
  }

  /* ================= 3. the strong law and Borel-Cantelli ================= */
  const mulberry = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  // steps: 0 fair coin +-1 (sigma 1), 1 uniform on [-1, 1] (sigma 1/sqrt 3), 2 standard Cauchy (no mean)
  const SIG = [1, 1 / Math.sqrt(3), NaN];
  const step = (dist, r) => (dist === 0 ? (r() < 0.5 ? -1 : 1) : dist === 1 ? 2 * r() - 1 : Math.tan(PI * (r() - 0.5)));
  // running means of M paths of K steps, path-major in a Float32Array
  function runningMeans(dist, M, K, seed) { const r = mulberry(seed * 7919 + dist * 104729 + 17), out = new Float32Array(M * K); for (let m = 0; m < M; m++) { let s = 0; for (let k = 0; k < K; k++) { s += step(dist, r); out[m * K + k] = s / (k + 1); } } return out; }
  // the last time (1-based) each path is outside [-eps, eps]; 0 if never
  function lastExits(means, M, K, eps) { const out = new Int32Array(M); for (let m = 0; m < M; m++) { let last = 0; for (let k = 0; k < K; k++) if (Math.abs(means[m * K + k]) > eps) last = k + 1; out[m] = last; } return out; }
  // Hoeffding for steps in [-1, 1]: P(|S_j/j| >= eps) <= 2 exp(-j eps^2 / 2); the union bound over j in [k, K]
  const hoeffding = (j, eps) => 2 * Math.exp((-j * eps * eps) / 2);
  const unionTail = (k, K, eps) => { let s = 0; for (let j = k; j <= K; j++) s += hoeffding(j, eps); return s; };
  // the same tail summed to infinity (a geometric series): finite, which is the Borel-Cantelli hypothesis
  const unionTailInf = (k, eps) => (2 * Math.exp((-k * eps * eps) / 2)) / (1 - Math.exp((-eps * eps) / 2));

  const M = { level, interval, fval, limitVal, metrics, MODES, lastMiss, phi, phiN, rho3, BE_C, beBound, erf, Phi, lgamma, binomPmf, gammaCdf, gammaPdf, cdfStd, kolmogorov, mulberry, SIG, step, runningMeans, lastExits, hoeffding, unionTail, unionTailInf };
  (window.LabModels = window.LabModels || {})['limit-theorems'] = M;

  /* ================= lab 1: modes of convergence ================= */
  const SEQN = [T('typewriter', 'タイプライター'), T('moving spike', '高くなるとげ'), T('tall typewriter', '背の高いタイプライター'), T('fading typewriter', '低くなるタイプライター'), T('alternating halves', '交互の半分')];
  const MN = [T('almost surely', '概収束'), T('in probability', '確率収束'), tx`\(L^1\)`, T('in distribution', '分布収束')];
  const YES = T('yes', 'はい'), NO = T('no', 'いいえ');
  D['lt-modes'] = {
    render(ctx, v) {
      const st = ctx.state, type = clamp(Math.round(v.type), 0, 4), N = clamp(Math.round(v.N), 1, 64), eps = clamp(v.eps, 0.1, 0.9);
      if (st.w === undefined) st.w = 0.3;
      st.anim?.stop();
      const w = st.w, met = metrics(type, N, eps), modes = MODES[type], lm = lastMiss(type, w, N);
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1), g1 = L.h('div', '', c1), cap2 = L.h('p', 'lab-cap', c2), g2 = L.h('div', '', c2);
      const cap3 = L.h('p', 'lab-cap', ctx.host), g3 = L.h('div', '', ctx.host), ah = L.h('div', '', ctx.host), leg = L.h('div', '', ctx.host);
      L.setText(cap1, T(tx`The ${SEQN[type]} sequence as random variables on \(\Omega=[0,1]\) with length as probability: \(f_n(\omega)\) for \(n=${N}\) (blue)${type === 4 ? tx`, and the candidate limit \(f=\mathbf 1_{[0,1/2)}\) (dashed)` : ''}. Drag the gold point to choose an outcome \(\omega\).`, tx`\(\Omega=[0,1]\) 上の長さを確率とする確率変数としての${SEQN[type]}列です。\(n=${N}\) の \(f_n(\omega)\)（青）${type === 4 ? tx`と、極限の候補 \(f=\mathbf 1_{[0,1/2)}\)（破線）` : ''}を示します。金色の点をドラッグして結果 \(\omega\) を選んでください。`));
      L.setText(cap2, T(tx`The path \(n\mapsto f_n(\omega)\) at \(\omega=${nt(w, 3)}\) for \(n\le${N}\). Almost sure convergence asks every such path (except on a null set) to settle; the last \(n\) where it differs from the limit is \(${lm || '-'}\).`, tx`\(\omega=${nt(w, 3)}\) での経路 \(n\mapsto f_n(\omega)\)（\(n\le${N}\)）です。概収束は、零集合を除くすべての経路が落ち着くことを求めます。極限と異なる最後の \(n\) は \(${lm || '-'}\) です。`));
      L.setText(cap3, T(tx`What the other modes measure, for \(n\le${N}\): \(P(|f_n-f|>\varepsilon)\) with \(\varepsilon=${nt(eps, 2)}\) (convergence in probability) and \(E|f_n-f|\) (convergence in \(L^1\)).`, tx`\(n\le${N}\) について、ほかの収束の様式が測るものです。\(\varepsilon=${nt(eps, 2)}\) での \(P(|f_n-f|>\varepsilon)\)（確率収束）と \(E|f_n-f|\)（\(L^1\) 収束）です。`));
      const hN = (n) => (type === 1 ? n : type === 2 ? 2 ** level(n) : 1);
      let pathMax = 1; for (let n = 1; n <= N; n++) pathMax = Math.max(pathMax, fval(type, n, w));
      const y1 = 1.15 * hN(N), f1 = L.fig(g1, { x: [0, 1], y: [-0.08 * y1, y1], aspect: 0.7, maxH: 320, xlabel: tx`\(\omega\)`, ylabel: tx`\(f_n(\omega)\)` });
      f1.hline(0, { c: 'muted', w: 1 });
      if (type === 4) f1.line([[0, 1], [0.5, 1], [0.5, 0], [1, 0]], { c: 'ink', w: 1.6, dash: '5 4', layer: 'main' });
      const drawF = (n) => {
        f1.clear('over');
        const xs = []; for (let i = 0; i <= 2048; i++) { const x = i / 2048; xs.push([x, fval(type, n, Math.min(x, 0.99999999))]); }
        const pts = []; for (let i = 0; i < xs.length; i++) { if (i && xs[i][1] !== xs[i - 1][1]) pts.push([xs[i][0], xs[i - 1][1]]); pts.push(xs[i]); }
        f1.area(pts, { base: 0, c: 'c1', fo: 0.2, layer: 'over' });
        f1.line(pts, { c: 'c1', w: 2.2, layer: 'over' });
        f1.text(0.98, 0.92 * y1, tx`\(n=${n}\)`, { anchor: 'end', c: 'c1', layer: 'over' });
      };
      drawF(N);
      f1.handle(w, 0, { c: 'hl', axis: 'x', bounds: [0, 0.999, 0, 0], label: T('the outcome omega', '結果 ω'), onDrag: (X) => { st.w = Math.round(clamp(X, 0, 0.999) * 1000) / 1000; ctx.redraw(); return [st.w, 0]; } });
      const f2 = L.fig(g2, { x: [0.3, N + 0.7], y: [-0.08 * pathMax * 1.15, pathMax * 1.15], aspect: 0.7, maxH: 320, xlabel: tx`\(n\)`, ylabel: tx`\(f_n(\omega)\)` });
      f2.hline(limitVal(type, w), { c: 'ink', w: 1.4, dash: '5 4' });
      for (let n = 1; n <= N; n++) { const y = fval(type, n, w), miss = Math.abs(y - limitVal(type, w)) > 1e-12; f2.seg([n, limitVal(type, w)], [n, y], { c: miss ? 'c2' : 'c1', w: N > 40 ? 1.6 : 2.4 }); f2.dot(n, y, { c: miss ? 'c2' : 'c1', r: N > 40 ? 2 : 3, layer: 'main' }); }
      const f3 = L.fig(g3, { x: [0.3, N + 0.7], y: [-0.04, 1.15], aspect: 0.28, maxH: 220, xlabel: tx`\(n\)` });
      const Ps = [], Es = []; for (let n = 1; n <= N; n++) { const mm = metrics(type, n, eps); Ps.push([n, mm.P]); Es.push([n, Math.min(1.12, mm.E)]); }
      f3.line(Ps, { c: 'c1', w: 2 }); f3.line(Es, { c: 'c3', w: 2, dash: '6 3' });
      Ps.forEach(([n, y]) => f3.dot(n, y, { c: 'c1', r: 2.4, layer: 'main' })); Es.forEach(([n, y]) => f3.dot(n, y, { c: 'c3', r: 2.4, layer: 'main' }));
      st.anim = L.animator(ah, (dt, t, lab) => { const n = Math.min(N, 1 + Math.floor(t / 0.35)); drawF(n); lab.textContent = T(`n = ${n}`, `n = ${n}`); return n < N; }, { autoplay: false, once: true, initialT: 999, playLabel: T('Run the sequence', '列を進める') });
      L.legend(leg, [{ c: 'c1', label: T(tx`\(f_n\); \(P(|f_n-f|>\varepsilon)\)`, tx`\(f_n\)、\(P(|f_n-f|>\varepsilon)\)`) }, { c: 'c2', label: T(tx`\(f_n(\omega)\ne f(\omega)\)`, tx`\(f_n(\omega)\ne f(\omega)\)`) }, { c: 'c3', dash: true, label: tx`\(E|f_n-f|\)` }, { c: 'ink', dash: true, label: T('the candidate limit', '極限の候補') }, { c: 'hl', kind: 'dot', label: T(tx`the outcome \(\omega\)`, tx`結果 \(\omega\)`) }]);
      ctx.readout([
        ...MN.map((name, i) => ({ k: name, v: modes[i] ? YES : NO, tone: modes[i] ? 'good' : 'warn' })),
        { k: tx`\(P(|f_{${N}}-f|>${nt(eps, 2)})\)`, v: tx`\(${sci(met.P, 3)}\)` },
        { k: tx`\(E|f_{${N}}-f|\)`, v: tx`\(${sci(met.E, 3)}\)`, tone: 'key' },
      ], [T(tx`Every \(\omega\) is covered once in each sweep of length \(2^k\), so \(f_n(\omega)=1\) infinitely often and no path converges, yet \(P(f_n\ne0)=E f_n=2^{-k}\to0\). Along the subsequence \(n=2^k\) it does converge almost surely, as the Riesz subsequence theorem promises.`, tx`どの \(\omega\) も長さ \(2^k\) の各掃引で 1 回覆われるので、\(f_n(\omega)=1\) が無限回起こり、どの経路も収束しません。それでも \(P(f_n\ne0)=E f_n=2^{-k}\to0\) です。リースの部分列定理が約束するとおり、部分列 \(n=2^k\) に沿っては概収束します。`),
        T(tx`Every \(\omega>0\) leaves the spike for good once \(n>1/\omega\), so \(f_n\to0\) almost surely, but \(E f_n=1\) for every \(n\): the mass escapes upward into a set of vanishing probability. Dominated convergence fails because no integrable function bounds all \(f_n\).`, tx`\(\omega>0\) なら \(n>1/\omega\) でとげから永久に外れるので \(f_n\to0\) は概収束ですが、どの \(n\) でも \(E f_n=1\) です。質量は確率が消えていく集合の上へ逃げていきます。すべての \(f_n\) を抑える可積分関数がないので、優収束定理は使えません。`),
        T(tx`Taller and narrower: \(P(f_n\ne0)=2^{-k}\to0\), so \(f_n\to0\) in probability, but \(E f_n=1\) and no path converges. Convergence in probability implies neither almost sure nor \(L^1\) convergence.`, tx`高く細く：\(P(f_n\ne0)=2^{-k}\to0\) なので \(f_n\to0\) は確率収束ですが、\(E f_n=1\) で、どの経路も収束しません。確率収束は概収束も \(L^1\) 収束も導きません。`),
        T(tx`Here \(\sup_\omega|f_n(\omega)|=1/(k+1)\to0\): uniform convergence, so every mode holds at once, although slowly.`, tx`ここでは \(\sup_\omega|f_n(\omega)|=1/(k+1)\to0\) で一様収束なので、すべての様式が同時に成り立ちます。ただし収束は遅いです。`),
        T(tx`Every \(f_n\) is a fair coin, so the laws are all the same and the sequence converges in distribution trivially; but \(|f_n-f_{n+1}|=1\) everywhere, so it converges in no stronger sense. Convergence in distribution is about laws, not about the random variables themselves.`, tx`どの \(f_n\) も公平な硬貨なので分布はすべて同じで、列は自明に分布収束します。しかしいたるところ \(|f_n-f_{n+1}|=1\) なので、それより強い意味では収束しません。分布収束は確率変数そのものではなく、その法則についての収束です。`)][type]);
    },
  };

  /* ================= lab 2: characteristic functions and Berry-Esseen ================= */
  const NMAX = 200, NS = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 100, 120, 150, 200];
  const DN = [T('Bernoulli', 'ベルヌーイ'), T('exponential', '指数')];
  D['lt-charfn'] = {
    render(ctx, v) {
      const st = ctx.state, dist = clamp(Math.round(v.dist), 0, 1), p = clamp(v.p, 0.05, 0.95), n = clamp(Math.round(v.n), 1, NMAX);
      const key = dist + ':' + (dist ? '' : p.toFixed(2));
      if (st.key !== key) { st.key = key; st.kd = NS.map((m) => [m, kolmogorov(dist, p, m).d]); }
      const K = kolmogorov(dist, p, n), be = beBound(dist, p, n), r3 = rho3(dist, p);
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1), g1 = L.h('div', '', c1), cap2 = L.h('p', 'lab-cap', c2), g2 = L.h('div', '', c2);
      const cap3 = L.h('p', 'lab-cap', ctx.host), g3 = L.h('div', '', ctx.host), leg = L.h('div', '', ctx.host);
      const dname = dist ? T(tx`exponential \(X\sim\mathrm{Exp}(1)\)`, tx`指数分布 \(X\sim\mathrm{Exp}(1)\)`) : T(tx`Bernoulli \(X\sim\mathrm{Bern}(${nt(p, 2)})\)`, tx`ベルヌーイ分布 \(X\sim\mathrm{Bern}(${nt(p, 2)})\)`);
      L.setText(cap1, T(tx`The characteristic function of the standardized sum \(Z_n=(S_n-n\mu)/(\sigma\sqrt n)\) of \(n=${n}\) ${dist ? 'exponential' : 'Bernoulli'} summands: \(\varphi_{Z_n}(t)=\varphi(t/\sqrt n)^n\), real part (blue) and imaginary part (teal), against \(e^{-t^2/2}\) (dashed).`, tx`${dist ? '指数分布' : 'ベルヌーイ分布'}に従う \(n=${n}\) 個の和を標準化した \(Z_n=(S_n-n\mu)/(\sigma\sqrt n)\) の特性関数 \(\varphi_{Z_n}(t)=\varphi(t/\sqrt n)^n\) の実部（青）と虚部（青緑）を、\(e^{-t^2/2}\)（破線）と比べています。`));
      L.setText(cap2, T(tx`The exact CDF of \(Z_n\) (blue) against the normal \(\Phi\) (dashed). The gold bar marks the largest gap, the Kolmogorov distance \(\sup_z|F_n(z)-\Phi(z)|\).`, tx`\(Z_n\) の正確な分布関数（青）と正規分布 \(\Phi\)（破線）です。金色の線分が最大の差、つまりコルモゴロフ距離 \(\sup_z|F_n(z)-\Phi(z)|\) を示します。`));
      L.setText(cap3, T(tx`The Kolmogorov distance for \(n\) up to \(${NMAX}\) on log scales (blue), under the Berry–Esseen bound \(C\rho/\sqrt n\) with \(C=0.4748\) and \(\rho=E|X-\mu|^3/\sigma^3=${nt(r3, 4)}\) (orange). Both fall like \(n^{-1/2}\). Drag the gold point to choose \(n\).`, tx`\(n\le${NMAX}\) についてのコルモゴロフ距離（青）を両対数目盛で示し、\(C=0.4748\)、\(\rho=E|X-\mu|^3/\sigma^3=${nt(r3, 4)}\) のベリー–エシーンの上界 \(C\rho/\sqrt n\)（オレンジ）と比べています。どちらも \(n^{-1/2}\) のように減ります。金色の点をドラッグして \(n\) を選んでください。`));
      const f1 = L.fig(g1, { x: [0, 5], y: [-1.05, 1.1], aspect: 0.66, maxH: 320, xlabel: tx`\(t\)`, ylabel: tx`\(\varphi_{Z_n}(t)\)` });
      f1.hline(0, { c: 'muted', w: 1 });
      f1.line(L.sample(0, 5, 300, (t) => [t, Math.exp((-t * t) / 2)]), { c: 'ink', w: 1.6, dash: '5 4' });
      const ph = L.sample(0, 5, 500, (t) => [t, phiN(dist, p, n, t)]);
      f1.line(ph.map(([t, z]) => [t, z[1]]), { c: 'c3', w: 1.8 });
      f1.line(ph.map(([t, z]) => [t, z[0]]), { c: 'c1', w: 2.2 });
      const f2 = L.fig(g2, { x: [-3.5, 3.5], y: [-0.04, 1.06], aspect: 0.66, maxH: 320, xlabel: tx`\(z\)`, ylabel: tx`\(F(z)\)` });
      f2.line(L.sample(-3.5, 3.5, 300, (z) => [z, Phi(z)]), { c: 'ink', w: 1.6, dash: '5 4' });
      if (dist === 0) {
        const pm = binomPmf(n, p), s = Math.sqrt(n * p * (1 - p)), pts = [[-3.5, 0]]; let F = 0;
        for (let k = 0; k <= n; k++) { const z = (k - n * p) / s; if (z < -3.5) { F += pm[k]; pts[0][1] = F; continue; } if (z > 3.5) break; pts.push([z, F]); F += pm[k]; pts.push([z, F]); }
        pts.push([3.5, F]); f2.line(pts, { c: 'c1', w: 2 });
      } else f2.line(L.sample(-3.5, 3.5, 500, (z) => [z, gammaCdf(n, n + z * Math.sqrt(n))]), { c: 'c1', w: 2 });
      const za = clamp(K.at, -3.4, 3.4), y0 = Phi(K.at), y1 = K.F;
      f2.seg([za, Math.min(y0, y1)], [za, Math.max(y0, y1)], { c: 'hl', w: 4, layer: 'main' });
      const lx = (m) => Math.log10(m), f3 = L.fig(g3, { x: [-0.05, lx(NMAX) + 0.05], y: [-3.2, 0.2], aspect: 0.3, maxH: 230, xlabel: T(tx`\(n\) (log scale)`, tx`\(n\)（対数目盛）`), ylabel: T(tx`\(\log_{10}\) distance`, tx`\(\log_{10}\) 距離`), ticksX: [[0, '1'], [1, '10'], [2, '100'], [lx(200), '200']], ticksY: [[0, '1'], [-1, '0.1'], [-2, '0.01'], [-3, '0.001']] });
      f3.line(L.sample(1, NMAX, 100, (m) => [lx(m), lx(beBound(dist, p, m))]), { c: 'c2', w: 2 });
      f3.line(st.kd.map(([m, d]) => [lx(m), lx(d)]), { c: 'c1', w: 1.8 });
      st.kd.forEach(([m, d]) => f3.dot(lx(m), lx(d), { c: 'c1', r: 2.6, layer: 'main' }));
      f3.handle(lx(n), lx(K.d), { c: 'hl', axis: 'x', bounds: [0, lx(NMAX), -3.2, 0.2], label: T('the number of summands n', '和の項数 n'), onDrag: (X) => { const m = clamp(Math.round(10 ** X), 1, NMAX); ctx.set('n', m); return [lx(m), lx(kolmogorov(dist, p, m).d)]; } });
      L.legend(leg, [{ c: 'c1', label: T(tx`\(Z_n\): \(\operatorname{Re}\varphi\), CDF, distance`, tx`\(Z_n\)：\(\operatorname{Re}\varphi\)、分布関数、距離`) }, { c: 'c3', label: tx`\(\operatorname{Im}\varphi_{Z_n}\)` }, { c: 'ink', dash: true, label: T(tx`the normal limit \(e^{-t^2/2}\), \(\Phi\)`, tx`正規分布の極限 \(e^{-t^2/2}\)、\(\Phi\)`) }, { c: 'c2', label: T('Berry–Esseen bound', 'ベリー–エシーンの上界') }, { c: 'hl', label: T(tx`largest gap; the current \(n\)`, tx`最大の差、現在の \(n\)`) }]);
      const z1 = phiN(dist, p, n, 1), lg = [Math.log(Math.hypot(z1[0], z1[1])), Math.atan2(z1[1], z1[0])];
      ctx.readout([
        { k: tx`\(\log\varphi_{Z_n}(1)\)`, v: tx`\(${nt(lg[0], 5)}${lg[1] < 0 ? '-' : '+'}${nt(Math.abs(lg[1]), 5)}i\)`, tone: 'key' },
        { k: T(tx`limit \(-t^2/2\) at \(t=1\)`, tx`\(t=1\) での極限 \(-t^2/2\)`), v: tx`\(-0.5\)` },
        { k: T(tx`Kolmogorov distance, \(n=${n}\)`, tx`コルモゴロフ距離（\(n=${n}\)）`), v: tx`\(${nt(K.d, 5)}\)`, tone: 'good' },
        { k: T(tx`Berry–Esseen \(0.4748\,\rho/\sqrt n\)`, tx`ベリー–エシーン \(0.4748\,\rho/\sqrt n\)`), v: tx`\(${nt(be, 5)}\)` },
        { k: tx`\(\sqrt n\times\text{distance}\)`, v: tx`\(${nt(K.d * Math.sqrt(n), 4)}\)` },
      ], T(tx`Taking logarithms, \(\log\varphi_{Z_n}(t)=n\log\varphi(t/\sqrt n)=-\tfrac{t^2}2+\tfrac{i^3\kappa_3t^3}{6\sqrt n}+O(1/n)\), where \(\kappa_3=${dist ? '2' : nt((1 - 2 * p) / Math.sqrt(p * (1 - p)), 3)}\) is the skewness: the imaginary part of the log fades like \(1/\sqrt n\), and so does the distance to the normal law. ${dist === 0 && Math.abs(p - 0.5) < 1e-9 ? tx`With \(p=\tfrac12\) the skewness vanishes, but the jumps of the lattice keep the error of order \(1/\sqrt n\).` : ''}`, tx`対数をとると \(\log\varphi_{Z_n}(t)=n\log\varphi(t/\sqrt n)=-\tfrac{t^2}2+\tfrac{i^3\kappa_3t^3}{6\sqrt n}+O(1/n)\) で、\(\kappa_3=${dist ? '2' : nt((1 - 2 * p) / Math.sqrt(p * (1 - p)), 3)}\) は歪度です。対数の虚部は \(1/\sqrt n\) のように消え、正規分布への距離も同じ速さで縮みます。${dist === 0 && Math.abs(p - 0.5) < 1e-9 ? tx`\(p=\tfrac12\) では歪度は 0 ですが、格子の跳びのために誤差は \(1/\sqrt n\) の程度のままです。` : ''}`));
    },
  };

  /* ================= lab 3: the strong law and Borel-Cantelli ================= */
  const KS = 4000, LK = Math.log10(KS), STN = [T('fair coin', '公平な硬貨'), T('uniform', '一様分布'), T('Cauchy', 'コーシー分布')];
  const IDX = (() => { const s = new Set([1, 2, 3, 4, 5, 6, 8, 10]); for (let i = 0; i <= 280; i++) s.add(Math.round(10 ** ((LK * i) / 280))); return [...s].filter((k) => k >= 1 && k <= KS).sort((a, b) => a - b); })();
  D['lt-strong'] = {
    render(ctx, v) {
      const st = ctx.state, dist = clamp(Math.round(v.dist), 0, 2), eps = clamp(v.eps, 0.02, 0.4), Mp = clamp(Math.round(v.M), 20, 200), seed = clamp(Math.round(v.seed), 1, 30);
      const key = [dist, Mp, seed].join(':');
      if (st.key !== key) { st.key = key; st.means = runningMeans(dist, Mp, KS, seed); }
      const means = st.means, ex = lastExits(means, Mp, KS, eps), outEnd = [...ex].filter((e) => e === KS).length;
      const settledBy = (k) => [...ex].filter((e) => e <= k).length / Mp;
      ctx.host.replaceChildren();
      const cap1 = L.h('p', 'lab-cap', ctx.host), g1 = L.h('div', '', ctx.host), cap2 = L.h('p', 'lab-cap', ctx.host), g2 = L.h('div', '', ctx.host), leg = L.h('div', '', ctx.host);
      L.setText(cap1, T(tx`Running averages \(\bar X_k=S_k/k\) of ${Mp} independent paths of ${STN[dist]} steps, for \(k\le${KS}\) on a log scale (seed ${seed}). The gold band is \(|\bar X_k|\le\varepsilon=${nt(eps, 2)}\): drag its edge. Paths still outside the band at \(k=${KS}\) are drawn orange.${dist === 2 ? ' Values beyond \\(\\pm1.2\\) are clipped.' : ''}`, tx`${STN[dist]}の歩みからなる ${Mp} 本の独立な経路の移動平均 \(\bar X_k=S_k/k\) を、\(k\le${KS}\) について対数目盛で示します（シード ${seed}）。金色の帯は \(|\bar X_k|\le\varepsilon=${nt(eps, 2)}\) で、縁をドラッグできます。終わりにまだ帯の外にある経路はオレンジで描きます。${dist === 2 ? '\\(\\pm1.2\\) を超える値は切り詰めています。' : ''}`));
      L.setText(cap2, T(tx`The fraction of paths that stay inside the band from time \(k\) on (blue), within the simulated horizon, and the Borel–Cantelli guarantee \(1-\sum_{j\ge k}2e^{-j\varepsilon^2/2}\) from Hoeffding's inequality (orange, dashed)${dist === 2 ? ': no guarantee exists for Cauchy steps, which have no mean' : ''}.`, tx`時刻 \(k\) 以降ずっと帯の中にとどまる経路の割合（青、シミュレーションの範囲内）と、ヘフディングの不等式によるボレル–カンテリの保証 \(1-\sum_{j\ge k}2e^{-j\varepsilon^2/2}\)（オレンジの破線）です${dist === 2 ? '。平均をもたないコーシー分布の歩みには保証はありません' : ''}。`));
      const lx = (k) => Math.log10(k), YR = 1.25, f1 = L.fig(g1, { x: [0, LK], y: [-YR, YR], aspect: 0.42, maxH: 380, xlabel: T(tx`\(k\) (log scale)`, tx`\(k\)（対数目盛）`), ylabel: tx`\(\bar X_k\)`, ticksX: [[0, '1'], [1, '10'], [2, '100'], [3, '1000']] });
      f1.rect(0, -eps, LK, 2 * eps, { c: 'hl', fill: 'hl', fo: 0.16, nostroke: true, layer: 'under' });
      f1.hline(0, { c: 'muted', w: 1 });
      for (let m = 0; m < Mp; m++) {
        const pts = IDX.map((k) => [lx(k), clamp(means[m * KS + k - 1], -1.2, 1.2)]), bad = ex[m] === KS;
        f1.line(pts, { c: bad ? 'c2' : 'c1', w: bad ? 1.6 : 1, op: bad ? 0.95 : Math.max(0.18, Math.min(0.5, 12 / Mp)) });
      }
      if (dist < 2) { const s = SIG[dist], env = IDX.filter((k) => k >= 3).map((k) => [lx(k), s * Math.sqrt((2 * Math.log(Math.log(k))) / k)]); f1.line(env, { c: 'ink', w: 1.4, dash: '5 4' }); f1.line(env.map(([a, b]) => [a, -b]), { c: 'ink', w: 1.4, dash: '5 4' }); }
      f1.handle(LK, eps, { c: 'hl', axis: 'y', bounds: [LK, LK, 0.02, 0.4], label: T('the band half-width epsilon', '帯の半幅 ε'), onDrag: (X, Y) => { const e = Math.round(clamp(Y, 0.02, 0.4) * 100) / 100; ctx.set('eps', e); return [LK, e]; } });
      const f2 = L.fig(g2, { x: [0, LK], y: [-0.03, 1.08], aspect: 0.28, maxH: 230, xlabel: T(tx`\(k\) (log scale)`, tx`\(k\)（対数目盛）`), ylabel: T('fraction settled', '落ち着いた割合'), ticksX: [[0, '1'], [1, '10'], [2, '100'], [3, '1000']] });
      f2.line(IDX.map((k) => [lx(k), settledBy(k)]), { c: 'c1', w: 2.2 });
      if (dist < 2) f2.line(IDX.map((k) => [lx(k), Math.max(0, 1 - unionTailInf(k, eps))]), { c: 'c2', w: 1.8, dash: '6 3' });
      L.legend(leg, [{ c: 'c1', label: T('running averages; fraction settled', '移動平均、落ち着いた割合') }, { c: 'c2', label: T('still outside at the end; Hoeffding guarantee', '終わりにまだ外、ヘフディングの保証') }, { c: 'ink', dash: true, label: T(tx`law of the iterated logarithm \(\pm\sigma\sqrt{2\log\log k/k}\)`, tx`重複対数の法則 \(\pm\sigma\sqrt{2\log\log k/k}\)`) }, { c: 'hl', kind: 'fill', label: T(tx`the band \(\pm\varepsilon\)`, tx`帯 \(\pm\varepsilon\)`) }]);
      const sorted = [...ex].sort((a, b) => a - b), med = sorted[Math.floor(Mp / 2)];
      const kstar = dist < 2 ? Math.ceil(Math.log(0.025 * (1 - Math.exp((-eps * eps) / 2))) / ((-eps * eps) / 2)) : Infinity;
      ctx.readout([
        { k: T(tx`paths outside the band at \(k=${KS}\)`, tx`\(k=${KS}\) で帯の外にある経路`), v: `${outEnd} / ${Mp}`, tone: outEnd ? 'warn' : 'good' },
        { k: T('median last exit time', '最後に帯を出る時刻の中央値'), v: tx`\(${med}\)`, tone: 'key' },
        ...(dist < 2 ? [
          { k: T(tx`\(\sum_{j\ge1}P(|\bar X_j|\ge\varepsilon)\le\sum_j2e^{-j\varepsilon^2/2}\)`, tx`\(\sum_{j\ge1}P(|\bar X_j|\ge\varepsilon)\le\sum_j2e^{-j\varepsilon^2/2}\)`), v: tx`\(${nt(unionTailInf(1, eps), 1)}<\infty\)` },
          { k: T(tx`\(k\) after which a path leaves the band with probability \(<5\%\)`, tx`それ以降に帯を出る確率が \(5\%\) 未満になる \(k\)`), v: tx`\(${kstar}\)` },
        ] : [{ k: T('mean of a Cauchy step', 'コーシー分布の歩みの平均'), v: T('does not exist', '存在しない'), tone: 'warn' }]),
      ], dist < 2 ? T(tx`The tail sums are finite, so by Borel–Cantelli only finitely many of the events \(|\bar X_j|\ge\varepsilon\) occur, almost surely, for every \(\varepsilon\): that is the strong law \(\bar X_k\to0\) almost surely. The weak law says only that each \(P(|\bar X_k|\ge\varepsilon)\) is small.`, tx`裾の和は有限なので、ボレル–カンテリの補題により、どの \(\varepsilon\) についても事象 \(|\bar X_j|\ge\varepsilon\) は概確実に有限回しか起こりません。これが強法則 \(\bar X_k\to0\)（概収束）です。弱法則が述べるのは、各 \(P(|\bar X_k|\ge\varepsilon)\) が小さいことだけです。`)
        : T(tx`For Cauchy steps \(\bar X_k\) is again standard Cauchy for every \(k\), so \(P(|\bar X_k|>\varepsilon)=1-\tfrac2\pi\arctan\varepsilon\) never shrinks: without a finite mean there is no law of large numbers, and the paths keep jumping.`, tx`コーシー分布の歩みでは、どの \(k\) でも \(\bar X_k\) は再び標準コーシー分布に従うので、\(P(|\bar X_k|>\varepsilon)=1-\tfrac2\pi\arctan\varepsilon\) は決して小さくなりません。有限の平均がなければ大数の法則はなく、経路は跳び続けます。`));
    },
  };
})();
