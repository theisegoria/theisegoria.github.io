'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  // numbers for TeX: fixed decimals, no exponent, no negative zero
  const fmt = (x, d = 3) => { if (!Number.isFinite(x)) return x < 0 ? '-\\infty' : '\\infty'; const a = Number(x.toFixed(d)); return a === 0 ? '0' : (a < 0 ? '-' : '') + String(Math.abs(a)); };
  // significant figures with a TeX power of ten for very small or large values
  const sci = (x, s = 3) => {
    if (x === 0) return '0';
    if (!Number.isFinite(x)) return x < 0 ? '-\\infty' : '\\infty';
    const e = Math.floor(Math.log10(Math.abs(x)));
    if (e >= -3 && e < 5) return fmt(x, Math.max(0, s - 1 - e));
    let m = x / 10 ** e, ee = e; if (Math.abs(Number(m.toFixed(s - 1))) >= 10) { m /= 10; ee += 1; }
    return `${fmt(m, s - 1)}\\times10^{${ee}}`;
  };

  /* ---------------- models (no DOM) ----------------
   * 1. Limits. lim_{x->a} f(x) = L means: for every eps > 0 there is a delta > 0 with |f(x) - L| < eps whenever
   *    0 < |x - a| < delta. For a candidate L the largest admissible delta is the distance from a to the nearest
   *    "bad" point x != a with |f(x) - L| >= eps. deltaMax scans outward from a on each side (steps shrink like x^2
   *    near 0 for sin(1/x) and x sin(1/x), whose oscillations do too), then bisects the first crossing. Known facts
   *    replace the scan where it cannot terminate: |sin(1/x) - L| <= 1 + |L| everywhere, so every delta works when
   *    eps > 1 + |L| and none at a = 0 otherwise; |x sin(1/x)| <= |x|, so the disc |x| < eps - |L| holds no bad point.
   *    Bisection for the intermediate value theorem keeps the half on which f - c changes sign.
   * 2. Derivatives. Difference quotient D(h) = (f(x0 + h) - f(x0))/h, exact f', f''. Mean value points: zeros of
   *    f'(c) - D(h) in the open interval, found by a sign scan and bisection, skipping corners where f' jumps.
   * 3. Integrals. Left, right, midpoint and trapezoid sums on [0, X] with n equal steps h = X/n; the exact
   *    accumulation A(X) = int_0^X f; erf by its Maclaurin series (x <= 2.5) and the Laplace continued fraction
   *    for erfc beyond. Errors S_n - A(X) (Euler-Maclaurin): -+(f(X) - f(0)) h/2 + O(h^2) for left and right,
   *    -(h^2/24)(f'(X) - f'(0)) + O(h^4) for the midpoint rule, +(h^2/12)(f'(X) - f'(0)) + O(h^4) for the trapezoid.
   */

  /* ---- 1. limits and the epsilon-delta game ---- */
  const W1 = 3; // the scan never looks farther than this from a (the figure shows [-2, 2])
  const FL = [
    { f: (x) => x * x, y: [-0.45, 4.3] },
    { f: (x) => (x === 0 ? NaN : Math.sin(x) / x), y: [-0.45, 1.35] },
    { f: (x) => x / 2 + (x >= 0 ? 1 : 0), y: [-1.25, 2.3], jump: 0 },
    { f: (x) => (x === 0 ? NaN : Math.sin(1 / x)), y: [-1.45, 1.45], osc: true },
    { f: (x) => (x === 0 ? 0 : x * Math.sin(1 / x)), y: [-0.5, 1.3], osc: true },
  ];
  const isZero = (a) => Math.abs(a) < 1e-9;
  // the limit at a (null when there is none) and the reference value the candidate L is measured from
  function limitAt(fi, a) {
    if (!isZero(a)) { const y = FL[fi].f(a); return { lim: y, ref: y }; }
    return [{ lim: 0, ref: 0 }, { lim: 1, ref: 1 }, { lim: null, ref: 0.5, left: 0, right: 1 }, { lim: null, ref: 0 }, { lim: 0, ref: 0 }][fi];
  }
  // the largest delta for which 0 < |x - a| < delta forces |f(x) - L| < eps
  function deltaMax(fi, a, Lc, eps) {
    const F = FL[fi], f = F.f;
    const bad = (x) => { const y = f(x); return Number.isFinite(y) && Math.abs(y - Lc) >= eps; };
    if (fi === 3 && eps > 1 + Math.abs(Lc)) return { delta: Infinity, none: false, all: true };
    const r0 = fi === 4 ? eps - Math.abs(Lc) : 0;
    if (isZero(a)) {
      a = 0;
      if (fi === 3) return { delta: 0, none: true, why: 'osc' };
      if (fi === 4 && r0 <= 0) return { delta: 0, none: true, why: 'osc' };
    }
    let best = Infinity, xs = null, capped = false;
    for (const dir of [1, -1]) {
      const s0 = a === 0 && fi === 4 ? r0 : 1e-9;
      let x = a + dir * s0, prev = a, found = bad(x), acc = false, steps = 0;
      while (!found && Math.abs(x - a) < Math.min(W1, best)) {
        const h = F.osc ? clamp(0.04 * x * x, 1e-7, 0.004) : 0.004;
        let xn = x + dir * h;
        if (F.osc && x * dir < 0 && (Math.abs(xn) < Math.max(r0, 1e-6) || xn * x <= 0)) {
          if (r0 > 1e-6) xn = dir * r0;            // the disc |x| < r0 holds no bad point: jump across it
          else { acc = true; found = true; break; } // bad points accumulate at 0
        }
        prev = x; x = xn; found = bad(x);
        if (++steps > 4e5) { capped = true; break; }
      }
      if (!found) continue;
      let xb;
      if (acc) xb = 0;
      else { let g = prev, b = x; for (let k = 0; k < 64; k++) { const m = (g + b) / 2; if (bad(m)) b = m; else g = m; } xb = b; }
      const d = Math.abs(xb - a);
      if (d < best) { best = d; xs = xb; }
    }
    if (best < 1e-7) return { delta: 0, none: true, why: 'far', xs };
    return { delta: best, none: false, xs, all: !Number.isFinite(best), capped };
  }
  // bisection for f(x) = c on [p, q] (the intermediate value theorem)
  const BIS = [
    { p: 0, q: 2, c: 2, xr: [-0.1, 2.1], yr: [-0.5, 4.3] },
    { p: 0.5, q: 3, c: 0.5, xr: [0.3, 3.2], yr: [-0.35, 1.15] },
    { p: -1.5, q: 1.5, c: 0.5, xr: [-1.7, 1.7], yr: [-1.05, 1.95] },
    { p: 0.25, q: 1, c: 0, xr: [0.2, 1.05], yr: [-1.2, 1.2] },
    { p: 0.05, q: 0.6, c: 0.1, xr: [0.02, 0.64], yr: [-0.26, 0.66] },
  ];
  function bisect(fi, K) {
    const B = BIS[fi], f = FL[fi].f, g = (x) => f(x) - B.c;
    let p = B.p, q = B.q; const sp = Math.sign(g(p)), out = [[p, q]];
    for (let k = 0; k < K; k++) { const m = (p + q) / 2, gm = g(m); if (gm === 0) { p = m; q = m; } else if (Math.sign(gm) === sp) p = m; else q = m; out.push([p, q]); }
    return out;
  }

  /* ---- 2. derivatives ---- */
  const X2 = 2.6;
  const FD = [
    { f: (x) => x ** 3 / 3 - x, d: (x) => x * x - 1, d2: (x) => 2 * x, y: [-2.5, 2.5], dy: [-1.6, 6], corners: [] },
    { f: (x) => Math.exp(-x * x), d: (x) => -2 * x * Math.exp(-x * x), d2: (x) => (4 * x * x - 2) * Math.exp(-x * x), y: [-0.3, 1.3], dy: [-1.05, 1.05], corners: [] },
    { f: (x) => Math.sin(2 * x), d: (x) => 2 * Math.cos(2 * x), d2: (x) => -4 * Math.sin(2 * x), y: [-1.45, 1.45], dy: [-2.4, 2.4], corners: [] },
    { f: (x) => Math.abs(x * x - 1), d: (x) => (Math.abs(x * x - 1) < 1e-12 ? NaN : Math.sign(x * x - 1) * 2 * x), d2: (x) => (Math.abs(x * x - 1) < 1e-12 ? NaN : 2 * Math.sign(x * x - 1)), y: [-0.6, 6.2], dy: [-5.8, 5.8], corners: [-1, 1] },
  ];
  const dq = (fi, x0, h) => (FD[fi].f(x0 + h) - FD[fi].f(x0)) / h;
  const isCorner = (fi, x) => FD[fi].corners.some((c) => Math.abs(c - x) < 1e-9);
  // one-sided derivatives (equal away from corners)
  function oneSided(fi, x) { const F = FD[fi]; if (!isCorner(fi, x)) { const d = F.d(x); return [d, d]; } const c = FD[fi].corners.find((c) => Math.abs(c - x) < 1e-9); return [F.d(c - 1e-7), F.d(c + 1e-7)].map((v) => Math.round(v * 1e5) / 1e5); }
  // points c strictly between a and b with f'(c) = (f(b) - f(a))/(b - a)
  function mvtPoints(fi, a, b) {
    if (a > b) [a, b] = [b, a];
    const F = FD[fi], m = (F.f(b) - F.f(a)) / (b - a), g = (c) => F.d(c) - m, out = [], N = 800;
    const inner = (u, w) => F.corners.some((c) => c >= u - 1e-12 && c <= w + 1e-12);
    let u = a + (b - a) / N, gu = g(u);
    for (let i = 2; i < N; i++) {
      const w = a + ((b - a) * i) / N, gw = g(w);
      if (gu === 0 && !inner(u, u)) out.push(u);
      else if (gu * gw < 0 && !inner(u, w)) {
        let p = u, q = w, gp = gu;
        for (let k = 0; k < 60; k++) { const r = (p + q) / 2, gr = g(r); if (gr * gp <= 0) q = r; else { p = r; gp = gr; } }
        const c = (p + q) / 2; if (Math.abs(g(c)) < 1e-6) out.push(c);
      }
      u = w; gu = gw;
    }
    return { m, cs: out };
  }
  // turning points: zeros of f' where it changes sign, and corners where the one-sided slopes have opposite signs
  function turning(fi, x0 = -X2, x1 = X2) {
    const F = FD[fi], out = [], N = 1200;
    let u = x0, du = F.d(u);
    for (let i = 1; i <= N; i++) {
      const w = x0 + ((x1 - x0) * (i - 0.0137)) / N, dw = F.d(w);
      if (Number.isFinite(du) && Number.isFinite(dw) && du * dw < 0 && !F.corners.some((c) => c > u && c < w)) {
        let p = u, q = w, dp = du; for (let k = 0; k < 60; k++) { const r = (p + q) / 2, dr = F.d(r); if (dr * dp <= 0) q = r; else { p = r; dp = dr; } }
        out.push((p + q) / 2);
      }
      u = w; du = dw;
    }
    for (const c of F.corners) { const [l, r] = oneSided(fi, c); if (l * r < 0 && c > x0 && c < x1) out.push(c); }
    return out.sort((p, q) => p - q);
  }

  /* ---- 3. integrals ---- */
  const X3 = 4, SQPI = Math.sqrt(Math.PI);
  function erf(x) {
    const s = Math.sign(x), a = Math.abs(x);
    if (a <= 2.5) { let term = a, sum = a; for (let n = 1; n < 80; n++) { term *= (-a * a) / n; const t = term / (2 * n + 1); sum += t; if (Math.abs(t) < 1e-17 * Math.abs(sum)) break; } return (s * 2 * sum) / SQPI; }
    let K = a; for (let k = 80; k >= 1; k--) K = a + k / 2 / K;
    return s * (1 - Math.exp(-a * a) / SQPI / K);
  }
  const FI = [
    { f: Math.cos, A: Math.sin, df: (x) => -Math.sin(x), y: [-1.22, 1.22], Ay: [-0.9, 1.25] },
    { f: (x) => 1 / (1 + x), A: (x) => Math.log1p(x), df: (x) => -1 / ((1 + x) * (1 + x)), y: [-0.08, 1.12], Ay: [-0.08, 1.75] },
    { f: (x) => Math.exp(-x * x), A: (x) => 0.5 * SQPI * erf(x), df: (x) => -2 * x * Math.exp(-x * x), y: [-0.08, 1.12], Ay: [-0.08, 1.02] },
    { f: (x) => (x < 2 ? 1 : -0.5), A: (x) => (x <= 2 ? x : 2 - (x - 2) / 2), df: () => 0, y: [-0.75, 1.22], Ay: [-0.1, 2.2], jump: 2 },
  ];
  // rule 0 left, 1 right, 2 midpoint, 3 trapezoid; nodes at k h, h = X/n
  function riemann(fi, X, n, rule) {
    const f = FI[fi].f, h = X / n; let s = 0;
    for (let k = 0; k < n; k++) { const a = k * h, b = (k + 1) * h; s += rule === 0 ? f(a) : rule === 1 ? f(b) : rule === 2 ? f((a + b) / 2) : (f(a) + f(b)) / 2; }
    return s * h;
  }
  // the leading error term S_n - A(X), from the Euler-Maclaurin formula
  function leadingError(fi, X, n, rule) {
    const F = FI[fi], h = X / n, dF = F.f(X) - F.f(0), dd = F.df(X) - F.df(0);
    return [-dF * h / 2, dF * h / 2, -dd * h * h / 24, dd * h * h / 12][rule];
  }

  const M = { FL, W1, limitAt, deltaMax, BIS, bisect, FD, X2, dq, isCorner, oneSided, mvtPoints, turning, FI, X3, erf, riemann, leadingError };
  (window.LabModels = window.LabModels || {})['calculus'] = M;
  if (!L.fig) return; // model-only load (checks)

  const empty = (G) => { while (G.firstChild) G.removeChild(G.firstChild); };
  const r2 = (x) => Math.round(x * 100) / 100;

  /* ================= 1. limits, continuity and the intermediate value theorem ================= */
  const FL_TEX = [tx`f(x)=x^2`, tx`f(x)=\frac{\sin x}{x}`, tx`f(x)=\tfrac x2\ (x<0),\ 1+\tfrac x2\ (x\ge0)`, tx`f(x)=\sin\frac1x`, tx`f(x)=x\sin\frac1x`];
  // graph points, with null wherever the curve must break (a jump, a hole, the oscillation near 0)
  function limitCurve(fi) {
    const f = FL[fi].f, pts = [];
    if (FL[fi].osc) {
      const N = 1500, u0 = 0.003, q = 2 / u0;
      for (let i = N; i >= 0; i--) { const x = -u0 * q ** (i / N); pts.push([x, f(x)]); }
      pts.push(null);
      for (let i = 0; i <= N; i++) { const x = u0 * q ** (i / N); pts.push([x, f(x)]); }
      return pts;
    }
    const N = 560;
    for (let i = 0; i <= N; i++) {
      const x = -2 + (4 * i) / N + (fi === 1 ? 1e-6 : 0), xp = -2 + (4 * (i - 1)) / N;
      if (fi === 2 && i > 0 && xp < 0 && x >= 0) { pts.push([-1e-9, f(-1e-9)], null, [0, f(0)]); }
      const y = f(x); pts.push(Number.isFinite(y) ? [x, y] : null);
    }
    return pts;
  }
  // split a polyline into runs inside and outside the band |y - L| < eps
  function bandRuns(pts, inside) {
    const out = []; let cur = null, st = null;
    for (const p of pts) {
      if (!p) { cur = null; continue; }
      const s = inside(p[1]);
      if (cur && s === st) cur.push(p);
      else { if (cur) cur.push(p); cur = [p]; st = s; out.push({ s, pts: cur }); }
    }
    return out;
  }
  D['calc1-limits'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop(); ctx.host.replaceChildren();
      const fi = v.fn, F = FL[fi], a = isZero(v.a) ? 0 : v.a, LM = limitAt(fi, a), Lc = LM.ref + v.off, eps = v.eps;
      const R = deltaMax(fi, a, Lc, eps), fin = !R.none, all = fin && R.all, dS = all ? 2.2 : R.delta;
      const isLim = LM.lim !== null && Math.abs(LM.lim - Lc) < 1e-9;
      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`The limit of \(${FL_TEX[fi]}\) as \(x\to a\). The sceptic chooses the half-width \(\varepsilon\) of the teal band around a candidate limit \(L\); you must answer with a \(\delta\) so that every \(x\ne a\) within \(\delta\) of \(a\) has \(f(x)\) inside the band. The figure finds the largest such \(\delta\) (gold strip). Drag the blue handle to move \(a\), the teal handle to move \(L\) and the gold handle to change \(\varepsilon\). On the right, the same function under bisection.`, tx`\(x\to a\) のときの \(${FL_TEX[fi]}\) の極限です。疑う人が、候補の極限 \(L\) のまわりの青緑の帯の半幅 \(\varepsilon\) を選びます。あなたは \(\delta\) で答え、\(a\) から \(\delta\) 以内にある \(x\ne a\) のすべてで \(f(x)\) が帯に入るようにしなければなりません。図はそのような \(\delta\) のうち最大のもの（金色の帯）を見つけます。青いハンドルで \(a\) を、青緑のハンドルで \(L\) を、金色のハンドルで \(\varepsilon\) を動かしてください。右は同じ関数に二分法を使ったものです。`));
      const row = L.h('div', 'lab-row', ctx.host), cA = L.h('div', 'lab-col', row), cB = L.h('div', 'lab-col', row);
      const capA = L.h('p', 'lab-cap', cA);
      L.setText(capA, T(fin ? (all ? tx`Here every \(\delta\) works: the band holds the whole graph.` : tx`Largest \(\delta=${sci(R.delta, 3)}\): the graph first leaves the band at the orange point.`) : tx`No \(\delta\) works for this \(\varepsilon\) and \(L\): points arbitrarily close to \(a\) lie outside the band.`, fin ? (all ? tx`ここではどんな \(\delta\) でもかまいません。帯がグラフ全体を含んでいます。` : tx`最大の \(\delta=${sci(R.delta, 3)}\) です。グラフはオレンジの点で初めて帯の外に出ます。`) : tx`この \(\varepsilon\) と \(L\) では、どの \(\delta\) もうまくいきません。\(a\) にいくらでも近い点が帯の外にあります。`));
      const y0 = Math.min(F.y[0], Lc - eps - 0.12), y1 = Math.max(F.y[1], Lc + eps + 0.12);
      const f = L.fig(cA, { x: [-2, 2], y: [y0, y1], aspect: 0.78, maxH: 430, xlabel: tx`\(x\)`, ylabel: tx`\(f(x)\)` });
      f.rect(-2, Lc - eps, 4, 2 * eps, { c: 'c3', fill: 'c3', fo: 0.16, nostroke: true, layer: 'under' });
      if (fin) f.rect(a - dS, y0, 2 * dS, y1 - y0, { c: 'hl', fill: 'hl', fo: 0.13, nostroke: true, layer: 'under' });
      f.hline(Lc + eps, { c: 'c3', w: 1.2, dash: '5 4' }); f.hline(Lc - eps, { c: 'c3', w: 1.2, dash: '5 4' }); f.hline(Lc, { c: 'c3', w: 1.7, dash: false });
      if (fin && !all) { f.vline(a - dS, { c: 'hl', w: 1.6 }); f.vline(a + dS, { c: 'hl', w: 1.6 }); }
      f.vline(a, { c: 'muted', w: 1, dash: '2 3' });
      if (LM.lim !== null && !isLim) f.hline(LM.lim, { c: 'muted', w: 1.1, dash: '2 3' });
      // the oscillation that no polyline can resolve, drawn as the region it fills
      if (fi === 3) f.rect(-0.003, -1, 0.006, 2, { c: 'c2', fill: 'c2', fo: 0.55, nostroke: true });
      if (fi === 4) f.poly([[-0.003, 0.003], [0, 0], [0.003, 0.003], [0.003, -0.003], [0, 0], [-0.003, -0.003]], { c: 'c1', fill: 'c1', fo: 0.6, w: 0.6 });
      const inside = (y) => Math.abs(y - Lc) < eps;
      for (const run of bandRuns(limitCurve(fi), inside)) if (run.pts.length > 1) f.line(run.pts, { c: run.s ? 'c1' : 'c2', w: 2.3 });
      if (fi === 1) f.dot(0, 1, { c: 'c1', r: 4.5, hollow: true });
      if (fi === 2) { f.dot(0, 0, { c: inside(0) ? 'c1' : 'c2', r: 4.5, hollow: true }); f.dot(0, 1, { c: inside(1) ? 'c1' : 'c2', r: 4.5 }); }
      if (fin && !all && R.xs !== null && !(F.osc && R.xs === 0)) {
        const yb = F.f(R.xs);
        if (Number.isFinite(yb)) f.dot(R.xs, clamp(yb, y0, y1), { c: 'c2', r: 5.5, layer: 'over' });
      }
      if (fin) { const right = a + dS < 1.2; f.text(right ? a + dS : a - dS, y1, all ? T(tx`any \(\delta\)`, tx`どの \(\delta\) でも`) : tx`\(\delta=${sci(R.delta, 3)}\)`, { anchor: all ? 'middle' : right ? 'start' : 'end', dx: all ? 0 : right ? 6 : -6, dy: 17, c: 'ink', small: true }); }
      f.text(2, Lc + eps, tx`\(L+\varepsilon\)`, { anchor: 'end', dx: -26, dy: -6, small: true, c: 'c3' });
      f.text(2, Lc - eps, tx`\(L-\varepsilon\)`, { anchor: 'end', dx: -26, dy: 15, small: true, c: 'c3' });
      f.text(-2, Lc, tx`\(L\)`, { anchor: 'start', dx: 32, dy: -8, small: true, c: 'c3' });
      f.text(a, y0, tx`\(a\)`, { dx: 13, dy: -9, small: true, c: 'c1' });
      f.handle(-1.93, Lc, { c: 'c3', axis: 'y', bounds: [-2, 2, LM.ref - 1, LM.ref + 1], label: T('Candidate limit L', '候補の極限 L'), onDrag: (_, y) => ctx.set('off', r2(y - LM.ref)) });
      f.handle(1.93, Lc + eps, { c: 'hl', axis: 'y', bounds: [-2, 2, Lc + 0.01, Lc + 1.5], label: T('Half-width epsilon of the band', '帯の半幅 ε'), onDrag: (_, y) => ctx.set('eps', r2(y - Lc)) });
      f.handle(a, y0 + (y1 - y0) * 0.035, { c: 'c1', axis: 'x', bounds: [-1.5, 1.5, y0, y1], label: T('The point a', '点 a'), onDrag: (x) => ctx.set('a', Math.round(x * 20) / 20) });

      /* the intermediate value theorem by bisection */
      const B = BIS[fi], K = v.steps, its = bisect(fi, K), g0 = B.yr[0], g1 = B.yr[1], gs = g1 - g0, barTop = g0 - gs * 0.06, barH = gs * 0.42;
      const capB = L.h('p', 'lab-cap', cB), hostB = L.h('div', '', cB);
      L.setText(capB, T(tx`Bisection for \(f(x)=${fmt(B.c, 2)}\) on \([${fmt(B.p, 2)},${fmt(B.q, 2)}]\): the endpoint values lie on opposite sides of the level, so the half that still changes sign is kept. Each bar below is one step.`, tx`\([${fmt(B.p, 2)},${fmt(B.q, 2)}]\) で \(f(x)=${fmt(B.c, 2)}\) を二分法で解きます。両端の値が水準の両側にあるので、符号の変わる半分を残していきます。下の棒が一歩ずつの区間です。`));
      const tstep = gs > 3 ? 1 : gs > 1.4 ? 0.5 : 0.25, ty = [];
      for (let y = Math.ceil(g0 / tstep) * tstep; y <= g1 + 1e-9; y += tstep) ty.push([y, String(Math.round(y * 100) / 100)]);
      const g = L.fig(hostB, { x: B.xr, y: [barTop - barH, g1], aspect: 0.78, maxH: 430, xlabel: tx`\(x\)`, ylabel: tx`\(f(x)\)`, ticksY: ty });
      g.hline(B.c, { c: 'c4', w: 1.6, dash: '6 4' });
      g.text(B.xr[1], B.c, tx`\(y=${fmt(B.c, 2)}\)`, { anchor: 'end', dx: -6, dy: -7, small: true, c: 'c4' });
      g.hline(g0, { c: 'muted', w: 0.8 });
      const gp = []; const NB = 700;
      for (let i = 0; i <= NB; i++) {
        const x = B.xr[0] + ((B.xr[1] - B.xr[0]) * i) / NB, xp = B.xr[0] + ((B.xr[1] - B.xr[0]) * (i - 1)) / NB;
        if (fi === 2 && i > 0 && xp < 0 && x >= 0) gp.push([-1e-9, F.f(-1e-9)], null, [0, F.f(0)]);
        const y = F.f(x); gp.push(Number.isFinite(y) && y > g0 - 0.02 ? [x, Math.min(y, g1 + 1)] : null);
      }
      let seg = []; const flush = () => { if (seg.length > 1) g.line(seg, { c: 'ink', w: 2.1 }); seg = []; };
      for (const p of gp) { if (!p) { flush(); continue; } seg.push(p); } flush();
      if (fi === 2) { g.dot(0, 0, { c: 'ink', r: 4, hollow: true }); g.dot(0, 1, { c: 'ink', r: 4 }); }
      const G = g.group('main'), dyBar = barH / (Math.max(K, 1) + 1);
      const frame = (Kc) => {
        empty(G);
        const [p, q] = its[Kc];
        G.appendChild(g.rect(p, g0, Math.max(q - p, 1e-9), gs, { c: 'hl', fill: 'hl', fo: 0.16, nostroke: true }));
        for (let k = 0; k <= Kc; k++) {
          const [pk, qk] = its[k], yk = barTop - dyBar * (k + 0.5), cur = k === Kc;
          G.appendChild(g.seg([pk, yk], [qk, yk], { c: cur ? 'hl' : 'c4', w: cur ? 3.2 : 2, op: cur ? 1 : 0.55 }));
          if (k < 12 || cur) { G.appendChild(g.dot(pk, yk, { c: cur ? 'hl' : 'c4', r: cur ? 3.4 : 2 })); G.appendChild(g.dot(qk, yk, { c: cur ? 'hl' : 'c4', r: cur ? 3.4 : 2 })); }
        }
        for (const [x, s] of [[p, 0], [q, 1]]) { const y = F.f(x); if (Number.isFinite(y)) G.appendChild(g.dot(x, clamp(y, g0, g1), { c: 'ink', r: 4.2 })); }
        if (Kc > 0) { const m = (p + q) / 2; G.appendChild(g.seg([m, g0], [m, g1], { c: 'hl', w: 1.2, dash: '3 3' })); }
      };
      frame(K);
      { const lr = (its[K][0] + its[K][1]) / 2 > (B.xr[0] + B.xr[1]) / 2; g.text(lr ? B.xr[0] : B.xr[1], barTop - barH, T('nested intervals', '縮小区間'), { anchor: lr ? 'start' : 'end', dx: lr ? 6 : -6, dy: -7, small: true, c: 'muted' }); }
      const animHost = L.h('div', '', ctx.host);
      st.anim = L.animator(animHost, (dt, t, lb) => {
        const Kc = Math.min(K, Math.floor(t / 0.5)); frame(Kc);
        lb.textContent = T(`step ${Kc} of ${K}`, `${K} 歩のうち ${Kc} 歩`);
        return Kc < K;
      }, { autoplay: false, once: true, initialT: 999, duration: 0.5 * K + 0.6, playLabel: T('Play: bisect step by step', '再生：一歩ずつ二分する') });

      L.legend(ctx.host, [{ c: 'c1', label: T(tx`graph inside the band \(|f(x)-L|<\varepsilon\)`, tx`帯 \(|f(x)-L|<\varepsilon\) の中のグラフ`) }, { c: 'c2', label: T('graph outside the band', '帯の外のグラフ') }, { c: 'hl', kind: 'fill', label: T(tx`\(0<|x-a|<\delta\), and the bisection interval`, tx`\(0<|x-a|<\delta\)、および二分法の区間`) }, { c: 'c4', dash: true, label: T(tx`level \(y=c\) and earlier intervals`, tx`水準 \(y=c\) とそれまでの区間`) }]);

      const [pK, qK] = its[K], dg = qK > pK ? clamp(Math.ceil(-Math.log10(qK - pK)) + 1, 5, 9) : 5, items = [
        { k: tx`\(a\)`, v: tx`\(${fmt(a, 2)}\)` },
        { k: tx`\(L\)`, v: tx`\(${fmt(Lc, 3)}\)`, tone: 'key' },
        { k: tx`\(\varepsilon\)`, v: tx`\(${fmt(eps, 2)}\)` },
        { k: tx`\(\delta\)`, v: fin ? (all ? T('any', 'どれでも') : tx`\(${sci(R.delta, 4)}\)`) : T('none', 'なし'), tone: fin ? 'good' : 'warn' },
        { k: T(tx`limit at \(a\)`, tx`\(a\) での極限`), v: LM.lim === null ? T('none', 'なし') : tx`\(${fmt(LM.lim, 4)}\)` },
        { k: T(tx`interval after ${K} steps`, tx`${K} 歩後の区間`), v: tx`\([${fmt(pK, dg)},\ ${fmt(qK, dg)}]\)` },
      ];
      const d = LM.lim === null ? 0 : Math.abs(LM.lim - Lc);
      let note;
      if (!fin && R.why === 'osc' && fi === 3) note = T(tx`Near \(0\), \(\sin(1/x)\) runs through every value in \([-1,1]\) on each interval \(\bigl[\tfrac{1}{(2k+1.5)\pi},\tfrac{1}{(2k+0.5)\pi}\bigr]\), and these crowd into every neighbourhood of \(0\). A band must hold \([-1,1]\), which needs \(\varepsilon>1+|L|\), so for smaller \(\varepsilon\) no \(\delta\) exists and there is no limit.`, tx`\(0\) の近くで \(\sin(1/x)\) は、区間 \(\bigl[\tfrac{1}{(2k+1.5)\pi},\tfrac{1}{(2k+0.5)\pi}\bigr]\) ごとに \([-1,1]\) のすべての値をとり、これらの区間は \(0\) のどんな近くにも詰まっています。帯が \([-1,1]\) を含むには \(\varepsilon>1+|L|\) が必要なので、それより小さい \(\varepsilon\) ではどの \(\delta\) も存在せず、極限はありません。`);
      else if (!fin && R.why === 'osc') note = T(tx`\(x\sin(1/x)\) vanishes at \(x=1/(k\pi)\), as close to \(0\) as you like, so a band that excludes \(0\) (here \(|L|\ge\varepsilon\)) fails in every neighbourhood. Put \(L=0\): then \(|x\sin(1/x)|\le|x|\) and \(\delta=\varepsilon\) always works. The limit is \(0\) by squeezing.`, tx`\(x\sin(1/x)\) は \(x=1/(k\pi)\) で \(0\) になり、その点は \(0\) にいくらでも近くにあります。\(0\) を含まない帯（ここでは \(|L|\ge\varepsilon\)）は、どの近傍でも失敗します。\(L=0\) とすると \(|x\sin(1/x)|\le|x|\) なので、\(\delta=\varepsilon\) でいつもうまくいきます。はさみうちにより極限は \(0\) です。`);
      else if (fi === 2 && isZero(a) && !fin && eps > 0.5) note = T(tx`This band is wider than the jump, but it is centred at \(L=${fmt(Lc, 2)}\), so it misses the values just ${Lc > 0.5 ? tx`left of \(0\), which approach \(0\)` : tx`right of \(0\), which approach \(1\)`}. With \(L=\tfrac12\) every \(\varepsilon>\tfrac12\) has a \(\delta\); for \(\varepsilon\le\tfrac12\) no \(L\) works, so there is no limit.`, tx`この帯は跳びより広いのですが、中心が \(L=${fmt(Lc, 2)}\) にあるので、${Lc > 0.5 ? tx`\(0\) のすぐ左で \(0\) に近づく値` : tx`\(0\) のすぐ右で \(1\) に近づく値`}を取りこぼします。\(L=\tfrac12\) なら \(\varepsilon>\tfrac12\) のすべてに \(\delta\) がありますが、\(\varepsilon\le\tfrac12\) ではどの \(L\) もうまくいかないので、極限はありません。`);
      else if (fi === 2 && isZero(a) && !fin) note = T(tx`The one-sided limits are \(0\) from the left and \(1\) from the right. A band of half-width \(\varepsilon\le\tfrac12\) cannot hold values near both, so no \(\delta\) exists and the limit does not exist. On the right, bisection still homes in on \(x=0\), but \(f\) never equals \(\tfrac12\) there: the intermediate value theorem needs continuity.`, tx`片側極限は、左から \(0\)、右から \(1\) です。半幅 \(\varepsilon\le\tfrac12\) の帯は両方の近くの値を同時に含めないので、\(\delta\) は存在せず、極限もありません。右の二分法は \(x=0\) に迫りますが、そこで \(f\) が \(\tfrac12\) になることはありません。中間値の定理には連続性が必要です。`);
      else if (fi === 2 && isZero(a)) note = T(tx`This wide band holds both one-sided limits, \(0\) and \(1\), so a \(\delta\) exists, but the definition asks for every \(\varepsilon>0\), and every \(\varepsilon\le\tfrac12\) fails. Bisection on the right converges to the jump at \(0\), where \(f\) never takes the value \(\tfrac12\).`, tx`この広い帯は片側極限 \(0\) と \(1\) の両方を含むので \(\delta\) は存在します。しかし定義はすべての \(\varepsilon>0\) を求めていて、\(\varepsilon\le\tfrac12\) ではどれも失敗します。右の二分法は \(0\) での跳びに収束しますが、そこで \(f\) が \(\tfrac12\) になることはありません。`);
      else if (!fin) note = T(tx`\(L\) is \(${fmt(d, 3)}\) from the limit, at least \(\varepsilon\): values of \(f\) near \(a\) crowd around the limit, outside this band. Failing for one \(\varepsilon\) proves that \(L\) is not the limit.`, tx`\(L\) は極限から \(${fmt(d, 3)}\) 離れていて、\(\varepsilon\) 以上です。\(a\) の近くの \(f\) の値は極限のまわりに集まり、この帯の外にあります。一つの \(\varepsilon\) で失敗すれば、\(L\) が極限でないことが示せます。`);
      else if (all) note = T(tx`Since \(|\sin(1/x)-L|\le1+|L|<\varepsilon\) for every \(x\), every \(\delta\) works. Shrink \(\varepsilon\) below \(1+|L|=${fmt(1 + Math.abs(Lc), 2)}\) and at \(a=0\) no \(\delta\) is left.`, tx`すべての \(x\) で \(|\sin(1/x)-L|\le1+|L|<\varepsilon\) なので、どの \(\delta\) でもかまいません。\(\varepsilon\) を \(1+|L|=${fmt(1 + Math.abs(Lc), 2)}\) より小さくすると、\(a=0\) では \(\delta\) は残りません。`);
      else if (!isLim) note = T(tx`This \(\varepsilon\) has a \(\delta\), but \(L\) is \(${fmt(d, 3)}\) from the true limit, so every \(\varepsilon\le${fmt(d, 3)}\) has none. Only one number wins the game for every \(\varepsilon\).`, tx`この \(\varepsilon\) には \(\delta\) がありますが、\(L\) は本当の極限から \(${fmt(d, 3)}\) 離れているので、\(\varepsilon\le${fmt(d, 3)}\) ではどれも \(\delta\) がありません。すべての \(\varepsilon\) でゲームに勝てる数は一つだけです。`);
      else if (fi === 0) note = T(tx`For \(x^2\) the answer is exact: the graph leaves the band where \(x^2=a^2\pm\varepsilon\), so \(\delta=\min\bigl(\sqrt{a^2+\varepsilon}-|a|,\ |a|-\sqrt{a^2-\varepsilon}\bigr)\)${Math.abs(a) > 0.05 ? tx`, about \(\varepsilon/(2|a|)=${sci(eps / (2 * Math.abs(a)), 3)}\) for small \(\varepsilon\): the steeper the graph, the smaller \(\delta\)` : tx`, and at \(a=0\) it is \(\sqrt\varepsilon\)`}.`, tx`\(x^2\) では答えが正確に出ます。グラフは \(x^2=a^2\pm\varepsilon\) で帯を出るので、\(\delta=\min\bigl(\sqrt{a^2+\varepsilon}-|a|,\ |a|-\sqrt{a^2-\varepsilon}\bigr)\) です${Math.abs(a) > 0.05 ? tx`。小さな \(\varepsilon\) ではおよそ \(\varepsilon/(2|a|)=${sci(eps / (2 * Math.abs(a)), 3)}\) で、グラフが急なほど \(\delta\) は小さくなります` : tx`。\(a=0\) では \(\sqrt\varepsilon\) です`}。`);
      else if (isZero(a) && fi === 1) note = T(tx`\(f(0)\) is not even defined, yet the limit is \(1\): a removable discontinuity. Defining \(f(0)=1\) makes \(f\) continuous. Since \(\frac{\sin x}{x}\approx1-\frac{x^2}{6}\), the largest \(\delta\) is about \(\sqrt{6\varepsilon}\).`, tx`\(f(0)\) は定義すらされていませんが、極限は \(1\) です。これを除去可能な不連続点といいます。\(f(0)=1\) と定めれば \(f\) は連続になります。\(\frac{\sin x}{x}\approx1-\frac{x^2}{6}\) なので、最大の \(\delta\) はおよそ \(\sqrt{6\varepsilon}\) です。`);
      else if (isZero(a) && fi === 4) note = T(tx`Squeezing: \(|x\sin(1/x)-0|\le|x|\), so \(\delta=\varepsilon\) always works, and the largest \(\delta\) here is \(${fmt(R.delta / eps, 3)}\) times that. The function wiggles infinitely often near \(0\), but the wiggles shrink, and \(f\) is continuous at \(0\) with \(f(0)=0\).`, tx`はさみうち：\(|x\sin(1/x)-0|\le|x|\) なので \(\delta=\varepsilon\) でいつもうまくいき、ここでの最大の \(\delta\) はその \(${fmt(R.delta / eps, 3)}\) 倍です。関数は \(0\) の近くで無限回ゆれますが、ゆれは小さくなり、\(f(0)=0\) として \(f\) は \(0\) で連続です。`);
      else note = T(tx`Away from \(0\) this function is continuous, so its limit at \(a\) is simply \(f(a)\). Move \(a\) to \(0\) to see what can go wrong.`, tx`\(0\) から離れたところではこの関数は連続なので、\(a\) での極限は単に \(f(a)\) です。\(a\) を \(0\) に動かすと、何が起こりうるかが見えます。`);
      ctx.readout(items, note);
    },
  };

  /* ================= 2. the derivative: secants, tangents, f' and the mean value theorem ================= */
  const FD_TEX = [tx`f(x)=\tfrac13x^3-x`, tx`f(x)=e^{-x^2}`, tx`f(x)=\sin2x`, tx`f(x)=|x^2-1|`];
  const FD_D = [tx`f'(x)=x^2-1`, tx`f'(x)=-2xe^{-x^2}`, tx`f'(x)=2\cos2x`, tx`f'(x)=\pm2x`];
  D['calc1-derivative'] = {
    render(ctx, v) {
      ctx.host.replaceChildren();
      const fi = v.fn, F = FD[fi], x0 = v.x0, h = clamp(v.h, -X2 - x0, X2 - x0), hz = Math.abs(h) < 1e-9, x1 = x0 + h;
      const y0 = F.f(x0), y1 = F.f(x1), corner = isCorner(fi, x0), [dl, dr] = oneSided(fi, x0);
      const Dh = hz ? dl : (y1 - y0) / h, d2 = corner ? NaN : F.d2(x0);
      const TP = turning(fi), mv = hz ? { cs: [] } : mvtPoints(fi, x0, x1);
      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`The derivative of \(${FD_TEX[fi]}\) at \(x_0\) is the limit of secant slopes. Drag the orange point \(Q\) towards the gold point \(P\): the secant (orange) turns into the tangent (blue, dashed), and on the right its slope \(D(h)\) runs along a curve towards \(f'(x_0)\). Violet segments are tangents parallel to the secant, at the points \(c\) promised by the mean value theorem.`, tx`\(${FD_TEX[fi]}\) の \(x_0\) での微分係数は、割線の傾きの極限です。オレンジの点 \(Q\) を金色の点 \(P\) に近づけてください。割線（オレンジ）は接線（青の破線）に変わり、右の図ではその傾き \(D(h)\) が曲線に沿って \(f'(x_0)\) に近づきます。紫の線分は割線に平行な接線で、平均値の定理が保証する点 \(c\) で引いたものです。`));
      const row = L.h('div', 'lab-row', ctx.host), cA = L.h('div', 'lab-col', row), cB = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', cA), T(hz ? tx`\(h=0\): no secant is left, only the tangent at \(P\).` : tx`Secant through \(P\) and \(Q\), slope \(\frac{\Delta f}{h}=${fmt(Dh, 4)}\).`, hz ? tx`\(h=0\)：割線はなく、\(P\) での接線だけが残ります。` : tx`\(P\) と \(Q\) を通る割線で、傾きは \(\frac{\Delta f}{h}=${fmt(Dh, 4)}\) です。`));
      const [ya, yb] = F.y, ys = yb - ya;
      const f = L.fig(cA, { x: [-X2, X2], y: F.y, aspect: 0.8, maxH: 420, xlabel: tx`\(x\)`, ylabel: tx`\(f(x)\)` });
      const far = 2 * X2 + 2, lineAt = (px, py, m, xa, xb) => [[xa, py + m * (xa - px)], [xb, py + m * (xb - px)]];
      if (corner) { f.line(lineAt(x0, y0, dl, x0 - far, x0), { c: 'c1', w: 1.9, dash: '6 4' }); f.line(lineAt(x0, y0, dr, x0, x0 + far), { c: 'c1', w: 1.9, dash: '6 4' }); }
      else f.line(lineAt(x0, y0, dl, x0 - far, x0 + far), { c: 'c1', w: 1.9, dash: '6 4' });
      f.line(L.sample(-X2, X2, 640, (x) => [x, F.f(x)]), { c: 'ink', w: 2.4 });
      for (const t of TP) f.dot(t, F.f(t), { c: 'muted', r: 3.4 });
      if (!hz) {
        f.line(lineAt(x0, y0, Dh, x0 - far, x0 + far), { c: 'c2', w: 2.1 });
        f.seg([x0, y0], [x1, y0], { c: 'c2', w: 1.1, dash: '3 3' }); f.seg([x1, y0], [x1, y1], { c: 'c2', w: 1.1, dash: '3 3' });
        if (Math.abs(h) > 0.25) f.text((x0 + x1) / 2, y0, tx`\(h\)`, { dy: y1 > y0 ? -7 : 15, small: true, c: 'c2' });
        if (Math.abs(y1 - y0) > ys * 0.08) f.text(x1, (y0 + y1) / 2, tx`\(\Delta f\)`, { anchor: h > 0 ? 'start' : 'end', dx: h > 0 ? 6 : -6, small: true, c: 'c2' });
        mv.cs.slice(0, 4).forEach((c, i) => {
          const yc = F.f(c), w = 0.5;
          f.seg([c - w, yc - w * Dh], [c + w, yc + w * Dh], { c: 'c4', w: 2.6 });
          f.dot(c, yc, { c: 'c4', r: 4 });
          f.seg([c, yc], [c, ya], { c: 'c4', w: 1, dash: '2 3', op: 0.8 });
          f.text(c, ya, mv.cs.length > 1 ? tx`\(c_${i + 1}\)` : tx`\(c\)`, { dy: -7, small: true, c: 'c4' });
        });
      }
      f.text(x0, y0, tx`\(P\)`, { dx: -11, dy: -9, c: 'ink', small: true });
      if (!hz) f.text(x1, y1, tx`\(Q\)`, { dx: 11, dy: -9, c: 'ink', small: true });
      f.handle(x0, y0, { c: 'hl', axis: 'x', bounds: [-2.5, 2.5, ya, yb], label: T('Point P', '点 P'), onDrag: (x) => ctx.set('x0', r2(x)) });
      if (!hz) f.handle(x1, y1, { c: 'c2', axis: 'x', bounds: [-X2, X2, ya, yb], label: T('Point Q', '点 Q'), onDrag: (x) => ctx.set('h', r2(clamp(x - x0, -2, 2))) });

      // the derivative graph, shaded by the sign of f''
      L.setText(L.h('p', 'lab-cap', cA), T(tx`The derivative \(${FD_D[fi]}\). It is zero at the turning points of \(f\) (dots), and the shading shows the sign of \(f''\): warm where \(f\) is concave up, cool where it is concave down.`, tx`導関数 \(${FD_D[fi]}\) です。\(f\) の極値をとる点（点印）で \(0\) になり、色は \(f''\) の符号を表します。暖色は \(f\) が下に凸、寒色は上に凸の区間です。`));
      const [da, db] = F.dy;
      const g = L.fig(cA, { x: [-X2, X2], y: F.dy, aspect: 0.42, maxH: 250, xlabel: tx`\(x\)`, ylabel: tx`\(f'(x)\)` });
      const NS = 520; let s0 = null, xs0 = -X2;
      for (let i = 0; i <= NS; i++) {
        const x = -X2 + (2 * X2 * i) / NS, s = i < NS ? Math.sign(F.d2(-X2 + (2 * X2 * (i + 0.5)) / NS)) : null;
        if (s !== s0) { if (s0) g.rect(xs0, da, x - xs0, db - da, { c: s0 > 0 ? 'pos' : 'neg', fill: s0 > 0 ? 'pos' : 'neg', fo: 0.13, nostroke: true, layer: 'under' }); s0 = s; xs0 = x; }
      }
      g.hline(0, { c: 'muted', w: 1.1, dash: false });
      const cuts = [-X2, ...F.corners, X2];
      for (let k = 0; k + 1 < cuts.length; k++) g.line(L.sample(cuts[k] + 1e-6, cuts[k + 1] - 1e-6, 260, (x) => [x, F.d(x)]), { c: 'c1', w: 2.3 });
      for (const t of TP) g.dot(t, 0, { c: 'ink', r: 3.6, hollow: true });
      g.vline(x0, { c: 'hl', w: 1.2, dash: '3 3' });
      if (corner) { g.dot(x0, dl, { c: 'hl', r: 4.5, hollow: true }); g.dot(x0, dr, { c: 'hl', r: 4.5, hollow: true }); }
      else g.dot(x0, dl, { c: 'hl', r: 5.5 });

      // the difference quotient as a function of h
      const NQ = 480, qa = [], qb = []; let lo = Math.min(dl, dr), hi = Math.max(dl, dr);
      for (let i = 0; i < NQ; i++) { const hh = -2 + (4 * (i + 0.5)) / NQ, q = dq(fi, x0, hh); (hh < 0 ? qa : qb).push([hh, q]); lo = Math.min(lo, q); hi = Math.max(hi, q); }
      const pad = Math.max(0.12 * (hi - lo), 0.25);
      L.setText(L.h('p', 'lab-cap', cB), T(tx`The secant slope \(D(h)=\frac{f(x_0+h)-f(x_0)}{h}\) against \(h\), for \(x_0=${fmt(x0, 2)}\). It is undefined at \(h=0\); ${corner ? tx`its one-sided limits there differ, so \(f'(x_0)\) does not exist.` : tx`its limit there, the hollow dot, is \(f'(x_0)=${fmt(dl, 4)}\).`} Drag the gold dot.`, tx`\(x_0=${fmt(x0, 2)}\) での割線の傾き \(D(h)=\frac{f(x_0+h)-f(x_0)}{h}\) を \(h\) に対して描きます。\(h=0\) では定義されません。${corner ? tx`そこでの片側極限が異なるので、\(f'(x_0)\) は存在しません。` : tx`そこでの極限（白抜きの点）が \(f'(x_0)=${fmt(dl, 4)}\) です。`}金色の点をドラッグしてください。`));
      const q = L.fig(cB, { x: [-2, 2], y: [lo - pad, hi + pad], aspect: 0.86, maxH: 430, xlabel: tx`\(h\)`, ylabel: tx`\(D(h)\)` });
      q.vline(0, { c: 'muted', w: 1, dash: '2 3' });
      if (corner) { q.hline(dl, { c: 'c1', w: 1.4, dash: '6 4' }); q.hline(dr, { c: 'c1', w: 1.4, dash: '6 4' }); }
      else q.hline(dl, { c: 'c1', w: 1.4, dash: '6 4' });
      q.line(qa, { c: 'c2', w: 2.4 }); q.line(qb, { c: 'c2', w: 2.4 });
      q.dot(0, dl, { c: 'c1', r: 5.5, hollow: true }); if (corner) q.dot(0, dr, { c: 'c1', r: 5.5, hollow: true });
      q.text(-2, dl, corner ? tx`\(f'_-(x_0)\)` : tx`\(f'(x_0)\)`, { anchor: 'start', dx: 6, dy: corner && dl > dr ? -7 : (dl - lo + pad) / (hi - lo + 2 * pad) < 0.2 ? -7 : 18, small: true, c: 'c1' });
      if (corner) q.text(2, dr, tx`\(f'_+(x_0)\)`, { anchor: 'end', dx: -6, dy: dr > dl ? -7 : 15, small: true, c: 'c1' });
      if (!hz) q.dot(h, Dh, { c: 'hl', r: 6, layer: 'over' });
      q.handle(hz ? 0 : h, hz ? dl : Dh, { c: 'hl', axis: 'x', bounds: [-2, 2, lo - pad, hi + pad], label: T('Step h', '幅 h'), onDrag: (x) => ctx.set('h', r2(x)) });

      L.legend(ctx.host, [{ c: 'ink', label: T(tx`\(f\)`, tx`\(f\)`) }, { c: 'c2', label: T(tx`secant and its slope \(D(h)\)`, tx`割線とその傾き \(D(h)\)`) }, { c: 'c1', dash: true, label: T(tx`tangent, and \(f'\)`, tx`接線と \(f'\)`) }, { c: 'c4', label: T('tangent parallel to the secant', '割線に平行な接線') }, { c: 'pos', kind: 'fill', label: T(tx`\(f''>0\)`, tx`\(f''>0\)`) }, { c: 'neg', kind: 'fill', label: T(tx`\(f''<0\)`, tx`\(f''<0\)`) }]);

      const items = [
        { k: tx`\(x_0\)`, v: tx`\(${fmt(x0, 2)}\)` },
        { k: tx`\(f(x_0)\)`, v: tx`\(${fmt(y0, 4)}\)` },
        { k: tx`\(f'(x_0)\)`, v: corner ? T(tx`none (\(${fmt(dl, 3)}\) left, \(${fmt(dr, 3)}\) right)`, tx`なし（左 \(${fmt(dl, 3)}\)、右 \(${fmt(dr, 3)}\)）`) : tx`\(${fmt(dl, 4)}\)`, tone: corner ? 'warn' : 'key' },
        { k: tx`\(h\)`, v: tx`\(${fmt(h, 2)}\)` },
      ];
      if (!hz) items.push({ k: tx`\(D(h)\)`, v: tx`\(${fmt(Dh, 4)}\)` }, ...(corner ? [] : [{ k: tx`\(D(h)-f'(x_0)\)`, v: tx`\(${sci(Dh - dl, 3)}\)` }]));
      items.push({ k: tx`\(f''(x_0)\)`, v: Number.isFinite(d2) ? tx`\(${fmt(d2, 3)}\)` : T('none', 'なし') });
      if (!hz) items.push({ k: T('mean value points', '平均値の点'), v: mv.cs.length ? tx`\(c=${mv.cs.slice(0, 4).map((c) => fmt(c, 4)).join(',\ ')}\)` : T('none', 'なし'), tone: mv.cs.length ? 'good' : 'warn' });
      let note;
      if (corner) note = T(tx`At a corner the secants from the left and from the right settle on different slopes, \(${fmt(dl, 3)}\) and \(${fmt(dr, 3)}\), so the limit of \(D(h)\) does not exist: \(f\) is continuous at \(x_0\) but not differentiable there. Continuity does not imply differentiability.`, tx`角では、左からの割線と右からの割線が異なる傾き \(${fmt(dl, 3)}\) と \(${fmt(dr, 3)}\) に落ち着くので、\(D(h)\) の極限は存在しません。\(f\) は \(x_0\) で連続ですが、微分可能ではありません。連続だからといって微分可能とは限りません。`);
      else if (hz) note = T(tx`With \(h=0\) the quotient \(0/0\) means nothing; the derivative is the limit as \(h\to0\), not the value at \(h=0\). The tangent has slope \(${fmt(dl, 4)}\), and \(f''(x_0)=${fmt(d2, 3)}\) says the graph is ${d2 > 0 ? 'concave up' : d2 < 0 ? 'concave down' : 'momentarily straight'} here.`, tx`\(h=0\) では商は \(0/0\) となり、意味をもちません。微分係数は \(h=0\) での値ではなく、\(h\to0\) の極限です。接線の傾きは \(${fmt(dl, 4)}\) で、\(f''(x_0)=${fmt(d2, 3)}\) はここでグラフが${d2 > 0 ? '下に凸' : d2 < 0 ? '上に凸' : '一瞬まっすぐ'}であることを示します。`);
      else if (!mv.cs.length) note = T(tx`No point \(c\) between \(P\) and \(Q\) has a tangent parallel to the secant: the interval contains a corner, where \(f\) is not differentiable, and the slopes of \(f\) jump past the secant slope without taking it. The mean value theorem needs \(f\) differentiable on the open interval.`, tx`\(P\) と \(Q\) の間には、割線に平行な接線をもつ点 \(c\) がありません。区間に \(f\) が微分可能でない角が含まれ、\(f\) の傾きは割線の傾きをとらずに跳び越えてしまいます。平均値の定理には、開区間で \(f\) が微分可能であることが必要です。`);
      else if (fi === 0) note = T(tx`Here the quotient is exactly \(D(h)=x_0^2-1+x_0h+\tfrac13h^2\), so \(D(h)-f'(x_0)=x_0h+\tfrac13h^2\) shrinks in proportion to \(h\): the curve on the right is a parabola through the hollow dot. The mean value theorem gives ${mv.cs.length} point${mv.cs.length > 1 ? 's' : ''} with \(c^2-1=D(h)\).`, tx`ここでは商が正確に \(D(h)=x_0^2-1+x_0h+\tfrac13h^2\) なので、\(D(h)-f'(x_0)=x_0h+\tfrac13h^2\) は \(h\) に比例して小さくなります。右の曲線は白抜きの点を通る放物線です。平均値の定理により、\(c^2-1=D(h)\) を満たす点が ${mv.cs.length} 個あります。`);
      else note = T(tx`For small \(h\), \(D(h)\approx f'(x_0)+\tfrac12f''(x_0)h\), so the secant slope approaches the tangent slope at a rate set by the curvature: the slope of the curve on the right at \(h=0\) is \(\tfrac12f''(x_0)=${fmt(d2 / 2, 3)}\). Each violet point \(c\) has \(f'(c)=D(h)\) exactly.`, tx`小さな \(h\) では \(D(h)\approx f'(x_0)+\tfrac12f''(x_0)h\) なので、割線の傾きは曲がり方で決まる速さで接線の傾きに近づきます。右の曲線の \(h=0\) での傾きは \(\tfrac12f''(x_0)=${fmt(d2 / 2, 3)}\) です。紫の各点 \(c\) では正確に \(f'(c)=D(h)\) です。`);
      ctx.readout(items, note);
    },
  };

  /* ================= 3. Riemann sums, the accumulation function and the fundamental theorem ================= */
  const FI_TEX = [tx`f(t)=\cos t`, tx`f(t)=\frac{1}{1+t}`, tx`f(t)=e^{-t^2}`, tx`f(t)=1\ (t<2),\ -\tfrac12\ (t\ge2)`];
  const A_TEX = [tx`A(x)=\sin x`, tx`A(x)=\ln(1+x)`, tx`A(x)=\tfrac{\sqrt\pi}{2}\operatorname{erf}x`, tx`A(x)=\min\bigl(x,\ 3-\tfrac x2\bigr)`];
  const RULE = [['left endpoint', '左端点'], ['right endpoint', '右端点'], ['midpoint', '中点'], ['trapezoid', '台形']];
  const DUR3 = 4.2;
  // graph points of f on [a, b], broken at the jump of the step function
  function fPts(fi, a, b, N = 420) {
    const F = FI[fi], out = [];
    if (F.jump !== undefined && a < F.jump && b > F.jump) return [...fPts(fi, a, F.jump - 1e-9, N / 2), null, ...fPts(fi, F.jump, b, N / 2)];
    for (let i = 0; i <= N; i++) { const x = a + ((b - a) * i) / N; out.push([x, F.f(x)]); }
    return out;
  }
  const splitNull = (pts) => { const out = [[]]; for (const p of pts) { if (p) out[out.length - 1].push(p); else out.push([]); } return out; };
  const lines = (fig, pts, o) => { for (const s of splitNull(pts)) if (s.length > 1) fig.line(s, o); };
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const powTick = (e) => (e === 0 ? '1' : e === 1 ? '10' : '10' + String(e).split('').map((ch) => (ch === '-' ? '⁻' : SUP[+ch])).join(''));
  D['calc1-integral'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop(); ctx.host.replaceChildren();
      const fi = v.fn, F = FI[fi], X = v.X, n = v.n, rule = v.rule, I = F.A(X), S = riemann(fi, X, n, rule), err = S - I, h = X / n;
      const atJump = F.jump !== undefined && Math.abs(X - F.jump) < 0.005, fX = F.f(X);
      const rn = T(RULE[rule][0], RULE[rule][1]);
      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`The area under \(${FI_TEX[fi]}\) from \(0\) to \(x\) defines a new function \(A(x)=\int_0^x f(t)\,dt\). Left: the ${rn} sum with \(n\) strips approximates \(A(X)\); drag the gold handle to move the upper limit \(X\). Right: the graph of \(A\), whose slope at \(X\) (dashed) equals the height \(f(X)\) of the black segment on the left. That is the fundamental theorem of calculus.`, tx`\(${FI_TEX[fi]}\) の \(0\) から \(x\) までの面積が、新しい関数 \(A(x)=\int_0^x f(t)\,dt\) を定めます。左：\(n\) 本の帯による${rn}和が \(A(X)\) を近似します。金色のハンドルで上端 \(X\) を動かしてください。右：\(A\) のグラフです。\(X\) での傾き（破線）は、左の黒い線分の高さ \(f(X)\) に等しくなります。これが微積分学の基本定理です。`));
      const row = L.h('div', 'lab-row', ctx.host), cA = L.h('div', 'lab-col', row), cB = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', cA), T(tx`Exact signed area \(A(X)\) (teal) and the ${rn} sum with \(n=${n}\), \(h=X/n=${sci(h, 3)}\) (blue). Area below the axis counts as negative.`, tx`厳密な符号つき面積 \(A(X)\)（青緑）と、\(n=${n}\)、\(h=X/n=${sci(h, 3)}\) の${rn}和（青）です。軸より下の面積は負に数えます。`));
      const [ya, yb] = F.y;
      const f = L.fig(cA, { x: [0, X3], y: F.y, aspect: 0.8, maxH: 440, xlabel: tx`\(t\)`, ylabel: tx`\(f(t)\)` });
      if (X > 1e-6) for (const piece of splitNull(fPts(fi, 0, X))) if (piece.length > 1) f.area(piece, { c: 'c3', base: 0, fo: 0.24 });
      f.hline(0, { c: 'muted', w: 1, dash: false });
      const G = f.group('main'), GD = f.group('over');
      const frame = (nc) => {
        empty(G); empty(GD); const hk = X / nc;
        if (X < 1e-6) return;
        for (let k = 0; k < nc; k++) {
          const a = k * hk, b = (k + 1) * hk, fa = F.f(a), fb = F.f(b), fm = F.f((a + b) / 2);
          if (rule === 3) G.appendChild(f.poly([[a, 0], [a, fa], [b, fb], [b, 0]], { c: 'c1', fill: 'c1', fo: 0.16, w: nc > 40 ? 0.7 : 1.3 }));
          else { const y = rule === 0 ? fa : rule === 1 ? fb : fm; G.appendChild(f.rect(a, Math.min(0, y), hk, Math.abs(y), { c: 'c1', fill: 'c1', fo: 0.16, w: nc > 40 ? 0.7 : 1.3 })); }
          if (nc <= 32) { const xs = rule === 0 ? [a] : rule === 1 ? [b] : rule === 2 ? [(a + b) / 2] : [a, b]; for (const x of xs) GD.appendChild(f.dot(x, F.f(x), { c: 'c2', r: nc > 16 ? 2.6 : 3.4 })); }
        }
      };
      lines(f, fPts(fi, 0, X3), { c: 'ink', w: 2.4 });
      if (F.jump !== undefined) { f.dot(F.jump, 1, { c: 'ink', r: 4, hollow: true }); f.dot(F.jump, -0.5, { c: 'ink', r: 4 }); }
      f.vline(X, { c: 'hl', w: 1.6, dash: '4 3' });
      f.seg([X, 0], [X, fX], { c: 'ink', w: 3.4, layer: 'over' });
      if (Math.abs(fX) > 0.12) f.text(X, fX / 2, tx`\(f(X)\)`, { anchor: X > 3.3 ? 'end' : 'start', dx: X > 3.3 ? -8 : 8, dy: 4, small: true, c: 'ink' });
      f.handle(X, ya + (yb - ya) * 0.04, { c: 'hl', axis: 'x', bounds: [0, X3, ya, yb], label: T('Upper limit X', '上端 X'), onDrag: (x) => ctx.set('X', r2(x)) });

      // the accumulation function
      const [Aa, Ab] = F.Ay;
      L.setText(L.h('p', 'lab-cap', cB), T(tx`\(${A_TEX[fi]}\), the area so far. Gold: \(A(X)=${fmt(I, 4)}\); blue: the sum \(S_n=${fmt(S, 4)}\). ${atJump ? tx`At \(X=2\) the graph has a corner.` : tx`Dashed: slope \(f(X)=${fmt(fX, 4)}\).`}`, tx`ここまでの面積 \(${A_TEX[fi]}\) です。金色：\(A(X)=${fmt(I, 4)}\)、青：和 \(S_n=${fmt(S, 4)}\)。${atJump ? tx`\(X=2\) でグラフは角をもちます。` : tx`破線：傾き \(f(X)=${fmt(fX, 4)}\)。`}`));
      const g = L.fig(cB, { x: [0, X3], y: F.Ay, aspect: 0.6, maxH: 300, xlabel: tx`\(x\)`, ylabel: tx`\(A(x)\)` });
      g.hline(0, { c: 'muted', w: 1, dash: false });
      g.line(L.sample(0, X3, 400, (x) => [x, F.A(x)]), { c: 'c3', w: 2.5 });
      const w = 0.75;
      if (atJump) { g.seg([X - w, I - w], [X, I], { c: 'ink', w: 1.8, dash: '6 4' }); g.seg([X, I], [X + w, I - 0.5 * w], { c: 'ink', w: 1.8, dash: '6 4' }); }
      else g.seg([X - w, I - w * fX], [X + w, I + w * fX], { c: 'ink', w: 1.8, dash: '6 4' });
      const GA = g.group('over');
      const frameA = (nc) => { empty(GA); if (X < 1e-6) return; const Sc = riemann(fi, X, nc, rule); GA.appendChild(g.seg([X, I], [X, Sc], { c: 'c1', w: 1.4 })); GA.appendChild(g.dot(X, Sc, { c: 'c1', r: 4.6 })); };
      g.dot(X, I, { c: 'hl', r: 6 });
      g.handle(X, I, { c: 'hl', axis: 'x', bounds: [0, X3, Aa, Ab], label: T('Upper limit X', '上端 X'), onDrag: (x) => ctx.set('X', r2(x)) });

      // how fast the error shrinks
      const capE = L.h('p', 'lab-cap', cB);
      if (X > 1e-6) {
        const NS = [], Es = [[], [], [], []], pred = [];
        for (let j = 0; j <= 40; j++) { const m = Math.round(2 ** (j / 4)); if (NS.includes(m)) continue; NS.push(m); }
        for (const m of NS) { for (let r = 0; r < 4; r++) Es[r].push([Math.log10(m), Math.abs(riemann(fi, X, m, r) - I)]); pred.push([Math.log10(m), Math.abs(leadingError(fi, X, m, rule))]); }
        const ok = (e) => e > 1e-14, all = Es.flat().filter((p) => ok(p[1])).map((p) => Math.log10(p[1]));
        const e0 = Math.max(-14, Math.floor(Math.min(...all, 0))), e1 = Math.min(1, Math.ceil(Math.max(...all, -13)));
        L.setText(capE, T(tx`Error \(|S_n-A(X)|\) against \(n\), on logarithmic scales. Blue: the ${rn} rule; grey: the other three rules.${F.jump === undefined ? tx` Violet, dashed: the predicted leading term, a line of slope \(${rule < 2 ? '-1' : '-2'}\).` : ''}`, tx`誤差 \(|S_n-A(X)|\) を \(n\) に対して対数目盛りで描きます。青：${rn}則、灰色：残りの三つの規則です。${F.jump === undefined ? tx`紫の破線：予測される主要項で、傾き \(${rule < 2 ? '-1' : '-2'}\) の直線です。` : ''}`));
        const yt = []; for (let e = e0; e <= e1; e += Math.max(1, Math.ceil((e1 - e0) / 6))) yt.push([e, powTick(e)]);
        const ef = L.fig(cB, { x: [0, Math.log10(1024)], y: [e0 - 0.2, e1 + 0.9], aspect: 0.56, maxH: 280, xlabel: tx`\(n\)`, ylabel: T('error', '誤差'),
          ticksX: [1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024].map((m) => [Math.log10(m), String(m)]), ticksY: yt });
        const draw = (pts, o) => { let seg = []; for (const [x, e] of pts) { if (ok(e)) seg.push([x, Math.log10(e)]); else { if (seg.length > 1) ef.line(seg, o); seg = []; } } if (seg.length > 1) ef.line(seg, o); };
        for (let r = 0; r < 4; r++) if (r !== rule) draw(Es[r], { c: 'muted', w: 1.1, op: 0.6 });
        draw(Es[rule], { c: 'c1', w: 2.6 });
        if (F.jump === undefined) draw(pred, { c: 'c4', w: 1.6, dash: '5 5' });
        if (ok(Math.abs(err))) ef.dot(Math.log10(n), Math.log10(Math.abs(err)), { c: 'hl', r: 5.5 });
        else ef.text(Math.log10(n), e0, T('exact', '厳密'), { dy: -8, small: true, c: 'hl' });
      } else L.setText(capE, T(tx`With \(X=0\) every sum and the area are \(0\).`, tx`\(X=0\) では、どの和も面積も \(0\) です。`));

      frame(n); frameA(n);
      const animHost = L.h('div', '', ctx.host);
      st.anim = L.animator(animHost, (dt, t, lb) => {
        const nc = Math.max(1, Math.min(n, Math.ceil((t / DUR3) * n))); frame(nc); frameA(nc);
        lb.textContent = T(`n = ${nc}`, `n = ${nc}`);
        return nc < n;
      }, { autoplay: false, once: true, initialT: 999, duration: DUR3, playLabel: T('Play: refine the strips', '再生：帯を細かくする') });
      L.legend(ctx.host, [{ c: 'c3', kind: 'fill', label: T(tx`exact area \(A(X)\) and the graph of \(A\)`, tx`厳密な面積 \(A(X)\) と \(A\) のグラフ`) }, { c: 'c1', kind: 'fill', label: T(tx`Riemann sum \(S_n\)`, tx`リーマン和 \(S_n\)`) }, { c: 'c2', kind: 'dot', label: T('sample points', '標本点') }, { c: 'ink', dash: true, label: T(tx`height \(f(X)\) and slope \(A'(X)\)`, tx`高さ \(f(X)\) と傾き \(A'(X)\)`) }]);

      const p = rule < 2 ? 1 : 2, items = [
        { k: tx`\(X\)`, v: tx`\(${fmt(X, 2)}\)` },
        { k: tx`\(S_{${n}}\)`, v: tx`\(${fmt(S, 6)}\)` },
        { k: tx`\(A(X)\)`, v: tx`\(${fmt(I, 6)}\)`, tone: 'key' },
        { k: T('error', '誤差'), v: tx`\(${sci(err, 3)}\)` },
      ];
      if (F.jump === undefined && X > 1e-6) items.push({ k: tx`\(n^{${p}}\times\) ${T('error', '誤差')}`, v: tx`\(${fmt(err * n ** p, 4)}\)` });
      items.push({ k: tx`\(f(X)\)`, v: atJump ? T('jumps', '跳ぶ') : tx`\(${fmt(fX, 4)}\)`, tone: 'good' });
      let note;
      const ftc = T(tx`The slope of \(A\) at \(X\), measured as \(\frac{A(X+0.001)-A(X-0.001)}{0.002}=${fmt((F.A(X + 0.001) - F.A(Math.max(0, X - 0.001))) / (X + 0.001 - Math.max(0, X - 0.001)), 4)}\), is \(f(X)\).`, tx`\(A\) の \(X\) での傾きを \(\frac{A(X+0.001)-A(X-0.001)}{0.002}=${fmt((F.A(X + 0.001) - F.A(Math.max(0, X - 0.001))) / (X + 0.001 - Math.max(0, X - 0.001)), 4)}\) と測ると、\(f(X)\) になっています。`);
      if (atJump) note = T(tx`At \(X=2\) the integrand jumps from \(1\) to \(-\tfrac12\), and \(A\) has a corner: its slope is \(1\) from the left and \(-\tfrac12\) from the right, so \(A'(2)\) does not exist. The fundamental theorem says \(A'(X)=f(X)\) wherever \(f\) is continuous at \(X\), and only there. \(A\) itself stays continuous.`, tx`\(X=2\) で被積分関数は \(1\) から \(-\tfrac12\) に跳び、\(A\) は角をもちます。傾きは左から \(1\)、右から \(-\tfrac12\) なので、\(A'(2)\) は存在しません。基本定理が \(A'(X)=f(X)\) を保証するのは、\(f\) が \(X\) で連続なところだけです。\(A\) 自体は連続のままです。`);
      else if (F.jump !== undefined) note = T(tx`For a step function the error falls only like \(1/n\) for every rule, because the strip containing the jump is wrong by an amount proportional to \(h\); it vanishes when a grid point lands exactly on \(t=2\). Away from the jump, \(A'(X)=f(X)\): the slope of \(A\) is \(1\) before \(2\) and \(-\tfrac12\) after.`, tx`階段関数では、どの規則でも誤差は \(1/n\) 程度でしか減りません。跳びを含む帯が \(h\) に比例する量だけずれるからです。格子点がちょうど \(t=2\) に来ると誤差は消えます。跳び以外では \(A'(X)=f(X)\) で、\(A\) の傾きは \(2\) より前で \(1\)、後で \(-\tfrac12\) です。`);
      else if (X < 1e-6) note = T(tx`Move \(X\) to the right to start accumulating area.`, tx`\(X\) を右へ動かすと面積がたまり始めます。`);
      else if (rule < 2) note = T(tx`Left and right sums are wrong by about \(\mp\tfrac{h}{2}\bigl(f(X)-f(0)\bigr)=${sci(leadingError(fi, X, n, rule), 3)}\): doubling \(n\) halves the error. ${ftc}`, tx`左端点和と右端点和の誤差はおよそ \(\mp\tfrac{h}{2}\bigl(f(X)-f(0)\bigr)=${sci(leadingError(fi, X, n, rule), 3)}\) で、\(n\) を 2 倍にすると誤差は半分になります。${ftc}`);
      else note = T(tx`Midpoint and trapezoid sums are wrong by about \(${rule === 2 ? tx`-\tfrac{h^2}{24}` : tx`\tfrac{h^2}{12}`}\bigl(f'(X)-f'(0)\bigr)=${sci(leadingError(fi, X, n, rule), 3)}\): doubling \(n\) quarters the error, and the two errors have opposite signs in the ratio \(1:-2\), which is why Simpson's rule \(\tfrac13(2M+T)\) is so much better. ${ftc}`, tx`中点和と台形和の誤差はおよそ \(${rule === 2 ? tx`-\tfrac{h^2}{24}` : tx`\tfrac{h^2}{12}`}\bigl(f'(X)-f'(0)\bigr)=${sci(leadingError(fi, X, n, rule), 3)}\) で、\(n\) を 2 倍にすると誤差は 4 分の 1 になります。二つの誤差は符号が逆で比は \(1:-2\) なので、シンプソン則 \(\tfrac13(2M+T)\) はずっと精度がよくなります。${ftc}`);
      ctx.readout(items, note);
    },
  };
})();
