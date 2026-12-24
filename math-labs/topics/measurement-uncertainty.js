'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const ft = (x, d = 3) => { const a = Math.abs(x); if (a >= 1e5 || (a > 0 && a < 1e-3)) { const [m, e] = x.toExponential(2).split('e'); return m + '\\times10^{' + Number(e) + '}'; } return fmt(x, d).replace('−', '-'); };

  /* ---------------- models (no DOM) ---------------- */
  // a seeded generator (mulberry32) and standard normal deviates (Box-Muller)
  function rng(seed) {
    let a = (seed * 2654435761) >>> 0, spare = null;
    const u = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return (((t ^ (t >>> 14)) >>> 0) + 0.5) / 4294967296; };
    const normal = () => { if (spare !== null) { const s = spare; spare = null; return s; } const r = Math.sqrt(-2 * Math.log(u())), th = TAU * u(); spare = r * Math.sin(th); return r * Math.cos(th); };
    return { u, normal };
  }
  const mean = (xs) => xs.reduce((s, x) => s + x, 0) / xs.length;
  const sd = (xs) => { const m = mean(xs); return Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / (xs.length - 1)); };

  /* 1. the pendulum: exact period through the complete elliptic integral, g by the small-angle formula, propagated and Monte Carlo errors */
  const G0 = 9.80;                                                             // local g used to make the data (m/s^2)
  function ellK(k) { let a = 1, b = Math.sqrt(1 - k * k); for (let i = 0; i < 30; i++) { const an = (a + b) / 2; b = Math.sqrt(a * b); a = an; if (Math.abs(a - b) < 1e-15) break; } return PI / (2 * a); }
  const period = (Lm, th0, g = G0) => 4 * Math.sqrt(Lm / g) * ellK(Math.sin(th0 / 2));
  const gOf = (Lm, Tp) => (4 * PI * PI * Lm) / (Tp * Tp);
  // L (m), sL (m), n swings timed, st reaction-time spread per press (s), th0 amplitude (rad)
  function pendulum(Lm, sL, n, st, th0, trials = 4000, seed = 11) {
    const Tt = period(Lm, th0), sT = (Math.SQRT2 * st) / n, gNom = gOf(Lm, Tt);
    const rL = sL / Lm, rT = (2 * sT) / Tt, rg = Math.hypot(rL, rT), sg = gNom * rg;
    const R = rng(seed), gs = new Float64Array(trials);
    for (let i = 0; i < trials; i++) { const Lx = Lm + sL * R.normal(), Tx = Tt + sT * R.normal(); gs[i] = gOf(Lx, Tx); }
    const arr = Array.from(gs);
    return { Tt, T0: TAU * Math.sqrt(Lm / G0), sT, gNom, sg, rL, rT, bias: gNom - G0, mc: arr, mcMean: mean(arr), mcSd: sd(arr) };
  }

  /* 2. weighted least squares for a straight line y = a + b x, with the covariance of (a, b) */
  function lineFit(xs, ys, ss) {
    let S = 0, Sx = 0, Sy = 0, Sxx = 0, Sxy = 0;
    xs.forEach((x, i) => { const w = 1 / (ss[i] * ss[i]); S += w; Sx += w * x; Sy += w * ys[i]; Sxx += w * x * x; Sxy += w * x * ys[i]; });
    const Dl = S * Sxx - Sx * Sx, a = (Sxx * Sy - Sx * Sxy) / Dl, b = (S * Sxy - Sx * Sy) / Dl;
    const va = Sxx / Dl, vb = S / Dl, cab = -Sx / Dl, chi2 = xs.reduce((s, x, i) => s + ((ys[i] - a - b * x) / ss[i]) ** 2, 0);
    return { a, b, va, vb, cab, sa: Math.sqrt(va), sb: Math.sqrt(vb), rho: cab / Math.sqrt(va * vb), chi2, nu: xs.length - 2 };
  }
  const SPRING = { a: 2.0, b: 12.0 };                                          // offset (mm) and compliance (mm/N) used to make the data
  const loads = (n) => Array.from({ length: n }, (_, i) => 0.5 + (4.5 * i) / Math.max(1, n - 1));
  function springData(n, sig, seed) { const R = rng(seed * 7919 + n), xs = loads(n); return { xs, ys: xs.map((x) => SPRING.a + SPRING.b * x + sig * R.normal()), ss: xs.map(() => sig) }; }
  // the ellipse Delta chi^2 = d2 in the (a, b) plane
  function ellipse(F, d2, m = 120) {
    const det = F.va * F.vb - F.cab * F.cab, out = [];
    // inverse covariance (Fisher matrix) [[p, q], [q, r]]
    const p = F.vb / det, q = -F.cab / det, r = F.va / det, tr = (p + r) / 2, dd = Math.sqrt(((p - r) / 2) ** 2 + q * q), l1 = tr + dd, l2 = tr - dd;
    const ang = 0.5 * Math.atan2(2 * q, p - r), c = Math.cos(ang), s = Math.sin(ang), A1 = Math.sqrt(d2 / l1), A2 = Math.sqrt(d2 / l2);
    for (let i = 0; i <= m; i++) { const t = (TAU * i) / m, u = A1 * Math.cos(t), w = A2 * Math.sin(t); out.push([F.a + c * u - s * w, F.b + s * u + c * w]); }
    return out;
  }
  const inEllipse = (F, a, b, d2) => { const det = F.va * F.vb - F.cab * F.cab, da = a - F.a, db = b - F.b; return (F.vb * da * da - 2 * F.cab * da * db + F.va * db * db) / det <= d2; };

  /* 3. polynomial fits and the chi-squared test */
  function gammaln(x) { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let s = 1.000000000190015; for (const k of c) s += k / ++y; return -t + Math.log((2.5066282746310005 * s) / x); }
  function gammp(a, x) {                                                       // regularized lower incomplete gamma P(a, x)
    if (x <= 0) return 0;
    if (x < a + 1) { let ap = a, sum = 1 / a, del = sum; for (let i = 0; i < 500; i++) { ap++; del *= x / ap; sum += del; if (Math.abs(del) < Math.abs(sum) * 1e-15) break; } return sum * Math.exp(-x + a * Math.log(x) - gammaln(a)); }
    let b = x + 1 - a, c = 1e300, d = 1 / b, h = d;
    for (let i = 1; i < 500; i++) { const an = -i * (i - a); b += 2; d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300; c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-15) break; }
    return 1 - Math.exp(-x + a * Math.log(x) - gammaln(a)) * h;
  }
  const chi2cdf = (x, nu) => gammp(nu / 2, x / 2);
  const chi2pdf = (x, nu) => (x <= 0 ? (nu === 2 ? 0.5 : nu < 2 ? Infinity : 0) : Math.exp((nu / 2 - 1) * Math.log(x) - x / 2 - (nu / 2) * Math.LN2 - gammaln(nu / 2)));
  function solve(A, y) {                                                       // Gaussian elimination with partial pivoting
    const n = y.length, M2 = A.map((r, i) => [...r, y[i]]);
    for (let k = 0; k < n; k++) { let p = k; for (let i = k + 1; i < n; i++) if (Math.abs(M2[i][k]) > Math.abs(M2[p][k])) p = i; [M2[k], M2[p]] = [M2[p], M2[k]]; for (let i = k + 1; i < n; i++) { const f = M2[i][k] / M2[k][k]; for (let j = k; j <= n; j++) M2[i][j] -= f * M2[k][j]; } }
    const x = new Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { let s = M2[i][n]; for (let j = i + 1; j < n; j++) s -= M2[i][j] * x[j]; x[i] = s / M2[i][i]; }
    return x;
  }
  // weighted polynomial fit of degree d in the scaled variable u = (x - xc)/xh; returns f(x) and chi^2
  function polyFit(xs, ys, ss, d) {
    const xc = (Math.max(...xs) + Math.min(...xs)) / 2, xh = (Math.max(...xs) - Math.min(...xs)) / 2 || 1, m = d + 1;
    const A = Array.from({ length: m }, () => new Array(m).fill(0)), r = new Array(m).fill(0);
    xs.forEach((x, i) => { const u = (x - xc) / xh, w = 1 / (ss[i] * ss[i]), pw = []; for (let k = 0; k < m; k++) pw.push(u ** k); for (let j = 0; j < m; j++) { r[j] += w * pw[j] * ys[i]; for (let k = 0; k < m; k++) A[j][k] += w * pw[j] * pw[k]; } });
    const c = solve(A, r), f = (x) => { const u = (x - xc) / xh; let s = 0; for (let k = m - 1; k >= 0; k--) s = s * u + c[k]; return s; };
    const chi2 = xs.reduce((s, x, i) => s + ((ys[i] - f(x)) / ss[i]) ** 2, 0), nu = xs.length - m;
    return { c, f, chi2, nu, red: nu > 0 ? chi2 / nu : NaN, p: nu > 0 ? 1 - chi2cdf(chi2, nu) : NaN, xc, xh };
  }
  const BALL = { h0: 1.2, v0: 4.9, g: 9.81, sig: 0.02 };                       // a ball thrown upward: heights (m) against time (s)
  const ballY = (t) => BALL.h0 + BALL.v0 * t - 0.5 * BALL.g * t * t;
  function ballData(n, seed) { const R = rng(seed * 104729 + n), xs = Array.from({ length: n }, (_, i) => 0.05 + (1.1 * i) / (n - 1)); return { xs, ys: xs.map((t) => ballY(t) + BALL.sig * R.normal()) }; }

  const M = { rng, mean, sd, G0, ellK, period, gOf, pendulum, lineFit, SPRING, loads, springData, ellipse, inEllipse, gammaln, gammp, chi2cdf, chi2pdf, solve, polyFit, BALL, ballY, ballData };
  (window.LabModels = window.LabModels || {})['measurement-uncertainty'] = M;

  /* ================= 1. measuring g with a pendulum (3D) ================= */
  const PZ = 2.3;                                                              // height of the pivot above the bench (m)
  // a camera along direction dir, set back and centered so that the points fill the given share of the frame (on a phone the frame is taller)
  function fitView(pts, dir, fov, aspect, fill = 0.86) {
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); };
    const n = unit(dir), r = unit(cross([0, 0, 1], n)), u = cross(n, r), asp = window.innerWidth <= 600 ? Math.max(aspect, 0.8) : aspect, ty = Math.tan(fov * Math.PI / 360), txx = ty / asp;
    let c = [0, 1, 2].map((i) => pts.reduce((s, p) => s + p[i], 0) / pts.length), d = 3 * Math.max(...pts.map((p) => Math.hypot(...p.map((x, i) => x - c[i]))), 1e-3);
    for (let k = 0; k < 60; k++) {
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (const p of pts) { const q = p.map((x, i) => x - c[i]), z = Math.max(0.05 * d, d - dot(q, n)), X = dot(q, r) / (z * txx), Y = dot(q, u) / (z * ty); x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
      const cx = (x0 + x1) / 2 * d * txx, cy = (y0 + y1) / 2 * d * ty; c = c.map((x, i) => x + 0.8 * (r[i] * cx + u[i] * cy));
      d *= 1 + 0.8 * (Math.max(x1 - x0, y1 - y0) / 2 / fill - 1);
    }
    return { camera: c.map((x, i) => x + n[i] * d), target: c };
  }
  // keep a changing figure in frame: refit along the reader's own line of sight when its size changes, never under a drag
  function keepFramed(S, st, key, pts, dir, fov, aspect, fill) {
    if (st.fitKey === key) return;
    if (S.wrap.classList.contains('is-dragging')) { if (!st.fitWait) { st.fitWait = true; S.canvas.addEventListener('pointerup', () => { st.fitWait = false; setTimeout(() => st.refit?.(), 30); }, { once: true }); } return; }
    const first = st.fitKey === undefined; st.fitKey = key; if (first) return;
    const cam = S.camera.position.clone(), tgt = S.controls.target.clone(), home = fitView(pts, dir, fov, aspect, fill), n = cam.clone().sub(tgt), w = fitView(pts, [n.x, n.y, n.z], fov, aspect, fill);
    S.look(home.camera, home.target, true); S.look(w.camera, w.target);
  }
  // the post stands behind the plane of the swing, so the bob never meets it; the ruler hangs behind too
  const POST = [-0.24, 0.32], MDIR = [0.34, -1, 0.17], MASP = 0.95;
  const standPts = (len, amp) => { const s = len * Math.sin(amp) + 0.1; return [[-0.48, -0.06, 0], [0.24, -0.06, 0], [POST[0], POST[1], 2.46], [0.68, 0.16, PZ], [0.68, 0.16, PZ - 2.02], [-s, 0, PZ - len * Math.cos(amp)], [s, 0, PZ - len * Math.cos(amp)]]; };
  D['mu-pendulum-g'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, Lm = clamp(v.L, 0.2, 2), sL = clamp(v.sL, 0.5, 20) / 1000, n = Math.round(clamp(v.n, 1, 50)), sr = clamp(v.st, 0.02, 0.3), th0 = clamp(v.amp, 2, 60) * DEG;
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
      const R = pendulum(Lm, sL, n, sr, th0); st.cur = { Lm, th0, R };
      L.setText(st.cap1, T(tx`A simple pendulum hung from a laboratory stand, its length \(L=${fmt(Lm, 2)}\ \mathrm m\) read off the meter rule. It swings with the exact large-amplitude period \(T=${fmt(R.Tt, 4)}\ \mathrm s\); the gold point is its release position. Drag it to change the length and the amplitude. The bob is drawn larger than life.`, tx`実験用スタンドにつるした単振り子で、長さ \(L=${fmt(Lm, 2)}\ \mathrm m\) を 1 m の物差しで読み取ります。振幅が大きいときの厳密な周期 \(T=${fmt(R.Tt, 4)}\ \mathrm s\) で振れています。金色の点は放す位置です。ドラッグすると長さと振幅が変わります。おもりは実物より大きく描いています。`));
      L.setText(st.cap2, T(tx`Four thousand simulated repetitions of the measurement: each draws a length within \(\sigma_L\) and a time for ${n} swings with a reaction-time error at start and stop, then computes \(g=4\pi^2L/T^2\). Orange: the Gaussian predicted by error propagation. Dashed: the true \(g=${fmt(G0, 2)}\ \mathrm{m/s^2}\).`, tx`測定を 4000 回模擬的に繰り返したものです。各回で \(\sigma_L\) の範囲の長さと、開始と停止の反応時間の誤差を含む ${n} 回の振動の時間を引き、\(g=4\pi^2L/T^2\) を計算します。オレンジは誤差伝播で予測したガウス分布、破線は本当の \(g=${fmt(G0, 2)}\ \mathrm{m/s^2}\) です。`));
      L.setText(st.cap3, T(tx`The error budget: relative uncertainty from each input (they add in quadrature) and the systematic error from using the small-angle formula at this amplitude, which no amount of repetition removes.`, tx`誤差の内訳です。各入力からの相対不確かさ（二乗和で合わさります）と、この振幅で小角近似の式を使うことによる系統誤差を示します。系統誤差は何回繰り返しても消えません。`));
      // the histogram against the propagated Gaussian
      st.g2.replaceChildren();
      const lo = Math.min(G0, R.gNom) - 4 * R.sg, hi = Math.max(G0, R.gNom) + 4 * R.sg, nb = 44, w = (hi - lo) / nb, cnt = new Array(nb).fill(0);
      for (const g of R.mc) { const k = Math.floor((g - lo) / w); if (k >= 0 && k < nb) cnt[k]++; }
      const dens = cnt.map((c) => c / (R.mc.length * w)), pk = Math.max(...dens, 1 / (Math.sqrt(TAU) * R.sg));
      const f = L.fig(st.g2, { x: [lo, hi], y: [0, pk * 1.15], aspect: 0.56, maxH: 260, xlabel: T(tx`\(g\) (m/s²)`, tx`\(g\)（m/s²）`), ylabel: T('probability density', '確率密度') });
      dens.forEach((d, k) => f.rect(lo + k * w, 0, w * 0.92, d, { c: 'c1', fill: true, fo: 0.45, nostroke: true }));
      f.line(L.sample(lo, hi, 200, (g) => [g, Math.exp(-0.5 * ((g - R.gNom) / R.sg) ** 2) / (Math.sqrt(TAU) * R.sg)]), { c: 'c2', w: 2.4 });
      f.vline(G0, { c: 'ink', w: 1.4, dash: '5 4' }); f.vline(R.gNom, { c: 'hl', w: 2 });
      f.text(R.gNom, pk * 0.35, T('estimate', '推定値'), { anchor: R.gNom < G0 ? 'end' : 'start', dx: R.gNom < G0 ? -5 : 5, small: true, c: 'hl', layer: 'main' });
      // the error budget
      st.g3.replaceChildren();
      const items = [[T(tx`length \(\sigma_L/L\)`, tx`長さ \(\sigma_L/L\)`), 100 * R.rL, 'c3'], [T(tx`timing \(2\sigma_T/T\)`, tx`時間 \(2\sigma_T/T\)`), 100 * R.rT, 'c1'], [T('combined', '合計'), 100 * Math.hypot(R.rL, R.rT), 'c2'], [T('amplitude (systematic)', '振幅（系統）'), (100 * Math.abs(R.bias)) / G0, 'c4']];
      const xm = Math.max(0.5, ...items.map((it) => it[1])) * 1.3;
      const b = L.fig(st.g3, { x: [0, xm], y: [0.45, 4.45], aspect: 0.5, maxH: 230, grid: false, xlabel: T('relative error (%)', '相対誤差（%）'), ticksY: [] });
      items.forEach(([lab, val, c], i) => { const y = 4 - i; b.rect(0, y - 0.42, val, 0.4, { c, fill: true, fo: 0.75, nostroke: true }); b.text(val, y - 0.22, `${fmt(val, 2)}%`, { anchor: 'start', dx: 6, dy: 4, small: true, layer: 'main' }); b.text(0, y + 0.06, lab, { anchor: 'start', dx: 3, small: true, c: 'muted', layer: 'main' }); });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', kind: 'fill', label: T('simulated measurements', '模擬した測定') }, { c: 'c2', label: T('error propagation', '誤差伝播') }, { c: 'hl', label: T('estimate from the small-angle formula', '小角近似の式による推定値') }, { c: 'ink', dash: true, label: T(tx`true \(g\)`, tx`本当の \(g\)`) }]);
      const dom = R.rT > R.rL ? T('timing', '時間') : T('length', '長さ');
      ctx.readout([
        { k: T(tx`\(g=4\pi^2L/T^2\pm\sigma_g\)`, tx`\(g=4\pi^2L/T^2\pm\sigma_g\)`), v: tx`\(${fmt(R.gNom, 3)}\pm${fmt(R.sg, 3)}\ \mathrm{m/s^2}\)`, tone: 'key' },
        { k: T('Monte Carlo: mean, spread', 'モンテカルロ：平均、ばらつき'), v: tx`\(${fmt(R.mcMean, 3)},\ ${fmt(R.mcSd, 3)}\ \mathrm{m/s^2}\)` },
        { k: T(tx`period: measured \(T\), small-angle \(2\pi\sqrt{L/g}\)`, tx`周期：測定値 \(T\)、小角近似 \(2\pi\sqrt{L/g}\)`), v: tx`\(${fmt(R.Tt, 4)},\ ${fmt(R.T0, 4)}\ \mathrm s\)` },
        { k: T(tx`timing error per period \(\sigma_T=\sqrt2\,\sigma_t/n\)`, tx`1 周期あたりの時間の誤差 \(\sigma_T=\sqrt2\,\sigma_t/n\)`), v: tx`\(${ft(R.sT * 1000, 2)}\ \mathrm{ms}\)` },
        { k: T('systematic error from the amplitude', '振幅による系統誤差'), v: tx`\(${ft(R.bias, 3)}\ \mathrm{m/s^2}\)`, tone: Math.abs(R.bias) > R.sg ? 'warn' : 'good' },
      ], Math.abs(R.bias) > R.sg
        ? T(tx`The systematic error is now larger than the random one: the result is precise but wrong. Release from a smaller angle, or correct the period with \(T\approx2\pi\sqrt{L/g}\,(1+\theta_0^2/16)\).`, tx`系統誤差がランダムな誤差より大きくなっています。結果は精密ですが正しくありません。もっと小さな角度から放すか、周期を \(T\approx2\pi\sqrt{L/g}\,(1+\theta_0^2/16)\) で補正してください。`)
        : T(tx`The ${dom} term dominates. Timing more swings divides the timing error by \(n\), while reading the length more carefully helps only until timing takes over again: improve the largest term first.`, tx`${dom}の項が支配的です。数える振動の回数を増やすと時間の誤差は \(n\) 分の 1 になりますが、長さを丁寧に読んでも、時間の項が再び支配するまでしか効きません。最も大きな項から改善しましょう。`));

      const bobAt = (th) => [Math.sin(th) * st.cur.Lm, 0, PZ - Math.cos(th) * st.cur.Lm];
      const apply = () => {
        const Sc = st.S3; if (!Sc || st.flat) return;
        const c = st.cur, rel = bobAt(c.th0);
        keepFramed(Sc, st, `${c.Lm}|${Math.ceil(c.th0 / DEG / 15)}`, standPts(c.Lm, c.th0), MDIR, 27, MASP, 0.9);
        st.hdl.at(rel); st.lbL.point([0, 0, PZ - 0.62 * c.Lm]).set([-0.3, 0, PZ - 0.62 * c.Lm - 0.06], tx`\(L=${fmt(c.Lm, 2)}\ \mathrm m\)`);
        st.arc.update(L.sample(0, c.th0, 30, (a) => [Math.sin(a) * 0.22, 0, PZ - Math.cos(a) * 0.22]));
        st.vert.update([[[0, 0, PZ], [0, 0, PZ - c.Lm - 0.08]]]);
        { const a = c.th0 / 2; st.lbA.point([Math.sin(a) * 0.22, 0, PZ - Math.cos(a) * 0.22]); }
        st.lbA.set([-0.3, 0, PZ - 0.16], tx`\(\theta_0=${fmt(c.th0 / DEG, 0)}^\circ\)`);
        if (S3reduced()) { st.th = c.th0; st.om = 0; }
        if (st.Lprev !== c.Lm || st.aprev !== c.th0) { st.Lprev = c.Lm; st.aprev = c.th0; st.th = c.th0; st.om = 0; }
        place(); Sc.invalidate();
      };
      const S3reduced = () => (st.S3 ? st.S3.reduced() : true);
      const place = () => { const p = bobAt(st.th); st.bob.at(p); st.str.update([[0, 0, PZ], p]); };
      const drawFallback = () => {
        st.v3.replaceChildren();
        const c = st.cur, f2 = L.fig(st.v3, { x: [-1.4, 1.4], y: [-0.1, 2.5], equal: true, axes: false, grid: false, maxH: 420 });
        f2.seg([-0.3, 0], [-0.3, 2.35], { c: 'muted', w: 3 }); f2.seg([-0.3, PZ], [0.05, PZ], { c: 'muted', w: 2 }); f2.rect(-0.55, -0.04, 0.5, 0.06, { c: 'ink', fill: true, fo: 0.6 });
        const p = [Math.sin(c.th0) * c.Lm, PZ - Math.cos(c.th0) * c.Lm];
        f2.seg([0, PZ], [0, PZ - c.Lm], { c: 'muted', w: 1, dash: '4 4' }); f2.seg([0, PZ], p, { c: 'ink', w: 1.4 }); f2.circle(p[0], p[1], 0.05, { c: 'hl', fill: true, fo: 1 });
        f2.text(p[0], p[1], tx`\(\theta_0=${fmt(c.th0 / DEG, 0)}^\circ\)`, { anchor: 'start', dx: 10, small: true });
      };
      L.view3d(ctx, v, {
        host: st.v3, aspect: MASP, maxH: 560, ...fitView(standPts(Lm, th0), MDIR, 27, MASP, 0.9), fov: 27,
        label: T('A pendulum on a laboratory stand, swinging. Drag to rotate; drag the gold point to change the length and the release angle.', '実験用スタンドで振れる振り子の 3D 図。ドラッグで回転し、金色の点で長さと放す角度を変えられます。'),
        init(Sc) {
          st.flat = false; st.S3 = Sc; st.Lprev = null; Sc.backdrop(); st.fitKey = undefined; st.refit = apply;
          const paint = { c: '#2f3338', rough: 0.55, coat: 0.3 }, steel = { c: '#c4c9cf', metal: 0.92, rough: 0.22 };
          Sc.box([0.7, 0.44, 0.035], [-0.12, 0.17, 0.0175], paint);
          Sc.tube([[...POST, 0.035], [...POST, 2.42]], { r: 0.012, radial: 24, ...steel });
          const TH = Sc.THREE, al = Math.atan2(-POST[1], -POST[0]), cast = Sc.mat('#3c4249', { metal: 0.6, rough: 0.35 }), boss = new TH.Group();
          const part = (geo, m, x, y, z) => { const q = new TH.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = true; boss.add(q); };
          part(new TH.CylinderGeometry(0.03, 0.03, 0.06, 32).rotateX(Math.PI / 2), cast, 0, 0, 0);                                    // the boss head that clamps the arm to the post
          part(new TH.BoxGeometry(0.05, 0.036, 0.036), cast, 0.04, 0, 0); part(new TH.CylinderGeometry(0.006, 0.006, 0.05, 16), Sc.mat('#c4c9cf', { metal: 0.92, rough: 0.22 }), 0.045, -0.035, 0);
          boss.position.set(...POST, PZ); boss.rotation.z = al; Sc.add(boss);
          Sc.tube([[...POST, PZ], [0.03 * Math.cos(al), 0.03 * Math.sin(al), PZ]], { r: 0.007, radial: 20, ...steel });
          Sc.sphere([0, 0, PZ], 0.012, { c: '#8e959c', metal: 0.9, rough: 0.3 });
          // a wooden metre rule standing behind the pendulum, with centimetre and decimetre marks
          Sc.box([0.035, 0.006, 2.02], [0.42, 0.16, PZ - 1.0], { c: '#d8b77a', rough: 0.6, coat: 0.25 });
          const tk = []; for (let i = 0; i <= 200; i++) { const z = PZ - i * 0.01, l = i % 10 === 0 ? 0.03 : i % 5 === 0 ? 0.02 : 0.012; tk.push([[0.4025, 0.1525, z], [0.4025 + l, 0.1525, z]]); }
          Sc.lines(tk, { c: '#2a2a2a', opacity: 0.9, w: 1 });
          for (const m of [0.5, 1.0, 1.5, 2.0]) Sc.label(`${fmt(m, 1)} m`, [0.45, 0.16, PZ - m], { small: true, c: 'muted' });
          st.str = Sc.tube([[0, 0, PZ], [0, 0, PZ - 1]], { c: Sc.dark ? '#cfc9ba' : '#7d776a', r: 0.003, rough: 0.8, coat: 0 });
          st.bob = Sc.sphere([0, 0, PZ - 1], 0.04, { c: '#b9bec4', metal: 0.95, rough: 0.16 });
          st.vert = Sc.lines([[[0, 0, PZ], [0, 0, PZ - 1]]], { c: Sc.colour('muted').clone().lerp(Sc.colour('plate'), Sc.dark ? 0.2 : 0.35), opacity: 1, w: 1.5 });
          st.arc = Sc.tube([[0, 0, PZ], [0, 0, PZ - 0.1]], { c: 'c2', r: 0.006 });
          st.lbL = Sc.label('', [0, 0, 0], { small: true, align: 'end', to: [0, 0, 0] });
          st.lbA = Sc.label('', [0, 0, 0], { small: true, c: 'c2', align: 'end', to: [0, 0, 0] });
          st.hdl = Sc.handle([0, 0, 0], { c: 'hl', r: 0.03, plane: [[0, 1, 0], [0, 0, 0]], onDrag: (q) => {
            const dx = q.x, dz = PZ - q.z, Ln = clamp(Math.round(Math.hypot(dx, dz) * 100) / 100, 0.2, 2), an = clamp(Math.round(Math.abs(Math.atan2(dx, dz)) / DEG), 2, 60);
            if (Ln !== Math.round(st.cur.Lm * 100) / 100) ctx.set('L', Ln, true);
            ctx.set('amp', an);
            return [Math.sin(an * DEG) * Ln, 0, PZ - Math.cos(an * DEG) * Ln];
          } });
          st.hdl.castShadow = false;
          st.th = th0; st.om = 0;
          Sc.animate((dt) => {
            if (Sc.reduced()) return false;
            const c = st.cur, k = G0 / c.Lm, h = Math.min(dt, 0.05) / 8;
            for (let i = 0; i < 8; i++) {                                    // RK4 for theta'' = -(g/L) sin theta, in real time
              const f1 = [st.om, -k * Math.sin(st.th)], f2 = [st.om + (h / 2) * f1[1], -k * Math.sin(st.th + (h / 2) * f1[0])];
              const f3 = [st.om + (h / 2) * f2[1], -k * Math.sin(st.th + (h / 2) * f2[0])], f4 = [st.om + h * f3[1], -k * Math.sin(st.th + h * f3[0])];
              st.th += (h / 6) * (f1[0] + 2 * f2[0] + 2 * f3[0] + f4[0]); st.om += (h / 6) * (f1[1] + 2 * f2[1] + 2 * f3[1] + f4[1]);
            }
            place(); return true;
          });
          apply(); Sc.fitStage?.();
        },
        update() { apply(); },
        fallback() { st.flat = true; setTimeout(() => drawFallback(), 0); },
      });
      if (st.flat) drawFallback();
    },
  };

  /* ================= 2. a straight-line fit and the covariance of its parameters ================= */
  const NREP = 200;
  D['mu-line-fit'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const st = ctx.state, n = Math.round(clamp(v.n, 4, 20)), sig = clamp(v.sig, 0.2, 3), seed = Math.round(clamp(v.seed, 1, 40)), key = `${n},${sig},${seed}`;
      if (st.key !== key) { st.key = key; st.dy = 0; }
      const Dd = springData(n, sig, seed), ys = Dd.ys.slice(); ys[n - 1] += st.dy;
      const F = lineFit(Dd.xs, ys, Dd.ss), Ftrue = { ...F, a: SPRING.a, b: SPRING.b };
      const reps = Array.from({ length: NREP }, (_, k) => { const E = springData(n, sig, 1000 + seed * 389 + k); return lineFit(E.xs, E.ys, E.ss); });
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Extension of a spring against load, each reading with error bar \(\pm\sigma=${fmt(sig, 1)}\ \mathrm{mm}\), and the least-squares line \(y=a+bx\). The shaded band is \(\pm1\sigma\) of the fitted line itself; it is narrowest at the weighted mean load. Drag the last point to see how one reading moves the fit.`, tx`荷重に対するばねの伸びで、各測定値に誤差棒 \(\pm\sigma=${fmt(sig, 1)}\ \mathrm{mm}\) をつけ、最小二乗直線 \(y=a+bx\) を引いています。網かけは当てはめた直線自体の \(\pm1\sigma\) の幅で、荷重の重み付き平均で最も狭くなります。最後の点をドラッグすると、1 つの測定値が当てはめをどう動かすかがわかります。`));
      const xs = Dd.xs, yl = [0, SPRING.a + SPRING.b * 5.2 + 3];
      const f = L.fig(c1, { x: [0, 5.2], y: yl, aspect: 0.62, maxH: 300, xlabel: T('load (N)', '荷重（N）'), ylabel: T('extension (mm)', '伸び（mm）') });
      const band = (x) => Math.sqrt(F.va + 2 * x * F.cab + x * x * F.vb);
      f.poly([...L.sample(0, 5.2, 60, (x) => [x, F.a + F.b * x + band(x)]), ...L.sample(5.2, 0, 60, (x) => [x, F.a + F.b * x - band(x)])], { c: 'c2', fill: 'c2', fo: 0.18, w: 0 });
      f.line(L.sample(0, 5.2, 2, (x) => [x, F.a + F.b * x]), { c: 'c2', w: 2.4 });
      f.line(L.sample(0, 5.2, 2, (x) => [x, SPRING.a + SPRING.b * x]), { c: 'muted', w: 1.2, dash: '5 4' });
      xs.forEach((x, i) => { f.seg([x, ys[i] - sig], [x, ys[i] + sig], { c: 'c1', w: 1.6 }); f.seg([x - 0.05, ys[i] - sig], [x + 0.05, ys[i] - sig], { c: 'c1', w: 1.4 }); f.seg([x - 0.05, ys[i] + sig], [x + 0.05, ys[i] + sig], { c: 'c1', w: 1.4 }); if (i < n - 1) f.dot(x, ys[i], { c: 'c1', r: 3.5, layer: 'main' }); });
      f.handle(xs[n - 1], ys[n - 1], { c: 'hl', axis: 'y', bounds: [0, 6, yl[0], yl[1]], label: T('the last reading', '最後の測定値'), onDrag: (x, y) => { st.dy = Math.round((y - Dd.ys[n - 1]) * 20) / 20; ctx.redraw(); } });
      L.h('p', 'lab-cap', c1, T(tx`Normalized residuals \((y_i-a-bx_i)/\sigma\). For a good fit they scatter about zero, mostly within \(\pm1\), with no trend.`, tx`規格化した残差 \((y_i-a-bx_i)/\sigma\) です。よい当てはめでは 0 の周りにばらつき、ほとんどが \(\pm1\) の範囲に入り、傾向はありません。`));
      const res = xs.map((x, i) => (ys[i] - F.a - F.b * x) / sig), rm = Math.max(3, ...res.map(Math.abs)) * 1.1;
      const g = L.fig(c1, { x: [0, 5.2], y: [-rm, rm], aspect: 0.3, maxH: 150, xlabel: T('load (N)', '荷重（N）'), ylabel: tx`\(r_i/\sigma\)` });
      g.area([[0, 1], [5.2, 1]], { c: 'muted', fo: 0.1, base: -1 }); g.hline(0, { c: 'muted', w: 1 });
      res.forEach((r, i) => { g.seg([xs[i], 0], [xs[i], r], { c: i === n - 1 ? 'hl' : 'c1', w: 1.6 }); g.dot(xs[i], r, { c: i === n - 1 ? 'hl' : 'c1', r: 3.2, layer: 'main' }); });
      L.h('p', 'lab-cap', c2, T(tx`The fitted parameters as a point in the \((a,b)\) plane, with the ellipses \(\Delta\chi^2=1\) (solid, whose shadows on the axes are \(\pm\sigma_a\), \(\pm\sigma_b\)) and \(\Delta\chi^2=2.30\) (dashed, which holds \(68\%\) of repeats). Gray dots: ${NREP} repeats of the whole experiment. Their tilt is the correlation \(\rho_{ab}\).`, tx`当てはめたパラメータを \((a,b)\) 平面の 1 点として示し、楕円 \(\Delta\chi^2=1\)（実線、軸への影が \(\pm\sigma_a\)、\(\pm\sigma_b\)）と \(\Delta\chi^2=2.30\)（破線、繰り返しの \(68\%\) を含む）を描いています。灰色の点は実験全体を ${NREP} 回繰り返した結果で、その傾きが相関 \(\rho_{ab}\) です。`));
      const e1 = ellipse(F, 1), e2 = ellipse(F, 2.3), e3 = ellipse(Ftrue, 2.3);
      const sa3 = 3.6 * F.sa, sb3 = 3.6 * F.sb, xA = [SPRING.a - sa3, SPRING.a + sa3], yB = [SPRING.b - sb3, SPRING.b + sb3];
      const h = L.fig(c2, { x: xA, y: yB, aspect: 0.95, maxH: 420, xlabel: T(tx`intercept \(a\) (mm)`, tx`切片 \(a\)（mm）`), ylabel: T(tx`slope \(b\) (mm/N)`, tx`傾き \(b\)（mm/N）`) });
      h.poly(e3, { c: 'muted', fill: 'muted', fo: 0.08, w: 0.8, dash: '3 3', layer: 'under' });
      h.vline(F.a - F.sa, { c: 'c4', w: 1, dash: '2 3' }); h.vline(F.a + F.sa, { c: 'c4', w: 1, dash: '2 3' }); h.hline(F.b - F.sb, { c: 'c4', w: 1, dash: '2 3' }); h.hline(F.b + F.sb, { c: 'c4', w: 1, dash: '2 3' });
      h.line(e1, { c: 'c4', w: 2.4 }); h.line(e2, { c: 'c4', w: 1.6, dash: '6 4' });
      h.seg([SPRING.a - 0.12 * F.sa, SPRING.b], [SPRING.a + 0.12 * F.sa, SPRING.b], { c: 'ink', w: 2 }); h.seg([SPRING.a, SPRING.b - 0.12 * F.sb], [SPRING.a, SPRING.b + 0.12 * F.sb], { c: 'ink', w: 2 });
      h.dot(F.a, F.b, { c: 'hl', r: 5.5, layer: 'main' });
      const inside = reps.filter((G) => inEllipse(Ftrue, G.a, G.b, 2.3)).length;
      ctx.state.anim = L.animator(ctx.host, (dt, t, lab) => {
        const k = Math.min(NREP, Math.floor(t * 50)); h.clear('over');
        for (let i = 0; i < k; i++) h.dot(reps[i].a, reps[i].b, { c: 'muted', r: 2.2, layer: 'over' });
        lab.textContent = T(`${k} repeats`, `${k} 回の繰り返し`); return k < NREP;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Repeat the experiment', '実験を繰り返す') });
      L.legend(ctx.host, [{ c: 'c1', label: T('readings with error bars', '誤差棒つきの測定値') }, { c: 'c2', label: T(tx`fit \(y=a+bx\) and its \(\pm1\sigma\) band`, tx`当てはめ \(y=a+bx\) とその \(\pm1\sigma\) の帯`) }, { c: 'muted', dash: true, label: T('the true line', '真の直線') }, { c: 'c4', label: T('confidence ellipses', '信頼楕円') }, { c: 'ink', kind: 'dot', label: T(tx`true \((a,b)\) (cross)`, tx`真の \((a,b)\)（十字）`) }]);
      ctx.readout([
        { k: T(tx`intercept \(a\pm\sigma_a\)`, tx`切片 \(a\pm\sigma_a\)`), v: tx`\(${fmt(F.a, 2)}\pm${fmt(F.sa, 2)}\ \mathrm{mm}\)` },
        { k: T(tx`slope \(b\pm\sigma_b\)`, tx`傾き \(b\pm\sigma_b\)`), v: tx`\(${fmt(F.b, 3)}\pm${fmt(F.sb, 3)}\ \mathrm{mm/N}\)`, tone: 'key' },
        { k: T(tx`correlation \(\rho_{ab}\)`, tx`相関 \(\rho_{ab}\)`), v: fmt(F.rho, 3) },
        { k: T(tx`\(\chi^2/\nu\)`, tx`\(\chi^2/\nu\)`), v: tx`\(${fmt(F.chi2, 2)}/${F.nu}=${fmt(F.chi2 / F.nu, 2)}\)`, tone: F.chi2 / F.nu > 3 ? 'warn' : undefined },
        { k: T(tx`repeats inside \(\Delta\chi^2=2.30\) about the truth`, tx`真値の周りの \(\Delta\chi^2=2.30\) に入る繰り返し`), v: tx`\(${inside}/${NREP}\)` },
      ], Math.abs(st.dy) > 2 * sig
        ? T(tx`One reading displaced by \(${fmt(st.dy / sig, 1)}\sigma\) drags the line and inflates \(\chi^2\), but leaves \(\sigma_a\) and \(\sigma_b\) unchanged: the quoted uncertainties come from the error bars and the loads alone, not from how well the points agree.`, tx`1 つの測定値を \(${fmt(st.dy / sig, 1)}\sigma\) ずらすと直線が引きずられ \(\chi^2\) が大きくなりますが、\(\sigma_a\) と \(\sigma_b\) は変わりません。示す不確かさは誤差棒と荷重だけで決まり、点どうしがどれだけ一致しているかにはよらないのです。`)
        : T(tx`The intercept and slope are strongly anticorrelated because the loads are all positive: a line tipped steeper must start lower to pass through the data. Measuring nearer zero load, or quoting the value at the mean load, removes the correlation.`, tx`荷重がすべて正なので、切片と傾きには強い負の相関があります。傾きを急にした直線は、データを通るためにより低いところから始まらなければなりません。荷重 0 の近くで測るか、平均の荷重での値を示せば相関は消えます。`));
    },
  };

  /* ================= 3. chi-squared: overfitting, underfitting and a p-value ================= */
  D['mu-chi-squared'] = {
    render(ctx, v) {
      const st = ctx.state, deg = Math.round(clamp(v.deg, 0, 6)), sc = clamp(v.sc, 0.5, 2), n = Math.round(clamp(v.n, 8, 30)), seed = Math.round(clamp(v.seed, 1, 40));
      const B = ballData(n, seed), s0 = BALL.sig * sc, ss = B.xs.map(() => s0), fits = [0, 1, 2, 3, 4, 5, 6].map((d) => (n - d - 1 > 0 ? polyFit(B.xs, B.ys, ss, d) : null)), Fd = fits[deg];
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Heights of a ball thrown upward, read from video frames, with the error bars you assume, \(\pm${fmt(s0 * 100, 1)}\ \mathrm{cm}\) (the true scatter is \(2\ \mathrm{cm}\)), and the least-squares polynomial of degree ${deg}. Drag the gold end of an error bar to change the assumed uncertainty.`, tx`上に投げたボールの高さを動画のコマから読み取ったもので、仮定した誤差棒 \(\pm${fmt(s0 * 100, 1)}\ \mathrm{cm}\)（本当のばらつきは \(2\ \mathrm{cm}\)）と、${deg} 次の最小二乗多項式を示します。誤差棒の金色の端をドラッグすると、仮定する不確かさが変わります。`));
      const f = L.fig(c1, { x: [0, 1.2], y: [0.4, 2.7], aspect: 0.6, maxH: 300, xlabel: T(tx`time \(t\) (s)`, tx`時間 \(t\)（s）`), ylabel: T(tx`height \(y\) (m)`, tx`高さ \(y\)（m）`) });
      f.line(L.sample(0, 1.2, 100, (t) => [t, ballY(t)]), { c: 'muted', w: 1.2, dash: '5 4' });
      if (Fd) f.line(L.sample(0.02, 1.18, 240, (t) => [t, clamp(Fd.f(t), 0.3, 2.8)]), { c: 'c2', w: 2.4 });
      B.xs.forEach((t, i) => { f.seg([t, B.ys[i] - s0], [t, B.ys[i] + s0], { c: 'c1', w: 1.4 }); f.dot(t, B.ys[i], { c: 'c1', r: 3.2, layer: 'main' }); });
      const im = Math.floor(n / 2);
      f.handle(B.xs[im], B.ys[im] + s0, { c: 'hl', axis: 'y', bounds: [0, 1.2, B.ys[im] + 0.004, B.ys[im] + 0.05], label: T('assumed error bar', '仮定した誤差棒'), onDrag: (x, y) => ctx.set('sc', clamp(Math.round(((y - B.ys[im]) / BALL.sig) * 20) / 20, 0.5, 2)) });
      L.h('p', 'lab-cap', c1, T(tx`Normalized residuals \((y_i-f(t_i))/\sigma\). A curve that is too simple leaves a pattern; a curve with too many parameters chases the noise and leaves residuals that are too small.`, tx`規格化した残差 \((y_i-f(t_i))/\sigma\) です。単純すぎる曲線は模様を残し、パラメータの多すぎる曲線は雑音を追いかけて小さすぎる残差を残します。`));
      const res = Fd ? B.xs.map((t, i) => (B.ys[i] - Fd.f(t)) / s0) : [], rm = Math.min(12, Math.max(3, ...res.map(Math.abs))) * 1.1;
      const g = L.fig(c1, { x: [0, 1.2], y: [-rm, rm], aspect: 0.3, maxH: 150, xlabel: T(tx`time \(t\) (s)`, tx`時間 \(t\)（s）`), ylabel: tx`\(r_i/\sigma\)` });
      g.area([[0, 1], [1.2, 1]], { c: 'muted', fo: 0.1, base: -1 }); g.hline(0, { c: 'muted', w: 1 });
      res.forEach((r, i) => { const rr = clamp(r, -rm, rm); g.seg([B.xs[i], 0], [B.xs[i], rr], { c: 'c1', w: 1.6 }); g.dot(B.xs[i], rr, { c: 'c1', r: 3, layer: 'main' }); });
      // the chi-squared distribution with nu degrees of freedom and the observed value
      L.h('p', 'lab-cap', c2, T(tx`If the model is right and the error bars are honest, \(\chi^2\) follows the \(\chi^2\) distribution with \(\nu=n-(d+1)\) degrees of freedom, of mean \(\nu\). The p-value is the shaded tail beyond the observed \(\chi^2\).`, tx`モデルが正しく誤差棒が正直なら、\(\chi^2\) は自由度 \(\nu=n-(d+1)\)、平均 \(\nu\) の \(\chi^2\) 分布に従います。p 値は、観測した \(\chi^2\) より先の網かけの裾です。`));
      const nu = Fd ? Fd.nu : 1, xmax = Math.max(nu + 5 * Math.sqrt(2 * nu), 8), obs = Fd ? Fd.chi2 : 0, pdfMax = Math.max(...L.sample(0.05, xmax, 120, (x) => chi2pdf(x, nu)).map((p) => (Number.isFinite(p[1]) ? p[1] : 0)));
      const h = L.fig(c2, { x: [0, xmax], y: [0, Math.min(1, pdfMax) * 1.36], aspect: 0.48, maxH: 220, xlabel: tx`\(\chi^2\)`, ylabel: tx`\(p(\chi^2;\nu=${nu})\)` });
      const pdfPts = L.sample(0.02, xmax, 240, (x) => [x, Math.min(chi2pdf(x, nu), pdfMax * 1.15)]);
      if (obs < xmax) h.area(pdfPts.filter((p) => p[0] >= obs), { c: 'c2', fo: 0.35, base: 0 });
      h.line(pdfPts, { c: 'c4', w: 2.2 });
      if (obs <= xmax) h.vline(obs, { c: 'hl', w: 2.2 }); else h.text(xmax, pdfMax * 0.9, tx`\(\chi^2=${ft(obs, 0)}\to\)`, { anchor: 'end', small: true, c: 'hl', layer: 'main' });
      h.vline(nu, { c: 'muted', w: 1, dash: '3 3' });
      L.h('p', 'lab-cap', c2, T(tx`Reduced \(\chi^2/\nu\) for every degree. It falls steeply until the model can follow the parabola, then settles near 1; extra terms buy almost nothing. Bars beyond the top are clipped.`, tx`次数ごとの換算 \(\chi^2/\nu\) です。モデルが放物線を追えるようになるまで急に下がり、その後は 1 の近くに落ち着きます。余分な項はほとんど何ももたらしません。上端を越える棒は切っています。`));
      const top = 4, q = L.fig(c2, { x: [-1.7, 6.6], y: [0, top], aspect: 0.4, maxH: 190, xlabel: T(tx`degree \(d\)`, tx`次数 \(d\)`), ylabel: tx`\(\chi^2/\nu\)`, ticksX: [0, 1, 2, 3, 4, 5, 6].map((d) => [d, String(d)]) });
      q.hline(1, { c: 'muted', w: 1.2, dash: '4 4' });
      fits.forEach((Fk, d) => { if (!Fk) return; const val = Math.min(top, Fk.red); q.rect(d - 0.32, 0, 0.64, val, { c: d === deg ? 'hl' : 'c1', fill: true, fo: d === deg ? 0.9 : 0.5, nostroke: true }); if (Fk.red > top) q.text(d, top * 0.8, tx`\(${ft(Fk.red, 0)}\)`, { anchor: 'middle', small: true, layer: 'main' }); });
      L.legend(ctx.host, [{ c: 'c1', label: T('readings with assumed error bars', '仮定した誤差棒つきの測定値') }, { c: 'c2', label: T(tx`fitted polynomial; the p-value tail`, tx`当てはめた多項式、p 値の裾`) }, { c: 'muted', dash: true, label: T(tx`the true path \(y_0+v_0t-\tfrac12gt^2\)`, tx`真の軌道 \(y_0+v_0t-\tfrac12gt^2\)`) }, { c: 'c4', label: T(tx`\(\chi^2\) distribution`, tx`\(\chi^2\) 分布`) }]);
      const red = Fd ? Fd.red : NaN, p = Fd ? Fd.p : NaN, gEst = deg === 2 && Fd ? -2 * Fd.c[2] / (Fd.xh * Fd.xh) : null;
      ctx.readout([
        { k: T(tx`\(\chi^2\), \(\nu\)`, tx`\(\chi^2\)、\(\nu\)`), v: tx`\(${ft(obs, 2)},\ ${nu}\)` },
        { k: T(tx`reduced \(\chi^2/\nu\)`, tx`換算 \(\chi^2/\nu\)`), v: tx`\(${ft(red, 3)}\)`, tone: 'key' },
        { k: T('p-value', 'p 値'), v: tx`\(${ft(p, 3)}\)`, tone: p < 0.01 || p > 0.99 ? 'warn' : 'good' },
        { k: T(tx`\(g\) from the quadratic term`, tx`2 次の項からの \(g\)`), v: gEst !== null ? tx`\(${fmt(gEst, 2)}\ \mathrm{m/s^2}\)` : T('degree 2 only', '2 次のときのみ') },
      ], p < 0.01
        ? T(tx`A tiny p-value: either the model cannot describe the data (too low a degree) or the error bars are too small. \(\chi^2\) cannot say which; look at the residuals for a pattern.`, tx`p 値がとても小さくなっています。モデルがデータを表せない（次数が低すぎる）か、誤差棒が小さすぎるかのどちらかです。\(\chi^2\) だけではどちらかわかりません。残差に模様があるかを見てください。`)
        : p > 0.99
          ? T(tx`A p-value near 1 is also a warning: the points agree with the curve better than the error bars allow. The uncertainties are overestimated, or the model has so many parameters that it is fitting the noise.`, tx`p 値が 1 に近いのも警告です。点が誤差棒から期待されるより曲線とよく一致しすぎています。不確かさを過大に見積もっているか、モデルのパラメータが多すぎて雑音に当てはめています。`)
          : T(tx`The fit is consistent with the data at these error bars. A higher degree would lower \(\chi^2\) a little more, but by less than the one degree of freedom each extra parameter costs, so \(\chi^2/\nu\) does not improve.`, tx`この誤差棒のもとで、当てはめはデータと矛盾しません。次数を上げると \(\chi^2\) はもう少し下がりますが、余分なパラメータ 1 つが消費する自由度 1 より小さくしか下がらないので、\(\chi^2/\nu\) はよくなりません。`));
    },
  };
})();
